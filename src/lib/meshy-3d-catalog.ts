/**
 * Meshy API v2 — Salafi Halal 3D Asset Catalog & Blender 4.2 Cycles Story Scene Registry
 *
 * Strict Salafi Halal 3D rules:
 * - ZERO 3D humans, ZERO faces, ZERO eyes/nose/mouth, ZERO women, ZERO animals/birds/creatures,
 *   ZERO musical instruments, ZERO occult/magic symbols, NEVER Prophets or Angels.
 * - 100% realistic architectural, historical, natural & symbolic 3D story props/environments
 *   that load straight into Blender 4.2 LTS Cycles (.glb with full PBR albedo/roughness/normal maps)
 *   to animate Quranic ayahs, Hadith parables, and Islamic stories.
 */

export type Blender3DStorySceneId =
  | "story_mosque_dawn"
  | "story_desert_well_oasis"
  | "story_parting_sea_storm"
  | "story_cave_boulder_opening"
  | "story_mizan_scales_judgment"
  | "story_quran_revelation_light"
  | "story_sanctuary_gate_opening"
  | "story_growing_olive_barakah"
  | "story_breaking_chains_freedom"
  | "story_hourglass_asr_time"
  | "story_ark_waves_tawakkul"
  | "story_wudu_courtyard_water"
  | "story_medina_courtyard_arch"
  | "story_andalusian_courtyard"
  | "story_starlit_observatory"
  | "story_mountain_fajr_summit"
  | "story_cedar_scholar_library"
  | "story_lantern_stone_corridor"
  | "story_rain_mercy_courtyard"
  | "story_mihrab_light_sanctuary"
  | "story_sundial_stone_pavilion"
  | "story_date_palm_stream"
  | "story_fortress_shield_bastion"
  | "story_desert_caravan_path";

export const ALL_BLENDER_3D_STORY_SCENES: Blender3DStorySceneId[] = [
  "story_mosque_dawn",
  "story_desert_well_oasis",
  "story_parting_sea_storm",
  "story_cave_boulder_opening",
  "story_mizan_scales_judgment",
  "story_quran_revelation_light",
  "story_sanctuary_gate_opening",
  "story_growing_olive_barakah",
  "story_breaking_chains_freedom",
  "story_hourglass_asr_time",
  "story_ark_waves_tawakkul",
  "story_wudu_courtyard_water",
  "story_medina_courtyard_arch",
  "story_andalusian_courtyard",
  "story_starlit_observatory",
  "story_mountain_fajr_summit",
  "story_cedar_scholar_library",
  "story_lantern_stone_corridor",
  "story_rain_mercy_courtyard",
  "story_mihrab_light_sanctuary",
  "story_sundial_stone_pavilion",
  "story_date_palm_stream",
  "story_fortress_shield_bastion",
  "story_desert_caravan_path",
];

export interface MeshyStoryAssetPreset {
  id: string;
  labelBg: string;
  labelEn: string;
  category: "architecture" | "nature" | "story_prop" | "relic";
  sceneIds: Blender3DStorySceneId[];
  /** Target real-world height in Blender meters for automatic GLB normalization */
  targetHeightMeters: number;
  /** Default placement [x, y, z] in Blender scene coordinates */
  defaultLocation: [number, number, number];
  /** Core geometry prompt for Meshy Preview */
  prompt: string;
  /** PBR surface texturing prompt for Meshy Refine */
  texturePrompt: string;
  /** Bulgarian description of which Ayahs / stories use this 3D asset */
  storyUsageBg: string;
}

