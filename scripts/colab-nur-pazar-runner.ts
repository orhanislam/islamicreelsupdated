#!/usr/bin/env npx tsx
/**
 * Universal Colab GPU Runner — Nur Pazar Halal 2D Story Ad (1080p60) Executor
 *
 * Invoked by `scripts/colab_gpu_worker.py` (`POST /render-nur-pazar-ad`) directly on Google Colab GPU.
 * Uses CUDA Whisper + NVIDIA h264_nvenc + fast Skia/Canvas on Colab, then writes `result.json`
 * alongside the MP4, cover JPG, and caption TXT for streaming back as a ZIP.
 *
 * Usage:
 *   npx tsx scripts/colab-nur-pazar-runner.ts <inputJsonPath> <outputDir>
 */

import fs from "node:fs/promises";
import path from "node:path";

const ALLOWED_ENV_OVERRIDES = new Set([
  "GEMINI_API_KEY",
  "HF_TOKEN",
  "NUR_WHISPER_MODEL",
]);

async function main() {
  const inputJsonPath = process.argv[2];
  const outputDir = process.argv[3];
  if (!inputJsonPath || !outputDir) {
    console.error("Usage: npx tsx scripts/colab-nur-pazar-runner.ts <inputJsonPath> <outputDir>");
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
  const { renderNurPazarHalalStoryAdToMp4 } = await import("../src/lib/nur-pazar-halal-ad");

  const t0 = Date.now();
  const campaignId = String(payload?.campaignId || "musk_collection").trim();
  const customNote = typeof payload?.customNote === "string" && payload.customNote.trim() ? payload.customNote.trim() : undefined;
  const voiceChoice = typeof payload?.voiceChoice === "string" && payload.voiceChoice.trim() ? payload.voiceChoice.trim() : "auto_premium";
  const fps = Number(payload?.fps) === 30 ? 30 : 60;
  const filePrefix = String(payload?.filePrefix || `nurpazar_${campaignId}`).trim();

  const res = await renderNurPazarHalalStoryAdToMp4({
    campaignId,
    customNote,
    voiceChoice,
    outputDir,
    filePrefix,
    fps,
    onProgress: (pct) => {
      if (pct % 20 === 0 || pct === 100) {
        console.log(`[colab-nur-pazar] Progress: ${pct}%`);
      }
    },
  });

  const meta = {
    ok: true,
    elapsedSec: Number(((Date.now() - t0) / 1000).toFixed(2)),
    mp4File: path.basename(res.mp4Path),
    coverFile: path.basename(res.coverPath),
    captionFile: path.basename(res.captionPath),
    durationSec: res.durationSec,
    fps: res.fps,
    sizeMb: res.sizeMb,
    shotCount: res.shotCount,
    liveCodedShots: res.liveCodedShots,
    salafiReport: res.salafiReport,
    ttsEngineUsed: res.ttsEngineUsed,
    voiceUsed: res.voiceUsed,
    plan: res.plan,
    usedEdgeTts: res.usedEdgeTts,
    spokenPriceCheck: res.spokenPriceCheck,
  };

  await fs.writeFile(path.join(outputDir, "result.json"), JSON.stringify(meta, null, 2), "utf-8");
  console.log(
    `[colab-nur-pazar] ✅ Completed ${meta.mp4File} (${meta.sizeMb} MB, ${meta.durationSec}s @ ${meta.fps}fps) in ${meta.elapsedSec}s`,
  );
}

main().catch((err) => {
  console.error("[colab-nur-pazar] ❌ Failed:", err?.stack || err);
  process.exit(1);
});
