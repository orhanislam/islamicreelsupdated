#!/usr/bin/env npx tsx
/**
 * NUR STUDIO — PURE 2D SABR CINEMA COMPATIBILITY STAGE SHIM
 *
 * Legacy 3-stage Blender 4.2 shard matrix has been retired in favor of the
 * ultra-fast single-job Pure 2D `@sabr.stories4` pipeline (`sabr_stories_2d`, ~2–3 min).
 *
 * If any external trigger invokes this staged entrypoint directly:
 *   - `--stage=prepare`: runs the fast Europe/Sofia schedule gate and always emits
 *     `USE_SHARD_MATRIX=false`, `SHARDS_JSON=[]`, `RESOLVED_VISUAL_MODE=sabr_stories_2d`.
 *   - `--stage=render-shard`: no-op (no 3D shards required in Pure 2D mode).
 *   - `--stage=assemble` (or omitted): delegates directly to `scripts/run-github-autopilot.ts`.
 */
import { spawn } from "node:child_process";
import fs from "node:fs/promises";

function parseArg(flag: string): string | undefined {
  const eq = process.argv.find((a) => a.startsWith(`${flag}=`));
  if (eq) return eq.slice(flag.length + 1);
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return undefined;
}

async function writeGitHubOutput(key: string, val: string) {
  const outPath = process.env.GITHUB_OUTPUT;
  if (!outPath) {
    console.log(`[github-output] ${key}=${val}`);
    return;
  }
  await fs.appendFile(outPath, `${key}=${val}\n`, "utf-8").catch(() => {});
}

function runUnifiedAutopilot(extraArgs: string[] = []): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const child = spawn("npx", ["tsx", "scripts/run-github-autopilot.ts", ...extraArgs], {
      stdio: "inherit",
      env: { ...process.env, NUR_DISABLE_SERVER_RECOVERY: "true" },
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`run-github-autopilot.ts exited with code ${code}`));
    });
  });
}

const VALID_2D_MODES = new Set([
  "sabr_stories_2d",
  "kids_cinema",
  "live_tiktok_cinema",
  "tanzil_vector",
  "pexels_broll",
]);

function resolvePure2DVisualMode(): string {
  const raw = (process.env.INPUT_VISUAL_MODE || process.env.VAR_AUTOPILOT_VISUAL_MODE || "").trim();
  return VALID_2D_MODES.has(raw) ? raw : "sabr_stories_2d";
}

async function main() {
  process.env.NUR_DISABLE_SERVER_RECOVERY = "true";
  const stage = (parseArg("--stage") || "assemble").trim().toLowerCase();

  if (stage === "prepare") {
    await runUnifiedAutopilot(["--check-schedule-only"]);
    const resolvedVisualMode = resolvePure2DVisualMode();
    await writeGitHubOutput("RESOLVED_VISUAL_MODE", resolvedVisualMode);
    await writeGitHubOutput("USE_SHARD_MATRIX", "false");
    await writeGitHubOutput("SHARDS_JSON", "[]");
    console.log(
      `✅ [Sabr 2D Stage Shim] Pure 2D mode (${resolvedVisualMode}) -> USE_SHARD_MATRIX=false (single-job runner).`,
    );
    return;
  }

  if (stage === "render-shard") {
    console.log("ℹ️ [Sabr 2D Stage Shim] Pure 2D Sabr Cinema requires zero 3D render shards -> skipping.");
    return;
  }

  if (stage === "assemble") {
    console.log("🎬 [Sabr 2D Stage Shim] Delegating to single-job scripts/run-github-autopilot.ts...");
    await runUnifiedAutopilot();
    return;
  }

  throw new Error(`Unknown --stage "${stage}". Expected: prepare | render-shard | assemble`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ GitHub Autopilot Stage Error:", err);
    process.exit(1);
  });