export const MESHY_ISLAMIC_STORY_ASSETS: MeshyStoryAssetPreset[] = [
  {
    id: "ornate_quran_rehal",
    labelBg: "Коран на резбовано рахле",
    labelEn: "Open Ornate Quran on Wooden Rehal",
    category: "story_prop",
    sceneIds: ["story_quran_revelation_light"],
    targetHeightMeters: 1.55,
    defaultLocation: [0, 2.6, 0],
    prompt:
      "Carved walnut wood Islamic X-shaped book stand rehal holding a thick open antique hardcover book with curved parchment pages, museum quality realistic 3D prop, intricate geometric wood carving, zero text, zero letters",
    texturePrompt:
      "Rich oiled walnut wood grain with subtle gold leaf filigree inlays, aged warm cream parchment paper texture, embossed burgundy and gold leather book cover, photorealistic PBR materials",
    storyUsageBg: "Аяти от Корана, откровение, знание, Сунна и четене",
  },
  {
    id: "brass_islamic_lantern",
    labelBg: "Месингов ислямски фенер",
    labelEn: "Pierced Brass Islamic Lantern",
    category: "story_prop",
    sceneIds: ["story_mosque_dawn", "story_sanctuary_gate_opening"],
    targetHeightMeters: 1.15,
    defaultLocation: [0, 2.2, 1.8],
    prompt:
      "Intricate antique Moroccan octagonal hanging brass lantern with geometric filigree cutouts, pointed dome finial, chain ring on top, realistic 3D architectural prop",
    texturePrompt:
      "Aged hammered antique brass metal with warm golden patina, frosted amber stained glass panels inside, photorealistic PBR roughness and metallic maps",
    storyUsageBg: "Нощен намаз, Тахаджуд, Фаджр, светлина в тъмнината",
  },
  {
    id: "mizan_balance_scale",
    labelBg: "Златна везна Мизан",
    labelEn: "Antique Golden Mizan Balance Scale",
    category: "story_prop",
    sceneIds: ["story_mizan_scales_judgment"],
    targetHeightMeters: 2.6,
    defaultLocation: [0, 3.0, 0],
    prompt:
      "Monumental antique ornate balance scale with carved pedestal pillar, sculpted crossbar beam, and two suspended hammered metal weighing pans on chains, realistic museum 3D sculpture",
    texturePrompt:
      "Brushed antique 24k gold and aged dark bronze metal with fine engraved geometric patterns, photorealistic PBR metallic specular reflections",
    storyUsageBg: "Съдният ден, делата, Дунйа срещу Ахира, справедливост",
  },
  {
    id: "desert_stone_well",
    labelBg: "Древен пустинен каменен кладенец",
    labelEn: "Ancient Desert Sandstone Well",
    category: "architecture",
    sceneIds: ["story_desert_well_oasis"],
    targetHeightMeters: 2.2,
    defaultLocation: [0, 3.4, 0],
    prompt:
      "Ancient Middle Eastern circular sandstone water well with weathered stacked stone blocks, weathered timber crossbeam and wooden bucket rope pulley, realistic 3D historical environment prop",
    texturePrompt:
      "Sun-baked desert sandstone masonry with sand dust in crevices, aged sun-bleached cedar wood, natural hemp rope, photorealistic PBR stone displacement and roughness",
    storyUsageBg: "Историята на пророк Юсуф, пустинята, покаяние, препитание (ризк)",
  },
  {
    id: "carved_mosque_gate",
    labelBg: "Резбована порта на джамия",
    labelEn: "Monumental Carved Islamic Arch Gate",
    category: "architecture",
    sceneIds: ["story_sanctuary_gate_opening", "story_mosque_dawn"],
    targetHeightMeters: 4.6,
    defaultLocation: [0, 4.6, 0],
    prompt:
      "Monumental pointed Islamic limestone archway frame with heavy intricately carved geometric wooden double doors and brass ring knockers, classical Andalusian architecture, photorealistic 3D structure",
    texturePrompt:
      "Warm carved sandstone limestone blocks, dark cedar wood panels with brass geometric studs and forged bronze rings, photorealistic PBR materials",
    storyUsageBg: "Вратите на милостта, Дженнет, Дуа като ключ, влизане в джамия",
  },
  {
    id: "ancient_olive_tree",
    labelBg: "Древно маслиново дърво",
    labelEn: "Ancient Mediterranean Olive Tree",
    category: "nature",
    sceneIds: ["story_growing_olive_barakah"],
    targetHeightMeters: 4.2,
    defaultLocation: [0, 4.2, 0],
    prompt:
      "Ancient gnarled Mediterranean olive tree with twisted sculpted wooden trunk, spreading branches and rich silvery-green foliage canopy, photorealistic 3D nature asset",
    texturePrompt:
      "Deeply furrowed weathered olive bark, realistic sunlit silvery-olive leaves with subtle organic variation, photorealistic PBR vegetation materials",
    storyUsageBg: "Садака джария, барака, Сура Ат-Тин, плодовете на добрите дела",
  },
  {
    id: "wooden_ark_ship",
    labelBg: "Древен дървен кораб / ковчег",
    labelEn: "Ancient Timber Sailing Ark",
    category: "relic",
    sceneIds: ["story_ark_waves_tawakkul"],
    targetHeightMeters: 3.4,
    defaultLocation: [0, 4.5, 0.2],
    prompt:
      "Ancient monumental handcrafted weathered timber wooden ark ship hull with curved ribbed planks and sturdy deck cabin, historical epic 3D vessel, zero people, zero animals",
    texturePrompt:
      "Dark weathered wet oak and cedar wood planks, iron rivets, tar-sealed seams, sea spray sheen, photorealistic PBR wood and wetness maps",
    storyUsageBg: "Историята на пророк Нух, ковчегът и големият потоп в бурно море",
  },
  {
    id: "carved_marble_fountain",
    labelBg: "Мраморен шадраван за абдест",
    labelEn: "Andalusian Marble Courtyard Fountain",
    category: "architecture",
    sceneIds: ["story_wudu_courtyard_water"],
    targetHeightMeters: 1.9,
    defaultLocation: [0, 3.0, 0],
    prompt:
      "Octagonal classical Andalusian carved white marble courtyard fountain basin with tiered scalloped water spout and geometric tiled rim, realistic 3D Islamic architecture",
    texturePrompt:
      "Polished veined cream and white Carrara marble with wet glossy water rims and emerald zellige tile inlays, photorealistic PBR marble",
    storyUsageBg: "Абдест, чистота, реките на Дженнет, покой на сърцето (Сакина)",
  },
  {
    id: "cave_boulder_arch",
    labelBg: "Пещера и масивна скала",
    labelEn: "Weathered Limestone Cave Boulder",
    category: "nature",
    sceneIds: ["story_cave_boulder_opening"],
    targetHeightMeters: 3.6,
    defaultLocation: [0, 3.6, 0],
    prompt:
      "Massive craggy weathered desert limestone rock boulder with natural geological fractures and strata, photorealistic 3D nature scan",
    texturePrompt:
      "Layered warm grey-ochre fractured limestone rock with desert sand sediment and deep crevices, photorealistic 4K PBR rock displacement",
    storyUsageBg: "Тримата в пещерата, Сура Ал-Кахф, пещерата Хира и масивната скала",
  },
  {
    id: "antique_hourglass",
    labelBg: "Античен пясъчен часовник",
    labelEn: "Ornate Brass & Glass Hourglass",
    category: "story_prop",
    sceneIds: ["story_hourglass_asr_time"],
    targetHeightMeters: 2.3,
    defaultLocation: [0, 2.8, 0],
    prompt:
      "Ornate antique Islamic brass hourglass with four twisted bronze columns, carved geometric end caps, and clear twin blown-glass bulbs filled with fine sand, realistic 3D prop",
    texturePrompt:
      "Polished aged brass metalwork, crystal clear refractive glass, sparkling fine golden desert sand, photorealistic PBR materials",
    storyUsageBg: "Сура Ал-Аср, краткият живот, времето, бързане към покаяние",
  },
  {
    id: "islamic_fortress_shield",
    labelBg: "Златен геометричен щит",
    labelEn: "Embossed Bronze & Gold Geometric Shield",
    category: "story_prop",
    sceneIds: ["story_breaking_chains_freedom", "story_mosque_dawn"],
    targetHeightMeters: 1.9,
    defaultLocation: [0, 2.8, 1.4],
    prompt:
      "Historical circular domed Islamic brass and steel kalkan shield with concentric embossed geometric star patterns and raised central boss, zero text, realistic museum 3D artifact",
    texturePrompt:
      "Damascus hammered dark steel with inlaid 24k gold geometric arabesque bands and brushed bronze rim, photorealistic PBR metal",
    storyUsageBg: "Търпение (Сабр), защита от шейтана, зикр, устояване на изпитания",
  },
  {
    id: "iron_heavy_chains",
    labelBg: "Ковани железни вериги",
    labelEn: "Forged Heavy Iron Chain Links",
    category: "story_prop",
    sceneIds: ["story_breaking_chains_freedom"],
    targetHeightMeters: 1.5,
    defaultLocation: [0, 2.6, 1.3],
    prompt:
      "Heavy hand-forged medieval dark iron chain links stretched horizontally with realistic hammered metal texture, photorealistic 3D prop",
    texturePrompt:
      "Dark oxidized forged iron with rough pitted surface, subtle worn silver edges and dry rust accents, photorealistic PBR metal",
    storyUsageBg: "Освобождение от грехове, Тауба, разкъсване на лоши навици",
  },
  {
    id: "oasis_palm_cluster",
    labelBg: "Пустинни финикови палми",
    labelEn: "Desert Oasis Date Palm Tree",
    category: "nature",
    sceneIds: ["story_desert_well_oasis", "story_growing_olive_barakah"],
    targetHeightMeters: 5.5,
    defaultLocation: [-2.8, 4.4, 0],
    prompt:
      "Tall realistic Arabian date palm tree with textured diamond-patterned trunk, graceful arching green fronds and golden date clusters, photorealistic 3D tree",
    texturePrompt:
      "Fibrous brown palm bark, sunlit deep green palm fronds with realistic translucency, amber-gold ripe dates, photorealistic PBR foliage",
    storyUsageBg: "Оазис, Медина, препитание (Ризк), пустинни истории",
  },
];

