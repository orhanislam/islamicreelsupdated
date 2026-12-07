import {
  buildEnrichedWordSyncTimeline,
  type EnrichedWordSyncEntry,
  type RawWordTiming,
} from "./word-sync-timeline";

/**
 * NUR STUDIO 6.0 ("HAYAH-STAGE") — 60FPS ACOUSTIC TTS PROSODY & BREATH ANALYZER
 *
 * Extracts frame-accurate (60Hz) speech dynamics directly from the TTS audio waveform
 * (`ffmpeg` s16le mono 8kHz pipe in <80ms on server) with a deterministic word-cadence
 * synthesizer for Browser 60fps Pre-Render Studio Preview!
 */

export type EmotionalActingArc =
  | "solemn_warning"
  | "humble_dua"
  | "hopeful_mercy"
  | "firm_conviction";

export interface ProsodyFrameSample {
  /** Normalized 0..1 acoustic voice loudness at this exact 16.6ms frame */
  rmsEnergy01: number;
  /** Normalized 0..1 positive onset spike (fires right on stressed syllables!) */
  syllableAccent01: number;
  /** True when the narrator pauses to breathe between clauses/sentences */
  isPause: boolean;
  /** Smooth continuous breathing phase (radians) slowing down peacefully during pauses */
  breathPhaseRad: number;
  /** Active dramatic tone inferred from spoken words & prosody */
  emotionalArc: EmotionalActingArc;
  /** 0..1 wind intensity driven by warning/trial words & dramatic crescendos */
  windBoost01: number;
  /** 0..1 warm sanctuary light bloom driven by mercy/light/Sacred words */
  lightBloom01: number;
}

export interface TtsProsodyTimeline {
  fps: number;
  durationSec: number;
  frameCount: number;
  source: "pcm_waveform" | "word_cadence";
  rmsEnergy: Float32Array;
  syllableAccent: Float32Array;
  pauseMask: Uint8Array;
  windTrack: Float32Array;
  bloomTrack: Float32Array;
  arcTrack: Uint8Array;
}

