import { useState } from "react";
import { createFileRoute, Outlet, Link, useNavigate } from "@tanstack/react-router";
import {
  PlusCircle,
  Bot,
  History,
  Download,
  Users,
  Building2,
  Calendar,
  Sparkles,
  Box,
  ShoppingBag,
  ChevronDown,
  Menu,
  Globe,
  Loader2,
  Clapperboard,
} from "lucide-react";
import { StudioCommandAndHealthBar } from "@/components/StudioCommandAndHealthBar";
import { GlobalRenderDock } from "@/components/GlobalRenderDock";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  useServerRenderJobsQuery,
  useSseConnectionState,
  useStudioEventStreamBridge,
} from "@/hooks/use-studio-queries";

function StudioPendingSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 space-y-4 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-secondary/60" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="h-36 rounded-2xl bg-secondary/45 border border-border/40" />
        <div className="h-36 rounded-2xl bg-secondary/45 border border-border/40" />
        <div className="h-36 rounded-2xl bg-secondary/45 border border-border/40" />
      </div>
      <div className="h-72 rounded-2xl bg-secondary/35 border border-border/40" />
    </div>
  );
}

function StudioRouteErrorBoundary({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12 bg-background">
      <div className="max-w-lg w-full rounded-2xl border border-amber-500/35 bg-card/90 backdrop-blur-xl p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 size-11 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 grid place-items-center font-arabic text-xl">
          ن
        </div>
        <h2 className="text-lg font-bold text-foreground">
          Временна грешка в текущия студиен модул
        </h2>
        <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
          Навигацията и фоновото рендиране продължават да работят нормално. Можете да опитате отново или да преминете към друг модул.
        </p>
        {error?.message && (
          <pre className="mt-3 rounded-lg border border-red-500/25 bg-red-950/35 p-2.5 text-left text-[11px] font-mono text-red-300 max-h-32 overflow-auto whitespace-pre-wrap">
            {error.message}
          </pre>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition cursor-pointer"
          >
            Опитай отново
          </button>
          <Link
            to="/studio"
            className="rounded-xl border border-border bg-secondary/60 px-4 py-2 text-xs font-semibold text-foreground hover:bg-secondary transition"
          >
            Към AI Офиса
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_app")({
  ssr: false,
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }],
  }),
  pendingComponent: StudioPendingSkeleton,
  errorComponent: StudioRouteErrorBoundary,
  component: AppShell,
});

