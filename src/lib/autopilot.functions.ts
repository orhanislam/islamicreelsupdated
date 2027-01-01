import { createServerFn } from "@tanstack/react-start";
import { getJobsDir } from "./render.functions";
import { createTask, updateTask } from "./tasks-engine";
import { getNextTawheedTopic } from "./tawheed-taxonomy";
import { readAiMemory } from "./memory.functions";
import { auditAndRefineProposal } from "./smart-script-auditor";
import { generateTikTokSEOTitle, formatViralSocialCaption, generatePinnedFirstComment, generateTikTokSearchTriggerPack } from "./caption.functions";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";
import { getSalafiTimeAwareStrategy, getTodayProgramSchedule } from "./viral-strategy";
import {
  assertSafeExternalWebhookUrl,
  assertSafeJobId,
  autopilotConfigUpdateSchema,
  isMaskedSecret,
  maskSecretKey,
  mergeMaskedSecret,
  schedulePublishInputSchema,
} from "./api-security";
import { emitStudioEvent } from "./studio-events";
import { scheduleSupabaseMirror } from "./studio-db";

export interface AutopilotHistoryEntry {
  id: string;
  timestamp: number;
  triggerSource: "schedule" | "manual";
  count: number;
  titles: string[];
  jobIds: string[];
  status: "completed" | "failed";
  error?: string;
}

export type AutopilotKidsCinemaStyle =
  | "painterly_ghibli"
  | "storybook_cartoon_saloon"
  | "stylized_3d_pixar"
  | "flat_vector_safideen"
  | "sabr_3d_diorama"
  | "safideen_velvet_gold"
  | "auto_live_rotate";

export const AUTOPILOT_KIDS_CINEMA_ROTATION_STYLES = [
  "flat_vector_safideen",
  "storybook_cartoon_saloon",
  "painterly_ghibli",
  "safideen_velvet_gold",
] as const;

export function resolveAutopilotKidsCinemaStyle(
  configuredStyle: AutopilotKidsCinemaStyle | string | undefined,
  rotationIndex = 0,
  forceRotateForAutopilot = false,
): (typeof AUTOPILOT_KIDS_CINEMA_ROTATION_STYLES)[number] {
  if (
    !forceRotateForAutopilot &&
    configuredStyle &&
    configuredStyle !== "auto_live_rotate" &&
    (AUTOPILOT_KIDS_CINEMA_ROTATION_STYLES as readonly string[]).includes(configuredStyle)
  ) {
    return configuredStyle as (typeof AUTOPILOT_KIDS_CINEMA_ROTATION_STYLES)[number];
  }
  const idx =
    Math.abs(Math.floor(Number(rotationIndex) || 0)) %
    AUTOPILOT_KIDS_CINEMA_ROTATION_STYLES.length;
  return AUTOPILOT_KIDS_CINEMA_ROTATION_STYLES[idx];
}

export interface AutopilotConfig {
  enabled: boolean;
  scheduleTimes: string[]; // Format: ["09:00", "18:00"]
  prepareInAdvanceMinutes?: number; // Pre-render and stage video X minutes before post time (default: 60 min)
  videosPerRun: number; // Unlimited practical batch (1 to 100)
  contentMode: "explained_mix" | "quran_only" | "hadith_only";
  visualMode?:
    | "sabr_stories_2d"
    | "hyperframes_live"
    | "kids_cinema"
    | "live_tiktok_cinema"
    | "meshy_blender_3d"
    | "ai_cinema_film"
    | "tanzil_vector"
    | "motion_graphics"
    | "open_higgsfield"
    | "ai_3d_animated"
    | "pexels_broll"
    | "google_flow_clips";
  /** Kids-Cinema art style (supports 2D styles + auto_live_rotate across consecutive runs) */
  kidsCinemaStyle?: AutopilotKidsCinemaStyle;
  /** Character mode (default Pure 2D faceless silhouettes; legacy shaykh_3d_halal kept in union for backward compat) */
  kidsCinemaCharacters?: "none" | "faceless_silhouettes" | "shaykh_3d_halal";
  /** AI Orchestrator tier: Gemini 4 Carbon Boss + Hydrogen Workers (default) vs Free Hydrogen only vs Ultra Pro */
  aiQualityTier?: "CARBON_ORCHESTRATOR" | "MAX_FREE_NO_EXTRA" | "ULTRA_PAID_PRO";
  /** One-time migration marker: legacy live_tiktok_cinema default -> kids_cinema */
  kidsCinemaMigrated?: boolean;
  /** One-time migration marker: legacy meshy_blender_3d / motion_graphics / none -> kids_cinema + shaykh_3d_halal */
  shaykh3dEngineMigrated?: boolean;
  /** Migration marker: static kids_cinema -> real Blender 4.2 3D + articulated @sabr.stories4 story animation */
  real3dSabrEngineMigrated?: boolean;
  /** Migration marker: legacy noisy Blender primitives -> Pixar/UE5 Close-Up 3D Animated Film Engine */
  cinema3dFilmEngineMigrated?: boolean;
  /** Migration marker: Variant A — Blender 4.2 Real 3D Engine 2.0 (Poly Haven CC0 + 23-bone Pixar Rig + Mixamo) */
  blender3dEngineV2Migrated?: boolean;
  /** One-time migration marker: legacy 3D Blender / shaykh_3d_halal -> 100% Pure 2D @sabr.stories4 engine */
  pure2dSabrEngineMigrated?: boolean;
  motionPalette?:
    | "auto"
    | "emerald_royal"
    | "midnight_sapphire"
    | "desert_amber"
    | "parchment_scholar"
    | "obsidian_glow";
  autoDownloadOnOpen: boolean;
  webhookUrl: string;
  uploadPostEnabled: boolean;
  requireApprovalBeforeUpload?: boolean;
  uploadPostApiKey: string;
  hasUploadPostApiKey?: boolean;
  uploadPostUser: string;
  uploadPostPlatforms: Array<"tiktok" | "instagram" | "youtube">;
  tiktokPostMode?: "SELF_ONLY" | "DIRECT_POST" | "MEDIA_UPLOAD";
  lastRunAt?: number;
  lastRunScheduleSlot?: string;
  /** Persistent per-slot history (last 60 keys) preventing multi-slot ping-pong triggers (e.g. 17:30 vs 20:00) */
  completedScheduleSlots?: string[];
  /** Timestamp (ms) of the last successful automatic TikTok publish (75-min anti-spam cooldown guard) */
  lastAutopilotTikTokPublishAt?: number;
  lastRunStatus?: "idle" | "running" | "completed" | "failed";
  lastRunMessage?: string;
  totalAutopilotVideos: number;
  historyLog: AutopilotHistoryEntry[];
  timezone?: string; // "Europe/Sofia"
  serverBulgarianTime?: string;
  serverBulgarianFullText?: string;
  nextScheduledRunText?: string;
}

import {
  getBulgarianTime,
  getNextBulgarianRun,
  buildBulgarianScheduledIso,
  getBulgarianUtcOffset,
} from "./bulgarian-time";
export {
  getBulgarianTime,
  getNextBulgarianRun,
  buildBulgarianScheduledIso,
  getBulgarianUtcOffset,
};

export const DEFAULT_UPLOAD_POST_API_KEY =
  (typeof process !== "undefined" && process.env?.UPLOAD_POST_API_KEY) || "";

export const DEFAULT_UPLOAD_POST_USER =
  (typeof process !== "undefined" && process.env?.UPLOAD_POST_USER) || "default";

export const DEFAULT_AUTOPILOT_CONFIG: AutopilotConfig = {
  enabled: true,
  scheduleTimes: ["12:00", "17:30", "20:00"],
  prepareInAdvanceMinutes: 120,
  videosPerRun: 1,
  contentMode: "explained_mix",
  visualMode: "sabr_stories_2d",
  kidsCinemaStyle: "flat_vector_safideen",
  kidsCinemaCharacters: "faceless_silhouettes",
  aiQualityTier: "CARBON_ORCHESTRATOR",
  kidsCinemaMigrated: true,
  shaykh3dEngineMigrated: true,
  real3dSabrEngineMigrated: true,
  cinema3dFilmEngineMigrated: true,
  blender3dEngineV2Migrated: true,
  pure2dSabrEngineMigrated: true,
  motionPalette: "auto",
  autoDownloadOnOpen: true,
  webhookUrl: "",
  uploadPostEnabled: true,
  uploadPostApiKey: DEFAULT_UPLOAD_POST_API_KEY,
  uploadPostUser: DEFAULT_UPLOAD_POST_USER,
  uploadPostPlatforms: ["tiktok"],
  tiktokPostMode: "SELF_ONLY",
  lastRunStatus: "idle",
  lastRunMessage: "Автопилотът е готов (Sabr 2D Минималистична Анимация 1080p60 — 100% Халал 2D без 3D).",
  totalAutopilotVideos: 0,
  historyLog: [],
};

const GLOBAL_AUTOPILOT_RUNTIME_KEY = "__ISLAMIC_REELS_AUTOPILOT_RUNTIME_V2__";
type AutopilotRuntimeSingleton = {
  configWriteLock: Promise<any>;
  activePublishingJobIds: Set<string>;
  triggeredSlotKeys: Set<string>;
  isProcessingScheduledUploads: boolean;
  isAutopilotCycleRunning: boolean;
};

function getAutopilotRuntime(): AutopilotRuntimeSingleton {
  const g = globalThis as any;
  if (!g[GLOBAL_AUTOPILOT_RUNTIME_KEY]) {
    g[GLOBAL_AUTOPILOT_RUNTIME_KEY] = {
      configWriteLock: Promise.resolve(),
      activePublishingJobIds: new Set<string>(),
      triggeredSlotKeys: new Set<string>(),
      isProcessingScheduledUploads: false,
      isAutopilotCycleRunning: false,
    } as AutopilotRuntimeSingleton;
  }
  const rt = g[GLOBAL_AUTOPILOT_RUNTIME_KEY] as AutopilotRuntimeSingleton;
  if (!rt.triggeredSlotKeys) rt.triggeredSlotKeys = new Set<string>();
  return rt;
}

function withConfigLock<T>(fn: () => Promise<T>): Promise<T> {
  const rt = getAutopilotRuntime();
  const next = rt.configWriteLock.then(
    () => fn(),
    () => fn(),
  );
  rt.configWriteLock = next.catch(() => {});
  return next;
}

async function getAutopilotConfigFilePath(): Promise<string> {
  const path = await import("path");
  const dir = await getJobsDir();
  return path.join(dir, "autopilot_config.json");
}

const LEGACY_3D_VISUAL_MODES = new Set([
  "meshy_blender_3d",
  "ai_cinema_film",
  "ai_3d_animated",
]);

export function normalizeConfig(raw: Partial<AutopilotConfig> | null | undefined): AutopilotConfig {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_AUTOPILOT_CONFIG, historyLog: [] };
  }
  const scheduleTimes = Array.isArray(raw.scheduleTimes)
    ? raw.scheduleTimes
        .map((t) => String(t || "").trim())
        .filter((t) => /^\d{2}:\d{2}$/.test(t))
    : DEFAULT_AUTOPILOT_CONFIG.scheduleTimes;

  const videosPerRun = Math.min(100, Math.max(1, Number(raw.videosPerRun) || DEFAULT_AUTOPILOT_CONFIG.videosPerRun));
  const contentMode =
    raw.contentMode === "quran_only" || raw.contentMode === "hadith_only" || raw.contentMode === "explained_mix"
      ? raw.contentMode
      : "explained_mix";

  const rawVisualMode = raw.visualMode;
  const rawCharacters = raw.kidsCinemaCharacters;
  const needsPure2DSabrMigration = !raw.pure2dSabrEngineMigrated;
  const shouldMigrateToPure2DSabr =
    needsPure2DSabrMigration &&
    (LEGACY_3D_VISUAL_MODES.has(String(rawVisualMode || "")) || rawCharacters === "shaykh_3d_halal");

  const resolvedVisualMode: NonNullable<AutopilotConfig["visualMode"]> =
    shouldMigrateToPure2DSabr
      ? "sabr_stories_2d"
      : rawVisualMode === "sabr_stories_2d" ||
          rawVisualMode === "hyperframes_live" ||
          rawVisualMode === "kids_cinema" ||
          rawVisualMode === "live_tiktok_cinema" ||
          rawVisualMode === "pexels_broll" ||
          rawVisualMode === "ai_3d_animated" ||
          rawVisualMode === "motion_graphics" ||
          rawVisualMode === "tanzil_vector" ||
          rawVisualMode === "meshy_blender_3d" ||
          rawVisualMode === "ai_cinema_film" ||
          rawVisualMode === "open_higgsfield"
        ? rawVisualMode
        : "sabr_stories_2d";

  const resolvedKidsStyle: AutopilotKidsCinemaStyle =
    shouldMigrateToPure2DSabr
      ? "flat_vector_safideen"
      : raw.kidsCinemaStyle === "storybook_cartoon_saloon" ||
          raw.kidsCinemaStyle === "stylized_3d_pixar" ||
          raw.kidsCinemaStyle === "flat_vector_safideen" ||
          raw.kidsCinemaStyle === "painterly_ghibli" ||
          raw.kidsCinemaStyle === "sabr_3d_diorama" ||
          raw.kidsCinemaStyle === "safideen_velvet_gold" ||
          raw.kidsCinemaStyle === "auto_live_rotate"
        ? raw.kidsCinemaStyle
        : DEFAULT_AUTOPILOT_CONFIG.kidsCinemaStyle || "flat_vector_safideen";

  const resolvedKidsCharacters: NonNullable<AutopilotConfig["kidsCinemaCharacters"]> =
    shouldMigrateToPure2DSabr
      ? "faceless_silhouettes"
      : rawCharacters === "shaykh_3d_halal" ||
          rawCharacters === "faceless_silhouettes" ||
          rawCharacters === "none"
        ? rawCharacters
        : DEFAULT_AUTOPILOT_CONFIG.kidsCinemaCharacters || "faceless_silhouettes";

  const resolvedLastRunMessage =
    shouldMigrateToPure2DSabr && typeof raw.lastRunMessage === "string" && /blender|3d/i.test(raw.lastRunMessage)
      ? DEFAULT_AUTOPILOT_CONFIG.lastRunMessage
      : raw.lastRunMessage || DEFAULT_AUTOPILOT_CONFIG.lastRunMessage;

  return {
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_AUTOPILOT_CONFIG.enabled,
    scheduleTimes: scheduleTimes.length > 0 ? scheduleTimes : ["09:00"],
    prepareInAdvanceMinutes:
      typeof raw.prepareInAdvanceMinutes === "number" && raw.prepareInAdvanceMinutes >= 0
        ? Math.min(240, raw.prepareInAdvanceMinutes)
        : DEFAULT_AUTOPILOT_CONFIG.prepareInAdvanceMinutes,
    videosPerRun,
    contentMode,
    visualMode: resolvedVisualMode,
    kidsCinemaStyle: resolvedKidsStyle,
    kidsCinemaCharacters: resolvedKidsCharacters,
    aiQualityTier:
      raw.aiQualityTier === "MAX_FREE_NO_EXTRA" ||
      raw.aiQualityTier === "ULTRA_PAID_PRO" ||
      raw.aiQualityTier === "CARBON_ORCHESTRATOR"
        ? raw.aiQualityTier
        : DEFAULT_AUTOPILOT_CONFIG.aiQualityTier || "CARBON_ORCHESTRATOR",
    kidsCinemaMigrated: true,
    shaykh3dEngineMigrated: true,
    real3dSabrEngineMigrated: true,
    cinema3dFilmEngineMigrated: true,
    blender3dEngineV2Migrated: true,
    pure2dSabrEngineMigrated: true,
    motionPalette:
      raw.motionPalette === "emerald_royal" ||
      raw.motionPalette === "midnight_sapphire" ||
      raw.motionPalette === "desert_amber" ||
      raw.motionPalette === "parchment_scholar" ||
      raw.motionPalette === "obsidian_glow" ||
      raw.motionPalette === "auto"
        ? raw.motionPalette
        : "auto",
    autoDownloadOnOpen:
      typeof raw.autoDownloadOnOpen === "boolean"
        ? raw.autoDownloadOnOpen
        : DEFAULT_AUTOPILOT_CONFIG.autoDownloadOnOpen,
    webhookUrl: typeof raw.webhookUrl === "string" ? raw.webhookUrl.trim() : "",
    uploadPostEnabled:
      typeof raw.uploadPostEnabled === "boolean"
        ? raw.uploadPostEnabled
        : DEFAULT_AUTOPILOT_CONFIG.uploadPostEnabled,
    requireApprovalBeforeUpload:
      typeof raw.requireApprovalBeforeUpload === "boolean"
        ? raw.requireApprovalBeforeUpload
        : false,
    uploadPostApiKey:
      typeof raw.uploadPostApiKey === "string" && raw.uploadPostApiKey.trim().length > 0
        ? raw.uploadPostApiKey.trim()
        : DEFAULT_UPLOAD_POST_API_KEY,
    uploadPostUser:
      typeof raw.uploadPostUser === "string" && raw.uploadPostUser.trim().length > 0
        ? raw.uploadPostUser.trim()
        : DEFAULT_UPLOAD_POST_USER,
    uploadPostPlatforms:
      Array.isArray(raw.uploadPostPlatforms) && raw.uploadPostPlatforms.length > 0
        ? (raw.uploadPostPlatforms.filter((p) =>
            p === "tiktok" || p === "instagram" || p === "youtube",
          ) as Array<"tiktok" | "instagram" | "youtube">)
        : ["tiktok"],
    tiktokPostMode:
      raw.tiktokPostMode === "MEDIA_UPLOAD" ||
      raw.tiktokPostMode === "DIRECT_POST" ||
      raw.tiktokPostMode === "SELF_ONLY"
        ? raw.tiktokPostMode
        : "SELF_ONLY",
    lastRunAt: typeof raw.lastRunAt === "number" ? raw.lastRunAt : undefined,
    lastRunScheduleSlot: typeof raw.lastRunScheduleSlot === "string" ? raw.lastRunScheduleSlot : undefined,
    completedScheduleSlots: Array.isArray(raw.completedScheduleSlots)
      ? Array.from(new Set(raw.completedScheduleSlots.map((s) => String(s || "").trim()).filter(Boolean))).slice(-60)
      : [],
    lastAutopilotTikTokPublishAt:
      typeof raw.lastAutopilotTikTokPublishAt === "number" ? raw.lastAutopilotTikTokPublishAt : undefined,
    lastRunStatus: raw.lastRunStatus || "idle",
    lastRunMessage: resolvedLastRunMessage,
    totalAutopilotVideos: Number(raw.totalAutopilotVideos) || 0,
    historyLog: Array.isArray(raw.historyLog) ? raw.historyLog.slice(0, 30) : [],
    timezone: "Europe/Sofia",
    serverBulgarianTime: getBulgarianTime().timeHm,
    serverBulgarianFullText: getBulgarianTime().fullText,
    nextScheduledRunText: getNextBulgarianRun(scheduleTimes)?.formattedText || "Няма зададен час",
  };
}

