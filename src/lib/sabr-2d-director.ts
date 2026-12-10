/**
 * SABR 2D STORYBOARD DIRECTOR (@sabr.stories4 Pure-2D Narrative Choreography)
 *
 * 100% deterministic, zero-network (<5ms) storyboard planner that converts a Bulgarian/Arabic
 * Islamic script + word-level timestamps into a cohesive `@sabr.stories4` 2D story plan:
 *   - Rhythmic 2.0s–3.8s beats locked to spoken sentence/clause boundaries (min 4, max 24 beats)
 *   - Cohesive multi-act visual arc (primary hero world + 1–2 complementary contrast worlds;
 *     never chaotically jumping between random unrelated worlds every 2 seconds)
 *   - 1:1 semantic choreography mapping spoken Bulgarian/Arabic keywords to exact stickman actions,
 *     props, weather, camera moves (including 2.55x `clock_punch_zoom`), Bulgarian Cyrillic
 *     departure-hall boards, authentic short Arabic dhikr callouts, diegetic counters & reminder cards
 *   - STRICT SALAFI HALAL SYMBOLIC LOCK: zero human figures (`action = "symbolic_only"`) whenever
 *     `characterMode === "none"`, `symbolicOnlyOverride === true`, or Prophets, Angels, noble
 *     Sahabah, or Allah's Divine Essence/Throne are mentioned. Zero women, zero faces, zero animals,
 *     zero music references.
 */

import type {
  Sabr2DActionId,
  Sabr2DKufiColor,
  Sabr2DPropId,
  Sabr2DRenderStyle,
} from "./sabr-2d-stickman-rig";
import type {
  Sabr2DBeatPlan,
  Sabr2DCameraMove,
  Sabr2DStoryPlan,
  Sabr2DTransition,
  Sabr2DWeather,
  Sabr2DWorldId,
} from "./sabr-2d-worlds";

export type {
  Sabr2DActionId,
  Sabr2DBeatPlan,
  Sabr2DCameraMove,
  Sabr2DKufiColor,
  Sabr2DPropId,
  Sabr2DRenderStyle,
  Sabr2DStoryPlan,
  Sabr2DTransition,
  Sabr2DWeather,
  Sabr2DWorldId,
};

export interface Sabr2DWordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface BuildSabr2DStoryPlanParams {
  scriptText: string;
  totalDurationSec: number;
  titleText?: string;
  quranArabic?: string;
  wordTimings?: Sabr2DWordTiming[];
  characterMode?: "none" | "faceless_silhouettes" | "shaykh_3d_halal" | string;
  seedHint?: string;
  symbolicOnlyOverride?: boolean;
}

type SabrThemeId =
  | "prayer_salah"
  | "sabr_hardship"
  | "procrastination_time"
  | "night_tawbah"
  | "struggle_jannah"
  | "guidance_quran"
  | "dunya_akhirah";

interface ThemeProfile {
  id: SabrThemeId;
  primaryThemeLabel: string;
  openingWorld: Sabr2DWorldId;
  heroWorld: Sabr2DWorldId;
  contrastWorld: Sabr2DWorldId;
  closingWorld: Sabr2DWorldId;
  worldRotation: readonly Sabr2DWorldId[];
  kufiColor: Sabr2DKufiColor;
  headerArabic: string;
  defaultArabicFloat: string;
  keywords: RegExp;
}

// ============================================================================
// STRICT SALAFI HALAL SYMBOLIC LOCK REGEXES
// ============================================================================

const PROPHET_MENTION_RE =
  /(пророк|пратеник|пейгамбер|мухаммед|мухаммад|ибрахим|муса|иса|юсуф|нух|адам|дауд|сюлейман|сулейман|юнус|якуб|аюб|айюб|исмаил|исхак|закария|яхя|лут|шуайб|салих|худ|иляс|идри[сз]|ﷺ|с\.а\.с\.|\bprophet\b|\bmessenger\b|\bmuhammad\b|\bibrahim\b|\bmusa\b|\bisa\b|\byusuf\b|\bnuh\b|\badam\b|\bdawud\b|\bsulayman\b|\byunus\b|\byaqub\b|\bayyub\b|\bpbuh\b)/iu;

const ANGEL_MENTION_RE =
  /(ангел|джибрил|микаил|мелек|меляик|исрафил|азраил|маляик|\bangel\b|\bjibril\b|\bmikail\b|\bgabriel\b)/iu;

const DIVINE_ESSENCE_MENTION_RE =
  /(арш|тронът\s+на\s+аллах|трона\s+на\s+аллах|ликът\s+на\s+аллах|лика\s+на\s+аллах|лицето\s+на\s+аллах|ръката\s+на\s+аллах|окото\s+на\s+аллах|същността\s+на\s+аллах|\bthrone\s+of\s+allah\b|\bface\s+of\s+allah\b|\bessence\s+of\s+allah\b)/iu;

const SAHABAH_MENTION_RE =
  /(сподвижни|радияллаху|абу\s+бакр|умар\s+ибн|усман\s+ибн|али\s+ибн|ибн\s+умар|ибн\s+аббас|ибн\s+масуд|абу\s+хурайра|анас\s+ибн|муаз\s+ибн|аиша|хадиджа|фатима)/iu;

const QURAN_INTRO_BEAT_RE =
  /\[КОРАН_ИНТРО\]|откровението на свещения коран|свещеният коран озарява|знаменията на аллах в златната зора/iu;

const DIRECT_VIEWER_RE =
  /(^|\s)(ти|теб|твоят|твоята|твоето|твой|вие|вас|ви|вашият|вашия|вашата|вярващият|човекът|човек|направи|спри|стани|помоли се|прочети|започни|не отлагай|помни|когато ти|когато се)(\s|[.,!?:;—–]|$)/iu;

/**
 * Only allow `action: "cradle_light"` when the spoken beat explicitly mentions birth / newborn.
 * All other reflective/opening beats use universally fitting Islamic stances (stand_humble, dua_raised, lantern_walk).
 */
const BIRTH_NEWBORN_RE =
  /(роден|раждан|бебе|новороден|майк|деня.*роди|born|newborn|baby)/iu;

const ALL_8_SABR_2D_WORLDS: readonly Sabr2DWorldId[] = [
  "sabr_storm_meadow",
  "sabr_mosque_courtyard",
  "sabr_night_room",
  "sabr_mountain_ascent",
  "sabr_desert_lantern",
  "sabr_scales_crossroads",
  "sabr_departure_hall",
  "sabr_void_stage",
];

const SYMBOLIC_SAFE_WORLDS: readonly Sabr2DWorldId[] = [
  "sabr_void_stage",
  "sabr_scales_crossroads",
  "sabr_mosque_courtyard",
  "sabr_desert_lantern",
];

// ============================================================================
// THEME PROFILES (COHESIVE MULTI-ACT ARC DEFINITIONS)
// ============================================================================

