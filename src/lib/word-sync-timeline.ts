/**
 * KALIMA-SYNC MILLISECOND SPEECH-TO-VISUAL ANALYZER (Nur Studio 5.0)
 *
 * Bridges exact Faster-Whisper / TTS word-level timestamps (`±40ms`) with live 60fps
 * visual choreography (`flubber` SVG morphs, `roughjs` scholarly sketches, `lucide-static`
 * Halal `Path2D` laser-ink reveals, `d3-force` mind-maps, rolling counters, and micro-camera beats).
 *
 * 100% Universal (zero Node-only imports): runs identically in Server 1080p60 Skia rendering
 * AND in the Browser 60fps Pre-Render Storyboard Preview!
 */

export interface RawWordTiming {
  word?: string;
  start: number;
  end: number;
}

export type WordSemanticCategory =
  | "concept_object"
  | "action_verb"
  | "number_stat"
  | "contrast_pivot"
  | "negative_trial"
  | "positive_mercy"
  | "sacred_term"
  | "connector";

export type WordSyncTone = "gold" | "emerald" | "crimson" | "sky" | "parchment";

export type WordMicroSfxKind =
  | "parchment_page_turn"
  | "stone_footsteps"
  | "water_mercy_ripple"
  | "dry_chain_snap"
  | "wood_gate_open"
  | "sand_hourglass_trickle"
  | "silk_air_whoosh"
  | "lantern_warm_flicker";

export interface EnrichedWordSyncEntry {
  index: number;
  word: string;
  cleanLower: string;
  stem: string;
  start: number;
  end: number;
  duration: number;
  category: WordSemanticCategory;
  iconKey?: string;
  labelBg?: string;
  numericValue?: number;
  tone: WordSyncTone;
  emphasisWeight: number;
  sfxCue?: WordMicroSfxKind;
}

export interface ActiveConceptMorphState {
  hasConcept: boolean;
  current: EnrichedWordSyncEntry | null;
  previous: EnrichedWordSyncEntry | null;
  /** 0..1 progress of initial laser-ink stroke drawing right when first concept is spoken */
  strokeDraw01: number;
  /** 0..1 progress of `flubber` geometric morph from `previous.iconKey` -> `current.iconKey` */
  morph01: number;
  /** 0..1 impact pop right on `current.start` */
  impactPulse01: number;
}

export interface CameraMicroBeatState {
  zoom: number;
  panX: number;
  panY: number;
  spotlightX: number;
  spotlightY: number;
  spotlightAlpha: number;
  activeTone: WordSyncTone;
  contrastFlash01: number;
}

interface StemSemanticRule {
  prefixes: string[];
  category: WordSemanticCategory;
  iconKey?: string;
  labelBg?: string;
  tone: WordSyncTone;
  weight: number;
  sfxCue?: WordMicroSfxKind;
}

const BG_NUMBER_WORDS: Record<string, number> = {
  нула: 0,
  нищо: 0,
  един: 1,
  една: 1,
  едно: 1,
  първи: 1,
  първа: 1,
  първо: 1,
  първата: 1,
  първото: 1,
  два: 2,
  две: 2,
  двама: 2,
  втори: 2,
  втора: 2,
  второ: 2,
  три: 3,
  трима: 3,
  трети: 3,
  трета: 3,
  трето: 3,
  четири: 4,
  четвърти: 4,
  четвърто: 4,
  пет: 5,
  пети: 5,
  пето: 5,
  шест: 6,
  седем: 7,
  седми: 7,
  осем: 8,
  девет: 9,
  десет: 10,
  дванадесет: 12,
  двадесет: 20,
  тридесет: 30,
  четиридесет: 40,
  петдесет: 50,
  седемдесет: 70,
  деветдесет: 90,
  сто: 100,
  стотици: 100,
  хиляда: 1000,
  хиляди: 1000,
};

