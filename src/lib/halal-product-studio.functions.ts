/// <reference path="../types/declarations.d.ts" />
import { createServerFn } from "@tanstack/react-start";
import {
  halalProductRenderInputSchema,
  halalProductScriptInputSchema,
} from "./api-security";
import { geminiChat } from "./gemini";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";
import {
  NUR_PAZAR_STATIC_PRICING,
  eurToBulgarianWords,
  formatBgnText,
  formatEurFull,
  formatEurShort,
} from "./nur-pazar-pricing";

// Real nurpazar.com prices (single source: nur-pazar-pricing.ts) — never hardcode 10 € / 15 € again.
const MUSK_P = NUR_PAZAR_STATIC_PRICING.byType.perfume;
const RUG_P = NUR_PAZAR_STATIC_PRICING.byType.rug;
const EXTRA_P = NUR_PAZAR_STATIC_PRICING.extraItemDiscountEur;

export type HalalProductCategoryId =
  | "musk_attar"
  | "orthopedic_rug"
  | "gift_box"
  | "modest_apparel";

export interface HalalProductPreset {
  id: HalalProductCategoryId;
  labelBg: string;
  badgeBg: string;
  defaultProductName: string;
  defaultPriceBgn: string;
  defaultKeyBenefit: string;
  filmingTipBg: string;
  sampleHookBg: string;
  defaultHashtags: string;
}

export const HALAL_PRODUCT_PRESETS: readonly HalalProductPreset[] = [
  {
    id: "musk_attar",
    labelBg: "Арабски Муск Парфюми Al-Rehab (6 ml • 0% алкохол)",
    badgeBg: `💧 0% Алкохол • ${formatEurFull(MUSK_P.priceEur)}`,
    defaultProductName: "Al-Rehab Choco Musk & Musk Al Madinah (6 ml рол-он)",
    defaultPriceBgn: `${formatEurFull(MUSK_P.priceEur)} (${formatBgnText(MUSK_P.priceEur)})`,
    defaultKeyBenefit: "100% концентрирано безалкохолно парфюмно масло в стъклено рол-он шишенце 6 ml",
    filmingTipBg:
      "Заснеми 15–20 сек. на тъмно дърво: бавно отваряне на рол-он шишенцето само с ръка и близък план на опаковката. 0% музика, 0% Коран/хадиси в реклама.",
    sampleHookBg: "Търсите мек и траен ориенталски аромат в компактно рол-он шишенце без капка спирт?",
    defaultHashtags: "#нурпазар #муск #арабскипарфюм #chocomusk #парфюмбезалкохол #българия",
  },
  {
    id: "orthopedic_rug",
    labelBg: "Кадифен Килим (Сеждаде) с Противоплъзгащ Гръб",
    badgeBg: `🕌 Противоплъзгащ гръб • ${formatEurFull(RUG_P.priceEur)}`,
    defaultProductName: "Кадифен Килим (~70×110 см) с противоплъзгаща основа",
    defaultPriceBgn: `${formatEurFull(RUG_P.priceEur)} (${formatBgnText(RUG_P.priceEur)})`,
    defaultKeyBenefit: "Мек кремав микроплюш отгоре и противоплъзгащ гръб със силиконови точки против хлъзгане върху паркет и плочки",
    filmingTipBg:
      "Заснеми 15–20 сек.: разгъване на килима, докосване на мекия микроплюш и показване на долната противоплъзгаща основа със силиконови точки. 0% музика, 0% лица.",
    sampleHookBg: "Килимче, което е меко на допир и не се плъзга върху гладък паркет или плочки.",
    defaultHashtags: "#нурпазар #килим #сеждаде #уют #дом #българия",
  },
  {
    id: "gift_box",
    labelBg: `Практичен Подарък: Кадифен Килим (${formatEurShort(RUG_P.priceEur)}) + Муск Рол-он (${formatEurShort(MUSK_P.priceEur)})`,
    badgeBg: "🎁 Подарък от Нур Пазар",
    defaultProductName: `Кадифен Килим (${formatEurShort(RUG_P.priceEur)}) + Безалкохолен Муск Al-Rehab 6 ml (${formatEurShort(MUSK_P.priceEur)})`,
    defaultPriceBgn: `${formatEurFull(RUG_P.priceEur + MUSK_P.priceEur - EXTRA_P)} (общо за двата)`,
    defaultKeyBenefit: "Практичен и чист подарък за близък човек или дома — мек неплъзгащ се килим и траен рол-он муск без алкохол",
    filmingTipBg:
      "Заснеми 18–22 сек. тип „Опаковаме поръчка“: внимателно сгъване на килима и поставяне на рол-он шишенцето Al-Rehab. Само ръце, 0% музика.",
    sampleHookBg: "Когато избирате подарък за близък човек, който наистина ще се ползва с радост всеки ден.",
    defaultHashtags: "#подарък #нурпазар #муск #арабскипарфюм #килим #българия",
  },
  {
    id: "modest_apparel",
    labelBg: `Свежи Унисекс Муск Аромати: Strovolos & Blue (${formatEurShort(MUSK_P.priceEur)})`,
    badgeBg: `🌊 Свежа Линия • ${formatEurFull(MUSK_P.priceEur)}`,
    defaultProductName: "Al-Rehab Strovolos & Al-Rehab Blue (6 ml рол-он, 0% алкохол)",
    defaultPriceBgn: `${formatEurFull(MUSK_P.priceEur)} (${formatBgnText(MUSK_P.priceEur)})`,
    defaultKeyBenefit: "Свежи цитрусови, кедрови и морски нотки с чист мускус без спирт за всеки ден",
    filmingTipBg:
      "Близък кадър на стъкленото 6 ml шишенце със сребриста капачка и триъгълната кутийка Al-Rehab. 0% музика, 0% лица.",
    sampleHookBg: "Свеж цитрусов и дървесен рол-он аромат без спирт, удобен за всеки джоб.",
    defaultHashtags: "#мъжкипарфюм #арабскипарфюм #нурпазар #муск #свежаромат #българия",
  },
] as const;