export async function readAutopilotConfigDirect(): Promise<AutopilotConfig> {
  // Ensure the background scheduler is awake on every direct configuration access
  try {
    initAutopilotScheduler();
  } catch {}

  try {
    const filePath = await getAutopilotConfigFilePath();
    const { readJsonWithBackupRecovery } = await import("./fortress-guards");
    const rawCfg = await readJsonWithBackupRecovery<Partial<AutopilotConfig> | null>(filePath, null);
    return normalizeConfig(rawCfg);
  } catch {
    return { ...DEFAULT_AUTOPILOT_CONFIG, historyLog: [] };
  }
}

export function toClientSafeAutopilotConfig(cfg: AutopilotConfig): AutopilotConfig {
  const hasRealKey = Boolean(
    cfg.uploadPostApiKey && !isMaskedSecret(cfg.uploadPostApiKey) && cfg.uploadPostApiKey.trim().length > 0,
  );
  return {
    ...cfg,
    uploadPostApiKey: maskSecretKey(cfg.uploadPostApiKey),
    hasUploadPostApiKey: hasRealKey,
  };
}

export async function writeAutopilotConfigDirect(
  updates: Partial<AutopilotConfig>,
): Promise<AutopilotConfig> {
  // Validate external Webhook URL against SSRF immediately at write boundary
  if (typeof updates?.webhookUrl === "string" && updates.webhookUrl.trim().length > 0) {
    await assertSafeExternalWebhookUrl(updates.webhookUrl.trim(), { skipDnsLookup: true });
  }

  // If user enabled autopilot, automatically ensure uploadPostEnabled is true if API key is present
  if (updates.enabled === true && updates.uploadPostEnabled === undefined) {
    updates.uploadPostEnabled = true;
  }

  return withConfigLock(async () => {
    const filePath = await getAutopilotConfigFilePath();
    const { readJsonWithBackupRecovery, writeJsonWithBackup } = await import("./fortress-guards");
    const rawCur = await readJsonWithBackupRecovery<Partial<AutopilotConfig> | null>(filePath, null);
    const current = normalizeConfig(rawCur);
    const resolvedApiKey = mergeMaskedSecret(updates.uploadPostApiKey, current.uploadPostApiKey);
    const merged = normalizeConfig({
      ...current,
      ...updates,
      uploadPostApiKey: resolvedApiKey,
    });
    await writeJsonWithBackup(filePath, merged);
    emitStudioEvent({
      type: "autopilot:updated",
      status: merged.lastRunStatus,
      timestamp: Date.now(),
    });
    const safeMirrorSnap = toClientSafeAutopilotConfig(merged);
    scheduleSupabaseMirror("autopilot_config", async () => safeMirrorSnap);
    return merged;
  });
}

export const getAutopilotConfig = createServerFn({ method: "POST" }).handler(async () => {
  initAutopilotScheduler();
  const cfg = await readAutopilotConfigDirect();
  return toClientSafeAutopilotConfig(cfg);
});

export const updateAutopilotConfig = createServerFn({ method: "POST" })
  .validator((input: Partial<AutopilotConfig>) =>
    autopilotConfigUpdateSchema.parse(input || {}) as Partial<AutopilotConfig>,
  )
  .handler(async ({ data }) => {
    const updated = await writeAutopilotConfigDirect(data);
    return toClientSafeAutopilotConfig(updated);
  });

export interface WebhookDispatchPayload {
  event: "video_completed" | "webhook_test";
  jobId: string;
  title: string;
  seoTitle: string;
  caption: string;
  downloadUrl: string;
  videoUrl?: string;
  isAutopilot?: boolean;
  completedAt: number;
}

export async function dispatchAutopilotWebhookDirect(
  payload: WebhookDispatchPayload,
  overrideWebhookUrl?: string,
): Promise<{ sent: boolean; status?: number; error?: string }> {
  const config = await readAutopilotConfigDirect();
  const targetUrl = (overrideWebhookUrl ?? config.webhookUrl ?? "").trim();
  if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
    return { sent: false, error: "Няма конфигуриран валиден Webhook URL." };
  }

  try {
    const validatedUrl = await assertSafeExternalWebhookUrl(targetUrl);
    const res = await fetch(validatedUrl.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "IslamicReelsStudio-Autopilot/2.0",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { sent: false, status: res.status, error: `HTTP статус ${res.status}` };
    }
    return { sent: true, status: res.status };
  } catch (err: any) {
    return { sent: false, error: String(err?.message || err) };
  }
}

export const testAutopilotWebhook = createServerFn({ method: "POST" })
  .validator((input?: { webhookUrl?: string }) => input || {})
  .handler(async ({ data }) => {
    const sampleTitle = "[Коран 13:28] Покоят на сърцата при споменаването на Аллах";
    const seoTitle = generateTikTokSEOTitle(sampleTitle);
    const caption = formatViralSocialCaption(sampleTitle, undefined, {
      title: sampleTitle,
      hookQuestion: "Защо усещате необяснима тежест в гърдите си, дори когато привидно имате всичко?",
      dalilText:
        "Онези, които вярват и сърцата им се успокояват при споменаването на Аллах. А нима не със споменаването на Аллах се успокояват сърцата?",
      explanation:
        "Човешкото сърце е сътворено така, че намира истински покой и сигурност единствено в споменаването на Единствения Творец и Таухида.",
      actionStep: "Кажете искрено „Субханаллах“ и споделете това видео за садака джария!",
      isQuran: true,
    });

    return await dispatchAutopilotWebhookDirect(
      {
        event: "webhook_test",
        jobId: `test_job_${Date.now()}`,
        title: sampleTitle,
        seoTitle,
        caption,
        downloadUrl: "/api/download/test_job",
        videoUrl: "/api/download/test_job?inline=1",
        isAutopilot: true,
        completedAt: Date.now(),
      },
      data?.webhookUrl,
    );
  });

/**
 * Ensures any MP4 file sent to Upload-Post / TikTok Direct Post API is encoded
 * in True H.264 High Profile (High@L4.1, 1080x1920, CABAC, B-frames, progressive)
 * with strictly ONE clean H.264 video stream and ONE AAC audio stream.
 * 
 * CRITICAL FIX: NEVER embed an MJPEG attached_pic stream into the MP4 container for TikTok!
 * Having multiple video streams (H.264 + MJPEG attached_pic) causes TikTok's ingestion service
 * to reject native passthrough and fall back to blurry 540p / 720p 1.5 Mbps recompression.
 * The cover art is sent natively via Upload-Post Cloudflare R2 media_url & multipart image form fields.
 */
async function ensureHighProfileMasterForUploadPost(
  mp4FilePath: string,
  _coverImagePath?: string,
): Promise<void> {
  try {
    const { execFile } = await import("child_process");
    const util = await import("util");
    const fs = (await import("fs")).promises;
    const execFileAsync = util.promisify(execFile);

    const { resolveFfmpegBin, resolveFfprobeBin } = await import("./ffmpeg-bin");
    const ffmpegPath = resolveFfmpegBin();
    const ffprobePath = resolveFfprobeBin();

    const { stdout: probeStreams } = await execFileAsync(ffprobePath, [
      "-v",
      "error",
      "-show_entries",
      "stream=index,codec_type,codec_name,profile,width,height,bit_rate,disposition",
      "-of",
      "json",
      mp4FilePath,
    ]);
    const probeJson = JSON.parse(probeStreams || "{}");
    const streams = probeJson?.streams || [];
    const videoStreams = streams.filter((s: any) => s.codec_type === "video");
    const v0 = videoStreams[0];
    if (!v0) return;

    const profile = String(v0.profile || "");
    const width = Number(v0.width) || 0;
    const height = Number(v0.height) || 0;
    const bitRate = Number(v0.bit_rate) || 0;

    const statOrig = await fs.stat(mp4FilePath).catch(() => null);
    const sizeBytes = statOrig?.size || 0;
    const isUnderIos280MbCap = sizeBytes <= 280 * 1024 * 1024;

    // Check if the MP4 contains multiple video streams (e.g. an attached_pic mjpeg stream from a prior remux)
    const hasMultipleVideoStreams = videoStreams.length > 1;

    // Preserve True 1080p 30fps & 60fps High Profile masters up to 18 Mbps & <= 280 MB bit-identically!
    // (NEVER downgrade a crisp 1080p 60fps render back down to 30fps!)
    const isOptimal1080pHighProfile =
      !hasMultipleVideoStreams &&
      profile.toLowerCase().includes("high") &&
      width === 1080 &&
      height === 1920 &&
      bitRate > 0 &&
      bitRate <= 18_000_000 &&
      isUnderIos280MbCap;

    if (isOptimal1080pHighProfile) {
      console.log(
        `[upload-post] ${mp4FilePath} is optimal True 1080p High Profile (1 stream, ${(bitRate / 1e6).toFixed(1)} Mbps, ${(sizeBytes / (1024 * 1024)).toFixed(1)} MB <= 280 MB). Ready for TikTok direct ingest.`,
      );
      return;
    }

    if (hasMultipleVideoStreams && width === 1080 && height === 1920 && bitRate <= 18_000_000 && isUnderIos280MbCap) {
      // If resolution is already 1080p and bitrate is within target, cleanly strip out any secondary attached_pic / mjpeg streams without re-encoding!
      console.log(`[upload-post] Stripping secondary attached_pic video stream from ${mp4FilePath} to prevent TikTok recompression blur...`);
      const cleanedPath = `${mp4FilePath}.clean.mp4`;
      await execFileAsync(ffmpegPath, [
        "-y",
        "-i",
        mp4FilePath,
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        cleanedPath,
      ]);
      const stat = await fs.stat(cleanedPath).catch(() => null);
      if (stat && stat.size > 50_000) {
        await fs.rename(cleanedPath, mp4FilePath);
        console.log(`[upload-post] Cleaned container: single video stream preserved (${(stat.size / (1024 * 1024)).toFixed(1)} MB).`);
      } else {
        await fs.unlink(cleanedPath).catch(() => {});
      }
      return;
    }

    console.log(
      `[upload-post] Remastering ${mp4FilePath} from (${profile}, ${width}x${height}, ${(bitRate / 1e6).toFixed(1)} Mbps) -> Clean High@L4.2 1080p HD (14M Peak <=280MB Anti-Pixelation Master)...`,
    );

    const remasteredPath = `${mp4FilePath}.hq_remaster.mp4`;
    const { getH264VideoEncoderArgs } = await import("./ffmpeg-bin");
    const ffmpegArgs = [
      "-y",
      "-i",
      mp4FilePath,
      "-map",
      "0:v:0",
      "-map",
      "0:a?",
      "-vf",
      "scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=1080:1920,setsar=1",
      ...getH264VideoEncoderArgs({
        ffmpegBin: ffmpegPath,
        mode: "master",
        x264Preset: "veryfast",
        crf: 15,
        maxrateKbps: 16000,
        bufsizeKbps: 32000,
        refs: 2,
        bframes: 2,
        includeMovflagsFaststart: true,
      }),
      "-c:a",
      "aac",
      "-b:a",
      "256k",
      "-ar",
      "48000",
      "-ac",
      "2",
      remasteredPath,
    ];

    await execFileAsync(ffmpegPath, ffmpegArgs);

    const stat = await fs.stat(remasteredPath).catch(() => null);
    if (stat && stat.size > 50_000) {
      await fs.rename(remasteredPath, mp4FilePath);
      console.log(
        `[upload-post] Remastered ${mp4FilePath} to True High@L4.1 1080p (${(stat.size / (1024 * 1024)).toFixed(1)} MB).`,
      );
    } else {
      await fs.unlink(remasteredPath).catch(() => {});
    }
  } catch (err) {
    console.warn("[upload-post] Pre-upload High-Profile check warning:", err);
  }
}

