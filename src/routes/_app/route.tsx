import { createFileRoute, Outlet, Link } from "@tanstack/react-router";
import { PlusCircle, Bot, History, Download, Users, Building2, Calendar, Sparkles, Box, ShoppingBag } from "lucide-react";
import { StudioCommandAndHealthBar } from "@/components/StudioCommandAndHealthBar";

export const Route = createFileRoute("/_app")({
  ssr: false,
  component: AppShell,
});

function AppShell() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-card/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 gap-2">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="size-8 rounded-full bg-primary text-primary-foreground grid place-items-center font-arabic shadow-sm">ن</div>
            <span className="text-base sm:text-lg font-semibold tracking-tight hidden xs:inline">Nur Studio</span>
          </Link>
          <nav className="font-ui flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm overflow-x-auto py-0.5 no-scrollbar">
            <Link
              to="/studio"
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary"
              activeProps={{ className: "active" }}
            >
              <Building2 className="size-4 text-amber-400 shrink-0" />
              <span>🏢 AI Офис</span>
            </Link>
            <Link
              to="/meshy"
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary font-semibold text-emerald-300"
              activeProps={{ className: "active" }}
            >
              <Box className="size-4 text-emerald-400 shrink-0" />
              <span>3D Blender + Poly Haven</span>
            </Link>
            <Link
              to="/shop"
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary font-semibold text-amber-300"
              activeProps={{ className: "active" }}
            >
              <ShoppingBag className="size-4 text-amber-400 shrink-0" />
              <span>🛍️ Халал Магазин</span>
            </Link>
            <Link
              to="/higgsfield"
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary font-semibold text-lime-300"
              activeProps={{ className: "active" }}
            >
              <Sparkles className="size-4 text-lime-400 shrink-0" />
              <span>Open-Higgsfield Halal Studio</span>
            </Link>
            <Link
              to="/assistant"
              search={{ tab: "program" }}
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary font-semibold text-amber-300"
              activeProps={{ className: "active" }}
            >
              <Calendar className="size-4 text-amber-400 shrink-0" />
              <span>Програма</span>
            </Link>
            <Link
              to="/assistant"
              search={{ tab: "team" }}
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary"
              activeProps={{ className: "active" }}
            >
              <Users className="size-4 text-emerald-400 shrink-0" />
              <span>Екип Работници</span>
            </Link>
            <Link
              to="/assistant"
              search={{ tab: "chat" }}
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary"
              activeProps={{ className: "active" }}
            >
              <Bot className="size-4 text-primary shrink-0" />
              <span>AI Чат</span>
            </Link>
            <Link
              to="/create"
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary"
              activeProps={{ className: "active" }}
            >
              <PlusCircle className="size-4 shrink-0" />
              <span>Създай</span>
            </Link>
            <Link
              to="/history"
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary"
              activeProps={{ className: "active" }}
            >
              <History className="size-4 text-primary shrink-0" />
              <span className="font-medium">История</span>
            </Link>
            <Link
              to="/downloads"
              className="rounded-md px-2.5 sm:px-3 py-1.5 sm:py-2 hover:bg-secondary whitespace-nowrap flex items-center gap-1.5 transition-colors [&.active]:bg-secondary [&.active]:text-primary"
              activeProps={{ className: "active" }}
            >
              <Download className="size-4 shrink-0" />
              <span>Изтегляния</span>
            </Link>
          </nav>
          <StudioCommandAndHealthBar />
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
    </div>
  );
}
