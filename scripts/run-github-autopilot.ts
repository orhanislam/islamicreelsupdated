#!/usr/bin/env npx tsx
/**
 * NUR STUDIO — 100% FREE 24/7 GITHUB ACTIONS SERVERLESS 1080p60 AUTOPILOT & RENDER RUNNER
 *
 * Executes on GitHub Actions `ubuntu-latest` (4 vCPU, 16 GB RAM, $0/month on public repo):
 * - Restores persistent studio state (Actions Cache + optional Supabase Cloud Mirror + TikTok Cookies secret)
 * - Migrates legacy configs automatically to `kids_cinema` + `shaykh_3d_halal`
 * - On `schedule`: checks exact Bulgarian time (`Europe/Sofia`) against configured `scheduleTimes`
 *   and `completedScheduleSlots` so each daily slot renders & posts ONCE with zero duplicates
 * - On `manual` (`workflow_dispatch` from Web Control Panel or GitHub UI): renders immediately
 *   with chosen topic, visual engine, 3D Shaykh character mode, style, and TikTok post mode
 * - Streams live 1080p60 render progress, runs Post-Render QA self-repair, exports `.mp4`,
 *   `_thumbnail.jpg`, `_caption.txt`, and `summary.json` into `./autopilot_artifacts/`.
 */
import fs from "node:fs/promises";
import path from "node:path";

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function writeGitHubOutput(key: string, val: string) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) return;
  await fs.appendFile(outPath, `${key}=${val}\n`, "utf-8").catch(() => {});
}

