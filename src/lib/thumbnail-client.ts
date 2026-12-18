import { getSafeZone, type SafeZoneGeometry } from "./safe-zone";
import { TIER2_HARAM_METADATA_REGEX, type PexelsPhoto } from "./pexels.functions";

export interface ThumbnailRequest {
  title: string;
  category?: string;
  subtitle?: string;
  accentColor?: string;
  profile?: string;
  customBackgroundUrl?: string;
  jobId?: string;
  topic?: string;
  summaryBg?: string;
  themeBg?: string;
  searchQuery?: string;
  mp4FilePath?: string;
  batchIndex?: number;
}

export const HARAM_THUMB_METADATA_REGEX =
  /\b(woman|women|girl|girls|female|lady|ladies|man|men|male|guy|guys|person|people|human|humans|couple|couples|crowd|crowds|silhouette|silhouettes|shadow|shadows|hiker|hikers|tourist|tourists|traveler|travelers|model|models|portrait|face|faces|walking|standing|sitting|feet|hands|praying|dancer|statue|idol|cross|instrument)\b/i;

export const HALAL_THUMBNAIL_VISION_PROMPT = `You are an uncompromising Islamic compliance auditor adhering to orthodox Salafi standards.
Inspect this candidate thumbnail image with EXTREME ATTENTION TO THE BACKGROUND, HORIZON, RIDGES, AND DISTANCE.
REJECT AND REPLY 'HARAM: <reason>' IF ANY OF THE FOLLOWING ARE VISIBLE ANYWHERE IN THE IMAGE, NO MATTER HOW SMALL, FAR AWAY, BLURRY, SILHOUETTED, OR DISTANT:
1. ANY human beings (men, women, children, people walking on sand dunes, ridges, hills, trails, silhouettes, crowds, faces, hands, bodies). Even a tiny speck on a dune or ridge that resembles a human or woman walking is STRICTLY HARAM.
2. ANY animals, living creatures, or birds.
3. Statues, idols, religious crosses, or musical instruments.

REPLY 'HALAL' ONLY IF THE IMAGE IS 100% PURE EMPTY NATURE (mountains, oceans, sand dunes, clouds, forests, rivers, waterfalls, sky) WITH ABSOLUTELY ZERO LIVING CREATURES OR HUMAN SILHOUETTES.
Reply with exactly 'HARAM: <reason>' or 'HALAL'.`;

/**
 * Validates candidate photo metadata against multi-tier Halal exclusions.
 */
export function isThumbnailMetadataHalal(photo: Partial<PexelsPhoto>): boolean {
  if (!photo) return false;
  const meta = `${photo.alt || ""} ${photo.photographer || ""}`.toLowerCase();
  if (TIER2_HARAM_METADATA_REGEX.test(meta)) return false;
  return !HARAM_THUMB_METADATA_REGEX.test(meta);
}

/**
 * Escape XML entities for safe SVG text embedding.
 */
export function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Calibrated character-width estimator for bold uppercase Arial/sans-serif.
 */
export function estimateTitleWidth(text: string, fontSize: number): number {
  let w = 0;
  for (const char of text) {
    if (char === " ") {
      w += fontSize * 0.28;
    } else if (/[.,!?:;'"„“”«»`()[\]-]/.test(char)) {
      w += fontSize * 0.32;
    } else if (/[щжюфмшЩЖЮШФМWwMm%@]/.test(char)) {
      w += fontSize * 0.85;
    } else if (/[iljt1I|!]/.test(char)) {
      w += fontSize * 0.3;
    } else if (/[A-ZА-Я]/.test(char)) {
      w += fontSize * 0.7;
    } else {
      w += fontSize * 0.6;
    }
  }
  return Math.round(w);
}

/**
 * Wrap title into lines respecting a maximum pixel width constraint.
 */
export function wrapTitleText(text: string, fontSize: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    // If a single unbroken word exceeds maxWidth, chunk it
    if (estimateTitleWidth(word, fontSize) > maxWidth) {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = "";
      }
      let chunk = "";
      for (const char of word) {
        if (estimateTitleWidth(chunk + char, fontSize) > maxWidth && chunk) {
          lines.push(chunk);
          chunk = char;
        } else {
          chunk += char;
        }
      }
      if (chunk) currentLine = chunk;
      continue;
    }

    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (estimateTitleWidth(testLine, fontSize) > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine) lines.push(currentLine);

  // Avoid single orphan word on last line if previous line has >= 3 words
  if (lines.length >= 2) {
    const last = lines[lines.length - 1];
    const prev = lines[lines.length - 2];
    const prevWords = prev.split(" ");
    const lastWords = last.split(" ");
    if (lastWords.length === 1 && prevWords.length >= 3) {
      const moved = prevWords.pop()!;
      const newPrev = prevWords.join(" ");
      const newLast = `${moved} ${last}`;
      if (
        estimateTitleWidth(newPrev, fontSize) <= maxWidth &&
        estimateTitleWidth(newLast, fontSize) <= maxWidth
      ) {
        lines[lines.length - 2] = newPrev;
        lines[lines.length - 1] = newLast;
      }
    }
  }

  return lines;
}

