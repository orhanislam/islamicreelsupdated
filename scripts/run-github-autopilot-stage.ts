#!/usr/bin/env npx tsx
/**
 * NUR STUDIO — 3-STAGE DISTRIBUTED 8-WAY PARALLEL GITHUB ACTIONS RENDER MATRIX RUNNER
 *
 * Stages:
 *   1. `--stage=prepare`:
 *      - Fast 3-second Europe/Sofia schedule gate (`SHOULD_RUN=true|false`)
 *      - For `meshy_blender_3d` (count=1, no Cloud GPU Worker): generates script, TTS, Whisper timings,
 *        storyboard & exports `story_manifest_in.json` + `prepared_job.json` + `prepared_audio.mp3`
 *        into `./prepared_plan/` and outputs `USE_SHARD_MATRIX=true`, `SHARDS_JSON=[0,1,...,7]`.
 *      - For GPU Worker, `ai_cinema_film`, `kids_cinema`, or count > 1: outputs `USE_SHARD_MATRIX=false`
 *        so Stage 3 runs the unified `scripts/run-github-autopilot.ts` directly.
 *   2. `--stage=render-shard --shard-index=N`:
 *      - Renders ONLY scene shard #N in native 1080×1920 @ 36spp / 48 lossless PNG frames (24fps)
 *        on a dedicated 4-vCPU runner (`max-parallel: 8`, $0/month on GitHub Actions!).
 *   3. `--stage=assemble`:
 *      - Merges all 8 pre-rendered 1080×1920 PNG shards (`BLENDER_PRERENDERED_SHARDS_DIR=./shards_merged`),
 *        composites the exact 1:1 zero-blur 1080p60 master MP4, runs Full-HD Sharpness + Anti-Ghosting +
 *        1080p Vision QA (+ in-place self-healing if needed), publishes to TikTok, and exports `./autopilot_artifacts/`.
 */
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";

function parseArg(flag: string): string | undefined {
  const eq = process.argv.find((a) => a.startsWith(`${flag}=`));
  if (eq) return eq.slice(flag.length + 1);
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return undefined;
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function writeGitHubOutput(key: string, val: string) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) {
    console.log(`[github-output] ${key}=${val}`);
    return;
  }
  await fs.appendFile(outPath, `${key}=${val}\n`, "utf-8").catch(() => {});
}

