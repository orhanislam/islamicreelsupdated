import assert from "node:assert/strict";

import { auditSalafiHalalCommercialAdText } from "../nur-pazar-halal-ad";
import {
  NUR_PAZAR_STATIC_PRICING,
  auditNurPazarAdPrices,
  extractNurPazarMoneyMentions,
} from "../nur-pazar-pricing";
import { inspectSalafiCodeAndTextDeterministically } from "../salafi-halal-live-inspector";
import {
  auditAndRefineBulgarianGrammar,
  detectAndHealFabricatedHadith,
  validateAndEnforceFourStepArchitecture,
  validateAndHealHadithDaleel,
} from "../smart-script-auditor";
import { parseSRT, verifyAndCorrectSubtitleSync } from "../subtitle-sync.functions";
import { sanitizeTheologicalRespect } from "../theological-sanitizer";
import { splitEditorialCoverTitle } from "../thumbnail-client";
import { evaluateViralHalalScorecard } from "../viral-halal-scorecard";
import {
  diagnoseVideoMetrics,
  evaluateViralRetentionScore,
  generateViralABHookVariants,
} from "../viral-strategy";
import {
  buildEnrichedWordSyncTimeline,
  createSceneWordSyncController,
} from "../word-sync-timeline";
import { matchTikTokSceneForText } from "../tiktok-islamic-cinema-director";

let passed = 0;
function test(name: string, fn: () => void) {
  process.stdout.write(`  • ${name} ... `);
  fn();
  passed++;
  console.log("OK");
}

console.log("=== Package B Audit Regression Tests ===\n");

test("Salafi inspector & scorecard do NOT false-positive on legitimate Bulgarian Da'wah words", () => {
  const legitDawah =
    "Почивка и очистване на сърцето на кръстопът: усмивката е садака, Аллах препитава птиците, казвайте тасбих Субханаллах и се пазете от ширк като амулет или синьо око; душата е положена в покой.";
  const v = inspectSalafiCodeAndTextDeterministically({
    mode: "dawah",
    beatIndex: 0,
    code: "",
    spokenText: legitDawah,
    badgeOrCaptionText: legitDawah,
    allowActor: true,
  });
  assert.equal(v.length, 0, `Unexpected false positives: ${JSON.stringify(v)}`);

  // Commercial ad must still allow "индивидуален" and "White Oud" while blocking "дуа" / "джехеннем" / "аллах"
  const legitShop = "Al-Rehab White Oud 6 ml — индивидуален аромат без алкохол за 9 €.";
  assert.equal(
    inspectSalafiCodeAndTextDeterministically({
      mode: "commercial_ad",
      beatIndex: 0,
      code: 'ctx.fillText("White Oud", 100, 100);',
      spokenText: legitShop,
      badgeOrCaptionText: legitShop,
      allowActor: true,
    }).length,
    0,
  );
  assert.ok(
    inspectSalafiCodeAndTextDeterministically({
      mode: "commercial_ad",
      beatIndex: 0,
      code: "",
      spokenText: "Направи дуа за джехеннем",
      badgeOrCaptionText: "",
      allowActor: true,
    }).length > 0,
  );
  assert.equal(auditSalafiHalalCommercialAdText("Индивидуален аромат без алкохол").valid, true);
  assert.equal(auditSalafiHalalCommercialAdText("Иншааллах купи този парфюм").valid, false);
});

test("viral-halal-scorecard catches strobe beats (<1.2s), static monster beats (>8s), and safe-zone > 860px", () => {
  const strobe = evaluateViralHalalScorecard({
    mode: "dawah",
    durationSec: 40,
    scriptTextBg: "Защо сърцето ти губи покой?",
    beats: [
      { startSec: 0, endSec: 0.6 },
      { startSec: 0.6, endSec: 1.2 },
      { startSec: 1.2, endSec: 1.8 },
      { startSec: 1.8, endSec: 2.4 },
    ],
    zeroMusicVerified: true,
    maleVoiceOnlyVerified: true,
    rightMostInteractiveX: 900,
  });
  assert.equal(strobe.dimensions.beatPacing, 52);
  assert.equal(strobe.dimensions.safeZone, 80);

  const monsterBeat = evaluateViralHalalScorecard({
    mode: "dawah",
    durationSec: 40,
    scriptTextBg: "Защо сърцето ти губи покой?",
    beats: [
      { startSec: 0, endSec: 1.0 },
      { startSec: 1.0, endSec: 2.0 },
      { startSec: 2.0, endSec: 3.0 },
      { startSec: 3.0, endSec: 15.0 }, // 12s frozen shot, avg = 3.75s!
    ],
    zeroMusicVerified: true,
    maleVoiceOnlyVerified: true,
  });
  assert.equal(monsterBeat.dimensions.beatPacing, 52);
});

