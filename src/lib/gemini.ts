import { resolveLatestGeminiModels } from "./model-resolver";

function getApiKeys(): string[] {
  const keys: string[] = [];
  if (typeof process !== "undefined" && process.env?.GEMINI_API_KEY) {
    keys.push(process.env.GEMINI_API_KEY);
  }
  return Array.from(new Set(keys.filter(Boolean)));
}

// Shared helper for Google Gemini API calls.
// Replaces all ai.gateway.lovable.dev calls with direct Google API access.

/** Default per-request timeouts (ms). A hung Gemini socket must never stall a render job. */
export const GEMINI_CHAT_TIMEOUT_MS = 45_000;
export const GEMINI_VISION_TIMEOUT_MS = 40_000;
export const GEMINI_IMAGE_TIMEOUT_MS = 75_000;

export class GeminiTimeoutError extends Error {
  constructor(public readonly model: string, public readonly timeoutMs: number) {
    super(`[${model}] Gemini заявката изтече след ${Math.round(timeoutMs / 1000)}s`);
    this.name = "GeminiTimeoutError";
  }
}

/**
 * fetch() with a hard AbortController timeout. Resolves to `null` on network errors
 * (same contract the legacy `.catch(() => null)` call sites relied on) but throws
 * nothing, so callers can keep iterating the model/key fallback chain.
 */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  onTimeout?: () => void,
): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    onTimeout?.();
    controller.abort();
  }, Math.max(1000, timeoutMs));
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type GeminiServiceTier = "flex" | "standard";

/**
 * Resolves the active Gemini API service tier (`flex` by default = 50% off Standard
 * with identical model weights/quality and automatic same-model fallback to `standard`
 * on 503/429/400/timeout). Set `GEMINI_SERVICE_TIER=standard` to force Standard directly.
 */
export function getGeminiServiceTier(): GeminiServiceTier {
  const raw =
    (typeof process !== "undefined" && process.env?.GEMINI_SERVICE_TIER?.trim().toLowerCase()) || "";
  if (raw === "standard" || raw === "default" || raw === "off" || raw === "false") {
    return "standard";
  }
  return "flex";
}

export interface GeminiUsageCallRecord {
  model: string;
  tier: GeminiServiceTier;
  promptTokens: number;
  cachedTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  costUsd: number;
  standardCostUsd: number;
}

export interface GeminiUsageSummary {
  totalCalls: number;
  flexCalls: number;
  standardCalls: number;
  promptTokens: number;
  cachedTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  totalUsd: number;
  totalEur: number;
  savedByFlexUsd: number;
  savedByFlexEur: number;
  byModel: Record<string, { calls: number; flexCalls: number; costUsd: number }>;
}

const USD_TO_EUR_RATE = 0.93;
const MAX_GEMINI_USAGE_CALLS = 2000;
const geminiUsageCalls: GeminiUsageCallRecord[] = [];

function getModelStandardRatesPerMillionUsd(model: string): {
  input: number;
  cachedInput: number;
  output: number;
} {
  const id = model.toLowerCase();
  const is2027OrLater = new Date().getUTCFullYear() >= 2027;
  if (id.includes("gemini-4-carbon") || id.includes("gemini-4-argon")) {
    return { input: 4.0, cachedInput: 0.2, output: 20.0 };
  }
  if (id.includes("gemini-4-neon")) {
    return { input: 3.0, cachedInput: 0.15, output: 15.0 };
  }
  if (id.includes("gemini-4-hydrogen")) {
    return { input: 1.5, cachedInput: 0.075, output: 7.5 };
  }
  if (id.includes("3.8-flash-lite-tts")) {
    return is2027OrLater
      ? { input: 1.0, cachedInput: 0.1, output: 12.0 }
      : { input: 0.5, cachedInput: 0.05, output: 6.0 };
  }
  if (id.includes("3.8-flash-tts") || id.includes("flash-tts") || id.includes("preview-tts")) {
    return is2027OrLater
      ? { input: 1.0, cachedInput: 0.1, output: 18.0 }
      : { input: 0.5, cachedInput: 0.05, output: 9.0 };
  }
  if (id.includes("3.8-flash") || id.includes("3.7-flash") || id.includes("3.6-flash")) {
    return is2027OrLater
      ? { input: 1.5, cachedInput: 0.15, output: 7.5 }
      : { input: 0.75, cachedInput: 0.075, output: 3.75 };
  }
  if (id.includes("3.5-flash-lite") || id.includes("2.5-flash") && !id.includes("lite")) {
    return { input: 0.3, cachedInput: 0.03, output: 2.5 };
  }
  if (id.includes("3.1-flash-lite")) {
    return { input: 0.25, cachedInput: 0.025, output: 1.5 };
  }
  if (id.includes("2.5-flash-lite")) {
    return { input: 0.1, cachedInput: 0.01, output: 0.4 };
  }
  return { input: 1.5, cachedInput: 0.075, output: 7.5 };
}

