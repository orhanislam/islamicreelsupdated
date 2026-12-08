/**
 * Professional Social Media Caption Formatting Utility
 * TikTok SEO Expert + Salafi AI Shaykh (по манхаджа на ас-Саляф ас-Салих)
 * Generates broadcast-grade, high-conversion, search-indexed captions for
 * TikTok, Instagram Reels, and YouTube Shorts.
 */

import { sanitizeTheologicalRespect } from "./theological-sanitizer";
import {
  buildSeriesBadgeForTitle,
  extractCanonicalScriptureCitation,
  generatePinnedFirstComment,
  generateTikTokSearchTriggerPack,
  lookupVerbatimScriptureTextBg,
} from "./viral-strategy";

export { generatePinnedFirstComment, generateTikTokSearchTriggerPack };

/**
 * Extracts the clean topic/theme from a proposal title.
 * Example: "[Коран 13:28] Покоят на сърцата" → "Покоят на сърцата"
 * Example: "Покоят на сърцата" → "Покоят на сърцата"
 */
export function extractTopicFromTitle(rawTitle: string): string {
  if (!rawTitle || typeof rawTitle !== "string") return "";
  // Strip leading bracketed citations like [Коран 13:28], [Сахих ал-Бухари #6424]
  let topic = rawTitle
    .replace(/^\s*\[[^\]]*\]\s*/g, "")
    .replace(/^[:\-–—•_━═─\s]+/, "")
    .trim();

  // Strip any long divider stripes or repeated hyphens/dashes (e.g. --------------------------- or ━━━━━━━━━━━━━━━━)
  topic = topic.replace(/[-–—_━═─]{2,}/g, " ").trim();

  // Replace standalone dashes used as separators (e.g. " - ", " — ", " – ") with clean bullet " • "
  topic = topic.replace(/\s+[-–—]+\s+/g, " • ").trim();

  // Fallback: split on "•" or "—"
  if (!topic && rawTitle.includes("•")) topic = rawTitle.split("•").slice(1).join("•").trim();
  if (!topic && rawTitle.includes("—")) topic = rawTitle.split("—").slice(1).join("—").trim();

  // Clean trailing punctuation
  topic = topic.replace(/[:\-–—•_━═─\s]+$/, "").trim();

  return topic || rawTitle.trim();
}

/**
 * Extracts the citation/reference block from a title.
 * Example: "[Коран 13:28] Покоят на сърцата" → "[Коран 13:28]"
 * Example: "Покоят на сърцата" → ""
 */
export function extractCitationFromTitle(rawTitle: string): string {
  if (!rawTitle || typeof rawTitle !== "string") return "";
  const match = rawTitle.match(/^\s*(\[[^\]]+\])/);
  return match ? match[1].trim() : "";
}

/**
 * Generates an elite TikTok-search-optimized SEO headline without dashes or long stripes.
 * Follows TikTok Search ranking best practices (front-loaded keyword, authentic Dalil citation,
 * emotional/spiritual hook, max ~80 chars).
 *
 * Example output:
 *   "✨ Покоят на сърцата | Свещеният Коран [13:28] 📖"
 *   "✨ Скритата милост | Сахих ал-Бухари #6424 📜"
 */
