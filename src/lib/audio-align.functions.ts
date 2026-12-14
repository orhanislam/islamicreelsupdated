import { createServerFn } from "@tanstack/react-start";

export type SpeechInterval = {
  start: number;
  end: number;
};

export type TimedItem = {
  start: number;
  end: number;
  [key: string]: any;
};

/**
 * Resolves any audio input (`data:audio/...`, `/api/studio/media/...`, `http(s)://...`, or local path)
 * into a local file path on disk, returning `{ filePath, cleanup }`.
 */
async function stageAudioInputToFile(
  audioUrlOrBase64: string,
): Promise<{ filePath: string; cleanup: () => Promise<void> }> {
  const fs = (await import("node:fs/promises")).default;
  const os = (await import("node:os")).default;
  const path = (await import("node:path")).default;
  const BufferMod = (await import("node:buffer")).Buffer;

  const raw = String(audioUrlOrBase64 || "").trim();
  if (!raw) {
    throw new Error("Empty audio input");
  }

  if (raw.startsWith("data:")) {
    const base64Data = raw.split(",")[1] || "";
    const buf = BufferMod.from(base64Data, "base64");
    const tmpPath = path.join(
      os.tmpdir(),
      `align_audio_${Date.now()}_${Math.random().toString(36).slice(2)}.mp3`,
    );
    await fs.writeFile(tmpPath, buf);
    return {
      filePath: tmpPath,
      cleanup: async () => {
        await fs.unlink(tmpPath).catch(() => {});
      },
    };
  }

  if (raw.startsWith("/api/studio/media/")) {
    const rawMediaId = decodeURIComponent(raw.slice("/api/studio/media/".length)).trim();
    if (!/^media_[a-zA-Z0-9_-]+\.[a-z0-9]{2,5}$/i.test(rawMediaId)) {
      throw new Error("Invalid studio media reference");
    }
    const { getJobsDir } = await import("./render.functions");
    const jobsDir = await getJobsDir();
    const uploadedAudioPath = path.join(jobsDir, "studio_media_uploads", rawMediaId);
    return { filePath: uploadedAudioPath, cleanup: async () => {} };
  }

  if (/^https?:\/\//i.test(raw)) {
    const res = await fetch(raw, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching audio`);
    }
    const arrayBuf = await res.arrayBuffer();
    const tmpPath = path.join(
      os.tmpdir(),
      `align_remote_${Date.now()}_${Math.random().toString(36).slice(2)}.mp3`,
    );
    await fs.writeFile(tmpPath, BufferMod.from(arrayBuf));
    return {
      filePath: tmpPath,
      cleanup: async () => {
        await fs.unlink(tmpPath).catch(() => {});
      },
    };
  }

  return { filePath: raw, cleanup: async () => {} };
}

/**
 * Runs acoustic silence detection on an audio file or data/remote/studio URL
 * and returns precisely detected active speech intervals (excluding silent gaps).
 */
export async function detectSpeechIntervals(
  audioUrlOrBase64: string,
  silenceThresholdDb = -33,
  minSilenceDurationSec = 0.15,
): Promise<SpeechInterval[]> {
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const { resolveFfmpegBin } = await import("./ffmpeg-bin");
  const execFileAsync = promisify(execFile);
  const ffmpegPath = resolveFfmpegBin();

  let staged: { filePath: string; cleanup: () => Promise<void> } | null = null;

  try {
    staged = await stageAudioInputToFile(audioUrlOrBase64);

    const { stderr } = await execFileAsync(ffmpegPath, [
      "-i",
      staged.filePath,
      "-af",
      `silencedetect=noise=${silenceThresholdDb}dB:d=${minSilenceDurationSec}`,
      "-f",
      "null",
      "-",
    ]);

    const silenceStarts: number[] = [];
    const silenceEnds: number[] = [];

    const lines = stderr.split("\n");
    for (const line of lines) {
      const startMatch = line.match(/silence_start:\s*([\d.]+)/);
      if (startMatch) {
        silenceStarts.push(parseFloat(startMatch[1]));
      }
      const endMatch = line.match(/silence_end:\s*([\d.]+)/);
      if (endMatch) {
        silenceEnds.push(parseFloat(endMatch[1]));
      }
    }

    // Also extract total audio duration from metadata
    let totalDuration = 0;
    const durationMatch = stderr.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
    if (durationMatch) {
      totalDuration =
        parseInt(durationMatch[1], 10) * 3600 +
        parseInt(durationMatch[2], 10) * 60 +
        parseFloat(durationMatch[3]);
    }

    // Construct active speech intervals between silences
    const speechIntervals: SpeechInterval[] = [];
    let currentSpeechStart = 0;

    for (let i = 0; i < silenceStarts.length; i++) {
      const sStart = silenceStarts[i];
      if (sStart > currentSpeechStart + 0.05) {
        speechIntervals.push({
          start: Math.round(currentSpeechStart * 1000) / 1000,
          end: Math.round(sStart * 1000) / 1000,
        });
      }
      currentSpeechStart = silenceEnds[i] || sStart;
    }

    if (totalDuration > currentSpeechStart + 0.05) {
      speechIntervals.push({
        start: Math.round(currentSpeechStart * 1000) / 1000,
        end: Math.round(totalDuration * 1000) / 1000,
      });
    }

    return speechIntervals;
  } catch (err) {
    console.error("[audio-align] Failed to detect speech intervals:", err);
    return [];
  } finally {
    if (staged) {
      await staged.cleanup().catch(() => {});
    }
  }
}

/**
 * Proportionally maps items (words, phrases, or ayahs) onto detected speech intervals
 * so timestamps snap perfectly to speech onset and skip silent pauses.
 */
export function alignTimestampsToSpeech<T extends TimedItem>(
  items: T[],
  speechIntervals: SpeechInterval[],
): T[] {
  if (!items.length || !speechIntervals.length) return items;

  const totalSpeechDuration = speechIntervals.reduce(
    (acc, int) => acc + Math.max(0, int.end - int.start),
    0,
  );
  if (totalSpeechDuration <= 0) return items;

  const origStart = items[0].start;
  const origEnd = items[items.length - 1].end;
  const origDuration = Math.max(0.001, origEnd - origStart);

  let prevEnd = 0;

  return items.map((item, idx) => {
    const relStart = Math.max(0, Math.min(1, (item.start - origStart) / origDuration));
    const relEnd = Math.max(0, Math.min(1, (item.end - origStart) / origDuration));

    const targetSpeechStart = relStart * totalSpeechDuration;
    const targetSpeechEnd = Math.max(relEnd * totalSpeechDuration, targetSpeechStart + 0.02);

    const mapToAbsoluteTime = (speechTargetSec: number): number => {
      let accumulated = 0;
      for (const interval of speechIntervals) {
        const span = Math.max(0, interval.end - interval.start);
        if (accumulated + span >= speechTargetSec) {
          const offsetInInterval = speechTargetSec - accumulated;
          return Math.round((interval.start + offsetInInterval) * 1000) / 1000;
        }
        accumulated += span;
      }
      return speechIntervals[speechIntervals.length - 1].end;
    };

    let start = mapToAbsoluteTime(targetSpeechStart);
    let end = mapToAbsoluteTime(targetSpeechEnd);

    if (idx > 0 && start < prevEnd) {
      start = prevEnd;
    }
    if (end <= start) {
      end = Math.round((start + 0.03) * 1000) / 1000;
    }
    prevEnd = end;

    return {
      ...item,
      start,
      end,
    };
  });
}

/**
 * Ensures existing timestamps never fall into detected silent gaps.
 */
export function clampToSpeechIntervals<T extends TimedItem>(
  items: T[],
  speechIntervals: SpeechInterval[],
): T[] {
  if (!items.length || !speechIntervals.length) return items;

  return items.map((item) => {
    let { start, end } = item;

    const inStartInterval = speechIntervals.some((int) => start >= int.start && start <= int.end);
    if (!inStartInterval) {
      const nextInterval = speechIntervals.find((int) => int.start >= start);
      if (nextInterval) {
        start = nextInterval.start;
      }
    }

    if (end <= start) {
      end = Math.round((start + 0.05) * 1000) / 1000;
    }

    return {
      ...item,
      start,
      end,
    };
  });
}

export const alignAudioTimestamps = createServerFn({ method: "POST" })
  .validator((input: { audioUrl: string; items: TimedItem[]; text?: string }) => input)
  .handler(async ({ data }) => {
    const fs = (await import("node:fs/promises")).default;
    const os = (await import("node:os")).default;
    const path = (await import("node:path")).default;
    const { execFile } = await import("node:child_process");
    const { promisify } = await import("node:util");
    const execFileAsync = promisify(execFile);

    const rawText =
      String(data.text || "").trim() ||
      (Array.isArray(data.items)
        ? data.items
            .map((it) => String(it?.word || "").trim())
            .filter(Boolean)
            .join(" ")
        : "");

    // 1. Primary Studio Aligner: Waveform-Locked Whisper Forced Alignment (±25ms)
    const whisperScript = path.resolve(process.cwd(), "scripts", "whisper_align.py");
    const hasWhisperScript = await fs
      .access(whisperScript)
      .then(() => true)
      .catch(() => false);

    if (hasWhisperScript && rawText.length > 3) {
      let staged: { filePath: string; cleanup: () => Promise<void> } | null = null;
      const tmpBase = `ui_walign_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const tmpTxt = path.join(os.tmpdir(), `${tmpBase}.txt`);
      const tmpOut = path.join(os.tmpdir(), `${tmpBase}.json`);
      try {
        staged = await stageAudioInputToFile(data.audioUrl);
        const {
          localizeLatinSurahNamesToBulgarian,
          normalizeIslamicArabicPhoneticsForTts,
          normalizePhoneticsToDisplayWord,
        } = await import("./islamic-phonetics");
        const {
          alignSpokenTimingsToDisplayTokens,
          convertBulgarianDigitsToWordsForTts,
          normalizeBulgarianNumbersForTts,
        } = await import("./bulgarian-numbers");
        const { remapSalawatTimingsToBulgarian } = await import("./salawat-timings");
        const { sanitizeTheologicalRespect } = await import("./theological-sanitizer");

        const localizedSrc = localizeLatinSurahNamesToBulgarian(rawText);
        const displayRefText = normalizeBulgarianNumbersForTts(
          sanitizeTheologicalRespect(localizedSrc),
        );
        const spokenAlignText = convertBulgarianDigitsToWordsForTts(
          normalizeBulgarianNumbersForTts(normalizeIslamicArabicPhoneticsForTts(localizedSrc)),
        )
          .replace(/<[^>]+>/g, " ")
          .replace(/[\[\]]/g, " ")
          .replace(/\.{2,}/g, ", ")
          .replace(/…+/g, ", ")
          .replace(/\s+/g, " ")
          .trim();

        if (spokenAlignText.length > 3) {
          let parsed: any = null;
          try {
            const { tryOffloadWhisperAlignToGpuWorker } = await import("./gpu-render-client");
            parsed = await tryOffloadWhisperAlignToGpuWorker({
              audioPath: staged.filePath,
              expectedText: spokenAlignText,
            });
          } catch {}
          if (!Array.isArray(parsed) || parsed.length === 0) {
            await fs.writeFile(tmpTxt, spokenAlignText, "utf-8");
            await execFileAsync(
              "python3",
              [whisperScript, "--audio", staged.filePath, "--text-file", tmpTxt, "--out-json", tmpOut],
              { timeout: 120_000, maxBuffer: 8 * 1024 * 1024 },
            );
            parsed = JSON.parse(await fs.readFile(tmpOut, "utf-8"));
          }
          if (Array.isArray(parsed) && parsed.length > 0) {
            let remapped = remapSalawatTimingsToBulgarian(parsed);
            remapped = alignSpokenTimingsToDisplayTokens(remapped, displayRefText);
            const alignedItems = remapped.map((t) => ({
              ...t,
              word: normalizePhoneticsToDisplayWord(t.word),
            }));
            const lastEnd = alignedItems[alignedItems.length - 1]?.end || 15;
            return {
              alignedItems,
              intervals: [{ start: alignedItems[0]?.start || 0, end: lastEnd }],
              whisperAligned: true,
            };
          }
        }
      } catch (err) {
        console.warn("[audio-align] Whisper UI align fallback to silencedetect:", err);
      } finally {
        await fs.unlink(tmpTxt).catch(() => {});
        await fs.unlink(tmpOut).catch(() => {});
        if (staged) await staged.cleanup().catch(() => {});
      }
    }

    // 2. Fallback: Acoustic silencedetect interval alignment
    const intervals = await detectSpeechIntervals(data.audioUrl);
    if (!intervals.length) {
      return { alignedItems: data.items, intervals: [], whisperAligned: false };
    }
    const alignedItems = alignTimestampsToSpeech(data.items, intervals);
    return { alignedItems, intervals, whisperAligned: false };
  });