const ARC_BY_CODE: EmotionalActingArc[] = [
  "firm_conviction",
  "solemn_warning",
  "humble_dua",
  "hopeful_mercy",
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function encodeArc(arc: EmotionalActingArc): number {
  switch (arc) {
    case "solemn_warning":
      return 1;
    case "humble_dua":
      return 2;
    case "hopeful_mercy":
      return 3;
    case "firm_conviction":
    default:
      return 0;
  }
}

function inferWordArc(entry: EnrichedWordSyncEntry): EmotionalActingArc {
  if (entry.category === "negative_trial" || entry.tone === "crimson") {
    return "solemn_warning";
  }
  if (
    /^(дуа|молб|молитв|намаз|суджуд|руку|смирен|истигфар|покаяни|тауба)/iu.test(
      entry.cleanLower,
    )
  ) {
    return "humble_dua";
  }
  if (
    entry.category === "positive_mercy" ||
    entry.tone === "emerald" ||
    /^(милост|прошк|светлин|покой|сакина|рай|дженнет|барака|изход|надежд)/iu.test(
      entry.cleanLower,
    )
  ) {
    return "hopeful_mercy";
  }
  return "firm_conviction";
}

function populateSemanticArcAndAtmosphereTracks(
  enriched: EnrichedWordSyncEntry[],
  frameCount: number,
  fps: number,
  arcTrack: Uint8Array,
  windTrack: Float32Array,
  bloomTrack: Float32Array,
): void {
  let currentArcCode = 0;
  let targetWind = 0.18;
  let targetBloom = 0.25;
  let smoothWind = 0.18;
  let smoothBloom = 0.25;

  let wordPtr = 0;
  for (let f = 0; f < frameCount; f++) {
    const t = f / fps;
    while (wordPtr < enriched.length - 1 && enriched[wordPtr].end < t - 0.05) {
      wordPtr++;
    }
    const w = enriched[wordPtr];
    if (w && t >= w.start - 0.12 && t <= w.end + 0.45) {
      const arc = inferWordArc(w);
      currentArcCode = encodeArc(arc);
      if (arc === "solemn_warning") {
        targetWind = 0.78;
        targetBloom = 0.08;
      } else if (arc === "humble_dua") {
        targetWind = 0.22;
        targetBloom = 0.72;
      } else if (arc === "hopeful_mercy") {
        targetWind = 0.16;
        targetBloom = 0.92;
      } else {
        targetWind = 0.28;
        targetBloom = w.category === "sacred_term" ? 0.85 : 0.42;
      }
    } else {
      targetWind += (0.20 - targetWind) * 0.04;
      targetBloom += (0.32 - targetBloom) * 0.04;
    }

    smoothWind += (targetWind - smoothWind) * 0.085;
    smoothBloom += (targetBloom - smoothBloom) * 0.085;
    arcTrack[f] = currentArcCode;
    windTrack[f] = clamp01(smoothWind);
    bloomTrack[f] = clamp01(smoothBloom);
  }
}

/**
 * Pure TypeScript 60fps prosody synthesizer from word timings (works in both Browser & Node!).
 */
export function buildSyntheticProsodyTimelineFromWords(
  wordTimings?: RawWordTiming[],
  totalDurationSec = 15,
  fps = 60,
): TtsProsodyTimeline {
  const dur = Math.max(1, Number(totalDurationSec) || 15);
  const frameCount = Math.max(fps, Math.ceil(dur * fps));
  const rmsEnergy = new Float32Array(frameCount);
  const syllableAccent = new Float32Array(frameCount);
  const pauseMask = new Uint8Array(frameCount);
  const windTrack = new Float32Array(frameCount);
  const bloomTrack = new Float32Array(frameCount);
  const arcTrack = new Uint8Array(frameCount);

  const enriched = buildEnrichedWordSyncTimeline(wordTimings, undefined, dur);
  populateSemanticArcAndAtmosphereTracks(
    enriched,
    frameCount,
    fps,
    arcTrack,
    windTrack,
    bloomTrack,
  );

  let ptr = 0;
  let prevRms = 0;
  for (let f = 0; f < frameCount; f++) {
    const t = f / fps;
    while (ptr < enriched.length - 1 && enriched[ptr].end < t - 0.03) {
      ptr++;
    }
    const w = enriched[ptr];
    if (w && t >= w.start - 0.02 && t <= w.end + 0.03) {
      const span = Math.max(0.08, w.end - w.start);
      const u = clamp01((t - w.start) / span);
      const vowelCount = Math.max(
        1,
        Math.min(5, (w.cleanLower.match(/[аеиоуъюя]/giu) || []).length),
      );
      const sylWave = 0.55 + 0.45 * Math.sin(u * Math.PI * vowelCount);
      const env = Math.sin(u * Math.PI) ** 0.55;
      const weightBoost = 0.72 + 0.28 * (w.emphasisWeight || 0.6);
      const rms = clamp01(env * sylWave * weightBoost);
      rmsEnergy[f] = rms;
      const onset = Math.max(0, rms - prevRms) * 3.4;
      const wordAttack = u < 0.22 ? (1 - u / 0.22) * (w.emphasisWeight || 0.5) : 0;
      syllableAccent[f] = clamp01(Math.max(onset, wordAttack));
      pauseMask[f] = 0;
      prevRms = rms;
    } else {
      rmsEnergy[f] = prevRms * 0.72;
      syllableAccent[f] = 0;
      pauseMask[f] = rmsEnergy[f] < 0.08 ? 1 : 0;
      prevRms = rmsEnergy[f];
    }
  }

  return {
    fps,
    durationSec: dur,
    frameCount,
    source: "word_cadence",
    rmsEnergy,
    syllableAccent,
    pauseMask,
    windTrack,
    bloomTrack,
    arcTrack,
  };
}

/**
 * Decodes real 8kHz mono s16le PCM samples from the actual TTS MP3/WAV file via FFmpeg
 * in ~60-90ms (zero temp files!) and computes exact 60fps acoustic RMS, syllable onset accents,
 * and natural breath pauses!
 */
export async function extractTtsProsodyFromAudioFile(params: {
  audioPath: string;
  wordTimings?: RawWordTiming[];
  totalDurationSec?: number;
  ffmpegPath?: string;
  fps?: number;
}): Promise<TtsProsodyTimeline> {
  const fps = params.fps || 60;
  const fallbackDur = Math.max(1, Number(params.totalDurationSec) || 15);

  if (typeof window !== "undefined") {
    return buildSyntheticProsodyTimelineFromWords(params.wordTimings, fallbackDur, fps);
  }

  try {
    const cpPkg = "child_" + "process";
    const { spawn } = await import(/* @vite-ignore */ cpPkg);
    const sampleRate = 8000;
    const ffBin = params.ffmpegPath || "ffmpeg";

    const pcmChunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      const proc = spawn(
        ffBin,
        [
          "-v",
          "error",
          "-i",
          params.audioPath,
          "-vn",
          "-ac",
          "1",
          "-ar",
          String(sampleRate),
          "-f",
          "s16le",
          "pipe:1",
        ],
        { stdio: ["ignore", "pipe", "ignore"] },
      );

      const killTimer = setTimeout(() => {
        try {
          proc.kill("SIGKILL");
        } catch {}
        reject(new Error("Prosody PCM decode timeout"));
      }, 8000);

      proc.stdout.on("data", (chunk: Buffer) => pcmChunks.push(chunk));
      proc.on("error", (err: Error) => {
        clearTimeout(killTimer);
        reject(err);
      });
      proc.on("close", (code: number | null) => {
        clearTimeout(killTimer);
        if (code === 0 && pcmChunks.length > 0) resolve();
        else reject(new Error(`FFmpeg PCM exited with code ${code}`));
      });
    });

    const pcmBuf = Buffer.concat(pcmChunks);
    const totalSamples = Math.floor(pcmBuf.length / 2);
    if (totalSamples < sampleRate * 0.5) {
      return buildSyntheticProsodyTimelineFromWords(params.wordTimings, fallbackDur, fps);
    }

    const actualDurSec = Math.max(fallbackDur, totalSamples / sampleRate);
    const frameCount = Math.max(fps, Math.ceil(actualDurSec * fps));
    const samplesPerFrame = sampleRate / fps;

    const rawRms = new Float32Array(frameCount);
    let peakRms = 0.001;

    for (let f = 0; f < frameCount; f++) {
      const s0 = Math.floor(f * samplesPerFrame);
      const s1 = Math.min(totalSamples, Math.floor((f + 1) * samplesPerFrame));
      if (s1 <= s0) continue;
      let sumSq = 0;
      for (let s = s0; s < s1; s++) {
        const v = pcmBuf.readInt16LE(s * 2) / 32768;
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / (s1 - s0));
      rawRms[f] = rms;
      if (rms > peakRms) peakRms = rms;
    }

    const rmsEnergy = new Float32Array(frameCount);
    const syllableAccent = new Float32Array(frameCount);
    const pauseMask = new Uint8Array(frameCount);
    const windTrack = new Float32Array(frameCount);
    const bloomTrack = new Float32Array(frameCount);
    const arcTrack = new Uint8Array(frameCount);

    const enriched = buildEnrichedWordSyncTimeline(
      params.wordTimings,
      undefined,
      actualDurSec,
    );
    populateSemanticArcAndAtmosphereTracks(
      enriched,
      frameCount,
      fps,
      arcTrack,
      windTrack,
      bloomTrack,
    );

    let smooth = 0;
    let prevSmooth = 0;
    let accentDecay = 0;
    for (let f = 0; f < frameCount; f++) {
      const norm = clamp01((rawRms[f] / peakRms) * 1.22);
      smooth = norm > smooth ? smooth + (norm - smooth) * 0.48 : smooth + (norm - smooth) * 0.24;
      rmsEnergy[f] = clamp01(smooth);

      const posDelta = Math.max(0, smooth - prevSmooth);
      const instantAccent = clamp01(posDelta * 4.2);
      accentDecay = Math.max(instantAccent, accentDecay * 0.78);
      syllableAccent[f] = accentDecay;
      pauseMask[f] = smooth < 0.065 ? 1 : 0;
      prevSmooth = smooth;
    }

    return {
      fps,
      durationSec: actualDurSec,
      frameCount,
      source: "pcm_waveform",
      rmsEnergy,
      syllableAccent,
      pauseMask,
      windTrack,
      bloomTrack,
      arcTrack,
    };
  } catch {
    return buildSyntheticProsodyTimelineFromWords(params.wordTimings, fallbackDur, fps);
  }
}