async function runPrepareStage() {
  const triggerMode =
    (process.env.TRIGGER_MODE || "manual").trim().toLowerCase() === "schedule" ? "schedule" : "manual";

  const requestedAiTier = (
    process.env.INPUT_AI_TIER ||
    process.env.VAR_AUTOPILOT_AI_TIER ||
    process.env.AI_QUALITY_TIER ||
    ""
  )
    .trim()
    .toUpperCase();
  if (
    requestedAiTier === "CARBON_ORCHESTRATOR" ||
    requestedAiTier === "MAX_FREE_NO_EXTRA" ||
    requestedAiTier === "ULTRA_PAID_PRO"
  ) {
    process.env.AI_QUALITY_TIER = requestedAiTier;
  }

  const { ensureEphemeralContainerBootHydrationDirect, mutateStudioJobs } = await import(
    "../src/lib/studio-db"
  );
  const {
    ensureAutopilotConfigMigratedOnDiskDirect,
    getBulgarianTime,
    resolveAutopilotSlotTargetDate,
    runAutopilotCycleDirect,
    writeAutopilotConfigDirect,
  } = await import("../src/lib/autopilot.functions");
  const { listServerRenderJobsDirect } = await import("../src/lib/render.functions");

  await ensureEphemeralContainerBootHydrationDirect();
  const { config: initialCfg } = await ensureAutopilotConfigMigratedOnDiskDirect();

  const envEnabledRaw = (process.env.VAR_AUTOPILOT_ENABLED || "").trim().toLowerCase();
  const envScheduleRaw = (process.env.VAR_AUTOPILOT_SCHEDULE_TIMES || "").trim();
  const envScheduleList = envScheduleRaw
    ? envScheduleRaw
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter((s) => /^\d{2}:\d{2}$/.test(s))
    : null;

  // 1. Fast Schedule Gate
  const bgNow = getBulgarianTime();
  let matchedSlot: string | undefined;
  let matchedCanonicalKey: string | undefined;
  let matchedPrepSlotKey: string | undefined;
  let matchedPostSlotKey: string | undefined;

  if (triggerMode === "schedule") {
    const effectiveEnabled =
      envEnabledRaw === "true" || envEnabledRaw === "false" ? envEnabledRaw === "true" : initialCfg.enabled;
    if (!effectiveEnabled) {
      console.log("⏸️ Автопилотът е изключен (AUTOPILOT_ENABLED=false) -> SHOULD_RUN=false");
      await writeGitHubOutput("SHOULD_RUN", "false");
      await writeGitHubOutput("USE_SHARD_MATRIX", "false");
      await writeGitHubOutput("SHARDS_JSON", "[]");
      return;
    }

    const effectiveTimes = envScheduleList && envScheduleList.length > 0 ? envScheduleList : initialCfg.scheduleTimes;
    const doneSet = new Set<string>(initialCfg.completedScheduleSlots || []);
    if (initialCfg.lastRunScheduleSlot) doneSet.add(initialCfg.lastRunScheduleSlot);

    for (const slot of effectiveTimes) {
      const [sH, sM] = slot.split(":").map(Number);
      if (Number.isNaN(sH) || Number.isNaN(sM)) continue;
      const slotMin = sH * 60 + sM;
      let signedDiff = bgNow.totalMinutes - slotMin;
      if (signedDiff > 720) signedDiff -= 1440;
      if (signedDiff < -720) signedDiff += 1440;

      const { targetDateKey, prepSlotKey, postSlotKey } = resolveAutopilotSlotTargetDate(bgNow, slot, 35);
      const canonicalKey = `${targetDateKey}_slot_${slot}`;
      if (doneSet.has(canonicalKey) || doneSet.has(prepSlotKey) || doneSet.has(postSlotKey)) continue;
      if (signedDiff >= -35 && signedDiff <= 35) {
        matchedSlot = slot;
        matchedCanonicalKey = canonicalKey;
        matchedPrepSlotKey = prepSlotKey;
        matchedPostSlotKey = postSlotKey;
        break;
      }
    }

    if (!matchedSlot) {
      console.log(
        `⏱️ Извън часовите прозорци (${bgNow.timeHm} ч., график: ${effectiveTimes.join(", ")}) -> SHOULD_RUN=false`,
      );
      await writeGitHubOutput("SHOULD_RUN", "false");
      await writeGitHubOutput("USE_SHARD_MATRIX", "false");
      await writeGitHubOutput("SHARDS_JSON", "[]");
      return;
    }
    console.log(`⏰ Активен БГ слот (${bgNow.timeHm} ≈ ${matchedSlot}) -> SHOULD_RUN=true`);
  } else {
    console.log(`⚡ Manual trigger detected -> SHOULD_RUN=true`);
  }

  // 2. Resolve Visual Engine & Matrix Eligibility
  const inputTopic = (process.env.INPUT_TOPIC || "").trim() || undefined;
  const inputContentMode = (process.env.INPUT_CONTENT_MODE || "").trim() as any;
  const inputVisualMode = (process.env.INPUT_VISUAL_MODE || process.env.VAR_AUTOPILOT_VISUAL_MODE || "").trim() as any;
  const inputCharacters = (process.env.INPUT_CHARACTERS || process.env.VAR_AUTOPILOT_CHARACTERS || "").trim() as any;
  const inputStyle = (process.env.INPUT_STYLE || process.env.VAR_AUTOPILOT_STYLE || "").trim() as any;
  const resolvedAiTier = (
    requestedAiTier === "CARBON_ORCHESTRATOR" ||
    requestedAiTier === "MAX_FREE_NO_EXTRA" ||
    requestedAiTier === "ULTRA_PAID_PRO"
      ? requestedAiTier
      : initialCfg.aiQualityTier || "CARBON_ORCHESTRATOR"
  ) as "CARBON_ORCHESTRATOR" | "MAX_FREE_NO_EXTRA" | "ULTRA_PAID_PRO";
  process.env.AI_QUALITY_TIER = resolvedAiTier;

  const effectiveVisualMode = inputVisualMode || initialCfg.visualMode || "meshy_blender_3d";
  const inputCount = Math.min(3, Math.max(1, Number(process.env.INPUT_COUNT) || initialCfg.videosPerRun || 1));
  const effectiveCount = triggerMode === "manual" ? inputCount : initialCfg.videosPerRun || 1;
  const hasGpuWorker = Boolean((process.env.BLENDER_GPU_WORKER_URL || "").trim());

  const useShardMatrix =
    effectiveVisualMode === "meshy_blender_3d" &&
    effectiveCount === 1 &&
    !hasGpuWorker &&
    process.env.DISABLE_BLENDER_SHARD_MATRIX !== "true";

  await writeGitHubOutput("SHOULD_RUN", "true");
  await writeGitHubOutput("RESOLVED_VISUAL_MODE", effectiveVisualMode);

  if (!useShardMatrix) {
    console.log(
      `ℹ️ Single-runner path selected (visualMode=${effectiveVisualMode}, count=${effectiveCount}, gpuWorker=${hasGpuWorker}) -> USE_SHARD_MATRIX=false`,
    );
    await writeGitHubOutput("USE_SHARD_MATRIX", "false");
    await writeGitHubOutput("SHARDS_JSON", "[]");
    return;
  }

  // 3. Stage 1 Prepare: generate Script, TTS, Whisper alignment, Storyboard & 8-Shard Manifest!
  console.log("🎬 [Stage 1: Prepare] Generating script, voiceover, Whisper alignment & 8-way Blender 4.2 Ultra 3.0 shard manifests...");
  await mutateStudioJobs(async ({ jobs, save }) => {
    let changed = false;
    for (const j of jobs) {
      if (j && (j.status === "queued" || j.status === "rendering")) {
        j.status = "error";
        j.error = "Cleared stale interrupted job from previous CI cache";
        changed = true;
      }
    }
    if (changed) await save(jobs, { reason: "ci_stage1_clear_stale_jobs", skipEvent: true });
  }).catch((err) => {
    console.warn("[Stage 1: Cleanup] Failed to clear stale jobs:", err);
  });

  const inputPostMode = (
    process.env.INPUT_POST_MODE ||
    process.env.VAR_AUTOPILOT_POST_MODE ||
    initialCfg.tiktokPostMode ||
    "SELF_ONLY"
  ).trim();
  const renderOnly = inputPostMode === "RENDER_ONLY";
  const hasTikTokCredentials = Boolean(
    (process.env.UPLOAD_POST_API_KEY || "").trim() ||
      (process.env.TIKTOK_COOKIES_TXT || "").trim() ||
      (process.env.TIKTOK_COOKIES_BASE64 || "").trim() ||
      initialCfg.hasUploadPostApiKey,
  );

  const cfg = await writeAutopilotConfigDirect({
    ...(envEnabledRaw === "true" || envEnabledRaw === "false" ? { enabled: envEnabledRaw === "true" } : {}),
    ...(envScheduleList && envScheduleList.length > 0 ? { scheduleTimes: envScheduleList } : {}),
    visualMode: "meshy_blender_3d",
    kidsCinemaCharacters: inputCharacters || initialCfg.kidsCinemaCharacters || "shaykh_3d_halal",
    kidsCinemaStyle: inputStyle || initialCfg.kidsCinemaStyle || "stylized_3d_pixar",
    aiQualityTier: resolvedAiTier,
    uploadPostEnabled: !renderOnly && hasTikTokCredentials,
    ...(inputPostMode === "DIRECT_POST" || inputPostMode === "SELF_ONLY" || inputPostMode === "MEDIA_UPLOAD"
      ? { tiktokPostMode: inputPostMode }
      : {}),
    ...(triggerMode === "manual" && !renderOnly ? { lastAutopilotTikTokPublishAt: 0 } : {}),
  });

  const preparedDir = path.resolve(process.cwd(), "prepared_plan");
  await fs.rm(preparedDir, { recursive: true, force: true }).catch(() => {});
  await fs.mkdir(preparedDir, { recursive: true });
  process.env.BLENDER_EXPORT_SHARDS_DIR = preparedDir;

  const cycleRes = await runAutopilotCycleDirect({
    count: 1,
    topic: inputTopic,
    contentMode:
      inputContentMode === "quran_only" || inputContentMode === "hadith_only" || inputContentMode === "explained_mix"
        ? inputContentMode
        : cfg.contentMode,
    triggerSource: triggerMode,
    targetScheduledSlot: matchedSlot,
    canonicalSlotKey: matchedCanonicalKey,
  });

  if (!cycleRes.success || cycleRes.jobIds.length === 0) {
    throw new Error(`Stage 1 Prepare failed to enqueue autopilot job: ${cycleRes.message}`);
  }

  const targetJobId = cycleRes.jobIds[0];
  const deadlineMs = Date.now() + 10 * 60 * 1000;
  let preparedOk = false;

  while (Date.now() < deadlineMs) {
    const manifestExists = await fs
      .access(path.join(preparedDir, "story_manifest_in.json"))
      .then(() => true)
      .catch(() => false);
    const jobJsonExists = await fs
      .access(path.join(preparedDir, "prepared_job.json"))
      .then(() => true)
      .catch(() => false);
    if (manifestExists && jobJsonExists) {
      preparedOk = true;
      break;
    }
    const allJobs = await listServerRenderJobsDirect();
    const job = allJobs.find((j) => j.id === targetJobId);
    if (job && job.status !== "queued" && job.status !== "rendering") {
      if (job.error === "NUR_SHARDS_PREPARED") {
        preparedOk = true;
        break;
      }
      throw new Error(`Stage 1 Prepare job exited unexpectedly (status=${job.status}, error=${job.error || "none"})`);
    }
    await sleep(2000);
  }

  if (!preparedOk) {
    throw new Error("Stage 1 Prepare timed out before exporting story_manifest_in.json + prepared_job.json");
  }

  const manifestRaw = JSON.parse(await fs.readFile(path.join(preparedDir, "story_manifest_in.json"), "utf-8"));
  const sceneCount = Array.isArray(manifestRaw?.scenes) ? manifestRaw.scenes.length : 0;
  if (sceneCount === 0) {
    console.warn("⚠️ Stage 1 Prepare exported 0 3D scenes -> falling back to single-runner path.");
    await writeGitHubOutput("USE_SHARD_MATRIX", "false");
    await writeGitHubOutput("SHARDS_JSON", "[]");
    return;
  }

  const framesPerScene = Math.max(1, Number(manifestRaw?.framesPerScene || process.env.BLENDER_STORY_FRAMES || 24));
  const requestedSplits = Math.max(1, Math.min(4, Number(process.env.BLENDER_SHARD_FRAME_SPLITS || 4)));
  // Ensure at least 4 frames per sub-shard (e.g. 24 frames / 4 splits = 6 frames/runner -> 32 jobs at max-parallel: 20 -> ~10m/job!)
  const maxSafeSplits = Math.min(4, Math.max(1, Math.floor(framesPerScene / 4)));
  const effSplits = framesPerScene >= 8 ? Math.min(requestedSplits, maxSafeSplits) : 1;

  const shardSpecs: Array<number | string> = [];
  if (effSplits <= 1) {
    for (let idx = 0; idx < sceneCount; idx++) shardSpecs.push(idx);
  } else {
    for (let idx = 0; idx < sceneCount; idx++) {
      for (let p = 0; p < effSplits; p++) {
        const fStart = Math.floor((p * framesPerScene) / effSplits) + 1;
        const fEnd = Math.floor(((p + 1) * framesPerScene) / effSplits);
        if (fStart <= fEnd) {
          shardSpecs.push(`${idx}_f${String(fStart).padStart(2, "0")}-${String(fEnd).padStart(2, "0")}`);
        }
      }
    }
  }

  await fs.writeFile(
    path.join(preparedDir, "autopilot_meta.json"),
    JSON.stringify(
      {
        triggerMode,
        bulgarianTime: bgNow.fullText,
        matchedSlot,
        matchedCanonicalKey,
        matchedPrepSlotKey,
        matchedPostSlotKey,
        renderOnly,
        hasTikTokCredentials,
        tiktokPostMode: cfg.tiktokPostMode || "SELF_ONLY",
        aiQualityTier: resolvedAiTier,
        shardCount: sceneCount,
        matrixJobsCount: shardSpecs.length,
        frameSplitsPerScene: effSplits,
      },
      null,
      2,
    ),
    "utf-8",
  );

  console.log(
    `✅ [Stage 1: Prepare] Exported ${sceneCount} native 1080×1920 3D scenes across ${shardSpecs.length} parallel matrix jobs (${effSplits}x frame split): ${JSON.stringify(shardSpecs)}`,
  );
  await writeGitHubOutput("USE_SHARD_MATRIX", "true");
  await writeGitHubOutput("SHARDS_JSON", JSON.stringify(shardSpecs));
}

