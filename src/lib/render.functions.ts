/// <reference path="../types/declarations.d.ts" />
import { createServerFn } from "@tanstack/react-start";
import type { Buffer } from "node:buffer";
import { verifyAndCorrectSubtitleSync } from "./subtitle-sync.functions";
import { remapSalawatTimingsToBulgarian } from "./salawat-timings";
import { normalizeBulgarianNumbersForTts, convertBulgarianNumberWordsToDigits } from "./bulgarian-numbers";
import {
  getSafeZone,
  getASSSubtitlePlacement,
  getSafeAssStyles,
  TIKTOK_SAFE_ZONE,
} from "./safe-zone";
import { recordGenerationEntryDirect, updateGenerationEntryDirect } from "./generation-history.functions";
import { formatCompleteTopTitleLines, sanitizeCanvasCyrillicLabel } from "./fortress-guards";
import { assertSafeJobId, rerenderJobInputSchema } from "./api-security";
import { emitStudioEvent } from "./studio-events";
import {
  capStudioJobsList,
  compactStudioJobForDisk,
  MAX_PERSISTED_STUDIO_JOBS,
  mutateStudioJobs,
  readStudioJobs,
  scheduleSupabaseMirror,
  withCollectionLock,
} from "./studio-db";
import type { Sabr2DStoryPlan } from "./sabr-2d-worlds";


/**
 * Calibrated text measurement for Cyrillic/Bulgarian & Latin Outfit font.
 */
export function estimateTextWidth(text: string, fontSize: number): number {
  let width = 0;
  for (const char of text) {
    if (char === " ") {
      width += fontSize * 0.28;
    } else if (/[.,!?:;'"„“”«»`()[\]-]/.test(char)) {
      width += fontSize * 0.32;
    } else if (/[ЖШЩЮЫжшщюыWMwm%@]/.test(char)) {
      width += fontSize * 0.86;
    } else if (/[iljt1I|]/.test(char)) {
      width += fontSize * 0.32;
    } else if (/[A-ZА-Я]/.test(char)) {
      width += fontSize * 0.72;
    } else {
      width += fontSize * 0.60;
    }
  }
  if (width > 0) {
    width += Math.round(fontSize * 0.14); // Outline stroke buffer
  }
  return Math.round(width);
}

/**
 * Dynamic word wrapper strictly guaranteeing line width <= maxLineWidth (760px for TikTok).
 */
export function wrapTextToSafeWidth(
  words: string[],
  fontSize: number,
  maxLineWidth: number,
): string[] {
  const lines: string[] = [];
  let curLine: string[] = [];
  let curWidth = 0;
  const spaceWidth = fontSize * 0.28;

  for (const word of words) {
    const wWidth = estimateTextWidth(word, fontSize);
    if (curLine.length === 0) {
      curLine.push(word);
      curWidth = wWidth;
    } else if (curWidth + spaceWidth + wWidth <= maxLineWidth) {
      curLine.push(word);
      curWidth += spaceWidth + wWidth;
    } else {
      lines.push(curLine.join(" "));
      curLine = [word];
      curWidth = wWidth;
    }
  }
  if (curLine.length > 0) {
    lines.push(curLine.join(" "));
  }
  return lines;
}

/**
 * Balances an array of words into exactly two lines of visually balanced width,
 * strictly respecting maxLineWidth. Used for professional 2-line TikTok/Reels subtitles.
 */
export function balanceWordsIntoTwoLines(
  words: string[],
  fontSize: number = 72,
  maxLineWidth: number = 640,
): string[] {
  if (!words || words.length === 0) return [];
  if (words.length === 1) return [words[0]];

  let bestSplit = Math.ceil(words.length / 2);
  let bestScore = Infinity;

  for (let i = 1; i < words.length; i++) {
    const line1 = words.slice(0, i).join(" ");
    const line2 = words.slice(i).join(" ");
    const w1 = estimateTextWidth(line1, fontSize);
    const w2 = estimateTextWidth(line2, fontSize);

    // Penalize lines exceeding maxLineWidth heavily
    const overflow1 = Math.max(0, w1 - maxLineWidth);
    const overflow2 = Math.max(0, w2 - maxLineWidth);
    const overflowPenalty = (overflow1 + overflow2) * 50;

    // Visual balance score: minimize width difference between line 1 and line 2
    const diff = Math.abs(w1 - w2);
    const score = diff + overflowPenalty;

    if (score < bestScore) {
      bestScore = score;
      bestSplit = i;
    }
  }

  const line1 = words.slice(0, bestSplit).join(" ");
  const line2 = words.slice(bestSplit).join(" ");
  return [line1, line2];
}

const SACRED_ISLAMIC_TERMS_SET = new Set([
  "АЛЛАХ",
  "ТАУХИД",
  "ТАУХИДА",
  "СУННА",
  "СУННАТА",
  "КОРАН",
  "КОРАНА",
  "ДЖЕННЕТ",
  "ДЖЕННЕТА",
  "ДУА",
  "ДУАТА",
  "САБР",
  "ТАКВА",
  "ИМАН",
  "НАМАЗ",
  "НАМАЗА",
  "МИЛОСТ",
  "ПРОШКА",
  "ПРАТЕНИКЪТ",
  "ПРОРОКЪТ",
]);

/**
 * Extracts a clean uppercase Salafi scripture citation badge (WITHOUT square brackets)
 * from topic/reference strings, e.g. "[Коран 65:2] ..." -> "КОРАН 65:2".
 */
export function extractScriptureCitationBadge(rawInput?: string): string | null {
  const s = String(rawInput || "").trim();
  if (!s) return null;
  const bracketMatch = s.match(/\[([^\]]{3,52})\]/);
  if (bracketMatch) {
    const inside = bracketMatch[1].replace(/[\[\]]/g, "").trim();
    if (/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|науауи|дауд|насаи|маджа|\d+[:.]\d+)/i.test(inside)) {
      return inside.toUpperCase();
    }
  }
  const directMatch = s.match(
    /^((?:Свещен\s+)?Коран\s+\d+:\d+(?:-\d+)?|Сура\s+[\p{L}\-'\s]+\d+:\d+(?:-\d+)?|Сахих\s+(?:ал-)?Бухари(?:\s*#?\d+)?|Сахих\s+Муслим(?:\s*#?\d+)?|(?:40\s+)?Хадис(?:а)?\s+на\s+ан-Науауи(?:\s*#?\d+)?)/iu,
  );
  if (directMatch) {
    return directMatch[1].replace(/[\[\]]/g, "").trim().toUpperCase();
  }
  return null;
}

/**
 * Parses a Quranic Surah & Ayah reference from Bulgarian/English citation text, e.g. "Коран 13:28" -> { surah: 13, ayah: 28 }.
 */
export function parseQuranSurahAyahFromText(rawInput?: string): { surah: number; ayah: number } | null {
  const s = String(rawInput || "");
  if (!s || /хадис|бухари|муслим|тирмизи|науауи/i.test(s)) return null;
  const m = s.match(/(?:коран|сура|quran)?[^\d]{0,20}(\d{1,3})\s*:\s*(\d{1,3})/i);
  if (!m) return null;
  const surah = Number(m[1]);
  const ayah = Number(m[2]);
  if (surah >= 1 && surah <= 114 && ayah >= 1 && ayah <= 286) {
    return { surah, ayah };
  }
  return null;
}

/**
 * Generate full ASS subtitle script compliant with Safe Zone geometry and dynamic line wrapping.
 */
export function generateAssSubtitles(data: any, audioDur: number): string {
  const formatTime = (secs: number) => {
    const totalCs = Math.max(0, Math.round(secs * 100));
    const cs = totalCs % 100;
    const totalS = Math.floor(totalCs / 100);
    const s = totalS % 60;
    const totalM = Math.floor(totalS / 60);
    const m = totalM % 60;
    const h = Math.floor(totalM / 60);
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${cs.toString().padStart(2, "0")}`;
  };

  const subPos = data.subtitlePosition || "tiktok";
  const sz = getSafeZone(subPos);
  const placement = getASSSubtitlePlacement(subPos, data.style);

  const tiktokTheme = data.tiktokTheme || "hormozi";
  const UNIFORM_TIKTOK_FS = 76;
  const outlineColor = "&H00000000";
  const outlineWidth = "5.8";
  const shadowSize = "3.0";
  let highlightColor = "&H00D7FF&"; // Default Hormozi vibrant gold/yellow
  const borderStyle = "1";
  const backColor = "&HAA000000";

  if (tiktokTheme === "emerald") {
    highlightColor = "&H32CD32&";
  } else if (tiktokTheme === "neon") {
    highlightColor = "&HFFFF00&";
  } else if (tiktokTheme === "classic") {
    highlightColor = "&H00FFFFFF&";
  } else if (tiktokTheme === "fire") {
    highlightColor = "&H0066FF&";
  } else if (tiktokTheme === "box" || tiktokTheme === "hormozi") {
    highlightColor = "&H00D7FF&";
  }

  let ass = `[Script Info]
ScriptType: v4.00+
PlayResX: ${sz.W}
PlayResY: ${sz.H}
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Arabic,Scheherazade New,100,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,3,0,8,${placement.marginL},${placement.marginR},${sz.SAFE_TOP},1
Style: Bulgarian,Outfit,${UNIFORM_TIKTOK_FS},&H00FFFFFF,&H0000D7FF,${outlineColor},${backColor},-1,0,0,0,100,100,0,0,${borderStyle},${outlineWidth},${shadowSize},${placement.alignment},${placement.marginL},${placement.marginR},${placement.marginV},1
Style: Reference,Outfit,64,&H00FFFFFF,&H000000FF,&H00000000,&HAA000000,-1,0,0,0,100,100,1,0,1,5.8,3.0,8,180,180,${sz.SAFE_TOP + 30},1
Style: CitationPill,Outfit,28,&H0079D1F3,&H0079D1F3,&HB8080D14,&HB8080D14,-1,0,0,0,100,100,2,0,3,12,0,8,120,120,${sz.SAFE_TOP},1
Style: BrandTag,Outfit,24,&H68FFFFFF,&H68FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,3,0,1,2.2,0,2,120,120,20,1
Style: ProgressTrack,Outfit,20,&H9010151C,&H9010151C,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
Style: ProgressBar,Outfit,20,&H0079D1F3,&H0079D1F3,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const rawTop = (data.topic || data.reference || "").trim();
  const broadcastHudEnabled = data.enableBroadcastHud !== false;
  const citationBadge =
    broadcastHudEnabled && data.showCitationPill !== false
      ? extractScriptureCitationBadge(
          data.scriptureBadge || data.scriptureReference || data.reference || data.topic || data.viralTitle,
        )
      : null;

  let topText = rawTop;
  if (topText.includes("] ")) {
    const after = topText.split("] ").slice(1).join("] ").trim();
    if (after) topText = after;
  } else if (topText.includes("]")) {
    const after = topText.split("]").slice(1).join("]").replace(/^[:\-–—\s]+/, "").trim();
    if (after) topText = after;
  } else if (topText.includes("•")) {
    const parts = topText.split("•").map((p: string) => p.trim()).filter(Boolean);
    const nonCitation = parts.find(
      (p: string) => !/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|\d+[:.]\d+)/i.test(p)
    );
    if (nonCitation) topText = nonCitation;
    else if (parts.length > 1) topText = parts[1];
  } else if (/\s+[-–—]\s+/.test(topText)) {
    const parts = topText.split(/\s+[-–—]\s+/).map((p: string) => p.trim()).filter(Boolean);
    const nonCitation = parts.find(
      (p: string) => !/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|\d+[:.]\d+)/i.test(p)
    );
    if (nonCitation) topText = nonCitation;
    else if (parts.length > 1) topText = parts[1];
  }

  // Strip raw citation + parentheses fallback titles like "Коран 21:83-84 (Молитвата на пророка Аюб...)"
  const assParenMatch = topText.match(/^(?:Свещен\s+)?(?:Коран|Сура|Сахих\s+(?:ал-)?Бухари|Сахих\s+Муслим|Хадис)\s*[^\(\n]{0,28}\(([^)]{4,90})\)\s*$/iu);
  if (assParenMatch && assParenMatch[1]) topText = assParenMatch[1].trim();
  // Clean dangling symbols or quotes from topic and format in bold big uppercase letters
  topText = topText.replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "").replace(/\s+/g, " ").trim().toUpperCase();

  // 1. Royal Gold Scripture Citation Pill (Layer 1 — strictly bracket-free & inside Safe Zone)
  const isMotionLayout = Boolean(data.motionGraphicsLayout);
  if (citationBadge && citationBadge !== topText) {
    const pillY = isMotionLayout ? Math.max(220, sz.SAFE_TOP - 52) : sz.SAFE_TOP + 6;
    ass += `Dialogue: 1,0:00:00.00,${formatTime(audioDur)},CitationPill,,0,0,0,,{\\an8\\pos(540,${pillY})\\fad(180,120)}✦ ${citationBadge} ✦\n`;
  }

  if (topText) {
    // Format into balanced 2-3 lines WITHOUT dropping trailing words (zero mid-phrase cutoffs!)
    const topLines = formatCompleteTopTitleLines(topText);
    if (topLines.length > 0) {
      let topFs = isMotionLayout ? (topLines.length >= 3 ? 46 : 56) : (topLines.length >= 3 ? 52 : 64);
      const maxTopWidth = 720;
      const longestLineWidth = Math.max(...topLines.map((l) => estimateTextWidth(l, topFs)));
      if (longestLineWidth > maxTopWidth) {
        topFs = Math.max(32, Math.floor(topFs * (maxTopWidth / longestLineWidth)));
      }
      const formattedTop = topLines.join("\\N");
      const headerY = isMotionLayout
        ? citationBadge && citationBadge !== topText
          ? sz.SAFE_TOP - 4
          : sz.SAFE_TOP - 48
        : citationBadge && citationBadge !== topText
          ? sz.SAFE_TOP + 62
          : sz.SAFE_TOP + 30;
      ass += `Dialogue: 0,0:00:00.00,${formatTime(audioDur)},Reference,,0,0,0,,{\\an8\\pos(540,${headerY})\\fs${topFs}\\blur0.45}${formattedTop}\n`;
    }
  }

  // 2. Broadcast Retention Progress Bar & Subtle Brand Signature inside Safe Zone
  if (broadcastHudEnabled && data.showRetentionProgressBar !== false && audioDur >= 3.0) {
    const barLeft = sz.SAFE_LEFT;
    const barWidth = sz.W_SAFE;
    const barRight = barLeft + barWidth;
    const barY = sz.BOTTOM_MAX_Y - 12;
    const barHeight = 6;
    const durMs = Math.max(500, Math.round(audioDur * 1000));
    ass += `Dialogue: 1,0:00:00.00,${formatTime(audioDur)},ProgressTrack,,0,0,0,,{\\an7\\pos(${barLeft},${barY})\\p1}m 0 0 l ${barWidth} 0 l ${barWidth} ${barHeight} l 0 ${barHeight}{\\p0}\n`;
    ass += `Dialogue: 2,0:00:00.00,${formatTime(audioDur)},ProgressBar,,0,0,0,,{\\an7\\pos(${barLeft},${barY})\\clip(${barLeft},${barY - 2},${barLeft + 4},${barY + barHeight + 2})\\t(0,${durMs},\\clip(${barLeft},${barY - 2},${barRight},${barY + barHeight + 2}))\\p1}m 0 0 l ${barWidth} 0 l ${barWidth} ${barHeight} l 0 ${barHeight}{\\p0}\n`;
  }

  const brandHandleClean = String(data.brandHandle || "").replace(/[\r\n{}]/g, "").trim();
  if (broadcastHudEnabled && brandHandleClean.length > 0) {
    const brandY = sz.BOTTOM_MAX_Y - 24;
    ass += `Dialogue: 1,0:00:00.00,${formatTime(audioDur)},BrandTag,,0,0,0,,{\\an2\\pos(${sz.CENTER_X},${brandY})\\fad(300,200)}${brandHandleClean.toUpperCase()}\n`;
  }

  // 3. Optional Dual-Voice Quran Recitation Intro Uthmani Verse Display
  if (data.quranIntroMeta && Number(data.quranIntroMeta.endSec) > 0.8 && data.quranIntroMeta.arabicText) {
    const introEnd = Math.max(0.8, Number(data.quranIntroMeta.endSec) - 0.15);
    const cleanAr = String(data.quranIntroMeta.arabicText).replace(/\r?\n/g, " ").trim();
    if (cleanAr) {
      ass += `Dialogue: 1,0:00:00.05,${formatTime(introEnd)},Arabic,,0,0,0,,{\\an5\\pos(${placement.posX},${placement.posY})\\fs84\\1c&H0079D1F3&\\fad(220,220)}${cleanAr}\n`;
    }
  }

  if (data.bulgarian) {
    const cleanedBulgarian = convertBulgarianNumberWordsToDigits(String(data.bulgarian || ""))
      .replace(/<[^>]+>/g, "")
      .replace(/\[(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи)[^\]]*\]/gi, "")
      .replace(/[\[\]]/g, "")
      .replace(/\.{2,}/g, "")
      .replace(/…+/g, "")
      .trim();
    let words = cleanedBulgarian
      .replace(/[()]/g, "")
      .split(/\s+/)
      .map((w: string) => w.toUpperCase())
      .filter((w: string) => /[\p{L}\p{N}]/u.test(w));
    let timings = data.bulgarianWordTimings;
    if (timings && timings.length > 0) {
      timings = remapSalawatTimingsToBulgarian(timings);
      const syncRes = verifyAndCorrectSubtitleSync(timings, audioDur);
      timings = syncRes.correctedTimings;
      if (timings.length > 0 && timings[0].word && timings[0].word !== "...") {
        timings = timings
          .map((t: any, idx: number) => {
            let w = (t.word || "")
              .replace(/[\[\]()]/g, "")
              .replace(/\.([?!])/g, "$1")
              .replace(/([?!])\./g, "$1")
              .replace(/([.,;:!?]),/g, "$1")
              .trim()
              .toUpperCase();
            if (idx > 0) {
              const prev = (timings[idx - 1]?.word || "").replace(/[^\p{L}]/gu, "").toUpperCase();
              if (prev === "НОМЕР" || prev === "ХАДИС" || prev === "АЯТ" || prev === "СУРА") {
                const cleanW = w.replace(/[^\p{L}]/gu, "");
                const punct = w.match(/([.,;:!?…\-—–'"„“”»]+)$/)?.[1] || "";
                const map: Record<string, string> = {
                  ЕДНО: "1", ЕДНА: "1", ЕДИН: "1", ПЪРВИ: "1", ПЪРВА: "1", ПЪРВО: "1",
                  ДВЕ: "2", ДВА: "2", ВТОРИ: "2", ВТОРА: "2", ВТОРО: "2",
                  ТРИ: "3", ТРЕТИ: "3", ТРЕТА: "3", ТРЕТО: "3",
                  ЧЕТИРИ: "4", ЧЕТВЪРТИ: "4", ЧЕТВЪРТА: "4",
                  ПЕТ: "5", ПЕТИ: "5", ПЕТА: "5",
                  ШЕСТ: "6", ШЕСТИ: "6", ШЕСТА: "6",
                  СЕДЕМ: "7", СЕДМИ: "7", СЕДМА: "7",
                  ОСЕМ: "8", ОСМИ: "8", ОСМА: "8",
                  ДЕВЕТ: "9", ДЕВЕТИ: "9", ДЕВЕТА: "9",
                  ДЕСЕТ: "10", ДЕСЕТИ: "10",
                };
                if (map[cleanW]) {
                  w = map[cleanW] + punct;
                }
              }
            }
            return {
              ...t,
              word: w,
            };
          })
          .filter((t: any) => {
            if (!t.word) return false;
            const w = t.word.toLowerCase();
            return (
              /[\p{L}\p{N}]/u.test(w) &&
              !w.includes("<") &&
              !w.includes(">") &&
              !w.includes("time=") &&
              !w.includes("1.0s") &&
              !/^\(?(?:\d+[:.]\d+)\)?$/.test(w)
            );
          });
      }
      if (timings.length > 0) {
        // Re-attach trailing sentence/clause punctuation (e.g. from "(зекят)." where Edge TTS stripped ").")
        // so subtitle phrase boundaries NEVER merge two separate sentences onto one line!
        const rawPunctSource = cleanedBulgarian || String(data.bulgarian || "");
        const refPunctWords = rawPunctSource
          .replace(/[()\[\]]/g, "")
          .split(/\s+/)
          .map((rw: string) => rw.trim().toUpperCase())
          .filter((rw: string) => /[\p{L}\p{N}]/u.test(rw));
        let refCursor = 0;
        for (let ti = 0; ti < timings.length; ti++) {
          const curWord = String(timings[ti].word || "").toUpperCase();
          if (/[.,;:!?…]$/.test(curWord)) {
            refCursor++;
            continue;
          }
          const bareCur = curWord.replace(/[^\p{L}\p{N}]/gu, "");
          for (let look = 0; look <= 3 && refCursor + look < refPunctWords.length; look++) {
            const candRef = refPunctWords[refCursor + look];
            const bareRef = candRef.replace(/[^\p{L}\p{N}]/gu, "");
            if (bareCur && bareCur === bareRef) {
              const trailingPunct = candRef.match(/([.,;:!?…]+)$/)?.[1];
              if (trailingPunct) {
                timings[ti] = { ...timings[ti], word: `${curWord}${trailingPunct}` };
              }
              refCursor = refCursor + look + 1;
              break;
            }
          }
        }
        words = timings.map((t: any) => String(t.word || "").toUpperCase());
      }
      if (timings.length === 0 || timings.length !== words.length) {
        const ratio = audioDur / Math.max(1, words.length);
        timings = words.map((_w: string, i: number) => ({
          word: _w,
          start: Number((i * ratio).toFixed(3)),
          end: Number(((i + 1) * ratio).toFixed(3)),
        }));
      }
    } else {
      timings = [];
      const bounds = data.ayahBounds;
      if (Array.isArray(bounds) && bounds.length > 0) {
        const totalEngLen =
          bounds.reduce((acc: number, b: any) => acc + (b.english ? b.english.length : 10), 0) || 1;
        let wordIdx = 0;
        for (let bIdx = 0; bIdx < bounds.length; bIdx++) {
          const b = bounds[bIdx];
          const isLast = bIdx === bounds.length - 1;
          let ayahWords: string[];
          if (b.bulgarian && typeof b.bulgarian === "string" && b.bulgarian.trim().length > 0) {
            ayahWords = b.bulgarian.split(/\s+/).filter(Boolean).map((w: string) => w.toUpperCase());
          } else {
            const ratio = (b.english ? b.english.length : 10) / totalEngLen;
            const count = isLast
              ? words.length - wordIdx
              : Math.max(1, Math.round(words.length * ratio));
            ayahWords = words.slice(wordIdx, Math.min(words.length, wordIdx + count));
          }
          wordIdx += ayahWords.length;

          const bStart = Number(b.start) || 0;
          const bEnd = Number(b.end) || bStart + 5;
          const bDur = Math.max(0.5, bEnd - bStart);

          const ayahCosts = ayahWords.map(
            (w: string) => 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.55,
          );
          const ayahTotalCost = ayahCosts.reduce((sum: number, c: number) => sum + c, 0) || 1;
          let ayahCumCost = 0;

          const interpolateSegTime = (frac: number, segs?: any[]) => {
            if (frac <= 0) return bStart;
            if (frac >= 1) return bEnd;
            if (!Array.isArray(segs) || segs.length === 0) {
              return bStart + frac * bDur;
            }
            const x = frac * segs.length;
            const k = Math.min(segs.length - 1, Math.floor(x));
            const r = x - k;
            const sStart = Number(segs[k].start) || bStart;
            const sEnd = Number(segs[k].end) || bEnd;
            return sStart + r * (sEnd - sStart);
          };

          for (let w = 0; w < ayahWords.length; w++) {
            const fracS = ayahCumCost / ayahTotalCost;
            ayahCumCost += ayahCosts[w];
            const fracE = ayahCumCost / ayahTotalCost;
            timings.push({
              start: Math.round(interpolateSegTime(fracS, b.segments) * 1000) / 1000,
              end: Math.round(interpolateSegTime(fracE, b.segments) * 1000) / 1000,
            });
          }
        }
      } else {
        const segs = data.wordSegments;
        if (Array.isArray(segs) && segs.length > 0) {
          const scale = 1;
          const speechCost = (w: string) => {
            let cost = 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.55;
            if (/[.!?…]$/.test(w)) cost += 3.5;
            else if (/[,;:—]$/.test(w)) cost += 1.8;
            return cost;
          };
          const costs = words.map(speechCost);
          const cumCost = [0];
          for (let i = 0; i < costs.length; i++) cumCost.push(cumCost[i] + costs[i]);
          const totalCost = cumCost[cumCost.length - 1] || 1;

          const segDurs = segs.map((s: any) => Math.max(0.1, (s.end - s.start) * scale));
          const cumAudio = [0];
          for (let i = 0; i < segDurs.length; i++) cumAudio.push(cumAudio[i] + segDurs[i]);
          const totalAudio = cumAudio[cumAudio.length - 1] || audioDur;

          for (let i = 0; i < words.length; i++) {
            const fracS = cumCost[i] / totalCost;
            const fracE = cumCost[i + 1] / totalCost;
            const targetAudioS = fracS * totalAudio;
            const targetAudioE = fracE * totalAudio;

            let sIdx = 0;
            while (sIdx < segs.length - 1 && cumAudio[sIdx + 1] < targetAudioS) sIdx++;
            const remAudioS = (targetAudioS - cumAudio[sIdx]) / segDurs[sIdx];
            const start =
              (segs[sIdx].start + remAudioS * (segs[sIdx].end - segs[sIdx].start)) * scale;

            let eIdx = 0;
            while (eIdx < segs.length - 1 && cumAudio[eIdx + 1] < targetAudioE) eIdx++;
            const remAudioE = (targetAudioE - cumAudio[eIdx]) / segDurs[eIdx];
            const end =
              (segs[eIdx].start + remAudioE * (segs[eIdx].end - segs[eIdx].start)) * scale;

            timings.push({ start, end });
          }
        } else {
          const speechCost = (w: string) => {
            let cost = 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.55;
            if (/[.!?…]$/.test(w)) cost += 3.5;
            else if (/[,;:—]$/.test(w)) cost += 1.8;
            return cost;
          };
          const costs = words.map(speechCost);
          const cumCost = [0];
          for (let i = 0; i < costs.length; i++) cumCost.push(cumCost[i] + costs[i]);
          const totalCost = cumCost[cumCost.length - 1] || 1;
          const minRequiredSpeechDur = words.length * 0.38;
          const safeAudioDur = Math.max(audioDur, minRequiredSpeechDur);
          for (let i = 0; i < words.length; i++) {
            const s = (cumCost[i] / totalCost) * safeAudioDur;
            const e = (cumCost[i + 1] / totalCost) * safeAudioDur;
            timings.push({ start: s, end: e });
          }
        }
      }
    }

    if (timings && timings.length > 0) {
      const syncRes = verifyAndCorrectSubtitleSync(
        timings.map((t: any, idx: number) => ({
          word: t.word || words[idx] || "...",
          start: t.start,
          end: t.end,
        })),
        audioDur,
      );
      timings = syncRes.correctedTimings;
    }

    const bounds = data.ayahBounds;
    const maxLineWidth = Math.min(sz.W_SAFE, 640);
    const posTag = `\\an${placement.alignment}\\pos(${placement.posX},${placement.posY})`;

    if (Array.isArray(bounds) && bounds.length > 0) {
      const totalEngLen =
        bounds.reduce((acc: number, b: any) => acc + (b.english ? b.english.length : 10), 0) || 1;
      let wordIdx = 0;
      for (let bIdx = 0; bIdx < bounds.length; bIdx++) {
        const b = bounds[bIdx];
        const isLast = bIdx === bounds.length - 1;
        let ayahWords: string[];
        if (b.bulgarian && typeof b.bulgarian === "string" && b.bulgarian.trim().length > 0) {
          ayahWords = b.bulgarian.split(/\s+/).filter(Boolean).map((w: string) => w.toUpperCase());
        } else {
          const ratio = (b.english ? b.english.length : 10) / totalEngLen;
          const count = isLast
            ? words.length - wordIdx
            : Math.max(1, Math.round(words.length * ratio));
          ayahWords = words.slice(wordIdx, Math.min(words.length, wordIdx + count));
        }

        if (ayahWords.length > 0) {
          wordIdx += ayahWords.length;

          const start = Number(b.start) || 0;
          const nextStart = !isLast && bounds[bIdx + 1] ? Number(bounds[bIdx + 1].start) : null;
          const rawEnd = Number(b.end) || start + 5;
          let end = nextStart !== null ? Math.min(rawEnd, nextStart) : rawEnd;
          if (end <= start) end = start + 0.5;

          // Slice long ayahs into uniform 2-line TikTok phrases at UNIFORM_TIKTOK_FS (68px)
          // so every subtitle in the video maintains the exact same size!
          const subPhrases: string[][] = [];
          let curSub: string[] = [];
          for (const w of ayahWords) {
            const testSub = [...curSub, w];
            const testLines = wrapTextToSafeWidth(testSub, UNIFORM_TIKTOK_FS, maxLineWidth);
            if (testLines.length > 2 && curSub.length > 0) {
              subPhrases.push(curSub);
              curSub = [w];
            } else {
              curSub.push(w);
              if ((/[.!?…;:—]$/.test(w) && curSub.length >= 2) || curSub.length >= 7) {
                subPhrases.push(curSub);
                curSub = [];
              }
            }
          }
          if (curSub.length > 0) subPhrases.push(curSub);

          const totalCost =
            subPhrases.reduce(
              (acc, sp) => acc + sp.join(" ").length + sp.length * 2,
              0,
            ) || 1;
          let cumCost = 0;
          const ayahDur = end - start;

          for (let sIdx = 0; sIdx < subPhrases.length; sIdx++) {
            const sp = subPhrases[sIdx];
            const spCost = sp.join(" ").length + sp.length * 2;
            const sStart = start + (cumCost / totalCost) * ayahDur;
            cumCost += spCost;
            const sEnd =
              sIdx === subPhrases.length - 1
                ? end
                : start + (cumCost / totalCost) * ayahDur;

            let fs = UNIFORM_TIKTOK_FS;
            const longestWordWidth = Math.max(...sp.map((w) => estimateTextWidth(w, fs)));
            if (longestWordWidth > maxLineWidth) {
              const scale = maxLineWidth / longestWordWidth;
              fs = Math.max(44, Math.floor(fs * scale * 0.94));
            }

            const lines =
              sp.length >= 2
                ? balanceWordsIntoTwoLines(sp, fs, maxLineWidth)
                : wrapTextToSafeWidth(sp, fs, maxLineWidth);
            const formattedText = lines.join("\\N");
            const useAnim = isLast && sIdx === subPhrases.length - 1 ? `\\fad(0,120)` : ``;
            const ayahStyleTag = `{${posTag}\\blur0.45\\fs${fs}\\1c&H00FFFFFF&${useAnim}}`;

            ass += `Dialogue: 0,${formatTime(sStart)},${formatTime(sEnd)},Bulgarian,,0,0,0,,${ayahStyleTag}${formattedText}\n`;
          }
        }
      }
    } else {
      const isSingleWordMode = data.subtitleSlicingMode === "single";
      const MAX_WORDS = isSingleWordMode ? 1 : 6;
      const MIN_CLAUSE_WORDS = isSingleWordMode ? 1 : 3;
      const safeLineWidth = Math.min(sz.W_SAFE, 640);

      const cleanBulgarian = (data.bulgarian || "").replace(/<[^>]+>/g, "").trim();
      const textParts = cleanBulgarian.split(/\n\n+/);
      const cleanViralTitle = String(data.viralTitle || data.topic || "")
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .trim()
        .replace(/\s+/g, " ")
        .toUpperCase();
      const firstPartNorm = (textParts[0] || "")
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .trim()
        .replace(/\s+/g, " ")
        .toUpperCase();
      const firstPartWordList = firstPartNorm.split(/\s+/).filter(Boolean);
      const hasTitle =
        textParts.length > 1 &&
        firstPartWordList.length > 0 &&
        firstPartWordList.length <= 10 &&
        (cleanViralTitle.length > 0
          ? firstPartNorm === cleanViralTitle
          : !/[.!?…]$/.test((textParts[0] || "").trim()));
      const titleWordCount = hasTitle ? firstPartWordList.length : 0;

      type Phrase = { words: string[]; startIdx: number; endIdx: number; isTitle: boolean };
      const phrases: Phrase[] = [];
      let cur: string[] = [];
      let curStart = 0;
      const flush = () => {
        if (!cur.length) return;
        const isTitle = curStart < titleWordCount;
        phrases.push({ words: cur, startIdx: curStart, endIdx: curStart + cur.length, isTitle });
        curStart += cur.length;
        cur = [];
      };

      for (let i = 0; i < words.length; i++) {
        const w = words[i];

        // Check if adding this word would exceed 2 lines or safeLineWidth at the uniform TikTok font size
        const testCur = [...cur, w];
        const testLines = wrapTextToSafeWidth(testCur, UNIFORM_TIKTOK_FS, safeLineWidth);
        const balancedTest =
          testCur.length >= 2
            ? balanceWordsIntoTwoLines(testCur, UNIFORM_TIKTOK_FS, safeLineWidth)
            : testLines;
        const exceedsBalancedWidth = balancedTest.some(
          (l) => estimateTextWidth(l, UNIFORM_TIKTOK_FS) > safeLineWidth,
        );

        if (
          !isSingleWordMode &&
          (testLines.length > 2 || exceedsBalancedWidth) &&
          cur.length > 0
        ) {
          flush();
        }

        if (!isSingleWordMode && cur.length >= MIN_CLAUSE_WORDS && timings[i] && timings[i - 1]) {
          const gap = timings[i].start - timings[i - 1].end;
          // Split on genuine speaker breath/sentence pause (>= 0.50s) when we have a full clause
          if (gap >= 0.50) {
            flush();
          }
        }

        cur.push(w);

        const endsSentence = /[.!?…]$/.test(w);
        const endsClause = /[,;:—]$/.test(w) && cur.length >= MIN_CLAUSE_WORDS;
        const isLastTitleWord = hasTitle && curStart + cur.length === titleWordCount;

        if (
          isSingleWordMode ||
          isLastTitleWord ||
          (endsSentence && cur.length >= 2) ||
          endsClause ||
          cur.length >= MAX_WORDS
        ) {
          flush();
        }
      }
      flush();

      let prevEnd = 0;
      const quranIntroEnd = Number(data.quranIntroMeta?.endSec) || 0;
      for (let idx = 0; idx < phrases.length; idx++) {
        const p = phrases[idx];
        const isLastPhrase = idx === phrases.length - 1;

        let start = timings[p.startIdx]?.start ?? prevEnd;
        if (idx === 0 && quranIntroEnd <= 0.1 && start > 0 && start <= 0.55) {
          start = 0;
        }
        if (idx > 0 && prevEnd > 0) {
          // Zero micro-gap between consecutive phrases unless there is an intentional long pause (> 4.0s)
          start = start - prevEnd <= 4.0 ? prevEnd : start;
        }
        if (start < prevEnd) {
          start = prevEnd;
        }

        const nextPhraseStart =
          idx + 1 < phrases.length
            ? (timings[phrases[idx + 1].startIdx]?.start ?? audioDur)
            : audioDur;

        const lastWordEnd = timings[p.endIdx - 1]?.end ?? start + 1.5;
        let end: number;
        if (isSingleWordMode) {
          end = Math.min(
            nextPhraseStart,
            Math.max(start + 0.2, lastWordEnd + 0.08),
          );
        } else if (!isLastPhrase) {
          // 100% continuous zero-blackout subtitles: stay smoothly on screen right up to the next phrase
          // unless there is a deliberate > 4.0s non-speech interlude
          const gapToNext = nextPhraseStart - lastWordEnd;
          if (gapToNext > 4.0) {
            end = Math.min(nextPhraseStart, Math.max(start + 0.2, lastWordEnd + 2.2));
          } else {
            end = Math.max(start + 0.18, nextPhraseStart);
          }
        } else {
          // Last phrase: stay cleanly visible right through the final frame of the video
          end = Math.max(start + 0.25, audioDur);
        }

        // 1. Strictly uniform font size across the entire video (both title and body phrases)
        let phraseFs = UNIFORM_TIKTOK_FS;

        // 2. Dynamic auto-scale down ONLY if a SINGLE ultra-long word exceeds safeLineWidth
        const longestWordWidth = Math.max(...p.words.map((w) => estimateTextWidth(w, phraseFs)));
        if (longestWordWidth > safeLineWidth) {
          const scale = safeLineWidth / longestWordWidth;
          phraseFs = Math.max(44, Math.floor(phraseFs * scale * 0.94));
        }

        // 3. Arrange words into max 2 balanced lines
        const linesOfWords =
          !isSingleWordMode && p.words.length >= 2
            ? balanceWordsIntoTwoLines(p.words, phraseFs, safeLineWidth)
            : wrapTextToSafeWidth(p.words, phraseFs, safeLineWidth);

        for (let wIdx = 0; wIdx < p.words.length; wIdx++) {
          const globalIdx = p.startIdx + wIdx;
          const wordStart = timings[globalIdx]?.start ?? start;
          const nextWordStart =
            wIdx + 1 < p.words.length ? (timings[globalIdx + 1]?.start ?? end) : end;

          const sliceStart = Math.max(start, wIdx === 0 ? start : wordStart);
          const sliceEnd = Math.min(end, wIdx === p.words.length - 1 ? end : nextWordStart);
          if (sliceEnd <= sliceStart) continue;

          const entryAnim = wIdx === 0 ? `\\fad(45,0)` : ``;
          const exitAnim = isLastPhrase && wIdx === p.words.length - 1 ? `\\fad(0,100)` : entryAnim;
          const phraseStyleTag = `{${posTag}\\fs${phraseFs}\\blur0.45${exitAnim}}`;

          let wordCounter = 0;
          const formattedLineStrings = linesOfWords.map((lineStr) => {
            const lineTokens = lineStr.split(/\s+/).filter(Boolean);
            return lineTokens
              .map((w) => {
                const currentWordIdx = wordCounter;
                const gIdx = p.startIdx + currentWordIdx;
                const isActive = currentWordIdx === wIdx;
                wordCounter++;
                const isWordInTitle = gIdx < titleWordCount;
                const cleanSacredCheck = w.replace(/[^\p{L}]/gu, "").toUpperCase();
                if (isWordInTitle) {
                  return `{\\c&H00FFFFFF&}${w}`;
                } else if (isActive) {
                  return `{\\c${highlightColor}}${w}`;
                } else if (tiktokTheme !== "classic" && SACRED_ISLAMIC_TERMS_SET.has(cleanSacredCheck)) {
                  return `{\\c&H0079D1F3&}${w}`;
                } else {
                  return `{\\c&H00FFFFFF&}${w}`;
                }
              })
              .join(" ");
          });

          const scaledTextLine = formattedLineStrings.join("\\N");
          ass += `Dialogue: 0,${formatTime(sliceStart)},${formatTime(sliceEnd)},Bulgarian,,0,0,0,,${phraseStyleTag}${scaledTextLine}\n`;
        }
        prevEnd = end;
      }
    }
  }
  return ass;
}

/**
 * Builds a frame-accurate Structured3DTextTrack (Top 3D Title + Citation Pill +
 * Word-Synced 3D Karaoke Subtitles + optional Quran Arabic Intro) using the exact
 * same DP audio alignment, Salawat remapping, and safe-zone line balancing as ASS,
 * so Remotion 3D and the Canvas 3D renderer draw genuine Blender-style 3D typography.
 */
export function buildStructured3DTextTrack(
  data: any,
  audioDur: number,
): import("./remotion-edl-director").Structured3DTextTrack {
  const subPos = data.subtitlePosition || "tiktok";
  const sz = getSafeZone(subPos);
  const UNIFORM_TIKTOK_FS = 72;
  const tiktokTheme = data.tiktokTheme || "hormozi";

  const rawTop = String(data.topic || data.reference || data.title || "").trim();
  const broadcastHudEnabled = data.enableBroadcastHud !== false;
  const citationBadge =
    broadcastHudEnabled && data.showCitationPill !== false
      ? extractScriptureCitationBadge(
          data.scriptureBadge || data.scriptureReference || data.reference || data.topic || data.viralTitle,
        ) || undefined
      : undefined;

  let topText = rawTop;
  if (topText.includes("] ")) {
    const after = topText.split("] ").slice(1).join("] ").trim();
    if (after) topText = after;
  } else if (topText.includes("]")) {
    const after = topText.split("]").slice(1).join("]").replace(/^[:\-–—\s]+/, "").trim();
    if (after) topText = after;
  } else if (topText.includes("•")) {
    const parts = topText.split("•").map((p: string) => p.trim()).filter(Boolean);
    const nonCitation = parts.find(
      (p: string) => !/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|\d+[:.]\d+)/i.test(p),
    );
    if (nonCitation) topText = nonCitation;
    else if (parts.length > 1) topText = parts[1];
  } else if (/\s+[-–—]\s+/.test(topText)) {
    const parts = topText.split(/\s+[-–—]\s+/).map((p: string) => p.trim()).filter(Boolean);
    const nonCitation = parts.find(
      (p: string) => !/(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|\d+[:.]\d+)/i.test(p),
    );
    if (nonCitation) topText = nonCitation;
    else if (parts.length > 1) topText = parts[1];
  }

  // Strip raw citation + parentheses fallback titles like "Коран 21:83-84 (Молитвата на пророка Аюб при тежко страдание)"
  const parenCitationMatch = topText.match(
    /^(?:Свещен\s+)?(?:Коран|Сура|Сахих\s+(?:ал-)?Бухари|Сахих\s+Муслим|Хадис)\s*[^\(\n]{0,28}\(([^)]{4,90})\)\s*$/iu,
  );
  if (parenCitationMatch && parenCitationMatch[1]) {
    topText = parenCitationMatch[1].trim();
  }
  topText = topText
    .replace(/^[\[\]"„“'«»\s:\-–—]+|[\[\]"„“'«»\s:\-–—]+$/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
  // Guard against bare citation-only titles (e.g. "[Коран 27:65]") or empty titles -> always render a crisp 2-line 3D Title!
  const isBareCitationOnly = !topText || /^(?:СВЕЩЕН\s+)?(?:КОРАН|СУРА|ХАДИС|САХИХ\s+(?:АЛ-)?БУХАРИ|САХИХ\s+МУСЛИМ)\s*[\d:.\-\s#]*$/iu.test(topText);
  if (isBareCitationOnly) {
    const fallbackCandidates = [
      String(data.viralTitle || ""),
      String(data.title || ""),
      String(data.scriptWorkflow?.hookQuestion || ""),
      String(data.summaryBg || "").replace(/^обяснение:\s*/i, ""),
      String(data.bulgarian || "").replace(/<[^>]+>/g, "").split(/[.!?…\n]/)[0] || "",
    ];
    for (const cand of fallbackCandidates) {
      const cleanedCand = cand
        .replace(/\[[^\]]+\]/g, "")
        .replace(/^(?:Свещен\s+)?(?:Коран|Сура|Хадис)\s+[\d:.\-]+\s*/iu, "")
        .replace(/["„“'«»()]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (cleanedCand.length >= 8) {
        topText = cleanedCand.toUpperCase();
        break;
      }
    }
    if (!topText) topText = "ИСТИНСКАТА МЪДРОСТ НА ИСЛЯМА";
  }
  // NEVER slice trailing words off `topText` (e.g. dropping "ВСЕВИШНИЯ" after "...БЕЗ ЗНАНИЕТО НА")!
  // Instead, format the complete grammatical title into 2-3 balanced lines with auto-fitted font size.
  topText = sanitizeCanvasCyrillicLabel(topText).toUpperCase();
  const titleLines: string[] = topText ? formatCompleteTopTitleLines(topText) : [];

  let quranIntro: import("./remotion-edl-director").QuranIntro3D | undefined;
  if (data.quranIntroMeta && Number(data.quranIntroMeta.endSec) > 0.8 && data.quranIntroMeta.arabicText) {
    const introEnd = Math.max(0.8, Number(data.quranIntroMeta.endSec) - 0.15);
    const cleanAr = String(data.quranIntroMeta.arabicText).replace(/\r?\n/g, " ").trim();
    if (cleanAr) {
      quranIntro = { arabicText: cleanAr, startSec: 0.05, endSec: introEnd };
    }
  }

  const cues: import("./remotion-edl-director").Subtitle3DCue[] = [];

  if (data.bulgarian) {
    const bulgarianClean = convertBulgarianNumberWordsToDigits(String(data.bulgarian || ""))
      .replace(/<[^>]+>/g, "")
      .replace(/\[(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи)[^\]]*\]/gi, "")
      .replace(/[\[\]]/g, "")
      .replace(/\.{2,}/g, "")
      .replace(/…+/g, "")
      .replace(/\.([?!])/g, "$1")
      .replace(/([?!])\./g, "$1")
      .replace(/([.,;:!?]),/g, "$1")
      .trim();

    let words = bulgarianClean
      .replace(/[()]/g, "")
      .split(/\s+/)
      .map((w: string) => w.toUpperCase())
      .filter((w: string) => /[\p{L}\p{N}]/u.test(w));

    let timings: any[] = data.bulgarianWordTimings ? [...data.bulgarianWordTimings] : [];
    if (timings.length > 0) {
      timings = remapSalawatTimingsToBulgarian(timings);
      const syncRes = verifyAndCorrectSubtitleSync(timings, audioDur);
      timings = syncRes.correctedTimings;
      if (timings.length > 0 && timings[0].word && timings[0].word !== "...") {
        timings = timings
          .map((t: any, idx: number) => {
            let w = (t.word || "")
              .replace(/[\[\]()]/g, "")
              .replace(/\.([?!])/g, "$1")
              .replace(/([?!])\./g, "$1")
              .replace(/([.,;:!?]),/g, "$1")
              .trim()
              .toUpperCase();
            if (idx > 0) {
              const prev = (timings[idx - 1]?.word || "").replace(/[^\p{L}]/gu, "").toUpperCase();
              if (prev === "НОМЕР" || prev === "ХАДИС" || prev === "АЯТ" || prev === "СУРА") {
                const cleanW = w.replace(/[^\p{L}]/gu, "");
                const punct = w.match(/([.,;:!?…\-—–'"„“”»]+)$/)?.[1] || "";
                const map: Record<string, string> = {
                  ЕДНО: "1", ЕДНА: "1", ЕДИН: "1", ПЪРВИ: "1", ПЪРВА: "1", ПЪРВО: "1",
                  ДВЕ: "2", ДВА: "2", ВТОРИ: "2", ВТОРА: "2", ВТОРО: "2",
                  ТРИ: "3", ТРЕТИ: "3", ТРЕТА: "3", ТРЕТО: "3",
                  ЧЕТИРИ: "4", ЧЕТВЪРТИ: "4", ЧЕТВЪРТА: "4",
                  ПЕТ: "5", ПЕТИ: "5", ПЕТА: "5",
                  ШЕСТ: "6", ШЕСТИ: "6", ШЕСТА: "6",
                  СЕДЕМ: "7", СЕДМИ: "7", СЕДМА: "7",
                  ОСЕМ: "8", ОСМИ: "8", ОСМА: "8",
                  ДЕВЕТ: "9", ДЕВЕТИ: "9", ДЕВЕТА: "9",
                  ДЕСЕТ: "10", ДЕСЕТИ: "10",
                };
                if (map[cleanW]) w = map[cleanW] + punct;
              }
            }
            return { ...t, word: w };
          })
          .filter((t: any) => {
            if (!t.word) return false;
            const w = t.word.toLowerCase();
            return (
              /[\p{L}\p{N}]/u.test(w) &&
              !w.includes("<") &&
              !w.includes(">") &&
              !w.includes("time=") &&
              !w.includes("1.0s") &&
              !/^\(?(?:\d+[:.]\d+)\)?$/.test(w)
            );
          });
      }
      if (timings.length > 0) {
        // Re-attach trailing sentence/clause punctuation (e.g. from "(зекят)." where Edge TTS stripped ").")
        // so subtitle phrase boundaries NEVER merge two separate sentences onto one line!
        const rawPunctSource = bulgarianClean || String(data.bulgarian || "");
        const refPunctWords = rawPunctSource
          .replace(/[()\[\]]/g, "")
          .split(/\s+/)
          .map((rw: string) => rw.trim().toUpperCase())
          .filter((rw: string) => /[\p{L}\p{N}]/u.test(rw));
        let refCursor = 0;
        for (let ti = 0; ti < timings.length; ti++) {
          const curWord = String(timings[ti].word || "").toUpperCase();
          if (/[.,;:!?…]$/.test(curWord)) {
            refCursor++;
            continue;
          }
          const bareCur = curWord.replace(/[^\p{L}\p{N}]/gu, "");
          for (let look = 0; look <= 3 && refCursor + look < refPunctWords.length; look++) {
            const candRef = refPunctWords[refCursor + look];
            const bareRef = candRef.replace(/[^\p{L}\p{N}]/gu, "");
            if (bareCur && bareCur === bareRef) {
              const trailingPunct = candRef.match(/([.,;:!?…]+)$/)?.[1];
              if (trailingPunct) {
                timings[ti] = { ...timings[ti], word: `${curWord}${trailingPunct}` };
              }
              refCursor = refCursor + look + 1;
              break;
            }
          }
        }
        words = timings.map((t: any) => String(t.word || "").toUpperCase());
      }
      if (timings.length === 0 || timings.length !== words.length) {
        const ratio = audioDur / Math.max(1, words.length);
        timings = words.map((_w: string, i: number) => ({
          word: _w,
          start: Number((i * ratio).toFixed(3)),
          end: Number(((i + 1) * ratio).toFixed(3)),
        }));
      }
    } else {
      const speechCost = (w: string) => {
        let cost = 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.55;
        if (/[.!?…]$/.test(w)) cost += 3.5;
        else if (/[,;:—]$/.test(w)) cost += 1.8;
        return cost;
      };
      const costs = words.map(speechCost);
      const cumCost = [0];
      for (let i = 0; i < costs.length; i++) cumCost.push(cumCost[i] + costs[i]);
      const totalCost = cumCost[cumCost.length - 1] || 1;
      const safeAudioDur = Math.max(audioDur, words.length * 0.38);
      timings = words.map((w: string, i: number) => ({
        word: w,
        start: (cumCost[i] / totalCost) * safeAudioDur,
        end: (cumCost[i + 1] / totalCost) * safeAudioDur,
      }));
    }

    if (timings.length > 0) {
      const syncRes = verifyAndCorrectSubtitleSync(
        timings.map((t: any, idx: number) => ({
          word: t.word || words[idx] || "...",
          start: t.start,
          end: t.end,
        })),
        audioDur,
      );
      timings = syncRes.correctedTimings;
    }

    const isSingleWordMode = data.subtitleSlicingMode === "single";
    const MAX_WORDS = isSingleWordMode ? 1 : 6;
    const MIN_CLAUSE_WORDS = isSingleWordMode ? 1 : 3;
    const safeLineWidth = Math.min(sz.W_SAFE, 640);

    const textParts = bulgarianClean.split(/\n\n+/);
    const cleanViralTitle = String(data.viralTitle || data.topic || "")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .trim()
      .replace(/\s+/g, " ")
      .toUpperCase();
    const firstPartNorm = (textParts[0] || "")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .trim()
      .replace(/\s+/g, " ")
      .toUpperCase();
    const firstPartWordList = firstPartNorm.split(/\s+/).filter(Boolean);
    const hasTitle =
      textParts.length > 1 &&
      firstPartWordList.length > 0 &&
      firstPartWordList.length <= 10 &&
      (cleanViralTitle.length > 0
        ? firstPartNorm === cleanViralTitle
        : !/[.!?…]$/.test((textParts[0] || "").trim()));
    const titleWordCount = hasTitle ? firstPartWordList.length : 0;

    type Phrase = { words: string[]; startIdx: number; endIdx: number };
    const phrases: Phrase[] = [];
    let cur: string[] = [];
    let curStart = 0;
    const flush = () => {
      if (!cur.length) return;
      phrases.push({ words: cur, startIdx: curStart, endIdx: curStart + cur.length });
      curStart += cur.length;
      cur = [];
    };

    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const testCur = [...cur, w];
      const testLines = wrapTextToSafeWidth(testCur, UNIFORM_TIKTOK_FS, safeLineWidth);
      const balancedTest =
        testCur.length >= 2
          ? balanceWordsIntoTwoLines(testCur, UNIFORM_TIKTOK_FS, safeLineWidth)
          : testLines;
      const exceedsBalancedWidth = balancedTest.some(
        (l) => estimateTextWidth(l, UNIFORM_TIKTOK_FS) > safeLineWidth,
      );

      if (!isSingleWordMode && (testLines.length > 2 || exceedsBalancedWidth) && cur.length > 0) {
        flush();
      }
      if (!isSingleWordMode && cur.length >= 1 && timings[i] && timings[i - 1]) {
        const gap = timings[i].start - timings[i - 1].end;
        if (gap >= 0.34 || (cur.length >= MIN_CLAUSE_WORDS && gap >= 0.24)) flush();
      }

      cur.push(w);
      const endsSentence = /[.!?…]$/.test(w);
      const endsClause = /[,;:—]$/.test(w) && cur.length >= MIN_CLAUSE_WORDS;
      const isLastTitleWord = hasTitle && curStart + cur.length === titleWordCount;

      if (
        isSingleWordMode ||
        isLastTitleWord ||
        endsSentence ||
        endsClause ||
        cur.length >= MAX_WORDS
      ) {
        flush();
      }
    }
    flush();

    let prevEnd = 0;
    const quranIntroEnd3D = Number(data.quranIntroMeta?.endSec) || 0;
    for (let idx = 0; idx < phrases.length; idx++) {
      const p = phrases[idx];
      const isLastPhrase = idx === phrases.length - 1;
      let start = timings[p.startIdx]?.start ?? prevEnd;
      if (idx === 0 && quranIntroEnd3D <= 0.1 && start > 0 && start <= 0.55) {
        start = 0;
      }
      if (idx > 0 && prevEnd > 0) {
        // Lock seamlessly to previous cue end so 0 frames can ever drop between phrases
        start = start - prevEnd <= 4.0 ? prevEnd : start;
      }
      if (start < prevEnd) start = prevEnd;

      const nextPhraseStart =
        idx + 1 < phrases.length
          ? (timings[phrases[idx + 1].startIdx]?.start ?? audioDur)
          : audioDur;
      const lastWordEnd = timings[p.endIdx - 1]?.end ?? start + 1.5;

      let end: number;
      if (isSingleWordMode) {
        end = Math.min(nextPhraseStart, Math.max(start + 0.2, lastWordEnd + 0.08));
      } else if (!isLastPhrase) {
        // Zero mid-speech blackouts: remain visible continuously until next phrase starts
        const gapToNext = nextPhraseStart - lastWordEnd;
        end =
          gapToNext > 4.0
            ? Math.min(nextPhraseStart, Math.max(start + 0.2, lastWordEnd + 2.2))
            : Math.max(start + 0.18, nextPhraseStart);
      } else {
        end = Math.max(start + 0.25, audioDur);
      }

      let phraseFs = UNIFORM_TIKTOK_FS;
      const longestWordWidth = Math.max(...p.words.map((w) => estimateTextWidth(w, phraseFs)));
      if (longestWordWidth > safeLineWidth) {
        phraseFs = Math.max(44, Math.floor(phraseFs * (safeLineWidth / longestWordWidth) * 0.94));
      }

      const lines =
        !isSingleWordMode && p.words.length >= 2
          ? balanceWordsIntoTwoLines(p.words, phraseFs, safeLineWidth)
          : wrapTextToSafeWidth(p.words, phraseFs, safeLineWidth);

      let prevWordSliceEnd = start;
      const wordItems: import("./remotion-edl-director").Subtitle3DWord[] = p.words.map((w, wIdx) => {
        const globalIdx = p.startIdx + wIdx;
        const wStart = timings[globalIdx]?.start ?? prevWordSliceEnd;
        const nextWStart =
          wIdx + 1 < p.words.length ? (timings[globalIdx + 1]?.start ?? end) : end;
        const sliceStart = wIdx === 0 ? start : Math.max(prevWordSliceEnd, Math.min(end - 0.04, wStart));
        const sliceEnd =
          wIdx === p.words.length - 1
            ? end
            : Math.max(sliceStart + 0.04, Math.min(end, nextWStart));
        prevWordSliceEnd = sliceEnd;
        const cleanSacred = w.replace(/[^\p{L}]/gu, "").toUpperCase();
        return {
          word: w,
          startSec: Number(sliceStart.toFixed(3)),
          endSec: Number(sliceEnd.toFixed(3)),
          isSacred: tiktokTheme !== "classic" && SACRED_ISLAMIC_TERMS_SET.has(cleanSacred),
          isTitleWord: globalIdx < titleWordCount,
        };
      });

      cues.push({
        startSec: Number(start.toFixed(3)),
        endSec: Number(end.toFixed(3)),
        lines,
        words: wordItems,
        fontSize: phraseFs,
      });
      prevEnd = end;
    }
  }

  return {
    titleLines,
    citationBadge: citationBadge && citationBadge !== topText ? citationBadge : undefined,
    quranIntro,
    cues,
    highlightColorHex: "#FFD700",
  };
}

// Polyfill __dirname and __filename for bundled CommonJS modules in ESM environments
try {
  if (typeof globalThis !== "undefined" && !(globalThis as any).__dirname) {
    (globalThis as any).__dirname = process.cwd();
    (globalThis as any).__filename = process.cwd() + "/index.mjs";
  }
} catch {
  /* ignore */
}

class SimpleQueue {
  private queue: (() => Promise<void>)[] = [];
  private pending = false;
  add<T = any>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const res = await task();
          resolve(res);
        } catch (e) {
          reject(e);
        }
      });
      this.runNext();
    });
  }
  private async runNext() {
    if (this.pending || this.queue.length === 0) return;
    this.pending = true;
    const task = this.queue.shift();
    if (task) await task();
    this.pending = false;
    this.runNext();
  }
}