export function detectServedServiceTier(
  res: Response | null,
  json: any,
  requestedTier: GeminiServiceTier,
): GeminiServiceTier {
  const normalizeTier = (raw: string) =>
    raw.trim().toLowerCase().replace(/^service_tier_/, "");
  const hdr = normalizeTier(res?.headers?.get?.("x-gemini-service-tier") || "");
  if (hdr === "flex") return "flex";
  if (hdr === "standard" || hdr === "priority" || hdr === "default") return "standard";
  const metaTier = normalizeTier(String(json?.usageMetadata?.serviceTier || ""));
  if (metaTier === "flex") return "flex";
  if (metaTier === "standard" || metaTier === "priority" || metaTier === "default") return "standard";
  return requestedTier;
}

export function recordGeminiUsage(
  model: string,
  tier: GeminiServiceTier,
  usageMetadata: any,
): GeminiUsageCallRecord | null {
  if (!usageMetadata || typeof usageMetadata !== "object") return null;
  const promptTokens = Number(usageMetadata.promptTokenCount || 0);
  const cachedTokens = Number(usageMetadata.cachedContentTokenCount || 0);
  const candidatesTokens = Number(usageMetadata.candidatesTokenCount || 0);
  const thoughtTokens = Number(usageMetadata.thoughtsTokenCount || 0);
  const uncachedPrompt = Math.max(0, promptTokens - cachedTokens);
  const billableOutput = candidatesTokens + thoughtTokens;

  const rates = getModelStandardRatesPerMillionUsd(model);
  const standardCostUsd =
    (uncachedPrompt * rates.input + cachedTokens * rates.cachedInput + billableOutput * rates.output) /
    1_000_000;
  // Flex tier gives 50% off Standard input & output rates (cached input stays at its discounted rate).
  const flexCostUsd =
    (uncachedPrompt * rates.input * 0.5 +
      cachedTokens * rates.cachedInput +
      billableOutput * rates.output * 0.5) /
    1_000_000;
  const costUsd = tier === "flex" ? flexCostUsd : standardCostUsd;

  const rec: GeminiUsageCallRecord = {
    model,
    tier,
    promptTokens,
    cachedTokens,
    outputTokens: candidatesTokens,
    thoughtTokens,
    costUsd,
    standardCostUsd,
  };
  geminiUsageCalls.push(rec);
  if (geminiUsageCalls.length > MAX_GEMINI_USAGE_CALLS) {
    geminiUsageCalls.splice(0, geminiUsageCalls.length - MAX_GEMINI_USAGE_CALLS);
  }
  return rec;
}

const GEMINI_FLEX_COOLDOWN_MS = 30 * 60_000;
const GEMINI_FLEX_CONSECUTIVE_FAIL_THRESHOLD = 2;

interface GeminiFlexCircuitState {
  consecutiveFailures: number;
  openUntilMs: number;
  loggedOpenUntilMs: number;
}

const geminiFlexCircuitByModel = new Map<string, GeminiFlexCircuitState>();

export function resetGeminiFlexCircuitBreakerForTests(): void {
  geminiFlexCircuitByModel.clear();
}

export function resetGeminiUsageSummary(): void {
  geminiUsageCalls.length = 0;
  geminiFlexCircuitByModel.clear();
}

