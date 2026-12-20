import {
  segmentScriptIntoSemanticScenes,
  type SemanticBRollSegment,
} from "./pexels.functions";

export type GoogleFlowStyleId =
  | "islamic_cinema_realism"
  | "pixar_bilal_3d"
  | "desert_night_atmosphere"
  | "tranquil_nature_halal"
  | "andalusian_architectural_macro"
  | "ottoman_ink_gold_miniature"
  | "nordic_mist_contemplation"
  | "handcrafted_ceramic_sunlight";

export type GoogleFlowHalalMode = "symbolic_only" | "faceless_rear_silhouette";

export type GoogleFlowClipLengthSec = 5 | 6 | 8;

export interface GoogleFlowStylePreset {
  id: GoogleFlowStyleId;
  labelBg: string;
  shortDescBg: string;
  aestheticEn: string;
  lightingEn: string;
}

export interface GoogleFlowUploadedClip {
  url: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  durationSec?: number;
}

export interface GoogleFlowScenePrompt {
  id: string;
  index: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  conceptId: string;
  themeBg: string;
  scriptSnippetBg: string;
  symbolicOnly: boolean;
  promptEn: string;
  recommendedDurationSec: GoogleFlowClipLengthSec;
}

export interface GoogleFlowSceneSlot extends GoogleFlowScenePrompt {
  uploadedClip?: GoogleFlowUploadedClip | null;
}

export interface GoogleFlowRenderPayload {
  backgroundVideoUrl: string;
  bRollUrls: string[];
  bRollSegments: SemanticBRollSegment[];
  uploadedCount: number;
  totalScenes: number;
  singleFullClip: boolean;
}

export const GOOGLE_FLOW_STYLES: readonly GoogleFlowStylePreset[] = [
  {
    id: "islamic_cinema_realism",
    labelBg: "Златен Ислямски Реализъм",
    shortDescBg: "Кинематографични джамии, мрамор, златна светлина, месингови фенери",
    aestheticEn:
      "Ultra-photorealistic 35mm cinema cinematography, grand Islamic marble and carved warm sandstone arches, intricate geometric mashrabiya latticework, ornate brass hanging lanterns, razor-sharp 4K optical clarity, rich filmic depth",
    lightingEn:
      "warm golden-hour volumetric sunbeams streaming through carved arches, gentle floating dust motes, deep serene shadows, cohesive emerald-and-gold color grading",
  },
  {
    id: "pixar_bilal_3d",
    labelBg: "3D Кино (Bilal / Pixar стил)",
    shortDescBg: "Високобюджетна 3D анимация като Bilal, богати текстури, топла светлина",
    aestheticEn:
      "High-budget 3D animated feature film cinematography in the visual richness of Bilal: A New Breed of Hero and Unreal Engine 5 path-traced rendering, finely carved desert limestone architecture, hand-woven emerald and gold Islamic prayer carpets, crisp tactile micro-textures",
    lightingEn:
      "luminous cinematic twilight and warm lantern key light, volumetric atmospheric shafts, balanced contrast, clean filmic color palette",
  },
  {
    id: "desert_night_atmosphere",
    labelBg: "Нощна Пустиня и Звезди",
    shortDescBg: "Спокойна пустиня, звездно небе, полумесец, светлина от фенер",
    aestheticEn:
      "Atmospheric 35mm night-sky cinematography over serene wind-sculpted Arabian desert dunes and ancient sandstone courtyard arches under a crisp starlit night sky and delicate crescent moon",
    lightingEn:
      "deep midnight sapphire sky contrasted with warm amber brass-lantern glow, subtle silver moonlight on sand ripples, calm contemplative mood",
  },
  {
    id: "tranquil_nature_halal",
    labelBg: "Чиста Халал Природа",
    shortDescBg: "Планини, спокойна вода, дъжд по листа, облаци на разсъмване",
    aestheticEn:
      "National Geographic 8K nature cinema footage, tranquil misty emerald valleys, crystal-clear flowing mountain streams, gentle rain droplets on fresh green leaves, majestic sunrise clouds over silent peaks",
    lightingEn:
      "soft natural dawn and golden-hour sunlight, crisp atmospheric haze, calm organic motion, peaceful spiritual tone",
  },
  {
    id: "andalusian_architectural_macro",
    labelBg: "Андалуска Архитектура (Макро)",
    shortDescBg: "Резбовани арки, шадърван от бял мрамор, тихи водни отражения",
    aestheticEn:
      "Fine-art architectural cinema inspired by historic Andalusian courtyards, horseshoe carved limestone arches, tranquil reflecting marble water channels, symmetrical stucco arabesques, tactile stone grain",
    lightingEn:
      "crisp diagonal afternoon sunlight casting rhythmic geometric shadows across cool white marble and serene turquoise water",
  },
  {
    id: "ottoman_ink_gold_miniature",
    labelBg: "Злато & Пергамент (Класика)",
    shortDescBg: "Благородна геометрия, златен лист, дървено рахле, тъмносин фон",
    aestheticEn:
      "Elevated painterly 2.5D animated art film inspired by classical illuminated geometric manuscripts (pure non-figurative tezhip), deep lapis-lazuli parchment textures, subtle brushed gold leaf geometric stars, carved walnut lectern",
    lightingEn:
      "soft museum gallery spotlight and warm candlelit amber glow revealing delicate gold shimmer without clutter",
  },
  {
    id: "nordic_mist_contemplation",
    labelBg: "Утринна Мъгла & Скали",
    shortDescBg: "Сребърна утринна мъгла, високи борове, огледални езера, тишина",
    aestheticEn:
      "Minimalist contemplative 65mm nature cinema, quiet mist drifting over dark mirror-like alpine lakes, tall wind-steady cedar ridges, soft rain droplets on granite stone",
    lightingEn:
      "cool silver-indigo dawn light pierced by a single warm golden sunray breaking along the horizon",
  },
  {
    id: "handcrafted_ceramic_sunlight",
    labelBg: "Ръчна Керамика & Светлина",
    shortDescBg: "Тюркоазени и кобалтови плочки, топли сенки, сутрешна тишина",
    aestheticEn:
      "Tactile macro cinema showcasing handcrafted turquoise, cobalt, and ivory geometric ceramic tilework inside a quiet traditional courtyard, sunlit brass lattice shadows gliding gently across glazed tiles",
    lightingEn:
      "luminous early-morning Mediterranean sunbeams, warm highlights against deep calm architectural shadows",
  },
] as const;

