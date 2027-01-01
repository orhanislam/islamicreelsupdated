import { z } from "zod";

/**
 * NUR STUDIO — CENTRALIZED BACKEND SECURITY, VALIDATION & SECRET HYGIENE
 *
 * Provides:
 *  1. Strict Zod schemas preventing Path Traversal on job/asset IDs (`safeJobIdSchema`)
 *  2. SSRF protection with private-subnet & DNS-rebinding guards (`assertSafeExternalWebhookUrl`)
 *  3. API secret masking & lossless round-trip merge (`maskSecretKey`, `mergeMaskedSecret`)
 *  4. Optional zero-friction Studio Access Gate (`STUDIO_ACCESS_KEY` via HMAC HttpOnly cookie)
 */

export const SAFE_JOB_ID_REGEX = /^[a-zA-Z0-9_-]{1,120}$/;
export const SAFE_ASSET_ID_REGEX = /^[a-zA-Z0-9._-]{1,120}$/;

export const safeJobIdSchema = z
  .string()
  .trim()
  .min(1, "Липсва идентификатор на задачата.")
  .max(120, "Твърде дълъг идентификатор на задачата.")
  .regex(
    SAFE_JOB_ID_REGEX,
    "Невалиден идентификатор на задачата (разрешени са само букви, цифри, тире и долна черта).",
  );

export const safeAssetIdSchema = z
  .string()
  .trim()
  .min(1, "Липсва идентификатор на актива.")
  .max(120, "Твърде дълъг идентификатор на актива.")
  .refine((v) => !v.includes("..") && SAFE_ASSET_ID_REGEX.test(v), {
    message: "Невалиден идентификатор на актива (отхвърлен от Path Traversal защита).",
  });

export function assertSafeJobId(rawId: unknown, fieldName = "jobId"): string {
  const parsed = safeJobIdSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new Error(`Невалиден параметър ${fieldName}: ${parsed.error.issues[0]?.message || "отхвърлен"}`);
  }
  return parsed.data;
}

export function assertSafeAssetId(rawId: unknown, fieldName = "assetId"): string {
  const parsed = safeAssetIdSchema.safeParse(rawId);
  if (!parsed.success) {
    throw new Error(`Невалиден параметър ${fieldName}: ${parsed.error.issues[0]?.message || "отхвърлен"}`);
  }
  return parsed.data;
}

export const schedulePublishInputSchema = z.object({
  jobId: safeJobIdSchema,
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Невалидна дата (очакван формат ГГГГ-ММ-ДД)."),
  time: z
    .string()
    .trim()
    .regex(/^\d{1,2}:\d{2}$/, "Невалиден час (очакван формат ЧЧ:ММ)."),
});

export const rerenderJobInputSchema = z.object({
  id: safeJobIdSchema,
  title: z.string().trim().max(300).optional(),
  bulgarian: z.string().trim().max(8000).optional(),
  motionPalette: z
    .enum([
      "auto",
      "emerald_royal",
      "midnight_sapphire",
      "desert_amber",
      "parchment_scholar",
      "obsidian_glow",
    ])
    .optional(),
});

export const autopilotConfigUpdateSchema = z
  .object({
    enabled: z.boolean().optional(),
    scheduleTimes: z
      .array(z.string().trim().regex(/^\d{1,2}:\d{2}$/, "Невалиден час в графика (очакван формат ЧЧ:ММ)."))
      .optional(),
    prepareInAdvanceMinutes: z.number().min(0).max(240).optional(),
    videosPerRun: z.number().int().min(1).max(100).optional(),
    contentMode: z.enum(["explained_mix", "quran_only", "hadith_only"]).optional(),
    visualMode: z
      .enum([
        "sabr_stories_2d",
        "hyperframes_live",
        "kids_cinema",
        "live_tiktok_cinema",
        "meshy_blender_3d",
        "ai_cinema_film",
        "tanzil_vector",
        "motion_graphics",
        "open_higgsfield",
        "ai_3d_animated",
        "pexels_broll",
        "google_flow_clips",
      ])
      .optional(),
    motionPalette: z
      .enum([
        "auto",
        "emerald_royal",
        "midnight_sapphire",
        "desert_amber",
        "parchment_scholar",
        "obsidian_glow",
      ])
      .optional(),
    kidsCinemaStyle: z
      .enum([
        "painterly_ghibli",
        "storybook_cartoon_saloon",
        "stylized_3d_pixar",
        "flat_vector_safideen",
        "sabr_3d_diorama",
        "safideen_velvet_gold",
        "auto_live_rotate",
      ])
      .optional(),
    kidsCinemaCharacters: z.enum(["none", "faceless_silhouettes", "shaykh_3d_halal"]).optional(),
    aiQualityTier: z.enum(["CARBON_ORCHESTRATOR", "MAX_FREE_NO_EXTRA", "ULTRA_PAID_PRO"]).optional(),
    kidsCinemaMigrated: z.boolean().optional(),
    shaykh3dEngineMigrated: z.boolean().optional(),
    pure2dSabrEngineMigrated: z.boolean().optional(),
    autoDownloadOnOpen: z.boolean().optional(),
    webhookUrl: z.string().trim().max(1000).optional(),
    uploadPostEnabled: z.boolean().optional(),
    requireApprovalBeforeUpload: z.boolean().optional(),
    uploadPostApiKey: z.string().max(400).optional(),
    uploadPostUser: z.string().trim().max(120).optional(),
    uploadPostPlatforms: z.array(z.enum(["tiktok", "instagram", "youtube"])).max(3).optional(),
    tiktokPostMode: z.enum(["SELF_ONLY", "DIRECT_POST", "MEDIA_UPLOAD"]).optional(),
  })
  .passthrough();

