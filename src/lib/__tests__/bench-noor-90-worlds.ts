import { createCanvas } from "@napi-rs/canvas";
import { NOOR_90_SET_PIECE_IDS } from "../noor-set-pieces";
import { applyCinemaFilmFinish } from "../cinema-film-finish";
import { renderTikTok25DCinemaFrame } from "../tiktok-25d-parallax-renderer";
import {
  buildTikTokCinemaPlanDeterministic,
  type TikTokCinemaSceneId,
} from "../tiktok-islamic-cinema-director";

async function main() {
  const canvas = createCanvas(1080, 1920);
  const ctx = canvas.getContext("2d");
  const createOffscreenCanvas = (w: number, h: number) => createCanvas(w, h);

  let grandTotalMs = 0;
  let grandTotalFrames = 0;
  let worstWorld = "";
  let worstMs = 0;

  for (const sid of NOOR_90_SET_PIECE_IDS) {
    const overrides = new Map<number, TikTokCinemaSceneId>();
    overrides.set(0, sid);
    const plan = buildTikTokCinemaPlanDeterministic({
      scenes: [{ index: 0, startSec: 0, endSec: 4.0, spokenText: "Светлина и търпение по пътя." }],
      totalDurationSec: 4.0,
      aiSceneOverrides: overrides,
    });

    // Warmup 1 frame
    renderTikTok25DCinemaFrame({
      ctx,
      cinemaPlan: plan,
      tSec: 0.4,
      voiceEnergy: 0.4,
      createOffscreenCanvas,
    });
    applyCinemaFilmFinish(ctx, {
      frameCanvas: canvas,
      tSec: 0.4,
      shotKey: 0,
      createOffscreenCanvas,
      palette: plan.beats[0].palette,
    });
    canvas.data();

    const t0 = performance.now();
    const frames = 30;
    for (let f = 0; f < frames; f++) {
      const tSec = 1.0 + f / 60;
      renderTikTok25DCinemaFrame({
        ctx,
        cinemaPlan: plan,
        tSec,
        voiceEnergy: 0.45,
        createOffscreenCanvas,
      });
      applyCinemaFilmFinish(ctx, {
        frameCanvas: canvas,
        tSec,
        shotKey: 0,
        createOffscreenCanvas,
        palette: plan.beats[0].palette,
      });
      canvas.data();
    }
    const elapsedMs = performance.now() - t0;
    const msPerFrame = elapsedMs / frames;
    grandTotalMs += elapsedMs;
    grandTotalFrames += frames;
    if (msPerFrame > worstMs) {
      worstMs = msPerFrame;
      worstWorld = sid;
    }
    console.log(`[BENCH-90] ${sid}: ${msPerFrame.toFixed(2)} ms/frame`);
    if (msPerFrame > 150) {
      throw new Error(`Set piece ${sid} exceeded 150 ms/frame ceiling (${msPerFrame.toFixed(2)} ms)`);
    }
  }

  const avg = grandTotalMs / grandTotalFrames;
  console.log(
    `[BENCH-90] 10-WORLD AVERAGE: ${avg.toFixed(2)} ms/frame | WORST: ${worstWorld} (${worstMs.toFixed(2)} ms/frame)`,
  );
  if (avg > 125.65) {
    throw new Error(`10-world average (${avg.toFixed(2)} ms/frame) exceeded 125.65 ms/frame ceiling`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
