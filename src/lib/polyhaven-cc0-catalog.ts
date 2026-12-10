/**
 * Poly Haven CC0 100% Free Photoscanned 3D Library Catalog (ZERO API Key, $0 Forever)
 *
 * Curated Salafi-Halal HDRI skies, 2K/4K photoscanned PBR textures, and real 3D models
 * served directly from https://api.polyhaven.com under the CC0 Public Domain license.
 *
 * Strictly isomorphic (zero Node.js imports) so both React UI and server functions share it.
 */

export type PolyHavenAssetType = "hdris" | "textures" | "models";

export type PolyHavenPbrSlot =
  | "floor"
  | "stone"
  | "sand"
  | "wood"
  | "rock"
  | "garden"
  | "plaster"
  | "planks"
  | "cloth_linen"
  | "cloth_velvet"
  | "carpet_woven";

export interface PolyHavenCuratedAsset {
  id: string;
  type: PolyHavenAssetType;
  labelBg: string;
  labelEn: string;
  usageBg: string;
  /** Semantic slot consumed by Blender 4.2 Cycles story animator */
  slot: string;
  paletteIds?: string[];
  targetHeightMeters?: number;
  thumbnailUrl: string;
  isCorePack: boolean;
}

export function getPolyHavenThumbUrl(id: string): string {
  return `https://cdn.polyhaven.com/asset_img/thumbs/${encodeURIComponent(id)}.png?width=360&height=240`;
}

/**
 * 6 Verified Real Photoscanned CC0 HDRI Skies (Zero API key, CC0 license).
 * Maps every Islamic Reels Studio palette to authentic 360-degree HDR environment lighting!
 */
export const POLYHAVEN_CURATED_HDRIS: PolyHavenCuratedAsset[] = [
  {
    id: "rogland_clear_night",
    type: "hdris",
    labelBg: "Звездно пустинно нощно небе (HDRI)",
    labelEn: "Rogland Clear Night Sky",
    usageBg: "Истинско 360° звездно нощно осветление за Midnight Sapphire и нощни джамийски сцени.",
    slot: "midnight_sapphire",
    paletteIds: ["midnight_sapphire"],
    thumbnailUrl: getPolyHavenThumbUrl("rogland_clear_night"),
    isCorePack: true,
  },
  {
    id: "belfast_sunset_puresky",
    type: "hdris",
    labelBg: "Златен пустинен залез (Pure Sky HDRI)",
    labelEn: "Belfast Sunset Pure Sky",
    usageBg: "Топла кехлибарена светлина за Desert Amber, пустинни дюни, кладенец и оазис.",
    slot: "desert_amber",
    paletteIds: ["desert_amber"],
    thumbnailUrl: getPolyHavenThumbUrl("belfast_sunset_puresky"),
    isCorePack: true,
  },
  {
    id: "kloppenheim_06_puresky",
    type: "hdris",
    labelBg: "Изумруден здрач (Pure Sky HDRI)",
    labelEn: "Kloppenheim 06 Twilight Pure Sky",
    usageBg: "Дълбоки изумрудени и златни тонове за Emerald Royal, градини и маслинова барака.",
    slot: "emerald_royal",
    paletteIds: ["emerald_royal"],
    thumbnailUrl: getPolyHavenThumbUrl("kloppenheim_06_puresky"),
    isCorePack: true,
  },
  {
    id: "kloofendal_48d_partly_cloudy_puresky",
    type: "hdris",
    labelBg: "Ясно слънчево небе (Pure Sky HDRI)",
    labelEn: "Kloofendal Clear Sunlit Pure Sky",
    usageBg: "Светло дневно небе за Parchment Scholar, Коран на рахле и исторически обяснения.",
    slot: "parchment_scholar",
    paletteIds: ["parchment_scholar"],
    thumbnailUrl: getPolyHavenThumbUrl("kloofendal_48d_partly_cloudy_puresky"),
    isCorePack: true,
  },
  {
    id: "satara_night_no_lamps",
    type: "hdris",
    labelBg: "Дълбока звездна обсидианова нощ (HDRI)",
    labelEn: "Satara Night (No Lamps)",
    usageBg: "Драматична тъмна звездна нощ за Obsidian Glow, Ал-Кахф, Тауба и Съдния ден.",
    slot: "obsidian_glow",
    paletteIds: ["obsidian_glow"],
    thumbnailUrl: getPolyHavenThumbUrl("satara_night_no_lamps"),
    isCorePack: true,
  },
  {
    id: "kiara_1_dawn",
    type: "hdris",
    labelBg: "Златна зора над хоризонта (HDRI)",
    labelEn: "Kiara 1 Dawn Sunrise",
    usageBg: "Изгревно небе за Фаджр, разделяне на морето и ковчега на Нух след бурята.",
    slot: "dawn",
    paletteIds: [],
    thumbnailUrl: getPolyHavenThumbUrl("kiara_1_dawn"),
    isCorePack: true,
  },
];

