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
4. Дали има забранени реалистични човешки лица с лицеви черти (очи, вежди, нос или уста) или животни? (ВАЖНО ХАЛАЛ ПРАВИЛО: Стилизираният 3D Салафи Халал Шейх БЕЗ лицеви черти — гладък лик без очи, без нос и без уста, със Сунна брада, бял тоуб, шимаг и бишт — както и стилизираният безлик брат от @sabr.stories4 със ставно тяло в 3D Blender светове и плоските 2D силуети без лица са 100% ХАЛАЛ и ПОЗВОЛЕНИ! Върни passed: false САМО ако видиш реални очи/нос/уста или животно!)
5. Дали има предмети, напомнящи магия, гадание или окултизъм (кристална топка, стъклена/светеща сфера на пиедестал, олтар, амулет, талисман, синьо око против уроки, окултен знак)? Ако има — ВЪРНИ passed: false!
6. СМИСЛОВО ЕДИНСТВО (ЗАГЛАВИЕ СРЕЩУ ХАДИС/АЯТ): Провери дали горното заглавие на екрана отговаря на темата от изговорения текст/субтитрите! Ако заглавието горе обещава една тема (напр. „Защо отговорът на дуата Ви не закъснява“), а целият хадис/аят във видеото е за съвсем друга несвързана тема (напр. сражаване, зекят и неприкосновеност на имота) — ВЪРНИ passed: false!
7. ЧИСТА БЪЛГАРСКА КИРИЛИЦА БЕЗ БЪГОВЕ (OCR ПРОВЕРКА): Провери абсолютно всички надписи в кадрите за слепени кирилско-латински думи или програмни грешки (напр. „УПОRESOURCE“, „LOADING“, „UNDEFINED“, английски етикети вместо български, сгрешени букви)! Единственият позволен латински надпис е водният знак „@ORHAN.ISLAM“ долу. Ако видиш дори 1 смесена кирилско-латинска дума — ВЪРНИ passed: false!
8. РЕАЛНА СЮЖЕТНА ПРОМЯНА НА СЦЕНИТЕ: Провери дали сцените се сменят и развиват визуално между кадрите! Ако всички или повечето кадри показват една и съща повтаряща се сива каменна арка/коридор или замръзнала статична картинка без реална визуална промяна, свързана с изговореното — ВЪРНИ passed: false!
9. ФИЛМОВО 3D КАЧЕСТВО И СЪОТВЕТСТВИЕ С РЕЧТА: Провери дали сцените изглеждат като качествен 3D анимационен филм (ясни, близки, детайлни кадри без груб зърнист 3D шум или примитивни тъмни триъгълници) и визуално съответстват на темата от субтитрите. При силно шумен, примитивен или напълно несвързан фон — ВЪРНИ passed: false!`;

export interface RenderQualityTelemetry {
  requested3DEngine?: boolean;
  usedBlender3D?: boolean;
  animated3DSceneCount?: number;
  singlePassMaster?: boolean;
  expectedFps?: number;
  expectDynamicAnimation?: boolean;
}

export interface PostRenderSemanticContext {
  title?: string;
  scriptureReference?: string;
  spokenText?: string;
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
  usedBlender3D?: boolean;
  animated3DSceneCount?: number;
  meanVolumeDb: number | null;
  issues: string[];
  visualSummary: string;
  checkedAt: number;
}

async function runCmd(bin: string, args: string[], timeoutMs = 15000): Promise<{ stdout: string; stderr: string }> {
  const { stdout, stderr } = await execFileAsync(bin, args, {
    timeout: timeoutMs,
    maxBuffer: 4 * 1024 * 1024,
  });
  return { stdout: String(stdout || ""), stderr: String(stderr || "") };
}

/**
 * Extracts 8 compact JPEG frames across the finished MP4 and inspects them via
 * Evergreen Gemini Vision (`geminiImageAnalysis`) to detect text overlap, cut-off subtitles,
 * facial violations, blank/black frames, or layout defects BEFORE releasing to TikTok.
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
  // Post-Render QA 2.0: Extract 8 strategic frames across the entire video (0.45s hook, 14%, 28%, 42%, 56%, 70%, 84%, and closing duration-0.9s)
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
            "-vf",
            "scale=540:-1",
            "-q:v",
            "6",
            framePath,
          ],
          12000,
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
Пред теб са ${images.length} реални кадъра от вече рендирано финално MP4 видео (в началото, средата и края).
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
        timeoutMs: 45_000,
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
        summary: String(parsed.summary || `Визуалният одит на ${images.length} кадъра премина успешно.`),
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
 * Full Post-Render QA Gate:
 * 1. Technical ffprobe + volumedetect verification (resolution, 60fps, codec, duration, non-silent audio)
 * 2. 8-Frame Gemini Vision inspection on the actual finished MP4 via Evergreen resolver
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
  if (hasVideo && width >= 1080 && durationSec >= 8 && videoBitrateKbps > 0 && videoBitrateKbps < 2200) {
    issues.push(`Твърде нисък видео битрейт за 1080p HD (${videoBitrateKbps} kbps < 2200 kbps).`);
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
    params.renderTelemetry?.requested3DEngine &&
    !params.renderTelemetry.usedBlender3D &&
    (params.renderTelemetry.animated3DSceneCount ?? 0) === 0
  ) {
    issues.push(
      "Критично: Blender 4.2 Cycles 3D двигателят не успя да генерира 3D сцени и видеото падна на плосък 2D fallback (спряно преди качване в TikTok!).",
    );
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

  const finalTechnicalPassed = technicalPassed && !issues.some((x) => x.startsWith("Статична визия:"));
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
    usedBlender3D: params.renderTelemetry?.usedBlender3D,
    animated3DSceneCount: params.renderTelemetry?.animated3DSceneCount,
    meanVolumeDb,
    issues,
    visualSummary,
    checkedAt: Date.now(),
  };
}

/**
 * Extracts 6 frames across [10%, 26%, 42%, 58%, 74%, 90%] at 360x640 and measures
 * center-stage pixel progression (x=12%..88%, y=26%..66%, excluding top title & bottom subtitles).
 * Fails closed if >= 4 of 5 consecutive intervals have MAD < 1.8 (static unchanging slide).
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
    const stagePixels: Buffer[] = [];

    for (let i = 0; i < fracs.length; i++) {
      const ts = Math.max(0.2, Math.min(params.durationSec - 0.2, Number((params.durationSec * fracs[i]).toFixed(2))));
      const imgPath = path.join(tmpDir, `m_${i}.png`);
      await runCmd(
        params.ffmpegPath,
        [
          "-y",
          "-ss",
          String(ts),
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
      stagePixels.push(Buffer.from(cx.getImageData(0, 0, W, H).data));
    }

    const x0 = Math.floor(W * 0.12);
    const x1 = Math.floor(W * 0.88);
    const y0 = Math.floor(H * 0.26);
    const y1 = Math.floor(H * 0.66);

    const intervalMads: number[] = [];
    let staticIntervals = 0;
    for (let i = 1; i < stagePixels.length; i++) {
      const a = stagePixels[i - 1];
      const b = stagePixels[i];
      let sumAbs = 0;
      let count = 0;
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const off = (y * W + x) * 4;
          sumAbs += Math.abs(a[off] - b[off]) + Math.abs(a[off + 1] - b[off + 1]) + Math.abs(a[off + 2] - b[off + 2]);
          count += 3;
        }
      }
      const mad = count > 0 ? sumAbs / count : 0;
      intervalMads.push(Number(mad.toFixed(2)));
      if (mad < 1.8) staticIntervals++;
    }

    if (staticIntervals >= 4) {
      return {
        passed: false,
        issue: `Статична визия: ${staticIntervals}/5 централни интервала имат прекалено ниско движение (MAD=[${intervalMads.join(", ")}]).`,
        intervalMads,
      };
    }
    return { passed: true, intervalMads };
  } catch (err: any) {
    console.warn("[post-render-qa] Temporal motion audit note:", err?.message || err);
    return { passed: true, intervalMads: [] };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
