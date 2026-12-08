import assert from "assert";
import { execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { runPostRenderQAGate } from "../post-render-qa";

async function main() {
  console.log("=== Running Post-Render QA Gate Verification ===");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "qa_test_"));
  const mp4Path = path.join(tmpDir, "sample_1080p.mp4");

  // Synthesize a valid 5-second 1080x1920 30fps h264 MP4 with audible voice-level audio
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=0x0d352c:s=1080x1920:r=30:d=5",
      "-f",
      "lavfi",
      "-i",
      "anoisesrc=d=5:c=pink:r=44100:a=0.15",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-profile:v",
      "high",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-shortest",
      mp4Path,
    ],
    { stdio: "ignore" },
  );

  const report = await runPostRenderQAGate({
    videoPath: mp4Path,
    expectedDurationSec: 5,
    skipVision: true,
  });

  console.log("QA Report:", JSON.stringify(report));
  assert.strictEqual(report.technicalPassed, true, "Technical QA should pass on valid 1080p MP4");
  assert.strictEqual(report.passed, true, "Overall QA should pass");
  assert.strictEqual(report.resolution, "1080x1920", "Resolution should be 1080x1920");
  assert(report.fps >= 29 && report.fps <= 31, "FPS should be ~30");
  assert(report.meanVolumeDb !== null && report.meanVolumeDb > -45, "Audio should be audible");

  // Test missing file rejection
  const badReport = await runPostRenderQAGate({
    videoPath: path.join(tmpDir, "does_not_exist.mp4"),
    skipVision: true,
  });
  assert.strictEqual(badReport.passed, false, "Missing file must fail QA");

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log("✔ ALL POST-RENDER QA GATE TESTS PASSED!");
}

main().catch((err) => {
  console.error("QA TEST FAILED:", err);
  process.exit(1);
});
