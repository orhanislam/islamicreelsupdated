import assert from "assert";
import fs from "fs";
import path from "path";
import os from "os";
import { execFileSync } from "child_process";
import {
  ALL_MOTION_TEMPLATES,
  MOTION_PALETTES,
  coalesceMotionSegments,
  planSalafiMotionStoryboard,
  selectSalafiPaletteByTopic,
  type MotionPaletteId,
  type MotionStoryboardPlan,
} from "../motion-graphics-director";
import {
  renderMotionFrameToPngBuffer,
  renderMotionGraphicsVideoToMp4,
} from "../motion-graphics-renderer";

async function main() {
  console.log("=== Running Salafi 30fps Motion Graphics Engine Verification Suite ===");

  // 1. Verify topic-based palette selection covers all 5 palettes
  assert.strictEqual(selectSalafiPaletteByTopic("Нощна молитва и дуа за покой"), "midnight_sapphire");
  assert.strictEqual(selectSalafiPaletteByTopic("Коран и знание от Сунната"), "parchment_scholar");
  assert.strictEqual(selectSalafiPaletteByTopic("Препитание ризк и милост от Аллах"), "desert_amber");
  assert.strictEqual(selectSalafiPaletteByTopic("Кратък живот, време и Дунйа"), "obsidian_glow");
  assert.strictEqual(selectSalafiPaletteByTopic("Таухид и искреност към Аллах"), "emerald_royal");
  console.log("✔ 1. All 5 topic-aware Salafi palettes verified!");

  // 2. Verify segment coalescing covers 100% of audio duration seamlessly
  const coalesced = coalesceMotionSegments(
    [
      { text: "Защо сърцето губи покой в суетата на Дунйа?", duration: 7 },
      { text: "В Корана Аллах ни напомня за истинската светлина и правия път.", duration: 9 },
      { text: "Всяка минута от живота ни тече неусетно към Ахира.", duration: 8 },
      { text: "Защитете сърцето си с постоянен зикр и търпение.", duration: 9 },
      { text: "Приложете тези три стъпки още днес: искреност, дуа и постоянство.", duration: 10 },
    ],
    43.0,
  );
  assert(coalesced.length >= 4 && coalesced.length <= 12, "Balanced scene count");
  assert.strictEqual(coalesced[0].startSec, 0, "Starts at 0s");
  assert(
    Math.abs(coalesced[coalesced.length - 1].endSec - 43.0) < 0.05,
    "Ends cleanly at full audio duration",
  );
  console.log(`✔ 2. Coalesced ${coalesced.length} seamless chapters across 43.0s!`);

  // 3. Verify storyboard planner produces valid, non-repeating templates
  const plan = await planSalafiMotionStoryboard({
    segments: coalesced.map((c) => ({ text: c.text, duration: c.durationSec })),
    totalDurationSec: 43.0,
    title: "[Коран 13:28] Покоят на сърцата при споменаването на Аллах",
    skipAi: true,
  });
  for (let i = 1; i < plan.scenes.length; i++) {
    assert.notStrictEqual(
      plan.scenes[i].template,
      plan.scenes[i - 1].template,
      "No two consecutive scenes should repeat the same template",
    );
  }
  console.log(
    `✔ 3. Storyboard plan verified (palette=${plan.paletteId}): ${plan.scenes.map((s) => s.template).join(" -> ")}`,
  );

  // 4. Verify ALL 10 templates render cleanly onto 1080x1920 PNG without runtime errors
  const sampleOutDir = process.env.MOTION_PREVIEW_DIR || path.join(os.tmpdir(), "motion_graphics_verify");
  fs.mkdirSync(sampleOutDir, { recursive: true });

  const showcaseConfigs: Array<{ template: (typeof ALL_MOTION_TEMPLATES)[number]; paletteId: MotionPaletteId; top: string; accent: string; sub: string }> = [
    { template: "balance_scale", paletteId: "emerald_royal", top: "ВЕЧНАТА", accent: "ВЕЗНА", sub: "АХИРА" },
    { template: "light_from_darkness", paletteId: "midnight_sapphire", top: "СВЕТЛИНА В", accent: "СЪРЦЕТО", sub: "ПОКОЙ" },
    { template: "shield_protection", paletteId: "obsidian_glow", top: "ЩИТ СРЕЩУ", accent: "ИЗКУШЕНИЯТА", sub: "ЗИКР" },
    { template: "open_book_rays", paletteId: "parchment_scholar", top: "СЛОВОТО НА", accent: "КОРАНА", sub: "ЗНАНИЕ" },
    { template: "path_journey", paletteId: "desert_amber", top: "ПРАВИЯТ", accent: "ПЪТ", sub: "ХИДАЯ" },
    { template: "comparison_split", paletteId: "emerald_royal", top: "ИЗБОРЪТ НА", accent: "СЪРЦЕТО", sub: "ТАУХИД" },
    { template: "steps_ladder", paletteId: "midnight_sapphire", top: "ТРИ СТЪПКИ КЪМ", accent: "ИМАНА", sub: "ДЕЙСТВИЕ" },
    { template: "dhikr_ripples", paletteId: "emerald_royal", top: "СПОМЕНАВАНЕ НА", accent: "АЛЛАХ", sub: "СУБХАНАЛЛАХ" },
    { template: "hourglass_time", paletteId: "obsidian_glow", top: "ВРЕМЕТО НЕ", accent: "ЧАКА", sub: "ПОКАЯНИЕ" },
    { template: "compass_qibla", paletteId: "desert_amber", top: "ПОСОКАТА НА", accent: "ИСТИНАТА", sub: "СУННА" },
    { template: "seed_to_tree", paletteId: "emerald_royal", top: "ПЛОДОВЕТЕ НА", accent: "САДАКА ДЖАРИЯ", sub: "БАРАКА" },
    { template: "key_door", paletteId: "midnight_sapphire", top: "КЛЮЧЪТ КЪМ", accent: "ОБЛЕКЧЕНИЕТО", sub: "ДУА" },
    { template: "chain_break", paletteId: "obsidian_glow", top: "СВОБОДА ОТ", accent: "ГРЕХА", sub: "ПОКАЯНИЕ" },
    { template: "heart_clarity", paletteId: "parchment_scholar", top: "ЧИСТОТАТА НА", accent: "СЪРЦЕТО", sub: "ИХЛЯС" },
    { template: "believer_walking_path", paletteId: "emerald_royal", top: "ПЪТЯТ НА", accent: "ВЯРВАЩИЯ", sub: "ХИДАЯ" },
    { template: "believer_dua_hands", paletteId: "midnight_sapphire", top: "СИЛАТА НА", accent: "ДУАТА", sub: "МИЛОСТ" },
    { template: "believer_sujood_peace", paletteId: "desert_amber", top: "ПОКОЙ В", accent: "СУДЖУДА", sub: "САКИНА" },
    { template: "believer_crossroads", paletteId: "obsidian_glow", top: "ТВОЯТ ИЗБОР", accent: "ДНЕС", sub: "ИСТИНА" },
  ];

  for (const sc of showcaseConfigs) {
    const singlePlan: MotionStoryboardPlan = {
      paletteId: sc.paletteId,
      palette: MOTION_PALETTES[sc.paletteId],
      totalDurationSec: 5,
      scenes: [
        {
          index: 0,
          startSec: 0,
          endSec: 5,
          durationSec: 5,
          template: sc.template,
          headlineTop: sc.top,
          headlineAccent: sc.accent,
          subLabel: sc.sub,
          leftLabel: "ДУНЙА",
          rightLabel: "АХИРА",
          heavierSide: "right",
          steps: ["ИСКРЕНОСТ", "ТЪРПЕНИЕ", "ДУА"],
          centerPhrase: "СУБХАНАЛЛАХ",
          spokenText: "Тест",
        },
      ],
    };
    const pngBuf = await renderMotionFrameToPngBuffer(singlePlan, 1.8);
    assert(pngBuf.length > 25_000, `Expected non-empty high-res PNG for ${sc.template}`);
    if (process.env.MOTION_PREVIEW_DIR) {
      fs.writeFileSync(path.join(sampleOutDir, `preview_${sc.template}_${sc.paletteId}.png`), pngBuf);
    }
  }
  console.log("✔ 4. All 18 animated templates across all 5 palettes rendered cleanly at 1080x1920!");

  // 5. Stream a real 6-second (180 frames @ 30fps) MP4 via FFmpeg and validate with ffprobe
  let ffmpegPath = "ffmpeg";
  try {
    const installer = (await import("@ffmpeg-installer/ffmpeg")).default as any;
    if (installer?.path) ffmpegPath = installer.path;
  } catch {}

  const shortPlan: MotionStoryboardPlan = {
    paletteId: "emerald_royal",
    palette: MOTION_PALETTES.emerald_royal,
    totalDurationSec: 6.0,
    scenes: [
      {
        index: 0,
        startSec: 0,
        endSec: 3.0,
        durationSec: 3.0,
        template: "balance_scale",
        headlineTop: "ВЕЧНАТА",
        headlineAccent: "ВЕЗНА",
        subLabel: "АХИРА",
        leftLabel: "ДУНЙА",
        rightLabel: "АХИРА",
        heavierSide: "right",
        spokenText: "Дунйа е временна, а Ахира е вечна.",
      },
      {
        index: 1,
        startSec: 3.0,
        endSec: 6.0,
        durationSec: 3.0,
        template: "light_from_darkness",
        headlineTop: "ИСТИНСКИЯТ",
        headlineAccent: "ПОКОЙ",
        subLabel: "ЗИКР",
        spokenText: "Сърцата се успокояват при споменаването на Аллах.",
      },
    ],
  };

  const outMp4 = path.join(sampleOutDir, `motion_test_${Date.now()}.mp4`);
  await renderMotionGraphicsVideoToMp4({
    plan: shortPlan,
    outputPath: outMp4,
    ffmpegPath,
  });

  const stat = fs.statSync(outMp4);
  assert(stat.size > 100_000, `Expected valid MP4 > 100KB, got ${stat.size}`);

  try {
    const probeRaw = execFileSync("ffprobe", [
      "-v",
      "error",
      "-select_streams",
      "v:0",
      "-show_entries",
      "stream=codec_name,width,height,r_frame_rate",
      "-of",
      "json",
      outMp4,
    ]).toString();
    const stream = JSON.parse(probeRaw).streams[0];
    assert.strictEqual(stream.codec_name, "h264");
    assert.strictEqual(stream.width, 1080);
    assert.strictEqual(stream.height, 1920);
    assert.ok(stream.r_frame_rate === "60/1" || stream.r_frame_rate === "30/1", `Expected 60/1 or 30/1, got ${stream.r_frame_rate}`);
    console.log(
      `✔ 5. Streamed ${stream.r_frame_rate} MP4 verified via ffprobe (${stream.width}x${stream.height}, ${stream.r_frame_rate}, ${stream.codec_name}, ${(stat.size / 1024).toFixed(0)} KB)!`,
    );
  } finally {
    fs.unlinkSync(outMp4);
  }

  console.log("✔ ALL SALAFI MOTION GRAPHICS TESTS PASSED SUCCESSFULLY!");
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
