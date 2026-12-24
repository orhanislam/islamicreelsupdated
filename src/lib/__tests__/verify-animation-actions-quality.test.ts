import assert from "node:assert/strict";
import { createCanvas } from "@napi-rs/canvas";
import {
  computeSabrZeroSlipWalkPlacement,
  drawSabr2DStickman,
  isSabrWalkingAction,
  solveSabr2DStickmanSkeleton,
  type Sabr2DActionId,
} from "../sabr-2d-stickman-rig";
import {
  renderNurCinemaStoryFrame,
  type NurCinemaActionId,
  type NurCinemaShotPlan,
} from "../nur-pazar-2d-cinema";
import { EXTENDED_NUR_CINEMA_ACTIONS } from "../nur-pazar-extended-scenes";
import { renderSabr2DWorldFrame, type Sabr2DStoryPlan } from "../sabr-2d-worlds";

const ALL_54_SABR_ACTIONS: readonly Sabr2DActionId[] = [
  "walk_storm", "shield_wind", "walk_suitcase", "sit_bench_wait", "cradle_light",
  "stand_humble", "salah_ruku_sujood", "salah_qiyam", "salah_ruku", "salah_sujood",
  "salah_jalsah", "dua_raised", "climb_burden", "lantern_walk", "read_mushaf",
  "turn_from_phone", "walk_courtyard_brisk", "make_wudu_shadirvan", "give_sadaqah_chest",
  "console_brother_shoulder", "write_reflection_qalam", "set_down_burden_relief",
  "open_sanctuary_doors", "gaze_horizon_contemplate", "pour_tea_hospitality",
  "plant_olive_sapling", "share_dates_iftar", "study_celestial_astrolabe",
  "draw_well_water", "sweep_sanctuary_courtyard", "weigh_just_balance",
  "light_courtyard_lantern", "pour_clay_jug_water", "bind_leather_manuscript",
  "unroll_prayer_rug", "tend_lantern_wick", "inspect_compass_qibla",
  "harvest_olive_basket", "carve_wooden_rahle", "offer_warm_bread_basket",
  "mend_stone_courtyard_wall", "carry_scholar_book_stack", "unseal_wisdom_scroll",
  "check_brass_sundial", "sharpen_reed_qalam", "offer_warm_bread",
  "water_courtyard_sapling", "roll_calligraphy_scroll", "hang_courtyard_lantern",
  "weave_palm_prayer_mat", "water_olive_sapling", "tie_travel_satchel",
  "hold_lantern_high", "fold_clean_garment",
];

function segPointEllipseDist(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number },
  rx: number,
  ry: number,
): number {
  let best = Infinity;
  for (let k = 0; k <= 8; k++) {
    const t = k / 8;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const d = Math.hypot((x - c.x) / rx, (y - c.y) / ry);
    if (d < best) best = d;
  }
  return best;
}

function meanAbsDiff(a: Uint8ClampedArray, b: Uint8ClampedArray): number {
  let sum = 0;
  for (let i = 0; i < a.length; i += 4) {
    sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
  }
  return sum / (a.length / 4) / 3;
}