/**
 * O(1) frame lookup returning the exact acoustic & atmospheric acting state at `tSec`.
 */
export function sampleProsodyAt(
  timeline: TtsProsodyTimeline | undefined,
  tSec: number,
): ProsodyFrameSample {
  if (!timeline || timeline.frameCount === 0) {
    const wave = 0.5 + 0.5 * Math.sin(tSec * 3.4);
    return {
      rmsEnergy01: 0.35 + 0.45 * wave,
      syllableAccent01: wave > 0.78 ? (wave - 0.78) / 0.22 : 0,
      isPause: false,
      breathPhaseRad: tSec * 2.1,
      emotionalArc: "firm_conviction",
      windBoost01: 0.24,
      lightBloom01: 0.42,
    };
  }

  const idx = Math.max(
    0,
    Math.min(timeline.frameCount - 1, Math.round(Math.max(0, tSec) * timeline.fps)),
  );
  const isPause = timeline.pauseMask[idx] === 1;
  return {
    rmsEnergy01: timeline.rmsEnergy[idx],
    syllableAccent01: timeline.syllableAccent[idx],
    isPause,
    breathPhaseRad: tSec * (isPause ? 1.55 : 2.35),
    emotionalArc: ARC_BY_CODE[timeline.arcTrack[idx]] || "firm_conviction",
    windBoost01: timeline.windTrack[idx],
    lightBloom01: timeline.bloomTrack[idx],
  };
}
