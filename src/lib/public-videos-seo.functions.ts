import { createServerFn } from "@tanstack/react-start";
import { transliterateBgToSeoSlug } from "./viral-strategy";
import { readJsonWithBackupRecovery } from "./fortress-guards";
import { subscribeStudioEvents } from "./studio-events";

interface PublicSeoCacheState {
  generation: number;
  subscribed: boolean;
  entry: {
    cacheKey: string;
    generation: number;
    jobsMtimeMs: number;
    jobsSize: number;
    cachedAtMs: number;
    videos: PublicSeoVideoItem[];
  } | null;
}

const GLOBAL_SEO_CACHE_KEY = "__NUR_PUBLIC_SEO_CACHE_V1__";
const SEO_CACHE_TTL_MS = 60 * 1000;

function getSeoCacheState(): PublicSeoCacheState {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_SEO_CACHE_KEY]) {
    g[GLOBAL_SEO_CACHE_KEY] = {
      generation: 1,
      subscribed: false,
      entry: null,
    } satisfies PublicSeoCacheState;
  }
  const st = g[GLOBAL_SEO_CACHE_KEY] as PublicSeoCacheState;
  if (!st.subscribed) {
    st.subscribed = true;
    subscribeStudioEvents((ev) => {
      if (ev.type === "jobs:changed") {
        st.generation += 1;
        st.entry = null;
      }
    });
  }
  return st;
}

export function invalidatePublicSeoVideosCache(): void {
  const st = getSeoCacheState();
  st.generation += 1;
  st.entry = null;
}

export interface PublicSeoVideoItem {
  jobId: string;
  slug: string;
  category?: "quran" | "hadith";
  title: string;
  cleanTopicBg: string;
  citationBg: string;
  arabicText: string;
  dalilTextBg: string;
  explanationBg: string;
  actionStepBg: string;
  fullTranscriptBg: string;
  durationSec: number;
  durationIso8601: string;
  uploadedAtIso: string;
  videoStreamUrl: string;
  streamAvailable?: boolean;
  thumbnailUrl: string;
  canonicalUrl: string;
  tiktokPostUrl?: string;
  qaScore?: number;
}

export function getPublicSiteOrigin(): string {
  const hfSpaceOrigin =
    typeof process !== "undefined" && process.env?.SPACE_HOST
      ? `https://${String(process.env.SPACE_HOST).trim()}`
      : "";
  const raw =
    (typeof process !== "undefined" && (process.env.SITE_URL || process.env.PUBLIC_SITE_URL)) ||
    hfSpaceOrigin ||
    "http://93.189.88.228";
  return String(raw).replace(/\/+$/, "");
}

export function formatDurationIso8601(seconds: number): string {
  const total = Math.max(5, Math.round(Number.isFinite(seconds) ? seconds : 45));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return mins > 0 ? `PT${mins}M${secs}S` : `PT${secs}S`;
}

export function buildVideoSeoSlug(title: string, jobId: string): string {
  const base = transliterateBgToSeoSlug(title || "islyamsko-video-koran-i-sunna");
  const shortSuffix = String(jobId || "")
    .replace(/^job_/, "")
    .replace(/[^a-z0-9]/gi, "")
    .slice(-6)
    .toLowerCase();
  return shortSuffix ? `${base}-${shortSuffix}` : base;
}

export function buildSchemaOrgVideoObjectJsonLd(item: PublicSeoVideoItem): Record<string, unknown> {
  const description = [item.dalilTextBg, item.explanationBg, item.actionStepBg]
    .filter(Boolean)
    .join(" ")
    .slice(0, 480);

  const hasDirectStream = item.streamAvailable !== false;

  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: item.title,
    description: description || item.title,
    thumbnailUrl: [item.thumbnailUrl],
    uploadDate: item.uploadedAtIso,
    duration: item.durationIso8601,
    ...(hasDirectStream ? { contentUrl: item.videoStreamUrl } : {}),
    embedUrl: item.tiktokPostUrl || item.canonicalUrl,
    inLanguage: "bg-BG",
    isFamilyFriendly: true,
    transcript: item.fullTranscriptBg,
    publisher: {
      "@type": "Organization",
      name: "Nur Studio (@orhan.islam)",
      url: getPublicSiteOrigin(),
    },
    ...(item.tiktokPostUrl ? { sameAs: [item.tiktokPostUrl] } : {}),
  };
}

