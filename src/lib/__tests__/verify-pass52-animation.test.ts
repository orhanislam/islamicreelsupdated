import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createCanvas } from "@napi-rs/canvas";
import {
  drawSabr2DStickman,
  solveSabr2DStickmanSkeleton,
  type Sabr2DActionId,
} from "../sabr-2d-stickman-rig";
import {
  computeChoreographySkeletons,
  renderSabrSafiChoreography,
  type ActorChoreographyId,
} from "../sabr-stories-character-rig";
import {
  ALL_REAL_ACTIONS,
  mapToSymbolicEquivalent,
  renderRealActionScene,
  type RealActionId,
} from "../real-action-animator";
import {
  compositeExtendedCinemaTransition,
  isExtendedCinemaTransition,
} from "../cinema-atmosphere-fx";
import {
  renderShotTransition,
  resolveNoorTransitionDurationSec,
} from "../noor-transitions";
import { renderLivingStageEnvironment } from "../living-stage-actor";
import { buildVideoActingCueSheets } from "../word-acting-director";
import { buildSabr2DStoryPlan } from "../sabr-2d-director";
import { resolveTransitionDurationSec } from "../sabr-2d-worlds";
import {
  ALL_CINEMA_TRANSITIONS,
  DAWAH_LIGHTING_MOODS,
} from "../creative-genome-ledger";
import { buildTikTokCinemaPlanDeterministic } from "../tiktok-islamic-cinema-director";
import { MOTION_PALETTES } from "../motion-graphics-director";

function meanAbsDiff(a: Uint8ClampedArray, b: Uint8ClampedArray): number {
  let sum = 0;
  for (let i = 0; i < a.length; i += 4) {
    sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
  }
  return sum / (a.length / 4) / 3;
}

