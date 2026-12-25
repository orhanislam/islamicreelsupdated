#!/usr/bin/env python3
"""
NUR STUDIO — TRUE 3D DEPTH-PARALLAX LAYER SPLITTER (Depth-Anything-V2-Small ONNX)

Converts any 9:16 3D Animated Film plate (from gemini-nano-banana-3) into 4 true
3D depth-segmented RGBA layers (`depth: 0.05, 0.36, 0.68, 0.96`) with smooth
alpha feathering and occlusion-inpainted background fill so our 60fps Canvas
compositor produces genuine 3D perspective camera parallax (foreground objects
gliding across mid/far architecture with zero holes, zero ghosting, zero strip tearing).

Usage:
  Single image:
    python3 scripts/depth_3d_layer_splitter.py <input_image> <output_dir>
  Batch manifest (loads ONNX model ONCE for all shots):
    python3 scripts/depth_3d_layer_splitter.py --batch <manifest.json>
"""

import json
import os
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

MODEL_REPO = "onnx-community/depth-anything-v2-small"
MODEL_CANDIDATES = (
    "onnx/model_quantized.onnx",
    "onnx/model_uint8.onnx",
    "onnx/model.onnx",
)

IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32).reshape(1, 3, 1, 1)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32).reshape(1, 3, 1, 1)
DEPTH_INPUT_SIZE = 518  # 37 * 14 (Depth-Anything-V2 ViT-S patch size = 14)


def load_depth_session():
    import onnxruntime as ort
    from huggingface_hub import hf_hub_download

    model_path = None
    last_err = None
    for filename in MODEL_CANDIDATES:
        try:
            model_path = hf_hub_download(repo_id=MODEL_REPO, filename=filename)
            if model_path and os.path.isfile(model_path):
                break
        except Exception as exc:
            last_err = exc
            continue
    if not model_path:
        raise RuntimeError(f"Could not download Depth-Anything-V2-Small ONNX model: {last_err}")

    sess_opts = ort.SessionOptions()
    sess_opts.intra_op_num_threads = max(1, min(4, os.cpu_count() or 2))
    sess_opts.inter_op_num_threads = 1
    sess_opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    avail = ort.get_available_providers()
    if "CUDAExecutionProvider" in avail and os.environ.get("NUR_DISABLE_ONNX_CUDA", "").strip() != "1":
        try:
            sess = ort.InferenceSession(
                model_path,
                sess_options=sess_opts,
                providers=["CUDAExecutionProvider", "CPUExecutionProvider"],
            )
            print("[depth-3d] ⚡ ONNX CUDAExecutionProvider active", file=sys.stderr, flush=True)
            return sess
        except Exception as exc:
            print(f"[depth-3d] CUDA provider unavailable ({exc}); falling back to CPU.", file=sys.stderr, flush=True)
    return ort.InferenceSession(model_path, sess_options=sess_opts, providers=["CPUExecutionProvider"])


def predict_depth_map(session, pil_rgb: Image.Image) -> np.ndarray:
    """Returns normalized float32 depth map in [0.0 (far) .. 1.0 (near)] matching pil_rgb size."""
    w, h = pil_rgb.size
    resized = pil_rgb.resize((DEPTH_INPUT_SIZE, DEPTH_INPUT_SIZE), Image.Resampling.BICUBIC)
    arr = np.asarray(resized, dtype=np.float32) / 255.0
    nchw = np.transpose(arr, (2, 0, 1))[None, ...]
    nchw = (nchw - IMAGENET_MEAN) / IMAGENET_STD

    inp_name = session.get_inputs()[0].name
    out = session.run(None, {inp_name: nchw})[0]
    depth = np.squeeze(out).astype(np.float32)

    # Robust 2nd..98th percentile normalization so outliers don't flatten depth contrast
    lo = float(np.percentile(depth, 2))
    hi = float(np.percentile(depth, 98))
    span = max(1e-5, hi - lo)
    depth_norm = np.clip((depth - lo) / span, 0.0, 1.0)

    # Upsample smoothly to target plate size and gently feather edges
    depth_img = Image.fromarray((depth_norm * 255.0).astype(np.uint8), mode="L")
    depth_full = depth_img.resize((w, h), Image.Resampling.BICUBIC)
    depth_full = depth_full.filter(ImageFilter.GaussianBlur(radius=3.0))
    return np.asarray(depth_full, dtype=np.float32) / 255.0


