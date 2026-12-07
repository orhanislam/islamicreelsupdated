/**
 * Open-Higgsfield Server Functions & Platform API Bridge
 *
 * Ports `wide-trace/open-higgsfield` (`src/generation/platform.ts`, `credentials.ts`,
 * `actions.ts`) to TanStack Start `createServerFn` endpoints with:
 * - Exact Higgsfield Platform auth (`Authorization: Key <id>:<secret>`)
 * - Submit (`POST /{model}`) & batched status poll (`GET /requests/{id}/status`)
 * - Optional `fal.ai` provider routing when `FAL_KEY` is configured
 * - Zero-friction instant faceless keyframe generation via `GEMINI_API_KEY` (`src/lib/gemini.ts`)
 *   whenever Higgsfield API credentials are not configured yet (or Nano Banana 2 is selected)
 * - Persistent local gallery JSON at `os.homedir()/.islamicreels_jobs/open_higgsfield_gallery.json`
 * - Strict SSR safety: all Node built-in modules are dynamically imported inside server helpers.
 */

import { createServerFn } from "@tanstack/react-start";
import {
  assertSafeAssetId,
  assertSafeExternalWebhookUrl,
  isMaskedSecret,
  maskSecretKey,
  mergeMaskedSecret,
  openHiggsfieldConfigInputSchema,
} from "./api-security";
import { mutateCollectionJson, readCollectionJson, withCollectionLock } from "./studio-db";
import { emitStudioEvent } from "./studio-events";
import { getStudioDataDir, getStudioFilePath, getStudioSubdirPath } from "./studio-storage";
import {
  buildSalafiHalalAnimationPrompt,
  getOpenHiggsfieldModel,
  parseOpenHiggsfieldSettings,
  toPlatformRequest,
  validateSalafiPromptCompliance,
  type OpenHiggsfieldGenerationPlane,
  type OpenHiggsfieldMediaItem,
  type OpenHiggsfieldMediaRole,
  type OpenHiggsfieldProvider,
  type OpenHiggsfieldSettingsMap,
  type OpenHiggsfieldSurface,
  type SalafiHalalPromptOptions,
} from "./open-higgsfield-models";

const DEFAULT_HIGGSFIELD_BASE_URL = "https://platform.higgsfield.ai";
const MODEL_ID_PATTERN = /^[a-z0-9][a-z0-9._/-]*$/i;
const MAX_GALLERY_ITEMS = 80;

export type OpenHiggsfieldRunStatus = "queued" | "running" | "completed" | "failed" | "canceled";

export interface OpenHiggsfieldGalleryItem {
  id: string;
  requestId: string;
  surface: OpenHiggsfieldSurface;
  modelId: string;
  modelLabel: string;
  providerUsed: OpenHiggsfieldProvider | "gemini-fallback";
  originalPrompt: string;
  finalHalalPrompt: string;
  negativePrompt: string;
  isSymbolicOnly: boolean;
  sacredTriggers: string[];
  aspectRatio: string;
  settings: OpenHiggsfieldSettingsMap;
  status: OpenHiggsfieldRunStatus;
  mediaUrls: string[];
  localMediaPaths?: string[];
  falStatusUrl?: string;
  falResponseUrl?: string;
  mimeType?: string;
  error?: string;
  fallbackNote?: string;
  favorite?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface OpenHiggsfieldConfigStatus {
  higgsfieldConfigured: boolean;
  higgsfieldSource: "env" | "saved" | "none";
  higgsfieldKeyPreview: string;
  apiBaseUrl: string;
  falConfigured: boolean;
  geminiConfigured: boolean;
  activeProviderSummary: string;
}

export interface StoredOpenHiggsfieldConfig {
  higgsfieldApiKey?: string; // stored as "id:secret"
  apiBaseUrl?: string;
  falKey?: string;
  updatedAt?: number;
}

export interface SubmitOpenHiggsfieldInput {
  modelId: string;
  prompt: string;
  settings?: OpenHiggsfieldSettingsMap;
  media?: Partial<Record<OpenHiggsfieldMediaRole, OpenHiggsfieldMediaItem[]>>;
  halalOptions?: SalafiHalalPromptOptions;
  /** Optional transient credentials from UI form (never persisted unless explicitly saved) */
  transientApiKey?: string;
  transientApiSecret?: string;
  transientBaseUrl?: string;
  allowGeminiFallback?: boolean;
}

export interface PollStatusResultItem {
  id: string;
  requestId: string;
  status: OpenHiggsfieldRunStatus;
  mediaUrls?: string[];
  error?: string;
  item?: OpenHiggsfieldGalleryItem;
}

// ============================================================================
// 1. EXACT `wide-trace/open-higgsfield` CREDENTIAL & PLATFORM CLIENT HELPERS
// ============================================================================

export function normalizeHiggsfieldKeyPair(
  keyOrCombined: string,
  optionalSecret?: string,
): string {
  const trimmedKey = (keyOrCombined || "").trim();
  const trimmedSecret = (optionalSecret || "").trim();
  const combined =
    trimmedSecret && !trimmedKey.includes(":")
      ? `${trimmedKey}:${trimmedSecret}`
      : trimmedKey;

  const colon = combined.indexOf(":");
  if (colon <= 0 || colon === combined.length - 1) {
    throw new Error("Higgsfield API ключът трябва да е във формат id:secret (HIGGSFIELD_API_KEY + HIGGSFIELD_API_SECRET).");
  }
  return combined;
}

export function toHiggsfieldAuthorizationHeader(apiKeyPair: string): string {
  return `Key ${normalizeHiggsfieldKeyPair(apiKeyPair)}`;
}

export function isValidPlatformModelPath(modelPath: string): boolean {
  return MODEL_ID_PATTERN.test(modelPath) && !modelPath.includes("..");
}

function maskSecret(raw: string): string {
  if (!raw) return "";
  const idPart = raw.includes(":") ? raw.split(":")[0]! : raw;
  if (idPart.length <= 6) return `${idPart.slice(0, 2)}***:****`;
  return `${idPart.slice(0, 4)}…${idPart.slice(-3)}:****`;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function stringField(value: Record<string, unknown>, key: string): string | undefined {
  const field = value[key];
  return typeof field === "string" ? field : undefined;
}

async function readJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export class OpenHiggsfieldPlatformError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    const detail = asRecord(body).detail ?? asRecord(body).message ?? asRecord(body).error;
    super(typeof detail === "string" && detail ? detail : `Platform request failed (${status})`);
    this.name = "OpenHiggsfieldPlatformError";
    this.status = status;
    this.body = body;
  }
}

