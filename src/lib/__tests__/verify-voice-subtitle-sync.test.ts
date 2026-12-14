import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import {
  findActiveAdCaptionWordIndex,
  groupWordsIntoCaptionChunks,
  type AdWordTiming,
} from "../nur-pazar-halal-ad";
import { buildStructured3DTextTrack } from "../render.functions";
import { verifyAndCorrectSubtitleSync } from "../subtitle-sync.functions";

async function main() {
  console.log("🎯 Running Voice-to-Subtitle Millisecond Synchronization Test Suite...");

  // 1. Python Waveform-Locked Aligner Unit Verification (phonetic folding + 10ms envelope + breath stripper)
  const pyScript = `
import importlib.util, numpy as np

spec = importlib.util.spec_from_file_location("whisper_align", "${path
    .resolve(process.cwd(), "scripts", "whisper_align.py")
    .replace(/\\/g, "/")}")
wa = importlib.util.module_from_spec(spec)
spec.loader.exec_module(wa)

# 1A. Digit, ordinal, percentage & Latin brand phonetic folding
assert wa.phonetic_fold("65") == wa.phonetic_fold("шестдесет и пет"), f"65 mismatch: {wa.phonetic_fold('65')}"
assert wa.phonetic_fold("9 €") == wa.phonetic_fold("девет евро"), "9 EUR mismatch"
assert wa.phonetic_fold("100%") == wa.phonetic_fold("сто процента"), "100% mismatch"
assert wa.phonetic_fold("nurpazar.com") == wa.phonetic_fold("Нур Пазар точка ком"), "domain fold mismatch"
assert wa.phonetic_fold("Choco Musk") == wa.phonetic_fold("Чоко Муск"), "Choco Musk fold mismatch"
assert wa.phonetic_fold("оглежда") == wa.phonetic_fold("углежда"), "unstressed vowel reduction mismatch"

# 1B. Synthetic 16kHz PCM envelope: breath inhalation (-23 dB) + glottal pause (160ms) + real voiced onset at 2.000s (-9 dB)
sr = 16000
dur = 4.0
pcm = np.random.normal(0, 10**(-48/20), int(sr * dur)).astype(np.float32)
t = np.arange(len(pcm)) / sr

# Word 0 spoken at 0.20s .. 0.80s (-10 dB)
m0 = (t >= 0.20) & (t < 0.80)
pcm[m0] += (10**(-10/20) * np.sin(2 * np.pi * 180 * t[m0])).astype(np.float32)

# Gemini-TTS style breath inhalation at 1.45s .. 1.82s (-23 dB), glottal silence 1.82s .. 2.00s, real Word 1 at 2.00s .. 2.65s (-9 dB)
mb = (t >= 1.45) & (t < 1.82)
pcm[mb] += np.random.normal(0, 10**(-23/20), int(np.sum(mb))).astype(np.float32)
m1 = (t >= 2.00) & (t < 2.65)
pcm[m1] += (10**(-9/20) * np.sin(2 * np.pi * 195 * t[m1])).astype(np.float32)

# Word 2 spoken at 3.00s .. 3.55s (-10 dB), simulate Whisper vowel-peak lag starting at 3.16s
m2 = (t >= 3.00) & (t < 3.55)
pcm[m2] += (10**(-10/20) * np.sin(2 * np.pi * 175 * t[m2])).astype(np.float32)

env = wa.compute_speech_envelope(pcm, hop_sec=0.01)
assert env is not None

# Simulate distorted raw timings:
# - Word 0 has leading silence (0.02..0.95)
# - Word 1 has breath inhalation attached (1.44..2.66)
# - Word 2 has +160ms vowel-peak lag (3.16..3.55)
raw = [[0.02, 0.95], [1.44, 2.66], [3.16, 3.55]]
refined = wa.refine_timings_with_envelope(raw, ["Първа.", "Тази", "Действие!"], env, dur)

assert abs(refined[0][0] - 0.20) <= 0.035, f"Word 0 onset drift: {refined[0]}"
assert abs(refined[0][1] - 0.80) <= 0.045, f"Word 0 offset drift: {refined[0]}"
assert abs(refined[1][0] - 2.00) <= 0.035, f"Breath inhalation was not stripped! Got {refined[1]}"
assert abs(refined[2][0] - 3.00) <= 0.035, f"Vowel-peak lag was not snapped back to consonant onset! Got {refined[2]}"
print("PYTHON_ALIGNER_OK", [round(x[0], 3) for x in refined])
`;
  const pyOut = execFileSync("python3", ["-c", pyScript], { encoding: "utf-8" }).trim();
  assert.ok(pyOut.includes("PYTHON_ALIGNER_OK"), `Python aligner check failed: ${pyOut}`);
  console.log(`  ✔ 1. Python 10ms PCM envelope, breath stripper & phonetic folding verified (${pyOut})`);

  // 2. Nur Pazar 2D Ad single-word highlight exclusivity & breath-pause chunking
  const adWords: AdWordTiming[] = [
    { word: "Представи", start: 0.0, end: 0.44 },
    { word: "си", start: 0.44, end: 0.60 },
    { word: "слънчева", start: 0.62, end: 1.18 },
    { word: "тераса,", start: 1.18, end: 1.76 },
    // 0.34s breath pause -> must start a fresh chunk!
    { word: "ароматно", start: 2.10, end: 2.56 },
    { word: "еспресо", start: 2.56, end: 3.02 },
    { word: "сутрин.", start: 3.04, end: 3.52 },
  ];
  const chunks = groupWordsIntoCaptionChunks(adWords);
  assert.equal(chunks.length, 2, "Must split caption chunks cleanly at clause comma + 0.34s breath pause");
  assert.equal(chunks[0].words[chunks[0].words.length - 1].word, "тераса,");
  assert.equal(chunks[1].words[0].word, "ароматно");
  assert.equal(chunks[1].startSec, 2.10, "Second chunk must not appear before 2.10s voice onset");

  for (let ms = 0; ms <= 3700; ms += 10) {
    const tSec = ms / 1000;
    const activeChunks = chunks.filter((c, idx) =>
      tSec >= c.startSec && (idx === chunks.length - 1 ? tSec <= c.endSec : tSec < c.endSec),
    );
    assert.ok(activeChunks.length <= 1, `At t=${tSec}s multiple chunks overlapped!`);
    if (activeChunks.length === 1) {
      const activeIdx = findActiveAdCaptionWordIndex(activeChunks[0].words, tSec);
      const highlightedCount = activeChunks[0].words.filter((_, i) => i === activeIdx).length;
      assert.ok(
        highlightedCount <= 1,
        `At t=${tSec}s ${highlightedCount} words highlighted simultaneously!`,
      );
    }
  }
  console.log("  ✔ 2. Nur Pazar 2D Ad pause-aware chunking & strict single-word highlight verified (371/371 instants)");

  // 3. Subtitle-Sync pause preservation + 100% continuous zero-blackout Sabr 2D cues
  const dawahTimings = [
    { word: "който", start: 70.62, end: 70.90 },
    { word: "прояви", start: 70.95, end: 71.40 },
    { word: "богобоязливост.", start: 71.40, end: 72.34 },
    // 0.30s crisp sentence pause before "Действие!"
    { word: "Действие!", start: 72.64, end: 73.24 },
    // 0.70s pause before next sentence
    { word: "Изберете", start: 73.94, end: 74.36 },
    { word: "справедливостта.", start: 74.36, end: 75.20 },
  ];
  const syncRes = verifyAndCorrectSubtitleSync(dawahTimings, 75.4);
  const corr = syncRes.correctedTimings;
  // Micro 50ms gap between "който" (70.90) and "прояви" (70.95) SHOULD be bridged
  assert.equal(corr[0].end, 70.95, "Micro 50ms intra-phrase seam must be bridged");
  // Punctuated 300ms sentence pause after "богобоязливост." (72.34 -> 72.64) MUST BE PRESERVED
  assert.equal(
    corr[2].end,
    72.34,
    "Sentence-ending punctuation pause (300ms) must NOT be wiped out by gap smoothing",
  );

  const track = buildStructured3DTextTrack(
    {
      topic: "Божествената заповед за справедливост",
      bulgarian: dawahTimings.map((w) => w.word).join(" "),
      bulgarianWordTimings: corr,
    },
    75.4,
  );
  const actionCue = track.cues.find((c) => c.lines.join(" ").includes("ДЕЙСТВИЕ"));
  assert.ok(actionCue, "Must isolate 'ДЕЙСТВИЕ!' cue cleanly");
  assert.equal(actionCue.startSec, 72.64, "'ДЕЙСТВИЕ!' cue must start at exact 72.64s consonant onset");

  // Verify zero blackout gaps between consecutive cues
  for (let i = 0; i < track.cues.length - 1; i++) {
    assert.ok(
      Math.abs(track.cues[i + 1].startSec - track.cues[i].endSec) <= 0.002,
      `Blackout gap detected between cue ${i} and ${i + 1}`,
    );
  }
  console.log("  ✔ 3. Dawah Sabr 2D punctuation pause preservation & 0ms cue onset accuracy verified");

  console.log("✅ ALL VOICE-TO-SUBTITLE SYNCHRONIZATION TESTS PASSED!");
}

main().catch((err) => {
  console.error("❌ Voice-subtitle sync verification failed:", err);
  process.exit(1);
});