export interface GeneratedProductScript {
  title: string;
  scriptText: string;
  caption: string;
  pinnedComment: string;
  estimatedSec: number;
  wordCount: number;
}

function buildFallbackProductScript(input: {
  categoryId: HalalProductCategoryId;
  productName: string;
  priceBgn: string;
  keyBenefit: string;
  storeName?: string;
}): GeneratedProductScript {
  const preset =
    HALAL_PRODUCT_PRESETS.find((p) => p.id === input.categoryId) || HALAL_PRODUCT_PRESETS[0];
  const name = input.productName.trim() || preset.defaultProductName;
  const price = input.priceBgn.trim() || preset.defaultPriceBgn;
  const benefit = input.keyBenefit.trim() || preset.defaultKeyBenefit;

  let scriptText = "";
  if (input.categoryId === "musk_attar") {
    scriptText = `Търсите чист и траен аромат без капка спирт? ${name} в магазин Нур Пазар предлага ${benefit}, сега на цена ${eurToBulgarianWords(MUSK_P.priceEur)} вместо ${eurToBulgarianWords(MUSK_P.oldPriceEur)}, и още ${eurToBulgarianWords(EXTRA_P)} отстъпка за всеки следващ продукт. Разгледайте всички осем аромата от линка в профила ни Нур Пазар точка ком с доставка по Еконт и Спиди с преглед.`;
  } else if (input.categoryId === "orthopedic_rug") {
    scriptText = `Малките детайли у дома създават истинско удобство и спокойствие. ${name} съчетава ${benefit}, сега на цена ${eurToBulgarianWords(RUG_P.priceEur)} вместо ${eurToBulgarianWords(RUG_P.oldPriceEur)} в Нур Пазар. Вижте реалните снимки и поръчайте от линка в профила ни Нур Пазар точка ком с Еконт или Спиди и преглед.`;
  } else if (input.categoryId === "gift_box") {
    scriptText = `Когато избирате подарък за близък човек, най-ценно е нещо практично за всеки ден. В Нур Пазар можете да съчетаете ${name} — ${benefit}, а за втория продукт количката сваля още ${eurToBulgarianWords(EXTRA_P)}. Поръчайте лесно от линка в профила ни Нур Пазар точка ком с доставка по Еконт и Спиди с преглед.`;
  } else {
    scriptText = `За любителите на прохладните и свежи аромати без спирт: ${name} носи ${benefit}, сега на цена ${eurToBulgarianWords(MUSK_P.priceEur)} вместо ${eurToBulgarianWords(MUSK_P.oldPriceEur)}. Открийте ги в линка в профила ни Нур Пазар точка ком с изпращане по Еконт и Спиди с опция преглед.`;
  }

  const cleanScript = sanitizeTheologicalRespect(scriptText);
  const words = cleanScript.split(/\s+/).filter(Boolean);
  const title = `${name.slice(0, 56)}`;
  const storeLine = input.storeName?.trim() ? ` • ${input.storeName.trim()}` : " • Нур Пазар";
  const caption = sanitizeTheologicalRespect(
    `🛍️ ${name} (${price})${storeLine}\n\n${benefit}.\n📦 Изпращане с Еконт и Спиди с опция Преглед (доставка за сметка на купувача).\n🔗 Поръчайте от линка в профила → nurpazar.com\n\n${preset.defaultHashtags}`,
  );
  const pinnedComment = sanitizeTheologicalRespect(
    `Здравейте! ${name} (${price}) е наличен в линка в профила ни (nurpazar.com) с доставка по Еконт/Спиди и опция Преглед.`,
  );

  return {
    title,
    scriptText: cleanScript,
    caption,
    pinnedComment,
    wordCount: words.length,
    estimatedSec: Math.max(14, Math.round(words.length * 0.42)),
  };
}