/**
 * Verified Real 2K Photoscanned CC0 PBR Texture Sets (Diffuse + Normal + Roughness + Displacement).
 * Upgrades Blender 4.2 Cycles surfaces from procedural shaders to genuine photoscanned cinema materials!
 */
export const POLYHAVEN_CURATED_TEXTURES: PolyHavenCuratedAsset[] = [
  {
    id: "marble_01",
    type: "textures",
    labelBg: "Полиран мрамор с жилки (2K PBR)",
    labelEn: "Marble 01 PBR",
    usageBg: "Реален мраморен под за джамийски дворове, шадравани, колонади и порти.",
    slot: "floor",
    thumbnailUrl: getPolyHavenThumbUrl("marble_01"),
    isCorePack: true,
  },
  {
    id: "sandstone_blocks_05",
    type: "textures",
    labelBg: "Древни пясъчникови блокове (2K PBR)",
    labelEn: "Sandstone Blocks 05 PBR",
    usageBg: "Истински издялан каменен зид за арки, колони, кладенеца на Юсуф и михраби.",
    slot: "stone",
    thumbnailUrl: getPolyHavenThumbUrl("sandstone_blocks_05"),
    isCorePack: true,
  },
  {
    id: "sand_01",
    type: "textures",
    labelBg: "Пустинни пясъчни вълни (2K PBR)",
    labelEn: "Desert Sand 01 PBR",
    usageBg: "Реален пустинен пясък с нормални карти за дюни, пътека през морето и оазис.",
    slot: "sand",
    thumbnailUrl: getPolyHavenThumbUrl("sand_01"),
    isCorePack: true,
  },
  {
    id: "dark_wood",
    type: "textures",
    labelBg: "Тъмен кедър и дъб (2K PBR)",
    labelEn: "Dark Wood PBR",
    usageBg: "Автентична дървесина за двойната порта, Ковчега на Нух и резбованото рахле.",
    slot: "wood",
    thumbnailUrl: getPolyHavenThumbUrl("dark_wood"),
    isCorePack: true,
  },
  {
    id: "rock_face_03",
    type: "textures",
    labelBg: "Скален масив за пещера (2K PBR)",
    labelEn: "Rock Face 03 PBR",
    usageBg: "Фотосканирана скална повърхност за пещерата Ал-Кахф и планинските долини.",
    slot: "rock",
    thumbnailUrl: getPolyHavenThumbUrl("rock_face_03"),
    isCorePack: true,
  },
  {
    id: "painted_plaster_wall",
    type: "textures",
    labelBg: "Топла ориенталска мазилка (2K PBR)",
    labelEn: "Painted Plaster Wall PBR",
    usageBg: "Автентични глинени и варосани стени за стаята за Коран и стария град.",
    slot: "plaster",
    thumbnailUrl: getPolyHavenThumbUrl("painted_plaster_wall"),
    isCorePack: true,
  },
  {
    id: "weathered_brown_planks",
    type: "textures",
    labelBg: "Старинни дървени дъски (2K PBR)",
    labelEn: "Weathered Brown Planks PBR",
    usageBg: "Реални дървени подове и корабна палуба за уютни сцени и морски истории.",
    slot: "planks",
    thumbnailUrl: getPolyHavenThumbUrl("weathered_brown_planks"),
    isCorePack: false,
  },
  {
    id: "forrest_ground_01",
    type: "textures",
    labelBg: "Естествена градинска земя (2K PBR)",
    labelEn: "Forest Ground 01 PBR",
    usageBg: "Органична почва и листа за маслиновата горичка, Барака и Садака Джария.",
    slot: "garden",
    thumbnailUrl: getPolyHavenThumbUrl("forrest_ground_01"),
    isCorePack: false,
  },
  {
    id: "rough_linen",
    type: "textures",
    labelBg: "Тъкан пустинен лен (2K PBR)",
    labelEn: "Rough Woven Linen PBR",
    usageBg: "Реална тъкана нормална и roughness карта за тоуба, тюрбана и шала на 3D героя.",
    slot: "cloth_linen",
    thumbnailUrl: getPolyHavenThumbUrl("rough_linen"),
    isCorePack: true,
  },
  {
    id: "velour_velvet",
    type: "textures",
    labelBg: "Царски кадифен бишт (2K PBR)",
    labelEn: "Velour Velvet Fabric PBR",
    usageBg: "Богата кадифено-вълнена текстура с естествена нишка за наметалото и мантията.",
    slot: "cloth_velvet",
    thumbnailUrl: getPolyHavenThumbUrl("velour_velvet"),
    isCorePack: true,
  },
  {
    id: "fabric_pattern_07",
    type: "textures",
    labelBg: "Тъкан ориенталски килим (2K PBR)",
    labelEn: "Woven Ornamental Carpet PBR",
    usageBg: "Истинска тъкана шарка и релеф за молитвения килим в джамията (вместо плосък зелен куб).",
    slot: "carpet_woven",
    thumbnailUrl: getPolyHavenThumbUrl("fabric_pattern_07"),
    isCorePack: true,
  },
];