async function run() {
  console.log("=== Verifying Animation Frames & Actions Quality (60fps Continuity + Expressiveness) ===");

  // 1. Audit all 54 Sabr 2D actions at 60fps across a full 3.2s beat
  const floorY = 1480;
  const scale = 1.15;
  const dur = 3.2;
  const steps = 192;

  for (const action of ALL_54_SABR_ACTIONS) {
    let prevSk: ReturnType<typeof solveSabr2DStickmanSkeleton> | null = null;
    let maxJump = 0;
    let minFrontArmHeadDist = Infinity;
    let totalHandTravel = 0;
    let totalHeadTravel = 0;

    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const tSec = p * dur;
      const wp = isSabrWalkingAction(action)
        ? computeSabrZeroSlipWalkPlacement({
            baseX: 540,
            progress01: p,
            beatDurationSec: dur,
            scale,
            facing: 1,
            action,
          })
        : null;

      const sk = solveSabr2DStickmanSkeleton({
        x: wp ? wp.x : 540,
        floorY,
        scale,
        facing: 1,
        tSec,
        beatProgress01: p,
        walkCycle: wp?.walkCycle,
        style: "cel_outlined",
        action,
        voiceEnergy: 0.45,
      });

      const joints = [
        sk.headCenter,
        sk.shoulder,
        sk.pelvis,
        sk.frontElbow,
        sk.frontHand,
        sk.backElbow,
        sk.backHand,
        sk.frontKnee,
        sk.frontAnkle,
        sk.backKnee,
        sk.backAnkle,
      ];
      for (const j of joints) {
        assert.ok(Number.isFinite(j.x) && Number.isFinite(j.y), `Non-finite joint in ${action}`);
      }

      if (action !== "climb_burden") {
        const dFore = segPointEllipseDist(sk.frontElbow, sk.frontHand, sk.headCenter, sk.headRx, sk.headRy);
        const dUpper = segPointEllipseDist(sk.frontShoulder, sk.frontElbow, sk.headCenter, sk.headRx, sk.headRy);
        minFrontArmHeadDist = Math.min(minFrontArmHeadDist, dFore, dUpper);
      }

      if (prevSk) {
        const prevJoints = [
          prevSk.headCenter,
          prevSk.shoulder,
          prevSk.pelvis,
          prevSk.frontElbow,
          prevSk.frontHand,
          prevSk.backElbow,
          prevSk.backHand,
          prevSk.frontKnee,
          prevSk.frontAnkle,
          prevSk.backKnee,
          prevSk.backAnkle,
        ];
        for (let k = 0; k < joints.length; k++) {
          const jump = Math.hypot(joints[k].x - prevJoints[k].x, joints[k].y - prevJoints[k].y);
          if (jump > maxJump) maxJump = jump;
        }
        totalHandTravel +=
          Math.hypot(sk.frontHand.x - prevSk.frontHand.x, sk.frontHand.y - prevSk.frontHand.y) +
          Math.hypot(sk.backHand.x - prevSk.backHand.x, sk.backHand.y - prevSk.backHand.y);
        totalHeadTravel += Math.hypot(sk.headCenter.x - prevSk.headCenter.x, sk.headCenter.y - prevSk.headCenter.y);
      }
      prevSk = sk;
    }

    // Zero walk knee pops (<= 13.0px/frame at scale 1.15 including ~3px/frame world travel) and zero IK->FK snaps (<16px/frame overall)
    const maxAllowedJump = isSabrWalkingAction(action) ? 13.0 : 16.0;
    assert.ok(
      maxJump <= maxAllowedJump,
      `Expected silky 60fps continuity for ${action} (<= ${maxAllowedJump}px/frame), got ${maxJump.toFixed(1)}px`,
    );

    // Zero front-arm slicing across faceless head
    if (action !== "climb_burden") {
      assert.ok(
        minFrontArmHeadDist >= 1.02,
        `Expected front arm clear of faceless head in ${action}, got minDist=${minFrontArmHeadDist.toFixed(2)}r`,
      );
    }

    // Zero frozen mannequin actions
    assert.ok(
      totalHandTravel >= 40 || totalHeadTravel >= 18,
      `Expected expressive motion in ${action}, got handTravel=${totalHandTravel.toFixed(1)}px, headTravel=${totalHeadTravel.toFixed(1)}px`,
    );
  }
  console.log(`  • All ${ALL_54_SABR_ACTIONS.length} Sabr 2D actions passed 60fps continuity, head-clearance & expressiveness checks ... OK`);

  // 2. Verify all 36 extended Nur Pazar actions render cleanly with real intra-shot animation (no frozen poses)
  const canvas = createCanvas(1080, 1920);
  const ctx = canvas.getContext("2d");
  const thumb = createCanvas(180, 320);
  const tctx = thumb.getContext("2d");

  const sampleNur = (actionId: NurCinemaActionId, tSec: number): Uint8ClampedArray => {
    const shots: NurCinemaShotPlan[] = [
      {
        shotIndex: 0,
        startSec: 0,
        endSec: 3.0,
        sceneId: "hallway_mirror_morning",
        actionId,
        framing: "medium_knee_up",
        outfitId: "olive_cream",
        hasKufi: false,
        cameraZoomStart: 1.0,
        cameraZoomEnd: 1.0,
      },
    ];
    ctx.clearRect(0, 0, 1080, 1920);
    renderNurCinemaStoryFrame({
      ctx,
      shots,
      tSec,
      voiceEnergy: 0.45,
      displayFont: "sans-serif",
    });
    tctx.drawImage(canvas as any, 0, 0, 180, 320);
    return new Uint8ClampedArray(tctx.getImageData(0, 0, 180, 320).data);
  };

  for (const actionId of EXTENDED_NUR_CINEMA_ACTIONS) {
    const f1 = sampleNur(actionId, 0.35);
    const f2 = sampleNur(actionId, 1.50);
    const f3 = sampleNur(actionId, 2.65);
    const motion = meanAbsDiff(f1, f2) + meanAbsDiff(f2, f3);
    assert.ok(
      motion > 1.4,
      `Expected expressive intra-shot motion for Nur action ${actionId}, got motion=${motion.toFixed(2)}`,
    );
  }
  console.log(`  • All ${EXTENDED_NUR_CINEMA_ACTIONS.length} extended Nur Pazar actions verified for live expressive motion ... OK`);

  // 3. Verify Pack 14 hourglass world has ZERO backward 35% sandCycle modulo snap across t=5.80..5.90s
  const hourglassPlan: Sabr2DStoryPlan = {
    version: "sabr_2d_v1",
    totalDurationSec: 8.0,
    primaryTheme: "Time",
    headerArabic: "الوقت",
    beats: [
      {
        beatIndex: 0,
        startSec: 0,
        endSec: 8.0,
        spokenText: "Времето тече",
        worldId: "sabr_brass_hourglass_constellation_vault",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "gold",
        renderStyle: "cel_outlined",
        weather: "none",
        cameraMove: "steady_contemplate",
        transition: "cut",
      },
    ],
  };

  let prevHg: Uint8ClampedArray | null = null;
  let maxHgJump = 0;
  for (let ms = 5750; ms <= 5950; ms += 17) {
    ctx.clearRect(0, 0, 1080, 1920);
    renderSabr2DWorldFrame(ctx, hourglassPlan, ms / 1000, 0.3);
    tctx.drawImage(canvas as any, 0, 0, 180, 320);
    const cur = new Uint8ClampedArray(tctx.getImageData(0, 0, 180, 320).data);
    if (prevHg) {
      const d = meanAbsDiff(prevHg, cur);
      if (d > maxHgJump) maxHgJump = d;
    }
    prevHg = cur;
  }
  assert.ok(
    maxHgJump < 2.2,
    `Expected zero hourglass sandCycle modulo snap across t=5.75..5.95s, got maxHgJump=${maxHgJump.toFixed(2)}`,
  );
  console.log(`  • Pack 14 hourglass 60fps continuity verified (maxFrameDiff=${maxHgJump.toFixed(2)}, 0% snap) ... OK`);

  // 4. Smoke-render upgraded Sabr actions onto canvas to verify clean drawing with zero exceptions
  for (const act of [
    "set_down_burden_relief",
    "walk_courtyard_brisk",
    "plant_olive_sapling",
    "inspect_compass_qibla",
    "study_celestial_astrolabe",
    "weigh_just_balance",
  ] as const) {
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, 1080, 1920);
    drawSabr2DStickman(ctx, {
      x: 540,
      floorY: 1480,
      scale: 1.15,
      facing: 1,
      tSec: 1.4,
      beatProgress01: 0.45,
      style: "cel_outlined",
      action: act,
      kufiColor: "gold",
    });
  }
  if (process.env.EXPORT_VISUAL_QA_PATH) {
    const fs = await import("node:fs");
    const sheet = createCanvas(1080, 1440);
    const sctx = sheet.getContext("2d");
    sctx.fillStyle = "#080A0F";
    sctx.fillRect(0, 0, 1080, 1440);

    const sabrTiles: Array<{ label: string; worldId: Sabr2DStoryPlan["beats"][number]["worldId"]; action: Sabr2DActionId; p: number }> = [
      { label: "set_down_burden p=0.15", worldId: "sabr_mountain_ascent", action: "set_down_burden_relief", p: 0.15 },
      { label: "set_down_burden p=0.45", worldId: "sabr_mountain_ascent", action: "set_down_burden_relief", p: 0.45 },
      { label: "set_down_burden p=0.82", worldId: "sabr_mountain_ascent", action: "set_down_burden_relief", p: 0.82 },
      { label: "plant_olive p=0.55", worldId: "sabr_desert_lantern", action: "plant_olive_sapling", p: 0.55 },
      { label: "inspect_compass p=0.55", worldId: "sabr_mosque_courtyard", action: "inspect_compass_qibla", p: 0.55 },
      { label: "astrolabe p=0.65", worldId: "sabr_mosque_courtyard", action: "study_celestial_astrolabe", p: 0.65 },
    ];
    for (let i = 0; i < sabrTiles.length; i++) {
      const t = sabrTiles[i];
      const plan: Sabr2DStoryPlan = {
        version: "sabr_2d_v1",
        totalDurationSec: 3.2,
        primaryTheme: "Sabr",
        headerArabic: "صبر",
        beats: [{
          beatIndex: 0, startSec: 0, endSec: 3.2, spokenText: t.label,
          worldId: t.worldId, action: t.action, prop: "none",
          kufiColor: "gold", renderStyle: "cel_outlined", weather: "none",
          cameraMove: "hero_medium_focus", transition: "cut",
        }],
      };
      ctx.clearRect(0, 0, 1080, 1920);
      renderSabr2DWorldFrame(ctx, plan, t.p * 3.2, 0.4);
      const col = i % 3;
      const row = Math.floor(i / 3);
      sctx.drawImage(canvas as any, col * 360, row * 480, 360, 480);
      sctx.fillStyle = "rgba(0,0,0,0.72)";
      sctx.fillRect(col * 360, row * 480, 360, 30);
      sctx.fillStyle = "#FDE68A";
      sctx.font = "bold 18px sans-serif";
      sctx.fillText(t.label, col * 360 + 10, row * 480 + 22);
    }

    const nurTiles: Array<{ label: string; actionId: NurCinemaActionId; p: number }> = [
      { label: "nur: desk_stretch p=0.45", actionId: "desk_stretch_midday_boost", p: 0.45 },
      { label: "nur: trio_fan p=0.55", actionId: "three_bottle_gift_fan_display", p: 0.55 },
      { label: "nur: pair_oils p=0.55", actionId: "pair_two_oils_side_by_side_compare", p: 0.55 },
    ];
    for (let i = 0; i < nurTiles.length; i++) {
      const t = nurTiles[i];
      const shots: NurCinemaShotPlan[] = [{
        shotIndex: 0, startSec: 0, endSec: 3.0,
        sceneId: "hallway_mirror_morning", actionId: t.actionId,
        framing: "medium_knee_up", outfitId: "olive_cream", hasKufi: false,
        cameraZoomStart: 1.0, cameraZoomEnd: 1.0,
      }];
      ctx.clearRect(0, 0, 1080, 1920);
      renderNurCinemaStoryFrame({ ctx, shots, tSec: t.p * 3.0, voiceEnergy: 0.4, displayFont: "sans-serif" });
      sctx.drawImage(canvas as any, i * 360, 960, 360, 480);
      sctx.fillStyle = "rgba(0,0,0,0.72)";
      sctx.fillRect(i * 360, 960, 360, 30);
      sctx.fillStyle = "#A7F3D0";
      sctx.font = "bold 18px sans-serif";
      sctx.fillText(t.label, i * 360 + 10, 982);
    }
    fs.writeFileSync(process.env.EXPORT_VISUAL_QA_PATH, sheet.toBuffer("image/png"));
    console.log("  • Saved visual QA contact sheet:", process.env.EXPORT_VISUAL_QA_PATH);
  }

  console.log("  • Upgraded Sabr action canvas renders verified cleanly ... OK");
  console.log("\n✅ ALL ANIMATION FRAMES & ACTIONS QUALITY CHECKS PASSED 100%!");
}

run().catch((err) => {
  console.error("❌ Animation quality verification failed:", err);
  process.exit(1);
});
