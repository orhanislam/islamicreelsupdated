#!/usr/bin/env python3
"""
Nur Studio — Universal Google Colab GPU Render Worker (FastAPI)

Accelerates ALL renders across Islamic Reels Studio & Nur Pazar on a single free/pro
Google Colab NVIDIA GPU (T4 / L4 / A100) via Cloudflare Tunnel:
  - GET  /health               -> GPU, NVENC, CUDA Whisper, ONNX CUDA, Blender 4.2, Node 22 status (CORS enabled)
  - POST /render-task          -> Full `executeRenderTask` render (Autopilot 24/7, Sabr 2D, Kids Cinema,
                                  Live TikTok Cinema, Tanzil Vector, Pexels B-Roll, Carousel Video,
                                  Remotion 3D+2D, Blender 3D) using NVENC + CUDA Whisper + CUDA ONNX + GPU Blender
  - POST /render-nur-pazar-ad  -> Full 1080p60 Nur Pazar Halal 2D Story Ad render using CUDA Whisper + NVENC
  - POST /render-story-bundle  -> Blender 4.2 Cycles OPTIX/CUDA 3D scene batch (100% compatible with gpu_blender_worker.py)
  - POST /whisper-align        -> CUDA faster-whisper ±25ms forced word alignment
  - POST /depth-split          -> ONNX CUDA Depth-Anything-V2 4-layer 3D parallax splitter
  - POST /rife-interpolate     -> ONNX CUDA RIFE v4.25 2x lossless PNG frame doubler
"""

