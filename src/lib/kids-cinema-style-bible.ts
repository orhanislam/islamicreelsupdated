/**
 * KIDS-CINEMA STYLE BIBLE — research-derived art direction as code.
 *
 * Sources (Dec 2026 analysis): SafiDeen (@safideenn) velvet-gold night skylines + champagne beam,
 * Sabr Story (@sabr.story0) warm stylized 3D miniature dioramas, Cartoon Saloon (The Breadwinner)
 * graphic watercolor storybook mattes, Ghibli gouache atmospheric perspective.
 *
 * Stricter than both creators: NO people, NO faces, NO hands, NO animals, NO birds, NO text/calligraphy,
 * NO crosses/idols/musical instruments. Prophets / angels / sahabah are represented ONLY through
 * light, serene empty places, and UI typography overlays.
 */
import * as culori from "culori";
import type {
  KidsCinemaEnvironment,
  KidsCinemaForegroundKind,
  KidsCinemaLightingRecipe,
  KidsCinemaPalette,
  KidsCinemaShotSpec,
  KidsCinemaStyleMode,
  KidsCinemaTimeOfDay,
  KidsCinemaWeather,
} from "./kids-cinema-types";

// ---------------------------------------------------------------------------
// Base palettes (approximate hex sampled from reference frames) — starting points only.
// ---------------------------------------------------------------------------
export const KIDS_BASE_PALETTES: Record<string, KidsCinemaPalette> = {
  tahajjud_night: {
    skyTop: "#0B1220",
    skyMid: "#142235",
    horizon: "#2E3A5A",
    far: "#22304A",
    mid: "#1A2433",
    near: "#0E141F",
    light: "#F2B54A",
    accent: "#E8B04B",
  },
  maghrib_dusk: {
    skyTop: "#1E1830",
    skyMid: "#4A3A5A",
    horizon: "#E39A55",
    far: "#6B4A5E",
    mid: "#3A2B3E",
    near: "#1C1422",
    light: "#FFC27A",
    accent: "#F4C66B",
  },
  golden_desert: {
    skyTop: "#F6C98B",
    skyMid: "#F0A35E",
    horizon: "#FFE3B0",
    far: "#D98A5B",
    mid: "#B4643E",
    near: "#5A2E1F",
    light: "#FFF1C9",
    accent: "#FFFFFF",
  },
  fajr_blue: {
    skyTop: "#101B33",
    skyMid: "#35507A",
    horizon: "#F2B8A0",
    far: "#4E648A",
    mid: "#2E3F5E",
    near: "#172238",
    light: "#FFE6CC",
    accent: "#F7D9A8",
  },
  jannah_garden: {
    skyTop: "#CFEFE4",
    skyMid: "#8FD6C1",
    horizon: "#FFF4D6",
    far: "#6FB59A",
    mid: "#3E8C6E",
    near: "#1F5A45",
    light: "#FFFBE8",
    accent: "#C9A24A",
  },
  masjid_interior: {
    skyTop: "#2A1C16",
    skyMid: "#4A3226",
    horizon: "#C9A27A",
    far: "#8A6A4E",
    mid: "#1E3A2C",
    near: "#120C09",
    light: "#E8A04A",
    accent: "#F5E6C8",
  },
  akhirah: {
    skyTop: "#1A0F0F",
    skyMid: "#4A1E14",
    horizon: "#C2552E",
    far: "#6A2E1E",
    mid: "#3A1A12",
    near: "#120808",
    light: "#FF9A4A",
    accent: "#F2D3A0",
  },
  paper_morning: {
    skyTop: "#9CC6E6",
    skyMid: "#CFE3EF",
    horizon: "#F3EBDD",
    far: "#B9C7C9",
    mid: "#8FA58E",
    near: "#3F5A45",
    light: "#FFF6DA",
    accent: "#C8963E",
  },
  noon_bright: {
    skyTop: "#5FA8E0",
    skyMid: "#9FD0F0",
    horizon: "#EAF6FA",
    far: "#C9B79A",
    mid: "#C98F5A",
    near: "#6A4128",
    light: "#FFFBEA",
    accent: "#F5C04A",
  },
  // ── v3 Sabr & SafiDeen signature palettes ──
  safideen_velvet_gold: {
    skyTop: "#060913",
    skyMid: "#0E1528",
    horizon: "#23304F",
    far: "#1A2540",
    mid: "#11192E",
    near: "#070B16",
    light: "#F5D58E",
    accent: "#E5B95C",
  },
  sabr_cozy_amber: {
    skyTop: "#151828",
    skyMid: "#28263B",
    horizon: "#8C5D3C",
    far: "#4E3A3A",
    mid: "#332426",
    near: "#171115",
    light: "#FFBE66",
    accent: "#F59E3D",
  },
  andalusian_emerald: {
    skyTop: "#1B3B3A",
    skyMid: "#2F665E",
    horizon: "#DFC99B",
    far: "#3F7A6E",
    mid: "#235247",
    near: "#102B25",
    light: "#FFF0C2",
    accent: "#D9A84E",
  },
  snowy_fajr: {
    skyTop: "#16243E",
    skyMid: "#46658F",
    horizon: "#F4D4C6",
    far: "#8AA3C2",
    mid: "#5B7496",
    near: "#24354F",
    light: "#FFE3A8",
    accent: "#F7C97E",
  },
  autumn_warmth: {
    skyTop: "#4B5D78",
    skyMid: "#9C7A68",
    horizon: "#F5C384",
    far: "#B86E44",
    mid: "#874427",
    near: "#3D1E14",
    light: "#FFE4AC",
    accent: "#E89638",
  },
};

