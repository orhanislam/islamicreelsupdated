import { createServerFn } from "@tanstack/react-start";
import { transliterateBgToSeoSlug } from "./viral-strategy";
import { readJsonWithBackupRecovery } from "./fortress-guards";

export interface PublicSeoVideoItem {
  jobId: string;
  slug: string;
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
  thumbnailUrl: string;
  canonicalUrl: string;
  tiktokPostUrl?: string;
  qaScore?: number;
}

export function getPublicSiteOrigin(): string {
  const raw =
    (typeof process !== "undefined" && (process.env.SITE_URL || process.env.PUBLIC_SITE_URL)) ||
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

  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: item.title,
    description: description || item.title,
    thumbnailUrl: [item.thumbnailUrl],
    uploadDate: item.uploadedAtIso,
    duration: item.durationIso8601,
    contentUrl: item.videoStreamUrl,
    embedUrl: item.canonicalUrl,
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

function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildGoogleVideoSitemapXml(items: PublicSeoVideoItem[], siteOrigin = getPublicSiteOrigin()): string {
  const staticUrls = [
    { loc: `${siteOrigin}/`, changefreq: "daily", priority: "1.0" },
    { loc: `${siteOrigin}/videos`, changefreq: "daily", priority: "0.95" },
    { loc: `${siteOrigin}/assistant`, changefreq: "daily", priority: "0.85" },
    { loc: `${siteOrigin}/create`, changefreq: "weekly", priority: "0.80" },
    { loc: `${siteOrigin}/studio`, changefreq: "weekly", priority: "0.80" },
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
    lines.push(
      `  <url>`,
      `    <loc>${escapeXml(v.canonicalUrl)}</loc>`,
      `    <lastmod>${escapeXml(v.uploadedAtIso)}</lastmod>`,
      `    <changefreq>monthly</changefreq>`,
      `    <priority>0.90</priority>`,
      `    <video:video>`,
      `      <video:thumbnail_loc>${escapeXml(v.thumbnailUrl)}</video:thumbnail_loc>`,
      `      <video:title>${escapeXml(v.title.slice(0, 100))}</video:title>`,
      `      <video:description>${escapeXml(desc || v.title)}</video:description>`,
      `      <video:content_loc>${escapeXml(v.videoStreamUrl)}</video:content_loc>`,
      `      <video:duration>${Math.max(5, Math.min(28800, Math.round(v.durationSec)))}</video:duration>`,
      `      <video:publication_date>${escapeXml(v.uploadedAtIso)}</video:publication_date>`,
      `      <video:family_friendly>yes</video:family_friendly>`,
      `      <video:live>no</video:live>`,
      `    </video:video>`,
      `  </url>`,
    );
  }

  lines.push(`</urlset>`, ``);
  return lines.join("\n");
}

export async function listPublicSeoVideosDirect(): Promise<PublicSeoVideoItem[]> {
  const fs = (await import("fs")).promises;
  const os = await import("os");
  const path = await import("path");
  const jobsDir = path.join(os.homedir(), ".islamicreels_jobs");
  const jobsFile = path.join(jobsDir, "jobs.json");
  const siteOrigin = getPublicSiteOrigin();

  const rawJobs = await readJsonWithBackupRecovery<any[]>(jobsFile, []);
  if (!Array.isArray(rawJobs) || rawJobs.length === 0) return [];

  const completed = rawJobs
    .filter((j) => {
      if (!j || j.status !== "completed" || !j.id) return false;
      if (j.qaReport && j.qaReport.passed === false) return false;
      return true;
    })
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));

  const out: PublicSeoVideoItem[] = [];
  for (const j of completed.slice(0, 80)) {
    const mp4Path = path.join(jobsDir, `${j.id}.mp4`);
    const stat = await fs.stat(mp4Path).catch(() => null);
    if (!stat || stat.size < 10_000) continue;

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

    out.push({
      jobId: j.id,
      slug,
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
      thumbnailUrl,
      canonicalUrl,
      tiktokPostUrl: typeof j.tiktokPostUrl === "string" && j.tiktokPostUrl ? j.tiktokPostUrl : undefined,
      qaScore: typeof j.qaReport?.score === "number" ? j.qaReport.score : undefined,
    });
  }

  return out;
}

export async function syncPublicVideoSitemapOnDisk(): Promise<void> {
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

export const listPublicSeoVideos = createServerFn({ method: "GET" }).handler(async () => {
  return await listPublicSeoVideosDirect();
});

export const getPublicSeoVideoBySlug = createServerFn({ method: "GET" })
  .validator((input: { slug: string }) => input)
  .handler(async ({ data: { slug } }) => {
    const all = await listPublicSeoVideosDirect();
    const clean = decodeURIComponent(String(slug || "").trim()).toLowerCase();
    const exact = all.find((v) => v.slug.toLowerCase() === clean || v.jobId.toLowerCase() === clean);
    if (exact) return { video: exact, related: all.filter((v) => v.jobId !== exact.jobId).slice(0, 6) };
    // Prefix fallback if short suffix omitted
    const prefix = all.find((v) => v.slug.toLowerCase().startsWith(clean));
    if (prefix) return { video: prefix, related: all.filter((v) => v.jobId !== prefix.jobId).slice(0, 6) };
    return { video: null, related: all.slice(0, 6) };
  });
