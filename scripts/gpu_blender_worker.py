#!/usr/bin/env python3
"""
Nur Cinema 10.0 — Plug-and-Play Cloud GPU Blender 4.2 Cycles Worker (FastAPI)

Deployable in 1 click to Hugging Face GPU Spaces (T4 / L4 / A10G), Modal, or RunPod.
Receives a `story_manifest_in.json` payload (with optional Poly Haven 4K auto-cache),
executes Blender 4.2.9 LTS Cycles on NVIDIA OPTIX / CUDA at 1080x1920 @ 64-96 spp,
48-72 native 24fps lossless PNG frames/scene, and returns a ZIP archive of rendered
lossless PNG frames + `story_manifest_out.json` in ~90-150 seconds total!

Endpoints:
  GET  /health               -> GPU availability, Blender version, Cycles device info
  POST /render-story-bundle  -> Renders full story manifest or single shard and streams ZIP
"""

import io
import json
import os
import shutil
import subprocess
import tempfile
import time
import zipfile
from pathlib import Path
from typing import Any, Dict, Optional

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI(title="Nur Cinema 10.0 GPU Blender 4.2 Cycles Worker", version="3.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

BLENDER_BIN = os.environ.get("BLENDER_PATH") or shutil.which("blender") or "/opt/blender/blender"
STORY_SCRIPT = str(Path(__file__).resolve().parent / "blender_3d_story_animator.py")
WORKER_TOKEN = (os.environ.get("BLENDER_GPU_WORKER_TOKEN") or "").strip()


class RenderStoryRequest(BaseModel):
    manifest: Dict[str, Any]
    shardIndex: Optional[int] = None


def _check_auth(authorization: Optional[str]):
    if not WORKER_TOKEN:
        return
    if not authorization or authorization.strip() != f"Bearer {WORKER_TOKEN}":
        raise HTTPException(status_code=401, detail="Invalid GPU worker bearer token")


def _probe_gpu() -> Dict[str, Any]:
    try:
        out = subprocess.check_output(
            ["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"],
            stderr=subprocess.DEVNULL,
            timeout=5,
        ).decode("utf-8", errors="ignore").strip()
        if out:
            return {"gpuAvailable": True, "gpuSummary": out}
    except Exception:
        pass
    return {"gpuAvailable": False, "gpuSummary": "CPU fallback"}


@app.get("/health")
def health():
    gpu = _probe_gpu()
    blender_ver = ""
    try:
        blender_ver = subprocess.check_output([BLENDER_BIN, "--version"], timeout=5).decode("utf-8").splitlines()[0]
    except Exception:
        blender_ver = "unavailable"
    ok = os.path.isfile(STORY_SCRIPT) and blender_ver != "unavailable"
    return {
        "ok": ok,
        "engine": "nur_cinema_10_gpu_cycles_v3",
        "blender": blender_ver,
        "capabilities": ["blender_3d"] if ok else [],
        **gpu,
    }


@app.post("/render-story-bundle")
def render_story_bundle(req: RenderStoryRequest, authorization: Optional[str] = Header(default=None)):
    _check_auth(authorization)
    if not os.path.isfile(STORY_SCRIPT):
        raise HTTPException(status_code=500, detail="blender_3d_story_animator.py missing on GPU worker")

    tmp_dir = Path(tempfile.mkdtemp(prefix="nur_gpu_cycles_"))
    try:
        manifest = dict(req.manifest or {})
        out_dir = tmp_dir / "out"
        out_dir.mkdir(parents=True, exist_ok=True)
        manifest["outputDir"] = str(out_dir)
        manifest["resX"] = max(1080, int(manifest.get("resX") or 1080))
        manifest["resY"] = max(1920, int(manifest.get("resY") or 1920))
        manifest["samples"] = max(64, int(manifest.get("samples") or 64))

        manifest_path = tmp_dir / "story_manifest_in.json"
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

        cmd = [
            BLENDER_BIN,
            "--background",
            "--factory-startup",
            "--python-exit-code",
            "1",
            "--python",
            STORY_SCRIPT,
            "--",
            str(manifest_path),
        ]
        if req.shardIndex is not None:
            cmd.extend(["--shard-index", str(int(req.shardIndex))])

        env = dict(os.environ)
        env["CYCLES_DEVICE"] = env.get("CYCLES_DEVICE", "auto")

        t0 = time.time()
        proc = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=900)
        if proc.returncode != 0:
            raise HTTPException(
                status_code=500,
                detail=f"Blender GPU render failed (exit {proc.returncode}): {(proc.stderr or proc.stdout)[-1200:]}",
            )

        manifest_out_path = out_dir / "story_manifest_out.json"
        if not manifest_out_path.is_file():
            raise HTTPException(status_code=500, detail="GPU render completed without story_manifest_out.json")

        # Rewrite absolute framesDir paths inside manifest to relative paths before zipping
        out_meta = json.loads(manifest_out_path.read_text(encoding="utf-8"))
        for sc in out_meta.get("scenes") or []:
            fd = Path(sc.get("framesDir") or "")
            if fd.is_dir():
                sc["framesDirRel"] = os.path.relpath(str(fd), str(out_dir))
        out_meta["gpuWorkerSec"] = round(time.time() - t0, 2)
        manifest_out_path.write_text(json.dumps(out_meta, ensure_ascii=False, indent=2), encoding="utf-8")

        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_STORED) as zf:
            for file_p in sorted(out_dir.rglob("*")):
                if file_p.is_file():
                    zf.write(file_p, arcname=os.path.relpath(str(file_p), str(out_dir)))
        buf.seek(0)
        return StreamingResponse(
            buf,
            media_type="application/zip",
            headers={"X-Nur-GPU-Sec": str(out_meta["gpuWorkerSec"])},
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)