export function getGeminiUsageSummary(): GeminiUsageSummary {
  const byModel: Record<string, { calls: number; flexCalls: number; costUsd: number }> = {};
  let flexCalls = 0;
  let standardCalls = 0;
  let promptTokens = 0;
  let cachedTokens = 0;
  let outputTokens = 0;
  let thoughtTokens = 0;
  let totalUsd = 0;
  let totalStandardUsd = 0;

  for (const r of geminiUsageCalls) {
    if (r.tier === "flex") flexCalls++;
    else standardCalls++;
    promptTokens += r.promptTokens;
    cachedTokens += r.cachedTokens;
    outputTokens += r.outputTokens;
    thoughtTokens += r.thoughtTokens;
    totalUsd += r.costUsd;
    totalStandardUsd += r.standardCostUsd;
    const m = byModel[r.model] || { calls: 0, flexCalls: 0, costUsd: 0 };
    m.calls++;
    if (r.tier === "flex") m.flexCalls++;
    m.costUsd += r.costUsd;
    byModel[r.model] = m;
  }

  const savedByFlexUsd = Math.max(0, totalStandardUsd - totalUsd);
  return {
    totalCalls: geminiUsageCalls.length,
    flexCalls,
    standardCalls,
    promptTokens,
    cachedTokens,
    outputTokens,
    thoughtTokens,
    totalUsd: Number(totalUsd.toFixed(5)),
    totalEur: Number((totalUsd * USD_TO_EUR_RATE).toFixed(5)),
    savedByFlexUsd: Number(savedByFlexUsd.toFixed(5)),
    savedByFlexEur: Number((savedByFlexUsd * USD_TO_EUR_RATE).toFixed(5)),
    byModel,
  };
}

export function formatGeminiUsageSummaryBg(): string {
  const s = getGeminiUsageSummary();
  if (s.totalCalls === 0) return "💰 [Gemini API] 0 заявки (0.000 €)";
  const outTotal = s.outputTokens + s.thoughtTokens;
  const savedPct =
    s.totalUsd + s.savedByFlexUsd > 0
      ? Math.round((s.savedByFlexUsd / (s.totalUsd + s.savedByFlexUsd)) * 100)
      : 0;
  return (
    `💰 [Gemini Flex Telemetry] ${s.totalCalls} заявки (flex=${s.flexCalls}, standard=${s.standardCalls}) | ` +
    `токени: in=${s.promptTokens} (cached=${s.cachedTokens}), out+think=${outTotal} | ` +
    `цена: ~${s.totalEur.toFixed(4)} € ($${s.totalUsd.toFixed(4)}) | ` +
    `спестено от Flex: ~${s.savedByFlexEur.toFixed(4)} € (${savedPct}%)`
  );
}

/**
 * Sends a Gemini `v1beta/models/{model}:generateContent` POST request using the Flex service tier
 * (-50% cost, identical model quality) when enabled, and automatically retries the SAME model on
 * Standard tier if Flex is temporarily unavailable (503/429/400/timeout) so quality & uptime never drop.
 * Uses a per-model circuit breaker so a stalled Flex tier (e.g. repeated timeouts or 503s on chat models)
 * pauses Flex for that model while still allowing healthy Flex models (e.g. TTS) to save 50%.
 */
