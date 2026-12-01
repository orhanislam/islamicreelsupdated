import type { Blender3DStorySceneId } from "./meshy-3d-catalog";
import type { MotionPaletteId } from "./motion-graphics-director";

/**
 * Calibrated 3D-to-2D Stage Integration Geometry & Lighting Profiles.
 *
 * Matches the exact pinhole camera calibration in `scripts/blender_3d_story_animator.py`
 * (sensor_fit="VERTICAL", sensor_height=36mm, lens=32mm, cam.z≈2.05m, cam.y≈-10.2m -> -9.2m)
 * so every 2D faceless character and AI-coded foreground animation stands PHYSICALLY INSIDE
 * the 3D Cycles world on the unobstructed foreground floor (y_world = 0.0m..4.2m -> y_screen = 1070..1160px),
 * cleanly IN FRONT OF rear 3D landmarks (y_world >= 6.4m -> base y_screen <= 1028px) —
 * NEVER walking over a 3D book, fountain, tree, scale, or well!
 */

export type FloorMaterialKind = "marble" | "sand" | "stone" | "garden" | "timber_pier" | "seabed";

export interface Stage3DSceneProfile {
  storyScene: Blender3DStorySceneId;
  floorType: FloorMaterialKind;
  /** Reflective intensity (0 = matte sand/grass, 0.38 = polished mosque marble) */
  floorReflectivity: number;
  /** Calibrated vanishing horizon line Y on 1080x1920 canvas */
  horizonY: number;
  /** Far edge of open walkable foreground floor (depth01 = 1.0, closest to rear 3D landmark) */
  floorFarY: number;
  /** Near edge of open walkable foreground floor (depth01 = 0.0, closest to camera, above sub-label) */
  floorNearY: number;
  /** Perspective character scale at depth01 = 0.0 (near) and depth01 = 1.0 (far) */
  nearScale: number;
  farScale: number;
  /** Safe horizontal corridor [minX, maxX] inside 9:16 TikTok safe zone */
  safeMinX: number;
  safeMaxX: number;
  /** Normalized X light direction (-1 = key light from left, +1 = key light from right) */
  keyLightDirX: number;
  /** Human-readable Bulgarian & English descriptions of what sits in the rear 3D background */
  rearLandmarkBg: string;
  rearLandmarkEn: string;
  clearForegroundEn: string;
  /** Whether rear 3D landmark already contains a prominent hero object (so foreground shouldn't duplicate a giant copy) */
  hasRearHeroProp: boolean;
}

export interface Palette3DLightingGrade {
  paletteId: MotionPaletteId;
  isLight: boolean;
  /** Subtle multiply/ambient glaze applied over flat character colors so they sit inside the 3D exposure */
  ambientTintRgba: string;
  /** Strength of ambient shading (0..1) */
  ambientStrength: number;
  /** Directional shadow-side glaze matching the 3D world's bounce light */
  shadowSideRgba: string;
  /** Rim-light edge color matching the 3D Cycles sanctuary/key glow */
  rimLightColor: string;
  /** Rim-light opacity (0..1) */
  rimLightAlpha: number;
  /** Soft warm/cool floor contact shadow RGB (without alpha) */
  contactShadowRgb: string;
  /** Atmospheric depth fog tint when character moves toward depth01 = 1.0 */
  depthFogRgb: string;
  /** Recommended dark/rich thobe color family that harmonizes with this 3D palette */
  harmonizedPrimaryThobe: "cream" | "sage_teal" | "warm_olive" | "soft_slate" | "warm_sand";
  harmonizedSecondaryThobe: "cream" | "sage_teal" | "warm_olive" | "soft_slate" | "warm_sand";
}

