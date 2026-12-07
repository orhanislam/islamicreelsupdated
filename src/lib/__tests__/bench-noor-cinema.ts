import { createCanvas } from "@napi-rs/canvas";
import { planSalafiMotionStoryboard } from "../motion-graphics-director";
import { renderMotionFrame } from "../motion-graphics-renderer";

async function main() {
  const plan = await planSalafiMotionStoryboard({
    title: "Бенчмарк Нур Синема",
    artEngine: "live_tiktok_cinema",
    skipAi: true,
    totalDurationSec: 12.0,
    segments: [
      { text: "Двама братя в джамията се срещат и си подават ръка за салям.", duration: 4.0 },
      { text: "Когато тръгваш с колата в дъжда, кажи пътната дуа.", duration: 4.0 },
      { text: "В люта битка стрелите летят, но щитът на търпението ги спира.", duration: 4.0 },
    ],
  });

  const canvas = createCanvas(1080, 1920);
  const ctx = canvas.getContext("2d");
  const createOffscreenCanvas = (w: number, h: number) => createCanvas(w, h);

  // Warmup 3 frames so one-time shader/physics init is excluded
  for (const tWarm of [0.5, 4.5, 8.5]) {
    renderMotionFrame(ctx, plan, tWarm, {
      titleText: "Бенчмарк Нур Синема",
      frameCanvas: canvas,
      createOffscreenCanvas,
    });
    canvas.data();
  }

  const windows = [
    { name: "sabr_masjid_brothers_salam (1-2s)", startSec: 1.0 },
    { name: "sabr_rainy_road_safar_car (5-6s)", startSec: 5.0 },
    { name: "scene_epic_halal_battle (9-10s)", startSec: 9.0 },
  ];

  let grandTotalMs = 0;
  let grandTotalFrames = 0;

  for (const win of windows) {
    const t0 = performance.now();
    for (let f = 0; f < 60; f++) {
      const tSec = win.startSec + f / 60;
      renderMotionFrame(ctx, plan, tSec, {
        titleText: "Бенчмарк Нур Синема",
        frameCanvas: canvas,
        createOffscreenCanvas,
      });
      canvas.data();
    }
    const elapsedMs = performance.now() - t0;
    const msPerFrame = elapsedMs / 60;
    grandTotalMs += elapsedMs;
    grandTotalFrames += 60;
    console.log(`[BENCH] ${win.name}: ${msPerFrame.toFixed(2)} ms/frame (${elapsedMs.toFixed(0)} ms total)`);
  }

  const avgMsPerFrame = grandTotalMs / grandTotalFrames;
  console.log(`[BENCH] OVERALL AVERAGE: ${avgMsPerFrame.toFixed(2)} ms/frame (1.6x ceiling: ${(avgMsPerFrame * 1.6).toFixed(2)} ms/frame)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