async function main() {
  const checkScheduleOnly = process.argv.includes("--check-schedule-only");
  const triggerMode = (process.env.TRIGGER_MODE || "manual").trim().toLowerCase() === "schedule"
    ? "schedule"
    : "manual";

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

  const {
    ensureEphemeralContainerBootHydrationDirect,
    mutateStudioJobs,
    syncStudioStateWithSupabaseDirect,
  } = await import("../src/lib/studio-db");
  const {
    ensureAutopilotConfigMigratedOnDiskDirect,
    getBulgarianTime,
    resolveAutopilotSlotTargetDate,
    runAutopilotCycleDirect,
    writeAutopilotConfigDirect,
  } = await import("../src/lib/autopilot.functions");

  process.env.NUR_DISABLE_SERVER_RECOVERY = "true";

  // 1. Hydrate cloud state & guarantee new Blender 4.2 Real 3D Engine 2.0 migration
  await ensureEphemeralContainerBootHydrationDirect();
  // Never re-run stale interrupted/queued jobs restored from a previous Actions cache run!
  if (!checkScheduleOnly) {
    let clearedStale = 0;
    await mutateStudioJobs(async ({ jobs, save }) => {
      for (const j of jobs) {
        if (j && (j.status === "queued" || j.status === "rendering")) {
          j.status = "error";
          j.error = "Cleared stale interrupted job from previous GitHub Actions cache";
          clearedStale++;
        }
      }
      if (clearedStale > 0) {
        await save(jobs, { reason: "ci_clear_stale_jobs", skipEvent: true });
      }
    }).catch((err) => {
      console.warn("[ci-cleanup] Failed to clear stale cached jobs:", err);
    });
    if (clearedStale > 0) {
      console.log(`🧹 Изчистени ${clearedStale} незавършени кеширани задачи от предишен CI run (запазена история).`);
    }
  }
  const { config: initialCfg } = await ensureAutopilotConfigMigratedOnDiskDirect();

  // 2. Apply GitHub Repository Variables / workflow_dispatch overrides
  const envEnabledRaw = (process.env.VAR_AUTOPILOT_ENABLED || "").trim().toLowerCase();
  const envScheduleRaw = (process.env.VAR_AUTOPILOT_SCHEDULE_TIMES || "").trim();
  const envScheduleList = envScheduleRaw
    ? envScheduleRaw
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter((s) => /^\d{2}:\d{2}$/.test(s))
    : null;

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

  const inputPostMode = (
    process.env.INPUT_POST_MODE ||
    process.env.VAR_AUTOPILOT_POST_MODE ||
    initialCfg.tiktokPostMode ||
    "SELF_ONLY"
  ).trim();
  const inputCount = Math.min(3, Math.max(1, Number(process.env.INPUT_COUNT) || initialCfg.videosPerRun || 1));

  const renderOnly = inputPostMode === "RENDER_ONLY";
  const hasTikTokCredentials = Boolean(
    (process.env.UPLOAD_POST_API_KEY || "").trim() ||
      (process.env.TIKTOK_COOKIES_TXT || "").trim() ||
      (process.env.TIKTOK_COOKIES_BASE64 || "").trim() ||
      initialCfg.hasUploadPostApiKey,
  );

  // Fast pre-check path for GitHub Actions workflow before installing FFmpeg / Whisper / Chrome
  if (checkScheduleOnly) {
    if (triggerMode !== "schedule") {
      console.log(`⚡ Manual trigger detected -> SHOULD_RUN=true (AI tier=${resolvedAiTier})`);
      await writeGitHubOutput("SHOULD_RUN", "true");
      return;
    }
    const effectiveEnabled =
      envEnabledRaw === "true" || envEnabledRaw === "false" ? envEnabledRaw === "true" : initialCfg.enabled;
    if (!effectiveEnabled) {
      console.log("⏸️ Автопилотът е изключен (AUTOPILOT_ENABLED=false) -> SHOULD_RUN=false");
      await writeGitHubOutput("SHOULD_RUN", "false");
      return;
    }
    const bgNow = getBulgarianTime();
    const effectiveTimes = envScheduleList && envScheduleList.length > 0 ? envScheduleList : initialCfg.scheduleTimes;
    const doneSet = new Set<string>(initialCfg.completedScheduleSlots || []);
    if (initialCfg.lastRunScheduleSlot) doneSet.add(initialCfg.lastRunScheduleSlot);

    let activeSlot: string | undefined;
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
        activeSlot = slot;
        break;
      }
    }

    if (activeSlot) {
      console.log(`⏰ Активен БГ слот (${bgNow.timeHm} ≈ ${activeSlot}) -> SHOULD_RUN=true`);
      await writeGitHubOutput("SHOULD_RUN", "true");
    } else {
      console.log(`⏱️ Извън часовите прозорци (${bgNow.timeHm} ч., график: ${effectiveTimes.join(", ")}) -> SHOULD_RUN=false`);
      await writeGitHubOutput("SHOULD_RUN", "false");
    }
    return;
  }

  const { getJobsDir, listServerRenderJobsDirect } = await import(
    "../src/lib/render.functions"
  );

  const cfg = await writeAutopilotConfigDirect({
    ...(envEnabledRaw === "true" || envEnabledRaw === "false"
      ? { enabled: envEnabledRaw === "true" }
      : {}),
    ...(envScheduleList && envScheduleList.length > 0 ? { scheduleTimes: envScheduleList } : {}),
    visualMode: inputVisualMode || initialCfg.visualMode || "meshy_blender_3d",
    kidsCinemaCharacters: inputCharacters || initialCfg.kidsCinemaCharacters || "shaykh_3d_halal",
    kidsCinemaStyle: inputStyle || initialCfg.kidsCinemaStyle || "stylized_3d_pixar",
    aiQualityTier: resolvedAiTier,
    uploadPostEnabled: !renderOnly && hasTikTokCredentials,
    ...(inputPostMode === "DIRECT_POST" || inputPostMode === "SELF_ONLY" || inputPostMode === "MEDIA_UPLOAD"
      ? { tiktokPostMode: inputPostMode }
      : {}),
    ...(triggerMode === "manual" && !renderOnly ? { lastAutopilotTikTokPublishAt: 0 } : {}),
  });

  const bgNow = getBulgarianTime();
  console.log("==================================================================");
  console.log("🕌 Nur Islamic Reels — Blender 4.2 Real 3D Engine 2.0 (Poly Haven CC0 + 23-Bone Pixar Rig + Mixamo)");
  console.log(`   🇧🇬 Българско време: ${bgNow.fullText}`);
  console.log(`   🧠 AI Оркестратор: ${cfg.aiQualityTier} | Engine: ${cfg.visualMode} | Герой: ${cfg.kidsCinemaCharacters} | Стил: ${cfg.kidsCinemaStyle}`);
  console.log(`   📤 TikTok режим: ${renderOnly ? "RENDER_ONLY (само за сваляне)" : hasTikTokCredentials ? cfg.tiktokPostMode : "RENDER_ONLY (няма добавен TikTok ключ все още)"}`);
  console.log("==================================================================");

  let matchedSlot: string | undefined;
  let matchedCanonicalKey: string | undefined;

  if (triggerMode === "schedule") {
    if (!cfg.enabled) {
      console.log("⏸️ Автопилотът е изключен (AUTOPILOT_ENABLED=false). Приключване.");
      return;
    }

    const doneSet = new Set<string>(cfg.completedScheduleSlots || []);
    if (cfg.lastRunScheduleSlot) doneSet.add(cfg.lastRunScheduleSlot);

    // Match any configured Bulgarian slot within [-35 min, +35 min] of current Europe/Sofia time
    for (const slot of cfg.scheduleTimes) {
      const [sH, sM] = slot.split(":").map(Number);
      if (Number.isNaN(sH) || Number.isNaN(sM)) continue;
      const slotMin = sH * 60 + sM;
      let signedDiff = bgNow.totalMinutes - slotMin;
      if (signedDiff > 720) signedDiff -= 1440;
      if (signedDiff < -720) signedDiff += 1440;

      const { targetDateKey, prepSlotKey, postSlotKey } = resolveAutopilotSlotTargetDate(bgNow, slot, 35);
      const canonicalKey = `${targetDateKey}_slot_${slot}`;
      if (doneSet.has(canonicalKey) || doneSet.has(prepSlotKey) || doneSet.has(postSlotKey)) {
        continue;
      }
      if (signedDiff >= -35 && signedDiff <= 35) {
        matchedSlot = slot;
        matchedCanonicalKey = canonicalKey;
        const nextDone = Array.from(
          new Set([...(cfg.completedScheduleSlots || []), canonicalKey, prepSlotKey, postSlotKey]),
        ).slice(-60);
        await writeAutopilotConfigDirect({
          lastRunScheduleSlot: postSlotKey,
          completedScheduleSlots: nextDone,
        });
        console.log(`⏰ Активен български слот по график: ${slot} ч. (${canonicalKey}) -> стартиране на рендер!`);
        break;
      }
    }

    if (!matchedSlot) {
      console.log(
        `⏱️ Текущо БГ време ${bgNow.timeHm} ч. е извън прозорците за публикуване (${cfg.scheduleTimes.join(", ")}). Всичко е наред.`,
      );
      return;
    }
  }

  // 3. Execute Autopilot generation + enqueue 1080x1920 @ 60fps render
  const cycleRes = await runAutopilotCycleDirect({
    count: triggerMode === "manual" ? inputCount : cfg.videosPerRun || 1,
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
    throw new Error(`Autopilot цикълът не стартира задачи: ${cycleRes.message}`);
  }

  console.log(`🎬 Стартирани ${cycleRes.jobIds.length} задачи в 1080p60 рендер опашката: ${cycleRes.jobIds.join(", ")}`);

  // 4. Wait for backgroundRenderQueue (and any Post-Render QA in-place self-repair) to finish
  const deadlineMs = Date.now() + 52 * 60 * 1000;
  let finalJobs: any[] = [];

  while (Date.now() < deadlineMs) {
    const allJobs = await listServerRenderJobsDirect();
    const tracked = cycleRes.jobIds.map((id) => allJobs.find((j) => j.id === id)).filter(Boolean);
    const pending = tracked.filter((j) => j.status === "queued" || j.status === "rendering");

    if (pending.length === 0 && tracked.length === cycleRes.jobIds.length) {
      finalJobs = tracked;
      break;
    }

    const statusLine = tracked
      .map((j) => {
        const pct = j?.progressPercent;
        return `${j.id}: ${j.status}${typeof pct === "number" ? ` (${pct}%)` : ""}`;
      })
      .join(" | ");
    console.log(`⏳ [1080p60 рендер в ход] ${statusLine}`);
    await sleep(5000);
  }

  if (finalJobs.length === 0) {
    throw new Error("Рендирането превиши максималното време за изчакване (52 мин).");
  }

  // 5. Export MP4 + Cover + Caption artifacts into ./autopilot_artifacts/
  const outDir = path.resolve(process.cwd(), "autopilot_artifacts");
  await fs.mkdir(outDir, { recursive: true });
  const jobsDir = await getJobsDir();
  const exportedItems: any[] = [];

  for (const job of finalJobs) {
    if (job.status !== "completed") {
      console.error(`❌ Задача ${job.id} завърши с грешка: ${job.error || "неизвестна грешка"}`);
      continue;
    }
    const srcMp4 = path.join(jobsDir, `${job.id}.mp4`);
    const srcThumb = path.join(jobsDir, `${job.id}_thumbnail.jpg`);
    const srcPinned = path.join(jobsDir, `${job.id}_pinned_comment.txt`);

    const safeSlug = String(job.seoTitle || job.title || job.id)
      .replace(/[^a-zA-Z0-9\u0400-\u04FF._-]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 70);

    const dstMp4 = path.join(outDir, `${safeSlug}_${job.id}.mp4`);
    const dstThumb = path.join(outDir, `${safeSlug}_${job.id}_cover.jpg`);
    const dstCaption = path.join(outDir, `${safeSlug}_${job.id}_tiktok_caption.txt`);

    await fs.copyFile(srcMp4, dstMp4);
    await fs.copyFile(srcThumb, dstThumb).catch(() => {});

    const pinnedTxt = await fs.readFile(srcPinned, "utf-8").catch(() => job.pinnedComment || "");
    const orchModel = job.data?.orchestratorModel || cfg.aiQualityTier || "CARBON_ORCHESTRATOR";
    const qaScore = job.qaReport?.score;
    const qaSummary = job.qaReport?.visualSummary || "";
    const privacyMode = renderOnly ? "RENDER_ONLY" : cfg.tiktokPostMode || "SELF_ONLY";
    const captionBundle = [
      `ЗАГЛАВИЕ: ${job.title || ""}`,
      `SEO ЗАГЛАВИЕ: ${job.seoTitle || ""}`,
      `AI ОРКЕСТРАТОР: ${orchModel} | ENGINE: ${job.data?.visualMode || cfg.visualMode} | ГЕРОЙ: ${job.data?.kidsCinemaCharacters || cfg.kidsCinemaCharacters} | СТИЛ: ${job.data?.kidsCinemaStyle || ""}`,
      `QA ОДИТ: ${typeof qaScore === "number" ? `${qaScore}/100` : "n/a"}${qaSummary ? ` (${qaSummary})` : ""}`,
      `TIKTOK КАЧЕНО (${privacyMode}): ${job.tiktokPublished ? `ДА (${job.tiktokPublishRequestId || "OK"})` : "НЕ (Готово за ръчно/авто сваляне)"}`,
      "",
      "=== TIKTOK ОПИСАНИЕ И ХАШТАГОВЕ ===",
      job.viralCaption || "",
      "",
      "=== ПЪРВИ ЗАКАЧЕН КОМЕНТАР ===",
      pinnedTxt,
    ].join("\n");
    await fs.writeFile(dstCaption, captionBundle, "utf-8");

    const mp4Stat = await fs.stat(dstMp4);
    exportedItems.push({
      jobId: job.id,
      title: job.title,
      seoTitle: job.seoTitle,
      orchestratorModel: orchModel,
      visualMode: job.data?.visualMode || cfg.visualMode,
      kidsCinemaCharacters: job.data?.kidsCinemaCharacters || cfg.kidsCinemaCharacters,
      kidsCinemaStyle: job.data?.kidsCinemaStyle,
      qaScore,
      qaVisualSummary: qaSummary,
      sizeMb: Number((mp4Stat.size / (1024 * 1024)).toFixed(2)),
      tiktokPublished: Boolean(job.tiktokPublished),
      privacyMode,
      tiktokPublishError: job.tiktokPublishError,
      pinnedComment: pinnedTxt,
      mp4File: path.basename(dstMp4),
      coverFile: path.basename(dstThumb),
      captionFile: path.basename(dstCaption),
      completedAtIso: new Date().toISOString(),
    });
    console.log(
      `✅ Готово 1080p60 видео: "${job.title}" (${(mp4Stat.size / (1024 * 1024)).toFixed(1)} MB, QA=${qaScore ?? "?"}/100, Orchestrator=${orchModel}) -> ${path.basename(dstMp4)}`,
    );
  }

  // Clean bulky MP4s inside ~/.islamicreels_jobs before GitHub Actions saves the lightweight state cache
  // (all finished MP4s are already copied into ./autopilot_artifacts/ for artifact upload!)
  const dirEntries = await fs.readdir(jobsDir).catch(() => []);
  for (const entry of dirEntries) {
    if (entry.endsWith(".mp4") || entry.endsWith("_audio.mp3")) {
      await fs.unlink(path.join(jobsDir, entry)).catch(() => {});
    }
  }

  await fs.writeFile(
    path.join(outDir, "summary.json"),
    JSON.stringify({ triggerMode, bulgarianTime: bgNow.fullText, exportedItems }, null, 2),
    "utf-8",
  );

  // Sync updated history & memory to Supabase Cloud Mirror if configured
  await syncStudioStateWithSupabaseDirect("push").catch(() => {});

  if (exportedItems.length === 0) {
    throw new Error("Нито едно видео не завърши успешно рендирането.");
  }

  console.log(`\n🎉 Успешно завършени ${exportedItems.length} видеа с новия Blender 4.2 3D + @sabr.stories4 Real Animation engine!`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ GitHub Autopilot грешка:", err);
    process.exit(1);
  });