const THEME_PROFILES: readonly ThemeProfile[] = [
  {
    id: "prayer_salah",
    primaryThemeLabel: "prayer_salah",
    openingWorld: "sabr_void_stage",
    heroWorld: "sabr_mosque_courtyard",
    contrastWorld: "sabr_night_room",
    closingWorld: "sabr_mosque_courtyard",
    worldRotation: [
      "sabr_mosque_courtyard",
      "sabr_night_room",
      "sabr_void_stage",
      "sabr_desert_lantern",
      "sabr_scales_crossroads",
      "sabr_mountain_ascent",
      "sabr_departure_hall",
      "sabr_storm_meadow",
    ],
    kufiColor: "emerald",
    headerArabic: "اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ",
    defaultArabicFloat: "حَيَّ عَلَى الصَّلَاةِ",
    keywords:
      /(намаз|езан|азан|джами|суджуд|руку|фаджр|сутрешн|абдест|кибла|молитв|поклони|салях|салат|salah|adhan|prayer|masjid|mosque|fajr|sujood|صلاة|أذان)/giu,
  },
  {
    id: "sabr_hardship",
    primaryThemeLabel: "sabr_hardship",
    openingWorld: "sabr_storm_meadow",
    heroWorld: "sabr_storm_meadow",
    contrastWorld: "sabr_mountain_ascent",
    closingWorld: "sabr_void_stage",
    worldRotation: [
      "sabr_storm_meadow",
      "sabr_mountain_ascent",
      "sabr_desert_lantern",
      "sabr_void_stage",
      "sabr_mosque_courtyard",
      "sabr_night_room",
      "sabr_scales_crossroads",
      "sabr_departure_hall",
    ],
    kufiColor: "gold",
    headerArabic: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
    defaultArabicFloat: "صَبْر",
    keywords:
      /(сабр|сабър|търпен|изпитан|буря|дъжд|болка|сълз|трудн|дълг|отхвърл|изморен|уморен|рухва|тежко|страдан|утеха|облекчен|преминава|sabr|patience|hardship|storm|trial|debt|rejection|pain|صبر)/giu,
  },
  {
    id: "procrastination_time",
    primaryThemeLabel: "procrastination_time",
    openingWorld: "sabr_departure_hall",
    heroWorld: "sabr_departure_hall",
    contrastWorld: "sabr_scales_crossroads",
    closingWorld: "sabr_void_stage",
    worldRotation: [
      "sabr_departure_hall",
      "sabr_scales_crossroads",
      "sabr_night_room",
      "sabr_void_stage",
      "sabr_mosque_courtyard",
      "sabr_mountain_ascent",
      "sabr_desert_lantern",
      "sabr_storm_meadow",
    ],
    kufiColor: "terracotta",
    headerArabic: "وَالْعَصْرِ",
    defaultArabicFloat: "اللَّهُ أَكْبَرُ",
    keywords:
      /(отлага|по-късно|утре|хадж|възраст|годин|време|часовник|бързай|закъсн|чака|младост|старост|смърт|кратък|догодина|мека|кааба|уредя|hajj|age|later|settled|procrastin|time|clock|waiting|tomorrow)/giu,
  },
  {
    id: "night_tawbah",
    primaryThemeLabel: "night_tawbah",
    openingWorld: "sabr_night_room",
    heroWorld: "sabr_night_room",
    contrastWorld: "sabr_mosque_courtyard",
    closingWorld: "sabr_void_stage",
    worldRotation: [
      "sabr_night_room",
      "sabr_mosque_courtyard",
      "sabr_void_stage",
      "sabr_desert_lantern",
      "sabr_scales_crossroads",
      "sabr_storm_meadow",
      "sabr_mountain_ascent",
      "sabr_departure_hall",
    ],
    kufiColor: "teal",
    headerArabic: "أَسْتَغْفِرُ اللَّهَ",
    defaultArabicFloat: "أَسْتَغْفِرُ اللَّهَ",
    keywords:
      /(нощ|тахаджуд|тауба|покаян|грях|грехов|телефон|екран|скрол|изкушен|сън|стая|тайно|прошк|опрощ|истигфар|тъмно|сам|tahajjud|tawbah|sin|phone|scroll|night|forgive|repent|أستغفر)/giu,
  },
  {
    id: "struggle_jannah",
    primaryThemeLabel: "struggle_jannah",
    openingWorld: "sabr_mountain_ascent",
    heroWorld: "sabr_mountain_ascent",
    contrastWorld: "sabr_desert_lantern",
    closingWorld: "sabr_void_stage",
    worldRotation: [
      "sabr_mountain_ascent",
      "sabr_storm_meadow",
      "sabr_desert_lantern",
      "sabr_mosque_courtyard",
      "sabr_void_stage",
      "sabr_scales_crossroads",
      "sabr_night_room",
      "sabr_departure_hall",
    ],
    kufiColor: "gold",
    headerArabic: "الْحَمْدُ لِلَّهِ",
    defaultArabicFloat: "الْحَمْدُ لِلَّهِ",
    keywords:
      /(изкач|планин|връх|рай|дженнет|товар|бреме|усилие|борба|постоянств|истикама|стъпк|нагоре|стръм|победа|награда|jannah|climb|mountain|burden|struggle|effort|paradise)/giu,
  },
  {
    id: "guidance_quran",
    primaryThemeLabel: "guidance_quran",
    openingWorld: "sabr_void_stage",
    heroWorld: "sabr_mosque_courtyard",
    contrastWorld: "sabr_desert_lantern",
    closingWorld: "sabr_void_stage",
    worldRotation: [
      "sabr_mosque_courtyard",
      "sabr_desert_lantern",
      "sabr_night_room",
      "sabr_mountain_ascent",
      "sabr_scales_crossroads",
      "sabr_storm_meadow",
      "sabr_departure_hall",
      "sabr_void_stage",
    ],
    kufiColor: "emerald",
    headerArabic: "سُبْحَانَ اللَّهِ",
    defaultArabicFloat: "سُبْحَانَ اللَّهِ",
    keywords:
      /(коран|аят|сура|нур|светлин|сърц|фенер|пустин|напътств|хидая|знани|сунна|зикр|споменаван|чете|книга|сакина|покой|мир|quran|nur|light|heart|guidance|lantern|dhikr|قرآن|نور)/giu,
  },
  {
    id: "dunya_akhirah",
    primaryThemeLabel: "dunya_akhirah",
    openingWorld: "sabr_void_stage",
    heroWorld: "sabr_scales_crossroads",
    contrastWorld: "sabr_departure_hall",
    closingWorld: "sabr_void_stage",
    worldRotation: [
      "sabr_scales_crossroads",
      "sabr_departure_hall",
      "sabr_mosque_courtyard",
      "sabr_desert_lantern",
      "sabr_mountain_ascent",
      "sabr_night_room",
      "sabr_storm_meadow",
      "sabr_void_stage",
    ],
    kufiColor: "gold",
    headerArabic: "لَا إِلَٰهَ إِلَّا اللَّهُ",
    defaultArabicFloat: "سُبْحَانَ اللَّهِ",
    keywords:
      /(дунйа|дуня|ахира|везна|мизан|съден|отчет|таухид|единобож|кръстопът|избор|дела|вечно|временно|истин|лъжа|ширк|справедлив|dunya|akhirah|mizan|scales|tawheed|judgment|accountability|crossroads)/giu,
  },
];

// ============================================================================
// DETERMINISTIC UTILITIES
// ============================================================================

function hashString32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function countMatches(re: RegExp, text: string): number {
  const m = text.match(re);
  return m ? m.length : 0;
}

function detectDominantTheme(fullText: string, titleText: string | undefined, seed: number): ThemeProfile {
  const titleWeighted = `${titleText || ""} ${titleText || ""}`.trim();
  const combined = `${titleWeighted} ${fullText}`.trim();

  let best: ThemeProfile = THEME_PROFILES[1]; // default sabr_hardship
  let bestScore = -1;

  for (const profile of THEME_PROFILES) {
    const titleHits = titleWeighted ? countMatches(profile.keywords, titleWeighted) * 2.5 : 0;
    const bodyHits = countMatches(profile.keywords, fullText);
    const score = titleHits + bodyHits;
    if (score > bestScore) {
      bestScore = score;
      best = profile;
    }
  }

  if (bestScore <= 0) {
    // Deterministic fallback among timeless core themes
    const fallbackOrder: ThemeProfile[] = [
      THEME_PROFILES[1], // sabr_hardship
      THEME_PROFILES[5], // guidance_quran
      THEME_PROFILES[0], // prayer_salah
      THEME_PROFILES[6], // dunya_akhirah
    ];
    return fallbackOrder[seed % fallbackOrder.length];
  }

  return best;
}