export function basePaletteKeyFor(
  timeOfDay: KidsCinemaTimeOfDay,
  environment: KidsCinemaEnvironment,
): string {
  // SafiDeen signature environments
  if (
    environment === "safideen_velvet_minaret_skyline" ||
    environment === "safideen_champagne_spotlight_arch" ||
    environment === "safideen_seven_orbs_sanctuary" ||
    environment === "safideen_starburst_desert_horizon" ||
    environment === "observatory_dome_stars"
  ) {
    return "safideen_velvet_gold";
  }

  // Sabr cozy warm diorama environments
  if (
    environment === "sabr_moonlit_prayer_room" ||
    environment === "sabr_candle_sapling_hope" ||
    environment === "sabr_mushaf_lectern_noor" ||
    environment === "sabr_rainy_highway_safar" ||
    environment === "lantern_alley_ramadan" ||
    environment === "scroll_and_ink_desk"
  ) {
    return "sabr_cozy_amber";
  }

  if (environment === "sabr_chasm_bridge_of_light") {
    return timeOfDay === "night" || timeOfDay === "tahajjud" ? "safideen_velvet_gold" : "akhirah";
  }

  // Andalusian & Emerald architectural/courtyard scenes
  if (
    environment === "andalusian_arch_garden_pool" ||
    environment === "sabr_emerald_masjid_door" ||
    environment === "wudu_courtyard_marble" ||
    environment === "rain_courtyard_fountain" ||
    environment === "misty_bamboo_bridge_path"
  ) {
    return "andalusian_emerald";
  }

  // Snowy mountain masjid
  if (environment === "snowy_mountain_masjid") {
    return "snowy_fajr";
  }

  // Autumn & warm harvest scenes
  if (
    environment === "autumn_orchard" ||
    environment === "palm_grove_harvest" ||
    environment === "terraced_mountain_village_dusk"
  ) {
    return "autumn_warmth";
  }

  // Classic warm interiors
  if (
    environment === "masjid_interior" ||
    environment === "home_interior" ||
    environment === "library_study"
  ) {
    return "masjid_interior";
  }

  // Luminous gardens & spring meadows
  if (environment === "garden_paradise" || environment === "flower_meadow_spring") {
    return "jannah_garden";
  }

  if (environment === "akhirah_plain" || environment === "ancient_ruins_lesson") {
    return timeOfDay === "noon" || timeOfDay === "morning" ? "golden_desert" : "akhirah";
  }

  if (environment === "olive_grove_dawn" || environment === "minaret_rooftops_fajr") {
    return "fajr_blue";
  }

  if (
    environment === "night_sea_ship_deck" ||
    environment === "starlit_caravan_trail" ||
    environment === "cave_mouth_mountain_night" ||
    environment === "desert_well_oasis_night"
  ) {
    return "tahajjud_night";
  }

  switch (timeOfDay) {
    case "tahajjud":
    case "night":
      return "tahajjud_night";
    case "maghrib":
      return "maghrib_dusk";
    case "golden_hour":
      return "golden_desert";
    case "fajr":
      return "fajr_blue";
    case "noon":
      return "noon_bright";
    default:
      return "paper_morning";
  }
}

const HEX_RE = /^#[0-9a-f]{6}$/i;

export function isValidHex(v: unknown): v is string {
  return typeof v === "string" && HEX_RE.test(v.trim());
}

/** Seeded OKLCH variation of a palette so even the same time-of-day never repeats exactly. */
export function varyPalette(
  base: KidsCinemaPalette,
  rand: () => number,
  strength = 1,
): KidsCinemaPalette {
  const hueShift = (rand() - 0.5) * 34 * strength;
  const chromaMul = 0.85 + rand() * 0.35 * strength;
  const lightShift = (rand() - 0.5) * 0.06 * strength;
  const shift = (hex: string, keepLight = false): string => {
    try {
      const c = culori.oklch(hex);
      if (!c) return hex;
      const h = ((c.h ?? 0) + hueShift + 360) % 360;
      const out = culori.formatHex({
        mode: "oklch",
        l: Math.max(0.03, Math.min(0.98, c.l + (keepLight ? 0 : lightShift))),
        c: Math.max(0, Math.min(0.32, c.c * chromaMul)),
        h,
      });
      return isValidHex(out) ? out : hex;
    } catch {
      return hex;
    }
  };
  return {
    skyTop: shift(base.skyTop),
    skyMid: shift(base.skyMid),
    horizon: shift(base.horizon),
    far: shift(base.far),
    mid: shift(base.mid),
    near: shift(base.near),
    light: shift(base.light, true),
    accent: base.accent,
  };
}

export function sanitizePalette(
  p: Partial<KidsCinemaPalette> | undefined,
  fallback: KidsCinemaPalette,
): KidsCinemaPalette {
  const out = { ...fallback };
  if (!p) return out;
  for (const k of Object.keys(fallback) as (keyof KidsCinemaPalette)[]) {
    if (isValidHex(p[k])) out[k] = String(p[k]).trim();
  }
  return out;
}

