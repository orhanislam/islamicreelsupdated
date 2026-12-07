import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import { sanitizeCanvasCyrillicLabel } from "../fortress-guards";
import { ensureOpenSourceHalalAtlasLoaded, getHalalVectorEntry } from "../halal-vector-atlas";
import { planSalafiMotionStoryboard } from "../motion-graphics-director";
import { renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";
import { generateSalafiHalalSfxWav } from "../salafi-halal-sfx";
import { matchTikTokSceneForText } from "../tiktok-islamic-cinema-director";

async function main() {
  console.log("=== VERIFYING LIVE TIKTOK ISLAMIC ANIMATION 7.0 ($0) & УПОRESOURCE SHIELD ===");

  // 1. Verify 5-Gate `УПОRESOURCE` & Mixed-Script Sanitizer
  assert.strictEqual(
    sanitizeCanvasCyrillicLabel("УПОRESOURCE"),
    "УПОВАНИЕ",
    "Must heal BPE-corrupted УПОRESOURCE -> УПОВАНИЕ",
  );
  assert.strictEqual(
    sanitizeCanvasCyrillicLabel("ТЪРПPATIENCE"),
    "ТЪРПЕНИЕ",
    "Must heal ТЪРПPATIENCE -> ТЪРПЕНИЕ",
  );
  assert.strictEqual(
    sanitizeCanvasCyrillicLabel("МЪДРОСТwisdom"),
    "МЪДРОСТ",
    "Must heal МЪДРОСТwisdom -> МЪДРОСТ",
  );
  assert.strictEqual(
    sanitizeCanvasCyrillicLabel("@ORHAN.ISLAM"),
    "@ORHAN.ISLAM",
    "Must preserve @ORHAN.ISLAM handle watermark",
  );
  assert.strictEqual(
    sanitizeCanvasCyrillicLabel("БОЖЕСТВЕНА МЪДРОСТ LOADING UNDEFINED"),
    "БОЖЕСТВЕНА МЪДРОСТ",
    "Must strip stray English debug words",
  );

  // 2. Verify Halal Vector Atlas has ZERO English labels
  await ensureOpenSourceHalalAtlasLoaded();
  for (const key of ["book_open", "cloud_rain", "shield", "scale", "hourglass"]) {
    const entry = getHalalVectorEntry(key);
    assert(
      !/[A-Za-z]/.test(entry.labelBg),
      `Expected 100% Cyrillic labelBg for ${key}, got: ${entry.labelBg}`,
    );
  }
  console.log("✔ 1. УПОRESOURCE & Pure Cyrillic Sanitizer + Halal Atlas verified!");

  // 3. Verify 1:1 Semantic Scene Matching for Rain, Book, Battle, Trial/Mercy & Symbolic Guard
  assert.strictEqual(
    matchTikTokSceneForText("Когато от небето завали проливен дъжд, земята оживява.").sceneId,
    "scene_rain_storm_mercy",
  );
  assert.strictEqual(
    matchTikTokSceneForText("Когато вярващият отвори книгата и чете Корана през нощта.").sceneId,
    "scene_reading_book_sanctuary",
  );
  assert.strictEqual(
    matchTikTokSceneForText("В тежката битка щитът на вярата отблъсква всяка стрела.").sceneId,
    "scene_epic_halal_battle",
  );
  assert.strictEqual(
    matchTikTokSceneForText("Скритата милост зад тежкото изпитание пробива мрака.").sceneId,
    "scene_trial_clouds_parting_beam",
  );

  // 4. Plan a complete 4-scene Live TikTok 2.5D Storyboard ($0, skipAi=true)
  const storyboard = await planSalafiMotionStoryboard({
    title: "Скритата милост зад тежкото изпитание",
    artEngine: "live_tiktok_cinema",
    skipAi: true,
    totalDurationSec: 16.0,
    segments: [
      {
        text: "Когато от небето завали проливен дъжд, след бурята изгрява милост.",
        duration: 4.0,
      },
      {
        text: "Когато човек отвори Книгата и чете в тишината на нощта, сърцето намира светлина.",
        duration: 4.0,
      },
      {
        text: "Дори в най-тежката битка щитът на търпението отблъсква стрелите на отчаянието.",
        duration: 4.0,
      },
      {
        text: "Пратеникът Мухаммад ни учи, че зад всяко тежко изпитание се крие велика милост.",
        duration: 4.0,
      },
    ],
  });

  assert.strictEqual(storyboard.artEngine, "live_tiktok_cinema");
  assert(storyboard.tiktokCinemaPlan && storyboard.tiktokCinemaPlan.beats.length === 4);
  assert.strictEqual(storyboard.tiktokCinemaPlan.beats[0].sceneId, "scene_rain_storm_mercy");
  assert.strictEqual(storyboard.tiktokCinemaPlan.beats[1].sceneId, "scene_reading_book_sanctuary");
  assert.strictEqual(storyboard.tiktokCinemaPlan.beats[2].sceneId, "scene_epic_halal_battle");
  assert.strictEqual(storyboard.tiktokCinemaPlan.beats[3].sceneId, "scene_trial_clouds_parting_beam");
  assert.strictEqual(
    storyboard.tiktokCinemaPlan.beats[3].symbolicOnly,
    true,
    "Mentioning Prophet Muhammad MUST enforce symbolicOnly=true (0 human silhouettes)!",
  );
  assert.strictEqual(storyboard.tiktokCinemaPlan.beats[3].silhouettePose, "none");
  console.log("✔ 2. 24-World Semantic Director & Prophet/Angel Symbolic Guard verified!");

  // 5. Verify 48kHz Stereo Salafi Halal Foley SFX WAV synthesis (Rain, Book, Battle)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tiktok_cinema_test_"));
  try {
    const wavPath = path.join(tmpDir, "halal_sfx_test.wav");
    await generateSalafiHalalSfxWav({
      scenes: storyboard.scenes,
      durationSec: 16.0,
      outputWavPath: wavPath,
      paletteId: storyboard.paletteId,
    });
    const wavStat = fs.statSync(wavPath);
    assert(wavStat.size > 500_000, `Expected non-empty 48kHz stereo WAV, got ${wavStat.size} bytes`);
    console.log(`✔ 3. 48kHz Stereo Halal Foley SFX WAV generated (${(wavStat.size / 1024).toFixed(0)} KB)!`);

    // 6. Render 4 Real 1080x1920 Full HD Proof Frames (Rain, Reading Book, Battle, Bukhari #5645 Trial/Mercy)
    const outDir =
      process.env.PROOF_OUT_DIR || path.join(tmpDir, "proof_frames");
    fs.mkdirSync(outDir, { recursive: true });

    const proofSpecs = [
      {
        file: "proof_1_rain_storm_mercy.png",
        tSec: 2.6,
        titleLines: ["КОГАТО ЗАВАЛИ ДЪЖД", "ОТ НЕБЕТО ИДВА МИЛОСТ"],
        subWords: ["ПРОЛИВЕН", "ДЪЖД", "СЪЖИВЯВА"],
        activeIdx: 1,
      },
      {
        file: "proof_2_reading_book_sanctuary.png",
        tSec: 6.2,
        titleLines: ["СВЕТЛИНАТА НА КОРАНА", "В ТИШИНАТА НА НОЩТА"],
        subWords: ["ОТВОРИ", "КНИГАТА", "И ЧЕТЕ"],
        activeIdx: 1,
      },
      {
        file: "proof_3_epic_halal_battle.png",
        tSec: 10.3,
        titleLines: ["ЩИТЪТ НА ВЯРАТА", "В ТЕЖКАТА БИТКА"],
        subWords: ["ТЕЖКАТА", "БИТКА", "ОТБЛЪСКВА"],
        activeIdx: 1,
      },
      {
        file: "proof_4_bukhari_5645_trial_mercy.png",
        tSec: 14.4,
        titleLines: ["СКРИТАТА МИЛОСТ ЗАД", "ТЕЖКОТО ИЗПИТАНИЕ"],
        subWords: ["ИЗПИТАНИЕТО."],
        activeIdx: 0,
      },
    ];

    for (const sp of proofSpecs) {
      const pngBuf = await renderMotionFrameToPngBuffer(storyboard, sp.tSec, {
        titleText: sp.titleLines.join(" "),
        brandHandle: "@orhan.islam",
        text3d: {
          titleLines: sp.titleLines,
          cues: [
            {
              startSec: sp.tSec - 1.0,
              endSec: sp.tSec + 1.0,
              lines: [sp.subWords.join(" ")],
              words: sp.subWords.map((w, idx) => ({
                word: w,
                startSec: idx === sp.activeIdx ? sp.tSec - 0.2 : idx < sp.activeIdx ? sp.tSec - 0.8 : sp.tSec + 0.4,
                endSec: idx === sp.activeIdx ? sp.tSec + 0.2 : idx < sp.activeIdx ? sp.tSec - 0.4 : sp.tSec + 0.9,
              })),
            },
          ],
        } as any,
      });
      assert(pngBuf.length > 45_000, `Expected rich 1080x1920 PNG > 45KB, got ${pngBuf.length}B`);
      // Verify PNG header dimensions = 1080 x 1920 (big-endian uint32 at offset 16 & 20)
      const w = pngBuf.readUInt32BE(16);
      const h = pngBuf.readUInt32BE(20);
      assert.strictEqual(w, 1080, `Expected PNG width 1080, got ${w}`);
      assert.strictEqual(h, 1920, `Expected PNG height 1920, got ${h}`);
      const targetFile = path.join(outDir, sp.file);
      fs.writeFileSync(targetFile, pngBuf);
      console.log(`✔ Rendered ${sp.file} (${w}x${h}, ${(pngBuf.length / 1024).toFixed(1)} KB)`);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log("=== ALL LIVE TIKTOK ISLAMIC ANIMATION 7.0 VERIFICATIONS PASSED! ===");
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