function isBeatSymbolicLocked(
  beatText: string,
  titleText: string | undefined,
  globalSymbolicOnly: boolean,
): boolean {
  if (globalSymbolicOnly) return true;
  const text = beatText || "";
  if (
    PROPHET_MENTION_RE.test(text) ||
    ANGEL_MENTION_RE.test(text) ||
    DIVINE_ESSENCE_MENTION_RE.test(text) ||
    SAHABAH_MENTION_RE.test(text) ||
    QURAN_INTRO_BEAT_RE.test(text)
  ) {
    return true;
  }
  if (
    titleText &&
    (PROPHET_MENTION_RE.test(titleText) || ANGEL_MENTION_RE.test(titleText)) &&
    !DIRECT_VIEWER_RE.test(text)
  ) {
    return true;
  }
  return false;
}

// ============================================================================
// BEAT TIMING & CLAUSE CHUNKING (2.0s–3.8s, MIN 4 BEATS, MAX 24 BEATS)
// ============================================================================

interface RawBeatSlice {
  text: string;
  startSec: number;
  endSec: number;
  isQuranLeadIn?: boolean;
}

const BG_CONJUNCTION_RE =
  /^(и|но|а|или|че|когато|защото|затова|който|която|които|където|докато|сякаш|ако|преди|след|само|обаче|вместо)$/iu;

function normalizeWordTimings(
  raw: Sabr2DWordTiming[] | undefined,
): Array<{ word: string; startSec: number; endSec: number }> {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const out: Array<{ word: string; startSec: number; endSec: number }> = [];
  for (const w of raw) {
    if (!w || typeof w.word !== "string") continue;
    const word = w.word.trim();
    if (!word) continue;
    const startSec = Number((w as any).startSec ?? (w as any).start);
    const endSec = Number((w as any).endSec ?? (w as any).end ?? startSec + 0.25);
    if (!Number.isFinite(startSec)) continue;
    out.push({
      word,
      startSec: Math.max(0, startSec),
      endSec: Math.max(startSec + 0.05, Number.isFinite(endSec) ? endSec : startSec + 0.25),
    });
  }
  out.sort((a, b) => a.startSec - b.startSec);
  return out;
}

function buildBeatsFromWordTimings(
  timings: Array<{ word: string; startSec: number; endSec: number }>,
  totalDurationSec: number,
  quranArabic?: string,
): RawBeatSlice[] {
  const safeTotal = Math.max(4, Number(totalDurationSec) || 30);
  const slices: RawBeatSlice[] = [];

  // 1. Optional Quran recitation lead-in before first Bulgarian spoken word
  const firstStart = timings[0]?.startSec ?? 0;
  const hasLeadIn = firstStart >= 2.4;
  if (hasLeadIn) {
    const introBeats = clamp(Math.round(firstStart / 3.0), 1, 4);
    const step = firstStart / introBeats;
    const introLabel = quranArabic ? "[КОРАН_ИНТРО] Откровението на Свещения Коран" : "[КОРАН_ИНТРО]";
    for (let i = 0; i < introBeats; i++) {
      slices.push({
        text: introLabel,
        startSec: i * step,
        endSec: i === introBeats - 1 ? firstStart : (i + 1) * step,
        isQuranLeadIn: true,
      });
    }
  }

  // 2. Rhythmic clause-level chunking locked to word boundaries (target 2.0s–3.8s)
  let curWords: string[] = [];
  let curStart = hasLeadIn ? firstStart : 0;

  for (let i = 0; i < timings.length; i++) {
    const w = timings[i];
    if (curWords.length === 0) {
      curStart = i === 0 ? (hasLeadIn ? firstStart : 0) : w.startSec;
    }
    curWords.push(w.word);

    const next = timings[i + 1];
    const gap = next ? next.startSec - w.endSec : 0;
    const durSoFar = w.endSec - curStart;
    const remaining = timings.length - 1 - i;

    const endsSentence = /[.!?…;]$/.test(w.word);
    const isShortPunchSentence = endsSentence && durSoFar >= 1.35 && curWords.length <= 4;
    const strongPause = gap >= 0.26 && durSoFar >= 1.85 && curWords.length >= 2;
    const commaBreak = /[,:—–]$/.test(w.word) && durSoFar >= 2.05 && remaining >= 2;
    const conjBreak =
      Boolean(next) &&
      durSoFar >= 2.45 &&
      curWords.length >= 4 &&
      remaining >= 3 &&
      BG_CONJUNCTION_RE.test(next.word);
    const maxBeatBreak = Boolean(next) && durSoFar >= 3.55 && curWords.length >= 3 && remaining >= 2;

    if (!next || endsSentence || isShortPunchSentence || strongPause || commaBreak || conjBreak || maxBeatBreak) {
      const endSec = next ? Math.max(curStart + 0.35, next.startSec) : safeTotal;
      slices.push({
        text: curWords.join(" ").trim(),
        startSec: curStart,
        endSec: Math.min(safeTotal, endSec),
      });
      curWords = [];
    }
  }

  if (curWords.length > 0) {
    slices.push({
      text: curWords.join(" ").trim(),
      startSec: curStart,
      endSec: safeTotal,
    });
  }

  return balanceBeatSlices(slices, safeTotal);
}

function buildBeatsFromScriptText(scriptText: string, totalDurationSec: number): RawBeatSlice[] {
  const safeTotal = Math.max(4, Number(totalDurationSec) || 30);
  const cleaned = String(scriptText || "")
    .replace(/\r\n/g, "\n")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    const count = clamp(Math.round(safeTotal / 3.0), 4, 8);
    const step = safeTotal / count;
    return Array.from({ length: count }, (_, i) => ({
      text: "Ислямско напомняне",
      startSec: Number((i * step).toFixed(3)),
      endSec: Number((i === count - 1 ? safeTotal : (i + 1) * step).toFixed(3)),
    }));
  }

  // Split by sentences first, then subdivide long sentences at commas/conjunctions
  const rawSentences = cleaned
    .split(/(?<=[.!?…;])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const clauses: string[] = [];
  for (const sent of rawSentences) {
    const words = sent.split(/\s+/).filter(Boolean);
    if (words.length <= 10) {
      clauses.push(sent);
      continue;
    }
    const subParts = sent
      .split(/(?<=[,:—–])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of subParts) {
      const pWords = part.split(/\s+/).filter(Boolean);
      if (pWords.length <= 10) {
        clauses.push(part);
      } else {
        const chunks = Math.ceil(pWords.length / 7);
        const perChunk = Math.ceil(pWords.length / chunks);
        for (let c = 0; c < pWords.length; c += perChunk) {
          clauses.push(pWords.slice(c, c + perChunk).join(" "));
        }
      }
    }
  }

  const targetCount = clamp(Math.round(safeTotal / 2.85), 4, 24);

  // If fewer clauses than min 4 (or much longer than 3.8s each), split longest clauses
  while (
    clauses.length < 24 &&
    (clauses.length < 4 || (clauses.length < targetCount && safeTotal / clauses.length > 3.8))
  ) {
    let longestIdx = 0;
    let longestWords = 0;
    for (let i = 0; i < clauses.length; i++) {
      const wc = clauses[i].split(/\s+/).filter(Boolean).length;
      if (wc > longestWords) {
        longestWords = wc;
        longestIdx = i;
      }
    }
    if (longestWords < 4) break;
    const words = clauses[longestIdx].split(/\s+/).filter(Boolean);
    // Prefer splitting right before a Bulgarian conjunction near midpoint
    let splitAt = Math.floor(words.length / 2);
    for (let k = Math.max(2, splitAt - 2); k <= Math.min(words.length - 2, splitAt + 2); k++) {
      if (BG_CONJUNCTION_RE.test(words[k])) {
        splitAt = k;
        break;
      }
    }
    clauses.splice(longestIdx, 1, words.slice(0, splitAt).join(" "), words.slice(splitAt).join(" "));
  }

  // If still fewer than 4 clauses (very tiny input), duplicate/pad safely across 4 rhythmic beats
  while (clauses.length < 4) {
    clauses.push(clauses[clauses.length - 1] || cleaned);
  }

  // Weight durations by word count + gentle floor so beats feel natural
  const weights = clauses.map((c) => Math.max(2.5, c.split(/\s+/).filter(Boolean).length));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || clauses.length;
  let cursor = 0;
  const rawSlices: RawBeatSlice[] = clauses.map((text, idx) => {
    const dur = (weights[idx] / totalWeight) * safeTotal;
    const startSec = cursor;
    const endSec = idx === clauses.length - 1 ? safeTotal : Math.min(safeTotal, cursor + dur);
    cursor = endSec;
    return { text, startSec, endSec };
  });

  return balanceBeatSlices(rawSlices, safeTotal);
}

