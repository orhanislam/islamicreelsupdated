import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { DEFAULT_AUTOPILOT_CONFIG } from "../autopilot.functions";
import { DEFAULT_KIDS_CINEMA_SELECTION } from "../../components/kids-cinema-selection";
import { drawSabr2DTitleAndCaptions, normalizeSabrTwoLines } from "../motion-graphics-renderer";
import { POST_RENDER_VISION_QA_SYSTEM_RULES } from "../post-render-qa";
import type { Structured3DTextTrack } from "../remotion-edl-director";
import { parseSabr2DVisionAudit } from "../sabr-2d-ai-plates";
import {
  ALL_SABR_2D_WORLDS,
  renderSabr2DWorldFrame,
  type Sabr2DBeatPlan,
  type Sabr2DStoryPlan,
  type Sabr2DWorldId,
} from "../sabr-2d-worlds";
import {
  applySabrStudioCinemaGrade,
  createSabrLiveCanvasApi,
} from "../sabr-2d-live-api";
import {
  compileSabrLiveCode,
  doesSabrBeatRequireSymbolicOnly,
  sanitizeSabrLiveCode,
  verifySabrLiveBeatFn,
  type CompiledSabrLiveBeatFn,
} from "../sabr-2d-live-codegen";
import {
  computeSabrZeroSlipWalkPlacement,
  drawSabr2DStickman,
  solveSabr2DStickmanSkeleton,
  type Sabr2DGarmentColor,
} from "../sabr-2d-stickman-rig";
import { buildSabr2DStoryPlan } from "../sabr-2d-director";
import { getStudioSystemHealthDirect } from "../system-health.functions";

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

function captureSampledRgb(ctx: any, width: number, height: number): Uint8Array {
  const data = ctx.getImageData(0, 0, width, height).data;
  const count = Math.ceil(data.length / 256);
  const out = new Uint8Array(count * 3);
  let j = 0;
  for (let i = 0; i < data.length; i += 256) {
    out[j++] = data[i];
    out[j++] = data[i + 1];
    out[j++] = data[i + 2];
  }
  return out;
}