export function buildVideoBreadcrumbJsonLd(item: PublicSeoVideoItem): Record<string, unknown> {
  const siteOrigin = getPublicSiteOrigin();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Nur Studio",
        item: `${siteOrigin}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Ислямска Видеотека",
        item: `${siteOrigin}/videos`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: item.cleanTopicBg || item.title,
        item: item.canonicalUrl,
      },
    ],
  };
}

export function buildRobotsTxt(siteOrigin = getPublicSiteOrigin()): string {
  const cleanOrigin = String(siteOrigin || getPublicSiteOrigin()).replace(/\/+$/, "");
  return [
    "User-agent: *",
    "Allow: /",
    "Allow: /videos",
    "Allow: /api/download/",
    "Allow: /api/thumbnail/",
    "Allow: /api/video-sitemap.xml",
    "Allow: /sitemap.xml",
    "Disallow: /studio",
    "Disallow: /assistant",
    "Disallow: /create",
    "Disallow: /downloads",
    "Disallow: /history",
    "Disallow: /meshy",
    "Disallow: /higgsfield",
    "Disallow: /shop",
    "Disallow: /api/",
    "Disallow: /internal/",
    "",
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    `Sitemap: ${cleanOrigin}/api/video-sitemap.xml`,
    "",
  ].join("\n");
}

function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildGoogleVideoSitemapXml(items: PublicSeoVideoItem[], siteOrigin = getPublicSiteOrigin()): string {
  const cleanOrigin = String(siteOrigin || getPublicSiteOrigin()).replace(/\/+$/, "");
  const staticUrls = [
    { loc: `${cleanOrigin}/`, changefreq: "daily", priority: "1.0" },
    { loc: `${cleanOrigin}/videos`, changefreq: "daily", priority: "0.95" },
  ];

  const lines: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">`,
  ];

  for (const st of staticUrls) {
    lines.push(
      `  <url>`,
      `    <loc>${escapeXml(st.loc)}</loc>`,
      `    <changefreq>${st.changefreq}</changefreq>`,
      `    <priority>${st.priority}</priority>`,
      `  </url>`,
    );
  }

  for (const v of items) {
    const desc = [v.citationBg, v.dalilTextBg, v.explanationBg]
      .filter(Boolean)
      .join(" — ")
      .slice(0, 1900);
    const hasStream = v.streamAvailable !== false;
    lines.push(
      `  <url>`,
      `    <loc>${escapeXml(v.canonicalUrl)}</loc>`,
      `    <lastmod>${escapeXml(v.uploadedAtIso)}</lastmod>`,
      `    <changefreq>monthly</changefreq>`,
      `    <priority>0.90</priority>`,
    );
    if (hasStream || v.tiktokPostUrl) {
      lines.push(
        `    <video:video>`,
        `      <video:thumbnail_loc>${escapeXml(v.thumbnailUrl)}</video:thumbnail_loc>`,
        `      <video:title>${escapeXml(v.title.slice(0, 100))}</video:title>`,
        `      <video:description>${escapeXml(desc || v.title)}</video:description>`,
        hasStream
          ? `      <video:content_loc>${escapeXml(v.videoStreamUrl)}</video:content_loc>`
          : `      <video:player_loc>${escapeXml(v.tiktokPostUrl!)}</video:player_loc>`,
        `      <video:duration>${Math.max(5, Math.min(28800, Math.round(v.durationSec)))}</video:duration>`,
        `      <video:publication_date>${escapeXml(v.uploadedAtIso)}</video:publication_date>`,
        `      <video:family_friendly>yes</video:family_friendly>`,
        `      <video:live>no</video:live>`,
        `    </video:video>`,
      );
    }
    lines.push(`  </url>`);
  }

  lines.push(`</urlset>`, ``);
  return lines.join("\n");
}