/**
 * Calculate dynamic auto-fit font size (76px down to 54px) and wrapped lines.
 */
export function fitThumbnailTitle(
  title: string,
  maxWidth = 760,
  maxLines = 4,
  range = { max: 76, min: 54 },
): { fontSize: number; lines: string[]; lineHeight: number } {
  const cleanTitle = title.trim().toUpperCase();
  if (!cleanTitle) {
    return { fontSize: range.max, lines: [], lineHeight: Math.round(range.max * 1.35) };
  }

  for (let size = range.max; size >= range.min; size -= 2) {
    const lines = wrapTitleText(cleanTitle, size, maxWidth);
    const lh = Math.round(size * 1.35);
    const allFit = lines.every((l) => estimateTitleWidth(l, size) <= maxWidth);
    if (lines.length <= maxLines && allFit) {
      return { fontSize: size, lines: lines.slice(0, maxLines), lineHeight: lh };
    }
  }

  // Fallback to min size
  const minSize = range.min;
  const lines = wrapTitleText(cleanTitle, minSize, maxWidth).slice(0, maxLines);
  return {
    fontSize: minSize,
    lines,
    lineHeight: Math.round(minSize * 1.35),
  };
}

export interface EditorialCoverTiers {
  leadItalic: string;
  bridgeLines: string[];
  climaxGold: string;
}

const BG_PREPOSITIONS = new Set([
  "НА", "ЗА", "ОТ", "В", "ВЪВ", "С", "СЪС", "КЪМ", "ПРИ", "БЕЗ", "ПРЕД", "СЛЕД", "НАД", "ПОД", "МЕЖДУ", "ЧРЕЗ", "ДО", "ПО",
]);
const BG_CONJUNCTIONS = new Set(["И", "ИЛИ", "А", "НО", "ДА", "ЧЕ"]);

/**
 * Splits any Bulgarian video title into the 3-tier luxury editorial cover hierarchy:
 *  - Tier 1 (`leadItalic`): Classic Serif Italic warm cream lead word(s), e.g. "ТАЙНАТА"
 *  - Tier 2 (`bridgeLines`): Clean geometric white uppercase sans bridge, e.g. ["НА ИСТИНСКАТА"]
 *  - Tier 3 (`climaxGold`): Tall condensed brushed-gold climax keyword(s), e.g. "БЛАГОДАРНОСТ"
 */
