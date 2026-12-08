import assert from "assert";
import fs from "fs";
import path from "path";
import {
  ALL_BLENDER_3D_STORY_SCENES,
  MESHY_ISLAMIC_STORY_ASSETS,
  buildSalafiHalalMeshyPrompt,
  pickBlender3DStorySceneForText,
  validateMeshyHalalPrompt,
} from "../meshy-3d-catalog";
import {
  getAvailableMeshyGlbMapDirect,
  getMeshyConfigStatusDirect,
  getMeshyStudioStateFn,
  saveMeshyConfigFn,
  startMeshy3DAssetFn,
  pollMeshy3DAssetFn,
  deleteMeshyAssetFn,
} from "../meshy-3d.functions";
import {
  checkBlender4AvailabilityDirect,
  renderMeshyBlender3DStoryBundle,
} from "../blender-3d-bridge";
import { renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";
import { MOTION_PALETTES } from "../motion-graphics-director";

async function main() {
  console.log("=== Running Meshy API v2 + Animated Blender 4.2 Cycles 3D Verification Suite ===");

  // 1. Catalog & Halal Guardrail Checks
  assert(MESHY_ISLAMIC_STORY_ASSETS.length >= 13, "Expected >= 13 curated Halal 3D story assets");
  assert.strictEqual(ALL_BLENDER_3D_STORY_SCENES.length, 24, "Expected 24 animated Blender 4.2 story scenes");

  for (const asset of MESHY_ISLAMIC_STORY_ASSETS) {
    const built = buildSalafiHalalMeshyPrompt(asset.prompt, asset.texturePrompt);
    const check = validateMeshyHalalPrompt(built.prompt);
    assert(check.safe, `Preset ${asset.id} failed Halal check: ${check.violations.join(", ")}`);
    assert(built.prompt.includes("ZERO people") && built.prompt.includes("ZERO animals"), `Missing Halal negative guardrail on ${asset.id}`);
  }

  // Dirty prompt containing forbidden living/haram terms must be automatically sanitized
  const dirty = buildSalafiHalalMeshyPrompt("3D woman holding crystal ball and playing guitar next to a horse");
  assert(dirty.rejectedTerms.length >= 3, `Expected rejected forbidden terms, got ${dirty.rejectedTerms.length}`);
  assert(validateMeshyHalalPrompt(dirty.prompt).safe, "Sanitized Meshy prompt must pass Halal validator");
  console.log("✔ 1. Meshy 13-asset Halal 3D catalog & prompt sanitizer verified!");

  // 2. Semantic Bulgarian Ayah / Story -> 3D Blender Cycles Scene Routing
  const storyCases: Array<[string, string]> = [
    ["Тримата в пещерата, когато масивна скала затвори входа на Сура Ал-Кахф", "story_cave_boulder_opening"],
    ["Когато морето се раздели на две стени вода пред Муса", "story_parting_sea_storm"],
    ["Древният дървен ковчег на Нух плава сред бурния потоп", "story_ark_waves_tawakkul"],
    ["Древен пустинен кладенец в историята на Юсуф", "story_desert_well_oasis"],
    ["На Съдния ден златната везна Мизан ще претегли делата", "story_mizan_scales_judgment"],
    ["Отвори Корана и размишлявай над неговите аяти", "story_quran_revelation_light"],
    ["Дуата е ключът, който отваря вратата на Дженнет", "story_sanctuary_gate_opening"],
    ["Направи абдест на чистия шадраван с вода", "story_wudu_courtyard_water"],
    ["Садака джария расте като благословено маслиново дърво с плодове", "story_growing_olive_barakah"],
    ["Разкъсай веригите на греха с тауба и щит на търпението", "story_breaking_chains_freedom"],
    ["Кълна се във времето (Сура Ал-Аср), животът е кратък", "story_hourglass_asr_time"],
    ["Стани за Фаджр в тихата зора към джамията с фенер", "story_mosque_dawn"],
  ];

  for (const [text, expected] of storyCases) {
    const picked = pickBlender3DStorySceneForText(text);
    assert.strictEqual(picked.storyScene, expected, `Expected ${expected} for "${text}", got ${picked.storyScene}`);
  }
  console.log(`✔ 2. All ${storyCases.length} Bulgarian Ayah/Story -> Blender 4.2 Cycles 3D scene routes verified!`);

  // 3. Server functions & Blender story script existence
  assert.strictEqual(typeof getMeshyStudioStateFn, "function");
  assert.strictEqual(typeof saveMeshyConfigFn, "function");
  assert.strictEqual(typeof startMeshy3DAssetFn, "function");
  assert.strictEqual(typeof pollMeshy3DAssetFn, "function");
  assert.strictEqual(typeof deleteMeshyAssetFn, "function");
  assert.strictEqual(typeof renderMeshyBlender3DStoryBundle, "function");

  const storyScriptPath = path.resolve(process.cwd(), "scripts", "blender_3d_story_animator.py");
  assert(fs.existsSync(storyScriptPath), "scripts/blender_3d_story_animator.py must exist");
  const cfg = await getMeshyConfigStatusDirect();
  assert(typeof cfg.configured === "boolean" && typeof cfg.cachedGlbCount === "number");
  const glbMap = await getAvailableMeshyGlbMapDirect();
  assert(typeof glbMap === "object");
  const bl = await checkBlender4AvailabilityDirect();
  console.log(`✔ 3. Server functions, GLB cache (${cfg.cachedGlbCount} files), & Blender check (installed=${bl.installed}) verified!`);

  // 4. Verify multi-frame animated Blender 3D compositing path in motion-graphics-renderer
  const { createCanvas } = await import("@napi-rs/canvas");
  const os = await import("os");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "meshy_bl_comp_"));
  try {
    const f1 = path.join(tmpDir, "frame_0001.png");
    const f2 = path.join(tmpDir, "frame_0002.png");
    const c = createCanvas(540, 960);
    const g = c.getContext("2d");
    g.fillStyle = "#102840";
    g.fillRect(0, 0, 540, 960);
    g.fillStyle = "#F5C76B";
    g.fillRect(100, 300, 120, 260);
    fs.writeFileSync(f1, c.toBuffer("image/png"));
    g.fillStyle = "#102840";
    g.fillRect(0, 0, 540, 960);
    g.fillStyle = "#F5C76B";
    g.fillRect(320, 300, 120, 260);
    fs.writeFileSync(f2, c.toBuffer("image/png"));

    const fakeBundle = {
      outputDir: tmpDir,
      manifest: {
        engine: "meshy_blender_4_cycles_animated",
        paletteId: "midnight_sapphire",
        title: null,
        headlinesAtlas: null,
        wordAtlases: [],
        worlds: {},
        timingsSec: {},
      },
      animatedStoryScenes: {
        0: { storyScene: "story_sanctuary_gate_opening" as const, frameFiles: [f1, f2] },
      },
      cleanup: async () => {},
    };

    const plan = {
      paletteId: "midnight_sapphire" as const,
      palette: MOTION_PALETTES.midnight_sapphire,
      totalDurationSec: 4,
      scenes: [
        {
          index: 0,
          startSec: 0,
          endSec: 4,
          durationSec: 4,
          template: "cinematic_ai_scene" as const,
          headlineTop: "ВРАТАТА НА",
          headlineAccent: "МИЛОСТТА",
          subLabel: "ДУА",
          spokenText: "Дуата отваря вратата на милостта.",
        },
      ],
    };

    const pngStart = await renderMotionFrameToPngBuffer(plan, 0.2, { blenderBundle: fakeBundle });
    const pngEnd = await renderMotionFrameToPngBuffer(plan, 3.6, { blenderBundle: fakeBundle });
    assert(pngStart.length > 15_000 && pngEnd.length > 15_000, "Composited animated Blender 3D frames must be valid PNGs");
    assert(!pngStart.equals(pngEnd), "Multi-frame animated Blender 3D compositing must progress cleanly over time!");
    console.log("✔ 4. Multi-frame animated Meshy+Blender 4.2 Cycles 3D compositing verified!");
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log("✔ ALL MESHY + BLENDER 4.2 CYCLES 3D VERIFICATION TESTS PASSED!");
}

main().catch((err) => {
  console.error("MESHY + BLENDER 3D TEST FAILED:", err);
  process.exit(1);
});