export function mixHex(a: string, b: string, t: number): string {
  try {
    const fn = culori.interpolate([a, b], "oklch");
    const out = culori.formatHex(fn(Math.max(0, Math.min(1, t))));
    return isValidHex(out) ? out : a;
  } catch {
    return a;
  }
}

export function hexToRgba(hex: string, alpha: number): string {
  try {
    const c = culori.rgb(hex);
    if (!c) return `rgba(255,220,150,${alpha})`;
    const r = Math.round(Math.max(0, Math.min(1, c.r)) * 255);
    const g = Math.round(Math.max(0, Math.min(1, c.g)) * 255);
    const b = Math.round(Math.max(0, Math.min(1, c.b)) * 255);
    return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
  } catch {
    return `rgba(255,220,150,${alpha})`;
  }
}

// ---------------------------------------------------------------------------
// Style modes (6 distinct cinematic aesthetics)
// ---------------------------------------------------------------------------
export const STYLE_MODE_PROMPTS: Record<KidsCinemaStyleMode, string> = {
  painterly_ghibli:
    "Studio-Ghibli-inspired hand-painted matte painting for an animated feature film: soft gouache and watercolor brushwork, painterly cumulus clouds, warm-to-cool atmospheric perspective, lush lived-in architectural details, gentle bloom, subtle paper grain",
  storybook_cartoon_saloon:
    "Cartoon-Saloon-inspired storybook illustration: flat graphic shapes with scanned watercolor, salt and sponge textures, depth built from stacked value planes, delicate Islamic geometric girih patterns as decoration, warm archival paper texture overlay",
  stylized_3d_pixar:
    "Ultra-cinematic 3D animated feature film still (Pixar + Unreal Engine 5 theatrical animated movie look): rich tactile PBR materials (weathered cedar wood, hammered antique brass, carved limestone, rain-wet marble, braided hemp rope, woven desert wool), dramatic volumetric lighting and atmospheric god rays, physical 35mm cinema lens with shallow depth of field and creamy foreground/background bokeh, floating luminous dust motes, authentic traditional Middle Eastern, Madinah, Ottoman, and Andalusian Islamic architecture and props (never European half-timbered houses)",
  flat_vector_safideen:
    "modern flat 2D vector motion-graphics illustration with soft gradients and zero harsh outlines: 4 layered depth planes getting lighter toward the horizon, tiny warm lit windows, large soft glowing celestial crescent or orb, clean minimal Islamic geometry, gentle vignette",
  sabr_3d_diorama:
    "Cinematic 3D animated film miniature diorama (Pixar + Unreal Engine 5 tactile PBR look): sculpted warm sandstone, carved cedar wood, hammered brass lanterns, and wet cobblestone surfaces, rich amber rim glow against deep indigo twilight shadows, volumetric window light beams filled with golden dust motes, shallow 35mm cinema depth of field across distinct 3D depth planes, authentic Islamic architecture",
  safideen_velvet_gold:
    "SafiDeen-inspired sacred luxury motion-graphics matte: deep obsidian-navy velvet backdrop, brushed metallic champagne-gold rim-lit architectural contours, feathered overhead starburst spotlight cone, floating luminous gold motes, crisp four-plane depth separation, calm majestic negative space",
};

export const STYLE_MODE_LABELS_BG: Record<KidsCinemaStyleMode, string> = {
  painterly_ghibli: "Рисуван акварел (Ghibli × Cartoon Saloon)",
  storybook_cartoon_saloon: "Приказна книжка (акварел & гирих)",
  stylized_3d_pixar: "3D Анимационен Филм (Pixar × UE5 Close-Up)",
  flat_vector_safideen: "Плосък вектор (SafiDeen Класик)",
  sabr_3d_diorama: "Sabr 3D Филмова Диорама",
  safideen_velvet_gold: "SafiDeen Кадифе & Шампанско Злато",
};