export async function listPublicSeoVideosDirect(): Promise<PublicSeoVideoItem[]> {
  const fs = (await import("fs")).promises;
  const path = await import("path");
  const { getStudioDataDir } = await import("./studio-storage");
  const { readStudioJobs } = await import("./studio-db");
  const jobsDir = await getStudioDataDir();
  const siteOrigin = getPublicSiteOrigin();

  const cacheState = getSeoCacheState();
  const cacheKey = `${jobsDir}|${siteOrigin}`;
  const jobsFilePath = path.join(jobsDir, "jobs.json");
  const jobsStat = await fs.stat(jobsFilePath).catch(() => null);
  const jobsMtimeMs = jobsStat ? Math.floor(jobsStat.mtimeMs) : -1;
  const jobsSize = jobsStat ? jobsStat.size : -1;
  const genSnapshot = cacheState.generation;

  if (
    cacheState.entry &&
    cacheState.entry.cacheKey === cacheKey &&
    cacheState.entry.generation === genSnapshot &&
    cacheState.entry.jobsMtimeMs === jobsMtimeMs &&
    cacheState.entry.jobsSize === jobsSize &&
    Date.now() - cacheState.entry.cachedAtMs < SEO_CACHE_TTL_MS
  ) {
    return cacheState.entry.videos;
  }

  const rawJobs = await readStudioJobs<any>();
  if (!Array.isArray(rawJobs) || rawJobs.length === 0) {
    cacheState.entry = {
      cacheKey,
      generation: genSnapshot,
      jobsMtimeMs,
      jobsSize,
      cachedAtMs: Date.now(),
      videos: [],
    };
    return [];
  }

  const completed = rawJobs
    .filter((j) => {
      if (!j || j.status !== "completed" || !j.id) return false;
      if (j.qaReport && j.qaReport.passed === false) return false;
      return true;
    })
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .slice(0, 100);

  // Parallelize all disk MP4 availability checks instead of 100 serial syscalls
  const statResults = await Promise.all(
    completed.map((j) =>
      fs
        .stat(path.join(jobsDir, `${j.id}.mp4`))
        .then((st) => Boolean(st && st.size >= 10_000))
        .catch(() => false),
    ),
  );

  const out: PublicSeoVideoItem[] = [];
  for (let idx = 0; idx < completed.length; idx++) {
    const j = completed[idx];
    const streamAvailable = statResults[idx] ?? false;
    const isArchivedPublished = Boolean(j.tiktokPublished || j.diskCleanedAt);
    if (!streamAvailable && !isArchivedPublished) continue;

    const d = j.data || {};
    const sw = d.scriptWorkflow || {};
    const title = String(j.title || d.title || d.topic || "Автентично Ислямско Видео").trim();
    const citeMatch = title.match(/^\[([^\]]+)\]\s*(.*)$/);
    const citationBg = String(d.scriptureReference || (citeMatch ? citeMatch[1] : "") || "Коран и Сахих Сунна").trim();
    const cleanTopicBg = String((citeMatch && citeMatch[2]) || d.topic || title).trim();
    const dalilTextBg = String(sw.dalilText || d.fullDalilText || "").trim();
    const explanationBg = String(sw.explanation || d.summaryBg || "").replace(/^Обяснение:\s*/i, "").trim();
    const actionStepBg = String(sw.actionStep || "").trim();
    const fullTranscriptBg = String(d.bulgarian || [sw.hookQuestion, sw.hookContext, dalilTextBg, explanationBg, actionStepBg].filter(Boolean).join(" ")).trim();

    let durationSec = Number(j.qaReport?.durationSec || 0);
    if (!durationSec || durationSec < 5) {
      const timings = Array.isArray(d.bulgarianWordTimings) ? d.bulgarianWordTimings : [];
      if (timings.length > 0) {
        durationSec = Math.max(...timings.map((t: any) => Number(t.end) || 0)) + 1.2;
      } else {
        const wc = fullTranscriptBg.split(/\s+/).filter(Boolean).length;
        durationSec = Math.max(25, Math.round(wc * 0.42));
      }
    }

    const slug = buildVideoSeoSlug(title, j.id);
    const uploadedAtIso = new Date(Number(j.publishedAt || j.createdAt || Date.now())).toISOString();
    const seoFilename = `${transliterateBgToSeoSlug(title)}.mp4`;
    const videoStreamUrl = `${siteOrigin}/api/download/${encodeURIComponent(j.id)}?filename=${encodeURIComponent(seoFilename)}`;
    const thumbnailUrl = `${siteOrigin}/api/thumbnail/${encodeURIComponent(j.id)}`;
    const canonicalUrl = `${siteOrigin}/videos/${encodeURIComponent(slug)}`;

    const isHadith =
      d.type === "hadith" ||
      Boolean(d.collection) ||
      /бухари|муслим|тирмизи|навауи|науауи|хадис|bukhari|muslim|tirmidhi|nawawi/i.test(
        `${citationBg} ${title}`,
      );

    out.push({
      jobId: j.id,
      slug,
      category: isHadith ? "hadith" : "quran",
      title,
      cleanTopicBg,
      citationBg,
      arabicText: String(d.arabic || "").trim(),
      dalilTextBg,
      explanationBg,
      actionStepBg,
      fullTranscriptBg,
      durationSec: Math.round(durationSec),
      durationIso8601: formatDurationIso8601(durationSec),
      uploadedAtIso,
      videoStreamUrl,
      streamAvailable,
      thumbnailUrl,
      canonicalUrl,
      tiktokPostUrl: typeof j.tiktokPostUrl === "string" && j.tiktokPostUrl ? j.tiktokPostUrl : undefined,
      qaScore: typeof j.qaReport?.score === "number" ? j.qaReport.score : undefined,
    });
  }

  cacheState.entry = {
    cacheKey,
    generation: cacheState.generation,
    jobsMtimeMs,
    jobsSize,
    cachedAtMs: Date.now(),
    videos: out,
  };

  return out;
}