/**
 * Stages a local cover image on Upload-Post's Cloudflare R2 infrastructure
 * via Upload-Post MCP staging endpoints (create_media_upload -> PUT -> complete_media_upload).
 * Returns the signed public HTTPS media_url (valid for 6 hours) that can be passed to
 * tiktokCoverImageUrl, instagramCoverUrl, and youtubeThumbnailUrl.
 */
export async function stageCoverImageViaUploadPostDirect(params: {
  coverBuffer: Buffer;
  apiKey: string;
}): Promise<string | null> {
  const rawKey = params.apiKey.trim().replace(/^ApiKey\s+/i, "");
  if (!rawKey) return null;

  try {
    const initRes = await fetch("https://mcp.upload-post.com/mcp", {
      method: "POST",
      headers: {
        Authorization: "ApiKey " + rawKey,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: { name: "islamic-reels", version: "1" },
        },
      }),
    });
    const sessionId = initRes.headers.get("mcp-session-id");

    const createRes = await fetch("https://mcp.upload-post.com/mcp", {
      method: "POST",
      headers: {
        Authorization: "ApiKey " + rawKey,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...(sessionId ? { "mcp-session-id": sessionId } : {}),
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: {
          name: "create_media_upload",
          arguments: {
            filename: "cover.jpg",
            contentType: "image/jpeg",
            contentLength: params.coverBuffer.length,
            mediaType: "image",
          },
        },
      }),
    });

    const createText = await createRes.text();
    const match = createText.match(/data:\s*(\{.*\})/);
    if (!match) return null;
    const data = JSON.parse(match[1]);
    const parsed = data?.result?.structuredContent?.result;
    if (!parsed || !parsed.upload_url || !parsed.upload_id) return null;

    // PUT cover bytes to presigned Cloudflare R2 URL
    const putRes = await fetch(parsed.upload_url, {
      method: "PUT",
      headers: { "Content-Type": "image/jpeg" },
      body: new Uint8Array(params.coverBuffer),
    });
    if (!putRes.ok) return null;

    // Complete media upload to get signed public media_url
    const compRes = await fetch("https://mcp.upload-post.com/mcp", {
      method: "POST",
      headers: {
        Authorization: "ApiKey " + rawKey,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...(sessionId ? { "mcp-session-id": sessionId } : {}),
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: {
          name: "complete_media_upload",
          arguments: {
            uploadId: parsed.upload_id,
          },
        },
      }),
    });

    const compText = await compRes.text();
    const compMatch = compText.match(/data:\s*(\{.*\})/);
    if (!compMatch) return null;
    const compData = JSON.parse(compMatch[1]);
    const mediaUrl = compData?.result?.structuredContent?.result?.media_url;
    if (mediaUrl) {
      console.log(`[upload-post] Staged viral cover image on Cloudflare R2: ${mediaUrl.slice(0, 80)}...`);
      return mediaUrl;
    }
  } catch (err) {
    console.warn("[upload-post] Failed to stage cover image via MCP:", err);
  }
  return null;
}

/**
 * Stages a rendered MP4 master video directly onto Upload-Post's Cloudflare R2 storage
 * via presigned PUT (create_media_upload -> PUT -> complete_media_upload).
 * Passing the resulting signed R2 media_url eliminates multipart/form-data binary bloat
 * and ensures Upload-Post's worker pulls the exact bit-identical <64MB master at edge speed.
 */
export async function stageVideoViaUploadPostDirect(params: {
  videoBuffer: Buffer;
  apiKey: string;
  filename?: string;
}): Promise<string | null> {
  const rawKey = params.apiKey.trim().replace(/^ApiKey\s+/i, "");
  if (!rawKey || !params.videoBuffer || params.videoBuffer.length === 0) return null;

  try {
    const initRes = await fetch("https://mcp.upload-post.com/mcp", {
      method: "POST",
      headers: {
        Authorization: "ApiKey " + rawKey,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: { name: "islamic-reels", version: "1" },
        },
      }),
    });
    const sessionId = initRes.headers.get("mcp-session-id");

    const createRes = await fetch("https://mcp.upload-post.com/mcp", {
      method: "POST",
      headers: {
        Authorization: "ApiKey " + rawKey,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...(sessionId ? { "mcp-session-id": sessionId } : {}),
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: {
          name: "create_media_upload",
          arguments: {
            filename: params.filename || "islamic_reel_master.mp4",
            contentType: "video/mp4",
            contentLength: params.videoBuffer.length,
            mediaType: "video",
          },
        },
      }),
    });

    const createText = await createRes.text();
    const match = createText.match(/data:\s*(\{.*\})/);
    if (!match) return null;
    const data = JSON.parse(match[1]);
    const parsed = data?.result?.structuredContent?.result;
    if (!parsed || !parsed.upload_url || !parsed.upload_id) return null;

    const putRes = await fetch(parsed.upload_url, {
      method: "PUT",
      headers: { "Content-Type": "video/mp4" },
      body: new Uint8Array(params.videoBuffer),
    });
    if (!putRes.ok) return null;

    const compRes = await fetch("https://mcp.upload-post.com/mcp", {
      method: "POST",
      headers: {
        Authorization: "ApiKey " + rawKey,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...(sessionId ? { "mcp-session-id": sessionId } : {}),
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: {
          name: "complete_media_upload",
          arguments: {
            uploadId: parsed.upload_id,
          },
        },
      }),
    });

    const compText = await compRes.text();
    const compMatch = compText.match(/data:\s*(\{.*\})/);
    if (!compMatch) return null;
    const compData = JSON.parse(compMatch[1]);
    const mediaUrl = compData?.result?.structuredContent?.result?.media_url;
    if (mediaUrl) {
      console.log(
        `[upload-post] Staged HD master video (${(params.videoBuffer.length / (1024 * 1024)).toFixed(1)} MB) on Cloudflare R2: ${mediaUrl.slice(0, 80)}...`,
      );
      return mediaUrl;
    }
  } catch (err) {
    console.warn("[upload-post] Non-fatal R2 video staging warning (will use direct binary fallback):", err);
  }
  return null;
}

const activePublishingJobIds: Set<string> = getAutopilotRuntime().activePublishingJobIds;

export function isTikTokDirectUploadBusy(): boolean {
  return activePublishingJobIds.size > 0;
}

async function writeJobsJsonAtomically(jobsFile: string, jobs: any[]): Promise<void> {
  const { writeJsonWithBackup } = await import("./fortress-guards");
  await writeJsonWithBackup(jobsFile, jobs);
  emitStudioEvent({ type: "jobs:changed", reason: "autopilot_jobs_update", timestamp: Date.now() });
}

/**
 * Calls local Python FastAPI `/api/upload-tiktok` via `node:http` with an explicit 450s socket timeout
 * so Node 20 `undici` default 300s `headersTimeout` never cuts off large 1080p uploads.
 */
async function postToTikTokUploaderApi(payload: Record<string, any>): Promise<{ status: number; json: any }> {
  const urlObj = new URL(`${TIKTOK_UPLOADER_API_URL}/api/upload-tiktok`);
  const isHttps = urlObj.protocol === "https:";
  const httpMod = isHttps ? await import("node:https") : await import("node:http");
  const bodyStr = JSON.stringify(payload);
  const BufferMod = (await import("node:buffer")).Buffer;

  const uploadTimeoutSec = Math.max(60, Number(process.env.TIKTOK_UPLOAD_TIMEOUT_SEC || 300));
  const socketTimeoutMs = (uploadTimeoutSec + 30) * 1000;

  return await new Promise((resolve, reject) => {
    const req = httpMod.request(
      {
        hostname: urlObj.hostname,
        port: urlObj.port || (isHttps ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": BufferMod.byteLength(bodyStr, "utf-8"),
        },
        timeout: socketTimeoutMs,
      },
      (res) => {
        const chunks: any[] = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const raw = BufferMod.concat(chunks).toString("utf-8");
          let parsed: any = null;
          try {
            parsed = JSON.parse(raw);
          } catch {
            parsed = { ok: false, error: raw.slice(0, 300) || "Невалиден отговор от Python TikTok Uploader услугата" };
          }
          resolve({ status: res.statusCode || 200, json: parsed });
        });
      },
    );
    req.on("timeout", () => {
      req.destroy(new Error(`Качването в TikTok превиши лимита от ${Math.round(socketTimeoutMs / 1000)}s (timeout).`));
    });
    req.on("error", (err) => reject(err));
    req.write(bodyStr);
    req.end();
  });
}

/**
 * Resolves a guaranteed 1080x1920 viral cover JPEG for any video before uploading to TikTok:
 * 1. Explicit cover file on disk (`explicitCoverPath`)
 * 2. Cached job thumbnail on disk (`${jobsDir}/${jobId}_thumbnail.jpg`)
 * 3. Saved `thumbnailDataUrl` inside `jobs.json` (never lost to disk cleanup!)
 * 4. Fresh on-the-spot viral thumbnail via `ensureJobThumbnailOnDisk`
 */
async function resolveJobCoverForTikTokUpload(params: {
  jobId?: string;
  mp4FilePath?: string;
  title?: string;
  caption?: string;
  explicitCoverPath?: string;
}): Promise<{ coverPath?: string; coverDataUrl?: string }> {
  try {
    const fs = (await import("fs")).promises;
    const path = await import("path");

    if (params.explicitCoverPath) {
      const st = await fs.stat(params.explicitCoverPath).catch(() => null);
      if (st && st.size > 2000) {
        return { coverPath: params.explicitCoverPath };
      }
    }

    const dir = await getJobsDir();
    if (params.jobId) {
      const cachedThumb = path.join(dir, `${params.jobId}_thumbnail.jpg`);
      const st = await fs.stat(cachedThumb).catch(() => null);
      if (st && st.size > 2000) {
        return { coverPath: cachedThumb };
      }

      try {
        const jobsFile = path.join(dir, "jobs.json");
        const jobs = JSON.parse(await fs.readFile(jobsFile, "utf-8"));
        const existing = Array.isArray(jobs) ? jobs.find((j: any) => j && j.id === params.jobId) : null;
        if (
          existing?.thumbnailDataUrl &&
          typeof existing.thumbnailDataUrl === "string" &&
          existing.thumbnailDataUrl.startsWith("data:image/")
        ) {
          return { coverDataUrl: existing.thumbnailDataUrl };
        }
      } catch {}

      try {
        const { ensureJobThumbnailOnDisk } = await import("./thumbnail.functions");
        const generated = await ensureJobThumbnailOnDisk({
          jobId: params.jobId,
          title: params.title || "Ислямска мъдрост",
          caption: params.caption,
          mp4FilePath: params.mp4FilePath,
        });
        if (generated?.filePath) {
          return { coverPath: generated.filePath, coverDataUrl: generated.dataUrl };
        }
      } catch (genErr) {
        console.warn("[tiktok-direct] On-the-spot cover generation warning:", genErr);
      }
    }
  } catch (err) {
    console.warn("[tiktok-direct] Cover resolution warning:", err);
  }
  return {};
}

/**
 * Non-blocking best-effort TikTok Auto-First-Comment poster via Upload-Post Comments API
 * (`POST https://api.upload-post.com/api/uploadposts/comments/create`).
 * Guards strictly by post recency (<= 10 minutes) so it NEVER comments on an unrelated old post.
 */