// ---------------------------------------------------------------------------
// All 44 Environment Prompts (100% people-free, animal-free, text-free, halal)
// ---------------------------------------------------------------------------
export const ENVIRONMENT_PROMPTS: Record<KidsCinemaEnvironment, string> = {
  desert_dunes:
    "rolling sand dunes under a vast open sky, a lone woven tent with a warm hanging brass lantern, wind-carved sand ridges",
  old_town:
    "an old Madinah-style town of flat-roof clay houses, narrow stone alleys, date palms and a quiet domed masjid",
  masjid_exterior:
    "a serene masjid with rounded domes, slender minarets and pointed arches, an empty marble courtyard with a gentle fountain",
  masjid_interior:
    "an empty masjid prayer hall with rows of geometric patterned carpet, a carved mihrab arch, brass hanging lamps, mashrabiya lattice windows",
  oasis:
    "a tranquil desert oasis with a mirror-calm reflective pool surrounded by tall date palms and smooth stones",
  mountain_valley:
    "a wide valley encircled by rugged mountains with a winding stone path and soft drifting mist",
  souq_market:
    "a quiet empty traditional souq with woven fabric awnings, baskets of ripe dates, hanging brass lanterns and arched wooden stalls",
  home_interior:
    "a humble cozy room with woven floor cushions, a closed leather-bound book on a carved wooden stand, a window open to the sky",
  garden_paradise:
    "an abstract luminous garden with gentle crystal rivers, blossoming trees and tall gates of golden light, purely symbolic",
  akhirah_plain:
    "a vast silent plain under a heavy dramatic sky, a single bare tree, distant glowing horizon break",
  sea_shore:
    "a calm sea shore with gentle waves, wet sand reflecting the sky, distant coastal cliffs",
  night_sky_open:
    "an open hilltop under a huge starry sky with the milky way band, tiny distant village window lights below",
  path_to_gate:
    "a long stone path narrowing toward a tall glowing pointed arched gate on the horizon",
  library_study:
    "an old scholar's study with cedar shelves of closed books, a warm brass oil lamp, a pointed arched window",
  // ── v2 cinematic environments ──
  lantern_alley_ramadan:
    "a narrow stone Ramadan alley draped with strings of glowing geometric brass fanoos lanterns, warm light pools on cobblestones",
  rain_courtyard_fountain:
    "a quiet tiled courtyard in gentle rain, an octagonal marble fountain with concentric ripples reflecting warm arched windows",
  olive_grove_dawn:
    "terraced ancient olive trees with silvery-green leaves, dry-stone walls and morning mist rolling across gentle hills",
  palm_grove_harvest:
    "a sunlit date-palm orchard with clusters of golden dates, narrow irrigation channels shimmering with clear water, woven baskets",
  snowy_mountain_masjid:
    "a small timber-and-stone mountain masjid dusted with fresh snow, warm amber light glowing from its arched windows against pine-covered peaks",
  river_valley_waterwheel:
    "a peaceful emerald river valley featuring a large antique wooden noria waterwheel, stone aqueduct arches and lush reeds",
  night_sea_ship_deck:
    "the empty wooden bow deck of a traditional dhow vessel on a calm star-mirroring sea, a warm brass mast lantern gently swaying",
  minaret_rooftops_fajr:
    "layered limestone rooftops and slender minarets overlooking a sleeping historic town under a soft peach-and-indigo dawn sky",
  starlit_caravan_trail:
    "an empty winding canyon trail marked by staked brass lanterns, sandstone rock arches and woven saddlebags beside glowing embers under stars",
  ancient_ruins_lesson:
    "weathered sandstone colonnades and half-buried carved arches in quiet desert dunes, wind-blown sand and dramatic rays of light as a lesson of time",
  cave_mouth_mountain_night:
    "view from inside a quiet rocky mountain cave mouth looking out over distant misty peaks and a vast luminous night sky",
  wudu_courtyard_marble:
    "a serene white-marble ablution courtyard with brass water spouts, shallow turquoise channels and pointed colonnade arches",
  desert_well_oasis_night:
    "a circular desert stone well with a wooden bucket and glowing lantern set beside palm trees under a bright crescent moon",
  flower_meadow_spring:
    "a rolling highland meadow carpeted with wildflowers, a narrow footpath leading toward distant blue mountains under soft cumulus clouds",
  autumn_orchard:
    "a quiet orchard of amber and russet autumn trees, fallen golden leaves along a stone garden wall and a warm lantern on a wooden bench",
  misty_bamboo_bridge_path:
    "a curved wooden footbridge crossing a clear rocky stream veiled in cool morning mist, framed by tall reeds and lush greenery",
  observatory_dome_stars:
    "an antique Islamic astronomical observatory terrace with brass astrolabe rings, open dome arch and a sweeping celestial starfield",
  scroll_and_ink_desk:
    "an intimate wooden scholar desk still-life with a closed embossed book, glass inkwell, reed pen, rolled parchment scrolls and flickering oil lamp",
  // ── v3 Sabr & SafiDeen cinematic environments ──
  sabr_moonlit_prayer_room:
    "a cozy 3D diorama prayer corner with a neatly laid geometric prayer rug, a tall arched mashrabiya window pouring silver moonlight and warm amber lantern glow across polished wood planks",
  sabr_emerald_masjid_door:
    "monumental carved emerald-green wooden masjid doors inlaid with brass eight-point geometric stars, flanked by warm stone lanterns and marble steps",
  sabr_rainy_highway_safar:
    "an empty rain-slicked country road winding into misty hills at night, warm amber roadside lamp posts reflecting in wet puddles under calm rain clouds",
  sabr_candle_sapling_hope:
    "a tender green sapling sprouting from dark rain-moistened earth beside a sheltered warm brass candle lantern, soft golden rim light piercing twilight mist",
  sabr_chasm_bridge_of_light:
    "a luminous golden arch bridge spanning across a deep misty canyon chasm toward a serene horizon of pure light, dramatic volumetric beams",
  sabr_mushaf_lectern_noor:
    "a carved walnut folding rehal book stand holding a closed ornate gilt-edged volume bathed in a warm vertical shaft of golden noor light in a quiet sanctuary",
  safideen_velvet_minaret_skyline:
    "layered deep velvet-navy masjid domes and slender minarets rimmed in brushed champagne gold beneath a giant luminous crescent moon",
  safideen_champagne_spotlight_arch:
    "a solitary pointed horseshoe arch in dark obsidian stone illuminated from above by a feathered champagne-gold spotlight cone and floating golden motes",
  safideen_seven_orbs_sanctuary:
    "a tranquil circular marble sanctuary colonnade under a velvet night sky where seven soft golden orbs of light hover harmoniously above a reflective pool",
  safideen_starburst_desert_horizon:
    "minimalist layered obsidian-and-indigo desert ridges crowned by a radiant champagne-gold starburst on the horizon and drifting light dust",
  terraced_mountain_village_dusk:
    "stepped stone houses with warm glowing windows clinging to a lush terraced mountainside at dusk, winding lantern paths and purple valley mist",
  andalusian_arch_garden_pool:
    "an Alhambra-inspired courtyard with slender multifoil marble arches, a long emerald mirror pool, manicured cypress hedges and warm sunlight rays",
};