export async function syncPublicVideoSitemapOnDisk(): Promise<void> {
  if (typeof process !== "undefined" && process.env.NODE_ENV === "test") {
    return;
  }
  try {
    const fs = (await import("fs")).promises;
    const path = await import("path");
    const videos = await listPublicSeoVideosDirect();
    const xml = buildGoogleVideoSitemapXml(videos);
    const targets = [
      path.resolve(process.cwd(), "public", "sitemap.xml"),
      path.resolve(process.cwd(), ".output", "public", "sitemap.xml"),
    ];
    for (const target of targets) {
      const parent = path.dirname(target);
      const exists = await fs.stat(parent).catch(() => null);
      if (exists && exists.isDirectory()) {
        await fs.writeFile(target, xml, "utf-8").catch(() => {});
      }
    }
  } catch (err) {
    console.warn("[seo-sitemap] Non-fatal sitemap sync warning:", err);
  }
}

export async function getPublicSeoVideoBySlugDirect(slug: string): Promise<{
  video: PublicSeoVideoItem | null;
  related: PublicSeoVideoItem[];
}> {
  const all = await listPublicSeoVideosDirect();
  const clean = decodeURIComponent(String(slug || "").trim()).toLowerCase();
  if (!clean) {
    return { video: null, related: all.slice(0, 6) };
  }
  const exact = all.find(
    (v) => v.slug.toLowerCase() === clean || v.jobId.toLowerCase() === clean,
  );
  if (exact) {
    return { video: exact, related: all.filter((v) => v.jobId !== exact.jobId).slice(0, 6) };
  }
  const prefix = all.find((v) => v.slug.toLowerCase().startsWith(clean));
  if (prefix) {
    return { video: prefix, related: all.filter((v) => v.jobId !== prefix.jobId).slice(0, 6) };
  }
  return { video: null, related: all.slice(0, 6) };
}

export const listPublicSeoVideos = createServerFn({ method: "GET" }).handler(async () => {
  return await listPublicSeoVideosDirect();
});

export const getPublicSeoVideoBySlug = createServerFn({ method: "GET" })
  .validator((input: { slug: string }) => input)
  .handler(async ({ data: { slug } }) => {
    return await getPublicSeoVideoBySlugDirect(slug);
  });