async function runRenderShardStage() {
  const idxRaw = String(parseArg("--shard-index") ?? process.env.SHARD_INDEX ?? "").trim();
  const splitMatch = idxRaw.match(/^(\d+)_f(\d+)-(\d+)$/i);
  const shardIndex = splitMatch ? Number(splitMatch[1]) : Number(idxRaw);
  const argStart = parseArg("--frame-start") ?? process.env.SHARD_FRAME_START;
  const argEnd = parseArg("--frame-end") ?? process.env.SHARD_FRAME_END;
  const frameStart = splitMatch ? Number(splitMatch[2]) : argStart !== undefined ? Number(argStart) : undefined;
  const frameEnd = splitMatch ? Number(splitMatch[3]) : argEnd !== undefined ? Number(argEnd) : undefined;

  if (!Number.isInteger(shardIndex) || shardIndex < 0) {
    throw new Error(`Invalid --shard-index value: "${idxRaw}"`);
  }

  const hasSlice =
    Number.isInteger(frameStart) &&
    Number.isInteger(frameEnd) &&
    (frameStart as number) >= 1 &&
    (frameEnd as number) >= (frameStart as number);

  const shardTag = hasSlice
    ? `shard_${String(shardIndex).padStart(2, "0")}_f${String(frameStart).padStart(2, "0")}-${String(frameEnd).padStart(2, "0")}`
    : `shard_${String(shardIndex).padStart(2, "0")}`;

  const preparedDir = path.resolve(process.cwd(), parseArg("--prepared-dir") || "prepared_plan");
  const manifestPath = path.join(preparedDir, "story_manifest_in.json");
  const shardOutDir = path.resolve(
    process.cwd(),
    parseArg("--out-dir") || path.join("shard_out", shardTag),
  );

  console.log(
    `🎬 [Stage 2: Render ${shardTag}] Rendering native 1080×1920 Cycles Ultra 3.0 PNG frames${hasSlice ? ` (${frameStart}..${frameEnd})` : ""} -> ${shardOutDir}`,
  );
  const { renderSingleBlender3DSceneShard } = await import("../src/lib/blender-3d-bridge");
  const res = await renderSingleBlender3DSceneShard({
    manifestPath,
    shardIndex,
    outputDir: shardOutDir,
    ...(hasSlice ? { frameStart, frameEnd } : {}),
  });
  console.log(
    `✅ [Stage 2: Render ${shardTag}] Done! scenes=${res.sceneCount}, manifest=${res.outManifestPath}, framesDir=${res.framesDir}`,
  );
}