export async function postGeminiGenerateContentWithFlexFallback(params: {
  model: string;
  apiKey: string;
  body: Record<string, any>;
  timeoutMs: number;
  flexTimeoutMs?: number;
  flexMinTimeoutMs?: number;
  serviceTier?: GeminiServiceTier;
  onTimeout?: (tier: GeminiServiceTier, ms: number) => void;
}): Promise<{ res: Response | null; requestedTier: GeminiServiceTier }> {
  const { model, apiKey, body, timeoutMs } = params;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const desiredTier = params.serviceTier ?? getGeminiServiceTier();

  if (desiredTier === "flex") {
    const now = Date.now();
    const existingCircuit = geminiFlexCircuitByModel.get(model);
    if (existingCircuit && existingCircuit.openUntilMs > now) {
      if (existingCircuit.loggedOpenUntilMs !== existingCircuit.openUntilMs) {
        existingCircuit.loggedOpenUntilMs = existingCircuit.openUntilMs;
        const remainSec = Math.max(1, Math.ceil((existingCircuit.openUntilMs - now) / 1000));
        console.warn(
          `[gemini-flex] ${model} circuit open (${remainSec}s left) -> using standard directly`,
        );
      }
    } else {
      const isTestEnv = typeof process !== "undefined" && process.env?.NODE_ENV === "test";
      const envFlexTimeout = Number(
        (typeof process !== "undefined" && process.env?.GEMINI_FLEX_TIMEOUT_MS) || 0,
      );
      const configuredFlexMs =
        params.flexTimeoutMs ?? Math.max(timeoutMs, Math.min(params.flexMinTimeoutMs ?? 90_000, 180_000));
      const flexTimeoutMs = isTestEnv
        ? Math.min(timeoutMs, params.flexTimeoutMs ?? timeoutMs)
        : envFlexTimeout >= 5_000
          ? envFlexTimeout
          : configuredFlexMs;

      const flexBody = { ...body, serviceTier: "flex" };
      let flexTimedOut = false;
      const flexRes = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(flexBody),
        },
        flexTimeoutMs,
        () => {
          flexTimedOut = true;
          params.onTimeout?.("flex", flexTimeoutMs);
        },
      );

      if (flexRes && flexRes.ok) {
        geminiFlexCircuitByModel.delete(model);
        return { res: flexRes, requestedTier: "flex" };
      }
      // Fail fast on HTTP 402 (depleted prepayment credits) — standard tier on same key will also return 402.
      if (flexRes && flexRes.status === 402) {
        return { res: flexRes, requestedTier: "flex" };
      }
      // Fail fast on 401/403 (bad key / forbidden) or 404 (model does not exist) — skip redundant standard retry.
      if (flexRes && (flexRes.status === 401 || flexRes.status === 403 || flexRes.status === 404)) {
        return { res: flexRes, requestedTier: "flex" };
      }

      const reason = flexRes
        ? `HTTP ${flexRes.status}`
        : flexTimedOut
          ? `timeout ${Math.round(flexTimeoutMs / 1000)}s`
          : "network error";
      // Drain rejected response body if any before retrying same model on Standard tier.
      if (flexRes) {
        await flexRes.text().catch(() => {});
      }

      const state = existingCircuit ?? {
        consecutiveFailures: 0,
        openUntilMs: 0,
        loggedOpenUntilMs: 0,
      };
      state.consecutiveFailures += 1;
      const shouldOpenCircuit =
        flexTimedOut ||
        (flexRes !== null && flexRes.status === 400) ||
        state.consecutiveFailures >= GEMINI_FLEX_CONSECUTIVE_FAIL_THRESHOLD;
      if (shouldOpenCircuit) {
        state.openUntilMs = Date.now() + GEMINI_FLEX_COOLDOWN_MS;
        state.loggedOpenUntilMs = state.openUntilMs;
        console.warn(
          `[gemini-flex] ${model} flex unavailable (${reason}) -> fallback to standard (Flex paused ${Math.round(GEMINI_FLEX_COOLDOWN_MS / 60_000)}m for ${model})`,
        );
      } else {
        console.warn(`[gemini-flex] ${model} flex unavailable (${reason}) -> fallback to standard`);
      }
      geminiFlexCircuitByModel.set(model, state);
    }
  }

  const stdRes = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
    timeoutMs,
    () => {
      params.onTimeout?.("standard", timeoutMs);
    },
  );
  return { res: stdRes, requestedTier: "standard" };
}

export type ChatMessage = { role: "system" | "user" | "assistant" | "model"; content: string };

function extractNonThoughtText(json: any): string {
  const parts = json?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .filter((p: any) => !p?.thought && typeof p?.text === "string")
    .map((p: any) => p.text)
    .join("")
    .trim();
}

/**
 * Call the Google Gemini API (OpenAI-compatible endpoint) for chat completions.
 * Used by: captions, translations, suggestions, background ideas, Carbon Orchestrator.
 */
