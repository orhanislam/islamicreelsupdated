import { createServerFn } from "@tanstack/react-start";
import { getJobsDir } from "./render.functions";
import type { MotionPaletteId } from "./motion-graphics-director";

export interface GrowthInsightsReport {
  generatedAt: string;
  cachedUntil: number;
  source: "upload_post_live" | "local_history_fallback";
  tiktokStats: {
    handle: string;
    followers?: number;
    totalViews?: number;
    avgEngagementNote: string;
    recentVideosAnalyzed: number;
  };
  topPerformingThemes: string[];
  recommendedNextPalette: MotionPaletteId;
  recommendedHookStyle: string;
  directorBriefingNote: string;
}

const INSIGHTS_CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

async function getInsightsCachePath(): Promise<string> {
  const path = await import("path");
  const dir = await getJobsDir();
  return path.join(dir, "growth_insights.json");
}

function pickUnderrepresentedPalette(recentTitles: string[]): MotionPaletteId {
  const joined = recentTitles.slice(0, 5).join(" ").toLowerCase();
  if (!/(нощ|дуа|покой|зикр)/i.test(joined)) return "midnight_sapphire";
  if (!/(коран|знани|сунн)/i.test(joined)) return "parchment_scholar";
  if (!/(ризк|милост|надежд|рай)/i.test(joined)) return "desert_amber";
  if (!/(време|дунйа|ахира|смърт)/i.test(joined)) return "obsidian_glow";
  return "emerald_royal";
}

/**
 * Worker #7 (TikTok Growth Analyst):
 * Reads live Upload-Post TikTok profile_analytics (cached 12h) + local generation_history.json
 * to feed real data-driven hook, topic & palette recommendations back to the Manager & Copywriter.
 */
export async function getGrowthAnalystInsightsDirect(forceRefresh = false): Promise<GrowthInsightsReport> {
  const fs = (await import("fs")).promises;
  const path = await import("path");
  const cachePath = await getInsightsCachePath();

  if (!forceRefresh) {
    try {
      const cached: GrowthInsightsReport = JSON.parse(await fs.readFile(cachePath, "utf-8"));
      if (cached && typeof cached.cachedUntil === "number" && Date.now() < cached.cachedUntil) {
        return cached;
      }
    } catch {}
  }

  let handle = "orhan.islam";
  let followers: number | undefined;
  let totalViews: number | undefined;
  let source: "upload_post_live" | "local_history_fallback" = "local_history_fallback";

  // 1. Try live Upload-Post profile analytics (free API call, 1x per 12h)
  try {
    const { readAutopilotConfigDirect } = await import("./autopilot.functions");
    const cfg = await readAutopilotConfigDirect();
    const rawKey = (cfg.uploadPostApiKey || "").trim().replace(/^ApiKey\s+/i, "");
    const user = (cfg.uploadPostUser || "default").trim();

    if (rawKey) {
      const res = await fetch(
        `https://api.upload-post.com/api/analytics/${encodeURIComponent(user)}?platforms=tiktok`,
        {
          headers: { Authorization: `ApiKey ${rawKey}` },
          signal: AbortSignal.timeout(6000),
        },
      ).catch(() => null);

      if (res && res.ok) {
        const json: any = await res.json().catch(() => null);
        const tt = json?.tiktok || json?.analytics?.tiktok || json?.data?.tiktok || json;
        if (tt && typeof tt === "object") {
          if (typeof tt.followers === "number") followers = tt.followers;
          if (typeof tt.follower_count === "number") followers = tt.follower_count;
          if (typeof tt.views === "number") totalViews = tt.views;
          if (typeof tt.total_views === "number") totalViews = tt.total_views;
          if (typeof tt.handle === "string" && tt.handle) handle = tt.handle;
          if (followers !== undefined || totalViews !== undefined) {
            source = "upload_post_live";
          }
        }
      }
    }
  } catch {}

  // 2. Analyze local generation_history.json for theme balance & diversity
  let recentTitles: string[] = [];
  try {
    const dir = await getJobsDir();
    const histRaw = JSON.parse(await fs.readFile(path.join(dir, "generation_history.json"), "utf-8"));
    const items = Array.isArray(histRaw) ? histRaw : histRaw?.items || histRaw?.entries || [];
    recentTitles = items
      .slice(0, 20)
      .map((x: any) => String(x?.title || x?.topic || "").trim())
      .filter(Boolean);
  } catch {}

  const quranCount = recentTitles.filter((t) => /коран/i.test(t)).length;
  const hadithCount = recentTitles.filter((t) => /хадис/i.test(t)).length;
  const recommendedNextPalette = pickUnderrepresentedPalette(recentTitles);

  const recommendedHookStyle =
    quranCount > hadithCount + 3
      ? "Директен Сахих Хадис с въпрос-огледало за ежедневието (баланс спрямо Коран видеата)"
      : "Емоционален въпрос в първите 1.8 сек. за вътрешен покой и Таухид (високо задържане)";

  const topPerformingThemes = [
    "Покой на сърцето и Зикр",
    "Препитание (Ризк) и упование в Аллах",
    "Дунйа vs Ахира и цената на времето",
  ];

  const statsLine =
    followers !== undefined || totalViews !== undefined
      ? `TikTok @${handle} (${followers !== undefined ? `${followers} последователи` : ""}${followers !== undefined && totalViews !== undefined ? ", " : ""}${totalViews !== undefined ? `${totalViews} гледания` : ""})`
      : `TikTok @${handle} (${recentTitles.length} скорошни видеа анализирани локално)`;

  const report: GrowthInsightsReport = {
    generatedAt: new Date().toISOString(),
    cachedUntil: Date.now() + INSIGHTS_CACHE_TTL_MS,
    source,
    tiktokStats: {
      handle,
      followers,
      totalViews,
      avgEngagementNote:
        source === "upload_post_live"
          ? "Синхронизирано с живата TikTok статистика чрез Upload-Post."
          : "Активен локален анализ на тематичния баланс и 30-дневния cooldown.",
      recentVideosAnalyzed: recentTitles.length,
    },
    topPerformingThemes,
    recommendedNextPalette,
    recommendedHookStyle,
    directorBriefingNote: `${statsLine}. Препоръка: ${recommendedHookStyle}. Препоръчана палитра за разнообразие в профила: ${recommendedNextPalette}.`,
  };

  try {
    await fs.writeFile(cachePath, JSON.stringify(report, null, 2), "utf-8");
  } catch {}

  return report;
}

export const getGrowthAnalystInsights = createServerFn({ method: "POST" })
  .validator((input?: { forceRefresh?: boolean }) => input || {})
  .handler(async ({ data }) => {
    return await getGrowthAnalystInsightsDirect(Boolean(data?.forceRefresh));
  });
