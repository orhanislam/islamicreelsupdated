import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { DEFAULT_AUTOPILOT_CONFIG } from "../autopilot.functions";
import { DEFAULT_KIDS_CINEMA_SELECTION } from "../../components/kids-cinema-selection";
import {
  renderSabr2DWorldFrame,
  type Sabr2DBeatPlan,
  type Sabr2DStoryPlan,
  type Sabr2DWorldId,
} from "../sabr-2d-worlds";
import { buildSabr2DStoryPlan } from "../sabr-2d-director";
import { getStudioSystemHealthDirect } from "../system-health.functions";

const ALL_8_SABR_2D_WORLDS: Sabr2DWorldId[] = [
  "sabr_void_stage",
  "sabr_storm_meadow",
  "sabr_departure_hall",
  "sabr_mosque_courtyard",
  "sabr_night_room",
  "sabr_mountain_ascent",
  "sabr_desert_lantern",
  "sabr_scales_crossroads",
];

function measureNonEmptyPixels(ctx: any, width: number, height: number): {
  nonBlack: number;
  distinctLumaBuckets: number;
} {
  const data = ctx.getImageData(0, 0, width, height).data;
  let nonBlack = 0;
  const buckets = new Set<number>();
  // Stride by 32 pixels for fast full-frame coverage (~64k samples on 1080x1920)
  for (let i = 0; i < data.length; i += 128) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a > 10 && r + g + b > 18) nonBlack++;
    const luma = Math.floor((0.299 * r + 0.587 * g + 0.114 * b) / 16);
    buckets.add(luma);
  }
  return { nonBlack, distinctLumaBuckets: buckets.size };
}

