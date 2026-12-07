import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  STUDIO_QUERY_KEYS,
  useAutopilotConfigQuery,
  useSseConnectionState,
  useStudioSystemHealthQuery,
  useStudioTelemetryLogsQuery,
} from "@/hooks/use-studio-queries";
import { clearStudioTelemetry, type StudioTelemetryCategory } from "@/lib/studio-telemetry";
import { copyToClipboardFallback } from "@/lib/utils";
import {
  exportStudioBackupSnapshot,
  importStudioBackupSnapshot,
} from "@/lib/studio-backup.functions";
import { syncStudioStateWithSupabase } from "@/lib/studio-db";
import { runAutoDiskHygiene } from "@/lib/studio-health.functions";
import { triggerAutopilotCycleNow, updateAutopilotConfig } from "@/lib/autopilot.functions";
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
  CommandShortcut,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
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
  Box,
  ShoppingBag,
  Sparkles,
  Globe,
  HardDriveDownload,
  Upload,
  Zap,
  Trash2,
  Lock,
  LogOut,
  Loader2,
  Terminal,
  Copy,
  Radio,
  CloudUpload,
  CloudDownload,
} from "lucide-react";

export function StudioCommandAndHealthBar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const sseConnected = useSseConnectionState();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);
  const [diagTab, setDiagTab] = useState<"preflight" | "console">("preflight");
  const [logCategory, setLogCategory] = useState<StudioTelemetryCategory | "all">("all");
  const [errorsOnly, setErrorsOnly] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const [cloudBusy, setCloudBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    data: health,
    isFetching: loadingHealth,
    refetch: refreshHealthQuery,
  } = useStudioSystemHealthQuery();
  const { data: autopilotCfg } = useAutopilotConfigQuery();
  const {
    data: telemetryLogs,
    isFetching: loadingLogs,
    refetch: refreshLogsQuery,
  } = useStudioTelemetryLogsQuery(healthOpen && diagTab === "console");

  const refreshHealth = async () => {
    await refreshHealthQuery();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      // Quick Studio Workspace Hotkeys (Alt+1..Alt+5) when not typing inside a form field
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        const tgt = e.target as HTMLElement | null;
        const tag = tgt?.tagName?.toLowerCase() || "";
        if (tag === "input" || tag === "textarea" || tag === "select" || tgt?.isContentEditable) {
          return;
        }
        if (e.key === "1") {
          e.preventDefault();
          navigate({ to: "/assistant", search: { tab: "program" } as any });
        } else if (e.key === "2") {
          e.preventDefault();
          navigate({ to: "/studio" });
        } else if (e.key === "3") {
          e.preventDefault();
          navigate({ to: "/create" });
        } else if (e.key === "4") {
          e.preventDefault();
          navigate({ to: "/assistant", search: { tab: "chat" } as any });
        } else if (e.key === "5") {
          e.preventDefault();
          navigate({ to: "/downloads" });
        } else if (e.key === "6") {
          e.preventDefault();
          navigate({ to: "/meshy" });
        } else if (e.key === "7") {
          e.preventDefault();
          navigate({ to: "/higgsfield" });
        } else if (e.key === "8") {
          e.preventDefault();
          navigate({ to: "/shop" });
        } else if (e.key === "9") {
          e.preventDefault();
          navigate({ to: "/history" });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  const runNav = (fn: () => void) => {
    setPaletteOpen(false);
    fn();
  };

  const handleExportBackup = async () => {
    try {
      setBackupBusy(true);
      toast.message("💾 Подготвяне на пълен архив на Nur Studio...");
      const snapshot = await exportStudioBackupSnapshot({
        data: { includeRawSecrets: false },
      });
      const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const dateStr = new Date().toISOString().slice(0, 10);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nur-studio-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(
        `✅ Архивът е изтеглен (${snapshot.stats.historyCount} записа в историята, ${snapshot.stats.analyticsCount} аналитични отчета)!`,
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при експортиране на архива");
    } finally {
      setBackupBusy(false);
    }
  };

  const handleImportBackupFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setBackupBusy(true);
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const res = await importStudioBackupSnapshot({ data: { snapshot: parsed } });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.autopilotConfig }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.generationHistory }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.systemHealth }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.analyticsLedger }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.shopAutoReplyConfig }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.programProgress }),
      ]);
      toast.success(
        `✅ Възстановени успешно: ${res.historyRestored} записа от историята и ${res.analyticsRestored} метрики!`,
      );
    } catch (err: any) {
      toast.error(err?.message || "Неуспешно възстановяване от архивен файл");
    } finally {
      setBackupBusy(false);
    }
  };

  const handleCloudSync = async (mode: "push" | "pull") => {
    try {
      setCloudBusy(true);
      toast.message(
        mode === "push"
          ? "☁️ Синхронизиране на студийните колекции към Supabase Cloud..."
          : "☁️ Изтегляне и обединяване на колекции от Supabase Cloud...",
      );
      const res = await syncStudioStateWithSupabase({ data: { mode } });
      if (res.ok) {
        toast.success(`✅ ${res.messageBg}`);
        if (mode === "pull") {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.autopilotConfig }),
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.generationHistory }),
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs }),
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.analyticsLedger }),
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.shopAutoReplyConfig }),
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.programProgress }),
          ]);
        }
        await refreshHealth();
      } else {
        toast.info(res.messageBg);
      }
    } catch (err: any) {
      toast.error(err?.message || "Грешка при облачна синхронизация");
    } finally {
      setCloudBusy(false);
    }
  };

  const handleTriggerAutopilot = async () => {
    try {
      toast.message("⚡ Стартиране на извънреден Автопилот цикъл...");
      await triggerAutopilotCycleNow();
      toast.success("🤖 Автопилот цикълът е стартиран на сървъра!");
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.autopilotConfig });
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
    } catch (err: any) {
      toast.error(err?.message || "Грешка при стартиране на Автопилота");
    }
  };

  const handleQuickDiskHygiene = async () => {
    try {
      toast.message("🧹 Почистване на временни файлове и стари качени видеа...");
      const res = await runAutoDiskHygiene({ data: { maxAgeDays: 7 } });
      toast.success(
        `✅ Освободени ${res.freedMb} MB (${res.removedTempEntries} врем. папки, ${res.removedOldUploadedVideos} стари MP4, ${res.removedOrphanedUploads} клипа)!`,
      );
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth });
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.systemHealth });
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
    } catch (err: any) {
      toast.error(err?.message || "Грешка при почистване на диска");
    }
  };

  const handleToggleOneClickApproval = async () => {
    try {
      const next = !Boolean(autopilotCfg?.requireApprovalBeforeUpload);
      const updated = await updateAutopilotConfig({
        data: { requireApprovalBeforeUpload: next },
      });
      queryClient.setQueryData(STUDIO_QUERY_KEYS.autopilotConfig, updated);
      toast.success(
        next
          ? "🔒 Активирано 1-клик одобрение преди качване в TikTok!"
          : "⚡ Активирано директно автоматично качване в TikTok!",
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при промяна на настройката");
    }
  };

  const score = health?.readinessScorePct ?? 95;
  const isWarn = health?.overallStatus === "attention_needed";

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportBackupFile}
        className="hidden"
      />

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
        <CommandInput placeholder="Напишете команда, действие или изберете модул на Nur Studio..." />
        <CommandList>
          <CommandEmpty>Няма намерен модул или команда.</CommandEmpty>
          <CommandGroup heading="Основни Студийни Модули (Broadcast Pro 3.0)">
            <CommandItem
              onSelect={() =>
                runNav(() => navigate({ to: "/assistant", search: { tab: "program" } as any }))
              }
            >
              <Calendar className="mr-2 size-4 text-amber-400" />
              <span>Професионална 7-Дневна Програма & Nur Growth OS 2.0</span>
              <CommandShortcut>Alt+1</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/studio" }))}>
              <Building2 className="mr-2 size-4 text-amber-400" />
              <span>AI Офис с Работни Бюра (5 Специалисти)</span>
              <CommandShortcut>Alt+2</CommandShortcut>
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
              <CommandShortcut>Alt+4</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/create" }))}>
              <PlusCircle className="mr-2 size-4 text-sky-400" />
              <span>Ръчно Студио за Коран / Хадис / Снимки</span>
              <CommandShortcut>Alt+3</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/meshy" }))}>
              <Box className="mr-2 size-4 text-emerald-400" />
              <span>3D Blender 4.2 + Poly Haven CC0 Студио</span>
              <CommandShortcut>Alt+6</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/higgsfield" }))}>
              <Sparkles className="mr-2 size-4 text-lime-400" />
              <span>Open-Higgsfield Halal Кино Студио</span>
              <CommandShortcut>Alt+7</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/shop" }))}>
              <ShoppingBag className="mr-2 size-4 text-amber-400" />
              <span>Халал Магазин & TikTok Shop Продукти</span>
              <CommandShortcut>Alt+8</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Бързи Сървърни Операции & Архив">
            <CommandItem onSelect={() => runNav(handleTriggerAutopilot)}>
              <Zap className="mr-2 size-4 text-amber-400" />
              <span>Стартирай Автопилот Цикъл Веднага</span>
            </CommandItem>
            <CommandItem onSelect={() => runNav(handleToggleOneClickApproval)}>
              <Lock className="mr-2 size-4 text-emerald-400" />
              <span>
                {autopilotCfg?.requireApprovalBeforeUpload
                  ? "Изключи 1-клик одобрение (Директно качване в TikTok)"
                  : "Включи 1-клик одобрение преди качване в TikTok"}
              </span>
            </CommandItem>
            <CommandItem onSelect={() => runNav(handleQuickDiskHygiene)}>
              <Trash2 className="mr-2 size-4 text-sky-400" />
              <span>Авто-Хигиена на Сървърния Диск (&gt;7 дни)</span>
            </CommandItem>
            <CommandItem onSelect={() => runNav(handleExportBackup)}>
              <HardDriveDownload className="mr-2 size-4 text-emerald-400" />
              <span>Експортирай Пълен Studio Backup (.json)</span>
            </CommandItem>
            <CommandItem
              onSelect={() =>
                runNav(() => {
                  fileInputRef.current?.click();
                })
              }
            >
              <Upload className="mr-2 size-4 text-amber-300" />
              <span>Възстанови Настройки и История от Backup (.json)</span>
            </CommandItem>
            {health?.supabaseSyncEnabled && (
              <>
                <CommandItem onSelect={() => runNav(() => handleCloudSync("push"))}>
                  <CloudUpload className="mr-2 size-4 text-emerald-400" />
                  <span>Supabase Cloud Push (Запиши всички колекции в облака)</span>
                </CommandItem>
                <CommandItem onSelect={() => runNav(() => handleCloudSync("pull"))}>
                  <CloudDownload className="mr-2 size-4 text-sky-400" />
                  <span>Supabase Cloud Pull (Възстанови колекции от облака)</span>
                </CommandItem>
              </>
            )}
            {health?.accessGateEnabled && (
              <CommandItem
                onSelect={() =>
                  runNav(() => {
                    window.location.href = "/api/studio-logout";
                  })
                }
              >
                <LogOut className="mr-2 size-4 text-red-400" />
                <span>Заключи Студиото (Изход от Административна Сесия)</span>
              </CommandItem>
            )}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Архив, Публикуване & Диагностика">
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/videos" }))}>
              <Globe className="mr-2 size-4 text-amber-300" />
              <span>Публична SEO Видеотека (@orhan.islam)</span>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/downloads" }))}>
              <Download className="mr-2 size-4 text-emerald-400" />
              <span>Изтегляния, Social Kit ZIP & Директно Качване в TikTok</span>
              <CommandShortcut>Alt+5</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => runNav(() => navigate({ to: "/history" }))}>
              <History className="mr-2 size-4 text-amber-300" />
              <span>История & 60-Дневна Защита от Повторения</span>
              <CommandShortcut>Alt+9</CommandShortcut>
            </CommandItem>
            <CommandItem
              onSelect={() =>
                runNav(() => {
                  setDiagTab("preflight");
                  setHealthOpen(true);
                  refreshHealth();
                })
              }
            >
              <Activity className="mr-2 size-4 text-emerald-400" />
              <span>Системен Preflight & Проверка на FFmpeg / API Ключове</span>
            </CommandItem>
            <CommandItem
              onSelect={() =>
                runNav(() => {
                  setDiagTab("console");
                  setHealthOpen(true);
                  refreshLogsQuery();
                })
              }
            >
              <Terminal className="mr-2 size-4 text-amber-400" />
              <span>Сървърен Live Дневник & Телеметрия (SSE Конзола)</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      {/* LIVE SYSTEM PREFLIGHT & SERVER CONSOLE MODAL */}
      <Dialog open={healthOpen} onOpenChange={setHealthOpen}>
        <DialogContent className="max-w-2xl max-h-[86vh] overflow-y-auto bg-zinc-950 border-emerald-500/30 text-zinc-100">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2 pr-4">
              <DialogTitle className="flex items-center gap-2 text-lg font-bold text-emerald-300">
                <ShieldCheck className="size-5 text-emerald-400" />
                Системен Preflight & Live Диагностика ({score}%)
              </DialogTitle>
              <div className="flex items-center gap-1.5">
                {health && diagTab === "preflight" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      copyToClipboardFallback(
                        JSON.stringify(health, null, 2),
                        "📋 Пълният JSON Системен Preflight отчет е копиран!",
                      );
                    }}
                    className="h-7 text-xs border-zinc-800"
                  >
                    <Copy className="size-3.5 mr-1" />
                    JSON
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={loadingHealth || loadingLogs}
                  onClick={() => {
                    if (diagTab === "console") refreshLogsQuery();
                    else refreshHealth();
                  }}
                  className="h-7 text-xs border-zinc-800"
                >
                  <RefreshCw
                    className={`size-3.5 mr-1 ${loadingHealth || loadingLogs ? "animate-spin" : ""}`}
                  />
                  Обнови
                </Button>
              </div>
            </div>
            <DialogDescription className="text-xs text-zinc-400">
              Проверка на сървърния рендер двигател, аудио мастеринга, API връзките и сървърния дневник в реално време.
            </DialogDescription>
          </DialogHeader>

          {/* Segmented Modal Switcher: Preflight vs Live Console */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 p-1">
            <div className="flex items-center gap-1 flex-1">
              <button
                type="button"
                onClick={() => setDiagTab("preflight")}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  diagTab === "preflight"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <ShieldCheck className="size-3.5" />
                Системен Preflight
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiagTab("console");
                  refreshLogsQuery();
                }}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  diagTab === "console"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Terminal className="size-3.5" />
                Live Сървърен Дневник
                {Array.isArray(telemetryLogs) && telemetryLogs.length > 0 && (
                  <span className="rounded-full bg-zinc-800 px-1.5 py-0.2 text-[10px] font-mono text-zinc-300">
                    {telemetryLogs.length}
                  </span>
                )}
              </button>
            </div>
            <span
              className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono border ${
                sseConnected
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                  : "border-zinc-700 bg-zinc-900 text-zinc-400"
              }`}
            >
              <Radio className={`size-2.5 ${sseConnected ? "animate-pulse text-emerald-400" : ""}`} />
              {sseConnected ? "SSE LIVE" : "SYNC"}
            </span>
          </div>

          {diagTab === "preflight" ? (
            <div className="space-y-2.5 mt-1">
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
          ) : (
            <div className="space-y-3 mt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 text-[11px]">
                  {(
                    [
                      { id: "all", label: "Всички" },
                      { id: "render", label: "Рендер" },
                      { id: "autopilot", label: "Автопилот" },
                      { id: "publisher", label: "TikTok" },
                      { id: "hygiene", label: "Диск" },
                      { id: "security", label: "Сигурност" },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setLogCategory(cat.id)}
                      className={`rounded-lg border px-2 py-1 font-semibold transition cursor-pointer ${
                        logCategory === cat.id
                          ? "border-amber-400/50 bg-amber-500/20 text-amber-200"
                          : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setErrorsOnly((v) => !v)}
                    className={`rounded-lg border px-2 py-1 font-semibold transition cursor-pointer ${
                      errorsOnly
                        ? "border-red-500/50 bg-red-500/20 text-red-200"
                        : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Само грешки/предупр.
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const list = (telemetryLogs || []).slice(0, 80);
                      const report = list
                        .map(
                          (l) =>
                            `[${new Date(l.timestamp).toLocaleString("bg-BG")}] [${l.level.toUpperCase()}:${l.category}] ${l.messageBg}`,
                        )
                        .join("\n");
                      copyToClipboardFallback(
                        report || "Няма записани събития в сървърния дневник.",
                        "📋 Диагностичният отчет е копиран в клипборда!",
                      );
                    }}
                    className="h-7 text-[11px] border-zinc-800"
                  >
                    <Copy className="size-3 mr-1" />
                    Копирай
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await clearStudioTelemetry();
                      queryClient.setQueryData(STUDIO_QUERY_KEYS.telemetryLogs, []);
                      toast.success("Сървърният дневник е изчистен.");
                    }}
                    className="h-7 text-[11px] border-zinc-800 text-zinc-400 hover:text-red-300"
                  >
                    <Trash2 className="size-3 mr-1" />
                    Изчисти
                  </Button>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-black/80 p-3 font-mono text-[11px] max-h-72 overflow-y-auto space-y-1.5">
                {(() => {
                  const filtered = (telemetryLogs || []).filter((item) => {
                    if (logCategory !== "all" && item.category !== logCategory) return false;
                    if (errorsOnly && item.level === "info") return false;
                    return true;
                  });
                  if (filtered.length === 0) {
                    return (
                      <div className="py-8 text-center text-zinc-500 font-sans text-xs">
                        Няма събития за избрания филтър. Всяка нова сървърна операция се появява тук мигновено чрез Live SSE.
                      </div>
                    );
                  }
                  return filtered.map((entry) => {
                    const timeStr = new Date(entry.timestamp).toLocaleTimeString("bg-BG", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    });
                    const levelColor =
                      entry.level === "error"
                        ? "text-red-400"
                        : entry.level === "warn"
                          ? "text-amber-400"
                          : "text-emerald-400";
                    return (
                      <div
                        key={entry.id}
                        className="flex items-start gap-2 border-b border-zinc-900/90 pb-1.5 last:border-0"
                      >
                        <span className="text-zinc-500 shrink-0">{timeStr}</span>
                        <span className={`uppercase font-bold shrink-0 ${levelColor}`}>
                          [{entry.category}]
                        </span>
                        <span className="text-zinc-200 break-words leading-relaxed">
                          {entry.messageBg}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          <div className="mt-4 rounded-xl border border-amber-500/25 bg-zinc-900/80 p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <div className="font-bold text-amber-300">
                Преносим Студиен Архив &amp; Cloud Sync
              </div>
              <div className="text-[11px] text-zinc-400">
                Запазете или възстановете Автопилот, 60д История, Магазин, AI Памет и Аналитика с 1 клик.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {health?.supabaseSyncEnabled && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={cloudBusy}
                    onClick={() => handleCloudSync("push")}
                    title="Запиши текущото състояние в Supabase Cloud"
                    className="h-8 text-xs border-sky-500/40 text-sky-300 hover:bg-sky-500/15"
                  >
                    {cloudBusy ? (
                      <Loader2 className="size-3.5 mr-1 animate-spin" />
                    ) : (
                      <CloudUpload className="size-3.5 mr-1" />
                    )}
                    Cloud Push
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={cloudBusy}
                    onClick={() => handleCloudSync("pull")}
                    title="Възстанови колекциите от Supabase Cloud"
                    className="h-8 text-xs border-sky-500/40 text-sky-300 hover:bg-sky-500/15"
                  >
                    <CloudDownload className="size-3.5 mr-1" />
                    Cloud Pull
                  </Button>
                </>
              )}
              <Button
                size="sm"
                variant="outline"
                disabled={backupBusy}
                onClick={handleExportBackup}
                className="h-8 text-xs border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15"
              >
                {backupBusy ? (
                  <Loader2 className="size-3.5 mr-1 animate-spin" />
                ) : (
                  <HardDriveDownload className="size-3.5 mr-1" />
                )}
                Експорт JSON
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={backupBusy}
                onClick={() => fileInputRef.current?.click()}
                className="h-8 text-xs border-amber-500/40 text-amber-300 hover:bg-amber-500/15"
              >
                <Upload className="size-3.5 mr-1" />
                Възстанови
              </Button>
              {health?.accessGateEnabled && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    window.location.href = "/api/studio-logout";
                  }}
                  className="h-8 text-xs border-red-500/40 text-red-300 hover:bg-red-500/15"
                >
                  <LogOut className="size-3.5 mr-1" />
                  Изход
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
