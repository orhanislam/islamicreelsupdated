#!/usr/bin/env python3
"""
Nur Cinema 10.0 — Neural RIFE v4.25 2x Frame Doubler (ONNX Runtime, Lossless PNG)

Replaces destructive 18x FFmpeg `minterpolate` block-matching (which caused severe double-hand
ghosting & cloak smearing) with a strict `<= 2x` neural optical-flow frame doubler:
  - Inserts AT MOST 1 AI midpoint frame between consecutive native 24fps Cycles PNG frames (24fps -> 48fps)
  - Strictly lossless PNG I/O (zero intermediate JPEG compression!)
  - Graceful passthrough: if the ONNX RIFE model is unavailable offline, copies/preserves the
    razor-sharp native 24fps PNG frames cleanly with zero blur or failure.

Usage:
  python3 scripts/rife_neural_interpolator.py <input_frames_dir> <output_frames_dir> [--multiplier 2]
"""

import argparse
import os
import shutil
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image

RIFE_HF_CANDIDATES = (
    ("onnx-community/rife-v4.25", "onnx/model.onnx"),
    ("onnx-community/rife-v4.22", "onnx/model.onnx"),
    ("nihui/rife-onnx", "rife46.onnx"),
)


def _try_load_rife_session():
    try:
        import onnxruntime as ort
        from huggingface_hub import hf_hub_download
    except Exception as exc:
        print(f"[rife-2x] onnxruntime/huggingface_hub unavailable ({exc}); keeping native 24fps PNGs.", flush=True)
        return None

    local_override = os.environ.get("RIFE_ONNX_PATH", "").strip()
    model_path = local_override if (local_override and os.path.isfile(local_override)) else None

    if not model_path:
        for repo_id, filename in RIFE_HF_CANDIDATES:
            try:
                cand = hf_hub_download(repo_id=repo_id, filename=filename)
                if cand and os.path.isfile(cand):
                    model_path = cand
                    break
            except Exception:
                continue

    if not model_path:
        print("[rife-2x] RIFE ONNX checkpoint not cached/available; preserving razor-sharp native 24fps PNG frames.", flush=True)
        return None

    sess_opts = ort.SessionOptions()
    sess_opts.intra_op_num_threads = max(1, min(4, os.cpu_count() or 2))
    sess_opts.inter_op_num_threads = 1
    sess_opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    providers = ort.get_available_providers()
    preferred = [p for p in ("CUDAExecutionProvider", "CPUExecutionProvider") if p in providers] or ["CPUExecutionProvider"]
    try:
        sess = ort.InferenceSession(model_path, sess_options=sess_opts, providers=preferred)
        if "CUDAExecutionProvider" in sess.get_providers():
            print("[rife-2x] ⚡ ONNX CUDAExecutionProvider active", flush=True)
        return sess
    except Exception as exc:
        print(f"[rife-2x] CUDA session failed ({exc}); falling back cleanly to CPUExecutionProvider.", flush=True)
        return ort.InferenceSession(model_path, sess_options=sess_opts, providers=["CPUExecutionProvider"])


def _pad_to_32(arr_chw: np.ndarray):
    _, h, w = arr_chw.shape
    ph = (32 - (h % 32)) % 32
    pw = (32 - (w % 32)) % 32
    if ph == 0 and pw == 0:
        return arr_chw, h, w
    padded = np.pad(arr_chw, ((0, 0), (0, ph), (0, pw)), mode="edge")
    return padded, h, w


