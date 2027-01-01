/**
 * Prototype CLI runner for the Live HyperFrames AI Animation Engine.
 * Supports:
 *   - Variant B (default): --character sabr_ik_canvas (641 Sabr 2D IK actions inside HyperFrames!)
 *   - Variant A:           --character svg_rig (locked faceless articulated SVG + GSAP hero)
 *   - Symbolic only:       --character none
 *   - Live AI Chat Edit:   --edit "направи небето по-изумрудено и смени героя на дуа" --from-html path/to/index.html
 */

import fs from "node:fs";
import path from "node:path";
import {
  editHyperFramesLiveVideo,
  generateAndRenderHyperFramesLiveVideo,
  type HyperFramesCharacterEngine,
  type HyperFramesLiveBeat,
} from "../src/lib/hyperframes-live-engine";
import type { SalafiInspectionMode } from "../src/lib/salafi-halal-live-inspector";

function getArg(flag: string, fallback: string): string {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return fallback;
}

async function main() {
  const mode = (getArg("--mode", "dawah") as SalafiInspectionMode) || "dawah";
  const characterEngine =
    (getArg("--character", "sabr_ik_canvas") as HyperFramesCharacterEngine) || "sabr_ik_canvas";
  const fps = Number(getArg("--fps", "30")) === 60 ? 60 : 30;
  const outMp4 = getArg("--out", path.resolve(`scratch/hyperframes_${characterEngine}.mp4`));
  const sheetPng = getArg(
    "--sheet",
    path.resolve(`scratch/hyperframes_${characterEngine}_sheet.png`),
  );
  const workDir = getArg(
    "--workdir",
    path.resolve(`scratch/hf_project_${characterEngine}`),
  );
  const editInstruction = getArg("--edit", "");
  const fromHtmlPath = getArg("--from-html", "");

  if (editInstruction && fromHtmlPath) {
    console.log(
      `\n✏️  Running Live AI Chat Edit (${characterEngine}, ${fps}fps): "${editInstruction}"...`,
    );
    const currentHtml = fs.readFileSync(fromHtmlPath, "utf-8");
    const result = await editHyperFramesLiveVideo({
      currentHtml,
      instruction: editInstruction,
      mode,
      characterEngine,
      fps,
      quality: "looks",
      outputMp4Path: outMp4,
      workDir,
      extractContactSheetPath: sheetPng,
    });
    printResult(result);
    if (!result.ok) process.exit(1);
    return;
  }

  const title =
    mode === "dawah"
      ? "Търпението в тишината на нощта"
      : "Al-Rehab Silver — чист свеж аромат без алкохол";

  const beats: HyperFramesLiveBeat[] =
    mode === "dawah"
      ? [
          {
            text: "Когато пътят ти стане труден, продължавай напред с вяра в сърцето.",
            startSec: 0,
            durationSec: 3.5,
            allowCharacter: true,
            suggestedAction: "lantern_walk",
            visualDirection:
              "Obsidian night courtyard with pointed Andalusian marble arches, starry sky, glowing crescent moon, and a smooth marble floor at y=1440px where the faceless hero walks calmly carrying warm light.",
          },
          {
            text: "Вдигни ръце в тиха дуа — Аллах чува дори онова, което не можеш да изречеш.",
            startSec: 3.5,
            durationSec: 3.5,
            allowCharacter: true,
            suggestedAction: "dua_raised",
            visualDirection:
              "Serene emerald-midnight mosque courtyard vault with softly glowing brass hanging qandil lanterns, rotating 12-point Islamic girih star geometry, and marble floor at y=1440px where the faceless hero raises hands in humble Dua.",
          },
          {
            text: "„Наистина, след трудността идва лекотата.“ — Сура Аш-Шарх 94:5",
            startSec: 7.0,
            durationSec: 3.5,
            allowCharacter: false,
            visualDirection:
              "SACRED LOCK (ZERO human character): Open golden-edged parchment Mushaf resting on a carved walnut rehal bathed in warm dawn amber light shafts and rising luminous dust motes.",
          },
        ]
      : [
          {
            text: "Търсиш чист и траен аромат за всеки ден, без капка алкохол?",
            startSec: 0,
            durationSec: 3.5,
            allowCharacter: true,
            suggestedAction: "walk_courtyard_brisk",
            visualDirection:
              "Modern architectural marble walkway with sleek amber/silver mist ribbons and floor at y=1440px.",
          },
          {
            text: "Свежи цитрусови и дървесни нотки, които остават с теб цял ден.",
            startSec: 3.5,
            durationSec: 3.5,
            allowCharacter: true,
            suggestedAction: "gaze_horizon_contemplate",
            visualDirection:
              "Minimalist editorial dark-emerald luxury studio backdrop with floating golden citrus/botanical waves.",
          },
          {
            text: "Поръчай днес от NurPazar.com — бърза доставка с преглед.",
            startSec: 7.0,
            durationSec: 3.5,
            allowCharacter: false,
            visualDirection:
              "Clean luxury editorial call-to-action glass card with subtle gold shimmer border and rising amber particles.",
          },
        ];

  const scriptText = beats.map((b) => b.text).join(" ");

  console.log(
    `\n🚀 Starting Live HyperFrames AI Generation (mode=${mode}, character=${characterEngine}, ${fps}fps, 10.5s)...`,
  );
  const result = await generateAndRenderHyperFramesLiveVideo({
    title,
    scriptText,
    beats,
    mode,
    characterEngine,
    totalDurationSec: 10.5,
    fps,
    quality: "looks",
    outputMp4Path: outMp4,
    workDir,
    extractContactSheetPath: sheetPng,
  });

  printResult(result);
  if (!result.ok) process.exit(1);
}

function printResult(result: Awaited<ReturnType<typeof generateAndRenderHyperFramesLiveVideo>>) {
  console.log("\n=== HYPERFRAMES LIVE RESULT ===");
  console.log(
    JSON.stringify(
      {
        ok: result.ok,
        mode: result.mode,
        characterEngine: result.characterEngine,
        mp4Path: result.mp4Path,
        mp4SizeKB: Number((result.mp4SizeBytes / 1024).toFixed(1)),
        htmlPath: result.htmlPath,
        contactSheetPath: result.contactSheetPath,
        fps: result.fps,
        totalDurationSec: result.totalDurationSec,
        lintPassed: result.lintPassed,
        checkPassed: result.checkPassed,
        repairRoundsUsed: result.repairRoundsUsed,
        salafiViolationsFixed: result.salafiViolationsFixed,
        timingsSec: {
          llm: Number((result.timings.llmMs / 1000).toFixed(2)),
          lintAndCheck: Number((result.timings.lintCheckMs / 1000).toFixed(2)),
          render: Number((result.timings.renderMs / 1000).toFixed(2)),
          total: Number((result.timings.totalMs / 1000).toFixed(2)),
        },
        error: result.error,
      },
      null,
      2,
    ),
  );
  for (const log of result.logs) console.log(log);
}

main().catch((err) => {
  console.error("❌ HyperFrames live demo failed:", err);
  process.exit(1);
});
