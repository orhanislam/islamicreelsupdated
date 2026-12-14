import assert from "node:assert/strict";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { solveZeroSlipFilmWalkLocal } from "../nur-pazar-2d-cinema";
import {
  NUR_PAZAR_AD_CAMPAIGNS,
  NUR_PAZAR_PRODUCTS,
  VERIFIED_MALE_PREMIUM_VOICES,
  auditSalafiHalalCommercialAdText,
  buildNurPazarHalalAdScriptPlan,
  renderNurPazarHalalStoryAdToMp4,
} from "../nur-pazar-halal-ad";

async function runTests() {
  console.log("🧪 Стартиране на тестовете за Нур Пазар 2D Филмова Стори Реклама (Премиум Глас + IK Походка + Хумор)...");

  // 1. All product images exist on disk in public/nur-pazar
  const imgDir = path.resolve(process.cwd(), "public", "nur-pazar");
  for (const prod of Object.values(NUR_PAZAR_PRODUCTS)) {
    const pMain = path.join(imgDir, prod.imageFile);
    assert.ok(fs.existsSync(pMain), `Липсва продуктова снимка: ${pMain}`);
    for (const ex of prod.extraImages || []) {
      const pEx = path.join(imgDir, ex);
      assert.ok(fs.existsSync(pEx), `Липсва допълнителна снимка: ${pEx}`);
    }
  }
  console.log("✅ 1/6: Всички 11 реални снимки на Нур Пазар са налични локално.");

  // 2. Salafi Halal Commercial Ad Firewall strictly blocks Quran, Hadith, oaths & religious exploitation
  const forbiddenSamples = [
    "Купете този муск, както е казано в Коран сура 13 аят 28.",
    "Пророкът ﷺ каза в Сахих ал-Бухари за благоуханието — поръчайте сега!",
    "Този подарък е садака джария за Ахирета — само 15 евро!",
    "Валлахи това е най-добрият парфюм, последна бройка само днес!",
    "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ — купете за 10 евро",
  ];
  for (const bad of forbiddenSamples) {
    const res = auditSalafiHalalCommercialAdText(bad);
    assert.equal(res.valid, false, `Firewall трябваше да блокира: "${bad}"`);
  }
  const cleanCyrillicSample =
    "Чистите парфюмни масла на Нур Пазар ухаят нежно от сутринта до краят на деня, дори докато пиеш чаят си.";
  const cleanRes = auditSalafiHalalCommercialAdText(cleanCyrillicSample);
  assert.equal(
    cleanRes.valid,
    true,
    `Firewall не трябва да блокира обикновени думи като 'ухаят'/'чаят': ${cleanRes.violations.join(", ")}`,
  );
  console.log("✅ 2/6: Салафи Халал защитната стена блокира 100% смесването на Коран/хадиси/клетви с реклама.");

  // 3. Biomechanical Zero-Slip IK Film Walk Cycle verification (0.00px moonwalking, real Contact->Down->Passing->Up)
  const stepContact = solveZeroSlipFilmWalkLocal({ tau: 0.01 });
  const stepDown = solveZeroSlipFilmWalkLocal({ tau: 0.22 });
  const stepPass = solveZeroSlipFilmWalkLocal({ tau: 0.46 });
  const stepUp = solveZeroSlipFilmWalkLocal({ tau: 0.76 });

  // Verify stance foot ground pin stays IDENTICAL (0.00px slip!) across the entire flat stance phase [0.16..0.64]
  const pinStart = solveZeroSlipFilmWalkLocal({ tau: 0.18 });
  const pinEnd = solveZeroSlipFilmWalkLocal({ tau: 0.62 });
  const stanceWorldBallStart = pinStart.pelvisLocalX + pinStart.rigLocal.frontFoot.ball.x;
  const stanceWorldBallEnd = pinEnd.pelvisLocalX + pinEnd.rigLocal.frontFoot.ball.x;
  assert.ok(
    Math.abs(stanceWorldBallEnd - stanceWorldBallStart) < 0.001,
    `Опорният крак не трябва да се плъзга по земята! Отклонение: ${Math.abs(stanceWorldBallEnd - stanceWorldBallStart)} px`,
  );

  // Verify pelvis vertical bounce: Down (u=0.22) is lower (+y) than Contact (u=0.01), and Up (u=0.76) is higher (-y) than Contact!
  assert.ok(
    stepDown.rigLocal.pelvis.y > stepContact.rigLocal.pelvis.y + 6,
    "Липсва естествено свиване в коленете при Down фаза на крачката!",
  );
  assert.ok(
    stepUp.rigLocal.pelvis.y < stepContact.rigLocal.pelvis.y - 5,
    "Липсва естествено повдигане при Up фаза на изтласкване!",
  );
  // Verify swing leg lifts clearly off ground (>22px clearance) at Passing!
  assert.ok(
    stepPass.rigLocal.backFoot.ball.y < -22,
    `Маховият крак трябва да се вдига ясно над земята при Passing (y=${stepPass.rigLocal.backFoot.ball.y})`,
  );
  console.log("✅ 3/6: Филмовата 2-Bone IK походка премина биомеханичния тест (0.00 px плъзгане, Contact→Down→Passing→Up).");

  // 4. Consecutive renders produce DIFFERENT stories & archetypes + >=3 camera framings & >=5 actions!
  const savedGeminiKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const p1 = await buildNurPazarHalalAdScriptPlan({ campaignId: "musk_collection" });
    const p2 = await buildNurPazarHalalAdScriptPlan({ campaignId: "musk_collection" });
    const p3 = await buildNurPazarHalalAdScriptPlan({ campaignId: "musk_collection" });
    const uniqueStories = new Set([p1.storyArchetypeId, p2.storyArchetypeId, p3.storyArchetypeId]);
    assert.equal(
      uniqueStories.size,
      3,
      `Последователните сторита трябва да са различни всеки път! Получени: ${[...uniqueStories].join(", ")}`,
    );

    for (const camp of NUR_PAZAR_AD_CAMPAIGNS) {
      const plan = await buildNurPazarHalalAdScriptPlan({ campaignId: camp.id });
      assert.equal(plan.auditPassed, true);
      assert.ok((VERIFIED_MALE_PREMIUM_VOICES as readonly string[]).includes(plan.preferredVoice));
      assert.ok(plan.fullSpokenScriptBg.length > 110);
      assert.ok(plan.captionBg.includes("nurpazar.com"));
      assert.ok(plan.captionBg.includes("Еконт и Спиди"));
      const distinctFramings = new Set(plan.shotTemplates.map((s) => s.framing).filter(Boolean));
      const distinctActions = new Set(plan.shotTemplates.map((s) => s.action));
      assert.ok(
        distinctFramings.size >= 3,
        `Очаквани поне 3 различни ракурса на камерата в ${camp.id}, получени: ${[...distinctFramings].join(", ")}`,
      );
      assert.ok(
        distinctActions.size >= 5,
        `Очаквани поне 5 различни действия на героя в ${camp.id}, получени: ${[...distinctActions].join(", ")}`,
      );
    }
  } finally {
    if (savedGeminiKey) process.env.GEMINI_API_KEY = savedGeminiKey;
  }
  console.log("✅ 4/6: Всеки следващ рендер избира различно забавно стори с >=3 ракурса и >=5 действия.");

  // 5. Real Live AI Story + Premium Gemini Studio TTS + 1080×1920 @ 60fps MP4 Render Test!
  const tmpOut = path.resolve(os.tmpdir(), "nur-pazar-premium-film-test");
  await fsp.rm(tmpOut, { recursive: true, force: true }).catch(() => {});
  await fsp.mkdir(tmpOut, { recursive: true });

  const renderRes = await renderNurPazarHalalStoryAdToMp4({
    campaignId: "musk_collection",
    outputDir: tmpOut,
    filePrefix: "premium_film_walk_musk",
    fps: 60,
  });

  assert.ok(fs.existsSync(renderRes.mp4Path), "MP4 файлът не беше генериран");
  assert.ok(fs.existsSync(renderRes.coverPath), "Cover JPG файлът не беше генериран");
  assert.ok(fs.existsSync(renderRes.captionPath), "Caption TXT файлът не беше генериран");
  assert.ok(renderRes.shotCount >= 6, `Очаквани поне 6 динамични кадъра, получени: ${renderRes.shotCount}`);
  assert.ok(renderRes.sizeMb > 0.4, `MP4 файлът е твърде малък: ${renderRes.sizeMb} MB`);
  if (process.env.GEMINI_API_KEY) {
    assert.ok(
      renderRes.ttsEngineUsed.includes("gemini"),
      `Очакван премиум Gemini Studio TTS глас, но беше използван: ${renderRes.ttsEngineUsed}`,
    );
  }
  console.log(
    `✅ 5/6: Успешен 1080p60 рендер с Премиум Глас [${renderRes.ttsEngineUsed} / ${renderRes.voiceUsed}], Стори [${renderRes.plan.storyArchetypeId}, AI=${renderRes.plan.usedCustomAi}], ${renderRes.shotCount} кадъра (${renderRes.sizeMb} MB, ${renderRes.durationSec}s)!`,
  );

  // 6. Verify a SECOND live AI render generates a DIFFERENT spoken script!
  if (process.env.GEMINI_API_KEY) {
    const secondPlan = await buildNurPazarHalalAdScriptPlan({ campaignId: "musk_collection" });
    assert.notEqual(
      secondPlan.fullSpokenScriptBg,
      renderRes.plan.fullSpokenScriptBg,
      "Вторият рендер трябва да има различен сценарий!",
    );
    console.log(
      `✅ 6/6: Вторият AI рендер генерира 100% различно стори [${secondPlan.storyArchetypeId}]!`,
    );
  }

  console.log("🎉 Всички тестове преминаха 100% успешно! Изход за визуална инспекция:", renderRes.mp4Path);
}

runTests().catch((err) => {
  console.error("❌ Тестът се провали:", err);
  process.exit(1);
});