const SACRED_SYMBOLIC_ONLY_RE =
  /(аллах|бог|господ|пророк|мухаммед|мохамед|иса|муса|ибрахим|нух|юсуф|адам|ангел|меляике|джибрил|сподвижни|сахаб|коран|сура|аят|дженнет|рай|джехеннем|ад|огън|съден ден|везна|мизан|арш|трон|кааба|мека|медина|чудо|откровение)/i;

const CAMERA_MOTIONS = [
  "Slow, steady cinema dolly-in gliding smoothly forward",
  "Gentle lateral tracking shot moving calmly from left to right",
  "Serene slow upward tilt revealing monumental vertical height",
  "Smooth floating wide-angle drift with subtle parallax depth",
  "Graceful slow push-in focusing softly on architectural light and shadow",
  "Calm gliding pull-back unveiling the peaceful surrounding sanctuary",
] as const;

export const FLOW_CINEMA_LENSES = [
  "24mm wide anamorphic cinema lens with subtle horizontal bokeh",
  "50mm prime lens with creamy shallow depth of field",
  "85mm crisp architectural macro lens isolating fine textures",
  "35mm calm editorial cinema lens with natural foreground framing",
  "18mm monumental low-angle lens emphasizing sky and arches",
  "70mm telephoto compressed-perspective lens capturing layered mist",
] as const;