function balanceBeatSlices(input: RawBeatSlice[], safeTotal: number): RawBeatSlice[] {
  const slices = input.map((s) => ({ ...s }));

  // 1. Split overly long beats (> 4.2s) if under max 24 beats
  let guard = 0;
  while (slices.length < 24 && guard++ < 24) {
    let longestIdx = -1;
    let longestDur = 0;
    for (let i = 0; i < slices.length; i++) {
      const d = slices[i].endSec - slices[i].startSec;
      if (d > longestDur) {
        longestDur = d;
        longestIdx = i;
      }
    }
    if (longestIdx === -1 || (longestDur <= 4.1 && slices.length >= 4)) break;
    if (longestDur < 1.8) break;

    const target = slices[longestIdx];
    const words = target.text.split(/\s+/).filter(Boolean);
    const midTime = (target.startSec + target.endSec) / 2;
    if (words.length >= 4) {
      const midW = Math.floor(words.length / 2);
      slices.splice(
        longestIdx,
        1,
        {
          text: words.slice(0, midW).join(" "),
          startSec: target.startSec,
          endSec: midTime,
          isQuranLeadIn: target.isQuranLeadIn,
        },
        {
          text: words.slice(midW).join(" "),
          startSec: midTime,
          endSec: target.endSec,
          isQuranLeadIn: target.isQuranLeadIn,
        },
      );
    } else {
      slices.splice(
        longestIdx,
        1,
        {
          text: target.text,
          startSec: target.startSec,
          endSec: midTime,
          isQuranLeadIn: target.isQuranLeadIn,
        },
        {
          text: target.text,
          startSec: midTime,
          endSec: target.endSec,
          isQuranLeadIn: target.isQuranLeadIn,
        },
      );
    }
  }

  // 2. Merge ultra-short beats (< 1.8s) or exceed max 24 beats (preserve >= 4 beats)
  while (slices.length > 4) {
    let shortestIdx = -1;
    let shortestDur = Infinity;
    for (let i = 0; i < slices.length; i++) {
      const d = slices[i].endSec - slices[i].startSec;
      if (d < shortestDur) {
        shortestDur = d;
        shortestIdx = i;
      }
    }
    const needTrim = slices.length > 24;
    const isTooShort = shortestDur < 1.85;
    if (!needTrim && !isTooShort) break;
    if (shortestIdx === -1) break;

    // Never merge a Quran lead-in into spoken Bulgarian if there's another neighbor, unless >24
    const canMergePrev =
      shortestIdx > 0 &&
      (Boolean(slices[shortestIdx - 1].isQuranLeadIn) === Boolean(slices[shortestIdx].isQuranLeadIn) || needTrim);
    const canMergeNext =
      shortestIdx < slices.length - 1 &&
      (Boolean(slices[shortestIdx + 1].isQuranLeadIn) === Boolean(slices[shortestIdx].isQuranLeadIn) || needTrim);

    let mergeInto: "prev" | "next";
    if (canMergePrev && canMergeNext) {
      const prevDur = slices[shortestIdx - 1].endSec - slices[shortestIdx - 1].startSec;
      const nextDur = slices[shortestIdx + 1].endSec - slices[shortestIdx + 1].startSec;
      mergeInto = prevDur <= nextDur ? "prev" : "next";
    } else if (canMergePrev) {
      mergeInto = "prev";
    } else if (canMergeNext) {
      mergeInto = "next";
    } else {
      // Both sides differ in lead-in status and <=24 beats -> stop merging
      if (!needTrim) break;
      mergeInto = shortestIdx > 0 ? "prev" : "next";
    }

    if (mergeInto === "prev") {
      const prev = slices[shortestIdx - 1];
      const cur = slices[shortestIdx];
      prev.text = prev.text === cur.text ? prev.text : `${prev.text} ${cur.text}`.trim();
      prev.endSec = cur.endSec;
      slices.splice(shortestIdx, 1);
    } else {
      const cur = slices[shortestIdx];
      const next = slices[shortestIdx + 1];
      next.text = cur.text === next.text ? next.text : `${cur.text} ${next.text}`.trim();
      next.startSec = cur.startSec;
      slices.splice(shortestIdx, 1);
    }
  }

  // 3. Enforce strict contiguous [0, safeTotal] timeline with 0 gaps
  if (slices.length > 0) {
    slices[0].startSec = 0;
    slices[slices.length - 1].endSec = safeTotal;
    for (let i = 1; i < slices.length; i++) {
      const boundary = Math.max(slices[i - 1].startSec + 0.5, Number(slices[i].startSec.toFixed(3)));
      slices[i - 1].endSec = boundary;
      slices[i].startSec = boundary;
    }
    slices[slices.length - 1].endSec = Number(safeTotal.toFixed(3));
  }

  return slices.map((s) => ({
    ...s,
    startSec: Number(s.startSec.toFixed(3)),
    endSec: Number(s.endSec.toFixed(3)),
  }));
}

// ============================================================================
// 1:1 SEMANTIC BEAT CHOREOGRAPHY
// ============================================================================

function detectStrongSemanticWorld(text: string): Sabr2DWorldId | null {
  const low = text.toLowerCase();
  if (/(телефон|екран|скрол|социалн|извести|нощта в стаята|сам в стаята|буди се нощем|тахаджуд|легло|сън|phone|scroll|bedroom)/iu.test(low)) {
    return "sabr_night_room";
  }
  if (/(хадж|мека|летищ|гара|пейка|чакалн|отлага|по-късно|утре|догодина|възраст|часовник|годините минават|закъсн|уредя|hajj|clock|waiting|age|later)/iu.test(low)) {
    return "sabr_departure_hall";
  }
  if (/(буря|дъжд|вятър|чадър|дълг|отхвърл|изпитан|рухва|натиск|прегърбен|гръмотев|storm|rain|umbrella|debt|rejection)/iu.test(low)) {
    return "sabr_storm_meadow";
  }
  if (/(намаз|джами|суджуд|руку|езан|азан|кибла|михраб|фаджр|абдест|килимче|salah|masjid|mosque|sujood|adhan)/iu.test(low)) {
    return "sabr_mosque_courtyard";
  }
  if (/(планин|връх|изкач|стръм|тежък товар|бреме|скала|стъпал|рай|дженнет|mountain|climb|summit|burden|jannah)/iu.test(low)) {
    return "sabr_mountain_ascent";
  }
  if (/(везна|мизан|кръстопът|съден ден|дунйа.*ахира|ахира.*дунйа|два пътя|отчет|избор|scales|mizan|crossroads)/iu.test(low)) {
    return "sabr_scales_crossroads";
  }
  if (/(пустин|фенер|дюни|пясък|тъмнина.*светлина|мрак.*светлина|нощен път|lantern|desert|dunes)/iu.test(low)) {
    return "sabr_desert_lantern";
  }
  if (/(роден|бебе|прошепна|сърцето ти|душата ти|тишина|сам пред аллах|смисъл|born|whispered|silence|void)/iu.test(low)) {
    return "sabr_void_stage";
  }
  return null;
}

