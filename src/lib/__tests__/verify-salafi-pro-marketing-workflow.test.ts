import assert from "node:assert/strict";
import {
  SALAFI_VIRAL_ARCHETYPES,
  SALAFI_PRO_WEEKLY_PROGRAM,
  PRO_30_DAY_GROWTH_PHASES,
  AUDIENCE_DOUBTS_AND_QUESTIONS_BANK,
  SALAFI_VIRAL_MINI_SERIES,
  SALAFI_PROFILE_BIO_AND_PINNED_MATRIX,
  getTodayProgramSchedule,
  getSalafiTimeAwareStrategy,
  selectViralArchetypeForTopic,
  buildProMarketingPromptBlock,
  evaluateViralRetentionScore,
  generatePinnedFirstComment,
  generateAbcHookVariants,
  buildCommentReplyStudioPrompt,
  generateTikTokSearchTriggerPack,
  diagnoseVideoMetrics,
} from "../viral-strategy";
import {
  generateTikTokSEOTitle,
  formatViralSocialCaption,
  generateTikTokHashtags,
} from "../caption.functions";
import { buildViralThumbnailSvg } from "../thumbnail-client";
import { getNextTawheedTopic } from "../tawheed-taxonomy";
import { detectAndHealSalafiTheologicalDeviations } from "../theological-sanitizer";

