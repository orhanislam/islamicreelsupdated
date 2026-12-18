import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listPublicSeoVideos, type PublicSeoVideoItem } from "@/lib/public-videos-seo.functions";
import { BookOpen, Clock, ExternalLink, Film, Play, Search, ShieldCheck, X } from "lucide-react";

export const Route = createFileRoute("/videos/")({
  loader: async () => {
    if (import.meta.env.SSR) {
      const { listPublicSeoVideosDirect } = await import("@/lib/public-videos-seo.functions");
      const videos = await listPublicSeoVideosDirect();
      return { videos };
    }
    const res = await fetch("/api/public/videos", {
      headers: { accept: "application/json" },
    });
    if (!res.ok) {
      return { videos: [] as PublicSeoVideoItem[] };
    }
    const data = (await res.json()) as { videos?: PublicSeoVideoItem[] };
    return { videos: Array.isArray(data?.videos) ? data.videos : [] };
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
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | "quran" | "hadith">("all");

  const counts = useMemo(() => {
    let quran = 0;
    let hadith = 0;
    for (const v of videos) {
      if (v.category === "hadith") hadith++;
      else quran++;
    }
    return { all: videos.length, quran, hadith };
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((v: PublicSeoVideoItem) => {
      if (categoryFilter !== "all" && v.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        v.title,
        v.cleanTopicBg,
        v.citationBg,
        v.dalilTextBg,
        v.explanationBg,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [videos, categoryFilter, searchQuery]);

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
        {videos.length > 0 && (
          <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-[#080E1C]/80 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Търси по сура, хадис, тема или ключова дума..."
                className="w-full rounded-xl border border-slate-700/80 bg-[#04070F] py-2 pl-10 pr-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Изчисти търсенето"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {(
                [
                  { id: "all", label: `Всички (${counts.all})` },
                  { id: "quran", label: `Свещен Коран (${counts.quran})` },
                  { id: "hadith", label: `Сахих Сунна (${counts.hadith})` },
                ] as const
              ).map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`rounded-xl border px-3 py-1.5 font-semibold transition cursor-pointer ${
                      active
                        ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                        : "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {videos.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center">
            <Film className="mx-auto h-10 w-10 text-amber-400/70" />
            <h2 className="mt-3 text-lg font-semibold text-white">Все още няма публикувани видеа в архива</h2>
            <p className="mt-1 text-sm text-slate-400">
              Всяко завършено и верифицирано видео се появява автоматично тук с пълни SEO метаданни за Google Video.
            </p>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-10 text-center">
            <Search className="mx-auto h-9 w-9 text-amber-400/70" />
            <h2 className="mt-3 text-base font-semibold text-white">
              Няма намерени видеа за избраното търсене
            </h2>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
            >
              Покажи всички видеа
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVideos.map((v: PublicSeoVideoItem) => (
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
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/60 bg-black/65 text-amber-300 shadow-lg transition group-hover:scale-110">
                      <Play className="h-5 w-5 fill-current" />
                    </div>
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
                      {v.category === "hadith" ? "Сахих Сунна" : "Свещен Коран"}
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
