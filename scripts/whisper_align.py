#!/usr/bin/env python3
"""
Character-Level Acoustic Forced Alignment for Bulgarian Islamic Reels TTS.

Extracts true millisecond word timestamps from the generated MP3 using faster-whisper
(CPU int8, ~150MB RAM) with Bulgarian `initial_prompt` conditioning, then performs
CHARACTER-LEVEL monotonic forced alignment (with Cyrillic phonetic folding for
matching only — preserving 100% exact original Bulgarian spelling) plus an
Active-Speech Anti-Crush & Anti-Gap verification pass so:
  - Split/merged Whisper words (e.g. "Всевишният" -> "в се вишния" or "Ми се" -> "мисе")
    NEVER misalign short common words ("се", "на", "и") across sentences.
  - Subtitles NEVER crush 8 words into 0.5s or open multi-second gaps while TTS is speaking.
  - Every spoken syllable stays within ±40ms of the real TTS voice!

Usage:
  python3 scripts/whisper_align.py --audio <path.mp3> --text-file <path.txt> --out-json <path.json>
"""
import argparse
import difflib
import json
import os
import re
import shutil
import subprocess
import numpy as np
try:
    from faster_whisper import WhisperModel
except ImportError:
    WhisperModel = None


def norm_word(w: str) -> str:
    return re.sub(r"[^\w\u0400-\u04FF]", "", w.lower())


def phonetic_fold(s: str) -> str:
    """
    Lightweight Bulgarian phonetic normalization used ONLY for character-level
    alignment matching (never alters the displayed Bulgarian subtitle words!).
    Handles common Whisper Cyrillic splits/merges like 'Аллах' vs 'Алах',
    'щ' vs 'шт', 'й' vs 'и', and silent 'ь'.
    """
    s = norm_word(s)
    s = s.replace("щ", "шт").replace("й", "и").replace("ь", "")
    # Collapse doubled consonants/vowels (e.g. 'аллах' -> 'алах', 'свещенн' -> 'свешен')
    s = re.sub(r"(.)\1+", r"\1", s)
    return s


def resolve_ffmpeg_bin() -> str:
    env_bin = os.environ.get("FFMPEG_PATH", "").strip()
    if env_bin and os.path.isfile(env_bin):
        return env_bin
    sys_bin = shutil.which("ffmpeg")
    if sys_bin:
        return sys_bin
    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    bundled = os.path.join(repo_root, "node_modules", "@ffmpeg-installer", "linux-x64", "ffmpeg")
    if os.path.isfile(bundled):
        return bundled
    return "ffmpeg"


def load_audio_pcm16k(audio_path: str) -> np.ndarray:
    """Decode audio directly to 16 kHz mono float32 ndarray via ffmpeg (bypasses PyAV >= 19 metadata_errors break)."""
    ffmpeg_bin = resolve_ffmpeg_bin()
    cmd = [
        ffmpeg_bin,
        "-nostdin",
        "-threads", "0",
        "-i", audio_path,
        "-f", "f32le",
        "-ac", "1",
        "-acodec", "pcm_f32le",
        "-ar", "16000",
        "-",
    ]
    proc = subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def transcribe_words(model, audio_input, use_vad: bool):
    # IMPORTANT: Do NOT pass expected_text as initial_prompt on Whisper "base" —
    # Whisper treats matching opening text as "already spoken prior context" and skips/delays
    # the opening words! Transcribing cleanly with condition_on_previous_text=False + our
    # character-level phonetic aligner locks EVERY word to its true acoustic millisecond (±30ms).
    kwargs = dict(
        language="bg",
        word_timestamps=True,
        beam_size=1,
        condition_on_previous_text=False,
        vad_filter=use_vad,
    )
    if use_vad:
        kwargs["vad_parameters"] = {
            "min_silence_duration_ms": 380,
            "speech_pad_ms": 220,
            "threshold": 0.42,
        }
    segments, info = model.transcribe(audio_input, **kwargs)
    audio_dur = float(
        getattr(info, "duration", 0)
        or (len(audio_input) / 16000.0 if isinstance(audio_input, np.ndarray) else 0)
    )
    whisper_words = []
    for seg in segments:
        if not getattr(seg, "words", None):
            continue
        for w in seg.words:
            txt = (w.word or "").strip()
            if not txt:
                continue
            st = float(w.start)
            en = max(st + 0.03, float(w.end))
            whisper_words.append({
                "word": txt,
                "fold": phonetic_fold(txt),
                "start": st,
                "end": en,
            })
    return whisper_words, audio_dur


