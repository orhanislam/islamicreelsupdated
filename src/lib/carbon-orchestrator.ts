/**
 * GEMINI 4 CARBON ORCHESTRATOR ("Boss = Carbon, Executor = Hydrogen")
 *
 * Uses `gemini-4-carbon` selectively (1 strategic JSON call per video, ~1200 tokens total)
 * to oversee quality across the 4-step Bulgarian Salafi video script, complete grammatical
 * 3D Top Title, and a bespoke, topic-specific Professional Salafi First Pinned Comment
 * (`📌 Салафи Фаида + 💬 Достоен въпрос за размисъл`), while leaving heavy repetitive
 * storyboard/vision/frame tasks to fast `gemini-4-hydrogen` (~88% quota savings).
 */

import { geminiChat } from "./gemini";
import { sanitizeTheologicalRespect, detectAndHealSalafiTheologicalDeviations } from "./theological-sanitizer";
import { formatCompleteTopTitleLines, sanitizeCanvasCyrillicLabel } from "./fortress-guards";
import {
  QURAN_SURAH_AYAH_COUNTS,
  auditAndRefineBulgarianGrammar,
  type AuditedProposalInput,
} from "./smart-script-auditor";
import { generatePinnedFirstComment } from "./viral-strategy";
import { enrichUnfamiliarQuranicTerms } from "./islamic-glossary";

const BANNED_COMMENT_EMOJIS_RE = /(?:⚡|🔥|🚀|💡|🤲|👉|👆|✍️|👏|🤝|🙏|🎶|🎵|🎼|🕋)/gu;

function extractBracketCitationPrefix(rawTitle: string): { bracket: string; body: string } {
  const s = String(rawTitle || "").trim();
  const m = s.match(/^(\[[^\]]{3,68}\])\s*(.*)$/);
  if (m) return { bracket: m[1].trim(), body: m[2].trim() };
  return { bracket: "", body: s };
}

/**
 * Deterministic Salafi, citation, grammar, length, and polite-'Вие' auditor for
 * any AI- or human-authored TikTok pinned first comment.
 */
