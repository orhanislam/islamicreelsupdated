/**
 * Offline regression suite for Audit Package C (2D/3D rigs, VM live codegen sandbox,
 * living worlds, real-action-animator, sabr-motion-engine, and Nur Pazar 2D cinema).
 *
 * ZERO external API calls.
 */
import assert from "node:assert/strict";
import { createCanvas } from "@napi-rs/canvas";
import { compileSabrLiveCode } from "../sabr-2d-live-codegen";
import { compileNurPazarLiveShotCode, resolveNurComicBadgePlacement } from "../nur-pazar-live-codegen";
import {
  solveSabr2DStickmanSkeleton,
  drawSabr2DLiveKinematicActor,
  drawSabr2DPrayerRow,
} from "../sabr-2d-stickman-rig";
import { drawNurLiveKinematicHero } from "../nur-pazar-2d-cinema";
import { renderSabr2DWorldFrame, type Sabr2DStoryPlan } from "../sabr-2d-worlds";
import {
  mapToSymbolicEquivalent,
  computeSkeleton,
  evaluateActingCueSheetAt,
  POSE_STAND_IDLE,
  POSE_SUJOOD,
} from "../real-action-animator";
import { sampleLocomotion, plantWalkFeet } from "../sabr-motion-engine";

async function runTests() {
  // ---------------------------------------------------------------------------
  // 1. VM Sandbox Hardening (Sabr & Nur Pazar) + Native Gradient Unwrapping + Save Unwind
  // ---------------------------------------------------------------------------
  {
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");

    // 1a. Sabr live code: host constructor escape via api/ctx/gradient/Math MUST be blocked, while Math.sin/cos/PI work cleanly
    const sabrCompiled = await compileSabrLiveCode(
      `
      const c1 = api.lerp["const" + "ructor"];
      const c2 = ctx["const" + "ructor"];
      const grad = ctx.createLinearGradient(0, 0, 0, 200);
      const c3 = grad["const" + "ructor"];
      const c4 = Math["const" + "ructor"];
      const c5 = Math.cos["const" + "ructor"];
      const protoApi = Object.getPrototypeOf(api);
      const protoMath = Object.getPrototypeOf(Math);
      const protoCos = Object.getPrototypeOf(Math.cos);
      if (c1 || c2 || c3 || c4 || c5 || protoApi !== null || protoMath !== null || protoCos !== null) {
        throw new Error("SANDBOX_ESCAPE_EXPOSED:" + [Boolean(c1), Boolean(c2), Boolean(c3), Boolean(c4), Boolean(c5), String(protoApi), String(protoMath), String(protoCos)].join(","));
      }
      const { cos, sin, PI } = Math;
      const trigCheck = Math.abs(Math.cos(0) - 1) + Math.abs(Math.sin(PI / 2) - 1) + Math.abs(cos(PI) + 1) + Math.abs(sin(0));
      if (trigCheck > 1e-6) {
        throw new Error("MATH_PROXY_BROKEN:" + trigCheck);
      }
      // Verify native @napi-rs/canvas gradient works through proxy unwrapping
      grad.addColorStop(0, "#102030");
      grad.addColorStop(1, "#304050");
      ctx.save();
      ctx.save(); // intentionally leaked twice!
      ctx.translate(42, 42);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1920);
      `,
      { allowActor: true, allowBirthTopic: false, beatSeed: 7 },
    );
    assert.ok(sabrCompiled.fn, `Sabr live code failed to compile: ${sabrCompiled.reason}`);

    const dummyBeat: any = {
      beatIndex: 0,
      startSec: 0,
      endSec: 3.0,
      spokenText: "Търпение",
      worldId: "void_golden_horizon",
      style: "cel_outlined",
      action: "stand_humble",
      prop: "none",
      kufiColor: "gold",
      camera: "slow_push",
      transition: "cut",
    };

    const beforeTransform = ctx.getTransform();
    sabrCompiled.fn(ctx as any, 0.5, 1.0, 0.2, dummyBeat, 0.1);
    const afterTransform = ctx.getTransform();
    assert.equal(afterTransform.e, beforeTransform.e, "Leaked ctx.save() + translate must be unwound in Sabr sandbox");
    assert.equal(afterTransform.f, beforeTransform.f, "Leaked ctx.save() + translate Y must be unwound in Sabr sandbox");

    // 1b. Nur Pazar live code: same sandbox escape checks + Math.sin/cos + native gradient + leaked save unwind
    const nurCompiled = await compileNurPazarLiveShotCode(
      `
      const c1 = api.lerp["const" + "ructor"];
      const c2 = ctx["const" + "ructor"];
      const g = ctx.createLinearGradient(0, 0, 100, 100);
      const c3 = g["const" + "ructor"];
      const c4 = Math.sin["const" + "ructor"];
      if (c1 || c2 || c3 || c4 || Object.getPrototypeOf(Math.sin) !== null) {
        throw new Error("NUR_SANDBOX_ESCAPE_EXPOSED");
      }
      if (Math.abs(Math.sin(Math.PI / 2) - 1) > 1e-6 || Math.abs(Math.cos(0) - 1) > 1e-6) {
        throw new Error("NUR_MATH_PROXY_BROKEN");
      }
      g.addColorStop(0, "#201810");
      g.addColorStop(1, "#806030");
      ctx.save();
      ctx.translate(77, 88);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1080, 1920);
      `,
      {
        shotIndex: 0,
        spokenTextBg: "Безалкохолни арабски парфюмни масла",
        shotDurationSec: 2.8,
        shotSeed: 11,
        defaultOutfitId: "espresso_gold",
        defaultHasKufi: true,
      },
    );
    assert.ok(nurCompiled.fn, `Nur Pazar live code failed to compile: ${nurCompiled.reason}`);

    const beforeNur = ctx.getTransform();
    nurCompiled.fn(ctx as any, 0.5, 1.0, 0.2, "sans-serif");
    const afterNur = ctx.getTransform();
    assert.equal(afterNur.e, beforeNur.e, "Leaked ctx.save() must be unwound in Nur Pazar sandbox");
    assert.equal(afterNur.f, beforeNur.f, "Leaked ctx.save() Y must be unwound in Nur Pazar sandbox");

    console.log("  [OK] 1. Sabr & Nur Pazar VM sandboxes allow Math.sin/cos, block constructor escape, unwrap gradients, and unwind ctx.save()");
  }

  // ---------------------------------------------------------------------------
  // 2. Sabr 2D Stickman Rig: plant_olive_sapling grounding, live kneel, prayer row salah_jalsah
  // ---------------------------------------------------------------------------
  {
    const floorY = 1480;
    const skPlant = solveSabr2DStickmanSkeleton({
      x: 540,
      floorY,
      scale: 1.0,
      facing: 1,
      tSec: 1.5,
      beatProgress01: 0.5,
      style: "cel_outlined",
      action: "plant_olive_sapling",
    });
    assert.ok(
      Math.abs(skPlant.backKnee.y - floorY) < 16,
      `plant_olive_sapling backKnee should rest near floorY (${floorY}), got ${skPlant.backKnee.y.toFixed(1)}`,
    );
    assert.ok(
      Math.abs(skPlant.frontAnkle.y - floorY) < 16,
      `plant_olive_sapling frontAnkle should be planted near floorY (${floorY}), got ${skPlant.frontAnkle.y.toFixed(1)}`,
    );

    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");

    // Live kinematic kneel at crouch=0 and crouch=1
    const kneel0 = drawSabr2DLiveKinematicActor(ctx as any, {
      x: 540,
      floorY,
      scale: 1.0,
      tSec: 1.0,
      beatProgress01: 0.4,
      pose: { locomotion: "kneel", crouch: 0 },
    });
    const kneel1 = drawSabr2DLiveKinematicActor(ctx as any, {
      x: 540,
      floorY,
      scale: 1.0,
      tSec: 1.0,
      beatProgress01: 0.4,
      pose: { locomotion: "kneel", crouch: 1 },
    });
    assert.ok(kneel1.pelvis.y > kneel0.pelvis.y + 40, "Live kneel crouch=1 should lower pelvis cleanly");
    assert.ok(kneel1.frontAnkle.y <= floorY + 2, "Live kneel frontAnkle should stay above/at floorY");

    // Prayer row supports salah_jalsah & suppressPrayerMat compiles/runs cleanly
    drawSabr2DPrayerRow(ctx as any, {
      centerX: 540,
      floorY,
      scale: 0.9,
      tSec: 2.0,
      style: "cel_outlined",
      count: 3,
      action: "salah_jalsah",
    });
    drawSabr2DLiveKinematicActor(ctx as any, {
      x: 540,
      floorY,
      scale: 1.0,
      tSec: 1.0,
      beatProgress01: 0.5,
      suppressPrayerMat: true,
      pose: { locomotion: "salah_sujood" },
    });

    console.log("  [OK] 2. Sabr 2D rig: plant_olive_sapling grounded, live kneel valid, salah_jalsah prayer row works");
  }

  // ---------------------------------------------------------------------------
  // 3. Nur Pazar 2D Cinema: Outdoor Hero Walk with worldScrollPx Zero-Slip Sync
  // ---------------------------------------------------------------------------
  {
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");
    const floorY = 1520;
    const scrollPx = 360;
    const p1 = 0.20;
    const p2 = 0.25;
    const a1 = drawNurLiveKinematicHero(ctx as any, {
      x: 520,
      floorY,
      scale: 1.0,
      facing: 1,
      tSec: p1 * 3.0,
      progress01: p1,
      shotDurationSec: 3.0,
      pose: { locomotion: "walk", walk: { startX: 520, endX: 520, worldScrollPx: scrollPx } },
    });
    const a2 = drawNurLiveKinematicHero(ctx as any, {
      x: 520,
      floorY,
      scale: 1.0,
      facing: 1,
      tSec: p2 * 3.0,
      progress01: p2,
      shotDurationSec: 3.0,
      pose: { locomotion: "walk", walk: { startX: 520, endX: 520, worldScrollPx: scrollPx } },
    });
    // Hero pelvis stays near screen center (x ~ 520) while world scrolls backward!
    assert.ok(
      Math.abs(a2.pelvis.x - a1.pelvis.x) < 12,
      `Outdoor hero with worldScrollPx should stay near screen center, moved ${(a2.pelvis.x - a1.pelvis.x).toFixed(1)}px`,
    );
    // Hero's walked world distance must advance by exact scrollPx * (p2 - p1) so stance feet never slip against scrolling street!
    const expectedWalkAdvance = scrollPx * (p2 - p1); // 18px
    const actualWalkAdvance = a2.walkWorldPx - a1.walkWorldPx;
    assert.ok(
      Math.abs(actualWalkAdvance - expectedWalkAdvance) < 0.5,
      `Outdoor hero walkWorldPx must match worldScrollPx (${expectedWalkAdvance.toFixed(2)}px), got ${actualWalkAdvance.toFixed(2)}px`,
    );
    console.log("  [OK] 3. Nur Pazar outdoor hero walk with worldScrollPx advances walkWorldPx in lockstep with street scroll");
  }

  // ---------------------------------------------------------------------------
  // 4. Sabr 2D Worlds: Runtime Live Failure Falls Back Cleanly Without Suppressing HUD
  // ---------------------------------------------------------------------------
  {
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");
    const plan = {
      title: "Сабър",
      totalDurationSec: 4.0,
      overallTheme: "patience",
      beats: [
        {
          beatIndex: 0,
          startSec: 0,
          endSec: 4.0,
          spokenText: "Търпението е светлина",
          headlineTop: "ТЪРПЕНИЕТО",
          headlineAccent: "Е СВЕТЛИНА",
          worldId: "void_golden_horizon",
          style: "cel_outlined",
          action: "stand_humble",
          prop: "none",
          kufiColor: "gold",
          camera: "slow_push",
          transition: "cut",
          actorFacing: 1,
          actorXNorm: 0.5,
          actorScale: 1.0,
          mood: "serene",
        },
      ],
    } as unknown as Sabr2DStoryPlan;
    const brokenLive = new Map<number, any>([
      [
        0,
        () => {
          throw new Error("Simulated live beat runtime error");
        },
      ],
    ]);
    const res = renderSabr2DWorldFrame(ctx as any, plan, 1.2, 0.3, undefined, undefined, brokenLive, 0.2);
    assert.equal(res.beatIndex, 0, "Fallback frame should complete cleanly without throwing");
    console.log("  [OK] 4. Sabr 2D world falls back cleanly when live scene throws");
  }

  // ---------------------------------------------------------------------------
  // 5. Real-Action Animator: Duplicate Wudu Switch, Shin Length Preservation, Cue Sheet Facing
  // ---------------------------------------------------------------------------
  {
    assert.equal(
      mapToSymbolicEquivalent("perform_wudu_wash"),
      "symbolic_rain_revival",
      "perform_wudu_wash must map to symbolic_rain_revival (duplicate switch case removed)",
    );

    const scale = 1.15;
    for (const rig of [POSE_STAND_IDLE, POSE_SUJOOD, { ...POSE_STAND_IDLE, pelvisDrop: 42 }]) {
      const sk = computeSkeleton(540, 1200, scale, 1, rig);
      const lShin = Math.hypot(sk.lFoot.x - sk.lKnee.x, sk.lFoot.y - sk.lKnee.y);
      const rShin = Math.hypot(sk.rFoot.x - sk.rKnee.x, sk.rFoot.y - sk.rKnee.y);
      assert.ok(
        Math.abs(lShin - 46 * scale) < 0.5 && Math.abs(rShin - 46 * scale) < 0.5,
        `computeSkeleton must preserve exact shin length ${(46 * scale).toFixed(1)}, got L=${lShin.toFixed(2)} R=${rShin.toFixed(2)}`,
      );
      assert.ok(sk.lFoot.y <= 1200.5 && sk.rFoot.y <= 1200.5, "Feet must never penetrate below groundY");
    }

    const cueSheet: any = {
      startSec: 0,
      endSec: 4,
      entryX: 700,
      entryDepth: 0.5,
      facing: 1,
      actorBeats: [
        {
          startSec: 0,
          endSec: 4,
          targetX: 300,
          targetDepth: 0.5,
          kind: "walk_arrive",
        },
      ],
    };
    const midLeft = evaluateActingCueSheetAt(cueSheet, 1.0);
    assert.equal(midLeft.facing, -1, "evaluateActingCueSheetAt must face left (-1) while walking leftward");
    console.log("  [OK] 5. Real-Action Animator: wudu symbolic map, exact shin length, dynamic travel facing");
  }

  // ---------------------------------------------------------------------------
  // 6. Sabr Motion Engine: Cumulative Arc-Length & Shifted-Pelvis Foot Planting
  // ---------------------------------------------------------------------------
  {
    const xKeys = [
      { p: 0, x: 200 },
      { p: 0.5, x: 600 },
      { p: 1.0, x: 200 },
    ];
    const half = sampleLocomotion(xKeys, 0.5, 4.0, 1.0, 1);
    const end = sampleLocomotion(xKeys, 1.0, 4.0, 1.0, 1);
    assert.ok(
      end.distance > half.distance + 350,
      `Cumulative arc-length must keep increasing on return path: half=${half.distance.toFixed(1)}, end=${end.distance.toFixed(1)}`,
    );

    const shiftedRig = { ...POSE_STAND_IDLE, pelvisShiftX: 30 };
    const unshiftedRig = { ...POSE_STAND_IDLE, pelvisShiftX: 0 };
    const loco = sampleLocomotion([{ p: 0, x: 200 }, { p: 1, x: 700 }], 0.4, 3.0, 1.0, 1);
    const plantedShifted = plantWalkFeet(shiftedRig, loco, 1.0);
    const plantedUnshifted = plantWalkFeet(unshiftedRig, loco, 1.0);
    assert.ok(
      Math.abs(plantedShifted.lHip - plantedUnshifted.lHip) < 1e-6 &&
        Math.abs(plantedShifted.rHip - plantedUnshifted.rHip) < 1e-6,
      "plantWalkFeet must produce identical joint angles regardless of pelvisShiftX",
    );
    console.log("  [OK] 6. Sabr Motion Engine: cumulative arc-length & pelvisShiftX-invariant foot planting");
  }

  // ---------------------------------------------------------------------------
  // 7. Nur Pazar 2D Cinema: comicBadge Auto-Clears Hero Head & Umbrella Dome
  // ---------------------------------------------------------------------------
  {
    const obstacles = [
      { x: 450, topY: 920, botY: 1020, halfW: 78 },
      { x: 462, topY: 880, botY: 1028, halfW: 132 },
    ];
    const placed = resolveNurComicBadgePlacement({
      reqX: 460,
      reqY: 945,
      textBg: "КАПКА МАСЛО • ЦЯЛ ДЕН АРОМАТ",
      obstacles,
      camZoom: 1.05,
      camFocusX: 540,
      camFocusY: 1165,
      camScreenX: 515,
      camScreenY: 1185,
    });
    assert.ok(
      placed.y + 28 <= 880 - 16,
      `Badge must lift cleanly above umbrella dome top (y<=836), got y=${placed.y.toFixed(1)}`,
    );
    const screenY = 1185 + (placed.y - 1165) * 1.05;
    assert.ok(
      screenY >= 500,
      `Badge must stay below top subtitle band (screenY>=500), got ${screenY.toFixed(1)}`,
    );

    // Live compile + render smoke check with umbrella + overlapping badge request
    const liveRes = await compileNurPazarLiveShotCode(
      `
      api.camera(1.05, 540, 1165, 1185);
      api.backdrop("rainy_city_umbrella", p * 260);
      const hero = api.poseHero(450, 1495, 1.28, {
        locomotion: "walk",
        walk: { startX: 410, endX: 470, stepHz: 1.84, worldScrollPx: 260 },
        frontHand: { dx: 36, dy: -22 },
      }, { outfitId: "navy_sand", hasKufi: true });
      api.umbrella(hero.frontHand.x + 6, hero.frontHand.y, 1.08, 0.05);
      api.comicBadge(hero.head.x, hero.head.y, "НУР ПАЗАР • 9 €", 1, "gold_dark");
      `,
      {
        shotIndex: 0,
        spokenTextBg: "Капка чисто масло държи цял ден дори в дъжда.",
        shotSeed: 77,
        shotDurationSec: 3.0,
        defaultOutfitId: "navy_sand",
        defaultHasKufi: true,
      },
    );
    assert.ok(liveRes.fn, `Nur umbrella + auto-cleared badge must compile: ${liveRes.reason}`);
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");
    liveRes.fn!(ctx as any, 0.5, 1.5, 0.5, '"DejaVu Sans", sans-serif');
    console.log("  [OK] 7. Nur Pazar comicBadge auto-clears hero head & umbrella dome cleanly");
  }

  console.log("\nALL 7 AUDIT PACKAGE C REGRESSION TESTS PASSED!");
}

runTests().catch((err) => {
  console.error("AUDIT PACKAGE C TEST FAILED:", err);
  process.exit(1);
});