export const TIME_OF_DAY_PROMPTS: Record<KidsCinemaTimeOfDay, string> = {
  fajr: "at fajr dawn, deep blue sky melting into a pale peach horizon, last stars fading",
  morning: "in a fresh soft morning light with crisp gentle air",
  noon: "at bright midday with clean shadows and clear sky",
  golden_hour: "at golden hour with a low warm sun and long amber shadows",
  maghrib: "at maghrib dusk with royal purple-to-tangerine sky and the first evening star",
  night: "at night with a luminous crescent moon and a dense serene starfield",
  tahajjud: "in the deep sacred calm of the last third of the night, silver moonlight and quiet warm lamps",
};

export const WEATHER_PROMPTS: Record<KidsCinemaWeather, string> = {
  clear: "clear calm air with crisp depth separation",
  mist: "soft low mist drifting peacefully between depth planes",
  light_rain: "gentle mercy rain with glossy wet reflections",
  storm: "dramatic rolling clouds parting around a hopeful break of light",
  dust: "warm golden dust suspended softly in the air",
  snow_light: "a quiet dusting of pure drifting snowflakes",
  clouds_parting: "layered clouds parting to reveal a radiant beam of light",
  glow_motes: "luminous golden motes of light floating gently across the scene",
  falling_leaves: "amber and russet autumn leaves drifting slowly on a soft breeze",
  petals: "delicate spring blossom petals carried gently through sunlit air",
  sand_veil: "fine translucent desert sand veil glowing along the horizon",
  drizzle_mist: "fine silvery drizzle blended with soft rising courtyard mist",
};

export const LIGHTING_PROMPTS: Record<KidsCinemaLightingRecipe, string> = {
  divine_beam:
    "a soft vertical beam of golden light falling from the sky onto the central focal point, shimmering dust motes in the beam",
  lantern_glow:
    "warm hanging brass lanterns casting cozy overlapping pools of amber light",
  moonlight_split:
    "cool silver moonlight from above balanced with warm amber window and lantern fill",
  golden_hour_sun:
    "low warm golden sun with gentle bloom and cool violet atmospheric shadows",
  god_rays_arches:
    "diagonal volumetric god rays streaming cleanly through pointed arches and lattice windows",
  noor_orb:
    "a gentle floating orb of soft white-gold light illuminating the calm environment",
  overcast_soft:
    "soft diffuse overcast sky light with smooth shadow transitions",
  safideen_champagne_cone:
    "a feathered overhead spotlight cone of brushed champagne-gold light cutting cleanly against a deep velvet-navy backdrop with rim-lit edges",
  sabr_warm_window:
    "volumetric warm amber window beams slanting across a cozy stylized 3D diorama interior with soft rim glow and twilight bounce light",
};

export const FOREGROUND_PROMPTS: Record<KidsCinemaForegroundKind, string> = {
  none: "",
  palm_fronds: "soft-focus dark date-palm fronds framing the upper left and right edges",
  arch_frame: "a dark foreground pointed Islamic arch framing the view in shallow focus",
  lantern_string: "a foreground string of warm glowing Ramadan brass lanterns along the upper corners",
  reeds: "soft-focus dark riverbank reeds swaying along the bottom left and right corners",
  rocks: "dark out-of-focus foreground stone boulders framing the lower left and right edges",
  window_frame: "a carved wooden casement window frame in dark foreground framing the scene",
  olive_branches: "graceful dark olive branches with leaves framing the left and right edges",
  curtain_drape: "a soft-focus draped fabric curtain gathered gently along one side edge",
  ship_rope: "wooden ship rail and coiled rigging rope framing the foreground edge",
  flower_bed: "soft-focus foreground meadow blossoms along the lower corners",
  bookshelf_edge: "dark carved wooden bookshelf edge in shallow focus along the side frame",
};

export const NEGATIVE_CONSTRAINTS =
  "people, person, human, figure, silhouette of a person, crowd, child, man, woman, face, eyes, hands, body, animals, birds, creatures, angel, wings, statue, idol, cross, church, temple, musical instruments, drum, guitar, oud, text, letters, words, numbers, Arabic calligraphy, watermark, logo, signature, UI, frame border, gore, horror, scary, neon cyberpunk, European half-timbered Tudor house, oversaturated plastic toy look, low-poly noisy render, deformed architecture, cars, billboards";

/** Composition rules shared by all shots (TikTok 9:16 safe zones + 4-plane depth). */
export const COMPOSITION_RULES =
  "Vertical 9:16 theatrical cinema composition. Keep the upper 35% darker, calmer open sky or soft shadow ceiling (for title text readability). Frame the main hero subject CLOSE, LARGE, tactile, and razor-sharp in the middle 25%-76% band so the viewer immediately sees what is being narrated (never tiny distant objects!). Rich 3D depth separation across foreground bokeh, crisp midground hero, and atmospheric background. Keep the bottom 22% darker and uncluttered (for subtitles).";

