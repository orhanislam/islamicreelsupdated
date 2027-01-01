#!/usr/bin/env npx tsx
/**
 * NUR STUDIO — 100% FREE 24/7 GITHUB ACTIONS SERVERLESS PURE-2D SABR CINEMA (1080p60) RUNNER
 *
 * Executes on GitHub Actions `ubuntu-latest` (4 vCPU, 16 GB RAM, $0/month, ~2–3 min per video):
 * - Zero Blender, zero 3D matrix shards — pure 2D Skia/Canvas `@sabr.stories4` animation + FFmpeg 1080p60
 * - Restores persistent studio state (Actions Cache + optional Supabase Cloud Mirror + TikTok Cookies secret)
 * - Coerces legacy 3D configs/repo vars automatically to `sabr_stories_2d` + `faceless_silhouettes`
 * - On `schedule`: checks exact Bulgarian time (`Europe/Sofia`) against configured `scheduleTimes`
 *   and `completedScheduleSlots` so each daily slot renders & posts ONCE with zero duplicates
 * - On `manual` (`workflow_dispatch` from Web Control Panel or GitHub UI): renders immediately
 *   with chosen topic, visual engine, 2D character mode, style, and TikTok post mode
 * - Streams live 1080p60 render progress, respects QA repair deadline & TikTok upload grace window,
 *   marks schedule slots ONLY after success, and exports `.mp4`, `_cover.jpg`, `_tiktok_caption.txt`,
 *   `CAPTION_AND_METADATA.txt`, and `summary.json` into `./autopilot_artifacts/`.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { uploadToLocalTikTokDaemon } from "./tiktok-local-client";
import { generateProCoverForSlot } from "./pro-cover-helper";

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function writeGitHubOutput(key: string, val: string) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) return;
  await fs.appendFile(outPath, `${key}=${val}\n`, "utf-8").catch(() => {});
}

const VALID_2D_VISUAL_MODES = new Set([
  "sabr_stories_2d",
  "kids_cinema",
  "live_tiktok_cinema",
  "tanzil_vector",
  "pexels_broll",
]);

const LEGACY_3D_VISUAL_MODES = new Set([
  "meshy_blender_3d",
  "ai_cinema_film",
  "ai_3d_animated",
  "motion_graphics",
]);

function coerceVisualMode(raw: string | undefined | null): string {
  const v = String(raw || "").trim();
  if (!v || LEGACY_3D_VISUAL_MODES.has(v)) return "sabr_stories_2d";
  return VALID_2D_VISUAL_MODES.has(v) ? v : "sabr_stories_2d";
}

function coerceCharacters(raw: string | undefined | null): "faceless_silhouettes" | "none" {
  const v = String(raw || "").trim();
  if (v === "none") return "none";
  // Coerce legacy "shaykh_3d_halal" or empty -> Pure 2D @sabr.stories4 faceless stickman
  return "faceless_silhouettes";
}

const VALID_2D_STYLES = new Set([
  "flat_vector_safideen",
  "storybook_cartoon_saloon",
  "painterly_ghibli",
  "safideen_velvet_gold",
  "auto_live_rotate",
]);

function coerceStyle(raw: string | undefined | null): string {
  const v = String(raw || "").trim();
  if (!v || v === "stylized_3d_pixar" || v === "sabr_3d_diorama") {
    return "flat_vector_safideen";
  }
  return VALID_2D_STYLES.has(v) ? v : "flat_vector_safideen";
}

async function main() {
  // Disable 3-second server boot recovery BEFORE importing studio modules so stale cached jobs are never revived
  process.env.NUR_DISABLE_SERVER_RECOVERY = "true";

  const checkScheduleOnly = process.argv.includes("--check-schedule-only");
  const triggerMode =
    (process.env.TRIGGER_MODE || "manual").trim().toLowerCase() === "schedule"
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
    findActiveGitHubAutopilotSlot,
    getBulgarianTime,
    isTikTokDirectUploadBusy,
    pruneImpossibleFutureSlotKeys,
    publishVideoViaUploadPostDirect,
    runAutopilotCycleDirect,
    writeAutopilotConfigDirect,
  } = await import("../src/lib/autopilot.functions");

  // 1. Hydrate cloud state & guarantee Pure 2D Sabr Stories migration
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
      console.log(
        `🧹 Изчистени ${clearedStale} незавършени кеширани задачи от предишен CI run (запазена история).`,
      );
    }
  }
  const { config: initialCfg } = await ensureAutopilotConfigMigratedOnDiskDirect();

  function normalizeHmSlot(raw: string | undefined | null): string | null {
    const m = String(raw || "")
      .trim()
      .match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const hh = Number(m[1]);
    const mm = Number(m[2]);
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  }

  // 2. Apply GitHub Repository Variables / workflow_dispatch overrides (coercing legacy 3D values -> Pure 2D)
  const inputScheduledSlot = normalizeHmSlot(process.env.INPUT_SCHEDULED_SLOT) || undefined;
  const isScheduledExecution = triggerMode === "schedule" || Boolean(inputScheduledSlot);

  const envEnabledRaw = (process.env.VAR_AUTOPILOT_ENABLED || "").trim().toLowerCase();
  const envScheduleRaw = (process.env.VAR_AUTOPILOT_SCHEDULE_TIMES || "").trim();
  const envScheduleList = envScheduleRaw
    ? Array.from(
        new Set(
          envScheduleRaw
            .split(/[,\s;]+/)
            .map((s) => normalizeHmSlot(s))
            .filter(Boolean) as string[],
        ),
      ).sort((a, b) => a.localeCompare(b))
    : null;

  const inputTopic = (process.env.INPUT_TOPIC || "").trim() || undefined;
  const inputContentMode = (process.env.INPUT_CONTENT_MODE || "").trim() as any;

  const rawVisualMode =
    (process.env.INPUT_VISUAL_MODE || process.env.VAR_AUTOPILOT_VISUAL_MODE || "").trim() ||
    initialCfg.visualMode;
  const resolvedVisualMode = coerceVisualMode(rawVisualMode);

  const rawCharacters =
    (process.env.INPUT_CHARACTERS || process.env.VAR_AUTOPILOT_CHARACTERS || "").trim() ||
    initialCfg.kidsCinemaCharacters;
  const resolvedCharacters = coerceCharacters(rawCharacters);

  const rawStyle =
    (process.env.INPUT_STYLE || process.env.VAR_AUTOPILOT_STYLE || "").trim() ||
    initialCfg.kidsCinemaStyle;
  const resolvedStyle = coerceStyle(rawStyle);

  const resolvedAiTier = (
    requestedAiTier === "CARBON_ORCHESTRATOR" ||
    requestedAiTier === "MAX_FREE_NO_EXTRA" ||
    requestedAiTier === "ULTRA_PAID_PRO"
      ? requestedAiTier
      : initialCfg.aiQualityTier || "CARBON_ORCHESTRATOR"
  ) as "CARBON_ORCHESTRATOR" | "MAX_FREE_NO_EXTRA" | "ULTRA_PAID_PRO";
  process.env.AI_QUALITY_TIER = resolvedAiTier;

  // On scheduled autopilot runs, prioritize VAR_AUTOPILOT_POST_MODE (defaulting to DIRECT_POST so videos publish publicly)
  const inputPostMode = (
    isScheduledExecution
      ? process.env.VAR_AUTOPILOT_POST_MODE ||
        process.env.INPUT_POST_MODE ||
        "DIRECT_POST"
      : process.env.INPUT_POST_MODE ||
        process.env.VAR_AUTOPILOT_POST_MODE ||
        initialCfg.tiktokPostMode ||
        "DIRECT_POST"
  ).trim();
  const inputCount = Math.min(3, Math.max(1, Number(process.env.INPUT_COUNT) || initialCfg.videosPerRun || 1));

  const renderOnly = inputPostMode === "RENDER_ONLY";
  const hasTikTokCredentials = Boolean(
    (process.env.UPLOAD_POST_API_KEY || "").trim() ||
      (process.env.TIKTOK_COOKIES_TXT || "").trim() ||
      (process.env.TIKTOK_COOKIES_BASE64 || "").trim() ||
      (initialCfg.uploadPostApiKey || "").trim(),
  );

  function buildCleanDoneSet(
    bgTime: ReturnType<typeof getBulgarianTime>,
    completedSlots: string[] | undefined,
    lastRunSlot: string | undefined,
  ) {
    const rawKeys = [...(completedSlots || [])];
    if (lastRunSlot) rawKeys.push(lastRunSlot);
    const { kept, pruned } = pruneImpossibleFutureSlotKeys(rawKeys, bgTime, 150);
    if (pruned.length > 0) {
      console.log(
        `🧹 Автоматично изчистени невалидни бъдещи слот-ключове от кеша (>150 мин напред): ${pruned.join(", ")}`,
      );
    }
    return {
      doneSet: new Set<string>(kept),
      keptCompleted: pruneImpossibleFutureSlotKeys(completedSlots || [], bgTime, 150).kept,
      lastRunWasPruned: Boolean(
        lastRunSlot && pruneImpossibleFutureSlotKeys([lastRunSlot], bgTime, 150).pruned.length > 0,
      ),
      prunedCount: pruned.length,
    };
  }

  async function listQueuedApprovedSlots(): Promise<Array<{ rel: any; meta: any }>> {
    const ghToken = (process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "").trim();
    const ghRepo = (process.env.GITHUB_REPOSITORY || "orhanislam/islamicreelsupdated").trim();
    if (!ghToken) return [];
    const relRes = await fetch(`https://api.github.com/repos/${ghRepo}/releases?per_page=100`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${ghToken}`,
        "User-Agent": "nur-autopilot-queue",
      },
    });
    if (!relRes.ok) return [];
    const rels: any[] = await relRes.json();
    const queuedItems: Array<{ rel: any; meta: any }> = [];
    for (const rel of rels || []) {
      if (!String(rel.tag_name || "").startsWith("hf-slot-")) continue;
      const m = String(rel.body || "").match(/```json\s*([\s\S]*?)```/i);
      if (!m) continue;
      try {
        const meta = JSON.parse(m[1]);
        if (meta && meta.queuedForSchedule === true && !meta.tiktokPublished && meta.status === "scheduled") {
          queuedItems.push({ rel, meta });
        }
      } catch {}
    }
    queuedItems.sort((a, b) => {
      const oa = Number(a.meta.queueOrder) || 999999;
      const ob = Number(b.meta.queueOrder) || 999999;
      if (oa !== ob) return oa - ob;
      return (
        (Number(a.meta.queuedAt) || Number(a.meta.createdAt) || 0) -
        (Number(b.meta.queuedAt) || Number(b.meta.createdAt) || 0)
      );
    });
    return queuedItems;
  }

  // Fast pre-check path for GitHub Actions workflow before installing FFmpeg / Whisper / Chrome
  if (checkScheduleOnly) {
    if (!isScheduledExecution) {
      console.log(
        `⚡ Manual trigger detected -> SHOULD_RUN=true (Engine=${resolvedVisualMode}, PostMode=${inputPostMode}, AI tier=${resolvedAiTier})`,
      );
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
    const ciDefaultSlots = ["11:00", "21:00"];
    const effectiveTimes =
      envScheduleList && envScheduleList.length > 0
        ? envScheduleList
        : initialCfg.scheduleTimes.join(",") === "12:00,17:30,20:00"
          ? ciDefaultSlots
          : initialCfg.scheduleTimes;
    const { doneSet } = buildCleanDoneSet(
      bgNow,
      initialCfg.completedScheduleSlots,
      initialCfg.lastRunScheduleSlot,
    );

    const matched = findActiveGitHubAutopilotSlot({
      bgTime: bgNow,
      scheduleTimes: effectiveTimes,
      doneSet,
      inputScheduledSlot,
    });
    if (matched) {
      const queued = await listQueuedApprovedSlots().catch(() => []);
      if (queued.length === 0) {
        console.log(
          `🔒 [САМО ОДОБРЕНИ СЛОТОВЕ] Активен час ${matched.slot} ч., но опашката с одобрени видеа е ПРАЗНА -> НЕ генерирам и НЕ качвам нищо! SHOULD_RUN=false`,
        );
        await writeGitHubOutput("SHOULD_RUN", "false");
        return;
      }
      console.log(
        `📅 [ОПАШКА] Активен час ${matched.slot} ч. (${matched.canonicalKey}) + ${queued.length} одобрени видеа (следващо: „${queued[0].meta.title}“) -> SHOULD_RUN=true`,
      );
      await writeGitHubOutput("SHOULD_RUN", "true");
    } else if (inputScheduledSlot) {
      console.log(`✅ БГ слот ${inputScheduledSlot} ч. вече е изпълнен за днес -> SHOULD_RUN=false`);
      await writeGitHubOutput("SHOULD_RUN", "false");
    } else {
      console.log(
        `⏱️ Няма неизпълнен активен слот (${bgNow.timeHm} ч., график: ${effectiveTimes.join(", ")}) -> SHOULD_RUN=false`,
      );
      await writeGitHubOutput("SHOULD_RUN", "false");
    }
    return;
  }

  const { getJobsDir, listServerRenderJobsDirect } = await import("../src/lib/render.functions");

  if (rawVisualMode && rawVisualMode !== resolvedVisualMode) {
    console.log(
      `🔄 Автоматично пренасочване на остарял 3D визуален режим "${rawVisualMode}" -> Pure 2D "${resolvedVisualMode}"`,
    );
  }
  if (rawCharacters && rawCharacters !== resolvedCharacters) {
    console.log(
      `🔄 Автоматично пренасочване на остарял 3D герой "${rawCharacters}" -> Pure 2D "${resolvedCharacters}"`,
    );
  }

  const ciScheduleOverride =
    envScheduleList && envScheduleList.length > 0
      ? envScheduleList
      : isScheduledExecution && initialCfg.scheduleTimes.join(",") === "12:00,17:30,20:00"
        ? ["11:00", "21:00"]
        : undefined;
  const bgNow = getBulgarianTime();
  const initialClean = buildCleanDoneSet(
    bgNow,
    initialCfg.completedScheduleSlots,
    initialCfg.lastRunScheduleSlot,
  );

  const cfg = await writeAutopilotConfigDirect({
    ...(envEnabledRaw === "true" || envEnabledRaw === "false"
      ? { enabled: envEnabledRaw === "true" }
      : {}),
    ...(ciScheduleOverride ? { scheduleTimes: ciScheduleOverride } : {}),
    visualMode: resolvedVisualMode as any,
    kidsCinemaCharacters: resolvedCharacters as any,
    kidsCinemaStyle: resolvedStyle as any,
    aiQualityTier: resolvedAiTier,
    uploadPostEnabled: !renderOnly && hasTikTokCredentials,
    ...(inputPostMode === "DIRECT_POST" || inputPostMode === "SELF_ONLY" || inputPostMode === "MEDIA_UPLOAD"
      ? { tiktokPostMode: inputPostMode }
      : {}),
    ...(initialClean.prunedCount > 0
      ? {
          completedScheduleSlots: initialClean.keptCompleted,
          ...(initialClean.lastRunWasPruned ? { lastRunScheduleSlot: undefined } : {}),
        }
      : {}),
    // Clear 75-min in-process anti-spam timer because CI runs already enforce strict per-slot deduplication
    ...(!renderOnly ? { lastAutopilotTikTokPublishAt: 0 } : {}),
  });

  console.log("==================================================================");
  console.log("🎬 Nur Islamic Reels — Sabr 2D Cinema (1080p60) • 100% Pure 2D Халал");
  console.log(`   🇧🇬 Българско време: ${bgNow.fullText}`);
  console.log(
    `   🧠 AI Оркестратор: ${cfg.aiQualityTier} | Engine: ${cfg.visualMode} | Герой: ${cfg.kidsCinemaCharacters} | Стил: ${cfg.kidsCinemaStyle}`,
  );
  console.log(
    `   📤 TikTok режим: ${renderOnly ? "RENDER_ONLY (само за сваляне)" : hasTikTokCredentials ? cfg.tiktokPostMode : "RENDER_ONLY (няма добавен TikTok ключ все още)"}`,
  );
  console.log("==================================================================");

  let matchedSlot: string | undefined;
  let matchedCanonicalKey: string | undefined;
  let matchedPrepSlotKey: string | undefined;
  let matchedPostSlotKey: string | undefined;

  if (isScheduledExecution) {
    if (!cfg.enabled) {
      console.log("⏸️ Автопилотът е изключен (AUTOPILOT_ENABLED=false). Приключване.");
      return;
    }

    const { doneSet } = buildCleanDoneSet(
      bgNow,
      cfg.completedScheduleSlots,
      cfg.lastRunScheduleSlot,
    );

    const matched = findActiveGitHubAutopilotSlot({
      bgTime: bgNow,
      scheduleTimes: cfg.scheduleTimes,
      doneSet,
      inputScheduledSlot,
    });
    if (!matched) {
      console.log(
        `⏱️ Текущо БГ време ${bgNow.timeHm} ч. — няма активен неизпълнен слот (${cfg.scheduleTimes.join(", ")}). Всичко е наред.`,
      );
      return;
    }

    matchedSlot = matched.slot;
    matchedCanonicalKey = matched.canonicalKey;
    matchedPrepSlotKey = matched.prepSlotKey;
    matchedPostSlotKey = matched.postSlotKey;
    process.env.NUR_EXACT_PUBLISH_SLOT_BG = matchedSlot;
    console.log(
      `⏰ Активен български слот по график: ${matchedSlot} ч. (${matchedCanonicalKey}) -> режим САМО ОДОБРЕНИ СЛОТОВЕ (без авто-генериране)...`,
    );

    // STRICT APPROVAL-ONLY SCHEDULED PUBLISHER:
    // Scheduled runs ONLY upload pre-approved queued slots and NEVER auto-generate new videos!
    const ghToken = (process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "").trim();
    const ghRepo = (process.env.GITHUB_REPOSITORY || "orhanislam/islamicreelsupdated").trim();
    if (!ghToken) {
      console.log("🔒 [САМО ОДОБРЕНИ СЛОТОВЕ] Липсва GH_TOKEN за четене на одобрената опашка — прекратявам без генериране.");
      return;
    }

    const ghHdrs = {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${ghToken}`,
      "User-Agent": "nur-autopilot-queue",
    };

    const queuedItems = await listQueuedApprovedSlots();
    if (queuedItems.length === 0) {
      console.log(
        "🔒 [САМО ОДОБРЕНИ СЛОТОВЕ] Няма одобрени видеа в графика — автоматичното генериране е спряно. Приключване без качване.",
      );
      return;
    }

    const { rel, meta } = queuedItems[0];
    console.log(
      `📅 [ОПАШКА] Намерено предварително одобрено видео #1/${queuedItems.length}: „${meta.title}“ (${rel.tag_name}) -> ще бъде качено точно в ${matchedSlot} ч. БГ!`,
    );

    const mp4Asset = (rel.assets || []).find((a: any) => a.name === "video.mp4");
    const proCoverAsset = (rel.assets || []).find((a: any) => a.name === "pro_cover.jpg");
    if (!mp4Asset) {
      throw new Error(`Queued release ${rel.tag_name} has no video.mp4 asset.`);
    }

    const outDir = path.resolve(process.cwd(), "autopilot_artifacts");
    await fs.mkdir(outDir, { recursive: true });
    const localMp4 = path.join(outDir, `${meta.id || rel.tag_name}.mp4`);
    const localProCover = path.join(outDir, `${meta.id || rel.tag_name}_pro_cover.jpg`);

    const dlMp4 = await fetch(mp4Asset.url, {
      headers: { Authorization: `Bearer ${ghToken}`, Accept: "application/octet-stream", "User-Agent": "nur-autopilot-queue" },
    });
    if (!dlMp4.ok) throw new Error(`Failed downloading queued video.mp4: HTTP ${dlMp4.status}`);
    await fs.writeFile(localMp4, Buffer.from(await dlMp4.arrayBuffer()));

    let hasProCover = false;
    if (proCoverAsset) {
      const dlCov = await fetch(proCoverAsset.url, {
        headers: { Authorization: `Bearer ${ghToken}`, Accept: "application/octet-stream", "User-Agent": "nur-autopilot-queue" },
      }).catch(() => null);
      if (dlCov && dlCov.ok) {
        const covBuf = Buffer.from(await dlCov.arrayBuffer());
        if (covBuf.length > 5000) {
          await fs.writeFile(localProCover, covBuf);
          hasProCover = true;
        }
      }
    }
    if (!hasProCover) {
      try {
        const cov = await generateProCoverForSlot({
          slotId: String(meta.id || rel.tag_name),
          title: String(meta.title || ""),
          scriptText: String(meta.scriptText || ""),
          caption: String(meta.caption || ""),
          mode: String(meta.mode || "dawah"),
          outPath: localProCover,
        });
        hasProCover = cov.sizeBytes > 5000;
        console.log(`🖼️ [ОПАШКА] Генерирана PRO корица: „${cov.headline}“ (${Math.round(cov.sizeBytes / 1024)} KB)`);
      } catch (covErr: any) {
        console.warn("[ОПАШКА] PRO cover generation warning:", covErr?.message || covErr);
      }
    }

    // Wait cleanly until the exact Bulgarian schedule minute (e.g. 11:00 or 21:00 BG) if pre-triggered early
    const [targetH, targetM] = matchedSlot.split(":").map((n) => Number(n));
    const targetMinOfDay = targetH * 60 + targetM;
    const waitStart = Date.now();
    while (Date.now() - waitStart < 29 * 60 * 1000) {
      const curBg = getBulgarianTime();
      const [curH, curM] = curBg.timeHm.split(":").map((n) => Number(n));
      const curMinOfDay = curH * 60 + curM;
      const diffMin = targetMinOfDay - curMinOfDay;
      if (diffMin <= 0 || diffMin > 60) break;
      console.log(`⏳ Изчакване на точния час ${matchedSlot}:00 ч. БГ (остават ~${diffMin} мин, сега е ${curBg.timeHm} ч.)...`);
      await sleep(Math.min(20_000, diffMin * 30_000));
    }

    const postMode = String(meta.scheduledPostMode || cfg.tiktokPostMode || "DIRECT_POST");
    const caption = String(meta.caption || `${meta.title} #ислям #напомняне #българия`);
    let published = false;
    let publishError = "";

    if (!renderOnly && hasTikTokCredentials) {
      // 1. Local Playwright TikTok daemon (127.0.0.1:8787)
      //    Hydrates cookies via POST /api/cookies and uploads via POST /api/upload-tiktok with PRO cover!
      try {
        const upRes = await uploadToLocalTikTokDaemon({
          videoPath: localMp4,
          coverPath: hasProCover ? localProCover : undefined,
          description: caption,
          postMode,
          headless: true,
        });
        if (upRes.published) {
          published = true;
          console.log(`🚀 [ОПАШКА] Успешно качено в TikTok (Playwright ${postMode}, proCover=${hasProCover}) в ${getBulgarianTime().timeHm} ч. БГ!`);
        } else {
          publishError = String(upRes.error || "Playwright upload failed");
        }
      } catch (e: any) {
        publishError = String(e?.message || e);
      }

      // 2. Fallback: Upload-Post API
      if (!published && process.env.UPLOAD_POST_API_KEY) {
        const up2 = await publishVideoViaUploadPostDirect({
          jobId: String(rel.tag_name || meta.id || `queued_${Date.now()}`),
          mp4FilePath: localMp4,
          coverImagePath: hasProCover ? localProCover : undefined,
          title: String(meta.title || "Напомняне"),
          caption,
          platforms: ["tiktok"],
        }).catch((e: any) => ({ published: false, error: String(e?.message || e) }));
        if (up2?.published) {
          published = true;
          publishError = "";
          console.log(`🚀 [ОПАШКА] Успешно качено в TikTok (Upload-Post ${postMode}, proCover=${hasProCover})!`);
        } else {
          publishError = publishError || String(up2?.error || "Upload-Post failed");
        }
      }
    }

    if (!renderOnly && hasTikTokCredentials && !published) {
      throw new Error(`Одобреното видео „${meta.title}“ не успя да се качи в TikTok: ${publishError || "неизвестна грешка"}`);
    }

    // Mark the HyperFrames Release slot as published and remove from schedule queue
    const updatedMeta = {
      ...meta,
      status: "published",
      queuedForSchedule: false,
      tiktokPublished: !renderOnly,
      tiktokPostMode: postMode,
      tiktokError: undefined,
      publishedSlotBg: matchedCanonicalKey,
      updatedAt: Date.now(),
      chatHistory: [
        ...(Array.isArray(meta.chatHistory) ? meta.chatHistory : []),
        {
          role: "assistant",
          text: `🚀 Автоматично качено в TikTok по график (${matchedSlot} ч. БГ • ${postMode})!`,
          createdAt: Date.now(),
        },
      ],
    };
    const newBody = `HYPERFRAMES_SLOT_META_JSON:\n\`\`\`json\n${JSON.stringify(updatedMeta, null, 2)}\n\`\`\``;
    await fetch(`https://api.github.com/repos/${ghRepo}/releases/${rel.id}`, {
      method: "PATCH",
      headers: { ...ghHdrs, "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `[v${updatedMeta.revision || 1}] ${updatedMeta.title}`,
        body: newBody,
      }),
    });

    // Mark today's scheduled slot done in Autopilot config
    const nextDone = Array.from(
      new Set(
        [
          ...(cfg.completedScheduleSlots || []),
          matchedCanonicalKey,
          matchedPrepSlotKey,
          matchedPostSlotKey,
        ].filter(Boolean) as string[],
      ),
    ).slice(-60);
    await writeAutopilotConfigDirect({
      ...(matchedPostSlotKey ? { lastRunScheduleSlot: matchedPostSlotKey } : {}),
      completedScheduleSlots: nextDone,
    }).catch(() => {});
    await syncStudioStateWithSupabaseDirect("push").catch(() => {});

    await fs.writeFile(
      path.join(outDir, "CAPTION_AND_METADATA.txt"),
      `Заглавие: ${meta.title}\nСлот: ${matchedCanonicalKey}\nРежим: ${postMode}\n\n${caption}\n`,
      "utf-8",
    );
    await fs.writeFile(
      path.join(outDir, "summary.json"),
      JSON.stringify(
        {
          engine: "HyperFrames Pre-Approved Scheduled Queue (Approval-Only)",
          slotTag: rel.tag_name,
          title: meta.title,
          scheduledSlot: matchedSlot,
          published,
          postMode,
          remainingInQueue: Math.max(0, queuedItems.length - 1),
          completedAtIso: new Date().toISOString(),
        },
        null,
        2,
      ),
      "utf-8",
    );
    console.log(
      `🎉 [ОПАШКА] Слот ${matchedSlot} ч. изпълнен с одобреното видео „${meta.title}“! Оставащи в опашката: ${Math.max(0, queuedItems.length - 1)}.`,
    );
    return;
  }

  // 3. Configure safe timeouts & QA repair deadline (fits comfortably inside 45m CI job timeout incl. QA self-heal & exact-time wait)
  const runStartMs = Date.now();
  const baseTimeoutMin = Math.max(
    18,
    Number(process.env.AUTOPILOT_RENDER_TIMEOUT_MIN || 34),
  );
  const baseDeadlineMs = runStartMs + baseTimeoutMin * 60 * 1000;
  const hardDeadlineMs = runStartMs + Math.max(baseTimeoutMin + 8, 42) * 60 * 1000;
  // Allow full in-place QA self-repair whenever >= 6 minutes remain in base budget (~28 min from run start)
  process.env.NUR_QA_REPAIR_DEADLINE_MS = String(baseDeadlineMs - 6 * 60 * 1000);

  // 4. Execute Autopilot generation + enqueue 1080x1920 @ 60fps Sabr 2D render
  const cycleRes = await runAutopilotCycleDirect({
    count: isScheduledExecution ? cfg.videosPerRun || 1 : inputCount,
    topic: inputTopic,
    contentMode:
      inputContentMode === "quran_only" || inputContentMode === "hadith_only" || inputContentMode === "explained_mix"
        ? inputContentMode
        : cfg.contentMode,
    triggerSource: isScheduledExecution ? "schedule" : "manual",
    targetScheduledSlot: matchedSlot,
    canonicalSlotKey: matchedCanonicalKey,
  });

  if (!cycleRes.success || cycleRes.jobIds.length === 0) {
    throw new Error(`Autopilot цикълът не стартира задачи: ${cycleRes.message}`);
  }

  console.log(
    `🎬 Стартирани ${cycleRes.jobIds.length} задачи в Sabr 2D Cinema (1080p60) опашката (budget=${baseTimeoutMin}m + publish grace): ${cycleRes.jobIds.join(", ")}`,
  );

  let finalJobs: any[] = [];
  let loggedGraceOnce = false;
  let lastProgressSignature = "";
  let lastProgressChangeMs = Date.now();

  try {
    // 5. Wait for backgroundRenderQueue (and Post-Render QA + TikTok upload) with active-progress & publish grace window
    while (Date.now() < hardDeadlineMs) {
      const allJobs = await listServerRenderJobsDirect();
      const tracked = cycleRes.jobIds.map((id) => allJobs.find((j) => j.id === id)).filter(Boolean);
      const pending = tracked.filter((j) => j.status === "queued" || j.status === "rendering");

      if (pending.length === 0 && tracked.length === cycleRes.jobIds.length) {
        finalJobs = tracked;
        break;
      }

      const progressSignature = tracked
        .map((j) => `${j.id}:${j.status}:${typeof j?.progressPercent === "number" ? j.progressPercent : -1}`)
        .join("|");
      if (progressSignature !== lastProgressSignature) {
        lastProgressSignature = progressSignature;
        lastProgressChangeMs = Date.now();
      }

      const activelyProgressing =
        pending.some((j) => typeof j?.progressPercent === "number" && j.progressPercent >= 25) &&
        Date.now() - lastProgressChangeMs <= 90_000;
      const activelyFinalizing =
        isTikTokDirectUploadBusy() ||
        pending.some((j) => typeof j?.progressPercent === "number" && j.progressPercent >= 90) ||
        activelyProgressing;

      if (Date.now() >= baseDeadlineMs) {
        if (!activelyFinalizing) {
          console.warn(
            `⚠️ Base ${baseTimeoutMin}m timeout reached and no job is actively progressing/finalizing/publishing -> stopping poll.`,
          );
          break;
        }
        if (!loggedGraceOnce) {
          loggedGraceOnce = true;
          console.log(
            `⏳ Base ${baseTimeoutMin}m budget reached while job is actively rendering/publishing (tiktokBusy=${isTikTokDirectUploadBusy()}, progressing=${activelyProgressing}) — extending grace window until completion (up to ${Math.round((hardDeadlineMs - runStartMs) / 60000)}m)...`,
          );
        }
      }

      const statusLine = tracked
        .map((j) => {
          const pct = j?.progressPercent;
          return `${j.id}: ${j.status}${typeof pct === "number" ? ` (${pct}%)` : ""}`;
        })
        .join(" | ");
      console.log(`⏳ [Sabr 2D Cinema 1080p60] ${statusLine}`);
      await sleep(4000);
    }

    if (finalJobs.length === 0) {
      throw new Error(
        `Рендирането превиши максималното време за изчакване (${baseTimeoutMin} мин + grace прозорец).`,
      );
    }

    // 6. Export MP4 + Cover + Caption artifacts into ./autopilot_artifacts/ (and retry TikTok upload once if needed)
    const outDir = path.resolve(process.cwd(), "autopilot_artifacts");
    await fs.mkdir(outDir, { recursive: true });
    const jobsDir = await getJobsDir();
    const exportedItems: any[] = [];
    const combinedMetadataBlocks: string[] = [];

    for (const job of finalJobs) {
      if (job.status !== "completed") {
        console.error(`❌ Задача ${job.id} завърши с грешка: ${job.error || "неизвестна грешка"}`);
        continue;
      }
      const srcMp4 = path.join(jobsDir, `${job.id}.mp4`);
      const srcThumb = path.join(jobsDir, `${job.id}_thumbnail.jpg`);
      const srcPinned = path.join(jobsDir, `${job.id}_pinned_comment.txt`);

      const blockedByQaOrApproval = Boolean(job.awaitingApproval) || job.qaReport?.passed === false;
      if (!renderOnly && hasTikTokCredentials && !job.tiktokPublished && !blockedByQaOrApproval) {
        const prevErr = String(job.tiktokPublishError || "");
        const unsafeToRetry = /Бутонът Post беше натиснат|15\/15|daily posting cap|CAPTCHA|Спряно от Post-Render QA|Анти-спам защита/i.test(prevErr);
        if (!unsafeToRetry) {
          console.log(
            `🔄 Повторен опит за директно TikTok публикуване на ${job.id} (режим=${cfg.tiktokPostMode || "DIRECT_POST"})...`,
          );
          const retryUp = await publishVideoViaUploadPostDirect({
            jobId: job.id,
            mp4FilePath: srcMp4,
            title: job.title || "Ислямско напомняне",
            caption: job.viralCaption || job.title || "",
            coverImagePath: srcThumb,
            force: true,
          }).catch((err: any) => ({
            published: false,
            error: String(err?.message || err),
            requestId: undefined,
          }));
          if (retryUp.published) {
            job.tiktokPublished = true;
            job.tiktokPublishRequestId = retryUp.requestId || `retry_${Date.now()}`;
            job.tiktokPublishError = undefined;
            const { updateStudioJobById } = await import("../src/lib/studio-db");
            await updateStudioJobById(job.id, (j) => {
              j.tiktokPublished = true;
              j.tiktokPublishRequestId = job.tiktokPublishRequestId;
              j.tiktokPublishError = undefined;
              j.tiktokPublishedAt = Date.now();
              j.awaitingApproval = false;
            }).catch(() => {});
            console.log(`✅ Повторният опит за TikTok публикуване на ${job.id} успя!`);
          } else if (retryUp.error) {
            job.tiktokPublishError = retryUp.error;
            console.error(`⚠️ TikTok публикуване за ${job.id} върна грешка: ${retryUp.error}`);
          }
        }
      } else if (blockedByQaOrApproval) {
        console.warn(`🛡️ Пропускам повторен опит за TikTok качване на ${job.id} — блокирано от Post-Render QA / изчаква одобрение.`);
      }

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
      const privacyMode = renderOnly ? "RENDER_ONLY" : cfg.tiktokPostMode || "DIRECT_POST";
      const captionBundle = [
        `ЗАГЛАВИЕ: ${job.title || ""}`,
        `SEO ЗАГЛАВИЕ: ${job.seoTitle || ""}`,
        `ENGINE: Sabr 2D Cinema (1080p60) [${job.data?.visualMode || cfg.visualMode}] | AI ОРКЕСТРАТОР: ${orchModel} | ГЕРОЙ: ${job.data?.kidsCinemaCharacters || cfg.kidsCinemaCharacters} | СТИЛ: ${job.data?.kidsCinemaStyle || cfg.kidsCinemaStyle || "flat_vector_safideen"}`,
        `QA ОДИТ: ${typeof qaScore === "number" ? `${qaScore}/100` : "n/a"}${qaSummary ? ` (${qaSummary})` : ""}`,
        `TIKTOK КАЧЕНО (${privacyMode}): ${job.tiktokPublished ? `ДА (${job.tiktokPublishRequestId || "OK"})` : `НЕ (${job.tiktokPublishError || "Готово за сваляне"})`}`,
        "",
        "=== TIKTOK ОПИСАНИЕ И ХАШТАГОВЕ ===",
        job.viralCaption || "",
        "",
        "=== ПЪРВИ ЗАКАЧЕН КОМЕНТАР ===",
        pinnedTxt,
      ].join("\n");
      await fs.writeFile(dstCaption, captionBundle, "utf-8");
      combinedMetadataBlocks.push(captionBundle);

      const mp4Stat = await fs.stat(dstMp4);
      exportedItems.push({
        jobId: job.id,
        title: job.title,
        seoTitle: job.seoTitle,
        engine: "Sabr 2D Cinema (1080p60)",
        orchestratorModel: orchModel,
        visualMode: job.data?.visualMode || cfg.visualMode,
        kidsCinemaCharacters: job.data?.kidsCinemaCharacters || cfg.kidsCinemaCharacters,
        kidsCinemaStyle: job.data?.kidsCinemaStyle || cfg.kidsCinemaStyle,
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
        `✅ Готово Sabr 2D Cinema (1080p60) видео: "${job.title}" (${(mp4Stat.size / (1024 * 1024)).toFixed(1)} MB, QA=${qaScore ?? "?"}/100, TikTok=${job.tiktokPublished ? privacyMode : "NOT_PUBLISHED"}) -> ${path.basename(dstMp4)}`,
      );
    }

    if (combinedMetadataBlocks.length > 0) {
      await fs.writeFile(
        path.join(outDir, "CAPTION_AND_METADATA.txt"),
        combinedMetadataBlocks.join("\n\n" + "=".repeat(64) + "\n\n"),
        "utf-8",
      );
    }

    const { formatGeminiUsageSummaryBg, getGeminiUsageSummary } = await import("../src/lib/gemini");
    console.log(formatGeminiUsageSummaryBg());

    await fs.writeFile(
      path.join(outDir, "summary.json"),
      JSON.stringify(
        {
          engine: "Sabr 2D Cinema (1080p60)",
          triggerMode: isScheduledExecution ? "schedule" : "manual",
          scheduledSlot: matchedSlot,
          bulgarianTime: bgNow.fullText,
          geminiUsage: getGeminiUsageSummary(),
          exportedItems,
        },
        null,
        2,
      ),
      "utf-8",
    );

    if (exportedItems.length === 0) {
      throw new Error("Нито едно видео не завърши успешно рендирането.");
    }

    const anyTikTokPublished = exportedItems.some((it) => it.tiktokPublished);
    const hitDailyCap = exportedItems.some((it) => /15\/15|daily posting cap/i.test(String(it.tiktokPublishError || "")));

    // 7. Mark the scheduled Bulgarian slot as completed ONLY when render (& TikTok publish, if enabled) succeeded!
    if (
      isScheduledExecution &&
      matchedCanonicalKey &&
      (renderOnly || !hasTikTokCredentials || anyTikTokPublished || hitDailyCap)
    ) {
      const nextDone = Array.from(
        new Set(
          [
            ...(cfg.completedScheduleSlots || []),
            matchedCanonicalKey,
            matchedPrepSlotKey,
            matchedPostSlotKey,
          ].filter(Boolean) as string[],
        ),
      ).slice(-60);
      await writeAutopilotConfigDirect({
        ...(matchedPostSlotKey ? { lastRunScheduleSlot: matchedPostSlotKey } : {}),
        completedScheduleSlots: nextDone,
      }).catch((err) => {
        console.warn("[autopilot] Failed to persist completed schedule slot:", err);
      });
    }

    // Sync updated history & memory to Supabase Cloud Mirror if configured
    await syncStudioStateWithSupabaseDirect("push").catch(() => {});

    if (!renderOnly && hasTikTokCredentials && !anyTikTokPublished && !hitDailyCap) {
      const firstErr = exportedItems.map((it) => it.tiktokPublishError).find(Boolean) || "неизвестна грешка при TikTok качване";
      throw new Error(`MP4 видеото е рендирано и качено за сваляне, но TikTok публикуването не успя: ${firstErr}`);
    }

    console.log(
      `\n🎉 Успешно завършени ${exportedItems.length} видеа със Sabr 2D Cinema (1080p60) Pure 2D двигател!`,
    );
  } finally {
    // Never leave an incomplete CI job as "queued" or "rendering" in saved state cache
    const trackedIds = new Set(cycleRes.jobIds);
    await mutateStudioJobs(async ({ jobs, save }) => {
      let changed = false;
      for (const j of jobs) {
        if (j && trackedIds.has(j.id) && (j.status === "queued" || j.status === "rendering")) {
          j.status = "error";
          j.error = j.error || "GitHub Autopilot run aborted or timed out before completion";
          changed = true;
        }
      }
      if (changed) {
        await save(jobs, { reason: "ci_mark_aborted_jobs", skipEvent: true });
      }
    }).catch(() => {});

    // Always clean bulky MP4s/MP3s inside ~/.islamicreels_jobs before GitHub Actions saves lightweight state cache
    // (all finished MP4s are already copied into ./autopilot_artifacts/ for artifact upload!)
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

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ GitHub Autopilot грешка:", err);
    process.exit(1);
  });
