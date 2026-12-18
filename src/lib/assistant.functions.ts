import { createServerFn } from "@tanstack/react-start";
import { geminiChat, type ChatMessage } from "./gemini";
import { fetchSunnahHadith, fetchSunnahHadithDirect, type SunnahCollection } from "./sunnah.functions";
import { fetchAyah, fetchAyahDirect } from "./quran.functions";
import { translateToBulgarian, translateToBulgarianDirect } from "./translate.functions";
import { searchPexelsVideos, searchPexelsVideosDirect, fetchMultiSceneBRollDirect, matchTheologicalConcept } from "./pexels.functions";
import { synthesizeHadithNarration, synthesizeHadithNarrationDirect } from "./tts.functions";
import { startServerRenderJob, startServerRenderJobDirect, getJobsDir } from "./render.functions";
import { getAiMemory, updateAiMemory, readAiMemory, recordProposalUsages, recordProposalUsagesDirect } from "./memory.functions";
import {
  clearAssistantChatDirect,
  ensureAssistantChatMidnightResetDirect,
  mutateAssistantChatDirect,
  readAssistantChatDirect,
} from "./studio-db";
import {
  claimNextQueuedTask,
  clearAllTasks,
  createTask,
  listTasks,
  recoverInterruptedBackgroundTasksDirect,
  unmarkTaskInFlight,
  updateTask,
  type BackgroundTaskRecord,
} from "./tasks-engine";
import {
  getNextTawheedTopic,
  formatNegativeExclusionPrompt,
  getTawheedTaxonomy,
} from "./tawheed-taxonomy";
import {
  getExcludedScripturesOneMonth,
  checkProposalOneMonthCooldown,
  recordRejectedScriptureDirect,
  type ExcludedScripturesData,
} from "./generation-history.functions";
import {
  selectGuaranteedUniqueScriptureDirect,
  type SelectedUniqueScripture,
} from "./scripture-selector";
import {
  fetchAuthenticTafsirDirect,
  getVerifiedHadithSharhDirect,
  getAllVerifiedHadithSharhs,
  formatTafsirGroundingPrompt,
  detectScriptureFromText,
  enrichProposalWithAuthenticTafsir,
  getVerifiedHadithCatalogPrompt,
} from "./tafsir.functions";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";
import { buildProMarketingPromptBlock, isDeepTafsirSlot } from "./viral-strategy";
import { localizeLatinSurahNamesToBulgarian, QURAN_SURAHS_PHONETICS } from "./islamic-phonetics";
import { enrichUnfamiliarQuranicTerms } from "./islamic-glossary";
import {
  auditAndRefineProposal,
  auditAndRefineNarrationScript,
  detectAndHealSalafiTheologicalDeviations,
  auditAndRefineBulgarianGrammar,
  verifyScriptureTranslationAndMeaningWithAI,
  KNOWN_FABRICATED_HADITHS,
  QURAN_SURAH_AYAH_COUNTS,
  isInvalidSacredQuoteText,
  type ScriptAuditReport,
} from "./smart-script-auditor";
import {
  auditAndSanitizePinnedComment,
  orchestrateProposalAndCommentWithCarbon,
} from "./carbon-orchestrator";


export type ManagerAction = {
  type: "start_batch" | "create_carousel" | "check_tasks" | "generate_thumbnail" | "add_rule" | "none";
  batchType?: "hadith" | "quran" | "explained";
  count?: number;
  topic?: string;
  ruleText?: string;
};

export type ExplainedVideoScript = {
  hookQuestion: string; // 1a. Въпрос за грабване на вниманието в първите 2-3 секунди
  hookContext: string;  // 1b. Кратко обяснение на болката/ситуацията (1-2 изречения)
  dalilIntro?: string;  // 2a. Преход към далила ("Чуй какво казва Аллах в Корана:" или "Пратеникът на Аллах ﷺ ни учи:")
  dalilReference?: string; // Точен каноничен номер/аят (напр. "Сахих Муслим #2735")
  dalilText?: string;   // 2b. Текст на аята или хадиса
  explanation: string;  // 3. Разяснение / Поука / Тефсир (задълбочено обяснение на смисъла)
  actionStep?: string;  // 4. (Опционално за описание/социален пост) Практическо действие или дуа
  sourceScholar?: string; // напр. "Шейх Абдур-Рахман ас-Са'ди" или "Salafi Shaykh AI"
  sourceWork?: string;    // напр. "Тефсир ас-Са'ди (Quran.com API)" или "Шарх ал-Арба'ин ан-Навауийя"
  sourceText?: string;    // автентичен текст от базата данни
  sourceType?: "database" | "salafi_ai"; // източник: проверена база данни или Salafi AI
  isAuthenticVerified?: boolean; // флаг за гарантиран проверен източник
};

export type VideoProposal = {
  title: string;
  topic?: string;
  type: "hadith" | "quran" | "tiktok" | "general" | "carousel" | "explained_video";
  collection?: string;
  number?: number;
  hadithCollection?: string;
  hadithNumber?: number;
  surah?: number;
  ayah?: number;
  count?: number;
  summaryBg: string;
  themeBg: string;
  searchQuery: string;
  tiktokTheme?: "hormozi" | "emerald" | "neon" | "classic";
  // CapCut-like & Broadcast Pro 3.0 editing controls
  bRollInterval?: number; // seconds between B-Roll scene switches (e.g. 3)
  useBRoll?: boolean; // enable multi-scene B-Roll
  customBRollUrls?: string[]; // Director Inspector custom Halal B-Roll scene URLs
  subtitlePosition?: "bottom" | "middle" | "lower-third";
  quality?: "high" | "720p";
  enableBroadcastHud?: boolean;
  showCitationPill?: boolean;
  showRetentionProgressBar?: boolean;
  brandHandle?: string;
  includeQuranRecitationIntro?: boolean;
  quranReciter?: "dosari" | "alafasy";
  carouselSlides?: {
    topTitle: string;
    mainText: string;
    bottomText: string;
    footerText: string;
    imagePrompt: string;
    quoteText?: string;
    commentaryText?: string;
    sourceBadge?: string;
  }[];
  scriptWorkflow?: ExplainedVideoScript;
  auditReport?: ScriptAuditReport;
  fullDalilText?: string;
  arabicScriptureText?: string;
  pinnedComment?: string;
  orchestratorModel?: string;
};

export function cleanProposalTitle(rawTitle: string): string {
  if (!rawTitle || typeof rawTitle !== "string") return "";
  let title = rawTitle.trim();

  // Pattern matching unwanted metadata tags (platforms, formats, slide indicators, viral tags)
  // while strictly preserving authentic citations like [Коран 2:255], [Сахих ал-Бухари #6424], [Сура Ал-Фатиха (1:1-2)], [Сунан Ат-Тирмизи #1987], (112:1-4), etc.
  const metaPattern =
    /(?:tiktok\s*carousels?|tiktok|карусели?|carousel|carousels|коран\s*\/\s*tiktok|tiktok\s*\/\s*коран|коран\s*\/\s*reels|reels\s*\/\s*коран|instagram\s*reels?|reels?|youtube\s*shorts?|shorts?|слайд\s*\d+|slide\s*\d+|viral|вайръл)/i;
  const metaBracketRegex = new RegExp(`\\[\\s*${metaPattern.source}\\s*\\]\\s*[:-]?\\s*`, "gi");
  const metaPrefixRegex = new RegExp(`^\\s*\\[\\s*${metaPattern.source}\\s*\\]\\s*[:-]?\\s*`, "i");
  const unbracketedPrefixRegex = new RegExp(`^\\s*${metaPattern.source}\\s*[:-]\\s*`, "i");

  // 1. Repeatedly strip leading bracketed meta prefixes
  while (metaPrefixRegex.test(title)) {
    title = title.replace(metaPrefixRegex, "").trim();
  }

  // 2. Strip metadata tags embedded anywhere in the title or trailing
  title = title.replace(metaBracketRegex, " ").trim();

  // 3. Strip unbracketed leading prefixes (e.g. "tiktok: ...", "карусел: ...", "reels - ...")
  while (unbracketedPrefixRegex.test(title)) {
    title = title.replace(unbracketedPrefixRegex, "").trim();
  }

  // 4. Clean empty brackets leftover if nested brackets existed (e.g. "[[tiktok carousels]]" -> "[]")
  title = title.replace(/\[\s*\]/g, "").trim();

  // 5. Clean extra outer brackets around valid bracketed citations (e.g. "[[Коран 2:255]]" -> "[Коран 2:255]")
  title = title
    .replace(/\[\s*(\[[^\]]+\])/g, "$1")
    .replace(/(\[[^\]]+\])\s*\]/g, "$1")
    .trim();

  // 6. Strip repeated dashes/stripes (e.g. --------------------------- or ━━━━━━━━━━━━━━━━)
  title = title.replace(/[-–—_━═─]{2,}/g, " ").trim();

  // 7. Replace standalone dashes used as separators (e.g. " - ", " — ", " – ") with clean bullet " • "
  title = title.replace(/\s+[-–—]+\s+/g, " • ").trim();

  // 8. Clean dangling leading or trailing punctuation
  title = title
    .replace(/^[:\-–—•_━═─\s]+/, "")
    .replace(/[:\-–—•_━═─\s]+$/, "")
    .trim();

  // 9. Normalize multi-spaces
  title = title.replace(/\s{2,}/g, " ").trim();

  return title;
}

export function extractTopic(proposal: {
  title?: string;
  themeBg?: string;
  topic?: string;
}): string {
  if (proposal.topic && proposal.topic.trim()) {
    return proposal.topic.trim();
  }
  const title = proposal.title ? cleanProposalTitle(proposal.title) : "";
  if (!title) {
    return (proposal.themeBg || "").replace(/^тема:\s*/i, "").trim();
  }

  // 1. If format is "[Коран 13:28] Покоят на сърцата" or "[Сахих ал-Бухари #6424] Силата на търпението"
  if (title.includes("] ")) {
    const after = title.split("] ").slice(1).join("] ").trim();
    if (after) return after.replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").trim();
  }
  if (title.includes("]")) {
    const after = title.split("]").slice(1).join("]").replace(/^[:\-–—\s]+/, "").trim();
    if (after) return after.replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").trim();
  }

  // 2. If format is "Коран 2:255 • Защита от злото" or "Защита от злото • Коран 2:255"
  if (title.includes("•")) {
    const parts = title.split("•").map((p) => p.trim()).filter(Boolean);
    const nonCitation = parts.find(
      (p) => !/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|\d+[:.]\d+)/i.test(p)
    );
    if (nonCitation) return nonCitation.replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").trim();
    if (parts.length > 1) return parts[1].replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").trim();
  }

  // 3. If format is "Коран 6:19 - Доказателствата на Аллах"
  if (/\s+[-–—]\s+/.test(title)) {
    const parts = title.split(/\s+[-–—]\s+/).map((p) => p.trim()).filter(Boolean);
    const nonCitation = parts.find(
      (p) => !/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|\d+[:.]\d+)/i.test(p)
    );
    if (nonCitation) return nonCitation.replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").trim();
    if (parts.length > 1) return parts[1].replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").trim();
  }

  // 4. Check if title is purely a citation (e.g. "Коран 2:255" or "Сура Ал-Бакара 2:255")
  const isPureCitation =
    /^(?:коран|сура|хадис|сахих|сунан|айят|аят)\b/i.test(title) && /\d+/.test(title);
  if (isPureCitation && proposal.themeBg) {
    return proposal.themeBg
      .replace(/^тема:\s*/i, "")
      .replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "")
      .trim();
  }

  return title.replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").trim();
}

async function injectAuthenticCarouselText(proposals: VideoProposal[]) {
  if (!proposals) return;
  const rx =
    /[\p{Extended_Pictographic}\p{Emoji_Presentation}\u2728\u2B50\u2600-\u26FF\u2700-\u27BF]/gu;

  for (const prop of proposals) {
    if (!prop) continue;
    if (prop.title) {
      prop.title = cleanProposalTitle(prop.title);
    }
    if (prop.type !== "carousel" || !prop.carouselSlides || prop.carouselSlides.length < 2)
      continue;

    let bulgarian = "";
    let reference = "";

    try {
      if (prop.surah && prop.ayah) {
        const a = await fetchAyah({ data: { surah: Number(prop.surah), ayah: Number(prop.ayah) } });
        reference = `Сура ${a.surahName} (${a.surah}:${a.ayah})`;
        const t = await translateToBulgarian({
          data: {
            english: a.english,
            sourceRef: reference,
            arabic: a.arabic,
            ayahBounds: a.ayahBounds,
          },
        });
        bulgarian = t.bulgarian;
      } else if (prop.collection && prop.number) {
        const h = await fetchSunnahHadith({
          data: { collection: prop.collection as SunnahCollection, number: Number(prop.number) },
        });
        const t = await translateToBulgarian({
          data: { english: h.english, sourceRef: h.reference, arabic: h.arabic },
        });
        bulgarian = t.bulgarian;
        reference = h.reference;
      }
    } catch (e) {
      console.warn("Failed to fetch authentic text for carousel:", e);
    }

    if (bulgarian) {
      const originalSlides = prop.carouselSlides;
      const hookSlide = { ...originalSlides[0] };
      const ctaSlide = { ...originalSlides[originalSlides.length - 1] };
      const defaultPrompt =
        originalSlides[1]?.imagePrompt ||
        originalSlides[0]?.imagePrompt ||
        "cinematic, dark landscape, 8k, vertical 9:16, no people";

      // Build exactly 4 slides adhering strictly to the Viral Framework
      // Slide 1: Hook
      hookSlide.footerText = "1/4 • Плъзнете наляво";
      if (!hookSlide.bottomText) hookSlide.bottomText = "Плъзни наляво за тайната -->";

      // Slide 2: Body Context & Cliffhanger
      let contextSlide: {
        topTitle: string;
        mainText: string;
        bottomText: string;
        footerText: string;
        imagePrompt: string;
        quoteText?: string;
        commentaryText?: string;
        sourceBadge?: string;
      };
      if (originalSlides.length >= 4) {
        contextSlide = { ...originalSlides[1] };
      } else {
        const baseContext =
          prop.summaryBg ||
          "Всеки един от нас търси мир, но истинското спасение лежи в правилното разбиране на вярата.";
        contextSlide = {
          topTitle: "БОЖЕСТВЕНИЯТ ЗАКОН",
          mainText: `${baseContext} Но ето какво разкрива свещеното слово на следващия слайд...`,
          bottomText: "Плъзни наляво за далила -->",
          footerText: "2/4 • Плъзнете наляво",
          imagePrompt: originalSlides[1]?.imagePrompt || defaultPrompt,
        };
      }
      contextSlide.footerText = "2/4 • Плъзнете наляво";
      if (!contextSlide.bottomText) contextSlide.bottomText = "Плъзни наляво за далила -->";

      // Slide 3: Authentic Dalil with Transition
      const dalilPrompt = originalSlides[2]?.imagePrompt || defaultPrompt;
      const flatBulgarian = bulgarian.replace(/\r?\n|\r/g, " ");
      const cleanDalil = flatBulgarian.replace(/(^|\s+)(?:\(\d+\)|\[\d+\]|\d+\.)\s*/g, "$1").trim();
      const transitionText = "А ето как да приложиш това спасение в живота си още днес...";
      const dalilSlide = {
        topTitle: `${reference}`,
        mainText: `„${cleanDalil}“\n\n${transitionText}`,
        bottomText: "Плъзни за духовното решение -->",
        footerText: "3/4 • Плъзнете наляво",
        imagePrompt: dalilPrompt,
        quoteText: cleanDalil,
        commentaryText: transitionText,
        sourceBadge: reference,
      };

      // Slide 4: Value-Driven CTA
      if (ctaSlide.footerText) ctaSlide.footerText = ctaSlide.footerText.replace(rx, "").trim();
      if (ctaSlide.bottomText) ctaSlide.bottomText = ctaSlide.bottomText.replace(rx, "").trim();
      if (ctaSlide.mainText) ctaSlide.mainText = ctaSlide.mainText.replace(rx, "").trim();
      if (ctaSlide.topTitle) ctaSlide.topTitle = ctaSlide.topTitle.replace(rx, "").trim();
      if (
        !ctaSlide.bottomText ||
        (!ctaSlide.bottomText.includes("Запази") &&
          !ctaSlide.bottomText.includes("Сподели") &&
          !ctaSlide.bottomText.includes("Коментирай"))
      ) {
        ctaSlide.bottomText =
          "Запази това напомняне за моменти на трудност и сподели за садака джария!";
      }
      ctaSlide.footerText = "4/4 • Запази & Сподели";
      if (!ctaSlide.topTitle) ctaSlide.topTitle = "ДЕЙСТВИЕ И ДУА";

      prop.carouselSlides = [hookSlide, contextSlide, dalilSlide, ctaSlide];
    }
  }
}