async function runAssembleStage() {
  const useShardMatrix = String(process.env.USE_SHARD_MATRIX || "false").trim().toLowerCase() === "true";
  const preparedDir = path.resolve(process.cwd(), "prepared_plan");
  const preparedJobPath = path.join(preparedDir, "prepared_job.json");
  const hasPreparedJob =
    useShardMatrix &&
    (await fs
      .access(preparedJobPath)
      .then(() => true)
      .catch(() => false));

  if (!hasPreparedJob) {
    console.log("🎬 [Stage 3: Assemble] Non-sharded path -> delegating to scripts/run-github-autopilot.ts...");
    await new Promise<void>((resolve, reject) => {
      const child = spawn("npx", ["tsx", "scripts/run-github-autopilot.ts"], {
        stdio: "inherit",
        env: { ...process.env },
      });
      child.on("error", reject);
      child.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`run-github-autopilot.ts exited with code ${code}`));
      });
    });
    return;
  }

  const shardsMergedDir = path.resolve(process.cwd(), "shards_merged");
  await fs.mkdir(shardsMergedDir, { recursive: true });
  // Ensure shard_beat_map.json is present inside shards_merged for exact beat-to-shard mapping
  await fs
    .copyFile(path.join(preparedDir, "shard_beat_map.json"), path.join(shardsMergedDir, "shard_beat_map.json"))
    .catch(() => {});

  process.env.BLENDER_PRERENDERED_SHARDS_DIR = shardsMergedDir;
  process.env.BLENDER_REQUIRE_MATRIX_SHARDS = "true";
  delete process.env.BLENDER_EXPORT_SHARDS_DIR;

  const preparedJob = JSON.parse(await fs.readFile(preparedJobPath, "utf-8"));
  const meta = JSON.parse(
    await fs.readFile(path.join(preparedDir, "autopilot_meta.json"), "utf-8").catch(() => "{}"),
  );

  // Pre-flight shard verification (fail fast in <1s if 0 shards succeeded in Stage 2 instead of timing out 28m later!)
  const { hydratePreRenderedBlenderShards } = await import("../src/lib/blender-3d-bridge");
  const preCheck = await hydratePreRenderedBlenderShards(shardsMergedDir);
  const totalPreFrames = preCheck.scenes.reduce((acc, s) => acc + (s.frameFiles?.length || 0), 0);
  console.log(
    `📦 [Stage 3: Pre-Flight] Discovered ${preCheck.scenes.length}/${meta.shardCount || "?"} rendered 1080p 3D scenes (${totalPreFrames} total lossless PNG frames) in ${shardsMergedDir}`,
  );
  if (preCheck.scenes.length === 0) {
    throw new Error(
      `Stage 3 Assemble aborted immediately: 0/${meta.shardCount || "?"} 3D shards succeeded in Stage 2 (check render-3d-shard logs).`,
    );
  }

  const {
    ensureEphemeralContainerBootHydrationDirect,
    mutateStudioJobs,
    syncStudioStateWithSupabaseDirect,
  } = await import("../src/lib/studio-db");
  const {
    ensureAutopilotConfigMigratedOnDiskDirect,
    getBulgarianTime,
    isTikTokDirectUploadBusy,
    writeAutopilotConfigDirect,
  } = await import("../src/lib/autopilot.functions");
  const {
    getJobsDir,
    listServerRenderJobsDirect,
    startServerRenderJobDirect,
  } = await import("../src/lib/render.functions");

  await ensureEphemeralContainerBootHydrationDirect();
  await mutateStudioJobs(async ({ jobs, save }) => {
    let changed = false;
    for (const j of jobs) {
      if (j && (j.status === "queued" || j.status === "rendering")) {
        j.status = "error";
        j.error = "Cleared stale interrupted job before Stage 3 Assemble";
        changed = true;
      }
    }
    if (changed) await save(jobs, { reason: "ci_stage3_clear_stale_jobs", skipEvent: true });
  }).catch((err) => {
    console.warn("[Stage 3: Cleanup] Failed to clear stale jobs:", err);
  });

  const { config: initialCfg } = await ensureAutopilotConfigMigratedOnDiskDirect();
  const nextDone =
    meta.matchedCanonicalKey
      ? Array.from(
          new Set(
            [
              ...(initialCfg.completedScheduleSlots || []),
              meta.matchedCanonicalKey,
              meta.matchedPrepSlotKey,
              meta.matchedPostSlotKey,
            ].filter(Boolean),
          ),
        ).slice(-60)
      : initialCfg.completedScheduleSlots;

  const cfg = await writeAutopilotConfigDirect({
    visualMode: "meshy_blender_3d",
    aiQualityTier: meta.aiQualityTier || initialCfg.aiQualityTier || "CARBON_ORCHESTRATOR",
    uploadPostEnabled: !meta.renderOnly && Boolean(meta.hasTikTokCredentials),
    ...(meta.tiktokPostMode === "DIRECT_POST" ||
    meta.tiktokPostMode === "SELF_ONLY" ||
    meta.tiktokPostMode === "MEDIA_UPLOAD"
      ? { tiktokPostMode: meta.tiktokPostMode }
      : {}),
    ...(meta.triggerMode === "manual" && !meta.renderOnly ? { lastAutopilotTikTokPublishAt: 0 } : {}),
  });

  const preparedAudioPath = path.join(preparedDir, preparedJob.audioFileName || "prepared_audio.mp3");
  const jobData = {
    ...(preparedJob.data || {}),
    audioFilePath: preparedAudioPath,
    visualMode: "meshy_blender_3d",
    forceReuseStoryboard: true,
    _preparedShardStoryboard: true,
    isAutopilot: true,
  };

  const assembleStartMs = Date.now();
  const baseTimeoutMin = Math.max(20, Number(process.env.STAGE3_ASSEMBLE_TIMEOUT_MIN || 38));
  const baseDeadlineMs = assembleStartMs + baseTimeoutMin * 60 * 1000;
  const hardDeadlineMs = assembleStartMs + Math.max(baseTimeoutMin + 6, 44) * 60 * 1000;
  // Prevent starting a brand-new ~8m QA repair pass if fewer than 10 minutes remain in base budget
  process.env.NUR_QA_REPAIR_DEADLINE_MS = String(baseDeadlineMs - 10 * 60 * 1000);

  console.log(
    `🎬 [Stage 3: Assemble] Hydrating ${meta.shardCount || "?"} native 1080×1920 shards from ${shardsMergedDir} and compositing final 1080p60 master (budget=${baseTimeoutMin}m + publish grace)...`,
  );
  const enqueued = await startServerRenderJobDirect({
    title: preparedJob.title || jobData.title || "Nur 3D Cinema Reel",
    data: jobData,
    isAutopilot: true,
  });

  let finalJob: any = null;
  let loggedGraceOnce = false;
  try {
    while (Date.now() < hardDeadlineMs) {
      const allJobs = await listServerRenderJobsDirect();
      const job = allJobs.find((j) => j.id === enqueued.jobId);
      if (job && job.status !== "queued" && job.status !== "rendering") {
        finalJob = job;
        break;
      }
      const pct = job?.progressPercent;
      const activelyFinalizing = (typeof pct === "number" && pct >= 95) || isTikTokDirectUploadBusy();
      if (Date.now() >= baseDeadlineMs) {
        if (!activelyFinalizing) break;
        if (!loggedGraceOnce) {
          loggedGraceOnce = true;
          console.log(
            `⏳ [Stage 3: Assemble] Base ${baseTimeoutMin}m budget reached while job is finalizing/publishing (${pct ?? "?"}%, tiktokBusy=${isTikTokDirectUploadBusy()}) — extending grace window until completion...`,
          );
        }
      }
      console.log(`⏳ [Stage 3: Assemble] ${enqueued.jobId}: ${job?.status || "queued"}${typeof pct === "number" ? ` (${pct}%)` : ""}`);
      await sleep(4000);
    }

    if (!finalJob || finalJob.status !== "completed") {
      throw new Error(
        `Stage 3 Assemble failed (status=${finalJob?.status || "timeout"}, error=${finalJob?.error || "timeout"})`,
      );
    }

    // Only mark the scheduled Bulgarian slot as completed AFTER the video has actually succeeded!
    if (meta.matchedPostSlotKey || nextDone) {
      await writeAutopilotConfigDirect({
        ...(meta.matchedPostSlotKey ? { lastRunScheduleSlot: meta.matchedPostSlotKey } : {}),
        ...(nextDone ? { completedScheduleSlots: nextDone } : {}),
      }).catch(() => {});
    }

    // Export MP4 + Cover + Caption + summary.json into ./autopilot_artifacts/
    const outDir = path.resolve(process.cwd(), "autopilot_artifacts");
    await fs.mkdir(outDir, { recursive: true });
    const jobsDir = await getJobsDir();
    const srcMp4 = path.join(jobsDir, `${finalJob.id}.mp4`);
    const srcThumb = path.join(jobsDir, `${finalJob.id}_thumbnail.jpg`);
    const srcPinned = path.join(jobsDir, `${finalJob.id}_pinned_comment.txt`);

    const safeSlug = String(finalJob.seoTitle || finalJob.title || finalJob.id)
      .replace(/[^a-zA-Z0-9\u0400-\u04FF._-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 70);

    const dstMp4 = path.join(outDir, `${safeSlug}_${finalJob.id}.mp4`);
    const dstThumb = path.join(outDir, `${safeSlug}_${finalJob.id}_cover.jpg`);
    const dstCaption = path.join(outDir, `${safeSlug}_${finalJob.id}_tiktok_caption.txt`);

    await fs.copyFile(srcMp4, dstMp4);
    await fs.copyFile(srcThumb, dstThumb).catch(() => {});

    const pinnedTxt = await fs.readFile(srcPinned, "utf-8").catch(() => finalJob.pinnedComment || "");
    const orchModel = finalJob.data?.orchestratorModel || cfg.aiQualityTier || "CARBON_ORCHESTRATOR";
    const qaScore = finalJob.qaReport?.score;
    const qaSummary = finalJob.qaReport?.visualSummary || "";
    const privacyMode = meta.renderOnly ? "RENDER_ONLY" : cfg.tiktokPostMode || "SELF_ONLY";
    const captionBundle = [
      `ЗАГЛАВИЕ: ${finalJob.title || ""}`,
      `SEO ЗАГЛАВИЕ: ${finalJob.seoTitle || ""}`,
      `AI ОРКЕСТРАТОР: ${orchModel} | ENGINE: Blender 4.2 Ultra 3.0 (4x Frame-Split 1080p Matrix) | ГЕРОЙ: ${finalJob.data?.kidsCinemaCharacters || cfg.kidsCinemaCharacters}`,
      `QA ОДИТ: ${typeof qaScore === "number" ? `${qaScore}/100` : "n/a"}${qaSummary ? ` (${qaSummary})` : ""}`,
      `TIKTOK КАЧЕНО (${privacyMode}): ${finalJob.tiktokPublished ? `ДА (${finalJob.tiktokPublishRequestId || "OK"})` : "НЕ (Готово за ръчно/авто сваляне)"}`,
      "",
      "=== TIKTOK ОПИСАНИЕ И ХАШТАГОВЕ ===",
      finalJob.viralCaption || "",
      "",
      "=== ПЪРВИ ЗАКАЧЕН КОМЕНТАР ===",
      pinnedTxt,
    ].join("\n");
    await fs.writeFile(dstCaption, captionBundle, "utf-8");

    const mp4Stat = await fs.stat(dstMp4);
    const bgNow = getBulgarianTime();
    await fs.writeFile(
      path.join(outDir, "summary.json"),
      JSON.stringify(
        {
          triggerMode: meta.triggerMode || "manual",
          distributedShards: meta.shardCount || 0,
          bulgarianTime: bgNow.fullText,
          exportedItems: [
            {
              jobId: finalJob.id,
              title: finalJob.title,
              seoTitle: finalJob.seoTitle,
              orchestratorModel: orchModel,
              visualMode: "meshy_blender_3d",
              qaScore,
              qaVisualSummary: qaSummary,
              sizeMb: Number((mp4Stat.size / (1024 * 1024)).toFixed(2)),
              tiktokPublished: Boolean(finalJob.tiktokPublished),
              privacyMode,
              tiktokPublishError: finalJob.tiktokPublishError,
              mp4File: path.basename(dstMp4),
              coverFile: path.basename(dstThumb),
              captionFile: path.basename(dstCaption),
              completedAtIso: new Date().toISOString(),
            },
          ],
        },
        null,
        2,
      ),
      "utf-8",
    );

    await syncStudioStateWithSupabaseDirect("push").catch(() => {});

    console.log(
      `🎉 [Stage 3: Assemble] Completed Cinema Ultra 3.0 1080p60 Master: "${finalJob.title}" (${(mp4Stat.size / (1024 * 1024)).toFixed(1)} MB, QA=${qaScore ?? "?"}/100) -> ${path.basename(dstMp4)}`,
    );
  } finally {
    // Never leave an incomplete CI job as "rendering" in saved state cache
    if (!finalJob || finalJob.status !== "completed") {
      await mutateStudioJobs(async ({ jobs, save }) => {
        const target = jobs.find((j) => j && j.id === enqueued.jobId);
        if (target && (target.status === "queued" || target.status === "rendering")) {
          target.status = "error";
          target.error = target.error || "Stage 3 Assemble aborted or timed out before completion";
          await save(jobs, { reason: "ci_stage3_mark_aborted_job", skipEvent: true });
        }
      }).catch(() => {});
    }
    // Always clean bulky MP4s/MP3s inside ~/.islamicreels_jobs before GitHub Actions saves state cache
    const jobsDir = await getJobsDir().catch(() => "");
    if (jobsDir) {
      const dirEntries = await fs.readdir(jobsDir).catch(() => []);
      for (const entry of dirEntries) {
        if (entry.endsWith(".mp4") || entry.endsWith("_audio.mp3")) {
          await fs.unlink(path.join(jobsDir, entry)).catch(() => {});
        }
      }
    }
  }
}

async function main() {
  process.env.NUR_DISABLE_SERVER_RECOVERY = "true";
  const stage = (parseArg("--stage") || "").trim().toLowerCase();
  if (stage === "prepare") {
    await runPrepareStage();
  } else if (stage === "render-shard") {
    await runRenderShardStage();
  } else if (stage === "assemble") {
    await runAssembleStage();
  } else {
    throw new Error(`Unknown --stage "${stage}". Expected: prepare | render-shard | assemble`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ GitHub Autopilot Stage Error:", err);
    process.exit(1);
  });