const CONCEPT_SCENE_VISUALS: Record<string, string> = {
  light:
    "radiant golden sunbeams piercing softly through intricate geometric mosque latticework onto polished cream marble floor",
  nur:
    "warm glowing brass mosque lanterns suspended beneath carved sandstone domes as golden twilight rays illuminate swirling air motes",
  night:
    "quiet moonlit mosque courtyard under a deep star-filled night sky, warm flickering oil lanterns casting tranquil geometric shadows",
  dua:
    "peaceful open marble courtyard at dawn with a crescent moon fading into soft rose-gold morning light and gentle rising mist",
  prayer:
    "serene sunlit mosque sanctuary interior with rows of ornate arches, plush emerald geometric prayer carpet, and peaceful morning light shafts",
  salah:
    "quiet empty mosque prayer hall at Fajr dawn with soft cobalt-and-gold light pouring across carved stone pillars and woven carpets",
  patience:
    "majestic desert canyon cliffs standing unshaken as golden morning light slowly breaks through passing clouds",
  sabr:
    "calm turquoise river flowing steadily past smooth ancient stones in a quiet sunlit valley, symbolizing steadfast serenity",
  paradise:
    "lush tranquil garden sanctuary with crystal-clear cascading water channels, sunlit emerald foliage, and serene golden mist",
  jannah:
    "breathtaking misty valley of clear emerald streams, flowering trees swaying gently in a soft breeze, bathed in warm golden dawn light",
  water:
    "crystal-clear spring water rippling gently across smooth pebbles and carved stone basins reflecting golden sunlight",
  rain:
    "gentle refreshing rain falling softly onto lush green leaves and creating calm concentric ripples on a tranquil pond",
  fire:
    "dramatic dark volcanic horizon under heavy storm clouds glowing faintly with distant amber embers at dusk, solemn and awe-inspiring",
  hellfire:
    "solemn dark rocky desert storm horizon with deep crimson twilight clouds and distant glowing horizon mist, deeply reflective atmosphere",
  time:
    "fine golden desert sand drifting gently in slow motion across sunlit sandstone ridges as long afternoon shadows stretch peacefully",
  heart:
    "still mirror-like mountain lake reflecting golden dawn clouds as a soft morning breeze creates delicate tranquil ripples",
  sakina:
    "serene still lake surrounded by misty evergreen mountains at first golden sunrise, peaceful glassy reflections and calm air",
  quran:
    "quiet sunlit wooden study courtyard beside a carved stone window where warm golden morning light illuminates gentle dust motes",
  gratitude:
    "vast golden wheat fields and sunlit olive groves swaying gently under a luminous warm afternoon sky",
  forgiveness:
    "dark rain clouds gently parting to reveal a wide radiant shaft of warm golden sunlight over calm green hills",
  mercy:
    "soft golden sunrise breaking warmly through cool dawn mist over tranquil valleys and clear flowing water",
  journey:
    "endless peaceful golden sand dunes winding toward a luminous sunrise horizon under a vast clear sky",
  nature:
    "majestic sunlit mountain peaks rising gently above a slow-moving sea of white morning clouds",
  mosque:
    "monumental carved limestone mosque courtyard with graceful horseshoe arches, quiet stone fountain ripples, and warm golden light",
  sky:
    "vast slow-moving twilight clouds glowing with warm gold and deep indigo light above serene mountain silhouettes",
};

const BG_KEYWORD_VISUAL_FALLBACKS: Array<{ re: RegExp; visual: string; conceptId: string }> = [
  {
    re: /(сърц|душа|спокой|покой|утеха|тревог|страх|мъка)/i,
    conceptId: "sakina",
    visual: CONCEPT_SCENE_VISUALS.sakina,
  },
  {
    re: /(намаз|молитв|дуа|моли|сежд|джамия|мече)/i,
    conceptId: "mosque",
    visual: CONCEPT_SCENE_VISUALS.mosque,
  },
  {
    re: /(нощ|звезд|луна|тъмн|сън|техеджуд|фаджр)/i,
    conceptId: "night",
    visual: CONCEPT_SCENE_VISUALS.night,
  },
  {
    re: /(търпен|сабр|изпитан|трудн|болка|препятств)/i,
    conceptId: "patience",
    visual: CONCEPT_SCENE_VISUALS.patience,
  },
  {
    re: /(рай|дженнет|градин|реки|вечн)/i,
    conceptId: "paradise",
    visual: CONCEPT_SCENE_VISUALS.paradise,
  },
  {
    re: /(огън|ад|джехеннем|наказан|грях|грехов)/i,
    conceptId: "fire",
    visual: CONCEPT_SCENE_VISUALS.fire,
  },
  {
    re: /(дъжд|вода|река|море|океан|извор)/i,
    conceptId: "water",
    visual: CONCEPT_SCENE_VISUALS.water,
  },
  {
    re: /(светлин|нур|слънц|зора|разсъмв|утро)/i,
    conceptId: "light",
    visual: CONCEPT_SCENE_VISUALS.light,
  },
  {
    re: /(прошк|милост|милосърд|опрост|покаян|теубе)/i,
    conceptId: "forgiveness",
    visual: CONCEPT_SCENE_VISUALS.forgiveness,
  },
  {
    re: /(благодар|шукр|благодат|даров|берекет)/i,
    conceptId: "gratitude",
    visual: CONCEPT_SCENE_VISUALS.gratitude,
  },
  {
    re: /(време|живот|смърт|отминав|бърз|денят)/i,
    conceptId: "time",
    visual: CONCEPT_SCENE_VISUALS.time,
  },
  {
    re: /(пустин|път|пътешеств|пясък|хоризонт)/i,
    conceptId: "journey",
    visual: CONCEPT_SCENE_VISUALS.journey,
  },
  {
    re: /(коран|аят|сура|знание|мъдрост|книга|чете)/i,
    conceptId: "quran",
    visual: CONCEPT_SCENE_VISUALS.quran,
  },
];