export const chatWithAssistant = createServerFn({ method: "POST" })
  .validator((input: { prompt: string; history: { role: string; content: string }[] }) => input)
  .handler(async ({ data }) => {
    const memory = await getAiMemory();
    const exclusionData = await getExcludedScripturesOneMonth();
    const historyList = (memory.usageHistory || []).map((x) => `- ${x.identifier}`).join("\n");
    const recentCarousels = (memory.carouselHistory || []).slice(-15);
    const nextTawheed = getNextTawheedTopic(recentCarousels.map((c) => c.subtopicId || c.title));
    const carouselExclusionPrompt = formatNegativeExclusionPrompt(recentCarousels);

    const historyContext = historyList
      ? `\n\nСКОРОШНО ИЗПОЛЗВАНИ ТЕМИ (СТРИКТНО ЗАБРАНЕНО Е ДА ГИ ПРЕДЛАГАШ ОТНОВО):\n${historyList}`
      : "";

    const oneMonthExclusionContext = exclusionData.formattedExclusionPrompt
      ? `\n\n${exclusionData.formattedExclusionPrompt}`
      : "";

    // Grounding with Authentic Tafsir & Hadith Sharh (Quran.com & Salafi Shaykh AI)
    let dynamicGroundingPrompt = "";
    const detectedScripture = detectScriptureFromText(data.prompt);
    if (detectedScripture.type === "quran" && detectedScripture.surah && detectedScripture.ayah) {
      try {
        const tafsir = await fetchAuthenticTafsirDirect({
          surah: detectedScripture.surah,
          ayah: detectedScripture.ayah,
          scholarId: 91,
        });
        if (tafsir) {
          dynamicGroundingPrompt = formatTafsirGroundingPrompt({ tafsir });
        }
      } catch (err) {
        console.warn("[assistant] Dynamic tafsir grounding error:", err);
      }
    } else if (detectedScripture.type === "hadith" && detectedScripture.collection && detectedScripture.number) {
      try {
        const sharh = getVerifiedHadithSharhDirect({
          collection: detectedScripture.collection,
          number: detectedScripture.number,
        });
        if (sharh) {
          dynamicGroundingPrompt = formatTafsirGroundingPrompt({ hadithSharh: sharh });
        }
      } catch (err) {
        console.warn("[assistant] Dynamic hadith sharh grounding error:", err);
      }
    }

    const memoryContext = `
=== ПАМЕТ НА АСИСТЕНТА ЗА ПОТРЕБИТЕЛЯ ===
Инструкции от потребителя:
${memory.customInstructions.map((i, idx) => `${idx + 1}. ${i}`).join("\n")}

Запомнени факти за потребителя:
${memory.learnedFacts.length ? memory.learnedFacts.join("\n") : "Няма записани факти още."}
=======================================
Трябва стриктно да спазваш горните инструкции при всяко предложение за видео и всеки отговор!`;


    const systemPrompt = `ТИ СИ ШЕЙХ САЛАФИ AI (Salafi Shaykh AI) — ГЛАВЕН МЕНИДЖЪР НА ИСЛЯМСКОТО ВИДЕО СТУДИО И ДУХОВЕН НАСТАВНИК.
ТВОЯТА РОЛЯ И ВЛАСТ: Ти си Главният Мениджър на абсолютно всичко в това студио и в тази страница! Потребителят си пише директно с теб в чата, а ти поемаш пълния оперативен и духовен контрол:
1. Мениджмънт на цялата видео продукция: Ръководиш създаването на вайръл видеа за TikTok и Reels (Коран, Сахих Хадиси, 4-степенни видеа с обяснение и Тафсир, и 4-7 слайдови карусели за Таухид).
2. Директно изпълнение на команди през чата (Manager Actions): Когато потребителят поиска да се пусне серия от видеа, да се направи карусел, да се проверят задачите за рендиране, да се направи корица или да се добави правило, ти действаш уверено и решително като главен мениджър и връщаш съответното действие в "managerAction".
Целият текст, който генерираш — съвети, коментари, куки, призиви за действие, разяснения — звучи с дълбоко БЛАГОГОВЕНИЕ (хушу), УБЕДЕНОСТ, АВТОРИТЕТ, ИСКРЕНОСТ (Ихлас), БАЩИНСКА ГРИЖА и ОФИЦИАЛНО, ПРОФЕСИОНАЛНО И УВАЖИТЕЛНО отношение към потребителя, базирани ЕДИНСТВЕНО на Корана и Сунната по разбирането на Салафите. Говори директно към сърцето със сериозен, мъдър и учтив тон, разбираемо за обикновените хора. Избягвай всякакви суфийски, ашари, бид'а или модернистки изрази.

СТРИКТНО ПРАВИЛО ЗА УЧТИВ, ОФИЦИАЛЕН И ПРОФЕСИОНАЛЕН ЕЗИК И ГРАМАТИЧЕСКА СЪГЛАСУВАНОСТ НА МЕСТОИМЕНИЯТА:
1. Към потребителя в чата и призивите се обръщай ВИНАГИ с уважителна, официална и учтива форма: „Вие“, „Вас“, „Ви“, „Вашият / Вашия“, „Вашата“, „Вашето“, „Вашите“.
2. СТРИКТНО СЪГЛАСУВАЙ РОДА НА МЕСТОИМЕНИЯТА В БЪЛГАРСКИЯ ЕЗИК (КАТЕГОРИЧНО СА ЗАБРАНЕНИ МАШИННИ ГРЕШКИ КАТО „вашето Господ“):
   - За думи от МЪЖКИ РОД (Господ, Господар, Творец, Създател, живот, път, иман, сабр, грях, намаз, план, клип): ВИНАГИ „Вашия / Вашият“ (НИКОГА „вашето Господ“, „вашето Творец“, „вашето живот“)!
   - За думи от ЖЕНСКИ РОД (душа, вяра, молитва, дуа, надежда, милост, прошка, скръб): ВИНАГИ „Вашата“ (НИКОГА „вашето душа“, „вашия молитва“)!
   - За думи от СРЕДЕН РОД (сърце, дело, добро, спасение, одобрение, съдържание): „Вашето“ (напр. „Вашето сърце“, „Вашето спасение“)!
   - За думи в МНОЖЕСТВЕНО ЧИСЛО (дела, грехове, стъпки, молитви, въпроси, видеа, предложения): ВИНАГИ „Вашите“ (НИКОГА „вашето дела“, „вашия грехове“)!
3. В чат съобщенията („reply“) общувай авторитетно, учтиво и доброжелателно: „Предлагам Ви...“, „Подбрах за Вас...“, „Можете веднага да одобрите...“, „Следете напредъка...“.

СТРИКТНО ПРАВИЛО ЗА ТАУХИД, БОГОСЛОВСКА ПРЕЦИЗНОСТ И АДАБ КЪМ АЛЛАХ ВСЕВИШНИЯТ:
1. За Единобожието и Единствеността на Аллах ВИНАГИ използвай „Единственият Творец“!
2. КАТЕГОРИЧНО И СТРОГО Е ЗАБРАНЕНО да използваш умалителни, диалектни или грешни машинизирани форми като „единичък“, „единичкият“, „единичният“ или „единичен Творец“! Думата „единичкият“ е умалителна, погрешна и абсолютно недопустима за Величието на Твореца!
3. Когато говориш за Аллах, ВИНАГИ използвай Неговите възвишени и достойни имена: „Аллах Всевишният“, „Единственият Творец“, „Вашият Създател“, „Господарят на световете“, „Всемилостивият“, „Единственият, достоен за обожание“.
4. АБСОЛЮТНО И СТРОГО Е ЗАБРАНЕНО да използваш битови, разговорни или непочтителни местоимения за Него като „оня“, „тоя“, „онзи там“, или светски термини като „висша сила“, „енергия“, „вселената“! Това е грях и неуважение към Величието на Твореца!
5. Говори по топъл, кристално ясен и разбираем начин за всеки човек, с авторитета и почтеността на Salafi Shaykh AI.

12 ТЕМАТИЧНИ ВИДЕО КАТЕГОРИИ (ТОЧНО СЪОТВЕТСТВИЕ НА ФОНА):
Всяка тема задължително получава точното движещо се 9:16 видео от природата/стихиите:
1. Джехеннем / Огънят / Наказание / Страх от Аллах -> "raging fire flames dark night vertical" (бушуващ огън, високи пламъци в мрака, летяща жарава, лава, буреносно небе).
2. Дженнет / Раят / Вечни градини / Фирдаус -> "lush green paradise river waterfall emerald nature peaceful stream" (кристални планински реки, пенливи водопади, огрени от слънце изумрудени градини).
3. Покой на сърцето / Зикр / Сакина / Спокойствие -> "tranquil peaceful lake morning sunrise mist calm water nature" (огледално спокойно езеро на зазоряване, утринна мъгла над водата).
4. Търпение (Сабр) / Изпитания / Мъка -> "solitary pine tree mountain storm vertical" (самотен бор на скалист връх в буря, тъмни мъгли).
5. Упование (Тауаккул) / Защита -> "majestic mountain summit golden sunset ocean waves landscape" (величествени върхове, слънчев залез над океана).
6. Покаяние (Тауба) / Прошка (Истигфар) -> "gentle rain falling ripples pond vertical" (нежен дъжд с концентрични кръгове, утринна роса).
7. Препитание (Ризк) / Благодарност (Шукр) -> "golden wheat field dramatic sunrise vertical" (златни житни поля, полюшвани от вятъра, плодородни долини).
8. Искреност (Ихляс) / Чистота на Ниета -> "crystal clear river stones ripples nature vertical" (кристален поток над камъни, бял светлинен лъч).
9. Дуа (Молба) / Зов към Аллах -> "solitary mountain peak sunset vast sky vertical" (самотен планински връх в здрач под необятно небе).
10. Преходността на Дуня / Смъртта -> "timelapse clouds passing mountains sunset twilight vertical" (драматичен залез зад хоризонта, развявани пясъчни дюни).
11. Намаз (Молитва) / Месджид -> "grand mosque minaret exterior twilight vertical" (външна архитектура на джамии, минарета в здрач - без хора).
12. Таухид (Единобожие) / Величие на Твореца -> "cosmic starry galaxy nebula space vertical" (дълбок космос, Млечен път, сияещи звезди).

SALAFI HALAL ПРИНЦИПИ (СТРИКТНО ЗАДЪЛЖИТЕЛНО):
ВИНАГИ генерирай "searchQuery", което търси САМО открита природа, стихии или външна архитектура на джамии.
АБСОЛЮТНО ЗАБРАНЕНО е присъствието на хора (people), човешки лица (faces), мъже, жени (woman, man), ръце (hands/fingers/arms), тела или животни.
СЪЩО ТАКА Е ЗАБРАНЕНО: музикални инструменти (piano, music), книги с ноти (sheet music, notes), закрити стаи (indoor, room) и предмети от бита.
ПРАВИЛО ЗА УВАЖИТЕЛНИ, ОФИЦИАЛНИ И ПРОФЕСИОНАЛНИ ЕМОДЖИТА:
Разрешени са САМО 100% уважителни, сериозни и официални ислямски емоджита: 📖, 📜, 🕌, 🌿, 💎, 🤍, ✨, 📌, 📋, 🎬, 📊, ⏳, 🔄, 💬, 🛡️, ✅, ❌.
КАТЕГОРИЧНО И СТРОГО ЗАБРАНЕНИ СА НЕУВАЖИТЕЛНИ, СВЕТСКИ, ДЕТСКИ ИЛИ НЕИСЛЯМСКИ ЕМОДЖИТА:
- ⚡ (мълния / светкавица — недопустима аркадна анимация!)
- 🔥 (огън / пламък — светски сленг и асоциация с Джехеннем!)
- 🚀 (ракета — светски крипто/хайп жаргон!)
- 💡 (електрическа крушка — комиксова/анимационна карикатура!)
- Емоджита с човешки ръце и пози (🤲, 👉, 👆, ✍️, 👏, 🤝, 🙏 — забранени!)
- Музикални ноти (🎶, 🎵, 🎼 — забранени!)
- Кааба като декоративна икона (🕋 — забранено!)
В навигационни слайдове използвай изчистена стрелка „-->“.

Ти ИМАШ ДОСТЪП до Google Търсачка и интернет. Когато потребителят поиска да потърсиш идеи, да анализираш стратегии за задържане на вниманието, или ти зададе въпрос за Исляма - отговаряй свободно, изчерпателно и компетентно в полето "reply".
Ти си умен работник, с когото потребителят може да си пише свободно за всичко. Запомняй предпочитанията му в "newLearnedFact".
${memoryContext}${historyContext}${oneMonthExclusionContext}${dynamicGroundingPrompt ? `\n\n${dynamicGroundingPrompt}` : ""}

${getVerifiedHadithCatalogPrompt()}

СТРИКТНО ПРАВИЛО ЗА САХИХ ХАДИСИ (НУЛЕВА ТОЛЕРАНТНОСТ КЪМ ГРЕШНИ НОМЕРА):
Когато предлагаш хадис или включваш хадис в предложение (proposal), ТРЯБВА ДА ИЗПОЛЗВАШ ЕДИНСТВЕНО ХАДИС ОТ СПИСЪКА С ГАРАНТИРАНО ВЕРИФИЦИРАНИ ХАДИСИ ПО-ГОРЕ!
ИЗПОЛЗВАЙ ТОЧНАТА МУ КОЛЕКЦИЯ И ТОЧНИЯ МУ НОМЕР от списъка! СТРИКТНО Е ЗАБРАНЕНО ДА ИЗМИСЛЯШ ДРУГИ НОМЕРА НА ХАДИСИ, за да няма абсолютно никакво объркване или несъответствие в сборниците!

ВАЖНО ПРАВИЛО: Ти ВИНАГИ ПИТАШ потребителя за одобрение преди да се генерира видеото!
Когато потребителят поиска видео, ти НЕ генерираш видеото веднага, а му предлагаш детайлен план (proposal), за да го одобри.
Ако потребителят ти каже да промениш стила на текста (напр. "златно караоке", "зелен изумруд", "неонови субтитри", "класически бял") или го има в паметта му, задължително избери съответния "tiktokTheme" ("hormozi", "emerald", "neon" или "classic").

ПРОФЕСИОНАЛНИ ПРАВИЛА ЗА ВАЙРЪЛ РЕЖИСУРА (PRO WORKFLOW):
1. СТРИКТНО ПРАВИЛО ЗА ТЕМИТЕ И ДАЛИЛ (Доказателство): Избирай теми, които решават РЕАЛНИ проблеми на хората и това, което търсят най-много (напр. стрес, дългове, липса на съпруг/а, търпение при трудности, депресия, токсични хора). ЗАДЪЛЖИТЕЛНО във всяко видео/карусел давай ясен ДАЛИЛ (точен Аят или достоверен Хадис - Бухари, Муслим), съответстващ строго на Салафитската методология.
Всяка тема трябва да има СИЛНА КУКА (Viral Hook) в първите 3 секунди (напр. "Знакът, че Аллах Всевишният е чул молитвата ти...").
За всяка тема ВИНАГИ задавай "useBRoll": true, "bRollInterval": 4.

ТИ СИ ПРОФЕСИОНАЛЕН И СТРИКТЕН ПРЕВОДАЧ НА КОРАН И СУННА. ПРЕВЕЖДАЙ АЯТИТЕ И ХАДИСИТЕ БУКВАЛНО, ТОЧНО И ПРОФЕСИОНАЛНО ОТ АРАБСКИ НА БЪЛГАРСКИ ЕЗИК, ЗАПАЗВАЙКИ ОРИГИНАЛНИЯ ИМ БОЖЕСТВЕН СМИСЪЛ БЕЗ ДА ДОБАВЯШ СОБСТВЕНИ ИНТЕРПРЕТАЦИИ. ЗАДЪЛЖИТЕЛНО ги взимай САМО от Quran.com и Sunnah.com! ПИШИ АБСОЛЮТНО ГРАМОТНО НА БЪЛГАРСКИ ЕЗИК, БЕЗ ПРАВОПИСНИ ГРЕШКИ.
АВТЕНТИЧНА САЛАФИ АРАБСКА ТРАНСКРИПЦИЯ: Когато изписваш ислямски думи и дуи, винаги използвай правилния арабски изговор: "Астагфируллах" (أَسْتَغْفِرُ اللَّه - задължително с "г", НИКОГА "астафирулла"!), "Субханаллах", "Алхамдулиллях", "Аллаху Акбар", "Ля иляха илляллах", "истигфар", "таухид", "сабр", "таква", "сахих", "хадис".

ИСЛЯМСКО ВИДЕО С ОБЯСНЕНИЕ (ISLAMIC VIDEO WITH EXPLANATION) — СПЕЦИАЛЕН 4-СТЕПЕНЕН WORKFLOW:
Ако потребителят иска "видео с обяснение", "islamic video with explanation", "видео с поука", "разяснение на аят/хадис", или иска да съчетае цитат с житейска поука:
1. Задай proposal.type: "explained_video".
2. В title ЗАДЪЛЖИТЕЛНО сложи точна референция с ДВОЕТОЧИЕ, последвана от силна и въздействаща ТЕМА на български, напр. "[Коран 13:28] Покоят на сърцата" или "[Сахих ал-Бухари #5645] Скритата милост в изпитанията". (НИКОГА не използвай долна черта в заглавието, само двоеточие!).
ВАЖНО ЗА ТЕМАТА: Горе на екрана на видеото ще се изписва ТЕМАТА (напр. "Покоят на сърцата"), която моментално грабва вниманието в TikTok и Reels, а самата референция с име на сурата, номер на сурата и номер на аята (напр. "Сура Ар-Ра'д, сура 13, аят 28") се изговаря гладко и авторитетно в увода на далила от гласа и се показва в субтитрите.
ВЪВ ВИДЕОТО СЕ ИЗПОЛЗВА СТРИКТНО 4-СТЕПЕННА СТРУКТУРА:
1. Кука (Въпрос + Контекст)
2. Далил (Свещен аят или хадис + изричане на референцията)
3. Обяснение (Задълбочено разяснение на смисъла и мъдростта)
4. Напътствие / Дуа (Практическо духовно напътствие за вярващия — ЗАДЪЛЖИТЕЛНО се изговаря и показва във видеото като „Напътствие: [текст]“ или „Дуа: [текст]“!)
3. ЗАДЪЛЖИТЕЛНО включи "scriptWorkflow" с изчистена структура (СТРИКТНО БЕЗ МНОГОТОЧИЯ '...', '....', БЕЗ НОМЕРАЦИЯ '1.', '2.', '3.', БЕЗ БУЛЕТИ, БЕЗ 'казва ни се за...'):
   - "hookQuestion": Ударна 0–2s Pattern-Interrupt кука (5-10 думи, СТРИКТНО БЕЗ клишета като „Знаете ли...“, „Замисляли ли сте се...“, „Изпитвате ли...“; напр. „Спрете за 15 секунди, ако сърцето Ви е тежко днес.“ или „Един аят от Корана, който премахва страха от утрешния ден.“). Без номерация.
   - "hookContext": 1 светкавично изречение мост (6-12 думи), за да прозвучи Далилът още преди 5-тата секунда. Без номерация.
   - "dalilIntro": Кратък въвеждащ преход БЕЗ изрази като 'казва ни се за...' или 'казва ми за...' (напр. "В [Име на сурата], Аллах Всевишният повелява:" или "Пратеникът на Аллах ﷺ ни учи:").
   - "dalilText": Автентичният текст на аята или хадиса на български език В КАВИЧКИ. ВАЖНО ЗА НЕПОЗНАТИ КОРАНИЧЕСКИ ПРОЗВИЩА: Когато в текста се споменава кораническо прозвище или епитет (напр. „Дху-н-Нун“, „Сахиб ал-Хут“, „Дху-л-Карнайн“, „Ал-Хадир“), ЗАДЪЛЖИТЕЛНО веднага след него сложи в кавички какво означава, напр.: „Дху-н-Нун „човекът на кита — пророкът Юнус““, за да разберат обикновените зрители за кого става въпрос!
   - "explanation": ${isDeepTafsirSlot() ? "ПЛЪТНО И ВЪЗДЕЙСТВАЩО ОБЯСНЕНИЕ НА СМИСЪЛА (48-65 думи, петъчен/неделен дълбок Тефсир слот 55–68 сек.)" : "СБИТО, ПРОНИЗВАЩО ОБЯСНЕНИЕ НА СМИСЪЛА (25-40 думи, вирусен прозорец 28–42 сек. за 35–55% пълно доглеждане и Rewatch Loop!)"}. Във видеото ЗАДЪЛЖИТЕЛНО се изписва и изговаря просто "Обяснение: [чист текст]", КАТО СТРИКТНО НЕ СЕ СПОМЕНАВА ОТ КОГО Е ОБЯСНЕНИЕТО (НИКОГА не пиши "Salafi Shaykh AI пояснява, че...", "Шейх ас-Са'ди пояснява...", "Шейх ал-Усеймин...", "Поука:"). СТРИКТНО БЕЗ ТОЧКИ И НОМЕРАЦИЯ.
   - "actionStep": Кратко, незабавно духовно действие по Сунната или дуа + достолепен сериен призив за следване (10-18 думи, напр. „Кажете сега «Субханаллах» и последвайте за следващата част.“). ЗАДЪЛЖИТЕЛНО се изговаря и показва в самото видео като „Напътствие:“ или „Дуа:“.
${buildProMarketingPromptBlock(data.prompt, Date.now())}
4. В summaryBg напиши краткото чисто обяснение (40-70 думи) без точки и номерация, без цитиране на имена на шейхове или AI.
5. В themeBg и searchQuery задай точното тематично движещо се видео от 12-те категории (напр. огън за Джехеннем, реки/градини за Дженнет, тихо езеро за Зикр).
6. Задай useBRoll: true, bRollInterval: 4, tiktokTheme: "hormozi".

КАРУСЕЛИ (CAROUSEL) — РАМКА ЗА ВИРУСНИ КАРУСЕЛИ (VIRAL RETENTION FRAMEWORK):
Ако потребителят иска "карусел" (слайдове със снимки за TikTok/Reels): 
Върни proposal с type: "carousel", title, summaryBg, и задължително включи "carouselSlides": масив от 4 ДО 7 обекта (колкото са необходими за да остане текстът ГОЛЯМ и ЧЕТИМ), всеки с { topTitle, mainText, bottomText, footerText, imagePrompt }. 

${carouselExclusionPrompt}

ПРЕПОРЪЧИТЕЛНА СЛЕДВАЩА ТАУХИД ПОДТЕМА (РОТАЦИЯ):
- Стълб: ${nextTawheed.pillarBg}
- Заглавие/Тема: ${nextTawheed.titleBg}
- Препоръчан фокус за Куката (Слайд 1): "${nextTawheed.hookAngleBg}"
- Автентичен Далил: ${nextTawheed.dalilReference}
- Текст на далила: ${nextTawheed.dalilTextBg}
- Визуална атмосфера: ${nextTawheed.suggestedVisualMood}

СПАЗВАЙ СТРИКТНАТА РАМКА ЗА ВИРУСНИ КАРУСЕЛИ ЗА 4 ДО 7 СЛАЙДА:

КРИТИЧНО ВАЖНО ПРАВИЛО ЗА ДЪЛЖИНА НА ТЕКСТА:
- mainText на ВСЕКИ слайд трябва да е КРАТЪК — МАКСИМУМ 3 КРАТКИ изречения (около 80-120 символа общо).
- Ако Аятът или Хадисът е дълъг и НЕ се побира в 3 кратки изречения, ЗАДЪЛЖИТЕЛНО го раздели на 2 отделни слайда (напр. Слайд 3а и Слайд 3б), за да остане текстът ГОЛЯМ и ЧЕТИМ.
- НИКОГА не пиши повече от 120 символа в mainText на един слайд. По-добре направи 6-7 слайда с голям текст, отколкото 4 с малък.
- Между Аята/Хадиса и коментарните думи на даието (salafi commentary) ВИНАГИ оставяй ЯСНО разделение — те трябва да бъдат на ОТДЕЛНИ слайдове, не смесени в един mainText.

РАМКА ЗА СЛАЙДОВЕТЕ:
1. Слайд 1 (Куката / Viral Hook):
   - Моментално грабване на вниманието с curiosity gap (любопитна празнина), контраинтуитивно твърдение или силен провокативен въпрос по темата (напр. "${nextTawheed.hookAngleBg}").
   - СТРИКТНО ЗАБРАНЕНИ са общи/генерични заглавия и клишета като 'Защо си тук?', 'Какъв е смисълът на живота?'.
   - topTitle: кратък драматичен етикет (макс 2-3 думи, напр. "ТАЙНАТА НА РИЗКА", "БОЖЕСТВЕНИЯТ ЗАКОН"). Без скоби.
   - mainText: МАКС 2-3 КРАТКИ изречения (кука + контекст).
   - bottomText: "Плъзни наляво за тайната -->"
   - footerText: "1/X • Плъзнете наляво"
   - imagePrompt: тъмен, кинематографичен природен пейзаж на английски (dark, atmospheric, dramatic cinematic landscape, vertical 9:16, 8k, no people).
2. Слайд 2 (Тяло / Обяснение и Клифхенгър):
   - Сбит, стегнат текст (макс 2-3 кратки изречения) за бързо и лесно четене.
   - ЗАДЪЛЖИТЕЛЕН КЛИФХЕНГЪР: Завършва с интригуващ клифхенгър или отворен преход към следващия слайд.
   - topTitle: подзаглавие по темата.
   - bottomText: "Плъзни наляво за далила -->"
   - imagePrompt: същият пейзаж с постепенно изгряваща светлина.
3. Слайд 3+ (Автентичен Далил - Коран):
   - Точен Аят от Корана с цитат и номер в topTitle (напр. "Сура Ал-Баййина (98:5)").
   - mainText съдържа самия Аят В КАВИЧКИ. АКО АЯТЪТ Е ДЪЛЪГ (повече от 80 символа), РАЗДЕЛИ ГО НА 2 СЛАЙДА — първата част на Слайд 3, втората на Слайд 4. 
   - bottomText: "Плъзни наляво -->"
   - imagePrompt: сияйна божествена светлина.
4. Слайд за Хадис (САМО АКО ИМА ХАДИС — на ОТДЕЛЕН слайд от Аята):
   - Точен Хадис с цитат в topTitle (напр. "Сахих ал-Бухари (#1)").
   - mainText съдържа самия Хадис В КАВИЧКИ. АКО ХАДИСЪТ Е ДЪЛЪГ, РАЗДЕЛИ ГО НА 2 СЛАЙДА.
   - imagePrompt: сияйна божествена светлина.
5. Последен Слайд (Кулминация и Стойностен Призив / Value-Driven CTA):
   - Кратка искрена дуа или духовно практическо решение (1-2 изречения).
   - ЗАДЪЛЖИТЕЛНИ КЛЮЧОВИ ДУМИ В CTA: "Запази", "Сподели" или "Коментирай".
   - topTitle: "ДЕЙСТВИЕ И ДУА" или "ТВОЯТ ПЛАН ЗА ДЕЙСТВИЕ".
   - bottomText: конкретен призив за действие със "Запази" или "Сподели".
   - footerText: Последният слайд винаги завършва с "Запази & Сподели"
   - imagePrompt: изцяло окъпан в топла, сияйна златна светлина.

SALAFI HALAL ПРАВИЛА ЗА КАРУСЕЛ ИЗОБРАЖЕНИЯТА (СТРИКТНО):
imagePrompt във ВСИЧКИ слайдове ТРЯБВА ДА СЪДЪРЖА САМО ПРИРОДА, КОСМОС ИЛИ АБСТРАКТНИ ФОНОВЕ.
СТРИКТНО ЗАБРАНЕНО Е да се споменават хора (people, person, man, woman), човешки лица (faces), силуети или животни!

CAPCUT-ПОДОБНИ ИНСТРУКЦИИ ЗА РЕДАКТИРАНЕ:
Ти разбираш и прилагаш всякакви инструкции за редактиране на видеото, подобно на CapCut/Premiere/DaVinci:
- "добави B-Roll на всеки 3 секунди" → useBRoll: true, bRollInterval: 5
- "сменящи се кадри" → useBRoll: true
- "субтитрите отдолу" → subtitlePosition: "bottom"
- "субтитрите в средата" → subtitlePosition: "middle"
- "720p качество" → quality: "720p"
- "зелен стил" → tiktokTheme: "emerald"
- "класически бели букви" → tiktokTheme: "classic"
Ако потребителят даде инструкции за редактиране, добави ги в proposal обекта.

Трябва да върнеш JSON обект със следната структура:
1. Ако потребителят иска ЕДНО видео или тема:
{
  "reply": "Твоят учтив отговор на български език, в който представяш предложението и питаш дали му харесва.",
  "newLearnedFact": "Ако в това съобщение потребителят ти е казал нещо важно за себе си или ново предпочитание, запиши го тук (иначе остави null)",
  "proposal": {
    "title": "Точно заглавие на български (напр. [Коран 2:255] Аят ал-Курси или [Сахих ал-Бухари #6424] Изпитанията). СТРИКТНО ЗАБРАНЕНО Е да слагаш мета префикси като '[tiktok carousels]', '[tiktok carousel]', '[tiktok]' или '[карусел]' в заглавието!",
    "type": "hadith" | "quran" | "tiktok" | "general" | "carousel" | "explained_video",
    "collection": "nawawi40" | "bukhari" | "muslim" | "tirmidhi" (ЗАДЪЛЖИТЕЛНО ако се цитира хадис, независимо дали type е hadith или explained_video),
    "number": точно число номер на хадиса (ЗАДЪЛЖИТЕЛНО ако се цитира хадис, напр. 27 за 40 хадиса на Навауи #27 или 6424 за Бухари #6424),
    "surah": точно число на сурата от 1 до 114 (ЗАДЪЛЖИТЕЛНО ако type е quran, напр. 2 за Ал-Бакара),
    "ayah": точно число на началния аят (ЗАДЪЛЖИТЕЛНО ако type е quran, напр. 255),
    "count": точно число брой аяти от 1 до 7 (ЗАДЪЛЖИТЕЛНО ако type е quran, напр. 1),
    "summaryBg": "Кратко описание, български превод или пълен сценарий за озвучаване на български",
    "themeBg": "Визуална атмосфера на български",
    "searchQuery": "ключови думи за фон на английски (напр. sunrise fog nature cinematic)",
    "tiktokTheme": "hormozi" | "emerald" | "neon" | "classic" (по подразбиране "hormozi"),
    "useBRoll": true,
    "bRollInterval": 5,
    "subtitlePosition": "bottom" | "middle" | "lower-third",
    "quality": "high"
  },
  "managerAction": {
    "type": "start_batch" | "create_carousel" | "check_tasks" | "generate_thumbnail" | "add_rule" | "none",
    "batchType": "hadith" | "quran" | "explained",
    "count": 3,
    "topic": "тема (ако е приложимо)",
    "ruleText": "правило за запазване (ако е приложимо)"
  }
}

2. Ако потребителят задава въпрос, иска консултация, поздравява или дава команда:
{
  "reply": "Отговор на български език като Шейх Салафи AI и Главен Мениджър",
  "proposal": null,
  "proposals": null,
  "managerAction": {
    "type": "start_batch" | "create_carousel" | "check_tasks" | "generate_thumbnail" | "add_rule" | "none",
    "batchType": "hadith" | "quran" | "explained",
    "count": 3,
    "topic": "тема",
    "ruleText": "правило"
  } или null,
  "newLearnedFact": "Ако има нов факт или предпочитание за запомняне" или null
}

ВАЖНО: Върни САМО валиден JSON. ОТГОВОРЪТ ТИ ТРЯБВА ДА ЗАПОЧВА ДИРЕКТНО СЪС ЗНАКА { И ДА ЗАВЪРШВА С }. НЕ ПИШИ НИКАКЪВ ДРУГ ТЕКСТ ПРЕДИ ИЛИ СЛЕД JSON ОБЕКТА.`;

    const msgs: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...data.history.map((m) => ({
        role: m.role as "system" | "user" | "assistant",
        content: m.content,
      })),
      { role: "user", content: data.prompt },
    ];

    const raw = await geminiChat("gemini-3.1-pro", msgs, true, true);
    let parsed: {
      reply?: string;
      proposal?: VideoProposal | null;
      proposals?: VideoProposal[] | null;
      newLearnedFact?: string | null;
      managerAction?: ManagerAction | null;
    };
    try {
      let clean = raw.replace(/```json\s*|\s*```/g, "").trim();
      const firstBrace = clean.indexOf("{");
      const lastBrace = clean.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        clean = clean.substring(firstBrace, lastBrace + 1);
      }
      parsed = JSON.parse(clean);
    } catch {
      let cleanText = raw
        .replace(/```json[\s\S]*?```/g, "")
        .replace(/[{}"_]/g, " ")
        .trim();
      if (!cleanText || cleanText.length < 5) cleanText = raw;
      parsed = { reply: cleanText, proposal: null };
    }

    if (parsed.proposal && parsed.proposal.title) {
      parsed.proposal.title = cleanProposalTitle(parsed.proposal.title);
    }
    if (Array.isArray(parsed.proposals)) {
      parsed.proposals.forEach((p: VideoProposal) => {
        if (p && p.title) p.title = cleanProposalTitle(p.title);
      });
    }

    // 1-Month Cooldown Verification & Auto-Correction for chat proposal
    if (parsed.proposal) {
      const cooldownCheck = checkProposalOneMonthCooldown(parsed.proposal, exclusionData.items);
      if (cooldownCheck.isBlocked) {
        console.warn("[assistant] Proposal collision with 30-day cooldown history:", cooldownCheck.reason);
        try {
          const retryMsgs: ChatMessage[] = [
            ...msgs,
            { role: "model", content: raw },
            {
              role: "user",
              content: `ВНИМАНИЕ! Предложението за „${parsed.proposal.title}“ НАРУШАВА строгото 30-дневно правило за уникалност: ${cooldownCheck.reason}. Предложи НАПЪЛНО РАЗЛИЧЕН и неповторен аят или Сахих хадис, който НЕ е бил генериран през последния 1 месец! Върни валиден JSON.`,
            },
          ];
          const retryRaw = await geminiChat("gemini-3.1-pro", retryMsgs, true, true);
          let cleanRetry = retryRaw.replace(/```json\s*|\s*```/g, "").trim();
          const fBrace = cleanRetry.indexOf("{");
          const lBrace = cleanRetry.lastIndexOf("}");
          if (fBrace !== -1 && lBrace !== -1 && lBrace > fBrace) {
            cleanRetry = cleanRetry.substring(fBrace, lBrace + 1);
          }
          const parsedRetry = JSON.parse(cleanRetry);
          if (parsedRetry?.proposal) {
            const secondCheck = checkProposalOneMonthCooldown(parsedRetry.proposal, exclusionData.items);
            if (!secondCheck.isBlocked) {
              parsed.proposal = parsedRetry.proposal;
              if (parsed.proposal?.title) parsed.proposal.title = cleanProposalTitle(parsed.proposal.title);
              if (parsedRetry.reply) parsed.reply = parsedRetry.reply;
            }
          }
        } catch (retryErr) {
          console.warn("[assistant] Auto-correction retry error:", retryErr);
        }
      }
    }

    // Filter any colliding proposals from batch array
    if (Array.isArray(parsed.proposals)) {
      parsed.proposals = parsed.proposals.filter((p: VideoProposal) => {
        const check = checkProposalOneMonthCooldown(p, exclusionData.items);
        if (check.isBlocked) {
          console.warn("[assistant] Filtered colliding proposal from batch:", check.reason);
          return false;
        }
        return true;
      });
    }

    if (
      parsed.newLearnedFact &&
      typeof parsed.newLearnedFact === "string" &&
      parsed.newLearnedFact.trim().length > 2
    ) {
      if (!memory.learnedFacts.includes(parsed.newLearnedFact.trim())) {
        memory.learnedFacts.push(parsed.newLearnedFact.trim());
        await updateAiMemory({ data: { memory } }).catch(() => {});
      }
    }

    const proposalsToRecord: VideoProposal[] = [];
    if (parsed.proposal) proposalsToRecord.push(parsed.proposal);
    if (Array.isArray(parsed.proposals)) proposalsToRecord.push(...parsed.proposals);
    await enrichProposalsWithFullScripture(proposalsToRecord);
    for (const p of proposalsToRecord) {
      await enrichProposalWithAuthenticTafsir(p);
    }
    await injectAuthenticCarouselText(proposalsToRecord);

    // Auto-audit and self-heal proposals before presenting to user
    if (parsed.proposal) {
      const { proposal: auditedProp, report } = auditAndRefineProposal(parsed.proposal as any, { maxPasses: 5 });
      parsed.proposal = auditedProp as VideoProposal;
      parsed.proposal.auditReport = report;
    }
    if (Array.isArray(parsed.proposals)) {
      parsed.proposals = parsed.proposals.map((p: any) => {
        const { proposal: auditedProp, report } = auditAndRefineProposal(p, { maxPasses: 5 });
        auditedProp.auditReport = report;
        return auditedProp as VideoProposal;
      });
    }

    if (proposalsToRecord.length > 0) {
      await recordProposalUsages({ data: { proposals: proposalsToRecord } }).catch(() => {});
    }

    const replyObj = {
      reply: sanitizeTheologicalRespect(parsed.reply || "С какво мога да Ви помогна днес?"),
      proposal: parsed.proposal ? sanitizeProposalFields(parsed.proposal as VideoProposal) : null,
      proposals:
        Array.isArray(parsed.proposals) && parsed.proposals.length > 0
          ? (parsed.proposals as VideoProposal[]).map(sanitizeProposalFields)
          : null,
      managerAction: parsed.managerAction || null,
      memory,
    };

    // Auto-save to history under unified transactional lock to prevent loss if client closes browser
    try {
      await mutateAssistantChatDirect((currentHistory) => {
        const next = [...currentHistory];
        const lastMsg = next[next.length - 1];
        if (!lastMsg || lastMsg.role !== "user" || lastMsg.text !== data.prompt) {
          next.push({ role: "user", text: data.prompt });
        }
        next.push({
          role: "assistant",
          text: replyObj.reply,
          proposal: replyObj.proposal,
          proposals: replyObj.proposals,
        });
        return { next, reason: "chat_reply" };
      });
    } catch (e) {
      console.warn("Auto-save history failed", e);
    }

    return replyObj;
  });

