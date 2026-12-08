import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { auditAndSanitizePinnedComment } from "../carbon-orchestrator";
import { formatViralSocialCaption } from "../caption.functions";
import {
  extractCanonicalScriptureCitation,
  generatePinnedFirstComment,
  lookupVerbatimScriptureTextBg,
} from "../viral-strategy";
import {
  MOTION_PALETTES,
  planSalafiMotionStoryboard,
  type MotionStoryboardPlan,
} from "../motion-graphics-director";
import { renderMeshyBlender3DStoryBundle } from "../blender-3d-bridge";
import { renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";

async function measureImageMeanLuminance(imgPath: string): Promise<number> {
  const { createCanvas, loadImage } = await import("@napi-rs/canvas");
  const img = await loadImage(fs.readFileSync(imgPath));
  const c = createCanvas(img.width, img.height);
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const data = c.data();
  let sum = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 16) {
    const luma = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    sum += luma;
    count++;
  }
  return count > 0 ? sum / count : 0;
}

async function countMagentaTrapPixels(pngBuf: Buffer): Promise<number> {
  const { createCanvas, loadImage } = await import("@napi-rs/canvas");
  const img = await loadImage(pngBuf);
  const c = createCanvas(img.width, img.height);
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const data = c.data();
  let hits = 0;
  for (let y = 740; y < 880; y += 2) {
    for (let x = 90; x < 990; x += 2) {
      const idx = (y * img.width + x) * 4;
      if (data[idx] > 215 && data[idx + 1] < 45 && data[idx + 2] > 215) {
        hits++;
      }
    }
  }
  return hits;
}