export const PALETTE_3D_LIGHTING_GRADES: Record<MotionPaletteId, Palette3DLightingGrade> = {
  midnight_sapphire: {
    paletteId: "midnight_sapphire",
    isLight: false,
    ambientTintRgba: "rgba(18, 42, 86, 0.34)",
    ambientStrength: 0.34,
    shadowSideRgba: "rgba(7, 16, 36, 0.42)",
    rimLightColor: "#F5D07A",
    rimLightAlpha: 0.72,
    contactShadowRgb: "3, 8, 22",
    depthFogRgb: "16, 36, 74",
    harmonizedPrimaryThobe: "warm_sand",
    harmonizedSecondaryThobe: "soft_slate",
  },
  emerald_royal: {
    paletteId: "emerald_royal",
    isLight: false,
    ambientTintRgba: "rgba(10, 44, 36, 0.32)",
    ambientStrength: 0.32,
    shadowSideRgba: "rgba(4, 20, 16, 0.40)",
    rimLightColor: "#F5C76B",
    rimLightAlpha: 0.72,
    contactShadowRgb: "3, 14, 11",
    depthFogRgb: "11, 44, 36",
    harmonizedPrimaryThobe: "warm_sand",
    harmonizedSecondaryThobe: "sage_teal",
  },
  desert_amber: {
    paletteId: "desert_amber",
    isLight: false,
    ambientTintRgba: "rgba(68, 36, 14, 0.28)",
    ambientStrength: 0.28,
    shadowSideRgba: "rgba(28, 14, 6, 0.38)",
    rimLightColor: "#FDE08D",
    rimLightAlpha: 0.78,
    contactShadowRgb: "22, 10, 4",
    depthFogRgb: "74, 38, 16",
    harmonizedPrimaryThobe: "cream",
    harmonizedSecondaryThobe: "warm_olive",
  },
  parchment_scholar: {
    paletteId: "parchment_scholar",
    isLight: true,
    ambientTintRgba: "rgba(184, 152, 108, 0.14)",
    ambientStrength: 0.14,
    shadowSideRgba: "rgba(76, 58, 36, 0.24)",
    rimLightColor: "#FFF5D6",
    rimLightAlpha: 0.55,
    contactShadowRgb: "38, 28, 16",
    depthFogRgb: "198, 174, 138",
    harmonizedPrimaryThobe: "sage_teal",
    harmonizedSecondaryThobe: "soft_slate",
  },
  obsidian_glow: {
    paletteId: "obsidian_glow",
    isLight: false,
    ambientTintRgba: "rgba(16, 22, 34, 0.38)",
    ambientStrength: 0.38,
    shadowSideRgba: "rgba(4, 6, 12, 0.48)",
    rimLightColor: "#F5B841",
    rimLightAlpha: 0.76,
    contactShadowRgb: "2, 4, 9",
    depthFogRgb: "18, 24, 36",
    harmonizedPrimaryThobe: "warm_sand",
    harmonizedSecondaryThobe: "soft_slate",
  },
};

const BASE_CALIBRATION = {
  horizonY: 825,
  floorFarY: 1066,
  floorNearY: 1152,
  nearScale: 1.12,
  farScale: 0.80,
  safeMinX: 175,
  safeMaxX: 875,
  keyLightDirX: -0.65,
};

