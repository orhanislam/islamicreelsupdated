import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listServerRenderJobs, type ServerJobRecord } from "@/lib/render.functions";
import { getStudioVpsHealth } from "@/lib/studio-health.functions";
import { getStudioSystemHealth } from "@/lib/system-health.functions";
import { getAutopilotConfig } from "@/lib/autopilot.functions";
import { listGenerationHistory, getOneMonthCooldownSummary } from "@/lib/generation-history.functions";
import { getWeeklyProgramProgress } from "@/lib/studio-db";
import { listStudioTelemetry, type StudioTelemetryEntry } from "@/lib/studio-telemetry";
import { listAnalyticsLedger } from "@/lib/analytics-ledger.functions";
import { getAiMemory } from "@/lib/memory.functions";
import { getShopAutoReplyConfigFn } from "@/lib/tiktok-shop-auto-reply.functions";
import { getAssistantHistory } from "@/lib/assistant.functions";
import { listBackgroundTasksFn } from "@/lib/tasks-engine";
import { getMeshyStudioStateFn } from "@/lib/meshy-3d.functions";
import { getPolyHavenStudioStateFn } from "@/lib/polyhaven-cc0.functions";
import {
  getOpenHiggsfieldConfigStatus,
  listOpenHiggsfieldGallery,
} from "@/lib/open-higgsfield.functions";
import { toast } from "sonner";
import type { StudioRealtimeEvent } from "@/lib/studio-events";

export const STUDIO_QUERY_KEYS = {
  serverJobs: ["studio", "server-jobs"] as const,
  vpsHealth: ["studio", "vps-health"] as const,
  systemHealth: ["studio", "system-health"] as const,
  autopilotConfig: ["studio", "autopilot-config"] as const,
  generationHistory: ["studio", "generation-history"] as const,
  cooldownSummary: ["studio", "cooldown-summary"] as const,
  backgroundTasks: ["studio", "background-tasks"] as const,
  assistantChatHistory: ["studio", "assistant-chat"] as const,
  programProgress: ["studio", "program-progress"] as const,
  telemetryLogs: ["studio", "telemetry-logs"] as const,
  analyticsLedger: ["studio", "analytics-ledger"] as const,
  aiMemory: ["studio", "ai-memory"] as const,
  shopAutoReplyConfig: ["studio", "shop-auto-reply-config"] as const,
  meshyStudio: ["studio", "meshy-studio"] as const,
  polyHavenStudio: ["studio", "polyhaven-studio"] as const,
  higgsfieldConfig: ["studio", "higgsfield-config"] as const,
  higgsfieldGallery: ["studio", "higgsfield-gallery"] as const,
};

const MAX_NOTIFIED_JOB_IDS = 200;
const notifiedCompletedJobIds = new Set<string>();
const notifiedErrorJobIds = new Set<string>();

function rememberNotifiedJobId(set: Set<string>, id: string): boolean {
  if (set.has(id)) return false;
  set.add(id);
  if (set.size > MAX_NOTIFIED_JOB_IDS) {
    const oldest = set.values().next().value;
    if (oldest) set.delete(oldest);
  }
  return true;
}

let globalSseConnected = false;
const sseListeners = new Set<(connected: boolean) => void>();
const realtimeEventListeners = new Set<(ev: StudioRealtimeEvent) => void>();

function setGlobalSseConnected(next: boolean) {
  if (globalSseConnected === next) return;
  globalSseConnected = next;
  for (const fn of sseListeners) {
    try {
      fn(next);
    } catch {}
  }
}

function broadcastRealtimeEventToHooks(ev: StudioRealtimeEvent) {
  for (const fn of realtimeEventListeners) {
    try {
      fn(ev);
    } catch {}
  }
}

export function useSseConnectionState(): boolean {
  const [connected, setConnected] = useState<boolean>(globalSseConnected);
  useEffect(() => {
    setConnected(globalSseConnected);
    sseListeners.add(setConnected);
    return () => {
      sseListeners.delete(setConnected);
    };
  }, []);
  return connected;
}

export function useStudioRealtimeEvent(onEvent: (ev: StudioRealtimeEvent) => void) {
  useEffect(() => {
    const listener = (ev: StudioRealtimeEvent) => onEvent(ev);
    realtimeEventListeners.add(listener);
    return () => {
      realtimeEventListeners.delete(listener);
    };
  }, [onEvent]);
}

