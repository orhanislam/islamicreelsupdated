import assert from "node:assert/strict";
import { formatSpokenCitation, buildExplainedNarrationText } from "../assistant.functions";
import { auditAndRefineNarrationScript } from "../smart-script-auditor";
import {
  dedupeSpokenHadithStutter,
  normalizeBulgarianNumbersForTts,
  convertBulgarianDigitsToWordsForTts,
} from "../bulgarian-numbers";
import {
  localizeLatinSurahNamesToBulgarian,
  normalizeIslamicArabicPhoneticsForTts,
} from "../islamic-phonetics";

function simulateTtsEngineText(rawText: string): { displayText: string; spokenText: string } {
  const localized = localizeLatinSurahNamesToBulgarian(rawText);
  const displayText = normalizeBulgarianNumbersForTts(localized);
  let cleaned = normalizeIslamicArabicPhoneticsForTts(localized);
  cleaned = normalizeBulgarianNumbersForTts(cleaned);
  const spokenText = convertBulgarianDigitsToWordsForTts(cleaned);
  return { displayText, spokenText };
}

async function run() {
  console.log("=== Verifying Zero Duplicate 'хадис' in Spoken Citations & TTS ===");

  // 1. Live sunnah.functions.ts reference formats + all preset & badge formats
  const citationVectors: Array<[string, string]> = [
    ["Сахих ал-Бухари • Хадис № 6424", "Сахих ал-Бухари, хадис номер 6424"],
    ["Сахих ал-Бухари • Хадис № 935", "Сахих ал-Бухари, хадис номер 935"],
    ["Сахих Муслим • Хадис № 2564", "Сахих Муслим, хадис номер 2564"],
    ["Джами ат-Тирмизи • Хадис № 2396", "Джами ат-Тирмизи, хадис номер 2396"],
    ["40 Хадиса на ан-Навауи • Хадис № 27", "40 Хадиса на ан-Навауи, хадис номер 27"],
    ["[Сахих ал-Бухари #6424] Скритата милост в изпитанията", "Сахих ал-Бухари, хадис номер 6424"],
    ["Сахих ал-Бухари #5645 (Изпитанията)", "Сахих ал-Бухари, хадис номер 5645"],
    ["Сахих ал-Бухари (#1)", "Сахих ал-Бухари, хадис номер 1"],
    ["Сахих ат-Тирмизи (#2516 - Хадис на Ибн Аббас)", "Сахих ат-Тирмизи, хадис номер 2516"],
    ["Хадис № 1 на Навауи (Намеренията)", "40 Хадиса на ан-Навауи, хадис номер 1"],
    ["Хадис на Ан-Науауи #1", "40 Хадиса на ан-Навауи, хадис номер 1"],
    ["Хадис № 1", "Хадис номер 1"],
    ["Хадис #27", "Хадис номер 27"],
    ["Хадис номер 5", "Хадис номер 5"],
    ["Хадис 5", "Хадис номер 5"],
    ["Сахих хадис № 3", "Сахих хадис номер 3"],
    ["Сахих ал-Бухари • Хадис, хадис номер 935", "Сахих ал-Бухари, хадис номер 935"],
  ];

  for (const [input, expected] of citationVectors) {
    const actual = formatSpokenCitation(input, false);
    assert.equal(
      actual,
      expected,
      `formatSpokenCitation("${input}", false) -> expected "${expected}", got "${actual}"`,
    );
    assert.doesNotMatch(
      actual,
      /(?<=^|[^\p{L}\p{N}])хадис(?:\s*[,•\-–—:;]\s*|\s+)хадис(?=[^\p{L}\p{N}]|$)/iu,
      `Duplicate 'хадис' found in "${actual}"`,
    );
    // Idempotency check
    assert.equal(formatSpokenCitation(actual, false), expected);
  }

  // 2. Full Explained Video Narration + Auditor + TTS Phonetic/Number Pipeline
  const collections = [
    "Сахих ал-Бухари • Хадис № 6424",
    "Сахих Муслим • Хадис № 1",
    "Джами ат-Тирмизи • Хадис № 2516",
    "40 Хадиса на ан-Навауи • Хадис № 19",
    "Хадис № 7",
  ];

  for (const ref of collections) {
    const rawNarration = buildExplainedNarrationText({
      viralTitle: "Искреността в делата",
      reference: ref,
      quoteText: "Делата се оценяват единствено според намеренията.",
      isQuran: false,
      scriptWorkflow: {
        hookQuestion: "Защо някои добри дела тежат повече от планини?",
        hookContext: "Тайната се крие в чистотата на Вашето сърце.",
        dalilIntro: "Пратеникът на Аллах ﷺ ни учи с достоверен Сахих хадис:",
        dalilText: "Делата се оценяват единствено според намеренията.",
        explanation: "Искреното намерение заради Аллах превръща всяко малко дело във велика награда.",
        actionStep: "Обновете намерението си преди всяко добро дело днес!",
      },
    });

    const audited = auditAndRefineNarrationScript(rawNarration).refinedNarration;
    const { displayText, spokenText } = simulateTtsEngineText(audited);

    for (const [label, txt] of [
      ["rawNarration", rawNarration],
      ["audited", audited],
      ["displayText", displayText],
      ["spokenText", spokenText],
    ] as const) {
      assert.doesNotMatch(
        txt,
        /(?<=^|[^\p{L}\p{N}])хадии?с(?:\s*[,•\-–—:;]\s*|\s+)хадии?с(?=[^\p{L}\p{N}]|$)/iu,
        `[${ref}] Duplicate 'хадис' detected in ${label}: "${txt}"`,
      );
      assert.doesNotMatch(
        txt,
        /(?<=^|[^\p{L}\p{N}])номер(?:\s*[,•\-–—:;]\s*|\s+)номер(?=[^\p{L}\p{N}]|$)/iu,
        `[${ref}] Duplicate 'номер' detected in ${label}: "${txt}"`,
      );
    }
  }

  // 3. Adversarial raw stutter strings directly fed into auditor & TTS normalizer
  const stutterInputs = [
    "Сахих ал-Бухари • Хадис, хадис номер 935.",
    "Хадис, хадис номер 12.",
    "хадис хадис номер 40",
    "Сахих Муслим — хадис, хадис № 2564",
    "Хадис номер #1 в сборника.",
    "Хадис номер № 27.",
  ];

  for (const noisy of stutterInputs) {
    const deduped = dedupeSpokenHadithStutter(noisy);
    const audited = auditAndRefineNarrationScript(noisy).refinedNarration;
    const { displayText, spokenText } = simulateTtsEngineText(audited);

    for (const out of [deduped, audited, displayText, spokenText]) {
      assert.doesNotMatch(
        out,
        /(?<=^|[^\p{L}\p{N}])хадии?с(?:\s*[,•\-–—:;]\s*|\s+)хадии?с(?=[^\p{L}\p{N}]|$)/iu,
        `Failed to collapse duplicate 'хадис' for "${noisy}" -> "${out}"`,
      );
      assert.doesNotMatch(
        out,
        /(?<=^|[^\p{L}\p{N}])номер(?:\s*[,•\-–—:;]\s*|\s+)номер(?=[^\p{L}\p{N}]|$)/iu,
        `Failed to collapse duplicate 'номер' for "${noisy}" -> "${out}"`,
      );
    }
  }

  // Verify exact spoken output for Bukhari #6424
  const bukhariSpoken = simulateTtsEngineText(
    formatSpokenCitation("Сахих ал-Бухари • Хадис № 6424", false),
  );
  assert.equal(bukhariSpoken.displayText, "Сахих ал-Бухари, хадис номер 6424");
  assert.match(
    bukhariSpoken.spokenText,
    /хадиис номер шест хиляди четиристотин двадесет и четири/iu,
  );

  console.log("✔ All spoken hadith citation & TTS deduplication checks passed!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