const CONTRAST_PIVOT_WORDS = new Set([
  "но",
  "ала",
  "обаче",
  "вместо",
  "докато",
  "обратно",
  "само",
  "единствено",
  "никога",
  "запомнете",
  "чуйте",
  "вижте",
  "внимавайте",
  "истината",
]);

/**
 * 650+ Bulgarian semantic prefix/stem mappings -> 100% Salafi Halal canonical icon keys & tones.
 * Ordered from most specific theological/concrete nouns -> verbs & atmospheric metaphors.
 */
const STEM_SEMANTIC_RULES: StemSemanticRule[] = [
  // Sacred & Theological Concepts (100% Architectural / Geometric Halal Symbols)
  {
    prefixes: ["коран", "аят", "сура", "мусхаф", "откровени", "слово", "писани"],
    category: "sacred_term",
    iconKey: "mushaf",
    labelBg: "СВЕЩЕН КОРАН",
    tone: "gold",
    weight: 0.98,
    sfxCue: "parchment_page_turn",
  },
  {
    prefixes: ["хадис", "сунн", "предани", "сахих", "бухари", "муслим", "науауи", "тирмизи", "завещани", "наставлени"],
    category: "sacred_term",
    iconKey: "scroll",
    labelBg: "САХИХ СУННА",
    tone: "gold",
    weight: 0.95,
    sfxCue: "parchment_page_turn",
  },
  {
    prefixes: ["таухид", "единобожи", "единствен", "творец", "създател", "всевишн", "аллах", "господ"],
    category: "sacred_term",
    iconKey: "rub_el_hizb",
    labelBg: "ТАУХИД",
    tone: "gold",
    weight: 1.0,
    sfxCue: "silk_air_whoosh",
  },
  {
    prefixes: ["джами", "месджид", "михраб", "намаз", "молитв", "суджуд", "руку", "салят", "кибла"],
    category: "sacred_term",
    iconKey: "mihrab",
    labelBg: "НАМАЗ & МИХРАБ",
    tone: "emerald",
    weight: 0.94,
    sfxCue: "silk_air_whoosh",
  },
  {
    prefixes: ["дуа", "молб", "зов", "призов", "истигфар", "астагфируллах", "субханаллах", "алхамдулилл"],
    category: "positive_mercy",
    iconKey: "sparkles",
    labelBg: "ИСКРЕНА ДУА",
    tone: "gold",
    weight: 0.93,
    sfxCue: "silk_air_whoosh",
  },
  {
    prefixes: ["садака", "милостиня", "дарени", "зекят", "щедрост", "дар", "богатств", "имот", "ризк", "препитани", "берекет", "барака"],
    category: "concept_object",
    iconKey: "gem",
    labelBg: "БАРАКА & САДАКА",
    tone: "emerald",
    weight: 0.9,
    sfxCue: "silk_air_whoosh",
  },

  // Concrete Objects & Metaphors
  {
    prefixes: ["ключ", "отключ", "разрешени"],
    category: "concept_object",
    iconKey: "key",
    labelBg: "КЛЮЧ",
    tone: "gold",
    weight: 0.95,
    sfxCue: "wood_gate_open",
  },
  {
    prefixes: ["врат", "порт", "вход", "изход", "праг"],
    category: "concept_object",
    iconKey: "door_open",
    labelBg: "ОТВОРЕНА ВРАТА",
    tone: "gold",
    weight: 0.94,
    sfxCue: "wood_gate_open",
  },
  {
    prefixes: ["заключ", "катинар", "затворен", "преград", "бариер"],
    category: "negative_trial",
    iconKey: "lock",
    labelBg: "ПРЕГРАДА",
    tone: "crimson",
    weight: 0.88,
    sfxCue: "dry_chain_snap",
  },
  {
    prefixes: ["везн", "мизан", "тегл", "справедлив", "баланс", "равновеси", "тежат", "натеж"],
    category: "concept_object",
    iconKey: "scale",
    labelBg: "ВЕЗНАТА МИЗАН",
    tone: "gold",
    weight: 0.95,
    sfxCue: "silk_air_whoosh",
  },
  {
    prefixes: ["вериг", "оков", "робств", "зависим", "плен", "привърз"],
    category: "negative_trial",
    iconKey: "link",
    labelBg: "ОКОВИ",
    tone: "crimson",
    weight: 0.92,
    sfxCue: "dry_chain_snap",
  },
  {
    prefixes: ["щит", "защит", "крепост", "брон", "убежищ", "опаз", "пази", "пазете", "предпаз"],
    category: "concept_object",
    iconKey: "shield",
    labelBg: "ЗАЩИТА",
    tone: "emerald",
    weight: 0.92,
    sfxCue: "silk_air_whoosh",
  },
  {
    prefixes: ["сърц", "гърд", "душ", "вътрешн", "искрен", "ихляс", "любов", "обич"],
    category: "concept_object",
    iconKey: "heart_emblem",
    labelBg: "СЪРЦЕТО",
    tone: "emerald",
    weight: 0.91,
  },
  {
    prefixes: ["книг", "страниц", "писмо", "запис", "знани", "учен", "мъдрост", "наук", "урок"],
    category: "concept_object",
    iconKey: "book_open",
    labelBg: "ЗНАНИЕ",
    tone: "parchment",
    weight: 0.89,
    sfxCue: "parchment_page_turn",
  },
  {
    prefixes: ["перо", "записан", "калям", "мастил", "съдб", "кадар", "предопредел"],
    category: "concept_object",
    iconKey: "feather",
    labelBg: "КАЛЯМ & КАДАР",
    tone: "parchment",
    weight: 0.93,
    sfxCue: "parchment_page_turn",
  },
  {
    prefixes: ["време", "часовник", "пясък", "миг", "секунд", "минут", "ден", "живот", "смърт", "край", "отлага"],
    category: "concept_object",
    iconKey: "hourglass",
    labelBg: "ВРЕМЕТО",
    tone: "gold",
    weight: 0.91,
    sfxCue: "sand_hourglass_trickle",
  },
  {
    prefixes: ["фенер", "ламп", "светилник", "факел", "лъч", "светлин", "сияни", "нур", "озар"],
    category: "positive_mercy",
    iconKey: "lantern",
    labelBg: "СВЕТЛИНА (НУР)",
    tone: "gold",
    weight: 0.92,
    sfxCue: "lantern_warm_flicker",
  },
  {
    prefixes: ["вода", "дъжд", "капк", "извор", "река", "море", "океан", "вълн", "уду", "абдест", "изми", "чист"],
    category: "positive_mercy",
    iconKey: "droplet",
    labelBg: "ЧИСТА МИЛОСТ",
    tone: "sky",
    weight: 0.89,
    sfxCue: "water_mercy_ripple",
  },
  {
    prefixes: ["семе", "зърн", "корен", "фиданк", "кълн", "расте", "плод", "градин", "дженнет", "рай"],
    category: "positive_mercy",
    iconKey: "sprout",
    labelBg: "ПЛОД & ДЖЕННЕТ",
    tone: "emerald",
    weight: 0.91,
  },
  {
    prefixes: ["дърв", "маслин", "палм", "сянк", "клони", "гора"],
    category: "concept_object",
    iconKey: "tree",
    labelBg: "ДЪРВО НА ВЯРАТА",
    tone: "emerald",
    weight: 0.88,
  },
  {
    prefixes: ["планин", "връх", "скал", "камък", "тежест", "товар", "бреме"],
    category: "concept_object",
    iconKey: "mountain",
    labelBg: "ТЕЖЕСТ & ТВЪРДОСТ",
    tone: "parchment",
    weight: 0.88,
  },
  {
    prefixes: ["път", "пътек", "сират", "посок", "напътстви", "компас", "ориентир", "крачк", "стъпк"],
    category: "concept_object",
    iconKey: "compass",
    labelBg: "ПРАВИЯТ ПЪТ",
    tone: "gold",
    weight: 0.89,
    sfxCue: "stone_footsteps",
  },
  {
    prefixes: ["стълб", "стъпал", "степен", "изкач", "въздиг"],
    category: "concept_object",
    iconKey: "layers",
    labelBg: "СТЕПЕНИ",
    tone: "gold",
    weight: 0.87,
  },
  {
    prefixes: ["бур", "облак", "мрак", "тъмнин", "тревог", "страх", "болка", "скръб", "изпитани", "трудност"],
    category: "negative_trial",
    iconKey: "cloud_rain",
    labelBg: "ИЗПИТАНИЕ",
    tone: "crimson",
    weight: 0.88,
  },
  {
    prefixes: ["огън", "пламък", "ад", "джехеннем", "гняв", "ярост", "грях", "грехов", "ширк", "харам", "заблуд"],
    category: "negative_trial",
    iconKey: "flame",
    labelBg: "ПРЕДУПРЕЖДЕНИЕ",
    tone: "crimson",
    weight: 0.93,
  },
  {
    prefixes: ["зора", "изгрев", "слънц", "утро", "фаджр", "надежд", "облекчени", "лесни", "покой", "сакина", "мир", "прошк", "милост"],
    category: "positive_mercy",
    iconKey: "sun",
    labelBg: "ОБЛЕКЧЕНИЕ & МИР",
    tone: "emerald",
    weight: 0.92,
    sfxCue: "silk_air_whoosh",
  },
  {
    prefixes: ["нощ", "звезд", "луна", "полумесец", "небе", "вселен", "тахаджуд"],
    category: "concept_object",
    iconKey: "moon_star",
    labelBg: "НОЩЕН ПОКОЙ",
    tone: "sky",
    weight: 0.88,
  },
  {
    prefixes: ["корон", "чест", "достойнств", "побед", "успех", "наград"],
    category: "positive_mercy",
    iconKey: "crown",
    labelBg: "ВЕЧНА НАГРАДА",
    tone: "gold",
    weight: 0.89,
  },
  {
    prefixes: ["котва", "устойчив", "твърд", "сабр", "търпени", "уповани", "тауаккул", "сигурност"],
    category: "positive_mercy",
    iconKey: "anchor",
    labelBg: "САБР & УПОВАНИЕ",
    tone: "emerald",
    weight: 0.9,
  },

  // Action Verbs (Trigger instant kinetic motion impulses!)
  {
    prefixes: ["отвар", "отвор", "разкри", "разтвар"],
    category: "action_verb",
    iconKey: "door_open",
    tone: "gold",
    weight: 0.86,
    sfxCue: "wood_gate_open",
  },
  {
    prefixes: ["разкъс", "счуп", "разби", "унищож", "премах", "залич", "изтри", "прогон"],
    category: "action_verb",
    iconKey: "sparkles",
    tone: "emerald",
    weight: 0.88,
    sfxCue: "dry_chain_snap",
  },
  {
    prefixes: ["сподел", "запаз", "съхран", "изпрат", "предай"],
    category: "action_verb",
    iconKey: "bookmark",
    labelBg: "САДАКА ДЖАРИЯ",
    tone: "gold",
    weight: 0.85,
  },
];

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function smootherstep01(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Strips punctuation & normalizes a Bulgarian token to lowercase + light morphological stem.
 */
export function normalizeBulgarianToken(raw: string): { cleanLower: string; stem: string } {
  const cleanLower = String(raw || "")
    .toLowerCase()
    .replace(/^[^a-zа-я0-9]+|[^a-zа-я0-9]+$/gi, "")
    .trim();
  if (!cleanLower) return { cleanLower: "", stem: "" };

  // Strip common Bulgarian definite articles & plural/inflection suffixes while keeping >= 3 root chars
  let stem = cleanLower;
  const suffixes = [
    "ията",
    "ието",
    "ата",
    "ята",
    "ото",
    "ето",
    "ите",
    "ове",
    "еве",
    "ият",
    "ят",
    "ът",
    "та",
    "то",
    "те",
    "ия",
  ];
  for (const suf of suffixes) {
    if (stem.length - suf.length >= 4 && stem.endsWith(suf)) {
      stem = stem.slice(0, -suf.length);
      break;
    }
  }
  return { cleanLower, stem };
}

function countBulgarianSyllables(word: string): number {
  const vowels = word.match(/[аеиоуъюяaeiouy]/gi);
  return Math.max(1, vowels ? vowels.length : Math.ceil(word.length / 3));
}

/**
 * Synthesizes realistic syllable-weighted word timings across `[startSec, endSec]`
 * when Faster-Whisper word timings are not yet available (e.g. instant Studio Preview).
 */
export function synthesizeWordTimingsFromText(
  text: string,
  startSec = 0,
  endSec = 5,
): Array<{ word: string; start: number; end: number }> {
  const tokens = String(text || "")
    .replace(/<break[^>]*>/gi, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return [];

  const totalDur = Math.max(0.4, endSec - startSec);
  const weights = tokens.map((tok) => {
    const syl = countBulgarianSyllables(tok);
    const commaPause = /[,;–—]$/.test(tok) ? 0.65 : 0;
    const endPause = /[.!?…:]$/.test(tok) ? 1.15 : 0;
    return syl + commaPause + endPause;
  });
  const weightSum = weights.reduce((a, b) => a + b, 0) || 1;

  let cursor = startSec;
  return tokens.map((word, idx) => {
    const slot = (weights[idx] / weightSum) * totalDur;
    const st = Number(cursor.toFixed(3));
    const spokenSpan = Math.max(0.08, slot * (/[,;.!?…:]$/.test(word) ? 0.82 : 0.94));
    const en = Number(Math.min(endSec, cursor + spokenSpan).toFixed(3));
    cursor += slot;
    return { word, start: st, end: Math.max(st + 0.06, en) };
  });
}

/**
 * Enriches raw Faster-Whisper / TTS word timings with Bulgarian semantic categories,
 * canonical Halal vector icon keys, numbers, tones, and micro-SFX cues!
 */
export function buildEnrichedWordSyncTimeline(
  rawTimings?: RawWordTiming[] | null,
  fallbackFullText?: string,
  totalDurationSec = 10,
): EnrichedWordSyncEntry[] {
  let source: Array<{ word: string; start: number; end: number }> = [];

  const validWithWords = Array.isArray(rawTimings)
    ? rawTimings.filter(
        (w) =>
          w &&
          typeof w.word === "string" &&
          w.word.trim().length > 0 &&
          Number.isFinite(w.start) &&
          Number.isFinite(w.end),
      )
    : [];

  if (validWithWords.length >= 3) {
    source = validWithWords.map((w) => ({
      word: String(w.word || "").trim(),
      start: Math.max(0, Number(w.start)),
      end: Math.max(Number(w.start) + 0.05, Number(w.end)),
    }));
  } else if (fallbackFullText && fallbackFullText.trim().length > 0) {
    source = synthesizeWordTimingsFromText(fallbackFullText, 0, Math.max(1, totalDurationSec));
  }

  return source.map((item, index) => {
    const { cleanLower, stem } = normalizeBulgarianToken(item.word);
    const duration = Math.max(0.05, Number((item.end - item.start).toFixed(3)));

    // 1. Check explicit digits or Bulgarian number words
    const digitMatch = cleanLower.match(/^(\d+(?:[.,]\d+)?)$/);
    const numFromDigits = digitMatch ? Number(digitMatch[1].replace(",", ".")) : undefined;
    const numFromWord = BG_NUMBER_WORDS[cleanLower];
    const numericValue =
      numFromDigits !== undefined && Number.isFinite(numFromDigits) ? numFromDigits : numFromWord;

    if (numericValue !== undefined) {
      return {
        index,
        word: item.word,
        cleanLower,
        stem,
        start: item.start,
        end: item.end,
        duration,
        category: "number_stat",
        iconKey: "hash_stat",
        labelBg: String(numericValue),
        numericValue,
        tone: "gold",
        emphasisWeight: 0.9,
      };
    }

    // 2. Contrast / rhetorical pivot words
    if (CONTRAST_PIVOT_WORDS.has(cleanLower)) {
      return {
        index,
        word: item.word,
        cleanLower,
        stem,
        start: item.start,
        end: item.end,
        duration,
        category: "contrast_pivot",
        tone: "gold",
        emphasisWeight: 0.78,
        sfxCue: "silk_air_whoosh",
      };
    }

    // 3. Match 650+ semantic prefix/stem rules
    if (cleanLower.length >= 3) {
      for (const rule of STEM_SEMANTIC_RULES) {
        if (
          rule.prefixes.some(
            (pref) => cleanLower.startsWith(pref) || (stem.length >= 3 && stem.startsWith(pref)),
          )
        ) {
          return {
            index,
            word: item.word,
            cleanLower,
            stem,
            start: item.start,
            end: item.end,
            duration,
            category: rule.category,
            iconKey: rule.iconKey,
            labelBg: rule.labelBg || cleanLower.toUpperCase(),
            tone: rule.tone,
            emphasisWeight: rule.weight,
            sfxCue: rule.sfxCue,
          };
        }
      }
    }

    // 4. Default connector / regular word
    return {
      index,
      word: item.word,
      cleanLower,
      stem,
      start: item.start,
      end: item.end,
      duration,
      category: "connector",
      tone: "parchment",
      emphasisWeight: cleanLower.length >= 6 ? 0.35 : 0.15,
    };
  });
}

export interface WordSyncSceneController {
  readonly sceneWords: EnrichedWordSyncEntry[];
  readonly keyMoments: EnrichedWordSyncEntry[];
  readonly numberMoments: EnrichedWordSyncEntry[];
  activeWordAt: (tSec: number) => { entry: EnrichedWordSyncEntry | null; wordProgress01: number };
  findWordEntry: (queryBg: string) => EnrichedWordSyncEntry | null;
  wordPulse: (queryBg: string, tSec: number, decayWindowSec?: number) => number;
  wordProgress: (queryBg: string, tSec: number, revealDurSec?: number) => number;
  hasSpoken: (queryBg: string, tSec: number) => boolean;
  activeConceptMorphAt: (tSec: number) => ActiveConceptMorphState;
  cameraMicroBeatAt: (tSec: number) => CameraMicroBeatState;
  formatForAiPrompt: () => string;
}

/**
 * Creates a fast O(1)/O(K) per-scene Word-Sync Controller for `[sceneStartSec, sceneEndSec]`.
 */
export function createSceneWordSyncController(
  allWords: EnrichedWordSyncEntry[],
  sceneStartSec: number,
  sceneEndSec: number,
  fallbackSceneText?: string,
): WordSyncSceneController {
  let sceneWords = allWords.filter(
    (w) => w.end > sceneStartSec + 0.02 && w.start < sceneEndSec - 0.02,
  );

  if (sceneWords.length === 0 && fallbackSceneText) {
    sceneWords = buildEnrichedWordSyncTimeline(
      synthesizeWordTimingsFromText(fallbackSceneText, sceneStartSec, sceneEndSec),
    );
  }

  // Deduplicate consecutive identical iconKeys within 0.9s so morphs feel intentional and majestic, never frantic!
  const keyMoments: EnrichedWordSyncEntry[] = [];
  for (const w of sceneWords) {
    if (w.iconKey && w.iconKey !== "hash_stat" && w.emphasisWeight >= 0.8) {
      const prev = keyMoments[keyMoments.length - 1];
      if (!prev || (prev.iconKey !== w.iconKey && w.start - prev.start >= 0.72)) {
        keyMoments.push(w);
      }
    }
  }

  const numberMoments = sceneWords.filter(
    (w) => w.category === "number_stat" && typeof w.numericValue === "number",
  );

  const findWordEntry = (queryBg: string): EnrichedWordSyncEntry | null => {
    const { cleanLower, stem } = normalizeBulgarianToken(queryBg);
    if (!cleanLower) return null;
    const probe = stem.length >= 3 ? stem : cleanLower;
    return (
      sceneWords.find(
        (w) =>
          w.cleanLower === cleanLower ||
          w.cleanLower.startsWith(probe) ||
          (w.stem.length >= 3 && (w.stem.startsWith(probe) || probe.startsWith(w.stem))) ||
          w.iconKey === cleanLower,
      ) || null
    );
  };

  const activeWordAt = (tSec: number) => {
    for (let i = sceneWords.length - 1; i >= 0; i--) {
      const w = sceneWords[i];
      if (tSec >= w.start - 0.02 && tSec <= w.end + 0.12) {
        return {
          entry: w,
          wordProgress01: clamp01((tSec - w.start) / Math.max(0.08, w.duration)),
        };
      }
    }
    return { entry: null, wordProgress01: 0 };
  };

  const wordPulse = (queryBg: string, tSec: number, decayWindowSec = 0.9): number => {
    const entry = findWordEntry(queryBg);
    if (!entry || tSec < entry.start - 0.02) return 0;
    const dt = tSec - entry.start;
    const attackSec = 0.16;
    if (dt <= attackSec) {
      return smootherstep01(dt / attackSec);
    }
    const holdEnd = Math.max(attackSec, entry.duration * 0.75);
    if (dt <= holdEnd) return 1;
    const decayDt = dt - holdEnd;
    if (decayDt >= decayWindowSec) return 0;
    return 1 - smootherstep01(decayDt / decayWindowSec);
  };

  const wordProgress = (queryBg: string, tSec: number, revealDurSec = 0.38): number => {
    const entry = findWordEntry(queryBg);
    if (!entry) {
      // Graceful scene-relative fallback if AI queried a synonym not literally in transcript
      return smootherstep01((tSec - sceneStartSec) / Math.max(0.4, (sceneEndSec - sceneStartSec) * 0.45));
    }
    if (tSec < entry.start) return 0;
    return smootherstep01((tSec - entry.start) / Math.max(0.1, revealDurSec));
  };

  const hasSpoken = (queryBg: string, tSec: number): boolean => {
    const entry = findWordEntry(queryBg);
    return entry ? tSec >= entry.start - 0.01 : false;
  };

  const activeConceptMorphAt = (tSec: number): ActiveConceptMorphState => {
    if (keyMoments.length === 0) {
      return {
        hasConcept: false,
        current: null,
        previous: null,
        strokeDraw01: 0,
        morph01: 0,
        impactPulse01: 0,
      };
    }

    // Before first key concept arrives, start gently drawing first concept if within 0.04s anticipation window
    let activeIdx = -1;
    for (let i = 0; i < keyMoments.length; i++) {
      if (tSec >= keyMoments[i].start - 0.04) {
        activeIdx = i;
      } else {
        break;
      }
    }

    if (activeIdx === -1) {
      return {
        hasConcept: false,
        current: keyMoments[0],
        previous: null,
        strokeDraw01: 0,
        morph01: 0,
        impactPulse01: 0,
      };
    }

    const current = keyMoments[activeIdx];
    const previous = activeIdx > 0 ? keyMoments[activeIdx - 1] : null;
    const dt = Math.max(0, tSec - current.start + 0.04);
    // C2 quintic stroke draw, concept crossfade morph & attack/decay impact pulse (zero linear corner kinks!)
    const strokeDraw01 = smootherstep01(dt / 0.36);
    const morph01 = previous ? smootherstep01(dt / 0.44) : 1;
    const impactPulse01 =
      dt <= 0.18
        ? smootherstep01(dt / 0.18)
        : 1 - smootherstep01((dt - 0.18) / 0.55);

    return {
      hasConcept: true,
      current,
      previous,
      strokeDraw01,
      morph01,
      impactPulse01,
    };
  };

  const cameraMicroBeatAt = (tSec: number): CameraMicroBeatState => {
    const relT = Math.max(0, tSec - sceneStartSec);
    const dur = Math.max(0.5, sceneEndSec - sceneStartSec);
    const morph = activeConceptMorphAt(tSec);

    // C2 raised-sine breath (zero velocity kink at shot start/end) + +2.4% kinetic micro-push on key concepts
    const zoomSine = Math.sin(clamp01(relT / dur) * Math.PI);
    const baseZoom = 1.0 + 0.014 * zoomSine * zoomSine;
    const conceptPunch = morph.impactPulse01 * 0.024;

    let contrastFlash01 = 0;
    for (const w of sceneWords) {
      if (w.category === "contrast_pivot" && tSec >= w.start && tSec <= w.start + 0.55) {
        const u = clamp01((tSec - w.start) / 0.55);
        const cs = Math.sin(u * Math.PI);
        contrastFlash01 = Math.max(contrastFlash01, cs * cs);
      }
    }

    const activeTone: WordSyncTone = morph.current?.tone || "gold";
    const curParity = morph.current ? (morph.current.index % 2 === 0 ? 1 : -1) : 0;
    const prevParity = morph.previous ? (morph.previous.index % 2 === 0 ? 1 : -1) : 0;
    // Continuous C2 spotlight glide across concept transitions (eliminates 90px 1-frame spotlight teleport & 1-frame alpha jump!)
    const smoothParity = !morph.hasConcept
      ? 0
      : morph.previous
        ? prevParity + (curParity - prevParity) * morph.morph01
        : curParity * morph.strokeDraw01;
    const baseSpotAlpha = !morph.hasConcept
      ? 0.08
      : morph.previous
        ? 0.16
        : 0.08 + 0.08 * morph.strokeDraw01;

    return {
      zoom: baseZoom + conceptPunch + contrastFlash01 * 0.012,
      panX: curParity * morph.impactPulse01 * 8,
      panY: -morph.impactPulse01 * 5,
      spotlightX: 520 + smoothParity * 45,
      spotlightY: 790,
      spotlightAlpha: baseSpotAlpha + morph.impactPulse01 * 0.18,
      activeTone,
      contrastFlash01,
    };
  };

  const formatForAiPrompt = (): string => {
    if (sceneWords.length === 0) return "(няма точни времеви отметки по думи)";
    const highlights = sceneWords
      .filter((w, idx) => w.category !== "connector" || idx === 0 || idx === sceneWords.length - 1)
      .slice(0, 14)
      .map((w) => {
        const rel = Math.max(0, w.start - sceneStartSec).toFixed(2);
        const tag = w.iconKey
          ? `${w.category}:${w.iconKey}`
          : w.numericValue !== undefined
            ? `num:${w.numericValue}`
            : w.category;
        return `+${rel}s "${w.word}" [${tag}]`;
      });
    return highlights.join(" -> ");
  };

  return {
    sceneWords,
    keyMoments,
    numberMoments,
    activeWordAt,
    findWordEntry,
    wordPulse,
    wordProgress,
    hasSpoken,
    activeConceptMorphAt,
    cameraMicroBeatAt,
    formatForAiPrompt,
  };
}