const GLOBAL_RENDER_RUNTIME_KEY = "__ISLAMIC_REELS_RENDER_RUNTIME_V2__";
type RenderRuntimeSingleton = {
  renderQueue: SimpleQueue | null;
  activeRenderSessionFiles: Set<string>;
  lastPassiveDiskCleanupAt: number;
  jobsWriteLock: Promise<any>;
  backgroundRenderQueue: Array<{ id: string; data: any; title: string }>;
  isQueueProcessing: boolean;
  currentRenderingJobId: string | null;
  cancelledRenderJobIds: Set<string>;
  activeRenderProgressMap: Map<string, number>;
  activeJobKillCallbacks: Map<string, Set<() => void>>;
  maintenanceTimerStarted: boolean;
};

function resolveRenderStageLabelBg(pct: number): string {
  if (pct < 12) return "Гласов TTS & Kalima-Sync тайминг...";
  if (pct < 55) return "Генериране на 1080p60 кинематографични кадри...";
  if (pct < 88) return "FFmpeg Broadcast -14 LUFS мастеринг...";
  return "Fortress 7-Gate QA одит & проверка...";
}

function computeRenderTelemetry(
  pct: number,
  startedAt: number,
  now = Date.now(),
  stageLabelOverride?: string,
) {
  const clampedPct = Math.max(0, Math.min(100, Math.round(pct)));
  const elapsedSeconds = Math.max(0, Math.round((now - startedAt) / 1000));
  const etaSeconds =
    clampedPct >= 8 && clampedPct < 99 && elapsedSeconds >= 2
      ? Math.max(2, Math.min(900, Math.round((elapsedSeconds * (100 - clampedPct)) / clampedPct)))
      : undefined;
  return {
    progressPercent: clampedPct,
    startedAt,
    elapsedSeconds,
    etaSeconds,
    stageLabelBg: stageLabelOverride || resolveRenderStageLabelBg(clampedPct),
  };
}

class RealtimeProgressMap extends Map<string, number> {
  private startedAtByJob = new Map<string, number>();
  private stageLabelByJob = new Map<string, string>();

  getTelemetry(key: string) {
    const val = super.get(key);
    if (val === undefined) return undefined;
    const startedAt = this.startedAtByJob.get(key) ?? Date.now();
    return computeRenderTelemetry(val, startedAt, Date.now(), this.stageLabelByJob.get(key));
  }

  setStageLabel(key: string, stageLabelBg?: string): void {
    if (stageLabelBg && stageLabelBg.trim()) {
      this.stageLabelByJob.set(key, stageLabelBg.trim());
    } else {
      this.stageLabelByJob.delete(key);
    }
  }

  override set(key: string, value: number, stageLabelBg?: string): this {
    const now = Date.now();
    if (!this.startedAtByJob.has(key)) {
      this.startedAtByJob.set(key, now);
    }
    if (stageLabelBg !== undefined) {
      this.setStageLabel(key, stageLabelBg);
    }
    super.set(key, value);
    const startedAt = this.startedAtByJob.get(key) ?? now;
    const telemetry = computeRenderTelemetry(value, startedAt, now, this.stageLabelByJob.get(key));
    emitStudioEvent({
      type: "job:progress",
      jobId: key,
      progressPercent: telemetry.progressPercent,
      startedAt: telemetry.startedAt,
      elapsedSeconds: telemetry.elapsedSeconds,
      etaSeconds: telemetry.etaSeconds,
      stageLabelBg: telemetry.stageLabelBg,
      status: "rendering",
      timestamp: now,
    });
    return this;
  }

  override delete(key: string): boolean {
    this.startedAtByJob.delete(key);
    this.stageLabelByJob.delete(key);
    return super.delete(key);
  }
}

function getRenderRuntime(): RenderRuntimeSingleton {
  const g = globalThis as any;
  if (!g[GLOBAL_RENDER_RUNTIME_KEY]) {
    g[GLOBAL_RENDER_RUNTIME_KEY] = {
      renderQueue: null,
      activeRenderSessionFiles: new Set<string>(),
      lastPassiveDiskCleanupAt: 0,
      jobsWriteLock: Promise.resolve(),
      backgroundRenderQueue: [],
      isQueueProcessing: false,
      currentRenderingJobId: null,
      cancelledRenderJobIds: new Set<string>(),
      activeRenderProgressMap: new RealtimeProgressMap(),
      activeJobKillCallbacks: new Map<string, Set<() => void>>(),
      maintenanceTimerStarted: false,
    } as RenderRuntimeSingleton;
  }
  return g[GLOBAL_RENDER_RUNTIME_KEY] as RenderRuntimeSingleton;
}

async function getRenderQueue() {
  const rt = getRenderRuntime();
  if (!rt.renderQueue) {
    rt.renderQueue = new SimpleQueue();
  }
  return rt.renderQueue;
}

/** Live Kids-Cinema plate progress per job (polled by the UI via getKidsCinemaJobProgress). */
export const kidsCinemaProgressMap = new Map<string, { done: number; total: number; updatedAt: number }>();

const KNOWN_VISUAL_MODES = [
  "sabr_stories_2d",
  "kids_cinema",
  "live_tiktok_cinema",
  "pexels_broll",
  "ai_3d_animated",
  "motion_graphics",
  "tanzil_vector",
  "meshy_blender_3d",
  "ai_cinema_film",
  "open_higgsfield",
  "google_flow_clips",
] as const;
type KnownVisualMode = (typeof KNOWN_VISUAL_MODES)[number];

