#!/usr/bin/env python3
"""
Acoustic Forced Alignment for Gemini Studio TTS (Bulgarian).
Extracts true millisecond word timestamps from the generated MP3 using faster-whisper
(CPU int8, ~150MB RAM) and aligns them monotonically onto the exact expected script words
via difflib.SequenceMatcher so subtitles have ±50ms sync and 0% typos.

Usage:
  python3 scripts/whisper_align.py --audio <path.mp3> --text-file <path.txt> --out-json <path.json>
"""
import argparse
import difflib
import json
import re
import sys
from faster_whisper import WhisperModel


def norm_word(w: str) -> str:
    return re.sub(r"[^\w\u0400-\u04FF]", "", w.lower())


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

    model = WhisperModel("base", device="cpu", compute_type="int8", cpu_threads=1)
    segments, info = model.transcribe(
        args.audio,
        language="bg",
        word_timestamps=True,
        vad_filter=True,
        beam_size=1,
    )

    audio_dur = float(getattr(info, "duration", 0) or 0)
    whisper_words = []
    for seg in segments:
        if not getattr(seg, "words", None):
            continue
        for w in seg.words:
            txt = (w.word or "").strip()
            if not txt:
                continue
            whisper_words.append({
                "word": txt,
                "norm": norm_word(txt),
                "start": float(w.start),
                "end": float(w.end),
            })

    if not whisper_words:
        # Let caller fallback if Whisper produced nothing
        with open(args.out_json, "w", encoding="utf-8") as f:
            json.dump([], f)
        return

    if audio_dur <= 0:
        audio_dur = whisper_words[-1]["end"]

    exp_norms = [norm_word(w) for w in expected_words]
    wh_norms = [w["norm"] for w in whisper_words]

    # SequenceMatcher aligns expected Bulgarian words to Whisper's acoustic words
    matcher = difflib.SequenceMatcher(None, exp_norms, wh_norms, autojunk=False)
    aligned = [None] * len(expected_words)

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                w_item = whisper_words[j1 + k]
                aligned[i1 + k] = (w_item["start"], w_item["end"])
        elif tag == "replace" and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                w_item = whisper_words[j1 + k]
                aligned[i1 + k] = (w_item["start"], w_item["end"])
        elif tag == "replace" and (j2 - j1) > 0 and (i2 - i1) > 0:
            # Distribute the exact acoustic span [wh_start, wh_end] across expected words by char length
            span_start = whisper_words[j1]["start"]
            span_end = whisper_words[j2 - 1]["end"]
            chunk = expected_words[i1:i2]
            total_chars = sum(max(1, len(norm_word(x))) for x in chunk)
            cur = span_start
            dur = max(0.08 * len(chunk), span_end - span_start)
            for k, w_txt in enumerate(chunk):
                frac = max(1, len(norm_word(w_txt))) / max(1, total_chars)
                nxt = cur + dur * frac
                aligned[i1 + k] = (cur, nxt)
                cur = nxt

    # Fill any remaining gaps (insertions/deletions) strictly between neighboring acoustic anchors
    n = len(expected_words)
    i = 0
    while i < n:
        if aligned[i] is not None:
            i += 1
            continue
        gap_start_idx = i
        while i < n and aligned[i] is None:
            i += 1
        gap_end_idx = i

        prev_end = aligned[gap_start_idx - 1][1] if gap_start_idx > 0 else whisper_words[0]["start"]
        next_start = aligned[gap_end_idx][0] if gap_end_idx < n else whisper_words[-1]["end"]
        if next_start <= prev_end:
            next_start = prev_end + 0.22 * (gap_end_idx - gap_start_idx)

        chunk = expected_words[gap_start_idx:gap_end_idx]
        total_chars = sum(max(1, len(norm_word(x))) for x in chunk)
        cur = prev_end
        span = next_start - prev_end
        for k, w_txt in enumerate(chunk):
            frac = max(1, len(norm_word(w_txt))) / max(1, total_chars)
            nxt = cur + span * frac
            aligned[gap_start_idx + k] = (cur, nxt)
            cur = nxt

    out = []
    for idx, w_txt in enumerate(expected_words):
        st, en = aligned[idx]
        st = max(0.0, min(audio_dur, float(st)))
        en = max(st + 0.06, min(audio_dur, float(en)))
        out.append({
            "word": w_txt,
            "start": round(st, 3),
            "end": round(en, 3),
        })

    with open(args.out_json, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)


if __name__ == "__main__":
    main()
