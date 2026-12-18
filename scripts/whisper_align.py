#!/usr/bin/env python3
"""
Waveform-Locked Character-Level Acoustic Forced Aligner v2 for Bulgarian TTS & Reels.

Extracts true millisecond word timestamps from the generated audio using faster-whisper
(CPU int8) + CHARACTER-LEVEL monotonic forced alignment (with Bulgarian digit verbalization,
Latin-to-Cyrillic transliteration, unstressed vowel folding, and Salawat folding used ONLY
for alignment matching — preserving 100% exact original subtitle spelling) + a 10ms 16kHz PCM
Speech-Envelope Silence-Barrier & Consonant Onset/Offset Snapper so:
  - Unmatched prefix/short-word characters NEVER interpolate backwards across silent pauses.
  - Whisper leading-silence attachment is trimmed to true speech onset, and vowel-peak lag
    after pauses is snapped back to the initial consonant onset (±20ms).
  - Digits ("65", "9", "100%"), Latin brands ("Al-Rehab Choco Musk", "nurpazar.com"), and
    Arabic/Bulgarian honorifics align without drift across 80+ second narrations.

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
import sys
import numpy as np

try:
    from faster_whisper import WhisperModel
except ImportError:
    WhisperModel = None


_BG_ONES = {
    0: "нула",
    1: "едно",
    2: "две",
    3: "три",
    4: "четири",
    5: "пет",
    6: "шест",
    7: "седем",
    8: "осем",
    9: "девет",
    10: "десет",
    11: "единадесет",
    12: "дванадесет",
    13: "тринадесет",
    14: "четиринадесет",
    15: "петнадесет",
    16: "шестнадесет",
    17: "седемнадесет",
    18: "осемнадесет",
    19: "деветнадесет",
}

_BG_TENS = {
    2: "двадесет",
    3: "тридесет",
    4: "четиридесет",
    5: "петдесет",
    6: "шестдесет",
    7: "седемдесет",
    8: "осемдесет",
    9: "деветдесет",
}

_BG_HUNDREDS = {
    1: "сто",
    2: "двеста",
    3: "триста",
    4: "четиристотин",
    5: "петстотин",
    6: "шестстотин",
    7: "седемстотин",
    8: "осемстотин",
    9: "деветстотин",
}

_LATIN_DIGRAPHS = (
    ("shch", "шт"),
    ("sht", "шт"),
    ("sch", "ш"),
    ("sh", "ш"),
    ("ch", "ч"),
    ("zh", "ж"),
    ("ts", "ц"),
    ("tz", "ц"),
    ("yu", "ю"),
    ("ya", "я"),
    ("yo", "ио"),
    ("kh", "х"),
    ("ph", "ф"),
    ("th", "т"),
    ("qu", "ку"),
    ("ck", "к"),
)

_LATIN_SINGLE = str.maketrans({
    "a": "а",
    "b": "б",
    "c": "к",
    "d": "д",
    "e": "е",
    "f": "ф",
    "g": "г",
    "h": "х",
    "i": "и",
    "j": "дж",
    "k": "к",
    "l": "л",
    "m": "м",
    "n": "н",
    "o": "о",
    "p": "п",
    "q": "к",
    "r": "р",
    "s": "с",
    "t": "т",
    "u": "у",
    "v": "в",
    "w": "у",
    "x": "кс",
    "y": "и",
    "z": "з",
})


def int_to_bg_phonetic(n: int) -> str:
    if n < 0:
        return "минус" + int_to_bg_phonetic(-n)
    if n < 20:
        return _BG_ONES[n]
    if n < 100:
        t, r = divmod(n, 10)
        return _BG_TENS[t] if r == 0 else f"{_BG_TENS[t]}и{_BG_ONES[r]}"
    if n < 1000:
        h, r = divmod(n, 100)
        if r == 0:
            return _BG_HUNDREDS[h]
        if r < 20 or r % 10 == 0:
            return f"{_BG_HUNDREDS[h]}и{int_to_bg_phonetic(r)}"
        return f"{_BG_HUNDREDS[h]}{int_to_bg_phonetic(r)}"
    if n < 1_000_000:
        th, r = divmod(n, 1000)
        th_str = "хиляда" if th == 1 else ("двехиляди" if th == 2 else f"{int_to_bg_phonetic(th)}хиляди")
        if r == 0:
            return th_str
        if r < 20 or (r < 100 and r % 10 == 0) or (r % 100 == 0):
            return f"{th_str}и{int_to_bg_phonetic(r)}"
        return f"{th_str}{int_to_bg_phonetic(r)}"
    return "".join(_BG_ONES.get(int(ch), "") for ch in str(n))


def norm_word(w: str) -> str:
    return re.sub(r"[^\w\u0400-\u04FF]", "", w.lower())


def phonetic_fold(s: str) -> str:
    """
    Bulgarian + Arabic-transliterated + Latin-brand + Digit phonetic normalization
    used ONLY for internal SequenceMatcher character alignment (never alters output words!).
    """
    low = (s or "").lower().strip()
    if not low:
        return ""

    # Domain & symbol expansions ("nurpazar.com" <-> "Нур Пазар точка ком", "100%" <-> "сто процента")
    low = re.sub(r"\.com(?=$|[^a-zа-я0-9])", "точкаком", low)
    low = re.sub(r"\.bg(?=$|[^a-zа-я0-9])", "точкабг", low)
    low = low.replace("ﷺ", "салалахуалеихиуасалям")
    low = low.replace("%", "процента")
    low = low.replace("€", "евро")

    # Strip Bulgarian ordinal suffixes attached to digits (e.g. "1-ви" -> "1", "65-та" -> "65")
    low = re.sub(r"(\d+)\s*-\s*(?:ви|ри|ти|ми|ва|ра|та|ма|во|ро|то|мо)\b", r"\1", low)

    # Expand digit sequences into spoken Bulgarian words so "65" matches "шестдесет и пета" and "9" matches "девет"
    def _replace_digits(match: re.Match) -> str:
        raw_d = match.group(0)
        if len(raw_d) > 6:
            return "".join(_BG_ONES.get(int(c), "") for c in raw_d)
        return int_to_bg_phonetic(int(raw_d))

    low = re.sub(r"\d+", _replace_digits, low)

    # Transliterate Latin brand/loan tokens ("Al Rehape Choco Musk", "Norpazar") into Cyrillic
    if re.search(r"[a-z]", low):
        for dg, cyr in _LATIN_DIGRAPHS:
            low = low.replace(dg, cyr)
        low = low.translate(_LATIN_SINGLE)

    low = re.sub(r"[^а-я]", "", low)
    if not low:
        return ""

    # Bulgarian phonological equivalences (unstressed vowel reduction & orthographic pairs)
    low = (
        low.replace("щ", "шт")
        .replace("й", "и")
        .replace("ѝ", "и")
        .replace("ь", "")
        .replace("ю", "иу")
        .replace("я", "иа")
        .replace("ъ", "а")
        .replace("у", "о")
    )
    # Collapse doubled letters (e.g. "аллах" -> "алах", "терраса" -> "тераса")
    low = re.sub(r"(.)\1+", r"\1", low)
    return low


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


def compute_speech_envelope(pcm: np.ndarray, hop_sec: float = 0.01):
    """
    Computes a 10ms resolution active-speech boolean mask + cumulative active-speech clock
    directly from the 16kHz mono float32 waveform.
    Adapts automatically to both clean studio TTS (-50 dB floor) and mixed ambient SFX (-37 dB floor).
    """
    sr = 16000
    hop = int(round(sr * hop_sec))  # 160 samples = 10ms
    if pcm is None or not isinstance(pcm, np.ndarray) or len(pcm) < hop * 4:
        return None

    n_frames = len(pcm) // hop
    trimmed = pcm[: n_frames * hop].reshape(n_frames, hop)
    rms = np.sqrt(np.mean(trimmed * trimmed, axis=1) + 1e-12)
    # 3-frame (30ms) smoothing kernel to stabilize plosive transients without smearing edges
    if n_frames >= 3:
        kernel = np.array([0.25, 0.50, 0.25], dtype=np.float32)
        rms_smooth = np.convolve(rms, kernel, mode="same")
    else:
        rms_smooth = rms

    rms_db = 20.0 * np.log10(rms_smooth + 1e-7)
    floor_db = float(np.clip(np.percentile(rms_db, 15), -54.0, -32.0))
    peak_db = float(np.percentile(rms_db, 95))
    # Dynamic threshold: 8.5 dB above ambient/silence floor, capped so quiet consonants (-31 dB) are captured
    onset_db = float(np.clip(floor_db + 8.5, -35.5, min(-24.0, peak_db - 6.0)))

    is_speech = rms_db >= onset_db

    # Bridge brief consonant stop-closures <= 70ms (7 frames) inside words
    max_bridge = 7
    i = 0
    while i < n_frames:
        if is_speech[i]:
            i += 1
            continue
        j = i
        while j < n_frames and not is_speech[j]:
            j += 1
        if i > 0 and j < n_frames and (j - i) <= max_bridge:
            is_speech[i:j] = True
        i = j

    # Suppress isolated 1-frame (<20ms) clicks surrounded by silence
    for f in range(1, n_frames - 1):
        if is_speech[f] and not is_speech[f - 1] and not is_speech[f + 1]:
            is_speech[f] = False

    # Cumulative speech-time integral (silence advances at 2% weight to preserve strict monotonicity)
    weights = np.where(is_speech, hop_sec, hop_sec * 0.02).astype(np.float64)
    cum_speech = np.zeros(n_frames + 1, dtype=np.float64)
    cum_speech[1:] = np.cumsum(weights)

    return {
        "hop_sec": hop_sec,
        "n_frames": n_frames,
        "rms_db": rms_db,
        "is_speech": is_speech,
        "cum_speech": cum_speech,
        "floor_db": floor_db,
        "onset_db": onset_db,
    }


def speech_clock_at(env, t_sec: float) -> float:
    hop = env["hop_sec"]
    n_f = env["n_frames"]
    cum = env["cum_speech"]
    x = float(np.clip(t_sec / hop, 0.0, float(n_f)))
    i = min(n_f - 1, int(x))
    frac = x - i
    return float(cum[i] + frac * (cum[i + 1] - cum[i]))


def invert_speech_clock(env, target_val: float) -> float:
    hop = env["hop_sec"]
    n_f = env["n_frames"]
    cum = env["cum_speech"]
    if target_val <= 0.0:
        return 0.0
    if target_val >= cum[-1]:
        return n_f * hop
    idx = int(np.searchsorted(cum, target_val, side="right")) - 1
    idx = max(0, min(n_f - 1, idx))
    denom = max(1e-9, cum[idx + 1] - cum[idx])
    frac = np.clip((target_val - cum[idx]) / denom, 0.0, 1.0)
    return float((idx + frac) * hop)


def transcribe_words(model, audio_input, use_vad: bool):
    # Do NOT pass expected_text as initial_prompt: Whisper treats matching opening text as
    # prior context and skips/delays the opening words.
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
    Flattens words into a continuous phonetic character string + per-character metadata.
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
            step = max(0.004, (en - st) / max(1, n_ch))
            for k, ch in enumerate(fold):
                chars.append(ch)
                char_times.append((st + k * step, min(en, st + (k + 1) * step)))
        else:
            for ch in fold:
                chars.append(ch)
            word_spans.append((start_idx, len(chars)))

    return "".join(chars), char_times, word_spans


def strip_leading_breath_island(st: float, en: float, env) -> float:
    """
    Gemini Studio TTS realistic voices (Charon, Puck, Orus, Iapetus) synthesize an audible
    300-400ms breath inhalation (-20..-26 dB) followed by an 80-220ms glottal silence (-38 dB)
    before the actual spoken word (-8..-13 dB). Whisper VAD attaches that breath + pause to
    the word's start timestamp. If [st, en] contains an unbridged silence gap (>=80ms) where
    the leading island is >=7.0 dB quieter than the main voiced island, advance st to the true
    voiced onset right after the glottal pause!
    """
    if env is None or (en - st) < 0.32:
        return st
    hop = env["hop_sec"]
    n_f = env["n_frames"]
    is_sp = env["is_speech"]
    rms_db = env["rms_db"]
    f_s = max(0, min(n_f - 1, int(round(st / hop))))
    f_e = max(0, min(n_f - 1, int(round(en / hop))))
    if f_e - f_s < 30:
        return st

    # Scan for the last internal unbridged silence gap (>= 8 frames = 80ms) before the main voiced nucleus
    best_voiced_onset = -1
    k = f_s + 4
    while k < f_e - 4:
        if not is_sp[k]:
            g0 = k
            while k < f_e - 2 and not is_sp[k]:
                k += 1
            g1 = k
            if (g1 - g0) >= 8 and g0 > f_s + 2 and (f_e - g1) >= 4:
                pre_peak = float(np.max(rms_db[f_s:g0]))
                post_peak = float(np.max(rms_db[g1 : f_e + 1]))
                if post_peak - pre_peak >= 6.8:
                    best_voiced_onset = g1
        else:
            k += 1

    if best_voiced_onset > f_s:
        cand = max(st, best_voiced_onset * hop - 0.015)
        if en - cand >= 0.05:
            return cand
    return st


def refine_timings_with_envelope(word_timings, expected_words, env, audio_dur: float):
    """
    Locks aligned word boundaries directly onto the 10ms 16kHz PCM speech envelope:
      1) Strips pre-word breath inhalations separated by a glottal pause.
      2) Trims leading silence attached by Whisper to post-pause word starts (e.g. 53.70s -> 54.44s).
      3) Pre-snaps vowel-lagged post-pause word starts back to their true initial consonant onset
         (e.g. "Действие!" 72.78s -> 72.63s) without ever crossing into the previous word.
      4) Trims trailing dead silence on pre-pause word ends so breath pauses stay clean and natural.
    """
    if env is None or not word_timings:
        return word_timings

    hop = env["hop_sec"]
    n_f = env["n_frames"]
    is_speech = env["is_speech"]
    n_words = len(word_timings)

    def frame_of(t: float) -> int:
        return max(0, min(n_f - 1, int(round(t / hop))))

    # Pass 1: Strip leading breath islands & trim trailing silence on words followed by a pause
    for i in range(n_words):
        st, en = word_timings[i]
        st = strip_leading_breath_island(st, en, env)
        word_timings[i][0] = st
        nxt_st = word_timings[i + 1][0] if i + 1 < n_words else audio_dur
        f_st = frame_of(st)
        f_en = frame_of(en)
        if f_en > f_st + 4 and not is_speech[f_en]:
            # Walk back through trailing silence to the last active speech frame of this word
            f_cur = f_en
            while f_cur > f_st + 3 and not is_speech[f_cur]:
                f_cur -= 1
            if is_speech[f_cur]:
                trimmed_en = min(en, max(st + 0.055, (f_cur + 1) * hop + 0.02))
                if nxt_st - trimmed_en >= 0.08:
                    word_timings[i][1] = trimmed_en

    # Pass 2: Snap word starts out of leading silence OR back to post-pause consonant onset
    prev_end = 0.0
    for i in range(n_words):
        st, en = word_timings[i]
        if i > 0 and st < prev_end:
            st = prev_end
        if en < st + 0.05:
            en = min(audio_dur, st + 0.05)

        st = strip_leading_breath_island(st, en, env)
        f_st = frame_of(st)
        f_en = frame_of(en)
        f_prev = frame_of(prev_end) if i > 0 else 0

        # Case A: st sits inside silence -> advance to the first sustained active speech frame
        if not is_speech[f_st]:
            f_Lim = min(n_f - 1, max(f_st, f_en - 3))
            f_scan = f_st
            found = -1
            while f_scan <= f_Lim:
                if is_speech[f_scan] and (f_scan + 1 >= n_f or is_speech[f_scan + 1]):
                    found = f_scan
                    break
                f_scan += 1
            if found >= 0:
                cand_st = max(prev_end if i > 0 else 0.0, found * hop - 0.015)
                if en - cand_st >= 0.05:
                    st = cand_st
                    st = strip_leading_breath_island(st, en, env)
                    f_st = frame_of(st)

        # Case B: Word follows a real silent pause, and Whisper anchored on the vowel peak (+60..220ms late)
        # Walk backward to the start of THIS speech island (only if separated from prev_end by silence!)
        has_pause_before = (i == 0) or (st - prev_end >= 0.07) or (not np.all(is_speech[f_prev : max(f_prev + 1, f_st)]))
        if has_pause_before and is_speech[f_st]:
            max_back_frames = 22  # at most 220ms lookback for initial consonant cluster
            min_f = (f_prev + 3) if i > 0 else 0
            f_back = f_st
            steps = 0
            while f_back > min_f and steps < max_back_frames and is_speech[f_back - 1]:
                f_back -= 1
                steps += 1
            # Confirm we actually hit a silence boundary (or t=0 for word 0) so we never steal from word i-1
            hit_silence_edge = (f_back == 0 and i == 0) or (f_back > 0 and not is_speech[f_back - 1])
            if hit_silence_edge and f_back < f_st:
                cand_st = max(prev_end + 0.03 if i > 0 else 0.0, f_back * hop - 0.015)
                st = min(st, cand_st)

        if en < st + 0.05:
            en = min(audio_dur, st + 0.05)
        word_timings[i] = [st, en]
        prev_end = en

    return word_timings


def align_character_level(expected_words, whisper_words, audio_dur, env=None):
    # Pre-clean Whisper word start/end against leading silence & breath inhalations BEFORE character
    # interpolation so Whisper's VAD padding cannot pull matched character anchors into pauses!
    cleaned_wh = []
    for idx_w, w in enumerate(whisper_words):
        st = float(w["start"])
        en = float(w["end"])
        if env is not None:
            st = strip_leading_breath_island(st, en, env)
            hop = env["hop_sec"]
            n_f = env["n_frames"]
            is_sp = env["is_speech"]
            f_s = max(0, min(n_f - 1, int(round(st / hop))))
            f_e = max(0, min(n_f - 1, int(round(en / hop))))
            if not is_sp[f_s] and f_e > f_s + 2:
                k = f_s
                while k <= f_e - 2 and not is_sp[k]:
                    k += 1
                if is_sp[k]:
                    st = max(st, k * hop - 0.01)
                    st = strip_leading_breath_island(st, en, env)
            if f_e > f_s + 3 and not is_sp[f_e]:
                k = f_e
                while k > f_s + 2 and not is_sp[k]:
                    k -= 1
                if is_sp[k]:
                    en = min(en, max(st + 0.04, (k + 1) * hop + 0.015))
        if en < st + 0.03:
            en = st + 0.03
        cleaned_wh.append({
            "word": w["word"],
            "fold": w["fold"],
            "start": st,
            "end": en,
        })

    # Detect Salawat display phrase ("мир да бъде с него") when audio speaks Arabic Salawat
    exp_folds = []
    wh_joined = "".join(w["fold"] for w in cleaned_wh)
    i_exp = 0
    while i_exp < len(expected_words):
        if (
            i_exp + 4 < len(expected_words)
            and [norm_word(expected_words[i_exp + k]) for k in range(5)] == ["мир", "да", "бъде", "с", "него"]
            and "салалах" in wh_joined
            and "мирдабадеснего" not in wh_joined
        ):
            # Map the 5 Bulgarian display tokens across the spoken Arabic Salawat syllables
            sal_parts = ["сала", "лахо", "алеихи", "оа", "салиам"]
            exp_folds.extend(sal_parts)
            i_exp += 5
            continue
        exp_folds.append(phonetic_fold(expected_words[i_exp]))
        i_exp += 1

    exp_str, _, word_spans = build_char_stream(exp_folds, is_whisper=False)
    wh_str, wh_char_times, _ = build_char_stream(cleaned_wh, is_whisper=True)

    if not exp_str or not wh_str:
        return None

    # 1. Character-level monotonic alignment via SequenceMatcher
    matcher = difflib.SequenceMatcher(None, exp_str, wh_str, autojunk=False)
    raw_blocks = [b for b in matcher.get_matching_blocks() if b.size > 0]

    # 2. Outlier Anchor Filter: drop 1-2 char accidental matches that jump wildly in time
    strong_anchors = [b for b in raw_blocks if b.size >= 3]
    filtered_blocks = []
    for blk in raw_blocks:
        if blk.size >= 3 or len(strong_anchors) < 2:
            filtered_blocks.append(blk)
            continue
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
            if abs(t_blk - t_expected) > 1.10:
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

    # 4. Speech-Envelope-Aware Interpolation of unmatched character spans:
    #    Allocates unmatched characters ONLY across active-speech frames inside [t_left, t_right],
    #    preventing post-pause word prefixes from stretching backwards across silent breath pauses!
    n_chars = len(exp_str)
    first_wh_start = cleaned_wh[0]["start"]
    last_wh_end = cleaned_wh[-1]["end"]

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
        if env is not None and (t_right - t_left) >= 0.08:
            sc_left = speech_clock_at(env, t_left)
            sc_right = speech_clock_at(env, t_right)
            if sc_right > sc_left + 1e-5:
                sc_step = (sc_right - sc_left) / span_len
                for k in range(span_len):
                    exp_char_start[g_start + k] = invert_speech_clock(env, sc_left + k * sc_step)
                    exp_char_end[g_start + k] = invert_speech_clock(env, sc_left + (k + 1) * sc_step)
                continue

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
            en = min(audio_dur, st + 0.10)
        if st < prev_end and w_idx > 0:
            st = prev_end
        if en < st + 0.05:
            en = min(audio_dur, st + 0.05)
        word_timings.append([st, en])
        prev_end = en

    # 6. Active-Speech Anti-Crush & Anti-Gap Guard
    for i in range(len(word_timings) - 1):
        cur_end = word_timings[i][1]
        nxt_start = word_timings[i + 1][0]
        gap = nxt_start - cur_end
        if gap <= 0.18:
            continue
        speech_in_gap = [
            w for w in cleaned_wh
            if (w["start"] + w["end"]) * 0.5 > cur_end + 0.08
            and (w["start"] + w["end"]) * 0.5 < nxt_start - 0.08
        ]
        if speech_in_gap:
            back_start = i
            while back_start > 0 and (word_timings[back_start][1] - word_timings[back_start][0]) < 0.16:
                back_start -= 1
                if i - back_start >= 6:
                    break
            span_start = word_timings[back_start][0]
            span_end = nxt_start
            chunk_words = expected_words[back_start : i + 1]
            weights = [max(1.5, float(len(phonetic_fold(w)) or len(norm_word(w)) or 2)) for w in chunk_words]
            tot_w = sum(weights) or 1.0
            cur_t = span_start
            total_span = max(0.08 * len(chunk_words), span_end - span_start)
            for k, wt in enumerate(weights):
                nxt_t = cur_t + total_span * (wt / tot_w)
                word_timings[back_start + k] = [cur_t, nxt_t]
                cur_t = nxt_t

    # 7. Final 10ms PCM Speech-Envelope Onset/Offset Snapper
    word_timings = refine_timings_with_envelope(word_timings, expected_words, env, audio_dur)
    return word_timings


def _has_cuda_gpu() -> bool:
    forced = os.environ.get("NUR_WHISPER_DEVICE", "").strip().lower()
    if forced == "cpu":
        return False
    try:
        import ctranslate2
        if hasattr(ctranslate2, "get_cuda_device_count") and ctranslate2.get_cuda_device_count() > 0:
            return True
    except Exception:
        pass
    try:
        import torch
        if torch.cuda.is_available():
            return True
    except Exception:
        pass
    return False


def load_best_whisper_model(cpu_threads: int):
    explicit = os.environ.get("NUR_WHISPER_MODEL", "").strip()
    use_cuda = _has_cuda_gpu()
    candidates = [explicit, "base"] if explicit and explicit != "base" else ["base"]
    last_err = None
    if use_cuda:
        for name in candidates:
            for ctype in ("float16", "int8_float16"):
                try:
                    model = WhisperModel(name, device="cuda", compute_type=ctype)
                    print(f"[whisper_align] ⚡ NVIDIA CUDA GPU active ({name}, {ctype})", file=sys.stderr, flush=True)
                    return model
                except Exception as err:
                    last_err = err
        print(f"[whisper_align] CUDA init failed ({last_err}); falling back cleanly to CPU int8.", file=sys.stderr, flush=True)
    for name in candidates:
        try:
            return WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=cpu_threads)
        except Exception as err:
            last_err = err
    if last_err:
        raise last_err
    return WhisperModel("base", device="cpu", compute_type="int8", cpu_threads=cpu_threads)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", required=True)
    parser.add_argument("--text-file", required=True)
    parser.add_argument("--out-json", required=True)
    args = parser.parse_args()

    with open(args.text_file, "r", encoding="utf-8") as f:
        expected_text = f.read().strip()

    expected_words = [w for w in expected_text.split() if w.strip()]
    if not expected_words or WhisperModel is None:
        with open(args.out_json, "w", encoding="utf-8") as f:
            json.dump([], f)
        return

    threads = max(1, min(4, os.cpu_count() or 2))
    model = load_best_whisper_model(threads)

    pcm = None
    try:
        pcm = load_audio_pcm16k(args.audio)
        audio_input = pcm
    except Exception:
        audio_input = args.audio

    env = compute_speech_envelope(pcm, hop_sec=0.01) if pcm is not None else None

    whisper_words, audio_dur = transcribe_words(model, audio_input, use_vad=True)

    # Safety fallback: if VAD accidentally dropped >35% of spoken phonetic chars, retry without VAD
    exp_char_count = sum(len(phonetic_fold(w)) for w in expected_words)
    wh_char_count = sum(len(w["fold"]) for w in whisper_words)
    if wh_char_count < exp_char_count * 0.65:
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

    aligned = align_character_level(expected_words, whisper_words, audio_dur, env=env)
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
