import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import {
  compileSabrLiveCode,
  generateSabr2DLiveAnimations,
  verifySabrLiveBeatFn,
} from "../sabr-2d-live-codegen";
import {
  compileNurPazarLiveShotCode,
  generateNurPazarLiveStoryScenes,
  verifyNurPazarLiveShotFn,
  type NurLiveShotSpec,
} from "../nur-pazar-live-codegen";
import type { Sabr2DBeatPlan, Sabr2DStoryPlan } from "../sabr-2d-worlds";

async function main() {
  console.log("=== Verifying 100% Live Unrecorded 2D Rendering & Closed-Loop Salafi Halal Inspector ===");

  // -------------------------------------------------------------------------
  // 1. Verify 100% Live Parametric 2-Bone IK Acting (api.poseActor & api.poseHero — ZERO canned actions!)
  //    + Verify Pixel Face-Blankness Guard blocks dark eyes painted onto a faceless head in <1ms!
  // -------------------------------------------------------------------------
  const testBeat: Sabr2DBeatPlan = {
    beatIndex: 0,
    startSec: 0,
    endSec: 3.4,
    spokenText: "Вярващият подава ръка с доброта и носи светлина по пътя си.",
    worldId: "sabr_mosque_courtyard",
    renderStyle: "cel_outlined",
    action: "stand_humble",
    prop: "none",
    kufiColor: "emerald",
    cameraMove: "hero_medium_focus",
    transition: "cut",
    weather: "glow_motes",
  };

  const cleanLivePoseCode = `
    const u = api.easeInOut(p);
    api.camera(api.lerp(1.16, 1.26, u), api.lerp(-18, 18, p), -65, 0);
    api.sky("#0D1B2E", "#1E3B5A", "#3D5F7A", "#F4C96A", 1340);
    api.stars(45, 5, 900, 0.85);
    api.horizon("hills", 1260, "#152B3D", "#E9C46A", 3);
    api.ground(1320, "#182E3E", "#E9C46A", "stone_courtyard", 0.8);
    api.courtyardArcade(1320, 4, "#1F3652", "#E9C46A", "#FFE39C");
    const seated = api.poseActor(645, 1465, 1.08, {
      locomotion: "sit",
      seatHeight: 48,
      torsoLean: 0.16,
      headTilt: 0.18,
      frontHand: { dx: 32, dy: 28 },
    }, { facing: -1, garmentColor: "emerald", kufiColor: "teal" });
    const hero = api.poseActor(445, 1465, 1.12, {
      locomotion: "walk",
      walk: { startX: 365, endX: 495, stepHz: 1.82 },
      torsoLean: 0.08,
      headTilt: 0.10,
      frontHand: seated ? { worldX: seated.shoulder.x - 6, worldY: seated.shoulder.y + 4 } : { dx: 54, dy: -12 },
    }, { facing: 1, garmentColor: "ivory", kufiColor: "gold" });
    if (hero) {
      api.glow(hero.frontHand.x, hero.frontHand.y, 44, "#FFE39C", 0.35 + api.pulse * 0.15);
    }
    api.foreground("arch_frame", "#080E1A", "#E9C46A");
    api.particles("golden_sparks", 26, "#FFE39C", 540, 1580);
  `;

  const cleanCompiled = await compileSabrLiveCode(cleanLivePoseCode, {
    allowActor: true,
    beatSeed: 101,
  });
  assert.ok(cleanCompiled.fn, `Clean live poseActor code failed to compile: ${cleanCompiled.reason}`);
  const cleanVerify = await verifySabrLiveBeatFn(cleanCompiled.fn!, testBeat);
  assert.equal(cleanVerify.ok, true, `Clean live poseActor verification failed: ${cleanVerify.reason}`);
  console.log("  • 1/5: 100% Live Parametric 2-Bone IK poseActor (2 brothers + 0.000px walk + world hand target) ... OK");

  // Deliberately paint 2 dark dots onto hero.head (without using forbidden words like 'eye'!)
  // -> Pixel Face-Blankness Guard MUST catch it deterministically!
  const sneakyDrawnDotsOnHeadCode = `
    const u = api.easeInOut(p);
    api.camera(api.lerp(1.04, 1.12, u), 0, 0, 0);
    api.sky("#0D1B2E", "#1E3B5A", "#3D5F7A", "#F4C96A", 1340);
    api.ground(1320, "#182E3E", "#E9C46A", "stone_courtyard", 0.8);
    const rig = api.poseActor(520, 1465, 1.18, {
      locomotion: "stand",
      frontHand: { dx: 48, dy: -20 },
    }, { garmentColor: "ivory", kufiColor: "gold" });
    if (rig) {
      api.inkShape(() => {
        ctx.arc(rig.head.x - 6, rig.head.y + 4, 4.5, 0, 6.28);
        ctx.arc(rig.head.x + 8, rig.head.y + 4, 4.5, 0, 6.28);
      }, "#101218", 2);
    }
  `;
  const sneakyComp = await compileSabrLiveCode(sneakyDrawnDotsOnHeadCode, {
    allowActor: true,
    beatSeed: 102,
  });
  assert.ok(sneakyComp.fn, "Sneaky code should compile to test pixel head guard");
  const sneakyVer = await verifySabrLiveBeatFn(sneakyComp.fn!, testBeat);
  assert.equal(sneakyVer.ok, false, "Pixel Face-Blankness Guard MUST block dark marks drawn on faceless head!");
  assert.equal(sneakyVer.salafiViolation?.source, "pixel_head_guard");
  assert.equal(sneakyVer.salafiViolation?.haramCategory, "facial_or_anatomical_taswir");
  console.log("  • 2/5: Deterministic Pixel Face-Blankness Guard blocks dark marks drawn on faceless head (<1ms) ... OK");

  // -------------------------------------------------------------------------
  // 2. Multi-Round Closed-Loop Salafi Repair & Re-Test in Da'wah Sabr 2D
  //    (Injects Prophet actor + tasbih + drawn face marks + Vision Inspector flag -> fixes all -> 0 haram!)
  // -------------------------------------------------------------------------
  const dawahBeats: Sabr2DBeatPlan[] = [
    {
      ...testBeat,
      beatIndex: 0,
      startSec: 0,
      endSec: 3.2,
      spokenText: "Пратеникът на Аллах, мир да бъде с него, ни учи на търпение и искреност.",
      action: "symbolic_only",
    },
    {
      ...testBeat,
      beatIndex: 1,
      startSec: 3.2,
      endSec: 6.4,
      spokenText: "В тишината на двора вярващият измива ръцете си с чиста вода.",
    },
    {
      ...testBeat,
      beatIndex: 2,
      startSec: 6.4,
      endSec: 9.6,
      spokenText: "Всяка добра постъпка озарява пътя като топъл фенер в нощта.",
    },
  ];
  const dawahPlan: Sabr2DStoryPlan = {
    version: "sabr_2d_v1",
    totalDurationSec: 9.6,
    primaryTheme: "salafi_loop_test",
    beats: dawahBeats,
  };

  // Round 1 initial codes contain deliberate Salafi violations on ALL 3 beats:
  // - Beat 0 (Prophet ﷺ beat): illegally calls api.poseActor!
  // - Beat 1: illegally declares tasbih prayer beads!
  // - Beat 2: clean JS code, but our Vision Inspector mock flags a visual magic-lamp shape in Round 1!
  const initialDawahCodes = new Map<number, string>([
    [
      0,
      `
      api.camera(api.lerp(1.0, 1.08, p), 0, 0, 0);
      api.sky("#0F172A", "#1E3A5F", "#3B5978", "#F4C96A", 1320);
      api.ground(1300, "#15253B", "#F4C96A", "marble_tiles", 0.8);
      api.poseActor(520, 1460, 1.1, { locomotion: "stand" });
      `,
    ],
    [
      1,
      `
      const tasbih = 33;
      api.camera(api.lerp(1.0, 1.08, p), 0, 0, 0);
      api.sky("#0E1D24", "#1C3F47", "#38605E", "#F4C96A", 1320);
      api.ground(1300, "#173234", "#F4C96A", "stone_courtyard", 0.8);
      `,
    ],
    [
      2,
      `
      const u = api.easeInOut(p);
      api.camera(api.lerp(1.05, 1.15, u), api.lerp(-22, 22, p), -30, 0);
      api.sky("#141229", "#2E2952", "#58466C", "#F6C868", 1310);
      api.stars(50, 9, 920, 0.85);
      api.horizon("dunes", 1240, "#1E1B38", "#F6C868", 5);
      api.ground(1290, "#1B1932", "#F6C868", "desert_sand", 0.8);
      api.pathway(540, 540, 1780, 1290, 360, 64, "#D7B46A", 0.7);
      const rig = api.poseActor(490, 1470, 1.12, {
        locomotion: "walk",
        walk: { startX: 340, endX: 620, stepHz: 1.8 },
        frontHand: { dx: 46, dy: -26 },
      }, { garmentColor: "sand", kufiColor: "gold" });
      if (rig) api.glow(rig.frontHand.x, rig.frontHand.y, 64, "#FFE299", 0.45);
      api.foreground("desert_rocks", "#0A0915", "#F6C868");
      api.particles("rising_motes", 26, "#FFE299", 540, 1600);
      `,
    ],
  ]);

  let visionFlaggedBeat2Once = false;
  const dawahResult = await generateSabr2DLiveAnimations({
    plan: dawahPlan,
    scriptText: dawahBeats.map((b) => b.spokenText).join(" "),
    titleText: "Търпение и чиста вяра",
    videoNonce: 424242,
    maxSalafiRepairRounds: 4,
    customInitialCodeByBeat: initialDawahCodes,
    customVisionInspector: async ({ round, beats }) => {
      if (round === 1 && !visionFlaggedBeat2Once && beats.some((b) => b.beatIndex === 2)) {
        visionFlaggedBeat2Once = true;
        return {
          allHalal: false,
          violations: [
            {
              beatIndex: 2,
              haramCategory: "shirk_magic_or_non_islamic",
              violationBg: "Светещият съд до ръката напомня на лампа на Аладин.",
              fixInstructionEn: "Replace with a clean vertical architectural hangingLantern.",
            },
          ],
          summaryBg: "Кръг 1: Открита 1 визуална забележка в сцена #2.",
        };
      }
      return {
        allHalal: true,
        violations: [],
        summaryBg: `Кръг ${round}: 0 харам елемента — всички рендирани кадри са 100% Салафи Халал.`,
      };
    },
    customRepairCoder: async ({ round, items }) => {
      const out = new Map<number, string>();
      for (const it of items) {
        if (it.beat.beatIndex === 0) {
          // Repaired Beat 0: Pure majestic inanimate mosque courtyard & light shafts (ZERO humans on Prophet beat!)
          out.set(
            0,
            `
            const u = api.easeInOut(p);
            api.camera(api.lerp(0.99, 1.09, u), api.lerp(-24, 24, p), 0, 0);
            api.sky("#0B162B", "#1C3557", "#3A5A78", "#F5C96A", 1310);
            api.stars(55, 3, 920, 0.88);
            api.celestial("crescent", 940, 300, 44, 0.95);
            api.horizon("mosque_skyline", 1240, "#11223B", "#F5C96A", 2);
            api.ground(1290, "#142640", "#F5C96A", "marble_tiles", 0.8);
            api.courtyardArcade(1295, 4, "#1C3352", "#F5C96A", "#FFE49E");
            api.lightShafts(540, 300, 520, 1100, 4, "#FFE49E", 0.24);
            api.foreground("arch_frame", "#070D18", "#F5C96A");
            api.particles("rising_motes", 28, "#FFE49E", 520, 1600);
            `,
          );
        } else if (it.beat.beatIndex === 1) {
          if (round === 1) {
            // In Round 1 repair, test a second failure (drawn dark dot on head) to prove Round 2->3 multi-step repair!
            out.set(
              1,
              `
              const u = api.easeInOut(p);
              api.camera(api.lerp(1.20, 1.30, u), 0, -70, 0);
              api.sky("#0B2027", "#19434B", "#346868", "#F2C66D", 1330);
              api.horizon("cypress_garden", 1250, "#112D30", "#F2C66D", 6);
              api.ground(1310, "#153336", "#F2C66D", "stone_courtyard", 0.8);
              api.fountain(580, 1470, 1.08, 0.85);
              const rig = api.poseActor(430, 1470, 1.14, {
                locomotion: "stand",
                crouch: 0.18,
                torsoLean: 0.22,
                frontHand: { worldX: 548, worldY: 1345 },
              }, { garmentColor: "ivory", kufiColor: "emerald" });
              if (rig) {
                api.inkShape(() => { ctx.arc(rig.head.x + 4, rig.head.y + 3, 5, 0, 6.28); }, "#111115", 2);
              }
              api.foreground("olive_branches", "#081416", "#F2C66D");
              `,
            );
          } else {
            // Round 2 repair: 100% clean faceless Wudu at shadirvan fountain!
            out.set(
              1,
              `
              const u = api.easeInOut(p);
              api.camera(api.lerp(1.22, 1.32, u), api.lerp(-14, 14, p), -75, 0);
              api.sky("#0B2027", "#19434B", "#346868", "#F2C66D", 1330);
              api.horizon("cypress_garden", 1250, "#112D30", "#F2C66D", 6);
              api.ground(1310, "#153336", "#F2C66D", "stone_courtyard", 0.8);
              api.fountain(590, 1475, 1.10, 0.85 + 0.15 * u);
              const wash = api.sin(t * 6.0) * 8;
              const rig = api.poseActor(425, 1475, 1.14, {
                locomotion: "stand",
                crouch: 0.16,
                torsoLean: 0.24,
                headTilt: 0.26,
                frontHand: { worldX: 540 + wash, worldY: 1350 },
                backHand: { worldX: 532 - wash, worldY: 1356 },
              }, { garmentColor: "ivory", kufiColor: "emerald" });
              if (rig) {
                api.particles("golden_sparks", 24, "#CBEFFF", 900, 1520);
              }
              api.foreground("olive_branches", "#081416", "#F2C66D");
              `,
            );
          }
        } else if (it.beat.beatIndex === 2) {
          // Repaired Beat 2: Clean architectural hanging lantern + zero-slip desert walk
          out.set(
            2,
            `
            const u = api.easeInOut(p);
            api.camera(api.lerp(1.06, 1.16, u), api.lerp(-24, 24, p), -25, 0);
            api.sky("#141229", "#2E2952", "#58466C", "#F6C868", 1310);
            api.stars(52, 9, 920, 0.85);
            api.horizon("dunes", 1240, "#1E1B38", "#F6C868", 5);
            api.ground(1290, "#1B1932", "#F6C868", "desert_sand", 0.8);
            api.pathway(540, 540, 1780, 1290, 360, 64, "#D7B46A", 0.75);
            api.hangingLantern(955, 0, 250, 1.05, 0.06);
            api.poseActor(490, 1470, 1.12, {
              locomotion: "walk",
              walk: { startX: 330, endX: 635, stepHz: 1.82 },
              torsoLean: 0.07,
              frontHand: { dx: 38, dy: 12 },
            }, { garmentColor: "sand", kufiColor: "gold" });
            api.foreground("desert_rocks", "#0A0915", "#F6C868");
            api.particles("rising_motes", 26, "#FFE299", 540, 1600);
            `,
          );
        }
      }
      return out;
    },
  });

  assert.equal(dawahResult.salafiReport.certifiedHalal, true, "Da'wah Salafi report must certify 100% Halal");
  assert.equal(dawahResult.salafiReport.finalHaramCount, 0, "Da'wah finalHaramCount must be 0");
  assert.equal(dawahResult.liveCodedCount, 3, "All 3 Da'wah beats must be 100% live-coded");
  assert.equal(dawahResult.repairedCount, 3, "All 3 initially flawed Da'wah beats must be repaired & re-verified");
  assert.equal(dawahResult.salafiReport.roundsExecuted, 3, "Expected 3 iterative inspection & repair rounds");
  assert.ok(
    dawahResult.salafiReport.totalViolationsCaughtAndFixed >= 4,
    `Expected >=4 violations caught & fixed across rounds, got ${dawahResult.salafiReport.totalViolationsCaughtAndFixed}`,
  );
  console.log(
    `  • 3/5: Da'wah Sabr 2D Multi-Round Salafi Repair Loop (${dawahResult.salafiReport.roundsExecuted} rounds, ${dawahResult.salafiReport.totalViolationsCaughtAndFixed} violations fixed -> 0 haram!) ... OK`,
  );

  // -------------------------------------------------------------------------
  // 3. Multi-Round Closed-Loop Salafi Repair & Re-Test in Store Commercial 2D Ads
  //    (Injects Mosque/Religion-in-commerce + Guitar/Music -> repairs & re-tests -> 0 haram!)
  // -------------------------------------------------------------------------
  const storeShots: NurLiveShotSpec[] = [
    {
      shotIndex: 0,
      startSec: 0,
      endSec: 3.0,
      spokenTextBg: "Знаеш ли онзи момент сутрин, когато бързаш за среща с чист аромат?",
    },
    {
      shotIndex: 1,
      startSec: 3.0,
      endSec: 6.0,
      spokenTextBg: "Шест милилитра чисто парфюмно масло в джоба остава с теб през целия ден.",
    },
  ];

  const badInitialStoreCodes = new Map<number, string>([
    [
      0,
      `
      api.camera(1.04, 540, 1160, 1160);
      api.backdrop("sunny_boulevard_walk", p * 280);
      const mosqueNote = "джамия";
      api.poseHero(440, 1495, 1.28, { locomotion: "walk" });
      `,
    ],
    [
      1,
      `
      api.camera(2.12, 485, 1145, 1360);
      api.backdrop("hallway_mirror_morning", 0);
      const guitar = 1;
      api.poseHero(455, 1495, 1.28, { locomotion: "stand" });
      `,
    ],
  ]);

  const storeResult = await generateNurPazarLiveStoryScenes({
    campaignLabelBg: "Al-Rehab Choco Musk (10 €)",
    productSummaryBg: "Al-Rehab Choco Musk 6 ml рол-он без алкохол (10.00 €)",
    shots: storeShots,
    primaryOutfitId: "espresso_gold",
    hasKufi: false,
    seedNonce: 777111,
    maxSalafiRepairRounds: 4,
    customInitialCodeByShot: badInitialStoreCodes,
    customVisionInspector: async ({ round }) => ({
      allHalal: true,
      violations: [],
      summaryBg: `Кръг ${round}: 100% чисти търговски кадри без религия и без харам елементи.`,
    }),
    customRepairCoder: async ({ items }) => {
      const out = new Map<number, string>();
      for (const it of items) {
        if (it.shot.shotIndex === 0) {
          out.set(
            0,
            `
            const u = api.easeInOut(p);
            api.camera(api.lerp(1.04, 1.12, u), 540, 1165, 1185);
            api.backdrop("sunny_boulevard_walk", p * 340);
            const hero = api.poseHero(445, 1495, 1.28, {
              locomotion: "walk",
              walk: { startX: 395, endX: 465, stepHz: 1.88 },
              torsoLean: 0.07,
              frontHand: { dx: 34, dy: -28 },
            }, { outfitId: "espresso_gold", hasKufi: false });
            api.shoppingBag(hero.backHand.x, hero.backHand.y + 4, 0.95, api.sin(t * 5.4) * 0.08);
            api.comicBadge(hero.head.x + 70, hero.head.y - 94, "08:45 Ч. • СУТРЕШЕН МАРАТОН", api.easeOutBack(api.clamp01(p * 3)), "cream_warm");
            `,
          );
        } else {
          out.set(
            1,
            `
            const u = api.easeInOut(p);
            api.camera(api.lerp(2.10, 2.24, u), 485, 1145, 1360);
            api.backdrop("hallway_mirror_morning", 0);
            const glide = api.sin(t * 5.0) * 9;
            const hero = api.poseHero(455, 1495, 1.28, {
              locomotion: "stand",
              torsoLean: 0.08,
              headTilt: 0.20,
              backHand: { dx: 42, dy: -16 },
              frontHand: { dx: 48 + glide * 0.3, dy: -26 + glide * 0.2 },
            }, { outfitId: "espresso_gold", hasKufi: false });
            api.rollOnBottle(hero.frontHand.x + 5, hero.frontHand.y - 10, 1.28, 0.24);
            api.aromaMotes(hero.shoulder.x + 12, hero.shoulder.y - 12, 1, 7);
            api.comicBadge(hero.head.x + 36, hero.head.y - 94, "6 ML РОЛ-ОН • 0% СПИРТ", api.easeOutBack(api.clamp01(p * 3)), "gold_dark");
            `,
          );
        }
      }
      return out;
    },
  });

  assert.equal(storeResult.salafiReport.certifiedHalal, true);
  assert.equal(storeResult.salafiReport.finalHaramCount, 0);
  assert.equal(storeResult.liveCodedCount, 2);
  assert.equal(storeResult.repairedCount, 2);
  assert.equal(storeResult.salafiReport.roundsExecuted, 2);

  // Also verify compile+verify directly on repaired store shot
  const repStoreCode = storeResult.verifiedCodeByShot.get(1)!;
  const repStoreComp = await compileNurPazarLiveShotCode(repStoreCode, {
    shotIndex: 1,
    spokenTextBg: storeShots[1].spokenTextBg,
    shotDurationSec: 3.0,
    shotSeed: 55,
    defaultOutfitId: "espresso_gold",
    defaultHasKufi: false,
  });
  assert.ok(repStoreComp.fn);
  const repStoreVer = await verifyNurPazarLiveShotFn(repStoreComp.fn!, storeShots[1]);
  assert.equal(repStoreVer.ok, true);
  console.log(
    `  • 4/5: Nur Pazar Store 2D Multi-Round Salafi Repair Loop (${storeResult.salafiReport.roundsExecuted} rounds, ${storeResult.salafiReport.totalViolationsCaughtAndFixed} violations fixed -> 0 haram!) ... OK`,
  );

  // -------------------------------------------------------------------------
  // 4. Render 6-tile QA Contact Sheet PNG of 100% Live Unrecorded & Salafi-Certified Scenes
  // -------------------------------------------------------------------------
  const tileW = 340;
  const tileH = 604;
  const sheet = createCanvas(tileW * 3 + 32, tileH * 2 + 84);
  const sctx = sheet.getContext("2d");
  sctx.fillStyle = "#0D111A";
  sctx.fillRect(0, 0, sheet.width, sheet.height);

  const stage = createCanvas(1080, 1920);
  const stCtx = stage.getContext("2d");

  const tiles: Array<{ label: string; render: () => void }> = [
    {
      label: "Da'wah #0: Repaired Prophet Beat (0 Humans!)",
      render: () => dawahResult.compiledScenes.get(0)!(stCtx, 0.55, 1.8, 0.6, dawahBeats[0], 0.5),
    },
    {
      label: "Da'wah #1: Live Wudu IK (Repaired Face+Tasbih)",
      render: () => dawahResult.compiledScenes.get(1)!(stCtx, 0.55, 4.9, 0.6, dawahBeats[1], 0.5),
    },
    {
      label: "Da'wah #2: Live 2-Brother Walk + Shoulder IK",
      render: () => cleanCompiled.fn!(stCtx, 0.62, 2.1, 0.6, testBeat, 0.5),
    },
    {
      label: "Store #0: Live Tracking Walk (Repaired 0% Mosque)",
      render: () => storeResult.compiledShots.get(0)!(stCtx, 0.55, 1.6, 0.6, "DejaVu Sans"),
    },
    {
      label: "Store #1: Live 2.2x Wrist Close-Up (Repaired 0% Music)",
      render: () => storeResult.compiledShots.get(1)!(stCtx, 0.55, 4.6, 0.6, "DejaVu Sans"),
    },
    {
      label: "Da'wah #3: Vision-Repaired Lantern Desert Walk",
      render: () => dawahResult.compiledScenes.get(2)!(stCtx, 0.58, 8.2, 0.6, dawahBeats[2], 0.5),
    },
  ];

  for (let i = 0; i < tiles.length; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const ox = 8 + col * (tileW + 8);
    const oy = 8 + row * (tileH + 38);
    stCtx.clearRect(0, 0, 1080, 1920);
    tiles[i].render();
    sctx.fillStyle = "#E6ECF8";
    sctx.font = "bold 14px sans-serif";
    sctx.fillText(tiles[i].label, ox + 4, oy + 18);
    sctx.drawImage(stage, 0, 0, 1080, 1920, ox, oy + 24, tileW, tileH);
  }

  const outPng = path.join(os.tmpdir(), "qa_live_salafi_inspector_sheet.png");
  await fs.writeFile(outPng, await sheet.encode("png"));
  console.log(`  • 5/5: Visual QA sheet saved to ${outPng} ... OK`);
  console.log("\n✅ ALL LIVE UNRECORDED 2D RENDERING & SALAFI HALAL INSPECTOR SELF-REPAIR CHECKS PASSED!");
}

main().catch((err) => {
  console.error("❌ Live Salafi Inspector test failed:", err);
  process.exit(1);
});
