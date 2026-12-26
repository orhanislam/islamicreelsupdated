import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Calendar,
  Video,
  History,
  Bot,
  Users,
  Building2,
  Clock,
  Sparkles,
  Download,
  Globe,
  Play,
} from "lucide-react";
import { getTodayProgramSchedule } from "@/lib/viral-strategy";
import type { PublicSeoVideoItem } from "@/lib/public-videos-seo.functions";

export const Route = createFileRoute("/")({
  loader: async () => {
    try {
      if (import.meta.env.SSR) {
        const { listPublicSeoVideosDirect } = await import("@/lib/public-videos-seo.functions");
        const videos = await listPublicSeoVideosDirect();
        return { recentVideos: videos.slice(0, 3) };
      }
      const res = await fetch("/api/public/videos", {
        headers: { accept: "application/json" },
      });
      if (!res.ok) return { recentVideos: [] as PublicSeoVideoItem[] };
      const json = (await res.json()) as { videos?: PublicSeoVideoItem[] };
      return { recentVideos: Array.isArray(json?.videos) ? json.videos.slice(0, 3) : [] };
    } catch {
      return { recentVideos: [] as PublicSeoVideoItem[] };
    }
  },
  head: () => ({
    meta: [
      { title: "Nur Studio Broadcast Pro 3.0 — Салафи Ислямско Студио & Growth OS" },
      {
        name: "description",
        content:
          "Професионална операционна система за 1080p TikTok / Reels / Shorts съдържание по Корана и достоверната Сунна с 5-членен AI екип, 7-дневна програма и Broadcast мастеринг.",
      },
      { property: "og:title", content: "Nur Studio Broadcast Pro 3.0" },
      {
        property: "og:description",
        content:
          "100% ортодоксален Салафи стандарт, Broadcast 1080p -14 LUFS мастеринг и Nur Growth OS 2.0.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { recentVideos } = Route.useLoaderData();
  const [schedule, setSchedule] = useState(() => getTodayProgramSchedule());
  const nextSlot = schedule.nextSlot;

  useEffect(() => {
    setSchedule(getTodayProgramSchedule());
    const timer = setInterval(() => {
      setSchedule(getTodayProgramSchedule());
    }, 30_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/70 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-full bg-primary text-primary-foreground grid place-items-center font-arabic text-xl shadow-lg shadow-primary/20">
              ن
            </div>
            <div>
              <span className="text-lg sm:text-xl font-bold tracking-tight block leading-none">
                Nur Studio
              </span>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400">
                Broadcast Pro 3.0
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              to="/assistant"
              search={{ tab: "program" }}
              className="font-ui flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs sm:text-sm font-bold text-amber-300 hover:bg-amber-500/20 transition-colors"
            >
              <Calendar className="size-4 text-amber-400" />
              <span>Програма</span>
            </Link>
            <Link
              to="/studio"
              className="font-ui hidden md:flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Building2 className="size-4 text-emerald-400" />
              AI Офис
            </Link>
            <Link
              to="/assistant"
              search={{ tab: "team" }}
              className="font-ui hidden lg:flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <Users className="size-4 text-emerald-400" />
              Екип
            </Link>
            <Link
              to="/videos"
              className="font-ui hidden sm:flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors"
            >
              <Globe className="size-4 text-amber-400" />
              Видеотека
            </Link>
            <Link
              to="/downloads"
              className="font-ui hidden sm:flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <Download className="size-4 text-primary" />
              Изтегляния
            </Link>
            <Link
              to="/create"
              className="font-ui rounded-lg bg-primary px-4 py-2 text-xs sm:text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/30 transition-all hover:bg-primary/90"
            >
              Създай
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-14 sm:py-20 text-center">
        <div className="animate-fade-up" style={{ animationDelay: "0ms" }}>
          <p className="font-arabic text-4xl text-accent drop-shadow-md">
            بِسْمِ ٱللَّٰهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="size-3.5" />
            100% Коран & Сахих Сунна • 0% Музика (-an) • 0% Лица • Broadcast 1080p -14 LUFS
          </span>
        </div>

        <h1
          className="mt-6 text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight animate-fade-up"
          style={{ animationDelay: "100ms" }}
        >
          Професионално Салафи Студио.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-emerald-400 to-amber-300 bg-[length:200%_auto]">
            Създадено за Органичен Взрив.
          </span>
        </h1>

        <p
          className="font-ui mx-auto mt-5 max-w-2xl text-base sm:text-lg text-muted-foreground animate-fade-up"
          style={{ animationDelay: "180ms" }}
        >
          Пълна операционна система с 5-членен богословски и маркетинг екип, 7-дневна програма (14 слота), 3-частови сериали, Режисьорски 9:16 Инспектор и 24/7 Автопилот.
        </p>

        {/* Live Today's Slot Executive Card */}
        <div
          className="mx-auto mt-8 max-w-2xl rounded-2xl border border-amber-500/35 bg-card/70 backdrop-blur-xl p-4 sm:p-5 text-left shadow-xl animate-fade-up"
          style={{ animationDelay: "240ms" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
            <span
              suppressHydrationWarning
              className="text-xs font-bold text-amber-300 flex items-center gap-1.5"
            >
              <Clock className="size-4 text-amber-400" />
              Следващ Златен Слот за Днес ({schedule.todayProgram.dayNameBg} • {nextSlot.timeHm} ч.)
            </span>
            <span
              suppressHydrationWarning
              className="text-[11px] font-mono text-muted-foreground"
            >
              Българско време: {schedule.bulgarianTimeHm} ч.
            </span>
          </div>
          <p className="mt-2.5 text-sm sm:text-base font-bold text-foreground">
            {nextSlot.bannerTitleBg}
          </p>
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
            Кука: „{nextSlot.hookPreviewBg}“
          </p>
          <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
            <Link
              to="/assistant"
              search={{ tab: "program" }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-600 px-4 py-2 text-xs font-extrabold text-zinc-950 shadow hover:opacity-95 transition"
            >
              <Sparkles className="size-3.5" />
              Отвори Днешния Слот в Програмата
            </Link>
            <Link
              to="/studio"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-secondary/50 px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary transition"
            >
              <Building2 className="size-3.5 text-amber-400" />
              Влез в AI Офиса
            </Link>
            <Link
              to="/assistant"
              search={{ tab: "chat" }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-secondary/50 px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary transition"
            >
              <Bot className="size-3.5 text-primary" />
              AI Чат & Автопилот
            </Link>
            <Link
              to="/videos"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition"
            >
              <Globe className="size-3.5 text-amber-400" />
              Публична SEO Видеотека
            </Link>
          </div>
        </div>

        {recentVideos.length > 0 && (
          <section className="mt-14 text-left">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-foreground flex items-center gap-2">
                  <Globe className="size-5 text-amber-400" />
                  Последни Верифицирани Видеа (@orhan.islam)
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Автентичен архив с пълен арабски оригинал, превод и Салафи обяснение.
                </p>
              </div>
              <Link
                to="/videos"
                className="text-xs font-bold text-amber-300 hover:underline shrink-0"
              >
                Виж всички →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {recentVideos.map((v) => (
                <Link
                  key={v.jobId}
                  to="/videos/$slug"
                  params={{ slug: v.slug }}
                  className="group rounded-2xl border border-amber-500/25 bg-card/65 overflow-hidden shadow-lg hover:border-amber-400/50 transition flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-black overflow-hidden">
                    <img
                      src={v.thumbnailUrl}
                      alt={v.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-85 group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-full border border-amber-400/40 bg-black/75 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                      {v.citationBg}
                    </span>
                    <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-[10px] font-mono text-slate-200">
                      <Play className="size-2.5 fill-current text-amber-400" />
                      {v.durationSec}с
                    </span>
                  </div>
                  <div className="p-3.5">
                    <h3 className="text-xs sm:text-sm font-bold text-foreground line-clamp-2 group-hover:text-amber-300 transition">
                      {v.cleanTopicBg}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div id="features" className="font-ui mt-16 grid gap-6 md:grid-cols-3 text-left">
          {[
            {
              Icon: ShieldCheck,
              title: "100% Чист Салафи Манхадж",
              body: "Верифицирани аяти с Тефсир ас-Са'ди и хадиси от Сахих ал-Бухари и Сахих Муслим с автоматичен богословски санитайзер.",
              delay: 320,
            },
            {
              Icon: Calendar,
              title: "Nur Growth OS 2.0",
              body: "14 седмични слота (Видео + 4-Слайд Карусел), 4 трилогии от по 3 части, A/B/C тест на куки, Синя търсачка SEO и сървърна аналитика.",
              delay: 400,
            },
            {
              Icon: Video,
              title: "Broadcast Pro 1080p60 Мастеринг",
              body: "1080×1920 @ 60fps Pure 2D Sabr Cinema (352 свята, 54 действия, 76 осветления, 67 прехода) с C2/C∞ кинематика, Catmull-Rom физика, Royal Gold Далил значка и опционална Коран рецитация.",
              delay: 480,
            },
          ].map(({ Icon, title, body, delay }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/5 bg-card/45 backdrop-blur-xl p-7 shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/25"
              style={{ animationDelay: `${delay}ms` }}
            >
              <div className="size-11 rounded-xl bg-primary/10 grid place-items-center mb-4">
                <Icon className="size-5 text-primary" />
              </div>
              <h3 className="text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            to="/history"
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <History className="size-3.5 text-primary" />
            Преглед на Историята и 30-дневната защита от повторения (натиснете Ctrl+K във всяка страница за бързо меню)
          </Link>
        </div>
      </main>
    </div>
  );
}
