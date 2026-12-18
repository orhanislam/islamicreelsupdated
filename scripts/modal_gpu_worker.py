#!/usr/bin/env python3
"""
Nur Studio — 100% Automatic 24/7 Serverless NVIDIA T4 GPU Worker (Modal.com)

Runs our exact Universal GPU Render Worker (`scripts/colab_gpu_worker.py`) on Modal's
Starter Free Tier ($30/month free credits = ~50+ hrs/mo of NVIDIA T4 GPU, ~1,000+ renders/mo):
  - Scales to ZERO when idle ($0.00 idle cost!)
  - Wakes automatically in seconds when GitHub Actions or Reel Studio sends a render
  - Runs NVIDIA h264_nvenc + CUDA faster-whisper + ONNX CUDA (Depth/RIFE) + Blender 4.2 Cycles GPU
  - Permanent HTTPS URL (never changes, no Colab tabs, no 4-hour disconnects!)

Deploy once:
  pip install modal
  modal token set --token-id <ID> --token-secret <SECRET>
  modal deploy scripts/modal_gpu_worker.py
"""

import os
import sys
from pathlib import Path

import modal

APP_NAME = "nur-studio-gpu-worker"
REPO_LOCAL_ROOT = Path(__file__).resolve().parent.parent

# Bake full GPU render runtime (CUDA 12.4 + FFmpeg NVENC + Node 22 + Studio Fonts + Blender 4.2 + Python CUDA AI)
gpu_image = (
    modal.Image.from_registry("nvidia/cuda:12.4.1-runtime-ubuntu22.04", add_python="3.11")
    .apt_install(
        "curl",
        "ca-certificates",
        "xz-utils",
        "ffmpeg",
        "fontconfig",
        "fonts-dejavu-core",
        "fonts-noto-core",
        "fonts-noto-color-emoji",
        "libxi6",
        "libxrender1",
        "libxfixes3",
        "libxkbcommon0",
        "libgl1",
        "libsm6",
        "libice6",
        "libxxf86vm1",
        "libegl1",
    )
    .run_commands(
        "curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs",
        "mkdir -p /opt/blender && curl -fsSL https://download.blender.org/release/Blender4.2/blender-4.2.9-linux-x64.tar.xz | tar -xJ --strip-components=1 -C /opt/blender",
    )
    .pip_install(
        "fastapi>=0.115",
        "uvicorn>=0.30",
        "pydantic>=2.0",
        "pillow>=10.0",
        "numpy>=1.26",
        "edge-tts>=6.1",
        "faster-whisper>=1.0",
        "onnxruntime-gpu>=1.18",
        "huggingface_hub>=0.24",
    )
    .add_local_file(str(REPO_LOCAL_ROOT / "package.json"), "/app/package.json", copy=True)
    .add_local_file(str(REPO_LOCAL_ROOT / "package-lock.json"), "/app/package-lock.json", copy=True)
    .run_commands("cd /app && (npm ci --no-audit --no-fund --loglevel=error || npm install --no-audit --no-fund --loglevel=error) && npm install -g --no-audit --no-fund --loglevel=error tsx")
    .add_local_dir(str(REPO_LOCAL_ROOT / "public"), "/app/public", copy=True)
    .run_commands(
        "mkdir -p /usr/local/share/fonts/nur-studio && cp -f /app/public/fonts/*.ttf /usr/local/share/fonts/nur-studio/ || true && fc-cache -f"
    )
    .add_local_dir(str(REPO_LOCAL_ROOT / "src"), "/app/src", copy=True)
    .add_local_dir(str(REPO_LOCAL_ROOT / "scripts"), "/app/scripts", copy=True)
    .add_local_file(str(REPO_LOCAL_ROOT / "tsconfig.json"), "/app/tsconfig.json", copy=True)
)

app = modal.App(name=APP_NAME, image=gpu_image)

# Persistent volume caches Whisper & ONNX weights across cold starts for instant startup
model_cache_vol = modal.Volume.from_name("nur-gpu-model-cache", create_if_missing=True)


@app.function(
    gpu="T4",
    cpu=4.0,
    memory=16384,
    timeout=1200,
    scaledown_window=60,
    max_containers=1,
    volumes={"/root/.cache/huggingface": model_cache_vol},
    secrets=[modal.Secret.from_name("nur-gpu-worker-secrets")],
)
@modal.concurrent(max_inputs=8)
@modal.asgi_app()
def web():
    os.environ["NUR_IS_COLAB_WORKER"] = "1"
    os.environ["BLENDER_PATH"] = "/opt/blender/blender"
    os.environ["CYCLES_DEVICE"] = "auto"
    os.chdir("/app")
    if "/app/scripts" not in sys.path:
        sys.path.insert(0, "/app/scripts")
    from colab_gpu_worker import app as fastapi_app

    return fastapi_app