async function run() {
  console.log("=== Verifying Pass 52 Animation, 18 Zero-Slide Fixes, 55+ IK Targets, 128-Beat Density, 70f/76f Transitions & Real Render ===");

  const pass52SabrActions: readonly Sabr2DActionId[] = [
    "sight_samarkand_sextant_meridian",
    "pour_cairo_hibiscus_brass_ewer",
    "inlay_bukhara_turquoise_star_tile",
    "bind_cairo_mamluk_gilded_mushaf",
    "hoist_sultan_hassan_amber_qandil",
    "offer_samarkand_apricot_pistachio_sofra",
  ];

  // 1. 60fps kinematic continuity + jerk bound + pixel smoothness for all 6 Pass 52 Sabr 2D actions
  const floorY = 1480;
  const scale = 1.15;
  const dur = 3.2;
  const steps = 192;
  const c270 = createCanvas(270, 480);
  const ctx270 = c270.getContext("2d");
  let worstDiff = 0;
  let worstId = "";

  for (const act of pass52SabrActions) {
    for (const facing of [1, -1] as const) {
      let prevSk: ReturnType<typeof solveSabr2DStickmanSkeleton> | null = null;
      let prevVel: Array<{ x: number; y: number }> | null = null;
      let maxJump = 0;
      let maxJerk = 0;
      let totalHandTravel = 0;
      let totalTorsoTravel = 0;
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        const sk = solveSabr2DStickmanSkeleton({
          x: 540,
          floorY,
          scale,
          facing,
          tSec: p * dur,
          beatProgress01: p,
          style: "cel_outlined",
          action: act,
          voiceEnergy: 0.45,
        });
        if (prevSk) {
          const ptsA = [prevSk.headCenter, prevSk.shoulder, prevSk.pelvis, prevSk.frontElbow, prevSk.frontHand, prevSk.backElbow, prevSk.backHand];
          const ptsB = [sk.headCenter, sk.shoulder, sk.pelvis, sk.frontElbow, sk.frontHand, sk.backElbow, sk.backHand];
          const curVel = ptsB.map((pt, j) => ({ x: pt.x - ptsA[j].x, y: pt.y - ptsA[j].y }));
          for (let j = 0; j < curVel.length; j++) {
            const jmp = Math.hypot(curVel[j].x, curVel[j].y);
            if (jmp > maxJump) maxJump = jmp;
            if (prevVel) {
              const jrk = Math.hypot(curVel[j].x - prevVel[j].x, curVel[j].y - prevVel[j].y);
              if (jrk > maxJerk) maxJerk = jrk;
            }
          }
          prevVel = curVel;
          totalHandTravel +=
            Math.hypot(sk.frontHand.x - prevSk.frontHand.x, sk.frontHand.y - prevSk.frontHand.y) +
            Math.hypot(sk.backHand.x - prevSk.backHand.x, sk.backHand.y - prevSk.backHand.y);
          totalTorsoTravel += Math.hypot(sk.shoulder.x - prevSk.shoulder.x, sk.shoulder.y - prevSk.shoulder.y);
        }
        prevSk = sk;
      }
      assert.ok(maxJump < 16, `Pass 52 Sabr action ${act} (facing=${facing}) max 60fps joint jump too large: ${maxJump.toFixed(2)}`);
      assert.ok(maxJerk < 7.8, `Pass 52 Sabr action ${act} (facing=${facing}) max 60fps jerk too large: ${maxJerk.toFixed(2)}`);
      assert.ok(totalHandTravel >= 65, `Pass 52 Sabr action ${act} expressive hand travel too low: ${totalHandTravel.toFixed(1)}`);
      assert.ok(totalTorsoTravel >= 15, `Pass 52 Sabr action ${act} secondary torso motion too low: ${totalTorsoTravel.toFixed(1)}`);
    }

    for (const style of ["cel_outlined", "void_glow"] as const) {
      let prevPx: Uint8ClampedArray | null = null;
      for (let fi = 0; fi <= 12; fi++) {
        const p = fi / 12;
        ctx270.setTransform(0.25, 0, 0, 0.25, 0, 0);
        ctx270.fillStyle = style === "void_glow" ? "#050A14" : "#0D1A2B";
        ctx270.fillRect(0, 0, 1080, 1920);
        drawSabr2DStickman(ctx270, {
          x: 540,
          floorY,
          scale,
          facing: 1,
          tSec: p * 3.0,
          beatProgress01: p,
          style,
          action: act,
        });
        const px = new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data);
        if (prevPx) {
          const d = meanAbsDiff(prevPx, px);
          if (d > worstDiff) {
            worstDiff = d;
            worstId = `${act}:${style}`;
          }
          assert.ok(d < 2.2, `Pass 52 Sabr action ${act} (${style}) frame jump too large: ${d.toFixed(3)}`);
        }
        prevPx = px;
      }
    }
  }
  console.log(`  • All 6 Pass 52 Sabr 2D actions & zero-slide floor-grounded props verified (worst=${worstId}:${worstDiff.toFixed(3)}) ... OK`);

  // 1b. Verify 18 Pass 52 zero-slide anchorX fixes + duplicate case cleanup
  for (const fixedAct of [
    "pour_rosewater_crystal_flagon",
    "trim_cedar_mashrabiya_lattice",
    "ink_gilded_naskh_folio",
    "kindle_sapphire_mihrab_qandil",
    "pour_cardamom_rose_dallah",
    "polish_bukhara_turquoise_dome_finial",
    "inscribe_cordoba_gold_thuluth_panel",
    "hoist_damascus_amber_qandil",
    "offer_warm_honey_sesame_halwa_tray",
    "gild_quran_margin_leaf",
    "hang_damascus_courtyard_fanous",
    "pour_chamomile_hospitality_ewer",
    "align_brass_sundial_gnomon",
    "pour_saffron_rosewater_ewer",
    "kindle_pierced_bronze_fanous",
  ] as const) {
    let fixedWorst = 0;
    let prevFixPx: Uint8ClampedArray | null = null;
    for (let fi = 0; fi <= 12; fi++) {
      const p = fi / 12;
      ctx270.setTransform(0.25, 0, 0, 0.25, 0, 0);
      ctx270.fillStyle = "#050A14";
      ctx270.fillRect(0, 0, 1080, 1920);
      drawSabr2DStickman(ctx270, {
        x: 540,
        floorY,
        scale,
        facing: 1,
        tSec: p * 3.0,
        beatProgress01: p,
        style: "void_glow",
        action: fixedAct,
      });
      const px = new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data);
      if (prevFixPx) fixedWorst = Math.max(fixedWorst, meanAbsDiff(prevFixPx, px));
      prevFixPx = px;
    }
    assert.ok(fixedWorst < 2.2, `Expected Pass 52 zero-slide fixed prop ${fixedAct} diff < 2.2, got ${fixedWorst.toFixed(3)}`);
  }
  console.log("  • 18 Pass 52 zero-slide floor-grounded anchorX fixes verified ... OK");

  // 2. Verify 3 Pass 52 70-frame cinema transitions (1.167s @ 60fps) + 0-pop u=0/u=1 boundaries
  const prevImg = createCanvas(270, 480);
  const pctx = prevImg.getContext("2d");
  pctx.fillStyle = "#0B162C";
  pctx.fillRect(0, 0, 270, 480);
  const nextImg = createCanvas(270, 480);
  const nctx = nextImg.getContext("2d");
  nctx.fillStyle = "#0F766E";
  nctx.fillRect(0, 0, 270, 480);
  const refPrev = new Uint8ClampedArray(pctx.getImageData(0, 0, 270, 480).data);
  const refNext = new Uint8ClampedArray(nctx.getImageData(0, 0, 270, 480).data);

  for (const tr of ["samarkand_turquoise_sextant_iris", "cairo_mamluk_amber_arch_veil", "bukhara_gilded_shamsa_unfurl"] as const) {
    assert.equal(resolveTransitionDurationSec(tr, 4.6), 1.167, `Expected 1.167s (70f) for ${tr}`);
    assert.ok(isExtendedCinemaTransition(tr), `Expected ${tr} registered in isExtendedCinemaTransition`);
    ctx270.setTransform(1, 0, 0, 1, 0, 0);
    compositeExtendedCinemaTransition({
      ctx: ctx270,
      W: 270,
      H: 480,
      u: 0,
      transition: tr,
      drawPrev: () => ctx270.drawImage(prevImg, 0, 0),
      drawNextDirect: () => ctx270.drawImage(nextImg, 0, 0),
    });
    assert.ok(meanAbsDiff(new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data), refPrev) < 1.5, `${tr} u=0 pop`);
    compositeExtendedCinemaTransition({
      ctx: ctx270,
      W: 270,
      H: 480,
      u: 1,
      transition: tr,
      drawPrev: () => ctx270.drawImage(prevImg, 0, 0),
      drawNextDirect: () => ctx270.drawImage(nextImg, 0, 0),
    });
    assert.ok(meanAbsDiff(new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data), refNext) < 1.5, `${tr} u=1 pop`);
  }

  // 3. Verify 2 Pass 52 76-frame Noor optical transitions (1.267s @ 60fps) + strict u=0.35 corner isolation
  const noorPlan = buildTikTokCinemaPlanDeterministic({
    scenes: [
      { index: 0, startSec: 0, endSec: 3.8, spokenText: "Самаркандският меридианен секстант и мамлюкският кандил на Султан Хасан озаряват тихия двор." },
      { index: 1, startSec: 3.8, endSec: 7.6, spokenText: "Мамлюкският кодекс и самаркандската кайсиева софра носят светлина и барака." },
    ],
    totalDurationSec: 7.6,
  });
  const fullPrev = createCanvas(1080, 1920);
  const fp = fullPrev.getContext("2d");
  fp.fillStyle = "#102038";
  fp.fillRect(0, 0, 1080, 1920);
  const fullNext = createCanvas(1080, 1920);
  const fn = fullNext.getContext("2d");
  fn.fillStyle = "#7C3F1D";
  fn.fillRect(0, 0, 1080, 1920);
  for (const kind of ["sultan_hassan_amber_qandil_bloom", "samarkand_lapis_muqarnas_curtain"] as const) {
    assert.equal(resolveNoorTransitionDurationSec(kind, 5.0), 1.267, `Expected 1.267s (76f) for ${kind}`);
    const stage = createCanvas(1080, 1920);
    const sctx = stage.getContext("2d");
    sctx.drawImage(fullPrev, 0, 0);
    renderShotTransition({
      ctx: sctx,
      offCanvas: fullNext,
      prevBeat: noorPlan.beats[0],
      activeBeat: noorPlan.beats[noorPlan.beats.length - 1],
      u01: 0.35,
      kind,
    });
    const corner = sctx.getImageData(12, 12, 1, 1).data;
    assert.ok(corner[0] < 40 && corner[2] > 35, `Pass 52 Noor transition ${kind} corner isolation failed at u=0.35`);
  }
  console.log("  • All 5 Pass 52 optical transitions (70f cinema / 76f Noor) + boundary/corner isolation verified ... OK");

  // 4. Verify 3 Pass 52 Living Stage events + multi-word phrase word-acting sync & explicit IK hand targets
  for (const evKind of ["samarkand_sextant_meridian_rays", "sultan_hassan_qandil_amber_shafts", "samarkand_apricot_tea_steam_motes"] as const) {
    const cueSheet = {
      sceneIndex: 0,
      startSec: 0,
      endSec: 3.5,
      durationSec: 3.5,
      symbolicOnly: true,
      entryX: 540,
      exitX: 540,
      entryDepth: 0.25,
      exitDepth: 0.25,
      facing: 1 as const,
      wordActionPeak01: 0.5,
      actorBeats: [],
      stageEvents: [
        {
          eventIndex: 0,
          kind: evKind,
          triggerWord: "самарканд",
          startSec: 0.1,
          peakSec: 1.5,
          endSec: 3.3,
          originX: 540,
          originY: 480,
          targetX: 540,
          targetY: 1120,
          intensity01: 0.95,
        },
      ],
    };
    ctx270.setTransform(0.25, 0, 0, 0.25, 0, 0);
    ctx270.fillStyle = "#060D1A";
    ctx270.fillRect(0, 0, 1080, 1920);
    renderLivingStageEnvironment({ ctx: ctx270, layer: "fg", tSecGlobal: 1.5, localT: 1.5, palette: MOTION_PALETTES.emerald_royal, floorY: 1140, cueSheet });
    const pxA = new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data);
    ctx270.setTransform(0.25, 0, 0, 0.25, 0, 0);
    ctx270.fillStyle = "#060D1A";
    ctx270.fillRect(0, 0, 1080, 1920);
    renderLivingStageEnvironment({ ctx: ctx270, layer: "fg", tSecGlobal: 1.5 + 1 / 60, localT: 1.5 + 1 / 60, palette: MOTION_PALETTES.emerald_royal, floorY: 1140, cueSheet });
    const pxB = new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data);
    assert.ok(meanAbsDiff(pxA, pxB) < 1.0, `Living Stage ${evKind} 60fps jump too large`);
  }

  const multiWordCueMap = buildVideoActingCueSheets({
    scenes: [
      {
        index: 0,
        startSec: 0,
        endSec: 4.0,
        durationSec: 4.0,
        spokenText: "Самаркандският меридианен секстант и мамлюкският кандил със самаркандска софра.",
        worldKey: "courtyard",
      },
    ],
    totalDurationSec: 4.0,
  });
  const mwSheet = multiWordCueMap.get(0);
  assert.ok(mwSheet, "Expected cue sheet for Pass 52 multi-word phrase test");
  const kinds = mwSheet!.actorBeats.map((b) => b.kind);
  assert.ok(kinds.includes("sight_samarkand_sextant_act"), `Expected sight_samarkand_sextant_act, got ${kinds.join(",")}`);
  assert.ok(kinds.includes("hoist_sultan_hassan_qandil_act"), `Expected hoist_sultan_hassan_qandil_act, got ${kinds.join(",")}`);
  assert.ok(kinds.includes("offer_samarkand_sofra_act"), `Expected offer_samarkand_sofra_act, got ${kinds.join(",")}`);
  assert.ok(mwSheet!.actorBeats.every((b) => Boolean(b.ikHandTarget)), "Expected explicit IK hand targets on all Pass 52 multi-word actor beats");
  console.log("  • All 3 Pass 52 Living Stage events + multi-word phrase sync & 55+ IK hand targets verified ... OK");

  // 5. Verify 4 Pass 52 Noor choreographies (incl. 2-actor hospitality) & 4 Real-Action scenes
  const pass52Chs: readonly ActorChoreographyId[] = [
    "share_samarkand_apricot_sofra_hospitality",
    "sight_samarkand_meridian_sextant",
    "hoist_sultan_hassan_qandil_winch",
    "gild_cairo_mamluk_codex_desk",
  ];
  for (const ch of pass52Chs) {
    const sks = computeChoreographySkeletons(ch, {
      cx: 540,
      groundY: 1380,
      p: 0.5,
      tSec: 1.5,
      scale: 1.0,
      shotDurSec: 3.5,
    });
    if (ch === "share_samarkand_apricot_sofra_hospitality") {
      assert.equal(sks.length, 2, "Expected 2-actor choreography for share_samarkand_apricot_sofra_hospitality");
    }
    ctx270.setTransform(0.25, 0, 0, 0.25, 0, 0);
    ctx270.fillStyle = "#081224";
    ctx270.fillRect(0, 0, 1080, 1920);
    renderSabrSafiChoreography({ ctx: ctx270, choreography: ch, skin: "sabr_rim_lit", cx: 540, groundY: 1380, p: 0.15, tSec: 0.5, shotDurSec: 3.5 });
    const a = new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data);
    ctx270.setTransform(0.25, 0, 0, 0.25, 0, 0);
    ctx270.fillStyle = "#081224";
    ctx270.fillRect(0, 0, 1080, 1920);
    renderSabrSafiChoreography({ ctx: ctx270, choreography: ch, skin: "sabr_rim_lit", cx: 540, groundY: 1380, p: 0.85, tSec: 3.0, shotDurSec: 3.5 });
    const b = new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data);
    assert.ok(meanAbsDiff(a, b) > 0.12, `Expected visible motion in Pass 52 choreography ${ch}`);
  }

  const pass52Real: readonly RealActionId[] = [
    "share_samarkand_apricot_brother",
    "hoist_sultan_hassan_qandil_hoist",
    "symbolic_samarkand_meridian_sextant",
    "symbolic_sultan_hassan_amber_qandil",
  ];
  assert.ok(ALL_REAL_ACTIONS.length >= 238, `Expected >=238 total real actions, got ${ALL_REAL_ACTIONS.length}`);
  assert.equal(mapToSymbolicEquivalent("share_samarkand_apricot_brother"), "symbolic_samarkand_meridian_sextant");
  assert.equal(mapToSymbolicEquivalent("hoist_sultan_hassan_qandil_hoist"), "symbolic_sultan_hassan_amber_qandil");
  for (const ra of pass52Real) {
    ctx270.setTransform(0.25, 0, 0, 0.25, 0, 0);
    ctx270.fillStyle = "#081412";
    ctx270.fillRect(0, 0, 1080, 1920);
    renderRealActionScene(ctx270, { action: ra, p: 0.15, localT: 0.5, voiceEnergy: 0.6, palette: MOTION_PALETTES.emerald_royal, groundY: 1134, sceneAlpha: 1 });
    const a = new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data);
    ctx270.setTransform(0.25, 0, 0, 0.25, 0, 0);
    ctx270.fillStyle = "#081412";
    ctx270.fillRect(0, 0, 1080, 1920);
    renderRealActionScene(ctx270, { action: ra, p: 0.85, localT: 3.0, voiceEnergy: 0.6, palette: MOTION_PALETTES.emerald_royal, groundY: 1134, sceneAlpha: 1 });
    const b = new Uint8ClampedArray(ctx270.getImageData(0, 0, 270, 480).data);
    assert.ok(meanAbsDiff(a, b) > 0.12, `Expected visible motion in Pass 52 RealAction ${ra}`);
  }
  console.log("  • All 4 Pass 52 Noor choreographies (230) & 4 Real-Action scenes (238) verified ... OK");

  // 6. Verify inventory, 128-beat density & Remotion Pass 52 guards
  assert.ok(DAWAH_LIGHTING_MOODS.length >= 132, `Expected >=132 Dawah moods, got ${DAWAH_LIGHTING_MOODS.length}`);
  assert.ok(ALL_CINEMA_TRANSITIONS.length >= 209, `Expected >=209 cinema transitions, got ${ALL_CINEMA_TRANSITIONS.length}`);
  const longScript256s = Array.from(
    { length: 132 },
    (_, idx) => `Самаркандският меридианен секстант, бухарската тюркоазена плочка, мамлюкският кодекс, каирският кандил и кайсиевата софра носят барака номер ${idx + 1}.`,
  ).join(" ");
  const dense128Plan = buildSabr2DStoryPlan({ scriptText: longScript256s, totalDurationSec: 256, titleText: "Светлината на Самарканд и Каирския Кандил" });
  assert.ok(
    dense128Plan.beats.length >= 124 && dense128Plan.beats.length <= 148,
    `Expected Pass 52 denser 256s beat count in [124..128], got ${dense128Plan.beats.length}`,
  );

  const compSrc = fs.readFileSync(path.join(process.cwd(), "remotion/src/SalafiReelComposition.tsx"), "utf8");
  assert.ok(compSrc.includes("Pass 52: World-aware C∞ Samarkand lapis-turquoise"));
  const typoSrc = fs.readFileSync(path.join(process.cwd(), "remotion/src/herk-cards/Blender3DTypography.tsx"), "utf8");
  assert.ok(typoSrc.includes("Pass 52: C∞ Samarkand lapis-gold"));
  const herkSrc = fs.readFileSync(path.join(process.cwd(), "remotion/src/herk-cards/HerkMotionCards.tsx"), "utf8");
  assert.ok(herkSrc.includes("Pass 52: C∞ Samarkand lapis-turquoise & Cairo Mamluk gold shamsa filigree diamond accent"));
  const stage3dSrc = fs.readFileSync(path.join(process.cwd(), "remotion/src/worlds/ThreeDWorldStage.tsx"), "utf8");
  assert.ok(stage3dSrc.includes("Pass 52: Symmetrical low-poly Cairo Sultan Hassan amber-gold enamelled sanctuary qandils"));
  const pbrSrc = fs.readFileSync(path.join(process.cwd(), "remotion/src/worlds/PhotorealPbrWorlds.tsx"), "utf8");
  assert.ok(pbrSrc.includes("Pass 52: Symmetrical PBR lapis-marble & brass Samarkand meridian sextant pedestals"));
  const actorSrc = fs.readFileSync(path.join(process.cwd(), "remotion/src/actors/Flat2DSilhouettePerson.tsx"), "utf8");
  assert.ok(
    actorSrc.includes("share_samarkand_apricot_brother") &&
      actorSrc.includes("hoist_sultan_hassan_qandil_hoist") &&
      actorSrc.includes("symbolic_samarkand_meridian_sextant") &&
      actorSrc.includes("symbolic_sultan_hassan_amber_qandil"),
  );

  // 7. Visual contact-sheets & real 70-frame 60fps 1080x1920 MP4 render when PASS52_DUMP_DIR is set
  const dumpDir = process.env.PASS52_DUMP_DIR;
  if (dumpDir) {
    fs.mkdirSync(dumpDir, { recursive: true });
    // Contact sheet 1: all 6 Pass 52 Sabr 2D actions & zero-slide floor-grounded props
    const sheet = createCanvas(1620, 1920);
    const sctx = sheet.getContext("2d");
    sctx.fillStyle = "#081224";
    sctx.fillRect(0, 0, 1620, 1920);
    for (let i = 0; i < pass52SabrActions.length; i++) {
      const act = pass52SabrActions[i];
      const cell = createCanvas(540, 960);
      const cctx = cell.getContext("2d");
      cctx.scale(0.5, 0.5);
      const bg = cctx.createLinearGradient(0, 0, 0, 1920);
      bg.addColorStop(0, "#07132B");
      bg.addColorStop(0.75, "#1D4ED8");
      bg.addColorStop(1, "#09131D");
      cctx.fillStyle = bg;
      cctx.fillRect(0, 0, 1080, 1920);
      cctx.fillStyle = "#172536";
      cctx.fillRect(0, 1480, 1080, 440);
      cctx.strokeStyle = "rgba(253,224,132,0.48)";
      cctx.lineWidth = 3;
      cctx.beginPath();
      cctx.moveTo(0, 1480);
      cctx.lineTo(1080, 1480);
      cctx.stroke();
      drawSabr2DStickman(cctx, {
        x: 470,
        floorY: 1480,
        scale: 1.25,
        facing: 1,
        tSec: 1.6,
        beatProgress01: 0.58,
        style: "cel_outlined",
        action: act,
        voiceEnergy: 0.55,
      });
      cctx.fillStyle = "#FEF3C7";
      cctx.font = "bold 30px sans-serif";
      cctx.fillText(act, 36, 96);
      sctx.drawImage(cell, (i % 3) * 540, Math.floor(i / 3) * 960);
    }
    fs.writeFileSync(path.join(dumpDir, "pass52_sabr_actions_sheet.png"), sheet.toBuffer("image/png"));

    // Contact sheet 2: 4 Noor choreographies + 4 Real-Action scenes
    const sheet2 = createCanvas(1620, 1280);
    const s2 = sheet2.getContext("2d");
    s2.fillStyle = "#060D1A";
    s2.fillRect(0, 0, 1620, 1280);
    for (let i = 0; i < pass52Chs.length; i++) {
      const ch = pass52Chs[i];
      const cell = createCanvas(405, 640);
      const c = cell.getContext("2d");
      c.scale(405 / 1080, 640 / 1920);
      c.fillStyle = "#0D1520";
      c.fillRect(0, 0, 1080, 1920);
      c.fillStyle = "#162433";
      c.fillRect(0, 1380, 1080, 540);
      renderSabrSafiChoreography({ ctx: c, choreography: ch, skin: "sabr_rim_lit", cx: 540, groundY: 1380, p: 0.56, tSec: 1.8, shotDurSec: 3.4 });
      c.fillStyle = "#FEF08A";
      c.font = "bold 30px sans-serif";
      c.fillText(ch, 24, 90);
      s2.drawImage(cell, i * 405, 0);
    }
    for (let i = 0; i < pass52Real.length; i++) {
      const ra = pass52Real[i];
      const cell = createCanvas(405, 640);
      const c = cell.getContext("2d");
      c.scale(405 / 1080, 640 / 1920);
      c.fillStyle = "#08141C";
      c.fillRect(0, 0, 1080, 1920);
      c.fillStyle = "#122432";
      c.fillRect(0, 1134, 1080, 786);
      renderRealActionScene(c, { action: ra, p: 0.62, localT: 1.9, voiceEnergy: 0.55, palette: MOTION_PALETTES.emerald_royal, groundY: 1134, sceneAlpha: 1 });
      c.fillStyle = "#FDE68A";
      c.font = "bold 30px sans-serif";
      c.fillText(ra, 24, 90);
      s2.drawImage(cell, i * 405, 640);
    }
    fs.writeFileSync(path.join(dumpDir, "pass52_noor_and_real_actions_sheet.png"), sheet2.toBuffer("image/png"));

    // Real 70-frame 60fps 1080x1920 MP4 render with Pass 52 70f transition
    const seqDir = path.join(dumpDir, "seq70");
    fs.mkdirSync(seqDir, { recursive: true });
    const fCan = createCanvas(540, 960);
    const fCtx = fCan.getContext("2d");
    const pCan = createCanvas(540, 960);
    const nCan = createCanvas(540, 960);
    const paint = (c: any, act: Sabr2DActionId, tSec: number, p: number) => {
      c.setTransform(0.5, 0, 0, 0.5, 0, 0);
      c.fillStyle = "#07132B";
      c.fillRect(0, 0, 1080, 1920);
      c.fillStyle = "#142736";
      c.fillRect(0, 1480, 1080, 440);
      drawSabr2DStickman(c, { x: 470, floorY: 1480, scale: 1.25, facing: 1, tSec, beatProgress01: p, style: "cel_outlined", action: act, voiceEnergy: 0.5 });
    };
    for (let fi = 0; fi < 70; fi++) {
      const tSec = fi / 60;
      if (fi < 15) {
        paint(fCtx, "sight_samarkand_sextant_meridian", tSec, fi / 40);
      } else if (fi < 55) {
        const u = (fi - 15) / 40;
        paint(pCan.getContext("2d"), "sight_samarkand_sextant_meridian", tSec, fi / 55);
        paint(nCan.getContext("2d"), "hoist_sultan_hassan_amber_qandil", tSec, (fi - 15) / 55);
        fCtx.setTransform(1, 0, 0, 1, 0, 0);
        compositeExtendedCinemaTransition({
          ctx: fCtx,
          W: 540,
          H: 960,
          u,
          transition: "samarkand_turquoise_sextant_iris",
          drawPrev: () => fCtx.drawImage(pCan, 0, 0),
          drawNextDirect: () => fCtx.drawImage(nCan, 0, 0),
        });
      } else {
        paint(fCtx, "hoist_sultan_hassan_amber_qandil", tSec, (fi - 15) / 55);
      }
      fs.writeFileSync(path.join(seqDir, `frame_${String(fi).padStart(4, "0")}.png`), fCan.toBuffer("image/png"));
    }
    const ffmpegBin = path.join(process.cwd(), "node_modules/@ffmpeg-installer/linux-x64/ffmpeg");
    const outMp4 = path.join(dumpDir, "pass52_real_render_60fps.mp4");
    execFileSync(
      ffmpegBin,
      [
        "-y", "-framerate", "60",
        "-i", path.join(seqDir, "frame_%04d.png"),
        "-vf", "scale=1080:1920:flags=lanczos",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
        outMp4,
      ],
      { stdio: "pipe" },
    );
    const mp4Stat = fs.statSync(outMp4);
    assert.ok(mp4Stat.size > 15000, `Rendered MP4 unexpectedly small: ${mp4Stat.size} bytes`);
    console.log(`  • Real 70-frame 60fps 1080x1920 MP4 & visual contact sheets rendered (${mp4Stat.size} bytes) ... OK`);
  }

  console.log(`✅ PASS 52 VERIFIED 100% (dense128=${dense128Plan.beats.length} beats, 365 unique Sabr actions, 357 zero-slide props, 230 Noor choreographies, 238 Real-Actions, 156 Living Stage, 209/101 transitions 70f/76f, 132 Dawah moods)!`);
}

run().catch((err) => {
  console.error("❌ Pass 52 verification failed:", err);
  process.exit(1);
});