import asyncio
import base64
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Optional

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI(title="Nur Studio Universal Colab GPU Render Worker", version="4.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

SCRIPTS_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPTS_DIR.parent
BLENDER_BIN = os.environ.get("BLENDER_PATH") or shutil.which("blender") or "/opt/blender/blender"
STORY_SCRIPT = str(SCRIPTS_DIR / "blender_3d_story_animator.py")
WHISPER_SCRIPT = str(SCRIPTS_DIR / "whisper_align.py")
DEPTH_SCRIPT = str(SCRIPTS_DIR / "depth_3d_layer_splitter.py")
RIFE_SCRIPT = str(SCRIPTS_DIR / "rife_neural_interpolator.py")
RENDER_TASK_RUNNER = str(SCRIPTS_DIR / "colab-render-task-runner.ts")
NUR_PAZAR_RUNNER = str(SCRIPTS_DIR / "colab-nur-pazar-runner.ts")

START_TIME = time.time()
HEAVY_GPU_LOCK = threading.Lock()
ACTIVE_JOB_STATE: Dict[str, Any] = {"busy": False, "activeJob": None, "startedAt": None}
HEALTH_CACHE: Dict[str, Any] = {}


def _get_worker_token() -> str:
    return (
        os.environ.get("COLAB_GPU_WORKER_TOKEN")
        or os.environ.get("BLENDER_GPU_WORKER_TOKEN")
        or ""
    ).strip()


def _check_auth(authorization: Optional[str]):
    token = _get_worker_token()
    if not token:
        return
    if not authorization or authorization.strip() != f"Bearer {token}":
        raise HTTPException(status_code=401, detail="Invalid GPU worker bearer token")


def _probe_gpu() -> Dict[str, Any]:
    try:
        out = (
            subprocess.check_output(
                ["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"],
                stderr=subprocess.DEVNULL,
                timeout=5,
            )
            .decode("utf-8", errors="ignore")
            .strip()
        )
        if out:
            return {"gpuAvailable": True, "gpuSummary": out.splitlines()[0]}
    except Exception:
        pass
    return {"gpuAvailable": False, "gpuSummary": "CPU fallback"}


def _probe_nvenc() -> bool:
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        return False
    try:
        proc = subprocess.run(
            [
                ffmpeg_bin,
                "-hide_banner",
                "-loglevel",
                "error",
                "-f",
                "lavfi",
                "-i",
                "color=c=black:s=64x64:d=0.04:r=25",
                "-frames:v",
                "1",
                "-c:v",
                "h264_nvenc",
                "-pix_fmt",
                "yuv420p",
                "-f",
                "null",
                "-",
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=6,
        )
        return proc.returncode == 0
    except Exception:
        return False


def _probe_cuda_whisper() -> bool:
    try:
        import ctranslate2
        import faster_whisper  # noqa: F401

        return hasattr(ctranslate2, "get_cuda_device_count") and ctranslate2.get_cuda_device_count() > 0
    except Exception:
        return False


def _probe_onnx_cuda() -> bool:
    try:
        import onnxruntime as ort

        return "CUDAExecutionProvider" in ort.get_available_providers()
    except Exception:
        return False


def _probe_node() -> str:
    node_bin = shutil.which("node")
    if not node_bin:
        return "unavailable"
    try:
        return subprocess.check_output([node_bin, "--version"], timeout=5).decode("utf-8").strip()
    except Exception:
        return "unavailable"


def _probe_blender() -> str:
    try:
        return subprocess.check_output([BLENDER_BIN, "--version"], timeout=5).decode("utf-8").splitlines()[0]
    except Exception:
        return "unavailable"


def _get_static_probes() -> Dict[str, Any]:
    if not HEALTH_CACHE:
        gpu = _probe_gpu()
        nvenc = _probe_nvenc()
        cuda_whisper = _probe_cuda_whisper()
        onnx_cuda = _probe_onnx_cuda()
        node_ver = _probe_node()
        blender_ver = _probe_blender()
        has_tsx = (REPO_ROOT / "node_modules" / ".bin" / "tsx").is_file() or bool(shutil.which("tsx"))
        has_node = node_ver != "unavailable" and (REPO_ROOT / "node_modules").is_dir() and has_tsx

        caps: List[str] = []
        if blender_ver != "unavailable" and os.path.isfile(STORY_SCRIPT):
            caps.append("blender_3d")
        if os.path.isfile(WHISPER_SCRIPT):
            caps.append("whisper_align")
        if os.path.isfile(DEPTH_SCRIPT):
            caps.append("depth_split")
        if os.path.isfile(RIFE_SCRIPT):
            caps.append("rife_interpolate")
        if nvenc:
            caps.append("ffmpeg_nvenc")
        if has_node and os.path.isfile(NUR_PAZAR_RUNNER):
            caps.append("nur_pazar_ad")
        if has_node and os.path.isfile(RENDER_TASK_RUNNER):
            caps.append("render_task")

        HEALTH_CACHE.update(
            {
                **gpu,
                "nvencAvailable": nvenc,
                "cudaWhisper": cuda_whisper,
                "onnxCuda": onnx_cuda,
                "nodeVersion": node_ver,
                "tsxAvailable": has_tsx,
                "blender": blender_ver,
                "capabilities": caps,
            }
        )
    return HEALTH_CACHE


def _build_tsx_cmd(script_path: str, *extra_args: str) -> List[str]:
    local_tsx = REPO_ROOT / "node_modules" / ".bin" / "tsx"
    if local_tsx.is_file():
        return [str(local_tsx), script_path, *extra_args]
    global_tsx = shutil.which("tsx")
    if global_tsx:
        return [global_tsx, script_path, *extra_args]
    npx_bin = shutil.which("npx") or "npx"
    return [npx_bin, "--no-install", "tsx", script_path, *extra_args]


def _zip_directory_to_bytes(root_dir: Path) -> io.BytesIO:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_STORED) as zf:
        for file_p in sorted(root_dir.rglob("*")):
            if file_p.is_file():
                zf.write(file_p, arcname=os.path.relpath(str(file_p), str(root_dir)))
    buf.seek(0)
    return buf


class RenderStoryRequest(BaseModel):
    manifest: Dict[str, Any]
    shardIndex: Optional[int] = None


class WhisperAlignRequest(BaseModel):
    audioBase64: str
    audioExt: str = ".mp3"
    expectedText: str


class DepthSplitItem(BaseModel):
    id: str
    pngBase64: str


class DepthSplitRequest(BaseModel):
    images: List[DepthSplitItem]


class NurPazarAdRequest(BaseModel):
    campaignId: str = "musk_collection"
    customNote: Optional[str] = None
    voiceChoice: str = "auto_premium"
    fps: int = 60
    filePrefix: Optional[str] = None
    envOverrides: Optional[Dict[str, str]] = None


class FullRenderTaskRequest(BaseModel):
    data: Dict[str, Any]
    envOverrides: Optional[Dict[str, str]] = None
    inlinedBackgroundVideoBase64: Optional[str] = None
    inlinedBackgroundVideoExt: Optional[str] = None


@app.get("/health")
def health():
    probes = _get_static_probes()
    return {
        "ok": len(probes["capabilities"]) > 0,
        "engine": "nur_universal_colab_gpu_v4",
        "uptimeSec": round(time.time() - START_TIME, 1),
        "busy": ACTIVE_JOB_STATE["busy"],
        "activeJob": ACTIVE_JOB_STATE["activeJob"],
        **probes,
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
        env["NUR_IS_COLAB_WORKER"] = "1"

        t0 = time.time()
        with HEAVY_GPU_LOCK:
            ACTIVE_JOB_STATE.update({"busy": True, "activeJob": "blender_3d", "startedAt": t0})
            try:
                proc = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=900)
            finally:
                ACTIVE_JOB_STATE.update({"busy": False, "activeJob": None, "startedAt": None})

        if proc.returncode != 0:
            raise HTTPException(
                status_code=500,
                detail=f"Blender GPU render failed (exit {proc.returncode}): {(proc.stderr or proc.stdout)[-1200:]}",
            )

        manifest_out_path = out_dir / "story_manifest_out.json"
        if not manifest_out_path.is_file():
            raise HTTPException(status_code=500, detail="GPU render completed without story_manifest_out.json")

        out_meta = json.loads(manifest_out_path.read_text(encoding="utf-8"))
        for sc in out_meta.get("scenes") or []:
            fd = Path(sc.get("framesDir") or "")
            if fd.is_dir():
                sc["framesDirRel"] = os.path.relpath(str(fd), str(out_dir))
        out_meta["gpuWorkerSec"] = round(time.time() - t0, 2)
        manifest_out_path.write_text(json.dumps(out_meta, ensure_ascii=False, indent=2), encoding="utf-8")

        buf = _zip_directory_to_bytes(out_dir)
        return StreamingResponse(
            buf,
            media_type="application/zip",
            headers={"X-Nur-GPU-Sec": str(out_meta["gpuWorkerSec"])},
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


@app.post("/whisper-align")
def whisper_align(req: WhisperAlignRequest, authorization: Optional[str] = Header(default=None)):
    _check_auth(authorization)
    if not os.path.isfile(WHISPER_SCRIPT):
        raise HTTPException(status_code=500, detail="whisper_align.py missing on GPU worker")

    tmp_dir = Path(tempfile.mkdtemp(prefix="nur_gpu_whisper_"))
    try:
        ext = "".join(ch for ch in (req.audioExt or ".mp3") if ch.isalnum() or ch == ".") or ".mp3"
        if not ext.startswith("."):
            ext = "." + ext
        audio_path = tmp_dir / f"input{ext}"
        text_path = tmp_dir / "spoken.txt"
        out_path = tmp_dir / "words.json"

        audio_path.write_bytes(base64.b64decode(req.audioBase64))
        text_path.write_text(req.expectedText or "", encoding="utf-8")

        env = dict(os.environ)
        env["NUR_IS_COLAB_WORKER"] = "1"

        t0 = time.time()
        proc = subprocess.run(
            [sys.executable, WHISPER_SCRIPT, "--audio", str(audio_path), "--text-file", str(text_path), "--out-json", str(out_path)],
            env=env,
            capture_output=True,
            text=True,
            timeout=120,
        )
        if proc.returncode != 0 or not out_path.is_file():
            raise HTTPException(
                status_code=500,
                detail=f"CUDA Whisper failed (exit {proc.returncode}): {(proc.stderr or proc.stdout)[-800:]}",
            )
        timings = json.loads(out_path.read_text(encoding="utf-8"))
        return {
            "ok": True,
            "timings": timings,
            "gpuWorkerSec": round(time.time() - t0, 2),
        }
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


@app.post("/depth-split")
def depth_split(req: DepthSplitRequest, authorization: Optional[str] = Header(default=None)):
    _check_auth(authorization)
    if not os.path.isfile(DEPTH_SCRIPT):
        raise HTTPException(status_code=500, detail="depth_3d_layer_splitter.py missing on GPU worker")
    if not req.images:
        raise HTTPException(status_code=400, detail="No images supplied")

    tmp_dir = Path(tempfile.mkdtemp(prefix="nur_gpu_depth_"))
    try:
        out_root = tmp_dir / "out"
        out_root.mkdir(parents=True, exist_ok=True)
        manifest = []
        for idx, item in enumerate(req.images):
            in_path = tmp_dir / f"in_{idx}.png"
            in_path.write_bytes(base64.b64decode(item.pngBase64))
            shot_out = out_root / f"shot_{idx}"
            shot_out.mkdir(parents=True, exist_ok=True)
            manifest.append({"inputPath": str(in_path), "outputDir": str(shot_out)})

        manifest_path = tmp_dir / "batch.json"
        manifest_path.write_text(json.dumps(manifest), encoding="utf-8")

        env = dict(os.environ)
        env["NUR_IS_COLAB_WORKER"] = "1"
        t0 = time.time()
        proc = subprocess.run(
            [sys.executable, DEPTH_SCRIPT, "--batch", str(manifest_path)],
            env=env,
            capture_output=True,
            text=True,
            timeout=max(90, len(req.images) * 15),
        )
        if proc.returncode != 0:
            raise HTTPException(
                status_code=500,
                detail=f"Depth splitter failed (exit {proc.returncode}): {(proc.stderr or proc.stdout)[-800:]}",
            )

        json_line = ""
        for line in reversed((proc.stdout or "").strip().splitlines()):
            if line.strip().startswith("{"):
                json_line = line.strip()
                break
        parsed = json.loads(json_line) if json_line else {"results": []}
        for idx, res_item in enumerate(parsed.get("results") or []):
            res_item["id"] = req.images[idx].id if idx < len(req.images) else str(idx)
            for layer in res_item.get("layers") or []:
                fp = layer.get("filePath")
                if fp and os.path.isfile(fp):
                    layer["filePathRel"] = os.path.relpath(fp, str(out_root))
        parsed["gpuWorkerSec"] = round(time.time() - t0, 2)
        (out_root / "depth_manifest.json").write_text(json.dumps(parsed, ensure_ascii=False, indent=2), encoding="utf-8")

        buf = _zip_directory_to_bytes(out_root)
        return StreamingResponse(
            buf,
            media_type="application/zip",
            headers={"X-Nur-GPU-Sec": str(parsed["gpuWorkerSec"])},
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def _run_rife_interpolate_blocking(body: bytes, multiplier: int) -> tuple[io.BytesIO, float]:
    tmp_dir = Path(tempfile.mkdtemp(prefix="nur_gpu_rife_"))
    try:
        in_dir = tmp_dir / "in"
        out_dir = tmp_dir / "out"
        in_dir.mkdir(parents=True, exist_ok=True)
        out_dir.mkdir(parents=True, exist_ok=True)

        with zipfile.ZipFile(io.BytesIO(body), "r") as zf:
            for member in zf.namelist():
                if member.endswith("/") or ".." in Path(member).parts:
                    continue
                target = in_dir / Path(member).name
                target.write_bytes(zf.read(member))

        env = dict(os.environ)
        env["NUR_IS_COLAB_WORKER"] = "1"
        t0 = time.time()
        with HEAVY_GPU_LOCK:
            ACTIVE_JOB_STATE.update({"busy": True, "activeJob": "rife_interpolate", "startedAt": t0})
            try:
                proc = subprocess.run(
                    [sys.executable, RIFE_SCRIPT, str(in_dir), str(out_dir), "--multiplier", str(max(1, min(2, multiplier)))],
                    env=env,
                    capture_output=True,
                    text=True,
                    timeout=300,
                )
            finally:
                ACTIVE_JOB_STATE.update({"busy": False, "activeJob": None, "startedAt": None})

        if proc.returncode != 0:
            raise HTTPException(
                status_code=500,
                detail=f"RIFE GPU failed (exit {proc.returncode}): {(proc.stderr or proc.stdout)[-800:]}",
            )

        elapsed = round(time.time() - t0, 2)
        buf = _zip_directory_to_bytes(out_dir)
        return buf, elapsed
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


@app.post("/rife-interpolate")
async def rife_interpolate(
    request: Request,
    multiplier: int = 2,
    authorization: Optional[str] = Header(default=None),
):
    _check_auth(authorization)
    if not os.path.isfile(RIFE_SCRIPT):
        raise HTTPException(status_code=500, detail="rife_neural_interpolator.py missing on GPU worker")

    body = await request.body()
    if not body:
        raise HTTPException(status_code=400, detail="Empty ZIP payload")

    buf, elapsed = await asyncio.to_thread(_run_rife_interpolate_blocking, body, multiplier)
    return StreamingResponse(
        buf,
        media_type="application/zip",
        headers={"X-Nur-GPU-Sec": str(elapsed)},
    )


@app.post("/render-nur-pazar-ad")
def render_nur_pazar_ad(req: NurPazarAdRequest, authorization: Optional[str] = Header(default=None)):
    _check_auth(authorization)
    if not os.path.isfile(NUR_PAZAR_RUNNER):
        raise HTTPException(status_code=500, detail="colab-nur-pazar-runner.ts missing on GPU worker")

    tmp_dir = Path(tempfile.mkdtemp(prefix="nur_gpu_ad_"))
    try:
        out_dir = tmp_dir / "out"
        out_dir.mkdir(parents=True, exist_ok=True)
        in_json = tmp_dir / "ad_input.json"
        in_json.write_text(req.model_dump_json(indent=2), encoding="utf-8")

        env = dict(os.environ)
        env["NUR_IS_COLAB_WORKER"] = "1"

        cmd = _build_tsx_cmd(NUR_PAZAR_RUNNER, str(in_json), str(out_dir))
        t0 = time.time()
        with HEAVY_GPU_LOCK:
            ACTIVE_JOB_STATE.update({"busy": True, "activeJob": f"nur_pazar_ad:{req.campaignId}", "startedAt": t0})
            try:
                proc = subprocess.run(
                    cmd,
                    cwd=str(REPO_ROOT),
                    env=env,
                    capture_output=True,
                    text=True,
                    timeout=720,
                )
            finally:
                ACTIVE_JOB_STATE.update({"busy": False, "activeJob": None, "startedAt": None})

        if proc.returncode != 0:
            raise HTTPException(
                status_code=500,
                detail=f"Colab Nur Pazar Ad render failed (exit {proc.returncode}): {(proc.stderr or proc.stdout)[-1500:]}",
            )

        res_json = out_dir / "result.json"
        if not res_json.is_file():
            raise HTTPException(status_code=500, detail="Colab Nur Pazar Ad render finished without result.json")

        elapsed = round(time.time() - t0, 2)
        buf = _zip_directory_to_bytes(out_dir)
        return StreamingResponse(
            buf,
            media_type="application/zip",
            headers={"X-Nur-GPU-Sec": str(elapsed)},
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


@app.post("/render-task")
def render_task(req: FullRenderTaskRequest, authorization: Optional[str] = Header(default=None)):
    _check_auth(authorization)
    if not os.path.isfile(RENDER_TASK_RUNNER):
        raise HTTPException(status_code=500, detail="colab-render-task-runner.ts missing on GPU worker")

    tmp_dir = Path(tempfile.mkdtemp(prefix="nur_gpu_task_"))
    try:
        out_dir = tmp_dir / "out"
        out_dir.mkdir(parents=True, exist_ok=True)
        in_json = tmp_dir / "task_input.json"
        in_json.write_text(req.model_dump_json(), encoding="utf-8")

        env = dict(os.environ)
        env["NUR_IS_COLAB_WORKER"] = "1"

        cmd = _build_tsx_cmd(RENDER_TASK_RUNNER, str(in_json), str(out_dir))
        job_label = str(req.data.get("visualMode") or req.data.get("_activeJobId") or "render_task")[:48]
        t0 = time.time()
        with HEAVY_GPU_LOCK:
            ACTIVE_JOB_STATE.update({"busy": True, "activeJob": f"render_task:{job_label}", "startedAt": t0})
            try:
                proc = subprocess.run(
                    cmd,
                    cwd=str(REPO_ROOT),
                    env=env,
                    capture_output=True,
                    text=True,
                    timeout=900,
                )
            finally:
                ACTIVE_JOB_STATE.update({"busy": False, "activeJob": None, "startedAt": None})

        if proc.returncode != 0:
            raise HTTPException(
                status_code=500,
                detail=f"Colab render-task failed (exit {proc.returncode}): {(proc.stderr or proc.stdout)[-1500:]}",
            )

        res_json = out_dir / "result.json"
        mp4_path = out_dir / "render.mp4"
        if not res_json.is_file() or not mp4_path.is_file():
            raise HTTPException(status_code=500, detail="Colab render-task finished without render.mp4/result.json")

        # Keep ZIP compact: only bundle render.mp4 + result.json (exclude any staged inlined bg)
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_STORED) as zf:
            zf.write(mp4_path, arcname="render.mp4")
            zf.write(res_json, arcname="result.json")
        buf.seek(0)
        elapsed = round(time.time() - t0, 2)
        return StreamingResponse(
            buf,
            media_type="application/zip",
            headers={"X-Nur-GPU-Sec": str(elapsed)},
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


# ============================================================================
# ASYNC GPU JOB QUEUE (IMMUNE TO CLOUDFLARE 100s HTTP 524 IDLE TIMEOUTS!)
# ============================================================================

ASYNC_JOBS_LOCK = threading.Lock()
ASYNC_JOBS: Dict[str, Dict[str, Any]] = {}
MAX_ASYNC_JOB_AGE_SEC = 3600


def _prune_old_async_jobs():
    now = time.time()
    stale = []
    with ASYNC_JOBS_LOCK:
        for jid, info in list(ASYNC_JOBS.items()):
            finished_at = info.get("finishedAt")
            if finished_at and (now - finished_at) > MAX_ASYNC_JOB_AGE_SEC:
                stale.append((jid, info.get("tmpDir")))
                ASYNC_JOBS.pop(jid, None)
    for _, tdir in stale:
        if tdir:
            shutil.rmtree(tdir, ignore_errors=True)


class AsyncJobSubmitRequest(BaseModel):
    kind: str  # "render_task" | "nur_pazar_ad" | "blender_3d"
    payload: Dict[str, Any]


def _run_async_job_worker(job_id: str, kind: str, payload: Dict[str, Any]):
    tmp_dir = Path(tempfile.mkdtemp(prefix=f"nur_async_{kind}_"))
    out_dir = tmp_dir / "out"
    out_dir.mkdir(parents=True, exist_ok=True)
    zip_path = tmp_dir / "bundle.zip"

    with ASYNC_JOBS_LOCK:
        if job_id in ASYNC_JOBS:
            ASYNC_JOBS[job_id]["tmpDir"] = str(tmp_dir)

    try:
        t0 = time.time()
        with HEAVY_GPU_LOCK:
            with ASYNC_JOBS_LOCK:
                if job_id in ASYNC_JOBS:
                    ASYNC_JOBS[job_id]["status"] = "running"
                    ASYNC_JOBS[job_id]["startedAt"] = time.time()
            ACTIVE_JOB_STATE.update({"busy": True, "activeJob": f"{kind}:{job_id[:8]}", "startedAt": time.time()})
            try:
                env = dict(os.environ)
                env["NUR_IS_COLAB_WORKER"] = "1"
                env["CYCLES_DEVICE"] = env.get("CYCLES_DEVICE", "auto")

                if kind == "render_task":
                    in_json = tmp_dir / "task_input.json"
                    in_json.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
                    cmd = _build_tsx_cmd(RENDER_TASK_RUNNER, str(in_json), str(out_dir))
                    proc = subprocess.run(cmd, cwd=str(REPO_ROOT), env=env, capture_output=True, text=True, timeout=960)
                    if proc.returncode != 0:
                        raise RuntimeError(f"render_task exit {proc.returncode}: {(proc.stderr or proc.stdout)[-1500:]}")
                    mp4_p = out_dir / "render.mp4"
                    res_p = out_dir / "result.json"
                    if not mp4_p.is_file() or not res_p.is_file():
                        raise RuntimeError("render_task completed without render.mp4/result.json")
                    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_STORED) as zf:
                        zf.write(mp4_p, arcname="render.mp4")
                        zf.write(res_p, arcname="result.json")

                elif kind == "nur_pazar_ad":
                    in_json = tmp_dir / "ad_input.json"
                    in_json.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
                    cmd = _build_tsx_cmd(NUR_PAZAR_RUNNER, str(in_json), str(out_dir))
                    proc = subprocess.run(cmd, cwd=str(REPO_ROOT), env=env, capture_output=True, text=True, timeout=780)
                    if proc.returncode != 0:
                        raise RuntimeError(f"nur_pazar_ad exit {proc.returncode}: {(proc.stderr or proc.stdout)[-1500:]}")
                    if not (out_dir / "result.json").is_file():
                        raise RuntimeError("nur_pazar_ad completed without result.json")
                    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_STORED) as zf:
                        for fp in sorted(out_dir.rglob("*")):
                            if fp.is_file():
                                zf.write(fp, arcname=os.path.relpath(str(fp), str(out_dir)))

                elif kind == "blender_3d":
                    manifest = dict(payload.get("manifest") or {})
                    shard_idx = payload.get("shardIndex")
                    manifest["outputDir"] = str(out_dir)
                    manifest["resX"] = max(1080, int(manifest.get("resX") or 1080))
                    manifest["resY"] = max(1920, int(manifest.get("resY") or 1920))
                    manifest["samples"] = max(64, int(manifest.get("samples") or 64))
                    in_json = tmp_dir / "story_manifest_in.json"
                    in_json.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
                    cmd = [
                        BLENDER_BIN,
                        "--background",
                        "--factory-startup",
                        "--python-exit-code",
                        "1",
                        "--python",
                        STORY_SCRIPT,
                        "--",
                        str(in_json),
                    ]
                    if shard_idx is not None:
                        cmd.extend(["--shard-index", str(int(shard_idx))])
                    proc = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=960)
                    if proc.returncode != 0:
                        raise RuntimeError(f"blender_3d exit {proc.returncode}: {(proc.stderr or proc.stdout)[-1500:]}")
                    m_out = out_dir / "story_manifest_out.json"
                    if not m_out.is_file():
                        raise RuntimeError("blender_3d completed without story_manifest_out.json")
                    out_meta = json.loads(m_out.read_text(encoding="utf-8"))
                    for sc in out_meta.get("scenes") or []:
                        fd = Path(sc.get("framesDir") or "")
                        if fd.is_dir():
                            sc["framesDirRel"] = os.path.relpath(str(fd), str(out_dir))
                    out_meta["gpuWorkerSec"] = round(time.time() - t0, 2)
                    m_out.write_text(json.dumps(out_meta, ensure_ascii=False, indent=2), encoding="utf-8")
                    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_STORED) as zf:
                        for fp in sorted(out_dir.rglob("*")):
                            if fp.is_file():
                                zf.write(fp, arcname=os.path.relpath(str(fp), str(out_dir)))
                else:
                    raise RuntimeError(f"Unknown job kind: {kind}")
            finally:
                ACTIVE_JOB_STATE.update({"busy": False, "activeJob": None, "startedAt": None})

        elapsed = round(time.time() - t0, 2)
        with ASYNC_JOBS_LOCK:
            if job_id in ASYNC_JOBS:
                ASYNC_JOBS[job_id].update(
                    {
                        "status": "done",
                        "zipPath": str(zip_path),
                        "zipSizeBytes": zip_path.stat().st_size,
                        "gpuWorkerSec": elapsed,
                        "finishedAt": time.time(),
                    }
                )
    except Exception as exc:
        with ASYNC_JOBS_LOCK:
            if job_id in ASYNC_JOBS:
                ASYNC_JOBS[job_id].update(
                    {
                        "status": "error",
                        "error": str(exc)[-1600:],
                        "finishedAt": time.time(),
                    }
                )
        shutil.rmtree(tmp_dir, ignore_errors=True)