export async function geminiChat(
  model: string,
  messages: ChatMessage[],
  jsonMode = false,
  enableSearch = false,
  options?: {
    temperature?: number;
    timeoutMs?: number;
    flexTimeoutMs?: number;
    models?: string[];
    role?: "orchestrator" | "executor";
    thinkingLevel?: "low" | "medium" | "high";
    serviceTier?: GeminiServiceTier;
  },
): Promise<string> {
  const apiKeys = getApiKeys();
  if (!apiKeys.length) throw new Error("GEMINI_API_KEY не е конфигуриран в .env");
  let lastErrorMsg = "";

  // Convert OpenAI messages to Gemini format (preserve ALL system prompts instead of overwriting)
  const systemParts: string[] = [];
  let contents = messages
    .filter((m) => {
      if (m.role === "system") {
        const sTxt = String(m.content || "").trim();
        if (sTxt) systemParts.push(sTxt);
        return false;
      }
      return true;
    })
    .map((m) => {
      const textContent = (m.content && m.content.trim().length > 0) ? m.content : " ";
      return {
        role: m.role === "assistant" || m.role === "model" ? "model" : "user",
        parts: [{ text: textContent }],
      };
    });
  const systemInstruction =
    systemParts.length > 0 ? { parts: [{ text: systemParts.join("\n\n") }] } : undefined;

  // Gemini requires strictly alternating roles. Collapse consecutive same-role messages.
  const collapsedContents: any[] = [];
  for (const msg of contents) {
    if (collapsedContents.length > 0 && collapsedContents[collapsedContents.length - 1].role === msg.role) {
      collapsedContents[collapsedContents.length - 1].parts[0].text += "\n\n" + msg.parts[0].text;
    } else {
      collapsedContents.push(msg);
    }
  }
  contents = collapsedContents;

  if (contents.length === 0) {
    // Google Gemini API rejects generateContent if contents array is empty (INVALID_ARGUMENT 400).
    // Ensure there is always a user turn even if only system message was passed.
    contents.push({
      role: "user",
      parts: [{ text: systemInstruction?.parts?.[0]?.text || "Моля, изпълни инструкцията." }],
    });
  }

  const fetchWithModel = async (
    modelName: string,
    apiKey: string,
    overrideTier?: GeminiServiceTier,
  ) => {
    const body: any = { contents };
    const resolvedTemp =
      typeof options?.temperature === "number"
        ? Math.max(0, Math.min(1.2, options.temperature))
        : jsonMode && !enableSearch
          ? 0.3
          : 0.72;
    const genCfg: any = { temperature: resolvedTemp };
    if (jsonMode && !enableSearch) {
      genCfg.responseMimeType = "application/json";
    }
    if (options?.thinkingLevel && /gemini-4|gemini-3/i.test(modelName)) {
      genCfg.thinkingConfig = { thinkingLevel: options.thinkingLevel };
    }
    body.generationConfig = genCfg;
    if (enableSearch) {
      body.tools = [{ googleSearch: {} }];
    }
    if (systemInstruction) body.system_instruction = systemInstruction;

    const isOrchestratorModel =
      options?.role === "orchestrator" || /carbon|neon|argon/i.test(modelName);
    const reqTimeoutMs = options?.timeoutMs ?? GEMINI_CHAT_TIMEOUT_MS;
    const resolvedFlexTimeoutMs =
      options?.flexTimeoutMs ??
      (options?.thinkingLevel === "high"
        ? Math.max(reqTimeoutMs, 180_000)
        : isOrchestratorModel
          ? Math.max(reqTimeoutMs, 120_000)
          : Math.max(reqTimeoutMs, 90_000));
    return postGeminiGenerateContentWithFlexFallback({
      model: modelName,
      apiKey,
      body,
      timeoutMs: reqTimeoutMs,
      flexTimeoutMs: resolvedFlexTimeoutMs,
      serviceTier: overrideTier ?? options?.serviceTier,
      onTimeout: (tier, ms) => {
        lastErrorMsg = `[${modelName}/${tier}] timeout ${ms}ms`;
      },
    });
  };

  // Evergreen Auto-Latest Resolver: automatically discovers the newest available Gemini release
  // and routes Boss/Orchestrator turns to Carbon while keeping worker turns on fast Hydrogen.
  const autoModels = await resolveLatestGeminiModels(apiKeys[0], {
    surface: "chat",
    requestedModel: model,
    role: options?.role ?? "executor",
  });
  const uniqueModels = options?.models?.length
    ? Array.from(new Set([...options.models, ...autoModels]))
    : autoModels;

  // Pass 1: Try each API key and each model (Flex first -> automatic same-model Standard fallback)
  for (const currentKey of apiKeys) {
    for (const currentModel of uniqueModels) {
      const attempt = await fetchWithModel(currentModel, currentKey).catch(() => null);
      const res = attempt?.res ?? null;
      if (res && res.ok) {
        try {
          const json = await res.json();
          const servedTier = detectServedServiceTier(res, json, attempt!.requestedTier);
          recordGeminiUsage(currentModel, servedTier, json?.usageMetadata);
          const content = extractNonThoughtText(json);
          if (content) return content;
          lastErrorMsg = `[${currentModel}] empty response content`;
        } catch (parseErr: any) {
          lastErrorMsg = `[${currentModel}] invalid JSON: ${String(parseErr?.message || parseErr).slice(0, 120)}`;
        }
      } else if (res) {
        const txt = await res.text().catch(() => "");
        lastErrorMsg = `[${currentModel} статус ${res.status}] ${txt.slice(0, 150)}`;
        // Fail fast on HTTP 402 (depleted prepayment credits) — trying other models on the same key will also return 402
        if (res.status === 402) {
          throw new Error(
            `Изчерпани са кредитите за Gemini API в Google AI Studio (статус 402). Заредете кредити на https://ai.studio/projects или сменете GEMINI_API_KEY. (${lastErrorMsg})`,
          );
        }
      }
    }
  }

  // Pass 2: Wait 2 seconds and retry top fallback model on Standard tier directly
  await new Promise((r) => setTimeout(r, 2000));
  const fallbackRetryModel = uniqueModels.includes("gemini-4-hydrogen")
    ? "gemini-4-hydrogen"
    : uniqueModels[0] || "gemini-4-hydrogen";
  const retryAttempt = await fetchWithModel(
    fallbackRetryModel,
    apiKeys[apiKeys.length - 1],
    "standard",
  ).catch(() => null);
  const retryRes = retryAttempt?.res ?? null;
  if (retryRes && retryRes.ok) {
    try {
      const json = await retryRes.json();
      const servedTier = detectServedServiceTier(retryRes, json, retryAttempt!.requestedTier);
      recordGeminiUsage(fallbackRetryModel, servedTier, json?.usageMetadata);
      const content = extractNonThoughtText(json);
      if (content) return content;
    } catch (parseErr: any) {
      lastErrorMsg = `[${fallbackRetryModel}] invalid retry JSON: ${String(parseErr?.message || parseErr).slice(0, 120)}`;
    }
  } else if (retryRes) {
    const txt = await retryRes.text().catch(() => "");
    lastErrorMsg = `[${fallbackRetryModel} статус ${retryRes.status}] ${txt.slice(0, 150)}`;
  }

  if (lastErrorMsg.includes("429") || lastErrorMsg.includes("quota") || lastErrorMsg.includes("ResourceExhausted")) {
    throw new Error(`Лимитът за заявки е надвишен. Моля изчакайте 10 секунди и опитайте отново. (${lastErrorMsg})`);
  }
  throw new Error(`Грешка при генерация от AI: ${lastErrorMsg || "Неуспешно свързване с Gemini API"}`);
}