const MESHY_FORBIDDEN_RE =
  /\b(woman|women|girl|female|man|human|person|character|face|eyes|nose|mouth|portrait|statue|idol|god|angel|prophet|animal|bird|dog|cat|horse|camel|lion|fish|music|guitar|piano|drum|violin|crystal ball|magic|witch|occult|pentagram|skull|demon)\b|(жена|жени|момиче|човек|лице|очи|нос|уста|статуя|идол|ангел|пророк|животно|птица|кон|камила|лъв|музика|китара|магия|кристална топка|амулет|талисман)/iu;

const MESHY_HALAL_NEGATIVE =
  "ZERO people, ZERO humans, ZERO faces, ZERO eyes, ZERO animals, ZERO birds, ZERO creatures, ZERO statues, ZERO idols, ZERO text, ZERO letters, ZERO musical instruments, ZERO occult or magic objects";

export function buildSalafiHalalMeshyPrompt(
  rawPrompt: string,
  rawTexturePrompt?: string,
): {
  prompt: string;
  texturePrompt: string;
  sanitizedOriginal: string;
  rejectedTerms: string[];
} {
  const rejectedTerms: string[] = [];
  let cleaned = String(rawPrompt || "").trim();

  // Strip any forbidden living/haram terms cleanly before sending to Meshy
  cleaned = cleaned.replace(
    new RegExp(MESHY_FORBIDDEN_RE.source, "giu"),
    (match) => {
      rejectedTerms.push(match);
      return "ornate Islamic architectural monument";
    },
  );
  cleaned = cleaned.replace(/\s+/g, " ").trim();
  if (cleaned.length < 6) {
    cleaned = "Ornate carved classical Islamic stone archway and brass lantern";
  }

  const prompt = `${cleaned}. Photorealistic museum-grade 3D architectural/nature asset for Blender Cycles rendering. STRICTLY HALAL: ${MESHY_HALAL_NEGATIVE}.`.slice(
    0,
    590,
  );
  const textureBase =
    rawTexturePrompt && rawTexturePrompt.trim().length > 4
      ? rawTexturePrompt.trim()
      : "Photorealistic 4K PBR weathered stone, carved walnut wood, and antique brushed gold metalwork with subtle wear and natural roughness";
  const texturePrompt = `${textureBase}. No text, no faces, no symbols.`.slice(0, 590);

  return { prompt, texturePrompt, sanitizedOriginal: cleaned, rejectedTerms };
}

