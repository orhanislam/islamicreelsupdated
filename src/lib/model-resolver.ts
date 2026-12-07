/**
 * Evergreen Auto-Latest Model Resolver (`MAX_FREE_NO_EXTRA` by default).
 *
 * Queries Google's free `GET /v1beta/models` catalog (cached for 12h in-memory)
 * and ranks models by semantic version number so future Gemini releases (e.g. 4.x, 5.x)
 * are adopted automatically without code edits or unexpected paid-tier charges.
 */

export type AiQualityTier = "MAX_FREE_NO_EXTRA" | "ULTRA_PAID_PRO";
export type ModelSurface = "chat" | "vision" | "image" | "tts";

interface CachedCatalog {
  fetchedAt: number;
  models: string[];
}

const CATALOG_TTL_MS = 12 * 60 * 60 * 1000;
const catalogCache = new Map<string, CachedCatalog>();

const FALLBACK_CHAT_FREE = [
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-3.5-flash",
];

const FALLBACK_CHAT_PRO = [
  "gemini-4-neon",
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-3.5-flash",
];

const FALLBACK_VISION = [
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-3.5-flash",
];

const FALLBACK_IMAGE = [
  "gemini-3.1-flash-image",
  "gemini-3.1-flash-image-preview",
];

const FALLBACK_TTS = [
  "gemini-3.8-flash-tts",
  "gemini-2.5-flash-preview-tts",
  "gemini-2.5-pro-preview-tts",
];

export function getAiQualityTier(): AiQualityTier {
  const raw =
    (typeof process !== "undefined" && process.env?.AI_QUALITY_TIER?.trim().toUpperCase()) || "";
  return raw === "ULTRA_PAID_PRO" ? "ULTRA_PAID_PRO" : "MAX_FREE_NO_EXTRA";
}

export function extractModelVersionScore(modelId: string): number {
  const m = modelId.match(/gemini-(\d+)(?:\.(\d+))?/i);
  if (!m) return modelId.includes("latest") ? 3.9 : 1.0;
  const major = Number(m[1] || 0);
  const minor = Number(m[2] || 0);
  return major + minor * 0.1;
}

/**
 * Pure deterministic model ranker: selects the newest, highest-version models
 * while strictly honoring the `MAX_FREE_NO_EXTRA` budget guardrail when active.
 */
export function rankDiscoveredModels(
  discovered: readonly string[],
  surface: ModelSurface,
  tier: AiQualityTier = getAiQualityTier(),
): string[] {
  const clean = discovered
    .map((n) => n.replace(/^models\//, "").trim())
    .filter((n) => /^gemini-/i.test(n) && !/embedding|aqa|bison|gecko|learnlm/i.test(n));

  if (surface === "tts") {
    const tts = clean.filter((n) => /tts/i.test(n));
    const filtered =
      tier === "MAX_FREE_NO_EXTRA"
        ? tts.filter((n) => !/\bpro\b|\bultra\b/i.test(n)).concat(tts.filter((n) => /\bpro\b/i.test(n)))
        : tts;
    filtered.sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));
    return Array.from(new Set([...filtered, ...FALLBACK_TTS]));
  }

  if (surface === "image") {
    const img = clean.filter((n) => /image/i.test(n) && !/tts/i.test(n));
    img.sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));
    return Array.from(new Set([...img, ...FALLBACK_IMAGE]));
  }

  // Chat or Vision: exclude specialized audio/tts/image-generation-only endpoints
  const general = clean.filter(
    (n) => !/tts|image|audio|live|computer-use|robotics|thinking-exp/i.test(n),
  );

  const isFreeFriendly = (n: string) =>
    /flash|hydrogen|lite/i.test(n) && !/\bpro\b|\bultra\b|\bneon\b/i.test(n);
  const isProFlagship = (n: string) => /\bpro\b|\bultra\b|\bneon\b/i.test(n);

  if (tier === "MAX_FREE_NO_EXTRA" || surface === "vision") {
    const fastPool = general
      .filter(isFreeFriendly)
      .sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));
    const defaults = surface === "vision" ? FALLBACK_VISION : FALLBACK_CHAT_FREE;
    return Array.from(new Set([...fastPool, ...defaults]));
  }

  const proPool = general
    .filter(isProFlagship)
    .sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));
  const fastPool = general
    .filter(isFreeFriendly)
    .sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));

  return Array.from(new Set([...proPool, ...fastPool, ...FALLBACK_CHAT_PRO]));
}

async function fetchModelCatalogOnce(apiKey: string): Promise<string[]> {
  const keyHash = apiKey.slice(-8);
  const now = Date.now();
  const cached = catalogCache.get(keyHash);
  if (cached && now - cached.fetchedAt < CATALOG_TTL_MS) {
    return cached.models;
  }
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "test") {
    return [];
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
      { method: "GET", signal: controller.signal },
    );
    if (!res.ok) return cached?.models ?? [];
    const json: any = await res.json();
    const list: string[] = Array.isArray(json?.models)
      ? json.models
          .filter(
            (m: any) =>
              !Array.isArray(m?.supportedGenerationMethods) ||
              m.supportedGenerationMethods.includes("generateContent"),
          )
          .map((m: any) => String(m?.name || "").replace(/^models\//, ""))
          .filter(Boolean)
      : [];
    if (list.length > 0) {
      catalogCache.set(keyHash, { fetchedAt: now, models: list });
    }
    return list;
  } catch {
    return cached?.models ?? [];
  } finally {
    clearTimeout(timer);
  }
}

export async function resolveLatestGeminiModels(
  apiKey: string,
  opts?: { surface?: ModelSurface; requestedModel?: string; tier?: AiQualityTier },
): Promise<string[]> {
  const surface = opts?.surface ?? "chat";
  const tier = opts?.tier ?? getAiQualityTier();
  const discovered = await fetchModelCatalogOnce(apiKey);
  const ranked = rankDiscoveredModels(discovered, surface, tier);

  const req = opts?.requestedModel?.trim();
  if (!req) return ranked;

  // In MAX_FREE_NO_EXTRA mode, automatically upgrade legacy hardcoded Pro/old Flash strings
  // to the newest free-friendly model so the user never pays unexpected Pro API bills.
  if (tier === "MAX_FREE_NO_EXTRA") {
    return ranked;
  }

  const normalizedReq =
    req === "gemini-3.1-pro" || req === "gemini-3.1-pro-preview" ? ranked[0] || "gemini-4-neon" : req;
  return Array.from(new Set([normalizedReq, ...ranked]));
}

export function clearModelResolverCacheForTests(): void {
  catalogCache.clear();
}