/**
 * Analyzes an image (base64) using Evergreen Flash/Hydrogen Vision.
 * Used for Haram filtering and Post-Render Vision QA.
 */
export async function geminiImageAnalysis(
  images: { base64: string; mimeType: string }[],
  prompt: string,
  options?: { jsonMode?: boolean; timeoutMs?: number; serviceTier?: GeminiServiceTier },
): Promise<string> {
  const apiKeys = getApiKeys();
  if (!apiKeys.length) throw new Error("GEMINI_API_KEY не е конфигуриран в .env");

  const imageParts = images.map((img) => ({
    inlineData: { mimeType: img.mimeType, data: img.base64 },
  }));

  const contents = [
    {
      role: "user",
      parts: [
        { text: prompt },
        ...imageParts,
      ],
    },
  ];

  let lastErrorMsg = "";
  const visionModels = await resolveLatestGeminiModels(apiKeys[0], { surface: "vision", role: "executor" });

  for (const apiKey of apiKeys) {
    for (const vModel of visionModels) {
      try {
        const body = {
          contents,
          generationConfig: options?.jsonMode
            ? { temperature: 0.1, responseMimeType: "application/json" }
            : { temperature: 0.1 },
        };
        const attempt = await postGeminiGenerateContentWithFlexFallback({
          model: vModel,
          apiKey,
          body,
          timeoutMs: options?.timeoutMs ?? GEMINI_VISION_TIMEOUT_MS,
          flexTimeoutMs: Math.max(options?.timeoutMs ?? GEMINI_VISION_TIMEOUT_MS, 75_000),
          serviceTier: options?.serviceTier,
        });
        const res = attempt.res;
        if (!res) {
          lastErrorMsg = `${vModel}: timeout/network`;
          continue;
        }

        if (!res.ok) {
          const errTxt = await res.text().catch(() => "");
          lastErrorMsg = `${vModel}: ${res.status} ${res.statusText} - ${errTxt.slice(0, 150)}`;
          if (res.status === 402) {
            const billingErr = new Error(
              `Изчерпани са кредитите за Gemini API в Google AI Studio (статус 402). Заредете кредити на https://ai.studio/projects. (${lastErrorMsg})`,
            );
            (billingErr as any).isGeminiBilling402 = true;
            throw billingErr;
          }
          continue;
        }
        const json = await res.json();
        const servedTier = detectServedServiceTier(res, json, attempt.requestedTier);
        recordGeminiUsage(vModel, servedTier, json?.usageMetadata);
        const content = extractNonThoughtText(json);
        if (content) return content;
      } catch (e: any) {
        if (e?.isGeminiBilling402) throw e;
        lastErrorMsg = e?.message || String(e);
      }
    }
  }
  throw new Error(`Грешка при визуален анализ от AI: ${lastErrorMsg}`);
}

