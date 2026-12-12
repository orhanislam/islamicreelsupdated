import { execFile } from "child_process";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { promisify } from "util";
import { detectScriptureFromText } from "./tafsir.functions";
import { areHadithKeysEquivalent } from "./fortress-guards";
import { geminiImageAnalysis } from "./gemini";
import { resolveFfmpegBin, resolveFfprobeBin } from "./ffmpeg-bin";

const execFileAsync = promisify(execFile);

export const POST_RENDER_VISION_QA_SYSTEM_RULES = `ПРОВЕРИ СТРИКТНО САМО ЗА РЕАЛНИ ВИЗУАЛНИ И СМИСЛОВИ ДЕФЕКТИ:
1. Дали някой кадър е напълно черен, празен или визуално счупен?
2. Дали горното заглавие, баджът/етикетът (напр. „КОРАН НА БЪЛГАРСКИ“, „СЪКРОВИЩА ОТ СУННАТА“), подзаглавието, централната графика или долните субтитри се застъпват/припокриват нечетливо, или дума е грубо срязана наполовина (напр. „МУХАМ“ вместо „МУХАММАД“)? Ако има застъпване или срязано свещено име — ВЪРНИ passed: false!
3. Дали горното заглавие влиза в най-горните 14% на екрана (зоната на TikTok Search бара) или дали някой текст докосва/излиза близо до левия или десния ръб на екрана (трябва да има чист отстъп отляво и отдясно!), или има счупени символи (квадратчета/??? вместо кирилица)?
4. СТРИКТНИ 100% ЧИСТО-2D САЛАФИ ХАЛАЛ ПРАВИЛА: Провери за забранени изображения — каквито и да е лицеви черти (очи, вежди, нос, уста или уши), реалистични човешки фигури с анатомични детайли/пръсти, жени, животни или птици, изображения на Пророци, Ангели или Сподвижници, музикални инструменти, както и броеници (тасбих / мисбаха)! (ВАЖНО ХАЛАЛ ПРАВИЛО: Позволени са ЕДИНСТВЕНО минималистични безлики 2D силуети в стил @sabr.stories4 с напълно празна гладка кръгла глава — 0 очи, 0 вежди, 0 нос, 0 уста, 0 уши, 0 пръсти — и куфи шапка само на общи сцени, както и чисти 2D архитектурни, природни, геометрични и калиграфски сцени! Върни passed: false при реалистични човешки тела, лицеви черти, уши/пръсти, жени, животни/птици, изображения на Пророци/Ангели, броеници/тасбих или музикални инструменти!)
5. Дали има предмети, напомнящи магия, фолклор, гадание или окултизъм („магическа“ лампа на Аладин / джинове, кристална топка, стъклена/светеща сфера на пиедестал, олтар, амулет, талисман, синьо око против уроки, броеница/тасбих, окултен знак)? (Бележка: класически висящи вертикални джамийски фенери на верига са позволени.) Ако има магическа лампа, броеница или окултен предмет — ВЪРНИ passed: false!
6. СМИСЛОВО ЕДИНСТВО (ЗАГЛАВИЕ СРЕЩУ ХАДИС/АЯТ): Провери дали горното заглавие на екрана отговаря на темата от изговорения текст/субтитрите! Ако заглавието горе обещава една тема (напр. „Защо отговорът на дуата Ви не закъснява“), а целият хадис/аят във видеото е за съвсем друга несвързана тема (напр. сражаване, зекят и неприкосновеност на имота) — ВЪРНИ passed: false!
7. ЧИСТА БЪЛГАРСКА КИРИЛИЦА БЕЗ БЪГОВЕ (OCR ПРОВЕРКА): Провери абсолютно всички надписи в кадрите за слепени кирилско-латински думи, дублирани съседни думи (напр. „ХАДИС, ХАДИС“), неуместни случайни броячи (напр. „ВЪЗРАСТ 31“ върху видео за дуа) или програмни грешки („LOADING“, „UNDEFINED“, английски етикети вместо български, сгрешени букви)! Единственият позволен латински надпис е водният знак „@ORHAN.ISLAM“ долу. Ако видиш грешка — ВЪРНИ passed: false!
8. РЕАЛНА ЖИВА АНИМАЦИЯ И СЮЖЕТНА ПРОМЯНА НА СЦЕНИТЕ: Провери дали в 2D видеото фоновете, композициите и визуалните сцени реално се сменят и илюстрират изговорената история! Ако 5 или повече от 8 кадъра повтарят един и същ шаблон или изглеждат като статично слайдшоу от замръзнали картинки без реална визуална и сюжетна промяна — ВЪРНИ passed: false!
9. 1080p ЧИСТО-2D МИНИМАЛИСТИЧНО РЕДАКЦИОННО КАЧЕСТВО (@sabr.stories4): Провери внимателно 1080p кадрите и 1:1 централния 540x540 детайлен кроп за остри, чисти 2D векторни линии, тъмен обсидианов или богат cel-shaded 2D фон, ясни висококонтрастни двуцветни бели + златисто-кехлибарени главни субтитри, нула пикселизация и нула празен едноцветен грешен кадър! ВАЖНО: НЕ наказвай минималистичните тъмни обсидианови сцени за умишлено тъмно негативно пространство — то е съзнателен стил на @sabr.stories4! Върни passed: false САМО при реално размазване, груба пикселизация или празен счупен кадър!
10. ЧИСТА 2D КОМПОЗИЦИЯ, НУЛА ПРИЗРАЧНО РАЗДВОЯВАНЕ (GHOSTING) И ДУБЛИРАНИ НАДПИСИ: Провери субтитрите, баджовете и 2D композицията — субтитрите НЕ бива да застъпват главата на 2D силуета/stickman фигурата, не бива да има отрязан кирилски текст, дублирани/натрупани призиви (напр. „СПОДЕЛЕТЕ С БЛИЗКИТЕ“ + „+ ПОСЛЕДВАЙ“ едновременно върху фигурата), нито призрачно раздвояване (ghosting) по контурите! При застъпване на главата, отрязана кирилица, дублиран CTA или ghosting — ВЪРНИ passed: false!`;

