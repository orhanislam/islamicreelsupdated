/**
 * NUR STUDIO — REAL-TIME SERVER-SENT EVENTS (SSE) BUS
 *
 * Singleton in-memory event hub (`globalThis.__NUR_STUDIO_EVENT_BUS_V1__`) that
 * broadcasts zero-latency updates for video render progress, job queue state,
 * background AI tasks, and Autopilot status without disk polling storms.
 */

export type StudioRealtimeEvent =
  | {
      type: "job:progress";
      jobId: string;
      progressPercent: number;
      status: "queued" | "rendering" | "completed" | "error";
      title?: string;
      startedAt?: number;
      elapsedSeconds?: number;
      etaSeconds?: number;
      stageLabelBg?: string;
      timestamp: number;
    }
  | {
      type: "jobs:changed";
      reason?: string;
      jobId?: string;
      timestamp: number;
    }
  | {
      type: "task:updated";
      taskId: string;
      status: "queued" | "processing" | "completed" | "failed";
      progress: number;
      title?: string;
      message?: string;
      timestamp: number;
    }
  | {
      type: "autopilot:updated";
      status?: string;
      timestamp: number;
    }
  | {
      type: "program:updated";
      completedCount: number;
      timestamp: number;
    }
  | {
      type: "history:updated";
      reason?: string;
      timestamp: number;
    }
  | {
      type: "analytics:updated";
      totalTrackedVideos?: number;
      timestamp: number;
    }
  | {
      type: "memory:updated";
      timestamp: number;
    }
  | {
      type: "chat:updated";
      reason?: string;
      messageCount?: number;
      timestamp: number;
    }
  | {
      type: "shop:updated";
      enabled?: boolean;
      timestamp: number;
    }
  | {
      type: "meshy:updated";
      reason?: string;
      assetId?: string;
      timestamp: number;
    }
  | {
      type: "higgsfield:updated";
      reason?: string;
      itemId?: string;
      timestamp: number;
    }
  | {
      type: "storyboard:updated";
      storyboardId: string;
      completedCount: number;
      totalCount: number;
      runningCount: number;
      reason?: string;
      timestamp: number;
    }
  | {
      type: "telemetry:entry";
      entry: {
        id: string;
        timestamp: number;
        level: "info" | "warn" | "error";
        category: "render" | "autopilot" | "qa_healer" | "hygiene" | "publisher" | "security" | "system";
        messageBg: string;
        jobId?: string;
        meta?: Record<string, string | number | boolean | null>;
      };
      timestamp: number;
    }
  | {
      type: "connected" | "ping";
      timestamp: number;
    };

type StudioEventListener = (event: StudioRealtimeEvent) => void;

interface StudioEventBusState {
  listeners: Set<StudioEventListener>;
  lastJobProgressEmitAt: Map<string, number>;
}

const GLOBAL_BUS_KEY = "__NUR_STUDIO_EVENT_BUS_V1__";

function getBusState(): StudioEventBusState {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_BUS_KEY]) {
    g[GLOBAL_BUS_KEY] = {
      listeners: new Set<StudioEventListener>(),
      lastJobProgressEmitAt: new Map<string, number>(),
    } satisfies StudioEventBusState;
  }
  return g[GLOBAL_BUS_KEY] as StudioEventBusState;
}

export function subscribeStudioEvents(listener: StudioEventListener): () => void {
  const bus = getBusState();
  bus.listeners.add(listener);
  return () => {
    bus.listeners.delete(listener);
  };
}

export function getActiveSseSubscribersCount(): number {
  return getBusState().listeners.size;
}

export function emitStudioEvent(event: StudioRealtimeEvent): void {
  const bus = getBusState();
  if (bus.listeners.size === 0) return;

  // Throttle high-frequency frame progress updates per job (max ~4 updates/sec)
  // while always letting 0% and 100% pass immediately.
  if (event.type === "job:progress") {
    const now = Date.now();
    const prev = bus.lastJobProgressEmitAt.get(event.jobId) || 0;
    const isTerminalOrStart =
      event.progressPercent <= 1 ||
      event.progressPercent >= 100 ||
      event.status === "completed" ||
      event.status === "error";

    if (!isTerminalOrStart && now - prev < 250) {
      return;
    }
    bus.lastJobProgressEmitAt.set(event.jobId, now);
    if (bus.lastJobProgressEmitAt.size > 200) {
      const oldestKey = bus.lastJobProgressEmitAt.keys().next().value;
      if (oldestKey) bus.lastJobProgressEmitAt.delete(oldestKey);
    }
  }

  for (const listener of bus.listeners) {
    try {
      listener(event);
    } catch {
      // Isolate individual SSE stream write errors
    }
  }
}

/**
 * Builds an Nginx/Cloudflare-compatible Server-Sent Events `Response` (`text/event-stream`).
 */
export function createStudioSseResponse(request: Request): Response {
  const encoder = new TextEncoder();
  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;

      if (request.signal?.aborted) {
        closed = true;
        try {
          controller.close();
        } catch {
          // already closed
        }
        return;
      }

      const send = (ev: StudioRealtimeEvent) => {
        if (closed) return;
        try {
          const payload = `data: ${JSON.stringify(ev)}\n\n`;
          controller.enqueue(encoder.encode(payload));
        } catch {
          cleanup?.();
        }
      };

      const unsubscribe = subscribeStudioEvents(send);

      // 20-second heartbeat prevents idle proxy / browser timeouts
      const heartbeat = setInterval(() => {
        send({ type: "ping", timestamp: Date.now() });
      }, 20_000);
      (heartbeat as any)?.unref?.();

      const onAbort = () => {
        cleanup?.();
      };

      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        unsubscribe();
        try {
          request.signal?.removeEventListener("abort", onAbort);
        } catch {
          // ignore
        }
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      request.signal?.addEventListener("abort", onAbort, { once: true });

      // Initial handshake frame
      send({ type: "connected", timestamp: Date.now() });
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform, must-revalidate",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
