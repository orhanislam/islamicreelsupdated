import { createFileRoute, Link } from "@tanstack/react-router";
import { listPublicSeoVideos, type PublicSeoVideoItem } from "@/lib/public-videos-seo.functions";
import { BookOpen, Clock, ExternalLink, Film, Play, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/videos/")({
  loader: async () => {
    const videos = await listPublicSeoVideos();
    return { videos };
  },
  head: () => ({
    meta: [
      { title: "Видеотека — Автентични Ислямски Видеа по Корана и Сахих Сунната | Nur Studio" },
      {
        name: "description",
        content:
          "Архив с верифицирани 1080p60 ислямски видеа на български език по Свещения Коран и достоверната Сунна с пълен арабски текст, превод и богословско обяснение.",
      },
      { property: "og:title", content: "Nur Studio | Ислямска Видеотека — Коран и Сахих Сунна" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: PublicVideosArchivePage,
});

function PublicVideosArchivePage() {
  const { videos } = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-[#04070F] text-slate-100">
      <header className="border-b border-amber-500/20 bg-[#060B16]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Коран &amp; Сахих Сунна • Проверен Превод
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Nur Studio — Ислямска Видеотека (@orhan.islam)
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Автентични кратки видеа с точен далил, арабски оригинал и книжовно обяснение на български език.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://www.tiktok.com/@orhan.islam"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
            >
              TikTok @orhan.islam
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500"
            >
              Към Студиото
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {videos.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
            <Film className="mx-auto h-10 w-10 text-amber-400/70" />
            <h2 className="mt-3 text-lg font-semibold text-white">Все още няма публикувани видеа в архива</h2>
            <p className="mt-1 text-sm text-slate-400">
              Всяко завършено и верифицирано видео се появява автоматично тук с пълни SEO метаданни за Google Video.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v: PublicSeoVideoItem) => (
              <article
                key={v.jobId}
                className="group flex flex-col overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-b from-[#0B1222] to-[#060A14] shadow-xl transition hover:border-amber-400/50"
              >
                <Link
                  to="/videos/$slug"
                  params={{ slug: v.slug }}
                  className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-slate-950"
                >
                  <img
                    src={v.thumbnailUrl}
                    alt={v.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-80 transition duration-300 group-hover:scale-105 group-hover:opacity-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060A14] via-transparent to-black/30" />
                  <span className="absolute left-3 top-3 rounded-full border border-amber-400/40 bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                    {v.citationBg}
                  </span>
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-xs font-medium text-slate-200">
                    <Clock className="h-3 w-3 text-amber-400" />
                    {v.durationSec} сек.
                  </span>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/60 bg-black/65 text-amber-300 shadow-lg transition group-hover:scale-110">
                    <Play className="h-5 w-5 fill-current" />
                  </div>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <Link to="/videos/$slug" params={{ slug: v.slug }}>
                    <h2 className="line-clamp-2 text-base font-bold text-white transition group-hover:text-amber-300">
                      {v.cleanTopicBg}
                    </h2>
                  </Link>
                  {v.dalilTextBg && (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-300">
                      „{v.dalilTextBg}“
                    </p>
                  )}
                  <div className="mt-auto flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <BookOpen className="h-3.5 w-3.5" />
                      Сахих Далил
                    </span>
                    <Link
                      to="/videos/$slug"
                      params={{ slug: v.slug }}
                      className="font-semibold text-amber-300 hover:underline"
                    >
                      Гледай и прочети →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