/**
 * Mounts a single shared EventSource connection (`/api/studio-events`) inside AppShell
 * and updates TanStack Query caches with 0ms latency whenever render progress,
 * job queue state, or Autopilot status changes on the server.
 */
export function useStudioEventStreamBridge() {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") return;

    let es: EventSource | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;
    let retryAttempt = 0;
    let hadDisconnect = false;

    const connect = () => {
      if (cancelled) return;
      try {
        es = new EventSource("/api/studio-events");

        es.onopen = () => {
          const isReconnect = hadDisconnect;
          hadDisconnect = false;
          retryAttempt = 0;
          setGlobalSseConnected(true);
          if (isReconnect) {
            // Reconcile any render/queue/health events missed during temporary network interruption
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth });
          }
        };

        es.onmessage = (msg) => {
          try {
            const ev = JSON.parse(msg.data) as StudioRealtimeEvent;
            if (!ev || typeof ev !== "object") return;

            if (ev.type === "job:progress") {
              if (
                ev.status === "completed" &&
                ev.jobId &&
                rememberNotifiedJobId(notifiedCompletedJobIds, ev.jobId)
              ) {
                if (typeof window !== "undefined" && window.location.pathname !== "/downloads") {
                  toast.success(
                    `🎬 Рендерът завърши на 100%: „${ev.title || "Ислямско 1080p видео"}“ е готово в Изтегляния!`,
                  );
                }
              } else if (
                ev.status === "error" &&
                ev.jobId &&
                rememberNotifiedJobId(notifiedErrorJobIds, ev.jobId)
              ) {
                if (typeof window !== "undefined" && window.location.pathname !== "/downloads") {
                  toast.error(
                    `⚠️ Рендерът „${ev.title || "Ислямско видео"}“ прекъсна: ${ev.stageLabelBg || "вижте Изтегляния за повторен опит."}`,
                  );
                }
              }
              queryClient.setQueryData<ServerJobRecord[]>(
                STUDIO_QUERY_KEYS.serverJobs,
                (prev) => {
                  if (!Array.isArray(prev)) return prev;
                  const idx = prev.findIndex((j) => j.id === ev.jobId);
                  if (idx === -1) {
                    // New job appeared — trigger background refetch
                    queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
                    return prev;
                  }
                  const next = [...prev];
                  next[idx] = {
                    ...next[idx],
                    status: ev.status,
                    progressPercent: ev.progressPercent,
                    ...(ev.startedAt !== undefined ? { startedAt: ev.startedAt } : {}),
                    ...(ev.elapsedSeconds !== undefined ? { elapsedSeconds: ev.elapsedSeconds } : {}),
                    ...(ev.etaSeconds !== undefined ? { etaSeconds: ev.etaSeconds } : {}),
                    ...(ev.stageLabelBg !== undefined ? { stageLabelBg: ev.stageLabelBg } : {}),
                  };
                  return next;
                },
              );
              if (ev.status === "completed" || ev.status === "error") {
                queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
                queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth });
              }
            } else if (ev.type === "jobs:changed") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth });
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.generationHistory });
            } else if (ev.type === "autopilot:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.autopilotConfig });
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth });
            } else if (ev.type === "task:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.backgroundTasks });
            } else if (ev.type === "program:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.programProgress });
            } else if (ev.type === "history:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.generationHistory });
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.cooldownSummary });
            } else if (ev.type === "chat:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.assistantChatHistory });
            } else if (ev.type === "analytics:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.analyticsLedger });
            } else if (ev.type === "memory:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.aiMemory });
            } else if (ev.type === "shop:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.shopAutoReplyConfig });
            } else if (ev.type === "meshy:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.meshyStudio });
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.polyHavenStudio });
            } else if (ev.type === "higgsfield:updated") {
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.higgsfieldGallery });
              queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.higgsfieldConfig });
            } else if (ev.type === "storyboard:updated") {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("nur:storyboard-updated", { detail: ev }));
              }
            } else if (ev.type === "telemetry:entry") {
              queryClient.setQueryData<StudioTelemetryEntry[]>(
                STUDIO_QUERY_KEYS.telemetryLogs,
                (prev) => {
                  const existing = Array.isArray(prev) ? prev : [];
                  if (existing.some((x) => x.id === ev.entry.id)) return existing;
                  return [ev.entry, ...existing].slice(0, 200);
                },
              );
            }

            broadcastRealtimeEventToHooks(ev);
          } catch {
            // Ignore malformed frame
          }
        };

        es.onerror = () => {
          hadDisconnect = true;
          setGlobalSseConnected(false);
          try {
            es?.close();
          } catch {}
          es = null;
          if (!cancelled) {
            const delayMs = Math.min(15_000, 1500 * Math.pow(1.6, retryAttempt++));
            reconnectTimer = setTimeout(connect, delayMs);
          }
        };
      } catch {
        setGlobalSseConnected(false);
      }
    };

    connect();

    return () => {
      cancelled = true;
      setGlobalSseConnected(false);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      try {
        es?.close();
      } catch {}
    };
  }, [queryClient]);
}

