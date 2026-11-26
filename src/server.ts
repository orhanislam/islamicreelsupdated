import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const globalForCron = globalThis as unknown as { __cronStarted: boolean };
      if (!globalForCron.__cronStarted && typeof process !== "undefined" && process.env.NODE_ENV !== "test") {
        globalForCron.__cronStarted = true;
        setTimeout(() => {
          import("./lib/autopilot.functions")
            .then((m) => m.initAutopilotScheduler())
            .catch((e) => console.error("Failed to init autopilot scheduler:", e));
        }, 100);
      }

      const url = new URL(request.url);
      if (url.pathname === "/api/autopilot-bootstrap") {
        const {
          initAutopilotScheduler,
          processScheduledJobUploadsDirect,
          checkAndTriggerScheduledAutopilotDirect,
        } = await import("./lib/autopilot.functions");
        initAutopilotScheduler();
        // Fire-and-forget due "Планирай" uploads (guarded by internal mutex) so HTTP heartbeat returns fast
        processScheduledJobUploadsDirect().catch((e) =>
          console.error("[autopilot-bootstrap] Scheduled job upload error:", e),
        );
        const schedRes = await checkAndTriggerScheduledAutopilotDirect().catch(() => null);
        return new Response(JSON.stringify({ ok: true, scheduled: schedRes }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }

      if (url.pathname.startsWith("/api/download/")) {
        const parts = url.pathname.split("/").filter(Boolean);
        const id = parts[parts.length - 1];
        if (id && /^[a-z0-9_-]+$/i.test(id)) {
          const { handleVideoDownload } = await import("./lib/video-downloader");
          return await handleVideoDownload(request, id, url.searchParams.get("filename") || "islamic-reel.mp4");
        }
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