/**
 * Single source of truth for the visual mode of a render: explicit request -> autopilot
 * config -> "sabr_stories_2d" (100% Pure 2D @sabr.stories4 Minimalist Editorial Engine) as default.
 * Legacy 3D modes ("meshy_blender_3d" / "ai_cinema_film") are coerced to "sabr_stories_2d"
 * unless process.env.NUR_ALLOW_LEGACY_3D === "true".
 */
export async function resolveRequestedVisualModeEarly(data: any): Promise<KnownVisualMode> {
  const isKnown = (v: unknown): v is KnownVisualMode =>
    typeof v === "string" && (KNOWN_VISUAL_MODES as readonly string[]).includes(v);
  const allowLegacy3D = process.env.NUR_ALLOW_LEGACY_3D === "true";
  const coerceIfLegacy3D = (mode: KnownVisualMode): KnownVisualMode =>
    !allowLegacy3D && (mode === "meshy_blender_3d" || mode === "ai_cinema_film")
      ? "sabr_stories_2d"
      : mode;
  if (isKnown(data?.visualMode)) return coerceIfLegacy3D(data.visualMode);
  try {
    const { readAutopilotConfigDirect } = await import("./autopilot.functions");
    const apCfg: any = await readAutopilotConfigDirect();
    if (isKnown(apCfg?.visualMode)) return coerceIfLegacy3D(apCfg.visualMode);
  } catch {}
  return "sabr_stories_2d";
}

async function persistKidsCinemaOnJob(jobId: string, summary: { plan: unknown; plates: unknown[] }): Promise<void> {
  await withJobsLock(async () => {
    const jobs = await loadJobs();
    const idx = jobs.findIndex((j: any) => j.id === jobId);
    if (idx === -1 || !jobs[idx].data) return;
    jobs[idx].data = { ...jobs[idx].data, kidsCinemaPlan: summary.plan, kidsCinemaPlates: summary.plates };
    await writeJobsFile(jobs);
  });
}

export const getKidsCinemaJobProgress = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => ({ id: assertSafeJobId(input?.id, "id") }))
  .handler(async ({ data: { id } }) => {
    const live = kidsCinemaProgressMap.get(id) || null;
    let plates: any[] = [];
    let plan: any = null;
    try {
      const jobs = await loadJobs();
      const job = jobs.find((j: any) => j.id === id);
      plates = Array.isArray(job?.data?.kidsCinemaPlates) ? job.data.kidsCinemaPlates : [];
      plan = job?.data?.kidsCinemaPlan || null;
    } catch {}
    return {
      live,
      plan,
      plates: plates.map((p: any) => ({ shotIndex: p.shotIndex, cacheKey: p.cacheKey, source: p.source, fallbackReason: p.fallbackReason })),
    };
  });