export const STAGE_3D_SCENE_PROFILES: Record<Blender3DStorySceneId, Stage3DSceneProfile> = {
  story_mosque_dawn: {
    storyScene: "story_mosque_dawn",
    floorType: "marble",
    floorReflectivity: 0.36,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "осветена джамийска арка с колонада и люлеещ се златен фенер в дълбочина",
    rearLandmarkEn: "Grand pointed Islamic mosque arch with marble colonnade and swinging golden lantern in the rear background",
    clearForegroundEn: "Wide open reflective marble courtyard floor across the entire foreground",
    hasRearHeroProp: false,
  },
  story_sanctuary_gate_opening: {
    storyScene: "story_sanctuary_gate_opening",
    floorType: "marble",
    floorReflectivity: 0.36,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "монументални двойни кедрови порти на светилище, отварящи се със златни лъчи на заден план",
    rearLandmarkEn: "Monumental carved cedar sanctuary double gates swinging open with warm golden light rays in the rear background",
    clearForegroundEn: "Wide unobstructed reflective marble walkway leading straight toward the opening rear gates",
    hasRearHeroProp: true,
  },
  story_quran_revelation_light: {
    storyScene: "story_quran_revelation_light",
    floorType: "marble",
    floorReflectivity: 0.34,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "осветена арка на знанието и резбовано рахле с отворен Коран, разположено вляво в дълбочина на подиум",
    rearLandmarkEn: "Illuminated archway with carved wooden Quran rehal elevated in the rear-left alcove (far behind the actor floor)",
    clearForegroundEn: "Completely open reflective marble scholar hall floor in the foreground — ZERO floor obstacles",
    hasRearHeroProp: true,
  },
  story_mizan_scales_judgment: {
    storyScene: "story_mizan_scales_judgment",
    floorType: "marble",
    floorReflectivity: 0.34,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "монументална златна везна Мизан в далечната арка, накланяща се в дълбочина",
    rearLandmarkEn: "Monumental golden Mizan balance scale elevated in the distant rear archway behind the stage",
    clearForegroundEn: "Open reflective marble judgment hall foreground floor",
    hasRearHeroProp: true,
  },
  story_wudu_courtyard_water: {
    storyScene: "story_wudu_courtyard_water",
    floorType: "marble",
    floorReflectivity: 0.38,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "андалуски мраморен шадраван с водни кръгове в задния двор под арката",
    rearLandmarkEn: "Andalusian octagonal marble courtyard fountain with gentle glowing ripples positioned in the rear-right courtyard",
    clearForegroundEn: "Wide wet reflective marble courtyard promenade in the foreground",
    hasRearHeroProp: true,
  },
  story_desert_well_oasis: {
    storyScene: "story_desert_well_oasis",
    floorType: "sand",
    floorReflectivity: 0.05,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "пустинни дюни, далечен каменен кладенец и оазисни палми на хоризонта",
    rearLandmarkEn: "Golden desert dunes with ancient stone well and oasis palm silhouettes in the rear distance",
    clearForegroundEn: "Flat compacted desert sand and stepping-stone path across the foreground",
    hasRearHeroProp: true,
  },
  story_growing_olive_barakah: {
    storyScene: "story_growing_olive_barakah",
    floorType: "garden",
    floorReflectivity: 0.08,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "благословена градина с растящо древно маслиново дърво и каменна арка на заден план",
    rearLandmarkEn: "Lush garden courtyard with ancient growing olive tree and stone arch in the rear background",
    clearForegroundEn: "Open flagstone garden terrace across the foreground",
    hasRearHeroProp: true,
  },
  story_cave_boulder_opening: {
    storyScene: "story_cave_boulder_opening",
    floorType: "stone",
    floorReflectivity: 0.14,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "пещерен свод с отместваща се скала и нахлуваща слънчева светлина в дъното",
    rearLandmarkEn: "Craggy limestone cave arch in the rear background as a boulder rolls aside revealing bright dawn light",
    clearForegroundEn: "Flat natural stone cave floor terrace in the foreground bathed in incoming sunbeams",
    hasRearHeroProp: true,
  },
  story_parting_sea_storm: {
    storyScene: "story_parting_sea_storm",
    floorType: "seabed",
    floorReflectivity: 0.18,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "две издигащи се водни стени отляво и отдясно, разкриващи сух златист път по средата",
    rearLandmarkEn: "Twin towering 3D water walls parting left and right in the distance revealing a dry sunlit seabed corridor",
    clearForegroundEn: "Wide dry sandy-golden central walkway clear across the foreground",
    hasRearHeroProp: false,
  },
  story_ark_waves_tawakkul: {
    storyScene: "story_ark_waves_tawakkul",
    floorType: "timber_pier",
    floorReflectivity: 0.18,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "древен дървен кораб сред вълни под изгряващи лъчи в далечината",
    rearLandmarkEn: "Ancient timber ark sailing on rolling 3D ocean waves in the rear distance under golden dawn rays",
    clearForegroundEn: "Solid carved stone and timber shoreline quay/terrace in the foreground overlooking the sea",
    hasRearHeroProp: true,
  },
  story_breaking_chains_freedom: {
    storyScene: "story_breaking_chains_freedom",
    floorType: "marble",
    floorReflectivity: 0.32,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "каменна колонада с разкъсващи се златни искри и далечна светла порта",
    rearLandmarkEn: "Grand stone colonnade with bursting golden freedom light and distant archway",
    clearForegroundEn: "Open reflective dark marble courtyard floor across the entire foreground",
    hasRearHeroProp: false,
  },
  story_hourglass_asr_time: {
    storyScene: "story_hourglass_asr_time",
    floorType: "marble",
    floorReflectivity: 0.34,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "античен месингов пясъчен часовник на заден план вляво под арката на времето",
    rearLandmarkEn: "Ornate antique brass hourglass elevated in the rear-left alcove beneath the archway of time",
    clearForegroundEn: "Wide unobstructed reflective marble floor across the foreground",
    hasRearHeroProp: true,
  },
  story_medina_courtyard_arch: {
    storyScene: "story_medina_courtyard_arch",
    floorType: "marble",
    floorReflectivity: 0.38,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "светла мединска мраморна колонада с тройни арки и утринно златно сияние в дълбочина",
    rearLandmarkEn: "Classical Medina triple marble colonnade arches glowing with soft golden dawn light in the rear background",
    clearForegroundEn: "Polished white-and-gold courtyard marble promenade across the foreground",
    hasRearHeroProp: false,
  },
  story_andalusian_courtyard: {
    storyScene: "story_andalusian_courtyard",
    floorType: "marble",
    floorReflectivity: 0.36,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "андалуски подковообразни арки с геометрични орнаменти и огледален воден канал в дъното",
    rearLandmarkEn: "Andalusian horseshoe colonnade arches and narrow reflecting pool channel in the rear courtyard",
    clearForegroundEn: "Wide smooth veined marble courtyard terrace across the foreground",
    hasRearHeroProp: false,
  },
  story_starlit_observatory: {
    storyScene: "story_starlit_observatory",
    floorType: "stone",
    floorReflectivity: 0.16,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "висока каменна тераса с бронзов астролаб-пръстен под необятно звездно небе",
    rearLandmarkEn: "Elevated carved stone terrace balustrade and brass celestial ring beneath a deep starry sky",
    clearForegroundEn: "Flat dark stone observatory terrace across the foreground",
    hasRearHeroProp: true,
  },
  story_mountain_fajr_summit: {
    storyScene: "story_mountain_fajr_summit",
    floorType: "stone",
    floorReflectivity: 0.10,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "величествени планински върхове над утринна мъгла и първи златни лъчи на Фаджр",
    rearLandmarkEn: "Distant mountain ridges rising above golden morning mist and Fajr horizon rays",
    clearForegroundEn: "Wide flat rocky summit plateau across the foreground",
    hasRearHeroProp: false,
  },
  story_cedar_scholar_library: {
    storyScene: "story_cedar_scholar_library",
    floorType: "marble",
    floorReflectivity: 0.30,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "резбовани кедрови ниши със свитъци, месингови лампи и подиум на знанието в дълбочина",
    rearLandmarkEn: "Carved cedarwood library alcoves with parchment scrolls and warm brass lamps in the rear hall",
    clearForegroundEn: "Polished warm limestone and marble scholar hall floor across the foreground",
    hasRearHeroProp: true,
  },
  story_lantern_stone_corridor: {
    storyScene: "story_lantern_stone_corridor",
    floorType: "stone",
    floorReflectivity: 0.24,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "перспективен каменен сводест коридор с редица люлеещи се златни фенери",
    rearLandmarkEn: "Deep vaulted stone corridor receding in perspective with warm swaying brass lanterns",
    clearForegroundEn: "Smooth wet-sheen flagstone walkway clear across the foreground",
    hasRearHeroProp: false,
  },
  story_rain_mercy_courtyard: {
    storyScene: "story_rain_mercy_courtyard",
    floorType: "marble",
    floorReflectivity: 0.42,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "тих двор на джамия под благодатен дъжд със светещи водни кръгове в далечината",
    rearLandmarkEn: "Serene courtyard colonnade under gentle mercy rain with glowing water ripples in the rear basin",
    clearForegroundEn: "Highly reflective rain-slicked marble courtyard floor across the foreground",
    hasRearHeroProp: false,
  },
  story_mihrab_light_sanctuary: {
    storyScene: "story_mihrab_light_sanctuary",
    floorType: "marble",
    floorReflectivity: 0.36,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "изящен каменен михраб със златен геометричен кант и сноп небесна светлина в дъното",
    rearLandmarkEn: "Carved stone Mihrab niche framed in 24K gold geometry bathed in a soft volumetric shaft of light",
    clearForegroundEn: "Calm sanctuary prayer hall floor clear across the foreground",
    hasRearHeroProp: true,
  },
  story_sundial_stone_pavilion: {
    storyScene: "story_sundial_stone_pavilion",
    floorType: "stone",
    floorReflectivity: 0.20,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "каменен павилион със златен слънчев часовник и движеща се светлинна сянка",
    rearLandmarkEn: "Open stone pavilion housing an ornate brass sundial casting a moving golden shadow",
    clearForegroundEn: "Smooth circular stone pavilion terrace across the foreground",
    hasRearHeroProp: true,
  },
  story_date_palm_stream: {
    storyScene: "story_date_palm_stream",
    floorType: "garden",
    floorReflectivity: 0.14,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "бистър златист поток сред финикови палми и каменни мостове в далечината",
    rearLandmarkEn: "Crystal stream lined with date palms and carved stone border in the rear garden",
    clearForegroundEn: "Level garden stone terrace bordering the stream across the foreground",
    hasRearHeroProp: false,
  },
  story_fortress_shield_bastion: {
    storyScene: "story_fortress_shield_bastion",
    floorType: "stone",
    floorReflectivity: 0.22,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "непоклатима каменна крепостна арка със златен щит на Тауаккул на заден пиедестал",
    rearLandmarkEn: "Monumental carved limestone bastion arch with an embossed golden shield on a rear pedestal",
    clearForegroundEn: "Wide solid stone bastion courtyard floor across the foreground",
    hasRearHeroProp: true,
  },
  story_desert_caravan_path: {
    storyScene: "story_desert_caravan_path",
    floorType: "sand",
    floorReflectivity: 0.06,
    ...BASE_CALIBRATION,
    rearLandmarkBg: "осветен прав каменен път през златните дюни към сияйна далечна порта",
    rearLandmarkEn: "Illuminated straight stone-paved path winding through desert dunes toward a glowing horizon arch",
    clearForegroundEn: "Flat desert sand and central stone path clear across the foreground",
    hasRearHeroProp: false,
  },
};

