import { geminiChat } from "./gemini";
import { formatCompleteTopTitleLines, sanitizeCanvasCyrillicLabel } from "./fortress-guards";
import type { PostRenderQAReport } from "./post-render-qa";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";

export interface QaInPlaceRepairPlan {
  canRepairInPlace: boolean;
  reasonBg: string;
  repairedTitle: string;
  repairedJobData: Record<string, any>;
  qaRepairFeedback: string;
}

function extractBracketPrefix(rawTitle: string): { bracketPrefix: string; bodyTitle: string } {
  const s = String(rawTitle || "").trim();
  const m = s.match(/^(\[[^\]]{3,64}\])\s*(.*)$/);
  if (m) {
    return {
      bracketPrefix: m[1].trim(),
      bodyTitle: m[2].trim(),
    };
  }
  return { bracketPrefix: "", bodyTitle: s };
}

/**
 * Inspects a failed `PostRenderQAReport` and constructs a surgical, fast (~3-5 min) IN-PLACE
 * repair payload for the EXACT SAME VIDEO (preserving TTS audio, word timings, Dalil, and schedule!).
 *
 * Fixes:
 *   1. Truncated / mid-preposition top titles (e.g. `"НИТО ЕДИН ЛИСТ НЕ ПАДА БЕЗ ЗНАНИЕТО НА"`)
 *   2. Tofu glyph boxes (`▯` from `ﷺ` / Arabic / emoji codepoints in Cyrillic Canvas fonts)
 *   3. Ellipsis-cut subtitles/badges (`"ПРАТЕНИКА (МИР ДА Б..."`)
 *   4. Forbidden/awkward props (`"светеща сфера на пиедестал"`), card overlaps, or edge clipping
 *   5. Title vs spoken-Dalil wording drift (refines top banner title to match the spoken Dalil 100%)
 */