@app.post("/jobs/submit")
def submit_async_job(req: AsyncJobSubmitRequest, authorization: Optional[str] = Header(default=None)):
    _check_auth(authorization)
    _prune_old_async_jobs()
    if req.kind not in ("render_task", "nur_pazar_ad", "blender_3d"):
        raise HTTPException(status_code=400, detail=f"Unsupported job kind: {req.kind}")

    job_id = f"{req.kind}_{int(time.time() * 1000)}_{os.urandom(4).hex()}"
    with ASYNC_JOBS_LOCK:
        ASYNC_JOBS[job_id] = {
            "jobId": job_id,
            "kind": req.kind,
            "status": "queued",
            "createdAt": time.time(),
            "startedAt": None,
            "finishedAt": None,
            "gpuWorkerSec": None,
            "error": None,
            "zipPath": None,
            "zipSizeBytes": None,
            "tmpDir": None,
        }

    th = threading.Thread(target=_run_async_job_worker, args=(job_id, req.kind, req.payload), daemon=True)
    th.start()
    return {"ok": True, "jobId": job_id, "status": "queued"}


@app.get("/jobs/{job_id}")
def get_async_job_status(job_id: str, authorization: Optional[str] = Header(default=None)):
    _check_auth(authorization)
    with ASYNC_JOBS_LOCK:
        info = ASYNC_JOBS.get(job_id)
        if not info:
            raise HTTPException(status_code=404, detail="Job not found")
        now = time.time()
        elapsed = round(now - (info.get("startedAt") or info.get("createdAt") or now), 1)
        return {
            "jobId": info["jobId"],
            "kind": info["kind"],
            "status": info["status"],
            "elapsedSec": info.get("gpuWorkerSec") if info.get("gpuWorkerSec") is not None else elapsed,
            "zipSizeBytes": info.get("zipSizeBytes"),
            "error": info.get("error"),
        }


@app.get("/jobs/{job_id}/download")
def download_async_job_bundle(job_id: str, authorization: Optional[str] = Header(default=None)):
    _check_auth(authorization)
    with ASYNC_JOBS_LOCK:
        info = ASYNC_JOBS.get(job_id)
        if not info:
            raise HTTPException(status_code=404, detail="Job not found")
        if info["status"] != "done" or not info.get("zipPath") or not os.path.isfile(info["zipPath"]):
            raise HTTPException(status_code=409, detail=f"Job is not ready for download (status={info['status']})")
        zip_path = info["zipPath"]
        gpu_sec = str(info.get("gpuWorkerSec") or "")
        tmp_dir = info.get("tmpDir")

    def _file_stream():
        try:
            with open(zip_path, "rb") as fh:
                while True:
                    chunk = fh.read(1024 * 1024)
                    if not chunk:
                        break
                    yield chunk
        finally:
            with ASYNC_JOBS_LOCK:
                ASYNC_JOBS.pop(job_id, None)
            if tmp_dir:
                shutil.rmtree(tmp_dir, ignore_errors=True)

    return StreamingResponse(
        _file_stream(),
        media_type="application/zip",
        headers={"X-Nur-GPU-Sec": gpu_sec},
    )