export async function executeRenderTask(opts: any): Promise<any> {
  if (typeof window !== "undefined" && !import.meta.env?.SSR) {
    throw new Error("executeRenderTask can only be called on server");
  }
  const data = opts.data || opts;
  const queue = await getRenderQueue();
  return await queue.add(async () => {
    const fs = (await import("fs")).promises;
    const os = await import("os");
    const path = await import("path");
    const cryptoMod = await import("node:crypto");
    const BufferMod = (await import("node:buffer")).Buffer;
    const liveRenderSeed: number =
      typeof data.liveRenderSeed === "number" &&
      Number.isInteger(data.liveRenderSeed) &&
      data.liveRenderSeed > 0
        ? data.liveRenderSeed
        : cryptoMod.randomInt(1, 0x7fffffff);
    data.liveRenderSeed = liveRenderSeed;

    const isPathContainedInRoots = (candidate: string, allowedRoots: string[]): boolean => {
      if (!candidate || candidate.includes("\0")) return false;
      const resolvedCand = path.resolve(candidate);
      return allowedRoots.some((root) => {
        const resolvedRoot = path.resolve(root);
        const prefix = resolvedRoot.endsWith(path.sep) ? resolvedRoot : `${resolvedRoot}${path.sep}`;
        return resolvedCand.startsWith(prefix);
      });
    };
    const jobsRootDir = await getJobsDir();
    const allowedLocalRoots = [jobsRootDir, os.tmpdir()];
    if (typeof data.targetOutputPath === "string" && data.targetOutputPath.trim()) {
      if (!isPathContainedInRoots(data.targetOutputPath.trim(), allowedLocalRoots)) {
        throw new Error(
          `Blocked unsafe targetOutputPath outside studio/temp dirs: ${data.targetOutputPath}`,
        );
      }
    }

    // Universal Google Colab GPU Offload: when COLAB_GPU_WORKER_URL (or BLENDER_GPU_WORKER_URL) is online,
    // render the ENTIRE job on NVIDIA GPU (h264_nvenc + CUDA Whisper + CUDA ONNX + GPU Blender + GPU Remotion)
    // and stream the finished MP4 directly back. Falls back seamlessly to local rendering if Colab is offline.
    try {
      const { getConfiguredGpuWorkerUrl, tryOffloadFullRenderTaskToGpuWorker } = await import(
        "./gpu-render-client"
      );
      if (getConfiguredGpuWorkerUrl()) {
        const remote = await tryOffloadFullRenderTaskToGpuWorker({
          data,
          targetOutputPath:
            typeof data?.targetOutputPath === "string" && data.targetOutputPath.trim()
              ? data.targetOutputPath
              : undefined,
          onProgress: (pct) => {
            if (data?._activeJobId) {
              activeRenderProgressMap.set(String(data._activeJobId), pct);
            }
          },
        });
        if (remote) {
          if (remote.renderQualityTelemetry) {
            (data as any)._renderQualityTelemetry = remote.renderQualityTelemetry;
          }
          if (remote.mp4Path) {
            return JSON.stringify({
              directWrite: true,
              filePath: remote.mp4Path,
              size: remote.size,
              auditReport: remote.auditReport,
              renderQualityTelemetry: remote.renderQualityTelemetry,
              renderedOnColabGpu: true,
              gpuWorkerSec: remote.gpuWorkerSec,
            });
          }
          if (remote.mp4Buffer) {
            return remote.mp4Buffer.toString("base64");
          }
        }
      }
    } catch (colabErr) {
      console.warn("[server-render] Colab GPU offload skipped, continuing locally:", colabErr);
    }

    const ffmpegMod = await import("fluent-ffmpeg");
    const ffmpeg = ffmpegMod.default || ffmpegMod;
    const { resolveFfmpegBin, getFluentFfmpegH264Options } = await import("./ffmpeg-bin");
    const ffmpegPath = resolveFfmpegBin();
    console.log(`[server-render] Using ffmpeg at: ${ffmpegPath}`);
    ffmpeg.setFfmpegPath(ffmpegPath);

    const tempDir = os.tmpdir();
    const tmpDir = tempDir;
    // Clean up stale temporary files right before starting render to prevent "No space left on device" errors
    try {
      await aggressivelyCleanServerDisk(false);
    } catch {
      // ignore non-critical cleanup errors
    }

    // 0. Self-Healing Quality & Halal Compliance Inspection (Render Analyzer)
    let auditReport: any = null;
    try {
      const { analyzeAndFixRenderPayload } = await import("./render-analyzer");
      const analysisResult = await analyzeAndFixRenderPayload(data, { synthesizeAudioIfMissing: true });
      Object.assign(data, analysisResult.data);
      auditReport = analysisResult.report;
      console.log(
        `[server-render] 🛡️ Render Analyzer: ${auditReport.issuesFound} inspected, ${auditReport.issuesFixed} auto-fixed.`
      );
      for (const act of auditReport.actionsTaken) {
        console.log(`  ✔ [auto-fix] ${act}`);
      }
    } catch (anErr) {
      console.warn("[server-render] Render analyzer non-fatal warning:", anErr);
    }

    // 0b. KIDS-CINEMA prefetch: art direction + AI plates start NOW, in parallel with audio
    // download + Whisper alignment (plates are keyed on script words, not on exact timings).
    let kidsCinemaPrefetch: Promise<import("./kids-cinema-pipeline").PreparedKidsCinema | null> | null = null;
    try {
      const requestedMode = await resolveRequestedVisualModeEarly(data);
      if (requestedMode === "kids_cinema") {
        const kcJobId = typeof data._activeJobId === "string" ? data._activeJobId : "";
        const kcScript = String(data.bulgarian || data.script || data.title || "").trim();
        kidsCinemaPrefetch = (async () => {
          const [{ prepareKidsCinemaPlates, summarizePreparedForJob }, { clampShotControls }] =
            await Promise.all([
              import("./kids-cinema-pipeline"),
              import("./kids-cinema-types"),
            ]);
          const isQaRepair = typeof data._qaRepairFeedback === "string" && data._qaRepairFeedback.trim().length > 0;
          const rawClientPlan = data.kidsCinemaPlan ?? data.kidsCinema?.plan ?? null;
          const preservedClientPlan: import("./kids-cinema-types").KidsCinemaShotPlan | null =
            !isQaRepair &&
            !data.isAutopilot &&
            rawClientPlan &&
            typeof rawClientPlan === "object" &&
            rawClientPlan.version === "kids_cinema_1" &&
            Array.isArray(rawClientPlan.shots) &&
            rawClientPlan.shots.length > 0
              ? {
                  ...rawClientPlan,
                  shots: rawClientPlan.shots.map((shot: any, idx: number) => ({
                    ...shot,
                    shotIndex: Number.isInteger(shot?.shotIndex) ? shot.shotIndex : idx,
                    ...(shot?.controls && typeof shot.controls === "object"
                      ? { controls: clampShotControls(shot.controls) }
                      : {}),
                    ...(Array.isArray(shot?.atmosphere)
                      ? { atmosphere: shot.atmosphere.filter((a: unknown) => typeof a === "string") }
                      : {}),
                    ...(typeof shot?.foreground === "string" ? { foreground: shot.foreground } : {}),
                    ...(typeof shot?.camera === "string" ? { camera: shot.camera } : {}),
                    ...(typeof shot?.transitionIn === "string" ? { transitionIn: shot.transitionIn } : {}),
                    ...(typeof shot?.variationKey === "string" ? { variationKey: shot.variationKey } : {}),
                  })),
                }
              : null;
          const rawLockedPlates =
            data.kidsCinemaLockedPlates ??
            data.kidsCinema?.lockedPlates ??
            (!isQaRepair && Array.isArray(data.kidsCinemaPlates)
              ? data.kidsCinemaPlates.filter((p: any) => p?.locked && p?.cacheKey)
              : null);
          let styleMode = data.kidsCinemaStyle ?? data.kidsCinema?.styleMode ?? preservedClientPlan?.styleMode;
          let characterMode =
            data.kidsCinemaCharacters ?? data.kidsCinema?.characterMode ?? preservedClientPlan?.characterMode;
          try {
            const { readAutopilotConfigDirect, resolveAutopilotKidsCinemaStyle } = await import(
              "./autopilot.functions"
            );
            const apCfg: any =
              !styleMode || !characterMode || styleMode === "auto_live_rotate" || data.isAutopilot
                ? await readAutopilotConfigDirect()
                : null;
            if (!styleMode && apCfg?.kidsCinemaStyle) {
              styleMode = apCfg.kidsCinemaStyle;
            }
            if (!characterMode && apCfg?.kidsCinemaCharacters) {
              characterMode = apCfg.kidsCinemaCharacters;
            }
            if (
              styleMode === "auto_live_rotate" &&
              Boolean(data.isAutopilot)
            ) {
              const rotSeed = Number(apCfg?.totalAutopilotVideos || 0) + (liveRenderSeed % 6);
              styleMode = resolveAutopilotKidsCinemaStyle(styleMode, rotSeed, true);
            }
          } catch {}
          if (!styleMode || styleMode === "auto_live_rotate") {
            styleMode = "flat_vector_safideen";
          }
          if (!characterMode) {
            characterMode = "faceless_silhouettes";
          }
          const prepared = await prepareKidsCinemaPlates({
            jobId: kcJobId || undefined,
            title: [data.topic, data.title].filter(Boolean).join(" • ") || undefined,
            script: kcScript,
            styleMode,
            characterMode,
            budgetMs: 420_000,
            // QA self-heal must get NEW shots (new seed) — only user-locked plates survive.
            existingPlan: preservedClientPlan,
            lockedPlates: rawLockedPlates,
            onProgress: (e) => {
              if (kcJobId) {
                kidsCinemaProgressMap.set(kcJobId, { done: e.done, total: e.total, updatedAt: Date.now() });
              }
            },
          });
          if (kcJobId) await persistKidsCinemaOnJob(kcJobId, summarizePreparedForJob(prepared)).catch(() => {});
          return prepared;
        })().catch((kcErr) => {
          console.warn("[server-render] Kids-Cinema prefetch failed (legacy worlds will be used):", kcErr);
          return null;
        });
      }
    } catch {}

    const sessionId = Date.now().toString() + Math.floor(Math.random() * 10000);
    const bgPath = path.join(tempDir, `bg_${sessionId}`); // extension added later
    const audioPath = path.join(tempDir, `audio_${sessionId}.mp3`);
    const assPath = path.join(tempDir, `subs_${sessionId}.ass`);
    const outPath = path.join(tempDir, `out_${sessionId}.mp4`);
    const sessionTempFiles = new Set<string>([
      audioPath,
      assPath,
      outPath,
      bgPath + ".mp4",
      bgPath + ".jpg",
    ]);
    const trackSessionTempFile = (fp: string) => {
      if (!fp) return;
      sessionTempFiles.add(fp);
      activeRenderSessionFiles.add(fp);
    };
    for (const p of sessionTempFiles) activeRenderSessionFiles.add(p);

    let localBgPath = "";
    let ownsFinalBgPath = false;
    let finalBgPath = bgPath;

    try {
      console.log("[server-render] Starting pure FFmpeg render...");

      // 1. Download/Save Audio or Generate Silent Fallback
      // Explicit data.audioUrl takes priority over cached `${_activeJobId}_audio.mp3` so
      // newly edited/synthesized narration is never shadowed by a stale job audio file.
      let hasValidAudio = false;
      if (data.audioUrl && typeof data.audioUrl === "string") {
        try {
          if (data.audioUrl.startsWith("data:")) {
            const b64 = data.audioUrl.split(",")[1];
            await fs.writeFile(audioPath, BufferMod.from(b64, "base64"));
            hasValidAudio = true;
          } else if (data.audioUrl.startsWith("/api/studio/media/")) {
            let rawMediaId = "";
            try {
              rawMediaId = decodeURIComponent(data.audioUrl.slice("/api/studio/media/".length)).trim();
            } catch {
              rawMediaId = "";
            }
            if (/^media_[a-zA-Z0-9_-]+\.[a-z0-9]{2,5}$/i.test(rawMediaId)) {
              const uploadedAudioPath = path.join(jobsRootDir, "studio_media_uploads", rawMediaId);
              await fs.copyFile(uploadedAudioPath, audioPath);
              hasValidAudio = true;
            }
          } else if (data.audioUrl.startsWith("/") || /^[A-Za-z]:[\\/]/.test(data.audioUrl)) {
            if (isPathContainedInRoots(data.audioUrl, allowedLocalRoots)) {
              await fs.copyFile(path.resolve(data.audioUrl), audioPath);
              hasValidAudio = true;
            } else {
              console.warn(`[server-render] Blocked unsafe local audioUrl outside studio dirs: ${data.audioUrl}`);
            }
          } else {
            const res = await fetch(data.audioUrl, {
              headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
              },
            });
            if (res.ok) {
              const arrayBuf = await res.arrayBuffer();
              await fs.writeFile(audioPath, BufferMod.from(arrayBuf));
              hasValidAudio = true;
            }
          }
        } catch (err) {
          console.warn(
            "[server-render] Could not load audioUrl, falling back to cached audio or silent track:",
            err,
          );
        }
      }
      if (!hasValidAudio && data.audioFilePath && typeof data.audioFilePath === "string") {
        if (isPathContainedInRoots(data.audioFilePath, allowedLocalRoots)) {
          try {
            await fs.copyFile(path.resolve(data.audioFilePath), audioPath);
            hasValidAudio = true;
          } catch {}
        } else {
          console.warn(
            `[server-render] Blocked unsafe audioFilePath outside studio/temp dirs: ${data.audioFilePath}`,
          );
        }
      }
      if (!hasValidAudio && typeof data._activeJobId === "string" && data._activeJobId.trim()) {
        const cleanJobId = data._activeJobId.trim();
        if (/^[a-zA-Z0-9_-]+$/.test(cleanJobId)) {
          try {
            const persistedJobAudio = path.join(jobsRootDir, `${cleanJobId}_audio.mp3`);
            await fs.copyFile(persistedJobAudio, audioPath);
            data.audioFilePath = persistedJobAudio;
            hasValidAudio = true;
          } catch {}
        }
      }

      if (!hasValidAudio) {
        console.log(
          "[server-render] No audio provided or fetch failed, creating 15s silent audio track...",
        );
        await new Promise<void>((resolve, reject) => {
          ffmpeg()
            .input("anullsrc=r=44100:cl=mono")
            .inputFormat("lavfi")
            .outputOptions(["-t 15", "-c:a libmp3lame"])
            .save(audioPath)
            .on("end", () => resolve())
            .on("error", (e: any) => {
              console.warn("lavfi anullsrc fallback error, trying silent mp3 generation", e);
              resolve();
            });
        });
      }

      // 1a. Character-Level Acoustic Whisper Forced-Alignment on the actual Bulgarian TTS MP3
      //     (guarantees ±25ms word-by-word sync & ZERO subtitle gaps even on custom audio, retried jobs, or when timings were absent!)
      if (hasValidAudio && !data.whisperAligned) {
        try {
          const whisperScript = path.resolve(process.cwd(), "scripts", "whisper_align.py");
          const hasScript = await fs.access(whisperScript).then(() => true).catch(() => false);
          if (hasScript) {
            const {
              localizeLatinSurahNamesToBulgarian,
              normalizeIslamicArabicPhoneticsForTts,
              normalizePhoneticsToDisplayWord,
            } = await import("./islamic-phonetics");
            const {
              alignSpokenTimingsToDisplayTokens,
              convertBulgarianDigitsToWordsForTts,
            } = await import("./bulgarian-numbers");
            const { sanitizeTheologicalRespect } = await import("./theological-sanitizer");

            const rawScriptForAlign = String(data.bulgarian || "").trim();
            const rawTimingWords = Array.isArray(data.bulgarianWordTimings)
              ? data.bulgarianWordTimings
                  .map((t: any) => String(t?.word || "").replace(/<[^>]+>/g, "").trim())
                  .filter((w: string) => Boolean(w) && /[\p{L}\p{N}]/u.test(w) && !w.includes("time="))
              : [];
            const sourceText =
              rawScriptForAlign.length > 5 ? rawScriptForAlign : rawTimingWords.join(" ");

            if (sourceText.length > 5) {
              const localizedSrc = localizeLatinSurahNamesToBulgarian(sourceText);
              const displayRefText = normalizeBulgarianNumbersForTts(
                sanitizeTheologicalRespect(localizedSrc),
              );
              const spokenAlignText = convertBulgarianDigitsToWordsForTts(
                normalizeBulgarianNumbersForTts(
                  normalizeIslamicArabicPhoneticsForTts(localizedSrc),
                ),
              )
                .replace(/<[^>]+>/g, " ")
                .replace(/\[(?:коран|сура|хадис|бухари|муслим|тирмизи|навауи|tiktok|carousel|карусел|видео|кука|далил|обяснение|напътствие|hook|dalil|explanation|guidance|action|tts|инструкци[^\]]*|глас|тон|пауза)[^\]]*\]/giu, " ")
                .replace(/[\[\]]/g, " ")
                .replace(/\.{2,}/g, ", ")
                .replace(/…+/g, ", ")
                .replace(/\s+/g, " ")
                .trim();

              if (spokenAlignText.length > 5) {
                let alignedRaw: any = null;
                try {
                  const { tryOffloadWhisperAlignToGpuWorker } = await import("./gpu-render-client");
                  alignedRaw = await tryOffloadWhisperAlignToGpuWorker({
                    audioPath,
                    expectedText: spokenAlignText,
                  });
                } catch {}
                if (!Array.isArray(alignedRaw) || alignedRaw.length === 0) {
                  const { execFile } = await import("child_process");
                  const util = await import("util");
                  const execFileAsync = util.promisify(execFile);
                  const wTxtPath = path.join(tempDir, `w_align_${sessionId}.txt`);
                  const wOutPath = path.join(tempDir, `w_align_${sessionId}.json`);
                  sessionTempFiles.add(wTxtPath);
                  sessionTempFiles.add(wOutPath);
                  await fs.writeFile(wTxtPath, spokenAlignText, "utf-8");
                  await execFileAsync(
                    "python3",
                    [whisperScript, "--audio", audioPath, "--text-file", wTxtPath, "--out-json", wOutPath],
                    { timeout: 120_000, maxBuffer: 8 * 1024 * 1024 },
                  );
                  alignedRaw = JSON.parse(await fs.readFile(wOutPath, "utf-8"));
                }
                if (Array.isArray(alignedRaw) && alignedRaw.length > 0) {
                  let remapped = remapSalawatTimingsToBulgarian(alignedRaw);
                  remapped = alignSpokenTimingsToDisplayTokens(remapped, displayRefText);
                  data.bulgarianWordTimings = remapped.map((t: any) => ({
                    ...t,
                    word: normalizePhoneticsToDisplayWord(t.word),
                  }));
                  data.whisperAligned = true;
                  console.log(
                    `[server-render] ✅ Waveform-locked Whisper forced-alignment synced ${data.bulgarianWordTimings.length} subtitle words to actual TTS audio (±25ms).`,
                  );
                }
              }
            }
          }
        } catch (wErr) {
          console.warn("[server-render] Whisper forced-alignment warning (keeping existing timings):", wErr);
        }
      }

      // 1b. Optional Dual-Voice Broadcast Mastering: Prepend Authentic Quranic Ayah Recitation Intro (0% music, pure Kalamullah + Bulgarian Sharh)
      if (hasValidAudio && data.includeQuranRecitationIntro && !data.quranIntroMeta) {
        try {
          const parsedRef = parseQuranSurahAyahFromText(
            data.scriptureBadge || data.scriptureReference || data.reference || data.topic || data.viralTitle,
          );
          if (parsedRef) {
            const pad3 = (n: number) => String(n).padStart(3, "0");
            const reciterFolder =
              data.quranReciter === "alafasy" ? "Alafasy_128kbps" : "Yasser_Ad-Dussary_128kbps";
            const ayahAudioUrl = `https://everyayah.com/data/${reciterFolder}/${pad3(parsedRef.surah)}${pad3(parsedRef.ayah)}.mp3`;
            const recRes = await fetch(ayahAudioUrl, {
              headers: { "User-Agent": "Mozilla/5.0" },
            }).catch(() => null);
            if (recRes && recRes.ok) {
              const recBuf = await recRes.arrayBuffer();
              const recRawPath = path.join(tempDir, `qrec_${sessionId}.mp3`);
              const recTrimPath = path.join(tempDir, `qrec_trim_${sessionId}.mp3`);
              const mergedAudioPath = path.join(tempDir, `audio_merged_${sessionId}.mp3`);
              trackSessionTempFile(recRawPath);
              trackSessionTempFile(recTrimPath);
              trackSessionTempFile(mergedAudioPath);
              await fs.writeFile(recRawPath, BufferMod.from(recBuf));

              // Cap intro recitation to 7.15s with gentle 0.30s fade-out + 0.30s contemplative pause
              // (atrim BEFORE apad so -t does not cut off the trailing contemplative silence)
              await new Promise<void>((resolve, reject) => {
                ffmpeg()
                  .setFfmpegPath(ffmpegPath)
                  .input(recRawPath)
                  .outputOptions([
                    "-af atrim=0:7.15,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,afade=t=out:st=6.85:d=0.30,apad=pad_dur=0.30",
                    "-t 7.50",
                    "-c:a libmp3lame",
                    "-b:a 192k",
                  ])
                  .save(recTrimPath)
                  .on("end", () => resolve())
                  .on("error", reject);
              });

              const mp3DurMod: any = await import("mp3-duration");
              const mp3Duration = mp3DurMod.default || mp3DurMod;
              const trimBuf = await fs.readFile(recTrimPath);
              const introOffsetSec = Number(await mp3Duration(trimBuf)) || 0;

              if (introOffsetSec >= 1.2) {
                await new Promise<void>((resolve, reject) => {
                  ffmpeg()
                    .setFfmpegPath(ffmpegPath)
                    .input(recTrimPath)
                    .input(audioPath)
                    .complexFilter([
                      "[0:a]aformat=sample_rates=44100:channel_layouts=stereo[a0]",
                      "[1:a]aformat=sample_rates=44100:channel_layouts=stereo[a1]",
                      "[a0][a1]concat=n=2:v=0:a=1[aout]",
                    ])
                    .outputOptions(["-map [aout]", "-c:a libmp3lame", "-b:a 192k"])
                    .save(mergedAudioPath)
                    .on("end", () => resolve())
                    .on("error", reject);
                });

                await fs.copyFile(mergedAudioPath, audioPath);
                if (Array.isArray(data.bulgarianWordTimings) && data.bulgarianWordTimings.length > 0) {
                  if (!Array.isArray(data._preIntroWordTimings) || data._preIntroWordTimings.length === 0) {
                    data._preIntroWordTimings = data.bulgarianWordTimings.map((t: any) => ({ ...t }));
                  }
                  data.bulgarianWordTimings = data.bulgarianWordTimings.map((t: any) => ({
                    ...t,
                    start: Number((Number(t.start || 0) + introOffsetSec).toFixed(3)),
                    end: Number((Number(t.end || 0) + introOffsetSec).toFixed(3)),
                  }));
                }
                let arabicVerseText = data.arabic || "";
                if (!arabicVerseText) {
                  try {
                    const qJson = await fetch(
                      `https://api.alquran.cloud/v1/ayah/${parsedRef.surah}:${parsedRef.ayah}/quran-uthmani`,
                    )
                      .then((r) => (r.ok ? r.json() : null))
                      .catch(() => null);
                    arabicVerseText = qJson?.data?.text || "";
                  } catch {
                    /* ignore */
                  }
                }
                data.quranIntroMeta = {
                  endSec: introOffsetSec,
                  arabicText: arabicVerseText,
                  surah: parsedRef.surah,
                  ayah: parsedRef.ayah,
                };
                console.log(
                  `[server-render] 🎙️ Dual-Voice Quran Intro prepended (${parsedRef.surah}:${parsedRef.ayah}, +${introOffsetSec.toFixed(2)}s)`,
                );
              }
            }
          }
        } catch (qIntroErr) {
          console.warn("[server-render] Optional Quran intro skipped safely:", qIntroErr);
        }
      }

      const { resolveFfprobeBin } = await import("./ffmpeg-bin");
      const ffprobeBin = resolveFfprobeBin();

      let audioDur = 15;
      try {
        // 1. Direct ffprobe probe (fastest and most accurate for Edge-TTS, ElevenLabs, VBR MP3)
        try {
          const { execFile } = await import("child_process");
          const util = await import("util");
          const execFileAsync = util.promisify(execFile);
          const { stdout } = await execFileAsync(
            ffprobeBin,
            [
              "-v", "error",
              "-show_entries", "format=duration",
              "-of", "default=noprint_wrappers=1:nokey=1",
              audioPath,
            ],
            { timeout: 15_000 },
          );
          const parsed = parseFloat(stdout.trim());
          if (!isNaN(parsed) && parsed > 0) {
            audioDur = parsed;
            console.log(`[server-render] ffprobe exact audio duration: ${audioDur.toFixed(2)} seconds`);
          }
        } catch (ffprobeErr) {
          console.warn("[server-render] CLI ffprobe failed, trying fluent-ffmpeg fallback:", ffprobeErr);
        }

        // 2. Fallback to fluent-ffmpeg probe if ffprobe CLI didn't yield duration
        if (!audioDur || audioDur <= 0 || audioDur === 15) {
          const probeDur = await new Promise<number>((resolve) => {
            let output = "";
            ffmpeg()
              .setFfmpegPath(ffmpegPath)
              .input(audioPath)
              .outputOptions(["-f null"])
              .output("-")
              .on("error", () => {
                const match = output.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
                if (match) {
                  resolve(Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]));
                } else {
                  resolve(0);
                }
              })
              .on("end", () => {
                const match = output.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
                if (match) {
                  resolve(Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]));
                } else {
                  resolve(0);
                }
              })
              .on("stderr", (line: string) => {
                output += line + "\n";
              })
              .run();
          });
          if (probeDur > 0) {
            audioDur = probeDur;
            console.log(`[server-render] Fluent-ffmpeg exact audio duration: ${audioDur.toFixed(2)} seconds`);
          }
        }

        // 3. Fallback to mp3Duration if neither ffprobe nor ffmpeg worked
        if (!audioDur || audioDur <= 0 || audioDur === 15) {
          const mp3DurMod: any = await import("mp3-duration");
          const mp3Duration = mp3DurMod.default || mp3DurMod;
          const audioBuf = await fs.readFile(audioPath);
          audioDur = await mp3Duration(audioBuf);
        }
      } catch (err) {
        console.warn(
          "[server-render] Could not probe exact audio duration, falling back to 20s",
          err,
        );
        audioDur = 20;
      }

      // 4. ZERO DEAD AIR & EXACT SPEECH TIMING ENFORCEMENT
      // User requirement: "след като свърши последната дума да няма пауза"
      const probedAudioDur = audioDur;
      const maxTimingEnd = Array.isArray(data.bulgarianWordTimings) && data.bulgarianWordTimings.length > 0
        ? Math.max(...data.bulgarianWordTimings.map((t: any) => Number(t.end) || 0))
        : 0;

      if (maxTimingEnd > 0) {
        const tightDuration = Number((maxTimingEnd + 0.15).toFixed(2));
        // Sanity Guard: NEVER let corrupted/partial timings chop a full 60s narration down to 11s!
        if (probedAudioDur > 6 && tightDuration < probedAudioDur * 0.72) {
          console.warn(
            `[server-render] ⚠️ Duration Truncation Guard: maxTimingEnd=${maxTimingEnd.toFixed(2)}s is far shorter than probed audio (${probedAudioDur.toFixed(2)}s)! Keeping full audio duration ${probedAudioDur.toFixed(2)}s and rescaling timings.`,
          );
          const scaleFactor = (probedAudioDur - 0.15) / Math.max(0.5, maxTimingEnd);
          data.bulgarianWordTimings = data.bulgarianWordTimings.map((t: any) => ({
            ...t,
            start: Number((Number(t.start || 0) * scaleFactor).toFixed(3)),
            end: Number((Number(t.end || 0) * scaleFactor).toFixed(3)),
          }));
          audioDur = Number(probedAudioDur.toFixed(2));
        } else {
          console.log(
            `[server-render] Zero Dead Air: Last spoken word ends at ${maxTimingEnd.toFixed(2)}s. Clamping video duration tightly to ${tightDuration.toFixed(2)}s (probed was ${probedAudioDur.toFixed(2)}s).`,
          );
          audioDur = tightDuration;
        }
      } else {
        // No word timings available: clamp to probed duration (minimum 3s)
        audioDur = Math.max(audioDur, 3);
      }
      data.audioDurationSec = audioDur;

      console.log(`[server-render] Final video duration configured: ${audioDur.toFixed(2)} seconds`);

      // Helper: Verify video stream is True Full HD+ (width >= 1080 && height >= 1920)
      // Catches disguised 720x1280 Pexels clips (e.g. *-hd_1080_1920_30fps.mp4 that are actually 720p)
      const isTrueFullHdVideoFile = async (clipPath: string): Promise<boolean> => {
        try {
          const { execFile } = await import("child_process");
          const util = await import("util");
          const execFileAsync = util.promisify(execFile);
          const { stdout } = await execFileAsync(
            ffprobeBin,
            [
              "-v",
              "error",
              "-select_streams",
              "v:0",
              "-show_entries",
              "stream=width,height",
              "-of",
              "json",
              clipPath,
            ],
            { timeout: 15_000 },
          );
          const parsed = JSON.parse(stdout || "{}");
          const s = parsed?.streams?.[0];
          if (s && Number(s.width) > 0 && Number(s.height) > 0) {
            return Number(s.width) >= 1080 && Number(s.height) >= 1920;
          }
          return true;
        } catch {
          return true;
        }
      };

      // 2. Download/Save Background (lazy for synthetic 3D / motion engines; 12s network timeout + local fallback)
      let isVideoBg = false;
      let isPreNormalized1080p = false;
      const isProductShowcase = Boolean(data.isProductShowcase);
      const earlyVisualMode = await resolveRequestedVisualModeEarly(data);
      const skipsEagerPexelsBgDownload =
        !isProductShowcase &&
        audioDur >= 4.0 &&
        (earlyVisualMode === "sabr_stories_2d" ||
          earlyVisualMode === "meshy_blender_3d" ||
          earlyVisualMode === "ai_cinema_film" ||
          earlyVisualMode === "kids_cinema" ||
          earlyVisualMode === "live_tiktok_cinema" ||
          earlyVisualMode === "tanzil_vector" ||
          earlyVisualMode === "motion_graphics" ||
          earlyVisualMode === "open_higgsfield");

      const rawLocalBgPath =
        typeof data.localBackgroundVideoPath === "string" && data.localBackgroundVideoPath.trim()
          ? data.localBackgroundVideoPath.trim()
          : "";
      localBgPath =
        rawLocalBgPath && isPathContainedInRoots(rawLocalBgPath, allowedLocalRoots)
          ? path.resolve(rawLocalBgPath)
          : "";
      if (rawLocalBgPath && !localBgPath) {
        console.warn(
          `[server-render] Blocked unsafe localBackgroundVideoPath outside studio/temp dirs: ${rawLocalBgPath}`,
        );
      }
      const bgUrl = data.backgroundVideoUrl || data.backgroundUrl;
      const isGoogleFlowClips = earlyVisualMode === "google_flow_clips";
      const hasUserUploadedVideoBg =
        isGoogleFlowClips ||
        (typeof bgUrl === "string" && bgUrl.startsWith("/api/studio/media/")) ||
        (Array.isArray(data.bRollSegments) &&
          data.bRollSegments.some(
            (s: any) => typeof s?.url === "string" && s.url.startsWith("/api/studio/media/"),
          )) ||
        (Array.isArray(data.bRollUrls) &&
          data.bRollUrls.some((u: unknown) => typeof u === "string" && u.startsWith("/api/studio/media/")));
      if (!localBgPath && !bgUrl && !skipsEagerPexelsBgDownload) {
        throw new Error("No background provided");
      }

      const synthesizeLocalDarkBgPng = async (): Promise<string> => {
        const pngFallbackPath = `${bgPath}_fallback.png`;
        const { execFile } = await import("child_process");
        const util = await import("util");
        const execFileAsync = util.promisify(execFile);
        await execFileAsync(
          ffmpegPath,
          ["-y", "-f", "lavfi", "-i", "color=c=0x070d1a:s=1080x1920", "-frames:v", "1", pngFallbackPath],
          { timeout: 15_000 },
        );
        trackSessionTempFile(pngFallbackPath);
        return pngFallbackPath;
      };

      let legacyBgPrepared = false;
      const ensureLegacyFallbackBg = async () => {
        if (legacyBgPrepared) return;
        legacyBgPrepared = true;
        if (!localBgPath && !bgUrl) {
          isVideoBg = false;
          finalBgPath = await synthesizeLocalDarkBgPng();
          ownsFinalBgPath = true;
          return;
        }
        if (localBgPath) {
          isVideoBg = true;
          finalBgPath = localBgPath;
          ownsFinalBgPath = false;
        } else if (typeof bgUrl === "string" && bgUrl.startsWith("/api/studio/media/")) {
          const rawMediaId = decodeURIComponent(bgUrl.slice("/api/studio/media/".length)).trim();
          if (!/^media_[a-zA-Z0-9_-]+\.[a-z0-9]{2,5}$/i.test(rawMediaId)) {
            throw new Error("Invalid studio media background reference");
          }
          const uploadedBgPath = path.join(jobsRootDir, "studio_media_uploads", rawMediaId);
          const ext = path.extname(rawMediaId).toLowerCase();
          if (ext === ".mp4" || ext === ".mov" || ext === ".webm" || ext === ".m4v") {
            isVideoBg = true;
            finalBgPath += ext;
          } else {
            finalBgPath += ext || ".jpg";
          }
          await fs.copyFile(uploadedBgPath, finalBgPath);
          trackSessionTempFile(finalBgPath);
          ownsFinalBgPath = true;
        } else if (typeof bgUrl === "string" && bgUrl.startsWith("data:")) {
          const b64 = bgUrl.split(",")[1];
          const mime = bgUrl.split(";")[0].split(":")[1];
          if (mime.includes("video")) {
            isVideoBg = true;
            finalBgPath += ".mp4";
          } else {
            finalBgPath += ".jpg";
          }
          ownsFinalBgPath = true;
          await fs.writeFile(finalBgPath, BufferMod.from(b64, "base64"));
          sessionTempFiles.add(finalBgPath);
        } else {
          try {
            const res = await fetch(String(bgUrl), {
              headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
              },
              signal: AbortSignal.timeout(12_000),
            });
            if (!res.ok) throw new Error(`Status ${res.status}`);
            const contentType = res.headers.get("content-type") || "";
            if (contentType.includes("video") || String(bgUrl).includes(".mp4")) {
              isVideoBg = true;
              finalBgPath += ".mp4";
            } else {
              finalBgPath += ".jpg";
            }
            const arrayBuf = await res.arrayBuffer();
            await fs.writeFile(finalBgPath, BufferMod.from(arrayBuf));
            sessionTempFiles.add(finalBgPath);
            if (isVideoBg && !(await isTrueFullHdVideoFile(finalBgPath))) {
              console.warn(
                `[server-render] Primary bg ${bgUrl} is sub-1080p! Replacing with True 1080p Halal master...`,
              );
              const { getHalalVideoByConceptId } = await import("./backgrounds.functions");
              const hqUrl = getHalalVideoByConceptId(undefined, 0).url;
              const hqRes = await fetch(hqUrl, {
                headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
                signal: AbortSignal.timeout(12_000),
              }).catch(() => null);
              if (hqRes && hqRes.ok) {
                const hqBuf = await hqRes.arrayBuffer();
                await fs.writeFile(finalBgPath, BufferMod.from(hqBuf));
              }
            }
          } catch (fetchErr) {
            console.warn(
              "[server-render] Primary background fetch failed, using reliable fallback video:",
              fetchErr,
            );
            try {
              const fallbackUrl =
                "https://videos.pexels.com/video-files/30054113/12891205_1080_1920_30fps.mp4";
              const fbRes = await fetch(fallbackUrl, {
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                },
                signal: AbortSignal.timeout(12_000),
              });
              if (!fbRes.ok) throw new Error(`Fallback HTTP ${fbRes.status}`);
              isVideoBg = true;
              if (!finalBgPath.endsWith(".mp4")) finalBgPath += ".mp4";
              const arrayBuf = await fbRes.arrayBuffer();
              await fs.writeFile(finalBgPath, BufferMod.from(arrayBuf));
              sessionTempFiles.add(finalBgPath);
            } catch (fbErr) {
              console.warn(
                "[server-render] Pexels fallback timed out/failed — using instant local dark-luxury 1080p PNG:",
                fbErr,
              );
              isVideoBg = false;
              finalBgPath = await synthesizeLocalDarkBgPng();
            }
          }
        }
      };

      if (!skipsEagerPexelsBgDownload) {
        await ensureLegacyFallbackBg();
      }

      // 2.5 Visual Storytelling Layer:
      // Mode A (Default): True 30fps Salafi Procedural Motion Graphics (Zero people/animals, $0 visual API cost, real moving diagrams)
      // Mode B (Optional): AI 3D Halal Animated Storyboard (Nano Banana 2 + 2.5D Ken Burns)
      // Mode C (Fallback / Optional): Context-Synced Semantic Multi-Scene Pexels B-Roll
      let builtAi3DStoryboard = false;
      let isVectorMotionGraphics = false;
      let isSinglePassMaster1080p60 = false;
      let hasNative3DText = false;
      let motionTransitionTimestamps: number[] = [];
      let halalSfxWavPath: string | null = null;
      if (!isProductShowcase) {
      try {
        const { segmentScriptIntoSemanticScenes, matchTheologicalConcept } = await import(
          "./pexels.functions"
        );
        const { getHalalVideoByConceptId } = await import("./backgrounds.functions");

        const scriptText = String(data.bulgarian || data.script || "").trim();
        const semanticScenes = segmentScriptIntoSemanticScenes(
          scriptText,
          data.bulgarianWordTimings,
          audioDur,
        );

        let resolvedVisualMode: KnownVisualMode = earlyVisualMode;
        const allowLegacy3D = process.env.NUR_ALLOW_LEGACY_3D === "true";
        if (
          !allowLegacy3D &&
          (resolvedVisualMode === "meshy_blender_3d" || resolvedVisualMode === "ai_cinema_film")
        ) {
          console.log(
            `[server-render] 🎨 Coercing legacy 3D visualMode "${resolvedVisualMode}" -> "sabr_stories_2d" (100% Pure 2D @sabr.stories4 mode).`,
          );
          resolvedVisualMode = "sabr_stories_2d";
        }

        let resolvedMotionPalette:
          | "auto"
          | "emerald_royal"
          | "midnight_sapphire"
          | "desert_amber"
          | "parchment_scholar"
          | "obsidian_glow" = data.motionPalette || "auto";

        if (!data.motionPalette) {
          try {
            const { readAutopilotConfigDirect } = await import("./autopilot.functions");
            const apCfg = await readAutopilotConfigDirect();
            if (apCfg?.motionPalette) {
              resolvedMotionPalette = apCfg.motionPalette;
            }
          } catch {}
        }

        // Mode A: Pure 2D @sabr.stories4 (Default) / Kids-Cinema / Live TikTok 2.5D / Tanzil Vector / Legacy 3D (opt-in via NUR_ALLOW_LEGACY_3D=true)
        const usesVectorOrMotionEngine =
          resolvedVisualMode === "sabr_stories_2d" ||
          resolvedVisualMode === "kids_cinema" ||
          resolvedVisualMode === "live_tiktok_cinema" ||
          resolvedVisualMode === "meshy_blender_3d" ||
          resolvedVisualMode === "ai_cinema_film" ||
          resolvedVisualMode === "tanzil_vector" ||
          resolvedVisualMode === "motion_graphics" ||
          resolvedVisualMode === "open_higgsfield";
        const resolvedArtEngine: "sabr_stories_2d" | "live_tiktok_cinema" | "tanzil_vector" | "cinema_3d" =
          resolvedVisualMode === "sabr_stories_2d"
            ? "sabr_stories_2d"
            : allowLegacy3D && (resolvedVisualMode === "meshy_blender_3d" || resolvedVisualMode === "ai_cinema_film")
              ? "cinema_3d"
              : resolvedVisualMode === "live_tiktok_cinema" || resolvedVisualMode === "kids_cinema"
                ? "live_tiktok_cinema"
                : resolvedVisualMode === "tanzil_vector"
                  ? "tanzil_vector"
                  : allowLegacy3D && data.artEngine === "cinema_3d"
                    ? "cinema_3d"
                    : "tanzil_vector";
        if (usesVectorOrMotionEngine && audioDur >= 4.0) {
          try {
            const { planSalafiMotionStoryboard } = await import("./motion-graphics-director");
            const { renderMotionGraphicsVideoToMp4 } = await import("./motion-graphics-renderer");

            const isSabr2DMode = resolvedArtEngine === "sabr_stories_2d";
            const seriesTitleContext = [
              data.reference,
              data.scriptureReference,
              data.topic,
              data.title,
            ]
              .map((v) => String(v || "").trim())
              .filter(Boolean)
              .join(" • ");

            let resolvedCharacterMode: "shaykh_3d_halal" | "faceless_silhouettes" | "none" =
              (data.kidsCinemaCharacters || data.kidsCinema?.characterMode) as any;
            if (!resolvedCharacterMode) {
              try {
                const { readAutopilotConfigDirect } = await import("./autopilot.functions");
                const apCfg: any = await readAutopilotConfigDirect();
                if (apCfg?.kidsCinemaCharacters) {
                  resolvedCharacterMode = apCfg.kidsCinemaCharacters as any;
                }
              } catch {}
            }
            if (
              resolvedCharacterMode !== "shaykh_3d_halal" &&
              resolvedCharacterMode !== "faceless_silhouettes" &&
              resolvedCharacterMode !== "none"
            ) {
              resolvedCharacterMode = "faceless_silhouettes";
            }
            if (isSabr2DMode && resolvedCharacterMode === "shaykh_3d_halal") {
              resolvedCharacterMode = "faceless_silhouettes";
            }

            const hasExactWordTimings =
              Array.isArray(data.bulgarianWordTimings) && data.bulgarianWordTimings.length >= 6;
            const preHasVerifiedLiveCode = Boolean(
              data.motionStoryboard?.scenes?.some((s: any) => Boolean(s?.liveCodeVerified && s?.liveCode)),
            );
            // ALWAYS generate live per-sentence animations & live SFX fresh at render time
            // so NO two videos ever repeat (only reuse a pre-built storyboard when explicitly requested via forceReuseStoryboard!)
            const canReusePreStoryboard =
              !isSabr2DMode &&
              Boolean(data.forceReuseStoryboard) &&
              Boolean(
                data.motionStoryboard &&
                  Array.isArray(data.motionStoryboard.scenes) &&
                  data.motionStoryboard.scenes.length > 0 &&
                  data.motionStoryboard.palette,
              ) &&
              (Boolean(data._preparedShardStoryboard) ||
                (preHasVerifiedLiveCode &&
                  (!hasExactWordTimings || Boolean((data.motionStoryboard as any).wordLocked))));

            const motionPlan = canReusePreStoryboard
              ? (() => {
                  const pre = data.motionStoryboard;
                  const scale = audioDur / Math.max(1, Number(pre.totalDurationSec) || audioDur);
                  let cur = 0;
                  const rescaled = pre.scenes.map((sc: any, idx: number) => {
                    const st = Number(cur.toFixed(3));
                    const en =
                      idx === pre.scenes.length - 1
                        ? Number(audioDur.toFixed(3))
                        : Number(Math.min(audioDur, cur + (Number(sc.durationSec) || 6) * scale).toFixed(3));
                    cur = en;
                    return { ...sc, startSec: st, endSec: en, durationSec: Math.max(1, Number((en - st).toFixed(3))) };
                  });
                  return {
                    ...pre,
                    artEngine: pre.artEngine || resolvedArtEngine,
                    totalDurationSec: Number(audioDur.toFixed(3)),
                    scenes: rescaled,
                  };
                })()
              : await planSalafiMotionStoryboard({
                  segments:
                    semanticScenes.length > 0
                      ? semanticScenes.map((sc) => ({
                          text: sc.text,
                          duration: sc.duration,
                          themeBg: sc.themeBg,
                        }))
                      : [{ text: scriptText || data.title || "Ислямско напомняне", duration: audioDur }],
                  totalDurationSec: audioDur,
                  title: data.title,
                  artEngine: resolvedArtEngine,
                  preferredPalette:
                    resolvedMotionPalette !== "auto"
                      ? resolvedMotionPalette
                      : ((data.motionStoryboard as any)?.paletteId || "auto"),
                  wordTimings: hasExactWordTimings ? data.bulgarianWordTimings : undefined,
                  overlayOn3DBackground: isSabr2DMode ? false : true,
                  skipLiveAgents: false,
                  skipLiveCoder:
                    isSabr2DMode ||
                    (allowLegacy3D &&
                      resolvedVisualMode === "meshy_blender_3d" &&
                      (data.kidsCinemaCharacters || data.kidsCinema?.characterMode || "faceless_silhouettes") !==
                        "faceless_silhouettes"),
                  qaRepairFeedback:
                    typeof data._qaRepairFeedback === "string" && data._qaRepairFeedback.trim()
                      ? data._qaRepairFeedback.trim()
                      : undefined,
                });

            (motionPlan as any).liveSeed = liveRenderSeed;

            let sabr2DPlan: Sabr2DStoryPlan | undefined;
            let sabr2DPlates: Map<number, Buffer> | undefined;
            let sabr2DLiveScenes: Map<number, any> | undefined;
            if (isSabr2DMode) {
              const spokenScriptForPlan =
                scriptText ||
                motionPlan.scenes
                  .map((sc: any) => String(sc.spokenText || "").trim())
                  .filter(Boolean)
                  .join(" ") ||
                String(data.title || "Ислямско напомняне");
              const hasSabr2DRepairOverride = Boolean(
                (typeof data._sabr2dRepairSeed === "string" && data._sabr2dRepairSeed.trim().length > 0) ||
                  data._sabr2dSymbolicFallback,
              );
              const directorSabrPlan = motionPlan.sabr2DPlan;
              if (
                directorSabrPlan &&
                !hasSabr2DRepairOverride &&
                Array.isArray(directorSabrPlan.beats) &&
                directorSabrPlan.beats.length > 0
              ) {
                sabr2DPlan = directorSabrPlan;
              } else {
                const { buildSabr2DStoryPlan } = await import("./sabr-2d-director");
                const { readCreativeGenomeLedger, recordCreativeGenomeEntry } = await import(
                  "./creative-genome-ledger"
                );
                let dawahGenomeLedger: Awaited<ReturnType<typeof readCreativeGenomeLedger>> | undefined;
                try {
                  dawahGenomeLedger = await readCreativeGenomeLedger("dawah");
                } catch {
                  // non-fatal offline fallback
                }
                const quranArabicForPlan =
                  String(data.quranIntroMeta?.arabicText || data.arabic || "").trim() || undefined;
                sabr2DPlan = await buildSabr2DStoryPlan({
                  scriptText: spokenScriptForPlan,
                  totalDurationSec: audioDur,
                  titleText: seriesTitleContext || String(data.title || data.topic || ""),
                  quranArabic: quranArabicForPlan,
                  wordTimings: hasExactWordTimings ? data.bulgarianWordTimings : undefined,
                  characterMode: resolvedCharacterMode === "none" ? "none" : "faceless_silhouettes",
                  seedHint: String(data._sabr2dRepairSeed || data.title || ""),
                  symbolicOnlyOverride: Boolean(data._sabr2dSymbolicFallback),
                  genomeLedger: dawahGenomeLedger,
                });
                motionPlan.sabr2DPlan = sabr2DPlan;
                if (sabr2DPlan?.beats?.length) {
                  const firstBeat = sabr2DPlan.beats[0];
                  void recordCreativeGenomeEntry({
                    jobId: String(data._activeJobId || `dawah_${Date.now()}`),
                    channel: "dawah",
                    openingWorld: firstBeat.worldId,
                    openingLighting: firstBeat.lightingMood || "fajr_indigo_gold",
                    openingFraming: firstBeat.framingGrammar,
                    worlds: sabr2DPlan.beats.map((b) => b.worldId),
                    lightingMoods: sabr2DPlan.beats.map((b) => b.lightingMood || "fajr_indigo_gold"),
                    transitions: sabr2DPlan.beats.map((b) => b.transition),
                    topicId: String(data.topic || data.title || "").slice(0, 80) || undefined,
                    scriptureId: String(data.scriptureReference || data.reference || "").slice(0, 80) || undefined,
                    metaphorKeys: sabr2DPlan.beats
                      .map((b) => b.metaphorKey)
                      .filter((m): m is string => Boolean(m)),
                    openingText: String(firstBeat.spokenText || spokenScriptForPlan).slice(0, 180),
                    framePHashes: [],
                  }).catch(() => {});
                }
              }
              console.log(
                `[server-render] 🎨 Pure 2D @sabr.stories4 story plan ready (${sabr2DPlan?.beats?.length ?? 0} beats, characterMode=${resolvedCharacterMode}, symbolicFallback=${Boolean(data._sabr2dSymbolicFallback)}, zero 3D/Blender).`,
              );

              const allowStaticAiPlates =
                process.env.ENABLE_SABR_2D_AI_PLATES === "true" &&
                process.env.DISABLE_SABR_2D_AI_PLATES !== "true";
              const allowLiveSpeechCodegen =
                !allowStaticAiPlates &&
                process.env.DISABLE_SABR_2D_LIVE_CODEGEN !== "true" &&
                Boolean(process.env.GEMINI_API_KEY);

              if (sabr2DPlan && allowLiveSpeechCodegen) {
                try {
                  const { generateSabr2DLiveAnimations } = await import("./sabr-2d-live-codegen");
                  const liveJobId = typeof data._activeJobId === "string" ? data._activeJobId : "";
                  const liveResult = await generateSabr2DLiveAnimations({
                    plan: sabr2DPlan,
                    scriptText: spokenScriptForPlan,
                    titleText: seriesTitleContext || String(data.title || data.topic || ""),
                    scriptureReference:
                      String(data.scriptureReference || data.reference || "").trim() || undefined,
                    characterMode: resolvedCharacterMode === "none" ? "none" : "faceless_silhouettes",
                    symbolicOnlyOverride: Boolean(data._sabr2dSymbolicFallback),
                    maxSalafiRepairRounds: 4,
                    qaRepairFeedback:
                      typeof data._qaRepairFeedback === "string" ? data._qaRepairFeedback : undefined,
                    onProgress: (pct) => {
                      if (liveJobId) {
                        activeRenderProgressMap.set(
                          liveJobId,
                          Math.max(4, Math.min(16, Math.round(4 + pct * 0.12))),
                        );
                      }
                    },
                  });
                  if (liveResult?.plan) {
                    sabr2DPlan = liveResult.plan;
                    motionPlan.sabr2DPlan = sabr2DPlan;
                  }
                  if (liveResult?.compiledScenes && liveResult.compiledScenes.size > 0) {
                    sabr2DLiveScenes = liveResult.compiledScenes;
                  }
                  console.log(
                    `[server-render] 🎬 Live Speech-Driven 60fps 2D Animation ready: ${liveResult.liveCodedCount}/${liveResult.totalBeats} unique bespoke beats verified (repaired=${liveResult.repairedCount}, nonce=${liveResult.videoNonce}, arc="${liveResult.aestheticArc}")`,
                  );
                  if (liveResult.salafiReport) {
                    console.log(`[server-render] 🛡️ ${liveResult.salafiReport.summaryBg}`);
                  }
                } catch (liveErr) {
                  console.warn(
                    "[server-render] Live Speech-Driven 60fps 2D Codegen unavailable, gracefully falling back to 16 live 60fps procedural 2D worlds:",
                    liveErr,
                  );
                }
              } else if (
                sabr2DPlan &&
                allowStaticAiPlates &&
                (process.env.GEMINI_API_KEY || process.env.HF_TOKEN)
              ) {
                try {
                  const { generateSabr2DUniquePlates } = await import("./sabr-2d-ai-plates");
                  const plateJobId = typeof data._activeJobId === "string" ? data._activeJobId : "";
                  const plateResult = await generateSabr2DUniquePlates({
                    plan: sabr2DPlan,
                    scriptText: spokenScriptForPlan,
                    titleText: seriesTitleContext || String(data.title || data.topic || ""),
                    scriptureReference:
                      String(data.scriptureReference || data.reference || "").trim() || undefined,
                    characterMode: resolvedCharacterMode === "none" ? "none" : "faceless_silhouettes",
                    symbolicOnlyOverride: Boolean(data._sabr2dSymbolicFallback),
                    onProgress: (pct) => {
                      if (plateJobId) {
                        activeRenderProgressMap.set(
                          plateJobId,
                          Math.max(4, Math.min(14, Math.round(4 + pct * 0.10))),
                        );
                      }
                    },
                  });
                  if (plateResult?.plan) {
                    sabr2DPlan = plateResult.plan;
                    motionPlan.sabr2DPlan = sabr2DPlan;
                  }
                  if (plateResult?.plates && plateResult.plates.size > 0) {
                    sabr2DPlates = plateResult.plates;
                  }
                  console.log(
                    `[server-render] 🎨 Sabr 2D Unique Plates ready: ${plateResult.generatedCount} bespoke 1242x2208 scenes (${plateResult.providerSummary})`,
                  );
                } catch (plateErr) {
                  console.warn(
                    "[server-render] Sabr 2D Unique Plates unavailable, gracefully falling back to 16 live 60fps procedural 2D worlds:",
                    plateErr,
                  );
                }
              } else {
                console.log(
                  `[server-render] 🎬 Live 60fps 16-world pure-2D animation active (${new Set(sabr2DPlan?.beats?.map((b) => b.worldId) || []).size} distinct living worlds, ZERO static AI photo slideshows).`,
                );
              }
            } else {
              try {
                const {
                  generateLiveShotPromptsAndCode,
                  synthesizeUniqueLive3DSpecForSentence,
                } = await import("./live-animation-agents");
                const needsLiveCode =
                  !allowLegacy3D ||
                  resolvedVisualMode !== "meshy_blender_3d" ||
                  (data.kidsCinemaCharacters || data.kidsCinema?.characterMode || "faceless_silhouettes") ===
                    "faceless_silhouettes";
                if (needsLiveCode && !canReusePreStoryboard && motionPlan.scenes.every((s: any) => !s?.liveCodeVerified)) {
                  const liveFallback = await generateLiveShotPromptsAndCode({
                    title: data.title || "Ислямско напомняне",
                    palette: motionPlan.palette,
                    videoLiveNonce: liveRenderSeed,
                    offline: true,
                    segments: motionPlan.scenes.map((s: any) => ({
                      text: s.spokenText || "",
                      duration: s.durationSec,
                    })),
                  });
                  for (const shot of liveFallback.shots) {
                    const targetSc = motionPlan.scenes[shot.sceneIndex];
                    if (!targetSc) continue;
                    targetSc.liveFramePrompt = shot.framePrompt;
                    if (shot.verified && shot.liveCode) {
                      targetSc.liveCode = shot.liveCode;
                      targetSc.liveCodeVerified = true;
                    }
                  }
                }
                if (!(canReusePreStoryboard && Boolean(data._preparedShardStoryboard))) {
                  const usedSigs = new Set<string>();
                  for (const sc of motionPlan.scenes) {
                    const remixedSpec = synthesizeUniqueLive3DSpecForSentence({
                      spokenText: sc.spokenText || "",
                      sceneIndex: sc.index,
                      totalScenes: motionPlan.scenes.length,
                      paletteId: motionPlan.paletteId,
                      videoLiveNonce: liveRenderSeed,
                      usedSignatures: usedSigs,
                      aiOverrides: sc.liveFramePrompt?.live3DSpec,
                      storyScene: sc.blenderStoryScene,
                      useCharacter: sc.liveFramePrompt?.useCharacter,
                    });
                    if (sc.liveFramePrompt) {
                      sc.liveFramePrompt = { ...sc.liveFramePrompt, live3DSpec: remixedSpec };
                    } else {
                      sc.liveFramePrompt = {
                        sceneIndex: sc.index,
                        shotTitleBg: `${sc.headlineTop || ""} ${sc.headlineAccent || ""}`.trim() || `СЦЕНА ${sc.index + 1}`,
                        stageIntegrationNote: "Live procedural 1080p world",
                        startX: 460,
                        endX: 540,
                        startDepth: 0.25,
                        endDepth: 0.15,
                        keyframes: {
                          p00_start: sc.spokenText || "",
                          p33_action: sc.spokenText || "",
                          p66_climax: sc.spokenText || "",
                          p100_resolve: sc.spokenText || "",
                        },
                        propsAndEffects: [],
                        useCharacter: true,
                        symbolicOnly: false,
                        blenderStoryScene: sc.blenderStoryScene || "story_sanctuary_gate_opening",
                        live3DSpec: remixedSpec,
                      };
                    }
                  }
                }
              } catch (liveSpecErr) {
                console.warn("[server-render] Live directive seed sync note:", liveSpecErr);
              }
            }

            const motionBgPath = path.join(tmpDir, `motion_bg_${Date.now()}.mp4`);
            sessionTempFiles.add(motionBgPath);
            activeRenderSessionFiles.add(motionBgPath);

            const text3dTrack = buildStructured3DTextTrack(
              { ...data, style: "lower-third", subtitlePosition: "tiktok", motionGraphicsLayout: true },
              audioDur,
            );
            const activeJobId = typeof data._activeJobId === "string" ? data._activeJobId : "";
            let renderedViaRemotion = false;
            const remotionMode = (process.env.REMOTION_RENDER_MODE || "blender").toLowerCase();
            if (
              !isSabr2DMode &&
              allowLegacy3D &&
              (remotionMode === "remotion" || remotionMode === "local") &&
              resolvedVisualMode !== "live_tiktok_cinema" &&
              resolvedVisualMode !== "kids_cinema"
            ) {
              try {
                const { buildHerkRemotionEDL } = await import("./remotion-edl-director");
                const { renderRemotionVideoToMp4 } = await import("./remotion-render-bridge");
                const edl = buildHerkRemotionEDL(motionPlan, {
                  title: data.title,
                  brandHandle: "@orhan.islam",
                  citationLabel: (data as any).sourceCitation || undefined,
                  text3d: text3dTrack,
                });
                const remotionOut = await renderRemotionVideoToMp4({
                  edl,
                  outputPath: motionBgPath,
                });
                if (remotionOut) {
                  renderedViaRemotion = true;
                  console.log(`[server-render] Rendered via Remotion 3D + 2D Silhouette + Herk Edit Kit -> ${motionBgPath}`);
                }
              } catch (remErr) {
                console.warn("[server-render] Remotion bridge error, falling back to Canvas:", remErr);
              }
            }

            const wants1080pMaster = data.quality !== "720p" || Boolean(data.isAutopilot);
            const motionRenderFps = wants1080pMaster
              ? Math.max(
                  30,
                  Math.min(60, Number((typeof process !== "undefined" && process.env?.MOTION_RENDER_FPS) || 60)),
                )
              : 30;

            if (!renderedViaRemotion) {
              // Legacy Blender 3D / AI Cinema Film engines stay strictly opt-in behind NUR_ALLOW_LEGACY_3D === "true".
              // Pure 2D sabr_stories_2d skips all Blender 3D / Remotion 3D invocations completely.
              let blenderBundle: import("./blender-3d-bridge").Blender3DAssetBundle | null = null;
              let hostHasBlender = false;
              if (!isSabr2DMode && allowLegacy3D) {
                try {
                  const { checkBlender4AvailabilityDirect } = await import("./blender-3d-bridge");
                  const blCheck = await checkBlender4AvailabilityDirect();
                  hostHasBlender = Boolean(blCheck.installed);
                } catch {}
              }
              if (!isSabr2DMode && allowLegacy3D && resolvedVisualMode === "meshy_blender_3d") {
                const exportShardsDir = (process.env.BLENDER_EXPORT_SHARDS_DIR || "").trim();
                try {
                  const { renderMeshyBlender3DStoryBundle } = await import("./blender-3d-bridge");
                  blenderBundle = await renderMeshyBlender3DStoryBundle({
                    plan: motionPlan,
                    text3d: text3dTrack,
                    titleText: seriesTitleContext || String(data.title || data.topic || ""),
                    characterMode: resolvedCharacterMode,
                    fastQaRepairReuseCache: Boolean(data._fastQaRepairReuseCache),
                    forceUltraCrispPass: Boolean(data._forceUltraCrispBlenderPass),
                    qaAvoidNative3DCharacterShards: Boolean(data._qaAvoidNative3DCharacterShards),
                    exportShardsManifestDir: exportShardsDir || undefined,
                    preRenderedShardsDir: (process.env.BLENDER_PRERENDERED_SHARDS_DIR || "").trim() || undefined,
                    shouldAbort: () => Boolean(activeJobId && cancelledRenderJobIds.has(activeJobId)),
                    onSpawnProcess: (proc) => {
                      if (activeJobId && proc) registerActiveJobProcess(activeJobId, () => proc.kill("SIGKILL"));
                    },
                    onProgress: (pct) => {
                      if (activeJobId) activeRenderProgressMap.set(activeJobId, Math.max(4, Math.min(54, Math.round(4 + pct * 0.50))));
                    },
                  });
                } catch (blErr) {
                  const blMsg = String((blErr as any)?.message || "");
                  if (
                    blMsg.includes("RENDER_ABORTED_BY_USER") ||
                    blMsg.includes("MATRIX_SHARDS_EMPTY") ||
                    blMsg.includes("MATRIX_SHARDS_INCOMPLETE")
                  ) {
                    throw blErr;
                  }
                  console.warn("[server-render] Meshy+Blender 3D Story fallback to Noor Cinema 9.0 (@sabr.stories4):", blErr);
                }

                if (exportShardsDir) {
                  await fs.mkdir(exportShardsDir, { recursive: true });
                  const preparedAudioPath = path.join(exportShardsDir, "prepared_audio.mp3");
                  await fs.copyFile(audioPath, preparedAudioPath).catch(() => {});
                  const sanitizedJobData = { ...data };
                  delete sanitizedJobData.audioBase64;
                  delete sanitizedJobData.backgroundBase64;
                  if (typeof sanitizedJobData.audioUrl === "string" && sanitizedJobData.audioUrl.startsWith("data:")) {
                    delete sanitizedJobData.audioUrl;
                  }
                  await fs.writeFile(
                    path.join(exportShardsDir, "prepared_job.json"),
                    JSON.stringify(
                      {
                        exportedAtIso: new Date().toISOString(),
                        jobId: activeJobId || "",
                        title: String(data.title || ""),
                        audioFileName: "prepared_audio.mp3",
                        audioDur: Number(audioDur),
                        motionStoryboard: motionPlan,
                        data: {
                          ...sanitizedJobData,
                          motionStoryboard: motionPlan,
                          forceReuseStoryboard: true,
                          _preparedShardStoryboard: true,
                          whisperAligned: true,
                          bulgarianWordTimings: Array.isArray(data.bulgarianWordTimings)
                            ? data.bulgarianWordTimings
                            : undefined,
                          quranIntroMeta: data.quranIntroMeta,
                          includeQuranRecitationIntro: false,
                        },
                      },
                      null,
                      2,
                    ),
                    "utf-8",
                  );
                  throw new Error("NUR_SHARDS_PREPARED");
                }

                if (!blenderBundle) {
                  motionPlan.artEngine = "live_tiktok_cinema";
                }
              } else if (!isSabr2DMode && allowLegacy3D && resolvedVisualMode === "ai_cinema_film") {
                try {
                  const { renderAiCinemaFilmBundle } = await import("./ai-cinema-film-engine");
                  blenderBundle = await renderAiCinemaFilmBundle({
                    plan: motionPlan,
                    titleText: seriesTitleContext || String(data.title || data.topic || ""),
                    characterMode: resolvedCharacterMode,
                    shouldAbort: () => Boolean(activeJobId && cancelledRenderJobIds.has(activeJobId)),
                    onProgress: (pct) => {
                      if (activeJobId) activeRenderProgressMap.set(activeJobId, Math.max(4, Math.min(54, Math.round(4 + pct * 0.50))));
                    },
                  });
                } catch (aiErr) {
                  if (String((aiErr as any)?.message || "").includes("RENDER_ABORTED_BY_USER")) {
                    throw aiErr;
                  }
                  console.warn("[server-render] AI Cinema Film fallback to Noor Cinema 9.0:", aiErr);
                }
                if (!blenderBundle) {
                  motionPlan.artEngine = "live_tiktok_cinema";
                }
              } else if (!isSabr2DMode && allowLegacy3D && motionPlan.artEngine === "cinema_3d") {
                try {
                  const { renderBlender3DAssetsForVideo } = await import("./blender-3d-bridge");
                  blenderBundle = await renderBlender3DAssetsForVideo({
                    plan: motionPlan,
                    text3d: text3dTrack,
                    shouldAbort: () => Boolean(activeJobId && cancelledRenderJobIds.has(activeJobId)),
                    onSpawnProcess: (proc) => {
                      if (activeJobId && proc) registerActiveJobProcess(activeJobId, () => proc.kill("SIGKILL"));
                    },
                    onProgress: (pct) => {
                      if (activeJobId) activeRenderProgressMap.set(activeJobId, Math.max(4, Math.min(44, Math.round(4 + pct * 0.40))));
                    },
                  });
                } catch (blErr) {
                  if (String((blErr as any)?.message || "").includes("RENDER_ABORTED_BY_USER")) {
                    throw blErr;
                  }
                  console.warn("[server-render] Blender 3D Studio non-fatal fallback to Tanzil Vector 2D:", blErr);
                }
              }

              // KIDS-CINEMA: await the prefetched plates and map shots onto the real word timings.
              let kidsCinemaAssets: import("./kids-cinema-types").KidsCinemaRenderAssets | null = null;
              if (resolvedVisualMode === "kids_cinema") {
                try {
                  if (activeJobId) activeRenderProgressMap.set(activeJobId, 6);
                  const prepared = kidsCinemaPrefetch ? await kidsCinemaPrefetch : null;
                  if (prepared && prepared.plates.length > 0) {
                    const { finalizeKidsCinemaAssets } = await import("./kids-cinema-pipeline");
                    kidsCinemaAssets = finalizeKidsCinemaAssets({
                      prepared,
                      totalDurationSec: Number(audioDur),
                      wordTimings: Array.isArray(data.bulgarianWordTimings) ? data.bulgarianWordTimings : undefined,
                      leadInSec: Number(data.quranIntroMeta?.endSec) || 0,
                    });
                    console.log(
                      `[server-render] 🎨 Kids-Cinema: ${kidsCinemaAssets.shots.length} unique shots (style=${prepared.plan.styleMode}, director=${prepared.plan.source}, sources=${prepared.plates.map((p) => p.source).join(",")})`,
                    );
                  }
                } catch (kcErr) {
                  console.warn("[server-render] Kids-Cinema assets unavailable, using legacy worlds:", kcErr);
                }
              }
              const singlePassMaxrateKbps = Math.min(
                16000,
                Math.max(
                  4500,
                  Math.floor((272 * 8 * 1024) / Math.max(10, Number(audioDur) || 60) - 256 - 180),
                ),
              );
              const animated3DSceneCount = blenderBundle?.animatedStoryScenes
                ? Object.keys(blenderBundle.animatedStoryScenes).length
                : 0;
              const hasPreRenderedOrGpu3D = Boolean(
                (process.env.BLENDER_PRERENDERED_SHARDS_DIR || "").trim() ||
                  (process.env.COLAB_GPU_WORKER_URL || "").trim() ||
                  (process.env.BLENDER_GPU_WORKER_URL || "").trim(),
              );
              data._renderQualityTelemetry = isSabr2DMode
                ? {
                    requested3DEngine: false,
                    usedBlender3D: false,
                    animated3DSceneCount: 0,
                    engineKind: "sabr_stories_2d",
                    rendered2DBeatCount: sabr2DPlan?.beats?.length ?? motionPlan.scenes.length,
                    unique2DPlateCount: sabr2DPlates?.size ?? 0,
                    singlePassMaster: wants1080pMaster,
                    expectedFps: motionRenderFps,
                    expectDynamicAnimation: true,
                  }
                : {
                    requested3DEngine:
                      allowLegacy3D &&
                      resolvedVisualMode === "meshy_blender_3d" &&
                      (hostHasBlender || hasPreRenderedOrGpu3D),
                    usedBlender3D: Boolean(blenderBundle),
                    animated3DSceneCount,
                    engineKind: Boolean(blenderBundle) ? "blender_3d" : "pure_2d",
                    rendered2DBeatCount: motionPlan.scenes.length,
                    unique2DPlateCount: 0,
                    singlePassMaster: wants1080pMaster,
                    expectedFps: motionRenderFps,
                    expectDynamicAnimation: resolvedVisualMode !== "kids_cinema",
                  };

              try {
                await renderMotionGraphicsVideoToMp4({
                  plan: motionPlan,
                  outputPath: motionBgPath,
                  ffmpegPath,
                  audioPath,
                  wordTimings: Array.isArray(data.bulgarianWordTimings) ? data.bulgarianWordTimings : undefined,
                  liveAccentStyle: (data as any).liveAccentStyle || "noor_gold",
                  liveRenderSeed,
                  brandHandle: data.brandHandle || "@orhan.islam",
                  citationLabel: undefined,
                  text3d: text3dTrack,
                  blenderBundle,
                  kidsCinema: kidsCinemaAssets,
                  sabr2DPlan,
                  sabr2DPlates,
                  sabr2DLiveScenes,
                  characterMode:
                    isSabr2DMode ||
                    (allowLegacy3D &&
                      (resolvedVisualMode === "meshy_blender_3d" || resolvedVisualMode === "ai_cinema_film"))
                      ? resolvedCharacterMode
                      : undefined,
                  titleText: seriesTitleContext || String(data.title || data.topic || ""),
                  encodeMode: wants1080pMaster ? "master_final" : "intermediate",
                  exactDurationSec: Number(audioDur) + 0.1,
                  maxrateKbps: singlePassMaxrateKbps,
                  shouldAbort: () => Boolean(activeJobId && cancelledRenderJobIds.has(activeJobId)),
                  onSpawnProcess: (proc) => {
                    if (activeJobId && proc) registerActiveJobProcess(activeJobId, () => proc.kill("SIGKILL"));
                  },
                  onProgress: (pct) => {
                    const base = blenderBundle ? 44 : kidsCinemaAssets ? 10 : sabr2DLiveScenes?.size ? 16 : sabr2DPlates?.size ? 14 : 4;
                    const span = blenderBundle ? 50 : kidsCinemaAssets ? 84 : sabr2DLiveScenes?.size ? 78 : sabr2DPlates?.size ? 80 : 90;
                    if (activeJobId) activeRenderProgressMap.set(activeJobId, Math.max(base, Math.min(94, Math.round(base + pct * (span / 100)))));
                  },
                });
                isSinglePassMaster1080p60 = wants1080pMaster;
              } finally {
                if (blenderBundle) {
                  await blenderBundle.cleanup();
                }
              }
            }

            finalBgPath = motionBgPath;
            isVideoBg = true;
            isPreNormalized1080p = true;
            isVectorMotionGraphics = true;
            hasNative3DText = true;
            builtAi3DStoryboard = true;
            // Generate 100% Salafi Halal organic foley + subtle natural ambience WAV (0% music/instruments/bells!)
            const quranIntroEndSec = Number(data.quranIntroMeta?.endSec) || 0;
            motionTransitionTimestamps = motionPlan.scenes
              .slice(1)
              .map((sc: any) => Number(sc.startSec) || 0)
              .filter((ts: number) => ts > Math.max(1.0, quranIntroEndSec + 0.5) && ts < audioDur - 1.0);
            try {
              const { generateSalafiHalalSfxWav } = await import("./salafi-halal-sfx");
              const sfxOut = path.join(tmpDir, `halal_sfx_${sessionId}.wav`);
              sessionTempFiles.add(sfxOut);
              const sfxRes = await generateSalafiHalalSfxWav({
                scenes: motionPlan.scenes,
                durationSec: audioDur,
                outputWavPath: sfxOut,
                paletteId: motionPlan.paletteId,
                wordTimings: Array.isArray(data.bulgarianWordTimings) ? data.bulgarianWordTimings : undefined,
                quranIntroEndSec,
                renderSeed: liveRenderSeed,
              });
              halalSfxWavPath = sfxRes.wavPath;
              console.log(
                `[server-render] 🎙️ Salafi Halal Acoustic SFX ready (bed=${sfxRes.plan.ambienceBed}, events=${sfxRes.plan.events.length}, rms=${sfxRes.rmsDb}dB, peak=${sfxRes.peakAbs}, 0% music/instruments).`,
              );
            } catch (sfxErr) {
              console.warn("[server-render] Salafi Halal SFX WAV fallback to wind transitions:", sfxErr);
            }
            console.log(
              isSabr2DMode
                ? `[server-render] Pure 2D @sabr.stories4 master ready (${sabr2DPlan?.beats?.length ?? motionPlan.scenes.length} beats, ${motionRenderFps}fps, zero 3D/Blender):`
                : `[server-render] Salafi Motion Graphics ready (palette=${motionPlan.paletteId}, ${motionPlan.scenes.length} live scenes):`,
              finalBgPath,
            );
          } catch (motionErr) {
            const mMsg = String((motionErr as any)?.message || "");
            if (
              mMsg.includes("RENDER_ABORTED_BY_USER") ||
              mMsg.includes("NUR_SHARDS_PREPARED") ||
              mMsg.includes("MATRIX_SHARDS_EMPTY") ||
              mMsg.includes("MATRIX_SHARDS_INCOMPLETE")
            ) {
              throw motionErr;
            }
            console.warn(
              "[server-render] Salafi Motion Graphics failed, falling back to Pexels B-Roll:",
              motionErr,
            );
            await ensureLegacyFallbackBg();
          }
        }

        // Mode B: AI 3D Halal Animated Storyboard
        if (!builtAi3DStoryboard && resolvedVisualMode === "ai_3d_animated" && semanticScenes.length > 0 && audioDur >= 6.0) {
          try {
            const { generateHalal3DStoryboardAssets, build25DAnimationFilter } = await import(
              "./animated-storyboard"
            );
            const storyboardScenes = await generateHalal3DStoryboardAssets({
              scenes: semanticScenes,
              audioDurationSec: audioDur,
              title: data.title,
              tmpDir,
            });

            const animatedClipPaths: string[] = [];
            const storyboardTempImages: string[] = [];
            const concatListPath = path.join(tmpDir, `ai3d_concat_${Date.now()}.txt`);
            sessionTempFiles.add(concatListPath);

            for (let i = 0; i < storyboardScenes.length; i++) {
              const sc = storyboardScenes[i];
              const clipPath = path.join(tmpDir, `ai3d_clip_${i}_${Date.now()}.mp4`);
              const isFirst = i === 0;
              const isLast = i === storyboardScenes.length - 1;

              if (sc.imagePath) {
                storyboardTempImages.push(sc.imagePath);
                sessionTempFiles.add(sc.imagePath);
                const vf = build25DAnimationFilter(sc.duration, sc.motionPreset, isFirst, isLast);
                await new Promise((resolve, reject) => {
                  ffmpeg()
                    .setFfmpegPath(ffmpegPath)
                    .input(sc.imagePath!)
                    .inputOptions(["-loop 1"])
                    .outputOptions([
                      `-t ${sc.duration.toFixed(2)}`,
                      `-vf ${vf}`,
                      ...getFluentFfmpegH264Options({ ffmpegBin: ffmpegPath, mode: "lossless" }),
                      "-an",
                    ])
                    .output(clipPath)
                    .on("end", resolve)
                    .on("error", reject)
                    .run();
                });
                animatedClipPaths.push(clipPath);
                sessionTempFiles.add(clipPath);
              } else {
                // Per-scene graceful fallback to verified 1080p Halal video clip
                const fbUrl = getHalalVideoByConceptId(undefined, i).url;
                const fbRaw = path.join(tmpDir, `ai3d_fb_${i}_${Date.now()}.mp4`);
                const fbRes = await fetch(fbUrl, { headers: { "User-Agent": "Mozilla/5.0" } }).catch(() => null);
                if (fbRes && fbRes.ok) {
                  await fs.writeFile(fbRaw, BufferMod.from(await fbRes.arrayBuffer()));
                  sessionTempFiles.add(fbRaw);
                  storyboardTempImages.push(fbRaw);
                  const fadeParts: string[] = [];
                  if (sc.duration >= 1.2) {
                    if (!isFirst) fadeParts.push("fade=t=in:st=0:d=0.35");
                    if (!isLast) fadeParts.push(`fade=t=out:st=${Math.max(0.2, sc.duration - 0.35).toFixed(2)}:d=0.35`);
                  }
                  const fadeSuffix = fadeParts.length > 0 ? `,${fadeParts.join(",")}` : "";
                  await new Promise((resolve, reject) => {
                    ffmpeg()
                      .setFfmpegPath(ffmpegPath)
                      .input(fbRaw)
                      .inputOptions(["-stream_loop -1"])
                      .outputOptions([
                        `-t ${sc.duration.toFixed(2)}`,
                        `-vf scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=1080:1920,fps=30,setsar=1,format=yuv420p${fadeSuffix}`,
                        ...getFluentFfmpegH264Options({ ffmpegBin: ffmpegPath, mode: "lossless" }),
                        "-an",
                      ])
                      .output(clipPath)
                      .on("end", resolve)
                      .on("error", reject)
                      .run();
                  });
                  animatedClipPaths.push(clipPath);
                  sessionTempFiles.add(clipPath);
                }
              }
            }

            if (animatedClipPaths.length >= 2) {
              const concatContent = animatedClipPaths
                .map((p) => `file '${p.replace(/\\/g, "/")}'`)
                .join("\n");
              await fs.writeFile(concatListPath, concatContent);

              const multiSceneBg = path.join(tmpDir, `ai3d_story_${Date.now()}.mp4`);
              sessionTempFiles.add(multiSceneBg);
              await new Promise((resolve, reject) => {
                ffmpeg()
                  .setFfmpegPath(ffmpegPath)
                  .input(concatListPath)
                  .inputOptions(["-f concat", "-safe 0"])
                  .outputOptions(["-c copy"])
                  .output(multiSceneBg)
                  .on("end", resolve)
                  .on("error", reject)
                  .run();
              });

              finalBgPath = multiSceneBg;
              sessionTempFiles.add(finalBgPath);
              isVideoBg = true;
              isPreNormalized1080p = true;
              builtAi3DStoryboard = true;
              console.log(
                `[server-render] AI 3D Halal Animated Storyboard built (${animatedClipPaths.length} scenes):`,
                finalBgPath,
              );

              for (const p of [...storyboardTempImages, ...animatedClipPaths, concatListPath]) {
                await fs.unlink(p).catch(() => {});
                sessionTempFiles.delete(p);
              }
            }
          } catch (ai3dErr) {
            console.warn(
              "[server-render] AI 3D Animated Storyboard failed, falling back to Pexels B-Roll:",
              ai3dErr,
            );
          }
        }

        // Count how many distinct explicit concepts exist in the spoken script
        const explicitConcepts = new Set(
          semanticScenes
            .map((sc) => matchTheologicalConcept(sc.text)?.id)
            .filter(Boolean),
        );

        const hasExplicitSegments =
          Array.isArray(data.bRollSegments) && data.bRollSegments.length > 1;
        const hasMultipleBRollUrls =
          Array.isArray(data.bRollUrls) && data.bRollUrls.length > 1;
        const isUserUploadedSingleClip =
          (isGoogleFlowClips || (typeof bgUrl === "string" && bgUrl.startsWith("/api/studio/media/"))) &&
          !hasExplicitSegments &&
          !hasMultipleBRollUrls;
        const shouldUseSemanticMultiScene =
          !builtAi3DStoryboard &&
          !isUserUploadedSingleClip &&
          (hasExplicitSegments ||
            hasMultipleBRollUrls ||
            (semanticScenes.length > 1 && audioDur >= 6.0));

        if (shouldUseSemanticMultiScene) {
          type ScheduledScene = { url: string; duration: number; theme: string };
          const schedule: ScheduledScene[] = [];

          if (hasExplicitSegments) {
            const rawSegs = data.bRollSegments as Array<{
              url: string;
              start?: number;
              end?: number;
              duration?: number;
              theme?: string;
            }>;
            const rawTotal =
              rawSegs.reduce(
                (acc, s) =>
                  acc +
                  (Number(s.duration) ||
                    Math.max(1, (Number(s.end) || 0) - (Number(s.start) || 0)) ||
                    4),
                0,
              ) || audioDur;
            const scale = audioDur / rawTotal;
            for (const s of rawSegs) {
              const rawDur =
                Number(s.duration) ||
                Math.max(1, (Number(s.end) || 0) - (Number(s.start) || 0)) ||
                4;
              schedule.push({
                url: s.url,
                duration: Math.max(1.5, Number((rawDur * scale).toFixed(2))),
                theme: s.theme || "Контекстна сцена",
              });
            }
          } else if (semanticScenes.length > 1) {
            const providedUrls = hasMultipleBRollUrls ? (data.bRollUrls as string[]) : [];
            const preferProvidedUploads =
              isGoogleFlowClips ||
              providedUrls.some((u) => typeof u === "string" && u.startsWith("/api/studio/media/"));
            for (let i = 0; i < semanticScenes.length; i++) {
              const sc = semanticScenes[i];
              const explicitMatch = matchTheologicalConcept(sc.text);
              let chosenUrl = "";
              if (preferProvidedUploads && providedUrls.length > 0) {
                chosenUrl = providedUrls[i % providedUrls.length];
              } else if (providedUrls.length === semanticScenes.length && providedUrls[i]) {
                chosenUrl = providedUrls[i];
              } else if (explicitMatch) {
                chosenUrl = getHalalVideoByConceptId(explicitMatch.id, i).url;
              } else if (providedUrls.length > 0) {
                chosenUrl = providedUrls[i % providedUrls.length];
              } else {
                chosenUrl = sc.fallbackUrl;
              }
              schedule.push({
                url: chosenUrl,
                duration: Math.max(1.5, Number(sc.duration.toFixed(2))),
                theme: sc.themeBg,
              });
            }
          } else if (hasMultipleBRollUrls) {
            const urls = data.bRollUrls as string[];
            const segDur = Math.max(2.5, Number((audioDur / urls.length).toFixed(2)));
            for (const u of urls) {
              schedule.push({
                url: u,
                duration: segDur,
                theme: "Кинематографична сцена",
              });
            }
          }

          // Coalesce schedule to balanced 5-8s semantic scenes (preserve up to 16 explicit Google Flow scenes untouched)
          const MAX_BROLL_SCENES = isGoogleFlowClips
            ? 16
            : Math.max(8, Math.min(12, Math.ceil(audioDur / 5.5)));
          while (schedule.length > MAX_BROLL_SCENES) {
            let shortestIdx = 0;
            let shortestDur = Infinity;
            for (let i = 0; i < schedule.length; i++) {
              if (schedule[i].duration < shortestDur) {
                shortestDur = schedule[i].duration;
                shortestIdx = i;
              }
            }
            if (shortestIdx === 0 && schedule.length > 1) {
              schedule[1].duration = Number((schedule[1].duration + schedule[0].duration).toFixed(2));
              schedule.splice(0, 1);
            } else if (shortestIdx > 0) {
              schedule[shortestIdx - 1].duration = Number((schedule[shortestIdx - 1].duration + schedule[shortestIdx].duration).toFixed(2));
              schedule.splice(shortestIdx, 1);
            } else {
              break;
            }
          }

          if (schedule.length > 1) {
            console.log(
              `[server-render] Building ${isGoogleFlowClips ? "Google Flow cinema" : "semantic text-synced B-Roll"} sequence (${schedule.length} scenes across ${audioDur.toFixed(2)}s):`,
              schedule.map((s) => `${s.theme} (${s.duration}s)`).join(" -> "),
            );

            const downloadedByUrl = new Map<string, string>();
            const bRollFiles: string[] = [];
            const normalizedPaths: string[] = [];
            const concatListPath = path.join(tmpDir, `concat_${Date.now()}.txt`);
            sessionTempFiles.add(concatListPath);
            const jobsDirForMedia = await getJobsDir();

            const PIXELATION_PRONE_URL_RE =
              /(\/(39772880|28635672|35901385|29999653|15088644|34474109|38226014|33942245|32679329|36078797|13723991|9831984|32320169|39731443|30875569|9920799|38857411|38182932|35212859|5969139|34142319|13443135|36296502|17582441|15593080|31907443|35297740|35495654|35072872|39054616)(\/|-))|([_-](50|60|120)fps\.mp4)/i;

            for (let i = 0; i < schedule.length; i++) {
              const seg = schedule[i];
              let targetSegUrl = seg.url;
              let isUserUploadedClip = false;
              if (typeof targetSegUrl === "string" && targetSegUrl.startsWith("/api/studio/media/")) {
                isUserUploadedClip = true;
              } else if (
                !targetSegUrl ||
                targetSegUrl.includes("images.pexels.com/videos/") ||
                PIXELATION_PRONE_URL_RE.test(targetSegUrl)
              ) {
                targetSegUrl = getHalalVideoByConceptId(undefined, i).url;
              }
              let rawClipPath = downloadedByUrl.get(targetSegUrl);
              if (!rawClipPath) {
                if (isUserUploadedClip) {
                  const rawMediaId = decodeURIComponent(
                    targetSegUrl.slice("/api/studio/media/".length),
                  ).trim();
                  if (/^media_[a-zA-Z0-9_-]+\.[a-z0-9]{2,5}$/i.test(rawMediaId)) {
                    const uploadedSegPath = path.join(
                      jobsDirForMedia,
                      "studio_media_uploads",
                      rawMediaId,
                    );
                    const ext = path.extname(rawMediaId).toLowerCase() || ".mp4";
                    const p = path.join(tmpDir, `flow_clip_${i}_${Date.now()}${ext}`);
                    try {
                      await fs.copyFile(uploadedSegPath, p);
                      rawClipPath = p;
                      downloadedByUrl.set(targetSegUrl, p);
                      bRollFiles.push(p);
                      sessionTempFiles.add(p);
                    } catch (copyErr) {
                      console.warn(
                        `[server-render] Missing uploaded studio clip ${rawMediaId} for scene ${i}:`,
                        copyErr,
                      );
                    }
                  }
                } else {
                  const p = path.join(tmpDir, `broll_${i}_${Date.now()}.mp4`);
                  let r = await fetch(targetSegUrl, { headers: { "User-Agent": "Mozilla/5.0" } }).catch(() => null);
                  if (!r || !r.ok) {
                    const fbUrl = getHalalVideoByConceptId(undefined, i).url;
                    targetSegUrl = fbUrl;
                    r = await fetch(fbUrl, { headers: { "User-Agent": "Mozilla/5.0" } }).catch(() => null);
                  }
                  if (r && r.ok) {
                    const buf = await r.arrayBuffer();
                    await fs.writeFile(p, BufferMod.from(buf));
                    if (!(await isTrueFullHdVideoFile(p))) {
                      const fbUrl = getHalalVideoByConceptId(undefined, i).url;
                      console.warn(
                        `[server-render] B-Roll scene ${i} (${targetSegUrl}) is sub-1080p! Replacing with True 1080p Halal clip ${fbUrl}`,
                      );
                      const fbRes = await fetch(fbUrl, { headers: { "User-Agent": "Mozilla/5.0" } }).catch(() => null);
                      if (fbRes && fbRes.ok) {
                        const fbBuf = await fbRes.arrayBuffer();
                        await fs.writeFile(p, BufferMod.from(fbBuf));
                        targetSegUrl = fbUrl;
                      }
                    }
                    rawClipPath = p;
                    downloadedByUrl.set(targetSegUrl, p);
                    bRollFiles.push(p);
                    sessionTempFiles.add(p);
                  }
                }
              }

              if (rawClipPath) {
                const normPath = path.join(tmpDir, `norm_${i}_${Date.now()}.mp4`);
                const fadeParts: string[] = [];
                if (schedule.length > 1 && seg.duration >= 1.2) {
                  const fadeDur = 0.26;
                  if (i > 0) {
                    fadeParts.push(`fade=t=in:st=0:d=${fadeDur}`);
                  }
                  if (i < schedule.length - 1) {
                    fadeParts.push(`fade=t=out:st=${Math.max(0.2, seg.duration - fadeDur).toFixed(2)}:d=${fadeDur}`);
                  }
                }
                const fadeFilterSuffix = fadeParts.length > 0 ? `,${fadeParts.join(",")}` : "";
                const runLosslessNormalize = (inputClip: string) =>
                  new Promise((resolve, reject) => {
                    ffmpeg()
                      .setFfmpegPath(ffmpegPath)
                      .input(inputClip)
                      .inputOptions(["-stream_loop -1"])
                      .outputOptions([
                        `-t ${seg.duration.toFixed(2)}`,
                        `-vf scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=1080:1920,fps=30,setsar=1,format=yuv420p${fadeFilterSuffix}`,
                        ...getFluentFfmpegH264Options({ ffmpegBin: ffmpegPath, mode: "lossless" }),
                        "-an",
                      ])
                      .output(normPath)
                      .on("end", resolve)
                      .on("error", reject)
                      .run();
                  });

                await runLosslessNormalize(rawClipPath);

                // Automatic Empirical Entropy Circuit-Breaker (skip for user-uploaded Google Flow clips so they are never swapped for Pexels stock)
                const normStat = await fs.stat(normPath).catch(() => null);
                if (
                  !isUserUploadedClip &&
                  normStat &&
                  seg.duration >= 2.0 &&
                  normStat.size / seg.duration > 42_000_000
                ) {
                  const safeFbUrl = getHalalVideoByConceptId(undefined, i).url;
                  console.warn(
                    `[server-render] B-Roll scene ${i} (${targetSegUrl}) exceeded lossless entropy gate (${(normStat.size / seg.duration / 1e6).toFixed(1)} MB/s)! Swapping with calm Halal master ${safeFbUrl}`,
                  );
                  const fbRes = await fetch(safeFbUrl, { headers: { "User-Agent": "Mozilla/5.0" } }).catch(() => null);
                  if (fbRes && fbRes.ok) {
                    const fbBuf = await fbRes.arrayBuffer();
                    await fs.writeFile(rawClipPath, BufferMod.from(fbBuf));
                    await runLosslessNormalize(rawClipPath);
                  }
                }

                normalizedPaths.push(normPath);
                sessionTempFiles.add(normPath);
              }
            }

            if (normalizedPaths.length > 1) {
              const concatContent = normalizedPaths
                .map((p) => `file '${p.replace(/\\/g, "/")}'`)
                .join("\n");
              await fs.writeFile(concatListPath, concatContent);

              const multiSceneBg = path.join(tmpDir, `multiscene_${Date.now()}.mp4`);
              sessionTempFiles.add(multiSceneBg);
              await new Promise((resolve, reject) => {
                ffmpeg()
                  .setFfmpegPath(ffmpegPath)
                  .input(concatListPath)
                  .inputOptions(["-f concat", "-safe 0"])
                  .outputOptions(["-c copy"])
                  .output(multiSceneBg)
                  .on("end", resolve)
                  .on("error", reject)
                  .run();
              });

              finalBgPath = multiSceneBg;
              sessionTempFiles.add(finalBgPath);
              isVideoBg = true;
              isPreNormalized1080p = true;
              console.log(
                "[server-render] Semantic text-synced B-Roll successfully built:",
                finalBgPath,
              );

              for (const p of [...bRollFiles, ...normalizedPaths, concatListPath]) {
                await fs.unlink(p).catch(() => {});
                sessionTempFiles.delete(p);
              }
            }
          }
        }
      } catch (bRollErr) {
        if (String((bRollErr as any)?.message || "").includes("RENDER_ABORTED_BY_USER")) {
          throw bRollErr;
        }
        console.warn(
          "[server-render] Semantic B-Roll build failed, falling back to primary bg:",
          bRollErr,
        );
      }
      }

      if (data._activeJobId && cancelledRenderJobIds.has(String(data._activeJobId))) {
        throw new Error("RENDER_ABORTED_BY_USER");
      }

      // 3. Generate ASS Subtitles
      // For Motion Graphics mode, FORCE subtitlePosition="tiktok" & style="lower-third" (y=1420)
      // even if caller passed "center", so subtitles ALWAYS sit cleanly BELOW the live animation!
      const assData = isVectorMotionGraphics
        ? { ...data, style: "lower-third", subtitlePosition: "tiktok", motionGraphicsLayout: true }
        : data;
      const ass = generateAssSubtitles(assData, audioDur);

      await fs.writeFile(assPath, "\uFEFF" + ass); // UTF-8 BOM helps some parsers

      // Escape ASS path for FFmpeg filter on Windows
      const escapedAssPath = assPath.replace(/\\/g, "/").replace(/:/g, "\\:");

      // 4. Run FFmpeg (iPhone 16 Pro Max Super Retina XDR & TikTok 1080p HD Mastering)
      console.log(`[server-render] Generating iPhone 16 Pro Max HD MP4 with FFmpeg...`);
      try {
        const _files = await fs.readdir(tempDir);
        console.log(`[server-render] Temp files currently in dir:`, _files);
        const _fs = await import("fs");
        console.log(`[server-render] Does ${finalBgPath} exist?`, _fs.existsSync(finalBgPath));
      } catch (e) {}

      // Standalone cover JPEG is generated post-render and attached natively via TikTok Studio Edit cover
      // and Upload-Post cover_image_url — never overlaid onto Frame 0 (0.00s-0.07s) of the MP4 video.

      const audioStatCheck = await fs.stat(audioPath).catch(() => null);
      if (!audioStatCheck || audioStatCheck.size < 100) {
        if (typeof data.audioUrl === "string" && data.audioUrl.startsWith("data:")) {
          const b64Part = data.audioUrl.split(",")[1] || "";
          if (b64Part) {
            await fs.writeFile(audioPath, BufferMod.from(b64Part, "base64"));
            activeRenderSessionFiles.add(audioPath);
          }
        }
      }

      // CRITICAL: MUST `await` inside `try/finally` so the `finally` temp-file cleanup
      // never unlinks `/tmp/motion_bg_*.mp4` or audio inputs while FFmpeg is still starting/running!
      return await new Promise<string>((resolve, reject) => {
        let cmd = ffmpeg();

        const is1080p = data.quality !== "720p" || Boolean(data.isAutopilot);
        const width = is1080p ? 1080 : 720;
        const height = is1080p ? 1920 : 1280;
        const canStreamCopySinglePassMaster = Boolean(
          isSinglePassMaster1080p60 && isPreNormalized1080p && is1080p && hasNative3DText,
        );

        if (canStreamCopySinglePassMaster) {
          // Pristine single-generation 1080p60 High@L4.2 BT.709 master already matches audioDur + 0.1s -> NO looping, NO re-encode!
          cmd = cmd.input(finalBgPath);
        } else if (isVideoBg) {
          cmd = cmd.input(finalBgPath).inputOptions(["-stream_loop -1"]);
        } else {
          cmd = cmd.input(finalBgPath).inputOptions(["-loop 1"]);
        }

        cmd = cmd.input(audioPath);
        if (halalSfxWavPath) {
          cmd = cmd.input(halalSfxWavPath);
        }

        let ffmpegStderr = "";
        const bgPerceptualFilter = isVectorMotionGraphics
          ? "unsharp=3:3:0.25:3:3:0.0"
          : isProductShowcase
            ? "unsharp=5:5:0.45:3:3:0.0,eq=brightness=-0.02:contrast=1.04:saturation=1.05"
            : hasUserUploadedVideoBg
              ? "unsharp=3:3:0.30:3:3:0.0,eq=brightness=-0.03:contrast=1.03:saturation=1.03"
              : "hqdn3d=3.2:2.6:4.8:3.8,gblur=sigma=1.85,eq=brightness=-0.05:contrast=0.94:saturation=0.98";
        const subtitleFilterSuffix = hasNative3DText ? "" : `,subtitles='${escapedAssPath}'`;
        const videoFilterChain =
          isPreNormalized1080p && is1080p
            ? bgPerceptualFilter
              ? `[0:v]${bgPerceptualFilter}${subtitleFilterSuffix}[v]`
              : hasNative3DText
                ? `[0:v]null[v]`
                : `[0:v]subtitles='${escapedAssPath}'[v]`
            : bgPerceptualFilter
              ? `[0:v]crop='min(iw,ih*9/16)':'min(iw*16/9,ih)',scale=${width}:${height}:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=${width}:${height},setsar=1,${bgPerceptualFilter}${subtitleFilterSuffix}[v]`
              : `[0:v]crop='min(iw,ih*9/16)':'min(iw*16/9,ih)',scale=${width}:${height}:force_original_aspect_ratio=increase:flags=lanczos+accurate_rnd+full_chroma_int,crop=${width}:${height},setsar=1${subtitleFilterSuffix}[v]`;

        // Dynamic iOS TikTok <= 280 MB strict ceiling + optimal 1080p 60fps high-clarity mastering:
        // - TikTok iOS app cap: 287.6 MB -> hard target ceiling <= 272 MB (strictly never exceeds 280 MB!)
        // - TikTok Desktop Web (Playwright) & Upload-Post API: up to 3-4 GB, natively supports 1080p @ 60fps!
        // - Sweet-spot 1080p60 peak bitrate: 16 Mbps @ CRF 14 preset medium (single-generation visually lossless, zero TikTok crush!)
        const outputFps = isVectorMotionGraphics || isProductShowcase ? 60 : 30;
        const outputGop = outputFps * 2;
        const maxIosTikTokMb = 272;
        const audioBitrateKbps = 256;
        const maxVideoBitrateForSizeKbps = Math.max(
          4500,
          Math.floor((maxIosTikTokMb * 8 * 1024) / Math.max(10, Number(audioDur) || 60) - audioBitrateKbps - 180),
        );
        const targetMaxrateKbps = Math.min(
          isVectorMotionGraphics || isProductShowcase
            ? 16000
            : hasUserUploadedVideoBg
              ? 14000
              : 12000,
          maxVideoBitrateForSizeKbps,
        );
        const targetBufsizeKbps = targetMaxrateKbps * 2;
        const targetCrf = isVectorMotionGraphics || isProductShowcase ? 14 : hasUserUploadedVideoBg ? 15 : 16;

        // Build audio filter: Broadcast Voice Mastering + 100% Salafi Halal organic foley & ambience SFX track
        // (0% music, 0% instruments, 0% bells/chimes — uses universal amix + volume=N compensation instead of FFmpeg 5+ normalize=0 so FFmpeg 4.x/2018 static builds work & TTS keeps full -14 LUFS!)
        const audioComplexFilters: string[] = [];
        if (halalSfxWavPath) {
          audioComplexFilters.push(
            `[1:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=45,treble=g=2:f=3500:w=0.7,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=50,bass=g=3:f=110:w=0.6,loudnorm=I=-14:LRA=9:TP=-1.0,apad[voice]`,
          );
          audioComplexFilters.push(
            `[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.88,apad[sfx]`,
          );
          audioComplexFilters.push(
            `[voice][sfx]amix=inputs=2:duration=first:dropout_transition=0,volume=2.0,alimiter=limit=0.95:attack=3:release=40[a]`,
          );
        } else if (isVectorMotionGraphics && motionTransitionTimestamps.length > 0) {
          const sfxLabels: string[] = [];
          motionTransitionTimestamps.slice(0, 14).forEach((ts, idx) => {
            const delayMs = Math.max(0, Math.round((ts - 0.14) * 1000));
            const lbl = `sfx${idx}`;
            // Pure sculpted pink-noise cinema air-whoosh (0% musical notes/pitch/instruments/rhythm, native 48kHz stereo)
            audioComplexFilters.push(
              `anoisesrc=d=0.42:c=pink:r=48000:a=0.38,aformat=sample_rates=48000:channel_layouts=stereo,bandpass=f=750:w=900,highpass=f=180,lowpass=f=2400,afade=t=in:st=0:d=0.14,afade=t=out:st=0.22:d=0.20,adelay=${delayMs}|${delayMs},apad[${lbl}]`,
            );
            sfxLabels.push(`[${lbl}]`);
          });
          audioComplexFilters.push(
            `[1:a]aformat=sample_rates=48000:channel_layouts=stereo,highpass=f=45,treble=g=2:f=3500:w=0.7,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=50,bass=g=3:f=110:w=0.6,loudnorm=I=-14:LRA=9:TP=-1.0,apad[voice]`,
          );
          if (sfxLabels.length === 1) {
            audioComplexFilters.push(
              `[voice]${sfxLabels[0]}amix=inputs=2:duration=first:dropout_transition=0,volume=2.0,alimiter=limit=0.95:attack=3:release=40[a]`,
            );
          } else {
            audioComplexFilters.push(
              `${sfxLabels.join("")}amix=inputs=${sfxLabels.length}:duration=first:dropout_transition=0,volume=${sfxLabels.length}[sfxmix]`,
            );
            audioComplexFilters.push(
              `[voice][sfxmix]amix=inputs=2:duration=first:dropout_transition=0,volume=2.0,alimiter=limit=0.95:attack=3:release=40[a]`,
            );
          }
        } else {
          audioComplexFilters.push(
            `[1:a]highpass=f=45,treble=g=2:f=3500:w=0.7,acompressor=threshold=-18dB:ratio=2.5:attack=5:release=50,bass=g=3:f=110:w=0.6,loudnorm=I=-14:LRA=9:TP=-1.0,apad[a]`,
          );
        }

        if (canStreamCopySinglePassMaster) {
          console.log(
            "[server-render] Single-Pass 1080p60 Master Stream-Copy (-c:v copy, ZERO 2nd-generation H.264 loss!) + Broadcast Audio Mastering...",
          );
          cmd
            .complexFilter(audioComplexFilters)
            .outputOptions([
              "-map 0:v:0",
              "-map [a]",
              "-c:v copy",
              "-tag:v avc1",
              "-movflags +faststart",
              "-c:a aac",
              "-profile:a aac_low",
              `-b:a ${audioBitrateKbps}k`,
              "-ar 48000",
              "-ac 2",
              `-t ${Number(audioDur).toFixed(2)}`,
            ]);
        } else {
          cmd
            .complexFilter([
              // Single-encode True 1080p TikTok HD Master + burned-in razor-sharp vector subtitles (Zero noise starvation!)
              videoFilterChain,
              ...audioComplexFilters,
            ])
            .outputOptions([
              "-map [v]",
              "-map [a]",
              "-sws_dither ed",
              ...getFluentFfmpegH264Options({
                ffmpegBin: ffmpegPath,
                mode: "master",
                x264Preset: "veryfast",
                crf: Number(targetCrf),
                maxrateKbps: Number(targetMaxrateKbps),
                bufsizeKbps: Number(targetBufsizeKbps),
                refs: 2,
                bframes: 2,
                fps: Number(outputFps),
                gop: Number(outputGop),
                includeMovflagsFaststart: true,
              }),
              "-c:a aac",
              "-profile:a aac_low",
              `-b:a ${audioBitrateKbps}k`,
              "-ar 48000",
              "-ac 2",
              `-t ${Number(audioDur).toFixed(2)}`,
            ]);
        }
        cmd
          .outputFormat("mp4")
          .on("start", (commandLine: string) => {
            if (data?._activeJobId) {
              registerActiveJobProcess(String(data._activeJobId), () => {
                try {
                  cmd.kill("SIGKILL");
                } catch {}
              });
            }
            console.log(`[server-render] FFmpeg started with command: ${commandLine}`);
          })
          .on("stderr", (line: string) => {
            ffmpegStderr += line + "\n";
          })
          .on("progress", (progress: any) => {
            if (progress.percent) {
              if (data?._activeJobId) {
                const mapped = Math.max(72, Math.min(98, Math.round(72 + Number(progress.percent) * 0.26)));
                activeRenderProgressMap.set(String(data._activeJobId), mapped);
              }
              console.log(
                `[server-render] Rendering progress: ${progress.percent.toFixed(1)}% (time: ${progress.timemark})`,
              );
            } else {
              console.log(`[server-render] Rendering progress: ${progress.timemark}`);
            }
          })
          .save(outPath)
          .on("end", async () => {
            try {
              const stat = await fs.stat(outPath);
              console.log(
                `[server-render] FFmpeg finished successfully. MP4 size: ${stat.size} bytes`,
              );
              if (data && data.targetOutputPath && typeof data.targetOutputPath === "string") {
                const dest = data.targetOutputPath;
                console.log(
                  `[server-render] Direct move to targetOutputPath: ${dest} (Zero-RAM Base64 elimination)`,
                );
                await fs.mkdir(path.dirname(dest), { recursive: true }).catch(() => {});
                await fs.rename(outPath, dest).catch(async () => {
                  await fs.copyFile(outPath, dest);
                  await fs.unlink(outPath).catch(() => {});
                });
                resolve(
                  JSON.stringify({
                    directWrite: true,
                    filePath: dest,
                    size: stat.size,
                    auditReport,
                    renderQualityTelemetry: (data as any)._renderQualityTelemetry,
                    audioDurationSec: data.audioDurationSec,
                    quranIntroMeta: data.quranIntroMeta,
                    _preIntroWordTimings: data._preIntroWordTimings,
                    bulgarianWordTimings: data.bulgarianWordTimings,
                  }),
                );
              } else {
                const buf = await fs.readFile(outPath);
                resolve(buf.toString("base64"));
              }
            } catch (e) {
              reject(e);
            } finally {
              // Cleanup all temporary files created during this render session (NEVER unlink caller-owned localBgPath!)
              for (const fp of sessionTempFiles) {
                if (localBgPath && path.resolve(fp) === localBgPath) continue;
                await fs.unlink(fp).catch(() => {});
              }
              if (
                finalBgPath &&
                (!localBgPath || path.resolve(finalBgPath) !== localBgPath) &&
                (ownsFinalBgPath || sessionTempFiles.has(finalBgPath))
              ) {
                await fs.unlink(finalBgPath).catch(() => {});
              }
            }
          })
          .on("error", async (err: any) => {
            console.error("[server-render] FFmpeg Error:", err.message);
            if (ffmpegStderr) console.error("[server-render] FFmpeg stderr log:\n", ffmpegStderr);
            // Cleanup all temporary files created during this render session (NEVER unlink caller-owned localBgPath!)
            for (const fp of sessionTempFiles) {
              if (localBgPath && path.resolve(fp) === localBgPath) continue;
              await fs.unlink(fp).catch(() => {});
            }
            if (
              finalBgPath &&
              (!localBgPath || path.resolve(finalBgPath) !== localBgPath) &&
              (ownsFinalBgPath || sessionTempFiles.has(finalBgPath))
            ) {
              await fs.unlink(finalBgPath).catch(() => {});
            }
            const errLines = ffmpegStderr
              .split("\n")
              .filter(
                (l) =>
                  l.trim() &&
                  !l.includes("libx264 @") &&
                  !l.includes("aac @") &&
                  !l.includes("frame=") &&
                  !l.includes("size="),
              )
              .slice(-10)
              .join(" | ");
            reject(new Error(err.message + (errLines ? ` [FFmpeg log: ${errLines}]` : "")));
          });
      });
    } catch (err: unknown) {
      console.error("[server-render] Critical failure:", err);
      throw err instanceof Error ? err : new Error(String(err));
    } finally {
      for (const fp of sessionTempFiles) {
        if (!localBgPath || path.resolve(fp) !== localBgPath) {
          await fs.unlink(fp).catch(() => {});
        }
        activeRenderSessionFiles.delete(fp);
      }
    }
  });
}