async function main() {
  process.env.NODE_ENV = "test";
  let passed = 0;

  async function test(name: string, fn: () => Promise<void> | void) {
    process.stdout.write(`  • ${name} ... `);
    await fn();
    passed++;
    console.log("OK");
  }

  console.log("=== Verifying Pure 2D Sabr Cinema Engine (@sabr.stories4 — 1080p60) ===\n");

  // 1. Default configuration verification
  await test("DEFAULT_AUTOPILOT_CONFIG and DEFAULT_KIDS_CINEMA_SELECTION default to Pure 2D sabr_stories_2d + faceless_silhouettes", () => {
    assert.equal(DEFAULT_AUTOPILOT_CONFIG.visualMode, "sabr_stories_2d");
    assert.equal(DEFAULT_AUTOPILOT_CONFIG.kidsCinemaCharacters, "faceless_silhouettes");
    assert.equal(DEFAULT_AUTOPILOT_CONFIG.kidsCinemaStyle, "flat_vector_safideen");
    assert.equal(DEFAULT_AUTOPILOT_CONFIG.pure2dSabrEngineMigrated, true);
    assert.equal(DEFAULT_KIDS_CINEMA_SELECTION.styleMode, "flat_vector_safideen");
    assert.equal(DEFAULT_KIDS_CINEMA_SELECTION.characterMode, "faceless_silhouettes");
  });

  // 2. buildSabr2DStoryPlan generates valid beats across diverse Salafi themes
  await test("buildSabr2DStoryPlan generates valid multi-beat story plans across themes", async () => {
    const themeScripts = [
      {
        title: "Силата на Сабър в бурята",
        scriptText:
          "Когато изпитанията и бурята се стоварят върху теб, дръж се здраво за търпението. Аллах е с търпеливите и отваря светлина след всяка тъмнина.",
      },
      {
        title: "Времето изтича — подготовка за Ахира",
        scriptText:
          "Годините минават като влак на гарата, а часовникът не спира. Върни се към намаза в джамията преди денят на равносметката и везните.",
      },
      {
        title: "Нощната дуа и Коранът",
        scriptText:
          "В тишината на нощта остави телефона, отвори Корана и вдигни ръце за искрена дуа. Пътят нагоре е труден, но светлината на фенера води вярващия.",
      },
    ];

    const worldSet = new Set<Sabr2DWorldId>(ALL_8_SABR_2D_WORLDS);

    for (const sample of themeScripts) {
      const plan = await buildSabr2DStoryPlan({
        scriptText: sample.scriptText,
        totalDurationSec: 24,
        titleText: sample.title,
        characterMode: "faceless_silhouettes",
        seedHint: sample.title,
      });

      assert.equal(plan.version, "sabr_2d_v1");
      assert.ok(Array.isArray(plan.beats) && plan.beats.length >= 2, `Expected >=2 beats for "${sample.title}"`);
      assert.ok(plan.totalDurationSec > 0);

      let prevEnd = 0;
      for (let i = 0; i < plan.beats.length; i++) {
        const beat = plan.beats[i];
        assert.ok(worldSet.has(beat.worldId), `Beat #${i} worldId "${beat.worldId}" must be one of the 8 Sabr 2D worlds`);
        assert.ok(beat.endSec > beat.startSec, `Beat #${i} must have positive duration`);
        assert.ok(beat.startSec >= prevEnd - 0.05, `Beat #${i} must not overlap previous beat`);
        assert.ok(beat.renderStyle === "void_glow" || beat.renderStyle === "cel_outlined");
        prevEnd = beat.endSec;
      }
    }
  });

  // 3. Strict Salafi Halal Guardrail: Prophets, Angels, Allah's Essence -> action === "symbolic_only"
  await test("buildSabr2DStoryPlan strictly locks action === 'symbolic_only' for Prophets, Angels & Allah's Essence", async () => {
    const sensitiveScripts = [
      {
        label: "Prophet Muhammad ﷺ",
        titleText: "Пратеникът Мухаммед ﷺ",
        matchRe: /(пратеник|мухаммед|ﷺ)/iu,
        scriptText:
          "Пратеникът Мухаммед ﷺ е най-благородният пример за милост, справедливост и търпение в исляма.",
      },
      {
        label: "Angels (Джибрил / Ангелите)",
        titleText: "Ангел Джибрил и откровението",
        matchRe: /(джибрил|ангел)/iu,
        scriptText:
          "Ангел Джибрил донесе свещеното откровение, а благородните ангели записват всяко благо дело.",
      },
      {
        label: "Prophet Ibrahim & Musa",
        titleText: "Пророк Ибрахим и Пророк Муса",
        matchRe: /(пророк|ибрахим|муса)/iu,
        scriptText:
          "Пророк Ибрахим и пророк Муса призоваваха хората единствено към чистия Таухид и поклонение на Аллах.",
      },
      {
        label: "Allah's Essence / Throne (Арш)",
        titleText: "Величието на Аллах и Неговия Трон",
        matchRe: /(арш|трона\s+на\s+аллах|същността\s+на\s+аллах)/iu,
        scriptText:
          "Същността на Аллах е далеч от всяко уподобяване, а Трона на Аллах Арш обхваща небесата и земята.",
      },
    ];

    for (const tc of sensitiveScripts) {
      const plan = await buildSabr2DStoryPlan({
        scriptText: tc.scriptText,
        totalDurationSec: 12,
        titleText: tc.titleText,
        characterMode: "faceless_silhouettes",
        seedHint: tc.label,
      });

      assert.ok(plan.beats.length >= 1, `Expected at least 1 beat for ${tc.label}`);
      const matchingBeats = plan.beats.filter((b: Sabr2DBeatPlan) => tc.matchRe.test(b.spokenText));
      assert.ok(
        matchingBeats.length >= 1,
        `Expected at least one beat mentioning ${tc.label} in spokenText`,
      );
      for (const beat of matchingBeats) {
        assert.equal(
          beat.action,
          "symbolic_only",
          `Salafi Halal violation for "${tc.label}": beat "${beat.spokenText}" got action="${beat.action}" instead of "symbolic_only"`,
        );
      }
    }

    // Also verify characterMode === "none" and symbolicOnlyOverride === true force symbolic_only on every beat
    const pureSymbolicPlan = await buildSabr2DStoryPlan({
      scriptText: "Вярващият върви търпеливо в дъжда и се надява на милостта на Аллах.",
      totalDurationSec: 10,
      titleText: "Чиста символика",
      characterMode: "none",
    });
    assert.ok(pureSymbolicPlan.beats.every((b: Sabr2DBeatPlan) => b.action === "symbolic_only"));

    const overrideSymbolicPlan = await buildSabr2DStoryPlan({
      scriptText: "Вярващият върви търпеливо в дъжда и се надява на милостта на Аллах.",
      totalDurationSec: 10,
      titleText: "Принудителна символика",
      characterMode: "faceless_silhouettes",
      symbolicOnlyOverride: true,
    });
    assert.ok(overrideSymbolicPlan.beats.every((b: Sabr2DBeatPlan) => b.action === "symbolic_only"));
  });

  // 4. All 8 Sabr 2D worlds + renderSabr2DWorldFrame render non-empty 1080x1920 frames on @napi-rs/canvas
  await test("all 8 Sabr 2D worlds render rich non-empty 1080x1920 frames via renderSabr2DWorldFrame", () => {
    const sampleBeats: Sabr2DBeatPlan[] = [
      {
        beatIndex: 0,
        startSec: 0,
        endSec: 3,
        spokenText: "Спри за миг в тишината и погледни сърцето си.",
        worldId: "sabr_void_stage",
        renderStyle: "void_glow",
        action: "cradle_light",
        prop: "glowing_light",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "cut",
        weather: "glow_motes",
        arabicFloat: "الصَّبْرُ",
      },
      {
        beatIndex: 1,
        startSec: 3,
        endSec: 6,
        spokenText: "Бурята на изпитанията не пречупва търпеливия.",
        worldId: "sabr_storm_meadow",
        renderStyle: "cel_outlined",
        action: "walk_storm",
        prop: "umbrella_briefcase",
        kufiColor: "gold",
        cameraMove: "wide_to_hero",
        transition: "dissolve",
        weather: "rain_storm",
      },
      {
        beatIndex: 2,
        startSec: 6,
        endSec: 9,
        spokenText: "Часовникът на живота отмерва всяка минута.",
        worldId: "sabr_departure_hall",
        renderStyle: "cel_outlined",
        action: "walk_suitcase",
        prop: "suitcase",
        kufiColor: "terracotta",
        cameraMove: "clock_punch_zoom",
        transition: "whip_slide",
        weather: "none",
        boardHeader: "DEPARTURES",
        boardStatus: "ON TIME",
        counterHud: { label: "AGE", from: 20, to: 65 },
      },
      {
        beatIndex: 3,
        startSec: 9,
        endSec: 12,
        spokenText: "В джамията сърцето намира истинския мир.",
        worldId: "sabr_mosque_courtyard",
        renderStyle: "cel_outlined",
        action: "salah_ruku_sujood",
        prop: "prayer_mat",
        kufiColor: "emerald",
        cameraMove: "low_angle_rise",
        transition: "dip_black",
        weather: "glow_motes",
      },
      {
        beatIndex: 4,
        startSec: 12,
        endSec: 15,
        spokenText: "Остави телефона през нощта и отвори Корана.",
        worldId: "sabr_night_room",
        renderStyle: "cel_outlined",
        action: "read_mushaf",
        prop: "mushaf",
        kufiColor: "teal",
        cameraMove: "steady_contemplate",
        transition: "dissolve",
        weather: "stars",
        notificationCard: { app: "FAJR", text: "Време е за утринен намаз" },
      },
      {
        beatIndex: 5,
        startSec: 15,
        endSec: 18,
        spokenText: "Изкачването е стръмно, но наградата е вечна.",
        worldId: "sabr_mountain_ascent",
        renderStyle: "cel_outlined",
        action: "climb_burden",
        prop: "burden_stone",
        kufiColor: "gold",
        cameraMove: "parallax_drift",
        transition: "cut",
        weather: "wind_leaves",
      },
      {
        beatIndex: 6,
        startSec: 18,
        endSec: 21,
        spokenText: "Светлината на Таухид води през нощната пустиня.",
        worldId: "sabr_desert_lantern",
        renderStyle: "cel_outlined",
        action: "lantern_walk",
        prop: "lantern",
        kufiColor: "emerald",
        cameraMove: "tilt_up_sky",
        transition: "dissolve",
        weather: "stars",
      },
      {
        beatIndex: 7,
        startSec: 21,
        endSec: 24,
        spokenText: "Делата ще бъдат претеглени на везните със справедливост.",
        worldId: "sabr_scales_crossroads",
        renderStyle: "void_glow",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "dramatic_whip_pan",
        transition: "dip_black",
        weather: "soundwaves",
      },
    ];

    assert.deepEqual(
      sampleBeats.map((b) => b.worldId),
      ALL_8_SABR_2D_WORLDS,
      "Test matrix must cover all 8 Sabr 2D worlds",
    );

    const storyPlan: Sabr2DStoryPlan = {
      version: "sabr_2d_v1",
      totalDurationSec: 24,
      primaryTheme: "sabr_and_akhirah",
      headerArabic: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
      beats: sampleBeats,
    };

    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");

    for (const beat of sampleBeats) {
      // Test mid-beat frame
      const midT = (beat.startSec + beat.endSec) * 0.5;
      ctx.clearRect(0, 0, 1080, 1920);
      const res = renderSabr2DWorldFrame(ctx, storyPlan, midT, 0.72, (w, h) => createCanvas(w, h));
      assert.equal(res.beat.worldId, beat.worldId);
      const metrics = measureNonEmptyPixels(ctx, 1080, 1920);
      assert.ok(
        metrics.nonBlack > 1500,
        `World "${beat.worldId}" rendered too few visible pixels (${metrics.nonBlack})`,
      );
      assert.ok(
        metrics.distinctLumaBuckets >= 3,
        `World "${beat.worldId}" lacks visual contrast/tonal variety (${metrics.distinctLumaBuckets} buckets)`,
      );

      // Also exercise beat transition window when beatIndex > 0
      if (beat.beatIndex > 0 && beat.transition !== "cut") {
        ctx.clearRect(0, 0, 1080, 1920);
        renderSabr2DWorldFrame(ctx, storyPlan, beat.startSec + 0.1, 0.5, (w, h) => createCanvas(w, h));
      }
    }
  });

  // 5. GitHub Actions Workflow & Dockerfile Pure 2D verification
  await test(".github/workflows/nur-autopilot-24x7.yml and Dockerfile are 100% Pure 2D with TikTok upload intact", () => {
    const repoRoot = process.cwd();
    const workflowPath = path.join(repoRoot, ".github", "workflows", "nur-autopilot-24x7.yml");
    const workflowText = fs.readFileSync(workflowPath, "utf-8");

    assert.ok(workflowText.includes("sabr_stories_2d"), "Workflow must default to sabr_stories_2d");
    assert.ok(workflowText.includes("faceless_silhouettes"), "Workflow must default to faceless_silhouettes");
    assert.ok(workflowText.includes("TIKTOK_UPLOAD_TIMEOUT_SEC"), "Workflow must keep TIKTOK_UPLOAD_TIMEOUT_SEC");
    assert.ok(workflowText.includes("tiktok_uploader_api:app"), "Workflow must keep local TikTok Playwright uploader daemon");
    assert.ok(workflowText.includes("EFFECTIVE_POST_MODE"), "Workflow must resolve EFFECTIVE_POST_MODE for scheduled Playwright install");

    assert.ok(!workflowText.includes("render-3d-shard"), "Workflow must have ZERO render-3d-shard jobs");
    assert.ok(!workflowText.includes("blender-4.2.9"), "Workflow must have ZERO blender-4.2.9 downloads/installs");
    assert.ok(
      !workflowText.includes("BLENDER_REQUIRE_MATRIX_SHARDS"),
      "Workflow must have ZERO BLENDER_REQUIRE_MATRIX_SHARDS",
    );
    assert.ok(!workflowText.includes("meshy_blender_3d"), "Workflow must have ZERO meshy_blender_3d choices");
    assert.ok(!workflowText.includes("shaykh_3d_halal"), "Workflow must have ZERO shaykh_3d_halal choices");
    assert.ok(!workflowText.includes("rife_2x"), "Workflow must have ZERO rife_2x inputs");

    const dockerfilePath = path.join(repoRoot, "Dockerfile");
    const dockerfileText = fs.readFileSync(dockerfilePath, "utf-8");
    assert.ok(!dockerfileText.includes("blender-4.2.9"), "Dockerfile must not download Blender 4.2.9");
    assert.ok(dockerfileText.includes("ffmpeg"), "Dockerfile must keep ffmpeg");
    assert.ok(dockerfileText.includes("playwright"), "Dockerfile must keep playwright");
  });

  // 6. System health reports Pure 2D Skia/Canvas + FFmpeg as ready without Blender
  await test("getStudioSystemHealthDirect reports Pure 2D Skia/Canvas + FFmpeg engine ready without Blender", async () => {
    const report = await getStudioSystemHealthDirect();
    const engineCheck = report.checks.find((c) => c.id === "blender_3d");
    assert.ok(engineCheck, "Engine health check item must exist");
    assert.equal(engineCheck.status, "ready", `Expected Pure 2D engine check status 'ready', got '${engineCheck.status}' (${engineCheck.detailBg})`);
    assert.match(engineCheck.labelBg, /2D/i);
  });

  console.log(`\n✅ ALL ${passed} PURE 2D SABR CINEMA ENGINE & CI REGRESSION CHECKS PASSED!`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\n❌ Sabr 2D verification failed:", err);
    process.exit(1);
  });