async function run() {
  console.log("=== Verifying Salafi + Pro Marketing Strategist Workflow Upgrade ===");

  // 1. Verify all 6 Halal Scroll-Stop Archetypes & Theological Cleanliness
  assert.strictEqual(SALAFI_VIRAL_ARCHETYPES.length, 6, "Must define 6 Halal viral archetypes");
  assert.strictEqual(
    selectViralArchetypeForTopic("Чист Таухид срещу суеверията и уроките").id,
    "anti_shirk_rescue",
  );
  assert.strictEqual(
    selectViralArchetypeForTopic("Покой на сърцето и хушу в намаза").id,
    "heart_diagnosis",
  );
  assert.strictEqual(
    selectViralArchetypeForTopic("Защо се забавя отговорът на дуата при изпитание").id,
    "divine_paradox",
  );
  assert.strictEqual(
    selectViralArchetypeForTopic("Сутрешен зикр и Аят ал-Курси след намаз").id,
    "sunnah_treasure",
  );
  assert.strictEqual(
    selectViralArchetypeForTopic("Тревога през нощта и гарантиран ризк").id,
    "night_crisis_refuge",
  );
  assert.strictEqual(
    selectViralArchetypeForTopic("Подготовка за Ахирет и Садака Джария").id,
    "akhirah_awakening",
  );

  // Ensure none of the sample hooks trigger mid-sentence theological deviation replacements
  for (const arch of SALAFI_VIRAL_ARCHETYPES) {
    for (const hook of arch.sampleHooksBg) {
      const check = detectAndHealSalafiTheologicalDeviations(hook);
      assert.strictEqual(
        check.healed,
        false,
        `Sample hook in ${arch.id} should already be 100% Salafi clean: "${hook}"`,
      );
    }
  }
  console.log("✅ 1. 6 Halal Viral Hook Archetypes verified (100% Salafi clean)");

  // 2. Verify Time- & Friday-Aware Bulgarian Strategy
  // Friday 2026-11-06 09:30 UTC = Friday 11:30 Sofia time
  const fridayDate = new Date("2026-11-06T09:30:00Z");
  const fridayStrat = getSalafiTimeAwareStrategy(fridayDate);
  assert.strictEqual(fridayStrat.isFridayWindow, true, "Friday morning must activate Jumu'ah Sunnah window");
  assert.ok(fridayStrat.recommendedTopicBg.includes("Ал-Джуму'а") || fridayStrat.recommendedTopicBg.includes("петъ"));

  // Tuesday 2026-11-03 19:00 UTC = Tuesday 21:00 Sofia time (Evening peak)
  const tuesdayEvening = new Date("2026-11-03T19:00:00Z");
  const eveningStrat = getSalafiTimeAwareStrategy(tuesdayEvening);
  assert.strictEqual(eveningStrat.isFridayWindow, false);
  assert.strictEqual(eveningStrat.recommendedArchetypeId, "heart_diagnosis");
  console.log("✅ 2. Time- & Friday-aware Sofia strategy verified");

  // 3. Verify Pro Marketing Prompt Block & Retention Score Engine
  const promptBlock = buildProMarketingPromptBlock("Скритата милост при забавена дуа");
  assert.ok(
    promptBlock.includes("28–42 СЕКУНДИ") || promptBlock.includes("55–68 СЕКУНДИ"),
    "Prompt block must enforce viral completion (28-42s) or deep tafsir (55-68s) sweet spot",
  );
  assert.ok(promptBlock.includes("ЗАГЛАВИЕ-МАГНИТ"), "Prompt block must enforce scroll-stop top-banner titles");

  const retention = evaluateViralRetentionScore({
    title: "[Коран 13:28] Защо сърцето Ви не намира истински покой",
    hookQuestion: "Защо усещате необяснима тежест в гърдите си, дори когато външно нищо не Ви липсва?",
    hookContext: "Чуйте лека, който Единственият Творец разкрива за всяка уморена душа в Свещения Коран.",
    dalilText: "Онези, които вярват и чиито сърца се успокояват при споменаването на Аллах. О, да, при споменаването на Аллах сърцата намират покой!",
    explanation:
      "Шейх Абдуррахман ас-Са'ди разяснява, че човешката душа е сътворена да намира истински мир единствено в познанието за своя Господар, в чистия Таухид и искреното обръщане към Него във всеки миг.",
    actionStep:
      "Кажете от сърце „Субханаллахи уа бихамдихи“ още сега и споделете това напомняне за садака джария.",
  });
  assert.ok(retention.totalScore >= 90, `Expected high retention score >= 90, got ${retention.totalScore}`);
  assert.strictEqual(retention.sweetSpotStatus, "optimal_38_58s");
  console.log(`✅ 3. Retention Score Engine verified (${retention.totalScore}/100, ~${retention.estimatedDurationSec}s)`);

  // 4. Verify Pinned First Comment & Caption Object-Input Safety (Pipeline Crash Fix)
  const proposalObject = {
    title: "[Коран 65:2-3] Обещаният изход когато всички врати изглеждат затворени",
    summaryBg: "Аллах обещава изход и препитание от неочаквано място за богобоязливите.",
    fullDalilText: "На онзи, който се бои от Аллах, Той му прави изход и му дава препитание оттам, откъдето не е очаквал.",
    scriptWorkflow: {
      hookQuestion: "Тревожите ли се за утрешния ден, когато не виждате човешки изход пред себе си?",
      dalilText: "На онзи, който се бои от Аллах, Той му прави изход и му дава препитание оттам, откъдето не е очаквал.",
      explanation: "Истинската Таква и упованието (Тауаккул) отварят врати на берекет, които човешкият ум не може да предвиди.",
      actionStep: "Кажете „Алхамдулиллях“ и поверете грижите си единствено на Твореца.",
    },
  };

  // Passing the object directly (which previously threw TypeError in team-pipeline.functions.ts!)
  const seoFromObj = generateTikTokSEOTitle(proposalObject as any);
  const capFromObj = formatViralSocialCaption(proposalObject as any);
  assert.ok(!seoFromObj.includes("Ислямска мъдрост"), `SEO title should use real proposal title, got: ${seoFromObj}`);
  assert.ok(capFromObj.includes("Алхамдулиллях"), "Caption CTA should dynamically match Rizq/Shukr topic");
  assert.ok(!capFromObj.includes("пазете"), "Caption must NEVER contain substring 'пазете'");

  const antiShirkHashtags = generateTikTokHashtags("[Сахих ал-Бухари] Защита от уроки и завист по Сунната");
  assert.ok(antiShirkHashtags.includes("#рукя") || antiShirkHashtags.includes("#защитаПоСунната"));

  const pinned = generatePinnedFirstComment({
    title: proposalObject.title,
    explanation: proposalObject.scriptWorkflow.explanation,
    actionStep: proposalObject.scriptWorkflow.actionStep,
  });
  assert.ok(pinned.includes("📌") && pinned.includes("💬"), "Pinned comment must have pearl + comment prompt");
  assert.ok(!pinned.toLowerCase().includes("пазете"), "Pinned comment must avoid 'пазете' substring");
  const BANNED_EMOJI_REGEX = /(?:⚡|🔥|🚀|💡|🤲|👉|👆|✍️|👏|🤝|🙏|🎶|🎵|🎼|🕋)/u;
  assert.ok(!BANNED_EMOJI_REGEX.test(pinned), "Pinned comment must contain zero banned emojis");
  console.log("✅ 4. Caption object-safety, dynamic Dhikr CTA & Pinned Comment verified");

  // 5. Verify Upgraded Viral Cover Thumbnail SVG (Vignette + Royal Gold Climax Line)
  const thumbSvg = buildViralThumbnailSvg({
    title: "ЗАЩО СЪРЦЕТО ВИ ГУБИ ПОКОЙ ДОРИ КОГАТО ИМАТЕ ВСИЧКО",
  });
  assert.ok(thumbSvg.svg.includes("coverVignette"), "Thumbnail SVG must include cinematic vertical vignette");
  assert.ok(
    thumbSvg.svg.includes("#goldTextGrad") || thumbSvg.svg.includes("#E3BA67") || thumbSvg.svg.includes("#F3D179"),
    "Multi-line thumbnail must highlight climax line in Royal Gold",
  );
  assert.ok(thumbSvg.fontSize >= 54 && thumbSvg.fontSize <= 76);
  assert.ok(thumbSvg.lines.length >= 2 && thumbSvg.lines.length <= 4);
  console.log("✅ 5. Upgraded Viral Cover Thumbnail SVG verified");

  // 6. Verify Tawheed Taxonomy fields used by Autopilot
  const nextTawheed = getNextTawheedTopic([]);
  assert.ok(nextTawheed.titleBg && nextTawheed.hookAngleBg, "TawheedTopic must expose titleBg & hookAngleBg");
  console.log(`✅ 6. Autopilot Tawheed Taxonomy rotation verified: "${nextTawheed.titleBg}"`);

  // 7. Verify 7-Day Salafi Pro Weekly Program (14 slots) + 30-Day Growth Roadmap
  assert.strictEqual(SALAFI_PRO_WEEKLY_PROGRAM.length, 7, "Must define 7 days in weekly program");
  assert.strictEqual(PRO_30_DAY_GROWTH_PHASES.length, 4, "Must define 4 phases in 30-day growth plan");

  let totalVerifiedSlots = 0;
  for (const day of SALAFI_PRO_WEEKLY_PROGRAM) {
    assert.strictEqual(day.slots.length, 2, `Day ${day.dayKey} must have 2 golden slots`);
    for (const slot of day.slots) {
      totalVerifiedSlots++;
      const combined = `${slot.bannerTitleBg} ${slot.hookPreviewBg} ${slot.studioPromptBg} ${slot.pinnedCommentBg}`;
      const devCheck = detectAndHealSalafiTheologicalDeviations(combined);
      assert.strictEqual(
        devCheck.healed,
        false,
        `Slot ${slot.id} must be 100% Salafi clean without deviation triggers: ${devCheck.fixes.join("; ")}`,
      );
      assert.ok(!combined.toLowerCase().includes("пазете"), `Slot ${slot.id} must not contain 'пазете'`);
      assert.ok(!BANNED_EMOJI_REGEX.test(combined), `Slot ${slot.id} must contain zero banned emojis`);
    }
  }
  assert.strictEqual(totalVerifiedSlots, 14);

  // Saturday 2026-11-07 10:45 UTC = Saturday 12:45 Sofia -> sat_1 (14:00)
  const satNoon = getTodayProgramSchedule(new Date("2026-11-07T10:45:00Z"));
  assert.strictEqual(satNoon.todayProgram.dayKey, "sat");
  assert.strictEqual(satNoon.nextSlot.id, "sat_1");
  console.log("✅ 7. 7-Day Salafi Pro Weekly Program (14 slots) & 30-Day Growth Plan verified 100%");

  // 8. Verify Nur Growth OS 2.0: A/B/C Scroll-Stop Hook & Banner Lab across all 4 topic categories
  const abcTestTopics = [
    "[Коран 39:38] Защита от уроки и завист по Сунната",
    "[Сахих Муслим #2735] Защо се забавя дуата при изпитание",
    "[Коран 65:2-3] Обещаният ризк и препитание",
    "[Коран 13:28] Покой на сърцето при споменаване на Аллах",
  ];
  for (const t of abcTestTopics) {
    const variants = generateAbcHookVariants({ topicOrTitle: t });
    assert.strictEqual(variants.length, 3);
    assert.deepStrictEqual(
      variants.map((v) => v.variantKey),
      ["A", "B", "C"],
    );
    for (const v of variants) {
      const text = `${v.angleLabelBg} ${v.bannerTitleBg} ${v.hookQuestionBg} ${v.loopEndingHintBg}`;
      const dev = detectAndHealSalafiTheologicalDeviations(text);
      assert.strictEqual(dev.healed, false, `A/B/C variant ${v.variantKey} for "${t}" must be 100% Salafi clean: ${dev.fixes.join("; ")}`);
      assert.ok(!text.toLowerCase().includes("пазете"), `A/B/C variant ${v.variantKey} must avoid 'пазете'`);
      assert.ok(!BANNED_EMOJI_REGEX.test(text), `A/B/C variant ${v.variantKey} must contain zero banned emojis`);
    }
  }
  console.log("✅ 8. A/B/C Scroll-Stop Hook & Banner Lab verified across all 4 psychological branches");

  // 9. Verify Comment-to-Video Viral Flywheel (8 Balkan Audience Q&As)
  assert.strictEqual(AUDIENCE_DOUBTS_AND_QUESTIONS_BANK.length, 8);
  for (const qa of AUDIENCE_DOUBTS_AND_QUESTIONS_BANK) {
    const prompt = buildCommentReplyStudioPrompt(qa.viewerQuestionBg, qa.salafiAnswerAngleBg, qa.dalilRefBg);
    const dev = detectAndHealSalafiTheologicalDeviations(`${qa.categoryBadgeBg} ${prompt}`);
    assert.strictEqual(dev.healed, false, `Audience Q&A ${qa.id} must be 100% Salafi clean: ${dev.fixes.join("; ")}`);
    assert.ok(!prompt.toLowerCase().includes("пазете"));
    assert.ok(!BANNED_EMOJI_REGEX.test(`${qa.categoryBadgeBg} ${prompt}`));
  }
  console.log("✅ 9. Comment-to-Video Viral Flywheel (8 Balkan Audience Q&As) verified 100%");

  // 10. Verify 4 Binge-Worthy 3-Part Salafi Mini-Series (12 Episodes)
  assert.strictEqual(SALAFI_VIRAL_MINI_SERIES.length, 4);
  let totalEpisodes = 0;
  for (const series of SALAFI_VIRAL_MINI_SERIES) {
    assert.strictEqual(series.episodes.length, 3);
    for (const ep of series.episodes) {
      totalEpisodes++;
      const combinedEp = `${series.seriesTitleBg} ${series.badgeBg} ${ep.bannerTitleBg} ${ep.hookPreviewBg} ${ep.studioPromptBg} ${ep.pinnedCommentBg}`;
      const dev = detectAndHealSalafiTheologicalDeviations(combinedEp);
      assert.strictEqual(
        dev.healed,
        false,
        `Series ${series.id} Ep ${ep.episodeNumber} must be 100% Salafi clean: ${dev.fixes.join("; ")}`,
      );
      assert.ok(!combinedEp.toLowerCase().includes("пазете"));
      assert.ok(!BANNED_EMOJI_REGEX.test(combinedEp));
    }
  }
  assert.strictEqual(totalEpisodes, 12);
  console.log("✅ 10. 4 Binge-Worthy 3-Part Salafi Mini-Series (12 episodes) verified 100%");

  // 11. Verify TikTok Blue Search Bar SEO Pack + Seamless Loop Prompt Rules
  assert.ok(promptBlock.includes("БЕЗШЕВЕН ЛУУП МОСТ"), "Prompt block must include Seamless Rewatch Loop rule");
  assert.ok(promptBlock.includes("СИНЯТА ТЪРСАЧКА"), "Prompt block must include TikTok Blue Search Bar SEO rule");

  const searchPack = generateTikTokSearchTriggerPack({
    title: "[Коран 39:38] Истинската защита от уроки и завист по Сунната",
    explanation: "Чист Таухид и четене на сурите Ал-Фаляк и Ан-Нас.",
  });
  assert.strictEqual(searchPack.blueSearchPhraseBg, "защита от уроки и завист по сунната");
  assert.strictEqual(
    searchPack.seoMp4Filename,
    "koran-39-38-istinskata-zashtita-ot-uroki-i-zavist-po-sunnata.mp4",
  );
  assert.strictEqual(searchPack.commentVelocityRepliesBg.length, 3);
  for (const reply of searchPack.commentVelocityRepliesBg) {
    assert.ok(!reply.toLowerCase().includes("пазете"));
    assert.ok(!BANNED_EMOJI_REGEX.test(reply));
  }
  console.log("✅ 11. TikTok Blue Search Bar SEO Pack + Comment-Velocity Replies verified");

  // 12. Verify Interactive Video Metrics Bottleneck Diagnostic & Profile Bio Matrix
  const weakHookDiag = diagnoseVideoMetrics({
    views: 310,
    durationSec: 48,
    avgWatchSec: 6,
    completionRatePct: 12,
    savesAndSharesCount: 2,
  });
  assert.ok(weakHookDiag.currentWaveLabelBg.includes("Вълна 1"));
  assert.ok(weakHookDiag.primaryBottleneckBg.includes("2–4 секунди"));

  const viralWaveDiag = diagnoseVideoMetrics({
    views: 45000,
    durationSec: 44,
    avgWatchSec: 39,
    completionRatePct: 58,
    savesAndSharesCount: 1650,
  });
  assert.ok(viralWaveDiag.explosionIndex >= 85, `Expected explosionIndex >= 85, got ${viralWaveDiag.explosionIndex}`);
  assert.ok(viralWaveDiag.currentWaveLabelBg.includes("Вълна 3–4"));
  assert.strictEqual(SALAFI_PROFILE_BIO_AND_PINNED_MATRIX.biosBg.length, 2);
  assert.strictEqual(SALAFI_PROFILE_BIO_AND_PINNED_MATRIX.pinnedTop3StrategyBg.length, 3);
  console.log("✅ 12. Interactive Video Analytics Diagnostic & Profile Conversion Matrix verified");

  console.log("\n🎉 ALL SALAFI + PRO MARKETING NUR GROWTH OS 2.0 CHECKS PASSED 100%!");
}

run().catch((err) => {
  console.error("❌ Verification failed:", err);
  process.exit(1);
});