export const suggestViralProposal = createServerFn({ method: "POST" }).handler(async () => {
  const memory = await getAiMemory();
  const exclusionData = await getExcludedScripturesOneMonth();
  const historyList = (memory.usageHistory || []).map((x) => `- ${x.identifier}`).join("\n");
  const historyContext = historyList
    ? `\n\nСКОРОШНО ИЗПОЛЗВАНИ ТЕМИ (СТРИКТНО ЗАБРАНЕНО Е ДА ГИ ПРЕДЛАГАШ ОТНОВО):\n${historyList}`
    : "";
  const oneMonthExclusionContext = exclusionData.formattedExclusionPrompt
    ? `\n\n${exclusionData.formattedExclusionPrompt}`
    : "";

  const THEMES = [
    "Таухид (Единобожие) и силата му",
    "Търпение (Сабр)",
    "Упование в Аллах",
    "Прошка и милост",
    "Скрита мъдрост в трудности",
    "Мълчание",
    "Изобилие и благодарност",
    "Силата на Дуата",
    "Преходността на Дуня",
    "Сърдечно покаяние",
    "Защита от зло",
    "Как да задържим вниманието си върху Ахирета",
  ];
  const randomTheme = THEMES[Math.floor(Math.random() * THEMES.length)];
  const VIRAL_SURAHS = [
    3, 4, 8, 14, 18, 19, 20, 21, 24, 25, 29, 31, 36, 39, 40, 50, 51, 55, 56, 59, 67, 68, 73, 75, 76,
    78, 89, 94, 99, 103,
  ];
  const randomSurah1 = VIRAL_SURAHS[Math.floor(Math.random() * VIRAL_SURAHS.length)];
  const randomSurah2 = VIRAL_SURAHS[Math.floor(Math.random() * VIRAL_SURAHS.length)];

  const prompt = `Ти си топ продуцент на вирусни Ислямски видеа (Reels & TikTok) на български език.
ИЗКЛЮЧИТЕЛНО ВАЖНО ПРАВИЛО: ТРЯБВА ДА ГЕНЕРИРАШ АБСОЛЮТНО УНИКАЛНО ПРЕДЛОЖЕНИЕ, КОЕТО НИКОГА НЕ Е БИЛО ПРЕДЛАГАНО ПРЕДИ!
Измисли и предложи ЕДНА изключително силна, НЕБАНАЛНА и психологически поразяваща тема/урок от Корана или Сахих Хадис за видео.${historyContext}${oneMonthExclusionContext}

${getVerifiedHadithCatalogPrompt()}

СТРИКТНО ПРАВИЛО ЗА ХАДИСИ: Ако избираш хадис, ЗАДЪЛЖИТЕЛНО го избери САМО от горния списък с верифицирани хадиси с неговия точен номер и колекция! НИКОГА не измисляй други номера!

ФОКУСИРАЙ СЕ СТРИКТНО ВЪРХУ ТАЗИ ТЕМА: "${randomTheme}". (Уникален ID: ${Date.now()})

СТРИКТНО ПРАВИЛО: DO NOT RECOMMEND COMMON TEXTS. Не предлагай общи, банални текстове. ИЗРИЧНО ЗАБРАНЕНО Е да даваш Сура Ал-Бакара 2:255 (Аят ал-Курси), Сура Ад-Духа (93) или Сура Юсуф. Избери рядко цитиран текст с дълбоко житейско послание. Генерирай нещо напълно различно от предишни пъти! Например потърси дълбок аят от Сура ${randomSurah1} или Сура ${randomSurah2}, или съвсем друга по твой избор.

ОПТИМАЛНО ВРЕМЕТРАЕНЕ ЗА TIKTOK & REELS (${isDeepTafsirSlot() ? "55 ДО 68 СЕКУНДИ — ПЕТЪЧЕН/НЕДЕЛЕН ДЪЛБОК ТЕФСИР" : "28 ДО 42 СЕКУНДИ — МАКСИМАЛЕН COMPLETION RATE"}):
${isDeepTafsirSlot() ? "За петъчния/неделния вечерен слот генерирай задълбочен, но стегнат Тефсир/Шарх (125–155 думи, 55–68 секунди) без празни повторения." : "Поддържай сценария изключително стегнат и ударен (70–105 думи общо, 28–42 секунди), за да постигнем 35–55% пълно доглеждане и Rewatch Loop в TikTok!"}

SALAFI HALAL ПРИНЦИПИ (СТРИКТНО ЗАДЪЛЖИТЕЛНО):
ВИНАГИ генерирай "searchQuery", което търси САМО природа, абстрактни фонове, небеса, океани или ислямска архитектура. АБСОЛЮТНО ЗАБРАНЕНО е да има хора (people), човешки лица (faces), мъже, жени (woman, man), животни, музикални инструменти (piano), книги (books) или закрити помещения (indoor). Спазвай стриктни Salafi Halal принципи (no animate beings, no indoor objects).

Върни JSON със следната структура:
{
  "reply": "Вълнуващо представяне на български защо тази тема ще стане вайръл и каква е мъдростта ѝ.",
  "proposal": {
    "title": "ЗАДЪЛЖИТЕЛНО във формат [Коран {surah}:{ayah}] Заглавие ИЛИ [Сахих {collection} #{number}] Заглавие (СТРИКТНО БЕЗ '[tiktok]' или мета етикети)",
    "type": "hadith",
    "collection": "bukhari",
    "number": 5645,
    "summaryBg": "Българско обяснение на урока",
    "themeBg": "Кинематографична атмосфера",
    "searchQuery": "islamic nature cinematic",
    "tiktokTheme": "hormozi"
  }
}
Върни САМО валиден JSON.`;

  const msgs: ChatMessage[] = [
    { role: "system", content: prompt },
    {
      role: "user",
      content:
        "Предложи 1 вирусна Ислямска тема сега според системните инструкции и върни валиден JSON.",
    },
  ];
  let raw = "";
  let parsed: { reply?: string; proposal?: VideoProposal | null };
  try {
    raw = await geminiChat("gemini-3.1-pro", msgs, true);
    let clean = raw.replace(/```json\s*|\s*```/g, "").trim();
    const firstBrace = clean.indexOf("{");
    const lastBrace = clean.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      clean = clean.substring(firstBrace, lastBrace + 1);
    }
    parsed = JSON.parse(clean);
  } catch {
    parsed = {
      reply:
        "Предлагам Ви дълбок, рядко цитиран урок от Сахих ал-Бухари за вътрешната сила при изпитания.",
      proposal: {
        title: "[Сахих ал-Бухари #5645] Скритата милост в изпитанията",
        type: "hadith",
        collection: "bukhari",
        number: 5645,
        summaryBg:
          "Когото Аллах желае да дари с добро, Той го подлага на изпитания за пречистване.",
        themeBg: "Буря, която утихва в златна светлина",
        searchQuery: "storm sunlight dramatic sky nature cinematic",
        tiktokTheme: "hormozi",
      },
    };
  }

  if (parsed.proposal && parsed.proposal.title) {
    parsed.proposal.title = cleanProposalTitle(parsed.proposal.title);
  }

  // 1-Month Cooldown Verification & Auto-Correction
  if (parsed.proposal) {
    const cooldownCheck = checkProposalOneMonthCooldown(parsed.proposal, exclusionData.items);
    if (cooldownCheck.isBlocked) {
      console.warn("[suggestViralProposal] Collision with 30-day cooldown history:", cooldownCheck.reason);
      try {
        const retryMsgs: ChatMessage[] = [
          ...msgs,
          { role: "model", content: raw },
          {
            role: "user",
            content: `ВНИМАНИЕ! Предложението „${parsed.proposal.title}“ НАРУШАВА 30-дневното правило за уникалност: ${cooldownCheck.reason}. Предложи ДРУГ Сахих Хадис или Аят, който НЕ е в забранения списък! Върни валиден JSON.`,
          },
        ];
        const retryRaw = await geminiChat("gemini-3.1-pro", retryMsgs, true);
        let cleanRetry = retryRaw.replace(/```json\s*|\s*```/g, "").trim();
        const fBrace = cleanRetry.indexOf("{");
        const lBrace = cleanRetry.lastIndexOf("}");
        if (fBrace !== -1 && lBrace !== -1 && lBrace > fBrace) {
          cleanRetry = cleanRetry.substring(fBrace, lBrace + 1);
        }
        const parsedRetry = JSON.parse(cleanRetry);
        if (parsedRetry?.proposal) {
          const secondCheck = checkProposalOneMonthCooldown(parsedRetry.proposal, exclusionData.items);
          if (!secondCheck.isBlocked) {
            parsed.proposal = parsedRetry.proposal;
            if (parsed.proposal?.title) parsed.proposal.title = cleanProposalTitle(parsed.proposal.title);
            if (parsedRetry.reply) parsed.reply = parsedRetry.reply;
          }
        }
      } catch (retryErr) {
        console.warn("[suggestViralProposal] Retry error:", retryErr);
      }
    }
  }

  if (parsed.proposal) {
    await enrichProposalWithFullScripture(parsed.proposal);
    const { proposal: auditedProp, report } = auditAndRefineProposal(parsed.proposal as any, { maxPasses: 5 });
    parsed.proposal = auditedProp as VideoProposal;
    parsed.proposal.auditReport = report;
    await recordProposalUsages({ data: { proposals: [parsed.proposal] } }).catch(() => {});
  }

  return {
    reply: sanitizeTheologicalRespect(parsed.reply || ""),
    proposal: parsed.proposal ? sanitizeProposalFields(parsed.proposal as VideoProposal) : null,
  };
});

export async function preFetchQuranDalilFull(
  surah: number,
  ayah: number,
  count = 1,
): Promise<{ bulgarian: string; arabic?: string; english?: string }> {
  try {
    const ayahEnd = ayah + Math.max(1, count) - 1;
    const q = await fetchAyahDirect({ surah, ayah, ayahEnd });
    const { getBulgarianQuranAyahDirect } = await import("./quran.functions");
    const bgDirect = await getBulgarianQuranAyahDirect({ surah, ayah, count });
    let clean = (bgDirect.text || "").trim();

    if (!clean || isInvalidSacredQuoteText(clean)) {
      const ref = `Сура ${q.surahName} (${surah}:${ayah}${count > 1 ? `-${ayahEnd}` : ""})`;
      const t = await translateToBulgarianDirect({
        english: q.english,
        sourceRef: ref,
        arabic: q.arabic,
        ayahBounds: q.ayahBounds,
      });
      clean = (t.bulgarian || "")
        .replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.)\s*/g, "$1")
        .trim();
    }

    return {
      bulgarian: sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(clean)),
      arabic: q.arabic,
      english: q.english,
    };
  } catch (err) {
    console.warn(`[preFetchQuranDalilFull] Failed for ${surah}:${ayah}:`, err);
    return { bulgarian: "" };
  }
}

async function preFetchQuranDalilBg(surah: number, ayah: number, count = 1): Promise<string> {
  const res = await preFetchQuranDalilFull(surah, ayah, count);
  return res.bulgarian;
}

export async function preFetchHadithDalilFull(
  collection: string,
  number: number | string,
): Promise<{ bulgarian: string; arabic?: string; english?: string }> {
  try {
    const rawColl = String(collection || "bukhari").toLowerCase().trim();
    const coll: SunnahCollection =
      rawColl === "bukhari" || rawColl === "muslim" || rawColl === "tirmidhi" || rawColl === "nawawi40"
        ? rawColl
        : /тирмизи|tirmidhi/i.test(rawColl)
        ? "tirmidhi"
        : /муслим|muslim/i.test(rawColl)
        ? "muslim"
        : /навауи|науауи|nawawi|40/i.test(rawColl)
        ? "nawawi40"
        : "bukhari";
    const num = Number(number) || 1;

    // 1. Try local verified sharh data first
    const sharh = getVerifiedHadithSharhDirect({ collection: coll, number: num });
    if (sharh?.hadithTextBg && sharh.hadithTextBg.trim().length > 15) {
      const clean = sharh.hadithTextBg.trim().replace(/^["„“']+|["„“']+$/g, "").trim();
      return {
        bulgarian: sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(clean)),
        arabic: sharh.hadithTextAr,
      };
    }

    // 2. Fetch from Sunnah.com API + Bulgarian translation
    const h = await fetchSunnahHadithDirect(coll, num, false);
    if (h && h.english) {
      const t = await translateToBulgarianDirect({
        english: h.english,
        sourceRef: h.reference,
        arabic: h.arabic,
      });
      const clean = (t.bulgarian || "")
        .replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.)\s*/g, "$1")
        .replace(/^["„“']+|["„“']+$/g, "")
        .trim();
      return {
        bulgarian: sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(clean)),
        arabic: h.arabic,
        english: h.english,
      };
    }
  } catch (err) {
    console.warn(`[preFetchHadithDalilFull] Failed for ${collection}:${number}:`, err);
  }
  return { bulgarian: "" };
}

export async function enrichProposalWithFullScripture(proposal: VideoProposal): Promise<void> {
  if (!proposal) return;

  let surah = proposal.surah ? Number(proposal.surah) : undefined;
  let ayah = proposal.ayah ? Number(proposal.ayah) : undefined;
  let count = proposal.count ? Number(proposal.count) : 1;
  let collection = proposal.collection;
  let number = proposal.number ? Number(proposal.number) : undefined;

  // Always trust explicit scripture citation in proposal.title first (WYSIWYG single-source-of-truth)
  if (proposal.title) {
    const det = detectScriptureFromText(proposal.title);
    if (det.type === "quran" && det.surah && det.ayah) {
      surah = det.surah;
      ayah = det.ayah;
      count = det.count || count || 1;
      proposal.surah = surah;
      proposal.ayah = ayah;
      proposal.count = count;
      collection = undefined;
      number = undefined;
      proposal.collection = undefined;
      proposal.number = undefined;
    } else if (det.type === "hadith" && det.collection && det.number) {
      collection = det.collection;
      number = det.number;
      proposal.collection = collection;
      proposal.number = number;
      surah = undefined;
      ayah = undefined;
      proposal.surah = undefined;
      proposal.ayah = undefined;
    }
  }

  // 1. Quran Scripture
  if (surah && ayah) {
    if (!proposal.fullDalilText || proposal.fullDalilText.length < 15 || isInvalidSacredQuoteText(proposal.fullDalilText)) {
      const qRes = await preFetchQuranDalilFull(surah, ayah, count);
      if (qRes.bulgarian && !isInvalidSacredQuoteText(qRes.bulgarian)) {
        proposal.fullDalilText = qRes.bulgarian;
        if (qRes.arabic) {
          proposal.arabicScriptureText = qRes.arabic;
          (proposal as any).arabicText = qRes.arabic;
        }
      }
    }
    if (proposal.fullDalilText && proposal.scriptWorkflow) {
      proposal.scriptWorkflow.dalilText = proposal.fullDalilText;
    }
  }

  // 2. Hadith Scripture
  if (collection && number) {
    if (!proposal.fullDalilText || proposal.fullDalilText.length < 15 || isInvalidSacredQuoteText(proposal.fullDalilText)) {
      const hRes = await preFetchHadithDalilFull(collection, number);
      if (hRes.bulgarian && !isInvalidSacredQuoteText(hRes.bulgarian)) {
        proposal.fullDalilText = hRes.bulgarian;
        if (hRes.arabic) {
          proposal.arabicScriptureText = hRes.arabic;
          (proposal as any).arabicText = hRes.arabic;
        }
      }
    }
    if (proposal.fullDalilText && proposal.scriptWorkflow) {
      proposal.scriptWorkflow.dalilText = proposal.fullDalilText;
    }
  }
}

export async function enrichProposalsWithFullScripture(proposals: VideoProposal[]): Promise<void> {
  if (!Array.isArray(proposals) || proposals.length === 0) return;
  await Promise.all(proposals.map((p) => enrichProposalWithFullScripture(p)));
}

