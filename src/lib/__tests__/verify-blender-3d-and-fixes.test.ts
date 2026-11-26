import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import { buildStructured3DTextTrack } from "../render.functions";
import { analyzeAndFixRenderPayload } from "../render-analyzer";
import { mapSceneWorldToBlenderWorldId } from "../blender-3d-bridge";

async function main() {
  console.log("=== Running Blender 3D Studio & Autopilot Stability Regression Suite ===");

  // 1. Clean 2-line title extraction even from ugly Gemini-402 fallback titles
  const track = buildStructured3DTextTrack(
    {
      topic: "[Коран 21:83-84] Коран 21:83-84 (Молитвата на пророка Аюб при тежко страдание)",
      bulgarian: "Усещате ли тежест пред изпитанията? Аллах Всевишният дава облекчение след всяка трудност.",
      bulgarianWordTimings: [
        { word: "Усещате", start: 0.0, end: 0.6 },
        { word: "ли", start: 0.6, end: 0.8 },
        { word: "тежест", start: 0.8, end: 1.4 },
        { word: "пред", start: 1.4, end: 1.8 },
        { word: "изпитанията?", start: 1.8, end: 2.7 },
        { word: "Аллах", start: 2.8, end: 3.4 },
        { word: "Всевишният", start: 3.4, end: 4.3 },
        { word: "дава", start: 4.3, end: 4.7 },
        { word: "облекчение", start: 4.7, end: 5.5 },
        { word: "след", start: 5.5, end: 5.9 },
        { word: "всяка", start: 5.9, end: 6.4 },
        { word: "трудност.", start: 6.4, end: 7.2 },
      ],
    },
    7.4,
  );
  assert(track.titleLines.length >= 1 && track.titleLines.length <= 2, "Title must be 1-2 balanced lines");
  const joinedTitle = track.titleLines.join(" ");
  assert(!joinedTitle.includes("21:83"), `Raw citation must not leak into title: ${joinedTitle}`);
  assert(!joinedTitle.includes("("), `Raw parentheses must not leak into title: ${joinedTitle}`);
  assert(joinedTitle.length <= 46, `Title must stay compact (<=46 chars), got ${joinedTitle.length}: ${joinedTitle}`);
  assert(track.cues.length >= 2, "Must produce word-synced 3D subtitle cues");
  console.log(`✔ 1. Clean 2-line 3D Title verified: ${JSON.stringify(track.titleLines)} (${track.cues.length} cues)`);

  // 2. Existing audioFilePath on disk MUST prevent re-synthesis inside render-analyzer
  const tmpMp3 = path.join(os.tmpdir(), `test_existing_audio_${Date.now()}.mp3`);
  fs.writeFileSync(tmpMp3, Buffer.alloc(12_000, 0xaa));
  try {
    const res = await analyzeAndFixRenderPayload(
      {
        bulgarian: "Тестов текст за проверка на аудиото на диска.",
        audioFilePath: tmpMp3,
        bulgarianWordTimings: [
          { word: "Тестов", start: 0, end: 10 },
          { word: "текст", start: 10, end: 62.5 },
        ],
      },
      { synthesizeAudioIfMissing: true },
    );
    assert.strictEqual(res.data.audioUrl, undefined, "Must NOT re-synthesize audioUrl when audioFilePath exists on disk!");
    assert.strictEqual(res.data.audioFilePath, tmpMp3, "Must preserve audioFilePath intact");
    assert(res.data.audioDur >= 62.5, `Must preserve full 62.65s duration, got ${res.data.audioDur}`);
    console.log(`✔ 2. audioFilePath disk-audio protection verified (preserved ${res.data.audioDur}s, zero re-synthesis)!`);
  } finally {
    fs.unlinkSync(tmpMp3);
  }

  // 3. Blender 3D world ID mapping
  assert.strictEqual(mapSceneWorldToBlenderWorldId("mosque_courtyard_night", 0), "mosque_courtyard_3d");
  assert.strictEqual(mapSceneWorldToBlenderWorldId("mountain_river_valley", 1), "mountain_valley_3d");
  assert.strictEqual(mapSceneWorldToBlenderWorldId("desert_dunes_horizon", 2), "desert_dunes_3d");
  assert.strictEqual(mapSceneWorldToBlenderWorldId("olive_grove_breeze", 3), "olive_archway_3d");
  assert.strictEqual(mapSceneWorldToBlenderWorldId("starlit_archway_journey", 4), "starlit_pillars_3d");
  console.log("✔ 3. All 5 Blender 3D architectural world mappings verified!");

  // 4. Required Blender Studio script & overlap-free Cyrillic 3D font exist on disk
  assert(fs.existsSync(path.resolve(process.cwd(), "scripts", "blender_3d_studio.py")), "scripts/blender_3d_studio.py must exist");
  assert(
    fs.existsSync(path.resolve(process.cwd(), "public", "fonts", "Montserrat-ExtraBold-3D.ttf")),
    "public/fonts/Montserrat-ExtraBold-3D.ttf must exist",
  );
  console.log("✔ 4. Blender 3D Studio Python script & overlap-free Cyrillic 3D font verified!");

  console.log("✔ ALL BLENDER 3D & AUTOPILOT STABILITY REGRESSION TESTS PASSED!");
}

main().catch((err) => {
  console.error("REGRESSION TEST FAILED:", err);
  process.exit(1);
});
