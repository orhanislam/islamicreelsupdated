import assert from "node:assert/strict";
import {
  extractModelVersionScore,
  rankDiscoveredModels,
  resolveLatestGeminiModels,
} from "../model-resolver";
import {
  auditAndSanitizePinnedComment,
  orchestrateProposalAndCommentWithCarbon,
} from "../carbon-orchestrator";
import { generatePinnedFirstComment } from "../viral-strategy";
import { formatViralSocialCaption } from "../caption.functions";
import { POST_RENDER_VISION_QA_SYSTEM_RULES } from "../post-render-qa";
import { detectAndHealSalafiTheologicalDeviations } from "../theological-sanitizer";
import { DEFAULT_AUTOPILOT_CONFIG } from "../autopilot.functions";

async function main() {
  console.log("1) Verifying Gemini 4 Carbon Orchestrator + Hydrogen + Nano Banana 2.1 model routing...");
  const realCatalog = [
    "models/gemini-2.5-flash",
    "models/gemini-3.1-flash-image-preview",
    "models/gemini-nano-banana-2.1",
    "models/gemini-3.8-flash",
    "models/gemini-3.8-flash-tts",
    "models/gemini-4-argon",
    "models/gemini-4-hydrogen",
    "models/gemini-4-neon",
    "models/gemini-4-carbon",
  ];

  assert.ok(
    extractModelVersionScore("gemini-4-carbon") > extractModelVersionScore("gemini-4-neon") &&
      extractModelVersionScore("gemini-4-neon") > extractModelVersionScore("gemini-4-hydrogen"),
  );
  assert.ok(
    extractModelVersionScore("gemini-nano-banana-2.1") >
      extractModelVersionScore("gemini-3.1-flash-image-preview"),
  );

  const orchModels = rankDiscoveredModels(realCatalog, "chat", "CARBON_ORCHESTRATOR", "orchestrator");
  assert.equal(orchModels[0], "gemini-4-carbon", "Orchestrator boss role must select gemini-4-carbon #1");

  const workerModels = rankDiscoveredModels(realCatalog, "chat", "CARBON_ORCHESTRATOR", "executor");
  assert.equal(workerModels[0], "gemini-4-hydrogen", "Executor worker role must select fast gemini-4-hydrogen #1");
  assert.ok(!workerModels.includes("gemini-4-carbon"), "Executor role must NOT drain Carbon quota");

  const imgModels = rankDiscoveredModels(realCatalog, "image", "CARBON_ORCHESTRATOR", "executor");
  assert.equal(imgModels[0], "gemini-nano-banana-2.1", "Image surface must rank gemini-nano-banana-2.1 #1");

  const ttsModels = rankDiscoveredModels(realCatalog, "tts", "CARBON_ORCHESTRATOR", "executor");
  assert.equal(ttsModels[0], "gemini-3.8-flash-tts", "TTS surface must rank gemini-3.8-flash-tts #1");

  assert.equal(DEFAULT_AUTOPILOT_CONFIG.aiQualityTier, "CARBON_ORCHESTRATOR");

  console.log("2) Verifying Pinned First Comment 5-layer audit & self-healing...");
  const dirtyComment =
    "📌 Запази това видео! Единичкият Аллах знае Коран 1:99 и Коран 13:28.\n\n💬 Напиши Амин и сподели! ⚡🔥🤲 #дуа #ислям ---";
  const healed = auditAndSanitizePinnedComment(dirtyComment, {
    title: "[Коран 13:28] Покоят на сърцата",
  });
  assert.equal(healed.passed, true, `Healed comment failed check: ${healed.comment}`);
  assert.ok(!healed.comment.includes("пазете"), "Must avoid 'пазете' substring");
  assert.ok(!healed.comment.includes("Запази"), "Must convert casual 'Запази' -> polite 'Съхранете'");
  assert.ok(!healed.comment.includes("Напиши "), "Must convert casual 'Напиши' -> polite 'Напишете'");
  assert.ok(!healed.comment.includes("1:99"), "Must strip impossible Quran citation 1:99");
  assert.ok(healed.comment.includes("13:28"), "Must preserve valid Quran citation 13:28");
  assert.ok(!/(?:⚡|🔥|🤲|#дуа|---)/.test(healed.comment), "Must remove banned emojis, hashtags, stripes");
  assert.ok(healed.comment.includes("📌") && healed.comment.includes("💬"));

  console.log("3) Verifying 24+ Salafi thematic pinned comments diversity & polite literary Bulgarian...");
  const topics = [
    "[Коран 13:28] Покоят на сърцата при споменаване на Аллах",
    "[Сахих ал-Бухари #6307] Силата на истигфара и покаянието",
    "[Коран 65:2-3] Обещаният ризк и изход в теснота",
    "[Сахих Муслим #2735] Защо отговорът на дуата никога не закъснява",
    "[Коран 39:38] Чист Таухид срещу суеверията и уроките",
    "[Сахих ал-Бухари #6018] Доброто слово или мълчанието",
    "[Коран 17:23] Почитанието към родителите като врата към Рая",
    "[Сахих Муслим #482] Близостта до Аллах в земния поклон суджуд",
    "[Коран 39:10] Безграничната награда за търпението сабр",
    "[Сахих Муслим #91] Опасността на гордостта и величието на смирението",
  ];
  const generatedSet = new Set<string>();
  const bannedEmojiRe = /(?:⚡|🔥|🚀|💡|🤲|👉|👆|✍️|👏|🤝|🙏|🎶|🎵|🎼|🕋)/u;
  for (const t of topics) {
    const c = generatePinnedFirstComment({ title: t });
    assert.ok(c.includes("📌") && c.includes("💬"), `Missing 2-part comment structure for ${t}`);
    assert.ok(!/пазете/i.test(c), `Found forbidden 'пазете' in comment for ${t}`);
    assert.ok(!bannedEmojiRe.test(c), `Found banned emoji in comment for ${t}`);
    const dev = detectAndHealSalafiTheologicalDeviations(c);
    assert.equal(dev.healed, false, `Salafi deviation in generated comment for ${t}: ${dev.fixes.join("; ")}`);
    generatedSet.add(c);
  }
  assert.equal(generatedSet.size, topics.length, "All 10 diverse topics must generate distinct pinned comments!");

  console.log("4) Verifying unified polite 'Вие' CTA in formatViralSocialCaption...");
  const cap = formatViralSocialCaption("[Коран 13:28] Покоят на сърцата");
  assert.ok(cap.includes("Съхранете") && cap.includes("Последвайте") && cap.includes("Напишете"));
  assert.ok(!/пазете/i.test(cap));

  console.log("5) Verifying orchestrateProposalAndCommentWithCarbon deterministic test fallback...");
  const prevNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "test";
  try {
    const orch = await orchestrateProposalAndCommentWithCarbon({
      title: "[Сахих ал-Бухари #1] Намеренията определят стойността на делата",
      fullDalilText: "Делата се оценяват единствено според намеренията и всеки получава според намерението си.",
      scriptWorkflow: {
        hookQuestion: "Знаете ли защо две еднакви добри дела имат напълно различна награда?",
        hookContext: "Външният вид често заблуждава хората, но Аллах гледа чистотата на сърцето.",
        dalilIntro: "Пратеникът на Аллах ﷺ ни учи:",
        dalilText: "Делата се оценяват единствено според намеренията.",
        explanation: "Обяснение: Искреността заради Единствения Творец превръща и най-малкото дело в светлина.",
        actionStep: "Обновете намерението си преди всяко действие и споделете това напомняне.",
      },
    });
    assert.ok(orch.pinnedComment && orch.pinnedComment.includes("📌") && orch.pinnedComment.includes("💬"));
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
  }

  console.log("6) Verifying Post-Render Vision QA prompt explicitly allows Pure 2D faceless Salafi silhouettes...");
  assert.ok(
    POST_RENDER_VISION_QA_SYSTEM_RULES.includes("безлики 2D силуети") &&
      POST_RENDER_VISION_QA_SYSTEM_RULES.includes("0 очи, 0 вежди, 0 нос, 0 уста"),
  );
  assert.ok(POST_RENDER_VISION_QA_SYSTEM_RULES.includes("passed: false"));

  // Check exported Carbon resolver default in test env
  process.env.NODE_ENV = "test";
  const resolvedOrch = await resolveLatestGeminiModels("test-key-12345678", {
    surface: "chat",
    requestedModel: "gemini-4-carbon",
    tier: "CARBON_ORCHESTRATOR",
    role: "orchestrator",
  });
  assert.equal(resolvedOrch[0], "gemini-4-carbon");

  console.log("\n✅ ALL CARBON ORCHESTRATOR, SALAFI COMMENT & VISION QA 2.0 CHECKS PASSED!");
}

main().catch((err) => {
  console.error("❌ Failed:", err);
  process.exit(1);
});
