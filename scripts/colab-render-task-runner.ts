#!/usr/bin/env npx tsx
/**
 * Universal Colab GPU Runner — Full `executeRenderTask` Executor
 *
 * Invoked by `scripts/colab_gpu_worker.py` (`POST /render-task`) directly on Google Colab GPU
 * (or any NVIDIA CUDA host). Runs with `NUR_IS_COLAB_WORKER=1` so it renders locally using
 * NVIDIA h264_nvenc + CUDA Whisper + CUDA ONNX (Depth/RIFE) + Blender Cycles GPU + GPU Remotion
 * without recursively calling back out to the remote worker.
 *
 * Usage:
 *   npx tsx scripts/colab-render-task-runner.ts <inputJsonPath> <outputDir>
 */

import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_ENV_OVERRIDES = new Set([
  "GEMINI_API_KEY",
  "PEXELS_API_KEY",
  "ELEVENLABS_API_KEY",
  "ELEVENLABS_VOICE_ID",
  "HF_TOKEN",
  "FAL_KEY",
  "HIGGSFIELD_API_KEY",
  "HIGGSFIELD_API_SECRET",
  "NUR_WHISPER_MODEL",
  "BLENDER_FRAME_INTERP_MODE",
]);

async function main() {
  const inputJsonPath = process.argv[2];
  const outputDir = process.argv[3];
  if (!inputJsonPath || !outputDir) {
    console.error("Usage: npx tsx scripts/colab-render-task-runner.ts <inputJsonPath> <outputDir>");
    process.exit(1);
  }

  process.env.NUR_IS_COLAB_WORKER = "1";
  const payload = JSON.parse(await fs.readFile(inputJsonPath, "utf-8"));

  if (payload?.envOverrides && typeof payload.envOverrides === "object") {
    for (const [key, val] of Object.entries(payload.envOverrides)) {
      if (ALLOWED_ENV_OVERRIDES.has(key) && typeof val === "string" && val.trim() && !process.env[key]) {
        process.env[key] = val.trim();
      }
    }
  }

  await fs.mkdir(outputDir, { recursive: true });
  const targetMp4 = path.join(outputDir, "render.mp4");

  const data = { ...(payload?.data || {}) };
  delete data.targetOutputPath;
  data.targetOutputPath = targetMp4;

  // Materialize any inlined local assets sent by the caller (e.g., background video)
  if (typeof payload?.inlinedBackgroundVideoBase64 === "string" && payload.inlinedBackgroundVideoBase64.length > 0) {
    const ext = String(payload.inlinedBackgroundVideoExt || ".mp4").replace(/[^a-z0-9.]/gi, "") || ".mp4";
    const bgPath = path.join(outputDir, `inlined_bg${ext.startsWith(".") ? ext : `.${ext}`}`);
    await fs.writeFile(bgPath, Buffer.from(payload.inlinedBackgroundVideoBase64, "base64"));
    data.localBackgroundVideoPath = bgPath;
  }

  const { executeRenderTask } = await import("../src/lib/render.functions");
  const t0 = Date.now();
  const rawResult = await executeRenderTask({ data });

  let parsed: any = null;
  if (typeof rawResult === "string" && rawResult.startsWith("{")) {
    try {
      parsed = JSON.parse(rawResult);
    } catch {
      parsed = null;
    }
  } else if (typeof rawResult === "string" && rawResult.length > 100) {
    await fs.writeFile(targetMp4, Buffer.from(rawResult, "base64"));
  }

  const stat = await fs.stat(targetMp4).catch(() => null);
  if (!stat || stat.size < 10_000) {
    throw new Error("Colab render task finished without producing a valid render.mp4");
  }

  const meta = {
    ok: true,
    mp4File: "render.mp4",
    size: stat.size,
    elapsedSec: Number(((Date.now() - t0) / 1000).toFixed(2)),
    auditReport: parsed?.auditReport ?? null,
    renderQualityTelemetry: parsed?.renderQualityTelemetry ?? data._renderQualityTelemetry ?? null,
  };

  await fs.writeFile(path.join(outputDir, "result.json"), JSON.stringify(meta, null, 2), "utf-8");
  console.log(`[colab-render-task] ✅ Completed render.mp4 (${(stat.size / (1024 * 1024)).toFixed(2)} MB) in ${meta.elapsedSec}s`);
}

main().catch((err) => {
  console.error("[colab-render-task] ❌ Failed:", err?.stack || err);
  process.exit(1);
});
