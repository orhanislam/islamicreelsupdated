/**
 * SABR STORIES (@sabr.stories4) 2D ARTICULATED FACELESS STICKMAN RIG & CEL-SHADED PROPS
 *
 * Authentic 2D vector character rig matching the two signature visual styles of @sabr.stories4:
 *   1. `"void_glow"`    — Obsidian dark-stage luminous glowing white tapered silhouette with
 *                         After-Effects-style soft bloom and vertical glossy floor reflection.
 *   2. `"cel_outlined"` — Crisp `#0B0E14` two-pass inked cel-shaded character with subtle
 *                         directional highlight/shadow, rounded footwear caps, fitted dome
 *                         Kufi caps, and hand-crafted cel-shaded props.
 *
 * STRICT SALAFI HALAL COMPLIANCE:
 *   - 100% faceless smooth round/oval blank head: ZERO eyes, ZERO eyebrows, ZERO nose,
 *     ZERO mouth, ZERO ears, ZERO facial marks, ZERO separated fingers.
 *   - Male minimalist stylized stick figure only.
 *   - Deterministic 60fps procedural animation (no Math.random()) with exact ground-locking
 *     to `floorY` so characters never float.
 */

export type Sabr2DRenderStyle = "void_glow" | "cel_outlined";
export type Sabr2DKufiColor = "gold" | "terracotta" | "teal" | "emerald" | "none";
export type Sabr2DGarmentColor = "ivory" | "sand" | "slate" | "emerald" | "navy";
export type Sabr2DGarmentMode = "flowing_thobe" | "travel_tunic" | "classic_minimal";
export type Sabr2DActionId =
  | "walk_storm"
  | "shield_wind"
  | "walk_suitcase"
  | "sit_bench_wait"
  | "cradle_light"
  | "stand_humble"
  | "salah_ruku_sujood"
  | "salah_qiyam"
  | "salah_ruku"
  | "salah_sujood"
  | "salah_jalsah"
  | "dua_raised"
  | "climb_burden"
  | "lantern_walk"
  | "read_mushaf"
  | "turn_from_phone"
  | "walk_courtyard_brisk"
  | "make_wudu_shadirvan"
  | "give_sadaqah_chest"
  | "console_brother_shoulder"
  | "write_reflection_qalam"
  | "set_down_burden_relief"
  | "open_sanctuary_doors"
  | "gaze_horizon_contemplate"
  | "pour_tea_hospitality"
  | "plant_olive_sapling"
  | "share_dates_iftar"
  | "study_celestial_astrolabe"
  | "draw_well_water"
  | "sweep_sanctuary_courtyard"
  | "weigh_just_balance"
  | "light_courtyard_lantern"
  | "pour_clay_jug_water"
  | "bind_leather_manuscript"
  | "unroll_prayer_rug"
  | "tend_lantern_wick"
  | "inspect_compass_qibla"
  | "harvest_olive_basket"
  | "carve_wooden_rahle"
  | "offer_warm_bread_basket"
  | "mend_stone_courtyard_wall"
  | "carry_scholar_book_stack"
  | "unseal_wisdom_scroll"
  | "check_brass_sundial"
  | "sharpen_reed_qalam"
  | "offer_warm_bread"
  | "water_courtyard_sapling"
  | "roll_calligraphy_scroll"
  | "hang_courtyard_lantern"
  | "weave_palm_prayer_mat"
  | "water_olive_sapling"
  | "tie_travel_satchel"
  | "hold_lantern_high"
  | "fold_clean_garment"
  | "knock_sanctuary_gate"
  | "lift_shield_steady"
  | "release_heavy_chains"
  | "offer_water_cup"
  | "arrange_mosque_sandals"
  | "plant_beacon_lantern"
  | "open_mashrabiya_shutter"
  | "pour_zamzam_cup"
  | "trim_olive_branch"
  | "sketch_geometric_star"
  | "polish_brass_astrolabe"
  | "share_water_traveler"
  | "guide_elder_across_bridge"
  | "light_oil_candle_study"
  | "plant_date_palm_seed"
  | "read_hanging_wall_scroll"
  | "dust_off_mosque_threshold"
  | "step_across_threshold"
  | "unfasten_travel_cloak"
  | "roll_out_scroll_map"
  | "raise_crescent_beacon"
  | "cradle_healing_bowl"
  | "place_stone_milestone"
  | "walk_lantern_procession"
  | "pour_olive_oil_lamp"
  | "gather_harvest_figs"
  | "shelter_sapling_from_wind"
  | "kindle_courtyard_brazier"
  | "seal_trust_amanah_chest"
  | "clear_desert_waymarker"
  | "mend_courtyard_arch_stone"
  | "pour_rainwater_stone_trough"
  | "unfold_clean_sajjadah_arch"
  | "open_knowledge_book_chest"
  | "tend_pomegranate_orchard_branch"
  | "sweep_fallen_leaves_path"
  | "spread_courtyard_mat"
  | "lift_orphan_gift_bundle"
  | "hang_crescent_oil_lamp"
  | "inscribe_stone_ayah"
  | "shelter_sapling_wind"
  | "walk_fajr_mosque_path"
  | "draw_zamzam_stone_well"
  | "hang_mosque_arch_qandil"
  | "inscribe_parchment_kitab"
  | "distribute_grain_sadaqah"
  | "secure_caravan_tent_peg"
  | "shield_flame_lantern_wind"
  | "fold_sajjadah_after_salah"
  | "pour_incense_bakhoor_censer"
  | "carve_arch_muqarnas_stone"
  | "arrange_lanterns_ramadan_steps"
  | "untie_travel_scroll_covenant"
  | "rinse_hands_marble_fountain"
  | "trim_courtyard_wick_scissors"
  | "pour_honey_healing_jar"
  | "roll_caravan_prayer_scroll"
  | "brace_mountain_staff_wind"
  | "offer_date_bowl_guest"
  | "mark_qibla_stone_sundial"
  | "fold_travel_prayer_rug"
  | "fill_ceramic_water_flask"
  | "hang_calligraphy_wall_plaque"
  | "prune_courtyard_fig_branch"
  | "carry_lantern_across_arch"
  | "place_mushaf_on_rahle"
  | "hang_prayer_beads_niche"
  | "pour_rosewater_guest_hands"
  | "trim_courtyard_pomegranate_bough"
  | "inscribe_brass_astrolabe_plate"
  | "raise_sanctuary_banner_lamp"
  | "offer_warm_milk_traveler"
  | "pour_rosewater_basin"
  | "lift_crescent_dome_finial"
  | "unroll_carpet_saff_row"
  | "tend_pomegranate_harvest"
  | "inscribe_kufic_brass_plate"
  | "guide_lantern_footbridge"
  | "sight_qibla_astrolabe"
  | "water_courtyard_jasmine"
  | "mend_woven_prayer_mat"
  | "hoist_archway_crescent_lamp"
  | "weigh_honest_saffron_scale"
  | "plant_olive_sapling_terrace"
  | "ignite_brass_mihrab_lamp"
  | "unroll_courtyard_saf_carpet"
  | "set_marble_ablution_pitcher"
  | "stack_scholar_parchment_codices"
  | "lower_bucket_stone_cistern"
  | "shade_courtyard_jasmine_vine"
  | "unfurl_courtyard_awning"
  | "burnish_mihrab_lamp_glass"
  | "stack_charity_flour_sacks"
  | "sketch_arch_compass_stone"
  | "float_courtyard_water_lantern"
  | "wind_caravan_compass_chain"
  | "carve_cedar_mihrab_panel"
  | "pour_saffron_tea_samovar"
  | "unfurl_library_codex_scroll"
  | "tend_courtyard_fountain_basin"
  | "raise_fajr_lantern_minaret"
  | "arrange_orphan_eid_parcel"
  | "unfurl_mihrab_arch_banner"
  | "pour_zamzam_copper_goblet"
  | "carve_cedar_minbar_panel"
  | "kindle_courtyard_crescent_brazier"
  | "tend_courtyard_olive_graft"
  | "align_qibla_brass_compass"
  | "ladle_charity_soup_bowl"
  | "calibrate_courtyard_water_clock"
  | "carve_cedar_star_panel"
  | "weave_emerald_sanctuary_cloth"
  | "press_golden_olive_oil"
  | "set_ramadan_iftar_tray"
  | "carve_cedar_mihrab_screen"
  | "hang_courtyard_water_skin"
  | "pour_olive_oil_sanctuary_lamp"
  | "arrange_courtyard_stone_lanterns"
  | "unroll_kufic_scroll_lectern"
  | "shade_traveler_palm_canopy"
  | "polish_brass_mihrab_candelabra"
  | "sweep_marble_masjid_colonnade"
  | "offer_saffron_dates_tray"
  | "align_brass_qibla_sundial"
  | "fold_velvet_masjid_curtain"
  | "carry_clay_water_amphora";
export type Sabr2DPropId =
  | "none"
  | "umbrella_briefcase"
  | "umbrella_only"
  | "briefcase"
  | "suitcase"
  | "glowing_light"
  | "lantern"
  | "mushaf"
  | "prayer_mat"
  | "burden_stone"
  | "phone_distraction"
  | "wudu_basin"
  | "sadaqah_box"
  | "brother_companion"
  | "scholar_desk"
  | "walking_staff"
  | "hospitality_tray"
  | "olive_sapling"
  | "dates_bowl"
  | "brass_astrolabe"
  | "well_bucket"
  | "courtyard_broom"
  | "mizan_scale"
  | "standing_stone_lantern"
  | "clay_water_pitcher"
  | "manuscript_folio"
  | "rolled_prayer_mat"
  | "brass_lantern_stand"
  | "qibla_compass"
  | "olive_harvest_basket"
  | "carved_rahle_stand"
  | "warm_bread_basket"
  | "mason_trowel_stone"
  | "scholar_book_stack"
  | "parchment_scroll"
  | "stone_sundial_plinth"
  | "qalam_ink_tray"
  | "woven_bread_cloth"
  | "copper_watering_can"
  | "parchment_scroll_tube"
  | "hooked_courtyard_lantern"
  | "woven_palm_mat_loom"
  | "brass_watering_can"
  | "leather_travel_satchel"
  | "elevated_brass_lantern"
  | "folded_linen_thobe"
  | "carved_sanctuary_knocker"
  | "damascus_buckler_shield"
  | "broken_iron_shackles"
  | "brass_water_goblet"
  | "neatly_aligned_sandals"
  | "pedestal_beacon_lantern"
  | "mashrabiya_shutter_frame"
  | "brass_ewer_cup"
  | "olive_pruning_branch"
  | "geometric_divider_slate"
  | "engraved_astrolabe_cloth"
  | "traveler_water_flask"
  | "elder_companion_cane"
  | "scholar_study_lamp"
  | "date_palm_sprout_bed"
  | "hanging_arch_scroll"
  | "threshold_stone_brush"
  | "brass_arch_key"
  | "dusty_travel_cloak"
  | "brass_scroll_table"
  | "crescent_lantern_staff"
  | "copper_herbal_bowl"
  | "carved_waystone_pillar"
  | "swinging_brass_fanous"
  | "clay_oil_lamp_jug"
  | "woven_fig_basket"
  | "windbreak_olive_sapling"
  | "brass_courtyard_brazier"
  | "cedar_amanah_chest"
  | "desert_waymarker_stone"
  | "carved_keystone_block"
  | "stone_water_trough"
  | "mihrab_prayer_sajjadah"
  | "cedar_manuscript_chest"
  | "pomegranate_bough_trellis"
  | "palm_frond_sweeper"
  | "woven_saff_carpet"
  | "wrapped_mercy_bundle"
  | "chained_mihrab_lamp"
  | "carved_limestone_tablet"
  | "stone_sapling_guard"
  | "dawn_brass_lantern"
  | "carved_well_pulley"
  | "chained_brass_qandil"
  | "angled_calligraphy_desk"
  | "woven_grain_measure"
  | "cedar_tent_mallet"
  | "wind_guarded_lantern"
  | "folded_mihrab_sajjadah"
  | "brass_bakhoor_mabkhara"
  | "limestone_chisel_plinth"
  | "tiered_lantern_steps"
  | "wax_sealed_parchment"
  | "octagonal_marble_basin"
  | "brass_wick_trimmer_lamp"
  | "earthen_honey_vessel"
  | "cedar_scroll_case"
  | "olivewood_travel_staff"
  | "brass_date_platter"
  | "carved_qibla_dial"
  | "folded_sajjadah_bundle"
  | "courtyard_water_spout"
  | "wooden_dhikr_plaque"
  | "fig_courtyard_trellis"
  | "brass_crescent_lantern"
  | "inlaid_cedar_rahle"
  | "carved_cedar_misbaha_hook"
  | "silver_rosewater_qumqum"
  | "pomegranate_arch_pruner"
  | "engraved_brass_reticle"
  | "crescent_courtyard_staff"
  | "glazed_ceramic_hospitality_bowl"
  | "copper_rosewater_ewer"
  | "brass_dome_finial"
  | "embroidered_saff_runner"
  | "woven_pomegranate_basket"
  | "engraved_brass_tablet"
  | "stone_arch_lantern"
  | "engraved_brass_astrolabe"
  | "copper_watering_ewer"
  | "loom_shuttle_sajjadah"
  | "pulley_courtyard_fanous"
  | "brass_merchant_mizan"
  | "stone_terrace_sapling"
  | "carved_mihrab_qandil"
  | "woven_emerald_saff_runner"
  | "hammered_copper_ibrik_basin"
  | "cedar_codex_lectern"
  | "arched_stone_cistern_pulley"
  | "arched_jasmine_trellis"
  | "striped_courtyard_canopy"
  | "pierced_brass_qandil_bowl"
  | "tied_burlap_sadaqah_sack"
  | "brass_mason_dividers"
  | "ceramic_basin_lamp"
  | "pocket_brass_qibla_dial"
  | "cedar_mihrab_lattice"
  | "brass_courtyard_samovar"
  | "illuminated_library_codex"
  | "octagonal_marble_shadirvan"
  | "archway_fajr_beacon"
  | "tied_linen_sadaqah_parcel"
  | "embroidered_mihrab_banner"
  | "chased_zamzam_pitcher"
  | "cedar_minbar_workbench"
  | "fluted_brass_courtyard_brazier"
  | "terracotta_olive_graft_planter"
  | "inlaid_marble_qibla_pedestal"
  | "copper_imaret_soup_ladle"
  | "al_jazari_clepsydra_basin"
  | "carved_cedar_rosette_panel"
  | "gilded_tapestry_shuttle_frame"
  | "stone_olive_oil_cruet"
  | "brass_iftar_hospitality_tray"
  | "carved_cedar_mashrabiya_panel"
  | "leather_courtyard_sabil_skin"
  | "spouts_copper_oil_cruet"
  | "stepped_limestone_lantern_row"
  | "carved_walnut_scroll_desk"
  | "woven_palm_shade_frame"
  | "brass_mihrab_candelabra"
  | "palm_courtyard_broom_long"
  | "brass_dates_hospitality_tray"
  | "stone_brass_qibla_dial"
  | "emerald_sanctuary_curtain"
  | "terracotta_charity_amphora";

export interface Sabr2DActorDrawOptions {
  x: number;
  floorY: number;
  scale: number; // 1.0 ~= ~340px tall on 1080x1920 stage
  facing: 1 | -1;
  tSec: number;
  beatProgress01: number;
  style: Sabr2DRenderStyle;
  action: Sabr2DActionId;
  prop?: Sabr2DPropId;
  kufiColor?: Sabr2DKufiColor;
  garmentColor?: Sabr2DGarmentColor;
  garmentMode?: Sabr2DGarmentMode;
  voiceEnergy?: number;
  walkCycle?: number;
  leanOverride?: number;
  drawReflection?: boolean;
}

// ============================================================================
// INTERNAL MATH & GEOMETRY TYPES
// ============================================================================

interface Vec2 {
  x: number;
  y: number;
}

interface LocalPose {
  // Pelvis anchor (local coords: +x forward, +y down, ground at y = 0 before ground-lock)
  pelvis: Vec2;
  // Spine angles (clockwise from straight UP (0, -1): +lean = forward, -lean = backward)
  lowerSpineAngle: number;
  upperSpineAngle: number;
  // Head pitch (clockwise from upright: + = looking down, - = looking up)
  headAngle: number;
  // Optional neck offset multiplier for deep bow/sujood/cradle
  headForwardBias?: number;
  // Legs: either angles (counter-clockwise from straight DOWN (0, +1): + = forward) or direct IK targets
  backThighAngle: number;
  backShinAngle: number;
  frontThighAngle: number;
  frontShinAngle: number;
  // Foot pitch relative to horizontal (+ = toe down, - = toe up)
  backFootPitch: number;
  frontFootPitch: number;
  // Arms: angles (counter-clockwise from straight DOWN: + = forward, PI = up)
  backUpperArmAngle: number;
  backForearmAngle: number;
  frontUpperArmAngle: number;
  frontForearmAngle: number;
  // Optional exact 2-bone IK hand targets (in local coords relative to pelvis before ground-lock)
  backHandTarget?: Vec2;
  frontHandTarget?: Vec2;
  backElbowBend?: 1 | -1;
  frontElbowBend?: 1 | -1;
  // Optional 2D side-profile foreshortening scale for limbs folded inward/outward in depth
  backUpperArmScale?: number;
  frontUpperArmScale?: number;
  backForearmScale?: number;
  frontForearmScale?: number;
  // Optional exact 2-bone IK ankle targets (for kneeling/sujood/sit)
  backAnkleTarget?: Vec2;
  frontAnkleTarget?: Vec2;
  // Extra grounding points (e.g. knees & forehead during sujood)
  groundIncludeKnees?: boolean;
  groundIncludeHands?: boolean;
  groundIncludeHead?: boolean;
  // Hip depth separation (subtle 2.5D shoulder/hip stagger)
  hipStaggerX?: number;
  shoulderStaggerX?: number;
  // Subtle prop dynamic states
  windGust?: number;
  stridePhase?: number;
  phoneDim01?: number;
  mushafTurn01?: number;
  sujoodBlend?: number;
  rukuBlend?: number;
  kneelBlend?: number;
}

export interface WorldSkeleton {
  anchorX: number;
  pelvis: Vec2;
  chest: Vec2;
  shoulder: Vec2;
  neckBase: Vec2;
  headCenter: Vec2;
  headAngleWorld: number; // rotation of head in canvas radians (considering facing)
  backHip: Vec2;
  backKnee: Vec2;
  backAnkle: Vec2;
  backHeel: Vec2;
  backToe: Vec2;
  frontHip: Vec2;
  frontKnee: Vec2;
  frontAnkle: Vec2;
  frontHeel: Vec2;
  frontToe: Vec2;
  backShoulder: Vec2;
  backElbow: Vec2;
  backHand: Vec2;
  frontShoulder: Vec2;
  frontElbow: Vec2;
  frontHand: Vec2;
  // Style-calibrated anatomical radii (in world pixels)
  headRx: number;
  headRy: number;
  torsoPelvisR: number;
  torsoChestR: number;
  torsoShoulderR: number;
  legHipR: number;
  legKneeR: number;
  legAnkleR: number;
  armShoulderR: number;
  armElbowR: number;
  armHandR: number;
  footRadius: number;
  outlineW: number;
  // Ground reference
  floorY: number;
  scale: number;
  facing: 1 | -1;
  // Prop metadata carried from pose
  windGust: number;
  stridePhase: number;
  phoneDim01: number;
  mushafTurn01: number;
  sujoodBlend: number;
  rukuBlend: number;
  kneelBlend: number;
}

export type Sabr2DSolvedSkeleton = WorldSkeleton;

// ============================================================================
// ANATOMICAL CONSTANTS (6.8 heads tall -> ~340px at scale = 1.0)
// ============================================================================

const HEAD_RX = 23.5;
const HEAD_RY = 25.0; // Diameter = 50px -> 340 / 50 = 6.8 heads tall
const NECK_LEN = 34.0; // Shoulder pivot to head center
const LOWER_SPINE_LEN = 52.0;
const UPPER_SPINE_LEN = 56.0; // Total torso = 108px
const THIGH_LEN = 85.0;
const SHIN_LEN = 81.0; // Total leg = 166px
const FOOT_SOLE = 8.5;
const FOOT_HEEL_BACK = 5.0;
const FOOT_TOE_FWD = 23.0;
const UPPER_ARM_LEN = 63.0;
const FOREARM_LEN = 59.0;

// ============================================================================
// COLOR PALETTES (Matched directly to @sabr.stories4 screenshots)
// ============================================================================

const INK_COLOR = "#141B29";

const CEL_PALETTE = {
  frontFill: "#EFF2F7",
  frontShadow: "#D1DAE6",
  frontHighlight: "#FFFFFF",
  backFill: "#CFD6E0",
  backShadow: "#B4BFCE",
  backHighlight: "#E4EAF2",
  shoeUpper: "#C9A798",
  shoeSole: "#4A3529",
  shoeBackUpper: "#AE8F82",
  shoeBackSole: "#3A2920",
  sockUpper: "#E7EDF5",
  sockSole: "#C6D1E0",
  sockBackUpper: "#CFD8E6",
  sockBackSole: "#B2BED1",
};

const GARMENT_PALETTES: Record<
  Sabr2DGarmentColor,
  {
    main: string;
    shadow: string;
    deepFold: string;
    rim: string;
    backSleeve: string;
    backSleeveShadow: string;
    trim: string;
  }
> = {
  ivory: {
    main: "#F2F4F9",
    shadow: "#CFD9E7",
    deepFold: "#B2C0D4",
    rim: "#FFFDF6",
    backSleeve: "#D3DCE9",
    backSleeveShadow: "#B4C1D4",
    trim: "#E5BE6B",
  },
  sand: {
    main: "#EFE4CE",
    shadow: "#CEBC9C",
    deepFold: "#B29D79",
    rim: "#FFF9EB",
    backSleeve: "#D5C4A6",
    backSleeveShadow: "#B5A180",
    trim: "#DFAF53",
  },
  slate: {
    main: "#DAE3EE",
    shadow: "#B0BFCE",
    deepFold: "#8FA1B5",
    rim: "#F6FAFF",
    backSleeve: "#BCCAD8",
    backSleeveShadow: "#99AABF",
    trim: "#E4BC68",
  },
  emerald: {
    main: "#CEE2D9",
    shadow: "#9ABBAE",
    deepFold: "#7A9E90",
    rim: "#F2FBF7",
    backSleeve: "#ADCBC0",
    backSleeveShadow: "#88AA9E",
    trim: "#E8C26E",
  },
  navy: {
    main: "#C6D2E6",
    shadow: "#96A8C5",
    deepFold: "#7689AA",
    rim: "#EFF5FF",
    backSleeve: "#A8B8D2",
    backSleeveShadow: "#8698B6",
    trim: "#ECC46E",
  },
};

const VOID_PALETTE = {
  frontFill: "#FAFCFF",
  backFill: "#EEF3FC",
  coreFill: "#FFFFFF",
  bloomColor: "rgba(255, 255, 255, 0.62)",
};

const KUFI_COLORS: Record<
  Exclude<Sabr2DKufiColor, "none">,
  { base: string; shade: string; band: string; highlight: string; glow: string }
> = {
  gold: {
    base: "#C98E2B",
    shade: "#9B6A1A",
    band: "#AD761F",
    highlight: "#ECC26A",
    glow: "rgba(236, 194, 106, 0.52)",
  },
  terracotta: {
    base: "#C95B2B",
    shade: "#993F19",
    band: "#AE491F",
    highlight: "#E88B5E",
    glow: "rgba(232, 139, 94, 0.50)",
  },
  teal: {
    base: "#2D6C70",
    shade: "#1E4D50",
    band: "#245A5E",
    highlight: "#5FA3A7",
    glow: "rgba(95, 163, 167, 0.50)",
  },
  emerald: {
    base: "#1E6B47",
    shade: "#134B31",
    band: "#18593A",
    highlight: "#4DA87A",
    glow: "rgba(77, 168, 122, 0.50)",
  },
};

// ============================================================================
// PURE MATH HELPERS
// ============================================================================

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** C2 quintic smootherstep (upgraded from C1 cubic so every stickman pose/prop transition has zero acceleration pop). */
function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function rangeT(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return smootherstep((p - start) / (end - start));
}

function vecAdd(a: Vec2, b: Vec2): Vec2 {
  return { x: a.x + b.x, y: a.y + b.y };
}

function vecLerp(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

const lerpVec = vecLerp;

/**
 * Analytical 2-bone Inverse Kinematics solver in 2D.
 * `bendDir`: +1 bends the mid-joint to the right of the root->target ray (knees forward in +x),
 *            -1 bends to the left (elbows back/down in +x).
 */
function solveTwoBoneIK(
  root: Vec2,
  target: Vec2,
  len1: number,
  len2: number,
  bendDir: 1 | -1,
): { mid: Vec2; end: Vec2 } {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const rawDist = Math.hypot(dx, dy);
  const maxReach = Math.max(1e-3, (len1 + len2) * 0.996);
  const minReach = Math.abs(len1 - len2) + 0.5;
  const dist = clamp(rawDist, minReach, maxReach);

  const baseAngle = Math.atan2(dy, dx);
  const cosA = clamp(
    (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist),
    -1,
    1,
  );
  const angleA = Math.acos(cosA);
  // In screen space (+x right, +y down), subtracting angleA rotates counter-clockwise
  // For a limb pointing down (+y, baseAngle = +PI/2), baseAngle - angleA points toward +x (forward)
  const jointAngle = baseAngle - bendDir * angleA;

  const mid: Vec2 = {
    x: root.x + Math.cos(jointAngle) * len1,
    y: root.y + Math.sin(jointAngle) * len1,
  };

  // Recompute actual clamped end
  const end: Vec2 =
    rawDist > maxReach && rawDist > 1e-4
      ? {
          x: root.x + (dx / rawDist) * maxReach,
          y: root.y + (dy / rawDist) * maxReach,
        }
      : { x: target.x, y: target.y };

  return { mid, end };
}

/**
 * Anatomical 2-bone arm IK for upright/walking/live side-profile characters (+x forward, +y down).
 * Guarantees across the ENTIRE 2D target plane:
 *   1. ZERO inverted/hyperextended elbows (`u × f <= 0` always): NEVER picks Solution B (`baseAngle - angleA`),
 *      which used to flip the elbow forward out of the chest while bending the forearm backward into the waist
 *      whenever `aA` exceeded `MAX_UPPER_ANGLE` (e.g. hand resting on heart/belly/hip like dx:18, dy:67).
 *   2. Upper arm stays cleanly inside the natural human side-profile cone (-66° raised forward-up through +103°
 *      hanging down/slightly back; up to +120° only on genuine low walking back-swings with gentle forward flex).
 *   3. Close-to-chest/heart/belly/hip targets use C1-smooth 2.5D Z-foreshortening so the hand stays 100% locked
 *      to the target (props never detach) while the elbow stays tucked naturally along the torso.
 *   4. Behind-spine / behind-head AI mistakes (dx < 0, dy < 72) smoothly arc into a calm resting side arm
 *      BEFORE IK so every intermediate state stays anatomically valid without snapping.
 */
export function solveAnatomicalArmIK(
  root: Vec2,
  target: Vec2,
  len1: number,
  len2: number,
): { mid: Vec2; end: Vec2 } {
  const maxReach = Math.max(1e-3, (len1 + len2) * 0.996);
  const minReach = Math.abs(len1 - len2) + 0.5;

  // Natural human side-profile upper-arm cone (+x=0 forward, +y=+PI/2 down, -y=-PI/2 up):
  // -66° (arm raised high forward-up) through +103° (hanging down to 13° slightly behind vertical).
  const MIN_UPPER_ANGLE = -1.15;
  const MAX_UPPER_ANGLE = 1.80;
  const MAX_BACK_SWING = Math.PI * 0.5 + 0.52; // +120° max natural walking back-swing

  // Calm resting hand hanging naturally at the character's side (gentle forward elbow flex)
  const restTarget: Vec2 = { x: root.x + 3.5, y: root.y + (len1 + len2) * 0.985 };

  // Smoothly route behind-spine / behind-head AI targets (dx < 0, dy < 72) toward calm side rest
  // BEFORE IK (with a gentle forward arc so blended targets never cross the negative-X branch cut).
  // Every forward target (dx >= 0) has restBlend = 0 and keeps 100% exact hand lock.
  const rawDx = target.x - root.x;
  const rawDy = target.y - root.y;
  const behindX = smoothstep(-rawDx / 18);
  const upperY = 1 - smoothstep((rawDy - 44) / 28);
  const restBlend = behindX * upperY;

  const arcFwd = Math.sin(restBlend * Math.PI) * 36;
  const tx = lerp(target.x, restTarget.x, restBlend) + arcFwd;
  const ty = lerp(target.y, restTarget.y, restBlend);

  const dx = tx - root.x;
  const dy = ty - root.y;
  const rawDist = Math.hypot(dx, dy);

  if (rawDist < 1e-4) {
    const mid: Vec2 = {
      x: root.x + Math.cos(MAX_UPPER_ANGLE) * (len1 * 0.84),
      y: root.y + Math.sin(MAX_UPPER_ANGLE) * (len1 * 0.84),
    };
    return { mid, end: { x: root.x, y: root.y } };
  }

  const dist = clamp(rawDist, minReach, maxReach);
  const clampedEnd: Vec2 =
    rawDist > maxReach
      ? { x: root.x + (dx / rawDist) * maxReach, y: root.y + (dy / rawDist) * maxReach }
      : { x: tx, y: ty };

  const baseAngle = Math.atan2(dy, dx);
  const cosA = clamp((len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist), -1, 1);
  const angleA = Math.acos(cosA);

  // ONLY Solution A (baseAngle + angleA): elbow ALWAYS bends back/down so forearm flexes forward/upward (u × f <= 0).
  // NEVER use Solution B (baseAngle - angleA), which bends the elbow forward/hyperextended!
  const unwrappedA = baseAngle + angleA;

  // Case 1: Rigid 2-bone solution sits cleanly inside the natural anatomical cone.
  if (unwrappedA >= MIN_UPPER_ANGLE && unwrappedA <= MAX_UPPER_ANGLE) {
    // Close-to-chin/face 2.5D tuck: when hand is close above the shoulder (e.g. touching chin/brow),
    // foreshorten the humerus slightly and re-solve Law of Cosines so the elbow drops naturally below
    // shoulder height while preserving exact forearm length `len2` and exact hand lock.
    const closeFaceTuck =
      smoothstep((len1 * 0.82 - dist) / (len1 * 0.42)) *
      smoothstep((0.75 - unwrappedA) / 0.75) *
      smoothstep((rawDist - minReach) / 10);
    if (closeFaceTuck > 1e-4) {
      const L1Min = Math.max(len1 * 0.74, len2 - dist + 1.0);
      const L1Eff = lerp(len1, Math.min(len1, L1Min), closeFaceTuck);
      const cosAEff = clamp((L1Eff * L1Eff + dist * dist - len2 * len2) / (2 * L1Eff * dist), -1, 1);
      const aEff = Math.min(MAX_UPPER_ANGLE, baseAngle + Math.acos(cosAEff));
      return {
        mid: {
          x: root.x + Math.cos(aEff) * L1Eff,
          y: root.y + Math.sin(aEff) * L1Eff,
        },
        end: clampedEnd,
      };
    }
    const nearScale = rawDist < minReach ? lerp(0.84, 1.0, rawDist / minReach) : 1.0;
    const L1 = len1 * nearScale;
    return {
      mid: {
        x: root.x + Math.cos(unwrappedA) * L1,
        y: root.y + Math.sin(unwrappedA) * L1,
      },
      end: clampedEnd,
    };
  }

  // Case 2: unwrappedA > MAX_UPPER_ANGLE (hand near heart/chest/belly/waist/hip, or low back-swing).
  if (unwrappedA > MAX_UPPER_ANGLE) {
    const excess = unwrappedA - MAX_UPPER_ANGLE;
    const tFore = smoothstep(excess / 0.55);
    const targetScale = clamp(0.80 + (dist / maxReach) * 0.20, 0.80, 1.0);
    const L1Boundary = len1 * lerp(1.0, targetScale, tFore);

    // Case 2a: Target is on or in front of the MAX_UPPER_ANGLE ray (baseAngle <= MAX_UPPER_ANGLE).
    // Smooth 2.5D Z-foreshortening: upper arm hangs calmly along the torso, forearm angles forward across chest/waist,
    // hand stays 100% locked to target, and elbow flex stays strictly anatomical (u × f <= 0).
    if (baseAngle <= MAX_UPPER_ANGLE) {
      return {
        mid: {
          x: root.x + Math.cos(MAX_UPPER_ANGLE) * L1Boundary,
          y: root.y + Math.sin(MAX_UPPER_ANGLE) * L1Boundary,
        },
        end: clampedEnd,
      };
    }

    // Case 2b: Genuine low-and-behind target (baseAngle > MAX_UPPER_ANGLE, e.g. walking back-swing).
    // C0-continuous transition into a natural back-swing with gentle forward elbow flex (never backward!).
    const backExcess = baseAngle - MAX_UPPER_ANGLE;
    const w = smoothstep(backExcess / 0.22);
    const backSwingA = clamp(baseAngle, MAX_UPPER_ANGLE, MAX_BACK_SWING);
    const flex = 0.14 * w;
    const upperA = Math.min(backSwingA + flex * 0.55, MAX_BACK_SWING + 0.06);
    const foreA = upperA - flex;
    const safeL1Start = Math.min(L1Boundary, Math.max(len1 * 0.78, dist * 0.65));
    const L1 = lerp(safeL1Start, len1, w);
    const L2 = lerp(clamp(dist - safeL1Start, len2 * 0.35, len2), len2, w);
    const mid: Vec2 = {
      x: root.x + Math.cos(upperA) * L1,
      y: root.y + Math.sin(upperA) * L1,
    };
    const end: Vec2 = {
      x: mid.x + Math.cos(foreA) * L2,
      y: mid.y + Math.sin(foreA) * L2,
    };
    return { mid, end };
  }

  // Case 3: Extreme overhead target (unwrappedA < MIN_UPPER_ANGLE).
  // Clamp upper arm to MIN_UPPER_ANGLE (-66°), preserve forearm length & strictly forward flexion.
  const mid: Vec2 = {
    x: root.x + Math.cos(MIN_UPPER_ANGLE) * len1,
    y: root.y + Math.sin(MIN_UPPER_ANGLE) * len1,
  };
  const fx = clampedEnd.x - mid.x;
  const fy = clampedEnd.y - mid.y;
  const fDist = Math.hypot(fx, fy);
  let end = clampedEnd;
  if (fDist > len2 && fDist > 1e-4) {
    const fAng = Math.atan2(fy, fx);
    end = { x: mid.x + Math.cos(fAng) * len2, y: mid.y + Math.sin(fAng) * len2 };
  }
  const ux = mid.x - root.x;
  const uy = mid.y - root.y;
  if (ux * (end.y - mid.y) - uy * (end.x - mid.x) > 0) {
    const foreA = MIN_UPPER_ANGLE - 0.12;
    const fLen = Math.min(len2, Math.max(fDist, len2 * 0.7));
    end = { x: mid.x + Math.cos(foreA) * fLen, y: mid.y + Math.sin(foreA) * fLen };
  }
  return { mid, end };
}

/**
 * Compute forward-kinematics segment pointing DOWN at angle 0, rotating FORWARD (+x) for positive angles.
 */
function limbOffsetDown(angle: number, len: number): Vec2 {
  return {
    x: Math.sin(angle) * len,
    y: Math.cos(angle) * len,
  };
}

/**
 * Compute spine segment pointing UP at angle 0, leaning FORWARD (+x) for positive angles.
 */
function spineOffsetUp(angle: number, len: number): Vec2 {
  return {
    x: Math.sin(angle) * len,
    y: -Math.cos(angle) * len,
  };
}

// ============================================================================
// DEFAULT PROPS PER ACTION
// ============================================================================

export const SABR_STEP_STRIDE_LOCAL = 88.0; // Single-step ground stride in unscaled local coordinates

export function isSabrSalahAction(action: Sabr2DActionId): boolean {
  return (
    action === "salah_ruku_sujood" ||
    action === "salah_qiyam" ||
    action === "salah_ruku" ||
    action === "salah_sujood" ||
    action === "salah_jalsah"
  );
}

export function isSabrWalkingAction(action: Sabr2DActionId | "symbolic_only"): boolean {
  return (
    action === "walk_storm" ||
    action === "walk_suitcase" ||
    action === "lantern_walk" ||
    action === "climb_burden" ||
    action === "walk_courtyard_brisk" ||
    action === "step_across_threshold" ||
    action === "guide_elder_across_bridge" ||
    action === "walk_lantern_procession" ||
    action === "walk_fajr_mosque_path" ||
    action === "carry_lantern_across_arch" ||
    action === "guide_lantern_footbridge"
  );
}

export function getSabrDefaultStepHz(action: Sabr2DActionId): number {
  switch (action) {
    case "walk_courtyard_brisk":
      return 1.80;
    case "walk_suitcase":
      return 1.66;
    case "walk_storm":
      return 1.54;
    case "step_across_threshold":
      return 1.50;
    case "lantern_walk":
      return 1.46;
    case "walk_fajr_mosque_path":
      return 1.44;
    case "carry_lantern_across_arch":
      return 1.42;
    case "guide_lantern_footbridge":
      return 1.38;
    case "walk_lantern_procession":
      return 1.40;
    case "guide_elder_across_bridge":
      return 1.28;
    case "climb_burden":
      return 1.24;
    default:
      return 1.62;
  }
}

/**
 * Computes 100% zero-slip world X placement and `walkCycle` (`tau * 0.5`) so every Sabr 2D world
 * and live-codegen scene moves walking/climbing characters at the EXACT 1:1 ground speed of their planted foot!
 */
export function computeSabrZeroSlipWalkPlacement(params: {
  baseX: number;
  progress01: number;
  beatDurationSec: number;
  scale: number;
  facing?: 1 | -1;
  action: Sabr2DActionId;
  minX?: number;
  maxX?: number;
}): { x: number; walkCycle: number; tau: number } {
  const f: 1 | -1 = params.facing === -1 ? -1 : 1;
  const s = Math.max(0.4, Number.isFinite(params.scale) ? params.scale : 1.0);
  const p = clamp01(Number.isFinite(params.progress01) ? params.progress01 : 0);
  const dur = clamp(Number.isFinite(params.beatDurationSec) ? params.beatDurationSec : 3.0, 1.4, 6.0);
  const minX = params.minX ?? 190;
  const maxX = params.maxX ?? 870;
  const stepWorldPx = SABR_STEP_STRIDE_LOCAL * s;

  const rawTotalSteps = dur * getSabrDefaultStepHz(params.action);
  const maxAllowedSteps = Math.max(1.6, (maxX - minX) / Math.max(24, stepWorldPx));
  const totalSteps = Math.min(rawTotalSteps, maxAllowedSteps);
  const totalDistPx = totalSteps * stepWorldPx;

  let startX: number;
  if (f > 0) {
    startX = clamp(params.baseX - totalDistPx * 0.48, minX, Math.max(minX, maxX - totalDistPx));
  } else {
    startX = clamp(params.baseX + totalDistPx * 0.48, Math.min(maxX, minX + totalDistPx), maxX);
  }

  const tau = p * totalSteps;
  const x = startX + f * tau * stepWorldPx;
  return {
    x,
    walkCycle: tau * 0.5,
    tau,
  };
}

function resolveEffectiveGarmentMode(
  action: Sabr2DActionId,
  explicitMode?: Sabr2DGarmentMode,
): Sabr2DGarmentMode {
  if (explicitMode) return explicitMode;
  if (
    action === "plant_olive_sapling" ||
    action === "draw_well_water" ||
    action === "sweep_sanctuary_courtyard" ||
    action === "pour_clay_jug_water" ||
    action === "harvest_olive_basket" ||
    action === "mend_stone_courtyard_wall" ||
    action === "water_courtyard_sapling" ||
    action === "weave_palm_prayer_mat"
  ) {
    return "travel_tunic";
  }
  return "flowing_thobe";
}

function resolveProp(action: Sabr2DActionId, prop?: Sabr2DPropId): Sabr2DPropId {
  if (prop !== undefined && prop !== "none") return prop;
  // Preserve explicit prop="none" on Sunnah Salah (drawSabr2DPrayerRow draws a shared mosque carpet underneath)
  if (prop === "none" && isSabrSalahAction(action)) return "none";
  switch (action) {
    case "walk_storm":
      return "umbrella_briefcase";
    case "walk_suitcase":
      return "suitcase";
    case "cradle_light":
      return "glowing_light";
    case "salah_ruku_sujood":
    case "salah_qiyam":
    case "salah_ruku":
    case "salah_sujood":
    case "salah_jalsah":
      return "prayer_mat";
    case "climb_burden":
    case "set_down_burden_relief":
      return "burden_stone";
    case "lantern_walk":
      return "lantern";
    case "read_mushaf":
      return "mushaf";
    case "turn_from_phone":
      return "phone_distraction";
    case "make_wudu_shadirvan":
      return "wudu_basin";
    case "give_sadaqah_chest":
      return "sadaqah_box";
    case "console_brother_shoulder":
      return "brother_companion";
    case "write_reflection_qalam":
      return "scholar_desk";
    case "gaze_horizon_contemplate":
      return "walking_staff";
    case "pour_tea_hospitality":
      return "hospitality_tray";
    case "plant_olive_sapling":
      return "olive_sapling";
    case "share_dates_iftar":
      return "dates_bowl";
    case "study_celestial_astrolabe":
      return "brass_astrolabe";
    case "draw_well_water":
      return "well_bucket";
    case "sweep_sanctuary_courtyard":
      return "courtyard_broom";
    case "weigh_just_balance":
      return "mizan_scale";
    case "light_courtyard_lantern":
      return "standing_stone_lantern";
    case "pour_clay_jug_water":
      return "clay_water_pitcher";
    case "bind_leather_manuscript":
      return "manuscript_folio";
    case "unroll_prayer_rug":
      return "rolled_prayer_mat";
    case "tend_lantern_wick":
      return "brass_lantern_stand";
    case "inspect_compass_qibla":
      return "qibla_compass";
    case "harvest_olive_basket":
      return "olive_harvest_basket";
    case "carve_wooden_rahle":
      return "carved_rahle_stand";
    case "offer_warm_bread_basket":
      return "warm_bread_basket";
    case "mend_stone_courtyard_wall":
      return "mason_trowel_stone";
    case "carry_scholar_book_stack":
      return "scholar_book_stack";
    case "unseal_wisdom_scroll":
      return "parchment_scroll";
    case "check_brass_sundial":
      return "stone_sundial_plinth";
    case "sharpen_reed_qalam":
      return "qalam_ink_tray";
    case "offer_warm_bread":
      return "woven_bread_cloth";
    case "water_courtyard_sapling":
      return "copper_watering_can";
    case "roll_calligraphy_scroll":
      return "parchment_scroll_tube";
    case "hang_courtyard_lantern":
      return "hooked_courtyard_lantern";
    case "weave_palm_prayer_mat":
      return "woven_palm_mat_loom";
    case "water_olive_sapling":
      return "brass_watering_can";
    case "tie_travel_satchel":
      return "leather_travel_satchel";
    case "hold_lantern_high":
      return "elevated_brass_lantern";
    case "fold_clean_garment":
      return "folded_linen_thobe";
    case "knock_sanctuary_gate":
      return "carved_sanctuary_knocker";
    case "lift_shield_steady":
      return "damascus_buckler_shield";
    case "release_heavy_chains":
      return "broken_iron_shackles";
    case "offer_water_cup":
      return "brass_water_goblet";
    case "arrange_mosque_sandals":
      return "neatly_aligned_sandals";
    case "plant_beacon_lantern":
      return "pedestal_beacon_lantern";
    case "open_mashrabiya_shutter":
      return "mashrabiya_shutter_frame";
    case "pour_zamzam_cup":
      return "brass_ewer_cup";
    case "trim_olive_branch":
      return "olive_pruning_branch";
    case "sketch_geometric_star":
      return "geometric_divider_slate";
    case "polish_brass_astrolabe":
      return "engraved_astrolabe_cloth";
    case "step_across_threshold":
      return "brass_arch_key";
    case "share_water_traveler":
      return "traveler_water_flask";
    case "guide_elder_across_bridge":
      return "elder_companion_cane";
    case "light_oil_candle_study":
      return "scholar_study_lamp";
    case "plant_date_palm_seed":
      return "date_palm_sprout_bed";
    case "read_hanging_wall_scroll":
      return "hanging_arch_scroll";
    case "dust_off_mosque_threshold":
      return "threshold_stone_brush";
    case "unfasten_travel_cloak":
      return "dusty_travel_cloak";
    case "roll_out_scroll_map":
      return "brass_scroll_table";
    case "raise_crescent_beacon":
      return "crescent_lantern_staff";
    case "cradle_healing_bowl":
      return "copper_herbal_bowl";
    case "place_stone_milestone":
      return "carved_waystone_pillar";
    case "walk_lantern_procession":
      return "swinging_brass_fanous";
    case "pour_olive_oil_lamp":
      return "clay_oil_lamp_jug";
    case "gather_harvest_figs":
      return "woven_fig_basket";
    case "shelter_sapling_from_wind":
      return "windbreak_olive_sapling";
    case "kindle_courtyard_brazier":
      return "brass_courtyard_brazier";
    case "seal_trust_amanah_chest":
      return "cedar_amanah_chest";
    case "clear_desert_waymarker":
      return "desert_waymarker_stone";
    case "mend_courtyard_arch_stone":
      return "carved_keystone_block";
    case "pour_rainwater_stone_trough":
      return "stone_water_trough";
    case "unfold_clean_sajjadah_arch":
      return "mihrab_prayer_sajjadah";
    case "open_knowledge_book_chest":
      return "cedar_manuscript_chest";
    case "tend_pomegranate_orchard_branch":
      return "pomegranate_bough_trellis";
    case "sweep_fallen_leaves_path":
      return "palm_frond_sweeper";
    case "spread_courtyard_mat":
      return "woven_saff_carpet";
    case "lift_orphan_gift_bundle":
      return "wrapped_mercy_bundle";
    case "hang_crescent_oil_lamp":
      return "chained_mihrab_lamp";
    case "inscribe_stone_ayah":
      return "carved_limestone_tablet";
    case "shelter_sapling_wind":
      return "stone_sapling_guard";
    case "walk_fajr_mosque_path":
      return "dawn_brass_lantern";
    case "draw_zamzam_stone_well":
      return "carved_well_pulley";
    case "hang_mosque_arch_qandil":
      return "chained_brass_qandil";
    case "inscribe_parchment_kitab":
      return "angled_calligraphy_desk";
    case "distribute_grain_sadaqah":
      return "woven_grain_measure";
    case "secure_caravan_tent_peg":
      return "cedar_tent_mallet";
    case "shield_flame_lantern_wind":
      return "wind_guarded_lantern";
    case "fold_sajjadah_after_salah":
      return "folded_mihrab_sajjadah";
    case "pour_incense_bakhoor_censer":
      return "brass_bakhoor_mabkhara";
    case "carve_arch_muqarnas_stone":
      return "limestone_chisel_plinth";
    case "arrange_lanterns_ramadan_steps":
      return "tiered_lantern_steps";
    case "untie_travel_scroll_covenant":
      return "wax_sealed_parchment";
    case "rinse_hands_marble_fountain":
      return "octagonal_marble_basin";
    case "trim_courtyard_wick_scissors":
      return "brass_wick_trimmer_lamp";
    case "pour_honey_healing_jar":
      return "earthen_honey_vessel";
    case "roll_caravan_prayer_scroll":
      return "cedar_scroll_case";
    case "brace_mountain_staff_wind":
      return "olivewood_travel_staff";
    case "offer_date_bowl_guest":
      return "brass_date_platter";
    case "mark_qibla_stone_sundial":
      return "carved_qibla_dial";
    case "fold_travel_prayer_rug":
      return "folded_sajjadah_bundle";
    case "fill_ceramic_water_flask":
      return "courtyard_water_spout";
    case "hang_calligraphy_wall_plaque":
      return "wooden_dhikr_plaque";
    case "prune_courtyard_fig_branch":
      return "fig_courtyard_trellis";
    case "carry_lantern_across_arch":
      return "brass_crescent_lantern";
    case "place_mushaf_on_rahle":
      return "inlaid_cedar_rahle";
    case "hang_prayer_beads_niche":
      return "carved_cedar_misbaha_hook";
    case "pour_rosewater_guest_hands":
      return "silver_rosewater_qumqum";
    case "trim_courtyard_pomegranate_bough":
      return "pomegranate_arch_pruner";
    case "inscribe_brass_astrolabe_plate":
      return "engraved_brass_reticle";
    case "raise_sanctuary_banner_lamp":
      return "crescent_courtyard_staff";
    case "offer_warm_milk_traveler":
      return "glazed_ceramic_hospitality_bowl";
    case "pour_rosewater_basin":
      return "copper_rosewater_ewer";
    case "lift_crescent_dome_finial":
      return "brass_dome_finial";
    case "unroll_carpet_saff_row":
      return "embroidered_saff_runner";
    case "tend_pomegranate_harvest":
      return "woven_pomegranate_basket";
    case "inscribe_kufic_brass_plate":
      return "engraved_brass_tablet";
    case "guide_lantern_footbridge":
      return "stone_arch_lantern";
    case "sight_qibla_astrolabe":
      return "engraved_brass_astrolabe";
    case "water_courtyard_jasmine":
      return "copper_watering_ewer";
    case "mend_woven_prayer_mat":
      return "loom_shuttle_sajjadah";
    case "hoist_archway_crescent_lamp":
      return "pulley_courtyard_fanous";
    case "weigh_honest_saffron_scale":
      return "brass_merchant_mizan";
    case "plant_olive_sapling_terrace":
      return "stone_terrace_sapling";
    case "ignite_brass_mihrab_lamp":
      return "carved_mihrab_qandil";
    case "unroll_courtyard_saf_carpet":
      return "woven_emerald_saff_runner";
    case "set_marble_ablution_pitcher":
      return "hammered_copper_ibrik_basin";
    case "stack_scholar_parchment_codices":
      return "cedar_codex_lectern";
    case "lower_bucket_stone_cistern":
      return "arched_stone_cistern_pulley";
    case "shade_courtyard_jasmine_vine":
      return "arched_jasmine_trellis";
    case "unfurl_courtyard_awning":
      return "striped_courtyard_canopy";
    case "burnish_mihrab_lamp_glass":
      return "pierced_brass_qandil_bowl";
    case "stack_charity_flour_sacks":
      return "tied_burlap_sadaqah_sack";
    case "sketch_arch_compass_stone":
      return "brass_mason_dividers";
    case "float_courtyard_water_lantern":
      return "ceramic_basin_lamp";
    case "wind_caravan_compass_chain":
      return "pocket_brass_qibla_dial";
    case "carve_cedar_mihrab_panel":
      return "cedar_mihrab_lattice";
    case "pour_saffron_tea_samovar":
      return "brass_courtyard_samovar";
    case "unfurl_library_codex_scroll":
      return "illuminated_library_codex";
    case "tend_courtyard_fountain_basin":
      return "octagonal_marble_shadirvan";
    case "raise_fajr_lantern_minaret":
      return "archway_fajr_beacon";
    case "arrange_orphan_eid_parcel":
      return "tied_linen_sadaqah_parcel";
    case "carve_cedar_mihrab_screen":
      return "carved_cedar_mashrabiya_panel";
    case "hang_courtyard_water_skin":
      return "leather_courtyard_sabil_skin";
    case "pour_olive_oil_sanctuary_lamp":
      return "spouts_copper_oil_cruet";
    case "arrange_courtyard_stone_lanterns":
      return "stepped_limestone_lantern_row";
    case "unroll_kufic_scroll_lectern":
      return "carved_walnut_scroll_desk";
    case "shade_traveler_palm_canopy":
      return "woven_palm_shade_frame";
    case "polish_brass_mihrab_candelabra":
      return "brass_mihrab_candelabra";
    case "sweep_marble_masjid_colonnade":
      return "palm_courtyard_broom_long";
    case "offer_saffron_dates_tray":
      return "brass_dates_hospitality_tray";
    case "align_brass_qibla_sundial":
      return "stone_brass_qibla_dial";
    case "fold_velvet_masjid_curtain":
      return "emerald_sanctuary_curtain";
    case "carry_clay_water_amphora":
      return "terracotta_charity_amphora";
    case "unfurl_mihrab_arch_banner":
      return "embroidered_mihrab_banner";
    case "pour_zamzam_copper_goblet":
      return "chased_zamzam_pitcher";
    case "carve_cedar_minbar_panel":
      return "cedar_minbar_workbench";
    case "kindle_courtyard_crescent_brazier":
      return "fluted_brass_courtyard_brazier";
    case "tend_courtyard_olive_graft":
      return "terracotta_olive_graft_planter";
    case "align_qibla_brass_compass":
      return "inlaid_marble_qibla_pedestal";
    case "ladle_charity_soup_bowl":
      return "copper_imaret_soup_ladle";
    case "calibrate_courtyard_water_clock":
      return "al_jazari_clepsydra_basin";
    case "carve_cedar_star_panel":
      return "carved_cedar_rosette_panel";
    case "weave_emerald_sanctuary_cloth":
      return "gilded_tapestry_shuttle_frame";
    case "press_golden_olive_oil":
      return "stone_olive_oil_cruet";
    case "set_ramadan_iftar_tray":
      return "brass_iftar_hospitality_tray";
    case "walk_courtyard_brisk":
    case "open_sanctuary_doors":
    case "shield_wind":
    case "sit_bench_wait":
    case "stand_humble":
    case "dua_raised":
    default:
      return "none";
  }
}

// ============================================================================
// AUTHENTIC SUNNAH SALAH 6-KEYFRAME BIOMECHANICAL SOLVER (Sifat Salat an-Nabi)
// ============================================================================

interface SalahKeyframe {
  pelvis: Vec2;
  lowerSpine: number;
  upperSpine: number;
  headAngle: number;
  backThigh: number;
  backShin: number;
  frontThigh: number;
  frontShin: number;
  backFootPitch: number;
  frontFootPitch: number;
  frontHand: Vec2;
  backHand: Vec2;
  upperArmScale: number;
  forearmScale: number;
  rukuBlend: number;
  sujoodBlend: number;
  kneelBlend: number;
}

const SALAH_KF_TAKBIR: SalahKeyframe = {
  pelvis: { x: -66, y: -162.5 },
  lowerSpine: 0.012,
  upperSpine: 0.032,
  headAngle: 0.14,
  backThigh: 0.045,
  backShin: -0.045,
  frontThigh: 0.015,
  frontShin: -0.015,
  backFootPitch: 0,
  frontFootPitch: 0,
  // Sunnah Raf' al-Yadayn: palms raised respectfully beside shoulders/ears
  frontHand: { x: -41, y: -266 },
  backHand: { x: -44, y: -268 },
  upperArmScale: 0.92,
  forearmScale: 0.88,
  rukuBlend: 0,
  sujoodBlend: 0,
  kneelBlend: 0,
};

const SALAH_KF_QIYAM: SalahKeyframe = {
  pelvis: { x: -66, y: -162.5 },
  lowerSpine: 0.015,
  upperSpine: 0.045,
  headAngle: 0.19,
  backThigh: 0.045,
  backShin: -0.045,
  frontThigh: 0.015,
  frontShin: -0.015,
  backFootPitch: 0,
  frontFootPitch: 0,
  // Sunnah Wad' al-Yadayn 'ala as-Sadr: right hand folded gently over left on chest
  frontHand: { x: -46, y: -214 },
  backHand: { x: -48, y: -215 },
  upperArmScale: 0.96,
  forearmScale: 0.46,
  rukuBlend: 0,
  sujoodBlend: 0,
  kneelBlend: 0,
};

const SALAH_KF_RUKU: SalahKeyframe = {
  // Hips shift slightly back to balance 90° flat horizontal spine while keeping ankles locked at x=-66.1!
  pelvis: { x: -79, y: -158.0 },
  lowerSpine: 1.52,
  upperSpine: 1.57, // Exact 90.0° level horizontal back
  headAngle: 1.57, // Head straight in line with flat back (neither lifted nor drooping — Sahih Muslim 498)
  backThigh: 0.27,
  backShin: -0.12,
  frontThigh: 0.24,
  frontShin: -0.09,
  backFootPitch: 0,
  frontFootPitch: 0,
  // Palms gripping kneecaps firmly with straight arms
  frontHand: { x: -55.0, y: -77.5 },
  backHand: { x: -53.0, y: -78.2 },
  upperArmScale: 1.0,
  forearmScale: 1.0,
  rukuBlend: 1,
  sujoodBlend: 0,
  kneelBlend: 0,
};

const SALAH_KF_DESCENT_KNEEL: SalahKeyframe = {
  // Natural mid-descent: toes stay planted at back of mat while knees bend forward toward mat
  pelvis: { x: -52, y: -88.0 },
  lowerSpine: 0.78,
  upperSpine: 0.96,
  headAngle: 1.12,
  backThigh: 0.88,
  backShin: -1.16,
  frontThigh: 0.85,
  frontShin: -1.13,
  backFootPitch: 0.62,
  frontFootPitch: 0.62,
  frontHand: { x: 52.0, y: -46.0 },
  backHand: { x: 49.0, y: -48.0 },
  upperArmScale: 0.88,
  forearmScale: 0.90,
  rukuBlend: 0.12,
  sujoodBlend: 0.45,
  kneelBlend: 0.68,
};

const SALAH_KF_SUJOOD: SalahKeyframe = {
  // Authentic 7-bone Sunnah Sujood (Bukhari 812 & 822):
  // Upright Qibla-facing toes (+12.3), knees (+12.4), flat palms (+12.3), and forehead (+12.4)
  // ALL rest on the exact same mat plane, while elbows stay clearly LIFTED off the mat (raf' al-mirfaqayn)!
  pelvis: { x: -7, y: -78.0 },
  lowerSpine: 1.94,
  upperSpine: 2.11,
  headAngle: 2.18,
  backThigh: 0.30,
  backShin: -1.845,
  frontThigh: 0.27,
  frontShin: -1.845,
  backFootPitch: 1.04,
  frontFootPitch: 1.04,
  frontHand: { x: 99.0, y: 5.3 },
  backHand: { x: 94.0, y: 4.8 },
  upperArmScale: 0.66,
  forearmScale: 0.78,
  rukuBlend: 0,
  sujoodBlend: 1,
  kneelBlend: 1,
};

const SALAH_KF_JALSAH: SalahKeyframe = {
  // Authentic Sunnah Iftirash sitting: left foot tucked flat horizontally, right foot upright on Qibla-facing toes
  pelvis: { x: -58, y: -36.0 },
  lowerSpine: 0.045,
  upperSpine: 0.095,
  headAngle: 0.22,
  backThigh: 1.09,
  backShin: -1.64,
  frontThigh: 1.085,
  frontShin: -1.845,
  backFootPitch: 2.98,
  frontFootPitch: 1.04,
  frontHand: { x: 4.0, y: -9.0 },
  backHand: { x: 7.0, y: -10.5 },
  upperArmScale: 0.96,
  forearmScale: 0.88,
  rukuBlend: 0,
  sujoodBlend: 0,
  kneelBlend: 1,
};

function blendSalahKeyframes(
  a: SalahKeyframe,
  b: SalahKeyframe,
  u: number,
  forwardHandArcPx = 0,
  verticalHandArcPx = 0,
): SalahKeyframe {
  const arcBell = Math.sin(clamp01(u) * Math.PI);
  const arcX = arcBell * forwardHandArcPx;
  const arcY = arcBell * verticalHandArcPx;
  // Mid-transition natural arm un-foreshortening so Sujood<->Jalsah/Ruku blends never hit 2-bone IK stretch snap
  const armScaleBoost = arcBell * Math.abs(b.upperArmScale - a.upperArmScale) * 0.42;
  return {
    pelvis: { x: lerp(a.pelvis.x, b.pelvis.x, u), y: lerp(a.pelvis.y, b.pelvis.y, u) },
    lowerSpine: lerp(a.lowerSpine, b.lowerSpine, u),
    upperSpine: lerp(a.upperSpine, b.upperSpine, u),
    headAngle: lerp(a.headAngle, b.headAngle, u),
    backThigh: lerp(a.backThigh, b.backThigh, u),
    backShin: lerp(a.backShin, b.backShin, u),
    frontThigh: lerp(a.frontThigh, b.frontThigh, u),
    frontShin: lerp(a.frontShin, b.frontShin, u),
    backFootPitch: lerp(a.backFootPitch, b.backFootPitch, u),
    frontFootPitch: lerp(a.frontFootPitch, b.frontFootPitch, u),
    frontHand: {
      x: lerp(a.frontHand.x, b.frontHand.x, u) + arcX,
      y: lerp(a.frontHand.y, b.frontHand.y, u) + arcY,
    },
    backHand: {
      x: lerp(a.backHand.x, b.backHand.x, u) + arcX,
      y: lerp(a.backHand.y, b.backHand.y, u) + arcY,
    },
    upperArmScale: Math.min(1.0, lerp(a.upperArmScale, b.upperArmScale, u) + armScaleBoost),
    forearmScale: Math.min(1.0, lerp(a.forearmScale, b.forearmScale, u) + armScaleBoost * 0.7),
    rukuBlend: lerp(a.rukuBlend, b.rukuBlend, u),
    sujoodBlend: lerp(a.sujoodBlend, b.sujoodBlend, u),
    kneelBlend: lerp(a.kneelBlend, b.kneelBlend, u),
  };
}

function buildSunnahSalahPose(
  action: "salah_ruku_sujood" | "salah_qiyam" | "salah_ruku" | "salah_sujood" | "salah_jalsah",
  beat: number,
  breath: number,
): LocalPose {
  let kf: SalahKeyframe;

  if (action === "salah_qiyam") {
    // 0.00..0.16: Raise hands for Takbirat al-Ihram -> 0.16..0.24: hold -> 0.24..0.44: fold on chest -> 0.44..1.00: tranquil Qiyam
    const SALAH_KF_STAND_READY: SalahKeyframe = {
      ...SALAH_KF_QIYAM,
      frontHand: { x: -58, y: -154 },
      backHand: { x: -61, y: -155 },
      forearmScale: 0.96,
    };
    if (beat < 0.16) {
      kf = blendSalahKeyframes(SALAH_KF_STAND_READY, SALAH_KF_TAKBIR, smootherstep(clamp01(beat / 0.16)), 18);
    } else if (beat < 0.24) {
      kf = SALAH_KF_TAKBIR;
    } else if (beat < 0.44) {
      kf = blendSalahKeyframes(SALAH_KF_TAKBIR, SALAH_KF_QIYAM, smootherstep(clamp01((beat - 0.24) / 0.20)), 10);
    } else {
      kf = SALAH_KF_QIYAM;
    }
  } else if (action === "salah_ruku") {
    // Qiyam -> Raf' al-Yadayn -> Bow to 90° flat-back Ruku' (tuma'ninah) -> Rise with Raf' al-Yadayn to upright Qawmah/I'tidal!
    if (beat < 0.12) {
      kf = SALAH_KF_QIYAM;
    } else if (beat < 0.22) {
      kf = blendSalahKeyframes(SALAH_KF_QIYAM, SALAH_KF_TAKBIR, smootherstep(clamp01((beat - 0.12) / 0.10)), 10);
    } else if (beat < 0.40) {
      kf = blendSalahKeyframes(SALAH_KF_TAKBIR, SALAH_KF_RUKU, smootherstep(clamp01((beat - 0.22) / 0.18)), 30);
    } else if (beat < 0.65) {
      kf = SALAH_KF_RUKU;
    } else if (beat < 0.84) {
      kf = blendSalahKeyframes(SALAH_KF_RUKU, SALAH_KF_TAKBIR, smootherstep(clamp01((beat - 0.65) / 0.19)), 28);
    } else if (beat < 0.94) {
      kf = blendSalahKeyframes(SALAH_KF_TAKBIR, SALAH_KF_QIYAM, smootherstep(clamp01((beat - 0.84) / 0.10)), 10);
    } else {
      kf = SALAH_KF_QIYAM;
    }
  } else if (action === "salah_sujood") {
    // Upright Qawmah/Qiyam (tuma'ninah) -> Biomechanical knee-first descent -> Tranquil 7-bone Sunnah Sujood!
    if (beat < 0.12) {
      kf = SALAH_KF_QIYAM;
    } else if (beat < 0.32) {
      kf = blendSalahKeyframes(SALAH_KF_QIYAM, SALAH_KF_DESCENT_KNEEL, smootherstep(clamp01((beat - 0.12) / 0.20)), 10);
    } else if (beat < 0.54) {
      kf = blendSalahKeyframes(SALAH_KF_DESCENT_KNEEL, SALAH_KF_SUJOOD, smootherstep(clamp01((beat - 0.32) / 0.22)), 6);
    } else {
      kf = SALAH_KF_SUJOOD;
    }
  } else if (action === "salah_jalsah") {
    // Rise calmly from Sujood into Sunnah Iftirash Jalsah / Tashahhud sitting with unhurried waqar & tuma'ninah
    // Natural slight upward lift (-16px) & gentle arc keep elbows silky & well clear of max-reach snap!
    if (beat < 0.48) {
      const u = smootherstep(clamp01(beat / 0.48));
      kf = blendSalahKeyframes(SALAH_KF_SUJOOD, SALAH_KF_JALSAH, u, -6, -16);
    } else {
      kf = SALAH_KF_JALSAH;
    }
  } else {
    // Full authentic sequence (`salah_ruku_sujood`):
    // NEVER skips Qawmah / I'tidal, and moves with unhurried dignity (waqar & tuma'ninah, <12px/frame at 60fps)!
    // 0.00..0.09: Gentle final settle into 90° flat-back Ruku'
    // 0.09..0.20: Hold Ruku' with tranquil Tuma'ninah (hands gripping knees)
    // 0.20..0.36: Unhurried rise ALL THE WAY UP ("Sami'Allahu liman hamidah") with Sunnah Raf' al-Yadayn!
    // 0.36..0.42: Settle hands calmly into upright Qawmah / I'tidal
    // 0.42..0.50: Hold full upright Qawmah / I'tidal with Tuma'ninah ("Rabbana wa lakal-hamd")!
    // 0.50..0.67: Smooth biomechanical knee-bend descent onto prayer mat (planted toes!)
    // 0.67..0.85: Smoothly settle palms & forehead onto prayer mat (elbows lifted!)
    // 0.85..1.00: Hold serene 7-bone Sunnah Sujood with Tuma'ninah
    const SALAH_KF_RUKU_SETTLE: SalahKeyframe = {
      ...SALAH_KF_RUKU,
      lowerSpine: 1.38,
      upperSpine: 1.44,
      headAngle: 1.44,
      frontHand: { x: -53.5, y: -88.0 },
      backHand: { x: -51.5, y: -88.8 },
    };
    if (beat < 0.09) {
      kf = blendSalahKeyframes(SALAH_KF_RUKU_SETTLE, SALAH_KF_RUKU, smootherstep(clamp01(beat / 0.09)), 6);
    } else if (beat < 0.20) {
      kf = SALAH_KF_RUKU;
    } else if (beat < 0.36) {
      kf = blendSalahKeyframes(SALAH_KF_RUKU, SALAH_KF_TAKBIR, smootherstep(clamp01((beat - 0.20) / 0.16)), 28);
    } else if (beat < 0.42) {
      kf = blendSalahKeyframes(SALAH_KF_TAKBIR, SALAH_KF_QIYAM, smootherstep(clamp01((beat - 0.36) / 0.06)), 8);
    } else if (beat < 0.50) {
      kf = SALAH_KF_QIYAM;
    } else if (beat < 0.67) {
      kf = blendSalahKeyframes(SALAH_KF_QIYAM, SALAH_KF_DESCENT_KNEEL, smootherstep(clamp01((beat - 0.50) / 0.17)), 10);
    } else if (beat < 0.85) {
      kf = blendSalahKeyframes(SALAH_KF_DESCENT_KNEEL, SALAH_KF_SUJOOD, smootherstep(clamp01((beat - 0.67) / 0.18)), 6);
    } else {
      kf = SALAH_KF_SUJOOD;
    }
  }

  // Subtle 60fps khushu' physiological breathing damped during prostration so forehead stays rock-solid on mat
  const breathScale = 1 - kf.sujoodBlend * 0.65;
  const calmBreath = breath * 0.011 * breathScale;

  return {
    pelvis: {
      x: kf.pelvis.x,
      y: kf.pelvis.y - breath * 0.7 * kf.sujoodBlend,
    },
    lowerSpineAngle: kf.lowerSpine + calmBreath * 0.5,
    upperSpineAngle: kf.upperSpine + calmBreath,
    headAngle: kf.headAngle + calmBreath * 0.4,
    backThighAngle: kf.backThigh,
    backShinAngle: kf.backShin,
    frontThighAngle: kf.frontThigh,
    frontShinAngle: kf.frontShin,
    backFootPitch: kf.backFootPitch,
    frontFootPitch: kf.frontFootPitch,
    backUpperArmAngle: 0,
    backForearmAngle: 0,
    frontUpperArmAngle: 0,
    frontForearmAngle: 0,
    backHandTarget: kf.backHand,
    frontHandTarget: kf.frontHand,
    backElbowBend: -1,
    frontElbowBend: -1,
    backUpperArmScale: kf.upperArmScale,
    frontUpperArmScale: kf.upperArmScale,
    backForearmScale: kf.forearmScale,
    frontForearmScale: kf.forearmScale,
    hipStaggerX: 4,
    shoulderStaggerX: 4,
    sujoodBlend: kf.sujoodBlend,
    rukuBlend: kf.rukuBlend,
    kneelBlend: kf.kneelBlend,
  };
}

// ============================================================================
// PROCEDURAL 60FPS POSE SOLVERS FOR ALL 16 ACTIONS
// ============================================================================

/**
 * Exact Richard Williams 4-pose (Contact -> Down -> Passing -> Up) zero-slip 2-bone IK leg solver
 * coupled 1:1 with `SABR_STEP_STRIDE_LOCAL` (`walkCycle = tau * 0.5`).
 */
function solveSabrZeroSlipWalkLegsIK(params: {
  tau: number;
  crouchOffset?: number;
}): {
  pelvisY: number;
  backAnkleTarget: Vec2;
  frontAnkleTarget: Vec2;
  backFootPitch: number;
  frontFootPitch: number;
  armWave: number;
  forearmLagWave: number;
  spineFollow: number;
  stridePhase: number;
} {
  const tau = Math.max(0, params.tau);
  const k = Math.floor(tau);
  const u = tau - k;
  const frontIsStance = k % 2 === 0;
  const crouch = params.crouchOffset ?? 0;

  // 1. Stance foot pinned at walk-space `k * SABR_STEP_STRIDE_LOCAL` relative to pelvis `(tau - 0.44) * S`
  const HEEL_STRIKE_PITCH = -0.30;
  const TOE_OFF_PITCH = 0.44;
  let stancePitch = 0;
  if (u < 0.16) {
    stancePitch = lerp(HEEL_STRIKE_PITCH, 0, smootherstep(u / 0.16));
  } else if (u < 0.64) {
    stancePitch = 0;
  } else {
    stancePitch = lerp(0, TOE_OFF_PITCH, smootherstep((u - 0.64) / 0.36));
  }
  const stanceHeelLift = stancePitch > 0 ? Math.sin(stancePitch) * 16.5 : 0;
  const pivotCompX =
    stancePitch > 0
      ? (1 - Math.cos(stancePitch)) * FOOT_TOE_FWD
      : -(1 - Math.cos(stancePitch)) * FOOT_HEEL_BACK;
  const stanceAnkleX = (0.44 - u) * SABR_STEP_STRIDE_LOCAL + pivotCompX;
  const stanceAnkleY = -FOOT_SOLE - stanceHeelLift;

  // 2. Swing foot seamlessly matches exact stance toe-off at u=0 and exact heel-strike at u=1 (0px knee pop!)
  const toeOffHeelLift = Math.sin(TOE_OFF_PITCH) * 16.5;
  const toeOffPivotCompX = (1 - Math.cos(TOE_OFF_PITCH)) * FOOT_TOE_FWD;
  const heelStrikePivotCompX = -(1 - Math.cos(HEEL_STRIKE_PITCH)) * FOOT_HEEL_BACK;
  const swingAdvance = smootherstep(u);
  const swingWorldStartX = -0.56 * SABR_STEP_STRIDE_LOCAL + toeOffPivotCompX;
  const swingWorldEndX = 1.44 * SABR_STEP_STRIDE_LOCAL + heelStrikePivotCompX;
  const swingAnkleX = lerp(swingWorldStartX, swingWorldEndX, swingAdvance) - u * SABR_STEP_STRIDE_LOCAL;
  const swingBaseY = lerp(-FOOT_SOLE - toeOffHeelLift, -FOOT_SOLE, smootherstep(u));
  // C∞ skewed sine-squared lift bell: exact zero vertical velocity at toe-off (u=0) & heel-strike (u=1), natural peak ~u=0.45
  const liftSin = Math.sin(clamp01(u) * Math.PI);
  const swingLift = liftSin * liftSin * (1.18 - 0.36 * clamp01(u)) * 26.0;
  let swingPitch = 0;
  if (u < 0.42) {
    swingPitch = lerp(TOE_OFF_PITCH, 0.22, smootherstep(u / 0.42));
  } else {
    swingPitch = lerp(0.22, HEEL_STRIKE_PITCH, smootherstep((u - 0.42) / 0.58));
  }
  const swingAnkleY = swingBaseY - swingLift;

  // 3. Richard Williams Contact -> Down -> Passing -> Up vertical hip trajectory (C∞ periodic Fourier, zero mid-step velocity stalls!)
  const wPhase = u * Math.PI * 2;
  const pelvisY =
    -160.8 +
    6.4 * Math.sin(wPhase - 2.38) -
    1.1 * Math.cos(wPhase * 2 - 0.35) +
    crouch;

  const fullCyclePhase = ((k % 2) + u) * Math.PI;
  const armWave = -Math.cos(fullCyclePhase - 0.14);
  const forearmLagWave = -Math.cos(fullCyclePhase - 0.44);
  const spineFollow = Math.sin((u - 0.18) * Math.PI * 2) * 0.018;

  return {
    pelvisY,
    frontAnkleTarget: frontIsStance
      ? { x: stanceAnkleX, y: stanceAnkleY }
      : { x: swingAnkleX, y: swingAnkleY },
    backAnkleTarget: frontIsStance
      ? { x: swingAnkleX, y: swingAnkleY }
      : { x: stanceAnkleX, y: stanceAnkleY },
    frontFootPitch: frontIsStance ? stancePitch : swingPitch,
    backFootPitch: frontIsStance ? swingPitch : stancePitch,
    armWave,
    forearmLagWave,
    spineFollow,
    stridePhase: fullCyclePhase,
  };
}

function buildActionPose(
  action: Sabr2DActionId,
  tSec: number,
  beatProgress01: number,
  voiceEnergy: number,
  walkCycle: number | undefined,
  leanOverride: number | undefined,
  prop: Sabr2DPropId,
): LocalPose {
  const t = Number.isFinite(tSec) ? tSec : 0;
  const beat = clamp01(Number.isFinite(beatProgress01) ? beatProgress01 : 0);
  const voice = clamp01(Number.isFinite(voiceEnergy) ? voiceEnergy : 0);

  // Subtle continuous physiological breathing (alive at 60fps)
  const breath = Math.sin(t * 1.85);
  const microBreath = Math.sin(t * 3.7) * 0.25;
  const voicePulse = voice * (0.65 + 0.35 * Math.sin(t * 9.5));

  let pose: LocalPose;

  switch (action) {
    // ------------------------------------------------------------------------
    // 1. WALK_STORM: Zero-slip 2-bone IK film stride against heavy rain/wind
    // ------------------------------------------------------------------------
    case "walk_storm": {
      const tau = walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("walk_storm");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau, crouchOffset: 3.5 });
      const gust = Math.sin(t * 2.8) * 0.6 + Math.sin(t * 6.3 + 0.7) * 0.4;
      const hasUmbrella = prop === "umbrella_briefcase" || prop === "umbrella_only";
      const hasBriefcase = prop === "umbrella_briefcase" || prop === "briefcase";

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.17 + gust * 0.03 + breath * 0.015 + wk.spineFollow * 0.5,
        upperSpineAngle: 0.26 + gust * 0.05 + breath * 0.02 + voicePulse * 0.02 + wk.spineFollow,
        headAngle: 0.17 + gust * 0.035 - wk.spineFollow * 0.65,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: hasBriefcase
          ? -0.40 - wk.armWave * 0.16
          : -wk.armWave * 0.40,
        backForearmAngle: hasBriefcase
          ? -0.28 - wk.forearmLagWave * 0.12
          : -wk.forearmLagWave * 0.42 + 0.24,
        frontUpperArmAngle: hasUmbrella ? 0.26 + gust * 0.04 : wk.armWave * 0.42,
        frontForearmAngle: hasUmbrella ? 1.92 + gust * 0.06 : wk.forearmLagWave * 0.42 + 0.30,
        frontHandTarget: hasUmbrella
          ? {
              x: 74 + gust * 3.5 - wk.armWave * 2,
              y: wk.pelvisY - 82 + gust * 2.5,
            }
          : undefined,
        frontElbowBend: -1,
        hipStaggerX: 5,
        shoulderStaggerX: 6,
        windGust: gust,
        stridePhase: wk.stridePhase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 2. SHIELD_WIND: Leaning back bracing against fierce rain/storm (step_60)
    // ------------------------------------------------------------------------
    case "shield_wind": {
      const gust = Math.sin(t * 3.4) * 0.55 + Math.sin(t * 7.9 + 1.1) * 0.45;
      const bracePulse = Math.sin(t * 1.9) * 0.04;
      const microTremor = Math.sin(t * 14.0) * 0.014;

      const pelvisY = -(THIGH_LEN + SHIN_LEN - 28);
      pose = {
        pelvis: { x: -6, y: pelvisY },
        lowerSpineAngle: -0.22 - gust * 0.045 - bracePulse,
        upperSpineAngle: -0.34 - gust * 0.06 - bracePulse - microTremor,
        headAngle: 0.18 + gust * 0.04 + microTremor,
        backThighAngle: 0.46 + gust * 0.02,
        backShinAngle: -0.52 - gust * 0.02,
        frontThighAngle: 0.66 + gust * 0.02,
        frontShinAngle: -0.34 - gust * 0.015,
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        backUpperArmAngle: -0.34 - gust * 0.05,
        backForearmAngle: 0.42 - gust * 0.04,
        frontUpperArmAngle: 1.08 + gust * 0.06,
        frontForearmAngle: 2.74 + gust * 0.05,
        frontHandTarget: {
          x: 6 + gust * 3.5,
          y: pelvisY - 128 + gust * 2.5,
        },
        frontElbowBend: -1,
        hipStaggerX: 10,
        shoulderStaggerX: 6,
        windGust: gust,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 3. WALK_SUITCASE: Zero-slip 2-bone IK upright traveler walk (step_36)
    // ------------------------------------------------------------------------
    case "walk_suitcase": {
      const tau = walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("walk_suitcase");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau });

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.05 + breath * 0.012 + wk.spineFollow * 0.5,
        upperSpineAngle: 0.09 + breath * 0.016 + wk.spineFollow,
        headAngle: 0.04 + Math.sin(t * 0.9) * 0.025 + voicePulse * 0.02 - wk.spineFollow * 0.65,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: -wk.armWave * 0.38,
        backForearmAngle: -wk.forearmLagWave * 0.38 + 0.24,
        frontUpperArmAngle: -0.05 + wk.armWave * 0.11,
        frontForearmAngle: 0.08 + wk.forearmLagWave * 0.08,
        hipStaggerX: 5,
        shoulderStaggerX: 5,
        stridePhase: wk.stridePhase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 4. SIT_BENCH_WAIT: Patiently waiting on wooden departure bench (step_36)
    // ------------------------------------------------------------------------
    case "sit_bench_wait": {
      const gazeArc = smootherstep(clamp01((beat - 0.14) / 0.56));
      const settleBack = smootherstep(clamp01((beat - 0.72) / 0.24));
      const leanCycle = Math.sin(beat * Math.PI);
      const shoulderSettle = Math.sin(t * 1.45) * 0.028;
      const subtleTap = smootherstep(Math.max(0, Math.sin(t * 2.2))) * 0.07;
      const pelvisY = -(SHIN_LEN + FOOT_SOLE);

      pose = {
        pelvis: { x: -18 + leanCycle * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.06, 0.14, leanCycle) + shoulderSettle * 0.5,
        upperSpineAngle: lerp(0.14, 0.24, leanCycle) - settleBack * 0.08 + shoulderSettle + breath * 0.018,
        headAngle: lerp(0.22, -0.16, gazeArc) + settleBack * 0.08 + voicePulse * 0.025,
        backThighAngle: 1.48,
        backShinAngle: -0.04,
        frontThighAngle: 1.44,
        frontShinAngle: 0.06,
        backFootPitch: 0.0,
        frontFootPitch: -subtleTap,
        backUpperArmAngle: lerp(0.22, 0.38, leanCycle) + shoulderSettle,
        backForearmAngle: lerp(1.02, 1.32, gazeArc) + breath * 0.02,
        frontUpperArmAngle: lerp(0.32, 0.48, leanCycle) + shoulderSettle,
        frontForearmAngle: lerp(1.12, 1.44, gazeArc) - settleBack * 0.14 + breath * 0.022,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 5. CRADLE_LIGHT: Tenderly cradling a radiant golden sphere of Noor light
    // ------------------------------------------------------------------------
    case "cradle_light": {
      const rock = Math.sin(t * 1.65);
      const rockSlow = Math.sin(t * 0.92);
      const embrace01 = smootherstep(clamp01(beat / 0.34));
      const uplift01 = smootherstep(clamp01((beat - 0.44) / 0.46));

      const pelvisY = -(THIGH_LEN + SHIN_LEN - 10) + rock * 3.4 - embrace01 * 2.5 - uplift01 * 4.2;
      pose = {
        pelvis: { x: -8 + embrace01 * 6 + uplift01 * 5 + rockSlow * 5.8, y: pelvisY },
        lowerSpineAngle: lerp(0.02, 0.09, embrace01) - uplift01 * 0.08 + rockSlow * 0.032,
        upperSpineAngle: lerp(0.22, 0.35, embrace01) - uplift01 * 0.14 + rock * 0.045 + breath * 0.016,
        headAngle: lerp(0.28, 0.40, embrace01) - uplift01 * 0.22 + rock * 0.045 + voicePulse * 0.028,
        backThighAngle: 0.28 - uplift01 * 0.10 + rockSlow * 0.025,
        backShinAngle: -0.34 + uplift01 * 0.12 - rockSlow * 0.015,
        frontThighAngle: 0.14 - uplift01 * 0.05 + rockSlow * 0.02,
        frontShinAngle: -0.12 + uplift01 * 0.05 - rockSlow * 0.015,
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        backUpperArmAngle: lerp(-0.16, 0.12, uplift01) + rock * 0.055,
        backForearmAngle: lerp(1.42, 1.72, uplift01) + rock * 0.075 + voicePulse * 0.035,
        frontUpperArmAngle: lerp(-0.24, 0.08, uplift01) + rock * 0.055,
        frontForearmAngle: lerp(1.36, 1.66, uplift01) + rock * 0.075 + voicePulse * 0.035,
        hipStaggerX: 6,
        shoulderStaggerX: 4,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 6. STAND_HUMBLE: Reverent Qiyam stance with arrival weight-settle, folded chest hands & calm breath sway
    // ------------------------------------------------------------------------
    case "stand_humble": {
      const arrive = smootherstep(clamp01(beat / 0.36));
      const reflect01 = smootherstep(clamp01((beat - 0.52) / 0.38));
      const sway = Math.sin(t * 1.25) * 0.034;
      const kneeDip = Math.sin(arrive * Math.PI) * 3.5 + Math.sin(t * 1.75) * 2.2;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4 - kneeDip + reflect01 * 2.0);
      pose = {
        pelvis: { x: lerp(-8, 2, arrive) + Math.sin(t * 1.05) * 4.8, y: pelvisY },
        lowerSpineAngle: lerp(0.06, 0.01, arrive) + reflect01 * 0.035 + sway * 0.65,
        upperSpineAngle: lerp(0.11, 0.05, arrive) + reflect01 * 0.055 + breath * 0.028 + sway,
        headAngle: lerp(0.04, 0.24, arrive) - reflect01 * 0.14 + breath * 0.032 + voicePulse * 0.048,
        backThighAngle: 0.07 + sway * 0.50 + kneeDip * 0.006,
        backShinAngle: -0.07 - sway * 0.50 - kneeDip * 0.006,
        frontThighAngle: 0.03 + sway * 0.40 + kneeDip * 0.006,
        frontShinAngle: -0.03 - sway * 0.40 - kneeDip * 0.006,
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        backUpperArmAngle: lerp(-0.18, 0.02, arrive) + reflect01 * 0.08 + breath * 0.026,
        backForearmAngle: lerp(0.76, 1.66, arrive) + reflect01 * 0.12 + breath * 0.038,
        frontUpperArmAngle: lerp(-0.22, -0.02, arrive) + reflect01 * 0.08 + breath * 0.026,
        frontForearmAngle: lerp(0.70, 1.60, arrive) + reflect01 * 0.14 + breath * 0.038 + voicePulse * 0.04,
        backForearmScale: lerp(0.82, 0.44, arrive),
        frontForearmScale: lerp(0.80, 0.42, arrive),
        hipStaggerX: 5,
        shoulderStaggerX: 4,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 7. SUNNAH SALAH ACTIONS (100% Authentic Sifat Salat an-Nabi Fiqh & 7-Bone Sujood)
    // ------------------------------------------------------------------------
    case "salah_ruku_sujood":
    case "salah_qiyam":
    case "salah_ruku":
    case "salah_sujood":
    case "salah_jalsah": {
      pose = buildSunnahSalahPose(action, beat, breath);
      break;
    }

    // ------------------------------------------------------------------------
    // 8. DUA_RAISED: Smooth 60fps raising of palms into open supplication & lifted gaze
    // ------------------------------------------------------------------------
    case "dua_raised": {
      const raiseU = smootherstep(clamp01(beat / 0.34));
      const lift = Math.sin(t * 1.55) * 0.058 + voicePulse * 0.085;
      const sway = Math.sin(t * 0.96) * 0.028;
      const breathDip = Math.sin(raiseU * Math.PI) * 3.5;

      pose = {
        pelvis: {
          x: Math.sin(t * 1.25) * 4.5 + lerp(4, -4, raiseU),
          y: -(THIGH_LEN + SHIN_LEN - 4 - raiseU * 4.2 + breathDip),
        },
        lowerSpineAngle: lerp(0.06, -0.04, raiseU) + sway * 0.7,
        upperSpineAngle: lerp(0.09, -0.075, raiseU) - breath * 0.028 + sway,
        headAngle: lerp(0.16, -0.24, raiseU) - lift * 0.45 + microBreath * 0.025,
        backThighAngle: 0.07 + breathDip * 0.005,
        backShinAngle: -0.07 - breathDip * 0.005,
        frontThighAngle: 0.025 + breathDip * 0.005,
        frontShinAngle: -0.025 - breathDip * 0.005,
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        backUpperArmAngle: lerp(0.06, 0.44, raiseU) + lift * 0.50,
        backForearmAngle: lerp(1.18, 2.00, raiseU) + lift,
        frontUpperArmAngle: lerp(0.02, 0.36, raiseU) + lift * 0.50,
        frontForearmAngle: lerp(1.12, 1.92, raiseU) + lift,
        hipStaggerX: 5,
        shoulderStaggerX: 5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 9. CLIMB_BURDEN: Zero-slip 2-bone IK uphill climb bearing heavy boulder
    // ------------------------------------------------------------------------
    case "climb_burden": {
      const tau = walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("climb_burden");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau, crouchOffset: 12.0 });
      const strainPulse = wk.spineFollow * 2.2;

      const pelvis: Vec2 = { x: 0, y: wk.pelvisY };
      const lowerSpine = 0.44 + strainPulse;
      const upperSpine = 0.62 + strainPulse * 1.2 + breath * 0.02;
      const chest = vecAdd(pelvis, spineOffsetUp(lowerSpine, LOWER_SPINE_LEN));
      const shoulder = vecAdd(chest, spineOffsetUp(upperSpine, UPPER_SPINE_LEN));
      const stoneCenter: Vec2 = { x: shoulder.x - 24, y: shoulder.y - 36 };

      pose = {
        pelvis,
        lowerSpineAngle: lowerSpine,
        upperSpineAngle: upperSpine,
        headAngle: 0.54 + strainPulse * 0.55 - voicePulse * 0.04,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: { x: stoneCenter.x + 14, y: stoneCenter.y - 32 },
        frontHandTarget: { x: stoneCenter.x + 6, y: stoneCenter.y - 28 },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 6,
        stridePhase: wk.stridePhase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 10. LANTERN_WALK: Zero-slip 2-bone IK night walk holding brass lantern
    // ------------------------------------------------------------------------
    case "lantern_walk": {
      const tau = walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("lantern_walk");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau });

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.05 + breath * 0.012 + wk.spineFollow * 0.5,
        upperSpineAngle: 0.10 + breath * 0.015 + wk.spineFollow,
        headAngle: 0.05 + Math.sin(t * 0.85) * 0.025 + voicePulse * 0.02 - wk.spineFollow * 0.65,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: -wk.armWave * 0.34,
        backForearmAngle: -wk.forearmLagWave * 0.34 + 0.22,
        frontUpperArmAngle: 0.40 + wk.armWave * 0.05 + breath * 0.018,
        frontForearmAngle: 1.22 + wk.forearmLagWave * 0.04 + breath * 0.02, // gentle elbow bend (no rigid 90° arm while walking)
        hipStaggerX: 5,
        shoulderStaggerX: 5,
        stridePhase: wk.stridePhase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 11. READ_MUSHAF: Seated humbly reading glowing open Qur'an on wooden rehal
    //     3-beat life: rhythmic line tracking -> smooth mid-beat page turn -> contemplative reflection!
    // ------------------------------------------------------------------------
    case "read_mushaf": {
      const reciteSway = Math.sin(t * 2.05) * 0.048 + voicePulse * 0.036;
      const trackSweep = Math.sin(clamp01((beat - 0.04) / 0.38) * Math.PI);
      const turnPulse = Math.sin(clamp01((beat - 0.42) / 0.34) * Math.PI);
      const reflect01 = smootherstep(clamp01((beat - 0.74) / 0.24));

      const pelvis: Vec2 = { x: -34 + reciteSway * 55 + turnPulse * 4 - reflect01 * 4, y: -36 };
      pose = {
        pelvis,
        lowerSpineAngle: 0.12 + reciteSway * 0.55 + turnPulse * 0.05 - reflect01 * 0.05,
        upperSpineAngle: 0.28 + reciteSway * 1.15 + turnPulse * 0.07 - reflect01 * 0.08 + breath * 0.018,
        headAngle: 0.44 + reciteSway * 0.95 - reflect01 * 0.14 + voicePulse * 0.032,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + 76 + trackSweep * 5 - turnPulse * 4,
          y: pelvis.y - 12 - trackSweep * 4 - reflect01 * 5,
        },
        frontHandTarget: {
          x: pelvis.x + 82 + trackSweep * 8 + turnPulse * 14 - reflect01 * 6,
          y: pelvis.y - 10 - trackSweep * 6 - turnPulse * 24 - reflect01 * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: turnPulse,
        kneelBlend: 1,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 12. TURN_FROM_PHONE: Awakening from phone distraction toward inner peace
    // ------------------------------------------------------------------------
    case "turn_from_phone": {
      const resolve = rangeT(beat, 0.32, 0.72);
      const heartHand = rangeT(beat, 0.6, 0.92);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - lerp(6, 2, resolve));

      pose = {
        pelvis: { x: 0, y: pelvisY },
        lowerSpineAngle: lerp(0.14, 0.01, resolve) + breath * 0.012,
        upperSpineAngle: lerp(0.28, 0.03, resolve) + breath * 0.016,
        headAngle: lerp(0.46, -0.08, resolve) + voicePulse * 0.025,
        backThighAngle: lerp(0.12, 0.05, resolve),
        backShinAngle: lerp(-0.12, -0.05, resolve),
        frontThighAngle: lerp(0.06, 0.02, resolve),
        frontShinAngle: lerp(-0.06, -0.02, resolve),
        backFootPitch: 0.0,
        frontFootPitch: 0.0,
        backUpperArmAngle: lerp(0.42, -0.22, resolve),
        backForearmAngle: lerp(1.58, -0.06, resolve),
        frontUpperArmAngle: lerp(0.28, -0.04, heartHand),
        frontForearmAngle: lerp(1.38, 2.25, heartHand) + breath * 0.02,
        frontForearmScale: lerp(1.0, 0.48, heartHand),
        hipStaggerX: 5,
        shoulderStaggerX: 5,
        phoneDim01: resolve,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 13. WALK_COURTYARD_BRISK: Confident upright zero-slip film walk toward masjid
    // ------------------------------------------------------------------------
    case "walk_courtyard_brisk": {
      const tau =
        walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("walk_courtyard_brisk");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau });
      const carriesStaff = prop === "walking_staff";

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.045 + breath * 0.012 + wk.spineFollow * 0.5,
        upperSpineAngle: 0.08 + breath * 0.015 + wk.spineFollow,
        headAngle: 0.02 + Math.sin(t * 0.9) * 0.02 + voicePulse * 0.02 - wk.spineFollow * 0.6,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: -wk.armWave * 0.44 + 0.03,
        backForearmAngle: -wk.forearmLagWave * 0.42 + 0.28,
        frontUpperArmAngle: carriesStaff ? 0.30 + wk.armWave * 0.10 : wk.armWave * 0.46 + 0.03,
        frontForearmAngle: carriesStaff ? 0.84 + wk.forearmLagWave * 0.08 : wk.forearmLagWave * 0.44 + 0.30,
        hipStaggerX: 5,
        shoulderStaggerX: 6,
        stridePhase: wk.stridePhase,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 14. MAKE_WUDU_SHADIRVAN: Washing hands/forearms at marble ablution fountain
    // ------------------------------------------------------------------------
    case "make_wudu_shadirvan": {
      const washWave = Math.sin(t * 4.8);
      const washAlt = Math.cos(t * 4.8);
      const scoop01 = Math.sin(clamp01(beat) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 12) + scoop01 * 4.5 + washAlt * 2.0;
      pose = {
        pelvis: { x: -18 + scoop01 * 6 + washWave * 2.5, y: pelvisY },
        lowerSpineAngle: 0.18 + scoop01 * 0.08 + washAlt * 0.02 + breath * 0.014,
        upperSpineAngle: 0.32 + scoop01 * 0.11 + washAlt * 0.028 + breath * 0.018,
        headAngle: 0.38 + scoop01 * 0.08 + Math.sin(t * 2.4) * 0.04,
        backThighAngle: 0.16 + scoop01 * 0.03,
        backShinAngle: -0.18 - scoop01 * 0.02,
        frontThighAngle: 0.24 + scoop01 * 0.04,
        frontShinAngle: -0.20 - scoop01 * 0.03,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: { x: 46 + washWave * 7, y: pelvisY - 44 + washAlt * 5 },
        frontHandTarget: { x: 52 - washWave * 7, y: pelvisY - 40 - washAlt * 5 },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 15. GIVE_SADAQAH_CHEST: Placing glowing charity coin/gift into ornate Sadaqah chest
    // ------------------------------------------------------------------------
    case "give_sadaqah_chest": {
      const reach = smootherstep(clamp01((beat - 0.06) / 0.46));
      const release = smootherstep(clamp01((beat - 0.54) / 0.38));
      const bowEnv = Math.sin(clamp01(beat) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + bowEnv * 4.5;
      pose = {
        pelvis: { x: lerp(-20, -6, reach) - release * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, reach * (1 - release * 0.55)),
        upperSpineAngle: lerp(0.06, 0.25, reach * (1 - release * 0.55)) + breath * 0.015,
        headAngle: lerp(0.08, 0.30, reach * (1 - release * 0.35)),
        backThighAngle: 0.08,
        backShinAngle: -0.08,
        frontThighAngle: 0.16,
        frontShinAngle: -0.10,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: lerp(-0.08, -0.02, reach),
        backForearmAngle: lerp(1.24, 1.56, reach) - release * 0.18,
        backForearmScale: lerp(0.56, 0.44, reach),
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(22, 72, reach) - release * 20,
          y: lerp(pelvisY - 78, pelvisY - 60, reach) - release * 14,
        },
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 16. CONSOLE_BROTHER_SHOULDER: 2 Muslim brothers — warm step-in & reassuring shoulder pat!
    // ------------------------------------------------------------------------
    case "console_brother_shoulder": {
      const reach = smootherstep(clamp01((beat - 0.04) / 0.36));
      const patEnv = Math.sin(clamp01((beat - 0.36) / 0.44) * Math.PI);
      const pat = Math.sin(t * 4.4) * 5.5 * patEnv;
      const nod = Math.sin(clamp01((beat - 0.48) / 0.40) * Math.PI) * 0.08;
      const kneeDip = Math.sin(reach * Math.PI) * 4.5 + patEnv * 2.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6 - kneeDip);
      pose = {
        pelvis: { x: lerp(-28, -17, reach) + patEnv * 2.5, y: pelvisY },
        lowerSpineAngle: lerp(0.02, 0.13, reach) + patEnv * 0.025,
        upperSpineAngle: lerp(0.05, 0.21, reach) + patEnv * 0.035 + breath * 0.018,
        headAngle: lerp(0.06, 0.25, reach) + nod + voicePulse * 0.03,
        backThighAngle: 0.07 + reach * 0.04,
        backShinAngle: -0.07 - reach * 0.04,
        frontThighAngle: 0.13 + reach * 0.05,
        frontShinAngle: -0.09 - reach * 0.05,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: lerp(-0.08, 0.04, reach) + breath * 0.02,
        backForearmAngle: lerp(1.26, 1.62, reach) + patEnv * 0.08,
        backForearmScale: lerp(0.56, 0.44, reach),
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(26, 66, reach) + pat * 0.35,
          y: lerp(pelvisY - 78, pelvisY - 46, reach) + pat,
        },
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 17. WRITE_REFLECTION_QALAM: Seated at low walnut scholar's desk writing with reed qalam
    // ------------------------------------------------------------------------
    case "write_reflection_qalam": {
      const writeSway = Math.sin(t * 2.1);
      const reflectLift = smootherstep(clamp01((beat - 0.72) / 0.24));
      const glideX = Math.sin(t * 4.2) * 12 * (1 - reflectLift * 0.65);
      const glideY = Math.cos(t * 8.4) * 2.5 * (1 - reflectLift * 0.65);
      const pelvis: Vec2 = { x: -34 + writeSway * 2.2 - reflectLift * 3, y: -36 };
      pose = {
        pelvis,
        lowerSpineAngle: lerp(0.17, 0.08, reflectLift) + writeSway * 0.032 + breath * 0.012,
        upperSpineAngle: lerp(0.34, 0.18, reflectLift) + writeSway * 0.048 + breath * 0.016,
        headAngle: lerp(0.46, 0.24, reflectLift) + writeSway * 0.045,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: { x: pelvis.x + 74 + writeSway * 2, y: pelvis.y - 24 },
        frontHandTarget: {
          x: pelvis.x + 84 + glideX - reflectLift * 6,
          y: pelvis.y - 28 + glideY - reflectLift * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 18. SET_DOWN_BURDEN_RELIEF: Lowering heavy stone cleanly in front of torso onto floor & rising tall in relief!
    // ------------------------------------------------------------------------
    case "set_down_burden_relief": {
      const drop01 = smootherstep(clamp01((beat - 0.04) / 0.48));
      const release01 = smootherstep(clamp01((beat - 0.52) / 0.44));
      // Sync crouch smoothly across full beat so shoulders descend & rise WITH the stone (0% elbow IK singularity snap!)
      const crouchBell = Math.sin(clamp01((beat - 0.02) / 0.94) * Math.PI);
      const crouch = (drop01 * 38 + crouchBell * 24) * (1 - release01 * 0.94);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 12 - crouch);
      const lowerSpineAngle = lerp(0.24, -0.02, release01) + crouchBell * (1 - release01) * 0.24;
      const upperSpineAngle = lerp(0.34, -0.05, release01) + crouchBell * (1 - release01) * 0.26 + breath * 0.014;
      // Stone starts cradled cleanly in front of chest and lowers smoothly onto floorY (strictly inside comfortable arm reach!)
      const stoneX = lerp(46, 62, drop01);
      const stoneY = lerp(pelvisY - 52, -56, drop01);
      const backGripX = stoneX - 15;
      const backGripY = stoneY + 6;
      const frontGripX = stoneX + 7;
      const frontGripY = stoneY + 8;
      const backReliefX = 34;
      const backReliefY = pelvisY - 62 + breath * 1.6;
      const frontReliefX = 52;
      const frontReliefY = pelvisY - 68 + breath * 1.6;
      const reliefArc = Math.sin(release01 * Math.PI) * 8;
      pose = {
        pelvis: { x: lerp(-6, 4, release01), y: pelvisY },
        lowerSpineAngle,
        upperSpineAngle,
        headAngle: lerp(0.26, -0.18, release01) + crouchBell * (1 - release01) * 0.12,
        backThighAngle: lerp(0.22, -0.04, release01) + crouch * 0.0055,
        backShinAngle: lerp(-0.24, -0.04, release01) - crouch * 0.0055,
        frontThighAngle: lerp(0.28, 0.10, release01) + crouch * 0.0055,
        frontShinAngle: lerp(-0.24, -0.07, release01) - crouch * 0.0055,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(backGripX, backReliefX, release01) + reliefArc,
          y: lerp(backGripY, backReliefY, release01) - reliefArc * 1.4,
        },
        frontHandTarget: {
          x: lerp(frontGripX, frontReliefX, release01) + reliefArc,
          y: lerp(frontGripY, frontReliefY, release01) - reliefArc * 1.4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        // Carry drop progress in phoneDim01 [0..1] so drawBurdenStone matches the exact hand cradle -> floor path
        phoneDim01: drop01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 19. OPEN_SANCTUARY_DOORS: Stepping forward pushing open tall doors toward light
    // ------------------------------------------------------------------------
    case "open_sanctuary_doors": {
      const push = rangeT(beat, 0.06, 0.68);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 8);
      pose = {
        pelvis: { x: lerp(-18, 12, push), y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.14, push),
        upperSpineAngle: lerp(0.08, 0.20, push) + breath * 0.015,
        headAngle: lerp(0.06, -0.10, push),
        backThighAngle: lerp(0.06, -0.16, push),
        backShinAngle: lerp(-0.06, -0.22, push),
        frontThighAngle: lerp(0.14, 0.32, push),
        frontShinAngle: lerp(-0.12, -0.18, push),
        backFootPitch: push * 0.18,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: { x: lerp(36, 86, push), y: pelvisY - lerp(74, 88, push) },
        frontHandTarget: { x: lerp(42, 94, push), y: pelvisY - lerp(70, 84, push) },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 7,
        shoulderStaggerX: 6,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 20. GAZE_HORIZON_CONTEMPLATE: Planting staff firmly & lifting gaze toward rising dawn light
    // ------------------------------------------------------------------------
    case "gaze_horizon_contemplate": {
      const breeze = Math.sin(t * 2.1) * 0.5 + 0.5;
      const plant01 = smootherstep(clamp01((beat - 0.03) / 0.40));
      const horizonLift = smootherstep(clamp01((beat - 0.34) / 0.52));
      const weightShift = Math.sin(beat * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) - horizonLift * 4.5 + weightShift * 3.5;
      pose = {
        pelvis: { x: lerp(-9, 9, plant01) - horizonLift * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.10, -0.04, horizonLift) + breath * 0.016,
        upperSpineAngle: lerp(0.15, -0.07, horizonLift) + breath * 0.020,
        headAngle: lerp(0.12, -0.26, horizonLift) + Math.sin(t * 1.2) * 0.034,
        backThighAngle: lerp(0.04, -0.08, plant01),
        backShinAngle: lerp(-0.04, -0.10, plant01),
        frontThighAngle: lerp(0.10, 0.22, plant01),
        frontShinAngle: lerp(-0.06, -0.13, plant01),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        // Free back hand rises from waist to heart in gratitude while front hand plants staff firmly forward
        backHandTarget: {
          x: lerp(10, 38, horizonLift),
          y: pelvisY - lerp(32, 86, horizonLift) + breath * 1.6,
        },
        frontHandTarget: {
          x: lerp(28, 62, plant01) + Math.sin(t * 1.6) * 2.5,
          y: pelvisY - lerp(62, 102, plant01) + breath * 1.6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        windGust: 0.35 + breeze * 0.48,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 21. POUR_TEA_HOSPITALITY: Kneeling warmly pouring amber hospitality tea (lift -> steady pour -> welcoming settle)
    // ------------------------------------------------------------------------
    case "pour_tea_hospitality": {
      const lift01 = smootherstep(clamp01((beat - 0.03) / 0.30));
      const pourArc = Math.sin(clamp01((beat - 0.12) / 0.68) * Math.PI);
      const settle01 = smootherstep(clamp01((beat - 0.72) / 0.24));
      const streamOsc = Math.sin(t * 3.6) * 3.5 * pourArc;
      const pelvis: Vec2 = { x: -35 + pourArc * 8 - settle01 * 4, y: -36 + pourArc * 1.5 };
      pose = {
        pelvis,
        lowerSpineAngle: 0.08 + lift01 * 0.06 + pourArc * 0.08 - settle01 * 0.06,
        upperSpineAngle: 0.18 + lift01 * 0.08 + pourArc * 0.12 - settle01 * 0.09 + breath * 0.018,
        headAngle: 0.30 + pourArc * 0.10 - settle01 * 0.12 + voicePulse * 0.025,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(46, 66, pourArc) - settle01 * 6,
          y: pelvis.y - lerp(20, 38, pourArc) + breath * 1.2,
        },
        frontHandTarget: {
          x: pelvis.x + lerp(58, 86, pourArc) - settle01 * 10,
          y: pelvis.y - lerp(18, 66, pourArc) + streamOsc,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: pourArc,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 22. PLANT_OLIVE_SAPLING: Kneeling on one knee to set, pat soil & watch young olive sapling rise
    // ------------------------------------------------------------------------
    case "plant_olive_sapling": {
      const place01 = smootherstep(clamp01((beat - 0.03) / 0.34));
      const patPhase = Math.sin(clamp01((beat - 0.32) / 0.38) * Math.PI * 3);
      const patEnv = Math.sin(clamp01((beat - 0.32) / 0.38) * Math.PI);
      const admire01 = smootherstep(clamp01((beat - 0.68) / 0.28));
      const grow = rangeT(beat, 0.05, 0.88);
      // Geometrically locked one-knee stance: backKnee and frontAnkle rest flush on floorY!
      const pelvis: Vec2 = { x: -24 + place01 * 7 - admire01 * 7, y: -92 };
      pose = {
        pelvis,
        lowerSpineAngle: lerp(0.22, 0.38, place01) - admire01 * 0.18 + breath * 0.015,
        upperSpineAngle: lerp(0.34, 0.56, place01) - admire01 * 0.24 + breath * 0.018,
        headAngle: lerp(0.36, 0.50, place01) - admire01 * 0.32,
        backThighAngle: -0.12,
        backShinAngle: -1.56,
        frontThighAngle: 1.54,
        frontShinAngle: -0.05,
        backFootPitch: 0.08,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 60, place01) + patPhase * patEnv * 8 - admire01 * 18,
          y: lerp(-54, -14, place01) + patPhase * patEnv * 7 - admire01 * 34,
        },
        frontHandTarget: {
          x: lerp(44, 72, place01) - patPhase * patEnv * 9 - admire01 * 14,
          y: lerp(-58, -16, place01) - patPhase * patEnv * 8 - admire01 * 38,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 7,
        shoulderStaggerX: 5,
        groundIncludeKnees: true,
        kneelBlend: 0.65,
        mushafTurn01: grow,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 23. SHARE_DATES_IFTAR: Seated Sunnah hospitality gathering & offering Medina dates with both hands
    // ------------------------------------------------------------------------
    case "share_dates_iftar": {
      const gather01 = smootherstep(clamp01((beat - 0.03) / 0.28));
      const offer01 = smootherstep(clamp01((beat - 0.22) / 0.44));
      const bowNod = Math.sin(clamp01((beat - 0.56) / 0.38) * Math.PI);
      const offerArc = Math.sin(clamp01((beat - 0.06) / 0.84) * Math.PI);
      const pelvis: Vec2 = { x: -36 + offer01 * 10 - bowNod * 2, y: -36 };
      pose = {
        pelvis,
        lowerSpineAngle: 0.06 + gather01 * 0.04 + offer01 * 0.10 + bowNod * 0.04,
        upperSpineAngle: 0.14 + gather01 * 0.05 + offer01 * 0.14 + bowNod * 0.05 + breath * 0.018,
        headAngle: 0.24 + offer01 * 0.08 + bowNod * 0.12 - voicePulse * 0.02,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(48, 76, offer01),
          y: pelvis.y - lerp(22, 42, offer01) - bowNod * 6,
        },
        frontHandTarget: {
          x: pelvis.x + lerp(58, 92, offer01),
          y: pelvis.y - lerp(24, 48, offer01) - bowNod * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: offerArc,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 24. STUDY_CELESTIAL_ASTROLABE: Raising brass astrolabe to sight-line & aligning alidade
    // ------------------------------------------------------------------------
    case "study_celestial_astrolabe": {
      const raise01 = smootherstep(clamp01((beat - 0.04) / 0.42));
      const sight01 = smootherstep(clamp01((beat - 0.38) / 0.48));
      const adjustOsc = Math.sin(t * 2.2) * 3.8;
      const dip = Math.sin(raise01 * Math.PI) * 5.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + dip - sight01 * 4.0;
      pose = {
        pelvis: { x: lerp(-7, 7, raise01) - sight01 * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.08, -0.06, raise01) + breath * 0.012,
        upperSpineAngle: lerp(0.14, -0.10, raise01) + breath * 0.015,
        headAngle: lerp(0.14, -0.28, sight01) + Math.sin(t * 1.3) * 0.03,
        backThighAngle: 0.05,
        backShinAngle: -0.06,
        frontThighAngle: 0.14,
        frontShinAngle: -0.08,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        // Back hand raises brass suspension ring upward; front hand sweeps alidade sighting arm
        backHandTarget: {
          x: lerp(42, 58, raise01),
          y: pelvisY - lerp(76, 114, raise01) + breath * 1.4,
        },
        frontHandTarget: {
          x: lerp(46, 72, sight01) + adjustOsc * 0.4,
          y: pelvisY - lerp(66, 98, raise01) + adjustOsc * 0.6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01(raise01 * 0.5 + sight01 * 0.5),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 25. DRAW_WELL_WATER: Pulling fresh water bucket up from stone wellhead
    // ------------------------------------------------------------------------
    case "draw_well_water": {
      const pullCycle = 0.5 - 0.5 * Math.cos(beat * Math.PI * 2);
      const lift01 = clamp01(beat * 1.12);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 7) + pullCycle * 4;
      pose = {
        pelvis: { x: -10 - pullCycle * 5, y: pelvisY },
        lowerSpineAngle: lerp(0.14, 0.06, pullCycle),
        upperSpineAngle: lerp(0.22, 0.10, pullCycle) + breath * 0.015,
        headAngle: lerp(0.22, 0.12, lift01),
        backThighAngle: -0.08,
        backShinAngle: -0.08,
        frontThighAngle: 0.22,
        frontShinAngle: -0.16,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: { x: 52, y: pelvisY - lerp(96, 74, pullCycle) },
        frontHandTarget: { x: 55, y: pelvisY - lerp(72, 102, pullCycle) },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 7,
        shoulderStaggerX: 5,
        mushafTurn01: lift01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 26. SWEEP_SANCTUARY_COURTYARD: Humble caretaking of the mosque flagstones
    // ------------------------------------------------------------------------
    case "sweep_sanctuary_courtyard": {
      const sweepWave = Math.sin(t * 3.2);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6);
      pose = {
        pelvis: { x: sweepWave * 3, y: pelvisY },
        lowerSpineAngle: 0.12 + sweepWave * 0.03,
        upperSpineAngle: 0.20 + sweepWave * 0.04 + breath * 0.014,
        headAngle: 0.30,
        backThighAngle: -0.06,
        backShinAngle: -0.06,
        frontThighAngle: 0.18,
        frontShinAngle: -0.12,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: { x: 38 + sweepWave * 6, y: pelvisY - 94 },
        frontHandTarget: { x: 48 + sweepWave * 12, y: pelvisY - 58 },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: sweepWave * 0.5 + 0.5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 27. WEIGH_JUST_BALANCE: Raising forged-brass Mizan scale & steadying pans to true equilibrium
    // ------------------------------------------------------------------------
    case "weigh_just_balance": {
      const lift01 = smootherstep(clamp01((beat - 0.03) / 0.42));
      const settle01 = smootherstep(clamp01((beat - 0.40) / 0.48));
      const dampedTest = Math.sin(beat * Math.PI * 3) * (1 - settle01) * 7.5;
      const scoopDip = Math.sin(lift01 * Math.PI) * 10.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + scoopDip - settle01 * 5.5;
      pose = {
        pelvis: { x: lerp(6, -7, lift01), y: pelvisY },
        lowerSpineAngle: lerp(0.15, -0.03, lift01) + breath * 0.014,
        upperSpineAngle: lerp(0.26, 0.0, lift01) + breath * 0.016,
        headAngle: lerp(0.30, 0.04, settle01) + dampedTest * 0.010,
        backThighAngle: -0.04,
        backShinAngle: -0.05,
        frontThighAngle: 0.13,
        frontShinAngle: -0.09,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        // Back hand stabilizes the brass stem from lower chest as front hand hoists & balances the scale beam
        backHandTarget: {
          x: lerp(26, 48, lift01),
          y: pelvisY - lerp(48, 84, lift01) + breath * 1.4,
        },
        frontHandTarget: {
          x: lerp(38, 70, lift01),
          y: pelvisY - lerp(54, 108, lift01) + dampedTest,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01(lift01 * 0.4 + settle01 * 0.6),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 28. LIGHT_COURTYARD_LANTERN: Gathering taper, leaning to kindle stone beacon & stepping back in warm glow
    // ------------------------------------------------------------------------
    case "light_courtyard_lantern": {
      const reach01 = smootherstep(clamp01((beat - 0.03) / 0.42));
      const kindleOsc = Math.sin(clamp01((beat - 0.36) / 0.30) * Math.PI * 2);
      const kindleEnv = Math.sin(clamp01((beat - 0.36) / 0.30) * Math.PI);
      const admire01 = smootherstep(clamp01((beat - 0.66) / 0.30));
      const kindle01 = rangeT(beat, 0.12, 0.82);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + Math.sin(reach01 * Math.PI) * 7.5 - admire01 * 4.5;
      pose = {
        pelvis: { x: lerp(-8, 10, reach01) - admire01 * 12, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.15, reach01) - admire01 * 0.14 + breath * 0.014,
        upperSpineAngle: lerp(0.08, 0.23, reach01) - admire01 * 0.20 + breath * 0.016,
        headAngle: lerp(0.14, 0.04, reach01) - admire01 * 0.18,
        backThighAngle: -0.06,
        backShinAngle: -0.05,
        frontThighAngle: 0.16,
        frontShinAngle: -0.10,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(22, 46, reach01) - admire01 * 16,
          y: pelvisY - lerp(44, 72, reach01) + admire01 * 10,
        },
        frontHandTarget: {
          x: lerp(38, 76, reach01) + kindleOsc * kindleEnv * 6 - admire01 * 22,
          y: pelvisY - lerp(66, 114, reach01) + kindleOsc * kindleEnv * 5 + admire01 * 24,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: kindle01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 29. POUR_CLAY_JUG_WATER: Lifting cool clay pitcher, leaning & pouring steady spring stream into stone basin
    // ------------------------------------------------------------------------
    case "pour_clay_jug_water": {
      const hoist01 = smootherstep(clamp01((beat - 0.03) / 0.28));
      const pourArc = Math.sin(clamp01((beat - 0.12) / 0.74) * Math.PI);
      const streamPulse = Math.sin(t * 3.4) * 3.5 * pourArc;
      const kneeDip = Math.sin(hoist01 * Math.PI) * 5.0 + pourArc * 4.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6 - kneeDip);
      pose = {
        pelvis: { x: lerp(-5, 9, pourArc), y: pelvisY },
        lowerSpineAngle: 0.06 + hoist01 * 0.04 + pourArc * 0.11,
        upperSpineAngle: 0.14 + hoist01 * 0.06 + pourArc * 0.15 + breath * 0.016,
        headAngle: 0.18 + pourArc * 0.16,
        backThighAngle: -0.06 + pourArc * 0.03,
        backShinAngle: -0.06 - pourArc * 0.03,
        frontThighAngle: 0.16 + pourArc * 0.05,
        frontShinAngle: -0.11 - pourArc * 0.05,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        // Back hand lifts jug handle higher while front hand tilts spout down into shimmering water stream!
        backHandTarget: {
          x: lerp(36, 56, pourArc),
          y: pelvisY - lerp(62, 86, pourArc) + streamPulse * 0.6,
        },
        frontHandTarget: {
          x: lerp(46, 74, pourArc),
          y: pelvisY - lerp(58, 52, pourArc) - streamPulse,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: pourArc,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 30. BIND_LEATHER_MANUSCRIPT: Kneeling scholar aligning pages & clasping gilded leather folio
    // ------------------------------------------------------------------------
    case "bind_leather_manuscript": {
      const align01 = smootherstep(clamp01((beat - 0.04) / 0.42));
      const clasp01 = smootherstep(clamp01((beat - 0.42) / 0.46));
      const smoothSweep = Math.sin(clamp01((beat - 0.08) / 0.40) * Math.PI) * 14;
      const pressArc = Math.sin(clasp01 * Math.PI);
      const pelvis: Vec2 = { x: -36 + align01 * 7 - clasp01 * 3, y: -36 };
      pose = {
        pelvis,
        lowerSpineAngle: lerp(0.08, 0.20, align01) - clasp01 * 0.07,
        upperSpineAngle: lerp(0.16, 0.34, align01) - clasp01 * 0.11 + breath * 0.015,
        headAngle: lerp(0.24, 0.40, align01) - clasp01 * 0.14,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(44, 68, align01) - clasp01 * 6,
          y: pelvis.y - lerp(38, 20, align01) - pressArc * 8,
        },
        frontHandTarget: {
          x: pelvis.x + lerp(90, 56, clasp01) + smoothSweep + pressArc * 8,
          y: pelvis.y - lerp(56, 22, clasp01) - pressArc * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: clasp01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 31. UNROLL_PRAYER_RUG: Kneeling gently to unfurl emerald prayer mat, smooth fabric & sit tall in calm readiness
    // ------------------------------------------------------------------------
    case "unroll_prayer_rug": {
      const unroll01 = smootherstep(clamp01((beat - 0.04) / 0.54));
      const smoothPat = Math.sin(clamp01((beat - 0.54) / 0.24) * Math.PI);
      const settle01 = smootherstep(clamp01((beat - 0.72) / 0.26));
      const pelvis: Vec2 = { x: -38 + unroll01 * 12 - settle01 * 8, y: -38 };
      pose = {
        pelvis,
        lowerSpineAngle: lerp(0.10, 0.28, unroll01) - settle01 * 0.16,
        upperSpineAngle: lerp(0.20, 0.42, unroll01) - settle01 * 0.22 + breath * 0.016,
        headAngle: lerp(0.28, 0.44, unroll01) - settle01 * 0.24,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(48, 76, unroll01) - settle01 * 18,
          y: pelvis.y - lerp(34, 10, unroll01) - smoothPat * 8 - settle01 * 16,
        },
        frontHandTarget: {
          x: pelvis.x + lerp(56, 94, unroll01) + smoothPat * 6 - settle01 * 22,
          y: pelvis.y - lerp(32, 6, unroll01) - smoothPat * 10 - settle01 * 18,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: unroll01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 32. TEND_LANTERN_WICK: Leaning forward to trim & kindle brass lantern, then drawing back in warm glow
    // ------------------------------------------------------------------------
    case "tend_lantern_wick": {
      const reach01 = smootherstep(clamp01((beat - 0.04) / 0.38));
      const trimOsc = Math.sin(clamp01((beat - 0.36) / 0.32) * Math.PI * 2);
      const trimEnv = Math.sin(clamp01((beat - 0.36) / 0.32) * Math.PI);
      const glowAdmire = smootherstep(clamp01((beat - 0.68) / 0.28));
      const trim01 = rangeT(beat, 0.12, 0.88);
      const pelvis: Vec2 = { x: -32 + reach01 * 5 - glowAdmire * 5, y: -38 };
      pose = {
        pelvis,
        lowerSpineAngle: lerp(0.10, 0.22, reach01) - glowAdmire * 0.12,
        upperSpineAngle: lerp(0.18, 0.34, reach01) - glowAdmire * 0.16 + breath * 0.014,
        headAngle: lerp(0.28, 0.32, reach01) - glowAdmire * 0.18,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(52, 66, reach01) - glowAdmire * 10,
          y: pelvis.y - lerp(28, 42, reach01) + glowAdmire * 8,
        },
        frontHandTarget: {
          x: pelvis.x + lerp(56, 80, reach01) + trimOsc * trimEnv * 5 - glowAdmire * 22,
          y: pelvis.y - lerp(34, 58, reach01) - trimOsc * trimEnv * 4 + glowAdmire * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: trim01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 33. INSPECT_COMPASS_QIBLA: Raising brass Qibla compass to chest, aligning needle & nodding in certainty
    // ------------------------------------------------------------------------
    case "inspect_compass_qibla": {
      const lift01 = smootherstep(clamp01((beat - 0.04) / 0.38));
      const orientWave = Math.sin(clamp01((beat - 0.34) / 0.38) * Math.PI);
      const lock01 = smootherstep(clamp01((beat - 0.42) / 0.46));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5);
      pose = {
        pelvis: { x: lerp(-4, 4, lift01), y: pelvisY },
        lowerSpineAngle: lerp(0.06, 0.02, lock01) + breath * 0.012,
        upperSpineAngle: lerp(0.12, 0.04, lock01) + breath * 0.014,
        headAngle: lerp(0.12, 0.30, lift01) - lock01 * 0.18,
        backThighAngle: -0.05,
        backShinAngle: -0.05,
        frontThighAngle: 0.12,
        frontShinAngle: -0.08,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 52, lift01) + orientWave * 6,
          y: pelvisY - lerp(56, 82, lift01) + breath * 1.1,
        },
        frontHandTarget: {
          x: lerp(42, 64, lift01) + orientWave * 10,
          y: pelvisY - lerp(58, 88, lift01) - orientWave * 5 + breath * 1.1,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: lock01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 34. HARVEST_OLIVE_BASKET: Reaching gently toward olive branch, plucking & placing olives into woven basket
    // ------------------------------------------------------------------------
    case "harvest_olive_basket": {
      const reach01 = smootherstep(clamp01((beat - 0.02) / 0.34));
      const place01 = smootherstep(clamp01((beat - 0.36) / 0.38));
      const settle01 = smootherstep(clamp01((beat - 0.74) / 0.24));
      const gatherArc = Math.sin(clamp01((beat - 0.04) / 0.88) * Math.PI);
      const weightDip = Math.sin(place01 * Math.PI) * 5.0 - reach01 * (1 - place01) * 3.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6 - weightDip);
      pose = {
        pelvis: { x: lerp(-5, 8, reach01) - place01 * 5 + settle01 * 2, y: pelvisY },
        lowerSpineAngle: lerp(0.06, -0.02, reach01) + place01 * 0.14 - settle01 * 0.06,
        upperSpineAngle: lerp(0.12, 0.02, reach01) + place01 * 0.20 - settle01 * 0.08 + breath * 0.016,
        headAngle: lerp(0.10, -0.14, reach01) + place01 * 0.36 - settle01 * 0.10,
        backThighAngle: -0.06 + place01 * 0.03,
        backShinAngle: -0.05 - place01 * 0.03,
        frontThighAngle: 0.16 + reach01 * 0.04,
        frontShinAngle: -0.10 - reach01 * 0.04,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 48, place01) - settle01 * 4,
          y: pelvisY - lerp(62, 54, place01) - settle01 * 6 + breath * 1.4,
        },
        frontHandTarget: {
          x: lerp(46, 76, reach01) - place01 * 20 + settle01 * 6,
          y: pelvisY - lerp(74, 108, reach01) + place01 * 50 - settle01 * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: gatherArc,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 35. CARVE_WOODEN_RAHLE: Kneeling calmly shaping & smoothing a folding walnut Mushaf stand
    // ------------------------------------------------------------------------
    case "carve_wooden_rahle": {
      const work01 = rangeT(beat, 0.06, 0.88);
      const planeStroke = Math.sin(tSec * 2.8) * 11;
      const pressDip = Math.cos(tSec * 2.8) * 4;
      const pelvis: Vec2 = { x: -32 + planeStroke * 0.28, y: -38 };
      pose = {
        pelvis,
        lowerSpineAngle: 0.14 + work01 * 0.05 + planeStroke * 0.004,
        upperSpineAngle: 0.24 + work01 * 0.07 + planeStroke * 0.006 + breath * 0.014,
        headAngle: 0.32 - work01 * 0.06 + planeStroke * 0.004,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(50, 62, work01),
          y: pelvis.y - lerp(28, 22, work01),
        },
        frontHandTarget: {
          x: pelvis.x + lerp(56, 80, work01) + planeStroke,
          y: pelvis.y - lerp(38, 20, work01) + pressDip,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: work01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 36. OFFER_WARM_BREAD_BASKET: Cradling linen-draped bread basket close, stepping in & offering warmly with gracious bow
    // ------------------------------------------------------------------------
    case "offer_warm_bread_basket": {
      const gather01 = smootherstep(clamp01((beat - 0.02) / 0.28));
      const offer01 = smootherstep(clamp01((beat - 0.14) / 0.58));
      const bowNod = Math.sin(clamp01((beat - 0.62) / 0.34) * Math.PI);
      const scoopDip = Math.sin(offer01 * Math.PI) * 9.0 + bowNod * 3.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + scoopDip - offer01 * 4.2;
      pose = {
        pelvis: { x: lerp(-10, 12, offer01) - gather01 * 2 + bowNod * 2, y: pelvisY },
        lowerSpineAngle: lerp(0.01, 0.15, offer01) + bowNod * 0.04,
        upperSpineAngle: lerp(0.04, 0.23, offer01) + bowNod * 0.05 + breath * 0.016,
        headAngle: lerp(0.18, 0.06, offer01) + bowNod * 0.13,
        backThighAngle: -0.05 + offer01 * 0.04,
        backShinAngle: -0.05 - offer01 * 0.04,
        frontThighAngle: 0.15 + offer01 * 0.05,
        frontShinAngle: -0.10 - offer01 * 0.05,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 68, offer01),
          y: pelvisY - lerp(48, 84, offer01) - Math.sin(offer01 * Math.PI) * 8 - bowNod * 4,
        },
        frontHandTarget: {
          x: lerp(34, 84, offer01),
          y: pelvisY - lerp(46, 82, offer01) - Math.sin(offer01 * Math.PI) * 8 - bowNod * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: offer01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 37. MEND_STONE_COURTYARD_WALL: Kneeling with mason trowel spreading mortar & seating limestone block
    // ------------------------------------------------------------------------
    case "mend_stone_courtyard_wall": {
      const set01 = rangeT(beat, 0.06, 0.88);
      const trowelSweep = Math.sin(tSec * 3.1) * 10;
      const trowelLift = Math.cos(tSec * 3.1) * 6;
      const pelvis: Vec2 = { x: -34 + set01 * 4, y: -38 };
      pose = {
        pelvis,
        lowerSpineAngle: 0.14 + set01 * 0.07 + trowelSweep * 0.003,
        upperSpineAngle: 0.24 + set01 * 0.09 + trowelSweep * 0.005 + breath * 0.014,
        headAngle: 0.32 - set01 * 0.05,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(50, 64, set01),
          y: pelvis.y - lerp(26, 16, set01),
        },
        frontHandTarget: {
          x: pelvis.x + lerp(60, 82, set01) + trowelSweep,
          y: pelvis.y - lerp(38, 18, set01) + trowelLift,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: set01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 38. CARRY_SCHOLAR_BOOK_STACK: Scooping heavy leather volumes securely to chest & rising with dignified poise
    // ------------------------------------------------------------------------
    case "carry_scholar_book_stack": {
      const gather01 = smootherstep(clamp01((beat - 0.02) / 0.40));
      const holdLift = smootherstep(clamp01((beat - 0.38) / 0.44));
      const settle01 = smootherstep(clamp01((beat - 0.06) / 0.84));
      const hoistDip = Math.sin(gather01 * Math.PI) * 9.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + hoistDip - holdLift * 4.2;
      pose = {
        pelvis: { x: lerp(-8, 8, settle01), y: pelvisY },
        lowerSpineAngle: lerp(0.14, -0.03, holdLift) + breath * 0.015,
        upperSpineAngle: lerp(0.24, 0.01, holdLift) + breath * 0.018,
        headAngle: lerp(0.30, -0.04, holdLift) + voicePulse * 0.025,
        backThighAngle: -0.05 + hoistDip * 0.008,
        backShinAngle: -0.04 - hoistDip * 0.008,
        frontThighAngle: 0.12 + hoistDip * 0.01,
        frontShinAngle: -0.08 - hoistDip * 0.01,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 52, gather01) - holdLift * 7,
          y: pelvisY - lerp(44, 82, gather01) - holdLift * 11 + breath * 1.4,
        },
        frontHandTarget: {
          x: lerp(38, 66, gather01) - holdLift * 7,
          y: pelvisY - lerp(48, 90, gather01) - holdLift * 11 + breath * 1.4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: settle01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 39. UNSEAL_WISDOM_SCROLL: Lifting & smoothly unfurling ivory parchment scroll wide across chest
    // ------------------------------------------------------------------------
    case "unseal_wisdom_scroll": {
      const lift01 = smootherstep(clamp01((beat - 0.03) / 0.30));
      const unfurl01 = smootherstep(clamp01((beat - 0.24) / 0.64));
      const scoopDip = Math.sin(lift01 * Math.PI) * 8.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + scoopDip - unfurl01 * 5.0;
      pose = {
        pelvis: { x: lerp(4, -5, unfurl01), y: pelvisY },
        lowerSpineAngle: lerp(0.12, -0.02, unfurl01) + breath * 0.012,
        upperSpineAngle: lerp(0.21, 0.01, unfurl01) + breath * 0.015,
        headAngle: lerp(0.30, 0.07, unfurl01),
        backThighAngle: -0.05,
        backShinAngle: -0.05,
        frontThighAngle: 0.12,
        frontShinAngle: -0.08,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(46, 26, unfurl01),
          y: pelvisY - lerp(62, 84, lift01) + breath * 1.2,
        },
        frontHandTarget: {
          x: lerp(50, 82, unfurl01),
          y: pelvisY - lerp(64, 86, lift01) + breath * 1.2,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: unfurl01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 40. CHECK_BRASS_SUNDIAL: Leaning forward to trace moving shadow across stone courtyard sundial
    // ------------------------------------------------------------------------
    case "check_brass_sundial": {
      const lean01 = smootherstep(clamp01((beat - 0.04) / 0.42));
      const trace01 = smootherstep(clamp01((beat - 0.34) / 0.44));
      const reflect01 = smootherstep(clamp01((beat - 0.74) / 0.22));
      const inspect01 = rangeT(beat, 0.08, 0.88);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6);
      pose = {
        pelvis: { x: lerp(-6, 4, lean01) - reflect01 * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.16, lean01) - reflect01 * 0.08,
        upperSpineAngle: lerp(0.10, 0.26, lean01) - reflect01 * 0.12 + breath * 0.014,
        headAngle: lerp(0.18, 0.34, lean01) - reflect01 * 0.24,
        backThighAngle: -0.06,
        backShinAngle: -0.05,
        frontThighAngle: 0.15,
        frontShinAngle: -0.10,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(18, 34, lean01) - reflect01 * 6,
          y: pelvisY - lerp(44, 62, lean01),
        },
        frontHandTarget: {
          x: lerp(42, 74, trace01) - reflect01 * 18,
          y: pelvisY - lerp(74, 52, lean01) + reflect01 * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: inspect01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 41. SHARPEN_REED_QALAM: Kneeling calmly shaping & testing a calligraphy reed pen over walnut tray
    // ------------------------------------------------------------------------
    case "sharpen_reed_qalam": {
      const craft01 = rangeT(beat, 0.06, 0.9);
      const strokeOsc = Math.sin(t * 3.1) * 10;
      const strokeY = Math.cos(t * 3.1) * 5;
      const pelvis: Vec2 = { x: -32 + strokeOsc * 0.2, y: -38 };
      pose = {
        pelvis,
        lowerSpineAngle: 0.13 + craft01 * 0.06 + strokeOsc * 0.003,
        upperSpineAngle: 0.22 + craft01 * 0.08 + strokeOsc * 0.004 + breath * 0.014,
        headAngle: 0.32 - craft01 * 0.06,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(50, 60, craft01),
          y: pelvis.y - lerp(30, 38, craft01),
        },
        frontHandTarget: {
          x: pelvis.x + lerp(62, 78, craft01) + strokeOsc,
          y: pelvis.y - lerp(34, 44, craft01) - strokeY,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: craft01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 42. OFFER_WARM_BREAD: Cradling warm flatbread in woven linen, stepping forward & offering with humble bow
    // ------------------------------------------------------------------------
    case "offer_warm_bread": {
      const gather01 = smootherstep(clamp01((beat - 0.02) / 0.28));
      const offer01 = smootherstep(clamp01((beat - 0.14) / 0.58));
      const bowNod = Math.sin(clamp01((beat - 0.60) / 0.36) * Math.PI);
      const scoopDip = Math.sin(offer01 * Math.PI) * 8.5 + bowNod * 3.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + scoopDip - offer01 * 4.0;
      pose = {
        pelvis: { x: lerp(-10, 12, offer01) - gather01 * 2 + bowNod * 2, y: pelvisY },
        lowerSpineAngle: lerp(0.02, 0.15, offer01) + bowNod * 0.04,
        upperSpineAngle: lerp(0.05, 0.22, offer01) + bowNod * 0.05 + breath * 0.016,
        headAngle: lerp(0.18, 0.08, offer01) + bowNod * 0.13,
        backThighAngle: -0.05 + offer01 * 0.04,
        backShinAngle: -0.05 - offer01 * 0.04,
        frontThighAngle: 0.14 + offer01 * 0.05,
        frontShinAngle: -0.10 - offer01 * 0.05,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 68, offer01),
          y: pelvisY - lerp(48, 82, offer01) - Math.sin(offer01 * Math.PI) * 7 - bowNod * 4,
        },
        frontHandTarget: {
          x: lerp(34, 84, offer01),
          y: pelvisY - lerp(46, 82, offer01) - Math.sin(offer01 * Math.PI) * 7 - bowNod * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: offer01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 43. WATER_COURTYARD_SAPLING: Raising copper can, leaning & pouring nourishing arc onto olive sapling
    // ------------------------------------------------------------------------
    case "water_courtyard_sapling": {
      const pourArc = Math.sin(clamp01((beat - 0.04) / 0.88) * Math.PI);
      const pour01 = rangeT(beat, 0.06, 0.88);
      const tiltBob = Math.sin(tSec * 2.6) * 4;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 7);
      pose = {
        pelvis: { x: pourArc * 7, y: pelvisY },
        lowerSpineAngle: 0.08 + pourArc * 0.12,
        upperSpineAngle: 0.14 + pourArc * 0.16 + breath * 0.014,
        headAngle: 0.20 + pourArc * 0.14,
        backThighAngle: -0.07,
        backShinAngle: -0.05,
        frontThighAngle: 0.17,
        frontShinAngle: -0.11,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(36, 52, pourArc),
          y: pelvisY - lerp(56, 72, pourArc) + tiltBob * 0.5,
        },
        frontHandTarget: {
          x: lerp(46, 74, pourArc),
          y: pelvisY - lerp(62, 46, pourArc) + tiltBob,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: pour01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 44. ROLL_CALLIGRAPHY_SCROLL: Lifting & smoothly unfurling golden-edged manuscript scroll at chest height
    // ------------------------------------------------------------------------
    case "roll_calligraphy_scroll": {
      const lift01 = smootherstep(clamp01((beat - 0.03) / 0.30));
      const unroll01 = smootherstep(clamp01((beat - 0.20) / 0.58));
      const inspectSway = Math.sin(t * 2.5) * 4.5 * unroll01;
      const scoopDip = Math.sin(lift01 * Math.PI) * 10.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + scoopDip - unroll01 * 5.5;
      pose = {
        pelvis: { x: lerp(6, -7, unroll01) + inspectSway * 0.4, y: pelvisY },
        lowerSpineAngle: lerp(0.14, -0.03, unroll01) + breath * 0.014,
        upperSpineAngle: lerp(0.22, 0.0, unroll01) + breath * 0.016,
        headAngle: lerp(0.30, 0.04, unroll01) + inspectSway * 0.008,
        backThighAngle: -0.05,
        backShinAngle: -0.04,
        frontThighAngle: 0.12,
        frontShinAngle: -0.08,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(52, 22, unroll01) - inspectSway * 0.3,
          y: pelvisY - lerp(52, 86, lift01) + inspectSway * 0.4,
        },
        frontHandTarget: {
          x: lerp(56, 86, unroll01) + inspectSway * 0.3,
          y: pelvisY - lerp(52, 88, lift01) - inspectSway * 0.4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: unroll01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 45. HANG_COURTYARD_LANTERN: Gathering brass lantern low, stretching to hook & stepping back admiring glow
    // ------------------------------------------------------------------------
    case "hang_courtyard_lantern": {
      const lift01 = smootherstep(clamp01((beat - 0.03) / 0.56));
      const admire01 = smootherstep(clamp01((beat - 0.64) / 0.32));
      const reachDip = Math.sin(lift01 * Math.PI) * 9.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + reachDip - lift01 * 7.0 + admire01 * 4.5;
      pose = {
        pelvis: { x: lerp(-8, 12, lift01) - admire01 * 10, y: pelvisY },
        lowerSpineAngle: lerp(0.08, 0.11, lift01) - admire01 * 0.13 + breath * 0.014,
        upperSpineAngle: lerp(0.14, 0.14, lift01) - admire01 * 0.18 + breath * 0.016,
        headAngle: lerp(0.14, -0.22, lift01) - admire01 * 0.04,
        backThighAngle: -0.06 + lift01 * 0.04,
        backShinAngle: -0.04 - lift01 * 0.04,
        frontThighAngle: 0.14 + lift01 * 0.05,
        frontShinAngle: -0.08 - lift01 * 0.05,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, lift01) - admire01 * 14,
          y: pelvisY - lerp(52, 86, lift01) + admire01 * 22 + breath * 1.2,
        },
        frontHandTarget: {
          x: lerp(42, 74, lift01) - admire01 * 14,
          y: pelvisY - lerp(68, 124, lift01) + admire01 * 18,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: lift01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 46. WEAVE_PALM_PRAYER_MAT: Kneeling calmly passing reed shuttle & tightening palm-reed prayer mat
    // ------------------------------------------------------------------------
    case "weave_palm_prayer_mat": {
      const weave01 = rangeT(beat, 0.06, 0.88);
      const shuttle = Math.sin(tSec * 3.0) * 12;
      const press = Math.cos(tSec * 3.0) * 5;
      const pelvis: Vec2 = { x: -32 + shuttle * 0.25, y: -38 };
      pose = {
        pelvis,
        lowerSpineAngle: 0.14 + weave01 * 0.06 + shuttle * 0.003,
        upperSpineAngle: 0.24 + weave01 * 0.08 + shuttle * 0.005 + breath * 0.014,
        headAngle: 0.32 - weave01 * 0.05,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: pelvis.x + lerp(48, 60, weave01) - shuttle * 0.3,
          y: pelvis.y - lerp(24, 18, weave01),
        },
        frontHandTarget: {
          x: pelvis.x + lerp(58, 82, weave01) + shuttle,
          y: pelvis.y - lerp(32, 16, weave01) + press,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        kneelBlend: 1,
        mushafTurn01: weave01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 47. WATER_OLIVE_SAPLING: Leaning & pouring shimmering arc from hammered brass can onto young olive shoot
    // ------------------------------------------------------------------------
    case "water_olive_sapling": {
      const pourArc = Math.sin(clamp01((beat - 0.04) / 0.88) * Math.PI);
      const pour01 = rangeT(beat, 0.08, 0.88);
      const tiltOsc = Math.sin(t * 2.4) * 3.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6);
      pose = {
        pelvis: { x: -4 + pourArc * 8, y: pelvisY },
        lowerSpineAngle: 0.07 + pourArc * 0.11,
        upperSpineAngle: 0.14 + pourArc * 0.15 + breath * 0.014,
        headAngle: 0.22 + pourArc * 0.12,
        backThighAngle: -0.06,
        backShinAngle: -0.05,
        frontThighAngle: 0.16,
        frontShinAngle: -0.11,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(32, 52, pourArc),
          y: pelvisY - lerp(64, 52, pourArc) + tiltOsc,
        },
        frontHandTarget: {
          x: lerp(50, 74, pourArc),
          y: pelvisY - lerp(68, 48, pourArc) - tiltOsc * 0.5,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: pour01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 48. TIE_TRAVEL_SATCHEL: Securing leather clasp, double-cinching strap snug & lifting posture ready to journey
    // ------------------------------------------------------------------------
    case "tie_travel_satchel": {
      const reach01 = smootherstep(clamp01((beat - 0.02) / 0.34));
      const cinch01 = smootherstep(clamp01((beat - 0.30) / 0.44));
      const ready01 = smootherstep(clamp01((beat - 0.70) / 0.28));
      const tugEnv = Math.sin(clamp01((beat - 0.30) / 0.44) * Math.PI);
      const tugOsc = Math.sin(clamp01((beat - 0.30) / 0.44) * Math.PI * 3) * 6.5 * tugEnv;
      const kneeDip = Math.sin(cinch01 * Math.PI) * 5.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + kneeDip - ready01 * 3.5;
      pose = {
        pelvis: { x: lerp(-7, 7, cinch01) - ready01 * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.11, -0.01, ready01) + tugEnv * 0.04 + breath * 0.014,
        upperSpineAngle: lerp(0.20, 0.02, ready01) + tugEnv * 0.06 + breath * 0.016,
        headAngle: lerp(0.32, -0.08, ready01),
        backThighAngle: -0.05 + kneeDip * 0.006,
        backShinAngle: -0.05 - kneeDip * 0.006,
        frontThighAngle: 0.13 + kneeDip * 0.007,
        frontShinAngle: -0.09 - kneeDip * 0.007,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 52, reach01) - cinch01 * 14 - tugOsc * 0.35,
          y: pelvisY - lerp(52, 70, reach01) + tugOsc * 0.45,
        },
        frontHandTarget: {
          x: lerp(38, 72, cinch01) + tugOsc * 0.8 - ready01 * 15,
          y: pelvisY - lerp(54, 80, cinch01) + ready01 * 13,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: cinch01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 49. HOLD_LANTERN_HIGH: Anticipation gather -> raising hexagonal brass lantern high -> sweeping beacon arc
    // ------------------------------------------------------------------------
    case "hold_lantern_high": {
      const lift01 = smootherstep(clamp01((beat - 0.03) / 0.56));
      const searchEnv = smootherstep(clamp01((beat - 0.44) / 0.46));
      const swayX = Math.sin(t * 2.1) * 8.5 * searchEnv;
      const swayY = Math.cos(t * 2.1) * 4.5 * searchEnv;
      const scoopDip = Math.sin(lift01 * Math.PI) * 10.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + scoopDip - lift01 * 6.5;
      pose = {
        pelvis: { x: lerp(-7, 7, lift01) + swayX * 0.3, y: pelvisY },
        lowerSpineAngle: lerp(0.14, -0.06, lift01) + breath * 0.014,
        upperSpineAngle: lerp(0.22, -0.09, lift01) + breath * 0.016,
        headAngle: lerp(0.16, -0.24, lift01) + Math.sin(t * 1.6) * 0.035,
        backThighAngle: -0.05,
        backShinAngle: -0.04,
        frontThighAngle: 0.14,
        frontShinAngle: -0.09,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(16, 40, lift01) - swayX * 0.25,
          y: pelvisY - lerp(36, 74, lift01) + breath * 1.4,
        },
        frontHandTarget: {
          x: lerp(42, 76, lift01) + swayX,
          y: pelvisY - lerp(68, 128, lift01) + swayY,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: lift01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 50. FOLD_CLEAN_GARMENT: Lifting crisp ivory linen thobe wide, cross-folding neatly & smoothing crease
    // ------------------------------------------------------------------------
    case "fold_clean_garment": {
      const spread01 = smootherstep(clamp01((beat - 0.02) / 0.28));
      const fold01 = smootherstep(clamp01((beat - 0.26) / 0.44));
      const pat01 = Math.sin(clamp01((beat - 0.68) / 0.28) * Math.PI);
      const smoothOsc = Math.sin(t * 3.2) * 5.0 * pat01;
      const scoopDip = Math.sin(spread01 * Math.PI) * 6.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + scoopDip - fold01 * 4.5 + pat01 * 3.0;
      pose = {
        pelvis: { x: lerp(-8, 8, fold01) - pat01 * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.12, 0.01, fold01) + spread01 * 0.05 * (1 - fold01) + pat01 * 0.04 + breath * 0.014,
        upperSpineAngle: lerp(0.21, 0.03, fold01) + spread01 * 0.07 * (1 - fold01) + pat01 * 0.05 + breath * 0.016,
        headAngle: lerp(0.30, 0.06, fold01) + pat01 * 0.12,
        backThighAngle: -0.05 + scoopDip * 0.005,
        backShinAngle: -0.05 - scoopDip * 0.005,
        frontThighAngle: 0.12 + scoopDip * 0.006,
        frontShinAngle: -0.08 - scoopDip * 0.006,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 52, fold01) - pat01 * 6,
          y: pelvisY - lerp(84, 64, fold01) - pat01 * 10 + smoothOsc * 0.4,
        },
        frontHandTarget: {
          x: lerp(82, 48, fold01) + pat01 * 10,
          y: pelvisY - lerp(88, 64, fold01) - pat01 * 10 - smoothOsc * 0.4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: fold01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 51. KNOCK_SANCTUARY_GATE: Gathering poise -> triple resonant knock on brass ring -> stepping back as mercy light blooms
    // ------------------------------------------------------------------------
    case "knock_sanctuary_gate": {
      const raise01 = smootherstep(clamp01((beat - 0.02) / 0.24));
      const knockWindow = clamp01((beat - 0.22) / 0.48);
      const knockEnv = Math.sin(knockWindow * Math.PI);
      // 3 smooth resonant knocks (0-jerk sin^2 pulses modulated by window)
      const knockPulse = Math.pow(Math.sin(knockWindow * Math.PI * 3), 2) * knockEnv;
      const stepBack01 = smootherstep(clamp01((beat - 0.68) / 0.30));
      const kneeDip = Math.sin(raise01 * Math.PI) * 5.5 + knockPulse * 3.2;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + kneeDip - stepBack01 * 3.0;
      pose = {
        pelvis: { x: lerp(-8, 12, raise01) + knockPulse * 5.0 - stepBack01 * 18, y: pelvisY },
        lowerSpineAngle: lerp(0.08, 0.14, raise01) + knockPulse * 0.04 - stepBack01 * 0.16 + breath * 0.014,
        upperSpineAngle: lerp(0.14, 0.22, raise01) + knockPulse * 0.06 - stepBack01 * 0.23 + breath * 0.016,
        headAngle: lerp(0.14, -0.06, raise01) - stepBack01 * 0.14 + Math.sin(t * 1.4) * 0.02,
        backThighAngle: -0.08 - stepBack01 * 0.06,
        backShinAngle: -0.04,
        frontThighAngle: 0.16 - stepBack01 * 0.05,
        frontShinAngle: -0.10,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(20, 42, raise01) - stepBack01 * 12,
          y: pelvisY - lerp(34, 62, raise01) + stepBack01 * 14,
        },
        frontHandTarget: {
          x: lerp(40, 82, raise01) + knockPulse * 14 - stepBack01 * 28,
          y: pelvisY - lerp(56, 102, raise01) - knockPulse * 6 + stepBack01 * 24,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01(knockWindow * 0.65 + stepBack01 * 0.35),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 52. LIFT_SHIELD_STEADY: Bracing low stance -> raising Damascus buckler -> absorbing ember impact with damped recoil
    // ------------------------------------------------------------------------
    case "lift_shield_steady": {
      const brace01 = smootherstep(clamp01((beat - 0.02) / 0.32));
      const impactWin = clamp01((beat - 0.36) / 0.36);
      const impactEnv = Math.sin(impactWin * Math.PI);
      const recoil = Math.sin(impactWin * Math.PI * 2) * impactEnv;
      const steady01 = smootherstep(clamp01((beat - 0.72) / 0.26));
      const kneeCrouch = brace01 * 14.0 + Math.max(0, -recoil) * 4.5 - steady01 * 5.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + kneeCrouch;
      pose = {
        pelvis: { x: lerp(-10, 6, brace01) - impactEnv * 6 + steady01 * 8, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.16, brace01) - impactEnv * 0.05 + breath * 0.014,
        upperSpineAngle: lerp(0.10, 0.24, brace01) - impactEnv * 0.07 + breath * 0.016,
        headAngle: lerp(0.12, -0.04, brace01) - steady01 * 0.06,
        backThighAngle: lerp(-0.10, -0.24, brace01) + steady01 * 0.06,
        backShinAngle: lerp(-0.04, -0.14, brace01),
        frontThighAngle: lerp(0.12, 0.30, brace01) - steady01 * 0.04,
        frontShinAngle: lerp(-0.08, -0.24, brace01),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(22, 48, brace01) - impactEnv * 5,
          y: pelvisY - lerp(38, 66, brace01) - steady01 * 8,
        },
        frontHandTarget: {
          x: lerp(42, 86, brace01) - impactEnv * 9 + steady01 * 6,
          y: pelvisY - lerp(52, 92, brace01) + recoil * 5 - steady01 * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 7,
        shoulderStaggerX: 6,
        mushafTurn01: clamp01(brace01 * 0.45 + impactEnv * 0.55),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 53. RELEASE_HEAVY_CHAINS: Straining shackled wrists -> deep inhale crouch -> explosive chest-open snap -> tall freedom
    // ------------------------------------------------------------------------
    case "release_heavy_chains": {
      const strainWin = clamp01((beat - 0.02) / 0.36);
      const strainEnv = Math.sin(strainWin * Math.PI);
      const tremble = Math.sin(strainWin * Math.PI * 4) * 3.5 * strainEnv;
      const snap01 = smootherstep(clamp01((beat - 0.38) / 0.30));
      const free01 = smootherstep(clamp01((beat - 0.66) / 0.32));
      const crouchDip = strainEnv * 15.0 * (1 - snap01) + Math.sin(snap01 * Math.PI) * 6.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + crouchDip - free01 * 5.0;
      pose = {
        pelvis: { x: lerp(-8, 10, snap01) - free01 * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.24, -0.06, snap01) + free01 * 0.04 + breath * 0.015,
        upperSpineAngle: lerp(0.36, -0.10, snap01) + free01 * 0.06 + breath * 0.018,
        headAngle: lerp(0.38, -0.22, snap01) + free01 * 0.08,
        backThighAngle: lerp(-0.16, -0.06, snap01),
        backShinAngle: lerp(-0.12, -0.04, snap01),
        frontThighAngle: lerp(0.24, 0.14, snap01),
        frontShinAngle: lerp(-0.18, -0.08, snap01),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(42, 16, snap01) + tremble * 0.5 + free01 * 18,
          y: pelvisY - lerp(56, 86, snap01) + free01 * 20,
        },
        frontHandTarget: {
          x: lerp(48, 92, snap01) - tremble * 0.5 - free01 * 16,
          y: pelvisY - lerp(58, 98, snap01) + free01 * 24,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 6,
        mushafTurn01: snap01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 54. OFFER_WATER_CUP: Warm humble step forward -> extending embossed brass goblet -> gracious follow-through
    // ------------------------------------------------------------------------
    case "offer_water_cup": {
      const gather01 = smootherstep(clamp01((beat - 0.02) / 0.30));
      const extend01 = smootherstep(clamp01((beat - 0.28) / 0.42));
      const settle01 = smootherstep(clamp01((beat - 0.72) / 0.26));
      const gentleDip = Math.sin(extend01 * Math.PI) * 6.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + gentleDip;
      pose = {
        pelvis: { x: lerp(-10, 14, extend01) - settle01 * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.06, 0.17, extend01) - settle01 * 0.08 + breath * 0.014,
        upperSpineAngle: lerp(0.11, 0.25, extend01) - settle01 * 0.11 + breath * 0.016,
        headAngle: lerp(0.18, 0.22, extend01) - settle01 * 0.14 + Math.sin(t * 1.5) * 0.02,
        backThighAngle: lerp(-0.06, -0.14, extend01) + settle01 * 0.04,
        backShinAngle: -0.05,
        frontThighAngle: lerp(0.10, 0.22, extend01) - settle01 * 0.04,
        frontShinAngle: lerp(-0.06, -0.12, extend01),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 62, extend01) - settle01 * 8,
          y: pelvisY - lerp(52, 74, extend01) + gather01 * 4 + settle01 * 6,
        },
        frontHandTarget: {
          x: lerp(38, 86, extend01) - settle01 * 10,
          y: pelvisY - lerp(56, 78, extend01) + Math.sin(t * 2.2) * 2.5 + settle01 * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: extend01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 55. ARRANGE_MOSQUE_SANDALS: Smooth threshold bend -> aligning sandals side-by-side -> calm khushu rise
    // ------------------------------------------------------------------------
    case "arrange_mosque_sandals": {
      const crouchDown01 = smootherstep(clamp01((beat - 0.03) / 0.34));
      const alignWin = clamp01((beat - 0.34) / 0.32);
      const alignEnv = Math.sin(alignWin * Math.PI);
      const alignSweep = Math.sin(alignWin * Math.PI * 2) * 10 * alignEnv;
      const riseUp01 = smootherstep(clamp01((beat - 0.64) / 0.34));
      const bendFactor = crouchDown01 * (1 - riseUp01);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + bendFactor * 54.0;
      pose = {
        pelvis: { x: lerp(-6, -16, bendFactor) + riseUp01 * 8, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.56, bendFactor) + breath * 0.013,
        upperSpineAngle: lerp(0.09, 0.72, bendFactor) + breath * 0.015,
        headAngle: lerp(0.10, 0.44, bendFactor) - riseUp01 * 0.06,
        backThighAngle: lerp(-0.06, 0.48, bendFactor),
        backShinAngle: lerp(-0.04, -0.82, bendFactor),
        frontThighAngle: lerp(0.12, 0.78, bendFactor),
        frontShinAngle: lerp(-0.08, -0.76, bendFactor),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 62, bendFactor) - alignSweep * 0.5,
          y: pelvisY - lerp(44, -26, bendFactor),
        },
        frontHandTarget: {
          x: lerp(38, 76, bendFactor) + alignSweep * 0.7,
          y: pelvisY - lerp(48, -28, bendFactor),
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01(alignWin * 0.7 + riseUp01 * 0.3),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 56. PLANT_BEACON_LANTERN: Lowering beacon lantern onto carved plinth -> igniting warm radial glow -> rising tall
    // ------------------------------------------------------------------------
    case "plant_beacon_lantern": {
      const place01 = smootherstep(clamp01((beat - 0.03) / 0.36));
      const ignite01 = smootherstep(clamp01((beat - 0.38) / 0.28));
      const rise01 = smootherstep(clamp01((beat - 0.62) / 0.36));
      const bendFactor = place01 * (1 - rise01 * 0.92);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + bendFactor * 26.0 - rise01 * 4.0;
      pose = {
        pelvis: { x: lerp(-8, 12, place01) - rise01 * 14, y: pelvisY },
        lowerSpineAngle: lerp(0.08, 0.34, bendFactor) - rise01 * 0.05 + breath * 0.014,
        upperSpineAngle: lerp(0.14, 0.46, bendFactor) - rise01 * 0.08 + breath * 0.016,
        headAngle: lerp(0.16, 0.30, bendFactor) - rise01 * 0.20 + Math.sin(t * 1.5) * 0.02,
        backThighAngle: lerp(-0.06, -0.18, bendFactor),
        backShinAngle: lerp(-0.04, -0.16, bendFactor),
        frontThighAngle: lerp(0.12, 0.36, bendFactor),
        frontShinAngle: lerp(-0.08, -0.32, bendFactor),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 56, place01) - rise01 * 24,
          y: pelvisY - lerp(44, 18, bendFactor) + rise01 * 6,
        },
        frontHandTarget: {
          x: lerp(44, 84, place01) - rise01 * 26,
          y: pelvisY - lerp(62, 22, bendFactor) - ignite01 * 16 * rise01,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01(ignite01 * 0.7 + rise01 * 0.3),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 51. OPEN_MASHRABIYA_SHUTTER: Lean in & grip brass latches -> push carved cedar lattice wide -> step into dawn beam
    // ------------------------------------------------------------------------
    case "open_mashrabiya_shutter": {
      const reach01 = smootherstep(clamp01((beat - 0.02) / 0.24));
      const push01 = smootherstep(clamp01((beat - 0.22) / 0.42));
      const bask01 = smootherstep(clamp01((beat - 0.62) / 0.34));
      const braceDip = Math.sin(push01 * Math.PI) * 8.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + braceDip - bask01 * 4.5;
      pose = {
        pelvis: { x: lerp(-6, 12, reach01) - bask01 * 10, y: pelvisY },
        lowerSpineAngle: lerp(0.06, 0.16, reach01) * (1 - bask01 * 1.15) + breath * 0.014,
        upperSpineAngle: lerp(0.10, 0.24, reach01) - push01 * 0.12 - bask01 * 0.18 + breath * 0.016,
        headAngle: lerp(0.14, 0.04, push01) - bask01 * 0.28 + Math.sin(t * 1.4) * 0.02,
        backThighAngle: -0.05 + braceDip * 0.005,
        backShinAngle: -0.06 - braceDip * 0.006,
        frontThighAngle: 0.15 + braceDip * 0.006,
        frontShinAngle: -0.10 - braceDip * 0.006,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(42, 72, reach01) + push01 * 18 - bask01 * 22,
          y: pelvisY - lerp(62, 92, reach01) - push01 * 10 + bask01 * 22,
        },
        frontHandTarget: {
          x: lerp(48, 82, reach01) + push01 * 20 - bask01 * 18,
          y: pelvisY - lerp(68, 102, reach01) - push01 * 12 + bask01 * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: push01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 52. POUR_ZAMZAM_CUP: Gather brass ibrik & cup -> graceful arched water pour -> present filled cup in hospitality
    // ------------------------------------------------------------------------
    case "pour_zamzam_cup": {
      const lift01 = smootherstep(clamp01((beat - 0.02) / 0.24));
      const pour01 = smootherstep(clamp01((beat - 0.22) / 0.44));
      const offer01 = smootherstep(clamp01((beat - 0.64) / 0.32));
      const pourEnv = Math.sin(clamp01((beat - 0.22) / 0.44) * Math.PI);
      const steadySway = Math.sin(t * 2.4) * 2.5 * pourEnv;
      const kneeDip = Math.sin(lift01 * Math.PI) * 5.0 + offer01 * 4.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + kneeDip;
      pose = {
        pelvis: { x: lerp(-5, 6, pour01) + offer01 * 5, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.11, pour01) + offer01 * 0.06 + breath * 0.013,
        upperSpineAngle: lerp(0.09, 0.19, pour01) + offer01 * 0.09 + breath * 0.015,
        headAngle: lerp(0.14, 0.26, pour01) - offer01 * 0.14 + voicePulse * 0.02,
        backThighAngle: -0.05 + kneeDip * 0.004,
        backShinAngle: -0.06 - kneeDip * 0.005,
        frontThighAngle: 0.14 + kneeDip * 0.005,
        frontShinAngle: -0.09 - kneeDip * 0.005,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(52, 82, lift01) + offer01 * 14,
          y: pelvisY - lerp(48, 52, lift01) - offer01 * 12 + steadySway * 0.3,
        },
        frontHandTarget: {
          x: lerp(38, 52, lift01) + pourEnv * 6 - offer01 * 14,
          y: pelvisY - lerp(74, 108, lift01) - pourEnv * 8 + offer01 * 34 + steadySway,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: pour01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 53. TRIM_OLIVE_BRANCH: Steady living olive sapling -> crisp shears snip of dry twig -> fresh sprout rebound & nod
    // ------------------------------------------------------------------------
    case "trim_olive_branch": {
      const aim01 = smootherstep(clamp01((beat - 0.02) / 0.26));
      const snip01 = smootherstep(clamp01((beat - 0.26) / 0.28));
      const bloom01 = smootherstep(clamp01((beat - 0.54) / 0.42));
      const snipPulse = Math.sin(clamp01((beat - 0.26) / 0.28) * Math.PI);
      const crouchDip = Math.sin(clamp01(beat * 0.85) * Math.PI) * 9.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 7) + crouchDip;
      pose = {
        pelvis: { x: lerp(-6, 8, aim01) - bloom01 * 7, y: pelvisY },
        lowerSpineAngle: lerp(0.08, 0.18, aim01) - bloom01 * 0.12 + breath * 0.013,
        upperSpineAngle: lerp(0.14, 0.28, aim01) - bloom01 * 0.20 + breath * 0.016,
        headAngle: lerp(0.22, 0.34, aim01) - bloom01 * 0.30 + Math.sin(t * 1.8) * 0.02,
        backThighAngle: -0.04 + crouchDip * 0.005,
        backShinAngle: -0.06 - crouchDip * 0.006,
        frontThighAngle: 0.16 + crouchDip * 0.006,
        frontShinAngle: -0.11 - crouchDip * 0.006,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(46, 68, aim01) - bloom01 * 8,
          y: pelvisY - lerp(60, 74, aim01) - bloom01 * 6,
        },
        frontHandTarget: {
          x: lerp(54, 84, aim01) + snipPulse * 8 - bloom01 * 18,
          y: pelvisY - lerp(58, 86, aim01) - snipPulse * 8 + bloom01 * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: snip01 * 0.5 + bloom01 * 0.5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 54. SKETCH_GEOMETRIC_STAR: Brace cedar drafting slate -> sweep brass divider arcs tracing Rub-el-Hizb star -> admire
    // ------------------------------------------------------------------------
    case "sketch_geometric_star": {
      const ready01 = smootherstep(clamp01((beat - 0.02) / 0.20));
      const draw01 = smootherstep(clamp01((beat - 0.20) / 0.52));
      const finish01 = smootherstep(clamp01((beat - 0.72) / 0.26));
      const drawEnv = Math.sin(clamp01((beat - 0.20) / 0.52) * Math.PI);
      const compassAngle = draw01 * Math.PI * 2.5;
      const compassX = Math.cos(compassAngle) * 14.0 * drawEnv;
      const compassY = Math.sin(compassAngle) * 11.0 * drawEnv;
      const focusDip = Math.sin(draw01 * Math.PI) * 5.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + focusDip - finish01 * 3.0;
      pose = {
        pelvis: { x: lerp(-5, 5, ready01) - finish01 * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.08, 0.14, ready01) - finish01 * 0.09 + breath * 0.013,
        upperSpineAngle: lerp(0.14, 0.24, ready01) - finish01 * 0.16 + breath * 0.015,
        headAngle: lerp(0.24, 0.34, ready01) - finish01 * 0.24 + compassY * 0.004,
        backThighAngle: -0.05 + focusDip * 0.004,
        backShinAngle: -0.06 - focusDip * 0.005,
        frontThighAngle: 0.13 + focusDip * 0.005,
        frontShinAngle: -0.09 - focusDip * 0.005,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(36, 52, ready01) - finish01 * 4,
          y: pelvisY - lerp(56, 66, ready01) - finish01 * 6,
        },
        frontHandTarget: {
          x: lerp(42, 66, ready01) + compassX - finish01 * 8,
          y: pelvisY - lerp(62, 78, ready01) + compassY - finish01 * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: draw01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 55. POLISH_BRASS_ASTROLABE: Cradle astrolabe -> rhythmic circular linen-cloth polishing -> raise gleaming ring to light
    // ------------------------------------------------------------------------
    case "polish_brass_astrolabe": {
      const gather01 = smootherstep(clamp01((beat - 0.02) / 0.20));
      const polish01 = smootherstep(clamp01((beat - 0.18) / 0.52));
      const raise01 = smootherstep(clamp01((beat - 0.68) / 0.30));
      const polishEnv = Math.sin(clamp01((beat - 0.18) / 0.52) * Math.PI);
      const orbitTheta = polish01 * Math.PI * 4.0;
      const orbitX = Math.cos(orbitTheta) * 12.5 * polishEnv;
      const orbitY = Math.sin(orbitTheta) * 10.5 * polishEnv;
      const swayDip = Math.sin(polish01 * Math.PI) * 5.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + swayDip - raise01 * 5.0;
      pose = {
        pelvis: { x: lerp(-6, 5, gather01) + orbitX * 0.22 + raise01 * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.08, 0.13, gather01) - raise01 * 0.14 + breath * 0.013,
        upperSpineAngle: lerp(0.14, 0.21, gather01) - raise01 * 0.24 + orbitX * 0.003 + breath * 0.015,
        headAngle: lerp(0.24, 0.28, gather01) - raise01 * 0.44 + Math.sin(t * 1.7) * 0.02,
        backThighAngle: -0.05 + swayDip * 0.004,
        backShinAngle: -0.06 - swayDip * 0.004,
        frontThighAngle: 0.13 + swayDip * 0.005,
        frontShinAngle: -0.09 - swayDip * 0.005,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(38, 56, gather01) + raise01 * 12,
          y: pelvisY - lerp(58, 72, gather01) - raise01 * 34,
        },
        frontHandTarget: {
          x: lerp(42, 60, gather01) + orbitX - raise01 * 14,
          y: pelvisY - lerp(60, 74, gather01) + orbitY + raise01 * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: polish01 * 0.72 + raise01 * 0.28,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 56. STEP_ACROSS_THRESHOLD: Zero-slip 2-bone IK stride advancing while raising ornate brass sanctuary key into light
    // ------------------------------------------------------------------------
    case "step_across_threshold": {
      const tau =
        walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("step_across_threshold");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau });
      const keyLift01 = smootherstep(clamp01((beat - 0.12) / 0.58));
      const keyBeacon01 = smootherstep(clamp01((beat - 0.62) / 0.34));
      const backUpper = -wk.armWave * 0.36 + 0.04;
      const backForearm = Math.max(backUpper + 0.18, -wk.forearmLagWave * 0.32 + 0.34);

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.05 + breath * 0.012 + wk.spineFollow * 0.45 - keyBeacon01 * 0.04,
        upperSpineAngle: 0.09 + breath * 0.015 + wk.spineFollow - keyBeacon01 * 0.06,
        headAngle: lerp(0.08, -0.14, keyLift01) + voicePulse * 0.02 - wk.spineFollow * 0.5,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: backUpper,
        backForearmAngle: backForearm,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(42, 80, keyLift01) + Math.sin(tau * Math.PI) * 3.0,
          y: wk.pelvisY - lerp(62, 102, keyLift01) - keyBeacon01 * 8 + Math.cos(tau * Math.PI) * 2.5,
        },
        frontElbowBend: -1,
        hipStaggerX: 5,
        shoulderStaggerX: 6,
        stridePhase: wk.stridePhase,
        mushafTurn01: keyLift01 * 0.65 + keyBeacon01 * 0.35,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 51. SHARE_WATER_TRAVELER: Two-believer mercy — lifting copper flask & pouring cool water into traveler's bowl
    // ------------------------------------------------------------------------
    case "share_water_traveler": {
      const lift01 = smootherstep(clamp01((beat - 0.02) / 0.28));
      const pour01 = smootherstep(clamp01((beat - 0.24) / 0.44));
      const bless01 = smootherstep(clamp01((beat - 0.72) / 0.24));
      const pourEnv = Math.sin(clamp01((beat - 0.22) / 0.56) * Math.PI);
      const gentleOsc = Math.sin(t * 2.8) * 3.0 * pourEnv;
      const kneeDip = pourEnv * 6.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + kneeDip;
      pose = {
        pelvis: { x: lerp(-24, -12, pour01) - bless01 * 5, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.18, pour01) - bless01 * 0.08 + breath * 0.014,
        upperSpineAngle: lerp(0.10, 0.27, pour01) - bless01 * 0.12 + breath * 0.016,
        headAngle: lerp(0.14, 0.30, pour01) - bless01 * 0.14 + voicePulse * 0.025,
        backThighAngle: -0.05 + kneeDip * 0.005,
        backShinAngle: -0.05 - kneeDip * 0.005,
        frontThighAngle: 0.14 + kneeDip * 0.006,
        frontShinAngle: -0.09 - kneeDip * 0.006,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(22, 46, lift01) - bless01 * 12,
          y: pelvisY - lerp(56, 74, lift01) + pourEnv * 10 + gentleOsc * 0.5,
        },
        frontHandTarget: {
          x: lerp(42, 78, pour01) - bless01 * 14,
          y: pelvisY - lerp(64, 86, lift01) + pour01 * 14 - bless01 * 6 - gentleOsc * 0.4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: pour01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 52. GUIDE_ELDER_ACROSS_BRIDGE: Two-believer respectful stride — steadying elder companion with walking cane
    // ------------------------------------------------------------------------
    case "guide_elder_across_bridge": {
      const tau =
        walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("guide_elder_across_bridge");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau, crouchOffset: 4 });
      const steady01 = smootherstep(clamp01((beat - 0.04) / 0.32));
      const strideBob = Math.sin(wk.stridePhase * 2) * 3.0;
      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.06 + steady01 * 0.05 + breath * 0.012 + wk.spineFollow * 0.45,
        upperSpineAngle: 0.10 + steady01 * 0.07 + breath * 0.014 + wk.spineFollow * 0.8,
        headAngle: 0.08 + steady01 * 0.06 + Math.sin(t * 1.4) * 0.025,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: -wk.armWave * 0.28 + 0.06,
        backForearmAngle: Math.max(-wk.armWave * 0.28 + 0.20, -wk.forearmLagWave * 0.24 + 0.44),
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(46, 68, steady01) + wk.armWave * 4.5,
          y: wk.pelvisY - 62 + strideBob,
        },
        frontElbowBend: -1,
        hipStaggerX: 5,
        shoulderStaggerX: 6,
        stridePhase: wk.stridePhase,
        mushafTurn01: steady01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 53. LIGHT_OIL_CANDLE_STUDY: Seated scholar leaning in -> striking spark -> shielding warm study lamp flame
    // ------------------------------------------------------------------------
    case "light_oil_candle_study": {
      const leanIn01 = smootherstep(clamp01((beat - 0.02) / 0.30));
      const ignite01 = smootherstep(clamp01((beat - 0.30) / 0.26));
      const shield01 = smootherstep(clamp01((beat - 0.54) / 0.26));
      const settle01 = smootherstep(clamp01((beat - 0.78) / 0.20));
      const sparkEnv = Math.sin(clamp01((beat - 0.24) / 0.28) * Math.PI);
      const sparkOsc = Math.sin(t * 7.2) * 3.5 * sparkEnv;
      const pelvis: Vec2 = { x: -34 + leanIn01 * 6 - settle01 * 8, y: -36 };
      pose = {
        pelvis,
        lowerSpineAngle: lerp(0.14, 0.28, leanIn01) - settle01 * 0.14 + breath * 0.012,
        upperSpineAngle: lerp(0.24, 0.42, leanIn01) - settle01 * 0.18 + breath * 0.015,
        headAngle: lerp(0.32, 0.46, leanIn01) - settle01 * 0.24 + Math.sin(t * 1.6) * 0.02,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 52, leanIn01) + shield01 * 8 - settle01 * 18,
          y: lerp(-68, -74, leanIn01) - shield01 * 10 + settle01 * 12,
        },
        frontHandTarget: {
          x: lerp(38, 68, leanIn01) + sparkOsc - settle01 * 16,
          y: lerp(-72, -78, leanIn01) - ignite01 * 8 + settle01 * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 4,
        shoulderStaggerX: 4,
        kneelBlend: 1,
        mushafTurn01: ignite01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 54. PLANT_DATE_PALM_SEED: One-knee planting -> patting desert loam -> rising in awe as twin palm fronds unfurl
    // ------------------------------------------------------------------------
    case "plant_date_palm_seed": {
      const place01 = smootherstep(clamp01((beat - 0.02) / 0.28));
      const patEnv = Math.sin(clamp01((beat - 0.26) / 0.34) * Math.PI);
      const patOsc = Math.sin(clamp01((beat - 0.26) / 0.34) * Math.PI * 2) * 6.5 * patEnv;
      const admire01 = smootherstep(clamp01((beat - 0.58) / 0.38));
      const grow01 = smootherstep(clamp01((beat - 0.30) / 0.66));
      const pelvis: Vec2 = { x: -24 + place01 * 7 - admire01 * 8, y: -92 };
      pose = {
        pelvis,
        lowerSpineAngle: lerp(0.22, 0.36, place01) - admire01 * 0.28 + breath * 0.014,
        upperSpineAngle: lerp(0.34, 0.54, place01) - admire01 * 0.42 + breath * 0.016,
        headAngle: lerp(0.36, 0.48, place01) - admire01 * 0.56,
        backThighAngle: -0.12,
        backShinAngle: -1.56,
        frontThighAngle: 1.54,
        frontShinAngle: -0.05,
        backFootPitch: 0.08,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(lerp(32, 56, place01) + patOsc * 0.7, 26, admire01),
          y: lerp(lerp(-50, -16, place01) + patOsc * 0.4, -124, admire01),
        },
        frontHandTarget: {
          x: lerp(lerp(42, 68, place01) - patOsc * 0.8, 56, admire01),
          y: lerp(lerp(-56, -18, place01) - patOsc * 0.4, -142, admire01),
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 7,
        shoulderStaggerX: 5,
        groundIncludeKnees: true,
        kneelBlend: 0.65,
        mushafTurn01: grow01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 55. READ_HANGING_WALL_SCROLL: Scholar stepping closer -> gazing up -> tracing ornate arch plaque -> hand to heart
    // ------------------------------------------------------------------------
    case "read_hanging_wall_scroll": {
      const stepIn01 = smootherstep(clamp01((beat - 0.02) / 0.26));
      const trace01 = smootherstep(clamp01((beat - 0.24) / 0.42));
      const heart01 = smootherstep(clamp01((beat - 0.68) / 0.28));
      const traceEnv = Math.sin(clamp01((beat - 0.24) / 0.46) * Math.PI);
      const traceSweepY = Math.sin(clamp01((beat - 0.24) / 0.46) * Math.PI * 2) * 14 * traceEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + Math.sin(stepIn01 * Math.PI) * 4.5;
      pose = {
        pelvis: { x: lerp(-22, -4, stepIn01) - heart01 * 5, y: pelvisY },
        lowerSpineAngle: lerp(0.05, -0.05, trace01) + heart01 * 0.07 + breath * 0.013,
        upperSpineAngle: lerp(0.08, -0.08, trace01) + heart01 * 0.11 + breath * 0.015,
        headAngle: lerp(0.06, -0.26, trace01) + heart01 * 0.28 + Math.sin(t * 1.5) * 0.02,
        backThighAngle: -0.05,
        backShinAngle: -0.04,
        frontThighAngle: 0.13,
        frontShinAngle: -0.09,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(14, 24, stepIn01) + heart01 * 4,
          y: pelvisY - lerp(34, 46, stepIn01) - heart01 * 18,
        },
        frontHandTarget: {
          x: lerp(lerp(36, 74, trace01), 24, heart01),
          y: lerp(pelvisY - lerp(62, 114, trace01) + traceSweepY, pelvisY - 72, heart01),
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: trace01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 56. DUST_OFF_MOSQUE_THRESHOLD: Grounded crouch -> rhythmic double-arc stone sweeping -> rising into sanctuary glow
    // ------------------------------------------------------------------------
    case "dust_off_mosque_threshold": {
      const stoop01 = smootherstep(clamp01((beat - 0.02) / 0.26));
      const rise01 = smootherstep(clamp01((beat - 0.72) / 0.26));
      const crouchAmt = stoop01 * (1 - rise01);
      const sweepEnv = Math.sin(clamp01((beat - 0.22) / 0.52) * Math.PI);
      const sweepArc = Math.sin(clamp01((beat - 0.22) / 0.52) * Math.PI * 3.0) * sweepEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + crouchAmt * 42;
      pose = {
        pelvis: { x: lerp(-12, 5, crouchAmt) + sweepArc * 4.5, y: pelvisY },
        lowerSpineAngle: lerp(0.06, 0.36, crouchAmt) + sweepArc * 0.04 + breath * 0.013,
        upperSpineAngle: lerp(0.10, 0.50, crouchAmt) + sweepArc * 0.05 + breath * 0.015,
        headAngle: lerp(0.14, 0.44, crouchAmt) - rise01 * 0.22,
        backThighAngle: lerp(-0.06, 0.30, crouchAmt),
        backShinAngle: lerp(-0.06, -0.62, crouchAmt),
        frontThighAngle: lerp(0.14, 0.56, crouchAmt),
        frontShinAngle: lerp(-0.10, -0.66, crouchAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(22, 40, crouchAmt) - sweepArc * 5,
          y: lerp(pelvisY - 52, pelvisY - 18, crouchAmt),
        },
        frontHandTarget: {
          x: lerp(38, 60, crouchAmt) + sweepArc * 16,
          y: lerp(pelvisY - 62, pelvisY + 26, crouchAmt) + sweepArc * sweepArc * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.20) / 0.68),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 63. UNFASTEN_TRAVEL_CLOAK: Pause in weary posture -> unfasten dusty cloak clasp -> lower & fold onto floor -> upright relief
    // ------------------------------------------------------------------------
    case "unfasten_travel_cloak": {
      const clasp01 = smootherstep(clamp01((beat - 0.02) / 0.24));
      const slip01 = smootherstep(clamp01((beat - 0.24) / 0.36));
      const relief01 = smootherstep(clamp01((beat - 0.58) / 0.38));
      const lowerDip = Math.sin(clamp01((beat - 0.24) / 0.44) * Math.PI) * 14.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + lowerDip - relief01 * 5.0;
      pose = {
        pelvis: { x: lerp(-5, 6, slip01) - relief01 * 6, y: pelvisY },
        lowerSpineAngle: lerp(0.14, 0.20, clasp01) * (1 - relief01 * 0.92) + breath * 0.014,
        upperSpineAngle: lerp(0.22, 0.30, slip01) * (1 - relief01 * 0.96) + breath * 0.016,
        headAngle: lerp(0.22, 0.28, slip01) - relief01 * 0.42 + Math.sin(t * 1.5) * 0.02,
        backThighAngle: -0.05 + lowerDip * 0.005,
        backShinAngle: -0.06 - lowerDip * 0.006,
        frontThighAngle: 0.15 + lowerDip * 0.006,
        frontShinAngle: -0.10 - lowerDip * 0.006,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(38, 54, clasp01) + slip01 * 18 - relief01 * 28,
          y: pelvisY - lerp(74, 82, clasp01) + slip01 * 56 - relief01 * 16,
        },
        frontHandTarget: {
          x: lerp(42, 62, clasp01) + slip01 * 22 - relief01 * 26,
          y: pelvisY - lerp(76, 86, clasp01) + slip01 * 62 - relief01 * 22,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: slip01 * 0.65 + relief01 * 0.35,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 64. ROLL_OUT_SCROLL_MAP: Unfurl illuminated path scroll across carved lectern -> trace straight path -> contemplative lift
    // ------------------------------------------------------------------------
    case "roll_out_scroll_map": {
      const unfurl01 = smootherstep(clamp01((beat - 0.02) / 0.30));
      const trace01 = smootherstep(clamp01((beat - 0.30) / 0.44));
      const settle01 = smootherstep(clamp01((beat - 0.72) / 0.26));
      const traceSweep = Math.sin(clamp01((beat - 0.30) / 0.44) * Math.PI);
      const leanDip = Math.sin(clamp01(beat * 0.85) * Math.PI) * 9.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + leanDip;
      pose = {
        pelvis: { x: lerp(-6, 8, unfurl01) - settle01 * 5, y: pelvisY },
        lowerSpineAngle: lerp(0.10, 0.20, unfurl01) - settle01 * 0.12 + breath * 0.013,
        upperSpineAngle: lerp(0.16, 0.30, unfurl01) - settle01 * 0.18 + breath * 0.016,
        headAngle: lerp(0.24, 0.38, unfurl01) - settle01 * 0.26 + Math.sin(t * 1.6) * 0.02,
        backThighAngle: -0.05 + leanDip * 0.004,
        backShinAngle: -0.06 - leanDip * 0.005,
        frontThighAngle: 0.15 + leanDip * 0.005,
        frontShinAngle: -0.10 - leanDip * 0.005,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(42, 62, unfurl01) - settle01 * 8,
          y: pelvisY - lerp(56, 48, unfurl01) - settle01 * 10,
        },
        frontHandTarget: {
          x: lerp(48, 86, unfurl01) + traceSweep * 10 - settle01 * 16,
          y: pelvisY - lerp(56, 52, unfurl01) - traceSweep * 8 - settle01 * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: unfurl01 * 0.55 + trace01 * 0.45,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 65. RAISE_CRESCENT_BEACON: Grip tall brass crescent lantern staff -> plant firmly into courtyard -> raise & ignite beacon
    // ------------------------------------------------------------------------
    case "raise_crescent_beacon": {
      const plant01 = smootherstep(clamp01((beat - 0.02) / 0.28));
      const lift01 = smootherstep(clamp01((beat - 0.26) / 0.40));
      const shine01 = smootherstep(clamp01((beat - 0.64) / 0.34));
      const plantDip = Math.sin(clamp01((beat - 0.02) / 0.34) * Math.PI) * 7.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + plantDip - lift01 * 3.5;
      pose = {
        pelvis: { x: lerp(-6, 5, plant01) + lift01 * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.10, 0.02, lift01) - shine01 * 0.05 + breath * 0.013,
        upperSpineAngle: lerp(0.16, 0.01, lift01) - shine01 * 0.09 + breath * 0.015,
        headAngle: lerp(0.18, -0.22, lift01) - shine01 * 0.08 + voicePulse * 0.02,
        backThighAngle: -0.06 + plantDip * 0.004,
        backShinAngle: -0.06 - plantDip * 0.005,
        frontThighAngle: 0.16 + plantDip * 0.005,
        frontShinAngle: -0.10 - plantDip * 0.005,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(46, 62, plant01) + lift01 * 8,
          y: pelvisY - lerp(44, 62, lift01) - shine01 * 4,
        },
        frontHandTarget: {
          x: lerp(52, 68, plant01) + lift01 * 12,
          y: pelvisY - lerp(66, 98, lift01) - shine01 * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: lift01 * 0.55 + shine01 * 0.45,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 66. CRADLE_HEALING_BOWL: Hold warm steaming copper herbal bowl -> gently steady -> offer with compassionate bow
    // ------------------------------------------------------------------------
    case "cradle_healing_bowl": {
      const hold01 = smootherstep(clamp01((beat - 0.02) / 0.24));
      const offer01 = smootherstep(clamp01((beat - 0.26) / 0.44));
      const bow01 = smootherstep(clamp01((beat - 0.68) / 0.30));
      const gentleFloat = Math.sin(t * 2.1) * 2.6;
      const crouchDip = Math.sin(clamp01(beat * 0.9) * Math.PI) * 8.0 + bow01 * 4.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + crouchDip;
      pose = {
        pelvis: { x: lerp(-5, 7, offer01) + bow01 * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.06, 0.14, offer01) + bow01 * 0.06 + breath * 0.013,
        upperSpineAngle: lerp(0.11, 0.23, offer01) + bow01 * 0.09 + breath * 0.015,
        headAngle: lerp(0.18, 0.28, offer01) + bow01 * 0.06 + Math.sin(t * 1.5) * 0.02,
        backThighAngle: -0.05 + crouchDip * 0.004,
        backShinAngle: -0.06 - crouchDip * 0.005,
        frontThighAngle: 0.15 + crouchDip * 0.005,
        frontShinAngle: -0.10 - crouchDip * 0.005,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(40, 74, offer01) + bow01 * 8,
          y: pelvisY - lerp(56, 66, hold01) + bow01 * 6 + gentleFloat * 0.6,
        },
        frontHandTarget: {
          x: lerp(46, 82, offer01) + bow01 * 8,
          y: pelvisY - lerp(54, 64, hold01) + bow01 * 6 + gentleFloat,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: offer01 * 0.65 + bow01 * 0.35,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 67. PLACE_STONE_MILESTONE: Bend to steady carved limestone waystone -> seat firmly -> stand upright as beacon star glows
    // ------------------------------------------------------------------------
    case "place_stone_milestone": {
      const lower01 = smootherstep(clamp01((beat - 0.02) / 0.26));
      const seat01 = smootherstep(clamp01((beat - 0.28) / 0.32));
      const rise01 = smootherstep(clamp01((beat - 0.58) / 0.38));
      const braceDip = Math.sin(clamp01((beat - 0.02) / 0.62) * Math.PI) * 18.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + braceDip;
      pose = {
        pelvis: { x: lerp(-6, 10, lower01) - rise01 * 12, y: pelvisY },
        lowerSpineAngle: lerp(0.10, 0.26, lower01) * (1 - rise01 * 0.88) + breath * 0.013,
        upperSpineAngle: lerp(0.16, 0.38, lower01) * (1 - rise01 * 0.90) + breath * 0.016,
        headAngle: lerp(0.20, 0.36, lower01) - rise01 * 0.44 + Math.sin(t * 1.4) * 0.02,
        backThighAngle: -0.05 + braceDip * 0.006,
        backShinAngle: -0.06 - braceDip * 0.007,
        frontThighAngle: 0.16 + braceDip * 0.007,
        frontShinAngle: -0.11 - braceDip * 0.007,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(44, 72, lower01) - rise01 * 24,
          y: pelvisY - lerp(56, 22, lower01) - rise01 * 38 + Math.sin(seat01 * Math.PI) * 6,
        },
        frontHandTarget: {
          x: lerp(50, 82, lower01) - rise01 * 22,
          y: pelvisY - lerp(58, 26, lower01) - rise01 * 42 + Math.sin(seat01 * Math.PI) * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: seat01 * 0.50 + rise01 * 0.50,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 68. WALK_LANTERN_PROCESSION: Zero-slip 2-bone IK serene stride carrying a swinging Damascus brass Fanous lantern
    // ------------------------------------------------------------------------
    case "walk_lantern_procession": {
      const tau =
        walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("walk_lantern_procession");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau });
      const hoist01 = smootherstep(clamp01((beat - 0.05) / 0.48));
      const swingLag = Math.sin(tau * Math.PI - 0.55);
      const backUpper = -wk.armWave * 0.34 + 0.05;
      const backForearm = Math.max(backUpper + 0.18, -wk.forearmLagWave * 0.30 + 0.36);

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.05 + breath * 0.012 + wk.spineFollow * 0.45,
        upperSpineAngle: 0.09 + breath * 0.015 + wk.spineFollow,
        headAngle: lerp(0.08, -0.06, hoist01) + voicePulse * 0.02 - wk.spineFollow * 0.5,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: backUpper,
        backForearmAngle: backForearm,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(52, 76, hoist01) + swingLag * 4.5,
          y: wk.pelvisY - lerp(74, 96, hoist01) + Math.cos(tau * Math.PI) * 3.0,
        },
        frontElbowBend: -1,
        hipStaggerX: 5,
        shoulderStaggerX: 6,
        stridePhase: wk.stridePhase,
        mushafTurn01: hoist01 * 0.55 + (0.5 + 0.5 * swingLag) * 0.45,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 57. POUR_OLIVE_OIL_LAMP: Steady approach -> tilt earthenware oil jug -> golden stream -> ignite warm sanctuary lamp
    // ------------------------------------------------------------------------
    case "pour_olive_oil_lamp": {
      const lean01 = smootherstep(clamp01((beat - 0.04) / 0.28));
      const pour01 = smootherstep(clamp01((beat - 0.26) / 0.38));
      const ignite01 = smootherstep(clamp01((beat - 0.66) / 0.30));
      const pourWave = Math.sin(clamp01((beat - 0.24) / 0.44) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lean01 * 18 - ignite01 * 10;
      pose = {
        pelvis: { x: lerp(-10, 6, lean01) - ignite01 * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.22, lean01) - ignite01 * 0.12 + breath * 0.012,
        upperSpineAngle: lerp(0.08, 0.34, lean01) - ignite01 * 0.18 + breath * 0.015,
        headAngle: lerp(0.10, 0.32, lean01) - ignite01 * 0.24 + voice * 0.02,
        backThighAngle: lerp(-0.04, 0.14, lean01) * (1 - ignite01 * 0.45),
        backShinAngle: lerp(-0.04, -0.28, lean01) * (1 - ignite01 * 0.45),
        frontThighAngle: lerp(0.12, 0.34, lean01) * (1 - ignite01 * 0.45),
        frontShinAngle: lerp(-0.08, -0.34, lean01) * (1 - ignite01 * 0.45),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 48, lean01) - ignite01 * 8,
          y: lerp(pelvisY - 56, pelvisY - 34, lean01) - ignite01 * 14,
        },
        frontHandTarget: {
          x: lerp(34, 68, pour01) - ignite01 * 12,
          y: lerp(pelvisY - 62, pelvisY - 84, pourWave) + ignite01 * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.20) / 0.72),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 58. GATHER_HARVEST_FIGS: Reach forward-up to sunlit orchard bough -> pluck figs -> place gently in woven basket
    // ------------------------------------------------------------------------
    case "gather_harvest_figs": {
      const reach01 = Math.sin(clamp01((beat - 0.05) / 0.46) * Math.PI);
      const reach2 = Math.sin(clamp01((beat - 0.48) / 0.44) * Math.PI);
      const pluckWave = clamp01(reach01 + reach2 * 0.92);
      const gratitude01 = smootherstep(clamp01((beat - 0.80) / 0.20));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) - pluckWave * 7 + breath * 1.2;
      pose = {
        pelvis: { x: lerp(-11, 15, pluckWave) - gratitude01 * 8, y: pelvisY },
        lowerSpineAngle: lerp(0.08, -0.09, pluckWave) + gratitude01 * 0.10 + breath * 0.013,
        upperSpineAngle: lerp(0.14, -0.14, pluckWave) + gratitude01 * 0.16 + breath * 0.016,
        headAngle: lerp(0.16, -0.24, pluckWave) + gratitude01 * 0.24 + voice * 0.02,
        backThighAngle: lerp(-0.08, -0.14, pluckWave),
        backShinAngle: lerp(-0.04, -0.08, pluckWave),
        frontThighAngle: lerp(0.12, 0.22, pluckWave),
        frontShinAngle: lerp(-0.08, -0.16, pluckWave),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        // Back hand cradles woven fig basket cleanly at waist height
        backHandTarget: {
          x: lerp(28, 36, pluckWave),
          y: pelvisY - 34 + pluckWave * 4,
        },
        // Front hand reaches gracefully forward-up to orchard branch (strict head clearance: x >= 56 when high!)
        frontHandTarget: {
          x: lerp(42, 74, pluckWave) - gratitude01 * 10,
          y: lerp(pelvisY - 40, pelvisY - 110, pluckWave) + gratitude01 * 10,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.14) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 59. SHELTER_SAPLING_FROM_WIND: Kneel beside wind-bent olive sapling -> brace stakes & earth -> stand in golden bloom
    // ------------------------------------------------------------------------
    case "shelter_sapling_from_wind": {
      const crouchIn = smootherstep(clamp01((beat - 0.03) / 0.25));
      const riseOut = smootherstep(clamp01((beat - 0.72) / 0.26));
      const kneelAmt = crouchIn * (1 - riseOut);
      const bracePulse = Math.sin(clamp01((beat - 0.24) / 0.48) * Math.PI * 2.0) * kneelAmt;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + kneelAmt * 44;
      pose = {
        pelvis: { x: lerp(-12, 6, kneelAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.34, kneelAmt) - riseOut * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.09, 0.46, kneelAmt) - riseOut * 0.10 + breath * 0.015,
        headAngle: lerp(0.12, 0.38, kneelAmt) - riseOut * 0.26 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.32, kneelAmt),
        backShinAngle: lerp(-0.06, -0.66, kneelAmt),
        frontThighAngle: lerp(0.14, 0.58, kneelAmt),
        frontShinAngle: lerp(-0.10, -0.70, kneelAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 52, kneelAmt) + bracePulse * 5,
          y: lerp(pelvisY - 46, pelvisY + 12, kneelAmt) - bracePulse * 6,
        },
        frontHandTarget: {
          x: lerp(36, 66, kneelAmt) - bracePulse * 5,
          y: lerp(pelvisY - 54, pelvisY + 20, kneelAmt) + bracePulse * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.22) / 0.70),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 60. KINDLE_COURTYARD_BRAZIER: Lean toward twilight brass brazier -> lower taper to ignite embers -> warm hands in amber glow
    // ------------------------------------------------------------------------
    case "kindle_courtyard_brazier": {
      const lean01 = smootherstep(clamp01((beat - 0.04) / 0.26));
      const ignite01 = smootherstep(clamp01((beat - 0.28) / 0.32));
      const warm01 = smootherstep(clamp01((beat - 0.62) / 0.32));
      const emberSway = Math.sin(t * 3.1) * 3.2 * warm01;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lean01 * 20 - warm01 * 12;
      pose = {
        pelvis: { x: lerp(-10, 6, lean01) - warm01 * 5, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.28, lean01) - warm01 * 0.16 + breath * 0.012,
        upperSpineAngle: lerp(0.09, 0.40, lean01) - warm01 * 0.24 + breath * 0.015,
        headAngle: lerp(0.12, 0.34, lean01) - warm01 * 0.28 + voice * 0.02,
        backThighAngle: lerp(-0.05, 0.16, lean01) * (1 - warm01 * 0.5),
        backShinAngle: lerp(-0.05, -0.32, lean01) * (1 - warm01 * 0.5),
        frontThighAngle: lerp(0.12, 0.36, lean01) * (1 - warm01 * 0.5),
        frontShinAngle: lerp(-0.08, -0.36, lean01) * (1 - warm01 * 0.5),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 52, warm01) + emberSway,
          y: lerp(pelvisY - 46, pelvisY - 56, warm01) - emberSway * 0.6,
        },
        frontHandTarget: {
          x: lerp(34, 68, ignite01) - warm01 * 10 - emberSway,
          y: lerp(pelvisY - 54, pelvisY - 16, ignite01 * (1 - warm01)) - warm01 * 52,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.28) / 0.66),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 61. SEAL_TRUST_AMANAH_CHEST: Place trust inside cedar chest -> close brass lid -> lock clasp -> hand over heart
    // ------------------------------------------------------------------------
    case "seal_trust_amanah_chest": {
      const bendIn = smootherstep(clamp01((beat - 0.03) / 0.24));
      const closeLid = smootherstep(clamp01((beat - 0.28) / 0.34));
      const riseHeart = smootherstep(clamp01((beat - 0.66) / 0.30));
      const stoop = bendIn * (1 - riseHeart);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + stoop * 38;
      pose = {
        pelvis: { x: lerp(-10, 6, stoop), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.32, stoop) + breath * 0.012,
        upperSpineAngle: lerp(0.08, 0.44, stoop) - riseHeart * 0.06 + breath * 0.015,
        headAngle: lerp(0.10, 0.40, stoop) - riseHeart * 0.22 + voice * 0.02,
        backThighAngle: lerp(-0.05, 0.28, stoop),
        backShinAngle: lerp(-0.05, -0.58, stoop),
        frontThighAngle: lerp(0.12, 0.52, stoop),
        frontShinAngle: lerp(-0.08, -0.62, stoop),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 52, stoop) * (1 - riseHeart) + 22 * riseHeart,
          y: lerp(pelvisY - 46, pelvisY + 4, stoop) * (1 - riseHeart) + (pelvisY - 58) * riseHeart,
        },
        frontHandTarget: {
          x: lerp(38, 66, bendIn) * (1 - riseHeart) + 28 * riseHeart,
          y: lerp(pelvisY - 56, pelvisY - 10 + closeLid * 26, bendIn) * (1 - riseHeart) + (pelvisY - 64) * riseHeart,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.22) / 0.68),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 62. CLEAR_DESERT_WAYMARKER: Crouch before buried stone waymarker -> sweep drifting sand -> stand gazing down lit straight path
    // ------------------------------------------------------------------------
    case "clear_desert_waymarker": {
      const crouchIn = smootherstep(clamp01((beat - 0.03) / 0.24));
      const riseOut = smootherstep(clamp01((beat - 0.70) / 0.28));
      const crouchAmt = crouchIn * (1 - riseOut);
      const brushEnv = Math.sin(clamp01((beat - 0.20) / 0.52) * Math.PI);
      const brushSweep = Math.sin(clamp01((beat - 0.20) / 0.52) * Math.PI * 3.0) * brushEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + crouchAmt * 36;
      pose = {
        pelvis: { x: lerp(-10, 6, crouchAmt) + brushSweep * 4.2, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.30, crouchAmt) + brushSweep * 0.035 + breath * 0.012,
        upperSpineAngle: lerp(0.09, 0.42, crouchAmt) + brushSweep * 0.045 - riseOut * 0.08 + breath * 0.015,
        headAngle: lerp(0.12, 0.38, crouchAmt) - riseOut * 0.28 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.26, crouchAmt),
        backShinAngle: lerp(-0.06, -0.56, crouchAmt),
        frontThighAngle: lerp(0.14, 0.50, crouchAmt),
        frontShinAngle: lerp(-0.10, -0.60, crouchAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 42, crouchAmt) - brushSweep * 4,
          y: lerp(pelvisY - 48, pelvisY - 12, crouchAmt),
        },
        frontHandTarget: {
          x: lerp(38, 66, crouchAmt) + brushSweep * 15 + riseOut * 14,
          y: lerp(pelvisY - 56, pelvisY + 12, crouchAmt) - riseOut * 20,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.18) / 0.72),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 63. MEND_COURTYARD_ARCH_STONE: Crouch to grip carved limestone keystone -> lift to chest -> press firmly into courtyard course
    // ------------------------------------------------------------------------
    case "mend_courtyard_arch_stone": {
      const crouchIn = smootherstep(clamp01((beat - 0.02) / 0.24));
      const liftUp = smootherstep(clamp01((beat - 0.26) / 0.34));
      const setFirm = smootherstep(clamp01((beat - 0.62) / 0.32));
      const stoop = crouchIn * (1 - liftUp);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + stoop * 32 - liftUp * 4 + setFirm * 6;
      pose = {
        pelvis: { x: lerp(-8, 6, stoop) + setFirm * 8, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.26, stoop) + setFirm * 0.10 + breath * 0.012,
        upperSpineAngle: lerp(0.08, 0.38, stoop) - liftUp * 0.08 + setFirm * 0.12 + breath * 0.015,
        headAngle: lerp(0.10, 0.32, stoop) - liftUp * 0.14 + setFirm * 0.06 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.24, stoop) + setFirm * 0.06,
        backShinAngle: lerp(-0.06, -0.50, stoop) - setFirm * 0.10,
        frontThighAngle: lerp(0.12, 0.44, stoop) + setFirm * 0.12,
        frontShinAngle: lerp(-0.08, -0.54, stoop) - setFirm * 0.12,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 48, crouchIn) + setFirm * 14,
          y: lerp(pelvisY - 38, pelvisY + 4, stoop) - liftUp * 38 + setFirm * 8,
        },
        frontHandTarget: {
          x: lerp(36, 58, crouchIn) + setFirm * 16,
          y: lerp(pelvisY - 42, pelvisY + 6, stoop) - liftUp * 44 + setFirm * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.22) / 0.72),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 64. POUR_RAINWATER_STONE_TROUGH: Cradle clay pitcher -> lean gracefully over stone courtyard trough -> pour shimmering charity water
    // ------------------------------------------------------------------------
    case "pour_rainwater_stone_trough": {
      const leanFwd = smootherstep(clamp01((beat - 0.04) / 0.26));
      const pourTilt = smootherstep(clamp01((beat - 0.28) / 0.36));
      const settleBack = smootherstep(clamp01((beat - 0.72) / 0.26));
      const tiltActive = leanFwd * (1 - settleBack * 0.68);
      const pourSway = Math.sin(t * 2.6) * 2.2 * pourTilt * (1 - settleBack);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + tiltActive * 18;
      pose = {
        pelvis: { x: lerp(-8, 10, tiltActive), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.24, tiltActive) + breath * 0.012,
        upperSpineAngle: lerp(0.08, 0.34, tiltActive) + breath * 0.015,
        headAngle: lerp(0.10, 0.36, tiltActive) - settleBack * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.14, tiltActive),
        backShinAngle: lerp(-0.05, -0.28, tiltActive),
        frontThighAngle: lerp(0.12, 0.32, tiltActive),
        frontShinAngle: lerp(-0.08, -0.32, tiltActive),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 46, leanFwd) - settleBack * 8,
          y: lerp(pelvisY - 46, pelvisY - 54, pourTilt) + settleBack * 12,
        },
        frontHandTarget: {
          x: lerp(38, 66, leanFwd) + pourSway - settleBack * 12,
          y: lerp(pelvisY - 50, pelvisY - 26, pourTilt * (1 - settleBack)) - settleBack * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.24) / 0.68),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 65. UNFOLD_CLEAN_SAJJADAH_ARCH: Bend to lay rolled mihrab prayer rug -> sweep forward unrolling flat -> rise into calm Qiyam readiness
    // ------------------------------------------------------------------------
    case "unfold_clean_sajjadah_arch": {
      const bendDown = smootherstep(clamp01((beat - 0.03) / 0.24));
      const unrollSweep = smootherstep(clamp01((beat - 0.26) / 0.34));
      const riseCalm = smootherstep(clamp01((beat - 0.62) / 0.34));
      const stoop = bendDown * (1 - riseCalm);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + stoop * 38;
      pose = {
        pelvis: { x: lerp(-10, 6, stoop) + unrollSweep * 5 * (1 - riseCalm), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.30, stoop) + breath * 0.012,
        upperSpineAngle: lerp(0.08, 0.42, stoop) - riseCalm * 0.06 + breath * 0.015,
        headAngle: lerp(0.10, 0.38, stoop) - riseCalm * 0.20 + voice * 0.02,
        backThighAngle: lerp(-0.05, 0.26, stoop),
        backShinAngle: lerp(-0.05, -0.54, stoop),
        frontThighAngle: lerp(0.12, 0.48, stoop),
        frontShinAngle: lerp(-0.08, -0.58, stoop),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 48, stoop) * (1 - riseCalm) + 22 * riseCalm,
          y: lerp(pelvisY - 42, pelvisY + 4, stoop) * (1 - riseCalm) + (pelvisY - 52) * riseCalm,
        },
        frontHandTarget: {
          x: lerp(34, 68, unrollSweep) * (1 - riseCalm) + 28 * riseCalm,
          y: lerp(pelvisY - 46, pelvisY + 12, stoop) * (1 - riseCalm) + (pelvisY - 56) * riseCalm,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.20) / 0.62),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 66. OPEN_KNOWLEDGE_BOOK_CHEST: Stoop to cedar chest -> lift hinged brass lid -> raise illuminated book of knowledge
    // ------------------------------------------------------------------------
    case "open_knowledge_book_chest": {
      const bendChest = smootherstep(clamp01((beat - 0.03) / 0.24));
      const liftLid = smootherstep(clamp01((beat - 0.26) / 0.32));
      const raiseBook = smootherstep(clamp01((beat - 0.60) / 0.34));
      const stoop = bendChest * (1 - raiseBook * 0.85);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + stoop * 34;
      pose = {
        pelvis: { x: lerp(-10, 6, stoop), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.28, stoop) + breath * 0.012,
        upperSpineAngle: lerp(0.08, 0.40, stoop) - raiseBook * 0.12 + breath * 0.015,
        headAngle: lerp(0.10, 0.36, stoop) - raiseBook * 0.26 + voice * 0.02,
        backThighAngle: lerp(-0.05, 0.24, stoop),
        backShinAngle: lerp(-0.05, -0.52, stoop),
        frontThighAngle: lerp(0.12, 0.46, stoop),
        frontShinAngle: lerp(-0.08, -0.56, stoop),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 48, bendChest) - raiseBook * 8,
          y: lerp(pelvisY - 44, pelvisY + 2, stoop) - raiseBook * 48,
        },
        frontHandTarget: {
          x: lerp(38, 66, liftLid) - raiseBook * 14,
          y: lerp(pelvisY - 48, pelvisY - 18, liftLid) - raiseBook * 36,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.22) / 0.72),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 67. TEND_POMEGRANATE_ORCHARD_BRANCH: Step closer to fruit trellis -> gently lift & tie flowering pomegranate bough -> admire barakah
    // ------------------------------------------------------------------------
    case "tend_pomegranate_orchard_branch": {
      const reachIn = smootherstep(clamp01((beat - 0.04) / 0.28));
      const tieBough = smootherstep(clamp01((beat - 0.32) / 0.34));
      const admireOut = smootherstep(clamp01((beat - 0.70) / 0.28));
      const sway = Math.sin(t * 2.4) * 3.0 * reachIn * (1 - admireOut);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + reachIn * 6 - admireOut * 4;
      pose = {
        pelvis: { x: lerp(-8, 10, reachIn) - admireOut * 6, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.14, reachIn) - admireOut * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.20, reachIn) - admireOut * 0.14 + breath * 0.015,
        headAngle: lerp(0.04, -0.14, reachIn) - admireOut * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.08, reachIn),
        backShinAngle: lerp(-0.05, -0.16, reachIn),
        frontThighAngle: lerp(0.10, 0.24, reachIn),
        frontShinAngle: lerp(-0.07, -0.22, reachIn),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 52, reachIn) - admireOut * 16 + sway * 0.5,
          y: lerp(pelvisY - 46, pelvisY - 64, tieBough) + admireOut * 16,
        },
        frontHandTarget: {
          x: lerp(34, 68, reachIn) - admireOut * 18 + sway,
          y: lerp(pelvisY - 52, pelvisY - 68, tieBough) + admireOut * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.16) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 68. SWEEP_FALLEN_LEAVES_PATH: Grip woven palm-frond sweeper -> rhythmic two-handed clearing strokes -> reveal gleaming clean pathway
    // ------------------------------------------------------------------------
    case "sweep_fallen_leaves_path": {
      const engage = smootherstep(clamp01((beat - 0.03) / 0.20));
      const finish = smootherstep(clamp01((beat - 0.76) / 0.22));
      const active = engage * (1 - finish);
      const sweepPhase = clamp01((beat - 0.14) / 0.66);
      const sweepEnv = Math.sin(sweepPhase * Math.PI);
      const sweepStroke = Math.sin(sweepPhase * Math.PI * 3.0) * sweepEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 16;
      pose = {
        pelvis: { x: lerp(-8, 6, active) + sweepStroke * 6.5, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.22, active) + sweepStroke * 0.045 + breath * 0.012,
        upperSpineAngle: lerp(0.08, 0.32, active) + sweepStroke * 0.06 - finish * 0.06 + breath * 0.015,
        headAngle: lerp(0.10, 0.30, active) - finish * 0.20 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.14, active) - sweepStroke * 0.05,
        backShinAngle: lerp(-0.05, -0.28, active),
        frontThighAngle: lerp(0.12, 0.30, active) + sweepStroke * 0.06,
        frontShinAngle: lerp(-0.08, -0.32, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 42, active) + sweepStroke * 11,
          y: lerp(pelvisY - 44, pelvisY - 34, active) + sweepStroke * sweepStroke * 4,
        },
        frontHandTarget: {
          x: lerp(38, 58, active) + sweepStroke * 18,
          y: lerp(pelvisY - 36, pelvisY - 12, active) + sweepStroke * sweepStroke * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.14) / 0.76),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 69. SPREAD_COURTYARD_MAT: Bow gently -> unroll emerald saff prayer mat smoothly -> smooth edges -> rise in alignment
    // ------------------------------------------------------------------------
    case "spread_courtyard_mat": {
      const crouch01 = smootherstep(clamp01((beat - 0.02) / 0.24));
      const unroll01 = smootherstep(clamp01((beat - 0.22) / 0.40));
      const rise01 = smootherstep(clamp01((beat - 0.66) / 0.32));
      const dip = crouch01 * (1 - rise01 * 0.94);
      const smoothSweep = Math.sin(clamp01((beat - 0.30) / 0.36) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + dip * 32.0 + breath * 1.1;
      pose = {
        pelvis: { x: lerp(-6, 12, unroll01) - rise01 * 10, y: pelvisY },
        lowerSpineAngle: lerp(0.08, 0.34, dip) + breath * 0.012,
        upperSpineAngle: lerp(0.12, 0.46, dip) + breath * 0.016,
        headAngle: lerp(0.16, 0.40, dip) - rise01 * 0.18 + Math.sin(t * 1.5) * 0.02,
        backThighAngle: -0.06 + dip * 0.18,
        backShinAngle: -0.06 - dip * 0.24,
        frontThighAngle: 0.14 + dip * 0.24,
        frontShinAngle: -0.10 - dip * 0.28,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(36, 72, unroll01) - rise01 * 28 + smoothSweep * 10,
          y: pelvisY - lerp(62, 18, dip) + rise01 * 2,
        },
        frontHandTarget: {
          x: lerp(42, 86, unroll01) - rise01 * 30 + smoothSweep * 14,
          y: pelvisY - lerp(60, 12, dip) + rise01 * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: unroll01,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 70. LIFT_ORPHAN_GIFT_BUNDLE: Gather linen provisions bundle -> lift smoothly to chest -> extend forward in mercy
    // ------------------------------------------------------------------------
    case "lift_orphan_gift_bundle": {
      const gather01 = smootherstep(clamp01((beat - 0.02) / 0.26));
      const lift01 = smootherstep(clamp01((beat - 0.26) / 0.34));
      const offer01 = smootherstep(clamp01((beat - 0.58) / 0.38));
      const bendDip = Math.sin(clamp01(beat / 0.48) * Math.PI) * 20.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + bendDip + breath * 1.1;
      pose = {
        pelvis: { x: lerp(-8, 12, offer01), y: pelvisY },
        lowerSpineAngle: lerp(0.18, 0.26, gather01) * (1 - lift01 * 0.65) + offer01 * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.24, 0.34, gather01) * (1 - lift01 * 0.72) + offer01 * 0.12 + breath * 0.015,
        headAngle: lerp(0.28, 0.34, gather01) * (1 - lift01 * 0.75) + offer01 * 0.04 + Math.sin(t * 1.6) * 0.02,
        backThighAngle: -0.05 + bendDip * 0.006,
        backShinAngle: -0.06 - bendDip * 0.008,
        frontThighAngle: 0.14 + bendDip * 0.008,
        frontShinAngle: -0.10 - bendDip * 0.010,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(42, 54, gather01) + offer01 * 28,
          y: pelvisY - lerp(34, 68, lift01) - offer01 * 8 + bendDip * 0.5,
        },
        frontHandTarget: {
          x: lerp(50, 62, gather01) + offer01 * 32,
          y: pelvisY - lerp(30, 64, lift01) - offer01 * 10 + bendDip * 0.45,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: lift01 * 0.5 + offer01 * 0.5,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 71. HANG_CRESCENT_OIL_LAMP: Hoist gleaming crescent lamp cleanly forward-up -> hook onto sanctuary chain -> step back in warm glow
    // ------------------------------------------------------------------------
    case "hang_crescent_oil_lamp": {
      const hoist01 = smootherstep(clamp01((beat - 0.02) / 0.34));
      const hook01 = smootherstep(clamp01((beat - 0.34) / 0.24));
      const stepBack01 = smootherstep(clamp01((beat - 0.58) / 0.38));
      const reachStretch = Math.sin(clamp01((beat - 0.10) / 0.54) * Math.PI) * 6.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) - reachStretch + breath * 1.1;
      pose = {
        pelvis: { x: lerp(-4, 14, hoist01) - stepBack01 * 18, y: pelvisY },
        lowerSpineAngle: lerp(0.06, -0.04, hoist01) + stepBack01 * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.10, -0.06, hoist01) + stepBack01 * 0.08 + breath * 0.015,
        headAngle: lerp(0.08, -0.20, hoist01) + stepBack01 * 0.08 + Math.sin(t * 1.4) * 0.02,
        backThighAngle: -0.06 - stepBack01 * 0.05,
        backShinAngle: -0.06,
        frontThighAngle: 0.14 + hoist01 * 0.06 - stepBack01 * 0.06,
        frontShinAngle: -0.10,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(38, 66, hoist01) - stepBack01 * 24,
          y: pelvisY - lerp(56, 86, hoist01) + stepBack01 * 24,
        },
        frontHandTarget: {
          x: lerp(52, 88, hoist01) - stepBack01 * 32,
          y: pelvisY - lerp(62, 108, hoist01) - hook01 * 4 + stepBack01 * 36,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: hook01 * 0.55 + stepBack01 * 0.45,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 72. INSCRIBE_STONE_AYAH: Brace carved limestone tablet -> trace flowing calligraphy strokes -> step back as golden sheen illuminates
    // ------------------------------------------------------------------------
    case "inscribe_stone_ayah": {
      const brace01 = smootherstep(clamp01((beat - 0.02) / 0.20));
      const carveU = clamp01((beat - 0.20) / 0.52);
      const admire01 = smootherstep(clamp01((beat - 0.72) / 0.26));
      const strokeOsc = Math.sin(carveU * Math.PI * 3.0) * Math.sin(carveU * Math.PI);
      const strokeSweep = Math.sin(carveU * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + brace01 * (1 - admire01 * 0.85) * 9.0 + breath * 1.1;
      pose = {
        pelvis: { x: lerp(-6, 10, brace01) - admire01 * 12, y: pelvisY },
        lowerSpineAngle: lerp(0.08, 0.19, brace01) - admire01 * 0.14 + breath * 0.012,
        upperSpineAngle: lerp(0.14, 0.28, brace01) - admire01 * 0.20 + breath * 0.015,
        headAngle: lerp(0.16, 0.26, brace01) - admire01 * 0.24 + strokeOsc * 0.03,
        backThighAngle: -0.05,
        backShinAngle: -0.06,
        frontThighAngle: 0.15,
        frontShinAngle: -0.10,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(42, 66, brace01) - admire01 * 22,
          y: pelvisY - lerp(58, 72, brace01) + admire01 * 14,
        },
        frontHandTarget: {
          x: lerp(46, 78, brace01) + strokeOsc * 11 - admire01 * 26,
          y: pelvisY - lerp(62, 82, brace01) + strokeSweep * 10 + admire01 * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: carveU * 0.72 + admire01 * 0.28,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 73. SHELTER_SAPLING_WIND: Lean against breeze -> crouch & set windbreak stones around olive sapling -> cup hand warmly as leaves calm
    // ------------------------------------------------------------------------
    case "shelter_sapling_wind": {
      const crouch01 = smootherstep(clamp01((beat - 0.02) / 0.28));
      const setStone01 = smootherstep(clamp01((beat - 0.28) / 0.36));
      const calmRise01 = smootherstep(clamp01((beat - 0.64) / 0.34));
      const dip = crouch01 * (1 - calmRise01 * 0.88);
      const stoneWave = Math.sin(clamp01((beat - 0.28) / 0.36) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 6) + dip * 30.0 + breath * 1.1;
      pose = {
        pelvis: { x: lerp(-10, 10, setStone01) - calmRise01 * 6, y: pelvisY },
        lowerSpineAngle: lerp(0.14, 0.32, dip) + breath * 0.012,
        upperSpineAngle: lerp(0.20, 0.42, dip) + breath * 0.016,
        headAngle: lerp(0.20, 0.36, dip) - calmRise01 * 0.22 + Math.sin(t * 1.7) * 0.02,
        backThighAngle: -0.06 + dip * 0.16,
        backShinAngle: -0.06 - dip * 0.22,
        frontThighAngle: 0.15 + dip * 0.22,
        frontShinAngle: -0.10 - dip * 0.26,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(42, 70, setStone01) - calmRise01 * 20,
          y: pelvisY - lerp(54, 18, dip) + stoneWave * 8,
        },
        frontHandTarget: {
          x: lerp(48, 84, setStone01) - calmRise01 * 22 + stoneWave * 9,
          y: pelvisY - lerp(58, 22, dip) - stoneWave * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: setStone01 * 0.6 + calmRise01 * 0.4,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 74. WALK_FAJR_MOSQUE_PATH: Zero-slip 2-bone IK serene Fajr stride holding a glowing brass dawn lantern toward the mosque
    // ------------------------------------------------------------------------
    case "walk_fajr_mosque_path": {
      const tau =
        walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("walk_fajr_mosque_path");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau });
      const dawnLift01 = smootherstep(clamp01((beat - 0.06) / 0.46));
      const strideSway = Math.sin(tau * Math.PI - 0.45);
      const backUpper = -wk.armWave * 0.36 + 0.06;
      const backForearm = Math.max(backUpper + 0.20, -wk.forearmLagWave * 0.32 + 0.40);

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.04 + breath * 0.012 + wk.spineFollow * 0.42,
        upperSpineAngle: 0.08 + breath * 0.015 + wk.spineFollow,
        headAngle: lerp(0.06, -0.08, dawnLift01) + voicePulse * 0.02 - wk.spineFollow * 0.48,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: backUpper,
        backForearmAngle: backForearm,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(54, 78, dawnLift01) + strideSway * 4.2,
          y: wk.pelvisY - lerp(72, 92, dawnLift01) + Math.cos(tau * Math.PI) * 2.8,
        },
        frontElbowBend: -1,
        hipStaggerX: 5,
        shoulderStaggerX: 6,
        stridePhase: wk.stridePhase,
        mushafTurn01: dawnLift01 * 0.65 + (0.5 + 0.5 * strideSway) * 0.35,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 69. DRAW_ZAMZAM_STONE_WELL: Brace by stone wellhead -> rhythmic hand-over-hand rope pulls -> raise shimmering brass bucket
    // ------------------------------------------------------------------------
    case "draw_zamzam_stone_well": {
      const engage = smootherstep(clamp01((beat - 0.04) / 0.18));
      const settle = smootherstep(clamp01((beat - 0.78) / 0.20));
      const active = engage * (1 - settle);
      const pullPhase = clamp01((beat - 0.14) / 0.68);
      const pullEnv = Math.sin(pullPhase * Math.PI);
      const pullWave = Math.sin(pullPhase * Math.PI * 3.0) * pullEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 14 - pullWave * 3.5;
      pose = {
        pelvis: { x: lerp(-6, -12, active) - pullWave * 6.0, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.16, active) - pullWave * 0.065 + breath * 0.012,
        upperSpineAngle: lerp(0.08, 0.20, active) - pullWave * 0.08 + breath * 0.015,
        headAngle: lerp(0.06, 0.18, active) - settle * 0.10 + voice * 0.02,
        backThighAngle: lerp(-0.08, -0.18, active) - pullWave * 0.04,
        backShinAngle: lerp(-0.06, -0.16, active),
        frontThighAngle: lerp(0.10, 0.28, active) + pullWave * 0.04,
        frontShinAngle: lerp(-0.08, -0.28, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, active) + pullWave * 9,
          y: lerp(pelvisY - 46, pelvisY - 56, active) - pullWave * 11,
        },
        frontHandTarget: {
          x: lerp(38, 64, active) - pullWave * 11,
          y: lerp(pelvisY - 40, pelvisY - 42, active) + pullWave * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 70. HANG_MOSQUE_ARCH_QANDIL: Lift brass mosque qandil -> reach forward-upward to arch hook -> warm sanctuary light bloom
    // ------------------------------------------------------------------------
    case "hang_mosque_arch_qandil": {
      const lift = smootherstep(clamp01((beat - 0.06) / 0.34));
      const hook = smootherstep(clamp01((beat - 0.42) / 0.24));
      const stepBack = smootherstep(clamp01((beat - 0.70) / 0.26));
      const reachPeak = lift * (1 - stepBack * 0.72);
      const sway = Math.sin(beat * Math.PI * 2.0) * Math.sin(beat * Math.PI) * 3.0;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) - reachPeak * 6.5 + stepBack * 4;
      pose = {
        pelvis: { x: lerp(-8, 8, lift) - stepBack * 12, y: pelvisY },
        lowerSpineAngle: lerp(0.04, -0.06, reachPeak) + stepBack * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.06, -0.10, reachPeak) + stepBack * 0.08 + breath * 0.015,
        headAngle: lerp(0.04, -0.22, reachPeak) + stepBack * 0.12 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, reachPeak),
        backShinAngle: lerp(-0.06, -0.14, reachPeak),
        frontThighAngle: lerp(0.08, 0.18, reachPeak),
        frontShinAngle: lerp(-0.06, -0.14, reachPeak),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 52, reachPeak) + sway * 0.5,
          y: lerp(pelvisY - 40, pelvisY - 72, reachPeak) + hook * 4,
        },
        frontHandTarget: {
          x: lerp(38, 66, reachPeak) + sway,
          y: lerp(pelvisY - 44, pelvisY - 78, reachPeak) + hook * 3,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 71. INSCRIBE_PARCHMENT_KITAB: Lean over walnut calligraphy desk -> sweep reed qalam strokes -> illuminated golden lines
    // ------------------------------------------------------------------------
    case "inscribe_parchment_kitab": {
      const leanIn = smootherstep(clamp01((beat - 0.04) / 0.22));
      const admire = smootherstep(clamp01((beat - 0.78) / 0.20));
      const active = leanIn * (1 - admire * 0.75);
      const writePhase = clamp01((beat - 0.16) / 0.64);
      const writeEnv = Math.sin(writePhase * Math.PI);
      const quillX = Math.sin(writePhase * Math.PI * 4.0) * writeEnv * 9.5;
      const quillY = Math.cos(writePhase * Math.PI * 2.0) * writeEnv * 4.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 18;
      pose = {
        pelvis: { x: lerp(-6, 4, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.22, active) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.30, active) + breath * 0.015,
        headAngle: lerp(0.08, 0.34, active) - admire * 0.18 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.14, active),
        backShinAngle: lerp(-0.04, -0.26, active),
        frontThighAngle: lerp(0.10, 0.28, active),
        frontShinAngle: lerp(-0.06, -0.32, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 44, active),
          y: lerp(pelvisY - 40, pelvisY - 30, active),
        },
        frontHandTarget: {
          x: lerp(38, 58, active) + quillX,
          y: lerp(pelvisY - 42, pelvisY - 34, active) + quillY,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.14) / 0.76),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 72. DISTRIBUTE_GRAIN_SADAQAH: Scoop golden wheat with wooden sa' measure -> pour generous charity stream into bowl
    // ------------------------------------------------------------------------
    case "distribute_grain_sadaqah": {
      const scoop = smootherstep(clamp01((beat - 0.04) / 0.26));
      const pour = smootherstep(clamp01((beat - 0.34) / 0.34));
      const rise = smootherstep(clamp01((beat - 0.74) / 0.24));
      const dip = scoop * (1 - pour * 0.68) * (1 - rise);
      const extend = pour * (1 - rise * 0.55);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + dip * 24 + extend * 8;
      pose = {
        pelvis: { x: lerp(-8, 8, extend) + dip * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.26, dip) + extend * 0.14 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.34, dip) + extend * 0.18 + breath * 0.015,
        headAngle: lerp(0.08, 0.32, dip) + extend * 0.14 - rise * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.22, dip) + extend * 0.08,
        backShinAngle: lerp(-0.04, -0.34, dip) - extend * 0.12,
        frontThighAngle: lerp(0.10, 0.34, dip) + extend * 0.16,
        frontShinAngle: lerp(-0.06, -0.40, dip) - extend * 0.16,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 52, extend) + dip * 10,
          y: lerp(pelvisY - 42, pelvisY - 36, extend) + dip * 16,
        },
        frontHandTarget: {
          x: lerp(38, 66, extend) + dip * 12,
          y: lerp(pelvisY - 44, pelvisY - 46, extend) + dip * 20,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.14) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 73. SECURE_CARAVAN_TENT_PEG: Kneel steadfastly -> drive cedar tent peg with rhythmic wooden mallet (Tawakkul) -> rise calm
    // ------------------------------------------------------------------------
    case "secure_caravan_tent_peg": {
      const crouchIn = smootherstep(clamp01((beat - 0.04) / 0.22));
      const riseOut = smootherstep(clamp01((beat - 0.76) / 0.22));
      const down = crouchIn * (1 - riseOut);
      const strikePhase = clamp01((beat - 0.22) / 0.54);
      const strikeEnv = Math.sin(strikePhase * Math.PI);
      const malletWave = Math.sin(strikePhase * Math.PI * 3.0) * strikeEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + down * 34;
      pose = {
        pelvis: { x: lerp(-6, 4, down) + malletWave * 3.0, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.28, down) - malletWave * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.36, down) - malletWave * 0.06 + breath * 0.015,
        headAngle: lerp(0.08, 0.36, down) - riseOut * 0.18 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.38, down),
        backShinAngle: lerp(-0.04, -0.58, down),
        frontThighAngle: lerp(0.10, 0.52, down),
        frontShinAngle: lerp(-0.08, -0.64, down),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, down),
          y: lerp(pelvisY - 40, pelvisY + 14, down),
        },
        frontHandTarget: {
          x: lerp(38, 56, down) + malletWave * 7,
          y: lerp(pelvisY - 42, pelvisY - 10, down) - malletWave * 20,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.18) / 0.72),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 74. SHIELD_FLAME_LANTERN_WIND: Brace against rushing dusk gusts -> cup protective hand around courtyard lantern flame
    // ------------------------------------------------------------------------
    case "shield_flame_lantern_wind": {
      const brace = smootherstep(clamp01((beat - 0.04) / 0.22));
      const calm = smootherstep(clamp01((beat - 0.76) / 0.22));
      const hold = brace * (1 - calm * 0.55);
      const gustPhase = clamp01((beat - 0.14) / 0.68);
      const gustEnv = Math.sin(gustPhase * Math.PI);
      const gustSway = Math.sin(gustPhase * Math.PI * 2.5) * gustEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + hold * 12;
      pose = {
        pelvis: { x: lerp(-6, 8, hold) - gustSway * 4.0, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.20, hold) - gustSway * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.28, hold) - gustSway * 0.05 + breath * 0.015,
        headAngle: lerp(0.06, 0.22, hold) - calm * 0.12 + voice * 0.02,
        backThighAngle: lerp(-0.08, -0.18, hold),
        backShinAngle: lerp(-0.06, -0.16, hold),
        frontThighAngle: lerp(0.10, 0.28, hold),
        frontShinAngle: lerp(-0.06, -0.24, hold),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, hold),
          y: lerp(pelvisY - 40, pelvisY - 36, hold),
        },
        frontHandTarget: {
          x: lerp(40, 66, hold) - gustSway * 4,
          y: lerp(pelvisY - 44, pelvisY - 48, hold) + gustSway * 3,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 75. FOLD_SAJJADAH_AFTER_SALAH: Crouch gently by prayer mat -> fold woven sajjadah -> rise cradling it in calm shukr
    // ------------------------------------------------------------------------
    case "fold_sajjadah_after_salah": {
      const crouch = smootherstep(clamp01((beat - 0.04) / 0.24));
      const foldSweep = clamp01((beat - 0.22) / 0.36);
      const foldEnv = Math.sin(foldSweep * Math.PI);
      const foldWave = Math.sin(foldSweep * Math.PI * 2.0) * foldEnv;
      const liftUp = smootherstep(clamp01((beat - 0.56) / 0.34));
      const lowAmt = crouch * (1 - liftUp * 0.88);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 30 - liftUp * 2;
      pose = {
        pelvis: { x: lerp(-8, 6, lowAmt) - liftUp * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.30, lowAmt) - liftUp * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.38, lowAmt) - liftUp * 0.06 + breath * 0.015,
        headAngle: lerp(0.06, 0.36, lowAmt) - liftUp * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.26, lowAmt),
        backShinAngle: lerp(-0.04, -0.44, lowAmt),
        frontThighAngle: lerp(0.10, 0.38, lowAmt),
        frontShinAngle: lerp(-0.06, -0.50, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, lowAmt) + liftUp * 6 - foldWave * 8,
          y: lerp(pelvisY - 40, pelvisY - 12, lowAmt) - liftUp * 8,
        },
        frontHandTarget: {
          x: lerp(38, 64, lowAmt) + liftUp * 6 + foldWave * 10,
          y: lerp(pelvisY - 42, pelvisY - 10, lowAmt) - liftUp * 10,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 76. POUR_INCENSE_BAKHOOR_CENSER: Steady brass mabkhara censer -> place oud wood chip -> lift as golden aroma rises
    // ------------------------------------------------------------------------
    case "pour_incense_bakhoor_censer": {
      const poise = smootherstep(clamp01((beat - 0.04) / 0.22));
      const dropPhase = clamp01((beat - 0.20) / 0.42);
      const dropBell = Math.sin(dropPhase * Math.PI);
      const rise = smootherstep(clamp01((beat - 0.62) / 0.30));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + poise * 10 - rise * 12;
      pose = {
        pelvis: { x: lerp(-6, 6, poise) - rise * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.14, poise) - rise * 0.12 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.18, poise) - rise * 0.16 + breath * 0.015,
        headAngle: lerp(0.06, 0.20, poise) - rise * 0.26 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, poise),
        backShinAngle: lerp(-0.06, -0.12, poise),
        frontThighAngle: lerp(0.08, 0.20, poise),
        frontShinAngle: lerp(-0.06, -0.16, poise),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, poise) + rise * 6,
          y: lerp(pelvisY - 38, pelvisY - 46, poise) - rise * 14,
        },
        frontHandTarget: {
          x: lerp(38, 60, poise) - dropBell * 10 + rise * 6,
          y: lerp(pelvisY - 42, pelvisY - 60, poise) + dropBell * 10 - rise * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 77. CARVE_ARCH_MUQARNAS_STONE: Steady artisan stance -> rhythmic chisel & wooden mallet strikes -> admire carved arch
    // ------------------------------------------------------------------------
    case "carve_arch_muqarnas_stone": {
      const engage = smootherstep(clamp01((beat - 0.04) / 0.20));
      const settle = smootherstep(clamp01((beat - 0.78) / 0.20));
      const active = engage * (1 - settle * 0.75);
      const tapPhase = clamp01((beat - 0.16) / 0.62);
      const tapEnv = Math.sin(tapPhase * Math.PI);
      const tapStrike = Math.sin(tapPhase * Math.PI * 3.0) * tapEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 14;
      pose = {
        pelvis: { x: lerp(-8, 4, active) + tapStrike * 3.5, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.18, active) + tapStrike * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.24, active) + tapStrike * 0.055 + breath * 0.015,
        headAngle: lerp(0.06, 0.24, active) - settle * 0.14 + voice * 0.02,
        backThighAngle: lerp(-0.08, -0.18, active),
        backShinAngle: lerp(-0.06, -0.14, active),
        frontThighAngle: lerp(0.10, 0.28, active),
        frontShinAngle: lerp(-0.06, -0.26, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 52, active),
          y: lerp(pelvisY - 40, pelvisY - 38, active),
        },
        frontHandTarget: {
          x: lerp(38, 60, active) + tapStrike * 10,
          y: lerp(pelvisY - 44, pelvisY - 52, active) - tapStrike * 11,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.82),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 78. ARRANGE_LANTERNS_RAMADAN_STEPS: Lean toward tiered marble steps -> ignite three fanous lanterns in ascending arc
    // ------------------------------------------------------------------------
    case "arrange_lanterns_ramadan_steps": {
      const lean = smootherstep(clamp01((beat - 0.04) / 0.22));
      const sweep = smootherstep(clamp01((beat - 0.20) / 0.56));
      const admire = smootherstep(clamp01((beat - 0.78) / 0.20));
      const bendLow = lean * (1 - sweep * 0.65) * (1 - admire * 0.75);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + bendLow * 26 + sweep * 6 * (1 - admire);
      pose = {
        pelvis: { x: lerp(-10, 8, sweep) - admire * 8, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.28, bendLow) + sweep * 0.08 * (1 - admire) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.34, bendLow) + sweep * 0.10 * (1 - admire) + breath * 0.015,
        headAngle: lerp(0.08, 0.32, bendLow) - admire * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.18, bendLow),
        backShinAngle: lerp(-0.04, -0.34, bendLow),
        frontThighAngle: lerp(0.10, 0.34, bendLow) + sweep * 0.10 * (1 - admire),
        frontShinAngle: lerp(-0.06, -0.40, bendLow) - sweep * 0.10 * (1 - admire),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 44, lean) + sweep * 10 * (1 - admire),
          y: lerp(pelvisY - 38, pelvisY - 24, bendLow) - sweep * 22 * (1 - admire),
        },
        frontHandTarget: {
          x: lerp(38, 62, lean) + sweep * 12 * (1 - admire),
          y: lerp(pelvisY - 40, pelvisY - 18, bendLow) - sweep * 38 * (1 - admire),
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 79. UNTIE_TRAVEL_SCROLL_COVENANT: Hold bound parchment -> smoothly unroll twin wooden rollers outward -> contemplate
    // ------------------------------------------------------------------------
    case "untie_travel_scroll_covenant": {
      const hold = smootherstep(clamp01((beat - 0.04) / 0.22));
      const open = smootherstep(clamp01((beat - 0.24) / 0.44));
      const reflect = smootherstep(clamp01((beat - 0.74) / 0.24));
      const openSway = Math.sin(clamp01((beat - 0.20) / 0.65) * Math.PI) * 5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + hold * 8 - reflect * 6;
      pose = {
        pelvis: { x: lerp(-6, 6, open) - reflect * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.12, hold) - reflect * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.16, hold) - reflect * 0.10 + breath * 0.015,
        headAngle: lerp(0.06, 0.24, hold) - reflect * 0.20 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, open),
        backShinAngle: lerp(-0.04, -0.12, open),
        frontThighAngle: lerp(0.08, 0.18, open),
        frontShinAngle: lerp(-0.06, -0.14, open),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 36, hold) - open * 6 + reflect * 4,
          y: lerp(pelvisY - 40, pelvisY - 50, open) - openSway * 0.5,
        },
        frontHandTarget: {
          x: lerp(38, 66, open) + openSway,
          y: lerp(pelvisY - 42, pelvisY - 54, open) - openSway * 0.4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 80. RINSE_HANDS_MARBLE_FOUNTAIN: Lean over octagonal marble basin -> scoop cool clear water twice -> lift luminous palms
    // ------------------------------------------------------------------------
    case "rinse_hands_marble_fountain": {
      const lean = smootherstep(clamp01((beat - 0.04) / 0.22));
      const rise = smootherstep(clamp01((beat - 0.76) / 0.22));
      const active = lean * (1 - rise * 0.82);
      const rinsePhase = clamp01((beat - 0.16) / 0.60);
      const rinseEnv = Math.sin(rinsePhase * Math.PI);
      const scoopWave = Math.sin(rinsePhase * Math.PI * 2.5) * rinseEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 18;
      pose = {
        pelvis: { x: lerp(-6, 6, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.22, active) - scoopWave * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.30, active) - scoopWave * 0.055 + breath * 0.015,
        headAngle: lerp(0.06, 0.30, active) - rise * 0.22 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.14, active),
        backShinAngle: lerp(-0.04, -0.24, active),
        frontThighAngle: lerp(0.10, 0.28, active),
        frontShinAngle: lerp(-0.06, -0.32, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 52, active) + scoopWave * 5,
          y: lerp(pelvisY - 38, pelvisY - 26, active) - scoopWave * 10 - rise * 14,
        },
        frontHandTarget: {
          x: lerp(38, 64, active) + scoopWave * 6,
          y: lerp(pelvisY - 40, pelvisY - 24, active) - scoopWave * 11 - rise * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 75. TRIM_COURTYARD_WICK_SCISSORS: Reach gently to courtyard brass lamp -> snip darkened wick -> flame blooms bright
    // ------------------------------------------------------------------------
    case "trim_courtyard_wick_scissors": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.24));
      const settle = smootherstep(clamp01((beat - 0.76) / 0.22));
      const active = lean * (1 - settle * 0.65);
      const snipPhase = clamp01((beat - 0.26) / 0.44);
      const snipWave = Math.sin(snipPhase * Math.PI * 2.0) * Math.sin(snipPhase * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 9;
      pose = {
        pelvis: { x: lerp(-6, 8, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, active) + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.22, active) + breath * 0.014,
        headAngle: lerp(0.06, 0.18, active) - settle * 0.10 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, active),
        backShinAngle: lerp(-0.05, -0.14, active),
        frontThighAngle: lerp(0.08, 0.20, active),
        frontShinAngle: lerp(-0.05, -0.18, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, active),
          y: lerp(pelvisY - 38, pelvisY - 46, active),
        },
        frontHandTarget: {
          x: lerp(38, 62, active) + snipWave * 5.5,
          y: lerp(pelvisY - 42, pelvisY - 56, active) - snipWave * 4.0,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.14) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 76. POUR_HONEY_HEALING_JAR: Tilt glazed honey vessel -> pour shimmering golden ribbon into bowl -> warm shifa aura
    // ------------------------------------------------------------------------
    case "pour_honey_healing_jar": {
      const lift = smootherstep(clamp01((beat - 0.05) / 0.24));
      const pour = smootherstep(clamp01((beat - 0.24) / 0.44));
      const finish = smootherstep(clamp01((beat - 0.74) / 0.24));
      const hold = lift * (1 - finish * 0.52);
      const pourWave = Math.sin(clamp01((beat - 0.22) / 0.52) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + hold * 10;
      pose = {
        pelvis: { x: lerp(-5, 7, hold), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.14, hold) + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.20, hold) + breath * 0.015,
        headAngle: lerp(0.05, 0.20, hold) - finish * 0.10 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, hold),
        backShinAngle: lerp(-0.05, -0.12, hold),
        frontThighAngle: lerp(0.08, 0.20, hold),
        frontShinAngle: lerp(-0.05, -0.16, hold),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, hold),
          y: lerp(pelvisY - 36, pelvisY - 32, hold),
        },
        frontHandTarget: {
          x: lerp(38, 60, hold) + pour * 4.5,
          y: lerp(pelvisY - 42, pelvisY - 58, hold) - pourWave * 6.5,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 77. ROLL_CARAVAN_PRAYER_SCROLL: Smoothly roll gilded parchment scroll -> tie silk ribbon -> secure in cedar travel case
    // ------------------------------------------------------------------------
    case "roll_caravan_prayer_scroll": {
      const open = smootherstep(clamp01((beat - 0.04) / 0.24));
      const rollP = clamp01((beat - 0.22) / 0.54);
      const rollEnv = Math.sin(rollP * Math.PI);
      const rollOsc = Math.sin(rollP * Math.PI * 3.0) * rollEnv;
      const tuck = smootherstep(clamp01((beat - 0.76) / 0.22));
      const active = open * (1 - tuck * 0.45);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 7;
      pose = {
        pelvis: { x: lerp(-4, 6, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.12, active) + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.17, active) + breath * 0.015,
        headAngle: lerp(0.06, 0.22, active) - tuck * 0.12 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.12, active),
        backShinAngle: lerp(-0.05, -0.11, active),
        frontThighAngle: lerp(0.08, 0.16, active),
        frontShinAngle: lerp(-0.05, -0.14, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, active) - rollOsc * 4.5,
          y: lerp(pelvisY - 40, pelvisY - 44, active) + rollOsc * 3.5,
        },
        frontHandTarget: {
          x: lerp(42, 62, active) + rollOsc * 5.0,
          y: lerp(pelvisY - 42, pelvisY - 48, active) - rollOsc * 3.5,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 78. BRACE_MOUNTAIN_STAFF_WIND: Plant olivewood staff firmly on rocky ridge -> lean steadfastly into mountain gale
    // ------------------------------------------------------------------------
    case "brace_mountain_staff_wind": {
      const plant = smootherstep(clamp01((beat - 0.04) / 0.26));
      const calm = smootherstep(clamp01((beat - 0.74) / 0.24));
      const braceAmt = plant * (1 - calm * 0.55);
      const windWave = Math.sin(clamp01((beat - 0.12) / 0.68) * Math.PI * 2.5) * Math.sin(clamp01((beat - 0.12) / 0.68) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + braceAmt * 14;
      pose = {
        pelvis: { x: lerp(-10, 10, braceAmt) - windWave * 4.0, y: pelvisY },
        lowerSpineAngle: lerp(0.05, 0.22, braceAmt) - windWave * 0.035 + breath * 0.012,
        upperSpineAngle: lerp(0.07, 0.30, braceAmt) - windWave * 0.045 + breath * 0.015,
        headAngle: lerp(0.04, 0.16, braceAmt) - calm * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.10, -0.26, braceAmt),
        backShinAngle: lerp(-0.08, -0.22, braceAmt),
        frontThighAngle: lerp(0.12, 0.34, braceAmt),
        frontShinAngle: lerp(-0.08, -0.30, braceAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 48, braceAmt),
          y: lerp(pelvisY - 38, pelvisY - 46, braceAmt),
        },
        frontHandTarget: {
          x: lerp(42, 66, braceAmt) + windWave * 3.0,
          y: lerp(pelvisY - 46, pelvisY - 62, braceAmt),
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 79. OFFER_DATE_BOWL_GUEST: Lift chased brass platter of Madinah dates -> bow warmly in Sunnah hospitality
    // ------------------------------------------------------------------------
    case "offer_date_bowl_guest": {
      const lift = smootherstep(clamp01((beat - 0.05) / 0.28));
      const extend = smootherstep(clamp01((beat - 0.30) / 0.38));
      const holdP = lift * (1 - smootherstep(clamp01((beat - 0.80) / 0.18)) * 0.22);
      const breathGlow = Math.sin(beat * Math.PI * 2.0) * 2.2;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + extend * 6;
      pose = {
        pelvis: { x: lerp(-6, 10, extend), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.14, extend) + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.19, extend) + breath * 0.014,
        headAngle: lerp(0.04, 0.14, extend) + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, extend),
        backShinAngle: lerp(-0.05, -0.12, extend),
        frontThighAngle: lerp(0.08, 0.18, extend),
        frontShinAngle: lerp(-0.05, -0.15, extend),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 52, holdP),
          y: lerp(pelvisY - 36, pelvisY - 46, holdP) + breathGlow * 0.6,
        },
        frontHandTarget: {
          x: lerp(38, 68, holdP),
          y: lerp(pelvisY - 38, pelvisY - 48, holdP) + breathGlow,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.82),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 80. MARK_QIBLA_STONE_SUNDIAL: Kneel beside courtyard limestone sundial -> align brass gnomon -> golden Qibla meridian glows
    // ------------------------------------------------------------------------
    case "mark_qibla_stone_sundial": {
      const kneel = smootherstep(clamp01((beat - 0.04) / 0.28));
      const alignP = clamp01((beat - 0.28) / 0.44);
      const alignWave = Math.sin(alignP * Math.PI * 2.0) * Math.sin(alignP * Math.PI);
      const rise = smootherstep(clamp01((beat - 0.74) / 0.24));
      const lowAmt = kneel * (1 - rise * 0.76);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 28;
      pose = {
        pelvis: { x: lerp(-6, 8, lowAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.28, lowAmt) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.36, lowAmt) + breath * 0.014,
        headAngle: lerp(0.05, 0.28, lowAmt) - rise * 0.18 + voice * 0.02,
        backThighAngle: lerp(-0.08, -0.36, lowAmt),
        backShinAngle: lerp(-0.06, -0.52, lowAmt),
        frontThighAngle: lerp(0.10, 0.44, lowAmt),
        frontShinAngle: lerp(-0.06, -0.44, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, lowAmt),
          y: lerp(pelvisY - 36, pelvisY - 10, lowAmt),
        },
        frontHandTarget: {
          x: lerp(38, 66, lowAmt) + alignWave * 6.5,
          y: lerp(pelvisY - 38, pelvisY - 8, lowAmt) - alignWave * 4.5,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 75. FOLD_TRAVEL_PRAYER_RUG: Kneel smoothly to fold mihrab prayer rug, then rise cradling it reverently
    // ------------------------------------------------------------------------
    case "fold_travel_prayer_rug": {
      const crouchDown01 = smootherstep(clamp01(beat / 0.30));
      const foldSweep01 = smootherstep(clamp01((beat - 0.24) / 0.38));
      const riseCradle01 = smootherstep(clamp01((beat - 0.60) / 0.36));
      const depth01 = crouchDown01 * (1 - riseCradle01 * 0.88);
      const pelvisY = lerp(-(THIGH_LEN + SHIN_LEN - 4), -122, depth01) + breath * 1.1;
      const lean = lerp(0.08, 0.36, depth01) - riseCradle01 * 0.04;
      const foldArc = Math.sin(foldSweep01 * Math.PI);

      pose = {
        pelvis: { x: lerp(0, -10, depth01), y: pelvisY },
        lowerSpineAngle: lean * 0.58 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.016,
        headAngle: lerp(0.10, 0.28, depth01) - riseCradle01 * 0.14 + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: lerp(-18, -32, depth01), y: -FOOT_SOLE },
        frontAnkleTarget: { x: lerp(22, 34, depth01), y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(52, 74, depth01) - riseCradle01 * 18 + foldArc * 8,
          y: pelvisY + lerp(-62, 16, depth01) - foldArc * 14 - riseCradle01 * 12,
        },
        backHandTarget: {
          x: lerp(38, 60, depth01) - riseCradle01 * 12 - foldArc * 6,
          y: pelvisY + lerp(-56, 22, depth01) - foldArc * 10 - riseCradle01 * 10,
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: foldSweep01 * 0.55 + riseCradle01 * 0.45,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 76. FILL_CERAMIC_WATER_FLASK: Hold clay flask under courtyard water spout, fill steadily, lift in shukr
    // ------------------------------------------------------------------------
    case "fill_ceramic_water_flask": {
      const reach01 = smootherstep(clamp01(beat / 0.30));
      const fillHold01 = smootherstep(clamp01((beat - 0.28) / 0.40));
      const liftShukr01 = smootherstep(clamp01((beat - 0.68) / 0.30));
      const bend01 = reach01 * (1 - liftShukr01 * 0.78);
      const pelvisY = lerp(-(THIGH_LEN + SHIN_LEN - 4), -148, bend01) + breath * 1.1;
      const lean = lerp(0.06, 0.24, bend01) - liftShukr01 * 0.04;
      const fillSway = Math.sin(fillHold01 * Math.PI) * 5;

      pose = {
        pelvis: { x: lerp(0, -6, bend01), y: pelvisY },
        lowerSpineAngle: lean * 0.58 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.015,
        headAngle: lerp(0.08, 0.20, bend01) - liftShukr01 * 0.14 + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -24, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 26, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(46, 78, reach01) - liftShukr01 * 18 + fillSway,
          y: pelvisY - lerp(44, 10, bend01) - liftShukr01 * 48,
        },
        backHandTarget: {
          x: lerp(34, 64, reach01) - liftShukr01 * 14 + fillSway * 0.6,
          y: pelvisY - lerp(38, 6, bend01) - liftShukr01 * 42,
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: fillHold01 * 0.6 + liftShukr01 * 0.4,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 77. HANG_CALLIGRAPHY_WALL_PLAQUE: Raise octagonal wooden dhikr plaque with both hands, align on wall hook, step back
    // ------------------------------------------------------------------------
    case "hang_calligraphy_wall_plaque": {
      const liftUp01 = smootherstep(clamp01(beat / 0.36));
      const align01 = smootherstep(clamp01((beat - 0.34) / 0.34));
      const settle01 = smootherstep(clamp01((beat - 0.68) / 0.30));
      const reachPeak = liftUp01 * (1 - settle01 * 0.72);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) - reachPeak * 4 + breath * 1.1;
      const lean = lerp(0.06, -0.05, reachPeak) + settle01 * 0.04;
      const levelWiggle = Math.sin(align01 * Math.PI * 2) * 3.5 * (1 - settle01);

      pose = {
        pelvis: { x: lerp(-6, 8, reachPeak), y: pelvisY },
        lowerSpineAngle: lean * 0.6 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.016,
        headAngle: lerp(0.06, -0.18, reachPeak) + settle01 * 0.08 + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -22, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 24, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(46, 82, reachPeak) + levelWiggle,
          y: pelvisY - lerp(62, 114, reachPeak),
        },
        backHandTarget: {
          x: lerp(34, 68, reachPeak) - levelWiggle,
          y: pelvisY - lerp(58, 108, reachPeak),
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: align01 * 0.55 + settle01 * 0.45,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 78. PRUNE_COURTYARD_FIG_BRANCH: Reach toward fig trellis, trim dry twig with steady arc, admire fresh leaves
    // ------------------------------------------------------------------------
    case "prune_courtyard_fig_branch": {
      const reach01 = smootherstep(clamp01(beat / 0.30));
      const snip01 = smootherstep(clamp01((beat - 0.28) / 0.40));
      const admire01 = smootherstep(clamp01((beat - 0.68) / 0.30));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) - reach01 * 2 + breath * 1.1;
      const lean = lerp(0.05, 0.14, reach01 * (1 - admire01 * 0.72));
      const snipPulse = Math.sin(snip01 * Math.PI * 2) * 7 * (1 - admire01);

      pose = {
        pelvis: { x: lerp(-4, 6, reach01 * (1 - admire01 * 0.5)), y: pelvisY },
        lowerSpineAngle: lean * 0.6 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.015,
        headAngle: lerp(0.06, -0.08, reach01) + admire01 * 0.04 + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -24, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 26, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(48, 88, reach01) - admire01 * 26 + snipPulse,
          y: pelvisY - lerp(66, 102, reach01) + admire01 * 22 - (snipPulse * snipPulse) * 0.045,
        },
        backHandTarget: {
          x: lerp(34, 66, reach01) - admire01 * 18,
          y: pelvisY - lerp(58, 86, reach01) + admire01 * 16,
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: snip01 * 0.55 + admire01 * 0.45,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 79. CARRY_LANTERN_ACROSS_ARCH: Zero-slip 2-bone IK stride holding a glowing crescent brass lantern forward
    // ------------------------------------------------------------------------
    case "carry_lantern_across_arch": {
      const tau =
        walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("carry_lantern_across_arch");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau });
      const holdLift01 = smootherstep(clamp01((beat - 0.05) / 0.48));
      const swing = Math.sin(tau * Math.PI - 0.42);
      const backUpper = -wk.armWave * 0.34 + 0.08;
      const backForearm = Math.max(backUpper + 0.20, -wk.forearmLagWave * 0.30 + 0.42);

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.05 + breath * 0.012 + wk.spineFollow * 0.42,
        upperSpineAngle: 0.09 + breath * 0.015 + wk.spineFollow,
        headAngle: lerp(0.05, -0.07, holdLift01) + voicePulse * 0.02 - wk.spineFollow * 0.45,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: backUpper,
        backForearmAngle: backForearm,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(56, 82, holdLift01) + swing * 4.6,
          y: wk.pelvisY - lerp(74, 96, holdLift01) + Math.cos(tau * Math.PI) * 2.8,
        },
        frontElbowBend: -1,
        hipStaggerX: 5,
        shoulderStaggerX: 6,
        stridePhase: wk.stridePhase,
        mushafTurn01: holdLift01 * 0.65 + (0.5 + 0.5 * swing) * 0.35,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 80. PLACE_MUSHAF_ON_RAHLE: Reverently lift Mushaf with both hands, place & open onto carved cedar rahle
    // ------------------------------------------------------------------------
    case "place_mushaf_on_rahle": {
      const lift01 = smootherstep(clamp01(beat / 0.32));
      const set01 = smootherstep(clamp01((beat - 0.30) / 0.38));
      const openRevere01 = smootherstep(clamp01((beat - 0.66) / 0.32));
      const bow01 = lift01 * (1 - openRevere01 * 0.55);
      const pelvisY = lerp(-(THIGH_LEN + SHIN_LEN - 4), -146, set01 * (1 - openRevere01 * 0.65)) + breath * 1.1;
      const lean = lerp(0.06, 0.24, set01) - openRevere01 * 0.14;

      pose = {
        pelvis: { x: lerp(-4, 4, set01), y: pelvisY },
        lowerSpineAngle: lean * 0.6 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.016,
        headAngle: lerp(0.08, 0.22, bow01) - openRevere01 * 0.14 + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -24, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 26, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(46, 82, lift01) - openRevere01 * 20,
          y: pelvisY - lerp(74, 46, set01) - openRevere01 * 22,
        },
        backHandTarget: {
          x: lerp(34, 68, lift01) - openRevere01 * 16,
          y: pelvisY - lerp(70, 44, set01) - openRevere01 * 20,
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: set01 * 0.55 + openRevere01 * 0.45,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 81. HANG_PRAYER_BEADS_NICHE: Step toward carved wall niche -> raise misbaha gently onto cedar hook -> step back in calm dhikr
    // ------------------------------------------------------------------------
    case "hang_prayer_beads_niche": {
      const reach = smootherstep(clamp01((beat - 0.05) / 0.28));
      const settle = smootherstep(clamp01((beat - 0.68) / 0.26));
      const active = reach * (1 - settle * 0.78);
      const hangArc = Math.sin(clamp01((beat - 0.22) / 0.48) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + settle * 4 - hangArc * 4;
      pose = {
        pelvis: { x: lerp(-8, 10, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.10, active) - hangArc * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.14, active) - hangArc * 0.08 + breath * 0.015,
        headAngle: lerp(0.04, -0.14, active) - hangArc * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, active),
        backShinAngle: lerp(-0.04, -0.10, active),
        frontThighAngle: lerp(0.08, 0.20, active),
        frontShinAngle: lerp(-0.06, -0.14, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 42, active) + hangArc * 4,
          y: lerp(pelvisY - 38, pelvisY - 54, active) - hangArc * 10,
        },
        frontHandTarget: {
          x: lerp(38, 60, active) + hangArc * 8,
          y: lerp(pelvisY - 44, pelvisY - 76, active) - hangArc * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 82. POUR_ROSEWATER_GUEST_HANDS: Bow graciously in Sunnah hospitality -> tilt silver qumqum flask -> rise with serene nod
    // ------------------------------------------------------------------------
    case "pour_rosewater_guest_hands": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.24));
      const rise = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = lean * (1 - rise * 0.80);
      const pourPhase = clamp01((beat - 0.20) / 0.54);
      const pourEnv = Math.sin(pourPhase * Math.PI);
      const tiltWave = Math.sin(pourPhase * Math.PI * 2.0) * pourEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 12;
      pose = {
        pelvis: { x: lerp(-6, 8, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.20, active) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.26, active) + breath * 0.015,
        headAngle: lerp(0.06, 0.22, active) - rise * 0.14 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, active),
        backShinAngle: lerp(-0.04, -0.14, active),
        frontThighAngle: lerp(0.08, 0.24, active),
        frontShinAngle: lerp(-0.06, -0.22, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 44, active) + pourEnv * 5,
          y: lerp(pelvisY - 38, pelvisY - 44, active) + tiltWave * 4,
        },
        frontHandTarget: {
          x: lerp(38, 64, active) + pourEnv * 8,
          y: lerp(pelvisY - 42, pelvisY - 56, active) - tiltWave * 9,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 83. TRIM_COURTYARD_POMEGRANATE_BOUGH: Reach toward orchard arch bough -> gentle two-beat pruning -> step back admiring foliage
    // ------------------------------------------------------------------------
    case "trim_courtyard_pomegranate_bough": {
      const reach = smootherstep(clamp01((beat - 0.05) / 0.25));
      const stepBack = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = reach * (1 - stepBack * 0.78);
      const snipPhase = clamp01((beat - 0.20) / 0.52);
      const snipEnv = Math.sin(snipPhase * Math.PI);
      const snipWave = Math.sin(snipPhase * Math.PI * 2.5) * snipEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 6 - snipEnv * 5;
      pose = {
        pelvis: { x: lerp(-8, 10, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.12, active) - snipEnv * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.16, active) - snipEnv * 0.08 + breath * 0.015,
        headAngle: lerp(0.04, -0.16, active) - snipEnv * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.16, active),
        backShinAngle: lerp(-0.04, -0.10, active),
        frontThighAngle: lerp(0.08, 0.22, active),
        frontShinAngle: lerp(-0.06, -0.16, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, active) + snipWave * 4,
          y: lerp(pelvisY - 40, pelvisY - 62, active) - snipEnv * 8,
        },
        frontHandTarget: {
          x: lerp(38, 62, active) + snipWave * 7,
          y: lerp(pelvisY - 44, pelvisY - 74, active) - snipWave * 7 - snipEnv * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 84. INSCRIBE_BRASS_ASTROLABE_PLATE: Lean steadily over scholar plinth -> trace concentric astrolabe arcs -> lift finished disc
    // ------------------------------------------------------------------------
    case "inscribe_brass_astrolabe_plate": {
      const lean = smootherstep(clamp01((beat - 0.04) / 0.22));
      const lift = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = lean * (1 - lift * 0.82);
      const etchPhase = clamp01((beat - 0.18) / 0.54);
      const etchEnv = Math.sin(etchPhase * Math.PI);
      const etchX = Math.cos(etchPhase * Math.PI * 2.5) * etchEnv * 8;
      const etchY = Math.sin(etchPhase * Math.PI * 2.5) * etchEnv * 6;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 16 - lift * 2;
      pose = {
        pelvis: { x: lerp(-6, 8, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.24, active) - lift * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.32, active) - lift * 0.12 + breath * 0.015,
        headAngle: lerp(0.06, 0.32, active) - lift * 0.24 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.10, active),
        backShinAngle: lerp(-0.04, -0.20, active),
        frontThighAngle: lerp(0.10, 0.26, active),
        frontShinAngle: lerp(-0.06, -0.28, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, active) + lift * 4,
          y: lerp(pelvisY - 38, pelvisY - 30, active) - lift * 18,
        },
        frontHandTarget: {
          x: lerp(38, 62, active) + etchX + lift * 4,
          y: lerp(pelvisY - 40, pelvisY - 32, active) + etchY - lift * 22,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 85. RAISE_SANCTUARY_BANNER_LAMP: Grip brass sanctuary lantern staff -> hoist crescent beacon skyward -> anchor steady in breeze
    // ------------------------------------------------------------------------
    case "raise_sanctuary_banner_lamp": {
      const brace = smootherstep(clamp01((beat - 0.04) / 0.22));
      const hoist = smootherstep(clamp01((beat - 0.22) / 0.44));
      const settle = smootherstep(clamp01((beat - 0.72) / 0.24));
      const liftAmt = hoist * (1 - settle * 0.14);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + brace * 12 - liftAmt * 12;
      pose = {
        pelvis: { x: lerp(-8, 6, brace) + liftAmt * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.16, brace) - liftAmt * 0.18 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.20, brace) - liftAmt * 0.24 + breath * 0.015,
        headAngle: lerp(0.06, 0.14, brace) - liftAmt * 0.30 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.18, brace),
        backShinAngle: lerp(-0.04, -0.12, brace),
        frontThighAngle: lerp(0.10, 0.26, brace),
        frontShinAngle: lerp(-0.06, -0.22, brace),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, brace) + liftAmt * 4,
          y: lerp(pelvisY - 36, pelvisY - 34, brace) - liftAmt * 22,
        },
        frontHandTarget: {
          x: lerp(38, 56, brace) + liftAmt * 6,
          y: lerp(pelvisY - 46, pelvisY - 52, brace) - liftAmt * 30,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 86. OFFER_WARM_MILK_TRAVELER: Cradle glazed ceramic bowl -> extend gently forward in generous welcome -> settle in calm warmth
    // ------------------------------------------------------------------------
    case "offer_warm_milk_traveler": {
      const hold = smootherstep(clamp01((beat - 0.04) / 0.24));
      const extend = smootherstep(clamp01((beat - 0.24) / 0.38));
      const settle = smootherstep(clamp01((beat - 0.72) / 0.24));
      const offerAmt = extend * (1 - settle * 0.42);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + hold * 8 + offerAmt * 4;
      pose = {
        pelvis: { x: lerp(-6, 8, hold) + offerAmt * 6, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.14, hold) + offerAmt * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.18, hold) + offerAmt * 0.08 + breath * 0.015,
        headAngle: lerp(0.05, 0.16, hold) - settle * 0.10 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.14, hold),
        backShinAngle: lerp(-0.04, -0.10, hold),
        frontThighAngle: lerp(0.08, 0.22, hold),
        frontShinAngle: lerp(-0.06, -0.18, hold),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 44, hold) + offerAmt * 12,
          y: lerp(pelvisY - 38, pelvisY - 44, hold) - offerAmt * 6,
        },
        frontHandTarget: {
          x: lerp(36, 54, hold) + offerAmt * 14,
          y: lerp(pelvisY - 40, pelvisY - 46, hold) - offerAmt * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 81. POUR_ROSEWATER_BASIN: Lean gracefully forward pouring fragrant rosewater from copper ewer into marble bowl
    // ------------------------------------------------------------------------
    case "pour_rosewater_basin": {
      const lift01 = smootherstep(clamp01(beat / 0.28));
      const pour01 = smootherstep(clamp01((beat - 0.26) / 0.46));
      const settle01 = smootherstep(clamp01((beat - 0.72) / 0.28));
      const activePour = pour01 * (1 - settle01 * 0.45);
      const pelvisY = lerp(-(THIGH_LEN + SHIN_LEN - 4), -150, activePour) + breath * 1.1;
      const lean = lerp(0.05, 0.24, activePour);

      pose = {
        pelvis: { x: lerp(-4, 6, activePour), y: pelvisY },
        lowerSpineAngle: lean * 0.62 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.016,
        headAngle: lerp(0.08, 0.24, activePour) + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -24, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 28, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(44, 86, lift01) + activePour * 8,
          y: pelvisY - lerp(68, 84, lift01) + activePour * 18,
        },
        backHandTarget: {
          x: lerp(28, 62, lift01),
          y: pelvisY - lerp(56, 66, lift01) + activePour * 10,
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: pour01 * 0.8 + settle01 * 0.2,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 82. LIFT_CRESCENT_DOME_FINIAL: Steadily raise a gleaming brass crescent finial toward sanctuary capstone
    // ------------------------------------------------------------------------
    case "lift_crescent_dome_finial": {
      const brace01 = smootherstep(clamp01(beat / 0.26));
      const raise01 = smootherstep(clamp01((beat - 0.24) / 0.48));
      const hold01 = smootherstep(clamp01((beat - 0.72) / 0.28));
      const pelvisY = lerp(-154, -(THIGH_LEN + SHIN_LEN - 4), raise01) + breath * 1.1;
      const lean = lerp(0.14, -0.05, raise01);

      pose = {
        pelvis: { x: lerp(-6, 4, raise01), y: pelvisY },
        lowerSpineAngle: lean * 0.58 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.016,
        headAngle: lerp(0.10, -0.16, raise01) + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -26, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 28, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(52, 82, brace01) + raise01 * 6,
          y: pelvisY - lerp(62, 114, raise01) + hold01 * 4,
        },
        backHandTarget: {
          x: lerp(36, 66, brace01) + raise01 * 4,
          y: pelvisY - lerp(56, 102, raise01) + hold01 * 4,
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: raise01 * 0.75 + hold01 * 0.25,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 83. UNROLL_CARPET_SAFF_ROW: Crouch forward smoothly & unroll embroidered emerald-gold saff prayer runner
    // ------------------------------------------------------------------------
    case "unroll_carpet_saff_row": {
      const stoop01 = smootherstep(clamp01(beat / 0.30));
      const roll01 = smootherstep(clamp01((beat - 0.28) / 0.46));
      const rise01 = smootherstep(clamp01((beat - 0.74) / 0.26));
      const crouchFactor = stoop01 * (1 - rise01 * 0.72);
      const pelvisY = lerp(-(THIGH_LEN + SHIN_LEN - 4), -122, crouchFactor) + breath * 1.1;
      const lean = lerp(0.06, 0.34, crouchFactor);

      pose = {
        pelvis: { x: lerp(-6, 6, roll01), y: pelvisY },
        lowerSpineAngle: lean * 0.62 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.016,
        headAngle: lerp(0.08, 0.26, crouchFactor) + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -28, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 26, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(42, 92, roll01) - rise01 * 24,
          y: pelvisY - lerp(44, 16, crouchFactor) + rise01 * 22,
        },
        backHandTarget: {
          x: lerp(30, 74, roll01) - rise01 * 18,
          y: pelvisY - lerp(48, 22, crouchFactor) + rise01 * 18,
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: roll01 * 0.85 + rise01 * 0.15,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 84. TEND_POMEGRANATE_HARVEST: Reach up smoothly to pick ripe pomegranate & lower it into woven basket
    // ------------------------------------------------------------------------
    case "tend_pomegranate_harvest": {
      const reach01 = smootherstep(clamp01(beat / 0.36));
      const gather01 = smootherstep(clamp01((beat - 0.38) / 0.42));
      const settle01 = smootherstep(clamp01((beat - 0.78) / 0.22));
      const up01 = reach01 * (1 - gather01);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) - up01 * 4 + lerp(0, 11, gather01) + breath * 1.1;
      const lean = lerp(0.04, -0.08, up01) + gather01 * 0.22;

      pose = {
        pelvis: { x: lerp(-5, 9, up01) - gather01 * 5, y: pelvisY },
        lowerSpineAngle: lean * 0.58 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.016,
        headAngle: lerp(0.06, -0.16, up01) + gather01 * 0.20 + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -24, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 26, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(50, 88, up01) - gather01 * 18,
          y: pelvisY - lerp(64, 114, up01) + gather01 * 46,
        },
        backHandTarget: {
          x: lerp(38, 62, reach01) + settle01 * 6,
          y: pelvisY - lerp(56, 60, reach01) + gather01 * 10,
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: reach01 * 0.45 + gather01 * 0.55,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 85. INSCRIBE_KUFIC_BRASS_PLATE: Trace geometric Kufic lines smoothly across an angled brass artisan plaque
    // ------------------------------------------------------------------------
    case "inscribe_kufic_brass_plate": {
      const poise01 = smootherstep(clamp01(beat / 0.22));
      const trace01 = smootherstep(clamp01((beat - 0.18) / 0.64));
      const inspect01 = smootherstep(clamp01((beat - 0.80) / 0.20));
      const strokeWave = Math.sin(trace01 * Math.PI * 3.0) * 10 * (1 - inspect01);
      const pelvisY = lerp(-(THIGH_LEN + SHIN_LEN - 4), -156, poise01 * (1 - inspect01 * 0.6)) + breath * 1.1;
      const lean = lerp(0.06, 0.18, poise01 * (1 - inspect01 * 0.5));

      pose = {
        pelvis: { x: lerp(-4, 4, poise01), y: pelvisY },
        lowerSpineAngle: lean * 0.6 + breath * 0.012,
        upperSpineAngle: lean + breath * 0.016,
        headAngle: lerp(0.08, 0.22, poise01) - inspect01 * 0.10 + voicePulse * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -24, y: -FOOT_SOLE },
        frontAnkleTarget: { x: 26, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(50, 82, poise01) + strokeWave,
          y: pelvisY - lerp(72, 66, poise01) + Math.cos(trace01 * Math.PI * 2.0) * 8 * (1 - inspect01),
        },
        backHandTarget: {
          x: lerp(38, 66, poise01),
          y: pelvisY - lerp(62, 58, poise01),
        },
        frontElbowBend: -1,
        backElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: trace01 * 0.85 + inspect01 * 0.15,
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 86. GUIDE_LANTERN_FOOTBRIDGE: Zero-slip 2-bone IK walk carrying arched stone-bridge lantern forward at dawn
    // ------------------------------------------------------------------------
    case "guide_lantern_footbridge": {
      const tau =
        walkCycle !== undefined ? walkCycle * 2 : t * getSabrDefaultStepHz("guide_lantern_footbridge");
      const wk = solveSabrZeroSlipWalkLegsIK({ tau });
      const lift01 = smootherstep(clamp01((beat - 0.04) / 0.44));
      const swing = Math.sin(tau * Math.PI - 0.36);
      const backUpper = -wk.armWave * 0.32 + 0.06;
      const backForearm = Math.max(backUpper + 0.22, -wk.forearmLagWave * 0.28 + 0.40);

      pose = {
        pelvis: { x: 0, y: wk.pelvisY },
        lowerSpineAngle: 0.04 + breath * 0.012 + wk.spineFollow * 0.40,
        upperSpineAngle: 0.08 + breath * 0.015 + wk.spineFollow,
        headAngle: lerp(0.04, -0.08, lift01) + voicePulse * 0.02 - wk.spineFollow * 0.42,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: wk.backAnkleTarget,
        frontAnkleTarget: wk.frontAnkleTarget,
        backFootPitch: wk.backFootPitch,
        frontFootPitch: wk.frontFootPitch,
        backUpperArmAngle: backUpper,
        backForearmAngle: backForearm,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        frontHandTarget: {
          x: lerp(54, 84, lift01) + swing * 4.4,
          y: wk.pelvisY - lerp(76, 102, lift01) + Math.cos(tau * Math.PI) * 2.6,
        },
        frontElbowBend: -1,
        hipStaggerX: 5,
        shoulderStaggerX: 6,
        stridePhase: wk.stridePhase,
        mushafTurn01: lift01 * 0.70 + (0.5 + 0.5 * swing) * 0.30,
      };
      break;
    }

    case "sight_qibla_astrolabe": {
      const poise = smootherstep(clamp01((beat - 0.04) / 0.22));
      const dialPhase = clamp01((beat - 0.18) / 0.44);
      const dialEnv = Math.sin(dialPhase * Math.PI);
      const dialArc = Math.sin(dialPhase * Math.PI * 2.0) * dialEnv;
      const sightUp = smootherstep(clamp01((beat - 0.62) / 0.30));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + poise * 6 - sightUp * 9;
      pose = {
        pelvis: { x: lerp(-5, 4, poise) - sightUp * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.12, poise) - sightUp * 0.13 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.16, poise) - sightUp * 0.18 + breath * 0.015,
        headAngle: lerp(0.06, 0.18, poise) - sightUp * 0.34 + voice * 0.02,
        backThighAngle: lerp(-0.07, 0.05, poise) - sightUp * 0.06,
        backShinAngle: lerp(-0.04, -0.10, poise),
        frontThighAngle: lerp(0.09, 0.18, poise) - sightUp * 0.06,
        frontShinAngle: lerp(-0.05, -0.14, poise),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(32, 48, poise) + sightUp * 8,
          y: lerp(pelvisY - 40, pelvisY - 50, poise) - sightUp * 18,
        },
        frontHandTarget: {
          x: lerp(36, 56, poise) + dialArc * 9 + sightUp * 6,
          y: lerp(pelvisY - 42, pelvisY - 52, poise) - Math.cos(dialPhase * Math.PI * 2.0) * dialEnv * 7 - sightUp * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 82. WATER_COURTYARD_JASMINE: Lean toward courtyard jasmine planter -> tilt copper ewer to pour crystal stream -> rise calmly
    // ------------------------------------------------------------------------
    case "water_courtyard_jasmine": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.24));
      const pourPhase = clamp01((beat - 0.22) / 0.48);
      const pourEnv = Math.sin(pourPhase * Math.PI);
      const pourSway = Math.sin(pourPhase * Math.PI * 1.5) * pourEnv;
      const rise = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = lean * (1 - rise * 0.82);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 16;
      pose = {
        pelvis: { x: lerp(-6, 7, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.22, active) + pourEnv * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.30, active) + pourEnv * 0.05 + breath * 0.015,
        headAngle: lerp(0.06, 0.32, active) - rise * 0.20 + voice * 0.02,
        backThighAngle: lerp(-0.07, 0.14, active),
        backShinAngle: lerp(-0.04, -0.22, active),
        frontThighAngle: lerp(0.10, 0.26, active),
        frontShinAngle: lerp(-0.06, -0.28, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(24, 42, active) - pourEnv * 3,
          y: lerp(pelvisY - 38, pelvisY - 46, active) - pourEnv * 8,
        },
        frontHandTarget: {
          x: lerp(36, 62, active) + pourSway * 5,
          y: lerp(pelvisY - 40, pelvisY - 34, active) + pourEnv * 8 - rise * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 83. MEND_WOVEN_PRAYER_MAT: Crouch beside woven prayer mat -> guide loom shuttle across border twice -> smooth finished edge
    // ------------------------------------------------------------------------
    case "mend_woven_prayer_mat": {
      const crouch = smootherstep(clamp01((beat - 0.04) / 0.22));
      const weavePhase = clamp01((beat - 0.20) / 0.54);
      const weaveEnv = Math.sin(weavePhase * Math.PI);
      const shuttleWave = Math.sin(weavePhase * Math.PI * 2.5) * weaveEnv;
      const settle = smootherstep(clamp01((beat - 0.76) / 0.20));
      const lowAmt = crouch * (1 - settle * 0.45);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 32;
      pose = {
        pelvis: { x: lerp(-6, 5, lowAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.28, lowAmt) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.36, lowAmt) - shuttleWave * 0.03 + breath * 0.015,
        headAngle: lerp(0.06, 0.36, lowAmt) - settle * 0.14 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.28, lowAmt),
        backShinAngle: lerp(-0.04, -0.46, lowAmt),
        frontThighAngle: lerp(0.10, 0.40, lowAmt),
        frontShinAngle: lerp(-0.06, -0.52, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 44, lowAmt) - shuttleWave * 6,
          y: lerp(pelvisY - 36, pelvisY - 14, lowAmt) - settle * 6,
        },
        frontHandTarget: {
          x: lerp(38, 62, lowAmt) + shuttleWave * 11,
          y: lerp(pelvisY - 38, pelvisY - 12, lowAmt) - shuttleWave * shuttleWave * 3 - settle * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.82),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 84. HOIST_ARCHWAY_CRESCENT_LAMP: Grasp pulley rope -> two steady downward pulls -> lock cleat as courtyard fanous ascends
    // ------------------------------------------------------------------------
    case "hoist_archway_crescent_lamp": {
      const reach = smootherstep(clamp01((beat - 0.04) / 0.20));
      const pullPhase = clamp01((beat - 0.18) / 0.56);
      const pullEnv = Math.sin(pullPhase * Math.PI);
      const pullStroke = Math.sin(pullPhase * Math.PI * 2.0) * pullEnv;
      const gazeUp = smootherstep(clamp01((beat - 0.68) / 0.26));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + pullEnv * 10 - gazeUp * 7;
      pose = {
        pelvis: { x: lerp(-5, 4, reach) - pullStroke * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.03, -0.06, reach) - pullStroke * 0.06 - gazeUp * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.05, -0.08, reach) - pullStroke * 0.08 - gazeUp * 0.10 + breath * 0.015,
        headAngle: lerp(0.04, -0.20, reach) - gazeUp * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.08, -0.14, reach) + pullEnv * 0.08,
        backShinAngle: lerp(-0.04, -0.12, reach),
        frontThighAngle: lerp(0.10, 0.20, reach) + pullEnv * 0.08,
        frontShinAngle: lerp(-0.06, -0.16, reach),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 52, reach),
          y: lerp(pelvisY - 44, pelvisY - 64, reach) + pullStroke * 13 + gazeUp * 12,
        },
        frontHandTarget: {
          x: lerp(38, 56, reach),
          y: lerp(pelvisY - 42, pelvisY - 56, reach) - pullStroke * 13 + gazeUp * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 85. WEIGH_HONEST_SAFFRON_SCALE: Lift brass balance beam -> place counter-weight gently -> hold dead-level Al-Adl equilibrium
    // ------------------------------------------------------------------------
    case "weigh_honest_saffron_scale": {
      const lift = smootherstep(clamp01((beat - 0.04) / 0.22));
      const placePhase = clamp01((beat - 0.22) / 0.34);
      const placeEnv = Math.sin(placePhase * Math.PI);
      const steady = smootherstep(clamp01((beat - 0.56) / 0.36));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + placeEnv * 5 - steady * 6;
      pose = {
        pelvis: { x: lerp(-4, 4, lift) - steady * 2, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.10, lift) - steady * 0.09 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.14, lift) - steady * 0.12 + breath * 0.015,
        headAngle: lerp(0.06, 0.16, lift) - steady * 0.14 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.04, lift),
        backShinAngle: lerp(-0.04, -0.08, lift),
        frontThighAngle: lerp(0.09, 0.16, lift),
        frontShinAngle: lerp(-0.05, -0.10, lift),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 52, lift) + steady * 4,
          y: lerp(pelvisY - 42, pelvisY - 58, lift) - steady * 8,
        },
        frontHandTarget: {
          x: lerp(32, 60, placeEnv) + (1 - placeEnv) * lerp(30, 44, lift),
          y: lerp(pelvisY - 38, pelvisY - 42, lift) + placeEnv * 8 - steady * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.14) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 86. PLANT_OLIVE_SAPLING_TERRACE: Kneel by terraced soil bed -> place olive sapling & pat earth -> rise in enduring Barakah light
    // ------------------------------------------------------------------------
    case "plant_olive_sapling_terrace": {
      const kneel = smootherstep(clamp01((beat - 0.04) / 0.24));
      const patPhase = clamp01((beat - 0.24) / 0.36);
      const patEnv = Math.sin(patPhase * Math.PI);
      const patWave = Math.sin(patPhase * Math.PI * 2.0) * patEnv;
      const rise = smootherstep(clamp01((beat - 0.62) / 0.32));
      const lowAmt = kneel * (1 - rise * 0.86);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 32 - rise * 4;
      pose = {
        pelvis: { x: lerp(-7, 6, lowAmt) - rise * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.30, lowAmt) - rise * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.38, lowAmt) - rise * 0.12 + breath * 0.015,
        headAngle: lerp(0.06, 0.36, lowAmt) - rise * 0.24 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.28, lowAmt),
        backShinAngle: lerp(-0.04, -0.46, lowAmt),
        frontThighAngle: lerp(0.10, 0.40, lowAmt),
        frontShinAngle: lerp(-0.06, -0.52, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, lowAmt) - patWave * 5 + rise * 4,
          y: lerp(pelvisY - 38, pelvisY - 12, lowAmt) - rise * 14,
        },
        frontHandTarget: {
          x: lerp(38, 62, lowAmt) + patWave * 6 + rise * 4,
          y: lerp(pelvisY - 40, pelvisY - 10, lowAmt) - patWave * patWave * 4 - rise * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 139. IGNITE_BRASS_MIHRAB_LAMP: Step forward toward carved mihrab arch -> raise golden taper to ignite hanging qandil -> pause as sanctuary glows
    // ------------------------------------------------------------------------
    case "ignite_brass_mihrab_lamp": {
      const approach = smootherstep(clamp01((beat - 0.04) / 0.26));
      const lightPulse = Math.sin(clamp01((beat - 0.24) / 0.46) * Math.PI);
      const settle = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = approach * (1 - settle * 0.65);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + settle * 4 - lightPulse * 5;
      pose = {
        pelvis: { x: lerp(-8, 10, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.08, active) - lightPulse * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.12, active) - lightPulse * 0.09 + breath * 0.015,
        headAngle: lerp(0.04, -0.16, active) - lightPulse * 0.10 + voice * 0.02,
        backThighAngle: lerp(-0.04, -0.10, active),
        backShinAngle: lerp(-0.06, -0.14, active),
        frontThighAngle: lerp(0.08, 0.22, active),
        frontShinAngle: lerp(-0.06, -0.18, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 40, active) + lightPulse * 4,
          y: lerp(pelvisY - 38, pelvisY - 52, active) - lightPulse * 8,
        },
        frontHandTarget: {
          x: lerp(38, 64, active) + lightPulse * 8,
          y: lerp(pelvisY - 44, pelvisY - 82, active) - lightPulse * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 140. UNROLL_COURTYARD_SAF_CARPET: Crouch gracefully toward stone floor -> sweep emerald saff runner forward -> rise in calm khushu
    // ------------------------------------------------------------------------
    case "unroll_courtyard_saf_carpet": {
      const crouch = smootherstep(clamp01((beat - 0.04) / 0.26));
      const sweep = smootherstep(clamp01((beat - 0.26) / 0.40));
      const rise = smootherstep(clamp01((beat - 0.68) / 0.28));
      const lowPhase = crouch * (1 - rise * 0.86);
      const unrollWave = Math.sin(clamp01((beat - 0.24) / 0.46) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowPhase * 34;
      pose = {
        pelvis: { x: lerp(-8, 12, lowPhase), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.34, lowPhase) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.42, lowPhase) + breath * 0.015,
        headAngle: lerp(0.06, 0.28, lowPhase) - rise * 0.14 + voice * 0.02,
        backThighAngle: lerp(0.02, 0.46, lowPhase),
        backShinAngle: lerp(-0.04, -0.34, lowPhase),
        frontThighAngle: lerp(0.10, 0.56, lowPhase),
        frontShinAngle: lerp(-0.06, -0.38, lowPhase),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, lowPhase) + sweep * 14 * lowPhase,
          y: lerp(pelvisY - 38, pelvisY + 12, lowPhase) + unrollWave * 8,
        },
        frontHandTarget: {
          x: lerp(38, 56, lowPhase) + sweep * 18 * lowPhase,
          y: lerp(pelvisY - 40, pelvisY + 16, lowPhase) + unrollWave * 10,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 141. SET_MARBLE_ABLUTION_PITCHER: Lift hammered copper ibrik -> tilt to pour crystal water into marble basin -> rest gently
    // ------------------------------------------------------------------------
    case "set_marble_ablution_pitcher": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.24));
      const rise = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = lean * (1 - rise * 0.78);
      const pourU = clamp01((beat - 0.22) / 0.50);
      const pourEnv = Math.sin(pourU * Math.PI);
      const pourTilt = Math.sin(pourU * Math.PI * 2.0) * pourEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 16;
      pose = {
        pelvis: { x: lerp(-6, 9, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.22, active) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.28, active) + breath * 0.015,
        headAngle: lerp(0.06, 0.24, active) - rise * 0.14 + voice * 0.02,
        backThighAngle: lerp(0.0, 0.16, active),
        backShinAngle: lerp(-0.06, -0.22, active),
        frontThighAngle: lerp(0.10, 0.28, active),
        frontShinAngle: lerp(-0.06, -0.24, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 44, active) + pourEnv * 6,
          y: lerp(pelvisY - 38, pelvisY - 36, active) + pourTilt * 5,
        },
        frontHandTarget: {
          x: lerp(38, 62, active) + pourEnv * 8,
          y: lerp(pelvisY - 42, pelvisY - 52, active) - pourTilt * 9,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 142. STACK_SCHOLAR_PARCHMENT_CODICES: Lift leather-bound manuscripts with both hands -> align on cedar scholar lectern -> reflect serenely
    // ------------------------------------------------------------------------
    case "stack_scholar_parchment_codices": {
      const lift = smootherstep(clamp01((beat - 0.05) / 0.26));
      const place = smootherstep(clamp01((beat - 0.34) / 0.34));
      const stepBack = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = lift * (1 - stepBack * 0.74);
      const liftArc = Math.sin(clamp01((beat - 0.16) / 0.50) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 10 - liftArc * 4;
      pose = {
        pelvis: { x: lerp(-8, 10, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, active) - stepBack * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.22, active) - stepBack * 0.06 + breath * 0.015,
        headAngle: lerp(0.05, 0.20, active) - stepBack * 0.14 + voice * 0.02,
        backThighAngle: lerp(0.0, 0.12, active),
        backShinAngle: lerp(-0.06, -0.18, active),
        frontThighAngle: lerp(0.08, 0.22, active),
        frontShinAngle: lerp(-0.06, -0.18, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, active) + place * 8 * active,
          y: lerp(pelvisY - 38, pelvisY - 46, active) - liftArc * 10,
        },
        frontHandTarget: {
          x: lerp(38, 60, active) + place * 8 * active,
          y: lerp(pelvisY - 42, pelvisY - 50, active) - liftArc * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 143. LOWER_BUCKET_STONE_CISTERN: Brace beside stone cistern -> pull rope hand-over-hand hoisting cool rainwater bucket -> set on rim
    // ------------------------------------------------------------------------
    case "lower_bucket_stone_cistern": {
      const brace = smootherstep(clamp01((beat - 0.04) / 0.22));
      const finish = smootherstep(clamp01((beat - 0.76) / 0.20));
      const active = brace * (1 - finish * 0.70);
      const haulU = clamp01((beat - 0.18) / 0.58);
      const haulEnv = Math.sin(haulU * Math.PI);
      const haulWave = Math.sin(haulU * Math.PI * 3.0) * haulEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 14 - haulWave * 3;
      pose = {
        pelvis: { x: lerp(-8, 6, active) - haulWave * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.18, active) - haulWave * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.24, active) - haulWave * 0.08 + breath * 0.015,
        headAngle: lerp(0.06, 0.22, active) - haulEnv * 0.08 + voice * 0.02,
        backThighAngle: lerp(0.0, 0.18, active),
        backShinAngle: lerp(-0.06, -0.22, active),
        frontThighAngle: lerp(0.10, 0.30, active),
        frontShinAngle: lerp(-0.06, -0.26, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 50, active) - haulWave * 6,
          y: lerp(pelvisY - 40, pelvisY - 56, active) + haulWave * 12,
        },
        frontHandTarget: {
          x: lerp(38, 62, active) + haulWave * 6,
          y: lerp(pelvisY - 44, pelvisY - 62, active) - haulWave * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 144. SHADE_COURTYARD_JASMINE_VINE: Reach upward to train fragrant jasmine vine along cedar trellis -> step back in tranquil gratitude
    // ------------------------------------------------------------------------
    case "shade_courtyard_jasmine_vine": {
      const reach = smootherstep(clamp01((beat - 0.05) / 0.26));
      const settle = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = reach * (1 - settle * 0.76);
      const tieU = clamp01((beat - 0.22) / 0.50);
      const tieEnv = Math.sin(tieU * Math.PI);
      const tieWave = Math.sin(tieU * Math.PI * 2.0) * tieEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 5 - tieEnv * 5;
      pose = {
        pelvis: { x: lerp(-8, 10, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.10, active) - tieEnv * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.14, active) - tieEnv * 0.08 + breath * 0.015,
        headAngle: lerp(0.04, -0.18, active) - tieEnv * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.04, -0.10, active),
        backShinAngle: lerp(-0.06, -0.14, active),
        frontThighAngle: lerp(0.08, 0.22, active),
        frontShinAngle: lerp(-0.06, -0.16, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, active) + tieWave * 5,
          y: lerp(pelvisY - 40, pelvisY - 64, active) - tieEnv * 8,
        },
        frontHandTarget: {
          x: lerp(38, 62, active) + tieWave * 7,
          y: lerp(pelvisY - 44, pelvisY - 78, active) - tieWave * 6 - tieEnv * 10,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 87. UNFURL_COURTYARD_AWNING: Reach up to braided awning cord -> pull smoothly downward -> look up at sunlit shade
    // ------------------------------------------------------------------------
    case "unfurl_courtyard_awning": {
      const reach = smootherstep(clamp01((beat - 0.04) / 0.22));
      const pullPhase = clamp01((beat - 0.22) / 0.48);
      const pullEnv = Math.sin(pullPhase * Math.PI);
      const pullStroke = Math.sin(pullPhase * Math.PI * 2.0) * pullEnv;
      const admire = smootherstep(clamp01((beat - 0.68) / 0.26));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + pullEnv * 10 - admire * 5;
      pose = {
        pelvis: { x: lerp(-6, 5, reach) - pullEnv * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.03, -0.05, reach) + pullEnv * 0.09 - admire * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.04, -0.07, reach) + pullEnv * 0.12 - admire * 0.10 + breath * 0.015,
        headAngle: lerp(0.04, -0.18, reach) - admire * 0.18 + voice * 0.02,
        backThighAngle: lerp(-0.07, -0.14, reach) + pullEnv * 0.08,
        backShinAngle: lerp(-0.04, -0.12, pullEnv),
        frontThighAngle: lerp(0.09, 0.18, reach),
        frontShinAngle: lerp(-0.05, -0.16, pullEnv),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, reach) + pullStroke * 4,
          y: lerp(pelvisY - 40, pelvisY - 62, reach) + pullEnv * 16,
        },
        frontHandTarget: {
          x: lerp(38, 60, reach) + pullStroke * 6,
          y: lerp(pelvisY - 44, pelvisY - 76, reach) + pullEnv * 22 - admire * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 88. BURNISH_MIHRAB_LAMP_GLASS: Cradle pierced brass qandil bowl -> polish glass in smooth circular arc -> lift into glow
    // ------------------------------------------------------------------------
    case "burnish_mihrab_lamp_glass": {
      const poise = smootherstep(clamp01((beat - 0.04) / 0.22));
      const rubPhase = clamp01((beat - 0.20) / 0.50);
      const rubEnv = Math.sin(rubPhase * Math.PI);
      const rubX = Math.cos(rubPhase * Math.PI * 4.0) * 8 * rubEnv;
      const rubY = Math.sin(rubPhase * Math.PI * 4.0) * 7 * rubEnv;
      const lift = smootherstep(clamp01((beat - 0.68) / 0.26));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + poise * 5 - lift * 6;
      pose = {
        pelvis: { x: lerp(-4, 4, poise), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.12, poise) - lift * 0.10 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.17, poise) - lift * 0.14 + breath * 0.015,
        headAngle: lerp(0.06, 0.20, poise) - lift * 0.22 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.05, poise) - lift * 0.04,
        backShinAngle: lerp(-0.04, -0.09, poise),
        frontThighAngle: lerp(0.09, 0.17, poise) - lift * 0.05,
        frontShinAngle: lerp(-0.05, -0.12, poise),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 52, poise) + lift * 4,
          y: lerp(pelvisY - 38, pelvisY - 46, poise) - lift * 16,
        },
        frontHandTarget: {
          x: lerp(38, 56, poise) + rubX + lift * 5,
          y: lerp(pelvisY - 40, pelvisY - 48, poise) + rubY - lift * 15,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 89. STACK_CHARITY_FLOUR_SACKS: Grounded squat -> steady lift of burlap sadaqah sack onto cedar pallet -> upright gratitude
    // ------------------------------------------------------------------------
    case "stack_charity_flour_sacks": {
      const squat = smootherstep(clamp01((beat - 0.04) / 0.24));
      const lift = smootherstep(clamp01((beat - 0.28) / 0.34));
      const place = smootherstep(clamp01((beat - 0.62) / 0.28));
      const lowAmt = squat * (1 - lift * 0.82);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 30 - lift * 4;
      pose = {
        pelvis: { x: lerp(-6, 8, lowAmt) + lift * 4 - place * 6, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.28, lowAmt) + lift * 0.06 - place * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.34, lowAmt) + lift * 0.08 - place * 0.10 + breath * 0.015,
        headAngle: lerp(0.06, 0.28, lowAmt) - place * 0.18 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.26, lowAmt),
        backShinAngle: lerp(-0.04, -0.44, lowAmt),
        frontThighAngle: lerp(0.10, 0.38, lowAmt),
        frontShinAngle: lerp(-0.06, -0.50, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, squat) + lift * 10 - place * 14,
          y: lerp(pelvisY - 36, pelvisY - 12, lowAmt) - lift * 26 + place * 4,
        },
        frontHandTarget: {
          x: lerp(36, 56, squat) + lift * 12 - place * 16,
          y: lerp(pelvisY - 38, pelvisY - 14, lowAmt) - lift * 24 + place * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.86),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 90. SKETCH_ARCH_COMPASS_STONE: Lean calmly by limestone slab -> sweep brass dividers in pointed arch -> rise in contemplation
    // ------------------------------------------------------------------------
    case "sketch_arch_compass_stone": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.22));
      const arcPhase = clamp01((beat - 0.22) / 0.48);
      const arcEnv = Math.sin(arcPhase * Math.PI);
      const sweepX = Math.cos(arcPhase * Math.PI) * -14 * arcEnv;
      const sweepY = -Math.sin(arcPhase * Math.PI) * 14 * arcEnv;
      const rise = smootherstep(clamp01((beat - 0.70) / 0.25));
      const lowAmt = lean * (1 - rise * 0.84);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 22;
      pose = {
        pelvis: { x: lerp(-5, 6, lowAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.25, lowAmt) - rise * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.32, lowAmt) - rise * 0.08 + breath * 0.015,
        headAngle: lerp(0.06, 0.30, lowAmt) - rise * 0.20 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.20, lowAmt),
        backShinAngle: lerp(-0.04, -0.34, lowAmt),
        frontThighAngle: lerp(0.10, 0.32, lowAmt),
        frontShinAngle: lerp(-0.06, -0.40, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 44, lowAmt) + rise * 4,
          y: lerp(pelvisY - 38, pelvisY - 22, lowAmt) - rise * 14,
        },
        frontHandTarget: {
          x: lerp(36, 58, lowAmt) + sweepX + rise * 2,
          y: lerp(pelvisY - 40, pelvisY - 24, lowAmt) + sweepY - rise * 14,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.82),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 91. FLOAT_COURTYARD_WATER_LANTERN: Kneel softly by marble basin -> lower glowing ceramic lantern onto water -> rise peacefully
    // ------------------------------------------------------------------------
    case "float_courtyard_water_lantern": {
      const kneel = smootherstep(clamp01((beat - 0.04) / 0.24));
      const release = smootherstep(clamp01((beat - 0.32) / 0.32));
      const rise = smootherstep(clamp01((beat - 0.66) / 0.28));
      const lowAmt = kneel * (1 - rise * 0.85);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 32 - rise * 3;
      pose = {
        pelvis: { x: lerp(-6, 7, lowAmt) - rise * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.29, lowAmt) - rise * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.37, lowAmt) - rise * 0.12 + breath * 0.015,
        headAngle: lerp(0.06, 0.34, lowAmt) - rise * 0.22 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.28, lowAmt),
        backShinAngle: lerp(-0.04, -0.46, lowAmt),
        frontThighAngle: lerp(0.10, 0.40, lowAmt),
        frontShinAngle: lerp(-0.06, -0.52, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 50, lowAmt) + release * 6 - rise * 12,
          y: lerp(pelvisY - 38, pelvisY - 14, lowAmt) + release * 4 - rise * 16,
        },
        frontHandTarget: {
          x: lerp(36, 62, lowAmt) + release * 8 - rise * 14,
          y: lerp(pelvisY - 40, pelvisY - 12, lowAmt) + release * 4 - rise * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 92. WIND_CARAVAN_COMPASS_CHAIN: Steady brass pocket qibla dial -> wind/orient lid on chain -> look toward Qibla horizon
    // ------------------------------------------------------------------------
    case "wind_caravan_compass_chain": {
      const open = smootherstep(clamp01((beat - 0.05) / 0.22));
      const orientPhase = clamp01((beat - 0.22) / 0.44);
      const orientEnv = Math.sin(orientPhase * Math.PI);
      const windWave = Math.sin(orientPhase * Math.PI * 2.5) * 6 * orientEnv;
      const gazeUp = smootherstep(clamp01((beat - 0.64) / 0.28));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + open * 5 - gazeUp * 7;
      pose = {
        pelvis: { x: lerp(-5, 4, open) - gazeUp * 2, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.11, open) - gazeUp * 0.10 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.15, open) - gazeUp * 0.14 + breath * 0.015,
        headAngle: lerp(0.06, 0.22, open) - gazeUp * 0.30 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.05, open) - gazeUp * 0.04,
        backShinAngle: lerp(-0.04, -0.09, open),
        frontThighAngle: lerp(0.09, 0.17, open) - gazeUp * 0.05,
        frontShinAngle: lerp(-0.05, -0.12, open),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(32, 48, open) + gazeUp * 6,
          y: lerp(pelvisY - 38, pelvisY - 48, open) - gazeUp * 12,
        },
        frontHandTarget: {
          x: lerp(36, 56, open) + windWave + gazeUp * 4,
          y: lerp(pelvisY - 40, pelvisY - 50, open) - orientEnv * 6 - gazeUp * 10,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 87. CARVE_CEDAR_MIHRAB_PANEL: Lean attentively toward cedarwood mihrab panel -> rhythmic precision chisel strokes -> step back admiring geometric harmony
    // ------------------------------------------------------------------------
    case "carve_cedar_mihrab_panel": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.22));
      const carvePhase = clamp01((beat - 0.22) / 0.50);
      const carveEnv = Math.sin(carvePhase * Math.PI);
      const strokeWave = Math.sin(carvePhase * Math.PI * 3.0) * carveEnv;
      const admire = smootherstep(clamp01((beat - 0.72) / 0.24));
      const workAmt = lean * (1 - admire * 0.78);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + workAmt * 7 - admire * 2;
      pose = {
        pelvis: { x: lerp(-5, 6, workAmt) - admire * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.18, workAmt) - admire * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.24, workAmt) - admire * 0.06 + breath * 0.015,
        headAngle: lerp(0.05, 0.22, workAmt) - admire * 0.12 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.10, workAmt),
        backShinAngle: lerp(-0.04, -0.18, workAmt),
        frontThighAngle: lerp(0.10, 0.20, workAmt),
        frontShinAngle: lerp(-0.06, -0.22, workAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 56, workAmt) - admire * 8,
          y: lerp(pelvisY - 40, pelvisY - 54, workAmt) + strokeWave * 2.5,
        },
        frontHandTarget: {
          x: lerp(42, 68, workAmt) + strokeWave * 7 - admire * 10,
          y: lerp(pelvisY - 42, pelvisY - 58, workAmt) - strokeWave * 5,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 88. POUR_SAFFRON_TEA_SAMOVAR: Step smoothly to brass samovar -> tilt golden saffron stream into hospitality cup -> present with serene warmth
    // ------------------------------------------------------------------------
    case "pour_saffron_tea_samovar": {
      const reach = smootherstep(clamp01((beat - 0.06) / 0.24));
      const pourPhase = clamp01((beat - 0.26) / 0.44);
      const pourEnv = Math.sin(pourPhase * Math.PI);
      const pourLift = pourEnv * pourEnv;
      const present = smootherstep(clamp01((beat - 0.70) / 0.24));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + reach * 8 - present * 4;
      pose = {
        pelvis: { x: lerp(-6, 7, reach) + present * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.17, reach) - present * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.23, reach) - present * 0.07 + breath * 0.015,
        headAngle: lerp(0.04, 0.24, reach) - present * 0.10 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.10, reach),
        backShinAngle: lerp(-0.04, -0.18, reach),
        frontThighAngle: lerp(0.09, 0.22, reach),
        frontShinAngle: lerp(-0.05, -0.24, reach),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 50, reach) + present * 12,
          y: lerp(pelvisY - 36, pelvisY - 32, reach) - present * 10,
        },
        frontHandTarget: {
          x: lerp(38, 62, reach) + pourLift * 6 + present * 6,
          y: lerp(pelvisY - 40, pelvisY - 56, reach) - pourLift * 10 + present * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.14) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 89. UNFURL_LIBRARY_CODEX_SCROLL: Bow gently over scholar desk -> unroll wide illuminated codex with both hands -> trace golden wisdom lines
    // ------------------------------------------------------------------------
    case "unfurl_library_codex_scroll": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.24));
      const unfurl = smootherstep(clamp01((beat - 0.24) / 0.42));
      const tracePhase = clamp01((beat - 0.56) / 0.36);
      const traceEnv = Math.sin(tracePhase * Math.PI);
      const traceSway = Math.sin(tracePhase * Math.PI * 2.0) * traceEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lean * 12;
      pose = {
        pelvis: { x: lerp(-5, 5, lean), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.22, lean) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.30, lean) + breath * 0.015,
        headAngle: lerp(0.06, 0.34, lean) - traceEnv * 0.06 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.14, lean),
        backShinAngle: lerp(-0.04, -0.24, lean),
        frontThighAngle: lerp(0.09, 0.24, lean),
        frontShinAngle: lerp(-0.06, -0.28, lean),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 44, lean) - unfurl * 6,
          y: lerp(pelvisY - 38, pelvisY - 30, lean),
        },
        frontHandTarget: {
          x: lerp(36, 56, lean) + unfurl * 14 + traceSway * 5,
          y: lerp(pelvisY - 40, pelvisY - 32, lean) - traceEnv * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 90. TEND_COURTYARD_FOUNTAIN_BASIN: Bend serenely at octagonal marble shadirvan -> cup pure shimmering water -> lift hands in peaceful renewal
    // ------------------------------------------------------------------------
    case "tend_courtyard_fountain_basin": {
      const bend = smootherstep(clamp01((beat - 0.05) / 0.24));
      const cupPhase = clamp01((beat - 0.25) / 0.40);
      const cupEnv = Math.sin(cupPhase * Math.PI);
      const cupWave = Math.sin(cupPhase * Math.PI * 2.0) * cupEnv;
      const lift = smootherstep(clamp01((beat - 0.64) / 0.30));
      const lowAmt = bend * (1 - lift * 0.80);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 26 - lift * 3;
      pose = {
        pelvis: { x: lerp(-6, 6, lowAmt) - lift * 2, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.26, lowAmt) - lift * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.34, lowAmt) - lift * 0.08 + breath * 0.015,
        headAngle: lerp(0.05, 0.32, lowAmt) - lift * 0.18 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.24, lowAmt),
        backShinAngle: lerp(-0.04, -0.40, lowAmt),
        frontThighAngle: lerp(0.10, 0.36, lowAmt),
        frontShinAngle: lerp(-0.06, -0.46, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 52, lowAmt) - cupWave * 4 + lift * 6,
          y: lerp(pelvisY - 38, pelvisY - 18, lowAmt) - lift * 22,
        },
        frontHandTarget: {
          x: lerp(38, 62, lowAmt) + cupWave * 5 + lift * 4,
          y: lerp(pelvisY - 40, pelvisY - 16, lowAmt) - cupEnv * 5 - lift * 24,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 91. RAISE_FAJR_LANTERN_MINARET: Step forward with dawn beacon -> lift luminous brass fanous high toward minaret arch -> hold steady Fajr radiance
    // ------------------------------------------------------------------------
    case "raise_fajr_lantern_minaret": {
      const stepIn = smootherstep(clamp01((beat - 0.04) / 0.26));
      const hoist = smootherstep(clamp01((beat - 0.24) / 0.44));
      const holdPhase = clamp01((beat - 0.62) / 0.34);
      const holdBreath = Math.sin(holdPhase * Math.PI) * 3.5;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + stepIn * 4 - hoist * 5;
      pose = {
        pelvis: { x: lerp(-10, 8, stepIn), y: pelvisY },
        lowerSpineAngle: lerp(0.05, -0.04, hoist) + breath * 0.012,
        upperSpineAngle: lerp(0.08, -0.08, hoist) + breath * 0.015,
        headAngle: lerp(0.06, -0.22, hoist) + voice * 0.02,
        backThighAngle: lerp(-0.08, -0.14, stepIn),
        backShinAngle: lerp(-0.04, -0.08, stepIn),
        frontThighAngle: lerp(0.10, 0.20, stepIn),
        frontShinAngle: lerp(-0.06, -0.16, stepIn),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 42, hoist),
          y: lerp(pelvisY - 36, pelvisY - 52, hoist) - holdBreath * 0.5,
        },
        frontHandTarget: {
          x: lerp(38, 60, hoist),
          y: lerp(pelvisY - 40, pelvisY - 72, hoist) - holdBreath,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 7,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.14) / 0.78),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 92. ARRANGE_ORPHAN_EID_PARCEL: Kneel gently to wrap linen Eid gift bundle -> tie golden cord -> lift warmly forward in sadaqah joy
    // ------------------------------------------------------------------------
    case "arrange_orphan_eid_parcel": {
      const kneel = smootherstep(clamp01((beat - 0.04) / 0.22));
      const tiePhase = clamp01((beat - 0.22) / 0.38);
      const tieEnv = Math.sin(tiePhase * Math.PI);
      const tieCross = Math.sin(tiePhase * Math.PI * 2.0) * tieEnv;
      const offer = smootherstep(clamp01((beat - 0.60) / 0.32));
      const lowAmt = kneel * (1 - offer * 0.84);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 28 - offer * 4;
      pose = {
        pelvis: { x: lerp(-6, 5, lowAmt) + offer * 5, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.26, lowAmt) + offer * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.34, lowAmt) + offer * 0.08 + breath * 0.015,
        headAngle: lerp(0.05, 0.34, lowAmt) - offer * 0.12 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.25, lowAmt),
        backShinAngle: lerp(-0.04, -0.42, lowAmt),
        frontThighAngle: lerp(0.10, 0.37, lowAmt),
        frontShinAngle: lerp(-0.06, -0.48, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 50, lowAmt) - tieCross * 6 + offer * 14,
          y: lerp(pelvisY - 38, pelvisY - 14, lowAmt) - offer * 24,
        },
        frontHandTarget: {
          x: lerp(38, 60, lowAmt) + tieCross * 6 + offer * 18,
          y: lerp(pelvisY - 40, pelvisY - 14, lowAmt) - tieEnv * 4 - offer * 26,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 145. UNFURL_MIHRAB_ARCH_BANNER: Reach up to arch bar -> glide hands smoothly downward unfurling embroidered emerald-gold banner -> step back in quiet poise
    // ------------------------------------------------------------------------
    case "unfurl_mihrab_arch_banner": {
      const lift = smootherstep(clamp01((beat - 0.04) / 0.24));
      const unfurl = smootherstep(clamp01((beat - 0.28) / 0.44));
      const settle = smootherstep(clamp01((beat - 0.74) / 0.22));
      const active = lift * (1 - settle * 0.72);
      const unfurlArc = Math.sin(clamp01((beat - 0.24) / 0.48) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 6 - (1 - unfurl) * lift * 4;
      pose = {
        pelvis: { x: lerp(-8, 10, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.09, active) - (1 - unfurl) * lift * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.14, active) - (1 - unfurl) * lift * 0.07 + breath * 0.015,
        headAngle: lerp(0.04, -0.18, lift * (1 - unfurl * 0.85)) + unfurl * 0.12 - settle * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.04, -0.10, active),
        backShinAngle: lerp(-0.06, -0.14, active),
        frontThighAngle: lerp(0.08, 0.22, active),
        frontShinAngle: lerp(-0.06, -0.16, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, active) + unfurlArc * 5,
          y: lerp(pelvisY - 40, pelvisY - 72, active) + unfurl * 32 * active,
        },
        frontHandTarget: {
          x: lerp(38, 62, active) + unfurlArc * 8,
          y: lerp(pelvisY - 44, pelvisY - 82, active) + unfurl * 38 * active,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 146. POUR_ZAMZAM_COPPER_GOBLET: Lean gently with chased copper Zamzam pitcher -> pour crystalline arc into brass goblet -> upright gratitude
    // ------------------------------------------------------------------------
    case "pour_zamzam_copper_goblet": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.24));
      const settle = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = lean * (1 - settle * 0.78);
      const pourU = clamp01((beat - 0.22) / 0.50);
      const pourEnv = Math.sin(pourU * Math.PI);
      const pourTilt = Math.sin(pourU * Math.PI * 1.6) * pourEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 14;
      pose = {
        pelvis: { x: lerp(-7, 10, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.20, active) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.26, active) + breath * 0.015,
        headAngle: lerp(0.05, 0.22, active) - settle * 0.12 + voice * 0.02,
        backThighAngle: lerp(0.0, 0.14, active),
        backShinAngle: lerp(-0.06, -0.20, active),
        frontThighAngle: lerp(0.10, 0.26, active),
        frontShinAngle: lerp(-0.06, -0.22, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, active) + pourEnv * 5,
          y: lerp(pelvisY - 38, pelvisY - 34, active) + pourTilt * 4,
        },
        frontHandTarget: {
          x: lerp(38, 62, active) + pourEnv * 8,
          y: lerp(pelvisY - 44, pelvisY - 58, active) - pourTilt * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 147. CARVE_CEDAR_MINBAR_PANEL: Lean over cedar minbar relief bench -> rhythmic double-stroke carving pass -> inspect craftsmanship
    // ------------------------------------------------------------------------
    case "carve_cedar_minbar_panel": {
      const lean = smootherstep(clamp01((beat - 0.05) / 0.22));
      const settle = smootherstep(clamp01((beat - 0.74) / 0.22));
      const active = lean * (1 - settle * 0.76);
      const strokeU = clamp01((beat - 0.20) / 0.54);
      const strokeEnv = Math.sin(strokeU * Math.PI);
      const carveTap = Math.sin(strokeU * Math.PI * 3.0) * strokeEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 18;
      pose = {
        pelvis: { x: lerp(-7, 11, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.24, active) + carveTap * 0.02 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.30, active) + carveTap * 0.025 + breath * 0.015,
        headAngle: lerp(0.06, 0.26, active) - settle * 0.14 + voice * 0.02,
        backThighAngle: lerp(0.0, 0.18, active),
        backShinAngle: lerp(-0.06, -0.22, active),
        frontThighAngle: lerp(0.10, 0.30, active),
        frontShinAngle: lerp(-0.06, -0.24, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 50, active) + strokeEnv * 5,
          y: lerp(pelvisY - 36, pelvisY - 24, active) + carveTap * 3,
        },
        frontHandTarget: {
          x: lerp(38, 60, active) + carveTap * 9,
          y: lerp(pelvisY - 42, pelvisY - 34, active) - carveTap * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 148. KINDLE_COURTYARD_CRESCENT_BRAZIER: Crouch smoothly toward fluted brass brazier -> touch warm taper to embers -> rise as amber glow blooms
    // ------------------------------------------------------------------------
    case "kindle_courtyard_crescent_brazier": {
      const crouch = smootherstep(clamp01((beat - 0.04) / 0.26));
      const rise = smootherstep(clamp01((beat - 0.70) / 0.26));
      const low = crouch * (1 - rise * 0.82);
      const kindleU = clamp01((beat - 0.24) / 0.44);
      const kindleEnv = Math.sin(kindleU * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + low * 26;
      pose = {
        pelvis: { x: lerp(-8, 10, low), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.28, low) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.36, low) + breath * 0.015,
        headAngle: lerp(0.06, 0.24, low) - rise * 0.16 + voice * 0.02,
        backThighAngle: lerp(0.02, 0.34, low),
        backShinAngle: lerp(-0.04, -0.28, low),
        frontThighAngle: lerp(0.10, 0.44, low),
        frontShinAngle: lerp(-0.06, -0.32, low),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 44, low) + kindleEnv * 5,
          y: lerp(pelvisY - 38, pelvisY - 12, low),
        },
        frontHandTarget: {
          x: lerp(38, 62, low) + kindleEnv * 10,
          y: lerp(pelvisY - 40, pelvisY - 16, low) + kindleEnv * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 149. TEND_COURTYARD_OLIVE_GRAFT: Kneel gently beside terracotta olive planter -> wrap & nurture tender graft -> rise as leaves unfurl
    // ------------------------------------------------------------------------
    case "tend_courtyard_olive_graft": {
      const bend = smootherstep(clamp01((beat - 0.05) / 0.24));
      const rise = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = bend * (1 - rise * 0.80);
      const wrapU = clamp01((beat - 0.22) / 0.48);
      const wrapEnv = Math.sin(wrapU * Math.PI);
      const wrapWave = Math.sin(wrapU * Math.PI * 2.0) * wrapEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 22;
      pose = {
        pelvis: { x: lerp(-6, 10, active), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.26, active) + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.34, active) + breath * 0.015,
        headAngle: lerp(0.05, 0.26, active) - rise * 0.14 + voice * 0.02,
        backThighAngle: lerp(0.02, 0.26, active),
        backShinAngle: lerp(-0.04, -0.24, active),
        frontThighAngle: lerp(0.10, 0.36, active),
        frontShinAngle: lerp(-0.06, -0.28, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, active) - wrapWave * 4,
          y: lerp(pelvisY - 38, pelvisY - 14, active) + wrapWave * 5,
        },
        frontHandTarget: {
          x: lerp(38, 60, active) + wrapWave * 6,
          y: lerp(pelvisY - 40, pelvisY - 18, active) - wrapWave * 5,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 150. ALIGN_QIBLA_BRASS_COMPASS: Step to inlaid marble plinth -> rotate brass Qibla compass needle to alignment -> lift gaze toward golden meridian beam
    // ------------------------------------------------------------------------
    case "align_qibla_brass_compass": {
      const approach = smootherstep(clamp01((beat - 0.04) / 0.24));
      const alignU = clamp01((beat - 0.24) / 0.44);
      const alignEnv = Math.sin(alignU * Math.PI);
      const settle = smootherstep(clamp01((beat - 0.72) / 0.24));
      const active = approach * (1 - settle * 0.68);
      const turnDial = Math.sin(alignU * Math.PI * 1.5) * alignEnv;
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 10;
      pose = {
        pelvis: { x: lerp(-7, 9, active), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, active) - settle * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.22, active) - settle * 0.06 + breath * 0.015,
        headAngle: lerp(0.05, 0.20, active) - settle * 0.22 + voice * 0.02,
        backThighAngle: lerp(-0.02, -0.08, active),
        backShinAngle: lerp(-0.06, -0.14, active),
        frontThighAngle: lerp(0.08, 0.22, active),
        frontShinAngle: lerp(-0.06, -0.18, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, active) + alignEnv * 4,
          y: lerp(pelvisY - 38, pelvisY - 32, active),
        },
        frontHandTarget: {
          x: lerp(38, 60, active) + turnDial * 8,
          y: lerp(pelvisY - 42, pelvisY - 36, active) - alignEnv * 5,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 87. LADLE_CHARITY_SOUP_BOWL: Lean over steaming copper Imaret cauldron -> dip brass ladle & lift -> pour nourishing broth into earthenware bowl
    // ------------------------------------------------------------------------
    case "ladle_charity_soup_bowl": {
      const approach = smootherstep(clamp01((beat - 0.04) / 0.22));
      const dipPhase = clamp01((beat - 0.20) / 0.34);
      const dipEnv = Math.sin(dipPhase * Math.PI);
      const pourPhase = smootherstep(clamp01((beat - 0.50) / 0.34));
      const settle = smootherstep(clamp01((beat - 0.82) / 0.16));
      const leanAmt = approach * (1 - settle * 0.45);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + leanAmt * 14 + dipEnv * 5;
      pose = {
        pelvis: { x: lerp(-6, 6, leanAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.20, leanAmt) + dipEnv * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.28, leanAmt) + dipEnv * 0.07 + breath * 0.015,
        headAngle: lerp(0.05, 0.30, leanAmt) - pourPhase * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.07, 0.12, leanAmt),
        backShinAngle: lerp(-0.04, -0.20, leanAmt),
        frontThighAngle: lerp(0.10, 0.24, leanAmt),
        frontShinAngle: lerp(-0.06, -0.26, leanAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 44, leanAmt) + pourPhase * 6,
          y: lerp(pelvisY - 38, pelvisY - 34, leanAmt) - pourPhase * 6,
        },
        frontHandTarget: {
          x: lerp(34, 58, leanAmt) - dipEnv * 5 + pourPhase * 8,
          y: lerp(pelvisY - 40, pelvisY - 26, leanAmt) + dipEnv * 14 - pourPhase * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.86),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 88. CALIBRATE_COURTYARD_WATER_CLOCK: Approach Al-Jazari brass clepsydra -> tune float valve gently -> watch luminous water-drop dial align
    // ------------------------------------------------------------------------
    case "calibrate_courtyard_water_clock": {
      const poise = smootherstep(clamp01((beat - 0.04) / 0.22));
      const tunePhase = clamp01((beat - 0.20) / 0.46);
      const tuneEnv = Math.sin(tunePhase * Math.PI);
      const tuneOsc = Math.sin(tunePhase * Math.PI * 2.0) * tuneEnv;
      const observe = smootherstep(clamp01((beat - 0.66) / 0.28));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + poise * 8 - observe * 6;
      pose = {
        pelvis: { x: lerp(-5, 5, poise) - observe * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.14, poise) - observe * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.20, poise) - observe * 0.10 + breath * 0.015,
        headAngle: lerp(0.06, 0.22, poise) - observe * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.07, 0.06, poise),
        backShinAngle: lerp(-0.04, -0.12, poise),
        frontThighAngle: lerp(0.09, 0.19, poise),
        frontShinAngle: lerp(-0.05, -0.16, poise),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, poise) - observe * 4,
          y: lerp(pelvisY - 38, pelvisY - 46, poise) + tuneEnv * 4,
        },
        frontHandTarget: {
          x: lerp(36, 58, poise) + tuneOsc * 7 - observe * 6,
          y: lerp(pelvisY - 42, pelvisY - 54, poise) - Math.cos(tunePhase * Math.PI * 2.0) * tuneEnv * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 89. CARVE_CEDAR_STAR_PANEL: Steady chisel on cedar geometric panel -> two smooth mallet taps -> step back admiring gilded star rosette
    // ------------------------------------------------------------------------
    case "carve_cedar_star_panel": {
      const stance = smootherstep(clamp01((beat - 0.04) / 0.20));
      const tapPhase = clamp01((beat - 0.20) / 0.48);
      const tapEnv = Math.sin(tapPhase * Math.PI);
      const tapStrike = Math.sin(tapPhase * Math.PI * 3.0) * tapEnv;
      const admire = smootherstep(clamp01((beat - 0.70) / 0.26));
      const active = stance * (1 - admire * 0.70);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + active * 11 - admire * 4;
      pose = {
        pelvis: { x: lerp(-6, 5, active) - admire * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, active) - admire * 0.07 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.22, active) - admire * 0.09 + breath * 0.015,
        headAngle: lerp(0.06, 0.22, active) - admire * 0.18 + voice * 0.02,
        backThighAngle: lerp(-0.08, 0.08, active),
        backShinAngle: lerp(-0.04, -0.14, active),
        frontThighAngle: lerp(0.10, 0.22, active),
        frontShinAngle: lerp(-0.06, -0.20, active),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 52, active) + admire * 4,
          y: lerp(pelvisY - 40, pelvisY - 48, active) - admire * 4,
        },
        frontHandTarget: {
          x: lerp(34, 50, active) + tapStrike * 6 - admire * 8,
          y: lerp(pelvisY - 42, pelvisY - 56, active) - tapStrike * 10 + admire * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.82),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 90. WEAVE_EMERALD_SANCTUARY_CLOTH: Poise before upright tapestry frame -> glide golden shuttle across emerald warp -> inspect golden motif
    // ------------------------------------------------------------------------
    case "weave_emerald_sanctuary_cloth": {
      const poise = smootherstep(clamp01((beat - 0.04) / 0.20));
      const weavePhase = clamp01((beat - 0.18) / 0.56);
      const weaveEnv = Math.sin(weavePhase * Math.PI);
      const shuttleX = Math.sin(weavePhase * Math.PI * 2.5) * weaveEnv;
      const finish = smootherstep(clamp01((beat - 0.76) / 0.20));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + poise * 6 - finish * 4;
      pose = {
        pelvis: { x: lerp(-5, 4, poise) + shuttleX * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.10, poise) - finish * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.14, poise) - finish * 0.07 + breath * 0.015,
        headAngle: lerp(0.05, 0.16, poise) - finish * 0.14 + voice * 0.02,
        backThighAngle: lerp(-0.07, 0.04, poise),
        backShinAngle: lerp(-0.04, -0.09, poise),
        frontThighAngle: lerp(0.09, 0.16, poise),
        frontShinAngle: lerp(-0.05, -0.12, poise),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, poise) - shuttleX * 8,
          y: lerp(pelvisY - 40, pelvisY - 52, poise) - weaveEnv * 5,
        },
        frontHandTarget: {
          x: lerp(36, 56, poise) + shuttleX * 11,
          y: lerp(pelvisY - 42, pelvisY - 54, poise) + weaveEnv * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 91. PRESS_GOLDEN_OLIVE_OIL: Brace wooden press lever -> draw downward steadily as golden oil fills clay cruet -> release with gratitude
    // ------------------------------------------------------------------------
    case "press_golden_olive_oil": {
      const grip = smootherstep(clamp01((beat - 0.04) / 0.22));
      const pressPhase = clamp01((beat - 0.22) / 0.46);
      const pressEnv = Math.sin(pressPhase * Math.PI);
      const pressDepth = smootherstep(clamp01((beat - 0.22) / 0.36)) * (1 - smootherstep(clamp01((beat - 0.66) / 0.28)));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + grip * 7 + pressDepth * 16;
      pose = {
        pelvis: { x: lerp(-6, 5, grip) + pressDepth * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, grip) + pressDepth * 0.12 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.22, grip) + pressDepth * 0.14 + breath * 0.015,
        headAngle: lerp(0.06, 0.22, grip) + pressDepth * 0.10 + voice * 0.02,
        backThighAngle: lerp(-0.07, 0.12, grip) + pressDepth * 0.10,
        backShinAngle: lerp(-0.04, -0.20, grip) - pressDepth * 0.14,
        frontThighAngle: lerp(0.10, 0.24, grip) + pressDepth * 0.12,
        frontShinAngle: lerp(-0.06, -0.26, grip) - pressDepth * 0.16,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 50, grip) + pressEnv * 5,
          y: lerp(pelvisY - 46, pelvisY - 56, grip) + pressDepth * 22,
        },
        frontHandTarget: {
          x: lerp(38, 60, grip) + pressEnv * 6,
          y: lerp(pelvisY - 48, pelvisY - 58, grip) + pressDepth * 24,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 92. SET_RAMADAN_IFTAR_TRAY: Carry brass Iftar tray with dates & lantern -> set smoothly onto courtyard ledge -> step upright in Maghrib glow
    // ------------------------------------------------------------------------
    case "set_ramadan_iftar_tray": {
      const carry = smootherstep(clamp01((beat - 0.04) / 0.24));
      const lower = smootherstep(clamp01((beat - 0.26) / 0.34));
      const rise = smootherstep(clamp01((beat - 0.64) / 0.30));
      const bend = lower * (1 - rise * 0.85);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + carry * 4 + bend * 18 - rise * 4;
      pose = {
        pelvis: { x: lerp(-8, 6, carry) + bend * 4 - rise * 3, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.12, carry) + bend * 0.16 - rise * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.16, carry) + bend * 0.20 - rise * 0.12 + breath * 0.015,
        headAngle: lerp(0.05, 0.18, carry) + bend * 0.16 - rise * 0.22 + voice * 0.02,
        backThighAngle: lerp(-0.07, 0.08, carry) + bend * 0.14,
        backShinAngle: lerp(-0.04, -0.14, carry) - bend * 0.22,
        frontThighAngle: lerp(0.10, 0.20, carry) + bend * 0.16,
        frontShinAngle: lerp(-0.06, -0.18, carry) - bend * 0.24,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, carry) + bend * 6 - rise * 8,
          y: lerp(pelvisY - 40, pelvisY - 36, carry) + bend * 16 - rise * 12,
        },
        frontHandTarget: {
          x: lerp(38, 60, carry) + bend * 6 - rise * 8,
          y: lerp(pelvisY - 42, pelvisY - 38, carry) + bend * 16 - rise * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 93. CARVE_CEDAR_MIHRAB_SCREEN: Lean by carved cedar lattice -> steady rhythmic chisel arcs -> step back in calm wonder
    // ------------------------------------------------------------------------
    case "carve_cedar_mihrab_screen": {
      const lean = smootherstep(clamp01((beat - 0.04) / 0.22));
      const carvePhase = clamp01((beat - 0.20) / 0.50);
      const carveEnv = Math.sin(carvePhase * Math.PI);
      const chiselX = Math.sin(carvePhase * Math.PI * 4.0) * 8 * carveEnv;
      const chiselY = Math.cos(carvePhase * Math.PI * 4.0) * 6 * carveEnv;
      const admire = smootherstep(clamp01((beat - 0.70) / 0.25));
      const workAmt = lean * (1 - admire * 0.78);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + workAmt * 9;
      pose = {
        pelvis: { x: lerp(-5, 6, workAmt) - admire * 5, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, workAmt) - admire * 0.07 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.22, workAmt) - admire * 0.10 + breath * 0.015,
        headAngle: lerp(0.05, 0.18, workAmt) - admire * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.08, workAmt),
        backShinAngle: lerp(-0.04, -0.14, workAmt),
        frontThighAngle: lerp(0.09, 0.20, workAmt),
        frontShinAngle: lerp(-0.05, -0.18, workAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 52, workAmt) + admire * 4,
          y: lerp(pelvisY - 40, pelvisY - 52, workAmt) + admire * 8,
        },
        frontHandTarget: {
          x: lerp(38, 60, workAmt) + chiselX - admire * 6,
          y: lerp(pelvisY - 42, pelvisY - 56, workAmt) + chiselY + admire * 10,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.86),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 94. HANG_COURTYARD_WATER_SKIN: Gather stitched leather sabil skin -> hoist smoothly onto cedar shade tripod -> steady gratitude
    // ------------------------------------------------------------------------
    case "hang_courtyard_water_skin": {
      const gather = smootherstep(clamp01((beat - 0.04) / 0.24));
      const hoist = smootherstep(clamp01((beat - 0.28) / 0.42));
      const settle = smootherstep(clamp01((beat - 0.70) / 0.25));
      const lowAmt = gather * (1 - hoist * 0.86);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 18 - hoist * 4;
      pose = {
        pelvis: { x: lerp(-6, 5, gather) + hoist * 3 - settle * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.20, lowAmt) - hoist * 0.08 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.25, lowAmt) - hoist * 0.11 + breath * 0.015,
        headAngle: lerp(0.06, 0.20, lowAmt) - hoist * 0.24 + settle * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.16, lowAmt),
        backShinAngle: lerp(-0.04, -0.26, lowAmt),
        frontThighAngle: lerp(0.09, 0.26, lowAmt),
        frontShinAngle: lerp(-0.05, -0.32, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 50, gather) + hoist * 6 - settle * 8,
          y: lerp(pelvisY - 34, pelvisY - 24, lowAmt) - hoist * 44 + settle * 14,
        },
        frontHandTarget: {
          x: lerp(36, 58, gather) + hoist * 6 - settle * 10,
          y: lerp(pelvisY - 36, pelvisY - 26, lowAmt) - hoist * 46 + settle * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 95. POUR_OLIVE_OIL_SANCTUARY_LAMP: Raise copper oil cruet -> steady golden pour into hanging glass qandil -> calm reverence
    // ------------------------------------------------------------------------
    case "pour_olive_oil_sanctuary_lamp": {
      const raise = smootherstep(clamp01((beat - 0.05) / 0.25));
      const pourPhase = clamp01((beat - 0.26) / 0.44);
      const pourEnv = Math.sin(pourPhase * Math.PI);
      const returnP = smootherstep(clamp01((beat - 0.70) / 0.25));
      const holdAmt = raise * (1 - returnP * 0.65);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + holdAmt * 4;
      pose = {
        pelvis: { x: lerp(-4, 5, holdAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.10, holdAmt) - returnP * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.14, holdAmt) - returnP * 0.08 + breath * 0.015,
        headAngle: lerp(0.05, -0.06, holdAmt) - pourEnv * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.04, holdAmt),
        backShinAngle: lerp(-0.04, -0.08, holdAmt),
        frontThighAngle: lerp(0.09, 0.16, holdAmt),
        frontShinAngle: lerp(-0.05, -0.10, holdAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 46, holdAmt),
          y: lerp(pelvisY - 38, pelvisY - 50, holdAmt),
        },
        frontHandTarget: {
          x: lerp(36, 62, holdAmt) + pourEnv * 6,
          y: lerp(pelvisY - 40, pelvisY - 64, holdAmt) - pourEnv * 8,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.84),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 96. ARRANGE_COURTYARD_STONE_LANTERNS: Gentle knee bend -> align stone garden path lanterns -> rise as warm row ignites
    // ------------------------------------------------------------------------
    case "arrange_courtyard_stone_lanterns": {
      const bend = smootherstep(clamp01((beat - 0.04) / 0.24));
      const alignPhase = clamp01((beat - 0.24) / 0.46);
      const alignSweep = Math.sin(alignPhase * Math.PI * 2.0) * 8 * Math.sin(alignPhase * Math.PI);
      const rise = smootherstep(clamp01((beat - 0.70) / 0.25));
      const lowAmt = bend * (1 - rise * 0.84);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + lowAmt * 28;
      pose = {
        pelvis: { x: lerp(-5, 7, lowAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.28, lowAmt) - rise * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.34, lowAmt) - rise * 0.08 + breath * 0.015,
        headAngle: lerp(0.06, 0.30, lowAmt) - rise * 0.20 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.24, lowAmt),
        backShinAngle: lerp(-0.04, -0.40, lowAmt),
        frontThighAngle: lerp(0.10, 0.36, lowAmt),
        frontShinAngle: lerp(-0.06, -0.46, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 46, lowAmt) + rise * 4,
          y: lerp(pelvisY - 36, pelvisY - 18, lowAmt) - rise * 14,
        },
        frontHandTarget: {
          x: lerp(34, 58, lowAmt) + alignSweep,
          y: lerp(pelvisY - 38, pelvisY - 16, lowAmt) - rise * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.86),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 97. UNROLL_KUFIC_SCROLL_LECTERN: Poise at carved walnut lectern -> unfurl illuminated Kufic scroll with both hands -> reflect
    // ------------------------------------------------------------------------
    case "unroll_kufic_scroll_lectern": {
      const poise = smootherstep(clamp01((beat - 0.04) / 0.22));
      const unfurl = smootherstep(clamp01((beat - 0.22) / 0.50));
      const reflect = smootherstep(clamp01((beat - 0.72) / 0.24));
      const traceArc = Math.sin(clamp01((beat - 0.24) / 0.48) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) + poise * 8 - reflect * 4;
      pose = {
        pelvis: { x: lerp(-5, 6, poise), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, poise) - reflect * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.22, poise) - reflect * 0.08 + breath * 0.015,
        headAngle: lerp(0.06, 0.24, poise) + unfurl * 0.06 - reflect * 0.14 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.06, poise),
        backShinAngle: lerp(-0.04, -0.10, poise),
        frontThighAngle: lerp(0.09, 0.18, poise),
        frontShinAngle: lerp(-0.05, -0.14, poise),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 44, poise) - unfurl * 12,
          y: lerp(pelvisY - 36, pelvisY - 34, poise) - unfurl * 10 - reflect * 6,
        },
        frontHandTarget: {
          x: lerp(34, 48, poise) + unfurl * 26 - reflect * 10,
          y: lerp(pelvisY - 38, pelvisY - 34, poise) - traceArc * 16 - reflect * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.86),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 98. SHADE_TRAVELER_PALM_CANOPY: Lift woven palm-frond shade canopy smoothly -> anchor overhead -> step back in quiet barakah
    // ------------------------------------------------------------------------
    case "shade_traveler_palm_canopy": {
      const lift = smootherstep(clamp01((beat - 0.05) / 0.34));
      const secureEnv = Math.sin(clamp01((beat - 0.36) / 0.34) * Math.PI);
      const settle = smootherstep(clamp01((beat - 0.70) / 0.25));
      const raiseAmt = lift * (1 - settle * 0.62);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 5) - raiseAmt * 5;
      pose = {
        pelvis: { x: lerp(-5, 4, raiseAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.03, -0.06, raiseAmt) + settle * 0.05 + breath * 0.012,
        upperSpineAngle: lerp(0.05, -0.09, raiseAmt) + settle * 0.07 + breath * 0.015,
        headAngle: lerp(0.04, -0.22, raiseAmt) + settle * 0.14 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.10, raiseAmt),
        backShinAngle: lerp(-0.04, -0.06, raiseAmt),
        frontThighAngle: lerp(0.09, 0.16, raiseAmt),
        frontShinAngle: lerp(-0.05, -0.10, raiseAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(32, 46, raiseAmt),
          y: lerp(pelvisY - 40, pelvisY - 78, raiseAmt) - secureEnv * 6,
        },
        frontHandTarget: {
          x: lerp(38, 60, raiseAmt) + secureEnv * 4,
          y: lerp(pelvisY - 42, pelvisY - 82, raiseAmt) - secureEnv * 6,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.08) / 0.86),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 93. POLISH_BRASS_MIHRAB_CANDELABRA: Lean smoothly toward tall brass mihrab candelabra -> polish upper chalice in rhythmic circular strokes -> step back with admiring warmth
    // ------------------------------------------------------------------------
    case "polish_brass_mihrab_candelabra": {
      const approach = smootherstep(clamp01((beat - 0.04) / 0.22));
      const buffPhase = clamp01((beat - 0.22) / 0.50);
      const buffEnv = Math.sin(buffPhase * Math.PI);
      const buffX = Math.sin(buffPhase * Math.PI * 3.0) * 10 * buffEnv;
      const buffY = Math.cos(buffPhase * Math.PI * 3.0) * 7 * buffEnv;
      const admire = smootherstep(clamp01((beat - 0.72) / 0.24));
      const leanAmt = approach * (1 - admire * 0.72);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) + leanAmt * 8 - admire * 2;
      pose = {
        pelvis: { x: lerp(-6, 7, leanAmt) - admire * 4, y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.16, leanAmt) - admire * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.21, leanAmt) - admire * 0.05 + breath * 0.015,
        headAngle: lerp(0.04, 0.14, leanAmt) - admire * 0.08 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.08, leanAmt),
        backShinAngle: lerp(-0.04, -0.16, leanAmt),
        frontThighAngle: lerp(0.10, 0.20, leanAmt),
        frontShinAngle: lerp(-0.06, -0.18, leanAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(34, 54, leanAmt) - admire * 8,
          y: lerp(pelvisY - 46, pelvisY - 62, leanAmt) + admire * 10,
        },
        frontHandTarget: {
          x: lerp(40, 66, leanAmt) + buffX - admire * 10,
          y: lerp(pelvisY - 56, pelvisY - 82, leanAmt) + buffY + admire * 16,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.82),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 94. SWEEP_MARBLE_MASJID_COLONNADE: Grip long palm courtyard broom with both hands -> glide smooth sweeping strokes across marble floor -> rest upright in calm khidmah
    // ------------------------------------------------------------------------
    case "sweep_marble_masjid_colonnade": {
      const engage = smootherstep(clamp01((beat - 0.04) / 0.20));
      const sweepPhase = clamp01((beat - 0.18) / 0.56);
      const sweepEnv = Math.sin(sweepPhase * Math.PI);
      const stroke = Math.sin(sweepPhase * Math.PI * 2.5) * sweepEnv;
      const settle = smootherstep(clamp01((beat - 0.76) / 0.20));
      const workAmt = engage * (1 - settle * 0.76);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) + workAmt * 12 + Math.sin(sweepPhase * Math.PI * 2.5) * 2.4 * sweepEnv;
      pose = {
        pelvis: { x: lerp(-5, 6, workAmt) + stroke * 6, y: pelvisY },
        lowerSpineAngle: lerp(0.04, 0.22, workAmt) + stroke * 0.04 + breath * 0.012,
        upperSpineAngle: lerp(0.06, 0.28, workAmt) + stroke * 0.05 + breath * 0.015,
        headAngle: lerp(0.08, 0.30, workAmt) - settle * 0.14 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.08, workAmt) - stroke * 0.04,
        backShinAngle: lerp(-0.04, -0.18, workAmt),
        frontThighAngle: lerp(0.12, 0.24, workAmt) + stroke * 0.05,
        frontShinAngle: lerp(-0.08, -0.22, workAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 44, workAmt) + stroke * 12,
          y: lerp(pelvisY - 56, pelvisY - 50, workAmt) - stroke * 4,
        },
        frontHandTarget: {
          x: lerp(42, 62, workAmt) + stroke * 18,
          y: lerp(pelvisY - 26, pelvisY - 20, workAmt) + stroke * 5,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 95. OFFER_SAFFRON_DATES_TRAY: Cradle ornate brass hospitality tray with dates -> step forward with humble welcome bow -> extend tray warmly toward guest
    // ------------------------------------------------------------------------
    case "offer_saffron_dates_tray": {
      const lift = smootherstep(clamp01((beat - 0.04) / 0.24));
      const extend = smootherstep(clamp01((beat - 0.34) / 0.34));
      const holdWave = Math.sin(clamp01((beat - 0.62) / 0.34) * Math.PI);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) + extend * 6 + breath * 1.1;
      pose = {
        pelvis: { x: lerp(-8, 10, extend), y: pelvisY },
        lowerSpineAngle: lerp(0.02, 0.15, extend) + breath * 0.012,
        upperSpineAngle: lerp(0.04, 0.20, extend) + breath * 0.015,
        headAngle: lerp(0.04, 0.18, extend) - holdWave * 0.06 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.04, extend),
        backShinAngle: lerp(-0.04, -0.14, extend),
        frontThighAngle: lerp(0.08, 0.18, extend),
        frontShinAngle: lerp(-0.06, -0.16, extend),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(26, 56, lift * 0.45 + extend * 0.55),
          y: lerp(pelvisY - 30, pelvisY - 48, lift) + extend * 4 - holdWave * 4,
        },
        frontHandTarget: {
          x: lerp(36, 74, lift * 0.45 + extend * 0.55),
          y: lerp(pelvisY - 32, pelvisY - 50, lift) + extend * 4 - holdWave * 4,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.82),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 96. ALIGN_BRASS_QIBLA_SUNDIAL: Crouch near stone pedestal sundial -> calibrate brass gnomon dial with steady fingertip -> rise as golden Qibla meridian ray aligns
    // ------------------------------------------------------------------------
    case "align_brass_qibla_sundial": {
      const stoop = smootherstep(clamp01((beat - 0.04) / 0.24));
      const tunePhase = clamp01((beat - 0.26) / 0.42);
      const tuneEnv = Math.sin(tunePhase * Math.PI);
      const tuneMicro = Math.sin(tunePhase * Math.PI * 2.0) * 7 * tuneEnv;
      const rise = smootherstep(clamp01((beat - 0.68) / 0.28));
      const lowAmt = stoop * (1 - rise * 0.82);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) + lowAmt * 22 - rise * 3;
      pose = {
        pelvis: { x: lerp(-5, 6, lowAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.03, 0.24, lowAmt) + breath * 0.012,
        upperSpineAngle: lerp(0.05, 0.30, lowAmt) + breath * 0.015,
        headAngle: lerp(0.06, 0.32, lowAmt) - rise * 0.16 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.20, lowAmt),
        backShinAngle: lerp(-0.04, -0.34, lowAmt),
        frontThighAngle: lerp(0.10, 0.32, lowAmt),
        frontShinAngle: lerp(-0.06, -0.40, lowAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(30, 52, lowAmt) - rise * 10,
          y: lerp(pelvisY - 40, pelvisY - 22, lowAmt) - rise * 18,
        },
        frontHandTarget: {
          x: lerp(38, 66, lowAmt) + tuneMicro - rise * 8,
          y: lerp(pelvisY - 44, pelvisY - 24, lowAmt) - tuneEnv * 5 - rise * 28,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 97. FOLD_VELVET_MASJID_CURTAIN: Reach up to emerald sanctuary archway drape -> gather and sweep velvet curtain gracefully aside -> reveal warm dawn golden light
    // ------------------------------------------------------------------------
    case "fold_velvet_masjid_curtain": {
      const reach = smootherstep(clamp01((beat - 0.04) / 0.24));
      const sweep = smootherstep(clamp01((beat - 0.28) / 0.44));
      const release = smootherstep(clamp01((beat - 0.74) / 0.22));
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) + breath * 1.1 - reach * 3 + release * 2;
      pose = {
        pelvis: { x: lerp(-4, 8, reach) - sweep * 12, y: pelvisY },
        lowerSpineAngle: lerp(0.02, 0.09, reach) - sweep * 0.06 + breath * 0.012,
        upperSpineAngle: lerp(0.04, 0.12, reach) - sweep * 0.08 + breath * 0.015,
        headAngle: lerp(0.04, -0.10, reach) - sweep * 0.05 + voice * 0.02,
        backThighAngle: lerp(-0.06, -0.02, sweep),
        backShinAngle: lerp(-0.04, -0.12, sweep),
        frontThighAngle: lerp(0.10, 0.16, reach) - sweep * 0.06,
        frontShinAngle: lerp(-0.06, -0.12, reach),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(32, 56, reach) - sweep * 20,
          y: lerp(pelvisY - 48, pelvisY - 76, reach) + release * 16,
        },
        frontHandTarget: {
          x: lerp(42, 72, reach) - sweep * 24,
          y: lerp(pelvisY - 58, pelvisY - 94, reach) + sweep * 12 + release * 18,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.10) / 0.82),
      };
      break;
    }

    // ------------------------------------------------------------------------
    // 98. CARRY_CLAY_WATER_AMPHORA: Lift terracotta water amphora steadily -> glide forward in balanced charitable stride -> tilt spout gently to pour cool crystal stream
    // ------------------------------------------------------------------------
    case "carry_clay_water_amphora": {
      const lift = smootherstep(clamp01((beat - 0.04) / 0.24));
      const tilt = smootherstep(clamp01((beat - 0.36) / 0.34));
      const settle = smootherstep(clamp01((beat - 0.74) / 0.22));
      const pourAmt = tilt * (1 - settle * 0.65);
      const pelvisY = -(THIGH_LEN + SHIN_LEN - 4) + lift * 4 + pourAmt * 5 + breath * 1.1;
      pose = {
        pelvis: { x: lerp(-7, 7, pourAmt), y: pelvisY },
        lowerSpineAngle: lerp(0.02, 0.16, pourAmt) + breath * 0.012,
        upperSpineAngle: lerp(0.04, 0.22, pourAmt) + breath * 0.015,
        headAngle: lerp(0.04, 0.20, pourAmt) - settle * 0.10 + voice * 0.02,
        backThighAngle: lerp(-0.06, 0.04, pourAmt),
        backShinAngle: lerp(-0.04, -0.14, pourAmt),
        frontThighAngle: lerp(0.10, 0.20, pourAmt),
        frontShinAngle: lerp(-0.06, -0.18, pourAmt),
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0,
        backForearmAngle: 0,
        frontUpperArmAngle: 0,
        frontForearmAngle: 0,
        backHandTarget: {
          x: lerp(28, 48, lift) + pourAmt * 10,
          y: lerp(pelvisY - 38, pelvisY - 62, lift) - pourAmt * 10,
        },
        frontHandTarget: {
          x: lerp(38, 60, lift) + pourAmt * 14,
          y: lerp(pelvisY - 46, pelvisY - 66, lift) + pourAmt * 12,
        },
        backElbowBend: -1,
        frontElbowBend: -1,
        hipStaggerX: 6,
        shoulderStaggerX: 5,
        mushafTurn01: clamp01((beat - 0.12) / 0.80),
      };
      break;
    }

    default: {
      const pelvis: Vec2 = { x: 0, y: -(THIGH_LEN + SHIN_LEN - 4) + breath * 1.1 };
      pose = {
        pelvis,
        lowerSpineAngle: 0.03 + breath * 0.012,
        upperSpineAngle: 0.05 + breath * 0.015,
        headAngle: 0.06 + voice * 0.02,
        backThighAngle: -0.05,
        backShinAngle: 0.06,
        frontThighAngle: 0.08,
        frontShinAngle: -0.06,
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: -0.04,
        backForearmAngle: 0.14,
        frontUpperArmAngle: 0.08,
        frontForearmAngle: 0.24,
        hipStaggerX: 6,
        shoulderStaggerX: 4,
      };
      break;
    }
  }

  // Unified biomechanical standing cushion (restores a52d960 knee-flex + voicePulse head life across all standing actions)
  const isStandingFK =
    !isSabrWalkingAction(action) &&
    !isSabrSalahAction(action) &&
    action !== "sit_bench_wait" &&
    !(pose.kneelBlend && pose.kneelBlend > 0.1) &&
    !pose.frontAnkleTarget &&
    !pose.backAnkleTarget;
  if (isStandingFK) {
    const kneeFlex =
      0.022 + Math.sin(clamp01(beat) * Math.PI) * 0.042 + Math.sin(t * 1.75) * 0.010;
    pose.backThighAngle += kneeFlex;
    pose.backShinAngle -= kneeFlex * 1.8;
    pose.frontThighAngle += kneeFlex;
    pose.frontShinAngle -= kneeFlex * 1.8;
    pose.headAngle += voicePulse * 0.022;
  }

  // Apply explicit leanOverride if supplied by caller
  if (leanOverride !== undefined && Number.isFinite(leanOverride)) {
    const clampedLean = clamp(leanOverride, -1.1, 1.45);
    const curveDelta = (pose.upperSpineAngle - pose.lowerSpineAngle) * 0.45;
    pose.lowerSpineAngle = clampedLean - curveDelta * 0.5;
    pose.upperSpineAngle = clampedLean + curveDelta;
  }

  return pose;
}

// ============================================================================
// SKELETON KINEMATICS & EXACT GROUND-LOCK SOLVER
// ============================================================================

function computeWorldSkeleton(
  pose: LocalPose,
  opts: Sabr2DActorDrawOptions,
): WorldSkeleton {
  const s = Math.max(0.05, Number.isFinite(opts.scale) ? opts.scale : 1);
  const facing: 1 | -1 = opts.facing === -1 ? -1 : 1;
  const isVoid = opts.style === "void_glow";

  // Local joints (facing right, +y down)
  const pelvis = { x: pose.pelvis.x, y: pose.pelvis.y };
  const chest = vecAdd(
    pelvis,
    spineOffsetUp(pose.lowerSpineAngle, LOWER_SPINE_LEN),
  );
  const shoulder = vecAdd(
    chest,
    spineOffsetUp(pose.upperSpineAngle, UPPER_SPINE_LEN),
  );

  // Subtle neck & head placement aligned smoothly with upper spine & head pitch
  const neckAngle = lerp(pose.upperSpineAngle, pose.headAngle, 0.55);
  const neckBase = vecAdd(shoulder, spineOffsetUp(neckAngle, 10));
  const headCenter = vecAdd(
    shoulder,
    spineOffsetUp(neckAngle, NECK_LEN + (isVoid ? 2.5 : 0)),
  );
  if (pose.headForwardBias) {
    headCenter.x += pose.headForwardBias;
  }

  const hipStagger = pose.hipStaggerX ?? 4;
  const shoulderStagger = pose.shoulderStaggerX ?? 4;

  // Back & front hip pivots (tiny horizontal stagger for 2.5D readability)
  const backHip: Vec2 = { x: pelvis.x - hipStagger * 0.5, y: pelvis.y };
  const frontHip: Vec2 = { x: pelvis.x + hipStagger * 0.5, y: pelvis.y };

  // Legs (FK or IK)
  let backKnee: Vec2;
  let backAnkle: Vec2;
  if (pose.backAnkleTarget) {
    const ik = solveTwoBoneIK(backHip, pose.backAnkleTarget, THIGH_LEN, SHIN_LEN, 1);
    backKnee = ik.mid;
    backAnkle = ik.end;
  } else {
    backKnee = vecAdd(backHip, limbOffsetDown(pose.backThighAngle, THIGH_LEN));
    backAnkle = vecAdd(backKnee, limbOffsetDown(pose.backShinAngle, SHIN_LEN));
  }

  let frontKnee: Vec2;
  let frontAnkle: Vec2;
  if (pose.frontAnkleTarget) {
    const ik = solveTwoBoneIK(
      frontHip,
      pose.frontAnkleTarget,
      THIGH_LEN,
      SHIN_LEN,
      1,
    );
    frontKnee = ik.mid;
    frontAnkle = ik.end;
  } else {
    frontKnee = vecAdd(frontHip, limbOffsetDown(pose.frontThighAngle, THIGH_LEN));
    frontAnkle = vecAdd(frontKnee, limbOffsetDown(pose.frontShinAngle, SHIN_LEN));
  }

  // Feet: proper grounded minimalist foot proportions so upright Sujood toes touch floorY in both cel_outlined and void_glow
  const useVoidThobeFoot = isVoid && opts.garmentMode !== "classic_minimal";
  const heelBack = isVoid ? (useVoidThobeFoot ? 4.5 : 1.5) : FOOT_HEEL_BACK;
  const toeFwd = isVoid ? (useVoidThobeFoot ? FOOT_TOE_FWD + 2.2 : 4.5) : FOOT_TOE_FWD;
  const footDrop = isVoid ? (useVoidThobeFoot ? 3.4 : 1.0) : 2.5;
  const computeFoot = (ankle: Vec2, pitch: number): { heel: Vec2; toe: Vec2 } => {
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    return {
      heel: {
        x: ankle.x - cosP * heelBack,
        y: ankle.y - sinP * heelBack + footDrop,
      },
      toe: {
        x: ankle.x + cosP * toeFwd,
        y: ankle.y + sinP * toeFwd + footDrop,
      },
    };
  };
  const backFoot = computeFoot(backAnkle, pose.backFootPitch);
  const frontFoot = computeFoot(frontAnkle, pose.frontFootPitch);

  // Arms (FK or IK)
  const backShoulder: Vec2 = {
    x: shoulder.x - shoulderStagger * 0.45,
    y: shoulder.y + 3,
  };
  const frontShoulder: Vec2 = {
    x: shoulder.x + shoulderStagger * 0.45,
    y: shoulder.y + 3,
  };

  const backUpperArmLen = UPPER_ARM_LEN * (pose.backUpperArmScale ?? 1);
  const frontUpperArmLen = UPPER_ARM_LEN * (pose.frontUpperArmScale ?? 1);
  const backForearmLen = FOREARM_LEN * (pose.backForearmScale ?? 1);
  const frontForearmLen = FOREARM_LEN * (pose.frontForearmScale ?? 1);

  const useDirectArmIK =
    isSabrSalahAction(opts.action) ||
    opts.action === "climb_burden" ||
    (pose.rukuBlend ?? 0) > 0.05 ||
    (pose.sujoodBlend ?? 0) > 0.05;

  let backElbow: Vec2;
  let backHand: Vec2;
  if (pose.backHandTarget) {
    const ik = useDirectArmIK
      ? solveTwoBoneIK(
          backShoulder,
          pose.backHandTarget,
          backUpperArmLen,
          backForearmLen,
          pose.backElbowBend ?? -1,
        )
      : solveAnatomicalArmIK(
          backShoulder,
          pose.backHandTarget,
          backUpperArmLen,
          backForearmLen,
        );
    backElbow = ik.mid;
    backHand = ik.end;
  } else {
    backElbow = vecAdd(
      backShoulder,
      limbOffsetDown(pose.backUpperArmAngle, backUpperArmLen),
    );
    backHand = vecAdd(
      backElbow,
      limbOffsetDown(pose.backForearmAngle, backForearmLen),
    );
  }

  let frontElbow: Vec2;
  let frontHand: Vec2;
  if (pose.frontHandTarget) {
    const ik = useDirectArmIK
      ? solveTwoBoneIK(
          frontShoulder,
          pose.frontHandTarget,
          frontUpperArmLen,
          frontForearmLen,
          pose.frontElbowBend ?? -1,
        )
      : solveAnatomicalArmIK(
          frontShoulder,
          pose.frontHandTarget,
          frontUpperArmLen,
          frontForearmLen,
        );
    frontElbow = ik.mid;
    frontHand = ik.end;
  } else {
    frontElbow = vecAdd(
      frontShoulder,
      limbOffsetDown(pose.frontUpperArmAngle, frontUpperArmLen),
    );
    frontHand = vecAdd(
      frontElbow,
      limbOffsetDown(pose.frontForearmAngle, frontForearmLen),
    );
  }

  // Radii calibrated to style (in local unscaled pixels)
  const outlineLocal = isVoid ? 0 : 3.2;
  const footRadiusLocal = isVoid ? (useVoidThobeFoot ? 6.4 : 5.2) : 6.5;
  const kneeRadiusLocal = isVoid ? 6.0 : 6.9;
  const handRadiusLocal = isVoid ? 4.2 : 5.4;

  // EXACT C0-CONTINUOUS GROUND-LOCK: always compute the lowest anatomical contact Y
  // across feet, knees, palms, and forehead so transitions NEVER pop vertically at boolean thresholds!
  const headVertExtent =
    Math.hypot(
      HEAD_RX * Math.sin(pose.headAngle),
      HEAD_RY * Math.cos(pose.headAngle),
    ) +
    outlineLocal * 0.5;
  const lowestY = Math.max(
    backAnkle.y + FOOT_SOLE,
    frontAnkle.y + FOOT_SOLE,
    backFoot.heel.y + footRadiusLocal + outlineLocal * 0.5,
    backFoot.toe.y + footRadiusLocal + outlineLocal * 0.5,
    frontFoot.heel.y + footRadiusLocal + outlineLocal * 0.5,
    frontFoot.toe.y + footRadiusLocal + outlineLocal * 0.5,
    backKnee.y + kneeRadiusLocal + outlineLocal * 0.5,
    frontKnee.y + kneeRadiusLocal + outlineLocal * 0.5,
    backHand.y + handRadiusLocal + outlineLocal * 0.5,
    frontHand.y + handRadiusLocal + outlineLocal * 0.5,
    headCenter.y + headVertExtent,
  );

  // Transform helper from local grounded space -> world pixels
  const toWorld = (p: Vec2): Vec2 => ({
    x: opts.x + p.x * facing * s,
    y: opts.floorY + (p.y - lowestY) * s,
  });

  return {
    anchorX: opts.x,
    pelvis: toWorld(pelvis),
    chest: toWorld(chest),
    shoulder: toWorld(shoulder),
    neckBase: toWorld(neckBase),
    headCenter: toWorld(headCenter),
    headAngleWorld: pose.headAngle * facing,
    backHip: toWorld(backHip),
    backKnee: toWorld(backKnee),
    backAnkle: toWorld(backAnkle),
    backHeel: toWorld(backFoot.heel),
    backToe: toWorld(backFoot.toe),
    frontHip: toWorld(frontHip),
    frontKnee: toWorld(frontKnee),
    frontAnkle: toWorld(frontAnkle),
    frontHeel: toWorld(frontFoot.heel),
    frontToe: toWorld(frontFoot.toe),
    backShoulder: toWorld(backShoulder),
    backElbow: toWorld(backElbow),
    backHand: toWorld(backHand),
    frontShoulder: toWorld(frontShoulder),
    frontElbow: toWorld(frontElbow),
    frontHand: toWorld(frontHand),
    headRx: HEAD_RX * s,
    headRy: HEAD_RY * s,
    torsoPelvisR: (isVoid ? 7.3 : 8.2) * s,
    torsoChestR: (isVoid ? 7.8 : 8.5) * s,
    torsoShoulderR: (isVoid ? 8.3 : 8.9) * s,
    legHipR: (isVoid ? 7.2 : 7.6) * s,
    legKneeR: kneeRadiusLocal * s,
    legAnkleR: (isVoid ? 4.5 : 5.9) * s,
    armShoulderR: (isVoid ? 5.9 : 6.3) * s,
    armElbowR: (isVoid ? 4.9 : 5.6) * s,
    armHandR: handRadiusLocal * s,
    footRadius: footRadiusLocal * s,
    outlineW: outlineLocal * s,
    floorY: opts.floorY,
    scale: s,
    facing,
    windGust: pose.windGust ?? 0,
    stridePhase: pose.stridePhase ?? 0,
    phoneDim01: pose.phoneDim01 ?? 0,
    mushafTurn01: pose.mushafTurn01 ?? 0,
    sujoodBlend: pose.sujoodBlend ?? 0,
    rukuBlend: pose.rukuBlend ?? 0,
    kneelBlend: pose.kneelBlend ?? 0,
  };
}

// ============================================================================
// SEAMLESS VECTOR PRIMITIVES (EXACT ANALYTICAL TAPERED CAPSULES)
// ============================================================================

/**
 * Appends an exact clockwise tapered capsule connecting circle (a, ra) and circle (b, rb)
 * onto the current path. Always clockwise so unified fills have zero overlap artifacts.
 */
function appendTaperedCapsule(
  ctx: any,
  a: Vec2,
  ra: number,
  b: Vec2,
  rb: number,
): void {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 1e-3 || dist <= Math.abs(ra - rb) + 0.05) {
    const cx = ra >= rb ? a.x : b.x;
    const cy = ra >= rb ? a.y : b.y;
    const r = Math.max(ra, rb);
    ctx.moveTo(cx + r, cy);
    ctx.arc(cx, cy, r, 0, Math.PI * 2, false);
    ctx.closePath();
    return;
  }

  const baseAngle = Math.atan2(dy, dx);
  const cosPhi = clamp((ra - rb) / dist, -0.9999, 0.9999);
  const phi = Math.acos(cosPhi);
  const a1 = baseAngle + phi;
  const a2 = baseAngle - phi;

  ctx.moveTo(a.x + Math.cos(a1) * ra, a.y + Math.sin(a1) * ra);
  ctx.arc(a.x, a.y, ra, a1, a2, false);
  ctx.lineTo(b.x + Math.cos(a2) * rb, b.y + Math.sin(a2) * rb);
  ctx.arc(b.x, b.y, rb, a2, a1, false);
  ctx.closePath();
}

/**
 * Portable rounded rectangle helper (does not depend on ctx.roundRect).
 */
function traceRoundedRect(
  ctx: any,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = clamp(r, 0, Math.min(Math.abs(w), Math.abs(h)) * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

/**
 * Draws a 2-segment cel-shaded limb (e.g. thigh->shin or upperArm->forearm or lowerSpine->upperSpine)
 * in crisp two-pass silhouette-first ink + directional cel shading so joints merge seamlessly.
 */
function drawCelTwoBoneLimb(
  ctx: any,
  p0: Vec2,
  p1: Vec2,
  p2: Vec2,
  r0: number,
  r1: number,
  r2: number,
  outlineW: number,
  fillColor: string,
  shadowColor: string,
  highlightColor: string,
  facing: 1 | -1,
): void {
  // Pass 1: Unified dark ink silhouette (zero internal joint lines!)
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0 + outlineW, p1, r1 + outlineW);
  appendTaperedCapsule(ctx, p1, r1 + outlineW, p2, r2 + outlineW);
  ctx.fillStyle = INK_COLOR;
  ctx.fill();

  // Pass 2: Seamless base cel fill
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.fillStyle = fillColor;
  ctx.fill();

  // Pass 3: Subtle directional cel shading clipped cleanly inside the limb silhouette
  ctx.save();
  ctx.beginPath();
  appendTaperedCapsule(ctx, p0, r0, p1, r1);
  appendTaperedCapsule(ctx, p1, r1, p2, r2);
  ctx.clip();

  // Rear-edge cel shadow strip
  const shOffX = -facing * r1 * 0.42;
  const shOffY = r1 * 0.24;
  ctx.beginPath();
  appendTaperedCapsule(
    ctx,
    { x: p0.x + shOffX, y: p0.y + shOffY },
    r0 * 0.82,
    { x: p1.x + shOffX, y: p1.y + shOffY },
    r1 * 0.82,
  );
  appendTaperedCapsule(
    ctx,
    { x: p1.x + shOffX, y: p1.y + shOffY },
    r1 * 0.82,
    { x: p2.x + shOffX, y: p2.y + shOffY },
    r2 * 0.82,
  );
  ctx.fillStyle = shadowColor;
  ctx.globalAlpha = 0.52;
  ctx.fill();

  // Re-punch lit interior offset slightly toward key light (upper-front)
  const litOffX = facing * r1 * 0.22;
  const litOffY = -r1 * 0.14;
  ctx.beginPath();
  appendTaperedCapsule(
    ctx,
    { x: p0.x + litOffX, y: p0.y + litOffY },
    r0 * 0.78,
    { x: p1.x + litOffX, y: p1.y + litOffY },
    r1 * 0.78,
  );
  appendTaperedCapsule(
    ctx,
    { x: p1.x + litOffX, y: p1.y + litOffY },
    r1 * 0.78,
    { x: p2.x + litOffX, y: p2.y + litOffY },
    r2 * 0.78,
  );
  ctx.fillStyle = fillColor;
  ctx.globalAlpha = 0.92;
  ctx.fill();

  // Crisp subtle key-light rim stroke along front edge
  ctx.beginPath();
  ctx.moveTo(p0.x + facing * r0 * 0.46, p0.y - r0 * 0.18);
  ctx.lineTo(p1.x + facing * r1 * 0.46, p1.y - r1 * 0.18);
  ctx.lineTo(p2.x + facing * r2 * 0.44, p2.y - r2 * 0.16);
  ctx.strokeStyle = highlightColor;
  ctx.lineWidth = Math.max(1.1, r1 * 0.28);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = 0.48;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a cel-shaded rounded footwear cap at ankle->heel->toe.
 */
function drawCelFootwear(
  ctx: any,
  ankle: Vec2,
  heel: Vec2,
  toe: Vec2,
  r: number,
  outlineW: number,
  isBack: boolean,
  cleanMatSock = false,
): void {
  const upperColor = cleanMatSock
    ? isBack
      ? CEL_PALETTE.sockBackUpper
      : CEL_PALETTE.sockUpper
    : isBack
      ? CEL_PALETTE.shoeBackUpper
      : CEL_PALETTE.shoeUpper;
  const soleColor = cleanMatSock
    ? isBack
      ? CEL_PALETTE.sockBackSole
      : CEL_PALETTE.sockSole
    : isBack
      ? CEL_PALETTE.shoeBackSole
      : CEL_PALETTE.shoeSole;

  // Ink silhouette
  ctx.beginPath();
  appendTaperedCapsule(ctx, heel, r * 0.86 + outlineW, toe, r * 0.8 + outlineW);
  ctx.fillStyle = INK_COLOR;
  ctx.fill();

  // Base shoe / clean mosque-sock upper fill
  ctx.beginPath();
  appendTaperedCapsule(ctx, heel, r * 0.86, toe, r * 0.8);
  ctx.fillStyle = upperColor;
  ctx.fill();

  // Subtle sole / underside shade band clipped to bottom of footwear cap
  ctx.save();
  ctx.beginPath();
  appendTaperedCapsule(ctx, heel, r * 0.86, toe, r * 0.8);
  ctx.clip();

  const soleY = Math.max(heel.y, toe.y) + r * (cleanMatSock ? 0.36 : 0.28);
  ctx.fillStyle = soleColor;
  ctx.fillRect(
    Math.min(heel.x, toe.x) - r * 1.4,
    soleY,
    Math.abs(toe.x - heel.x) + r * 2.8,
    r * 1.4,
  );

  // Subtle top highlight glint on toe box
  ctx.beginPath();
  ctx.moveTo(ankle.x, heel.y - r * 0.35);
  ctx.lineTo(toe.x, toe.y - r * 0.32);
  ctx.strokeStyle = "rgba(255, 252, 248, 0.42)";
  ctx.lineWidth = Math.max(1, r * 0.24);
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the iconic fitted dome/band Kufi cap snugly atop the head.
 * Respects headAngleWorld & facing.
 */
function drawKufiCap(
  ctx: any,
  sk: WorldSkeleton,
  kufiColor: Sabr2DKufiColor,
  style: Sabr2DRenderStyle,
): void {
  if (kufiColor === "none") return;
  const palette = KUFI_COLORS[kufiColor] ?? KUFI_COLORS.gold;
  const rx = sk.headRx;
  const ry = sk.headRy;
  const ow = sk.outlineW;

  ctx.save();
  ctx.translate(sk.headCenter.x, sk.headCenter.y);
  ctx.rotate(sk.headAngleWorld);

  // Fitted cylindrical/domed kufi sitting over top ~38% of skull
  const capW = rx * 0.98;
  const brimY = -ry * 0.34;
  const crownY = -ry * 1.14;
  const brimSag = ry * 0.14;

  const traceKufiPath = () => {
    ctx.beginPath();
    // Start at left brim edge
    ctx.moveTo(-capW, brimY);
    // Curved lower brim hugging the forehead contour
    ctx.quadraticCurveTo(0, brimY + brimSag, capW, brimY);
    // Right side curving up to rounded pillbox crown corner
    ctx.bezierCurveTo(
      capW * 1.03,
      brimY - ry * 0.38,
      capW * 0.9,
      crownY + ry * 0.08,
      capW * 0.62,
      crownY,
    );
    // Gently domed flat-ish crown top (iconic Sabr Stories silhouette)
    ctx.quadraticCurveTo(0, crownY - ry * 0.12, -capW * 0.62, crownY);
    // Left side curving down to left brim edge
    ctx.bezierCurveTo(
      -capW * 0.9,
      crownY + ry * 0.08,
      -capW * 1.03,
      brimY - ry * 0.38,
      -capW,
      brimY,
    );
    ctx.closePath();
  };

  if (style === "void_glow") {
    // Luminous translucent accent kufi for dark void stage
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 14 * sk.scale;
    traceKufiPath();
    ctx.fillStyle = palette.base;
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.strokeStyle = palette.highlight;
    ctx.lineWidth = Math.max(1.2, 1.8 * sk.scale);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Cel-outlined kufi
  traceKufiPath();
  ctx.fillStyle = palette.base;
  ctx.fill();

  // Clip interior cel details
  ctx.save();
  traceKufiPath();
  ctx.clip();

  // Smooth radial woven dome light gradient on Kufi
  const domeGrad = ctx.createRadialGradient(
    sk.facing * capW * 0.36,
    crownY + ry * 0.24,
    capW * 0.08,
    0,
    crownY + ry * 0.45,
    capW * 1.25,
  );
  domeGrad.addColorStop(0, palette.highlight);
  domeGrad.addColorStop(0.45, palette.base);
  domeGrad.addColorStop(1, palette.shade);
  ctx.fillStyle = domeGrad;
  ctx.fillRect(-capW * 1.15, crownY - ry * 0.25, capW * 2.3, ry * 1.3);

  // Back-side directional cel shade
  const shadeSide = -sk.facing;
  ctx.fillStyle = palette.shade;
  ctx.globalAlpha = 0.56;
  ctx.beginPath();
  ctx.rect(
    shadeSide > 0 ? capW * 0.16 : -capW * 1.15,
    crownY - ry * 0.25,
    capW * 1.0,
    ry * 1.2,
  );
  ctx.fill();
  ctx.globalAlpha = 1;

  // Lower kufi stitched band strip
  ctx.beginPath();
  ctx.moveTo(-capW * 1.05, brimY - ry * 0.14);
  ctx.quadraticCurveTo(0, brimY + brimSag - ry * 0.14, capW * 1.05, brimY - ry * 0.14);
  ctx.lineTo(capW * 1.05, brimY + ry * 0.25);
  ctx.lineTo(-capW * 1.05, brimY + ry * 0.25);
  ctx.closePath();
  ctx.fillStyle = palette.band;
  ctx.globalAlpha = 0.78;
  ctx.fill();

  // Delicate Islamic geometric diamond-stitch embroidery curving along the kufi brim
  ctx.strokeStyle = palette.highlight;
  ctx.globalAlpha = 0.58;
  ctx.lineWidth = Math.max(0.9, 1.25 * sk.scale);
  for (let d = -3; d <= 3; d++) {
    const f = d / 3.4;
    const dx = f * capW * 0.84;
    const dy = brimY + brimSag * (1 - f * f) - ry * 0.04;
    const dr = 3.0 * sk.scale;
    ctx.beginPath();
    ctx.moveTo(dx, dy - dr);
    ctx.lineTo(dx + dr * 1.1, dy);
    ctx.lineTo(dx, dy + dr);
    ctx.lineTo(dx - dr * 1.1, dy);
    ctx.closePath();
    ctx.stroke();
  }

  // Subtle woven rim stitch hairline
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(-capW * 0.92, brimY - ry * 0.12);
  ctx.quadraticCurveTo(0, brimY + brimSag - ry * 0.12, capW * 0.92, brimY - ry * 0.12);
  ctx.strokeStyle = "rgba(18, 22, 32, 0.28)";
  ctx.lineWidth = Math.max(1, 1.25 * sk.scale);
  ctx.stroke();

  // Crisp top specular rim highlight on the lit side
  ctx.globalAlpha = 0.68;
  ctx.beginPath();
  ctx.moveTo(sk.facing * capW * 0.04, crownY + ry * 0.06);
  ctx.quadraticCurveTo(
    sk.facing * capW * 0.48,
    crownY + ry * 0.02,
    sk.facing * capW * 0.78,
    crownY + ry * 0.22,
  );
  ctx.strokeStyle = palette.highlight;
  ctx.lineWidth = Math.max(1.5, 2.8 * sk.scale);
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.restore();

  // Crisp outer ink outline
  traceKufiPath();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// STAGING & HAND-CRAFTED CEL-SHADED PROPS
// ============================================================================

/**
 * Soft elliptical ambient contact shadow on floorY (used in cel_outlined mode).
 */
function drawGroundShadow(
  ctx: any,
  sk: WorldSkeleton,
  action: Sabr2DActionId,
): void {
  const isSalah = isSabrSalahAction(action);
  const minX = isSalah
    ? Math.min(sk.backHeel.x, sk.backToe.x, sk.frontHeel.x, sk.frontToe.x, sk.frontKnee.x, sk.headCenter.x - sk.headRx * 0.6)
    : Math.min(sk.backHeel.x, sk.backToe.x, sk.frontHeel.x, sk.frontToe.x);
  const maxX = isSalah
    ? Math.max(sk.backHeel.x, sk.backToe.x, sk.frontHeel.x, sk.frontToe.x, sk.frontKnee.x, sk.headCenter.x + sk.headRx * 0.6)
    : Math.max(sk.backHeel.x, sk.backToe.x, sk.frontHeel.x, sk.frontToe.x);
  const cx = (minX + maxX) * 0.5;
  const baseHalfW = Math.max(40 * sk.scale, (maxX - minX) * 0.58 + 24 * sk.scale);
  const rx = action === "sit_bench_wait" ? baseHalfW * 1.35 : baseHalfW;
  const ry = 11.0 * sk.scale;

  ctx.save();
  // Layer 1: Wide soft ambient floor shadow penumbra
  const grad = ctx.createRadialGradient(cx, sk.floorY + 1.5 * sk.scale, rx * 0.12, cx, sk.floorY + 1.5 * sk.scale, rx);
  grad.addColorStop(0, "rgba(6, 9, 16, 0.38)");
  grad.addColorStop(0.62, "rgba(6, 9, 16, 0.18)");
  grad.addColorStop(1, "rgba(6, 9, 16, 0.0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, sk.floorY + 1.5 * sk.scale, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Layer 2: Tight per-foot ground-contact occlusion ellipses (soften naturally when a foot lifts mid-stride!)
  const feet = [
    { heel: sk.backHeel, toe: sk.backToe },
    { heel: sk.frontHeel, toe: sk.frontToe },
  ];
  for (const ft of feet) {
    const lowY = Math.max(ft.heel.y, ft.toe.y);
    const liftPx = Math.max(0, sk.floorY - lowY);
    const groundContact = clamp01(1 - liftPx / (46 * sk.scale));
    if (groundContact <= 0.05) continue;
    const fx = (ft.heel.x + ft.toe.x) * 0.5;
    const frx = (19 + (1 - groundContact) * 9) * sk.scale;
    const fry = 4.6 * sk.scale;
    ctx.fillStyle = `rgba(4, 7, 13, ${(0.36 * groundContact * groundContact).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(fx, sk.floorY + 1.5 * sk.scale, frx, fry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Stationary Emerald & Gold Islamic Prayer Mat anchored to `sk.anchorX` along `floorY`
 * (NEVER slides, teleports, or stretches across Qiyam -> Ruku -> Qawmah -> Sujood -> Jalsah!).
 */
function drawPrayerMat(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const matLen = 296 * s;
  const matH = 19 * s;
  const cx = sk.anchorX + f * 12 * s;
  const y = sk.floorY;

  ctx.save();
  // Perspective trapezoid representing mat lying flat on floorY
  const topW = matLen * 0.9;
  const botW = matLen;
  const topY = y - matH * 0.55;
  const botY = y + matH * 0.45;

  const traceMat = () => {
    ctx.beginPath();
    ctx.moveTo(cx - topW * 0.5, topY);
    ctx.lineTo(cx + topW * 0.5, topY);
    ctx.lineTo(cx + botW * 0.5, botY);
    ctx.lineTo(cx - botW * 0.5, botY);
    ctx.closePath();
  };

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(77, 168, 122, 0.45)";
    ctx.shadowBlur = 14 * s;
    traceMat();
    const grad = ctx.createLinearGradient(cx - matLen * 0.5, y, cx + matLen * 0.5, y);
    grad.addColorStop(0, "rgba(22, 94, 64, 0.48)");
    grad.addColorStop(0.5, "rgba(32, 124, 84, 0.64)");
    grad.addColorStop(1, "rgba(22, 94, 64, 0.48)");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 192, 102, 0.72)";
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Soft floor contact under mat
  ctx.fillStyle = "rgba(8, 12, 20, 0.25)";
  ctx.beginPath();
  ctx.ellipse(cx, botY + 1.5 * s, botW * 0.52, 4.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden fringe tassels on both short ends
  ctx.strokeStyle = "#D9A944";
  ctx.lineWidth = Math.max(1.1, 1.6 * s);
  for (let i = 0; i < 4; i++) {
    const frac = (i + 0.5) / 4;
    const fy = lerp(topY + 2 * s, botY - 2 * s, frac);
    const lx = lerp(cx - topW * 0.5, cx - botW * 0.5, frac);
    const rx = lerp(cx + topW * 0.5, cx + botW * 0.5, frac);
    ctx.beginPath();
    ctx.moveTo(lx, fy);
    ctx.lineTo(lx - 8 * s, fy);
    ctx.moveTo(rx, fy);
    ctx.lineTo(rx + 8 * s, fy);
    ctx.stroke();
  }

  // Velvet emerald fill
  traceMat();
  const matGrad = ctx.createLinearGradient(cx, topY, cx, botY);
  matGrad.addColorStop(0, "#1D734F");
  matGrad.addColorStop(1, "#114A32");
  ctx.fillStyle = matGrad;
  ctx.fill();

  // Crisp ink outline
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = Math.max(1.8, 2.4 * s);
  ctx.lineJoin = "round";
  ctx.stroke();

  // Inner golden geometric border & pointed mihrab arch oriented toward facing
  const inPadX = 12 * s;
  const inTopY = topY + 3.2 * s;
  const inBotY = botY - 3.2 * s;
  ctx.strokeStyle = "#E0B44E";
  ctx.lineWidth = Math.max(1.2, 1.7 * s);
  ctx.beginPath();
  ctx.moveTo(cx - topW * 0.5 + inPadX, inTopY);
  ctx.lineTo(cx + topW * 0.5 - inPadX, inTopY);
  ctx.lineTo(cx + botW * 0.5 - inPadX, inBotY);
  ctx.lineTo(cx - botW * 0.5 + inPadX, inBotY);
  ctx.closePath();
  ctx.stroke();

  // Pointed mihrab chevron at the Qibla (facing) end
  const archBaseX = cx + f * (topW * 0.24);
  const archTipX = cx + f * (topW * 0.39);
  ctx.beginPath();
  ctx.moveTo(archBaseX, inTopY + 1.5 * s);
  ctx.lineTo(archTipX, (inTopY + inBotY) * 0.5);
  ctx.lineTo(archBaseX, inBotY - 1.5 * s);
  ctx.strokeStyle = "#F0CA6E";
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  ctx.stroke();

  ctx.restore();
}

/**
 * Wooden departure bench for `sit_bench_wait` (matches step_36_shot_1.png aesthetic).
 * Drawn in two layers: `back` (backrest & rear posts) before actor, `seat` under thighs.
 */
function drawDepartureBench(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
  part: "back" | "seat",
): void {
  const s = sk.scale;
  const f = sk.facing;
  const seatY = sk.pelvis.y + sk.legHipR * 0.72;
  const floorY = sk.floorY;
  const seatBackX = sk.pelvis.x - f * 76 * s;
  const seatFrontX = sk.pelvis.x + f * 94 * s;
  const minX = Math.min(seatBackX, seatFrontX);
  const benchW = Math.abs(seatFrontX - seatBackX);
  const ow = Math.max(1.8, 2.8 * s);

  ctx.save();

  if (style === "void_glow") {
    ctx.strokeStyle = "rgba(215, 226, 244, 0.42)";
    ctx.fillStyle = "rgba(38, 45, 58, 0.55)";
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    ctx.shadowColor = "rgba(220, 232, 255, 0.26)";
    ctx.shadowBlur = 10 * s;

    if (part === "seat") {
      traceRoundedRect(ctx, minX, seatY, benchW, 14 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      const legW = 22 * s;
      const legH = Math.max(10 * s, floorY - (seatY + 14 * s));
      ctx.fillRect(minX + 16 * s, seatY + 14 * s, legW, legH);
      ctx.strokeRect(minX + 16 * s, seatY + 14 * s, legW, legH);
      ctx.fillRect(minX + benchW - 38 * s, seatY + 14 * s, legW, legH);
      ctx.strokeRect(minX + benchW - 38 * s, seatY + 14 * s, legW, legH);
    }
    ctx.restore();
    return;
  }

  // Dignified architectural carved stone & walnut courtyard bench (no flimsy stick chair!)
  if (part === "back") {
    // Low architectural stone-and-brass armrest rail behind the actor
    const railY = seatY - 34 * s;
    traceRoundedRect(ctx, minX + 10 * s, railY, benchW - 20 * s, 9 * s, 4 * s);
    ctx.fillStyle = "#3E2F26";
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.5, ow * 0.85);
    ctx.stroke();
  } else {
    const legW = 24 * s;
    const legTopY = seatY + 13 * s;
    const legH = Math.max(10 * s, floorY - legTopY);

    // Carved architectural stone pedestal supports planted squarely on floorY
    for (const lx of [minX + 16 * s, minX + benchW - 40 * s]) {
      const legGrad = ctx.createLinearGradient(lx, legTopY, lx + legW, legTopY);
      legGrad.addColorStop(0, "#465164");
      legGrad.addColorStop(0.6, "#2E3646");
      legGrad.addColorStop(1, "#1D232E");
      traceRoundedRect(ctx, lx, legTopY, legW, legH, 3 * s);
      ctx.fillStyle = legGrad;
      ctx.fill();
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = ow;
      ctx.stroke();

      // Base plinth foot
      traceRoundedRect(ctx, lx - 5 * s, floorY - 9 * s, legW + 10 * s, 9 * s, 2.5 * s);
      ctx.fillStyle = "#394355";
      ctx.fill();
      ctx.stroke();
    }

    // Recessed under-seat shadow beam
    ctx.fillStyle = "#221A16";
    ctx.fillRect(minX + 36 * s, legTopY + 4 * s, benchW - 72 * s, 10 * s);
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.4, ow * 0.8);
    ctx.strokeRect(minX + 36 * s, legTopY + 4 * s, benchW - 72 * s, 10 * s);

    // Thick chamfered walnut/travertine bench slab with warm top highlight bevel
    traceRoundedRect(ctx, minX - 4 * s, seatY - 2 * s, benchW + 8 * s, 16 * s, 5 * s);
    const seatGrad = ctx.createLinearGradient(minX, seatY - 2 * s, minX, seatY + 14 * s);
    seatGrad.addColorStop(0, "#9E6A3C");
    seatGrad.addColorStop(0.45, "#744825");
    seatGrad.addColorStop(1, "#4B2C15");
    ctx.fillStyle = seatGrad;
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Hand-crafted cel-shaded leather briefcase (`#5E381E` + brass latches).
 */
function drawBriefcase(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const swing = -Math.sin(sk.stridePhase) * 0.16 + sk.windGust * 0.05;
  const w = 58 * s;
  const h = 42 * s;
  const ow = Math.max(1.8, 2.7 * s);

  ctx.save();
  ctx.translate(hand.x, hand.y + 3 * s);
  ctx.rotate(swing * f);

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(255, 255, 255, 0.35)";
    ctx.shadowBlur = 12 * s;
    ctx.strokeStyle = "rgba(235, 240, 250, 0.86)";
    ctx.fillStyle = "rgba(215, 224, 240, 0.24)";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    // Handle
    ctx.beginPath();
    ctx.arc(0, 4 * s, 9 * s, Math.PI, 0, false);
    ctx.stroke();
    // Body
    traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 5 * s);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Leather carry handle gripped cleanly at hand
  ctx.beginPath();
  ctx.arc(0, 6 * s, 9.5 * s, Math.PI, 0, false);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 6.2 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.strokeStyle = "#4A2A15";
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Briefcase 3D side gusset (depth face)
  const depthX = -f * 7 * s;
  traceRoundedRect(ctx, -w * 0.5 + depthX, 6 * s, w, h, 5 * s);
  ctx.fillStyle = "#3E2311";
  ctx.fill();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Main warm leather front face
  traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 5 * s);
  const bodyGrad = ctx.createLinearGradient(0, 6 * s, 0, 6 * s + h);
  bodyGrad.addColorStop(0, "#754726");
  bodyGrad.addColorStop(0.45, "#5E381E");
  bodyGrad.addColorStop(1, "#442613");
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Top leather flap contour
  ctx.beginPath();
  ctx.moveTo(-w * 0.48, 20 * s);
  ctx.quadraticCurveTo(0, 24 * s, w * 0.48, 20 * s);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = Math.max(1.4, 2.0 * s);
  ctx.stroke();

  // Top bevel rim highlight
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, 9 * s);
  ctx.lineTo(w * 0.42, 9 * s);
  ctx.strokeStyle = "rgba(255, 226, 188, 0.32)";
  ctx.lineWidth = Math.max(1.2, 2.0 * s);
  ctx.lineCap = "round";
  ctx.stroke();

  // Two brass clasps/latches
  for (const bx of [-w * 0.24, w * 0.24]) {
    traceRoundedRect(ctx, bx - 4.2 * s, 17 * s, 8.4 * s, 8.8 * s, 1.8 * s);
    ctx.fillStyle = "#D9A441";
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.1, 1.5 * s);
    ctx.stroke();
    // Specular brass glint
    ctx.fillStyle = "#F7DF9C";
    ctx.fillRect(bx - 2.2 * s, 18.5 * s, 4.4 * s, 2.2 * s);
  }

  ctx.restore();
}

/**
 * Hand-crafted cel-shaded travel blue suitcase (matches step_36_shot_1.png!).
 */
function drawSuitcase(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const swing = Math.sin(sk.stridePhase) * 0.11;
  const w = 62 * s;
  const h = 48 * s;
  const ow = Math.max(1.8, 2.7 * s);

  ctx.save();
  ctx.translate(hand.x, hand.y + 2 * s);
  ctx.rotate(swing * f);

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(180, 215, 255, 0.42)";
    ctx.shadowBlur = 12 * s;
    ctx.strokeStyle = "rgba(220, 235, 255, 0.85)";
    ctx.fillStyle = "rgba(130, 175, 225, 0.24)";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    ctx.beginPath();
    ctx.arc(0, 4 * s, 9.5 * s, Math.PI, 0, false);
    ctx.stroke();
    traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 6 * s);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Carry handle
  ctx.beginPath();
  ctx.arc(0, 6 * s, 10 * s, Math.PI, 0, false);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 6.2 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.strokeStyle = "#162A40";
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  // Side depth panel
  const depthX = -f * 8 * s;
  traceRoundedRect(ctx, -w * 0.5 + depthX, 6 * s, w, h, 6 * s);
  ctx.fillStyle = "#13263B";
  ctx.fill();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Main slate-navy suitcase body
  traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 6 * s);
  const bodyGrad = ctx.createLinearGradient(-w * 0.5, 6 * s, w * 0.5, 6 * s + h);
  bodyGrad.addColorStop(0, "#2F5880");
  bodyGrad.addColorStop(0.55, "#1F3E5E");
  bodyGrad.addColorStop(1, "#162C44");
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Subtle horizontal ribbed travel grooves
  ctx.strokeStyle = "rgba(11, 14, 20, 0.24)";
  ctx.lineWidth = Math.max(1.1, 1.5 * s);
  for (const ry of [19 * s, 30 * s, 41 * s]) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, ry);
    ctx.lineTo(w * 0.42, ry);
    ctx.stroke();
  }

  // Twin vertical luggage straps
  ctx.fillStyle = "#3A2C23";
  for (const sx of [-w * 0.28, w * 0.22]) {
    ctx.fillRect(sx, 7 * s, 5.5 * s, h - 2 * s);
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1, 1.3 * s);
    ctx.strokeRect(sx, 7 * s, 5.5 * s, h - 2 * s);
  }

  // Outer ink outline
  traceRoundedRect(ctx, -w * 0.5, 6 * s, w, h, 6 * s);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Corner bumper protectors & brass tag
  ctx.fillStyle = "#D4A346";
  ctx.fillRect(-4 * s, 10 * s, 8 * s, 4.5 * s);

  ctx.restore();
}

/**
 * 6-Panel Domed Burnt-Orange Storm Umbrella (exact match to step_34_shot_1.png!).
 * `part === "shaft"` draws handle & shaft behind front hand; `part === "canopy"` draws dome over top.
 */
function drawUmbrella(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
  part: "shaft" | "canopy",
): void {
  const s = sk.scale;
  const f = sk.facing;
  // Tilted forward into the storm with responsive wind buffeting
  const tilt = f * (0.42 + sk.windGust * 0.075);
  const shaftLen = 104 * s;
  const canopyR = 88 * s;
  const canopyH = 54 * s;
  const ow = Math.max(1.8, 2.8 * s);

  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(tilt);

  if (part === "shaft") {
    // Classic J-hooked handle below hand
    ctx.beginPath();
    ctx.moveTo(0, 12 * s);
    ctx.lineTo(0, 24 * s);
    ctx.arc(-f * 8 * s, 24 * s, 8 * s, f > 0 ? 0 : Math.PI, f > 0 ? Math.PI : 0, f < 0);
    ctx.strokeStyle = style === "void_glow" ? "rgba(235, 242, 255, 0.85)" : INK_COLOR;
    ctx.lineWidth = 6.2 * s;
    ctx.lineCap = "round";
    ctx.stroke();
    if (style === "cel_outlined") {
      ctx.strokeStyle = "#4A2E1B";
      ctx.lineWidth = 2.6 * s;
      ctx.stroke();
    }

    // Slender metallic shaft extending upward into canopy
    ctx.beginPath();
    ctx.moveTo(0, 14 * s);
    ctx.lineTo(0, -shaftLen);
    ctx.strokeStyle = style === "void_glow" ? "rgba(240, 245, 255, 0.9)" : INK_COLOR;
    ctx.lineWidth = 5.4 * s;
    ctx.lineCap = "round";
    ctx.stroke();
    if (style === "cel_outlined") {
      ctx.strokeStyle = "#5B6472";
      ctx.lineWidth = 2.0 * s;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Canopy centered at shaft top
  const apexY = -shaftLen - canopyH * 0.34;
  const rimY = -shaftLen + canopyH * 0.66;

  // 6 scalloped rib tip X positions across the dome
  const ribFracs = [-1.0, -0.64, -0.22, 0.22, 0.64, 1.0];
  const tipX = ribFracs.map((fr) => fr * canopyR);
  const tipY = ribFracs.map((fr) => rimY - (1 - fr * fr) * 7 * s);

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(255, 255, 255, 0.45)";
    ctx.shadowBlur = 16 * s;
    ctx.beginPath();
    ctx.moveTo(tipX[0], tipY[0]);
    ctx.bezierCurveTo(
      -canopyR * 0.92,
      apexY + canopyH * 0.14,
      -canopyR * 0.42,
      apexY,
      0,
      apexY,
    );
    ctx.bezierCurveTo(
      canopyR * 0.42,
      apexY,
      canopyR * 0.92,
      apexY + canopyH * 0.14,
      tipX[5],
      tipY[5],
    );
    for (let i = 5; i > 0; i--) {
      const mx = (tipX[i] + tipX[i - 1]) * 0.5;
      const my = (tipY[i] + tipY[i - 1]) * 0.5 - 7 * s;
      ctx.quadraticCurveTo(mx, my, tipX[i - 1], tipY[i - 1]);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(235, 240, 252, 0.26)";
    ctx.fill();
    ctx.strokeStyle = "rgba(248, 250, 255, 0.9)";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Subtle dark shadowed inner canopy underside visible along lower curve
  ctx.beginPath();
  ctx.ellipse(0, rimY - 2 * s, canopyR * 0.96, 13 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#5A1809";
  ctx.fill();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.stroke();

  // Metal ferrule tip at apex
  ctx.beginPath();
  ctx.moveTo(0, apexY + 2 * s);
  ctx.lineTo(0, apexY - 12 * s);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = 4.6 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.strokeStyle = "#9BA3B0";
  ctx.lineWidth = 1.8 * s;
  ctx.stroke();

  // 5 visible front dome panels (representing the 6-panel domed umbrella!)
  // Alternating burnt-orange cel shading across curvature (lit front -> deep back)
  const panelColors =
    f > 0
      ? ["#8F260E", "#A93114", "#C23E1B", "#D44B22", "#B83818"]
      : ["#B83818", "#D44B22", "#C23E1B", "#A93114", "#8F260E"];

  // Helper to evaluate curved dome rib control point
  const ribCtrl = (idx: number): Vec2 => {
    const fr = ribFracs[idx];
    return {
      x: fr * canopyR * 0.72,
      y: apexY + canopyH * (0.14 + Math.abs(fr) * 0.2),
    };
  };

  for (let i = 0; i < 5; i++) {
    const cL = ribCtrl(i);
    const cR = ribCtrl(i + 1);
    const mx = (tipX[i] + tipX[i + 1]) * 0.5;
    const my = (tipY[i] + tipY[i + 1]) * 0.5 - 7.5 * s;

    ctx.beginPath();
    ctx.moveTo(0, apexY);
    ctx.quadraticCurveTo(cL.x, cL.y, tipX[i], tipY[i]);
    ctx.quadraticCurveTo(mx, my, tipX[i + 1], tipY[i + 1]);
    ctx.quadraticCurveTo(cR.x, cR.y, 0, apexY);
    ctx.closePath();

    ctx.fillStyle = panelColors[i];
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.5, ow * 0.85);
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Subtle warm wet-rain sheen highlight on front-upper dome panel
  ctx.beginPath();
  ctx.moveTo(f * canopyR * 0.12, apexY + 8 * s);
  ctx.quadraticCurveTo(
    f * canopyR * 0.44,
    apexY + canopyH * 0.25,
    f * canopyR * 0.56,
    apexY + canopyH * 0.55,
  );
  ctx.strokeStyle = "rgba(255, 198, 148, 0.34)";
  ctx.lineWidth = 4.2 * s;
  ctx.lineCap = "round";
  ctx.stroke();

  // Crisp outer umbrella contour reinforce
  ctx.beginPath();
  ctx.moveTo(tipX[0], tipY[0]);
  ctx.quadraticCurveTo(ribCtrl(0).x, ribCtrl(0).y, 0, apexY);
  ctx.quadraticCurveTo(ribCtrl(5).x, ribCtrl(5).y, tipX[5], tipY[5]);
  for (let i = 5; i > 0; i--) {
    const mx = (tipX[i] + tipX[i - 1]) * 0.5;
    const my = (tipY[i] + tipY[i - 1]) * 0.5 - 7.5 * s;
    ctx.quadraticCurveTo(mx, my, tipX[i - 1], tipY[i - 1]);
  }
  ctx.closePath();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Small metal cap button at apex
  ctx.beginPath();
  ctx.arc(0, apexY, 3.6 * s, 0, Math.PI * 2);
  ctx.fillStyle = INK_COLOR;
  ctx.fill();

  ctx.restore();
}

/**
 * Radiant golden sphere of Noor (light) cradled gently in both hands.
 * Universally Halal pure luminous orb with soft golden-amber bloom aura,
 * subtle rotating light rays, and orbiting dust motes (fitting for faith, heart light,
 * Quran light, mercy, and guidance).
 */
function drawGlowingLight(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  voiceEnergy: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const pulse = 1 + Math.sin(tSec * 2.4) * 0.06 + voiceEnergy * 0.14;

  // Cradled gently right above the cupped forearms/hands
  const cx = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 6 * s;
  const cy = (sk.frontHand.y + sk.backHand.y) * 0.5 - 12 * s;

  ctx.save();
  ctx.translate(cx, cy);

  // 1. Multi-layered soft radiant golden Noor bloom aura
  const haloR = 96 * s * pulse;
  const haloGrad = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, haloR);
  haloGrad.addColorStop(0, "rgba(255, 250, 224, 0.84)");
  haloGrad.addColorStop(0.28, "rgba(255, 226, 146, 0.44)");
  haloGrad.addColorStop(0.62, "rgba(242, 184, 75, 0.15)");
  haloGrad.addColorStop(1, "rgba(242, 184, 75, 0.0)");
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();

  // 2. Subtle rotating 8-ray ethereal golden light shimmer
  ctx.save();
  ctx.rotate(tSec * 0.32);
  const rayLen = 48 * s * pulse;
  const rayGrad = ctx.createRadialGradient(0, 0, 12 * s, 0, 0, rayLen);
  rayGrad.addColorStop(0, "rgba(255, 244, 202, 0.48)");
  rayGrad.addColorStop(0.55, "rgba(246, 202, 108, 0.18)");
  rayGrad.addColorStop(1, "rgba(246, 202, 108, 0.0)");
  ctx.strokeStyle = rayGrad;
  ctx.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? rayLen : rayLen * 0.72;
    ctx.lineWidth = (i % 2 === 0 ? 3.2 : 2.1) * s;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * 14 * s, Math.sin(ang) * 14 * s);
    ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Clean radiant golden-cream Noor sphere (universally Halal luminous orb)
  const orbR = 23 * s * (0.98 + Math.sin(tSec * 2.4) * 0.025 + voiceEnergy * 0.05);
  ctx.save();
  ctx.shadowColor = "rgba(255, 232, 162, 0.92)";
  ctx.shadowBlur = 28 * s * pulse;

  const orbGrad = ctx.createRadialGradient(
    -f * 5 * s,
    -6 * s,
    2 * s,
    0,
    0,
    orbR,
  );
  orbGrad.addColorStop(0, "#FFFFFF");
  orbGrad.addColorStop(0.36, "#FFF4CC");
  orbGrad.addColorStop(0.74, "#F4C25B");
  orbGrad.addColorStop(1, "#D89328");

  ctx.beginPath();
  ctx.arc(0, 0, orbR, 0, Math.PI * 2);
  ctx.fillStyle = orbGrad;
  ctx.fill();

  if (style === "cel_outlined") {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.6, 2.2 * s);
    ctx.stroke();
  } else {
    // Crisp luminous inner halo ring on dark void stage
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255, 252, 236, 0.78)";
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Soft incandescent core highlight inside the Noor sphere
  ctx.beginPath();
  ctx.ellipse(
    -f * 5.5 * s,
    -6.5 * s,
    orbR * 0.34,
    orbR * 0.24,
    -0.45 * f,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fill();

  // 5. Four subtle deterministic orbiting golden Noor light motes
  for (let m = 0; m < 4; m++) {
    const orbitAng = tSec * (0.85 + m * 0.22) + m * 1.57;
    const orbitR = (31 + (m % 2) * 9) * s;
    const mx = Math.cos(orbitAng) * orbitR;
    const my = Math.sin(orbitAng) * orbitR * 0.78 - 3 * s;
    const mr = (2.1 + (m % 2) * 0.7) * s;
    ctx.fillStyle = "rgba(255, 244, 198, 0.78)";
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Hand-crafted glowing brass Islamic fanoos lantern with radial amber glow pool & pendulum sway.
 */
function drawLantern(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  tSec: number,
  voiceEnergy: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const sway =
    (-Math.cos(sk.stridePhase) * 0.14 + Math.sin(tSec * 2.2) * 0.05) * f;
  const flicker =
    1 + Math.sin(tSec * 7.3) * 0.045 + Math.sin(tSec * 13.1) * 0.025 + voiceEnergy * 0.12;
  const ow = Math.max(1.6, 2.4 * s);

  ctx.save();
  ctx.translate(hand.x, hand.y);
  ctx.rotate(sway);

  const glassCenterY = 34 * s;

  // Warm radial amber glow pool illuminating darkness & character
  const poolR = 115 * s * flicker;
  const glowGrad = ctx.createRadialGradient(0, glassCenterY, 4 * s, 0, glassCenterY, poolR);
  glowGrad.addColorStop(0, "rgba(255, 242, 185, 0.65)");
  glowGrad.addColorStop(0.28, "rgba(246, 174, 52, 0.30)");
  glowGrad.addColorStop(0.62, "rgba(218, 122, 24, 0.10)");
  glowGrad.addColorStop(1, "rgba(218, 122, 24, 0.0)");
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(0, glassCenterY, poolR, 0, Math.PI * 2);
  ctx.fill();

  // Carrying ring / bail
  ctx.beginPath();
  ctx.arc(0, 6 * s, 6.5 * s, 0, Math.PI * 2);
  ctx.strokeStyle = style === "void_glow" ? "#F0CA6E" : INK_COLOR;
  ctx.lineWidth = 4.4 * s;
  ctx.stroke();
  ctx.strokeStyle = "#C99636";
  ctx.lineWidth = 1.9 * s;
  ctx.stroke();

  // Pointed Islamic dome roof of lantern
  ctx.beginPath();
  ctx.moveTo(-13 * s, 21 * s);
  ctx.quadraticCurveTo(-11 * s, 12 * s, 0, 10 * s);
  ctx.quadraticCurveTo(11 * s, 12 * s, 13 * s, 21 * s);
  ctx.closePath();
  ctx.fillStyle = "#9C6E22";
  ctx.fill();
  if (style === "cel_outlined") {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // Tapered glowing glass chamber
  ctx.beginPath();
  ctx.moveTo(-11.5 * s, 21 * s);
  ctx.lineTo(11.5 * s, 21 * s);
  ctx.lineTo(9 * s, 46 * s);
  ctx.lineTo(-9 * s, 46 * s);
  ctx.closePath();
  const glassGrad = ctx.createRadialGradient(0, glassCenterY, 2 * s, 0, glassCenterY, 18 * s);
  glassGrad.addColorStop(0, "#FFFFFF");
  glassGrad.addColorStop(0.45, "#FFE894");
  glassGrad.addColorStop(1, "#E89624");
  ctx.fillStyle = glassGrad;
  ctx.fill();
  ctx.strokeStyle = style === "void_glow" ? "#E2B14A" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Vertical brass muntin bars across glass
  ctx.strokeStyle = style === "void_glow" ? "#8E631B" : "#4A310B";
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  for (const bx of [-4.2 * s, 4.2 * s]) {
    ctx.beginPath();
    ctx.moveTo(bx * 1.1, 21.5 * s);
    ctx.lineTo(bx * 0.9, 45.5 * s);
    ctx.stroke();
  }

  // Inner warm candle flame teardrop
  ctx.beginPath();
  ctx.moveTo(0, 29 * s);
  ctx.quadraticCurveTo(4 * s, 35 * s, 0, 41 * s);
  ctx.quadraticCurveTo(-4 * s, 35 * s, 0, 29 * s);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  // Flared brass lantern base
  traceRoundedRect(ctx, -12.5 * s, 45.5 * s, 25 * s, 6.5 * s, 2.5 * s);
  ctx.fillStyle = "#8C611D";
  ctx.fill();
  if (style === "cel_outlined") {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Open wooden rehal (book stand) + glowing ivory Mushaf pages.
 */
function drawMushafAndRehal(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  voiceEnergy: number,
  style: Sabr2DRenderStyle,
  isSeated: boolean,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.6, 2.4 * s);
  const glowPulse = 1 + Math.sin(tSec * 2.1) * 0.06 + voiceEnergy * 0.14;

  // Position either on a wooden rehal resting on floorY in front of seated reader's grounded knees, OR cradled in hands
  const bookX = isSeated ? sk.pelvis.x + f * 96 * s : sk.frontHand.x + f * 6 * s;
  const bookY = isSeated ? sk.floorY - 44 * s : sk.frontHand.y - 6 * s;

  ctx.save();

  // Upward golden-ivory spiritual radiance cast from the open Mushaf pages
  const glowR = 88 * s * glowPulse;
  const glowGrad = ctx.createRadialGradient(
    bookX,
    bookY - 8 * s,
    4 * s,
    bookX - f * 12 * s,
    bookY - 24 * s,
    glowR,
  );
  glowGrad.addColorStop(0, "rgba(255, 246, 212, 0.52)");
  glowGrad.addColorStop(0.45, "rgba(244, 206, 118, 0.18)");
  glowGrad.addColorStop(1, "rgba(244, 206, 118, 0.0)");
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(bookX - f * 8 * s, bookY - 18 * s, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Crossed wooden rehal stand grounded squarely on floorY (when seated)
  if (isSeated) {
    const legSpread = 28 * s;
    const crossY = sk.floorY - 22 * s;
    const drawRehalStrut = (ax: number, ay: number, bx: number, by: number) => {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = style === "void_glow" ? "rgba(225, 205, 165, 0.72)" : INK_COLOR;
      ctx.lineWidth = 9.5 * s;
      ctx.lineCap = "round";
      ctx.stroke();
      if (style === "cel_outlined") {
        ctx.strokeStyle = "#6E4323";
        ctx.lineWidth = 4.8 * s;
        ctx.stroke();
      }
    };
    drawRehalStrut(
      bookX - legSpread * 0.85,
      sk.floorY - 4 * s,
      bookX + legSpread * 0.95,
      bookY - 2 * s,
    );
    drawRehalStrut(
      bookX + legSpread * 0.85,
      sk.floorY - 4 * s,
      bookX - legSpread * 0.95,
      bookY - 2 * s,
    );
    // Brass hinge pin at center X
    ctx.beginPath();
    ctx.arc(bookX, crossY, 3.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = "#D9A441";
    ctx.fill();
  }

  // Open Mushaf covers (deep emerald leather with gold trim)
  ctx.translate(bookX, bookY);
  const spread = 32 * s;
  const coverTilt = 14 * s;

  ctx.beginPath();
  ctx.moveTo(-spread, -coverTilt);
  ctx.lineTo(0, 6 * s);
  ctx.lineTo(spread, -coverTilt);
  ctx.strokeStyle = style === "void_glow" ? "#E8C66D" : INK_COLOR;
  ctx.lineWidth = 10 * s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.strokeStyle = "#17543B";
  ctx.lineWidth = 5.4 * s;
  ctx.stroke();

  // Curved open cream-ivory Mushaf pages
  ctx.beginPath();
  ctx.moveTo(-spread * 0.92, -coverTilt - 4 * s);
  ctx.quadraticCurveTo(-spread * 0.44, -coverTilt - 10 * s, 0, 1 * s);
  ctx.quadraticCurveTo(spread * 0.44, -coverTilt - 10 * s, spread * 0.92, -coverTilt - 4 * s);
  ctx.lineTo(spread * 0.88, -coverTilt + 2 * s);
  ctx.lineTo(0, 5 * s);
  ctx.lineTo(-spread * 0.88, -coverTilt + 2 * s);
  ctx.closePath();
  ctx.fillStyle = "#FCF5E3";
  ctx.fill();
  if (style === "cel_outlined") {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.4, ow * 0.78);
    ctx.stroke();
  }

  // 3D foreshortened turning page leaf (zero vertical spike at mid-turn mushafTurn01=0.5!)
  if (sk.mushafTurn01 > 0.02) {
    const turnCos = Math.cos(sk.mushafTurn01 * Math.PI) * f;
    const turnLift = Math.sin(sk.mushafTurn01 * Math.PI);
    const tipX = turnCos * spread * 0.86 + f * turnLift * 4 * s;
    const tipY = -coverTilt - 4 * s - turnLift * 9 * s;
    const ctrlX = turnCos * spread * 0.42 + f * turnLift * 6 * s;
    const ctrlY = -coverTilt - 9 * s - turnLift * 7 * s;
    ctx.beginPath();
    ctx.moveTo(0, 1 * s);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.quadraticCurveTo(ctrlX * 0.9, ctrlY + 3.5 * s, 0, 3.5 * s);
    ctx.closePath();
    ctx.fillStyle = "#FFFDF5";
    ctx.fill();
    if (style === "cel_outlined") {
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = Math.max(1.1, ow * 0.6);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Heavy faceted dark burden stone carried high across hunched shoulders (`climb_burden`),
 * or smoothly set down onto `floorY` in front of the believer (`set_down_burden_relief`).
 */
function drawBurdenStone(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
  action?: Sabr2DActionId,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.8, 2.8 * s);
  const r = 45 * s;
  const drop01 = clamp01(sk.phoneDim01);
  // For set_down_burden_relief, stone lowers cleanly in front of chest -> floorY (0% head overlap);
  // for climb_burden, stone stays perched heavily behind hunched shoulders.
  const isSetDown = action === "set_down_burden_relief";
  const startCx = isSetDown ? sk.pelvis.x + f * 52 * s : sk.shoulder.x - f * 24 * s;
  const startCy = isSetDown ? sk.pelvis.y - 46 * s : sk.shoulder.y - 36 * s;
  const floorCx = sk.anchorX + f * (isSetDown ? 74 : 64) * s;
  const floorCy = sk.floorY - r * 0.96;
  const cx = lerp(startCx, floorCx, drop01);
  const cy = lerp(startCy, floorCy, drop01);

  ctx.save();
  if (drop01 > 0.35 && style === "cel_outlined") {
    const shAlpha = (drop01 - 0.35) / 0.65;
    ctx.beginPath();
    ctx.ellipse(floorCx, sk.floorY - 6 * s, r * 1.05, 8 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(8, 12, 20, ${(0.28 * shAlpha).toFixed(3)})`;
    ctx.fill();
  }
  ctx.translate(cx, cy);
  ctx.rotate(f * drop01 * 0.24);

  const pts: Vec2[] = [
    { x: -r * 0.95, y: r * 0.12 },
    { x: -r * 0.78, y: -r * 0.68 },
    { x: -r * 0.12, y: -r * 0.96 },
    { x: r * 0.68, y: -r * 0.74 },
    { x: r * 0.96, y: -r * 0.04 },
    { x: r * 0.64, y: r * 0.72 },
    { x: -r * 0.14, y: r * 0.88 },
    { x: -r * 0.78, y: r * 0.62 },
  ];

  const traceRock = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
  };

  if (style === "void_glow") {
    ctx.shadowColor = "rgba(180, 195, 220, 0.35)";
    ctx.shadowBlur = 16 * s;
    traceRock();
    ctx.fillStyle = "rgba(74, 84, 102, 0.62)";
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 228, 245, 0.72)";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Base slate rock fill
  traceRock();
  ctx.fillStyle = "#3B424D";
  ctx.fill();

  // Faceted cel lighting clipped inside rock
  ctx.save();
  traceRock();
  ctx.clip();

  // Lit upper facet
  ctx.beginPath();
  ctx.moveTo(-r, -r);
  ctx.lineTo(r, -r);
  ctx.lineTo(r * 0.45, -r * 0.05);
  ctx.lineTo(-r * 0.28, -r * 0.18);
  ctx.closePath();
  ctx.fillStyle = "#545E6E";
  ctx.fill();

  // Deep lower-back shadow facet
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.15);
  ctx.lineTo(r * 0.1, r * 0.25);
  ctx.lineTo(r, r);
  ctx.lineTo(-r, r);
  ctx.closePath();
  ctx.fillStyle = "#252A33";
  ctx.fill();

  // Subtle rock fissure line
  ctx.beginPath();
  ctx.moveTo(-r * 0.15, -r * 0.55);
  ctx.lineTo(r * 0.12, -r * 0.15);
  ctx.lineTo(-r * 0.04, r * 0.28);
  ctx.strokeStyle = "rgba(11, 14, 20, 0.42)";
  ctx.lineWidth = Math.max(1.3, 1.8 * s);
  ctx.stroke();
  ctx.restore();

  // Bold ink outline
  traceRock();
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.restore();
}

/**
 * Cold blue glowing smartphone distraction (`turn_from_phone`), dimming as character turns away.
 */
function drawPhoneDistraction(
  ctx: any,
  hand: Vec2,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const brightness = 1 - sk.phoneDim01 * 0.85;
  const flicker = 0.9 + Math.sin(tSec * 6.5) * 0.1;
  const ow = Math.max(1.5, 2.2 * s);

  ctx.save();
  ctx.translate(hand.x + f * 5 * s, hand.y - 4 * s);
  ctx.rotate(f * lerp(-0.55, 0.25, sk.phoneDim01));

  // Harsh cool cyan-blue screen glow cone (fades out cleanly as character resolves!)
  if (brightness > 0.08) {
    const coneR = 68 * s * brightness;
    const glowGrad = ctx.createRadialGradient(-f * 6 * s, -4 * s, 2 * s, -f * 16 * s, -16 * s, coneR);
    glowGrad.addColorStop(0, `rgba(118, 198, 255, ${(0.52 * brightness * flicker).toFixed(3)})`);
    glowGrad.addColorStop(0.5, `rgba(64, 142, 245, ${(0.18 * brightness * flicker).toFixed(3)})`);
    glowGrad.addColorStop(1, "rgba(64, 142, 245, 0.0)");
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(-f * 10 * s, -10 * s, coneR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Phone chassis
  const pw = 10 * s;
  const ph = 24 * s;
  traceRoundedRect(ctx, -pw * 0.5, -ph * 0.5, pw, ph, 2.5 * s);
  ctx.fillStyle = "#171C26";
  ctx.fill();
  ctx.strokeStyle = style === "void_glow" ? "rgba(180, 210, 245, 0.72)" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Glowing blue screen strip on inner face
  const screenX = f > 0 ? -pw * 0.42 : pw * 0.08;
  ctx.fillStyle =
    brightness > 0.25
      ? `rgba(130, 206, 255, ${clamp01(brightness).toFixed(3)})`
      : "#2B3445";
  ctx.fillRect(screenX, -ph * 0.38, pw * 0.34, ph * 0.76);

  ctx.restore();
}

/**
 * Carved stone mosque Shadirvan ablution basin & brass water spout (`make_wudu_shadirvan`).
 */
function drawWuduBasinProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.6, 2.4 * s);
  const colX = sk.anchorX + f * 92 * s;
  const spoutX = sk.anchorX + f * 52 * s;
  const spoutY = sk.floorY - 228 * s;
  const basinX = sk.anchorX + f * 64 * s;
  const basinY = sk.floorY - 152 * s;
  const isVoid = style === "void_glow";

  ctx.save();

  // 1. Carved stone ablution pillar rising from floorY
  const colW = 28 * s;
  const colTopY = sk.floorY - 252 * s;
  traceRoundedRect(ctx, colX - colW * 0.5, colTopY, colW, 252 * s, 5 * s);
  ctx.fillStyle = isVoid ? "rgba(210, 224, 242, 0.26)" : "#D9D2C5";
  ctx.fill();
  ctx.strokeStyle = isVoid ? "rgba(235, 244, 255, 0.65)" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Pedestal base cap
  traceRoundedRect(ctx, colX - colW * 0.72, sk.floorY - 18 * s, colW * 1.44, 18 * s, 4 * s);
  ctx.fillStyle = isVoid ? "rgba(220, 232, 248, 0.34)" : "#C2B9AA";
  ctx.fill();
  ctx.stroke();

  // 2. Sculpted marble catch-basin below believer's washing hands
  ctx.beginPath();
  ctx.moveTo(basinX - 40 * s, basinY);
  ctx.lineTo(basinX + 40 * s, basinY);
  ctx.quadraticCurveTo(basinX + 34 * s, basinY + 34 * s, basinX, basinY + 36 * s);
  ctx.quadraticCurveTo(basinX - 34 * s, basinY + 34 * s, basinX - 40 * s, basinY);
  ctx.closePath();
  ctx.fillStyle = isVoid ? "rgba(225, 236, 250, 0.36)" : "#EAE4D8";
  ctx.fill();
  ctx.stroke();

  // Basin support bracket into pillar
  ctx.beginPath();
  ctx.moveTo(basinX + f * 10 * s, basinY + 32 * s);
  ctx.lineTo(colX - f * colW * 0.5, basinY + 46 * s);
  ctx.lineTo(colX - f * colW * 0.5, basinY + 14 * s);
  ctx.closePath();
  ctx.fillStyle = isVoid ? "rgba(200, 216, 238, 0.28)" : "#C6BEB0";
  ctx.fill();
  ctx.stroke();

  // 3. Curved burnished brass water tap / spout
  ctx.beginPath();
  ctx.moveTo(colX - f * colW * 0.45, spoutY - 8 * s);
  ctx.quadraticCurveTo(spoutX + f * 10 * s, spoutY - 12 * s, spoutX, spoutY + 4 * s);
  ctx.strokeStyle = isVoid ? "#F2D27A" : INK_COLOR;
  ctx.lineWidth = 9 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  if (!isVoid) {
    ctx.strokeStyle = "#D4A13E";
    ctx.lineWidth = 5 * s;
    ctx.stroke();
  }

  // 4. Crystal-clear animated Wudu water stream & sparkling droplets
  const shimmer = Math.sin(tSec * 14) * 1.8 * s;
  const waterGrad = ctx.createLinearGradient(spoutX, spoutY + 4 * s, spoutX, basinY);
  waterGrad.addColorStop(0, "rgba(210, 244, 255, 0.92)");
  waterGrad.addColorStop(0.55, "rgba(130, 214, 252, 0.82)");
  waterGrad.addColorStop(1, "rgba(195, 238, 255, 0.45)");
  ctx.beginPath();
  ctx.moveTo(spoutX - 3.2 * s, spoutY + 4 * s);
  ctx.quadraticCurveTo(spoutX + shimmer, (spoutY + basinY) * 0.5, spoutX - 4.8 * s, basinY - 2 * s);
  ctx.lineTo(spoutX + 4.8 * s, basinY - 2 * s);
  ctx.quadraticCurveTo(spoutX - shimmer, (spoutY + basinY) * 0.5, spoutX + 3.2 * s, spoutY + 4 * s);
  ctx.closePath();
  ctx.fillStyle = waterGrad;
  ctx.fill();

  // Sparkling water droplets splashing around hands & basin rim (smooth onset & decay = 0 pop)
  for (let i = 0; i < 5; i++) {
    const ph = (((tSec * 2.6 + i * 0.21) % 1) + 1) % 1;
    const side = i % 2 === 0 ? 1 : -1;
    const dx = spoutX + side * (6 + ph * 18) * s;
    const dy = sk.frontHand.y - 6 * s + ph * ph * 34 * s;
    const onset = Math.sin(Math.min(1, ph / 0.14) * Math.PI * 0.5);
    ctx.beginPath();
    ctx.arc(dx, dy, (2.6 - ph * 1.3) * s, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(218, 246, 255, ${(0.85 * onset * (1 - ph)).toFixed(3)})`;
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Ornate carved cedar & brass Sadaqah charity chest with glowing golden coin (`give_sadaqah_chest`).
 */
function drawSadaqahBoxProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  beatProgress01: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.6, 2.4 * s);
  const isVoid = style === "void_glow";
  const chestX = sk.anchorX + f * 78 * s;
  const pedestalH = 148 * s;
  const boxW = 54 * s;
  const boxH = 48 * s;
  const slotY = sk.floorY - pedestalH - boxH;

  ctx.save();

  // 1. Carved wooden pedestal column grounded on floorY
  const colW = 24 * s;
  traceRoundedRect(ctx, chestX - colW * 0.5, sk.floorY - pedestalH, colW, pedestalH, 4 * s);
  ctx.fillStyle = isVoid ? "rgba(180, 146, 104, 0.36)" : "#5C3A21";
  ctx.fill();
  ctx.strokeStyle = isVoid ? "rgba(238, 206, 142, 0.68)" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  traceRoundedRect(ctx, chestX - colW * 0.9, sk.floorY - 16 * s, colW * 1.8, 16 * s, 4 * s);
  ctx.fillStyle = isVoid ? "rgba(198, 162, 114, 0.44)" : "#472B17";
  ctx.fill();
  ctx.stroke();

  // 2. Glowing golden coin dropping cleanly from hand into chest slot BEFORE box front wall clips it!
  const dropPhase = clamp01((beatProgress01 - 0.46) / 0.28);
  if (dropPhase < 0.98) {
    const coinX = lerp(sk.frontHand.x + f * 6 * s, chestX, smoothstep(clamp01(beatProgress01 / 0.48)));
    const coinStartY = sk.frontHand.y - 2 * s;
    const coinY =
      beatProgress01 < 0.46
        ? coinStartY
        : lerp(coinStartY, slotY + 14 * s, dropPhase * dropPhase);
    const glowR = 26 * s;
    const g = ctx.createRadialGradient(coinX, coinY, 2 * s, coinX, coinY, glowR);
    g.addColorStop(0, "rgba(255, 238, 164, 0.72)");
    g.addColorStop(1, "rgba(245, 194, 76, 0.0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(coinX, coinY, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(coinX, coinY, 7.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = "#F7C948";
    ctx.fill();
    ctx.strokeStyle = isVoid ? "#FFF4C8" : INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.7);
    ctx.stroke();
  }

  // 3. Ornate cedar & burnished brass Sadaqah chest body (covers dropping coin as it enters slot!)
  traceRoundedRect(ctx, chestX - boxW * 0.5, slotY, boxW, boxH, 6 * s);
  ctx.fillStyle = isVoid ? "rgba(132, 92, 54, 0.78)" : "#754827";
  ctx.fill();
  ctx.strokeStyle = isVoid ? "rgba(244, 210, 134, 0.85)" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.stroke();

  // Brass corner bands & geometric 8-point star rosette (zero text/calligraphy!)
  ctx.fillStyle = "#DFA93E";
  ctx.fillRect(chestX - boxW * 0.48, slotY + 4 * s, boxW * 0.96, 5 * s);
  ctx.fillRect(chestX - boxW * 0.48, slotY + boxH - 9 * s, boxW * 0.96, 5 * s);

  const starY = slotY + boxH * 0.5;
  const sr = 8.5 * s;
  ctx.save();
  ctx.translate(chestX, starY);
  ctx.fillStyle = "#F0C35B";
  ctx.fillRect(-sr * 0.7, -sr * 0.7, sr * 1.4, sr * 1.4);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-sr * 0.7, -sr * 0.7, sr * 1.4, sr * 1.4);
  ctx.restore();

  // Top coin slot lip & warm barakah glow pulse after coin drops
  traceRoundedRect(ctx, chestX - 13 * s, slotY - 3 * s, 26 * s, 5 * s, 2 * s);
  ctx.fillStyle = "#24150B";
  ctx.fill();

  if (beatProgress01 > 0.55) {
    const pulse = Math.sin(clamp01((beatProgress01 - 0.55) / 0.42) * Math.PI);
    const haloR = (38 + Math.sin(tSec * 4) * 4) * s * pulse;
    if (haloR > 2) {
      const hg = ctx.createRadialGradient(chestX, slotY - 4 * s, 2 * s, chestX, slotY - 8 * s, haloR);
      hg.addColorStop(0, `rgba(255, 240, 178, ${(0.58 * pulse).toFixed(3)})`);
      hg.addColorStop(1, "rgba(255, 214, 110, 0.0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(chestX, slotY - 6 * s, haloR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Second faceless cloaked Muslim brother seated humbly on a courtyard bench,
 * receiving the hero's comforting hand on his shoulder (`console_brother_shoulder`).
 */
function drawBrotherCompanionProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  beatProgress01: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const comfort01 = rangeT(beatProgress01, 0.32, 0.88);
  const breath = Math.sin(tSec * 1.9 + 0.9) * 1.5 * s;

  // Seated brother facing toward hero (-f) on a low stone bench at anchorX + f * 96 * s
  const seatX = sk.anchorX + f * 96 * s;
  const benchTopY = sk.floorY - 76 * s;
  const pelvis: Vec2 = { x: seatX, y: benchTopY - 8 * s };
  // Bowed shoulder positioned directly beneath hero's comforting hand (anchorX + f * 56..62 * s, floorY - 210 * s)
  const shoulder: Vec2 = {
    x: seatX - f * lerp(34, 28, comfort01) * s,
    y: sk.floorY - lerp(196, 204, comfort01) * s + breath,
  };
  const headCenter: Vec2 = {
    x: shoulder.x - f * lerp(14, 7, comfort01) * s,
    y: shoulder.y - 31 * s,
  };
  const knee: Vec2 = { x: seatX - f * 42 * s, y: benchTopY + 4 * s };
  const ankle: Vec2 = { x: seatX - f * 38 * s, y: sk.floorY - 10 * s };
  const lapHand: Vec2 = { x: knee.x + f * 8 * s, y: knee.y - 10 * s };
  const elbow: Vec2 = {
    x: lerp(shoulder.x, lapHand.x, 0.45) + f * 12 * s,
    y: lerp(shoulder.y, lapHand.y, 0.55) + 8 * s,
  };

  ctx.save();

  // 1. Low stone courtyard bench beneath seated brother
  const benchW = 74 * s;
  if (!isVoid) {
    ctx.beginPath();
    ctx.ellipse(seatX - f * 10 * s, sk.floorY + 2 * s, 58 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(8, 12, 20, 0.28)";
    ctx.fill();
  }
  ctx.fillStyle = isVoid ? "rgba(200, 214, 236, 0.25)" : "#8C857B";
  ctx.strokeStyle = isVoid ? "rgba(232, 242, 255, 0.55)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.5, ow * 0.85);
  traceRoundedRect(ctx, seatX - benchW * 0.45, benchTopY + 10 * s, 14 * s, 66 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, seatX + benchW * 0.32, benchTopY + 10 * s, 14 * s, 66 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  traceRoundedRect(ctx, seatX - benchW * 0.55, benchTopY, benchW * 1.1, 13 * s, 4 * s);
  ctx.fillStyle = isVoid ? "rgba(220, 232, 248, 0.35)" : "#B5ADA0";
  ctx.fill();
  ctx.stroke();

  // 2. Seated brother's lower ankle & shoe
  const heel: Vec2 = { x: ankle.x + f * 5 * s, y: sk.floorY - 5 * s };
  const toe: Vec2 = { x: ankle.x - f * 20 * s, y: sk.floorY - 5 * s };
  if (isVoid) {
    ctx.fillStyle = "rgba(232, 240, 252, 0.86)";
    ctx.beginPath();
    appendTaperedCapsule(ctx, heel, sk.legAnkleR * 0.85, toe, sk.legAnkleR * 0.68);
    ctx.fill();
  } else {
    drawCelFootwear(ctx, ankle, heel, toe, sk.footRadius * 0.94, ow, false, false);
  }

  // 3. Modest emerald-slate flowing thobe draped over seated brother's knees
  const pal = GARMENT_PALETTES.emerald;
  const traceBrotherThobe = () => {
    ctx.beginPath();
    ctx.moveTo(shoulder.x + f * 12 * s, shoulder.y - 4 * s);
    ctx.quadraticCurveTo(pelvis.x + f * 20 * s, lerp(shoulder.y, pelvis.y, 0.55), pelvis.x + f * 16 * s, pelvis.y + 8 * s);
    ctx.quadraticCurveTo(seatX - f * 6 * s, sk.floorY - 18 * s, ankle.x + f * 14 * s, sk.floorY - 18 * s);
    ctx.lineTo(ankle.x - f * 14 * s, sk.floorY - 18 * s);
    ctx.quadraticCurveTo(knee.x - f * 16 * s, knee.y, knee.x - f * 8 * s, knee.y - 12 * s);
    ctx.quadraticCurveTo(lerp(knee.x, shoulder.x, 0.5), lerp(knee.y, shoulder.y, 0.55), shoulder.x - f * 11 * s, shoulder.y + 2 * s);
    ctx.closePath();
  };

  if (isVoid) {
    ctx.shadowColor = "rgba(235, 245, 255, 0.52)";
    ctx.shadowBlur = 16 * s;
    traceBrotherThobe();
    ctx.fillStyle = "rgba(236, 244, 255, 0.88)";
    ctx.fill();
    ctx.shadowBlur = 0;
  } else {
    traceBrotherThobe();
    ctx.fillStyle = pal.main;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = pal.shadow;
    ctx.fillRect(seatX - 4 * s, shoulder.y - 10 * s, 60 * s * f, 220 * s);
    ctx.restore();
    traceBrotherThobe();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // 4. Faceless smooth head + teal Kufi cap (100% Salafi Halal — zero facial features!)
  const headTilt = -f * lerp(0.38, 0.16, comfort01);
  ctx.save();
  ctx.translate(headCenter.x, headCenter.y);
  ctx.rotate(headTilt);
  ctx.beginPath();
  ctx.ellipse(0, 0, sk.headRx * 0.95, sk.headRy * 0.95, 0, 0, Math.PI * 2);
  ctx.fillStyle = isVoid ? VOID_PALETTE.coreFill : CEL_PALETTE.frontFill;
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.stroke();
  }
  // Fitted teal Kufi cap on seated brother
  const kPal = KUFI_COLORS.teal;
  const rx = sk.headRx * 0.93;
  const ry = sk.headRy * 0.93;
  ctx.beginPath();
  ctx.moveTo(-rx, -ry * 0.34);
  ctx.quadraticCurveTo(0, -ry * 0.2, rx, -ry * 0.34);
  ctx.quadraticCurveTo(rx * 0.88, -ry * 1.12, 0, -ry * 1.14);
  ctx.quadraticCurveTo(-rx * 0.88, -ry * 1.12, -rx, -ry * 0.34);
  ctx.closePath();
  ctx.fillStyle = kPal.base;
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.stroke();
  }
  ctx.restore();

  // 5. Seated brother's draped sleeve resting humbly on his knee
  if (isVoid) {
    ctx.fillStyle = VOID_PALETTE.coreFill;
    ctx.beginPath();
    appendTaperedCapsule(ctx, shoulder, sk.armShoulderR * 1.15, elbow, sk.armElbowR * 1.2);
    ctx.fill();
    ctx.beginPath();
    appendTaperedCapsule(ctx, elbow, sk.armElbowR * 1.2, lapHand, sk.armHandR * 0.95);
    ctx.fill();
  } else {
    drawCelTwoBoneLimb(
      ctx,
      shoulder,
      elbow,
      lapHand,
      sk.armShoulderR * 1.22,
      sk.armElbowR * 1.32,
      sk.armHandR * 1.08,
      ow,
      pal.main,
      pal.shadow,
      pal.rim,
      -f as 1 | -1,
    );
  }

  ctx.restore();
}

/**
 * Low carved walnut scholar's writing desk (`pishtakhta`), parchment scroll, beeswax candle,
 * and reed `qalam` pen held in the believer's writing hand (`write_reflection_qalam`).
 */
function drawScholarDeskProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.5, 2.3 * s);
  const isVoid = style === "void_glow";
  const deskX = sk.anchorX + f * 68 * s;
  const deskW = 86 * s;
  const deskTopY = sk.floorY - 54 * s;

  ctx.save();

  // 1. Warm candlelight radial glow over the scholar's parchment
  const candleX = deskX + f * 30 * s;
  const candleTopY = deskTopY - 24 * s;
  const flicker = 1 + Math.sin(tSec * 7.4) * 0.06;
  const cg = ctx.createRadialGradient(candleX, candleTopY - 6 * s, 2 * s, deskX, deskTopY - 12 * s, 92 * s * flicker);
  cg.addColorStop(0, "rgba(255, 236, 174, 0.56)");
  cg.addColorStop(0.5, "rgba(244, 194, 96, 0.18)");
  cg.addColorStop(1, "rgba(244, 194, 96, 0.0)");
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(deskX, deskTopY - 12 * s, 92 * s * flicker, 0, Math.PI * 2);
  ctx.fill();

  // 2. Carved walnut low floor desk grounded on floorY
  ctx.fillStyle = isVoid ? "rgba(182, 144, 102, 0.46)" : "#56351E";
  ctx.strokeStyle = isVoid ? "rgba(236, 206, 152, 0.72)" : INK_COLOR;
  ctx.lineWidth = ow;
  traceRoundedRect(ctx, deskX - deskW * 0.44, deskTopY + 9 * s, 12 * s, 45 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, deskX + deskW * 0.32, deskTopY + 9 * s, 12 * s, 45 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  traceRoundedRect(ctx, deskX - deskW * 0.5, deskTopY, deskW, 11 * s, 3.5 * s);
  ctx.fillStyle = isVoid ? "rgba(204, 164, 118, 0.62)" : "#734728";
  ctx.fill();
  ctx.stroke();

  // 3. Unrolled ivory parchment scroll resting atop desk
  const scrollX = deskX - f * 8 * s;
  traceRoundedRect(ctx, scrollX - 26 * s, deskTopY - 5.5 * s, 52 * s, 6.5 * s, 2.5 * s);
  ctx.fillStyle = "#FCF4DF";
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.65);
    ctx.stroke();
  }

  // Beeswax pillar candle at far corner of desk
  traceRoundedRect(ctx, candleX - 5 * s, candleTopY, 10 * s, 24 * s, 2.5 * s);
  ctx.fillStyle = "#F5EAD0";
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.65);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(candleX, candleTopY - 6 * s, 3.6 * s, 6.5 * s * flicker, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#FFD166";
  ctx.fill();

  // 4. Tapered dark-reed Qalam pen held in frontHand touching the parchment
  const nibX = sk.frontHand.x + f * 7 * s;
  const nibY = deskTopY - 4 * s;
  const tailX = sk.frontHand.x - f * 14 * s;
  const tailY = sk.frontHand.y - 26 * s;
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(nibX, nibY);
  ctx.strokeStyle = isVoid ? "#F3D285" : "#3B2212";
  ctx.lineWidth = Math.max(2.4, 3.6 * s);
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.restore();
}

/**
 * Carved olive-wood traveler's walking staff planted firmly on `floorY` (`gaze_horizon_contemplate`).
 */
function drawWalkingStaffProp(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.5, 2.3 * s);
  const isVoid = style === "void_glow";
  const grip = sk.frontHand;
  const baseX = grip.x + f * 9 * s;
  const baseY = sk.floorY - 2 * s;
  const topX = grip.x - f * 4 * s;
  const topY = grip.y - 44 * s;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(topX, topY);
  ctx.quadraticCurveTo(topX - f * 4 * s, topY - 12 * s, topX + f * 8 * s, topY - 14 * s);
  ctx.strokeStyle = isVoid ? "rgba(244, 224, 178, 0.88)" : INK_COLOR;
  ctx.lineWidth = 8.6 * s;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();

  if (!isVoid) {
    ctx.strokeStyle = "#7D502D";
    ctx.lineWidth = 4.6 * s;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Low hammered-brass hospitality tray with two tea glasses + vertical brass teapot pouring amber tea
 * (`pour_tea_hospitality` — geometric teapot, zero Aladdin/genie lamp shape!).
 */
function drawHospitalityTrayProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.1 * s);
  const isVoid = style === "void_glow";
  const pour01 = clamp01(sk.mushafTurn01);
  const trayX = sk.anchorX + f * 86 * s;
  const trayY = sk.floorY - 16 * s;

  ctx.save();

  // 1. Low brass tray stand on floorY
  ctx.fillStyle = isVoid ? "rgba(238, 204, 124, 0.65)" : "#D59F3B";
  ctx.strokeStyle = isVoid ? "rgba(255, 236, 178, 0.85)" : INK_COLOR;
  ctx.lineWidth = ow;
  traceRoundedRect(ctx, trayX - 30 * s, trayY + 6 * s, 8 * s, 10 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, trayX + 22 * s, trayY + 6 * s, 8 * s, 10 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, trayX - 38 * s, trayY, 76 * s, 7 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // 2. Two delicate clear tea glasses (`istikan`) on the tray
  const cup1X = trayX - f * 13 * s;
  const cup2X = trayX + f * 14 * s;
  for (const [idx, cx] of [[0, cup1X], [1, cup2X]] as const) {
    const fillLevel = idx === 0 ? lerp(0.35, 0.78, pour01) : 0.68;
    const cupH = 19 * s;
    const cupW = 12 * s;
    const cy = trayY - cupH;
    traceRoundedRect(ctx, cx - cupW * 0.5, cy, cupW, cupH, 2.5 * s);
    ctx.fillStyle = "rgba(235, 246, 255, 0.42)";
    ctx.fill();
    // Warm amber tea inside glass
    const teaH = cupH * fillLevel;
    traceRoundedRect(ctx, cx - cupW * 0.4, trayY - teaH - 1.5 * s, cupW * 0.8, teaH, 1.8 * s);
    ctx.fillStyle = "#C96A1B";
    ctx.fill();
    traceRoundedRect(ctx, cx - cupW * 0.5, cy, cupW, cupH, 2.5 * s);
    ctx.strokeStyle = isVoid ? "rgba(255, 246, 224, 0.8)" : INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.65);
    ctx.stroke();

    // Gentle warm steam wisp
    const steamOff = Math.sin(tSec * 3.2 + idx * 1.4) * 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 3 * s);
    ctx.quadraticCurveTo(cx + steamOff, cy - 11 * s, cx - steamOff * 0.6, cy - 19 * s);
    ctx.strokeStyle = "rgba(255, 248, 234, 0.45)";
    ctx.lineWidth = 1.6 * s;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  // 3. Tall vertical brass teapot (`chaynik`) held by handle at sk.frontHand
  const potX = sk.frontHand.x + f * 12 * s;
  const potY = sk.frontHand.y + 4 * s;
  const tilt = f * (0.18 + pour01 * 0.56);
  const spoutTipWorld: Vec2 = {
    x: potX + Math.cos(tilt) * f * 22 * s - Math.sin(tilt) * (-8 * s),
    y: potY + Math.sin(tilt) * f * 22 * s + Math.cos(tilt) * (-8 * s),
  };

  if (pour01 > 0.14) {
    ctx.beginPath();
    ctx.moveTo(spoutTipWorld.x, spoutTipWorld.y);
    ctx.quadraticCurveTo(
      lerp(spoutTipWorld.x, cup1X, 0.65),
      lerp(spoutTipWorld.y, trayY - 18 * s, 0.35),
      cup1X,
      trayY - 15 * s,
    );
    ctx.strokeStyle = "rgba(216, 118, 28, 0.88)";
    ctx.lineWidth = 3.2 * s;
    ctx.lineCap = "round";
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(potX, potY);
  ctx.rotate(tilt);
  // Handle loop toward hand
  ctx.beginPath();
  ctx.arc(-f * 11 * s, 0, 8 * s, 0, Math.PI * 2);
  ctx.strokeStyle = isVoid ? "#F4D37E" : INK_COLOR;
  ctx.lineWidth = 3.4 * s;
  ctx.stroke();
  // Vertical spout
  ctx.beginPath();
  ctx.moveTo(f * 9 * s, 4 * s);
  ctx.lineTo(f * 22 * s, -8 * s);
  ctx.lineWidth = 5 * s;
  ctx.lineCap = "round";
  ctx.stroke();
  if (!isVoid) {
    ctx.strokeStyle = "#DDA63E";
    ctx.lineWidth = 2.6 * s;
    ctx.stroke();
  }
  // Tall cylindrical/pear brass body + domed lid
  traceRoundedRect(ctx, -11 * s, -15 * s, 22 * s, 28 * s, 7 * s);
  ctx.fillStyle = isVoid ? "#F0CA6D" : "#DDA63E";
  ctx.fill();
  ctx.strokeStyle = isVoid ? "#FFF3C8" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -17 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.fillStyle = "#F7D77E";
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Rich soil mound & growing young emerald olive sapling (`plant_olive_sapling`).
 */
function drawOliveSaplingProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.1 * s);
  const isVoid = style === "void_glow";
  const grow01 = clamp01(sk.mushafTurn01);
  const sapX = sk.anchorX + f * 66 * s;
  const baseY = sk.floorY;
  const sway = Math.sin(tSec * 2.4) * 4.5 * s;
  const stemH = lerp(52, 92, grow01) * s;

  ctx.save();

  // Soft emerald-gold life halo around growing sapling
  const haloR = (48 + grow01 * 24) * s;
  const hg = ctx.createRadialGradient(sapX, baseY - stemH * 0.55, 4 * s, sapX, baseY - stemH * 0.55, haloR);
  hg.addColorStop(0, "rgba(154, 232, 168, 0.34)");
  hg.addColorStop(1, "rgba(154, 232, 168, 0.0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(sapX, baseY - stemH * 0.55, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Young sapling stem
  const tipX = sapX + sway;
  const tipY = baseY - stemH;
  ctx.beginPath();
  ctx.moveTo(sapX, baseY - 6 * s);
  ctx.quadraticCurveTo(sapX + sway * 0.4, baseY - stemH * 0.5, tipX, tipY);
  ctx.strokeStyle = isVoid ? "#CBEBD0" : "#4E6E3A";
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = "round";
  ctx.stroke();

  // Paired silver-emerald olive leaves along stem
  const leafPairs = [
    { u: 0.42, side: -1, len: 18 },
    { u: 0.54, side: 1, len: 19 },
    { u: 0.72, side: -1, len: 17 },
    { u: 0.84, side: 1, len: 17 },
    { u: 1.0, side: 0, len: 16 },
  ];
  for (const lf of leafPairs) {
    const lx = lerp(sapX, tipX, lf.u);
    const ly = lerp(baseY - 6 * s, tipY, lf.u);
    const ang = lf.side === 0 ? -Math.PI * 0.5 : lf.side > 0 ? -0.55 : -Math.PI + 0.55;
    const len = lf.len * (0.75 + grow01 * 0.25) * s;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(len * 0.5, 0, len * 0.5, 5.2 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = lf.side >= 0 ? "#4C9A63" : "#387B4C";
    ctx.fill();
    if (!isVoid) {
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = Math.max(1.1, ow * 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Fresh dark-earth planting mound on floorY
  ctx.beginPath();
  ctx.moveTo(sapX - 28 * s, baseY + 2 * s);
  ctx.quadraticCurveTo(sapX, baseY - 18 * s, sapX + 28 * s, baseY + 2 * s);
  ctx.closePath();
  ctx.fillStyle = isVoid ? "rgba(165, 136, 104, 0.65)" : "#593E28";
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow * 0.8;
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Low carved cedar table with glazed ceramic bowl of Medina dates (`share_dates_iftar`).
 */
function drawDatesBowlProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.1 * s);
  const isVoid = style === "void_glow";
  const offer01 = clamp01(sk.mushafTurn01);
  const tableX = sk.anchorX + f * 58 * s;
  const tableY = sk.floorY - 18 * s;

  ctx.save();

  // Warm barakah glow around dates bowl (strictly low near floorY, far from blank head!)
  const haloR = (44 + offer01 * 18) * s;
  const hg = ctx.createRadialGradient(tableX, tableY - 14 * s, 4 * s, tableX, tableY - 14 * s, haloR);
  hg.addColorStop(0, "rgba(255, 214, 128, 0.36)");
  hg.addColorStop(1, "rgba(255, 214, 128, 0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(tableX, tableY - 14 * s, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Grounded low carved cedar hospitality table resting flush on floorY
  ctx.fillStyle = isVoid ? "#8E6538" : "#6D4728";
  ctx.strokeStyle = isVoid ? "rgba(255, 238, 196, 0.72)" : INK_COLOR;
  ctx.lineWidth = ow;
  traceRoundedRect(ctx, tableX - 30 * s, tableY + 6 * s, 9 * s, 12 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, tableX + 21 * s, tableY + 6 * s, 9 * s, 12 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, tableX - 38 * s, tableY, 76 * s, 7 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Glazed turquoise-and-gold ceramic bowl resting on table
  ctx.beginPath();
  ctx.moveTo(tableX - 24 * s, tableY - 15 * s);
  ctx.quadraticCurveTo(tableX - 20 * s, tableY + 1 * s, tableX, tableY + 1 * s);
  ctx.quadraticCurveTo(tableX + 20 * s, tableY + 1 * s, tableX + 24 * s, tableY - 15 * s);
  ctx.closePath();
  ctx.fillStyle = isVoid ? "#5EC2B7" : "#1F7A73";
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#E5BA63";
  ctx.fillRect(tableX - 24 * s, tableY - 17 * s, 48 * s, 3.2 * s);

  // Heap of glossy amber-mahogany Medina dates inside bowl
  const dates = [
    { dx: -13, dy: -18, rot: -0.25 },
    { dx: -4, dy: -20, rot: 0.1 },
    { dx: 6, dy: -19, rot: 0.28 },
    { dx: 14, dy: -17, rot: -0.18 },
    { dx: -8, dy: -24, rot: 0.15 },
    { dx: 2, dy: -25, rot: -0.12 },
  ];
  for (const dt of dates) {
    ctx.save();
    ctx.translate(tableX + dt.dx * s, tableY + dt.dy * s);
    ctx.rotate(dt.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2 * s, 3.8 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#5B2A14";
    ctx.fill();
    if (!isVoid) {
      ctx.strokeStyle = INK_COLOR;
      ctx.lineWidth = Math.max(1.0, ow * 0.55);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(-1.4 * s, -1.1 * s, 2.4 * s, 1.0 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#C97D3E";
    ctx.fill();
    ctx.restore();
  }

  // Offered date near extended front hand
  const handDateX = sk.frontHand.x + f * 7 * s;
  const handDateY = sk.frontHand.y - 3 * s + Math.sin(tSec * 2.5) * 1.2 * s;
  ctx.beginPath();
  ctx.ellipse(handDateX, handDateY, 6.5 * s, 4.0 * s, f * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = "#6B3117";
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.0, ow * 0.55);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Pure geometric brass astrolabe held forward at chest level (`study_celestial_astrolabe` — zero zodiac/occult symbols!).
 */
function drawBrassAstrolabeProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const sight01 = clamp01(sk.mushafTurn01);

  // Suspended cleanly below backHand in front of chest (well clear of blank head!)
  const ringX = sk.backHand.x + f * 8 * s;
  const ringY = sk.backHand.y + 4 * s;
  const cx = ringX;
  const cy = ringY + 25 * s;
  const outerR = 20 * s;

  ctx.save();

  // Subtle golden starlight aura around astrolabe disc
  const glowR = 38 * s * (1 + Math.sin(tSec * 2.4) * 0.08);
  const g = ctx.createRadialGradient(cx, cy, 3 * s, cx, cy, glowR);
  g.addColorStop(0, "rgba(255, 232, 158, 0.36)");
  g.addColorStop(1, "rgba(255, 232, 158, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Top suspension ring held by backHand
  ctx.strokeStyle = isVoid ? "#FFE69E" : "#D4A449";
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.arc(ringX, ringY, 5.2 * s, 0, Math.PI * 2);
  ctx.stroke();

  // Outer brass mater rim & recessed dark-lapis horizon plate
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = isVoid ? "#E8C36B" : "#D9A84E";
  ctx.fill();
  ctx.strokeStyle = isVoid ? "#FFF6D6" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, outerR * 0.76, 0, Math.PI * 2);
  ctx.fillStyle = isVoid ? "#1B2942" : "#1D2D44";
  ctx.fill();

  // Pure geometric altitude circles & meridian crosshairs
  ctx.strokeStyle = "rgba(245, 212, 128, 0.72)";
  ctx.lineWidth = Math.max(1.1, 1.5 * s);
  ctx.beginPath();
  ctx.arc(cx, cy + 2.5 * s, outerR * 0.46, 0, Math.PI * 2);
  ctx.moveTo(cx - outerR * 0.72, cy);
  ctx.lineTo(cx + outerR * 0.72, cy);
  ctx.moveTo(cx, cy - outerR * 0.72);
  ctx.lineTo(cx, cy + outerR * 0.72);
  ctx.stroke();

  // Rotating brass alidade sighting bar
  const ang = f * (-0.52 - sight01 * 0.38);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.strokeStyle = "#FFE69C";
  ctx.lineWidth = 3.0 * s;
  ctx.beginPath();
  ctx.moveTo(-outerR * 0.88, 0);
  ctx.lineTo(outerR * 0.88, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 2.8 * s, 0, Math.PI * 2);
  ctx.fillStyle = "#FFF5CC";
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Grounded dressed-stone wellhead with timber crossbeam, brass pulley, rope & brimming water bucket (`draw_well_water`).
 */
function drawWellBucketProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.1 * s);
  const isVoid = style === "void_glow";
  const lift01 = clamp01(sk.mushafTurn01);
  const ropeX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 3 * s;
  const wellX = ropeX + f * 12 * s;
  const baseY = sk.floorY;
  const rimY = baseY - 58 * s;
  const beamY = baseY - 236 * s;

  ctx.save();

  // Timber uprights & crossbeam supporting overhead pulley (grounded into stone wellhead!)
  ctx.fillStyle = isVoid ? "#8A6542" : "#5A3B22";
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 206, 0.65)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, wellX - 30 * s, beamY, 8 * s, rimY - beamY + 6 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, wellX + 22 * s, beamY, 8 * s, rimY - beamY + 6 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, ropeX - 18 * s, beamY - 7 * s, Math.abs(wellX - ropeX) + 52 * s, 10 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Brass pulley wheel directly above ropeX
  ctx.beginPath();
  ctx.arc(ropeX, beamY + 10 * s, 9 * s, 0, Math.PI * 2);
  ctx.fillStyle = "#D4A34A";
  ctx.fill();
  ctx.stroke();

  // Hemp rope from pulley through hands down to rising bucket
  const bucketTopY = lerp(rimY - 6 * s, rimY - 52 * s, lift01);
  ctx.strokeStyle = isVoid ? "#F2DDA6" : "#C8A165";
  ctx.lineWidth = 3.2 * s;
  ctx.beginPath();
  ctx.moveTo(ropeX, beamY + 10 * s);
  ctx.lineTo(ropeX, bucketTopY);
  ctx.stroke();

  // Rising cedar-and-brass water bucket brimming with turquoise spring water
  const bucketX = ropeX + Math.sin(tSec * 2.6) * 2.2 * s;
  ctx.strokeStyle = isVoid ? "#FFF2CC" : INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.beginPath();
  ctx.arc(bucketX, bucketTopY + 10 * s, 13 * s, Math.PI, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(bucketX - 14 * s, bucketTopY + 10 * s);
  ctx.lineTo(bucketX + 14 * s, bucketTopY + 10 * s);
  ctx.lineTo(bucketX + 11 * s, bucketTopY + 36 * s);
  ctx.lineTo(bucketX - 11 * s, bucketTopY + 36 * s);
  ctx.closePath();
  ctx.fillStyle = isVoid ? "#9C6E44" : "#7A4E2D";
  ctx.fill();
  ctx.stroke();

  // Brass hoops & glowing turquoise water surface at bucket rim
  ctx.fillStyle = "#DDA94B";
  ctx.fillRect(bucketX - 13 * s, bucketTopY + 16 * s, 26 * s, 3 * s);
  ctx.fillRect(bucketX - 12 * s, bucketTopY + 28 * s, 24 * s, 3 * s);
  ctx.beginPath();
  ctx.ellipse(bucketX, bucketTopY + 10 * s, 13 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#4FD1C5";
  ctx.fill();

  // Grounded dressed-stone wellhead masonry base flush on floorY (drawn in front of lower rope!)
  traceRoundedRect(ctx, wellX - 36 * s, rimY, 72 * s, baseY - rimY, 4 * s);
  ctx.fillStyle = isVoid ? "#5D697D" : "#64748B";
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, wellX - 40 * s, rimY - 7 * s, 80 * s, 10 * s, 4 * s);
  ctx.fillStyle = isVoid ? "#7D8CA3" : "#94A3B8";
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Natural ash-and-palm courtyard broom brushing flagstones along floorY (`sweep_sanctuary_courtyard`).
 */
function drawCourtyardBroomProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";

  // Straight handle vector passing cleanly from backHand through frontHand down toward floorY
  const topPt = { x: sk.backHand.x - f * 4 * s, y: sk.backHand.y - 14 * s };
  const midPt = sk.frontHand;
  const dx = midPt.x - topPt.x;
  const dy = Math.max(18 * s, midPt.y - topPt.y);
  const tToFloor = (sk.floorY - 22 * s - topPt.y) / dy;
  const neckX = topPt.x + dx * clamp(tToFloor, 1.4, 2.9);
  const neckY = sk.floorY - 24 * s;

  ctx.save();

  // Wooden broom shaft
  ctx.strokeStyle = isVoid ? "#E6CFA3" : "#8B5E34";
  ctx.lineWidth = 4.6 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(topPt.x, topPt.y);
  ctx.lineTo(neckX, neckY);
  ctx.stroke();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();
  }

  // Flared golden palm-fiber broom head resting flush on floorY
  const sweepBend = Math.sin(tSec * 3.2) * 5 * s;
  ctx.beginPath();
  ctx.moveTo(neckX - 6 * s, neckY);
  ctx.lineTo(neckX + 6 * s, neckY);
  ctx.quadraticCurveTo(neckX + 20 * s, sk.floorY - 8 * s, neckX + 22 * s + sweepBend, sk.floorY - 1 * s);
  ctx.lineTo(neckX - 18 * s + sweepBend, sk.floorY - 1 * s);
  ctx.quadraticCurveTo(neckX - 16 * s, sk.floorY - 8 * s, neckX - 6 * s, neckY);
  ctx.closePath();
  ctx.fillStyle = isVoid ? "#F2D28B" : "#C99A49";
  ctx.fill();
  ctx.strokeStyle = isVoid ? "#FFF4D2" : INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.stroke();

  // Brass binding ferrule
  ctx.fillStyle = "#B45309";
  ctx.fillRect(neckX - 7 * s, neckY - 2 * s, 14 * s, 5 * s);

  // Subtle swept golden leaf/dust motes gliding low along floorY
  ctx.fillStyle = "rgba(235, 184, 82, 0.75)";
  for (let m = 0; m < 3; m++) {
    const mx = neckX + f * (26 + m * 12) * s + sweepBend * 0.8;
    const my = sk.floorY - (4 + (m % 2) * 5) * s;
    ctx.beginPath();
    ctx.ellipse(mx, my, 4.2 * s, 2.2 * s, 0.3 * m, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Grounded carved-walnut & forged-brass Mizan balance scale settling into equilibrium (`weigh_just_balance`).
 */
function drawMizanScaleProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const settle01 = clamp01(sk.mushafTurn01);
  const cx = sk.anchorX + f * 68 * s;
  const baseY = sk.floorY;
  const fulcrumY = baseY - 196 * s;
  const tilt = f * (1 - settle01) * 0.22 + Math.sin(tSec * 2.2) * (1 - settle01) * 0.04;

  ctx.save();

  // Soft equilibrium glow centered strictly on the brass fulcrum
  const eqGlow = ctx.createRadialGradient(cx, fulcrumY, 3 * s, cx, fulcrumY, (32 + settle01 * 24) * s);
  eqGlow.addColorStop(0, `rgba(255, 232, 152, ${(0.22 + settle01 * 0.28).toFixed(3)})`);
  eqGlow.addColorStop(1, "rgba(255, 232, 152, 0)");
  ctx.fillStyle = eqGlow;
  ctx.beginPath();
  ctx.arc(cx, fulcrumY, (32 + settle01 * 24) * s, 0, Math.PI * 2);
  ctx.fill();

  // Grounded walnut-and-brass pedestal base flush on floorY + vertical column
  ctx.fillStyle = isVoid ? "#8C683E" : "#5C3D24";
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.72)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, cx - 24 * s, baseY - 13 * s, 48 * s, 13 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "#F2CE7E" : "#D4A44C";
  traceRoundedRect(ctx, cx - 5 * s, fulcrumY, 10 * s, baseY - 13 * s - fulcrumY, 2 * s);
  ctx.fill();
  ctx.stroke();

  // Forged-brass balance crossbar & twin suspended weighing pans
  const armLen = 34 * s;
  const lx = cx - Math.cos(tilt) * armLen;
  const ly = fulcrumY - Math.sin(tilt) * armLen;
  const rx = cx + Math.cos(tilt) * armLen;
  const ry = fulcrumY + Math.sin(tilt) * armLen;

  ctx.strokeStyle = isVoid ? "#FFF0B8" : "#E2B14C";
  ctx.lineWidth = 4.2 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  for (const [px, py] of [
    [lx, ly],
    [rx, ry],
  ]) {
    ctx.strokeStyle = isVoid ? "rgba(255, 238, 186, 0.85)" : "#8C6223";
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - 13 * s, py + 38 * s);
    ctx.moveTo(px, py);
    ctx.lineTo(px + 13 * s, py + 38 * s);
    ctx.stroke();

    ctx.fillStyle = isVoid ? "#FDE08D" : "#DDA94B";
    ctx.strokeStyle = isVoid ? "#FFF6D6" : INK_COLOR;
    ctx.lineWidth = ow * 0.75;
    ctx.beginPath();
    ctx.arc(px, py + 36 * s, 15 * s, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Central fulcrum boss
  ctx.fillStyle = "#FFF7D6";
  ctx.beginPath();
  ctx.arc(cx, fulcrumY, 5.5 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Grounded carved-limestone courtyard pillar with hexagonal brass mosque lantern (`light_courtyard_lantern`).
 */
function drawStandingStoneLanternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const kindle01 = clamp01(sk.mushafTurn01);
  const lx = sk.anchorX + f * 78 * s;
  const baseY = sk.floorY;
  const shaftTopY = baseY - 184 * s;
  const chamberMidY = shaftTopY - 28 * s;

  ctx.save();

  // Warm kindled lantern radiance positioned strictly on forward beacon chamber (clear of blank head!)
  const glowR = (28 + kindle01 * 56) * s * (1 + Math.sin(tSec * 3.1) * 0.05);
  const lg = ctx.createRadialGradient(lx, chamberMidY, 4 * s, lx, chamberMidY, glowR);
  lg.addColorStop(0, `rgba(255, 238, 172, ${(0.35 + kindle01 * 0.55).toFixed(3)})`);
  lg.addColorStop(0.55, `rgba(245, 182, 78, ${(0.12 + kindle01 * 0.24).toFixed(3)})`);
  lg.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(lx, chamberMidY, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Grounded dressed-limestone plinth & column shaft flush on floorY
  ctx.fillStyle = isVoid ? "#64748B" : "#78869B";
  ctx.strokeStyle = isVoid ? "rgba(241, 245, 249, 0.7)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, lx - 24 * s, baseY - 16 * s, 48 * s, 16 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, lx - 13 * s, shaftTopY, 26 * s, baseY - 16 * s - shaftTopY, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, lx - 20 * s, shaftTopY - 8 * s, 40 * s, 10 * s, 2 * s);
  ctx.fill();
  ctx.stroke();

  // Architectural hexagonal brass lantern chamber (0 Aladdin spout!)
  ctx.fillStyle = isVoid ? "#42301D" : "#2D2014";
  ctx.beginPath();
  ctx.moveTo(lx - 17 * s, shaftTopY - 8 * s);
  ctx.lineTo(lx - 21 * s, chamberMidY);
  ctx.lineTo(lx - 14 * s, shaftTopY - 52 * s);
  ctx.lineTo(lx, shaftTopY - 66 * s);
  ctx.lineTo(lx + 14 * s, shaftTopY - 52 * s);
  ctx.lineTo(lx + 21 * s, chamberMidY);
  ctx.lineTo(lx + 17 * s, shaftTopY - 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Illuminated glass pane inside hexagonal lantern
  ctx.fillStyle = kindle01 > 0.15 ? "#FFE89C" : "#94A3B8";
  traceRoundedRect(ctx, lx - 10 * s, shaftTopY - 46 * s, 20 * s, 30 * s, 2 * s);
  ctx.fill();

  ctx.restore();
}

/**
 * Handcrafted terracotta water ewer pouring cool spring water into a grounded stone basin (`pour_clay_jug_water`).
 */
function drawClayWaterPitcherProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const pour01 = clamp01(sk.mushafTurn01);
  const jx = (sk.backHand.x + sk.frontHand.x) * 0.5 + f * 6 * s;
  const jy = (sk.backHand.y + sk.frontHand.y) * 0.5 + 2 * s;
  const basinX = sk.anchorX + f * 76 * s;
  const baseY = sk.floorY;

  ctx.save();

  // Grounded carved-stone courtyard catch-basin resting flush on floorY
  ctx.fillStyle = isVoid ? "#5D6B82" : "#64748B";
  ctx.strokeStyle = isVoid ? "rgba(241, 245, 249, 0.7)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, basinX - 30 * s, baseY - 28 * s, 60 * s, 28 * s, 5 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#38BDF8";
  ctx.beginPath();
  ctx.ellipse(basinX, baseY - 27 * s, 25 * s, 4.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shimmering turquoise water stream from tilted spout into stone basin
  const tilt = f * (0.42 + pour01 * 0.48);
  const spoutX = jx + Math.sin(tilt) * 24 * s + f * 6 * s;
  const spoutY = jy - Math.cos(tilt) * 18 * s + 6 * s;
  if (pour01 > 0.08) {
    ctx.strokeStyle = isVoid ? "#A5F3FC" : "#38BDF8";
    ctx.lineWidth = (3.2 + pour01 * 2.2) * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo(
      lerp(spoutX, basinX, 0.55) + Math.sin(tSec * 7) * 1.6 * s,
      lerp(spoutY, baseY - 28 * s, 0.45),
      basinX,
      baseY - 27 * s,
    );
    ctx.stroke();
  }

  // Tilted handcrafted terracotta clay water pitcher
  ctx.save();
  ctx.translate(jx, jy);
  ctx.rotate(tilt);
  ctx.fillStyle = isVoid ? "#D98A5C" : "#B4532A";
  ctx.strokeStyle = isVoid ? "#FFF0D6" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.ellipse(0, 4 * s, 14 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, -6 * s, -22 * s, 12 * s, 12 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  // Turquoise glazed ceramic shoulder band
  ctx.fillStyle = "#14B8A6";
  ctx.fillRect(-12 * s, -2 * s, 24 * s, 5 * s);
  ctx.restore();

  ctx.restore();
}

/**
 * Grounded low carved-cedar lectern holding a gilded morocco-leather Islamic manuscript folio (`bind_leather_manuscript`).
 */
function drawManuscriptFolioProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const clasp01 = clamp01(sk.mushafTurn01);
  const tableX = sk.anchorX + f * 56 * s;
  const tableY = sk.floorY - 20 * s;

  ctx.save();

  // Grounded low carved-cedar bookbinder lectern flush on floorY
  ctx.fillStyle = isVoid ? "#8E6538" : "#6B4423";
  ctx.strokeStyle = isVoid ? "rgba(255, 238, 196, 0.72)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, tableX - 30 * s, tableY + 6 * s, 9 * s, 14 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, tableX + 21 * s, tableY + 6 * s, 9 * s, 14 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, tableX - 36 * s, tableY, 72 * s, 7 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Cream parchment text block resting on lectern
  ctx.fillStyle = "#FEF3C7";
  traceRoundedRect(ctx, tableX - 24 * s, tableY - 12 * s, 48 * s, 12 * s, 2 * s);
  ctx.fill();
  ctx.stroke();

  // Burgundy morocco-leather spine & upper gilded cover closing smoothly toward clasp
  const coverLiftAngle = f * lerp(-0.42, -0.04, clasp01);
  ctx.save();
  ctx.translate(tableX - f * 24 * s, tableY - 12 * s);
  ctx.rotate(coverLiftAngle);
  ctx.fillStyle = isVoid ? "#991B1B" : "#7F1D1D";
  traceRoundedRect(ctx, f === 1 ? 0 : -48 * s, -5 * s, 48 * s, 5 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  // Gilded center medallion strip on leather board
  ctx.fillStyle = "#FACC15";
  ctx.fillRect(f === 1 ? 16 * s : -32 * s, -4 * s, 16 * s, 3 * s);
  ctx.restore();

  ctx.restore();
}

/**
 * Woven emerald-and-gold prayer mat smoothly unrolling flush along floorY (`unroll_prayer_rug`).
 */
function drawRolledPrayerMatProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const unroll01 = clamp01(sk.mushafTurn01);
  const startX = sk.anchorX + f * 18 * s;
  const matLen = lerp(24, 118, unroll01) * s;
  const endX = startX + f * matLen;
  const baseY = sk.floorY;

  ctx.save();
  // Unrolled emerald prayer rug flat along floorY
  ctx.fillStyle = isVoid ? "#0F766E" : "#065F46";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  const leftX = Math.min(startX, endX);
  traceRoundedRect(ctx, leftX, baseY - 8 * s, matLen, 8 * s, 2 * s);
  ctx.fill();
  ctx.stroke();

  // Golden woven border stripe along mat edge
  ctx.fillStyle = "#EAB308";
  ctx.fillRect(leftX + 6 * s, baseY - 6 * s, Math.max(4 * s, matLen - 12 * s), 3 * s);

  // Remaining rolled cylinder at leading edge shrinking smoothly as mat unrolls
  const rollR = lerp(13, 5.5, unroll01) * s;
  ctx.fillStyle = isVoid ? "#10B981" : "#047857";
  ctx.beginPath();
  ctx.arc(endX, baseY - rollR, rollR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FDE68A";
  ctx.beginPath();
  ctx.arc(endX, baseY - rollR, rollR * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Low carved-cedar lantern stand with hexagonal brass chamber brightening cleanly (`tend_lantern_wick`).
 */
function drawBrassLanternStandProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const trim01 = clamp01(sk.mushafTurn01);
  const lx = sk.anchorX + f * 62 * s;
  const baseY = sk.floorY;
  const standTopY = baseY - 30 * s;
  const chamberMidY = standTopY - 26 * s;

  ctx.save();
  // Radiant golden flame halo strictly on forward lantern chamber (far below blank head!)
  const glowR = (24 + trim01 * 58) * s * (1 + Math.sin(tSec * 3.4) * 0.06);
  const g = ctx.createRadialGradient(lx, chamberMidY, 4 * s, lx, chamberMidY, glowR);
  g.addColorStop(0, `rgba(255, 240, 175, ${(0.42 + trim01 * 0.52).toFixed(3)})`);
  g.addColorStop(0.52, `rgba(245, 182, 78, ${(0.14 + trim01 * 0.24).toFixed(3)})`);
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, chamberMidY, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Grounded low hexagonal cedar stand flush on floorY
  ctx.fillStyle = isVoid ? "#8C6239" : "#6B4423";
  ctx.strokeStyle = isVoid ? "rgba(255, 238, 196, 0.72)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, lx - 24 * s, standTopY, 48 * s, 30 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Architectural brass lantern resting cleanly atop stand (0 Aladdin spout!)
  ctx.fillStyle = isVoid ? "#42301D" : "#2D2014";
  ctx.beginPath();
  ctx.moveTo(lx - 15 * s, standTopY);
  ctx.lineTo(lx - 18 * s, chamberMidY);
  ctx.lineTo(lx - 12 * s, standTopY - 46 * s);
  ctx.lineTo(lx, standTopY - 58 * s);
  ctx.lineTo(lx + 12 * s, standTopY - 46 * s);
  ctx.lineTo(lx + 18 * s, chamberMidY);
  ctx.lineTo(lx + 15 * s, standTopY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFE89C";
  traceRoundedRect(ctx, lx - 9 * s, standTopY - 40 * s, 18 * s, 26 * s, 2 * s);
  ctx.fill();
  ctx.restore();
}

/**
 * Handheld engraved brass Qibla compass with settling golden needle at chest height (`inspect_compass_qibla`).
 */
function drawQiblaCompassProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const lock01 = clamp01(sk.mushafTurn01);
  const cx = (sk.backHand.x + sk.frontHand.x) * 0.5 + f * 6 * s;
  const cy = (sk.backHand.y + sk.frontHand.y) * 0.5 - 4 * s;
  const r = 17 * s;

  ctx.save();
  // Engraved brass compass bezel held cleanly in cupped hands
  ctx.fillStyle = isVoid ? "#E6BD63" : "#C99A42";
  ctx.strokeStyle = isVoid ? "#FFFBEB" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Deep lapis compass dial face
  ctx.fillStyle = "#0F295C";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
  ctx.fill();

  // Damping golden compass needle locking smoothly toward Qibla direction
  const wobble = Math.exp(-lock01 * 3.4) * Math.sin(tSec * 7.5) * 0.75;
  const ang = -0.55 * f + wobble;
  ctx.strokeStyle = "#FEF08A";
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(ang) * r * 0.52, cy - Math.sin(ang) * r * 0.52);
  ctx.lineTo(cx + Math.cos(ang) * r * 0.62, cy + Math.sin(ang) * r * 0.62);
  ctx.stroke();
  ctx.restore();
}

/**
 * Grounded woven wicker harvest basket filled with green & deep-violet olives (`harvest_olive_basket`).
 */
function drawOliveHarvestBasketProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const bx = sk.anchorX + f * 66 * s;
  const baseY = sk.floorY;

  ctx.save();
  // Grounded tapered woven wicker basket flush on floorY
  ctx.fillStyle = isVoid ? "#B98B4E" : "#9A6B38";
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.78)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.moveTo(bx - 24 * s, baseY);
  ctx.lineTo(bx - 30 * s, baseY - 38 * s);
  ctx.lineTo(bx + 30 * s, baseY - 38 * s);
  ctx.lineTo(bx + 24 * s, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Woven horizontal rim band
  ctx.fillStyle = "#D4A359";
  traceRoundedRect(ctx, bx - 32 * s, baseY - 43 * s, 64 * s, 8 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Heaped ripe green & deep-plum olives mounded cleanly inside basket
  const olives: Array<[number, number, string]> = [
    [-16, -45, "#4D7C0F"],
    [-6, -49, "#65A30D"],
    [6, -48, "#3F6212"],
    [16, -45, "#4C1D95"],
    [0, -43, "#65A30D"],
  ];
  for (const [ox, oy, col] of olives) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(bx + ox * s, baseY + oy * s, 6.5 * s, 4.5 * s, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Grounded carved folding walnut Quran stand / rahle (`carve_wooden_rahle`).
 */
function drawCarvedRahleStandProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const rx = sk.anchorX + f * 58 * s;
  const baseY = sk.floorY;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.8)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;

  // Crossed X-frame carved walnut stand flush on floorY
  ctx.fillStyle = isVoid ? "#9A6B3F" : "#6F4422";
  ctx.beginPath();
  ctx.moveTo(rx - 28 * s, baseY);
  ctx.lineTo(rx - 18 * s, baseY);
  ctx.lineTo(rx + 26 * s, baseY - 46 * s);
  ctx.lineTo(rx + 18 * s, baseY - 52 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "#B57F4D" : "#87552C";
  ctx.beginPath();
  ctx.moveTo(rx + 28 * s, baseY);
  ctx.lineTo(rx + 18 * s, baseY);
  ctx.lineTo(rx - 26 * s, baseY - 46 * s);
  ctx.lineTo(rx - 18 * s, baseY - 52 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden brass floral inlay dot at hinge center
  ctx.fillStyle = "#FACC15";
  ctx.beginPath();
  ctx.arc(rx, baseY - 24 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Hand-held woven wicker basket with linen-draped warm flatbread (`offer_warm_bread_basket`).
 */
function drawWarmBreadBasketProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const bx = (sk.frontHand.x + sk.backHand.x) * 0.5 + sk.facing * 6 * s;
  const by = (sk.frontHand.y + sk.backHand.y) * 0.5 + 4 * s;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.8)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;

  // Shallow woven bread tray
  ctx.fillStyle = isVoid ? "#C69554" : "#A2713A";
  ctx.beginPath();
  ctx.moveTo(bx - 26 * s, by - 4 * s);
  ctx.lineTo(bx + 26 * s, by - 4 * s);
  ctx.lineTo(bx + 20 * s, by + 16 * s);
  ctx.lineTo(bx - 20 * s, by + 16 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp cream linen cloth lip & warm golden baked flatbread loaves
  ctx.fillStyle = "#FEF3C7";
  ctx.beginPath();
  ctx.ellipse(bx, by - 4 * s, 23 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#D97706";
  ctx.beginPath();
  ctx.ellipse(bx - 6 * s, by - 9 * s, 14 * s, 6.5 * s, -0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#EA8C2A";
  ctx.beginPath();
  ctx.ellipse(bx + 8 * s, by - 11 * s, 13 * s, 6 * s, 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Grounded fitted limestone courtyard blocks & brass mason trowel (`mend_stone_courtyard_wall`).
 */
function drawMasonTrowelStoneProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const sx = sk.anchorX + f * 62 * s;
  const baseY = sk.floorY;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.78)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;

  // Grounded twin dressed limestone course blocks flush on floorY
  ctx.fillStyle = isVoid ? "#94A3B8" : "#B8A992";
  traceRoundedRect(ctx, sx - 28 * s, baseY - 22 * s, 56 * s, 22 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "#CBD5E1" : "#D6C9B4";
  traceRoundedRect(ctx, sx - 22 * s, baseY - 44 * s, 44 * s, 21 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Small handheld brass mason trowel held in front hand
  const tx = sk.frontHand.x;
  const ty = sk.frontHand.y;
  ctx.fillStyle = "#FACC15";
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(tx + f * 18 * s, ty + 4 * s);
  ctx.lineTo(tx + f * 10 * s, ty + 11 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Cradled stack of 3 leather-bound Islamic scholarship volumes (`carry_scholar_book_stack`).
 */
function drawScholarBookStackProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const cx = (sk.frontHand.x + sk.backHand.x) * 0.5 + sk.facing * 4 * s;
  const cy = (sk.frontHand.y + sk.backHand.y) * 0.5 + 2 * s;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.8)" : INK_COLOR;
  ctx.lineWidth = ow * 0.82;

  const volumes: Array<[number, string]> = [
    [0, isVoid ? "#0F766E" : "#065F46"],
    [-12, isVoid ? "#92400E" : "#7C2D12"],
    [-24, isVoid ? "#1E3A8A" : "#1E3A5F"],
  ];
  for (const [dy, col] of volumes) {
    ctx.fillStyle = col;
    traceRoundedRect(ctx, cx - 22 * s, cy + dy * s - 9 * s, 44 * s, 11 * s, 2.5 * s);
    ctx.fill();
    ctx.stroke();
    // Crisp gold spine band & cream page edge
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(cx - 16 * s, cy + dy * s - 8 * s, 4 * s, 9 * s);
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(cx + 14 * s, cy + dy * s - 7 * s, 6 * s, 7 * s);
  }
  ctx.restore();
}

/**
 * Unfurling ivory parchment scroll held between both hands (`unseal_wisdom_scroll`).
 */
function drawParchmentScrollProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const unfurl01 = clamp01(sk.mushafTurn01);
  const cx = (sk.backHand.x + sk.frontHand.x) * 0.5 + f * 6 * s;
  const cy = (sk.backHand.y + sk.frontHand.y) * 0.5;
  const halfSpan = lerp(12, 24, unfurl01) * s;

  ctx.save();
  ctx.fillStyle = isVoid ? "#FEF3C7" : "#F8E8C4";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, cx - halfSpan, cy - 18 * s, halfSpan * 2, 36 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#CA8A04";
  ctx.lineWidth = 1.6 * s;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - halfSpan * 0.68, cy + i * 8 * s);
    ctx.lineTo(cx + halfSpan * 0.68, cy + i * 8 * s);
    ctx.stroke();
  }

  ctx.fillStyle = "#6B4226";
  for (const side of [-1, 1]) {
    traceRoundedRect(ctx, cx + side * halfSpan - 3.5 * s, cy - 22 * s, 7 * s, 44 * s, 3 * s);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Grounded carved limestone pedestal topped with an engraved brass sundial (`check_brass_sundial`).
 */
function drawStoneSundialPlinthProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const px = sk.anchorX + f * 72 * s;
  const baseY = sk.floorY;
  const topY = baseY - 122 * s;

  ctx.save();
  ctx.fillStyle = isVoid ? "#78716C" : "#9E9589";
  ctx.strokeStyle = isVoid ? "rgba(255, 244, 214, 0.78)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, px - 18 * s, topY + 12 * s, 36 * s, 110 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "#A8A29E" : "#BDB4A7";
  traceRoundedRect(ctx, px - 25 * s, baseY - 14 * s, 50 * s, 14 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, px - 26 * s, topY, 52 * s, 14 * s, 2 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D4AF37";
  ctx.beginPath();
  ctx.ellipse(px, topY - 2 * s, 22 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FEF08A";
  ctx.beginPath();
  ctx.moveTo(px - 3 * s, topY - 2 * s);
  ctx.lineTo(px + 12 * s, topY - 2 * s);
  ctx.lineTo(px + Math.sin(tSec * 1.1) * 2 * s, topY - 22 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Grounded low walnut calligraphy tray with brass inkwell & reed qalam (`sharpen_reed_qalam`).
 */
function drawQalamInkTrayProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const tx = sk.anchorX + f * 62 * s;
  const baseY = sk.floorY;

  ctx.save();
  ctx.fillStyle = isVoid ? "#7C4D2B" : "#5C3A21";
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.78)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.fillRect(tx - 28 * s, baseY - 26 * s, 8 * s, 26 * s);
  ctx.fillRect(tx + 20 * s, baseY - 26 * s, 8 * s, 26 * s);
  traceRoundedRect(ctx, tx - 34 * s, baseY - 34 * s, 68 * s, 10 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D97706";
  traceRoundedRect(ctx, tx + f * 12 * s - 7 * s, baseY - 47 * s, 14 * s, 13 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#EAB308";
  ctx.lineWidth = 3.2 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sk.backHand.x - f * 8 * s, sk.backHand.y + 4 * s);
  ctx.lineTo(sk.frontHand.x + f * 16 * s, sk.frontHand.y - 8 * s);
  ctx.stroke();
  ctx.restore();
}

/**
 * Folded woven linen hospitality cloth cradling warm golden flatbread (`offer_warm_bread`).
 */
function drawWovenBreadClothProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const cx = (sk.backHand.x + sk.frontHand.x) * 0.5 + f * 10 * s;
  const cy = (sk.backHand.y + sk.frontHand.y) * 0.5 - 3 * s;

  ctx.save();
  ctx.fillStyle = isVoid ? "#F8FAFC" : "#EFE9DC";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5 * s, 26 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D99142";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 2 * s, 21 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FDE68A";
  ctx.beginPath();
  ctx.ellipse(cx - 4 * s, cy - 4 * s, 10 * s, 3.5 * s, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Hammered copper watering can nourishing a grounded young olive sapling (`water_courtyard_sapling`).
 */
function drawCopperWateringCanProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.8)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;

  // Grounded clay planter + young olive sapling ahead of actor flush on floorY
  const sapX = sk.anchorX + f * 94 * s;
  const baseY = sk.floorY;
  ctx.fillStyle = isVoid ? "#B4693E" : "#9A4E27";
  ctx.beginPath();
  ctx.moveTo(sapX - 18 * s, baseY - 26 * s);
  ctx.lineTo(sapX + 18 * s, baseY - 26 * s);
  ctx.lineTo(sapX + 14 * s, baseY);
  ctx.lineTo(sapX - 14 * s, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#5C3A21";
  ctx.lineWidth = 3.2 * s;
  ctx.beginPath();
  ctx.moveTo(sapX, baseY - 26 * s);
  ctx.lineTo(sapX, baseY - 62 * s);
  ctx.stroke();
  ctx.fillStyle = "#15803D";
  ctx.beginPath();
  ctx.ellipse(sapX - 8 * s, baseY - 56 * s, 11 * s, 5 * s, -0.5, 0, Math.PI * 2);
  ctx.ellipse(sapX + 9 * s, baseY - 60 * s, 11 * s, 5 * s, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Hammered copper watering can held at front hand with pouring spout
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.8)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.fillStyle = isVoid ? "#E08E52" : "#B45309";
  traceRoundedRect(ctx, hx - 12 * s, hy - 10 * s, 26 * s, 22 * s, 4 * s);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx + f * 12 * s, hy + 2 * s);
  ctx.lineTo(hx + f * 28 * s, hy - 6 * s);
  ctx.stroke();
  for (let d = 0; d < 3; d++) {
    const phase = (((tSec * 2.2 + d * 0.33) % 1) + 1) % 1;
    const dx = hx + f * (30 + phase * 18) * s;
    const dy = hy - 2 * s + phase * phase * (baseY - 46 * s - hy);
    const dropAlpha = Math.sin(phase * Math.PI) * 0.92;
    ctx.fillStyle = `rgba(125, 211, 252, ${dropAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, (2.2 + 0.9 * Math.sin(phase * Math.PI)) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Unrolled golden-bordered parchment calligraphy scroll (`roll_calligraphy_scroll`).
 */
function drawParchmentScrollTubeProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const x1 = Math.min(sk.backHand.x, sk.frontHand.x);
  const x2 = Math.max(sk.backHand.x, sk.frontHand.x);
  const cy = (sk.backHand.y + sk.frontHand.y) * 0.5;
  const span = Math.max(28 * s, x2 - x1);

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.82)" : INK_COLOR;
  ctx.lineWidth = ow * 0.82;
  ctx.fillStyle = "#FEF3C7";
  ctx.fillRect(x1, cy - 16 * s, span, 32 * s);
  ctx.strokeRect(x1, cy - 16 * s, span, 32 * s);
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 2 * s;
  ctx.strokeRect(x1 + 5 * s, cy - 11 * s, Math.max(8 * s, span - 10 * s), 22 * s);
  ctx.fillStyle = "#78350F";
  ctx.fillRect(x1 - 5 * s, cy - 21 * s, 9 * s, 42 * s);
  ctx.fillRect(x1 + span - 4 * s, cy - 21 * s, 9 * s, 42 * s);
  ctx.restore();
}

/**
 * Grounded wrought-iron courtyard hook post & warm brass lantern (`hang_courtyard_lantern`).
 */
function drawHookedCourtyardLanternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const postX = sk.anchorX + f * 96 * s;
  const baseY = sk.floorY;
  // Grounded fixed-height courtyard post (never stretches with hand motion!)
  const topY = baseY - 294 * s;
  const hookX = postX - f * 24 * s;
  const hookY = topY + 12 * s;
  const lift01 = clamp01(sk.mushafTurn01 ?? 0.5);
  const hooked01 = smootherstep(clamp01((lift01 - 0.72) / 0.28));

  ctx.save();
  // Stepped stone plinth anchoring post cleanly on floorY
  ctx.fillStyle = isVoid ? "#475569" : "#334155";
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.55)" : INK_COLOR;
  ctx.lineWidth = ow * 0.75;
  traceRoundedRect(ctx, postX - 15 * s, baseY - 14 * s, 30 * s, 14 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Wrought-iron post with subtle warm golden edge highlight for crisp silhouette separation
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = isVoid ? "#94A3B8" : "#1E293B";
  ctx.lineWidth = 8.5 * s;
  ctx.beginPath();
  ctx.moveTo(postX, baseY - 12 * s);
  ctx.lineTo(postX, topY);
  ctx.quadraticCurveTo(postX - f * 12 * s, topY - 10 * s, hookX, hookY);
  ctx.stroke();

  ctx.strokeStyle = "rgba(253, 224, 138, 0.52)";
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(postX - f * 2.5 * s, baseY - 14 * s);
  ctx.lineTo(postX - f * 2.5 * s, topY + 2 * s);
  ctx.quadraticCurveTo(postX - f * 12 * s, topY - 8 * s, hookX, hookY);
  ctx.stroke();

  // Brass finial bead atop post
  ctx.fillStyle = "#D4AF37";
  ctx.beginPath();
  ctx.arc(postX, topY - 4 * s, 4.5 * s, 0, Math.PI * 2);
  ctx.fill();

  // Lantern smoothly transfers from hand onto hook and gently sways like a pendulum
  const swayRad = Math.sin(tSec * 2.4) * (0.04 + 0.08 * hooked01);
  const lx = lerp(sk.frontHand.x + f * 6 * s, hookX, hooked01);
  const ly = lerp(sk.frontHand.y + 4 * s, hookY + 2 * s, hooked01);
  const glowR = (48 + lift01 * 18) * s * (1 + Math.sin(tSec * 2.5) * 0.08);
  const g = ctx.createRadialGradient(lx, ly + 16 * s, 3 * s, lx, ly + 16 * s, glowR);
  g.addColorStop(0, "rgba(255, 242, 182, 0.90)");
  g.addColorStop(0.45, "rgba(245, 182, 78, 0.36)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, ly + 16 * s, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(lx, ly);
  ctx.rotate(swayRad);
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.85)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.fillStyle = "#291D12";
  traceRoundedRect(ctx, -11 * s, 4 * s, 22 * s, 28 * s, 4 * s);
  ctx.fill();
  ctx.stroke();
  // Brass cap & glowing warm glass panes
  ctx.fillStyle = "#D4AF37";
  ctx.beginPath();
  ctx.moveTo(-12 * s, 5 * s);
  ctx.lineTo(0, -3 * s);
  ctx.lineTo(12 * s, 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FEF08A";
  ctx.fillRect(-7 * s, 9 * s, 14 * s, 17 * s);
  ctx.restore();
}

/**
 * Grounded traditional woven palm-reed prayer mat & wooden weaver frame (`weave_palm_prayer_mat`).
 */
function drawWovenPalmMatLoomProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const mx = sk.anchorX + f * 58 * s;
  const baseY = sk.floorY;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.78)" : INK_COLOR;
  ctx.lineWidth = ow * 0.82;
  ctx.fillStyle = isVoid ? "#D4B475" : "#C5A059";
  traceRoundedRect(ctx, mx - 38 * s, baseY - 11 * s, 76 * s, 11 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0F766E";
  ctx.fillRect(mx - 26 * s, baseY - 9 * s, 52 * s, 4 * s);
  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;
  ctx.fillStyle = "#7C4A22";
  ctx.beginPath();
  ctx.ellipse(hx + f * 5 * s, hy, 14 * s, 4.5 * s, 0.15 * f, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Hammered brass watering can gently watering a grounded terracotta olive sapling (`water_olive_sapling`).
 */
function drawBrassWateringCanProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const cx = sk.frontHand.x + f * 10 * s;
  const cy = sk.frontHand.y + 4 * s;
  const potX = sk.anchorX + f * 96 * s;
  const baseY = sk.floorY;

  ctx.save();
  // Grounded terracotta planter & young olive shoot flush on floorY
  ctx.fillStyle = isVoid ? "#B45309" : "#9A4E28";
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.78)" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.moveTo(potX - 18 * s, baseY);
  ctx.lineTo(potX - 24 * s, baseY - 34 * s);
  ctx.lineTo(potX + 24 * s, baseY - 34 * s);
  ctx.lineTo(potX + 18 * s, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#166534";
  ctx.lineWidth = 3.2 * s;
  ctx.beginPath();
  ctx.moveTo(potX, baseY - 34 * s);
  ctx.lineTo(potX, baseY - 64 * s);
  ctx.stroke();
  ctx.fillStyle = "#22C55E";
  ctx.beginPath();
  ctx.ellipse(potX - 9 * s, baseY - 56 * s, 9 * s, 4.5 * s, -0.4, 0, Math.PI * 2);
  ctx.ellipse(potX + 9 * s, baseY - 60 * s, 9 * s, 4.5 * s, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Hammered brass watering can tilted calmly in front hand (no Aladdin spout curve)
  ctx.fillStyle = isVoid ? "#EAB308" : "#CA8A04";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, cx - 14 * s, cy - 12 * s, 28 * s, 24 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Straight brass watering tube & gentle crystalline water drops toward sapling
  ctx.strokeStyle = "#CA8A04";
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx + f * 12 * s, cy + 2 * s);
  ctx.lineTo(cx + f * 30 * s, cy + 12 * s);
  ctx.stroke();

  for (let d = 0; d < 3; d++) {
    const cyc = (((tSec * 1.6 + d * 0.333) % 1) + 1) % 1;
    const dx = cx + f * (32 + cyc * 16) * s;
    // Gravity-accelerated parabolic trajectory (0.5*g*t^2) + smooth birth/impact fade (0% pop)
    const fallSpan = Math.max(24 * s, baseY - 10 * s - (cy + 14 * s));
    const dy = cy + 14 * s + (0.22 * cyc + 0.78 * cyc * cyc) * fallSpan;
    const dropAlpha = Math.sin(cyc * Math.PI) * 0.92;
    ctx.fillStyle = `rgba(125, 211, 252, ${dropAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2.4 * s, (2.6 + cyc * 1.8) * s, f * 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Subtle expanding moisture ripple on soil synced to droplet landing
    const ripU = (((tSec * 1.6 + d * 0.333 - 0.88) % 1) + 1) % 1;
    if (ripU < 0.45) {
      const ru = ripU / 0.45;
      const ripAlpha = Math.sin(ru * Math.PI) * 0.55;
      ctx.strokeStyle = `rgba(186, 230, 253, ${ripAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.ellipse(cx + f * 48 * s, baseY - 6 * s, (4 + ru * 13) * s, (1.5 + ru * 3.5) * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Modest canvas-and-cognac-leather traveler's satchel secured at chest/waist (`tie_travel_satchel`).
 */
function drawLeatherTravelSatchelProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const cx = (sk.backHand.x + sk.frontHand.x) * 0.5 + f * 8 * s;
  const cy = (sk.backHand.y + sk.frontHand.y) * 0.5 + 8 * s;

  ctx.save();
  ctx.fillStyle = isVoid ? "#A16207" : "#7C4D2B";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, cx - 22 * s, cy - 16 * s, 44 * s, 32 * s, 6 * s);
  ctx.fill();
  ctx.stroke();

  // Top leather flap & modest brass buckle
  ctx.fillStyle = isVoid ? "#78350F" : "#5C3A21";
  traceRoundedRect(ctx, cx - 22 * s, cy - 16 * s, 44 * s, 14 * s, 4 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FACC15";
  ctx.fillRect(cx - 4 * s, cy - 4 * s, 8 * s, 8 * s);
  ctx.restore();
}

/**
 * Elevated hexagonal architectural brass lantern raised forward (`hold_lantern_high`).
 */
function drawElevatedBrassLanternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const lx = sk.frontHand.x + f * 20 * s;
  const ly = sk.frontHand.y + 18 * s;

  ctx.save();
  // Warm amber halo centered forward of raised hand (clear of faceless head)
  const glowR = 54 * s * (1 + Math.sin(tSec * 2.8) * 0.06);
  const g = ctx.createRadialGradient(lx, ly + 12 * s, 3 * s, lx, ly + 12 * s, glowR);
  g.addColorStop(0, "rgba(255, 240, 175, 0.88)");
  g.addColorStop(0.55, "rgba(245, 182, 78, 0.28)");
  g.addColorStop(1, "rgba(245, 182, 78, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(lx, ly + 12 * s, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Carrying brass handle ring anchored to front hand
  ctx.strokeStyle = "#EAB308";
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x, sk.frontHand.y);
  ctx.lineTo(lx, ly - 10 * s);
  ctx.stroke();

  // Hexagonal architectural mosque lantern body
  ctx.fillStyle = isVoid ? "#3F2E1E" : "#291D13";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 10 * s);
  ctx.lineTo(lx + 13 * s, ly);
  ctx.lineTo(lx + 11 * s, ly + 26 * s);
  ctx.lineTo(lx, ly + 34 * s);
  ctx.lineTo(lx - 11 * s, ly + 26 * s);
  ctx.lineTo(lx - 13 * s, ly);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFE89C";
  traceRoundedRect(ctx, lx - 6 * s, ly + 3 * s, 12 * s, 19 * s, 2 * s);
  ctx.fill();
  ctx.restore();
}

/**
 * Crisp folded ivory linen thobe cradled cleanly between both hands (`fold_clean_garment`).
 */
function drawFoldedLinenThobeProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const cx = (sk.backHand.x + sk.frontHand.x) * 0.5 + f * 8 * s;
  const cy = (sk.backHand.y + sk.frontHand.y) * 0.5 + 2 * s;

  ctx.save();
  ctx.fillStyle = isVoid ? "#F8FAFC" : "#F3EDE1";
  ctx.strokeStyle = isVoid ? "#E2E8F0" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, cx - 24 * s, cy - 11 * s, 48 * s, 22 * s, 6 * s);
  ctx.fill();
  ctx.stroke();

  // Subtle folded linen seam line & muted sage collar trim
  ctx.strokeStyle = "#94A3B8";
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.moveTo(cx - 20 * s, cy);
  ctx.lineTo(cx + 20 * s, cy);
  ctx.stroke();
  ctx.fillStyle = "#0F766E";
  ctx.fillRect(cx - 6 * s, cy - 11 * s, 12 * s, 4 * s);
  ctx.restore();
}

/**
 * Carved sanctuary door jamb with brass ring knocker & golden light seam (`knock_sanctuary_gate`).
 */
function drawCarvedSanctuaryKnockerProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01 ?? 0.5);
  const doorX = sk.anchorX + f * 108 * s;
  const doorTopY = sk.floorY - 265 * s;
  const doorW = 52 * s;
  const doorH = 265 * s;
  const knockerX = doorX + f * 10 * s;
  const knockerY = sk.floorY - 196 * s;

  ctx.save();
  // Warm golden mercy light seam pulsing open behind the sanctuary door edge
  const seamGlow = 0.28 + prog * 0.65;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const seamR = (68 + prog * 54) * s;
  const sg = ctx.createRadialGradient(doorX, knockerY, 4 * s, doorX, knockerY, seamR);
  sg.addColorStop(0, `rgba(255, 244, 198, ${(0.55 * seamGlow).toFixed(3)})`);
  sg.addColorStop(0.5, `rgba(245, 192, 78, ${(0.22 * seamGlow).toFixed(3)})`);
  sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(doorX, knockerY, seamR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Sculpted limestone sanctuary archway jamb & pointed arch header framing the carved door
  const dx0 = f > 0 ? doorX : doorX - doorW;
  const framePad = 14 * s;
  const stoneG = ctx.createLinearGradient(dx0 - framePad, doorTopY - 32 * s, dx0 + doorW + framePad, sk.floorY);
  stoneG.addColorStop(0, isVoid ? "#334155" : "#D6CCB8");
  stoneG.addColorStop(0.55, isVoid ? "#1E293B" : "#B5A88F");
  stoneG.addColorStop(1, isVoid ? "#0F172A" : "#8C7F68");
  ctx.fillStyle = stoneG;
  ctx.strokeStyle = isVoid ? "#CBD5E1" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.moveTo(dx0 - framePad, sk.floorY);
  ctx.lineTo(dx0 - framePad, doorTopY + 12 * s);
  ctx.quadraticCurveTo(dx0 + doorW * 0.5, doorTopY - 46 * s, dx0 + doorW + framePad, doorTopY + 12 * s);
  ctx.lineTo(dx0 + doorW + framePad, sk.floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved walnut sanctuary door leaf with pointed Islamic crown anchored firmly to floorY
  const woodG = ctx.createLinearGradient(dx0, doorTopY, dx0 + doorW, doorTopY);
  woodG.addColorStop(0, isVoid ? "#261B12" : "#3E2614");
  woodG.addColorStop(0.5, isVoid ? "#3A291B" : "#5A381D");
  woodG.addColorStop(1, isVoid ? "#1B130D" : "#2D1A0D");
  ctx.fillStyle = woodG;
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.9;
  ctx.beginPath();
  ctx.moveTo(dx0, sk.floorY);
  ctx.lineTo(dx0, doorTopY + 22 * s);
  ctx.quadraticCurveTo(dx0 + doorW * 0.5, doorTopY - 22 * s, dx0 + doorW, doorTopY + 22 * s);
  ctx.lineTo(dx0 + doorW, sk.floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Recessed geometric panel trim
  ctx.strokeStyle = isVoid ? "rgba(253, 230, 138, 0.42)" : "rgba(218, 165, 52, 0.55)";
  ctx.lineWidth = 1.6 * s;
  traceRoundedRect(ctx, dx0 + 8 * s, doorTopY + 28 * s, doorW - 16 * s, doorH - 44 * s, 5 * s);
  ctx.stroke();

  // Embossed brass rosette plate & heavy ring knocker
  ctx.fillStyle = "#EAB308";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.7;
  ctx.beginPath();
  ctx.arc(knockerX, knockerY - 12 * s, 9 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const ringSwing = Math.sin(tSec * 9.5) * 0.14 * Math.sin(prog * Math.PI);
  ctx.save();
  ctx.translate(knockerX, knockerY - 10 * s);
  ctx.rotate(ringSwing);
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 3.4 * s;
  ctx.beginPath();
  ctx.arc(0, 11 * s, 11 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Subtle expanding resonant golden knock ripples
  if (prog > 0.08 && prog < 0.92) {
    const rEnv = Math.sin(prog * Math.PI);
    for (let k = 0; k < 2; k++) {
      const rp = ((prog * 2.2 + k * 0.5) % 1);
      const rad = (14 + rp * 48) * s;
      ctx.strokeStyle = `rgba(255, 236, 168, ${((1 - rp) * 0.55 * rEnv).toFixed(3)})`;
      ctx.lineWidth = 2.0 * s;
      ctx.beginPath();
      ctx.arc(knockerX, knockerY, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Octagonal Damascus Rub-el-Hizb buckler shield & deflected sparks (`lift_shield_steady`).
 */
function drawDamascusBucklerShieldProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01 ?? 0.5);
  const sx = sk.frontHand.x + f * 18 * s;
  const sy = sk.frontHand.y - 4 * s;
  const rx = 20 * s;
  const ry = 42 * s;

  ctx.save();
  // Soft protective golden aura behind the Damascus shield
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const haloR = (58 + prog * 18) * s;
  const hg = ctx.createRadialGradient(sx, sy, 6 * s, sx, sy, haloR);
  hg.addColorStop(0, `rgba(255, 238, 175, ${(0.36 + prog * 0.22).toFixed(3)})`);
  hg.addColorStop(0.55, `rgba(234, 179, 8, ${(0.14 + prog * 0.1).toFixed(3)})`);
  hg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(sx, sy, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Perspective-foreshortened octagonal steel-and-brass buckler
  const metalG = ctx.createLinearGradient(sx - rx, sy - ry, sx + rx, sy + ry);
  metalG.addColorStop(0, isVoid ? "#334155" : "#475569");
  metalG.addColorStop(0.45, isVoid ? "#94A3B8" : "#CBD5E1");
  metalG.addColorStop(1, isVoid ? "#1E293B" : "#1E293B");
  ctx.fillStyle = metalG;
  ctx.strokeStyle = "#EAB308";
  ctx.lineWidth = ow * 1.15;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = sx + Math.cos(a) * rx;
    const py = sy + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central embossed brass boss & inner geometric diamond motif
  ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(sx, sy - ry * 0.62);
  ctx.lineTo(sx + rx * 0.58, sy);
  ctx.lineTo(sx, sy + ry * 0.62);
  ctx.lineTo(sx - rx * 0.58, sy);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "#FACC15";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.65;
  ctx.beginPath();
  ctx.ellipse(sx + f * 3 * s, sy, 6.5 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Deflected golden sparks glancing harmlessly off the outer face
  if (prog > 0.25) {
    const sparkAlpha = Math.sin(clamp01((prog - 0.25) / 0.75) * Math.PI) * 0.85;
    for (let k = 0; k < 5; k++) {
      const sp = ((tSec * 1.6 + k * 0.23) % 1);
      const ang = -0.75 + k * 0.36;
      const dist = (16 + sp * 38) * s;
      const px = sx + f * (rx + Math.cos(ang) * dist);
      const py = sy + Math.sin(ang) * dist - sp * 10 * s;
      ctx.fillStyle = `rgba(255, 240, 178, ${((1 - sp) * sparkAlpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, (2.2 + (k % 2) * 1.1) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Beveled iron shackles snapping cleanly into rising golden liberation sparks (`release_heavy_chains`).
 */
function drawBrokenIronShacklesProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const ow = Math.max(1.3, 1.8 * s);
  const isVoid = style === "void_glow";
  const snap01 = clamp01(sk.mushafTurn01 ?? 0);
  const bx = sk.backHand.x;
  const by = sk.backHand.y;
  const fx = sk.frontHand.x;
  const fy = sk.frontHand.y;
  const mx = (bx + fx) * 0.5;
  const my = (by + fy) * 0.5;

  ctx.save();
  const cuffAlpha = clamp01(1 - snap01 * 0.85);
  if (cuffAlpha > 0.04) {
    ctx.globalAlpha = cuffAlpha;
    // Wrist cuffs
    ctx.strokeStyle = isVoid ? "#94A3B8" : "#334155";
    ctx.lineWidth = 3.2 * s;
    ctx.beginPath();
    ctx.arc(bx, by, 7.5 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(fx, fy, 7.5 * s, 0, Math.PI * 2);
    ctx.stroke();

    // Taut iron links before the snap, parting outward after the snap
    const linkCount = 5;
    for (let i = 0; i < linkCount; i++) {
      const frac = (i + 0.5) / linkCount;
      const side = frac < 0.5 ? -1 : 1;
      const splitOffset = snap01 * 34 * s * side;
      const dropOffset = snap01 * snap01 * 56 * s;
      const lx = lerp(bx, fx, frac) + splitOffset;
      const ly = lerp(by, fy, frac) + Math.sin(frac * Math.PI) * (1 - snap01) * 8 * s + dropOffset;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(snap01 * side * (1.2 + i * 0.45));
      ctx.strokeStyle = isVoid ? "#CBD5E1" : "#1E293B";
      ctx.lineWidth = ow * 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7 * s, 4.2 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Golden liberation flash & rising motes as chains shatter
  if (snap01 > 0.08) {
    const burstEnv = Math.sin(clamp01((snap01 - 0.08) / 0.86) * Math.PI);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (36 + snap01 * 62) * s;
    const g = ctx.createRadialGradient(mx, my, 3 * s, mx, my, gr);
    g.addColorStop(0, `rgba(255, 248, 210, ${(0.72 * burstEnv).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(245, 192, 74, ${(0.28 * burstEnv).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, gr, 0, Math.PI * 2);
    ctx.fill();

    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2 + 0.35;
      const dist = (14 + snap01 * 64) * s;
      const px = mx + Math.cos(ang) * dist;
      const py = my + Math.sin(ang) * dist - snap01 * 28 * s;
      ctx.fillStyle = `rgba(255, 242, 186, ${(burstEnv * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, (2.1 + (k % 3) * 0.8) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Embossed brass goblet of pure shimmering water offered warmly (`offer_water_cup`).
 */
function drawBrassWaterGobletProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.3, 1.9 * s);
  const isVoid = style === "void_glow";
  const cx = sk.frontHand.x + f * 6 * s;
  const cy = sk.frontHand.y - 6 * s;

  ctx.save();
  // Soft cool-turquoise water purity glint halo
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const wr = 34 * s * (1 + Math.sin(tSec * 2.8) * 0.06);
  const wg = ctx.createRadialGradient(cx, cy - 10 * s, 2 * s, cx, cy - 10 * s, wr);
  wg.addColorStop(0, "rgba(186, 230, 253, 0.55)");
  wg.addColorStop(0.55, "rgba(56, 189, 248, 0.16)");
  wg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.arc(cx, cy - 10 * s, wr, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Stem & flared brass base
  const brassG = ctx.createLinearGradient(cx - 12 * s, cy, cx + 12 * s, cy);
  brassG.addColorStop(0, "#784912");
  brassG.addColorStop(0.5, "#F6CA63");
  brassG.addColorStop(1, "#5C350A");
  ctx.fillStyle = brassG;
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.78;

  // Goblet chalice cup
  ctx.beginPath();
  ctx.moveTo(cx - 12 * s, cy - 14 * s);
  ctx.lineTo(cx + 12 * s, cy - 14 * s);
  ctx.quadraticCurveTo(cx + 11 * s, cy + 2 * s, cx + 2.5 * s, cy + 4 * s);
  ctx.lineTo(cx + 2.5 * s, cy + 12 * s);
  ctx.lineTo(cx + 9 * s, cy + 16 * s);
  ctx.lineTo(cx - 9 * s, cy + 16 * s);
  ctx.lineTo(cx - 2.5 * s, cy + 12 * s);
  ctx.lineTo(cx - 2.5 * s, cy + 4 * s);
  ctx.quadraticCurveTo(cx - 11 * s, cy + 2 * s, cx - 12 * s, cy - 14 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shimmering pure water surface inside rim
  ctx.fillStyle = "#BAE6FD";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 13 * s, 10.2 * s, 3.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Delicate rising water shimmer sparkles
  for (let i = 0; i < 3; i++) {
    const p = ((tSec * 0.9 + i * 0.33) % 1);
    const sx = cx + (i - 1) * 6 * s;
    const sy = cy - 18 * s - p * 18 * s;
    ctx.fillStyle = `rgba(224, 242, 254, ${(Math.sin(p * Math.PI) * 0.85).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pair of modest leather mosque sandals neatly aligned at the threshold (`arrange_mosque_sandals`).
 */
function drawNeatlyAlignedSandalsProp(
  ctx: any,
  sk: WorldSkeleton,
  _tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.3, 1.8 * s);
  const isVoid = style === "void_glow";
  const align01 = clamp01(sk.mushafTurn01 ?? 0.5);
  const baseX = sk.anchorX + f * 72 * s;
  const baseY = sk.floorY - 4 * s;

  ctx.save();
  // Subtle stone threshold mat line under sandals
  ctx.fillStyle = isVoid ? "rgba(148, 163, 184, 0.22)" : "rgba(15, 23, 42, 0.22)";
  ctx.beginPath();
  ctx.ellipse(baseX, sk.floorY, 34 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const drawOneSandal = (ox: number, oy: number, angleRad: number) => {
    ctx.save();
    ctx.translate(baseX + ox, baseY + oy);
    ctx.rotate(angleRad);
    ctx.fillStyle = isVoid ? "#A16207" : "#6B4226";
    ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
    ctx.lineWidth = ow * 0.78;
    traceRoundedRect(ctx, -14 * s, -4 * s, 28 * s, 8 * s, 4 * s);
    ctx.fill();
    ctx.stroke();
    // Simple leather instep strap
    ctx.strokeStyle = isVoid ? "#FDE68A" : "#3E2414";
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.arc(2 * s, -2 * s, 6 * s, Math.PI * 1.05, -0.05);
    ctx.stroke();
    ctx.restore();
  };

  // Back sandal already straight; front sandal glides cleanly into parallel alignment
  drawOneSandal(-f * 6 * s, -3 * s, 0);
  drawOneSandal(
    lerp(f * 16 * s, f * 8 * s, align01),
    lerp(2 * s, 1 * s, align01),
    lerp(f * 0.28, 0, align01),
  );
  ctx.restore();
}

/**
 * Carved limestone pedestal & ignited brass beacon lantern (`plant_beacon_lantern`).
 */
function drawPedestalBeaconLanternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const ignite01 = clamp01(sk.mushafTurn01 ?? 0.5);
  const px = sk.anchorX + f * 92 * s;
  const plinthH = 74 * s;
  const plinthTopY = sk.floorY - plinthH;

  ctx.save();
  // Carved limestone courtyard plinth grounded cleanly on floorY
  const stoneG = ctx.createLinearGradient(px - 22 * s, plinthTopY, px + 22 * s, sk.floorY);
  stoneG.addColorStop(0, isVoid ? "#334155" : "#C8BDA6");
  stoneG.addColorStop(0.5, isVoid ? "#1E293B" : "#A69980");
  stoneG.addColorStop(1, isVoid ? "#0F172A" : "#7D7059");
  ctx.fillStyle = stoneG;
  ctx.strokeStyle = isVoid ? "#CBD5E1" : INK_COLOR;
  ctx.lineWidth = ow * 0.82;
  traceRoundedRect(ctx, px - 18 * s, plinthTopY, 36 * s, plinthH, 4 * s);
  ctx.fill();
  ctx.stroke();
  // Moulded top cap & base step
  traceRoundedRect(ctx, px - 23 * s, plinthTopY - 6 * s, 46 * s, 9 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, px - 24 * s, sk.floorY - 10 * s, 48 * s, 10 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Beacon lantern seated on top of plinth, igniting golden radial light pool
  const ly = plinthTopY - 40 * s;
  const flicker = 0.94 + Math.sin(tSec * 4.2) * 0.06;
  const glowR = (38 + ignite01 * 76) * s * flicker;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const lg = ctx.createRadialGradient(px, ly + 16 * s, 4 * s, px, ly + 16 * s, glowR);
  lg.addColorStop(0, `rgba(255, 248, 206, ${((0.35 + ignite01 * 0.55) * flicker).toFixed(3)})`);
  lg.addColorStop(0.45, `rgba(245, 184, 65, ${((0.14 + ignite01 * 0.24) * flicker).toFixed(3)})`);
  lg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(px, ly + 16 * s, glowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Hexagonal brass lantern silhouette
  ctx.fillStyle = isVoid ? "#3F2E1E" : "#2D2014";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.beginPath();
  ctx.moveTo(px, ly - 8 * s);
  ctx.lineTo(px + 14 * s, ly + 2 * s);
  ctx.lineTo(px + 11 * s, ly + 32 * s);
  ctx.lineTo(px - 11 * s, ly + 32 * s);
  ctx.lineTo(px - 14 * s, ly + 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm glowing glass panes
  ctx.fillStyle = ignite01 > 0.15 ? "#FFE89E" : "#B47A30";
  traceRoundedRect(ctx, px - 7 * s, ly + 6 * s, 14 * s, 21 * s, 2 * s);
  ctx.fill();
  ctx.restore();
}

/**
 * Carved cedar Mashrabiya lattice window shutters opening into feathered volumetric golden dawn light (`open_mashrabiya_shutter`).
 */
function drawMashrabiyaShutterFrameProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const open01 = clamp01(sk.mushafTurn01);
  const cx = sk.anchorX + f * 108 * s;
  const cy = sk.chest.y - 28 * s;
  const frameW = 64 * s;
  const frameH = 88 * s;

  ctx.save();
  // Volumetric 7-layer feathered dawn light cone blooming as shutters swing open
  if (open01 > 0.02) {
    const beamAlpha = open01 * (0.15 + 0.03 * Math.sin(tSec * 2.2));
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let li = 0; li < 7; li++) {
      const frac = li / 6;
      const spread = (1.0 - frac * 0.62) * (50 + open01 * 62) * s;
      const len = (82 + open01 * 88) * s;
      const a = beamAlpha * (0.16 + frac * 0.24);
      const bg = ctx.createLinearGradient(cx, cy, cx - f * len, cy + 44 * s);
      bg.addColorStop(0, `rgba(255, 236, 174, ${a.toFixed(3)})`);
      bg.addColorStop(0.6, `rgba(248, 206, 114, ${(a * 0.42).toFixed(3)})`);
      bg.addColorStop(1, "rgba(248, 206, 114, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(cx, cy - spread * 0.45);
      ctx.lineTo(cx - f * len, cy + 44 * s - spread);
      ctx.lineTo(cx - f * len, cy + 44 * s + spread);
      ctx.lineTo(cx, cy + spread * 0.45);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Glowing golden sky aperture behind shutters
  const skyG = ctx.createLinearGradient(cx, cy - frameH * 0.5, cx, cy + frameH * 0.5);
  skyG.addColorStop(0, isVoid ? "#FDE68A" : "#FFF3C4");
  skyG.addColorStop(1, isVoid ? "#D97706" : "#F5B84B");
  ctx.fillStyle = skyG;
  traceRoundedRect(ctx, cx - frameW * 0.44, cy - frameH * 0.46, frameW * 0.88, frameH * 0.92, 10 * s);
  ctx.fill();

  // Outer carved cedar arch frame
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#4A2E1B";
  ctx.lineWidth = ow * 2.1;
  traceRoundedRect(ctx, cx - frameW * 0.5, cy - frameH * 0.5, frameW, frameH, 12 * s);
  ctx.stroke();

  // Two hinged Mashrabiya lattice shutters swinging outward smoothly with open01
  const leafFullW = frameW * 0.46;
  const leafProjW = Math.max(5 * s, leafFullW * (1 - open01 * 0.72));
  for (const side of [-1, 1] as const) {
    const hingeX = cx + side * (frameW * 0.46);
    const leafX = side < 0 ? hingeX : hingeX - leafProjW;
    ctx.fillStyle = isVoid ? "#5B3B20" : "#6B4226";
    ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
    ctx.lineWidth = ow * 0.75;
    traceRoundedRect(ctx, leafX, cy - frameH * 0.44, leafProjW, frameH * 0.88, 3 * s);
    ctx.fill();
    ctx.stroke();

    // Fine diamond cedar lattice lines when leaf is visibly wide
    if (leafProjW > 9 * s) {
      ctx.strokeStyle = isVoid ? "rgba(253,230,138,0.45)" : "rgba(245,212,155,0.45)";
      ctx.lineWidth = Math.max(0.8, 1.1 * s);
      for (let r = -2; r <= 2; r++) {
        const ly = cy + r * 13 * s;
        ctx.beginPath();
        ctx.moveTo(leafX + 2 * s, ly);
        ctx.lineTo(leafX + leafProjW - 2 * s, ly);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/**
 * Engraved brass Zamzam ewer (ibrik) pouring a gleaming water arc into a raised hospitality cup (`pour_zamzam_cup`).
 */
function drawBrassEwerCupProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const pour01 = clamp01(sk.mushafTurn01);
  const pourEnv = Math.sin(pour01 * Math.PI);

  // Cup anchored cleanly in extended back hand
  const cupX = sk.backHand.x + f * 9 * s;
  const cupY = sk.backHand.y - 3 * s;

  // Brass ewer anchored in raised front hand, tilting gracefully during pour phase
  const ewerX = sk.frontHand.x + f * 6 * s;
  const ewerY = sk.frontHand.y + 4 * s;
  const tiltRad = f * (0.18 + pourEnv * 0.60);
  const spoutX = ewerX + f * 20 * s;
  const spoutY = ewerY - 5 * s + pourEnv * 5 * s;

  ctx.save();
  // Shimmering parabolic Zamzam water stream from spout into cup
  if (pourEnv > 0.06) {
    const midX = (spoutX + cupX) * 0.5 + f * 10 * s;
    const midY = (spoutY + cupY) * 0.5 - 8 * s;
    ctx.strokeStyle = isVoid
      ? `rgba(186, 230, 253, ${(0.88 * pourEnv).toFixed(3)})`
      : `rgba(125, 211, 252, ${(0.92 * pourEnv).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.2, (2.8 + pourEnv * 1.8) * s);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo(midX, midY, cupX, cupY - 5 * s);
    ctx.stroke();

    // Specular silver-white water highlight thread
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.82 * pourEnv).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.0, 1.3 * s);
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo(midX - f * 1.5 * s, midY, cupX, cupY - 5 * s);
    ctx.stroke();

    // Subtle rising mist shimmer above cup rim
    for (let d = 0; d < 4; d++) {
      const ph = (tSec * 2.4 + d * 0.25) % 1;
      const dx = Math.sin(ph * Math.PI * 2 + d) * 7 * s;
      const dy = -ph * 16 * s;
      ctx.fillStyle = `rgba(224, 242, 254, ${((1 - ph) * 0.62 * pourEnv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cupX + dx, cupY - 7 * s + dy, (1.8 + (1 - ph) * 1.3) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cup body & rising clear water fill
  ctx.fillStyle = isVoid ? "#D4A446" : "#C89B3C";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.beginPath();
  ctx.moveTo(cupX - 11 * s, cupY - 9 * s);
  ctx.lineTo(cupX + 11 * s, cupY - 9 * s);
  ctx.lineTo(cupX + 8 * s, cupY + 10 * s);
  ctx.lineTo(cupX - 8 * s, cupY + 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (pour01 > 0.08) {
    ctx.fillStyle = "#BAE6FD";
    ctx.beginPath();
    ctx.ellipse(cupX, cupY - 7 * s, 9.2 * s * Math.min(1, 0.4 + pour01 * 0.6), 2.6 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Engraved teardrop brass ewer (ibrik)
  ctx.save();
  ctx.translate(ewerX, ewerY);
  ctx.rotate(tiltRad);
  const eg = ctx.createLinearGradient(-13 * s, -17 * s, 13 * s, 17 * s);
  eg.addColorStop(0, "#FDE68A");
  eg.addColorStop(0.5, "#D49B35");
  eg.addColorStop(1, "#8A5A12");
  ctx.fillStyle = eg;
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.beginPath();
  ctx.ellipse(0, 4 * s, 12 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Slender ewer neck & domed finial
  ctx.beginPath();
  ctx.moveTo(-4.5 * s, -9 * s);
  ctx.lineTo(-3.2 * s, -19 * s);
  ctx.lineTo(3.2 * s, -19 * s);
  ctx.lineTo(4.5 * s, -9 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Curved spout pointing forward
  ctx.strokeStyle = "#E5B44B";
  ctx.lineWidth = Math.max(2.2, 3.0 * s);
  ctx.beginPath();
  ctx.moveTo(f * 8 * s, 2 * s);
  ctx.quadraticCurveTo(f * 19 * s, -2 * s, f * 24 * s, -11 * s);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/**
 * Living olive branch with forged brass pruning shears, drifting dry twig & blooming emerald shoots (`trim_olive_branch`).
 */
function drawOlivePruningBranchProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const snip01 = clamp01(prog * 2);
  const bloom01 = clamp01((prog - 0.48) / 0.52);

  const bx = sk.backHand.x + f * 10 * s;
  const by = sk.backHand.y;
  const sway = Math.sin(tSec * 2.2) * 2.4 * s;

  ctx.save();
  // Soft emerald-gold barakah halo blooming after pruning
  if (bloom01 > 0.04) {
    const hg = ctx.createRadialGradient(bx + f * 28 * s, by - 18 * s, 3 * s, bx + f * 28 * s, by - 18 * s, 48 * s);
    hg.addColorStop(0, `rgba(134, 239, 172, ${(0.38 * bloom01).toFixed(3)})`);
    hg.addColorStop(0.6, `rgba(253, 224, 71, ${(0.16 * bloom01).toFixed(3)})`);
    hg.addColorStop(1, "rgba(134, 239, 172, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(bx + f * 28 * s, by - 18 * s, 48 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Living olive branch stem curving gracefully upward
  ctx.strokeStyle = isVoid ? "#A3835E" : "#6B4F35";
  ctx.lineWidth = Math.max(2.6, 3.8 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - f * 12 * s, by + 22 * s);
  ctx.quadraticCurveTo(bx + f * 12 * s, by - 4 * s, bx + f * 44 * s + sway * 0.4, by - 38 * s - bloom01 * 8 * s);
  ctx.stroke();

  // Living olive leaves + freshly blooming emerald shoots
  const leafSpecs = [
    { u: 0.34, ang: -0.6, grow: 1.05 },
    { u: 0.54, ang: 0.55, grow: 1.1 },
    { u: 0.74, ang: -0.45, grow: 0.55 + bloom01 * 0.75 },
    { u: 0.92, ang: 0.35, grow: 0.3 + bloom01 * 0.95 },
  ];
  for (const lf of leafSpecs) {
    const lx = bx - f * 12 * s + f * 56 * s * lf.u;
    const ly = by + 22 * s - 60 * s * lf.u - bloom01 * 6 * s * lf.u;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(f * lf.ang);
    ctx.fillStyle = isVoid ? "#4ADE80" : "#4E8F56";
    ctx.strokeStyle = isVoid ? "#DCFCE7" : INK_COLOR;
    ctx.lineWidth = ow * 0.65;
    ctx.beginPath();
    ctx.ellipse(f * 9 * s * lf.grow, 0, 11.5 * s * lf.grow, 4.8 * s * lf.grow, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Dry twig detaching and drifting cleanly down after snip
  const fallT = clamp01((prog - 0.46) / 0.50);
  const twigX = bx + f * 30 * s + f * fallT * 18 * s;
  const twigY = by - 8 * s + fallT * fallT * 62 * s;
  const twigAlpha = 1 - fallT * 0.85;
  if (twigAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha *= twigAlpha;
    ctx.translate(twigX, twigY);
    ctx.rotate(fallT * f * 1.4);
    ctx.strokeStyle = "#8C6F52";
    ctx.lineWidth = Math.max(1.8, 2.4 * s);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(f * 18 * s, 6 * s);
    ctx.stroke();
    ctx.restore();
  }

  // Forged brass pruning shears held in front hand
  const sx = sk.frontHand.x;
  const sy = sk.frontHand.y;
  const bladeOpen = 0.28 * (1 - Math.sin(snip01 * Math.PI) * 0.85);
  ctx.save();
  ctx.translate(sx, sy);
  for (const sign of [-1, 1] as const) {
    ctx.save();
    ctx.rotate(sign * bladeOpen);
    ctx.strokeStyle = isVoid ? "#FDE68A" : "#C9963B";
    ctx.lineWidth = Math.max(2.2, 3.0 * s);
    ctx.beginPath();
    ctx.moveTo(-f * 7 * s, 0);
    ctx.lineTo(f * 19 * s, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Tilted cedar scholar drafting slate & brass divider tracing a glowing 8-pointed Rub-el-Hizb star (`sketch_geometric_star`).
 */
function drawGeometricDividerSlateProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const draw01 = clamp01(sk.mushafTurn01);

  const sx = sk.backHand.x + f * 20 * s;
  const sy = sk.backHand.y - 12 * s;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(f * -0.14);

  // Dark walnut-cedar drafting slate
  ctx.fillStyle = isVoid ? "#1E293B" : "#3B281A";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, -23 * s, -30 * s, 46 * s, 60 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Inner parchment drafting surface
  ctx.fillStyle = isVoid ? "#0F172A" : "#251B14";
  traceRoundedRect(ctx, -18.5 * s, -25.5 * s, 37 * s, 51 * s, 3 * s);
  ctx.fill();

  // Progressive 8-pointed Rub-el-Hizb geometric star (square 1 -> rotated square 2 -> center jewel)
  const r = 13.5 * s;
  const sq1 = clamp01(draw01 / 0.48);
  const sq2 = clamp01((draw01 - 0.42) / 0.48);
  const glow = 0.65 + 0.25 * Math.sin(tSec * 2.8);
  ctx.strokeStyle = `rgba(250, 204, 21, ${(0.94 * glow).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.4, 1.9 * s);

  const drawPartialSquare = (rot: number, prog: number) => {
    if (prog <= 0.01) return;
    ctx.save();
    ctx.rotate(rot);
    const pts = [
      { x: -r, y: -r },
      { x: r, y: -r },
      { x: r, y: r },
      { x: -r, y: r },
      { x: -r, y: -r },
    ];
    const totalSegs = 4 * prog;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < 4; i++) {
      const segP = clamp01(totalSegs - i);
      if (segP <= 0) break;
      ctx.lineTo(lerp(pts[i].x, pts[i + 1].x, segP), lerp(pts[i].y, pts[i + 1].y, segP));
    }
    ctx.stroke();
    ctx.restore();
  };
  drawPartialSquare(0, sq1);
  drawPartialSquare(Math.PI / 4, sq2);
  if (sq2 > 0.7) {
    ctx.fillStyle = `rgba(254, 240, 138, ${((sq2 - 0.7) / 0.3 * 0.95).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 2.8 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Brass divider compass anchored to front hand
  ctx.save();
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = Math.max(1.6, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x, sk.frontHand.y);
  ctx.lineTo(sk.frontHand.x - f * 9 * s, sk.frontHand.y + 16 * s);
  ctx.moveTo(sk.frontHand.x, sk.frontHand.y);
  ctx.lineTo(sk.frontHand.x + f * 5 * s, sk.frontHand.y + 17 * s);
  ctx.stroke();
  ctx.restore();
}

/**
 * Engraved circular brass astrolabe cradled in back hand & linen polishing cloth gleaming with specular sweep (`polish_brass_astrolabe`).
 */
function drawEngravedAstrolabeClothProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const gleam01 = clamp01(sk.mushafTurn01);

  const ax = sk.backHand.x + f * 12 * s;
  const ay = sk.backHand.y - 6 * s;
  const rad = 20 * s;

  ctx.save();
  // Radiant golden gleam halo growing as astrolabe is polished clean
  if (gleam01 > 0.08) {
    const gr = (30 + gleam01 * 28) * s;
    const gg = ctx.createRadialGradient(ax, ay, 2 * s, ax, ay, gr);
    gg.addColorStop(0, `rgba(255, 248, 205, ${(0.55 * gleam01).toFixed(3)})`);
    gg.addColorStop(0.55, `rgba(245, 198, 86, ${(0.22 * gleam01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(245, 198, 86, 0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(ax, ay, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer brass ring & throne loop
  const bg = ctx.createLinearGradient(ax - rad, ay - rad, ax + rad, ay + rad);
  bg.addColorStop(0, "#FEF08A");
  bg.addColorStop(0.5, "#D49B35");
  bg.addColorStop(1, "#8A5A12");
  ctx.fillStyle = bg;
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.beginPath();
  ctx.arc(ax, ay, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner concentric engraving rings & alidade rule
  ctx.strokeStyle = isVoid ? "#FEF9C3" : "#4A2E0B";
  ctx.lineWidth = Math.max(1.0, 1.5 * s);
  ctx.beginPath();
  ctx.arc(ax, ay, rad * 0.68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ax - rad * 0.62, ay - rad * 0.35);
  ctx.lineTo(ax + rad * 0.62, ay + rad * 0.35);
  ctx.stroke();

  // Crisp 4-point optical glint star sweeping across polished brass rim
  if (gleam01 > 0.25) {
    const glA = (gleam01 - 0.25) / 0.75 * (0.72 + 0.25 * Math.sin(tSec * 4.2));
    const gx = ax + Math.cos(tSec * 1.8) * rad * 0.52;
    const gy = ay - Math.sin(tSec * 1.8) * rad * 0.42;
    const gr = 9.5 * s * glA;
    ctx.strokeStyle = `rgba(255, 255, 240, ${glA.toFixed(3)})`;
    ctx.lineWidth = Math.max(1.3, 1.9 * s);
    ctx.beginPath();
    ctx.moveTo(gx - gr, gy);
    ctx.lineTo(gx + gr, gy);
    ctx.moveTo(gx, gy - gr);
    ctx.lineTo(gx, gy + gr);
    ctx.stroke();
  }

  // Soft folded ivory linen polishing cloth in front hand
  ctx.fillStyle = isVoid ? "#F8FAFC" : "#F3EDE1";
  ctx.strokeStyle = isVoid ? "#E2E8F0" : INK_COLOR;
  ctx.lineWidth = ow * 0.7;
  traceRoundedRect(ctx, sk.frontHand.x - 10 * s, sk.frontHand.y - 7 * s, 20 * s, 14 * s, 5 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Ornate Moorish-bow brass sanctuary key held forward with warm threshold light bloom (`step_across_threshold`).
 */
function drawBrassArchKeyProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const beacon01 = clamp01(sk.mushafTurn01);

  const kx = sk.frontHand.x + f * 9 * s;
  const ky = sk.frontHand.y - 2 * s;
  const tipX = kx + f * 38 * s;

  ctx.save();
  // Warm feathered golden threshold beacon around key bit
  const glowR = (32 + beacon01 * 38) * s * (1 + Math.sin(tSec * 3.0) * 0.05);
  const kg = ctx.createRadialGradient(tipX, ky, 2 * s, tipX, ky, glowR);
  kg.addColorStop(0, `rgba(255, 244, 190, ${(0.38 + beacon01 * 0.5).toFixed(3)})`);
  kg.addColorStop(0.55, `rgba(245, 192, 82, ${(0.16 + beacon01 * 0.24).toFixed(3)})`);
  kg.addColorStop(1, "rgba(245, 192, 82, 0)");
  ctx.fillStyle = kg;
  ctx.beginPath();
  ctx.arc(tipX, ky, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Dark bronze outline backing so brass key reads with crisp contrast even against bright sunlit archways!
  ctx.strokeStyle = isVoid ? "#FEF3C7" : "#3B230B";
  ctx.lineWidth = Math.max(4.4, 5.8 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(kx, ky, 11.2 * s, 0, Math.PI * 2);
  ctx.moveTo(kx + f * 11.2 * s, ky);
  ctx.lineTo(tipX, ky);
  ctx.moveTo(tipX - f * 9 * s, ky);
  ctx.lineTo(tipX - f * 9 * s, ky + 10 * s);
  ctx.moveTo(tipX - f * 2.5 * s, ky);
  ctx.lineTo(tipX - f * 2.5 * s, ky + 12 * s);
  ctx.stroke();

  // Bright polished gold key core
  ctx.strokeStyle = isVoid ? "#FEF08A" : "#F5BE4B";
  ctx.lineWidth = Math.max(2.6, 3.6 * s);
  ctx.beginPath();
  ctx.arc(kx, ky, 11.2 * s, 0, Math.PI * 2);
  ctx.moveTo(kx + f * 11.2 * s, ky);
  ctx.lineTo(tipX, ky);
  ctx.moveTo(tipX - f * 9 * s, ky);
  ctx.lineTo(tipX - f * 9 * s, ky + 10 * s);
  ctx.moveTo(tipX - f * 2.5 * s, ky);
  ctx.lineTo(tipX - f * 2.5 * s, ky + 12 * s);
  ctx.stroke();
  ctx.restore();
}

/**
 * Hammered copper water flask pouring shimmering water into a seated traveler companion's clay bowl
 * (`share_water_traveler`). Companion is 100% faceless Salafi Halal silhouette.
 */
function drawTravelerWaterFlaskProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  beatProgress01: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const pourEnv = Math.sin(clamp01((beatProgress01 - 0.22) / 0.56) * Math.PI);
  const gratitude01 = smoothstep(clamp01((beatProgress01 - 0.50) / 0.42));
  const breath = Math.sin(tSec * 2.0 + 0.7) * 1.4 * s;

  // 1. Hammered copper flask held in hero's front hand
  const fx = sk.frontHand.x + f * 6 * s;
  const fy = sk.frontHand.y + 2 * s;
  const tilt = f * lerp(-0.12, 0.72, pourEnv);

  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(tilt);
  const flaskGrad = ctx.createLinearGradient(-12 * s, -18 * s, 14 * s, 18 * s);
  flaskGrad.addColorStop(0, isVoid ? "#F8FAFC" : "#F0B67F");
  flaskGrad.addColorStop(0.55, isVoid ? "#CBD5E1" : "#C97A40");
  flaskGrad.addColorStop(1, isVoid ? "#94A3B8" : "#8A4B20");
  ctx.fillStyle = flaskGrad;
  ctx.strokeStyle = isVoid ? "#E2E8F0" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  ctx.beginPath();
  ctx.ellipse(0, 4 * s, 12 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Narrow neck & spout
  traceRoundedRect(ctx, -4.5 * s, -17 * s, 9 * s, 10 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Seated traveler companion facing hero (-f) on a low stone step, cupping a terracotta bowl
  const seatX = sk.anchorX + f * 124 * s;
  const stepTopY = sk.floorY - 64 * s;
  const pelvis: Vec2 = { x: seatX, y: stepTopY - 8 * s };
  const shoulder: Vec2 = {
    x: seatX - f * 26 * s,
    y: sk.floorY - 178 * s + breath + gratitude01 * 5 * s,
  };
  const headCenter: Vec2 = {
    x: shoulder.x - f * (10 + gratitude01 * 5) * s,
    y: shoulder.y - 29 * s + gratitude01 * 4 * s,
  };
  const bowlX = seatX - f * 52 * s;
  const bowlY = sk.floorY - 118 * s;

  ctx.save();
  // Low traveler stone block + ground shadow
  if (!isVoid) {
    ctx.beginPath();
    ctx.ellipse(seatX - f * 12 * s, sk.floorY + 2 * s, 56 * s, 7.5 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(8, 12, 20, 0.28)";
    ctx.fill();
  }
  ctx.fillStyle = isVoid ? "rgba(206, 220, 240, 0.26)" : "#968E82";
  ctx.strokeStyle = isVoid ? "rgba(232, 242, 255, 0.55)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  traceRoundedRect(ctx, seatX - 30 * s, stepTopY, 60 * s, 64 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Traveler draped robe (sand tone, 100% faceless silhouette)
  const pal = GARMENT_PALETTES.sand;
  ctx.beginPath();
  ctx.moveTo(shoulder.x + f * 12 * s, shoulder.y - 3 * s);
  ctx.quadraticCurveTo(pelvis.x + f * 18 * s, lerp(shoulder.y, pelvis.y, 0.55), pelvis.x + f * 15 * s, pelvis.y + 8 * s);
  ctx.lineTo(seatX - f * 24 * s, sk.floorY - 16 * s);
  ctx.lineTo(seatX - f * 48 * s, sk.floorY - 16 * s);
  ctx.quadraticCurveTo(seatX - f * 52 * s, stepTopY + 4 * s, shoulder.x - f * 12 * s, shoulder.y + 2 * s);
  ctx.closePath();
  ctx.fillStyle = isVoid ? "rgba(232, 242, 255, 0.85)" : pal.main;
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.stroke();
  }

  // Traveler smooth faceless head & terracotta kufi
  ctx.beginPath();
  ctx.ellipse(headCenter.x, headCenter.y, sk.headRx * 0.92, sk.headRy * 0.92, 0, 0, Math.PI * 2);
  ctx.fillStyle = isVoid ? "rgba(238, 246, 255, 0.9)" : "#EFE7DA";
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.stroke();
  }

  // Traveler forearm reaching out to hold clay bowl
  ctx.strokeStyle = isVoid ? "rgba(235, 244, 255, 0.88)" : pal.shadow;
  ctx.lineWidth = 13 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(shoulder.x - f * 4 * s, shoulder.y + 10 * s);
  ctx.quadraticCurveTo(lerp(shoulder.x, bowlX, 0.48), shoulder.y + 44 * s, bowlX + f * 8 * s, bowlY + 4 * s);
  ctx.stroke();

  // Clay water bowl
  ctx.fillStyle = isVoid ? "#E2E8F0" : "#B86B43";
  ctx.strokeStyle = isVoid ? "#F8FAFC" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.82);
  ctx.beginPath();
  ctx.arc(bowlX, bowlY, 15 * s, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Shimmering curved water arc & rising golden barakah droplets during pour
  if (pourEnv > 0.06) {
    const spoutX = fx + f * Math.sin(Math.abs(tilt)) * 18 * s;
    const spoutY = fy - Math.cos(Math.abs(tilt)) * 14 * s;
    ctx.save();
    ctx.strokeStyle = isVoid
      ? `rgba(186, 230, 253, ${(0.82 * pourEnv).toFixed(3)})`
      : `rgba(56, 189, 248, ${(0.86 * pourEnv).toFixed(3)})`;
    ctx.lineWidth = (3.4 + pourEnv * 1.8) * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo(lerp(spoutX, bowlX, 0.55) + f * 6 * s, lerp(spoutY, bowlY, 0.35), bowlX, bowlY + 2 * s);
    ctx.stroke();

    // Inner specular highlight stream
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.70 * pourEnv).toFixed(3)})`;
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();

    // Splash ripples & glowing barakah motes rising above bowl
    for (let i = 0; i < 4; i++) {
      const phase = ((tSec * 2.2 + i * 0.25) % 1);
      const mx = bowlX + Math.sin(tSec * 3.1 + i * 2.1) * 14 * s;
      const my = bowlY - 6 * s - phase * 34 * s;
      const ma = Math.sin(phase * Math.PI) * pourEnv * 0.85;
      ctx.fillStyle = i % 2 === 0 ? `rgba(186, 230, 253, ${ma.toFixed(3)})` : `rgba(253, 224, 128, ${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, (2.2 + (1 - phase) * 1.8) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Respectful elder Muslim brother walking in synchronized cadence beside the hero with a carved wooden cane
 * (`guide_elder_across_bridge`). Strictly 100% faceless Salafi Halal silhouette.
 */
function drawElderCompanionCaneProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const stride = Math.sin(sk.stridePhase);
  const bob = Math.abs(Math.cos(sk.stridePhase)) * 3.2 * s;
  const ex = sk.anchorX + f * 86 * s;
  const floorY = sk.floorY;

  const pelvis: Vec2 = { x: ex, y: floorY - 144 * s - bob };
  const shoulder: Vec2 = { x: ex + f * 18 * s, y: pelvis.y - 78 * s };
  const head: Vec2 = { x: shoulder.x + f * 11 * s, y: shoulder.y - 29 * s };
  const caneHand: Vec2 = { x: shoulder.x + f * 30 * s + stride * 6 * s, y: shoulder.y + 42 * s };
  const caneTip: Vec2 = { x: caneHand.x + f * 14 * s, y: floorY - 2 * s };

  ctx.save();
  // Ground shadow beneath elder companion
  if (!isVoid) {
    ctx.beginPath();
    ctx.ellipse(ex + f * 8 * s, floorY + 2 * s, 44 * s, 6.5 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(8, 12, 20, 0.25)";
    ctx.fill();
  }

  // Synchronized stepping feet
  const footA = ex + f * (stride * 18) * s;
  const footB = ex - f * (stride * 18) * s;
  ctx.fillStyle = isVoid ? "rgba(226, 236, 250, 0.85)" : "#2C2620";
  for (const fx of [footA, footB]) {
    ctx.beginPath();
    ctx.ellipse(fx + f * 5 * s, floorY - 5 * s, 13 * s, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flowing modest slate-silver elder cloak
  const pal = GARMENT_PALETTES.slate;
  ctx.beginPath();
  ctx.moveTo(shoulder.x - f * 13 * s, shoulder.y - 4 * s);
  ctx.quadraticCurveTo(pelvis.x - f * 22 * s, lerp(shoulder.y, pelvis.y, 0.5), ex - f * 26 * s, floorY - 14 * s);
  ctx.lineTo(ex + f * 26 * s, floorY - 14 * s);
  ctx.quadraticCurveTo(pelvis.x + f * 24 * s, lerp(shoulder.y, pelvis.y, 0.55), shoulder.x + f * 13 * s, shoulder.y + 3 * s);
  ctx.closePath();
  ctx.fillStyle = isVoid ? "rgba(226, 238, 255, 0.82)" : pal.main;
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.5, ow * 0.88);
    ctx.stroke();
  }

  // Smooth faceless head + modest ivory kufi
  ctx.beginPath();
  ctx.ellipse(head.x, head.y, sk.headRx * 0.90, sk.headRy * 0.90, 0, 0, Math.PI * 2);
  ctx.fillStyle = isVoid ? "rgba(240, 247, 255, 0.92)" : "#EFE7DA";
  ctx.fill();
  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.4, ow * 0.85);
    ctx.stroke();
  }

  // Carved walnut walking cane
  ctx.strokeStyle = isVoid ? "rgba(248, 224, 166, 0.9)" : "#7A4F2B";
  ctx.lineWidth = 4.6 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(caneHand.x - f * 4 * s, caneHand.y - 6 * s);
  ctx.quadraticCurveTo(caneHand.x + f * 3 * s, caneHand.y - 12 * s, caneHand.x + f * 6 * s, caneHand.y);
  ctx.lineTo(caneTip.x, caneTip.y);
  ctx.stroke();

  // Elder's arm resting on cane handle
  ctx.strokeStyle = isVoid ? "rgba(232, 242, 255, 0.88)" : pal.shadow;
  ctx.lineWidth = 11.5 * s;
  ctx.beginPath();
  ctx.moveTo(shoulder.x + f * 4 * s, shoulder.y + 8 * s);
  ctx.quadraticCurveTo(lerp(shoulder.x, caneHand.x, 0.5), shoulder.y + 34 * s, caneHand.x, caneHand.y);
  ctx.stroke();

  // Warm subtle aura linking hero's steadying hand to elder's arm
  const linkX = (sk.frontHand.x + shoulder.x) * 0.5;
  const linkY = (sk.frontHand.y + shoulder.y + 18 * s) * 0.5;
  const pulse = 0.22 + Math.sin(tSec * 2.4) * 0.06;
  const aura = ctx.createRadialGradient(linkX, linkY, 2 * s, linkX, linkY, 34 * s);
  aura.addColorStop(0, `rgba(254, 240, 178, ${pulse.toFixed(3)})`);
  aura.addColorStop(1, "rgba(254, 240, 178, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(linkX, linkY, 34 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Low carved walnut scholar lectern with brass oil study lamp igniting into feathered volumetric glow
 * (`light_oil_candle_study`).
 */
function drawScholarStudyLampProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const ignite01 = clamp01(sk.mushafTurn01);
  const standX = sk.anchorX + f * 68 * s;
  const standTopY = sk.floorY - 62 * s;
  const flameX = standX;
  const flameY = standTopY - 30 * s;

  ctx.save();
  // Ground shadow
  if (!isVoid) {
    ctx.beginPath();
    ctx.ellipse(standX, sk.floorY + 2 * s, 46 * s, 7 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(8, 12, 20, 0.30)";
    ctx.fill();
  }

  // Low carved walnut study table
  ctx.fillStyle = isVoid ? "rgba(208, 222, 244, 0.26)" : "#6F4A2B";
  ctx.strokeStyle = isVoid ? "rgba(238, 246, 255, 0.65)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  traceRoundedRect(ctx, standX - 36 * s, standTopY, 72 * s, 10 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, standX - 28 * s, standTopY + 10 * s, 10 * s, 52 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, standX + 18 * s, standTopY + 10 * s, 10 * s, 52 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();

  // Tall antique brass candlestick / study oil lamp holder (classical column, NOT genie lamp!)
  ctx.fillStyle = isVoid ? "#F3D179" : "#D6A13C";
  traceRoundedRect(ctx, standX - 13 * s, standTopY - 7 * s, 26 * s, 7 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, standX - 4 * s, standTopY - 22 * s, 8 * s, 16 * s, 2 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isVoid ? "#FFFBEB" : "#F5EBD6";
  traceRoundedRect(ctx, standX - 5.5 * s, standTopY - 31 * s, 11 * s, 10 * s, 2 * s);
  ctx.fill();
  ctx.stroke();

  // Multi-layer feathered volumetric flame & warm study halo on ignition
  if (ignite01 > 0.04) {
    const flicker = 1 + Math.sin(tSec * 10.5) * 0.06 + Math.cos(tSec * 16.2) * 0.03;
    const haloR = (54 + ignite01 * 76) * s * flicker;
    const halo = ctx.createRadialGradient(flameX, flameY - 8 * s, 3 * s, flameX, flameY - 8 * s, haloR);
    halo.addColorStop(0, `rgba(255, 247, 206, ${(0.58 * ignite01).toFixed(3)})`);
    halo.addColorStop(0.35, `rgba(245, 179, 66, ${(0.28 * ignite01).toFixed(3)})`);
    halo.addColorStop(1, "rgba(245, 179, 66, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(flameX, flameY - 8 * s, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Teardrop flame core
    const fh = 18 * s * ignite01 * flicker;
    const fw = 7.5 * s * ignite01;
    const sway = Math.sin(tSec * 8.4) * 1.8 * s;
    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(flameX, flameY - fh);
    ctx.quadraticCurveTo(flameX + fw + sway, flameY - fh * 0.35, flameX, flameY);
    ctx.quadraticCurveTo(flameX - fw + sway, flameY - fh * 0.35, flameX, flameY - fh);
    ctx.fill();

    ctx.fillStyle = "#FFFDF2";
    ctx.beginPath();
    ctx.ellipse(flameX + sway * 0.3, flameY - fh * 0.34, fw * 0.44, fh * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rising golden warm embers
    for (let i = 0; i < 3; i++) {
      const ep = (tSec * 1.1 + i * 0.33) % 1;
      const ex = flameX + Math.sin(tSec * 2.5 + i * 2.2) * 12 * s;
      const ey = flameY - 16 * s - ep * 48 * s;
      const ea = Math.sin(ep * Math.PI) * ignite01 * 0.72;
      ctx.fillStyle = `rgba(254, 240, 170, ${ea.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.0 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Desert loam mound with glowing date seed unfurling into lush twin emerald palm fronds
 * (`plant_date_palm_seed`).
 */
function drawDatePalmSproutBedProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const grow01 = clamp01(sk.mushafTurn01);
  const bx = sk.anchorX + f * 74 * s;
  const by = sk.floorY;

  ctx.save();
  // Warm desert loam soil mound
  ctx.fillStyle = isVoid ? "rgba(210, 224, 242, 0.34)" : "#785334";
  ctx.strokeStyle = isVoid ? "rgba(240, 248, 255, 0.65)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  ctx.beginPath();
  ctx.moveTo(bx - 38 * s, by);
  ctx.quadraticCurveTo(bx, by - 22 * s, bx + 38 * s, by);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden barakah radiance rising from planted seed
  const glowR = (24 + grow01 * 56) * s;
  const glow = ctx.createRadialGradient(bx, by - 16 * s, 2 * s, bx, by - 16 * s, glowR);
  glow.addColorStop(0, `rgba(253, 224, 128, ${(0.22 + grow01 * 0.34).toFixed(3)})`);
  glow.addColorStop(0.55, `rgba(52, 211, 153, ${(0.12 + grow01 * 0.18).toFixed(3)})`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(bx, by - 16 * s, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Unfurling stem & curved emerald palm fronds
  if (grow01 > 0.04) {
    const breeze = Math.sin(tSec * 2.4) * 4.5 * s * grow01;
    const stemH = lerp(10, 82, grow01) * s;
    const topX = bx + breeze * 0.4;
    const topY = by - 12 * s - stemH;

    ctx.strokeStyle = isVoid ? "#A7F3D0" : "#15803D";
    ctx.lineWidth = (3.2 + grow01 * 2.2) * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx, by - 10 * s);
    ctx.quadraticCurveTo(bx + breeze * 0.2, by - 10 * s - stemH * 0.55, topX, topY);
    ctx.stroke();

    const frondScale = smoothstep(clamp01((grow01 - 0.14) / 0.86));
    if (frondScale > 0.04) {
      const frondSpecs = [
        { dir: -1, len: 42, drop: 14, lift: 22 },
        { dir: 1, len: 44, drop: 12, lift: 24 },
        { dir: -0.55, len: 34, drop: -6, lift: 32 },
        { dir: 0.55, len: 34, drop: -8, lift: 32 },
      ];
      for (const fr of frondSpecs) {
        const fx = topX + fr.dir * fr.len * frondScale * s + breeze;
        const fy = topY + fr.drop * frondScale * s;
        ctx.fillStyle = isVoid ? "rgba(167, 243, 208, 0.86)" : "#22C55E";
        ctx.strokeStyle = isVoid ? "#ECFDF5" : INK_COLOR;
        ctx.lineWidth = Math.max(1.2, ow * 0.7);
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(lerp(topX, fx, 0.48), topY - fr.lift * frondScale * s, fx, fy);
        ctx.quadraticCurveTo(lerp(topX, fx, 0.52), topY - (fr.lift - 13) * frondScale * s, topX, topY);
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/**
 * Carved stone sanctuary plaque & hanging geometric tapestry (0 letters, pure Rub-el-Hizb geometry)
 * traced by the scholar (`read_hanging_wall_scroll`).
 */
function drawHangingArchScrollProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const trace01 = clamp01(sk.mushafTurn01);
  const px = sk.anchorX + f * 96 * s;
  const py = sk.floorY - 224 * s;
  const pw = 54 * s;
  const ph = 92 * s;
  const sway = Math.sin(tSec * 1.4) * 1.6 * s;

  ctx.save();
  // Soft illuminated aura behind geometric scroll
  const aura = ctx.createRadialGradient(px, py, 6 * s, px, py, 74 * s);
  aura.addColorStop(0, `rgba(248, 214, 126, ${(0.22 + trace01 * 0.24).toFixed(3)})`);
  aura.addColorStop(1, "rgba(248, 214, 126, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(px, py, 74 * s, 0, Math.PI * 2);
  ctx.fill();

  // Carved walnut top & bottom scroll dowels
  ctx.fillStyle = isVoid ? "#E2E8F0" : "#6E4826";
  ctx.strokeStyle = isVoid ? "#F8FAFC" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  traceRoundedRect(ctx, px - pw * 0.62, py - ph * 0.52, pw * 1.24, 8 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Hanging parchment panel with subtle breeze sway
  ctx.fillStyle = isVoid ? "rgba(248, 250, 252, 0.88)" : "#F4EBD5";
  ctx.beginPath();
  ctx.moveTo(px - pw * 0.5, py - ph * 0.44);
  ctx.lineTo(px + pw * 0.5, py - ph * 0.44);
  ctx.quadraticCurveTo(px + pw * 0.5 + sway, py, px + pw * 0.5 + sway * 1.2, py + ph * 0.48);
  ctx.lineTo(px - pw * 0.5 + sway * 1.2, py + ph * 0.48);
  ctx.quadraticCurveTo(px - pw * 0.5 + sway, py, px - pw * 0.5, py - ph * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  traceRoundedRect(ctx, px - pw * 0.62 + sway * 1.2, py + ph * 0.46, pw * 1.24, 8 * s, 4 * s);
  ctx.fillStyle = isVoid ? "#E2E8F0" : "#6E4826";
  ctx.fill();
  ctx.stroke();

  // Pure Islamic geometric Rub-el-Hizb 8-point star emblem inside scroll (ZERO text/letters!)
  const starR = 14 * s;
  ctx.save();
  ctx.translate(px + sway * 0.6, py - 4 * s);
  ctx.strokeStyle = isVoid ? "#F59E0B" : "#B88224";
  ctx.lineWidth = 2.0 * s;
  for (let rot = 0; rot < 2; rot++) {
    ctx.save();
    ctx.rotate((rot * Math.PI) / 4);
    ctx.strokeRect(-starR * 0.72, -starR * 0.72, starR * 1.44, starR * 1.44);
    ctx.restore();
  }
  ctx.fillStyle = `rgba(245, 185, 66, ${(0.35 + trace01 * 0.45).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, 0, 5.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/**
 * Carved marble mosque threshold step & hand palm-fiber brush sweeping shimmering dust motes away
 * (`dust_off_mosque_threshold`).
 */
function drawThresholdStoneBrushProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const clean01 = clamp01(sk.mushafTurn01);
  const stepX = sk.anchorX + f * 66 * s;
  const floorY = sk.floorY;

  ctx.save();
  // Carved marble sanctuary threshold slab
  ctx.fillStyle = isVoid ? "rgba(226, 238, 252, 0.30)" : "#DDD5C4";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.65)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  traceRoundedRect(ctx, stepX - 42 * s, floorY - 12 * s, 84 * s, 12 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Warm sanctuary polish sheen rising as threshold gets swept clean
  if (clean01 > 0.1) {
    const sheen = ctx.createRadialGradient(stepX, floorY - 12 * s, 4 * s, stepX, floorY - 12 * s, 54 * s);
    sheen.addColorStop(0, `rgba(255, 244, 198, ${(0.36 * clean01).toFixed(3)})`);
    sheen.addColorStop(1, "rgba(255, 244, 198, 0)");
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.arc(stepX, floorY - 12 * s, 54 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hand palm-fiber sanctuary whisk/brush anchored to hero's front hand, sweeping flush across marble slab
  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;
  const handleLen = Math.max(26 * s, Math.min(72 * s, floorY - 26 * s - hy));
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(f * 0.24);
  ctx.fillStyle = isVoid ? "#F3D179" : "#8A5A32";
  traceRoundedRect(ctx, -4.5 * s, -4 * s, 9 * s, handleLen, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isVoid ? "#FDE68A" : "#D6AE66";
  ctx.beginPath();
  ctx.moveTo(-6 * s, handleLen - 4 * s);
  ctx.lineTo(6 * s, handleLen - 4 * s);
  ctx.lineTo(14 * s, handleLen + 16 * s);
  ctx.lineTo(-14 * s, handleLen + 16 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Animated golden dust motes lifting away during the sweep
  const sweepActive = Math.sin(clean01 * Math.PI);
  if (sweepActive > 0.05) {
    for (let i = 0; i < 5; i++) {
      const mp = (tSec * 1.9 + i * 0.2) % 1;
      const mx = stepX + f * (mp * 42 + (i - 2) * 8) * s;
      const my = floorY - 14 * s - Math.sin(mp * Math.PI) * (18 + i * 4) * s;
      const ma = Math.sin(mp * Math.PI) * sweepActive * 0.78;
      ctx.fillStyle = `rgba(253, 224, 138, ${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, (1.8 + (1 - mp) * 1.6) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Heavy dust-laden travel cloak unfastened and neatly folded onto the sanctuary floor with warm golden relief motes (`unfasten_travel_cloak`).
 */
function drawDustyTravelCloakProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const fold01 = smootherstep(clamp01(prog / 0.68));
  const relief01 = smootherstep(clamp01((prog - 0.58) / 0.42));

  const handMidX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 12 * s;
  const handMidY = (sk.frontHand.y + sk.backHand.y) * 0.5 + 10 * s;
  const floorRestX = sk.anchorX + f * 76 * s;
  const floorRestY = sk.floorY - 12 * s;
  const cx = lerp(handMidX, floorRestX, fold01);
  const cy = lerp(handMidY, floorRestY, fold01);
  const cloakW = lerp(34, 48, fold01) * s;
  const cloakH = lerp(52, 20, fold01) * s;

  ctx.save();
  if (relief01 > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const auraR = (62 + relief01 * 56) * s;
    const ag = ctx.createRadialGradient(sk.chest.x, sk.chest.y - 12 * s, 4 * s, sk.chest.x, sk.chest.y - 12 * s, auraR);
    ag.addColorStop(0, `rgba(255, 240, 186, ${(0.36 * relief01).toFixed(3)})`);
    ag.addColorStop(0.55, `rgba(245, 198, 92, ${(0.14 * relief01).toFixed(3)})`);
    ag.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(sk.chest.x, sk.chest.y - 12 * s, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (fold01 > 0.2) {
    ctx.fillStyle = isVoid ? "rgba(255,244,210,0.12)" : "rgba(10,14,22,0.22)";
    ctx.beginPath();
    ctx.ellipse(floorRestX, sk.floorY - 2 * s, cloakW * 0.65 * fold01, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const cg = ctx.createLinearGradient(cx - cloakW * 0.5, cy - cloakH * 0.5, cx + cloakW * 0.5, cy + cloakH * 0.5);
  cg.addColorStop(0, isVoid ? "#94A3B8" : "#8B6F52");
  cg.addColorStop(0.55, isVoid ? "#64748B" : "#6B523A");
  cg.addColorStop(1, isVoid ? "#334155" : "#4A3624");
  ctx.fillStyle = cg;
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow;
  traceRoundedRect(ctx, cx - cloakW * 0.5, cy - cloakH * 0.5, cloakW, cloakH, 9 * s);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = isVoid ? "#FDE68A" : "#D4A146";
  ctx.lineWidth = Math.max(1.4, 2.0 * s);
  ctx.beginPath();
  ctx.moveTo(cx - cloakW * 0.36, cy);
  ctx.lineTo(cx + cloakW * 0.36, cy);
  ctx.stroke();
  ctx.fillStyle = "#F5C253";
  ctx.beginPath();
  ctx.arc(cx, cy - cloakH * 0.22, 4.2 * s, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const ph = ((tSec * 0.72 + i * 0.25) % 1 + 1) % 1;
    const env = Math.sin(ph * Math.PI);
    const mx = cx + Math.sin(tSec * 1.4 + i * 1.9) * 20 * s;
    const my = cy - ph * 34 * s;
    ctx.fillStyle = `rgba(253, 230, 138, ${(0.55 * env * (0.35 + 0.65 * fold01)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, 2.1 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Carved cedar low lectern with an unfurling illuminated parchment path scroll (`roll_out_scroll_map`).
 */
function drawBrassScrollTableProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const unfurl01 = smootherstep(clamp01(prog / 0.55));
  const trace01 = smootherstep(clamp01((prog - 0.48) / 0.52));

  const tx = sk.anchorX + f * 92 * s;
  const topY = sk.pelvis.y - 36 * s;
  const tableW = 74 * s;
  const scrollW = lerp(18, 62, unfurl01) * s;

  ctx.save();
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.fillStyle = isVoid ? "#4A3520" : "#6F4829";
  ctx.lineWidth = ow;
  for (const side of [-1, 1] as const) {
    const lx = tx + side * 26 * s;
    traceRoundedRect(ctx, lx - 4 * s, topY + 6 * s, 8 * s, Math.max(18 * s, sk.floorY - (topY + 6 * s)), 3 * s);
    ctx.fill();
    ctx.stroke();
  }
  traceRoundedRect(ctx, tx - tableW * 0.5, topY - 4 * s, tableW, 11 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  const sx = tx - scrollW * 0.5;
  const sy = topY - 12 * s;
  ctx.fillStyle = isVoid ? "#FEF9E7" : "#F8EED6";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  traceRoundedRect(ctx, sx, sy, scrollW, 10 * s, 2 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#D4A146";
  for (const endX of [sx, sx + scrollW]) {
    ctx.beginPath();
    ctx.arc(endX, sy + 5 * s, 5.4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (trace01 > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = (42 + trace01 * 34) * s;
    const gg = ctx.createRadialGradient(tx, sy - 6 * s, 2 * s, tx, sy - 6 * s, glowR);
    gg.addColorStop(0, `rgba(255, 246, 198, ${(0.52 * trace01 * (0.9 + 0.1 * Math.sin(tSec * 2.4))).toFixed(3)})`);
    gg.addColorStop(0.55, `rgba(245, 198, 92, ${(0.20 * trace01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(tx, sy - 6 * s, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Tall brass crescent-finial lantern staff planted upright into courtyard stone with volumetric golden beacon aura (`raise_crescent_beacon`).
 */
function drawCrescentLanternStaffProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const ignite01 = smootherstep(clamp01((prog - 0.18) / 0.72));

  const staffX = lerp(sk.backHand.x, sk.frontHand.x, 0.55) + f * 8 * s;
  const baseY = sk.floorY - 2 * s;
  const topY = sk.frontHand.y - 68 * s;
  const lanternY = topY + 24 * s;
  const flicker = 0.92 + 0.08 * Math.sin(tSec * 4.2);

  ctx.save();
  if (ignite01 > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const outerR = (78 + ignite01 * 76) * s * flicker;
    const bg = ctx.createRadialGradient(staffX, lanternY, 4 * s, staffX, lanternY, outerR);
    bg.addColorStop(0, `rgba(255, 250, 218, ${(0.64 * ignite01).toFixed(3)})`);
    bg.addColorStop(0.38, `rgba(248, 204, 102, ${(0.28 * ignite01).toFixed(3)})`);
    bg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(staffX, lanternY, outerR, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(staffX, sk.floorY - 2 * s);
    ctx.scale(1, 0.24);
    const poolR = (75 + ignite01 * 65) * s;
    const pg = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, poolR);
    pg.addColorStop(0, `rgba(255, 232, 162, ${(0.34 * ignite01).toFixed(3)})`);
    pg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, poolR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = Math.max(4.5, 6.2 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(staffX, baseY);
  ctx.lineTo(staffX, topY);
  ctx.stroke();
  ctx.strokeStyle = isVoid ? "#F5C253" : "#C89232";
  ctx.lineWidth = Math.max(2.4, 3.4 * s);
  ctx.beginPath();
  ctx.moveTo(staffX, baseY);
  ctx.lineTo(staffX, topY);
  ctx.stroke();

  ctx.strokeStyle = "#F5C253";
  ctx.lineWidth = Math.max(2.2, 3.0 * s);
  ctx.beginPath();
  ctx.arc(staffX, topY - 10 * s, 10 * s, Math.PI * 0.2, Math.PI * 1.65, false);
  ctx.stroke();

  const cageW = 24 * s;
  const cageH = 30 * s;
  ctx.fillStyle = isVoid
    ? `rgba(255, 244, 186, ${(0.45 + 0.50 * ignite01).toFixed(3)})`
    : `rgba(255, 224, 130, ${(0.42 + 0.54 * ignite01).toFixed(3)})`;
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow;
  traceRoundedRect(ctx, staffX - cageW * 0.5, lanternY - cageH * 0.5, cageW, cageH, 6 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFDF2";
  ctx.beginPath();
  ctx.ellipse(staffX, lanternY + 2 * s, 4.2 * s * (0.6 + 0.4 * ignite01), 7.8 * s * (0.6 + 0.4 * ignite01), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Hammered copper herbal/honey healing bowl with rising delicate C∞ steam wisps (`cradle_healing_bowl`).
 */
function drawCopperHerbalBowlProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);

  const bx = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 10 * s;
  const by = (sk.frontHand.y + sk.backHand.y) * 0.5 - 4 * s;
  const bowlR = 17 * s;

  ctx.save();
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const glowR = (38 + prog * 24) * s;
  const bg = ctx.createRadialGradient(bx, by - 4 * s, 2 * s, bx, by - 4 * s, glowR);
  bg.addColorStop(0, `rgba(255, 232, 168, ${(0.34 + prog * 0.22).toFixed(3)})`);
  bg.addColorStop(0.6, `rgba(234, 152, 62, ${(0.14 + prog * 0.10).toFixed(3)})`);
  bg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(bx, by - 4 * s, glowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const cg = ctx.createLinearGradient(bx - bowlR, by - 6 * s, bx + bowlR, by + 12 * s);
  cg.addColorStop(0, isVoid ? "#FDE68A" : "#F0A85B");
  cg.addColorStop(0.55, isVoid ? "#D97706" : "#C96E2D");
  cg.addColorStop(1, isVoid ? "#78350F" : "#7D3E16");
  ctx.fillStyle = cg;
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.beginPath();
  ctx.arc(bx, by - 2 * s, bowlR, 0, Math.PI, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#F7C948";
  ctx.beginPath();
  ctx.ellipse(bx, by - 2 * s, bowlR * 0.92, 4.4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const ph = ((tSec * 0.62 + i * 0.33) % 1 + 1) % 1;
    const env = Math.sin(ph * Math.PI);
    const sx = bx + (i - 1) * 7.5 * s;
    const sy0 = by - 7 * s - ph * 10 * s;
    const sy1 = sy0 - 24 * s;
    const sway = Math.sin(tSec * 2.2 + i * 1.7) * 5.5 * s;
    ctx.strokeStyle = `rgba(255, 248, 224, ${(0.52 * env * env).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    ctx.beginPath();
    ctx.moveTo(sx, sy0);
    ctx.quadraticCurveTo(sx + sway, (sy0 + sy1) * 0.5, sx - sway * 0.6, sy1);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Carved limestone waystone milestone seated firmly on the path with illuminating 8-point golden Rub-el-Hizb emblem (`place_stone_milestone`).
 */
function drawCarvedWaystonePillarProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const seat01 = smootherstep(clamp01(prog / 0.55));
  const glow01 = smootherstep(clamp01((prog - 0.45) / 0.55));

  const px = sk.anchorX + f * 88 * s;
  const baseY = sk.floorY - 2 * s - (1 - seat01) * 14 * s;
  const pilW = 42 * s;
  const pilH = 82 * s;

  ctx.save();
  ctx.fillStyle = isVoid ? "rgba(255,244,210,0.14)" : "rgba(10,14,22,0.26)";
  ctx.beginPath();
  ctx.ellipse(px, sk.floorY - 1 * s, pilW * 0.72, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  const sg = ctx.createLinearGradient(px - pilW * 0.5, baseY - pilH, px + pilW * 0.5, baseY);
  sg.addColorStop(0, isVoid ? "#CBD5E1" : "#E7DFCF");
  sg.addColorStop(0.55, isVoid ? "#94A3B8" : "#C6B99E");
  sg.addColorStop(1, isVoid ? "#475569" : "#8B7D64");
  ctx.fillStyle = sg;
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.beginPath();
  ctx.moveTo(px - pilW * 0.5, baseY);
  ctx.lineTo(px - pilW * 0.48, baseY - pilH * 0.74);
  ctx.quadraticCurveTo(px - pilW * 0.42, baseY - pilH * 0.96, px, baseY - pilH);
  ctx.quadraticCurveTo(px + pilW * 0.42, baseY - pilH * 0.96, px + pilW * 0.48, baseY - pilH * 0.74);
  ctx.lineTo(px + pilW * 0.5, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const starY = baseY - pilH * 0.56;
  const starR = 11.5 * s;
  if (glow01 > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (36 + glow01 * 34) * s;
    const gg = ctx.createRadialGradient(px, starY, 2 * s, px, starY, gr);
    gg.addColorStop(0, `rgba(255, 246, 198, ${(0.58 * glow01 * (0.9 + 0.1 * Math.sin(tSec * 2.5))).toFixed(3)})`);
    gg.addColorStop(0.55, `rgba(245, 198, 92, ${(0.22 * glow01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(px, starY, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = glow01 > 0.2 ? "#FDE68A" : "#C69538";
  ctx.lineWidth = Math.max(1.5, 2.0 * s);
  for (const rot of [0, Math.PI / 4]) {
    ctx.save();
    ctx.translate(px, starY);
    ctx.rotate(rot);
    ctx.strokeRect(-starR * 0.65, -starR * 0.65, starR * 1.3, starR * 1.3);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Ornate Damascus brass Fanous lantern swinging smoothly with stride pendulum lag + moving floor light pool (`walk_lantern_procession`).
 */
function drawSwingingBrassFanousProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const swingAng = Math.sin((sk.stridePhase ?? tSec * 2.2) - 0.65) * 0.24 * f;
  const flicker = 0.93 + 0.07 * Math.sin(tSec * 5.2);

  const gripX = sk.frontHand.x + f * 4 * s;
  const gripY = sk.frontHand.y + 2 * s;
  const chainLen = 22 * s;
  const bodyX = gripX + Math.sin(swingAng) * chainLen;
  const bodyY = gripY + Math.cos(swingAng) * chainLen + 14 * s;

  ctx.save();
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.save();
  ctx.translate(bodyX, sk.floorY - 2 * s);
  ctx.scale(1, 0.24);
  const poolR = 110 * s * flicker;
  const pg = ctx.createRadialGradient(0, 0, 5 * s, 0, 0, poolR);
  pg.addColorStop(0, "rgba(255, 234, 166, 0.34)");
  pg.addColorStop(0.55, "rgba(245, 192, 74, 0.14)");
  pg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(0, 0, poolR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const haloR = 84 * s * flicker;
  const hg = ctx.createRadialGradient(bodyX, bodyY, 4 * s, bodyX, bodyY, haloR);
  hg.addColorStop(0, "rgba(255, 250, 218, 0.64)");
  hg.addColorStop(0.4, "rgba(248, 204, 98, 0.26)");
  hg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(bodyX, bodyY, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.translate(gripX, gripY);
  ctx.rotate(-swingAng);
  ctx.strokeStyle = isVoid ? "#FEF3C7" : "#D4A146";
  ctx.lineWidth = Math.max(1.8, 2.4 * s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, chainLen);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "#D49B35" : "#B57E24";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.moveTo(-12 * s, chainLen + 8 * s);
  ctx.quadraticCurveTo(0, chainLen - 6 * s, 12 * s, chainLen + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFE58F";
  traceRoundedRect(ctx, -11 * s, chainLen + 8 * s, 22 * s, 26 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFDF4";
  ctx.beginPath();
  ctx.ellipse(0, chainLen + 22 * s, 4.0 * s, 7.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isVoid ? "#D49B35" : "#B57E24";
  ctx.beginPath();
  ctx.moveTo(-10 * s, chainLen + 34 * s);
  ctx.lineTo(10 * s, chainLen + 34 * s);
  ctx.lineTo(0, chainLen + 42 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Earthenware olive-oil pitcher pouring golden oil into a carved sanctuary stone oil lamp
 * with rising luminous flame (`pour_olive_oil_lamp`).
 */
function drawClayOilLampJugProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pourEnv = Math.sin(clamp01((prog - 0.06) / 0.54) * Math.PI);
  const flame01 = smootherstep(clamp01((prog - 0.44) / 0.42));
  const pedX = sk.anchorX + f * 78 * s;
  const floorY = sk.floorY;
  const lampY = floorY - 88 * s;

  ctx.save();
  // Carved sandstone lamp pedestal grounded on floorY
  ctx.fillStyle = isVoid ? "rgba(220, 232, 248, 0.24)" : "#C9BDA6";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.62)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  traceRoundedRect(ctx, pedX - 18 * s, floorY - 12 * s, 36 * s, 12 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, pedX - 10 * s, lampY + 12 * s, 20 * s, floorY - lampY - 22 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Ornate brass oil-lamp reservoir bowl
  ctx.fillStyle = isVoid ? "#F3D179" : "#D49B35";
  ctx.beginPath();
  ctx.moveTo(pedX - 24 * s, lampY + 4 * s);
  ctx.quadraticCurveTo(pedX, lampY + 22 * s, pedX + 26 * s, lampY + 2 * s);
  ctx.lineTo(pedX + 20 * s, lampY - 4 * s);
  ctx.lineTo(pedX - 18 * s, lampY - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Earthenware olive-oil jug held & tilted by hero's front hand
  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;
  const tilt = f * (0.18 + pourEnv * 0.72);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(tilt);
  ctx.fillStyle = isVoid ? "rgba(248, 224, 166, 0.78)" : "#B97343";
  ctx.beginPath();
  ctx.ellipse(0, 8 * s, 13 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, -5 * s, -14 * s, 10 * s, 12 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Continuous golden olive-oil ribbon pouring from jug spout into brass lamp bowl
  if (pourEnv > 0.04) {
    const spoutX = hx + f * (10 + pourEnv * 6) * s;
    const spoutY = hy - 4 * s;
    ctx.save();
    ctx.strokeStyle = `rgba(245, 198, 72, ${(0.88 * pourEnv).toFixed(3)})`;
    ctx.lineWidth = (2.4 + pourEnv * 2.2) * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo((spoutX + pedX) * 0.5, (spoutY + lampY) * 0.5 - 6 * s, pedX, lampY - 2 * s);
    ctx.stroke();
    ctx.restore();
  }

  // Luminous golden sanctuary lamp flame & radial volumetric warm glow
  if (flame01 > 0.02) {
    const flicker = Math.sin(tSec * 7.2) * 1.8 * s;
    const glowR = (38 + flame01 * 56) * s;
    const g = ctx.createRadialGradient(pedX, lampY - 18 * s, 2 * s, pedX, lampY - 18 * s, glowR);
    g.addColorStop(0, `rgba(255, 250, 214, ${(0.72 * flame01).toFixed(3)})`);
    g.addColorStop(0.45, `rgba(245, 184, 65, ${(0.34 * flame01).toFixed(3)})`);
    g.addColorStop(1, "rgba(245, 184, 65, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pedX, lampY - 18 * s, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFF7CC";
    ctx.beginPath();
    ctx.moveTo(pedX, lampY - 34 * s * flame01 + flicker * 0.4);
    ctx.quadraticCurveTo(pedX + 9 * s * flame01, lampY - 14 * s, pedX, lampY - 4 * s);
    ctx.quadraticCurveTo(pedX - 9 * s * flame01, lampY - 14 * s, pedX, lampY - 34 * s * flame01 + flicker * 0.4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Overhanging orchard fig bough & woven palm harvest basket (`gather_harvest_figs`).
 */
function drawWovenFigBasketProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const breeze = Math.sin(tSec * 2.1) * 4.5 * s;
  const boughX = sk.anchorX + f * 92 * s;
  const boughY = sk.floorY - 268 * s;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.65)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.82);

  // Overhanging sunlit fig branch extending naturally from orchard edge (never floating mid-air)
  ctx.strokeStyle = isVoid ? "rgba(232, 214, 178, 0.72)" : "#6D4C30";
  ctx.lineWidth = 5.2 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(boughX + f * 220 * s, boughY - 46 * s);
  ctx.quadraticCurveTo(boughX + f * 48 * s, boughY - 12 * s + breeze * 0.3, boughX - f * 24 * s, boughY + 6 * s + breeze);
  ctx.stroke();

  // Rich fig leaves & hanging ripe figs along orchard bough
  const leafFill = isVoid ? "rgba(110, 231, 183, 0.58)" : "#2F855A";
  for (let i = 0; i < 6; i++) {
    const lx = boughX + f * (96 - i * 24) * s;
    const ly = boughY - 16 * s + i * 4 * s + breeze * (0.2 + i * 0.14);
    ctx.fillStyle = leafFill;
    ctx.beginPath();
    ctx.ellipse(lx, ly - 10 * s, 14 * s, 7.5 * s, f * (0.28 - i * 0.10), 0, Math.PI * 2);
    ctx.fill();
  }
  const figAlpha1 = 1 - smootherstep(clamp01((prog - 0.18) / 0.20));
  const figAlpha2 = 1 - smootherstep(clamp01((prog - 0.54) / 0.20));
  for (const [fxOff, a] of [[-12, figAlpha1], [10, figAlpha2]] as const) {
    if (a > 0.04) {
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.fillStyle = isVoid ? "#F3D179" : "#6B3F69";
      ctx.beginPath();
      ctx.arc(boughX + f * fxOff * s, boughY + 12 * s + breeze * 0.7, 6.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Woven palm harvest basket cradled smoothly in hero's back hand
  const bx = sk.backHand.x + f * 10 * s;
  const by = sk.backHand.y + 8 * s;
  ctx.fillStyle = isVoid ? "rgba(243, 209, 121, 0.72)" : "#C89B54";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 230, 0.75)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(bx - 18 * s, by - 8 * s);
  ctx.lineTo(bx + 18 * s, by - 8 * s);
  ctx.lineTo(bx + 13 * s, by + 14 * s);
  ctx.lineTo(bx - 13 * s, by + 14 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Harvested figs glowing warmly inside basket as progress increases
  const collected = Math.min(4, Math.floor(prog * 4.5));
  for (let c = 0; c < collected; c++) {
    ctx.fillStyle = isVoid ? "#FDE68A" : "#7B4B7A";
    ctx.beginPath();
    ctx.arc(bx + (-9 + c * 6) * s, by - 10 * s, 5.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Wind-bent olive sapling being braced with twin wooden stakes until it stands straight and blooms
 * (`shelter_sapling_from_wind`).
 */
function drawWindbreakOliveSaplingProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const stakeIn = smootherstep(clamp01((prog - 0.14) / 0.40));
  const bloom01 = smootherstep(clamp01((prog - 0.48) / 0.46));
  const sx = sk.anchorX + f * 74 * s;
  const floorY = sk.floorY;

  ctx.save();
  // Fertile soil mound
  ctx.fillStyle = isVoid ? "rgba(210, 224, 240, 0.25)" : "#6B4E33";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.55)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(sx - 30 * s, floorY);
  ctx.quadraticCurveTo(sx, floorY - 14 * s, sx + 30 * s, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Protective cedar stakes rising smoothly into place around the sapling
  if (stakeIn > 0.03) {
    ctx.strokeStyle = isVoid ? "#F3D179" : "#8B5E34";
    ctx.lineWidth = 4.2 * s;
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      const stH = 54 * s * stakeIn;
      ctx.beginPath();
      ctx.moveTo(sx + side * 16 * s, floorY - 4 * s);
      ctx.lineTo(sx + side * 10 * s, floorY - 4 * s - stH);
      ctx.stroke();
    }
    // Twine tie binding sapling gently to stakes
    ctx.strokeStyle = isVoid ? "#FEF3C7" : "#D6AE66";
    ctx.lineWidth = 2.2 * s;
    ctx.beginPath();
    ctx.moveTo(sx - 12 * s, floorY - 36 * s * stakeIn);
    ctx.lineTo(sx + 12 * s, floorY - 36 * s * stakeIn);
    ctx.stroke();
  }

  // Olive sapling trunk straightening from wind-bent tilt to strong vertical resilience
  const gust = (1 - stakeIn * 0.82) * (16 + Math.sin(tSec * 4.2) * 5) * s;
  const topX = sx + f * gust;
  const topY = floorY - (74 + bloom01 * 28) * s;
  ctx.strokeStyle = isVoid ? "rgba(245, 248, 255, 0.88)" : "#5D4027";
  ctx.lineWidth = (3.4 + bloom01 * 1.4) * s;
  ctx.beginPath();
  ctx.moveTo(sx, floorY - 8 * s);
  ctx.quadraticCurveTo(sx + f * gust * 0.4, floorY - 42 * s, topX, topY);
  ctx.stroke();

  // Canopy leaves expanding with warm golden protection aura
  const leafR = (12 + bloom01 * 14) * s;
  ctx.fillStyle = isVoid ? "rgba(110, 231, 183, 0.72)" : "#2E8B57";
  for (const [dx, dy, rMul] of [[-12, -4, 0.82], [12, -6, 0.84], [0, -14, 1.0]] as const) {
    ctx.beginPath();
    ctx.arc(topX + dx * s * (0.7 + bloom01 * 0.4), topY + dy * s * (0.7 + bloom01 * 0.4), leafR * rMul, 0, Math.PI * 2);
    ctx.fill();
  }
  if (bloom01 > 0.05) {
    const aura = ctx.createRadialGradient(topX, topY - 6 * s, 4 * s, topX, topY - 6 * s, 54 * s);
    aura.addColorStop(0, `rgba(254, 240, 175, ${(0.38 * bloom01).toFixed(3)})`);
    aura.addColorStop(1, "rgba(254, 240, 175, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(topX, topY - 6 * s, 54 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Ornate wrought-brass courtyard brazier with igniting ember bed & spiraling golden sparks
 * (`kindle_courtyard_brazier`).
 */
function drawBrassCourtyardBrazierProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const fire01 = smootherstep(clamp01(sk.mushafTurn01));
  const bx = sk.anchorX + f * 82 * s;
  const floorY = sk.floorY;
  const rimY = floorY - 66 * s;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(248, 244, 230, 0.72)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);

  // Brass tripod legs grounded flush on floorY
  ctx.fillStyle = isVoid ? "#D4A446" : "#8A5E23";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(bx + side * 14 * s, rimY + 24 * s);
    ctx.lineTo(bx + side * 24 * s, floorY);
    ctx.lineTo(bx + side * 17 * s, floorY);
    ctx.lineTo(bx + side * 9 * s, rimY + 24 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Scalloped wrought-brass ember bowl
  ctx.fillStyle = isVoid ? "#F3D179" : "#C88E34";
  ctx.beginPath();
  ctx.moveTo(bx - 30 * s, rimY);
  ctx.lineTo(bx + 30 * s, rimY);
  ctx.quadraticCurveTo(bx + 26 * s, rimY + 28 * s, bx, rimY + 30 * s);
  ctx.quadraticCurveTo(bx - 26 * s, rimY + 28 * s, bx - 30 * s, rimY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm radial amber glow & living hearth flame
  if (fire01 > 0.03) {
    const glowR = (42 + fire01 * 76) * s;
    const g = ctx.createRadialGradient(bx, rimY - 14 * s, 4 * s, bx, rimY - 14 * s, glowR);
    g.addColorStop(0, `rgba(255, 245, 196, ${(0.72 * fire01).toFixed(3)})`);
    g.addColorStop(0.42, `rgba(245, 158, 11, ${(0.38 * fire01).toFixed(3)})`);
    g.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, rimY - 14 * s, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Soft dancing hearth flames
    for (let k = -1; k <= 1; k++) {
      const sway = Math.sin(tSec * 6.5 + k * 2.1) * 3.5 * s;
      const fh = (26 + (k === 0 ? 12 : 0)) * s * fire01;
      ctx.fillStyle = k === 0 ? "#FFF7CC" : "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(bx + k * 10 * s + sway, rimY - fh);
      ctx.quadraticCurveTo(bx + (k * 10 + 9) * s, rimY - fh * 0.35, bx + k * 10 * s, rimY - 2 * s);
      ctx.quadraticCurveTo(bx + (k * 10 - 9) * s, rimY - fh * 0.35, bx + k * 10 * s + sway, rimY - fh);
      ctx.closePath();
      ctx.fill();
    }

    // Helical rising golden ember sparks (C∞ zero-pop wrap)
    for (let i = 0; i < 6; i++) {
      const ep = (((tSec * 0.95 + i * 0.167) % 1) + 1) % 1;
      const ea = Math.sin(ep * Math.PI) * fire01 * 0.88;
      const ex = bx + Math.sin(tSec * 2.8 + i * 1.9 + ep * 4) * (10 + ep * 22) * s;
      const ey = rimY - 10 * s - ep * 88 * s;
      ctx.fillStyle = `rgba(254, 240, 158, ${ea.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, (1.8 + (1 - ep) * 1.5) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Inlaid cedar Amanah trust chest with hinged closing brass lid & locking seal glint
 * (`seal_trust_amanah_chest`).
 */
function drawCedarAmanahChestProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const close01 = smootherstep(clamp01((prog - 0.08) / 0.46));
  const sealGlow = smootherstep(clamp01((prog - 0.56) / 0.34));
  const cx = sk.anchorX + f * 76 * s;
  const floorY = sk.floorY;
  const boxW = 58 * s;
  const boxH = 34 * s;
  const topY = floorY - boxH;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(248, 244, 232, 0.72)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);

  // Chest body grounded on floorY
  ctx.fillStyle = isVoid ? "rgba(218, 178, 112, 0.48)" : "#7B4B2A";
  traceRoundedRect(ctx, cx - boxW * 0.5, topY, boxW, boxH, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Ornate vertical brass inlay straps
  ctx.fillStyle = isVoid ? "#F3D179" : "#D6A13C";
  ctx.fillRect(cx - boxW * 0.34, topY + 2 * s, 5 * s, boxH - 4 * s);
  ctx.fillRect(cx + boxW * 0.34 - 5 * s, topY + 2 * s, 5 * s, boxH - 4 * s);

  // Hinged arched lid smoothly closing from open (-0.82 rad) to sealed (0 rad)
  const hingeX = cx - f * boxW * 0.46;
  ctx.save();
  ctx.translate(hingeX, topY);
  ctx.rotate(-f * (1 - close01) * 0.82);
  ctx.fillStyle = isVoid ? "rgba(235, 198, 132, 0.62)" : "#8E5832";
  const lidLeft = f > 0 ? 0 : -boxW;
  traceRoundedRect(ctx, lidLeft, -12 * s, boxW, 13 * s, 5 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Center brass Amanah clasp & star glint once sealed
  ctx.fillStyle = "#F5C76B";
  traceRoundedRect(ctx, cx - 5 * s, topY - 4 * s, 10 * s, 12 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();

  if (sealGlow > 0.03) {
    const pulse = 0.82 + 0.18 * Math.sin(tSec * 4.0);
    const glowR = (36 + sealGlow * 34) * s;
    const g = ctx.createRadialGradient(cx, topY + 2 * s, 2 * s, cx, topY + 2 * s, glowR);
    g.addColorStop(0, `rgba(255, 249, 212, ${(0.72 * sealGlow * pulse).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(245, 199, 107, ${(0.28 * sealGlow).toFixed(3)})`);
    g.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, topY + 2 * s, glowR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Carved sandstone desert waymarker pillar cleared of drifting sand to reveal glowing straight-path sign
 * (`clear_desert_waymarker`).
 */
function drawDesertWaymarkerStoneProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const clean01 = clamp01(sk.mushafTurn01);
  const reveal01 = smootherstep(clamp01((clean01 - 0.16) / 0.66));
  const sx = sk.anchorX + f * 74 * s;
  const floorY = sk.floorY;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.68)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);

  // Carved pointed-arch desert milestone stele
  ctx.fillStyle = isVoid ? "rgba(226, 232, 244, 0.34)" : "#CFC0A3";
  ctx.beginPath();
  ctx.moveTo(sx - 20 * s, floorY);
  ctx.lineTo(sx - 18 * s, floorY - 62 * s);
  ctx.quadraticCurveTo(sx, floorY - 88 * s, sx + 18 * s, floorY - 62 * s);
  ctx.lineTo(sx + 20 * s, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Illuminated carved straight-path chevron emerging as sand is brushed away
  if (reveal01 > 0.04) {
    const glowR = (30 + reveal01 * 42) * s;
    const g = ctx.createRadialGradient(sx, floorY - 46 * s, 2 * s, sx, floorY - 46 * s, glowR);
    g.addColorStop(0, `rgba(255, 246, 200, ${(0.56 * reveal01).toFixed(3)})`);
    g.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, floorY - 46 * s, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(253, 224, 128, ${(0.95 * reveal01).toFixed(3)})`;
    ctx.lineWidth = 3.0 * s;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(sx - f * 8 * s, floorY - 46 * s);
    ctx.lineTo(sx + f * 9 * s, floorY - 46 * s);
    ctx.moveTo(sx + f * 3 * s, floorY - 53 * s);
    ctx.lineTo(sx + f * 10 * s, floorY - 46 * s);
    ctx.lineTo(sx + f * 3 * s, floorY - 39 * s);
    ctx.stroke();
  }

  // Drifting sand mound shrinking smoothly as hero brushes stone clear
  const sandH = (34 * (1 - reveal01 * 0.78) + 6) * s;
  ctx.fillStyle = isVoid ? "rgba(240, 210, 148, 0.36)" : "#D9B376";
  ctx.beginPath();
  ctx.moveTo(sx - 34 * s, floorY);
  ctx.quadraticCurveTo(sx, floorY - sandH, sx + 34 * s, floorY);
  ctx.closePath();
  ctx.fill();

  // Animated windblown sand grains parting away during active brush
  const brushEnv = Math.sin(clean01 * Math.PI);
  if (brushEnv > 0.05) {
    for (let i = 0; i < 6; i++) {
      const gp = (((tSec * 2.1 + i * 0.167) % 1) + 1) % 1;
      const gx = sx + f * (gp * 46 + (i - 2.5) * 6) * s;
      const gy = floorY - 22 * s - Math.sin(gp * Math.PI) * (20 + i * 3) * s;
      const ga = Math.sin(gp * Math.PI) * brushEnv * 0.78;
      ctx.fillStyle = `rgba(248, 222, 154, ${ga.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(gx, gy, (1.6 + (1 - gp) * 1.4) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Carved limestone arch keystone block lifted and seated onto a courtyard masonry course
 * with golden alignment seal & rising stone dust motes (`mend_courtyard_arch_stone`).
 */
function drawCarvedKeystoneBlockProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lock01 = smootherstep(clamp01((prog - 0.52) / 0.44));
  const pedestalX = sk.anchorX + f * 78 * s;
  const floorY = sk.floorY;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.68)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);

  // Courtyard stone arch pier base
  ctx.fillStyle = isVoid ? "rgba(218, 228, 244, 0.30)" : "#C9BDA4";
  ctx.beginPath();
  ctx.rect(pedestalX - 28 * s, floorY - 76 * s, 56 * s, 76 * s);
  ctx.fill();
  ctx.stroke();

  // Subtle carved ashlar joint line
  ctx.beginPath();
  ctx.moveTo(pedestalX - 28 * s, floorY - 38 * s);
  ctx.lineTo(pedestalX + 28 * s, floorY - 38 * s);
  ctx.stroke();

  // Keystone block moving smoothly from character's hands onto the pier top
  const handMidX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 8 * s;
  const handMidY = (sk.frontHand.y + sk.backHand.y) * 0.5;
  const bx = lerp(handMidX, pedestalX, lock01);
  const by = lerp(handMidY, floorY - 94 * s, lock01);

  ctx.fillStyle = isVoid ? "rgba(248, 232, 186, 0.54)" : "#E4D3B1";
  ctx.beginPath();
  ctx.moveTo(bx - 24 * s, by - 16 * s);
  ctx.lineTo(bx + 24 * s, by - 16 * s);
  ctx.lineTo(bx + 18 * s, by + 18 * s);
  ctx.lineTo(bx - 18 * s, by + 18 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved 8-point star relief on keystone face
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 200, 0.88)" : "#B88934";
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  ctx.beginPath();
  ctx.rect(bx - 7 * s, by - 7 * s, 14 * s, 14 * s);
  ctx.stroke();

  // Golden alignment radiance & drifting limestone motes as keystone locks into place
  if (lock01 > 0.04) {
    const glowR = (28 + lock01 * 48) * s;
    const g = ctx.createRadialGradient(pedestalX, floorY - 80 * s, 2 * s, pedestalX, floorY - 80 * s, glowR);
    g.addColorStop(0, `rgba(255, 246, 204, ${(0.58 * lock01).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.22 * lock01).toFixed(3)})`);
    g.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pedestalX, floorY - 80 * s, glowR, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const mp = (((tSec * 1.45 + i * 0.167) % 1) + 1) % 1;
      const mx = pedestalX + (Math.sin(i * 2.1 + tSec * 1.6) * 26) * s;
      const my = floorY - 78 * s - mp * 44 * s;
      const ma = Math.sin(mp * Math.PI) * lock01 * 0.82;
      ctx.fillStyle = `rgba(255, 243, 194, ${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, (1.5 + (1 - mp) * 1.4) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Terracotta pitcher pouring shimmering charity rainwater into a carved courtyard stone trough
 * with expanding concentric water ripples (`pour_rainwater_stone_trough`).
 */
function drawStoneWaterTroughProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pourEnv = Math.sin(clamp01((prog - 0.08) / 0.78) * Math.PI);
  const fill01 = smootherstep(clamp01((prog - 0.12) / 0.72));
  const troughX = sk.anchorX + f * 82 * s;
  const floorY = sk.floorY;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.70)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);

  // Carved stone courtyard water trough
  ctx.fillStyle = isVoid ? "rgba(210, 224, 242, 0.32)" : "#B9B4A8";
  ctx.beginPath();
  ctx.moveTo(troughX - 38 * s, floorY - 46 * s);
  ctx.lineTo(troughX + 38 * s, floorY - 46 * s);
  ctx.lineTo(troughX + 32 * s, floorY);
  ctx.lineTo(troughX - 32 * s, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rising shimmering turquoise water surface inside trough
  const waterY = floorY - (20 + fill01 * 22) * s;
  ctx.fillStyle = isVoid ? "rgba(125, 226, 255, 0.56)" : "#38BDF8";
  ctx.beginPath();
  ctx.ellipse(troughX, waterY, 30 * s, 6.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Handheld tilted terracotta pitcher locked to frontHand
  const px = sk.frontHand.x + f * 6 * s;
  const py = sk.frontHand.y;
  const tilt = f * (0.28 + pourEnv * 0.62);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(tilt);
  ctx.fillStyle = isVoid ? "rgba(248, 220, 172, 0.48)" : "#C26D3A";
  ctx.beginPath();
  ctx.ellipse(0, 4 * s, 12 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isVoid ? "rgba(255, 236, 198, 0.56)" : "#D9824C";
  ctx.beginPath();
  ctx.rect(-5 * s, -15 * s, 10 * s, 10 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Luminous parabolic pouring stream & expanding ripples
  if (pourEnv > 0.04) {
    const spoutX = px + f * 14 * s;
    const spoutY = py - 2 * s;
    const streamGrad = ctx.createLinearGradient(spoutX, spoutY, troughX, waterY);
    streamGrad.addColorStop(0, `rgba(224, 247, 255, ${(0.88 * pourEnv).toFixed(3)})`);
    streamGrad.addColorStop(1, `rgba(56, 189, 248, ${(0.76 * pourEnv).toFixed(3)})`);
    ctx.strokeStyle = streamGrad;
    ctx.lineWidth = (2.8 + pourEnv * 2.2) * s;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo((spoutX + troughX) * 0.5 + f * 6 * s, (spoutY + waterY) * 0.46, troughX, waterY);
    ctx.stroke();

    for (let r = 0; r < 3; r++) {
      const rp = (((tSec * 1.9 + r * 0.333) % 1) + 1) % 1;
      const ra = Math.sin(rp * Math.PI) * pourEnv * 0.85;
      ctx.strokeStyle = `rgba(224, 250, 255, ${ra.toFixed(3)})`;
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(troughX, waterY, (6 + rp * 24) * s, (1.8 + rp * 4.2) * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Emerald & 24K gold mihrab prayer mat unrolling smoothly along the floor toward Qibla
 * (`unfold_clean_sajjadah_arch`).
 */
function drawMihrabPrayerSajjadahProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const unroll01 = smootherstep(clamp01(sk.mushafTurn01));
  const startX = sk.anchorX + f * 24 * s;
  const maxLen = 112 * s;
  const curLen = (18 + unroll01 * maxLen) * s / s;
  const endX = startX + f * curLen;
  const floorY = sk.floorY;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.72)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);

  // Unrolled emerald prayer rug flat on floor plane
  ctx.fillStyle = isVoid ? "rgba(74, 222, 168, 0.38)" : "#156C54";
  ctx.beginPath();
  ctx.moveTo(startX, floorY);
  ctx.lineTo(endX, floorY);
  ctx.lineTo(endX - f * 6 * s, floorY - 9 * s);
  ctx.lineTo(startX + f * 4 * s, floorY - 9 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden mihrab border trim
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 146, 0.86)" : "#EAB308";
  ctx.lineWidth = Math.max(1.4, 2.0 * s);
  ctx.beginPath();
  ctx.moveTo(startX + f * 6 * s, floorY - 4.5 * s);
  ctx.lineTo(endX - f * 6 * s, floorY - 4.5 * s);
  ctx.stroke();

  // Shrinking rolled cylinder at the leading edge (vanishes smoothly as unroll01 -> 1)
  const rollRem = 1 - unroll01;
  if (rollRem > 0.03) {
    const rollR = (4.5 + rollRem * 9.5) * s;
    ctx.fillStyle = isVoid ? "rgba(255, 240, 186, 0.56)" : "#1E876A";
    ctx.strokeStyle = isVoid ? "rgba(255, 246, 210, 0.85)" : INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.78);
    ctx.beginPath();
    ctx.arc(endX, floorY - rollR, rollR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Soft sakinah golden shimmer rising once sajjadah lies flat
  if (unroll01 > 0.65) {
    const calmA = smootherstep((unroll01 - 0.65) / 0.35);
    const midX = (startX + endX) * 0.5;
    const pulse = 0.78 + 0.22 * Math.sin(tSec * 2.3);
    const rg = ctx.createRadialGradient(midX, floorY - 12 * s, 2 * s, midX, floorY - 18 * s, 58 * s);
    rg.addColorStop(0, `rgba(255, 244, 198, ${(0.38 * calmA * pulse).toFixed(3)})`);
    rg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(midX, floorY - 18 * s, 58 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Carved cedar manuscript chest opening smoothly to reveal an illuminated volume of sacred ilm
 * with ascending golden light rays (`open_knowledge_book_chest`).
 */
function drawCedarManuscriptChestProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lidOpen = smootherstep(clamp01((prog - 0.08) / 0.42));
  const bookRise = smootherstep(clamp01((prog - 0.46) / 0.46));
  const cx = sk.anchorX + f * 76 * s;
  const floorY = sk.floorY;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.72)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);

  // Ascending warm noor rays behind chest interior
  if (lidOpen > 0.06) {
    const rayAlpha = lidOpen * (0.34 + 0.14 * bookRise) * (0.86 + 0.14 * Math.sin(tSec * 2.5));
    const rg = ctx.createRadialGradient(cx, floorY - 46 * s, 4 * s, cx, floorY - 74 * s, 72 * s);
    rg.addColorStop(0, `rgba(255, 248, 212, ${rayAlpha.toFixed(3)})`);
    rg.addColorStop(0.55, `rgba(245, 199, 107, ${(rayAlpha * 0.42).toFixed(3)})`);
    rg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, floorY - 74 * s, 72 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cedar chest base
  ctx.fillStyle = isVoid ? "rgba(220, 186, 134, 0.36)" : "#7C4A27";
  ctx.beginPath();
  ctx.rect(cx - 32 * s, floorY - 40 * s, 64 * s, 40 * s);
  ctx.fill();
  ctx.stroke();

  // Brass corner straps
  ctx.fillStyle = isVoid ? "rgba(255, 232, 148, 0.70)" : "#D4A138";
  ctx.fillRect(cx - 26 * s, floorY - 40 * s, 6 * s, 40 * s);
  ctx.fillRect(cx + 20 * s, floorY - 40 * s, 6 * s, 40 * s);

  // Hinged lid opening smoothly back
  ctx.save();
  ctx.translate(cx - f * 32 * s, floorY - 40 * s);
  ctx.rotate(-f * lidOpen * 1.12);
  ctx.fillStyle = isVoid ? "rgba(232, 198, 144, 0.42)" : "#935A32";
  ctx.beginPath();
  ctx.rect(f > 0 ? 0 : -64 * s, -12 * s, 64 * s, 12 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Illuminated manuscript rising from chest toward character's raised hands
  const bookX = lerp(cx, (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 6 * s, bookRise);
  const bookY = lerp(floorY - 42 * s, (sk.frontHand.y + sk.backHand.y) * 0.5, bookRise);
  if (lidOpen > 0.15) {
    const ba = smootherstep((lidOpen - 0.15) / 0.35);
    ctx.globalAlpha = ba;
    ctx.fillStyle = isVoid ? "rgba(255, 248, 224, 0.88)" : "#FFF8E7";
    ctx.beginPath();
    ctx.moveTo(bookX, bookY + 4 * s);
    ctx.quadraticCurveTo(bookX - 15 * s, bookY - 6 * s, bookX - 24 * s, bookY + 2 * s);
    ctx.lineTo(bookX - 22 * s, bookY + 12 * s);
    ctx.lineTo(bookX, bookY + 14 * s);
    ctx.lineTo(bookX + 22 * s, bookY + 12 * s);
    ctx.lineTo(bookX + 24 * s, bookY + 2 * s);
    ctx.quadraticCurveTo(bookX + 15 * s, bookY - 6 * s, bookX, bookY + 4 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Courtyard wooden trellis laden with crimson-gold pomegranate fruit & emerald foliage
 * lifted gently into sunlight (`tend_pomegranate_orchard_branch`).
 */
function drawPomegranateBoughTrellisProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lift01 = smootherstep(clamp01((prog - 0.14) / 0.54));
  const tx = sk.anchorX + f * 86 * s;
  const floorY = sk.floorY;
  const sway = Math.sin(tSec * 2.1) * 3.5 * s;

  ctx.save();
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.68)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);

  // Wooden courtyard trellis post & crossbeam (aligned cleanly to hero's raised hands)
  ctx.fillStyle = isVoid ? "rgba(218, 188, 146, 0.34)" : "#855834";
  ctx.fillRect(tx - 5 * s, floorY - 236 * s, 10 * s, 236 * s);
  ctx.strokeRect(tx - 5 * s, floorY - 236 * s, 10 * s, 236 * s);
  ctx.fillRect(tx - f * 52 * s, floorY - 224 * s, f * 62 * s, 8 * s);

  // Arching pomegranate bough rising right at hero's outstretched hands
  const tipX = tx - f * 40 * s + sway;
  const tipY = floorY - (182 + lift01 * 28) * s;
  ctx.strokeStyle = isVoid ? "rgba(186, 244, 206, 0.72)" : "#4D6B3C";
  ctx.lineWidth = 4.2 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tx, floorY - 204 * s);
  ctx.quadraticCurveTo(tx - f * 22 * s, floorY - (214 + lift01 * 16) * s, tipX, tipY);
  ctx.stroke();

  // Emerald leaves & 3 glowing ruby pomegranates
  const fruits = [
    { x: tx - f * 15 * s + sway * 0.3, y: floorY - (194 + lift01 * 14) * s, r: 9.5 * s },
    { x: tx - f * 30 * s + sway * 0.65, y: floorY - (186 + lift01 * 22) * s, r: 10.5 * s },
    { x: tipX, y: tipY + 6 * s, r: 9.0 * s },
  ];
  for (const fr of fruits) {
    ctx.fillStyle = isVoid ? "rgba(98, 224, 152, 0.48)" : "#2E8B57";
    ctx.beginPath();
    ctx.ellipse(fr.x - f * 7 * s, fr.y - 9 * s, 9 * s, 4 * s, -f * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isVoid ? "rgba(255, 168, 148, 0.72)" : "#C0392B";
    ctx.strokeStyle = isVoid ? "rgba(255, 236, 210, 0.80)" : INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.72);
    ctx.beginPath();
    ctx.arc(fr.x, fr.y, fr.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Sunlit barakah blossom glow around lifted bough
  if (lift01 > 0.1) {
    const bg = ctx.createRadialGradient(tipX, tipY, 3 * s, tipX, tipY, 48 * s);
    bg.addColorStop(0, `rgba(255, 242, 188, ${(0.42 * lift01).toFixed(3)})`);
    bg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 48 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Woven palm-frond sweeper clearing scattered dry autumn leaves off a sunlit limestone pathway
 * (`sweep_fallen_leaves_path`).
 */
function drawPalmFrondSweeperProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const clear01 = smootherstep(clamp01((prog - 0.12) / 0.72));
  const floorY = sk.floorY;

  ctx.save();
  // Long wooden shaft running cleanly through both hands down to the floor bristle fan
  const topX = sk.backHand.x - f * 12 * s;
  const topY = sk.backHand.y - 24 * s;
  const dirX = sk.frontHand.x - sk.backHand.x;
  const dirY = sk.frontHand.y - sk.backHand.y;
  const dLen = Math.hypot(dirX, dirY) || 1;
  const nx = dirX / dLen;
  const ny = Math.max(0.45, dirY / dLen);
  const reachToFloor = Math.max(36 * s, (floorY - 6 * s - sk.frontHand.y) / ny);
  const tipX = sk.frontHand.x + nx * reachToFloor;
  const tipY = Math.min(floorY - 4 * s, sk.frontHand.y + ny * reachToFloor);

  ctx.strokeStyle = isVoid ? "rgba(255, 242, 206, 0.82)" : "#8C5A30";
  ctx.lineWidth = Math.max(3.0, 5.2 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  // Woven palm-frond fan bristles at floor contact
  ctx.fillStyle = isVoid ? "rgba(248, 224, 152, 0.62)" : "#C99A49";
  ctx.strokeStyle = isVoid ? "rgba(255, 248, 220, 0.80)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.78);
  ctx.beginPath();
  ctx.moveTo(tipX - 6 * s, tipY - 12 * s);
  ctx.lineTo(tipX + 6 * s, tipY - 12 * s);
  ctx.lineTo(tipX + 18 * s, floorY);
  ctx.lineTo(tipX - 18 * s, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dry autumn leaves being swept smoothly forward & fading off the clean illuminated path
  for (let i = 0; i < 5; i++) {
    const lp = clamp01((clear01 * 1.25) - i * 0.08);
    const lx = sk.anchorX + f * (52 + i * 14 + lp * 54) * s;
    const ly = floorY - (3 + Math.sin(lp * Math.PI) * (14 + (i % 3) * 6)) * s;
    const la = (1 - smootherstep(clamp01((lp - 0.65) / 0.35))) * 0.92;
    if (la <= 0.02) continue;
    ctx.fillStyle = isVoid
      ? `rgba(248, 214, 134, ${(la * 0.65).toFixed(3)})`
      : `rgba(186, 114, 48, ${la.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 7.5 * s, 3.6 * s, f * (0.25 + lp * 1.4 + i * 0.3), 0, Math.PI * 2);
    ctx.fill();
  }

  // Gleaming clean sunlit limestone sheen emerging behind the sweep
  if (clear01 > 0.15) {
    const sheenA = smootherstep((clear01 - 0.15) / 0.65) * (0.85 + 0.15 * Math.sin(tSec * 2.4));
    const gx = sk.anchorX + f * 66 * s;
    const gg = ctx.createRadialGradient(gx, floorY - 4 * s, 4 * s, gx, floorY - 4 * s, 62 * s);
    gg.addColorStop(0, `rgba(255, 248, 214, ${(0.38 * sheenA).toFixed(3)})`);
    gg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.ellipse(gx, floorY - 3 * s, 62 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWovenSaffCarpetProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const unroll01 = clamp01(sk.mushafTurn01 ?? 0.5);
  const startX = sk.pelvis.x + f * 22 * s;
  const matLen = (24 + unroll01 * 116) * s;
  const endX = startX + f * matLen;
  const fy = sk.floorY - 2 * s;

  ctx.save();
  // Soft emerald-gold ground aura as the saff prayer mat unfurls
  if (unroll01 > 0.08) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const midX = (startX + endX) * 0.5;
    const gr = (58 + unroll01 * 56) * s;
    const gg = ctx.createRadialGradient(midX, fy - 4 * s, 4 * s, midX, fy - 4 * s, gr);
    gg.addColorStop(0, `rgba(248, 224, 146, ${(0.22 * unroll01).toFixed(3)})`);
    gg.addColorStop(0.55, `rgba(16, 185, 129, ${(0.14 * unroll01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.ellipse(midX, fy - 2 * s, gr, gr * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Flat emerald woven carpet runner
  ctx.fillStyle = isVoid ? "#0F4C3A" : "#14532D";
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#D4A146";
  ctx.lineWidth = ow * 0.9;
  ctx.beginPath();
  ctx.moveTo(startX, fy - 5 * s);
  ctx.lineTo(endX, fy - 5 * s);
  ctx.lineTo(endX + f * 8 * s, fy + 4 * s);
  ctx.lineTo(startX - f * 4 * s, fy + 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden mihrab border accent stripes
  ctx.strokeStyle = isVoid ? "#FEF3C7" : "#F5C76B";
  ctx.lineWidth = Math.max(1.2, 1.6 * s);
  ctx.beginPath();
  ctx.moveTo(startX + f * 8 * s, fy - 1 * s);
  ctx.lineTo(endX - f * 8 * s, fy - 1 * s);
  ctx.stroke();

  // Remaining carpet roll cylinder at leading edge (shrinks smoothly as unroll01 -> 1)
  const rollR = (10.5 - unroll01 * 5.8) * s;
  if (rollR > 2.2 * s) {
    ctx.fillStyle = isVoid ? "#10B981" : "#166534";
    ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
    ctx.lineWidth = ow * 0.85;
    ctx.beginPath();
    ctx.ellipse(endX, fy - rollR, rollR * 0.72, rollR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#F5C76B";
    ctx.lineWidth = Math.max(1.1, 1.4 * s);
    ctx.beginPath();
    ctx.arc(endX, fy - rollR, rollR * 0.42, 0, Math.PI * 1.65);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWrappedMercyBundleProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const lift01 = clamp01(sk.mushafTurn01 ?? 0.5);
  const bx = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 6 * s;
  const by = (sk.frontHand.y + sk.backHand.y) * 0.5 - 4 * s;
  const pulse = 0.92 + 0.08 * Math.sin(tSec * 2.8);

  ctx.save();
  // Warm sadaqah mercy glow around lifted provisions bundle
  if (lift01 > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (52 + lift01 * 48) * s * pulse;
    const gg = ctx.createRadialGradient(bx, by, 4 * s, bx, by, gr);
    gg.addColorStop(0, `rgba(255, 245, 206, ${(0.42 * lift01).toFixed(3)})`);
    gg.addColorStop(0.5, `rgba(245, 194, 86, ${(0.18 * lift01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(bx, by, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft woven linen cloth parcel
  ctx.fillStyle = isVoid ? "#E7D5B0" : "#F3E5C8";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.9;
  traceRoundedRect(ctx, bx - 22 * s, by - 16 * s, 44 * s, 30 * s, 11 * s);
  ctx.fill();
  ctx.stroke();

  // Golden satin ribbon cross & top knot
  ctx.strokeStyle = isVoid ? "#FCD34D" : "#D49B35";
  ctx.lineWidth = Math.max(2.2, 3.0 * s);
  ctx.beginPath();
  ctx.moveTo(bx - 21 * s, by - 1 * s);
  ctx.lineTo(bx + 21 * s, by - 1 * s);
  ctx.moveTo(bx, by - 16 * s);
  ctx.lineTo(bx, by + 14 * s);
  ctx.stroke();

  // Top tied linen ears
  ctx.fillStyle = isVoid ? "#FDE68A" : "#E5C996";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.75;
  ctx.beginPath();
  ctx.ellipse(bx - 7 * s, by - 19 * s, 7 * s, 4.2 * s, -0.35, 0, Math.PI * 2);
  ctx.ellipse(bx + 7 * s, by - 19 * s, 7 * s, 4.2 * s, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawChainedMihrabLampProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const hook01 = clamp01(sk.mushafTurn01 ?? 0.5);
  const anchorX = sk.pelvis.x + f * 92 * s;
  const anchorTopY = sk.floorY - 332 * s;
  const hangY = sk.floorY - 246 * s;
  const lampX = lerp(sk.frontHand.x + f * 6 * s, anchorX, hook01);
  const lampY = lerp(sk.frontHand.y - 6 * s, hangY, hook01);
  const sway = Math.sin(tSec * 2.1) * 0.08 * hook01;
  const flicker = 0.94 + 0.06 * Math.sin(tSec * 5.6);

  ctx.save();
  // Overhead brass suspension chain from arch ceiling
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#C9963B";
  ctx.lineWidth = Math.max(1.8, 2.4 * s);
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorTopY);
  ctx.lineTo(anchorX + Math.sin(sway) * 20 * s, hangY - 18 * s);
  ctx.stroke();

  // Warm sanctuary bloom expanding as the lamp hooks & illuminates
  const bloomStrength = 0.35 + hook01 * 0.65;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const haloR = (64 + hook01 * 72) * s * flicker;
  const hg = ctx.createRadialGradient(lampX, lampY + 8 * s, 4 * s, lampX, lampY + 8 * s, haloR);
  hg.addColorStop(0, `rgba(255, 251, 224, ${(0.68 * bloomStrength).toFixed(3)})`);
  hg.addColorStop(0.42, `rgba(248, 204, 96, ${(0.30 * bloomStrength).toFixed(3)})`);
  hg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(lampX, lampY + 8 * s, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crescent-topped pierced brass oil lamp body
  ctx.translate(lampX, lampY);
  ctx.rotate(sway);
  ctx.fillStyle = isVoid ? "#D49B35" : "#B88024";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.moveTo(-14 * s, 0);
  ctx.quadraticCurveTo(0, -16 * s, 14 * s, 0);
  ctx.lineTo(11 * s, 24 * s);
  ctx.quadraticCurveTo(0, 34 * s, -11 * s, 24 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing golden glass heart & crescent finial
  ctx.fillStyle = "#FFF4B8";
  ctx.beginPath();
  ctx.ellipse(0, 11 * s, 6.5 * s, 10.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FFFDF4";
  ctx.beginPath();
  ctx.arc(0, 10 * s, 3.6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCarvedLimestoneTabletProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const carve01 = clamp01(sk.mushafTurn01 ?? 0.5);
  const tx = sk.pelvis.x + f * 86 * s;
  const fy = sk.floorY;
  const tabW = 54 * s;
  const tabH = 74 * s;
  const tabTopY = fy - 196 * s;

  ctx.save();
  // Carved walnut easel legs grounded cleanly on floorY
  ctx.strokeStyle = isVoid ? "#B08968" : "#6B4423";
  ctx.lineWidth = Math.max(2.6, 3.8 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tx - 16 * s, fy - 2 * s);
  ctx.lineTo(tx - 4 * s, tabTopY + 10 * s);
  ctx.moveTo(tx + 18 * s, fy - 2 * s);
  ctx.lineTo(tx + 4 * s, tabTopY + 10 * s);
  ctx.stroke();

  // Pointed-arch limestone inscription tablet
  ctx.fillStyle = isVoid ? "#334155" : "#E5DCC8";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.9;
  ctx.beginPath();
  ctx.moveTo(tx - tabW * 0.5, tabTopY + tabH);
  ctx.lineTo(tx - tabW * 0.5, tabTopY + 24 * s);
  ctx.quadraticCurveTo(tx - tabW * 0.45, tabTopY + 6 * s, tx, tabTopY);
  ctx.quadraticCurveTo(tx + tabW * 0.45, tabTopY + 6 * s, tx + tabW * 0.5, tabTopY + 24 * s);
  ctx.lineTo(tx + tabW * 0.5, tabTopY + tabH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Illuminated calligraphic inscription lines revealing progressively with carve01
  const lines = 3;
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#B47B1B";
  ctx.lineWidth = Math.max(1.6, 2.2 * s);
  for (let i = 0; i < lines; i++) {
    const lineProg = clamp01(carve01 * lines - i);
    if (lineProg <= 0.02) continue;
    const ly = tabTopY + (26 + i * 16) * s;
    const halfW = (tabW * 0.34) * lineProg;
    ctx.beginPath();
    ctx.moveTo(tx - halfW, ly);
    ctx.quadraticCurveTo(tx, ly - 3 * s, tx + halfW, ly);
    ctx.stroke();
  }

  // Subtle golden spark at stylus tip during inscription
  if (carve01 > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = (30 + carve01 * 28) * s * (0.92 + 0.08 * Math.sin(tSec * 4.5));
    const gg = ctx.createRadialGradient(sk.frontHand.x, sk.frontHand.y, 2 * s, sk.frontHand.x, sk.frontHand.y, glowR);
    gg.addColorStop(0, `rgba(255, 248, 212, ${(0.52 * carve01).toFixed(3)})`);
    gg.addColorStop(0.55, `rgba(245, 196, 86, ${(0.18 * carve01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(sk.frontHand.x, sk.frontHand.y, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawStoneSaplingGuardProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const shelter01 = clamp01(sk.mushafTurn01 ?? 0.5);
  const sx = sk.pelvis.x + f * 84 * s;
  const fy = sk.floorY;
  // Wind sway calms smoothly as the stone windbreak guard is placed!
  const windBend = Math.sin(tSec * 3.8) * (1 - shelter01 * 0.78) * 9 * s;

  ctx.save();
  // Soft emerald-gold vitality aura when sheltered
  if (shelter01 > 0.15) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (42 + shelter01 * 48) * s;
    const gg = ctx.createRadialGradient(sx, fy - 36 * s, 4 * s, sx, fy - 36 * s, gr);
    gg.addColorStop(0, `rgba(187, 247, 208, ${(0.34 * shelter01).toFixed(3)})`);
    gg.addColorStop(0.55, `rgba(245, 202, 102, ${(0.14 * shelter01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(sx, fy - 36 * s, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Earth mound
  ctx.fillStyle = isVoid ? "#4A3A2B" : "#5C4033";
  ctx.beginPath();
  ctx.ellipse(sx, fy - 2 * s, 26 * s, 7 * s, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Young olive sapling stem & emerald leaf pairs
  const stemH = 54 * s;
  ctx.strokeStyle = isVoid ? "#A8896C" : "#6F4E37";
  ctx.lineWidth = Math.max(2.2, 3.0 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sx, fy - 4 * s);
  ctx.quadraticCurveTo(sx + windBend * 0.5, fy - stemH * 0.5, sx + windBend, fy - stemH);
  ctx.stroke();

  for (let i = 0; i < 3; i++) {
    const frac = 0.45 + i * 0.24;
    const lx = sx + windBend * frac;
    const ly = fy - stemH * frac;
    for (const side of [-1, 1] as const) {
      ctx.fillStyle = side > 0 ? "#4ADE80" : "#16A34A";
      ctx.strokeStyle = isVoid ? "#DCFCE7" : INK_COLOR;
      ctx.lineWidth = ow * 0.55;
      ctx.beginPath();
      ctx.ellipse(lx + side * 8 * s, ly, 8.5 * s, 3.8 * s, side * -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Curved protective limestone windbreak stones rising smoothly into place
  const stoneCount = 3;
  for (let i = 0; i < stoneCount; i++) {
    const stP = smootherstep(clamp01(shelter01 * 1.4 - i * 0.18));
    if (stP <= 0.02) continue;
    const stX = sx - f * (18 + i * 4) * s + f * i * 9 * s;
    const stY = fy - (5 + i * 6) * s * stP;
    ctx.fillStyle = isVoid ? "#64748B" : "#94A3B8";
    ctx.strokeStyle = isVoid ? "#E2E8F0" : INK_COLOR;
    ctx.lineWidth = ow * 0.75;
    ctx.beginPath();
    ctx.ellipse(stX, stY, 10 * s, 6.2 * s, (i - 1) * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawDawnBrassLanternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const sway = Math.sin((sk.stridePhase ?? tSec * 2.1) - 0.5) * 0.18 * f;
  const flicker = 0.94 + 0.06 * Math.sin(tSec * 4.8);
  const gx = sk.frontHand.x + f * 4 * s;
  const gy = sk.frontHand.y + 2 * s;
  const stemLen = 16 * s;
  const bx = gx + Math.sin(sway) * stemLen;
  const by = gy + Math.cos(sway) * stemLen + 14 * s;

  ctx.save();
  // Warm rose-gold Fajr path light pool + halo
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.save();
  ctx.translate(bx, sk.floorY - 2 * s);
  ctx.scale(1, 0.22);
  const poolR = 118 * s * flicker;
  const pg = ctx.createRadialGradient(0, 0, 5 * s, 0, 0, poolR);
  pg.addColorStop(0, "rgba(255, 240, 186, 0.36)");
  pg.addColorStop(0.5, "rgba(251, 191, 36, 0.16)");
  pg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(0, 0, poolR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const haloR = 88 * s * flicker;
  const hg = ctx.createRadialGradient(bx, by, 4 * s, bx, by, haloR);
  hg.addColorStop(0, "rgba(255, 252, 224, 0.68)");
  hg.addColorStop(0.42, "rgba(251, 191, 36, 0.28)");
  hg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(bx, by, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.translate(gx, gy);
  ctx.rotate(-sway);
  ctx.strokeStyle = isVoid ? "#FEF3C7" : "#D4A146";
  ctx.lineWidth = Math.max(1.8, 2.3 * s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, stemLen);
  ctx.stroke();

  // Domed Fajr lantern silhouette
  ctx.fillStyle = isVoid ? "#D97706" : "#B45309";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.moveTo(-11 * s, stemLen + 7 * s);
  ctx.quadraticCurveTo(0, stemLen - 8 * s, 11 * s, stemLen + 7 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FEF08A";
  traceRoundedRect(ctx, -10 * s, stemLen + 7 * s, 20 * s, 24 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFDF4";
  ctx.beginPath();
  ctx.ellipse(0, stemLen + 19 * s, 4.2 * s, 7.0 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Carved limestone sanctuary wellhead with pulley arch, braided rope, and rising brass water bucket
 * with glistening spring barakah droplets (`draw_zamzam_stone_well`).
 */
function drawCarvedWellPulleyProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lift01 = smootherstep(clamp01((prog - 0.10) / 0.72));
  const floorY = sk.floorY;
  const wellX = sk.anchorX + f * 96 * s;

  ctx.save();
  // Carved stone wellhead masonry
  const wellW = 54 * s;
  const wellH = 44 * s;
  ctx.fillStyle = isVoid ? "rgba(220, 232, 248, 0.24)" : "#C9BFA8";
  ctx.strokeStyle = isVoid ? "rgba(255, 248, 224, 0.78)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  ctx.beginPath();
  ctx.roundRect(wellX - wellW * 0.5, floorY - wellH, wellW, wellH, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Carved pulley arch frame above wellhead
  const archTopY = floorY - wellH - 72 * s;
  ctx.strokeStyle = isVoid ? "rgba(255, 236, 178, 0.82)" : "#7A5230";
  ctx.lineWidth = Math.max(2.4, 4.4 * s);
  ctx.beginPath();
  ctx.moveTo(wellX - wellW * 0.44, floorY - wellH);
  ctx.lineTo(wellX - wellW * 0.44, archTopY + 12 * s);
  ctx.quadraticCurveTo(wellX, archTopY - 12 * s, wellX + wellW * 0.44, archTopY + 12 * s);
  ctx.lineTo(wellX + wellW * 0.44, floorY - wellH);
  ctx.stroke();

  // Brass pulley wheel rotating with lift01
  const wheelY = archTopY + 10 * s;
  ctx.fillStyle = isVoid ? "rgba(252, 224, 146, 0.76)" : "#D6A146";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 226, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.75);
  ctx.beginPath();
  ctx.arc(wellX, wheelY, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Braided rope from actor's front & back hands up over pulley and down to brass bucket
  const bucketY = lerp(floorY - wellH + 8 * s, floorY - wellH - 22 * s, lift01);
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 194, 0.84)" : "#B68C52";
  ctx.lineWidth = Math.max(1.8, 3.0 * s);
  ctx.beginPath();
  ctx.moveTo(sk.backHand.x, sk.backHand.y);
  ctx.lineTo(sk.frontHand.x, sk.frontHand.y);
  ctx.lineTo(wellX, wheelY);
  ctx.lineTo(wellX, bucketY - 12 * s);
  ctx.stroke();

  // Gleaming brass water bucket emerging above well rim
  ctx.fillStyle = isVoid ? "rgba(255, 232, 160, 0.78)" : "#D9A441";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 228, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(wellX - 11 * s, bucketY - 10 * s);
  ctx.lineTo(wellX + 11 * s, bucketY - 10 * s);
  ctx.lineTo(wellX + 8.5 * s, bucketY + 11 * s);
  ctx.lineTo(wellX - 8.5 * s, bucketY + 11 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shimmering spring water surface & ascending barakah droplets
  if (lift01 > 0.12) {
    const sheenA = smootherstep((lift01 - 0.12) / 0.55);
    ctx.fillStyle = `rgba(148, 238, 255, ${(0.82 * sheenA).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(wellX, bucketY - 9 * s, 9.5 * s, 3.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 5; i++) {
      const dp = (((tSec * 1.45 + i * 0.2) % 1) + 1) % 1;
      const dS = Math.sin(dp * Math.PI);
      const da = dS * dS * sheenA * 0.82;
      const dx = wellX + (i - 2) * 7.5 * s + Math.sin(tSec * 2.2 + i) * 2.5 * s;
      const dy = bucketY - 10 * s - dp * 28 * s;
      ctx.fillStyle = `rgba(210, 248, 255, ${da.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, (1.6 + (1 - dp) * 1.2) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Pierced-brass mosque qandil lantern hooked onto an archway chain with warm golden radial sanctuary halo
 * (`hang_mosque_arch_qandil`).
 */
function drawChainedBrassQandilProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const hooked01 = smootherstep(clamp01((prog - 0.42) / 0.26));
  const hookX = sk.anchorX + f * 66 * s;
  const hookY = sk.floorY - 224 * s;
  const swayRad = hooked01 * Math.sin(tSec * 2.1) * 0.09;

  // Interpolate lantern mount smoothly from actor's hands up to archway chain hook
  const qx = lerp(sk.frontHand.x + f * 4 * s, hookX + Math.sin(swayRad) * 26 * s, hooked01);
  const qy = lerp(sk.frontHand.y + 12 * s, hookY + 34 * s, hooked01);

  ctx.save();
  // Overhead sanctuary chain descending from upper arch vault down to hook point
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 166, 0.78)" : "#B58632";
  ctx.lineWidth = Math.max(1.6, 2.6 * s);
  ctx.beginPath();
  ctx.moveTo(hookX, hookY - 165 * s);
  ctx.lineTo(hookX, hookY);
  ctx.stroke();

  if (hooked01 > 0.02) {
    ctx.beginPath();
    ctx.moveTo(hookX, hookY);
    ctx.lineTo(qx, qy - 16 * s);
    ctx.stroke();
  }

  // Expanding warm golden sanctuary halo once lifted & hooked
  const glowA = (0.32 + 0.58 * hooked01) * (0.88 + 0.12 * Math.sin(tSec * 3.0));
  const haloR = (38 + 46 * hooked01) * s;
  const hg = ctx.createRadialGradient(qx, qy, 3 * s, qx, qy, haloR);
  hg.addColorStop(0, `rgba(255, 250, 218, ${(0.72 * glowA).toFixed(3)})`);
  hg.addColorStop(0.45, `rgba(248, 200, 96, ${(0.34 * glowA).toFixed(3)})`);
  hg.addColorStop(1, "rgba(245, 199, 107, 0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(qx, qy, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Pierced-brass mosque qandil lantern silhouette
  ctx.fillStyle = isVoid ? "rgba(255, 238, 174, 0.85)" : "#D8A43C";
  ctx.strokeStyle = isVoid ? "rgba(255, 252, 232, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(qx, qy - 18 * s);
  ctx.quadraticCurveTo(qx + 13 * s, qy - 8 * s, qx + 11 * s, qy + 8 * s);
  ctx.lineTo(qx, qy + 20 * s);
  ctx.lineTo(qx - 11 * s, qy + 8 * s);
  ctx.quadraticCurveTo(qx - 13 * s, qy - 8 * s, qx, qy - 18 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing inner amber flame window
  ctx.fillStyle = "#FFF7CC";
  ctx.beginPath();
  ctx.ellipse(qx, qy, 5.5 * s, 9.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Angled walnut calligraphy lectern desk with illuminated parchment kitab, brass inkwell, and sweeping golden reed qalam
 * (`inscribe_parchment_kitab`).
 */
function drawAngledCalligraphyDeskProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const inkLines = smootherstep(clamp01((prog - 0.14) / 0.68));
  const floorY = sk.floorY;
  const deskX = sk.anchorX + f * 62 * s;
  // Fixed ground-locked standing lectern height (pelvis -143 + hand -34 + nib +8 => -169) aligned directly to qalam nib
  const deskTopY = floorY - 172 * s;

  ctx.save();
  // Carved walnut desk stand legs
  ctx.fillStyle = isVoid ? "rgba(232, 206, 162, 0.32)" : "#6D4628";
  ctx.strokeStyle = isVoid ? "rgba(255, 244, 210, 0.80)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.82);
  ctx.beginPath();
  ctx.moveTo(deskX - 24 * s, floorY);
  ctx.lineTo(deskX - 18 * s, deskTopY + 12 * s);
  ctx.lineTo(deskX + 24 * s, deskTopY - 6 * s);
  ctx.lineTo(deskX + 28 * s, floorY);
  ctx.lineTo(deskX + 18 * s, floorY);
  ctx.lineTo(deskX + 15 * s, deskTopY + 18 * s);
  ctx.lineTo(deskX - 12 * s, deskTopY + 24 * s);
  ctx.lineTo(deskX - 15 * s, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Illuminated parchment manuscript resting on angled desk
  ctx.fillStyle = isVoid ? "rgba(255, 250, 232, 0.88)" : "#F8EDD4";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 210, 0.90)" : INK_COLOR;
  ctx.beginPath();
  ctx.moveTo(deskX - 20 * s, deskTopY + 10 * s);
  ctx.lineTo(deskX + 22 * s, deskTopY - 8 * s);
  ctx.lineTo(deskX + 26 * s, deskTopY + 6 * s);
  ctx.lineTo(deskX - 16 * s, deskTopY + 24 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Progressive golden calligraphy lines appearing on the parchment
  if (inkLines > 0.04) {
    ctx.strokeStyle = "#D49B27";
    ctx.lineWidth = Math.max(1.2, 2.0 * s);
    for (let li = 0; li < 3; li++) {
      const lp = clamp01(inkLines * 3 - li);
      if (lp <= 0.02) continue;
      const sx = deskX - 11 * s + li * 3 * s;
      const sy = deskTopY + (11 + li * 4.5) * s;
      const ex = sx + 24 * s * lp;
      const ey = sy - 10 * s * lp;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
  }

  // Reed qalam held in front hand with glowing golden nib shimmer
  ctx.strokeStyle = isVoid ? "rgba(255, 242, 190, 0.92)" : "#A87434";
  ctx.lineWidth = Math.max(2.0, 3.2 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x - f * 8 * s, sk.frontHand.y - 16 * s);
  ctx.lineTo(sk.frontHand.x + f * 12 * s, sk.frontHand.y + 8 * s);
  ctx.stroke();

  const nibPulse = 0.65 + 0.35 * Math.sin(tSec * 4.2);
  ctx.fillStyle = `rgba(255, 238, 156, ${(0.85 * nibPulse).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(sk.frontHand.x + f * 12 * s, sk.frontHand.y + 8 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Woven burlap grain sack, wooden sa' grain measure, cascading golden wheat arc & charity brass bowl
 * (`distribute_grain_sadaqah`).
 */
function drawWovenGrainMeasureProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pour01 = smootherstep(clamp01((prog - 0.30) / 0.42));
  const floorY = sk.floorY;
  const sackX = sk.anchorX + f * 48 * s;
  const bowlX = sk.anchorX + f * 102 * s;

  ctx.save();
  // Grounded woven burlap grain sack near actor's feet
  ctx.fillStyle = isVoid ? "rgba(232, 214, 174, 0.34)" : "#B99462";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 218, 0.80)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.82);
  ctx.beginPath();
  ctx.ellipse(sackX, floorY - 19 * s, 19 * s, 21 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Traveler's charity brass bowl receiving grain
  ctx.fillStyle = isVoid ? "rgba(252, 224, 148, 0.56)" : "#D29B3A";
  ctx.beginPath();
  ctx.arc(bowlX, floorY - 14 * s, 18 * s, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wooden sa' grain measure tilted smoothly between actor's hands
  const mx = (sk.backHand.x + sk.frontHand.x) * 0.5 + f * 4 * s;
  const my = (sk.backHand.y + sk.frontHand.y) * 0.5;
  ctx.save();
  ctx.translate(mx, my);
  ctx.rotate(f * (0.15 + pour01 * 0.62));
  ctx.fillStyle = isVoid ? "rgba(248, 226, 170, 0.82)" : "#9C6936";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 228, 0.88)" : INK_COLOR;
  ctx.beginPath();
  ctx.roundRect(-10 * s, -9 * s, 20 * s, 18 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Shimmering golden grain arc cascading from measure into charity bowl
  if (pour01 > 0.06) {
    const streamA = Math.sin(clamp01((prog - 0.30) / 0.52) * Math.PI);
    const streamEnv = streamA * streamA;
    for (let i = 0; i < 8; i++) {
      const gp = (((tSec * 2.0 + i * 0.125) % 1) + 1) % 1;
      const gx = lerp(mx + f * 10 * s, bowlX, gp) + Math.sin(i * 2.1 + tSec * 3) * 3 * s;
      const gy = lerp(my + 4 * s, floorY - 16 * s, gp * gp);
      const ga = Math.sin(gp * Math.PI) * streamEnv * 0.92;
      if (ga < 0.02) continue;
      ctx.fillStyle = `rgba(255, 226, 118, ${ga.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 2.8 * s, 1.8 * s, f * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden mound rising inside charity bowl + warm generosity halo
    ctx.fillStyle = isVoid ? "rgba(255, 236, 152, 0.86)" : "#ECC052";
    ctx.beginPath();
    ctx.ellipse(bowlX, floorY - 15 * s, 15 * s * pour01, 7.5 * s * pour01, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    const hg = ctx.createRadialGradient(bowlX, floorY - 18 * s, 2 * s, bowlX, floorY - 18 * s, 44 * s);
    hg.addColorStop(0, `rgba(255, 244, 186, ${(0.42 * pour01).toFixed(3)})`);
    hg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(bowlX, floorY - 18 * s, 44 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Beveled cedar caravan tent peg, taut braided cord, and wooden mallet with steadfast sand ripples
 * (`secure_caravan_tent_peg`).
 */
function drawCedarTentMalletProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const driven01 = smootherstep(clamp01((prog - 0.18) / 0.56));
  const floorY = sk.floorY;
  const pegX = sk.anchorX + f * 58 * s;
  const pegTopY = lerp(floorY - 34 * s, floorY - 18 * s, driven01);

  ctx.save();
  // Taut desert tent cord angling upward from peg notch
  ctx.strokeStyle = isVoid ? "rgba(255, 242, 200, 0.78)" : "#C29C63";
  ctx.lineWidth = Math.max(1.6, 2.5 * s);
  ctx.beginPath();
  ctx.moveTo(pegX, pegTopY + 6 * s);
  ctx.lineTo(pegX + f * 78 * s, floorY - 110 * s);
  ctx.stroke();

  // Beveled cedar tent peg anchored cleanly into earth
  ctx.fillStyle = isVoid ? "rgba(246, 218, 160, 0.80)" : "#8C5830";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 226, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(pegX - f * 5 * s, pegTopY);
  ctx.lineTo(pegX + f * 5 * s, pegTopY);
  ctx.lineTo(pegX + f * 2 * s, floorY);
  ctx.lineTo(pegX - f * 4 * s, floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wooden mallet held in front hand
  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 198, 0.88)" : "#784926";
  ctx.lineWidth = Math.max(2.6, 4.4 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(hx - f * 8 * s, hy + 4 * s);
  ctx.lineTo(hx + f * 22 * s, hy - 6 * s);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(255, 232, 168, 0.86)" : "#A86C3A";
  ctx.strokeStyle = isVoid ? "rgba(255, 252, 234, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.78);
  ctx.beginPath();
  ctx.roundRect(hx + f * 16 * s - 9 * s, hy - 14 * s, 18 * s, 14 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Steadfast Tawakkul golden stability ring on ground as peg drives firm
  if (driven01 > 0.12) {
    const ringA = Math.sin(driven01 * Math.PI) * 0.65 + driven01 * 0.25 * (0.85 + 0.15 * Math.sin(tSec * 2.5));
    ctx.strokeStyle = `rgba(248, 214, 128, ${(ringA * 0.72).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, 2.2 * s);
    ctx.beginPath();
    ctx.ellipse(pegX, floorY - 2 * s, (18 + driven01 * 34) * s, (5 + driven01 * 8) * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Tall glass & brass courtyard lantern shielded from swirling twilight gusts with unwavering warm flame
 * (`shield_flame_lantern_wind`).
 */
function drawWindGuardedLanternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const steady01 = smootherstep(clamp01((prog - 0.14) / 0.64));
  const lx = (sk.backHand.x + sk.frontHand.x) * 0.5 - f * 4 * s;
  const ly = sk.backHand.y + 4 * s;

  ctx.save();
  // Warm expanding sheltered lantern halo
  const pulse = 0.88 + 0.12 * Math.sin(tSec * 3.4);
  const haloR = (36 + 38 * steady01) * s;
  const lg = ctx.createRadialGradient(lx, ly - 8 * s, 3 * s, lx, ly - 8 * s, haloR);
  lg.addColorStop(0, `rgba(255, 250, 214, ${(0.76 * pulse).toFixed(3)})`);
  lg.addColorStop(0.45, `rgba(248, 196, 86, ${(0.34 * pulse).toFixed(3)})`);
  lg.addColorStop(1, "rgba(245, 199, 107, 0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(lx, ly - 8 * s, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Glass & brass lantern housing
  ctx.fillStyle = isVoid ? "rgba(255, 240, 178, 0.36)" : "rgba(255, 242, 198, 0.72)";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 228, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(lx - 10 * s, ly - 22 * s, 20 * s, 26 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Brass cap dome & base
  ctx.fillStyle = isVoid ? "rgba(252, 224, 148, 0.84)" : "#C99335";
  ctx.beginPath();
  ctx.moveTo(lx - 12 * s, ly - 22 * s);
  ctx.lineTo(lx, ly - 32 * s);
  ctx.lineTo(lx + 12 * s, ly - 22 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Unwavering sheltered golden flame teardrop inside glass
  const flameH = (11 + 4 * steady01) * s;
  ctx.fillStyle = "#FFF7CC";
  ctx.beginPath();
  ctx.moveTo(lx, ly - 6 * s - flameH);
  ctx.quadraticCurveTo(lx + 5.5 * s, ly - 6 * s, lx, ly - 2 * s);
  ctx.quadraticCurveTo(lx - 5.5 * s, ly - 6 * s, lx, ly - 6 * s - flameH);
  ctx.closePath();
  ctx.fill();

  // Deflected dusk wind ribbons curving harmlessly over the shielded front hand
  const windFade = Math.sin(clamp01(prog) * Math.PI);
  if (windFade > 0.04) {
    ctx.strokeStyle = isVoid
      ? `rgba(198, 224, 255, ${(0.38 * windFade).toFixed(3)})`
      : `rgba(186, 210, 236, ${(0.52 * windFade).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    for (let wi = 0; wi < 3; wi++) {
      const wp = (((tSec * 1.6 + wi * 0.33) % 1) + 1) % 1;
      const wx0 = sk.frontHand.x + f * (56 - wp * 44) * s;
      const wy0 = ly - (24 - wi * 12) * s;
      ctx.beginPath();
      ctx.moveTo(wx0, wy0);
      ctx.quadraticCurveTo(wx0 - f * 18 * s, wy0 - 12 * s, wx0 - f * 36 * s, wy0 - 18 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Woven burgundy-and-gold mihrab prayer rug smoothly folded and lifted in shukr after salah
 * (`fold_sajjadah_after_salah`).
 */
function drawFoldedMihrabSajjadahProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const fold01 = smootherstep(clamp01((prog - 0.14) / 0.44));
  const lift01 = smootherstep(clamp01((prog - 0.56) / 0.38));

  const floorX = sk.pelvis.x + f * 58 * s;
  const floorY = sk.floorY - 3 * s;
  const handX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 6 * s;
  const handY = (sk.frontHand.y + sk.backHand.y) * 0.5 + 4 * s;
  const rx = lerp(floorX, handX, lift01);
  const ry = lerp(floorY - 10 * s, handY, lift01);
  const rw = lerp(86, 40, fold01) * s;
  const rh = lerp(14, 26, fold01) * s;

  ctx.save();
  // Warm golden gratitude shimmer rising as the prayer mat is neatly folded
  const haloA = (0.28 + 0.36 * lift01) * (0.9 + 0.1 * Math.sin(tSec * 2.8));
  const hg = ctx.createRadialGradient(rx, ry, 4 * s, rx, ry, (42 + 24 * lift01) * s);
  hg.addColorStop(0, `rgba(255, 246, 206, ${haloA.toFixed(3)})`);
  hg.addColorStop(0.55, `rgba(218, 174, 86, ${(haloA * 0.42).toFixed(3)})`);
  hg.addColorStop(1, "rgba(218, 174, 86, 0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(rx, ry, (42 + 24 * lift01) * s, 0, Math.PI * 2);
  ctx.fill();

  // Folded woven sajjadah body
  ctx.fillStyle = isVoid ? "rgba(246, 228, 178, 0.42)" : "#145348";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 228, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(rx - rw * 0.5, ry - rh * 0.5, rw, rh, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Inner gold mihrab trim line & fringe tassels
  ctx.strokeStyle = isVoid ? "rgba(255, 242, 186, 0.92)" : "#EAB854";
  ctx.lineWidth = Math.max(1.1, 1.8 * s);
  ctx.beginPath();
  ctx.roundRect(rx - rw * 0.38, ry - rh * 0.28, rw * 0.76, rh * 0.56, 2 * s);
  ctx.stroke();

  // Subtle folded layer crease line when tucked
  if (fold01 > 0.2) {
    ctx.globalAlpha = fold01 * 0.85;
    ctx.beginPath();
    ctx.moveTo(rx - rw * 0.46, ry);
    ctx.lineTo(rx + rw * 0.46, ry);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Pierced brass mabkhara incense censer with glowing oud ember & curling sandalwood mist plumes
 * (`pour_incense_bakhoor_censer`).
 */
function drawBrassBakhoorMabkharaProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const ignite01 = smootherstep(clamp01((prog - 0.16) / 0.52));

  const bx = sk.backHand.x + f * 6 * s;
  const by = sk.backHand.y + 4 * s;

  ctx.save();
  // Warm amber ember halo around the censer cup
  const emberPulse = 0.88 + 0.12 * Math.sin(tSec * 3.8);
  const hr = (30 + 30 * ignite01) * s;
  const eg = ctx.createRadialGradient(bx, by - 14 * s, 2 * s, bx, by - 14 * s, hr);
  eg.addColorStop(0, `rgba(255, 240, 184, ${(0.72 * emberPulse).toFixed(3)})`);
  eg.addColorStop(0.5, `rgba(236, 152, 68, ${(0.32 * ignite01).toFixed(3)})`);
  eg.addColorStop(1, "rgba(236, 152, 68, 0)");
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(bx, by - 14 * s, hr, 0, Math.PI * 2);
  ctx.fill();

  // Traditional tapered pedestal & flared cup of brass mabkhara
  ctx.fillStyle = isVoid ? "rgba(252, 224, 154, 0.72)" : "#C68D34";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 228, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(bx - 12 * s, by + 10 * s);
  ctx.lineTo(bx + 12 * s, by + 10 * s);
  ctx.lineTo(bx + 6 * s, by - 2 * s);
  ctx.lineTo(bx + 14 * s, by - 16 * s);
  ctx.lineTo(bx - 14 * s, by - 16 * s);
  ctx.lineTo(bx - 6 * s, by - 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing ember bed inside rim
  ctx.fillStyle = "#FFBE5C";
  ctx.beginPath();
  ctx.ellipse(bx, by - 16 * s, 9.5 * s, 3.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // C∞ sinuous rising fragrant oud incense wisps
  if (ignite01 > 0.05) {
    for (let wi = 0; wi < 3; wi++) {
      const wp = (((tSec * 0.85 + wi * 0.333) % 1) + 1) % 1;
      const wSin = Math.sin(wp * Math.PI);
      const wa = wSin * wSin * ignite01 * (isVoid ? 0.62 : 0.48);
      const swayA = Math.sin(tSec * 2.1 + wi * 1.8) * 11 * s;
      const swayB = Math.cos(tSec * 1.7 + wi * 2.2) * 16 * s;
      const yTop = by - 22 * s - wp * 72 * s;
      ctx.strokeStyle = `rgba(255, 246, 220, ${wa.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.4, (3.4 - wp * 1.8) * s);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(bx + (wi - 1) * 4 * s, by - 19 * s);
      ctx.bezierCurveTo(
        bx + swayA,
        by - 40 * s,
        bx + swayB,
        yTop + 16 * s,
        bx + swayA * 0.7,
        yTop,
      );
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Carved limestone muqarnas arch block on artisan workbench with wooden mallet & golden stone dust sparks
 * (`carve_arch_muqarnas_stone`).
 */
function drawLimestoneChiselPlinthProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const carve01 = smootherstep(clamp01((prog - 0.12) / 0.72));

  const px = sk.pelvis.x + f * 72 * s;
  const py = sk.floorY;

  ctx.save();
  // Pedestal base & carved warm limestone arch block
  ctx.fillStyle = isVoid ? "rgba(232, 224, 206, 0.34)" : "#C9BCA4";
  ctx.strokeStyle = isVoid ? "rgba(255, 248, 224, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(px - 24 * s, py - 96 * s, 48 * s, 96 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Emerging glowing geometric Islamic arch motif carved into stone face
  const archAlpha = 0.25 + 0.75 * carve01;
  ctx.strokeStyle = isVoid
    ? `rgba(255, 236, 168, ${archAlpha.toFixed(3)})`
    : `rgba(218, 165, 58, ${archAlpha.toFixed(3)})`;
  ctx.lineWidth = Math.max(1.4, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(px - 14 * s, py - 34 * s);
  ctx.lineTo(px - 14 * s, py - 64 * s);
  ctx.quadraticCurveTo(px, py - 86 * s, px + 14 * s, py - 64 * s);
  ctx.lineTo(px + 14 * s, py - 34 * s);
  ctx.stroke();

  // Wooden artisan mallet in front hand
  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;
  ctx.fillStyle = isVoid ? "rgba(252, 226, 162, 0.85)" : "#8A562C";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 228, 0.90)" : INK_COLOR;
  ctx.beginPath();
  ctx.roundRect(hx + f * 4 * s - 8 * s, hy - 14 * s, 16 * s, 10 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();

  // Golden chisel-dust sparkles puffing softly at contact point
  const sparkEnv = Math.sin(clamp01(prog) * Math.PI);
  if (sparkEnv > 0.05) {
    for (let i = 0; i < 5; i++) {
      const sp = (((tSec * 2.2 + i * 0.2) % 1) + 1) % 1;
      const ss = Math.sin(sp * Math.PI);
      const sa = ss * ss * sparkEnv * 0.85;
      const ang = -Math.PI * 0.8 + i * 0.42;
      const dx = Math.cos(ang) * sp * 32 * s * f;
      const dy = Math.sin(ang) * sp * 28 * s;
      ctx.fillStyle = `rgba(255, 238, 168, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px - f * 12 * s + dx, py - 74 * s + dy, (1.4 + (1 - sp) * 1.4) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Three tiered marble sanctuary steps with progressively ignited brass fanous lanterns
 * (`arrange_lanterns_ramadan_steps`).
 */
function drawTieredLanternStepsProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);

  const baseX = sk.pelvis.x + f * 64 * s;
  const fy = sk.floorY;

  ctx.save();
  for (let step = 0; step < 3; step++) {
    const sx = baseX + f * step * 24 * s;
    const stepH = (26 + step * 24) * s;
    const sy = fy - stepH;

    // Carved marble step block
    ctx.fillStyle = isVoid ? "rgba(220, 230, 245, 0.22)" : "#BEB5A4";
    ctx.strokeStyle = isVoid ? "rgba(255, 248, 224, 0.78)" : INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.75);
    ctx.beginPath();
    ctx.roundRect(sx - 15 * s, sy, 30 * s, stepH, 3 * s);
    ctx.fill();
    ctx.stroke();

    // Progressive lantern ignition per tier
    const lit01 = smootherstep(clamp01((prog - step * 0.22) / 0.34));
    const pulse = 0.88 + 0.12 * Math.sin(tSec * 3.6 + step * 1.4);
    const lx = sx;
    const ly = sy - 14 * s;

    if (lit01 > 0.03) {
      const lr = (20 + 28 * lit01) * s;
      const lg = ctx.createRadialGradient(lx, ly, 2 * s, lx, ly, lr);
      lg.addColorStop(0, `rgba(255, 250, 212, ${(0.78 * lit01 * pulse).toFixed(3)})`);
      lg.addColorStop(0.5, `rgba(248, 198, 86, ${(0.34 * lit01 * pulse).toFixed(3)})`);
      lg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mini sculpted brass fanous resting atop step
    ctx.fillStyle = isVoid ? "rgba(255, 240, 178, 0.65)" : "#D29B38";
    ctx.strokeStyle = isVoid ? "rgba(255, 250, 228, 0.88)" : INK_COLOR;
    ctx.beginPath();
    ctx.roundRect(lx - 7 * s, sy - 20 * s, 14 * s, 18 * s, 3 * s);
    ctx.fill();
    ctx.stroke();

    if (lit01 > 0.1) {
      ctx.fillStyle = `rgba(255, 251, 224, ${(0.92 * lit01).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(lx, sy - 11 * s, 3.2 * s, 5.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Unrolled scholarly parchment covenant scroll with crimson silk tie & luminous golden calligraphy bands
 * (`untie_travel_scroll_covenant`).
 */
function drawWaxSealedParchmentProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const unroll01 = smootherstep(clamp01((prog - 0.14) / 0.56));

  const cx = (sk.backHand.x + sk.frontHand.x) * 0.5 + f * 6 * s;
  const cy = (sk.backHand.y + sk.frontHand.y) * 0.5 + 2 * s;
  const scrollW = lerp(16, 54, unroll01) * s;
  const scrollH = 34 * s;

  ctx.save();
  // Warm radiant halo behind the unrolling knowledge scroll
  const glowA = (0.24 + 0.44 * unroll01) * (0.9 + 0.1 * Math.sin(tSec * 2.9));
  const rg = ctx.createRadialGradient(cx, cy, 3 * s, cx, cy, (38 + 26 * unroll01) * s);
  rg.addColorStop(0, `rgba(255, 248, 212, ${glowA.toFixed(3)})`);
  rg.addColorStop(0.55, `rgba(245, 199, 107, ${(glowA * 0.42).toFixed(3)})`);
  rg.addColorStop(1, "rgba(245, 199, 107, 0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(cx, cy, (38 + 26 * unroll01) * s, 0, Math.PI * 2);
  ctx.fill();

  // Parchment sheet body
  ctx.fillStyle = isVoid ? "rgba(255, 246, 218, 0.52)" : "#F6EBD2";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 232, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.78);
  ctx.beginPath();
  ctx.roundRect(cx - scrollW * 0.5, cy - scrollH * 0.5, scrollW, scrollH, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Twin carved cedar wooden scroll rollers on left & right edges
  ctx.fillStyle = isVoid ? "rgba(245, 212, 138, 0.85)" : "#8C5932";
  for (const side of [-1, 1]) {
    const rx = cx + side * scrollW * 0.5;
    ctx.beginPath();
    ctx.roundRect(rx - 4 * s, cy - scrollH * 0.6, 8 * s, scrollH * 1.2, 3 * s);
    ctx.fill();
    ctx.stroke();
  }

  // Shimmering golden calligraphic lines revealed as scroll opens
  if (unroll01 > 0.22) {
    const lineA = smootherstep((unroll01 - 0.22) / 0.6);
    ctx.strokeStyle = isVoid
      ? `rgba(255, 240, 174, ${(0.88 * lineA).toFixed(3)})`
      : `rgba(180, 128, 36, ${(0.85 * lineA).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.1, 1.6 * s);
    for (let li = -1; li <= 1; li++) {
      const ly = cy + li * 8 * s;
      ctx.beginPath();
      ctx.moveTo(cx - scrollW * 0.34, ly);
      ctx.lineTo(cx + scrollW * 0.34, ly);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Andalusian octagonal carved marble courtyard fountain with shimmering water ripples & arcing droplets
 * (`rinse_hands_marble_fountain`).
 */
function drawOctagonalMarbleBasinProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const splash01 = Math.sin(clamp01(prog) * Math.PI);

  const fx = sk.pelvis.x + f * 72 * s;
  const fy = sk.floorY;

  ctx.save();
  // Carved octagonal marble pedestal & wide basin bowl
  ctx.fillStyle = isVoid ? "rgba(216, 238, 246, 0.32)" : "#D8D4C8";
  ctx.strokeStyle = isVoid ? "rgba(240, 252, 255, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(fx - 16 * s, fy - 62 * s, 32 * s, 62 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(fx - 34 * s, fy - 86 * s);
  ctx.lineTo(fx + 34 * s, fy - 86 * s);
  ctx.lineTo(fx + 24 * s, fy - 58 * s);
  ctx.lineTo(fx - 24 * s, fy - 58 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Luminous turquoise water surface & concentric ripples
  const wg = ctx.createRadialGradient(fx, fy - 84 * s, 2 * s, fx, fy - 84 * s, 34 * s);
  wg.addColorStop(0, "rgba(186, 248, 244, 0.88)");
  wg.addColorStop(0.55, "rgba(56, 189, 184, 0.56)");
  wg.addColorStop(1, "rgba(20, 128, 134, 0.20)");
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.ellipse(fx, fy - 85 * s, 30 * s, 7.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sparkling water droplets arcing softly between cupped hands and marble basin
  if (splash01 > 0.04) {
    const hx = (sk.frontHand.x + sk.backHand.x) * 0.5;
    const hy = (sk.frontHand.y + sk.backHand.y) * 0.5;
    for (let di = 0; di < 5; di++) {
      const dp = (((tSec * 2.0 + di * 0.2) % 1) + 1) % 1;
      const dSin = Math.sin(dp * Math.PI);
      const da = dSin * dSin * splash01 * 0.86;
      const dx = lerp(hx, fx + (di - 2) * 8 * s, dp);
      const dy = lerp(hy, fy - 84 * s, dp) - dSin * 18 * s;
      ctx.fillStyle = `rgba(216, 252, 250, ${da.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, (1.6 + (1 - dp) * 1.4) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draws a brass courtyard oil lamp and brass wick-trimming snips whose flame leaps clear & bright
 * after trimming (`trim_courtyard_wick_scissors`).
 */
function drawBrassWickTrimmerLampProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const isVoid = style === "void_glow";
  const ow = Math.max(2.0, 2.5 * s);
  const prog = clamp01(sk.mushafTurn01);
  const bright01 = smootherstep(clamp01((prog - 0.35) / 0.50));
  const lx = sk.backHand.x + f * 26 * s;
  const ly = sk.backHand.y + 8 * s;

  ctx.save();
  // Grounded brass courtyard lamp pedestal stem down to floorY
  ctx.strokeStyle = isVoid ? "rgba(245, 212, 134, 0.78)" : "#A6772A";
  ctx.lineWidth = Math.max(2.6, 3.8 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(lx, sk.floorY - 2 * s);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(248, 214, 134, 0.76)" : "#B8842E";
  ctx.beginPath();
  ctx.ellipse(lx, sk.floorY - 2 * s, 14 * s, 3.8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expanding clean flame halo once wick is trimmed
  const pulse = 0.90 + 0.10 * Math.sin(tSec * 3.8);
  const haloR = (28 + 44 * bright01) * s;
  const lg = ctx.createRadialGradient(lx, ly - 24 * s, 2 * s, lx, ly - 24 * s, haloR);
  lg.addColorStop(0, `rgba(255, 252, 224, ${(0.78 * pulse).toFixed(3)})`);
  lg.addColorStop(0.45, `rgba(248, 200, 92, ${(0.36 * (0.4 + 0.6 * bright01)).toFixed(3)})`);
  lg.addColorStop(1, "rgba(245, 199, 107, 0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(lx, ly - 24 * s, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Tall brass pedestal base & oil dish
  ctx.fillStyle = isVoid ? "rgba(248, 214, 134, 0.72)" : "#C99335";
  ctx.strokeStyle = isVoid ? "rgba(255, 248, 224, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.75);
  ctx.beginPath();
  ctx.moveTo(lx - 15 * s, ly);
  ctx.lineTo(lx + 15 * s, ly);
  ctx.lineTo(lx + 9 * s, ly - 14 * s);
  ctx.lineTo(lx - 9 * s, ly - 14 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Radiant golden flame teardrop
  const flameH = (10 + 11 * bright01) * s;
  ctx.fillStyle = "#FFF9D6";
  ctx.beginPath();
  ctx.moveTo(lx, ly - 15 * s - flameH);
  ctx.quadraticCurveTo(lx + (5.2 + 2.0 * bright01) * s, ly - 16 * s, lx, ly - 14 * s);
  ctx.quadraticCurveTo(lx - (5.2 + 2.0 * bright01) * s, ly - 16 * s, lx, ly - 15 * s - flameH);
  ctx.closePath();
  ctx.fill();

  // Brass wick snips held in front hand
  const sx = sk.frontHand.x;
  const sy = sk.frontHand.y;
  const snipGap = (1 - Math.sin(clamp01((prog - 0.20) / 0.45) * Math.PI)) * 5 * s;
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 194, 0.92)" : "#E4B858";
  ctx.lineWidth = Math.max(1.6, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(lx - f * 4 * s, ly - 18 * s - snipGap);
  ctx.moveTo(sx, sy + 3 * s);
  ctx.lineTo(lx - f * 4 * s, ly - 16 * s + snipGap);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws a glazed earthen honey jar pouring a shimmering golden shifa ribbon into a wooden bowl
 * (`pour_honey_healing_jar`).
 */
function drawEarthenHoneyVesselProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const isVoid = style === "void_glow";
  const ow = Math.max(2.0, 2.5 * s);
  const prog = clamp01(sk.mushafTurn01);
  const pour01 = Math.sin(clamp01((prog - 0.14) / 0.72) * Math.PI);
  const jarX = sk.frontHand.x;
  const jarY = sk.frontHand.y;
  const bowlX = sk.backHand.x + f * 12 * s;
  const bowlY = sk.backHand.y + 10 * s;

  ctx.save();
  // Shifa golden aura over bowl
  if (pour01 > 0.03) {
    const auraR = (30 + 34 * pour01) * s;
    const bg = ctx.createRadialGradient(bowlX, bowlY - 6 * s, 3 * s, bowlX, bowlY - 6 * s, auraR);
    bg.addColorStop(0, `rgba(255, 232, 134, ${(0.62 * pour01).toFixed(3)})`);
    bg.addColorStop(0.55, `rgba(245, 178, 52, ${(0.28 * pour01).toFixed(3)})`);
    bg.addColorStop(1, "rgba(245, 178, 52, 0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bowlX, bowlY - 6 * s, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved wooden bowl in back hand
  ctx.fillStyle = isVoid ? "rgba(220, 174, 110, 0.65)" : "#8C5932";
  ctx.strokeStyle = isVoid ? "rgba(255, 244, 212, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.75);
  ctx.beginPath();
  ctx.moveTo(bowlX - 18 * s, bowlY - 4 * s);
  ctx.quadraticCurveTo(bowlX, bowlY + 14 * s, bowlX + 18 * s, bowlY - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden honey surface in bowl
  ctx.fillStyle = "#F5B82E";
  ctx.beginPath();
  ctx.ellipse(bowlX, bowlY - 3 * s, 14 * s, 3.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tilted glazed clay honey vessel in front hand
  ctx.save();
  ctx.translate(jarX, jarY);
  ctx.rotate(-f * (0.25 + pour01 * 0.62));
  ctx.fillStyle = isVoid ? "rgba(244, 198, 126, 0.78)" : "#C67C3E";
  ctx.strokeStyle = isVoid ? "rgba(255, 248, 224, 0.90)" : INK_COLOR;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Shimmering continuous golden honey ribbon
  if (pour01 > 0.05) {
    const shimmer = 0.85 + 0.15 * Math.sin(tSec * 6.0);
    ctx.strokeStyle = `rgba(255, 214, 78, ${(0.92 * pour01 * shimmer).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.2, 3.6 * s * pour01);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(jarX - f * 9 * s, jarY + 4 * s);
    ctx.quadraticCurveTo((jarX + bowlX) * 0.5, (jarY + bowlY) * 0.5 + 4 * s, bowlX, bowlY - 3 * s);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a gilded parchment dhikr scroll being smoothly rolled and tucked into a carved cedar case
 * (`roll_caravan_prayer_scroll`).
 */
function drawCedarScrollCaseProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const isVoid = style === "void_glow";
  const ow = Math.max(2.0, 2.4 * s);
  const prog = clamp01(sk.mushafTurn01);
  const roll01 = smootherstep(clamp01((prog - 0.12) / 0.65));
  const midX = (sk.backHand.x + sk.frontHand.x) * 0.5;
  const midY = (sk.backHand.y + sk.frontHand.y) * 0.5;
  const openW = lerp(34, 14, roll01) * s;

  ctx.save();
  // Soft knowledge sheen behind scroll
  const glowA = 0.28 + 0.14 * Math.sin(tSec * 2.8);
  const sg = ctx.createRadialGradient(midX, midY, 3 * s, midX, midY, 36 * s);
  sg.addColorStop(0, `rgba(255, 244, 200, ${glowA.toFixed(3)})`);
  sg.addColorStop(1, "rgba(245, 199, 107, 0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(midX, midY, 36 * s, 0, Math.PI * 2);
  ctx.fill();

  // Parchment sheet / rolled cylinder
  ctx.fillStyle = isVoid ? "rgba(252, 240, 204, 0.72)" : "#F6E7C1";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 232, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.75);
  ctx.beginPath();
  ctx.roundRect(midX - openW * 0.5, midY - 12 * s, openW, 24 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Cedar end spindles & silk gold tie ribbon
  ctx.fillStyle = isVoid ? "rgba(232, 180, 104, 0.85)" : "#8C542A";
  ctx.beginPath();
  ctx.roundRect(midX - openW * 0.5 - 4 * s, midY - 15 * s, 5 * s, 30 * s, 2.5 * s);
  ctx.roundRect(midX + openW * 0.5 - 1 * s, midY - 15 * s, 5 * s, 30 * s, 2.5 * s);
  ctx.fill();

  if (roll01 > 0.35) {
    const tieA = smootherstep(clamp01((roll01 - 0.35) / 0.55));
    ctx.strokeStyle = `rgba(245, 199, 107, ${tieA.toFixed(3)})`;
    ctx.lineWidth = Math.max(1.8, 2.6 * s);
    ctx.beginPath();
    ctx.moveTo(midX, midY - 13 * s);
    ctx.lineTo(midX, midY + 13 * s);
    ctx.moveTo(midX, midY);
    ctx.lineTo(midX + f * 9 * s, midY + 8 * s);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a sturdy olivewood pilgrim staff planted firmly against mountain gusts with summit light rays
 * (`brace_mountain_staff_wind`).
 */
function drawOlivewoodTravelStaffProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const isVoid = style === "void_glow";
  const ow = Math.max(2.0, 2.5 * s);
  const prog = clamp01(sk.mushafTurn01);
  const topX = sk.frontHand.x + f * 6 * s;
  const topY = sk.frontHand.y - 34 * s;
  const baseX = sk.frontHand.x + f * 16 * s;
  const baseY = sk.floorY - 2 * s;

  ctx.save();
  // Olivewood shaft planted into mountain ground
  ctx.strokeStyle = isVoid ? "rgba(245, 212, 152, 0.88)" : "#7A4E28";
  ctx.lineWidth = Math.max(3.2, 5.2 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(baseX, baseY);
  ctx.stroke();

  if (!isVoid) {
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.1, ow * 0.52);
    ctx.beginPath();
    ctx.moveTo(topX - f * 2.4 * s, topY);
    ctx.lineTo(baseX - f * 2.4 * s, baseY);
    ctx.stroke();
  }

  // Brass finial ferrule & summit perseverance glow
  const calmGlow = smootherstep(clamp01((prog - 0.45) / 0.45));
  if (calmGlow > 0.02) {
    const gr = (24 + 34 * calmGlow) * s;
    const rg = ctx.createRadialGradient(topX, topY, 2 * s, topX, topY, gr);
    rg.addColorStop(0, `rgba(255, 248, 214, ${(0.62 * calmGlow).toFixed(3)})`);
    rg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(topX, topY, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deflected mountain wind streaks
  const windEnv = Math.sin(prog * Math.PI);
  if (windEnv > 0.04) {
    ctx.strokeStyle = isVoid
      ? `rgba(198, 224, 255, ${(0.36 * windEnv).toFixed(3)})`
      : `rgba(182, 208, 232, ${(0.48 * windEnv).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.3, 1.8 * s);
    for (let i = 0; i < 3; i++) {
      const wp = (((tSec * 1.55 + i * 0.33) % 1) + 1) % 1;
      const wx = baseX + f * (52 - wp * 46) * s;
      const wy = topY + (16 + i * 24) * s;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx - f * 20 * s, wy - 7 * s, wx - f * 40 * s, wy - 10 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draws a chased brass platter of Madinah dates offered warmly in Sunnah hospitality
 * (`offer_date_bowl_guest`).
 */
function drawBrassDatePlatterProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const isVoid = style === "void_glow";
  const ow = Math.max(2.0, 2.4 * s);
  const prog = clamp01(sk.mushafTurn01);
  const px = (sk.backHand.x + sk.frontHand.x) * 0.5;
  const py = Math.min(sk.backHand.y, sk.frontHand.y) - 4 * s;
  const auraP = smootherstep(clamp01((prog - 0.16) / 0.60));

  ctx.save();
  // Warm Sunnah hospitality aura
  const pulse = 0.88 + 0.12 * Math.sin(tSec * 3.1);
  const gr = (28 + 30 * auraP) * s;
  const rg = ctx.createRadialGradient(px, py - 8 * s, 3 * s, px, py - 8 * s, gr);
  rg.addColorStop(0, `rgba(255, 244, 198, ${(0.58 * pulse * (0.4 + 0.6 * auraP)).toFixed(3)})`);
  rg.addColorStop(1, "rgba(245, 199, 107, 0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(px, py - 8 * s, gr, 0, Math.PI * 2);
  ctx.fill();

  // Chased brass platter rim
  ctx.fillStyle = isVoid ? "rgba(248, 214, 132, 0.80)" : "#D49E3B";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 232, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.72);
  ctx.beginPath();
  ctx.ellipse(px, py, 22 * s, 6.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Clustered Madinah dates mound
  ctx.fillStyle = isVoid ? "rgba(182, 112, 62, 0.92)" : "#6B3418";
  for (let di = -2; di <= 2; di++) {
    const dx = px + di * 5.8 * s;
    const dy = py - (4.5 - Math.abs(di) * 1.0) * s;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 4.8 * s, 3.2 * s, di * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws a carved limestone courtyard Qibla sundial with a brass gnomon and glowing golden meridian
 * (`mark_qibla_stone_sundial`).
 */
function drawCarvedQiblaDialProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const isVoid = style === "void_glow";
  const ow = Math.max(2.0, 2.4 * s);
  const prog = clamp01(sk.mushafTurn01);
  const align01 = smootherstep(clamp01((prog - 0.20) / 0.56));
  const dx = sk.frontHand.x + f * 12 * s;
  const dy = sk.floorY - 12 * s;

  ctx.save();
  // Carved limestone octagonal dial slab
  ctx.fillStyle = isVoid ? "rgba(214, 206, 186, 0.45)" : "#C9BDA6";
  ctx.strokeStyle = isVoid ? "rgba(255, 248, 224, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.72);
  ctx.beginPath();
  ctx.ellipse(dx, dy, 26 * s, 9.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Brass triangle gnomon
  ctx.fillStyle = isVoid ? "rgba(248, 214, 134, 0.88)" : "#CFA042";
  ctx.beginPath();
  ctx.moveTo(dx - f * 6 * s, dy);
  ctx.lineTo(dx + f * 10 * s, dy);
  ctx.lineTo(dx + f * 8 * s, dy - 18 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ascending golden Qibla meridian alignment ray
  if (align01 > 0.03) {
    const pulse = 0.86 + 0.14 * Math.sin(tSec * 3.5);
    ctx.strokeStyle = `rgba(255, 232, 134, ${(0.88 * align01 * pulse).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.8, 2.6 * s);
    ctx.beginPath();
    ctx.moveTo(dx - f * 22 * s, dy);
    ctx.lineTo(dx + f * 26 * s, dy);
    ctx.stroke();

    const rg = ctx.createRadialGradient(dx, dy - 6 * s, 2 * s, dx, dy - 6 * s, (26 + 32 * align01) * s);
    rg.addColorStop(0, `rgba(255, 246, 204, ${(0.56 * align01 * pulse).toFixed(3)})`);
    rg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(dx, dy - 6 * s, (26 + 32 * align01) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFoldedSajjadahBundleProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01 ?? 0.5);
  const fold01 = smootherstep(clamp01(prog / 0.58));
  const lift01 = smootherstep(clamp01((prog - 0.52) / 0.48));
  const hx = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 6 * s;
  const hy = (sk.frontHand.y + sk.backHand.y) * 0.5;
  const rx = lerp(sk.pelvis.x + f * 48 * s, hx, lift01);
  const ry = lerp(sk.floorY - 6 * s, hy + 4 * s, lift01);
  const rugW = lerp(74, 34, fold01) * s;
  const rugH = lerp(11, 22, fold01) * s;

  ctx.save();
  if (lift01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (42 + lift01 * 38) * s;
    const g = ctx.createRadialGradient(rx, ry, 4 * s, rx, ry, gr);
    g.addColorStop(0, `rgba(255, 244, 198, ${(0.38 * lift01).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(16, 185, 129, ${(0.16 * lift01).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(rx, ry, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = isVoid ? "#0F766E" : "#065F46";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow;
  traceRoundedRect(ctx, rx - rugW * 0.5, ry - rugH * 0.5, rugW, rugH, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Woven gold mihrab trim bands & fringes
  ctx.strokeStyle = "#F5C76B";
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  ctx.strokeRect(rx - rugW * 0.36, ry - rugH * 0.32, rugW * 0.72, rugH * 0.64);
  for (let i = -2; i <= 2; i++) {
    const fx = rx + i * (rugW * 0.14);
    const sway = Math.sin(tSec * 2.2 + i) * 1.4 * s;
    ctx.beginPath();
    ctx.moveTo(fx, ry + rugH * 0.5);
    ctx.lineTo(fx + sway, ry + rugH * 0.5 + 6 * s);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCourtyardWaterSpoutProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01 ?? 0.5);
  const pour01 = Math.sin(clamp01(prog / 0.78) * Math.PI);
  const postX = sk.pelvis.x + f * 104 * s;
  const floorY = sk.floorY;

  ctx.save();
  // Carved limestone fountain pedestal & brass spout (spout positioned cleanly ABOVE clay flask so water pours downward!)
  ctx.fillStyle = isVoid ? "#1E293B" : "#CBD5E1";
  ctx.strokeStyle = isVoid ? "#93C5FD" : INK_COLOR;
  ctx.lineWidth = ow;
  traceRoundedRect(ctx, postX - 18 * s, floorY - 224 * s, 36 * s, 224 * s, 6 * s);
  ctx.fill();
  ctx.stroke();

  // Carved stone cap cornice
  ctx.fillStyle = isVoid ? "#334155" : "#E2E8F0";
  traceRoundedRect(ctx, postX - 23 * s, floorY - 232 * s, 46 * s, 12 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Brass spout curving downward toward the actor's clay flask
  const spoutEndX = postX - f * 32 * s;
  const spoutEndY = floorY - 192 * s;
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#B45309";
  ctx.lineWidth = Math.max(2.6, 4.2 * s);
  ctx.beginPath();
  ctx.moveTo(postX - f * 14 * s, floorY - 202 * s);
  ctx.quadraticCurveTo(postX - f * 26 * s, floorY - 202 * s, spoutEndX, spoutEndY);
  ctx.stroke();

  // Continuous sparkling downward gravity water stream arc while filling
  const fx = sk.frontHand.x + f * 4 * s;
  const fy = sk.frontHand.y + 6 * s;
  if (pour01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const wg = ctx.createRadialGradient(fx, fy - 12 * s, 3 * s, fx, fy - 12 * s, 48 * s);
    wg.addColorStop(0, `rgba(186, 242, 255, ${(0.55 * pour01).toFixed(3)})`);
    wg.addColorStop(0.55, `rgba(56, 189, 248, ${(0.22 * pour01).toFixed(3)})`);
    wg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(fx, fy - 12 * s, 48 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = `rgba(186, 242, 255, ${(0.88 * pour01).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.0, 3.2 * s);
    ctx.beginPath();
    ctx.moveTo(spoutEndX, spoutEndY);
    ctx.quadraticCurveTo(spoutEndX - f * 6 * s, (spoutEndY + fy - 14 * s) * 0.5, fx, fy - 14 * s);
    ctx.stroke();

    // Animated downward droplets along gravity stream
    for (let i = 0; i < 4; i++) {
      const u = (((tSec * 2.1 + i * 0.25) % 1) + 1) % 1;
      const env = Math.sin(u * Math.PI);
      const dx = lerp(spoutEndX, fx, u);
      const dy = lerp(spoutEndY, fy - 14 * s, u * u * 0.35 + u * 0.65);
      ctx.fillStyle = `rgba(224, 249, 255, ${(0.85 * env * pour01).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Hand-held terracotta travel water flask
  ctx.fillStyle = isVoid ? "#D97706" : "#B45309";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.9;
  ctx.beginPath();
  ctx.ellipse(fx, fy + 4 * s, 13 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  traceRoundedRect(ctx, fx - 5 * s, fy - 18 * s, 10 * s, 9 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWoodenDhikrPlaqueProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01 ?? 0.5);
  const mounted01 = smootherstep(clamp01((prog - 0.45) / 0.55));
  const handMidX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 6 * s;
  const handMidY = (sk.frontHand.y + sk.backHand.y) * 0.5 - 6 * s;
  const wallX = sk.pelvis.x + f * 78 * s;
  const wallY = sk.floorY - 266 * s;
  const px = lerp(handMidX, wallX, mounted01);
  const py = lerp(handMidY, wallY, mounted01);
  const r = 24 * s;
  const pulse = 0.88 + 0.12 * Math.sin(tSec * 2.6);

  ctx.save();
  // Warm golden rim-halo illuminating the hung calligraphic plaque
  if (mounted01 > 0.03) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const hr = (56 + mounted01 * 52) * s * pulse;
    const hg = ctx.createRadialGradient(px, py, 4 * s, px, py, hr);
    hg.addColorStop(0, `rgba(255, 248, 212, ${(0.56 * mounted01).toFixed(3)})`);
    hg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.24 * mounted01).toFixed(3)})`);
    hg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(px, py, hr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Octagonal carved walnut frame
  ctx.fillStyle = isVoid ? "#78350F" : "#92400E";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const vx = px + Math.cos(a) * r;
    const vy = py + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner parchment & abstract calligraphic gold stroke lines
  ctx.fillStyle = isVoid ? "#FEF3C7" : "#FFFBEB";
  ctx.beginPath();
  ctx.arc(px, py, r * 0.68, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#B45309";
  ctx.lineWidth = Math.max(1.4, 2.0 * s);
  ctx.beginPath();
  ctx.moveTo(px - 8 * s, py - 2 * s);
  ctx.quadraticCurveTo(px, py - 9 * s, px + 8 * s, py - 2 * s);
  ctx.moveTo(px - 6 * s, py + 5 * s);
  ctx.lineTo(px + 7 * s, py + 5 * s);
  ctx.stroke();
  ctx.restore();
}

function drawFigCourtyardTrellisProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01 ?? 0.5);
  const bloom01 = smootherstep(clamp01((prog - 0.40) / 0.55));
  const baseX = sk.pelvis.x + f * 98 * s;
  const floorY = sk.floorY;
  const sway = Math.sin(tSec * 1.8) * 3.2 * s;

  ctx.save();
  // Wooden courtyard trellis post & curving fig branch aligned directly with shears
  ctx.strokeStyle = isVoid ? "#D97706" : "#78350F";
  ctx.lineWidth = Math.max(2.6, 4.4 * s);
  ctx.beginPath();
  ctx.moveTo(baseX, floorY);
  ctx.lineTo(baseX, floorY - 274 * s);
  ctx.moveTo(baseX, floorY - 236 * s);
  ctx.quadraticCurveTo(baseX - f * 24 * s, floorY - 256 * s + sway, baseX - f * 52 * s, floorY - 244 * s + sway);
  ctx.stroke();

  // Emerald fig leaves & ripe figs catching sunlight
  const leafCols = isVoid ? ["#34D399", "#6EE7B7"] : ["#15803D", "#22C55E"];
  for (let i = 0; i < 5; i++) {
    const lx = baseX - f * (10 + i * 10) * s;
    const ly = floorY - (242 + (i % 2) * 16) * s + sway * (0.5 + i * 0.12);
    ctx.fillStyle = leafCols[i % 2];
    ctx.strokeStyle = isVoid ? "#D1FAE5" : INK_COLOR;
    ctx.lineWidth = ow * 0.7;
    ctx.beginPath();
    ctx.ellipse(lx, ly, (10 + bloom01 * 2.5) * s, (6.5 + bloom01 * 1.5) * s, f * (i * 0.25 - 0.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Pruning shears held cleanly in front hand
  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;
  ctx.strokeStyle = isVoid ? "#E2E8F0" : "#475569";
  ctx.lineWidth = Math.max(1.8, 2.5 * s);
  ctx.beginPath();
  ctx.moveTo(hx - f * 4 * s, hy + 2 * s);
  ctx.lineTo(hx + f * 15 * s, hy - 8 * s);
  ctx.moveTo(hx - f * 4 * s, hy - 2 * s);
  ctx.lineTo(hx + f * 14 * s, hy + 5 * s);
  ctx.stroke();

  if (bloom01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (48 + bloom01 * 54) * s;
    const bg = ctx.createRadialGradient(baseX - f * 24 * s, floorY - 246 * s, 4 * s, baseX - f * 24 * s, floorY - 246 * s, gr);
    bg.addColorStop(0, `rgba(220, 252, 231, ${(0.44 * bloom01).toFixed(3)})`);
    bg.addColorStop(0.55, `rgba(74, 222, 128, ${(0.18 * bloom01).toFixed(3)})`);
    bg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(baseX - f * 24 * s, floorY - 246 * s, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawBrassCrescentLanternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const sway = Math.sin((sk.stridePhase ?? tSec * 2.0) - 0.45) * 0.20 * f;
  const flicker = 0.93 + 0.07 * Math.sin(tSec * 5.2);
  const gx = sk.frontHand.x + f * 4 * s;
  const gy = sk.frontHand.y + 2 * s;
  const rodLen = 17 * s;
  const bx = gx + Math.sin(sway) * rodLen;
  const by = gy + Math.cos(sway) * rodLen + 15 * s;

  ctx.save();
  // Warm golden floor caustic & halo
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.save();
  ctx.translate(bx, sk.floorY - 2 * s);
  ctx.scale(1, 0.22);
  const poolR = 128 * s * flicker;
  const pg = ctx.createRadialGradient(0, 0, 5 * s, 0, 0, poolR);
  pg.addColorStop(0, "rgba(255, 244, 198, 0.40)");
  pg.addColorStop(0.5, "rgba(245, 199, 107, 0.18)");
  pg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(0, 0, poolR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const haloR = 96 * s * flicker;
  const hg = ctx.createRadialGradient(bx, by, 4 * s, bx, by, haloR);
  hg.addColorStop(0, "rgba(255, 252, 226, 0.72)");
  hg.addColorStop(0.45, "rgba(245, 199, 107, 0.30)");
  hg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(bx, by, haloR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.translate(gx, gy);
  ctx.rotate(-sway);
  ctx.strokeStyle = isVoid ? "#FEF3C7" : "#D4A146";
  ctx.lineWidth = Math.max(1.8, 2.3 * s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, rodLen);
  ctx.stroke();

  // Pointed crescent-finial brass lantern body
  ctx.fillStyle = isVoid ? "#D97706" : "#B45309";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.moveTo(-12 * s, rodLen + 8 * s);
  ctx.quadraticCurveTo(0, rodLen - 9 * s, 12 * s, rodLen + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FEF08A";
  ctx.beginPath();
  ctx.moveTo(-10 * s, rodLen + 8 * s);
  ctx.lineTo(10 * s, rodLen + 8 * s);
  ctx.lineTo(7 * s, rodLen + 32 * s);
  ctx.lineTo(-7 * s, rodLen + 32 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFDF4";
  ctx.beginPath();
  ctx.ellipse(0, rodLen + 20 * s, 4.4 * s, 7.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawInlaidCedarRahleProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01 ?? 0.5);
  const set01 = smootherstep(clamp01(prog / 0.58));
  const open01 = smootherstep(clamp01((prog - 0.52) / 0.48));
  const rx = sk.pelvis.x + f * 78 * s;
  const floorY = sk.floorY;

  ctx.save();
  // Carved X-frame inlaid cedar rahle lectern resting firmly on floorY
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#78350F";
  ctx.lineWidth = Math.max(3.6, 5.8 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(rx - 28 * s, floorY - 2 * s);
  ctx.lineTo(rx + 26 * s, floorY - 124 * s);
  ctx.moveTo(rx + 28 * s, floorY - 2 * s);
  ctx.lineTo(rx - 26 * s, floorY - 124 * s);
  ctx.stroke();

  // Mushaf gliding smoothly from actor's hands onto the rahle cradle and opening
  const handMidX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 4 * s;
  const handMidY = (sk.frontHand.y + sk.backHand.y) * 0.5;
  const mx = lerp(handMidX, rx, set01);
  const my = lerp(handMidY, floorY - 108 * s, set01);
  const spreadW = lerp(16, 30, open01) * s;

  if (open01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pulse = 0.90 + 0.10 * Math.sin(tSec * 2.8);
    const gr = (58 + open01 * 74) * s * pulse;
    const rg = ctx.createRadialGradient(mx, my - 10 * s, 4 * s, mx, my - 10 * s, gr);
    rg.addColorStop(0, `rgba(255, 250, 220, ${(0.64 * open01).toFixed(3)})`);
    rg.addColorStop(0.45, `rgba(245, 199, 107, ${(0.28 * open01).toFixed(3)})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(mx, my - 10 * s, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Open emerald-bound Mushaf with luminous ivory pages
  ctx.fillStyle = isVoid ? "#0F766E" : "#065F46";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.9;
  ctx.beginPath();
  ctx.moveTo(mx - spreadW, my - 12 * s);
  ctx.lineTo(mx, my + 2 * s);
  ctx.lineTo(mx + spreadW, my - 12 * s);
  ctx.lineTo(mx + spreadW, my - 4 * s);
  ctx.lineTo(mx, my + 10 * s);
  ctx.lineTo(mx - spreadW, my - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFFDF4";
  ctx.beginPath();
  ctx.moveTo(mx - spreadW * 0.88, my - 14 * s);
  ctx.quadraticCurveTo(mx - spreadW * 0.44, my - 18 * s * open01 - 8 * s, mx, my);
  ctx.quadraticCurveTo(mx + spreadW * 0.44, my - 18 * s * open01 - 8 * s, mx + spreadW * 0.88, my - 14 * s);
  ctx.lineTo(mx, my + 3 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Carved cedar mihrab wall niche stele with luminous olive-wood misbaha tasbih beads gently swaying
 * (`hang_prayer_beads_niche`).
 */
function drawCarvedCedarMisbahaHookProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const hang01 = smootherstep(clamp01((prog - 0.16) / 0.56));

  const nx = sk.pelvis.x + f * 78 * s;
  const ny = sk.floorY - 196 * s;
  const sway = Math.sin(tSec * 2.1) * 4.5 * s * hang01;

  ctx.save();
  // Grounded cedar sanctuary pillar supporting the carved mihrab wall niche
  ctx.fillStyle = isVoid ? "rgba(186, 146, 86, 0.16)" : "#4E321A";
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 166, 0.72)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.75);
  ctx.beginPath();
  ctx.roundRect(nx - 24 * s, ny + 28 * s, 48 * s, Math.max(20, sk.floorY - (ny + 28 * s)), 4 * s);
  ctx.fill();
  ctx.stroke();

  // Pointed arched cedar wall niche aligned with actor's raised hand
  ctx.fillStyle = isVoid ? "rgba(218, 178, 108, 0.28)" : "#6B4626";
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 166, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(nx - 22 * s, ny + 32 * s);
  ctx.lineTo(nx - 22 * s, ny - 10 * s);
  ctx.quadraticCurveTo(nx - 22 * s, ny - 30 * s, nx, ny - 40 * s);
  ctx.quadraticCurveTo(nx + 22 * s, ny - 30 * s, nx + 22 * s, ny - 10 * s);
  ctx.lineTo(nx + 22 * s, ny + 32 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm inner brass hook glow
  if (hang01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const g = ctx.createRadialGradient(nx, ny - 8 * s, 2 * s, nx, ny - 8 * s, 36 * s);
    g.addColorStop(0, `rgba(255, 246, 206, ${(0.58 * hang01).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(nx, ny - 8 * s, 36 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Olive-wood misbaha loop transitioning smoothly from frontHand onto cedar hook
  const hookX = lerp(sk.frontHand.x + f * 4 * s, nx, hang01);
  const hookY = lerp(sk.frontHand.y, ny - 14 * s, hang01);
  ctx.fillStyle = isVoid ? "#FDE68A" : "#C68B3C";
  ctx.strokeStyle = isVoid ? "#FFFBEB" : INK_COLOR;
  ctx.lineWidth = Math.max(1.0, ow * 0.55);
  for (let i = 0; i < 9; i++) {
    const a = (i / 8) * Math.PI;
    const bx = hookX + Math.cos(a) * 10 * s + sway * (Math.sin(a) * 0.7);
    const by = hookY + Math.sin(a) * 28 * s + 4 * s;
    ctx.beginPath();
    ctx.arc(bx, by, 3.0 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Chased silver Andalusian rosewater qumqum flask pouring luminous droplets & mist shimmer
 * (`pour_rosewater_guest_hands`).
 */
function drawSilverRosewaterQumqumProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pour01 = Math.sin(prog * Math.PI);

  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(f * (0.28 + pour01 * 0.52));

  // Fluted bulb & slender long neck of silver qumqum
  ctx.fillStyle = isVoid ? "rgba(232, 240, 250, 0.36)" : "#D8DEE8";
  ctx.strokeStyle = isVoid ? "rgba(255, 244, 214, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.78);
  ctx.beginPath();
  ctx.ellipse(0, 8 * s, 12 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-4 * s, -4 * s);
  ctx.lineTo(-2.5 * s, -28 * s);
  ctx.lineTo(2.5 * s, -28 * s);
  ctx.lineTo(4 * s, -4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Falling luminous rosewater droplets arcing from flask spout
  if (pour01 > 0.04) {
    const spoutX = hx + f * (24 * s);
    const spoutY = hy - 14 * s;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 6; i++) {
      const dp = (((tSec * 2.2 + i * 0.167) % 1) + 1) % 1;
      const dSin = Math.sin(dp * Math.PI);
      const da = dSin * dSin * pour01 * 0.88;
      const dx = spoutX + f * (10 + dp * 22) * s + Math.sin(tSec * 2.5 + i) * 3 * s;
      const dy = spoutY + dp * 58 * s;
      ctx.fillStyle = `rgba(255, 224, 232, ${da.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, (1.8 + (1 - dp) * 1.3) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * Courtyard orchard pomegranate bough arching from grounded wooden trellis with ruby fruit & brass shears
 * (`trim_courtyard_pomegranate_bough`).
 */
function drawPomegranateArchPrunerProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const sway = Math.sin(tSec * 2.3) * 4.5 * s;

  const postX = sk.pelvis.x + f * 108 * s;
  const bx = sk.pelvis.x + f * 84 * s;
  const by = sk.floorY - 216 * s;

  ctx.save();
  // Grounded cedar garden trellis post anchoring the orchard bough cleanly to the floor
  ctx.fillStyle = isVoid ? "rgba(218, 178, 108, 0.24)" : "#5E3F24";
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 166, 0.82)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.72);
  ctx.beginPath();
  ctx.roundRect(postX - 5 * s, by - 34 * s, 10 * s, sk.floorY - (by - 34 * s), 3 * s);
  ctx.fill();
  ctx.stroke();

  // Arched orchard branch reaching smoothly into pruning range of actor's shears
  ctx.strokeStyle = isVoid ? "rgba(232, 206, 152, 0.88)" : "#5C4026";
  ctx.lineWidth = Math.max(2.6, 4.0 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(postX, by - 26 * s);
  ctx.quadraticCurveTo(bx + f * 6 * s, by - 10 * s + sway * 0.4, bx - f * 24 * s, by + 10 * s + sway);
  ctx.stroke();

  // Emerald leaves & ruby pomegranate blossoms
  for (let i = 0; i < 4; i++) {
    const lx = bx + f * (18 - i * 13) * s;
    const ly = by + (i * 6 - 10) * s + sway * (0.35 + i * 0.22);
    ctx.fillStyle = isVoid ? "rgba(110, 231, 183, 0.78)" : "#2D8A56";
    ctx.beginPath();
    ctx.ellipse(lx, ly - 8 * s, 9.5 * s, 4.8 * s, -0.4 * f, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hanging ruby pomegranate fruit
  const fx = bx - f * 8 * s;
  const fy = by + 18 * s + sway * 0.85;
  ctx.fillStyle = isVoid ? "rgba(248, 146, 146, 0.86)" : "#B83B3B";
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 188, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.72);
  ctx.beginPath();
  ctx.arc(fx, fy, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hand-held brass garden shears at frontHand
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#D4A23B";
  ctx.lineWidth = Math.max(1.8, 2.4 * s);
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x - f * 4 * s, sk.frontHand.y + 4 * s);
  ctx.lineTo(sk.frontHand.x + f * 18 * s, sk.frontHand.y - 12 * s);
  ctx.moveTo(sk.frontHand.x - f * 4 * s, sk.frontHand.y - 2 * s);
  ctx.lineTo(sk.frontHand.x + f * 19 * s, sk.frontHand.y - 4 * s);
  ctx.stroke();
  ctx.restore();
}

/**
 * Engraved concentric brass astrolabe reticle plate on scholar's lectern plinth with golden etching sparks
 * (`inscribe_brass_astrolabe_plate`).
 */
function drawEngravedBrassReticleProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const spark01 = Math.sin(prog * Math.PI);

  const px = sk.pelvis.x + f * 66 * s;
  const py = sk.floorY;

  ctx.save();
  // Tall carved cedar scholar lectern plinth aligned right beneath engraving hands
  ctx.fillStyle = isVoid ? "rgba(218, 178, 108, 0.24)" : "#6B4A2D";
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 166, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(px - 24 * s, py - 126 * s, 48 * s, 126 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Concentric brass astrolabe plate resting atop scholar lectern
  const ax = px;
  const ay = py - 134 * s;
  ctx.fillStyle = isVoid ? "rgba(248, 212, 118, 0.48)" : "#D8A53E";
  ctx.strokeStyle = isVoid ? "#FFF7D6" : INK_COLOR;
  ctx.beginPath();
  ctx.ellipse(ax, ay, 24 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = isVoid ? "rgba(255, 250, 214, 0.9)" : "#6E4B12";
  ctx.lineWidth = Math.max(1.0, 1.4 * s);
  ctx.beginPath();
  ctx.ellipse(ax, ay, 14 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Golden engraving glints rising smoothly near stylus hand
  if (spark01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 5; i++) {
      const sp = (((tSec * 2.1 + i * 0.2) % 1) + 1) % 1;
      const sSin = Math.sin(sp * Math.PI);
      const sa = sSin * sSin * spark01 * 0.90;
      const sx = sk.frontHand.x + Math.cos(i * 1.9 + tSec) * 14 * s * sp;
      const sy = sk.frontHand.y - sp * 28 * s;
      ctx.fillStyle = `rgba(255, 244, 186, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (1.6 + (1 - sp) * 1.4) * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Tall brass crescent sanctuary lantern staff hoisted skyward with warm amber radiance
 * (`raise_sanctuary_banner_lamp`).
 */
function drawCrescentCourtyardStaffProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const glow01 = smootherstep(clamp01((prog - 0.14) / 0.52));

  const staffX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 15 * s;
  const topY = sk.frontHand.y - 84 * s;
  const botY = Math.min(sk.floorY, sk.backHand.y + 84 * s);
  const breathPulse = 0.88 + 0.12 * Math.sin(tSec * 3.4);

  ctx.save();
  // Brass staff pole
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#C99335";
  ctx.lineWidth = Math.max(2.6, 4.2 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(staffX, botY);
  ctx.lineTo(staffX, topY);
  ctx.stroke();

  // Warm radial lantern halo at staff crown
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const r = (28 + 38 * glow01) * s * breathPulse;
  const lg = ctx.createRadialGradient(staffX, topY + 10 * s, 2 * s, staffX, topY + 10 * s, r);
  lg.addColorStop(0, `rgba(255, 250, 214, ${(0.76 * (0.35 + 0.65 * glow01)).toFixed(3)})`);
  lg.addColorStop(0.55, `rgba(248, 198, 86, ${(0.34 * (0.35 + 0.65 * glow01)).toFixed(3)})`);
  lg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(staffX, topY + 10 * s, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pierced brass lantern body + crescent finial
  ctx.fillStyle = isVoid ? "#FFF3C4" : "#F5C76B";
  ctx.strokeStyle = isVoid ? "#FFFBEB" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.72);
  ctx.beginPath();
  ctx.roundRect(staffX - 10 * s, topY, 20 * s, 26 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = isVoid ? "#FFF6D4" : "#E5B44A";
  ctx.lineWidth = Math.max(1.8, 2.5 * s);
  ctx.beginPath();
  ctx.arc(staffX, topY - 10 * s, 8.5 * s, Math.PI * 0.2, Math.PI * 1.75);
  ctx.stroke();
  ctx.restore();
}

/**
 * Hand-thrown turquoise-rimmed glazed ceramic hospitality bowl with gentle warm rising steam wisps
 * (`offer_warm_milk_traveler`).
 */
function drawGlazedCeramicHospitalityBowlProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const warmth01 = 0.35 + 0.65 * smootherstep(clamp01(prog / 0.55));

  const bx = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 6 * s;
  const by = (sk.frontHand.y + sk.backHand.y) * 0.5 - 2 * s;

  ctx.save();
  // Glazed ceramic hospitality bowl
  ctx.fillStyle = isVoid ? "rgba(186, 238, 232, 0.36)" : "#2D7A78";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 214, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(bx - 18 * s, by - 4 * s);
  ctx.lineTo(bx + 18 * s, by - 4 * s);
  ctx.quadraticCurveTo(bx + 15 * s, by + 14 * s, bx, by + 15 * s);
  ctx.quadraticCurveTo(bx - 15 * s, by + 14 * s, bx - 18 * s, by - 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm ivory milk surface
  ctx.fillStyle = isVoid ? "rgba(255, 250, 236, 0.92)" : "#FFF8EA";
  ctx.beginPath();
  ctx.ellipse(bx, by - 4 * s, 16 * s, 4.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3 C∞ curling warm steam wisps rising softly from bowl
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 3; i++) {
    const sp = (((tSec * 0.95 + i * 0.333) % 1) + 1) % 1;
    const sSin = Math.sin(sp * Math.PI);
    const sa = sSin * sSin * warmth01 * 0.62;
    const sx = bx + (i - 1) * 7 * s;
    const sway = Math.sin(tSec * 2.2 + i * 1.6) * 6 * s;
    ctx.strokeStyle = `rgba(255, 250, 234, ${sa.toFixed(3)})`;
    ctx.lineWidth = Math.max(1.4, (2.6 - sp * 1.2) * s);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, by - 7 * s);
    ctx.quadraticCurveTo(sx + sway, by - (18 + sp * 14) * s, sx - sway * 0.4, by - (10 + sp * 32) * s);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function drawCopperRosewaterEwerProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const pour01 = smootherstep(clamp01(sk.mushafTurn01 ?? 0.5));
  const floorY = sk.floorY;
  const bx = sk.pelvis.x + f * 96 * s;

  ctx.save();
  // Carved marble courtyard basin grounded at floorY
  ctx.fillStyle = isVoid ? "#1E293B" : "#E5E0D5";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.beginPath();
  ctx.moveTo(bx - 30 * s, floorY - 34 * s);
  ctx.lineTo(bx + 30 * s, floorY - 34 * s);
  ctx.lineTo(bx + 22 * s, floorY - 2 * s);
  ctx.lineTo(bx - 22 * s, floorY - 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tilted long-necked copper ewer held in front hand
  const ex = sk.frontHand.x;
  const ey = sk.frontHand.y;
  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(f * lerp(0.10, 0.58, pour01));
  ctx.fillStyle = isVoid ? "#F59E0B" : "#B45309";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.9;
  ctx.beginPath();
  ctx.ellipse(0, 4 * s, 12 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Spout extending forward
  ctx.beginPath();
  ctx.moveTo(f * 8 * s, -4 * s);
  ctx.quadraticCurveTo(f * 20 * s, -12 * s, f * 26 * s, -18 * s);
  ctx.strokeStyle = isVoid ? "#FEF3C7" : "#D97706";
  ctx.lineWidth = Math.max(2.2, 3.2 * s);
  ctx.stroke();
  ctx.restore();

  // Translucent shimmering rosewater arc & expanding basin ripples
  if (pour01 > 0.08) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const spoutX = ex + f * 22 * s;
    const spoutY = ey - 6 * s;
    ctx.strokeStyle = `rgba(255, 228, 232, ${(0.72 * pour01).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.0, 3.2 * s);
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo((spoutX + bx) * 0.5 + f * 8 * s, (spoutY + floorY - 34 * s) * 0.5, bx, floorY - 32 * s);
    ctx.stroke();

    const rp = (((tSec * 1.4) % 1) + 1) % 1;
    const rEnv = Math.sin(rp * Math.PI);
    ctx.strokeStyle = `rgba(186, 242, 232, ${(0.64 * rEnv * pour01).toFixed(3)})`;
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.ellipse(bx, floorY - 34 * s, (10 + rp * 22) * s, (3 + rp * 5) * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawBrassDomeFinialProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const lift01 = smootherstep(clamp01(sk.mushafTurn01 ?? 0.5));
  const fx = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 8 * s;
  const fy = Math.min(sk.frontHand.y, sk.backHand.y) - 6 * s;

  ctx.save();
  if (lift01 > 0.06) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pulse = 0.90 + 0.10 * Math.sin(tSec * 3.0);
    const gr = (42 + lift01 * 56) * s * pulse;
    const rg = ctx.createRadialGradient(fx, fy - 24 * s, 3 * s, fx, fy - 24 * s, gr);
    rg.addColorStop(0, `rgba(255, 248, 212, ${(0.62 * lift01).toFixed(3)})`);
    rg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.24 * lift01).toFixed(3)})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(fx, fy - 24 * s, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Brass spire shaft & twin spheres
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#D97706";
  ctx.lineWidth = Math.max(2.6, 4.0 * s);
  ctx.beginPath();
  ctx.moveTo(fx, fy + 16 * s);
  ctx.lineTo(fx, fy - 26 * s);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "#FEF3C7" : "#F5C76B";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.arc(fx, fy - 4 * s, 7.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Architectural brass crescent crown at apex
  ctx.strokeStyle = isVoid ? "#FFFBEB" : "#F5C76B";
  ctx.lineWidth = Math.max(3.0, 4.5 * s);
  ctx.beginPath();
  ctx.arc(fx, fy - 34 * s, 14 * s, 0.45, Math.PI * 2 - 0.45);
  ctx.stroke();
  ctx.restore();
}

function drawEmbroideredSaffRunnerProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const roll01 = smootherstep(clamp01(sk.mushafTurn01 ?? 0.5));
  const floorY = sk.floorY;
  const startX = sk.pelvis.x + f * 32 * s;
  const runnerLen = lerp(24, 154, roll01) * s;
  const endX = startX + f * runnerLen;

  ctx.save();
  // Flat unrolled emerald-and-gold prayer saff carpet resting cleanly on floorY
  const x0 = Math.min(startX, endX);
  const w = Math.abs(endX - startX);
  ctx.fillStyle = isVoid ? "#0F766E" : "#065F46";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow * 0.9;
  ctx.fillRect(x0, floorY - 9 * s, w, 9 * s);
  ctx.strokeRect(x0, floorY - 9 * s, w, 9 * s);

  // Golden saff row border stripe
  ctx.fillStyle = "#F5C76B";
  ctx.fillRect(x0 + 3 * s, floorY - 6.5 * s, Math.max(0, w - 6 * s), 2.4 * s);

  // Rolling carpet cylinder shrinking gracefully as runner unrolls
  const rollR = lerp(13, 5.5, roll01) * s;
  ctx.fillStyle = isVoid ? "#14B8A6" : "#047857";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.9;
  ctx.beginPath();
  ctx.arc(endX, floorY - rollR, rollR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (roll01 > 0.15) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pulse = 0.85 + 0.15 * Math.sin(tSec * 2.6);
    ctx.fillStyle = `rgba(255, 244, 198, ${(0.28 * roll01 * pulse).toFixed(3)})`;
    ctx.fillRect(x0, floorY - 12 * s, w, 4 * s);
    ctx.restore();
  }
  ctx.restore();
}

function drawWovenPomegranateBasketProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const gather01 = smootherstep(clamp01(sk.mushafTurn01 ?? 0.5));
  const floorY = sk.floorY;
  const bx = sk.pelvis.x + f * 84 * s;
  const boughY = floorY - 268 * s;

  ctx.save();
  // Overhead orchard pomegranate bough entering from forward edge with lush leaves
  const sway = Math.sin(tSec * 1.4) * 4 * s;
  ctx.strokeStyle = isVoid ? "#94A3B8" : "#5C3D28";
  ctx.lineWidth = Math.max(3.0, 4.4 * s);
  ctx.beginPath();
  ctx.moveTo(bx + f * 72 * s, boughY - 16 * s);
  ctx.quadraticCurveTo(bx + f * 22 * s, boughY + sway, bx - f * 12 * s, boughY + 10 * s + sway);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "#34D399" : "#2D7A31";
  for (const [lx, ly, rot] of [
    [bx + f * 34 * s, boughY - 6 * s + sway * 0.5, -0.35],
    [bx + f * 12 * s, boughY + 1 * s + sway * 0.8, 0.25],
  ] as const) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(f * rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 10 * s, 4.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ripe ruby fruit on hand/branch
  const fx = lerp(bx, sk.frontHand.x, clamp01(gather01 * 1.2));
  const fy = lerp(boughY + 12 * s + sway, sk.frontHand.y, clamp01(gather01 * 1.2));
  ctx.fillStyle = isVoid ? "#F87171" : "#B91C1C";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow * 0.8;
  ctx.beginPath();
  ctx.arc(fx, fy, 9.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Woven wicker harvest basket resting near back hand/floor
  const basketX = sk.pelvis.x + f * 62 * s;
  const basketY = floorY - 28 * s;
  ctx.fillStyle = isVoid ? "#D97706" : "#A16207";
  ctx.strokeStyle = isVoid ? "#FDE68A" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.beginPath();
  ctx.moveTo(basketX - 24 * s, basketY);
  ctx.lineTo(basketX + 24 * s, basketY);
  ctx.lineTo(basketX + 18 * s, floorY - 2 * s);
  ctx.lineTo(basketX - 18 * s, floorY - 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Two gathered ruby fruits peeking above basket rim
  for (const ox of [-8, 7]) {
    ctx.fillStyle = isVoid ? "#FCA5A5" : "#991B1B";
    ctx.beginPath();
    ctx.arc(basketX + ox * s, basketY - 2 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawEngravedBrassTabletProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const prog = smootherstep(clamp01(sk.mushafTurn01 ?? 0.5));
  const floorY = sk.floorY;
  const tx = sk.pelvis.x + f * 86 * s;
  // Align brass plaque center cleanly to the artisan's front hand height (zero floating gap!)
  const plaqueCenterY = sk.pelvis.y - 68 * s;

  ctx.save();
  // Carved wooden artisan easel stand grounded firmly at floorY
  ctx.strokeStyle = isVoid ? "#CBD5E1" : "#6B4423";
  ctx.lineWidth = Math.max(3.2, 4.8 * s);
  ctx.beginPath();
  ctx.moveTo(tx - 24 * s, floorY - 2 * s);
  ctx.lineTo(tx, plaqueCenterY + 14 * s);
  ctx.moveTo(tx + 24 * s, floorY - 2 * s);
  ctx.lineTo(tx, plaqueCenterY + 14 * s);
  ctx.stroke();

  // Gleaming engraved brass plaque mounted directly at hand-scribing level
  ctx.fillStyle = isVoid ? "#D97706" : "#C68B2C";
  ctx.strokeStyle = isVoid ? "#FEF3C7" : INK_COLOR;
  ctx.lineWidth = ow;
  ctx.beginPath();
  ctx.roundRect(tx - 28 * s, plaqueCenterY - 24 * s, 56 * s, 46 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Progressive glowing geometric Kufic lines appearing across the plaque
  ctx.strokeStyle = "#FFFBEB";
  ctx.lineWidth = Math.max(1.6, 2.2 * s);
  const lineLen = 36 * s * prog;
  ctx.beginPath();
  ctx.moveTo(tx - 18 * s, plaqueCenterY - 8 * s);
  ctx.lineTo(tx - 18 * s + lineLen, plaqueCenterY - 8 * s);
  ctx.moveTo(tx - 18 * s, plaqueCenterY + 5 * s);
  ctx.lineTo(tx - 18 * s + lineLen * 0.78, plaqueCenterY + 5 * s);
  ctx.stroke();

  if (prog > 0.1) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const sp = 0.8 + 0.2 * Math.sin(tSec * 4.5);
    const sg = ctx.createRadialGradient(sk.frontHand.x, sk.frontHand.y, 1 * s, sk.frontHand.x, sk.frontHand.y, 26 * s);
    sg.addColorStop(0, `rgba(255, 250, 220, ${(0.72 * sp * prog).toFixed(3)})`);
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(sk.frontHand.x, sk.frontHand.y, 26 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawStoneArchLanternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = Math.max(1.4, 2.0 * s);
  const isVoid = style === "void_glow";
  const swing = Math.sin(tSec * 3.1) * 0.14;
  const hx = sk.frontHand.x + f * 4 * s;
  const hy = sk.frontHand.y;

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(swing);

  // Brass chain & arched fanous lantern hanging cleanly from front hand
  ctx.strokeStyle = isVoid ? "#FDE68A" : "#92400E";
  ctx.lineWidth = Math.max(1.8, 2.5 * s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 16 * s);
  ctx.stroke();

  // Soft warm golden light aura
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const pulse = 0.90 + 0.10 * Math.sin(tSec * 4.2);
  const gr = 64 * s * pulse;
  const lg = ctx.createRadialGradient(0, 32 * s, 4 * s, 0, 32 * s, gr);
  lg.addColorStop(0, "rgba(255, 250, 214, 0.72)");
  lg.addColorStop(0.45, "rgba(245, 199, 107, 0.30)");
  lg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(0, 32 * s, gr, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Sculpted brass cupola & glowing amber chamber
  ctx.fillStyle = isVoid ? "#FEF08A" : "#F5C76B";
  ctx.strokeStyle = isVoid ? "#FFFBEB" : INK_COLOR;
  ctx.lineWidth = ow * 0.85;
  ctx.beginPath();
  ctx.moveTo(-10 * s, 20 * s);
  ctx.lineTo(0, 12 * s);
  ctx.lineTo(10 * s, 20 * s);
  ctx.lineTo(8 * s, 42 * s);
  ctx.lineTo(-8 * s, 42 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawEngravedBrassAstrolabeProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const glow01 = smootherstep(clamp01((prog - 0.18) / 0.65));

  const ax = sk.backHand.x + f * 6 * s;
  const ay = sk.backHand.y - 4 * s;
  const r = 21 * s;
  const reteAngle = prog * Math.PI * 1.15 + Math.sin(tSec * 1.2) * 0.06;

  ctx.save();
  // Soft celestial golden halo around astrolabe
  const haloR = (30 + glow01 * 24) * s;
  const hg = ctx.createRadialGradient(ax, ay, 3 * s, ax, ay, haloR);
  hg.addColorStop(0, `rgba(255, 244, 198, ${(0.28 + glow01 * 0.36).toFixed(3)})`);
  hg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.12 + glow01 * 0.18).toFixed(3)})`);
  hg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(ax, ay, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Suspension throne & thumb ring at top
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 162, 0.92)" : "#D9A441";
  ctx.lineWidth = Math.max(1.8, ow * 0.95);
  ctx.beginPath();
  ctx.arc(ax, ay - r - 6 * s, 5.5 * s, 0, Math.PI * 2);
  ctx.stroke();

  // Outer brass mater disc
  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.28)" : "#C99335";
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 188, 0.95)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  ctx.beginPath();
  ctx.arc(ax, ay, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner tympan dial
  ctx.fillStyle = isVoid ? "rgba(18, 34, 56, 0.72)" : "#1B2E44";
  ctx.beginPath();
  ctx.arc(ax, ay, r * 0.76, 0, Math.PI * 2);
  ctx.fill();

  // Rotating engraved brass rete & pointer alidade
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(reteAngle);
  ctx.strokeStyle = "#FBE29D";
  ctx.lineWidth = Math.max(1.2, 1.6 * s);
  ctx.beginPath();
  ctx.arc(0, -r * 0.16, r * 0.44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, 0);
  ctx.lineTo(r * 0.72, 0);
  ctx.moveTo(0, -r * 0.72);
  ctx.lineTo(0, r * 0.72);
  ctx.stroke();
  ctx.restore();

  // Subtle celestial glint sparkles
  for (let i = 0; i < 4; i++) {
    const sp = (((tSec * 1.15 + i * 0.25) % 1) + 1) % 1;
    const sSin = Math.sin(sp * Math.PI);
    const sa = sSin * sSin * glow01 * 0.85;
    const ang = -Math.PI * 0.8 + i * 0.55;
    const dist = r + (10 + sp * 16) * s;
    ctx.fillStyle = `rgba(255, 249, 214, ${sa.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(ax + Math.cos(ang) * dist, ay + Math.sin(ang) * dist, 2.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Long-spouted hammered copper watering ewer & limestone courtyard jasmine planter
 * (`water_courtyard_jasmine`).
 */
function drawCopperWateringEwerProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pourEnv = Math.sin(clamp01((prog - 0.10) / 0.64) * Math.PI);
  const bloom01 = smootherstep(clamp01((prog - 0.34) / 0.56));

  const px = sk.pelvis.x + f * 78 * s;
  const py = sk.floorY;

  ctx.save();
  // Carved limestone courtyard planter box
  ctx.fillStyle = isVoid ? "rgba(210, 224, 232, 0.28)" : "#D2C9B8";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(px - 28 * s, py - 42 * s, 56 * s, 42 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Jasmine emerald foliage & unfolding white-gold blossoms
  for (let i = -2; i <= 2; i++) {
    const bx = px + i * 10 * s;
    const by = py - 46 * s - (2 - Math.abs(i)) * 7 * s;
    ctx.fillStyle = isVoid ? "rgba(52, 211, 153, 0.52)" : "#1F7A54";
    ctx.beginPath();
    ctx.ellipse(bx, by, 9 * s, 6 * s, i * 0.25, 0, Math.PI * 2);
    ctx.fill();
    const blR = (2.0 + bloom01 * 3.8) * s;
    ctx.fillStyle = `rgba(255, 251, 235, ${(0.55 + bloom01 * 0.43).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(bx, by - 5 * s, blR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hammered copper ewer held in front hand, tilting smoothly during pour
  const ex = sk.frontHand.x + f * 8 * s;
  const ey = sk.frontHand.y + 4 * s;
  const tilt = f * (0.18 + pourEnv * 0.42);
  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(tilt);
  ctx.fillStyle = isVoid ? "rgba(232, 168, 96, 0.45)" : "#C67A3C";
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 184, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.ellipse(0, 4 * s, 12 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Tapered spout
  ctx.beginPath();
  ctx.moveTo(f * 8 * s, 2 * s);
  ctx.quadraticCurveTo(f * 20 * s, -4 * s, f * 26 * s, -12 * s);
  ctx.lineWidth = Math.max(2.0, 3.2 * s);
  ctx.strokeStyle = isVoid ? "rgba(255, 224, 168, 0.92)" : "#D98E4B";
  ctx.stroke();
  ctx.restore();

  // Crystal water arc droplets falling into jasmine planter
  if (pourEnv > 0.04) {
    const spoutX = ex + f * 24 * s;
    const spoutY = ey + 2 * s;
    for (let di = 0; di < 6; di++) {
      const dp = (((tSec * 2.2 + di * 0.167) % 1) + 1) % 1;
      const dSin = Math.sin(dp * Math.PI);
      const da = dSin * dSin * pourEnv * 0.88;
      const dx = lerp(spoutX, px + (di - 2.5) * 4 * s, dp);
      const dy = lerp(spoutY, py - 46 * s, dp * dp);
      ctx.fillStyle = `rgba(198, 248, 255, ${da.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, (1.6 + (1 - dp) * 1.4) * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Woven mihrab prayer mat on low wooden trestle with gliding wooden loom shuttle
 * (`mend_woven_prayer_mat`).
 */
function drawLoomShuttleSajjadahProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const shimmer01 = smootherstep(clamp01((prog - 0.16) / 0.72));

  const mx = sk.pelvis.x + f * 66 * s;
  const my = sk.floorY;

  ctx.save();
  // Low walnut loom frame resting on courtyard stones
  ctx.fillStyle = isVoid ? "rgba(180, 140, 92, 0.36)" : "#784C28";
  ctx.strokeStyle = isVoid ? "rgba(248, 224, 174, 0.86)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(mx - 36 * s, my - 52 * s, 72 * s, 8 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(mx - 30 * s, my - 44 * s, 7 * s, 44 * s, 2 * s);
  ctx.roundRect(mx + 23 * s, my - 44 * s, 7 * s, 44 * s, 2 * s);
  ctx.fill();
  ctx.stroke();

  // Woven emerald-and-gold prayer mat cloth draped over frame
  ctx.fillStyle = isVoid ? "rgba(16, 185, 129, 0.36)" : "#14634A";
  ctx.strokeStyle = isVoid ? "rgba(245, 199, 107, 0.90)" : "#E5B95C";
  ctx.lineWidth = Math.max(1.4, 2.0 * s);
  ctx.beginPath();
  ctx.roundRect(mx - 30 * s, my - 58 * s, 60 * s, 16 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Restored golden weft thread line expanding across border
  ctx.strokeStyle = `rgba(255, 232, 146, ${(0.45 + shimmer01 * 0.50).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.4, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(mx - 24 * s, my - 50 * s);
  ctx.lineTo(mx - 24 * s + 48 * s * shimmer01, my - 50 * s);
  ctx.stroke();

  // Wooden weaving shuttle held near front hand
  const sx = sk.frontHand.x;
  const sy = sk.frontHand.y;
  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.72)" : "#D9A441";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 206, 0.94)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.75);
  ctx.beginPath();
  ctx.moveTo(sx - 12 * s, sy);
  ctx.quadraticCurveTo(sx, sy - 5 * s, sx + 12 * s, sy);
  ctx.quadraticCurveTo(sx, sy + 5 * s, sx - 12 * s, sy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle warm craft glint
  const glint = 0.5 + 0.5 * Math.sin(tSec * 3.0);
  ctx.fillStyle = `rgba(255, 248, 214, ${(0.28 * shimmer01 * glint).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(mx - 24 * s + 48 * s * shimmer01, my - 50 * s, 5.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Courtyard brass pulley & rising six-sided crescent fanous lamp
 * (`hoist_archway_crescent_lamp`).
 */
function drawPulleyCourtyardFanousProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const hoist01 = smootherstep(clamp01((prog - 0.08) / 0.76));
  const glowPulse = 0.85 + 0.15 * Math.sin(tSec * 3.4);

  const ropeX = sk.frontHand.x + f * 3 * s;
  const topY = sk.floorY - 235 * s;
  const lampX = ropeX + f * 34 * s;
  const lampY = lerp(sk.floorY - 82 * s, sk.floorY - 178 * s, hoist01);

  ctx.save();
  // Overhead braided rope & brass pulley wheel
  ctx.strokeStyle = isVoid ? "rgba(245, 214, 152, 0.78)" : "#C69D63";
  ctx.lineWidth = Math.max(1.6, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(ropeX, sk.pelvis.y + 8 * s);
  ctx.lineTo(ropeX, topY);
  ctx.lineTo(lampX, topY);
  ctx.lineTo(lampX, lampY - 18 * s);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.65)" : "#D9A441";
  ctx.strokeStyle = isVoid ? "rgba(255, 245, 210, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.75);
  ctx.beginPath();
  ctx.arc((ropeX + lampX) * 0.5, topY, 7 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rising golden fanous radial aura
  const auraR = (38 + hoist01 * 42) * s;
  const lg = ctx.createRadialGradient(lampX, lampY, 3 * s, lampX, lampY, auraR);
  lg.addColorStop(0, `rgba(255, 248, 210, ${(0.58 * glowPulse).toFixed(3)})`);
  lg.addColorStop(0.48, `rgba(245, 199, 107, ${(0.24 + hoist01 * 0.22).toFixed(3)})`);
  lg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(lampX, lampY, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Brass hexagonal fanous body
  ctx.fillStyle = isVoid ? "rgba(255, 232, 152, 0.85)" : "#F6C95E";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 224, 0.95)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(lampX, lampY - 18 * s);
  ctx.lineTo(lampX + 12 * s, lampY - 8 * s);
  ctx.lineTo(lampX + 9 * s, lampY + 12 * s);
  ctx.lineTo(lampX, lampY + 18 * s);
  ctx.lineTo(lampX - 9 * s, lampY + 12 * s);
  ctx.lineTo(lampX - 12 * s, lampY - 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Hand-held engraved brass merchant Mizan balance beam settling into Al-Adl equilibrium
 * (`weigh_honest_saffron_scale`).
 */
function drawBrassMerchantMizanProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const settle01 = smootherstep(clamp01((prog - 0.12) / 0.72));
  // Smooth damped oscillation settling to dead-level 0 rad
  const tiltRad = Math.sin(prog * Math.PI * 3.0) * 0.24 * (1 - settle01);

  const px = sk.backHand.x + f * 8 * s;
  const py = sk.backHand.y - 2 * s;
  const halfBeam = 28 * s;
  const dx = Math.cos(tiltRad) * halfBeam;
  const dy = Math.sin(tiltRad) * halfBeam;

  ctx.save();
  // Golden equilibrium halo when scale settles horizontally
  if (settle01 > 0.15) {
    const eqR = (28 + settle01 * 32) * s;
    const eqG = ctx.createRadialGradient(px, py + 12 * s, 2 * s, px, py + 12 * s, eqR);
    eqG.addColorStop(0, `rgba(255, 248, 212, ${(0.34 * settle01).toFixed(3)})`);
    eqG.addColorStop(0.55, `rgba(245, 199, 107, ${(0.16 * settle01).toFixed(3)})`);
    eqG.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = eqG;
    ctx.beginPath();
    ctx.arc(px, py + 12 * s, eqR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass fulcrum pillar & horizontal beam
  ctx.strokeStyle = isVoid ? "rgba(255, 236, 174, 0.94)" : "#D9A441";
  ctx.lineWidth = Math.max(2.0, 2.8 * s);
  ctx.beginPath();
  ctx.moveTo(px, py - 10 * s);
  ctx.lineTo(px, py + 6 * s);
  ctx.moveTo(px - dx, py + 4 * s - dy);
  ctx.lineTo(px + dx, py + 4 * s + dy);
  ctx.stroke();

  // Twin suspended brass pans
  for (const side of [-1, 1]) {
    const bx = px + side * dx;
    const by = py + 4 * s + side * dy;
    const panY = by + 26 * s;
    ctx.strokeStyle = isVoid ? "rgba(245, 215, 148, 0.80)" : "#B8852E";
    ctx.lineWidth = Math.max(1.0, 1.3 * s);
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 10 * s, panY);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + 10 * s, panY);
    ctx.stroke();

    ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.65)" : "#E2AF4A";
    ctx.strokeStyle = isVoid ? "rgba(255, 248, 220, 0.92)" : INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.72);
    ctx.beginPath();
    ctx.arc(bx, panY, 11 * s, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Subtle harmony sparkle at fulcrum
  const pulse = 0.55 + 0.45 * Math.sin(tSec * 2.8);
  ctx.fillStyle = `rgba(255, 250, 224, ${(0.55 * settle01 * pulse).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(px, py - 10 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Carved stone terrace soil bed & young olive sapling unfurling leaves in Barakah light
 * (`plant_olive_sapling_terrace`).
 */
function drawStoneTerraceSaplingProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const grow01 = smootherstep(clamp01((prog - 0.14) / 0.72));
  const sway = Math.sin(tSec * 1.9) * 0.08 * grow01;

  const tx = sk.pelvis.x + f * 68 * s;
  const ty = sk.floorY;

  ctx.save();
  // Terraced limestone border & rich dark earth mound
  ctx.fillStyle = isVoid ? "rgba(196, 206, 218, 0.30)" : "#C7BEB0";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.86)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(tx - 32 * s, ty - 22 * s, 64 * s, 22 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(120, 88, 56, 0.48)" : "#5C4028";
  ctx.beginPath();
  ctx.ellipse(tx, ty - 22 * s, 26 * s, 7 * s, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Golden Barakah glow rising around young sapling
  const gR = (26 + grow01 * 36) * s;
  const bg = ctx.createRadialGradient(tx, ty - 48 * s, 2 * s, tx, ty - 48 * s, gR);
  bg.addColorStop(0, `rgba(255, 248, 214, ${(0.22 + grow01 * 0.34).toFixed(3)})`);
  bg.addColorStop(0.55, `rgba(52, 211, 153, ${(0.10 + grow01 * 0.16).toFixed(3)})`);
  bg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(tx, ty - 48 * s, gR, 0, Math.PI * 2);
  ctx.fill();

  // Flexible sapling stem & unfolding olive leaves
  const stemH = lerp(22, 56, grow01) * s;
  ctx.save();
  ctx.translate(tx, ty - 24 * s);
  ctx.rotate(sway);
  ctx.strokeStyle = isVoid ? "rgba(218, 186, 134, 0.90)" : "#7A5230";
  ctx.lineWidth = Math.max(2.0, 3.0 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(3 * s, -stemH * 0.5, 0, -stemH);
  ctx.stroke();

  const leafScale = 0.45 + 0.55 * grow01;
  const leafPairs = [
    { y: -stemH * 0.48, dir: -1, rot: -0.55 },
    { y: -stemH * 0.62, dir: 1, rot: 0.55 },
    { y: -stemH * 0.85, dir: -1, rot: -0.38 },
    { y: -stemH * 0.95, dir: 1, rot: 0.32 },
  ];
  for (const lf of leafPairs) {
    ctx.save();
    ctx.translate(lf.dir * 4 * s, lf.y);
    ctx.rotate(lf.rot);
    ctx.fillStyle = isVoid ? "rgba(110, 231, 183, 0.78)" : "#2D9A6B";
    ctx.strokeStyle = isVoid ? "rgba(255, 248, 220, 0.85)" : INK_COLOR;
    ctx.lineWidth = Math.max(1.0, ow * 0.65);
    ctx.beginPath();
    ctx.ellipse(lf.dir * 8 * s * leafScale, 0, 10 * s * leafScale, 4.5 * s * leafScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Carved stone mihrab arch with suspended brass qandil lamp igniting into warm sanctuary glow
 * (`ignite_brass_mihrab_lamp`).
 */
function drawCarvedMihrabQandilProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lit01 = smootherstep(clamp01((prog - 0.18) / 0.45));
  const flicker = 0.88 + 0.12 * Math.sin(tSec * 5.2);

  const ax = sk.pelvis.x + f * 76 * s;
  const ay = sk.floorY;
  const lampY = ay - 168 * s;

  ctx.save();
  // Carved pointed limestone mihrab niche frame
  ctx.fillStyle = isVoid ? "rgba(182, 204, 232, 0.12)" : "#D6C4A4";
  ctx.strokeStyle = isVoid ? "rgba(255, 244, 206, 0.84)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.82);
  ctx.beginPath();
  ctx.moveTo(ax - 32 * s, ay);
  ctx.lineTo(ax - 32 * s, ay - 162 * s);
  ctx.quadraticCurveTo(ax - 30 * s, ay - 208 * s, ax, ay - 224 * s);
  ctx.quadraticCurveTo(ax + 30 * s, ay - 208 * s, ax + 32 * s, ay - 162 * s);
  ctx.lineTo(ax + 32 * s, ay);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass chain & hanging qandil vessel
  const sway = Math.sin(tSec * 1.65) * 4 * s;
  ctx.strokeStyle = isVoid ? "#FFE9A6" : "#B88424";
  ctx.lineWidth = Math.max(1.2, 2.0 * s);
  ctx.beginPath();
  ctx.moveTo(ax, ay - 220 * s);
  ctx.lineTo(ax + sway, lampY - 12 * s);
  ctx.stroke();

  // Radiant golden ignition halo
  if (lit01 > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const gr = (42 + 48 * lit01) * s;
    const g = ctx.createRadialGradient(ax + sway, lampY, 2 * s, ax + sway, lampY, gr);
    g.addColorStop(0, `rgba(255, 250, 220, ${(0.72 * lit01 * flicker).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(245, 199, 107, ${(0.32 * lit01 * flicker).toFixed(3)})`);
    g.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ax + sway, lampY, gr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = isVoid ? "#FFF4CC" : "#E5B44A";
  ctx.strokeStyle = isVoid ? "#FFF8DE" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.72);
  ctx.beginPath();
  ctx.moveTo(ax + sway - 10 * s, lampY - 12 * s);
  ctx.lineTo(ax + sway + 10 * s, lampY - 12 * s);
  ctx.lineTo(ax + sway + 7 * s, lampY + 12 * s);
  ctx.lineTo(ax + sway, lampY + 20 * s);
  ctx.lineTo(ax + sway - 7 * s, lampY + 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Taper wand in front hand
  ctx.strokeStyle = isVoid ? "#FFF4CC" : "#8E5E24";
  ctx.lineWidth = Math.max(1.4, 2.6 * s);
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x, sk.frontHand.y);
  ctx.lineTo(sk.frontHand.x + f * 24 * s, sk.frontHand.y - 18 * s);
  ctx.stroke();
  ctx.restore();
}

/**
 * Ornate emerald & gold mosque saff prayer runner unrolling across stone courtyard
 * (`unroll_courtyard_saf_carpet`).
 */
function drawWovenEmeraldSaffRunnerProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const unroll01 = smootherstep(clamp01((prog - 0.14) / 0.56));
  const shimmer = 0.78 + 0.22 * Math.sin(tSec * 2.4);

  const startX = sk.pelvis.x + f * 20 * s;
  const len = (24 + 92 * unroll01) * s;
  const endX = startX + f * len;
  const fy = sk.floorY - 2 * s;

  ctx.save();
  // Unrolled emerald prayer carpet strip with golden border
  ctx.fillStyle = isVoid ? "rgba(52, 211, 153, 0.34)" : "#146C55";
  ctx.strokeStyle = isVoid ? "rgba(255, 236, 168, 0.90)" : "#D9A438";
  ctx.lineWidth = Math.max(1.5, ow * 0.78);
  ctx.beginPath();
  ctx.moveTo(startX, fy + 2 * s);
  ctx.lineTo(endX, fy + 2 * s);
  ctx.lineTo(endX - f * 8 * s, fy - 12 * s);
  ctx.lineTo(startX - f * 4 * s, fy - 12 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden mihrab chevron line along carpet
  ctx.strokeStyle = isVoid ? `rgba(255, 248, 212, ${(0.85 * shimmer).toFixed(3)})` : "#F5C76B";
  ctx.lineWidth = Math.max(1.2, 2.0 * s);
  ctx.beginPath();
  ctx.moveTo(startX + f * 4 * s, fy - 5 * s);
  ctx.lineTo(endX - f * 10 * s, fy - 5 * s);
  ctx.stroke();

  // Remaining rolled cylinder shrinking smoothly as carpet unfurls
  const rollR = (11 - 6.5 * unroll01) * s;
  if (rollR > 2 * s) {
    ctx.fillStyle = isVoid ? "rgba(245, 212, 134, 0.55)" : "#1B8568";
    ctx.strokeStyle = isVoid ? "#FFF6D4" : INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.7);
    ctx.beginPath();
    ctx.ellipse(endX, fy - rollR, rollR * 0.85, rollR, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Hammered copper ibrik pitcher pouring crystal ablution water into scalloped marble basin
 * (`set_marble_ablution_pitcher`).
 */
function drawHammeredCopperIbrikBasinProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pour01 = Math.sin(clamp01((prog - 0.16) / 0.58) * Math.PI);

  const bx = sk.pelvis.x + f * 72 * s;
  const by = sk.floorY;

  ctx.save();
  // Scalloped marble ablution basin on floor
  ctx.fillStyle = isVoid ? "rgba(186, 224, 242, 0.22)" : "#E7E2D8";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 214, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.78);
  ctx.beginPath();
  ctx.moveTo(bx - 24 * s, by - 18 * s);
  ctx.lineTo(bx + 24 * s, by - 18 * s);
  ctx.quadraticCurveTo(bx + 18 * s, by, bx, by);
  ctx.quadraticCurveTo(bx - 18 * s, by, bx - 24 * s, by - 18 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hammered copper ibrik held in front hand
  const ix = sk.frontHand.x + f * 6 * s;
  const iy = sk.frontHand.y;
  ctx.save();
  ctx.translate(ix, iy);
  ctx.rotate(f * (0.28 + pour01 * 0.42));
  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.46)" : "#C97A42";
  ctx.strokeStyle = isVoid ? "#FFF4CC" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.75);
  ctx.beginPath();
  ctx.ellipse(0, 0, 12 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Slender spout
  ctx.beginPath();
  ctx.moveTo(f * 10 * s, -4 * s);
  ctx.lineTo(f * 24 * s, -12 * s);
  ctx.stroke();
  ctx.restore();

  // Crystal water stream & C∞ basin shimmer ripples
  if (pour01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.strokeStyle = `rgba(176, 238, 255, ${(0.78 * pour01).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.8, 3.2 * s);
    ctx.beginPath();
    ctx.moveTo(ix + f * 18 * s, iy + 2 * s);
    ctx.quadraticCurveTo(bx - f * 4 * s, (iy + by) * 0.5, bx, by - 16 * s);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const rp = (((tSec * 1.4 + i * 0.333) % 1) + 1) % 1;
      const rSin = Math.sin(rp * Math.PI);
      ctx.strokeStyle = `rgba(216, 248, 255, ${(rSin * rSin * pour01 * 0.75).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.1, 1.8 * s);
      ctx.beginPath();
      ctx.ellipse(bx, by - 17 * s, (6 + rp * 16) * s, (2 + rp * 4) * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Carved cedar scholar lectern receiving neatly stacked leather-bound parchment codices
 * (`stack_scholar_parchment_codices`).
 */
function drawCedarCodexLecternProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const place01 = smootherstep(clamp01((prog - 0.18) / 0.52));

  const lx = sk.pelvis.x + f * 64 * s;
  const ly = sk.floorY;

  ctx.save();
  // Carved cedar lectern base & top shelf
  ctx.fillStyle = isVoid ? "rgba(214, 168, 108, 0.24)" : "#78492A";
  ctx.strokeStyle = isVoid ? "rgba(255, 242, 198, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.78);
  ctx.beginPath();
  ctx.roundRect(lx - 24 * s, ly - 92 * s, 48 * s, 10 * s, 3 * s);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(lx - 8 * s, ly - 82 * s, 16 * s, 82 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Base codices resting on shelf
  const colors = isVoid
    ? ["rgba(245, 212, 134, 0.44)", "rgba(134, 232, 198, 0.36)"]
    : ["#1D5E4C", "#8E3328"];
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.roundRect(lx - 20 * s, ly - (102 + i * 10) * s, 40 * s, 9 * s, 2.5 * s);
    ctx.fill();
    ctx.stroke();
  }

  // Top codex gliding smoothly from hands onto lectern stack
  const handMidX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 4 * s;
  const handMidY = (sk.frontHand.y + sk.backHand.y) * 0.5;
  const cx = lerp(handMidX, lx, place01);
  const cy = lerp(handMidY, ly - 117 * s, place01);
  ctx.fillStyle = isVoid ? "rgba(255, 242, 196, 0.72)" : "#D9A438";
  ctx.beginPath();
  ctx.roundRect(cx - 19 * s, cy - 5 * s, 38 * s, 10 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();

  // Subtle golden knowledge motes ascending above codices
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 4; i++) {
    const mp = (((tSec * 0.85 + i * 0.25) % 1) + 1) % 1;
    const mSin = Math.sin(mp * Math.PI);
    ctx.fillStyle = `rgba(255, 244, 196, ${(mSin * mSin * (0.35 + 0.55 * place01)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(lx + (i - 1.5) * 11 * s, ly - (124 + mp * 44) * s, (2.2 + 1.2 * mSin) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Arched courtyard stone cistern with wooden pulley hoisting a shimmering copper rainwater bucket
 * (`lower_bucket_stone_cistern`).
 */
function drawArchedStoneCisternPulleyProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lift01 = smootherstep(clamp01((prog - 0.14) / 0.62));

  const wx = sk.pelvis.x + f * 82 * s;
  const wy = sk.floorY;

  ctx.save();
  // Stone cistern parapet
  ctx.fillStyle = isVoid ? "rgba(182, 206, 232, 0.20)" : "#C4B49A";
  ctx.strokeStyle = isVoid ? "rgba(255, 244, 206, 0.86)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.78);
  ctx.beginPath();
  ctx.roundRect(wx - 32 * s, wy - 52 * s, 64 * s, 52 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Arched cedar pulley frame
  ctx.strokeStyle = isVoid ? "rgba(245, 212, 134, 0.78)" : "#6E4424";
  ctx.lineWidth = Math.max(2.2, 4.2 * s);
  ctx.beginPath();
  ctx.moveTo(wx - 24 * s, wy - 52 * s);
  ctx.lineTo(wx - 24 * s, wy - 148 * s);
  ctx.lineTo(wx + 24 * s, wy - 148 * s);
  ctx.lineTo(wx + 24 * s, wy - 52 * s);
  ctx.stroke();

  // Pulley wheel & rope to hands + rising copper bucket
  const wheelY = wy - 144 * s;
  ctx.fillStyle = isVoid ? "#FFF4CC" : "#D4A036";
  ctx.beginPath();
  ctx.arc(wx, wheelY, 9 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const bucketY = lerp(wy - 48 * s, wy - 86 * s, lift01);
  ctx.strokeStyle = isVoid ? "#FFF6D4" : "#B8955A";
  ctx.lineWidth = Math.max(1.4, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x, sk.frontHand.y);
  ctx.lineTo(wx - 6 * s, wheelY);
  ctx.lineTo(wx, bucketY - 12 * s);
  ctx.stroke();

  // Shimmering copper water bucket
  ctx.fillStyle = isVoid ? "rgba(245, 212, 134, 0.65)" : "#B86B34";
  ctx.strokeStyle = isVoid ? "#FFF8DE" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.72);
  ctx.beginPath();
  ctx.moveTo(wx - 12 * s, bucketY - 12 * s);
  ctx.lineTo(wx + 12 * s, bucketY - 12 * s);
  ctx.lineTo(wx + 9 * s, bucketY + 10 * s);
  ctx.lineTo(wx - 9 * s, bucketY + 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cool rainwater droplets sparkling beneath bucket
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 4; i++) {
    const dp = (((tSec * 1.5 + i * 0.25) % 1) + 1) % 1;
    const dSin = Math.sin(dp * Math.PI);
    ctx.fillStyle = `rgba(176, 238, 255, ${(dSin * dSin * (0.3 + 0.7 * lift01)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(wx + (i - 1.5) * 6 * s, bucketY + (12 + dp * 28) * s, 2.3 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Carved cedar courtyard trellis adorned with blooming white jasmine vines & golden pollen motes
 * (`shade_courtyard_jasmine_vine`).
 */
function drawArchedJasmineTrellisProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const bloom01 = smootherstep(clamp01((prog - 0.14) / 0.54));
  const sway = Math.sin(tSec * 1.9) * 3.5 * s;

  const tx = sk.pelvis.x + f * 76 * s;
  const ty = sk.floorY;

  ctx.save();
  // Carved cedar trellis uprights & crossbars
  ctx.strokeStyle = isVoid ? "rgba(245, 212, 134, 0.72)" : "#784D2C";
  ctx.lineWidth = Math.max(2.0, 3.8 * s);
  ctx.beginPath();
  ctx.moveTo(tx - 20 * s, ty);
  ctx.lineTo(tx - 20 * s, ty - 186 * s);
  ctx.moveTo(tx + 20 * s, ty);
  ctx.lineTo(tx + 20 * s, ty - 186 * s);
  for (let row = 0; row < 4; row++) {
    const ry = ty - (46 + row * 42) * s;
    ctx.moveTo(tx - 22 * s, ry);
    ctx.lineTo(tx + 22 * s, ry);
  }
  ctx.stroke();

  // Climbing emerald jasmine vine with fragrant ivory star blossoms
  ctx.strokeStyle = isVoid ? "rgba(74, 222, 128, 0.76)" : "#2D7A4D";
  ctx.lineWidth = Math.max(1.8, 3.0 * s);
  ctx.beginPath();
  ctx.moveTo(tx - 16 * s, ty - 14 * s);
  ctx.quadraticCurveTo(tx + 18 * s + sway, ty - 88 * s, tx - 8 * s + sway, ty - 162 * s);
  ctx.quadraticCurveTo(tx + 12 * s + sway * 1.2, ty - 184 * s, tx + 22 * s + sway, ty - 172 * s);
  ctx.stroke();

  const blossomCoords = [
    [-6, -78],
    [10, -118],
    [-4, -152],
    [12, -172],
    [-12, -176],
  ];
  for (let i = 0; i < blossomCoords.length; i++) {
    const [bxOff, byOff] = blossomCoords[i];
    const br = (3.4 + 2.6 * bloom01) * s;
    ctx.fillStyle = isVoid ? "#FFFDF2" : "#FFF8E4";
    ctx.strokeStyle = isVoid ? "#F5C76B" : INK_COLOR;
    ctx.lineWidth = Math.max(0.9, ow * 0.45);
    ctx.beginPath();
    ctx.arc(tx + bxOff * s + sway * 0.7, ty + byOff * s, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Drifting golden scent sparkles
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 4; i++) {
    const sp = (((tSec * 0.75 + i * 0.25) % 1) + 1) % 1;
    const sSin = Math.sin(sp * Math.PI);
    ctx.fillStyle = `rgba(255, 248, 212, ${(sSin * sSin * (0.3 + 0.65 * bloom01)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(
      tx + (i - 1.5) * 14 * s + Math.sin(tSec * 2 + i) * 5 * s,
      ty - (130 + sp * 52) * s,
      2.2 * s,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Pass 15 Prop 1: Striped sunlit courtyard shade awning unfurling smoothly on braided pull-cord
 * (`unfurl_courtyard_awning`).
 */
function drawStripedCourtyardCanopyProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const unfurl01 = smootherstep(clamp01((prog - 0.08) / 0.72));
  const ripple = Math.sin(tSec * 2.4) * 3.6 * s * unfurl01;

  const postX = sk.pelvis.x + f * 96 * s;
  const postH = 395 * s;
  const topY = sk.floorY - postH;
  const spanW = lerp(24, 152, unfurl01) * s;

  ctx.save();
  // Carved cedar upright shade post grounded cleanly to floorY & rising well overhead
  ctx.fillStyle = isVoid ? "rgba(182, 146, 98, 0.42)" : "#784C28";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 224, 0.85)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.82);
  ctx.beginPath();
  ctx.roundRect(postX - 5.5 * s, topY, 11 * s, postH, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Brass post finial cap
  ctx.fillStyle = isVoid ? "rgba(255, 236, 174, 0.75)" : "#E2B14B";
  ctx.beginPath();
  ctx.arc(postX, topY, 7.5 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm dappled sunlight canopy glow pool overhead
  if (unfurl01 > 0.05) {
    const shadeGrad = ctx.createRadialGradient(
      postX - f * spanW * 0.45,
      topY + 46 * s,
      4 * s,
      postX - f * spanW * 0.45,
      topY + 46 * s,
      spanW * 0.95,
    );
    shadeGrad.addColorStop(0, `rgba(255, 243, 200, ${(0.26 * unfurl01).toFixed(3)})`);
    shadeGrad.addColorStop(0.6, `rgba(245, 199, 107, ${(0.11 * unfurl01).toFixed(3)})`);
    shadeGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = shadeGrad;
    ctx.beginPath();
    ctx.arc(postX - f * spanW * 0.45, topY + 46 * s, spanW * 0.95, 0, Math.PI * 2);
    ctx.fill();
  }

  // Unfurling overhead striped courtyard fabric awning with scalloped valance
  const startX = postX;
  const endX = postX - f * spanW;
  const midX = (startX + endX) * 0.5;
  const droopY = topY + 26 * s + ripple;
  ctx.fillStyle = isVoid ? "rgba(245, 212, 134, 0.36)" : "#D9A441";
  ctx.beginPath();
  ctx.moveTo(startX, topY + 4 * s);
  ctx.quadraticCurveTo(midX, droopY, endX, topY + 18 * s + ripple * 0.5);
  ctx.lineTo(endX, topY + 36 * s + ripple * 0.5);
  ctx.quadraticCurveTo(midX, droopY + 16 * s, startX, topY + 24 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Accent ivory stripe rib lines along awning
  ctx.strokeStyle = isVoid ? "rgba(255, 252, 238, 0.85)" : "#FFF7E2";
  ctx.lineWidth = Math.max(1.2, 2.2 * s);
  for (let i = 1; i <= 4; i++) {
    const u = i / 5;
    const rx = lerp(startX, endX, u);
    const ry = lerp(topY + 8 * s, topY + 22 * s + ripple * 0.5, u) + Math.sin(u * Math.PI) * 12 * s;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx, ry + 14 * s);
    ctx.stroke();
  }

  // Braided rope descending cleanly from overhead awning roller to actor's front hand
  ctx.strokeStyle = isVoid ? "rgba(255, 236, 178, 0.82)" : "#C6902E";
  ctx.lineWidth = Math.max(1.5, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(postX - f * 4 * s, topY + 18 * s);
  ctx.quadraticCurveTo(
    lerp(postX, sk.frontHand.x, 0.45),
    lerp(topY + 18 * s, sk.frontHand.y, 0.55),
    sk.frontHand.x,
    sk.frontHand.y,
  );
  ctx.stroke();
  ctx.restore();
}

/**
 * Pass 15 Prop 2: Pierced brass mihrab qandil lamp bowl awakening with warm golden gleam as polished
 * (`burnish_mihrab_lamp_glass`).
 */
function drawPiercedBrassQandilBowlProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const gleam01 = smootherstep(clamp01((prog - 0.16) / 0.68));
  const flicker = 0.90 + 0.10 * Math.sin(tSec * 4.4);

  const bx = sk.backHand.x;
  const by = sk.backHand.y - 6 * s;

  ctx.save();
  // Warm golden aura expanding as brass globe is burnished clean
  const auraR = (28 + gleam01 * 56) * s * flicker;
  const ag = ctx.createRadialGradient(bx, by, 3 * s, bx, by, auraR);
  ag.addColorStop(0, `rgba(255, 250, 220, ${(0.28 + gleam01 * 0.52).toFixed(3)})`);
  ag.addColorStop(0.5, `rgba(245, 199, 107, ${(0.14 + gleam01 * 0.24).toFixed(3)})`);
  ag.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = ag;
  ctx.beginPath();
  ctx.arc(bx, by, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Pierced brass hanging chains (coiled gently downward)
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 168, 0.78)" : "#C6902E";
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  ctx.beginPath();
  ctx.moveTo(bx - 16 * s, by - 4 * s);
  ctx.quadraticCurveTo(bx - 22 * s, by + 16 * s, bx - 10 * s, by + 26 * s);
  ctx.moveTo(bx + 16 * s, by - 4 * s);
  ctx.quadraticCurveTo(bx + 22 * s, by + 16 * s, bx + 10 * s, by + 26 * s);
  ctx.stroke();

  // Fluted amber-glass & pierced brass qandil bowl
  ctx.fillStyle = isVoid ? "rgba(255, 234, 158, 0.55)" : "#EAB348";
  ctx.strokeStyle = isVoid ? "rgba(255, 250, 230, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(bx - 20 * s, by - 10 * s);
  ctx.quadraticCurveTo(bx - 24 * s, by + 14 * s, bx, by + 20 * s);
  ctx.quadraticCurveTo(bx + 24 * s, by + 14 * s, bx + 20 * s, by - 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rim crown & burnished specular crescent glint
  ctx.fillStyle = isVoid ? "rgba(255, 252, 236, 0.88)" : "#FFF8DC";
  ctx.beginPath();
  ctx.ellipse(bx - 6 * s, by + 1 * s, (4 + gleam01 * 4) * s, (2.2 + gleam01 * 2) * s, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Soft polishing cloth in front hand
  ctx.fillStyle = isVoid ? "rgba(240, 246, 255, 0.65)" : "#F4EFE2";
  ctx.beginPath();
  ctx.ellipse(sk.frontHand.x, sk.frontHand.y, 11 * s, 7 * s, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Pass 15 Prop 3: Tied burlap charity flour/grain sack lifted smoothly onto cedar sadaqah pallet
 * (`stack_charity_flour_sacks`).
 */
function drawTiedBurlapSadaqahSackProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const stack01 = smootherstep(clamp01((prog - 0.16) / 0.56));
  const glow01 = smootherstep(clamp01((prog - 0.60) / 0.32));

  const palletX = sk.pelvis.x + f * 72 * s;
  const palletY = sk.floorY;

  ctx.save();
  // Low cedar charity platform + base stacked sack
  ctx.fillStyle = isVoid ? "rgba(176, 138, 92, 0.36)" : "#8A5B32";
  ctx.strokeStyle = isVoid ? "rgba(248, 246, 238, 0.84)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(palletX - 36 * s, palletY - 12 * s, 72 * s, 12 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Resting first sack on pallet
  ctx.fillStyle = isVoid ? "rgba(218, 196, 152, 0.38)" : "#C9A875";
  ctx.beginPath();
  ctx.roundRect(palletX - 28 * s, palletY - 38 * s, 56 * s, 26 * s, 10 * s);
  ctx.fill();
  ctx.stroke();

  // Second sack tracking hands smoothly during lift -> settling neatly onto stack
  const handMidX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 8 * s;
  const handMidY = (sk.frontHand.y + sk.backHand.y) * 0.5 + 4 * s;
  const restX = palletX;
  const restY = palletY - 52 * s;
  const settleBlend = smootherstep(clamp01((prog - 0.66) / 0.18));
  const sx = lerp(handMidX, restX, settleBlend);
  const sy = lerp(handMidY, restY, settleBlend);

  if (glow01 > 0.04) {
    const gr = (34 + glow01 * 40 + Math.sin(tSec * 2.5) * 3) * s;
    const gg = ctx.createRadialGradient(restX, restY, 3 * s, restX, restY, gr);
    gg.addColorStop(0, `rgba(255, 248, 214, ${(0.32 * glow01).toFixed(3)})`);
    gg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.14 * glow01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(restX, restY, gr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = isVoid ? "rgba(236, 214, 168, 0.54)" : "#D8B986";
  ctx.beginPath();
  ctx.ellipse(sx, sy, (22 + stack01 * 2) * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Twine tie knot & small emerald-gold charity seal
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 188, 0.88)" : "#7C4E22";
  ctx.lineWidth = Math.max(1.4, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(sx - 6 * s, sy - 13 * s);
  ctx.lineTo(sx + 6 * s, sy - 13 * s);
  ctx.stroke();
  ctx.restore();
}

/**
 * Pass 15 Prop 4: Brass mason dividers sweeping a glowing pointed-arch architectural trace on elevated drafting slab
 * (`sketch_arch_compass_stone`).
 */
function drawBrassMasonDividersProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const trace01 = smootherstep(clamp01((prog - 0.14) / 0.68));

  const slabX = sk.pelvis.x + f * 78 * s;
  const floorY = sk.floorY;
  const pedestalH = 98 * s;
  const slabTopY = floorY - pedestalH - 64 * s;
  const slabBotY = floorY - pedestalH;

  ctx.save();
  // Carved cedar drafting stand supporting the limestone slab at comfortable hand height
  ctx.fillStyle = isVoid ? "rgba(164, 134, 96, 0.34)" : "#6E4626";
  ctx.strokeStyle = isVoid ? "rgba(248, 250, 255, 0.80)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.78);
  ctx.beginPath();
  ctx.roundRect(slabX - 24 * s, slabBotY, 8 * s, pedestalH, 2 * s);
  ctx.roundRect(slabX + 16 * s, slabBotY, 8 * s, pedestalH, 2 * s);
  ctx.fill();
  ctx.stroke();

  // Carved limestone drafting slab resting atop stand
  ctx.fillStyle = isVoid ? "rgba(188, 198, 214, 0.28)" : "#D6CEC0";
  ctx.strokeStyle = isVoid ? "rgba(248, 250, 255, 0.86)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(slabX - 42 * s, slabTopY, 84 * s, 64 * s, 6 * s);
  ctx.fill();
  ctx.stroke();

  // Exact pointed Islamic arch blueprint sweeping upward cleanly inside slab bounds
  const archR = 38 * s;
  const archOff = 14 * s; // d/R = 0.368 -> apex beta = acos(0.368) = 1.194 rad
  const beta = Math.acos(archOff / archR);
  const archBaseY = slabBotY - 10 * s;
  const archSweep = trace01 * beta;
  ctx.strokeStyle = isVoid ? "#FFF3C2" : "#D99B26";
  ctx.lineWidth = Math.max(1.8, 2.8 * s);
  ctx.lineCap = "round";
  if (trace01 > 0.03) {
    // Left half of pointed arch (center at slabX + archOff, sweeping clockwise from PI upward to apex)
    ctx.beginPath();
    ctx.arc(slabX + archOff, archBaseY, archR, Math.PI, Math.PI + archSweep, false);
    ctx.stroke();
    // Right half of pointed arch (center at slabX - archOff, sweeping counter-clockwise from 0 upward to apex)
    ctx.beginPath();
    ctx.arc(slabX - archOff, archBaseY, archR, 0, -archSweep, true);
    ctx.stroke();

    const gR = (22 + trace01 * 38 + Math.sin(tSec * 2.8) * 2) * s;
    const gg = ctx.createRadialGradient(slabX, slabTopY + 32 * s, 2 * s, slabX, slabTopY + 32 * s, gR);
    gg.addColorStop(0, `rgba(255, 248, 214, ${(0.34 * trace01).toFixed(3)})`);
    gg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(slabX, slabTopY + 32 * s, gR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hinged brass dividers held in front hand
  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;
  const spread = (9 + trace01 * 8) * s;
  ctx.strokeStyle = isVoid ? "#FFE498" : "#C9932B";
  ctx.lineWidth = Math.max(2.0, 2.8 * s);
  ctx.beginPath();
  ctx.moveTo(hx - spread, hy + 24 * s);
  ctx.lineTo(hx, hy - 4 * s);
  ctx.lineTo(hx + spread, hy + 24 * s);
  ctx.stroke();
  ctx.fillStyle = "#FFF4CC";
  ctx.beginPath();
  ctx.arc(hx, hy - 4 * s, 3.6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Pass 15 Prop 5: Glowing ceramic water-lantern lowered onto octagonal marble courtyard basin
 * (`float_courtyard_water_lantern`).
 */
function drawCeramicBasinLampProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const float01 = smootherstep(clamp01((prog - 0.34) / 0.42));
  const bob = Math.sin(tSec * 2.6) * 1.8 * s * float01;

  const poolX = sk.pelvis.x + f * 88 * s;
  const poolY = sk.floorY;

  ctx.save();
  // Wider marble courtyard water basin rim & tranquil emerald-azure water surface (clean toe clearance)
  ctx.fillStyle = isVoid ? "rgba(186, 204, 224, 0.30)" : "#D8D2C5";
  ctx.strokeStyle = isVoid ? "rgba(248, 250, 255, 0.86)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(poolX - 54 * s, poolY - 26 * s, 108 * s, 26 * s, 7 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(56, 168, 176, 0.44)" : "#2D7A8A";
  ctx.beginPath();
  ctx.ellipse(poolX, poolY - 26 * s, 46 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expanding concentric golden water ripples once ceramic lantern touches surface
  if (float01 > 0.05) {
    for (let i = 0; i < 3; i++) {
      const rp = (((tSec * 0.9 + i * 0.333) % 1) + 1) % 1;
      const rEnv = Math.sin(rp * Math.PI);
      ctx.strokeStyle = `rgba(255, 244, 200, ${(0.68 * rEnv * rEnv * float01).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, 1.8 * s);
      ctx.beginPath();
      ctx.ellipse(poolX, poolY - 26 * s, (12 + rp * 32) * s, (3 + rp * 7.5) * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Glowing glazed ceramic lotus-bowl lantern tracking from hands to floating center
  const lx = lerp(sk.frontHand.x, poolX, float01);
  const ly = lerp(sk.frontHand.y + 4 * s, poolY - 29 * s + bob, float01);

  const gR = (26 + float01 * 38) * s;
  const lg = ctx.createRadialGradient(lx, ly - 6 * s, 2 * s, lx, ly - 6 * s, gR);
  lg.addColorStop(0, `rgba(255, 250, 214, ${(0.42 + float01 * 0.42).toFixed(3)})`);
  lg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 + float01 * 0.20).toFixed(3)})`);
  lg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(lx, ly - 6 * s, gR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isVoid ? "rgba(255, 240, 188, 0.72)" : "#E2B55A";
  ctx.beginPath();
  ctx.arc(lx, ly, 12 * s, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm steady lamp flame
  ctx.fillStyle = "#FFFBEB";
  ctx.beginPath();
  ctx.ellipse(lx, ly - 6 * s, 3.4 * s, 5.8 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Pass 15 Prop 6: Hinged pocket brass qibla compass on delicate chain settling onto golden azimuth
 * (`wind_caravan_compass_chain`).
 */
function drawPocketBrassQiblaDialProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lock01 = smootherstep(clamp01((prog - 0.22) / 0.62));
  const needleAng = Math.sin(prog * Math.PI * 3.5) * 0.9 * (1 - lock01) - 0.35;

  const cx = sk.backHand.x + f * 6 * s;
  const cy = sk.backHand.y - 4 * s;

  ctx.save();
  // Golden azimuth ray emerging as Qibla compass locks cleanly
  if (lock01 > 0.06) {
    const rayR = (30 + lock01 * 54 + Math.sin(tSec * 2.4) * 3) * s;
    const rg = ctx.createRadialGradient(cx, cy, 3 * s, cx, cy, rayR);
    rg.addColorStop(0, `rgba(255, 249, 218, ${(0.34 + lock01 * 0.42).toFixed(3)})`);
    rg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.16 * lock01).toFixed(3)})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, rayR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delicate braided brass chain draped between front and back hands
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 168, 0.86)" : "#C6902E";
  ctx.lineWidth = Math.max(1.3, 1.9 * s);
  ctx.beginPath();
  ctx.moveTo(cx, cy + 12 * s);
  ctx.quadraticCurveTo(
    (cx + sk.frontHand.x) * 0.5,
    Math.max(cy, sk.frontHand.y) + 24 * s,
    sk.frontHand.x,
    sk.frontHand.y,
  );
  ctx.stroke();

  // Hinged brass compass case & open lid
  ctx.fillStyle = isVoid ? "rgba(28, 44, 68, 0.72)" : "#1B2E46";
  ctx.strokeStyle = isVoid ? "#FFE498" : "#D49B35";
  ctx.lineWidth = Math.max(1.8, 2.6 * s);
  ctx.beginPath();
  ctx.arc(cx, cy, 15 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Open hinged lid tilted upward
  ctx.fillStyle = isVoid ? "rgba(245, 212, 134, 0.50)" : "#E2B14B";
  ctx.strokeStyle = isVoid ? "rgba(255, 248, 224, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.1, ow * 0.72);
  ctx.beginPath();
  ctx.ellipse(cx - f * 8 * s, cy - 16 * s, 11 * s, 5 * s, -f * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden magnetic needle locking onto Qibla azimuth
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(needleAng);
  ctx.strokeStyle = "#FFF7CC";
  ctx.lineWidth = Math.max(1.6, 2.2 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-9 * s, 0);
  ctx.lineTo(10 * s, 0);
  ctx.stroke();
  ctx.fillStyle = "#F5C76B";
  ctx.beginPath();
  ctx.arc(10 * s, 0, 2.4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/**
 * Pass 15 Prop 1: Carved Islamic cedarwood mihrab lattice panel on tall artisan easel aligned to hand height (`carve_cedar_mihrab_panel`).
 */
function drawCedarMihrabLatticeProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const shine = smootherstep(clamp01((prog - 0.16) / 0.72));

  const px = sk.pelvis.x + f * 78 * s;
  const py = sk.floorY;
  const panelCenterY = sk.pelvis.y - 44 * s;
  const panelTopY = panelCenterY - 48 * s;
  const panelH = 96 * s;

  ctx.save();
  // Tall artisan easel legs grounded to floorY
  ctx.strokeStyle = isVoid ? "rgba(220, 176, 114, 0.80)" : "#4A2E1A";
  ctx.lineWidth = Math.max(2.2, 4.0 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(px - 22 * s, panelTopY + panelH - 4 * s);
  ctx.lineTo(px - 32 * s, py);
  ctx.moveTo(px + 22 * s, panelTopY + panelH - 4 * s);
  ctx.lineTo(px + 32 * s, py);
  ctx.moveTo(px - 26 * s, panelTopY + panelH + 34 * s);
  ctx.lineTo(px + 26 * s, panelTopY + panelH + 34 * s);
  ctx.stroke();

  // Carved cedarwood mihrab panel frame right at carving hand height
  ctx.fillStyle = isVoid ? "rgba(182, 132, 82, 0.34)" : "#6B4226";
  ctx.strokeStyle = isVoid ? "rgba(255, 236, 178, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.82);
  ctx.beginPath();
  ctx.roundRect(px - 30 * s, panelTopY, 60 * s, panelH, 7 * s);
  ctx.fill();
  ctx.stroke();

  // Geometric 8-point star mihrab carving glowing progressively
  const cx = px;
  const cy = panelCenterY;
  const starR = 19 * s;
  const rg = ctx.createRadialGradient(cx, cy, 2 * s, cx, cy, (30 + shine * 32) * s);
  rg.addColorStop(0, `rgba(255, 244, 198, ${(0.24 + shine * 0.42).toFixed(3)})`);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(cx, cy, (30 + shine * 32) * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isVoid ? "rgba(255, 238, 174, 0.94)" : "#F3C76B";
  ctx.lineWidth = Math.max(1.3, 2.0 * s);
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const ang = (i * Math.PI) / 8 + tSec * 0.12;
    const rad = i % 2 === 0 ? starR : starR * 0.56;
    const sx = cx + Math.cos(ang) * rad;
    const sy = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.stroke();

  // Golden wood-shaving dust motes drifting downward
  for (let i = 0; i < 5; i++) {
    const u = (((tSec * 0.95 + i * 0.2) % 1) + 1) % 1;
    const sU = Math.sin(u * Math.PI);
    const dx = cx + (i - 2) * 9 * s + Math.sin(tSec * 2.2 + i) * 5 * s;
    const dy = cy + u * 48 * s;
    ctx.fillStyle = `rgba(255, 236, 168, ${(sU * sU * 0.80).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, 2.0 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 15 Prop 2: Sculpted brass samovar on waist-high walnut tea table pouring golden saffron tea (`pour_saffron_tea_samovar`).
 */
function drawBrassCourtyardSamovarProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pourEnv = Math.sin(clamp01((prog - 0.14) / 0.56) * Math.PI);

  const tx = sk.pelvis.x + f * 78 * s;
  const ty = sk.floorY;
  const tableTopY = sk.pelvis.y - 12 * s;

  ctx.save();
  // Tall carved walnut hospitality table grounded to floorY
  ctx.strokeStyle = isVoid ? "rgba(218, 174, 118, 0.82)" : "#4A2E1A";
  ctx.lineWidth = Math.max(2.2, 4.0 * s);
  ctx.beginPath();
  ctx.moveTo(tx - 26 * s, tableTopY + 12 * s);
  ctx.lineTo(tx - 28 * s, ty);
  ctx.moveTo(tx + 26 * s, tableTopY + 12 * s);
  ctx.lineTo(tx + 28 * s, ty);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(164, 122, 82, 0.36)" : "#5E3B22";
  ctx.strokeStyle = isVoid ? "rgba(255, 238, 188, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.78);
  ctx.beginPath();
  ctx.roundRect(tx - 34 * s, tableTopY, 68 * s, 14 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Polished brass samovar body right at pouring hand level
  const samX = tx + f * 10 * s;
  const samY = tableTopY;
  const glowR = (32 + pourEnv * 26) * s;
  const glow = ctx.createRadialGradient(samX, samY - 30 * s, 2 * s, samX, samY - 30 * s, glowR);
  glow.addColorStop(0, `rgba(255, 224, 134, ${(0.26 + pourEnv * 0.36).toFixed(3)})`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(samX, samY - 30 * s, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.68)" : "#D9A441";
  ctx.beginPath();
  ctx.ellipse(samX, samY - 28 * s, 16 * s, 24 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Samovar crown finial
  ctx.beginPath();
  ctx.roundRect(samX - 7 * s, samY - 56 * s, 14 * s, 8 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Small saffron tea glass beside samovar
  const cupX = tx - f * 16 * s;
  const cupY = samY - 9 * s;
  ctx.fillStyle = isVoid ? "rgba(255, 212, 102, 0.82)" : "#F59E0B";
  ctx.beginPath();
  ctx.roundRect(cupX - 7 * s, cupY - 9 * s, 14 * s, 18 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();

  // Golden saffron pour arc + rising aromatic steam wisps
  if (pourEnv > 0.04) {
    ctx.strokeStyle = `rgba(255, 214, 92, ${(pourEnv * 0.92).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.0, 2.8 * s);
    ctx.beginPath();
    ctx.moveTo(samX - f * 14 * s, samY - 26 * s);
    ctx.quadraticCurveTo(cupX + f * 3 * s, samY - 24 * s, cupX, cupY - 6 * s);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const u = (((tSec * 0.72 + i * 0.25) % 1) + 1) % 1;
    const wSin = Math.sin(u * Math.PI);
    const sx = cupX + Math.sin(tSec * 2.1 + i * 1.4) * 6 * s;
    const sy = cupY - 14 * s - u * 36 * s;
    ctx.fillStyle = `rgba(255, 250, 232, ${(wSin * wSin * 0.58).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, (2.4 + u * 2.6) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 15 Prop 3: Wide illuminated parchment codex unfurling on waist-high scholar table (`unfurl_library_codex_scroll`).
 */
function drawIlluminatedLibraryCodexProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const open01 = smootherstep(clamp01((prog - 0.10) / 0.65));

  const tx = sk.pelvis.x + f * 74 * s;
  const ty = sk.floorY;
  const deskY = sk.pelvis.y - 16 * s;
  const scrollW = lerp(22, 62, open01) * s;

  ctx.save();
  // Walnut library table grounded to floorY
  ctx.strokeStyle = isVoid ? "rgba(218, 178, 120, 0.80)" : "#4A2E1A";
  ctx.lineWidth = Math.max(2.2, 4.0 * s);
  ctx.beginPath();
  ctx.moveTo(tx - 30 * s, deskY + 11 * s);
  ctx.lineTo(tx - 30 * s, ty);
  ctx.moveTo(tx + 30 * s, deskY + 11 * s);
  ctx.lineTo(tx + 30 * s, ty);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(148, 108, 72, 0.36)" : "#5C3A21";
  ctx.strokeStyle = isVoid ? "rgba(255, 236, 178, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(tx - 38 * s, deskY, 76 * s, 12 * s, 3.5 * s);
  ctx.fill();
  ctx.stroke();

  // Golden knowledge radiance rising from unfurled parchment
  const gR = (30 + open01 * 38) * s;
  const rad = ctx.createRadialGradient(tx, deskY - 14 * s, 2 * s, tx, deskY - 14 * s, gR);
  rad.addColorStop(0, `rgba(255, 248, 212, ${(0.26 + open01 * 0.44).toFixed(3)})`);
  rad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(tx, deskY - 14 * s, gR, 0, Math.PI * 2);
  ctx.fill();

  // Unfurling parchment sheet & twin brass roller finials
  ctx.fillStyle = isVoid ? "rgba(255, 246, 218, 0.82)" : "#FBF3DA";
  ctx.beginPath();
  ctx.roundRect(tx - scrollW * 0.5, deskY - 16 * s, scrollW, 16 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.92)" : "#D9A441";
    ctx.beginPath();
    ctx.roundRect(tx + side * scrollW * 0.5 - 4 * s, deskY - 20 * s, 8 * s, 22 * s, 3 * s);
    ctx.fill();
    ctx.stroke();
  }
  // Golden calligraphy glow line shimmering softly
  const shimmer = 0.5 + 0.5 * Math.sin(tSec * 2.6);
  ctx.strokeStyle = `rgba(217, 164, 65, ${(0.48 + 0.45 * shimmer * open01).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  ctx.beginPath();
  ctx.moveTo(tx - scrollW * 0.34, deskY - 8 * s);
  ctx.lineTo(tx + scrollW * 0.34, deskY - 8 * s);
  ctx.stroke();
  ctx.restore();
}

/**
 * Pass 15 Prop 4: Octagonal marble courtyard shadirvan fountain on sculpted pedestal aligned to reaching hands (`tend_courtyard_fountain_basin`).
 */
function drawOctagonalMarbleShadirvanProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const rippleP = smootherstep(clamp01((prog - 0.08) / 0.78));

  const fx = sk.pelvis.x + f * 78 * s;
  const fy = sk.floorY;
  const basinH = 74 * s;
  const waterY = fy - basinH + 2 * s;

  ctx.save();
  // Sculpted Carrara marble pedestal column + octagonal basin bowl
  ctx.fillStyle = isVoid ? "rgba(202, 224, 236, 0.30)" : "#D6CFC2";
  ctx.strokeStyle = isVoid ? "rgba(220, 246, 255, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.82);
  ctx.beginPath();
  ctx.roundRect(fx - 20 * s, fy - 36 * s, 40 * s, 36 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(210, 232, 244, 0.34)" : "#E6E0D4";
  ctx.beginPath();
  ctx.roundRect(fx - 38 * s, fy - basinH, 76 * s, 40 * s, 8 * s);
  ctx.fill();
  ctx.stroke();

  // Turquoise-teal water surface & brass central spout
  ctx.fillStyle = isVoid ? "rgba(72, 212, 218, 0.58)" : "#38BDF8";
  ctx.beginPath();
  ctx.ellipse(fx, waterY, 34 * s, 9.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.88)" : "#D9A441";
  ctx.beginPath();
  ctx.roundRect(fx - 4 * s, waterY - 26 * s, 8 * s, 26 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();

  // Expanding C∞ concentric ripples & glistening water arcs
  for (let i = 0; i < 3; i++) {
    const u = (((tSec * 0.85 + i * 0.333) % 1) + 1) % 1;
    const sU = Math.sin(u * Math.PI);
    ctx.strokeStyle = `rgba(224, 252, 255, ${(sU * sU * (0.48 + 0.40 * rippleP)).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.1, 1.9 * s);
    ctx.beginPath();
    ctx.ellipse(fx, waterY, (7 + u * 26) * s, (2.2 + u * 6.8) * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    const dropU = (((tSec * 1.45 + (side > 0 ? 0.5 : 0)) % 1) + 1) % 1;
    const dSin = Math.sin(dropU * Math.PI);
    const dx = fx + side * (5 + dropU * 16) * s;
    const dy = waterY - 25 * s - dSin * 14 * s + dropU * dropU * 25 * s;
    ctx.fillStyle = `rgba(214, 249, 255, ${(dSin * 0.90).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 15 Prop 5: Elevated Fajr minaret beacon lantern emitting radial golden dawn aura (`raise_fajr_lantern_minaret`).
 */
function drawArchwayFajrBeaconProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const beacon01 = smootherstep(clamp01((prog - 0.14) / 0.68));
  const sway = Math.sin(tSec * 2.2) * 0.08;
  const pulse = 0.88 + 0.12 * Math.sin(tSec * 3.8);

  const hx = sk.frontHand.x;
  const hy = sk.frontHand.y;

  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(sway);

  // Expanding Fajr dawn halo behind elevated brass fanous
  const haloR = (38 + beacon01 * 48) * s * pulse;
  const hg = ctx.createRadialGradient(0, 26 * s, 2 * s, 0, 26 * s, haloR);
  hg.addColorStop(0, `rgba(255, 250, 214, ${(0.34 + beacon01 * 0.42).toFixed(3)})`);
  hg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.16 + beacon01 * 0.22).toFixed(3)})`);
  hg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(0, 26 * s, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Suspension ring & faceted brass lantern body
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 186, 0.92)" : "#D9A441";
  ctx.lineWidth = Math.max(1.5, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 12 * s);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(255, 244, 198, 0.86)" : "#FEF08A";
  ctx.strokeStyle = isVoid ? "rgba(255, 234, 152, 0.95)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.78);
  ctx.beginPath();
  ctx.moveTo(0, 10 * s);
  ctx.lineTo(11 * s, 19 * s);
  ctx.lineTo(9 * s, 38 * s);
  ctx.lineTo(0, 44 * s);
  ctx.lineTo(-9 * s, 38 * s);
  ctx.lineTo(-11 * s, 19 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Pass 15 Prop 6: Warm tied linen orphan Eid sadaqah gift parcel with golden cord & barakah shimmer (`arrange_orphan_eid_parcel`).
 */
function drawTiedLinenSadaqahParcelProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lift01 = smootherstep(clamp01((prog - 0.56) / 0.34));

  const groundX = sk.pelvis.x + f * 66 * s;
  const groundY = sk.floorY - 18 * s;
  const handMidX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 8 * s;
  const handMidY = (sk.frontHand.y + sk.backHand.y) * 0.5 + 8 * s;
  const bx = lerp(groundX, handMidX, lift01);
  const by = lerp(groundY, handMidY, lift01);

  ctx.save();
  // Warm barakah radiance expanding as parcel is lifted
  const gR = (28 + lift01 * 38) * s;
  const bg = ctx.createRadialGradient(bx, by, 2 * s, bx, by, gR);
  bg.addColorStop(0, `rgba(255, 248, 212, ${(0.22 + lift01 * 0.42).toFixed(3)})`);
  bg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.12 + lift01 * 0.18).toFixed(3)})`);
  bg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(bx, by, gR, 0, Math.PI * 2);
  ctx.fill();

  // Woven linen parcel body
  ctx.fillStyle = isVoid ? "rgba(240, 224, 192, 0.48)" : "#E7D5B4";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 214, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.80);
  ctx.beginPath();
  ctx.roundRect(bx - 21 * s, by - 14 * s, 42 * s, 28 * s, 6 * s);
  ctx.fill();
  ctx.stroke();

  // Golden satin cross-ribbon & top bow
  ctx.strokeStyle = isVoid ? "rgba(255, 224, 118, 0.96)" : "#D9A441";
  ctx.lineWidth = Math.max(1.8, 3.0 * s);
  ctx.beginPath();
  ctx.moveTo(bx, by - 14 * s);
  ctx.lineTo(bx, by + 14 * s);
  ctx.moveTo(bx - 21 * s, by);
  ctx.lineTo(bx + 21 * s, by);
  ctx.stroke();

  const bowPulse = 1 + 0.08 * Math.sin(tSec * 2.8);
  ctx.beginPath();
  ctx.ellipse(bx - 6 * s * bowPulse, by - 16 * s, 6 * s, 3.2 * s, -0.3, 0, Math.PI * 2);
  ctx.ellipse(bx + 6 * s * bowPulse, by - 16 * s, 6 * s, 3.2 * s, 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Embroidered emerald-gold sanctuary arch banner unfurling cleanly downward with gentle breeze sway
 * (`unfurl_mihrab_arch_banner`).
 */
function drawEmbroideredMihrabBannerProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const unfurl01 = smootherstep(clamp01((prog - 0.14) / 0.54));
  const sway = Math.sin(tSec * 2.1) * 4.2 * s * unfurl01;

  const bx = sk.pelvis.x + f * 78 * s;
  const topY = sk.floorY - 224 * s;
  const bannerH = (26 + unfurl01 * 124) * s;

  ctx.save();
  // Grounded cedar-and-brass sanctuary banner stand upright + base foot (zero floating!)
  ctx.strokeStyle = isVoid ? "rgba(218, 174, 96, 0.78)" : "#784C2A";
  ctx.lineWidth = Math.max(2.2, 4.0 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx + f * 28 * s, sk.floorY);
  ctx.lineTo(bx + f * 28 * s, topY - 8 * s);
  ctx.moveTo(bx + f * 12 * s, sk.floorY - 2 * s);
  ctx.lineTo(bx + f * 44 * s, sk.floorY - 2 * s);
  ctx.stroke();

  // Carved wooden arch crossbar & side finial rings
  ctx.strokeStyle = isVoid ? "rgba(245, 206, 122, 0.85)" : "#8C5A32";
  ctx.lineWidth = Math.max(2.4, 4.4 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 30 * s, topY);
  ctx.lineTo(bx + 30 * s, topY);
  ctx.stroke();

  // Emerald-gold banner cloth
  ctx.fillStyle = isVoid ? "rgba(30, 122, 96, 0.55)" : "#146C55";
  ctx.strokeStyle = isVoid ? "#F5C76B" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.65);
  ctx.beginPath();
  ctx.moveTo(bx - 24 * s, topY + 2 * s);
  ctx.lineTo(bx + 24 * s, topY + 2 * s);
  ctx.quadraticCurveTo(bx + 24 * s + sway * 0.5, topY + bannerH * 0.55, bx + 22 * s + sway, topY + bannerH - 14 * s);
  ctx.lineTo(bx + sway, topY + bannerH + 6 * s);
  ctx.lineTo(bx - 22 * s + sway, topY + bannerH - 14 * s);
  ctx.quadraticCurveTo(bx - 24 * s + sway * 0.5, topY + bannerH * 0.55, bx - 24 * s, topY + 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Geometric golden octagram emblem centered on unfurled cloth
  if (unfurl01 > 0.25) {
    const emY = topY + bannerH * 0.48;
    const emR = 11 * s * unfurl01;
    ctx.strokeStyle = "#F5D076";
    ctx.lineWidth = Math.max(1.2, 1.8 * s);
    ctx.beginPath();
    ctx.rect(bx + sway * 0.5 - emR * 0.72, emY - emR * 0.72, emR * 1.44, emR * 1.44);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx + sway * 0.5, emY - emR);
    ctx.lineTo(bx + sway * 0.5 + emR, emY);
    ctx.lineTo(bx + sway * 0.5, emY + emR);
    ctx.lineTo(bx + sway * 0.5 - emR, emY);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Chased copper Zamzam pitcher pouring a luminous crystalline arc into a gleaming brass goblet
 * (`pour_zamzam_copper_goblet`).
 */
function drawChasedZamzamPitcherProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pour01 = Math.sin(clamp01((prog - 0.14) / 0.64) * Math.PI);

  const px = sk.frontHand.x + f * 12 * s;
  const py = sk.frontHand.y + 4 * s;
  const cupX = sk.pelvis.x + f * 78 * s;
  const cupY = sk.floorY - 56 * s;

  ctx.save();
  // Low stone courtyard stand + brass goblet
  ctx.fillStyle = isVoid ? "rgba(180, 198, 224, 0.35)" : "#9EA4B0";
  ctx.strokeStyle = isVoid ? "#F5C76B" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.6);
  ctx.beginPath();
  ctx.roundRect(cupX - 24 * s, sk.floorY - 42 * s, 48 * s, 42 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(245, 206, 122, 0.72)" : "#D9A438";
  ctx.beginPath();
  ctx.roundRect(cupX - 11 * s, cupY - 12 * s, 22 * s, 24 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Tilting chased copper pitcher in believer's hand
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(f * (0.14 + pour01 * 0.44));
  ctx.fillStyle = isVoid ? "rgba(224, 152, 92, 0.75)" : "#C4743C";
  ctx.strokeStyle = isVoid ? "#FFF0C2" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.6);
  ctx.beginPath();
  ctx.ellipse(0, 0, 11 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(f * 9 * s, -4 * s);
  ctx.lineTo(f * 22 * s, -12 * s);
  ctx.stroke();
  ctx.restore();

  // Crystalline Zamzam water stream & rising purity sparkles
  if (pour01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.strokeStyle = `rgba(176, 244, 255, ${(0.84 * pour01).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.2, 3.6 * s);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px + f * 18 * s, py + 2 * s);
    ctx.quadraticCurveTo((px + cupX) * 0.5 + f * 8 * s, (py + cupY) * 0.5, cupX, cupY - 10 * s);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const sp = (((tSec * 1.4 + i * 0.25) % 1) + 1) % 1;
      const sSin = Math.sin(sp * Math.PI);
      ctx.fillStyle = `rgba(218, 250, 255, ${(sSin * sSin * pour01 * 0.90).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cupX + (i - 1.5) * 9 * s, cupY - 14 * s - sp * 34 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Carved cedar minbar relief panel on craftsman's trestle with handheld brass chisel & golden wood-carving motes
 * (`carve_cedar_minbar_panel`).
 */
function drawCedarMinbarWorkbenchProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const work01 = Math.sin(clamp01((prog - 0.14) / 0.62) * Math.PI);

  const bx = sk.pelvis.x + f * 72 * s;
  const by = sk.floorY;

  ctx.save();
  // Trestle legs & cedar relief workbench raised to ergonomic waist/chest craft height
  ctx.fillStyle = isVoid ? "rgba(176, 122, 72, 0.55)" : "#6F4324";
  ctx.strokeStyle = isVoid ? "#F5C76B" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.6);
  ctx.beginPath();
  ctx.roundRect(bx - 30 * s, by - 122 * s, 60 * s, 14 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(bx - 22 * s, by - 108 * s, 9 * s, 108 * s, 3 * s);
  ctx.roundRect(bx + 13 * s, by - 108 * s, 9 * s, 108 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Slanted carved geometric cedar relief panel on top
  ctx.fillStyle = isVoid ? "rgba(212, 162, 92, 0.62)" : "#965E34";
  ctx.beginPath();
  ctx.roundRect(bx - 24 * s, by - 148 * s, 48 * s, 26 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Illuminated carved diamond relief line
  ctx.strokeStyle = `rgba(255, 232, 164, ${(0.35 + 0.62 * work01).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.1, 1.8 * s);
  ctx.beginPath();
  ctx.moveTo(bx, by - 144 * s);
  ctx.lineTo(bx + 12 * s, by - 135 * s);
  ctx.lineTo(bx, by - 126 * s);
  ctx.lineTo(bx - 12 * s, by - 135 * s);
  ctx.closePath();
  ctx.stroke();

  // Handheld brass carving chisel connecting front hand cleanly to the relief panel
  ctx.strokeStyle = isVoid ? "#FFF2C4" : "#E0B24C";
  ctx.lineWidth = Math.max(2.0, 3.2 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x, sk.frontHand.y);
  ctx.lineTo(bx - f * 4 * s, by - 136 * s);
  ctx.stroke();

  // Golden carving sparks
  if (work01 > 0.04) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 4; i++) {
      const sp = (((tSec * 1.5 + i * 0.25) % 1) + 1) % 1;
      const sSin = Math.sin(sp * Math.PI);
      ctx.fillStyle = `rgba(255, 236, 174, ${(sSin * sSin * work01 * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx + (i - 1.5) * 11 * s, by - 148 * s - sp * 38 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Fluted brass courtyard crescent brazier with handheld brass ignition taper & warm amber embers
 * (`kindle_courtyard_crescent_brazier`).
 */
function drawFlutedBrassCourtyardBrazierProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const lit01 = smootherstep(clamp01((prog - 0.20) / 0.44));
  const flicker = 0.86 + 0.14 * Math.sin(tSec * 5.2);

  const bx = sk.pelvis.x + f * 76 * s;
  const by = sk.floorY;

  ctx.save();
  // Pedestal base & fluted brass basin
  ctx.fillStyle = isVoid ? "rgba(218, 170, 84, 0.65)" : "#B98834";
  ctx.strokeStyle = isVoid ? "#FFF2C4" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.6);
  ctx.beginPath();
  ctx.roundRect(bx - 16 * s, by - 26 * s, 32 * s, 26 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(bx - 28 * s, by - 66 * s);
  ctx.lineTo(bx + 28 * s, by - 66 * s);
  ctx.lineTo(bx + 18 * s, by - 26 * s);
  ctx.lineTo(bx - 18 * s, by - 26 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Brass ignition taper held in front hand reaching gracefully to brazier embers
  const tipX = lerp(sk.frontHand.x + f * 24 * s, bx, Math.sin(clamp01((prog - 0.12) / 0.62) * Math.PI) * 0.85);
  const tipY = lerp(sk.frontHand.y + 24 * s, by - 68 * s, Math.sin(clamp01((prog - 0.12) / 0.62) * Math.PI) * 0.85);
  ctx.strokeStyle = isVoid ? "#FFF0C2" : "#D9A438";
  ctx.lineWidth = Math.max(1.8, 2.8 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x, sk.frontHand.y);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = "#FFF5C4";
  ctx.beginPath();
  ctx.arc(tipX, tipY, 3.4 * s * flicker, 0, Math.PI * 2);
  ctx.fill();

  // Warm amber flame & rising embers
  if (lit01 > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const glowR = (30 + lit01 * 50) * s * flicker;
    const g = ctx.createRadialGradient(bx, by - 74 * s, 2 * s, bx, by - 74 * s, glowR);
    g.addColorStop(0, `rgba(255, 248, 206, ${(0.84 * lit01).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(245, 176, 72, ${(0.44 * lit01).toFixed(3)})`);
    g.addColorStop(1, "rgba(245, 176, 72, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by - 74 * s, glowR, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 4; i++) {
      const ep = (((tSec * 1.1 + i * 0.25) % 1) + 1) % 1;
      const eSin = Math.sin(ep * Math.PI);
      ctx.fillStyle = `rgba(255, 232, 162, ${(eSin * eSin * lit01 * 0.88).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(
        bx + Math.sin(tSec * 2.3 + i * 1.7) * 12 * s,
        by - 76 * s - ep * 68 * s,
        2.3 * s,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Fluted terracotta courtyard planter on low limestone garden plinth holding a tender olive graft unfurling luminous shoots
 * (`tend_courtyard_olive_graft`).
 */
function drawTerracottaOliveGraftPlanterProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const grow01 = smootherstep(clamp01((prog - 0.16) / 0.56));
  const sway = Math.sin(tSec * 1.8) * 3.0 * s;

  const px = sk.pelvis.x + f * 72 * s;
  const py = sk.floorY;
  const plinthH = 44 * s;
  const urnTopY = py - plinthH - 42 * s;

  ctx.save();
  // Low limestone courtyard garden plinth elevating the graft comfortably to hand height
  ctx.fillStyle = isVoid ? "rgba(182, 196, 220, 0.36)" : "#9EA4B0";
  ctx.strokeStyle = isVoid ? "#F5C76B" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.6);
  ctx.beginPath();
  ctx.roundRect(px - 26 * s, py - plinthH, 52 * s, plinthH, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Terracotta planter urn
  ctx.fillStyle = isVoid ? "rgba(210, 128, 82, 0.60)" : "#B8643B";
  ctx.beginPath();
  ctx.moveTo(px - 24 * s, urnTopY);
  ctx.lineTo(px + 24 * s, urnTopY);
  ctx.lineTo(px + 18 * s, py - plinthH);
  ctx.lineTo(px - 18 * s, py - plinthH);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Olive graft stem + cloth wrap band
  const stemH = (44 + grow01 * 52) * s;
  ctx.strokeStyle = isVoid ? "rgba(212, 180, 128, 0.85)" : "#6B4A2D";
  ctx.lineWidth = Math.max(2.0, 3.6 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(px, urnTopY);
  ctx.quadraticCurveTo(px + sway * 0.5, urnTopY - stemH * 0.55, px + sway, urnTopY - stemH);
  ctx.stroke();

  // Linen graft wrap band
  ctx.fillStyle = "#F3E5C2";
  ctx.fillRect(px - 4.5 * s, urnTopY - 24 * s, 9 * s, 11 * s);

  // Emerging olive leaves
  for (const side of [-1, 1]) {
    const lr = (6 + 8 * grow01) * s;
    ctx.fillStyle = isVoid ? "rgba(74, 222, 128, 0.78)" : "#2D8A56";
    ctx.beginPath();
    ctx.ellipse(px + sway * 0.8 + side * 12 * s, urnTopY - stemH * 0.76, lr, lr * 0.45, side * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px + sway + side * 9 * s, urnTopY - stemH * 0.96, lr * 0.85, lr * 0.40, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Inlaid marble Qibla pedestal with rotating brass compass needle & soft vertical golden meridian ray
 * (`align_qibla_brass_compass`).
 */
function drawInlaidMarbleQiblaPedestalProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const align01 = smootherstep(clamp01((prog - 0.18) / 0.54));

  const px = sk.pelvis.x + f * 76 * s;
  const py = sk.floorY;
  const topY = py - 88 * s;

  ctx.save();
  // Inlaid marble column pedestal
  ctx.fillStyle = isVoid ? "rgba(218, 228, 242, 0.36)" : "#D8D4C8";
  ctx.strokeStyle = isVoid ? "#F5C76B" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.6);
  ctx.beginPath();
  ctx.roundRect(px - 20 * s, topY, 40 * s, 88 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Brass compass dial ring
  ctx.fillStyle = isVoid ? "rgba(245, 206, 122, 0.72)" : "#D9A438";
  ctx.beginPath();
  ctx.ellipse(px, topY - 4 * s, 22 * s, 8 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Calibrating needle settling cleanly to Qibla alignment
  const needleAng = lerp(-0.85, 0, align01) + Math.sin(tSec * 2.2) * 0.04 * (1 - align01);
  ctx.strokeStyle = "#FFF8D8";
  ctx.lineWidth = Math.max(1.6, 2.6 * s);
  ctx.beginPath();
  ctx.moveTo(px - Math.cos(needleAng) * 14 * s, topY - 4 * s - Math.sin(needleAng) * 5 * s);
  ctx.lineTo(px + Math.cos(needleAng) * 14 * s, topY - 4 * s + Math.sin(needleAng) * 5 * s);
  ctx.stroke();

  // Vertical golden meridian alignment ray blooming upward
  if (align01 > 0.06) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const rayH = (70 + align01 * 96) * s;
    const rg = ctx.createLinearGradient(px, topY - 6 * s, px, topY - 6 * s - rayH);
    rg.addColorStop(0, `rgba(255, 246, 204, ${(0.70 * align01).toFixed(3)})`);
    rg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.32 * align01).toFixed(3)})`);
    rg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(px - 6 * s, topY - 6 * s);
    ctx.lineTo(px + 6 * s, topY - 6 * s);
    ctx.lineTo(px + 22 * s, topY - 6 * s - rayH);
    ctx.lineTo(px - 22 * s, topY - 6 * s - rayH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Steaming copper Imaret charity cauldron on arched stone hearth, brass ladle & earthenware bowl
 * (`ladle_charity_soup_bowl`).
 */
function drawCopperImaretSoupLadleProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pour01 = smootherstep(clamp01((prog - 0.44) / 0.36));

  const cx = sk.pelvis.x + f * 66 * s;
  const cy = sk.floorY;
  const hearthTopY = cy - 92 * s;
  const potRimY = hearthTopY - 38 * s;

  ctx.save();
  // Waist-high arched masonry Imaret hearth stove
  ctx.fillStyle = isVoid ? "rgba(182, 192, 208, 0.28)" : "#968C7E";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.85)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(cx - 34 * s, hearthTopY, 68 * s, 92 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Arched ember firebox recessed in masonry stove
  ctx.fillStyle = isVoid ? "rgba(255, 190, 92, 0.34)" : "#4A2A16";
  ctx.beginPath();
  ctx.arc(cx, cy - 26 * s, 16 * s, Math.PI, Math.PI * 2);
  ctx.lineTo(cx + 16 * s, cy);
  ctx.lineTo(cx - 16 * s, cy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm hearth ember glow radiating from firebox
  const emberR = (32 + 6 * Math.sin(tSec * 3.1)) * s;
  const eg = ctx.createRadialGradient(cx, cy - 18 * s, 2 * s, cx, cy - 18 * s, emberR);
  eg.addColorStop(0, "rgba(255, 206, 112, 0.50)");
  eg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(cx, cy - 18 * s, emberR, 0, Math.PI * 2);
  ctx.fill();

  // Burnished copper cauldron resting naturally at waist height
  ctx.fillStyle = isVoid ? "rgba(224, 148, 86, 0.44)" : "#B86B35";
  ctx.beginPath();
  ctx.ellipse(cx, hearthTopY - 20 * s, 30 * s, 23 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden broth surface
  ctx.fillStyle = isVoid ? "rgba(255, 226, 142, 0.66)" : "#E7B44A";
  ctx.beginPath();
  ctx.ellipse(cx, potRimY, 25 * s, 6.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rising C∞ fragrant steam curls (zero wrap pop via sin^2 envelope)
  for (let i = 0; i < 3; i++) {
    const loop = (((tSec * 0.55 + i * 0.333) % 1) + 1) % 1;
    const env = Math.sin(loop * Math.PI);
    const a = env * env * 0.48;
    if (a < 0.01) continue;
    const sx = cx + (i - 1) * 11 * s + Math.sin(tSec * 2.1 + i * 1.6) * 5 * s;
    const sy = potRimY - (6 + loop * 46) * s;
    ctx.strokeStyle = `rgba(255, 248, 224, ${a.toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, 2.2 * s);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy + 10 * s);
    ctx.quadraticCurveTo(sx + 5 * s, sy, sx - 3 * s, sy - 10 * s);
    ctx.stroke();
  }

  // Earthenware guest bowl held in back hand & compact ergonomic brass ladle in front hand
  const bx = sk.backHand.x + f * 6 * s;
  const by = sk.backHand.y + 4 * s;
  ctx.fillStyle = isVoid ? "rgba(218, 178, 134, 0.52)" : "#C68854";
  ctx.beginPath();
  ctx.arc(bx, by, 13 * s, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const lx = sk.frontHand.x;
  const ly = sk.frontHand.y;
  const tipX = lerp(cx, bx, pour01);
  const tipY = lerp(potRimY + 2 * s, by - 12 * s, pour01);
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 162, 0.92)" : "#D9A441";
  ctx.lineWidth = Math.max(2.0, 2.8 * s);
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = isVoid ? "rgba(255, 232, 162, 0.88)" : "#E5B856";
  ctx.beginPath();
  ctx.arc(tipX, tipY, 5.8 * s, 0, Math.PI * 2);
  ctx.fill();

  const streamA = Math.sin(clamp01((prog - 0.48) / 0.38) * Math.PI);
  if (streamA > 0.04) {
    ctx.strokeStyle = `rgba(255, 224, 128, ${(0.80 * streamA).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, 2.8 * s);
    ctx.beginPath();
    ctx.moveTo(tipX, tipY + 4 * s);
    ctx.quadraticCurveTo((tipX + bx) * 0.5, (tipY + by) * 0.5, bx, by);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Al-Jazari classical brass courtyard water clock (clepsydra) at chest-height with falling crystal droplets
 * (`calibrate_courtyard_water_clock`).
 */
function drawAlJazariClepsydraBasinProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);

  const cx = sk.pelvis.x + f * 68 * s;
  const cy = sk.floorY;
  const pedTopY = cy - 92 * s;
  const basinTopY = pedTopY - 20 * s;
  const dialY = basinTopY - 72 * s;

  ctx.save();
  // Tall carved limestone pedestal grounding the water clock at ergonomic height
  ctx.fillStyle = isVoid ? "rgba(186, 198, 214, 0.28)" : "#C6BCA8";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(cx - 24 * s, pedTopY, 48 * s, 92 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Lower brass catch-basin with shimmering turquoise water surface
  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.42)" : "#C7963A";
  ctx.beginPath();
  ctx.roundRect(cx - 28 * s, basinTopY, 56 * s, 22 * s, 6 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(96, 224, 232, 0.65)" : "#38B6C8";
  ctx.beginPath();
  ctx.ellipse(cx, basinTopY + 2 * s, 23 * s, 5.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Twin brass side columns supporting chest-height celestial hour dial
  ctx.strokeStyle = isVoid ? "rgba(255, 228, 152, 0.90)" : "#B5842A";
  ctx.lineWidth = Math.max(1.8, 3.0 * s);
  ctx.beginPath();
  ctx.moveTo(cx - 20 * s, basinTopY);
  ctx.lineTo(cx - 20 * s, dialY + 2 * s);
  ctx.moveTo(cx + 20 * s, basinTopY);
  ctx.lineTo(cx + 20 * s, dialY + 2 * s);
  ctx.stroke();

  // Upper engraved brass reservoir + illuminated celestial dial at hand/eye level
  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.48)" : "#D4A344";
  ctx.strokeStyle = isVoid ? "rgba(255, 248, 220, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.75);
  ctx.beginPath();
  ctx.arc(cx, dialY, 21 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const dialAng = -Math.PI * 0.6 + prog * Math.PI * 0.9 + Math.sin(tSec * 1.4) * 0.05;
  ctx.strokeStyle = isVoid ? "#FFF8DC" : "#1B2434";
  ctx.lineWidth = Math.max(1.4, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(cx, dialY);
  ctx.lineTo(cx + Math.cos(dialAng) * 15 * s, dialY + Math.sin(dialAng) * 15 * s);
  ctx.stroke();

  // Luminous falling water droplets (C∞ sin^2 envelope)
  for (let d = 0; d < 2; d++) {
    const loop = (((tSec * 1.15 + d * 0.5) % 1) + 1) % 1;
    const env = Math.sin(loop * Math.PI);
    const dy = lerp(dialY + 20 * s, basinTopY + 1 * s, loop);
    ctx.fillStyle = `rgba(186, 248, 255, ${(0.88 * env * env).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, dy, 2.6 * s, 4.4 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Concentric ripple shimmer on basin water
  const ripLoop = (((tSec * 1.15) % 1) + 1) % 1;
  const ripEnv = Math.sin(ripLoop * Math.PI);
  ctx.strokeStyle = `rgba(255, 250, 224, ${(0.65 * ripEnv * ripEnv).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.0, 1.6 * s);
  ctx.beginPath();
  ctx.ellipse(cx, basinTopY + 2 * s, (5 + ripLoop * 16) * s, (1.5 + ripLoop * 3.5) * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Carved cedarwood geometric 8-point star panel on standing craftsman easel + mallet & brass chisel
 * (`carve_cedar_star_panel`).
 */
function drawCarvedCedarRosettePanelProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const reveal01 = smootherstep(clamp01((prog - 0.16) / 0.68));

  const px = sk.pelvis.x + f * 68 * s;
  const py = sk.floorY;
  const panelTopY = py - 210 * s;

  ctx.save();
  // Standing craftsman A-frame wooden easel legs reaching chest height
  ctx.strokeStyle = isVoid ? "rgba(218, 178, 134, 0.85)" : "#6E4726";
  ctx.lineWidth = Math.max(2.4, 4.2 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(px - 22 * s, py);
  ctx.lineTo(px - 6 * s, panelTopY - 6 * s);
  ctx.moveTo(px + 24 * s, py);
  ctx.lineTo(px + 8 * s, panelTopY - 6 * s);
  // Horizontal easel shelf ledge
  ctx.moveTo(px - 32 * s, panelTopY + 74 * s);
  ctx.lineTo(px + 32 * s, panelTopY + 74 * s);
  ctx.stroke();

  // Warm carved cedar sanctuary panel right at craftsman's hand level
  ctx.fillStyle = isVoid ? "rgba(182, 118, 66, 0.44)" : "#8E5A30";
  ctx.strokeStyle = isVoid ? "rgba(255, 244, 214, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(px - 30 * s, panelTopY, 60 * s, 74 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // 8-point gilded Islamic Rub-el-Hizb rosette emerging as craftsman carves
  const starCx = px;
  const starCy = panelTopY + 37 * s;
  const starR = (11 + 12 * reveal01) * s;
  ctx.save();
  ctx.translate(starCx, starCy);
  const glowR = (20 + 22 * reveal01) * s;
  const sg = ctx.createRadialGradient(0, 0, 2 * s, 0, 0, glowR);
  sg.addColorStop(0, `rgba(255, 236, 158, ${(0.22 + 0.38 * reveal01).toFixed(3)})`);
  sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(0, 0, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isVoid ? "#FFF3C4" : "#F5C76B";
  ctx.lineWidth = Math.max(1.5, 2.3 * s);
  for (let sq = 0; sq < 2; sq++) {
    ctx.save();
    ctx.rotate(sq * (Math.PI / 4) + Math.sin(tSec * 0.8) * 0.02);
    ctx.strokeRect(-starR * 0.72, -starR * 0.72, starR * 1.44, starR * 1.44);
    ctx.restore();
  }
  ctx.restore();

  // Short ergonomic brass chisel meeting star rosette & wooden mallet in front hand
  ctx.strokeStyle = isVoid ? "#FFF4CC" : "#D4A344";
  ctx.lineWidth = Math.max(1.8, 2.8 * s);
  ctx.beginPath();
  ctx.moveTo(sk.backHand.x, sk.backHand.y);
  ctx.lineTo(starCx - f * 10 * s, starCy);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(232, 186, 126, 0.88)" : "#A66E38";
  ctx.beginPath();
  ctx.roundRect(sk.frontHand.x - 6 * s, sk.frontHand.y - 12 * s, 14 * s, 9 * s, 2.5 * s);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Standing sanctuary weaving loom with emerald cloth & golden calligraphic shuttle thread at hand height
 * (`weave_emerald_sanctuary_cloth`).
 */
function drawGildedTapestryShuttleFrameProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const frameTopY = sk.floorY - 224 * s;
  const loomBaseY = sk.floorY - 92 * s;
  const wovenH = lerp(22, 82, smootherstep(prog)) * s;

  const lx = sk.pelvis.x + f * 66 * s;
  const ly = sk.floorY;

  ctx.save();
  // Standing walnut weaving frame with base crossbeam
  ctx.strokeStyle = isVoid ? "rgba(226, 190, 138, 0.88)" : "#684222";
  ctx.lineWidth = Math.max(2.6, 4.5 * s);
  ctx.beginPath();
  ctx.moveTo(lx - 26 * s, ly);
  ctx.lineTo(lx - 26 * s, frameTopY);
  ctx.lineTo(lx + 26 * s, frameTopY);
  ctx.lineTo(lx + 26 * s, ly);
  ctx.moveTo(lx - 26 * s, loomBaseY);
  ctx.lineTo(lx + 26 * s, loomBaseY);
  ctx.stroke();

  // Vertical golden warp threads across upper loom bay
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 190, 0.36)" : "rgba(245, 199, 107, 0.48)";
  ctx.lineWidth = Math.max(0.8, 1.1 * s);
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(lx + i * 6.5 * s, frameTopY + 4 * s);
    ctx.lineTo(lx + i * 6.5 * s, loomBaseY);
    ctx.stroke();
  }

  // Woven emerald sanctuary tapestry rising smoothly at hand level
  ctx.fillStyle = isVoid ? "rgba(16, 148, 108, 0.58)" : "#0E6B4E";
  ctx.strokeStyle = isVoid ? "rgba(245, 224, 152, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.75);
  ctx.beginPath();
  ctx.roundRect(lx - 23 * s, loomBaseY - wovenH, 46 * s, wovenH, 2.5 * s);
  ctx.fill();
  ctx.stroke();

  // Shimmering gold geometric chevron band across woven fabric
  ctx.strokeStyle = isVoid ? "#FFF6CC" : "#F5C76B";
  ctx.lineWidth = Math.max(1.4, 2.2 * s);
  const bandY = loomBaseY - wovenH * 0.52;
  ctx.beginPath();
  ctx.moveTo(lx - 20 * s, bandY);
  ctx.lineTo(lx - 10 * s, bandY - 5 * s);
  ctx.lineTo(lx, bandY);
  ctx.lineTo(lx + 10 * s, bandY - 5 * s);
  ctx.lineTo(lx + 20 * s, bandY);
  ctx.stroke();

  // Wooden gilded shuttle gliding cleanly at weaver's front hand
  const shX = sk.frontHand.x;
  const shY = sk.frontHand.y;
  const sheen = 0.5 + 0.5 * Math.sin(tSec * 2.6);
  ctx.fillStyle = isVoid ? "#FFF2B2" : "#E6B54C";
  ctx.beginPath();
  ctx.ellipse(shX, shY, 11 * s, 3.8 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horizontal golden silk thread linking shuttle smoothly to active weave edge
  ctx.strokeStyle = `rgba(255, 236, 162, ${(0.58 + 0.35 * sheen).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.3, 1.9 * s);
  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.quadraticCurveTo((shX + lx) * 0.5, shY + 5 * s, lx, loomBaseY - wovenH);
  ctx.stroke();
  ctx.restore();
}

/**
 * Courtyard stone olive press with lever beam at waist height & golden oil streaming into clay cruet
 * (`press_golden_olive_oil`).
 */
function drawStoneOliveOilCruetProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const flowEnv = Math.sin(clamp01((prog - 0.18) / 0.62) * Math.PI);

  const px = sk.pelvis.x + f * 68 * s;
  const py = sk.floorY;
  const basinTopY = py - 108 * s;

  ctx.save();
  // Tall carved limestone olive-press stand
  ctx.fillStyle = isVoid ? "rgba(186, 198, 214, 0.30)" : "#BFB5A2";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(px - 30 * s, basinTopY, 60 * s, 108 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Woven olive-pulp mat stack inside press
  ctx.fillStyle = isVoid ? "rgba(128, 168, 96, 0.48)" : "#6A7A3B";
  ctx.beginPath();
  ctx.roundRect(px - 20 * s, basinTopY - 24 * s, 40 * s, 24 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Timber press beam pivoted at far edge and guided cleanly by front hand
  ctx.strokeStyle = isVoid ? "rgba(222, 184, 134, 0.90)" : "#784C24";
  ctx.lineWidth = Math.max(3.2, 5.5 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(px + f * 26 * s, basinTopY - 38 * s);
  ctx.lineTo(sk.frontHand.x, sk.frontHand.y);
  ctx.stroke();

  // Clay & brass oil cruet catching luminous golden Barakah olive oil on side ledge
  const cruetX = px - f * 12 * s;
  const cruetY = py - 58 * s;
  ctx.fillStyle = isVoid ? "rgba(245, 199, 107, 0.56)" : "#D49B3E";
  ctx.beginPath();
  ctx.ellipse(cruetX, cruetY, 13 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden oil ribbon & radial Barakah glow
  if (flowEnv > 0.03) {
    const glowR = (22 + 18 * flowEnv + 4 * Math.sin(tSec * 2.8)) * s;
    const og = ctx.createRadialGradient(cruetX, cruetY - 14 * s, 2 * s, cruetX, cruetY - 14 * s, glowR);
    og.addColorStop(0, `rgba(255, 236, 132, ${(0.54 * flowEnv).toFixed(3)})`);
    og.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(cruetX, cruetY - 14 * s, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 224, 102, ${(0.92 * flowEnv).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.8, 3.0 * s);
    ctx.beginPath();
    ctx.moveTo(px - f * 12 * s, basinTopY);
    ctx.lineTo(cruetX, cruetY - 14 * s);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Ornate brass Ramadan Iftar hospitality tray on waist-high arched stone table with dates & warm fanous lantern
 * (`set_ramadan_iftar_tray`).
 */
function drawBrassIftarHospitalityTrayProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const placed01 = smootherstep(clamp01((prog - 0.30) / 0.34));

  const ledgeX = sk.pelvis.x + f * 66 * s;
  const ledgeY = sk.floorY - 108 * s;
  const handMidX = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 8 * s;
  const handMidY = (sk.frontHand.y + sk.backHand.y) * 0.5 + 2 * s;
  const trayX = lerp(handMidX, ledgeX, placed01);
  const trayY = lerp(handMidY, ledgeY, placed01);

  ctx.save();
  // Carved courtyard arched stone hospitality table at ergonomic waist height
  ctx.fillStyle = isVoid ? "rgba(182, 196, 214, 0.28)" : "#C4B9A6";
  ctx.strokeStyle = isVoid ? "rgba(244, 248, 255, 0.86)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.roundRect(ledgeX - 34 * s, ledgeY, 68 * s, 108 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Subtle decorative recessed arch in table pedestal
  ctx.fillStyle = isVoid ? "rgba(12, 18, 30, 0.45)" : "rgba(42, 34, 26, 0.24)";
  ctx.beginPath();
  ctx.arc(ledgeX, ledgeY + 46 * s, 16 * s, Math.PI, Math.PI * 2);
  ctx.lineTo(ledgeX + 16 * s, sk.floorY);
  ctx.lineTo(ledgeX - 16 * s, sk.floorY);
  ctx.closePath();
  ctx.fill();

  // Embossed golden brass tray
  ctx.fillStyle = isVoid ? "rgba(255, 224, 134, 0.65)" : "#E2B149";
  ctx.beginPath();
  ctx.ellipse(trayX, trayY - 3 * s, 28 * s, 6.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bowl of sweet Madinah dates on left side of tray
  ctx.fillStyle = isVoid ? "rgba(164, 96, 56, 0.72)" : "#783B1E";
  ctx.beginPath();
  ctx.ellipse(trayX - 11 * s, trayY - 9 * s, 9 * s, 4.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm glowing miniature brass fanous on right side of tray
  const lampX = trayX + 12 * s;
  const lampY = trayY - 17 * s;
  const glowPulse = 0.85 + 0.15 * Math.sin(tSec * 3.4);
  const lg = ctx.createRadialGradient(lampX, lampY, 2 * s, lampX, lampY, 36 * s * glowPulse);
  lg.addColorStop(0, "rgba(255, 246, 198, 0.72)");
  lg.addColorStop(0.55, "rgba(245, 199, 107, 0.26)");
  lg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(lampX, lampY, 36 * s * glowPulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isVoid ? "#FFF7CC" : "#FDE68A";
  ctx.beginPath();
  ctx.roundRect(lampX - 5.5 * s, lampY - 8 * s, 11 * s, 15 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "#F5C76B" : "#C99636";
  ctx.beginPath();
  ctx.moveTo(lampX - 6.5 * s, lampY - 8 * s);
  ctx.lineTo(lampX, lampY - 16 * s);
  ctx.lineTo(lampX + 6.5 * s, lampY - 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Pass 17 prop: Carved cedar mashrabiya lattice panel with golden chisel glint
 * (`carve_cedar_mihrab_screen`).
 */
function drawCarvedCedarMashrabiyaPanelProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const shine = smootherstep(clamp01((prog - 0.16) / 0.68));
  const px = sk.pelvis.x + f * 66 * s;
  const floorY = sk.floorY;

  ctx.save();
  // Warm golden sunbeam streaming behind carved latticework
  if (shine > 0.05) {
    const r = (48 + shine * 68 + Math.sin(tSec * 2.2) * 3) * s;
    const g = ctx.createRadialGradient(px, floorY - 168 * s, 4 * s, px, floorY - 168 * s, r);
    g.addColorStop(0, `rgba(255, 246, 210, ${(0.30 + shine * 0.34).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.14 * shine).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, floorY - 168 * s, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved cedar easel frame raised to artisan chest/hand working height, grounded on tall legs
  ctx.fillStyle = isVoid ? "rgba(92, 62, 38, 0.72)" : "#6B4226";
  ctx.strokeStyle = isVoid ? "#FFE498" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.85);
  ctx.beginPath();
  ctx.roundRect(px - 28 * s, floorY - 216 * s, 56 * s, 102 * s, 6 * s);
  ctx.fill();
  ctx.stroke();

  // Tall easel legs grounding the frame cleanly to the floor
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 168, 0.85)" : "#4E2E18";
  ctx.lineWidth = Math.max(2.4, 3.6 * s);
  ctx.beginPath();
  ctx.moveTo(px - 20 * s, floorY - 114 * s);
  ctx.lineTo(px - 26 * s, floorY);
  ctx.moveTo(px + 20 * s, floorY - 114 * s);
  ctx.lineTo(px + 26 * s, floorY);
  ctx.moveTo(px - 23 * s, floorY - 56 * s);
  ctx.lineTo(px + 23 * s, floorY - 56 * s);
  ctx.stroke();

  // Geometric diamond lattice filigree illuminated progressively
  ctx.strokeStyle = `rgba(255, 236, 172, ${(0.38 + shine * 0.56).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  for (let row = 0; row < 3; row++) {
    const cy = floorY - 192 * s + row * 26 * s;
    ctx.beginPath();
    ctx.moveTo(px, cy - 11 * s);
    ctx.lineTo(px + 15 * s, cy);
    ctx.lineTo(px, cy + 11 * s);
    ctx.lineTo(px - 15 * s, cy);
    ctx.closePath();
    ctx.stroke();
  }

  // Brass carpenter chisel held in front hand reaching the cedar screen
  ctx.strokeStyle = "#F5C76B";
  ctx.lineWidth = Math.max(1.8, 2.5 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sk.frontHand.x - f * 8 * s, sk.frontHand.y + 4 * s);
  ctx.lineTo(sk.frontHand.x + f * 16 * s, sk.frontHand.y - 6 * s);
  ctx.stroke();
  ctx.restore();
}

/**
 * Pass 17 prop: Stitched leather sabil water-skin hung on cedar courtyard tripod
 * (`hang_courtyard_water_skin`).
 */
function drawLeatherCourtyardSabilSkinProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const hang01 = smootherstep(clamp01((prog - 0.24) / 0.46));
  const tx = sk.pelvis.x + f * 66 * s;
  const floorY = sk.floorY;

  ctx.save();
  // Tall three-legged cedar courtyard sabil tripod aligned with hoisted hands
  ctx.strokeStyle = isVoid ? "rgba(255, 228, 162, 0.86)" : "#7C4D2A";
  ctx.lineWidth = Math.max(2.6, 3.8 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tx - 38 * s, floorY);
  ctx.lineTo(tx, floorY - 216 * s);
  ctx.lineTo(tx + 38 * s, floorY);
  ctx.moveTo(tx, floorY - 216 * s);
  ctx.lineTo(tx - 6 * s, floorY - 2 * s);
  ctx.stroke();

  // Leather sabil skin smoothly hoisted from hands onto tall tripod hook
  const sway = Math.sin(tSec * 2.1) * 3.5 * hang01 * s;
  const sx = lerp((sk.frontHand.x + sk.backHand.x) * 0.5 + f * 8 * s, tx + sway, hang01);
  const sy = lerp((sk.frontHand.y + sk.backHand.y) * 0.5, floorY - 166 * s, hang01);

  if (hang01 > 0.08) {
    const glowR = (32 + hang01 * 46) * s;
    const g = ctx.createRadialGradient(sx, sy, 4 * s, sx, sy, glowR);
    g.addColorStop(0, `rgba(186, 238, 255, ${(0.28 * hang01).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.14 * hang01).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = isVoid ? "rgba(156, 98, 52, 0.78)" : "#9A5B32";
  ctx.strokeStyle = isVoid ? "#FFE8A3" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.8);
  ctx.beginPath();
  ctx.ellipse(sx, sy, 19 * s, 28 * s, f * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cooling water-drop shimmer beneath hung sabil
  if (hang01 > 0.35) {
    const dropU = (((tSec * 1.15) % 1) + 1) % 1;
    const dropEnv = Math.sin(dropU * Math.PI);
    const dy = sy + 30 * s + dropU * 96 * s;
    ctx.fillStyle = `rgba(186, 242, 255, ${(0.82 * dropEnv * dropEnv * hang01).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, dy, 3.0 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 17 prop: Long-spout copper olive-oil cruet replenishing hanging sanctuary lamp
 * (`pour_olive_oil_sanctuary_lamp`).
 */
function drawSpoutsCopperOilCruetProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pourEnv = Math.sin(clamp01((prog - 0.22) / 0.50) * Math.PI);
  const glow01 = smootherstep(clamp01((prog - 0.28) / 0.56));
  const lx = sk.pelvis.x + f * 72 * s;
  const ly = sk.pelvis.y - 42 * s;

  ctx.save();
  // Hanging sanctuary glass qandil vessel & growing warm flame glow
  const r = (34 + glow01 * 56 + Math.sin(tSec * 3.4) * 3) * s;
  const rg = ctx.createRadialGradient(lx, ly, 4 * s, lx, ly, r);
  rg.addColorStop(0, `rgba(255, 250, 214, ${(0.28 + glow01 * 0.52).toFixed(3)})`);
  rg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.14 + glow01 * 0.24).toFixed(3)})`);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(lx, ly, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isVoid ? "#FFE498" : "#C6902E";
  ctx.lineWidth = Math.max(1.5, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(lx, ly - 95 * s);
  ctx.lineTo(lx, ly - 16 * s);
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(245, 206, 118, 0.72)" : "#EAB348";
  ctx.strokeStyle = isVoid ? "#FFF7D6" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.8);
  ctx.beginPath();
  ctx.arc(lx, ly, 16 * s, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Copper oil cruet held in front hand
  const cx = sk.frontHand.x + f * 6 * s;
  const cy = sk.frontHand.y - 4 * s;
  ctx.fillStyle = isVoid ? "rgba(214, 134, 68, 0.82)" : "#C6723B";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 12 * s, 15 * s, f * (0.2 + pourEnv * 0.55), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden olive-oil pouring arc into the lamp bowl
  if (pourEnv > 0.08) {
    ctx.strokeStyle = `rgba(255, 232, 138, ${(0.86 * pourEnv).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.0, 3.0 * s);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx + f * 12 * s, cy - 2 * s);
    ctx.quadraticCurveTo((cx + lx) * 0.5 + f * 6 * s, cy + 4 * s, lx, ly - 4 * s);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Pass 17 prop: Aligned row of stepped limestone garden lanterns igniting in golden sequence
 * (`arrange_courtyard_stone_lanterns`).
 */
function drawSteppedLimestoneLanternRowProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const floorY = sk.floorY;

  ctx.save();
  for (let i = 0; i < 3; i++) {
    const lx = sk.pelvis.x + f * (46 + i * 32) * s;
    const h = (26 + i * 6) * s;
    const lit = smootherstep(clamp01((prog - (0.14 + i * 0.18)) / 0.28));
    if (lit > 0.05) {
      const r = (20 + lit * 28 + Math.sin(tSec * 2.8 + i) * 2) * s;
      const g = ctx.createRadialGradient(lx, floorY - h, 2 * s, lx, floorY - h, r);
      g.addColorStop(0, `rgba(255, 250, 214, ${(0.52 * lit).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.22 * lit).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, floorY - h, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isVoid ? "rgba(186, 178, 160, 0.72)" : "#D2C9B4";
    ctx.strokeStyle = isVoid ? "#FFE498" : INK_COLOR;
    ctx.lineWidth = Math.max(1.2, ow * 0.75);
    ctx.beginPath();
    ctx.roundRect(lx - 10 * s, floorY - h, 20 * s, h, 3 * s);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = lit > 0.2 ? "#FFF7CC" : "#64748B";
    ctx.beginPath();
    ctx.arc(lx, floorY - h + 8 * s, 4.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 17 prop: Carved walnut lectern with smoothly unfurling illuminated Kufic scroll
 * (`unroll_kufic_scroll_lectern`).
 */
function drawCarvedWalnutScrollDeskProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const unfurl = smootherstep(clamp01((prog - 0.16) / 0.56));
  const dx = sk.pelvis.x + f * 64 * s;
  const floorY = sk.floorY;
  const deskY = floorY - 158 * s;

  ctx.save();
  // Soft warm illumination rising from open Kufic scroll right beneath actor hands
  if (unfurl > 0.05) {
    const r = (40 + unfurl * 58 + Math.sin(tSec * 2.1) * 3) * s;
    const g = ctx.createRadialGradient(dx, deskY - 10 * s, 4 * s, dx, deskY - 10 * s, r);
    g.addColorStop(0, `rgba(255, 250, 218, ${(0.34 + unfurl * 0.36).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.16 * unfurl).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(dx, deskY - 10 * s, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tall carved walnut standing lectern grounded cleanly on the floor
  ctx.strokeStyle = isVoid ? "rgba(255, 224, 152, 0.84)" : "#5C3A21";
  ctx.lineWidth = Math.max(2.8, 4.4 * s);
  ctx.beginPath();
  ctx.moveTo(dx, deskY + 8 * s);
  ctx.lineTo(dx, floorY - 4 * s);
  ctx.moveTo(dx - 26 * s, floorY);
  ctx.lineTo(dx + 26 * s, floorY);
  ctx.stroke();

  // Unfurling parchment scroll between twin brass rollers
  const halfW = (16 + unfurl * 26) * s;
  ctx.fillStyle = isVoid ? "rgba(255, 248, 224, 0.90)" : "#FAF2DC";
  ctx.strokeStyle = isVoid ? "#FFE498" : "#C6902E";
  ctx.lineWidth = Math.max(1.3, ow * 0.78);
  ctx.beginPath();
  ctx.roundRect(dx - halfW, deskY - 18 * s, halfW * 2, 26 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Decorative Kufic golden line strokes across unfurled parchment
  ctx.strokeStyle = `rgba(198, 144, 46, ${(0.40 + unfurl * 0.50).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.2, 1.8 * s);
  for (let row = 0; row < 2; row++) {
    const ry = deskY - 9 * s + row * 9 * s;
    ctx.beginPath();
    ctx.moveTo(dx - halfW + 7 * s, ry);
    ctx.lineTo(dx + halfW - 7 * s, ry);
    ctx.stroke();
  }

  // Twin brass roller end-caps
  ctx.fillStyle = "#D49B35";
  for (const sx of [dx - halfW, dx + halfW]) {
    ctx.beginPath();
    ctx.roundRect(sx - 3.5 * s, deskY - 21 * s, 7 * s, 32 * s, 3 * s);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 17 prop: Woven palm-frond shade canopy raised smoothly over a sunlit courtyard bench
 * (`shade_traveler_palm_canopy`).
 */
function drawWovenPalmShadeFrameProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const raise01 = smootherstep(clamp01((prog - 0.12) / 0.52));
  const cx = sk.pelvis.x + f * 58 * s;
  const floorY = sk.floorY;
  const canopyY = lerp(floorY - 122 * s, floorY - 166 * s, raise01) + Math.sin(tSec * 1.9) * 2 * s;

  ctx.save();
  // Vertical wooden courtyard poles
  ctx.strokeStyle = isVoid ? "rgba(255, 224, 152, 0.84)" : "#784C28";
  ctx.lineWidth = Math.max(2.4, 3.6 * s);
  ctx.beginPath();
  ctx.moveTo(cx - 32 * s, floorY);
  ctx.lineTo(cx - 32 * s, canopyY);
  ctx.moveTo(cx + 34 * s, floorY);
  ctx.lineTo(cx + 34 * s, canopyY + 8 * s);
  ctx.stroke();

  // Woven palm-frond shade canopy overhead
  ctx.fillStyle = isVoid ? "rgba(52, 168, 122, 0.72)" : "#3F7D58";
  ctx.strokeStyle = isVoid ? "#FFE498" : INK_COLOR;
  ctx.lineWidth = Math.max(1.4, ow * 0.8);
  ctx.beginPath();
  ctx.moveTo(cx - 42 * s, canopyY - 4 * s);
  ctx.quadraticCurveTo(cx, canopyY - 18 * s, cx + 44 * s, canopyY + 6 * s);
  ctx.lineTo(cx + 38 * s, canopyY + 18 * s);
  ctx.quadraticCurveTo(cx, canopyY - 2 * s, cx - 38 * s, canopyY + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cool golden dappled shade glow beneath canopy
  if (raise01 > 0.12) {
    const shadeGrad = ctx.createRadialGradient(cx, floorY - 6 * s, 6 * s, cx, floorY - 6 * s, 54 * s);
    shadeGrad.addColorStop(0, `rgba(255, 244, 198, ${(0.22 * raise01).toFixed(3)})`);
    shadeGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = shadeGrad;
    ctx.beginPath();
    ctx.ellipse(cx, floorY - 4 * s, 52 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 18 Prop 1: Tall sculpted brass mihrab candelabra with warm flame halo & polish sparkle (`polish_brass_mihrab_candelabra`).
 */
function drawBrassMihrabCandelabraProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const shine01 = smootherstep(clamp01((prog - 0.20) / 0.65));

  const cx = sk.pelvis.x + f * 72 * s;
  const baseY = sk.floorY;
  const topY = baseY - 208 * s;

  ctx.save();
  // Warm golden sanctuary flame glow expanding as candelabra is polished
  const glowR = (38 + shine01 * 52) * s;
  const g = ctx.createRadialGradient(cx, topY - 14 * s, 2 * s, cx, topY - 14 * s, glowR);
  g.addColorStop(0, `rgba(255, 250, 218, ${(0.34 + shine01 * 0.44).toFixed(3)})`);
  g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.16 + shine01 * 0.22).toFixed(3)})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, topY - 14 * s, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Tiered brass base & fluted column
  ctx.fillStyle = isVoid ? "rgba(245, 206, 118, 0.56)" : "#D9A441";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 212, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.80);
  ctx.beginPath();
  ctx.moveTo(cx - 22 * s, baseY);
  ctx.lineTo(cx - 12 * s, baseY - 22 * s);
  ctx.lineTo(cx + 12 * s, baseY - 22 * s);
  ctx.lineTo(cx + 22 * s, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(cx - 5.5 * s, topY + 10 * s, 11 * s, 178 * s, 4 * s);
  ctx.fill();
  ctx.stroke();

  // Sculpted upper chalice bowl & tall ivory candle
  ctx.beginPath();
  ctx.ellipse(cx, topY + 10 * s, 18 * s, 6 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isVoid ? "rgba(255, 250, 232, 0.85)" : "#FFF6DD";
  ctx.beginPath();
  ctx.roundRect(cx - 6 * s, topY - 16 * s, 12 * s, 26 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // C∞ warm candle flame
  const sway = Math.sin(tSec * 4.2) * 2.2 * s;
  ctx.fillStyle = "#FFE58F";
  ctx.beginPath();
  ctx.moveTo(cx, topY - 16 * s);
  ctx.quadraticCurveTo(cx - 6 * s, topY - 24 * s, cx + sway, topY - 34 * s);
  ctx.quadraticCurveTo(cx + 6 * s, topY - 24 * s, cx, topY - 16 * s);
  ctx.closePath();
  ctx.fill();

  // Polishing cloth gleam sparkle at frontHand
  const spark = Math.sin(clamp01((prog - 0.16) / 0.56) * Math.PI);
  if (spark > 0.04) {
    ctx.strokeStyle = `rgba(255, 252, 224, ${(spark * 0.88).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    const sx = sk.frontHand.x + f * 4 * s;
    const sy = sk.frontHand.y;
    const sr = (5 + spark * 7) * s;
    ctx.beginPath();
    ctx.moveTo(sx - sr, sy);
    ctx.lineTo(sx + sr, sy);
    ctx.moveTo(sx, sy - sr);
    ctx.lineTo(sx, sy + sr);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Pass 18 Prop 2: Long cedar-handle palm courtyard broom with golden dust sparkles (`sweep_marble_masjid_colonnade`).
 */
function drawPalmCourtyardBroomLongProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);

  const hTop = sk.backHand;
  const hBot = sk.frontHand;
  const dx = hBot.x - hTop.x;
  const dy = hBot.y - hTop.y;
  const len = Math.max(12 * s, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const startX = hTop.x - ux * 28 * s;
  const startY = hTop.y - uy * 28 * s;
  const neckY = sk.floorY - 42 * s;
  const tToNeck = uy > 0.05 ? Math.max(24 * s, (neckY - hBot.y) / uy) : 84 * s;
  const brushX = hBot.x + ux * Math.min(135 * s, tToNeck);
  const brushY = neckY;

  ctx.save();
  ctx.lineCap = "round";
  ctx.strokeStyle = isVoid ? "rgba(255, 240, 200, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(3.6, 6.2 * s);
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(brushX, brushY);
  ctx.stroke();

  if (!isVoid) {
    ctx.strokeStyle = "#8C5A30";
    ctx.lineWidth = Math.max(2.0, 3.6 * s);
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(brushX, brushY);
    ctx.stroke();
  }

  // Sculpted brass binding collar & refined woven palm bristle fan sweeping floor
  ctx.fillStyle = isVoid ? "rgba(245, 212, 134, 0.56)" : "#D8B26E";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 214, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.2, ow * 0.78);
  ctx.beginPath();
  ctx.moveTo(brushX - 6 * s, brushY);
  ctx.lineTo(brushX + 6 * s, brushY);
  ctx.lineTo(brushX + 19 * s, sk.floorY);
  ctx.lineTo(brushX - 17 * s, sk.floorY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#D9A441";
  ctx.lineWidth = Math.max(1.6, 2.4 * s);
  ctx.beginPath();
  ctx.moveTo(brushX - 8 * s, brushY + 7 * s);
  ctx.lineTo(brushX + 8 * s, brushY + 7 * s);
  ctx.stroke();

  // C∞ sparkling clean marble dust motes lifted ahead of bristles
  const dustEnv = Math.sin(clamp01((prog - 0.14) / 0.62) * Math.PI);
  for (let i = 0; i < 4; i++) {
    const u = (((tSec * 0.95 + i * 0.25) % 1) + 1) % 1;
    const sU = Math.sin(u * Math.PI);
    const px = brushX + f * (14 + u * 34) * s;
    const py = sk.floorY - (4 + u * 26) * s;
    ctx.fillStyle = `rgba(255, 246, 206, ${(sU * sU * (0.28 + 0.54 * dustEnv)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, (1.8 + sU * 1.4) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 18 Prop 3: Ornate hammered brass hospitality tray with dates & warm saffron glow (`offer_saffron_dates_tray`).
 */
function drawBrassDatesHospitalityTrayProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const offer01 = smootherstep(clamp01((prog - 0.22) / 0.56));

  const tx = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 12 * s;
  const ty = Math.min(sk.frontHand.y, sk.backHand.y) - 4 * s;

  ctx.save();
  // Warm hospitality barakah halo above tray
  const gR = (30 + offer01 * 34) * s;
  const g = ctx.createRadialGradient(tx, ty - 10 * s, 2 * s, tx, ty - 10 * s, gR);
  g.addColorStop(0, `rgba(255, 246, 204, ${(0.24 + offer01 * 0.42).toFixed(3)})`);
  g.addColorStop(0.6, `rgba(245, 184, 72, ${(0.12 + offer01 * 0.18).toFixed(3)})`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(tx, ty - 10 * s, gR, 0, Math.PI * 2);
  ctx.fill();

  // Hammered brass tray ellipse
  ctx.fillStyle = isVoid ? "rgba(245, 206, 118, 0.62)" : "#E2AF47";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 212, 0.92)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.80);
  ctx.beginPath();
  ctx.ellipse(tx, ty + 2 * s, 28 * s, 7.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Small ceramic bowl & Medjool dates pyramid
  ctx.fillStyle = isVoid ? "rgba(180, 120, 68, 0.68)" : "#7C3F21";
  const dates: [number, number][] = [
    [-11, -3],
    [-4, -4],
    [4, -4],
    [11, -3],
    [-5, -9],
    [4, -9],
    [0, -14],
  ];
  for (const [dx, dy] of dates) {
    ctx.beginPath();
    ctx.ellipse(tx + dx * s, ty + dy * s, 4.6 * s, 3.0 * s, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Rising saffron aroma wisps (C∞ sin² wrap)
  for (let i = 0; i < 3; i++) {
    const u = (((tSec * 0.72 + i * 0.333) % 1) + 1) % 1;
    const sU = Math.sin(u * Math.PI);
    const wx = tx + (i - 1) * 9 * s + Math.sin(tSec * 2.2 + i) * 4 * s;
    const wy = ty - (16 + u * 28) * s;
    ctx.fillStyle = `rgba(255, 248, 216, ${(sU * sU * 0.58).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(wx, wy, (2.2 + u * 1.4) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Pass 18 Prop 4: Carved limestone & brass Qibla pedestal sundial with aligning meridian beam (`align_brass_qibla_sundial`).
 */
function drawStoneBrassQiblaDialProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const align01 = smootherstep(clamp01((prog - 0.34) / 0.52));

  const dx = sk.pelvis.x + f * 72 * s;
  const baseY = sk.floorY;
  const topY = baseY - 122 * s;

  ctx.save();
  // Carved limestone pedestal reaching actor hand calibration height
  ctx.fillStyle = isVoid ? "rgba(218, 214, 200, 0.42)" : "#D4CBB8";
  ctx.strokeStyle = isVoid ? "rgba(255, 246, 214, 0.88)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.80);
  ctx.beginPath();
  ctx.roundRect(dx - 18 * s, topY + 6 * s, 36 * s, 116 * s, 5 * s);
  ctx.fill();
  ctx.stroke();

  // Brass circular dial plate & gnomon triangle
  ctx.fillStyle = isVoid ? "rgba(245, 204, 110, 0.62)" : "#D9A441";
  ctx.beginPath();
  ctx.ellipse(dx, topY + 6 * s, 26 * s, 9 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(dx - 8 * s, topY + 6 * s);
  ctx.lineTo(dx + f * 10 * s, topY - 14 * s);
  ctx.lineTo(dx + 8 * s, topY + 6 * s);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden Qibla meridian alignment ray rising smoothly as dial locks
  if (align01 > 0.02) {
    const pulse = 0.78 + 0.22 * Math.sin(tSec * 2.8);
    const rg = ctx.createLinearGradient(dx, topY + 4 * s, dx + f * 48 * s, topY - 96 * s);
    rg.addColorStop(0, `rgba(255, 248, 208, ${(align01 * pulse * 0.72).toFixed(3)})`);
    rg.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.strokeStyle = rg;
    ctx.lineWidth = Math.max(2.4, 5.2 * s);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(dx, topY + 4 * s);
    ctx.lineTo(dx + f * 48 * s, topY - 96 * s);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Pass 18 Prop 5: Emerald velvet masjid archway curtain parting to golden dawn (`fold_velvet_masjid_curtain`).
 */
function drawEmeraldSanctuaryCurtainProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const part01 = smootherstep(clamp01((prog - 0.18) / 0.58));

  const anchorX = sk.pelvis.x + f * 78 * s;
  const topY = sk.floorY - 318 * s;
  const botY = sk.floorY - 10 * s;
  const pullX = lerp(anchorX, sk.frontHand.x + f * 8 * s, part01 * 0.80);
  const sway = Math.sin(tSec * 1.9) * 3.5 * s;

  ctx.save();
  // Warm golden dawn glow revealed behind parted drape
  if (part01 > 0.02) {
    const gR = (44 + part01 * 68) * s;
    const g = ctx.createRadialGradient(anchorX + f * 10 * s, topY + 140 * s, 4 * s, anchorX + f * 10 * s, topY + 140 * s, gR);
    g.addColorStop(0, `rgba(255, 248, 214, ${(part01 * 0.52).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(245, 199, 107, ${(part01 * 0.22).toFixed(3)})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(anchorX + f * 10 * s, topY + 140 * s, gR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass top curtain rod & finial
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 162, 0.90)" : "#D9A441";
  ctx.lineWidth = Math.max(2.0, 3.8 * s);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(anchorX - f * 26 * s, topY);
  ctx.lineTo(anchorX + f * 34 * s, topY);
  ctx.stroke();

  // Sculpted velvet drape silhouette with golden braided border
  ctx.fillStyle = isVoid ? "rgba(52, 211, 153, 0.34)" : "#135D4B";
  ctx.strokeStyle = isVoid ? "rgba(255, 242, 196, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.80);
  ctx.beginPath();
  ctx.moveTo(anchorX - f * 18 * s, topY);
  ctx.lineTo(anchorX + f * 26 * s, topY);
  ctx.quadraticCurveTo(anchorX + f * 24 * s + sway, (topY + botY) * 0.5, anchorX + f * 22 * s, botY);
  ctx.lineTo(lerp(anchorX - f * 18 * s, anchorX + f * 6 * s, part01), botY);
  ctx.quadraticCurveTo(pullX - f * 6 * s, (topY + botY) * 0.45, anchorX - f * 18 * s, topY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden tassel cord accent at hand grip height
  ctx.strokeStyle = "#F5C76B";
  ctx.lineWidth = Math.max(1.6, 2.6 * s);
  ctx.beginPath();
  ctx.moveTo(pullX - f * 4 * s, (topY + botY) * 0.45);
  ctx.lineTo(anchorX + f * 24 * s, (topY + botY) * 0.45);
  ctx.stroke();
  ctx.restore();
}

/**
 * Pass 18 Prop 6: Sculpted terracotta water amphora pouring shimmering crystal stream (`carry_clay_water_amphora`).
 */
function drawTerracottaCharityAmphoraProp(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  style: Sabr2DRenderStyle,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const isVoid = style === "void_glow";
  const prog = clamp01(sk.mushafTurn01);
  const pour01 = Math.sin(clamp01((prog - 0.24) / 0.54) * Math.PI);

  const ax = (sk.frontHand.x + sk.backHand.x) * 0.5 + f * 8 * s;
  const ay = (sk.frontHand.y + sk.backHand.y) * 0.5 - 6 * s;
  const tiltRad = f * (0.12 + pour01 * 0.52);

  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(tiltRad);

  // Terracotta amphora body & flared neck
  ctx.fillStyle = isVoid ? "rgba(224, 152, 98, 0.54)" : "#C66B3D";
  ctx.strokeStyle = isVoid ? "rgba(255, 244, 214, 0.90)" : INK_COLOR;
  ctx.lineWidth = Math.max(1.3, ow * 0.80);
  ctx.beginPath();
  ctx.ellipse(0, 6 * s, 14 * s, 21 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(-6 * s, -22 * s, 12 * s, 12 * s, 3 * s);
  ctx.fill();
  ctx.stroke();

  // Golden clay bands
  ctx.strokeStyle = isVoid ? "rgba(255, 232, 162, 0.86)" : "#F2C45A";
  ctx.lineWidth = Math.max(1.4, 2.2 * s);
  ctx.beginPath();
  ctx.moveTo(-12 * s, 4 * s);
  ctx.lineTo(12 * s, 4 * s);
  ctx.stroke();
  ctx.restore();

  // Crystalline water arc & ground droplets while pouring
  if (pour01 > 0.04) {
    ctx.save();
    const spoutX = ax + Math.sin(tiltRad) * 22 * s;
    const spoutY = ay - Math.cos(tiltRad) * 22 * s;
    const landX = spoutX + f * (26 + pour01 * 18) * s;
    const landY = sk.floorY - 3 * s;

    ctx.strokeStyle = `rgba(186, 244, 255, ${(pour01 * 0.86).toFixed(3)})`;
    ctx.lineWidth = Math.max(2.0, 3.6 * s);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spoutX, spoutY);
    ctx.quadraticCurveTo(spoutX + f * 18 * s, (spoutY + landY) * 0.45, landX, landY);
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const u = (((tSec * 1.15 + i * 0.333) % 1) + 1) % 1;
      const sU = Math.sin(u * Math.PI);
      ctx.strokeStyle = `rgba(218, 252, 255, ${(sU * sU * pour01 * 0.72).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, 2.0 * s);
      ctx.beginPath();
      ctx.ellipse(landX, landY, (6 + u * 22) * s, (2 + u * 5.5) * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ============================================================================
// FLOWING CEL-SHADED ISLAMIC THOBE & DRAPED SLEEVE GARMENT SYSTEM
// ============================================================================

function traceFlowingThobeSubpath(
  ctx: any,
  sk: WorldSkeleton,
  action: Sabr2DActionId,
  tSec: number,
  openNewPath = false,
): {
  cBack: Vec2;
  cFront: Vec2;
  mBack: Vec2;
  mFront: Vec2;
  hemBack: Vec2;
  hemFront: Vec2;
} {
  const s = sk.scale;
  const f = sk.facing;

  const svX = sk.pelvis.x - sk.shoulder.x;
  const svY = sk.pelvis.y - sk.shoulder.y;
  const svLen = Math.hypot(svX, svY) || 1;
  const suX = svX / svLen;
  const suY = svY / svLen;

  // Orthogonal frame invariant to facing & spine bow (standing, ruku, sujood, sitting)
  const frontN: Vec2 = { x: suY * f, y: -suX * f };
  const backN: Vec2 = { x: -suY * f, y: suX * f };

  const cBack: Vec2 = {
    x: sk.shoulder.x + backN.x * sk.torsoShoulderR * 1.14,
    y: sk.shoulder.y + backN.y * sk.torsoShoulderR * 1.14,
  };
  const cFront: Vec2 = {
    x: sk.shoulder.x + frontN.x * sk.torsoShoulderR * 1.10,
    y: sk.shoulder.y + frontN.y * sk.torsoShoulderR * 1.10,
  };
  const mBack: Vec2 = {
    x: sk.chest.x + backN.x * sk.torsoChestR * 1.32,
    y: sk.chest.y + backN.y * sk.torsoChestR * 1.32,
  };
  const mFront: Vec2 = {
    x: sk.chest.x + frontN.x * sk.torsoChestR * 1.20,
    y: sk.chest.y + frontN.y * sk.torsoChestR * 1.20,
  };

  const shin1: Vec2 = {
    x: lerp(sk.backKnee.x, sk.backAnkle.x, 0.74),
    y: lerp(sk.backKnee.y, sk.backAnkle.y, 0.74),
  };
  const shin2: Vec2 = {
    x: lerp(sk.frontKnee.x, sk.frontAnkle.x, 0.74),
    y: lerp(sk.frontKnee.y, sk.frontAnkle.y, 0.74),
  };
  const rearShin = shin1.x * f <= shin2.x * f ? shin1 : shin2;
  const leadShin = shin1.x * f <= shin2.x * f ? shin2 : shin1;
  const rearKnee = sk.backKnee.x * f <= sk.frontKnee.x * f ? sk.backKnee : sk.frontKnee;
  const leadKnee = sk.backKnee.x * f <= sk.frontKnee.x * f ? sk.frontKnee : sk.backKnee;
  const rearAnkle = sk.backAnkle.x * f <= sk.frontAnkle.x * f ? sk.backAnkle : sk.frontAnkle;

  const windMag = Math.max(0, sk.windGust);
  const strideSin = Math.sin(sk.stridePhase - 0.55);
  // C∞ smooth double-frequency stride amplitude (eliminates Math.abs(Math.sin) V-cusp cloth jerk!)
  const strideAmp = strideSin * strideSin;
  const clothSway =
    (7 + windMag * 15 + strideAmp * 7.5 + Math.sin(tSec * 2.8 + sk.pelvis.x * 0.01) * 4.2) * s;
  const hemWave1 = Math.sin(tSec * 3.4 + sk.stridePhase - 0.55) * 3.4 * s;
  const hemWave2 = Math.cos(tSec * 3.0 - sk.stridePhase * 0.7) * 3.0 * s;

  if (openNewPath) {
    ctx.beginPath();
  }

  let hemBack: Vec2;
  let hemFront: Vec2;

  if (action === "sit_bench_wait") {
    const seatRestBack: Vec2 = {
      x: sk.pelvis.x - f * sk.torsoPelvisR * 1.28,
      y: sk.pelvis.y + sk.legHipR * 0.58,
    };
    const underKnee: Vec2 = {
      x: rearShin.x - f * (13 * s),
      y: leadKnee.y + sk.legKneeR * 1.15,
    };
    const lapKneeTop: Vec2 = {
      x: leadKnee.x + f * (sk.legKneeR * 1.48),
      y: Math.min(sk.pelvis.y, leadKnee.y) - sk.legKneeR * 0.85,
    };
    hemBack = {
      x: rearShin.x - f * (sk.legAnkleR * 1.7 + 7 * s + clothSway * 0.25),
      y: Math.min(sk.floorY - 16 * s, rearShin.y),
    };
    hemFront = {
      x: leadShin.x + f * (sk.legAnkleR * 1.85 + 8 * s),
      y: Math.min(sk.floorY - 16 * s, leadShin.y),
    };
    const hemMid: Vec2 = {
      x: (hemBack.x + hemFront.x) * 0.5,
      y: (hemBack.y + hemFront.y) * 0.5 + 3.5 * s + hemWave1 * 0.5,
    };

    ctx.moveTo(cBack.x, cBack.y);
    ctx.quadraticCurveTo(mBack.x, mBack.y, seatRestBack.x, seatRestBack.y);
    ctx.quadraticCurveTo(
      lerp(seatRestBack.x, underKnee.x, 0.55),
      seatRestBack.y + 8 * s,
      underKnee.x,
      underKnee.y,
    );
    ctx.lineTo(hemBack.x, hemBack.y);
    ctx.quadraticCurveTo(
      lerp(hemBack.x, hemMid.x, 0.5),
      hemBack.y + 4 * s + hemWave1,
      hemMid.x,
      hemMid.y,
    );
    ctx.quadraticCurveTo(
      lerp(hemMid.x, hemFront.x, 0.5),
      hemFront.y + 4 * s + hemWave2,
      hemFront.x,
      hemFront.y,
    );
    ctx.quadraticCurveTo(
      hemFront.x + f * 3 * s,
      lerp(hemFront.y, lapKneeTop.y, 0.52),
      lapKneeTop.x,
      lapKneeTop.y,
    );
    ctx.quadraticCurveTo(
      lerp(lapKneeTop.x, mFront.x, 0.55),
      Math.min(lapKneeTop.y, mFront.y + 18 * s),
      mFront.x,
      mFront.y,
    );
    ctx.quadraticCurveTo(lerp(mFront.x, cFront.x, 0.5), lerp(mFront.y, cFront.y, 0.5), cFront.x, cFront.y);
    ctx.quadraticCurveTo(sk.shoulder.x - suX * 3 * s, sk.shoulder.y - suY * 3 * s, cBack.x, cBack.y);
    ctx.closePath();
  } else {
    // Unified zero-snap continuous Bezier thobe topology morphing smoothly across:
    // Standing (Qiyam / Qawmah / Dua) -> Walking -> 90° Flat-Back Ruku' -> Kneeling Descent -> 7-Bone Sujood -> Seated Jalsah / Mushaf!
    const kneelW = clamp01(Math.max(sk.kneelBlend, action === "read_mushaf" ? 1 : 0));
    const rukuW = clamp01(sk.rukuBlend);

    const rearRefX =
      f > 0 ? Math.min(rearShin.x, sk.pelvis.x - 6 * s) : Math.max(rearShin.x, sk.pelvis.x + 6 * s);
    const leadRefX =
      f > 0 ? Math.max(leadShin.x, sk.pelvis.x + 8 * s) : Math.min(leadShin.x, sk.pelvis.x - 8 * s);

    const standHemBack: Vec2 = {
      x: rearRefX - f * (18 * s + clothSway * (1 - rukuW * 0.55)),
      y: Math.min(sk.floorY - 17 * s, rearShin.y + 4 * s),
    };
    const standHemFront: Vec2 = {
      x: leadRefX + f * (17 * s + clothSway * 0.2),
      y: Math.min(sk.floorY - 17 * s, leadShin.y + 3 * s),
    };

    const tuckedMid = lerpVec(rearKnee, rearAnkle, 0.54);
    const kneelHemBack: Vec2 = {
      x: tuckedMid.x - f * (10 * s + clothSway * 0.16),
      y: clamp(Math.max(tuckedMid.y, rearKnee.y) + 2 * s, sk.pelvis.y - 4 * s, sk.floorY - 10 * s),
    };
    const kneelHemFront: Vec2 = {
      x: leadKnee.x + f * 5 * s,
      y: clamp(leadKnee.y + 4 * s, sk.pelvis.y - 4 * s, sk.floorY - 9.5 * s),
    };

    hemBack = lerpVec(standHemBack, kneelHemBack, kneelW);
    hemFront = lerpVec(standHemFront, kneelHemFront, kneelW);

    const minFloorClear = lerp(13, 8, kneelW) * s;
    const hemMid: Vec2 = {
      x: (hemBack.x + hemFront.x) * 0.5,
      y: Math.min(
        sk.floorY - minFloorClear,
        (hemBack.y + hemFront.y) * 0.5 + lerp(5, 3, kneelW) * s + hemWave1 * lerp(0.5, 0.18, kneelW),
      ),
    };

    const standHipBack: Vec2 = {
      x: sk.pelvis.x + backN.x * sk.torsoPelvisR * 1.44 - f * (clothSway * 0.42 + rukuW * 10 * s),
      y: sk.pelvis.y + backN.y * sk.torsoPelvisR * 1.44,
    };
    const kneelHipBack: Vec2 = {
      x: sk.pelvis.x + backN.x * sk.torsoPelvisR * 1.46 - f * 9 * s,
      y: Math.min(sk.floorY - 13 * s, sk.pelvis.y + backN.y * sk.torsoPelvisR * 1.46),
    };
    const hipBack = lerpVec(standHipBack, kneelHipBack, kneelW);

    const frontKneeCtrl = lerpVec(
      { x: leadKnee.x + f * 17 * s, y: leadKnee.y },
      { x: leadKnee.x + f * 22 * s, y: Math.min(sk.floorY - 16 * s, leadKnee.y - 12 * s) },
      kneelW,
    );

    const standWaist: Vec2 = {
      x: sk.pelvis.x + frontN.x * sk.torsoPelvisR * 1.26,
      y: sk.pelvis.y + frontN.y * sk.torsoPelvisR * 1.26,
    };
    const rukuWaist: Vec2 = {
      x: leadKnee.x + f * 12 * s,
      y: sk.pelvis.y + 13 * s,
    };
    const kneelWaist: Vec2 = {
      x: lerp(sk.pelvis.x, sk.chest.x, 0.42) + frontN.x * 11 * s + f * 6 * s,
      y: Math.min(sk.floorY - 13 * s, lerp(sk.pelvis.y, sk.chest.y, 0.42) + frontN.y * 11 * s),
    };
    const waistInseam = lerpVec(lerpVec(standWaist, rukuWaist, rukuW), kneelWaist, kneelW);

    ctx.moveTo(cBack.x, cBack.y);
    ctx.quadraticCurveTo(mBack.x, mBack.y, hipBack.x, hipBack.y);
    ctx.quadraticCurveTo(
      lerp(hipBack.x, hemBack.x, 0.52),
      lerp(hipBack.y, hemBack.y, 0.56),
      hemBack.x,
      hemBack.y,
    );
    ctx.quadraticCurveTo(
      lerp(hemBack.x, hemMid.x, 0.5),
      Math.min(sk.floorY - minFloorClear + 1 * s, hemBack.y + lerp(6, 3, kneelW) * s + hemWave1 * (1 - kneelW * 0.6)),
      hemMid.x,
      hemMid.y,
    );
    ctx.quadraticCurveTo(
      lerp(hemMid.x, hemFront.x, 0.5),
      Math.min(sk.floorY - minFloorClear + 1 * s, hemFront.y + lerp(5, 3, kneelW) * s + hemWave2 * (1 - kneelW * 0.6)),
      hemFront.x,
      hemFront.y,
    );
    ctx.quadraticCurveTo(frontKneeCtrl.x, frontKneeCtrl.y, waistInseam.x, waistInseam.y);
    ctx.quadraticCurveTo(lerp(waistInseam.x, mFront.x, 0.5), lerp(waistInseam.y, mFront.y, 0.5), mFront.x, mFront.y);
    ctx.quadraticCurveTo(lerp(mFront.x, cFront.x, 0.5), lerp(mFront.y, cFront.y, 0.5), cFront.x, cFront.y);
    ctx.quadraticCurveTo(sk.shoulder.x - suX * 3 * s, sk.shoulder.y - suY * 3 * s, cBack.x, cBack.y);
    ctx.closePath();
  }

  return { cBack, cFront, mBack, mFront, hemBack, hemFront };
}

function drawFlowingThobeGarment(
  ctx: any,
  sk: WorldSkeleton,
  opts: Sabr2DActorDrawOptions,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const pal = GARMENT_PALETTES[opts.garmentColor ?? "ivory"] || GARMENT_PALETTES.ivory;

  ctx.save();
  const anchors = traceFlowingThobeSubpath(ctx, sk, opts.action, opts.tSec, true);

  // 1. Primary lit fabric fill with warm directional key-light gradient across front drape
  const thobeGrad = ctx.createLinearGradient(
    anchors.cFront.x + f * 14 * s,
    anchors.cFront.y - 12 * s,
    anchors.hemBack.x - f * 18 * s,
    anchors.hemFront.y + 16 * s,
  );
  thobeGrad.addColorStop(0, pal.rim);
  thobeGrad.addColorStop(0.28, pal.main);
  thobeGrad.addColorStop(0.76, pal.main);
  thobeGrad.addColorStop(1, pal.shadow);
  ctx.fillStyle = thobeGrad;
  ctx.fill();

  // 2. Clipped 3-tone studio-anime cel shading & flowing fabric folds
  ctx.save();
  ctx.clip();

  // Sculpted rear shadow panel along back third of cloak/thobe
  ctx.beginPath();
  ctx.moveTo(anchors.cBack.x - f * 24 * s, anchors.cBack.y - 20 * s);
  ctx.lineTo(lerp(anchors.cBack.x, anchors.cFront.x, 0.45), anchors.cBack.y - 10 * s);
  ctx.quadraticCurveTo(
    lerp(anchors.mBack.x, anchors.mFront.x, 0.43),
    (anchors.mBack.y + anchors.hemBack.y) * 0.5,
    lerp(anchors.hemBack.x, anchors.hemFront.x, 0.43),
    anchors.hemBack.y + 24 * s,
  );
  ctx.lineTo(anchors.hemBack.x - f * 30 * s, anchors.hemBack.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = pal.shadow;
  ctx.fill();

  // Deeper trailing edge core shadow fold (separates back silhouette cinematically)
  ctx.beginPath();
  ctx.moveTo(anchors.cBack.x - f * 24 * s, anchors.cBack.y);
  ctx.lineTo(lerp(anchors.cBack.x, anchors.cFront.x, 0.22), anchors.cBack.y);
  ctx.quadraticCurveTo(
    lerp(anchors.mBack.x, anchors.mFront.x, 0.20),
    (anchors.mBack.y + anchors.hemBack.y) * 0.5,
    lerp(anchors.hemBack.x, anchors.hemFront.x, 0.22),
    anchors.hemBack.y + 24 * s,
  );
  ctx.lineTo(anchors.hemBack.x - f * 30 * s, anchors.hemBack.y + 24 * s);
  ctx.closePath();
  ctx.fillStyle = pal.deepFold;
  ctx.fill();

  // Soft sunlit highlight fold crest down the front-center drapery (shifts subtly with breeze/stride)
  const pleatSway = Math.sin(opts.tSec * 2.2) * 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(lerp(anchors.cBack.x, anchors.cFront.x, 0.72), anchors.cFront.y + 8 * s);
  ctx.quadraticCurveTo(
    lerp(anchors.mBack.x, anchors.mFront.x, 0.74) + pleatSway,
    (anchors.mFront.y + anchors.hemFront.y) * 0.5,
    lerp(anchors.hemBack.x, anchors.hemFront.x, 0.76) + pleatSway * 1.4,
    anchors.hemFront.y - 10 * s,
  );
  ctx.strokeStyle = "rgba(255, 253, 245, 0.42)";
  ctx.lineWidth = 7.5 * s;
  ctx.lineCap = "round";
  ctx.stroke();

  // Subtle warm lantern/ground bounce light kissing the lower thobe skirt
  const hemCenterX = (anchors.hemBack.x + anchors.hemFront.x) * 0.5;
  const hemCenterY = (anchors.hemBack.y + anchors.hemFront.y) * 0.5;
  const bounceGrad = ctx.createRadialGradient(
    hemCenterX + f * 10 * s,
    hemCenterY + 6 * s,
    4 * s,
    hemCenterX,
    hemCenterY,
    68 * s,
  );
  bounceGrad.addColorStop(0, "rgba(255, 224, 152, 0.22)");
  bounceGrad.addColorStop(1, "rgba(255, 224, 152, 0)");
  ctx.fillStyle = bounceGrad;
  ctx.fillRect(hemCenterX - 95 * s, hemCenterY - 82 * s, 190 * s, 110 * s);

  // Warm lantern/dawn key-light rim highlight along front chest-to-hem edge
  ctx.beginPath();
  ctx.moveTo(anchors.cFront.x, anchors.cFront.y);
  ctx.quadraticCurveTo(
    anchors.mFront.x,
    lerp(anchors.mFront.y, anchors.hemFront.y, 0.45),
    anchors.hemFront.x,
    anchors.hemFront.y,
  );
  ctx.strokeStyle = pal.rim;
  ctx.lineWidth = 7.2 * s;
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 226, 148, 0.54)";
  ctx.lineWidth = 3.6 * s;
  ctx.stroke();

  // Tailored mandarin thobe collar band & embroidered golden front placket with subtle knots
  ctx.strokeStyle = pal.trim;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 2.8 * s;
  ctx.beginPath();
  ctx.moveTo(lerp(anchors.cBack.x, anchors.cFront.x, 0.36), anchors.cBack.y + 4 * s);
  ctx.quadraticCurveTo(
    lerp(anchors.cBack.x, anchors.cFront.x, 0.68),
    anchors.cFront.y + 9 * s,
    anchors.cFront.x,
    anchors.cFront.y + 3 * s,
  );
  ctx.stroke();

  const placketTopX = lerp(anchors.cBack.x, anchors.cFront.x, 0.80);
  const placketTopY = anchors.cFront.y + 4 * s;
  const placketBotX = lerp(anchors.mBack.x, anchors.mFront.x, 0.80);
  const placketBotY = anchors.mFront.y + 20 * s;
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(placketTopX, placketTopY);
  ctx.lineTo(placketBotX, placketBotY);
  ctx.stroke();

  ctx.fillStyle = pal.trim;
  for (const knotT of [0.34, 0.68]) {
    ctx.beginPath();
    ctx.arc(lerp(placketTopX, placketBotX, knotT), lerp(placketTopY, placketBotY, knotT), 1.8 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Two delicate vertical fabric drape pleat lines with soft inner shade
  ctx.strokeStyle = pal.deepFold;
  ctx.lineWidth = Math.max(1.4, 2.0 * s);
  for (const u of [0.38, 0.62]) {
    const sx = lerp(anchors.mBack.x, anchors.mFront.x, u);
    const sy = lerp(anchors.mBack.y, anchors.mFront.y, u) + 12 * s;
    const ex = lerp(anchors.hemBack.x, anchors.hemFront.x, u) + pleatSway * 0.6;
    const ey = lerp(anchors.hemBack.y, anchors.hemFront.y, u) - 6 * s;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo((sx + ex) * 0.5 - f * 4 * s, (sy + ey) * 0.52, ex, ey);
    ctx.stroke();
  }

  // Refined double-line woven golden hem trim band just above bottom edge
  ctx.strokeStyle = pal.trim;
  ctx.globalAlpha = 0.68;
  ctx.lineWidth = 2.8 * s;
  ctx.beginPath();
  ctx.moveTo(anchors.hemBack.x - f * 6 * s, anchors.hemBack.y - 7.5 * s);
  ctx.quadraticCurveTo(
    (anchors.hemBack.x + anchors.hemFront.x) * 0.5,
    (anchors.hemBack.y + anchors.hemFront.y) * 0.5 - 2.5 * s,
    anchors.hemFront.x + f * 6 * s,
    anchors.hemFront.y - 7.5 * s,
  );
  ctx.stroke();

  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 1.3 * s;
  ctx.beginPath();
  ctx.moveTo(anchors.hemBack.x - f * 6 * s, anchors.hemBack.y - 12.5 * s);
  ctx.quadraticCurveTo(
    (anchors.hemBack.x + anchors.hemFront.x) * 0.5,
    (anchors.hemBack.y + anchors.hemFront.y) * 0.5 - 7.5 * s,
    anchors.hemFront.x + f * 6 * s,
    anchors.hemFront.y - 12.5 * s,
  );
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.restore();

  // 3. Crisp graphic-novel outer ink contour
  traceFlowingThobeSubpath(ctx, sk, opts.action, opts.tSec, true);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

function drawDrapedThobeSleeve(
  ctx: any,
  shoulder: Vec2,
  elbow: Vec2,
  hand: Vec2,
  sk: WorldSkeleton,
  opts: Sabr2DActorDrawOptions,
  isBack: boolean,
): void {
  const s = sk.scale;
  const ow = sk.outlineW;
  const pal = GARMENT_PALETTES[opts.garmentColor ?? "ivory"] || GARMENT_PALETTES.ivory;

  // Slightly draped elbow point (+gravity sag) & wider flowing sleeve radii
  const drapedElbow: Vec2 = { x: elbow.x, y: elbow.y + 4.2 * s };
  const wrist: Vec2 = {
    x: lerp(drapedElbow.x, hand.x, 0.84),
    y: lerp(drapedElbow.y, hand.y, 0.84),
  };

  // Smooth rounded fingerless hand cap emerging cleanly from cuff (0 separated fingers — strict Salafi!)
  drawCelTwoBoneLimb(
    ctx,
    wrist,
    lerpVec(wrist, hand, 0.5),
    hand,
    sk.armHandR * 0.96,
    sk.armHandR * 0.98,
    sk.armHandR * 0.94,
    ow,
    isBack ? CEL_PALETTE.backFill : CEL_PALETTE.frontFill,
    isBack ? CEL_PALETTE.backShadow : CEL_PALETTE.frontShadow,
    isBack ? CEL_PALETTE.backHighlight : CEL_PALETTE.frontHighlight,
    sk.facing,
  );

  // Wide flowing cel-shaded thobe sleeve from shoulder through draped elbow to wrist cuff
  drawCelTwoBoneLimb(
    ctx,
    shoulder,
    drapedElbow,
    wrist,
    sk.armShoulderR * 1.32,
    sk.armElbowR * 1.48,
    sk.armHandR * 1.28,
    ow,
    isBack ? pal.backSleeve : pal.main,
    isBack ? pal.backSleeveShadow : pal.shadow,
    pal.rim,
    sk.facing,
  );

  // Tailored woven cuff trim & delicate elbow cloth fold for studio graphic-novel sleeve finish
  const faDx = wrist.x - drapedElbow.x;
  const faDy = wrist.y - drapedElbow.y;
  const faLen = Math.hypot(faDx, faDy) || 1;
  const faUx = faDx / faLen;
  const faUy = faDy / faLen;
  const perpX = -faUy;
  const perpY = faUx;
  const cuffHalfW = sk.armHandR * 1.18;
  const cuffCx = wrist.x - faUx * 4.5 * s;
  const cuffCy = wrist.y - faUy * 4.5 * s;

  ctx.save();
  ctx.lineCap = "round";
  // Soft inner shadow just before cuff edge
  ctx.strokeStyle = isBack ? pal.backSleeveShadow : pal.deepFold;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = Math.max(1.8, 2.6 * s);
  ctx.beginPath();
  ctx.moveTo(wrist.x - perpX * cuffHalfW * 0.82, wrist.y - perpY * cuffHalfW * 0.82);
  ctx.lineTo(wrist.x + perpX * cuffHalfW * 0.82, wrist.y + perpY * cuffHalfW * 0.82);
  ctx.stroke();

  // Woven golden cuff accent band
  ctx.strokeStyle = pal.trim;
  ctx.globalAlpha = isBack ? 0.52 : 0.78;
  ctx.lineWidth = Math.max(2.0, 2.8 * s);
  ctx.beginPath();
  ctx.moveTo(cuffCx - perpX * cuffHalfW * 0.86, cuffCy - perpY * cuffHalfW * 0.86);
  ctx.lineTo(cuffCx + perpX * cuffHalfW * 0.86, cuffCy + perpY * cuffHalfW * 0.86);
  ctx.stroke();

  // Subtle fabric crease line inside elbow bend
  const creaseX = lerp(drapedElbow.x, shoulder.x, 0.14);
  const creaseY = lerp(drapedElbow.y, shoulder.y, 0.14);
  ctx.strokeStyle = isBack ? pal.backSleeveShadow : pal.deepFold;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = Math.max(1.3, 1.8 * s);
  ctx.beginPath();
  ctx.moveTo(creaseX - perpX * sk.armElbowR * 0.55, creaseY - perpY * sk.armElbowR * 0.55);
  ctx.quadraticCurveTo(
    drapedElbow.x + faUx * 2.5 * s,
    drapedElbow.y + faUy * 2.5 * s,
    creaseX + perpX * sk.armElbowR * 0.52,
    creaseY + perpY * sk.armElbowR * 0.52,
  );
  ctx.stroke();
  ctx.restore();
}

/**
 * Traces a modest knee-length split Islamic traveler's tunic / jubbah coat (`travel_tunic`)
 * covering torso, waist, and thighs down to the knees with tailored trousers underneath.
 */
function traceTravelTunicSubpath(
  ctx: any,
  sk: WorldSkeleton,
  tSec: number,
  openNewPath = false,
): {
  cBack: Vec2;
  cFront: Vec2;
  mBack: Vec2;
  mFront: Vec2;
  hemBack: Vec2;
  hemFront: Vec2;
} {
  const s = sk.scale;
  const f = sk.facing;

  const svX = sk.pelvis.x - sk.shoulder.x;
  const svY = sk.pelvis.y - sk.shoulder.y;
  const svLen = Math.hypot(svX, svY) || 1;
  const suX = svX / svLen;
  const suY = svY / svLen;

  const frontN: Vec2 = { x: suY * f, y: -suX * f };
  const backN: Vec2 = { x: -suY * f, y: suX * f };

  const cBack: Vec2 = {
    x: sk.shoulder.x + backN.x * sk.torsoShoulderR * 1.15,
    y: sk.shoulder.y + backN.y * sk.torsoShoulderR * 1.15,
  };
  const cFront: Vec2 = {
    x: sk.shoulder.x + frontN.x * sk.torsoShoulderR * 1.12,
    y: sk.shoulder.y + frontN.y * sk.torsoShoulderR * 1.12,
  };
  const mBack: Vec2 = {
    x: sk.chest.x + backN.x * sk.torsoChestR * 1.30,
    y: sk.chest.y + backN.y * sk.torsoChestR * 1.30,
  };
  const mFront: Vec2 = {
    x: sk.chest.x + frontN.x * sk.torsoChestR * 1.20,
    y: sk.chest.y + frontN.y * sk.torsoChestR * 1.20,
  };

  const waistBack: Vec2 = {
    x: sk.pelvis.x + backN.x * sk.torsoPelvisR * 1.38,
    y: sk.pelvis.y + backN.y * sk.torsoPelvisR * 1.38,
  };
  const waistFront: Vec2 = {
    x: sk.pelvis.x + frontN.x * sk.torsoPelvisR * 1.28,
    y: sk.pelvis.y + frontN.y * sk.torsoPelvisR * 1.28,
  };

  const thigh1 = lerpVec(sk.backHip, sk.backKnee, 0.84);
  const thigh2 = lerpVec(sk.frontHip, sk.frontKnee, 0.84);
  const rearThigh = thigh1.x * f <= thigh2.x * f ? thigh1 : thigh2;
  const leadThigh = thigh1.x * f <= thigh2.x * f ? thigh2 : thigh1;

  const windMag = Math.max(0, sk.windGust);
  const strideSin = Math.sin(sk.stridePhase - 0.55);
  // C∞ smooth double-frequency stride amplitude (eliminates Math.abs(Math.sin) V-cusp coat jerk!)
  const strideAmp = strideSin * strideSin;
  const coatSway =
    (6 + windMag * 12 + strideAmp * 7 + Math.sin(tSec * 2.9 + sk.pelvis.x * 0.01) * 3.2) * s;

  const rearRefX =
    f > 0 ? Math.min(rearThigh.x, sk.pelvis.x - 5 * s) : Math.max(rearThigh.x, sk.pelvis.x + 5 * s);
  const leadRefX =
    f > 0 ? Math.max(leadThigh.x, sk.pelvis.x + 6 * s) : Math.min(leadThigh.x, sk.pelvis.x - 6 * s);

  const hemBack: Vec2 = {
    x: rearRefX - f * (15 * s + coatSway * 0.65),
    y: Math.min(sk.floorY - 22 * s, Math.max(rearThigh.y + 4 * s, sk.pelvis.y + 48 * s)),
  };
  const hemFront: Vec2 = {
    x: leadRefX + f * (13 * s + coatSway * 0.16),
    y: Math.min(sk.floorY - 22 * s, Math.max(leadThigh.y + 2 * s, sk.pelvis.y + 44 * s)),
  };
  const splitNotch: Vec2 = {
    x: lerp(hemBack.x, hemFront.x, 0.56),
    y: Math.min(hemBack.y, hemFront.y) - (3.5 + strideAmp * 4.0) * s,
  };

  if (openNewPath) {
    ctx.beginPath();
  }
  ctx.moveTo(cBack.x, cBack.y);
  ctx.quadraticCurveTo(mBack.x, mBack.y, waistBack.x, waistBack.y);
  ctx.quadraticCurveTo(
    lerp(waistBack.x, hemBack.x, 0.55) - f * coatSway * 0.18,
    lerp(waistBack.y, hemBack.y, 0.55),
    hemBack.x,
    hemBack.y,
  );
  ctx.quadraticCurveTo(
    lerp(hemBack.x, splitNotch.x, 0.5),
    hemBack.y + 3.5 * s,
    splitNotch.x,
    splitNotch.y,
  );
  ctx.quadraticCurveTo(
    lerp(splitNotch.x, hemFront.x, 0.5),
    hemFront.y + 3.0 * s,
    hemFront.x,
    hemFront.y,
  );
  ctx.quadraticCurveTo(
    lerp(hemFront.x, waistFront.x, 0.48) + f * 3 * s,
    lerp(hemFront.y, waistFront.y, 0.5),
    waistFront.x,
    waistFront.y,
  );
  ctx.quadraticCurveTo(lerp(waistFront.x, mFront.x, 0.5), lerp(waistFront.y, mFront.y, 0.5), mFront.x, mFront.y);
  ctx.quadraticCurveTo(lerp(mFront.x, cFront.x, 0.5), lerp(mFront.y, cFront.y, 0.5), cFront.x, cFront.y);
  ctx.quadraticCurveTo(sk.shoulder.x - suX * 3 * s, sk.shoulder.y - suY * 3 * s, cBack.x, cBack.y);
  ctx.closePath();

  return { cBack, cFront, mBack, mFront, hemBack, hemFront };
}

function drawTravelTunicGarment(
  ctx: any,
  sk: WorldSkeleton,
  opts: Sabr2DActorDrawOptions,
): void {
  const s = sk.scale;
  const f = sk.facing;
  const ow = sk.outlineW;
  const pal = GARMENT_PALETTES[opts.garmentColor ?? "ivory"] || GARMENT_PALETTES.ivory;

  ctx.save();
  const anchors = traceTravelTunicSubpath(ctx, sk, opts.tSec, true);

  ctx.fillStyle = pal.main;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Rear cel shadow panel
  ctx.beginPath();
  ctx.moveTo(anchors.cBack.x - f * 20 * s, anchors.cBack.y - 14 * s);
  ctx.lineTo(lerp(anchors.cBack.x, anchors.cFront.x, 0.44), anchors.cBack.y - 8 * s);
  ctx.quadraticCurveTo(
    lerp(anchors.mBack.x, anchors.mFront.x, 0.42),
    (anchors.mBack.y + anchors.hemBack.y) * 0.5,
    lerp(anchors.hemBack.x, anchors.hemFront.x, 0.42),
    anchors.hemBack.y + 18 * s,
  );
  ctx.lineTo(anchors.hemBack.x - f * 26 * s, anchors.hemBack.y + 18 * s);
  ctx.closePath();
  ctx.fillStyle = pal.shadow;
  ctx.fill();

  // Deep trailing fold
  ctx.beginPath();
  ctx.moveTo(anchors.cBack.x - f * 20 * s, anchors.cBack.y);
  ctx.lineTo(lerp(anchors.cBack.x, anchors.cFront.x, 0.22), anchors.cBack.y);
  ctx.quadraticCurveTo(
    lerp(anchors.mBack.x, anchors.mFront.x, 0.20),
    (anchors.mBack.y + anchors.hemBack.y) * 0.5,
    lerp(anchors.hemBack.x, anchors.hemFront.x, 0.22),
    anchors.hemBack.y + 18 * s,
  );
  ctx.lineTo(anchors.hemBack.x - f * 26 * s, anchors.hemBack.y + 18 * s);
  ctx.closePath();
  ctx.fillStyle = pal.deepFold;
  ctx.fill();

  // Warm key-light front rim highlight
  ctx.beginPath();
  ctx.moveTo(anchors.cFront.x, anchors.cFront.y);
  ctx.quadraticCurveTo(
    anchors.mFront.x,
    lerp(anchors.mFront.y, anchors.hemFront.y, 0.45),
    anchors.hemFront.x,
    anchors.hemFront.y,
  );
  ctx.strokeStyle = pal.rim;
  ctx.lineWidth = 5.5 * s;
  ctx.lineCap = "round";
  ctx.stroke();

  // Golden collar-to-chest placket & bottom hem trim
  ctx.strokeStyle = pal.trim;
  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(lerp(anchors.cBack.x, anchors.cFront.x, 0.78), anchors.cFront.y + 3 * s);
  ctx.lineTo(lerp(anchors.mBack.x, anchors.mFront.x, 0.78), anchors.mFront.y + 16 * s);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(anchors.hemBack.x - f * 4 * s, anchors.hemBack.y - 5.5 * s);
  ctx.quadraticCurveTo(
    (anchors.hemBack.x + anchors.hemFront.x) * 0.5,
    Math.min(anchors.hemBack.y, anchors.hemFront.y) - 8 * s,
    anchors.hemFront.x + f * 4 * s,
    anchors.hemFront.y - 5.5 * s,
  );
  ctx.stroke();
  ctx.restore();

  traceTravelTunicSubpath(ctx, sk, opts.tSec, true);
  ctx.strokeStyle = INK_COLOR;
  ctx.lineWidth = ow;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// VOID_GLOW UNIFIED SILHOUETTE & GLOSSY FLOOR REFLECTION
// ============================================================================

/**
 * Appends the entire character's silhouette into a single path.
 * Used for both crisp zero-seam reflections and unified bloom passes.
 */
function appendFullSilhouettePath(
  ctx: any,
  sk: WorldSkeleton,
  action: Sabr2DActionId = "stand_humble",
  tSec = 0,
  garmentMode: Sabr2DGarmentMode = "flowing_thobe",
): void {
  const hasSleeves = garmentMode !== "classic_minimal";
  if (garmentMode === "flowing_thobe") {
    // Only trace lower ankles/feet below hem + thobe + arms + head so hidden torso/thigh capsules never subtract via winding rule!
    const voidShinT = lerp(0.74, 0.30, clamp01(sk.kneelBlend));
    const backLow = lerpVec(sk.backKnee, sk.backAnkle, voidShinT);
    const frontLow = lerpVec(sk.frontKnee, sk.frontAnkle, voidShinT);
    appendTaperedCapsule(ctx, backLow, sk.legAnkleR * 1.02, sk.backAnkle, sk.legAnkleR);
    appendTaperedCapsule(ctx, sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65);
    appendTaperedCapsule(ctx, frontLow, sk.legAnkleR * 1.02, sk.frontAnkle, sk.legAnkleR);
    appendTaperedCapsule(ctx, sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65);
    traceFlowingThobeSubpath(ctx, sk, action, tSec, false);
  } else if (garmentMode === "travel_tunic") {
    const lowBackThigh = lerpVec(sk.backHip, sk.backKnee, 0.45);
    const lowFrontThigh = lerpVec(sk.frontHip, sk.frontKnee, 0.45);
    appendTaperedCapsule(ctx, lowBackThigh, sk.legKneeR * 1.05, sk.backKnee, sk.legKneeR);
    appendTaperedCapsule(ctx, sk.backKnee, sk.legKneeR, sk.backAnkle, sk.legAnkleR);
    appendTaperedCapsule(ctx, sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65);
    appendTaperedCapsule(ctx, lowFrontThigh, sk.legKneeR * 1.05, sk.frontKnee, sk.legKneeR);
    appendTaperedCapsule(ctx, sk.frontKnee, sk.legKneeR, sk.frontAnkle, sk.legAnkleR);
    appendTaperedCapsule(ctx, sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65);
    traceTravelTunicSubpath(ctx, sk, tSec, false);
  } else {
    appendTaperedCapsule(ctx, sk.backHip, sk.legHipR, sk.backKnee, sk.legKneeR);
    appendTaperedCapsule(ctx, sk.backKnee, sk.legKneeR, sk.backAnkle, sk.legAnkleR);
    appendTaperedCapsule(ctx, sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65);
    appendTaperedCapsule(ctx, sk.pelvis, sk.torsoPelvisR, sk.chest, sk.torsoChestR);
    appendTaperedCapsule(ctx, sk.chest, sk.torsoChestR, sk.shoulder, sk.torsoShoulderR);
    appendTaperedCapsule(ctx, sk.frontHip, sk.legHipR, sk.frontKnee, sk.legKneeR);
    appendTaperedCapsule(ctx, sk.frontKnee, sk.legKneeR, sk.frontAnkle, sk.legAnkleR);
    appendTaperedCapsule(ctx, sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65);
  }
  appendTaperedCapsule(ctx, sk.backShoulder, sk.armShoulderR * (hasSleeves ? 1.24 : 1), sk.backElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1));
  appendTaperedCapsule(ctx, sk.backElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1), sk.backHand, sk.armHandR);
  appendTaperedCapsule(ctx, sk.frontShoulder, sk.armShoulderR * (hasSleeves ? 1.24 : 1), sk.frontElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1));
  appendTaperedCapsule(ctx, sk.frontElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1), sk.frontHand, sk.armHandR);
  ctx.moveTo(
    sk.headCenter.x + sk.headRx * Math.cos(sk.headAngleWorld),
    sk.headCenter.y + sk.headRx * Math.sin(sk.headAngleWorld),
  );
  ctx.ellipse(
    sk.headCenter.x,
    sk.headCenter.y,
    sk.headRx,
    sk.headRy,
    sk.headAngleWorld,
    0,
    Math.PI * 2,
    false,
  );
}

/**
 * Glossy obsidian floor mirror reflection directly beneath `floorY` (clipped to y >= floorY).
 */
function drawFloorReflection(
  ctx: any,
  sk: WorldSkeleton,
  style: Sabr2DRenderStyle,
  action: Sabr2DActionId = "stand_humble",
  tSec = 0,
  garmentMode: Sabr2DGarmentMode = "flowing_thobe",
): void {
  const s = sk.scale;
  const reflH = 195 * s;
  const floorY = sk.floorY;

  ctx.save();
  ctx.beginPath();
  ctx.rect(sk.pelvis.x - 320 * s, floorY, 640 * s, reflH + 40 * s);
  ctx.clip();

  ctx.translate(0, floorY);
  ctx.scale(1, -0.88);
  ctx.translate(0, -floorY);

  const grad = ctx.createLinearGradient(0, floorY, 0, floorY - reflH / 0.88);
  if (style === "void_glow") {
    grad.addColorStop(0.0, "rgba(255, 255, 255, 0.23)");
    grad.addColorStop(0.28, "rgba(236, 244, 255, 0.13)");
    grad.addColorStop(0.62, "rgba(220, 232, 250, 0.04)");
    grad.addColorStop(1.0, "rgba(220, 232, 250, 0.0)");
  } else {
    grad.addColorStop(0.0, "rgba(180, 195, 215, 0.18)");
    grad.addColorStop(0.45, "rgba(160, 175, 198, 0.07)");
    grad.addColorStop(1.0, "rgba(160, 175, 198, 0.0)");
  }

  ctx.fillStyle = grad;
  if (style === "void_glow") {
    ctx.shadowColor = "rgba(255, 255, 255, 0.18)";
    ctx.shadowBlur = 10 * s;
  }

  // Fill thobe/legs/feet cleanly in separate non-cancelling subpaths so overlapping ankle capsules NEVER punch dark winding holes!
  if (garmentMode === "flowing_thobe") {
    ctx.beginPath();
    traceFlowingThobeSubpath(ctx, sk, action, tSec, false);
    ctx.fill();
    const shinT = lerp(0.72, 0.30, clamp01(sk.kneelBlend));
    const backLow = lerpVec(sk.backKnee, sk.backAnkle, shinT);
    const frontLow = lerpVec(sk.frontKnee, sk.frontAnkle, shinT);
    for (const [p0, r0, p1, r1] of [
      [backLow, sk.legAnkleR * 1.04, sk.backAnkle, sk.legAnkleR],
      [sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65],
      [frontLow, sk.legAnkleR * 1.04, sk.frontAnkle, sk.legAnkleR],
      [sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65],
    ] as const) {
      ctx.beginPath();
      appendTaperedCapsule(ctx, p0, r0, p1, r1);
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    appendFullSilhouettePath(ctx, sk, action, tSec, garmentMode);
    ctx.fill("nonzero");
  }
  ctx.restore();

  if (style === "void_glow") {
    const cx = (sk.backAnkle.x + sk.frontAnkle.x) * 0.5;
    const poolRx = 74 * s;
    const poolRy = 9 * s;
    ctx.save();
    const specGrad = ctx.createRadialGradient(cx, floorY + 2 * s, 2 * s, cx, floorY + 2 * s, poolRx);
    specGrad.addColorStop(0, "rgba(255, 255, 255, 0.19)");
    specGrad.addColorStop(0.55, "rgba(255, 255, 255, 0.06)");
    specGrad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(cx, floorY + 2 * s, poolRx, poolRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ============================================================================
// CORE CHARACTER RENDERERS (`void_glow` & `cel_outlined`)
// ============================================================================

function drawVoidGlowActor(
  ctx: any,
  sk: WorldSkeleton,
  opts: Sabr2DActorDrawOptions,
  prop: Sabr2DPropId,
  kufiColor: Sabr2DKufiColor,
): void {
  const s = sk.scale;
  const voice = clamp01(opts.voiceEnergy ?? 0);
  const bloomBlur = (24 + voice * 6) * s;
  const garmentMode = resolveEffectiveGarmentMode(opts.action, opts.garmentMode);
  const isFlowingThobe = garmentMode === "flowing_thobe";
  const isTravelTunic = garmentMode === "travel_tunic";
  const hasSleeves = garmentMode !== "classic_minimal";
  const voidShinT = lerp(0.72, 0.30, clamp01(sk.kneelBlend));

  // 1. Optional glossy floor mirror reflection (default true in void_glow)
  if (opts.drawReflection !== false) {
    drawFloorReflection(ctx, sk, "void_glow", opts.action, opts.tSec, garmentMode);
  }

  // 2. Floor-grounded staging props behind character
  if (prop === "prayer_mat") {
    drawPrayerMat(ctx, sk, "void_glow");
  }
  if (opts.action === "sit_bench_wait") {
    drawDepartureBench(ctx, sk, "void_glow", "back");
  }

  // 3. Soft white outer bloom pass — fill each opaque component separately so overlapping subpaths NEVER punch winding holes!
  const fillOpaqueBodyComponents = () => {
    if (isFlowingThobe) {
      ctx.beginPath();
      traceFlowingThobeSubpath(ctx, sk, opts.action, opts.tSec, false);
      ctx.fill();
      const backLow = lerpVec(sk.backKnee, sk.backAnkle, voidShinT);
      const frontLow = lerpVec(sk.frontKnee, sk.frontAnkle, voidShinT);
      for (const [p0, r0, p1, r1] of [
        [backLow, sk.legAnkleR * 1.04, sk.backAnkle, sk.legAnkleR],
        [sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65],
        [frontLow, sk.legAnkleR * 1.04, sk.frontAnkle, sk.legAnkleR],
        [sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65],
      ] as const) {
        ctx.beginPath();
        appendTaperedCapsule(ctx, p0, r0, p1, r1);
        ctx.fill();
      }
    } else if (isTravelTunic) {
      ctx.beginPath();
      traceTravelTunicSubpath(ctx, sk, opts.tSec, false);
      ctx.fill();
      for (const [p0, r0, p1, r1] of [
        [sk.backHip, sk.legHipR, sk.backKnee, sk.legKneeR],
        [sk.backKnee, sk.legKneeR, sk.backAnkle, sk.legAnkleR],
        [sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65],
        [sk.frontHip, sk.legHipR, sk.frontKnee, sk.legKneeR],
        [sk.frontKnee, sk.legKneeR, sk.frontAnkle, sk.legAnkleR],
        [sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65],
      ] as const) {
        ctx.beginPath();
        appendTaperedCapsule(ctx, p0, r0, p1, r1);
        ctx.fill();
      }
    } else {
      for (const [p0, r0, p1, r1] of [
        [sk.backHip, sk.legHipR, sk.backKnee, sk.legKneeR],
        [sk.backKnee, sk.legKneeR, sk.backAnkle, sk.legAnkleR],
        [sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65],
        [sk.pelvis, sk.torsoPelvisR, sk.chest, sk.torsoChestR],
        [sk.chest, sk.torsoChestR, sk.shoulder, sk.torsoShoulderR],
        [sk.frontHip, sk.legHipR, sk.frontKnee, sk.legKneeR],
        [sk.frontKnee, sk.legKneeR, sk.frontAnkle, sk.legAnkleR],
        [sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65],
      ] as const) {
        ctx.beginPath();
        appendTaperedCapsule(ctx, p0, r0, p1, r1);
        ctx.fill();
      }
    }
    for (const [p0, r0, p1, r1] of [
      [sk.backShoulder, sk.armShoulderR * (hasSleeves ? 1.24 : 1), sk.backElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1)],
      [sk.backElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1), sk.backHand, sk.armHandR],
      [sk.frontShoulder, sk.armShoulderR * (hasSleeves ? 1.24 : 1), sk.frontElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1)],
      [sk.frontElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1), sk.frontHand, sk.armHandR],
    ] as const) {
      ctx.beginPath();
      appendTaperedCapsule(ctx, p0, r0, p1, r1);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(sk.headCenter.x, sk.headCenter.y, sk.headRx, sk.headRy, sk.headAngleWorld, 0, Math.PI * 2);
    ctx.fill();
  };

  ctx.save();
  ctx.shadowColor = VOID_PALETTE.bloomColor;
  ctx.shadowBlur = bloomBlur;
  ctx.fillStyle = VOID_PALETTE.frontFill;
  fillOpaqueBodyComponents();
  ctx.restore();

  // 4. Layered clean silhouette passes for crisp limb depth readability
  ctx.save();
  ctx.fillStyle = VOID_PALETTE.backFill;
  for (const [p0, r0, p1, r1] of [
    [sk.backShoulder, sk.armShoulderR * (hasSleeves ? 1.24 : 1), sk.backElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1)],
    [sk.backElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1), sk.backHand, sk.armHandR],
    [isFlowingThobe ? lerpVec(sk.backKnee, sk.backAnkle, voidShinT) : sk.backHip, isFlowingThobe ? sk.legAnkleR * 1.04 : sk.legHipR, isFlowingThobe ? sk.backAnkle : sk.backKnee, isFlowingThobe ? sk.legAnkleR : sk.legKneeR],
    ...(isFlowingThobe ? [] : [[sk.backKnee, sk.legKneeR, sk.backAnkle, sk.legAnkleR] as const]),
    [sk.backHeel, sk.legAnkleR * 0.85, sk.backToe, sk.legAnkleR * 0.65],
  ] as const) {
    ctx.beginPath();
    appendTaperedCapsule(ctx, p0, r0, p1, r1);
    ctx.fill();
  }

  // Back-hand prop
  if (prop === "briefcase" || prop === "umbrella_briefcase") {
    drawBriefcase(ctx, sk.backHand, sk, "void_glow");
  }
  if (prop === "phone_distraction") {
    drawPhoneDistraction(ctx, sk.backHand, sk, opts.tSec, "void_glow");
  }
  if (opts.action === "sit_bench_wait") {
    drawDepartureBench(ctx, sk, "void_glow", "seat");
  }

  if (prop === "burden_stone") {
    drawBurdenStone(ctx, sk, "void_glow", opts.action);
  }

  // Pure luminous white flowing thobe / travel tunic (or classic torso) & front leg/foot
  ctx.fillStyle = VOID_PALETTE.coreFill;
  if (isFlowingThobe) {
    ctx.beginPath();
    traceFlowingThobeSubpath(ctx, sk, opts.action, opts.tSec, false);
    ctx.fill();
    const frontLow = lerpVec(sk.frontKnee, sk.frontAnkle, voidShinT);
    ctx.beginPath();
    appendTaperedCapsule(ctx, frontLow, sk.legAnkleR * 1.04, sk.frontAnkle, sk.legAnkleR);
    ctx.fill();
    ctx.beginPath();
    appendTaperedCapsule(ctx, sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65);
    ctx.fill();
  } else if (isTravelTunic) {
    for (const [p0, r0, p1, r1] of [
      [sk.frontHip, sk.legHipR, sk.frontKnee, sk.legKneeR],
      [sk.frontKnee, sk.legKneeR, sk.frontAnkle, sk.legAnkleR],
      [sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65],
    ] as const) {
      ctx.beginPath();
      appendTaperedCapsule(ctx, p0, r0, p1, r1);
      ctx.fill();
    }
    ctx.beginPath();
    traceTravelTunicSubpath(ctx, sk, opts.tSec, false);
    ctx.fill();
  } else {
    for (const [p0, r0, p1, r1] of [
      [sk.pelvis, sk.torsoPelvisR, sk.chest, sk.torsoChestR],
      [sk.chest, sk.torsoChestR, sk.shoulder, sk.torsoShoulderR],
      [sk.frontHip, sk.legHipR, sk.frontKnee, sk.legKneeR],
      [sk.frontKnee, sk.legKneeR, sk.frontAnkle, sk.legAnkleR],
      [sk.frontHeel, sk.legAnkleR * 0.85, sk.frontToe, sk.legAnkleR * 0.65],
    ] as const) {
      ctx.beginPath();
      appendTaperedCapsule(ctx, p0, r0, p1, r1);
      ctx.fill();
    }
  }

  // Head (pure glowing white blank circle/oval — zero facial features!)
  ctx.shadowColor = "rgba(255, 255, 255, 0.72)";
  ctx.shadowBlur = 18 * s;
  ctx.beginPath();
  ctx.ellipse(
    sk.headCenter.x,
    sk.headCenter.y,
    sk.headRx,
    sk.headRy,
    sk.headAngleWorld,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = VOID_PALETTE.coreFill;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Optional Kufi cap if explicitly passed
  if (kufiColor !== "none") {
    drawKufiCap(ctx, sk, kufiColor, "void_glow");
  }

  // Mid-layer props (behind front hand grip)
  if (prop === "glowing_light") {
    drawGlowingLight(ctx, sk, opts.tSec, voice, "void_glow");
  }
  if (prop === "suitcase") {
    drawSuitcase(ctx, sk.frontHand, sk, "void_glow");
  }
  if (prop === "mushaf") {
    drawMushafAndRehal(
      ctx,
      sk,
      opts.tSec,
      voice,
      "void_glow",
      opts.action === "read_mushaf",
    );
  }
  if (prop === "umbrella_briefcase" || prop === "umbrella_only") {
    drawUmbrella(ctx, sk.frontHand, sk, "void_glow", "shaft");
  }
  if (prop === "wudu_basin") {
    drawWuduBasinProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "sadaqah_box") {
    drawSadaqahBoxProp(ctx, sk, opts.tSec, opts.beatProgress01, "void_glow");
  }
  if (prop === "brother_companion") {
    drawBrotherCompanionProp(ctx, sk, opts.tSec, opts.beatProgress01, "void_glow");
  }
  if (prop === "scholar_desk") {
    drawScholarDeskProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "walking_staff") {
    drawWalkingStaffProp(ctx, sk, "void_glow");
  }
  if (prop === "hospitality_tray") {
    drawHospitalityTrayProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "olive_sapling") {
    drawOliveSaplingProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "dates_bowl") {
    drawDatesBowlProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_astrolabe") {
    drawBrassAstrolabeProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "well_bucket") {
    drawWellBucketProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "courtyard_broom") {
    drawCourtyardBroomProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "mizan_scale") {
    drawMizanScaleProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "standing_stone_lantern") {
    drawStandingStoneLanternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "clay_water_pitcher") {
    drawClayWaterPitcherProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "manuscript_folio") {
    drawManuscriptFolioProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "rolled_prayer_mat") {
    drawRolledPrayerMatProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_lantern_stand") {
    drawBrassLanternStandProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "qibla_compass") {
    drawQiblaCompassProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "olive_harvest_basket") {
    drawOliveHarvestBasketProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_rahle_stand") {
    drawCarvedRahleStandProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "warm_bread_basket") {
    drawWarmBreadBasketProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "mason_trowel_stone") {
    drawMasonTrowelStoneProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "scholar_book_stack") {
    drawScholarBookStackProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "parchment_scroll") {
    drawParchmentScrollProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "stone_sundial_plinth") {
    drawStoneSundialPlinthProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "qalam_ink_tray") {
    drawQalamInkTrayProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "woven_bread_cloth") {
    drawWovenBreadClothProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "copper_watering_can") {
    drawCopperWateringCanProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "parchment_scroll_tube") {
    drawParchmentScrollTubeProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "hooked_courtyard_lantern") {
    drawHookedCourtyardLanternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "woven_palm_mat_loom") {
    drawWovenPalmMatLoomProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_watering_can") {
    drawBrassWateringCanProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "leather_travel_satchel") {
    drawLeatherTravelSatchelProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "elevated_brass_lantern") {
    drawElevatedBrassLanternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "folded_linen_thobe") {
    drawFoldedLinenThobeProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "traveler_water_flask") {
    drawTravelerWaterFlaskProp(ctx, sk, opts.tSec, opts.beatProgress01, "void_glow");
  }
  if (prop === "elder_companion_cane") {
    drawElderCompanionCaneProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "scholar_study_lamp") {
    drawScholarStudyLampProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "date_palm_sprout_bed") {
    drawDatePalmSproutBedProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "hanging_arch_scroll") {
    drawHangingArchScrollProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "threshold_stone_brush") {
    drawThresholdStoneBrushProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_sanctuary_knocker") {
    drawCarvedSanctuaryKnockerProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "damascus_buckler_shield") {
    drawDamascusBucklerShieldProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "broken_iron_shackles") {
    drawBrokenIronShacklesProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_water_goblet") {
    drawBrassWaterGobletProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "neatly_aligned_sandals") {
    drawNeatlyAlignedSandalsProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "pedestal_beacon_lantern") {
    drawPedestalBeaconLanternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "mashrabiya_shutter_frame") {
    drawMashrabiyaShutterFrameProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_ewer_cup") {
    drawBrassEwerCupProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "olive_pruning_branch") {
    drawOlivePruningBranchProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "geometric_divider_slate") {
    drawGeometricDividerSlateProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "engraved_astrolabe_cloth") {
    drawEngravedAstrolabeClothProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_arch_key") {
    drawBrassArchKeyProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "dusty_travel_cloak") {
    drawDustyTravelCloakProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_scroll_table") {
    drawBrassScrollTableProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "crescent_lantern_staff") {
    drawCrescentLanternStaffProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "copper_herbal_bowl") {
    drawCopperHerbalBowlProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_waystone_pillar") {
    drawCarvedWaystonePillarProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "swinging_brass_fanous") {
    drawSwingingBrassFanousProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "clay_oil_lamp_jug") {
    drawClayOilLampJugProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "woven_fig_basket") {
    drawWovenFigBasketProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "windbreak_olive_sapling") {
    drawWindbreakOliveSaplingProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_courtyard_brazier") {
    drawBrassCourtyardBrazierProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "cedar_amanah_chest") {
    drawCedarAmanahChestProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "desert_waymarker_stone") {
    drawDesertWaymarkerStoneProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_keystone_block") {
    drawCarvedKeystoneBlockProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "stone_water_trough") {
    drawStoneWaterTroughProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "mihrab_prayer_sajjadah") {
    drawMihrabPrayerSajjadahProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "cedar_manuscript_chest") {
    drawCedarManuscriptChestProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "pomegranate_bough_trellis") {
    drawPomegranateBoughTrellisProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "palm_frond_sweeper") {
    drawPalmFrondSweeperProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "woven_saff_carpet") {
    drawWovenSaffCarpetProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "wrapped_mercy_bundle") {
    drawWrappedMercyBundleProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "chained_mihrab_lamp") {
    drawChainedMihrabLampProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_limestone_tablet") {
    drawCarvedLimestoneTabletProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "stone_sapling_guard") {
    drawStoneSaplingGuardProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "dawn_brass_lantern") {
    drawDawnBrassLanternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_well_pulley") {
    drawCarvedWellPulleyProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "chained_brass_qandil") {
    drawChainedBrassQandilProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "angled_calligraphy_desk") {
    drawAngledCalligraphyDeskProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "woven_grain_measure") {
    drawWovenGrainMeasureProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "cedar_tent_mallet") {
    drawCedarTentMalletProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "wind_guarded_lantern") {
    drawWindGuardedLanternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "folded_mihrab_sajjadah") {
    drawFoldedMihrabSajjadahProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_bakhoor_mabkhara") {
    drawBrassBakhoorMabkharaProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "limestone_chisel_plinth") {
    drawLimestoneChiselPlinthProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "tiered_lantern_steps") {
    drawTieredLanternStepsProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "wax_sealed_parchment") {
    drawWaxSealedParchmentProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "octagonal_marble_basin") {
    drawOctagonalMarbleBasinProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_wick_trimmer_lamp") {
    drawBrassWickTrimmerLampProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "earthen_honey_vessel") {
    drawEarthenHoneyVesselProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "cedar_scroll_case") {
    drawCedarScrollCaseProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "olivewood_travel_staff") {
    drawOlivewoodTravelStaffProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_date_platter") {
    drawBrassDatePlatterProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_qibla_dial") {
    drawCarvedQiblaDialProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "folded_sajjadah_bundle") {
    drawFoldedSajjadahBundleProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "courtyard_water_spout") {
    drawCourtyardWaterSpoutProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "wooden_dhikr_plaque") {
    drawWoodenDhikrPlaqueProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "fig_courtyard_trellis") {
    drawFigCourtyardTrellisProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_crescent_lantern") {
    drawBrassCrescentLanternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "inlaid_cedar_rahle") {
    drawInlaidCedarRahleProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_cedar_misbaha_hook") {
    drawCarvedCedarMisbahaHookProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "silver_rosewater_qumqum") {
    drawSilverRosewaterQumqumProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "pomegranate_arch_pruner") {
    drawPomegranateArchPrunerProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "engraved_brass_reticle") {
    drawEngravedBrassReticleProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "crescent_courtyard_staff") {
    drawCrescentCourtyardStaffProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "glazed_ceramic_hospitality_bowl") {
    drawGlazedCeramicHospitalityBowlProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "copper_rosewater_ewer") {
    drawCopperRosewaterEwerProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_dome_finial") {
    drawBrassDomeFinialProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "embroidered_saff_runner") {
    drawEmbroideredSaffRunnerProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "woven_pomegranate_basket") {
    drawWovenPomegranateBasketProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "engraved_brass_tablet") {
    drawEngravedBrassTabletProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "stone_arch_lantern") {
    drawStoneArchLanternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "engraved_brass_astrolabe") {
    drawEngravedBrassAstrolabeProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "copper_watering_ewer") {
    drawCopperWateringEwerProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "loom_shuttle_sajjadah") {
    drawLoomShuttleSajjadahProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "pulley_courtyard_fanous") {
    drawPulleyCourtyardFanousProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_merchant_mizan") {
    drawBrassMerchantMizanProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "stone_terrace_sapling") {
    drawStoneTerraceSaplingProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_mihrab_qandil") {
    drawCarvedMihrabQandilProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "woven_emerald_saff_runner") {
    drawWovenEmeraldSaffRunnerProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "hammered_copper_ibrik_basin") {
    drawHammeredCopperIbrikBasinProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "cedar_codex_lectern") {
    drawCedarCodexLecternProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "arched_stone_cistern_pulley") {
    drawArchedStoneCisternPulleyProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "arched_jasmine_trellis") {
    drawArchedJasmineTrellisProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "striped_courtyard_canopy") {
    drawStripedCourtyardCanopyProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "pierced_brass_qandil_bowl") {
    drawPiercedBrassQandilBowlProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "tied_burlap_sadaqah_sack") {
    drawTiedBurlapSadaqahSackProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_mason_dividers") {
    drawBrassMasonDividersProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "ceramic_basin_lamp") {
    drawCeramicBasinLampProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "pocket_brass_qibla_dial") {
    drawPocketBrassQiblaDialProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "cedar_mihrab_lattice") {
    drawCedarMihrabLatticeProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_courtyard_samovar") {
    drawBrassCourtyardSamovarProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "illuminated_library_codex") {
    drawIlluminatedLibraryCodexProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "octagonal_marble_shadirvan") {
    drawOctagonalMarbleShadirvanProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "archway_fajr_beacon") {
    drawArchwayFajrBeaconProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "tied_linen_sadaqah_parcel") {
    drawTiedLinenSadaqahParcelProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_cedar_mashrabiya_panel") {
    drawCarvedCedarMashrabiyaPanelProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "leather_courtyard_sabil_skin") {
    drawLeatherCourtyardSabilSkinProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "spouts_copper_oil_cruet") {
    drawSpoutsCopperOilCruetProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "stepped_limestone_lantern_row") {
    drawSteppedLimestoneLanternRowProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_walnut_scroll_desk") {
    drawCarvedWalnutScrollDeskProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "woven_palm_shade_frame") {
    drawWovenPalmShadeFrameProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_mihrab_candelabra") {
    drawBrassMihrabCandelabraProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "palm_courtyard_broom_long") {
    drawPalmCourtyardBroomLongProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_dates_hospitality_tray") {
    drawBrassDatesHospitalityTrayProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "stone_brass_qibla_dial") {
    drawStoneBrassQiblaDialProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "emerald_sanctuary_curtain") {
    drawEmeraldSanctuaryCurtainProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "terracotta_charity_amphora") {
    drawTerracottaCharityAmphoraProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "embroidered_mihrab_banner") {
    drawEmbroideredMihrabBannerProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "chased_zamzam_pitcher") {
    drawChasedZamzamPitcherProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "cedar_minbar_workbench") {
    drawCedarMinbarWorkbenchProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "fluted_brass_courtyard_brazier") {
    drawFlutedBrassCourtyardBrazierProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "terracotta_olive_graft_planter") {
    drawTerracottaOliveGraftPlanterProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "inlaid_marble_qibla_pedestal") {
    drawInlaidMarbleQiblaPedestalProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "copper_imaret_soup_ladle") {
    drawCopperImaretSoupLadleProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "al_jazari_clepsydra_basin") {
    drawAlJazariClepsydraBasinProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "carved_cedar_rosette_panel") {
    drawCarvedCedarRosettePanelProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "gilded_tapestry_shuttle_frame") {
    drawGildedTapestryShuttleFrameProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "stone_olive_oil_cruet") {
    drawStoneOliveOilCruetProp(ctx, sk, opts.tSec, "void_glow");
  }
  if (prop === "brass_iftar_hospitality_tray") {
    drawBrassIftarHospitalityTrayProp(ctx, sk, opts.tSec, "void_glow");
  }


  // Front arm cleanly over cradled prop / handle (filled per-segment so bent elbow never self-subtracts!)
  ctx.fillStyle = VOID_PALETTE.coreFill;
  ctx.beginPath();
  appendTaperedCapsule(ctx, sk.frontShoulder, sk.armShoulderR * (hasSleeves ? 1.24 : 1), sk.frontElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1));
  ctx.fill();
  ctx.beginPath();
  appendTaperedCapsule(ctx, sk.frontElbow, sk.armElbowR * (hasSleeves ? 1.34 : 1), sk.frontHand, sk.armHandR);
  ctx.fill();

  // Foreground props (umbrella dome, glowing lantern)
  if (prop === "umbrella_briefcase" || prop === "umbrella_only") {
    drawUmbrella(ctx, sk.frontHand, sk, "void_glow", "canopy");
  }
  if (prop === "lantern") {
    drawLantern(ctx, sk.frontHand, sk, opts.tSec, voice, "void_glow");
  }

  // Soft spiritual sheen above cupped hands during dua_raised
  if (opts.action === "dua_raised") {
    const hx = (sk.frontHand.x + sk.backHand.x) * 0.5 + sk.facing * 4 * s;
    const hy = (sk.frontHand.y + sk.backHand.y) * 0.5 - 16 * s;
    const r = (36 + voice * 12) * s;
    const duaGrad = ctx.createRadialGradient(hx, hy, 2 * s, hx, hy, r);
    duaGrad.addColorStop(0, "rgba(255, 246, 214, 0.36)");
    duaGrad.addColorStop(0.55, "rgba(245, 212, 134, 0.12)");
    duaGrad.addColorStop(1, "rgba(245, 212, 134, 0.0)");
    ctx.fillStyle = duaGrad;
    ctx.beginPath();
    ctx.arc(hx, hy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCelOutlinedActor(
  ctx: any,
  sk: WorldSkeleton,
  opts: Sabr2DActorDrawOptions,
  prop: Sabr2DPropId,
  kufiColor: Sabr2DKufiColor,
): void {
  const ow = sk.outlineW;
  const voice = clamp01(opts.voiceEnergy ?? 0);
  const garmentMode = resolveEffectiveGarmentMode(opts.action, opts.garmentMode);
  const isFlowingThobe = garmentMode === "flowing_thobe";
  const isTravelTunic = garmentMode === "travel_tunic";
  const hasSleeves = garmentMode !== "classic_minimal";

  // 1. Optional reflection (only if explicitly requested in cel_outlined mode)
  if (opts.drawReflection === true) {
    drawFloorReflection(ctx, sk, "cel_outlined", opts.action, opts.tSec, garmentMode);
  }

  // 2. Grounded contact shadow & floor staging props
  drawGroundShadow(ctx, sk, opts.action);
  if (prop === "prayer_mat") {
    drawPrayerMat(ctx, sk, "cel_outlined");
  }
  if (opts.action === "sit_bench_wait") {
    drawDepartureBench(ctx, sk, "cel_outlined", "back");
  }

  // 3. Back arm / draped thobe sleeve
  if (hasSleeves) {
    drawDrapedThobeSleeve(ctx, sk.backShoulder, sk.backElbow, sk.backHand, sk, opts, true);
  } else {
    drawCelTwoBoneLimb(
      ctx,
      sk.backShoulder,
      sk.backElbow,
      sk.backHand,
      sk.armShoulderR,
      sk.armElbowR,
      sk.armHandR,
      ow,
      CEL_PALETTE.backFill,
      CEL_PALETTE.backShadow,
      CEL_PALETTE.backHighlight,
      sk.facing,
    );
  }

  // 4. Back-hand props (briefcase / phone)
  if (prop === "briefcase" || prop === "umbrella_briefcase") {
    drawBriefcase(ctx, sk.backHand, sk, "cel_outlined");
  }
  if (prop === "phone_distraction") {
    drawPhoneDistraction(ctx, sk.backHand, sk, opts.tSec, "cel_outlined");
  }

  const cleanMatSock =
    prop === "prayer_mat" ||
    isSabrSalahAction(opts.action) ||
    opts.action === "read_mushaf";
  const shinStartT = lerp(0.45, 0.28, clamp01(sk.kneelBlend));

  // 5. Back leg & footwear cap
  drawCelFootwear(ctx, sk.backAnkle, sk.backHeel, sk.backToe, sk.footRadius, ow, true, cleanMatSock);
  if (isFlowingThobe) {
    const backUpperShin = lerpVec(sk.backKnee, sk.backAnkle, shinStartT);
    drawCelTwoBoneLimb(
      ctx,
      backUpperShin,
      lerpVec(backUpperShin, sk.backAnkle, 0.5),
      sk.backAnkle,
      sk.legKneeR * 0.92,
      sk.legAnkleR * 1.04,
      sk.legAnkleR,
      ow,
      CEL_PALETTE.backFill,
      CEL_PALETTE.backShadow,
      CEL_PALETTE.backHighlight,
      sk.facing,
    );
  } else if (isTravelTunic) {
    drawCelTwoBoneLimb(
      ctx,
      sk.backHip,
      sk.backKnee,
      sk.backAnkle,
      sk.legHipR * 1.22,
      sk.legKneeR * 1.24,
      sk.legAnkleR * 1.14,
      ow,
      "#232C3D",
      "#151B27",
      "#3B4963",
      sk.facing,
    );
  } else {
    drawCelTwoBoneLimb(
      ctx,
      sk.backHip,
      sk.backKnee,
      sk.backAnkle,
      sk.legHipR,
      sk.legKneeR,
      sk.legAnkleR,
      ow,
      CEL_PALETTE.backFill,
      CEL_PALETTE.backShadow,
      CEL_PALETTE.backHighlight,
      sk.facing,
    );
  }

  // Bench seat plank behind front thigh & torso when sitting
  if (opts.action === "sit_bench_wait") {
    drawDepartureBench(ctx, sk, "cel_outlined", "seat");
  }

  // 6. Front leg & garment (flowing_thobe vs travel_tunic vs classic_minimal)
  if (isFlowingThobe) {
    if (prop === "burden_stone" && opts.action !== "set_down_burden_relief") {
      drawBurdenStone(ctx, sk, "cel_outlined", opts.action);
    }
    drawCelFootwear(ctx, sk.frontAnkle, sk.frontHeel, sk.frontToe, sk.footRadius, ow, false, cleanMatSock);
    const frontUpperShin = lerpVec(sk.frontKnee, sk.frontAnkle, shinStartT);
    drawCelTwoBoneLimb(
      ctx,
      frontUpperShin,
      lerpVec(frontUpperShin, sk.frontAnkle, 0.5),
      sk.frontAnkle,
      sk.legKneeR * 0.94,
      sk.legAnkleR * 1.05,
      sk.legAnkleR,
      ow,
      CEL_PALETTE.frontFill,
      CEL_PALETTE.frontShadow,
      CEL_PALETTE.frontHighlight,
      sk.facing,
    );
    drawFlowingThobeGarment(ctx, sk, opts);
  } else if (isTravelTunic) {
    // Full two-bone modest dark-slate sirwal trouser leg drawn BEFORE knee-length jubbah tunic
    drawCelFootwear(ctx, sk.frontAnkle, sk.frontHeel, sk.frontToe, sk.footRadius, ow, false, cleanMatSock);
    drawCelTwoBoneLimb(
      ctx,
      sk.frontHip,
      sk.frontKnee,
      sk.frontAnkle,
      sk.legHipR * 1.24,
      sk.legKneeR * 1.26,
      sk.legAnkleR * 1.16,
      ow,
      "#2E3A50",
      "#1B2435",
      "#4B5D7C",
      sk.facing,
    );
    if (prop === "burden_stone" && opts.action !== "set_down_burden_relief") {
      drawBurdenStone(ctx, sk, "cel_outlined", opts.action);
    }
    drawTravelTunicGarment(ctx, sk, opts);
  } else {
    if (prop === "burden_stone" && opts.action !== "set_down_burden_relief") {
      drawBurdenStone(ctx, sk, "cel_outlined", opts.action);
    }
    drawCelTwoBoneLimb(
      ctx,
      sk.pelvis,
      sk.chest,
      sk.shoulder,
      sk.torsoPelvisR,
      sk.torsoChestR,
      sk.torsoShoulderR,
      ow,
      CEL_PALETTE.frontFill,
      CEL_PALETTE.frontShadow,
      CEL_PALETTE.frontHighlight,
      sk.facing,
    );
  }

  // Subtle neck collar connector (keeps head gracefully seated on torso)
  ctx.beginPath();
  appendTaperedCapsule(
    ctx,
    sk.shoulder,
    sk.torsoShoulderR * 0.56 + ow,
    sk.neckBase,
    sk.torsoShoulderR * 0.48 + ow,
  );
  ctx.fillStyle = INK_COLOR;
  ctx.fill();
  ctx.beginPath();
  appendTaperedCapsule(
    ctx,
    sk.shoulder,
    sk.torsoShoulderR * 0.56,
    sk.neckBase,
    sk.torsoShoulderR * 0.48,
  );
  ctx.fillStyle = CEL_PALETTE.frontShadow;
  ctx.fill();

  // 7-8. Faceless Cel-Shaded Head + Fitted Dome Kufi Cap (drawn after front arm on climb_burden so raised sleeve never crosses face!)
  const drawCelHeadAndKufi = () => {
    ctx.save();
    ctx.translate(sk.headCenter.x, sk.headCenter.y);
    ctx.rotate(sk.headAngleWorld);

    // Base fill
    ctx.beginPath();
    ctx.ellipse(0, 0, sk.headRx, sk.headRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = CEL_PALETTE.frontFill;
    ctx.fill();

    // Directional cel shading clipped cleanly inside head ellipse
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, sk.headRx, sk.headRy, 0, 0, Math.PI * 2);
    ctx.clip();

    // Cool crescent shadow on rear/lower side
    ctx.fillStyle = CEL_PALETTE.frontShadow;
    ctx.beginPath();
    ctx.ellipse(0, 0, sk.headRx * 1.05, sk.headRy * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lit primary dome shifted toward key light (front-upper) with warm ambient blend
    const headDomeGrad = ctx.createRadialGradient(
      sk.facing * sk.headRx * 0.34,
      -sk.headRy * 0.24,
      sk.headRx * 0.08,
      sk.facing * sk.headRx * 0.16,
      -sk.headRy * 0.10,
      sk.headRx * 1.15,
    );
    headDomeGrad.addColorStop(0, "#FFFDF7");
    headDomeGrad.addColorStop(0.56, CEL_PALETTE.frontFill);
    headDomeGrad.addColorStop(1, CEL_PALETTE.frontShadow);
    ctx.fillStyle = headDomeGrad;
    ctx.beginPath();
    ctx.ellipse(
      sk.facing * sk.headRx * 0.24,
      -sk.headRy * 0.16,
      sk.headRx * 0.96,
      sk.headRy * 0.94,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();

    // Warm golden edge rim arc catching lantern / dawn ambient light on outer front temple (0 dark pixels!)
    ctx.strokeStyle = "rgba(255, 232, 168, 0.52)";
    ctx.lineWidth = Math.max(2.2, 3.2 * sk.scale);
    ctx.lineCap = "round";
    ctx.beginPath();
    if (sk.facing > 0) {
      ctx.ellipse(0, 0, sk.headRx - 1.6 * sk.scale, sk.headRy - 1.6 * sk.scale, 0, -Math.PI * 0.42, Math.PI * 0.22);
    } else {
      ctx.ellipse(0, 0, sk.headRx - 1.6 * sk.scale, sk.headRy - 1.6 * sk.scale, 0, Math.PI * 0.78, Math.PI * 1.42);
    }
    ctx.stroke();

    // Subtle specular highlight sheen on front-upper temple
    ctx.beginPath();
    ctx.ellipse(
      sk.facing * sk.headRx * 0.46,
      -sk.headRy * 0.28,
      sk.headRx * 0.22,
      sk.headRy * 0.30,
      sk.facing * -0.25,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = "rgba(255, 255, 255, 0.56)";
    ctx.fill();
    ctx.restore();

    // Crisp outer ink outline around head
    ctx.beginPath();
    ctx.ellipse(0, 0, sk.headRx, sk.headRy, 0, 0, Math.PI * 2);
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = ow;
    ctx.stroke();
    ctx.restore();

    // 8. Fitted Dome Kufi Cap
    drawKufiCap(ctx, sk, kufiColor, "cel_outlined");
  };

  if (opts.action !== "climb_burden") {
    drawCelHeadAndKufi();
  }

  // 9. Front leg when classic_minimal mode is explicitly selected
  if (garmentMode === "classic_minimal") {
    drawCelFootwear(ctx, sk.frontAnkle, sk.frontHeel, sk.frontToe, sk.footRadius, ow, false, cleanMatSock);
    drawCelTwoBoneLimb(
      ctx,
      sk.frontHip,
      sk.frontKnee,
      sk.frontAnkle,
      sk.legHipR,
      sk.legKneeR,
      sk.legAnkleR,
      ow,
      CEL_PALETTE.frontFill,
      CEL_PALETTE.frontShadow,
      CEL_PALETTE.frontHighlight,
      sk.facing,
    );
  }

  // 10. Mid-layer held & interactive props (behind front hand grip)
  if (prop === "glowing_light") {
    drawGlowingLight(ctx, sk, opts.tSec, voice, "cel_outlined");
  }
  if (prop === "suitcase") {
    drawSuitcase(ctx, sk.frontHand, sk, "cel_outlined");
  }
  if (prop === "mushaf") {
    drawMushafAndRehal(
      ctx,
      sk,
      opts.tSec,
      voice,
      "cel_outlined",
      opts.action === "read_mushaf",
    );
  }
  if (prop === "umbrella_briefcase" || prop === "umbrella_only") {
    drawUmbrella(ctx, sk.frontHand, sk, "cel_outlined", "shaft");
  }
  if (prop === "wudu_basin") {
    drawWuduBasinProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "sadaqah_box") {
    drawSadaqahBoxProp(ctx, sk, opts.tSec, opts.beatProgress01, "cel_outlined");
  }
  if (prop === "brother_companion") {
    drawBrotherCompanionProp(ctx, sk, opts.tSec, opts.beatProgress01, "cel_outlined");
  }
  if (prop === "scholar_desk") {
    drawScholarDeskProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "walking_staff") {
    drawWalkingStaffProp(ctx, sk, "cel_outlined");
  }
  if (prop === "hospitality_tray") {
    drawHospitalityTrayProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "olive_sapling") {
    drawOliveSaplingProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "dates_bowl") {
    drawDatesBowlProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_astrolabe") {
    drawBrassAstrolabeProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "well_bucket") {
    drawWellBucketProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "courtyard_broom") {
    drawCourtyardBroomProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "mizan_scale") {
    drawMizanScaleProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "standing_stone_lantern") {
    drawStandingStoneLanternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "clay_water_pitcher") {
    drawClayWaterPitcherProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "manuscript_folio") {
    drawManuscriptFolioProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "rolled_prayer_mat") {
    drawRolledPrayerMatProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_lantern_stand") {
    drawBrassLanternStandProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "qibla_compass") {
    drawQiblaCompassProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "olive_harvest_basket") {
    drawOliveHarvestBasketProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_rahle_stand") {
    drawCarvedRahleStandProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "warm_bread_basket") {
    drawWarmBreadBasketProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "mason_trowel_stone") {
    drawMasonTrowelStoneProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "scholar_book_stack") {
    drawScholarBookStackProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "parchment_scroll") {
    drawParchmentScrollProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "stone_sundial_plinth") {
    drawStoneSundialPlinthProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "qalam_ink_tray") {
    drawQalamInkTrayProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "woven_bread_cloth") {
    drawWovenBreadClothProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "copper_watering_can") {
    drawCopperWateringCanProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "parchment_scroll_tube") {
    drawParchmentScrollTubeProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "hooked_courtyard_lantern") {
    drawHookedCourtyardLanternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "woven_palm_mat_loom") {
    drawWovenPalmMatLoomProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_watering_can") {
    drawBrassWateringCanProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "leather_travel_satchel") {
    drawLeatherTravelSatchelProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "elevated_brass_lantern") {
    drawElevatedBrassLanternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "folded_linen_thobe") {
    drawFoldedLinenThobeProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "traveler_water_flask") {
    drawTravelerWaterFlaskProp(ctx, sk, opts.tSec, opts.beatProgress01, "cel_outlined");
  }
  if (prop === "elder_companion_cane") {
    drawElderCompanionCaneProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "scholar_study_lamp") {
    drawScholarStudyLampProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "date_palm_sprout_bed") {
    drawDatePalmSproutBedProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "hanging_arch_scroll") {
    drawHangingArchScrollProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "threshold_stone_brush") {
    drawThresholdStoneBrushProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_sanctuary_knocker") {
    drawCarvedSanctuaryKnockerProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "damascus_buckler_shield") {
    drawDamascusBucklerShieldProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "broken_iron_shackles") {
    drawBrokenIronShacklesProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_water_goblet") {
    drawBrassWaterGobletProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "neatly_aligned_sandals") {
    drawNeatlyAlignedSandalsProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "pedestal_beacon_lantern") {
    drawPedestalBeaconLanternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "mashrabiya_shutter_frame") {
    drawMashrabiyaShutterFrameProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_ewer_cup") {
    drawBrassEwerCupProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "olive_pruning_branch") {
    drawOlivePruningBranchProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "geometric_divider_slate") {
    drawGeometricDividerSlateProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "engraved_astrolabe_cloth") {
    drawEngravedAstrolabeClothProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_arch_key") {
    drawBrassArchKeyProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "dusty_travel_cloak") {
    drawDustyTravelCloakProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_scroll_table") {
    drawBrassScrollTableProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "crescent_lantern_staff") {
    drawCrescentLanternStaffProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "copper_herbal_bowl") {
    drawCopperHerbalBowlProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_waystone_pillar") {
    drawCarvedWaystonePillarProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "swinging_brass_fanous") {
    drawSwingingBrassFanousProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "clay_oil_lamp_jug") {
    drawClayOilLampJugProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "woven_fig_basket") {
    drawWovenFigBasketProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "windbreak_olive_sapling") {
    drawWindbreakOliveSaplingProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_courtyard_brazier") {
    drawBrassCourtyardBrazierProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "cedar_amanah_chest") {
    drawCedarAmanahChestProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "desert_waymarker_stone") {
    drawDesertWaymarkerStoneProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_keystone_block") {
    drawCarvedKeystoneBlockProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "stone_water_trough") {
    drawStoneWaterTroughProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "mihrab_prayer_sajjadah") {
    drawMihrabPrayerSajjadahProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "cedar_manuscript_chest") {
    drawCedarManuscriptChestProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "pomegranate_bough_trellis") {
    drawPomegranateBoughTrellisProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "palm_frond_sweeper") {
    drawPalmFrondSweeperProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "woven_saff_carpet") {
    drawWovenSaffCarpetProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "wrapped_mercy_bundle") {
    drawWrappedMercyBundleProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "chained_mihrab_lamp") {
    drawChainedMihrabLampProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_limestone_tablet") {
    drawCarvedLimestoneTabletProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "stone_sapling_guard") {
    drawStoneSaplingGuardProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "dawn_brass_lantern") {
    drawDawnBrassLanternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_well_pulley") {
    drawCarvedWellPulleyProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "chained_brass_qandil") {
    drawChainedBrassQandilProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "angled_calligraphy_desk") {
    drawAngledCalligraphyDeskProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "woven_grain_measure") {
    drawWovenGrainMeasureProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "cedar_tent_mallet") {
    drawCedarTentMalletProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "wind_guarded_lantern") {
    drawWindGuardedLanternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "folded_mihrab_sajjadah") {
    drawFoldedMihrabSajjadahProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_bakhoor_mabkhara") {
    drawBrassBakhoorMabkharaProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "limestone_chisel_plinth") {
    drawLimestoneChiselPlinthProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "tiered_lantern_steps") {
    drawTieredLanternStepsProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "wax_sealed_parchment") {
    drawWaxSealedParchmentProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "octagonal_marble_basin") {
    drawOctagonalMarbleBasinProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_wick_trimmer_lamp") {
    drawBrassWickTrimmerLampProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "earthen_honey_vessel") {
    drawEarthenHoneyVesselProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "cedar_scroll_case") {
    drawCedarScrollCaseProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "olivewood_travel_staff") {
    drawOlivewoodTravelStaffProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_date_platter") {
    drawBrassDatePlatterProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_qibla_dial") {
    drawCarvedQiblaDialProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "folded_sajjadah_bundle") {
    drawFoldedSajjadahBundleProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "courtyard_water_spout") {
    drawCourtyardWaterSpoutProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "wooden_dhikr_plaque") {
    drawWoodenDhikrPlaqueProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "fig_courtyard_trellis") {
    drawFigCourtyardTrellisProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_crescent_lantern") {
    drawBrassCrescentLanternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "inlaid_cedar_rahle") {
    drawInlaidCedarRahleProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_cedar_misbaha_hook") {
    drawCarvedCedarMisbahaHookProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "silver_rosewater_qumqum") {
    drawSilverRosewaterQumqumProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "pomegranate_arch_pruner") {
    drawPomegranateArchPrunerProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "engraved_brass_reticle") {
    drawEngravedBrassReticleProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "crescent_courtyard_staff") {
    drawCrescentCourtyardStaffProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "glazed_ceramic_hospitality_bowl") {
    drawGlazedCeramicHospitalityBowlProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "copper_rosewater_ewer") {
    drawCopperRosewaterEwerProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_dome_finial") {
    drawBrassDomeFinialProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "embroidered_saff_runner") {
    drawEmbroideredSaffRunnerProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "woven_pomegranate_basket") {
    drawWovenPomegranateBasketProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "engraved_brass_tablet") {
    drawEngravedBrassTabletProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "stone_arch_lantern") {
    drawStoneArchLanternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "engraved_brass_astrolabe") {
    drawEngravedBrassAstrolabeProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "copper_watering_ewer") {
    drawCopperWateringEwerProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "loom_shuttle_sajjadah") {
    drawLoomShuttleSajjadahProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "pulley_courtyard_fanous") {
    drawPulleyCourtyardFanousProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_merchant_mizan") {
    drawBrassMerchantMizanProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "stone_terrace_sapling") {
    drawStoneTerraceSaplingProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_mihrab_qandil") {
    drawCarvedMihrabQandilProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "woven_emerald_saff_runner") {
    drawWovenEmeraldSaffRunnerProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "hammered_copper_ibrik_basin") {
    drawHammeredCopperIbrikBasinProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "cedar_codex_lectern") {
    drawCedarCodexLecternProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "arched_stone_cistern_pulley") {
    drawArchedStoneCisternPulleyProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "arched_jasmine_trellis") {
    drawArchedJasmineTrellisProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "striped_courtyard_canopy") {
    drawStripedCourtyardCanopyProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "pierced_brass_qandil_bowl") {
    drawPiercedBrassQandilBowlProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "tied_burlap_sadaqah_sack") {
    drawTiedBurlapSadaqahSackProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_mason_dividers") {
    drawBrassMasonDividersProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "ceramic_basin_lamp") {
    drawCeramicBasinLampProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "pocket_brass_qibla_dial") {
    drawPocketBrassQiblaDialProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "cedar_mihrab_lattice") {
    drawCedarMihrabLatticeProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_courtyard_samovar") {
    drawBrassCourtyardSamovarProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "illuminated_library_codex") {
    drawIlluminatedLibraryCodexProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "octagonal_marble_shadirvan") {
    drawOctagonalMarbleShadirvanProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "archway_fajr_beacon") {
    drawArchwayFajrBeaconProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "tied_linen_sadaqah_parcel") {
    drawTiedLinenSadaqahParcelProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_cedar_mashrabiya_panel") {
    drawCarvedCedarMashrabiyaPanelProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "leather_courtyard_sabil_skin") {
    drawLeatherCourtyardSabilSkinProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "spouts_copper_oil_cruet") {
    drawSpoutsCopperOilCruetProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "stepped_limestone_lantern_row") {
    drawSteppedLimestoneLanternRowProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_walnut_scroll_desk") {
    drawCarvedWalnutScrollDeskProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "woven_palm_shade_frame") {
    drawWovenPalmShadeFrameProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_mihrab_candelabra") {
    drawBrassMihrabCandelabraProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "palm_courtyard_broom_long") {
    drawPalmCourtyardBroomLongProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_dates_hospitality_tray") {
    drawBrassDatesHospitalityTrayProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "stone_brass_qibla_dial") {
    drawStoneBrassQiblaDialProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "emerald_sanctuary_curtain") {
    drawEmeraldSanctuaryCurtainProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "terracotta_charity_amphora") {
    drawTerracottaCharityAmphoraProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "embroidered_mihrab_banner") {
    drawEmbroideredMihrabBannerProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "chased_zamzam_pitcher") {
    drawChasedZamzamPitcherProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "cedar_minbar_workbench") {
    drawCedarMinbarWorkbenchProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "fluted_brass_courtyard_brazier") {
    drawFlutedBrassCourtyardBrazierProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "terracotta_olive_graft_planter") {
    drawTerracottaOliveGraftPlanterProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "inlaid_marble_qibla_pedestal") {
    drawInlaidMarbleQiblaPedestalProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "copper_imaret_soup_ladle") {
    drawCopperImaretSoupLadleProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "al_jazari_clepsydra_basin") {
    drawAlJazariClepsydraBasinProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "carved_cedar_rosette_panel") {
    drawCarvedCedarRosettePanelProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "gilded_tapestry_shuttle_frame") {
    drawGildedTapestryShuttleFrameProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "stone_olive_oil_cruet") {
    drawStoneOliveOilCruetProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "brass_iftar_hospitality_tray") {
    drawBrassIftarHospitalityTrayProp(ctx, sk, opts.tSec, "cel_outlined");
  }
  if (prop === "burden_stone" && opts.action === "set_down_burden_relief") {
    drawBurdenStone(ctx, sk, "cel_outlined", opts.action);
  }

  // 11. Front arm / draped thobe sleeve & smooth rounded fingerless hand
  if (hasSleeves) {
    drawDrapedThobeSleeve(ctx, sk.frontShoulder, sk.frontElbow, sk.frontHand, sk, opts, false);
  } else {
    drawCelTwoBoneLimb(
      ctx,
      sk.frontShoulder,
      sk.frontElbow,
      sk.frontHand,
      sk.armShoulderR,
      sk.armElbowR,
      sk.armHandR,
      ow,
      CEL_PALETTE.frontFill,
      CEL_PALETTE.frontShadow,
      CEL_PALETTE.frontHighlight,
      sk.facing,
    );
  }

  if (opts.action === "climb_burden") {
    drawCelHeadAndKufi();
  }

  // 12. Foreground props (domed burnt-orange umbrella canopy & glowing brass lantern)
  if (prop === "umbrella_briefcase" || prop === "umbrella_only") {
    drawUmbrella(ctx, sk.frontHand, sk, "cel_outlined", "canopy");
  }
  if (prop === "lantern") {
    drawLantern(ctx, sk.frontHand, sk, opts.tSec, voice, "cel_outlined");
  }
}

// ============================================================================
// PUBLIC EXPORTED API
// ============================================================================

/**
 * Pure kinematic solver exported for 60fps biomechanical & Salafi Salah fiqh verification tests.
 */
export function solveSabr2DStickmanSkeleton(opts: Sabr2DActorDrawOptions): Sabr2DSolvedSkeleton {
  const safeScale = Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
  const safeOpts: Sabr2DActorDrawOptions = {
    ...opts,
    scale: safeScale,
    facing: opts.facing === -1 ? -1 : 1,
    tSec: Number.isFinite(opts.tSec) ? opts.tSec : 0,
    beatProgress01: clamp01(Number.isFinite(opts.beatProgress01) ? opts.beatProgress01 : 0),
    voiceEnergy: clamp01(Number.isFinite(opts.voiceEnergy ?? 0) ? (opts.voiceEnergy ?? 0) : 0),
  };
  const prop = resolveProp(safeOpts.action, safeOpts.prop);
  const pose = buildActionPose(
    safeOpts.action,
    safeOpts.tSec,
    safeOpts.beatProgress01,
    safeOpts.voiceEnergy ?? 0,
    safeOpts.walkCycle,
    safeOpts.leanOverride,
    prop,
  );
  return computeWorldSkeleton(pose, safeOpts);
}

/**
 * Draws a single 2D articulated faceless Sabr Stories stickman actor with exact ground-locking
 * to `opts.floorY`, procedural 60fps animation, Kufi cap, and cel-shaded props.
 */
export function drawSabr2DStickman(ctx: any, opts: Sabr2DActorDrawOptions): void {
  if (!ctx || !opts) return;
  const safeScale = Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
  const safeOpts: Sabr2DActorDrawOptions = {
    ...opts,
    scale: safeScale,
    facing: opts.facing === -1 ? -1 : 1,
    tSec: Number.isFinite(opts.tSec) ? opts.tSec : 0,
    beatProgress01: clamp01(Number.isFinite(opts.beatProgress01) ? opts.beatProgress01 : 0),
    voiceEnergy: clamp01(Number.isFinite(opts.voiceEnergy ?? 0) ? (opts.voiceEnergy ?? 0) : 0),
  };

  const prop = resolveProp(safeOpts.action, safeOpts.prop);
  const kufiColor: Sabr2DKufiColor =
    safeOpts.kufiColor ?? (safeOpts.style === "cel_outlined" ? "gold" : "none");

  const pose = buildActionPose(
    safeOpts.action,
    safeOpts.tSec,
    safeOpts.beatProgress01,
    safeOpts.voiceEnergy ?? 0,
    safeOpts.walkCycle,
    safeOpts.leanOverride,
    prop,
  );
  const sk = computeWorldSkeleton(pose, safeOpts);

  ctx.save();
  try {
    if (safeOpts.style === "void_glow") {
      drawVoidGlowActor(ctx, sk, safeOpts, prop, kufiColor);
    } else {
      drawCelOutlinedActor(ctx, sk, safeOpts, prop, kufiColor);
    }
  } finally {
    ctx.restore();
  }
}

/**
 * Draws a synchronized congregational Islamic prayer row (saff) of faceless Sabr Stories
 * stickmen standing in humble Qiyam or moving harmoniously through Salah (Ruku -> Qawmah -> Sujood).
 */
export function drawSabr2DPrayerRow(
  ctx: any,
  opts: {
    centerX: number;
    floorY: number;
    scale: number;
    tSec: number;
    style: Sabr2DRenderStyle;
    count?: number;
    beatProgress01?: number;
    action?:
      | "stand_humble"
      | "salah_ruku_sujood"
      | "salah_qiyam"
      | "salah_ruku"
      | "salah_sujood"
      | "salah_jalsah";
    kufiColors?: Sabr2DKufiColor[];
  },
): void {
  if (!ctx || !opts) return;

  const count = clamp(Math.round(opts.count ?? 5), 1, 15);
  const scale = Number.isFinite(opts.scale) && opts.scale > 0 ? opts.scale : 1;
  const tSec = Number.isFinite(opts.tSec) ? opts.tSec : 0;
  const action = opts.action ?? "stand_humble";
  const defaultKufis: Sabr2DKufiColor[] =
    opts.style === "cel_outlined"
      ? ["gold", "teal", "emerald", "terracotta", "gold"]
      : ["none"];
  const kufiPalette =
    opts.kufiColors && opts.kufiColors.length > 0 ? opts.kufiColors : defaultKufis;

  // Shoulder-to-shoulder authentic saff spacing (generously spaced during ruku/sujood so heads never overlap)
  const spacing = (isSabrSalahAction(action) ? 228 : 104) * scale;
  const totalWidth = (count - 1) * spacing;
  const startX = opts.centerX - totalWidth * 0.5;

  // Continuous congregational mosque saff carpet strip along floorY
  ctx.save();
  const carpetHalfW = totalWidth * 0.5 + 110 * scale;
  const carpetH = 16 * scale;
  const topY = opts.floorY - carpetH * 0.55;
  const botY = opts.floorY + carpetH * 0.45;

  if (opts.style === "cel_outlined") {
    ctx.beginPath();
    ctx.moveTo(opts.centerX - carpetHalfW * 0.94, topY);
    ctx.lineTo(opts.centerX + carpetHalfW * 0.94, topY);
    ctx.lineTo(opts.centerX + carpetHalfW, botY);
    ctx.lineTo(opts.centerX - carpetHalfW, botY);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, topY, 0, botY);
    grad.addColorStop(0, "#1A6B49");
    grad.addColorStop(1, "#10452E");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = INK_COLOR;
    ctx.lineWidth = Math.max(1.8, 2.4 * scale);
    ctx.stroke();

    // Golden saff alignment line running across the carpet
    ctx.beginPath();
    ctx.moveTo(opts.centerX - carpetHalfW * 0.91, topY + 4 * scale);
    ctx.lineTo(opts.centerX + carpetHalfW * 0.91, topY + 4 * scale);
    ctx.strokeStyle = "#E0B44E";
    ctx.lineWidth = Math.max(1.2, 2.0 * scale);
    ctx.stroke();
  } else {
    // Subtle luminous floor horizon line for void_glow congregation
    const lineGrad = ctx.createLinearGradient(
      opts.centerX - carpetHalfW,
      opts.floorY,
      opts.centerX + carpetHalfW,
      opts.floorY,
    );
    lineGrad.addColorStop(0, "rgba(255, 255, 255, 0.0)");
    lineGrad.addColorStop(0.2, "rgba(255, 255, 255, 0.22)");
    lineGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.34)");
    lineGrad.addColorStop(0.8, "rgba(255, 255, 255, 0.22)");
    lineGrad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = Math.max(1.0, 1.6 * scale);
    ctx.beginPath();
    ctx.moveTo(opts.centerX - carpetHalfW, opts.floorY);
    ctx.lineTo(opts.centerX + carpetHalfW, opts.floorY);
    ctx.stroke();
  }
  ctx.restore();

  // Synchronize congregation to the Imam's exact beatProgress01 when provided (zero pillar mismatch!)
  const hasSyncedProgress =
    typeof opts.beatProgress01 === "number" && Number.isFinite(opts.beatProgress01);
  const baseBeat = hasSyncedProgress ? clamp(opts.beatProgress01!, 0, 1) : (tSec % 10.0) / 10.0;
  // Deterministic subtle height variations per worshipper (zero randomness)
  const heightFactors = [0.96, 1.02, 1.0, 0.98, 1.03, 0.97, 1.01];

  // Draw from back-to-front (facing right toward the Imam & Qibla)
  for (let i = 0; i < count; i++) {
    const x = startX + i * spacing;
    const hFactor = heightFactors[i % heightFactors.length];
    const phaseLag = hasSyncedProgress ? (count - 1 - i) * 0.006 : i * 0.015;
    const localBeat = hasSyncedProgress
      ? clamp(baseBeat - phaseLag, 0, 1)
      : ((baseBeat - phaseLag) % 1 + 1) % 1;
    const kufiColor = kufiPalette[i % kufiPalette.length];

    drawSabr2DStickman(ctx, {
      x,
      floorY: opts.floorY,
      scale: scale * hFactor,
      facing: 1,
      tSec: hasSyncedProgress ? tSec : tSec + i * 0.27,
      beatProgress01: localBeat,
      style: opts.style,
      action,
      prop: "none", // Shared congregation carpet already drawn underneath
      kufiColor,
      drawReflection: opts.style === "void_glow",
    });
  }
}

// ============================================================================
// 100% LIVE PARAMETRIC 2-BONE IK KINEMATIC ACTOR (ZERO PRE-RECORDED ACTIONS!)
// ============================================================================

export interface Sabr2DLiveHandTarget {
  /** Local forward/back offset from shoulder in unscaled rig units (+dx = forward in facing dir) */
  dx?: number;
  /** Local vertical offset from shoulder in unscaled rig units (-dy = up, +dy = down) */
  dy?: number;
  /** Optional exact canvas world X target (overrides dx when finite) */
  worldX?: number;
  /** Optional exact canvas world Y target (overrides dy when finite) */
  worldY?: number;
  /** Elbow bend direction: -1 = natural human arm bend, +1 = inverted */
  elbowBend?: 1 | -1;
}

export interface Sabr2DLiveKinematicPose {
  locomotion?:
    | "stand"
    | "walk"
    | "kneel"
    | "sit"
    | "salah_qiyam"
    | "salah_ruku"
    | "salah_sujood"
    | "salah_jalsah";
  /** Continuous 0..1 crouch/bend amount for stand/walk/kneel */
  crouch?: number;
  /** Seat height above floor (0 = seated on floor/rug, 48..82 = bench/chair) when locomotion === "sit" */
  seatHeight?: number;
  /** Foot stance spread in local units (default 22) */
  strideSpread?: number;
  /** Spine lean in radians (+ = lean forward, - = lean slightly back; safely clamped) */
  torsoLean?: number;
  /** Head tilt/pitch in radians (+ = look down, - = look up toward sky; safely clamped) */
  headTilt?: number;
  /** Live 2-bone IK target for front (lead) hand */
  frontHand?: Sabr2DLiveHandTarget;
  /** Live 2-bone IK target for back (off) hand */
  backHand?: Sabr2DLiveHandTarget;
  /** Optional zero-slip walk span & cadence when locomotion === "walk" */
  walk?: {
    startX?: number;
    endX?: number;
    stepHz?: number;
  };
}

export interface Sabr2DLiveActorAnchors {
  x: number;
  floorY: number;
  scale: number;
  facing: 1 | -1;
  head: { x: number; y: number; r: number };
  shoulder: { x: number; y: number };
  chest: { x: number; y: number };
  pelvis: { x: number; y: number };
  frontHand: { x: number; y: number };
  backHand: { x: number; y: number };
  frontAnkle: { x: number; y: number };
  backAnkle: { x: number; y: number };
}

/**
 * Live-coded hands may never go more than ~60 local px above the shoulder line (face/chin level for a
 * dua gesture) — no "hands up over the head" glitches from AI-written dy/worldY targets.
 */
const MAX_HAND_RAISE_ABOVE_SHOULDER = -60;
function limitHandRaise(target: Vec2, shoulder: Vec2): Vec2 {
  return { x: target.x, y: Math.max(target.y, shoulder.y + MAX_HAND_RAISE_ABOVE_SHOULDER) };
}

/**
 * Solves and renders a 100% live-choreographed faceless Sabr 2D character directly from
 * continuous mathematical pose parameters (zero canned/recorded action presets required),
 * while guaranteeing:
 *   - 100% Salafi faceless silhouette (0 eyes, 0 nose, 0 mouth, 0 ears, 0 fingers)
 *   - 0.000000 px foot-slip biomechanical 2-bone IK walking when `locomotion === "walk"`
 *   - Authentic Bukhari 822 Sunnah Salah alignment when `locomotion` is `salah_*`
 *   - Sub-pixel world/local 2-bone IK hand targeting returning exact joint anchors for live props
 */
export function drawSabr2DLiveKinematicActor(
  ctx: any,
  opts: {
    x: number;
    floorY: number;
    scale: number;
    facing?: 1 | -1;
    tSec: number;
    beatProgress01: number;
    beatDurationSec?: number;
    voiceEnergy?: number;
    style?: Sabr2DRenderStyle;
    kufiColor?: Sabr2DKufiColor;
    garmentColor?: Sabr2DGarmentColor;
    garmentMode?: Sabr2DGarmentMode;
    drawReflection?: boolean;
    suppressPrayerMat?: boolean;
    pose: Sabr2DLiveKinematicPose;
  },
): Sabr2DLiveActorAnchors {
  const s = Math.max(0.15, Math.min(2.6, Number.isFinite(opts.scale) ? opts.scale : 1));
  const facing: 1 | -1 = opts.facing === -1 ? -1 : 1;
  const t = Number.isFinite(opts.tSec) ? opts.tSec : 0;
  const p = clamp01(Number.isFinite(opts.beatProgress01) ? opts.beatProgress01 : 0);
  const dur = Math.max(1.0, Number.isFinite(opts.beatDurationSec) ? (opts.beatDurationSec as number) : 3.2);
  const voice = clamp01(Number.isFinite(opts.voiceEnergy ?? 0) ? (opts.voiceEnergy ?? 0) : 0);
  const style: Sabr2DRenderStyle = opts.style === "void_glow" ? "void_glow" : "cel_outlined";
  const kufiColor: Sabr2DKufiColor =
    opts.kufiColor ?? (style === "cel_outlined" ? "gold" : "none");
  const live = opts.pose || {};
  const loco = live.locomotion || "stand";

  // 1. Authentic Sunnah Salah pillars use exact Fiqh-locked bone trajectories
  if (
    loco === "salah_qiyam" ||
    loco === "salah_ruku" ||
    loco === "salah_sujood" ||
    loco === "salah_jalsah"
  ) {
    const salahProp: Sabr2DPropId = opts.suppressPrayerMat ? "none" : "prayer_mat";
    const salahOpts: Sabr2DActorDrawOptions = {
      x: opts.x,
      floorY: opts.floorY,
      scale: s,
      facing,
      tSec: t,
      beatProgress01: p,
      style,
      action: loco,
      prop: salahProp,
      kufiColor,
      garmentColor: opts.garmentColor,
      garmentMode: "flowing_thobe",
      voiceEnergy: voice,
      drawReflection: opts.drawReflection,
    };
    const salahPose = buildActionPose(loco, t, p, voice, undefined, undefined, salahProp);
    const sk = computeWorldSkeleton(salahPose, salahOpts);
    if (ctx) {
      ctx.save();
      try {
        if (style === "void_glow") drawVoidGlowActor(ctx, sk, salahOpts, salahProp, kufiColor);
        else drawCelOutlinedActor(ctx, sk, salahOpts, salahProp, kufiColor);
      } finally {
        ctx.restore();
      }
    }
    return {
      x: opts.x,
      floorY: opts.floorY,
      scale: s,
      facing,
      head: { x: sk.headCenter.x, y: sk.headCenter.y, r: Math.max(sk.headRx, sk.headRy) },
      shoulder: sk.shoulder,
      chest: sk.chest,
      pelvis: sk.pelvis,
      frontHand: sk.frontHand,
      backHand: sk.backHand,
      frontAnkle: sk.frontAnkle,
      backAnkle: sk.backAnkle,
    };
  }

  // 2. Parametric Live Kinematic Pose (walk / stand / kneel / sit) — ZERO canned actions!
  const breath = Math.sin(t * 2.3);
  const crouch01 = clamp01(Number.isFinite(live.crouch) ? (live.crouch as number) : 0);
  const lean = clamp(Number.isFinite(live.torsoLean) ? (live.torsoLean as number) : 0.05, -0.38, 0.92);
  const headTilt = clamp(
    Number.isFinite(live.headTilt) ? (live.headTilt as number) : lean * 0.65,
    -0.55,
    0.65,
  );
  const spread = clamp(Number.isFinite(live.strideSpread) ? (live.strideSpread as number) : 22, 6, 56);
  const seatH =
    loco === "sit"
      ? clamp(Number.isFinite(live.seatHeight) ? (live.seatHeight as number) : 0, 0, 95)
      : 0;

  let resolvedX = opts.x;
  let resolvedFacing: 1 | -1 = facing;
  let resolvedGarmentMode: Sabr2DGarmentMode =
    opts.garmentMode ?? (loco === "kneel" ? "travel_tunic" : "flowing_thobe");

  let pose: LocalPose;

  if (loco === "walk") {
    const stepStrideWorld = SABR_STEP_STRIDE_LOCAL * s;
    let tau: number;
    if (
      live.walk &&
      Number.isFinite(live.walk.startX) &&
      Number.isFinite(live.walk.endX) &&
      Math.abs((live.walk.endX as number) - (live.walk.startX as number)) > 8
    ) {
      const x0 = live.walk.startX as number;
      const x1 = live.walk.endX as number;
      resolvedFacing = x1 >= x0 ? 1 : -1;
      const totalSteps = Math.abs(x1 - x0) / Math.max(12, stepStrideWorld);
      tau = p * totalSteps;
      resolvedX = x0 + resolvedFacing * tau * stepStrideWorld;
    } else {
      const stepHz = clamp(live.walk?.stepHz ?? 1.82, 0.9, 2.8);
      const totalSteps = dur * stepHz;
      const totalTravel = totalSteps * stepStrideWorld;
      const rawStart = opts.x - resolvedFacing * totalTravel * 0.5;
      const startX = clamp(rawStart, 130, 1080 - 130);
      tau = p * totalSteps;
      resolvedX = clamp(startX + resolvedFacing * tau * stepStrideWorld, 110, 1080 - 110);
    }

    const legs = solveSabrZeroSlipWalkLegsIK({ tau, crouchOffset: crouch01 * 22 });
    const walkBackUpper = -legs.armWave * 0.42 + lean * 0.25;
    const walkFrontUpper = legs.armWave * 0.46 + lean * 0.25;
    pose = {
      pelvis: { x: 0, y: legs.pelvisY },
      lowerSpineAngle: lean * 0.6 + legs.spineFollow,
      upperSpineAngle: lean + legs.spineFollow + breath * 0.015,
      headAngle: headTilt + voice * 0.02,
      backThighAngle: 0,
      backShinAngle: 0,
      frontThighAngle: 0,
      frontShinAngle: 0,
      backAnkleTarget: legs.backAnkleTarget,
      frontAnkleTarget: legs.frontAnkleTarget,
      backFootPitch: legs.backFootPitch,
      frontFootPitch: legs.frontFootPitch,
      backUpperArmAngle: walkBackUpper,
      backForearmAngle: Math.max(walkBackUpper + 0.12, -legs.forearmLagWave * 0.34 + 0.34 + lean * 0.25),
      frontUpperArmAngle: walkFrontUpper,
      frontForearmAngle: Math.max(walkFrontUpper + 0.12, legs.forearmLagWave * 0.38 + 0.36 + lean * 0.25),
      hipStaggerX: 6,
      shoulderStaggerX: 6,
    };
  } else if (loco === "kneel") {
    const k = clamp01(live.crouch !== undefined ? live.crouch : 1);
    const pelvisY = lerp(-167, -92, k);
    pose = {
      pelvis: { x: lerp(0, -14, k), y: pelvisY },
      lowerSpineAngle: lean * 0.65,
      upperSpineAngle: lean + breath * 0.018,
      headAngle: headTilt + voice * 0.02,
      backThighAngle: lerp(0.06, -0.12, k),
      backShinAngle: lerp(-0.08, -1.56, k),
      frontThighAngle: lerp(0.14, 1.54, k),
      frontShinAngle: lerp(-0.10, -0.05, k),
      backFootPitch: lerp(0, 0.08, k),
      frontFootPitch: 0,
      backUpperArmAngle: 0.16,
      backForearmAngle: 0.62,
      frontUpperArmAngle: 0.32,
      frontForearmAngle: 0.78,
      hipStaggerX: 6,
      shoulderStaggerX: 5,
      kneelBlend: k * 0.65,
      groundIncludeKnees: k > 0.5,
    };
  } else if (loco === "sit") {
    if (seatH > 18) {
      // Seated on bench / chair / ledge with thighs horizontal forward and shins dropping cleanly vertical to floorY
      const pelvisY = -78 - seatH * 0.55;
      const sitDy = Math.max(40, -pelvisY - FOOT_SOLE);
      const sitForward = clamp(Math.sqrt(Math.max(0, 134 * 134 - sitDy * sitDy)), 42, 78);
      pose = {
        pelvis: { x: -16, y: pelvisY },
        lowerSpineAngle: lean * 0.55,
        upperSpineAngle: lean + breath * 0.018,
        headAngle: headTilt + voice * 0.02,
        backThighAngle: 0,
        backShinAngle: 0,
        frontThighAngle: 0,
        frontShinAngle: 0,
        backAnkleTarget: { x: -16 + sitForward - 14, y: -FOOT_SOLE },
        frontAnkleTarget: { x: -16 + sitForward, y: -FOOT_SOLE },
        backFootPitch: 0,
        frontFootPitch: 0,
        backUpperArmAngle: 0.14,
        backForearmAngle: 0.92,
        frontUpperArmAngle: 0.24,
        frontForearmAngle: 1.04,
        hipStaggerX: 5,
        shoulderStaggerX: 5,
      };
    } else {
      // Seated humbly on floor / rug / cushion (clean folded shins resting along floor — never piercing thighs!)
      pose = {
        pelvis: { x: -28, y: -36 },
        lowerSpineAngle: lean * 0.55,
        upperSpineAngle: lean + breath * 0.018,
        headAngle: headTilt + voice * 0.02,
        backThighAngle: 1.09,
        backShinAngle: -1.64,
        frontThighAngle: 1.085,
        frontShinAngle: -1.64,
        backFootPitch: 2.98,
        frontFootPitch: 2.98,
        backUpperArmAngle: 0.18,
        backForearmAngle: 0.88,
        frontUpperArmAngle: 0.28,
        frontForearmAngle: 0.98,
        hipStaggerX: 4,
        shoulderStaggerX: 4,
        kneelBlend: 1,
      };
    }
  } else {
    // "stand" with continuous 0..1 2-bone IK knee crouch & planted feet
    const pelvisY = lerp(-167.5, -104, crouch01) + breath * 1.1;
    pose = {
      pelvis: { x: -crouch01 * 10, y: pelvisY },
      lowerSpineAngle: lean * 0.58 + breath * 0.01,
      upperSpineAngle: lean + breath * 0.018,
      headAngle: headTilt + voice * 0.022,
      backThighAngle: 0,
      backShinAngle: 0,
      frontThighAngle: 0,
      frontShinAngle: 0,
      backAnkleTarget: { x: -spread * 0.46, y: -FOOT_SOLE },
      frontAnkleTarget: { x: spread * 0.54, y: -FOOT_SOLE },
      backFootPitch: 0,
      frontFootPitch: 0,
      backUpperArmAngle: -0.06,
      backForearmAngle: 0.34,
      frontUpperArmAngle: 0.10,
      frontForearmAngle: 0.44,
      hipStaggerX: 6,
      shoulderStaggerX: 5,
    };
  }

  // First pass skeleton gives exact shoulder local/world position & lowestY so worldX/worldY hand targets lock to sub-pixel!
  const baseActorOpts: Sabr2DActorDrawOptions = {
    x: resolvedX,
    floorY: opts.floorY,
    scale: s,
    facing: resolvedFacing,
    tSec: t,
    beatProgress01: p,
    style,
    action: loco === "sit" && seatH > 18 ? "sit_bench_wait" : "stand_humble",
    prop: "none",
    kufiColor,
    garmentColor: opts.garmentColor,
    garmentMode: resolvedGarmentMode,
    voiceEnergy: voice,
    drawReflection: opts.drawReflection,
  };

  const chestLocal = vecAdd(pose.pelvis, spineOffsetUp(pose.lowerSpineAngle, LOWER_SPINE_LEN));
  const shoulderLocal = vecAdd(chestLocal, spineOffsetUp(pose.upperSpineAngle, UPPER_SPINE_LEN));
  const preSk = computeWorldSkeleton(pose, baseActorOpts);
  const worldToLocal = (wx: number, wy: number): Vec2 => ({
    x: shoulderLocal.x + (wx - preSk.shoulder.x) / (resolvedFacing * s),
    y: shoulderLocal.y + (wy - preSk.shoulder.y) / s,
  });

  if (live.frontHand) {
    const fh = live.frontHand;
    if (Number.isFinite(fh.worldX) && Number.isFinite(fh.worldY)) {
      pose.frontHandTarget = limitHandRaise(worldToLocal(fh.worldX as number, fh.worldY as number), shoulderLocal);
    } else if (Number.isFinite(fh.dx) || Number.isFinite(fh.dy)) {
      pose.frontHandTarget = {
        x: shoulderLocal.x + clamp(fh.dx ?? 42, -118, 124),
        y: shoulderLocal.y + clamp(fh.dy ?? 18, MAX_HAND_RAISE_ABOVE_SHOULDER, 124),
      };
    }
    pose.frontElbowBend = -1;
  }

  if (live.backHand) {
    const bh = live.backHand;
    if (Number.isFinite(bh.worldX) && Number.isFinite(bh.worldY)) {
      pose.backHandTarget = limitHandRaise(worldToLocal(bh.worldX as number, bh.worldY as number), shoulderLocal);
    } else if (Number.isFinite(bh.dx) || Number.isFinite(bh.dy)) {
      pose.backHandTarget = {
        x: shoulderLocal.x + clamp(bh.dx ?? 4, -118, 124),
        y: shoulderLocal.y + clamp(bh.dy ?? 102, MAX_HAND_RAISE_ABOVE_SHOULDER, 124),
      };
    }
    pose.backElbowBend = -1;
  }

  const sk = computeWorldSkeleton(pose, baseActorOpts);

  if (ctx) {
    ctx.save();
    try {
      if (style === "void_glow") {
        drawVoidGlowActor(ctx, sk, baseActorOpts, "none", kufiColor);
      } else {
        drawCelOutlinedActor(ctx, sk, baseActorOpts, "none", kufiColor);
      }
    } finally {
      ctx.restore();
    }
  }

  return {
    x: resolvedX,
    floorY: opts.floorY,
    scale: s,
    facing: resolvedFacing,
    head: { x: sk.headCenter.x, y: sk.headCenter.y, r: Math.max(sk.headRx, sk.headRy) },
    shoulder: sk.shoulder,
    chest: sk.chest,
    pelvis: sk.pelvis,
    frontHand: sk.frontHand,
    backHand: sk.backHand,
    frontAnkle: sk.frontAnkle,
    backAnkle: sk.backAnkle,
  };
}

