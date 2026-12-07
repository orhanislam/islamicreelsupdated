import { createServerFn } from "@tanstack/react-start";
import { getJobsDir } from "./render.functions";
import { readJsonWithBackupRecovery, writeJsonWithBackup } from "./fortress-guards";
import { withCollectionLock } from "./studio-db";
import type { MotionPaletteId } from "./motion-graphics-director";

export interface GrowthLiveDiagnostics {
  analyzedPostCount: number;
  avgViews?: number;
  likeRatePct?: number;
  commentRatePct?: number;
  shareRatePct?: number;
  profileViewRatePct?: number;
  avg2sHoldPct?: number;
  avg5sHoldPct?: number;
  avgFullWatchPct?: number;
  primaryBottleneck?: "2s_hold_low" | "completion_low" | "profile_conv_low" | "balanced";
  topWinningPosts?: Array<{
    title: string;
    views: number;
    likes: number;
    shares: number;
    fullWatchPct: number;
    viralScore: number;
  }>;
}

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
  liveDiagnostics?: GrowthLiveDiagnostics;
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
      const cached = await withCollectionLock("growth_insights.json", () =>
        readJsonWithBackupRecovery<GrowthInsightsReport | null>(cachePath, null),
      );
      if (cached && typeof cached.cachedUntil === "number" && Date.now() < cached.cachedUntil) {
        return cached;
      }
    } catch {}
  }

  let handle = "orhan.islam";
  let followers: number | undefined;
  let totalViews: number | undefined;
  let source: "upload_post_live" | "local_history_fallback" = "local_history_fallback";
  let liveDiagnostics: GrowthLiveDiagnostics | undefined;
  let learnedTopThemes: string[] = [];

  // 1. Real Closed-Loop Upload-Post Analytics + Per-Post Retention & Viral Scoring (1x per 12h)
  try {
    const { readAutopilotConfigDirect } = await import("./autopilot.functions");
    const cfg = await readAutopilotConfigDirect();
    const rawKey = (cfg.uploadPostApiKey || "").trim().replace(/^ApiKey\s+/i, "");
    const user = (cfg.uploadPostUser || "default").trim();

    if (rawKey) {
      const authHeaders = { Authorization: `Apikey ${rawKey}` };
      const res = await fetch(
        `https://api.upload-post.com/api/analytics/${encodeURIComponent(user)}?platforms=tiktok`,
        {
          headers: authHeaders,
          signal: AbortSignal.timeout(6500),
        },
      ).catch(() => null);

      let periodViews = 0;
      let periodLikes = 0;
      let periodComments = 0;
      let periodShares = 0;
      let periodPosts = 0;
      let profileViews = 0;

      if (res && res.ok) {
        const json: any = await res.json().catch(() => null);
        const tt = json?.tiktok || json?.analytics?.tiktok || json?.data?.tiktok || json;
        if (tt && typeof tt === "object") {
          if (typeof tt.followers === "number") followers = tt.followers;
          if (typeof tt.follower_count === "number") followers = tt.follower_count;
          const pt = tt.period_totals;
          if (pt && typeof pt === "object") {
            periodViews = Number(pt.views) || 0;
            periodLikes = Number(pt.likes) || 0;
            periodComments = Number(pt.comments) || 0;
            periodShares = Number(pt.shares) || 0;
            periodPosts = Number(pt.posts) || 0;
          }
          profileViews = Number(tt.profileViews) || 0;
          if (periodViews > 0) totalViews = periodViews;
          else if (typeof tt.impressions === "number") totalViews = tt.impressions;
          else if (typeof tt.views === "number") totalViews = tt.views;
          if (typeof tt.handle === "string" && tt.handle) handle = tt.handle;
          if (followers !== undefined || totalViews !== undefined) {
            source = "upload_post_live";
          }
        }
      }

      // Fetch last 20 uploads (API pages in 10/20/50/100) & score up to 6 recent TikTok posts using real retention & engagement
      const histRes = await fetch("https://api.upload-post.com/api/uploadposts/history?limit=20", {
        headers: authHeaders,
        signal: AbortSignal.timeout(6500),
      }).catch(() => null);

      const scoredPosts: Array<{
        title: string;
        views: number;
        likes: number;
        shares: number;
        fullWatchPct: number;
        hold2sPct: number | null;
        hold5sPct: number | null;
        viralScore: number;
      }> = [];

      if (histRes && histRes.ok) {
        const hJson: any = await histRes.json().catch(() => null);
        const hList = hJson?.history || hJson?.uploads || hJson?.data || [];
        const tiktokReqs = (Array.isArray(hList) ? hList : [])
          .filter((x: any) => String(x?.platform || "").toLowerCase() === "tiktok" && x?.request_id)
          .slice(0, 6);

        const postResults = await Promise.all(
          tiktokReqs.map(async (item: any) => {
            try {
              const pRes = await fetch(
                `https://api.upload-post.com/api/uploadposts/post-analytics/${encodeURIComponent(item.request_id)}?platform=tiktok`,
                {
                  headers: authHeaders,
                  signal: AbortSignal.timeout(12000),
                },
              );
              if (!pRes.ok) return null;
              return await pRes.json().catch(() => null);
            } catch {
              return null;
            }
          }),
        );

        for (const pj of postResults) {
          const pm = pj?.platforms?.tiktok?.post_metrics;
          if (!pm || typeof pm !== "object") continue;
          const views = Math.max(1, Number(pm.views ?? pm.impressions ?? 0));
          const likes = Number(pm.likes) || 0;
          const shares = Number(pm.shares) || 0;
          const favorites = Number(pm.favorites) || 0;
          const newFollowers = Number(pm.new_followers) || 0;
          const fullWatchRate = Number(pm.full_video_watched_rate) || 0;
          const ret: Array<{ second?: string | number; percentage?: number }> = Array.isArray(pm.retention)
            ? pm.retention
            : [];
          const findRet = (sec: number) => {
            const hit = ret.find((r) => Number(r.second) === sec);
            return hit && typeof hit.percentage === "number" ? hit.percentage * 100 : null;
          };
          const hold2sPct = findRet(2);
          const hold5sPct = findRet(5);
          const shareRate = shares / views;
          const saveRate = favorites / views;
          const likeRate = likes / views;
          const viralScore = Math.round(
            fullWatchRate * 400 +
              shareRate * 300 +
              saveRate * 250 +
              likeRate * 150 +
              newFollowers * 15 +
              Math.log10(Math.max(10, views)) * 10,
          );
          const rawTitle = String(pj?.post?.post_title || "").split(/\r?\n/)[0].replace(/^✨\s*/, "").trim();
          if (rawTitle) {
            scoredPosts.push({
              title: rawTitle.slice(0, 80),
              views,
              likes,
              shares,
              fullWatchPct: Math.round(fullWatchRate * 1000) / 10,
              hold2sPct: hold2sPct !== null ? Math.round(hold2sPct) : null,
              hold5sPct: hold5sPct !== null ? Math.round(hold5sPct) : null,
              viralScore,
            });
          }
        }
      }

      scoredPosts.sort((a, b) => b.viralScore - a.viralScore);
      learnedTopThemes = scoredPosts.slice(0, 3).map((p) => p.title);

      const valid2s = scoredPosts.map((p) => p.hold2sPct).filter((v): v is number => v !== null);
      const valid5s = scoredPosts.map((p) => p.hold5sPct).filter((v): v is number => v !== null);
      const avg2sHoldPct = valid2s.length
        ? Math.round(valid2s.reduce((a, b) => a + b, 0) / valid2s.length)
        : undefined;
      const avg5sHoldPct = valid5s.length
        ? Math.round(valid5s.reduce((a, b) => a + b, 0) / valid5s.length)
        : undefined;
      const avgFullWatchPct = scoredPosts.length
        ? Math.round((scoredPosts.reduce((a, b) => a + b.fullWatchPct, 0) / scoredPosts.length) * 10) / 10
        : undefined;

      const avgViews = periodPosts > 0 ? Math.round(periodViews / periodPosts) : undefined;
      const likeRatePct = periodViews > 0 ? Math.round((periodLikes / periodViews) * 1000) / 10 : undefined;
      const commentRatePct = periodViews > 0 ? Math.round((periodComments / periodViews) * 1000) / 10 : undefined;
      const shareRatePct = periodViews > 0 ? Math.round((periodShares / periodViews) * 1000) / 10 : undefined;
      const profileViewRatePct = periodViews > 0 ? Math.round((profileViews / periodViews) * 1000) / 10 : undefined;

      let primaryBottleneck: GrowthLiveDiagnostics["primaryBottleneck"] = "balanced";
      if (avgFullWatchPct !== undefined && avgFullWatchPct < 20) {
        primaryBottleneck = "completion_low";
      } else if (avg2sHoldPct !== undefined && avg2sHoldPct < 65) {
        primaryBottleneck = "2s_hold_low";
      } else if (profileViewRatePct !== undefined && profileViewRatePct < 1.5) {
        primaryBottleneck = "profile_conv_low";
      }

      if (source === "upload_post_live" || scoredPosts.length > 0) {
        source = "upload_post_live";
        liveDiagnostics = {
          analyzedPostCount: scoredPosts.length,
          avgViews,
          likeRatePct,
          commentRatePct,
          shareRatePct,
          profileViewRatePct,
          avg2sHoldPct,
          avg5sHoldPct,
          avgFullWatchPct,
          primaryBottleneck,
          topWinningPosts: scoredPosts.slice(0, 3).map((p) => ({
            title: p.title,
            views: p.views,
            likes: p.likes,
            shares: p.shares,
            fullWatchPct: p.fullWatchPct,
            viralScore: p.viralScore,
          })),
        };
      }
    }
  } catch {}

  // 2. Analyze local generation_history.json for theme balance & diversity
  let recentTitles: string[] = [];
  try {
    const dir = await getJobsDir();
    const histRaw = await readJsonWithBackupRecovery<any>(
      path.join(dir, "generation_history.json"),
      [],
    );
    const items = Array.isArray(histRaw) ? histRaw : histRaw?.items || histRaw?.entries || [];
    recentTitles = items
      .slice(0, 20)
      .map((x: any) => String(x?.title || x?.topic || "").trim())
      .filter(Boolean);
  } catch {}

  const quranCount = recentTitles.filter((t) => /коран/i.test(t)).length;
  const hadithCount = recentTitles.filter((t) => /хадис/i.test(t)).length;
  const recommendedNextPalette = pickUnderrepresentedPalette(recentTitles);

  let recommendedHookStyle =
    quranCount > hadithCount + 3
      ? "Директен Сахих Хадис с 5–10 думна 0–2s кука (баланс спрямо Коран видеата)"
      : "Ударна 0–2s Pattern-Interrupt кука (28–42s формат за >35% Completion Rate)";

  if (liveDiagnostics?.primaryBottleneck === "completion_low") {
    recommendedHookStyle = `ПРИОРИТЕТ: Completion Rate е ${liveDiagnostics.avgFullWatchPct}% — дръж сценария строго 28–40 сек. (70–100 думи) с мигновена 0–2s кука без клишета!`;
  } else if (liveDiagnostics?.primaryBottleneck === "2s_hold_low") {
    recommendedHookStyle = `ПРИОРИТЕТ: 2s задържането е ${liveDiagnostics.avg2sHoldPct}% — започни директно с 5–8 пронизващи думи на 0.0s без „Знаете ли / Замисляли ли сте се“!`;
  } else if (liveDiagnostics?.primaryBottleneck === "profile_conv_low") {
    recommendedHookStyle = `ПРИОРИТЕТ: Конверсията към профила е ${liveDiagnostics.profileViewRatePct}% — вгради сериен номер и достолепен Follow-Loop в края!`;
  }

  const topPerformingThemes =
    learnedTopThemes.length > 0
      ? learnedTopThemes
      : [
          "Покой на сърцето и Зикр",
          "Препитание (Ризк) и упование в Аллах",
          "Дунйа vs Ахира и цената на времето",
        ];

  const diagSummary = liveDiagnostics
    ? ` [Live: avg=${liveDiagnostics.avgViews ?? "?"} views, like=${liveDiagnostics.likeRatePct ?? "?"}%, 2s=${liveDiagnostics.avg2sHoldPct ?? "?"}%, fullWatch=${liveDiagnostics.avgFullWatchPct ?? "?"}%, top="${topPerformingThemes[0]}"]`
    : "";

  const statsLine =
    followers !== undefined || totalViews !== undefined
      ? `TikTok @${handle} (${followers !== undefined ? `${followers} последователи` : ""}${followers !== undefined && totalViews !== undefined ? ", " : ""}${totalViews !== undefined ? `${totalViews} гледания/30д` : ""})`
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
          ? `Closed-Loop анализ на ${liveDiagnostics?.analyzedPostCount || 0} реални TikTok поста${diagSummary}`
          : "Активен локален анализ на тематичния баланс и 30-дневния cooldown.",
      recentVideosAnalyzed: liveDiagnostics?.analyzedPostCount || recentTitles.length,
    },
    topPerformingThemes,
    recommendedNextPalette,
    recommendedHookStyle,
    directorBriefingNote: `${statsLine}${diagSummary}. Препоръка: ${recommendedHookStyle}. Топ печеливши теми: ${topPerformingThemes.join(" | ")}. Палитра: ${recommendedNextPalette}.`,
    liveDiagnostics,
  };

  try {
    await withCollectionLock("growth_insights.json", () =>
      writeJsonWithBackup(cachePath, report),
    );
  } catch {}

  return report;
}

export const getGrowthAnalystInsights = createServerFn({ method: "POST" })
  .validator((input?: { forceRefresh?: boolean }) => input || {})
  .handler(async ({ data }) => {
    return await getGrowthAnalystInsightsDirect(Boolean(data?.forceRefresh));
  });