const ROTATING_HALAL_BACKUPS = [
  CONCEPT_SCENE_VISUALS.mosque,
  CONCEPT_SCENE_VISUALS.light,
  CONCEPT_SCENE_VISUALS.sakina,
  CONCEPT_SCENE_VISUALS.journey,
  CONCEPT_SCENE_VISUALS.night,
  CONCEPT_SCENE_VISUALS.paradise,
  CONCEPT_SCENE_VISUALS.water,
  CONCEPT_SCENE_VISUALS.sky,
];

function getStylePreset(styleId: GoogleFlowStyleId): GoogleFlowStylePreset {
  return GOOGLE_FLOW_STYLES.find((s) => s.id === styleId) || GOOGLE_FLOW_STYLES[0];
}

function resolveSceneVisualEn(
  conceptId: string,
  textBg: string,
  styleId: GoogleFlowStyleId,
  sceneIndex: number,
  usedVisuals: Set<string>,
): string {
  // Pure nature style prefers nature/atmospheric scenes
  if (styleId === "tranquil_nature_halal") {
    const naturePool = [
      CONCEPT_SCENE_VISUALS.sakina,
      CONCEPT_SCENE_VISUALS.water,
      CONCEPT_SCENE_VISUALS.rain,
      CONCEPT_SCENE_VISUALS.nature,
      CONCEPT_SCENE_VISUALS.forgiveness,
      CONCEPT_SCENE_VISUALS.sky,
      CONCEPT_SCENE_VISUALS.gratitude,
      CONCEPT_SCENE_VISUALS.journey,
    ];
    for (const kw of BG_KEYWORD_VISUAL_FALLBACKS) {
      if (kw.re.test(textBg) && !kw.visual.includes("mosque") && !usedVisuals.has(kw.visual)) {
        usedVisuals.add(kw.visual);
        return kw.visual;
      }
    }
    const pick = naturePool[sceneIndex % naturePool.length];
    usedVisuals.add(pick);
    return pick;
  }

  const key = conceptId.toLowerCase().trim();
  const direct = CONCEPT_SCENE_VISUALS[key];
  if (direct && !usedVisuals.has(direct)) {
    usedVisuals.add(direct);
    return direct;
  }

  for (const kw of BG_KEYWORD_VISUAL_FALLBACKS) {
    if (kw.re.test(textBg) && !usedVisuals.has(kw.visual)) {
      usedVisuals.add(kw.visual);
      return kw.visual;
    }
  }

  for (let offset = 0; offset < ROTATING_HALAL_BACKUPS.length; offset++) {
    const candidate = ROTATING_HALAL_BACKUPS[(sceneIndex + offset) % ROTATING_HALAL_BACKUPS.length];
    if (!usedVisuals.has(candidate)) {
      usedVisuals.add(candidate);
      return candidate;
    }
  }

  return ROTATING_HALAL_BACKUPS[sceneIndex % ROTATING_HALAL_BACKUPS.length];
}