function scheduleTikTokAutoFirstComment(params: {
  apiKey?: string;
  user?: string;
  postId?: string;
  jobId?: string;
  title?: string;
  attempt?: number;
}) {
  const attempt = params.attempt ?? 1;
  const delayMs = attempt === 1 ? 25_000 : attempt === 2 ? 55_000 : attempt === 3 ? 90_000 : 120_000;
  const timer = setTimeout(async () => {
    try {
      const cfg = await readAutopilotConfigDirect().catch(() => null);
      const rawKey = (
        params.apiKey !== undefined
          ? params.apiKey
          : cfg?.uploadPostApiKey || DEFAULT_UPLOAD_POST_API_KEY
      )
        .trim()
        .replace(/^ApiKey\s+/i, "");
      const user = (
        params.user !== undefined ? params.user : cfg?.uploadPostUser || DEFAULT_UPLOAD_POST_USER
      ).trim();
      if (!rawKey || !user) return;

      // Resolve comment message: prefer saved job pinned_comment.txt, fallback to topic generator
      let message = "";
      if (params.jobId) {
        try {
          const fs = (await import("fs")).promises;
          const path = await import("path");
          const dir = await getJobsDir();
          const saved = await fs.readFile(path.join(dir, `${params.jobId}_pinned_comment.txt`), "utf-8");
          message = saved.trim();
        } catch {}
      }
      if (!message) {
        message = generatePinnedFirstComment({
          title: params.title || "Ислямска мъдрост",
          dalilReference: params.title,
        });
      }
      if (!message) return;

      // Resolve TikTok post_id (direct or via newest media item published within last 10 min)
      let targetPostId = String(params.postId || "").trim();
      if (!targetPostId || !/^\d{10,}$/.test(targetPostId)) {
        const mediaRes = await fetch(
          `https://api.upload-post.com/api/uploadposts/media?user=${encodeURIComponent(user)}&platform=tiktok&limit=3`,
          {
            headers: { Authorization: `Apikey ${rawKey}` },
            signal: AbortSignal.timeout(8000),
          },
        ).catch(() => null);
        if (mediaRes && mediaRes.ok) {
          const mJson: any = await mediaRes.json().catch(() => null);
          const list = mJson?.media || mJson?.data || mJson?.items || [];
          const newest = Array.isArray(list) ? list[0] : null;
          if (newest?.id) {
            const rawTs = Number(newest.timestamp || newest.create_time || 0);
            const tsMs = rawTs > 1e12 ? rawTs : rawTs > 1e9 ? rawTs * 1000 : Date.parse(String(newest.timestamp || ""));
            if (!isNaN(tsMs) && Date.now() - tsMs <= 10 * 60 * 1000 && Date.now() - tsMs >= -60_000) {
              targetPostId = String(newest.id);
            }
          }
        }
      }
      if (!targetPostId) {
        if (attempt < 4) {
          console.log(
            `[auto-comment] TikTok post_id not yet indexed for ${params.jobId || "job"} (attempt ${attempt}/4) — retrying shortly...`,
          );
          scheduleTikTokAutoFirstComment({ ...params, attempt: attempt + 1 });
        } else {
          console.log(`[auto-comment] Skipped auto first comment for ${params.jobId || "job"}: TikTok post_id not indexed after 4 attempts.`);
        }
        return;
      }

      const cRes = await fetch("https://api.upload-post.com/api/uploadposts/comments/create", {
        method: "POST",
        headers: {
          Authorization: `Apikey ${rawKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user,
          platform: "tiktok",
          post_id: targetPostId,
          message,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (cRes.ok) {
        console.log(`[auto-comment] Posted first reflection comment on TikTok post ${targetPostId}!`);
      } else {
        const errTxt = await cRes.text().catch(() => "");
        console.warn(`[auto-comment] Comments API returned HTTP ${cRes.status}: ${errTxt.slice(0, 160)}`);
      }
    } catch (err: any) {
      console.warn("[auto-comment] Non-fatal auto-comment skip:", err?.message || err);
    }
  }, delayMs);
  if (typeof (timer as any).unref === "function") {
    (timer as any).unref();
  }
}

export interface TikTokCommercialDisclosureSettings {
  disclose_commercial_content: boolean;
  brand_organic: boolean;
  brand_content: boolean;
  ad_authorization: boolean;
  only_show_as_ads: boolean;
}

/**
 * Resolves TikTok "Disclosure and ads setting" flags for a post:
 * - Nur Pazar commercial / product showcase ads: Disclose commercial content = ON, Your brand = ON,
 *   Branded content = OFF, Ad authorization = OFF, Only show as ads = OFF.
 * - Da'wah / non-commercial videos: all OFF.
 */
export function resolveTikTokCommercialDisclosure(input?: {
  isProductShowcase?: boolean;
  isCommercialAd?: boolean;
  title?: string;
  caption?: string;
}): TikTokCommercialDisclosureSettings {
  const combined = `${input?.title || ""}\n${input?.caption || ""}`;
  const isNurPazarAd =
    Boolean(input?.isCommercialAd) ||
    Boolean(input?.isProductShowcase) ||
    /(?:\bnurpazar\.com\b|#нурпазар(?![\p{L}\p{N}_])|магазин\s+нур\s+пазар)/iu.test(combined);
  if (isNurPazarAd) {
    return {
      disclose_commercial_content: true,
      brand_organic: true,
      brand_content: false,
      ad_authorization: false,
      only_show_as_ads: false,
    };
  }
  return {
    disclose_commercial_content: false,
    brand_organic: false,
    brand_content: false,
    ad_authorization: false,
    only_show_as_ads: false,
  };
}

/**
 * Direct Upload-Post.com API Integration (https://app.upload-post.com)
 * Sends the rendered MP4 video file + full TikTok caption directly to TikTok / Instagram / YouTube,
 * automatically creating, staging, and attaching the viral cover thumbnail.
 * Includes concurrency locking and strict deduplication guards to ensure a video is never posted twice.
 */
export async function publishVideoViaUploadPostDirect(params: {
  jobId: string;
  mp4FilePath: string;
  title: string;
  caption: string;
  apiKey?: string;
  user?: string;
  platforms?: Array<"tiktok" | "instagram" | "youtube">;
  coverImagePath?: string;
  scheduledDate?: string | Date | number;
  timezone?: string;
  force?: boolean;
  isProductShowcase?: boolean;
}): Promise<{
  published: boolean;
  status?: number;
  requestId?: string;
  error?: string;
  coverStaged?: boolean;
  coverMediaUrl?: string;
  alreadyPublished?: boolean;
}> {
  // 1. In-flight concurrency lock: Prevents concurrent requests for the same video
  if (params.jobId && activePublishingJobIds.has(params.jobId)) {
    return {
      published: false,
      error: "В момента вече се извършва качване на това видео в TikTok. Моля, изчакайте да завърши.",
    };
  }

  // 2. Strict deduplication guard: Checks if the video has already been published to TikTok
  if (params.jobId && !params.force) {
    try {
      const fs = (await import("fs")).promises;
      const path = await import("path");
      const dir = await getJobsDir();
      const jobsFile = path.join(dir, "jobs.json");
      const jobsRaw = await fs.readFile(jobsFile, "utf-8").catch(() => "[]");
      const jobs = JSON.parse(jobsRaw);
      const existing = Array.isArray(jobs) ? jobs.find((j: any) => j.id === params.jobId) : null;
      if (existing && (existing.tiktokPublished || existing.tiktokPublishRequestId)) {
        console.log(
          `[tiktok-direct] Video ${params.jobId} is ALREADY published to TikTok. Blocking duplicate upload.`,
        );
        return {
          published: true,
          alreadyPublished: true,
          requestId: existing.tiktokPublishRequestId,
        };
      }
    } catch {}
  }

  // 3. Primary Direct Python Playwright Uploader (`wkaisertexas/tiktok-uploader` via FastAPI `/api/upload-tiktok`)
  //    + Automatic Official Upload-Post API Fallback (zero-CPU Cloudflare R2 + TikTok Direct Post API)
  if (params.jobId) activePublishingJobIds.add(params.jobId);
  let seoStageDir: string | null = null;
  try {
    const cover = await resolveJobCoverForTikTokUpload({
      jobId: params.jobId,
      mp4FilePath: params.mp4FilePath,
      title: params.title,
      caption: params.caption,
      explicitCoverPath: params.coverImagePath,
    });

    // Stage zero-copy SEO-slugged MP4 filename (e.g. zashto-otgovorut-na-duata-vi-ne-zakusnyava-bukhari-6340.mp4)
    // so TikTok Search & Google Video indexers capture exact Bulgarian topic keywords from file metadata!
    const { seoMp4Filename } = generateTikTokSearchTriggerPack({
      title: params.title || "Ислямска мъдрост",
      explanation: params.caption,
    });
    let uploadVideoPath = params.mp4FilePath;
    try {
      const fs = (await import("fs")).promises;
      const os = await import("os");
      const path = await import("path");
      seoStageDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_seo_mp4_"));
      const seoCandidatePath = path.join(seoStageDir, seoMp4Filename);
      await fs.link(params.mp4FilePath, seoCandidatePath).catch(async () => {
        await fs.copyFile(params.mp4FilePath, seoCandidatePath);
      });
      uploadVideoPath = seoCandidatePath;
    } catch {
      uploadVideoPath = params.mp4FilePath;
    }

    const commercialDisclosure = resolveTikTokCommercialDisclosure({
      isProductShowcase: params.isProductShowcase,
      title: params.title,
      caption: params.caption,
    });

    let primaryError = "";
    let primaryStatus = 0;
    try {
      const cfgForPrivacy = await readAutopilotConfigDirect().catch(() => DEFAULT_AUTOPILOT_CONFIG);
      const desiredPrivacy =
        (cfgForPrivacy.tiktokPostMode || "SELF_ONLY") === "DIRECT_POST" ? "PUBLIC_TO_EVERYONE" : "SELF_ONLY";

      let directFirstComment = "";
      try {
        const fs = (await import("fs")).promises;
        const path = await import("path");
        const dir = await getJobsDir();
        if (params.jobId) {
          directFirstComment = await fs
            .readFile(path.join(dir, `${params.jobId}_pinned_comment.txt`), "utf-8")
            .then((s) => s.trim())
            .catch(() => "");
        }
      } catch {}
      if (!directFirstComment) {
        directFirstComment = generatePinnedFirstComment({
          title: params.title || "Ислямска мъдрост",
          dalilReference: params.title,
          explanation: params.caption,
        });
      }

      const exactTargetSlotBg = (process.env.NUR_EXACT_PUBLISH_SLOT_BG || "").trim();
      if (exactTargetSlotBg) {
        const { waitUntilExactBulgarianPublishTime } = await import("./exact-publish-timer");
        await waitUntilExactBulgarianPublishTime({
          targetHmBg: exactTargetSlotBg,
          uploadLeadSec: 25,
          maxWaitSec: 1680,
          label: "Da'wah Exact-Time Publish",
        });
      }

      const { acquireHeavyResourceSlot } = await import("./fortress-guards");
      const releaseUploadSlot = await acquireHeavyResourceSlot(
        "playwright_upload",
        `tiktok-upload:${params.jobId || "manual"}`,
        12 * 60 * 1000,
      );
      let directStatus = 0;
      let directJson: any = null;
      const uploadPayload = {
        video_path: uploadVideoPath,
        cover_path: cover.coverPath,
        cover_data_url: cover.coverPath ? undefined : cover.coverDataUrl,
        description: params.caption || formatViralSocialCaption(params.title || "Ислямска мъдрост"),
        privacy_level: desiredPrivacy,
        first_comment: directFirstComment,
        headless: true,
        ...commercialDisclosure,
      };
      try {
        console.log(
          `[tiktok-direct] Uploading ${uploadVideoPath} directly via Python FastAPI /api/upload-tiktok (privacy=${desiredPrivacy}, commercial=${commercialDisclosure.disclose_commercial_content}, cover=${cover.coverPath ? "file" : cover.coverDataUrl ? "dataUrl" : "none"})...`,
        );
        let resUp = await postToTikTokUploaderApi(uploadPayload);
        if (resUp.json?.needsCookies) {
          const savedCookies = await readDecryptedTikTokCookiesDirect().catch(() => null);
          if (savedCookies) {
            const hydrateRes = await fetch(`${TIKTOK_UPLOADER_API_URL}/api/cookies`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ cookies_content: savedCookies }),
            }).catch(() => null);
            if (hydrateRes?.ok) {
              console.log(
                "[tiktok-direct] Re-hydrated persisted TikTok cookies into FastAPI daemon -> retrying upload...",
              );
              resUp = await postToTikTokUploaderApi(uploadPayload);
            }
          }
        }
        directStatus = resUp.status;
        directJson = resUp.json;
      } finally {
        releaseUploadSlot();
      }
      primaryStatus = directStatus;
      if (directJson?.ok) {
        writeAutopilotConfigDirect({ lastAutopilotTikTokPublishAt: Date.now() }).catch(() => {});
        if (!directJson?.firstCommentPosted) {
          scheduleTikTokAutoFirstComment({
            apiKey: params.apiKey,
            user: params.user,
            postId: directJson?.post_id || directJson?.postId,
            jobId: params.jobId,
            title: params.title,
          });
        }
        return {
          published: true,
          status: 200,
          requestId: `direct_py_${Date.now()}`,
          coverStaged: Boolean(directJson?.coverApplied),
        };
      }
      primaryError = String(directJson?.error || "Грешка при директно качване в TikTok");
    } catch (pyErr: any) {
      primaryError = `Python TikTok Uploader недостъпен: ${pyErr?.message || pyErr}`;
    }

    // 4. Automatic Official Upload-Post API Fallback if Playwright failed due to cookies/CAPTCHA/service offline/timeout
    //    (NEVER fallback if "Post" was already clicked in Playwright and simply lacked redirect confirmation, to avoid duplicates!)
    const mightAlreadyBePostedInBrowser = /Бутонът Post беше натиснат/i.test(primaryError);
    const isDailyCap = /15\/15|daily posting cap/i.test(primaryError);
    if (!mightAlreadyBePostedInBrowser && !isDailyCap) {
      try {
        const cfg = await readAutopilotConfigDirect();
        const rawKey = (
          params.apiKey !== undefined ? params.apiKey : cfg.uploadPostApiKey || DEFAULT_UPLOAD_POST_API_KEY
        )
          .trim()
          .replace(/^ApiKey\s+/i, "");
        const userHandle = (
          params.user !== undefined ? params.user : cfg.uploadPostUser || DEFAULT_UPLOAD_POST_USER
        ).trim();

        if (rawKey && userHandle) {
          console.log(
            `[upload-post-fallback] Primary browser upload failed (${primaryError}). Falling back to official Upload-Post API for ${params.jobId}...`,
          );
          await ensureHighProfileMasterForUploadPost(params.mp4FilePath, cover.coverPath);
          const fs = (await import("fs")).promises;
          const BufferMod = (await import("node:buffer")).Buffer;
          const fileBuf = await fs.readFile(params.mp4FilePath);

          let coverBuf: Buffer | null = null;
          if (cover.coverPath) {
            coverBuf = await fs.readFile(cover.coverPath).catch(() => null);
          } else if (cover.coverDataUrl && cover.coverDataUrl.includes(",")) {
            coverBuf = BufferMod.from(cover.coverDataUrl.split(",")[1], "base64");
          }

          const stagedCoverUrl = coverBuf
            ? await stageCoverImageViaUploadPostDirect({ coverBuffer: coverBuf, apiKey: rawKey })
            : null;
          const stagedVideoUrl = await stageVideoViaUploadPostDirect({
            videoBuffer: fileBuf,
            apiKey: rawKey,
            filename: seoMp4Filename,
          });

          const captionText = (params.caption || formatViralSocialCaption(params.title || "Ислямска мъдрост")).slice(0, 2200);
          const form = new FormData();
          form.append("user", userHandle);
          form.append("title", captionText);
          form.append("tiktok_description", captionText);
          const platforms =
            params.platforms && params.platforms.length > 0
              ? params.platforms
              : cfg.uploadPostPlatforms?.length > 0
                ? cfg.uploadPostPlatforms
                : (["tiktok"] as Array<"tiktok" | "instagram" | "youtube">);
          for (const p of platforms) {
            form.append("platform[]", p);
          }

          const postMode = cfg.tiktokPostMode || "DIRECT_POST";
          if (postMode === "MEDIA_UPLOAD") {
            form.append("post_mode", "MEDIA_UPLOAD");
            form.append("tiktokPostMode", "MEDIA_UPLOAD");
            form.append("upload_to_draft", "true");
          } else if (postMode === "SELF_ONLY") {
            form.append("post_mode", "DIRECT_POST");
            form.append("tiktokPostMode", "DIRECT_POST");
            form.append("privacy_level", "SELF_ONLY");
            form.append("tiktok_privacy_level", "SELF_ONLY");
          } else {
            form.append("post_mode", "DIRECT_POST");
            form.append("tiktokPostMode", "DIRECT_POST");
            form.append("privacy_level", "PUBLIC_TO_EVERYONE");
            form.append("tiktok_privacy_level", "PUBLIC_TO_EVERYONE");
          }
          form.append("disable_duet", "false");
          form.append("disable_comment", "false");
          form.append("disable_stitch", "false");
          form.append("brand_organic_toggle", commercialDisclosure.brand_organic ? "true" : "false");
          form.append("brand_content_toggle", commercialDisclosure.brand_content ? "true" : "false");
          form.append("cover_timestamp", "0");
          form.append("video_cover_timestamp_ms", "0");

          if (stagedCoverUrl) {
            form.append("cover_image_url", stagedCoverUrl);
            form.append("tiktok_cover_image_url", stagedCoverUrl);
            form.append("tiktokCoverImageUrl", stagedCoverUrl);
          } else if (coverBuf) {
            const coverBlob = new Blob([new Uint8Array(coverBuf)], { type: "image/jpeg" });
            form.append("cover", coverBlob, `${params.jobId || "islamic_reel"}_cover.jpg`);
            form.append("tiktok_cover", coverBlob, `${params.jobId || "islamic_reel"}_cover.jpg`);
          }

          if (stagedVideoUrl) {
            form.append("video", stagedVideoUrl);
          } else {
            const videoBlob = new Blob([new Uint8Array(fileBuf)], { type: "video/mp4" });
            form.append("video", videoBlob, seoMp4Filename);
          }

          const upRes = await fetch("https://api.upload-post.com/api/upload", {
            method: "POST",
            headers: { Authorization: `Apikey ${rawKey}` },
            body: form,
          });
          const upJson: any = await upRes.json().catch(() => null);
          if (upRes.ok && (!upJson || upJson.success !== false)) {
            console.log(`[upload-post-fallback] Successfully published ${params.jobId} via Upload-Post API!`);
            writeAutopilotConfigDirect({ lastAutopilotTikTokPublishAt: Date.now() }).catch(() => {});
            scheduleTikTokAutoFirstComment({
              apiKey: rawKey,
              user: userHandle,
              postId: upJson?.results?.tiktok?.publish_id || upJson?.platform_post_id || upJson?.post_id,
              jobId: params.jobId,
              title: params.title,
            });
            return {
              published: true,
              status: upRes.status,
              requestId: upJson?.request_id || upJson?.id || `uploadpost_${Date.now()}`,
              coverStaged: Boolean(stagedCoverUrl),
              coverMediaUrl: stagedCoverUrl || undefined,
            };
          }
          const fbErr = upJson?.message || upJson?.error || `HTTP ${upRes.status}`;
          console.warn(`[upload-post-fallback] Fallback API also returned error: ${fbErr}`);
        }
      } catch (fbCatchErr) {
        console.warn("[upload-post-fallback] Exception during API fallback:", fbCatchErr);
      }
    }

    return {
      published: false,
      status: primaryStatus || 500,
      error: primaryError || "Грешка при качване в TikTok",
    };
  } catch (err: any) {
    return {
      published: false,
      error: `TikTok Uploader грешка: ${err?.message || err}`,
    };
  } finally {
    if (params.jobId) activePublishingJobIds.delete(params.jobId);
    if (seoStageDir) {
      import("fs")
        .then((m) => m.promises.rm(seoStageDir!, { recursive: true, force: true }))
        .catch(() => {});
    }
  }
}


export const publishServerJobToUploadPost = createServerFn({ method: "POST" })
  .validator(
    (input: {
      jobId: string;
      apiKey?: string;
      user?: string;
      platforms?: Array<"tiktok" | "instagram" | "youtube">;
      force?: boolean;
    }) => ({
      ...input,
      jobId: assertSafeJobId(input?.jobId, "jobId"),
      apiKey: isMaskedSecret(input?.apiKey) ? undefined : input?.apiKey,
    }),
  )
  .handler(async ({ data }) => {
    const path = await import("path");
    const fs = (await import("fs")).promises;
    const dir = await getJobsDir();
    const mp4Path = path.join(dir, `${data.jobId}.mp4`);

    await fs.access(mp4Path).catch(() => {
      throw new Error("MP4 файлът за това видео не е намерен на сървъра.");
    });

    const jobsFile = path.join(dir, "jobs.json");
    let jobTitle = "Ислямска мъдрост";
    let jobCaption = "";
    let isAlreadyPublished = false;
    let isProductShowcase = false;
    let existingRequestId: string | undefined;

    try {
      const jobs = JSON.parse(await fs.readFile(jobsFile, "utf-8"));
      const found = Array.isArray(jobs) ? jobs.find((j: any) => j.id === data.jobId) : null;
      if (found) {
        jobTitle = found.title || jobTitle;
        jobCaption = found.viralCaption || "";
        isProductShowcase = Boolean(found.data?.isProductShowcase);
        if (found.tiktokPublished || found.tiktokPublishRequestId) {
          isAlreadyPublished = true;
          existingRequestId = found.tiktokPublishRequestId;
        }
      }
    } catch {}

    // Deduplication check: Do NOT re-upload unless explicitly forced by user
    if (isAlreadyPublished && !data.force) {
      console.log(`[upload-post] Prevented duplicate publish for ${data.jobId} (already published).`);
      return {
        published: true,
        alreadyPublished: true,
        status: 200,
        requestId: existingRequestId,
        error: undefined,
        message: "Видеото вече е успешно публикувано в TikTok (@orhan.islam)!",
      };
    }

    if (!jobCaption) {
      jobCaption = formatViralSocialCaption(jobTitle);
    }

    const res = await publishVideoViaUploadPostDirect({
      jobId: data.jobId,
      mp4FilePath: mp4Path,
      title: jobTitle,
      caption: jobCaption,
      apiKey: data.apiKey,
      user: data.user,
      platforms: data.platforms,
      force: data.force,
      isProductShowcase,
    });

    if (res.published) {
      try {
        const { updateStudioJobById } = await import("./studio-db");
        await updateStudioJobById(
          data.jobId,
          (job) => {
            job.tiktokPublished = true;
            job.awaitingApproval = false;
            job.tiktokPublishRequestId = res.requestId;
            job.tiktokPublishError = undefined;
            job.tiktokPublishedAt = Date.now();
          },
          { reason: "tiktok_published" },
        );
      } catch {}
    } else if (res.error) {
      try {
        const { updateStudioJobById } = await import("./studio-db");
        await updateStudioJobById(
          data.jobId,
          (job) => {
            job.tiktokPublishError = res.error;
          },
          { reason: "tiktok_publish_error" },
        );
      } catch {}
    }

    return res;
  });

/**
 * Schedules a specific rendered video from Downloads for automatic TikTok upload
 * by the 24/7 VPS Autopilot at the exact chosen Bulgarian date & time (Europe/Sofia).
 */
export const scheduleServerJobPublish = createServerFn({ method: "POST" })
  .validator((input: { jobId: string; date: string; time: string }) =>
    schedulePublishInputSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const path = await import("path");
    const fs = (await import("fs")).promises;
    const dir = await getJobsDir();
    const mp4Path = path.join(dir, `${data.jobId}.mp4`);

    await fs.access(mp4Path).catch(() => {
      throw new Error("MP4 файлът за това видео не е намерен на сървъра.");
    });

    const dateMatch = String(data.date || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    const timeMatch = String(data.time || "").trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!dateMatch || !timeMatch) {
      throw new Error("Невалидна дата или час (очакван формат ГГГГ-ММ-ДД и ЧЧ:ММ).");
    }

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    const hour = Number(timeMatch[1]);
    const minute = Number(timeMatch[2]);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
      throw new Error("Невалиден час.");
    }

    const iso = buildBulgarianScheduledIso({
      year,
      month,
      day,
      hour,
      minute,
      avoidTopOfHourStampede: false,
    });
    const scheduledPublishAtMs = Date.parse(iso);
    if (!Number.isFinite(scheduledPublishAtMs)) {
      throw new Error("Неуспешно изчисляване на българския час.");
    }

    const normTime = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    const { updateStudioJobById } = await import("./studio-db");
    let foundTitle = "";

    const updatedOk = await updateStudioJobById(
      data.jobId,
      (job) => {
        foundTitle = job.title || "Ислямско видео";
        job.scheduledPublishDate = data.date;
        job.scheduledPublishTime = normTime;
        job.scheduledPublishAtMs = scheduledPublishAtMs;
        job.scheduledRetryCount = 0;
        job.tiktokPublishError = undefined;
      },
      { reason: "job_scheduled" },
    );
    if (!updatedOk) {
      throw new Error("Видеото не е намерено в списъка със задачи.");
    }

    // Guarantee 24/7 scheduler loop is running & immediately dispatch if chosen time is already due/current minute!
    initAutopilotScheduler();
    if (scheduledPublishAtMs <= Date.now() + 5000) {
      setTimeout(() => {
        processScheduledJobUploadsDirect().catch((err) =>
          console.warn("[autopilot-scheduler] Immediate due schedule trigger warning:", err),
        );
      }, 250);
    }
    console.log(
      `[autopilot-scheduler] Scheduled video "${foundTitle}" (${data.jobId}) for ${data.date} ${normTime} (Europe/Sofia, ISO=${iso})`,
    );

    return {
      ok: true,
      jobId: data.jobId,
      scheduledPublishDate: data.date,
      scheduledPublishTime: normTime,
      scheduledPublishAtMs,
      iso,
    };
  });

export const cancelServerJobSchedule = createServerFn({ method: "POST" })
  .validator((input: { jobId: string }) => ({ jobId: assertSafeJobId(input?.jobId, "jobId") }))
  .handler(async ({ data }) => {
    const { updateStudioJobById } = await import("./studio-db");
    await updateStudioJobById(
      data.jobId,
      (job) => {
        job.scheduledPublishDate = undefined;
        job.scheduledPublishTime = undefined;
        job.scheduledPublishAtMs = undefined;
        job.scheduledRetryCount = undefined;
      },
      { reason: "job_schedule_cancelled" },
    );

    return { ok: true, jobId: data.jobId };
  });

const TIKTOK_UPLOADER_API_URL =
  (typeof process !== "undefined" && process.env?.TIKTOK_UPLOADER_API_URL) || "http://127.0.0.1:8787";

function normalizeTikTokCookiesToNetscape(rawInput: string): string {
  const raw = String(rawInput || "").trim();
  if (raw.length < 40) {
    throw new Error("Cookies съдържанието е твърде кратко или празно.");
  }
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const lines = ["# Netscape HTTP Cookie File"];
        for (const c of parsed) {
          if (!c || typeof c !== "object" || !c.name) continue;
          const domain = String(c.domain || ".tiktok.com");
          const includeSub = domain.startsWith(".") ? "TRUE" : "FALSE";
          const cPath = String(c.path || "/");
          const secure = c.secure !== false ? "TRUE" : "FALSE";
          const exp = Math.floor(Number(c.expirationDate || c.expiry || 1893456000));
          lines.push(
            `${domain}\t${includeSub}\t${cPath}\t${secure}\t${exp}\t${String(c.name)}\t${String(
              c.value || "",
            )}`,
          );
        }
        if (lines.length > 1) {
          return `${lines.join("\n")}\n`;
        }
      }
    } catch {
      // fall through to validation error
    }
  }
  if (!raw.includes("tiktok.com") && !raw.includes("sessionid") && !raw.includes("sid_tt")) {
    throw new Error(
      "Невалиден TikTok cookies файл. Експортирайте cookies от tiktok.com (Netscape cookies.txt или JSON).",
    );
  }
  return `${raw.replace(/\r\n/g, "\n").trimEnd()}\n`;
}

export async function readDecryptedTikTokCookiesDirect(): Promise<string | null> {
  const fs = await import("node:fs/promises");
  const { getStudioFilePath } = await import("./studio-storage");
  const { decryptStudioSecretAtRest } = await import("./api-security");

  for (const filename of ["tiktok_cookies.enc", "tiktok_cookies.txt"]) {
    try {
      const p = await getStudioFilePath(filename);
      const raw = await fs.readFile(p, "utf-8");
      const plain = await decryptStudioSecretAtRest(raw);
      if (plain.trim().length > 40) return plain;
    } catch {}
  }
  return null;
}

export async function saveDirectTikTokCookiesDirect(cookiesContent: string): Promise<{
  ok: true;
  encryptedAtRest: true;
  cookieSizeBytes: number;
  syncedToPythonDaemon: boolean;
}> {
  const normalized = normalizeTikTokCookiesToNetscape(cookiesContent);
  const fs = await import("node:fs/promises");
  const { getStudioFilePath } = await import("./studio-storage");
  const { encryptStudioSecretAtRest } = await import("./api-security");

  const encryptedEnvelope = await encryptStudioSecretAtRest(normalized);
  const encPath = await getStudioFilePath("tiktok_cookies.enc");
  await fs.writeFile(encPath, encryptedEnvelope, { encoding: "utf-8", mode: 0o600 });
  // Remove any legacy plaintext copy inside studio data dir
  const legacyTxtPath = await getStudioFilePath("tiktok_cookies.txt");
  await fs.unlink(legacyTxtPath).catch(() => {});

  let syncedToPythonDaemon = false;
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${TIKTOK_UPLOADER_API_URL}/api/cookies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cookies_content: normalized }),
      signal: controller.signal,
    }).finally(() => clearTimeout(t));
    const j: any = await res.json().catch(() => ({}));
    syncedToPythonDaemon = Boolean(res.ok && j?.ok);
  } catch {
    // Daemon optional when running in offline/Upload-Post mode; encrypted vault is persisted
  }

  return {
    ok: true,
    encryptedAtRest: true,
    cookieSizeBytes: Buffer.byteLength(normalized, "utf8"),
    syncedToPythonDaemon,
  };
}

export const getDirectTikTokUploaderStatus = createServerFn({ method: "GET" }).handler(async () => {
  const vaultCookies = await readDecryptedTikTokCookiesDirect().catch(() => null);
  const vaultSize = vaultCookies ? Buffer.byteLength(vaultCookies, "utf8") : 0;
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${TIKTOK_UPLOADER_API_URL}/health`, { signal: controller.signal }).finally(() =>
      clearTimeout(t),
    );
    if (!res.ok) {
      return { online: false, hasCookies: vaultSize > 40, cookieSizeBytes: vaultSize };
    }
    const j: any = await res.json();
    // Auto-hydrate Python daemon from encrypted vault if daemon restarted with empty secrets dir
    if (Boolean(j?.ok) && !j?.hasCookies && vaultCookies) {
      await fetch(`${TIKTOK_UPLOADER_API_URL}/api/cookies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cookies_content: vaultCookies }),
      }).catch(() => {});
    }
    return {
      online: Boolean(j?.ok),
      hasCookies: Boolean(j?.hasCookies) || vaultSize > 40,
      cookieSizeBytes: Number(j?.cookieSizeBytes || vaultSize || 0),
    };
  } catch {
    return { online: false, hasCookies: vaultSize > 40, cookieSizeBytes: vaultSize };
  }
});

export const saveDirectTikTokCookies = createServerFn({ method: "POST" })
  .validator((input: { cookiesContent: string }) => ({
    cookiesContent: String(input?.cookiesContent || ""),
  }))
  .handler(async ({ data }) => {
    return await saveDirectTikTokCookiesDirect(data.cookiesContent);
  });

export const publishServerJobViaDirectTikTok = createServerFn({ method: "POST" })
  .validator((input: { jobId: string; description?: string; force?: boolean }) => ({
    jobId: assertSafeJobId(input?.jobId, "jobId"),
    description: typeof input?.description === "string" ? input.description.slice(0, 4000) : undefined,
    force: Boolean(input?.force),
  }))
  .handler(async ({ data }) => {
    const path = await import("path");
    const fs = (await import("fs")).promises;
    const dir = await getJobsDir();
    const mp4Path = path.join(dir, `${data.jobId}.mp4`);

    await fs.access(mp4Path).catch(() => {
      throw new Error("MP4 файлът за това видео не е намерен на сървъра.");
    });

    const jobsFile = path.join(dir, "jobs.json");
    let jobTitle = "Ислямска мъдрост";
    let jobCaption = data.description || "";
    let isAlreadyPublished = false;
    let isProductShowcase = false;

    try {
      const jobs = JSON.parse(await fs.readFile(jobsFile, "utf-8"));
      const found = Array.isArray(jobs) ? jobs.find((j: any) => j.id === data.jobId) : null;
      if (found) {
        jobTitle = found.title || jobTitle;
        if (!jobCaption) jobCaption = found.viralCaption || "";
        isProductShowcase = Boolean(found.data?.isProductShowcase);
        if (found.tiktokPublished) isAlreadyPublished = true;
      }
    } catch {}

    if (isAlreadyPublished && !data.force) {
      return {
        ok: true,
        alreadyPublished: true,
        message: "Видеото вече е публикувано в TikTok!",
      };
    }

    if (!jobCaption) {
      jobCaption = formatViralSocialCaption(jobTitle);
    }

    const cover = await resolveJobCoverForTikTokUpload({
      jobId: data.jobId,
      mp4FilePath: mp4Path,
      title: jobTitle,
      caption: jobCaption,
    });

    const cfg = await readAutopilotConfigDirect().catch(() => DEFAULT_AUTOPILOT_CONFIG);
    const desiredPrivacy =
      (cfg.tiktokPostMode || "DIRECT_POST") === "DIRECT_POST" ? "PUBLIC_TO_EVERYONE" : "SELF_ONLY";

    let directFirstComment = "";
    try {
      directFirstComment = await fs
        .readFile(path.join(dir, `${data.jobId}_pinned_comment.txt`), "utf-8")
        .then((s) => s.trim())
        .catch(() => "");
    } catch {}
    if (!directFirstComment) {
      directFirstComment = generatePinnedFirstComment({
        title: jobTitle,
        dalilReference: jobTitle,
        explanation: jobCaption,
      });
    }

    const commercialDisclosure = resolveTikTokCommercialDisclosure({
      isProductShowcase,
      title: jobTitle,
      caption: jobCaption,
    });

    const uploadPayload = {
      video_path: mp4Path,
      cover_path: cover.coverPath,
      cover_data_url: cover.coverPath ? undefined : cover.coverDataUrl,
      description: jobCaption,
      privacy_level: desiredPrivacy,
      first_comment: directFirstComment,
      headless: true,
      ...commercialDisclosure,
    };

    activePublishingJobIds.add(data.jobId);
    let j: any;
    try {
      let resp = await postToTikTokUploaderApi(uploadPayload);
      if (resp.json?.needsCookies) {
        const savedCookies = await readDecryptedTikTokCookiesDirect().catch(() => null);
        if (savedCookies) {
          const hydrateRes = await fetch(`${TIKTOK_UPLOADER_API_URL}/api/cookies`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cookies_content: savedCookies }),
          }).catch(() => null);
          if (hydrateRes?.ok) {
            resp = await postToTikTokUploaderApi(uploadPayload);
          }
        }
      }
      j = resp.json;
    } finally {
      activePublishingJobIds.delete(data.jobId);
    }

    try {
      const { updateStudioJobById } = await import("./studio-db");
      await updateStudioJobById(
        data.jobId,
        (job) => {
          if (j?.ok) {
            job.tiktokPublished = true;
            job.awaitingApproval = false;
            job.tiktokPublishError = undefined;
            job.tiktokPublishedAt = Date.now();
          } else if (j?.error) {
            job.tiktokPublishError = j.error;
          }
        },
        { reason: "direct_tiktok_upload" },
      );
    } catch {}

    return j;
  });

/**
 * Checks all rendered videos in jobs.json that were manually scheduled from Downloads
 * and automatically uploads any due clip to TikTok when its scheduled Bulgarian time arrives.
 */
export async function processScheduledJobUploadsDirect(): Promise<{ uploaded: number }> {
  const apRt = getAutopilotRuntime();
  if (apRt.isProcessingScheduledUploads || isTikTokDirectUploadBusy()) {
    return { uploaded: 0 };
  }
  apRt.isProcessingScheduledUploads = true;

  try {
    const path = await import("path");
    const fs = (await import("fs")).promises;
    const dir = await getJobsDir();
    const jobsFile = path.join(dir, "jobs.json");

    let jobs: any[] = [];
    try {
      jobs = JSON.parse(await fs.readFile(jobsFile, "utf-8"));
    } catch {
      return { uploaded: 0 };
    }
    if (!Array.isArray(jobs) || jobs.length === 0) return { uploaded: 0 };

    const now = Date.now();
    // Pre-start Headless Chrome upload 95s BEFORE the exact scheduled minute for pre-staged videos
    // (~90-100s MP4 + cover upload & TikTok Studio check) so the post goes LIVE at exact HH:MM:00 (0m delay)!
    const HEADLESS_CHROME_UPLOAD_LEAD_MS = 95 * 1000;
    const dueJobs = jobs
      .filter((j) => {
        if (!j || j.status !== "completed" || j.tiktokPublished) return false;
        if (j.qaReport && j.qaReport.passed === false) return false;
        if (typeof j.scheduledPublishAtMs !== "number" || activePublishingJobIds.has(j.id)) return false;
        const wasPreRenderedInAdvance =
          typeof j.completedAt === "number" &&
          j.completedAt > 0 &&
          j.completedAt <= j.scheduledPublishAtMs - 110_000;
        const effectiveTriggerMs = wasPreRenderedInAdvance
          ? j.scheduledPublishAtMs - HEADLESS_CHROME_UPLOAD_LEAD_MS
          : j.scheduledPublishAtMs;
        return effectiveTriggerMs <= now;
      })
      .sort((a, b) => Number(a.scheduledPublishAtMs || 0) - Number(b.scheduledPublishAtMs || 0));

    let uploaded = 0;
    for (const job of dueJobs) {
      const mp4Path = path.join(dir, `${job.id}.mp4`);
      const exists = await fs.access(mp4Path).then(() => true).catch(() => false);
      if (!exists) continue;

      const attemptNum = Number(job.scheduledRetryCount || 0) + 1;
      console.log(
        `[autopilot-scheduler] Due scheduled clip "${job.title}" (${job.id}) for ${job.scheduledPublishDate} ${job.scheduledPublishTime} (attempt ${attemptNum}/3) -> publishing to TikTok now!`,
      );

      const caption = job.viralCaption || formatViralSocialCaption(job.title || "Ислямска мъдрост");
      const res = await publishVideoViaUploadPostDirect({
        jobId: job.id,
        mp4FilePath: mp4Path,
        title: job.title || "Ислямска мъдрост",
        caption,
        isProductShowcase: Boolean(job.data?.isProductShowcase),
      });

      try {
        const { updateStudioJobById } = await import("./studio-db");
        await updateStudioJobById(
          job.id,
          (target) => {
            if (res.published) {
              target.tiktokPublished = true;
              target.awaitingApproval = false;
              target.tiktokPublishRequestId = res.requestId;
              target.tiktokPublishError = undefined;
              target.tiktokPublishedAt = Date.now();
              target.scheduledPublishAtMs = undefined;
              target.scheduledPublishDate = undefined;
              target.scheduledPublishTime = undefined;
              target.scheduledRetryCount = undefined;
              uploaded++;
            } else {
              const errMsg = String(res.error || "Неуспешно планирано качване");
              const nonRetryable = /15\/15|daily posting cap|Бутонът Post беше натиснат/i.test(errMsg);
              const prevRetries = Number(target.scheduledRetryCount || 0);
              if (!nonRetryable && prevRetries < 2) {
                target.scheduledRetryCount = prevRetries + 1;
                target.scheduledPublishAtMs = Date.now() + 3 * 60 * 1000;
                target.tiktokPublishError = `Временна грешка (автоматичен опит ${prevRetries + 2}/3 след 3 мин.): ${errMsg}`;
              } else {
                target.tiktokPublishError = errMsg;
                target.scheduledPublishAtMs = undefined;
                target.scheduledRetryCount = undefined;
              }
            }
          },
          { reason: "scheduled_tiktok_upload" },
        );
      } catch {}
    }

    return { uploaded };
  } finally {
    apRt.isProcessingScheduledUploads = false;
  }
}

export const verifyUploadPostAccount = createServerFn({ method: "POST" })
  .validator((input?: { apiKey?: string }) => input || {})
  .handler(async ({ data }) => {
    const cfg = await readAutopilotConfigDirect();
    const candidateKey = isMaskedSecret(data?.apiKey) ? "" : data?.apiKey || "";
    const rawKey = (candidateKey || cfg.uploadPostApiKey || DEFAULT_UPLOAD_POST_API_KEY)
      .trim()
      .replace(/^ApiKey\s+/i, "");
    try {
      const res = await fetch("https://api.upload-post.com/api/uploadposts/users", {
        headers: {
          Authorization: `Apikey ${rawKey}`,
        },
      });
      const json: any = await res.json();
      if (!res.ok || !json?.success) {
        return {
          valid: false,
          error: json?.message || json?.error || `HTTP ${res.status}`,
        };
      }
      const firstProfile = Array.isArray(json.profiles) ? json.profiles[0] : null;
      const tiktokInfo = firstProfile?.social_accounts?.tiktok;
      return {
        valid: true,
        username: firstProfile?.username || "default",
        tiktokHandle: tiktokInfo?.handle || tiktokInfo?.display_name || "",
        plan: json.plan || "basic",
      };
    } catch (err: any) {
      return {
        valid: false,
        error: String(err?.message || err),
      };
    }
  });

const AUTOPILOT_SPIRITUAL_TOPICS = [
  "Покой на сърцето (Сакина) и защо душата тежи дори когато външно нищо не липсва",
  "Скритата Божествена мъдрост когато отговорът на искрената дуа се забавя",
  "Чист Таухид срещу суеверията: защо амулетите не пазят и каква е защитата от уроки по Сунната",
  "Силата на тайната дуа в последната третина на нощта когато Творецът слиза до най-близкото небе",
  "Господарката на молбите за прошка (Сайид ал-Истигфар) и безграничната милост при Тауба",
  "Гарантираното препитание (Ризк), упованието (Тауаккул) и изходът от всяка житейска теснота",
  "Кратки слова от Сахих Сунната, които са леки за езика, но тежат огромно на Везните в Съдния ден",
  "Защита на дома и семейството от завист чрез Аят ал-Курси и сурите Ал-Фаляк и Ан-Нас",
  "Единствените дела, чиято награда продължава да тече и след земния живот (Садака Джария)",
  "Опазване на езика, чистота на намерението (Ихляс) и благороден нрав според Сунната на Пратеника ﷺ",
];

// isAutopilotCycleRunning stored on globalThis via getAutopilotRuntime() so duplicate SSR chunks share the lock

export async function runAutopilotCycleDirect(options?: {
  count?: number;
  topic?: string;
  contentMode?: "explained_mix" | "quran_only" | "hadith_only";
  triggerSource?: "schedule" | "manual";
  targetScheduledSlot?: string;
  canonicalSlotKey?: string;
  scheduledDate?: string | Date | number;
  skipRender?: boolean;
  isQaRetry?: boolean;
}): Promise<{
  success: boolean;
  count: number;
  jobIds: string[];
  titles: string[];
  proposals: any[];
  message: string;
}> {
  if (typeof window !== "undefined" && !import.meta.env?.SSR) {
    throw new Error("runAutopilotCycleDirect can only be called on server");
  }
  const cycleRt = getAutopilotRuntime();
  if (cycleRt.isAutopilotCycleRunning) {
    return {
      success: false,
      count: 0,
      jobIds: [],
      titles: [],
      proposals: [],
      message: "Автопилотът вече изпълнява активен цикъл в момента.",
    };
  }

  cycleRt.isAutopilotCycleRunning = true;
  const config = await readAutopilotConfigDirect();
  const count = Math.min(100, Math.max(1, Number(options?.count) || config.videosPerRun || 2));
  const contentMode = options?.contentMode || config.contentMode || "explained_mix";
  const triggerSource = options?.triggerSource || "manual";

  const task = await createTask(
    "autopilot_cycle",
    `🤖 Пълен Автопилот (${count} видеа)`,
    `Автономно избиране на теми, 100% Салафи одит и рендиране...`,
    { count, contentMode, triggerSource },
  );

  await writeAutopilotConfigDirect({
    lastRunAt: Date.now(),
    lastRunStatus: "running",
    lastRunMessage: `Генериране и рендиране на ${count} видеа в ход...`,
  });

  const jobIds: string[] = [];
  const titles: string[] = [];
  const generatedProposals: any[] = [];

  try {
    await updateTask(task.id, {
      status: "processing",
      progress: 10,
      message: "Избор на уникални теми от Корана и Сунната (30-дневен филтър)...",
    });

    const {
      generateExplainedVideoProposalDirect,
      confirmAndGenerateVideoDirect,
      getHistoryFilePath,
    } = await import("./assistant.functions");

    const memory = await readAiMemory();
    const recentIds = (memory.usageHistory || []).map((u) => u.identifier);
    const tawheedSuggestion = getNextTawheedTopic(recentIds);
    const timeStrategy = getSalafiTimeAwareStrategy();
    const programSchedule = getTodayProgramSchedule();

    for (let i = 0; i < count; i++) {
      const programSlot = programSchedule.todayProgram.slots[i % programSchedule.todayProgram.slots.length] || programSchedule.nextSlot;
      const sourcePreference: "auto" | "quran" | "hadith" =
        contentMode === "quran_only"
          ? "quran"
          : contentMode === "hadith_only"
          ? "hadith"
          : count === 1
          ? programSchedule.nextSlot.sourcePreference
          : programSlot.sourcePreference;

      let rotatingTopic = options?.topic;
      if (!rotatingTopic) {
        if (options?.isQaRetry) {
          rotatingTopic = tawheedSuggestion?.titleBg
            ? `${tawheedSuggestion.titleBg} — ${tawheedSuggestion.hookAngleBg}`
            : AUTOPILOT_SPIRITUAL_TOPICS[0];
        } else if (timeStrategy.isFridayWindow && i === 0) {
          rotatingTopic = programSchedule.nextSlot.studioPromptBg || timeStrategy.recommendedTopicBg;
        } else if (i === 0 && count === 1) {
          rotatingTopic = `${programSchedule.nextSlot.studioPromptBg} (Допълнителен Таухид фокус при нужда: ${tawheedSuggestion.titleBg})`;
        } else if (i === 0 && tawheedSuggestion?.titleBg) {
          rotatingTopic = `${tawheedSuggestion.titleBg} — ${tawheedSuggestion.hookAngleBg}`;
        } else if (i === 1) {
          rotatingTopic = programSlot.studioPromptBg || timeStrategy.recommendedTopicBg;
        } else {
          rotatingTopic =
            AUTOPILOT_SPIRITUAL_TOPICS[(Date.now() + i * 3) % AUTOPILOT_SPIRITUAL_TOPICS.length];
        }
      }

      const stepPct = Math.round(15 + (i / count) * 75);
      await updateTask(task.id, {
        progress: stepPct,
        message: `[${i + 1}/${count}] Екипът от 4 работници и Управителят творят ${sourcePreference === "quran" ? "Коран с Тефсир ас-Са'ди" : "Сахих Хадис с Шарх"}...`,
      });

      let auditedProposal: any = null;
      try {
        const { runMultiWorkerPipelineDirect } = await import("./team-pipeline.functions");
        const pipelineRes = await runMultiWorkerPipelineDirect({
          topic: rotatingTopic,
          sourcePreference,
        });
        if (pipelineRes?.finalProposal) {
          auditedProposal = pipelineRes.finalProposal;
          auditedProposal.managerDirective = pipelineRes.managerDirective;
          auditedProposal.skillsExecuted = pipelineRes.skillsExecuted;
          auditedProposal.viralMetrics = pipelineRes.viralMetrics;
          auditedProposal.pinnedComment = pipelineRes.seoWorker?.pinnedComment;
        }
      } catch (pipeErr) {
        console.warn("[autopilot] Fallback to direct proposal generator:", pipeErr);
      }

      if (!auditedProposal) {
        try {
          const genRes = await generateExplainedVideoProposalDirect({
            topic: rotatingTopic,
            sourcePreference,
          });
          if (genRes?.proposal) {
            const { proposal: audited, report } = auditAndRefineProposal(genRes.proposal as any, {
              maxPasses: 5,
            });
            audited.auditReport = report;
            auditedProposal = audited;
          }
        } catch (genErr) {
          console.warn("[autopilot] Direct AI proposal generator unavailable, using curated Salafi Tawheed fallback:", genErr);
        }
      }

      if (!auditedProposal && tawheedSuggestion) {
        const refClean = tawheedSuggestion.dalilReference.replace(/[\[\]]/g, "").trim();
        const dalilClean = tawheedSuggestion.dalilTextBg.replace(/^[„"«]+|[“"»]+$/g, "").trim();
        const parsedMatch = refClean.match(/(\d{1,3})\s*:\s*(\d{1,3})/);
        const fallbackSurah = parsedMatch ? Number(parsedMatch[1]) : 13;
        const fallbackAyah = parsedMatch ? Number(parsedMatch[2]) : 28;
        const actionStepBg =
          "Кажете искрено „Субханаллах уа бихамдихи“ и споделете това напомняне за садака джария!";
        const fallbackProposal: any = {
          type: "quran",
          title: `[${refClean}] ${tawheedSuggestion.titleBg}`,
          surah: fallbackSurah,
          ayah: fallbackAyah,
          count: 1,
          fullDalilText: dalilClean,
          summaryBg: tawheedSuggestion.summaryBg,
          themeBg: tawheedSuggestion.pillarBg,
          subtitlePosition: "middle",
          tiktokTheme: "hormozi",
          scriptWorkflow: {
            hookQuestion: tawheedSuggestion.hookAngleBg,
            dalilReference: refClean,
            dalilText: dalilClean,
            explanation: tawheedSuggestion.summaryBg,
            actionStep: actionStepBg,
          },
        };
        const { proposal: audited, report } = auditAndRefineProposal(fallbackProposal, {
          maxPasses: 5,
        });
        audited.auditReport = report;
        auditedProposal = audited;
      }

      if (!auditedProposal) {
        continue;
      }

      const cryptoMod = await import("node:crypto");
      const liveRenderSeed = cryptoMod.randomInt(1, 0x7fffffff);
      const autopilotRotationIndex = (config.totalAutopilotVideos || 0) + i;
      const rotatedKidsStyle = resolveAutopilotKidsCinemaStyle(
        config.kidsCinemaStyle,
        autopilotRotationIndex,
        !config.kidsCinemaStyle || config.kidsCinemaStyle === "auto_live_rotate",
      );
      auditedProposal.liveRenderSeed = liveRenderSeed;
      auditedProposal.visualMode = config.visualMode || "sabr_stories_2d";
      auditedProposal.kidsCinemaStyle = rotatedKidsStyle;
      auditedProposal.kidsCinemaCharacters = config.kidsCinemaCharacters || "faceless_silhouettes";
      auditedProposal.forceReuseStoryboard = false;
      auditedProposal.motionStoryboard = undefined;
      auditedProposal.kidsCinemaPlan = undefined;
      auditedProposal.kidsCinemaPlates = undefined;

      generatedProposals.push(auditedProposal);
      titles.push(auditedProposal.title || `Ислямско видео #${i + 1}`);

      if (!options?.skipRender) {
        await updateTask(task.id, {
          progress: Math.min(95, stepPct + 15),
          message: `[${i + 1}/${count}] Автоматично озвучаване и стартиране на рендер: ${auditedProposal.title}`,
        });

        const renderRes = await confirmAndGenerateVideoDirect({
          proposal: auditedProposal as any,
          force: true,
          isAutopilot: true,
          isQaRetry: Boolean(options?.isQaRetry),
          scheduledDate: options?.scheduledDate,
        });

        if (renderRes?.jobId) {
          jobIds.push(renderRes.jobId);
        }
      } else {
        jobIds.push(`autopilot_dryrun_${Date.now()}_${i}`);
      }
    }

    // Append rich notification to AI Assistant chat history via transactional studio-db lock
    try {
      const { mutateAssistantChatDirect } = await import("./studio-db");
      const itemsSummary = generatedProposals
        .map((p, idx) => {
          const seoTitle = generateTikTokSEOTitle(p.title || "");
          const retentionBadge = p.viralMetrics?.retentionScore
            ? ` • 📊 Retention: ${p.viralMetrics.retentionScore}/100 (${p.viralMetrics.archetypeBadge})`
            : "";
          const pinned =
            p.pinnedComment ||
            generatePinnedFirstComment({
              title: p.title,
              dalilReference: p.scriptWorkflow?.dalilReference,
              dalilText: p.fullDalilText || p.scriptWorkflow?.dalilText,
              explanation: p.scriptWorkflow?.explanation,
              actionStep: p.scriptWorkflow?.actionStep,
            });
          return `${idx + 1}. **${sanitizeTheologicalRespect(p.title || "")}**\n   📌 TikTok Заглавие: \`${seoTitle}\`\n   🛡️ Одит: 100% Салафи Акъида & Книжовен БГ (${p.auditReport?.auditPasses || 1} паса)${retentionBadge}\n   💬 Закачен коментар: ${pinned.split("\n")[0]}`;
        })
        .join("\n\n");

      const autopilotChatEntry = {
        role: "assistant",
        text:
          `🤖 **Пълен Автопилот (${triggerSource === "schedule" ? "По график" : "Ръчен старт"}) завърши успешно!**\n\n` +
          `Системата автономно избра, провери чрез 5-степенния богословски и граматически одитор и изпрати за рендиране **${generatedProposals.length} видеа** (без нужда от ръчно одобрение):\n\n` +
          `${itemsSummary}\n\n` +
          `📥 Веднага щом рендирането завърши, видеата ще се свалят автоматично при отваряне на приложението и са достъпни с готови TikTok описания в раздел **[Изтегляния](/downloads)**.`,
        proposals: generatedProposals,
      };

      await mutateAssistantChatDirect((cur) => ({
        next: [...cur, autopilotChatEntry],
        reason: "autopilot_summary",
      }));
    } catch (histErr) {
      console.warn("[autopilot] Could not append to assistant chat history:", histErr);
    }

    const updatedHistoryLog: AutopilotHistoryEntry[] = [
      {
        id: `auto_${Date.now()}`,
        timestamp: Date.now(),
        triggerSource,
        count: generatedProposals.length,
        titles,
        jobIds,
        status: "completed" as const,
      },
      ...(config.historyLog || []),
    ].slice(0, 30);

    const doneMsg = `Успешно генерирани и изпратени за рендиране ${generatedProposals.length} видеа (${titles.join(", ")}).`;
    await writeAutopilotConfigDirect({
      lastRunAt: Date.now(),
      lastRunStatus: "completed",
      lastRunMessage: doneMsg,
      totalAutopilotVideos: (config.totalAutopilotVideos || 0) + generatedProposals.length,
      historyLog: updatedHistoryLog,
    });

    await updateTask(task.id, {
      status: "completed",
      progress: 100,
      message: `🤖 Автопилотът стартира рендирането на ${generatedProposals.length} видеа!`,
      result: { jobIds, titles },
    });

    return {
      success: true,
      count: generatedProposals.length,
      jobIds,
      titles,
      proposals: generatedProposals,
      message: doneMsg,
    };
  } catch (err: any) {
    const errMsg = String(err?.message || err || "Неизвестна грешка в Автопилота");
    console.error("[autopilot] Cycle failed:", err);

    const updatedHistoryLog: AutopilotHistoryEntry[] = [
      {
        id: `auto_${Date.now()}`,
        timestamp: Date.now(),
        triggerSource,
        count: 0,
        titles,
        jobIds,
        status: "failed" as const,
        error: errMsg,
      },
      ...(config.historyLog || []),
    ].slice(0, 30);

    // NEVER wipe other slots' history on failure! Only roll back THIS slot if 0 jobs were enqueued.
    let nextCompletedSlots = config.completedScheduleSlots || [];
    if (triggerSource === "schedule" && jobIds.length === 0 && options?.canonicalSlotKey) {
      const targetKey = options.canonicalSlotKey;
      const targetSlot = options.targetScheduledSlot || "";
      nextCompletedSlots = nextCompletedSlots.filter(
        (k) => k !== targetKey && (!targetSlot || (!k.endsWith(`_prep_${targetSlot}`) && !k.endsWith(`_${targetSlot}`))),
      );
      cycleRt.triggeredSlotKeys.delete(targetKey);
    }

    await writeAutopilotConfigDirect({
      lastRunAt: Date.now(),
      lastRunStatus: "failed",
      lastRunScheduleSlot: config.lastRunScheduleSlot,
      completedScheduleSlots: nextCompletedSlots,
      lastRunMessage: `Грешка: ${errMsg}`,
      historyLog: updatedHistoryLog,
    });

    await updateTask(task.id, {
      status: "failed",
      progress: 100,
      error: errMsg,
      message: `Грешка в Автопилота: ${errMsg}`,
    });

    return {
      success: false,
      count: 0,
      jobIds,
      titles,
      proposals: generatedProposals,
      message: errMsg,
    };
  } finally {
    cycleRt.isAutopilotCycleRunning = false;
  }
}

export const triggerAutopilotCycleNow = createServerFn({ method: "POST" })
  .validator(
    (
      input?: {
        count?: number;
        topic?: string;
        contentMode?: "explained_mix" | "quran_only" | "hadith_only";
      },
    ) => input || {},
  )
  .handler(async ({ data }) => {
    // Run asynchronously so the UI receives an immediate response while the background task banner tracks progress
    setTimeout(() => {
      runAutopilotCycleDirect({
        count: data?.count,
        topic: data?.topic,
        contentMode: data?.contentMode,
        triggerSource: "manual",
      }).catch((e) => console.error("[autopilot] Manual trigger background error:", e));
    }, 20);

    return {
      started: true,
      message: "🤖 Пълният Автопилот стартира! Избира теми, одитира текста и пуска рендирането автоматично.",
    };
  });

export function resolveAutopilotSlotTargetDate(
  bgNow: ReturnType<typeof getBulgarianTime>,
  slotHm: string,
  advanceMinutes: number,
  postWindowMinutes = 360,
): {
  targetYear: string;
  targetMonth: string;
  targetDay: string;
  targetDateKey: string;
  prepSlotKey: string;
  postSlotKey: string;
  isCrossMidnightPrep: boolean;
  isCrossMidnightPost: boolean;
} {
  const [sH, sM] = slotHm.split(":").map(Number);
  const slotMinutes = sH * 60 + sM;
  const prepMinutes = (slotMinutes - advanceMinutes + 1440) % 1440;
  const isCrossMidnightPrep =
    advanceMinutes > 0 && slotMinutes < advanceMinutes && bgNow.totalMinutes >= prepMinutes;

  let signedDiff = bgNow.totalMinutes - slotMinutes;
  if (signedDiff > 720) signedDiff -= 1440;
  if (signedDiff < -720) signedDiff += 1440;

  // Post-midnight catch-up for a previous-evening slot (e.g. 00:20..01:00 checking 21:00 or 23:30)
  // MUST resolve to YESTERDAY's calendar date so an already-completed evening slot is never mistaken
  // for tomorrow's brand-new slot after midnight!
  const isCrossMidnightPost =
    !isCrossMidnightPrep &&
    postWindowMinutes > 0 &&
    signedDiff > 0 &&
    signedDiff <= postWindowMinutes &&
    bgNow.totalMinutes < slotMinutes;

  let targetYear = bgNow.year;
  let targetMonth = bgNow.month;
  let targetDay = bgNow.day;
  let targetDateKey = bgNow.dateKey;

  if (isCrossMidnightPrep || isCrossMidnightPost) {
    const dayDelta = isCrossMidnightPrep ? 1 : -1;
    const shiftedUtc = new Date(
      Date.UTC(Number(bgNow.year), Number(bgNow.month) - 1, Number(bgNow.day) + dayDelta),
    );
    targetYear = String(shiftedUtc.getUTCFullYear()).padStart(4, "0");
    targetMonth = String(shiftedUtc.getUTCMonth() + 1).padStart(2, "0");
    targetDay = String(shiftedUtc.getUTCDate()).padStart(2, "0");
    targetDateKey = `${targetYear}-${targetMonth}-${targetDay}`;
  }

  return {
    targetYear,
    targetMonth,
    targetDay,
    targetDateKey,
    prepSlotKey: `${targetDateKey}_prep_${slotHm}`,
    postSlotKey: `${targetDateKey}_${slotHm}`,
    isCrossMidnightPrep,
    isCrossMidnightPost,
  };
}

/**
 * Removes impossible future slot keys (e.g., `2026-12-18_slot_21:00` stamped at 00:48 BG by a
 * cross-midnight rollover bug when the slot is still >150 minutes in the future).
 */
export function pruneImpossibleFutureSlotKeys(
  slotKeys: Iterable<string>,
  bgNow: ReturnType<typeof getBulgarianTime>,
  maxAdvanceMinutes = 150,
): { kept: string[]; pruned: string[] } {
  const nowUtcMs = Date.UTC(
    Number(bgNow.year),
    Number(bgNow.month) - 1,
    Number(bgNow.day),
    Number(bgNow.hour),
    Number(bgNow.minute),
  );
  const kept: string[] = [];
  const pruned: string[] = [];

  for (const rawKey of slotKeys) {
    const key = String(rawKey || "").trim();
    if (!key) continue;
    const m = key.match(/^(\d{4})-(\d{2})-(\d{2})_(?:slot_|prep_)?(\d{1,2}):(\d{2})$/);
    if (!m) {
      kept.push(key);
      continue;
    }
    const slotUtcMs = Date.UTC(
      Number(m[1]),
      Number(m[2]) - 1,
      Number(m[3]),
      Number(m[4]),
      Number(m[5]),
    );
    const minutesInFuture = (slotUtcMs - nowUtcMs) / 60000;
    if (minutesInFuture > maxAdvanceMinutes) {
      pruned.push(key);
    } else {
      kept.push(key);
    }
  }

  return { kept, pruned };
}

/**
 * Deterministic GitHub Actions schedule slot matcher (strict [-25 min, +75 min] window).
 * Never matches 3-4h delayed GitHub Actions crons after midnight (e.g. 00:48 BG vs 21:00 BG).
 */
export function findActiveGitHubAutopilotSlot(params: {
  bgTime: ReturnType<typeof getBulgarianTime>;
  scheduleTimes: string[];
  doneSet: Set<string>;
  inputScheduledSlot?: string;
  preWindowMinutes?: number;
  postWindowMinutes?: number;
}):
  | {
      slot: string;
      canonicalKey: string;
      prepSlotKey: string;
      postSlotKey: string;
    }
  | undefined {
  const preWindow = params.preWindowMinutes ?? 30;
  const postWindow = params.postWindowMinutes ?? 75;

  const normalizeSlot = (raw: string | undefined | null): string | null => {
    const m = String(raw || "")
      .trim()
      .match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const hh = Number(m[1]);
    const mm = Number(m[2]);
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  };

  const explicitSlot = normalizeSlot(params.inputScheduledSlot);
  if (explicitSlot) {
    const { targetDateKey, prepSlotKey, postSlotKey } = resolveAutopilotSlotTargetDate(
      params.bgTime,
      explicitSlot,
      preWindow,
    );
    const canonicalKey = `${targetDateKey}_slot_${explicitSlot}`;
    if (
      params.doneSet.has(canonicalKey) ||
      params.doneSet.has(prepSlotKey) ||
      params.doneSet.has(postSlotKey)
    ) {
      return undefined;
    }
    return { slot: explicitSlot, canonicalKey, prepSlotKey, postSlotKey };
  }

  const sortedSlots = [...params.scheduleTimes]
    .map((s) => normalizeSlot(s))
    .filter(Boolean)
    .sort((a, b) => (a as string).localeCompare(b as string)) as string[];

  for (const slot of sortedSlots) {
    const [sH, sM] = slot.split(":").map(Number);
    if (Number.isNaN(sH) || Number.isNaN(sM)) continue;
    const slotMin = sH * 60 + sM;
    let signedDiff = params.bgTime.totalMinutes - slotMin;
    if (signedDiff > 720) signedDiff -= 1440;
    if (signedDiff < -720) signedDiff += 1440;

    if (signedDiff < -preWindow || signedDiff > postWindow) continue;

    const { targetDateKey, prepSlotKey, postSlotKey } = resolveAutopilotSlotTargetDate(
      params.bgTime,
      slot,
      preWindow,
    );
    const canonicalKey = `${targetDateKey}_slot_${slot}`;
    if (
      params.doneSet.has(canonicalKey) ||
      params.doneSet.has(prepSlotKey) ||
      params.doneSet.has(postSlotKey)
    ) {
      continue;
    }
    return { slot, canonicalKey, prepSlotKey, postSlotKey };
  }

  return undefined;
}

/**
 * Pure, deterministic scheduler decision helper (unit-tested against multi-slot ping-pong storms!).
 * Uses a persistent per-slot history set + canonical `YYYY-MM-DD_slot_HH:MM` key AND a tight <=45 min
 * post fallback window so adjacent slots (e.g. 17:30 and 20:00) can NEVER ping-pong or double-trigger!
 */
export function evaluateAutopilotScheduleTrigger(params: {
  bgNow: ReturnType<typeof getBulgarianTime>;
  scheduleTimes: string[];
  advanceMinutes: number;
  completedSlots: Iterable<string>;
  lastRunScheduleSlot?: string;
}):
  | {
      kind: "prep" | "post";
      slot: string;
      targetYear: string;
      targetMonth: string;
      targetDay: string;
      targetDateKey: string;
      canonicalSlotKey: string;
      prepSlotKey: string;
      postSlotKey: string;
    }
  | null {
  const doneSet = new Set<string>();
  for (const k of params.completedSlots) {
    if (k) doneSet.add(k);
  }
  if (params.lastRunScheduleSlot) {
    doneSet.add(params.lastRunScheduleSlot);
  }

  for (const slot of params.scheduleTimes) {
    const [sH, sM] = slot.split(":").map(Number);
    if (isNaN(sH) || isNaN(sM)) continue;
    const slotMinutes = sH * 60 + sM;
    const prepMinutes = (slotMinutes - params.advanceMinutes + 1440) % 1440;

    const diffPrep = (params.bgNow.totalMinutes - prepMinutes + 1440) % 1440;
    const diffPost = (params.bgNow.totalMinutes - slotMinutes + 1440) % 1440;

    const { targetYear, targetMonth, targetDay, targetDateKey, prepSlotKey, postSlotKey } =
      resolveAutopilotSlotTargetDate(params.bgNow, slot, params.advanceMinutes, 45);
    const canonicalSlotKey = `${targetDateKey}_slot_${slot}`;

    const alreadyRanThisSlot =
      doneSet.has(canonicalSlotKey) || doneSet.has(prepSlotKey) || doneSet.has(postSlotKey);
    if (alreadyRanThisSlot) continue;

    // 1. Advance Preparation Window (e.g. 19:00..19:59 for 20:00 slot)
    const isInPrepWindow =
      params.advanceMinutes > 0 && diffPrep >= 0 && diffPrep < Math.max(15, params.advanceMinutes);
    if (isInPrepWindow) {
      return {
        kind: "prep",
        slot,
        targetYear,
        targetMonth,
        targetDay,
        targetDateKey,
        canonicalSlotKey,
        prepSlotKey,
        postSlotKey,
      };
    }

    // 2. Direct Fallback Window: STRICTLY <= 45 min after slot time (NEVER 120 min -> zero overlap with next slot's T-60 prep!)
    const isInPostWindow = diffPost >= 0 && diffPost <= 45;
    if (isInPostWindow) {
      return {
        kind: "post",
        slot,
        targetYear,
        targetMonth,
        targetDay,
        targetDateKey,
        canonicalSlotKey,
        prepSlotKey,
        postSlotKey,
      };
    }
  }

  return null;
}

/**
 * Checks current Bulgarian time against configured scheduleTimes and triggers the cycle
 * at most ONCE per canonical daily slot (`YYYY-MM-DD_slot_HH:MM`).
 */
export async function checkAndTriggerScheduledAutopilotDirect(): Promise<{
  triggered: boolean;
  reason?: string;
  slot?: string;
  bgTime?: string;
}> {
  if (typeof window !== "undefined" && !import.meta.env?.SSR) {
    return { triggered: false, reason: "Client environment" };
  }
  const rt = getAutopilotRuntime();
  const cfg = await readAutopilotConfigDirect();
  if (!cfg.enabled) {
    return { triggered: false, reason: "Автопилотът е изключен" };
  }
  if (rt.isAutopilotCycleRunning) {
    return { triggered: false, reason: "В момента вече се изпълнява цикъл" };
  }

  // Prevent 10-second infinite retry storms when a scheduled cycle fails (e.g., Gemini 402 billing depleted or API outage).
  // Still allows automatic recovery once credits are topped up or transient errors clear.
  if (cfg.lastRunStatus === "failed" && typeof cfg.lastRunAt === "number") {
    const lastMsg = String(cfg.lastRunMessage || "").toLowerCase();
    const isBillingOrAuthError =
      lastMsg.includes("402") ||
      lastMsg.includes("prepayment credits") ||
      lastMsg.includes("изчерпани са кредитите") ||
      lastMsg.includes("401") ||
      lastMsg.includes("api_key_invalid");
    const cooldownMs = isBillingOrAuthError ? 30 * 60 * 1000 : 10 * 60 * 1000;
    const elapsedMs = Date.now() - cfg.lastRunAt;
    if (elapsedMs >= 0 && elapsedMs < cooldownMs) {
      const remainingMin = Math.ceil((cooldownMs - elapsedMs) / 60000);
      return {
        triggered: false,
        reason: `Пауза след грешка (${remainingMin} мин до следващ автоматичен опит)`,
      };
    }
  }

  const bgNow = getBulgarianTime();
  const advanceMinutes = cfg.prepareInAdvanceMinutes ?? 120;
  const combinedDone = new Set<string>([...(cfg.completedScheduleSlots || []), ...rt.triggeredSlotKeys]);

  const match = evaluateAutopilotScheduleTrigger({
    bgNow,
    scheduleTimes: cfg.scheduleTimes,
    advanceMinutes,
    completedSlots: combinedDone,
    lastRunScheduleSlot: cfg.lastRunScheduleSlot,
  });

  if (!match) {
    return { triggered: false, reason: "Няма предстоящ час в активния интервал" };
  }

  // Queue backpressure guard: never flood the render queue if >= 2 autopilot jobs are already queued/rendering!
  try {
    const fs = (await import("fs")).promises;
    const path = await import("path");
    const dir = await getJobsDir();
    const rawJobs = await fs.readFile(path.join(dir, "jobs.json"), "utf-8").catch(() => "[]");
    const jobsArr = JSON.parse(rawJobs);
    if (Array.isArray(jobsArr)) {
      const activeAutopilotJobs = jobsArr.filter(
        (j: any) =>
          j &&
          (j.status === "queued" || j.status === "rendering") &&
          Boolean(j.isAutopilot || j.data?.isAutopilot),
      );
      if (activeAutopilotJobs.length >= 2) {
        console.warn(
          `[autopilot-scheduler] Queue backpressure guard: ${activeAutopilotJobs.length} autopilot jobs already active; skipping extra trigger for ${match.canonicalSlotKey}.`,
        );
        return {
          triggered: false,
          reason: `Опашката вече има ${activeAutopilotJobs.length} активни автопилот видеа`,
        };
      }
    }
  } catch {}

  // Synchronously lock all 3 keys in memory BEFORE any await so concurrent ticks can NEVER double-fire!
  const newKeys = [match.canonicalSlotKey, match.prepSlotKey, match.postSlotKey];
  for (const k of newKeys) rt.triggeredSlotKeys.add(k);
  const nextCompletedSlots = Array.from(new Set([...(cfg.completedScheduleSlots || []), ...newKeys])).slice(-60);

  if (match.kind === "prep") {
    const prepLabel =
      advanceMinutes % 60 === 0
        ? `${advanceMinutes / 60} ${advanceMinutes === 60 ? "час" : "часа"}`
        : `${advanceMinutes} мин.`;
    console.log(
      `[autopilot-scheduler] 🇧🇬 Advance Preparation active! Preparing everything ${prepLabel} before exact posting at ${match.slot} (current time: ${bgNow.timeHm}, slotKey=${match.canonicalSlotKey})...`,
    );

    const [sH, sM] = match.slot.split(":").map(Number);
    const targetDateIso = buildBulgarianScheduledIso({
      year: match.targetYear,
      month: match.targetMonth,
      day: match.targetDay,
      hour: sH,
      minute: sM,
      // Exact on-time publishing at HH:MM:00 (0-minute delay on TikTok via local Headless Chrome uploader!)
      avoidTopOfHourStampede: false,
    });

    await writeAutopilotConfigDirect({
      lastRunScheduleSlot: match.prepSlotKey,
      completedScheduleSlots: nextCompletedSlots,
      lastRunStatus: "running",
      lastRunMessage: `Предварителна подготовка ${prepLabel} преди точно публикуване в ${match.slot} ч. (рендиране, QA одит и корица в ход)...`,
      uploadPostEnabled: Boolean(cfg.uploadPostApiKey) || cfg.uploadPostEnabled,
    });

    runAutopilotCycleDirect({
      count: cfg.videosPerRun,
      contentMode: cfg.contentMode,
      triggerSource: "schedule",
      targetScheduledSlot: match.slot,
      canonicalSlotKey: match.canonicalSlotKey,
      scheduledDate: targetDateIso,
    }).catch((e) => console.error("[autopilot-scheduler] Advance prep error:", e));

    return {
      triggered: true,
      slot: match.slot,
      bgTime: bgNow.timeHm,
      reason: `Подготовка ${prepLabel} предварително за точно качване в ${match.slot}`,
    };
  }

  console.log(
    `[autopilot-scheduler] 🇧🇬 Slot ${match.slot} reached at ${bgNow.timeHm} (slotKey=${match.canonicalSlotKey})! Starting immediate render & publish cycle...`,
  );

  await writeAutopilotConfigDirect({
    lastRunScheduleSlot: match.postSlotKey,
    completedScheduleSlots: nextCompletedSlots,
    lastRunStatus: "running",
    uploadPostEnabled: Boolean(cfg.uploadPostApiKey) || cfg.uploadPostEnabled,
  });

  runAutopilotCycleDirect({
    count: cfg.videosPerRun,
    contentMode: cfg.contentMode,
    triggerSource: "schedule",
    targetScheduledSlot: match.slot,
    canonicalSlotKey: match.canonicalSlotKey,
  }).catch((e) => console.error("[autopilot-scheduler] Scheduled cycle error:", e));

  return { triggered: true, slot: match.slot, bgTime: bgNow.timeHm };
}

export const checkAndTriggerScheduledAutopilot = createServerFn({ method: "POST" })
  .handler(async () => {
    initAutopilotScheduler();
    return await checkAndTriggerScheduledAutopilotDirect();
  });

export async function ensureAutopilotConfigMigratedOnDiskDirect(): Promise<{
  migrated: boolean;
  config: AutopilotConfig;
}> {
  return withConfigLock(async () => {
    const filePath = await getAutopilotConfigFilePath();
    const { readJsonWithBackupRecovery, writeJsonWithBackup } = await import("./fortress-guards");
    const rawCur = await readJsonWithBackupRecovery<Partial<AutopilotConfig> | null>(filePath, null);
    const normalized = normalizeConfig(rawCur);
    if (
      rawCur &&
      (!rawCur.pure2dSabrEngineMigrated ||
        !rawCur.shaykh3dEngineMigrated ||
        !rawCur.real3dSabrEngineMigrated ||
        !rawCur.cinema3dFilmEngineMigrated ||
        !rawCur.blender3dEngineV2Migrated)
    ) {
      await writeJsonWithBackup(filePath, normalized);
      console.log(
        `[autopilot-scheduler] ✅ Migrated autopilot_config.json (${String(rawCur.visualMode || "legacy")} -> ${normalized.visualMode}, characters=${normalized.kidsCinemaCharacters}, style=${normalized.kidsCinemaStyle}, pure2dSabr=true).`,
      );
      const safeMirrorSnap = toClientSafeAutopilotConfig(normalized);
      scheduleSupabaseMirror("autopilot_config", async () => safeMirrorSnap);
      return { migrated: true, config: normalized };
    }
    return { migrated: false, config: normalized };
  });
}

export function initAutopilotScheduler() {
  if (typeof window !== "undefined" && !import.meta.env?.SSR) return;
  if (
    typeof process !== "undefined" &&
    (process.env?.NODE_ENV === "test" ||
      process.env?.NUR_DISABLE_INPROCESS_SCHEDULER === "1" ||
      process.env?.GITHUB_ACTIONS === "true" ||
      process.argv?.some?.((a) =>
        a.includes("test") || a.includes("run-github-autopilot") || a.includes("verify_e2e"),
      ))
  ) {
    return;
  }
  const globalForAutopilot = globalThis as unknown as {
    __autopilotSchedulerStarted?: boolean;
    __autopilotCheckInterval?: any;
  };
  if (globalForAutopilot.__autopilotSchedulerStarted) return;
  globalForAutopilot.__autopilotSchedulerStarted = true;

  const bg = getBulgarianTime();
  console.log(
    `[autopilot-scheduler] 24/7 Zero-Click Autopilot Scheduler active! Current Bulgarian time: ${bg.fullText}`,
  );

  // Persist one-time engine migration to disk & run immediate check on startup
  setTimeout(() => {
    ensureAutopilotConfigMigratedOnDiskDirect().catch((err) => {
      console.warn("[autopilot-scheduler] Config migration check note:", err);
    });
    processScheduledJobUploadsDirect().catch((err) => {
      console.warn("[autopilot-scheduler] Startup scheduled-upload check note:", err);
    });
    checkAndTriggerScheduledAutopilotDirect().catch((err) => {
      console.warn("[autopilot-scheduler] Initial startup check note:", err);
    });
  }, 2000);

  // Check every 10 seconds 24/7 (keep interval referenced so event loop executes on time)
  let lastBuyerCommentSweepAt = 0;
  const checkInterval = setInterval(async () => {
    try {
      await processScheduledJobUploadsDirect();
      await checkAndTriggerScheduledAutopilotDirect();
      // Every 5 minutes: check TikTok buyer comments if user enabled Shop Auto-Reply
      if (Date.now() - lastBuyerCommentSweepAt >= 5 * 60 * 1000) {
        lastBuyerCommentSweepAt = Date.now();
        import("./tiktok-shop-auto-reply.functions")
          .then((m) => m.runTikTokBuyerCommentSweepDirect({ dryRun: false }))
          .catch(() => {});
      }
    } catch (err) {
      console.error("[autopilot-scheduler] Bulgarian check error:", err);
    }
  }, 10 * 1000);

  globalForAutopilot.__autopilotCheckInterval = checkInterval;
}