export const halalProductScriptInputSchema = z.object({
  categoryId: z.enum(["musk_attar", "orthopedic_rug", "gift_box", "modest_apparel"]),
  productName: z.string().trim().max(200),
  priceBgn: z.string().trim().max(60),
  keyBenefit: z.string().trim().max(500),
  storeName: z.string().trim().max(120).optional(),
});

export const halalProductRenderInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  scriptText: z.string().trim().min(10).max(4000),
  caption: z.string().max(3000),
  pinnedComment: z.string().max(1200),
  uploadedClipId: z
    .string()
    .trim()
    .max(160)
    .optional(),
  videoBase64: z.string().max(72 * 1024 * 1024).optional(),
  fileName: z.string().trim().max(200).optional(),
});

export const makeWebhookInputSchema = z.object({
  title: z.string().trim().min(1).max(300),
  slides: z
    .array(z.string().min(16).max(22 * 1024 * 1024))
    .min(1, "Необходим е поне 1 слайд.")
    .max(15, "Максимум 15 слайда на карусел."),
  webhookUrl: z.string().trim().max(1000).optional(),
});

export const meshyConfigInputSchema = z.object({
  apiKey: z.string().trim().max(400).optional(),
  clear: z.boolean().optional(),
});

export const openHiggsfieldConfigInputSchema = z.object({
  apiKey: z.string().trim().max(400).optional(),
  apiSecret: z.string().trim().max(400).optional(),
  apiBaseUrl: z.string().trim().max(500).optional(),
  falKey: z.string().trim().max(400).optional(),
});