test("nur-pazar-pricing tokenizes glued currencies, preserves prefix/cents raw, and allows combo/2nd-item prices", () => {
  const glued = extractNurPazarMoneyMentions("15EUR 20лв. € 9 девет евро и петдесет цента 9-10 €");
  assert.equal(glued[0].amount, 15);
  assert.equal(glued[0].currency, "EUR");
  assert.equal(glued[1].amount, 20);
  assert.equal(glued[1].currency, "BGN");
  assert.equal(glued[2].raw, "€ 9");
  assert.equal(glued[3].amount, 9.5);
  assert.equal(glued[3].raw, "девет евро и петдесет цента");

  // Extra-item discounted price (7 €, 12 €) and 2-item combo (21 € = 9 + 14 - 2) must pass!
  const comboAudit = auditNurPazarAdPrices(
    "Първи аромат 9 €, втори само 7 € (−2 €). Подаръчен комплект муск + килим общо 21 € (41.07 лв.)!",
    NUR_PAZAR_STATIC_PRICING,
  );
  assert.equal(comboAudit.valid, true, `Unexpected violations: ${comboAudit.violations.join("; ")}`);
  // Glued wrong price must be caught!
  assert.equal(auditNurPazarAdPrices("Цена само 19EUR!", NUR_PAZAR_STATIC_PRICING).valid, false);
});

test("evaluateViralRetentionScore returns 0 for empty script & diagnoseVideoMetrics preserves 0 metrics", () => {
  const empty = evaluateViralRetentionScore({});
  assert.equal(empty.totalScore, 0);
  assert.equal(empty.estimatedDurationSec, 0);

  const zeroDiag = diagnoseVideoMetrics({
    views: 500,
    durationSec: 40,
    avgWatchSec: 4,
    completionRatePct: 0,
    savesAndSharesCount: 0,
  });
  assert.equal(zeroDiag.metricsSummary.engagementShareSavePct, 0);
  assert.ok(zeroDiag.explosionIndex <= 20);

  const customPricing = {
    ...NUR_PAZAR_STATIC_PRICING,
    byType: { perfume: { priceEur: 11, oldPriceEur: 12 }, rug: { priceEur: 17, oldPriceEur: 18 } },
    extraItemDiscountEur: 3,
  };
  const ab = generateViralABHookVariants({
    mode: "commercial_ad",
    topicOrProductBg: "Al-Rehab Musk",
    productType: "perfume",
    pricing: customPricing,
  });
  assert.ok(ab[2].visualInterruptCueBg.includes("11 €") && ab[2].visualInterruptCueBg.includes("8 €"));
});

test("word-sync-timeline maps деветдесет=90 and uses local idx in formatForAiPrompt", () => {
  const all = buildEnrichedWordSyncTimeline([
    { word: "начало", start: 0, end: 1 },
    { word: "втора", start: 1, end: 2 },
    { word: "и", start: 10.0, end: 10.4 },
    { word: "деветдесет", start: 10.4, end: 11.2 },
    { word: "и", start: 11.2, end: 11.5 },
    { word: "девет", start: 11.5, end: 12.1 },
    { word: "и", start: 12.1, end: 12.5 },
  ]);
  const tl = createSceneWordSyncController(all, 10, 14);
  const ninety = tl.sceneWords.find((w) => w.word === "деветдесет");
  assert.equal(ninety?.numericValue, 90);
  const prompt = tl.formatForAiPrompt();
  assert.ok(prompt.includes('+0.00s "и"'), `First local word must be kept in prompt: ${prompt}`);
  assert.ok(prompt.includes('+2.10s "и"'), `Last local word must be kept in prompt: ${prompt}`);
});