export async function buildInPlaceQaRepairPlan(params: {
  jobId: string;
  currentTitle: string;
  jobData: Record<string, any>;
  qaReport: PostRenderQAReport;
  attemptNumber: number; // 1 or 2
}): Promise<QaInPlaceRepairPlan> {
  const { currentTitle, jobData, qaReport, attemptNumber } = params;
  const issuesJoined = (qaReport.issues || []).join(" | ").trim();

  // Only bail out of in-place repair if the audio track itself is silent, missing, or corrupt!
  const hasFatalAudioDefect =
    !qaReport.technicalPassed &&
    ((qaReport.meanVolumeDb !== null && qaReport.meanVolumeDb <= -45) ||
      qaReport.durationSec < 3.5 ||
      /липсва\s+аудио|няма\s+звук|тишина/iu.test(issuesJoined));

  if (hasFatalAudioDefect) {
    return {
      canRepairInPlace: false,
      reasonBg: `Аудио дефект (${issuesJoined}) — изисква ново генериране на глас.`,
      repairedTitle: currentTitle,
      repairedJobData: jobData,
      qaRepairFeedback: issuesJoined,
    };
  }

  const { bracketPrefix, bodyTitle } = extractBracketPrefix(currentTitle);
  const rawSpoken = String(jobData?.bulgarian || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const scriptureRef = String(
    jobData?.scriptureReference || bracketPrefix.replace(/[\[\]]/g, "") || jobData?.reference || "",
  ).trim();

  let cleanBodyTitle = sanitizeCanvasCyrillicLabel(
    bodyTitle || jobData?.topic || jobData?.viralTitle || currentTitle,
  );

  const mentionsTitleOrSemanticIssue =
    /(?:заглави|горната\s+част|недовършен|прекъсва|липсва\s+завършващ|смислово|разминаване)/iu.test(
      issuesJoined,
    );

  // If QA flagged a title defect (or on attempt #2 for maximum safety), ask Gemini Flash (<1.5s)
  // to craft a crisp, 100% complete, un-truncatable 4-6 word Salafi Bulgarian title (<= 42 chars)!
  if ((mentionsTitleOrSemanticIssue || cleanBodyTitle.length > 56 || attemptNumber >= 2) && rawSpoken.length > 15) {
    try {
      const aiRaw = await geminiChat(
        "gemini-4-carbon",
        [
          {
            role: "system",
            content:
              "Ти си главен редактор на Салафи ислямски видеа на книжовен български език. Върни САМО JSON: {\"cleanTitleBg\": \"...\"}. Заглавието трябва да е ЗАВЪРШЕНО граматически изречение/фраза от 4 до 6 думи (макс 40 знака), БЕЗ скоби, БЕЗ многоточия, БЕЗ арабски символи (ﷺ), БЕЗ номер на аят/хадис (той е в отделен бадж) и на 100% отговарящо на текста на видеото!",
          },
          {
            role: "user",
            content: `Източник: ${scriptureRef}\nТекущо заглавие: "${cleanBodyTitle}"\nЗабележка от QA инспектора: "${issuesJoined}"\nИзговорен текст във видеото: "${rawSpoken.slice(0, 500)}"\n\nНапиши 100% завършено, силно и ясно българско заглавие (4–6 думи, до 40 знака), което поправя забележката от QA:`,
          },
        ],
        true,
        false,
        { role: "orchestrator", thinkingLevel: "low" },
      );
      const cleanedJson = String(aiRaw || "")
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
      const parsed = JSON.parse(cleanedJson);
      const candidate = sanitizeCanvasCyrillicLabel(
        sanitizeTheologicalRespect(String(parsed?.cleanTitleBg || "").trim()),
      );
      if (candidate.length >= 10 && candidate.length <= 54) {
        cleanBodyTitle = candidate;
      }
    } catch {
      // Deterministic whole-sentence title fallback already handled by formatCompleteTopTitleLines!
    }
  }

  // Ensure complete title lines are valid and non-empty
  const verifiedLines = formatCompleteTopTitleLines(cleanBodyTitle);
  if (verifiedLines.length > 0) {
    cleanBodyTitle = verifiedLines.join(" ");
  }

  const resolvedCitationBadge = bracketPrefix || (scriptureRef ? `[${scriptureRef.replace(/[\[\]]/g, "").trim()}]` : "");
  const repairedFullTitle = resolvedCitationBadge
    ? `${resolvedCitationBadge} ${cleanBodyTitle}`.trim()
    : cleanBodyTitle;

  const qaRepairDirective = [
    `Опит за самопоправка #${attemptNumber} след Post-Render QA (${qaReport.score}/100):`,
    issuesJoined,
    attemptNumber >= 2
      ? "СТРОГ МИНИМАЛИЗЪМ: използвай САМО по 1 изчистена обяснителна карта на сцена, кратки цели думи (1–2 думи) без скоби и САМО класически ислямски архитектурни декори (джамия, арка с фенер, пустинни дюни, маслинов двор)!"
      : "Поправи на 100% всеки посочен визуален или текстов дефект без срязани думи, без квадратчета/символи и без сфери на пиедестал!",
  ]
    .filter(Boolean)
    .join(" ");

  // Restore raw pre-Quran-intro word timings if pass #1 shifted timings when prepending recitation!
  const restoredTimings = Array.isArray(jobData?._preIntroWordTimings) && jobData._preIntroWordTimings.length > 0
    ? jobData._preIntroWordTimings.map((t: any) => ({ ...t }))
    : Array.isArray(jobData?.bulgarianWordTimings)
      ? jobData.bulgarianWordTimings.map((t: any) => ({ ...t }))
      : undefined;

  const mentionsBlurOrGhosting =
    /(?:размазан|острота|ря?зкост|ниска\s+ря?зкост|ghosting|двойни\s+контури|пиксел|восъчен|замъглен|blur)/iu.test(
      issuesJoined,
    );
  const mentionsCharacterOrHalalDefect =
    /(?:лицев|очи|вежди|нос|уста|жена|жени|реалистичн\p{L}*\s+човек|човешк\p{L}*\s+лиц|животн|птиц|пророк|ангел|музикал|инструмент|главата|застъпва\p{L}*\s+.*?(?:глав|фигур|силует|геро)|силует|stickman|фигур|халал|героя|mesh\s*clip|пробиван|поза\s+в\s+гръб)/iu.test(
      issuesJoined,
    );

  const repairedJobData: Record<string, any> = {
    ...jobData,
    title: repairedFullTitle,
    topic: cleanBodyTitle,
    reference: cleanBodyTitle,
    viralTitle: cleanBodyTitle,
    // Force fresh Pure-2D storyboard & beat choreography guided by `qaRepairFeedback`
    motionStoryboard: undefined,
    forceReuseStoryboard: false,
    _qaRepairFeedback: qaRepairDirective,
    _qaRepairAttempt: attemptNumber,
    // Pure 2D @sabr.stories4 self-healing directives: fresh beat variation + deterministic symbolic-only fallback on figure/halal defects
    _sabr2dRepairSeed: `heal_${Date.now()}`,
    _sabr2dSymbolicFallback: mentionsCharacterOrHalalDefect,
    _fastQaRepairReuseCache: !mentionsBlurOrGhosting,
    // Reset Quran intro marker & restore pre-intro timings so recitation is prepended cleanly ONCE!
    quranIntroMeta: undefined,
    bulgarianWordTimings: restoredTimings,
    whisperAligned: Boolean(restoredTimings && restoredTimings.length >= 6),
    // Switch accent style subtly on attempt #2 for ultra-clean contrast if attempt #1 had card clutter
    liveAccentStyle: attemptNumber >= 2 ? "dan_koe_contrast" : jobData?.liveAccentStyle || "noor_gold",
  };

  return {
    canRepairInPlace: true,
    reasonBg: `Автоматична поправка на „${repairedFullTitle}“ (опит ${attemptNumber}/2): ${issuesJoined}`,
    repairedTitle: repairedFullTitle,
    repairedJobData,
    qaRepairFeedback: qaRepairDirective,
  };
}
