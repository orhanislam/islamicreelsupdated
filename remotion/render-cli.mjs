import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Standalone Remotion v4 + @remotion/three CLI renderer optimized for 1.9 GB RAM + 4 GB Swap VPS:
 *   node render-cli.mjs <edlJsonPath> <outputMp4Path>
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
  const composition = await selectComposition({
    serveUrl,
    id: "SalafiReelComposition",
    inputProps,
    chromiumOptions: {
      gl: "swangle",
    },
  });

  console.log(
    `[remotion-cli] Rendering ${composition.durationInFrames} frames (${(composition.durationInFrames / composition.fps).toFixed(1)}s @ ${composition.fps}fps) with gl=swangle, concurrency=1 -> ${outputMp4Path}`,
  );

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    crf: 16,
    pixelFormat: "yuv420p",
    outputLocation: outputMp4Path,
    inputProps,
    concurrency: 1,
    offthreadVideoCacheSizeInBytes: 64 * 1024 * 1024,
    chromiumOptions: {
      gl: "swangle",
    },
    onProgress: ({ progress }) => {
      const pct = Math.round(progress * 100);
      if (pct % 20 === 0) {
        console.log(`[remotion-cli] Progress: ${pct}%`);
      }
    },
  });

  const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`[remotion-cli] Finished rendering in ${elapsedSec}s -> ${outputMp4Path}`);
}

main().catch((err) => {
  console.error("[remotion-cli] Render error:", err);
  process.exit(1);
});
