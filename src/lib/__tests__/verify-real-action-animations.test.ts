import assert from "assert";
import fs from "fs";
import path from "path";
import {
  ALL_REAL_ACTIONS,
  isSymbolicAction,
  renderRealActionScene,
  resolveRealActionForScene,
  type RealActionId,
} from "../real-action-animator";
import {
  MOTION_PALETTES,
  buildExactTimedMotionSegments,
  planSalafiMotionStoryboard,
} from "../motion-graphics-director";
import { renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";
import { buildHerkRemotionEDL } from "../remotion-edl-director";

async function main() {
  console.log("=== Running Real-Action Kinematic Animation Verification Suite ===");

  // 1. Verify exact semantic action matching for concrete spoken Bulgarian actions
  const semanticCases: Array<{ spoken: string; expected: RealActionId }> = [
    { spoken: "Застани смирено в намаз и направи суджуд пред Аллах.", expected: "pray_salah_sujood" },
    { spoken: "Направи абдест с чиста вода и измий ръцете си преди молитва.", expected: "perform_wudu_wash" },
    { spoken: "Когато дадеш садака и помогнеш на беден брат, бараката расте.", expected: "give_sadaqah" },
    { spoken: "Отвори Корана и чети неговите аяти всеки ден.", expected: "read_open_quran" },
    { spoken: "Ако усетиш гняв в сърцето си, сдържи се и се успокой.", expected: "calm_anger_breathe" },
    { spoken: "Разкъсай веригите на греха с искрено покаяние и тауба.", expected: "break_sin_chains" },
    { spoken: "Вземи ключа на дуата и отвори вратата към облекчението.", expected: "unlock_open_door" },
    { spoken: "Изкачвай всяко стъпало с усилие и постоянство към върха.", expected: "climb_ascending_steps" },
    { spoken: "Засади едно добро семе и ще пожънеш благословено дърво с плодове.", expected: "plant_seed_grow_tree" },
    { spoken: "Усещаш ли тежест и труден товар? Уповай се на Аллах за облекчение.", expected: "carry_burden_to_relief" },
    { spoken: "Търпението е твоят щит срещу изкушенията и злото.", expected: "shield_deflect_trials" },
    { spoken: "Помири се с брат си и му прости в името на Аллах.", expected: "reconcile_two_brothers" },
    { spoken: "Пази езика си от клевета и одумване.", expected: "guard_tongue_silence" },
    { spoken: "Стани рано за Фаджр в тихата зора.", expected: "wake_fajr_dawn" },
    { spoken: "Почитай родителите си и се грижи за майка си и баща си.", expected: "honor_parents_care" },
    { spoken: "На Съдния ден везната Мизан ще претегли всяко дело.", expected: "weigh_deeds_scale" },
    { spoken: "Времето тече бързо — не отлагай покаянието за утре.", expected: "race_time_hourglass" },
    { spoken: "Спрял си на кръстопът пред важен избор между Дунйа и Ахира.", expected: "choose_straight_path" },
    { spoken: "Вдигни ръце в искрена дуа към Всевишния.", expected: "raise_hands_dua" },
    { spoken: "Двама приятели разговарят и си дават добър съвет.", expected: "two_people_advising" },
    { spoken: "В тъмната нощ носи фенер на вярата, за да освети пътя.", expected: "carry_lantern_darkness" },
    { spoken: "Пречисти сърцето си с искреност и зикр.", expected: "purify_heart_clarity" },
  ];

  for (const tc of semanticCases) {
    const got = resolveRealActionForScene({ spokenText: tc.spoken });
    assert.strictEqual(
      got,
      tc.expected,
      `Mismatch for "${tc.spoken}": expected ${tc.expected}, got ${got}`,
    );
  }
  console.log(`✔ 1. All ${semanticCases.length} Bulgarian spoken actions matched their EXACT physical animations!`);

  // 2. Strict Salafi Prophet & Angel Guardrail verification
  const prophetScene = resolveRealActionForScene({
    spokenText: "Пророкът Аюб прояви огромно търпение при тежкото изпитание и Аллах му даде извор.",
    titleText: "Молитвата на пророка Аюб",
  });
  assert(isSymbolicAction(prophetScene), `Prophet scene MUST be symbolic (0 humans), got ${prophetScene}`);

  const angelScene = resolveRealActionForScene({
    spokenText: "Ангелът Джибрил донесе откровението на Корана.",
  });
  assert(isSymbolicAction(angelScene), `Angel scene MUST be symbolic (0 humans), got ${angelScene}`);

  // Hadith title mentions Prophet ﷺ, while this beat directly instructs the viewer/believer to give charity
  const believerHadithAction = resolveRealActionForScene({
    spokenText: "Когато дадеш садака на нуждаещ се брат, Аллах умножава наградата ти.",
    titleText: "[Хадис] Пророкът каза за милостинята",
  });
  assert.strictEqual(
    believerHadithAction,
    "give_sadaqah",
    `Believer action inside Hadith reel should animate give_sadaqah, got ${believerHadithAction}`,
  );
  console.log(`✔ 2. Strict Salafi Prophet/Angel guardrails verified (Prophet -> ${prophetScene}, Angel -> ${angelScene}, Believer -> ${believerHadithAction})!`);

  // 3. Word-locked tight action beat segmentation
  const sampleWords = [
    { word: "Стани", start: 0.0, end: 0.4 },
    { word: "рано", start: 0.4, end: 0.8 },
    { word: "за", start: 0.8, end: 1.0 },
    { word: "Фаджр", start: 1.0, end: 1.6 },
    { word: "в", start: 1.6, end: 1.8 },
    { word: "тихата", start: 1.8, end: 2.3 },
    { word: "зора.", start: 2.3, end: 2.9 },
    { word: "Направи", start: 3.1, end: 3.6 },
    { word: "абдест", start: 3.6, end: 4.1 },
    { word: "с", start: 4.1, end: 4.3 },
    { word: "чиста", start: 4.3, end: 4.9 },
    { word: "вода.", start: 4.9, end: 5.8 },
    { word: "Застани", start: 6.0, end: 6.6 },
    { word: "в", start: 6.6, end: 6.8 },
    { word: "намаз", start: 6.8, end: 7.4 },
    { word: "и", start: 7.4, end: 7.6 },
    { word: "направи", start: 7.6, end: 8.2 },
    { word: "суджуд.", start: 8.2, end: 9.0 },
  ];
  const timed = buildExactTimedMotionSegments(sampleWords, 9.2);
  assert.strictEqual(timed.length, 3, `Expected 3 action-locked beats, got ${timed.length}`);
  const plan = await planSalafiMotionStoryboard({
    segments: [],
    totalDurationSec: 9.2,
    title: "Сутрешният път на вярващия",
    wordTimings: sampleWords,
    skipAi: true,
  });
  assert.strictEqual(plan.wordLocked, true, "Storyboard must mark wordLocked=true");
  assert.deepStrictEqual(
    plan.scenes.map((s) => s.realAction),
    ["wake_fajr_dawn", "perform_wudu_wash", "pray_salah_sujood"],
    `Expected exact 3-step sequence, got ${plan.scenes.map((s) => s.realAction).join(" -> ")}`,
  );

  // Verify Remotion EDL also carries realAction!
  const edl = buildHerkRemotionEDL(plan, { title: "Сутрешният път на вярващия" });
  assert.deepStrictEqual(
    edl.beats.map((b) => b.realAction),
    ["wake_fajr_dawn", "perform_wudu_wash", "pray_salah_sujood"],
    "Remotion EDL beats must carry exact realAction IDs",
  );
  console.log("✔ 3. Word-locked multi-beat sequence verified (wake_fajr_dawn -> perform_wudu_wash -> pray_salah_sujood)!");

  // 4. Pixel-level animation progression check across ALL 31 RealActionIds on real Canvas
  const { createCanvas } = await import("@napi-rs/canvas");
  const canvas = createCanvas(1080, 1920);
  const ctx = canvas.getContext("2d");
  const pal = MOTION_PALETTES.midnight_sapphire;

  for (const action of ALL_REAL_ACTIONS) {
    const snapshots: Buffer[] = [];
    for (const p of [0.08, 0.5, 0.92]) {
      ctx.clearRect(0, 0, 1080, 1920);
      renderRealActionScene(ctx, {
        action,
        p,
        localT: p * 4.0,
        voiceEnergy: 0.7,
        palette: pal,
        sceneAlpha: 1,
        overlayMode: "blender_grounded",
      });
      const raw = Buffer.from(canvas.data());
      let visibleCount = 0;
      for (let y = 620; y < 1180; y += 16) {
        for (let x = 120; x < 960; x += 16) {
          if (raw[(y * 1080 + x) * 4 + 3] > 20) visibleCount++;
        }
      }
      assert(visibleCount >= 18, `Action ${action} at p=${p} drew too few pixels (${visibleCount})`);
      snapshots.push(raw);
    }

    // Verify genuine motion between start (p=0.08) and end (p=0.92)
    let diffPixels = 0;
    const a = snapshots[0];
    const b = snapshots[2];
    for (let y = 620; y < 1180; y += 10) {
      for (let x = 120; x < 960; x += 10) {
        const idx = (y * 1080 + x) * 4;
        const delta =
          Math.abs(a[idx] - b[idx]) +
          Math.abs(a[idx + 1] - b[idx + 1]) +
          Math.abs(a[idx + 2] - b[idx + 2]) +
          Math.abs(a[idx + 3] - b[idx + 3]);
        if (delta > 35) diffPixels++;
      }
    }
    assert(
      diffPixels >= 25,
      `Action ${action} appears too static between p=0.08 and p=0.92 (only ${diffPixels} changed samples)!`,
    );
  }
  console.log(`✔ 4. All ${ALL_REAL_ACTIONS.length} real actions rendered cleanly & verified non-static motion progression!`);

  // 5. Optional visual contact-sheet export when REAL_ACTION_SHEET_OUT is set
  if (process.env.REAL_ACTION_SHEET_OUT) {
    const outDir = process.env.REAL_ACTION_SHEET_OUT;
    fs.mkdirSync(outDir, { recursive: true });
    const showcase: RealActionId[] = [
      "pray_salah_sujood",
      "give_sadaqah",
      "read_open_quran",
      "perform_wudu_wash",
      "carry_burden_to_relief",
      "break_sin_chains",
      "unlock_open_door",
      "plant_seed_grow_tree",
      "climb_ascending_steps",
      "calm_anger_breathe",
      "reconcile_two_brothers",
      "symbolic_storm_to_sunlight",
    ];
    const stages = [0.1, 0.42, 0.7, 0.94];
    const cellW = 270;
    const cellH = 480;
    const sheet = createCanvas(cellW * stages.length, cellH * 6);
    const sctx = sheet.getContext("2d");

    // Generate 2 crisp 4x6 progression contact sheets (6 actions per sheet x 4 time keyframes!)
    for (let sheetIdx = 0; sheetIdx < 2; sheetIdx++) {
      sctx.fillStyle = "#060D1D";
      sctx.fillRect(0, 0, sheet.width, sheet.height);
      const batch = showcase.slice(sheetIdx * 6, sheetIdx * 6 + 6);
      for (let row = 0; row < batch.length; row++) {
        const act = batch[row];
        for (let col = 0; col < stages.length; col++) {
          const p = stages[col];
          const pngBuf = await renderMotionFrameToPngBuffer(
            {
              paletteId: row % 2 === 0 ? "midnight_sapphire" : "emerald_royal",
              palette: row % 2 === 0 ? MOTION_PALETTES.midnight_sapphire : MOTION_PALETTES.emerald_royal,
              totalDurationSec: 4,
              scenes: [
                {
                  index: 0,
                  startSec: 0,
                  endSec: 4,
                  durationSec: 4,
                  template: "cinematic_ai_scene",
                  realAction: act,
                  headlineTop: act.toUpperCase().slice(0, 18),
                  headlineAccent: `P = ${p.toFixed(2)}`,
                  subLabel: "REAL ACTION",
                  leftLabel: "ДУНЙА",
                  rightLabel: "АХИРА",
                  spokenText: "Тест",
                },
              ],
            },
            p * 4,
          );
          const { loadImage } = await import("@napi-rs/canvas");
          const img = await loadImage(pngBuf);
          sctx.drawImage(img, col * cellW, row * cellH, cellW, cellH);
        }
      }
      const outPath = path.join(outDir, `real_actions_sheet_${sheetIdx + 1}.png`);
      fs.writeFileSync(outPath, sheet.toBuffer("image/png"));
      console.log(`✔ Saved visual progression contact sheet -> ${outPath}`);
    }
  }

  console.log("✔ ALL REAL-ACTION KINEMATIC ANIMATION TESTS PASSED!");
}

main().catch((err) => {
  console.error("REAL-ACTION TEST FAILED:", err);
  process.exit(1);
});