export function splitEditorialCoverTitle(rawTitle: string): EditorialCoverTiers {
  const clean = String(rawTitle || "")
    .replace(/^["„“”'«»\s:\-–—•✦✨📖📜]+|["„“”'«»\s:\-–—•✦✨📖📜]+$/gu, "")
    .replace(/^\s*\[[^\]]*\]\s*/g, "")
    .replace(/^["„“”'«»\s:\-–—•✦✨📖📜]+|["„“”'«»\s:\-–—•✦✨📖📜]+$/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();

  if (!clean) {
    return { leadItalic: "ТАЙНАТА", bridgeLines: ["НА ИСТИНСКАТА"], climaxGold: "МЪДРОСТ" };
  }

  const words = clean.split(" ").filter(Boolean);
  if (words.length === 1) {
    return { leadItalic: "", bridgeLines: [], climaxGold: words[0] };
  }
  if (words.length === 2) {
    return { leadItalic: words[0], bridgeLines: [], climaxGold: words[1] };
  }

  // Determine Climax (last 1 word, or last 2 words if the final word is tiny <=4 chars or preceded by a preposition)
  let climaxStart = words.length - 1;
  const lastWord = words[words.length - 1];
  const prevWord = words[words.length - 2];
  if (words.length >= 4 && (lastWord.length <= 4 || BG_PREPOSITIONS.has(prevWord))) {
    climaxStart = words.length - 2;
  }

  // Determine Lead (first 1 word; if word[0] is a preposition/conjunction like "В" or "ЗА", include word[1] too,
  // or if word[2] is a conjunction like "ИЛИ" in "ГОВОРЕТЕ ДОБРО ИЛИ МЪЛЧЕТЕ", keep "ГОВОРЕТЕ ДОБРО" together)
  let leadEnd = 1;
  if ((BG_PREPOSITIONS.has(words[0]) || BG_CONJUNCTIONS.has(words[0])) && climaxStart >= 2) {
    leadEnd = 2;
  } else if (
    climaxStart >= 3 &&
    !BG_PREPOSITIONS.has(words[1]) &&
    !BG_CONJUNCTIONS.has(words[1]) &&
    BG_CONJUNCTIONS.has(words[2])
  ) {
    leadEnd = 2;
  }

  if (leadEnd >= climaxStart) {
    leadEnd = 1;
    climaxStart = Math.max(leadEnd, words.length - 1);
  }

  const leadItalic = words.slice(0, leadEnd).join(" ");
  const middleWords = words.slice(leadEnd, climaxStart);
  const climaxGold = words.slice(climaxStart).join(" ");

  const bridgeJoined = middleWords.join(" ");
  let bridgeLines: string[] = [];
  if (middleWords.length > 0) {
    if (bridgeJoined.length <= 22 || middleWords.length <= 2) {
      bridgeLines = [bridgeJoined];
    } else {
      bridgeLines = wrapTitleText(bridgeJoined, 52, 700).slice(0, 2);
    }
  }

  return { leadItalic, bridgeLines, climaxGold };
}

/**
 * Generate safe SVG markup string in the Luxury 3-Tier Editorial Frame Cover style
 * (inset rounded glass border + Serif Italic cream + Sans white + Metallic Gold climax + botanical leaf divider).
 */
export function buildViralThumbnailSvg(options: {
  title: string;
  accentColor?: string;
  profile?: string;
  safeZone?: SafeZoneGeometry;
}): { svg: string; fontSize: number; lines: string[]; centerX: number; maxLineWidth: number } {
  const sz = options.safeZone || getSafeZone(options.profile || "tiktok");
  const maxWidth = Math.min(sz.W_SAFE, 780);
  const centerX = Math.round(sz.W / 2);
  const centerY = Math.round(sz.H / 2) - 18;

  const { fontSize, lines: displayLines } = fitThumbnailTitle(options.title, maxWidth, 4, {
    max: 76,
    min: 54,
  });

  const tiers = splitEditorialCoverTitle(options.title);
  const climaxFs = Math.max(76, Math.min(126, Math.floor((800 / Math.max(5, tiers.climaxGold.length)) * 1.48)));
  const leadFs = Math.max(68, Math.min(98, Math.floor((760 / Math.max(5, (tiers.leadItalic || "ТАЙНАТА").length)) * 1.32)));
  const bridgeFs = 54;

  let curY = centerY - (tiers.leadItalic ? 120 : 40) - tiers.bridgeLines.length * 34;
  const svgTextParts: string[] = [];
  let maxLineWidth = 0;

  if (tiers.leadItalic) {
    maxLineWidth = Math.max(maxLineWidth, Math.min(maxWidth, estimateTitleWidth(tiers.leadItalic, leadFs)));
    svgTextParts.push(
      `<text x="${centerX}" y="${curY}" font-family="'Playfair Display', Georgia, 'Liberation Serif', serif" font-style="italic" font-weight="600" font-size="${leadFs}" fill="#F5DFB2" text-anchor="middle" letter-spacing="2" filter="url(#coverTextShadow)">${escapeXml(tiers.leadItalic)}</text>`,
    );
    curY += Math.round(leadFs * 0.96) + 18;
  }

  for (const bLine of tiers.bridgeLines) {
    maxLineWidth = Math.max(maxLineWidth, Math.min(maxWidth, estimateTitleWidth(bLine, bridgeFs)));
    svgTextParts.push(
      `<text x="${centerX}" y="${curY}" font-family="'Montserrat', 'Liberation Sans', Arial, sans-serif" font-weight="600" font-size="${bridgeFs}" fill="#FFFFFF" text-anchor="middle" letter-spacing="3" filter="url(#coverTextShadow)">${escapeXml(bLine)}</text>`,
    );
    curY += Math.round(bridgeFs * 1.18);
  }

  curY += 38;
  maxLineWidth = Math.max(maxLineWidth, Math.min(maxWidth, estimateTitleWidth(tiers.climaxGold, Math.min(76, climaxFs))));
  svgTextParts.push(
    `<text x="${centerX}" y="${curY}" font-family="'Oswald', 'Montserrat', Arial, sans-serif" font-weight="900" font-size="${climaxFs}" fill="url(#goldTextGrad)" stroke="rgba(18,12,4,0.45)" stroke-width="2" paint-order="stroke fill" text-anchor="middle" letter-spacing="1" filter="url(#coverTextShadow)">${escapeXml(tiers.climaxGold)}</text>`,
  );

  const ornY = curY + 64;

  const svg = `
<svg width="${sz.W}" height="${sz.H}" viewBox="0 0 ${sz.W} ${sz.H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="coverVignette" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1A1408" stop-opacity="0.06"/>
      <stop offset="30%" stop-color="#0D100C" stop-opacity="0.36"/>
      <stop offset="52%" stop-color="#090C09" stop-opacity="0.62"/>
      <stop offset="70%" stop-color="#0B0E0A" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="#080A08" stop-opacity="0.26"/>
    </linearGradient>
    <linearGradient id="frameBorderGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFF8E6" stop-opacity="0.42"/>
      <stop offset="50%" stop-color="#E5C178" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#FFF8E6" stop-opacity="0.16"/>
    </linearGradient>
    <linearGradient id="goldTextGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFF4C8"/>
      <stop offset="48%" stop-color="#E3BA67"/>
      <stop offset="100%" stop-color="#B6842D"/>
    </linearGradient>
    <linearGradient id="ruleLeftGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#E5C178" stop-opacity="0"/>
      <stop offset="100%" stop-color="#ECD092" stop-opacity="0.88"/>
    </linearGradient>
    <linearGradient id="ruleRightGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ECD092" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#E5C178" stop-opacity="0"/>
    </linearGradient>
    <filter id="coverTextShadow" x="-20%" y="-50%" width="140%" height="200%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="9"/>
      <feOffset dx="0" dy="6" result="blurOffset"/>
      <feFlood flood-color="#000000" flood-opacity="0.86"/>
      <feComposite in2="blurOffset" operator="in" result="shadow"/>
      <feMerge>
        <feMergeNode in="shadow"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="frameOuterShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="10" stdDeviation="18" flood-color="#000000" flood-opacity="0.52"/>
    </filter>
    <clipPath id="insetCardClip">
      <rect x="50" y="54" width="${sz.W - 100}" height="${sz.H - 108}" rx="28"/>
    </clipPath>
  </defs>

  <g clip-path="url(#insetCardClip)">
    <rect x="50" y="54" width="${sz.W - 100}" height="${sz.H - 108}" fill="url(#coverVignette)"/>
  </g>
  <rect x="50" y="54" width="${sz.W - 100}" height="${sz.H - 108}" rx="28" fill="none" stroke="url(#frameBorderGrad)" stroke-width="2" filter="url(#frameOuterShadow)"/>

  ${svgTextParts.join("\n  ")}

  <rect x="${centerX - 335}" y="${ornY}" width="275" height="2.4" fill="url(#ruleLeftGrad)"/>
  <rect x="${centerX + 60}" y="${ornY}" width="275" height="2.4" fill="url(#ruleRightGrad)"/>
  <g transform="translate(${centerX}, ${ornY + 1}) rotate(-28)" fill="none" stroke="#ECD092" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M -16 14 C -4 4, 8 -6, 18 -16"/>
    <path d="M -4 4 C -14 -4, -14 -16, -2 -14 C 2 -6, 0 0, -4 4 Z"/>
    <path d="M 5 -4 C 16 -2, 20 8, 9 11 C 4 6, 3 0, 5 -4 Z"/>
    <path d="M 12 -11 C 10 -20, 20 -22, 22 -13 C 19 -9, 15 -9, 12 -11 Z"/>
  </g>
</svg>`;

  return { svg, fontSize, lines: displayLines, centerX, maxLineWidth };
}
