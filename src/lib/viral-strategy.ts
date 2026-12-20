/**
 * Salafi Dawah & Pro Short-Form Marketing Strategy Engine (TikTok / Reels / Shorts 2026)
 *
 * Combines 100% orthodox Salafi methodology (Quran & Sahih Sunnah upon the understanding
 * of as-Salaf as-Salih — Ibn Baz, Ibn Uthaymeen, Al-Albani, As-Sa'di, Ibn al-Qayyim)
 * with data-driven short-form retention engineering:
 *   1. 6 Halal Scroll-Stop Hook Archetypes (0% clickbait lies, 100% Muhasabah & Truth-Gap)
 *   2. Time- & Day-Aware Bulgarian Audience Matching (incl. Authentic Friday Jumu'ah Sunnahs)
 *   3. Retention Curve & Pacing Diagnostics (38–58s sweet spot for 100%+ Watch Time & Rewatch Loop)
 *   4. Pinned First Comment Engine (Comment-section dwell multiplier while video loops in background)
 */

import { getBulgarianTime } from "./bulgarian-time";
import {
  NUR_PAZAR_STATIC_PRICING,
  eurToBulgarianWords,
  formatEurShort,
  type NurPazarPricingSnapshot,
} from "./nur-pazar-pricing";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";
import verifiedSharhData from "./data/verified-hadith-sharh.json";
import verifiedQuranVerses from "./data/verified-quran-verses.json";
import { selectUniqueDawahScriptGenome } from "./dawah-script-genome";

export type SalafiViralArchetypeId =
  | "heart_diagnosis"
  | "anti_shirk_rescue"
  | "divine_paradox"
  | "sunnah_treasure"
  | "night_crisis_refuge"
  | "akhirah_awakening";

export interface SalafiViralArchetype {
  id: SalafiViralArchetypeId;
  nameBg: string;
  badgeBg: string;
  targetAlgorithmMetric: "Watch Time & Completion" | "Shares & Comments" | "Saves (Bookmarks)" | "DM Sends" | "Rewatch Loop";
  psychologicalMechanismBg: string;
  hookFormulaBg: string;
  titleFormulaBg: string;
  sampleHooksBg: string[];
  pattern: RegExp;
}

export const SALAFI_VIRAL_ARCHETYPES: readonly SalafiViralArchetype[] = [
  {
    id: "heart_diagnosis",
    nameBg: "Диагностика на сърцето (Мухасаба)",
    badgeBg: "💎 Мухасаба & Задържане",
    targetAlgorithmMetric: "Watch Time & Completion",
    psychologicalMechanismBg:
      "Назовава точен вътрешен духовен симптом (тежест в гърдите, разсеяност в намаза, духовна умора) според методологията на Ибн ал-Кайим и задържа зрителя до лека от Корана.",
    hookFormulaBg:
      "Усещате ли [скрития духовен симптом], дори когато външно всичко в живота Ви изглежда наред?",
    titleFormulaBg: "Защо сърцето Ви губи покой дори когато имате всичко",
    sampleHooksBg: [
      "Защо усещате необяснима тежест в гърдите си, дори когато външно нищо не Ви липсва?",
      "Знаете ли кой е първият тих признак, че сърцето Ви се отдалечава от споменаването на Аллах Всевишният?",
      "Случва ли Ви се да застанете за намаз, но мислите Ви да останат приковани към земните грижи?",
    ],
    pattern: /сърц|покой|сакина|умора|празнот|хушу|разсеян|тежест\s+в\s+гърдите/i,
  },
  {
    id: "anti_shirk_rescue",
    nameBg: "Чист Таухид & Разбиване на заблуди",
    badgeBg: "🛡️ Анти-Ширк & Споделяния",
    targetAlgorithmMetric: "Shares & Comments",
    psychologicalMechanismBg:
      "Изобличава с мъдрост и автентичен далил масови суеверия (носене на амулети, червени конци, суеверия за късмет и уроки), предизвиквайки масово препращане за предпазване на близките.",
    hookFormulaBg:
      "Мнозина правят това за защита всеки ден, без да осъзнават колко опасно е то за техния Таухид.",
    titleFormulaBg: "Опасната заблуда която руши чистотата на вярата",
    sampleHooksBg: [
      "Знаете ли защо амулетите и червените конци не пазят от нищо, а отнемат закрилата на Единствения Творец?",
      "Произнасяте ли несъзнателно думи за късмет и съдба, които противоречат на чистия Таухид?",
      "Как да защитите дома и семейството си от завист и уроки единствено по пречистената Сунна?",
    ],
    pattern: /ширк|таухид|амулет|синьо\s*око|назар|конец|конци|уроки|завист|късмет|суевери|бид|нововъведени|рукя/i,
  },
  {
    id: "divine_paradox",
    nameBg: "Божествената мъдрост в изпитанието",
    badgeBg: "⏳ Скрита Милост & Rewatch",
    targetAlgorithmMetric: "Rewatch Loop",
    psychologicalMechanismBg:
      "Преобръща човешката представа за забавената дуа или тежкото изпитание чрез Корана и Сахих Сунната, носейки дълбоко облекчение.",
    hookFormulaBg:
      "Ами ако забавеният отговор на Вашата дуа всъщност е най-голямата защита от Единствения Творец?",
    titleFormulaBg: "Скритата причина Аллах да забавя отговора на дуата Ви",
    sampleHooksBg: [
      "Замисляли ли сте се защо Аллах Всевишният понякога затваря вратата, за която най-силно се молите?",
      "Знаете ли, че самото изпитание често е доказателство, че Единственият Творец желае вечно добро за Вас?",
      "Когато мислите, че сте изгубили нещо ценно, чуйте какво Ви обещава Господарят на световете.",
    ],
    pattern: /изпитани|сабр|търпени|забав|трудност|болка|кадар|предопределени|загуб/i,
  },
  {
    id: "sunnah_treasure",
    nameBg: "Съкровище от Сахих Сунната (Save Magnet)",
    badgeBg: "📌 Високи Запазвания (Saves)",
    targetAlgorithmMetric: "Saves (Bookmarks)",
    psychologicalMechanismBg:
      "Дава точна, кратка и проверена праведна практика от Сахих ал-Бухари или Муслим с огромна награда, която зрителят веднага запазва (Save), за да я научи наизуст.",
    hookFormulaBg:
      "Тези кратки слова отнемат само 10 секунди, но носят награда, която надхвърля целия земен свят.",
    titleFormulaBg: "Кратката дуа от Сунната която носи огромна награда",
    sampleHooksBg: [
      "Знаете ли кои 2 кратки фрази са леки за езика, но тежат неизмеримо на Везните в Съдния ден?",
      "Казвате ли този единствен аят след всеки задължителен намаз, след който само смъртта дели вярващия от Дженнета?",
      "Научете господарката на молбите за прошка, която Пратеникът на Аллах ﷺ ни завеща за всяка сутрин и вечер.",
    ],
    pattern: /зикр|наград|съкровищ|думи|сутрин|вечер|след\s+намаз|курси|истигфар|прошк|салават|кахф/i,
  },
  {
    id: "night_crisis_refuge",
    nameBg: "Убежище в труден час & Ризк",
    badgeBg: "🤍 Пращане на Близък (DM)",
    targetAlgorithmMetric: "DM Sends",
    psychologicalMechanismBg:
      "Говори директно на човек в момент на безсъние, дълг, самота или страх за утрешния ден — отключва мигновено изпращане (Share to DM) на близък в нужда.",
    hookFormulaBg:
      "Ако тази вечер заспивате със свито сърце и страх за утрешния ден, това Божествено обещание е за Вас.",
    titleFormulaBg: "Обещаният изход когато всички врати изглеждат затворени",
    sampleHooksBg: [
      "Тревожите ли се за Вашето препитание утре, забравяйки Кой го е гарантирал още преди да се родите?",
      "Когато всички хора Ви изоставят в труден час, спомнете си Кой слиза до най-близкото небе всяка нощ.",
      "Ако не виждате никакъв човешки изход от Вашата ситуация днес, чуйте обещанието за богобоязливите.",
    ],
    pattern: /нощ|тревог|страх|ризк|препитани|дълг|самота|тауаккул|упован|изход/i,
  },
  {
    id: "akhirah_awakening",
    nameBg: "Събуждане за Вечността (Ахирет)",
    badgeBg: "📜 Дълбок Размисъл",
    targetAlgorithmMetric: "Watch Time & Completion",
    psychologicalMechanismBg:
      "Спира забързаното ежедневие на Дуня със отрезвяваща истина за времето, срещата с Твореца и делата, които остават след човека (Садака Джария).",
    hookFormulaBg:
      "Когато настъпи последният ни час на тази земя, само 3 неща няма да ни изоставят.",
    titleFormulaBg: "Единствените 3 дела които остават след последния ни дъх",
    sampleHooksBg: [
      "Колко от нещата, за които губите съня си днес, ще имат значение в деня на срещата с Единствения Творец?",
      "Знаете ли за какво единствено ще моли човекът в края на земния си път — само за още малко време?",
      "Как Вашите добри дела могат да продължат да Ви носят награда дори дълго след този земен живот?",
    ],
    pattern: /смърт|ахирет|дуня|време|съдния\s*ден|дженнет|джехеннем|садака|край|вечн/i,
  },
] as const;

export interface TimeAwareSalafiStrategy {
  bulgarianTimeHm: string;
  weekdayBg: string;
  isFridayWindow: boolean;
  slotNameBg: string;
  recommendedTopicBg: string;
  recommendedArchetypeId: SalafiViralArchetypeId;
  marketingRationaleBg: string;
  goldenSlotsToday: string[];
}

const WEEKDAYS_EN_TO_BG: Record<string, string> = {
  Monday: "Понеделник",
  Tuesday: "Вторник",
  Wednesday: "Сряда",
  Thursday: "Четвъртък",
  Friday: "Петък (Ал-Джуму'а)",
  Saturday: "Събота",
  Sunday: "Неделя",
};

/**
 * Determines the optimal Salafi topic & viral hook angle for the exact current moment in Bulgaria (Europe/Sofia).
 */
export function getSalafiTimeAwareStrategy(referenceDate: Date = new Date()): TimeAwareSalafiStrategy {
  const bg = getBulgarianTime(referenceDate);
  let weekdayEn = "Monday";
  try {
    weekdayEn = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Sofia",
      weekday: "long",
    }).format(referenceDate);
  } catch {
    // Fallback
  }

  const weekdayBg = WEEKDAYS_EN_TO_BG[weekdayEn] || weekdayEn;
  const h = bg.hourNum;

  // Authentic Islamic Friday window starts Thursday evening (after ~18:00) through Friday (~18:00)
  const isFridayWindow =
    (weekdayEn === "Thursday" && h >= 18) || (weekdayEn === "Friday" && h < 18);

  const goldenSlotsToday = ["12:13", "17:43", "20:13"];

  if (isFridayWindow) {
    const fridayTopics = [
      "Автентичната Сунна в петък: Часът в деня Ал-Джуму'а, в който всяка чиста дуа към Аллах се приема (Сахих ал-Бухари #935)",
      "Светлината на Сура Ал-Кахф и изобилният салават за Пратеника на Аллах ﷺ в благословения петъчен ден",
      "Величието на петъчния ден и ранното отправяне за Джума намаз със смирение и чисто намерение",
    ];
    const picked = fridayTopics[(bg.minNum + h) % fridayTopics.length];
    return {
      bulgarianTimeHm: bg.timeHm,
      weekdayBg,
      isFridayWindow: true,
      slotNameBg: "🕌 Благословен Петъчен Прозорец (Ал-Джуму'а Сунна)",
      recommendedTopicBg: picked,
      recommendedArchetypeId: "sunnah_treasure",
      marketingRationaleBg:
        "В четвъртък вечер и петък органичното споделяне (Story & DM Shares) сред мюсюлманите нараства 3 до 5 пъти за автентични петъчни сунни (без бид'а картички).",
      goldenSlotsToday: ["08:15", "11:45", "16:15"],
    };
  }

  if (h >= 5 && h < 11) {
    return {
      bulgarianTimeHm: bg.timeHm,
      weekdayBg,
      isFridayWindow: false,
      slotNameBg: "✨ Сутрешен Прозорец (Берекет, Ризк & Тауаккул)",
      recommendedTopicBg:
        "Гарантираното препитание (Ризк) от Единствения Творец и сутрешното упование (Тауаккул) преди началото на деня",
      recommendedArchetypeId: "night_crisis_refuge",
      marketingRationaleBg:
        "Сутрин (07:30–10:30 ч.) зрителите търсят духовна опора, спокойствие за работния ден и сутрешен зикр — висок процент на доглеждане до край.",
      goldenSlotsToday,
    };
  }

  if (h >= 11 && h < 17) {
    return {
      bulgarianTimeHm: bg.timeHm,
      weekdayBg,
      isFridayWindow: false,
      slotNameBg: "🌿 Обеден Прозорец (Чист Таухид, Сабр & Анти-Ширк)",
      recommendedTopicBg:
        "Предпазване от скрити суеверия, опазване на езика и търпение (Сабр) сред изпитанията на деня",
      recommendedArchetypeId: "anti_shirk_rescue",
      marketingRationaleBg:
        "През обедната почивка (13:00–15:00 ч.) образователните теми за чист Таухид и разбиване на суеверия генерират най-много запазвания и коментари.",
      goldenSlotsToday,
    };
  }

  return {
    bulgarianTimeHm: bg.timeHm,
    weekdayBg,
    isFridayWindow: false,
    slotNameBg: "🤍 Вечерен Пик (Сакина, Тауба & Последната Третина на Нощта)",
    recommendedTopicBg:
      "Изцеление на тревожното сърце преди сън, искрено покаяние (Тауба) и тайната дуа в последната третина на нощта",
    recommendedArchetypeId: "heart_diagnosis",
    marketingRationaleBg:
      "Вечерният слот (19:30–22:30 ч.) е абсолютният пик на задържане в TikTok/Reels — хората са сами с мислите си и препращат успокояващи напомняния на близки.",
    goldenSlotsToday,
  };
}

/**
 * Selects the best Salafi Viral Hook Archetype for a topic (scoring keyword density with deterministic seed fallback).
 */
export function selectViralArchetypeForTopic(
  topic?: string,
  seed: number = 0,
): SalafiViralArchetype {
  const clean = (topic || "").trim();
  if (clean) {
    let bestArch: SalafiViralArchetype | null = null;
    let bestHits = 0;
    for (const arch of SALAFI_VIRAL_ARCHETYPES) {
      const globalRegex = new RegExp(arch.pattern.source, "gi");
      const matches = clean.match(globalRegex);
      const hitCount = matches ? matches.length : 0;
      if (hitCount > bestHits) {
        bestHits = hitCount;
        bestArch = arch;
      }
    }
    if (bestArch) {
      return bestArch;
    }
  }
  const idx = Math.abs(seed) % SALAFI_VIRAL_ARCHETYPES.length;
  return SALAFI_VIRAL_ARCHETYPES[idx];
}

/**
 * Returns true ONLY during the Friday or Sunday evening Deep Tafsir window (>= 18:00 Europe/Sofia).
 * All other slots (80%) run in high-completion Viral Retention mode (28–42 seconds, 70–105 words).
 */
export function isDeepTafsirSlot(referenceDate: Date = new Date()): boolean {
  const bg = getBulgarianTime(referenceDate);
  let weekdayEn = "Monday";
  try {
    weekdayEn = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Sofia",
      weekday: "long",
    }).format(referenceDate);
  } catch {
    // fallback
  }
  return (weekdayEn === "Friday" || weekdayEn === "Sunday") && bg.hourNum >= 18;
}

/**
 * Maps any title or scripture reference to a crisp, short Bulgarian series badge (max ~28 chars)
 * for Frame-0 opening strip & Follow-Loop conversion.
 */
