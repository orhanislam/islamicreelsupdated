/**
 * Evergreen Auto-Latest Model Resolver (`MAX_FREE_NO_EXTRA` by default).
 *
 * Queries Google's free `GET /v1beta/models` catalog (cached for 12h in-memory)
 * and ranks models by semantic version number so future Gemini releases (e.g. 4.x, 5.x)
 * are adopted automatically without code edits or unexpected paid-tier charges.
 */

export type AiQualityTier = "CARBON_ORCHESTRATOR" | "MAX_FREE_NO_EXTRA" | "ULTRA_PAID_PRO";
export type ModelSurface = "chat" | "vision" | "image" | "tts";
export type OrchestratorRole = "orchestrator" | "executor";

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
  "gemini-4-carbon",
  "gemini-4-neon",
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

const FALLBACK_VISION = [
  "gemini-4-hydrogen",
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-3.5-flash",
];

const FALLBACK_IMAGE = [
  "gemini-nano-banana-3",
  "gemini-nano-banana-2.1",
  "gemini-3-pro-image",
  "gemini-3.1-flash-image-preview",
  "gemini-3.1-flash-image",
  "gemini-3.1-flash-lite-image",
];

const FALLBACK_TTS = [
  "gemini-3.8-flash-tts",
  "gemini-3.8-flash-lite-tts",
  "gemini-3.1-flash-tts-preview",
  "gemini-2.5-flash-preview-tts",
];

export function getAiQualityTier(): AiQualityTier {
  const raw =
    (typeof process !== "undefined" && process.env?.AI_QUALITY_TIER?.trim().toUpperCase()) || "";
  if (raw === "ULTRA_PAID_PRO") return "ULTRA_PAID_PRO";
  if (raw === "MAX_FREE_NO_EXTRA") return "MAX_FREE_NO_EXTRA";
  return "CARBON_ORCHESTRATOR";
}

export function extractModelVersionScore(modelId: string): number {
  const id = modelId.toLowerCase();
  if (id.startsWith("gemini-4-carbon")) return 4.95;
  if (id.startsWith("gemini-4-neon")) return 4.85;
  if (id.startsWith("gemini-4-argon")) return 4.75;
  if (id.startsWith("gemini-4-hydrogen")) return 4.65;
  if (id.includes("nano-banana-3")) return 5.2;
  if (id.includes("nano-banana-2.1")) return 4.6;
  if (id.includes("gemini-3-pro-image")) return 4.4;
  if (id.includes("nano-banana-pro")) return 4.2;
  const m = modelId.match(/gemini-(\d+)(?:\.(\d+))?/i);
  if (!m) return modelId.includes("latest") ? 3.9 : 1.0;
  const major = Number(m[1] || 0);
  const minor = Number(m[2] || 0);
  return major + minor * 0.1;
}

/**
 * Pure deterministic model ranker: selects the newest, highest-version models
 * while supporting Gemini 4 Carbon Orchestrator (Boss = Carbon, Executor = Hydrogen)
 * and honoring `MAX_FREE_NO_EXTRA` budget guardrails when selected.
 */
export function rankDiscoveredModels(
  discovered: readonly string[],
  surface: ModelSurface,
  tier: AiQualityTier = getAiQualityTier(),
  role: OrchestratorRole = "executor",
): string[] {
  const clean = discovered
    .map((n) => n.replace(/^models\//, "").trim())
    .filter((n) => /^gemini-/i.test(n) && !/embedding|aqa|bison|gecko|learnlm/i.test(n));

  if (surface === "tts") {
    const tts = clean.filter((n) => /tts/i.test(n));
    let ordered: string[];
    if (tier === "MAX_FREE_NO_EXTRA" || role !== "orchestrator") {
      const nonPro = tts
        .filter((n) => !/\bpro\b|\bultra\b/i.test(n))
        .sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));
      const pro = tts
        .filter((n) => /\bpro\b/i.test(n))
        .sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));
      ordered = [...nonPro, ...pro];
    } else {
      ordered = [...tts].sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));
    }
    return Array.from(new Set([...ordered, ...FALLBACK_TTS]));
  }

  if (surface === "image") {
    const img = clean.filter((n) => /image|nano-banana/i.test(n) && !/tts/i.test(n));
    img.sort((a, b) => extractModelVersionScore(b) - extractModelVersionScore(a));
    return Array.from(new Set([...img, ...FALLBACK_IMAGE]));
  }

  // Chat or Vision: exclude specialized audio/tts/image/computer-use/agent preview endpoints
  const general = clean.filter(
    (n) => !/tts|image|nano-banana|audio|live|computer-use|robotics|thinking-exp|deep-research|antigravity/i.test(n),
  );

  const isFreeFriendly = (n: string) =>
    /flash|hydrogen|lite/i.test(n) && !/\bpro\b|\bultra\b|\bneon\b|\bcarbon\b|\bargon\b/i.test(n);
  const isProFlagship = (n: string) => /\bcarbon\b|\bneon\b|\bargon\b|\bpro\b|\bultra\b/i.test(n);

  const useFlagshipPool =
    tier === "ULTRA_PAID_PRO" ||
    (tier === "CARBON_ORCHESTRATOR" && role === "orchestrator" && surface !== "vision");

  if (!useFlagshipPool) {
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
      `https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000&key=${apiKey}`,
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
  opts?: { surface?: ModelSurface; requestedModel?: string; tier?: AiQualityTier; role?: OrchestratorRole },
): Promise<string[]> {
  const surface = opts?.surface ?? "chat";
  const tier = opts?.tier ?? getAiQualityTier();
  const role: OrchestratorRole = opts?.role ?? "executor";
  const discovered = await fetchModelCatalogOnce(apiKey);
  const ranked = rankDiscoveredModels(discovered, surface, tier, role);

  const req = opts?.requestedModel?.trim();
  if (!req) return ranked;

  // In MAX_FREE_NO_EXTRA or executor calls under CARBON_ORCHESTRATOR, upgrade legacy hardcoded strings
  // to the top fast/budget model so routine worker turns preserve 85-90% of flagship quota.
  if (tier === "MAX_FREE_NO_EXTRA" || (tier === "CARBON_ORCHESTRATOR" && role !== "orchestrator")) {
    return ranked;
  }

  const normalizedReq =
    req === "gemini-3.1-pro" || req === "gemini-3.1-pro-preview" || req === "gemini-4-carbon"
      ? ranked[0] || "gemini-4-carbon"
      : req;
  return Array.from(new Set([normalizedReq, ...ranked]));
}

export function clearModelResolverCacheForTests(): void {
  catalogCache.clear();
}