export function generateTikTokSEOTitle(
  rawTitleOrObj: string | { title?: string } | null | undefined,
): string {
  const rawTitle =
    typeof rawTitleOrObj === "string"
      ? rawTitleOrObj
      : rawTitleOrObj && typeof rawTitleOrObj === "object" && typeof rawTitleOrObj.title === "string"
      ? rawTitleOrObj.title
      : "";
  if (!rawTitle) return "✨ Ислямска мъдрост 📖";

  // Clean any long stripes or multiple dashes first
  const cleanRaw = rawTitle
    .replace(/[-–—_━═─]{2,}/g, " ")
    .replace(/\s+[-–—]+\s+/g, " • ")
    .replace(/\s{2,}/g, " ")
    .trim();

  const topic = extractTopicFromTitle(cleanRaw);
  const citation = extractCitationFromTitle(cleanRaw) || extractCitationFromTitle(rawTitle);

  if (!topic) return cleanRaw || "✨ Ислямска мъдрост 📖";

  // Ensure topic has no lingering dashes/stripes
  const sanitizedTopic = topic
    .replace(/[-–—_━═─]{2,}/g, " ")
    .replace(/\s+[-–—]+\s+/g, " • ")
    .replace(/^[:\-–—•\s]+/, "")
    .replace(/[:\-–—•\s]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  // Determine emoji suffix by citation type
  let suffix = "";
  if (citation) {
    if (/коран|сура|quran/i.test(citation)) suffix = " 📖";
    else if (/бухари|муслим|тирмизи|навауи|хадис/i.test(citation)) suffix = " 📜";
    else suffix = " ✨";
  } else {
    suffix = " 🌿";
  }

  // Build clean citation label for headline
  let citationLabel = citation;
  if (citationLabel) {
    citationLabel = citationLabel.replace(/^\[|\]$/g, ""); // strip outer brackets
    // e.g. "Коран 13:28" → "Свещеният Коран [13:28]"
    const quranMatch = citationLabel.match(/Коран\s+(\d+:\d+)/i);
    const hadithMatch = citationLabel.match(/(Сахих\s+ал-\w+|Сунан\s+\w+|Навауи\s*40)\s*#?\s*(\d+)/i);
    if (quranMatch) {
      citationLabel = `Свещеният Коран [${quranMatch[1]}]`;
    } else if (hadithMatch) {
      citationLabel = `${hadithMatch[1]} #${hadithMatch[2]}`;
    }
  }

  if (citationLabel) {
    return `✨ ${sanitizedTopic} | ${citationLabel}${suffix}`;
  }
  return `✨ ${sanitizedTopic}${suffix}`;
}

/**
 * Generates high-ranking Bulgarian Islamic keywords for TikTok SEO & search indexing.
 * Does NOT contain the label "TikTok SEO" so the caption stays clean, organic, and professional.
 */
export function generateTikTokKeywords(
  title: string,
  summary?: string,
  opts?: CaptionOptions
): string {
  const topic = extractTopicFromTitle(title);
  const citation = extractCitationFromTitle(title);
  const corpus = `${title} ${summary || ""} ${opts?.dalilText || ""} ${opts?.explanation || ""} ${opts?.actionStep || ""}`.toLowerCase();

  const keywords: string[] = [];

  // 1. Primary topic keyword
  if (topic) {
    const cleanTopicLower = topic.toLowerCase();
    keywords.push(cleanTopicLower);
  }

  // 2. Thematic Islamic expansions based on semantic analysis of content
  if (/мълча|език|думи|говорене|говори/i.test(corpus)) {
    keywords.push("мълчание в исляма", "пази езика", "добро или мълчание", "грехове на езика");
  }
  if (/покой|тревог|тревожност|сърц|спокой|паник|тъга/i.test(corpus)) {
    keywords.push("покой на сърцето", "дуа за спокойствие", "тревожност в исляма", "успокоение на душата", "тъга и депресия ислям");
  }
  if (/покая|тауб|прошк|грях|грехове|опрощ|истигфар/i.test(corpus)) {
    keywords.push("покаяние в исляма", "тауба", "опрощение на грехове", "как да се покаем", "истигфар", "милост от аллах");
  }
  if (/търпени|сабр|изпитани|трудност|болка/i.test(corpus)) {
    keywords.push("сабр", "търпение в исляма", "изпитания в живота", "трудност и облекчение", "награда за търпение");
  }
  if (/упован|тауаккул|страх|кадар|съдба|довер/i.test(corpus)) {
    keywords.push("тауаккул", "упование на аллах", "съдба и кадар", "страх от бъдещето", "доверие в аллах");
  }
  if (/намаз|молитв|салят|кланя/i.test(corpus)) {
    keywords.push("намаз", "как се прави намаз", "молитва в исляма", "редовен намаз", "хушу в намаза");
  }
  if (/благодарн|шукр|ризк|препитани|берекет|изобили/i.test(corpus)) {
    keywords.push("благодарност към аллах", "шукр", "ризк и берекет", "препитание в исляма");
  }
  if (/смърт|ахирет|съдния ден|гроб|дженнет|рай|джехеннем/i.test(corpus)) {
    keywords.push("смъртта в исляма", "ахирет", "съдния ден", "дженнет", "подготовка за ахирет");
  }
  if (/родител|майк|баща/i.test(corpus)) {
    keywords.push("уважение към родителите", "майката в исляма", "добро към родителите", "рай под краката на майките");
  }
  if (/ихсан|добро|милосърд|съвършен/i.test(corpus)) {
    keywords.push("ихсан", "милосърдие в исляма", "добри дела", "съвършенство в делата");
  }
  if (/таухид|ихлас|единобож|ширк/i.test(corpus)) {
    keywords.push("чист таухид", "единобожие", "ихлас", "вяра в единния аллах");
  }
  if (/уроки|завист|синьо\s*око|назар|амулет|рукя/i.test(corpus)) {
    keywords.push("защита от завист", "уроки в исляма", "автентична рукя", "сура ал фаляк", "суеверия");
  }
  if (/петък|джум|кахф|салават/i.test(corpus)) {
    keywords.push("петъчен намаз", "сунна в петък", "сура ал кахф", "салават за пророка");
  }
  if (/дуа|зикр/i.test(corpus)) {
    keywords.push("искрена дуа", "приета дуа", "споменаване на аллах", "зикр");
  }

  // 3. Scripture citations
  if (/коран|сура|quran/i.test(citation + corpus)) {
    keywords.push("коран на български", "свещения коран", "аяти от корана");
  }
  if (/бухари|муслим|тирмизи|навауи|хадис/i.test(citation + corpus)) {
    keywords.push("сахих хадиси", "сунна на пророка", "хадиси на български");
  }

  // 4. Core evergreen Bulgarian TikTok discovery terms
  keywords.push("ислямски видеа", "ислям българия", "ислямско напомняне", "мюсюлмани", "вяра");

  // Deduplicate case-insensitively and keep top 10-12
  const seen = new Set<string>();
  const uniqueKeywords: string[] = [];
  for (const kw of keywords) {
    const norm = kw.trim().toLowerCase();
    if (norm && !seen.has(norm)) {
      seen.add(norm);
      uniqueKeywords.push(norm);
    }
  }

  return uniqueKeywords.slice(0, 12).join(", ");
}

/**
 * Converts dynamic topic keywords and content context into optimal TikTok hashtags.
 * TikTok algorithmic best practice: 5 to 8 focused, high-relevance hashtags
 * (prevents shadowbanning / hashtag stuffing while maximizing search indexing).
 */
export function generateTikTokHashtags(
  title: string,
  summary?: string,
  opts?: CaptionOptions,
  maxTags: number = 6
): string {
  const corpus = `${title} ${summary || ""} ${opts?.dalilText || ""} ${opts?.explanation || ""} ${opts?.actionStep || ""}`.toLowerCase();
  const citation = extractCitationFromTitle(title);

  const tags: string[] = [];

  // 1. Verified high-volume Bulgarian TikTok Search anchor tags (from live TikTok BG keyword data)
  if (/коран|сура|quran/i.test(citation + corpus)) {
    tags.push("#кораннабългарски", "#коран");
  } else if (/бухари|муслим|тирмизи|навауи|хадис/i.test(citation + corpus)) {
    tags.push("#хадис", "#сунна");
  } else {
    tags.push("#кораннабългарски");
  }
  tags.push("#ислямбългария", "#ислямбг");

  // 2. Targeted thematic hashtags (1-2 exact topic tags)
  if (/мълча|език|думи|говорене/i.test(corpus)) {
    tags.push("#пазиЕзика", "#напомняне");
  } else if (/покой|тревог|тревожност|сърц|спокой|паник/i.test(corpus)) {
    tags.push("#покой", "#дуа");
  } else if (/покая|тауб|прошк|грях|грехове|истигфар/i.test(corpus)) {
    tags.push("#покаяние", "#истигфар");
  } else if (/търпени|сабр|изпитани|болка/i.test(corpus)) {
    tags.push("#сабр", "#търпение");
  } else if (/упован|тауаккул|страх|кадар|съдба/i.test(corpus)) {
    tags.push("#тауаккул", "#дуа");
  } else if (/намаз|молитв|салят/i.test(corpus)) {
    tags.push("#намаз", "#молитва");
  } else if (/благодарн|шукр|ризк|препитани|берекет/i.test(corpus)) {
    tags.push("#ризк", "#благодарност");
  } else if (/смърт|ахирет|съдния ден|дженнет|рай/i.test(corpus)) {
    tags.push("#ахирет", "#дженнет");
  } else if (/родител|майк|баща/i.test(corpus)) {
    tags.push("#родители", "#напомняне");
  } else if (/уроки|завист|синьо\s*око|назар|амулет|рукя/i.test(corpus)) {
    tags.push("#таухид", "#рукя");
  } else if (/петък|джум|кахф|салават/i.test(corpus)) {
    tags.push("#джума", "#салават");
  } else if (/таухид|ихлас|единобож|ширк/i.test(corpus)) {
    tags.push("#таухид", "#ихлас");
  } else {
    tags.push("#дуа", "#напомняне");
  }

  // Fallback evergreen community tag if room remains
  tags.push("#напомняне");

  // Deduplicate and cap strictly to 5–6 focused hashtags (zero hashtag stuffing)
  const seen = new Set<string>();
  const finalTags: string[] = [];
  for (const tag of tags) {
    const lower = tag.toLowerCase();
    if (tag && !seen.has(lower)) {
      seen.add(lower);
      finalTags.push(tag);
      if (finalTags.length >= maxTags) break;
    }
  }

  return finalTags.join(" ");
}

/**
 * Main broadcast-grade caption formatter.
 * Produces a complete, professional TikTok/Reels/Shorts caption:
 *
 * 1. 🏆 Title (SEO & Search-indexed, high-CTR)
 * 2. 🎯 Curiosity Hook
 * 3. 📖 Authentic Dalil (Quran Ayah or Sahih Hadith)
 * 4. 💎 Salafi AI Shaykh Sharh (Explanation)
 * 5. 📌 Sunnah Action OR Dua
 * 6. 🔄 Save & Share CTA (Sadaka Jariya hadith от Сахих Муслим)
 * 7. #️⃣ Optimal TikTok Hashtags (5 to 8 targeted topic keywords as hashtags)
 *
 * Note: SEO keywords are organically embedded within the text body itself.
 * No visible "TikTok SEO" or "Ключови думи" labels are included in the caption.
 */
export interface CaptionOptions {
  /** The full proposal title, e.g. "[Коран 13:28] Покоят на сърцата" */
  title: string;
  /** Short Bulgarian summary / description */
  summary?: string;
  /** Hook question from scriptWorkflow (first 2-3 seconds) */
  hookQuestion?: string;
  /** The authentic Dalil text (Quran ayah or Hadith text in Bulgarian) */
  dalilText?: string;
  /** The explanation/sharh from Salafi AI Shaykh */
  explanation?: string;
  /** The action step or Dua */
  actionStep?: string;
  /** Whether this is a Quran ayah (affects citation label) */
  isQuran?: boolean;
}

export function formatViralSocialCaption(
  titleOrRaw:
    | string
    | {
        title?: string;
        summaryBg?: string;
        fullDalilText?: string;
        surah?: number;
        scriptWorkflow?: {
          hookQuestion?: string;
          dalilText?: string;
          explanation?: string;
          actionStep?: string;
        };
      },
  summary?: string,
  opts?: CaptionOptions
): string {
  const objInput =
    titleOrRaw && typeof titleOrRaw === "object" ? titleOrRaw : undefined;
  const resolvedTitleRaw =
    typeof titleOrRaw === "string"
      ? titleOrRaw
      : objInput?.title || "";

  // Merge opts, object input, and top-level args safely
  const title = String(opts?.title || resolvedTitleRaw || "Ислямска мъдрост").trim();
  const summaryText = String(opts?.summary || summary || objInput?.summaryBg || "").trim();
  const hookQuestion = String(opts?.hookQuestion || objInput?.scriptWorkflow?.hookQuestion || "").trim();
  const dalilText = String(
    opts?.dalilText || objInput?.fullDalilText || objInput?.scriptWorkflow?.dalilText || "",
  ).trim();
  const explanation = String(
    opts?.explanation || objInput?.scriptWorkflow?.explanation || "",
  ).trim();
  const actionStep = String(
    opts?.actionStep || objInput?.scriptWorkflow?.actionStep || "",
  ).trim();

  // ── 1. Compact High-CTR SEO Headline + Series Badge ──────────────────────
  const seoTitle = generateTikTokSEOTitle(title);
  const seriesBadge = buildSeriesBadgeForTitle(title);

  // ── 2. Compact 1-Sentence Curiosity / Benefit Line + Verbatim Dalil Excerpt ──
  const trimToChars = (txt: string, maxLen: number): string => {
    const clean = txt
      .replace(/^(?:обяснение|поука|sharh|explanation|действие|напътствие|дуа)\s*:\s*/i, "")
      .replace(/[.!,;:]+\?/g, "?")
      .replace(/\?+\./g, "?")
      .replace(/\s+/g, " ")
      .trim();
    if (clean.length <= maxLen) return clean;
    const sliced = clean.slice(0, maxLen).replace(/\s+\S*$/, "").trim();
    return sliced.endsWith(".") || sliced.endsWith("!") || sliced.endsWith("?") ? sliced : `${sliced}…`;
  };

  const canonicalCitation = extractCanonicalScriptureCitation(title);
  const verbatimQuoteFull = lookupVerbatimScriptureTextBg(canonicalCitation, dalilText);
  let quoteBlock = "";
  if (verbatimQuoteFull) {
    const innerQ = verbatimQuoteFull.replace(/^[„“"]+|[„“"]+$/g, "").trim();
    let trimmedQ = innerQ;
    if (trimmedQ.length > 155) {
      const sl = trimmedQ.slice(0, 155);
      const sentEnd = Math.max(sl.lastIndexOf("."), sl.lastIndexOf("!"), sl.lastIndexOf("?"));
      trimmedQ = sentEnd > 50 ? sl.slice(0, sentEnd + 1) : `${sl.replace(/\s+\S*$/, "").trim()}`;
      if (!/[.!?]$/.test(trimmedQ)) trimmedQ += ".";
    }
    const icon = canonicalCitation?.type === "hadith" ? "📜" : "📖";
    const refLabel = canonicalCitation?.canonicalRefBg || (canonicalCitation?.type === "hadith" ? "Хадис" : "Свещен Коран");
    quoteBlock = `${icon} ${refLabel}: „${trimmedQ}“`;
  }

  const primaryHook = hookQuestion
    ? trimToChars(hookQuestion, quoteBlock ? 110 : 135)
    : summaryText
      ? trimToChars(summaryText, quoteBlock ? 110 : 135)
      : explanation
        ? trimToChars(explanation, quoteBlock ? 110 : 135)
        : "";

  const ctaCorpus = `${title} ${summaryText} ${dalilText} ${explanation} ${actionStep}`.toLowerCase();
  const isQuranSource = opts?.isQuran || /коран|сура|quran/i.test(title);
  const searchAnchor = isQuranSource
    ? "Коран на български • Покой за сърцето (Ислям България)"
    : "Сахих хадис на български • Сунна и напомняне (Ислям България)";

  let commentWord = "„Амин“";
  if (/покая|тауб|прошк|грях|грехове|истигфар/i.test(ctaCorpus)) {
    commentWord = "„Астагфируллах“";
  } else if (/благодарн|шукр|ризк|препитани|берекет/i.test(ctaCorpus)) {
    commentWord = "„Алхамдулиллях“";
  } else if (/упован|тауаккул|уроки|завист|рукя|синьо\s*око|назар/i.test(ctaCorpus)) {
    commentWord = "„Хасбияллаху уа ни'мал уакил“";
  } else if (/петък|джум|кахф|салават/i.test(ctaCorpus)) {
    commentWord = "салават за Пророка ﷺ";
  }

  // ── 3. Focused Bulgarian TikTok Search Hashtags (5–6 tags) ───────────────
  const hashtags = generateTikTokHashtags(title, summaryText, opts, 6);

  // ── Compose Crisp TikTok Search-Indexed Caption (<=600 chars) ─────────────
  const lines: string[] = [seoTitle];
  if (primaryHook) {
    lines.push(primaryHook);
  }
  if (quoteBlock) {
    lines.push(quoteBlock);
  }
  lines.push(`${seriesBadge} • ${searchAnchor}`);
  lines.push(`📌 Съхранете • ➕ Последвайте за следващата част • 💬 Напишете ${commentWord} 🤍`);
  lines.push(hashtags);

  let rawCaption = lines.filter(Boolean).join("\n\n");
  if (rawCaption.length > 595 && quoteBlock && primaryHook) {
    // Keep verbatim quote & drop redundant hook truncation if over budget
    const compactLines = [seoTitle, quoteBlock, `${seriesBadge} • ${searchAnchor}`, `📌 Съхранете • ➕ Последвайте • 💬 Напишете ${commentWord} 🤍`, hashtags];
    rawCaption = compactLines.filter(Boolean).join("\n\n");
  }

  // Strip any accidental artificial label lines and long stripes
  rawCaption = rawCaption
    .replace(/(?:🔍\s*)?(?:tiktok\s*seo|ключови\s*думи)\s*:[^\n]*\n?/gi, "")
    .replace(/[-–—_━═─]{2,}/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return sanitizeTheologicalRespect(rawCaption);
}

/**
 * Extracts ONLY the separated TikTok SEO Description + Hashtags (without the top SEO Title line),
 * useful when copying Title and Description separately.
 */
export function extractTikTokDescriptionBody(fullCaption: string, fallbackTitle?: string): string {
  const raw = String(fullCaption || "").trim();
  if (!raw) {
    return fallbackTitle ? formatViralSocialCaption(fallbackTitle) : "";
  }
  if (raw.includes("✦ ✦ ✦")) {
    return raw.split("✦ ✦ ✦").slice(1).join("✦ ✦ ✦").trim();
  }
  const lines = raw.split(/\r?\n/);
  if (lines.length > 1) {
    return lines.slice(1).join("\n").trim();
  }
  return raw;
}