const WORLD_ACTION_ROSTER: Record<
  Sabr2DWorldId,
  ReadonlyArray<{ action: Sabr2DActionId; prop: Sabr2DPropId }>
> = {
  // Fix C: Strictly storm-appropriate actions in pouring rain (NEVER read_mushaf / salah / bench / cradle in rain!)
  sabr_storm_meadow: [
    { action: "walk_storm", prop: "umbrella_briefcase" },
    { action: "shield_wind", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_mosque_courtyard: [
    { action: "salah_ruku_sujood", prop: "prayer_mat" },
    { action: "dua_raised", prop: "none" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "stand_humble", prop: "none" },
    { action: "lantern_walk", prop: "lantern" },
  ],
  sabr_night_room: [
    { action: "read_mushaf", prop: "mushaf" },
    { action: "turn_from_phone", prop: "phone_distraction" },
    { action: "dua_raised", prop: "none" },
    { action: "salah_ruku_sujood", prop: "prayer_mat" },
    { action: "stand_humble", prop: "none" },
  ],
  sabr_mountain_ascent: [
    { action: "climb_burden", prop: "burden_stone" },
    { action: "dua_raised", prop: "none" },
    { action: "stand_humble", prop: "none" },
    { action: "lantern_walk", prop: "lantern" },
  ],
  sabr_desert_lantern: [
    { action: "lantern_walk", prop: "lantern" },
    { action: "stand_humble", prop: "lantern" },
    { action: "dua_raised", prop: "none" },
    { action: "read_mushaf", prop: "mushaf" },
  ],
  sabr_scales_crossroads: [
    { action: "stand_humble", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "read_mushaf", prop: "mushaf" },
  ],
  sabr_departure_hall: [
    { action: "sit_bench_wait", prop: "suitcase" },
    { action: "walk_suitcase", prop: "suitcase" },
    { action: "stand_humble", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "turn_from_phone", prop: "phone_distraction" },
  ],
  // Fix B: void_stage uses universally fitting stances (cradle_light is ONLY unlocked when BIRTH_NEWBORN_RE matches!)
  sabr_void_stage: [
    { action: "stand_humble", prop: "none" },
    { action: "dua_raised", prop: "none" },
    { action: "lantern_walk", prop: "lantern" },
    { action: "read_mushaf", prop: "mushaf" },
    { action: "salah_ruku_sujood", prop: "prayer_mat" },
  ],
};

function pickActionAndProp(
  text: string,
  worldId: Sabr2DWorldId,
  beatIndex: number,
  prevAction: Sabr2DActionId | "symbolic_only" | undefined,
  seed: number,
): { action: Sabr2DActionId; prop: Sabr2DPropId } {
  const low = text.toLowerCase();
  const roster = WORLD_ACTION_ROSTER[worldId];

  // Fix B: ONLY allow `cradle_light` when beat explicitly mentions birth/newborn (and NEVER inside pouring storm rain)
  if (worldId !== "sabr_storm_meadow" && BIRTH_NEWBORN_RE.test(low)) {
    return { action: "cradle_light", prop: "glowing_light" };
  }

  // Fix C: Direct semantic action proposal, validated strictly against world harmony roster
  let semanticCandidate: { action: Sabr2DActionId; prop: Sabr2DPropId } | null = null;
  if (/(намаз|суджуд|руку|поклон|килимче|молитв|salah|sujood|prayer)/iu.test(low)) {
    semanticCandidate = { action: "salah_ruku_sujood", prop: "prayer_mat" };
  } else if (/(дуа|вдигни ръце|помоли|молба|прошка|опрости|милост|призов|dua|supplicat|forgive)/iu.test(low)) {
    semanticCandidate = { action: "dua_raised", prop: "none" };
  } else if (/(коран|аят|сура|чете|книга|мусхаф|знание|сунна|quran|mushaf|read)/iu.test(low)) {
    semanticCandidate = { action: "read_mushaf", prop: "mushaf" };
  } else if (/(телефон|екран|скрол|изкушен|грях|навик|разсейв|phone|scroll|distract)/iu.test(low)) {
    semanticCandidate = { action: "turn_from_phone", prop: "phone_distraction" };
  } else if (/(дълг|отхвърл|вятър|удар|натиск|едва|държиш|буря|debt|rejection|wind|gust|holding)/iu.test(low)) {
    semanticCandidate =
      prevAction === "shield_wind"
        ? { action: "walk_storm", prop: "umbrella_briefcase" }
        : { action: "shield_wind", prop: "none" };
  } else if (/(дъжд|чадър|изпитан|трудн|върви.*буря|уморен|rain|storm|umbrella|trial)/iu.test(low)) {
    semanticCandidate = { action: "walk_storm", prop: "umbrella_briefcase" };
  } else if (/(отлага|по-късно|утре|чака|седи|пейка|възраст|догодина|уредя|waiting|bench|later|settled|age)/iu.test(low)) {
    semanticCandidate = { action: "sit_bench_wait", prop: "suitcase" };
  } else if (/(хадж|пътув|куфар|мека|тръгв|замин|пътят|hajj|suitcase|travel|journey)/iu.test(low)) {
    semanticCandidate = { action: "walk_suitcase", prop: "suitcase" };
  } else if (/(изкач|товар|бреме|скала|планин|връх|тежко|усилие|climb|burden|mountain|heavy)/iu.test(low)) {
    semanticCandidate = { action: "climb_burden", prop: "burden_stone" };
  } else if (/(фенер|тъмнин|мрак|нощ|пустин|светлина в мрака|напътств|lantern|darkness|desert|guidance)/iu.test(low)) {
    semanticCandidate = { action: "lantern_walk", prop: "lantern" };
  }

  // Only accept semantic candidate if it harmonizes with this world's roster (e.g. blocks read_mushaf in storm_meadow!)
  if (semanticCandidate) {
    const matched = roster.find((item) => item.action === semanticCandidate!.action);
    if (matched && matched.action !== prevAction) {
      return { action: matched.action, prop: matched.prop };
    }
  }

  // Opening void_stage beat without birth/newborn: rotate among stand_humble, dua_raised, lantern_walk
  if (worldId === "sabr_void_stage" && beatIndex === 0) {
    const voidOpeners: ReadonlyArray<{ action: Sabr2DActionId; prop: Sabr2DPropId }> = [
      { action: "stand_humble", prop: "none" },
      { action: "dua_raised", prop: "none" },
      { action: "lantern_walk", prop: "lantern" },
    ];
    const picked = voidOpeners[seed % voidOpeners.length];
    return { action: picked.action, prop: picked.prop };
  }

  // World-coherent non-repeating choreography across this world's harmonious action roster
  const startIdx = (beatIndex + (seed % roster.length)) % roster.length;
  for (let offset = 0; offset < roster.length; offset++) {
    const candidate = roster[(startIdx + offset) % roster.length];
    if (candidate.action !== prevAction) {
      return { action: candidate.action, prop: candidate.prop };
    }
  }
  return { action: roster[0].action, prop: roster[0].prop };
}

function pickWeatherForBeat(worldId: Sabr2DWorldId, text: string): Sabr2DWeather {
  const low = text.toLowerCase();
  if (/(езан|азан|призив|прошепна|глас|зикр|споменаван|adhan|whispered|call)/iu.test(low)) {
    if (worldId === "sabr_void_stage" || worldId === "sabr_mosque_courtyard") {
      return "soundwaves";
    }
  }
  switch (worldId) {
    case "sabr_storm_meadow":
      return /(облекчен|преминава|тишин|надежда|светлин)/iu.test(low) ? "wind_leaves" : "rain_storm";
    case "sabr_departure_hall":
      return "none";
    case "sabr_void_stage":
      return "glow_motes";
    case "sabr_mosque_courtyard":
      return /(нощ|звезд|фаджр|тахаджуд)/iu.test(low) ? "stars" : "glow_motes";
    case "sabr_night_room":
      return "stars";
    case "sabr_mountain_ascent":
      return /(вятър|буря|трудно|борба)/iu.test(low) ? "wind_leaves" : "stars";
    case "sabr_desert_lantern":
      return "stars";
    case "sabr_scales_crossroads":
      return "glow_motes";
  }
}

const SCENIC_CAMERA_ROTATION: readonly Sabr2DCameraMove[] = [
  "wide_to_hero",
  "slow_push_in",
  "parallax_drift",
  "low_angle_rise",
  "tilt_up_sky",
  "steady_contemplate",
  "dramatic_whip_pan",
];

const VOID_CAMERA_ROTATION: readonly Sabr2DCameraMove[] = [
  "steady_contemplate",
  "slow_push_in",
  "tilt_up_sky",
  "wide_to_hero",
];

function pickCameraMove(
  worldId: Sabr2DWorldId,
  text: string,
  beatIndex: number,
  totalBeats: number,
  isKineticEmphasis: boolean,
  hasCounterHud: boolean,
  prevCameraMove: Sabr2DCameraMove | undefined,
  seed: number,
): Sabr2DCameraMove {
  const low = text.toLowerCase();
  let chosen: Sabr2DCameraMove;

  if (
    worldId === "sabr_departure_hall" &&
    prevCameraMove !== "clock_punch_zoom" &&
    (hasCounterHud ||
      /(време|часовник|годин|възраст|отлага|по-късно|утре|закъсн|бързай|clock|age|time|years|later)/iu.test(low))
  ) {
    chosen = "clock_punch_zoom";
  } else if (isKineticEmphasis) {
    chosen = beatIndex % 2 === 0 ? "dramatic_whip_pan" : "slow_push_in";
  } else if (/(дуа|небе|аллах|рай|дженнет|зора|фаджр|светлин|милост|надежда|sky|dawn|jannah)/iu.test(low)) {
    chosen = "tilt_up_sky";
  } else if (beatIndex === 0) {
    chosen = worldId === "sabr_void_stage" ? "steady_contemplate" : "wide_to_hero";
  } else if (beatIndex === totalBeats - 1) {
    chosen = worldId === "sabr_void_stage" ? "steady_contemplate" : "low_angle_rise";
  } else if (
    worldId === "sabr_storm_meadow" ||
    worldId === "sabr_desert_lantern" ||
    worldId === "sabr_mountain_ascent"
  ) {
    const cycle: Sabr2DCameraMove[] = ["parallax_drift", "slow_push_in", "low_angle_rise", "wide_to_hero"];
    chosen = cycle[(beatIndex + seed) % cycle.length];
  } else if (worldId === "sabr_void_stage") {
    chosen = VOID_CAMERA_ROTATION[(beatIndex + seed) % VOID_CAMERA_ROTATION.length];
  } else {
    const calmCycle: Sabr2DCameraMove[] = [
      "slow_push_in",
      "wide_to_hero",
      "parallax_drift",
      "low_angle_rise",
      "steady_contemplate",
    ];
    chosen = calmCycle[(beatIndex + seed) % calmCycle.length];
  }

  // Rotate cleanly whenever the beat would repeat the exact previous cameraMove
  if (prevCameraMove && chosen === prevCameraMove) {
    const pool = worldId === "sabr_void_stage" ? VOID_CAMERA_ROTATION : SCENIC_CAMERA_ROTATION;
    const start = (beatIndex + (seed % pool.length)) % pool.length;
    for (let offset = 0; offset < pool.length; offset++) {
      const candidate = pool[(start + offset) % pool.length];
      if (candidate !== prevCameraMove) {
        return candidate;
      }
    }
  }
  return chosen;
}

function pickDepartureBoardBg(text: string, theme: SabrThemeId): { boardHeader: string; boardStatus: string } {
  const low = text.toLowerCase();
  if (/(хадж|мека|кааба|hajj|makkah)/iu.test(low)) {
    return {
      boardHeader: "ХАДЖ → МЕКА",
      boardStatus: /(сега|бързай|тръгвай)/iu.test(low) ? "КАЧВАНЕ СЕГА" : "ОЧАКВА ТЕ",
    };
  }
  if (/(намаз|джами|езан|фаджр|молитв|salah|adhan)/iu.test(low) || theme === "prayer_salah") {
    return {
      boardHeader: "НАМАЗ → ДЖАМИЯ",
      boardStatus: "ПРИЗИВЪТ ЗВУЧИ",
    };
  }
  if (/(тауба|покаян|прошк|грях|tawbah|forgive)/iu.test(low) || theme === "night_tawbah") {
    return {
      boardHeader: "ТАУБА → МИЛОСТ",
      boardStatus: "ВРАТАТА Е ОТВОРЕНА",
    };
  }
  return {
    boardHeader: "ПЪТЯТ → АХИРА",
    boardStatus: "ВРЕМЕТО ТЕЧЕ",
  };
}

function pickArabicFloat(
  text: string,
  worldId: Sabr2DWorldId,
  theme: ThemeProfile,
  beatIndex: number,
  isQuranLeadIn?: boolean,
  quranArabic?: string,
): string | undefined {
  if (isQuranLeadIn) {
    if (quranArabic && quranArabic.trim().length > 0 && quranArabic.trim().length <= 42) {
      return quranArabic.trim();
    }
    return "بِسْمِ اللَّهِ";
  }

  const low = text.toLowerCase();
  if (/(езан|азан|аллаху акбар|велик е аллах|adhan|allahu akbar)/iu.test(low)) return "اللَّهُ أَكْبَرُ";
  if (/(намаз|призив към молитва|суджуд|фаджр|salah|prayer)/iu.test(low)) return "حَيَّ عَلَى الصَّلَاةِ";
  if (/(сабр|сабър|търпен|изпитан|устояв|sabr|patience)/iu.test(low)) return "صَبْر";
  if (/(благодар|алхамдулил|хвала на аллах|шукр|милост|alhamdulillah)/iu.test(low)) return "الْحَمْدُ لِلَّهِ";
  if (/(субханаллах|пречист е аллах|зикр|споменаван|сърц|subhanallah)/iu.test(low)) return "سُبْحَانَ اللَّهِ";
  if (/(покаян|тауба|прошк|истигфар|опрощ|tawbah|forgive)/iu.test(low)) return "أَسْتَغْفِرُ اللَّهَ";

  // Always show signature floating calligraphy on void_stage beats, sparingly on cel worlds
  if (worldId === "sabr_void_stage") {
    return theme.defaultArabicFloat;
  }
  if (beatIndex === 0) {
    return undefined;
  }
  return undefined;
}

function detectKineticEmphasis(
  text: string,
  renderStyle: Sabr2DRenderStyle,
  beatIndex: number,
  isQuranLeadIn?: boolean,
): boolean {
  if (isQuranLeadIn || renderStyle === "void_glow") return false;
  const words = text
    .replace(/[„“"«»()\[\]]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return false;
  // Opening hook (beat 0) stays level unless it is an ultra-short 1–3 word punchline
  if (beatIndex === 0) {
    return words.length <= 3;
  }
  if (words.length <= 5) {
    return true;
  }
  if (
    words.length <= 6 &&
    /(дълг|отхвърл|закъсн|спри|събуди|стига|край|никога|вечно|ахира|сабр|истината|време е|не забравяй|грях|смърт)/iu.test(
      text,
    )
  ) {
    return true;
  }
  return false;
}

function pickCounterHud(
  text: string,
  worldId: Sabr2DWorldId,
  usedCounterCount: number,
): { label: string; from: number; to: number } | undefined {
  if (usedCounterCount >= 2) return undefined;
  const low = text.toLowerCase();

  if (/(възраст|младост|уредя|хадж|догодина|отлага|по-късно|чака|age|settled|later|hajj)/iu.test(low)) {
    return usedCounterCount === 0
      ? { label: "ВЪЗРАСТ", from: 25, to: 38 }
      : { label: "ВЪЗРАСТ", from: 38, to: 62 };
  }
  if (/(годин|време|изтич|минав|часовник|закъсн|years|time|clock)/iu.test(low)) {
    return { label: "ГОДИНИ", from: 1, to: 10 };
  }
  if (worldId === "sabr_night_room" && /(телефон|екран|скрол|минут|часов|phone|scroll)/iu.test(low)) {
    return { label: "МИНУТИ", from: 5, to: 90 };
  }
  if (worldId === "sabr_departure_hall" && usedCounterCount === 0) {
    return { label: "ВЪЗРАСТ", from: 25, to: 38 };
  }
  return undefined;
}

function pickNotificationCard(
  text: string,
  worldId: Sabr2DWorldId,
  usedCardCount: number,
  isKineticEmphasis: boolean,
): { app: string; text: string } | undefined {
  if (usedCardCount >= 2 || isKineticEmphasis) return undefined;
  // Keep sabr_void_stage pure dark minimalism (zero iOS card chrome)
  if (worldId === "sabr_void_stage") return undefined;

  const low = text.toLowerCase();
  if (/(фаджр|сутрешн|зора|fajr)/iu.test(low)) {
    return { app: "ФАДЖР", text: "Стани за молитва преди зората" };
  }
  if (/(намаз|езан|азан|джами|призив|молитв|salah|adhan)/iu.test(low)) {
    return { app: "НАМАЗ", text: "Време е за връщане към Аллах" };
  }
  if (/(телефон|екран|скрол|разсейв|phone|scroll)/iu.test(low)) {
    return { app: "НАПОМНЯНЕ", text: "Остави екрана — сърцето те зове" };
  }
  if (/(отлага|по-късно|утре|покаян|тауба|напомн|reminder|later)/iu.test(low)) {
    return { app: "НАПОМНЯНЕ", text: "Не отлагай връщането към Аллах" };
  }
  return undefined;
}

// ============================================================================
// MAIN PUBLIC ENTRY POINT
// ============================================================================

export function buildSabr2DStoryPlan(params: BuildSabr2DStoryPlanParams): Sabr2DStoryPlan {
  const safeDuration = Math.max(4, Number(params.totalDurationSec) || 30);
  const scriptText = String(params.scriptText || "").trim();
  const titleText = params.titleText?.trim();
  const seed = hashString32(`${params.seedHint || ""}|${titleText || ""}|${scriptText.slice(0, 140)}`);

  const globalSymbolicOnly =
    params.symbolicOnlyOverride === true || params.characterMode === "none";

  // 1. Detect cohesive dominant theme & primary hero + contrast worlds
  const theme = detectDominantTheme(scriptText, titleText, seed);

  // 2. Chunk spoken script into rhythmic 2.0s–3.8s beats (min 4, max 24)
  const normalizedTimings = normalizeWordTimings(params.wordTimings);
  const rawSlices =
    normalizedTimings.length >= 4
      ? buildBeatsFromWordTimings(normalizedTimings, safeDuration, params.quranArabic)
      : buildBeatsFromScriptText(scriptText, safeDuration);

  const totalBeats = rawSlices.length;
  const headerArabic =
    params.quranArabic && params.quranArabic.trim().length > 0 && params.quranArabic.trim().length <= 48
      ? params.quranArabic.trim()
      : theme.headerArabic;

  // 3. Assign cohesive multi-act world sequence with STRICT ANTI-REPEAT VARIETY:
  //    - NEVER more than 2 consecutive beats on the exact same `worldId`
  //    - NEVER more than 35% of total beats (and NEVER more than 3 beats) on the exact same `worldId`
  //    - Cleanly rotates across semantically fitting distinct worlds from all 8 Sabr 2D worlds
  const beatWorlds: Sabr2DWorldId[] = [];
  const beatSymbolicFlags: boolean[] = [];
  const maxPerWorld = Math.min(3, Math.max(1, Math.floor(totalBeats * 0.35)));
  const worldCounts = new Map<Sabr2DWorldId, number>();

  // Keep theme's top 2 core worlds prioritized while deterministically rotating secondary worlds across all 8
  const seededThemeRotation: Sabr2DWorldId[] = (() => {
    const head = theme.worldRotation.slice(0, 2);
    const tail = theme.worldRotation.slice(2);
    const shift = tail.length > 0 ? seed % tail.length : 0;
    const rotatedTail = [...tail.slice(shift), ...tail.slice(0, shift)];
    const unique: Sabr2DWorldId[] = [];
    for (const w of [...head, ...rotatedTail, ...ALL_8_SABR_2D_WORLDS]) {
      if (!unique.includes(w)) unique.push(w);
    }
    return unique;
  })();

  const isWorldEligible = (w: Sabr2DWorldId, idx: number, relaxedCap = false): boolean => {
    const count = worldCounts.get(w) ?? 0;
    const cap = relaxedCap
      ? Math.max(maxPerWorld, Math.ceil(totalBeats / ALL_8_SABR_2D_WORLDS.length))
      : maxPerWorld;
    if (count >= cap) return false;
    if (idx >= 2 && beatWorlds[idx - 1] === w && beatWorlds[idx - 2] === w) return false;
    return true;
  };

  const pickDistinctWorld = (
    idx: number,
    symbolicLocked: boolean,
    avoidPrev: boolean,
    preferredFirst?: Sabr2DWorldId[],
  ): Sabr2DWorldId => {
    const prev = idx > 0 ? beatWorlds[idx - 1] : undefined;
    const candidates: Sabr2DWorldId[] = [];
    const pushUnique = (list: readonly Sabr2DWorldId[]) => {
      for (const w of list) {
        if (!candidates.includes(w)) candidates.push(w);
      }
    };
    if (preferredFirst && preferredFirst.length > 0) pushUnique(preferredFirst);
    if (symbolicLocked) {
      const symShift = (seed + idx) % SYMBOLIC_SAFE_WORLDS.length;
      pushUnique([
        ...SYMBOLIC_SAFE_WORLDS.slice(symShift),
        ...SYMBOLIC_SAFE_WORLDS.slice(0, symShift),
      ]);
    }
    pushUnique(seededThemeRotation);
    pushUnique(ALL_8_SABR_2D_WORLDS);

    const selectLowestCount = (predicate: (w: Sabr2DWorldId) => boolean): Sabr2DWorldId | null => {
      let best: Sabr2DWorldId | null = null;
      let bestCount = Infinity;
      for (const w of candidates) {
        if (!predicate(w)) continue;
        const c = worldCounts.get(w) ?? 0;
        if (c < bestCount) {
          bestCount = c;
          best = w;
          if (c === 0) break;
        }
      }
      return best;
    };

    if (avoidPrev && prev) {
      const t1 = selectLowestCount((w) => w !== prev && isWorldEligible(w, idx, false));
      if (t1) return t1;
    }
    const t2 = selectLowestCount((w) => isWorldEligible(w, idx, false));
    if (t2) return t2;

    // Edge-case swap guard (e.g. if 7 worlds already hit cap on beat 23 of 24 and only prev world remains):
    // swap with an earlier compatible beat so BOTH <=2-consecutive AND <=maxPerWorld remain strictly satisfied!
    const underCap = candidates.find((w) => (worldCounts.get(w) ?? 0) < maxPerWorld);
    if (underCap && idx >= 3) {
      for (let k = idx - 3; k >= 0; k--) {
        const earlier = beatWorlds[k];
        if (earlier === underCap) continue;
        if (earlier === prev) continue;
        if (beatSymbolicFlags[k] && !SYMBOLIC_SAFE_WORLDS.includes(underCap) && SYMBOLIC_SAFE_WORLDS.includes(earlier)) {
          continue;
        }
        const createsTripleAtK =
          (k >= 2 && beatWorlds[k - 1] === underCap && beatWorlds[k - 2] === underCap) ||
          (k >= 1 && k + 1 < beatWorlds.length && beatWorlds[k - 1] === underCap && beatWorlds[k + 1] === underCap) ||
          (k + 2 < beatWorlds.length && beatWorlds[k + 1] === underCap && beatWorlds[k + 2] === underCap);
        if (!createsTripleAtK) {
          beatWorlds[k] = underCap;
          worldCounts.set(underCap, (worldCounts.get(underCap) ?? 0) + 1);
          worldCounts.set(earlier, Math.max(0, (worldCounts.get(earlier) ?? 1) - 1));
          return earlier;
        }
      }
    }

    const t3 = selectLowestCount((w) => w !== prev && isWorldEligible(w, idx, true));
    if (t3) return t3;
    return candidates.find((w) => w !== prev) || candidates[0];
  };

  for (let i = 0; i < totalBeats; i++) {
    const slice = rawSlices[i];
    const progressFrac = totalBeats > 1 ? i / (totalBeats - 1) : 0;
    const symbolicLocked =
      Boolean(slice.isQuranLeadIn) || isBeatSymbolicLocked(slice.text, titleText, globalSymbolicOnly);
    beatSymbolicFlags.push(symbolicLocked);

    const prevWorld = i > 0 ? beatWorlds[i - 1] : undefined;
    const prevPrevWorld = i >= 2 ? beatWorlds[i - 2] : undefined;
    const isConsecutivePair = prevWorld !== undefined && prevWorld === prevPrevWorld;
    const semantic = detectStrongSemanticWorld(slice.text);

    let preferredWorld: Sabr2DWorldId | null = null;
    if (slice.isQuranLeadIn) {
      preferredWorld = "sabr_void_stage";
    } else if (i === 0) {
      preferredWorld = theme.openingWorld;
    } else if (i === totalBeats - 1) {
      preferredWorld = theme.closingWorld;
    } else if (semantic && isWorldEligible(semantic, i) && !(semantic === prevWorld && isConsecutivePair)) {
      preferredWorld = semantic;
    } else if (
      progressFrac >= 0.68 &&
      progressFrac <= 0.86 &&
      isWorldEligible(theme.contrastWorld, i) &&
      theme.contrastWorld !== prevWorld
    ) {
      preferredWorld = theme.contrastWorld;
    } else if (i === 1 && isWorldEligible(theme.heroWorld, i)) {
      preferredWorld = theme.heroWorld;
    } else if (
      !isConsecutivePair &&
      prevWorld &&
      prevWorld !== "sabr_void_stage" &&
      isWorldEligible(prevWorld, i) &&
      (worldCounts.get(prevWorld) ?? 0) < Math.min(2, maxPerWorld)
    ) {
      // Allow a cohesive 2-beat shot on a scenic world's first appearance (with distinct action & camera move!)
      preferredWorld = prevWorld;
    }

    // Strict Salafi Symbolic World preference: prioritize atmospheric symbolic worlds first
    if (symbolicLocked && preferredWorld && !SYMBOLIC_SAFE_WORLDS.includes(preferredWorld)) {
      const low = slice.text.toLowerCase();
      if (/(везна|мизан|съден|дунйа|ахира|избор|кръстопът)/iu.test(low)) {
        preferredWorld = "sabr_scales_crossroads";
      } else if (/(намаз|джами|езан|молитв|фаджр|суджуд)/iu.test(low)) {
        preferredWorld = "sabr_mosque_courtyard";
      } else if (/(фенер|пустин|светлин|път|нощ|коран)/iu.test(low)) {
        preferredWorld = "sabr_desert_lantern";
      } else {
        preferredWorld = "sabr_void_stage";
      }
    }

    const chosenWorld: Sabr2DWorldId =
      preferredWorld && isWorldEligible(preferredWorld, i)
        ? preferredWorld
        : pickDistinctWorld(
            i,
            symbolicLocked,
            true,
            i === totalBeats - 1
              ? [theme.closingWorld, "sabr_void_stage", "sabr_mosque_courtyard", "sabr_desert_lantern"]
              : semantic
                ? [semantic]
                : undefined,
          );

    beatWorlds.push(chosenWorld);
    worldCounts.set(chosenWorld, (worldCounts.get(chosenWorld) ?? 0) + 1);
  }

  // 4. Build final frame-accurate Sabr2DBeatPlan array
  const beats: Sabr2DBeatPlan[] = [];
  let prevAction: Sabr2DActionId | "symbolic_only" | undefined;
  let prevCameraMove: Sabr2DCameraMove | undefined;
  let usedCounterCount = 0;
  let usedCardCount = 0;

  for (let i = 0; i < totalBeats; i++) {
    const slice = rawSlices[i];
    const worldId = beatWorlds[i];
    const prevWorld = i > 0 ? beatWorlds[i - 1] : null;
    const symbolicLocked = beatSymbolicFlags[i];

    const renderStyle: Sabr2DRenderStyle =
      worldId === "sabr_void_stage" ? "void_glow" : "cel_outlined";

    let action: Sabr2DActionId | "symbolic_only";
    let prop: Sabr2DPropId;
    if (symbolicLocked) {
      action = "symbolic_only";
      prop = "none";
    } else {
      const picked = pickActionAndProp(slice.text, worldId, i, prevAction, seed);
      action = picked.action;
      prop = picked.prop;
    }
    prevAction = action;

    const kufiColor: Sabr2DKufiColor =
      symbolicLocked || renderStyle === "void_glow" ? "none" : theme.kufiColor;

    const kineticEmphasis = detectKineticEmphasis(slice.text, renderStyle, i, slice.isQuranLeadIn);
    const emphasisTiltDeg = kineticEmphasis ? -2.2 : undefined;

    const counterHud = pickCounterHud(slice.text, worldId, usedCounterCount);
    if (counterHud) usedCounterCount++;

    const notificationCard = pickNotificationCard(slice.text, worldId, usedCardCount, kineticEmphasis);
    if (notificationCard) usedCardCount++;

    const weather = pickWeatherForBeat(worldId, slice.text);
    const cameraMove = pickCameraMove(
      worldId,
      slice.text,
      i,
      totalBeats,
      kineticEmphasis,
      Boolean(counterHud),
      prevCameraMove,
      seed,
    );
    prevCameraMove = cameraMove;

    let transition: Sabr2DTransition = "cut";
    if (i > 0 && prevWorld && prevWorld !== worldId) {
      if (worldId === "sabr_void_stage" || prevWorld === "sabr_void_stage") {
        transition = "dip_black";
      } else if (kineticEmphasis || cameraMove === "dramatic_whip_pan") {
        transition = "whip_slide";
      } else {
        transition = "dissolve";
      }
    }

    const departureBoard =
      worldId === "sabr_departure_hall" ? pickDepartureBoardBg(slice.text, theme.id) : undefined;

    const arabicFloat = pickArabicFloat(
      slice.text,
      worldId,
      theme,
      i,
      slice.isQuranLeadIn,
      params.quranArabic,
    );

    const beat: Sabr2DBeatPlan = {
      beatIndex: i,
      startSec: slice.startSec,
      endSec: slice.endSec,
      spokenText: slice.text,
      worldId,
      renderStyle,
      action,
      prop,
      kufiColor,
      cameraMove,
      transition,
      weather,
      ...(departureBoard ? { boardHeader: departureBoard.boardHeader, boardStatus: departureBoard.boardStatus } : {}),
      ...(arabicFloat ? { arabicFloat } : {}),
      ...(counterHud ? { counterHud } : {}),
      ...(notificationCard ? { notificationCard } : {}),
      ...(kineticEmphasis ? { kineticEmphasis: true, emphasisTiltDeg } : {}),
    };

    beats.push(beat);
  }

  return {
    version: "sabr_2d_v1",
    totalDurationSec: Number(safeDuration.toFixed(3)),
    primaryTheme: theme.primaryThemeLabel,
    headerArabic,
    beats,
  };
}