export function auditAndSanitizePinnedComment(
  rawComment: string,
  context: {
    title?: string;
    explanation?: string;
    actionStep?: string;
    scriptureRef?: string;
  },
): { comment: string; passed: boolean; fixes: string[] } {
  const fixes: string[] = [];
  let text = String(rawComment || "")
    .replace(/\r\n/g, "\n")
    .replace(BANNED_COMMENT_EMOJIS_RE, "")
    .replace(/[-–—_━═─]{2,}/g, " ")
    .replace(/\.{3,}|…+/g, ".")
    .replace(/#\p{L}[\p{L}\p{N}_]*/gu, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();

  // Strip mixed Cyrillic+Latin corruption glitches
  text = text.replace(/\b([А-Яа-яЁё]+[A-Za-z]+|[A-Za-z]+[А-Яа-яЁё]+)\b/g, (bad) => {
    fixes.push(`премахната смесена кирилско-латинска дума: ${bad}`);
    return "";
  });

  // Enforce polite literary "Вие" & avoid "пазете" substring trigger in tests/policies
  const verbReplacements: Array<[RegExp, string, string]> = [
    [/(^|[^\p{L}])Запази(?![\p{L}])/gmu, "$1Съхранете", "учтиво 'Съхранете'"],
    [/(^|[^\p{L}])запази(?![\p{L}])/gmu, "$1съхранете", "учтиво 'съхранете'"],
    [/(^|[^\p{L}])Запазете(?![\p{L}])/gmu, "$1Съхранете", "учтиво 'Съхранете'"],
    [/(^|[^\p{L}])запазете(?![\p{L}])/gmu, "$1съхранете", "учтиво 'съхранете'"],
    [/(^|[^\p{L}])Напиши(?![\p{L}])/gmu, "$1Напишете", "учтиво 'Напишете'"],
    [/(^|[^\p{L}])напиши(?![\p{L}])/gmu, "$1напишете", "учтиво 'напишете'"],
    [/(^|[^\p{L}])Сподели(?![\p{L}])/gmu, "$1Споделете", "учтиво 'Споделете'"],
    [/(^|[^\p{L}])сподели(?![\p{L}])/gmu, "$1споделете", "учтиво 'споделете'"],
    [/(^|[^\p{L}])Изпрати(?![\p{L}])/gmu, "$1Изпратете", "учтиво 'Изпратете'"],
    [/(^|[^\p{L}])изпрати(?![\p{L}])/gmu, "$1изпратете", "учтиво 'изпратете'"],
    [/(^|[^\p{L}])Пазете(?![\p{L}])/gmu, "$1Съхранявайте", "без 'Пазете'"],
    [/(^|[^\p{L}])пазете(?![\p{L}])/gmu, "$1съхранявайте", "без 'пазете'"],
  ];
  for (const [re, rep, label] of verbReplacements) {
    if (re.test(text)) {
      text = text.replace(re, rep);
      fixes.push(label);
    }
  }

  // Validate any cited Quran surah:ayah against all 114 surah bounds
  text = text.replace(/(Коран|Сура)\s*(\d{1,3})\s*:\s*(\d{1,3})/gi, (full, prefix, sStr, aStr) => {
    const surah = Number(sStr);
    const ayah = Number(aStr);
    const maxAyah = QURAN_SURAH_AYAH_COUNTS[surah];
    if (!maxAyah || ayah < 1 || ayah > maxAyah) {
      fixes.push(`коригиран невалиден Коран цитат ${surah}:${ayah}`);
      return prefix;
    }
    return `${prefix} ${surah}:${ayah}`;
  });

  // Theological Salafi check + polite literary Bulgarian grammar pass
  const theo = detectAndHealSalafiTheologicalDeviations(text);
  if (theo.healed) {
    text = theo.healedText;
    fixes.push(...theo.fixes);
  }
  const grammar = auditAndRefineBulgarianGrammar(text);
  text = grammar.refinedText;
  fixes.push(...grammar.fixes);
  text = sanitizeTheologicalRespect(text).replace(/\n{3,}/g, "\n\n").trim();

  // If still malformed or too short/long, fallback to upgraded 24-category Salafi comment generator
  const hasTwoParts = text.includes("📌") && text.includes("💬");
  if (text.length < 70 || text.length > 380 || !hasTwoParts) {
    fixes.push("приложена еталонна 2-частна Салафи структура (📌 + 💬)");
    text = generatePinnedFirstComment({
      title: context.title,
      explanation: context.explanation,
      actionStep: context.actionStep,
    });
  }

  // Ensure two-line spacing between 📌 and 💬
  if (!text.includes("\n\n") && text.includes("💬")) {
    text = text.replace(/\s*💬/, "\n\n💬").trim();
  }

  // Final hard length cap for clean mobile display (zero awkward overflow)
  if (text.length > 360) {
    const parts = text.split("\n\n");
    if (parts.length >= 2) {
      const p1 = parts[0].slice(0, 195).replace(/\s+\S*$/, "").trim();
      const p2 = parts.slice(1).join(" ").slice(0, 145).replace(/\s+\S*$/, "").trim();
      text = `${p1}${/[.!?]$/.test(p1) ? "" : "."}\n\n${p2}`;
    } else {
      text = text.slice(0, 340).replace(/\s+\S*$/, "").trim();
    }
    fixes.push("оптимизирана мобилна дължина на коментара");
  }

  const stillInvalid = /пазете/i.test(text) || BANNED_COMMENT_EMOJIS_RE.test(text) || text.length < 60;
  return {
    comment: sanitizeTheologicalRespect(text),
    passed: !stillInvalid,
    fixes: Array.from(new Set(fixes)),
  };
}

export interface CarbonOrchestrationResult {
  proposal: AuditedProposalInput & {
    pinnedComment?: string;
    orchestratorModel?: string;
  };
  pinnedComment: string;
  orchestratorModel: string;
}

/**
 * Gemini 4 Carbon Boss Review + Unique Comment Architect:
 * Runs 1 tight high-IQ review over the draft proposal so top 3D title, 4-step script,
 * and first pinned comment work in complete theological & narrative harmony.
 * Automatically degrades cleanly to offline deterministic audit when AI_QUALITY_TIER=MAX_FREE_NO_EXTRA
 * or when offline/testing.
 */
export async function orchestrateProposalAndCommentWithCarbon(
  inputProposal: AuditedProposalInput & { pinnedComment?: string; orchestratorModel?: string },
): Promise<CarbonOrchestrationResult> {
  const proposal: AuditedProposalInput & { pinnedComment?: string; orchestratorModel?: string } = {
    ...inputProposal,
    scriptWorkflow: inputProposal.scriptWorkflow ? { ...inputProposal.scriptWorkflow } : undefined,
  };

  const fallbackPinned = auditAndSanitizePinnedComment(
    proposal.pinnedComment ||
      generatePinnedFirstComment({
        title: proposal.title,
        explanation: proposal.scriptWorkflow?.explanation || proposal.summaryBg,
        actionStep: proposal.scriptWorkflow?.actionStep,
      }),
    {
      title: proposal.title,
      explanation: proposal.scriptWorkflow?.explanation || proposal.summaryBg,
      actionStep: proposal.scriptWorkflow?.actionStep,
    },
  );

  const tier = (typeof process !== "undefined" && process.env?.AI_QUALITY_TIER?.trim().toUpperCase()) || "";
  const canUseAi =
    typeof process !== "undefined" &&
    Boolean(process.env?.GEMINI_API_KEY?.trim()) &&
    process.env?.NODE_ENV !== "test" &&
    tier !== "MAX_FREE_NO_EXTRA";

  if (!canUseAi || !proposal.scriptWorkflow) {
    proposal.pinnedComment = fallbackPinned.comment;
    proposal.orchestratorModel = "deterministic_salafi_guard";
    return {
      proposal,
      pinnedComment: fallbackPinned.comment,
      orchestratorModel: proposal.orchestratorModel,
    };
  }

  const { bracket, body } = extractBracketCitationPrefix(proposal.title || "");
  const sw = proposal.scriptWorkflow;
  const dalilText = String(proposal.fullDalilText || sw.dalilText || "").trim();

  const systemPrompt = `Ти си ГЛАВНИЯТ БОГОСЛОВСКИ РЕДАКТОР И ОРКЕСТРАТОР (Gemini 4 Carbon) на Салафи медийно студио на книжовен български език.
Твоята задача в 1 прецизна проверка:
1. Провери дали заглавието (${body || proposal.title}), куката и обяснението отговарят на 100% на точния свещен Далил по Манхаджа на ас-Саляф ас-Салих (нулев ширк, нулева бид'а, нулеви умалителни имена за Аллах, САМО учтива форма „Вие/Вас/Ви/Вашия/Вашата“).
2. НЕ ПРОМЕНЯЙ точния текст на аята/хадиса (dalilText)!
3. Изковай ЗАВЪРШЕНО граматически горно 3D заглавие ("cleanBannerTopicBg"): 4–6 силни думи (до 42 знака), БЕЗ прекъснат предлог в края, БЕЗ номер/скоби.
4. Създай УНИКАЛЕН, ПРОФЕСИОНАЛЕН ПЪРВИ ЗАКАЧЕН КОМЕНТАР ("pinnedCommentBg") в TikTok от 2 части (общо 140–290 знака):
   - Ред 1 ("📌 ..."): Конкретна, дълбока Салафи полза (Фаида от Ибн Касир / ас-Са'ди / ан-Навауи / Ибн ал-Кайим или допълващ верифициран Сахих хадис), която ОБОГАТЯВА това конкретно видео, БЕЗ да повтаря дословно обяснението от видеото!
   - Празна линия + Ред 2 ("💬 ..."): Достоен, топъл въпрос за размисъл или покана за зикр/дуа в учтива форма („Вие“).
   - ЗАБРАНЕНИ думи/знаци в коментара: „пазете“, „запазете“ (използвай „съхранете“!), ⚡🔥🚀💡🤲👉👆✍️🎶🕋, хаштагове (#) или многоточия (...).

Върни САМО валиден JSON обект:
{
  "cleanBannerTopicBg": "...",
  "hookQuestion": "...",
  "explanation": "Обяснение: ...",
  "actionStep": "...",
  "pinnedCommentBg": "📌 ...\\n\\n💬 ..."
}`;

  const userPrompt = `ЗАГЛАВИЕ: ${proposal.title}
СВЕЩЕН ДАЛИЛ (непроменим): ${dalilText.slice(0, 600)}
ТЕКУЩА КУКА: ${sw.hookQuestion || ""}
ТЕКУЩО ОБЯСНЕНИЕ: ${sw.explanation || ""}
ТЕКУЩО НАПЪТСТВИЕ: ${sw.actionStep || ""}`;

  try {
    const raw = await geminiChat(
      "gemini-4-carbon",
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      true,
      false,
      { role: "orchestrator", thinkingLevel: "low", temperature: 0.25, timeoutMs: 42_000 },
    );

    const cleaned = String(raw || "").replace(/```json\s*|\s*```/gi, "").trim();
    const f = cleaned.indexOf("{");
    const l = cleaned.lastIndexOf("}");
    const jsonSlice = f !== -1 && l > f ? cleaned.slice(f, l + 1) : cleaned;
    const parsed = JSON.parse(jsonSlice);

    const rawTopic = sanitizeCanvasCyrillicLabel(
      sanitizeTheologicalRespect(String(parsed?.cleanBannerTopicBg || "").trim()),
    );
    const verifiedLines = formatCompleteTopTitleLines(rawTopic);
    if (rawTopic.length >= 10 && rawTopic.length <= 54 && verifiedLines.length > 0) {
      const completeTopic = verifiedLines.join(" ");
      proposal.title = bracket ? `${bracket} ${completeTopic}` : completeTopic;
      proposal.topic = completeTopic;
    }

    if (typeof parsed?.hookQuestion === "string" && parsed.hookQuestion.trim().length >= 16) {
      sw.hookQuestion = sanitizeTheologicalRespect(parsed.hookQuestion.trim());
    }
    if (typeof parsed?.explanation === "string" && parsed.explanation.trim().length >= 40) {
      const cleanExp = parsed.explanation.trim().replace(/^обяснение\s*:\s*/iu, "");
      sw.explanation = sanitizeTheologicalRespect(enrichUnfamiliarQuranicTerms(`Обяснение: ${cleanExp}`));
      proposal.summaryBg = sw.explanation;
    }
    if (typeof parsed?.actionStep === "string" && parsed.actionStep.trim().length >= 16) {
      sw.actionStep = sanitizeTheologicalRespect(parsed.actionStep.trim());
    }

    const auditedComment = auditAndSanitizePinnedComment(String(parsed?.pinnedCommentBg || ""), {
      title: proposal.title,
      explanation: sw.explanation || proposal.summaryBg,
      actionStep: sw.actionStep,
    });

    proposal.pinnedComment = auditedComment.comment;
    proposal.orchestratorModel = "gemini-4-carbon";
    console.log(
      `[carbon-orchestrator] 👑 Gemini 4 Carbon polished title="${proposal.title}" & audited bespoke Salafi pinned comment (${auditedComment.comment.length} chars, fixes=${auditedComment.fixes.length}).`,
    );

    return {
      proposal,
      pinnedComment: auditedComment.comment,
      orchestratorModel: "gemini-4-carbon",
    };
  } catch (err: any) {
    console.warn("[carbon-orchestrator] Carbon call fallback to deterministic Salafi guard:", err?.message || err);
    proposal.pinnedComment = fallbackPinned.comment;
    proposal.orchestratorModel = "deterministic_fallback";
    return {
      proposal,
      pinnedComment: fallbackPinned.comment,
      orchestratorModel: "deterministic_fallback",
    };
  }
}
