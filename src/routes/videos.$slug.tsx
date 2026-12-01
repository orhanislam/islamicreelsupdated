import { createFileRoute, Link } from "@tanstack/react-router";
import {
  buildSchemaOrgVideoObjectJsonLd,
  getPublicSeoVideoBySlug,
  type PublicSeoVideoItem,
} from "@/lib/public-videos-seo.functions";
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Download, ExternalLink, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/videos/$slug")({
  loader: async ({ params }) => {
    return await getPublicSeoVideoBySlug({ data: { slug: params.slug } });
  },
  head: ({ loaderData }) => {
    const v = loaderData?.video;
    if (!v) {
      return {
        meta: [{ title: "Видео не е намерено | Nur Studio" }],
      };
    }
    const desc = [v.citationBg, v.dalilTextBg, v.explanationBg]
      .filter(Boolean)
      .join(" — ")
      .slice(0, 220);

    return {
      meta: [
        { title: `${v.title} | Nur Studio (@orhan.islam)` },
        { name: "description", content: desc || v.title },
        { property: "og:type", content: "video.other" },
        { property: "og:title", content: v.title },
        { property: "og:description", content: desc || v.title },
        { property: "og:url", content: v.canonicalUrl },
        { property: "og:image", content: v.thumbnailUrl },
        { property: "og:video", content: v.videoStreamUrl },
        { property: "og:video:type", content: "video/mp4" },
        { property: "og:video:width", content: "1080" },
        { property: "og:video:height", content: "1920" },
        { name: "twitter:card", content: "player" },
        { name: "twitter:title", content: v.title },
        { name: "twitter:description", content: desc || v.title },
        { name: "twitter:image", content: v.thumbnailUrl },
      ],
      links: [{ rel: "canonical", href: v.canonicalUrl }],
    };
  },
  component: PublicSingleVideoSeoPage,
});

function PublicSingleVideoSeoPage() {
  const { video, related } = Route.useLoaderData();

  if (!video) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#04070F] px-4 text-center text-slate-100">
        <h1 className="text-2xl font-bold text-white">Видеото не беше открито</h1>
        <p className="mt-2 text-sm text-slate-400">Може да е преместено или обновено с по-нова версия.</p>
        <Link
          to="/videos"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Към всички видеа
        </Link>
      </div>
    );
  }

  const jsonLd = buildSchemaOrgVideoObjectJsonLd(video);

  return (
    <div className="min-h-screen bg-[#04070F] text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-amber-500/20 bg-[#060B16]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link
            to="/videos"
            className="inline-flex items-center gap-2 text-sm font-medium text-amber-300 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Всички Ислямски Видеа
          </Link>
          <a
            href="https://www.tiktok.com/@orhan.islam"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300"
          >
            @orhan.islam в TikTok
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-[380px] overflow-hidden rounded-3xl border-2 border-amber-500/35 bg-black shadow-2xl">
            <video
              src={video.videoStreamUrl}
              poster={video.thumbnailUrl}
              controls
              playsInline
              preload="metadata"
              className="aspect-[9/16] w-full bg-black object-contain"
            />
          </div>
          <div className="mx-auto mt-4 flex max-w-[380px] flex-wrap items-center justify-between gap-2">
            <a
              href={video.videoStreamUrl}
              download
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
            >
              <Download className="h-4 w-4" />
              Изтегли HD 1080p MP4
            </a>
            {video.tiktokPostUrl && (
              <a
                href={video.tiktokPostUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                Гледай в TikTok
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <article className="space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <BookOpen className="h-3.5 w-3.5" />
              {video.citationBg}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Салафи Богословска Проверка {video.qaScore ? `(${video.qaScore}/100)` : "✓"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              {video.durationSec} сек.
            </span>
          </div>

          <h1 className="text-2xl font-extrabold leading-snug text-white sm:text-3xl">{video.title}</h1>

          {video.arabicText && (
            <section className="rounded-2xl border border-amber-500/30 bg-[#0A1120] p-5 text-right">
              <div className="mb-2 text-left text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                Арабски оригинал
              </div>
              <p dir="rtl" lang="ar" className="font-serif text-2xl leading-loose text-amber-100">
                {video.arabicText}
              </p>
            </section>
          )}

          {video.dalilTextBg && (
            <section className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Свещен Далил ({video.citationBg})
              </div>
              <blockquote className="text-base font-medium leading-relaxed text-white">
                „{video.dalilTextBg}“
              </blockquote>
            </section>
          )}

          {video.explanationBg && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                Автентично разяснение (Шарх / Тефсир)
              </h2>
              <p className="text-sm leading-relaxed text-slate-200">{video.explanationBg}</p>
            </section>
          )}

          {video.actionStepBg && (
            <section className="rounded-2xl border border-amber-500/25 bg-amber-950/15 p-5">
              <h2 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                Практическо напътствие по Сунната
              </h2>
              <p className="text-sm leading-relaxed text-amber-100">{video.actionStepBg}</p>
            </section>
          )}

          <details className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
            <summary className="cursor-pointer font-semibold text-slate-300">
              Пълен транскрипт на видеото (за търсачки и четене)
            </summary>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-300">{video.fullTranscriptBg}</p>
          </details>

          {related.length > 0 && (
            <section className="pt-4">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-300">
                Още автентични ислямски видеа
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {related.map((r: PublicSeoVideoItem) => (
                  <Link
                    key={r.jobId}
                    to="/videos/$slug"
                    params={{ slug: r.slug }}
                    className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 transition hover:border-amber-500/40"
                  >
                    <div className="text-[11px] font-semibold text-amber-400">{r.citationBg}</div>
                    <div className="mt-1 line-clamp-2 text-sm font-semibold text-white">{r.cleanTopicBg}</div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>
      </main>
    </div>
  );
}
