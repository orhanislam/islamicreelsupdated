import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { buildAiCinemaKeyframePrompt } from "../ai-cinema-film-engine";
import { autopilotConfigUpdateSchema } from "../api-security";
import { BLENDER_ULTRA_DEFAULTS, hydratePreRenderedBlenderShards } from "../blender-3d-bridge";
import { getConfiguredGpuWorkerUrl } from "../gpu-render-client";
import { POLYHAVEN_CURATED_TEXTURES } from "../polyhaven-cc0-catalog";
import {
  measureInterFrameGhosting,
  measureStageSharpnessMetrics,
  POST_RENDER_VISION_QA_SYSTEM_RULES,
} from "../post-render-qa";
import { buildInPlaceQaRepairPlan } from "../qa-self-healer";

async function runTests() {
  let passed = 0;
  const check = async (name: string, fn: () => Promise<void> | void) => {
    await fn();
    passed++;
    console.log(`  ✅ ${name}`);
  };

  console.log("🎬 Running Cinema Ultra 3.0 Verification Suite...");

  // 1. Zero minterpolate & zero intermediate JPEG regression guard
  await check("Blender 3D Bridge has ZERO FFmpeg minterpolate and ZERO JPEG recompression", async () => {
    const bridgeSrc = await fs.readFile(path.resolve(process.cwd(), "src/lib/blender-3d-bridge.ts"), "utf-8");
    assert.ok(!/minterpolate=|mi_mode=mci/i.test(bridgeSrc), "FFmpeg minterpolate filter must be permanently removed from blender-3d-bridge.ts");
    assert.ok(!/smooth_%04d\.jpg/i.test(bridgeSrc), "intermediate JPEG smooth_%04d.jpg must be permanently removed");
    assert.equal(BLENDER_ULTRA_DEFAULTS.resX, 1080);
    assert.equal(BLENDER_ULTRA_DEFAULTS.resY, 1920);
    assert.ok(BLENDER_ULTRA_DEFAULTS.samples >= 32, `Expected samples >= 32, got ${BLENDER_ULTRA_DEFAULTS.samples}`);
    assert.ok(BLENDER_ULTRA_DEFAULTS.framesPerScene >= 48, `Expected framesPerScene >= 48, got ${BLENDER_ULTRA_DEFAULTS.framesPerScene}`);
    assert.equal(BLENDER_ULTRA_DEFAULTS.symbolicQuotaRatio, 0.3);
  });

  // 2. Poly Haven 4K HDRI & Fabric/Carpet PBR Catalog
  await check("Poly Haven 4K HDRI default (no GitHub 1k downgrade) + 2K/4K cloth & carpet PBR textures", async () => {
    const texSlots = new Set(POLYHAVEN_CURATED_TEXTURES.map((t) => t.slot));
    assert.ok(texSlots.has("cloth_linen"), "Missing cloth_linen PBR texture");
    assert.ok(texSlots.has("cloth_velvet"), "Missing cloth_velvet PBR texture");
    assert.ok(texSlots.has("carpet_woven"), "Missing carpet_woven PBR texture");
    assert.equal(POLYHAVEN_CURATED_TEXTURES.find((t) => t.slot === "cloth_linen")?.id, "rough_linen");
    assert.equal(POLYHAVEN_CURATED_TEXTURES.find((t) => t.slot === "cloth_velvet")?.id, "velour_velvet");
    assert.equal(POLYHAVEN_CURATED_TEXTURES.find((t) => t.slot === "carpet_woven")?.id, "fabric_pattern_07");

    const phSrc = await fs.readFile(path.resolve(process.cwd(), "src/lib/polyhaven-cc0.functions.ts"), "utf-8");
    assert.ok(
      !/GITHUB_ACTIONS\s*===\s*["']true["']\s*\?\s*["']1k["']/.test(phSrc),
      "Poly Haven must NEVER downgrade HDRIs to 1k on GitHub Actions!",
    );
  });

  // 3. Blender 4.2 Ultra 3.0 Optics & Pixar Hero 3.0 invariants
  await check("Blender 4.2 Ultra 3.0 optics (sensor_height=24mm, Compositor Mist bokeh, ornate carpet & voussoirs)", async () => {
    const storyPy = await fs.readFile(path.resolve(process.cwd(), "scripts/blender_3d_story_animator.py"), "utf-8");
    const charPy = await fs.readFile(path.resolve(process.cwd(), "scripts/blender_3d_pixar_character.py"), "utf-8");
    assert.ok(storyPy.includes("sensor_height = 24.0"), "Camera must use true 35mm vertical sensor_height = 24.0");
    assert.ok(storyPy.includes("def _setup_cinema_compositor"), "Missing Compositor Mist Depth Bokeh setup");
    assert.ok(storyPy.includes("def build_ornate_islamic_carpet_3d"), "Missing sculpted ornate Islamic carpet");
    assert.ok(storyPy.includes("def build_mashrabiya_screen_3d"), "Missing carved Mashrabiya lattice screen");
    assert.ok(storyPy.includes("--shard-index"), "Missing distributed --shard-index CLI support");
    assert.ok(charPy.includes("def _make_beard_hair_mat"), "Missing stylized strand beard shader");
    assert.ok(charPy.includes("pbr_textures"), "Missing Poly Haven PBR cloth texture wiring on character");
  });

  // 4. Deterministic Full-HD Sharpness & Anti-Ghosting Gate (tested on real IMG_6134.png + synthetic crisp/ghosted buffers)
  await check("Sharpness Gate flags blurry IMG_6134.png and passes crisp 1080p textures", async () => {
    const beforePath = "/home/antigravity/IMG_6134.png";
    const hasBefore = await fs.access(beforePath).then(() => true).catch(() => false);
    if (hasBefore) {
      const { data, info } = await sharp(beforePath)
        .resize(1080, 1920, { fit: "cover" })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const beforeMetrics = measureStageSharpnessMetrics(data, info.width, info.height);
      assert.equal(
        beforeMetrics.isBlurry,
        true,
        `Blurry baseline IMG_6134.png MUST fail sharpness gate (got lap=${beforeMetrics.laplacianVariance}, ten=${beforeMetrics.tenengradMean})`,
      );
      assert.ok(beforeMetrics.laplacianVariance < 16.0, `Expected IMG_6134 laplacian < 16, got ${beforeMetrics.laplacianVariance}`);
    }

    // Crisp synthetic 1080x1920 carved arch + woven texture frame
    const W = 1080;
    const H = 1920;
    const crispBuf = Buffer.alloc(W * H * 4, 255);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const off = (y * W + x) * 4;
        // High-frequency crisp architectural stripes + diamond weave inside stage ROI
        const checker = ((Math.floor(x / 6) + Math.floor(y / 6)) & 1) === 0 ? 185 : 105;
        const micro = ((x * 3 + y * 5) & 7) === 0 ? 32 : 0;
        const val = Math.min(255, checker + micro);
        crispBuf[off] = val;
        crispBuf[off + 1] = Math.round(val * 0.92);
        crispBuf[off + 2] = Math.round(val * 0.78);
        crispBuf[off + 3] = 255;
      }
    }
    const crispMetrics = measureStageSharpnessMetrics(crispBuf, W, H);
    assert.equal(
      crispMetrics.isBlurry,
      false,
      `Crisp 1080p textured frame MUST pass sharpness gate (got lap=${crispMetrics.laplacianVariance}, ten=${crispMetrics.tenengradMean})`,
    );
    assert.ok(crispMetrics.laplacianVariance > 80, `Expected crisp laplacian > 80, got ${crispMetrics.laplacianVariance}`);
  });

  await check("Inter-Frame Ghosting Detector catches crossfade/minterpolate ghosting and passes clean 24fps motion", async () => {
    const W = 360;
    const H = 640;
    const makeBarFrame = (barX: number) => {
      const buf = Buffer.alloc(W * H * 4, 255);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const off = (y * W + x) * 4;
          const insideBar = x >= barX && x < barX + 54;
          const insideStripes = insideBar && ((x - barX) % 4 < 2);
          const v = insideStripes ? 235 : insideBar ? 195 : 28;
          buf[off] = v;
          buf[off + 1] = v;
          buf[off + 2] = v;
          buf[off + 3] = 255;
        }
      }
      return buf;
    };
    const frameA = makeBarFrame(100);
    const frameBClean = makeBarFrame(112); // Clean sharp step
    const frameC = makeBarFrame(124);
    const cleanRes = measureInterFrameGhosting(frameA, frameBClean, frameC, W, H);
    assert.equal(cleanRes.hasGhosting, false, `Clean 24fps motion must NOT trigger ghosting: ${JSON.stringify(cleanRes)}`);

    // Ghosted middle frame = 50/50 linear double-exposure of A and C!
    const frameBGhosted = Buffer.alloc(W * H * 4, 255);
    for (let i = 0; i < frameA.length; i += 4) {
      frameBGhosted[i] = Math.round(0.5 * (frameA[i] + frameC[i]));
      frameBGhosted[i + 1] = Math.round(0.5 * (frameA[i + 1] + frameC[i + 1]));
      frameBGhosted[i + 2] = Math.round(0.5 * (frameA[i + 2] + frameC[i + 2]));
      frameBGhosted[i + 3] = 255;
    }
    const ghostRes = measureInterFrameGhosting(frameA, frameBGhosted, frameC, W, H);
    assert.equal(ghostRes.hasGhosting, true, `Double-exposed ghost frame MUST trigger ghosting: ${JSON.stringify(ghostRes)}`);
  });

  // 5. QA Self-Healer blur recovery + Vision rules
  await check("QA Self-Healer forces Ultra-Crisp pass & disables cache reuse on blur/ghosting failure", async () => {
    assert.ok(POST_RENDER_VISION_QA_SYSTEM_RULES.includes("540x540"), "Vision rules must inspect 1:1 540x540 detail crop");
    assert.ok(POST_RENDER_VISION_QA_SYSTEM_RULES.includes("GHOSTING"), "Vision rules must explicitly check for ghosting");

    const blurPlan = await buildInPlaceQaRepairPlan({
      jobId: "test_blur_1",
      currentTitle: "[Сура Ал-Бакара 2:186] Силата на искрената дуа",
      jobData: { bulgarian: "Когато Моите раби те попитат за Мен, Аз съм близо.", visualMode: "meshy_blender_3d" },
      qaReport: {
        passed: false,
        score: 50,
        technicalPassed: false,
        visualPassed: false,
        resolution: "1080x1920",
        fps: 60,
        durationSec: 28,
        fileSizeBytes: 18_000_000,
        meanVolumeDb: -16,
        issues: ["Ниска рязкост: размазани 3D кадри в централната сцена (Laplacian=6.4)."],
        visualSummary: "Размазани кадри.",
        checkedAt: Date.now(),
      },
      attemptNumber: 1,
    });
    assert.equal(blurPlan.canRepairInPlace, true);
    assert.equal(blurPlan.repairedJobData._forceUltraCrispBlenderPass, true);
    assert.equal(blurPlan.repairedJobData._fastQaRepairReuseCache, false);

    const typoPlan = await buildInPlaceQaRepairPlan({
      jobId: "test_typo_1",
      currentTitle: "[Сахих Муслим 2699] Помощта към вярващия",
      jobData: { bulgarian: "Аллах помага на раба, докато рабът помага на своя брат.", visualMode: "meshy_blender_3d" },
      qaReport: {
        passed: false,
        score: 75,
        technicalPassed: true,
        visualPassed: false,
        resolution: "1080x1920",
        fps: 60,
        durationSec: 28,
        fileSizeBytes: 18_000_000,
        meanVolumeDb: -16,
        issues: ["Срязана дума в подзаглавието."],
        visualSummary: "Текстов дефект.",
        checkedAt: Date.now(),
      },
      attemptNumber: 1,
    });
    assert.equal(typoPlan.repairedJobData._forceUltraCrispBlenderPass, false);
    assert.equal(typoPlan.repairedJobData._fastQaRepairReuseCache, true);
  });

  // 6. AI Cinema Film Engine Salafi Halal guardrails & Zod schema
  await check("AI Cinema Film Engine enforces Salafi 70/30 symbolic rules and validates in api-security.ts", async () => {
    const parsed = autopilotConfigUpdateSchema.safeParse({ visualMode: "ai_cinema_film" });
    assert.equal(parsed.success, true, "autopilotConfigUpdateSchema must accept ai_cinema_film");

    const prophetPrompt = buildAiCinemaKeyframePrompt({
      scene: {
        index: 0,
        startSec: 0,
        endSec: 6,
        durationSec: 6,
        template: "mosque_lantern_arch",
        headlineTop: "ПРАТЕНИКЪТ МУСА",
        headlineAccent: "РАЗДЕЛЯНЕТО НА МОРЕТО",
        spokenText: "Пророкът Муса удари с тоягата и морето се раздели с повелята на Аллах.",
      } as any,
      characterMode: "shaykh_3d_halal",
      shotIndex: 0,
    });
    assert.equal(prophetPrompt.symbolicOnly, true, "Prophet mention MUST enforce symbolicOnly=true");
    assert.ok(prophetPrompt.prompt.includes("ABSOLUTELY NO HUMANS"), "Symbolic prompt must forbid humans");

    const duaPrompt = buildAiCinemaKeyframePrompt({
      scene: {
        index: 1,
        startSec: 6,
        endSec: 12,
        durationSec: 6,
        template: "mosque_lantern_arch",
        headlineTop: "ИСКРЕНА ДУА",
        headlineAccent: "СМИРЕНО СЪРЦЕ",
        spokenText: "Вярващият вдига ръце в тишината на нощта и се уповава на своя Господ.",
      } as any,
      characterMode: "shaykh_3d_halal",
      shotIndex: 1,
    });
    assert.equal(duaPrompt.symbolicOnly, false, "Ordinary believer dua scene allows faceless stylized 3D figure");
    assert.ok(duaPrompt.prompt.includes("ZERO eyes, ZERO eyebrows, ZERO nose, ZERO mouth"), "Must forbid facial features");
    assert.equal(getConfiguredGpuWorkerUrl(), null, "Unset GPU worker URL returns null cleanly");
  });

  // 7. Distributed 8-Way & 4x Frame-Split Shard Hydration + GitHub Actions Workflow verification
  await check("Distributed Shard Hydration merges both full and 4x frame-split 1080x1920 shards cleanly & workflow matrix is configured", async () => {
    const tmpShards = await fs.mkdtemp(path.join(os.tmpdir(), "nur_shards_test_"));
    try {
      const beatMap: Record<string, number> = {};
      for (let i = 0; i < 8; i++) {
        const sDir = path.join(tmpShards, `shard_${String(i).padStart(2, "0")}`);
        const fDir = path.join(sDir, `scene_${String(i).padStart(2, "0")}`);
        await fs.mkdir(fDir, { recursive: true });
        await fs.writeFile(path.join(fDir, "frame_0001.png"), Buffer.from([137, 80, 78, 71]));
        await fs.writeFile(
          path.join(sDir, `shard_${String(i).padStart(2, "0")}_out.json`),
          JSON.stringify({
            resX: 1080,
            resY: 1920,
            shardIndex: i,
            scenes: [
              {
                index: i,
                storyScene: "mosque_courtyard_dawn",
                framesDir: `/nonexistent_runner_path/scene_${String(i).padStart(2, "0")}`,
                nativeWidth: 1080,
                nativeHeight: 1920,
                embedded3DActor: true,
                native3DCharacter: i % 3 !== 0,
              },
            ],
          }),
        );
        beatMap[String(i)] = i;
      }
      await fs.writeFile(
        path.join(tmpShards, "shard_beat_map.json"),
        JSON.stringify({ beatToRenderedIndex: beatMap }),
      );

      const hydrated = await hydratePreRenderedBlenderShards(tmpShards);
      assert.equal(hydrated.resX, 1080);
      assert.equal(hydrated.resY, 1920);
      assert.equal(hydrated.scenes.length, 8, `Expected 8 hydrated shards, got ${hydrated.scenes.length}`);
      assert.equal(Object.keys(hydrated.beatToRenderedIndex || {}).length, 8);
    } finally {
      await fs.rm(tmpShards, { recursive: true, force: true }).catch(() => {});
    }

    // Also verify 4-way frame-range sub-sharding (8 scenes x 4 slices = 32 artifacts -> 8 scenes x 24 sorted frames!)
    const tmpSplitShards = await fs.mkdtemp(path.join(os.tmpdir(), "nur_split_shards_test_"));
    try {
      const slices: Array<[number, number]> = [
        [1, 6],
        [7, 12],
        [13, 18],
        [19, 24],
      ];
      for (let i = 0; i < 8; i++) {
        for (const [fStart, fEnd] of slices) {
          const tag = `shard_${String(i).padStart(2, "0")}_f${String(fStart).padStart(2, "0")}-${String(fEnd).padStart(2, "0")}`;
          const sDir = path.join(tmpSplitShards, tag);
          const fDir = path.join(sDir, `scene_${String(i).padStart(2, "0")}`);
          await fs.mkdir(fDir, { recursive: true });
          for (let f = fStart; f <= fEnd; f++) {
            await fs.writeFile(
              path.join(fDir, `frame_${String(f).padStart(4, "0")}.png`),
              Buffer.from([137, 80, 78, 71]),
            );
          }
          await fs.writeFile(
            path.join(sDir, `${tag}_out.json`),
            JSON.stringify({
              resX: 1080,
              resY: 1920,
              shardIndex: i,
              frameStart: fStart,
              frameEnd: fEnd,
              scenes: [
                {
                  index: i,
                  storyScene: "story_sanctuary_gate_opening",
                  framesDir: `/nonexistent_runner_path/${tag}/scene_${String(i).padStart(2, "0")}`,
                  frameCount: fEnd - fStart + 1,
                  frameStart: fStart,
                  frameEnd: fEnd,
                  nativeWidth: 1080,
                  nativeHeight: 1920,
                  native3DCharacter: true,
                },
              ],
            }),
          );
        }
      }
      const merged = await hydratePreRenderedBlenderShards(tmpSplitShards);
      assert.equal(merged.scenes.length, 8, `Expected 8 merged scenes from 32 sub-shards, got ${merged.scenes.length}`);
      for (const sc of merged.scenes) {
        assert.equal(
          sc.frameFiles?.length,
          24,
          `Scene #${sc.index} expected 24 merged frames, got ${sc.frameFiles?.length}`,
        );
        assert.ok(sc.frameFiles![0].endsWith("frame_0001.png"), "First merged frame must be frame_0001.png");
        assert.ok(sc.frameFiles![23].endsWith("frame_0024.png"), "Last merged frame must be frame_0024.png");
      }
    } finally {
      await fs.rm(tmpSplitShards, { recursive: true, force: true }).catch(() => {});
    }

    const storyPy = await fs.readFile(path.resolve(process.cwd(), "scripts/blender_3d_story_animator.py"), "utf-8");
    assert.ok(storyPy.includes("--frame-start") && storyPy.includes("--frame-end"), "Story animator must support --frame-start/--frame-end sub-sharding");

    const rendererSrc = await fs.readFile(path.resolve(process.cwd(), "src/lib/motion-graphics-renderer.ts"), "utf-8");
    assert.ok(
      rendererSrc.includes("const allowCrossFade = !lockExact1To1Projection && !sameSequence"),
      "Native 1080p 3D shots must use crisp hard cuts instead of semi-transparent dissolve ghosting",
    );

    const wfSrc = await fs.readFile(path.resolve(process.cwd(), ".github/workflows/nur-autopilot-24x7.yml"), "utf-8");
    assert.ok(wfSrc.includes("prepare-plan:"), "Workflow missing prepare-plan job");
    assert.ok(wfSrc.includes("render-3d-shard:"), "Workflow missing render-3d-shard matrix job");
    assert.ok(/max-parallel:\s*(8|16|20)/.test(wfSrc), "Workflow missing >=8-way parallelism");
    assert.ok(wfSrc.includes('BLENDER_SHARD_FRAME_SPLITS: "4"'), "Workflow must configure 4-way frame sub-sharding");
    assert.ok(wfSrc.includes('BLENDER_REQUIRE_MATRIX_SHARDS: "true"'), "Stage 3 must fail fast on empty/incomplete matrix shards");
    assert.ok(wfSrc.includes("assemble-qa-publish:"), "Workflow missing assemble-qa-publish job");
    assert.ok(wfSrc.includes('BLENDER_STORY_WIDTH: "1080"'), "Workflow must render native 1080 width");
    assert.ok(
      wfSrc.includes('BLENDER_STORY_SAMPLES: "28"') || wfSrc.includes('BLENDER_STORY_SAMPLES: "36"'),
      "Workflow must render at >= 28 Cycles samples",
    );
    assert.ok(
      wfSrc.includes('BLENDER_STORY_FRAMES: "24"') || wfSrc.includes('BLENDER_STORY_FRAMES: "48"'),
      "Workflow must render >= 24 native lossless PNG frames per shard",
    );
    assert.ok(wfSrc.includes("nur-polyhaven-4k-v3"), "Workflow must cache 4K Poly Haven assets");
    assert.ok(wfSrc.includes("NUR_POLYHAVEN_CACHE_DIR"), "Workflow must decouple Poly Haven cache from studio state");
    assert.ok(wfSrc.includes("TIKTOK_UPLOAD_TIMEOUT_SEC"), "Workflow must bound TikTok Playwright upload timeout");
    assert.ok(wfSrc.includes("Prune heavy media"), "Workflow must prune heavy MP4s before saving nur-studio-state");
  });

  // 8. Stage 3 Determinism, Reliability & 3D Clipping Regression Guards
  await check("Stage 3 preserves prepared storyboard, fixes mutateStudioJobs cleanup, and remaps 3D character QA defects", async () => {
    const renderFnSrc = await fs.readFile(path.resolve(process.cwd(), "src/lib/render.functions.ts"), "utf-8");
    assert.ok(
      renderFnSrc.includes("forceReuseStoryboard: Boolean(data?._preparedShardStoryboard && data?.forceReuseStoryboard)"),
      "startServerRenderJobDirect must NOT clobber forceReuseStoryboard for Stage 1 prepared shard storyboards",
    );
    assert.ok(
      renderFnSrc.includes("NUR_DISABLE_SERVER_RECOVERY"),
      "scheduleServerMaintenance must honor NUR_DISABLE_SERVER_RECOVERY in one-shot CI runs",
    );

    const stageSrc = await fs.readFile(path.resolve(process.cwd(), "scripts/run-github-autopilot-stage.ts"), "utf-8");
    assert.ok(
      !stageSrc.includes("mutateStudioJobs((jobs)"),
      "run-github-autopilot-stage.ts must pass ({ jobs, save }) to mutateStudioJobs, never (jobs)",
    );
    assert.ok(
      stageSrc.includes("isTikTokDirectUploadBusy"),
      "Stage 3 polling loop must include publish grace window while TikTok upload is active",
    );

    const clipPlan = await buildInPlaceQaRepairPlan({
      jobId: "test_clip_1",
      currentTitle: "[Сура Ал-Анбия 21:83] Дуата на Айюб",
      jobData: { bulgarian: "Господи, сполетя ме беда, а Ти си Най-милосърдният.", visualMode: "meshy_blender_3d" },
      qaReport: {
        passed: false,
        score: 75,
        technicalPassed: true,
        visualPassed: false,
        resolution: "1080x1920",
        fps: 60,
        durationSec: 45,
        fileSizeBytes: 85_000_000,
        meanVolumeDb: -16,
        issues: ["3D дефект (mesh clipping): бялата долна дреха пробива през гърба на тъмното наметало на героя."],
        visualSummary: "Mesh clipping on back of cloak.",
        checkedAt: Date.now(),
      },
      attemptNumber: 1,
    });
    assert.equal(clipPlan.repairedJobData._qaAvoidNative3DCharacterShards, true);

    const charPy = await fs.readFile(path.resolve(process.cwd(), "scripts/blender_3d_pixar_character.py"), "utf-8");
    assert.ok(charPy.includes("def _spine_weights_at_z"), "Character rig must use unified lockstep spine weights");
    assert.ok(charPy.includes("def ghutrah_weight_fn"), "Ghutrah drape must share collar spine weights to eliminate back clipping");
  });

  console.log(`\n🎉 ALL ${passed} Cinema Ultra 3.0 verification checks PASSED!`);
}

runTests().catch((err) => {
  console.error("❌ Cinema Ultra 3.0 verification FAILED:", err);
  process.exit(1);
});