export function validateMeshyHalalPrompt(prompt: string): {
  safe: boolean;
  violations: string[];
} {
  const violations: string[] = [];
  const lower = String(prompt || "").toLowerCase();
  if (/\b(human face|realistic human|woman|girl|female|animal|bird|statue|idol|crystal ball|guitar|piano)\b/i.test(lower)) {
    violations.push("Prompt contains forbidden living creature, face, or non-Halal object.");
  }
  return { safe: violations.length === 0, violations };
}

/**
 * Dignified architectural courtyard & sanctuary 3D scenes with smooth honed perspective
 * stone/marble floors that harmonize 100% with stylized 2D faceless characters.
 */
export const ARCHITECTURAL_COURTYARD_STORY_SCENES: Blender3DStorySceneId[] = [
  "story_sanctuary_gate_opening",
  "story_medina_courtyard_arch",
  "story_andalusian_courtyard",
  "story_mihrab_light_sanctuary",
  "story_lantern_stone_corridor",
  "story_mosque_dawn",
  "story_rain_mercy_courtyard",
];

const EXPLICIT_PARTING_SEA_RE =
  /(?<![а-яё])(муса|мойсей|фараон\w*|океан\w*)(?![а-яё])|червено\s*море|разцеп\w*.*море|море\w*.*разцеп\w*|раздел\w*.*море|море\w*.*раздел\w*|морски\s+вълни/iu;

