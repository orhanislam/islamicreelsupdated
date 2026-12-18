/// <reference path="../types/declarations.d.ts" />
import { createServerFn } from "@tanstack/react-start";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";
import { resolveFfmpegBin, resolveFfprobeBin } from "./ffmpeg-bin";
import {
  normalizeBulgarianNumbersForTts,
  integerToBulgarianWords,
  convertBulgarianDigitsToWordsForTts,
  alignSpokenTimingsToDisplayTokens,
} from "./bulgarian-numbers";
import {
  localizeLatinSurahNamesToBulgarian,
  normalizeAllIslamicPhonetics,
  normalizeIslamicPhoneticsToDisplayWord,
  normalizeIslamicArabicPhoneticsForTts,
  normalizePhoneticsToDisplayWord,
  type WordTiming,
} from "./islamic-phonetics";
import { remapSalawatTimingsToBulgarian } from "./salawat-timings";

export {
  normalizeBulgarianNumbersForTts,
  integerToBulgarianWords,
  convertBulgarianDigitsToWordsForTts,
  alignSpokenTimingsToDisplayTokens,
  localizeLatinSurahNamesToBulgarian,
  normalizeAllIslamicPhonetics,
  normalizeIslamicPhoneticsToDisplayWord,
  normalizeIslamicArabicPhoneticsForTts,
  normalizePhoneticsToDisplayWord,
  remapSalawatTimingsToBulgarian,
  type WordTiming,
};

function estimateWordTimings(text: string, totalDuration: number): WordTiming[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  // Phonetic cost weighting + punctuation pauses for rhythmic accuracy
  const speechCost = (w: string) => {
    let cost = 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.55;
    if (/[.!?…]$/.test(w)) cost += 3.5;
    else if (/[,;:—]$/.test(w)) cost += 1.8;
    return cost;
  };
  const costs = words.map(speechCost);
  const totalCost = costs.reduce((sum, c) => sum + c, 0) || 1;

  const timings: WordTiming[] = [];
  let currentCost = 0;

  const leadSilence = 0.05;
  const tailSilence = 0.1;
  const speechDuration = Math.max(0.5, totalDuration - leadSilence - tailSilence);

  for (let i = 0; i < words.length; i++) {
    const startFrac = currentCost / totalCost;
    currentCost += costs[i];
    const endFrac = currentCost / totalCost;

    const start = Math.round((leadSilence + startFrac * speechDuration) * 1000) / 1000;
    const end = Math.round((leadSilence + endFrac * speechDuration) * 1000) / 1000;

    timings.push({
      start,
      end,
      word: words[i],
    });
  }

  return timings;
}