function AppShell() {
  useStudioEventStreamBridge();
  const sseConnected = useSseConnectionState();
  const { data: serverJobs } = useServerRenderJobsQuery();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const jobs = serverJobs ?? [];
  const isRenderingNow = jobs.some((j) => j.status === "rendering" || j.status === "queued");
  const readyCount = jobs.filter((j) => j.status === "completed").length;
  const pendingApprovalCount = jobs.filter(
    (j) => j.status === "completed" && Boolean((j as any).awaitingApproval) && !j.tiktokPublished,
  ).length;

  const navLinkClass =
    "rounded-lg px-2.5 py-1.5 hover:bg-secondary/80 whitespace-nowrap flex items-center gap-1.5 transition-colors text-muted-foreground hover:text-foreground [&.active]:bg-secondary [&.active]:text-primary [&.active]:font-semibold";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-card/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-5 py-2.5 gap-2">
          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile Drawer Trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Отвори менюто на студиото"
                  className="lg:hidden inline-flex items-center justify-center rounded-lg border border-border/70 bg-secondary/50 p-2 text-foreground hover:bg-secondary transition cursor-pointer"
                >
                  <Menu className="size-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 bg-card border-border/70 p-5">
                <SheetHeader className="text-left border-b border-border/60 pb-3 mb-4">
                  <SheetTitle className="flex items-center gap-2.5 text-base font-bold">
                    <span className="size-8 rounded-full bg-primary text-primary-foreground grid place-items-center font-arabic">
                      ن
                    </span>
                    <span>Nur Studio OS</span>
                  </SheetTitle>
                </SheetHeader>

                <div className="flex flex-col gap-1 text-sm">
                  <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Ежедневен Работен Поток
                  </p>
                  <Link
                    to="/assistant"
                    search={{ tab: "program" }}
                    activeOptions={{ exact: true, includeSearch: true }}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-amber-300 font-medium"
                  >
                    <Calendar className="size-4 text-amber-400" />
                    <span>7-Дневна Програма</span>
                  </Link>
                  <Link
                    to="/studio"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-primary font-medium"
                  >
                    <Building2 className="size-4 text-amber-400" />
                    <span>AI Офис</span>
                  </Link>
                  <Link
                    to="/create"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-primary font-medium"
                  >
                    <PlusCircle className="size-4 text-sky-400" />
                    <span>Създай Видео / Карусел</span>
                  </Link>
                  <Link
                    to="/assistant"
                    search={{ tab: "chat" }}
                    activeOptions={{ exact: true, includeSearch: true }}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-primary font-medium"
                  >
                    <Bot className="size-4 text-primary" />
                    <span>AI Чат & Автопилот</span>
                  </Link>
                  <Link
                    to="/hyperframes"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center justify-between hover:bg-secondary [&.active]:bg-secondary [&.active]:text-amber-300 font-semibold text-amber-200"
                  >
                    <span className="flex items-center gap-2.5">
                      <Sparkles className="size-4 text-amber-400" />
                      <span>AI HyperFrames & Одобрение</span>
                    </span>
                    {pendingApprovalCount > 0 && (
                      <span className="rounded-full bg-amber-500/25 border border-amber-400/50 px-2 py-0.5 text-[11px] font-mono text-amber-200">
                        {pendingApprovalCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/assistant"
                    search={{ tab: "team" }}
                    activeOptions={{ exact: true, includeSearch: true }}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-primary font-medium"
                  >
                    <Users className="size-4 text-emerald-400" />
                    <span>Екип Работници</span>
                  </Link>

                  <p className="mt-3 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Специализирани Студиа
                  </p>
                  <Link
                    to="/create"
                    search={{ flow: "1" }}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-sky-300 font-medium"
                  >
                    <Clapperboard className="size-4 text-sky-400" />
                    <span>Google Flow Поток</span>
                  </Link>
                  <Link
                    to="/meshy"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-emerald-300 font-medium"
                  >
                    <Box className="size-4 text-emerald-400" />
                    <span>3D Blender + Poly Haven</span>
                  </Link>
                  <Link
                    to="/higgsfield"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-lime-300 font-medium"
                  >
                    <Sparkles className="size-4 text-lime-400" />
                    <span>Open-Higgsfield Halal</span>
                  </Link>
                  <Link
                    to="/shop"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-amber-300 font-medium"
                  >
                    <ShoppingBag className="size-4 text-amber-400" />
                    <span>Халал Магазин</span>
                  </Link>

                  <p className="mt-3 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Архив & Публикуване
                  </p>
                  <Link
                    to="/downloads"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center justify-between hover:bg-secondary [&.active]:bg-secondary [&.active]:text-primary font-medium"
                  >
                    <span className="flex items-center gap-2.5">
                      <Download className="size-4 text-emerald-400" />
                      <span>Изтегляния</span>
                    </span>
                    {readyCount > 0 && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-mono text-emerald-300">
                        {readyCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    to="/history"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary [&.active]:bg-secondary [&.active]:text-primary font-medium"
                  >
                    <History className="size-4 text-amber-300" />
                    <span>История (60д Защита)</span>
                  </Link>
                  <Link
                    to="/videos"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 flex items-center gap-2.5 hover:bg-secondary text-amber-300 font-medium"
                  >
                    <Globe className="size-4 text-amber-400" />
                    <span>SEO Видеотека</span>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>

            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="relative size-8 rounded-full bg-primary text-primary-foreground grid place-items-center font-arabic shadow-sm">
                ن
                <span
                  title={sseConnected ? "Реално-времева връзка активна" : "Синхронизация"}
                  className={`absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card ${
                    sseConnected ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
              </div>
              <div className="hidden sm:block leading-tight">
                <span className="text-sm font-bold tracking-tight block">Nur Studio</span>
                <span className="text-[10px] font-mono text-amber-400/90 uppercase tracking-wider block">
                  Broadcast OS
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Grouped Navigation */}
          <nav className="font-ui hidden lg:flex items-center gap-1 text-xs xl:text-sm">
            <Link
              to="/assistant"
              search={{ tab: "program" }}
              activeOptions={{ exact: true, includeSearch: true }}
              className="rounded-lg px-2.5 py-1.5 hover:bg-amber-500/15 whitespace-nowrap flex items-center gap-1.5 transition-colors font-semibold text-amber-300 [&.active]:bg-amber-500/20 [&.active]:ring-1 [&.active]:ring-amber-500/40"
              activeProps={{ className: "active" }}
            >
              <Calendar className="size-4 text-amber-400 shrink-0" />
              <span>Програма</span>
            </Link>

            <Link
              to="/studio"
              className={navLinkClass}
              activeProps={{ className: "active" }}
            >
              <Building2 className="size-4 text-amber-400 shrink-0" />
              <span>AI Офис</span>
            </Link>

            <Link
              to="/create"
              className={navLinkClass}
              activeProps={{ className: "active" }}
            >
              <PlusCircle className="size-4 text-sky-400 shrink-0" />
              <span>Създай</span>
            </Link>

            <Link
              to="/assistant"
              search={{ tab: "chat" }}
              activeOptions={{ exact: true, includeSearch: true }}
              className={navLinkClass}
              activeProps={{ className: "active" }}
            >
              <Bot className="size-4 text-primary shrink-0" />
              <span>AI Чат</span>
            </Link>

            <Link
              to="/hyperframes"
              className="rounded-lg px-2.5 py-1.5 hover:bg-amber-500/15 whitespace-nowrap flex items-center gap-1.5 transition-colors font-semibold text-amber-200 [&.active]:bg-amber-500/20 [&.active]:ring-1 [&.active]:ring-amber-500/40"
              activeProps={{ className: "active" }}
            >
              <Sparkles className="size-4 text-amber-400 shrink-0" />
              <span>HyperFrames AI</span>
              {pendingApprovalCount > 0 && (
                <span className="rounded-full bg-amber-500/25 border border-amber-400/50 px-1.5 py-0.2 text-[10px] font-mono text-amber-200">
                  {pendingApprovalCount}
                </span>
              )}
            </Link>

            <Link
              to="/assistant"
              search={{ tab: "team" }}
              activeOptions={{ exact: true, includeSearch: true }}
              className={navLinkClass}
              activeProps={{ className: "active" }}
            >
              <Users className="size-4 text-emerald-400 shrink-0" />
              <span>Екип</span>
            </Link>

            {/* Grouped Creative Studios Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="rounded-lg px-2.5 py-1.5 hover:bg-secondary/80 whitespace-nowrap inline-flex items-center gap-1.5 transition-colors text-emerald-300 font-medium cursor-pointer"
                >
                  <Sparkles className="size-4 text-emerald-400 shrink-0" />
                  <span>Студиа</span>
                  <ChevronDown className="size-3.5 opacity-75" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-64">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                  Специализирани 3D & Халал Модули
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => navigate({ to: "/create", search: { flow: "1" } })}
                  className="cursor-pointer py-2"
                >
                  <Clapperboard className="mr-2.5 size-4 text-sky-400 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold">Google Flow Поток</div>
                    <div className="text-[11px] text-muted-foreground">Промптове + качване на Flow клипове</div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate({ to: "/meshy" })} className="cursor-pointer py-2">
                  <Box className="mr-2.5 size-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold">3D Blender + Poly Haven</div>
                    <div className="text-[11px] text-muted-foreground">Cycles 3D сцени, HDRI и GLB</div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate({ to: "/higgsfield" })} className="cursor-pointer py-2">
                  <Sparkles className="mr-2.5 size-4 text-lime-400 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold">Open-Higgsfield Halal</div>
                    <div className="text-[11px] text-muted-foreground">Кинематографични AI фонове</div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => navigate({ to: "/shop" })} className="cursor-pointer py-2">
                  <ShoppingBag className="mr-2.5 size-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold">Халал Магазин</div>
                    <div className="text-[11px] text-muted-foreground">Продуктови ревюта & авто-отговори</div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => navigate({ to: "/videos" })} className="cursor-pointer py-2">
                  <Globe className="mr-2.5 size-4 text-amber-300 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold">Публична SEO Видеотека</div>
                    <div className="text-[11px] text-muted-foreground">Google Video архив & далили</div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Link
              to="/history"
              className={navLinkClass}
              activeProps={{ className: "active" }}
            >
              <History className="size-4 text-amber-300 shrink-0" />
              <span>История</span>
            </Link>

            <Link
              to="/downloads"
              className={navLinkClass}
              activeProps={{ className: "active" }}
            >
              {isRenderingNow ? (
                <Loader2 className="size-4 text-emerald-400 animate-spin shrink-0" />
              ) : (
                <Download className="size-4 shrink-0" />
              )}
              <span>Изтегляния</span>
              {readyCount > 0 && (
                <span className="ml-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-1.5 py-0.2 text-[10px] font-mono font-bold text-emerald-300">
                  {readyCount}
                </span>
              )}
            </Link>
          </nav>

          {/* Compact Quick Action Bar for Mobile/Tablet + Command/Health */}
          <div className="flex items-center gap-1.5 shrink-0">
            <Link
              to="/downloads"
              className="lg:hidden inline-flex items-center gap-1 rounded-lg border border-border/70 bg-secondary/50 px-2.5 py-1 text-xs font-medium text-foreground hover:bg-secondary transition"
            >
              {isRenderingNow ? (
                <Loader2 className="size-3.5 text-emerald-400 animate-spin" />
              ) : (
                <Download className="size-3.5 text-emerald-400" />
              )}
              {readyCount > 0 && <span className="font-mono text-[11px] text-emerald-300">{readyCount}</span>}
            </Link>
            <StudioCommandAndHealthBar />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <GlobalRenderDock />
    </div>
  );
}