const EXPLICIT_ARK_FLOOD_RE =
  /(?<![а-яё])(нух|ной|ковчег\w*|кораб\w*|потоп\w*)(?![а-яё])|бурно\s+море|(?<!светлинни\s)(?<!звукови\s)(?<![а-яё])вълни(те)?(?![а-яё])/iu;

const EXPLICIT_CAVE_BOULDER_RE =
  /(?<![а-яё])(пещер\w*|кахф|хира|канара\w*|скала(?:та)?|скали(?:те)?)(?![а-яё])/iu;

export function isExplicitPartingSeaSceneText(text: string): boolean {
  return EXPLICIT_PARTING_SEA_RE.test(String(text || ""));
}

export function isExplicitArkSceneText(text: string): boolean {
  return EXPLICIT_ARK_FLOOD_RE.test(String(text || ""));
}

export function isExplicitCaveSceneText(text: string): boolean {
  return EXPLICIT_CAVE_BOULDER_RE.test(String(text || ""));
}

/**
 * Ensures restricted miracle/terrain scenes (`story_ark_waves_tawakkul`, `story_parting_sea_storm`,
 * `story_cave_boulder_opening`) are NEVER used unless the text explicitly depicts Nuh's ark/flood,
 * Musa's sea, or a cave/boulder. Re-routes any mismatched scene to a harmonious architectural courtyard.
 */
export function sanitizeBlender3DStorySceneChoice(
  candidate: Blender3DStorySceneId,
  spokenText: string,
  titleText = "",
  sceneIndex = 0,
): Blender3DStorySceneId {
  const combined = `${spokenText || ""} ${titleText || ""}`;
  if (candidate === "story_ark_waves_tawakkul" && !isExplicitArkSceneText(combined)) {
    return pickBlender3DStorySceneForText(spokenText, titleText, sceneIndex).storyScene;
  }
  if (candidate === "story_parting_sea_storm" && !isExplicitPartingSeaSceneText(combined)) {
    return pickBlender3DStorySceneForText(spokenText, titleText, sceneIndex).storyScene;
  }
  if (candidate === "story_cave_boulder_opening" && !isExplicitCaveSceneText(combined)) {
    return pickBlender3DStorySceneForText(spokenText, titleText, sceneIndex).storyScene;
  }
  return candidate;
}

/**
 * Maps any Bulgarian Quran Ayah / Hadith / Islamic story sentence to the most realistic
 * animated Blender 4.2 Cycles 3D story scene + matching Meshy GLB hero asset IDs!
 *
 * Matches `spokenText` FIRST (using proper Cyrillic word boundaries so e.g. 'рай' NEVER falsely
 * matches inside 'безкрайната'!) and balances usage across the video so every sentence gets
 * a rich, distinct, semantically faithful 3D environment.
 */