export function getStage3DProfile(storyScene?: Blender3DStorySceneId | string | null): Stage3DSceneProfile {
  if (storyScene && storyScene in STAGE_3D_SCENE_PROFILES) {
    return STAGE_3D_SCENE_PROFILES[storyScene as Blender3DStorySceneId];
  }
  return STAGE_3D_SCENE_PROFILES.story_mosque_dawn;
}

export function getPalette3DLightingGrade(paletteId?: MotionPaletteId | string | null): Palette3DLightingGrade {
  if (paletteId && paletteId in PALETTE_3D_LIGHTING_GRADES) {
    return PALETTE_3D_LIGHTING_GRADES[paletteId as MotionPaletteId];
  }
  return PALETTE_3D_LIGHTING_GRADES.midnight_sapphire;
}

/**
 * Projects a normalized stage depth (`depth01`: 0 = near foreground, 1 = deeper midground)
 * and screen X onto the calibrated 3D Cycles floor plane so characters and props
 * shrink naturally as they walk INTO the 3D scene and stay strictly inside safe bounds.
 */
export function projectOn3DStageFloor(
  x: number,
  depth01: number,
  profile: Stage3DSceneProfile = STAGE_3D_SCENE_PROFILES.story_mosque_dawn,
): {
  x: number;
  y: number;
  scale: number;
  depth01: number;
  fogAlpha: number;
} {
  const d = Math.max(0, Math.min(1, Number.isFinite(depth01) ? depth01 : 0.25));
  const clampedX = Math.max(profile.safeMinX - 40, Math.min(profile.safeMaxX + 40, Number.isFinite(x) ? x : 520));
  // Subtle perspective convergence toward center vanishing point (x = 520) as depth increases
  const cx = 520;
  const convergedX = cx + (clampedX - cx) * (1 - d * 0.18);
  const y = profile.floorNearY + (profile.floorFarY - profile.floorNearY) * d;
  const scale = profile.nearScale + (profile.farScale - profile.nearScale) * d;
  const fogAlpha = d * 0.16;
  return { x: convergedX, y, scale, depth01: d, fogAlpha };
}