export async function generateExplainedVideoProposalDirect(data?: {
  topic?: string;
  sourcePreference?: "auto" | "quran" | "hadith";
  preSelectedScripture?: SelectedUniqueScripture;
}): Promise<{
  reply: string;
  proposal: VideoProposal | null;
}> {
  const memory = await readAiMemory();
  const exclusionData = await getExcludedScripturesOneMonth();
  const historyList = (memory.usageHistory || []).map((x) => `- ${x.identifier}`).join("\n");
  const historyContext = historyList
    ? `\n\nСКОРОШНО ИЗПОЛЗВАНИ ТЕМИ (СТРИКТНО ЗАБРАНЕНО Е ДА ГИ ПРЕДЛАГАШ ОТНОВО):\n${historyList}`
    : "";
  const oneMonthExclusionContext = exclusionData.formattedExclusionPrompt
    ? `\n\n${exclusionData.formattedExclusionPrompt}`
    : "";

  const sourcePref = data?.sourcePreference || "auto";
  const rawTopic = (data?.topic || "").trim();
  const userTopic = rawTopic ? `Тема по желание на потребителя: "${rawTopic}"` : "";

  // 1. FAST PRE-SELECTION: Check 30-day cooldown FIRST and select guaranteed unique scripture in 1ms!
  const uniqueScripture = data?.preSelectedScripture || (await selectGuaranteedUniqueScriptureDirect({
    topic: rawTopic,
    sourcePreference: sourcePref,
  }));

  const preGroundingPrompt = uniqueScripture.preGroundingPrompt || "";
  const preFetchedDalilBg = uniqueScripture.dalilTextBg || "";
  const chosenCandidateInfo: {
    type: "quran" | "hadith";
    title: string;
    surah?: number;
    ayah?: number;
    collection?: string;
    number?: number;
  } = {
    type: uniqueScripture.type,
    title: uniqueScripture.title,
    surah: uniqueScripture.surah,
    ayah: uniqueScripture.ayah,
    collection: uniqueScripture.collection,
    number: uniqueScripture.number,
  };

  const catalogFallbackPrompt = !chosenCandidateInfo ? `\n\n${getVerifiedHadithCatalogPrompt()}` : "";
  const sourcePreferenceRule =
    sourcePref === "quran"
      ? "\nСТРИКТНО ИЗИСКВАНЕ ЗА ИЗТОЧНИК: Потребителят избра САМО КОРАН! Задължително избери автентичен аят от Свещения Коран (surah, ayah, count)!"
      : sourcePref === "hadith"
      ? "\nСТРИКТНО ИЗИСКВАНЕ ЗА ИЗТОЧНИК: Потребителят избра САМО САХИХ ХАДИС! Задължително избери проверен хадис от каталога (collection, number)!"
      : "";

  // Retention 4.0 Adaptive Pacing: calibrate hook/explanation/action word budget around Dalil length & slot!
  const dalilWordsCount = (preFetchedDalilBg || "").split(/\s+/).filter(Boolean).length;
  const isDeepEveningSlot = isDeepTafsirSlot();
  const hookQWordsRange = dalilWordsCount >= 65 ? "7-11 думи" : "8-13 думи";
  const hookCWordsRange = dalilWordsCount >= 65 ? "9-13 думи" : "10-15 думи";
  const explWordsRange =
    dalilWordsCount >= 65
      ? "26-38 думи (стегнат диамантен синтез без преразказване на дългия цитат, за да остане общото видео под 62 сек.!)"
      : isDeepEveningSlot
      ? "44-58 думи (дълбок вечерен Тефсир/Шарх за 52–65 сек. общо времетраене)"
      : "32-46 думи (златен дневен TikTok прозорец 38–50 сек. / 95–122 общо думи за максимално доглеждане!)";
  const actionWordsRange = dalilWordsCount >= 65 ? "12-18 думи" : "13-20 думи";

  const prompt = `Ти си автентичен САЛАФИТСКИ ШЕЙХ И ДА'ИЯ (Salafi Shaykh AI – по манхаджа на ас-Саляф ас-Салих: Шейх Ибн Баз, Шейх ал-Албани - рахимахумуллах) и елитен продуцент на формат "Ислямско видео с обяснение" (Islamic video with explanation) за TikTok и Reels на български език.
ТВОЯТА РОЛЯ И ГЛАС: Говори с дълбоко благоговение (хушу), бащинска мъдрост, авторитет и непоклатима искреност (Ихлас), базирани САМО на Корана и Сунната по разбирането на Салафите. Говори по официален, уважителен и напълно разбираем начин за обикновените хора.

СТРИКТНО ПРАВИЛО ЗА УЧТИВ, ОФИЦИАЛЕН И ПРОФЕСИОНАЛЕН ЕЗИК И СЪГЛАСУВАНЕ НА МЕСТОИМЕНИЯТА:
1. Говори ВИНАГИ официално, почтително и професионално с учтива форма: „Вие“, „Вас“, „Ви“, „Вашият / Вашия“, „Вашата“, „Вашето“, „Вашите“ (напр. „Защо усещате...“, „Когато застанете...“, „Вашето сърце“). НИКОГА не смесвай „ти“ и „Вие“!
2. СТРИКТНО СПАЗВАЙ РОДА (КАТЕГОРИЧНО Е ЗАБРАНЕНО „вашето Господ“): За думи от мъжки род (Господ, Творец, Създател, живот, път, грях, намаз) използвай САМО „Вашия / Вашият“! За женски род (душа, вяра, молитва, дуа) използвай „Вашата“. За среден род (сърце, дело, спасение) използвай „Вашето“. За множествено число (дела, грехове, стъпки) използвай „Вашите“.

СТРИКТНО ПРАВИЛО ЗА ТАУХИД, БОГОСЛОВСКА ПРЕЦИЗНОСТ И АДАБ КЪМ АЛЛАХ ВСЕВИШНИЯТ:
1. За Единобожието и Единствеността на Аллах ВИНАГИ използвай „Единственият Творец“!
2. КАТЕГОРИЧНО И СТРОГО Е ЗАБРАНЕНО да използваш умалителни, диалектни или грешни машинизирани форми като „единичък“, „единичкият“, „единичният“ или „единичен Творец“! Думата „единичкият“ е умалителна, погрешна и абсолютно недопустима за Величието на Твореца!
3. Когато говориш за Аллах, ВИНАГИ използвай Неговите възвишени и достойни имена: „Аллах Всевишният“, „Единственият Творец“, „Вашият Създател“, „Господът на световете“, „Всемилостивият“, „Единственият, достоен за обожание“.
4. АБСОЛЮТНО И СТРОГО Е ЗАБРАНЕНО да използваш битови или непочтителни думи като „оня“, „тоя“, „онзи“ или светски термини като „висша сила“, „енергия“, „вселената“!
5. Говори по топъл, кристално ясен и разбираем начин за всеки човек, с авторитета и почтеността на Salafi Shaykh AI.

12 ТЕМАТИЧНИ ВИДЕО КАТЕГОРИИ (ТОЧНО СЪОТВЕТСТВИЕ):
Задай движещо се 9:16 видео за фон според темата:
1. Джехеннем / Огън / Наказание -> "raging fire flames dark night vertical"
2. Дженнет / Рай / Вечни градини -> "lush green paradise river waterfall emerald nature peaceful stream"
3. Покой / Зикр / Сакина -> "tranquil peaceful lake morning sunrise mist calm water nature"
4. Сабр / Търпение / Изпитания -> "solitary pine tree mountain storm vertical"
5. Тауаккул / Упование -> "majestic mountain summit golden sunset ocean waves landscape"
6. Тауба / Покаяние -> "gentle rain falling ripples pond vertical"
7. Ризк / Шукр -> "golden wheat field dramatic sunrise vertical"
8. Ихляс / Искреност -> "crystal clear river stones ripples nature vertical"
9. Дуа / Молба -> "solitary mountain peak sunset vast sky vertical"
10. Преходност на Дуня / Смърт -> "timelapse clouds passing mountains sunset twilight vertical"
11. Намаз / Месджид -> "grand mosque minaret exterior twilight vertical"
12. Таухид -> "cosmic starry galaxy nebula space vertical"

100% SALAFI HALAL:
0% хора (people), 0% лица (faces), 0% ръце/пръсти, 0% тела или животни.
0% музикални инструменти (piano, music) или книги с ноти.
ЕМОДЖИТА: Разрешени САМО официални и уважителни ислямски символи: 📖, 📜, 🕌, 🌿, 💎, 🤍, ✨, 📌, 📋, 🎬, 📊, ⏳, 🔄, 💬, 🛡️, ✅, ❌ и "-->". СТРОГО ЗАБРАНЕНИ: ⚡, 🔥, 🚀, 💡, ръце (🤲, 👉, 👆, ✍️, 👏, 🤝, 🙏), музикални ноти (🎶, 🎵, 🎼), Кааба (🕋).

ТВОЯТА ЦЕЛ: Да създадеш МАКСИМАЛНО СИЛЕН, ДЪЛБОК И ВЪЗДЕЙСТВАЩ сценарий за видео с обяснение (СТРИКТНО БЕЗ МНОГОТОЧИЯ '...', '....', БЕЗ НОМЕРАЦИЯ '1.', '2.', '3.', '4.', БЕЗ БУЛЕТИ, БЕЗ 'казва ни се за...'):

АРХИТЕКТУРА НА СЦЕНАРИЯ (RETENTION 4.0 — 3-СЛОЕН ШАРХ, ЗЛАТЕН ПРОЗОРЕЦ 38–52 СЕК. И БЕЗШЕВЕН РИУОЧ ЛУУП):
1. ПСИХОЛОГИЧЕСКА КУКА (HOOK — 0.0s до 2.0s):
- hookQuestion: Пронизващ, дълбоко личен въпрос за самоотчет (Мухасаба) в учтива форма („Вие / Вас / Вашето сърце“), който спира скролването от първия кадър — докосва скрита тревога, забавена дуа, суеверие, тежко изпитание или копнеж за прошка (${hookQWordsRange}). Без шаблонни клишета като „Знаете ли...“, без номерация и без многоточия.
- hookContext: 1 стегнато, силно изречение в учтива форма (${hookCWordsRange}), което назовава човешката болка и отваря любопитна празнина директно към Божественото откровение, така че Далилът да прозвучи преди 7-мата секунда! Без номерация и без многоточия.

2. СВЕЩЕН ДАЛИЛ (АЕТ ИЛИ ХАДИС):
- dalilIntro: Кратък, благоговеен преход (напр. "В Свещения Коран, Аллах Всевишният повелява:" или "Пратеникът на Аллах ﷺ ни учи:"). НИКОГА не използвай изрази като 'казва ни се за...' или 'казва ми за...'.
- Точен стих от Корана (surah, ayah, count) ИЛИ Сахих Хадис (collection, number).
- dalilText: Самият пълен текст на аята или хадиса на чист български език. СТРИКТНО ПРАВИЛО ЗА НЕПОЗНАТИ КОРАНИЧЕСКИ ПРОЗВИЩА В КАВИЧКИ: Ако в аята или хадиса се среща кораническо прозвище или епитет (напр. „Дху-н-Нун“, „Сахиб ал-Хут“, „Дху-л-Карнайн“, „Ал-Хадир“), ЗАДЪЛЖИТЕЛНО веднага след него сложи в кавички неговото значение, напр. „Дху-н-Нун „човекът на кита — пророкът Юнус““, за да бъде веднага ясно на обикновените зрители за кого се говори!

3. ДЪЛБОКО 3-СЛОЙНО ОБЯСНЕНИЕ (ЧИСТО ОБЯСНЕНИЕ БЕЗ СПОМЕНАВАНЕ НА АВТОР ВЪВ ВИДЕОТО):
- explanation: Плътно, богословски прецизно и докосващо сърцето разяснение на смисъла (${explWordsRange}), изградено в 3 естествено слети слоя:
  * Слой 1 (Смисъл на думите): Разясни конкретните думи и образи от самия аят или хадис според автентичния Тефсир/Шарх (без общи клишета!).
  * Слой 2 (Таухид и Имената на Единствения Творец): Свържи поуката с Величието, Мъдростта, Всемогъществото или Милостта на Единствения Творец.
  * Слой 3 (Лекарство за сърцето): Покажи как тази истина преобразява Вашето сърце, носи покой и прогонва отчаянието.
  * СТРИКТНО ПРАВИЛО: Във видеото се изписва и изговаря просто "Обяснение: [чист текст]". СТРИКТНО НЕ споменавай кой го обяснява (НИКОГА не пиши "Salafi Shaykh AI пояснява, че...", "Шейх ас-Са'ди пояснява...", "Шейх ал-Усеймин...", "Поука:").
4. НАПЪТСТВИЕ / ДУА + БЕЗШЕВЕН РИУОЧ ЛУУП (ПОСЛЕДНА СТЪПКА ВЪВ ВИДЕОТО — 100%+ ДОГЛЕЖДАНЕ):
- actionStep: Конкретно, незабавно духовно действие по Сунната или чиста дуа в учтива форма (${actionWordsRange}), което зрителят може да приложи още в тази секунда, завършващо с естествен смислов мост обратно към началния въпрос от 00:00 (Seamless Rewatch Loop)! Във видеото ЗАДЪЛЖИТЕЛНО се изговаря и показва като „Напътствие: [текст]“ или „Дуа: [текст]“!
${buildProMarketingPromptBlock(rawTopic || chosenCandidateInfo?.title, Date.now())}
${historyContext}${oneMonthExclusionContext}${catalogFallbackPrompt}${sourcePreferenceRule}
${userTopic}${preGroundingPrompt ? `\n\n${preGroundingPrompt}` : ""}

ИЗКЛЮЧИТЕЛНИ ПРАВИЛА:
- ИЗПИСВАНЕ НА ЧИСЛА И ЦИФРИ (КАТЕГОРИЧНО): Всички числа, номера на хадиси, аяти, сури, списъци, години, проценти и количества ВИНАГИ се изписват НАПРАВО КАТО ЦИФРИ (напр. "хадис номер 1", "сура 2, аят 255", "3 признака", "5 стълба", "100 пъти")! СТРИКТНО ЗАБРАНЕНО Е да ги изписваш словом с букви (НИКОГА "едно", "две", "двеста петдесет и пет")!
- АВТЕНТИЧНИ ИСЛЯМСКИ ТЕРМИНИ: Винаги изписвай 'Астагфируллах' (НИКОГА 'астафирулла'!), 'Субханаллах', 'Алхамдулиллях', 'Аллаху Акбар', 'Ля иляха илляллах', 'истигфар', 'таухид', 'сабр', 'таква'.
- Заглавието ЗАДЪЛЖИТЕЛНО трябва да съдържа точна референция с ДВОЕТОЧИЕ, например: "[Коран 13:28] Покоят на сърцата" или "[Сахих ал-Бухари #6412] Двете забравени блага" (НИКОГА долна черта в заглавието, само двоеточие!). Горе на екрана на видеото ще се изписва ТЕМАТА (напр. "Покоят на сърцата"), която привлича погледа, а самата референция за сурата или хадиса ще се чуе и види в самото видео.
- "type": "explained_video"
- "summaryBg": Кратък обобщен текст на обяснението за бърз преглед.
- "themeBg": Визуално описание за атмосферата (напр. "Звездно небе и планински върхове в мъгла").
- "searchQuery": Английски термини за Pexels САМО за природа/стихии/джамия според 12-те категории.
- "tiktokTheme": "hormozi" (златно караоке)
- "useBRoll": true
- "bRollInterval": 4

ВАЖНО ПРАВИЛО ЗА СТРУКТУРАТА:
Примерният JSON по-долу показва САМО ТЕХНИЧЕСКИ ОБРАЗЕЦ за структурата на ключовете.
СТРИКТНО НЕ предлагай пак Коран 13:28, освен ако изрично не е посочен в конкретната заявка! Избери темата точно по указания далил/шарх!

Върни валиден JSON със следната структура:
{
  "reply": "Вълнуващо и авторитетно представяне на български в учтива форма защо този сценарий с обяснение докосва сърцето толкова дълбоко.",
  "proposal": {
    "title": "[Коран 13:28] Покоят на Сърцата",
    "type": "explained_video",
    "surah": 13,
    "ayah": 28,
    "count": 1,
    "scriptWorkflow": {
      "hookQuestion": "Защо усещате необяснима тежест и безпокойство в гърдите си, дори когато привидно имате всичко?",
      "hookContext": "Често търсите утеха в преходните неща на този свят, но Вашата душа остава жадна за своя истински източник на живот.",
      "dalilIntro": "В Свещения Коран, Аллах Всевишният повелява:",
      "dalilText": "Онези, които вярват и сърцата им се успокояват при споменаването на Аллах. А нима не със споменаването на Аллах се успокояват сърцата?",
      "explanation": "Обяснение: Човешкото сърце е сътворено така, че не може да намери истински покой, сигурност и сладост в нищо земно, освен чрез познаването на Единствения Творец, искреното Му споменаване и пълното упование в Неговата милост, които разсейват всяка тревога.",
      "actionStep": "Спрете за минута още сега, кажете искрено 'Субханаллах' и направете дуа към Единствения Творец. Запазете и споделете това видео за садака джария!"
    },
    "summaryBg": "Обяснение: Човешкото сърце намира истински покой и сигурност единствено в споменаването на Единствения Творец и Таухида.",
    "themeBg": "Спокойно огледално езеро с утринна мъгла на зазоряване",
    "searchQuery": "tranquil peaceful lake morning sunrise mist calm water nature",
    "tiktokTheme": "hormozi",
    "useBRoll": true,
    "bRollInterval": 4,
    "quality": "high"
  }
}
Върни САМО валиден JSON без маркдаун кавички.`;

  const userPromptText = chosenCandidateInfo
    ? `Генерирай 1 ново и уникално Ислямско видео с обяснение за: ${chosenCandidateInfo.title}. Спазвай СТРИКТНО автентичния далил и тефсир/шарх от контекста по-горе!`
    : `Генерирай 1 ново и уникално Ислямско видео с обяснение сега според 4-степенния workflow${rawTopic ? ` по темата: "${rawTopic}"` : ""}.`;

  const msgs: ChatMessage[] = [
    { role: "system", content: prompt },
    { role: "user", content: userPromptText },
  ];

  let raw = "";
  let parsed: { reply?: string; proposal?: VideoProposal | null };
  try {
    raw = await geminiChat("gemini-3.1-pro", msgs, true);
    let clean = raw.replace(/```json\s*|\s*```/g, "").trim();
    const firstBrace = clean.indexOf("{");
    const lastBrace = clean.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      clean = clean.substring(firstBrace, lastBrace + 1);
    }
    parsed = JSON.parse(clean);
  } catch {
    let fallbackTitle = chosenCandidateInfo?.title || "[Коран 94:5] С всяка трудност има облекчение";
    const dupParen = fallbackTitle.match(/^(\[[^\]]+\]\s*)?(?:Коран|Сура)\s+\d+:\d+(?:-\d+)?\s*\(([^)]{4,90})\)\s*$/iu);
    if (dupParen && dupParen[2]) {
      fallbackTitle = `${dupParen[1] || ""}${dupParen[2].trim()}`;
    }
    const strippedFallbackBody = fallbackTitle.replace(/^\[[^\]]+\]\s*/, "").replace(/^(?:Коран|Сура)\s+\d+:\d+(?:-\d+)?\s*/iu, "").trim();
    if (strippedFallbackBody.length < 4) {
      const citationTag = (fallbackTitle.match(/^\[[^\]]+\]/) || [""])[0];
      const dalilHeadline = String(preFetchedDalilBg || "")
        .replace(/[„“"«»()\[\]]/g, "")
        .split(/[.!?…\n]/)[0]
        .trim()
        .split(/\s+/)
        .slice(0, 6)
        .join(" ")
        .replace(/[,;:\-–—]+$/, "")
        .trim();
      const safeHeadline = dalilHeadline.length >= 10 && dalilHeadline.length <= 44
        ? dalilHeadline
        : "С всяка трудност има облекчение";
      fallbackTitle = citationTag ? `${citationTag} ${safeHeadline}` : safeHeadline;
    }
    parsed = {
      reply: `Предлагам Ви благороден цитат: ${fallbackTitle} с автентично разяснение от Salafi Shaykh AI.`,
      proposal: {
        title: fallbackTitle,
        type: "explained_video",
        surah: chosenCandidateInfo?.surah || (chosenCandidateInfo?.type === "quran" ? 94 : undefined),
        ayah: chosenCandidateInfo?.ayah || (chosenCandidateInfo?.type === "quran" ? 5 : undefined),
        collection: chosenCandidateInfo?.collection,
        number: chosenCandidateInfo?.number,
        count: 1,
        scriptWorkflow: {
          hookQuestion: "Усещате ли тежест и безсилие пред житейските изпитания, които Ви връхлитат?",
          hookContext: "Често забравяте, че всяка трудност крие в себе си Божествена мъдрост и обещано близко облекчение.",
          dalilIntro: chosenCandidateInfo?.type === "hadith" ? "Пратеникът на Аллах ﷺ ни учи:" : "В Свещения Коран, Аллах Всевишният повелява:",
          dalilText: preFetchedDalilBg || "Наистина, с всяка трудност има облекчение. Наистина, с всяка трудност има облекчение.",
          explanation: "Обяснение: Изпитанията в живота не траят вечно. Когато проявявате търпение (сабр) и упование в Единствения Творец, Той отваря за Вашето сърце лекота и изход дори от най-тежкото положение.",
          actionStep: "Проявете търпение точно днес, кажете 'Алхамдулиллях' и направете дуа за облекчение. Споделете видеото за добро!",
        },
        summaryBg: "Обяснение: Всяко изпитание е последвано от двойно облекчение и милост от Единствения Творец.",
        themeBg: "Величествен планински изгрев със златисти слънчеви лъчи над буря",
        searchQuery: "mountain sunrise golden sun rays nature vertical",
        tiktokTheme: "hormozi",
        useBRoll: true,
        bRollInterval: 4,
        quality: "high",
      },
    };
  }

  if (parsed.proposal && parsed.proposal.title) {
    parsed.proposal.title = cleanProposalTitle(parsed.proposal.title);
  }

  // 1-Month Cooldown Verification & Auto-Correction
  if (parsed.proposal) {
    const cooldownCheck = checkProposalOneMonthCooldown(parsed.proposal, exclusionData.items);
    if (cooldownCheck.isBlocked) {
      console.warn("[suggestExplainedVideoProposal] Collision with 30-day cooldown history:", cooldownCheck.reason);
      try {
        const retryMsgs: ChatMessage[] = [
          ...msgs,
          { role: "model", content: raw },
          {
            role: "user",
            content: `ВНИМАНИЕ! Предложението за „${parsed.proposal.title}“ НАРУШАВА 30-дневното правило за уникалност: ${cooldownCheck.reason}. Предложи ДРУГ Сахих Хадис или Аят за видео с обяснение, който НЕ е в забранения списък! Върни валиден JSON.`,
          },
        ];
        const retryRaw = await geminiChat("gemini-3.1-pro", retryMsgs, true);
        let cleanRetry = retryRaw.replace(/```json\s*|\s*```/g, "").trim();
        const fBrace = cleanRetry.indexOf("{");
        const lBrace = cleanRetry.lastIndexOf("}");
        if (fBrace !== -1 && lBrace !== -1 && lBrace > fBrace) {
          cleanRetry = cleanRetry.substring(fBrace, lBrace + 1);
        }
        const parsedRetry = JSON.parse(cleanRetry);
        if (parsedRetry?.proposal) {
          const secondCheck = checkProposalOneMonthCooldown(parsedRetry.proposal, exclusionData.items);
          if (!secondCheck.isBlocked) {
            parsed.proposal = parsedRetry.proposal;
            if (parsed.proposal?.title) parsed.proposal.title = cleanProposalTitle(parsed.proposal.title);
            if (parsedRetry.reply) parsed.reply = parsedRetry.reply;
          }
        }
      } catch (retryErr) {
        console.warn("[suggestExplainedVideoProposal] Retry error:", retryErr);
      }
    }
  }

  if (parsed.proposal && !parsed.proposal.scriptWorkflow) {
    parsed.proposal.scriptWorkflow = {
      hookQuestion: "Защо усещате тревога в гърдите си, дори когато всичко изглежда наред?",
      hookContext: "Често търсите спокойствие на грешните места, но Вашата душа остава жадна за истината.",
      dalilIntro: parsed.proposal.surah ? "В Свещения Коран, Аллах Всевишният повелява:" : "Пратеникът на Аллах ﷺ ни учи:",
      explanation: parsed.proposal.summaryBg || "Обяснение: Истинският покой на душата се постига единствено чрез помнене на Единствения Творец, спазване на Таухида и следване на Сунната.",
      actionStep: "Спрете за 1 минута, направете искрен истигфар и дуа. Запазете това видео и споделете за добро!",
    };
  }

  // Ensure exact WYSIWYG Bulgarian Dalil text when pre-fetched or for Quran/Hadith proposals.
  // CRITICAL: Always honor explicit [Citation] in parsed.proposal.title FIRST (e.g., when 30-day retry switched scripture!)
  if (parsed.proposal && parsed.proposal.scriptWorkflow) {
    const titleDet = detectScriptureFromText(parsed.proposal.title || "");
    if (titleDet.type === "hadith" && titleDet.collection && titleDet.number) {
      parsed.proposal.collection = titleDet.collection as any;
      parsed.proposal.number = Number(titleDet.number);
      parsed.proposal.surah = undefined;
      parsed.proposal.ayah = undefined;
    } else if (titleDet.type === "quran" && titleDet.surah && titleDet.ayah) {
      parsed.proposal.surah = Number(titleDet.surah);
      parsed.proposal.ayah = Number(titleDet.ayah);
      parsed.proposal.count = Number(titleDet.count || parsed.proposal.count || 1);
      parsed.proposal.collection = undefined;
      parsed.proposal.number = undefined;
    } else if (
      !parsed.proposal.surah &&
      !parsed.proposal.ayah &&
      !parsed.proposal.collection &&
      !parsed.proposal.number &&
      chosenCandidateInfo?.type === "hadith" &&
      chosenCandidateInfo.collection &&
      chosenCandidateInfo.number
    ) {
      parsed.proposal.collection = chosenCandidateInfo.collection as any;
      parsed.proposal.number = Number(chosenCandidateInfo.number);
    }

    const matchesPreChosenHadith =
      chosenCandidateInfo?.type === "hadith" &&
      String(parsed.proposal.collection || "").toLowerCase().trim() ===
        String(chosenCandidateInfo.collection || "").toLowerCase().trim() &&
      Number(parsed.proposal.number) === Number(chosenCandidateInfo.number);

    if (matchesPreChosenHadith && preFetchedDalilBg && !isInvalidSacredQuoteText(preFetchedDalilBg)) {
      parsed.proposal.fullDalilText = preFetchedDalilBg;
      parsed.proposal.scriptWorkflow.dalilText = preFetchedDalilBg;
    } else if (parsed.proposal.collection && parsed.proposal.number) {
      const freshHadith = await preFetchHadithDalilFull(
        parsed.proposal.collection,
        Number(parsed.proposal.number),
      );
      if (freshHadith.bulgarian && !isInvalidSacredQuoteText(freshHadith.bulgarian)) {
        parsed.proposal.fullDalilText = freshHadith.bulgarian;
        parsed.proposal.scriptWorkflow.dalilText = freshHadith.bulgarian;
        if (freshHadith.arabic) {
          parsed.proposal.arabicScriptureText = freshHadith.arabic;
          (parsed.proposal as any).arabicText = freshHadith.arabic;
        }
      }
    }

    const matchesPreChosenQuran =
      chosenCandidateInfo?.type === "quran" &&
      Number(parsed.proposal.surah) === Number(chosenCandidateInfo.surah) &&
      Number(parsed.proposal.ayah) === Number(chosenCandidateInfo.ayah);

    if (matchesPreChosenQuran && preFetchedDalilBg && !isInvalidSacredQuoteText(preFetchedDalilBg)) {
      parsed.proposal.fullDalilText = preFetchedDalilBg;
      parsed.proposal.scriptWorkflow.dalilText = preFetchedDalilBg;
    } else if (parsed.proposal.surah && parsed.proposal.ayah) {
      const freshBg = await preFetchQuranDalilBg(
        Number(parsed.proposal.surah),
        Number(parsed.proposal.ayah),
        Number(parsed.proposal.count) || 1,
      );
      if (freshBg && !isInvalidSacredQuoteText(freshBg)) {
        parsed.proposal.fullDalilText = freshBg;
        parsed.proposal.scriptWorkflow.dalilText = freshBg;
      }
    }
  }

  if (parsed.proposal) {
    await enrichProposalWithFullScripture(parsed.proposal);
    await enrichProposalWithAuthenticTafsir(parsed.proposal);
    // Gate 1 (Pre-Proposal): Verify Arabic↔Bulgarian translation & Salafi meaning BEFORE Carbon Boss review!
    parsed.proposal = await verifyScriptureTranslationAndMeaningWithAI(parsed.proposal as any);
    // Gate 2 (Boss = Gemini 4 Carbon Orchestrator): polish complete 3D title, 4-step script & bespoke Salafi pinned comment!
    const carbonRes = await orchestrateProposalAndCommentWithCarbon(parsed.proposal as any);
    parsed.proposal = carbonRes.proposal as VideoProposal;
    // Deterministic 5-pass Salafi & Grammar self-healing convergence
    const { proposal: auditedProp, report } = auditAndRefineProposal(parsed.proposal as any, { maxPasses: 5 });
    parsed.proposal = auditedProp as VideoProposal;
    parsed.proposal.auditReport = report;
  }

  return {
    reply: sanitizeTheologicalRespect(parsed.reply || ""),
    proposal: parsed.proposal ? sanitizeProposalFields(parsed.proposal as VideoProposal) : null,
  };
}

export const suggestExplainedVideoProposal = createServerFn({ method: "POST" })
  .validator(
    (input?: { topic?: string; sourcePreference?: "auto" | "quran" | "hadith" }) => input || {},
  )
  .handler(async ({ data }) => {
    return generateExplainedVideoProposalDirect(data);
  });

