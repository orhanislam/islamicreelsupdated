import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import util from "node:util";

const execFileAsync = util.promisify(execFile);

async function main() {
  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "nur_autopilot_engine_test_"));
  process.env.NUR_STUDIO_DATA_DIR = sandbox;
  process.env.NODE_ENV = "test";

  let passed = 0;
  async function test(name: string, fn: () => Promise<void> | void) {
    process.stdout.write(`  • ${name} ... `);
    await fn();
    passed++;
    console.log("OK");
  }

  try {
    console.log("=== Verifying Autopilot & Server Render New Engine Migration (Kids-Cinema + 3D Shaykh) ===\n");

    const autopilotMod = await import("../autopilot.functions");
    const renderMod = await import("../render.functions");
    const securityMod = await import("../api-security");

    // 1. Legacy kids_cinema server config migration -> Variant A Blender 4.2 Real 3D Engine 2.0
    await test("migrates legacy autopilot_config.json (kids_cinema) -> meshy_blender_3d + shaykh_3d_halal + blender3dEngineV2Migrated", async () => {
      const cfgPath = path.join(sandbox, "autopilot_config.json");
      fs.writeFileSync(
        cfgPath,
        JSON.stringify(
          {
            enabled: true,
            scheduleTimes: ["12:00", "17:30", "20:00"],
            prepareInAdvanceMinutes: 120,
            videosPerRun: 1,
            contentMode: "explained_mix",
            visualMode: "kids_cinema",
            kidsCinemaCharacters: "none",
            kidsCinemaStyle: "stylized_3d_pixar",
            cinema3dFilmEngineMigrated: true,
            totalAutopilotVideos: 14,
          },
          null,
          2,
        ),
        "utf-8",
      );

      const res = await autopilotMod.ensureAutopilotConfigMigratedOnDiskDirect();
      assert.equal(res.migrated, true);
      assert.equal(res.config.visualMode, "meshy_blender_3d");
      assert.equal(res.config.kidsCinemaCharacters, "shaykh_3d_halal");
      assert.equal(res.config.kidsCinemaStyle, "stylized_3d_pixar");
      assert.equal(res.config.blender3dEngineV2Migrated, true);

      const persisted = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
      assert.equal(persisted.visualMode, "meshy_blender_3d");
      assert.equal(persisted.kidsCinemaCharacters, "shaykh_3d_halal");
      assert.equal(persisted.kidsCinemaStyle, "stylized_3d_pixar");
      assert.equal(persisted.blender3dEngineV2Migrated, true);
    });

    // 2. Legacy pre-migration config without blender3dEngineV2Migrated migrates automatically to meshy_blender_3d
    await test("migrates legacy unmigrated config -> meshy_blender_3d + shaykh_3d_halal + blender3dEngineV2Migrated:true", async () => {
      const cfgPath = path.join(sandbox, "autopilot_config.json");
      fs.writeFileSync(
        cfgPath,
        JSON.stringify(
          {
            enabled: true,
            scheduleTimes: ["12:00", "17:30", "20:00"],
            visualMode: "kids_cinema",
            kidsCinemaMigrated: true,
            shaykh3dEngineMigrated: true,
            real3dSabrEngineMigrated: true,
            cinema3dFilmEngineMigrated: true,
            kidsCinemaCharacters: "none",
            kidsCinemaStyle: "stylized_3d_pixar",
          },
          null,
          2,
        ),
        "utf-8",
      );

      const res = await autopilotMod.ensureAutopilotConfigMigratedOnDiskDirect();
      assert.equal(res.migrated, true);
      assert.equal(res.config.visualMode, "meshy_blender_3d");
      assert.equal(res.config.kidsCinemaCharacters, "shaykh_3d_halal");
      assert.equal(res.config.blender3dEngineV2Migrated, true);

      const resolvedMode = await renderMod.resolveRequestedVisualModeEarly({});
      assert.equal(resolvedMode, "meshy_blender_3d");
    });

    // 3. Explicit user choices after migration + Zod schema support for all 7 styles
    await test("respects explicit user visualMode & characterMode overrides after migration + validates all 7 styles", async () => {
      for (const style of [
        "painterly_ghibli",
        "storybook_cartoon_saloon",
        "stylized_3d_pixar",
        "flat_vector_safideen",
        "sabr_3d_diorama",
        "safideen_velvet_gold",
        "auto_live_rotate",
      ] as const) {
        const parsed = securityMod.autopilotConfigUpdateSchema.parse({
          visualMode: "kids_cinema",
          kidsCinemaStyle: style,
          kidsCinemaCharacters: "none",
        });
        assert.equal(parsed.kidsCinemaStyle, style);
      }

      const updatedNone = await autopilotMod.writeAutopilotConfigDirect({
        kidsCinemaCharacters: "none",
      });
      assert.equal(updatedNone.kidsCinemaCharacters, "none");

      const updatedKidsExplicit = await autopilotMod.writeAutopilotConfigDirect({
        visualMode: "kids_cinema",
      });
      assert.equal(updatedKidsExplicit.visualMode, "kids_cinema");
      assert.equal((await autopilotMod.readAutopilotConfigDirect()).visualMode, "kids_cinema");

      const updatedPexels = await autopilotMod.writeAutopilotConfigDirect({
        visualMode: "pexels_broll",
      });
      assert.equal(updatedPexels.visualMode, "pexels_broll");

      // Restore recommended Variant A Autopilot engine for subsequent tests
      const restored = await autopilotMod.writeAutopilotConfigDirect({
        visualMode: "meshy_blender_3d",
        kidsCinemaCharacters: "shaykh_3d_halal",
        kidsCinemaStyle: "stylized_3d_pixar",
      });
      assert.equal(restored.visualMode, "meshy_blender_3d");
      assert.equal(restored.kidsCinemaCharacters, "shaykh_3d_halal");
      assert.equal(restored.blender3dEngineV2Migrated, true);
    });

    // 4. Boot-time upgrade of queued & future pre-rendered un-uploaded legacy Autopilot jobs -> Variant A
    await test("upgrades queued and future pre-rendered un-uploaded legacy Autopilot jobs on recovery while preserving schedule", async () => {
      const futurePublishMs = Date.now() + 90 * 60 * 1000; // +90 min in future
      const pastPublishedMs = Date.now() - 60 * 60 * 1000;
      const jobsPath = path.join(sandbox, "jobs.json");

      const mockJobs = [
        {
          id: "job_future_prerendered_legacy",
          title: "[Коран 13:28] Покоят на сърцата при споменаването на Аллах",
          status: "completed",
          isAutopilot: true,
          tiktokPublished: false,
          completedAt: Date.now() - 5 * 60 * 1000,
          scheduledPublishDate: "2026-12-08",
          scheduledPublishTime: "12:00",
          scheduledPublishAtMs: futurePublishMs,
          data: {
            isAutopilot: true,
            visualMode: "kids_cinema",
            bulgarian:
              "Онези които вярват и сърцата им се успокояват при споменаването на Аллах намират истински покой.",
          },
        },
        {
          id: "job_queued_legacy",
          title: "[Сахих Муслим] Силата на искрената дуа",
          status: "queued",
          isAutopilot: true,
          data: {
            isAutopilot: true,
            visualMode: "kids_cinema",
            kidsCinemaCharacters: "none",
            bulgarian: "Когато рабът вдигне ръце за дуа в нощта, Аллах чува всяка негова молба.",
          },
        },
        {
          id: "job_already_published_legacy",
          title: "Вече качено видео",
          status: "completed",
          isAutopilot: true,
          tiktokPublished: true,
          tiktokPublishedAt: pastPublishedMs,
          data: {
            isAutopilot: true,
            visualMode: "kids_cinema",
            bulgarian: "Това видео вече е публикувано и не трябва да се пипа.",
          },
        },
      ];
      fs.writeFileSync(jobsPath, JSON.stringify(mockJobs, null, 2), "utf-8");

      const rec = await renderMod.ensureRenderQueueRecoveredDirect({ resumeQueue: false });
      assert.equal(rec.upgradedLegacyCount, 2);

      const afterJobs = JSON.parse(fs.readFileSync(jobsPath, "utf-8"));
      const futureJob = afterJobs.find((j: any) => j.id === "job_future_prerendered_legacy");
      assert.equal(futureJob.status, "queued", "Future un-uploaded legacy job must be re-queued");
      assert.equal(futureJob.data.visualMode, "meshy_blender_3d");
      assert.equal(futureJob.data.kidsCinemaCharacters, "shaykh_3d_halal");
      assert.equal(futureJob.data._upgradedToBlender3dV2, true);
      assert.equal(
        futureJob.scheduledPublishAtMs,
        futurePublishMs,
        "Exact scheduled TikTok upload timestamp must be preserved",
      );

      const queuedJob = afterJobs.find((j: any) => j.id === "job_queued_legacy");
      assert.equal(queuedJob.status, "queued");
      assert.equal(queuedJob.data.visualMode, "meshy_blender_3d");
      assert.equal(queuedJob.data.kidsCinemaCharacters, "shaykh_3d_halal");
      assert.equal(queuedJob.data._upgradedToBlender3dV2, true);

      const publishedJob = afterJobs.find((j: any) => j.id === "job_already_published_legacy");
      assert.equal(publishedJob.status, "completed", "Already published job must remain untouched");
      assert.equal(publishedJob.data.visualMode, "kids_cinema");

      // Clean mock jobs file so background startup timer does not process synthetic recovery fixtures
      fs.writeFileSync(jobsPath, "[]", "utf-8");
    });

    // 5. Real End-to-End 1080x1920 MP4 Render Test with Kids-Cinema + 3D Salafi Halal Shaykh
    await test("renders a real 1080x1920 H.264 MP4 video with Kids-Cinema plates + 3D Salafi Halal Shaykh", async () => {
      const pipeline = await import("../kids-cinema-pipeline");
      const { planSalafiMotionStoryboard } = await import("../motion-graphics-director");
      const { renderMotionFrameToPngBuffer, renderMotionGraphicsVideoToMp4 } = await import(
        "../motion-graphics-renderer"
      );
      const sharp = (await import("sharp")).default;

      let ffmpegPath = "ffmpeg";
      try {
        const installerMod: any = await import("@ffmpeg-installer/ffmpeg");
        const installer = installerMod.default || installerMod;
        if (installer?.path) ffmpegPath = installer.path;
      } catch {}

      const script =
        "Когато вярващият чете Свещения Коран пред дървеното рахле у дома през нощта, сърцето му намира покой. А когато даде скрита садака на беден човек на улицата, Аллах умножава наградата.";
      const durationSec = 2.2;
      const words = script.split(/\s+/);
      const wordTimings = words.map((word, idx) => ({
        word,
        start: Number(((idx / words.length) * (durationSec - 0.2)).toFixed(3)),
        end: Number((((idx + 0.9) / words.length) * (durationSec - 0.2)).toFixed(3)),
      }));

      const preparedWithShaykh = await pipeline.prepareKidsCinemaPlates({
        jobId: "job_e2e_shaykh_mp4",
        title: "Покоят на Корана и скритата садака",
        script,
        styleMode: "sabr_3d_diorama",
        characterMode: "shaykh_3d_halal",
        durationSec,
        allowAi: false,
      });
      assert.equal(preparedWithShaykh.plan.characterMode, "shaykh_3d_halal");
      assert.equal(preparedWithShaykh.plan.styleMode, "sabr_3d_diorama");
      assert.ok(preparedWithShaykh.plates.length >= 1);

      const assetsWithShaykh = pipeline.finalizeKidsCinemaAssets({
        prepared: preparedWithShaykh,
        totalDurationSec: durationSec,
        wordTimings,
      });
      const assetsWithoutShaykh = {
        ...assetsWithShaykh,
        plan: { ...assetsWithShaykh.plan, characterMode: "none" as const },
      };

      const storyboard = await planSalafiMotionStoryboard({
        title: "Покоят на Корана и скритата садака",
        artEngine: "live_tiktok_cinema",
        skipAi: true,
        skipLiveAgents: true,
        totalDurationSec: durationSec,
        segments: [{ text: script, duration: durationSec }],
        wordTimings,
      } as any);

      // Verify 3D Shaykh character layer visibly renders into the 1080x1920 Kids-Cinema frame
      const pngWithShaykh = await renderMotionFrameToPngBuffer(storyboard, 1.0, {
        kidsCinema: assetsWithShaykh,
        wordTimings,
      });
      const pngNoShaykh = await renderMotionFrameToPngBuffer(storyboard, 1.0, {
        kidsCinema: assetsWithoutShaykh,
        wordTimings,
      });
      const rawWith = await sharp(pngWithShaykh).raw().toBuffer();
      const rawWithout = await sharp(pngNoShaykh).raw().toBuffer();
      let changedPixels = 0;
      for (let i = 0; i < rawWith.length; i += 4) {
        const delta =
          Math.abs(rawWith[i] - rawWithout[i]) +
          Math.abs(rawWith[i + 1] - rawWithout[i + 1]) +
          Math.abs(rawWith[i + 2] - rawWithout[i + 2]);
        if (delta > 18) changedPixels++;
      }
      assert.ok(
        changedPixels > 8000,
        `Expected 3D Salafi Shaykh + props to alter >8000 pixels on 1080x1920 frame (got ${changedPixels})`,
      );

      // Synthesize a clean silent MP3 track for the real FFmpeg muxed MP4 test
      const audioPath = path.join(sandbox, "e2e_voice.mp3");
      const mp4OutPath = path.join(sandbox, "e2e_shaykh_kids_cinema.mp4");
      await execFileAsync(ffmpegPath, [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "anullsrc=r=44100:cl=stereo",
        "-t",
        String(durationSec),
        "-c:a",
        "libmp3lame",
        "-q:a",
        "4",
        audioPath,
      ]);

      await renderMotionGraphicsVideoToMp4({
        plan: storyboard,
        outputPath: mp4OutPath,
        ffmpegPath,
        audioPath,
        wordTimings,
        kidsCinema: assetsWithShaykh,
        titleText: "КОРАН 13:28 • ПОКОЯТ НА СЪРЦАТА",
        brandHandle: "@orhan.islam",
        encodeMode: "master_final",
        exactDurationSec: durationSec,
      });

      const stat = fs.statSync(mp4OutPath);
      assert.ok(stat.size > 60_000, `Expected MP4 > 60 KB, got ${stat.size} bytes`);

      // Inspect MP4 container streams & decode an actual frame at t=1.0s via bundled ffmpegPath
      const decodedFramePath = path.join(sandbox, "decoded_mp4_frame.png");
      const { stderr: ffmpegProbeStderr } = await execFileAsync(ffmpegPath, [
        "-y",
        "-ss",
        "00:00:01.00",
        "-i",
        mp4OutPath,
        "-frames:v",
        "1",
        decodedFramePath,
      ]);

      assert.match(ffmpegProbeStderr, /Video:\s*h264/i, "MP4 must contain H.264 video stream");
      assert.match(ffmpegProbeStderr, /1080x1920/, "MP4 video resolution must be 1080x1920");
      assert.match(ffmpegProbeStderr, /\b60\s*(?:fps|tbr)\b/i, "MP4 master must be 60fps");

      const decodedMeta = await sharp(decodedFramePath).metadata();
      assert.equal(decodedMeta.width, 1080);
      assert.equal(decodedMeta.height, 1920);

      if (process.env.SAVE_SHOWCASE_FRAME_PATH) {
        fs.copyFileSync(decodedFramePath, process.env.SAVE_SHOWCASE_FRAME_PATH);
      }
    });

    console.log(`\n✅ ALL ${passed} AUTOPILOT NEW ENGINE MIGRATION & E2E MP4 RENDER CHECKS PASSED!`);
  } finally {
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\n❌ Verification failed:", err);
    process.exit(1);
  });
