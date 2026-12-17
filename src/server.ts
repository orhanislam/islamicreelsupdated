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
    const reqStartMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    const requestId = `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    try {
      const globalForCron = globalThis as unknown as { __cronStarted: boolean };
      if (!globalForCron.__cronStarted && typeof process !== "undefined" && process.env.NODE_ENV !== "test") {
        globalForCron.__cronStarted = true;
        setTimeout(async () => {
          await import("./lib/studio-db")
            .then((m) => m.ensureEphemeralContainerBootHydrationDirect())
            .catch((e) => console.error("Boot hydration warning:", e));
          import("./lib/autopilot.functions")
            .then((m) => m.initAutopilotScheduler())
            .catch((e) => console.error("Failed to init autopilot scheduler:", e));
          import("./lib/render.functions")
            .then((m) => m.ensureRenderQueueRecoveredDirect({ resumeQueue: true }))
            .catch((e) => console.error("Failed to recover render queue on boot:", e));
          import("./lib/assistant.functions")
            .then((m) => m.recoverAndDrainBackgroundTasksDirect({ resumeWorker: true }))
            .catch((e) => console.error("Failed to recover background tasks on boot:", e));
        }, 100);
      }

      const url = new URL(request.url);
      const {
        STUDIO_SESSION_COOKIE,
        applySecurityHeaders,
        checkPublicApiRateLimit,
        checkStudioAuthRateLimit,
        createStudioSessionToken,
        detectMediaMagicBytes,
        getClientIpFromRequest,
        isSafeLogoutRequest,
        isStudioAccessGateEnabled,
        recordStudioAuthFailure,
        renderStudioLoginHtml,
        resetStudioAuthRateLimit,
        verifySameOriginMutation,
        verifyStudioRequestAccess,
      } = await import("./lib/api-security");

      const isHttps =
        url.protocol === "https:" ||
        (request.headers.get("x-forwarded-proto") || "").toLowerCase().includes("https");
      const elapsedMs = () =>
        (typeof performance !== "undefined" ? performance.now() : Date.now()) - reqStartMs;
      const withSec = (res: Response) =>
        applySecurityHeaders(res, { isHttps, requestId, durationMs: elapsedMs() });

      // Enforce Same-Origin CSRF guard on all cookie-based state-changing requests
      const csrfCheck = verifySameOriginMutation(request);
      if (!csrfCheck.ok) {
        import("./lib/studio-telemetry")
          .then((t) =>
            t.recordStudioTelemetry({
              level: "warn",
              category: "security",
              messageBg: `Блокирана крос-сайт (CSRF) заявка към ${url.pathname}`,
            }),
          )
          .catch(() => {});
        return withSec(
          new Response(JSON.stringify({ error: csrfCheck.reason || "Forbidden (CSRF)" }), {
            status: 403,
            headers: { "content-type": "application/json; charset=utf-8" },
          }),
        );
      }

      // Fast (<10ms) Production Health Endpoint for Nginx / Cloudflare / PM2 / Docker
      if (url.pathname === "/api/health" && (request.method === "GET" || request.method === "HEAD")) {
        const [
          { getActiveSseSubscribersCount },
          { getRenderQueueTelemetrySnapshot },
          { getBackgroundTasksTelemetrySnapshot },
          { getSupabaseMirrorTelemetry },
          { getStudioDataDir },
          { inspectTikTokCookiesHealth },
          fsPromises,
        ] = await Promise.all([
          import("./lib/studio-events"),
          import("./lib/render.functions"),
          import("./lib/tasks-engine"),
          import("./lib/studio-db"),
          import("./lib/studio-storage"),
          import("./lib/fortress-guards"),
          import("node:fs/promises"),
        ]);
        const uptimeSec =
          typeof process !== "undefined" && typeof process.uptime === "function"
            ? Math.round(process.uptime())
            : 0;
        const processRssMb =
          typeof process !== "undefined" && typeof process.memoryUsage === "function"
            ? Math.round((process.memoryUsage().rss || 0) / (1024 * 1024))
            : 0;
        const dataDir = await getStudioDataDir();
        let freeDiskMb: number | null = null;
        try {
          if (typeof (fsPromises as any).statfs === "function") {
            const sfs = await (fsPromises as any).statfs(dataDir);
            freeDiskMb = Math.round((Number(sfs.bavail) * Number(sfs.bsize)) / (1024 * 1024));
          }
        } catch {
          freeDiskMb = null;
        }
        const [cookieHealth, bgTasks, kidsCinema] = await Promise.all([
          inspectTikTokCookiesHealth().catch(() => null),
          getBackgroundTasksTelemetrySnapshot().catch(() => ({
            queuedCount: 0,
            processingCount: 0,
          })),
          Promise.all([
            import("./lib/visual-uniqueness-ledger").then(async (m) => {
              const modAny = m as Record<string, unknown>;
              if (typeof modAny.getLedgerUniquenessStats === "function") {
                const stats = await (
                  modAny.getLedgerUniquenessStats as () => Promise<{
                    trackedVideos: number;
                    dailyUsed: number;
                    dailyCap: number;
                  }>
                )();
                return {
                  dailyImagesUsed: stats.dailyUsed,
                  dailyImagesCap: stats.dailyCap,
                  trackedVideos: stats.trackedVideos,
                };
              }
              const [ledger, usage] = await Promise.all([m.readLedger(), m.getDailyImageUsage()]);
              return {
                dailyImagesUsed: usage.used,
                dailyImagesCap: usage.cap,
                trackedVideos: ledger.videos.length,
              };
            }),
            import("./lib/generated-asset-cache").then((m) => m.getPlateCacheStats()),
          ])
            .then(([ledgerInfo, cacheInfo]) => ({
              dailyImagesUsed: ledgerInfo.dailyImagesUsed,
              dailyImagesCap: ledgerInfo.dailyImagesCap,
              trackedVideos: ledgerInfo.trackedVideos,
              plateCacheMb: cacheInfo.totalMb,
            }))
            .catch(() => null),
        ]);
        const renderQueue = getRenderQueueTelemetrySnapshot();
        const supaMirror = getSupabaseMirrorTelemetry();
        const payload = JSON.stringify({
          ok: true,
          service: "nur-studio-os",
          version: "4.0.0",
          status: "healthy",
          uptimeSec,
          processRssMb,
          freeDiskMb,
          sseSubscribers: getActiveSseSubscribersCount(),
          accessGateEnabled: isStudioAccessGateEnabled(),
          renderQueue,
          backgroundTasks: bgTasks,
          kidsCinema,
          tiktokSession: cookieHealth
            ? {
                configured: cookieHealth.exists,
                status: cookieHealth.status,
                daysUntilExpiry: cookieHealth.daysUntilExpiry,
              }
            : null,
          supabaseMirror: {
            enabled: supaMirror.enabled,
            tableMode: supaMirror.tableMode,
            lastOk: supaMirror.lastOk,
          },
          timestamp: new Date().toISOString(),
        });
        return withSec(
          new Response(request.method === "HEAD" ? null : payload, {
            status: 200,
            headers: {
              "content-type": "application/json; charset=utf-8",
              "cache-control": "no-store, no-cache, must-revalidate",
            },
          }),
        );
      }

      // Session Logout Endpoint (guarded against cross-site <img>/iframe logout CSRF)
      if (url.pathname === "/api/studio-logout") {
        if (!isSafeLogoutRequest(request)) {
          return withSec(
            new Response(JSON.stringify({ error: "Blocked cross-site logout request" }), {
              status: 403,
              headers: { "content-type": "application/json; charset=utf-8" },
            }),
          );
        }
        const isHfSpace = Boolean(
          typeof process !== "undefined" && (process.env?.SPACE_ID || process.env?.SPACE_HOST),
        );
        const cookieFlags =
          isHfSpace && isHttps ? "SameSite=None; Secure; Partitioned" : `SameSite=Lax${isHttps ? "; Secure" : ""}`;
        const clearCookie = `${STUDIO_SESSION_COOKIE}=; Path=/; HttpOnly; ${cookieFlags}; Max-Age=0`;
        const wantsJson = (request.headers.get("accept") || "").includes("application/json");
        if (wantsJson) {
          return withSec(
            new Response(JSON.stringify({ ok: true }), {
              status: 200,
              headers: {
                "content-type": "application/json; charset=utf-8",
                "Set-Cookie": clearCookie,
              },
            }),
          );
        }
        return withSec(
          new Response(null, {
            status: 303,
            headers: {
              Location: "/",
              "Set-Cookie": clearCookie,
            },
          }),
        );
      }

      // Optional Studio Admin Gate (active only when STUDIO_ACCESS_KEY >= 6 chars is set in .env)
      if (url.pathname === "/api/studio-auth") {
        if (!isStudioAccessGateEnabled()) {
          return withSec(
            new Response(null, { status: 302, headers: { Location: "/studio" } }),
          );
        }

        if (request.method === "POST") {
          const clientIp = getClientIpFromRequest(request);
          const rateCheck = checkStudioAuthRateLimit(clientIp);
          if (!rateCheck.allowed) {
            const retryMin = Math.max(1, Math.ceil(rateCheck.retryAfterSec / 60));
            return withSec(
              new Response(
                renderStudioLoginHtml(
                  `Твърде много неуспешни опити за вход. Моля, изчакайте ${retryMin} мин.`,
                ),
                {
                  status: 429,
                  headers: {
                    "content-type": "text/html; charset=utf-8",
                    "Retry-After": String(rateCheck.retryAfterSec),
                  },
                },
              ),
            );
          }

          const form = await request.formData().catch(() => null);
          const submittedKey = String(form?.get("key") || "").trim();
          const expectedKey = String(process.env?.STUDIO_ACCESS_KEY || "").trim();
          const crypto = await import("node:crypto");
          const subBuf = Buffer.from(submittedKey, "utf8");
          const expBuf = Buffer.from(expectedKey, "utf8");
          const isMatch =
            subBuf.length > 0 &&
            subBuf.length === expBuf.length &&
            crypto.timingSafeEqual(subBuf, expBuf);

          if (isMatch) {
            resetStudioAuthRateLimit(clientIp);
            const token = await createStudioSessionToken(expectedKey);
            const isHfSpace = Boolean(
              typeof process !== "undefined" && (process.env?.SPACE_ID || process.env?.SPACE_HOST),
            );
            const cookieFlags =
              isHfSpace && isHttps
                ? "SameSite=None; Secure; Partitioned"
                : `SameSite=Lax${isHttps ? "; Secure" : ""}`;
            return withSec(
              new Response(null, {
                status: 303,
                headers: {
                  Location: "/studio",
                  "Set-Cookie": `${STUDIO_SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; ${cookieFlags}; Max-Age=2592000`,
                },
              }),
            );
          }
          recordStudioAuthFailure(clientIp);
          import("./lib/studio-telemetry")
            .then((t) =>
              t.recordStudioTelemetry({
                level: "warn",
                category: "security",
                messageBg: `Неуспешен опит за административен вход от IP ${clientIp}`,
              }),
            )
            .catch(() => {});
          return withSec(
            new Response(renderStudioLoginHtml("Невалиден ключ за достъп."), {
              status: 401,
              headers: { "content-type": "text/html; charset=utf-8" },
            }),
          );
        }

        return withSec(
          new Response(renderStudioLoginHtml(), {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" },
          }),
        );
      }

      // Public Read-Only Cached SEO Videos REST API (decouples public SPA navigation from admin /_serverFn/*)
      if (
        (url.pathname === "/api/public/videos" || url.pathname.startsWith("/api/public/videos/")) &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        const pubRate = checkPublicApiRateLimit(getClientIpFromRequest(request), "api");
        if (!pubRate.allowed) {
          return withSec(
            new Response(JSON.stringify({ ok: false, error: "Too Many Requests" }), {
              status: 429,
              headers: {
                "content-type": "application/json; charset=utf-8",
                "Retry-After": String(pubRate.retryAfterSec),
              },
            }),
          );
        }
        const crypto = await import("node:crypto");
        const { listPublicSeoVideosDirect, getPublicSeoVideoBySlugDirect } = await import(
          "./lib/public-videos-seo.functions"
        );
        if (url.pathname === "/api/public/videos") {
          const videos = await listPublicSeoVideosDirect();
          const bodyStr = JSON.stringify({ ok: true, count: videos.length, videos });
          const hash = crypto.createHash("sha1").update(bodyStr).digest("hex").slice(0, 16);
          const etag = `W/"pubvids-${hash}"`;
          if (request.headers.get("if-none-match") === etag) {
            return withSec(
              new Response(null, {
                status: 304,
                headers: {
                  ETag: etag,
                  "cache-control": "public, max-age=60, stale-while-revalidate=300",
                },
              }),
            );
          }
          return withSec(
            new Response(request.method === "HEAD" ? null : bodyStr, {
              status: 200,
              headers: {
                "content-type": "application/json; charset=utf-8",
                ETag: etag,
                "cache-control": "public, max-age=60, stale-while-revalidate=300",
              },
            }),
          );
        }

        let slug = "";
        try {
          slug = decodeURIComponent(url.pathname.slice("/api/public/videos/".length)).trim();
        } catch {
          return withSec(
            new Response(JSON.stringify({ ok: false, error: "Invalid slug encoding" }), {
              status: 400,
              headers: { "content-type": "application/json; charset=utf-8" },
            }),
          );
        }
        const item = await getPublicSeoVideoBySlugDirect(slug);
        const status = item.video ? 200 : 404;
        const bodyStr = JSON.stringify(item);
        const hash = crypto.createHash("sha1").update(bodyStr).digest("hex").slice(0, 16);
        const etag = `W/"pubvid-${hash}"`;
        if (item.video && request.headers.get("if-none-match") === etag) {
          return withSec(
            new Response(null, {
              status: 304,
              headers: {
                ETag: etag,
                "cache-control": "public, max-age=120, stale-while-revalidate=600",
              },
            }),
          );
        }
        return withSec(
          new Response(request.method === "HEAD" ? null : bodyStr, {
            status,
            headers: {
              "content-type": "application/json; charset=utf-8",
              ...(item.video
                ? {
                    ETag: etag,
                    "cache-control": "public, max-age=120, stale-while-revalidate=600",
                  }
                : { "cache-control": "no-store" }),
            },
          }),
        );
      }

      // Public Slide Image Delivery Endpoint for Make.com / Carousel Webhooks (auto-pruned >24h)
      if (
        url.pathname.startsWith("/api/public/slide/") &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        const pubRate = checkPublicApiRateLimit(getClientIpFromRequest(request), "download");
        if (!pubRate.allowed) {
          return withSec(
            new Response("Too Many Requests", {
              status: 429,
              headers: { "Retry-After": String(pubRate.retryAfterSec) },
            }),
          );
        }
        let rawSlide = "";
        try {
          rawSlide = decodeURIComponent(url.pathname.slice("/api/public/slide/".length)).trim();
        } catch {
          return withSec(new Response("Invalid slide ID encoding", { status: 400 }));
        }
        if (!/^slide_[a-zA-Z0-9_-]+\.(png|jpg|webp)$/i.test(rawSlide)) {
          return withSec(new Response("Invalid slide ID", { status: 400 }));
        }
        const fs = await import("node:fs");
        const fsPromises = await import("node:fs/promises");
        const path = await import("node:path");
        const { getStudioSubdirPath } = await import("./lib/studio-storage");
        const slidesDir = await getStudioSubdirPath("webhook_slides");
        const fullPath = path.join(slidesDir, rawSlide);
        const stat = await fsPromises.stat(fullPath).catch(() => null);
        if (!stat || !stat.isFile()) {
          return withSec(new Response("Slide not found", { status: 404 }));
        }
        const ext = path.extname(rawSlide).toLowerCase();
        const contentType =
          ext === ".webp" ? "image/webp" : ext === ".jpg" ? "image/jpeg" : "image/png";
        const etag = `W/"slide-${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
        if (request.headers.get("if-none-match") === etag) {
          return withSec(
            new Response(null, {
              status: 304,
              headers: { ETag: etag, "cache-control": "public, max-age=86400" },
            }),
          );
        }
        if (request.method === "HEAD") {
          return withSec(
            new Response(null, {
              status: 200,
              headers: {
                "content-type": contentType,
                "content-length": String(stat.size),
                ETag: etag,
                "cache-control": "public, max-age=86400",
              },
            }),
          );
        }
        const stream = new ReadableStream<Uint8Array>({
          start(controller) {
            const rs = fs.createReadStream(fullPath);
            rs.on("data", (chunk: Buffer | string) => {
              controller.enqueue(
                typeof chunk === "string" ? new TextEncoder().encode(chunk) : new Uint8Array(chunk),
              );
            });
            rs.once("end", () => controller.close());
            rs.once("error", (e) => controller.error(e));
            request.signal?.addEventListener("abort", () => rs.destroy(), { once: true });
          },
        });
        return withSec(
          new Response(stream, {
            status: 200,
            headers: {
              "content-type": contentType,
              "content-length": String(stat.size),
              ETag: etag,
              "cache-control": "public, max-age=86400",
            },
          }),
        );
      }

      if (!(await verifyStudioRequestAccess(request))) {
        const accept = request.headers.get("accept") || "";
        if (request.method === "GET" && accept.includes("text/html")) {
          return withSec(
            new Response(renderStudioLoginHtml(), {
              status: 401,
              headers: { "content-type": "text/html; charset=utf-8" },
            }),
          );
        }
        return withSec(
          new Response(JSON.stringify({ error: "Unauthorized — STUDIO_ACCESS_KEY required" }), {
            status: 401,
            headers: { "content-type": "application/json; charset=utf-8" },
          }),
        );
      }

      // Real-time Server-Sent Events (SSE) Studio Stream
      if (url.pathname === "/api/studio-events" && request.method === "GET") {
        const { createStudioSseResponse } = await import("./lib/studio-events");
        return withSec(createStudioSseResponse(request));
      }

      // Zero-RAM-Spike Binary Streaming Clip Upload for Halal Product Studio (up to 52 MB)
      if (url.pathname === "/api/studio/upload-clip" && request.method === "POST") {
        const fs = await import("node:fs");
        const fsPromises = await import("node:fs/promises");
        const path = await import("node:path");
        const { getStudioDataDir } = await import("./lib/studio-storage");

        const rawName = String(url.searchParams.get("filename") || "clip.mp4").trim();
        const extRaw = path.extname(rawName).toLowerCase();
        const allowedExts = new Set([".mp4", ".mov", ".webm", ".m4v"]);
        if (extRaw && !allowedExts.has(extRaw)) {
          return applySecurityHeaders(
            new Response(
              JSON.stringify({
                ok: false,
                error: "Разрешени са само видео формати (.mp4, .mov, .webm, .m4v).",
              }),
              { status: 415, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }
        const safeExt = allowedExts.has(extRaw) ? extRaw : ".mp4";
        const MAX_CLIP_BYTES = 52 * 1024 * 1024; // 52 MB hard cap

        const contentLenHeader = Number(request.headers.get("content-length") || 0);
        if (contentLenHeader > MAX_CLIP_BYTES) {
          return applySecurityHeaders(
            new Response(
              JSON.stringify({
                ok: false,
                error: "Клипът надвишава максималния размер от 50 MB.",
              }),
              { status: 413, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        if (!request.body) {
          return applySecurityHeaders(
            new Response(JSON.stringify({ ok: false, error: "Празен видео поток." }), {
              status: 400,
              headers: { "content-type": "application/json; charset=utf-8" },
            }),
          );
        }

        const dataDir = await getStudioDataDir();
        const uploadsDir = path.join(dataDir, "product_uploads");
        await fsPromises.mkdir(uploadsDir, { recursive: true });
        const clipId = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${safeExt}`;
        const destPath = path.join(uploadsDir, clipId);

        const writeStream = fs.createWriteStream(destPath);
        const reader = request.body.getReader();
        let writtenBytes = 0;
        let exceeded = false;

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value && value.byteLength > 0) {
              writtenBytes += value.byteLength;
              if (writtenBytes > MAX_CLIP_BYTES) {
                exceeded = true;
                break;
              }
              const canContinue = writeStream.write(value);
              if (!canContinue) {
                await new Promise<void>((resolve) => writeStream.once("drain", () => resolve()));
              }
            }
          }
          await new Promise<void>((resolve, reject) => {
            writeStream.end((err?: Error | null) => (err ? reject(err) : resolve()));
          });
        } catch (streamErr) {
          writeStream.destroy();
          await fsPromises.unlink(destPath).catch(() => {});
          throw streamErr;
        }

        if (exceeded) {
          await fsPromises.unlink(destPath).catch(() => {});
          return applySecurityHeaders(
            new Response(
              JSON.stringify({
                ok: false,
                error: "Клипът надвишава максималния размер от 50 MB.",
              }),
              { status: 413, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        if (writtenBytes < 64) {
          await fsPromises.unlink(destPath).catch(() => {});
          return applySecurityHeaders(
            new Response(
              JSON.stringify({ ok: false, error: "Каченият видео файл е твърде малък или празен." }),
              { status: 400, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        return applySecurityHeaders(
          new Response(
            JSON.stringify({
              ok: true,
              clipId,
              sizeBytes: writtenBytes,
            }),
            { status: 200, headers: { "content-type": "application/json; charset=utf-8" } },
          ),
        );
      }

      // Universal Magic-Byte-Validated Binary Streaming Media Upload (/create & /shop)
      if (url.pathname === "/api/studio/upload-media" && request.method === "POST") {
        const fs = await import("node:fs");
        const fsPromises = await import("node:fs/promises");
        const path = await import("node:path");
        const { getStudioDataDir } = await import("./lib/studio-storage");

        const requestedKind = String(url.searchParams.get("kind") || "auto").toLowerCase();
        const rawName = String(url.searchParams.get("filename") || "upload.bin").trim();
        const extRaw = path.extname(rawName).toLowerCase();

        const allowedExtToKind: Record<string, "audio" | "image" | "video"> = {
          ".mp3": "audio",
          ".wav": "audio",
          ".ogg": "audio",
          ".m4a": "audio",
          ".png": "image",
          ".jpg": "image",
          ".jpeg": "image",
          ".webp": "image",
          ".mp4": "video",
          ".mov": "video",
          ".webm": "video",
          ".m4v": "video",
        };

        if (extRaw && !allowedExtToKind[extRaw]) {
          return withSec(
            new Response(
              JSON.stringify({
                ok: false,
                error: "Неподдържано файлово разширение. Разрешени са аудио (.mp3, .wav, .ogg, .m4a), изображения (.png, .jpg, .webp) и видео (.mp4, .mov, .webm).",
              }),
              { status: 415, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        const MAX_BYTES_BY_KIND: Record<"audio" | "image" | "video", number> = {
          audio: 26 * 1024 * 1024, // ~25 MB
          image: 16 * 1024 * 1024, // ~15 MB
          video: 105 * 1024 * 1024, // ~100 MB (supports Google Flow 1080p/4K & SceneBuilder MP4 exports)
        };
        const preliminaryKind =
          requestedKind === "audio" || requestedKind === "image" || requestedKind === "video"
            ? requestedKind
            : (extRaw && allowedExtToKind[extRaw]) || "video";
        const maxBytes = MAX_BYTES_BY_KIND[preliminaryKind];

        const contentLenHeader = Number(request.headers.get("content-length") || 0);
        if (contentLenHeader > maxBytes) {
          return withSec(
            new Response(
              JSON.stringify({
                ok: false,
                error: `Файлът надвишава максималния размер (${Math.round(maxBytes / (1024 * 1024))} MB).`,
              }),
              { status: 413, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        if (!request.body) {
          return withSec(
            new Response(JSON.stringify({ ok: false, error: "Празен поток при качване." }), {
              status: 400,
              headers: { "content-type": "application/json; charset=utf-8" },
            }),
          );
        }

        const dataDir = await getStudioDataDir();
        const mediaDir = path.join(dataDir, "studio_media_uploads");
        await fsPromises.mkdir(mediaDir, { recursive: true });
        const initialExt = extRaw && allowedExtToKind[extRaw] ? extRaw : ".part";
        const baseMediaId = `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        let mediaId = `${baseMediaId}${initialExt}`;
        let destPath = path.join(mediaDir, mediaId);

        const writeStream = fs.createWriteStream(destPath);
        const reader = request.body.getReader();
        let writtenBytes = 0;
        let exceeded = false;
        let headBytes = new Uint8Array(0);

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value && value.byteLength > 0) {
              if (headBytes.byteLength < 16) {
                const combined = new Uint8Array(Math.min(16, headBytes.byteLength + value.byteLength));
                combined.set(headBytes, 0);
                combined.set(value.subarray(0, combined.byteLength - headBytes.byteLength), headBytes.byteLength);
                headBytes = combined;
              }
              writtenBytes += value.byteLength;
              if (writtenBytes > maxBytes) {
                exceeded = true;
                break;
              }
              const canContinue = writeStream.write(value);
              if (!canContinue) {
                await new Promise<void>((resolve) => writeStream.once("drain", () => resolve()));
              }
            }
          }
          await new Promise<void>((resolve, reject) => {
            writeStream.end((err?: Error | null) => (err ? reject(err) : resolve()));
          });
        } catch (streamErr) {
          writeStream.destroy();
          await fsPromises.unlink(destPath).catch(() => {});
          throw streamErr;
        }

        if (exceeded) {
          await fsPromises.unlink(destPath).catch(() => {});
          return withSec(
            new Response(
              JSON.stringify({
                ok: false,
                error: `Файлът надвишава максималния размер (${Math.round(maxBytes / (1024 * 1024))} MB).`,
              }),
              { status: 413, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        const sig = detectMediaMagicBytes(headBytes);
        if (!sig) {
          await fsPromises.unlink(destPath).catch(() => {});
          return withSec(
            new Response(
              JSON.stringify({
                ok: false,
                error: "Невалидна бинарна сигнатура на файла (Magic Bytes защита блокира качването).",
              }),
              { status: 415, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        // Allow MP4 container (`audio/mp4` vs `video/mp4`) when uploading `.m4a`/`.mp4` audio, otherwise enforce requested kind
        const kindMismatch =
          (requestedKind === "image" && sig.kind !== "image") ||
          (requestedKind === "video" && sig.kind !== "video") ||
          (requestedKind === "audio" && sig.kind !== "audio" && sig.mimeType !== "video/mp4");

        if (kindMismatch) {
          await fsPromises.unlink(destPath).catch(() => {});
          return withSec(
            new Response(
              JSON.stringify({
                ok: false,
                error: `Очакван е ${requestedKind} файл, но бе засечен ${sig.mimeType}.`,
              }),
              { status: 415, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        // If client uploaded without an extension, infer the real extension from verified magic bytes
        if (initialExt === ".part") {
          const extByMime: Record<string, string> = {
            "video/mp4": requestedKind === "audio" ? ".m4a" : ".mp4",
            "video/quicktime": ".mov",
            "video/webm": ".webm",
            "audio/mpeg": ".mp3",
            "audio/wav": ".wav",
            "audio/ogg": ".ogg",
            "audio/mp4": ".m4a",
            "image/png": ".png",
            "image/jpeg": ".jpg",
            "image/webp": ".webp",
          };
          const inferredExt = extByMime[sig.mimeType] || ".mp4";
          const finalMediaId = `${baseMediaId}${inferredExt}`;
          const finalDestPath = path.join(mediaDir, finalMediaId);
          await fsPromises.rename(destPath, finalDestPath);
          mediaId = finalMediaId;
          destPath = finalDestPath;
        }

        return withSec(
          new Response(
            JSON.stringify({
              ok: true,
              mediaId,
              kind: requestedKind === "audio" && sig.mimeType === "video/mp4" ? "audio" : sig.kind,
              mimeType: sig.mimeType,
              sizeBytes: writtenBytes,
              url: `/api/studio/media/${encodeURIComponent(mediaId)}`,
            }),
            { status: 200, headers: { "content-type": "application/json; charset=utf-8" } },
          ),
        );
      }

      // Authenticated Studio Media Preview Endpoint with Range (206) + ETag support for Safari/iOS video scrubbing
      if (
        url.pathname.startsWith("/api/studio/media/") &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        const fs = await import("node:fs");
        const fsPromises = await import("node:fs/promises");
        const path = await import("node:path");
        const { getStudioDataDir } = await import("./lib/studio-storage");

        let rawId = "";
        try {
          rawId = decodeURIComponent(url.pathname.slice("/api/studio/media/".length)).trim();
        } catch {
          return withSec(new Response("Malformed media ID encoding", { status: 400 }));
        }
        if (!/^media_[a-zA-Z0-9_-]+\.[a-z0-9]{2,5}$/i.test(rawId)) {
          return withSec(new Response("Invalid media ID", { status: 400 }));
        }
        const dataDir = await getStudioDataDir();
        const fullPath = path.join(dataDir, "studio_media_uploads", rawId);
        const stat = await fsPromises.stat(fullPath).catch(() => null);
        if (!stat || !stat.isFile()) {
          return withSec(new Response("Media not found", { status: 404 }));
        }

        const ext = path.extname(rawId).toLowerCase();
        const mimeByExt: Record<string, string> = {
          ".mp3": "audio/mpeg",
          ".wav": "audio/wav",
          ".ogg": "audio/ogg",
          ".m4a": "audio/mp4",
          ".png": "image/png",
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
          ".webp": "image/webp",
          ".mp4": "video/mp4",
          ".mov": "video/quicktime",
          ".webm": "video/webm",
          ".m4v": "video/mp4",
        };
        const contentType = mimeByExt[ext] || "application/octet-stream";
        const totalSize = stat.size;
        const etag = `W/"media-${totalSize.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
        const rangeHeader = request.headers.get("range");
        const isHead = request.method === "HEAD";

        const baseHeaders: Record<string, string> = {
          "content-type": contentType,
          "accept-ranges": "bytes",
          ETag: etag,
          "cache-control": "private, max-age=3600",
        };

        if (!rangeHeader && request.headers.get("if-none-match") === etag) {
          return withSec(new Response(null, { status: 304, headers: baseHeaders }));
        }

        const makeMediaStream = (opts?: { start: number; end: number }) =>
          new ReadableStream<Uint8Array>({
            start(controller) {
              const rs = fs.createReadStream(fullPath, opts);
              rs.on("data", (chunk: Buffer | string) => {
                controller.enqueue(
                  typeof chunk === "string" ? new TextEncoder().encode(chunk) : new Uint8Array(chunk),
                );
              });
              rs.once("end", () => controller.close());
              rs.once("error", (e) => controller.error(e));
              request.signal?.addEventListener("abort", () => rs.destroy(), { once: true });
            },
          });

        if (rangeHeader && rangeHeader.startsWith("bytes=")) {
          const [startStr, endStr] = rangeHeader.slice(6).split("-");
          let start = startStr === "" ? NaN : parseInt(startStr, 10);
          let end = endStr === "" ? totalSize - 1 : parseInt(endStr, 10);
          // Support suffix-byte-range-spec (`bytes=-500`)
          if (startStr === "" && !Number.isNaN(end) && end > 0) {
            start = Math.max(0, totalSize - end);
            end = totalSize - 1;
          }
          if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || end >= totalSize || start > end) {
            return withSec(
              new Response(isHead ? null : "Requested Range Not Satisfiable", {
                status: 416,
                headers: { ...baseHeaders, "content-range": `bytes */${totalSize}` },
              }),
            );
          }
          const chunkLen = end - start + 1;
          return withSec(
            new Response(isHead ? null : makeMediaStream({ start, end }), {
              status: 206,
              headers: {
                ...baseHeaders,
                "content-range": `bytes ${start}-${end}/${totalSize}`,
                "content-length": String(chunkLen),
              },
            }),
          );
        }

        return withSec(
          new Response(isHead ? null : makeMediaStream(), {
            status: 200,
            headers: {
              ...baseHeaders,
              "content-length": String(totalSize),
            },
          }),
        );
      }

      // Zero-RAM-Spike Binary Streaming 3D .GLB Upload (`glTF` Magic Bytes Guarded, up to 64 MB)
      if (url.pathname === "/api/studio/upload-glb" && request.method === "POST") {
        const fs = await import("node:fs");
        const fsPromises = await import("node:fs/promises");
        const path = await import("node:path");
        const { getStudioSubdirPath } = await import("./lib/studio-storage");
        const { MESHY_ISLAMIC_STORY_ASSETS } = await import("./lib/meshy-3d-catalog");
        const { upsertMeshyRegistryRecordDirect } = await import("./lib/meshy-3d.functions");

        const rawName = String(url.searchParams.get("filename") || "custom_model.glb").trim();
        const presetIdParam = String(url.searchParams.get("presetId") || "").trim() || undefined;
        const labelParam = String(url.searchParams.get("label") || "").trim() || undefined;

        const MAX_GLB_BYTES = 64 * 1024 * 1024;
        const contentLenHeader = Number(request.headers.get("content-length") || 0);
        if (contentLenHeader > MAX_GLB_BYTES) {
          return withSec(
            new Response(
              JSON.stringify({
                ok: false,
                error: "3D .glb моделът надвишава максималния размер от 64 MB.",
              }),
              { status: 413, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }
        if (!request.body) {
          return withSec(
            new Response(JSON.stringify({ ok: false, error: "Празен поток при качване на .glb." }), {
              status: 400,
              headers: { "content-type": "application/json; charset=utf-8" },
            }),
          );
        }

        const assetDir = await getStudioSubdirPath("meshy_3d_assets");
        const tmpPath = path.join(
          assetDir,
          `.upload_glb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.part`,
        );
        const writeStream = fs.createWriteStream(tmpPath);
        const reader = request.body.getReader();
        let writtenBytes = 0;
        let exceeded = false;
        let headBytes = new Uint8Array(0);

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value && value.byteLength > 0) {
              if (headBytes.byteLength < 16) {
                const combined = new Uint8Array(
                  Math.min(16, headBytes.byteLength + value.byteLength),
                );
                combined.set(headBytes, 0);
                combined.set(
                  value.subarray(0, combined.byteLength - headBytes.byteLength),
                  headBytes.byteLength,
                );
                headBytes = combined;
              }
              writtenBytes += value.byteLength;
              if (writtenBytes > MAX_GLB_BYTES) {
                exceeded = true;
                break;
              }
              const canContinue = writeStream.write(value);
              if (!canContinue) {
                await new Promise<void>((resolve) => writeStream.once("drain", () => resolve()));
              }
            }
          }
          await new Promise<void>((resolve, reject) => {
            writeStream.end((err?: Error | null) => (err ? reject(err) : resolve()));
          });
        } catch (streamErr) {
          writeStream.destroy();
          await fsPromises.unlink(tmpPath).catch(() => {});
          throw streamErr;
        }

        if (exceeded) {
          await fsPromises.unlink(tmpPath).catch(() => {});
          return withSec(
            new Response(
              JSON.stringify({
                ok: false,
                error: "3D .glb моделът надвишава максималния размер от 64 MB.",
              }),
              { status: 413, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        const sig = detectMediaMagicBytes(headBytes);
        if (!sig || sig.kind !== "model" || writtenBytes < 64) {
          await fsPromises.unlink(tmpPath).catch(() => {});
          return withSec(
            new Response(
              JSON.stringify({
                ok: false,
                error:
                  "Невалидна бинарна сигнатура: очаква се glTF 2.0 (.glb) 3D модел (Magic Bytes защита).",
              }),
              { status: 415, headers: { "content-type": "application/json; charset=utf-8" } },
            ),
          );
        }

        const preset = presetIdParam
          ? MESHY_ISLAMIC_STORY_ASSETS.find((p) => p.id === presetIdParam)
          : undefined;
        const stem = rawName
          .replace(/\.glb$/i, "")
          .replace(/[^a-z0-9_-]+/gi, "_")
          .replace(/^_+|_+$/g, "")
          .slice(0, 48);
        const id = preset ? preset.id : stem || `uploaded_${Date.now()}`;
        const label =
          labelParam || preset?.labelBg || stem.replace(/_/g, " ") || "Качен 3D модел";
        const finalPath = path.join(assetDir, `${id}.glb`);

        await fsPromises.rename(tmpPath, finalPath);
        const now = Date.now();
        await upsertMeshyRegistryRecordDirect(
          {
            id,
            presetId: preset?.id,
            label,
            prompt: `Uploaded free .glb (${rawName})`,
            texturePrompt: "Embedded PBR GLB textures",
            stage: "ready",
            progress: 100,
            glbLocalPath: finalPath,
            glbSizeBytes: writtenBytes,
            createdAt: now,
            updatedAt: now,
          },
          "glb_stream_uploaded",
        );

        return withSec(
          new Response(
            JSON.stringify({
              ok: true,
              id,
              presetId: preset?.id,
              label,
              glbLocalPath: finalPath,
              glbSizeBytes: writtenBytes,
            }),
            { status: 200, headers: { "content-type": "application/json; charset=utf-8" } },
          ),
        );
      }

      // Authenticated Range + ETag Streaming Endpoint for Open-Higgsfield Gallery Media
      if (
        url.pathname.startsWith("/api/studio/higgsfield-media/") &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        const fs = await import("node:fs");
        const fsPromises = await import("node:fs/promises");
        const path = await import("node:path");
        const { getStudioSubdirPath } = await import("./lib/studio-storage");

        let rawFile = "";
        try {
          rawFile = decodeURIComponent(
            url.pathname.slice("/api/studio/higgsfield-media/".length),
          ).trim();
        } catch {
          return withSec(new Response("Invalid Higgsfield media encoding", { status: 400 }));
        }
        if (!/^[a-zA-Z0-9._-]+\.(png|jpg|jpeg|webp|mp4|webm)$/i.test(rawFile) || rawFile.includes("..")) {
          return withSec(new Response("Invalid Higgsfield media filename", { status: 400 }));
        }

        const mediaDir = await getStudioSubdirPath("open_higgsfield_media");
        const fullPath = path.join(mediaDir, rawFile);
        const stat = await fsPromises.stat(fullPath).catch(() => null);
        if (!stat || !stat.isFile()) {
          return withSec(new Response("Media not found", { status: 404 }));
        }

        const ext = path.extname(rawFile).toLowerCase();
        const mimeByExt: Record<string, string> = {
          ".png": "image/png",
          ".jpg": "image/jpeg",
          ".jpeg": "image/jpeg",
          ".webp": "image/webp",
          ".mp4": "video/mp4",
          ".webm": "video/webm",
        };
        const contentType = mimeByExt[ext] || "application/octet-stream";
        const totalSize = stat.size;
        const etag = `W/"hf-${totalSize.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
        const rangeHeader = request.headers.get("range");
        const isHead = request.method === "HEAD";

        const baseHeaders: Record<string, string> = {
          "content-type": contentType,
          "accept-ranges": "bytes",
          ETag: etag,
          "cache-control": "private, max-age=86400",
        };

        if (!rangeHeader && request.headers.get("if-none-match") === etag) {
          return withSec(new Response(null, { status: 304, headers: baseHeaders }));
        }

        const makeFileStream = (opts?: { start: number; end: number }) =>
          new ReadableStream<Uint8Array>({
            start(controller) {
              const rs = fs.createReadStream(fullPath, opts);
              rs.on("data", (chunk: Buffer | string) => {
                controller.enqueue(
                  typeof chunk === "string" ? new TextEncoder().encode(chunk) : new Uint8Array(chunk),
                );
              });
              rs.once("end", () => controller.close());
              rs.once("error", (e) => controller.error(e));
              request.signal?.addEventListener("abort", () => rs.destroy(), { once: true });
            },
          });

        if (rangeHeader && rangeHeader.startsWith("bytes=")) {
          const [startStr, endStr] = rangeHeader.slice(6).split("-");
          const start = parseInt(startStr || "0", 10);
          const end = endStr ? parseInt(endStr, 10) : totalSize - 1;
          if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || end >= totalSize || start > end) {
            return withSec(
              new Response(isHead ? null : "Requested Range Not Satisfiable", {
                status: 416,
                headers: { ...baseHeaders, "content-range": `bytes */${totalSize}` },
              }),
            );
          }
          const chunkLen = end - start + 1;
          return withSec(
            new Response(isHead ? null : makeFileStream({ start, end }), {
              status: 206,
              headers: {
                ...baseHeaders,
                "content-range": `bytes ${start}-${end}/${totalSize}`,
                "content-length": String(chunkLen),
              },
            }),
          );
        }

        return withSec(
          new Response(isHead ? null : makeFileStream(), {
            status: 200,
            headers: {
              ...baseHeaders,
              "content-length": String(totalSize),
            },
          }),
        );
      }

      if (url.pathname === "/api/autopilot-bootstrap") {
        const [
          {
            initAutopilotScheduler,
            processScheduledJobUploadsDirect,
            checkAndTriggerScheduledAutopilotDirect,
          },
          { ensureRenderQueueRecoveredDirect },
          { recoverAndDrainBackgroundTasksDirect },
        ] = await Promise.all([
          import("./lib/autopilot.functions"),
          import("./lib/render.functions"),
          import("./lib/assistant.functions"),
        ]);
        initAutopilotScheduler();
        ensureRenderQueueRecoveredDirect({ resumeQueue: true }).catch((e) =>
          console.error("[autopilot-bootstrap] Render queue recovery error:", e),
        );
        recoverAndDrainBackgroundTasksDirect({ resumeWorker: true }).catch((e) =>
          console.error("[autopilot-bootstrap] Background task recovery error:", e),
        );
        // Fire-and-forget due "Планирай" uploads (guarded by internal mutex) so HTTP heartbeat returns fast
        processScheduledJobUploadsDirect().catch((e) =>
          console.error("[autopilot-bootstrap] Scheduled job upload error:", e),
        );
        const schedRes = await checkAndTriggerScheduledAutopilotDirect().catch(() => null);
        return withSec(
          new Response(JSON.stringify({ ok: true, scheduled: schedRes }), {
            status: 200,
            headers: { "content-type": "application/json; charset=utf-8" },
          }),
        );
      }

      if (url.pathname === "/robots.txt" && (request.method === "GET" || request.method === "HEAD")) {
        const { buildRobotsTxt } = await import("./lib/public-videos-seo.functions");
        const resolvedOrigin =
          (typeof process !== "undefined" && (process.env.SITE_URL || process.env.PUBLIC_SITE_URL)) ||
          url.origin;
        const txt = buildRobotsTxt(resolvedOrigin);
        return withSec(
          new Response(request.method === "HEAD" ? null : txt, {
            status: 200,
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "public, max-age=3600",
            },
          }),
        );
      }

      if (
        (url.pathname === "/sitemap.xml" || url.pathname === "/api/video-sitemap.xml") &&
        (request.method === "GET" || request.method === "HEAD")
      ) {
        const crypto = await import("node:crypto");
        const { listPublicSeoVideosDirect, buildGoogleVideoSitemapXml } = await import(
          "./lib/public-videos-seo.functions"
        );
        const videos = await listPublicSeoVideosDirect();
        const xml = buildGoogleVideoSitemapXml(videos, url.origin);
        const hash = crypto.createHash("sha1").update(xml).digest("hex").slice(0, 16);
        const etag = `W/"sitemap-${hash}"`;
        if (request.headers.get("if-none-match") === etag) {
          return withSec(
            new Response(null, {
              status: 304,
              headers: {
                ETag: etag,
                "cache-control": "public, max-age=300, stale-while-revalidate=600",
              },
            }),
          );
        }
        return withSec(
          new Response(request.method === "HEAD" ? null : xml, {
            status: 200,
            headers: {
              "content-type": "application/xml; charset=utf-8",
              ETag: etag,
              "cache-control": "public, max-age=300, stale-while-revalidate=600",
            },
          }),
        );
      }

      if (url.pathname.startsWith("/api/thumbnail/")) {
        const parts = url.pathname.split("/").filter(Boolean);
        const id = (parts[parts.length - 1] || "").replace(/\.jpg$/i, "");
        if (id && /^[a-z0-9_-]+$/i.test(id)) {
          const isHead = request.method === "HEAD";
          const fs = (await import("fs")).promises;
          const { getJobThumbnailPath } = await import("./lib/studio-storage");
          const thumbPath = await getJobThumbnailPath(id);
          const stat = await fs.stat(thumbPath).catch(() => null);
          if (stat && stat.size > 100) {
            const etag = `W/"thumb-${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
            if (request.headers.get("if-none-match") === etag) {
              return withSec(
                new Response(null, {
                  status: 304,
                  headers: {
                    ETag: etag,
                    "cache-control": "public, max-age=86400",
                  },
                }),
              );
            }
            if (isHead) {
              return withSec(
                new Response(null, {
                  status: 200,
                  headers: {
                    "content-type": "image/jpeg",
                    "content-length": String(stat.size),
                    ETag: etag,
                    "cache-control": "public, max-age=86400",
                  },
                }),
              );
            }
            const buf = await fs.readFile(thumbPath).catch(() => null);
            if (buf && buf.length > 100) {
              return withSec(
                new Response(new Uint8Array(buf), {
                  status: 200,
                  headers: {
                    "content-type": "image/jpeg",
                    "content-length": String(buf.length),
                    ETag: etag,
                    "cache-control": "public, max-age=86400",
                  },
                }),
              );
            }
          }
          const svgPlaceholder = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280"><rect width="720" height="1280" fill="#050914"/><rect x="36" y="36" width="648" height="1208" rx="32" fill="none" stroke="#F5C76B" stroke-opacity="0.45" stroke-width="3"/><text x="360" y="615" text-anchor="middle" fill="#F5C76B" font-family="sans-serif" font-size="38" font-weight="bold">NUR STUDIO</text><text x="360" y="670" text-anchor="middle" fill="#E2E8F0" font-family="sans-serif" font-size="24">Коран &amp; Сахих Сунна</text></svg>`;
          return withSec(
            new Response(isHead ? null : svgPlaceholder, {
              status: 200,
              headers: { "content-type": "image/svg+xml; charset=utf-8" },
            }),
          );
        }
      }

      if (url.pathname.startsWith("/api/download/")) {
        const dlRate = checkPublicApiRateLimit(getClientIpFromRequest(request), "download");
        if (!dlRate.allowed) {
          return withSec(
            new Response("Too Many Download Requests", {
              status: 429,
              headers: {
                "content-type": "text/plain; charset=utf-8",
                "Retry-After": String(dlRate.retryAfterSec),
              },
            }),
          );
        }
        const parts = url.pathname.split("/").filter(Boolean);
        const id = parts[parts.length - 1];
        if (id && /^[a-z0-9_-]+$/i.test(id)) {
          const { handleVideoDownload } = await import("./lib/video-downloader");
          const dlRes = await handleVideoDownload(
            request,
            id,
            url.searchParams.get("filename") || "islamic-reel.mp4",
          );
          return withSec(dlRes);
        }
      }

      // Burst guard on TanStack Start `/_serverFn/*` mutations from external IPs
      if (url.pathname.startsWith("/_serverFn/") && request.method === "POST") {
        const rpcRate = checkPublicApiRateLimit(getClientIpFromRequest(request), "rpc");
        if (!rpcRate.allowed) {
          return withSec(
            new Response(JSON.stringify({ error: "Too Many Server Function Mutations" }), {
              status: 429,
              headers: {
                "content-type": "application/json; charset=utf-8",
                "Retry-After": String(rpcRate.retryAfterSec),
              },
            }),
          );
        }
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const normalized = await normalizeCatastrophicSsrResponse(response);
      const totalMs = elapsedMs();
      if (totalMs > 4000 && url.pathname.startsWith("/_serverFn/")) {
        import("./lib/studio-telemetry")
          .then((t) =>
            t.recordStudioTelemetry({
              level: "warn",
              category: "system",
              messageBg: `Бавна сървърна операция (${Math.round(totalMs)} ms): ${url.pathname}`,
              meta: { durationMs: Math.round(totalMs), requestId },
            }),
          )
          .catch(() => {});
      }
      return withSec(normalized);
    } catch (error) {
      console.error(error);
      const { applySecurityHeaders } = await import("./lib/api-security");
      return applySecurityHeaders(
        new Response(renderErrorPage(), {
          status: 500,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      );
    }
  },
};
