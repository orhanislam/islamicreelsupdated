import React, { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Film,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  STUDIO_QUERY_KEYS,
  useServerRenderJobsQuery,
  useSseConnectionState,
} from "@/hooks/use-studio-queries";
import {
  deleteServerRenderJob,
  promoteServerRenderJob,
  retryServerRenderJob,
} from "@/lib/render.functions";
import { publishServerJobToUploadPost } from "@/lib/autopilot.functions";

function resolveRenderStageLabel(pct: number): string {
  if (pct < 12) return "Гласов TTS & Kalima-Sync тайминг...";
  if (pct < 55) return "Генериране на 1080p60 кинематографични кадри...";
  if (pct < 88) return "FFmpeg Broadcast -14 LUFS мастеринг...";
  return "Fortress 7-Gate QA одит & проверка...";
}

function formatSecondsShort(sec?: number): string | null {
  if (sec === undefined || !Number.isFinite(sec) || sec <= 0) return null;
  if (sec < 60) return `~${Math.round(sec)} сек.`;
  const mins = Math.floor(sec / 60);
  const rem = Math.round(sec % 60);
  return rem > 0 ? `~${mins}м ${rem}с` : `~${mins} мин.`;
}

export function GlobalRenderDock() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const queryClient = useQueryClient();
  const { data: jobs } = useServerRenderJobsQuery();
  const sseConnected = useSseConnectionState();
  const [collapsed, setCollapsed] = useState(false);
  const [queueExpanded, setQueueExpanded] = useState(false);
  const [confirmCancelJobId, setConfirmCancelJobId] = useState<string | null>(null);
  const [busyActionJobId, setBusyActionJobId] = useState<string | null>(null);

  const list = jobs ?? [];
  const activeJob = list.find((j) => j.status === "rendering");
  const queuedJobs = list.filter((j) => j.status === "queued");
  const awaitingApprovalJobs = list.filter(
    (j) => j.status === "completed" && j.awaitingApproval && !j.tiktokPublished,
  );
  const recentErrorJob = !activeJob
    ? list.find(
        (j) => j.status === "error" && Date.now() - (j.createdAt || 0) < 2 * 60 * 60 * 1000,
      )
    : undefined;

  useEffect(() => {
    if (confirmCancelJobId && confirmCancelJobId !== activeJob?.id) {
      setConfirmCancelJobId(null);
    }
  }, [activeJob?.id, confirmCancelJobId]);

  // Hide dock when the user is already viewing /downloads
  if (pathname === "/downloads") return null;

  if (
    !activeJob &&
    queuedJobs.length === 0 &&
    awaitingApprovalJobs.length === 0 &&
    !recentErrorJob
  ) {
    return null;
  }

  const pct = activeJob
    ? Math.max(3, Math.min(99, Math.round(activeJob.progressPercent ?? 5)))
    : 0;
  const etaText = activeJob ? formatSecondsShort(activeJob.etaSeconds) : null;
  const elapsedText =
    activeJob && typeof activeJob.elapsedSeconds === "number" && activeJob.elapsedSeconds > 0
      ? `${Math.floor(activeJob.elapsedSeconds / 60)}:${String(
          activeJob.elapsedSeconds % 60,
        ).padStart(2, "0")}`
      : null;

  const refreshCaches = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs }),
      queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth }),
    ]);
  };

  const handleCancelJob = async (jobId: string) => {
    try {
      setBusyActionJobId(jobId);
      setConfirmCancelJobId(null);
      await deleteServerRenderJob({ data: { id: jobId } });
      toast.info("🛑 Рендирането беше спряно успешно.");
      await refreshCaches();
    } catch (err: any) {
      toast.error(err?.message || "Грешка при спиране на задачата");
    } finally {
      setBusyActionJobId(null);
    }
  };

  const handlePromoteJob = async (jobId: string, title?: string) => {
    try {
      setBusyActionJobId(jobId);
      const res = await promoteServerRenderJob({ data: { id: jobId } });
      if (res.promoted) {
        toast.success(`⚡ „${title || jobId}“ вече е с Приоритет #1 в опашката!`);
      }
      await refreshCaches();
    } catch (err: any) {
      toast.error(err?.message || "Грешка при приоритизиране");
    } finally {
      setBusyActionJobId(null);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    try {
      setBusyActionJobId(jobId);
      await retryServerRenderJob({ data: { id: jobId } });
      toast.success("🔄 Задачата е добавена отново в опашката за рендиране!");
      await refreshCaches();
    } catch (err: any) {
      toast.error(err?.message || "Грешка при повторен опит");
    } finally {
      setBusyActionJobId(null);
    }
  };

  const handleQuickApproveAndPublish = async (jobId: string, title?: string) => {
    try {
      setBusyActionJobId(jobId);
      toast.message(`🚀 Одобряване и качване на „${title || "видеото"}“ в TikTok (1080p)...`);
      const res = await publishServerJobToUploadPost({ data: { jobId, force: false } });
      if (res.published) {
        toast.success("✅ Видеото беше одобрено и качено успешно в TikTok!");
      } else {
        toast.error(`❌ Грешка при качване: ${res.error || "проверете настройките"}`);
      }
      await refreshCaches();
    } catch (err: any) {
      toast.error(err?.message || "Грешка при публикуване");
    } finally {
      setBusyActionJobId(null);
    }
  };

  if (collapsed) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          aria-label="Разгъни панела за активен сървърен рендер"
          className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-card/95 backdrop-blur-xl px-4 py-2 text-xs font-bold text-foreground shadow-2xl hover:border-amber-400 transition cursor-pointer"
        >
          {activeJob ? (
            <>
              <Loader2 className="size-3.5 text-emerald-400 animate-spin" />
              <span>
                Рендиране: {pct}%{etaText ? ` (${etaText})` : ""}
              </span>
            </>
          ) : queuedJobs.length > 0 ? (
            <>
              <Film className="size-3.5 text-amber-400" />
              <span>В опашката: {queuedJobs.length}</span>
            </>
          ) : awaitingApprovalJobs.length > 0 ? (
            <>
              <ShieldCheck className="size-3.5 text-amber-400" />
              <span>Чакат одобрение: {awaitingApprovalJobs.length}</span>
            </>
          ) : (
            <>
              <AlertTriangle className="size-3.5 text-red-400" />
              <span>Грешка при рендер</span>
            </>
          )}
          <ChevronUp className="size-3.5 text-muted-foreground" />
        </button>
      </div>
    );
  }

  const firstApprovalJob = awaitingApprovalJobs[0];

  return (
    <aside
      aria-label="Активен сървърен рендер"
      className="fixed bottom-4 right-4 z-50 w-[min(92vw,380px)] rounded-2xl border border-amber-500/35 bg-card/95 backdrop-blur-xl p-3.5 shadow-2xl"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
          {activeJob ? (
            <Loader2 className="size-3.5 text-emerald-400 animate-spin shrink-0" />
          ) : recentErrorJob && awaitingApprovalJobs.length === 0 && queuedJobs.length === 0 ? (
            <AlertTriangle className="size-3.5 text-red-400 shrink-0" />
          ) : (
            <Sparkles className="size-3.5 text-amber-400 shrink-0" />
          )}
          <span>
            {activeJob
              ? "Активен Студиен Рендер"
              : queuedJobs.length > 0
                ? "Опашка за Рендиране"
                : awaitingApprovalJobs.length > 0
                  ? "Готово за 1-Клик Одобрение"
                  : "Последен Рендер с Грешка"}
          </span>
          <span
            className={`size-1.5 rounded-full ${
              sseConnected ? "bg-emerald-400 animate-pulse" : "bg-amber-400/75"
            }`}
            title={
              sseConnected
                ? "Live SSE връзка активна (0ms закъснение)"
                : "Автоматично опресняване на всеки 8 сек. (повторно свързване...)"
            }
          />
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          title="Минимизирай панела"
          aria-label="Минимизирай панела за сървърен рендер"
          className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition cursor-pointer"
        >
          <ChevronDown className="size-3.5" />
        </button>
      </div>

      {activeJob && (
        <div className="mt-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-foreground line-clamp-1">
              {activeJob.title || "Ислямско 1080p60 видео"}
            </span>
            <span className="font-mono font-bold text-emerald-400 shrink-0">{pct}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Прогрес на сървърния рендер"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="h-2 w-full overflow-hidden rounded-full bg-secondary"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span className="line-clamp-1">
              {activeJob.stageLabelBg || resolveRenderStageLabel(pct)}
            </span>
            {(elapsedText || etaText) && (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300/90 shrink-0">
                <Clock className="size-3" />
                {elapsedText ? `${elapsedText}` : ""}
                {elapsedText && etaText ? " • " : ""}
                {etaText ? `${etaText}` : ""}
              </span>
            )}
          </div>
        </div>
      )}

      {!activeJob && firstApprovalJob && (
        <div className="mt-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5 space-y-2">
          <p className="text-xs font-semibold text-foreground line-clamp-1">
            {firstApprovalJob.title}
          </p>
          <button
            type="button"
            disabled={busyActionJobId === firstApprovalJob.id}
            onClick={() => handleQuickApproveAndPublish(firstApprovalJob.id, firstApprovalJob.title)}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition cursor-pointer disabled:opacity-50"
          >
            {busyActionJobId === firstApprovalJob.id ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <UploadCloud className="size-3.5" />
            )}
            <span>Одобри & Качи в TikTok (1080p)</span>
          </button>
        </div>
      )}

      {!activeJob && !firstApprovalJob && recentErrorJob && (
        <div className="mt-2.5 rounded-xl border border-red-500/30 bg-red-950/25 p-2.5 space-y-2">
          <p className="text-xs font-semibold text-red-200 line-clamp-1">{recentErrorJob.title}</p>
          <p className="text-[11px] text-red-300/85 line-clamp-2">
            {recentErrorJob.error || "Временна грешка при рендиране."}
          </p>
          <button
            type="button"
            disabled={busyActionJobId === recentErrorJob.id}
            onClick={() => handleRetryJob(recentErrorJob.id)}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition cursor-pointer disabled:opacity-50"
          >
            {busyActionJobId === recentErrorJob.id ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw className="size-3.5" />
            )}
            <span>Опитай Рендирането Отново</span>
          </button>
        </div>
      )}

      {queueExpanded && queuedJobs.length > 0 && (
        <div className="mt-2.5 rounded-xl border border-border/70 bg-secondary/40 p-2 space-y-1.5 max-h-40 overflow-y-auto">
          <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1">
            Опашка за рендиране ({queuedJobs.length})
          </div>
          {queuedJobs.slice(0, 6).map((qj, idx) => (
            <div
              key={qj.id}
              className="flex items-center justify-between gap-1.5 rounded-lg bg-background/70 px-2 py-1 text-[11px]"
            >
              <span className="line-clamp-1 text-foreground/90">
                <span className="font-mono text-amber-300 mr-1">#{qj.queuePosition ?? idx + 1}</span>
                {qj.title || qj.id}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                {(qj.queuePosition ?? idx + 1) > 1 && (
                  <button
                    type="button"
                    disabled={busyActionJobId === qj.id}
                    onClick={() => handlePromoteJob(qj.id, qj.title)}
                    title="Премести най-отпред в опашката (Приоритет #1)"
                    className="inline-flex items-center gap-0.5 rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200 hover:bg-amber-500/25 cursor-pointer disabled:opacity-50"
                  >
                    <ArrowUpCircle className="size-3" />
                    <span>#1</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyActionJobId === qj.id}
                  onClick={() => handleCancelJob(qj.id)}
                  title="Премахни от опашката"
                  className="rounded border border-red-500/30 bg-red-500/10 p-0.5 text-red-300 hover:bg-red-500/20 cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="size-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
          {queuedJobs.length > 0 && (
            <button
              type="button"
              onClick={() => setQueueExpanded((v) => !v)}
              title="Покажи/скрий чакащите задачи и приоритетите"
              className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/60 hover:bg-secondary px-2 py-0.5 font-medium text-foreground transition cursor-pointer"
            >
              <span>+{queuedJobs.length} чакащи</span>
              {queueExpanded ? <ChevronDown className="size-3" /> : <ChevronUp className="size-3" />}
            </button>
          )}
          {awaitingApprovalJobs.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-300">
              <CheckCircle2 className="size-3" />
              {awaitingApprovalJobs.length} за одобрение
            </span>
          )}
          {activeJob &&
            (confirmCancelJobId === activeJob.id ? (
              <span className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={busyActionJobId === activeJob.id}
                  onClick={() => handleCancelJob(activeJob.id)}
                  className="rounded-md border border-red-500/60 bg-red-600/80 px-2 py-0.5 font-bold text-white hover:bg-red-500 transition cursor-pointer disabled:opacity-50"
                >
                  Потвърди
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCancelJobId(null)}
                  className="rounded-md border border-border bg-secondary px-1.5 py-0.5 text-muted-foreground hover:text-foreground transition cursor-pointer"
                >
                  Отказ
                </button>
              </span>
            ) : (
              <button
                type="button"
                disabled={busyActionJobId === activeJob.id}
                onClick={() => setConfirmCancelJobId(activeJob.id)}
                title="Спри активния рендер"
                className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2 py-0.5 font-semibold text-red-300 hover:bg-red-500/20 transition cursor-pointer disabled:opacity-50"
              >
                <XCircle className="size-3" />
                <span>Спри</span>
              </button>
            ))}
        </div>

        <Link
          to="/downloads"
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow hover:bg-primary/90 transition shrink-0"
        >
          <Download className="size-3.5" />
          <span>Отвори</span>
        </Link>
      </div>
    </aside>
  );
}