export function isSceneSacredSymbolicOnly(textBg: string, titleBg?: string): boolean {
  const combined = `${titleBg || ""} ${textBg || ""}`;
  return SACRED_SYMBOLIC_ONLY_RE.test(combined);
}

/**
 * Builds a single copy-paste-ready 9:16 Salafi Halal prompt tailored for Google Flow (Veo 3.1 Lite / Gemini Omni).
 */
export function buildSingleGoogleFlowPrompt(params: {
  sceneVisualEn: string;
  styleId: GoogleFlowStyleId;
  halalMode: GoogleFlowHalalMode;
  symbolicOnly: boolean;
  sceneIndex: number;
  recommendedDurationSec: GoogleFlowClipLengthSec;
  lensOffset?: number;
}): string {
  const style = getStylePreset(params.styleId);
  const camera = CAMERA_MOTIONS[Math.abs(params.sceneIndex) % CAMERA_MOTIONS.length];
  const lens =
    FLOW_CINEMA_LENSES[
      Math.abs(params.sceneIndex * 2 + (params.lensOffset ?? 0)) % FLOW_CINEMA_LENSES.length
    ];

  const subjectLine =
    params.symbolicOnly || params.halalMode === "symbolic_only"
      ? "Pure atmospheric architecture and nature ONLY — strictly ZERO humans, ZERO people, ZERO silhouettes, ZERO faces, ZERO hands."
      : "May optionally include ONE modest, distant, completely faceless robed Muslim traveler silhouette seen strictly from behind walking peacefully away into the light — ZERO visible face, ZERO eyes/nose/mouth, ZERO women.";

  return [
    `Vertical 9:16 portrait cinematic video (${params.recommendedDurationSec}s, 24fps).`,
    `Scene: ${params.sceneVisualEn}.`,
    `Camera & lens: ${camera}, shot on ${lens}.`,
    `Visual style: ${style.aestheticEn}.`,
    `Lighting & mood: ${style.lightingEn}.`,
    `Framing: clean calm uncluttered center-lower third and upper headroom to leave space for vertical captions.`,
    `STRICT SALAFI HALAL & SILENT RULES: ${subjectLine} ABSOLUTELY NO animals, NO birds, NO musical instruments, NO singing, NO background music (silent video only), NO text, NO letters, NO Arabic calligraphy, NO logos, NO watermarks, NO magic orbs or crosses.`,
  ].join(" ");
}

/**
 * Splits a Bulgarian script + optional word timings into balanced 5-8s scenes optimized for Google Flow credits,
 * producing cohesive, ready-to-copy 100% Salafi Halal English prompts for each scene.
 */