function measureSampledMad(a: Uint8Array, b: Uint8Array): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += Math.abs(a[i] - b[i]);
  }
  return sum / len;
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

    const worldSet = new Set<Sabr2DWorldId>(ALL_SABR_2D_WORLDS);
    assert.equal(ALL_SABR_2D_WORLDS.length, 352, "ALL_SABR_2D_WORLDS must contain all 352 living worlds");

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
        assert.ok(worldSet.has(beat.worldId), `Beat #${i} worldId "${beat.worldId}" must be one of the 16 Sabr 2D worlds`);
        assert.ok(beat.endSec > beat.startSec, `Beat #${i} must have positive duration`);
        assert.ok(beat.startSec >= prevEnd - 0.05, `Beat #${i} must not overlap previous beat`);
        assert.ok(beat.renderStyle === "void_glow" || beat.renderStyle === "cel_outlined");
        prevEnd = beat.endSec;
      }
    }
  });

  // 3. Strict Salafi Halal Guardrail: Prophets, Bulgarian Salawat, Sahabah, Angels, Allah's Essence -> action === "symbolic_only"
  await test("buildSabr2DStoryPlan strictly locks action === 'symbolic_only' for Prophets, Salawat honorifics, Sahabah, Angels & Allah's Essence", async () => {
    const sensitiveScripts = [
      {
        label: "Prophet Muhammad ﷺ + Bulgarian Salawat",
        titleText: "Пратеникът Мухаммед ﷺ",
        matchRe: /(пратеник|мухаммед|ﷺ|мир\s+да\s+бъде\s+с\s+него)/iu,
        scriptText:
          "Пратеникът на Аллах, мир да бъде с него, казва: търпението е светлина и милост за вярващия.",
      },
      {
        label: "Sahabah honorific (Аллах да е доволен)",
        titleText: "Сподвижниците на Пратеника",
        matchRe: /(ебу\s+хурейра|аллах\s+да\s+е\s+доволен|сподвижни)/iu,
        scriptText:
          "Ебу Хурейра, Аллах да е доволен от него, предава благословен хадис за петъчния час.",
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

  // 4. All 16 Sabr 2D worlds render non-empty 1080x1920 frames AND exhibit real intra-scene 60fps animation
  await test("all 16 Sabr 2D worlds render rich 1080x1920 frames with verified real-time intra-scene animation", () => {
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
      {
        beatIndex: 8,
        startSec: 24,
        endSec: 27,
        spokenText: "Времето изтича като пясък в благословения час.",
        worldId: "sabr_hourglass_sanctuary",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "dissolve",
        weather: "glow_motes",
      },
      {
        beatIndex: 9,
        startSec: 27,
        endSec: 30,
        spokenText: "Сянката на слънчевия часовник бележи петъчния час.",
        worldId: "sabr_sundial_courtyard",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "parallax_drift",
        transition: "cut",
        weather: "light_rays",
      },
      {
        beatIndex: 10,
        startSec: 30,
        endSec: 33,
        spokenText: "Свещеният Коран осветява сърцето на вярващия.",
        worldId: "sabr_mushaf_rehal_light",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "dissolve",
        weather: "glow_motes",
      },
      {
        beatIndex: 11,
        startSec: 33,
        endSec: 36,
        spokenText: "Искреното покаяние разкъсва оковите на греха.",
        worldId: "sabr_breaking_chains_void",
        renderStyle: "void_glow",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "dramatic_pull_out",
        transition: "dip_black",
        weather: "glow_motes",
      },
      {
        beatIndex: 12,
        startSec: 36,
        endSec: 39,
        spokenText: "Вратите на милостта се отварят за искрената дуа.",
        worldId: "sabr_opening_arch_doors",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "wide_to_hero",
        transition: "dissolve",
        weather: "light_rays",
      },
      {
        beatIndex: 13,
        startSec: 39,
        endSec: 42,
        spokenText: "Нощното спокойствие носи мир и искрено поклонение.",
        worldId: "sabr_fountain_ripples_night",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "steady_contemplate",
        transition: "dissolve",
        weather: "stars",
      },
      {
        beatIndex: 14,
        startSec: 42,
        endSec: 45,
        spokenText: "След всяка нощ на изпитания идва зората на облекчението.",
        worldId: "sabr_olive_cliff_dawn",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "parallax_drift",
        transition: "dissolve",
        weather: "wind_leaves",
      },
      {
        beatIndex: 15,
        startSec: 45,
        endSec: 48,
        spokenText: "Пречистата хармония на сътворението свидетелства за Единия Аллах.",
        worldId: "sabr_geometric_girih_dome",
        renderStyle: "void_glow",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "dip_black",
        weather: "glow_motes",
      },
      {
        beatIndex: 16,
        startSec: 48,
        endSec: 51,
        spokenText: "Дъждът по витражната арка напомня за спокойствието в нощната дуа.",
        worldId: "sabr_rain_window_contemplation",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "arch_door_wipe",
        weather: "none",
      },
      {
        beatIndex: 17,
        startSec: 51,
        endSec: 54,
        spokenText: "Тихата вода на оазиса отразява чистото звездно небе.",
        worldId: "sabr_oasis_reflection_mirror",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "steady_contemplate",
        transition: "match_cut_circle",
        weather: "stars",
      },
      {
        beatIndex: 18,
        startSec: 54,
        endSec: 57,
        spokenText: "Полезното знание осветява пътя на вярващия.",
        worldId: "sabr_ancient_library_scrolls",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "parallax_drift",
        transition: "ink_paper_dissolve",
        weather: "glow_motes",
      },
      {
        beatIndex: 19,
        startSec: 57,
        endSec: 60,
        spokenText: "Каменният мост над мъгливата долина води към светлия хоризонт.",
        worldId: "sabr_bridge_over_mist_valley",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "low_angle_rise",
        transition: "light_flare_bloom",
        weather: "light_rays",
      },
      {
        beatIndex: 20,
        startSec: 60,
        endSec: 63,
        spokenText: "Светлината на напътствието свети стабилно над бурното море.",
        worldId: "sabr_lighthouse_dark_sea",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "pan_right_reveal",
        transition: "shadow_curtain_sweep",
        weather: "rain_storm",
      },
      {
        beatIndex: 21,
        startSec: 63,
        endSec: 66,
        spokenText: "Дълбоките корени на Таухид държат сърцето непоклатимо в буря.",
        worldId: "sabr_cedar_roots_storm",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "dramatic_pull_out",
        transition: "whip_vertical_rise",
        weather: "wind_leaves",
      },
      {
        beatIndex: 22,
        startSec: 66,
        endSec: 69,
        spokenText: "Компасът на вярващия сочи винаги към вечния дом.",
        worldId: "sabr_starry_compass_dunes",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "match_cut_circle",
        weather: "stars",
      },
      {
        beatIndex: 23,
        startSec: 69,
        endSec: 72,
        spokenText: "След мрака на тревогата идва сиянието на зората.",
        worldId: "sabr_candle_to_dawn_arch",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "tilt_up_sky",
        transition: "light_flare_bloom",
        weather: "light_rays",
      },
      {
        beatIndex: 24,
        startSec: 72,
        endSec: 75,
        spokenText: "Планинският водопад тече непрестанно с милостта на Аллах.",
        worldId: "sabr_mountain_waterfall_mist",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "split_shutter_open",
        weather: "light_rays",
      },
      {
        beatIndex: 25,
        startSec: 75,
        endSec: 78,
        spokenText: "Полумесецът над минарето блести в утринната зора.",
        worldId: "sabr_crescent_minaret_dawn",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "tilt_up_sky",
        transition: "diagonal_light_slice",
        weather: "glow_motes",
      },
      {
        beatIndex: 26,
        startSec: 78,
        endSec: 81,
        spokenText: "Слънчевите лъчи преминават през каменните арки на двора.",
        worldId: "sabr_courtyard_colonnade_sun",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "parallax_drift",
        transition: "zoom_portal_dive",
        weather: "light_rays",
      },
      {
        beatIndex: 27,
        startSec: 81,
        endSec: 84,
        spokenText: "Изворът съживява сухата и напукана земя с позволението на Аллах.",
        worldId: "sabr_cracked_earth_spring",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "hero_medium_focus",
        transition: "vertical_blinds_reveal",
        weather: "glow_motes",
      },
      {
        beatIndex: 28,
        startSec: 84,
        endSec: 87,
        spokenText: "Далечните светлини на хоризонта показват верния път.",
        worldId: "sabr_desert_caravan_horizon",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "wide_to_hero",
        transition: "arch_door_wipe",
        weather: "stars",
      },
      {
        beatIndex: 29,
        startSec: 87,
        endSec: 90,
        spokenText: "Чистото сърце отразява светлината на Истината като изчистено огледало.",
        worldId: "sabr_copper_mirror_clearing",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "match_cut_circle",
        weather: "glow_motes",
      },
      {
        beatIndex: 30,
        startSec: 90,
        endSec: 93,
        spokenText: "Всяко добро дело се записва без пропуск.",
        worldId: "sabr_qalam_ink_parchment",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "action_closeup_frame",
        transition: "ink_paper_dissolve",
        weather: "glow_motes",
      },
      {
        beatIndex: 31,
        startSec: 93,
        endSec: 96,
        spokenText: "Кипарисите устояват спокойно под проливния дъжд.",
        worldId: "sabr_cypress_avenue_rain",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "parallax_drift",
        transition: "shadow_curtain_sweep",
        weather: "rain_storm",
      },
      {
        beatIndex: 32,
        startSec: 96,
        endSec: 99,
        spokenText: "Светлината през михраба изпълва сърцето със спокойствие.",
        worldId: "sabr_stained_mihrab_rays",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "low_angle_rise",
        transition: "light_flare_bloom",
        weather: "light_rays",
      },
      {
        beatIndex: 33,
        startSec: 99,
        endSec: 102,
        spokenText: "Вълните на нощното море се подчиняват на своя Създател.",
        worldId: "sabr_night_sea_moonpath",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "wide_to_hero",
        transition: "split_shutter_open",
        weather: "stars",
      },
      {
        beatIndex: 34,
        startSec: 102,
        endSec: 105,
        spokenText: "Мъглата в планинската долина се разсейва с утринната светлина.",
        worldId: "sabr_alpine_pines_fog",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "parallax_drift",
        transition: "diagonal_light_slice",
        weather: "wind_leaves",
      },
      {
        beatIndex: 35,
        startSec: 105,
        endSec: 108,
        spokenText: "Вятърът изглажда пясъчните дюни като напомняне за преходния свят.",
        worldId: "sabr_sand_dunes_wind_sweep",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "wide_to_hero",
        transition: "whip_vertical_rise",
        weather: "wind_leaves",
      },
      {
        beatIndex: 36,
        startSec: 108,
        endSec: 111,
        spokenText: "Всяко изпитание с търпение издига стъпало по-високо.",
        worldId: "sabr_stone_steps_clouds",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "low_angle_rise",
        transition: "zoom_portal_dive",
        weather: "light_rays",
      },
      {
        beatIndex: 37,
        startSec: 111,
        endSec: 114,
        spokenText: "Фенерите по каменния мост осветяват спокойната река по залез.",
        worldId: "sabr_lantern_bridge_dusk",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "hero_medium_focus",
        transition: "vertical_blinds_reveal",
        weather: "glow_motes",
      },
      {
        beatIndex: 38,
        startSec: 114,
        endSec: 117,
        spokenText: "Чистата вода на шадървана освежава душата преди молитва.",
        worldId: "sabr_marble_basin_wudu",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "slow_push_in",
        transition: "match_cut_circle",
        weather: "glow_motes",
      },
      {
        beatIndex: 39,
        startSec: 117,
        endSec: 120,
        spokenText: "Тъмните облаци се разтварят пред светлината на Фаджр.",
        worldId: "sabr_dawn_clouds_parting",
        renderStyle: "cel_outlined",
        action: "symbolic_only",
        prop: "none",
        kufiColor: "none",
        cameraMove: "tilt_up_sky",
        transition: "light_flare_bloom",
        weather: "light_rays",
      },
      ...ALL_SABR_2D_WORLDS.slice(40).map((worldId, idx) => ({
        beatIndex: 40 + idx,
        startSec: 120 + idx * 3,
        endSec: 123 + idx * 3,
        spokenText: "Знаменията на Аллах в небесата и земята оживяват сърцето.",
        worldId,
        renderStyle: "cel_outlined" as const,
        action: "symbolic_only" as const,
        prop: "none" as const,
        kufiColor: "none" as const,
        cameraMove: (["slow_push_in", "parallax_drift", "wide_to_hero", "tilt_up_sky"] as const)[idx % 4],
        transition: (
          [
            "radial_clock_sweep",
            "checker_mosaic_fade",
            "curtain_drop_reveal",
            "horizon_split_lift",
            "diamond_iris_open",
            "wave_ripple_wipe",
            "octagonal_star_iris",
            "double_arch_portal_open",
            "diagonal_prism_shutter",
            "sand_wind_drift_wipe",
            "pointed_mihrab_arch_iris",
            "hexagonal_girih_lattice_wipe",
            "twin_curtain_pillar_parting",
            "radial_sunbeam_fan_wipe",
            "crescent_horizon_eclipse_wipe",
            "andalusian_horseshoe_portal",
            "stepped_muqarnas_cascade",
            "prism_spectrum_shutter",
            "timurid_turquoise_ribbed_dome_iris",
            "zellij_eight_fold_rosette_bloom",
            "aqueduct_arcade_colonnade_sweep",
            "silk_scroll_parchment_unroll",
            "cordoba_double_voussoir_arch_reveal",
            "mizan_equilibrium_horizon_split",
            "ablaq_striped_stone_shutter_wipe",
            "geode_crystalline_star_burst_iris",
            "muqarnas_honeycomb_cascade_wipe",
            "hourglass_sand_curtain_dissolve",
            "cypress_arched_colonnade_part",
            "khatam_sixteen_star_bloom_iris",
            "noria_waterwheel_radial_sweep",
            "zellij_eight_star_tessellation_reveal",
            "calligraphy_qalam_diagonal_ribbon_wipe",
            "arched_stone_bridge_keystone_open",
            "bukhara_brick_chevron_wipe",
            "mashrabiya_diamond_lattice_reveal",
            "aqueduct_triple_arch_curtain",
            "compass_rose_radial_sweep",
            "muqarnas_pointed_portal_iris",
            "mashrabiya_hex_lattice_dissolve",
            "silk_loom_horizontal_weave_wipe",
            "astrolabe_meridian_ring_sweep",
            "qamariya_stained_fanlight_iris",
            "keystone_arch_interlock_wipe",
            "woven_loom_shuttle_weave_wipe",
            "clepsydra_ripple_concentric_reveal",
            "crescent_arch_eclipse_wipe",
            "zellige_petal_bloom_iris",
            "vertical_scroll_parchment_unroll",
            "prism_light_curtain_part",
            "rosette_twelve_star_bloom",
            "crescent_horizon_rise",
            "twin_scroll_unroll_wipe",
            "olive_oil_gold_wash",
            "lantern_radial_iris_bloom",
            "mihrab_triple_veil_part",
            "andalusian_star_filigree_iris",
            "celestial_crescent_veil_sweep",
            "courtyard_arch_column_part",
            "muqarnas_dome_petal_iris",
            "qibla_arch_golden_curtain",
            "crescent_star_veil_dissolve",
            "lantern_halo_bloom_wipe",
            "qandil_lantern_bloom_iris",
            "muqarnas_vault_curtain_reveal",
            "calligraphy_gold_ribbon_wipe",
            "mashrabiya_lattice_shutter_part",
            "mihrab_golden_arch_bloom",
            "astrolabe_ring_celestial_sweep",
            "mashrabiya_lattice_bloom",
            "mihrab_golden_curtain_part",
            "crescent_meridian_arc_sweep",
            "zellige_mosaic_diamond_iris",
            "minaret_vertical_dawn_part",
            "crescent_astrolabe_meridian_wipe",
            "saff_colonnade_light_curtain",
            "astrolabe_celestial_ring_iris",
            "kufic_ribbon_diagonal_veil",
            "arabesque_rosette_petal_bloom",
            "sanctuary_twin_arch_slide",
            "qalam_golden_diagonal_veil",
            "mihrab_brass_filigree_iris",
            "pool_ripple_concentric_dissolve",
            "compass_arc_geometric_wipe",
            "muqarnas_starburst_aperture",
            "shadirvan_ripple_curtain_dissolve",
            "cedar_lattice_shutter_reveal",
            "zamzam_ripple_caustic_iris",
            "minbar_geometric_lattice_curtain",
            "mihrab_crescent_sweep_veil",
          ] as const
        )[idx % 90],
        weather: (["glow_motes", "light_rays", "stars", "wind_leaves"] as const)[idx % 4],
      })),
    ];

    assert.deepEqual(
      sampleBeats.map((b) => b.worldId),
      [...ALL_SABR_2D_WORLDS],
      "Test matrix must cover all 352 Sabr 2D worlds",
    );

    const storyPlan: Sabr2DStoryPlan = {
      version: "sabr_2d_v1",
      totalDurationSec: sampleBeats.length * 3,
      primaryTheme: "sabr_and_akhirah",
      headerArabic: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
      beats: sampleBeats,
    };

    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");

    for (const beat of sampleBeats) {
      // Sample early and late intra-scene frames to prove genuine 60fps animation (not static photos)
      const earlyT = beat.startSec + 0.75;
      const lateT = beat.startSec + 2.25;

      ctx.clearRect(0, 0, 1080, 1920);
      const resEarly = renderSabr2DWorldFrame(ctx, storyPlan, earlyT, 0.72, (w, h) => createCanvas(w, h));
      assert.equal(resEarly.beat.worldId, beat.worldId);
      const metrics = measureNonEmptyPixels(ctx, 1080, 1920);
      assert.ok(
        metrics.nonBlack > 1500,
        `World "${beat.worldId}" rendered too few visible pixels (${metrics.nonBlack})`,
      );
      assert.ok(
        metrics.distinctLumaBuckets >= 3,
        `World "${beat.worldId}" lacks visual contrast/tonal variety (${metrics.distinctLumaBuckets} buckets)`,
      );
      const earlyRgb = captureSampledRgb(ctx, 1080, 1920);

      ctx.clearRect(0, 0, 1080, 1920);
      renderSabr2DWorldFrame(ctx, storyPlan, lateT, 0.72, (w, h) => createCanvas(w, h));
      const lateRgb = captureSampledRgb(ctx, 1080, 1920);
      const intraSceneMad = measureSampledMad(earlyRgb, lateRgb);
      const minExpectedMad = beat.beatIndex >= 8 ? 2.0 : 0.8;
      assert.ok(
        intraSceneMad >= minExpectedMad,
        `World "${beat.worldId}" appears too static between t=${earlyT.toFixed(2)}s and t=${lateT.toFixed(2)}s (MAD=${intraSceneMad.toFixed(2)}, min=${minExpectedMad})`,
      );

      // Also exercise beat transition window when beatIndex > 0
      if (beat.beatIndex > 0 && beat.transition !== "cut") {
        ctx.clearRect(0, 0, 1080, 1920);
        renderSabr2DWorldFrame(ctx, storyPlan, beat.startSec + 0.1, 0.5, (w, h) => createCanvas(w, h));
      }
    }
  });

  // 5. GitHub Actions Workflow, Default Live Animation Policy & Dockerfile Pure 2D verification
  await test(".github/workflows/nur-autopilot-24x7.yml, render.functions.ts, and Dockerfile default to live 60fps 2D procedural animation without AI photo slideshows", () => {
    const repoRoot = process.cwd();
    const workflowPath = path.join(repoRoot, ".github", "workflows", "nur-autopilot-24x7.yml");
    const workflowText = fs.readFileSync(workflowPath, "utf-8");

    assert.ok(workflowText.includes("sabr_stories_2d"), "Workflow must default to sabr_stories_2d");
    assert.ok(workflowText.includes("faceless_silhouettes"), "Workflow must default to faceless_silhouettes");
    assert.ok(
      workflowText.includes('DISABLE_SABR_2D_AI_PLATES: "true"'),
      "Workflow must explicitly disable static AI photo slideshows (DISABLE_SABR_2D_AI_PLATES: \"true\")",
    );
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

    const renderFunctionsPath = path.join(repoRoot, "src", "lib", "render.functions.ts");
    const renderFunctionsText = fs.readFileSync(renderFunctionsPath, "utf-8");
    assert.ok(
      renderFunctionsText.includes('process.env.ENABLE_SABR_2D_AI_PLATES === "true"'),
      "render.functions.ts must gate static AI plates behind explicit ENABLE_SABR_2D_AI_PLATES opt-in",
    );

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

  // 10. Friday Dua Hadith #935 Regression: >=8 distinct living worlds, zero AGE counters, pure inanimate & Prophet/Salawat beats locked symbolic_only
  await test("Check 10 — Friday Dua Hadith #935 Regression: uses >=8 distinct living worlds, 0 AGE counters, and locks Prophet/Salawat + pure inanimate worlds to symbolic_only", async () => {
    const fridayDuaScript =
      "Има един благословен час в петъчния ден, в който никоя искрена дуа не остава без отговор. " +
      "Пратеникът на Аллах, мир да бъде с него, казва: в петък има един час, който ако мюсюлманинът улучи, докато стои в намаз и моли Аллах за добро, Аллах непременно ще му го даде. " +
      "Този достоверен хадис е записан в Сахих ал-Бухари, хадис номер 935. " +
      "Учените от сунната посочват, че най-надеждното време за този благословен час е последният час след следобедния намаз Икиндия, точно преди залез слънце. " +
      "Затова в петък привечер остави светските грижи, обърни се към Кибла и вдигни ръце с искрено сърце. " +
      "Поискай прошка за греховете си, твърдост във вярата, здраве за семейството си и наградата на Рая. " +
      "Помни, че вратите на милостта са широко отворени за всеки, който се обърне към Всевишния Аллах с тауаккул и смирение. " +
      "Не пропускай този петъчен час и сподели напомнянето, за да бъде благословение и за другите.";

    const plan = await buildSabr2DStoryPlan({
      scriptText: fridayDuaScript,
      totalDurationSec: 55,
      titleText: "Благословеният петъчен час за дуа — Сахих ал-Бухари 935",
      characterMode: "faceless_silhouettes",
      seedHint: "friday_dua_bukhari_935",
    });

    const distinctWorlds = new Set(plan.beats.map((b) => b.worldId));
    assert.ok(
      distinctWorlds.size >= 8,
      `Expected >=8 distinct living worlds on 55s Friday Dua script, got ${distinctWorlds.size}: [${Array.from(distinctWorlds).join(", ")}]`,
    );

    const ageCounters = plan.beats.filter(
      (b) => b.counterHud && /(възраст|години|age|years)/iu.test(b.counterHud.label),
    );
    assert.equal(
      ageCounters.length,
      0,
      `Friday Dua Hadith #935 must NEVER render spurious AGE/ВЪЗРАСТ counters, found ${ageCounters.length}`,
    );

    const pureInanimateWorlds = new Set<Sabr2DWorldId>([
      "sabr_hourglass_sanctuary",
      "sabr_sundial_courtyard",
      "sabr_mushaf_rehal_light",
      "sabr_breaking_chains_void",
      "sabr_opening_arch_doors",
      "sabr_fountain_ripples_night",
      "sabr_olive_cliff_dawn",
      "sabr_geometric_girih_dome",
    ]);
    for (const beat of plan.beats) {
      if (pureInanimateWorlds.has(beat.worldId)) {
        assert.equal(
          beat.action,
          "symbolic_only",
          `Pure inanimate living world "${beat.worldId}" must ALWAYS be locked to action="symbolic_only"`,
        );
      }
      if (/(пратеник|мир\s+да\s+бъде\s+с\s+него)/iu.test(beat.spokenText)) {
        assert.equal(
          beat.action,
          "symbolic_only",
          `Prophet/Salawat beat "${beat.spokenText}" must be locked to action="symbolic_only"`,
        );
      }
    }
  });

  // 11. Duplicate Caption Stutter Deduplication + Strict Salafi & Temporal Motion QA Guards
  await test("Check 11 — Caption stutter deduplication and strict Salafi/motion QA rules reject tasbih, magic lamps, realistic anatomy & frozen slideshows", () => {
    const deduped = normalizeSabrTwoLines(["ХАДИС, ХАДИС НОМЕР 935."], false);
    const flatWords = deduped.flat().map((t) => t.text);
    assert.deepEqual(
      flatWords,
      ["ХАДИС", "НОМЕР", "935."],
      `Expected stutter duplicate "ХАДИС, ХАДИС НОМЕР 935." to collapse cleanly without stray comma, got ${JSON.stringify(flatWords)}`,
    );

    // Verify Salafi vision plate audit rejects tasbih/prayer beads & Aladdin magic lamps
    const auditTasbih = parseSabr2DVisionAudit(
      JSON.stringify({
        hasFacialFeatures: false,
        hasHumanFigure: false,
        hasWomanOrGirl: false,
        hasInfantOrBaby: false,
        hasAnimalOrBird: false,
        hasMusicalInstrument: false,
        hasOccultOrNonIslamicSymbol: false,
        hasTasbihOrMagicLamp: true,
        hasReadableTextOrLetters: false,
        is3DPlasticOrPhotoreal: false,
        isBrokenOrBlank: false,
        notes: "prayer beads visible",
      }),
      { allowHumanFigure: true },
    );
    assert.equal(auditTasbih.ok, false);
    assert.ok(
      auditTasbih.reasons.includes("tasbih_or_magic_lamp"),
      `Expected tasbih_or_magic_lamp rejection reason, got ${JSON.stringify(auditTasbih.reasons)}`,
    );

    // Verify post-render vision QA rules explicitly ban tasbih, genie lamps, duplicate caption words & static slideshows
    assert.match(POST_RENDER_VISION_QA_SYSTEM_RULES, /(тасбих|броеница|tasbih)/iu);
    assert.match(POST_RENDER_VISION_QA_SYSTEM_RULES, /(аладин|джин|aladdin)/iu);
    assert.match(POST_RENDER_VISION_QA_SYSTEM_RULES, /(ХАДИС,\s*ХАДИС|дублирани)/iu);
    assert.match(POST_RENDER_VISION_QA_SYSTEM_RULES, /(слайдшоу|статични)/iu);

    // Verify post-render temporal motion audit includes intra-scene short-interval slideshow detection
    const qaSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "post-render-qa.ts"), "utf-8");
    assert.ok(
      qaSrc.includes("intraSceneWindowSec") || qaSrc.includes("0.45"),
      "post-render-qa.ts must include intra-scene short-interval temporal motion probes to reject static slideshows",
    );
  });

  // 12. Live Speech-Driven 60fps 2D Animation Codegen (Sanitizer, Salafi Guards, VM Sandbox, 5-Keyframe Motion & Pipeline Wiring)
  await test("Check 12 — Live Speech-Driven 60fps 2D Codegen enforces Salafi rules, compiles in VM sandbox, passes 5-keyframe motion/distinctness, and wires into pipeline", async () => {
    // 12a. Salafi symbolic-only lock covers Prophet + Bulgarian Salawat + Sahabah + Angels
    assert.equal(doesSabrBeatRequireSymbolicOnly({ spokenText: "Пратеникът на Аллах, мир да бъде с него, казва:" }), true);
    assert.equal(doesSabrBeatRequireSymbolicOnly({ spokenText: "Ебу Хурейра, Аллах да е доволен от него, предава:" }), true);
    assert.equal(doesSabrBeatRequireSymbolicOnly({ spokenText: "Ангел Джибрил донесе откровението." }), true);
    assert.equal(doesSabrBeatRequireSymbolicOnly({ spokenText: "Вдигни ръце с искрено сърце за дуа." }), false);
    assert.equal(
      doesSabrBeatRequireSymbolicOnly({ spokenText: "Вдигни ръце с искрено сърце за дуа.", characterMode: "none" }),
      true,
    );

    // 12b. Sanitizer accepts clean live 60fps code (including benign variable name `fs`) and blocks all Salafi/security violations
    const cleanSymbolicCode = `
      const fs = api.lerp(1.0, 1.09, api.easeInOut(p));
      api.camera(fs, api.lerp(-18, 18, p), 0, 0);
      api.sky("#071124", "#152B4E", "#2D4663", "#F4C96A", 1260);
      api.stars(55, 7, 920, 0.85);
      api.celestial("crescent", 820, 320, 48, 1);
      api.horizon("mosque_skyline", 1180, "#0F1E36", "#E6BE68", 3);
      api.ground(1220, "#122138", "#E6BE68", "marble_tiles");
      api.hourglass(540, 960, 1.05, p);
      api.particles("rising_motes", 28, "#FCE29B", 460, 1520);
    `;
    const cleanActorCode = `
      const z = api.lerp(1.02, 1.10, api.easeOut(p));
      api.camera(z, api.lerp(20, -14, p), 0, 0);
      api.sky("#0A1D24", "#1B3F46", "#3E5D58", "#F9C76B", 1320);
      api.clouds(4, 620, 26, "#27474E", "#F9C76B", 0.55);
      api.horizon("hills", 1220, "#132E33", "#E9C46A", 9);
      api.ground(1240, "#173332", "#E9C46A", "stone_courtyard");
      api.oliveTree(220, 1260, 420, 1.1, 0.7);
      api.actor(540, 1440, 1.05, "dua_raised", { facing: 1, kufiColor: "gold", style: "cel_outlined" });
      api.lightShafts(540, 280, 560, 1180, 4, "#FDE29B", 0.24);
      api.particles("golden_sparks", 26, "#FDE29B", 480, 1520);
    `;
    assert.equal(sanitizeSabrLiveCode(cleanSymbolicCode, { allowActor: false }).ok, true);
    assert.equal(sanitizeSabrLiveCode(cleanActorCode, { allowActor: true }).ok, true);
    assert.equal(
      sanitizeSabrLiveCode(cleanActorCode, { allowActor: false }).reason,
      "forbidden_actor_on_symbolic_only_beat",
    );

    const forbiddenSamples: Array<[string, string]> = [
      [`api.sky("#000","#111","#222"); const tasbih = 1; api.glow(540,960,200,"#fff",0.5);`, "forbidden_tasbih_or_prayer_beads"],
      [`api.sky("#000","#111","#222"); const aladdinLamp = 1; api.glow(540,960,200,"#fff",0.5);`, "forbidden_aladdin_or_magic_lamp"],
      [`api.sky("#000","#111","#222"); const eyes = 2; api.glow(540,960,200,"#fff",0.5);`, "forbidden_facial_or_anatomical_feature"],
      [`api.sky("#000","#111","#222"); const bird = 1; api.glow(540,960,200,"#fff",0.5);`, "forbidden_animal_or_bird"],
      [`api.sky("#000","#111","#222"); const guitar = 1; api.glow(540,960,200,"#fff",0.5);`, "forbidden_musical_instrument"],
      [`api.sky("#000","#111","#222"); const nazar = 1; api.glow(540,960,200,"#fff",0.5);`, "forbidden_occult_or_non_islamic_symbol"],
      [`api.sky("#000","#111","#222"); ctx.fillText("AGE 31", 400, 500); api.glow(540,960,200,"#fff",0.5);`, "forbidden_in_art_text"],
      [`api.sky("#000","#111","#222"); const x = Math.random(); api.glow(540,960,200,"#fff",0.5);`, "forbidden_math_random_use_api_rand"],
      [`api.sky("#000","#111","#222"); const p2 = process.env; api.glow(540,960,200,"#fff",0.5);`, "forbidden_node_api"],
    ];
    for (const [badCode, expectedReason] of forbiddenSamples) {
      const res = sanitizeSabrLiveCode(badCode, { allowActor: true });
      assert.equal(res.ok, false, `Expected sanitizer to reject ${expectedReason}`);
      assert.equal(res.reason, expectedReason);
    }

    // 12c. Compile in VM sandbox + verify 5 keyframes (opaque, contrast, macro & short-interval motion, cross-beat distinctness)
    const beat0: Sabr2DBeatPlan = {
      beatIndex: 0,
      startSec: 0,
      endSec: 3,
      spokenText: "Пратеникът на Аллах, мир да бъде с него, казва: в петък има благословен час.",
      worldId: "sabr_hourglass_sanctuary",
      renderStyle: "cel_outlined",
      action: "symbolic_only",
      prop: "none",
      kufiColor: "none",
      cameraMove: "slow_push_in",
      transition: "cut",
      weather: "glow_motes",
      liveCode: cleanSymbolicCode,
    };
    const beat1: Sabr2DBeatPlan = {
      beatIndex: 1,
      startSec: 3,
      endSec: 6,
      spokenText: "Вдигни ръце с искрено сърце за дуа.",
      worldId: "sabr_olive_cliff_dawn",
      renderStyle: "cel_outlined",
      action: "symbolic_only",
      prop: "none",
      kufiColor: "gold",
      cameraMove: "wide_to_hero",
      transition: "dissolve",
      weather: "light_rays",
      liveCode: cleanActorCode,
    };

    const comp0 = await compileSabrLiveCode(cleanSymbolicCode, { allowActor: false, beatSeed: 101 });
    assert.ok(comp0.fn, `Expected symbolic live code to compile: ${comp0.reason}`);
    const check0 = await verifySabrLiveBeatFn(comp0.fn!, beat0);
    assert.equal(check0.ok, true, `Beat 0 verification failed: ${check0.reason}`);
    assert.ok(check0.macroMad >= 1.8 && check0.shortMad >= 0.3, `Expected strong live motion on beat 0`);

    const comp1 = await compileSabrLiveCode(cleanActorCode, { allowActor: true, beatSeed: 202 });
    assert.ok(comp1.fn, `Expected actor live code to compile: ${comp1.reason}`);
    const check1 = await verifySabrLiveBeatFn(comp1.fn!, beat1, { previousMidRgb: check0.midRgb });
    assert.equal(check1.ok, true, `Beat 1 verification failed: ${check1.reason}`);
    assert.ok((check1.crossBeatMad ?? 0) >= 4.5, `Expected distinct visuals between beat 0 and beat 1`);

    // 12d. Render through renderSabr2DWorldFrame (mid-beat + dissolve transition) with compiledLiveScenes
    const liveMap = new Map<number, CompiledSabrLiveBeatFn>([
      [0, comp0.fn!],
      [1, comp1.fn!],
    ]);
    const livePlan: Sabr2DStoryPlan = {
      version: "sabr_2d_v1",
      totalDurationSec: 6,
      primaryTheme: "live_speech_codegen_regression",
      beats: [beat0, beat1],
    };
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");
    for (const sampleT of [1.2, 3.12, 4.5]) {
      ctx.clearRect(0, 0, 1080, 1920);
      renderSabr2DWorldFrame(ctx, livePlan, sampleT, 0.65, (w, h) => createCanvas(w, h), undefined, liveMap);
      const m = measureNonEmptyPixels(ctx, 1080, 1920);
      assert.ok(m.nonBlack > 2000 && m.distinctLumaBuckets >= 4, `Live frame at t=${sampleT}s rendered poorly`);
    }

    // 12e. Verify render.functions.ts & CI workflow default to live speech-driven 60fps codegen
    const renderSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "render.functions.ts"), "utf-8");
    assert.ok(
      renderSrc.includes("generateSabr2DLiveAnimations"),
      "render.functions.ts must invoke generateSabr2DLiveAnimations for live speech-driven 60fps rendering",
    );
    const workflowSrc = fs.readFileSync(path.join(process.cwd(), ".github", "workflows", "nur-autopilot-24x7.yml"), "utf-8");
    assert.ok(
      workflowSrc.includes('ENABLE_SABR_2D_LIVE_CODEGEN: "true"'),
      "nur-autopilot-24x7.yml must set ENABLE_SABR_2D_LIVE_CODEGEN: \"true\"",
    );
  });

  // 13. Studio Cinema V2: Cloaked Flowing-Thobe Rig (5 garments + solid void_glow), 2.5D Multi-Plane Set-Pieces, Safe-Zone Auto-Framing, 3-Beat Anti-Repetition & Kalima-Sync Word Pulse
  await test("Check 13 — Studio Cinema V2: flowing_thobe 5-garment rig & solid void_glow, 2.5D parallax set-pieces, caption safe-zone guards, 3-beat anti-repetition & Kalima-Sync pulse", async () => {
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");

    // 13a. Cloaked flowing_thobe rig across all 5 cel-shaded garment palettes + solid void_glow (zero winding holes)
    const garments: Sabr2DGarmentColor[] = ["ivory", "sand", "slate", "emerald", "navy"];
    const garmentHashes = new Set<string>();
    for (const garmentColor of garments) {
      ctx.fillStyle = "#0A0E18";
      ctx.fillRect(0, 0, 1080, 1920);
      drawSabr2DStickman(ctx, {
        x: 540,
        floorY: 1480,
        scale: 1.08,
        facing: 1,
        tSec: 1.25,
        beatProgress01: 0.45,
        style: "cel_outlined",
        action: "dua_raised",
        prop: "none",
        kufiColor: "gold",
        garmentColor,
        garmentMode: "flowing_thobe",
        voiceEnergy: 0.6,
        drawReflection: true,
      });
      const h = hashCanvasPixels(ctx, 1080, 1920);
      garmentHashes.add(h.sha256);
    }
    assert.equal(
      garmentHashes.size,
      5,
      `Expected 5 distinct rendered thobe palettes across Sabr2DGarmentColor, got ${garmentHashes.size}`,
    );

    // Verify void_glow flowing_thobe renders a 100% solid white torso with ZERO nonzero-winding subtraction holes
    ctx.fillStyle = "#05070D";
    ctx.fillRect(0, 0, 1080, 1920);
    drawSabr2DStickman(ctx, {
      x: 540,
      floorY: 1480,
      scale: 1.08,
      facing: 1,
      tSec: 0.8,
      beatProgress01: 0.5,
      style: "void_glow",
      action: "dua_raised",
      prop: "none",
      kufiColor: "gold",
      garmentMode: "flowing_thobe",
      voiceEnergy: 0.7,
      drawReflection: true,
    });
    const torsoPatch = ctx.getImageData(532, 1250, 16, 80).data;
    let minTorsoLuma = 255;
    for (let i = 0; i < torsoPatch.length; i += 4) {
      const luma = 0.299 * torsoPatch[i] + 0.587 * torsoPatch[i + 1] + 0.114 * torsoPatch[i + 2];
      if (luma < minTorsoLuma) minTorsoLuma = luma;
    }
    assert.ok(
      minTorsoLuma > 200,
      `Expected solid luminous white void_glow thobe torso (zero winding holes), got minTorsoLuma=${minTorsoLuma.toFixed(1)}`,
    );

    // 13b. 2.5D multi-plane parallax & museum-grade Islamic set-pieces + Mushaf 3D mid-turn (pageTurnCycle=0.50)
    ctx.clearRect(0, 0, 1080, 1920);
    const api = createSabrLiveCanvasApi(ctx, {
      p: 0.5,
      t: 3.4,
      voice: 0.68,
      pulse: 0.85,
      beatSeed: 777,
      allowActor: true,
    });
    assert.equal(api.pulse, 0.85);
    assert.ok(api.breath >= 0 && api.breath <= 1);
    api.camera(1.06, -18, 6, 0);
    api.sky("#071326", "#142D4C", "#2A4D6E", "#F5C76B", 1220);
    api.stars(45, 3, 880, 0.8);
    api.horizon("mosque_skyline", 1180, "#0F2138", "#E6BE68", 5);
    api.atmosphereHaze(1190, 180, "#F5C76B", 0.22);
    api.ground(1220, "#13253D", "#E6BE68", "marble_tiles", 0.7);
    api.layer(0.72, () => {
      api.courtyardArcade(1220, 4, "#1C314E", "#E6BE68", "#FDE29B");
      api.minaret(165, 1220, 560, 0.75);
    });
    api.mihrab(830, 1260, 0.85, 0.8);
    api.fountain(250, 1430, 0.9, 0.85);
    api.lecternTable(540, 1520, 420, 190, "#4B2E1E");
    const topY = 1520 - 190 - 12;
    api.mushaf(540, topY - 144 * 0.92, 0.92, 1.0, 0.5, false);
    api.qalamScroll(760, 1460, 0.82, 0.65);
    api.foreground("arch_frame", "#060B16", "#D9B25F");
    api.bokeh(12, "#FCE39C", 0.22);
    applySabrStudioCinemaGrade(ctx, { voice: 0.68, pulse: 0.85 });

    const setPieceMetrics = measureNonEmptyPixels(ctx, 1080, 1920);
    assert.ok(
      setPieceMetrics.nonBlack > 3500 && setPieceMetrics.distinctLumaBuckets >= 6,
      `Expected rich 2.5D studio set-piece rendering, got nonBlack=${setPieceMetrics.nonBlack}, buckets=${setPieceMetrics.distinctLumaBuckets}`,
    );

    // 13c. Top-caption safe-zone auto-framing guards for api.celestial & api.hangingLantern
    const measureBoxLuma = (x: number, y: number, w: number, h: number) => {
      const patch = ctx.getImageData(x, y, w, h).data;
      let sum = 0;
      let max = 0;
      const pxCount = Math.max(1, patch.length / 4);
      for (let i = 0; i < patch.length; i += 4) {
        const l = 0.299 * patch[i] + 0.587 * patch[i + 1] + 0.114 * patch[i + 2];
        sum += l;
        if (l > max) max = l;
      }
      return { avg: sum / pxCount, max };
    };

    ctx.fillStyle = "#060913";
    ctx.fillRect(0, 0, 1080, 1920);
    const guardApi = createSabrLiveCanvasApi(ctx, {
      p: 0.5,
      t: 1.0,
      voice: 0.4,
      pulse: 0.3,
      beatSeed: 42,
      allowActor: false,
    });
    // Request a moon right inside the top caption corridor (540, 250) -> must auto-nudge to outer corner!
    guardApi.celestial("crescent", 540, 250, 50, 1);
    const captionCenterMoon = measureBoxLuma(390, 180, 300, 150);
    const outerCornerMoon = measureBoxLuma(860, 170, 180, 180);
    assert.ok(
      captionCenterMoon.avg < 24 && outerCornerMoon.max > 150,
      `Expected celestial moon at (540,250) to auto-nudge out of top caption zone (centerAvg=${captionCenterMoon.avg.toFixed(1)}, outerMax=${outerCornerMoon.max.toFixed(1)})`,
    );

    ctx.fillStyle = "#060913";
    ctx.fillRect(0, 0, 1080, 1920);
    // Request a ceiling lantern at (540, 0) -> must auto-nudge to outer margin so chain never slices top captions!
    guardApi.hangingLantern(540, 0, 220, 1.0, 0);
    const captionCenterLantern = measureBoxLuma(420, 30, 240, 280);
    const outerMarginLantern = measureBoxLuma(880, 30, 180, 340);
    assert.ok(
      captionCenterLantern.avg < 18 && outerMarginLantern.max > 140,
      `Expected ceiling hangingLantern at (540,0) to auto-nudge out of top caption zone (centerAvg=${captionCenterLantern.avg.toFixed(1)}, outerMax=${outerMarginLantern.max.toFixed(1)})`,
    );

    // 13d. 3-Beat rolling anti-repetition memory (rejects A -> B -> A duplicate 2 beats later) & Kalima-Sync wordPulse01
    const sceneACode = `
      api.camera(api.lerp(1.0, 1.09, api.easeInOut(p)), api.lerp(-20, 20, p), 0, 0);
      api.sky("#071124", "#152B4E", "#2D4663", "#F4C96A", 1240);
      api.horizon("mosque_skyline", 1180, "#0F1E36", "#E6BE68", 3);
      api.ground(1220, "#122138", "#E6BE68", "marble_tiles");
      api.hourglass(540, 960, 1.05, p);
      api.foreground("arch_frame", "#050912", "#D9B25F");
      api.particles("rising_motes", 26, "#FCE29B", 480, 1540);
    `;
    const sceneBCode = `
      api.camera(api.lerp(1.02, 1.11, api.easeOut(p)), api.lerp(22, -16, p), 0, 0);
      api.sky("#1A1026", "#3E2147", "#7A3E48", "#F9B86B", 1280);
      api.clouds(4, 620, 28, "#4A2A52", "#F9B86B", 0.6);
      api.horizon("dunes", 1220, "#3A1F2D", "#F4B266", 9);
      api.ground(1240, "#4B2828", "#F4B266", "desert_sand");
      api.oliveTree(250, 1280, 430, 1.1, 0.7);
      api.fountain(620, 1440, 0.95, 0.85);
      api.foreground("olive_branches", "#12091A", "#E9A95B");
      api.particles("golden_sparks", 26, "#FDE29B", 480, 1520);
    `;
    const dummyBeat: Sabr2DBeatPlan = {
      beatIndex: 0,
      startSec: 0,
      endSec: 3.5,
      spokenText: "Светлината на търпението озарява пътя.",
      worldId: "sabr_hourglass_sanctuary",
      renderStyle: "cel_outlined",
      action: "symbolic_only",
      prop: "none",
      kufiColor: "none",
      cameraMove: "slow_push_in",
      transition: "dissolve",
      weather: "glow_motes",
    };
    const fnA = (await compileSabrLiveCode(sceneACode, { allowActor: false, beatSeed: 301 })).fn!;
    const fnB = (await compileSabrLiveCode(sceneBCode, { allowActor: false, beatSeed: 302 })).fn!;
    const verA = await verifySabrLiveBeatFn(fnA, dummyBeat);
    assert.equal(verA.ok, true, `Scene A failed verification: ${verA.reason}`);
    const verB = await verifySabrLiveBeatFn(fnB, { ...dummyBeat, beatIndex: 1, startSec: 3.5, endSec: 7 }, {
      recentMidRgbs: [verA.midRgb!],
    });
    assert.equal(verB.ok, true, `Scene B failed verification: ${verB.reason}`);
    const verDupA = await verifySabrLiveBeatFn(fnA, { ...dummyBeat, beatIndex: 2, startSec: 7, endSec: 10.5 }, {
      recentMidRgbs: [verA.midRgb!, verB.midRgb!],
    });
    assert.equal(verDupA.ok, false, "Expected duplicate Scene A (2 beats after Scene A) to be rejected by 3-beat memory");
    assert.match(verDupA.reason || "", /2 beat\(s\) ago/i);

    // Verify Kalima-Sync wordPulse01 modulates live frame + active-word caption glow
    const pulseTrack: Structured3DTextTrack = {
      titleLines: ["ТЪРПЕНИЕ И СВЕТЛИНА"],
      cues: [
        {
          startSec: 0,
          endSec: 3.5,
          lines: ["ТЪРПЕНИЕ И СВЕТЛИНА"],
          words: [
            { word: "ТЪРПЕНИЕ", startSec: 0, endSec: 1.2 },
            { word: "И", startSec: 1.2, endSec: 1.8 },
            { word: "СВЕТЛИНА", startSec: 1.8, endSec: 3.5 },
          ],
        },
      ],
    };
    const pulsePlan: Sabr2DStoryPlan = {
      version: "sabr_2d_v1",
      totalDurationSec: 3.5,
      primaryTheme: "kalima_pulse_test",
      beats: [{ ...dummyBeat, liveCode: sceneACode }],
    };
    const pulseLiveMap = new Map<number, CompiledSabrLiveBeatFn>([[0, fnA]]);

    ctx.clearRect(0, 0, 1080, 1920);
    renderSabr2DWorldFrame(ctx, pulsePlan, 0.5, 0.6, (w, h) => createCanvas(w, h), undefined, pulseLiveMap, 0.0);
    drawSabr2DTitleAndCaptions(ctx, pulseTrack, 0.5, dummyBeat, 3.5, "الصَّبْرُ", "@orhan.islam", 0.0);
    const rgbNoPulse = captureSampledRgb(ctx, 1080, 1920);

    ctx.clearRect(0, 0, 1080, 1920);
    renderSabr2DWorldFrame(ctx, pulsePlan, 0.5, 0.6, (w, h) => createCanvas(w, h), undefined, pulseLiveMap, 0.95);
    drawSabr2DTitleAndCaptions(ctx, pulseTrack, 0.5, dummyBeat, 3.5, "الصَّبْرُ", "@orhan.islam", 0.95);
    const rgbWithPulse = captureSampledRgb(ctx, 1080, 1920);

    const pulseMad = measureSampledMad(rgbNoPulse, rgbWithPulse);
    assert.ok(
      pulseMad > 0.05,
      `Expected Kalima-Sync wordPulse01=0.95 to visibly modulate live glow & active word halo (MAD=${pulseMad.toFixed(4)})`,
    );
  });

  // 14. Authentic Sunnah Salah Fiqh (Mandatory Upright Qawmah/I'tidal between Ruku & Sujood, 7-Bone Grounding, Lifted Elbows & 60fps Continuity)
  await test("Check 14 — Sunnah Salah Fiqh & 60fps Biomechanics: mandatory upright Qawmah/I'tidal between Ruku & Sujood, 7-bone Sujood with lifted forearms, planted feet & 240-frame smoothness", () => {
    const floorY = 1480;
    const anchorX = 540;
    const solveAt = (
      action:
        | "salah_ruku_sujood"
        | "salah_qiyam"
        | "salah_ruku"
        | "salah_sujood"
        | "salah_jalsah"
        | "read_mushaf",
      p: number,
      style: "cel_outlined" | "void_glow" = "cel_outlined",
    ) =>
      solveSabr2DStickmanSkeleton({
        x: anchorX,
        floorY,
        scale: 1.0,
        facing: 1,
        tSec: p * 4.0,
        beatProgress01: p,
        style,
        action,
      });

    // 14a. Verify 90° flat-back Ruku' at p=0.16 -> MANDATORY full upright Qawmah / I'tidal at p=0.45 -> Sujood at p=0.88
    const rukuSk = solveAt("salah_ruku_sujood", 0.16);
    assert.ok(
      Math.abs(rukuSk.shoulder.y - rukuSk.pelvis.y) < 12,
      `Expected level 90° horizontal spine in Ruku' (p=0.16), got |shoulder.y - pelvis.y|=${Math.abs(rukuSk.shoulder.y - rukuSk.pelvis.y).toFixed(1)}px`,
    );
    assert.ok(
      Math.abs(rukuSk.headCenter.y - rukuSk.shoulder.y) < 8,
      `Expected head aligned level with spine in Ruku' (Sahih Muslim 498), got deltaY=${Math.abs(rukuSk.headCenter.y - rukuSk.shoulder.y).toFixed(1)}px`,
    );
    const handToKneeRuku = Math.hypot(
      rukuSk.frontHand.x - rukuSk.frontKnee.x,
      rukuSk.frontHand.y - rukuSk.frontKnee.y,
    );
    assert.ok(
      handToKneeRuku < 12,
      `Expected palms gripping kneecaps in Ruku', got dist=${handToKneeRuku.toFixed(1)}px`,
    );

    // Mandatory Qawmah / I'tidal check: character MUST rise ALL THE WAY UP to upright standing before descending to Sujood!
    const qawmahSk = solveAt("salah_ruku_sujood", 0.45);
    const qawmahTorsoRise = qawmahSk.pelvis.y - qawmahSk.shoulder.y;
    const qawmahHeadHeight = floorY - qawmahSk.headCenter.y;
    const qawmahSpineAngle = Math.atan2(
      qawmahSk.shoulder.x - qawmahSk.pelvis.x,
      qawmahSk.pelvis.y - qawmahSk.shoulder.y,
    );
    assert.ok(
      qawmahTorsoRise > 102 && qawmahHeadHeight > 305 && Math.abs(qawmahSpineAngle) < 0.10,
      `Character MUST stand completely upright in Qawmah/I'tidal between Ruku' and Sujood! Got torsoRise=${qawmahTorsoRise.toFixed(1)}px, headH=${qawmahHeadHeight.toFixed(1)}px, spineAng=${qawmahSpineAngle.toFixed(3)}rad`,
    );

    // 14b. Authentic 7-bone Sunnah Sujood (Bukhari 812 & 822): all 4 contact planes on floorY + elbows lifted off mat!
    for (const [label, sk] of [
      ["salah_ruku_sujood p=0.88", solveAt("salah_ruku_sujood", 0.88)],
      ["salah_sujood p=0.75", solveAt("salah_sujood", 0.75)],
    ] as const) {
      const hw = sk.outlineW * 0.5;
      const headBottom = sk.headCenter.y + Math.hypot(sk.headRx * Math.sin(sk.headAngleWorld), sk.headRy * Math.cos(sk.headAngleWorld)) + hw;
      const palmBottom = sk.frontHand.y + sk.armHandR + hw;
      const kneeBottom = sk.frontKnee.y + sk.legKneeR + hw;
      const toeBottom = sk.frontToe.y + sk.footRadius + hw;
      const elbowClearance = floorY - sk.frontElbow.y;

      assert.ok(
        Math.abs(floorY - headBottom) <= 3.5 &&
          Math.abs(floorY - palmBottom) <= 3.5 &&
          Math.abs(floorY - kneeBottom) <= 3.5 &&
          Math.abs(floorY - toeBottom) <= 3.5,
        `Expected all 7 Sunnah Sujood bones on floorY (${label}): headErr=${(floorY - headBottom).toFixed(1)}, palmErr=${(floorY - palmBottom).toFixed(1)}, kneeErr=${(floorY - kneeBottom).toFixed(1)}, toeErr=${(floorY - toeBottom).toFixed(1)}`,
      );
      assert.ok(
        elbowClearance >= 16,
        `Expected elbows/forearms lifted clearly OFF prayer mat in Sujood (Bukhari 822, ${label}), got elbowClearance=${elbowClearance.toFixed(1)}px`,
      );
      assert.ok(
        Math.abs(qawmahSk.frontToe.x - sk.frontToe.x) < 16,
        `Expected planted toes to stay anchored on back of prayer mat (zero backward ice-skating), got drift=${Math.abs(qawmahSk.frontToe.x - sk.frontToe.x).toFixed(1)}px`,
      );
    }

    // Verify void_glow Sujood toes & grounded read_mushaf knees also touch floorY cleanly
    const voidSujood = solveAt("salah_sujood", 0.75, "void_glow");
    assert.ok(
      Math.abs(floorY - (voidSujood.frontToe.y + voidSujood.footRadius)) <= 4.0,
      `Expected void_glow Sujood upright toes grounded on floorY, got err=${(floorY - (voidSujood.frontToe.y + voidSujood.footRadius)).toFixed(1)}px`,
    );
    const mushafSk = solveAt("read_mushaf", 0.50);
    assert.ok(
      Math.abs(floorY - (mushafSk.frontKnee.y + mushafSk.legKneeR + mushafSk.outlineW * 0.5)) <= 3.5,
      `Expected read_mushaf seated knees grounded flush on floorY (zero toe-tip floating)`,
    );

    // 14c. 240-frame 60fps continuity check across entire salah_ruku_sujood cycle (zero ground-lock threshold pops!)
    let prevSk = solveAt("salah_ruku_sujood", 0);
    let maxFrameStep = 0;
    for (let f = 1; f <= 240; f++) {
      const curSk = solveAt("salah_ruku_sujood", f / 240);
      const step = Math.max(
        Math.hypot(curSk.headCenter.x - prevSk.headCenter.x, curSk.headCenter.y - prevSk.headCenter.y),
        Math.hypot(curSk.pelvis.x - prevSk.pelvis.x, curSk.pelvis.y - prevSk.pelvis.y),
        Math.hypot(curSk.frontKnee.x - prevSk.frontKnee.x, curSk.frontKnee.y - prevSk.frontKnee.y),
        Math.hypot(curSk.frontHand.x - prevSk.frontHand.x, curSk.frontHand.y - prevSk.frontHand.y),
      );
      if (step > maxFrameStep) maxFrameStep = step;
      prevSk = curSk;
    }
    assert.ok(
      maxFrameStep < 14,
      `Expected silky 60fps joint continuity across all 240 frames of salah_ruku_sujood (zero ground-lock pops), got maxFrameStep=${maxFrameStep.toFixed(2)}px`,
    );

    // 14d. Render all 4 dedicated Salah pillars cleanly on canvas
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");
    for (const act of ["salah_qiyam", "salah_ruku", "salah_sujood", "salah_jalsah"] as const) {
      ctx.fillStyle = "#080D18";
      ctx.fillRect(0, 0, 1080, 1920);
      drawSabr2DStickman(ctx, {
        x: 540,
        floorY: 1480,
        scale: 1.05,
        facing: 1,
        tSec: 1.8,
        beatProgress01: 0.65,
        style: "cel_outlined",
        action: act,
        garmentColor: "ivory",
        kufiColor: "gold",
      });
      const m = measureNonEmptyPixels(ctx, 1080, 1920);
      assert.ok(m.nonBlack > 150, `Expected ${act} to render visible character + mat pixels`);
    }
  });

  // 15. Zero-Slip 2-Bone IK Walking (0.000px flat & push-off slip), 10 New Actions, 3 New Camera Framings & Live Codegen Auto-Walk
  await test("Check 15 — Zero-Slip Animated-Film Walking (0.000px foot-slip across all 5 walk actions), 10 new believer actions, 3 new multi-angle camera moves & Live Codegen auto-walk", async () => {
    const walkActions = [
      "walk_storm",
      "walk_suitcase",
      "climb_burden",
      "lantern_walk",
      "walk_courtyard_brisk",
    ] as const;

    for (const act of walkActions) {
      const beatDur = 3.2;
      const scale = 0.875;
      const wpEnd = computeSabrZeroSlipWalkPlacement({
        baseX: 485,
        progress01: 1,
        beatDurationSec: beatDur,
        scale,
        facing: 1,
        action: act,
      });
      assert.ok(wpEnd.tau >= 2.0, `Expected >=2 steps in ${act}, got tau=${wpEnd.tau}`);

      const pA = 0.18 / wpEnd.tau;
      const pFlat = 0.62 / wpEnd.tau;
      const pPush = 0.88 / wpEnd.tau;
      const [wA, wFlat, wPush] = [pA, pFlat, pPush].map((pr) =>
        computeSabrZeroSlipWalkPlacement({
          baseX: 485,
          progress01: pr,
          beatDurationSec: beatDur,
          scale,
          facing: 1,
          action: act,
        }),
      );
      const [skA, skFlat, skPush] = [
        [pA, wA],
        [pFlat, wFlat],
        [pPush, wPush],
      ].map(([pr, ww]: any) =>
        solveSabr2DStickmanSkeleton({
          x: ww.x,
          floorY: 1600,
          scale,
          facing: 1,
          tSec: pr * beatDur,
          beatProgress01: pr,
          walkCycle: ww.walkCycle,
          style: "cel_outlined",
          action: act,
        }),
      );

      const flatAnkleSlipPx = Math.abs(skFlat.frontAnkle.x - skA.frontAnkle.x);
      const pushToeSlipPx = Math.abs(skPush.frontToe.x - skA.frontToe.x);
      assert.ok(
        flatAnkleSlipPx < 0.001 && pushToeSlipPx < 0.001,
        `Expected 0.000px foot-slip for ${act}, got flatAnkle=${flatAnkleSlipPx.toFixed(6)}px, pushToe=${pushToeSlipPx.toFixed(6)}px`,
      );
    }

    // Render all 10 new believer actions across the 3 new multi-angle camera framings
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");
    const newActionBeats: Array<{
      worldId: Sabr2DWorldId;
      action: Sabr2DBeatPlan["action"];
      prop: Sabr2DBeatPlan["prop"];
      cameraMove: Sabr2DBeatPlan["cameraMove"];
    }> = [
      { worldId: "sabr_mosque_courtyard", action: "walk_courtyard_brisk", prop: "lantern", cameraMove: "tracking_stride_follow" },
      { worldId: "sabr_mosque_courtyard", action: "make_wudu_shadirvan", prop: "wudu_basin", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_mosque_courtyard", action: "give_sadaqah_chest", prop: "sadaqah_box", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_mosque_courtyard", action: "console_brother_shoulder", prop: "brother_companion", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_night_room", action: "write_reflection_qalam", prop: "scholar_desk", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_night_room", action: "pour_tea_hospitality", prop: "hospitality_tray", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_mountain_ascent", action: "set_down_burden_relief", prop: "burden_stone", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_mountain_ascent", action: "gaze_horizon_contemplate", prop: "walking_staff", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_desert_lantern", action: "plant_olive_sapling", prop: "olive_sapling", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_void_stage", action: "open_sanctuary_doors", prop: "glowing_light", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_fez_zellij_courtyard_cedar_eaves", action: "share_dates_iftar", prop: "dates_bowl", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_high_altitude_observatory_stone_terrace", action: "study_celestial_astrolabe", prop: "brass_astrolabe", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_medina_palm_well_stone_enclosure", action: "draw_well_water", prop: "well_bucket", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_samarkand_turquoise_registan_courtyard", action: "sweep_sanctuary_courtyard", prop: "courtyard_broom", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_silk_road_brick_caravanserai_iwans", action: "weigh_just_balance", prop: "mizan_scale", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_cordoba_red_white_double_arch_hall", action: "light_courtyard_lantern", prop: "standing_stone_lantern", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_damascus_courtyard_citron_fountain_tiles", action: "pour_clay_jug_water", prop: "clay_water_pitcher", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_ancient_manuscript_bindery_arch_alcove", action: "bind_leather_manuscript", prop: "manuscript_folio", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_kairouan_great_mosque_ribbed_courtyard", action: "unroll_prayer_rug", prop: "rolled_prayer_mat", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_isfahan_shah_mosaic_cobalt_iwan", action: "tend_lantern_wick", prop: "brass_lantern_stand", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_sinai_granite_summit_dawn_overlook", action: "inspect_compass_qibla", prop: "qibla_compass", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_mediterranean_olive_press_stone_vault", action: "harvest_olive_basket", prop: "olive_harvest_basket", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_bukhara_kalyan_brick_arcade_twilight", action: "carve_wooden_rahle", prop: "carved_rahle_stand", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_sarajevo_bascarsija_sebilj_lantern_evening", action: "offer_warm_bread_basket", prop: "warm_bread_basket", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_mostar_stone_arch_river_mist_dawn", action: "mend_stone_courtyard_wall", prop: "mason_trowel_stone", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_tombouctou_sankore_earth_library_court", action: "carry_scholar_book_stack", prop: "scholar_book_stack", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_edirne_selimiye_stained_glass_arcade", action: "unseal_wisdom_scroll", prop: "parchment_scroll", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_bukhara_kalyan_brick_minaret_dawn", action: "check_brass_sundial", prop: "stone_sundial_plinth", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_konya_karatay_turquoise_tile_portal", action: "sharpen_reed_qalam", prop: "qalam_ink_tray", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_sarajevo_bascarsija_copper_lane_dusk", action: "offer_warm_bread", prop: "woven_bread_cloth", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_granada_albaicin_whitewash_cistern_lane", action: "water_courtyard_sapling", prop: "copper_watering_can", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_tunis_zaytuna_limestone_colonnade_fajr", action: "roll_calligraphy_scroll", prop: "parchment_scroll_tube", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_chefchaouen_indigo_stepped_archway_twilight", action: "hang_courtyard_lantern", prop: "hooked_courtyard_lantern", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_zanzibar_coral_stone_veranda_ocean_dawn", action: "weave_palm_prayer_mat", prop: "woven_palm_mat_loom", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_shumen_tombul_blue_tile_courtyard_spring", action: "water_olive_sapling", prop: "brass_watering_can", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_aleppo_stone_vaulted_khan_courtyard_lanterns", action: "tie_travel_satchel", prop: "leather_travel_satchel", cameraMove: "action_closeup_frame" },
      { worldId: "sabr_istanbul_suleymaniye_courtyard_rain_arches", action: "hold_lantern_high", prop: "elevated_brass_lantern", cameraMove: "hero_medium_focus" },
      { worldId: "sabr_damascus_umayyad_gold_mosaic_arcade", action: "fold_clean_garment", prop: "folded_linen_thobe", cameraMove: "action_closeup_frame" },
    ];

    for (let i = 0; i < newActionBeats.length; i++) {
      const spec = newActionBeats[i];
      const beat: Sabr2DBeatPlan = {
        beatIndex: 0,
        startSec: 0,
        endSec: 3.4,
        spokenText: "Доброто дело носи светлина.",
        worldId: spec.worldId,
        renderStyle: "cel_outlined",
        action: spec.action,
        prop: spec.prop,
        kufiColor: "emerald",
        cameraMove: spec.cameraMove,
        transition: "cut",
        weather: "glow_motes",
      };
      const plan: Sabr2DStoryPlan = {
        version: "sabr_2d_v1",
        totalDurationSec: 3.4,
        primaryTheme: "sabr_and_good_deeds",
        headerArabic: "وَافْعَلُوا الْخَيْرَ",
        beats: [beat],
      };
      ctx.clearRect(0, 0, 1080, 1920);
      renderSabr2DWorldFrame(ctx, plan, 1.8, 0.55, (w: number, h: number) => createCanvas(w, h));
      const m = measureNonEmptyPixels(ctx, 1080, 1920);
      assert.ok(m.nonBlack > 1500, `Expected ${spec.action} (${spec.cameraMove}) to render full scene (${m.nonBlack} px)`);
    }

    // Verify Live Codegen static-X api.actor walk automatically translates smoothly across frames (zero moonwalking!)
    const compiledWalk = await compileSabrLiveCode(
      `api.sky("#12182B", "#263D5A", "#46617D", "#F4C968", 1360);
       api.ground(1380, "#1D2A3F", "#E9C46A", "marble_tiles", 0.7);
       api.actor(520, 1520, 1.15, "walk_courtyard_brisk", { garmentColor: "ivory", kufiColor: "emerald" });`,
      { allowActor: true, beatSeed: 91 },
    );
    assert.ok(compiledWalk.fn, `Expected static-X live walk code to compile cleanly: ${compiledWalk.reason}`);
    const walkBeat: Sabr2DBeatPlan = {
      beatIndex: 0,
      startSec: 0,
      endSec: 3.4,
      spokenText: "Върви с търпение към светлината.",
      worldId: "sabr_mosque_courtyard",
      renderStyle: "cel_outlined",
      action: "walk_courtyard_brisk",
      prop: "none",
      kufiColor: "emerald",
      cameraMove: "tracking_stride_follow",
      transition: "cut",
      weather: "glow_motes",
    };
    const verifyRes = await verifySabrLiveBeatFn(compiledWalk.fn!, walkBeat);
    assert.equal(verifyRes.ok, true, `Expected static-X live walk verification to pass: ${verifyRes.reason}`);
  });

  console.log(`\n✅ ALL ${passed} PURE 2D SABR CINEMA ENGINE & CI REGRESSION CHECKS PASSED!`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("\n❌ Sabr 2D verification failed:", err);
    process.exit(1);
  });