/**
 * Verified Real Photoscanned Halal 3D Models (.gltf + PBR textures, CC0 Public Domain).
 * ZERO humans, ZERO faces, ZERO animals, ZERO musical instruments, ZERO idols!
 */
export const POLYHAVEN_CURATED_MODELS: PolyHavenCuratedAsset[] = [
  {
    id: "Lantern_01",
    type: "models",
    labelBg: "Античен месингов фенер (3D GLTF)",
    labelEn: "Antique Brass Lantern 01",
    usageBg: "Автоматично се люлее в 3D сцената „Джамия на зората“ и нощните колонади.",
    slot: "brass_islamic_lantern",
    targetHeightMeters: 1.15,
    thumbnailUrl: getPolyHavenThumbUrl("Lantern_01"),
    isCorePack: true,
  },
  {
    id: "namaqualand_boulder_02",
    type: "models",
    labelBg: "Масивна пустинна скала (3D GLTF)",
    labelEn: "Namaqualand Monumental Boulder",
    usageBg: "Истинска фотосканирана скала, която се отмества физически в историята „Ал-Кахф“.",
    slot: "cave_boulder_arch",
    targetHeightMeters: 3.4,
    thumbnailUrl: getPolyHavenThumbUrl("namaqualand_boulder_02"),
    isCorePack: true,
  },
  {
    id: "tree_small_02",
    type: "models",
    labelBg: "Органично древно дърво (3D GLTF)",
    labelEn: "Realistic Tree Small 02",
    usageBg: "Израства и се поклаща на вятъра в сцените за Садака Джария и Барака.",
    slot: "ancient_olive_tree",
    targetHeightMeters: 4.2,
    thumbnailUrl: getPolyHavenThumbUrl("tree_small_02"),
    isCorePack: true,
  },
  {
    id: "island_tree_01",
    type: "models",
    labelBg: "Оазисно крайбрежно дърво (3D GLTF)",
    labelEn: "Oasis Island Tree 01",
    usageBg: "Оформя пустинния оазис до древния кладенец в историята на пророк Юсуф.",
    slot: "oasis_palm_cluster",
    targetHeightMeters: 5.0,
    thumbnailUrl: getPolyHavenThumbUrl("island_tree_01"),
    isCorePack: true,
  },
  {
    id: "brass_candleholders",
    type: "models",
    labelBg: "Месингови свещници (3D GLTF)",
    labelEn: "Antique Brass Candleholders",
    usageBg: "Топло осветление за вътрешни джамийски арки и уютната стая за Коран.",
    slot: "sanctuary_brass",
    targetHeightMeters: 0.85,
    thumbnailUrl: getPolyHavenThumbUrl("brass_candleholders"),
    isCorePack: true,
  },
  {
    id: "treasure_chest",
    type: "models",
    labelBg: "Дървен обкован сандък (3D GLTF)",
    labelEn: "Antique Bound Chest",
    usageBg: "Символ на скрита награда, Садака и древни кервани.",
    slot: "sadaqah_chest",
    targetHeightMeters: 0.95,
    thumbnailUrl: getPolyHavenThumbUrl("treasure_chest"),
    isCorePack: true,
  },
  {
    id: "tea_set_01",
    type: "models",
    labelBg: "Традиционен сервиз за гостоприемство (3D GLTF)",
    labelEn: "Traditional Hospitality Tea Set",
    usageBg: "Уютно ислямско гостоприемство в домашната стая за знание и размисъл.",
    slot: "hospitality_tea",
    targetHeightMeters: 0.42,
    thumbnailUrl: getPolyHavenThumbUrl("tea_set_01"),
    isCorePack: true,
  },
  {
    id: "ship_pinnace",
    type: "models",
    labelBg: "Древен дървен кораб (3D GLTF)",
    labelEn: "Historic Wooden Sailing Ship",
    usageBg: "Реален 3D дървен кораб за бурно море, Тауаккул и историята за Ковчега.",
    slot: "wooden_ark_ship",
    targetHeightMeters: 3.6,
    thumbnailUrl: getPolyHavenThumbUrl("ship_pinnace"),
    isCorePack: false,
  },
  {
    id: "boulder_01",
    type: "models",
    labelBg: "Мъхеста планинска скала (3D GLTF)",
    labelEn: "Verdant Mountain Boulder 01",
    usageBg: "Допълнителен скален декор за пещерни и планински истории.",
    slot: "mountain_boulder",
    targetHeightMeters: 2.2,
    thumbnailUrl: getPolyHavenThumbUrl("boulder_01"),
    isCorePack: false,
  },
  {
    id: "coastal_cliff_04",
    type: "models",
    labelBg: "Крайбрежна скала (3D GLTF)",
    labelEn: "Coastal Sea Cliff 04",
    usageBg: "Скалисти брегове за историите на пророк Муса и пророк Нух.",
    slot: "sea_cliff",
    targetHeightMeters: 4.0,
    thumbnailUrl: getPolyHavenThumbUrl("coastal_cliff_04"),
    isCorePack: false,
  },
  {
    id: "wooden_table_02",
    type: "models",
    labelBg: "Древна дървена маса (3D GLTF)",
    labelEn: "Rustic Wooden Table 02",
    usageBg: "За сцени с ръкописи, книги на знанието и пясъчния часовник.",
    slot: "scholar_table",
    targetHeightMeters: 0.9,
    thumbnailUrl: getPolyHavenThumbUrl("wooden_table_02"),
    isCorePack: false,
  },
];

