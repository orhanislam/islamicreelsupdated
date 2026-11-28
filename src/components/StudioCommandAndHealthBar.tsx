import React, { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  getStudioSystemHealth,
  type StudioSystemHealthReport,
} from "@/lib/system-health.functions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Search,
  Calendar,
  Building2,
  Users,
  Bot,
  PlusCircle,
  Download,
  History,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

export function StudioCommandAndHealthBar() {
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);
  const [health, setHealth] = useState<StudioSystemHealthReport | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);

  const refreshHealth = async () => {
    setLoadingHealth(true);
    try {
      const report = await getStudioSystemHealth();
      setHealth(report);
    } catch {
      /* ignore */
    } finally {
      setLoadingHealth(false);
    }
  };

  useEffect(() => {
    refreshHealth();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const runNav = (fn: () => void) => {
    setPaletteOpen(false);
    fn();
  };

  const score = health?.readinessScorePct ?? 95;
  const isWarn = health?.overallStatus === "attention_needed";

  return (
    <>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          title="Бърза студийна палитра (Ctrl+K)"
          className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-secondary/50 hover:bg-secondary px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <Search className="size-3.5 text-amber-400" />
          <span>Търси...</span>
          <kbd className="ml-1 rounded bg-background/80 px-1.5 py-0.5 font-mono text-[10px] border border-border/60">
            Ctrl+K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => {
            setHealthOpen(true);
            refreshHealth();
          }}
          title="Системен Preflight & Broadcast Диагностик"
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            isWarn
              ? "border-amber-500/50 bg-amber-500/15 text-amber-300"
              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
          }`}
        >
          <span
            className={`size-2 rounded-full ${
              isWarn ? "bg-amber-400 animate-pulse" : "bg-emerald-400"
            }`}
          />
          <span className="hidden sm:inline">Система</span>
          <span className="font-mono">{score}%</span>
        </button>
      </div>

      {/* GLOBAL CTRL+K STUDIO COMMAND PALETTE */}
      <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <CommandInput placeholder="Напишете команда или изберете модул на Nur Studio..." />
        <CommandList>
          <CommandEmpty>Няма намерен модул.</CommandEmpty>
          <CommandGroup heading="Основни Студийни Модули (Broadcast Pro 3.0)">
            <CommandItem
              onSelect={() =>
                runNav(() => navigate({ to: "/assistant", search: { tab: "program" } as any }))
              }
            >
              <Calendar className="mr-2 size-4 text-amber-400" />
              <span>Професионална 7-Дневна Програма & Nur Growth OS 2.0</span>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/studio" }))}>
              <Building2 className="mr-2 size-4 text-amber-400" />
              <span>AI Офис с Работни Бюра (5 Специалисти)</span>
            </CommandItem>
            <CommandItem
              onSelect={() =>
                runNav(() => navigate({ to: "/assistant", search: { tab: "team" } as any }))
              }
            >
              <Users className="mr-2 size-4 text-emerald-400" />
              <span>Екип Работници & 1-Клик Сценарий</span>
            </CommandItem>
            <CommandItem
              onSelect={() =>
                runNav(() => navigate({ to: "/assistant", search: { tab: "chat" } as any }))
              }
            >
              <Bot className="mr-2 size-4 text-primary" />
              <span>AI Чат Асистент & 24/7 Автопилот</span>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/create" }))}>
              <PlusCircle className="mr-2 size-4 text-sky-400" />
              <span>Ръчно Студио за Коран / Хадис / Снимки</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Архив, Публикуване & Диагностика">
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/downloads" }))}>
              <Download className="mr-2 size-4 text-emerald-400" />
              <span>Изтегляния, Social Kit ZIP & Директно Качване в TikTok</span>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/history" }))}>
              <History className="mr-2 size-4 text-amber-300" />
              <span>История & 30-Дневна Защита от Повторения</span>
            </CommandItem>
            <CommandItem
              onSelect={() =>
                runNav(() => {
                  setHealthOpen(true);
                  refreshHealth();
                })
              }
            >
              <Activity className="mr-2 size-4 text-emerald-400" />
              <span>Системен Preflight & Проверка на FFmpeg / API Ключове</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      {/* LIVE SYSTEM PREFLIGHT & API HEALTH MODAL */}
      <Dialog open={healthOpen} onOpenChange={setHealthOpen}>
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto bg-zinc-950 border-emerald-500/30 text-zinc-100">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2 pr-4">
              <DialogTitle className="flex items-center gap-2 text-lg font-bold text-emerald-300">
                <ShieldCheck className="size-5 text-emerald-400" />
                Системен Preflight & Broadcast Готовност ({score}%)
              </DialogTitle>
              <Button
                size="sm"
                variant="outline"
                disabled={loadingHealth}
                onClick={refreshHealth}
                className="h-7 text-xs border-zinc-800"
              >
                <RefreshCw className={`size-3.5 mr-1 ${loadingHealth ? "animate-spin" : ""}`} />
                Обнови
              </Button>
            </div>
            <DialogDescription className="text-xs text-zinc-400">
              Проверка на сървърния рендер двигател, аудио мастеринга, Халал визуалния пул и API връзките в реално време.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 mt-2">
            {(health?.checks || []).map((chk) => (
              <div
                key={chk.id}
                className="rounded-xl border border-zinc-800 bg-zinc-900/75 p-3 flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
                    {chk.status === "warning" ? (
                      <AlertTriangle className="size-3.5 text-amber-400 shrink-0" />
                    ) : (
                      <CheckCircle2
                        className={`size-3.5 shrink-0 ${
                          chk.status === "ready" ? "text-emerald-400" : "text-sky-400"
                        }`}
                      />
                    )}
                    <span>{chk.labelBg}</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">{chk.detailBg}</p>
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0 ${
                    chk.status === "ready"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : chk.status === "fallback"
                        ? "bg-sky-500/15 text-sky-300 border-sky-500/30"
                        : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                  }`}
                >
                  {chk.status === "ready"
                    ? "АКТИВЕН"
                    : chk.status === "fallback"
                      ? "АВТО-РЕЗЕРВ"
                      : "ВНИМАНИЕ"}
                </span>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