/**
 * Generate a vertical 9:16 Halal 3D cinematic image using Gemini 3.1 Flash Image (Nano Banana 2).
 */
export async function geminiGenerateImage(
  prompt: string,
  options?: {
    rawPrompt?: boolean;
    aspectRatio?: "9:16" | "16:9" | "1:1";
    /** Style/continuity reference images (e.g. the master shot of the same video). */
    referenceImages?: { base64: string; mimeType: string }[];
    /** Requested output size; silently retried without it if the model rejects the field. */
    imageSize?: "1K" | "2K";
    timeoutMs?: number;
    serviceTier?: GeminiServiceTier;
  },
): Promise<{ base64: string; mimeType: string; model: string }> {
  const apiKeys = getApiKeys();
  if (!apiKeys.length) throw new Error("GEMINI_API_KEY не е конфигуриран в .env");

  const finalPrompt = options?.rawPrompt
    ? prompt
    : `Generate a photorealistic 3D Blender cinematic vertical (9:16 aspect ratio) atmospheric scene for an Islamic short video. Topic/Mood: ${prompt}. STRICTLY NO PEOPLE, NO HUMAN FIGURES, NO FACES, NO HANDS, NO ANIMALS, NO TEXT OR LETTERS. Pure atmospheric 3D cinematic visuals.`;

  const imageModels = await resolveLatestGeminiModels(apiKeys[0], { surface: "image" });
  let lastError = "";
  const refParts = (options?.referenceImages || []).slice(0, 3).map((img) => ({
    inlineData: { mimeType: img.mimeType, data: img.base64 },
  }));
  const timeoutMs = options?.timeoutMs ?? GEMINI_IMAGE_TIMEOUT_MS;

  const buildBody = (withSize: boolean): Record<string, any> => ({
    contents: [
      {
        role: "user",
        parts: [...refParts, { text: finalPrompt }],
      },
    ],
    generationConfig: {
      responseModalities: ["IMAGE"],
      imageConfig: {
        aspectRatio: options?.aspectRatio || "9:16",
        ...(withSize && options?.imageSize ? { imageSize: options.imageSize } : {}),
      },
    },
  });

  for (const apiKey of apiKeys) {
    for (const imgModel of imageModels) {
      let attempt = await postGeminiGenerateContentWithFlexFallback({
        model: imgModel,
        apiKey,
        body: buildBody(true),
        timeoutMs,
        flexTimeoutMs: 40_000,
        serviceTier: options?.serviceTier,
      });
      // Some model revisions reject `imageSize` with INVALID_ARGUMENT — retry once without it.
      if (attempt.res && attempt.res.status === 400 && options?.imageSize) {
        await attempt.res.text().catch(() => {});
        attempt = await postGeminiGenerateContentWithFlexFallback({
          model: imgModel,
          apiKey,
          body: buildBody(false),
          timeoutMs,
          flexTimeoutMs: 40_000,
          serviceTier: options?.serviceTier,
        });
      }
      const res = attempt.res;
      if (!res) {
        lastError = `[${imgModel}] timeout/network (${Math.round(timeoutMs / 1000)}s)`;
        continue;
      }

      if (res.ok) {
        try {
          const json = await res.json();
          const servedTier = detectServedServiceTier(res, json, attempt.requestedTier);
          recordGeminiUsage(imgModel, servedTier, json?.usageMetadata);
          const parts = json.candidates?.[0]?.content?.parts ?? [];
          for (const p of parts) {
            if (p.inlineData?.data) {
              return {
                base64: p.inlineData.data,
                mimeType: p.inlineData.mimeType || "image/jpeg",
                model: imgModel,
              };
            }
          }
          lastError = `[${imgModel}] no image inlineData in response`;
        } catch (parseErr: any) {
          lastError = `[${imgModel}] invalid JSON: ${String(parseErr?.message || parseErr).slice(0, 120)}`;
        }
      } else {
        const errTxt = await res.text().catch(() => "");
        lastError = `[${imgModel} статус ${res.status}] ${errTxt.slice(0, 150)}`;
        if (res.status === 402) {
          throw new Error(
            `Изчерпани са кредитите за Gemini API в Google AI Studio (статус 402). (${lastError})`,
          );
        }
      }
    }
  }

  throw new Error(`Грешка при генериране на изображение от Gemini: ${lastError}`);
}