export function buildGoogleFlowScenesFromScript(params: {
  script: string;
  title?: string;
  wordTimings?: Array<{ word?: string; start: number; end: number }> | null;
  totalDurationSec?: number;
  styleId?: GoogleFlowStyleId;
  halalMode?: GoogleFlowHalalMode;
  targetClipSec?: GoogleFlowClipLengthSec;
}): GoogleFlowScenePrompt[] {
  const styleId = params.styleId ?? "islamic_cinema_realism";
  const halalMode = params.halalMode ?? "symbolic_only";
  const targetClipSec = params.targetClipSec ?? 8;

  const rawScenes = segmentScriptIntoSemanticScenes(
    params.script || "",
    params.wordTimings ?? undefined,
    params.totalDurationSec,
  );

  // Merge adjacent short clauses so each clip sits near targetClipSec (e.g., 6-9s for 8s Google Flow clips),
  // saving credits while preserving clean sentence-aligned narration cuts.
  const maxMergedDur = Math.max(targetClipSec * 1.25, targetClipSec + 1.5);
  const minSceneDur = Math.max(3.2, targetClipSec * 0.55);

  type MergedScene = {
    text: string;
    start: number;
    end: number;
    duration: number;
    conceptId: string;
    themeBg: string;
  };

  const merged: MergedScene[] = rawScenes.map((s) => ({
    text: s.text,
    start: Number(s.start) || 0,
    end: Number(s.end) || 0,
    duration: Math.max(1, Number(s.duration) || Math.max(1, (Number(s.end) || 0) - (Number(s.start) || 0))),
    conceptId: s.conceptId || "sakina",
    themeBg: s.themeBg || "Кинематографична сцена",
  }));

  // First pass: merge short adjacent chunks until they approach targetClipSec
  let idx = 0;
  while (idx < merged.length - 1) {
    const cur = merged[idx];
    const next = merged[idx + 1];
    const combinedDur = cur.duration + next.duration;
    if ((cur.duration < minSceneDur || next.duration < minSceneDur) && combinedDur <= maxMergedDur) {
      merged[idx] = {
        text: [cur.text, next.text].filter(Boolean).join(" ").trim(),
        start: cur.start,
        end: next.end,
        duration: Number((next.end - cur.start > 0 ? next.end - cur.start : combinedDur).toFixed(2)),
        conceptId: cur.conceptId !== "sakina" ? cur.conceptId : next.conceptId,
        themeBg: cur.themeBg || next.themeBg,
      };
      merged.splice(idx + 1, 1);
      continue;
    }
    idx++;
  }

  // Second pass: cap at 12 scenes max to keep Flow credit usage sensible
  const MAX_FLOW_SCENES = 12;
  while (merged.length > MAX_FLOW_SCENES) {
    let shortestIdx = 0;
    let shortestDur = Infinity;
    for (let i = 0; i < merged.length; i++) {
      if (merged[i].duration < shortestDur) {
        shortestDur = merged[i].duration;
        shortestIdx = i;
      }
    }
    const targetIdx = shortestIdx > 0 ? shortestIdx - 1 : 0;
    const absorbIdx = shortestIdx > 0 ? shortestIdx : 1;
    const a = merged[targetIdx];
    const b = merged[absorbIdx];
    merged[targetIdx] = {
      text: [a.text, b.text].filter(Boolean).join(" ").trim(),
      start: a.start,
      end: b.end,
      duration: Number(Math.max(1, a.duration + b.duration).toFixed(2)),
      conceptId: a.conceptId !== "sakina" ? a.conceptId : b.conceptId,
      themeBg: a.themeBg || b.themeBg,
    };
    merged.splice(absorbIdx, 1);
  }

  const usedVisuals = new Set<string>();
  return merged.map((sc, i) => {
    const symbolicOnly =
      halalMode === "symbolic_only" || isSceneSacredSymbolicOnly(sc.text, params.title);
    const sceneVisualEn = resolveSceneVisualEn(
      sc.conceptId,
      sc.text,
      styleId,
      i,
      usedVisuals,
    );
    const promptEn = buildSingleGoogleFlowPrompt({
      sceneVisualEn,
      styleId,
      halalMode,
      symbolicOnly,
      sceneIndex: i,
      recommendedDurationSec: targetClipSec,
    });
    return {
      id: `flow_scene_${i + 1}`,
      index: i,
      startSec: Number(sc.start.toFixed(2)),
      endSec: Number(sc.end.toFixed(2)),
      durationSec: Number(sc.duration.toFixed(2)),
      conceptId: sc.conceptId,
      themeBg: sc.themeBg,
      scriptSnippetBg: sc.text.trim().slice(0, 140),
      symbolicOnly,
      promptEn,
      recommendedDurationSec: targetClipSec,
    };
  });
}

export function estimateGoogleFlowCredits(sceneCount: number): {
  veoLiteProCredits: number;
  veoLiteUltraCredits: number;
  omniFlash720pCredits: number;
} {
  const n = Math.max(0, Math.floor(sceneCount));
  return {
    veoLiteProCredits: n * 10,
    veoLiteUltraCredits: n * 5,
    omniFlash720pCredits: n * 24,
  };
}

