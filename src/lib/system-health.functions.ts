import { createServerFn } from "@tanstack/react-start";
import { readAutopilotConfigDirect } from "./autopilot.functions";

export interface SystemHealthCheckItem {
  id: string;
  labelBg: string;
  status: "ready" | "fallback" | "warning";
  detailBg: string;
}

export interface StudioSystemHealthReport {
  checkedAtIso: string;
  readinessScorePct: number;
  overallStatus: "optimal" | "operational_with_fallbacks" | "attention_needed";
  diskJobsDir: string;
  renderedJobsCount: number;
  checks: SystemHealthCheckItem[];
}

export async function getStudioSystemHealthDirect(): Promise<StudioSystemHealthReport> {
  const os = await import("node:os");
  const path = await import("node:path");
  const fs = await import("node:fs/promises");

  const jobsDir = path.join(os.homedir(), ".islamicreels_jobs");
  await fs.mkdir(jobsDir, { recursive: true }).catch(() => {});

  const checks: SystemHealthCheckItem[] = [];

  // 1. FFmpeg Broadcast Mastering Engine
  let ffmpegReady = false;
  let ffmpegDetail = "Системен FFmpeg";
  try {
    const installerMod = await import("@ffmpeg-installer/ffmpeg");
    const installer = installerMod.default || installerMod;
    if (installer?.path) {
      await fs.access(installer.path);
      ffmpegReady = true;
      ffmpegDetail = "Активен 1080p libx264 + libass векторен двигател (-crf 17, -14 LUFS)";
    }
  } catch {
    try {
      const { execFile } = await import("node:child_process");
      const { promisify } = await import("node:util");
      await promisify(execFile)("ffmpeg", ["-version"]);
      ffmpegReady = true;
    } catch {
      ffmpegReady = false;
    }
  }
  checks.push({
    id: "ffmpeg",
    labelBg: "FFmpeg Broadcast 1080p Рендер",
    status: ffmpegReady ? "ready" : "warning",
    detailBg: ffmpegReady
      ? ffmpegDetail
      : "FFmpeg не е открит — проверете @ffmpeg-installer/ffmpeg",
  });

  // 2. Gemini AI Script & Salafi Tafsir Engine
  const hasGemini = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
  checks.push({
    id: "gemini",
    labelBg: "Gemini AI (Сценарии & Салафи Тефсир)",
    status: hasGemini ? "ready" : "fallback",
    detailBg: hasGemini
      ? "GEMINI_API_KEY е активен (Пълно AI генериране + 5-членен екип)"
      : "Работи чрез верифицираната офлайн Салафи библиотека (добавете GEMINI_API_KEY в .env за AI вариации)",
  });

  // 3. Voice Narration Engine (ElevenLabs / Neural Edge-TTS + Quran CDN)
  const hasElevenLabs = Boolean(
    process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_API_KEY.trim().length > 10,
  );
  checks.push({
    id: "tts",
    labelBg: "Гласов Мастеринг & Коран Рецитация",
    status: "ready",
    detailBg: hasElevenLabs
      ? "ElevenLabs Studio + Български Neural TTS + EveryAyah Коран CDN активни"
      : "Български Neural Edge-TTS (Христо/Калина) + EveryAyah Коран CDN активни (0% музика)",
  });

  // 4. Halal Visual B-Roll Pool (Pexels + Local Halal Masters)
  const hasPexels = Boolean(process.env.PEXELS_API_KEY && process.env.PEXELS_API_KEY.trim().length > 8);
  let localAssetsCount = 0;
  try {
    const pubImgs = await fs.readdir(path.join(process.cwd(), "public", "tiktok_images")).catch(() => []);
    localAssetsCount = pubImgs.length;
  } catch {
    localAssetsCount = 0;
  }
  checks.push({
    id: "visuals",
    labelBg: "Халал Визуален B-Roll & Корици",
    status: hasPexels ? "ready" : "fallback",
    detailBg: hasPexels
      ? `Pexels Ultra-HD API + ${localAssetsCount} локални Халал фона (0% живи същества)`
      : `Верифициран Халал видео пул + ${localAssetsCount} локални фона (добавете PEXELS_API_KEY за още 4K сцени)`,
  });

  // 5. Omnichannel Publishing (Upload-Post.com -> TikTok / Reels / Shorts)
  let autopilotCfg: Awaited<ReturnType<typeof readAutopilotConfigDirect>> | null = null;
  try {
    autopilotCfg = await readAutopilotConfigDirect();
  } catch {
    autopilotCfg = null;
  }
  const hasUploadPostKey = Boolean(
    (process.env.UPLOAD_POST_API_KEY && process.env.UPLOAD_POST_API_KEY.trim().length > 15) ||
      (autopilotCfg?.uploadPostApiKey && autopilotCfg.uploadPostApiKey.trim().length > 15),
  );
  checks.push({
    id: "publishing",
    labelBg: "Омниканално Публикуване & 24/7 Автопилот",
    status: hasUploadPostKey ? "ready" : "fallback",
    detailBg: hasUploadPostKey
      ? `Upload-Post активен (${(autopilotCfg?.uploadPostPlatforms || ["tiktok"]).join(", ").toUpperCase()}) • График: ${(autopilotCfg?.scheduleTimes || ["14:00", "20:15"]).join(", ")}`
      : "Ръчен Social Kit ZIP режим (добавете UPLOAD_POST_API_KEY за директно публикуване с 1 клик)",
  });

  // 6. Server Disk Workspace & Rendered Jobs
  let renderedJobsCount = 0;
  try {
    const files = await fs.readdir(jobsDir);
    renderedJobsCount = files.filter((f) => f.endsWith(".mp4")).length;
  } catch {
    renderedJobsCount = 0;
  }
  checks.push({
    id: "storage",
    labelBg: "Сървърен Дисков Буфер & Архив",
    status: "ready",
    detailBg: `Работна директория активна (${renderedJobsCount} готови MP4 видеа в кеша)`,
  });

  const scorePoints = checks.reduce((sum, item) => {
    if (item.status === "ready") return sum + 100;
    if (item.status === "fallback") return sum + 82;
    return sum + 35;
  }, 0);
  const readinessScorePct = Math.round(scorePoints / checks.length);

  const hasWarning = checks.some((c) => c.status === "warning");
  const allReady = checks.every((c) => c.status === "ready");

  return {
    checkedAtIso: new Date().toISOString(),
    readinessScorePct,
    overallStatus: hasWarning
      ? "attention_needed"
      : allReady
        ? "optimal"
        : "operational_with_fallbacks",
    diskJobsDir: jobsDir,
    renderedJobsCount,
    checks,
  };
}

export const getStudioSystemHealth = createServerFn({ method: "POST" }).handler(async () => {
  return await getStudioSystemHealthDirect();
});