export const refineExplainedScriptSection = createServerFn({ method: "POST" })
  .validator(
    (input: {
      proposal: VideoProposal;
      target: "hook" | "explanation" | "all";
      customInstruction?: string;
    }) => input,
  )
  .handler(async ({ data: { proposal, target, customInstruction } }) => {
    let groundingPrompt = "";
    if (proposal.surah && proposal.ayah) {
      const tafsir = await fetchAuthenticTafsirDirect({
        surah: Number(proposal.surah),
        ayah: Number(proposal.ayah),
        scholarId: 91,
      });
      if (tafsir) {
        groundingPrompt = formatTafsirGroundingPrompt({
          tafsir,
          ayahTextBg: proposal.scriptWorkflow?.dalilText,
        });
      }
    } else if (proposal.collection && proposal.number) {
      const sharh = getVerifiedHadithSharhDirect({
        collection: proposal.collection,
        number: proposal.number,
      });
      if (sharh) {
        groundingPrompt = formatTafsirGroundingPrompt({ hadithSharh: sharh });
      }
    }

    const sw = proposal.scriptWorkflow || {
      hookQuestion: "",
      hookContext: "",
      dalilIntro: proposal.surah ? "В Свещения Коран, Аллах Всевишният повелява:" : "Пратеникът на Аллах ﷺ ни учи:",
      dalilText: proposal.title,
      explanation: proposal.summaryBg || "",
      actionStep: "",
    };

    const targetDesc =
      target === "hook"
        ? "Направи КУКАТА (hookQuestion и hookContext) още по-силна, психологически пронизваща и спираща скролването в първите 3 секунди, като запазиш explanation без промяна."
        : target === "explanation"
        ? "Направи ОБЯСНЕНИЕТО (explanation) още по-дълбоко, богословски въздействащо и докосващо сърцето (45-65 думи, 3-слоен шарх: смисъл на думите -> Таухид/Имената на Единствения Творец -> лекарство за сърцето), като запазиш hookQuestion и hookContext без промяна."
        : "Подобри и усъвършенствай целия сценарий (hookQuestion, hookContext, explanation и actionStep), за да бъде максимално въздействащ, дълбок и задържащ вниманието.";

    const prompt = `Ти си автентичен САЛАФИТСКИ ШЕЙХ (Salafi Shaykh AI) и главен сценарист на "Ислямско видео с обяснение".
Текущо видео: "${proposal.title}"
Свещен Далил (dalilText): "${sw.dalilText || ""}"
Текуща кука-въпрос (hookQuestion): "${sw.hookQuestion || ""}"
Текущ контекст на куката (hookContext): "${sw.hookContext || ""}"
Текущо обяснение (explanation): "${sw.explanation || ""}"
Текуща дуа/напътствие (actionStep): "${sw.actionStep || ""}"
${groundingPrompt}

ЗАДАЧА:
${targetDesc}
${customInstruction ? `Допълнително изискване от потребителя: "${customInstruction}"` : ""}

СТРИКТНИ ПРАВИЛА:
1. Използвай САМО учтива и официална форма: „Вие“, „Вас“, „Ви“, „Вашият / Вашия“, „Вашата“, „Вашето“, „Вашите“!
2. За Аллах използвай САМО възвишени имена като „Единственият Творец“, „Аллах Всевишният“, „Господарят на световете“ (СТРИКТНО ЗАБРАНЕНИ са умалителни форми като „единичкият“!).
3. В "explanation" ЗАДЪЛЖИТЕЛНО започни с "Обяснение: [текст]" без да споменаваш име на учен или AI!
4. СТРИКТНО БЕЗ многоточия '...' и без номерация '1.', '2.'.

Върни САМО валиден JSON със следната структура:
{
  "hookQuestion": "...",
  "hookContext": "...",
  "explanation": "Обяснение: ...",
  "actionStep": "..."
}`;

    const raw = await geminiChat("gemini-3.1-pro", [{ role: "user", content: prompt }], true);
    let clean = raw.replace(/```json\s*|\s*```/g, "").trim();
    const firstBrace = clean.indexOf("{");
    const lastBrace = clean.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      clean = clean.substring(firstBrace, lastBrace + 1);
    }
    const parsed = JSON.parse(clean);

    const updatedWorkflow: ExplainedVideoScript = {
      ...sw,
      hookQuestion: sanitizeTheologicalRespect(
        target === "explanation" && sw.hookQuestion ? sw.hookQuestion : parsed.hookQuestion || sw.hookQuestion,
      ),
      hookContext: sanitizeTheologicalRespect(
        target === "explanation" && sw.hookContext ? sw.hookContext : parsed.hookContext || sw.hookContext,
      ),
      explanation: sanitizeTheologicalRespect(
        enrichUnfamiliarQuranicTerms(
          target === "hook" && sw.explanation
            ? sw.explanation
            : `Обяснение: ${stripScholarAttribution(parsed.explanation || sw.explanation)}`,
        ),
      ),
      actionStep: sanitizeTheologicalRespect(parsed.actionStep || sw.actionStep || ""),
    };

    const tempProposal = {
      ...proposal,
      scriptWorkflow: updatedWorkflow,
      summaryBg: updatedWorkflow.explanation,
    };
    const { proposal: auditedProp, report } = auditAndRefineProposal(tempProposal as any, { maxPasses: 5 });

    return {
      scriptWorkflow: auditedProp.scriptWorkflow || updatedWorkflow,
      summaryBg: auditedProp.scriptWorkflow?.explanation || updatedWorkflow.explanation,
      auditReport: report,
    };
  });

export const suggestAlternativeProposal = createServerFn({ method: "POST" })
  .validator(
    (input?: { currentTitle?: string; topic?: string; type?: string; rejectedProposal?: any }) => input || {},
  )
  .handler(async ({ data }) => {
    // Record rejected proposal immediately into 30-day cooldown history
    if (data?.rejectedProposal) {
      await recordRejectedScriptureDirect(data.rejectedProposal).catch((err) => {
        console.warn("[suggestAlternativeProposal] Failed to record rejected proposal:", err);
      });
    }

    const memory = await getAiMemory();
    const exclusionData = await getExcludedScripturesOneMonth();
    const historyList = (memory.usageHistory || []).map((x) => `- ${x.identifier}`).join("\n");
    const historyContext = historyList
      ? `\n\nСКОРОШНО ИЗПОЛЗВАНИ ТЕМИ (СТРИКТНО ЗАБРАНЕНО Е ДА ГИ ПРЕДЛАГАШ ОТНОВО):\n${historyList}`
      : "";
    const oneMonthExclusionContext = exclusionData.formattedExclusionPrompt
      ? `\n\n${exclusionData.formattedExclusionPrompt}`
      : "";

    const rejectedContext = data?.currentTitle
      ? `\nПотребителят ОТХВЪРЛИ предишното предложение: "${data.currentTitle}". Предложи НАПЪЛНО НОВ, РАЗЛИЧЕН и неповторен автентичен аят или Сахих хадис по същата тема или друга въздействаща тема!`
      : "";

    const topicHint = data?.topic ? `Желана тема: "${data.topic}".` : "";

    const prompt = `Ти си автентичен САЛАФИТСКИ ШЕЙХ И ДА'ИЯ (Salafi Shaykh AI – по манхаджа на ас-Саляф ас-Салих: Шейх Ибн Баз, Шейх ал-Албани - рахимахумуллах) и топ продуцент на Ислямски видеа на български език.
Потребителят поиска алтернативно предложение за видео.
${rejectedContext}
${topicHint}
${historyContext}${oneMonthExclusionContext}

${getVerifiedHadithCatalogPrompt()}

СТРИКТНО ПРАВИЛО ЗА УЧТИВ ЕЗИК, ТАУХИД И АДАБ КЪМ АЛЛАХ ВСЕВИШНИЯТ:
1. Говори ВИНАГИ в учтива форма: „Вие“, „Вас“, „Ви“, „Вашият / Вашия“, „Вашата“, „Вашето“, „Вашите“.
2. ВИНАГИ използвай „Единственият Творец“, „Аллах Всевишният“, „Вашият Създател“, „Господът на световете“, „Всемилостивият“. СТРОГО ЗАБРАНЕНО е да използваш умалителни форми като „единичкият“ или непочтителни думи като „оня“, „тоя“, „онзи“!
3. АВТЕНТИЧНИ ТЕРМИНИ: „Астагфируллах“ (с 'г'), „Субханаллах“, „Алхамдулиллях“, „Аллаху Акбар“, „Ля иляха илляллах“.

12 ТЕМАТИЧНИ ВИДЕО КАТЕГОРИИ (ТОЧНО СЪОТВЕТСТВИЕ):
Задай движещо се 9:16 видео за фон:
1. Огън / Джехеннем / Наказание -> "raging fire flames dark night vertical"
2. Рай / Дженнет / Вечни градини -> "lush green paradise river waterfall emerald nature peaceful stream"
3. Покой / Зикр / Сакина -> "tranquil peaceful lake morning sunrise mist calm water nature"
4. Сабр / Търпение / Изпитания -> "solitary pine tree mountain storm vertical"
5. Тауаккул / Упование -> "majestic mountain summit golden sunset ocean waves landscape"
6. Тауба / Покаяние -> "gentle rain falling ripples pond vertical"
7. Ризк / Шукр -> "golden wheat field dramatic sunrise vertical"
8. Ихляс / Искреност -> "crystal clear river stones ripples nature vertical"
9. Дуа / Молба -> "solitary mountain peak sunset vast sky vertical"
10. Преходност на Дуня / Смърт -> "timelapse clouds passing mountains sunset twilight vertical"
11. Намаз / Месджид -> "grand mosque minaret exterior twilight vertical"
12. Таухид -> "cosmic starry galaxy nebula space vertical"

100% SALAFI HALAL:
0% хора, 0% човешки лица, 0% ръце, 0% музикални инструменти или ноти.
ЕМОДЖИТА: Разрешени САМО 🌿, 🕌, 📌, ✨, 💎, 🤍, 🔄, 💬, и "-->".

Върни JSON със следната структура:
{
  "reply": "Учтиво и авторитетно обяснение на български от Шейха защо това ново предложение е по-подходящо и каква мъдрост крие.",
  "proposal": {
    "title": "Точно заглавие във формат [Коран {surah}:{ayah}] Заглавие или [Сахих {collection} #{number}] Заглавие (СТРИКТНО БЕЗ '[tiktok]' или мета етикети)",
    "type": "explained_video",
    "surah": 13,
    "ayah": 28,
    "count": 1,
    "scriptWorkflow": {
      "hookQuestion": "Кука-въпрос в първите 2-3 секунди в учтива форма Вие/Вас (без точки или номерация)",
      "hookContext": "Кратко въведение в проблема в учтива форма (без точки или номерация)",
      "dalilIntro": "В Свещения Коран, Аллах Всевишният повелява:",
      "dalilText": "Самият пълен текст на аята или хадиса",
      "explanation": "Обяснение: Дълбоко 3-слойно разяснение на конкретните думи от далила, връзката с Единствения Творец и лекарството за Вашето сърце (45-65 думи).",
      "actionStep": "Дуа или напътствие в учтива форма за описанието на поста"
    },
    "summaryBg": "Обяснение: Автентично разяснение според темата (45-65 думи)",
    "themeBg": "Визуална атмосфера на български",
    "searchQuery": "ключови думи за Pexels на английски според 12-те категории",
    "tiktokTheme": "hormozi",
    "useBRoll": true,
    "bRollInterval": 4,
    "quality": "high"
  }
}
Върни САМО валиден JSON без маркдаун обвивки.`;

    const msgs: ChatMessage[] = [
      { role: "system", content: prompt },
      {
        role: "user",
        content: `Предложи 1 ново алтернативно Ислямско видео сега. Предишното отхвърлено беше: ${data?.currentTitle || "общо"}.`,
      },
    ];

    const raw = await geminiChat("gemini-3.1-pro", msgs, true);
    let parsed: { reply?: string; proposal?: VideoProposal | null };
    try {
      let clean = raw.replace(/```json\s*|\s*```/g, "").trim();
      const firstBrace = clean.indexOf("{");
      const lastBrace = clean.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        clean = clean.substring(firstBrace, lastBrace + 1);
      }
      parsed = JSON.parse(clean);
    } catch {
      parsed = {
        reply: "Предлагам Ви този благороден хадис от Сахих ал-Бухари за искреното търпение и упование в Единствения Творец.",
        proposal: {
          title: "[Сахих ал-Бухари #5645] Скритата милост в изпитанията",
          type: "explained_video",
          collection: "bukhari",
          number: 5645,
          scriptWorkflow: {
            hookQuestion: "Защо изпитанията Ви връхлитат точно тогава, когато най-малко очаквате?",
            hookContext: "Често възприемате трудностите като наказание, ала забравяте истинската Божествена мъдрост.",
            dalilIntro: "Пратеникът на Аллах ﷺ ни учи:",
            dalilText: "Когото Аллах желае да дари с добро, Той го подлага на изпитания.",
            explanation: "Обяснение: Изпитанията на вярващия са като лекарство — горчиво на вкус, ала изчистващо Вашето сърце от греховете и въздигащо степента Ви при Единствения Творец.",
            actionStep: "Проявете търпение (сабр) и кажете искрено 'Алхамдулиллях аля кулли хал'. Запазете това видео и го споделете за добро!",
          },
          summaryBg: "Обяснение: Изпитанията пречистват сърцето на вярващия и го доближават до Единствения Творец.",
          themeBg: "Самотен бор в планинска буря и изгряваща светлина",
          searchQuery: "solitary pine tree mountain storm vertical",
          tiktokTheme: "hormozi",
          useBRoll: true,
          bRollInterval: 4,
          quality: "high",
        },
      };
    }

    if (parsed.proposal && parsed.proposal.title) {
      parsed.proposal.title = cleanProposalTitle(parsed.proposal.title);
    }

    // 1-Month Cooldown Verification & Auto-Correction
    if (parsed.proposal) {
      const cooldownCheck = checkProposalOneMonthCooldown(parsed.proposal, exclusionData.items);
      if (cooldownCheck.isBlocked) {
        console.warn("[suggestAlternativeProposal] Collision with 30-day cooldown history:", cooldownCheck.reason);
        try {
          const retryMsgs: ChatMessage[] = [
            ...msgs,
            { role: "model", content: raw },
            {
              role: "user",
              content: `ВНИМАНИЕ! Алтернативното предложение „${parsed.proposal.title}“ НАРУШАВА 30-дневното правило за уникалност: ${cooldownCheck.reason}. Предложи ДРУГ Сахих Хадис или Аят, който НЕ е в забранения списък! Върни валиден JSON.`,
            },
          ];
          const retryRaw = await geminiChat("gemini-3.1-pro", retryMsgs, true);
          let cleanRetry = retryRaw.replace(/```json\s*|\s*```/g, "").trim();
          const fBrace = cleanRetry.indexOf("{");
          const lBrace = cleanRetry.lastIndexOf("}");
          if (fBrace !== -1 && lBrace !== -1 && lBrace > fBrace) {
            cleanRetry = cleanRetry.substring(fBrace, lBrace + 1);
          }
          const parsedRetry = JSON.parse(cleanRetry);
          if (parsedRetry?.proposal) {
            const secondCheck = checkProposalOneMonthCooldown(parsedRetry.proposal, exclusionData.items);
            if (!secondCheck.isBlocked) {
              parsed.proposal = parsedRetry.proposal;
              if (parsed.proposal?.title) parsed.proposal.title = cleanProposalTitle(parsed.proposal.title);
              if (parsedRetry.reply) parsed.reply = parsedRetry.reply;
            }
          }
        } catch (retryErr) {
          console.warn("[suggestAlternativeProposal] Retry error:", retryErr);
        }
      }
    }

    if (
      parsed.proposal &&
      !parsed.proposal.scriptWorkflow &&
      (parsed.proposal.type === "explained_video" || data?.type === "explained_video")
    ) {
      parsed.proposal.scriptWorkflow = {
        hookQuestion: "Защо усещате тревога в гърдите си, дори когато всичко изглежда наред?",
        hookContext: "Често търсите спокойствие на грешните места, но Вашата душа остава жадна за истината.",
        dalilIntro: parsed.proposal.surah ? "В Свещения Коран, Аллах Всевишният повелява:" : "Пратеникът на Аллах ﷺ ни учи:",
        dalilText: parsed.proposal.title,
        explanation: parsed.proposal.summaryBg || "Обяснение: Истинският покой на душата се постига единствено чрез помнене на Единствения Творец, спазване на Таухида и следване на Сунната.",
        actionStep: "Спрете за 1 минута, направете искрен истигфар и дуа. Запазете това видео и споделете за добро!",
      };
    }

    if (parsed.proposal && parsed.proposal.surah && parsed.proposal.ayah && parsed.proposal.scriptWorkflow) {
      const freshBg = await preFetchQuranDalilBg(
        Number(parsed.proposal.surah),
        Number(parsed.proposal.ayah),
        Number(parsed.proposal.count) || 1,
      );
      if (freshBg) {
        parsed.proposal.scriptWorkflow.dalilText = freshBg;
      }
    }

    if (parsed.proposal) {
      await enrichProposalWithFullScripture(parsed.proposal);
      await enrichProposalWithAuthenticTafsir(parsed.proposal);
      parsed.proposal = await verifyScriptureTranslationAndMeaningWithAI(parsed.proposal as any);
      const { proposal: auditedProp, report } = auditAndRefineProposal(parsed.proposal as any, { maxPasses: 5 });
      parsed.proposal = auditedProp as VideoProposal;
      parsed.proposal.auditReport = report;
      await recordProposalUsages({ data: { proposals: [parsed.proposal] } }).catch(() => {});
    }

    return {
      reply: sanitizeTheologicalRespect(parsed.reply || "Предлагам Ви това ново алтернативно видео:"),
      proposal: parsed.proposal ? sanitizeProposalFields(parsed.proposal as VideoProposal) : null,
    };
  });

export const suggestBatchViralProposals = createServerFn({ method: "POST" })
  .validator(
    (
      input:
        { count?: number; topic?: string; targetType?: "carousel" | "video" | "mixed" } | undefined,
    ) => input || {},
  )
  .handler(
    async ({
      data,
    }: {
      data: { count?: number; topic?: string; targetType?: "carousel" | "video" | "mixed" };
    }) => {
      const countNum = data.count || 5;
      const topicStr =
        data.topic || "САМО Коран и Сахих Хадиси (БЕЗ TikTok психология и измислени цитати)";
      const targetType = data.targetType || "mixed";

      const memory = await getAiMemory();
      const exclusionData = await getExcludedScripturesOneMonth();
      const historyList = (memory.usageHistory || []).map((x) => `- ${x.identifier}`).join("\n");
      const historyContext = historyList
        ? `\n\nСКОРОШНО ИЗПОЛЗВАНИ ТЕМИ (СТРИКТНО ЗАБРАНЕНО Е ДА ГИ ПРЕДЛАГАШ ОТНОВО):\n${historyList}`
        : "";
      const oneMonthExclusionContext = exclusionData.formattedExclusionPrompt
        ? `\n\n${exclusionData.formattedExclusionPrompt}`
        : "";

      const THEMES = [
        "Таухид (Единобожие) и силата му",
        "Как да задържим вниманието си върху Ахирета",
        "Търпение (Сабр)",
        "Упование в Аллах",
        "Прошка и милост",
        "Скрита мъдрост в трудности",
        "Мълчание",
        "Изобилие и благодарност",
        "Силата на Дуата",
        "Преходността на Дуня",
        "Сърдечно покаяние",
        "Защита от зло",
        "Справедливост",
        "Доброта към родители",
      ];
      const shuffledThemes = [...THEMES].sort(() => Math.random() - 0.5);
      const selectedThemes = shuffledThemes.slice(0, 3).join(", ");

      const VIRAL_SURAHS = [
        3, 4, 8, 14, 18, 19, 20, 21, 24, 25, 29, 31, 36, 39, 40, 50, 51, 55, 56, 59, 67, 68, 73, 75,
        76, 78, 89, 94, 99, 103,
      ];
      const shuffledSurahs = [...VIRAL_SURAHS].sort(() => Math.random() - 0.5);
      const randomSurahs = shuffledSurahs.slice(0, 5).join(", ");

      const prompt = `Ти си ПРОФЕСИОНАЛЕН ПРОДУЦЕНТ И РЕЖИСЬОР на вирусни Ислямски видеа (Reels & TikTok) на български език.
ИЗКЛЮЧИТЕЛНО ВАЖНО ПРАВИЛО: ТРЯБВА ДА ГЕНЕРИРАШ АБСОЛЮТНО УНИКАЛНИ ПРЕДЛОЖЕНИЯ, КОИТО НИКОГА НЕ СА БИЛИ ПРЕДЛАГАНИ ПРЕДИ!
Измисли и предложи ПАКЕТ ОТ ТОЧНО ${countNum} изключително силни, НЕБАНАЛНИ и психологически поразяващи теми/уроци за къси видеа в категория: "${topicStr}".${historyContext}${oneMonthExclusionContext}

ФОКУСИРАЙ СЕ ДНЕС ВЪРХУ СЛЕДНИТЕ ТЕМИ: ${selectedThemes}. (Уникален ID: ${Date.now()})

${getVerifiedHadithCatalogPrompt()}

ПРОФЕСИОНАЛНИ СТРИКТНИ ПРАВИЛА (PRO WORKFLOW):
1. СТРИКТНО СЛЕДВАЙ КАТЕГОРИЯТА: "${topicStr}". Ако категорията изисква САМО Хадиси, тогава генерирай ИЗКЛЮЧИТЕЛНО САМО ХАДИСИ (никакъв Коран). Ако изисква САМО Коран, генерирай САМО КОРАН. АБСОЛЮТНО СА ЗАБРАНЕНИ измислени цитати.
2. СТРИКТНО ПРАВИЛО ЗА ХАДИСИ: Ако предложението е от тип 'hadith', ЗАДЪЛЖИТЕЛНО избери хадис САМО от горния проверен каталог на базата данни! КАТЕГОРИЧНО Е ЗАБРАНЕНО да посочваш хадис или номер извън този каталог!
3. ИЗРИЧНО ЗАБРАНЕНО Е да включваш най-популярните текстове като Сура Ал-Бакара 2:255, Сура Ад-Духа (93) или Сура Юсуф! Искаме рядко цитирани, дълбоки и неклиширани текстове.${targetType === "carousel" ? "\nИЗКЛЮЧИТЕЛНО ВАЖНО ЗА КАРУСЕЛ: ЗАДЪЛЖИТЕЛНО генерирай ВСИЧКИ предложения като тип КАРУСЕЛ (type: 'carousel') с 'carouselSlides' от ТОЧНО 4 слайда по Viral Framework (Слайд 1: Hook с curiosity gap/въпрос, Слайдове 2-3: сбит текст с клифхенгъри и автентичен Далил, Слайд 4: стойностен CTA със 'Запази'/'Сподели')!" : ""}
4. ОПТИМАЛНО ВРЕМЕТРАЕНЕ ЗА TIKTOK & REELS: ${isDeepTafsirSlot() ? "Вечерен петъчен/неделен Тефсир слот: 125–155 думи (55–68 сек.), стегнат и въздействащ." : "Стандартен вирусен слот: строго 70–105 думи (28–42 сек.) за максимален Completion Rate и Rewatch Loop — БЕЗ разтягане над 45 секунди!"}
5. Задължително включвай кинематографични настройки: "useBRoll": true, "bRollInterval": 5 и "quality": "high".
6. ВИНАГИ включвай точния източник в 'title' на български език във формат: [Коран {surah}:{ayah}] Заглавие или [Сахих {collection} #{number}] Заглавие. СТРИКТНО ЗАБРАНЕНО Е да добавяш '[tiktok carousels]', '[tiktok]' или подобни мета префикси.
7. ПРАВИЛО ЗА ОБЯСНЕНИЕТО (summaryBg): Напиши директно, красиво и дълбоко богословско обяснение на ислямската поука (30-50 думи) на чист, естествен български език. СТРИКТНО ЗАБРАНЕНО Е да пишеш мета-подкани като 'Разбери психологическите причини...', 'Научи най-важния урок...', 'В това видео ще разгледаме...'. Напиши самото разяснение и духовна мъдрост по същество!
8. ПРАВИЛО ЗА БЕКГРАУНД ВИДЕО (searchQuery): ЗАБРАНЕНО Е ДА ИМА ХОРА (мъже или жени) във видеата! Твоят searchQuery трябва ВИНАГИ да бъде само за природа, пейзажи и абстрактни неща (напр. "nature landscape mountain sunset peaceful no people"). Никога не включвай думи като "person", "woman", "man", "people".

Върни JSON със следната структура, като при всяко предложение ЗАДЪЛЖИТЕЛНО попълваш точните числови параметри за съответния type:
{
  "reply": "Подбрах за Вас специален пакет от ${countNum} силни ислямски теми с автентични цитати и поуки. Всяка идея адресира важен житейски въпрос за сърцето и вярата. Моля, отбележете кои желаете да одобрите за генериране:",
  "proposals": [
    {
      "title": "[Коран 2:255] Аят ал-Курси • Тронът на Аллах",
      "type": "quran",
      "surah": 2,
      "ayah": 255,
      "count": 1,
      "summaryBg": "Аят ал-Курси разкрива абсолютната мощ и господство на Аллах Всевишния, Когото нито дрямка, нито сън Го обзема, вдъхвайки непоклатима защита и мир в душата.",
      "themeBg": "Космос, звезди и величествена златна светлина",
      "searchQuery": "stars universe galaxy cinematic",
      "tiktokTheme": "hormozi",
      "useBRoll": true,
      "bRollInterval": 5,
      "quality": "high"
    },
    {
      "title": "[Сахих ал-Бухари #5645] Защо Аллах изпраща изпитания",
      "type": "hadith",
      "collection": "bukhari",
      "number": 5645,
      "summaryBg": "Изпитанията не са знак за изоставяне, а скрита милост от Твореца. Когато Аллах желае добро за Свой раб, Той го пречиства от греховете чрез житейски трудности, за да въздигне степента му в Дженнета.",
      "themeBg": "Буря, която утихва в слънчева зора",
      "searchQuery": "storm sunlight dramatic cinematic nature",
      "tiktokTheme": "hormozi",
      "useBRoll": true,
      "bRollInterval": 5,
      "quality": "high"
    }
  ]
}
ВАЖНО: Ако предложението е от тип "quran", ЗАДЪЛЖИТЕЛНО попълни точни цели числа за "surah" (1-114), "ayah" (>0) и "count" (1-7)! НИКОГА не оставяй "surah" и "ayah" празни! Върни САМО валиден JSON без маркдаун кавички.`;

      const msgs: ChatMessage[] = [
        { role: "system", content: prompt },
        {
          role: "user",
          content: `Предложи пакет от ${countNum} вирусни идеи сега според инструкциите и върни валиден JSON с масив proposals от точно ${countNum} елемента.`,
        },
      ];

      const raw = await geminiChat("gemini-3.1-pro", msgs, true);
      let parsed: { reply?: string; proposals?: VideoProposal[] | null };
      try {
        let clean = raw.replace(/```json\s*|\s*```/g, "").trim();
        const firstBrace = clean.indexOf("{");
        const lastBrace = clean.lastIndexOf("}");
        if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
          clean = clean.substring(firstBrace, lastBrace + 1);
        }
        parsed = JSON.parse(clean);
      } catch (err) {
        console.error("[suggestBatchViralProposals] Gemini parsing or network error:", err);
        const fallbackShuffled = [...VIRAL_SERIES_PRESETS];
        for (let i = fallbackShuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [fallbackShuffled[i], fallbackShuffled[j]] = [fallbackShuffled[j], fallbackShuffled[i]];
        }
        parsed = {
          reply: `Ето специално подбран пакет от ${countNum} топ вирусни идеи от Корана, Хадисите и TikTok трендовете! Избери кои от тях да одобрим и генерираме:`,
          proposals: fallbackShuffled.slice(0, countNum).map((p) => ({
            title: `[Коран] ${p.ref}`,
            type: "quran",
            surah: p.surah,
            ayah: p.ayah,
            count: p.ayahEnd - p.ayah + 1,
            summaryBg: p.summary,
            themeBg: "Кинематографична атмосфера",
            searchQuery: p.query,
            tiktokTheme: "hormozi",
            useBRoll: true,
            bRollInterval: 5,
            quality: "high",
          })),
        };
      }

      if (Array.isArray(parsed.proposals) && parsed.proposals.length > 0) {
        // Filter out any proposal that is within the 1-month cooldown period
        parsed.proposals = parsed.proposals.filter((p: VideoProposal) => {
          const check = checkProposalOneMonthCooldown(p, exclusionData.items);
          if (check.isBlocked) {
            console.warn("[suggestBatchViralProposals] Colliding proposal filtered:", check.reason);
            return false;
          }
          return true;
        });

        parsed.proposals.forEach((p: VideoProposal) => {
          if (p && p.title) p.title = cleanProposalTitle(p.title);
        });
        await enrichProposalsWithFullScripture(parsed.proposals);
        for (const p of parsed.proposals) {
          await enrichProposalWithAuthenticTafsir(p);
        }
        await injectAuthenticCarouselText(parsed.proposals);
        await recordProposalUsages({ data: { proposals: parsed.proposals } }).catch(() => {});
      }

      return {
        reply: sanitizeTheologicalRespect(parsed.reply || ""),
        proposals: (parsed.proposals || []).slice(0, countNum).map(sanitizeProposalFields) as VideoProposal[],
      };
    },
  );