export function escapeHtml(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ============================================================================
// SECRET MASKING & ROUND-TRIP PRESERVATION
// ============================================================================

const MASK_PREFIX = "••••••••••••••••";

export function isMaskedSecret(value: unknown): boolean {
  return typeof value === "string" && value.includes("••••");
}

/**
 * Masks sensitive API keys before sending configuration objects to the browser.
 * Preserves only the last 4 characters for visual verification while keeping length >= 20
 * so client-side presence checks remain accurate.
 */
export function maskSecretKey(rawSecret: string | undefined | null): string {
  const trimmed = String(rawSecret || "").trim();
  if (!trimmed) return "";
  if (isMaskedSecret(trimmed)) return trimmed;
  if (trimmed.length <= 8) return MASK_PREFIX;
  return `${MASK_PREFIX}${trimmed.slice(-4)}`;
}

/**
 * Safely merges an incoming secret from client settings update:
 * - `undefined` or masked placeholder (`••••1234`) -> keeps `existingSecret` untouched
 * - `""` (explicitly cleared by user) -> clears secret to `""`
 * - non-masked new string -> updates to new secret
 */
export function mergeMaskedSecret(
  incomingValue: string | undefined,
  existingSecret: string,
): string {
  if (incomingValue === undefined) return existingSecret;
  const trimmed = incomingValue.trim();
  if (isMaskedSecret(trimmed)) return existingSecret;
  return trimmed;
}

// ============================================================================
// AES-256-GCM AT-REST SECRET VAULT (TIKTOK COOKIES & SENSITIVE TOKENS)
// ============================================================================

const ENCRYPTED_SECRET_PREFIX = "ENCv1:";

let warnedDefaultVaultPassphrase = false;

function resolveVaultPassphrase(explicitPassphrase?: string): string {
  const explicit = String(explicitPassphrase || "").trim();
  if (explicit.length >= 6) return explicit;
  if (typeof process !== "undefined") {
    const salt = String(process.env?.STUDIO_SECRET_SALT || "").trim();
    if (salt.length >= 6) return salt;
    const gate = String(process.env?.STUDIO_ACCESS_KEY || "").trim();
    if (gate.length >= 6) return gate;
    if (process.env?.NODE_ENV === "production" && !warnedDefaultVaultPassphrase) {
      warnedDefaultVaultPassphrase = true;
      console.warn(
        "[api-security] ⚠️ Neither STUDIO_SECRET_SALT nor STUDIO_ACCESS_KEY is configured in production; falling back to default at-rest encryption passphrase. Set STUDIO_SECRET_SALT in .env!",
      );
    }
  }
  return "nur-studio-local-vault-v4-default-key";
}

export function isEncryptedSecretEnvelope(raw: unknown): boolean {
  return typeof raw === "string" && raw.trim().startsWith(ENCRYPTED_SECRET_PREFIX);
}

export async function encryptStudioSecretAtRest(
  plaintext: string,
  explicitPassphrase?: string,
): Promise<string> {
  const raw = String(plaintext ?? "");
  if (!raw) return "";
  if (isEncryptedSecretEnvelope(raw)) return raw.trim();

  const crypto = await import("node:crypto");
  const passphrase = resolveVaultPassphrase(explicitPassphrase);
  const salt = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const key = crypto.scryptSync(passphrase, salt, 32);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(raw, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${ENCRYPTED_SECRET_PREFIX}${salt.toString("hex")}:${iv.toString("hex")}:${authTag.toString(
    "hex",
  )}:${encrypted.toString("hex")}`;
}

export async function decryptStudioSecretAtRest(
  storedPayload: string,
  explicitPassphrase?: string,
): Promise<string> {
  const trimmed = String(storedPayload ?? "").trim();
  if (!trimmed) return "";
  if (!trimmed.startsWith(ENCRYPTED_SECRET_PREFIX)) {
    // Transparent backward-compatibility with legacy plaintext secrets
    return storedPayload;
  }

  const body = trimmed.slice(ENCRYPTED_SECRET_PREFIX.length);
  const parts = body.split(":");
  if (parts.length !== 4) {
    throw new Error("Невалиден формат на криптирания секретен плик (ENCv1).");
  }
  const [saltHex, ivHex, tagHex, cipherHex] = parts;
  const crypto = await import("node:crypto");
  const passphrase = resolveVaultPassphrase(explicitPassphrase);
  const salt = Buffer.from(saltHex, "hex");
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(tagHex, "hex");
  const ciphertext = Buffer.from(cipherHex, "hex");
  if (salt.length !== 16 || iv.length !== 12 || authTag.length !== 16) {
    throw new Error("Повредени криптографски параметри в ENCv1 плика.");
  }

  const key = crypto.scryptSync(passphrase, salt, 32);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString("utf8");
}

// ============================================================================
// SSRF PROTECTION FOR OUTBOUND WEBHOOKS
// ============================================================================

export function isPrivateOrReservedIp(ipRaw: string): boolean {
  const ip = ipRaw.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!ip) return true;

  // IPv6 loopback, unspecified, link-local, unique-local, IPv4-mapped
  if (
    ip === "::1" ||
    ip === "::" ||
    ip.startsWith("fe80:") ||
    ip.startsWith("fc") ||
    ip.startsWith("fd")
  ) {
    return true;
  }
  if (ip.startsWith("::ffff:")) {
    return isPrivateOrReservedIp(ip.slice(7));
  }

  // IPv4 check
  const ipv4Match = ip.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // Cloud metadata 169.254.169.254
    if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918
    if (a === 192 && b === 168) return true; // RFC1918
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // Multicast / reserved
  }

  return false;
}

export async function assertSafeExternalWebhookUrl(
  rawUrl: string,
  options?: { skipDnsLookup?: boolean },
): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(String(rawUrl || "").trim());
  } catch {
    throw new Error("Невалиден формат на Webhook URL адреса.");
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Webhook URL адресът трябва да използва HTTPS или HTTP протокол.");
  }

  const host = parsed.hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "metadata.google.internal"
  ) {
    throw new Error("Локални и вътрешни хостове не са разрешени за външен Webhook (SSRF защита).");
  }

  if (isPrivateOrReservedIp(host)) {
    throw new Error("Частни и резервирани IP адреси не са разрешени за външен Webhook (SSRF защита).");
  }

  if (!options?.skipDnsLookup) {
    try {
      const dns = await import("node:dns/promises");
      const records = await dns.lookup(host, { all: true });
      for (const rec of records) {
        if (isPrivateOrReservedIp(rec.address)) {
          throw new Error(
            "Домейнът на Webhook URL сочи към вътрешен/частен IP адрес и беше блокиран (SSRF защита).",
          );
        }
      }
    } catch (err: any) {
      if (String(err?.message || "").includes("SSRF защита")) {
        throw err;
      }
      // Allow transient DNS offline state in isolated test environments to fail naturally on fetch
    }
  }

  return parsed;
}

// ============================================================================
// OPTIONAL STUDIO ACCESS GATE (ACTIVE ONLY WHEN STUDIO_ACCESS_KEY IS SET)
// ============================================================================

export const STUDIO_SESSION_COOKIE = "nur_studio_session";
export const DEFAULT_STUDIO_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const DEFAULT_SECURITY_HEADERS: Readonly<Record<string, string>> = Object.freeze({
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "Content-Security-Policy":
    "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'",
});

export function applySecurityHeaders(
  response: Response,
  options?: { isHttps?: boolean; requestId?: string; durationMs?: number },
): Response {
  const isHfSpace = Boolean(
    typeof process !== "undefined" && (process.env?.SPACE_ID || process.env?.SPACE_HOST),
  );
  const extraHeaders: Array<[string, string]> = Object.entries(DEFAULT_SECURITY_HEADERS)
    .filter(([key]) => !(isHfSpace && key === "X-Frame-Options"))
    .map(([key, val]) =>
      isHfSpace && key === "Content-Security-Policy"
        ? [
            key,
            "frame-ancestors 'self' https://huggingface.co https://*.hf.space; base-uri 'self'; form-action 'self'; object-src 'none'",
          ]
        : [key, val],
    );
  if (options?.isHttps) {
    extraHeaders.push(["Strict-Transport-Security", "max-age=31536000; includeSubDomains"]);
  }
  if (options?.requestId) {
    extraHeaders.push(["X-Request-Id", options.requestId]);
  }
  if (typeof options?.durationMs === "number" && Number.isFinite(options.durationMs)) {
    extraHeaders.push(["Server-Timing", `app;dur=${Math.max(0, options.durationMs).toFixed(1)}`]);
  }
  try {
    for (const [key, val] of extraHeaders) {
      if (!response.headers.has(key)) {
        response.headers.set(key, val);
      }
    }
    return response;
  } catch {
    const headers = new Headers(response.headers);
    for (const [key, val] of extraHeaders) {
      if (!headers.has(key)) {
        headers.set(key, val);
      }
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
}

// ============================================================================
// MAGIC-BYTE BINARY SIGNATURE INSPECTOR FOR STREAMING UPLOADS
// ============================================================================

export type StudioUploadMediaKind = "audio" | "image" | "video" | "model";

export function detectMediaMagicBytes(
  head: Uint8Array,
): { kind: StudioUploadMediaKind; mimeType: string } | null {
  if (!head || head.byteLength < 4) return null;

  // Binary glTF 2.0 (.glb): "glTF" (67 6C 54 46) + version 2 (02 00 00 00)
  if (
    head.byteLength >= 12 &&
    head[0] === 0x67 &&
    head[1] === 0x6c &&
    head[2] === 0x54 &&
    head[3] === 0x46
  ) {
    return { kind: "model", mimeType: "model/gltf-binary" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    head.byteLength >= 8 &&
    head[0] === 0x89 &&
    head[1] === 0x50 &&
    head[2] === 0x4e &&
    head[3] === 0x47
  ) {
    return { kind: "image", mimeType: "image/png" };
  }

  // JPEG: FF D8 FF
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    return { kind: "image", mimeType: "image/jpeg" };
  }

  // RIFF container: WEBP or WAVE
  if (
    head.byteLength >= 12 &&
    head[0] === 0x52 &&
    head[1] === 0x49 &&
    head[2] === 0x46 &&
    head[3] === 0x46
  ) {
    const sub = String.fromCharCode(head[8], head[9], head[10], head[11]);
    if (sub === "WEBP") return { kind: "image", mimeType: "image/webp" };
    if (sub === "WAVE") return { kind: "audio", mimeType: "audio/wav" };
  }

  // Ogg container (OggS)
  if (head[0] === 0x4f && head[1] === 0x67 && head[2] === 0x67 && head[3] === 0x53) {
    return { kind: "audio", mimeType: "audio/ogg" };
  }

  // MP3: ID3v2 ("ID3") or MPEG frame sync (FF FB / FF F3 / FF F2 / FF E3 / FF FA)
  if (
    (head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33) ||
    (head[0] === 0xff && (head[1] & 0xe0) === 0xe0 && (head[1] & 0x06) !== 0x00)
  ) {
    return { kind: "audio", mimeType: "audio/mpeg" };
  }

  // WebM / Matroska EBML: 1A 45 DF A3
  if (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) {
    return { kind: "video", mimeType: "video/webm" };
  }

  // ISO BMFF / MP4 / MOV / M4A (`ftyp`, `moov`, `mdat`, `wide`, `free`)
  if (head.byteLength >= 8) {
    const boxType = String.fromCharCode(head[4], head[5], head[6], head[7]);
    if (boxType === "ftyp" && head.byteLength >= 12) {
      const majorBrand = String.fromCharCode(head[8], head[9], head[10], head[11]);
      if (majorBrand === "M4A " || majorBrand === "M4B ") {
        return { kind: "audio", mimeType: "audio/mp4" };
      }
      if (majorBrand === "qt  ") {
        return { kind: "video", mimeType: "video/quicktime" };
      }
      return { kind: "video", mimeType: "video/mp4" };
    }
    if (boxType === "moov" || boxType === "mdat" || boxType === "wide" || boxType === "free") {
      return { kind: "video", mimeType: "video/mp4" };
    }
  }

  return null;
}

// ============================================================================
// BRUTE-FORCE SLIDING-WINDOW RATE LIMITER FOR /api/studio-auth
// ============================================================================

const AUTH_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const AUTH_MAX_FAILURES = 8;
const AUTH_GLOBAL_MAX_FAILURES = 40;
const MAX_TRACKED_IPS = 1000;
const authFailureTimestampsByIp = new Map<string, number[]>();

function isLoopbackIpValue(ip: string): boolean {
  const low = ip.trim().toLowerCase().replace(/^\[|\]$/g, "");
  return (
    low === "local" ||
    low === "localhost" ||
    low === "127.0.0.1" ||
    low === "::1" ||
    low === "::ffff:127.0.0.1" ||
    low.startsWith("127.")
  );
}

export function getClientIpFromRequest(request: Request): string {
  let reqHost = "";
  try {
    reqHost = new URL(request.url).hostname.toLowerCase();
  } catch {
    reqHost = "";
  }
  const isLoopbackRequest = reqHost === "localhost" || reqHost === "127.0.0.1" || reqHost === "::1";

  const sanitizeCandidate = (raw: string): string => {
    const cleaned = raw.trim().slice(0, 80);
    if (!cleaned) return "";
    if (!isLoopbackRequest && isLoopbackIpValue(cleaned)) {
      return "spoofed-loopback";
    }
    return cleaned;
  };

  // Only trust CF-Connecting-IP when Cloudflare actually stamped CF-Ray (prevents trivial header spoofing)
  const cfIp = (request.headers.get("cf-connecting-ip") || "").trim();
  const cfRay = (request.headers.get("cf-ray") || "").trim();
  if (cfIp && (cfRay || process.env?.TRUST_CF_HEADER === "1")) {
    return sanitizeCandidate(cfIp) || "unknown";
  }

  const realIp = (request.headers.get("x-real-ip") || "").trim();
  if (realIp) {
    return sanitizeCandidate(realIp) || "unknown";
  }

  // Use the rightmost X-Forwarded-For entry (appended by the edge proxy, not the client-spoofable leftmost value)
  const xffRaw = request.headers.get("x-forwarded-for") || "";
  if (xffRaw.trim()) {
    const hops = xffRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const rightmost = hops[hops.length - 1] || "";
    if (rightmost) {
      return sanitizeCandidate(rightmost) || "unknown";
    }
  }

  return isLoopbackRequest ? "local" : "unknown";
}

function pruneWindow(ip: string, nowMs: number): number[] {
  const existing = authFailureTimestampsByIp.get(ip);
  if (!existing || existing.length === 0) return [];
  const fresh = existing.filter((ts) => nowMs - ts < AUTH_WINDOW_MS);
  if (fresh.length === 0) {
    authFailureTimestampsByIp.delete(ip);
  } else if (fresh.length !== existing.length) {
    authFailureTimestampsByIp.set(ip, fresh);
  }
  return fresh;
}

export function checkStudioAuthRateLimit(
  clientIp: string,
  nowMs = Date.now(),
): { allowed: boolean; retryAfterSec: number; remainingAttempts: number } {
  const key = String(clientIp || "local").trim() || "local";
  const recent = pruneWindow(key, nowMs);
  if (recent.length >= AUTH_MAX_FAILURES) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((AUTH_WINDOW_MS - (nowMs - oldest)) / 1000));
    return {
      allowed: false,
      retryAfterSec,
      remainingAttempts: 0,
    };
  }

  // Global sliding-window ceiling across distinct IPs to defeat header-spoofed IP rotation
  let globalRecentCount = 0;
  let globalOldest = nowMs;
  for (const [trackedIp] of authFailureTimestampsByIp) {
    const fresh = pruneWindow(trackedIp, nowMs);
    globalRecentCount += fresh.length;
    if (fresh.length > 0 && fresh[0] < globalOldest) {
      globalOldest = fresh[0];
    }
  }
  if (globalRecentCount >= AUTH_GLOBAL_MAX_FAILURES) {
    const retryAfterSec = Math.max(1, Math.ceil((AUTH_WINDOW_MS - (nowMs - globalOldest)) / 1000));
    return {
      allowed: false,
      retryAfterSec,
      remainingAttempts: 0,
    };
  }

  return {
    allowed: true,
    retryAfterSec: 0,
    remainingAttempts: Math.max(0, AUTH_MAX_FAILURES - recent.length),
  };
}

export function recordStudioAuthFailure(clientIp: string, nowMs = Date.now()): void {
  const key = String(clientIp || "local").trim() || "local";
  const recent = pruneWindow(key, nowMs);
  recent.push(nowMs);
  authFailureTimestampsByIp.set(key, recent);

  if (authFailureTimestampsByIp.size > MAX_TRACKED_IPS) {
    const oldestIp = authFailureTimestampsByIp.keys().next().value;
    if (oldestIp && oldestIp !== key) {
      authFailureTimestampsByIp.delete(oldestIp);
    }
  }
}

export function resetStudioAuthRateLimit(clientIp?: string): void {
  if (!clientIp) {
    authFailureTimestampsByIp.clear();
    return;
  }
  authFailureTimestampsByIp.delete(String(clientIp).trim() || "local");
}

// ============================================================================
// PUBLIC API & MEDIA STREAMING SLIDING-WINDOW BURST GUARD
// ============================================================================

const PUBLIC_WINDOW_MS = 60 * 1000; // 60 seconds
const PUBLIC_LIMITS: Record<"api" | "download" | "rpc", number> = {
  api: 180,
  download: 120,
  rpc: 150,
};
const publicHitsByBucketAndIp = new Map<string, number[]>();

export function checkPublicApiRateLimit(
  clientIp: string,
  bucket: "api" | "download" | "rpc" = "api",
  nowMs = Date.now(),
): { allowed: boolean; retryAfterSec: number; remaining: number } {
  const ip = String(clientIp || "local").trim() || "local";
  if (ip === "local" || ip === "127.0.0.1" || ip === "::1") {
    return { allowed: true, retryAfterSec: 0, remaining: PUBLIC_LIMITS[bucket] };
  }
  const mapKey = `${bucket}:${ip}`;
  const maxHits = PUBLIC_LIMITS[bucket];
  const existing = publicHitsByBucketAndIp.get(mapKey) || [];
  const fresh = existing.filter((ts) => nowMs - ts < PUBLIC_WINDOW_MS);

  if (fresh.length >= maxHits) {
    publicHitsByBucketAndIp.set(mapKey, fresh);
    const oldest = fresh[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((PUBLIC_WINDOW_MS - (nowMs - oldest)) / 1000));
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  fresh.push(nowMs);
  publicHitsByBucketAndIp.set(mapKey, fresh);
  if (publicHitsByBucketAndIp.size > MAX_TRACKED_IPS * 2) {
    const oldestKey = publicHitsByBucketAndIp.keys().next().value;
    if (oldestKey && oldestKey !== mapKey) {
      publicHitsByBucketAndIp.delete(oldestKey);
    }
  }

  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, maxHits - fresh.length),
  };
}

export function resetPublicApiRateLimit(clientIp?: string): void {
  if (!clientIp) {
    publicHitsByBucketAndIp.clear();
    return;
  }
  const ip = String(clientIp).trim() || "local";
  publicHitsByBucketAndIp.delete(`api:${ip}`);
  publicHitsByBucketAndIp.delete(`download:${ip}`);
  publicHitsByBucketAndIp.delete(`rpc:${ip}`);
}

function getConfiguredStudioKey(): string {
  if (typeof process === "undefined") return "";
  return String(process.env?.STUDIO_ACCESS_KEY || "").trim();
}

export function isStudioAccessGateEnabled(): boolean {
  return getConfiguredStudioKey().length >= 6;
}

export async function createStudioSessionToken(
  accessKey: string,
  options?: { ttlMs?: number; nowMs?: number },
): Promise<string> {
  const crypto = await import("node:crypto");
  const nowMs = options?.nowMs ?? Date.now();
  const ttlMs = Math.max(1000, options?.ttlMs ?? DEFAULT_STUDIO_SESSION_TTL_MS);
  const expiresAtMs = Math.floor(nowMs + ttlMs);
  const nonce = crypto.randomBytes(8).toString("hex");
  const sig = crypto
    .createHmac("sha256", accessKey)
    .update(`nur-studio-admin-v2:${expiresAtMs}:${nonce}`)
    .digest("hex");
  return `v2.${expiresAtMs}.${nonce}.${sig}`;
}

export async function verifyStudioSessionToken(
  token: string,
  accessKey: string,
  nowMs = Date.now(),
): Promise<boolean> {
  if (!token || !accessKey) return false;
  const parts = String(token).trim().split(".");
  if (parts.length !== 4 || parts[0] !== "v2") return false;
  const [, expStr, nonce, sig] = parts;
  if (!/^\d{10,16}$/.test(expStr) || !/^[a-f0-9]{16}$/i.test(nonce) || !/^[a-f0-9]{64}$/i.test(sig)) {
    return false;
  }
  const expiresAtMs = Number(expStr);
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs) {
    return false;
  }
  const crypto = await import("node:crypto");
  const expectedSig = crypto
    .createHmac("sha256", accessKey)
    .update(`nur-studio-admin-v2:${expiresAtMs}:${nonce}`)
    .digest("hex");
  const a = Buffer.from(sig.toLowerCase(), "utf8");
  const b = Buffer.from(expectedSig.toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function parseCookiesHeader(cookieHeader: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k) {
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

export function isPubliclyAccessiblePath(pathname: string): boolean {
  if (
    pathname === "/" ||
    pathname === "/api/health" ||
    pathname === "/api/public/videos" ||
    pathname.startsWith("/api/public/videos/") ||
    pathname.startsWith("/api/public/slide/") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname === "/api/video-sitemap.xml" ||
    pathname === "/api/studio-auth" ||
    pathname === "/api/studio-logout" ||
    pathname.startsWith("/videos") ||
    pathname.startsWith("/api/thumbnail/") ||
    pathname.startsWith("/api/download/") ||
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/fonts/") ||
    pathname.startsWith("/tiktok_images/") ||
    pathname === "/manifest.webmanifest" ||
    pathname.startsWith("/icon") ||
    pathname.startsWith("/favicon")
  ) {
    return true;
  }
  return false;
}

/**
 * Protects cookie-authenticated state-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`)
 * against Cross-Site Request Forgery (CSRF) while allowing CLI Bearer/x-studio-key calls.
 */
export function verifySameOriginMutation(request: Request): { ok: boolean; reason?: string } {
  const method = (request.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return { ok: true };
  }

  // Explicit programmatic API key headers are immune to browser cookie CSRF
  const authHeader = request.headers.get("authorization") || "";
  if (
    authHeader.toLowerCase().startsWith("bearer ") ||
    Boolean((request.headers.get("x-studio-key") || "").trim())
  ) {
    return { ok: true };
  }

  const secFetchSite = (request.headers.get("sec-fetch-site") || "").trim().toLowerCase();
  if (secFetchSite === "cross-site") {
    return { ok: false, reason: "Cross-site mutation blocked (Sec-Fetch-Site CSRF guard)." };
  }

  const fwdHost = (request.headers.get("x-forwarded-host") || "")
    .split(",")[0]
    ?.trim()
    .toLowerCase();
  const hostHeader = (request.headers.get("host") || "").trim().toLowerCase();
  const urlHost = new URL(request.url).host.toLowerCase();
  const allowedHosts = new Set([fwdHost, hostHeader, urlHost].filter(Boolean));

  const originHeader = (request.headers.get("origin") || "").trim();
  if (originHeader) {
    if (originHeader === "null") {
      return { ok: false, reason: "Opaque null Origin blocked (CSRF guard)." };
    }
    try {
      const originHost = new URL(originHeader).host.toLowerCase();
      if (allowedHosts.size > 0 && !allowedHosts.has(originHost)) {
        return {
          ok: false,
          reason: `Cross-origin mutation from "${originHost}" blocked (CSRF guard).`,
        };
      }
    } catch {
      return { ok: false, reason: "Malformed Origin header blocked (CSRF guard)." };
    }
    return { ok: true };
  }

  // Fallback defense-in-depth when Origin & Sec-Fetch-Site are absent: verify Referer host if present
  const refererHeader = (request.headers.get("referer") || "").trim();
  if (refererHeader) {
    try {
      const refHost = new URL(refererHeader).host.toLowerCase();
      if (allowedHosts.size > 0 && !allowedHosts.has(refHost)) {
        return {
          ok: false,
          reason: `Cross-origin Referer "${refHost}" blocked (CSRF guard).`,
        };
      }
    } catch {
      return { ok: false, reason: "Malformed Referer header blocked (CSRF guard)." };
    }
  }

  return { ok: true };
}

export function isSafeLogoutRequest(request: Request): boolean {
  const secFetchSite = (request.headers.get("sec-fetch-site") || "").trim().toLowerCase();
  const secFetchDest = (request.headers.get("sec-fetch-dest") || "").trim().toLowerCase();
  if (secFetchSite === "cross-site") return false;
  if (secFetchDest === "image" || secFetchDest === "script" || secFetchDest === "iframe") {
    return false;
  }
  return true;
}

export async function verifyStudioRequestAccess(request: Request): Promise<boolean> {
  const configuredKey = getConfiguredStudioKey();
  if (configuredKey.length < 6) return true;

  const url = new URL(request.url);
  // Allow ONLY in-process synthetic loopback ticks (never external HTTP requests carrying Host/proxy headers)
  const hasNetworkOrProxyHeader =
    request.headers.has("host") ||
    request.headers.has("x-forwarded-for") ||
    request.headers.has("x-forwarded-host") ||
    request.headers.has("x-forwarded-proto") ||
    request.headers.has("cf-connecting-ip") ||
    request.headers.has("x-real-ip") ||
    request.headers.has("forwarded");
  if (
    !hasNetworkOrProxyHeader &&
    (url.hostname === "127.0.0.1" || url.hostname === "localhost") &&
    url.pathname === "/api/autopilot-bootstrap"
  ) {
    return true;
  }

  if (isPubliclyAccessiblePath(url.pathname)) {
    return true;
  }

  const crypto = await import("node:crypto");

  // 1. Check Authorization: Bearer <key> or x-studio-key header
  const authHeader = request.headers.get("authorization") || "";
  const headerKey =
    (authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "") ||
    (request.headers.get("x-studio-key") || "").trim();

  if (headerKey) {
    const a = Buffer.from(headerKey, "utf8");
    const b = Buffer.from(configuredKey, "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return true;
  }

  // 2. Check signed v2 HttpOnly session cookie with TTL expiration
  const cookies = parseCookiesHeader(request.headers.get("cookie"));
  const cookieVal = cookies[STUDIO_SESSION_COOKIE] || "";
  if (cookieVal && (await verifyStudioSessionToken(cookieVal, configuredKey))) {
    return true;
  }

  return false;
}

export function renderStudioLoginHtml(errorMsg?: string): string {
  return `<!DOCTYPE html>
<html lang="bg" class="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Nur Studio — Защитен Достъп</title>
  <style>
    body { margin:0; min-height:100vh; display:grid; place-items:center; background:#050914; color:#f8fafc; font-family:system-ui,-apple-system,sans-serif; padding:16px; }
    .card { width:100%; max-width:400px; background:#0b1222; border:1px solid rgba(245,199,107,0.3); border-radius:20px; padding:28px; box-shadow:0 24px 60px rgba(0,0,0,0.6); }
    .logo { width:44px; height:44px; border-radius:999px; background:#10b981; color:#022c22; display:grid; place-items:center; font-size:24px; font-weight:700; margin-bottom:14px; }
    h1 { margin:0 0 6px; font-size:20px; color:#fde68a; }
    p { margin:0 0 18px; font-size:13px; color:#94a3b8; line-height:1.5; }
    input { width:100%; box-sizing:border-box; padding:11px 14px; border-radius:10px; border:1px solid #1e293b; background:#050914; color:#fff; font-size:14px; margin-bottom:12px; }
    button { width:100%; padding:11px 14px; border-radius:10px; border:0; background:linear-gradient(90deg,#f59e0b,#10b981); color:#050914; font-weight:800; font-size:14px; cursor:pointer; }
    .err { background:rgba(239,68,68,0.15); border:1px solid rgba(239,68,68,0.4); color:#fca5a5; padding:8px 12px; border-radius:8px; font-size:12px; margin-bottom:12px; }
  </style>
</head>
<body>
  <form class="card" method="POST" action="/api/studio-auth">
    <div class="logo">ن</div>
    <h1>Nur Studio — Административен Вход</h1>
    <p>Въведете вашия <code>STUDIO_ACCESS_KEY</code> за достъп до студийния панел.</p>
    ${errorMsg ? `<div class="err">${escapeHtml(errorMsg)}</div>` : ""}
    <input type="password" name="key" placeholder="Ключ за достъп..." required autofocus />
    <button type="submit">Вход в Студиото</button>
  </form>
</body>
</html>`;
}