export function parseElevenLabsTimings(
  alignment: {
    characters: string[];
    character_start_times_seconds: number[];
    character_end_times_seconds: number[];
  }
): WordTiming[] {
  const timings: WordTiming[] = [];
  const chars = alignment.characters || [];
  const starts = alignment.character_start_times_seconds || [];
  const ends = alignment.character_end_times_seconds || [];

  let curWord = "";
  let curStart: number | null = null;
  let curEnd = 0;

  const flushWord = () => {
    if (curWord.length > 0 && curStart !== null && Number.isFinite(curStart)) {
      const cleanWord = curWord.replace(/^[\s.,:;!?…\-—–'"„“”«»]+|[\s.,:;!?…\-—–'"„“”«»]+$/g, "").trim();
      if (cleanWord.length > 0) {
        // Keep 1-char Bulgarian clitics ("и", "в", "с", "у", "а", "о") even when ElevenLabs reports curEnd === curStart
        const safeEnd = Number.isFinite(curEnd) && curEnd > curStart ? curEnd : curStart + 0.04;
        timings.push({
          start: Math.round(curStart * 1000) / 1000,
          end: Math.round(safeEnd * 1000) / 1000,
          word: curWord,
        });
      }
    }
    curWord = "";
    curStart = null;
    curEnd = 0;
  };

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (/\S/.test(ch)) {
      if (curStart === null) curStart = starts[i];
      curWord += ch;
      curEnd = ends[i];
    } else if (curWord.length > 0) {
      flushWord();
    }
  }
  flushWord();

  return timings;
}

export function parseVttTimings(vttText: string): WordTiming[] {
  const timings: WordTiming[] = [];
  const cues = vttText.split(/\r?\n\r?\n/);
  const parseTime = (str: string) => {
    // Strip WebVTT cue settings (e.g. "00:00:02.500 align:start position:0%") before parsing timestamp
    const timeToken = str.trim().split(/\s+/)[0] || "";
    const parts = timeToken.replace(",", ".").split(":");
    if (parts.length === 3) {
      return Number(parts[0]) * 3600 + Number(parts[1]) * 60 + Number(parts[2]);
    }
    if (parts.length === 2) {
      return Number(parts[0]) * 60 + Number(parts[1]);
    }
    return NaN;
  };

  for (const cue of cues) {
    const lines = cue.trim().split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes("-->")) {
        const [startStr, endStr] = lines[i].split("-->");
        const start = parseTime(startStr || "");
        const end = parseTime(endStr || "");
        const text = lines.slice(i + 1).join(" ").trim();
        const words = text.split(/\s+/).filter(Boolean);
        // Exclude standalone dots/punctuation tokens (e.g. "...", "....", ",")
        const validWords = words.filter((w) => {
          const stripped = w.replace(/^[\s.,:;!?…\-—–'"„“”«»]+|[\s.,:;!?…\-—–'"„“”«»]+$/g, "").trim();
          return stripped.length > 0;
        });
        if (validWords.length > 0 && Number.isFinite(start) && Number.isFinite(end) && end > start) {
          const dur = end - start;
          for (let w = 0; w < validWords.length; w++) {
            const wStart = start + (w / validWords.length) * dur;
            const wEnd = start + ((w + 1) / validWords.length) * dur;
            timings.push({
              start: Math.round(wStart * 1000) / 1000,
              end: Math.round(wEnd * 1000) / 1000,
              word: validWords[w],
            });
          }
        }
        break;
      }
    }
  }
  return timings;
}

export async function synthesizeHadithNarrationDirect(
  data: string | { text: string; reference?: string },
): Promise<{
  base64: string;
  mimeType: string;
  wordTimings: WordTiming[];
  whisperAligned: boolean;
  durationSec: number;
}> {
  if (typeof window !== "undefined" && !import.meta.env?.SSR) {
    throw new Error("synthesizeHadithNarrationDirect is a server-only function");
  }

  const rawText = typeof data === "string" ? data : data?.text;
  const textInput = String(rawText ?? "").trim();
  if (!textInput) throw new Error("Празен текст за озвучаване");
  if (textInput.length > 4500) throw new Error("Текстът е твърде дълъг за един запис");

  // Localize any English/Latin Surah names (e.g. "Сура At-Tawba") into canonical Bulgarian Cyrillic ("Сура Ат-Тауба")
  const localizedInput = localizeLatinSurahNamesToBulgarian(textInput);

  // Clean display reference text (preserves Bulgarian Salawat "мир да бъде с него", digits "9", "129", "1-ви",
  // and hyphenated Surah names "Ат-Тауба", without TTS-only stretched Arabic vowels or split articles)
  const displayReferenceText = normalizeBulgarianNumbersForTts(
    sanitizeTheologicalRespect(localizedInput),
  );

  // Authentically normalize Islamic Arabic terminology for Salafi Arabic diction
  let cleaned = normalizeIslamicArabicPhoneticsForTts(localizedInput);
  // Explicitly normalize Bulgarian numbers, citations, and symbols (#1, №1, 2:255, ordinals, percentages) for natural verbalization
  cleaned = normalizeBulgarianNumbersForTts(cleaned);
  // Fully verbalize all numbers, citations, and ordinals into spoken Bulgarian words so TTS engines (EdgeTTS & ElevenLabs) speak natural Bulgarian words
  const spokenForTts = convertBulgarianDigitsToWordsForTts(cleaned);

  const cleanSpokenForEngine = spokenForTts
    .replace(/<break[^>]*\/>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/^\s*(?:прочети|изговори|озвучи|tts\s*инструкци\p{L}*|инструкци\p{L}*\s+за\s+tts)[^:\n]{0,220}:\s*/iu, "")
    .replace(/\[(?:tiktok|carousel|карусел|видео|кука|далил|обяснение|напътствие|hook|dalil|explanation|guidance|action|tts|инструкци[^\]]*|глас|тон|пауза)[^\]]*\]/giu, " ")
    .replace(/[\[\]]/g, " ")
    .replace(/\.{2,}/g, ", ")
    .replace(/…+/g, ", ")
    .replace(/,\s*,+/g, ", ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  let audioBuffer: any = null;
  let exactWordTimings: WordTiming[] | null = null;
  const BufferMod = (await import("node:buffer")).Buffer;
  const expectedWordCount = cleanSpokenForEngine.split(/\s+/).filter(Boolean).length;
  const minExpectedDurationSec = expectedWordCount >= 12 ? Math.max(4.0, expectedWordCount * 0.24) : 0.8;

  const probeBufferDurationSec = async (buf: Buffer): Promise<number> => {
    try {
      const { execFile } = await import("child_process");
      const util = await import("util");
      const execFileAsync = util.promisify(execFile);
      const os = await import("os");
      const path = await import("path");
      const fs = await import("fs/promises");
      const tmpP = path.join(os.tmpdir(), `tts_chk_${Date.now()}_${Math.random().toString(36).slice(2)}.mp3`);
      await fs.writeFile(tmpP, buf);
      try {
        const { stdout } = await execFileAsync(
          resolveFfprobeBin(),
          [
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            tmpP,
          ],
          { timeout: 15_000 },
        );
        const d = parseFloat(stdout.trim());
        if (!isNaN(d) && d > 0) return d;
      } finally {
        await fs.unlink(tmpP).catch(() => {});
      }
    } catch {}
    try {
      const mp3DurationMod = await import("mp3-duration");
      const mp3Duration = mp3DurationMod.default || mp3DurationMod;
      const d = await mp3Duration(buf);
      if (d > 0) return d;
    } catch {}
    return 0;
  };

  // 1. PRIMARY STUDIO VOICE: Google Gemini Studio TTS (skip temporarily for 10 min after HTTP 402 depleted credits)
  const gTtsState = globalThis as unknown as { __geminiTts402Until?: number };
  const geminiTtsPaused = Boolean(gTtsState.__geminiTts402Until && Date.now() < gTtsState.__geminiTts402Until);
  if (!audioBuffer && process.env.GEMINI_API_KEY && !geminiTtsPaused) {
    try {
      const { synthesizeBulgarianGeminiTts } = await import("./gemini-tts");
      const gemRes = await synthesizeBulgarianGeminiTts({
        text: cleanSpokenForEngine,
        voiceName: "Charon",
      });
      if (gemRes?.mp3Buffer && gemRes.mp3Buffer.length > 2000) {
        const gemDur = await probeBufferDurationSec(gemRes.mp3Buffer);
        const maxExpectedDurationSec = Math.max(14, expectedWordCount * 0.92 + 12);
        if (gemDur >= minExpectedDurationSec && gemDur <= maxExpectedDurationSec) {
          audioBuffer = gemRes.mp3Buffer;
          console.log(
            `[tts] Using Gemini Studio TTS (${gemRes.modelUsed}, voice=${gemRes.voiceName}, ${gemDur.toFixed(1)}s)`,
          );
        } else {
          console.warn(
            `[tts] Gemini Studio TTS returned out-of-range audio (${gemDur.toFixed(1)}s for ${expectedWordCount} words, expected ${minExpectedDurationSec.toFixed(1)}–${maxExpectedDurationSec.toFixed(1)}s); falling back.`,
          );
        }
      }
    } catch (gemErr: any) {
      const errStr = String(gemErr?.message || gemErr || "");
      if (errStr.includes("402") || errStr.includes("depleted")) {
        gTtsState.__geminiTts402Until = Date.now() + 10 * 60 * 1000;
      }
      console.warn("[tts] Gemini Studio TTS failed, falling back to ElevenLabs/EdgeTTS:", errStr.slice(0, 220));
    }
  }

  const elevenKey = process.env.ELEVENLABS_API_KEY || process.env.VITE_ELEVENLABS_API_KEY;
  const elevenVoice = process.env.ELEVENLABS_VOICE_ID || process.env.VITE_ELEVENLABS_VOICE_ID || "pNInz6obpgDQGcFmaJgB"; // Default: Adam (Deep, realistic male) / Multilingual v2

  if (!audioBuffer && elevenKey) {
    try {
      // ElevenLabs Multilingual v2 can hit early EOS on long single-shot Slavic/Bulgarian paragraphs (>400 chars).
      // Split long scripts cleanly along paragraph/sentence boundaries (<= 360 chars per chunk), then concat via FFmpeg
      // with exact cumulative word-timing offsets so 100% of every sentence is narrated!
      const splitForElevenLabs = (txt: string, maxChars = 360): string[] => {
        const paras = txt.split(/\n+/).map((p) => p.trim()).filter(Boolean);
        const chunks: string[] = [];
        for (const para of paras) {
          if (para.length <= maxChars) {
            chunks.push(para);
            continue;
          }
          const sentences = para.split(/(?<=[.!?…])\s+/).filter(Boolean);
          let cur = "";
          for (const s of sentences) {
            if (!cur) {
              cur = s;
            } else if ((cur + " " + s).length <= maxChars) {
              cur += " " + s;
            } else {
              chunks.push(cur);
              cur = s;
            }
          }
          if (cur) chunks.push(cur);
        }
        return chunks.length > 0 ? chunks : [txt];
      };

      const elChunks = splitForElevenLabs(cleanSpokenForEngine, 360);
      console.log(`[tts] Synthesizing with ElevenLabs API (with-timestamps, ${elChunks.length} chunk(s))...`);

      const chunkBuffers: Buffer[] = [];
      const mergedTimings: WordTiming[] = [];
      let cumulativeOffset = 0;
      let chunkFailed = false;

      for (let cIdx = 0; cIdx < elChunks.length; cIdx++) {
        const chunkTxt = elChunks[cIdx];
        const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${elevenVoice}/with-timestamps`, {
          method: "POST",
          headers: {
            "xi-api-key": elevenKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: chunkTxt,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.8,
            },
          }),
          signal: AbortSignal.timeout(45_000),
        });
        if (!res.ok) {
          console.warn(`[tts] ElevenLabs API error ${res.status} on chunk ${cIdx + 1}: ${await res.text()}, falling back to EdgeTTS`);
          chunkFailed = true;
          break;
        }
        const jsonRes = await res.json();
        if (!jsonRes.audio_base64) {
          chunkFailed = true;
          break;
        }
        const cBuf = BufferMod.from(jsonRes.audio_base64, "base64");
        const cDur = await probeBufferDurationSec(cBuf);
        const cWords = chunkTxt.split(/\s+/).filter(Boolean).length;
        const cMinDur = cWords >= 6 ? Math.max(1.5, cWords * 0.22) : 0.4;
        if (cDur < cMinDur) {
          console.warn(
            `[tts] ElevenLabs chunk ${cIdx + 1}/${elChunks.length} truncated (${cDur.toFixed(2)}s for ${cWords} words, min ${cMinDur.toFixed(2)}s); falling back to EdgeTTS!`,
          );
          chunkFailed = true;
          break;
        }
        chunkBuffers.push(cBuf);
        if (jsonRes.alignment) {
          const parsed = parseElevenLabsTimings(jsonRes.alignment);
          for (const w of parsed) {
            mergedTimings.push({
              word: w.word,
              start: Math.round((w.start + cumulativeOffset) * 1000) / 1000,
              end: Math.round((w.end + cumulativeOffset) * 1000) / 1000,
            });
          }
        }
        cumulativeOffset += cDur;
      }

      if (!chunkFailed && chunkBuffers.length > 0) {
        let finalElBuf: Buffer;
        if (chunkBuffers.length === 1) {
          finalElBuf = chunkBuffers[0];
        } else {
          // Clean FFmpeg concat so MP3 Xing/VBR header duration is 100% exact across all chunks
          const os = await import("os");
          const path = await import("path");
          const fs = await import("fs/promises");
          const { execFile } = await import("child_process");
          const util = await import("util");
          const execFileAsync = util.promisify(execFile);
          const ffBin = resolveFfmpegBin();
          const tmpPrefix = `el_cat_${Date.now()}_${Math.random().toString(36).slice(2)}`;
          const chunkFiles: string[] = [];
          const listPath = path.join(os.tmpdir(), `${tmpPrefix}_list.txt`);
          const outMp3 = path.join(os.tmpdir(), `${tmpPrefix}_out.mp3`);
          try {
            for (let i = 0; i < chunkBuffers.length; i++) {
              const cf = path.join(os.tmpdir(), `${tmpPrefix}_${i}.mp3`);
              await fs.writeFile(cf, chunkBuffers[i]);
              chunkFiles.push(cf);
            }
            await fs.writeFile(
              listPath,
              chunkFiles.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"),
              "utf-8",
            );
            await execFileAsync(
              ffBin,
              [
                "-y", "-f", "concat", "-safe", "0", "-i", listPath,
                "-c:a", "libmp3lame", "-b:a", "192k", "-ar", "44100", "-ac", "1",
                outMp3,
              ],
              { timeout: 30_000 },
            );
            finalElBuf = await fs.readFile(outMp3);
          } finally {
            for (const cf of chunkFiles) await fs.unlink(cf).catch(() => {});
            await fs.unlink(listPath).catch(() => {});
            await fs.unlink(outMp3).catch(() => {});
          }
        }

        const totalElDur = await probeBufferDurationSec(finalElBuf);
        if (totalElDur >= minExpectedDurationSec) {
          audioBuffer = finalElBuf;
          if (mergedTimings.length >= Math.max(2, Math.floor(expectedWordCount * 0.65))) {
            exactWordTimings = mergedTimings;
          }
          console.log(
            `[tts] Successfully generated full-length audio (${totalElDur.toFixed(1)}s, ${mergedTimings.length} word timestamps) via ElevenLabs (${elChunks.length} chunk(s))`,
          );
        } else {
          console.warn(
            `[tts] ElevenLabs total audio too short (${totalElDur.toFixed(1)}s < ${minExpectedDurationSec.toFixed(1)}s for ${expectedWordCount} words); falling back to EdgeTTS!`,
          );
        }
      }
    } catch (err) {
      console.warn("[tts] ElevenLabs request failed, falling back to EdgeTTS:", err);
    }
  }

  if (!audioBuffer) {
    const os = await import("os");
    const path = await import("path");
    const fs = await import("fs/promises");
    const { execFile } = await import("child_process");
    const util = await import("util");
    const execFileAsync = util.promisify(execFile);

    const cleanForEdge = cleanSpokenForEngine;

    // 1. PRIMARY ENGINE: Python edge_tts_align.py with authentic Bulgarian male voice BorislavNeural
    // Provides full-length natural speech and exact millisecond WordBoundary subtitle timestamps
    const tmpBase = `tts-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const tmpTxtPath = path.join(os.tmpdir(), `${tmpBase}.txt`);
    const tmpPyPath = path.join(os.tmpdir(), `${tmpBase}.mp3`);
    const tmpJsonPath = path.join(os.tmpdir(), `${tmpBase}.json`);
    const tmpVttPath = path.join(os.tmpdir(), `${tmpBase}.vtt`);
    const tmpNodePath = path.join(os.tmpdir(), `node-${tmpBase}.mp3`);

    try {
      await fs.writeFile(tmpTxtPath, cleanForEdge, "utf-8");
      const alignScript = path.resolve(process.cwd(), "scripts", "edge_tts_align.py");

      const alignArgs = [
        alignScript,
        "--text-file",
        tmpTxtPath,
        "--voice",
        "bg-BG-BorislavNeural",
        "--rate=-5%",
        "--pitch=-2Hz",
        "--write-media",
        tmpPyPath,
        "--write-json",
        tmpJsonPath,
      ];

      const binariesToTry: [string, string[]][] =
        process.platform === "win32"
          ? [
              ["python", alignArgs],
              ["python3", alignArgs],
            ]
          : [
              ["python3", alignArgs],
              ["python", alignArgs],
            ];

      let alignOk = false;
      for (const [bin, bArgs] of binariesToTry) {
        try {
          await execFileAsync(bin, bArgs, { timeout: 60_000 });
          const st = await fs.stat(tmpPyPath).catch(() => null);
          if (st && st.size > 0) {
            alignOk = true;
            break;
          }
        } catch {
          // try next binary
        }
      }

      if (alignOk) {
        audioBuffer = await fs.readFile(tmpPyPath);
        try {
          const jsonContent = await fs.readFile(tmpJsonPath, "utf-8");
          const parsedJson = JSON.parse(jsonContent);
          if (Array.isArray(parsedJson) && parsedJson.length > 0) {
            exactWordTimings = parsedJson;
            console.log(
              `[tts] Generated ${exactWordTimings.length} exact WordBoundary timestamps via Python edge_tts_align.py (BorislavNeural)`,
            );
          }
        } catch {
          /* ignore json parse errors */
        }
      } else {
        // Fallback: standard CLI edge-tts with VTT cues
        const cliArgs = [
          "--voice",
          "bg-BG-BorislavNeural",
          "--rate=-5%",
          "--pitch=-2Hz",
          "--file",
          tmpTxtPath,
          "--write-media",
          tmpPyPath,
          "--write-subtitles",
          tmpVttPath,
        ];

        const cliBinaries: [string, string[]][] = [
          ["edge-tts", cliArgs],
          ["/usr/local/bin/edge-tts", cliArgs],
          ["python3", ["-m", "edge_tts", ...cliArgs]],
          ["python", ["-m", "edge_tts", ...cliArgs]],
        ];

        let cliErrLast: any = null;
        for (const [bin, bArgs] of cliBinaries) {
          try {
            await execFileAsync(bin, bArgs, { timeout: 60_000 });
            const st = await fs.stat(tmpPyPath).catch(() => null);
            if (st && st.size > 0) {
              cliErrLast = null;
              break;
            }
          } catch (err: any) {
            cliErrLast = err;
          }
        }
        if (cliErrLast) {
          throw cliErrLast;
        }

        const fileStat = await fs.stat(tmpPyPath).catch(() => null);
        if (fileStat && fileStat.size > 0) {
          audioBuffer = await fs.readFile(tmpPyPath);
          try {
            const vttContent = await fs.readFile(tmpVttPath, "utf-8");
            const parsedVtt = parseVttTimings(vttContent);
            if (parsedVtt.length > 0) {
              exactWordTimings = parsedVtt;
              console.log(
                `[tts] Generated ${exactWordTimings.length} word timestamps via Python edge-tts CLI fallback`,
              );
            }
          } catch {
            /* ignore vtt parse errors */
          }
        }
      }
    } catch (pyErr) {
      console.warn("[tts] Primary Python edge-tts failed, trying node-edge-tts fallback:", pyErr);
      try {
        const { EdgeTTS } = await import("node-edge-tts");
        const tts = new EdgeTTS({
          voice: "bg-BG-BorislavNeural",
          lang: "bg-BG",
          outputFormat: "audio-24khz-48kbitrate-mono-mp3",
          rate: "-5%",
          pitch: "-2Hz",
        });
        await tts.ttsPromise(cleanForEdge, tmpNodePath);
        audioBuffer = await fs.readFile(tmpNodePath);
      } catch (nodeErr) {
        console.error("[tts] Both Python edge-tts and node-edge-tts failed:", nodeErr);
        throw new Error(
          "Грешка при генериране на мъжки глас (EdgeTTS/ElevenLabs): " +
            ((pyErr as any)?.message || (nodeErr as any)?.message || "Неуспешен запис"),
        );
      }
    } finally {
      await fs.unlink(tmpTxtPath).catch(() => {});
      await fs.unlink(tmpPyPath).catch(() => {});
      await fs.unlink(tmpJsonPath).catch(() => {});
      await fs.unlink(tmpVttPath).catch(() => {});
      await fs.unlink(tmpNodePath).catch(() => {});
    }
  }

  // Get exact audio duration (probe via ffprobe with fallback to mp3Duration)
  let duration = 5; // fallback
  try {
    const { execFile } = await import("child_process");
    const util = await import("util");
    const execFileAsync = util.promisify(execFile);
    const os = await import("os");
    const path = await import("path");
    const fs = await import("fs/promises");
    const tmpProbe = path.join(os.tmpdir(), `probe-${Date.now()}-${Math.random().toString(36).slice(2)}.mp3`);
    await fs.writeFile(tmpProbe, audioBuffer);
    try {
      const { stdout } = await execFileAsync(
        resolveFfprobeBin(),
        [
          "-v", "error",
          "-show_entries", "format=duration",
          "-of", "default=noprint_wrappers=1:nokey=1",
          tmpProbe,
        ],
        { timeout: 15_000 },
      );
      const parsed = parseFloat(stdout.trim());
      if (!isNaN(parsed) && parsed > 0) {
        duration = parsed;
      }
    } finally {
      await fs.unlink(tmpProbe).catch(() => {});
    }
  } catch {
    try {
      const mp3DurationMod = await import("mp3-duration");
      const mp3Duration = mp3DurationMod.default || mp3DurationMod;
      duration = await mp3Duration(audioBuffer);
    } catch (err) {
      console.warn("Failed to get MP3 duration", err);
    }
  }

  // Acoustic Forced Alignment for engines without native word timestamps (e.g. Gemini Studio TTS):
  // Runs local faster-whisper (CPU int8) + SequenceMatcher to lock every subtitle word to ±50ms of the real voice!
  if (!exactWordTimings && audioBuffer) {
    try {
      const os = await import("os");
      const path = await import("path");
      const fs = await import("fs/promises");
      const { execFile } = await import("child_process");
      const util = await import("util");
      const execFileAsync = util.promisify(execFile);

      // 0. Prefer Google Colab CUDA GPU Whisper if configured & reachable
      try {
        const { tryOffloadWhisperAlignToGpuWorker } = await import("./gpu-render-client");
        const gpuTimings = await tryOffloadWhisperAlignToGpuWorker({
          audioBuffer,
          expectedText: cleanSpokenForEngine,
        });
        if (Array.isArray(gpuTimings) && gpuTimings.length > 0) {
          exactWordTimings = gpuTimings;
          console.log(`[tts] ⚡ Colab CUDA Whisper aligned ${gpuTimings.length} words to Gemini TTS audio (±25ms).`);
        }
      } catch {}

      const whisperScript = path.resolve(process.cwd(), "scripts", "whisper_align.py");
      const hasScript = !exactWordTimings && (await fs.access(whisperScript).then(() => true).catch(() => false));
      if (hasScript) {
        const tmpBase = `walign-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const tmpMp3 = path.join(os.tmpdir(), `${tmpBase}.mp3`);
        const tmpTxt = path.join(os.tmpdir(), `${tmpBase}.txt`);
        const tmpOut = path.join(os.tmpdir(), `${tmpBase}.json`);
        try {
          await fs.writeFile(tmpMp3, audioBuffer);
          await fs.writeFile(tmpTxt, cleanSpokenForEngine, "utf-8");
          await execFileAsync(
            "python3",
            [whisperScript, "--audio", tmpMp3, "--text-file", tmpTxt, "--out-json", tmpOut],
            { timeout: 120_000, maxBuffer: 8 * 1024 * 1024 },
          );
          const rawJson = await fs.readFile(tmpOut, "utf-8");
          const parsed = JSON.parse(rawJson);
          if (Array.isArray(parsed) && parsed.length > 0) {
            exactWordTimings = parsed;
            console.log(`[tts] Whisper forced-alignment locked ${parsed.length} words to Gemini TTS audio (±50ms).`);
          }
        } finally {
          await fs.unlink(tmpMp3).catch(() => {});
          await fs.unlink(tmpTxt).catch(() => {});
          await fs.unlink(tmpOut).catch(() => {});
        }
      }
    } catch (wErr) {
      console.warn("[tts] Whisper alignment fallback to silencedetect:", wErr);
    }
  }

  let wordTimings = exactWordTimings || estimateWordTimings(cleanSpokenForEngine, duration);

  if (!exactWordTimings) {
    try {
      const { detectSpeechIntervals, alignTimestampsToSpeech } = await import("./audio-align.functions");
      const base64Url = `data:audio/mp3;base64,${audioBuffer.toString("base64")}`;
      const speechIntervals = await detectSpeechIntervals(base64Url);
      if (speechIntervals.length > 0) {
        wordTimings = alignTimestampsToSpeech(wordTimings, speechIntervals);
      }
    } catch (alignErr) {
      console.warn("Audio alignment fallback:", alignErr);
    }
  }

  // Remap spoken Arabic Salawat & Sahabah timings back to Bulgarian meaning words ("мир да бъде с него")
  wordTimings = remapSalawatTimingsToBulgarian(wordTimings);

  // Deterministically align spoken timings back to clean display tokens (e.g. "5", "255", "1-ви", "Ат-Тауба")
  wordTimings = alignSpokenTimingsToDisplayTokens(wordTimings, displayReferenceText);

  const { verifyAndCorrectSubtitleSync } = await import("./subtitle-sync.functions");
  const verified = verifyAndCorrectSubtitleSync(wordTimings, duration);
  wordTimings = verified.correctedTimings.map((t: WordTiming) => ({
    ...t,
    word: normalizePhoneticsToDisplayWord(t.word),
  }));

  return {
    base64: audioBuffer.toString("base64"),
    mimeType: "audio/mpeg",
    wordTimings,
    whisperAligned: Boolean(exactWordTimings && exactWordTimings.length > 0),
    durationSec: Number(duration.toFixed(3)),
  };
}

export const synthesizeHadithNarration = createServerFn({ method: "POST" })
  .validator((input: { text: string; reference?: string }) => {
    const text = String(input.text ?? "").trim();
    if (!text) throw new Error("Празен текст за озвучаване");
    if (text.length > 4500) throw new Error("Текстът е твърде дълъг за един запис");
    return { text, reference: input.reference ?? "" };
  })
  .handler(async ({ data }) => {
    return await synthesizeHadithNarrationDirect(data);
  });