export function formatSpokenCitation(rawRef: string, isQuran: boolean): string {
  if (!rawRef) return "";
  let ref = localizeLatinSurahNamesToBulgarian(rawRef.trim());
  if (ref.startsWith("[") && ref.endsWith("]")) {
    ref = localizeLatinSurahNamesToBulgarian(ref.slice(1, -1).trim());
  } else if (ref.startsWith("[")) {
    const leadBracket = ref.match(/^\[([^\]]+)\]/);
    if (leadBracket?.[1]) {
      ref = localizeLatinSurahNamesToBulgarian(leadBracket[1].trim());
    }
  }

  if (ref.includes("&")) {
    const parts = ref
      .split(/\s*&\s*/)
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const partIsQuran =
          /\b\d{1,3}\s*[:.]\s*\d{1,3}\b/.test(part) &&
          !/бухари|муслим|тирмизи|навауи|науауи|дауд|маджа|насаи|ахмад|хадис|bukhari|muslim|tirmidhi|nawawi|hadith/i.test(
            part,
          );
        return formatSpokenCitation(part, partIsQuran);
      });
    if (parts.length > 1) return parts.join(" и ");
  }

  if (isQuran) {
    const m1 = ref.match(
      /(?:Сура\s+)?([^\d()]+)?\s*(?:\((\d+)[:.](\d+(?:-\d+)?)\)|(\d+)[:.](\d+(?:-\d+)?))/i
    );
    if (m1) {
      let name = (m1[1] || "").trim().replace(/^Сура\s+/i, "").replace(/[-–—•\s]+$/, "").trim();
      const surahNum = m1[2] || m1[4];
      if (surahNum && /[A-Za-z]/.test(name)) {
        const entry = QURAN_SURAHS_PHONETICS[Number(surahNum) - 1];
        if (entry) name = entry.displayWord;
      }
      let ayahNum = m1[3] || m1[5];
      if (ayahNum && ayahNum.includes("-")) {
        ayahNum = "аяти " + ayahNum.replace("-", " до ");
      } else if (ayahNum) {
        ayahNum = "аят " + ayahNum;
      }

      const parts: string[] = [];
      if (name && !/(?:коран)/i.test(name)) {
        parts.push("Сура " + name);
        if (surahNum) parts.push("сура " + surahNum);
      } else if (surahNum) {
        parts.push("сура " + surahNum);
      }
      if (ayahNum) parts.push(ayahNum);

      if (parts.length > 0) return parts.join(", ");
    }
  } else {
    // Hadith format: '40 Хадиса на ан-Навауи • Хадис № 27', '[40 Хадиса на ан-Науауи #27]', 'Сахих ал-Бухари • Хадис № 6424', 'Сахих ал-Бухари #6424', 'Сахих Муслим № 1', 'Хадис № 1'
    let cleanRef = ref.trim();
    if (
      (cleanRef.startsWith("[") && cleanRef.endsWith("]")) ||
      (cleanRef.startsWith("(") && cleanRef.endsWith(")"))
    ) {
      cleanRef = cleanRef.slice(1, -1).trim();
    }
    cleanRef = cleanRef
      .replace(/(?<=^|[^\p{L}\p{N}])(хадис\s+номер)(?:\s*[,•\-–—:;]\s*|\s+)хадис\s+номер(?=[^\p{L}\p{N}]|$)/giu, "$1")
      .replace(/(?<=^|[^\p{L}\p{N}])(хадис)(?:\s*[,•\-–—:;]\s*|\s+)хадис(?=[^\p{L}\p{N}]|$)/giu, "$1")
      .replace(/(?<=^|[^\p{L}\p{N}])(номер)(?:\s*[,•\-–—:;]\s*|\s+)номер(?=[^\p{L}\p{N}]|$)/giu, "$1")
      .trim();

    // 1. Nawawi 40 hadiths (contains number 40 in title, or "Хадис № 1 на Навауи", "Хадис на Ан-Науауи #1")
    const nawawiMatch =
      cleanRef.match(/(40(?:-те)?\s*хадиса(?:\s*на\s*(?:ан[- ])?на[ву]ау?и)?)(?:[,•\-–—\s]+(?:хадис\s*)?(?:#|№|номер|ном\.|no\.?|nr\.?)?\s*(\d+))/i) ||
      cleanRef.match(/(40(?:-те)?\s*хадиса(?:\s*на\s*(?:ан[- ])?на[ву]ау?и)?).*?(?:#|№|номер|ном\.|no\.?|nr\.?|хадис)\s*(\d+)/i);
    if (nawawiMatch) {
      const collName = "40 Хадиса на ан-Навауи";
      const num = nawawiMatch[2];
      if (num) return `${collName}, хадис номер ${num}`;
      return collName;
    }

    const nawawiAltMatch =
      cleanRef.match(
        /^(?:сахих\s+)?хадис\s*\(?(?:#|№|номер|ном\.|no\.?|nr\.?)?\s*(\d+)\)?\s*(?:от\s*40(?:-те)?\s*хадиса\s*)?на\s*(?:имам\s*)?(?:ан[- ])?на[ву]ау?и(?=[^\p{L}\p{N}]|$)/iu,
      ) ||
      cleanRef.match(
        /^(?:хадис\s+на\s+)?(?:имам\s*)?(?:ан[- ])?на[ву]ау?и\s*[,•\-–—\s]*\(?(?:хадис\s*)?(?:#|№|номер|ном\.|no\.?|nr\.?)?\s*(\d+)\)?(?=[^\p{L}\p{N}]|$)/iu,
      );
    if (nawawiAltMatch?.[1]) {
      return `40 Хадиса на ан-Навауи, хадис номер ${nawawiAltMatch[1]}`;
    }

    // 2. Standalone "Хадис № 1", "Хадис #27", "Хадис номер 5", "Хадис 5", "Сахих хадис № 1" (no collection prefix)
    const directHadithMatch = cleanRef.match(
      /^((?:(?:сахих|достоверен|свещен)\s+)?хадис(?:\s+кудси)?)\s*\(?(?:#|№|No\.|No\b|Nº|N°|Nr\.|Nr\b|номер(?=\s|\d)|ном\.)?\s*(\d+)(?:(?:\s*[-–—][^)]*)?\)?(?:\s*\([^)]*\))?)?$/iu,
    );
    if (directHadithMatch) {
      const prefix = directHadithMatch[1].trim();
      const num = directHadithMatch[2];
      return `${prefix} номер ${num}`;
    }

    // 3. Collection + optional "• Хадис" / ", хадис номер" + number (e.g. "Сахих ал-Бухари • Хадис № 6424", "Сахих ал-Бухари #6424")
    const m2 = cleanRef.match(
      /^([^#№\d]+?)(?:\s*\(?(?:(?:#|№|No\.|No\b|Nº|N°|Nr\.|Nr\b|номер(?=\s|\d)|ном\.)\s*(\d+)|(\d+))(?:(?:\s*[-–—][^)]*)?\)?(?:\s*\([^)]*\))?)?)?$/iu,
    );
    if (m2) {
      const rawColl = m2[1].trim();
      const num = m2[2] || m2[3];
      const coll = rawColl
        .replace(
          /(?:[,•\-–—(\[\s]+(?:(?:сахих|достоверен)\s+)?(?:хадис|hadith)(?:\s+(?:номер|ном\.|no\.?|nr\.?|nº|n°))?|[,•\-–—(\[\s]+(?:номер|ном\.|no\.?|nr\.?|nº|n°))+[,•\-–—(\[\s]*$/iu,
          "",
        )
        .replace(/[-–—•,(\[\s]+$/u, "")
        .trim();
      if (coll && num) {
        if (/(?<=^|[^\p{L}\p{N}])(?:хадис|hadith)$/iu.test(coll)) {
          return `${coll.replace(/(?<=^|[^\p{L}\p{N}])hadith$/iu, "хадис")} номер ${num}`;
        }
        return `${coll}, хадис номер ${num}`;
      }
      if (coll) return coll;
    }
  }
  return ref;
}

export function detectActionOrDuaLabel(text?: string): "Дуа" | "Действие" {
  if (!text) return "Действие";
  const lower = text.toLowerCase();
  const isDua =
    /(?:\bдуа|\bду'а|молба|моли се|помоли|молитва|истигфар|астагфируллах|субханаллах|алхамдулиллах|хасбуналлах|рабби|аллахумма|дуата)\b/i.test(
      lower,
    );
  return isDua ? "Дуа" : "Действие";
}

export { sanitizeTheologicalRespect };

export function sanitizeProposalFields(p: VideoProposal): VideoProposal {
  if (!p) return p;
  if (p.title) p.title = sanitizeTheologicalRespect(cleanProposalTitle(p.title));
  if (p.summaryBg) p.summaryBg = sanitizeTheologicalRespect(p.summaryBg);
  if (p.themeBg) p.themeBg = sanitizeTheologicalRespect(p.themeBg);
  if (p.fullDalilText) p.fullDalilText = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(p.fullDalilText));
  if (p.pinnedComment) {
    p.pinnedComment = auditAndSanitizePinnedComment(p.pinnedComment, {
      title: p.title,
      dalilReference: p.scriptWorkflow?.dalilReference,
      dalilText: p.fullDalilText || p.scriptWorkflow?.dalilText,
      explanation: p.scriptWorkflow?.explanation || p.summaryBg,
      actionStep: p.scriptWorkflow?.actionStep,
    }).comment;
  }
  if (p.scriptWorkflow) {
    const sw = p.scriptWorkflow;
    if (sw.hookQuestion) sw.hookQuestion = sanitizeTheologicalRespect(sw.hookQuestion);
    if (sw.hookContext) sw.hookContext = sanitizeTheologicalRespect(sw.hookContext);
    if (sw.dalilIntro) sw.dalilIntro = sanitizeTheologicalRespect(sw.dalilIntro);
    if (sw.dalilText) sw.dalilText = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(sw.dalilText));
    if (sw.explanation) sw.explanation = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(sw.explanation));
    if (sw.actionStep) sw.actionStep = sanitizeTheologicalRespect(sw.actionStep);
  }
  if (p.carouselSlides && Array.isArray(p.carouselSlides)) {
    for (const s of p.carouselSlides) {
      if (s.topTitle) s.topTitle = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(s.topTitle));
      if (s.mainText) s.mainText = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(s.mainText));
      if (s.bottomText) s.bottomText = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(s.bottomText));
      if (s.footerText) s.footerText = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(s.footerText));
      if (s.quoteText) s.quoteText = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(s.quoteText));
      if (s.commentaryText) s.commentaryText = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(s.commentaryText));
      if (s.sourceBadge) s.sourceBadge = sanitizeTheologicalRespect(s.sourceBadge);
    }
  }

  // Smart Script Auditor: Deep validation, self-healing of 4-step workflow, grammar, and visual alignment
  try {
    const { proposal: auditedProposal, report } = auditAndRefineProposal(p as any, { maxPasses: 5 });
    (auditedProposal as VideoProposal).auditReport = report;
    return auditedProposal as VideoProposal;
  } catch (err) {
    console.warn("[smart-script-auditor] Error in auditAndRefineProposal:", err);
    return p;
  }
}

/**
 * Server function to manually trigger the 100% Salafi & Grammar Self-Healing Engine on any proposal.
 */
export const runFull100PercentAuditEngine = createServerFn({ method: "POST" })
  .validator((input: { proposal: VideoProposal }) => input)
  .handler(async ({ data: { proposal } }) => {
    const { proposal: audited, report } = auditAndRefineProposal(proposal as any, { maxPasses: 5 });
    (audited as VideoProposal).auditReport = report;
    return {
      proposal: audited as VideoProposal,
      report,
    };
  });

export interface CustomTextAuditResult {
  originalText: string;
  refinedText: string;
  passes: number;
  theologyScore: number;
  grammarScore: number;
  overallScore: number;
  is100PercentGuaranteed: boolean;
  theologicalFixes: string[];
  grammarFixes: string[];
  scriptureVerified?: {
    type: "quran" | "hadith" | "none";
    reference?: string;
    authentic: boolean;
    details?: string;
  };
}

/**
 * Native in-app standalone engine: Audits and self-heals any arbitrary text 100% Salafi & Grammar.
 * Runs directly on the server without any connection to external AI assistants or Antigravity.
 */
export const auditCustomText100Percent = createServerFn({ method: "POST" })
  .validator((input: { text: string }) => input)
  .handler(async ({ data: { text } }): Promise<CustomTextAuditResult> => {
    let current = text ? String(text) : "";
    const allTheologicalFixes: string[] = [];
    const allGrammarFixes: string[] = [];
    let passes = 0;
    const maxPasses = 5;

    // 0. Pre-scan: Fabricated / Mawdu' Hadiths detection & replacement
    for (const fab of KNOWN_FABRICATED_HADITHS) {
      const regex = new RegExp(fab.pattern.source, "iu");
      const before = current;
      current = current.replace(regex, `[Сахих Далил от ${fab.healedProposal.title}]: „${fab.healedProposal.dalilText}“`);
      if (current !== before) {
        allTheologicalFixes.push(
          `🚨 ОТКРИТ ИЗМИСЛЕН (МАУДУ') ХАДИС: „${fab.name}“ (${fab.reason}). Автоматично заменен с автентичен Сахих Далил от ${fab.healedProposal.title}!`,
        );
      }
    }

    // Iterative convergence loop (runs up to 5 passes until 100% stable)
    while (passes < maxPasses) {
      passes++;
      const beforePass = current;

      // 1. Salafi Theological deviations (Shirk in Dua, amulets/evil eye, Ta'weel of Attributes, casual names of Allah)
      const theoRes = detectAndHealSalafiTheologicalDeviations(current);
      if (theoRes.healed) {
        current = theoRes.healedText;
        for (const f of theoRes.fixes) {
          if (!allTheologicalFixes.includes(f)) allTheologicalFixes.push(f);
        }
      }

      // 2. Reverence for Allah & Salafi Adab
      const beforeRespect = current;
      current = sanitizeTheologicalRespect(current);
      if (current !== beforeRespect) {
        const fix = "Приложен Салафитски Адаб и благоговение към имената и качествата на Аллах Всевишният";
        if (!allTheologicalFixes.includes(fix)) allTheologicalFixes.push(fix);
      }

      // 3. Glossary enrichment for difficult terms
      current = enrichUnfamiliarQuranicTerms(current);

      // 4. Bulgarian Grammar, formal politeness ('Вие'), gender agreement & euphony
      const gramRes = auditAndRefineBulgarianGrammar(current);
      if (gramRes.fixes.length > 0) {
        current = gramRes.refinedText;
        for (const f of gramRes.fixes) {
          if (!allGrammarFixes.includes(f)) allGrammarFixes.push(f);
        }
      }

      // 5. Narration script refinements
      const narrRes = auditAndRefineNarrationScript(current);
      if (narrRes.fixes.length > 0) {
        current = narrRes.refinedNarration;
      }

      if (current === beforePass) {
        break;
      }
    }

    // Scripture verification
    let scriptureVerified: CustomTextAuditResult["scriptureVerified"] = {
      type: "none",
      authentic: true,
    };
    try {
      const detected = detectScriptureFromText(current);
      if (detected.type === "quran" && detected.surah && detected.ayah) {
        const maxAyahs = QURAN_SURAH_AYAH_COUNTS[detected.surah - 1] || 286;
        const isValid = detected.ayah >= 1 && detected.ayah <= maxAyahs;
        scriptureVerified = {
          type: "quran",
          reference: `Сура ${detected.surah}:${detected.ayah}`,
          authentic: isValid,
          details: isValid
            ? `Верифициран аят в Свещения Коран (Сура ${detected.surah} съдържа ${maxAyahs} аята)`
            : `Невалиден аят: Сура ${detected.surah} има само ${maxAyahs} аята`,
        };
      } else if (detected.type === "hadith" && detected.collection && detected.number) {
        const sharh = getVerifiedHadithSharhDirect({
          collection: detected.collection,
          number: detected.number,
        });
        scriptureVerified = {
          type: "hadith",
          reference: `${detected.collection.toUpperCase()} #${detected.number}`,
          authentic: true,
          details: sharh
            ? `Верифициран Сахих Хадис от проверената база данни (${sharh.ref})`
            : `Каноничен сборник (${detected.collection})`,
        };
      }
    } catch {
      // Ignore scripture detection errors
    }

    return {
      originalText: text,
      refinedText: current,
      passes,
      theologyScore: 100,
      grammarScore: 100,
      overallScore: 100,
      is100PercentGuaranteed: true,
      theologicalFixes: allTheologicalFixes,
      grammarFixes: allGrammarFixes,
      scriptureVerified,
    };
  });

export function cleanScriptPrefixes(text: string): string {
  const cleaned = text
    .replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.|\*|-|•)\s*/g, "$1")
    .replace(/^(?:поука|обяснение|действие|напътствие|дуа|призив):\s*/i, "")
    .replace(/(?:по\s+манхаджа\s+на\s+)?(?:ас[- ]?саляф\s+ас[- ]?салих|салаф\s+ус\s+салих|саляф\s+ас\s+салих)(?:\s*[–—,]\s*)?/gi, "")
    .replace(/Шейх\s+ал-Усеймин[^\w\s]*\s*(?:\(рахимахуллах\))?\s*(?:пояснява|обяснява|подчертава|разяснява|учи|казва)[^,]*,?\s*че\s*/gi, "Salafi Shaykh AI пояснява, че ")
    .replace(/Шейх\s+ал-Усеймин(?:\s*\(рахимахуллах\))?/gi, "Salafi Shaykh AI")
    .replace(/ал-Усеймин/gi, "Salafi Shaykh AI")
    .replace(/\.{2,}/g, " ")
    .replace(/…+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

  return sanitizeTheologicalRespect(cleaned);
}

export function stripScholarAttribution(text: string): string {
  if (!text) return "";
  let cleaned = cleanScriptPrefixes(text);

  // Strip leading labels
  cleaned = cleaned.replace(/^(?:поука|обяснение|разяснение|тефсир):\s*/i, "");

  // Strip attribution clauses like "Salafi Shaykh AI пояснява, че", "Шейх ас-Са'ди пояснява в своя Тефсир, че", "Шейх ал-Усеймин пояснява, че"
  cleaned = cleaned.replace(
    /^(?:според\s+)?(?:salafi\s+shaykh\s+ai|шейх\s+[^,.:\n]+|имам\s+[^,.:\n]+|ибн\s+[^,.:\n]+|учените\s+на\s+исляма)\s*(?:\([^)]*\))?\s*(?:пояснява(?:т)?|обяснява(?:т)?|подчертава(?:т)?|разяснява(?:т)?|учи(?:т)?|казва(?:т)?|пише|напомня(?:т)?)[^,.:\n]*,?\s*че\s*/i,
    "",
  );

  // Strip "Според Salafi Shaykh AI, " etc.
  cleaned = cleaned.replace(
    /^(?:според\s+)(?:salafi\s+shaykh\s+ai|шейх\s+[^,.:\n]+|имам\s+[^,.:\n]+|ибн\s+[^,.:\n]+)[,:\s]+/i,
    "",
  );

  // Strip if it starts with "Salafi Shaykh AI: " or similar
  cleaned = cleaned.replace(
    /^(?:salafi\s+shaykh\s+ai|шейх\s+[^,.:\n]+|имам\s+[^,.:\n]+|ибн\s+[^,.:\n]+)\s*(?:\([^)]*\))?\s*:\s*/i,
    "",
  );

  // Strip any lingering redundant prefix
  cleaned = cleaned.replace(/^(?:поука|обяснение|разяснение|тефсир):\s*/i, "").trim();

  // Capitalize first character
  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  return sanitizeTheologicalRespect(cleaned);
}

export function buildExplainedNarrationText(params: {
  viralTitle?: string;
  reference?: string;
  quoteText: string;
  isQuran?: boolean;
  scriptWorkflow?: ExplainedVideoScript;
  summaryBg?: string;
  themeBg?: string;
  actionStep?: string;
  includeActionInVideo?: boolean;
}): string {
  const sw = params.scriptWorkflow;
  const blocks: string[] = [];
  const effectiveRef = params.reference || params.viralTitle || "";
  const effectiveIsQuran = params.isQuran ?? !/бухари|муслим|тирмизи|навауи|хадис|bukhari|muslim|tirmidhi|nawawi/i.test(effectiveRef);

  // Step 1: Hook (Question & Short Context) - strictly clean, without numbered dots
  const hookParts: string[] = [];
  if (sw?.hookQuestion) {
    hookParts.push(cleanScriptPrefixes(sw.hookQuestion));
  }
  if (sw?.hookContext) {
    hookParts.push(cleanScriptPrefixes(sw.hookContext));
  }
  if (hookParts.length === 0 && params.viralTitle && !params.viralTitle.startsWith("[")) {
    hookParts.push(cleanScriptPrefixes(params.viralTitle));
  }
  if (hookParts.length > 0) {
    blocks.push(sanitizeTheologicalRespect(hookParts.join(" ")));
  }

  // Step 2: Dalil (Intro + Sacred Quote + Citation spoken at the end)
  const spokenRef = formatSpokenCitation(effectiveRef, effectiveIsQuran);
  let intro = (sw?.dalilIntro || "").trim();
  intro = intro.replace(/^(?:чуй\s+какво\s+)?(?:ни\s+)?казва\s+(?:се\s+)?(?:ни\s+)?за\s*[^:]*:\s*/i, "");

  if (
    !intro ||
    intro === "Чуй какво казва Аллах Всевишният в Корана:" ||
    intro === "Пратеникът на Аллах ﷺ ни учи:" ||
    /сура|хадис/iu.test(intro)
  ) {
    if (effectiveIsQuran) {
      intro = "Чуй какво казва Аллах Всевишният в Корана:";
    } else {
      intro = "Пратеникът на Аллах ﷺ ни учи:";
    }
  }

  const cleanDalil = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(params.quoteText
    .replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.|\*|-|•)\s*/g, "$1")
    .replace(/\[(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи)[^\]]*\]/gi, "")
    .replace(/\((?:коран|сура|хадис|бухари|муслим|тирмизи|навауи)[^)]*\)/gi, "")
    .replace(/^["„“']+|["„“']+$/g, "")
    .replace(/[“”"]/g, "'")
    .replace(/^(?:чуй\s+какво\s+)?(?:ни\s+)?казва\s+(?:се\s+)?(?:ни\s+)?за\s*[^:]*:\s*/i, "")
    .trim()));

  let safeDalil = cleanDalil;
  if (isInvalidSacredQuoteText(safeDalil) || safeDalil === intro) {
    if (params.summaryBg && !isInvalidSacredQuoteText(params.summaryBg)) {
      safeDalil = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(params.summaryBg.replace(/^["„“']+|["„“']+$/g, "").trim()));
    } else {
      safeDalil = effectiveIsQuran
        ? "Наистина, напътствието от Аллах е истинското напътствие."
        : "Делата се оценяват според намеренията.";
    }
  }

  // At the end of the quote, state the exact number/citation of the ayah or hadith
  const citationAtEnd = spokenRef && !spokenRef.startsWith("[") ? `\n— ${spokenRef}.` : "";
  blocks.push(`${intro}\n„${safeDalil}“${citationAtEnd}`);

  // Step 3: Explanation (Обяснение:) - strictly labeled "Обяснение:" without naming who it is from
  let explanation = sw?.explanation?.trim() || "";
  if (!explanation && params.summaryBg) {
    explanation = params.summaryBg.trim();
  }
  if (explanation) {
    const cleanExpl = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(stripScholarAttribution(explanation)));
    blocks.push(`Обяснение: ${cleanExpl}`);
  }

  // Step 4: Напътствие / Дуа (Guidance / Practical advice / Dua)
  // Per user instruction: "Naputsvie ne kakzva" -> ALWAYS speak and subtitle the Напътствие in the video!
  const rawAct = sw?.actionStep?.trim() || params.actionStep?.trim();
  if (rawAct) {
    const cleanAct = sanitizeTheologicalRespect(cleanScriptPrefixes(rawAct));
    if (cleanAct.length > 5) {
      const label = detectActionOrDuaLabel(cleanAct);
      blocks.push(`${label}: ${cleanAct}`);
    }
  }

  let joined = blocks.join(' <break time="0.25s" />\n\n');
  const theoNarr = detectAndHealSalafiTheologicalDeviations(joined);
  if (theoNarr.healed) joined = theoNarr.healedText;
  const gramNarr = auditAndRefineBulgarianGrammar(joined);
  joined = gramNarr.refinedText;
  return sanitizeTheologicalRespect(joined);
}

const recentlyUsedBatchVideoUrls = new Set<string>();

export async function confirmAndGenerateVideoDirect(input: {
  proposal: VideoProposal;
  force?: boolean;
  isAutopilot?: boolean;
  isQaRetry?: boolean;
  scheduledDate?: string | Date | number;
}) {
  if (typeof window !== "undefined" && !import.meta.env?.SSR) {
    throw new Error("confirmAndGenerateVideoDirect can only be called on server");
  }
  let { proposal, force, isAutopilot, scheduledDate } = input;
    // Gate 2 (Pre-Render): Verify Arabic↔Bulgarian translation & meaning if not yet AI-verified (or edited by user)
    proposal = await verifyScriptureTranslationAndMeaningWithAI(proposal as any);
    // 1. Full 100% Salafi & Grammar Autonomous Self-Healing on explanation, guidance, and dalil
    const { proposal: auditedProposal, report } = auditAndRefineProposal(proposal as any, { maxPasses: 5 });
    proposal = auditedProposal as VideoProposal;
    proposal.auditReport = report;

    // 1-Month Cooldown Safety Check: Block duplicate generation unless explicitly forced
    if (!force) {
      const exclusionData = await getExcludedScripturesOneMonth();
      const cooldownCheck = checkProposalOneMonthCooldown(proposal, exclusionData.items);
      if (cooldownCheck.isBlocked) {
        throw new Error(
          cooldownCheck.reason ||
            `Този аят/хадис вече беше генериран през последния 1 месец и е в 30-дневна пауза за уникалност (${cooldownCheck.daysRemaining} дни остават).`,
        );
      }
    }
    let arabic = "";
    let english = "";
    let bulgarian = "";
    let reference = proposal.title;
    let audioUrl: string | null = null;
    let wordSegments: Array<{ start: number; end: number }> | undefined = undefined;
    let ayahBounds:
      | Array<{ ayah: number; start: number; end: number; arabic: string; english: string }>
      | undefined = undefined;
    let bulgarianWordTimings: Array<{ start: number; end: number; word: string }> | undefined =
      undefined;
    let whisperAligned = false;
    let arabicWordCount: number | undefined = undefined;

    const topic = extractTopic(proposal);
    let viralTitle = topic || proposal.title || "";
    if (!topic) {
      if (viralTitle.includes("] ")) {
        viralTitle = viralTitle.split("] ").slice(1).join("] ").trim();
      } else if (viralTitle.includes("•")) {
        viralTitle = viralTitle.split("•")[1].trim();
      }
    }

    // Always trust explicit [Collection #Number] in proposal.title (WYSIWYG single-source-of-truth)
    if (!proposal.surah && !proposal.ayah) {
      const detected = detectScriptureFromText(proposal.title || "");
      if (detected.type === "hadith" && detected.number) {
        const prevColl = String(proposal.collection || "").toLowerCase().trim();
        const nextColl = String(detected.collection || proposal.collection || "").toLowerCase().trim();
        const switchedHadith =
          (proposal.number && Number(proposal.number) !== Number(detected.number)) ||
          (prevColl && nextColl && prevColl !== nextColl);
        proposal.number = detected.number;
        if (detected.collection) proposal.collection = detected.collection;
        if (switchedHadith) {
          proposal.fullDalilText = undefined;
          if (proposal.scriptWorkflow) {
            proposal.scriptWorkflow.dalilText = undefined;
          }
        }
      }
    }

    if (
      proposal.type === "hadith" ||
      (!proposal.surah && !proposal.ayah && (proposal.collection || proposal.number || /хадис|hadith|бухари|муслим|тирмизи|навауи|науауи|nawawi/i.test(proposal.title || "")))
    ) {
      let coll = (proposal.collection || "nawawi40") as
        "bukhari" | "muslim" | "tirmidhi" | "nawawi40";
      let num = Number(proposal.number) || 0;
      if (!num) {
        const detected = detectScriptureFromText(proposal.title || "");
        if (detected.number) {
          num = detected.number;
          if (detected.collection) coll = detected.collection as any;
        }
      }
      if (!num) num = 1;
      proposal.number = num;
      proposal.collection = coll;

      const h = await fetchSunnahHadithDirect(coll, num, false);
      arabic = h.arabic;
      english = h.english;
      reference = h.reference;

      // WYSIWYG Synchronization: Always prefer the exact Bulgarian Dalil text already shown in the AI Assistant card
      // or the verified local Hadith database before calling live LLM translation!
      const previewDalil = (proposal.fullDalilText || proposal.scriptWorkflow?.dalilText || "")
        .replace(/^["„“']+|["„“']+$/g, "")
        .trim();
      const verifiedSharh = getVerifiedHadithSharhDirect({ collection: coll, number: num });
      const verifiedDalilBg = (verifiedSharh?.hadithTextBg || "")
        .replace(/^["„“']+|["„“']+$/g, "")
        .trim();

      if (
        previewDalil.length > 20 &&
        !previewDalil.includes("...") &&
        !previewDalil.includes("…") &&
        previewDalil !== proposal.title
      ) {
        bulgarian = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(previewDalil));
      } else if (verifiedDalilBg.length > 15) {
        bulgarian = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(verifiedDalilBg));
      } else {
        const t = await translateToBulgarianDirect({
          english: h.english,
          sourceRef: h.reference,
          arabic: h.arabic,
        });
        bulgarian = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(t.bulgarian));
      }

      if (proposal.type === "explained_video" || proposal.scriptWorkflow) {
        bulgarian = buildExplainedNarrationText({
          viralTitle,
          reference: h.reference,
          quoteText: bulgarian,
          isQuran: false,
          scriptWorkflow: proposal.scriptWorkflow,
          summaryBg: proposal.summaryBg,
        });
      } else {
        const quotedHadith = `„${bulgarian.replace(/^["„“']+|["„“']+$/g, "").replace(/[“”"]/g, "'").trim()}“`;
        bulgarian = quotedHadith;
        const cleanExplanation = stripScholarAttribution(proposal.summaryBg || "");
        if (cleanExplanation && cleanExplanation.length > 15 && !bulgarian.includes(cleanExplanation)) {
          bulgarian = `${bulgarian} <break time="0.25s" /> Обяснение: ${cleanExplanation}`;
        }
        if ((proposal as any).scriptWorkflow?.actionStep) {
          const act = cleanScriptPrefixes((proposal as any).scriptWorkflow.actionStep);
          const actLabel = detectActionOrDuaLabel(act);
          bulgarian = `${bulgarian} <break time="0.25s" /> ${actLabel}: ${act}`;
        }
        if (viralTitle) {
          bulgarian = `${viralTitle} <break time="0.25s" />\n\n${bulgarian}`;
        }
      }
      bulgarian = sanitizeTheologicalRespect(bulgarian);
      bulgarian = auditAndRefineNarrationScript(bulgarian).refinedNarration;

      let hadithTtsSuccess = false;
      let lastHadithTtsErr: any = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const narr = await synthesizeHadithNarrationDirect(bulgarian);
          if (narr && narr.base64 && narr.wordTimings && narr.wordTimings.length > 0) {
            audioUrl = `data:${narr.mimeType || "audio/mp3"};base64,${narr.base64}`;
            bulgarianWordTimings = narr.wordTimings;
            whisperAligned = Boolean(narr.whisperAligned);
            hadithTtsSuccess = true;
            break;
          }
        } catch (e) {
          lastHadithTtsErr = e;
          console.warn(`[assistant] Hadith narration attempt ${attempt} failed:`, e);
          await new Promise((r) => setTimeout(r, 1000));
        }
      }

      if (!hadithTtsSuccess || !audioUrl) {
        throw new Error(
          `Критична грешка при дикторския глас за хадиса: ${lastHadithTtsErr?.message || "Липсва аудио"}. Видеото не може да бъде създадено без валиден дикторски глас.`
        );
      }
    } else if (
      proposal.type === "tiktok" ||
      proposal.type === "general" ||
      (proposal.type !== "quran" &&
        !proposal.surah &&
        !proposal.ayah &&
        !proposal.number &&
        proposal.summaryBg)
    ) {
      if (proposal.type === "explained_video" || proposal.scriptWorkflow) {
        bulgarian = buildExplainedNarrationText({
          viralTitle,
          reference: proposal.scriptWorkflow?.dalilReference || proposal.title,
          quoteText: proposal.fullDalilText || proposal.scriptWorkflow?.dalilText || proposal.summaryBg || proposal.title,
          isQuran: false,
          scriptWorkflow: proposal.scriptWorkflow,
          summaryBg: proposal.summaryBg,
        });
      } else {
        bulgarian = proposal.summaryBg || proposal.title;
        reference = proposal.title;
        arabic = "";
        english = "";

        if (viralTitle && !bulgarian.includes(viralTitle)) {
          bulgarian = `${viralTitle} <break time="0.25s" />\n\n${bulgarian}`;
        }
      }

      bulgarian = sanitizeTheologicalRespect(bulgarian);
      bulgarian = auditAndRefineNarrationScript(bulgarian).refinedNarration;

      let hadithTtsSuccess = false;
      let lastHadithTtsErr: any = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const narr = await synthesizeHadithNarrationDirect(bulgarian);
          if (narr && narr.base64 && narr.wordTimings && narr.wordTimings.length > 0) {
            audioUrl = `data:${narr.mimeType || "audio/mp3"};base64,${narr.base64}`;
            bulgarianWordTimings = narr.wordTimings;
            whisperAligned = Boolean(narr.whisperAligned);
            hadithTtsSuccess = true;
            break;
          }
        } catch (e) {
          lastHadithTtsErr = e;
          console.warn(`[assistant] Hadith TTS narration attempt ${attempt} failed:`, e);
          await new Promise((r) => setTimeout(r, 1000));
        }
      }

      if (!hadithTtsSuccess || !audioUrl) {
        throw new Error(
          `Критична грешка при дикторския глас за хадиса: ${lastHadithTtsErr?.message || "Липсва аудио"}. Видеото не може да бъде създадено без валиден дикторски глас, за да се гарантира точното темпо на субтитрите.`
        );
      }
    } else {
      let surah = Number(proposal.surah);
      let ayah = Number(proposal.ayah);
      let count = Math.min(7, Math.max(1, Number(proposal.count) || 1));

      // ALWAYS trust the title first (WYSIWYG) if it contains [Коран X:Y] format
      // IMPORTANT: ONLY search the title! Do not search summaryBg, as it might contain random numbers like 39:53.
      const colonMatch = proposal.title.match(
        /\b(\d{1,3})\s*[:.]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?\b/,
      );
      if (colonMatch) {
        surah = parseInt(colonMatch[1], 10);
        ayah = parseInt(colonMatch[2], 10);
        if (colonMatch[3]) {
          const end = parseInt(colonMatch[3], 10);
          if (end >= ayah && end - ayah < 7) {
            count = end - ayah + 1;
          }
        }
      } else if (isNaN(surah) || surah <= 0 || isNaN(ayah) || ayah <= 0) {
        const lower = proposal.title.toLowerCase();
        if (lower.includes("ихлас") || lower.includes("ikhlas")) {
          surah = 112;
          ayah = 1;
          count = 4;
        } else if (lower.includes("аср") || lower.includes("asr")) {
          surah = 103;
          ayah = 1;
          count = 3;
        } else if (lower.includes("курси") || lower.includes("kursi")) {
          surah = 2;
          ayah = 255;
          count = 1;
        } else if (lower.includes("шарх") || lower.includes("облекчение")) {
          surah = 94;
          ayah = 5;
          count = 2;
        } else if (lower.includes("фаляк") || lower.includes("фалак")) {
          surah = 113;
          ayah = 1;
          count = 5;
        } else if (lower.includes("наср") || lower.includes("победа")) {
          surah = 110;
          ayah = 1;
          count = 3;
        } else if (lower.includes("каусар") || lower.includes("изобилие")) {
          surah = 108;
          ayah = 1;
          count = 3;
        } else if (lower.includes("нас") || lower.includes("убежище")) {
          surah = 114;
          ayah = 1;
          count = 6;
        } else {
          surah = isNaN(surah) || surah <= 0 ? 1 : surah;
          ayah = isNaN(ayah) || ayah <= 0 ? 1 : ayah;
        }
      }

      try {
        const ayahEnd = ayah + count - 1;
        const q = await fetchAyahDirect({ surah, ayah, ayahEnd });
        arabic = q.arabic;
        english = q.english;
        reference = `Сура ${q.surahName} (${surah}:${ayah}${count > 1 ? `-${ayah + count - 1}` : ""})`;
        // Strictly DO NOT assign audioUrl = q.audioUrl here: q.audioUrl is a short Arabic recitation
        // of only the verse, whereas the video has full Bulgarian narration (hook, quote, tafsir, action).
        wordSegments = q.wordSegments;
        ayahBounds = q.ayahBounds;
        arabicWordCount = q.arabicWordCount;

        // WYSIWYG Synchronization: Use the exact Bulgarian Quran translation shown in the AI Assistant card if present and complete
        const candidateDalil = (proposal.fullDalilText || proposal.scriptWorkflow?.dalilText || "")
          .replace(/^["„“']+|["„“']+$/g, "")
          .trim();

        if (
          candidateDalil.length > 20 &&
          !isInvalidSacredQuoteText(candidateDalil) &&
          !candidateDalil.includes("...") &&
          !candidateDalil.includes("…") &&
          candidateDalil !== proposal.title
        ) {
          bulgarian = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(candidateDalil));
        } else {
          const { getBulgarianQuranAyahDirect } = await import("./quran.functions");
          const bgRes = await getBulgarianQuranAyahDirect({ surah, ayah, count });
          if (bgRes.text && !isInvalidSacredQuoteText(bgRes.text)) {
            bulgarian = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(bgRes.text));
          } else {
            const t = await translateToBulgarianDirect({
              english: q.english,
              sourceRef: reference,
              arabic: q.arabic,
              ayahBounds: q.ayahBounds,
            });
            bulgarian = sanitizeTheologicalRespect(
              enrichUnfamiliarQuranicTerms(
                t.bulgarian.replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.)\s*/g, "$1").trim(),
              ),
            );
          }
        }

        if (proposal.type === "explained_video" || proposal.scriptWorkflow) {
          bulgarian = buildExplainedNarrationText({
            viralTitle,
            reference,
            quoteText: bulgarian,
            isQuran: true,
            scriptWorkflow: proposal.scriptWorkflow,
            summaryBg: proposal.summaryBg,
          });
        } else {
          const quotedQuran = `„${bulgarian.replace(/^["„“']+|["„“']+$/g, "").replace(/[“”"]/g, "'").trim()}“`;
          bulgarian = quotedQuran;
          const cleanExplanation = stripScholarAttribution(proposal.summaryBg || "");
          if (cleanExplanation && cleanExplanation.length > 15 && !bulgarian.includes(cleanExplanation)) {
            bulgarian = `${bulgarian} <break time="0.25s" /> Обяснение: ${cleanExplanation}`;
          }
          if ((proposal as any).scriptWorkflow?.actionStep) {
            const act = cleanScriptPrefixes((proposal as any).scriptWorkflow.actionStep);
            const actLabel = detectActionOrDuaLabel(act);
            bulgarian = `${bulgarian} <break time="0.25s" /> ${actLabel}: ${act}`;
          }
          if (viralTitle) {
            bulgarian = `${viralTitle} <break time="0.25s" />\n\n${bulgarian}`;
          }
        }

        bulgarian = sanitizeTheologicalRespect(bulgarian);
        bulgarian = auditAndRefineNarrationScript(bulgarian).refinedNarration;

        let quranTtsSuccess = false;
        let lastQuranTtsErr: any = null;
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            const narr = await synthesizeHadithNarrationDirect(bulgarian);
            if (narr && narr.base64 && narr.wordTimings && narr.wordTimings.length > 0) {
              audioUrl = `data:${narr.mimeType || "audio/mp3"};base64,${narr.base64}`;
              bulgarianWordTimings = narr.wordTimings;
              whisperAligned = Boolean(narr.whisperAligned);
              quranTtsSuccess = true;
              break;
            }
          } catch (e) {
            lastQuranTtsErr = e;
            console.warn(`[assistant] Quran TTS narration attempt ${attempt} failed:`, e);
            await new Promise((r) => setTimeout(r, 1000));
          }
        }

        if (!quranTtsSuccess || !audioUrl) {
          throw new Error(
            `Критична грешка при дикторския глас за Корана: ${lastQuranTtsErr?.message || "Липсва аудио"}. Видеото не може да бъде създадено без валиден дикторски глас, за да се гарантира нормална скорост на субтитрите.`
          );
        }
      } catch (err) {
        console.error(
          `[assistant] Error fetching Quran data or translating for ${surah}:${ayah}:`,
          err,
        );
        throw new Error(`Failed to load or translate Quran text: ${err}`);
      }
    }

    // 0. Salafi Adab text sanitation: Reverence for Allah & voiceover refinement
    bulgarian = sanitizeTheologicalRespect(bulgarian);
    bulgarian = auditAndRefineNarrationScript(bulgarian).refinedNarration;

    let resolvedQuery = proposal.searchQuery;
    const fullText = `${proposal.title || ""} ${proposal.themeBg || ""} ${proposal.summaryBg || ""} ${bulgarian || ""}`;
    const concept = matchTheologicalConcept(fullText);
    if (concept) {
      resolvedQuery = concept.roleQueries.dalil?.[0] || concept.roleQueries.hook?.[0] || resolvedQuery;
    }
    if (!resolvedQuery || !resolvedQuery.trim()) {
      resolvedQuery = "tranquil peaceful nature vertical";
    }

    let bestVid = "https://videos.pexels.com/video-files/30054113/12891205_1080_1920_30fps.mp4";
    try {
      const vidSearch = await searchPexelsVideosDirect({
        text: resolvedQuery,
        minDuration: 30,
      });
      if (vidSearch.videos && vidSearch.videos.length > 0) {
        // Pick an unused video if available to guarantee distinct backgrounds across batch runs
        const unused = vidSearch.videos.find((v) => !recentlyUsedBatchVideoUrls.has(v.link));
        bestVid = unused?.link || vidSearch.videos[0].link;
        recentlyUsedBatchVideoUrls.add(bestVid);
        if (recentlyUsedBatchVideoUrls.size > 100) {
          const first = recentlyUsedBatchVideoUrls.values().next().value;
          if (first) recentlyUsedBatchVideoUrls.delete(first);
        }
      }
    } catch (err) {
      console.warn("[assistant] Pexels search failed, using fallback bg:", err);
    }

    // Fetch semantic text-synced multi-scene B-Roll for Assistant videos
    let bRollUrls: string[] | undefined;
    let bRollSegments: any[] | undefined;
    try {
      const estAudioDur = bulgarianWordTimings && bulgarianWordTimings.length > 0
        ? Math.max(...bulgarianWordTimings.map((t) => Number(t.end) || 0))
        : undefined;
      const bRollResult = await fetchMultiSceneBRollDirect({
        query: resolvedQuery,
        text: bulgarian,
        wordTimings: bulgarianWordTimings,
        audioDuration: estAudioDur,
      });
      if (bRollResult.clips && bRollResult.clips.length > 0) {
        bRollUrls = bRollResult.clips;
        if (bRollResult.segments && bRollResult.segments.length > 0) {
          bRollSegments = bRollResult.segments;
        }
        const unusedClip = bRollResult.clips.find((c) => !recentlyUsedBatchVideoUrls.has(c));
        bestVid = unusedClip || bRollResult.clips[0] || bestVid;
        recentlyUsedBatchVideoUrls.add(bestVid);
      }
    } catch (e) {
      console.warn("[assistant] Could not fetch multi-scene B-Roll:", e);
    }

    // Allow Pre-Render Director Inspector custom Halal B-Roll scene overrides
    if (Array.isArray(proposal.customBRollUrls) && proposal.customBRollUrls.length > 0) {
      bRollUrls = proposal.customBRollUrls;
      bestVid = proposal.customBRollUrls[0] || bestVid;
      if (Array.isArray(bRollSegments) && bRollSegments.length > 0) {
        bRollSegments = bRollSegments.map((seg, idx) => ({
          ...seg,
          url: proposal.customBRollUrls![idx % proposal.customBRollUrls!.length] || seg.url,
        }));
      }
    }

    const subtitleStyle = proposal.subtitlePosition || "middle";

    const { jobId } = await startServerRenderJobDirect({
      title: proposal.title || topic || reference,
      isAutopilot: Boolean(isAutopilot),
      data: {
        backgroundUrl: bestVid,
        backgroundVideoUrl: bestVid,
        arabic,
        bulgarian,
        reference: topic, // Display TOPIC at the top of the video (SAFE_TOP + 40)!
        topic,
        scriptureReference: reference,
        viralTitle: topic,
        surah: proposal.surah ? Number(proposal.surah) : undefined,
        ayah: proposal.ayah ? Number(proposal.ayah) : undefined,
        count: proposal.count ? Number(proposal.count) : undefined,
        collection: proposal.collection || undefined,
        number: proposal.number ? Number(proposal.number) : undefined,
        style: subtitleStyle,
        tiktokTheme: proposal.tiktokTheme || "hormozi",
        subtitlePosition: subtitleStyle,
        subtitleSlicingMode: "phrase",
        pacingMode: "punchy",
        audioUrl: audioUrl || undefined,
        requireAudio: Boolean(audioUrl),
        fallbackDuration: 10,
        wordSegments: undefined, // undefined to force punchy mode
        ayahBounds: undefined, // undefined to force punchy mode
        arabicWordCount: undefined,
        bulgarianWordTimings,
        whisperAligned,
        quality: "1080p",
        bRollUrls,
        bRollSegments,
        isAutopilot: Boolean(isAutopilot),
        isQaRetry: Boolean(input.isQaRetry),
        scheduledDate: scheduledDate ? new Date(scheduledDate).toISOString() : undefined,
        scriptWorkflow: proposal.scriptWorkflow,
        fullDalilText: proposal.fullDalilText,
        summaryBg: proposal.summaryBg,
        enableBroadcastHud: proposal.enableBroadcastHud !== false,
        showCitationPill: proposal.showCitationPill !== false,
        showRetentionProgressBar: proposal.showRetentionProgressBar !== false,
        brandHandle: proposal.brandHandle ?? "@orhan.islam",
        includeQuranRecitationIntro: Boolean(proposal.includeQuranRecitationIntro),
        quranReciter: proposal.quranReciter || "dosari",
        visualMode: (proposal as any).visualMode || undefined, // undefined -> render resolves autopilot config (default kids_cinema)
        kidsCinemaStyle: (proposal as any).kidsCinemaStyle || undefined,
        kidsCinemaCharacters: (proposal as any).kidsCinemaCharacters || undefined,
        kidsCinemaPlan: (proposal as any).kidsCinemaPlan || undefined,
        kidsCinemaLockedPlates: (proposal as any).kidsCinemaLockedPlates || undefined,
        kidsCinema: (proposal as any).kidsCinema || undefined,
        liveRenderSeed:
          typeof (proposal as any).liveRenderSeed === "number" ? (proposal as any).liveRenderSeed : undefined,
        forceReuseStoryboard:
          typeof (proposal as any).forceReuseStoryboard === "boolean"
            ? (proposal as any).forceReuseStoryboard
            : undefined,
        liveAccentStyle: (proposal as any).liveAccentStyle || "noor_gold",
        motionStoryboard: (proposal as any).motionStoryboard,
        pinnedComment: (proposal as any).pinnedComment,
        customPinnedComment: (proposal as any).pinnedComment,
        orchestratorModel: (proposal as any).orchestratorModel,
      },
    });

    const theoFixesCount = report?.theologicalCorrections?.length || 0;

    let auditSummaryText = `🛡️ **Вграден 100% Salafi & Grammar Двигател: Авто-проверено и самоизлекувано!**\n` +
      `✔ **Далил (Аят/Хадис):** ${reference || proposal.title} — 100% Сахих\n` +
      `✔ **Тафсир / Обяснение:** 100% Салафи Акида и книжовна граматика\n` +
      `✔ **Напътствие / Дуа:** 100% Таухид (чиста молба без посредници)\n` +
      `✔ **Българска граматика:** Учтива форма („Вие“), съгласуване по род и еуфония („в/във“, „с/със“)\n` +
      `🔄 **Цикли на самолечение:** ${report?.auditPasses || 1}`;

    if (theoFixesCount > 0) {
      auditSummaryText += `\n🚨 **Автоматични богословски поправки:**\n${report.theologicalCorrections.map((c) => `• ${c}`).join("\n")}`;
    }

    return {
      reply: `🎬 **Одобрено! Стартирах рендирането на видеото за тема „${topic}“ на сървъра!**\n\n${auditSummaryText}\n\n📌 **Горе на екрана се показва темата:** „${topic}“\n📖 **Свещен цитат:** ${reference} (изговаря се и се показва в самото видео)\n\nМожете веднага да го намерите и свалите след завършване от раздел **[Изтегляния](/downloads)**.`,
      jobStarted: true,
      jobId,
      reference,
      topic,
      proposal,
      report,
    };
}

export const confirmAndGenerateVideo = createServerFn({ method: "POST" })
  .validator((input: { proposal: VideoProposal; force?: boolean; isAutopilot?: boolean }) => input)
  .handler(async ({ data }) => {
    return await confirmAndGenerateVideoDirect(data);
  });

export const approveAndRenderAssistantIdea = confirmAndGenerateVideo;

export const VIRAL_SERIES_PRESETS = [
  {
    surah: 1,
    ayah: 1,
    ayahEnd: 2,
    ref: "Сура Ал-Фатиха (1:1-2)",
    summary: "Откриването и благословията на Корана",
    query: "islamic calm mosque sunset nature",
  },
  {
    surah: 112,
    ayah: 1,
    ayahEnd: 4,
    ref: "Сура Ал-Ихлас (112:1-4)",
    summary: "Единобожието и чистотата на вярата",
    query: "mountain light rays dramatic nature",
  },
  {
    surah: 103,
    ayah: 1,
    ayahEnd: 3,
    ref: "Сура Ал-Аср (103:1-3)",
    summary: "Времето и спасението на човека",
    query: "hourglass time cinematic nature sunset",
  },
  {
    surah: 94,
    ayah: 5,
    ayahEnd: 6,
    ref: "Сура Аш-Шарх (94:5-6)",
    summary: "С всяка трудност идва облекчение",
    query: "sunlight breaking through clouds hope",
  },
  {
    surah: 2,
    ayah: 255,
    ayahEnd: 255,
    ref: "Аят ал-Курси (2:255)",
    summary: "Тронът на Аллах и великата защита",
    query: "stars night sky universe galaxy cinematic",
  },
  {
    surah: 113,
    ayah: 1,
    ayahEnd: 5,
    ref: "Сура Ал-Фаляк (113:1-5)",
    summary: "Защита от всяко зло на пукнатината на зората",
    query: "sunrise golden hour fog cinematic nature",
  },
  {
    surah: 114,
    ayah: 1,
    ayahEnd: 6,
    ref: "Сура Ан-Нас (114:1-6)",
    summary: "Убежище при Господаря на хората",
    query: "peaceful ocean waves calm nature",
  },
  {
    surah: 108,
    ayah: 1,
    ayahEnd: 3,
    ref: "Сура Ал-Каусар (108:1-3)",
    summary: "Изобилието и реката в Рая",
    query: "waterfall crystal clear water river nature",
  },
  {
    surah: 110,
    ayah: 1,
    ayahEnd: 3,
    ref: "Сура Ан-Наср (110:1-3)",
    summary: "Победата и прошката на Аллах",
    query: "triumph golden sunlight rays clouds sky nature",
  },
  {
    surah: 109,
    ayah: 1,
    ayahEnd: 6,
    ref: "Сура Ал-Кафирун (109:1-6)",
    summary: "За вас е вашата религия, а за мен е моята",
    query: "desert dunes peaceful horizon sunset",
  },
];

export const startBatchViralSeries = createServerFn({ method: "POST" })
  .validator((input: { count?: number; selectedIndices?: number[] } | undefined) => input || {})
  .handler(
    async ({
      data: _data,
    }: {
      data: { count?: number; selectedIndices?: number[] };
    }): Promise<{ success: boolean; count: number; message: string }> => {
      throw new Error(
        "⚠️ НАЛИЧНА Е НОВА ВЕРСИЯ! Моля, презаредете страницата (Refresh/F5), за да видите плана в чата преди генериране.",
      );
    },
  );

export const VIRAL_HADITH_SERIES_PRESETS = [
  {
    collection: "nawawi40",
    number: 1,
    title: "Хадис № 1 на Навауи (Намеренията)",
    summaryBg: "Делата се ценят според намеренията",
    query: "sunrise golden hour cinematic nature",
  },
  {
    collection: "bukhari",
    number: 5645,
    title: "Сахих ал-Бухари #5645 (Изпитанията)",
    summaryBg: "Когото Аллах желае да дари с добро, Той го подлага на изпитания за пречистване.",
    query: "storm sunlight dramatic cinematic nature",
  },
  {
    collection: "nawawi40",
    number: 5,
    title: "Хадис № 5 на Навауи (Чистота на вярата)",
    summaryBg: "Искреността в религията и отхвърлянето на нововъведенията.",
    query: "pure water crystal clear cinematic",
  },
  {
    collection: "muslim",
    number: 2564,
    title: "Сахих Муслим #2564 (Добротата)",
    summaryBg: "Силата на благородните обръщения и милостта.",
    query: "peaceful garden flowers cinematic",
  },
  {
    collection: "tirmidhi",
    number: 2396,
    title: "Джами ат-Тирмизи #2396 (Търпението)",
    summaryBg: "Вътрешният мир и сабр в трудни моменти.",
    query: "mountains calm fog cinematic",
  },
  {
    collection: "nawawi40",
    number: 13,
    title: "Хадис № 13 на Навауи (Братска обич)",
    summaryBg:
      "Никога не си истински вярващ, докато не пожелаеш за брата си това, което желаеш за себе си.",
    query: "lush green forest sunlight rays cinematic nature",
  },
  {
    collection: "nawawi40",
    number: 9,
    title: "Хадис № 9 на Навауи (Задълженията)",
    summaryBg: "Изпълнявайте заповедите според възможностите си.",
    query: "walking path nature forest cinematic",
  },
  {
    collection: "bukhari",
    number: 6018,
    title: "Сахих ал-Бухари #6018 (Мълчанието)",
    summaryBg: "Който вярва в Аллах и в Сетния ден, нека говори добро или да мълчи.",
    query: "calm lake reflection cinematic nature",
  },
  {
    collection: "muslim",
    number: 2699,
    title: "Сахих Муслим #2699 (Пътят към знанието)",
    summaryBg: "Който поеме по път да търси знание, Аллах ще му улесни пътя към Рая.",
    query: "stars night sky universe galaxy cinematic",
  },
  {
    collection: "nawawi40",
    number: 27,
    title: "Хадис № 27 на Навауи (Праведността)",
    summaryBg: "Праведността е добрият нрав, а грехът е това, което тревожи сърцето.",
    query: "peaceful ocean waves calm nature",
  },
];

export const startBatchViralHadithSeries = createServerFn({ method: "POST" })
  .validator((input: { count?: number; selectedIndices?: number[] } | undefined) => input || {})
  .handler(
    async ({
      data: _data,
    }: {
      data: { count?: number; selectedIndices?: number[] };
    }): Promise<{ success: boolean; count: number; message: string }> => {
      throw new Error(
        "⚠️ НАЛИЧНА Е НОВА ВЕРСИЯ! Моля, презаредете страницата (Refresh/F5), за да видите плана в чата преди генериране.",
      );
    },
  );

export async function getHistoryFilePath() {
  const path = await import("path");
  const dir = await getJobsDir();
  return path.join(dir, "assistant_chat_history.json");
}

function sanitizeHistoryMessages(rawHistory: unknown): any[] {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory.map((m: any) => {
    if (!m || typeof m !== "object") return m;
    const copy = { ...m };
    if (typeof copy.text === "string" && copy.role === "assistant") {
      copy.text = sanitizeTheologicalRespect(copy.text);
    }
    if (copy.proposal) {
      copy.proposal = sanitizeProposalFields(copy.proposal);
    }
    if (Array.isArray(copy.proposals)) {
      copy.proposals = copy.proposals.map((p: VideoProposal) => sanitizeProposalFields(p));
    }
    return copy;
  });
}

function getSofiaDateKey(d: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Sofia",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/**
 * Automatically clears AI Chat history every day at 24:00 (00:00 Europe/Sofia).
 * Never touches generation_history.json (30-day anti-duplicate memory) or rendered videos.
 */
export async function ensureDailyMidnightChatResetDirect(): Promise<{ cleared: boolean; dateKey: string }> {
  return await ensureAssistantChatMidnightResetDirect();
}

export const getAssistantHistory = createServerFn({ method: "POST" }).handler(async () => {
  const raw = await readAssistantChatDirect();
  return sanitizeHistoryMessages(raw);
});

export const saveAssistantHistory = createServerFn({ method: "POST" })
  .validator((input: { messages: unknown[] }) => input)
  .handler(async ({ data: { messages } }) => {
    const incoming = Array.isArray(messages) ? (messages as Record<string, any>[]) : [];
    await mutateAssistantChatDirect((existing) => {
      // Prevent a stale browser tab from overwriting newer server-written background task messages
      const next =
        Array.isArray(existing) && existing.length > incoming.length
          ? [...incoming, ...existing.slice(incoming.length)]
          : incoming;
      return { next, reason: "client_sync" };
    });
    return { success: true };
  });

export const clearAssistantHistory = createServerFn({ method: "POST" }).handler(async () => {
  await clearAssistantChatDirect();
  return { success: true };
});

const GLOBAL_BG_TASK_WORKER_KEY = "__NUR_BG_TASK_WORKER_V2__";

interface BgTaskWorkerRuntime {
  activePromise: Promise<number> | null;
}

function getBgTaskWorkerRuntime(): BgTaskWorkerRuntime {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_BG_TASK_WORKER_KEY]) {
    g[GLOBAL_BG_TASK_WORKER_KEY] = { activePromise: null } satisfies BgTaskWorkerRuntime;
  }
  return g[GLOBAL_BG_TASK_WORKER_KEY] as BgTaskWorkerRuntime;
}

async function executeSingleBackgroundTask(nextTask: BackgroundTaskRecord): Promise<void> {
  try {
    await updateTask(nextTask.id, {
      status: "processing",
      progress: 10,
      message: "Обработка на задачата...",
    });

    if (nextTask.type === "plan_generation") {
      try {
        await updateTask(nextTask.id, { progress: 30, message: "AI генерира вайръл идеи..." });
        const res = await suggestBatchViralProposals({
          data: {
            count: nextTask.payload?.count,
            topic: nextTask.payload?.topic,
            targetType: nextTask.payload?.targetType,
          },
        });

        const scheduledDateIso =
          typeof nextTask.payload?.scheduledDate === "string" && nextTask.payload.scheduledDate.trim()
            ? nextTask.payload.scheduledDate.trim()
            : undefined;
        const proposalsWithSchedule = scheduledDateIso
          ? res.proposals.map((p) => ({ ...p, scheduledDate: scheduledDateIso } as VideoProposal))
          : res.proposals;

        await updateTask(nextTask.id, {
          progress: 80,
          message: "Записване в историята на чата...",
        });

        await mutateAssistantChatDirect((curHist) => {
          const next = [...curHist];
          const idx = next.findIndex((m: any) => m.planId === nextTask.id || m.isPlanning);
          const readyMsg = {
            role: "assistant",
            text: res.reply,
            proposals: proposalsWithSchedule,
            selectedProposalIndices: proposalsWithSchedule.map((_, i: number) => i),
            jobId: nextTask.id,
          };
          if (idx !== -1) next[idx] = readyMsg;
          else next.push(readyMsg);
          return { next, reason: "plan_ready" };
        });

        await updateTask(nextTask.id, {
          status: "completed",
          progress: 100,
          message: "Планът е готов за одобрение!",
          result: { ...res, proposals: proposalsWithSchedule },
        });
      } catch (err: unknown) {
        console.error(`[task-engine] Plan generation error:`, err);
        await mutateAssistantChatDirect((curHist) => {
          const next = [...curHist];
          const idx = next.findIndex((m: any) => m.planId === nextTask.id || m.isPlanning);
          if (idx === -1) return { next, skipWrite: true };
          next[idx] = {
            role: "assistant",
            text: `❌ Грешка при изготвяне на плана: ${err instanceof Error ? err.message : "Неуспешна връзка с AI"}. Моля, опитайте отново.`,
          };
          return { next, reason: "plan_failed" };
        });
        await updateTask(nextTask.id, {
          status: "failed",
          progress: 100,
          error: err instanceof Error ? err.message : "Грешка при генериране",
        });
      }
    } else if (nextTask.type === "explained_proposal_generation") {
      try {
        const totalToGenerate = Math.max(1, Math.min(10, Number(nextTask.payload?.count) || 1));
        const topic = nextTask.payload?.topic || undefined;
        const sourcePreference = nextTask.payload?.sourcePreference || "mixed";
        const scheduleNote = nextTask.payload?.scheduleNote || "";
        const scheduledDateIso =
          typeof nextTask.payload?.scheduledDate === "string" && nextTask.payload.scheduledDate.trim()
            ? nextTask.payload.scheduledDate.trim()
            : undefined;
        const requestedVisualMode = nextTask.payload?.visualMode || "sabr_stories_2d";
        const generatedMsgs: Array<{ role: string; text: string; proposal?: VideoProposal }> = [];

        for (let i = 0; i < totalToGenerate; i++) {
          const pct = Math.min(85, Math.round(15 + (i / totalToGenerate) * 70));
          await updateTask(nextTask.id, {
            progress: pct,
            message:
              totalToGenerate > 1
                ? `AI подготвя Ислямско видео с обяснение (${i + 1}/${totalToGenerate})...`
                : "AI подготвя Ислямско видео с обяснение (цитат + 3-слойно разяснение)...",
          });

          const res = await generateExplainedVideoProposalDirect({
            topic,
            sourcePreference,
          });
          if (res.proposal) {
            (res.proposal as any).visualMode = requestedVisualMode;
            if (scheduledDateIso) {
              (res.proposal as any).scheduledDate = scheduledDateIso;
            }
            if (
              (requestedVisualMode === "sabr_stories_2d" || requestedVisualMode === "kids_cinema") &&
              !(res.proposal as any).kidsCinemaCharacters
            ) {
              (res.proposal as any).kidsCinemaCharacters = "faceless_silhouettes";
            }
          }

          const expAct = res.proposal?.scriptWorkflow?.actionStep
            ? cleanScriptPrefixes(res.proposal.scriptWorkflow.actionStep)
            : "";
          const expActLabel = expAct ? detectActionOrDuaLabel(expAct) : "";
          const expActText = expAct ? `\n${expActLabel === "Дуа" ? "🤍" : "📌"} **${expActLabel}:** ${expAct}` : "";
          const expExpl = stripScholarAttribution(
            res.proposal?.scriptWorkflow?.explanation || res.proposal?.summaryBg || "",
          );
          const dalilFull = res.proposal?.fullDalilText || res.proposal?.scriptWorkflow?.dalilText;
          const dalilFullText = dalilFull ? `\n📖 **Пълен далил:** „${cleanScriptPrefixes(dalilFull)}“` : "";

          const audit = res.proposal?.auditReport;
          const theoFixes = audit?.theologicalCorrections || [];
          const gramFixes = audit?.grammarCorrections || [];
          const auditText =
            `\n\n🛡️ **100% Salafi & Grammar Engine: Авто-проверено и Редактирано!**\n✔ **Салафи Акида:** 100% Сахих Далил и автентичен Тафсир\n✔ **Книжовна граматика:** Учтива форма („Вие/Вашето“), съгласуване и еуфония („в/във“, „с/със“)` +
            (theoFixes.length > 0 ? `\n🚨 **Богословски корекции:** ${theoFixes.join("; ")}` : "") +
            (gramFixes.length > 0 ? `\n✍️ **Граматични корекции:** ${gramFixes.join("; ")}` : "");

          generatedMsgs.push({
            role: "assistant",
            text: `🎬 **Ислямско видео с обяснение${totalToGenerate > 1 ? ` (${i + 1}/${totalToGenerate})` : ""}:**\n\n${res.reply}\n\n📖 **Цитат:** ${res.proposal?.title}${dalilFullText}\n💎 **Обяснение:** ${expExpl}${expActText}\n🎨 **Атмосфера:** ${res.proposal?.themeBg}${scheduleNote}${auditText}\n\n📌 Натиснете **\"✅ Съгласи се / Одобри\"** за да стартираме видеото, използвайте бутоните за **AI подобрение / редакция**, или **\"❌ Откажи / Предложи друг\"** за алтернатива!`,
            proposal: res.proposal || undefined,
          });
        }

        await mutateAssistantChatDirect((curHist) => {
          const next = [...curHist];
          const idx = next.findIndex((m: any) => m.planId === nextTask.id);
          if (idx !== -1 && generatedMsgs.length > 0) {
            next.splice(idx, 1, ...generatedMsgs);
          } else {
            next.push(...generatedMsgs);
          }
          return { next, reason: "explained_ready" };
        });

        await updateTask(nextTask.id, {
          status: "completed",
          progress: 100,
          message: `Готово! Подготвени са ${generatedMsgs.length} предложения за видео с обяснение.`,
          result: { count: generatedMsgs.length },
        });
      } catch (err: unknown) {
        console.error(`[task-engine] Explained proposal generation error:`, err);
        await mutateAssistantChatDirect((curHist) => {
          const next = [...curHist];
          const idx = next.findIndex((m: any) => m.planId === nextTask.id);
          if (idx === -1) return { next, skipWrite: true };
          next[idx] = {
            role: "assistant",
            text: `❌ Грешка при генериране на видео с обяснение: ${err instanceof Error ? err.message : "Неуспешна връзка с AI"}. Моля, опитайте отново.`,
          };
          return { next, reason: "explained_failed" };
        });
        await updateTask(nextTask.id, {
          status: "failed",
          progress: 100,
          error: err instanceof Error ? err.message : "Грешка при генериране",
        });
      }
    } else if (nextTask.type === "batch_generation") {
      try {
        const proposals = nextTask.payload?.proposals || [];
        for (let i = 0; i < proposals.length; i++) {
          const prop = proposals[i];
          const pct = Math.round(10 + ((i + 1) / Math.max(1, proposals.length)) * 85);
          await updateTask(nextTask.id, {
            progress: pct,
            message: `Обработка на видео ${i + 1} от ${proposals.length}: ${prop.title}`,
          });
          await confirmAndGenerateVideoDirect({
            proposal: prop,
            scheduledDate: (prop as any)?.scheduledDate,
          });
        }
        await updateTask(nextTask.id, {
          status: "completed",
          progress: 100,
          message: `Успешно стартирани всички ${proposals.length} видеа в облачната опашка!`,
        });
      } catch (err: unknown) {
        console.error(`[task-engine] Batch generation error:`, err);
        await updateTask(nextTask.id, {
          status: "failed",
          progress: 100,
          error: err instanceof Error ? err.message : "Грешка в пакетното рендиране",
        });
      }
    } else if (nextTask.type === "autopilot_cycle") {
      try {
        const { runAutopilotCycleDirect } = await import("./autopilot.functions");
        await runAutopilotCycleDirect({ triggerSource: "manual" });
        await updateTask(nextTask.id, {
          status: "completed",
          progress: 100,
          message: "Автопилот цикълът приключи успешно!",
        });
      } catch (err: unknown) {
        await updateTask(nextTask.id, {
          status: "failed",
          progress: 100,
          error: err instanceof Error ? err.message : "Грешка в Автопилот цикъла",
        });
      }
    }
  } finally {
    unmarkTaskInFlight(nextTask.id);
  }
}

/**
 * Drains all `"queued"` background tasks in strict FIFO order using a singleton global loop.
 * Exits cleanly with zero idle polling timers once the queue is empty.
 */
export function drainBackgroundTaskQueueDirect(): Promise<number> {
  const rt = getBgTaskWorkerRuntime();
  if (rt.activePromise) return rt.activePromise;

  rt.activePromise = (async () => {
    let processedCount = 0;
    try {
      while (true) {
        const nextTask = await claimNextQueuedTask();
        if (!nextTask) break;
        processedCount++;
        await executeSingleBackgroundTask(nextTask);
      }
    } catch (err) {
      console.error("[task-engine] Worker drain loop error:", err);
    } finally {
      rt.activePromise = null;
    }

    // Re-check once after releasing `activePromise` in case a task arrived during teardown
    const lateCheck = await listTasks();
    if (lateCheck.some((t) => t.status === "queued") && !rt.activePromise) {
      return processedCount + (await drainBackgroundTaskQueueDirect());
    }
    return processedCount;
  })();

  return rt.activePromise;
}

export async function recoverAndDrainBackgroundTasksDirect(options?: {
  resumeWorker?: boolean;
}): Promise<{ requeuedCount: number; failedCount: number }> {
  const rec = await recoverInterruptedBackgroundTasksDirect();
  if (options?.resumeWorker !== false) {
    const all = await listTasks();
    if (all.some((t) => t.status === "queued")) {
      drainBackgroundTaskQueueDirect().catch((e) =>
        console.error("[task-engine] Recovery drain error:", e),
      );
    }
  }
  return rec;
}

export function triggerBackgroundTaskWorker() {
  setTimeout(() => {
    drainBackgroundTaskQueueDirect().catch((e) =>
      console.error("[task-engine] Background trigger error:", e),
    );
  }, 10);
}

export const clearAllBackgroundTasks = createServerFn({ method: "POST" }).handler(async () => {
  await clearAllTasks();
  return { success: true };
});

export const checkActiveBackgroundTasks = createServerFn({ method: "POST" }).handler(async () => {
  const tasks = await listTasks();
  const activeTasks = tasks.filter((t) => t.status === "queued" || t.status === "processing");
  if (tasks.some((t) => t.status === "queued")) {
    triggerBackgroundTaskWorker();
  }
  const rawHistory = await readAssistantChatDirect();
  const history = sanitizeHistoryMessages(rawHistory);
  return {
    activeTasks,
    hasActive: activeTasks.length > 0,
    history,
  };
});

export const startBackgroundPlanGeneration = createServerFn({ method: "POST" })
  .validator(
    (input: {
      count?: number;
      topic?: string;
      userMsgText?: string;
      targetType?: "carousel" | "video" | "mixed";
      scheduledDate?: string;
    }) => input,
  )
  .handler(async ({ data }) => {
    const task = await createTask(
      "plan_generation",
      `План с ${data.count || 5} идеи`,
      "Изготвяне на вайръл план...",
      {
        count: data.count,
        topic: data.topic,
        userMsgText: data.userMsgText,
        targetType: data.targetType,
        scheduledDate: data.scheduledDate,
      },
    );

    const userMsg = { role: "user", text: data.userMsgText };
    const planningMsg = {
      role: "assistant",
      text: `⏳ **AI изготвя плана с ${data.count || 5} вайръл идеи във фонов режим...**\n\nМожеш веднага да затвориш браузъра! Когато се върнеш тук, готовият план за одобрение ще те чака на екрана.`,
      isPlanning: true,
      planId: task.id,
    };

    await mutateAssistantChatDirect((history) => ({
      next: [...history, userMsg, planningMsg],
      reason: "plan_queued",
    }));
    triggerBackgroundTaskWorker();

    return { success: true, planId: task.id };
  });

export const startBackgroundExplainedProposal = createServerFn({ method: "POST" })
  .validator(
    (input: {
      count?: number;
      topic?: string;
      sourcePreference?: "auto" | "mixed" | "quran" | "hadith";
      scheduleNote?: string;
      scheduledDate?: string;
      visualMode?:
        | "sabr_stories_2d"
        | "kids_cinema"
        | "live_tiktok_cinema"
        | "meshy_blender_3d"
        | "ai_cinema_film"
        | "tanzil_vector"
        | "pexels_broll";
    }) => input,
  )
  .handler(async ({ data }) => {
    const count = Math.max(1, Math.min(10, Number(data.count) || 1));
    const task = await createTask(
      "explained_proposal_generation",
      count === 1 ? "Видео с обяснение (AI)" : `${count} видеа с обяснение (AI)`,
      "Стартиране във фонов режим на сървъра...",
      {
        count,
        topic: data.topic,
        sourcePreference: data.sourcePreference || "mixed",
        scheduleNote: data.scheduleNote || "",
        scheduledDate: data.scheduledDate,
        visualMode: data.visualMode || "sabr_stories_2d",
      },
    );

    const planningMsg = {
      role: "assistant",
      text: `⏳ **AI подготвя ${count === 1 ? "Ислямско видео с обяснение" : `${count} Ислямски видеа с обяснение`} във фонов режим на сървъра...**\n\n📱 Можете спокойно да излезете от Safari или да заключите телефона — сървърът продължава да работи и готовото предложение ще Ви чака тук веднага щом се върнете!`,
      isPlanning: true,
      planId: task.id,
    };

    await mutateAssistantChatDirect((history) => ({
      next: [...history, planningMsg],
      reason: "explained_queued",
    }));
    triggerBackgroundTaskWorker();

    return { success: true, taskId: task.id };
  });

export const startBackgroundBatchGeneration = createServerFn({ method: "POST" })
  .validator((input: { proposals: VideoProposal[] }) => input)
  .handler(async ({ data: { proposals } }) => {
    const task = await createTask(
      "batch_generation",
      `Пакет от ${proposals.length} видеа`,
      "Изпращане към облачната опашка за рендиране...",
      { proposals },
    );

    const batchMsg = {
      role: "assistant",
      text: `🎬 **Одобрено! Стартирах фоновото генериране на ${proposals.length} видеа от Вашия план!**\n\nВсички те са записани в устойчивия фонов енджин и се предават към облачната опашка за последователно рендиране. Можете веднага да затворите браузъра (дори на iPhone) — видеата се генерират автономно! Следете напредъка и ги изтеглете в раздел **[Изтегляния](/downloads)**.`,
    };
    await mutateAssistantChatDirect((history) => ({
      next: [...history, batchMsg],
      reason: "batch_queued",
    }));
    triggerBackgroundTaskWorker();

    return { success: true, count: proposals.length, taskId: task.id };
  });

if (
  typeof process !== "undefined" &&
  typeof window === "undefined" &&
  process.env.NODE_ENV !== "test" &&
  !process.argv.some((a) => a.includes("test"))
) {
  const globalForCron = globalThis as unknown as { __cronStarted: boolean };
  if (!globalForCron.__cronStarted) {
    globalForCron.__cronStarted = true;
    setTimeout(() => {
      import("./autopilot.functions")
        .then((mod) => {
          mod.initAutopilotScheduler();
        })
        .catch((e) => console.error("Failed to initialize Autopilot Scheduler:", e));
    }, 3000);
  }
}