export const POLYHAVEN_CURATED_ALL: PolyHavenCuratedAsset[] = [
  ...POLYHAVEN_CURATED_HDRIS,
  ...POLYHAVEN_CURATED_TEXTURES,
  ...POLYHAVEN_CURATED_MODELS,
];

const NON_HALAL_POLYHAVEN_REGEX =
  /\b(statue|bust|sculpture|figurine|mannequin|human|person|woman|female|girl|lady|man|male|boy|face|portrait|facial|mask|skull|skeleton|bone|corpse|angel|devil|demon|animal|bird|eagle|owl|pigeon|duck|chicken|horse|camel|lion|tiger|bear|wolf|dog|cat|fish|whale|dolphin|deer|stag|cow|pig|boar|sheep|goat|monkey|elephant|frog|snake|lizard|dragon|insect|butterfly|bee|spider|guitar|violin|cello|piano|drum|trumpet|sax|flute|harp|accordion|banjo|ukulele|boombox|speaker|turntable|dj|wine|beer|whiskey|vodka|liquor|alcohol|champagne|cocktail|pub|tavern|saloon|cross|crucifix|church|cathedral|chapel|monastery|altar|buddha|shrine|idol|totem|tarot|occult|witch|halloween|jack_o_lantern|casino|poker|dice|slot_machine|cigarette|cigar|tobacco|bikini|lingerie|nude|naked|teddy|doll|plush|character|warrior|knight|soldier|monster|zombie|gargoyle)\b/i;

/**
 * Strictly enforces Salafi Halal asset rules across all Poly Haven search results:
 * blocks humans, faces, animals/creatures, statues/idols, musical instruments, alcohol, churches/crosses.
 */
export function isPolyHavenAssetHalal(
  id: string,
  name: string = "",
  categories: string[] = [],
  tags: string[] = [],
): boolean {
  const combined = `${id} ${name} ${categories.join(" ")} ${tags.join(" ")}`
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    // Geological cliff/rock faces are natural stone formations, not living faces
    .replace(/\b(rock|cliff|mountain|quarry|granite|stone)\s+face\b/g, "$1 cliff");
  if (NON_HALAL_POLYHAVEN_REGEX.test(combined)) {
    return false;
  }
  return true;
}

/**
 * Maps any Islamic Reels Studio paletteId to its curated Poly Haven CC0 HDRI sky ID.
 */
export function pickHdriIdForPalette(paletteId: string | undefined): string {
  switch (paletteId) {
    case "desert_amber":
      return "belfast_sunset_puresky";
    case "emerald_royal":
      return "kloppenheim_06_puresky";
    case "parchment_scholar":
      return "kloofendal_48d_partly_cloudy_puresky";
    case "obsidian_glow":
      return "satara_night_no_lamps";
    case "midnight_sapphire":
    default:
      return "rogland_clear_night";
  }
}
