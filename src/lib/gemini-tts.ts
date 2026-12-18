import { execFile } from "child_process";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { promisify } from "util";
import { resolveLatestGeminiModels } from "./model-resolver";
import { resolveFfmpegBin } from "./ffmpeg-bin";
import {
  detectServedServiceTier,
  postGeminiGenerateContentWithFlexFallback,
  recordGeminiUsage,
} from "./gemini";

const execFileAsync = promisify(execFile);

// Deep, warm, calm, authoritative studio male voice ideal for Bulgarian Islamic narration
const DEFAULT_SALAFI_VOICE = "Charon";

/**
 * Synthesizes studio-grade Bulgarian Islamic narration via Google Gemini TTS
 * (`gemini-3.8-flash-tts` -> `gemini-2.5-pro-preview-tts` -> `gemini-2.5-flash-preview-tts`)
 * and masters the output (WAV or raw L16 PCM) into a crisp 192kbps broadcast MP3 buffer.
 */
export async function synthesizeBulgarianGeminiTts(params: {
  text: string;
  voiceName?: string;
}): Promise<{ mp3Buffer: Buffer; modelUsed: string; voiceName: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  // Strip any accidental meta/TTS stage directions before sending verbatim speech to Gemini TTS
  const cleanText = String(params.text || "")
    .replace(/^\s*(?:прочети|изговори|озвучи|tts\s*инструкци\p{L}*|инструкци\p{L}*\s+за\s+tts)[^:\n]{0,220}:\s*/iu, "")
    .replace(/\[(?:tts|глас|тон|пауза|инструкци[^\]]*)\]/giu, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (!cleanText) return null;

  const voiceName = params.voiceName || DEFAULT_SALAFI_VOICE;
  // IMPORTANT: Gemini TTS narrates everything inside `contents[].parts[].text`.
  // NEVER prepend Bulgarian or English director instructions here, or the model will read them aloud!
  // Prebuilt voice "Charon" natively delivers a deep, calm, warm male studio narration voice.

  const ttsModels = await resolveLatestGeminiModels(apiKey, { surface: "tts" });
  const ffmpegBin = resolveFfmpegBin();
  for (const model of ttsModels) {
    try {
      const attempt = await postGeminiGenerateContentWithFlexFallback({
        model,
        apiKey,
        timeoutMs: 55_000,
        flexMinTimeoutMs: 90_000,
        body: {
          contents: [{ parts: [{ text: cleanText }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        },
      });
      const res = attempt.res;
      if (!res) {
        console.warn(`[gemini-tts] ${model} timeout/network`);
        continue;
      }

      if (!res.ok) {
        const errTxt = await res.text().catch(() => "");
        console.warn(`[gemini-tts] ${model} HTTP ${res.status}: ${errTxt.slice(0, 140)}`);
        if (res.status === 402) {
          const billingErr = new Error(
            `Gemini TTS HTTP 402 (depleted billing credits): ${errTxt.slice(0, 140)}`,
          );
          (billingErr as any).isGeminiBilling402 = true;
          throw billingErr;
        }
        continue;
      }

      const json: any = await res.json();
      const servedTier = detectServedServiceTier(res, json, attempt.requestedTier);
      recordGeminiUsage(model, servedTier, json?.usageMetadata);
      const inlineData = json?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData?.data)?.inlineData;
      if (!inlineData?.data) {
        console.warn(`[gemini-tts] ${model} returned no audio payload`);
        continue;
      }

      const rawBuf = Buffer.from(inlineData.data, "base64");
      if (rawBuf.length < 2000) continue;

      const mime = String(inlineData.mimeType || "").toLowerCase();
      const rateMatch = mime.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      const isRawPcm = mime.includes("l16") || mime.includes("pcm");

      const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "gemini_tts_"));
      const inPath = path.join(tmpDir, isRawPcm ? "input.pcm" : "input.wav");
      const outPath = path.join(tmpDir, "output.mp3");

      try {
        await fs.writeFile(inPath, rawBuf);
        const inputArgs = isRawPcm
          ? ["-f", "s16le", "-ar", String(sampleRate), "-ac", "1", "-i", inPath]
          : ["-i", inPath];

        // Clean studio broadcast mastering (Shure SM7B warmth + crisp clarity + peak limiter + trim leading dead air)
        await execFileAsync(
          ffmpegBin,
          [
            "-y",
            ...inputArgs,
            "-af",
            "silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,highpass=f=65,equalizer=f=125:t=q:w=1.0:g=2.2,equalizer=f=3200:t=q:w=1.2:g=1.4,alimiter=limit=0.95",
            "-ar",
            "44100",
            "-ac",
            "1",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            outPath,
          ],
          { timeout: 25_000 },
        );

        const mp3Buffer = await fs.readFile(outPath);
        if (mp3Buffer.length > 2000) {
          console.log(
            `[gemini-tts] ✔ Synthesized Bulgarian studio audio via ${model} [${servedTier}] (voice=${voiceName}, ${(mp3Buffer.length / 1024).toFixed(1)} KB MP3)`,
          );
          return { mp3Buffer, modelUsed: model, voiceName };
        }
      } finally {
        await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
      }
    } catch (err: any) {
      if (err?.isGeminiBilling402) throw err;
      console.warn(`[gemini-tts] ${model} failed:`, err?.message || err);
    }
  }

  return null;
}