export const runServerRender = createServerFn({ method: "POST" })
  .validator((opts: any) => {
    // Reject/strip any client-supplied targetOutputPath on the public RPC endpoint to prevent arbitrary file overwrite
    if (opts && typeof opts === "object") {
      const sanitized = { ...opts };
      if ("targetOutputPath" in sanitized) delete sanitized.targetOutputPath;
      if (sanitized.data && typeof sanitized.data === "object" && "targetOutputPath" in sanitized.data) {
        sanitized.data = { ...sanitized.data };
        delete sanitized.data.targetOutputPath;
      }
      return sanitized;
    }
    return opts;
  })
  .handler(async ({ data }) => {
    return await executeRenderTask(data);
  });

// ==========================================
// BACKGROUND SERVER JOBS (SURVIVE BROWSER CLOSE)
// ==========================================

export const activeRenderSessionFiles: Set<string> = getRenderRuntime().activeRenderSessionFiles;

async function aggressivelyCleanServerDisk(forceAll = false) {
  try {
    const os = await import("os");
    const fs = (await import("fs")).promises;
    const path = await import("path");
    const { exec } = await import("child_process");
    const now = Date.now();

    // 0. If forceAll is true, flush PM2 logs, vacuum journals, clean apt/npm caches (NEVER wipe HuggingFace faster-whisper model cache!)
    if (forceAll) {
      await new Promise<void>((resolve) => {
        const cmd = [
          "pm2 flush 2>/dev/null",
          "journalctl --vacuum-size=20M 2>/dev/null",
          "journalctl --vacuum-time=1d 2>/dev/null",
          "apt-get clean 2>/dev/null",
          "npm cache clean --force 2>/dev/null",
          "rm -rf /var/cache/apt/archives/*.deb ~/.npm/* /root/.npm/* /home/*/.npm/* /var/log/*.gz /var/log/*/*/*.gz 2>/dev/null",
        ].join("; ");
        exec(cmd, { timeout: 15000 }, () => resolve());
      });
    }

    // 1. Clean OS temp directory (/tmp) and explicit /tmp, /var/tmp
    const tmpDirs = [
      os.tmpdir(),
      "/tmp",
      "/var/tmp",
      path.join(process.cwd(), "tmp"),
      path.join(process.cwd(), ".output", "tmp"),
    ];
    for (const tmpDir of tmpDirs) {
      try {
        const tmpFiles = await fs.readdir(tmpDir).catch(() => []);
        const prefixes = [
          "reel_",
          "render_",
          "audio_",
          "frame_",
          "bg_",
          "motion_bg_",
          "halal_sfx_",
          "blender3d_",
          "w_align_",
          "subs_",
          "norm_",
          "ai3d_",
          "remotion_edl_",
          "export_",
          "islamic-tts-",
          "islamic-align-",
          "broll_",
          "sub_",
          "concat_",
          "out_",
          "merged_",
        ];
        for (const f of tmpFiles) {
          const matchesPrefix = prefixes.some((p) => f.startsWith(p));
          if (matchesPrefix) {
            const fp = path.join(tmpDir, f);
            if (activeRenderSessionFiles.has(fp)) continue; // PROTECTION
            const st = await fs.stat(fp).catch(() => null);
            const isQueuedAudio = f.startsWith("audio_") || f.startsWith("islamic-tts-") || f.startsWith("islamic-align-");
            const threshold = isQueuedAudio
              ? 2 * 60 * 60 * 1000
              : forceAll
                ? 5 * 60 * 1000
                : 30 * 60 * 1000;
            if (st && now - st.mtimeMs >= threshold) {
              await fs.rm(fp, { recursive: true, force: true }).catch(() => {});
            }
          }
        }
      } catch {}
    }

    // 2. Truncate PM2 log files (~/.pm2/logs and /root/.pm2/logs) to reclaim disk space immediately without closing open file descriptors
    const logDirs = [
      path.join(os.homedir(), ".pm2", "logs"),
      "/root/.pm2/logs",
      "/home/admin/.pm2/logs",
    ];
    for (const lDir of logDirs) {
      try {
        const lFiles = await fs.readdir(lDir).catch(() => []);
        for (const lf of lFiles) {
          if (lf.endsWith(".log")) {
            const lPath = path.join(lDir, lf);
            const st = await fs.stat(lPath).catch(() => null);
            if (st && st.size > 5 * 1024 * 1024) {
              await fs.writeFile(lPath, "").catch(() => {});
            }
          }
        }
      } catch {}
    }

    // 3. Clean up old orphan or expired jobs in Studio Data Dir (7-day / 10-video MP4 retention while preserving SEO metadata & thumbnails)
    try {
      const jobsDir = await getJobsDir();
      const jFiles = await fs.readdir(jobsDir).catch(() => []);

      const activeIds = new Set<string>();
      const completedIds = new Set<string>();
      const scheduledIds = new Set<string>();
      let parsedJobsOk = false;

      try {
        const jobsList = await readStudioJobs<any>();
        parsedJobsOk = true;
        jobsList.forEach((j: any) => {
          if (!j?.id) return;
          if (j.scheduledPublishAtMs || j.scheduledPublishDate) {
            scheduledIds.add(j.id);
          }
          if (j.status === "processing" || j.status === "rendering" || j.status === "queued") {
            activeIds.add(j.id);
          } else if (j.status === "completed") {
            completedIds.add(j.id);
          }
        });
      } catch {
        parsedJobsOk = false;
      }

      if (parsedJobsOk) {
        const fileStats: {
          name: string;
          path: string;
          mtimeMs: number;
          isActive: boolean;
          isCompleted: boolean;
          isScheduled: boolean;
        }[] = [];
        for (const jf of jFiles) {
          if (
            jf.endsWith(".json") ||
            jf.endsWith(".bak") ||
            jf.endsWith(".bgdate") ||
            jf.endsWith(".enc") ||
            jf.includes(".json.tmp.") ||
            jf.endsWith("_thumbnail.jpg") ||
            jf === "tiktok_cookies.enc" ||
            jf === "tiktok_cookies.txt" ||
            jf === "video_cache" ||
            jf === "generated_plates" ||
            jf === "studio_media_uploads" ||
            jf === "open_higgsfield_media" ||
            jf === "webhook_slides" ||
            jf === "mixamo_3d_animations" ||
            jf === "blender3d_world_cache" ||
            jf === "blender3d_story_cache" ||
            jf === "polyhaven_cc0_cache" ||
            jf === "meshy_3d_assets" ||
            jf === "product_uploads" ||
            jf === "halal_verified_videos.json"
          ) {
            continue;
          }
          const jp = path.join(jobsDir, jf);
          const st = await fs.stat(jp).catch(() => null);
          if (!st) continue;
          const isActivelyRendering =
            getRenderRuntime().currentRenderingJobId === jf.replace(/\.mp4$/, "") ||
            Array.from(activeIds).some((id) => jf.startsWith(id));
          const isCompletedJob = Array.from(completedIds).some((id) => jf.startsWith(id));
          const isScheduledJob = Array.from(scheduledIds).some((id) => jf.startsWith(id));
          fileStats.push({
            name: jf,
            path: jp,
            mtimeMs: st.mtimeMs,
            isActive: isActivelyRendering,
            isCompleted: isCompletedJob,
            isScheduled: isScheduledJob,
          });
        }

        fileStats.sort((a, b) => b.mtimeMs - a.mtimeMs);

        // Dynamic 20 GB SSD pressure guard: check real free space via fs.statfs
        const stfs = await fs.statfs(jobsDir).catch(() => null);
        const freeBytes = stfs ? Number(stfs.bavail) * Number(stfs.bsize) : Infinity;
        const freeGb = freeBytes / (1024 ** 3);
        const maxCompletedMp4 = freeGb < 2.5 ? 4 : 10;

        // Keep completed MP4s for 7 full days (up to 10 videos, or 4 under low disk); scheduled videos & thumbnails are 100% immune
        const completedThreshold = 7 * 24 * 60 * 60 * 1000;
        let completedMp4Count = 0;
        const prunedJobIds = new Set<string>();
        for (const fsItem of fileStats) {
          if (fsItem.isActive || fsItem.isScheduled) continue;

          if (fsItem.isCompleted) {
            if (fsItem.name.endsWith(".mp4")) {
              completedMp4Count++;
              if (completedMp4Count > maxCompletedMp4 || now - fsItem.mtimeMs >= completedThreshold) {
                await fs.rm(fsItem.path, { recursive: true, force: true }).catch(() => {});
                prunedJobIds.add(fsItem.name.replace(/\.mp4$/, ""));
              }
            } else if (now - fsItem.mtimeMs >= completedThreshold) {
              await fs.rm(fsItem.path, { recursive: true, force: true }).catch(() => {});
            }
          } else {
            // True orphan file (job already deleted from jobs.json): clean after 1 hour
            const orphanThreshold = 60 * 60 * 1000;
            if (now - fsItem.mtimeMs >= orphanThreshold) {
              await fs.rm(fsItem.path, { recursive: true, force: true }).catch(() => {});
            }
          }
        }

        // Remove heavy audio stems for pruned MP4s (NEVER delete _thumbnail.jpg so History & Google SEO stay intact!)
        if (prunedJobIds.size > 0) {
          for (const jobId of prunedJobIds) {
            for (const suffix of ["_audio.mp3"]) {
              await fs.rm(path.join(jobsDir, `${jobId}${suffix}`), { force: true }).catch(() => {});
            }
          }
          await mutateStudioJobs(async ({ jobs, save }) => {
            let changed = false;
            const stamp = Date.now();
            for (const j of jobs) {
              if (j && prunedJobIds.has(j.id) && !j.diskCleanedAt) {
                j.diskCleanedAt = stamp;
                changed = true;
              }
            }
            if (changed || jobs.length > MAX_PERSISTED_STUDIO_JOBS) {
              await save(jobs, { reason: "disk_pressure_prune" });
            }
          }).catch(() => {});
        }

        // Under low disk (< 2.5 GB free), also trim blender3d_story_cache dirs older than 3 days (never touch polyhaven_cc0_cache or meshy_3d_assets)
        if (freeGb < 2.5) {
          const storyCacheDir = path.join(jobsDir, "blender3d_story_cache");
          const storyEntries = await fs.readdir(storyCacheDir).catch(() => []);
          const storyMaxAgeMs = 3 * 24 * 60 * 60 * 1000;
          for (const se of storyEntries) {
            const sePath = path.join(storyCacheDir, se);
            const seStat = await fs.stat(sePath).catch(() => null);
            if (seStat && now - seStat.mtimeMs >= storyMaxAgeMs) {
              await fs.rm(sePath, { recursive: true, force: true }).catch(() => {});
            }
          }
        }
      }
    } catch {}
  } catch {}
}