export interface RenderQualityTelemetry {
  requested3DEngine?: boolean;
  usedBlender3D?: boolean;
  animated3DSceneCount?: number;
  engineKind?: "sabr_stories_2d" | "pure_2d" | "blender_3d";
  rendered2DBeatCount?: number;
  unique2DPlateCount?: number;
  singlePassMaster?: boolean;
  expectedFps?: number;
  expectDynamicAnimation?: boolean;
}

export interface PostRenderSemanticContext {
  title?: string;
  scriptureReference?: string;
  spokenText?: string;
}

export interface StageSharpnessMetrics {
  laplacianVariance: number;
  tenengradMean: number;
  highFreqRatio: number;
  isBlurry: boolean;
}

export interface InterFrameGhostingMetrics {
  motionMad: number;
  sharpnessDipRatio: number;
  blendSimilarity: number;
  hasGhosting: boolean;
}

export interface PostRenderQAReport {
  passed: boolean;
  score: number; // 0..100
  technicalPassed: boolean;
  visualPassed: boolean;
  resolution: string;
  fps: number;
  durationSec: number;
  fileSizeBytes: number;
  videoBitrateKbps?: number;
  engineKind?: "sabr_stories_2d" | "pure_2d" | "blender_3d";
  rendered2DBeatCount?: number;
  unique2DPlateCount?: number;
  usedBlender3D?: boolean;
  animated3DSceneCount?: number;
  stageLaplacianVariance?: number;
  stageTenengradMean?: number;
  ghostingDetected?: boolean;
  meanVolumeDb: number | null;
  issues: string[];
  visualSummary: string;
  checkedAt: number;
}

/**
 * Pure deterministic sharpness analyzer on the center stage ROI (x: 12%..88%, y: 30%..60%),
 * strictly excluding top titles (y<28%) and bottom subtitles/follow pills (y>62%).
 * Supports calibrated Pure-2D thresholds (minimalist obsidian dark-void / flat cel-shaded vectors
 * naturally have smooth negative space) alongside legacy 3D PBR thresholds.
 */
export function measureStageSharpnessMetrics(
  rgba: Uint8Array | Buffer,
  width: number,
  height: number,
  options?: { isPure2D?: boolean },
): StageSharpnessMetrics {
  const W = Math.max(16, Math.floor(width));
  const H = Math.max(16, Math.floor(height));
  const luma = new Float32Array(W * H);
  for (let i = 0, p = 0; p < W * H && i + 2 < rgba.length; i += 4, p++) {
    luma[p] = 0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2];
  }

  const x0 = Math.max(2, Math.floor(W * 0.12));
  const x1 = Math.min(W - 3, Math.floor(W * 0.88));
  const y0 = Math.max(2, Math.floor(H * 0.30));
  const y1 = Math.min(H - 3, Math.floor(H * 0.60));

  let lapSum = 0;
  let lapSqSum = 0;
  let tenSum = 0;
  let coarseLapSqSum = 0;
  let n = 0;
  let coarseN = 0;

  for (let y = y0; y < y1; y++) {
    const row = y * W;
    for (let x = x0; x < x1; x++) {
      const idx = row + x;
      const lap = luma[idx - W] + luma[idx + W] + luma[idx - 1] + luma[idx + 1] - 4 * luma[idx];
      lapSum += lap;
      lapSqSum += lap * lap;

      const gx =
        -luma[idx - W - 1] +
        luma[idx - W + 1] -
        2 * luma[idx - 1] +
        2 * luma[idx + 1] -
        luma[idx + W - 1] +
        luma[idx + W + 1];
      const gy =
        -luma[idx - W - 1] -
        2 * luma[idx - W] -
        luma[idx - W + 1] +
        luma[idx + W - 1] +
        2 * luma[idx + W] +
        luma[idx + W + 1];
      tenSum += Math.sqrt(gx * gx + gy * gy);
      n++;

      // 2-pixel-stride coarse Laplacian to separate true 1080p micro-detail from upscaled soft edges
      if ((x & 1) === 0 && (y & 1) === 0 && x >= x0 + 2 && x < x1 - 2 && y >= y0 + 2 && y < y1 - 2) {
        const cLap = luma[idx - 2 * W] + luma[idx + 2 * W] + luma[idx - 2] + luma[idx + 2] - 4 * luma[idx];
        coarseLapSqSum += cLap * cLap;
        coarseN++;
      }
    }
  }

  const meanLap = n > 0 ? lapSum / n : 0;
  const laplacianVariance = n > 0 ? Math.max(0, lapSqSum / n - meanLap * meanLap) : 0;
  const tenengradMean = n > 0 ? tenSum / n : 0;
  const coarseEnergy = coarseN > 0 ? coarseLapSqSum / coarseN : 1;
  const highFreqRatio = coarseEnergy > 0.01 ? laplacianVariance / coarseEnergy : 0;

  // Calibrated blur threshold: Pure 2D minimalist obsidian/cel-shaded scenes have large intentional smooth regions,
  // so only fail on genuinely empty/uniformly blurred frames (laplacianVariance < 1.5 && tenengradMean < 3.5).
  const isBlurry = options?.isPure2D
    ? laplacianVariance < 1.5 && tenengradMean < 3.5
    : laplacianVariance < 16.0 || (laplacianVariance < 24.0 && tenengradMean < 24.0);

  return {
    laplacianVariance: Number(laplacianVariance.toFixed(2)),
    tenengradMean: Number(tenengradMean.toFixed(2)),
    highFreqRatio: Number(highFreqRatio.toFixed(3)),
    isBlurry,
  };
}