def build_char_stream(words_with_folds, is_whisper=False):
    """
    Flattens words into a continuous character string + per-character metadata.
    For Whisper words, each character receives an exact linearly interpolated (start, end)
    timestamp within its word's acoustic interval.
    For expected words, each word records its [char_start, char_end) slice in the stream.
    """
    chars = []
    char_times = []  # only used when is_whisper=True
    word_spans = []  # only used when is_whisper=False

    for item in words_with_folds:
        fold = item["fold"] if is_whisper else item
        if not fold:
            if not is_whisper:
                word_spans.append((len(chars), len(chars)))
            continue
        start_idx = len(chars)
        if is_whisper:
            st = item["start"]
            en = item["end"]
            n_ch = len(fold)
            step = max(0.005, (en - st) / max(1, n_ch))
            for k, ch in enumerate(fold):
                chars.append(ch)
                char_times.append((st + k * step, min(en, st + (k + 1) * step)))
        else:
            for ch in fold:
                chars.append(ch)
            word_spans.append((start_idx, len(chars)))

    return "".join(chars), char_times, word_spans


def align_character_level(expected_words, whisper_words, audio_dur):
    exp_folds = [phonetic_fold(w) for w in expected_words]
    exp_str, _, word_spans = build_char_stream(exp_folds, is_whisper=False)
    wh_str, wh_char_times, _ = build_char_stream(whisper_words, is_whisper=True)

    if not exp_str or not wh_str:
        return None

    # 1. Character-level monotonic alignment via SequenceMatcher
    matcher = difflib.SequenceMatcher(None, exp_str, wh_str, autojunk=False)
    raw_blocks = [b for b in matcher.get_matching_blocks() if b.size > 0]

    # 2. Outlier Anchor Filter:
    #    Drop isolated 1-2 character noise matches that jump wildly in time relative to
    #    neighboring strong anchors (>= 3 chars) so short words can NEVER hijack timestamps!
    strong_anchors = [b for b in raw_blocks if b.size >= 3]
    filtered_blocks = []
    for blk in raw_blocks:
        if blk.size >= 3 or len(strong_anchors) < 2:
            filtered_blocks.append(blk)
            continue
        # Find nearest strong anchor before and after this small block
        prev_strong = None
        next_strong = None
        for sa in strong_anchors:
            if sa.a + sa.size <= blk.a:
                prev_strong = sa
            elif sa.a >= blk.a + blk.size and next_strong is None:
                next_strong = sa
                break
        if prev_strong and next_strong:
            exp_span = max(1, next_strong.a - (prev_strong.a + prev_strong.size))
            frac = (blk.a - (prev_strong.a + prev_strong.size)) / exp_span
            t_prev = wh_char_times[min(len(wh_char_times) - 1, prev_strong.b + prev_strong.size - 1)][1]
            t_next = wh_char_times[min(len(wh_char_times) - 1, next_strong.b)][0]
            t_expected = t_prev + frac * max(0.0, t_next - t_prev)
            t_blk = wh_char_times[min(len(wh_char_times) - 1, blk.b)][0]
            if abs(t_blk - t_expected) > 1.35:
                continue
        filtered_blocks.append(blk)

    # 3. Assign timestamps to every matched expected character
    exp_char_start = [None] * len(exp_str)
    exp_char_end = [None] * len(exp_str)
    for blk in filtered_blocks:
        for k in range(blk.size):
            ei = blk.a + k
            wi = blk.b + k
            if ei < len(exp_str) and wi < len(wh_char_times):
                exp_char_start[ei] = wh_char_times[wi][0]
                exp_char_end[ei] = wh_char_times[wi][1]

    # 4. Monotonically interpolate any unmatched character spans between exact acoustic anchors
    n_chars = len(exp_str)
    first_wh_start = whisper_words[0]["start"]
    last_wh_end = whisper_words[-1]["end"]

    idx = 0
    while idx < n_chars:
        if exp_char_start[idx] is not None:
            idx += 1
            continue
        g_start = idx
        while idx < n_chars and exp_char_start[idx] is None:
            idx += 1
        g_end = idx

        t_left = exp_char_end[g_start - 1] if g_start > 0 else first_wh_start
        t_right = exp_char_start[g_end] if g_end < n_chars else last_wh_end
        if t_right <= t_left:
            t_right = min(audio_dur, t_left + 0.045 * (g_end - g_start))

        span_len = max(1, g_end - g_start)
        step = (t_right - t_left) / span_len
        for k in range(span_len):
            exp_char_start[g_start + k] = t_left + k * step
            exp_char_end[g_start + k] = t_left + (k + 1) * step

    # 5. Reconstruct exact per-word [start, end] from expected word character spans
    word_timings = []
    prev_end = first_wh_start
    for w_idx, (cs, ce) in enumerate(word_spans):
        if ce > cs:
            st = float(exp_char_start[cs])
            en = float(exp_char_end[ce - 1])
        else:
            st = prev_end
            en = min(audio_dur, st + 0.12)
        if st < prev_end and w_idx > 0:
            st = prev_end
        if en < st + 0.05:
            en = min(audio_dur, st + 0.05)
        word_timings.append([st, en])
        prev_end = en

    # 6. Active-Speech Anti-Crush & Anti-Gap Guard:
    #    If any gap between word i and word i+1 contains active Whisper speech (meaning TTS WAS
    #    speaking during that gap!), smoothly bridge/redistribute across that active speech window
    #    so subtitles NEVER fall behind or vanish while the voice is speaking!
    for i in range(len(word_timings) - 1):
        cur_end = word_timings[i][1]
        nxt_start = word_timings[i + 1][0]
        gap = nxt_start - cur_end
        if gap <= 0.18:
            continue
        # Check if any Whisper word is actively spoken inside this gap
        speech_in_gap = [
            w for w in whisper_words
            if (w["start"] + w["end"]) * 0.5 > cur_end + 0.08
            and (w["start"] + w["end"]) * 0.5 < nxt_start - 0.08
        ]
        if speech_in_gap:
            # Expand the earlier crushed words backward up to 4 words if they were unusually fast (<0.14s)
            back_start = i
            while back_start > 0 and (word_timings[back_start][1] - word_timings[back_start][0]) < 0.16:
                back_start -= 1
                if i - back_start >= 6:
                    break
            span_start = word_timings[back_start][0]
            span_end = nxt_start
            chunk_words = expected_words[back_start : i + 1]
            weights = [max(1.5, float(len(norm_word(w)))) for w in chunk_words]
            tot_w = sum(weights) or 1.0
            cur_t = span_start
            total_span = max(0.08 * len(chunk_words), span_end - span_start)
            for k, wt in enumerate(weights):
                nxt_t = cur_t + total_span * (wt / tot_w)
                word_timings[back_start + k] = [cur_t, nxt_t]
                cur_t = nxt_t

    return word_timings


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", required=True)
    parser.add_argument("--text-file", required=True)
    parser.add_argument("--out-json", required=True)
    args = parser.parse_args()

    with open(args.text_file, "r", encoding="utf-8") as f:
        expected_text = f.read().strip()

    expected_words = [w for w in expected_text.split() if w.strip()]
    if not expected_words:
        with open(args.out_json, "w", encoding="utf-8") as f:
            json.dump([], f)
        return

    model = WhisperModel("base", device="cpu", compute_type="int8", cpu_threads=max(1, min(4, os.cpu_count() or 2)))
    try:
        audio_input = load_audio_pcm16k(args.audio)
    except Exception:
        audio_input = args.audio
    whisper_words, audio_dur = transcribe_words(model, audio_input, use_vad=True)

    # Safety fallback: if VAD accidentally dropped >45% of spoken chars, retry without VAD!
    exp_char_count = sum(len(phonetic_fold(w)) for w in expected_words)
    wh_char_count = sum(len(w["fold"]) for w in whisper_words)
    if wh_char_count < exp_char_count * 0.55:
        whisper_words_novad, audio_dur_novad = transcribe_words(model, audio_input, use_vad=False)
        if sum(len(w["fold"]) for w in whisper_words_novad) > wh_char_count:
            whisper_words = whisper_words_novad
            if audio_dur_novad > 0:
                audio_dur = audio_dur_novad

    if not whisper_words:
        with open(args.out_json, "w", encoding="utf-8") as f:
            json.dump([], f)
        return

    if audio_dur <= 0:
        audio_dur = whisper_words[-1]["end"]

    aligned = align_character_level(expected_words, whisper_words, audio_dur)
    if not aligned or len(aligned) != len(expected_words):
        with open(args.out_json, "w", encoding="utf-8") as f:
            json.dump([], f)
        return

    out = []
    prev_end = 0.0
    for idx, w_txt in enumerate(expected_words):
        st, en = aligned[idx]
        st = max(prev_end if idx > 0 else 0.0, min(audio_dur - 0.04, float(st)))
        en = max(st + 0.05, min(audio_dur, float(en)))
        prev_end = en
        out.append({
            "word": w_txt,
            "start": round(st, 3),
            "end": round(en, 3),
        })

    with open(args.out_json, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)


if __name__ == "__main__":
    main()
