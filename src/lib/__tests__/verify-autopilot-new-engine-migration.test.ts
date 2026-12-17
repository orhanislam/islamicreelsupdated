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
  delete process.env.NUR_ALLOW_LEGACY_3D;

  let passed = 0;
  async function test(name: string, fn: () => Promise<void> | void) {
    process.stdout.write(`  • ${name} ... `);
    await fn();
    passed++;
    console.log("OK");
  }

  try {
    console.log("=== Verifying Autopilot & Server Render Pure 2D Sabr Cinema Engine Migration ===\n");

    const autopilotMod = await import("../autopilot.functions");
    const renderMod = await import("../render.functions");
    const securityMod = await import("../api-security");

    // 1. Legacy meshy_blender_3d server config migration -> Pure 2D Sabr Cinema (sabr_stories_2d)
    await test("migrates legacy autopilot_config.json (meshy_blender_3d + shaykh_3d_halal) -> sabr_stories_2d + faceless_silhouettes + flat_vector_safideen + pure2dSabrEngineMigrated", async () => {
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
            visualMode: "meshy_blender_3d",
            kidsCinemaCharacters: "shaykh_3d_halal",
            kidsCinemaStyle: "stylized_3d_pixar",
            kidsCinemaMigrated: true,
            shaykh3dEngineMigrated: true,
            real3dSabrEngineMigrated: true,
            cinema3dFilmEngineMigrated: true,
            blender3dEngineV2Migrated: true,
            totalAutopilotVideos: 14,
          },
          null,
          2,
        ),
        "utf-8",
      );

      const res = await autopilotMod.ensureAutopilotConfigMigratedOnDiskDirect();
      assert.equal(res.migrated, true);
      assert.equal(res.config.visualMode, "sabr_stories_2d");
      assert.equal(res.config.kidsCinemaCharacters, "faceless_silhouettes");
      assert.equal(res.config.kidsCinemaStyle, "flat_vector_safideen");
      assert.equal(res.config.pure2dSabrEngineMigrated, true);

      const persisted = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
      assert.equal(persisted.visualMode, "sabr_stories_2d");
      assert.equal(persisted.kidsCinemaCharacters, "faceless_silhouettes");
      assert.equal(persisted.kidsCinemaStyle, "flat_vector_safideen");
      assert.equal(persisted.pure2dSabrEngineMigrated, true);
    });

    // 2. Legacy ai_cinema_film config without pure2dSabrEngineMigrated migrates automatically + legacy 3D requests coerce to sabr_stories_2d
    await test("migrates legacy ai_cinema_film config -> sabr_stories_2d & coerces legacy 3D resolveRequestedVisualModeEarly calls", async () => {
      const cfgPath = path.join(sandbox, "autopilot_config.json");
      fs.writeFileSync(
        cfgPath,
        JSON.stringify(
          {
            enabled: true,
            scheduleTimes: ["12:00", "17:30", "20:00"],
            visualMode: "ai_cinema_film",
            kidsCinemaMigrated: true,
            shaykh3dEngineMigrated: true,
            real3dSabrEngineMigrated: true,
            cinema3dFilmEngineMigrated: true,
            blender3dEngineV2Migrated: true,
            kidsCinemaCharacters: "shaykh_3d_halal",
            kidsCinemaStyle: "sabr_3d_diorama",
          },
          null,
          2,
        ),
        "utf-8",
      );

      const res = await autopilotMod.ensureAutopilotConfigMigratedOnDiskDirect();
      assert.equal(res.migrated, true);
      assert.equal(res.config.visualMode, "sabr_stories_2d");
      assert.equal(res.config.kidsCinemaCharacters, "faceless_silhouettes");
      assert.equal(res.config.kidsCinemaStyle, "flat_vector_safideen");
      assert.equal(res.config.pure2dSabrEngineMigrated, true);

      assert.equal(await renderMod.resolveRequestedVisualModeEarly({}), "sabr_stories_2d");
      assert.equal(
        await renderMod.resolveRequestedVisualModeEarly({ visualMode: "meshy_blender_3d" }),
        "sabr_stories_2d",
      );
      assert.equal(
        await renderMod.resolveRequestedVisualModeEarly({ visualMode: "ai_cinema_film" }),
        "sabr_stories_2d",
      );
    });

    // 3. Explicit user choices after migration + Zod schema support for sabr_stories_2d and all styles
    await test("respects explicit user visualMode & characterMode overrides after migration + validates sabr_stories_2d & styles", async () => {
      for (const style of [
        "flat_vector_safideen",
        "storybook_cartoon_saloon",
        "painterly_ghibli",
        "safideen_velvet_gold",
        "auto_live_rotate",
        "stylized_3d_pixar",
        "sabr_3d_diorama",
      ] as const) {
        const parsed = securityMod.autopilotConfigUpdateSchema.parse({
          visualMode: "sabr_stories_2d",
          kidsCinemaStyle: style,
          kidsCinemaCharacters: "faceless_silhouettes",
        });
        assert.equal(parsed.visualMode, "sabr_stories_2d");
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

      // Restore recommended Pure 2D Sabr Cinema Autopilot engine for subsequent tests
      const restored = await autopilotMod.writeAutopilotConfigDirect({
        visualMode: "sabr_stories_2d",
        kidsCinemaCharacters: "faceless_silhouettes",
        kidsCinemaStyle: "flat_vector_safideen",
      });
      assert.equal(restored.visualMode, "sabr_stories_2d");
      assert.equal(restored.kidsCinemaCharacters, "faceless_silhouettes");
      assert.equal(restored.kidsCinemaStyle, "flat_vector_safideen");
      assert.equal(restored.pure2dSabrEngineMigrated, true);
    });

    // 4. Boot-time recovery migrates queued & interrupted legacy 3D jobs -> Pure 2D sabr_stories_2d while leaving completed jobs untouched
    await test("migrates queued & interrupted legacy 3D jobs on recovery to sabr_stories_2d + faceless_silhouettes", async () => {
      const futurePublishMs = Date.now() + 90 * 60 * 1000;
      const pastPublishedMs = Date.now() - 60 * 60 * 1000;
      const jobsPath = path.join(sandbox, "jobs.json");

      const mockJobs = [
        {
          id: "job_queued_legacy_blender",
          title: "[Сахих Муслим] Силата на искрената дуа",
          status: "queued",
          isAutopilot: true,
          scheduledPublishAtMs: futurePublishMs,
          data: {
            isAutopilot: true,
            visualMode: "meshy_blender_3d",
            kidsCinemaCharacters: "shaykh_3d_halal",
            kidsCinemaStyle: "stylized_3d_pixar",
            bulgarian: "Когато рабът вдигне ръце за дуа в нощта, Аллах чува всяка негова молба.",
          },
        },
        {
          id: "job_interrupted_legacy_cinema",
          title: "[Коран 13:28] Покоят на сърцата при споменаването на Аллах",
          status: "rendering",
          isAutopilot: true,
          data: {
            isAutopilot: true,
            visualMode: "ai_cinema_film",
            kidsCinemaCharacters: "shaykh_3d_halal",
            bulgarian:
              "Онези които вярват и сърцата им се успокояват при споменаването на Аллах намират истински покой.",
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
            visualMode: "meshy_blender_3d",
            bulgarian: "Това видео вече е публикувано и не трябва да се пипа.",
          },
        },
      ];
      fs.writeFileSync(jobsPath, JSON.stringify(mockJobs, null, 2), "utf-8");

      const rec = await renderMod.ensureRenderQueueRecoveredDirect({ resumeQueue: false });
      assert.equal(rec.upgradedLegacyCount, 2);
      assert.equal(rec.recoveredCount, 1);

      const afterJobs = JSON.parse(fs.readFileSync(jobsPath, "utf-8"));
      const queuedJob = afterJobs.find((j: any) => j.id === "job_queued_legacy_blender");
      assert.equal(queuedJob.status, "queued");
      assert.equal(queuedJob.data.visualMode, "sabr_stories_2d");
      assert.equal(queuedJob.data.kidsCinemaCharacters, "faceless_silhouettes");
      assert.equal(queuedJob.data.kidsCinemaStyle, "flat_vector_safideen");
      assert.equal(queuedJob.data._migratedToPure2DSabr, true);
      assert.equal(
        queuedJob.scheduledPublishAtMs,
        futurePublishMs,
        "Exact scheduled TikTok upload timestamp must be preserved",
      );

      const interruptedJob = afterJobs.find((j: any) => j.id === "job_interrupted_legacy_cinema");
      assert.equal(interruptedJob.status, "queued", "Interrupted rendering job must be re-queued");
      assert.equal(interruptedJob.data.visualMode, "sabr_stories_2d");
      assert.equal(interruptedJob.data.kidsCinemaCharacters, "faceless_silhouettes");
      assert.equal(interruptedJob.data._migratedToPure2DSabr, true);

      const publishedJob = afterJobs.find((j: any) => j.id === "job_already_published_legacy");
      assert.equal(publishedJob.status, "completed", "Already published job must remain untouched");
      assert.equal(publishedJob.data.visualMode, "meshy_blender_3d");

      // Clean mock jobs file so background startup timer does not process synthetic recovery fixtures
      fs.writeFileSync(jobsPath, "[]", "utf-8");
    });

    // 5. Real End-to-End 1080x1920 H.264 60fps MP4 Render Test (Pure 2D Flat Vector + Faceless Silhouettes)
    await test("renders a real 1080x1920 H.264 60fps MP4 video in Pure 2D mode (flat_vector_safideen + faceless_silhouettes)", async () => {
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
        "Когато вярващият чете Свещения Коран у дома през нощта, сърцето му намира покой. А когато прояви търпение в бурята, Аллах му отваря врата към светлината.";
      const durationSec = 2.2;
      const words = script.split(/\s+/);
      const wordTimings = words.map((word, idx) => ({
        word,
        start: Number(((idx / words.length) * (durationSec - 0.2)).toFixed(3)),
        end: Number((((idx + 0.9) / words.length) * (durationSec - 0.2)).toFixed(3)),
      }));

      const prepared2D = await pipeline.prepareKidsCinemaPlates({
        jobId: "job_e2e_pure2d_mp4",
        title: "Покоят на Корана и силата на сабър",
        script,
        styleMode: "flat_vector_safideen",
        characterMode: "faceless_silhouettes",
        durationSec,
        allowAi: false,
      });
      assert.equal(prepared2D.plan.characterMode, "faceless_silhouettes");
      assert.equal(prepared2D.plan.styleMode, "flat_vector_safideen");
      assert.ok(prepared2D.plates.length >= 1);

      const assets2D = pipeline.finalizeKidsCinemaAssets({
        prepared: prepared2D,
        totalDurationSec: durationSec,
        wordTimings,
      });

      const storyboard = await planSalafiMotionStoryboard({
        title: "Покоят на Корана и силата на сабър",
        artEngine: "live_tiktok_cinema",
        skipAi: true,
        skipLiveAgents: true,
        totalDurationSec: durationSec,
        segments: [{ text: script, duration: durationSec }],
        wordTimings,
      } as any);

      const pngFrame = await renderMotionFrameToPngBuffer(storyboard, 1.0, {
        kidsCinema: assets2D,
        wordTimings,
      });
      const pngMeta = await sharp(pngFrame).metadata();
      assert.equal(pngMeta.width, 1080);
      assert.equal(pngMeta.height, 1920);

      // Synthesize a clean silent MP3 track for the real FFmpeg muxed MP4 test
      const audioPath = path.join(sandbox, "e2e_voice.mp3");
      const mp4OutPath = path.join(sandbox, "e2e_sabr_2d.mp4");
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
        kidsCinema: assets2D,
        titleText: "КОРАН 13:28 • ПОКОЯТ НА СЪРЦАТА",
        brandHandle: "@orhan.islam",
        encodeMode: "master_final",
        exactDurationSec: durationSec,
      });

      const stat = fs.statSync(mp4OutPath);
      assert.ok(stat.size > 60_000, `Expected MP4 > 60 KB, got ${stat.size} bytes`);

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

    // 6. Midnight Rollover & Delayed GitHub Cron Protection Regression Test (00:48 BG vs 21:00 BG)
    await test("prevents post-midnight delayed cron double-uploads and auto-heals poisoned future slot keys", () => {
      const {
        getBulgarianTime,
        resolveAutopilotSlotTargetDate,
        findActiveGitHubAutopilotSlot,
        evaluateAutopilotScheduleTrigger,
        pruneImpossibleFutureSlotKeys,
      } = autopilotMod;

      // Exact incident reproduction: 2026-12-17T22:48:00Z = 2026-12-18 00:48 EET (Sofia)
      const bgAfterMidnight = getBulgarianTime(new Date("2026-12-17T22:48:00Z"));
      assert.equal(bgAfterMidnight.dateKey, "2026-12-18");
      assert.equal(bgAfterMidnight.timeHm, "00:48");

      // Previous-evening slot 21:00 checked at 00:48 MUST resolve to YESTERDAY (2026-12-17), NEVER tomorrow (2026-12-18)!
      const postMidnightTarget = resolveAutopilotSlotTargetDate(bgAfterMidnight, "21:00", 25);
      assert.equal(postMidnightTarget.isCrossMidnightPost, true);
      assert.equal(postMidnightTarget.isCrossMidnightPrep, false);
      assert.equal(postMidnightTarget.targetDateKey, "2026-12-17");

      // And findActiveGitHubAutopilotSlot MUST reject 00:48 BG (228 min after 21:00 > 75 min window) even if doneSet is empty!
      const matchEmptyDone = findActiveGitHubAutopilotSlot({
        bgTime: bgAfterMidnight,
        scheduleTimes: ["11:00", "21:00"],
        doneSet: new Set<string>(),
      });
      assert.equal(matchEmptyDone, undefined, "Delayed 00:48 BG cron must NEVER trigger 21:00 slot");

      // Cross-midnight post-window (00:15 BG vs 23:30 slot, +45m) MUST resolve to yesterday and skip if yesterday ran
      const bg0015 = getBulgarianTime(new Date("2026-12-17T22:15:00Z"));
      const lateEval = evaluateAutopilotScheduleTrigger({
        bgNow: bg0015,
        scheduleTimes: ["23:30"],
        advanceMinutes: 60,
        completedSlots: ["2026-12-17_slot_23:30"],
      });
      assert.equal(lateEval, null, "Already-completed 23:30 slot from yesterday must not re-fire at 00:15");

      // Pre-midnight prep for 00:00 slot (23:05 on Nov 28 -> target Nov 29) MUST continue working
      const bg2305 = getBulgarianTime(new Date("2026-11-28T21:05:00Z"));
      const prepMidnight = resolveAutopilotSlotTargetDate(bg2305, "00:00", 60);
      assert.equal(prepMidnight.isCrossMidnightPrep, true);
      assert.equal(prepMidnight.isCrossMidnightPost, false);
      assert.equal(prepMidnight.targetDateKey, "2026-11-29");

      // Self-healing: at 10:40 BG on Dec 18, poisoned future slot 2026-12-18_slot_21:00 is pruned while valid 11:00 stays
      const bgMorning = getBulgarianTime(new Date("2026-12-18T08:40:00Z")); // 10:40 EET
      const cleaned = pruneImpossibleFutureSlotKeys(
        ["2026-12-17_slot_21:00", "2026-12-18_slot_11:00", "2026-12-18_slot_21:00", "2026-12-18_prep_21:00", "2026-12-18_21:00"],
        bgMorning,
        150,
      );
      assert.deepEqual(cleaned.kept, ["2026-12-17_slot_21:00", "2026-12-18_slot_11:00"]);
      assert.deepEqual(cleaned.pruned, ["2026-12-18_slot_21:00", "2026-12-18_prep_21:00", "2026-12-18_21:00"]);

      // Normal on-time 20:40 BG trigger for 21:00 slot matches 2026-12-18_slot_21:00 cleanly
      const bgEvening = getBulgarianTime(new Date("2026-12-18T18:40:00Z")); // 20:40 EET
      const matchEvening = findActiveGitHubAutopilotSlot({
        bgTime: bgEvening,
        scheduleTimes: ["11:00", "21:00"],
        doneSet: new Set<string>(["2026-12-17_slot_21:00", "2026-12-18_slot_11:00"]),
      });
      assert.ok(matchEvening);
      assert.equal(matchEvening.slot, "21:00");
      assert.equal(matchEvening.canonicalKey, "2026-12-18_slot_21:00");
    });

    console.log(`\n✅ ALL ${passed} PURE 2D SABR ENGINE MIGRATION & E2E MP4 RENDER CHECKS PASSED!`);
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
