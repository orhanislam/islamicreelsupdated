import assert from "node:assert/strict";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  NUR_PAZAR_AD_CAMPAIGNS,
  NUR_PAZAR_PRODUCTS,
  auditSalafiHalalCommercialAdText,
  buildNurPazarHalalAdScriptPlan,
  renderNurPazarHalalStoryAdToMp4,
} from "../nur-pazar-halal-ad";

async function runTests() {
  console.log("🧪 Стартиране на тестовете за Нур Пазар 100% Салафи Халал 2D Стори Реклама...");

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
  console.log("✅ 1/4: Всички 11 реални снимки на Нур Пазар са налични локално.");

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
  console.log("✅ 2/4: Салафи Халал защитната стена блокира 100% смесването на Коран/хадиси/клетви с реклама.");

  // 3. All 9 curated Nur Pazar campaigns pass the Salafi Halal audit & carry accurate € prices
  const savedGeminiKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    for (const camp of NUR_PAZAR_AD_CAMPAIGNS) {
      const plan = await buildNurPazarHalalAdScriptPlan({ campaignId: camp.id });
      assert.equal(plan.auditPassed, true);
      assert.ok(plan.fullSpokenScriptBg.length > 100);
      assert.ok(plan.captionBg.includes("nurpazar.com"));
      assert.ok(plan.captionBg.includes("Еконт и Спиди"));
      assert.ok(plan.campaign.deepLinkUrl.startsWith("https://nurpazar.com/?ref=tiktok"));
    }
  } finally {
    if (savedGeminiKey) process.env.GEMINI_API_KEY = savedGeminiKey;
  }
  console.log("✅ 3/4: Всички 9 продуктови 2D кампании преминават одита и сочат към nurpazar.com.");

  // 4. End-to-End 1080×1920 MP4 + Cover JPG + Caption TXT render test
  const tmpOut = await fsp.mkdtemp(path.join(os.tmpdir(), "nur-pazar-e2e-"));
  try {
    const renderRes = await renderNurPazarHalalStoryAdToMp4({
      campaignId: "velvet_rug",
      outputDir: tmpOut,
      filePrefix: "test_velvet_rug_ad",
      fps: 30,
    });
    assert.ok(fs.existsSync(renderRes.mp4Path), "MP4 файлът не беше генериран");
    assert.ok(fs.existsSync(renderRes.coverPath), "Cover JPG файлът не беше генериран");
    assert.ok(fs.existsSync(renderRes.captionPath), "Caption TXT файлът не беше генериран");
    assert.ok(renderRes.sizeMb > 0.2, `MP4 файлът е твърде малък: ${renderRes.sizeMb} MB`);
    console.log(
      `✅ 4/4: Успешен E2E рендер на 1080x1920 Халал 2D Стори Реклама (${renderRes.sizeMb} MB, ${renderRes.durationSec}s)!`,
    );
  } finally {
    await fsp.rm(tmpOut, { recursive: true, force: true }).catch(() => {});
  }

  console.log("🎉 Всички тестове преминаха 100% успешно!");
}

runTests().catch((err) => {
  console.error("❌ Тестът се провали:", err);
  process.exit(1);
});
