import http from "node:http";

export interface LocalTikTokUploadParams {
  videoPath: string;
  description: string;
  postMode?: string;
  coverPath?: string;
  firstComment?: string;
  headless?: boolean;
  cookiesContent?: string;
  baseUrl?: string;
  timeoutSec?: number;
}

export interface LocalTikTokUploadResult {
  published: boolean;
  error?: string;
  raw?: any;
}

export function resolveTikTokCookiesFromEnv(): string {
  const rawTxt = (process.env.TIKTOK_COOKIES_TXT || "").trim();
  if (rawTxt) return rawTxt;
  const rawB64 = (process.env.TIKTOK_COOKIES_BASE64 || "").trim();
  if (rawB64) {
    try {
      return Buffer.from(rawB64, "base64").toString("utf-8").trim();
    } catch {
      return "";
    }
  }
  return "";
}

export function mapPostModeToPrivacyLevel(postMode?: string): "PUBLIC_TO_EVERYONE" | "SELF_ONLY" {
  const norm = String(postMode || "DIRECT_POST").trim().toUpperCase();
  if (norm === "DIRECT_POST" || norm === "PUBLIC_TO_EVERYONE" || norm === "PUBLIC") {
    return "PUBLIC_TO_EVERYONE";
  }
  return "SELF_ONLY";
}

/**
 * Hydrates TikTok cookies via POST /api/cookies and uploads an MP4 via POST /api/upload-tiktok
 * on the local FastAPI Playwright daemon (127.0.0.1:8787).
 *
 * Uses `node:http` with an explicit socket timeout to avoid Node fetch/undici's 300s headersTimeout race.
 */
export async function uploadToLocalTikTokDaemon(
  params: LocalTikTokUploadParams,
): Promise<LocalTikTokUploadResult> {
  const baseUrl = (params.baseUrl || process.env.TIKTOK_UPLOADER_API_URL || "http://127.0.0.1:8787").replace(
    /\/+$/,
    "",
  );
  const cookiesContent = (params.cookiesContent ?? resolveTikTokCookiesFromEnv()).trim();

  // 1. Check daemon health
  const healthRes = await fetch(`${baseUrl}/health`).catch((err: any) => {
    throw new Error(`TikTok локалният сървър (${baseUrl}) не отговаря: ${err?.message || err}`);
  });
  if (!healthRes.ok) {
    return {
      published: false,
      error: `TikTok локалният сървър върна HTTP ${healthRes.status} на /health.`,
    };
  }
  const healthJson: any = await healthRes.json().catch(() => ({}));

  // 2. Hydrate cookies via POST /api/cookies (handles both Netscape cookies.txt and JSON cookie arrays)
  if (cookiesContent) {
    const cookieRes = await fetch(`${baseUrl}/api/cookies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cookies_content: cookiesContent }),
    });
    if (!cookieRes.ok) {
      const errTxt = await cookieRes.text().catch(() => "");
      let detail = errTxt.slice(0, 300);
      try {
        const parsed = JSON.parse(errTxt);
        detail = String(parsed.detail || parsed.error || detail);
      } catch {}
      return {
        published: false,
        error: `Невалидни TikTok cookies (${cookieRes.status}): ${detail}`,
      };
    }
  } else if (!healthJson?.hasCookies) {
    return {
      published: false,
      error: "Липсва TIKTOK_COOKIES_TXT / TIKTOK_COOKIES_BASE64 secret.",
    };
  }

  // 3. Upload MP4 via POST /api/upload-tiktok using node:http with long socket timeout
  const privacyLevel = mapPostModeToPrivacyLevel(params.postMode);
  const payload: Record<string, any> = {
    video_path: params.videoPath,
    description: params.description,
    privacy_level: privacyLevel,
    headless: params.headless !== false,
  };
  if (params.coverPath) payload.cover_path = params.coverPath;
  if (params.firstComment) payload.first_comment = params.firstComment;

  const bodyStr = JSON.stringify(payload);
  const uploadTimeoutSec = Math.max(
    60,
    Number(params.timeoutSec || process.env.TIKTOK_UPLOAD_TIMEOUT_SEC || 360),
  );
  const socketTimeoutMs = (uploadTimeoutSec + 30) * 1000;
  const targetUrl = new URL(`${baseUrl}/api/upload-tiktok`);

  const { statusCode, upJson } = await new Promise<{ statusCode: number; upJson: any }>(
    (resolve, reject) => {
      const req = http.request(
        {
          hostname: targetUrl.hostname,
          port: Number(targetUrl.port) || (targetUrl.protocol === "https:" ? 443 : 80),
          path: targetUrl.pathname,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(bodyStr, "utf-8"),
          },
          timeout: socketTimeoutMs,
        },
        (res) => {
          const chunks: Buffer[] = [];
          res.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
          res.on("end", () => {
            const raw = Buffer.concat(chunks).toString("utf-8");
            let parsed: any = {};
            try {
              parsed = JSON.parse(raw);
            } catch {
              parsed = { ok: false, error: raw.slice(0, 300) };
            }
            resolve({ statusCode: res.statusCode || 500, upJson: parsed });
          });
        },
      );
      req.on("timeout", () => {
        req.destroy(
          new Error(`Качването в TikTok превиши лимита от ${Math.round(socketTimeoutMs / 1000)}s`),
        );
      });
      req.on("error", reject);
      req.write(bodyStr);
      req.end();
    },
  );

  if (statusCode >= 200 && statusCode < 300 && upJson?.ok === true) {
    return { published: true, raw: upJson };
  }

  return {
    published: false,
    error: String(upJson?.error || upJson?.detail || `TikTok daemon HTTP ${statusCode}`),
    raw: upJson,
  };
}