test("parseSRT preserves pure-numeric spoken words and verifyAndCorrectSubtitleSync keeps tail monotonic", () => {
  const srt = [
    "1",
    "00:00:00,000 --> 00:00:00,400",
    "99",
    "",
    "2",
    "00:00:00,400 --> 00:00:00,800",
    "имена",
  ].join("\n");
  const parsed = parseSRT(srt);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].word, "99");

  const synced = verifyAndCorrectSubtitleSync(
    [
      { word: "едно", start: 4.5, end: 4.9 },
      { word: "две", start: 5.2, end: 5.6 },
      { word: "три", start: 5.7, end: 6.1 },
    ],
    5.0,
  ).correctedTimings;
  for (let i = 1; i < synced.length; i++) {
    assert.ok(
      synced[i].start >= synced[i - 1].start && synced[i].start <= synced[i].end && synced[i].end <= 5.0,
      `Non-monotonic clamp: ${JSON.stringify(synced)}`,
    );
  }
});

test("theological-sanitizer captures verb on оня, heals да те пазете, and keeps emoji variation selectors intact", () => {
  assert.equal(sanitizeTheologicalRespect("Човекът търси оня в мрака"), "Човекът търси своя Създател в мрака");
  assert.equal(sanitizeTheologicalRespect("Молим Аллах да те пазете винаги"), "Молим Аллах да те пази винаги");
  assert.equal(sanitizeTheologicalRespect("Написано ✍️ с ❤️ сърце"), "Написано с 🤍 сърце");
});

test("smart-script-auditor protects handles/domains, avoids listicle hadith number hijack, and bounds родина/вяра", () => {
  const gram = auditAndRefineBulgarianGrammar("Следвайте @orhan.islam и nurpazar.com, т.е. всеки ден.Началото е важно.");
  assert.ok(gram.refinedText.includes("@orhan.islam"), gram.refinedText);
  assert.ok(gram.refinedText.includes("nurpazar.com"), gram.refinedText);
  assert.ok(gram.refinedText.includes("т.е."), gram.refinedText);
  assert.ok(gram.refinedText.includes("ден. Началото"), gram.refinedText);

  const listicleProposal: any = { title: "7 неща за покоя на сърцето", type: "hadith", collection: "nawawi40", number: 1 };
  validateAndHealHadithDaleel(listicleProposal);
  assert.equal(listicleProposal.number, 1, "Listicle '7 неща' must NOT overwrite hadith number");

  const longLegit: any = {
    title: "Далеч от родина",
    summaryBg: "Човек пътува далеч от родина и среща много изпитания в чужди земи през годините, докато накрая укрепва своята вяра.",
  };
  assert.equal(detectAndHealFabricatedHadith(longLegit).healed, false);

  const fourStep = validateAndEnforceFourStepArchitecture({
    hookQuestion: "Защо сърцето губи покой.",
    hookContext: "Контекст.",
    dalilIntro: "Пратеникът на Аллах ﷺ ни учи с достоверен Сахих хадис:",
    dalilText: "Делата са според намеренията.",
    explanation: "Обяснение за намерението.",
    actionStep: "Напътствие: поправете намерението си.",
  });
  assert.ok(fourStep.sw.hookQuestion.endsWith("?"), fourStep.sw.hookQuestion);
});

test("thumbnail-client handles surrogate-pair emojis cleanly and cinema director matches Cyrillic scenes", () => {
  const cover = splitEditorialCoverTitle("📖 [Коран 13:28] ✨ Тайната на покоя 📜");
  assert.equal(cover.leadItalic, "ТАЙНАТА");
  assert.equal(cover.climaxGold, "ПОКОЯ");

  assert.equal(
    matchTikTokSceneForText("Пазете се от огъня на Джаханнам и тежкото наказание.").sceneId,
    "scene_raging_fire_warning",
  );
  assert.equal(
    matchTikTokSceneForText("В Дженнета текат реки и градини с вечно блаженство.").sceneId,
    "scene_jannah_waterfall_oasis",
  );
  assert.equal(
    matchTikTokSceneForText("Дъждът вали над земята като небесна милост.").sceneId,
    "scene_rain_storm_mercy",
  );
});

console.log(`\n✅ Package B tests passed: ${passed}/${passed}`);
