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

      if (url.pathname === "/sitemap.xml" || url.pathname === "/api/video-sitemap.xml") {
        const { listPublicSeoVideosDirect, buildGoogleVideoSitemapXml } = await import(
          "./lib/public-videos-seo.functions"
        );
        const videos = await listPublicSeoVideosDirect();
        const xml = buildGoogleVideoSitemapXml(videos, url.origin);
        return new Response(xml, {
          status: 200,
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=300",
          },
        });
      }

      if (url.pathname.startsWith("/api/thumbnail/")) {
        const parts = url.pathname.split("/").filter(Boolean);
        const id = (parts[parts.length - 1] || "").replace(/\.jpg$/i, "");
        if (id && /^[a-z0-9_-]+$/i.test(id)) {
          const fs = (await import("fs")).promises;
          const os = await import("os");
          const path = await import("path");
          const thumbPath = path.join(os.homedir(), ".islamicreels_jobs", `${id}_thumbnail.jpg`);
          const buf = await fs.readFile(thumbPath).catch(() => null);
          if (buf && buf.length > 100) {
            return new Response(new Uint8Array(buf), {
              status: 200,
              headers: {
                "content-type": "image/jpeg",
                "cache-control": "public, max-age=86400",
              },
            });
          }
          const svgPlaceholder = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280"><rect width="720" height="1280" fill="#050914"/><rect x="36" y="36" width="648" height="1208" rx="32" fill="none" stroke="#F5C76B" stroke-opacity="0.45" stroke-width="3"/><text x="360" y="615" text-anchor="middle" fill="#F5C76B" font-family="sans-serif" font-size="38" font-weight="bold">NUR STUDIO</text><text x="360" y="670" text-anchor="middle" fill="#E2E8F0" font-family="sans-serif" font-size="24">Коран &amp; Сахих Сунна</text></svg>`;
          return new Response(svgPlaceholder, {
            status: 200,
            headers: { "content-type": "image/svg+xml; charset=utf-8" },
          });
        }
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