async function verifyPartAHadithSynchronization() {
  console.log("=== Part A: Hadith Number & Verbatim Text Synchronization ===");

  const cases = [
    {
      title: "[Сахих Муслим #2735] ГРЕШКАТА, КОЯТО СПИРА ОТГОВОРА НА ДУАТА",
      dalilReference: "Сахих Муслим #2735",
      expectedCitationSubstring: "Муслим #2735",
      unexpectedSubstring: "Бухари #6340",
      expectedQuoteSnippet: "Молих се и молих се",
    },
    {
      title: "[Сахих ал-Бухари #6340] Защо Аллах иска постоянство",
      dalilReference: "Сахих ал-Бухари #6340",
      expectedCitationSubstring: "Бухари #6340",
      expectedQuoteSnippet: "отговаря се",
    },
    {
      title: "[Сахих ал-Бухари #528] Петте молитви измиват греховете",
      dalilReference: "Сахих ал-Бухари #528",
      expectedCitationSubstring: "Бухари #528",
      expectedQuoteSnippet: "река",
    },
    {
      title: "[Сахих ал-Бухари #935] Часът на отговора в петък",
      dalilReference: "Сахих ал-Бухари #935",
      expectedCitationSubstring: "Бухари #935",
      expectedQuoteSnippet: "петъчния ден",
    },
    {
      title: "[Сахих Муслим #2548] Прошката помежду ни",
      dalilReference: "Сахих Муслим #2548",
      expectedCitationSubstring: "Муслим #2548",
      expectedQuoteSnippet: "милостив",
    },
    {
      title: "[Джами ат-Тирмизи #2396] Изпитанието и греховете",
      dalilReference: "Джами ат-Тирмизи #2396",
      expectedCitationSubstring: "Тирмизи #2396",
      expectedQuoteSnippet: "тревога",
    },
    {
      title: "[40 хадиса на ан-Науауи #19] Пази повелите на Аллах",
      dalilReference: "40 хадиса на ан-Науауи #19",
      expectedCitationSubstring: "#19",
      expectedQuoteSnippet: "Аллах",
    },
  ];

  const bannedEmojis = /[\u26A1\u{1F525}\u{1F680}\u{1F4A1}\u{1F932}\u{1F449}\u{1F446}\u270D\u{1F44F}\u{1F91D}\u{1F64F}\u{1F3B6}\u{1F3B5}\u{1F3BC}\u{1F54B}]/u;

  for (const tc of cases) {
    const parsed = extractCanonicalScriptureCitation(tc.dalilReference);
    assert(parsed && parsed.type === "hadith", `Must extract canonical citation for ${tc.dalilReference}`);
    const verbatim = lookupVerbatimScriptureTextBg(parsed);
    assert(verbatim && verbatim.length >= 25, `Missing verbatim BG text for ${tc.dalilReference}`);

    const comment = generatePinnedFirstComment({
      title: tc.title,
      dalilReference: tc.dalilReference,
      explanation: "Обяснение за смисъла и духовната поука.",
      actionStep: "Споделете това напомняне.",
    });

    assert(
      comment.includes(tc.expectedCitationSubstring),
      `Pinned comment for "${tc.dalilReference}" MUST contain "${tc.expectedCitationSubstring}", got:\n${comment}`,
    );
    if (tc.unexpectedSubstring) {
      assert(
        !comment.includes(tc.unexpectedSubstring),
        `Pinned comment for "${tc.dalilReference}" must NEVER contain mismatched "${tc.unexpectedSubstring}", got:\n${comment}`,
      );
    }
    assert(comment.includes("„"), `Pinned comment must include verbatim quotes „...“, got:\n${comment}`);
    const snippetWords = verbatim
      .replace(/[„“"'.:,;!?—-]/g, " ")
      .trim()
      .split(/\s+/)
      .filter((w) => w.length >= 4)
      .slice(0, 4);
    assert(
      snippetWords.some((w) => comment.toLowerCase().includes(w.toLowerCase())) ||
        comment.toLowerCase().includes(tc.expectedQuoteSnippet.toLowerCase()),
      `Pinned comment must carry verbatim words from "${tc.dalilReference}" (${snippetWords.join(", ")}), got:\n${comment}`,
    );
    assert(!/пазете/iu.test(comment), `Forbidden substring 'пазете' in comment:\n${comment}`);
    assert(!bannedEmojis.test(comment), `Banned emoji in comment:\n${comment}`);
  }

  // Test self-healing when mismatched Бухари #6340 paraphrase is passed for Муслим #2735!
  const brokenScreenshotComment =
    "📌 Мъдрост от Сунната: Не бързайте да казвате „молих се и не ми бе отговорено“ (Сахих ал-Бухари #6340) — постоянството в дуата е вече отговор и близост.";
  const healed = auditAndSanitizePinnedComment(brokenScreenshotComment, {
    title: "[Сахих Муслим #2735] ГРЕШКАТА, КОЯТО СПИРА ОТГОВОРА НА ДУАТА",
    dalilReference: "Сахих Муслим #2735",
    explanation: "Постоянството в дуата носи близост до Аллах.",
    actionStep: "Продължавайте да отправяте дуа с убеденост.",
  });
  assert.strictEqual(healed.passed, true, "Healed output comment must pass final audit");
  assert(healed.fixes.length > 0, "Expected non-empty fixes array on mismatched Hadith rebuild");
  assert(
    healed.comment.includes("Муслим #2735"),
    `Healed comment MUST cite Муслим #2735, got:\n${healed.comment}`,
  );
  assert(
    !healed.comment.includes("Бухари #6340"),
    `Healed comment must NOT retain Бухари #6340, got:\n${healed.comment}`,
  );
  assert(
    healed.comment.includes("откликва"),
    `Healed comment must include verbatim Muslim #2735 wording, got:\n${healed.comment}`,
  );

  const twoLineMismatched =
    "📌 Сахих ал-Бухари #6340: Не бързайте да казвате, че не ви се отговаря, а продължете.\n\n💬 Споделете напомнянето 🤍";
  const healedTwoLine = auditAndSanitizePinnedComment(twoLineMismatched, {
    title: "[Сахих Муслим #2735] ГРЕШКАТА, КОЯТО СПИРА ОТГОВОРА НА ДУАТА",
    dalilReference: "Сахих Муслим #2735",
  });
  assert(
    healedTwoLine.fixes.some((f) => f.includes("синхронизиран точен номер")),
    `Expected Hadith sync fix on 2-line mismatched comment, got fixes=${JSON.stringify(healedTwoLine.fixes)}`,
  );
  assert(healedTwoLine.comment.includes("Муслим #2735") && !healedTwoLine.comment.includes("Бухари #6340"));
  assert(healedTwoLine.comment.includes("откликва"), "Healed 2-line comment must carry verbatim Muslim #2735 quote");

  // Caption check for Muslim #2735
  const caption = formatViralSocialCaption(
    "[Сахих Муслим #2735] ГРЕШКАТА, КОЯТО СПИРА ОТГОВОРА НА ДУАТА",
    "Постоянството в дуата носи близост до Аллах.",
  );
  assert(caption.length <= 600, `Caption must be <= 600 chars, got ${caption.length}`);
  assert(caption.includes("Сахих Муслим #2735"), `Caption must contain exact ref Сахих Муслим #2735, got:\n${caption}`);
  assert(caption.includes("„"), `Caption must include verbatim Hadith quote in quotes „...“, got:\n${caption}`);
  assert(!caption.includes("— Сахих"), `Caption must NOT contain '— Сахих':\n${caption}`);
  assert(!/пазете/iu.test(caption), `Caption must NOT contain 'пазете':\n${caption}`);

  console.log("✅ Part A passed: All 7 Hadiths + Muslim #2735 self-healing + compact verbatim caption verified!");
}

async function verifyPartBRealBlender3DAndShaykh() {
  console.log("=== Part B: Real Blender 4.2.9 LTS Cycles Render + Native 3D Shaykh + Symbolic Gate ===");

  const prevAutoDl = process.env.POLYHAVEN_AUTO_DOWNLOAD;
  const prevFrames = process.env.BLENDER_STORY_FRAMES;
  const prevSamples = process.env.BLENDER_STORY_SAMPLES;
  const prevMaxScenes = process.env.BLENDER_STORY_MAX_SCENES;

  process.env.POLYHAVEN_AUTO_DOWNLOAD = "false";
  process.env.BLENDER_STORY_FRAMES = "3";
  process.env.BLENDER_STORY_SAMPLES = "4";
  process.env.BLENDER_STORY_MAX_SCENES = "2";

  try {
    const basePlan = await planSalafiMotionStoryboard({
      segments: [
        {
          text: "Вярващият вдига ръце в искрена дуа към Аллах с търпение и надежда.",
          duration: 4.0,
        },
        {
          text: "Пратеникът на Аллах ﷺ казва, че времето е скъпоценен дар за вярващия.",
          duration: 4.0,
        },
      ],
      totalDurationSec: 8.0,
      title: "[Сахих Муслим #2735] Дуата на вярващия",
      skipAi: true,
    });

    const magentaAndPillTrapCode = `
      ctx.fillStyle = "#FF00FF";
      ctx.fillRect(100, 750, 880, 120);
      api.drawComparisonCards("БЕЗ ОТГОВОР?", "ОТЧАЯНИЕ", p, { y: 760, leftBad: true, rightGood: true });
    `;

    const plan: MotionStoryboardPlan = {
      ...basePlan,
      paletteId: "midnight_sapphire",
      palette: MOTION_PALETTES.midnight_sapphire,
      artEngine: "cinema_3d",
      totalDurationSec: 8.0,
      scenes: [
        {
          ...basePlan.scenes[0],
          index: 0,
          startSec: 0,
          endSec: 4,
          durationSec: 4,
          blenderStoryScene: "story_sanctuary_gate_opening",
          spokenText: "Вярващият вдига ръце в искрена дуа към Аллах с търпение и надежда.",
          headlineTop: "СИЛАТА НА ДУАТА",
          headlineAccent: "ТЪРПЕНИЕ И НАДЕЖДА",
          liveCode: magentaAndPillTrapCode,
          liveCodeVerified: true,
          liveFramePrompt: {
            ...(basePlan.scenes[0].liveFramePrompt || ({} as any)),
            symbolicOnly: false,
            useCharacter: true,
            blenderStoryScene: "story_sanctuary_gate_opening",
          },
        },
        {
          ...basePlan.scenes[1],
          index: 1,
          startSec: 4,
          endSec: 8,
          durationSec: 4,
          blenderStoryScene: "story_hourglass_asr_time",
          spokenText: "Пратеникът на Аллах ﷺ казва, че времето е скъпоценен дар за вярващия.",
          headlineTop: "ЦЕННОСТТА НА ВРЕМЕТО",
          headlineAccent: "САХИХ МУСЛИМ #2735",
          liveCode: undefined,
          liveCodeVerified: false,
          liveFramePrompt: {
            ...(basePlan.scenes[1].liveFramePrompt || ({} as any)),
            symbolicOnly: true,
            useCharacter: false,
            blenderStoryScene: "story_hourglass_asr_time",
          },
        },
      ],
    };

    const bundle = await renderMeshyBlender3DStoryBundle({
      plan,
      titleText: "[Сахих Муслим #2735] Дуата на вярващия",
      characterMode: "shaykh_3d_halal",
    });

    assert(bundle && bundle.animatedStoryScenes, "renderMeshyBlender3DStoryBundle must return animatedStoryScenes");
    try {
      const sc0 = bundle.animatedStoryScenes[0];
      const sc1 = bundle.animatedStoryScenes[1];
      assert(sc0 && sc1, "Both Scene 0 and Scene 1 must be present in animatedStoryScenes");
      assert.strictEqual(sc0.native3DCharacter, true, "Scene 0 must report native3DCharacter=true");
      assert.strictEqual(sc1.native3DCharacter, true, "Scene 1 must report native3DCharacter=true");
      assert.strictEqual(sc0.embedded3DActor, false, "Scene 0 must NOT embed 2D actor cutout cards in shaykh_3d_halal mode");
      assert.strictEqual(sc1.embedded3DActor, false, "Scene 1 must NOT embed 2D actor cutout cards in shaykh_3d_halal mode");
      assert(sc0.frameFiles.length >= 48, `Scene 0 must have >=48 optical-flow frames, got ${sc0.frameFiles.length}`);
      assert(sc1.frameFiles.length >= 48, `Scene 1 must have >=48 optical-flow frames, got ${sc1.frameFiles.length}`);

      const luma0 = await measureImageMeanLuminance(sc0.frameFiles[Math.floor(sc0.frameFiles.length / 2)]);
      const luma1 = await measureImageMeanLuminance(sc1.frameFiles[Math.floor(sc1.frameFiles.length / 2)]);
      console.log(`ℹ Raw Blender Cycles 3D mean pixel luminance: Scene0=${luma0.toFixed(1)}, Scene1=${luma1.toFixed(1)}`);
      assert(luma0 >= 22, `Scene 0 Cycles frame too dark/crushed! meanLuma=${luma0.toFixed(1)} < 22`);
      assert(luma1 >= 22, `Scene 1 Cycles frame too dark/crushed! meanLuma=${luma1.toFixed(1)} < 22`);

      const png0 = await renderMotionFrameToPngBuffer(plan, 1.8, {
        blenderBundle: bundle,
        characterMode: "shaykh_3d_halal",
        titleText: "ДУАТА И ТЪРПЕНИЕТО",
      });
      const png1 = await renderMotionFrameToPngBuffer(plan, 5.8, {
        blenderBundle: bundle,
        characterMode: "shaykh_3d_halal",
        titleText: "ДУАТА И ТЪРПЕНИЕТО",
      });

      const trapHits = await countMagentaTrapPixels(png0);
      assert.strictEqual(
        trapHits,
        0,
        `True 3D compositor must SKIP flat 2D liveCode/pill overlays over Cycles 3D scenes! Found ${trapHits} magenta pixels`,
      );

      fs.writeFileSync(path.join("/tmp", "verify_true_3d_scene0.png"), png0);
      fs.writeFileSync(path.join("/tmp", "verify_true_3d_scene1.png"), png1);
      console.log(
        `✅ Part B passed: Saved /tmp/verify_true_3d_scene0.png & /tmp/verify_true_3d_scene1.png (meanLuma=${luma0.toFixed(1)}/${luma1.toFixed(1)}, magentaTrapPixels=${trapHits})!`,
      );
    } finally {
      await bundle.cleanup();
    }
  } finally {
    if (prevAutoDl === undefined) delete process.env.POLYHAVEN_AUTO_DOWNLOAD;
    else process.env.POLYHAVEN_AUTO_DOWNLOAD = prevAutoDl;
    if (prevFrames === undefined) delete process.env.BLENDER_STORY_FRAMES;
    else process.env.BLENDER_STORY_FRAMES = prevFrames;
    if (prevSamples === undefined) delete process.env.BLENDER_STORY_SAMPLES;
    else process.env.BLENDER_STORY_SAMPLES = prevSamples;
    if (prevMaxScenes === undefined) delete process.env.BLENDER_STORY_MAX_SCENES;
    else process.env.BLENDER_STORY_MAX_SCENES = prevMaxScenes;
  }
}

async function main() {
  await verifyPartAHadithSynchronization();
  await verifyPartBRealBlender3DAndShaykh();
  console.log("\n🎉 ALL HADITH COMMENT SYNC & TRUE 3D VERIFICATION TESTS PASSED!");
}

main().catch((err) => {
  console.error("❌ VERIFICATION FAILED:", err);
  process.exit(1);
});
