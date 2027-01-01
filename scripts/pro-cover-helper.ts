import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";

const BG_PREPOSITIONS = new Set([
  "НА", "ЗА", "ОТ", "В", "ВЪВ", "С", "СЪС", "КЪМ", "ПРИ", "БЕЗ", "ПРЕД", "СЛЕД", "НАД", "ПОД", "МЕЖДУ", "ЧРЕЗ", "ДО", "ПО",
]);
const BG_CONJUNCTIONS = new Set(["И", "ИЛИ", "А", "НО", "ДА", "ЧЕ"]);

function splitEditorialCoverTitle(rawTitle: string): {
  leadItalic: string;
  bridgeLines: string[];
  climaxGold: string;
} {
  const clean = String(rawTitle || "")
    .replace(/^["„“”'«»\s:\-–—•✦✨📖📜]+|["„“”'«»\s:\-–—•✦✨📖📜]+$/gu, "")
    .replace(/^\s*\[[^\]]*\]\s*/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();

  if (!clean) {
    return { leadItalic: "ТАЙНАТА", bridgeLines: ["НА ИСТИНСКАТА"], climaxGold: "МЪДРОСТ" };
  }

  const words = clean.split(" ").filter(Boolean);
  if (words.length === 1) return { leadItalic: "", bridgeLines: [], climaxGold: words[0] };
  if (words.length === 2) return { leadItalic: words[0], bridgeLines: [], climaxGold: words[1] };

  let climaxStart = words.length - 1;
  const lastWord = words[words.length - 1];
  const prevWord = words[words.length - 2];
  if (words.length >= 4 && (lastWord.length <= 4 || BG_PREPOSITIONS.has(prevWord))) {
    climaxStart = words.length - 2;
  }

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
      const mid = Math.ceil(middleWords.length / 2);
      bridgeLines = [middleWords.slice(0, mid).join(" "), middleWords.slice(mid).join(" ")].filter(Boolean);
    }
  }
  return { leadItalic, bridgeLines, climaxGold };
}

const TECHNICAL_TITLE_RE =
  /^(?:вариант\s*\d+|variant\s*\d+|hyperframes|слот\s*\d+|тест|чиста\s+визия|без\s+герой|ново\s+видео)/i;

let coverFontsRegistered = false;

function ensureCoverFontsRegistered(GlobalFonts: any) {
  if (coverFontsRegistered) return;
  coverFontsRegistered = true;
  const dirs = [
    path.join(process.cwd(), "public", "fonts"),
    path.join(process.cwd(), ".output", "public", "fonts"),
  ];
  const pairs: Array<[string, string]> = [
    ["PlayfairDisplay-SemiBoldItalic.ttf", "CoverSerifItalic"],
    ["Lora-SemiBoldItalic.ttf", "CoverLoraItalic"],
    ["Montserrat-SemiBold.ttf", "CoverSansBridge"],
    ["Oswald-Bold.ttf", "CoverCondensedGold"],
    ["Montserrat-ExtraBold.ttf", "CoverDisplayBold"],
  ];
  for (const dir of dirs) {
    for (const [file, alias] of pairs) {
      const full = path.join(dir, file);
      if (fs.existsSync(full)) {
        GlobalFonts.registerFromPath(full, alias);
      }
    }
  }
}

function traceRoundedRect(ctx: any, x: number, y: number, w: number, h: number, r: number) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawRoundedRect(ctx: any, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  traceRoundedRect(ctx, x, y, w, h, r);
}

function drawTrackedCanvasText(
  ctx: any,
  text: string,
  cx: number,
  y: number,
  trackingPx: number,
  fillOrGrad: any,
  strokeStyle?: string,
  strokeWidth = 0,
) {
  const chars = Array.from(text);
  if (chars.length === 0) return;
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + trackingPx * Math.max(0, chars.length - 1);
  let x = cx - totalW / 2;
  ctx.textAlign = "left";
  for (let i = 0; i < chars.length; i++) {
    if (strokeStyle && strokeWidth > 0) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = strokeWidth;
      ctx.lineJoin = "round";
      ctx.strokeText(chars[i], x, y);
    }
    ctx.fillStyle = fillOrGrad;
    ctx.fillText(chars[i], x, y);
    x += widths[i] + trackingPx;
  }
  ctx.textAlign = "center";
}