export async function generateHalalProductScriptDirect(input: {
  categoryId: HalalProductCategoryId;
  productName: string;
  priceBgn: string;
  keyBenefit: string;
  storeName?: string;
}): Promise<GeneratedProductScript> {
  const preset =
    HALAL_PRODUCT_PRESETS.find((p) => p.id === input.categoryId) || HALAL_PRODUCT_PRESETS[0];
  const fallback = buildFallbackProductScript(input);

  if (!process.env.GEMINI_API_KEY) {
    return fallback;
  }

  try {
    const prompt = `Ти си топ Салафи Халал копирайтър за TikTok онлайн магазин в България (@orhan.islam — 65% жени, 89% възрастни 25-55 г.).
Напиши кратък, достолепен, НЕнатрапчив, силно конвертиращ сценарий (СТРИКТНО 42–62 думи, 17–26 секунди!) за продукта:
- Категория: ${preset.labelBg}
- Продукт: ${input.productName || preset.defaultProductName}
- Цена: ${input.priceBgn || preset.defaultPriceBgn}
- Основна полза: ${input.keyBenefit || preset.defaultKeyBenefit}
${input.storeName ? `- Магазин: ${input.storeName}` : ""}

ПРАВИЛА:
1. 100% Салафи Халал (никакви лъжливи обещания, никаква музика, уважителен тон на „Вие“, без агресивни „КУПИ СЕГА!!!“).
2. Първите 2 секунди: пронизваща кука за реална полза (подарък със садака джария / комфорт в намаза / Сунна благоухание / качествена непрозрачна материя).
3. Финал (последни 4 сек.): спомени доставка с Еконт/Спиди и Преглед от линка в профила + подкана за ключова дума в коментар.
4. Върни САМО валиден JSON без markdown:
{
  "title": "Кратко заглавие до 50 символа",
  "scriptText": "Точният текст за озвучаване на чист български (42-62 думи, без булети и емоджита)",
  "caption": "Компактно TikTok SEO описание (250-400 символа) с 5-6 български хаштага",
  "pinnedComment": "Топъл първи коментар с цена и покана за въпрос"
}`;

    const raw = await geminiChat(
      "gemini-2.5-flash",
      [
        { role: "system", content: prompt },
        { role: "user", content: "Генерирай JSON сценария сега." },
      ],
      true,
    );
    const clean = raw.replace(/```json\s*|\s*```/g, "").trim();
    const sIdx = clean.indexOf("{");
    const eIdx = clean.lastIndexOf("}");
    if (sIdx === -1 || eIdx <= sIdx) return fallback;
    const parsed = JSON.parse(clean.slice(sIdx, eIdx + 1));
    const scriptText = sanitizeTheologicalRespect(String(parsed.scriptText || "").trim());
    if (scriptText.split(/\s+/).filter(Boolean).length < 22) return fallback;

    const words = scriptText.split(/\s+/).filter(Boolean);
    return {
      title: String(parsed.title || fallback.title).trim().slice(0, 64),
      scriptText,
      caption: sanitizeTheologicalRespect(String(parsed.caption || fallback.caption).trim()),
      pinnedComment: sanitizeTheologicalRespect(
        String(parsed.pinnedComment || fallback.pinnedComment).trim(),
      ),
      wordCount: words.length,
      estimatedSec: Math.max(14, Math.round(words.length * 0.42)),
    };
  } catch {
    return fallback;
  }
}