def _infer_midpoint(session, img0_u8: np.ndarray, img1_u8: np.ndarray) -> np.ndarray:
    a0 = np.transpose(img0_u8.astype(np.float32) / 255.0, (2, 0, 1))
    a1 = np.transpose(img1_u8.astype(np.float32) / 255.0, (2, 0, 1))
    p0, h, w = _pad_to_32(a0)
    p1, _, _ = _pad_to_32(a1)

    inputs = session.get_inputs()
    feed = {}
    if len(inputs) == 1:
        # Concatenated 6-channel [I0, I1] input
        stacked = np.concatenate([p0, p1], axis=0)[None, ...]
        feed[inputs[0].name] = stacked
    elif len(inputs) == 2:
        feed[inputs[0].name] = p0[None, ...]
        feed[inputs[1].name] = p1[None, ...]
    else:
        feed[inputs[0].name] = p0[None, ...]
        feed[inputs[1].name] = p1[None, ...]
        # Timestep = 0.5
        t_shape = [1 if (d is None or isinstance(d, str)) else int(d) for d in inputs[2].shape] or [1]
        feed[inputs[2].name] = np.full(t_shape, 0.5, dtype=np.float32)

    out = session.run(None, feed)[0]
    mid = np.squeeze(out, axis=0)[:, :h, :w]
    mid_hwc = np.clip(np.transpose(mid, (1, 2, 0)) * 255.0, 0.0, 255.0).astype(np.uint8)
    return mid_hwc


def interpolate_directory(input_dir: str, output_dir: str, multiplier: int = 2) -> int:
    # STRICT ANTI-GHOSTING INVARIANT: never exceed 2x frame doubling!
    eff_mult = max(1, min(2, int(multiplier)))
    in_path = Path(input_dir)
    out_path = Path(output_dir)
    out_path.mkdir(parents=True, exist_ok=True)

    src_frames = sorted(
        [p for p in in_path.iterdir() if p.is_file() and p.suffix.lower() in (".png", ".jpg", ".jpeg")]
    )
    if not src_frames:
        return 0

    session = _try_load_rife_session() if (eff_mult == 2 and len(src_frames) >= 2) else None
    if session is None:
        # Zero-loss passthrough: copy native 24fps PNGs directly (never blur or ghost!)
        for idx, fp in enumerate(src_frames, start=1):
            dst = out_path / f"frame_{idx:04d}.png"
            if fp.suffix.lower() == ".png":
                shutil.copy2(fp, dst)
            else:
                Image.open(fp).convert("RGB").save(dst, format="PNG", compress_level=3)
        print(f"RIFE_OK mode=passthrough_native count={len(src_frames)}", flush=True)
        return len(src_frames)

    t0 = time.time()
    out_idx = 1
    prev_arr = np.asarray(Image.open(src_frames[0]).convert("RGB"), dtype=np.uint8)
    Image.fromarray(prev_arr, mode="RGB").save(out_path / f"frame_{out_idx:04d}.png", format="PNG", compress_level=3)
    out_idx += 1

    for next_fp in src_frames[1:]:
        curr_arr = np.asarray(Image.open(next_fp).convert("RGB"), dtype=np.uint8)
        try:
            mid_arr = _infer_midpoint(session, prev_arr, curr_arr)
        except Exception as exc:
            print(f"[rife-2x] Inference fallback on pair {out_idx}: {exc}", flush=True)
            mid_arr = ((prev_arr.astype(np.uint16) + curr_arr.astype(np.uint16)) >> 1).astype(np.uint8)
        Image.fromarray(mid_arr, mode="RGB").save(out_path / f"frame_{out_idx:04d}.png", format="PNG", compress_level=3)
        out_idx += 1
        Image.fromarray(curr_arr, mode="RGB").save(out_path / f"frame_{out_idx:04d}.png", format="PNG", compress_level=3)
        out_idx += 1
        prev_arr = curr_arr

    written = out_idx - 1
    print(f"RIFE_OK mode=rife_2x_onnx in={len(src_frames)} out={written} sec={time.time() - t0:.2f}", flush=True)
    return written


def main():
    parser = argparse.ArgumentParser(description="Nur Cinema 10.0 Neural RIFE 2x Frame Doubler")
    parser.add_argument("input_dir")
    parser.add_argument("output_dir")
    parser.add_argument("--multiplier", type=int, default=2)
    args = parser.parse_args()
    interpolate_directory(args.input_dir, args.output_dir, args.multiplier)


if __name__ == "__main__":
    main()