/**
 * Resolves a clean, commanding 4-7 word Bulgarian editorial cover headline
 * matching `@orhan.islam`'s luxury 3-tier golden-olive PRO cover grid.
 * Automatically rejects technical variant titles (e.g. "Вариант 3: Чиста визия без герой")
 * and extracts the real viral hook from `scriptText` or `caption`.
 */
export function resolveEditorialProCoverHeadline(params: {
  title?: string;
  scriptText?: string;
  caption?: string;
}): string {
  const cleanText = (s?: string) =>
    String(s || "")
      .replace(/\[[^\]]+\]/g, " ")
      .replace(/#[\w\u0400-\u04FF]+/g, " ")
      .replace(/https?:\/\/\S+/g, " ")
      .replace(/[„“"'«»*•|]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  let rawTitle = cleanText(params.title);
  rawTitle = rawTitle.replace(/^вариант\s*\d+\s*[:\-–—]\s*/i, "").trim();

  const isTechnical =
    !rawTitle ||
    rawTitle.length < 6 ||
    TECHNICAL_TITLE_RE.test(rawTitle) ||
    /чиста\s+визия|без\s+герой|sabr\s*ik|svg\s*герой/i.test(rawTitle);

  let candidate = isTechnical ? "" : rawTitle;

  if (!candidate && params.scriptText) {
    const firstSentence = cleanText(params.scriptText)
      .split(/[.!?…]+/)
      .map((s) => s.trim())
      .find((s) => s.length >= 10);
    if (firstSentence) {
      candidate = firstSentence;
    }
  }

  if (!candidate && params.caption) {
    const firstCapSentence = cleanText(params.caption)
      .split(/[.!?…]+/)
      .map((s) => s.trim())
      .find((s) => s.length >= 10 && !TECHNICAL_TITLE_RE.test(s));
    if (firstCapSentence) {
      candidate = firstCapSentence;
    }
  }

  if (!candidate) candidate = "СИЛАТА НА ИСКРЕНАТА ДУА";

  const words = candidate.replace(/[?!.,;:—–-]+$/g, "").split(/\s+/).filter(Boolean);
  const compact = words.slice(0, 7).join(" ");
  return compact.toUpperCase();
}

/**
 * Generates a 1080x1920 PRO luxury editorial TikTok cover JPEG matching `@orhan.islam`'s
 * golden-olive-to-obsidian 3-tier typography & botanical olive-leaf sprig style.
 * Zero TanStack Start dependencies — runs standalone in GitHub Actions `tsx` and Node.
 */
export async function generateProCoverForSlot(params: {
  slotId: string;
  title?: string;
  scriptText?: string;
  caption?: string;
  mode?: string;
  outPath: string;
}): Promise<{ filePath: string; headline: string; sizeBytes: number }> {
  const headline = resolveEditorialProCoverHeadline({
    title: params.title,
    scriptText: params.scriptText,
    caption: params.caption,
  });

  const { createCanvas, GlobalFonts } = await import("@napi-rs/canvas");
  const sharp = (await import("sharp")).default;
  ensureCoverFontsRegistered(GlobalFonts);

  const W = 1080;
  const H = 1920;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext("2d") as any;

  // 1. Signature @orhan.islam warm golden-olive-to-obsidian background gradient
  const fallbackBg = ctx.createLinearGradient(0, 0, 0, H);
  fallbackBg.addColorStop(0, "#F4DCA8");
  fallbackBg.addColorStop(0.28, "#8A7A58");
  fallbackBg.addColorStop(0.58, "#1E291D");
  fallbackBg.addColorStop(1, "#0D130E");
  ctx.fillStyle = fallbackBg;
  ctx.fillRect(0, 0, W, H);

  // Warm upper-right golden-hour atmospheric sunlight wash
  const sunWash = ctx.createRadialGradient(W * 0.72, H * 0.14, 20, W * 0.72, H * 0.14, 780);
  sunWash.addColorStop(0, "rgba(255, 244, 206, 0.24)");
  sunWash.addColorStop(0.45, "rgba(245, 204, 125, 0.10)");
  sunWash.addColorStop(1, "rgba(245, 204, 125, 0)");
  ctx.fillStyle = sunWash;
  ctx.fillRect(0, 0, W, H);

  // 2. Inset Rounded Glass Frame (`x=48, y=52, w=984, h=1816, r=28`)
  const fx = 48;
  const fy = 52;
  const fw = W - fx * 2;
  const fh = H - fy * 2;
  const fr = 28;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  traceRoundedRect(ctx, fx, fy, fw, fh, fr);
  ctx.clip("evenodd");
  ctx.shadowColor = "rgba(0, 0, 0, 0.58)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
  drawRoundedRect(ctx, fx, fy, fw, fh, fr);
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, fx, fy, fw, fh, fr);
  ctx.clip();
  const scrim = ctx.createLinearGradient(0, fy, 0, fy + fh);
  scrim.addColorStop(0.0, "rgba(18, 14, 8, 0.02)");
  scrim.addColorStop(0.28, "rgba(12, 14, 10, 0.16)");
  scrim.addColorStop(0.44, "rgba(8, 10, 8, 0.46)");
  scrim.addColorStop(0.58, "rgba(8, 10, 8, 0.52)");
  scrim.addColorStop(0.74, "rgba(10, 12, 9, 0.28)");
  scrim.addColorStop(1.0, "rgba(8, 10, 8, 0.14)");
  ctx.fillStyle = scrim;
  ctx.fillRect(fx, fy, fw, fh);
  ctx.restore();

  // Sunlit hairline rounded frame border
  ctx.save();
  const borderGrad = ctx.createLinearGradient(0, fy, 0, fy + fh);
  borderGrad.addColorStop(0, "rgba(255, 249, 232, 0.52)");
  borderGrad.addColorStop(0.35, "rgba(236, 206, 144, 0.28)");
  borderGrad.addColorStop(0.75, "rgba(236, 206, 144, 0.20)");
  borderGrad.addColorStop(1, "rgba(255, 249, 232, 0.24)");
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, fx, fy, fw, fh, fr);
  ctx.stroke();
  ctx.restore();

  // 3. Measure & layout 3-Tier Editorial Typography
  const tiers = splitEditorialCoverTitle(headline);
  const cx = W / 2;
  const maxSafeTextW = 836;
  const serifFamily = '"CoverLoraItalic", "CoverSerifItalic", "Liberation Serif", Georgia, serif';
  const sansBridgeFamily = '"CoverSansBridge", "Liberation Sans", sans-serif';
  const climaxFamily = '"CoverCondensedGold", "CoverDisplayBold", sans-serif';

  let leadFs = 104;
  if (tiers.leadItalic) {
    ctx.font = `italic 600 ${leadFs}px ${serifFamily}`;
    while (leadFs > 58 && ctx.measureText(tiers.leadItalic).width + tiers.leadItalic.length * 2.5 > maxSafeTextW - 40) {
      leadFs -= 2;
      ctx.font = `italic 600 ${leadFs}px ${serifFamily}`;
    }
  }

  let bridgeFs = 58;
  for (const bl of tiers.bridgeLines) {
    ctx.font = `600 ${bridgeFs}px ${sansBridgeFamily}`;
    while (bridgeFs > 38 && ctx.measureText(bl).width + bl.length * 4 > maxSafeTextW - 30) {
      bridgeFs -= 2;
      ctx.font = `600 ${bridgeFs}px ${sansBridgeFamily}`;
    }
  }

  let climaxFs = 148;
  ctx.font = `700 ${climaxFs}px ${climaxFamily}`;
  while (climaxFs > 72 && ctx.measureText(tiers.climaxGold).width + tiers.climaxGold.length * 2.5 > maxSafeTextW) {
    climaxFs -= 2;
    ctx.font = `700 ${climaxFs}px ${climaxFamily}`;
  }
  while (climaxFs < 162 && ctx.measureText(tiers.climaxGold).width + tiers.climaxGold.length * 2.5 < 620) {
    climaxFs += 2;
    ctx.font = `700 ${climaxFs}px ${climaxFamily}`;
  }

  const leadBlockH = tiers.leadItalic ? leadFs * 1.05 + 18 : 0;
  const bridgeBlockH = tiers.bridgeLines.length * (bridgeFs * 1.24);
  const climaxBlockH = climaxFs * 1.04;
  const ornamentH = 74;
  const totalStackH = leadBlockH + bridgeBlockH + climaxBlockH + ornamentH;

  let cursorY = Math.round(H * 0.5 - totalStackH / 2);
  ctx.textBaseline = "alphabetic";

  if (tiers.leadItalic) {
    ctx.save();
    ctx.font = `italic 600 ${leadFs}px ${serifFamily}`;
    ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 6;
    cursorY += Math.round(leadFs * 0.88);
    drawTrackedCanvasText(ctx, tiers.leadItalic, cx, cursorY, 2.2, "#F6E2B5", "rgba(18, 12, 4, 0.32)", 1.5);
    ctx.restore();
    cursorY += 24;
  }

  for (const bLine of tiers.bridgeLines) {
    ctx.save();
    ctx.font = `600 ${bridgeFs}px ${sansBridgeFamily}`;
    ctx.shadowColor = "rgba(0, 0, 0, 0.84)";
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 5;
    cursorY += Math.round(bridgeFs * 0.96);
    drawTrackedCanvasText(ctx, bLine, cx, cursorY, 4.0, "#FFFFFF", "rgba(12, 14, 10, 0.35)", 1.4);
    ctx.restore();
    cursorY += Math.round(bridgeFs * 0.26);
  }

  ctx.save();
  ctx.font = `700 ${climaxFs}px ${climaxFamily}`;
  const climaxTopY = cursorY + 14;
  cursorY += Math.round(climaxFs * 0.94) + 12;
  const goldGrad = ctx.createLinearGradient(0, climaxTopY, 0, cursorY + 8);
  goldGrad.addColorStop(0.0, "#FFF6CE");
  goldGrad.addColorStop(0.45, "#E6BE6B");
  goldGrad.addColorStop(0.82, "#C89840");
  goldGrad.addColorStop(1.0, "#A97622");

  ctx.shadowColor = "rgba(0, 0, 0, 0.90)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 8;
  drawTrackedCanvasText(ctx, tiers.climaxGold, cx, cursorY, 2.5, goldGrad, "rgba(22, 14, 4, 0.50)", 2.2);
  ctx.restore();

  // 4. Tapering gold divider rules + delicate botanical olive-leaf sprig
  const ornY = cursorY + 58;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;

  const leftRule = ctx.createLinearGradient(cx - 345, ornY, cx - 54, ornY);
  leftRule.addColorStop(0, "rgba(236, 208, 146, 0)");
  leftRule.addColorStop(0.35, "rgba(236, 208, 146, 0.55)");
  leftRule.addColorStop(1, "rgba(246, 224, 170, 0.95)");
  ctx.fillStyle = leftRule;
  ctx.beginPath();
  ctx.moveTo(cx - 345, ornY);
  ctx.lineTo(cx - 54, ornY - 1.5);
  ctx.lineTo(cx - 54, ornY + 1.5);
  ctx.closePath();
  ctx.fill();

  const rightRule = ctx.createLinearGradient(cx + 54, ornY, cx + 345, ornY);
  rightRule.addColorStop(0, "rgba(246, 224, 170, 0.95)");
  rightRule.addColorStop(0.65, "rgba(236, 208, 146, 0.55)");
  rightRule.addColorStop(1, "rgba(236, 208, 146, 0)");
  ctx.fillStyle = rightRule;
  ctx.beginPath();
  ctx.moveTo(cx + 54, ornY - 1.5);
  ctx.lineTo(cx + 345, ornY);
  ctx.lineTo(cx + 54, ornY + 1.5);
  ctx.closePath();
  ctx.fill();

  ctx.translate(cx, ornY + 2);
  ctx.rotate(-0.46);
  ctx.strokeStyle = "#F0D699";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(-17, 15);
  ctx.quadraticCurveTo(0, 0, 17, -15);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.bezierCurveTo(-15, -3, -14, -17, -2, -14);
  ctx.bezierCurveTo(2, -6, 0, 1, -4, 4);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(4, -3);
  ctx.bezierCurveTo(16, -2, 20, 9, 8, 11);
  ctx.bezierCurveTo(3, 6, 2, 0, 4, -3);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(12, -11);
  ctx.bezierCurveTo(10, -21, 21, -23, 23, -13);
  ctx.bezierCurveTo(19, -9, 15, -9, 12, -11);
  ctx.stroke();
  ctx.restore();

  const pngBuf = canvas.toBuffer("image/png");
  const jpgBuf = await sharp(pngBuf).jpeg({ quality: 93, mozjpeg: true }).toBuffer();
  await fsp.mkdir(path.dirname(params.outPath), { recursive: true });
  await fsp.writeFile(params.outPath, jpgBuf);
  return { filePath: params.outPath, headline, sizeBytes: jpgBuf.length };
}