export function formatAllGoogleFlowPromptsText(
  scenes: ReadonlyArray<Pick<GoogleFlowScenePrompt, "index" | "startSec" | "endSec" | "themeBg" | "scriptSnippetBg" | "promptEn" | "recommendedDurationSec">>,
  title?: string,
): string {
  const header = [
    `=== GOOGLE FLOW SALAFI HALAL STORYBOARD${title ? `: ${title}` : ""} ===`,
    `Сцени: ${scenes.length} | Формат: 9:16 Vertical | Модел: Veo 3.1 Lite или Gemini Omni 1.2 Flash`,
    `Съвет: В flow.google.com задай Portrait (9:16) и изключи звука (или приложението ще го премахне автоматично с -an).`,
    "",
  ];
  const body = scenes.map((s) =>
    [
      `--- СЦЕНА ${s.index + 1} (${s.startSec.toFixed(1)}s – ${s.endSec.toFixed(1)}s | ${s.recommendedDurationSec}s клип | ${s.themeBg}) ---`,
      s.scriptSnippetBg ? `Текст: „${s.scriptSnippetBg}“` : "",
      `PROMPT (копирай в Google Flow):`,
      s.promptEn,
      "",
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return [...header, ...body].join("\n").trim();
}

/**
 * Natural numeric filename sort so bulk-dropped clips like `scene_1.mp4`, `scene_2.mp4`, `scene_10.mp4`
 * map to scenes in exact human order instead of lexicographic `1, 10, 2`.
 */
export function sortFlowFilesNaturally<T extends { name: string }>(files: readonly T[]): T[] {
  return [...files].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }),
  );
}

/**
 * Converts uploaded Google Flow scene clips into exact render-ready `backgroundVideoUrl`,
 * `bRollUrls`, and timed `bRollSegments` for server & client rendering.
 * Never mixes in external stock videos — uses ONLY the user's uploaded Flow clips.
 */
export function buildGoogleFlowRenderPayload(
  slots: readonly GoogleFlowSceneSlot[],
  fallbackTotalDurationSec = 15,
): GoogleFlowRenderPayload | null {
  const uploadedSlots = slots.filter((s) => Boolean(s.uploadedClip?.url));
  if (uploadedSlots.length === 0) {
    return null;
  }

  const totalDur = Math.max(
    4,
    slots.reduce((acc, s) => acc + Math.max(1, Number(s.durationSec) || 0), 0) ||
      fallbackTotalDurationSec,
  );

  // Single uploaded clip (e.g. merged SceneBuilder export or 1 atmospheric Flow loop)
  if (uploadedSlots.length === 1) {
    const only = uploadedSlots[0];
    const url = only.uploadedClip!.url;
    return {
      backgroundVideoUrl: url,
      bRollUrls: [url],
      bRollSegments: [
        {
          url,
          start: 0,
          end: Number(totalDur.toFixed(2)),
          duration: Number(totalDur.toFixed(2)),
          theme: only.themeBg || "Google Flow сцена",
          conceptId: only.conceptId || "google_flow",
          query: "google_flow",
          textSnippet: only.scriptSnippetBg || "",
        },
      ],
      uploadedCount: 1,
      totalScenes: slots.length,
      singleFullClip: true,
    };
  }

  // Multiple uploaded clips: map every scene slot to its own Flow clip, or cycle cleanly across uploaded Flow clips
  const uploadedUrls = uploadedSlots.map((s) => s.uploadedClip!.url);
  let fallbackCursor = 0;

  const segments: SemanticBRollSegment[] = slots.map((slot) => {
    const chosenUrl = slot.uploadedClip?.url
      ? slot.uploadedClip.url
      : uploadedUrls[fallbackCursor++ % uploadedUrls.length];
    const dur = Math.max(
      1.5,
      Number(slot.durationSec) || Math.max(1.5, slot.endSec - slot.startSec) || 5,
    );
    return {
      url: chosenUrl,
      start: Number(slot.startSec.toFixed(2)),
      end: Number((slot.endSec > slot.startSec ? slot.endSec : slot.startSec + dur).toFixed(2)),
      duration: Number(dur.toFixed(2)),
      theme: slot.themeBg || `Google Flow сцена ${slot.index + 1}`,
      conceptId: slot.conceptId || "google_flow",
      query: "google_flow",
      textSnippet: slot.scriptSnippetBg || "",
    };
  });

  return {
    backgroundVideoUrl: segments[0].url,
    bRollUrls: segments.map((s) => s.url),
    bRollSegments: segments,
    uploadedCount: uploadedSlots.length,
    totalScenes: slots.length,
    singleFullClip: false,
  };
}
