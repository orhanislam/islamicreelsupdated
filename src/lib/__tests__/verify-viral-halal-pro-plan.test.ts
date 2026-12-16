/**
 * Comprehensive verification suite for the PRO Viral & 100% Salafi Halal Animation upgrades:
 *   1. Remotion 3D Taswir Lock (zero 3D humanoid actors; flat 2D silhouette or pure inanimate 3D only)
 *   2. 48kHz Stereo Salafi Halal Commercial Foley WAV Synthesizer (0% music, instant hook + bundle ticks)
 *   3. A/B Hook Multiplier & Strict Iron Wall between Da'wah (@orhan.islam) and Nur Pazar (nurpazar.com)
 *   4. Pre-Publish Viral & Halal Scorecard (0–100 + Hard Fail-Closed Halal Gate)
 *
 * Run: npx tsx src/lib/__tests__/verify-viral-halal-pro-plan.test.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { NurCinemaShotPlan } from "../nur-pazar-2d-cinema";
import {
  planNurPazarHalalFoley,
  synthesizeNurPazarHalalFoleyWav,
} from "../nur-pazar-halal-sfx";
import { NUR_PAZAR_STATIC_PRICING } from "../nur-pazar-pricing";
import { buildHerkRemotionEDL } from "../remotion-edl-director";
import { inspectSalafiCodeAndTextDeterministically } from "../salafi-halal-live-inspector";
import { computeExactPublishWaitSeconds } from "../exact-publish-timer";
import { evaluateViralHalalScorecard } from "../viral-halal-scorecard";
import { generateViralABHookVariants } from "../viral-strategy";

async function run() {
  // 1. Remotion 3D Taswir Lock & Viral Herk Beat Selection
  {
    const mockPlan: any = {
      totalDurationSec: 42,
      palette: {
        id: "midnight_gold",
        isLight: false,
        bgOuter: "#090D16",
        bgInner: "#131C2E",
        accent: "#F3D179",
        accentGlow: "#FFE7A8",
        accentSecondary: "#6DA9FF",
        textPrimary: "#FFFFFF",
        textMuted: "#C2CBD8",
        cardBg: "rgba(15,23,42,0.72)",
        cardBorder: "rgba(243,209,121,0.45)",
      },
      scenes: [
        {
          startSec: 0,
          endSec: 3.5,
          durationSec: 3.5,
          spokenText: "Защо сърцето ти губи покой, дори когато имаш всичко?",
          headlineTop: "СКРИТАТА ПРИЧИНА",
          headlineAccent: "ЗА ПОКОЯ",
          subLabel: "Мухасаба",
          template: "editorial_headline",
        },
        {
          startSec: 3.5,
          endSec: 12,
          durationSec: 8.5,
          spokenText: "В Свещения Коран, Сура Ар-Рад, Аллах Всевишният ни напомня за истинското успокоение.",
          headlineTop: "СУРА АР-РАД",
          headlineAccent: "13:28",
          subLabel: "Далил",
          template: "quran_quote",
        },
        {
          startSec: 12,
          endSec: 22,
          durationSec: 10,
          spokenText: "Първо, второ и трето — три стъпки по Сунната, които запази още днес.",
          headlineTop: "ТРИ СТЪПКИ",
          headlineAccent: "ПО СУННАТА",
          subLabel: "Запази",
          template: "steps_list",
        },
      ],
    };

    const defaultEdl = buildHerkRemotionEDL(mockPlan);
    assert.equal(defaultEdl.actorStyle, "flat_2d_silhouette", "Default Remotion EDL must be flat_2d_silhouette");
    assert.equal(defaultEdl.beats[0].herkCard, "kinetic_stat", "Beat 0 hook must use kinetic_stat card");
    assert.equal(defaultEdl.beats[1].herkCard, "glass_quote", "Quran/Hadith dalil beat must use glass_quote card");
    assert.equal(defaultEdl.beats[2].herkCard, "steps_ladder", "3-step save-magnet beat must use steps_ladder card");

    const legacyDowngrade = buildHerkRemotionEDL(mockPlan, { actorStyle: "shaykh_3d_halal" });
    assert.equal(
      legacyDowngrade.actorStyle,
      "flat_2d_silhouette",
      "Legacy shaykh_3d_halal request must downgrade to flat_2d_silhouette (zero 3D humanoid taswir)",
    );

    const pure3d = buildHerkRemotionEDL(mockPlan, { actorStyle: "pure_inanimate_3d" });
    assert.equal(pure3d.actorStyle, "pure_inanimate_3d");

    const pbrSrc = fs.readFileSync(
      path.resolve(process.cwd(), "remotion/src/worlds/PhotorealPbrWorlds.tsx"),
      "utf-8",
    );
    assert.ok(
      !pbrSrc.includes("<Shaykh3DHalalActor"),
      "PhotorealPbrWorlds.tsx must NOT render any 3D humanoid <Shaykh3DHalalActor />",
    );
    console.log("✅ 1/4 Remotion 3D Taswir Lock + Viral Herk Cards verified.");
  }

  // 2. 48kHz Stereo Salafi Halal Commercial Foley WAV Synthesizer (0% Music)
  {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "nur-foley-test-"));
    try {
      const sampleShots: NurCinemaShotPlan[] = [
        {
          shotIndex: 0,
          startSec: 0,
          endSec: 2.8,
          sceneId: "hallway_mirror_morning",
          actionId: "spray_puff_cough",
          outfitId: "espresso_gold",
          hasKufi: false,
          cameraZoomStart: 1.0,
          cameraZoomEnd: 1.08,
        },
        {
          shotIndex: 1,
          startSec: 2.8,
          endSec: 6.0,
          sceneId: "sunny_boulevard_walk",
          actionId: "walk_sniff_wrist_question",
          outfitId: "espresso_gold",
          hasKufi: false,
          cameraZoomStart: 1.0,
          cameraZoomEnd: 1.05,
        },
        {
          shotIndex: 2,
          startSec: 6.0,
          endSec: 9.5,
          sceneId: "sunny_boulevard_walk",
          actionId: "apply_rollon_wrist_closeup",
          outfitId: "espresso_gold",
          hasKufi: false,
          cameraZoomStart: 1.02,
          cameraZoomEnd: 1.10,
        },
      ];

      const plan = planNurPazarHalalFoley({
        shots: sampleShots,
        act2StartSec: 9.5,
        totalDurationSec: 14.5,
        hasBundleDiscount: true,
      });
      assert.equal(plan.halalAudioVerified, true);
      assert.equal(plan.zeroMusicGuarantee, true);
      assert.equal(plan.ambienceBed, "morning_city_breeze");
      assert.ok(plan.events.some((e) => e.role === "hook" && e.timeSec <= 0.05), "Instant hook foley at <=0.05s");
      assert.ok(plan.events.some((e) => e.kind === "aerosol_spray_hiss"), "Spray puff foley mapped");
      assert.ok(plan.events.some((e) => e.kind === "glass_cap_unscrew_click"), "Roll-on glass cap click mapped");
      assert.ok(plan.events.some((e) => e.kind === "ui_wooden_tick"), "Dry wooden price tick mapped");
      assert.ok(plan.events.some((e) => e.role === "loop_tail"), "Seamless loop tail mapped");

      const wavOut = path.join(tmpDir, "test_foley.wav");
      const synth = await synthesizeNurPazarHalalFoleyWav({
        outputWavPath: wavOut,
        shots: sampleShots,
        wordTimings: [
          { word: "Защо", start: 0.05, end: 0.4 },
          { word: "ароматът", start: 0.42, end: 1.0 },
        ],
        act2StartSec: 9.5,
        totalDurationSec: 14.5,
        hasBundleDiscount: true,
        seed: 42,
      });
      const buf = await fsp.readFile(wavOut);
      assert.equal(buf.toString("ascii", 0, 4), "RIFF");
      assert.equal(buf.toString("ascii", 8, 12), "WAVE");
      assert.equal(buf.readUInt16LE(22), 2, "Must be Stereo (2 channels)");
      assert.equal(buf.readUInt32LE(24), 48000, "Must be 48kHz sample rate");
      assert.ok(synth.peakAbs > 0.05 && synth.peakAbs <= 0.72, `Peak within safe headroom: ${synth.peakAbs}`);
      assert.ok(synth.rmsDb > -45 && synth.rmsDb < -12, `RMS balanced for voice mix: ${synth.rmsDb} dBFS`);
      console.log(`✅ 2/4 48kHz Halal Commercial Foley WAV verified (${plan.events.length} events, ${synth.rmsDb} dBFS, 0% music).`);
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  }

  // 3. A/B Hook Multiplier & Strict Iron Wall between Da'wah and Commerce
  {
    const dawahHooks = generateViralABHookVariants({
      mode: "dawah",
      topicOrProductBg: "търпението в изпитанията",
    });
    assert.equal(dawahHooks.length, 3);
    assert.ok(dawahHooks.every((h) => h.hookLineBg.length > 20 && h.seamlessLoopTailBg.length > 20));

    const perfumeHooks = generateViralABHookVariants({
      mode: "commercial_ad",
      topicOrProductBg: "Al-Rehab Choco Musk",
      productType: "perfume",
    });
    const rugHooks = generateViralABHookVariants({
      mode: "commercial_ad",
      topicOrProductBg: "Кадифен килим",
      productType: "rug",
    });
    for (const h of [...perfumeHooks, ...rugHooks]) {
      const violations = inspectSalafiCodeAndTextDeterministically({
        mode: "commercial_ad",
        beatIndex: 0,
        code: "",
        spokenText: `${h.hookLineBg} ${h.seamlessLoopTailBg}`,
        badgeOrCaptionText: h.visualInterruptCueBg,
        allowActor: true,
      });
      assert.equal(
        violations.length,
        0,
        `Commercial hook "${h.id}" leaked forbidden/religious wording: ${violations.map((v) => v.violationBg).join(", ")}`,
      );
    }
    console.log("✅ 3/4 A/B Hook Multiplier verified (0% religious leakage into Nur Pazar ads).");
  }

  // 4. Pre-Publish Viral & Halal Scorecard (Pass + Fail-Closed Block Tests)
  {
    const proDawah = evaluateViralHalalScorecard({
      mode: "dawah",
      durationSec: 44,
      width: 1080,
      height: 1920,
      scriptTextBg:
        "Защо усещаш тежест в гърдите, дори когато външно всичко е наред? В Сура Ар-Рад Аллах Всевишният ни напомня за истинския покой. Запази това напомняне и го сподели за Садака Джария!",
      pinnedCommentBg: "Напишете «Амин» и споделете с близък човек, който днес има нужда от това напомняне.",
      beats: [
        { startSec: 0, endSec: 2.8 },
        { startSec: 2.8, endSec: 6.5 },
        { startSec: 6.5, endSec: 10.2 },
        { startSec: 10.2, endSec: 14.0 },
        { startSec: 14.0, endSec: 17.5 },
      ],
      firstWordStartSec: 0.05,
      hookEarlyMad: 0.9,
      foleyEventsCount: 7,
      zeroMusicVerified: true,
      maleVoiceOnlyVerified: true,
      has3DHumanActor: false,
      salafiReport: { certifiedHalal: true, finalHaramCount: 0 },
      topTitleY: 280,
      captionBottomY: 1440,
      rightMostInteractiveX: 930,
    });
    assert.equal(proDawah.halalGatePassed, true);
    assert.equal(proDawah.readyToPublish, true);
    assert.equal(proDawah.grade, "PRO_VIRAL");
    assert.ok(proDawah.totalScore >= 90, `Expected >=90 PRO Da'wah score, got ${proDawah.totalScore}`);

    const proShop = evaluateViralHalalScorecard({
      mode: "commercial_ad",
      durationSec: 30,
      width: 1080,
      height: 1920,
      scriptTextBg:
        "Защо ароматът на спиртния спрей изчезва за двадесет минути? Опитай концентрирания рол-он без алкохол за девет евро вместо десет евро, плюс две евро отстъпка за всеки следващ продукт в nurpazar.com! Поръчай от линка в профила с Еконт и Спиди с преглед.",
      pinnedCommentBg:
        "Цени в nurpazar.com: Муск парфюми 9.00 € (от 10.00 €) | Килим 14.00 € (от 15.00 €) | −2 € за всеки следващ продукт! Еконт и Спиди с преглед.",
      beats: [
        { startSec: 0, endSec: 2.6 },
        { startSec: 2.6, endSec: 5.8 },
        { startSec: 5.8, endSec: 9.2 },
        { startSec: 9.2, endSec: 12.8 },
        { startSec: 12.8, endSec: 16.5 },
      ],
      firstWordStartSec: 0.04,
      hookEarlyMad: 1.1,
      foleyEventsCount: 9,
      zeroMusicVerified: true,
      maleVoiceOnlyVerified: true,
      has3DHumanActor: false,
      salafiReport: { certifiedHalal: true, finalHaramCount: 0 },
      pricing: NUR_PAZAR_STATIC_PRICING,
      requiredPriceTypes: ["perfume"],
      topTitleY: 270,
      captionBottomY: 1460,
      rightMostInteractiveX: 940,
    });
    assert.equal(proShop.halalGatePassed, true, proShop.blockersBg.join("; "));
    assert.equal(proShop.readyToPublish, true);
    assert.equal(proShop.grade, "PRO_VIRAL");

    // Fail-closed test 1: Music enabled -> BLOCKED_HARAM
    const blockedMusic = evaluateViralHalalScorecard({
      ...({
        mode: "dawah",
        durationSec: 42,
        scriptTextBg: "Защо сърцето губи покой?",
        beats: [
          { startSec: 0, endSec: 3 },
          { startSec: 3, endSec: 6 },
          { startSec: 6, endSec: 9 },
          { startSec: 9, endSec: 12 },
        ],
        zeroMusicVerified: false,
        maleVoiceOnlyVerified: true,
      }),
    });
    assert.equal(blockedMusic.halalGatePassed, false);
    assert.equal(blockedMusic.readyToPublish, false);
    assert.equal(blockedMusic.grade, "BLOCKED_HARAM");
    assert.equal(blockedMusic.totalScore, 0);

    // Fail-closed test 2: Religion mixed into Nur Pazar commercial ad -> BLOCKED_HARAM
    const blockedReligionInShop = evaluateViralHalalScorecard({
      mode: "commercial_ad",
      durationSec: 28,
      scriptTextBg: "Валлахи, купи този парфюм за 9 € и ще получиш садака джария от Корана!",
      beats: [
        { startSec: 0, endSec: 3 },
        { startSec: 3, endSec: 6 },
        { startSec: 6, endSec: 9 },
        { startSec: 9, endSec: 12 },
      ],
      zeroMusicVerified: true,
      maleVoiceOnlyVerified: true,
      pricing: NUR_PAZAR_STATIC_PRICING,
    });
    assert.equal(blockedReligionInShop.halalGatePassed, false);
    assert.equal(blockedReligionInShop.grade, "BLOCKED_HARAM");

    // Fail-closed test 3: Wrong price (15 € for musk) -> BLOCKED_HARAM
    const blockedWrongPrice = evaluateViralHalalScorecard({
      mode: "commercial_ad",
      durationSec: 28,
      scriptTextBg: "Купи този рол-он муск само за 19 € днес!",
      beats: [
        { startSec: 0, endSec: 3 },
        { startSec: 3, endSec: 6 },
        { startSec: 6, endSec: 9 },
        { startSec: 9, endSec: 12 },
      ],
      zeroMusicVerified: true,
      maleVoiceOnlyVerified: true,
      pricing: NUR_PAZAR_STATIC_PRICING,
      requiredPriceTypes: ["perfume"],
    });
    assert.equal(blockedWrongPrice.halalGatePassed, false);
    assert.equal(blockedWrongPrice.grade, "BLOCKED_HARAM");

    console.log(
      `✅ 4/5 Pre-Publish Viral & Halal Scorecard verified (Da'wah=${proDawah.totalScore}/100, Shop=${proShop.totalScore}/100, 3 fail-closed blocks passed).`,
    );
  }

  // 5. Exact Bulgarian Time Publish Gate (Pre-Render -> Exact On-The-Dot TikTok Upload)
  {
    // 2026-12-16 08:52:00 UTC == 10:52:00 Europe/Sofia (EET, UTC+2) -> target 11:00 with 25s lead = 10:59:35 -> wait 455s
    const earlyWait = computeExactPublishWaitSeconds({
      targetHmBg: "11:00",
      now: new Date("2026-12-16T08:52:00Z"),
      uploadLeadSec: 25,
    });
    assert.equal(earlyWait.validTarget, true);
    assert.equal(earlyWait.shouldWait, true);
    assert.equal(earlyWait.waitSec, 455);
    assert.equal(earlyWait.uploadStartHmBg, "10:59:35");

    // Already past 10:59:40 -> upload immediately (0 wait)
    const pastTarget = computeExactPublishWaitSeconds({
      targetHmBg: "11:00",
      now: new Date("2026-12-16T08:59:45Z"),
      uploadLeadSec: 25,
    });
    assert.equal(pastTarget.shouldWait, false);
    assert.equal(pastTarget.waitSec, 0);

    // Far away manual run (07:00 Sofia for 16:00 target) -> safety cap prevents hanging!
    const farManual = computeExactPublishWaitSeconds({
      targetHmBg: "16:00",
      now: new Date("2026-12-16T05:00:00Z"),
      uploadLeadSec: 25,
    });
    assert.equal(farManual.shouldWait, false);
    assert.equal(farManual.waitSec, 0);

    console.log("✅ 5/5 Exact Bulgarian Time Publish Gate verified (10:52:00 -> 10:59:35 hold = 455s for 11:00:00 publish).");
  }
}

run().catch((err) => {
  console.error("❌ verify-viral-halal-pro-plan.test.ts failed:", err);
  process.exit(1);
});