export function pickBlender3DStorySceneForText(
  spokenText: string,
  titleText = "",
  sceneIndex = 0,
  prevScene?: Blender3DStorySceneId,
  usedCounts?: Map<Blender3DStorySceneId, number>,
): {
  storyScene: Blender3DStorySceneId;
  assetIds: string[];
} {
  const sentenceLower = String(spokenText || "").toLowerCase();
  const titleLower = String(titleText || "").toLowerCase();

  const matchScenesInText = (txt: string): Blender3DStorySceneId[] => {
    if (!txt.trim()) return [];
    const hits: Blender3DStorySceneId[] = [];
    const push = (id: Blender3DStorySceneId) => {
      if (!hits.includes(id)) hits.push(id);
    };

    // 1. Strictly gated prophetic / miracle outdoor scenes (ONLY explicit lexical cues!)
    if (EXPLICIT_PARTING_SEA_RE.test(txt)) {
      push("story_parting_sea_storm");
    }
    if (EXPLICIT_ARK_FLOOD_RE.test(txt)) {
      push("story_ark_waves_tawakkul");
    }
    if (EXPLICIT_CAVE_BOULDER_RE.test(txt)) {
      push("story_cave_boulder_opening");
    }

    // 2. Concrete literal 3D relic/prop cues (explicit chains before general virtues)
    if (/(?<![а-яё])(вериг\w*|окови(?:те)?|робств\w*)(?![а-яё])|разкъс\w*.*вериг/iu.test(txt)) {
      push("story_breaking_chains_freedom");
    }

    // 3. Dignified architectural courtyards, sanctuaries & halls (harmonious smooth floors for virtues & 2D actors)
    if (/(дъжд|капк|облак.*милост|съживява.*земя|благословен.*вода|милост\w*\s+на\s+аллах)/iu.test(txt)) {
      push("story_rain_mercy_courtyard");
    }
    if (/(библиотек|перата|страниц|свитък|учени|мъдрост|книги|записан)/iu.test(txt)) {
      push("story_cedar_scholar_library");
    }
    if (/(?<![а-яё])(хая|срам\w*|скромност\w*|целомъдри\w*|ахляк\w*|нрав\w*|благонрави\w*|достойнств\w*|андалус\w*)(?![а-яё])|дворец.*мир|хармони|красота.*ислям/iu.test(txt)) {
      push("story_andalusian_courtyard");
    }
    if (/(?<![а-яё])(медина|колонад\w*|аркад\w*|саляф\w*|братств\w*|братя\w*|праведн\w*|сподвижниц\w*|сабр|търпени\w*|уповани\w*|тауаккул)(?![а-яё])|праведни.*предци/iu.test(txt)) {
      push("story_medina_courtyard_arch");
    }
    if (/(врата|порта|ключ|дженнет|(?<![а-яё])рай(?![а-яё])|(?<![а-яё])изход\w*(?![а-яё])|лекота|облекчени|отвори\s+(?:врат|порт)|милост)/iu.test(txt)) {
      push("story_sanctuary_gate_opening");
    }
    if (/(михраб|кибла|имам|хушу|смирени\w*|поклонени\w*|(?<![а-яё])сърце\w*(?![а-яё])|(?<![а-яё])сърца\w*(?![а-яё])|сакина|(?<![а-яё])покой(?![а-яё])|искреност|ихляс)/iu.test(txt)) {
      push("story_mihrab_light_sanctuary");
    }
    if (/(коридор|фенер.*път|светлина.*мрак|нощен.*преход|прав\w*\s+път|сират|пътека|насока|хидая|пътеводств)/iu.test(txt)) {
      push("story_lantern_stone_corridor");
    }
    if (/(джамия|намаз|суджуд|(?<![а-яё])фаджр(?![а-яё])|(?<![а-яё])зора(?![а-яё])|тахаджуд|молитв|молиш|помолиш|надяваш|(?<![а-яё])дуа(?![а-яё])|таухид|единобожи|единствения\s+творец|творец)/iu.test(txt)) {
      push("story_mosque_dawn");
    }
    if (/(абдест|уду|извор|шадраван|чистот|чисто|изми|пречист|опрощени|прошк|простя|прощавам|покаяни|тауба)/iu.test(txt)) {
      push("story_wudu_courtyard_water");
    }

    // 4. Symbolic & historical themes
    if (/(везна|мизан|съден\s+ден|делата|дунйа|ахира|натеж|справедлив|превъзхожд|съдружава|ширк)/iu.test(txt)) {
      push("story_mizan_scales_judgment");
    }
    if (/(време|часовник|(?<![а-яё])аср(?![а-яё])|кратък.*живот|смърт|бързай|отлагай|вечн)/iu.test(txt)) {
      push("story_hourglass_asr_time");
    }
    if (/(слънчев.*часовник|сянка|отминава.*ден|следобед)/iu.test(txt)) {
      push("story_sundial_stone_pavilion");
    }
    if (/(звезд|вселен|сътворени|знамения|нощно.*небе|тадаббур|размисъл)/iu.test(txt)) {
      push("story_starlit_observatory");
    }
    if (/(дърво|маслин|семе|плод|садака|барака|расте|ризк|щедрост|благодат)/iu.test(txt)) {
      push("story_growing_olive_barakah");
    }
    if (/(поток|ручей|палм|градин.*реки|оазис.*вода)/iu.test(txt)) {
      push("story_date_palm_stream");
    }
    if (/(?<![а-яё])(крепост\w*|бастион\w*|цитадел\w*|твърдин\w*|убежищ\w*)(?![а-яё])/iu.test(txt)) {
      push("story_fortress_shield_bastion");
    }
    if (/(?<![а-яё])(кладенец\w*|юсуф|пустин\w*|дюни(?:те)?|жажда(?:та)?)(?![а-яё])/iu.test(txt)) {
      push("story_desert_well_oasis");
    }
    if (/(?<![а-яё])(керван\w*|пътник\w*|странник\w*|преселени\w*|хиджра)(?![а-яё])|пустин\w*.*път/iu.test(txt)) {
      push("story_desert_caravan_path");
    }
    if (/(?<![а-яё])връх(?![а-яё])|зора.*планин|планин.*изгрев/iu.test(txt)) {
      push("story_mountain_fajr_summit");
    }
    if (/(коран|аят|сура|книга|откровени|знани|чете|сунна|хадис|рече|казва)/iu.test(txt)) {
      push("story_quran_revelation_light");
    }
    return hits;
  };

  const canUse = (sc: Blender3DStorySceneId): boolean => {
    if (sc === prevScene) return false;
    if (usedCounts && (usedCounts.get(sc) || 0) >= 2) return false;
    return true;
  };

  // Match the ACTUAL sentence first; consult secondary sentence cues or title cues before smooth courtyard pool
  const sentenceCandidates = matchScenesInText(sentenceLower);
  let chosen: Blender3DStorySceneId | undefined = sentenceCandidates.find(canUse);

  if (!chosen) {
    const titleCandidates = matchScenesInText(titleLower);
    chosen = titleCandidates.find(canUse);
  }

  // If sentence had an explicit prophetic cue even if repeated consecutively without alternatives, honor non-overused primary
  if (!chosen && sentenceCandidates.length > 0 && sentenceCandidates[0] !== prevScene) {
    chosen = sentenceCandidates[0];
  }

  // Fallback rotation uses ONLY smooth architectural courtyard & sanctuary scenes (NEVER ark, sea storm, or cave boulder!)
  if (!chosen) {
    const baseCourtyardPool: Blender3DStorySceneId[] = [
      ...ARCHITECTURAL_COURTYARD_STORY_SCENES,
      "story_wudu_courtyard_water",
      "story_cedar_scholar_library",
      "story_quran_revelation_light",
    ];
    const courtyardPool = baseCourtyardPool.filter((s) => s !== prevScene);
    if (usedCounts && usedCounts.size > 0) {
      courtyardPool.sort((a, b) => (usedCounts.get(a) || 0) - (usedCounts.get(b) || 0));
      const minUsage = usedCounts.get(courtyardPool[0]) || 0;
      const leastUsed = courtyardPool.filter((s) => (usedCounts.get(s) || 0) === minUsage);
      chosen = leastUsed[sceneIndex % leastUsed.length];
    } else {
      chosen = courtyardPool[sceneIndex % courtyardPool.length];
    }
  }

  if (usedCounts) {
    usedCounts.set(chosen, (usedCounts.get(chosen) || 0) + 1);
  }

  const assetIds = MESHY_ISLAMIC_STORY_ASSETS.filter((a) => a.sceneIds.includes(chosen!)).map((a) => a.id);
  return { storyScene: chosen, assetIds };
}