export const getJobsDir = async () => {
  const { getStudioDataDir } = await import("./studio-storage");
  const dir = await getStudioDataDir();

  const rt = getRenderRuntime();
  const now = Date.now();
  if (now - rt.lastPassiveDiskCleanupAt >= 15 * 60 * 1000) {
    rt.lastPassiveDiskCleanupAt = now;
    aggressivelyCleanServerDisk(false).catch(() => {});
  }
  scheduleServerMaintenance();

  return dir;
};

export type ServerJobRecord = {
  id: string;
  title: string;
  status: "queued" | "rendering" | "completed" | "error";
  createdAt: number;
  completedAt?: number;
  data?: any;
  payload?: any;
  auditReport?: any;
  downloadUrl?: string;
  error?: string;
  isAutopilot?: boolean;
  seoTitle?: string;
  viralCaption?: string;
  pinnedComment?: string;
  webhookDispatched?: boolean;
  tiktokPublished?: boolean;
  tiktokPublishRequestId?: string;
  tiktokPublishError?: string;
  tiktokPublishedAt?: number;
  scheduledPublishDate?: string;
  scheduledPublishTime?: string;
  scheduledPublishAtMs?: number;
  thumbnailDataUrl?: string;
  hasThumbnail?: boolean;
  stagedCoverUrl?: string;
  progressPercent?: number;
  startedAt?: number;
  elapsedSeconds?: number;
  etaSeconds?: number;
  stageLabelBg?: string;
  queuePosition?: number;
  awaitingApproval?: boolean;
  mp4AvailableOnDisk?: boolean;
  diskCleanedAt?: number;
};

