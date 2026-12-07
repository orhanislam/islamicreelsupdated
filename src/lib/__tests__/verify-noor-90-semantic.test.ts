import assert from "assert";
import { createCanvas } from "@napi-rs/canvas";
import { cueEnvelope, extractVisualCues } from "../noor-cue-engine";
import { NOOR_90_SET_PIECE_IDS } from "../noor-set-pieces";
import { planShotFraming, projectPointThroughFraming } from "../noor-shot-grammar";
import { pickTransitionKind, renderShotTransition, type NoorTransitionKind } from "../noor-transitions";
import { hasBespokeSceneRenderer, renderTikTok25DCinemaFrame } from "../tiktok-25d-parallax-renderer";
import {
  ALL_TIKTOK_CINEMA_SCENE_IDS,
  buildTikTokCinemaPlanDeterministic,
  resolveVideoCharacterStyle,
  type TikTokCinemaSceneId,
} from "../tiktok-islamic-cinema-director";

function meanAbsDiffRgba(a: Uint8ClampedArray, b: Uint8ClampedArray): number {
  let sum = 0;
  let count = 0;
  for (let i = 0; i < a.length; i += 4) {
    sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    count += 3;
  }
  return sum / count;
}

async function main() {
  console.log("=== VERIFYING NOOR CINEMA 9.0 (SEMANTIC CINEMA) ===");

  // 1. 42/42 bespoke coverage (ZERO hitting generic fallback!)
  assert.strictEqual(ALL_TIKTOK_CINEMA_SCENE_IDS.length, 42);
  for (const sid of ALL_TIKTOK_CINEMA_SCENE_IDS) {
    assert.strictEqual(
      hasBespokeSceneRenderer(sid),
      true,
      `Scene ${sid} must have a dedicated bespoke renderer!`,
    );
  }
  console.log("✔ 1. 42/42 bespoke scene coverage verified (0 generic fallbacks).");

  // 2. Word-level Cue Engine synchronization & strict Halal animal guard
  const rainCues = extractVisualCues(
    "Когато завали дъжд",
    [
      { word: "Когато", start: 0.2, end: 0.55 },
      { word: "завали", start: 0.6, end: 1.15 },
      { word: "дъжд", start: 1.2, end: 1.55 },
    ],
    0,
    2.5,
  );
  const rainHit = rainCues.find((c) => c.kind === "rain_burst");
  assert(rainHit, "Expected rain_burst cue for 'дъжд'");
  assert(
    Math.abs(rainHit.startSec - 1.2) <= 0.05,
    `rain_burst startSec=${rainHit.startSec} must lock within +-0.05s of 1.20s`,
  );
  assert(cueEnvelope(rainCues, "rain_burst", 1.32) > 0.7, "Expected strong rain envelope on spoken word");
  assert.strictEqual(cueEnvelope(rainCues, "rain_burst", 0.5), 0, "Expected zero rain cue before word");

  const bookCues = extractVisualCues(
    "Отвори книгата и чете",
    [
      { word: "Отвори", start: 0.3, end: 0.7 },
      { word: "книгата", start: 0.75, end: 1.2 },
      { word: "и", start: 1.25, end: 1.35 },
      { word: "чете", start: 1.4, end: 1.8 },
    ],
    0,
    2.5,
  );
  assert(bookCues.some((c) => c.kind === "book_open"), "Expected book_open cue");
  assert(bookCues.some((c) => c.kind === "page_turn"), "Expected page_turn cue");

  const battleCues = extractVisualCues(
    "В люта битка щитът пази",
    [
      { word: "В", start: 0.1, end: 0.2 },
      { word: "люта", start: 0.25, end: 0.6 },
      { word: "битка", start: 0.65, end: 1.1 },
      { word: "щитът", start: 1.15, end: 1.6 },
      { word: "пази", start: 1.65, end: 2.0 },
    ],
    0,
    2.5,
  );
  assert(battleCues.some((c) => c.kind === "arrow_volley"), "Expected arrow_volley cue");
  assert(battleCues.some((c) => c.kind === "shield_impact"), "Expected shield_impact cue");

  const animalCues = extractVisualCues(
    "Камила, кон и птица в пустинята",
    [
      { word: "Камила,", start: 0.1, end: 0.5 },
      { word: "кон", start: 0.55, end: 0.8 },
      { word: "и", start: 0.85, end: 0.95 },
      { word: "птица", start: 1.0, end: 1.35 },
      { word: "в", start: 1.4, end: 1.5 },
      { word: "пустинята", start: 1.55, end: 2.1 },
    ],
    0,
    2.5,
  );
  assert.strictEqual(animalCues.length, 1, "Only пустинята may produce a cue; 0 animal cues allowed!");
  assert.strictEqual(animalCues[0].kind, "wind_gust");
  console.log("✔ 2. Word-level Cue Engine timing & Salafi Halal animal guard verified.");

  // 3. Pairwise Distinctiveness across all 42 worlds (108x192 RGBA @ t=1.6s)
  const frameCanvas = createCanvas(1080, 1920);
  const fCtx = frameCanvas.getContext("2d");
  const thumbCanvas = createCanvas(108, 192);
  const tCtx = thumbCanvas.getContext("2d");
  const createOffscreenCanvas = (w: number, h: number) => createCanvas(w, h);

  const thumbs = new Map<TikTokCinemaSceneId, Uint8ClampedArray>();
  for (const sid of ALL_TIKTOK_CINEMA_SCENE_IDS) {
    const overrides = new Map<number, TikTokCinemaSceneId>();
    overrides.set(0, sid);
    const singlePlan = buildTikTokCinemaPlanDeterministic({
      scenes: [{ index: 0, startSec: 0, endSec: 3.0, spokenText: "Спокойна вечер." }],
      totalDurationSec: 3.0,
      aiSceneOverrides: overrides,
    });
    fCtx.clearRect(0, 0, 1080, 1920);
    renderTikTok25DCinemaFrame({
      ctx: fCtx,
      cinemaPlan: singlePlan,
      tSec: 1.6,
      voiceEnergy: 0.35,
      createOffscreenCanvas,
    });
    tCtx.clearRect(0, 0, 108, 192);
    tCtx.drawImage(frameCanvas, 0, 0, 108, 192);
    thumbs.set(sid, new Uint8ClampedArray(tCtx.getImageData(0, 0, 108, 192).data));
  }

  let minPairDiff = Infinity;
  let sumPairDiff = 0;
  let totalPairs = 0;
  for (let i = 0; i < ALL_TIKTOK_CINEMA_SCENE_IDS.length; i++) {
    for (let j = i + 1; j < ALL_TIKTOK_CINEMA_SCENE_IDS.length; j++) {
      const d = meanAbsDiffRgba(
        thumbs.get(ALL_TIKTOK_CINEMA_SCENE_IDS[i])!,
        thumbs.get(ALL_TIKTOK_CINEMA_SCENE_IDS[j])!,
      );
      sumPairDiff += d;
      totalPairs++;
      if (d < minPairDiff) minPairDiff = d;
    }
  }
  const avgPairDiff = sumPairDiff / totalPairs;

  let minGenericPairDiff = Infinity;
  let closestGen: [string, string] = ["", ""];
  for (let i = 0; i < NOOR_90_SET_PIECE_IDS.length; i++) {
    for (let j = i + 1; j < NOOR_90_SET_PIECE_IDS.length; j++) {
      const a = NOOR_90_SET_PIECE_IDS[i];
      const b = NOOR_90_SET_PIECE_IDS[j];
      const d = meanAbsDiffRgba(thumbs.get(a)!, thumbs.get(b)!);
      if (d < minGenericPairDiff) {
        minGenericPairDiff = d;
        closestGen = [a, b];
      }
    }
  }
  assert(
    minGenericPairDiff >= 12.8,
    `10 upgraded worlds minGenericPairDiff=${minGenericPairDiff.toFixed(2)} (${closestGen.join(" <-> ")}) must be >= 12.80 (1.5x of 8.534)!`,
  );
  assert(avgPairDiff >= 24.0, `42-world avgPairDiff=${avgPairDiff.toFixed(2)} must be >= 24.0`);
  assert(minPairDiff >= 2.0, `No two worlds may be identical (minPairDiff=${minPairDiff.toFixed(2)})`);
  console.log(
    `✔ 3. 42-world distinctiveness verified: avgPairDiff=${avgPairDiff.toFixed(2)}, 10-world minPairDiff=${minGenericPairDiff.toFixed(2)} (>=12.80).`,
  );

  // 4. Shot Grammar & Typography Safe Zones + Detail Trigger
  const overridesRain = new Map<number, TikTokCinemaSceneId>([[0, "scene_mountain_fajr_sunrise"]]);
  const shotPlan = buildTikTokCinemaPlanDeterministic({
    scenes: [{ index: 0, startSec: 0, endSec: 4.0, spokenText: "Зората на надеждата изгрява." }],
    totalDurationSec: 4.0,
    aiSceneOverrides: overridesRain,
    wordTimings: [{ word: "изгрява.", start: 3.1, end: 3.6 }],
  });
  const beat0 = shotPlan.beats[0];
  const framingMed = planShotFraming(beat0, 2.2);
  assert.strictEqual(framingMed.scale, "medium", `Expected medium shot at t=2.2, got ${framingMed.scale}`);
  const actorFootWorldY = beat0.horizonY + 62;
  const actorHeadWorldY = actorFootWorldY - 216 * 1.37; // ~296px standing skeleton
  const pHead = projectPointThroughFraming(540, actorHeadWorldY, framingMed);
  const pFoot = projectPointThroughFraming(540, actorFootWorldY, framingMed);
  const actorSpanPx = pFoot.y - pHead.y;
  assert(actorSpanPx >= 422.4, `Medium shot actor height ${actorSpanPx.toFixed(1)}px must be >= 422.4px (22% of 1920)`);
  assert(pHead.y > 410, `Actor head top y=${pHead.y.toFixed(1)} must clear title safe zone (>410)`);
  assert(pFoot.y < 1330, `Actor foot y=${pFoot.y.toFixed(1)} must clear subtitle safe zone (<1330)`);

  const framingDetail = planShotFraming(beat0, 3.25);
  assert.strictEqual(framingDetail.scale, "detail", "Expected detail shot push during strong light_bloom cue");
  console.log(
    `✔ 4. Shot Grammar & safe zones verified: span=${actorSpanPx.toFixed(1)}px (${((actorSpanPx / 1920) * 100).toFixed(1)}%), headY=${pHead.y.toFixed(1)}, footY=${pFoot.y.toFixed(1)}, detail=${framingDetail.scale}.`,
  );

  // 5. Unified Per-Video Character Style
  const mixedPlan = buildTikTokCinemaPlanDeterministic({
    titleText: "Търпение и милост",
    totalDurationSec: 20.0,
    scenes: [
      { index: 0, startSec: 0, endSec: 4, spokenText: "Когато завали дъжд от небето идва милост." },
      { index: 1, startSec: 4, endSec: 8, spokenText: "Той седи и чете книгата си тихо." },
      { index: 2, startSec: 8, endSec: 12, spokenText: "7 неща, които изтриват греховете." },
      { index: 3, startSec: 12, endSec: 16, spokenText: "Двама братя в джамията се срещат за салям." },
      { index: 4, startSec: 16, endSec: 20, spokenText: "Пророкът Мухаммад ни учеше на търпение." },
    ],
  });
  assert.strictEqual(resolveVideoCharacterStyle(mixedPlan.beats), "sabr_rim_lit");
  assert.strictEqual(mixedPlan.beats[0].characterSkin, "sabr_rim_lit");
  assert.strictEqual(mixedPlan.beats[1].characterSkin, "sabr_rim_lit");
  assert.strictEqual(
    mixedPlan.beats.find((b) => b.sceneId === "sabr_masjid_brothers_salam")?.characterSkin,
    "sabr_warm_masjid",
  );
  assert.strictEqual(mixedPlan.beats[mixedPlan.beats.length - 1].characterSkin, "none");
  console.log("✔ 5. Unified per-video character style & semantic exceptions verified.");

  // 6. Cinematic Transitions diversity & execution
  const kinds = new Set<NoorTransitionKind>();
  for (let i = 1; i < mixedPlan.beats.length; i++) {
    kinds.add(pickTransitionKind(mixedPlan.beats[i - 1], mixedPlan.beats[i]));
  }
  const battlePlan = buildTikTokCinemaPlanDeterministic({
    totalDurationSec: 8,
    scenes: [
      { index: 0, startSec: 0, endSec: 4, spokenText: "В люта битка щитът пази." },
      { index: 1, startSec: 4, endSec: 8, spokenText: "Нощна дуа под луната в джамията." },
    ],
  });
  kinds.add(pickTransitionKind(battlePlan.beats[0], battlePlan.beats[1]));
  assert(kinds.size >= 3, `Expected >= 3 transition kinds across scene transitions, got ${Array.from(kinds).join(", ")}`);

  const offCanvas = createCanvas(1080, 1920);
  const offCtx = offCanvas.getContext("2d");
  offCtx.fillStyle = "#1E293B";
  offCtx.fillRect(0, 0, 1080, 1920);
  for (const tk of ["light_wipe", "light_match_cut", "dip_to_black", "push_pan", "crossfade"] as NoorTransitionKind[]) {
    for (const u of [0, 0.25, 0.5, 0.75, 1.0]) {
      renderShotTransition({
        ctx: fCtx,
        offCanvas,
        prevBeat: battlePlan.beats[0],
        activeBeat: battlePlan.beats[1],
        u01: u,
        kind: tk,
      });
    }
  }
  console.log(`✔ 6. Cinematic transitions verified (${Array.from(kinds).join(", ")}).`);
  console.log("=== ALL NOOR CINEMA 9.0 VERIFICATIONS PASSED! ===");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