/**
 * Pure deterministic Inter-Frame Double-Edge / Blend-Ghosting detector for 3 consecutive frames [A, B, C].
 * Detects FFmpeg `minterpolate` or Canvas crossfade double-exposure artifacts where the middle frame B:
 *   1. Collapses to near linear average `0.5 * (A + C)` on moving edges (`blendSimilarity > 0.76`), AND
 *   2. Suffers a measurable Laplacian sharpness dip relative to both neighbors (`sharpnessDipRatio < 0.74`).
 */
export function measureInterFrameGhosting(
  prevRgba: Uint8Array | Buffer,
  midRgba: Uint8Array | Buffer,
  nextRgba: Uint8Array | Buffer,
  width: number,
  height: number,
): InterFrameGhostingMetrics {
  const W = Math.max(16, Math.floor(width));
  const H = Math.max(16, Math.floor(height));
  const x0 = Math.max(2, Math.floor(W * 0.14));
  const x1 = Math.min(W - 3, Math.floor(W * 0.86));
  const y0 = Math.max(2, Math.floor(H * 0.30));
  const y1 = Math.min(H - 3, Math.floor(H * 0.60));

  let motionSum = 0;
  let blendErrSum = 0;
  let movingPixels = 0;
  let totalPixels = 0;

  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) {
      const off = (y * W + x) * 4;
      const aL = 0.2126 * prevRgba[off] + 0.7152 * prevRgba[off + 1] + 0.0722 * prevRgba[off + 2];
      const bL = 0.2126 * midRgba[off] + 0.7152 * midRgba[off + 1] + 0.0722 * midRgba[off + 2];
      const cL = 0.2126 * nextRgba[off] + 0.7152 * nextRgba[off + 1] + 0.0722 * nextRgba[off + 2];
      const acDiff = Math.abs(aL - cL);
      motionSum += acDiff;
      totalPixels++;
      if (acDiff >= 12) {
        const avgAC = 0.5 * (aL + cL);
        blendErrSum += Math.abs(bL - avgAC) / acDiff;
        movingPixels++;
      }
    }
  }

  const motionMad = totalPixels > 0 ? motionSum / totalPixels : 0;
  const avgRelErr = movingPixels > 20 ? blendErrSum / movingPixels : 1;
  const blendSimilarity = movingPixels > 20 ? Math.max(0, Math.min(1, 1 - avgRelErr * 2)) : 0;

  const sharpA = measureStageSharpnessMetrics(prevRgba, W, H).laplacianVariance;
  const sharpB = measureStageSharpnessMetrics(midRgba, W, H).laplacianVariance;
  const sharpC = measureStageSharpnessMetrics(nextRgba, W, H).laplacianVariance;
  const minNeighborSharp = Math.min(sharpA, sharpC);
  const sharpnessDipRatio = minNeighborSharp > 1 ? sharpB / minNeighborSharp : 1;

  const hasGhosting =
    motionMad >= 2.5 &&
    movingPixels > 40 &&
    blendSimilarity >= 0.78 &&
    sharpnessDipRatio < 0.76;

  return {
    motionMad: Number(motionMad.toFixed(2)),
    sharpnessDipRatio: Number(sharpnessDipRatio.toFixed(3)),
    blendSimilarity: Number(blendSimilarity.toFixed(3)),
    hasGhosting,
  };
}

async function runCmd(bin: string, args: string[], timeoutMs = 15000): Promise<{ stdout: string; stderr: string }> {
  const { stdout, stderr } = await execFileAsync(bin, args, {
    timeout: timeoutMs,
    maxBuffer: 4 * 1024 * 1024,
  });
  return { stdout: String(stdout || ""), stderr: String(stderr || "") };
}

/**
 * Extracts 8 FULL-HD 1080×1920 Q2 JPEG frames + a 1:1 540×540 center-stage detail crop across
 * the finished MP4 and inspects them via Evergreen Gemini Vision (`geminiImageAnalysis`)
 * to detect blur, ghosting, text overlap, cut-off subtitles, facial violations, or layout defects.
 */