def inpaint_occluded_region(rgb_u8: np.ndarray, hole_mask: np.ndarray, iterations: int = 24) -> np.ndarray:
    """
    Fast multi-scale directional pull-infill for occluded pixels behind closer 3D depth planes.
    Runs at 1/4 resolution in pure NumPy (~35ms) and smoothly replaces pixels inside `hole_mask`
    with clean surrounding background texture so foreground parallax leaves ZERO double-object ghosts.
    """
    h, w, _ = rgb_u8.shape
    if not np.any(hole_mask):
        return rgb_u8.copy()

    small_w = max(64, w // 4)
    small_h = max(64, h // 4)
    rgb_small = np.asarray(
        Image.fromarray(rgb_u8, mode="RGB").resize((small_w, small_h), Image.Resampling.BILINEAR),
        dtype=np.float32,
    )
    mask_small_img = Image.fromarray((hole_mask.astype(np.uint8) * 255), mode="L").resize(
        (small_w, small_h), Image.Resampling.BILINEAR
    )
    # Dilate mask by ~3 small-res px (~12 full-res px) to completely erase foreground edge halo
    mask_small_img = mask_small_img.filter(ImageFilter.MaxFilter(size=7))
    hole = np.asarray(mask_small_img, dtype=np.float32) > 48.0
    valid = ~hole

    if not np.any(valid):
        return rgb_u8.copy()

    cur = rgb_small.copy()
    cur[hole] = 0.0
    known = valid.astype(np.float32)

    # Iterative neighbor-average inward bleed (pushes clean background inward into occluded zones)
    for _ in range(iterations):
        # 8-neighbor weighted sum of known pixels
        acc_rgb = np.zeros_like(cur)
        acc_w = np.zeros_like(known)
        for dy, dx, weight in (
            (-1, 0, 1.0),
            (1, 0, 1.0),
            (0, -1, 1.0),
            (0, 1, 1.0),
            (-1, -1, 0.7),
            (-1, 1, 0.7),
            (1, -1, 0.7),
            (1, 1, 0.7),
        ):
            shifted_k = np.roll(np.roll(known, dy, axis=0), dx, axis=1)
            shifted_c = np.roll(np.roll(cur, dy, axis=0), dx, axis=1)
            # Prevent wraparound bleeding across image borders
            if dy > 0:
                shifted_k[:dy, :] = 0.0
            elif dy < 0:
                shifted_k[dy:, :] = 0.0
            if dx > 0:
                shifted_k[:, :dx] = 0.0
            elif dx < 0:
                shifted_k[:, dx:] = 0.0
            acc_rgb += shifted_c * (shifted_k[..., None] * weight)
            acc_w += shifted_k * weight

        fillable = (known < 0.5) & (acc_w > 1e-4)
        if not np.any(fillable):
            break
        cur[fillable] = acc_rgb[fillable] / acc_w[fillable][..., None]
        known[fillable] = 1.0

    # Smooth the filled area gently so there are no blocky edges
    filled_img = Image.fromarray(np.clip(cur, 0, 255).astype(np.uint8), mode="RGB").filter(
        ImageFilter.GaussianBlur(radius=3.0)
    )
    filled_full = np.asarray(
        filled_img.resize((w, h), Image.Resampling.BICUBIC),
        dtype=np.float32,
    )

    # Dilated soft blend mask so foreground edge pixels are fully replaced behind the foreground cutout
    blend_img = Image.fromarray((hole_mask.astype(np.uint8) * 255), mode="L").filter(
        ImageFilter.MaxFilter(size=13)
    ).filter(ImageFilter.GaussianBlur(radius=7.0))
    blend = np.clip((np.asarray(blend_img, dtype=np.float32) / 255.0) * 1.15, 0.0, 1.0)[..., None]

    out = rgb_u8.astype(np.float32) * (1.0 - blend) + filled_full * blend
    return np.clip(out, 0, 255).astype(np.uint8)


def soft_threshold_alpha(depth: np.ndarray, cutoff: float, feather: float) -> np.ndarray:
    """C2 quintic smootherstep alpha mask in [0..255] uint8 where depth >= cutoff (zero 2nd-derivative edge banding)."""
    t = np.clip((depth - (cutoff - feather)) / max(1e-4, 2.0 * feather), 0.0, 1.0)
    smooth = t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
    return np.clip(smooth * 255.0, 0, 255).astype(np.uint8)


def split_plate_into_3d_layers(session, input_path: str, output_dir: str, save_debug_depth: bool = False) -> dict:
    t0 = time.time()
    out_dir = Path(output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    pil_rgb = Image.open(input_path).convert("RGB")
    rgb = np.asarray(pil_rgb, dtype=np.uint8)
    depth = predict_depth_map(session, pil_rgb)

    if save_debug_depth:
        Image.fromarray((depth * 255.0).astype(np.uint8), mode="L").save(out_dir / "depth_map.png")

    # Compute adaptive depth quantiles so every shot (close-up, medium, wide) gets rich 4-plane depth
    q1 = float(np.clip(np.percentile(depth, 35), 0.16, 0.44))
    q2 = float(np.clip(np.percentile(depth, 62), q1 + 0.14, 0.72))
    q3 = float(np.clip(np.percentile(depth, 82), q2 + 0.10, 0.90))

    # Plane 0 (depth=0.05): Full opaque far backdrop with ALL closer objects completely occlusion-inpainted out
    bg_rgb = inpaint_occluded_region(rgb, depth > max(0.05, q1 - 0.03), iterations=36)
    p0_rgba = np.dstack([bg_rgb, np.full(depth.shape, 255, dtype=np.uint8)])

    # Plane 1 (depth=0.36): Mid-far architecture with mid-near/foreground occlusion-inpainted out
    midfar_rgb = inpaint_occluded_region(rgb, depth > max(0.10, q2 - 0.03), iterations=28)
    p1_alpha = soft_threshold_alpha(depth, q1, 0.026)
    p1_rgba = np.dstack([midfar_rgb, p1_alpha])

    # Plane 2 (depth=0.68): Hero subject plane with closest foreground occlusion-inpainted out
    hero_rgb = inpaint_occluded_region(rgb, depth > max(0.20, q3 - 0.03), iterations=22)
    p2_alpha = soft_threshold_alpha(depth, q2, 0.024)
    p2_rgba = np.dstack([hero_rgb, p2_alpha])

    # Plane 3 (depth=0.96): Closest foreground elements (lanterns, ropes, steps, thorny branch)
    p3_alpha = soft_threshold_alpha(depth, q3, 0.022)
    p3_rgba = np.dstack([rgb, p3_alpha])

    specs = [
        ("layer_0.png", 0.05, p0_rgba),
        ("layer_1.png", 0.36, p1_rgba),
        ("layer_2.png", 0.68, p2_rgba),
        ("layer_3.png", 0.96, p3_rgba),
    ]

    layers_meta = []
    for fname, dval, rgba in specs:
        fpath = str((out_dir / fname).resolve())
        Image.fromarray(rgba, mode="RGBA").save(fpath, format="PNG", compress_level=4)
        layers_meta.append({"depth": dval, "filePath": fpath})

    # Estimate skyBottom01 (where top rows stop being farthest depth) for lighting/stars placement
    row_mean_depth = depth.mean(axis=1)
    far_rows = np.where(row_mean_depth < q1 + 0.06)[0]
    sky_bottom_01 = float(np.clip((far_rows[-1] / max(1, depth.shape[0])) if len(far_rows) else 0.32, 0.14, 0.55))

    result = {
        "ok": True,
        "inputPath": str(Path(input_path).resolve()),
        "layers": layers_meta,
        "thresholds": [round(q1, 3), round(q2, 3), round(q3, 3)],
        "skyBottom01": round(sky_bottom_01, 3),
        "elapsedMs": int((time.time() - t0) * 1000),
    }
    with open(out_dir / "meta.json", "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)
    return result


def main():
    args = sys.argv[1:]
    if not args:
        print("Usage: depth_3d_layer_splitter.py <input_image> <output_dir> [--debug] | --batch <manifest.json>", file=sys.stderr)
        sys.exit(2)

    save_debug = "--debug" in args
    clean_args = [a for a in args if a != "--debug"]

    session = load_depth_session()

    if clean_args[0] == "--batch":
        manifest_path = clean_args[1]
        with open(manifest_path, "r", encoding="utf-8") as f:
            items = json.load(f)
        results = []
        for item in items:
            try:
                res = split_plate_into_3d_layers(
                    session,
                    item["inputPath"],
                    item["outputDir"],
                    save_debug_depth=save_debug,
                )
                results.append(res)
            except Exception as exc:
                results.append({"ok": False, "inputPath": item.get("inputPath"), "error": str(exc)})
        print(json.dumps({"ok": True, "results": results}))
        return

    if len(clean_args) < 2:
        print("Missing <output_dir>", file=sys.stderr)
        sys.exit(2)

    res = split_plate_into_3d_layers(session, clean_args[0], clean_args[1], save_debug_depth=save_debug)
    print(json.dumps(res))


if __name__ == "__main__":
    main()
