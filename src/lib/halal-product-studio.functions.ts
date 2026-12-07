/// <reference path="../types/declarations.d.ts" />
import { createServerFn } from "@tanstack/react-start";
import {
  halalProductRenderInputSchema,
  halalProductScriptInputSchema,
} from "./api-security";
import { geminiChat } from "./gemini";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";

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
    labelBg: "Арабски Мускус / Атар (0% алкохол)",
    badgeBg: "💧 Сунна Благоухание",
    defaultProductName: "White Musk Tahara & Royal Oud (12 ml рол-он)",
    defaultPriceBgn: "29 лв.",
    defaultKeyBenefit: "100% безалкохолно концентрирано масло, трайност над 12 часа, идеално за Джума и всеки ден",
    filmingTipBg:
      "Заснеми 15–20 сек. на тъмен мрамор/дърво: бавно отваряне на шишенцето само с ръка, нанасяне на 1 капка на китката/яката, близък план на кристалното шише. 0% музика, само тих реален звук.",
    sampleHookBg: "Знаете ли защо истинският безалкохолен мускус държи аромат от Фаджр до Иша?",
    defaultHashtags: "#мускус #арабскипарфюм #ислямбългария #ислямбг #подарък #сунна",
  },
  {
    id: "orthopedic_rug",
    labelBg: "Ортопедично кадифено килимче (Сеждаде)",
    badgeBg: "🕌 Комфорт в Намаза",
    defaultProductName: "Ортопедично кадифено килимче с мемори пяна",
    defaultPriceBgn: "69 лв.",
    defaultKeyBenefit: "Дебела мемори пяна за защита на коленете и ставите, луксозно меко кадифе, идеално за родители и дома",
    filmingTipBg:
      "Заснеми 15–22 сек.: бавно разгъване на килимчето, натиск с длан върху мемори пяната (показва мекотата!), близък кадър на златната бродерия. 0% музика, 0% лица.",
    sampleHookBg: "Подарък за майка и баща, който ще използват 5 пъти всеки ден с благодарност.",
    defaultHashtags: "#килимчезанамаз #сеждаде #намаз #ислямбългария #подаръкзамайка #ислямбг",
  },
  {
    id: "gift_box",
    labelBg: "Луксозен Подаръчен Комплект (Кутия)",
    badgeBg: "🎁 Садака Джария Подарък",
    defaultProductName: "Подаръчна кутия: Ортопедично килимче + Мускус 12 ml + Тесбих",
    defaultPriceBgn: "109 лв.",
    defaultKeyBenefit: "Готова черна кутия със златно фолио и картичка с дуа — най-достойният подарък за близък",
    filmingTipBg:
      "Заснеми 18–25 сек. тип „Опаковаме поръчка“: поставяне на сгънатото килимче, мускуса и картичката с дуа в черната кутия и завързване на златна панделка. Само ръце!",
    sampleHookBg: "Когато искате подаръкът Ви да носи полза и награда всеки ден, не само за един миг.",
    defaultHashtags: "#ислямскиподарък #подаръчнакутия #мускус #килимчезанамаз #ислямбългария #ислямбг",
  },
  {
    id: "modest_apparel",
    labelBg: "Салафи скромно облекло (Абая / Хиджаб / Камис)",
    badgeBg: "🌿 Скромност & Качество",
    defaultProductName: "Свободна абая от дишаща мединска коприна / Мъжки памучен камис",
    defaultPriceBgn: "89 лв.",
    defaultKeyBenefit: "Плътна непрозрачна материя, свободна скромна кройка без очертаване, лесна поддръжка",
    filmingTipBg:
      "СТРОГО ХАЛАЛ ЗАСНЕМАНЕ: Без женски тела, лица или табаррудж! Снимай дрехата сгъната на маса или на дървена закачалка, близък тест на плата на светлина (доказва непрозрачност) и опаковане.",
    sampleHookBg: "Непрозрачен, дишащ плат и свободна кройка — вижте материята отблизо.",
    defaultHashtags: "#абая #хиджаб #камис #ислямскооблекло #ислямбългария #ислямбг",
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
  let triggerWord = "ЦЕНА";
  if (input.categoryId === "musk_attar") {
    triggerWord = "МУСКУС";
    scriptText = `Истинското благоухание по Сунната не съдържа капка алкохол. ${name} носи чист, траен аромат — ${benefit}. Само една капка е достатъчна за целия ден и за петъчния Джума намаз. Поръчайте бързо с Еконт и преглед от линка в профила, или напишете „МУСКУС“ в коментар.`;
  } else if (input.categoryId === "orthopedic_rug") {
    triggerWord = "КИЛИМЧЕ";
    scriptText = `Ако коленете Ви или на Вашите родители се уморяват по време на намаз, вижте това решение. ${name} — ${benefit}. Всеки поклон става спокоен и съсредоточен с хушу. Поръчайте с Еконт и преглед от линка в профила, или напишете „КИЛИМЧЕ“ в коментар.`;
  } else if (input.categoryId === "gift_box") {
    triggerWord = "ПОДАРЪК";
    scriptText = `Най-ценният подарък е онзи, който носи полза пет пъти всеки ден. ${name} — ${benefit}. Подготвен с уважение и внимание към всеки детайл за Вашите близки. Поръчайте с Еконт и преглед от линка в профила, или напишете „ПОДАРЪК“ в коментар.`;
  } else {
    triggerWord = "АБАЯ";
    scriptText = `Скромното облекло започва с качествена, непрозрачна и дишаща материя. ${name} — ${benefit}. Създадено за спокойствие, достойнство и комфорт през целия ден. Разгледайте моделите в линка в профила с Еконт и преглед, или напишете „ЦЕНА“ в коментар.`;
  }

  const cleanScript = sanitizeTheologicalRespect(scriptText);
  const words = cleanScript.split(/\s+/).filter(Boolean);
  const title = `${name.slice(0, 56)}`;
  const storeLine = input.storeName?.trim() ? ` • ${input.storeName.trim()}` : "";
  const caption = sanitizeTheologicalRespect(
    `✨ ${name} (${price})${storeLine}\n\n${benefit}.\n📦 Бърза доставка с Еконт / Спиди + опция Преглед преди плащане!\n👇 Поръчайте директно от кликаемия линк в профила @orhan.islam или напишете „${triggerWord}“ в коментар 🤍\n\n${preset.defaultHashtags}`,
  );
  const pinnedComment = sanitizeTheologicalRespect(
    `🤍 Ас-саляму алейкум! ${name} (${price}) е наличен в кликаемия линк в профила ни (@orhan.islam) с Еконт/Спиди и Преглед. Напишете „${triggerWord}“ ако имате въпрос!`,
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
