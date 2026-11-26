import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import {
  generateAssSubtitles,
  extractScriptureCitationBadge,
  parseQuranSurahAyahFromText,
} from "../render.functions";
import {
  recordVideoAnalyticsEntryDirect,
  listAnalyticsLedgerDirect,
  deleteAnalyticsLedgerEntryDirect,
} from "../analytics-ledger.functions";
import { getStudioSystemHealthDirect } from "../system-health.functions";
import { readAiMemory } from "../memory.functions";

async function run() {
  console.log("=== Verifying Nur Studio Broadcast Pro 3.0 Architecture ===");

  // 1. Verify Scripture Citation Pill & Quran Reference Parser
  assert.strictEqual(
    extractScriptureCitationBadge("[Коран 13:28] Защо сърцето Ви губи покой"),
    "КОРАН 13:28",
  );
  assert.strictEqual(
    extractScriptureCitationBadge("[Сахих ал-Бухари #6407] Разликата между живото и мъртвото сърце"),
    "САХИХ АЛ-БУХАРИ #6407",
  );
  assert.deepStrictEqual(parseQuranSurahAyahFromText("[Коран 13:28] Покой на сърцето"), {
    surah: 13,
    ayah: 28,
  });
  assert.strictEqual(
    parseQuranSurahAyahFromText("[Сахих Муслим #2735] Забавена дуа"),
    null,
  );
  console.log("✅ 1. Scripture Citation Badge & Quran Reference Parser verified");

  // 2. Verify Broadcast ASS Vector HUD (CitationPill, ProgressBar, BrandTag, Sacred Gold Terms, Quran Intro)
  const ass = generateAssSubtitles(
    {
      topic: "[Коран 13:28] Защо сърцето Ви губи покой",
      scriptureReference: "[Коран 13:28] Защо сърцето Ви губи покой",
      bulgarian: "При споменаването на Аллах сърцата намират покой в чист Таухид.",
      tiktokTheme: "hormozi",
      subtitlePosition: "tiktok",
      brandHandle: "@orhan.islam",
      enableBroadcastHud: true,
      showCitationPill: true,
      showRetentionProgressBar: true,
      quranIntroMeta: {
        endSec: 4.5,
        arabicText: "أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ",
      },
      bulgarianWordTimings: [
        { word: "При", start: 4.6, end: 4.9 },
        { word: "споменаването", start: 4.9, end: 5.5 },
        { word: "на", start: 5.5, end: 5.7 },
        { word: "Аллах", start: 5.7, end: 6.2 },
        { word: "сърцата", start: 6.2, end: 6.7 },
        { word: "намират", start: 6.7, end: 7.2 },
        { word: "покой", start: 7.2, end: 7.6 },
        { word: "в", start: 7.6, end: 7.8 },
        { word: "чист", start: 7.8, end: 8.2 },
        { word: "Таухид.", start: 8.2, end: 8.9 },
      ],
    },
    9.5,
  );

  assert.ok(ass.includes("Style: CitationPill,Outfit,28,"), "Must include CitationPill style");
  assert.ok(ass.includes("✦ КОРАН 13:28 ✦"), "Must render bracket-free Royal Gold citation pill");
  assert.ok(!ass.includes("[КОРАН 13:28]"), "Must NEVER leak square brackets into ASS output");
  assert.ok(ass.includes("Style: ProgressBar,"), "Must include ProgressBar vector style");
  assert.ok(ass.includes("\\t(0,9500,\\clip("), "Must animate 60fps vector progress bar across full duration");
  assert.ok(ass.includes("@ORHAN.ISLAM"), "Must render uppercase brand handle inside Safe Zone");
  assert.ok(ass.includes("أَلَا بِذِكْرِ ٱللَّهِ"), "Must render Uthmani Arabic verse during Dual-Voice Quran intro");
  assert.ok(ass.includes("{\\c&H0079D1F3&}АЛЛАХ"), "Must tint sacred Islamic terms in Royal Gold");
  console.log("✅ 2. Broadcast ASS Vector HUD (CitationPill, ProgressBar, BrandTag, Sacred Gold, Quran Intro) verified");

  // 3. Verify Closed-Loop Analytics Ledger & Automatic AI Memory Self-Learning
  const rec = await recordVideoAnalyticsEntryDirect({
    videoTitle: "[Коран 39:38] Опасната заблуда за защита от уроки",
    abVariant: "A",
    durationSec: 44,
    views: 68000,
    avgWatchSec: 39,
    completionRatePct: 61,
    savesAndSharesCount: 2400,
    newFollowers: 420,
  });
  assert.strictEqual(rec.entry.archetypeId, "anti_shirk_rescue");
  assert.ok(rec.entry.explosionIndex >= 85);
  assert.ok(rec.summary.totalTrackedVideos >= 1);
  assert.ok(rec.summary.winningArchetype !== null);

  const mem = await readAiMemory();
  assert.ok(
    mem.learnedFacts.some((f) => f.startsWith("[ANALYTICS-WINNER]")),
    "AI Memory must automatically receive [ANALYTICS-WINNER] self-learning insight",
  );

  const listed = await listAnalyticsLedgerDirect();
  assert.ok(listed.entries.some((e) => e.id === rec.entry.id));

  // Cleanup test ledger entry
  await deleteAnalyticsLedgerEntryDirect(rec.entry.id);
  console.log("✅ 3. Closed-Loop Server Analytics Ledger & AI Memory Self-Learning verified");

  // 4. Verify System Preflight Health & Source Secret Hygiene
  const health = await getStudioSystemHealthDirect();
  assert.strictEqual(health.checks.length, 6, "Must run all 6 studio preflight checks");
  assert.ok(health.readinessScorePct >= 80, `Expected readiness >= 80%, got ${health.readinessScorePct}%`);

  const autopilotSource = await fs.readFile(
    path.join(process.cwd(), "src", "lib", "autopilot.functions.ts"),
    "utf-8",
  );
  assert.ok(
    !autopilotSource.includes("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"),
    "autopilot.functions.ts must NOT contain hardcoded JWT credentials",
  );
  console.log(`✅ 4. Studio System Preflight (${health.readinessScorePct}%) & Secret Hygiene verified`);

  console.log("\n🎉 ALL NUR STUDIO BROADCAST PRO 3.0 CHECKS PASSED 100%!");
  process.exit(0);
}

run().catch((err) => {
  console.error("❌ Broadcast Pro 3.0 verification failed:", err);
  process.exit(1);
});