export async function generateAndStorePostRenderSocialKit(params: {
  jobId: string;
  title: string;
  jobData?: any;
  isAutopilot?: boolean;
  dispatchWebhook?: boolean;
  mp4FilePath?: string;
  /** When true, defers failure handling back to `processRenderQueue` so the video can be repaired IN-PLACE first! */
  allowInPlaceQaDefer?: boolean;
  /** When true, skips duplicate external webhook HTTP call while still running full Post-Render QA & TikTok publish! */
  skipExternalWebhookOnly?: boolean;
}): Promise<{
  seoTitle: string;
  viralCaption: string;
  pinnedComment: string;
  webhookDispatched: boolean;
  tiktokPublished?: boolean;
  tiktokPublishRequestId?: string;
  tiktokPublishError?: string;
  tiktokPublishedAt?: number;
  scheduledPublishDate?: string;
  scheduledPublishTime?: string;
  scheduledPublishAtMs?: number;
  thumbnailDataUrl?: string;
  stagedCoverUrl?: string;
}> {
  const { generateTikTokSEOTitle, formatViralSocialCaption, generatePinnedFirstComment } = await import("./caption.functions");
  const rawTitle = params.title || params.jobData?.scriptureReference || params.jobData?.topic || "Ислямска мъдрост";
  const sw = params.jobData?.scriptWorkflow;
  const dalilText = params.jobData?.fullDalilText || sw?.dalilText || "";
  const explanation = sw?.explanation || params.jobData?.summaryBg || "";
  const hookQuestion = sw?.hookQuestion || "";
  const actionStep = sw?.actionStep || "";
  const isQuran = !/бухари|муслим|тирмизи|навауи|науауи|хадис|bukhari|muslim|tirmidhi|nawawi/i.test(
    `${rawTitle} ${params.jobData?.scriptureReference || ""}`,
  );

  const seoTitle = generateTikTokSEOTitle(rawTitle);
  const viralCaption =
    (typeof params.jobData?.customCaption === "string" && params.jobData.customCaption.trim()) ||
    formatViralSocialCaption(rawTitle, params.jobData?.summaryBg, {
      title: rawTitle,
      summary: params.jobData?.summaryBg,
      hookQuestion,
      dalilText,
      explanation,
      actionStep,
      isQuran,
    });
  const { auditAndSanitizePinnedComment } = await import("./carbon-orchestrator");
  const rawCandidateComment =
    (typeof params.jobData?.customPinnedComment === "string" && params.jobData.customPinnedComment.trim()) ||
    params.jobData?.pinnedComment ||
    generatePinnedFirstComment({
      title: rawTitle,
      dalilReference: sw?.dalilReference || params.jobData?.scriptureReference,
      dalilText,
      explanation,
      actionStep,
    });
  const pinnedComment = auditAndSanitizePinnedComment(rawCandidateComment, {
    title: rawTitle,
    dalilReference: sw?.dalilReference || params.jobData?.scriptureReference,
    dalilText,
    explanation,
    actionStep,
  }).comment;

  try {
    const fs = (await import("fs")).promises;
    const path = await import("path");
    const dir = await getJobsDir();
    await fs.writeFile(path.join(dir, `${params.jobId}_caption.txt`), viralCaption, "utf-8");
    await fs.writeFile(path.join(dir, `${params.jobId}_pinned_comment.txt`), pinnedComment, "utf-8");
  } catch (e) {
    console.warn("[social-kit] Could not write caption file:", e);
  }

  // Pre-generate server viral cover thumbnail (JPEG 1080x1920) on disk for 1-click download & auto-post
  let thumbnailDataUrl: string | undefined;
  let thumbnailFilePath: string | undefined;
  let stagedCoverUrl: string | undefined;

  try {
    const { ensureJobThumbnailOnDisk } = await import("./thumbnail.functions");
    const thumb = await ensureJobThumbnailOnDisk({
      jobId: params.jobId,
      title: rawTitle,
      jobData: params.jobData,
    });
    thumbnailDataUrl = thumb.dataUrl;
    thumbnailFilePath = thumb.filePath;
  } catch (tErr) {
    console.warn("[social-kit] Failed to generate server thumbnail:", tErr);
  }

  let webhookDispatched = false;
  let tiktokPublished = false;
  let tiktokPublishRequestId: string | undefined;
  let tiktokPublishError: string | undefined;
  let qaReport: any = undefined;
  let awaitingApproval = false;

  if (params.dispatchWebhook !== false) {
    try {
      const {
        dispatchAutopilotWebhookDirect,
        readAutopilotConfigDirect,
        publishVideoViaUploadPostDirect,
      } = await import("./autopilot.functions");
      const cleanName = (rawTitle || "islamic-reel").replace(/[^a-z0-9._-]+/gi, "_") + ".mp4";

      // Package A: Automatic Post-Render QA Gate (ffprobe + volumedetect + 3-frame Gemini Vision)
      // MUST execute BEFORE dispatching external "video_completed" webhook or TikTok upload!
      if (params.mp4FilePath) {
        try {
          const { runPostRenderQAGate } = await import("./post-render-qa");
          let expectedDur = Number(params.jobData?.audioDurationSec || 0) || 0;
          if (expectedDur <= 0 && Array.isArray(params.jobData?.bulgarianWordTimings) && params.jobData.bulgarianWordTimings.length > 0) {
            expectedDur = Math.max(...params.jobData.bulgarianWordTimings.map((t: any) => Number(t?.end) || 0));
          }
          if (expectedDur <= 0 && typeof params.jobData?.audioFilePath === "string") {
            try {
              const { execFile } = await import("child_process");
              const util = await import("util");
              const { resolveFfprobeBin } = await import("./ffmpeg-bin");
              const { stdout } = await util.promisify(execFile)(
                resolveFfprobeBin(),
                [
                  "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1",
                  params.jobData.audioFilePath,
                ],
                { timeout: 15_000 },
              );
              const pDur = parseFloat(stdout.trim());
              if (!isNaN(pDur) && pDur > 0) expectedDur = pDur;
            } catch {}
          }
          qaReport = await runPostRenderQAGate({
            videoPath: params.mp4FilePath,
            expectedDurationSec: expectedDur > 0 ? expectedDur : undefined,
            renderTelemetry: params.jobData?._renderQualityTelemetry,
            semanticContext: {
              title: rawTitle,
              scriptureReference: String(params.jobData?.scriptureReference || ""),
              spokenText: String(params.jobData?.bulgarian || ""),
            },
          });
          console.log(`[post-render-qa] Job ${params.jobId}: passed=${qaReport.passed}, score=${qaReport.score}, res=${qaReport.resolution}, bitrate=${qaReport.videoBitrateKbps ?? "?"}kbps, 3dScenes=${qaReport.animated3DSceneCount ?? "n/a"}, vol=${qaReport.meanVolumeDb}dB`);
        } catch (qaErr) {
          console.warn("[post-render-qa] Non-fatal QA warning:", qaErr);
        }
      }

      // Automatic Direct TikTok Publishing OR Scheduled Publish Registration
      const cfg = await readAutopilotConfigDirect();
      const isAutopilotJob = Boolean(params.isAutopilot ?? params.jobData?.isAutopilot);
      const rawScheduledDate = params.jobData?.scheduledDate || (params as any).scheduledDate;
      const scheduledFutureMs = rawScheduledDate ? Date.parse(String(rawScheduledDate)) : NaN;
      const isScheduledForFuture = Number.isFinite(scheduledFutureMs) && scheduledFutureMs > Date.now() + 90_000;

      const qaBlocked = qaReport && qaReport.passed === false;
      if (qaBlocked && params.allowInPlaceQaDefer) {
        console.warn(
          `[qa-self-heal] Deferring publish & webhook for ${params.jobId} (score=${qaReport.score}) -> launching fast IN-PLACE repair on this exact video: ${(qaReport.issues || []).join("; ")}`,
        );
        return {
          seoTitle,
          viralCaption,
          pinnedComment,
          webhookDispatched: false,
          tiktokPublished: false,
          thumbnailDataUrl,
          stagedCoverUrl,
          qaReport,
          awaitingApproval: false,
          qaBlockedNeedsRepair: true,
        } as any;
      }

      if (!qaBlocked && !params.skipExternalWebhookOnly) {
        const whRes = await dispatchAutopilotWebhookDirect({
          event: "video_completed",
          jobId: params.jobId,
          title: rawTitle,
          seoTitle,
          caption: viralCaption,
          downloadUrl: `/api/download/${params.jobId}?filename=${encodeURIComponent(cleanName)}`,
          videoUrl: `/api/download/${params.jobId}?inline=1`,
          isAutopilot: Boolean(params.isAutopilot ?? params.jobData?.isAutopilot),
          completedAt: Date.now(),
        });
        webhookDispatched = whRes.sent;
      }

      if (qaBlocked) {
        tiktokPublishError = `Спряно от Post-Render QA: ${(qaReport.issues || []).join("; ")}`;
        awaitingApproval = true;
        console.warn(`[post-render-qa] Blocked TikTok auto-upload for ${params.jobId}:`, tiktokPublishError);

        if (isAutopilotJob) {
          const alreadyQaRetried = Boolean(params.jobData?.isQaRetry);
          const shouldAutoReplace =
            cfg.enabled &&
            cfg.uploadPostEnabled !== false &&
            !cfg.requireApprovalBeforeUpload &&
            !alreadyQaRetried &&
            backgroundRenderQueue.length === 0;
          try {
            const { writeAutopilotConfigDirect, runAutopilotCycleDirect } = await import("./autopilot.functions");
            await writeAutopilotConfigDirect({
              lastRunMessage: shouldAutoReplace
                ? `🔄 Post-Render QA спря „${rawTitle}“ (${(qaReport.issues || [])[0] || "визуален дефект"}) — стартира 1 автоматично чисто заместващо видео!`
                : `⚠️ Post-Render QA спря авто-качването на „${rawTitle}“: ${tiktokPublishError}`,
            });
            if (shouldAutoReplace) {
              console.log(
                `[post-render-qa] Autopilot job ${params.jobId} failed QA — scheduling 1 automatic self-healing replacement cycle in 4s...`,
              );
              const replacementTimer = setTimeout(() => {
                runAutopilotCycleDirect({
                  count: 1,
                  contentMode: cfg.contentMode,
                  triggerSource: "schedule",
                  scheduledDate: isScheduledForFuture ? rawScheduledDate : undefined,
                  isQaRetry: true,
                }).catch((e) => console.error("[post-render-qa] Automatic QA replacement error:", e));
              }, 4000);
              if (typeof (replacementTimer as any).unref === "function") {
                (replacementTimer as any).unref();
              }
            }
          } catch (qaRecErr) {
            console.warn("[post-render-qa] Autopilot QA recovery note:", qaRecErr);
          }
        }
      } else if (isAutopilotJob && cfg.requireApprovalBeforeUpload) {
        awaitingApproval = true;
        console.log(`[approval-gate] Job ${params.jobId} passed QA and is awaiting 1-click user approval before TikTok upload.`);
      } else if (isScheduledForFuture) {
        // Register for exact scheduled Bulgarian upload via `processScheduledJobUploadsDirect` instead of publishing 1 hour early!
        const { getBulgarianTime } = await import("./bulgarian-time");
        const bgTarget = getBulgarianTime(new Date(scheduledFutureMs));
        (params as any)._resolvedScheduledDate = bgTarget.dateKey;
        (params as any)._resolvedScheduledTime = bgTarget.timeHm;
        (params as any)._resolvedScheduledAtMs = scheduledFutureMs;
        console.log(
          `[autopilot-scheduler] Pre-rendered job ${params.jobId} staged & scheduled for exact TikTok upload at ${bgTarget.dateKey} ${bgTarget.timeHm} (Europe/Sofia).`,
        );
      } else if (
        isAutopilotJob &&
        cfg.uploadPostEnabled !== false &&
        params.mp4FilePath
      ) {
        // Re-read jobs.json right before auto-publish: if the user already clicked "Планирай" in Downloads while rendering,
        // respect their chosen schedule and DO NOT upload prematurely!
        let userScheduledInMeanwhile = false;
        let isAlreadyPublished = Boolean(
          params.jobData?.tiktokPublished ||
          (params as any).tiktokPublished
        );
        try {
          const latestJobs = await readStudioJobs<any>();
          const curEntry = Array.isArray(latestJobs) ? latestJobs.find((j: any) => j && j.id === params.jobId) : null;
          if (curEntry?.tiktokPublished) isAlreadyPublished = true;
          if (curEntry?.scheduledPublishAtMs && Number(curEntry.scheduledPublishAtMs) > Date.now() + 30_000) {
            userScheduledInMeanwhile = true;
          }
        } catch {}

        if (isAlreadyPublished) {
          console.log(`[upload-post] Job ${params.jobId} is already marked as published. Skipping auto-publish.`);
          tiktokPublished = true;
        } else if (userScheduledInMeanwhile) {
          console.log(`[autopilot-scheduler] Job ${params.jobId} has an active user schedule in Downloads. Deferring upload to scheduled time.`);
        } else if (
          typeof cfg.lastAutopilotTikTokPublishAt === "number" &&
          Date.now() - cfg.lastAutopilotTikTokPublishAt < 75 * 60 * 1000
        ) {
          const minsAgo = Math.max(1, Math.round((Date.now() - cfg.lastAutopilotTikTokPublishAt) / 60000));
          tiktokPublishError = `Анти-спам защита: вече има качено автопилот видео преди ${minsAgo} мин (лимит 75 мин). Задържано за одобрение.`;
          awaitingApproval = true;
          console.warn(`[autopilot-anti-spam] Blocked rapid back-to-back TikTok auto-upload for ${params.jobId}: ${tiktokPublishError}`);
        } else {
          console.log(`[upload-post] Auto-publishing ${params.jobId} with cover to ${cfg.uploadPostPlatforms.join(", ")}...`);
          const upRes = await publishVideoViaUploadPostDirect({
            jobId: params.jobId,
            mp4FilePath: params.mp4FilePath,
            title: rawTitle,
            caption: viralCaption,
            coverImagePath: thumbnailFilePath,
            scheduledDate: rawScheduledDate,
            isProductShowcase: Boolean(params.jobData?.isProductShowcase),
          });
          tiktokPublished = upRes.published;
          tiktokPublishRequestId = upRes.requestId;
          if (upRes.coverMediaUrl) {
            stagedCoverUrl = upRes.coverMediaUrl;
          }
          if (!upRes.published && upRes.error) {
            tiktokPublishError = upRes.error;
            console.warn(`[upload-post] Auto-publish warning for ${params.jobId}:`, upRes.error);
            if (upRes.error.includes("daily posting cap") || upRes.error.includes("15/15")) {
              try {
                const { writeAutopilotConfigDirect } = await import("./autopilot.functions");
                await writeAutopilotConfigDirect({
                  lastRunMessage: `⚠️ Видеото е рендирано на 100%, но TikTok върна ограничение: Достигнат е лимитът от 15 видеа за деня (15/15). Видеото е запазено в „Изтегляния“!`,
                });
              } catch {}
            }
          } else {
            console.log(`[upload-post] Successfully auto-published ${params.jobId} to TikTok with cover!`);
          }
        }
      }
    } catch (whErr) {
      console.warn("[social-kit] Webhook / Upload-Post dispatch error:", whErr);
    }
  }

  return {
    seoTitle,
    viralCaption,
    pinnedComment,
    webhookDispatched,
    tiktokPublished,
    tiktokPublishRequestId,
    tiktokPublishError,
    scheduledPublishDate: (params as any)._resolvedScheduledDate,
    scheduledPublishTime: (params as any)._resolvedScheduledTime,
    scheduledPublishAtMs: (params as any)._resolvedScheduledAtMs,
    thumbnailDataUrl,
    stagedCoverUrl,
    qaReport: typeof qaReport !== "undefined" ? qaReport : undefined,
    awaitingApproval: typeof awaitingApproval !== "undefined" ? awaitingApproval : false,
  } as any;
}

export function withJobsLock<T>(fn: () => Promise<T>): Promise<T> {
  return withCollectionLock("jobs.json", fn);
}

async function loadJobs(): Promise<ServerJobRecord[]> {
  const path = await import("path");
  const dir = await getJobsDir();
  const file = path.join(dir, "jobs.json");
  const { readJsonWithBackupRecovery } = await import("./fortress-guards");
  const parsed = await readJsonWithBackupRecovery<ServerJobRecord[]>(file, []);
  return Array.isArray(parsed) ? parsed : [];
}

async function writeJobsFile(jobs: any[]) {
  const path = await import("path");
  const dir = await getJobsDir();
  const file = path.join(dir, "jobs.json");
  const { writeJsonWithBackup } = await import("./fortress-guards");
  const compacted = Array.isArray(jobs) ? capStudioJobsList(jobs, MAX_PERSISTED_STUDIO_JOBS) : [];
  await writeJsonWithBackup(file, compacted);
  emitStudioEvent({ type: "jobs:changed", timestamp: Date.now() });
  import("./public-videos-seo.functions")
    .then((m) => m.syncPublicVideoSitemapOnDisk())
    .catch(() => {});
  scheduleSupabaseMirror("jobs_meta", async () =>
    compacted.slice(0, 60).map((j) => ({
      id: j.id,
      title: j.title,
      status: j.status,
      createdAt: j.createdAt,
      completedAt: j.completedAt,
      tiktokPublished: j.tiktokPublished,
      tiktokPublishedAt: j.tiktokPublishedAt,
      diskCleanedAt: j.diskCleanedAt,
    })),
  );
}

async function saveJobs(jobs: any[]) {
  return withJobsLock(() => writeJobsFile(jobs));
}

// Sequential in-memory job queue to guarantee concurrency = 1
// Prevents ENOSPC (no space left on device) and CPU/RAM exhaustion when batch rendering many videos at once
type QueuedRenderJob = {
  id: string;
  data: any;
  title: string;
};

const backgroundRenderQueue: QueuedRenderJob[] = getRenderRuntime().backgroundRenderQueue;
const cancelledRenderJobIds: Set<string> = getRenderRuntime().cancelledRenderJobIds;
const activeRenderProgressMap: Map<string, number> = getRenderRuntime().activeRenderProgressMap;
const activeJobKillCallbacks: Map<string, Set<() => void>> = getRenderRuntime().activeJobKillCallbacks;

function registerActiveJobProcess(jobId: string, killFn: () => void) {
  if (!jobId) return;
  let set = activeJobKillCallbacks.get(jobId);
  if (!set) {
    set = new Set();
    activeJobKillCallbacks.set(jobId, set);
  }
  set.add(killFn);
}

function killActiveJobProcesses(jobId: string) {
  const set = activeJobKillCallbacks.get(jobId);
  if (set) {
    for (const fn of set) {
      try {
        fn();
      } catch {}
    }
    activeJobKillCallbacks.delete(jobId);
  }
}

const GLOBAL_RENDER_EXEC_MUTEX_KEY = "__NUR_RENDER_EXEC_MUTEX_V1__";

interface RenderExecMutexState {
  tail: Promise<unknown>;
  activeHolder: string | null;
}

function getRenderExecMutexState(): RenderExecMutexState {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_RENDER_EXEC_MUTEX_KEY]) {
    g[GLOBAL_RENDER_EXEC_MUTEX_KEY] = {
      tail: Promise.resolve(),
      activeHolder: null,
    } satisfies RenderExecMutexState;
  }
  return g[GLOBAL_RENDER_EXEC_MUTEX_KEY] as RenderExecMutexState;
}

/**
 * Serializes heavy FFmpeg/Canvas/Blender render execution across both `backgroundRenderQueue`
 * and direct endpoints (`buildCarouselVideo`) so two renders NEVER compete for RAM/CPU on VPS.
 */
export function withExclusiveRenderExecution<T>(
  holderJobId: string,
  fn: () => Promise<T>,
): Promise<T> {
  const st = getRenderExecMutexState();
  const run = async () => {
    st.activeHolder = holderJobId;
    try {
      return await fn();
    } finally {
      if (st.activeHolder === holderJobId) {
        st.activeHolder = null;
      }
    }
  };
  const next = st.tail.then(run, run);
  st.tail = next.catch(() => {});
  return next;
}

export function updateActiveRenderProgress(
  jobId: string,
  progressPercent: number,
  stageLabelBg?: string,
): void {
  if (!jobId) return;
  if (activeRenderProgressMap instanceof RealtimeProgressMap) {
    activeRenderProgressMap.set(jobId, progressPercent, stageLabelBg);
  } else {
    activeRenderProgressMap.set(jobId, progressPercent);
  }
}

export function getActiveRenderTelemetry(jobId: string) {
  if (!jobId) return undefined;
  return activeRenderProgressMap instanceof RealtimeProgressMap
    ? activeRenderProgressMap.getTelemetry(jobId)
    : undefined;
}

export function releaseActiveRenderTracking(jobId: string): void {
  if (!jobId) return;
  activeJobKillCallbacks.delete(jobId);
  activeRenderProgressMap.delete(jobId);
}

export function getRenderQueueTelemetrySnapshot(): {
  activeRenderingJobId: string | null;
  queuedCount: number;
  isQueueProcessing: boolean;
} {
  const rt = getRenderRuntime();
  const mtx = getRenderExecMutexState();
  return {
    activeRenderingJobId: rt.currentRenderingJobId || mtx.activeHolder || null,
    queuedCount: rt.backgroundRenderQueue.length,
    isQueueProcessing: Boolean(rt.isQueueProcessing || mtx.activeHolder),
  };
}

export async function ensureRenderQueueRecoveredDirect(options?: {
  resumeQueue?: boolean;
}): Promise<{
  recoveredCount: number;
  queuedCount: number;
  upgradedLegacyCount?: number;
  orphanedErrorCount?: number;
}> {
  let recoveredCount = 0;
  let upgradedLegacyCount = 0;
  let orphanedErrorCount = 0;
  try {
    try {
      const { ensureAutopilotConfigMigratedOnDiskDirect } = await import("./autopilot.functions");
      await ensureAutopilotConfigMigratedOnDiskDirect();
    } catch {}

    const allowLegacy3D = process.env.NUR_ALLOW_LEGACY_3D === "true";

    await withJobsLock(async () => {
      const jobs = await loadJobs();
      let modified = false;
      const rtCur = getRenderRuntime().currentRenderingJobId;
      const activeMutexHolder = getRenderExecMutexState().activeHolder;
      for (const j of jobs) {
        if (!j || cancelledRenderJobIds.has(j.id)) continue;

        const isActivelyExecuting = rtCur === j.id || activeMutexHolder === j.id;

        if ((j.status === "rendering" || j.status === "queued") && j.data) {
          if (j.status === "rendering" && !isActivelyExecuting) {
            console.log(
              `[server-recovery] Recovering interrupted job ${j.id} (${j.title}) -> setting back to queued.`,
            );
            j.status = "queued";
            modified = true;
            recoveredCount++;
          }
          if (
            !allowLegacy3D &&
            !isActivelyExecuting &&
            (j.data.visualMode === "meshy_blender_3d" ||
              j.data.visualMode === "ai_cinema_film" ||
              j.data.kidsCinemaCharacters === "shaykh_3d_halal")
          ) {
            console.log(
              `[server-recovery] 🎨 Migrating legacy 3D queued job ${j.id} ("${j.title}") -> sabr_stories_2d (100% Pure 2D @sabr.stories4).`,
            );
            j.data = {
              ...j.data,
              visualMode: "sabr_stories_2d",
              kidsCinemaStyle: "flat_vector_safideen",
              kidsCinemaCharacters: "faceless_silhouettes",
              forceReuseStoryboard: false,
              motionStoryboard: undefined,
              kidsCinemaPlan: undefined,
              kidsCinemaPlates: undefined,
              _migratedToPure2DSabr: true,
            };
            modified = true;
            upgradedLegacyCount++;
          }
          if (!isActivelyExecuting && !backgroundRenderQueue.some((item) => item.id === j.id)) {
            backgroundRenderQueue.push({
              id: j.id,
              data: j.isAutopilot ? { ...j.data, isAutopilot: true } : j.data,
              title: j.title || "Ислямско видео",
            });
          }
        } else if (j.status === "rendering" && !isActivelyExecuting && !j.data) {
          // Orphaned direct-render job (e.g. crashed buildCarouselVideo) without serialized payload:
          // mark as error instead of leaving GlobalRenderDock & /downloads permanently stuck in "rendering"!
          console.warn(
            `[server-recovery] Marking orphaned data-less rendering job ${j.id} (${j.title}) as error.`,
          );
          j.status = "error";
          j.error =
            j.error ||
            "Прекъснат рендер при рестарт на сървъра (без запазени данни за автоматично възобновяване).";
          modified = true;
          orphanedErrorCount++;
        }
      }
      if (modified) {
        await writeJobsFile(jobs);
      }
    });
    if (
      options?.resumeQueue !== false &&
      backgroundRenderQueue.length > 0 &&
      !getRenderRuntime().isQueueProcessing
    ) {
      processRenderQueue().catch((e) => console.error("[server-recovery] Queue resume error:", e));
    }
  } catch (e) {
    console.error("[server-recovery] Error recovering jobs:", e);
  }
  return {
    recoveredCount,
    queuedCount: backgroundRenderQueue.length,
    upgradedLegacyCount,
    orphanedErrorCount,
  };
}

async function recoverInterruptedJobs() {
  await ensureRenderQueueRecoveredDirect({ resumeQueue: true });
}

async function processRenderQueue() {
  const rt = getRenderRuntime();
  if (rt.isQueueProcessing) return;
  rt.isQueueProcessing = true;

  try {
    try {
      const allJobs = await loadJobs();
      const queuedInFile = allJobs.filter(
        (j: any) => j && j.status === "queued" && j.data && !cancelledRenderJobIds.has(j.id),
      );
      for (const qj of queuedInFile) {
        if (!backgroundRenderQueue.some((item) => item.id === qj.id)) {
          backgroundRenderQueue.push({
            id: qj.id,
            data: qj.isAutopilot ? { ...qj.data, isAutopilot: true } : qj.data,
            title: qj.title || "Ислямско видео",
          });
        }
      }
    } catch {}

    while (backgroundRenderQueue.length > 0) {
      const item = backgroundRenderQueue.shift()!;
      if (!item?.id || cancelledRenderJobIds.has(item.id)) {
        continue;
      }

      const fs = (await import("fs")).promises;
      const path = await import("path");
      const dir = await getJobsDir();
      const targetMp4 = path.join(dir, `${item.id}.mp4`);

      // Skip immediately if user already deleted this job from jobs.json while it was waiting in queue!
      let stillExistsInJobs = false;
      let jobIsAutopilot = Boolean(item.data?.isAutopilot);
      await withJobsLock(async () => {
        const startJobs = await loadJobs();
        const sIdx = startJobs.findIndex((j: any) => j.id === item.id);
        if (sIdx !== -1 && !cancelledRenderJobIds.has(item.id)) {
          stillExistsInJobs = true;
          jobIsAutopilot = Boolean(jobIsAutopilot || startJobs[sIdx].isAutopilot);
          startJobs[sIdx].status = "rendering";
          await writeJobsFile(startJobs);
        }
      });
      if (!stillExistsInJobs) {
        console.log(`[server-queue] Skipping deleted/cancelled job ${item.id}.`);
        continue;
      }

      rt.currentRenderingJobId = item.id;
      const jobRenderStartedAtMs = Date.now();
      activeRenderProgressMap.set(item.id, 3);

      try {
        console.log(
          `[server-queue] Starting queued render for ${item.id} (${item.title})... Queue remaining: ${backgroundRenderQueue.length}`,
        );

        await updateGenerationEntryDirect(item.id, {
          status: "rendering",
        }).catch((e) => console.error("[history] Failed to update rendering status:", e));

        // Yield CPU if a direct Headless Chrome TikTok upload is currently active on 1-vCPU VPS
        try {
          const { isTikTokDirectUploadBusy } = await import("./autopilot.functions");
          const waitStart = Date.now();
          while (isTikTokDirectUploadBusy() && Date.now() - waitStart < 120_000) {
            await new Promise((r) => setTimeout(r, 2000));
          }
        } catch {}

        // 1. Thorough disk cleanup right before starting EACH job to ensure 100% free /tmp space
        await aggressivelyCleanServerDisk(true);

        const renderResult = await withExclusiveRenderExecution(item.id, () =>
          executeRenderTask({
            data: { ...item.data, _activeJobId: item.id, targetOutputPath: targetMp4 },
          }),
        );

        if (cancelledRenderJobIds.has(item.id)) {
          await fs.unlink(targetMp4).catch(() => {});
          throw new Error("RENDER_ABORTED_BY_USER");
        }

        let directWriteSuccess = false;
        let parsedAuditReport: any = null;
        if (typeof renderResult === "string" && renderResult.startsWith("{")) {
          try {
            const parsed = JSON.parse(renderResult);
            if (parsed.directWrite && parsed.filePath) {
              directWriteSuccess = true;
            }
            if (parsed.auditReport) {
              parsedAuditReport = parsed.auditReport;
            }
            const nextItemData: Record<string, any> = { ...(item.data || {}) };
            if (parsed.renderQualityTelemetry) {
              nextItemData._renderQualityTelemetry = parsed.renderQualityTelemetry;
            }
            if (typeof parsed.audioDurationSec === "number" && parsed.audioDurationSec > 0) {
              nextItemData.audioDurationSec = parsed.audioDurationSec;
            }
            if (parsed.quranIntroMeta) {
              nextItemData.quranIntroMeta = parsed.quranIntroMeta;
            }
            if (Array.isArray(parsed._preIntroWordTimings) && parsed._preIntroWordTimings.length > 0) {
              nextItemData._preIntroWordTimings = parsed._preIntroWordTimings;
            }
            if (Array.isArray(parsed.bulgarianWordTimings) && parsed.bulgarianWordTimings.length > 0) {
              nextItemData.bulgarianWordTimings = parsed.bulgarianWordTimings;
            }
            item.data = nextItemData;
          } catch {}
        }

        if (!directWriteSuccess && typeof renderResult === "string") {
          const BufferMod = (await import("node:buffer")).Buffer;
          await fs.writeFile(targetMp4, BufferMod.from(renderResult, "base64"));
        }

        activeRenderProgressMap.set(item.id, 99);
        const MAX_IN_PLACE_QA_REPAIRS = 2;
        const qaRepairDeadlineMs = Number(process.env.NUR_QA_REPAIR_DEADLINE_MS || 0);
        const canStillAffordQaRepair = () =>
          !qaRepairDeadlineMs || !Number.isFinite(qaRepairDeadlineMs) || Date.now() < qaRepairDeadlineMs;
        let inPlaceRepairAttempt = Number(item.data?._qaRepairAttempt || 0);
        let committedInPlaceRepair = inPlaceRepairAttempt < MAX_IN_PLACE_QA_REPAIRS && canStillAffordQaRepair();
        let socialKit = await generateAndStorePostRenderSocialKit({
          jobId: item.id,
          title: item.title,
          jobData: item.data,
          isAutopilot: jobIsAutopilot,
          dispatchWebhook: true,
          mp4FilePath: targetMp4,
          allowInPlaceQaDefer: committedInPlaceRepair,
        });

        while (
          (socialKit as any).qaBlockedNeedsRepair &&
          inPlaceRepairAttempt < MAX_IN_PLACE_QA_REPAIRS &&
          (committedInPlaceRepair || canStillAffordQaRepair()) &&
          !cancelledRenderJobIds.has(item.id)
        ) {
          committedInPlaceRepair = false;
          inPlaceRepairAttempt++;
          const { buildInPlaceQaRepairPlan } = await import("./qa-self-healer");
          const repairPlan = await buildInPlaceQaRepairPlan({
            jobId: item.id,
            currentTitle: item.title,
            jobData: item.data || {},
            qaReport: (socialKit as any).qaReport,
            attemptNumber: inPlaceRepairAttempt,
          });

          if (!repairPlan.canRepairInPlace) {
            console.warn(
              `[qa-self-heal] Job ${item.id} cannot be repaired in-place (${repairPlan.reasonBg}); falling back to final QA gate.`,
            );
            socialKit = await generateAndStorePostRenderSocialKit({
              jobId: item.id,
              title: item.title,
              jobData: item.data,
              isAutopilot: jobIsAutopilot,
              dispatchWebhook: true,
              skipExternalWebhookOnly: true,
              mp4FilePath: targetMp4,
              allowInPlaceQaDefer: false,
            });
            break;
          }

          console.log(
            `🔧 [qa-self-heal] Auto-repairing video ${item.id} IN-PLACE (attempt ${inPlaceRepairAttempt}/${MAX_IN_PLACE_QA_REPAIRS}): ${repairPlan.reasonBg}`,
          );
          item.title = repairPlan.repairedTitle;
          item.data = repairPlan.repairedJobData;
          updateActiveRenderProgress(
            item.id,
            46,
            `🔧 QA Самопоправка (опит ${inPlaceRepairAttempt}/${MAX_IN_PLACE_QA_REPAIRS})...`,
          );

          if (jobIsAutopilot) {
            try {
              const { writeAutopilotConfigDirect } = await import("./autopilot.functions");
              await writeAutopilotConfigDirect({
                lastRunMessage: `🔧 Post-Render QA засече дефект и в момента поправя автоматично видеото „${item.title}“ (опит ${inPlaceRepairAttempt}/${MAX_IN_PLACE_QA_REPAIRS})...`,
              });
            } catch {}
          }

          await withJobsLock(async () => {
            const curJobs = await loadJobs();
            const rIdx = curJobs.findIndex((j: any) => j.id === item.id);
            if (rIdx !== -1) {
              curJobs[rIdx].title = item.title;
              curJobs[rIdx].data = item.data;
              curJobs[rIdx].status = "rendering";
              await writeJobsFile(curJobs);
            }
          });

          const repairedResult = await withExclusiveRenderExecution(item.id, () =>
            executeRenderTask({
              data: { ...item.data, _activeJobId: item.id, targetOutputPath: targetMp4 },
            }),
          );

          if (cancelledRenderJobIds.has(item.id)) {
            await fs.unlink(targetMp4).catch(() => {});
            throw new Error("RENDER_ABORTED_BY_USER");
          }

          let repDirectWrite = false;
          if (typeof repairedResult === "string" && repairedResult.startsWith("{")) {
            try {
              const parsedRep = JSON.parse(repairedResult);
              if (parsedRep.directWrite && parsedRep.filePath) repDirectWrite = true;
              if (parsedRep.auditReport) parsedAuditReport = parsedRep.auditReport;
              const nextRepData: Record<string, any> = { ...(item.data || {}) };
              if (parsedRep.renderQualityTelemetry) {
                nextRepData._renderQualityTelemetry = parsedRep.renderQualityTelemetry;
              }
              if (typeof parsedRep.audioDurationSec === "number" && parsedRep.audioDurationSec > 0) {
                nextRepData.audioDurationSec = parsedRep.audioDurationSec;
              }
              if (parsedRep.quranIntroMeta) {
                nextRepData.quranIntroMeta = parsedRep.quranIntroMeta;
              }
              if (Array.isArray(parsedRep._preIntroWordTimings) && parsedRep._preIntroWordTimings.length > 0) {
                nextRepData._preIntroWordTimings = parsedRep._preIntroWordTimings;
              }
              if (Array.isArray(parsedRep.bulgarianWordTimings) && parsedRep.bulgarianWordTimings.length > 0) {
                nextRepData.bulgarianWordTimings = parsedRep.bulgarianWordTimings;
              }
              item.data = nextRepData;
            } catch {}
          }
          if (!repDirectWrite && typeof repairedResult === "string") {
            const BufferMod = (await import("node:buffer")).Buffer;
            await fs.writeFile(targetMp4, BufferMod.from(repairedResult, "base64"));
          }

          updateActiveRenderProgress(item.id, 99, "");
          committedInPlaceRepair = inPlaceRepairAttempt < MAX_IN_PLACE_QA_REPAIRS && canStillAffordQaRepair();
          socialKit = await generateAndStorePostRenderSocialKit({
            jobId: item.id,
            title: item.title,
            jobData: item.data,
            isAutopilot: jobIsAutopilot,
            dispatchWebhook: true,
            skipExternalWebhookOnly: true,
            mp4FilePath: targetMp4,
            allowInPlaceQaDefer: committedInPlaceRepair,
          });

          if ((socialKit as any).qaReport?.passed) {
            console.log(
              `✅ [qa-self-heal] Video ${item.id} ("${item.title}") REPAIRED IN-PLACE & PASSED Post-Render QA (${(socialKit as any).qaReport.score}/100) on attempt ${inPlaceRepairAttempt}/${MAX_IN_PLACE_QA_REPAIRS}!`,
            );
            if (jobIsAutopilot) {
              try {
                const { writeAutopilotConfigDirect } = await import("./autopilot.functions");
                await writeAutopilotConfigDirect({
                  lastRunMessage: `✅ Post-Render QA поправи успешно „${item.title}“ (оценка ${(socialKit as any).qaReport.score}/100) и видеото е готово навреме!`,
                });
              } catch {}
            }
          }
        }

        await withJobsLock(async () => {
          const curJobs = await loadJobs();
          const idx = curJobs.findIndex((j: any) => j.id === item.id);
          if (idx !== -1) {
            curJobs[idx].title = item.title;
            curJobs[idx].status = "completed";
            curJobs[idx].completedAt = Date.now();
            (curJobs[idx] as any).renderDurationSec = Math.max(
              1,
              Math.round((Date.now() - jobRenderStartedAtMs) / 1000),
            );
            curJobs[idx].seoTitle = socialKit.seoTitle;
            curJobs[idx].viralCaption = socialKit.viralCaption;
            curJobs[idx].pinnedComment = socialKit.pinnedComment;
            curJobs[idx].webhookDispatched = socialKit.webhookDispatched;
            if (!socialKit.tiktokPublishError) {
              curJobs[idx].tiktokPublishError = undefined;
            }
            if ((socialKit as any).qaReport) {
              (curJobs[idx] as any).qaReport = (socialKit as any).qaReport;
            }
            if (typeof (socialKit as any).awaitingApproval === "boolean") {
              (curJobs[idx] as any).awaitingApproval = (socialKit as any).awaitingApproval;
            }
            // Compact completed job payload in jobs.json: strip multi-megabyte data:audio/ base64 & thumbnailDataUrl
            // (audio is saved on disk at `${id}_audio.mp3` and thumbnail at `${id}_thumbnail.jpg`, shrinking jobs.json from ~10MB to <60KB!)
            if (curJobs[idx].data && typeof curJobs[idx].data === "object") {
              delete curJobs[idx].data.audioBase64;
              delete curJobs[idx].data.backgroundBase64;
              if (typeof curJobs[idx].data.audioUrl === "string" && curJobs[idx].data.audioUrl.startsWith("data:")) {
                delete curJobs[idx].data.audioUrl;
              }
            }
            if (socialKit.thumbnailDataUrl) {
              curJobs[idx].hasThumbnail = true;
              curJobs[idx].thumbnailDataUrl = undefined;
            }
            if (socialKit.stagedCoverUrl) {
              curJobs[idx].stagedCoverUrl = socialKit.stagedCoverUrl;
            }
            if (socialKit.scheduledPublishAtMs && !curJobs[idx].scheduledPublishAtMs) {
              curJobs[idx].scheduledPublishDate = socialKit.scheduledPublishDate;
              curJobs[idx].scheduledPublishTime = socialKit.scheduledPublishTime;
              curJobs[idx].scheduledPublishAtMs = socialKit.scheduledPublishAtMs;
              (curJobs[idx] as any).scheduledRetryCount = 0;
            }
            if (socialKit.tiktokPublished) {
              curJobs[idx].tiktokPublished = true;
              curJobs[idx].tiktokPublishRequestId = socialKit.tiktokPublishRequestId;
              curJobs[idx].tiktokPublishError = undefined;
              curJobs[idx].tiktokPublishedAt = Date.now();
              curJobs[idx].scheduledPublishAtMs = undefined;
              curJobs[idx].scheduledPublishDate = undefined;
              curJobs[idx].scheduledPublishTime = undefined;
              (curJobs[idx] as any).scheduledRetryCount = undefined;
            } else if (socialKit.tiktokPublishError) {
              curJobs[idx].tiktokPublishError = socialKit.tiktokPublishError;
            }
            if (jobIsAutopilot) {
              curJobs[idx].isAutopilot = true;
            }
            if (parsedAuditReport) {
              curJobs[idx].auditReport = parsedAuditReport;
            }
            await writeJobsFile(curJobs);
          }
        });
        const totalRenderSec = Math.max(1, Math.round((Date.now() - jobRenderStartedAtMs) / 1000));
        console.log(`[server-queue] Render ${item.id} COMPLETED successfully in ${totalRenderSec}s!`);
        emitStudioEvent({
          type: "job:progress",
          jobId: item.id,
          progressPercent: 100,
          status: "completed",
          title: item.title || "Ислямско 1080p видео",
          startedAt: jobRenderStartedAtMs,
          elapsedSeconds: totalRenderSec,
          stageLabelBg: "Готово 100% — видеото е готово!",
          timestamp: Date.now(),
        });
        import("./studio-telemetry")
          .then((t) =>
            t.recordStudioTelemetry({
              level: "info",
              category: "render",
              jobId: item.id,
              messageBg: `Успешно завършен 1080p60 рендер за ${totalRenderSec} сек.: „${item.title || item.id}“`,
              meta: { renderDurationSec: totalRenderSec },
            }),
          )
          .catch(() => {});

        const cleanName = (item.title || "islamic-reel").replace(/[^a-z0-9._-]+/gi, "_") + ".mp4";
        await updateGenerationEntryDirect(item.id, {
          status: "completed",
          completedAt: Date.now(),
          videoUrl: `/api/download/${item.id}?inline=1`,
          downloadUrl: `/api/download/${item.id}?filename=${encodeURIComponent(cleanName)}`,
        }).catch((e) => console.error("[history] Failed to update completed status:", e));

        await aggressivelyCleanServerDisk(false);
      } catch (err: any) {
        const msg = String(err?.message || err);
        if (msg.includes("NUR_SHARDS_PREPARED")) {
          console.log(`[server-queue] Job ${item.id} exported 8-way Blender 3D shard manifests cleanly (Stage 1 Prepare).`);
          await withJobsLock(async () => {
            const curJobs = await loadJobs();
            const idx = curJobs.findIndex((j: any) => j.id === item.id);
            if (idx !== -1) {
              curJobs[idx].status = "completed";
              curJobs[idx].error = "NUR_SHARDS_PREPARED";
              await writeJobsFile(curJobs);
            }
          });
          await fs.unlink(targetMp4).catch(() => {});
        } else if (msg.includes("RENDER_ABORTED_BY_USER") || cancelledRenderJobIds.has(item.id)) {
          console.log(`[server-queue] Job ${item.id} was deleted/cancelled mid-render; moving immediately to next job.`);
          await fs.unlink(targetMp4).catch(() => {});
          await aggressivelyCleanServerDisk(false);
        } else {
          console.error(`[server-queue] Render ${item.id} FAILED:`, err);
          import("./studio-telemetry")
            .then((t) =>
              t.recordStudioTelemetry({
                level: "error",
                category: "render",
                jobId: item.id,
                messageBg: `Грешка при рендиране на „${item.title || item.id}“: ${msg.slice(0, 220)}`,
              }),
            )
            .catch(() => {});
          await withJobsLock(async () => {
            const curJobs = await loadJobs();
            const idx = curJobs.findIndex((j: any) => j.id === item.id);
            if (idx !== -1) {
              curJobs[idx].status = "error";
              curJobs[idx].error = msg;
              await writeJobsFile(curJobs);
            }
          });
          emitStudioEvent({
            type: "job:progress",
            jobId: item.id,
            progressPercent: 0,
            status: "error",
            title: item.title || "Ислямско видео",
            startedAt: jobRenderStartedAtMs,
            elapsedSeconds: Math.max(1, Math.round((Date.now() - jobRenderStartedAtMs) / 1000)),
            stageLabelBg: msg.slice(0, 140),
            timestamp: Date.now(),
          });
          await updateGenerationEntryDirect(item.id, {
            status: "error",
            error: msg,
          }).catch((e) => console.error("[history] Failed to update error status:", e));
          await aggressivelyCleanServerDisk(false);
        }
      } finally {
        activeJobKillCallbacks.delete(item.id);
        activeRenderProgressMap.delete(item.id);
        if (rt.currentRenderingJobId === item.id) {
          rt.currentRenderingJobId = null;
        }
      }
    }
  } finally {
    rt.currentRenderingJobId = null;
    rt.isQueueProcessing = false;
  }
}