export function buildPlatePrompt(
  spec: KidsCinemaShotSpec,
  styleMode: KidsCinemaStyleMode,
  opts?: { strict?: boolean; continuity?: boolean },
): string {
  const palette = spec.palette;
  const is3DFilm = styleMode === "stylized_3d_pixar" || styleMode === "sabr_3d_diorama";
  const shotLine =
    spec.shotType === "establishing"
      ? is3DFilm
        ? "Cinematic medium-wide 3D animated film shot with strong close tactile foreground elements leading the eye right into the main landmark (immersive cinema lens, never tiny far-away architecture)."
        : "Wide establishing shot."
      : spec.shotType === "medium"
        ? is3DFilm
          ? "Intimate tight medium close-up 3D animated film shot (35mm cinema lens, shallow depth of field): close inside the scene so the hero architecture/objects feel right within arm's reach."
          : "Medium shot, closer to the main architecture."
        : is3DFilm
          ? "Dramatic tight close-up / macro 3D animated film shot (50mm cinema lens, creamy bokeh background): the exact hero object described in the Scene fills 50-65% of the central frame with rich weathered PBR textures and volumetric rim lighting."
          : "Detail shot of one meaningful object in its environment (pure still-life composition).";

  const fgCue =
    spec.foreground && spec.foreground !== "none" && FOREGROUND_PROMPTS[spec.foreground]
      ? `Foreground depth framing: ${FOREGROUND_PROMPTS[spec.foreground]}.`
      : "";

  const depthStyleCue =
    styleMode === "safideen_velvet_gold"
      ? "Depth separation: four crisp velvet-navy and champagne-gold planes with metallic rim light and subtle atmospheric haze between planes."
      : styleMode === "sabr_3d_diorama" || styleMode === "stylized_3d_pixar"
        ? "True 3D film depth separation: tactile close foreground edge element in soft bokeh, razor-sharp hero subject in mid-near plane, detailed traditional Islamic architecture behind, and atmospheric volumetric far background."
        : "Depth separation: distinct foreground, midground, far distance and sky planes for smooth 2.5D camera parallax.";

  const parts = [
    `${STYLE_MODE_PROMPTS[styleMode]}.`,
    `${is3DFilm ? "3D animated film shot (strictly no characters)" : "Background plate (no characters)"} — ${shotLine}`,
    `EXACT LITERAL SCENE TO DEPICT: ${spec.description || ENVIRONMENT_PROMPTS[spec.environment]} ${TIME_OF_DAY_PROMPTS[spec.timeOfDay]}. ${WEATHER_PROMPTS[spec.weather]}.`,
    spec.keyElements.length ? `Focal hero props & elements (prominent, close, tactile): ${spec.keyElements.slice(0, 6).join(", ")}.` : "",
    spec.subjectAnchor ? `Primary visual focus: ${spec.subjectAnchor}.` : "",
    fgCue,
    depthStyleCue,
    `Lighting: ${LIGHTING_PROMPTS[spec.lighting]}; atmospheric perspective fading into ${palette.horizon} haze.`,
    `Color palette: ${palette.skyTop}, ${palette.skyMid}, ${palette.horizon}, ${palette.far}, ${palette.mid}, ${palette.near}, light ${palette.light}.`,
    `Mood: ${spec.mood || "cinematic, awe-inspiring, reverent, warm"}.`,
    COMPOSITION_RULES,
    "Authentic traditional Islamic / Middle Eastern / Andalusian / Madinah craftsmanship where relevant: carved limestone, cedar wood, hammered brass lanterns, pointed arches, mashrabiya lattice, woven wool, geometric stone inlays (never European Tudor houses).",
    opts?.continuity
      ? "Match ONLY the theatrical 3D film rendering quality, PBR material richness, volumetric lighting style, and color grading of the reference image — depict a COMPLETELY NEW close-up subject, camera angle, and location strictly following the EXACT LITERAL SCENE TO DEPICT above (do NOT copy the reference image's room or objects)."
      : "",
    "Completely empty of animate beings: absolutely no people, no human figures or silhouettes, no faces, no hands, no animals or birds, no text, no letters, no calligraphy, no logos.",
    opts?.strict
      ? "STRICT: architecture, landscapes, weather, light, and tactile inanimate story props ONLY. If anything resembles a person or animal, replace it with a glowing brass lantern, carved wood, rope, stone, or olive branch."
      : "",
    `Avoid: ${NEGATIVE_CONSTRAINTS}.`,
  ];
  return parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

/**
 * Pools used by the procedural grammar fallback and scene swaps (6+ concrete,
 * 100% halal people-free, animal-free, text-free, instrument-free elements per scene).
 */
export const KEY_ELEMENT_POOLS: Record<KidsCinemaEnvironment, string[]> = {
  desert_dunes: [
    "lone woven tent with lantern",
    "wind ripples on golden sand",
    "distant empty canyon trail",
    "desert acacia tree",
    "sandstone rock arch",
    "smooth dune ridge",
  ],
  old_town: [
    "clay houses with carved wooden doors",
    "tall date palm trees",
    "small emerald dome",
    "hanging brass lanterns in alley",
    "circular stone well",
    "pointed arched gateway",
  ],
  masjid_exterior: [
    "twin slender minarets",
    "golden crescent finial",
    "marble courtyard fountain",
    "pointed arched colonnade",
    "lantern-lit stone steps",
    "geometric tile frieze",
  ],
  masjid_interior: [
    "carved stone mihrab arch",
    "wooden minbar steps",
    "rows of patterned prayer carpet",
    "suspended brass dome lamp",
    "mashrabiya lattice window",
    "closed ornate volume on wooden stand",
  ],
  oasis: [
    "calm reflective turquoise pool",
    "clusters of date palms",
    "smooth river stones",
    "concentric water ripples",
    "small mud-brick shelter",
    "golden dates on palm branch",
  ],
  mountain_valley: [
    "winding cobbled path",
    "drifting mist between peaks",
    "quiet rocky cave entrance",
    "stacked stone cairn",
    "distant silver waterfall",
    "layered limestone cliffs",
  ],
  souq_market: [
    "striped woven fabric awnings",
    "wicker baskets of dates",
    "polished brass dallah pot",
    "hanging pierced-metal lanterns",
    "burlap spice sacks",
    "arched cedar market stalls",
  ],
  home_interior: [
    "embroidered floor cushions",
    "closed book on carved wooden stand",
    "warm brass oil lamp",
    "open casement window to sky",
    "neatly folded prayer rug",
    "glazed clay water jug",
  ],
  garden_paradise: [
    "gentle crystal-clear streams",
    "blossoming orchard trees",
    "tall gate of golden light",
    "floating golden light motes",
    "fruit-laden green branches",
    "white marble garden steps",
  ],
  akhirah_plain: [
    "single weathered bare tree",
    "sun-cracked dry earth",
    "towering dramatic cloud bank",
    "distant golden horizon break",
    "scattered desert stones",
    "long straight empty road",
  ],
  sea_shore: [
    "gentle foaming waves",
    "wet sand mirror reflections",
    "distant limestone cliffs",
    "smooth coastal pebbles",
    "rocky tide headland",
    "shimmering moon path on water",
  ],
  night_sky_open: [
    "glowing milky way band",
    "silver crescent moon",
    "bright shooting star streak",
    "distant warm village windows",
    "lone olive tree on hill",
    "soft moonlit cloud wisps",
  ],
  path_to_gate: [
    "tall glowing arched gate",
    "lantern-lined stone path",
    "fragrant flower borders",
    "carved limestone steps",
    "warm light rays from archway",
    "trimmed cypress hedges",
  ],
  library_study: [
    "cedar shelves of closed books",
    "warm brass oil lamp",
    "glass inkwell and reed pen",
    "pointed arched window",
    "folding wooden reading stand",
    "tied parchment scroll tubes",
  ],
  lantern_alley_ramadan: [
    "strings of glowing fanoos lanterns",
    "wet cobblestone reflections",
    "carved mashrabiya balcony",
    "arched wooden doorway",
    "potted jasmine vine",
    "warm amber wall sconces",
  ],
  rain_courtyard_fountain: [
    "octagonal marble fountain",
    "concentric raindrop ripples",
    "glazed turquoise zellij tiles",
    "pointed cloister arches",
    "glistening wet marble flagstones",
    "hanging brass courtyard lamp",
  ],
  olive_grove_dawn: [
    "gnarled ancient olive trunks",
    "silvery-green olive branches",
    "terraced dry-stone wall",
    "woven olive harvest basket",
    "low golden morning mist",
    "narrow earthen garden path",
  ],
  palm_grove_harvest: [
    "tall date-palm canopy",
    "heavy golden date clusters",
    "clear stone irrigation channel",
    "woven palm-leaf baskets",
    "sun-dappled garden earth",
    "low mud-brick garden wall",
  ],
  snowy_mountain_masjid: [
    "snow-dusted masjid dome",
    "warm amber arched windows",
    "frosted pine trees",
    "stone lantern along snowy steps",
    "crisp alpine mountain peaks",
    "slender timber minaret",
  ],
  river_valley_waterwheel: [
    "giant wooden noria waterwheel",
    "stone aqueduct arches",
    "sparkling river cascade",
    "lush riverbank reeds",
    "mossy riverside boulders",
    "wooden footbridge railing",
  ],
  night_sea_ship_deck: [
    "polished teak dhow bow",
    "swaying brass mast lantern",
    "coiled hemp rigging rope",
    "furled canvas sail boom",
    "starlit ocean ripples",
    "crescent reflection on waves",
  ],
  minaret_rooftops_fajr: [
    "slender limestone minarets",
    "flat terraced clay rooftops",
    "golden dome finials",
    "fading morning stars",
    "peach-and-cobalt horizon band",
    "carved stone parapet",
  ],
  starlit_caravan_trail: [
    "staked brass trail lanterns",
    "winding canyon sand path",
    "glowing campfire embers",
    "woven saddlebags on ground",
    "natural sandstone arch",
    "dense desert starfield",
  ],
  ancient_ruins_lesson: [
    "weathered sandstone columns",
    "half-buried carved stone arch",
    "wind-drifted desert sand",
    "broken geometric stone frieze",
    "dramatic sunbeams through clouds",
    "dry desert scrub bushes",
  ],
  cave_mouth_mountain_night: [
    "rugged stone cave opening",
    "sea of silver valley mist",
    "luminous starry night sky",
    "smooth flat meditation stone",
    "distant jagged mountain ridge",
    "crescent moon glow on rock",
  ],
  wudu_courtyard_marble: [
    "white marble ablution basins",
    "polished brass water spouts",
    "clear flowing water channel",
    "carved geometric marble screen",
    "shaded colonnade arches",
    "potted courtyard citrus tree",
  ],
  desert_well_oasis_night: [
    "circular desert stone well",
    "wooden pulley beam and bucket",
    "warm brass lantern on rim",
    "clustered tall date-palm crowns",
    "silver moonlight on sand",
    "rippling water bucket reflection",
  ],
  flower_meadow_spring: [
    "carpet of spring wildflowers",
    "winding earthen footpath",
    "puffy sunlit cumulus clouds",
    "gentle green rolling hills",
    "distant blue mountain range",
    "blossoming almond tree",
  ],
  autumn_orchard: [
    "amber and russet orchard trees",
    "carpet of fallen golden leaves",
    "dry-stone garden wall",
    "wooden bench with warm lantern",
    "wicker basket of pomegranates",
    "slanted golden afternoon rays",
  ],
  misty_bamboo_bridge_path: [
    "curved timber footbridge",
    "clear stream over smooth pebbles",
    "drifting silver morning mist",
    "tall green reed stalks",
    "moss-covered stepping stones",
    "soft sunbeams through canopy",
  ],
  observatory_dome_stars: [
    "brass armillary astrolabe rings",
    "open stone observatory dome",
    "carved marble star-chart table",
    "sweeping milky way starfield",
    "warm oil lamp on stone ledge",
    "pointed arched skyward gallery",
  ],
  scroll_and_ink_desk: [
    "carved walnut scholar desk",
    "closed gilt-embossed volume",
    "cut-glass inkwell and reed pen",
    "rolled parchment scroll tubes",
    "warm brass oil lamp flame",
    "lattice window moonlight beam",
  ],
  sabr_moonlit_prayer_room: [
    "geometric woven prayer rug",
    "tall arched mashrabiya window",
    "diagonal silver moonlight beam",
    "warm brass floor lantern",
    "polished cedar floorboards",
    "wooden tasbih beads on cushion",
  ],
  sabr_emerald_masjid_door: [
    "tall emerald-green carved doors",
    "brass eight-point star inlays",
    "flanking warm stone lanterns",
    "polished cream marble steps",
    "pointed stone portal arch",
    "drifting golden light motes",
  ],
  sabr_rainy_highway_safar: [
    "rain-slicked winding asphalt road",
    "warm amber roadside lamp posts",
    "glowing puddle reflections",
    "misty twilight hill contours",
    "wooden milepost marker",
    "parting rain clouds at horizon",
  ],
  sabr_candle_sapling_hope: [
    "tender green sprouting sapling",
    "sheltered brass candle lantern",
    "dew-covered dark garden soil",
    "circle of smooth river pebbles",
    "warm golden rim-light halo",
    "drifting twilight mist",
  ],
  sabr_chasm_bridge_of_light: [
    "luminous golden arch bridge",
    "deep misty canyon chasm",
    "radiant horizon portal of light",
    "jagged dark cliff ledges",
    "ascending golden light motes",
    "volumetric vertical light shafts",
  ],
  sabr_mushaf_lectern_noor: [
    "carved walnut rehal book stand",
    "closed ornate gilt-edged book",
    "vertical shaft of golden noor",
    "soft patterned sanctuary carpet",
    "floating luminous dust motes",
    "arched alcove in warm shadow",
  ],
  safideen_velvet_minaret_skyline: [
    "velvet-navy layered masjid domes",
    "champagne-gold rim-lit minarets",
    "giant glowing crescent moon",
    "tiny warm amber window dots",
    "shimmering golden starfield",
    "soft horizon indigo mist",
  ],
  safideen_champagne_spotlight_arch: [
    "solitary obsidian horseshoe arch",
    "overhead champagne-gold spotlight cone",
    "floating metallic gold motes",
    "polished dark reflective floor",
    "eight-point geometric star lattice",
    "velvet-indigo ambient backdrop",
  ],
  safideen_seven_orbs_sanctuary: [
    "seven hovering golden light orbs",
    "circular marble colonnade arches",
    "mirror-still dark sanctuary pool",
    "golden ripples on water surface",
    "velvet-navy starry dome sky",
    "slender fluted stone pillars",
  ],
  safideen_starburst_desert_horizon: [
    "layered obsidian desert dune ridges",
    "radiant champagne-gold horizon starburst",
    "ascending golden light dust",
    "velvet-indigo night sky gradient",
    "crisp gold-rimmed dune crest",
    "distant solitary stone archway",
  ],
  terraced_mountain_village_dusk: [
    "stepped stone hillside houses",
    "warm glowing casement windows",
    "winding lantern-lit stone stairs",
    "terraced olive and fig gardens",
    "purple dusk valley mist",
    "slender village masjid minaret",
  ],
  andalusian_arch_garden_pool: [
    "multifoil Alhambra marble arches",
    "long emerald reflective pool",
    "manicured cypress tree rows",
    "carved stucco geometric spandrels",
    "low stone water fountain spout",
    "warm golden sunlight rays",
  ],
};