export const generateHalalProductScriptFn = createServerFn({ method: "POST" })
  .validator(
    (input: {
      categoryId: HalalProductCategoryId;
      productName: string;
      priceBgn: string;
      keyBenefit: string;
      storeName?: string;
    }) => halalProductScriptInputSchema.parse(input),
  )
  .handler(async ({ data }) => {
    return await generateHalalProductScriptDirect(data);
  });

export const uploadAndRenderHalalProductVideoFn = createServerFn({ method: "POST" })
  .validator(
    (input: {
      title: string;
      scriptText: string;
      caption: string;
      pinnedComment: string;
      uploadedClipId?: string;
      videoBase64?: string;
      fileName?: string;
    }) => halalProductRenderInputSchema.parse(input),
  )
  .handler(async ({ data }) => {
    const fs = (await import("fs")).promises;
    const path = await import("path");
    const BufferMod = (await import("node:buffer")).Buffer;
    const { getJobsDir, startServerRenderJobDirect } = await import("./render.functions");
    const { synthesizeHadithNarrationDirect } = await import("./tts.functions");

    const scriptText = sanitizeTheologicalRespect(String(data.scriptText || "").trim());
    if (!scriptText || scriptText.length < 15) {
      throw new Error("Моля, въведете или генерирайте сценарий за продукта.");
    }

    const jobsDir = await getJobsDir();
    let localVideoPath: string | undefined;

    if (data.uploadedClipId && /^prod_[a-zA-Z0-9_-]+\.(mp4|mov|webm|m4v)$/i.test(data.uploadedClipId.trim())) {
      const safeBasename = path.basename(data.uploadedClipId.trim());
      const candidatePath = path.join(jobsDir, "product_uploads", safeBasename);
      const st = await fs.stat(candidatePath).catch(() => null);
      if (!st || !st.isFile() || st.size < 64) {
        throw new Error("Каченият видео клип не беше открит на сървъра. Моля, изберете файла отново.");
      }
      localVideoPath = candidatePath;
    } else if (data.videoBase64 && data.videoBase64.length > 200) {
      const uploadsDir = path.join(jobsDir, "product_uploads");
      await fs.mkdir(uploadsDir, { recursive: true });
      const rawB64 = data.videoBase64.includes(",")
        ? data.videoBase64.split(",")[1]
        : data.videoBase64;
      const extRaw = path.extname(String(data.fileName || "clip.mp4")).toLowerCase();
      const safeExt = [".mp4", ".mov", ".webm", ".m4v"].includes(extRaw) ? extRaw : ".mp4";
      localVideoPath = path.join(uploadsDir, `prod_${Date.now()}_${Math.floor(Math.random() * 1000)}${safeExt}`);
      await fs.writeFile(localVideoPath, BufferMod.from(rawB64, "base64"));
    }

    // Synthesize Bulgarian studio male narration (0% music)
    const narr = await synthesizeHadithNarrationDirect(scriptText);
    if (!narr?.base64) {
      throw new Error("Неуспешно генериране на българския студиен глас за продуктовото видео.");
    }
    const audioUrl = `data:${narr.mimeType || "audio/mp3"};base64,${narr.base64}`;

    const fallbackDarkBg =
      "https://videos.pexels.com/video-files/30054113/12891205_1080_1920_30fps.mp4";

    const job = await startServerRenderJobDirect({
      title: `🛍️ ${String(data.title || "Халал Продукт").trim()}`,
      isAutopilot: false,
      data: {
        isProductShowcase: true,
        localBackgroundVideoPath: localVideoPath,
        backgroundVideoUrl: localVideoPath ? undefined : fallbackDarkBg,
        visualMode: "pexels_broll",
        quality: "1080p",
        style: "lower-third",
        subtitlePosition: "tiktok",
        tiktokTheme: "gold",
        topic: String(data.title || "Халал Продукт").trim(),
        bulgarian: scriptText,
        bulgarianWordTimings: narr.wordTimings,
        whisperAligned: Boolean(narr.whisperAligned),
        audioUrl,
        customCaption: String(data.caption || "").trim(),
        customPinnedComment: String(data.pinnedComment || "").trim(),
      },
    });

    return {
      jobId: job.jobId,
      status: job.status,
      usedUploadedClip: Boolean(localVideoPath),
    };
  });
