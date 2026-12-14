import os from "os";
import { execFileSync } from "child_process";
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function detectNvidiaGpu() {
  try {
    const out = execFileSync("nvidia-smi", ["--query-gpu=name", "--format=csv,noheader"], {
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 3000,
    })
      .toString("utf-8")
      .trim();
    return out.length > 0 ? out.split("\n")[0] : null;
  } catch {
    return null;
  }
}

/**
 * Standalone Remotion v4 + @remotion/three CLI renderer:
 *   - Automatically uses NVIDIA GPU hardware WebGL (`angle-egl`) + multi-core concurrency on Colab/GPU hosts
 *   - Falls back seamlessly to `gl=swangle, concurrency=1` on CPU-only hosts
 *   Usage: node render-cli.mjs <edlJsonPath> <outputMp4Path>
 */
async function main() {
  const edlJsonPath = process.argv[2];
  const outputMp4Path = process.argv[3];
  if (!edlJsonPath || !outputMp4Path) {
    console.error("Usage: node render-cli.mjs <edlJsonPath> <outputMp4Path>");
    process.exit(1);
  }

  const edl = JSON.parse(await fs.readFile(edlJsonPath, "utf-8"));
  const entryPoint = path.join(__dirname, "src", "index.ts");

  const t0 = Date.now();
  console.log(`[remotion-cli] Bundling Remotion 3D+2D composition...`);
  const serveUrl = await bundle({
    entryPoint,
    webpackOverride: (config) => config,
  });

  const inputProps = { edl };
  const gpuName = detectNvidiaGpu();
  const explicitGl = (process.env.REMOTION_GL || "").trim();
  const glModes = explicitGl
    ? [{ gl: explicitGl, concurrency: gpuName ? Math.max(2, Math.min(4, os.cpus().length)) : 1 }]
    : gpuName
      ? [
          { gl: "angle-egl", concurrency: Math.max(2, Math.min(4, os.cpus().length)) },
          { gl: "swangle", concurrency: Math.max(1, Math.min(2, os.cpus().length)) },
        ]
      : [{ gl: "swangle", concurrency: 1 }];

  if (gpuName) {
    console.log(`[remotion-cli] ⚡ NVIDIA GPU detected (${gpuName}) — enabling GPU hardware acceleration!`);
  }

  let lastErr = null;
  for (const mode of glModes) {
    try {
      const composition = await selectComposition({
        serveUrl,
        id: "SalafiReelComposition",
        inputProps,
        chromiumOptions: {
          gl: mode.gl,
        },
      });

      console.log(
        `[remotion-cli] Rendering ${composition.durationInFrames} frames (${(composition.durationInFrames / composition.fps).toFixed(1)}s @ ${composition.fps}fps) with gl=${mode.gl}, concurrency=${mode.concurrency} -> ${outputMp4Path}`,
      );

      await renderMedia({
        composition,
        serveUrl,
        codec: "h264",
        crf: 16,
        pixelFormat: "yuv420p",
        outputLocation: outputMp4Path,
        inputProps,
        concurrency: mode.concurrency,
        offthreadVideoCacheSizeInBytes: gpuName ? 256 * 1024 * 1024 : 64 * 1024 * 1024,
        chromiumOptions: {
          gl: mode.gl,
        },
        onProgress: ({ progress }) => {
          const pct = Math.round(progress * 100);
          if (pct % 20 === 0) {
            console.log(`[remotion-cli] Progress: ${pct}%`);
          }
        },
      });

      const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`[remotion-cli] Finished rendering in ${elapsedSec}s (gl=${mode.gl}) -> ${outputMp4Path}`);
      return;
    } catch (err) {
      lastErr = err;
      console.warn(`[remotion-cli] Render with gl=${mode.gl} failed (${err?.message || err}); trying fallback...`);
    }
  }

  throw lastErr || new Error("Remotion render failed across all GL modes");
}

main().catch((err) => {
  console.error("[remotion-cli] Render error:", err);
  process.exit(1);
});
