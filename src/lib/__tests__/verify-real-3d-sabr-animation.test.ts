import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "path";
import { createCanvas } from "@napi-rs/canvas";
import {
  MOTION_PALETTES,
  buildExactTimedMotionSegments,
  planSalafiMotionStoryboard,
} from "../motion-graphics-director";
import {
  renderRealActionScene,
  requiresSymbolicOnlyAction,
  type RealActionId,
} from "../real-action-animator";
import { renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";
import { checkBlender4AvailabilityDirect, renderMeshyBlender3DStoryBundle } from "../blender-3d-bridge";
import { runPostRenderQAGate } from "../post-render-qa";
import { resolveFfmpegBin } from "../ffmpeg-bin";

function measureBufferMad(a: Uint8Array | Buffer, b: Uint8Array | Buffer): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  let count = 0;
  for (let i = 0; i < len; i += 16) {
    sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    count += 3;
  }
  return count > 0 ? sum / count : 0;
}

function measureNonEmptyPixels(rgba: Uint8Array | Buffer): number {
  let n = 0;
  for (let i = 3; i < rgba.length; i += 16) {
    if (rgba[i] > 15) n++;
  }
  return n;
}

async function main() {
  console.log("=== Verifying Real 3D Blender 4.2 + Articulated @sabr.stories4 Animation Engine ===");

  const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "verify_real_3d_sabr_"));
  process.env.NUR_STUDIO_DATA_DIR = sandbox;
  process.env.NODE_ENV = "test";

  try {
    // 1. Dynamic 2.2s–3.5s scene pacing INCLUDING 15.5s Arabic Quran recitation intro
    const words: Array<{ word: string; start: number; end: number }> = [];
    const longText =
      "Когато нощта притихне и сърцето се обърне към своя Единствен Създател без посредници и без тревоги то намира истинския покой в искрения намаз и смирения суджуд след това вярващият отваря Свещения Коран за светлина и знание и подава ръка да се помири с брата си в джамията";
    const tokens = longText.split(/\s+/);
    let cursor = 15.5;
    for (const w of tokens) {
      words.push({ word: w, start: Number(cursor.toFixed(2)), end: Number((cursor + 0.34).toFixed(2)) });
      cursor += 0.38;
    }
    const totalDur = Number((cursor + 0.35).toFixed(2));
    const beats = buildExactTimedMotionSegments(words, totalDur);

    const introBeats = beats.filter((b) => b.endSec <= 15.55);
    assert.ok(introBeats.length >= 4 && introBeats.length <= 7, `Expected 4..7 symbolic intro beats, got ${introBeats.length}`);
    for (const ib of introBeats) {
      assert.equal(requiresSymbolicOnlyAction(ib.text), true, `Quran intro beat must enforce symbolicOnly: ${ib.text}`);
      assert.ok(ib.durationSec <= 4.2, `Intro beat too long: ${ib.durationSec}s`);
    }
    for (const b of beats) {
      assert.ok(b.durationSec <= 4.5, `Beat "${b.text}" exceeds 4.5s max dynamic duration (${b.durationSec}s)`);
    }
    console.log(`✔ 1. Dynamic pacing verified (${introBeats.length} symbolic Quran intro beats + ${beats.length - introBeats.length} fast spoken beats, max=${Math.max(...beats.map((b) => b.durationSec)).toFixed(2)}s)!`);

    // 2. Articulated 2-Bone IK @sabr.stories4 "sabr_brother" across 4 key physical actions
    const actions: RealActionId[] = [
      "walk_to_light",
      "pray_salah_sujood",
      "read_open_quran",
      "reconcile_two_brothers",
    ];
function countChangedStagePixels(a: Buffer, b: Buffer): number {
  let diff = 0;
  for (let y = 620; y < 1180; y += 8) {
    for (let x = 120; x < 960; x += 8) {
      const idx = (y * 1080 + x) * 4;
      const d =
        Math.abs(a[idx] - b[idx]) +
        Math.abs(a[idx + 1] - b[idx + 1]) +
        Math.abs(a[idx + 2] - b[idx + 2]) +
        Math.abs(a[idx + 3] - b[idx + 3]);
      if (d > 24) diff++;
    }
  }
  return diff;
}

    for (const act of actions) {
      const snaps: Buffer[] = [];
      for (const pVal of [0.12, 0.5, 0.88]) {
        const c = createCanvas(1080, 1920);
        const ctx = c.getContext("2d");
        renderRealActionScene(ctx, {
          action: act,
          p: pVal,
          localT: pVal * 3.2,
          voiceEnergy: 0.7,
          palette: MOTION_PALETTES.midnight_sapphire,
          sceneAlpha: 1,
          groundY: 1136,
          stageCx: 540,
          overlayMode: "tanzil_vector",
          characterStyle: "sabr_brother",
          forBlender3DCard: false,
        });
        const buf = Buffer.from(c.data());
        assert.ok(measureNonEmptyPixels(buf) > 400, `${act} @ p=${pVal} must render visible pixels`);
        snaps.push(buf);
      }
      const d01 = countChangedStagePixels(snaps[0], snaps[1]);
      const d12 = countChangedStagePixels(snaps[1], snaps[2]);
      const d02 = countChangedStagePixels(snaps[0], snaps[2]);
      assert.ok(d01 >= 15 && d12 >= 8 && d02 >= 25, `${act} sabr_brother must progress smoothly (changed samples: ${d01}, ${d12}, ${d02})`);
    }
    console.log("✔ 2. Articulated 2-bone IK sabr_brother character verified across 4 actions with genuine motion progression!");

    // 3. Real Headless Blender 4.2.9 LTS 2-Scene Story Render + 1080p60 Hybrid sabr_brother Compositing
    const bl = await checkBlender4AvailabilityDirect();
    assert.equal(bl.installed, true, `Blender 4.2 must be installed locally (${bl.binaryPath})`);

    const storyboard = await planSalafiMotionStoryboard({
      title: "Върви по правия път и отвори Корана",
      artEngine: "cinema_3d",
      preferredPalette: "midnight_sapphire",
      skipAi: true,
      skipLiveAgents: true,
      totalDurationSec: 6.4,
      segments: [
        { text: "Застани в намаз и направи суджуд пред Аллах.", duration: 3.2 },
        { text: "Отвори Свещения Коран и намери светлина и покой.", duration: 3.2 },
      ],
    });
    assert.equal(storyboard.scenes.length >= 2, true);

    const prevFrames = process.env.BLENDER_STORY_FRAMES;
    const prevSamples = process.env.BLENDER_STORY_SAMPLES;
    const prevMaxScenes = process.env.BLENDER_STORY_MAX_SCENES;
    process.env.BLENDER_STORY_FRAMES = "3";
    process.env.BLENDER_STORY_SAMPLES = "4";
    process.env.BLENDER_STORY_MAX_SCENES = "2";
    let bundle = null;
    try {
      bundle = await renderMeshyBlender3DStoryBundle({
        plan: { ...storyboard, scenes: storyboard.scenes.slice(0, 2) },
        titleText: storyboard.scenes[0]?.headlineTop || "САЛАФИ",
        fastQaRepairReuseCache: true,
      });
    } finally {
      if (prevFrames === undefined) delete process.env.BLENDER_STORY_FRAMES;
      else process.env.BLENDER_STORY_FRAMES = prevFrames;
      if (prevSamples === undefined) delete process.env.BLENDER_STORY_SAMPLES;
      else process.env.BLENDER_STORY_SAMPLES = prevSamples;
      if (prevMaxScenes === undefined) delete process.env.BLENDER_STORY_MAX_SCENES;
      else process.env.BLENDER_STORY_MAX_SCENES = prevMaxScenes;
    }

    assert.ok(bundle && bundle.animatedStoryScenes, "renderMeshyBlender3DStoryBundle must succeed with Blender 4.2");
    const animKeys = Object.keys(bundle.animatedStoryScenes);
    assert.ok(animKeys.length >= 2, `Expected >=2 animated Blender 3D scenes, got ${animKeys.length}`);
    for (const k of animKeys) {
      assert.ok(bundle.animatedStoryScenes[Number(k)].frameFiles.length >= 48, `Scene ${k} must have optical-flow 48+ frames`);
    }

    const frameStart = await renderMotionFrameToPngBuffer(storyboard, 0.5, { blenderBundle: bundle });
    const frameEnd = await renderMotionFrameToPngBuffer(storyboard, 5.2, { blenderBundle: bundle });
    assert.ok(frameStart.length > 50_000 && frameEnd.length > 50_000, "Composited Blender+Sabr frames must be high-detail 1080p PNGs");
    assert.equal(frameStart.equals(frameEnd), false, "Composited frames across scenes must visually change");
    await bundle.cleanup();
    console.log(`✔ 3. Real Blender 4.2.9 LTS optical-flow + sabr_brother compositing verified (${animKeys.length} animated 3D scenes)!`);

    // 4. Fail-closed Temporal Motion QA gate rejects static video when expectDynamicAnimation=true
    const staticPng = path.join(sandbox, "static_trap.png");
    const scStatic = createCanvas(1080, 1920);
    const sCtx = scStatic.getContext("2d");
    sCtx.fillStyle = "#112233";
    sCtx.fillRect(0, 0, 1080, 1920);
    sCtx.fillStyle = "#F5C76B";
    sCtx.fillRect(340, 760, 400, 400);
    fs.writeFileSync(staticPng, scStatic.toBuffer("image/png"));

    const staticMp4 = path.join(sandbox, "static_trap.mp4");
    execFileSync(
      resolveFfmpegBin(),
      [
        "-y",
        "-loop",
        "1",
        "-r",
        "60",
        "-i",
        staticPng,
        "-f",
        "lavfi",
        "-i",
        "anoisesrc=d=9:c=pink:r=44100:a=0.15",
        "-t",
        "9",
        "-c:v",
        "libx264",
        "-profile:v",
        "high",
        "-preset",
        "veryfast",
        "-b:v",
        "3200k",
        "-minrate",
        "3200k",
        "-maxrate",
        "3600k",
        "-bufsize",
        "6400k",
        "-x264-params",
        "nal-hrd=cbr:filler=1",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-shortest",
        staticMp4,
      ],
      { stdio: "ignore" },
    );
    const qaStatic = await runPostRenderQAGate({
      videoPath: staticMp4,
      expectedDurationSec: 9,
      skipVision: true,
      renderTelemetry: {
        requested3DEngine: false,
        usedBlender3D: true,
        animated3DSceneCount: 2,
        expectDynamicAnimation: true,
      },
    });
    assert.equal(qaStatic.passed, false, "Fail-closed Temporal Motion QA must REJECT static unmoving video");
    assert.ok(
      qaStatic.issues.some((x) => x.includes("Статична визия")),
      `Expected 'Статична визия' issue, got: ${JSON.stringify(qaStatic.issues)}`,
    );
    console.log("✔ 4. Fail-closed Post-Render Temporal Motion QA audit verified against static video trap!");
    console.log("\n✅ ALL REAL 3D + @sabr.stories4 ANIMATION CHECKS PASSED!");
  } finally {
    fs.rmSync(sandbox, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("❌ REAL 3D + SABR ANIMATION TEST FAILED:", err);
  process.exit(1);
});