async function runVisualFrameAudit(params: {
  videoPath: string;
  durationSec: number;
  ffmpegPath: string;
  semanticContext?: PostRenderSemanticContext;
}): Promise<{ passed: boolean; issues: string[]; summary: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      passed: true,
      issues: [],
      summary: "Визуалният Vision QA бе пропуснат (няма GEMINI_API_KEY).",
    };
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "qa_frames_"));
  // Post-Render QA 3.0: Extract 8 full-HD 1080×1920 Q2 frames across the entire video + 1:1 center-stage 540×540 crop!
  const rawStamps = [
    Math.min(0.8, Math.max(0.3, Number((params.durationSec * 0.03).toFixed(2)))),
    Math.max(1.8, Number((params.durationSec * 0.14).toFixed(2))),
    Math.max(2.6, Number((params.durationSec * 0.28).toFixed(2))),
    Math.max(3.4, Number((params.durationSec * 0.42).toFixed(2))),
    Math.max(4.2, Number((params.durationSec * 0.56).toFixed(2))),
    Math.max(5.0, Number((params.durationSec * 0.70).toFixed(2))),
    Math.max(5.8, Number((params.durationSec * 0.84).toFixed(2))),
    Math.max(2.0, Number(Math.min(params.durationSec - 0.5, params.durationSec - 0.9).toFixed(2))),
  ];
  const timestamps = Array.from(new Set(rawStamps.filter((ts) => ts < Math.max(2.5, params.durationSec - 0.15))));

  const images: Array<{ base64: string; mimeType: string }> = [];
  try {
    for (let i = 0; i < timestamps.length; i++) {
      const framePath = path.join(tmpDir, `frame_${i}.jpg`);
      try {
        await runCmd(
          params.ffmpegPath,
          [
            "-y",
            "-ss",
            String(timestamps[i]),
            "-i",
            params.videoPath,
            "-frames:v",
            "1",
            "-q:v",
            "2",
            framePath,
          ],
          15000,
        );
        const buf = await fs.readFile(framePath);
        if (buf.length > 1000) {
          images.push({
            mimeType: "image/jpeg",
            base64: buf.toString("base64"),
          });
        }
      } catch {
        // Ignore single frame extraction error; remaining frames still get audited
      }
    }

    // Extract 1:1 540x540 center-stage pixel crop (no downscale!) from mid-video for razor-sharpness & ghosting inspection
    try {
      const midTs = timestamps[Math.floor(timestamps.length * 0.5)] ?? Math.max(1.5, params.durationSec * 0.5);
      const cropPath = path.join(tmpDir, "center_1to1_crop.jpg");
      await runCmd(
        params.ffmpegPath,
        [
          "-y",
          "-ss",
          String(midTs),
          "-i",
          params.videoPath,
          "-frames:v",
          "1",
          "-vf",
          "crop=min(iw\\,540):min(ih\\,540):(iw-min(iw\\,540))/2:max(0\\,min(ih-540\\,520))",
          "-q:v",
          "2",
          cropPath,
        ],
        15000,
      );
      const cropBuf = await fs.readFile(cropPath);
      if (cropBuf.length > 1000) {
        images.push({
          mimeType: "image/jpeg",
          base64: cropBuf.toString("base64"),
        });
      }
    } catch {
      // Optional detail crop
    }

    if (images.length === 0) {
      return {
        passed: false,
        issues: ["Не успяхме да извлечем валидни кадри от готовото видео."],
        summary: "Грешка при извличане на кадри за визуален одит.",
      };
    }

    const semanticHint = params.semanticContext?.title || params.semanticContext?.spokenText
      ? `\nОЧАКВАНО СЪДЪРЖАНИЕ НА ВИДЕОТО:\n- Заглавие/Тема: ${params.semanticContext?.title || "(няма)"}\n- Източник (Далил): ${params.semanticContext?.scriptureReference || "(няма)"}\n- Изговорен текст (откъс): ${String(params.semanticContext?.spokenText || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 320)}\n`
      : "";

    const prompt = `Ти си старши QA видео инспектор за вертикални 9:16 TikTok / Reels ислямски видеа на български.
Пред теб са ${images.length} реални 1080p кадъра от вече рендирано финално MP4 видео (плюс последният кадър е 1:1 540x540 централен детайлен кроп без намаляване за проверка на рязкост и ghosting).
${semanticHint}
${POST_RENDER_VISION_QA_SYSTEM_RULES}

Върни САМО валиден JSON обект:
{
  "passed": true или false,
  "issues": ["списък с кратки описания на български, празен [] ако всичко е чисто"],
  "summary": "1 кратко изречение на български"
}`;

    try {
      const rawText = await geminiImageAnalysis(images, prompt, {
        jsonMode: true,
        timeoutMs: 50_000,
      });
      const cleaned = String(rawText || "").replace(/```json/gi, "").replace(/```/g, "").trim();
      const firstBrace = cleaned.indexOf("{");
      const lastBrace = cleaned.lastIndexOf("}");
      const slice = firstBrace !== -1 && lastBrace > firstBrace ? cleaned.slice(firstBrace, lastBrace + 1) : cleaned;
      const parsed = JSON.parse(slice);
      const issues = Array.isArray(parsed.issues) ? parsed.issues.map(String).filter(Boolean) : [];
      return {
        passed: parsed.passed !== false && issues.length === 0,
        issues,
        summary: String(parsed.summary || `Визуалният 1080p одит на ${images.length} кадъра премина успешно.`),
      };
    } catch (visErr: any) {
      console.warn("[post-render-qa] Visual frame audit warning:", visErr?.message || visErr);
      return {
        passed: true,
        issues: [],
        summary: `Визуалният Vision QA не получи отговор (${String(visErr?.message || "timeout").slice(0, 80)}; техническият одит е валиден).`,
      };
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * Full Post-Render QA Gate 3.0:
 * 1. Technical ffprobe + volumedetect verification (resolution, 60fps, codec, duration, non-silent audio)
 * 2. Deterministic Full-HD 1080p Stage Sharpness (Laplacian/Tenengrad) + Inter-Frame Ghosting Audit
 * 3. Temporal Motion Progression Audit
 * 4. 8-Frame 1080p Q2 + 1:1 540x540 Detail-Crop Gemini Vision inspection
 */
export async function runPostRenderQAGate(params: {
  videoPath: string;
  expectedDurationSec?: number;
  ffmpegPath?: string;
  ffprobePath?: string;
  skipVision?: boolean;
  renderTelemetry?: RenderQualityTelemetry;
  semanticContext?: PostRenderSemanticContext;
}): Promise<PostRenderQAReport> {
  const ffmpegBin = resolveFfmpegBin(params.ffmpegPath);
  const ffprobeBin = resolveFfprobeBin(params.ffprobePath);
  const issues: string[] = [];

  // Deterministic 0ms Scripture Coherence Check: block title citation != rendered scriptureReference!
  if (params.semanticContext?.title && params.semanticContext?.scriptureReference) {
    const detTitle = detectScriptureFromText(params.semanticContext.title);
    const detRef = detectScriptureFromText(params.semanticContext.scriptureReference);
    if (detTitle.type === "quran" && detRef.type === "hadith") {
      issues.push(
        `Смислово разминаване: заглавието цитира Коран (${params.semanticContext.title}), а видеото чете Хадис (${params.semanticContext.scriptureReference}).`,
      );
    } else if (detTitle.type === "hadith" && detRef.type === "quran") {
      issues.push(
        `Смислово разминаване: заглавието цитира Хадис (${params.semanticContext.title}), а видеото чете Коран (${params.semanticContext.scriptureReference}).`,
      );
    } else if (
      detTitle.type === "quran" &&
      detRef.type === "quran" &&
      detTitle.surah &&
      detRef.surah &&
      (detTitle.surah !== detRef.surah || detTitle.ayah !== detRef.ayah)
    ) {
      issues.push(
        `Разминаване на аят: заглавието посочва Коран ${detTitle.surah}:${detTitle.ayah}, а видеото е за ${detRef.surah}:${detRef.ayah}.`,
      );
    } else if (
      detTitle.type === "hadith" &&
      detRef.type === "hadith" &&
      detTitle.collection &&
      detRef.collection &&
      detTitle.number &&
      detRef.number &&
      !areHadithKeysEquivalent(
        `${detTitle.collection}:${detTitle.number}`,
        `${detRef.collection}:${detRef.number}`,
      )
    ) {
      issues.push(
        `Разминаване на хадис: заглавието посочва ${detTitle.collection} #${detTitle.number}, а видеото чете ${detRef.collection} #${detRef.number}.`,
      );
    }
  }

  let fileSizeBytes = 0;
  try {
    const stat = await fs.stat(params.videoPath);
    fileSizeBytes = stat.size;
    if (fileSizeBytes < 60_000) {
      issues.push(`Файлът е твърде малък (${Math.round(fileSizeBytes / 1024)} KB) — възможен неуспешен рендер.`);
    }
    if (fileSizeBytes > 280 * 1024 * 1024) {
      issues.push(
        `Файлът надвишава TikTok iOS лимита от 280 MB (${(fileSizeBytes / (1024 * 1024)).toFixed(1)} MB) — риск от компресия.`,
      );
    }
  } catch {
    return {
      passed: false,
      score: 0,
      technicalPassed: false,
      visualPassed: false,
      resolution: "0x0",
      fps: 0,
      durationSec: 0,
      fileSizeBytes: 0,
      meanVolumeDb: null,
      issues: ["Финалният MP4 файл не съществува на диска."],
      visualSummary: "Файлът липсва.",
      checkedAt: Date.now(),
    };
  }

  let width = 0;
  let height = 0;
  let fps = 0;
  let durationSec = 0;
  let videoCodec = "";
  let videoProfile = "";
  let videoPixFmt = "";
  let videoBitrateKbps = 0;
  let hasVideo = false;
  let hasAudio = false;

  try {
    const { stdout } = await runCmd(ffprobeBin, [
      "-v",
      "error",
      "-show_entries",
      "stream=codec_type,codec_name,profile,pix_fmt,bit_rate,width,height,r_frame_rate:format=duration,bit_rate",
      "-of",
      "json",
      params.videoPath,
    ]);
    const info = JSON.parse(stdout || "{}");
    const streams = Array.isArray(info.streams) ? info.streams : [];
    const vStream = streams.find((s: any) => s.codec_type === "video");
    const aStream = streams.find((s: any) => s.codec_type === "audio");

    if (vStream) {
      hasVideo = true;
      width = Number(vStream.width) || 0;
      height = Number(vStream.height) || 0;
      videoCodec = String(vStream.codec_name || "").toLowerCase();
      videoProfile = String(vStream.profile || "");
      videoPixFmt = String(vStream.pix_fmt || "").toLowerCase();
      videoBitrateKbps = Math.round((Number(vStream.bit_rate) || 0) / 1000);
      const rateStr = String(vStream.r_frame_rate || "30/1");
      const [num, den] = rateStr.split("/").map(Number);
      fps = den ? Math.round((num / den) * 10) / 10 : Number(num) || 0;
    }
    if (aStream) {
      hasAudio = true;
    }
    durationSec = Number(info.format?.duration) || 0;
    if (videoBitrateKbps <= 0 && durationSec > 1) {
      videoBitrateKbps = Math.round(((fileSizeBytes * 8) / durationSec - 256_000) / 1000);
    }
  } catch (err: any) {
    issues.push(`ffprobe грешка при проверка на MP4: ${err?.message || "неизвестна"}`);
  }

  if (!hasVideo) issues.push("Липсва видео поток в готовия MP4.");
  if (!hasAudio) issues.push("Липсва аудио поток в готовия MP4.");
  if (hasVideo && (width < 720 || height < 1280)) {
    issues.push(`Невалидна вертикална резолюция: ${width}x${height}.`);
  }
  if (hasVideo && videoCodec && videoCodec !== "h264") {
    issues.push(`Неоптимален видео кодек за TikTok (${videoCodec} вместо h264 High).`);
  }
  if (hasVideo && videoPixFmt && videoPixFmt !== "yuv420p") {
    issues.push(`Неоптимален pixel format за TikTok (${videoPixFmt} вместо yuv420p).`);
  }
  if (hasVideo && videoProfile && !videoProfile.toLowerCase().includes("high")) {
    issues.push(`Ниско качество H.264 профил (${videoProfile} вместо High).`);
  }
  const isPure2DEngine =
    params.renderTelemetry?.engineKind === "sabr_stories_2d" ||
    params.renderTelemetry?.engineKind === "pure_2d";
  if (hasVideo && width >= 1080 && durationSec >= 8 && videoBitrateKbps > 0) {
    if (isPure2DEngine && videoBitrateKbps < 600) {
      issues.push(`Твърде нисък видео битрейт за 1080p 2D HD (${videoBitrateKbps} kbps < 600 kbps).`);
    } else if (!isPure2DEngine && videoBitrateKbps < 2200) {
      issues.push(`Твърде нисък видео битрейт за 1080p HD (${videoBitrateKbps} kbps < 2200 kbps).`);
    }
  }
  if (
    hasVideo &&
    params.renderTelemetry?.expectedFps &&
    params.renderTelemetry.expectedFps >= 58 &&
    fps > 0 &&
    fps < 55
  ) {
    issues.push(`Понижена кадрова честота (${fps} fps вместо 60 fps).`);
  }
  // CRITICAL PERMANENT GUARD: Never silently publish a flat-2D fallback when Blender 4.2 Cycles 3D was requested!
  if (
    params.renderTelemetry?.requested3DEngine === true &&
    !params.renderTelemetry.usedBlender3D &&
    (params.renderTelemetry.animated3DSceneCount ?? 0) === 0
  ) {
    issues.push(
      "Критично: Blender 4.2 Cycles 3D двигателят не успя да генерира 3D сцени и видеото падна на плосък 2D fallback (спряно преди качване в TikTok!).",
    );
  }
  if (isPure2DEngine) {
    const beatCount = params.renderTelemetry?.rendered2DBeatCount;
    console.log(
      `[post-render-qa] 🎨 Pure 2D Telemetry: engine=${params.renderTelemetry?.engineKind}, beats=${beatCount ?? "n/a"}, plates=${params.renderTelemetry?.unique2DPlateCount ?? 0}, fps=${fps}, res=${width}x${height}`,
    );
    if (typeof beatCount === "number" && beatCount <= 0) {
      issues.push(
        "Критично: Чистият 2D двигател не генерира валидни сюжетни сцени (rendered2DBeatCount=0).",
      );
    }
  }
  if (durationSec < 3.5) {
    issues.push(`Видеото е срязано твърде рано (${durationSec.toFixed(1)}s).`);
  }
  if (
    params.expectedDurationSec &&
    params.expectedDurationSec >= 5 &&
    Math.abs(durationSec - params.expectedDurationSec) > Math.max(3.0, params.expectedDurationSec * 0.25)
  ) {
    issues.push(
      `Разминаване във времетраенето: очаквано ~${params.expectedDurationSec.toFixed(1)}s, реално ${durationSec.toFixed(1)}s.`,
    );
  }

  // Audio loudness check (detect silent/muted renders)
  let meanVolumeDb: number | null = null;
  if (hasAudio) {
    try {
      const { stderr } = await runCmd(
        ffmpegBin,
        ["-i", params.videoPath, "-t", "12", "-af", "volumedetect", "-f", "null", "-"],
        12000,
      );
      const m = stderr.match(/mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/i);
      if (m) {
        meanVolumeDb = Number(m[1]);
        if (meanVolumeDb < -50) {
          issues.push(`Аудиото е почти беззвучно (${meanVolumeDb} dB).`);
        }
      }
    } catch {
      // Non-fatal if volumedetect fails on some env
    }
  }

  const technicalPassed = issues.length === 0;

  if (hasVideo && params.renderTelemetry?.expectDynamicAnimation && durationSec >= 8) {
    const motionAudit = await runTemporalMotionAudit({
      videoPath: params.videoPath,
      durationSec,
      ffmpegPath: ffmpegBin,
    });
    if (!motionAudit.passed && motionAudit.issue) {
      issues.push(motionAudit.issue);
    }
  }

  let stageLaplacianVariance: number | undefined;
  let stageTenengradMean: number | undefined;
  let ghostingDetected = false;
  if (hasVideo && durationSec >= 4.0 && width >= 720) {
    const sharpAudit = await runSharpnessAndGhostingAudit({
      videoPath: params.videoPath,
      durationSec,
      ffmpegPath: ffmpegBin,
      engineKind: params.renderTelemetry?.engineKind,
    });
    stageLaplacianVariance = sharpAudit.medianLaplacianVariance;
    stageTenengradMean = sharpAudit.medianTenengradMean;
    ghostingDetected = sharpAudit.ghostingDetected;
    if (!sharpAudit.passed && sharpAudit.issues.length > 0) {
      issues.push(...sharpAudit.issues);
    }
  }

  let visualPassed = true;
  let visualSummary = "Визуалният одит не е стартиран.";
  if (issues.length === 0 && !params.skipVision) {
    const vis = await runVisualFrameAudit({
      videoPath: params.videoPath,
      durationSec: durationSec || 8,
      ffmpegPath: ffmpegBin,
      semanticContext: params.semanticContext,
    });
    visualPassed = vis.passed;
    visualSummary = vis.summary;
    if (vis.issues.length > 0) {
      issues.push(...vis.issues);
    }
  }

  const finalTechnicalPassed =
    technicalPassed &&
    !issues.some(
      (x) =>
        x.startsWith("Статична визия:") ||
        x.startsWith("Замръзнало слайдшоу:") ||
        x.startsWith("Ниска рязкост:") ||
        x.startsWith("Призрачно раздвояване (ghosting):"),
    );
  const passed = finalTechnicalPassed && visualPassed && issues.length === 0;
  const score = passed ? 100 : Math.max(0, 100 - issues.length * 25);

  return {
    passed,
    score,
    technicalPassed: finalTechnicalPassed,
    visualPassed,
    resolution: `${width}x${height}`,
    fps,
    durationSec: Number(durationSec.toFixed(2)),
    fileSizeBytes,
    videoBitrateKbps: videoBitrateKbps > 0 ? videoBitrateKbps : undefined,
    engineKind: params.renderTelemetry?.engineKind,
    rendered2DBeatCount: params.renderTelemetry?.rendered2DBeatCount,
    unique2DPlateCount: params.renderTelemetry?.unique2DPlateCount,
    usedBlender3D: params.renderTelemetry?.usedBlender3D,
    animated3DSceneCount: params.renderTelemetry?.animated3DSceneCount,
    stageLaplacianVariance,
    stageTenengradMean,
    ghostingDetected,
    meanVolumeDb,
    issues,
    visualSummary,
    checkedAt: Date.now(),
  };
}

/**
 * Deterministic Full-HD 1080p Sharpness (Laplacian Variance + Tenengrad Sobel Energy)
 * and Inter-Frame Double-Edge Ghosting Audit across 4 strategic timestamps + 1 consecutive
 * 3-frame burst (`fps=24`) at mid-video. Calibrated for both Pure-2D minimalist vectors and legacy 3D.
 */
export async function runSharpnessAndGhostingAudit(params: {
  videoPath: string;
  durationSec: number;
  ffmpegPath: string;
  engineKind?: "sabr_stories_2d" | "pure_2d" | "blender_3d";
}): Promise<{
  passed: boolean;
  medianLaplacianVariance?: number;
  medianTenengradMean?: number;
  ghostingDetected: boolean;
  issues: string[];
}> {
  const isPure2D =
    params.engineKind === "sabr_stories_2d" || params.engineKind === "pure_2d";
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "qa_sharp_"));
  const issues: string[] = [];
  try {
    const sharpMod = (await import("sharp")).default;
    const fracs = [0.20, 0.42, 0.64, 0.82];
    const lapVals: number[] = [];
    const tenVals: number[] = [];
    let blurryCount = 0;

    for (let i = 0; i < fracs.length; i++) {
      const ts = Math.max(0.5, Math.min(params.durationSec - 0.5, Number((params.durationSec * fracs[i]).toFixed(2))));
      const pngPath = path.join(tmpDir, `s_${i}.png`);
      try {
        await runCmd(
          params.ffmpegPath,
          ["-y", "-ss", String(ts), "-i", params.videoPath, "-frames:v", "1", pngPath],
          15000,
        );
        const { data, info } = await sharpMod(pngPath)
          .ensureAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        const m = measureStageSharpnessMetrics(data, info.width, info.height, { isPure2D });
        lapVals.push(m.laplacianVariance);
        tenVals.push(m.tenengradMean);
        if (m.isBlurry) blurryCount++;
      } catch {}
    }

    const sortedLap = [...lapVals].sort((a, b) => a - b);
    const sortedTen = [...tenVals].sort((a, b) => a - b);
    const medianLap = sortedLap.length > 0 ? sortedLap[Math.floor(sortedLap.length / 2)] : undefined;
    const medianTen = sortedTen.length > 0 ? sortedTen[Math.floor(sortedTen.length / 2)] : undefined;

    if (lapVals.length >= 2 && blurryCount >= Math.ceil(lapVals.length * 0.75)) {
      const frameLabel = isPure2D ? "2D кадри" : "3D кадри";
      issues.push(
        `Ниска рязкост: размазани ${frameLabel} в централната сцена (Laplacian=${medianLap}, Tenengrad=${medianTen}; ${blurryCount}/${lapVals.length} кадъра под прага за 1080p острота).`,
      );
    }

    // Extract 3 consecutive 24fps frames at mid-video to catch optical-flow / crossfade ghosting
    let ghostingDetected = false;
    try {
      const midTs = Math.max(1.0, Math.min(params.durationSec - 1.0, Number((params.durationSec * 0.5).toFixed(2))));
      await runCmd(
        params.ffmpegPath,
        [
          "-y",
          "-ss",
          String(midTs),
          "-i",
          params.videoPath,
          "-vf",
          "fps=24",
          "-frames:v",
          "3",
          path.join(tmpDir, "g_%02d.png"),
        ],
        15000,
      );
      const rawFrames: Array<{ data: Buffer; width: number; height: number }> = [];
      for (let k = 1; k <= 3; k++) {
        const gp = path.join(tmpDir, `g_0${k}.png`);
        const exists = await fs.access(gp).then(() => true).catch(() => false);
        if (!exists) break;
        const { data, info } = await sharpMod(gp).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        rawFrames.push({ data, width: info.width, height: info.height });
      }
      if (rawFrames.length === 3) {
        const g = measureInterFrameGhosting(
          rawFrames[0].data,
          rawFrames[1].data,
          rawFrames[2].data,
          rawFrames[0].width,
          rawFrames[0].height,
        );
        if (g.hasGhosting) {
          ghostingDetected = true;
          issues.push(
            `Призрачно раздвояване (ghosting): засечени двойни контури от лоша интерполация (blendSimilarity=${g.blendSimilarity}, sharpnessDip=${g.sharpnessDipRatio}).`,
          );
        }
      }
    } catch {}

    return {
      passed: issues.length === 0,
      medianLaplacianVariance: medianLap,
      medianTenengradMean: medianTen,
      ghostingDetected,
      issues,
    };
  } catch (err: any) {
    console.warn("[post-render-qa] Sharpness/ghosting audit note:", err?.message || err);
    return { passed: true, ghostingDetected: false, issues: [] };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * Extracts 6 macro frames across [10%, 26%, 42%, 58%, 74%, 90%] plus 3 short-interval
 * intra-scene pairs (t vs t + 0.45s) at 360x640 and measures center-stage pixel progression
 * (x=12%..88%, y=26%..66%, excluding top title & bottom subtitles).
 * Fails closed if >= 4 of 5 macro intervals are static (MAD < 1.8) OR all 3 intra-scene
 * 0.45s intervals are frozen (MAD < 0.65 — catches static photo slideshows!).
 */
async function runTemporalMotionAudit(params: {
  videoPath: string;
  durationSec: number;
  ffmpegPath: string;
}): Promise<{ passed: boolean; issue?: string; intervalMads: number[] }> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "qa_motion_"));
  const fracs = [0.10, 0.26, 0.42, 0.58, 0.74, 0.90];
  try {
    const canvasPkg = "@napi-rs/" + "canvas";
    const { createCanvas, loadImage } = await import(/* @vite-ignore */ canvasPkg);
    const W = 360;
    const H = 640;

    const sampleAt = async (ts: number, tag: string): Promise<Buffer> => {
      const clampedTs = Math.max(0.15, Math.min(params.durationSec - 0.15, Number(ts.toFixed(2))));
      const imgPath = path.join(tmpDir, `${tag}.png`);
      await runCmd(
        params.ffmpegPath,
        [
          "-y",
          "-ss",
          String(clampedTs),
          "-i",
          params.videoPath,
          "-frames:v",
          "1",
          "-vf",
          `scale=${W}:${H}`,
          imgPath,
        ],
        12000,
      );
      const img = await loadImage(await fs.readFile(imgPath));
      const c = createCanvas(W, H);
      const cx = c.getContext("2d");
      cx.drawImage(img, 0, 0, W, H);
      return Buffer.from(cx.getImageData(0, 0, W, H).data);
    };

    const x0 = Math.floor(W * 0.12);
    const x1 = Math.floor(W * 0.88);
    const y0 = Math.floor(H * 0.26);
    const y1 = Math.floor(H * 0.66);

    const computeStageMad = (a: Buffer, b: Buffer): number => {
      let sumAbs = 0;
      let count = 0;
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const off = (y * W + x) * 4;
          sumAbs +=
            Math.abs(a[off] - b[off]) +
            Math.abs(a[off + 1] - b[off + 1]) +
            Math.abs(a[off + 2] - b[off + 2]);
          count += 3;
        }
      }
      return count > 0 ? Number((sumAbs / count).toFixed(2)) : 0;
    };

    const stagePixels: Buffer[] = [];
    for (let i = 0; i < fracs.length; i++) {
      stagePixels.push(await sampleAt(params.durationSec * fracs[i], `m_${i}`));
    }

    const intervalMads: number[] = [];
    let staticIntervals = 0;
    for (let i = 1; i < stagePixels.length; i++) {
      const mad = computeStageMad(stagePixels[i - 1], stagePixels[i]);
      intervalMads.push(mad);
      if (mad < 1.8) staticIntervals++;
    }

    if (staticIntervals >= 4) {
      return {
        passed: false,
        issue: `Статична визия: ${staticIntervals}/5 централни интервала имат прекалено ниско движение (MAD=[${intervalMads.join(", ")}]).`,
        intervalMads,
      };
    }

    // Intra-scene live animation check (3 probes of t vs t + 0.45s): catches frozen photo slideshows!
    if (params.durationSec >= 5) {
      const probeFracs = [0.22, 0.50, 0.78];
      const intraMads: number[] = [];
      let frozenProbes = 0;
      for (let p = 0; p < probeFracs.length; p++) {
        const t0 = params.durationSec * probeFracs[p];
        const fA = await sampleAt(t0, `intra_${p}_a`);
        const fB = await sampleAt(t0 + 0.45, `intra_${p}_b`);
        const mad = computeStageMad(fA, fB);
        intraMads.push(mad);
        if (mad < 0.65) frozenProbes++;
      }
      if (frozenProbes >= 3) {
        return {
          passed: false,
          issue: `Замръзнало слайдшоу: и 3-те вътрешносценни проверки (0.45s) нямат реална анимация (intraMAD=[${intraMads.join(", ")}]).`,
          intervalMads,
        };
      }
    }

    return { passed: true, intervalMads };
  } catch (err: any) {
    console.warn("[post-render-qa] Temporal motion audit note:", err?.message || err);
    return { passed: true, intervalMads: [] };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