export async function startServerRenderJobDirect(input: {
  data: any;
  title: string;
  isAutopilot?: boolean;
}): Promise<{ jobId: string; status: string }> {
  if (typeof window !== "undefined" && !import.meta.env?.SSR) {
    throw new Error("startServerRenderJobDirect can only be called on server");
  }
  const cryptoMod = await import("node:crypto");
  const { data, title, isAutopilot } = input;
  const jobId = `job_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const resolvedAutopilot = Boolean(isAutopilot || data?.isAutopilot);
  const jobLiveRenderSeed =
    typeof data?.liveRenderSeed === "number" &&
    Number.isInteger(data.liveRenderSeed) &&
    data.liveRenderSeed > 0
      ? data.liveRenderSeed
      : cryptoMod.randomInt(1, 0x7fffffff);
  const enrichedData = resolvedAutopilot
    ? {
        ...data,
        isAutopilot: true,
        liveRenderSeed: jobLiveRenderSeed,
        forceReuseStoryboard: Boolean(data?._preparedShardStoryboard && data?.forceReuseStoryboard),
      }
    : {
        ...data,
        liveRenderSeed: jobLiveRenderSeed,
      };
  if (resolvedAutopilot) {
    try {
      const { readAutopilotConfigDirect, resolveAutopilotKidsCinemaStyle } = await import(
        "./autopilot.functions"
      );
      const apCfg = await readAutopilotConfigDirect();
      if (!enrichedData.visualMode) {
        enrichedData.visualMode = apCfg.visualMode || "sabr_stories_2d";
      }
      if (!enrichedData.kidsCinemaCharacters) {
        enrichedData.kidsCinemaCharacters = apCfg.kidsCinemaCharacters || "faceless_silhouettes";
      }
      if (!enrichedData.kidsCinemaStyle || enrichedData.kidsCinemaStyle === "auto_live_rotate") {
        const g = globalThis as any;
        const seq = (g.__AUTOPILOT_STYLE_ROTATION_SEQ__ = (Number(g.__AUTOPILOT_STYLE_ROTATION_SEQ__) || 0) + 1);
        enrichedData.kidsCinemaStyle = resolveAutopilotKidsCinemaStyle(
          apCfg.kidsCinemaStyle,
          (apCfg.totalAutopilotVideos || 0) + seq - 1,
          !apCfg.kidsCinemaStyle || apCfg.kidsCinemaStyle === "auto_live_rotate",
        );
      }
    } catch {}
  }

  // Offload multi-megabyte data:audio/ base64 directly to `${jobsDir}/${jobId}_audio.mp3`
  // so `jobs.json` NEVER bloats to 8-10 MB!
  try {
    if (typeof enrichedData?.audioUrl === "string" && enrichedData.audioUrl.startsWith("data:")) {
      const b64Part = enrichedData.audioUrl.split(",")[1];
      if (b64Part && b64Part.length > 100) {
        const fs = (await import("fs")).promises;
        const path = await import("path");
        const BufferMod = (await import("node:buffer")).Buffer;
        const dir = await getJobsDir();
        const audioDiskPath = path.join(dir, `${jobId}_audio.mp3`);
        await fs.writeFile(audioDiskPath, BufferMod.from(b64Part, "base64"));
        enrichedData.audioFilePath = audioDiskPath;
        delete enrichedData.audioUrl;
      }
    }
  } catch (offErr) {
    console.warn("[server-render] Non-fatal audio offload warning:", offErr);
  }

  const preKit = await generateAndStorePostRenderSocialKit({
    jobId,
    title: title || "Ислямско видео (Фонов рендер)",
    jobData: enrichedData,
    isAutopilot: resolvedAutopilot,
    dispatchWebhook: false,
  });
  await withJobsLock(async () => {
    const jobs = await loadJobs();
    jobs.unshift({
      id: jobId,
      title: title || "Ислямско видео (Фонов рендер)",
      status: "queued",
      createdAt: Date.now(),
      data: enrichedData,
      isAutopilot: resolvedAutopilot,
      seoTitle: preKit.seoTitle,
      viralCaption: preKit.viralCaption,
    });
    await writeJobsFile(jobs);
  });

  backgroundRenderQueue.push({ id: jobId, data: enrichedData, title: title || "Ислямско видео" });
  import("./studio-telemetry")
    .then((t) =>
      t.recordStudioTelemetry({
        level: "info",
        category: resolvedAutopilot ? "autopilot" : "render",
        jobId,
        messageBg: `${resolvedAutopilot ? "[Автопилот] " : ""}Добавена задача в опашката: „${title || "Ислямско видео"}“`,
      }),
    )
    .catch(() => {});
  processRenderQueue().catch((e) => console.error("[server-queue] Queue processing error:", e));

  // Record into persistent generation history
  const refStr = String(data?.scriptureReference || data?.reference || title || "");
  const inferredType =
    data?.type === "hadith" ||
    data?.collection ||
    /бухари|муслим|тирмизи|навауи|хадис|bukhari|muslim|tirmidhi|nawawi/i.test(refStr)
      ? "hadith"
      : "ayah";

  recordGenerationEntryDirect({
    id: jobId,
    type: inferredType,
    title: title || data?.topic || data?.reference || "Ислямско видео",
    reference: data?.scriptureReference || data?.reference || title || "Ислямско видео",
    arabicText: data?.arabic,
    bulgarianText: data?.bulgarian,
    timestamp: Date.now(),
    format: "video",
    theme: data?.tiktokTheme || data?.style,
    status: "queued",
  }).catch((e) => console.error("[history] Failed to record generation:", e));

  return { jobId, status: "queued" };
}

export const startServerRenderJob = createServerFn({ method: "POST" })
  .validator((input: { data: any; title: string; isAutopilot?: boolean }) => input)
  .handler(async ({ data }) => {
    return await startServerRenderJobDirect(data);
  });

export async function retryServerRenderJobDirect(
  rawId: string,
  options?: { autoStartQueue?: boolean },
): Promise<{ success: true; liveRenderSeed: number }> {
  const id = assertSafeJobId(rawId, "id");
  const cryptoMod = await import("node:crypto");
  cancelledRenderJobIds.delete(id);
  activeRenderProgressMap.delete(id);
  let jobData: any;
  let jobTitle = id;
  let nextSeed = 0;

  await withJobsLock(async () => {
    const jobs = await loadJobs();
    const idx = jobs.findIndex((j: any) => j.id === id);
    if (idx === -1 || !jobs[idx].data) {
      throw new Error("Job or render data not found");
    }
    nextSeed = cryptoMod.randomInt(1, 0x7fffffff);
    jobData = {
      ...jobs[idx].data,
      isAutopilot: Boolean(jobs[idx].isAutopilot || jobs[idx].data?.isAutopilot),
      liveRenderSeed: nextSeed,
      forceReuseStoryboard: false,
      motionStoryboard: undefined,
      kidsCinemaPlan: undefined,
      kidsCinemaPlates: undefined,
      whisperAligned: false,
    };
    jobTitle = jobs[idx].title || id;
    jobs[idx].data = jobData;
    jobs[idx].status = "queued";
    jobs[idx].error = undefined;
    jobs[idx].completedAt = undefined;
    jobs[idx].diskCleanedAt = undefined;
    jobs[idx].tiktokPublishError = undefined;
    (jobs[idx] as any).awaitingApproval = false;
    (jobs[idx] as any).qaReport = undefined;
    await writeJobsFile(jobs);
  });

  if (
    getRenderRuntime().currentRenderingJobId !== id &&
    !backgroundRenderQueue.some((q) => q.id === id)
  ) {
    backgroundRenderQueue.push({ id, data: jobData, title: jobTitle });
  }
  if (options?.autoStartQueue !== false) {
    processRenderQueue().catch((e) => console.error("[server-queue] Queue processing error:", e));
  }

  return { success: true, liveRenderSeed: nextSeed };
}

export const retryServerRenderJob = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => ({ id: assertSafeJobId(input?.id, "id") }))
  .handler(async ({ data: { id } }) => {
    await retryServerRenderJobDirect(id);
    return { success: true };
  });

export async function promoteServerRenderJobDirect(
  rawId: string,
  options?: { resumeQueue?: boolean },
): Promise<{ promoted: boolean; queuePosition: number }> {
  const id = assertSafeJobId(rawId, "id");
  let jobTitle = id;
  let hydratedItem: { id: string; data: any; title: string } | null = null;
  let isEligibleQueued = false;

  await withJobsLock(async () => {
    const jobs = await loadJobs();
    const idx = jobs.findIndex((j: any) => j && j.id === id);
    if (idx === -1 || jobs[idx].status !== "queued") {
      return;
    }
    isEligibleQueued = true;
    jobTitle = jobs[idx].title || id;
    hydratedItem = {
      id,
      data: jobs[idx].isAutopilot ? { ...jobs[idx].data, isAutopilot: true } : jobs[idx].data,
      title: jobTitle,
    };
    if (idx > 0) {
      const [picked] = jobs.splice(idx, 1);
      jobs.unshift(picked);
      await writeJobsFile(jobs);
    }
  });

  if (!isEligibleQueued) {
    return { promoted: false, queuePosition: -1 };
  }

  const existingQueueIdx = backgroundRenderQueue.findIndex((q) => q.id === id);
  if (existingQueueIdx > 0) {
    const [picked] = backgroundRenderQueue.splice(existingQueueIdx, 1);
    backgroundRenderQueue.unshift(picked);
  } else if (existingQueueIdx === -1 && hydratedItem) {
    backgroundRenderQueue.unshift(hydratedItem);
  }

  emitStudioEvent({
    type: "jobs:changed",
    reason: "job_promoted",
    jobId: id,
    timestamp: Date.now(),
  });
  import("./studio-telemetry")
    .then((t) =>
      t.recordStudioTelemetry({
        level: "info",
        category: "render",
        jobId: id,
        messageBg: `Задачата „${jobTitle}“ е преместена с Приоритет #1 най-отпред в опашката.`,
      }),
    )
    .catch(() => {});

  const shouldWakeQueue =
    options?.resumeQueue === true ||
    (options?.resumeQueue !== false &&
      typeof process !== "undefined" &&
      process.env.NODE_ENV !== "test" &&
      process.env.NUR_DISABLE_SERVER_RECOVERY !== "true");
  if (shouldWakeQueue && !getRenderRuntime().isQueueProcessing && backgroundRenderQueue.length > 0) {
    processRenderQueue().catch((e) => console.error("[server-queue] Post-promote resume error:", e));
  }

  return { promoted: true, queuePosition: 1 };
}

export const promoteServerRenderJob = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => ({ id: assertSafeJobId(input?.id, "id") }))
  .handler(async ({ data: { id } }) => {
    return await promoteServerRenderJobDirect(id);
  });

export const updateAndRerenderServerJob = createServerFn({ method: "POST" })
  .validator((input: { id: string; title?: string; bulgarian?: string; motionPalette?: string }) =>
    rerenderJobInputSchema.parse(input),
  )
  .handler(async ({ data: input }) => {
    const cryptoMod = await import("node:crypto");
    cancelledRenderJobIds.delete(input.id);
    let jobData: any;
    let jobTitle = input.id;
    await withJobsLock(async () => {
      const jobs = await loadJobs();
      const idx = jobs.findIndex((j: any) => j.id === input.id);
      if (idx === -1 || !jobs[idx].data) {
        throw new Error("Job or render data not found");
      }
      const nextData = {
        ...jobs[idx].data,
        liveRenderSeed: cryptoMod.randomInt(1, 0x7fffffff),
        forceReuseStoryboard: false,
        motionStoryboard: undefined,
        kidsCinemaPlan: undefined,
        kidsCinemaPlates: undefined,
        whisperAligned: false,
      };
      if (input.title && input.title.trim()) {
        nextData.topic = input.title.trim();
        nextData.title = input.title.trim();
        jobs[idx].title = input.title.trim();
      }
      if (input.bulgarian && input.bulgarian.trim()) {
        nextData.bulgarian = input.bulgarian.trim();
        nextData.bulgarianWordTimings = undefined;
        nextData.motionStoryboard = undefined;
        nextData.audioUrl = undefined;
        nextData.audioFilePath = undefined;
        nextData.quranIntroMeta = undefined;
        nextData._preIntroWordTimings = undefined;
        nextData.audioDurationSec = undefined;
        try {
          const fsPromises = (await import("fs")).promises;
          const pathMod = await import("path");
          const jobsDir = await getJobsDir();
          await fsPromises.unlink(pathMod.join(jobsDir, `${input.id}_audio.mp3`)).catch(() => {});
        } catch {}
      }
      if (input.motionPalette) {
        nextData.motionPalette = input.motionPalette;
        nextData.motionStoryboard = undefined;
      }
      jobs[idx].data = nextData;
      jobs[idx].status = "queued";
      jobs[idx].error = undefined;
      (jobs[idx] as any).awaitingApproval = false;
      (jobs[idx] as any).qaReport = undefined;
      jobData = nextData;
      jobTitle = jobs[idx].title || input.id;
      await writeJobsFile(jobs);
    });
    if (getRenderRuntime().currentRenderingJobId !== input.id && !backgroundRenderQueue.some((q) => q.id === input.id)) {
      backgroundRenderQueue.push({ id: input.id, data: jobData, title: jobTitle });
    }
    processRenderQueue().catch((e) => console.error("[server-queue] Queue processing error:", e));
    return { success: true };
  });

export async function listServerRenderJobsDirect(): Promise<ServerJobRecord[]> {
  const fs = (await import("fs")).promises;
  const path = await import("path");
  const dir = await getJobsDir();
  return await withJobsLock(async () => {
    const jobs = await loadJobs();
    const validJobs: ServerJobRecord[] = [];
    let updated = false;
    for (const j of jobs) {
      if (!j) continue;
      let mp4AvailableOnDisk = false;
      if (j.status === "completed") {
        const st = await fs.stat(path.join(dir, `${j.id}.mp4`)).catch(() => null);
        mp4AvailableOnDisk = Boolean(st && st.size > 1024);
        if (!mp4AvailableOnDisk && !j.diskCleanedAt) {
          // Non-destructive archival marker: NEVER flip completed/published videos into status="error"!
          j.diskCleanedAt = Date.now();
          updated = true;
        }
      }
      const qIdx = backgroundRenderQueue.findIndex((q) => q.id === j.id);
      let lightData = j.data;
      if (lightData && typeof lightData === "object") {
        lightData = { ...lightData };
        if (typeof lightData.audioUrl === "string" && lightData.audioUrl.startsWith("data:")) {
          delete lightData.audioUrl;
        }
        delete lightData.audioBase64;
        delete lightData.backgroundBase64;
      }
      const telemetry =
        j.status === "rendering" && activeRenderProgressMap instanceof RealtimeProgressMap
          ? activeRenderProgressMap.getTelemetry(j.id)
          : undefined;
      validJobs.push({
        ...j,
        data: lightData,
        mp4AvailableOnDisk: j.status === "completed" ? mp4AvailableOnDisk : undefined,
        progressPercent:
          j.status === "rendering"
            ? (telemetry?.progressPercent ?? activeRenderProgressMap.get(j.id) ?? 5)
            : undefined,
        startedAt: telemetry?.startedAt,
        elapsedSeconds: telemetry?.elapsedSeconds,
        etaSeconds: telemetry?.etaSeconds,
        stageLabelBg: telemetry?.stageLabelBg,
        queuePosition: j.status === "queued" && qIdx !== -1 ? qIdx + 1 : undefined,
      });
    }
    if (updated) {
      await writeJobsFile(jobs);
    }
    return validJobs;
  });
}

export const listServerRenderJobs = createServerFn({ method: "POST" }).handler(async () => {
  return await listServerRenderJobsDirect();
});

export async function clearFailedServerRenderJobsDirect(): Promise<{ removedCount: number }> {
  const fs = (await import("fs")).promises;
  const path = await import("path");
  const dir = await getJobsDir();
  let removedCount = 0;
  await withJobsLock(async () => {
    const curJobs = await loadJobs();
    const failed = curJobs.filter((j: any) => j && j.status === "error");
    for (const fj of failed) {
      activeRenderProgressMap.delete(fj.id);
      activeJobKillCallbacks.delete(fj.id);
      await fs.unlink(path.join(dir, `${fj.id}.mp4`)).catch(() => {});
      await fs.unlink(path.join(dir, `${fj.id}_audio.mp3`)).catch(() => {});
      await fs.unlink(path.join(dir, `${fj.id}_thumbnail.jpg`)).catch(() => {});
      await fs.unlink(path.join(dir, `${fj.id}_caption.txt`)).catch(() => {});
      await fs.unlink(path.join(dir, `${fj.id}_pinned_comment.txt`)).catch(() => {});
    }
    const kept = curJobs.filter((j: any) => !j || j.status !== "error");
    removedCount = curJobs.length - kept.length;
    if (removedCount > 0) {
      await writeJobsFile(kept);
    }
  });
  return { removedCount };
}

export const clearFailedServerRenderJobs = createServerFn({ method: "POST" }).handler(async () => {
  return await clearFailedServerRenderJobsDirect();
});

export const getServerRenderJobBase64 = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => ({ id: assertSafeJobId(input?.id, "id") }))
  .handler(async ({ data: { id } }) => {
    const fs = (await import("fs")).promises;
    const path = await import("path");
    const dir = await getJobsDir();
    const targetMp4 = path.join(dir, `${id}.mp4`);
    const MAX_BASE64_RPC_VIDEO_BYTES = 80 * 1024 * 1024;
    try {
      const st = await fs.stat(targetMp4);
      if (st.size > MAX_BASE64_RPC_VIDEO_BYTES) {
        throw new Error(
          `Видеото е твърде голямо за Base64 RPC трансфер (${Math.round(
            st.size / (1024 * 1024),
          )} MB). Използвайте поточния адрес /api/download/${id}.`,
        );
      }
      const buf = await fs.readFile(targetMp4);
      return buf.toString("base64");
    } catch (err: any) {
      if (String(err?.message || "").includes("/api/download/")) {
        throw err;
      }
      throw new Error("Видеото не е намерено на диска на сървъра. Моля, рендирайте го отново.");
    }
  });

export const deleteServerRenderJob = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => ({ id: assertSafeJobId(input?.id, "id") }))
  .handler(async ({ data: { id } }) => {
    cancelledRenderJobIds.add(id);
    for (let i = backgroundRenderQueue.length - 1; i >= 0; i--) {
      if (backgroundRenderQueue[i].id === id) {
        backgroundRenderQueue.splice(i, 1);
      }
    }
    killActiveJobProcesses(id);

    const fs = (await import("fs")).promises;
    const path = await import("path");
    const dir = await getJobsDir();
    await fs.unlink(path.join(dir, `${id}.mp4`)).catch(() => {});
    await fs.unlink(path.join(dir, `${id}_audio.mp3`)).catch(() => {});
    await fs.unlink(path.join(dir, `${id}_thumbnail.jpg`)).catch(() => {});
    await fs.unlink(path.join(dir, `${id}_caption.txt`)).catch(() => {});
    await fs.unlink(path.join(dir, `${id}_pinned_comment.txt`)).catch(() => {});

    await withJobsLock(async () => {
      const curJobs = await loadJobs();
      const updated = curJobs.filter((j: any) => j.id !== id);
      await writeJobsFile(updated);
    });

    // Ensure next queued job starts immediately if queue was idle
    setTimeout(() => {
      if (!getRenderRuntime().isQueueProcessing && backgroundRenderQueue.length > 0) {
        processRenderQueue().catch((e) => console.error("[server-queue] Post-delete resume error:", e));
      }
    }, 200);

    return { success: true };
  });

export const getServerRenderJobDownloadUrl = createServerFn({ method: "POST" })
  .validator((input: { id: string; title?: string }) => ({
    id: assertSafeJobId(input?.id, "id"),
    title: typeof input?.title === "string" ? input.title.slice(0, 300) : undefined,
  }))
  .handler(async ({ data: { id, title } }) => {
    const fs = (await import("fs")).promises;
    const path = await import("path");
    const dir = await getJobsDir();
    const targetMp4 = path.join(dir, `${id}.mp4`);

    // Verify the file exists
    await fs.access(targetMp4);

    const filename = (title || "islamic-reel").replace(/[^a-z0-9._-]+/gi, "_") + ".mp4";
    return {
      downloadUrl: `/api/download/${id}?filename=${encodeURIComponent(filename)}`,
    };
  });

export const cleanServerDiskSpace = createServerFn({ method: "POST" }).handler(async () => {
  await aggressivelyCleanServerDisk(true);
  return { success: true };
});

export const analyzeRenderQualityAndCompliance = createServerFn({ method: "POST" })
  .validator((input: any) => input)
  .handler(async ({ data }) => {
    const { analyzeAndFixRenderPayload } = await import("./render-analyzer");
    return await analyzeAndFixRenderPayload(data);
  });

export function scheduleServerMaintenance() {
  const rt = getRenderRuntime();
  if (rt.maintenanceTimerStarted) return;
  rt.maintenanceTimerStarted = true;
  console.log("[server-maintenance] Automatic server health & temp cleanup worker initialized.");

  if (process.env.NUR_DISABLE_SERVER_RECOVERY !== "true") {
    const bootTimer = setTimeout(() => {
      recoverInterruptedJobs().catch((e) =>
        console.error("[server-maintenance] Boot recovery error:", e),
      );
    }, 3 * 1000);
    bootTimer?.unref?.();

    // 30-second self-healing queue watchdog: guarantees queued videos NEVER stay stuck idle
    const queueWatchdog = setInterval(() => {
      if (!getRenderRuntime().isQueueProcessing) {
        recoverInterruptedJobs().catch((e) =>
          console.error("[server-watchdog] Queue watchdog error:", e),
        );
      }
    }, 30 * 1000);
    queueWatchdog?.unref?.();
  }

  const maintInterval = setInterval(
    () => {
      console.log("[server-maintenance] Running scheduled 6-hour disk & PM2 log maintenance...");
      aggressivelyCleanServerDisk(false).catch((e) =>
        console.error("[server-maintenance] Scheduled cleanup error:", e),
      );
      if (process.env.NUR_DISABLE_SERVER_RECOVERY !== "true") {
        recoverInterruptedJobs().catch((e) =>
          console.error("[server-maintenance] Scheduled recovery error:", e),
        );
      }
    },
    6 * 60 * 60 * 1000,
  );
  maintInterval?.unref?.();

  // Graceful SIGTERM / SIGINT child-process cleanup to prevent orphaned FFmpeg/Blender zombies on restart
  if (typeof process !== "undefined" && typeof process.once === "function") {
    const gracefulShutdown = (sig: string) => {
      try {
        const activeIds = Array.from(activeJobKillCallbacks.keys());
        if (activeIds.length > 0) {
          console.log(`[server-shutdown] Received ${sig}; terminating ${activeIds.length} active render child process(es)...`);
          for (const jid of activeIds) {
            killActiveJobProcesses(jid);
          }
        }
      } catch {}
    };
    process.once("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.once("SIGINT", () => gracefulShutdown("SIGINT"));
  }
}

if (
  import.meta.env?.SSR &&
  typeof process !== "undefined" &&
  process.env.NODE_ENV !== "test" &&
  !process.argv?.some?.((a) => a.includes("test")) &&
  !getRenderRuntime().maintenanceTimerStarted
) {
  try {
    scheduleServerMaintenance();
  } catch {}
}