/**
 * Uses Gemini to perfectly align translated text (Bulgarian) to exact Arabic word timings.
 * Returns an array of word timings for the target language.
 */
export async function alignCrossLingualSubtitles(
  ayahBounds: any[]
): Promise<{ word: string; start: number; end: number }[]> {
  const apiKeys = getApiKeys();
  if (!apiKeys.length) throw new Error("GEMINI_API_KEY не е конфигуриран в .env");

  const promptText = `Ти си експерт по видео субтитри и лингвистика. Твоята задача е да синхронизираш БЪЛГАРСКИТЕ преведени думи с точните времеви маркери (start/end) на изговорените АРАБСКИ думи.
По-долу има списък с аяти. За всеки аят имаш:
1. Арабските думи и техните точни времеви маркери в секунди.
2. Българският превод за този аят.

Моля, разпредели българските думи по време, така че да съвпадат максимално точно със смисъла на арабските думи. Ако една българска дума покрива няколко арабски, събери времето им. Ако няколко български думи покриват една арабска, раздели времето й по равно между тях. Българските думи трябва да са в оригиналния си ред. Времевите маркери трябва да са плавни и логични (да не избързват).

ВЪРНИ САМО ВАЛИДЕН JSON масив от обекти, без markdown форматиране, без обяснения. Формат:
[
  { "word": "Слава", "start": 0.52, "end": 0.95 },
  { "word": "на", "start": 0.95, "end": 1.2 }
]

Ето данните за синхронизация:
${ayahBounds.map(a => `
АЯТ ${a.ayah}:
Български превод: ${a.bulgarian}
Арабски тайминги: ${JSON.stringify(a.segments?.map((s:any) => ({ word: s.arabic, start: s.start, end: s.end })) || [])}
`).join('\n')}
`;

  try {
    const rawResponse = await geminiChat(
      "gemini-3.1-pro",
      [{ role: "user", content: promptText }],
      true,
      false,
      { role: "orchestrator" },
    );

    const fenced = rawResponse.match(/```(?:json)?\s*([\s\S]*?)```/i);
    let jsonStr = (fenced ? fenced[1] : rawResponse).trim();
    if (!jsonStr.startsWith("[")) {
      const startIdx = jsonStr.indexOf("[");
      const endIdx = jsonStr.lastIndexOf("]");
      if (startIdx !== -1 && endIdx > startIdx) {
        jsonStr = jsonStr.slice(startIdx, endIdx + 1);
      }
    }
    const timings = JSON.parse(jsonStr);
    return Array.isArray(timings) ? timings : [];
  } catch (e) {
    console.warn("[gemini] Cross-lingual alignment failed to parse JSON:", e);
    return [];
  }
}