export type PlatformQueuedGeneration = {
  status: string;
  requestId: string;
  statusUrl: string;
  cancelUrl: string;
};

export type PlatformGenerationStatus = {
  status: string;
  requestId: string;
  images?: Array<{ url: string }>;
  video?: { url: string };
  error?: unknown;
};

/**
 * Exact client port of `wide-trace/open-higgsfield/src/generation/platform.ts`.
 * - Auth: `Authorization: Key id:secret`
 * - Submit: `POST /{modelPath}`
 * - Poll: `GET /requests/{requestId}/status`
 */
export function createOpenHiggsfieldPlatformClient(options: {
  apiKey: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
}) {
  const baseUrl = (options.baseUrl || DEFAULT_HIGGSFIELD_BASE_URL).replace(/\/$/, "");
  const fetchFn = options.fetchImpl ?? fetch;
  const authHeader = toHiggsfieldAuthorizationHeader(options.apiKey);

  async function send(method: "GET" | "POST", path: string, body?: Record<string, unknown>) {
    const url = `${baseUrl}${path}`;
    const response = await fetchFn(url, {
      method,
      headers: {
        Authorization: authHeader,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const payload = await readJsonSafe(response);
    if (!response.ok) throw new OpenHiggsfieldPlatformError(response.status, payload);
    return payload;
  }

  return {
    async submit(modelPath: string, input: Record<string, unknown>): Promise<PlatformQueuedGeneration> {
      if (!isValidPlatformModelPath(modelPath)) {
        throw new OpenHiggsfieldPlatformError(400, { detail: "Invalid model path" });
      }
      const payload = asRecord(await send("POST", `/${modelPath}`, input));
      const requestId = stringField(payload, "request_id");
      if (!requestId) {
        throw new OpenHiggsfieldPlatformError(502, { detail: "Platform response missing request_id" });
      }
      return {
        status: stringField(payload, "status") ?? "queued",
        requestId,
        statusUrl: stringField(payload, "status_url") ?? "",
        cancelUrl: stringField(payload, "cancel_url") ?? "",
      };
    },
    async status(requestId: string): Promise<PlatformGenerationStatus> {
      if (!requestId) {
        throw new OpenHiggsfieldPlatformError(400, { detail: "Missing request id" });
      }
      const payload = asRecord(await send("GET", `/requests/${encodeURIComponent(requestId)}/status`));
      const images = Array.isArray(payload.images)
        ? payload.images.flatMap((item) => {
            const url = asRecord(item).url;
            return typeof url === "string" ? [{ url }] : [];
          })
        : undefined;
      const videoUrl = asRecord(payload.video).url;
      return {
        status: stringField(payload, "status") ?? "unknown",
        requestId: stringField(payload, "request_id") ?? requestId,
        ...(images?.length ? { images } : {}),
        ...(typeof videoUrl === "string" ? { video: { url: videoUrl } } : {}),
        ...(payload.error !== undefined ? { error: payload.error } : {}),
      };
    },
  };
}

// ============================================================================
// 2. SERVER-ONLY DYNAMIC STORAGE HELPERS (`NUR_STUDIO_DATA_DIR` ISOLATED)
// ============================================================================

async function getStoragePaths() {
  const [baseDir, galleryFile, configFile, mediaDir] = await Promise.all([
    getStudioDataDir(),
    getStudioFilePath("open_higgsfield_gallery.json"),
    getStudioFilePath("open_higgsfield_config.json"),
    getStudioSubdirPath("open_higgsfield_media"),
  ]);
  return {
    baseDir,
    galleryFile,
    configFile,
    mediaDir,
  };
}

async function ensureStorageDirs() {
  await getStoragePaths();
}

function withGalleryLock<T>(task: () => Promise<T>): Promise<T> {
  return withCollectionLock("open_higgsfield_gallery.json", task);
}

export async function readSavedHiggsfieldConfigDirect(): Promise<StoredOpenHiggsfieldConfig> {
  const parsed = await readCollectionJson<StoredOpenHiggsfieldConfig>("open_higgsfield_config.json", {});
  return parsed && typeof parsed === "object" ? parsed : {};
}

async function readSavedConfigDirect(): Promise<StoredOpenHiggsfieldConfig> {
  return readSavedHiggsfieldConfigDirect();
}

async function writeSavedConfigDirect(cfg: StoredOpenHiggsfieldConfig): Promise<void> {
  await mutateCollectionJson<StoredOpenHiggsfieldConfig>("open_higgsfield_config.json", {}, () => ({
    next: cfg,
  }));
}

async function resolveServerCredentials(transient?: {
  apiKey?: string;
  apiSecret?: string;
  baseUrl?: string;
}) {
  const saved = await readSavedConfigDirect();
  const envKey = typeof process !== "undefined" ? process.env?.HIGGSFIELD_API_KEY?.trim() : "";
  const envSecret = typeof process !== "undefined" ? process.env?.HIGGSFIELD_API_SECRET?.trim() : "";
  const envBaseUrl =
    typeof process !== "undefined"
      ? (process.env?.HF_API_BASE_URL || process.env?.HIGGSFIELD_API_BASE_URL || "").trim()
      : "";
  const envFal = typeof process !== "undefined" ? process.env?.FAL_KEY?.trim() : "";
  const envGemini = typeof process !== "undefined" ? process.env?.GEMINI_API_KEY?.trim() : "";

  let higgsfieldApiKey: string | null = null;
  let higgsfieldSource: "env" | "saved" | "none" = "none";

  if (transient?.apiKey?.trim() && !isMaskedSecret(transient.apiKey)) {
    try {
      higgsfieldApiKey = normalizeHiggsfieldKeyPair(transient.apiKey, transient.apiSecret);
      higgsfieldSource = "saved";
    } catch {
      // ignore invalid transient override and fall through
    }
  }

  if (!higgsfieldApiKey && envKey) {
    try {
      higgsfieldApiKey = normalizeHiggsfieldKeyPair(envKey, envSecret);
      higgsfieldSource = "env";
    } catch {
      // malformed env key
    }
  }

  if (!higgsfieldApiKey && saved.higgsfieldApiKey) {
    try {
      higgsfieldApiKey = normalizeHiggsfieldKeyPair(saved.higgsfieldApiKey);
      higgsfieldSource = "saved";
    } catch {
      // malformed saved key
    }
  }

  const candidateBaseUrl =
    transient?.baseUrl?.trim() ||
    saved.apiBaseUrl?.trim() ||
    envBaseUrl ||
    DEFAULT_HIGGSFIELD_BASE_URL;

  const safeUrl = await assertSafeExternalWebhookUrl(candidateBaseUrl, { skipDnsLookup: false });
  const apiBaseUrl = safeUrl.toString().replace(/\/$/, "");

  const falKey = envFal || saved.falKey?.trim() || null;
  const geminiConfigured = Boolean(envGemini);

  return {
    higgsfieldApiKey,
    higgsfieldSource,
    apiBaseUrl,
    falKey,
    geminiConfigured,
  };
}

async function readGalleryRawDirect(): Promise<OpenHiggsfieldGalleryItem[]> {
  try {
    const fs = await import("node:fs/promises");
    const { galleryFile } = await getStoragePaths();
    const { readJsonWithBackupRecovery } = await import("./fortress-guards");
    const parsed = await readJsonWithBackupRecovery<OpenHiggsfieldGalleryItem[]>(galleryFile, []);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeGalleryRawDirect(items: OpenHiggsfieldGalleryItem[], reason = "updated"): Promise<void> {
  await ensureStorageDirs();
  const { galleryFile } = await getStoragePaths();
  const { writeJsonWithBackup } = await import("./fortress-guards");
  const { scheduleSupabaseMirror } = await import("./studio-db");
  // Keep favorites plus most recent MAX_GALLERY_ITEMS non-favorites (mirrors open-higgsfield cap)
  const favorites = items.filter((i) => i.favorite);
  const nonFavs = items.filter((i) => !i.favorite).slice(0, MAX_GALLERY_ITEMS);
  const merged = [...favorites, ...nonFavs]
    .filter((item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx)
    .sort((a, b) => b.createdAt - a.createdAt);
  await writeJsonWithBackup(galleryFile, merged);
  emitStudioEvent({
    type: "higgsfield:updated",
    reason,
    timestamp: Date.now(),
  });
  scheduleSupabaseMirror("open_higgsfield_gallery", async () =>
    merged.slice(0, 60).map((it) => ({
      ...it,
      mediaUrls: it.mediaUrls.filter((u) => !u.startsWith("data:")),
    })),
  );
}

async function hydrateLocalMediaStreamUrls(
  items: OpenHiggsfieldGalleryItem[],
): Promise<OpenHiggsfieldGalleryItem[]> {
  const path = await import("node:path");
  return items.map((item) => {
    const firstUrl = item.mediaUrls[0] || "";
    if (firstUrl && !firstUrl.startsWith("local://") && !firstUrl.startsWith("data:")) {
      return item;
    }
    const localPath = item.localMediaPaths?.[0];
    if (!localPath) return item;
    const filename = path.basename(localPath);
    if (!/^[a-zA-Z0-9._-]+\.(png|jpg|jpeg|webp|mp4|webm)$/i.test(filename)) {
      return item;
    }
    return {
      ...item,
      mediaUrls: [`/api/studio/higgsfield-media/${encodeURIComponent(filename)}`],
    };
  });
}

async function hydrateLocalMediaDataUrls(
  items: OpenHiggsfieldGalleryItem[],
): Promise<OpenHiggsfieldGalleryItem[]> {
  const fs = await import("node:fs/promises");
  return Promise.all(
    items.map(async (item) => {
      if (item.mediaUrls.length > 0 && !item.mediaUrls[0]!.startsWith("local://")) {
        return item;
      }
      const localPath = item.localMediaPaths?.[0];
      if (!localPath) return item;
      try {
        const buf = await fs.readFile(localPath);
        const mime = item.mimeType || (localPath.endsWith(".png") ? "image/png" : "image/jpeg");
        return {
          ...item,
          mediaUrls: [`data:${mime};base64,${buf.toString("base64")}`],
        };
      } catch {
        return item;
      }
    }),
  );
}

// ============================================================================
// 3. DIRECT SERVER HELPERS (TESTABLE IN NODE/JITI & CALLED BY SERVER FNS)
// ============================================================================

export async function getOpenHiggsfieldConfigStatusDirect(): Promise<OpenHiggsfieldConfigStatus> {
  const creds = await resolveServerCredentials();
  const activeProviders: string[] = [];
  if (creds.higgsfieldApiKey) activeProviders.push("Higgsfield Platform");
  if (creds.falKey) activeProviders.push("fal.ai");
  if (creds.geminiConfigured) activeProviders.push("Gemini Nano Banana 2 (Instant)");

  return {
    higgsfieldConfigured: Boolean(creds.higgsfieldApiKey),
    higgsfieldSource: creds.higgsfieldSource,
    higgsfieldKeyPreview: creds.higgsfieldApiKey ? maskSecretKey(creds.higgsfieldApiKey) : "",
    apiBaseUrl: creds.apiBaseUrl,
    falConfigured: Boolean(creds.falKey),
    geminiConfigured: creds.geminiConfigured,
    activeProviderSummary:
      activeProviders.length > 0
        ? activeProviders.join(" + ")
        : "Няма конфигуриран ключ (добави Higgsfield id:secret или GEMINI_API_KEY)",
  };
}

export async function saveOpenHiggsfieldConfigDirect(rawInput: {
  apiKey?: string;
  apiSecret?: string;
  apiBaseUrl?: string;
  falKey?: string;
}): Promise<OpenHiggsfieldConfigStatus> {
  const input = openHiggsfieldConfigInputSchema.parse(rawInput || {});
  const existing = await readSavedConfigDirect();
  const next: StoredOpenHiggsfieldConfig = { ...existing, updatedAt: Date.now() };

  if (input.apiKey !== undefined) {
    if (!input.apiKey.trim()) {
      delete next.higgsfieldApiKey;
    } else if (!isMaskedSecret(input.apiKey)) {
      next.higgsfieldApiKey = normalizeHiggsfieldKeyPair(input.apiKey, input.apiSecret);
    }
  }
  if (input.apiBaseUrl !== undefined) {
    const cleanUrl = input.apiBaseUrl.trim();
    if (cleanUrl) {
      const safeParsed = await assertSafeExternalWebhookUrl(cleanUrl);
      next.apiBaseUrl = safeParsed.toString().replace(/\/$/, "");
    } else {
      delete next.apiBaseUrl;
    }
  }
  if (input.falKey !== undefined) {
    const mergedFal = mergeMaskedSecret(input.falKey, existing.falKey || "");
    if (mergedFal) next.falKey = mergedFal;
    else delete next.falKey;
  }

  await writeSavedConfigDirect(next);
  emitStudioEvent({
    type: "higgsfield:updated",
    reason: "config_updated",
    timestamp: Date.now(),
  });
  return getOpenHiggsfieldConfigStatusDirect();
}

export async function clearOpenHiggsfieldConfigDirect(): Promise<OpenHiggsfieldConfigStatus> {
  await writeSavedConfigDirect({ updatedAt: Date.now() });
  return getOpenHiggsfieldConfigStatusDirect();
}

export async function testOpenHiggsfieldConnectionDirect(input?: {
  apiKey?: string;
  apiSecret?: string;
  apiBaseUrl?: string;
}): Promise<{
  ok: boolean;
  provider: string;
  message: string;
  status: OpenHiggsfieldConfigStatus;
}> {
  const creds = await resolveServerCredentials({
    apiKey: input?.apiKey,
    apiSecret: input?.apiSecret,
    baseUrl: input?.apiBaseUrl,
  });
  const status = await getOpenHiggsfieldConfigStatusDirect();

  if (creds.higgsfieldApiKey) {
    // Validate key format and run lightweight reachability check against status endpoint
    try {
      const authHeader = toHiggsfieldAuthorizationHeader(creds.higgsfieldApiKey);
      const res = await fetch(`${creds.apiBaseUrl.replace(/\/$/, "")}/requests/ping-health-check/status`, {
        method: "GET",
        headers: { Authorization: authHeader },
      });
      if (res.status === 401 || res.status === 403) {
        return {
          ok: false,
          provider: "higgsfield",
          message: `Higgsfield API отхвърли ключа (HTTP ${res.status}). Проверете id:secret.`,
          status,
        };
      }
      // 404 or 400 for synthetic request ID means auth header was accepted and host is reachable!
      return {
        ok: true,
        provider: "higgsfield",
        message: `Връзката с Higgsfield Platform (${creds.apiBaseUrl}) е активна и готова за генерация!`,
        status,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "higgsfield",
        message: `Грешка при свързване с ${creds.apiBaseUrl}: ${err instanceof Error ? err.message : String(err)}`,
        status,
      };
    }
  }

  if (creds.geminiConfigured) {
    return {
      ok: true,
      provider: "gemini",
      message:
        "Gemini Nano Banana 2 е готов за мигновена безлична 2D Salafi генерация! (Добавете Higgsfield id:secret за Kling/Seedance/Wan видео модели.)",
      status,
    };
  }

  return {
    ok: false,
    provider: "none",
    message: "Няма конфигуриран Higgsfield id:secret или GEMINI_API_KEY.",
    status,
  };
}

export async function listOpenHiggsfieldGalleryDirect(
  options?: { includeDataUrls?: boolean },
): Promise<OpenHiggsfieldGalleryItem[]> {
  const raw = await withGalleryLock(() => readGalleryRawDirect());
  if (options?.includeDataUrls === true) {
    return hydrateLocalMediaDataUrls(raw);
  }
  return hydrateLocalMediaStreamUrls(raw);
}

export async function replaceOpenHiggsfieldGalleryDirect(
  items: OpenHiggsfieldGalleryItem[],
  reason = "restored",
): Promise<void> {
  await withGalleryLock(async () => {
    await writeGalleryRawDirect(Array.isArray(items) ? items : [], reason);
  });
}

export async function toggleOpenHiggsfieldFavoriteDirect(
  rawId: string,
): Promise<OpenHiggsfieldGalleryItem | null> {
  const id = assertSafeAssetId(rawId, "id");
  return withGalleryLock(async () => {
    const items = await readGalleryRawDirect();
    const target = items.find((i) => i.id === id);
    if (!target) return null;
    target.favorite = !target.favorite;
    target.updatedAt = Date.now();
    await writeGalleryRawDirect(items, "favorite_toggled");
    const hydrated = await hydrateLocalMediaStreamUrls([target]);
    return hydrated[0] ?? target;
  });
}

export async function deleteOpenHiggsfieldItemDirect(rawId: string): Promise<{ deleted: boolean }> {
  const id = assertSafeAssetId(rawId, "id");
  return withGalleryLock(async () => {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const { mediaDir } = await getStoragePaths();
    const resolvedMediaRoot = path.resolve(mediaDir);
    const items = await readGalleryRawDirect();
    const target = items.find((i) => i.id === id);
    if (!target) return { deleted: false };
    const remaining = items.filter((i) => i.id !== id);
    await writeGalleryRawDirect(remaining, "deleted");
    if (target.localMediaPaths) {
      for (const filePath of target.localMediaPaths) {
        const resolved = path.resolve(filePath);
        if (resolved.startsWith(resolvedMediaRoot)) {
          await fs.unlink(resolved).catch(() => {});
        }
      }
    }
    return { deleted: true };
  });
}

export async function getOpenHiggsfieldMediaDataDirect(
  id: string,
): Promise<{ dataUrl: string; mimeType: string; filename: string } | null> {
  const fs = await import("node:fs/promises");
  const items = await readGalleryRawDirect();
  const target = items.find((i) => i.id === id);
  if (!target) return null;

  const localPath = target.localMediaPaths?.[0];
  if (localPath) {
    try {
      const buf = await fs.readFile(localPath);
      const mime = target.mimeType || (localPath.endsWith(".png") ? "image/png" : "image/jpeg");
      const ext = mime.includes("png") ? "png" : mime.includes("mp4") ? "mp4" : "jpg";
      return {
        dataUrl: `data:${mime};base64,${buf.toString("base64")}`,
        mimeType: mime,
        filename: `open-higgsfield-${target.modelId}-${target.id.slice(0, 8)}.${ext}`,
      };
    } catch {
      // fall through
    }
  }
  const remoteUrl = target.mediaUrls[0];
  if (remoteUrl && !remoteUrl.startsWith("local://")) {
    return {
      dataUrl: remoteUrl,
      mimeType: target.mimeType || (target.surface === "video" ? "video/mp4" : "image/png"),
      filename: `open-higgsfield-${target.modelId}-${target.id.slice(0, 8)}.${target.surface === "video" ? "mp4" : "png"}`,
    };
  }
  return null;
}

/**
 * Generates a faceless 2D keyframe using the site's existing `GEMINI_API_KEY` (`src/lib/gemini.ts`)
 * and persists it locally under `~/.islamicreels_jobs/open_higgsfield_media/`.
 */
async function generateViaGeminiKeyframe(params: {
  id: string;
  finalPrompt: string;
  aspectRatio: string;
}): Promise<{ localFilePath: string; dataUrl: string; mimeType: string }> {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const { geminiGenerateImage } = await import("./gemini");

  const safeRatio: "9:16" | "16:9" | "1:1" =
    params.aspectRatio === "16:9" || params.aspectRatio === "1:1" ? params.aspectRatio : "9:16";

  const { base64, mimeType } = await geminiGenerateImage(params.finalPrompt, {
    rawPrompt: true,
    aspectRatio: safeRatio,
  });

  await ensureStorageDirs();
  const { mediaDir } = await getStoragePaths();
  const ext = mimeType.includes("png") ? "png" : "jpg";
  const localFilePath = path.join(mediaDir, `${params.id}.${ext}`);
  await fs.writeFile(localFilePath, Buffer.from(base64, "base64"));

  return {
    localFilePath,
    dataUrl: `data:${mimeType};base64,${base64}`,
    mimeType,
  };
}

/**
 * Submits a generation job with mandatory server-side Salafi Halal Faceless Lock.
 * Provider routing priority:
 * 1. If model is `nano-banana-2` -> direct Gemini Imagen (`GEMINI_API_KEY`)
 * 2. Else if Higgsfield credentials are available -> real `wide-trace/open-higgsfield` Platform API
 * 3. Else if `FAL_KEY` is configured and model has `falEndpoint` -> fal.ai queue API
 * 4. Else if `GEMINI_API_KEY` is configured and `allowGeminiFallback !== false` -> instant faceless 2D keyframe via Gemini
 */
export async function submitOpenHiggsfieldGenerationDirect(
  input: SubmitOpenHiggsfieldInput,
): Promise<OpenHiggsfieldGalleryItem> {
  const crypto = await import("node:crypto");
  const model = getOpenHiggsfieldModel(input.modelId);
  const parsedSettings = parseOpenHiggsfieldSettings(model, input.settings ?? {});
  // MANDATORY SERVER-SIDE HALAL AUDIO-OFF LOCK (0 music / 0 instruments, matches UI lock)
  for (const audioKey of ["sound", "generateAudio", "keepOriginalSound"] as const) {
    if (audioKey in parsedSettings) {
      parsedSettings[audioKey] = false;
    }
  }
  const aspectRatio = String(parsedSettings.aspectRatio ?? "9:16");

  // MANDATORY SERVER-SIDE SALAFI HALAL FACELESS LOCK
  const built = buildSalafiHalalAnimationPrompt(input.prompt, {
    ...input.halalOptions,
    surface: model.surface,
    aspectRatio,
  });
  const compliance = validateSalafiPromptCompliance(built);
  if (!compliance.compliant) {
    throw new Error(`Salafi Halal guard blocked generation: ${compliance.violations.join(" ")}`);
  }

  const creds = await resolveServerCredentials({
    apiKey: input.transientApiKey,
    apiSecret: input.transientApiSecret,
    baseUrl: input.transientBaseUrl,
  });

  const now = Date.now();
  const id = `ohf_${now}_${crypto.randomBytes(4).toString("hex")}`;

  // Route 1: Built-in Gemini Nano Banana 2
  if (model.provider === "gemini") {
    if (!creds.geminiConfigured) {
      throw new Error("GEMINI_API_KEY не е конфигуриран в .env");
    }
    const generated = await generateViaGeminiKeyframe({
      id,
      finalPrompt: built.finalPrompt,
      aspectRatio,
    });
    const storedRecord: OpenHiggsfieldGalleryItem = {
      id,
      requestId: id,
      surface: "image",
      modelId: model.id,
      modelLabel: model.label,
      providerUsed: "gemini",
      originalPrompt: built.originalPrompt,
      finalHalalPrompt: built.finalPrompt,
      negativePrompt: built.negativePrompt,
      isSymbolicOnly: built.isSymbolicOnly,
      sacredTriggers: built.sacredProtection.matchedTerms,
      aspectRatio,
      settings: parsedSettings,
      status: "completed",
      mediaUrls: [`local://${id}`],
      localMediaPaths: [generated.localFilePath],
      mimeType: generated.mimeType,
      createdAt: now,
      updatedAt: now,
    };
    await withGalleryLock(async () => {
      const items = await readGalleryRawDirect();
      await writeGalleryRawDirect([storedRecord, ...items]);
    });
    return { ...storedRecord, mediaUrls: [generated.dataUrl] };
  }

  // Route 2: Real Higgsfield Platform (`wide-trace/open-higgsfield` protocol)
  if (creds.higgsfieldApiKey) {
    const plane: OpenHiggsfieldGenerationPlane = {
      model: model.id,
      prompt: { text: built.finalPrompt },
      media: input.media ?? {},
      settings: parsedSettings,
    };
    const { path: platformPath, body } = toPlatformRequest(plane);
    // Attach negative_prompt when platform models accept it alongside embedded guardrails
    const bodyWithGuard = { ...body, negative_prompt: built.negativePrompt };

    const client = createOpenHiggsfieldPlatformClient({
      apiKey: creds.higgsfieldApiKey,
      baseUrl: creds.apiBaseUrl,
    });
    const queued = await client.submit(platformPath, bodyWithGuard);

    const record: OpenHiggsfieldGalleryItem = {
      id,
      requestId: queued.requestId,
      surface: model.surface,
      modelId: model.id,
      modelLabel: model.label,
      providerUsed: "higgsfield",
      originalPrompt: built.originalPrompt,
      finalHalalPrompt: built.finalPrompt,
      negativePrompt: built.negativePrompt,
      isSymbolicOnly: built.isSymbolicOnly,
      sacredTriggers: built.sacredProtection.matchedTerms,
      aspectRatio,
      settings: parsedSettings,
      status: "running",
      mediaUrls: [],
      createdAt: now,
      updatedAt: now,
    };
    await withGalleryLock(async () => {
      const items = await readGalleryRawDirect();
      await writeGalleryRawDirect([record, ...items]);
    });
    return record;
  }

  // Route 3: fal.ai fallback when FAL_KEY is configured and model declares falEndpoint
  if (creds.falKey && model.falEndpoint) {
    const res = await fetch(`https://queue.fal.run/${model.falEndpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Key ${creds.falKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: built.finalPrompt,
        negative_prompt: built.negativePrompt,
        aspect_ratio: aspectRatio,
      }),
    });
    const payload = asRecord(await readJsonSafe(res));
    if (!res.ok) {
      throw new OpenHiggsfieldPlatformError(res.status, payload);
    }
    const requestId = stringField(payload, "request_id") ?? id;
    const falStatusUrl =
      stringField(payload, "status_url") ||
      `https://queue.fal.run/${model.falEndpoint}/requests/${encodeURIComponent(requestId)}/status`;
    const falResponseUrl =
      stringField(payload, "response_url") ||
      `https://queue.fal.run/${model.falEndpoint}/requests/${encodeURIComponent(requestId)}`;
    const record: OpenHiggsfieldGalleryItem = {
      id,
      requestId,
      surface: model.surface,
      modelId: model.id,
      modelLabel: model.label,
      providerUsed: "fal",
      originalPrompt: built.originalPrompt,
      finalHalalPrompt: built.finalPrompt,
      negativePrompt: built.negativePrompt,
      isSymbolicOnly: built.isSymbolicOnly,
      sacredTriggers: built.sacredProtection.matchedTerms,
      aspectRatio,
      settings: parsedSettings,
      status: "running",
      mediaUrls: [],
      falStatusUrl,
      falResponseUrl,
      createdAt: now,
      updatedAt: now,
    };
    await withGalleryLock(async () => {
      const items = await readGalleryRawDirect();
      await writeGalleryRawDirect([record, ...items]);
    });
    return record;
  }

  // Route 4: Zero-friction Gemini Imagen fallback for instant faceless 2D keyframe generation
  if (creds.geminiConfigured && input.allowGeminiFallback !== false) {
    const generated = await generateViaGeminiKeyframe({
      id,
      finalPrompt: built.finalPrompt,
      aspectRatio,
    });
    const fallbackNote =
      model.surface === "video"
        ? `Higgsfield API ключът не е добавен — генериран е мигновен безличен 2D Salafi ключов кадър чрез Gemini Nano Banana 2. Добавете HIGGSFIELD_API_KEY + HIGGSFIELD_API_SECRET за пълна ${model.label} видео анимация.`
        : `Higgsfield API ключът не е добавен — генерирано мигновено чрез Gemini Nano Banana 2 (Salafi Halal 2D Vector режим).`;

    const storedRecord: OpenHiggsfieldGalleryItem = {
      id,
      requestId: id,
      surface: "image",
      modelId: model.id,
      modelLabel: `${model.label} → Gemini Keyframe`,
      providerUsed: "gemini-fallback",
      originalPrompt: built.originalPrompt,
      finalHalalPrompt: built.finalPrompt,
      negativePrompt: built.negativePrompt,
      isSymbolicOnly: built.isSymbolicOnly,
      sacredTriggers: built.sacredProtection.matchedTerms,
      aspectRatio,
      settings: parsedSettings,
      status: "completed",
      mediaUrls: [`local://${id}`],
      localMediaPaths: [generated.localFilePath],
      mimeType: generated.mimeType,
      fallbackNote,
      createdAt: now,
      updatedAt: now,
    };
    await withGalleryLock(async () => {
      const items = await readGalleryRawDirect();
      await writeGalleryRawDirect([storedRecord, ...items]);
    });
    return { ...storedRecord, mediaUrls: [generated.dataUrl] };
  }

  throw new Error(
    "Липсват Higgsfield API ключове (id:secret) и GEMINI_API_KEY. Отворете API Настройки и добавете своя Higgsfield ключ.",
  );
}

/**
 * Polls a single fal.ai queue job (`status_url` -> `response_url` on COMPLETED).
 */
async function pollFalQueueJob(params: {
  requestId: string;
  falKey: string;
  statusUrl: string;
  responseUrl: string;
  fetchImpl?: typeof fetch;
}): Promise<PlatformGenerationStatus> {
  const fetchFn = params.fetchImpl ?? fetch;
  const headers = { Authorization: `Key ${params.falKey}` };

  const statusRes = await fetchFn(params.statusUrl, { method: "GET", headers });
  const statusPayload = asRecord(await readJsonSafe(statusRes));
  if (!statusRes.ok) {
    throw new OpenHiggsfieldPlatformError(statusRes.status, statusPayload);
  }

  const rawFalStatus = (stringField(statusPayload, "status") ?? "IN_PROGRESS").toUpperCase();
  if (rawFalStatus === "IN_QUEUE") {
    return { status: "queued", requestId: params.requestId };
  }
  if (rawFalStatus === "IN_PROGRESS") {
    return { status: "running", requestId: params.requestId };
  }
  if (rawFalStatus === "FAILED" || rawFalStatus === "CANCELED") {
    return {
      status: rawFalStatus.toLowerCase(),
      requestId: params.requestId,
      error: statusPayload.error ?? `fal.ai job ${rawFalStatus.toLowerCase()}`,
    };
  }
  if (rawFalStatus === "COMPLETED") {
    const respUrl = stringField(statusPayload, "response_url") || params.responseUrl;
    const resultRes = await fetchFn(respUrl, { method: "GET", headers });
    const resultPayload = asRecord(await readJsonSafe(resultRes));
    if (!resultRes.ok) {
      throw new OpenHiggsfieldPlatformError(resultRes.status, resultPayload);
    }
    const images: Array<{ url: string }> = [];
    if (Array.isArray(resultPayload.images)) {
      for (const img of resultPayload.images) {
        const u = asRecord(img).url;
        if (typeof u === "string") images.push({ url: u });
      }
    }
    const singleImageUrl = asRecord(resultPayload.image).url;
    if (typeof singleImageUrl === "string") images.push({ url: singleImageUrl });

    const videoUrl =
      asRecord(resultPayload.video).url ??
      (Array.isArray(resultPayload.videos) ? asRecord(resultPayload.videos[0]).url : undefined);

    return {
      status: "completed",
      requestId: params.requestId,
      ...(images.length ? { images } : {}),
      ...(typeof videoUrl === "string" ? { video: { url: videoUrl } } : {}),
    };
  }

  return { status: "running", requestId: params.requestId };
}

/**
 * Batched status poller ported from `wide-trace/open-higgsfield/src/generation/actions.ts`
 * (`getGenerationStatuses`), supporting both Higgsfield Platform and fal.ai queue jobs.
 * Updates `open_higgsfield_gallery.json` when jobs settle.
 */
export async function pollOpenHiggsfieldStatusesDirect(input: {
  requestIds: string[];
  transientApiKey?: string;
  transientApiSecret?: string;
  transientBaseUrl?: string;
  fetchImpl?: typeof fetch;
}): Promise<PollStatusResultItem[]> {
  const uniqueIds = Array.from(new Set((input.requestIds ?? []).filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  const creds = await resolveServerCredentials({
    apiKey: input.transientApiKey,
    apiSecret: input.transientApiSecret,
    baseUrl: input.transientBaseUrl,
  });

  const snapshotItems = await readGalleryRawDirect();
  const byRequestId = new Map(snapshotItems.map((item) => [item.requestId, item]));

  const hfClient = creds.higgsfieldApiKey
    ? createOpenHiggsfieldPlatformClient({
        apiKey: creds.higgsfieldApiKey,
        baseUrl: creds.apiBaseUrl,
        fetchImpl: input.fetchImpl,
      })
    : null;

  const polled = await Promise.all(
    uniqueIds.map(async (requestId): Promise<{ requestId: string; status?: PlatformGenerationStatus; error?: string }> => {
      const existing = byRequestId.get(requestId);
      if (existing?.providerUsed === "fal") {
        if (!creds.falKey) {
          return { requestId, error: "Missing FAL_KEY for fal.ai status polling" };
        }
        try {
          const model = getOpenHiggsfieldModel(existing.modelId);
          const statusUrl =
            existing.falStatusUrl ||
            `https://queue.fal.run/${model.falEndpoint}/requests/${encodeURIComponent(requestId)}/status`;
          const responseUrl =
            existing.falResponseUrl ||
            `https://queue.fal.run/${model.falEndpoint}/requests/${encodeURIComponent(requestId)}`;
          const falStatus = await pollFalQueueJob({
            requestId,
            falKey: creds.falKey,
            statusUrl,
            responseUrl,
            fetchImpl: input.fetchImpl,
          });
          return { requestId, status: falStatus };
        } catch (err) {
          return { requestId, error: err instanceof Error ? err.message : String(err) };
        }
      }

      if (!hfClient) {
        return { requestId, error: "Missing Higgsfield API key for status polling" };
      }
      try {
        return { requestId, status: await hfClient.status(requestId) };
      } catch (err) {
        return { requestId, error: err instanceof Error ? err.message : String(err) };
      }
    }),
  );

  return withGalleryLock(async () => {
    const items = await readGalleryRawDirect();
    let changed = false;
    const results: PollStatusResultItem[] = [];

    for (const entry of polled) {
      const target = items.find((i) => i.requestId === entry.requestId);
      if (entry.error) {
        if (target) {
          target.status = "failed";
          target.error = entry.error;
          target.updatedAt = Date.now();
          changed = true;
        }
        results.push({
          id: target?.id ?? entry.requestId,
          requestId: entry.requestId,
          status: "failed",
          error: entry.error,
          item: target,
        });
        continue;
      }

      const st = entry.status!;
      const rawStatus = st.status.toLowerCase();
      const urls =
        st.images?.map((img) => img.url) ?? (st.video?.url ? [st.video.url] : []);

      let normalizedStatus: OpenHiggsfieldRunStatus = "running";
      let errorMsg: string | undefined;

      if (rawStatus === "completed" && urls.length > 0) {
        normalizedStatus = "completed";
      } else if (rawStatus === "failed" || rawStatus === "nsfw" || rawStatus === "canceled") {
        normalizedStatus = rawStatus === "canceled" ? "canceled" : "failed";
        errorMsg =
          rawStatus === "nsfw"
            ? "Платформата маркира резултата като неподходящ"
            : typeof st.error === "string" && st.error
              ? st.error
              : `Run ${rawStatus}`;
      } else if (rawStatus === "queued") {
        normalizedStatus = "queued";
      }

      if (target) {
        target.status = normalizedStatus;
        if (urls.length > 0) target.mediaUrls = urls;
        if (errorMsg) target.error = errorMsg;
        target.updatedAt = Date.now();
        changed = true;
      }

      results.push({
        id: target?.id ?? entry.requestId,
        requestId: entry.requestId,
        status: normalizedStatus,
        mediaUrls: urls.length > 0 ? urls : undefined,
        error: errorMsg,
        item: target,
      });
    }

    if (changed) {
      await writeGalleryRawDirect(items);
    }

    return results;
  });
}

// ============================================================================
// 4. TANSTACK START `createServerFn` ENDPOINTS
// ============================================================================

export const getOpenHiggsfieldConfigStatus = createServerFn({ method: "GET" }).handler(
  async () => {
    return getOpenHiggsfieldConfigStatusDirect();
  },
);

export const saveOpenHiggsfieldConfig = createServerFn({ method: "POST" })
  .validator(
    (input: { apiKey?: string; apiSecret?: string; apiBaseUrl?: string; falKey?: string }) =>
      openHiggsfieldConfigInputSchema.parse(input || {}),
  )
  .handler(async ({ data }) => {
    return saveOpenHiggsfieldConfigDirect(data);
  });

export const clearOpenHiggsfieldConfig = createServerFn({ method: "POST" }).handler(async () => {
  return clearOpenHiggsfieldConfigDirect();
});

export const testOpenHiggsfieldConnection = createServerFn({ method: "POST" })
  .validator(
    (input?: { apiKey?: string; apiSecret?: string; apiBaseUrl?: string }) =>
      openHiggsfieldConfigInputSchema.parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    return testOpenHiggsfieldConnectionDirect(data);
  });

export const listOpenHiggsfieldGallery = createServerFn({ method: "GET" }).handler(async () => {
  return listOpenHiggsfieldGalleryDirect({ includeDataUrls: false });
});

export const submitOpenHiggsfieldGeneration = createServerFn({ method: "POST" })
  .validator((input: SubmitOpenHiggsfieldInput) => input)
  .handler(async ({ data }) => {
    return submitOpenHiggsfieldGenerationDirect(data);
  });

export const pollOpenHiggsfieldStatuses = createServerFn({ method: "POST" })
  .validator(
    (input: {
      requestIds: string[];
      transientApiKey?: string;
      transientApiSecret?: string;
      transientBaseUrl?: string;
    }) => input,
  )
  .handler(async ({ data }) => {
    return pollOpenHiggsfieldStatusesDirect(data);
  });

export const toggleOpenHiggsfieldFavorite = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => ({ id: assertSafeAssetId(input?.id, "id") }))
  .handler(async ({ data }) => {
    return toggleOpenHiggsfieldFavoriteDirect(data.id);
  });

export const deleteOpenHiggsfieldItem = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => ({ id: assertSafeAssetId(input?.id, "id") }))
  .handler(async ({ data }) => {
    return deleteOpenHiggsfieldItemDirect(data.id);
  });

export const getOpenHiggsfieldMediaData = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => ({ id: assertSafeAssetId(input?.id, "id") }))
  .handler(async ({ data }) => {
    return getOpenHiggsfieldMediaDataDirect(data.id);
  });
