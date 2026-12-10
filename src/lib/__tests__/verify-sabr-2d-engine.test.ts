import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { DEFAULT_AUTOPILOT_CONFIG } from "../autopilot.functions";
import { DEFAULT_KIDS_CINEMA_SELECTION } from "../../components/kids-cinema-selection";
import { drawSabr2DTitleAndCaptions } from "../motion-graphics-renderer";
import type { Structured3DTextTrack } from "../remotion-edl-director";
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

function hashCanvasPixels(ctx: any, width: number, height: number): {
  sha256: string;
  meanR: number;
  meanG: number;
  meanB: number;
} {
  const data = ctx.getImageData(0, 0, width, height).data;
  const hash = crypto.createHash("sha256");
  const sampleBytes: number[] = [];
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let count = 0;
  // Deterministic stride across full 1080x1920 frame
  for (let i = 0; i < data.length; i += 256) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    sampleBytes.push(r, g, b);
    sumR += r;
    sumG += g;
    sumB += b;
    count++;
  }
  hash.update(Buffer.from(sampleBytes));
  return {
    sha256: hash.digest("hex"),
    meanR: count > 0 ? sumR / count : 0,
    meanG: count > 0 ? sumG / count : 0,
    meanB: count > 0 ? sumB / count : 0,
  };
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
    assert.ok(workflowText.includes("HF_TOKEN: ${{ secrets.HF_TOKEN }}"), "Workflow must pass HF_TOKEN for FLUX.1-schnell fallback");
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

  // 7. Anti-Repeat World Variety on 55-second reel + birth-only cradle_light guard
  await test("Check 7 — Anti-Repeat World Variety: 55s script uses >=4 worlds, never >2 consecutive identical worlds, and never picks cradle_light without birth/newborn context", async () => {
    const full55sScripts = [
      {
        label: "55s varied patience & Akhirah reel",
        title: "Търпението и надеждата в милостта на Аллах",
        scriptText:
          "Когато тежестта на дните ти се струва непоносима, спомни си, че всяко изпитание е проверка на вярата. " +
          "Светът около нас бърза без посока, а времето изтича като пясък между пръстите. " +
          "Затова в тишината на нощта спри за миг, остави телефона и отвори Свещения Коран. " +
          "Вдигни ръце за искрена дуа и потърси спокойствие в намаза в джамията. " +
          "Пътят към успеха е стръмен като изкачване на планина, но Аллах никога не изоставя търпеливите. " +
          "Дори в най-тъмната пустиня светлината на Таухид осветява стъпките на вярващия. " +
          "Всеки наш избор днес ще бъде претеглен на везните в Деня на равносметката. " +
          "Дръж се здраво за истината, пази сърцето си чисто и върви с увереност към вечната награда.",
      },
      {
        label: "55s single-theme nocturnal reflection stress test",
        title: "Тайната на сабъра в тихата нощ",
        scriptText:
          "В тихата нощ сърцето на вярващия търси спокойствие и близост до Всевишния Аллах. " +
          "Мнозина се чувстват уморени и сами, когато тревогите на деня не стихват. " +
          "Но точно в тези моменти на тишина се изгражда истинската духовна сила на сабъра. " +
          "Не губи надежда, когато вратите изглеждат затворени и отговорът се бави. " +
          "Помни, че Всевишният чува всяка скрита въздишка и знае всяка сълза в тъмнината. " +
          "Продължавай да правиш дуа, пази петкратния намаз и уповавай се единствено на Аллах. " +
          "След всяка дълга нощ неизбежно идва зората на облекчението и милостта. " +
          "Остани твърд във вярата си и благодари за всяко благословение в живота си.",
      },
    ];

    for (const tc of full55sScripts) {
      const plan = await buildSabr2DStoryPlan({
        scriptText: tc.scriptText,
        totalDurationSec: 55,
        titleText: tc.title,
        characterMode: "faceless_silhouettes",
        seedHint: tc.label,
      });

      assert.ok(
        plan.beats.length >= 6,
        `${tc.label}: expected >=6 beats for a 55s script, got ${plan.beats.length}`,
      );

      let maxConsecutive = 1;
      let curRun = 1;
      for (let i = 1; i < plan.beats.length; i++) {
        if (plan.beats[i].worldId === plan.beats[i - 1].worldId) {
          curRun++;
          if (curRun > maxConsecutive) maxConsecutive = curRun;
        } else {
          curRun = 1;
        }
      }
      assert.ok(
        maxConsecutive <= 2,
        `${tc.label}: found ${maxConsecutive} consecutive beats on the same worldId (max allowed is 2): [${plan.beats.map((b) => b.worldId).join(", ")}]`,
      );

      const distinctWorlds = new Set(plan.beats.map((b) => b.worldId));
      assert.ok(
        distinctWorlds.size >= 4,
        `${tc.label}: expected at least 4 distinct worlds across 55s reel, got ${distinctWorlds.size}: [${Array.from(distinctWorlds).join(", ")}]`,
      );

      const cradleBeats = plan.beats.filter((b) => b.action === "cradle_light");
      assert.equal(
        cradleBeats.length,
        0,
        `${tc.label}: must NEVER pick cradle_light when birth/newborn is not mentioned, found ${cradleBeats.length}`,
      );
    }
  });

  // 8. Bespoke AI Plate Rendering Path (1242x2208 PNG plates + live weather + transitions)
  await test("Check 8 — Bespoke AI Plate Rendering Path: mock 1242x2208 PNG plates render cleanly with distinct pixel hashes, weather, and transitions", async () => {
    const createMockPlatePng = async (variant: "indigo_emerald" | "amber_terracotta") => {
      const pCanvas = createCanvas(1242, 2208);
      const pCtx = pCanvas.getContext("2d");
      const grad = pCtx.createLinearGradient(0, 0, 0, 2208);
      if (variant === "indigo_emerald") {
        grad.addColorStop(0, "#091836");
        grad.addColorStop(0.5, "#0F4C5C");
        grad.addColorStop(1, "#082032");
      } else {
        grad.addColorStop(0, "#7C2D12");
        grad.addColorStop(0.5, "#EA580C");
        grad.addColorStop(1, "#FACC15");
      }
      pCtx.fillStyle = grad;
      pCtx.fillRect(0, 0, 1242, 2208);

      // Rich geometric architectural bands & textures so the two plates have distinct color + structure
      if (variant === "indigo_emerald") {
        pCtx.fillStyle = "#10B981";
        for (let y = 320; y < 1850; y += 220) {
          pCtx.fillRect(140, y, 962, 68);
        }
        pCtx.strokeStyle = "#38BDF8";
        pCtx.lineWidth = 18;
        pCtx.beginPath();
        pCtx.arc(621, 1080, 360, 0, Math.PI * 2);
        pCtx.stroke();
      } else {
        pCtx.fillStyle = "#FEF08A";
        for (let x = 160; x < 1100; x += 240) {
          pCtx.fillRect(x, 360, 110, 1400);
        }
        pCtx.fillStyle = "#9A3412";
        pCtx.beginPath();
        pCtx.moveTo(0, 1700);
        pCtx.lineTo(420, 1180);
        pCtx.lineTo(860, 1340);
        pCtx.lineTo(1242, 1020);
        pCtx.lineTo(1242, 2208);
        pCtx.lineTo(0, 2208);
        pCtx.closePath();
        pCtx.fill();
      }
      const pngBuffer = pCanvas.toBuffer("image/png");
      assert.ok(pngBuffer.length > 5000, `Mock plate ${variant} PNG must be valid and non-empty`);
      return loadImage(pngBuffer);
    };

    const [plate0Img, plate1Img] = await Promise.all([
      createMockPlatePng("indigo_emerald"),
      createMockPlatePng("amber_terracotta"),
    ]);
    const decodedPlates = new Map<number, any>([
      [0, plate0Img],
      [1, plate1Img],
    ]);

    const platePlan: Sabr2DStoryPlan = {
      version: "sabr_2d_v1",
      totalDurationSec: 12,
      primaryTheme: "bespoke_ai_plates_regression",
      beats: [
        {
          beatIndex: 0,
          startSec: 0,
          endSec: 4,
          spokenText: "Бурята на изпитанието проверява сърцето на вярващия.",
          worldId: "sabr_storm_meadow",
          renderStyle: "cel_outlined",
          action: "walk_storm",
          prop: "umbrella_briefcase",
          kufiColor: "gold",
          cameraMove: "slow_push_in",
          transition: "cut",
          weather: "rain_storm",
          plateShotIndex: 0,
        },
        {
          beatIndex: 1,
          startSec: 4,
          endSec: 8,
          spokenText: "Милостта на Аллах озарява пътя като топла зора.",
          worldId: "sabr_mosque_courtyard",
          renderStyle: "cel_outlined",
          action: "stand_humble",
          prop: "none",
          kufiColor: "emerald",
          cameraMove: "wide_to_hero",
          transition: "dissolve",
          weather: "glow_motes",
          plateShotIndex: 1,
        },
        {
          beatIndex: 2,
          startSec: 8,
          endSec: 12,
          spokenText: "Лъчите на надеждата водят търпеливия през нощта.",
          worldId: "sabr_desert_lantern",
          renderStyle: "cel_outlined",
          action: "lantern_walk",
          prop: "lantern",
          kufiColor: "teal",
          cameraMove: "parallax_drift",
          transition: "whip_slide",
          weather: "light_rays",
          plateShotIndex: 0,
        },
      ],
    };

    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");

    // Beat 0 mid-frame (plateShotIndex: 0, rain_storm)
    ctx.clearRect(0, 0, 1080, 1920);
    const res0 = renderSabr2DWorldFrame(ctx, platePlan, 2.0, 0.7, (w, h) => createCanvas(w, h), decodedPlates);
    assert.equal(res0.beat.plateShotIndex, 0);
    const m0 = measureNonEmptyPixels(ctx, 1080, 1920);
    const h0 = hashCanvasPixels(ctx, 1080, 1920);
    assert.ok(m0.nonBlack > 2000, `Plate 0 frame rendered too few pixels (${m0.nonBlack})`);
    assert.ok(m0.distinctLumaBuckets >= 3, `Plate 0 frame lacks tonal variety (${m0.distinctLumaBuckets})`);

    // Beat 0 -> Beat 1 dissolve transition window
    ctx.clearRect(0, 0, 1080, 1920);
    renderSabr2DWorldFrame(ctx, platePlan, 4.12, 0.55, (w, h) => createCanvas(w, h), decodedPlates);
    const mDissolve = measureNonEmptyPixels(ctx, 1080, 1920);
    assert.ok(mDissolve.nonBlack > 1500, `Dissolve transition rendered too few pixels (${mDissolve.nonBlack})`);

    // Beat 1 mid-frame (plateShotIndex: 1, glow_motes)
    ctx.clearRect(0, 0, 1080, 1920);
    const res1 = renderSabr2DWorldFrame(ctx, platePlan, 6.0, 0.65, (w, h) => createCanvas(w, h), decodedPlates);
    assert.equal(res1.beat.plateShotIndex, 1);
    const m1 = measureNonEmptyPixels(ctx, 1080, 1920);
    const h1 = hashCanvasPixels(ctx, 1080, 1920);
    assert.ok(m1.nonBlack > 2000, `Plate 1 frame rendered too few pixels (${m1.nonBlack})`);
    assert.ok(m1.distinctLumaBuckets >= 3, `Plate 1 frame lacks tonal variety (${m1.distinctLumaBuckets})`);

    assert.notEqual(
      h0.sha256,
      h1.sha256,
      "Plate 0 and Plate 1 rendered frames must produce visibly distinct pixel hashes",
    );
    const rgbDelta =
      Math.abs(h0.meanR - h1.meanR) +
      Math.abs(h0.meanG - h1.meanG) +
      Math.abs(h0.meanB - h1.meanB);
    assert.ok(
      rgbDelta > 25,
      `Expected strong visual color separation between bespoke Plate 0 (cool) and Plate 1 (warm), got RGB delta=${rgbDelta.toFixed(1)}`,
    );

    // Beat 1 -> Beat 2 whip_slide transition window
    ctx.clearRect(0, 0, 1080, 1920);
    renderSabr2DWorldFrame(ctx, platePlan, 8.12, 0.55, (w, h) => createCanvas(w, h), decodedPlates);
    const mWhip = measureNonEmptyPixels(ctx, 1080, 1920);
    assert.ok(mWhip.nonBlack > 1500, `Whip-slide transition rendered too few pixels (${mWhip.nonBlack})`);

    // Beat 2 mid-frame (plateShotIndex: 0, light_rays weather)
    ctx.clearRect(0, 0, 1080, 1920);
    const res2 = renderSabr2DWorldFrame(ctx, platePlan, 10.0, 0.6, (w, h) => createCanvas(w, h), decodedPlates);
    assert.equal(res2.beat.weather, "light_rays");
    const m2 = measureNonEmptyPixels(ctx, 1080, 1920);
    assert.ok(m2.nonBlack > 2000, `Plate 2 (light_rays) frame rendered too few pixels (${m2.nonBlack})`);
  });

  // 9. Smart Bulgarian Caption Preposition Exclusion
  await test("Check 9 — Smart Bulgarian Caption Preposition Exclusion: 1-line captions ending in 'В' / 'КЪМ' render cleanly and BG_WEAK_STOPWORDS excludes weak prepositions", () => {
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");

    const baseBeat: Sabr2DBeatPlan = {
      beatIndex: 0,
      startSec: 0,
      endSec: 6,
      spokenText: "СВЕТЛИНА В СЪРЦЕТО",
      worldId: "sabr_mosque_courtyard",
      renderStyle: "cel_outlined",
      action: "symbolic_only",
      prop: "none",
      kufiColor: "none",
      cameraMove: "steady_contemplate",
      transition: "cut",
      weather: "glow_motes",
    };
    const voidBeat: Sabr2DBeatPlan = {
      ...baseBeat,
      worldId: "sabr_void_stage",
      renderStyle: "void_glow",
    };

    const captionCases = [
      { label: "1-line ending in 'В'", line: "ВЯРАТА В", words: ["ВЯРАТА", "В"] },
      { label: "1-line ending in 'КЪМ'", line: "ПЪТЯТ КЪМ", words: ["ПЪТЯТ", "КЪМ"] },
      { label: "3-word 1-line ending in 'В'", line: "НАДЕЖДА СИЛА В", words: ["НАДЕЖДА", "СИЛА", "В"] },
      { label: "3-word 1-line ending in 'КЪМ'", line: "ТЪРПЕНИЕ ВОДИ КЪМ", words: ["ТЪРПЕНИЕ", "ВОДИ", "КЪМ"] },
    ];

    for (const beat of [baseBeat, voidBeat]) {
      for (const tc of captionCases) {
        const track: Structured3DTextTrack = {
          titleLines: [tc.line],
          cues: [
            {
              startSec: 0,
              endSec: 4,
              lines: [tc.line],
              words: tc.words.map((w, idx) => ({
                word: w,
                startSec: idx * 0.8,
                endSec: (idx + 1) * 0.8,
              })),
            },
          ],
        };
        ctx.clearRect(0, 0, 1080, 1920);
        ctx.fillStyle = "#080B12";
        ctx.fillRect(0, 0, 1080, 1920);
        drawSabr2DTitleAndCaptions(ctx, track, 1.0, beat, 6, "الصَّبْرُ", "@orhan.islam");
        const metrics = measureNonEmptyPixels(ctx, 1080, 1920);
        assert.ok(
          metrics.nonBlack > 100,
          `Expected visible caption pixels for ${tc.label} (${beat.renderStyle}), got ${metrics.nonBlack}`,
        );
      }
    }

    const rendererPath = path.join(process.cwd(), "src", "lib", "motion-graphics-renderer.ts");
    const rendererSrc = fs.readFileSync(rendererPath, "utf-8");
    assert.ok(
      rendererSrc.includes("BG_WEAK_STOPWORDS"),
      "motion-graphics-renderer.ts must define BG_WEAK_STOPWORDS for smart Bulgarian caption gold-focus selection",
    );
    assert.ok(
      /BG_WEAK_STOPWORDS[\s\S]{0,600}["']в["']/iu.test(rendererSrc) &&
        /BG_WEAK_STOPWORDS[\s\S]{0,600}["']към["']/iu.test(rendererSrc),
      "BG_WEAK_STOPWORDS must include weak Bulgarian prepositions 'в'/'В' and 'към'/'КЪМ'",
    );
    assert.ok(
      rendererSrc.includes("findSabrSingleLineGoldTokenIndex"),
      "motion-graphics-renderer.ts must use findSabrSingleLineGoldTokenIndex to skip weak trailing prepositions",
    );
  });

  console.log(`\n✅ ALL ${passed} PURE 2D SABR CINEMA ENGINE & CI REGRESSION CHECKS PASSED!`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\n❌ Sabr 2D verification failed:", err);
    process.exit(1);
  });
