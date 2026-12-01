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
    storyUsageBg: "Историята на Нух, бурно море, спасение и упование (Тауаккул)",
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
    storyUsageBg: "Тримата в пещерата, Сура Ал-Кахф, искрени дела, изход от трудност",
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

  const matchSceneInText = (txt: string): Blender3DStorySceneId | null => {
    if (!txt.trim()) return null;
    if (/(дъжд|капк|облак.*милост|съживява.*земя|благословен.*вода)/i.test(txt)) {
      return "story_rain_mercy_courtyard";
    }
    if (/(библиотек|перата|страниц|свитък|учени|мъдрост|книги|записан)/i.test(txt)) {
      return "story_cedar_scholar_library";
    }
    if (/(михраб|кибла|имам|хушу|смирени.*намаз|поклонени)/i.test(txt)) {
      return "story_mihrab_light_sanctuary";
    }
    if (/(щит|крепост|убежищ|закрил|пази\s+аллах|защитава)/i.test(txt)) {
      return "story_fortress_shield_bastion";
    }
    if (/(прав.*път|сират|пътека|насока|крачи|върви|пътник)/i.test(txt)) {
      return "story_desert_caravan_path";
    }
    if (/(звезд|вселен|сътворени|знамения|нощно.*небе|тадаббур|размисъл)/i.test(txt)) {
      return "story_starlit_observatory";
    }
    if (/(връх|височин|изгрев|фаджр|утро|зора.*планин)/i.test(txt)) {
      return "story_mountain_fajr_summit";
    }
    if (/(поток|ручей|палм|градин.*реки|оазис.*вода)/i.test(txt)) {
      return "story_date_palm_stream";
    }
    if (/(коридор|фенер.*път|светлина.*мрак|нощен.*преход)/i.test(txt)) {
      return "story_lantern_stone_corridor";
    }
    if (/(медина|колонад|аркад|праведни.*предци|саляф)/i.test(txt)) {
      return "story_medina_courtyard_arch";
    }
    if (/(слънчев.*часовник|сянка|отминава.*ден|следобед)/i.test(txt)) {
      return "story_sundial_stone_pavilion";
    }
    if (/(андалус|дворец.*мир|хармони|красота.*ислям)/i.test(txt)) {
      return "story_andalusian_courtyard";
    }
    if (/(пещер|скал|кахф|камък|затворен.*вход|тримата|планин)/i.test(txt)) {
      return "story_cave_boulder_opening";
    }
    if (/(море|вълн|муса|раздели.*вода|буря|облац|небето|небес|океан)/i.test(txt)) {
      return "story_parting_sea_storm";
    }
    if (/(кораб|ковчег|нух|плава|потоп|уповани|тауаккул)/i.test(txt)) {
      return "story_ark_waves_tawakkul";
    }
    if (/(кладенец|юсуф|пустин|дюни|пясък|жажд|земята|земя)/i.test(txt)) {
      return "story_desert_well_oasis";
    }
    if (/(везна|мизан|съден\s+ден|делата|дунйа|ахира|натеж|справедлив|превъзхожд|съдружава|ширк)/i.test(txt)) {
      return "story_mizan_scales_judgment";
    }
    if (/(време|час|часовник|аср|кратък|живот|смърт|бързай|отлагай|вечн)/i.test(txt)) {
      return "story_hourglass_asr_time";
    }
    if (/(врата|порта|ключ|дженнет|(?<![а-яё])рай(?![а-яё])|изход|облекчени|отвори\s+(?:врат|порт)|милост)/i.test(txt)) {
      return "story_sanctuary_gate_opening";
    }
    if (/(абдест|уду|вода|извор|шадраван|чистот|чисто|изми|реки|пречист|опрощени|прошк|простя|прощавам)/i.test(txt)) {
      return "story_wudu_courtyard_water";
    }
    if (/(дърво|маслин|семе|плод|садака|барака|расте|ризк|щедрост|благодат)/i.test(txt)) {
      return "story_growing_olive_barakah";
    }
    if (/(вериг|окови|щит|защит|шейтан|грях|грехов|тауба|покаяни|свобод|търпени|сабр)/i.test(txt)) {
      return "story_breaking_chains_freedom";
    }
    if (/(джамия|намаз|суджуд|фаджр|зора|тахаджуд|фенер|молитв|молиш|помолиш|надяваш|дуа|нощ|таухид|единобожи)/i.test(txt)) {
      return "story_mosque_dawn";
    }
    if (/(коран|аят|сура|книга|откровени|знани|чете|сунна|хадис|рече|казва)/i.test(txt)) {
      return "story_quran_revelation_light";
    }
    return null;
  };

  // Match the ACTUAL sentence first; only consult title if sentence had zero semantic cues
  let chosen = matchSceneInText(sentenceLower);
  if (!chosen) {
    const titleCandidate = matchSceneInText(titleLower);
    const titleUseCount = titleCandidate && usedCounts ? usedCounts.get(titleCandidate) || 0 : 0;
    if (titleCandidate && titleCandidate !== prevScene && titleUseCount < 2) {
      chosen = titleCandidate;
    }
  }

  // Prevent repeating the exact previous scene OR over-using any single 3D world (> 2x in one video)
  const overused = chosen && usedCounts ? (usedCounts.get(chosen) || 0) >= 2 : false;
  if (!chosen || chosen === prevScene || overused) {
    const pool = ALL_BLENDER_3D_STORY_SCENES.filter((s) => s !== prevScene);
    if (usedCounts && usedCounts.size > 0) {
      pool.sort((a, b) => (usedCounts.get(a) || 0) - (usedCounts.get(b) || 0));
      const minUsage = usedCounts.get(pool[0]) || 0;
      const leastUsed = pool.filter((s) => (usedCounts.get(s) || 0) === minUsage);
      chosen = leastUsed[sceneIndex % leastUsed.length];
    } else {
      chosen = pool[sceneIndex % pool.length];
    }
  }

  if (usedCounts) {
    usedCounts.set(chosen, (usedCounts.get(chosen) || 0) + 1);
  }

  const assetIds = MESHY_ISLAMIC_STORY_ASSETS.filter((a) => a.sceneIds.includes(chosen!)).map((a) => a.id);
  return { storyScene: chosen, assetIds };
}