export function useServerRenderJobsQuery() {
  const sseConnected = useSseConnectionState();
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.serverJobs,
    queryFn: () => listServerRenderJobs(),
    staleTime: 8_000,
    refetchInterval: sseConnected ? 30_000 : 8_000,
  });
}

export function useStudioVpsHealthQuery() {
  const sseConnected = useSseConnectionState();
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.vpsHealth,
    queryFn: () => getStudioVpsHealth(),
    staleTime: 15_000,
    refetchInterval: sseConnected ? 45_000 : 20_000,
  });
}

export function useStudioSystemHealthQuery() {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.systemHealth,
    queryFn: () => getStudioSystemHealth(),
    staleTime: 30_000,
  });
}

export function useAutopilotConfigQuery() {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.autopilotConfig,
    queryFn: () => getAutopilotConfig(),
    staleTime: 15_000,
  });
}

export function useGenerationHistoryQuery() {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.generationHistory,
    queryFn: () => listGenerationHistory(),
    staleTime: 12_000,
  });
}

export function useWeeklyProgramProgressQuery() {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.programProgress,
    queryFn: () => getWeeklyProgramProgress(),
    staleTime: 20_000,
  });
}

export function useStudioTelemetryLogsQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.telemetryLogs,
    queryFn: () => listStudioTelemetry({ data: { limit: 150 } }),
    enabled,
    staleTime: 10_000,
  });
}

export function useAnalyticsLedgerQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.analyticsLedger,
    queryFn: () => listAnalyticsLedger(),
    enabled,
    staleTime: 20_000,
  });
}

export function useAiMemoryQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.aiMemory,
    queryFn: () => getAiMemory(),
    enabled,
    staleTime: 30_000,
  });
}

export function useShopAutoReplyConfigQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.shopAutoReplyConfig,
    queryFn: () => getShopAutoReplyConfigFn(),
    enabled,
    staleTime: 20_000,
  });
}

export function useAssistantChatHistoryQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.assistantChatHistory,
    queryFn: () => getAssistantHistory(),
    enabled,
    staleTime: 15_000,
  });
}

export function useBackgroundTasksQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.backgroundTasks,
    queryFn: () => listBackgroundTasksFn(),
    enabled,
    staleTime: 10_000,
  });
}

export function useCooldownSummaryQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.cooldownSummary,
    queryFn: () => getOneMonthCooldownSummary(),
    enabled,
    staleTime: 25_000,
  });
}

export function useMeshyStudioQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.meshyStudio,
    queryFn: () => getMeshyStudioStateFn(),
    enabled,
    staleTime: 20_000,
  });
}

export function usePolyHavenStudioQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.polyHavenStudio,
    queryFn: () => getPolyHavenStudioStateFn(),
    enabled,
    staleTime: 30_000,
  });
}

export function useOpenHiggsfieldConfigQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.higgsfieldConfig,
    queryFn: () => getOpenHiggsfieldConfigStatus(),
    enabled,
    staleTime: 30_000,
  });
}

export function useOpenHiggsfieldGalleryQuery(enabled = true) {
  return useQuery({
    queryKey: STUDIO_QUERY_KEYS.higgsfieldGallery,
    queryFn: () => listOpenHiggsfieldGallery(),
    enabled,
    staleTime: 15_000,
  });
}