export function buildSeriesBadgeForTitle(rawTitle: string): string {
  const t = String(rawTitle || "").trim();
  const nawawiMatch = t.match(/(?:навауи|науауи|nawawi)[^#\d]*#?\s*(\d{1,2})/i);
  if (nawawiMatch) {
    return `СЕРИЯ • 40-ТЕ ХАДИСА #${nawawiMatch[1]}`;
  }
  if (/40\s*хадиса|навауи|науауи/i.test(t)) {
    return "СЕРИЯ • 40-ТЕ ХАДИСА";
  }
  if (/бухари|муслим|тирмизи|хадис|сунн|абу\s*дауд|насаи|ибн\s*маджа/i.test(t)) {
    return "СЪКРОВИЩА ОТ СУННАТА";
  }
  if (/таухид|ширк|уроки|завист|рукя|амулет/i.test(t)) {
    return "ЧИСТ ТАУХИД • ЗАЩИТА";
  }
  if (/ризк|препитани|тауаккул|упован|дълг|берекет/i.test(t)) {
    return "КЛЮЧОВЕ ЗА РИЗК И ПОКОЙ";
  }
  if (/покой|сърц|тревог|сакина|сабр|изпитани|търпени|покая|прошк/i.test(t)) {
    return "ЛЕКАРСТВА ЗА СЪРЦЕТО";
  }
  if (/коран|сура|аят/i.test(t)) {
    return "КОРАН НА БЪЛГАРСКИ";
  }
  return "ИСЛЯМСКА МЪДРОСТ • СУННА";
}

/**
 * Builds the Pro Marketing + Orthodox Salafi prompt injection block for AI script generation.
 */
export function buildProMarketingPromptBlock(
  topic?: string,
  seed: number = 0,
  referenceDate: Date = new Date(),
  genomeLedger?: import("./creative-genome-ledger").CreativeGenomeLedgerState,
): string {
  const archetype = selectViralArchetypeForTopic(topic, seed);
  const timeStrategy = getSalafiTimeAwareStrategy(referenceDate);
  const deepSlot = isDeepTafsirSlot(referenceDate);
  const durationRule = deepSlot
    ? "ДЪЛБОК ПЕТЪЧЕН/НЕДЕЛЕН ТЕФСИР СЛОТ (55–68 СЕКУНДИ / 125–155 ДУМИ ОБЩО; explanation: 48–65 думи; actionStep: 14–22 думи)"
    : "ВИРУСЕН ВИСОК COMPLETION СЛОТ (28–42 СЕКУНДИ / 70–105 ДУМИ ОБЩО; explanation: 25–40 думи; actionStep: 10–18 думи)";
  const genome = selectUniqueDawahScriptGenome(
    genomeLedger,
    `${topic || archetype.id}:${seed}:${referenceDate.toISOString().slice(0, 10)}`,
  );

  return `
=== PRO MARKETING STRATEGIST & SALAFI DAWAH ENGINE (АЛГОРИТЪМ ЗА МАКСИМАЛНИ ГЛЕДАНИЯ 2026) ===
Избран Вирален Архетип за темата: "${archetype.nameBg}" (Цел: ${archetype.targetAlgorithmMetric})
Текущ часови контекст в България: ${timeStrategy.slotNameBg}
Целева аудитория на профила: 75% България (София, Варна, Родопи), 65% жени, възраст 25–44 г. — търсят покой на сърцето, защита на дома по Сунната, препитание (ризк), търпение в изпитания и чиста връзка с Аллах.

${genome.promptBlockBg}

ПРИЛОЖИ БЕЗКОМПРОМИСНО СЛЕДНИТЕ 6 ПРАВИЛА ЗА ВИСОКИ ГЛЕДАНИЯ, ЛАЙКОВЕ И ПОСЛЕДОВАТЕЛИ (100% САЛАФИ ХАЛАЛ, 0% ЛЪЖЛИВ КЛИКБЕЙТ):
1. ЗАГЛАВИЕ-МАГНИТ ЗА ГОРНИЯ БАНЕР И КОРИЦАТА (CTR МАКСИМИЗАЦИЯ):
   - Текстът след "[Референция]" в полето "title" се изписва с ГОЛЕМИ БУКВИ на кадър 0.0s и върху корицата!
   - СТРИКТНО ЗАБРАНЕНИ са скучни учебникарски етикети от 1-2 абстрактни думи ("Благодарността", "Търпението", "Вярата")!
   - Формулирай истинно, спиращо скрола заглавие от 4 до 7 думи (напр. "[Коран 13:28] Защо сърцето Ви не намира покой", "[Сахих ал-Бухари #5645] Скритият знак в тежкото изпитание").

2. 0–2 СЕКУНДИ PATTERN-INTERRUPT КУКА (СТРИКТНА ЗАБРАНА НА КЛИШЕТА):
   - КАТЕГОРИЧНО ЗАБРАНЕНО е да започваш с бавни шаблонни клишета като „Знаете ли...“, „Замисляли ли сте се...“, „Изпитвате ли...“ или „Случва ли Ви се...“!
   - "hookQuestion": Започни ДИРЕКТНО в 0.0-та секунда с 5–10 пронизващи думи, които спират пръста веднага, следвайки Hook ДНК формулата "${genome.hookFormula.labelBg}". Механизъм: ${archetype.psychologicalMechanismBg}
   - "hookContext": Само 1 светкавично изречение-мост (6–12 думи), за да прозвучи свещеният Далил още преди 5-тата секунда!

3. СТРОГ ВРЕМЕВИ БЮДЖЕТ ЗА 35–55% ПЪЛНО ДОГЛЕЖДАНЕ (COMPLETION RATE):
   - ${durationRule}
   - НИТО ЕДНА излишна дума или повторение! Всеки ред носи нова духовна стойност, за да не напускат зрителите след 10-тата секунда.

4. СЕРИЕН FOLLOW-LOOP И 10-СЕКУНДНО ДЕЙСТВИЕ ВМЕСТО БАНАЛНА РЕКЛАМА:
   - В "actionStep" дай 1 незабавен зикр или дуа по Сунната, които зрителят произнася още докато гледа, плюс 1 кратко, достолепно изречение за серията (напр. „Последвайте за следващата част и споделете за садака джария.“).

5. БЕЗШЕВЕН ЛУУП МОСТ ЗА НАД 110% ДОГЛЕЖДАНЕ (SEAMLESS REWATCH LOOP):
   - Никога не завършвай с „Довиждане“, „Това беше всичко“ или „Край“!
   - Изгради финала на "actionStep" така, че ритъмът естествено да прелее обратно към първите думи на "hookQuestion".

6. 100% САЛАФИТСКА ЧИСТОТА & СИНЯТА ТЪРСАЧКА НА TIKTOK (SEARCH SEO):
   - Вплети естествено реални български търсения („Коран на български“, „покой на сърцето“, „дуа за спокойствие“, „защита от завист“).
   - Абсолютна забрана за лъжливи обещания, измислени хадиси или суфийски истории без иснад.
==============================================================================================`;
}

export interface ViralRetentionScoreResult {
  totalScore: number; // 0 - 100
  hookScore: number; // 0 - 25
  pacingScore: number; // 0 - 25
  dalilAuthorityScore: number; // 0 - 25
  saveShareLoopScore: number; // 0 - 25
  estimatedDurationSec: number;
  wordCount: number;
  sweetSpotStatus: "optimal_38_58s" | "short_punchy" | "slightly_long";
  archetype: SalafiViralArchetype;
  strengths: string[];
  optimizations: string[];
}

/**
 * Evaluates a generated script against TikTok/Reels 2026 retention & Salafi Dawah benchmarks.
 */
export function evaluateViralRetentionScore(params: {
  title?: string;
  hookQuestion?: string;
  hookContext?: string;
  dalilText?: string;
  explanation?: string;
  actionStep?: string;
}): ViralRetentionScoreResult {
  const title = (params.title || "").trim();
  const hookQ = (params.hookQuestion || "").trim();
  const hookC = (params.hookContext || "").trim();
  const dalil = (params.dalilText || "").trim();
  const expl = (params.explanation || "").trim();
  const action = (params.actionStep || "").trim();

  const fullText = [hookQ, hookC, dalil, expl, action].filter(Boolean).join(" ");
  const words = fullText.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const archetype = selectViralArchetypeForTopic(`${title} ${hookQ} ${expl}`);

  if (wordCount === 0) {
    return {
      totalScore: 0,
      hookScore: 0,
      pacingScore: 0,
      dalilAuthorityScore: 0,
      saveShareLoopScore: 0,
      estimatedDurationSec: 0,
      wordCount: 0,
      sweetSpotStatus: "short_punchy",
      archetype,
      strengths: [],
      optimizations: [
        "Добавете 0–2s кука (Hook), автентичен Далил (Коран или Сахих хадис), обяснение и практическа стъпка.",
      ],
    };
  }

  const estimatedDurationSec = Math.max(1, Math.round(wordCount * 0.42));
  const strengths: string[] = [];
  const optimizations: string[] = [];

  // 1. Hook Score (0-25): Pattern-interrupt non-cliché hook + ultra-fast arrival (<= 22 words before Dalil)
  let hookScore = hookQ ? 18 : 6;
  const preDalilWords = `${hookQ} ${hookC}`.split(/\s+/).filter(Boolean).length;
  const isClicheOpener = /^(?:знаете\s+ли|замисляли\s+ли\s+сте\s+се|изпитвате\s+ли|случва\s+ли\s+ви\s+се)/i.test(hookQ);
  if (!hookQ) {
    optimizations.push("Липсва въвеждаща 0–2s кука (Hook) — добавете кратък 5–10 думен въпрос или контраст.");
  } else if (isClicheOpener) {
    hookScore -= 3;
    optimizations.push("Избягвайте шаблонното начало „Знаете ли / Замисляли ли сте се“ — започнете с директна 5–10 думна кука");
  } else if (hookQ.split(/\s+/).filter(Boolean).length <= 12) {
    hookScore += 4;
    strengths.push("Ударна 0–2s Pattern-Interrupt кука без клишета за >72% задържане");
  }
  if (preDalilWords >= 6 && preDalilWords <= 24) {
    hookScore += 3;
    strengths.push(`Светкавичен преход към Далила (~${Math.round(preDalilWords * 0.42)} сек. преди цитата)`);
  } else if (preDalilWords > 28) {
    optimizations.push("Скъсете контекста след куката, за да прозвучи Далилът преди 5-тата секунда");
  }
  hookScore = Math.max(10, Math.min(25, hookScore));

  // 2. Pacing Score (0-25): Optimal 28–46s Viral Completion sweet spot
  let pacingScore = 20;
  let sweetSpotStatus: "optimal_38_58s" | "short_punchy" | "slightly_long" = "optimal_38_58s";
  if (estimatedDurationSec >= 28 && estimatedDurationSec <= 46) {
    pacingScore = 25;
    sweetSpotStatus = "optimal_38_58s";
    strengths.push(`Златен вирусен прозорец (~${estimatedDurationSec} сек.) за 35–55% Completion Rate`);
  } else if (estimatedDurationSec < 28) {
    pacingScore = 23;
    sweetSpotStatus = "short_punchy";
    strengths.push(`Ударно кратко темпо (~${estimatedDurationSec} сек.) за висок Rewatch Loop`);
  } else if (estimatedDurationSec <= 60) {
    pacingScore = 20;
    sweetSpotStatus = "slightly_long";
    optimizations.push("По-стегнато обяснение (28–42 сек.) удвоява процента на пълно доглеждане");
  } else {
    pacingScore = 15;
    sweetSpotStatus = "slightly_long";
    optimizations.push("Видеото е над 60 сек. — съкратете до 28–42 сек., за да не падне Completion Rate под 10%");
  }

  // 3. Dalil Authority Score (0-25)
  let dalilAuthorityScore = 18;
  if (dalil.length >= 20) {
    dalilAuthorityScore += 4;
  }
  if (/\[[^\]]+\]|коран|сура|бухари|муслим|тирмизи|навауи/i.test(title)) {
    dalilAuthorityScore += 3;
    strengths.push("Точно верифицирана референция (Коран / Сахих Сунна) за 100% доверие");
  }
  dalilAuthorityScore = Math.min(25, dalilAuthorityScore);

  // 4. Save / Share / Micro-Action Loop Score (0-25)
  let saveShareLoopScore = 18;
  if (/субханаллах|алхамдулиллях|астагфируллах|дуа|истигфар|намаз|зикр|тауба|сърце/i.test(action)) {
    saveShareLoopScore += 4;
    strengths.push("Практическо духовно действие в края (задържа зрителя до последната секунда)");
  }
  if (/сподел|запаз|садака|добро/i.test(action)) {
    saveShareLoopScore += 3;
    strengths.push("Естествен призив за Садака Джария (алгоритмичен двигател за Shares & Saves)");
  }
  saveShareLoopScore = Math.min(25, saveShareLoopScore);

  const totalScore = hookScore + pacingScore + dalilAuthorityScore + saveShareLoopScore;

  return {
    totalScore,
    hookScore,
    pacingScore,
    dalilAuthorityScore,
    saveShareLoopScore,
    estimatedDurationSec,
    wordCount,
    sweetSpotStatus,
    archetype,
    strengths,
    optimizations,
  };
}

export type CanonicalHadithCollection = "bukhari" | "muslim" | "tirmidhi" | "nawawi40";

export type CanonicalScriptureCitation =
  | {
      type: "hadith";
      collection: CanonicalHadithCollection;
      collectionLabelBg: string;
      number: number;
      canonicalRefBg: string;
    }
  | {
      type: "quran";
      surah: number;
      ayah: number;
      ayahEnd?: number;
      canonicalRefBg: string;
    };

export function getCanonicalHadithCollectionLabelBg(collection: CanonicalHadithCollection): string {
  switch (collection) {
    case "bukhari":
      return "Сахих ал-Бухари";
    case "muslim":
      return "Сахих Муслим";
    case "tirmidhi":
      return "Джами ат-Тирмизи";
    case "nawawi40":
      return "40 Хадиса на ан-Навауи";
  }
}

/**
 * Browser-safe canonical parser for Hadith collection + number and Quran Surah:Ayah references.
 */
export function extractCanonicalScriptureCitation(input?: string): CanonicalScriptureCitation | null {
  const s = String(input || "").trim();
  if (!s) return null;

  // 1. Hadith matching (check Nawawi 40 separately so "40 Хадиса" doesn't collide with hadith number)
  if (/навауи|науауи|nawawi|40\s*хадиса/i.test(s)) {
    const cleaned = s.replace(/40\s*хадиса/gi, "NAWAWI_COLL");
    const m = cleaned.match(/(?:NAWAWI_COLL|навауи|науауи|nawawi)[^\d\n]{0,36}(?:#|№|номер|no\.?|хадис\s*(?:#|№|номер)?|:)?\s*(\d{1,3})/i);
    if (m) {
      const num = Number(m[1]);
      if (Number.isFinite(num) && num >= 1 && num <= 42) {
        const label = getCanonicalHadithCollectionLabelBg("nawawi40");
        return {
          type: "hadith",
          collection: "nawawi40",
          collectionLabelBg: label,
          number: num,
          canonicalRefBg: `${label} #${num}`,
        };
      }
    }
  }

  const hadithPatterns: Array<{ collection: CanonicalHadithCollection; re: RegExp }> = [
    {
      collection: "bukhari",
      re: /(?:сахих\s*(?:ал[- ])?)?(?:бухари|bukhari)[^\d\n]{0,32}(?:#|№|номер|no\.?|хадис\s*(?:#|№|номер)?|:|\s)\s*(\d{1,5})/i,
    },
    {
      collection: "muslim",
      re: /(?:сахих\s*)?(?:муслим|muslim)[^\d\n]{0,32}(?:#|№|номер|no\.?|хадис\s*(?:#|№|номер)?|:|\s)\s*(\d{1,5})/i,
    },
    {
      collection: "tirmidhi",
      re: /(?:джами\s*ат[- ]|сунан\s*ат[- ]|сахих\s*ат[- ]|ат[- ])?(?:тирмизи|tirmidhi)[^\d\n]{0,32}(?:#|№|номер|no\.?|хадис\s*(?:#|№|номер)?|:|\s)\s*(\d{1,5})/i,
    },
  ];

  for (const { collection, re } of hadithPatterns) {
    const m = s.match(re);
    if (m) {
      const num = Number(m[1]);
      if (Number.isFinite(num) && num >= 1 && num <= 9999) {
        const label = getCanonicalHadithCollectionLabelBg(collection);
        return {
          type: "hadith",
          collection,
          collectionLabelBg: label,
          number: num,
          canonicalRefBg: `${label} #${num}`,
        };
      }
    }
  }

  // 2. Quran Surah:Ayah matching
  const qMatch =
    s.match(/(?:Коран|Сура|Quran)[^\d:\n]{0,42}(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/i) ||
    s.match(/\[\s*(\d{1,3})\s*:\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s*\]/);
  if (qMatch) {
    const surah = Number(qMatch[1]);
    const ayah = Number(qMatch[2]);
    const ayahEnd = qMatch[3] ? Number(qMatch[3]) : undefined;
    if (surah >= 1 && surah <= 114 && ayah >= 1 && ayah <= 286) {
      return {
        type: "quran",
        surah,
        ayah,
        ayahEnd,
        canonicalRefBg: `Коран ${surah}:${ayah}${ayahEnd && ayahEnd > ayah ? `-${ayahEnd}` : ""}`,
      };
    }
  }

  return null;
}

function cleanVerbatimQuoteCandidate(raw?: string): string {
  if (!raw || typeof raw !== "string") return "";
  let clean = raw
    .replace(/<break[^>]*\/?>/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/^(?:свещен\s*далил|далил|хадис|аят)\s*:\s*/iu, "")
    .replace(/\s+(?:обяснение|разяснение|поука|действие|напътствие|дуа)\s*:\s*[\s\S]*$/iu, "")
    .trim();
  clean = clean.replace(/^["„“'«»]+|["„“'«»]+$/g, "").trim();
  if (
    clean.length < 18 ||
    clean.includes("...") ||
    clean.includes("…") ||
    /^(?:пратеникът\s+на\s+аллах\s*ﷺ?\s*ни\s+учи|аллах\s+всевишният\s+казва)\s*:?$/iu.test(clean)
  ) {
    return "";
  }
  const innerNormalized = clean.replace(/[„“"]/g, "'").replace(/\s+/g, " ").trim();
  return sanitizeTheologicalRespect(`„${innerNormalized}“`);
}

/**
 * Resolves the exact verbatim Bulgarian text of a cited Hadith or Quran Ayah from
 * either the explicit script Dalil or our verified local scripture databases.
 */
export function lookupVerbatimScriptureTextBg(
  citation: CanonicalScriptureCitation | null,
  explicitDalilText?: string,
): string {
  const fromExplicit = cleanVerbatimQuoteCandidate(explicitDalilText);
  if (fromExplicit) {
    return fromExplicit;
  }
  if (!citation) return "";

  if (citation.type === "hadith") {
    const list = Array.isArray((verifiedSharhData as any)?.hadiths)
      ? ((verifiedSharhData as any).hadiths as Array<{ collection?: string; number?: number; hadithTextBg?: string }>)
      : [];
    const match = list.find(
      (h) => String(h.collection || "").toLowerCase() === citation.collection && Number(h.number) === citation.number,
    );
    if (match?.hadithTextBg) {
      return cleanVerbatimQuoteCandidate(match.hadithTextBg);
    }
    return "";
  }

  const verses = Array.isArray(verifiedQuranVerses)
    ? (verifiedQuranVerses as Array<{ surah?: number; ayah?: number; ayahTextBg?: string }>)
    : [];
  const vMatch = verses.find(
    (v) => Number(v.surah) === citation.surah && Number(v.ayah) === citation.ayah,
  );
  if (vMatch?.ayahTextBg) {
    return cleanVerbatimQuoteCandidate(vMatch.ayahTextBg);
  }
  return "";
}

/**
 * Generates a ready-to-pin First Comment (Първи Закачен Коментар) for TikTok / Instagram Reels / YouTube Shorts.
 *
 * When a Hadith (or Quran Ayah) is specified, Line 1 ALWAYS cites that exact Hadith number / Ayah
 * together with its verbatim Prophetic/Quranic text in quotes (never substituting a different Hadith number
 * or an explanation/action in place of the Hadith wording).
 */
export function generatePinnedFirstComment(params: {
  title?: string;
  explanation?: string;
  actionStep?: string;
  dalilReference?: string;
  dalilText?: string;
}): string {
  const corpus = `${params.title || ""} ${params.dalilReference || ""} ${params.dalilText || ""} ${params.explanation || ""} ${params.actionStep || ""}`.toLowerCase();

  // Deterministic variation hash from title + reference so consecutive videos never repeat verbatim
  const seedStr = `${params.title || ""}|${params.dalilReference || ""}|${params.actionStep || ""}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = ((hash << 5) - hash + seedStr.charCodeAt(i)) | 0;
  }
  const pickPearl = <T>(arr: readonly T[]): T => arr[Math.abs(hash) % arr.length];
  const pickPrompt = <T>(arr: readonly T[]): T => arr[Math.abs((hash >> 3) + seedStr.length) % arr.length];

  type PinnedEntry = { test: RegExp; pearls: readonly string[]; prompts: readonly string[] };
  const THEMATIC_ENTRIES: readonly PinnedEntry[] = [
    {
      test: /ширк|амулет|синьо\s*око|назар|уроки|завист|рукя|суевери|маги/i,
      pearls: [
        "📌 Свещеният Коран 39:38: „А ако ги попиташ: Кой сътвори небесата и земята?, непременно ще рекат: Аллах! Кажи: Виждате ли онези, които зовете освен Аллах — ако Аллах пожелае да ми навреди, могат ли те да отстранят вредата Му?“",
        "📌 Правило на Таухида (Тефсир ас-Са'ди): Никой не може да принесе полза или да отблъсне вреда освен Единствения Творец — чистата вяра и Аят ал-Курси (2:255) са истинският щит.",
      ],
      prompts: [
        "💬 Напишете „Хасбияллаху уа ни'мал уакил“ и изпратете това напомняне на близък 🤍",
        "💬 Съхранете това видео и споделете истинската защита по Сунната за Садака Джария 🛡️",
      ],
    },
    {
      test: /покая|тауб|прошк|грях|грехове|истигфар|опрощ/i,
      pearls: [
        "📌 Сахих ал-Бухари #6307 — Пратеникът на Аллах ﷺ казва: „Кълна се в Аллах, аз моля Аллах за опрощение и се разкайвам пред Него повече от седемдесет пъти на ден.“",
        "📌 Поука от Ибн ал-Кайим: Истинската тауба изтрива следата от греха и превръща сърдечната тежест в смирение и светлина.",
      ],
      prompts: [
        "💬 Напишете „Астагфируллах“ и направете искрена дуа за прошка и ново начало 🤍",
        "💬 Кажете от сърце „Астагфируллахил-Азим“ — кое е първото добро дело, с което ще започнете днес? 💬",
      ],
    },
    {
      test: /дуа|молб|отклик|закъсн|отговор/i,
      pearls: [
        "📌 Сахих Муслим #2735 — Пратеникът на Аллах ﷺ казва: „На раба продължава да му се откликва, стига да не моли за грях или за прекъсване на роднинските връзки и стига да не проявява нетърпение — да казва: Молих се и молих се, но не видях да ми се откликва — и тогава се отчайва и изоставя дуата.“",
        "📌 Сахих ал-Бухари #6340 — Пратеникът на Аллах ﷺ казва: „На всеки един от вас се откликва, стига да не прибързва, казвайки: Молих се, но не ми беше отговорено.“",
      ],
      prompts: [
        "💬 Не се отказвайте от Вашата дуа — напишете „Амин“ и съхранете това напомняне за труден час 🤍",
        "💬 Споделете коя дуа повтаряте най-често в трудни дни, за да си пожелаем добро един на друг 🌿",
      ],
    },
    {
      test: /ризк|препитани|берекет|дълг|богатств|изход|неволя/i,
      pearls: [
        "📌 Свещеният Коран 65:2-3: „И който се бои от Аллах, Той му открива изход и му дава препитание оттам, откъдето не очаква.“",
        "📌 Джами ат-Тирмизи #2344 — Пратеникът на Аллах ﷺ казва: „Ако се уповавахте на Аллах с истинско упование, щяхте да получавате препитание така, както получават птиците — излитат сутрин гладни и се връщат вечер сити.“",
      ],
      prompts: [
        "💬 Напишете „Хасбияллаху уа ни'мал уакил“ и съхранете видеото като напомняне за берекет 🌿",
        "💬 За коя скрита милост в препитанието си благодарите на Аллах днес? Споделете в коментар 🤍",
      ],
    },
    {
      test: /благодарн|шукр|здоров|свободно\s*време/i,
      pearls: [
        "📌 Свещеният Коран 14:7: „Ако благодарите, непременно ще ви наддам; а ако сте неблагодарни — наказанието Ми е сурово.“",
        "📌 Сахих ал-Бухари #6412 — Пратеникът на Аллах ﷺ казва: „Две блага има, в които много хора са онеправдани [губят ги]: здравето и свободното време.“",
      ],
      prompts: [
        "💬 Напишете „Алхамдулиллях“ в коментар и благодарете на Аллах за поне едно днешно благо 🌿",
        "💬 За какво сте най-благодарни на Единствения Творец днес? Споделете с братята и сестрите 🤍",
      ],
    },
    {
      test: /намаз|молитв|салят|суджуд|фаджр|кланя|абдест/i,
      pearls: [
        "📌 Сахих Муслим #482 — Пратеникът на Аллах ﷺ казва: „Рабът е най-близо до своя Господар, когато е в земен поклон (суджуд), затова умножете дуата в него.“",
        "📌 Сахих ал-Бухари #528 — Пратеникът на Аллах ﷺ казва: „Какво мислите, ако пред вратата на някого от вас тече река и той се къпе в нея по пет пъти всеки ден — ще остане ли по него някаква нечистота? Такъв е примерът с петте молитви — чрез тях Аллах заличава прегрешенията.“",
      ],
      prompts: [
        "💬 Съхранете това напомняне и споделете как поддържате навреме Вашите 5 молитви 🕌",
        "💬 Напишете „Амин“ за постоянство и смирение (хушу) в намаза за всички нас 🤍",
      ],
    },
    {
      test: /нощ|тахаджуд|сън|събуд|утрин/i,
      pearls: [
        "📌 Сахих ал-Бухари #1145 — Пратеникът на Аллах ﷺ казва: „Нашият Благословен и Всевишен Господар слиза всяка нощ към най-близкото небе, когато остане последната третина от нощта, и казва: Кой Ме зове, за да му откликна? Кой иска от Мен, за да му дам? Кой Ме моли за прошка, за да му простя?“",
        "📌 Сахих Муслим #482 — Пратеникът на Аллах ﷺ казва: „Рабът е най-близо до своя Господар, когато е в земен поклон (суджуд), затова умножете дуата в него.“",
      ],
      prompts: [
        "💬 Случвало ли Ви се е дуа в тишината на нощта да промени целия Ви живот? Напишете „Субханаллах“ 🌙",
        "💬 Напишете „Амин“ и съхранете това видео, за да Ви напомни за два рекята преди Фаджр 🤍",
      ],
    },
    {
      test: /петък|джум|кахф|салават/i,
      pearls: [
        "📌 Сахих ал-Бухари #935 — Пратеникът на Аллах ﷺ казва: „В петъчния ден има един час — никой раб мюсюлманин не го уцелва, докато стои в молитва и моли Аллах Всевишния за нещо, без Той непременно да му го дари.“",
        "📌 Сахих Муслим #854 — Пратеникът на Аллах ﷺ казва: „Най-добрият ден, над който слънцето е изгрявало, е петъчният ден: в него е сътворен Адам, в него е въведен в Дженнета и в него е изведен оттам.“",
      ],
      prompts: [
        "💬 Оставете „Аллахумма салли аля Мухаммад“ в коментар, за да напомните на още един човек днес 🕌",
        "💬 Прочетохте ли Сура Ал-Кахф този петък? Споделете с близък за Садака Джария 📖",
      ],
    },
    {
      test: /родител|майк|баща|семейств|брак|дец/i,
      pearls: [
        "📌 Свещеният Коран 17:23: „И отреди твоят Господ да не служите на друг освен на Него и да сте добри с родителите.“",
        "📌 Сахих Муслим #2548: Един човек попита: „О, Пратенико на Аллах, кой от хората най-много заслужава моето добро отношение?“ Той рече: „Твоята майка.“ ... Трикратно посочи майката, а четвъртия път рече: „После твоят баща.“",
      ],
      prompts: [
        "💬 Обадете се на Вашите родители още днес и напишете „Раббирхамхума“ в коментар 🤍",
        "💬 Споделете това напомняне със семейството си — малка добрина носи огромен берекет 🌿",
      ],
    },
    {
      test: /мълча|език|думи|говор|клевет|гийба|клюк/i,
      pearls: [
        "📌 Сахих ал-Бухари #6018 — Пратеникът на Аллах ﷺ казва: „Който вярва в Аллах и в Сетния ден, нека говори добро или да мълчи!“",
        "📌 Сахих ал-Бухари #6474 — Пратеникът на Аллах ﷺ казва: „Който ми гарантира онова, което е между двете му челюсти [езика], и онова, което е между двата му крака, аз му гарантирам Дженнета.“",
      ],
      prompts: [
        "💬 Съгласни ли сте, че мълчанието в гнева спасява десетки сърца? Напишете Вашата мисъл 💬",
        "💬 Напишете „Астагфируллах“ и изберете днес да изричате само чисти и благи думи 🤍",
      ],
    },
    {
      test: /брат|обич|помощ|милост|милосърд|прости|сърд/i,
      pearls: [
        "📌 Сахих ал-Бухари #13 — Пратеникът на Аллах ﷺ казва: „Никой от вас не е повярвал истински, докато не обикне за своя брат онова, което обича за себе си.“",
        "📌 Сахих Муслим #2699 — Пратеникът на Аллах ﷺ казва: „Който облекчи на вярващ една от мъките на този свят, Аллах ще му облекчи една от мъките на Съдния ден.“",
      ],
      prompts: [
        "💬 Направете тайна дуа за Ваш брат или сестра в коментар — ангелът ще отговори: „И за теб същото“ 🤍",
        "💬 Изпратете това видео на човек, на когото желаете истинско добро и покой 🌿",
      ],
    },
    {
      test: /високомер|гордост|смирен|скромн/i,
      pearls: [
        "📌 Сахих Муслим #91 — Пратеникът на Аллах ﷺ казва: „Няма да влезе в Дженнета онзи, в чието сърце има високомерие колкото тежестта на една прашинка.“",
        "📌 Сахих Муслим #2588 — Пратеникът на Аллах ﷺ казва: „Милостинята (садака) не намалява богатството; и на раб, който прощава, Аллах прибавя единствено чест; и никой не се смирява заради Аллах, без Аллах да го възвиси.“",
      ],
      prompts: [
        "💬 Напишете „Субханаллахи уа бихамдихи“ за пречистване на сърцето от гордост и злоба 🤍",
        "💬 Кое качество на вярващия цените най-високо — смирението или правдивостта? Споделете 💬",
      ],
    },
    {
      test: /садака|знани|ахирет|съдния\s*ден|смърт|гроб|дженнет|рай|джехеннем/i,
      pearls: [
        "📌 Сахих Муслим #1631 — Пратеникът на Аллах ﷺ казва: „Когато човек почине, делата му прекъсват освен от три неща: непрекъсната милостиня (садака джария), знание, от което хората извличат полза, или праведно дете, което прави дуа за него.“",
        "📌 Сахих ал-Бухари #6416 — Пратеникът на Аллах ﷺ казва: „Бъди на този свят като чужденец или като преминаващ пътник!“",
      ],
      prompts: [
        "💬 Съхранете и изпратете това напомняне на близък с чисто намерение заради Аллах Всевишният 📜",
        "💬 Напишете „Амин“ за добър край (хуснул-хатима) и вечните градини на Дженнета 🤍",
      ],
    },
    {
      test: /сабр|търпени|изпитани|болка|скръб|тъга|тревог|сакина/i,
      pearls: [
        "📌 Свещеният Коран 39:10: „Наистина, на търпеливите ще бъде изплатена тяхната награда без сметка.“",
        "📌 Сахих Муслим #2999 — Пратеникът на Аллах ﷺ казва: „Чудно е делото на вярващия! Всичко в неговото дело е добро: ако го сполети радост, той благодари и това е добро за него; а ако го сполети беда, проявява търпение (сабр) и това отново е добро за него.“",
      ],
      prompts: [
        "💬 Ако някой Ваш близък преминава през тежко изпитание днес, напишете „Амин“ за облекчение в коментар 🤍",
        "💬 Напишете „Инна лилляхи уа инна илейхи раджиун“ или „Алхамдулиллях“ — след всяка трудност идва лекота 🌿",
      ],
    },
    {
      test: /покой|споменаван|зикр|сърц/i,
      pearls: [
        "📌 Свещеният Коран 13:28: „Наистина, при споменаването на Аллах сърцата намират покой.“",
        "📌 Сахих ал-Бухари #6407 — Пратеникът на Аллах ﷺ казва: „Примерът за онзи, който споменава своя Господ, и онзи, който не Го споменава, е като примера за живия и мъртвия.“",
      ],
      prompts: [
        "💬 Кажете „Субханаллахи уа бихамдихи“ в коментар и почувствайте как тежестта в гърдите утихва 🤍",
        "💬 Съхранете това напомняне за моментите, в които умът не намира спокойствие 🌿",
      ],
    },
    {
      test: /таухид|ихлас|намерени|лицемер|рия|искрен/i,
      pearls: [
        "📌 Сахих ал-Бухари #1 — Пратеникът на Аллах ﷺ казва: „Делата се оценяват според намеренията и всеки човек ще получи онова, което е възнамерил.“",
        "📌 Ибн ал-Кайим: Искреността (ихлас) и следването на Сунната са двете крила, без които никое дело не се приема.",
      ],
      prompts: [
        "💬 Пречиствайте намерението си преди всяко дело — напишете „Бисмиллях“ в коментар 🌿",
        "💬 Съхранете това видео като ежедневно напомняне за чист Таухид и искреност 🤍",
      ],
    },
    {
      test: /четене|размисъл|тадаббур|свещен|низпослан/i,
      pearls: [
        "📌 Сахих Муслим #804 — Пратеникът на Аллах ﷺ казва: „Четете Корана, защото в Деня на възкресението той ще дойде като застъпник за онези, които са го чели и следвали.“",
        "📌 Свещеният Коран 38:29: „Книга, която ти низпослахме благословена, за да размишляват над нейните аяти и да си припомнят разумните.“",
      ],
      prompts: [
        "💬 Кой е Вашият любим аят, към който винаги се връщате за сила? Напишете сурата в коментар 📖",
        "💬 Съхранете видеото и прочетете поне 10 аята с превод и размисъл още днес ✨",
      ],
    },
  ];

  const GENERIC_POOL: ReadonlyArray<{ pearl: string; prompt: string }> = [
    {
      pearl:
        "📌 Сахих ал-Бухари #6406 — Пратеникът на Аллах ﷺ казва: „Две думи са леки за езика, тежки на Везната и любими на Всемилостивия: Субханаллахи уа бихамдихи, Субханаллахил-Азим.“",
      prompt:
        "💬 Кой аят или дуа Ви носи най-голям покой в труден час? Споделете в коментар за полза на всички 🤍",
    },
    {
      pearl:
        "📌 Сахих Муслим #2699 — Пратеникът на Аллах ﷺ казва: „Който поеме по път в търсене на знание, Аллах ще му улесни пътя към Рая.“",
      prompt:
        "💬 Напишете „Алхамдулиллях“ в коментар и споделете това напомняне с близък за Садака Джария 📖",
    },
    {
      pearl:
        "📌 Свещеният Коран 13:28: „Наистина, при споменаването на Аллах сърцата намират покой.“",
      prompt:
        "💬 Съхранете това видео за преглед и напишете „Субханаллах“ в коментар, за да оставим светла следа 🌿",
    },
  ];

  let selectedPearl = "";
  let selectedPrompt = "";
  for (const entry of THEMATIC_ENTRIES) {
    if (entry.test.test(corpus)) {
      selectedPearl = pickPearl(entry.pearls);
      selectedPrompt = pickPrompt(entry.prompts);
      break;
    }
  }
  if (!selectedPearl) {
    const chosen = pickPearl(GENERIC_POOL);
    selectedPearl = chosen.pearl;
    selectedPrompt = chosen.prompt;
  }

  // Exact Scripture Synchronization: when a Hadith (or Quran Ayah) is specified, ALWAYS pin
  // THAT EXACT Hadith collection + number (or Ayah) together with its VERBATIM quote!
  const citation =
    extractCanonicalScriptureCitation(params.dalilReference) ||
    extractCanonicalScriptureCitation(params.title);

  if (citation) {
    const verbatimQuote = lookupVerbatimScriptureTextBg(citation, params.dalilText);
    if (citation.type === "hadith") {
      if (verbatimQuote) {
        return sanitizeTheologicalRespect(
          `📌 ${citation.canonicalRefBg} — Пратеникът на Аллах ﷺ казва: ${verbatimQuote}\n\n${selectedPrompt}`,
        );
      }
      // Even if verbatim lookup was unavailable offline, NEVER substitute a different Hadith number!
      return sanitizeTheologicalRespect(
        `📌 Източник от видеото: ${citation.canonicalRefBg} — прочетете и приложете точните слова на Пратеника на Аллах ﷺ.\n\n${selectedPrompt}`,
      );
    }
    if (citation.type === "quran" && verbatimQuote) {
      return sanitizeTheologicalRespect(
        `📌 Свещеният ${citation.canonicalRefBg}: ${verbatimQuote}\n\n${selectedPrompt}`,
      );
    }
  }

  return sanitizeTheologicalRespect(`${selectedPearl}\n\n${selectedPrompt}`);
}

// ============================================================================
// PROFESSIONAL 7-DAY SALAFI & PRO-MARKETING WEEKLY PROGRAM + 30-DAY ROADMAP
// ============================================================================

export type WeekdayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface WeeklyProgramSlot {
  id: string;
  dayKey: WeekdayKey;
  timeHm: string;
  slotLabelBg: string;
  seriesNameBg: string;
  archetypeId: SalafiViralArchetypeId;
  sourcePreference: "quran" | "hadith";
  scriptureRefBg: string;
  bannerTitleBg: string;
  hookPreviewBg: string;
  studioPromptBg: string;
  pinnedCommentBg: string;
  targetMetric: "Watch Time & Completion" | "Shares & Comments" | "Saves (Bookmarks)" | "DM Sends" | "Rewatch Loop";
  whyItGoesViralBg: string;
}

export interface WeeklyProgramDay {
  dayKey: WeekdayKey;
  weekdayEn: string;
  dayNameBg: string;
  shortNameBg: string;
  strategicThemeBg: string;
  slots: [WeeklyProgramSlot, WeeklyProgramSlot];
}

export const SALAFI_PRO_WEEKLY_PROGRAM: readonly WeeklyProgramDay[] = [
  {
    dayKey: "mon",
    weekdayEn: "Monday",
    dayNameBg: "Понеделник",
    shortNameBg: "Пон",
    strategicThemeBg: "Ризк, Упование (Тауаккул) & Съживяване на сърцето за старта на седмицата",
    slots: [
      {
        id: "mon_1",
        dayKey: "mon",
        timeHm: "14:00",
        slotLabelBg: "🌿 Обеден Слот (14:00 ч.)",
        seriesNameBg: "Убежище в труден час & Ризк",
        archetypeId: "night_crisis_refuge",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 65:2-3",
        bannerTitleBg: "[Коран 65:2-3] Обещаният изход когато не виждате решение",
        hookPreviewBg:
          "Тревожите ли се за утрешния ден и Вашето препитание, когато пред Вас не се вижда човешки изход?",
        studioPromptBg:
          "Направи ударно 45-секундно Салафи видео за обедния слот на тема: Гарантираният изход и препитание (Ризк) от неочаквано място според Сура Ат-Таляк (Коран 65:2-3) и Тефсир ас-Са'ди — как истинската богобоязливост (Таква) и пълното упование (Тауаккул) в Единствения Творец отварят врати, които човешкият ум не може да предвиди.",
        pinnedCommentBg:
          "📌 Ключ към берекета: Пратеникът на Аллах ﷺ ни учи, че ако се уповаваме на Аллах с истинско упование, Той ще ни дава препитание, както дава на птиците — излизат гладни сутрин и се връщат сити вечер (Джами ат-Тирмизи #2344, Сахих).\n\n💬 Кажете от сърце „Хасбияллаху уа ни'мал уакил“ и съхранете това видео 🌿",
        targetMetric: "DM Sends",
        whyItGoesViralBg:
          "В понеделник стресът около работа, дългове и несигурност е най-висок — това обещание от Корана се препраща масово на съпрузи и близки.",
      },
      {
        id: "mon_2",
        dayKey: "mon",
        timeHm: "20:15",
        slotLabelBg: "🤍 Вечерен Пик (20:15 ч.)",
        seriesNameBg: "Лек за сърцето от Корана & Сунната",
        archetypeId: "heart_diagnosis",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих ал-Бухари #6407",
        bannerTitleBg: "[Сахих ал-Бухари #6407] Истинската разлика между живото и мъртвото сърце",
        hookPreviewBg:
          "Знаете ли кой е първият тих признак, че сърцето Ви губи своята духовна светлина в забързаното ежедневие?",
        studioPromptBg:
          "Направи дълбоко 45-секундно Салафи видео за вечерния пик на тема: Разликата между онзи, който споменава своя Господар, и онзи, който не Го споменава, според Сахих ал-Бухари #6407 (примера за живия и мъртвия) и обяснението на Ибн ал-Кайим как зикрът съживява измореното сърце.",
        pinnedCommentBg:
          "📌 Сахих ал-Бухари #6407 — Пратеникът на Аллах ﷺ казва: „Примерът за онзи, който споменава своя Господ, и онзи, който не Го споменава, е като примера за живия и мъртвия.“\n\n💬 Напишете „Субханаллах“ за напомняне и съхранете видеото 🤍",
        targetMetric: "Watch Time & Completion",
        whyItGoesViralBg:
          "Метафората за живото и мъртвото сърце спира скрола мигновено вечер и задържа зрителя до финалния зикр.",
      },
    ],
  },
  {
    dayKey: "tue",
    weekdayEn: "Tuesday",
    dayNameBg: "Вторник",
    shortNameBg: "Вто",
    strategicThemeBg: "Чист Таухид срещу суеверията & Тайната на забавената дуа",
    slots: [
      {
        id: "tue_1",
        dayKey: "tue",
        timeHm: "14:00",
        slotLabelBg: "🛡️ Обеден Слот (14:00 ч.)",
        seriesNameBg: "Чист Таухид срещу суеверията",
        archetypeId: "anti_shirk_rescue",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 39:38",
        bannerTitleBg: "[Коран 39:38] Опасната заблуда за защита от уроки",
        hookPreviewBg:
          "Знаете ли защо червените конци и амулетите против уроки не пазят дома Ви, а отнемат истинската Божествена закрила?",
        studioPromptBg:
          "Направи ударно 45-секундно Салафи видео с максимално задържане на тема: Защо носенето на червени конци и амулети против уроки нарушава чистия Таухид и коя е единствената истинска защита от завист и уроки за дома и семейството според Корана (Сура Аз-Зумар 39:38) и пречистената Сунна (Аят ал-Курси и сурите Ал-Ихляс, Ал-Фаляк и Ан-Нас).",
        pinnedCommentBg:
          "📌 Пророческа защита по Сунната (Сахих ал-Бухари #5017): Всяка нощ Пратеникът на Аллах ﷺ е четял Сура Ал-Ихляс, Сура Ал-Фаляк и Сура Ан-Нас в дланите си и ги е прокарвал по тялото си 3 пъти.\n\n💬 Препратете това видео на 1 близък, за да го предпазите с чист Таухид 🛡️",
        targetMetric: "Shares & Comments",
        whyItGoesViralBg:
          "Най-силната тема на Балканите за органични споделяния в семейни чатове и коментари — дава ясна пророческа алтернатива.",
      },
      {
        id: "tue_2",
        dayKey: "tue",
        timeHm: "20:15",
        slotLabelBg: "⏳ Вечерен Пик (20:15 ч.)",
        seriesNameBg: "Скритата Божествена мъдрост",
        archetypeId: "divine_paradox",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих Муслим #2735",
        bannerTitleBg: "[Сахих Муслим #2735] Грешката която спира отговора на дуата",
        hookPreviewBg:
          "Искали ли сте нещо в дуа и сте си помислили, че тя остава без отговор?",
        studioPromptBg:
          "Направи дълбоко емоционално 45-секундно Салафи видео за вечерния пик на тема: Опасността от нетърпението в дуата според Сахих Муслим #2735 — как Аллах Всевишният откликва на раба Си, стига той да не моли за грях или прекъсване на роднинските връзки и да не се отчайва, казвайки „Молих се и не видях да ми се откликва“, изоставяйки дуата.",
        pinnedCommentBg:
          "📌 Сахих Муслим #2735 — Пратеникът на Аллах ﷺ казва: „На раба продължава да му се откликва, стига да не моли за грях или за прекъсване на роднинските връзки и стига да не проявява нетърпение — да казва: Молих се и молих се, но не видях да ми се откликва — и тогава се отчайва и изоставя дуата.“\n\n💬 Съхранете това напомняне и напишете „Алхамдулиллях аля кулли хал“ 🤍",
        targetMetric: "Rewatch Loop",
        whyItGoesViralBg:
          "Докосва най-съкровената болка на зрителя вечер — ясното предупреждение срещу отчаянието в дуата кара хората да изгледат видеото докрай.",
      },
    ],
  },
  {
    dayKey: "wed",
    weekdayEn: "Wednesday",
    dayNameBg: "Сряда",
    shortNameBg: "Сря",
    strategicThemeBg: "Съкровища за запазване (Saves) & Изцеление на тревожното сърце",
    slots: [
      {
        id: "wed_1",
        dayKey: "wed",
        timeHm: "14:00",
        slotLabelBg: "📌 Обеден Слот (14:00 ч.)",
        seriesNameBg: "Съкровища от Сахих Сунната",
        archetypeId: "sunnah_treasure",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих ал-Бухари #6306",
        bannerTitleBg: "[Сахих ал-Бухари #6306] Господарката на молбите за прошка към Аллах",
        hookPreviewBg:
          "Знаете ли коя кратка молитва Пратеникът на Аллах ﷺ нарече господарката на истигфара с обещание за Дженнета?",
        studioPromptBg:
          "Направи стегнато 45-секундно Салафи видео-магнит за запазвания (Saves) на тема: Сайид ал-Истигфар (Господарката на молбите за прошка) в Сахих ал-Бухари #6306 — нейният смисъл на чисто признание на милостта на Твореца и великото обещание за онзи, който я изрича сутрин и вечер с твърда убеденост в сърцето си.",
        pinnedCommentBg:
          "📌 Смисълът на Сайид ал-Истигфар: „О, Аллах, Ти си моят Господ, няма друг бог, достоен за поклонение, освен Теб! Ти ме сътвори и аз съм Твой раб... Признавам Твоите блага към мен и признавам своя грях — прости ми, защото никой не прощава греховете освен Теб!“ (Сахих ал-Бухари #6306).\n\n💬 Съхранете това видео, за да я четете всяка сутрин и вечер 📌",
        targetMetric: "Saves (Bookmarks)",
        whyItGoesViralBg:
          "Видеата с конкретна пророческа дуа и точен текст в закачения коментар генерират до 4 пъти повече Запазвания (Saves).",
      },
      {
        id: "wed_2",
        dayKey: "wed",
        timeHm: "20:15",
        slotLabelBg: "💎 Вечерен Пик (20:15 ч.)",
        seriesNameBg: "Лек за сърцето от Корана & Сунната",
        archetypeId: "heart_diagnosis",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 13:28",
        bannerTitleBg: "[Коран 13:28] Защо сърцето Ви тежи дори когато имате всичко",
        hookPreviewBg:
          "Защо усещате необяснима тежест в гърдите си, дори когато външно в живота Ви нищо материално не липсва?",
        studioPromptBg:
          "Направи въздействащо 45-секундно Салафи видео на тема: Сура Ар-Ра'д (Коран 13:28) — „О, да, при споменаването на Аллах сърцата намират покой!“ според Тефсир ас-Са'ди: защо земните удоволствия на Дуня никога не засищат душата и как чистият Таухид и зикрът носят истинска Сакина.",
        pinnedCommentBg:
          "📌 Шейх ас-Са'ди (рахимахуллах) казва: Сърцата са сътворени така, че нищо друго не може да им донесе истински покой и радост освен познанието за Аллах Всевишният и любовта към Него.\n\n💬 Напишете „Субханаллахи уа бихамдихи“ и съхранете за труден момент 🤍",
        targetMetric: "Watch Time & Completion",
        whyItGoesViralBg:
          "Средата на седмицата носи умствена и духовна умора — този аят дава моментален емоционален отклик и висока гледаемост.",
      },
    ],
  },
  {
    dayKey: "thu",
    weekdayEn: "Thursday",
    dayNameBg: "Четвъртък",
    shortNameBg: "Чет",
    strategicThemeBg: "Опазване на вярата от гадания + Отваряне на Петъчния Прозорец (Ал-Джуму'а)",
    slots: [
      {
        id: "thu_1",
        dayKey: "thu",
        timeHm: "14:00",
        slotLabelBg: "🛡️ Обеден Слот (14:00 ч.)",
        seriesNameBg: "Чист Таухид срещу суеверията",
        archetypeId: "anti_shirk_rescue",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 27:65",
        bannerTitleBg: "[Коран 27:65] Кой единствен знае Вашето бъдеще и съдба",
        hookPreviewBg:
          "Знаете ли колко опасно за вярата е човек да чете гадания за бъдещето дори само от любопитство?",
        studioPromptBg:
          "Направи силно образователно 45-секундно Салафи видео на тема: Знанието за Неведомото (ал-Гайб) принадлежи единствено на Аллах Всевишният според Сура Ан-Намл (Коран 27:65) — защо суеверията за късмет, зодии и гадания противоречат на чистия Таухид и как вярата в Божественото предопределение (ал-Кадар) освобождава сърцето от всякакъв страх.",
        pinnedCommentBg:
          "📌 Предупреждение от Сунната: В Сахих Муслим (#2230) е потвърдено колко тежък грях е търсенето на предсказатели — истинската свобода и спокойствие са в пълното доверие в Единствения Творец.\n\n💬 Споделете за предпазване на близките си и напишете „Аманту биллях“ 🛡️",
        targetMetric: "Shares & Comments",
        whyItGoesViralBg:
          "Темата за съдбата и гаданията привлича огромна широка аудитория извън последователите и предизвиква силна дискусия.",
      },
      {
        id: "thu_2",
        dayKey: "thu",
        timeHm: "19:30",
        slotLabelBg: "🕌 Навечерие на Петък (19:30 ч.)",
        seriesNameBg: "Благословена Петъчна Сунна (Ал-Джуму'а)",
        archetypeId: "sunnah_treasure",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих Муслим #408",
        bannerTitleBg: "[Сахих Муслим #408] Кратките слова които носят 10 Божествени милости",
        hookPreviewBg:
          "Знаете ли кое кратко праведно дело от тази вечер умножава Божествената милост над Вас десетократно?",
        studioPromptBg:
          "Направи вдъхновяващо 42-секундно Салафи видео за четвъртък вечер (началото на петъчната нощ по ислямския календар) на тема: Обещанието в Сахих Муслим #408 — който отправи 1 благослов (салават) за Пратеника на Аллах ﷺ, Аллах Всевишният му изпраща 10 благослова, опрощава му грехове и го издига по степени, особено в нощта срещу петък и петъчния ден.",
        pinnedCommentBg:
          "📌 Сахих Муслим #408 — Пратеникът на Аллах ﷺ казва: „Който отправи един благослов (салават) за мен, Аллах ще отправи десет благослова за него.“\n\n💬 Споделете в Story за петъчно напомняне без нововъведения и напишете „Аллахумма салли аля Мухаммад“ 🕌",
        targetMetric: "Shares & Comments",
        whyItGoesViralBg:
          "Пуснато в четвъртък в 19:30 ч., алгоритъмът го индексира точно навреме, за да обиколи Story и DM споделянията през целия петък!",
      },
    ],
  },
  {
    dayKey: "fri",
    weekdayEn: "Friday",
    dayNameBg: "Петък (Ал-Джуму'а)",
    shortNameBg: "Пет",
    strategicThemeBg: "Пик на органичните споделяния (3×–5×): Автентичните Сунни на Ал-Джуму'а",
    slots: [
      {
        id: "fri_1",
        dayKey: "fri",
        timeHm: "08:30",
        slotLabelBg: "🕌 Сутрешен Джума Слот (08:30 ч.)",
        seriesNameBg: "Благословена Петъчна Сунна (Ал-Джуму'а)",
        archetypeId: "sunnah_treasure",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 18:10",
        bannerTitleBg: "[Коран 18:10] Светлината на Сура Ал-Кахф в петъчния ден",
        hookPreviewBg:
          "Търсите ли духовна светлина и защита от заблудите между два петъка според пречистената Сунна?",
        studioPromptBg:
          "Направи тържествено и стегнато 45-секундно Салафи видео за петък сутрин на тема: Сура Ал-Кахф (Коран 18:10) — искрената дуа на вярващите младежи „Господи наш, дари ни от Себе Си милост и ни улесни правотата в нашето дело!“, уроците на сурата за запазване на вярата сред изпитанията и автентичната практика да се чете в петъчния ден.",
        pinnedCommentBg:
          "📌 3 автентични сунни за днешния петъчен ден:\n1. Четене на Сура Ал-Кахф\n2. Изобилен салават за Пратеника на Аллах ﷺ\n3. Ранно и смирено отиване за Джума намаз\n\n💬 Напомнете на близките си чрез споделяне за садака джария 🕌",
        targetMetric: "Saves (Bookmarks)",
        whyItGoesViralBg:
          "Петък сутрин между 08:00 и 11:30 ч. е най-силният прозорец в седмицата за ислямско съдържание без бид'а картички.",
      },
      {
        id: "fri_2",
        dayKey: "fri",
        timeHm: "14:00",
        slotLabelBg: "⏳ Следобеден Джума Слот (14:00 ч.)",
        seriesNameBg: "Благословена Петъчна Сунна (Ал-Джуму'а)",
        archetypeId: "sunnah_treasure",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих ал-Бухари #935",
        bannerTitleBg: "[Сахих ал-Бухари #935] Тайният час в петък когато дуата се приема",
        hookPreviewBg:
          "Знаете ли, че днес преди залез слънце настъпва кратък час, в който всяка чиста дуа към Аллах се приема?",
        studioPromptBg:
          "Направи силно мотивиращо 42-секундно Салафи видео за петък следобед на тема: Сахих ал-Бухари #935 — часът в петъчния ден, в който всеки мюсюлманин, който моли Аллах Всевишният за добро, го получава, и обяснението на праведните предци (ас-Саляф), че този благословен час се търси в последния час след Аср преди залез слънце.",
        pinnedCommentBg:
          "📌 Сахих ал-Бухари #935 — Пратеникът на Аллах ﷺ казва: „В петъчния ден има един час — никой раб мюсюлманин не го уцелва, докато стои в молитва и моли Аллах Всевишния за нещо, без Той непременно да му го дари.“\n\n💬 Препратете това видео веднага, за да не пропусне Ваш близък този час днес 🤍",
        targetMetric: "DM Sends",
        whyItGoesViralBg:
          "Създава истинска, Халал спешност в рамките на самия ден (преди залез!) — зрителите го пращат веднага на близките си.",
      },
    ],
  },
  {
    dayKey: "sat",
    weekdayEn: "Saturday",
    dayNameBg: "Събота",
    shortNameBg: "Съб",
    strategicThemeBg: "Уикенд съкровища от Корана & Тайната на последната третина на нощта",
    slots: [
      {
        id: "sat_1",
        dayKey: "sat",
        timeHm: "14:00",
        slotLabelBg: "📌 Уикенд Обеден Слот (14:00 ч.)",
        seriesNameBg: "Съкровища от Сахих Сунната",
        archetypeId: "sunnah_treasure",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 2:255",
        bannerTitleBg: "[Коран 2:255] Единственият аят след намаз по пътя към Дженнета",
        hookPreviewBg:
          "Бързате ли да станете веднага след намаз, пропускайки най-великия аят в Свещения Коран?",
        studioPromptBg:
          "Направи величествено 45-секундно Салафи видео на тема: Аят ал-Курси (Сура Ал-Бакара 2:255) — най-великият аят в Книгата на Аллах, утвърждаващ Неговото съвършено Единобожие и Вечност, и достоверното пророческо напътствие (Ан-Насаи, потвърден от Ал-Албани), че който го чете след всеки задължителен намаз, само смъртта го дели от влизането в Дженнета.",
        pinnedCommentBg:
          "📌 Само 30 секунди след всеки от 5-те намаза! Аят ал-Курси съдържа чистия Таухид на Имената и Качествата на Аллах Всевишният и е щит за вярващия денем и нощем.\n\n💬 Съхранете това напомняне и напишете „Аллаху ля иляха илля Хуа“ 📖",
        targetMetric: "Saves (Bookmarks)",
        whyItGoesViralBg:
          "Аят ал-Курси е най-търсеният аят в TikTok Search на български и турски/арабски — носи дългосрочен трафик месеци наред.",
      },
      {
        id: "sat_2",
        dayKey: "sat",
        timeHm: "20:15",
        slotLabelBg: "🤍 Съботен Вечерен Пик (20:15 ч.)",
        seriesNameBg: "Убежище в труден час & Ризк",
        archetypeId: "night_crisis_refuge",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих ал-Бухари #1145",
        bannerTitleBg: "[Сахих ал-Бухари #1145] Какво се случва когато се събудите през нощта",
        hookPreviewBg:
          "Случва ли Ви се да се събудите около 3 часа през нощта с натежало сърце, без да знаете кой Ви очаква тогава?",
        studioPromptBg:
          "Направи дълбоко докосващо 48-секундно Салафи видео за събота вечер на тема: Сахих ал-Бухари #1145 — как всяка нощ през последната ѝ третина нашият Господар слиза до най-близкото небе по начин, подобаващ на Неговото Величие (без оприличаване и без изкривяване, според Акидата на Ахл ус-Сунна), и казва: „Кой Ме зове, за да му откликна? Кой иска от Мен, за да му дам? Кой Ме моли за прошка, за да му простя?“.",
        pinnedCommentBg:
          "📌 Сахих ал-Бухари #1145 — Пратеникът на Аллах ﷺ казва: „Нашият Благословен и Всевишен Господар слиза всяка нощ към най-близкото небе, когато остане последната третина от нощта, и казва: Кой Ме зове, за да му откликна? Кой иска от Мен, за да му дам? Кой Ме моли за прошка, за да му простя?“\n\n💬 Пратете това видео на човек, който преминава през труден период в момента 🤍",
        targetMetric: "Watch Time & Completion",
        whyItGoesViralBg:
          "Събота вечер има най-дълго време на престой в приложението — нощната атмосфера и величественият хадис дават топ задържане.",
      },
    ],
  },
  {
    dayKey: "sun",
    weekdayEn: "Sunday",
    dayNameBg: "Неделя",
    shortNameBg: "Нед",
    strategicThemeBg: "Надежда в трудностите & Вечерен самоотчет (Мухасаба) за Вечността",
    slots: [
      {
        id: "sun_1",
        dayKey: "sun",
        timeHm: "14:00",
        slotLabelBg: "✨ Неделен Обеден Слот (14:00 ч.)",
        seriesNameBg: "Скритата Божествена мъдрост",
        archetypeId: "divine_paradox",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 94:5-6",
        bannerTitleBg: "[Коран 94:5-6] Двойното облекчение скрито във всяка Ваша трудност",
        hookPreviewBg:
          "Забелязали ли сте защо Аллах Всевишният повтаря 2 пъти обещанието за облекчение в Сура Аш-Шарх?",
        studioPromptBg:
          "Направи силно утешаващо 44-секундно Салафи видео на тема: Сура Аш-Шарх (Коран 94:5-6) — „Наистина, с трудността има облекчение. Наистина, с трудността има облекчение!“ и бележитото разяснение на сподвижниците (Ибн Аббас) и Тефсир ас-Са'ди, че „трудността“ е спомената членувано (само 1 трудност), а „облекчението“ е споменато 2 пъти неопределено — затова 1 трудност никога не може да надвие 2 Божествени облекчения.",
        pinnedCommentBg:
          "📌 Забележете думата „С трудността“ (ма'ал усри), а не само „след нея“ — дори в самия център на изпитанието Аллах Всевишният вече е вложил Своята скрита нежност (Лутф) и сила за търпение!\n\n💬 Съхранете това напомняне и напишете „Алхамдулиллях“ ✨",
        targetMetric: "Rewatch Loop",
        whyItGoesViralBg:
          "Езиковото чудо в Корана („1 трудност срещу 2 облекчения“) е истинско откритие за зрителите — запазва се и се гледа по 2 пъти.",
      },
      {
        id: "sun_2",
        dayKey: "sun",
        timeHm: "20:15",
        slotLabelBg: "📜 Неделен Вечерен Пик (20:15 ч.)",
        seriesNameBg: "Събуждане за Вечността (Ахирет)",
        archetypeId: "akhirah_awakening",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих Муслим #1631",
        bannerTitleBg: "[Сахих Муслим #1631] Единствените 3 дела които остават след нас",
        hookPreviewBg:
          "Когато настъпи последният ни час на тази земя и всички дела прекъснат, кои 3 неща продължават да работят за нас?",
        studioPromptBg:
          "Направи дълбоко отрезвяващо 46-секундно Салафи видео за неделя вечер (самоотчет преди новата седмица) на тема: Сахих Муслим #1631 — когато човек почине, всичките му дела прекъсват освен от 3 неща: продължаваща милостиня (Садака Джария), полезно ислямско знание, от което хората извличат полза, и праведно дете, което отправя дуа за него.",
        pinnedCommentBg:
          "📌 Сахих Муслим #1631 — Пратеникът на Аллах ﷺ казва: „Когато човек почине, делата му прекъсват освен от три неща: непрекъсната милостиня (садака джария), знание, от което хората извличат полза, или праведно дете, което прави дуа за него.“\n\n💬 Споделете това видео с чисто намерение (Ихляс) за Садака Джария 📜",
        targetMetric: "Watch Time & Completion",
        whyItGoesViralBg:
          "Неделя вечер хората мислят за смисъла на живота и предстоящата седмица — финалът превръща самото споделяне на видеото в Садака Джария!",
      },
    ],
  },
] as const;

export interface GrowthPhaseStep {
  phaseNumber: number;
  weekRangeBg: string;
  titleBg: string;
  goalBg: string;
  keyActionsBg: string[];
  kpiTargetBg: string;
}

export const PRO_30_DAY_GROWTH_PHASES: readonly GrowthPhaseStep[] = [
  {
    phaseNumber: 1,
    weekRangeBg: "Ден 1 – Ден 7",
    titleBg: "Алгоритмично Позициониране & Чиста Ниша",
    goalBg: "Обучаване на алгоритъма на TikTok / Reels / Shorts точно на коя аудитория да показва видеата Ви.",
    keyActionsBg: [
      "Публикувайте точно по 2 видеа дневно в златните часове (14:00 ч. и 20:15 ч.; Петък: 08:30 ч. и 14:00 ч.).",
      "Не изтривайте нито едно качено видео — дори видео с 300 гледания в Ден 2 може да влезе в търсачката след 10 дни.",
      "Използвайте 5–8 фокусирани хаштага и винаги поставяйте Първия Закачен Коментар до 60 сек. след качване.",
    ],
    kpiTargetBg: "Над 45% пълно доглеждане (Completion Rate) при 38–55 сек. дължина",
  },
  {
    phaseNumber: 2,
    weekRangeBg: "Ден 8 – Ден 14",
    titleBg: "Отключване на Shares & Saves Вълни",
    goalBg: "Преминаване от базовата тестова вълна (300–800 гледания) към втори и трети алгоритмичен пул (5 000 – 50 000+).",
    keyActionsBg: [
      "Акцентирайте на рубриките „Чист Таухид срещу суеверията“ (вторник/четвъртък) и „Петъчна Сунна Ал-Джуму'а“.",
      "Отговаряйте на първите 5 коментара под всяко видео с учтива дуа (удвоява броя коментари и връща зрителите обратно във видеото).",
      "Експортирайте карусели от 5 слайда за Таухид 2 пъти седмично между видео слотовете.",
    ],
    kpiTargetBg: "Над 3% Save + Share коефициент от общите гледания",
  },
  {
    phaseNumber: 3,
    weekRangeBg: "Ден 15 – Ден 21",
    titleBg: "3× Омниканално Размножаване (TikTok + Reels + Shorts)",
    goalBg: "Утрояване на общите гледания без нито минута допълнително видео монтиране.",
    keyActionsBg: [
      "Качвайте същия чист 1080×1920 MP4 файл от „Изтегляния“ (без воден знак!) паралелно в TikTok, Instagram Reels и YouTube Shorts.",
      "Поддържайте еднаква визуална идентичност на кориците с Royal Gold акцент (#F3D179), за да превръщате посетителите на профила в последователи.",
      "Следете в кой от 6-те архетипа имате най-дълго задържане и пуснете част 2 по същата тема.",
    ],
    kpiTargetBg: "3 активни канала с синхронизиран дневен поток и растящи профилни посещения",
  },
  {
    phaseNumber: 4,
    weekRangeBg: "Ден 22 – Ден 30",
    titleBg: "24/7 Автопилот Мащабиране & Садака Джария Каталог",
    goalBg: "Постоянство без прегаряне (Истикамa) и натрупване на вечно търсени видеа в TikTok Search.",
    keyActionsBg: [
      "Активирайте Автопилота на „DIRECT_POST“ с графика 14:00 и 20:15 ч., докато 30-дневната памет автоматично пази 0% повторение на аяти и хадиси.",
      "Всяка неделя вечер преглеждайте кои 2 видеа са донесли най-много запазвания и планирайте продължение по сроден Сахих далил.",
      "Подновявайте искреното намерение (Ихляс) — всяко запазено и споделено напомняне работи за Вашия Ахирет.",
    ],
    kpiTargetBg: "60+ висококачествени Салафи видеа месечно с устойчив органичен растеж",
  },
] as const;

export const DAILY_POST_UPLOAD_PROTOCOL: readonly { step: string; timing: string; detail: string }[] = [
  {
    step: "1. Чист 1080p MP4 + Royal Gold Корица",
    timing: "Преди качване",
    detail: "Използвайте оригиналния MP4 и генерираната корица от Nur Studio (никога видео, свалено с чужд воден знак).",
  },
  {
    step: "2. Поставяне на Първи Закачен Коментар",
    timing: "0 – 60 сек. след качване",
    detail: "Веднага публикувайте и закачете (Pin) готовия коментар от програмата — докато хората го четат 6 сек., видеото прави 2-ро завъртане.",
  },
  {
    step: "3. Споделяне в собствено Story",
    timing: "До 5 мин. след качване",
    detail: "Споделете новото видео в TikTok / Instagram Story с 1 кратък въпрос от куката за първоначален тласък от последователите.",
  },
  {
    step: "4. Учтиви отговори с Дуа на първите коментари",
    timing: "Първите 60 мин.",
    detail: "Отговорете на първите коментирали с кратка дуа („Аллах да Ви възнагради с добро и покой 🤍“) — удвоява сигналите за активна общност.",
  },
  {
    step: "5. Кроспостинг в Reels & YouTube Shorts",
    timing: "В същия часови прозорец",
    detail: "Едно видео може да има 1 500 гледания в TikTok, но 45 000 гледания в Instagram Reels или Shorts — качвайте и на 3-те места!",
  },
];

/**
 * Returns today's WeeklyProgramDay and the next upcoming slot based on Bulgarian time (Europe/Sofia).
 */
export function getTodayProgramSchedule(referenceDate: Date = new Date()): {
  todayProgram: WeeklyProgramDay;
  nextSlot: WeeklyProgramSlot;
  bulgarianTimeHm: string;
} {
  const bg = getBulgarianTime(referenceDate);
  let weekdayEn = "Monday";
  try {
    weekdayEn = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Sofia",
      weekday: "long",
    }).format(referenceDate);
  } catch {
    // Fallback
  }

  const todayProgram =
    SALAFI_PRO_WEEKLY_PROGRAM.find((d) => d.weekdayEn === weekdayEn) || SALAFI_PRO_WEEKLY_PROGRAM[0];

  const curMinutes = bg.hourNum * 60 + bg.minNum;
  let nextSlot: WeeklyProgramSlot = todayProgram.slots[0];
  for (const slot of todayProgram.slots) {
    const [sh, sm] = slot.timeHm.split(":").map(Number);
    if (curMinutes <= sh * 60 + sm + 45) {
      nextSlot = slot;
      break;
    }
    nextSlot = slot;
  }

  return {
    todayProgram,
    nextSlot,
    bulgarianTimeHm: bg.timeHm,
  };
}

// ============================================================================
// PRO EXPLOSION SUITE 2.0:
//   - A/B/C Scroll-Stop Hook & Banner Lab
//   - Comment-to-Video Viral Flywheel (Q&A Doubt Responder)
//   - 4 Binge-Worthy 3-Part Salafi Mini-Series (12 Episodes)
//   - TikTok Blue Search Bar SEO Trigger + Comment-Velocity Replies
//   - Live Video Metrics Bottleneck Diagnostic & Profile Conversion Matrix
// ============================================================================

export interface AbcHookVariant {
  variantKey: "A" | "B" | "C";
  angleLabelBg: string;
  targetMetric: string;
  predictedStopRatePct: number;
  bannerTitleBg: string;
  hookQuestionBg: string;
  loopEndingHintBg: string;
}

/**
 * Generates 3 psychologically distinct, 100% Salafi-compliant Scroll-Stop Hook & Top-Banner variants
 * for A/B testing any topic or scripture citation before rendering.
 */
export function generateAbcHookVariants(params: {
  topicOrTitle: string;
  scriptureRef?: string;
}): [AbcHookVariant, AbcHookVariant, AbcHookVariant] {
  const raw = (params.topicOrTitle || "").trim();
  const refMatch = raw.match(/^\[([^\]]+)\]\s*/);
  const ref = params.scriptureRef || (refMatch ? refMatch[1] : "Коран и Сунна");
  const cleanTopic = raw.replace(/^\[[^\]]+\]\s*/, "").trim() || "Покой на сърцето и чист Таухид";
  const lower = cleanTopic.toLowerCase();

  if (/урок|завист|амулет|конци|суевер|ширк|гадан/i.test(lower)) {
    return [
      {
        variantKey: "A",
        angleLabelBg: "🛡️ Анти-Заблуда (Експлозия от Споделяния)",
        targetMetric: "Shares & Comments",
        predictedStopRatePct: 84,
        bannerTitleBg: `[${ref}] Опасната заблуда за защита от уроки`,
        hookQuestionBg:
          "Знаете ли защо червените конци и амулетите не пазят дома Ви, а отнемат истинската Божествена закрила?",
        loopEndingHintBg:
          "Споделете това с близките си още днес — защото малцина осъзнават откъде всъщност идва истинската защита...",
      },
      {
        variantKey: "B",
        angleLabelBg: "💎 Мухасаба / Въпрос към сърцето (Доглеждане)",
        targetMetric: "Watch Time & Completion",
        predictedStopRatePct: 79,
        bannerTitleBg: `[${ref}] На Кого всъщност поверявате закрилата си`,
        hookQuestionBg:
          "Когато се страхувате от завист и човешки погледи, в бездушни предмети ли търсите сигурност или в Единствения Творец?",
        loopEndingHintBg:
          "Поставете пълното си упование в Аллах Всевишният още в тази секунда и се запитайте отново...",
      },
      {
        variantKey: "C",
        angleLabelBg: "📌 Пророчески Щит (Магнит за Запазвания)",
        targetMetric: "Saves (Bookmarks)",
        predictedStopRatePct: 82,
        bannerTitleBg: `[${ref}] Истинската защита от завист по Сунната`,
        hookQuestionBg:
          "Искате ли да научите точната пророческа защита срещу завист и уроки, която отнема само 1 минута преди сън?",
        loopEndingHintBg:
          "Съхранете това видео и кажете „Хасбияллаху уа ни'мал уакил“ още тази вечер...",
      },
    ];
  }

  if (/дуа|забав|изпитани|сабр|трудност|болка/i.test(lower)) {
    return [
      {
        variantKey: "A",
        angleLabelBg: "⏳ Божествен Парадокс (Висок Rewatch Loop)",
        targetMetric: "Rewatch Loop",
        predictedStopRatePct: 86,
        bannerTitleBg: `[${ref}] Скритата причина дуата Ви да се забавя`,
        hookQuestionBg:
          "Ами ако забавеният отговор на Вашата дуа всъщност е най-голямата милост и защита от Единствения Творец?",
        loopEndingHintBg:
          "Кажете „Алхамдулиллях аля кулли хал“ и никога не губете надежда, дори когато се чудите...",
      },
      {
        variantKey: "B",
        angleLabelBg: "🤍 Нощно Убежище (Препращане на Близък)",
        targetMetric: "DM Sends",
        predictedStopRatePct: 81,
        bannerTitleBg: `[${ref}] Когато мислите че молитвата Ви не е чута`,
        hookQuestionBg:
          "Уморихте ли се да чакате изход от трудна ситуация, мислейки, че Вашата тиха дуа е останала без отговор?",
        loopEndingHintBg:
          "Препратете това обещание на 1 близък в изпитание, който тази вечер си задава същия въпрос...",
      },
      {
        variantKey: "C",
        angleLabelBg: "📌 3-те Обещани Дара (Магнит за Запазвания)",
        targetMetric: "Saves (Bookmarks)",
        predictedStopRatePct: 78,
        bannerTitleBg: `[${ref}] Трите Божествени отговора на всяка дуа`,
        hookQuestionBg:
          "Знаете ли, че според Сахих Сунната нито 1 чиста дуа не пропада, а носи 1 от 3 велики дара?",
        loopEndingHintBg:
          "Съхранете тези 3 обещания за деня, в който сърцето Ви отново потърси утеха...",
      },
    ];
  }

  if (/ризк|препитани|дълг|пари|изход|тауаккул/i.test(lower)) {
    return [
      {
        variantKey: "A",
        angleLabelBg: "🤍 Обещан Изход (Високи DM Препращания)",
        targetMetric: "DM Sends",
        predictedStopRatePct: 83,
        bannerTitleBg: `[${ref}] Обещаният изход когато не виждате решение`,
        hookQuestionBg:
          "Тревожите ли се за утрешното си препитание, забравяйки Кой го е записал още преди да се родите?",
        loopEndingHintBg:
          "Поверете утрешния си ден на Единствения Творец с „Хасбияллаху уа ни'мал уакил“...",
      },
      {
        variantKey: "B",
        angleLabelBg: "💎 Мухасаба за Таква (Пълно Доглеждане)",
        targetMetric: "Watch Time & Completion",
        predictedStopRatePct: 79,
        bannerTitleBg: `[${ref}] Ключът към берекета който мнозина пропускат`,
        hookQuestionBg:
          "Защо понякога работите без почивка, но берекетът все се изплъзва от ръцете и сърцето Ви?",
        loopEndingHintBg:
          "Съблюдавайте границите на Аллах Всевишният днес и наблюдавайте как се променя животът Ви...",
      },
      {
        variantKey: "C",
        angleLabelBg: "📌 Съкровище за Ризк (Магнит за Запазвания)",
        targetMetric: "Saves (Bookmarks)",
        predictedStopRatePct: 80,
        bannerTitleBg: `[${ref}] Двете причини за благословено препитание`,
        hookQuestionBg:
          "Знаете ли кои 2 духовни ключа в Корана отварят врати на препитание от напълно неочаквано място?",
        loopEndingHintBg:
          "Кажете „Астагфируллах“ от сърце още сега и съхранете това напомняне...",
      },
    ];
  }

  return [
    {
      variantKey: "A",
      angleLabelBg: "💎 Диагностика на сърцето (Топ Доглеждане)",
      targetMetric: "Watch Time & Completion",
      predictedStopRatePct: 83,
      bannerTitleBg: `[${ref}] Защо сърцето Ви губи истинския си покой`,
      hookQuestionBg:
        "Защо усещате необяснима тежест в гърдите си, дори когато външно в живота Ви всичко изглежда наред?",
      loopEndingHintBg:
        "Кажете тихо „Субханаллахи уа бихамдихи“ и почувствайте отговора още преди видеото да започне отначало...",
    },
    {
      variantKey: "B",
      angleLabelBg: "📜 Събуждане за Вечността (Дълбок Размисъл)",
      targetMetric: "Shares & Comments",
      predictedStopRatePct: 79,
      bannerTitleBg: `[${ref}] Истината която забравяме в забързания ден`,
      hookQuestionBg:
        "Колко от земните грижи, за които губите съня си днес, ще имат значение в деня на срещата с Единствения Творец?",
      loopEndingHintBg:
        "Споделете това напомняне за Садака Джария, преди ежедневието отново да Ви разсее...",
    },
    {
      variantKey: "C",
      angleLabelBg: "📌 10-Секундна Сунна Практика (Запазвания)",
      targetMetric: "Saves (Bookmarks)",
      predictedStopRatePct: 81,
      bannerTitleBg: `[${ref}] Кратките слова които съживяват душата`,
      hookQuestionBg:
        "Отделяте ли само 10 секунди на ден за словата, които носят светлина на сърцето и тежат на Везните?",
      loopEndingHintBg:
        "Съхранете това видео за всяка сутрин и вечер и споменете Вашия Господар...",
    },
  ];
}

export interface AudienceQuestionItem {
  id: string;
  viewerQuestionBg: string;
  categoryBadgeBg: string;
  sourcePreference: "quran" | "hadith";
  dalilRefBg: string;
  salafiAnswerAngleBg: string;
  viralPotentialScore: number;
}

export const AUDIENCE_DOUBTS_AND_QUESTIONS_BANK: readonly AudienceQuestionItem[] = [
  {
    id: "qa_1",
    viewerQuestionBg: "Грях ли е да слагаме червени конци на бебета само по традиция и без лошо намерение?",
    categoryBadgeBg: "🛡️ Чист Таухид",
    sourcePreference: "quran",
    dalilRefBg: "Коран 39:38",
    salafiAnswerAngleBg:
      "Обясни с мъдрост и уважение, че привързването на сърцето към конци и амулети против уроки противоречи на чистия Таухид, а пророческата закрила над децата е чрез дуа и сурите Ал-Фаляк и Ан-Нас (Сахих ал-Бухари #3371).",
    viralPotentialScore: 99,
  },
  {
    id: "qa_2",
    viewerQuestionBg: "Приема ли се моята дуа на български език, ако все още не знам арабски?",
    categoryBadgeBg: "🤍 Дуа & Милост",
    sourcePreference: "quran",
    dalilRefBg: "Коран 2:186",
    salafiAnswerAngleBg:
      "Утвърди според учените на Ахл ус-Сунна (Ибн Таймия, Ибн Баз, Ибн Усаймин), че Аллах Всевишният чува всеки глас и разбира всеки език и приема искрената дуа на родния език, като същевременно е прекрасно вярващият постепенно да учи и кратките дуи от Корана и Сунната.",
    viralPotentialScore: 97,
  },
  {
    id: "qa_3",
    viewerQuestionBg: "Може ли Аллах Всевишният да ми прости, ако години наред съм бил далеч от намаза?",
    categoryBadgeBg: "💧 Тауба & Надежда",
    sourcePreference: "quran",
    dalilRefBg: "Коран 39:53",
    salafiAnswerAngleBg:
      "Цитирай величествения призив в Сура Аз-Зумар (39:53) — че Аллах прощава всички грехове при искрено покаяние (Тауба Насуха) и незабавно завръщане към 5-кратния намаз още днес.",
    viralPotentialScore: 98,
  },
  {
    id: "qa_4",
    viewerQuestionBg: "Защо най-добрите и искрени хора често преминават през най-тежките изпитания?",
    categoryBadgeBg: "⏳ Сабр & Кадар",
    sourcePreference: "hadith",
    dalilRefBg: "Сахих ал-Бухари #5645",
    salafiAnswerAngleBg:
      "Разясни чрез Сахих ал-Бухари #5645 и Тирмизи #2396, че изпитанието не е знак за отхвърляне, а пречистване от греховете и издигане по степени в Дженнета за онези, които проявят търпение (Сабр).",
    viralPotentialScore: 96,
  },
  {
    id: "qa_5",
    viewerQuestionBg: "Как да спра лошите и разсейващи мисли по време на намаз?",
    categoryBadgeBg: "🕌 Хушу в Намаза",
    sourcePreference: "hadith",
    dalilRefBg: "Сахих Муслим #2203",
    salafiAnswerAngleBg:
      "Дай точния практически съвет от Сунната (Сахих Муслим #2203) и Ибн ал-Кайим: осъзнаване пред Кого стоим, разбиране на смисъла на Сура Ал-Фатиха и търсене на убежище в Аллах от проклетия шейтан.",
    viralPotentialScore: 95,
  },
  {
    id: "qa_6",
    viewerQuestionBg: "Грях ли е да казвам изрази като „за късмет“ или „да чукна на дърво“ по навик?",
    categoryBadgeBg: "🛡️ Опазване на Езика",
    sourcePreference: "quran",
    dalilRefBg: "Коран 9:51",
    salafiAnswerAngleBg:
      "Обясни, че в Исляма няма сляп късмет, нито дървото може да предпази от вреда — вярващият заменя тези суеверни навици с „Машааллах, ля кууата илля биллях“ и „Ин ша Аллах“.",
    viralPotentialScore: 97,
  },
  {
    id: "qa_7",
    viewerQuestionBg: "Как най-правилно да помогна на починалите си родители според чистата Сунна?",
    categoryBadgeBg: "📜 Праведно Дете",
    sourcePreference: "hadith",
    dalilRefBg: "Сахих Муслим #1631",
    salafiAnswerAngleBg:
      "Посочи автентичните дела от Сунната, които реално достигат до починалите вярващи (без нововъведения): искрена дуа за прошка във всеки намаз и подаване на милостиня (Садака Джария, вода, полезно знание) от тяхно име.",
    viralPotentialScore: 96,
  },
  {
    id: "qa_8",
    viewerQuestionBg: "Кое духовно действие помага най-силно при тежка тревога, дълг и липса на изход?",
    categoryBadgeBg: "🌿 Ризк & Истигфар",
    sourcePreference: "quran",
    dalilRefBg: "Коран 71:10-12",
    salafiAnswerAngleBg:
      "Свържи обещанието в Сура Нух (71:10-12) и Сура Ат-Таляк (65:2-3): постоянният истигфар от сърце, богобоязливостта (Таква) и честното усилие с пълно упование в Твореца.",
    viralPotentialScore: 95,
  },
] as const;

/**
 * Builds a high-retention "Reply to Viewer Comment" studio prompt in 100% Salafi style.
 */
export function buildCommentReplyStudioPrompt(
  viewerQuestionBg: string,
  extraGuidanceBg?: string,
  dalilRefBg?: string,
): string {
  const cleanQ = viewerQuestionBg.trim();
  const refHint = dalilRefBg ? ` Използвай автентичен далил (${dalilRefBg}).` : " Използвай 100% достоверен аят от Корана или хадис от Сахих ал-Бухари / Сахих Муслим.";
  const guidance = extraGuidanceBg ? ` Насока за Салафи Шарха: ${extraGuidanceBg}` : "";
  return `Направи ударно 45-секундно видео във формат „Отговор на зрителски въпрос“ с максимално задържане и 100% ортодоксален Салафитски манхадж. Зрителският въпрос е: „${cleanQ}“. Започни в първата секунда директно със самия въпрос, за да се разпознаят хиляди зрители със същото съмнение.${refHint}${guidance} Завърши с кратко практическо действие по Сунната и безшевен лууп мост към началото.`;
}

export interface SalafiSeriesEpisode {
  episodeNumber: 1 | 2 | 3;
  partLabelBg: string;
  sourcePreference: "quran" | "hadith";
  scriptureRefBg: string;
  bannerTitleBg: string;
  hookPreviewBg: string;
  studioPromptBg: string;
  pinnedCommentBg: string;
}

export interface SalafiMiniSeries {
  id: string;
  seriesTitleBg: string;
  badgeBg: string;
  followerConversionGoalBg: string;
  episodes: [SalafiSeriesEpisode, SalafiSeriesEpisode, SalafiSeriesEpisode];
}

export const SALAFI_VIRAL_MINI_SERIES: readonly SalafiMiniSeries[] = [
  {
    id: "series_tawheed_shield",
    seriesTitleBg: "Сериал 1: Скритите капани пред чистия Таухид",
    badgeBg: "🛡️ Топ Споделяния & Нови Последователи",
    followerConversionGoalBg:
      "Превръща случайните зрители в последователи чрез 3 свързани епизода, които изчистват ежедневието от скрити суеверия.",
    episodes: [
      {
        episodeNumber: 1,
        partLabelBg: "Част 1 от 3",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 39:38",
        bannerTitleBg: "[Коран 39:38] Част 1 Защо предметите не пазят от уроки",
        hookPreviewBg:
          "Част 1: Знаете ли защо амулетите и червените конци не отблъскват нито 1 беда, а рушат чистотата на Таухида?",
        studioPromptBg:
          "Направи Част 1 от 3-частен Салафи сериал на тема: Защо носенето на амулети и червени конци против уроки противоречи на Сура Аз-Зумар (Коран 39:38). В края на actionStep добави интригуващо напомняне зрителят да последва профила за Част 2, където разкриваме опасните ежедневни думи за късмет.",
        pinnedCommentBg:
          "📌 Това е Част 1 от поредицата „Чист Таухид“! Последвайте профила за Част 2 (скритият ширк в думите, които казваме по навик) и напишете „Хасбияллаху уа ни'мал уакил“ 🛡️",
      },
      {
        episodeNumber: 2,
        partLabelBg: "Част 2 от 3",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 9:51",
        bannerTitleBg: "[Коран 9:51] Част 2 Думите по навик които вредят на вярата",
        hookPreviewBg:
          "Част 2: Изричате ли несъзнателно фрази като „за късмет“ или „да чукна на дърво“, забравяйки чие е предопределението?",
        studioPromptBg:
          "Направи Част 2 от 3-частен Салафи сериал на тема: Опазване на езика от суеверни изрази за късмет и чукане на дърво чрез Сура Ат-Тауба (Коран 9:51) — нищо не ни сполетява освен онова, което Аллах Всевишният ни е предписал, и замяната им с „Машааллах“ и „Ин ша Аллах“. Насочи зрителите към Част 3 за пълния пророчески щит.",
        pinnedCommentBg:
          "📌 Част 2 от 3! В Част 3 даваме точния 60-секунден пророчески щит за дома и децата сутрин и вечер — съхранете поредицата 🛡️",
      },
      {
        episodeNumber: 3,
        partLabelBg: "Част 3 от 3",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих ал-Бухари #5017",
        bannerTitleBg: "[Сахих ал-Бухари #5017] Част 3 Пълният щит по Сунната за дома Ви",
        hookPreviewBg:
          "Част 3: Ето как Пратеникът на Аллах ﷺ е защитавал себе си и семейството си всяка вечер без амулети и талисмани!",
        studioPromptBg:
          "Направи финалната Част 3 от Салафи сериала на тема: Пълната автентична защита по Сунната (Сахих ал-Бухари #5017) — четенето на Аят ал-Курси и трикратните сури Ал-Ихляс, Ал-Фаляк и Ан-Нас с пълно упование в Единствения Творец.",
        pinnedCommentBg:
          "📌 Сахих ал-Бухари #5017: Пратеникът на Аллах ﷺ всяка нощ преди сън събирал дланите си, духвал в тях и четял Сура Ал-Ихляс, Сура Ал-Фаляк и Сура Ан-Нас, след което ги прокарвал по тялото си три пъти.\n\n💬 Съхранете това видео и вижте Част 1 и Част 2 в профила ни, за да споделите пълното знание със семейството си 🤍",
      },
    ],
  },
  {
    id: "series_heart_medicine",
    seriesTitleBg: "Сериал 2: Изцеление на сърцето (по Ибн ал-Кайим & Ас-Са'ди)",
    badgeBg: "💎 100% Доглеждане & Дълбока Връзка",
    followerConversionGoalBg:
      "Изгражда огромен авторитет и лоялна аудитория сред търсещите духовен покой и смисъл.",
    episodes: [
      {
        episodeNumber: 1,
        partLabelBg: "Част 1 от 3",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 13:28",
        bannerTitleBg: "[Коран 13:28] Част 1 Трите признака на умореното сърце",
        hookPreviewBg:
          "Част 1: Усещате ли тиха празнота в гърдите си, която нито почивката, нито телефонът могат да излекуват?",
        studioPromptBg:
          "Направи Част 1 от 3-частен Салафи сериал за лечение на сърцето чрез Коран 13:28 и методологията на Ибн ал-Кайим: защо отдалечаването от споменаването на Аллах Всевишният носи духовна умора и разсеяност.",
        pinnedCommentBg:
          "📌 Част 1/3 — Свещеният Коран 13:28: „Наистина, при споменаването на Аллах сърцата намират покой.“\n\n💬 Последвайте за Част 2 — как сравнението с чуждия живот в Дуня отнема благодарността 🤍",
      },
      {
        episodeNumber: 2,
        partLabelBg: "Част 2 от 3",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих Муслим #2963",
        bannerTitleBg: "[Сахих Муслим #2963] Част 2 Навикът който краде покоя на душата",
        hookPreviewBg:
          "Част 2: Сравнявате ли неволно своя живот с чуждите витрини в социалните мрежи, губейки радостта от Вашите блага?",
        studioPromptBg:
          "Направи Част 2 от Салафи сериала за сърцето чрез Сахих Муслим #2963: заповедта на Пратеника ﷺ по земните въпроси да гледаме към онези, които имат по-малко от нас, за да не омаловажаваме огромните милости на Аллах Всевишният към нас.",
        pinnedCommentBg:
          "📌 Сахих Муслим #2963 — Пратеникът на Аллах ﷺ казва: „Когато някой от вас погледне към онзи, който е предпочетен над него по имущество и външност, нека погледне към онзи, който е под него.“\n\n💬 Кажете „Алхамдулиллях“ за благата си днес 🌿",
      },
      {
        episodeNumber: 3,
        partLabelBg: "Част 3 от 3",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих ал-Бухари #6502",
        bannerTitleBg: "[Сахих ал-Бухари #6502] Част 3 Пътят към Божествената обич",
        hookPreviewBg:
          "Част 3: Знаете ли с кое точно дело вярващият се приближава най-силно до обичта на Аллах Всевишният?",
        studioPromptBg:
          "Направи кулминационната Част 3 от Салафи сериала чрез величествения Хадис Кудси в Сахих ал-Бухари #6502: рабът се приближава най-много до Аллах чрез задължителните предписания (фарз намазите навреме), а след това чрез доброволните праведни дела (сунна и зикр).",
        pinnedCommentBg:
          "📌 Сахих ал-Бухари #6502 — Аллах Всевишният казва в Хадис Кудси: „Моят раб не се приближава до Мен с нищо по-любимо за Мен от онова, което съм му предписал като задължение; и Моят раб продължава да се приближава до Мен с доброволните дела, докато не го обикна.“\n\n💬 Съхранете поредицата 💎",
      },
    ],
  },
  {
    id: "series_dua_secrets",
    seriesTitleBg: "Сериал 3: Тайните на приетата Дуа",
    badgeBg: "📌 Магнит за Запазвания (Saves ×4)",
    followerConversionGoalBg:
      "Всеки епизод дава конкретно знание за дуата, което хората запазват в колекция (Favorites).",
    episodes: [
      {
        episodeNumber: 1,
        partLabelBg: "Част 1 от 3",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих Муслим #482",
        bannerTitleBg: "[Сахих Муслим #482] Част 1 Моментът в който сте най-близо до Аллах",
        hookPreviewBg:
          "Част 1: Знаете ли в коя точна секунда от деня Вие се намирате най-близо до Господаря на световете?",
        studioPromptBg:
          "Направи Част 1 от Салафи сериала „Тайните на приетата Дуа“ чрез Сахих Муслим #482: „Най-близо е рабът до своя Господ, когато е в земния поклон (суджуд) — затова умножете дуата в него!“.",
        pinnedCommentBg:
          "📌 Сахих Муслим #482 — Пратеникът на Аллах ﷺ казва: „Рабът е най-близо до своя Господар, когато е в земен поклон (суджуд), затова умножете дуата в него.“\n\n💬 Последвайте за Част 2 🕌",
      },
      {
        episodeNumber: 2,
        partLabelBg: "Част 2 от 3",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 21:87",
        bannerTitleBg: "[Коран 21:87] Част 2 Молитвата от мрака която отваря изход",
        hookPreviewBg:
          "Част 2: Защо дуата на пророка Юнус (мир нему) се превърна в ключ за избавление на всеки изпаднал в беда вярващ?",
        studioPromptBg:
          "Направи Част 2 от Салафи сериала чрез Сура Ал-Анбия (Коран 21:87): „Няма друг бог, достоен за поклонение, освен Теб! Пречист си Ти! Наистина аз бях от угнетителите!“ — как съчетаването на чист Таухид, възхвала и признаване на собствената слабост отваря Божествения отговор.",
        pinnedCommentBg:
          "📌 Част 2/3: „Ля иляха илля Анта, Субханака инни кунту миназ-залимин“ — съхранете я и я казвайте при всяка тревога 🤍",
      },
      {
        episodeNumber: 3,
        partLabelBg: "Част 3 от 3",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих Муслим #2735",
        bannerTitleBg: "[Сахих Муслим #2735] Част 3 Грешката която спира отговора на дуата",
        hookPreviewBg:
          "Част 3: Искали ли сте нещо в дуа и сте си помислили, че тя остава без отговор?",
        studioPromptBg:
          "Направи Част 3 от Салафи сериала чрез Сахих Муслим #2735: предупреждението на Пратеника ﷺ да не се отказваме от дуата поради нетърпение и да не казваме „Молих се и не видях да ми се откликва“, защото отчаянието прекъсва отговора.",
        pinnedCommentBg:
          "📌 Сахих Муслим #2735 — Пратеникът на Аллах ﷺ казва: „На раба продължава да му се откликва, стига да не моли за грях или за прекъсване на роднинските връзки и стига да не проявява нетърпение — да казва: Молих се и молих се, но не видях да ми се откликва — и тогава се отчайва и изоставя дуата.“\n\n💬 Препратете това видео на човек, който очаква отговор на своята дуа ⏳",
      },
    ],
  },
  {
    id: "series_akhirah_shade",
    seriesTitleBg: "Сериал 4: Пътуването към Вечността & Сянката на Трона",
    badgeBg: "📜 Ударно Доглеждане & Размисъл",
    followerConversionGoalBg:
      "Силни есхатологични хадиси от Сахих ал-Бухари и Муслим, които спират скрола на всяка възрастова група.",
    episodes: [
      {
        episodeNumber: 1,
        partLabelBg: "Част 1 от 3",
        sourcePreference: "quran",
        scriptureRefBg: "Коран 103:1-3",
        bannerTitleBg: "[Коран 103:1-3] Част 1 Единствената защита от загубата на времето",
        hookPreviewBg:
          "Част 1: Защо имам аш-Шафи'и казва, че дори само тази кратка сура от 3 аята е достатъчно предупреждение за хората?",
        studioPromptBg:
          "Направи Част 1 от Салафи сериала за Вечността чрез Сура Ал-Аср (Коран 103:1-3) и 4-те стълба на спасението според праведните предци: вяра (знание), праведни дела, взаимно напътване към истината и търпение в това.",
        pinnedCommentBg:
          "📌 Част 1/3! Всяка изминала минута е част от нашия земен капитал — последвайте за Част 2 (делата, които светят след последния дъх) 📖",
      },
      {
        episodeNumber: 2,
        partLabelBg: "Част 2 от 3",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих Муслим #1631",
        bannerTitleBg: "[Сахих Муслим #1631] Част 2 Трите дела след последния ни дъх",
        hookPreviewBg:
          "Част 2: Как Вашата книга с добри дела може да остане отворена десетилетия след края на земния Ви път?",
        studioPromptBg:
          "Направи Част 2 от Салафи сериала чрез Сахих Муслим #1631: Садака Джария, полезното религиозно знание и праведното потомство, което отправя дуа за родителите си.",
        pinnedCommentBg:
          "📌 Сахих Муслим #1631 — Пратеникът на Аллах ﷺ казва: „Когато човек почине, делата му прекъсват освен от три неща: непрекъсната милостиня (садака джария), знание, от което хората извличат полза, или праведно дете, което прави дуа за него.“\n\n💬 Споделете за Садака Джария 📜",
      },
      {
        episodeNumber: 3,
        partLabelBg: "Част 3 от 3",
        sourcePreference: "hadith",
        scriptureRefBg: "Сахих ал-Бухари #660",
        bannerTitleBg: "[Сахих ал-Бухари #660] Част 3 Кои ще бъдат под Божествената сянка",
        hookPreviewBg:
          "Част 3: Искате ли да проверите дали притежавате поне 1 от качествата на хората под Божествената сянка в Съдния ден?",
        studioPromptBg:
          "Направи величествената Част 3 чрез Сахих ал-Бухари #660 за 7-те категории вярващи, които Аллах Всевишният ще приюти под Своята сянка в Деня, когато няма да има друга сянка: младеж, израснал в поклонение, човек, чието сърце е привързано към джамиите, онзи, който споменава Аллах насаме и очите му се насълзяват, и скритата милостиня.",
        pinnedCommentBg:
          "📌 Сахих ал-Бухари #660 — Пратеникът на Аллах ﷺ казва: „Седем души ще приюти Аллах под Своята сянка в Деня, когато няма да има друга сянка освен Неговата: справедливият владетел, младежът, израснал в поклонение пред своя Господ, и човекът, чието сърце е привързано към джамиите.“\n\n💬 Съхранете поредицата 🤍",
      },
    ],
  },
] as const;

export interface TikTokSearchTriggerPack {
  blueSearchPhraseBg: string;
  seoMp4Filename: string;
  commentVelocityRepliesBg: [string, string, string];
}

export function transliterateBgToSeoSlug(input: string): string {
  const map: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z",
    и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
    р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch",
    ш: "sh", щ: "sht", ъ: "u", ь: "y", ю: "yu", я: "ya", ы: "i", э: "e",
  };
  let out = "";
  for (const ch of String(input || "").toLowerCase()) {
    if (map[ch]) out += map[ch];
    else if (/[a-z0-9]/.test(ch)) out += ch;
    else out += "-";
  }
  return out
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 68)
    .replace(/-$/g, "");
}

/**
 * Generates TikTok Search 2026 & Google Video SEO triggers (Blue Search Bar Link target + exact topic SEO MP4 filename + 3 high-velocity comment replies).
 */
export function generateTikTokSearchTriggerPack(params: {
  title: string;
  explanation?: string;
}): TikTokSearchTriggerPack {
  const corpus = `${params.title || ""} ${params.explanation || ""}`.toLowerCase();

  let blueSearchPhraseBg = "покой на сърцето в исляма";
  let fallbackSlug = "pokoi-na-surceto-koran-i-sunna";

  if (/урок|завист|амулет|конци|суевер|рукя/i.test(corpus)) {
    blueSearchPhraseBg = "защита от уроки и завист по сунната";
    fallbackSlug = "zashtita-ot-uroki-i-zavist-po-sunnata";
  } else if (/дуа|забав|закъсн|сабр|изпитани/i.test(corpus)) {
    blueSearchPhraseBg = "защо се забавя дуата в исляма";
    fallbackSlug = "zashto-se-zabavya-duata-v-islyama";
  } else if (/курси|след\s+намаз/i.test(corpus)) {
    blueSearchPhraseBg = "аят ал курси след всеки намаз";
    fallbackSlug = "ayat-al-kursi-sled-vseki-namaz";
  } else if (/ризк|препитани|дълг|изход/i.test(corpus)) {
    blueSearchPhraseBg = "дуа за ризк и берекет в исляма";
    fallbackSlug = "dua-za-rizk-i-bereket-v-islyama";
  } else if (/петък|джум|кахф|салават/i.test(corpus)) {
    blueSearchPhraseBg = "петъчна сунна сура ал кахф и дуа";
    fallbackSlug = "petuchna-sunna-sura-al-kahf-i-dua";
  } else if (/нощ|събуд|тахаджуд/i.test(corpus)) {
    blueSearchPhraseBg = "последната третина на нощта дуа";
    fallbackSlug = "poslednata-tretina-na-noshtta-dua";
  } else if (/прошк|тауб|истигфар/i.test(corpus)) {
    blueSearchPhraseBg = "покаяние тауба и истигфар в исляма";
    fallbackSlug = "pokayanie-tauba-i-istigfar-v-islyama";
  } else if (/намаз|салят|зекят|шахад|стълб/i.test(corpus)) {
    blueSearchPhraseBg = "стълбовете на исляма намаз и зекят";
    fallbackSlug = "stulbovete-na-islyama-namaz-i-zekyat";
  }

  const dynamicSlug = transliterateBgToSeoSlug(params.title || "");
  const slug = dynamicSlug.length >= 12 ? dynamicSlug : fallbackSlug;

  return {
    blueSearchPhraseBg,
    seoMp4Filename: `${slug}.mp4`,
    commentVelocityRepliesBg: [
      `Амин! Аллах Всевишният да дари сърцето и дома Ви с истински покой и берекет 🤍 (${blueSearchPhraseBg})`,
      `Джазакаллаху хайран! Нека това напомняне бъде Садака Джария за всеки, който го съхрани и сподели с близък 🌿`,
      `Прекрасно напомняне — истинската сила е единствено в чистия Таухид и достоверната Сунна на Пратеника ﷺ 📖`,
    ],
  };
}

export interface VideoAnalyticsDiagnosis {
  explosionIndex: number; // 0 - 100
  currentWaveLabelBg: string;
  primaryBottleneckBg: string;
  exactActionFixBg: string;
  metricsSummary: {
    watchRatioPct: number;
    engagementShareSavePct: number;
  };
}

/**
 * Interactive TikTok/Reels Algorithm Wave Calculator: diagnoses why a video stopped at X views
 * and prescribes the exact Salafi + Pro-Marketing adjustment.
 */
export function diagnoseVideoMetrics(params: {
  views: number;
  durationSec: number;
  avgWatchSec: number;
  completionRatePct: number;
  savesAndSharesCount: number;
}): VideoAnalyticsDiagnosis {
  const views = Math.max(1, Number.isFinite(params.views) ? params.views : 300);
  const dur = Math.max(15, Number.isFinite(params.durationSec) && params.durationSec > 0 ? params.durationSec : 45);
  const avgWatch = Math.max(0, Number.isFinite(params.avgWatchSec) ? params.avgWatchSec : 18);
  const comp = Math.max(0, Math.min(100, Number.isFinite(params.completionRatePct) ? params.completionRatePct : 28));
  const savesShares = Math.max(0, Number.isFinite(params.savesAndSharesCount) ? params.savesAndSharesCount : 5);

  const watchRatioPct = Math.round((avgWatch / dur) * 100);
  const engagementShareSavePct = Number(((savesShares / views) * 100).toFixed(2));

  let score = 0;
  score += Math.min(40, Math.round((comp / 55) * 40));
  score += Math.min(35, Math.round((watchRatioPct / 85) * 35));
  score += Math.min(25, Math.round((engagementShareSavePct / 3.0) * 25));
  const explosionIndex = Math.max(10, Math.min(100, score));

  let currentWaveLabelBg = "Вълна 1: Тестов пул (200 – 900 гледания)";
  if (explosionIndex >= 82) {
    currentWaveLabelBg = "Вълна 3–4: Вирална експлозия (25 000 – 250 000+ гледания)";
  } else if (explosionIndex >= 62) {
    currentWaveLabelBg = "Вълна 2: Разширен алгоритмичен пул (2 500 – 15 000 гледания)";
  }

  let primaryBottleneckBg = "Отличен баланс — продължете със следваща част (Част 2) по същата тема!";
  let exactActionFixBg =
    "Пуснете видео-отговор на най-харесвания коментар под това видео до 24 часа, за да удвоите вълната.";

  if (avgWatch < 9 || watchRatioPct < 35) {
    primaryBottleneckBg = "Срив в първите 2–4 секунди (Слаба кука или бавен увод)";
    exactActionFixBg =
      "Използвайте A/B Лабораторията за куки: сменете заглавието в горния банер с 5–6 думи въпрос/парадокс и вкарайте свещения Далил преди 7-мата секунда.";
  } else if (comp < 38 && dur > 55) {
    primaryBottleneckBg = "Видеото е твърде дълго и губи зрителите след 35-тата секунда";
    exactActionFixBg =
      "Скъсете сценария в златния интервал 38–48 секунди (100–120 думи) и използвайте Безшевния Лууп Мост в края вместо дълъг финал.";
  } else if (engagementShareSavePct < 1.8) {
    primaryBottleneckBg = "Високо гледане, но нисък процент Запазвания и Споделяния (< 2%)";
    exactActionFixBg =
      "Включете незабавно Първия Закачен Коментар с конкретна кратка дуа/рецепта по Сунната и редувайте с темите „Чист Таухид срещу суеверията“ (вторник/четвъртък).";
  }

  return {
    explosionIndex,
    currentWaveLabelBg,
    primaryBottleneckBg,
    exactActionFixBg,
    metricsSummary: {
      watchRatioPct,
      engagementShareSavePct,
    },
  };
}

export const SALAFI_PROFILE_BIO_AND_PINNED_MATRIX = {
  biosBg: [
    "📖 Коран & Достоверна Сунна (по разбирането на праведните предци)\n🤍 Ежедневен лек за сърцето • Чист Таухид\n📌 Съхрани и сподели за Садака Джария ⬇️",
    "🕌 Истински Ислям без суеверия и нововъведения\n📜 Верифицирани аяти и Сахих хадиси на български\n🌿 Нови напомняния всеки ден в 14:00 и 20:15 ч.",
  ],
  pinnedTop3StrategyBg: [
    {
      pinSlot: "Закачено Видео №1 (Горе Вляво — Доверие & Мисия)",
      roleBg: "Чист Таухид Манифест",
      recommendationBg:
        "Закачете най-ясния си клип за смисъла на живота и чистия Таухид (напр. Сура Ад-Зарият 51:56 или Коран 13:28), за да разбере всеки нов посетител за 5 сек. каква е каузата на профила.",
    },
    {
      pinSlot: "Закачено Видео №2 (Горе в Средата — Социално Доказателство)",
      roleBg: "Най-споделяният Анти-Ширк / Въпрос Клип",
      recommendationBg:
        "Закачете видеото с най-много коментари и споделяния (напр. истината за уроките, конците и пророческата защита) — високият брой гледания носи моментален авторитет.",
    },
    {
      pinSlot: "Закачено Видео №3 (Горе Вдясно — Магнит за Последователи)",
      roleBg: "Практическо Съкровище по Сунната (Част 1 от Сериал)",
      recommendationBg:
        "Закачете Част 1 от 3-частен сериал (напр. Тайните на приетата Дуа или Аят ал-Курси след намаз), което подтиква посетителя да натисне „Последвай“ и да изгледа останалите видеа.",
    },
  ],
} as const;

export type ViralTrackMode = "dawah" | "commercial_ad";

export interface ViralABHookVariant {
  id: "A_curiosity_question" | "B_contrast_interrupt" | "C_relatable_pain";
  labelBg: string;
  hookLineBg: string;
  visualInterruptCueBg: string;
  seamlessLoopTailBg: string;
  mode: ViralTrackMode;
}

/**
 * A/B Hook Multiplier (Phase 2 P1):
 * Generates 3 distinct 0–2.5s scroll-stopping Halal hooks + Seamless Rewatch Loop tails
 * for either the Da'wah channel (@orhan.islam) or the Nur Pazar store (nurpazar.com),
 * enforcing the strict Salafi wall (0% religious references in commercial_ad mode!).
 */
export function generateViralABHookVariants(params: {
  mode: ViralTrackMode;
  topicOrProductBg: string;
  productType?: "perfume" | "rug" | "combo";
  pricing?: NurPazarPricingSnapshot;
}): ViralABHookVariant[] {
  const cleanSubject = String(params.topicOrProductBg || "").trim() || (
    params.mode === "dawah" ? "покоя на сърцето" : "Al-Rehab Choco Musk 6 ml"
  );

  if (params.mode === "commercial_ad") {
    const snap = params.pricing || NUR_PAZAR_STATIC_PRICING;
    const perfPrice = snap.byType.perfume.priceEur;
    const rugPrice = snap.byType.rug.priceEur;
    const extraDisc = snap.extraItemDiscountEur;
    const extraDiscShort = formatEurShort(extraDisc);
    const extraDiscWords = eurToBulgarianWords(extraDisc);
    const perfExtraShort = formatEurShort(Math.max(0.5, perfPrice - extraDisc));
    const isRug = params.productType === "rug" || /килим|сеждаде|кадиф|паркет/i.test(cleanSubject);
    if (isRug) {
      return [
        {
          id: "A_curiosity_question",
          labelBg: "Вариант A — Директен въпрос (Висок 3s Hold)",
          hookLineBg: "Писна ли ти обикновеното килимче да се плъзга по паркета при всяка стъпка?",
          visualInterruptCueBg: "0.0–0.4s: Бърз close-up на подхлъзване по паркета + комикс бадж „Пак ли?!“",
          seamlessLoopTailBg: "И следващия път, когато тънкото килимче се събере под краката ти — запитай се...",
          mode: "commercial_ad",
        },
        {
          id: "B_contrast_interrupt",
          labelBg: "Вариант B — Визуален контраст (Split-Screen)",
          hookLineBg: "Ето разликата между обикновена тънка постилка и кадифен килим със силиконови точки.",
          visualInterruptCueBg: "0.0–0.4s: Рязко разгъване на кремавия кадифен килим + macro zoom към силиконовите точки",
          seamlessLoopTailBg: "А когато видиш колко стабилно стои на гладък паркет, веднага разбираш...",
          mode: "commercial_ad",
        },
        {
          id: "C_relatable_pain",
          labelBg: `Вариант C — Сметка & Пакетна отстъпка (−${extraDiscShort})`,
          hookLineBg: `Знаеш ли как кадифеният килим и любимият аромат ти свалят още ${extraDiscWords} в количката?`,
          visualInterruptCueBg: `0.0–0.4s: Анимиран ценови чип с дървен клик: ${formatEurShort(rugPrice)} → −${extraDiscShort} за всеки следващ продукт`,
          seamlessLoopTailBg: "Затова повечето хора не спират само на един продукт, а веднага проверяват...",
          mode: "commercial_ad",
        },
      ];
    }

    return [
      {
        id: "A_curiosity_question",
        labelBg: "Вариант A — Тестът на 20-тата минута (Висок 3s Hold)",
        hookLineBg: "Защо ароматът на скъпия спиртен спрей изчезва само двадесет минути след като излезеш?",
        visualInterruptCueBg: "0.0–0.4s: Героят пръска голям спрей в облак спирт + рязък zoom към часовника",
        seamlessLoopTailBg: "И следващия път, когато се чудиш къде изчезна ароматът ти още до вратата...",
        mode: "commercial_ad",
      },
      {
        id: "B_contrast_interrupt",
        labelBg: "Вариант B — Джобен формат vs Тежка бутилка",
        hookLineBg: "Спри да носиш тежка стъклена бутилка, когато 6 милилитра чисто масло влизат във всеки джоб.",
        visualInterruptCueBg: "0.0–0.4s: Джобът увисва комично от тежко шише → изваждане на елегантен 6 ml рол-он",
        seamlessLoopTailBg: "И щом веднъж усетиш удобството на компактния рол-он без алкохол...",
        mode: "commercial_ad",
      },
      {
        id: "C_relatable_pain",
        labelBg: `Вариант C — Сметката в количката (−${extraDiscShort})`,
        hookLineBg: "Знаеш ли защо никой не поръчва само един аромат от Нур Пазар?",
        visualInterruptCueBg: `0.0–0.4s: Калкулатор на живо: 1-ви ${formatEurShort(perfPrice)} → 2-ри ${perfExtraShort} (−${extraDiscShort}) → 3-ти ${perfExtraShort}!`,
        seamlessLoopTailBg: `А когато видиш как цената пада с по ${extraDiscWords} за всеки следващ продукт...`,
        mode: "commercial_ad",
      },
    ];
  }

  // Da'wah track (@orhan.islam) — 100% Salafi Muhasabah & Authentic Truth-Gap
  const safeTopic = sanitizeTheologicalRespect(cleanSubject);
  return [
    {
      id: "A_curiosity_question",
      labelBg: "Вариант A — Мухасаба Въпрос (Watch Time)",
      hookLineBg: `Защо сърцето ти губи покой за ${safeTopic}, дори когато външно всичко изглежда наред?`,
      visualInterruptCueBg: "0.0–0.4s: Нощни облаци се разкъсват от златен лъч + безлик силует спира в профил",
      seamlessLoopTailBg: "И точно затова, когато отново усетиш необяснима тежест в гърдите си, си спомни...",
      mode: "dawah",
    },
    {
      id: "B_contrast_interrupt",
      labelBg: "Вариант B — Отрезвяващ Контраст (Shares)",
      hookLineBg: `Повечето хора търсят решение за ${safeTopic} навсякъде, освен там, където го е поставил Създателят.`,
      visualInterruptCueBg: "0.0–0.4s: Herk comparison_split карта (Временна суета vs Вечен покой) + дълбок вятър",
      seamlessLoopTailBg: "Защото в мига, в който обърнеш сърцето си към Единствения Творец, разбираш...",
      mode: "dawah",
    },
    {
      id: "C_relatable_pain",
      labelBg: "Вариант C — Съкровище от Сунната (Saves 7%+)",
      hookLineBg: `Запази това кратко напомняне за ${safeTopic} — отнема секунди, но носи огромен покой.`,
      visualInterruptCueBg: "0.0–0.4s: Отворен Мусхаф на дървено рахле под издигащи се златни прашинки (Sacred Lock)",
      seamlessLoopTailBg: "И всеки път, когато ежедневието те притисне, върни се към тези думи...",
      mode: "dawah",
    },
  ];
}

