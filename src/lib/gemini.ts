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
    models?: string[];
    role?: "orchestrator" | "executor";
    thinkingLevel?: "low" | "medium" | "high";
  },
): Promise<string> {
  const apiKeys = getApiKeys();
  if (!apiKeys.length) throw new Error("GEMINI_API_KEY не е конфигуриран в .env");
  let lastErrorMsg = "";

  // Convert OpenAI messages to Gemini format
  let systemInstruction: any = undefined;
  let contents = messages
    .filter((m) => {
      if (m.role === "system") { systemInstruction = { parts: [{ text: m.content }] }; return false; }
      return true;
    })
    .map((m) => {
      const textContent = (m.content && m.content.trim().length > 0) ? m.content : " ";
      return {
        role: m.role === "assistant" || m.role === "model" ? "model" : "user",
        parts: [{ text: textContent }],
      };
    });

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

  const fetchWithModel = async (modelName: string, apiKey: string) => {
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

    return fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
      options?.timeoutMs ?? GEMINI_CHAT_TIMEOUT_MS,
      () => {
        lastErrorMsg = `[${modelName}] timeout ${options?.timeoutMs ?? GEMINI_CHAT_TIMEOUT_MS}ms`;
      },
    );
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

  // Pass 1: Try each API key and each model immediately
  for (const currentKey of apiKeys) {
    for (const currentModel of uniqueModels) {
      const res = await fetchWithModel(currentModel, currentKey).catch(() => null);
      if (res && res.ok) {
        const json = await res.json();
        const content = extractNonThoughtText(json);
        if (content) return content;
      }
      if (res) {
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

  // Pass 2: Wait 2 seconds and retry top fallback model
  await new Promise((r) => setTimeout(r, 2000));
  const fallbackRetryModel = uniqueModels.includes("gemini-4-hydrogen")
    ? "gemini-4-hydrogen"
    : uniqueModels[0] || "gemini-4-hydrogen";
  const retryRes = await fetchWithModel(fallbackRetryModel, apiKeys[apiKeys.length - 1]).catch(() => null);
  if (retryRes && retryRes.ok) {
    const json = await retryRes.json();
    const content = extractNonThoughtText(json);
    if (content) return content;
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
  options?: { jsonMode?: boolean; timeoutMs?: number },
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
        const res = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${vModel}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          },
          options?.timeoutMs ?? GEMINI_VISION_TIMEOUT_MS,
        );
        if (!res) {
          lastErrorMsg = `${vModel}: timeout/network`;
          continue;
        }

        if (!res.ok) {
          const errTxt = await res.text().catch(() => "");
          lastErrorMsg = `${vModel}: ${res.status} ${res.statusText} - ${errTxt.slice(0, 150)}`;
          if (res.status === 402) {
            throw new Error(
              `Изчерпани са кредитите за Gemini API в Google AI Studio (статус 402). Заредете кредити на https://ai.studio/projects. (${lastErrorMsg})`,
            );
          }
          continue;
        }
        const json = await res.json();
        const content = extractNonThoughtText(json);
        if (content) return content;
      } catch (e: any) {
        lastErrorMsg = e.message;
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

  const buildBody = (withSize: boolean) =>
    JSON.stringify({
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
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${imgModel}:generateContent?key=${apiKey}`;
      const init = (withSize: boolean): RequestInit => ({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: buildBody(withSize),
      });
      let res = await fetchWithTimeout(url, init(true), timeoutMs);
      // Some model revisions reject `imageSize` with INVALID_ARGUMENT — retry once without it.
      if (res && res.status === 400 && options?.imageSize) {
        res = await fetchWithTimeout(url, init(false), timeoutMs);
      }
      if (!res) {
        lastError = `[${imgModel}] timeout/network (${Math.round(timeoutMs / 1000)}s)`;
        continue;
      }

      if (res && res.ok) {
        const json = await res.json();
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
      }
      if (res) {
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
    const rawResponse = await geminiChat("gemini-3.1-pro", [
      { role: "user", content: promptText }
    ], false);
    
    const jsonStr = rawResponse.replace(/```json/g, "").replace(/```/g, "").trim();
    const timings = JSON.parse(jsonStr);
    return Array.isArray(timings) ? timings : [];
  } catch (e) {
    console.warn("[gemini] Cross-lingual alignment failed to parse JSON:", e);
    return [];
  }
}
