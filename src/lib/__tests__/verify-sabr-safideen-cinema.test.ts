import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import { planSalafiMotionStoryboard } from "../motion-graphics-director";
import { renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";
import {
  extractDeedBrickLabelsBg,
  extractSpokenNumberCount,
  matchTikTokSceneForText,
} from "../tiktok-islamic-cinema-director";

async function main() {
  console.log("=== VERIFYING NOOR CINEMA 8.0 (SABR STORIES × SAFIDEEN $0 ENGINE) ===");

  // 1. Verify 1:1 Semantic Matching across all new SafiDeen & Sabr Stories worlds
  assert.strictEqual(
    matchTikTokSceneForText("7 неща, които изтриват греховете ти и пречистват сърцето.").sceneId,
    "safi_spiral_erase_sins",
  );
  assert.strictEqual(
    matchTikTokSceneForText("Да се кълнеш или да говориш зад гърба е тежък грях на езика.").sceneId,
    "safi_cracking_speech_bubble",
  );
  assert.strictEqual(
    matchTikTokSceneForText("7 дела, които продължават да ти носят награда в гроба след смъртта.").sceneId,
    "safi_seven_orbs_grave_light",
  );
  assert.strictEqual(
    matchTikTokSceneForText("5 начина да прекъснеш цикъла на греха и лошия навик.").sceneId,
    "safi_breaking_gold_chain_ring",
  );
  assert.strictEqual(
    matchTikTokSceneForText("Внимавай с 5 стъпки към зина и капаните на шейтан.").sceneId,
    "safi_warning_steps_beam",
  );
  assert.strictEqual(
    matchTikTokSceneForText("През нощта той коленичи на килимчето и вдига ръце за тахаджуд дуа.").sceneId,
    "sabr_moonlight_prayer_dua",
  );
  assert.strictEqual(
    matchTikTokSceneForText("Двама братя в джамията се приближават и си подават ръка за салям.").sceneId,
    "sabr_masjid_brothers_salam",
  );
  assert.strictEqual(
    matchTikTokSceneForText("Той се молеше и постеше и трупаше добри дела.").sceneId,
    "sabr_golden_deeds_spotlight",
  );
  assert.strictEqual(
    matchTikTokSceneForText("Когато тръгваш на път с колата в дъжда, кажи пътната дуа.").sceneId,
    "sabr_rainy_road_safar_car",
  );
  assert.strictEqual(
    matchTikTokSceneForText("Майката е като свещ, която изгаря, за да светиш ти.").sceneId,
    "sabr_melting_candle_sacrifice",
  );

  // 2. Verify Dynamic Number Extraction (3..7) & Deed Label Sanitization
  assert.strictEqual(extractSpokenNumberCount("7 неща, които изтриват греховете"), 7);
  assert.strictEqual(extractSpokenNumberCount("пет стъпки към светлината"), 5);
  assert.strictEqual(extractSpokenNumberCount("три дела в гроба"), 3);
  const brickLabels = extractDeedBrickLabelsBg("Той правеше намаз, постеше и даваше садака");
  assert.deepStrictEqual(brickLabels, ["НАМАЗ", "ПОСТ", "САДАКА"]);
  console.log("✔ 1. Sabr × SafiDeen semantic matcher, numeral extractor & Cyrillic bricks verified!");

  // 3. Verify Strict Salafi Guardrails: Mother scene = 0 humans/0 women; Prophet mention = symbolicOnly
  const guardPlan = await planSalafiMotionStoryboard({
    title: "Благословени дела",
    artEngine: "live_tiktok_cinema",
    skipAi: true,
    totalDurationSec: 8.0,
    segments: [
      { text: "Майката е като свещ, която ти дава светлина.", duration: 4.0 },
      { text: "Пратеникът Мухаммад ни разказа 7 неща, които изтриват греховете.", duration: 4.0 },
    ],
  });
  const beatMother = guardPlan.tiktokCinemaPlan!.beats[0];
  const beatProphet = guardPlan.tiktokCinemaPlan!.beats[1];
  assert.strictEqual(beatMother.sceneId, "sabr_melting_candle_sacrifice");
  assert.strictEqual(beatMother.characterSkin, "none", "Mother scene must render 0 women!");
  assert.strictEqual(beatProphet.symbolicOnly, true, "Prophet mention must enforce symbolicOnly=true");
  assert.strictEqual(beatProphet.characterSkin, "none", "Prophet scene must NEVER render human figure!");
  console.log("✔ 2. Strict Salafi Halal guardrails (0 women, 0 Prophet figures) verified!");

  // 4. Plan the 8-beat Showcase Storyboard across 4 SafiDeen + 4 Sabr Stories shots & render 8 Full HD 1080x1920 PNGs!
  const showcase = await planSalafiMotionStoryboard({
    title: "Сабр и Светлината на Исляма",
    artEngine: "live_tiktok_cinema",
    skipAi: true,
    totalDurationSec: 32.0,
    segments: [
      { text: "7 неща, които изтриват греховете ти и озаряват сърцето.", duration: 4.0 },
      { text: "Да се кълнеш или да обиждаш е грях на езика, който разцепва сърцето.", duration: 4.0 },
      { text: "7 дела, които продължават да светят в гроба ти.", duration: 4.0 },
      { text: "5 начина да прекъснеш цикъла на греха завинаги.", duration: 4.0 },
      { text: "През нощта на килимчето вдига ръце в тахаджуд дуа под луната.", duration: 4.0 },
      { text: "Двама братя в джамията се срещат и си подават ръка за салям.", duration: 4.0 },
      { text: "Той се молеше и постеше и трупаше добри дела от намаз, пост и садака.", duration: 4.0 },
      { text: "Когато тръгваш с колата в дъжда, кажи пътната дуа.", duration: 4.0 },
    ],
  });

  const outDir =
    process.env.SABR_SAFI_OUT_DIR || path.join(os.tmpdir(), "sabr-safi-cinema-frames");
  fs.mkdirSync(outDir, { recursive: true });

  const renderSpecs = [
    {
      file: "safi_1_spiral_erase_sins.png",
      tSec: 2.8,
      titleLines: ["7 НЕЩА, КОИТО", "ИЗТРИВАТ ГРЕХОВЕТЕ"],
      words: ["ИЗТРИВАТ", "ГРЕХОВЕТЕ", "ТИ."],
      active: 1,
    },
    {
      file: "safi_2_cracking_speech_bubble.png",
      tSec: 6.6,
      titleLines: ["ДА СЕ КЪЛНЕШ", "Е ТЕЖЪК ГРЯХ"],
      words: ["ГРЯХ", "НА", "ЕЗИКА."],
      active: 0,
    },
    {
      file: "safi_3_seven_orbs_grave.png",
      tSec: 10.6,
      titleLines: ["7 ДЕЛА, КОИТО", "СВЕТЯТ В ГРОБА ТИ"],
      words: ["В", "ГРОБА", "ТИ."],
      active: 1,
    },
    {
      file: "safi_4_breaking_gold_chain.png",
      tSec: 14.5,
      titleLines: ["5 НАЧИНА ДА ПРЕКЪСНЕШ", "ЦИКЪЛА НА ГРЕХА"],
      words: ["ПРЕКЪСНИ", "ЦИКЪЛА."],
      active: 0,
    },
    {
      file: "sabr_5_moonlight_prayer_dua.png",
      tSec: 18.1,
      titleLines: ["ТАХАДЖУД ПОД ЛУНАТА", "СИЛАТА НА НОЩНАТА ДУА"],
      words: ["РЪЦЕ", "В", "ДУА."],
      active: 2,
    },
    {
      file: "sabr_6_masjid_brothers_salam.png",
      tSec: 22.8,
      titleLines: ["САЛЯМ В ДЖАМИЯТА", "ОПРОЩЕНИЕ МЕЖДУ БРАТЯ"],
      words: ["ПОДАЙ", "РЪКА", "ЗА САЛЯМ."],
      active: 2,
    },
    {
      file: "sabr_7_golden_deeds_spotlight.png",
      tSec: 26.8,
      titleLines: ["ТОЙ СЕ МОЛЕШЕ", "И ПОСТЕШЕ ТИХО"],
      words: ["ТРУПАЙ", "ДОБРИ", "ДЕЛА."],
      active: 1,
    },
    {
      file: "sabr_8_rainy_road_safar_car.png",
      tSec: 30.8,
      titleLines: ["НЕ ЗАБРАВЯЙ", "ПЪТНАТА ДУА В ДЪЖДА"],
      words: ["ПЪТНАТА", "ДУА."],
      active: 1,
    },
  ];

  for (const sp of renderSpecs) {
    const png = await renderMotionFrameToPngBuffer(showcase, sp.tSec, {
      titleText: sp.titleLines.join(" "),
      brandHandle: "@orhan.islam",
      text3d: {
        titleLines: sp.titleLines,
        cues: [
          {
            startSec: sp.tSec - 1.0,
            endSec: sp.tSec + 1.0,
            lines: [sp.words.join(" ")],
            words: sp.words.map((w, idx) => ({
              word: w,
              startSec: idx === sp.active ? sp.tSec - 0.2 : idx < sp.active ? sp.tSec - 0.8 : sp.tSec + 0.4,
              endSec: idx === sp.active ? sp.tSec + 0.2 : idx < sp.active ? sp.tSec - 0.4 : sp.tSec + 0.9,
            })),
          },
        ],
      } as any,
    });
    const w = png.readUInt32BE(16);
    const h = png.readUInt32BE(20);
    assert.strictEqual(w, 1080);
    assert.strictEqual(h, 1920);
    assert(png.length > 40_000, `Expected rich 1080x1920 frame for ${sp.file}`);
    fs.writeFileSync(path.join(outDir, sp.file), png);
    console.log(`✔ Rendered ${sp.file} (${w}x${h}, ${(png.length / 1024).toFixed(1)} KB)`);
  }

  console.log("=== ALL NOOR CINEMA 8.0 (SABR × SAFIDEEN) TESTS PASSED! ===");
}

main().catch((err) => {
  console.error("SABR × SAFIDEEN TEST FAILED:", err);
  process.exit(1);
});
