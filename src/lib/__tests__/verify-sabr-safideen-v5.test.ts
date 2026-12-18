/* eslint-disable @typescript-eslint/no-explicit-any -- test harness & dynamic mocks */
/**
 * SABR × SAFIDEEN KIDS-CINEMA V5 — Full-Stack Verification & Stress-Test Suite
 *
 * Covers:
 *  1. Scene & Style Bible Completeness (6 styles, 44 environments, 12 weathers, 14 cameras,
 *     9 transitions, 9 lightings, 16 atmospheres, 12 foregrounds, Bulgarian presets, Halal safety)
 *  2. Strict Zero Background Repetition (10-shot intra-video uniqueness + 5-video cross-video ledger cooldowns)
 *  3. Procedural Multi-Layer 2.5D Parallax & All 44 Environments + Layer Asset Cache
 *  4. 60fps Frame Renderer & Real-Time Controls (parallaxDepth, warmth, atmosphereDensity,
 *     voiceEnergy, all 9 transitions, all 14 camera moves, showcase PNG generation)
 *  5. Pipeline Sanitizer, Locked Layer Round-Trip, Server Functions & /api/health Telemetry
 *
 * Run: npx tsx src/lib/__tests__/verify-sabr-safideen-v5.test.ts
 */
import assert from "node:assert";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type * as KidsTypes from "../kids-cinema-types";

const prevNodeEnv = process.env.NODE_ENV;
const prevNurDataDir = process.env.NUR_STUDIO_DATA_DIR;
const prevStudioDataDir = process.env.STUDIO_DATA_DIR;
const prevGeminiKey = process.env.GEMINI_API_KEY;
const prevAccessKey = process.env.STUDIO_ACCESS_KEY;

const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "sabr-safideen-v5-test-"));
process.env.NUR_STUDIO_DATA_DIR = sandbox;
process.env.STUDIO_DATA_DIR = sandbox;
process.env.NODE_ENV = "test";
delete process.env.GEMINI_API_KEY;
delete process.env.STUDIO_ACCESS_KEY;

const TEN_SHOT_BG_SCRIPT = [
  "Когато нощта спусне своето тихо кадифено наметало над спящия град, вярващото сърце се събужда за разговор със своя Създател.",
  "В тишината на молитвената стая лунният лъч пада върху постлания килим и носи дълбок мир на душата.",
  "Търпението сабр е като малко зелено стръкче надежда, което пробива камъка до топлата свещ на вярата.",
  "Дори когато пътят минава през дъждовна нощ и далечни хоризонти, пътникът знае, че Аллах никога не го изоставя.",
  "Отвъд дълбоката пропаст на изпитанията се издига мост от чиста светлина за онези, които уповават единствено на Него.",
  "В святата джамия под високите арки и златните кандила разтвореният мусхаф напомня за вечната мъдрост на Корана.",
  "При пукването на зората фаджр над минаретата и тихите покриви утрото разпръсква благодат и ново начало.",
  "Край мраморния шадраван в двора чистата вода отмива умората, а маслиновите клонки трептят в утринния ветрец.",
  "Пророка Мухаммед, мир нему, е учил вярващите на искреност, благонравие и постоянство във всяко добро дело.",
  "А крайната награда за търпеливите е вечният Дженнет, сияйни градини и дворци под които текат бистри реки.",
].join(" ");

// Strict positive-prompt Halal guardrail: strips explicit negations ("no people", "people-free")
// before scanning for any accidental human, animal, bird, idol, cross, or instrument words.
const NEGATION_PHRASE_RE =
  /\b(?:no|without|zero|free\s+of|never|avoid)\s+(?:[a-z-]+\s+){0,2}[a-z-]+|\b[a-z]+-free\b/gi;
const BANNED_HALAL_TOKEN_RE =
  /\b(person|people|human|humans|man|men|woman|women|boy|girl|child|children|crowd|face|faces|eyes|hands|camel|camels|horse|horses|donkey|bird|birds|dove|eagle|owl|fish|dog|cat|sheep|goat|lion|animal|animals|creature|creatures|guitar|drum|drums|oud|flute|violin|piano|harp|trumpet|music|musical|idol|idols|statue|statues|cross|crucifix|church|Buddha)\b/i;

function assertHalalPositiveText(text: string, contextLabel: string): void {
  const cleaned = text.replace(NEGATION_PHRASE_RE, " ");
  const match = cleaned.match(BANNED_HALAL_TOKEN_RE);
  assert.strictEqual(
    match,
    null,
    `Halal guardrail violation in ${contextLabel}: found banned token "${match?.[0]}" in "${text}"`,
  );
}

let passed = 0;
async function test(name: string, fn: () => Promise<void> | void): Promise<void> {
  const t0 = Date.now();
  try {
    await fn();
    passed++;
    console.log(`  ✔ ${name} (${Date.now() - t0}ms)`);
  } catch (err) {
    console.error(`  ✘ ${name}`);
    throw err;
  }
}

async function rawPixelStats(pngOrRaw: Buffer, isRawRgba = false) {
  const sharp = (await import("sharp")).default;
  const raw = isRawRgba
    ? pngOrRaw
    : await sharp(pngOrRaw).ensureAlpha().raw().toBuffer();
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  const pxCount = Math.max(1, Math.floor(raw.length / 4));
  for (let i = 0; i < raw.length; i += 4) {
    assert.ok(!Number.isNaN(raw[i]), "Pixel R channel must not be NaN");
    sumR += raw[i];
    sumG += raw[i + 1];
    sumB += raw[i + 2];
  }
  return {
    raw,
    avgR: sumR / pxCount,
    avgG: sumG / pxCount,
    avgB: sumB / pxCount,
  };
}

function meanAbsPixelDiff(rawA: Buffer, rawB: Buffer): number {
  assert.strictEqual(rawA.length, rawB.length, "Buffer byte lengths must match");
  let diff = 0;
  let samples = 0;
  for (let i = 0; i < rawA.length; i += 16) {
    diff +=
      Math.abs(rawA[i] - rawB[i]) +
      Math.abs(rawA[i + 1] - rawB[i + 1]) +
      Math.abs(rawA[i + 2] - rawB[i + 2]);
    samples += 3;
  }
  return diff / Math.max(1, samples);
}

async function main() {
  console.log("=== VERIFYING SABR × SAFIDEEN KIDS-CINEMA V5 UPGRADE ===");

  const types = await import("../kids-cinema-types");
  const presets = await import("../kids-cinema-presets");
  const bible = await import("../kids-cinema-style-bible");
  const ledgerMod = await import("../visual-uniqueness-ledger");
  const director = await import("../scene-art-director");
  const cache = await import("../generated-asset-cache");
  const painter = await import("../procedural-cartoon-world");
  const gen = await import("../cartoon-plate-generator");
  const pipeline = await import("../kids-cinema-pipeline");
  const renderer = await import("../kids-cinema-renderer");
  const shotPlatesFns = await import("../shot-plates.functions");
  const serverMod = await import("../../server");
  const sharp = (await import("sharp")).default;
  const { createCanvas, loadImage } = await import("@napi-rs/canvas");

  // =========================================================================
  // 1. SCENE & STYLE BIBLE COMPLETENESS + BULGARIAN PRESETS + HALAL SAFETY
  // =========================================================================
  console.log("\n--- [1/5] Scene Taxonomy, Style Bible, Presets & Halal Guardrails ---");

  await test("all enum arrays match exact v5 counts and include Sabr & SafiDeen additions", () => {
    assert.strictEqual(types.ALL_KIDS_CINEMA_STYLE_MODES.length, 6, "Expected 6 style modes");
    for (const mode of [
      "painterly_ghibli",
      "storybook_cartoon_saloon",
      "stylized_3d_pixar",
      "flat_vector_safideen",
      "sabr_3d_diorama",
      "safideen_velvet_gold",
    ] as const) {
      assert.ok(
        types.ALL_KIDS_CINEMA_STYLE_MODES.includes(mode),
        `Missing styleMode: ${mode}`,
      );
    }

    assert.strictEqual(types.ALL_KIDS_CINEMA_ENVIRONMENTS.length, 44, "Expected 44 environments");
    assert.strictEqual(
      new Set(types.ALL_KIDS_CINEMA_ENVIRONMENTS).size,
      44,
      "All 44 environments must be unique",
    );
    for (const env of [
      "sabr_moonlit_prayer_room",
      "sabr_emerald_masjid_door",
      "sabr_rainy_highway_safar",
      "sabr_candle_sapling_hope",
      "sabr_chasm_bridge_of_light",
      "sabr_mushaf_lectern_noor",
      "safideen_velvet_minaret_skyline",
      "safideen_champagne_spotlight_arch",
      "safideen_seven_orbs_sanctuary",
      "safideen_starburst_desert_horizon",
      "terraced_mountain_village_dusk",
      "andalusian_arch_garden_pool",
    ] as const) {
      assert.ok(
        types.ALL_KIDS_CINEMA_ENVIRONMENTS.includes(env),
        `Missing Sabr/SafiDeen environment: ${env}`,
      );
    }

    assert.strictEqual(types.ALL_KIDS_CINEMA_TIMES_OF_DAY.length, 7, "Expected 7 times of day");
    assert.strictEqual(types.ALL_KIDS_CINEMA_WEATHERS.length, 12, "Expected 12 weathers");
    assert.strictEqual(types.ALL_KIDS_CINEMA_CAMERA_MOVES.length, 14, "Expected 14 camera moves");
    assert.strictEqual(types.ALL_KIDS_CINEMA_TRANSITIONS.length, 9, "Expected 9 transitions");
    assert.strictEqual(
      types.ALL_KIDS_CINEMA_LIGHTING_RECIPES.length,
      9,
      "Expected 9 lighting recipes",
    );
    assert.ok(types.ALL_KIDS_CINEMA_LIGHTING_RECIPES.includes("safideen_champagne_cone"));
    assert.ok(types.ALL_KIDS_CINEMA_LIGHTING_RECIPES.includes("sabr_warm_window"));
    assert.strictEqual(
      types.ALL_KIDS_CINEMA_ATMOSPHERE_KINDS.length,
      16,
      "Expected 16 atmosphere kinds",
    );
    assert.strictEqual(
      types.ALL_KIDS_CINEMA_FOREGROUND_KINDS.length,
      12,
      "Expected 12 foreground kinds",
    );
  });

  await test("kids-cinema-presets.ts is 100% browser-safe and provides complete Bulgarian labels & presets", async () => {
    const presetsSrc = await fsp.readFile(
      path.resolve(process.cwd(), "src/lib/kids-cinema-presets.ts"),
      "utf8",
    );
    assert.ok(
      !/from\s+["'](?:node:|fs|path|os|sharp|@napi-rs\/canvas|\.\.?\/studio-db)/.test(presetsSrc),
      "kids-cinema-presets.ts MUST NOT import Node/server modules",
    );

    const checkLabels = <T extends string>(
      dict: Record<T, string>,
      keys: readonly T[],
      dictName: string,
    ) => {
      for (const k of keys) {
        const val = dict[k];
        assert.ok(
          typeof val === "string" && val.trim().length >= 2,
          `${dictName}[${k}] must be a non-empty string`,
        );
        assert.ok(
          /\p{Script=Cyrillic}/u.test(val),
          `${dictName}[${k}] ("${val}") should contain Bulgarian Cyrillic label text`,
        );
      }
    };

    checkLabels(presets.KIDS_STYLE_LABELS_BG, types.ALL_KIDS_CINEMA_STYLE_MODES, "KIDS_STYLE_LABELS_BG");
    checkLabels(presets.KIDS_ENV_LABELS_BG, types.ALL_KIDS_CINEMA_ENVIRONMENTS, "KIDS_ENV_LABELS_BG");
    checkLabels(presets.KIDS_TIME_LABELS_BG, types.ALL_KIDS_CINEMA_TIMES_OF_DAY, "KIDS_TIME_LABELS_BG");
    checkLabels(presets.KIDS_WEATHER_LABELS_BG, types.ALL_KIDS_CINEMA_WEATHERS, "KIDS_WEATHER_LABELS_BG");
    checkLabels(presets.KIDS_CAMERA_LABELS_BG, types.ALL_KIDS_CINEMA_CAMERA_MOVES, "KIDS_CAMERA_LABELS_BG");
    checkLabels(
      presets.KIDS_TRANSITION_LABELS_BG,
      types.ALL_KIDS_CINEMA_TRANSITIONS,
      "KIDS_TRANSITION_LABELS_BG",
    );
    checkLabels(
      presets.KIDS_LIGHTING_LABELS_BG,
      types.ALL_KIDS_CINEMA_LIGHTING_RECIPES,
      "KIDS_LIGHTING_LABELS_BG",
    );
    checkLabels(
      presets.KIDS_ATMOSPHERE_LABELS_BG,
      types.ALL_KIDS_CINEMA_ATMOSPHERE_KINDS,
      "KIDS_ATMOSPHERE_LABELS_BG",
    );
    checkLabels(
      presets.KIDS_FOREGROUND_LABELS_BG,
      types.ALL_KIDS_CINEMA_FOREGROUND_KINDS,
      "KIDS_FOREGROUND_LABELS_BG",
    );

    assert.ok(presets.KIDS_VISUAL_PRESETS.length >= 8, "Expected at least 8 visual presets");
    const presetIds = new Set<string>();
    for (const p of presets.KIDS_VISUAL_PRESETS) {
      assert.ok(p.id && !presetIds.has(p.id), `Duplicate or empty preset id: ${p.id}`);
      presetIds.add(p.id);
      assert.ok(p.labelBg.trim().length > 2, `Preset ${p.id} missing labelBg`);
      assert.ok(p.subtitleBg.trim().length > 4, `Preset ${p.id} missing subtitleBg`);
      const clamped = types.clampShotControls(p.controls);
      for (const k of Object.keys(types.DEFAULT_KIDS_SHOT_CONTROLS) as Array<
        keyof typeof types.DEFAULT_KIDS_SHOT_CONTROLS
      >) {
        assert.ok(
          Math.abs(clamped[k] - p.controls[k]) < 1e-6,
          `Preset ${p.id} control ${k}=${p.controls[k]} out of allowed range`,
        );
      }
      if (p.recommendedStyle) {
        assert.ok(types.ALL_KIDS_CINEMA_STYLE_MODES.includes(p.recommendedStyle));
      }
      if (p.lighting) {
        assert.ok(types.ALL_KIDS_CINEMA_LIGHTING_RECIPES.includes(p.lighting));
      }
      if (p.atmosphere) {
        assert.ok(p.atmosphere.length >= 1);
        for (const a of p.atmosphere) {
          assert.ok(types.ALL_KIDS_CINEMA_ATMOSPHERE_KINDS.includes(a));
        }
      }
    }

    for (const env of types.ALL_KIDS_CINEMA_ENVIRONMENTS) {
      const atmo = presets.deriveDefaultAtmosphere({
        environment: env,
        timeOfDay: "tahajjud",
        weather: "glow_motes",
        lighting: "safideen_champagne_cone",
      });
      assert.ok(
        Array.isArray(atmo) && atmo.length >= 2 && atmo.length <= 4,
        `deriveDefaultAtmosphere(${env}) returned len=${atmo?.length}`,
      );
      for (const a of atmo) assert.ok(types.ALL_KIDS_CINEMA_ATMOSPHERE_KINDS.includes(a));

      const fg = presets.deriveDefaultForeground({ environment: env, shotType: "establishing" }, 42);
      assert.ok(
        types.ALL_KIDS_CINEMA_FOREGROUND_KINDS.includes(fg),
        `Invalid derived foreground "${fg}" for ${env}`,
      );
    }
  });

  await test("style bible covers all 44 environments, palettes, lightings & weathers with 100% Halal prompts", () => {
    for (const mode of types.ALL_KIDS_CINEMA_STYLE_MODES) {
      assert.ok(bible.STYLE_MODE_PROMPTS[mode]?.trim().length > 30, `Short prompt for ${mode}`);
      assert.ok(bible.STYLE_MODE_LABELS_BG[mode]?.trim().length > 2, `Missing BG label for ${mode}`);
      assertHalalPositiveText(bible.STYLE_MODE_PROMPTS[mode], `STYLE_MODE_PROMPTS.${mode}`);
    }

    for (const wx of types.ALL_KIDS_CINEMA_WEATHERS) {
      assert.ok(bible.WEATHER_PROMPTS[wx]?.trim().length > 4, `Missing WEATHER_PROMPTS.${wx}`);
      assertHalalPositiveText(bible.WEATHER_PROMPTS[wx], `WEATHER_PROMPTS.${wx}`);
    }

    for (const lt of types.ALL_KIDS_CINEMA_LIGHTING_RECIPES) {
      assert.ok(bible.LIGHTING_PROMPTS[lt]?.trim().length > 8, `Missing LIGHTING_PROMPTS.${lt}`);
      assertHalalPositiveText(bible.LIGHTING_PROMPTS[lt], `LIGHTING_PROMPTS.${lt}`);
    }

    for (const [palName, pal] of Object.entries(bible.KIDS_BASE_PALETTES)) {
      for (const [slot, hex] of Object.entries(pal)) {
        assert.ok(bible.isValidHex(hex), `Invalid hex in KIDS_BASE_PALETTES.${palName}.${slot}: ${hex}`);
      }
    }
    for (const requiredPal of [
      "safideen_velvet_gold",
      "sabr_cozy_amber",
      "andalusian_emerald",
      "snowy_fajr",
      "autumn_warmth",
    ]) {
      assert.ok(bible.KIDS_BASE_PALETTES[requiredPal], `Missing base palette: ${requiredPal}`);
    }

    for (const env of types.ALL_KIDS_CINEMA_ENVIRONMENTS) {
      const envPrompt = bible.ENVIRONMENT_PROMPTS[env];
      assert.ok(
        typeof envPrompt === "string" && envPrompt.trim().length > 15,
        `Missing or too short ENVIRONMENT_PROMPTS.${env}`,
      );
      assertHalalPositiveText(envPrompt, `ENVIRONMENT_PROMPTS.${env}`);

      const pool = bible.KEY_ELEMENT_POOLS[env];
      assert.ok(
        Array.isArray(pool) && pool.length >= 6,
        `KEY_ELEMENT_POOLS.${env} must have >= 6 elements (got ${pool?.length})`,
      );
      for (const item of pool) {
        assert.ok(item.trim().length > 2, `Empty key element in ${env}`);
        assertHalalPositiveText(item, `KEY_ELEMENT_POOLS.${env} ("${item}")`);
      }

      for (const tod of types.ALL_KIDS_CINEMA_TIMES_OF_DAY) {
        const palKey = bible.basePaletteKeyFor(tod, env);
        assert.ok(
          bible.KIDS_BASE_PALETTES[palKey],
          `basePaletteKeyFor(${tod}, ${env}) returned unknown key "${palKey}"`,
        );
      }
    }

    const sampleSpec: KidsTypes.KidsCinemaShotSpec = {
      shotIndex: 0,
      wordStart: 0,
      wordEnd: 10,
      text: "Спокойна нощна молитва",
      environment: "sabr_moonlit_prayer_room",
      timeOfDay: "tahajjud",
      weather: "glow_motes",
      shotType: "establishing",
      camera: "dolly_parallax_left",
      transitionIn: "lantern_iris",
      lighting: "sabr_warm_window",
      palette: bible.KIDS_BASE_PALETTES.sabr_cozy_amber,
      keyElements: bible.KEY_ELEMENT_POOLS.sabr_moonlit_prayer_room.slice(0, 4),
      subjectAnchor: "warm prayer rug bathed in moonlight",
      mood: "serene, cozy, reverent",
      description: bible.ENVIRONMENT_PROMPTS.sabr_moonlit_prayer_room,
      symbolicOnly: false,
      foreground: "window_frame",
    };

    for (const styleMode of ["sabr_3d_diorama", "safideen_velvet_gold"] as const) {
      const fullPrompt = bible.buildPlatePrompt(sampleSpec, styleMode, { strict: true });
      assert.ok(fullPrompt.length > 200);
      assert.ok(/no people/i.test(fullPrompt) && /no faces/i.test(fullPrompt));
      assert.ok(/Avoid:/i.test(fullPrompt));
    }
  });

  // =========================================================================
  // 2. STRICT ZERO BACKGROUND REPETITION (INTRA-VIDEO + 5-VIDEO LEDGER)
  // =========================================================================
  console.log("\n--- [2/5] Zero Intra-Video & Cross-Video Background Repetition ---");

  await test("multi-shot offline plan has 0 intra-video repeats, all distinct environments & variationKeys, and 0 adjacent camera/lighting repeats", async () => {
    const emptyLedger = { videos: [], dailyImages: {} };
    const plan = await director.planKidsCinemaShots({
      title: "Сабр и светлината на нощната молитва",
      script: TEN_SHOT_BG_SCRIPT,
      styleMode: "sabr_3d_diorama",
      seed: 202605,
      skipAi: true,
      ledger: emptyLedger,
      durationSec: 52,
    });

    assert.strictEqual(plan.styleMode, "sabr_3d_diorama");
    assert.ok(
      plan.shots.length >= 10 && plan.shots.length <= 16,
      `Expected 10..16 shots for 52s script, got ${plan.shots.length}`,
    );

    const audit = ledgerMod.auditPlanUniqueness(plan.shots, emptyLedger);
    assert.strictEqual(audit.zeroIntraRepeats, true, `Intra-video repeats found: ${JSON.stringify(audit)}`);
    assert.strictEqual(audit.duplicateEnvironments.length, 0);
    assert.strictEqual(audit.duplicateShotIndices.length, 0);
    assert.strictEqual(audit.uniqueEnvironmentCount, plan.shots.length);

    const envSet = new Set(plan.shots.map((s) => s.environment));
    const varKeySet = new Set(plan.shots.map((s) => s.variationKey));
    assert.strictEqual(envSet.size, plan.shots.length, "All planned shots must have distinct environments");
    assert.strictEqual(varKeySet.size, plan.shots.length, "All planned shots must have distinct variationKeys");

    for (let i = 0; i < plan.shots.length; i++) {
      const s = plan.shots[i];
      assert.ok(s.variationKey && s.variationKey.length > 5, `Shot ${i} missing variationKey`);
      assert.ok(s.controls, `Shot ${i} missing controls`);
      assert.ok(Array.isArray(s.atmosphere) && s.atmosphere.length >= 1, `Shot ${i} missing atmosphere`);
      assert.ok(
        s.foreground && types.ALL_KIDS_CINEMA_FOREGROUND_KINDS.includes(s.foreground),
        `Shot ${i} missing valid foreground`,
      );
      if (i > 0) {
        const prev = plan.shots[i - 1];
        assert.notStrictEqual(
          s.camera,
          prev.camera,
          `Adjacent shots ${i - 1} and ${i} share identical camera "${s.camera}"`,
        );
        assert.notStrictEqual(
          s.lighting,
          prev.lighting,
          `Adjacent shots ${i - 1} and ${i} share identical lighting "${s.lighting}"`,
        );
      }
    }
  });

  await test("enforceIntraVideoUniqueness repairs an intentionally all-duplicate shot list", async () => {
    const emptyLedger = { videos: [], dailyImages: {} };
    const basePlan = await director.planKidsCinemaShots({
      script: TEN_SHOT_BG_SCRIPT,
      seed: 99,
      skipAi: true,
      ledger: emptyLedger,
      durationSec: 32,
    });
    const collidedShots = basePlan.shots.map((s, idx) => ({
      ...s,
      shotIndex: idx,
      environment: "safideen_velvet_minaret_skyline" as KidsTypes.KidsCinemaEnvironment,
      camera: "push_in" as KidsTypes.KidsCinemaCameraMove,
      lighting: "safideen_champagne_cone" as KidsTypes.KidsCinemaLightingRecipe,
      transitionIn: "dissolve" as KidsTypes.KidsCinemaTransition,
      variationKey: "forced_duplicate_key",
    }));

    const repaired = director.enforceIntraVideoUniqueness(collidedShots, 12345, emptyLedger);
    const audit = ledgerMod.auditPlanUniqueness(repaired, emptyLedger);
    assert.strictEqual(audit.zeroIntraRepeats, true);
    assert.strictEqual(audit.uniqueEnvironmentCount, repaired.length);
    assert.strictEqual(new Set(repaired.map((s) => s.variationKey)).size, repaired.length);
    for (let i = 1; i < repaired.length; i++) {
      assert.notStrictEqual(repaired[i].camera, repaired[i - 1].camera);
      assert.notStrictEqual(repaired[i].lighting, repaired[i - 1].lighting);
      assert.notStrictEqual(repaired[i].transitionIn, repaired[i - 1].transitionIn);
    }
  });

  await test("5 consecutive multi-shot videos in ledger enforce cross-video cooldown rotation & accurate stats", async () => {
    const seenAcrossVideos = new Set<string>();
    const allVariationKeys = new Set<string>();
    let totalPlannedShots = 0;

    for (let v = 0; v < 5; v++) {
      const curLedger = await ledgerMod.readLedger();
      // Intentionally pass the SAME script and SAME seed=777 every time to prove ledger history forces rotation!
      const plan = await director.planKidsCinemaShots({
        title: `Поредица Сабр #${v + 1}`,
        script: TEN_SHOT_BG_SCRIPT,
        styleMode: v % 2 === 0 ? "sabr_3d_diorama" : "safideen_velvet_gold",
        seed: 777,
        skipAi: true,
        ledger: curLedger,
        durationSec: 40, // ~8 shots per video => ~40 shots across 5 videos
      });

      const audit = ledgerMod.auditPlanUniqueness(plan.shots, curLedger);
      assert.strictEqual(audit.zeroIntraRepeats, true, `Video ${v} had intra-video repeat`);

      for (const s of plan.shots) {
        seenAcrossVideos.add(s.environment);
        if (s.variationKey) allVariationKeys.add(s.variationKey);
      }
      totalPlannedShots += plan.shots.length;

      await ledgerMod.recordVideoInLedger({
        jobId: `job_v5_series_${v}`,
        fingerprints: plan.shots.map((s) => ledgerMod.shotFingerprint(s)),
        pHashes: plan.shots.map((_, idx) =>
          ((v * 17 + idx + 1) >>> 0).toString(16).padStart(16, "0"),
        ),
        summaries: plan.shots.map((s) => `${s.environment}:${s.timeOfDay}`),
        environments: plan.shots.map((s) => s.environment),
        variationKeys: plan.shots.map(
          (s) => s.variationKey || ledgerMod.computeVariationKey(s),
        ),
      });
    }

    assert.ok(
      seenAcrossVideos.size >= 24,
      `Expected cross-video cooldown rotation to use >= 24 unique environments across ${totalPlannedShots} shots, got ${seenAcrossVideos.size}`,
    );
    assert.ok(
      allVariationKeys.size >= Math.floor(totalPlannedShots * 0.85),
      `Expected high cross-video variationKey diversity, got ${allVariationKeys.size}/${totalPlannedShots}`,
    );

    const finalLedger = await ledgerMod.readLedger();
    const recentCounts = ledgerMod.getRecentEnvironmentCounts(finalLedger, 5);
    assert.ok(recentCounts instanceof Map && recentCounts.size >= 24);

    const stats = await ledgerMod.getLedgerUniquenessStats();
    assert.strictEqual(stats.trackedVideos, 5);
    assert.strictEqual(stats.totalRecordedShots, totalPlannedShots);
    assert.strictEqual(stats.uniqueEnvironmentsUsed, seenAcrossVideos.size);
    assert.ok(Array.isArray(stats.recentEnvironmentCooldowns));
    assert.ok(typeof stats.dailyCap === "number" && stats.dailyCap > 0);
  });

  // =========================================================================
  // 3. PROCEDURAL MULTI-LAYER 2.5D PARALLAX & ALL 44 ENVIRONMENTS
  // =========================================================================
  console.log("\n--- [3/5] Multi-Layer 2.5D Procedural Plates Across All 44 Environments ---");

  await test("featured Sabr, SafiDeen & v2 plates output valid 1188x2112 PNG + 4 transparent depth layers + depthBands", async () => {
    const featuredCases: Array<{
      env: KidsTypes.KidsCinemaEnvironment;
      style: KidsTypes.KidsCinemaStyleMode;
      lighting: KidsTypes.KidsCinemaLightingRecipe;
      tod: KidsTypes.KidsCinemaTimeOfDay;
    }> = [
      {
        env: "sabr_moonlit_prayer_room",
        style: "sabr_3d_diorama",
        lighting: "sabr_warm_window",
        tod: "tahajjud",
      },
      {
        env: "sabr_emerald_masjid_door",
        style: "sabr_3d_diorama",
        lighting: "lantern_glow",
        tod: "night",
      },
      {
        env: "sabr_candle_sapling_hope",
        style: "sabr_3d_diorama",
        lighting: "noor_orb",
        tod: "night",
      },
      {
        env: "sabr_chasm_bridge_of_light",
        style: "sabr_3d_diorama",
        lighting: "divine_beam",
        tod: "maghrib",
      },
      {
        env: "safideen_velvet_minaret_skyline",
        style: "safideen_velvet_gold",
        lighting: "safideen_champagne_cone",
        tod: "tahajjud",
      },
      {
        env: "safideen_champagne_spotlight_arch",
        style: "safideen_velvet_gold",
        lighting: "safideen_champagne_cone",
        tod: "night",
      },
      {
        env: "safideen_seven_orbs_sanctuary",
        style: "safideen_velvet_gold",
        lighting: "noor_orb",
        tod: "tahajjud",
      },
      {
        env: "lantern_alley_ramadan",
        style: "storybook_cartoon_saloon",
        lighting: "lantern_glow",
        tod: "night",
      },
      {
        env: "observatory_dome_stars",
        style: "painterly_ghibli",
        lighting: "moonlight_split",
        tod: "night",
      },
      {
        env: "andalusian_arch_garden_pool",
        style: "painterly_ghibli",
        lighting: "god_rays_arches",
        tod: "golden_hour",
      },
    ];

    for (let i = 0; i < featuredCases.length; i++) {
      const c = featuredCases[i];
      const pal =
        bible.KIDS_BASE_PALETTES[bible.basePaletteKeyFor(c.tod, c.env)] ||
        bible.KIDS_BASE_PALETTES.tahajjud_night;
      const spec: KidsTypes.KidsCinemaShotSpec = {
        shotIndex: i,
        wordStart: 0,
        wordEnd: 5,
        text: "Тестов кадър",
        environment: c.env,
        timeOfDay: c.tod,
        weather: types.ALL_KIDS_CINEMA_WEATHERS[i % types.ALL_KIDS_CINEMA_WEATHERS.length],
        shotType: i % 3 === 0 ? "establishing" : i % 3 === 1 ? "medium" : "detail",
        camera: types.ALL_KIDS_CINEMA_CAMERA_MOVES[i % types.ALL_KIDS_CINEMA_CAMERA_MOVES.length],
        transitionIn: types.ALL_KIDS_CINEMA_TRANSITIONS[i % types.ALL_KIDS_CINEMA_TRANSITIONS.length],
        lighting: c.lighting,
        palette: pal,
        keyElements: bible.KEY_ELEMENT_POOLS[c.env].slice(0, 4),
        subjectAnchor: "luminous architectural sanctuary",
        mood: "peaceful",
        description: bible.ENVIRONMENT_PROMPTS[c.env],
        symbolicOnly: false,
        foreground:
          types.ALL_KIDS_CINEMA_FOREGROUND_KINDS[i % types.ALL_KIDS_CINEMA_FOREGROUND_KINDS.length],
      };

      const res = await painter.paintProceduralCartoonPlate({
        spec,
        styleMode: c.style,
        seed: 500 + i * 37,
      });

      assert.ok(res.png.length > 15_000, `Plate PNG too small for ${c.env}`);
      const meta = await sharp(res.png).metadata();
      assert.strictEqual(meta.width, types.KIDS_PLATE_W, `Width mismatch on ${c.env}`);
      assert.strictEqual(meta.height, types.KIDS_PLATE_H, `Height mismatch on ${c.env}`);

      assert.ok(
        Array.isArray(res.layout.depthBands) && res.layout.depthBands.length >= 3,
        `Missing layout.depthBands on ${c.env}`,
      );
      assert.ok(
        Array.isArray(res.layers) && res.layers.length === 4,
        `Expected 4 parallax depth layers on ${c.env}, got ${res.layers?.length}`,
      );

      let prevDepth = -1;
      for (let li = 0; li < res.layers.length; li++) {
        const layer = res.layers[li];
        assert.ok(layer.depth > prevDepth, `Layer depths must ascend strictly (${c.env})`);
        prevDepth = layer.depth;
        assert.ok(layer.png.length > 1000, `Layer ${li} PNG empty on ${c.env}`);
        const lMeta = await sharp(layer.png).metadata();
        assert.strictEqual(lMeta.width, types.KIDS_PLATE_W);
        assert.strictEqual(lMeta.height, types.KIDS_PLATE_H);
        assert.strictEqual(lMeta.hasAlpha, true, `Layer ${li} must have alpha channel on ${c.env}`);
      }

      // Test layer disk cache round-trip on the first featured scene
      if (i === 0) {
        const key = await cache.sha256Hex(`v5_layer_test_${c.env}`);
        await cache.putCachedPlate(key, res.png, {
          source: "procedural",
          layout: res.layout,
        });
        const savedLayers = await cache.putCachedPlateLayers(key, res.layers);
        assert.strictEqual(savedLayers.length, 4);
        const loadedLayers = await cache.getCachedPlateLayers(key);
        assert.strictEqual(loadedLayers.length, 4);
        for (const l of loadedLayers) {
          assert.ok(fs.existsSync(l.filePath), `Cached layer file missing: ${l.filePath}`);
        }
        const cacheStats = await cache.getPlateCacheStats();
        assert.ok(cacheStats.plateCount >= 1 && cacheStats.totalBytes > 0);
      }
    }
  });

  await test("all remaining 34 environments, all 6 styles, and all 12 foregrounds paint cleanly with 4 layers", async () => {
    const alreadyTested = new Set<KidsTypes.KidsCinemaEnvironment>([
      "sabr_moonlit_prayer_room",
      "sabr_emerald_masjid_door",
      "sabr_candle_sapling_hope",
      "sabr_chasm_bridge_of_light",
      "safideen_velvet_minaret_skyline",
      "safideen_champagne_spotlight_arch",
      "safideen_seven_orbs_sanctuary",
      "lantern_alley_ramadan",
      "observatory_dome_stars",
      "andalusian_arch_garden_pool",
    ]);
    const remaining = types.ALL_KIDS_CINEMA_ENVIRONMENTS.filter((e) => !alreadyTested.has(e));
    assert.strictEqual(remaining.length, 34);

    for (let i = 0; i < remaining.length; i++) {
      const env = remaining[i];
      const tod = types.ALL_KIDS_CINEMA_TIMES_OF_DAY[i % types.ALL_KIDS_CINEMA_TIMES_OF_DAY.length];
      const styleMode =
        types.ALL_KIDS_CINEMA_STYLE_MODES[i % types.ALL_KIDS_CINEMA_STYLE_MODES.length];
      const pal =
        bible.KIDS_BASE_PALETTES[bible.basePaletteKeyFor(tod, env)] ||
        bible.KIDS_BASE_PALETTES.tahajjud_night;

      const spec: KidsTypes.KidsCinemaShotSpec = {
        shotIndex: i,
        wordStart: 0,
        wordEnd: 4,
        text: "Сцена",
        environment: env,
        timeOfDay: tod,
        weather: types.ALL_KIDS_CINEMA_WEATHERS[i % types.ALL_KIDS_CINEMA_WEATHERS.length],
        shotType: "establishing",
        camera: types.ALL_KIDS_CINEMA_CAMERA_MOVES[i % types.ALL_KIDS_CINEMA_CAMERA_MOVES.length],
        transitionIn: types.ALL_KIDS_CINEMA_TRANSITIONS[i % types.ALL_KIDS_CINEMA_TRANSITIONS.length],
        lighting:
          types.ALL_KIDS_CINEMA_LIGHTING_RECIPES[i % types.ALL_KIDS_CINEMA_LIGHTING_RECIPES.length],
        palette: pal,
        keyElements: bible.KEY_ELEMENT_POOLS[env].slice(0, 4),
        subjectAnchor: "peaceful landscape",
        mood: "serene",
        description: bible.ENVIRONMENT_PROMPTS[env],
        symbolicOnly: false,
        foreground:
          types.ALL_KIDS_CINEMA_FOREGROUND_KINDS[i % types.ALL_KIDS_CINEMA_FOREGROUND_KINDS.length],
      };

      const res = await painter.paintProceduralCartoonPlate({
        spec,
        styleMode,
        seed: 9000 + i * 19,
      });
      assert.ok(res.png.length > 12_000, `Plate too small for ${env}`);
      assert.strictEqual(res.layers.length, 4, `Expected 4 layers for ${env}`);
    }
  });

  // =========================================================================
  // 4. 60FPS FRAME RENDERER, REAL-TIME CONTROLS, 9 TRANSITIONS & 14 CAMERAS
  // =========================================================================
  console.log("\n--- [4/5] 60fps Frame Renderer, Real-Time Controls, Transitions & Cameras ---");

  await test("multi-layer renderer visibly responds to parallaxDepth, warmth, atmosphereDensity & voiceEnergy and renders showcase frames", async () => {
    const showcaseDir = process.env.SHOWCASE_OUT_DIR
      ? path.resolve(process.env.SHOWCASE_OUT_DIR)
      : sandbox;
    await fsp.mkdir(showcaseDir, { recursive: true });

    // Build a custom 3-shot Sabr + SafiDeen + Andalusian plan and generate real multi-layer plates
    const sabrPal = bible.KIDS_BASE_PALETTES.sabr_cozy_amber || bible.KIDS_BASE_PALETTES.masjid_interior;
    const safiPal = bible.KIDS_BASE_PALETTES.safideen_velvet_gold || bible.KIDS_BASE_PALETTES.tahajjud_night;
    const andalusPal = bible.KIDS_BASE_PALETTES.andalusian_emerald || bible.KIDS_BASE_PALETTES.jannah_garden;

    const customPlan: KidsTypes.KidsCinemaShotPlan = {
      version: "kids_cinema_1",
      styleMode: "sabr_3d_diorama",
      characterMode: "none",
      seed: 4242,
      source: "procedural_grammar",
      totalWords: 18,
      shots: [
        {
          shotIndex: 0,
          wordStart: 0,
          wordEnd: 5,
          text: "Тиха молитва в лунната стая.",
          environment: "sabr_moonlit_prayer_room",
          timeOfDay: "tahajjud",
          weather: "glow_motes",
          shotType: "establishing",
          camera: "dolly_parallax_left",
          transitionIn: "dissolve",
          lighting: "sabr_warm_window",
          palette: sabrPal,
          keyElements: bible.KEY_ELEMENT_POOLS.sabr_moonlit_prayer_room.slice(0, 4),
          subjectAnchor: "moonlit prayer rug and warm lantern",
          mood: "cozy, reverent",
          description: bible.ENVIRONMENT_PROMPTS.sabr_moonlit_prayer_room,
          symbolicOnly: false,
          controls: {
            ...types.DEFAULT_KIDS_SHOT_CONTROLS,
            parallaxDepth: 1.5,
            warmth: 0.25,
            atmosphereDensity: 1.3,
            lightIntensity: 1.35,
            focusX01: 0.35,
            focusY01: 0.45,
          },
          atmosphere: ["glow_motes", "candle_breath", "god_rays"],
          foreground: "window_frame",
          variationKey: "sabr_showcase_0",
        },
        {
          shotIndex: 1,
          wordStart: 6,
          wordEnd: 11,
          text: "Златен лъч се спуска над кадифения силует.",
          environment: "safideen_champagne_spotlight_arch",
          timeOfDay: "tahajjud",
          weather: "glow_motes",
          shotType: "establishing",
          camera: "crane_up_reveal",
          transitionIn: "lantern_iris",
          lighting: "safideen_champagne_cone",
          palette: safiPal,
          keyElements: bible.KEY_ELEMENT_POOLS.safideen_champagne_spotlight_arch.slice(0, 4),
          subjectAnchor: "champagne spotlight arch in velvet night",
          mood: "majestic, serene",
          description: bible.ENVIRONMENT_PROMPTS.safideen_champagne_spotlight_arch,
          symbolicOnly: true,
          controls: {
            ...types.DEFAULT_KIDS_SHOT_CONTROLS,
            parallaxDepth: 1.6,
            warmth: 0.15,
            atmosphereDensity: 1.4,
            lightIntensity: 1.5,
          },
          atmosphere: ["glow_motes", "stars_twinkle", "shooting_star"],
          foreground: "arch_frame",
          variationKey: "safideen_showcase_1",
        },
        {
          shotIndex: 2,
          wordStart: 12,
          wordEnd: 17,
          text: "Андалуската градина блести със спокойна вода.",
          environment: "andalusian_arch_garden_pool",
          timeOfDay: "golden_hour",
          weather: "petals",
          shotType: "establishing",
          camera: "dolly_parallax_right",
          transitionIn: "parallax_wipe",
          lighting: "god_rays_arches",
          palette: andalusPal,
          keyElements: bible.KEY_ELEMENT_POOLS.andalusian_arch_garden_pool.slice(0, 4),
          subjectAnchor: "reflective emerald pool framed by arches",
          mood: "lush, hopeful",
          description: bible.ENVIRONMENT_PROMPTS.andalusian_arch_garden_pool,
          symbolicOnly: false,
          controls: {
            ...types.DEFAULT_KIDS_SHOT_CONTROLS,
            parallaxDepth: 1.8,
            atmosphereDensity: 1.25,
          },
          atmosphere: ["petals", "water_shimmer", "god_rays"],
          foreground: "olive_branches",
          variationKey: "andalus_showcase_2",
        },
      ],
    };

    const plates = await gen.generateShotPlates({
      plan: customPlan,
      jobId: "job_v5_renderer_showcase",
      allowAi: false,
      recordInLedger: false,
    });
    assert.strictEqual(plates.length, 3);
    for (const p of plates) {
      assert.ok(
        Array.isArray(p.layers) && p.layers.length === 4,
        `Generated plate ${p.shotIndex} must carry 4 cached depth layers`,
      );
    }

    const safiPlates = await gen.generateShotPlates({
      plan: { ...customPlan, styleMode: "safideen_velvet_gold", shots: [customPlan.shots[1]] },
      jobId: "job_v5_safideen_showcase",
      allowAi: false,
      recordInLedger: false,
    });
    plates[1] = { ...safiPlates[0], shotIndex: 1 };

    const assets = pipeline.finalizeKidsCinemaAssets({
      prepared: { plan: customPlan, plates },
      totalDurationSec: 12,
    });

    const renderWithShotOverride = async (
      shotIdx: number,
      tSec: number,
      overrideControls: Partial<KidsTypes.KidsCinemaShotControls>,
      voiceEnergy = 0,
    ) => {
      const modAssets: KidsTypes.KidsCinemaRenderAssets = {
        ...assets,
        shots: assets.shots.map((s, idx) =>
          idx === shotIdx
            ? {
                ...s,
                spec: {
                  ...s.spec,
                  controls: types.clampShotControls({
                    ...(s.spec.controls || types.DEFAULT_KIDS_SHOT_CONTROLS),
                    ...overrideControls,
                  }),
                },
              }
            : s,
        ),
      };
      const decoded = await renderer.decodeKidsCinemaAssets(modAssets, (buf) => loadImage(buf));
      assert.ok(decoded, "decodeKidsCinemaAssets returned null");
      const cv = createCanvas(1080, 1920);
      const ctx = cv.getContext("2d");
      renderer.renderKidsCinemaFrame({ ctx, decoded, tSec, voiceEnergy });
      return cv.toBuffer("image/png");
    };

    // A) Parallax Depth: 0 vs 1.8 at p = 0.15 (strong horizontal camera displacement)
    const pngFlat = await renderWithShotOverride(0, 0.6, {
      parallaxDepth: 0,
      cameraIntensity: 1.6,
      grain: 0,
    });
    const pngDeep = await renderWithShotOverride(0, 0.6, {
      parallaxDepth: 1.8,
      cameraIntensity: 1.6,
      grain: 0,
    });
    const stFlat = await rawPixelStats(pngFlat);
    const stDeep = await rawPixelStats(pngDeep);
    const parallaxDiff = meanAbsPixelDiff(stFlat.raw, stDeep.raw);
    assert.ok(
      parallaxDiff > 0.35,
      `parallaxDepth 0 vs 1.8 must visibly shift multi-layer pixels (got meanDiff=${parallaxDiff.toFixed(3)})`,
    );

    // B) Warmth Grading: -0.8 (cool moonlight) vs +0.8 (warm amber)
    const pngCool = await renderWithShotOverride(0, 1.5, { warmth: -0.8, grain: 0 });
    const pngWarm = await renderWithShotOverride(0, 1.5, { warmth: 0.8, grain: 0 });
    const stCool = await rawPixelStats(pngCool);
    const stWarm = await rawPixelStats(pngWarm);
    const warmthDiff = meanAbsPixelDiff(stCool.raw, stWarm.raw);
    assert.ok(warmthDiff > 1.0, `warmth -0.8 vs +0.8 must change pixels (diff=${warmthDiff.toFixed(2)})`);
    assert.ok(
      stWarm.avgR - stWarm.avgB > stCool.avgR - stCool.avgB + 1.5,
      `Warm frame should have higher (R - B) balance than cool frame`,
    );

    // C) Atmosphere Density & Prosody Voice Energy reactivity
    const pngLowAtmo = await renderWithShotOverride(
      1,
      5.2,
      { atmosphereDensity: 0, lightIntensity: 0.8, grain: 0 },
      0,
    );
    const pngHighAtmoVoice = await renderWithShotOverride(
      1,
      5.2,
      { atmosphereDensity: 1.7, lightIntensity: 1.7, grain: 0 },
      0.9,
    );
    const stLowAtmo = await rawPixelStats(pngLowAtmo);
    const stHighAtmo = await rawPixelStats(pngHighAtmoVoice);
    const atmoDiff = meanAbsPixelDiff(stLowAtmo.raw, stHighAtmo.raw);
    assert.ok(
      atmoDiff > 0.25,
      `atmosphereDensity=1.7 + voiceEnergy=0.9 must visibly enrich frame (diff=${atmoDiff.toFixed(3)})`,
    );

    // Save 3 showcase 1080x1920 PNG frames
    const sabrShowcasePath = path.join(showcaseDir, "showcase_sabr_3d_diorama.png");
    const safideenShowcasePath = path.join(showcaseDir, "showcase_safideen_velvet_gold.png");
    const parallaxShowcasePath = path.join(showcaseDir, "showcase_andalusian_parallax.png");
    const pngAndalus = await renderWithShotOverride(
      2,
      9.2,
      { parallaxDepth: 1.8, atmosphereDensity: 1.4, warmth: 0.2 },
      0.65,
    );
    await fsp.writeFile(sabrShowcasePath, pngDeep);
    await fsp.writeFile(safideenShowcasePath, pngHighAtmoVoice);
    await fsp.writeFile(parallaxShowcasePath, pngAndalus);
    console.log(`     saved showcase frames in ${showcaseDir}`);
  });

  await test("all 14 camera moves, all 9 transitions, and all 16 atmosphere kinds render cleanly at 1080x1920", async () => {
    const basePlan = await director.planKidsCinemaShots({
      script: "Тиха светлина огрява арките. Спокойна вода отразява звездите.",
      styleMode: "safideen_velvet_gold",
      seed: 313,
      skipAi: true,
      ledger: { videos: [], dailyImages: {} },
      durationSec: 10,
    });
    const twoShotsPlan: KidsTypes.KidsCinemaShotPlan = {
      ...basePlan,
      shots: basePlan.shots.slice(0, 2),
    };
    const plates = await gen.generateShotPlates({
      plan: twoShotsPlan,
      jobId: "job_v5_sweeps",
      allowAi: false,
      recordInLedger: false,
    });
    const baseAssets = pipeline.finalizeKidsCinemaAssets({
      prepared: { plan: twoShotsPlan, plates },
      totalDurationSec: 8,
    });
    const baseDecoded = await renderer.decodeKidsCinemaAssets(baseAssets, (b) => loadImage(b));
    assert.ok(baseDecoded && baseDecoded.shots.length >= 2);

    const cv = createCanvas(1080, 1920);
    const ctx = cv.getContext("2d");

    // Sweep all 14 camera moves
    for (const move of types.ALL_KIDS_CINEMA_CAMERA_MOVES) {
      baseDecoded.shots[0].timed.spec.camera = move;
      baseDecoded.shots[0].timed.spec.controls = {
        ...types.DEFAULT_KIDS_SHOT_CONTROLS,
        cameraIntensity: 1.5,
        cameraSpeed: 1.4,
        focusX01: 0.3,
        focusY01: 0.65,
      };
      const outStart = renderer.renderKidsCinemaFrame({
        ctx,
        decoded: baseDecoded,
        tSec: baseDecoded.shots[0].timed.startSec + 0.3,
        voiceEnergy: 0.4,
      });
      const outEnd = renderer.renderKidsCinemaFrame({
        ctx,
        decoded: baseDecoded,
        tSec: baseDecoded.shots[0].timed.endSec - 0.3,
        voiceEnergy: 0.7,
      });
      assert.strictEqual(outStart.shotIndex, 0);
      assert.strictEqual(outEnd.shotIndex, 0);
    }

    // Sweep all 9 transitions on shot[1] boundary
    const boundarySec = baseDecoded.shots[1].timed.startSec + 0.28;
    for (const tr of types.ALL_KIDS_CINEMA_TRANSITIONS) {
      baseDecoded.shots[1].timed.spec.transitionIn = tr;
      const out = renderer.renderKidsCinemaFrame({
        ctx,
        decoded: baseDecoded,
        tSec: boundarySec,
        voiceEnergy: 0.5,
      });
      assert.strictEqual(out.shotIndex, baseDecoded.shots[1].timed.spec.shotIndex);
    }

    // Sweep all 16 atmosphere kinds in batches of 4
    for (let i = 0; i < types.ALL_KIDS_CINEMA_ATMOSPHERE_KINDS.length; i += 4) {
      baseDecoded.shots[0].timed.spec.atmosphere =
        types.ALL_KIDS_CINEMA_ATMOSPHERE_KINDS.slice(i, i + 4);
      baseDecoded.shots[0].timed.spec.controls = {
        ...types.DEFAULT_KIDS_SHOT_CONTROLS,
        atmosphereDensity: 1.6,
      };
      renderer.renderKidsCinemaFrame({
        ctx,
        decoded: baseDecoded,
        tSec: 1.2 + i * 0.1,
        voiceEnergy: 0.8,
      });
    }

    const finalPng = cv.toBuffer("image/png");
    const st = await rawPixelStats(finalPng);
    assert.ok(st.avgR + st.avgG + st.avgB > 5, "Rendered sweep frame must not be pure black");
  });

  // =========================================================================
  // 5. PIPELINE SANITIZER, LAYER LOCKING, SERVER FUNCTIONS & /API/HEALTH
  // =========================================================================
  console.log("\n--- [5/5] Pipeline Control Round-Trip, Locked Layers & Server Telemetry ---");

  await test("sanitizeIncomingPlan preserves & clamps controls, atmosphere, foreground, variationKey and enforces intra-video uniqueness", async () => {
    const rawPlan = await director.planKidsCinemaShots({
      script: "Първи кадър за сабр. Втори кадър за светлина. Трети кадър за надежда.",
      styleMode: "sabr_3d_diorama",
      seed: 88,
      skipAi: true,
      ledger: { videos: [], dailyImages: {} },
      durationSec: 16,
    });
    assert.ok(rawPlan.shots.length >= 2);

    const dirtyPlan: KidsTypes.KidsCinemaShotPlan = {
      ...rawPlan,
      shots: rawPlan.shots.map((s, idx) => ({
        ...s,
        // Force duplicate environment on shots 0 and 1 to verify sanitizer deduplicates!
        environment: idx <= 1 ? "sabr_emerald_masjid_door" : s.environment,
        camera: idx === 0 ? "orbit_drift" : "rack_focus_pull",
        transitionIn: idx === 0 ? "page_turn" : "light_leak_sweep",
        lighting: idx === 0 ? "safideen_champagne_cone" : "sabr_warm_window",
        weather: idx === 0 ? "drizzle_mist" : "petals",
        foreground: idx === 0 ? "lantern_string" : "bookshelf_edge",
        atmosphere: idx === 0 ? ["aurora_soft", "candle_breath"] : ["leaves", "fog_roll"],
        controls: {
          ...types.DEFAULT_KIDS_SHOT_CONTROLS,
          parallaxDepth: 99, // should clamp to 2
          warmth: -4, // should clamp to -1
          cameraSpeed: 0.05, // should clamp to 0.25
          atmosphereDensity: 1.65,
          focusX01: 0.22,
          focusY01: 0.78,
        },
        variationKey: `custom_var_${idx}`,
      })),
    };

    const clean = pipeline.sanitizeIncomingPlan(dirtyPlan);
    const s0 = clean.shots[0];
    assert.ok(s0.controls, "Sanitized shot[0] must retain controls");
    assert.strictEqual(s0.controls!.parallaxDepth, 2);
    assert.strictEqual(s0.controls!.warmth, -1);
    assert.strictEqual(s0.controls!.cameraSpeed, 0.25);
    assert.ok(Math.abs(s0.controls!.atmosphereDensity - 1.65) < 1e-6);
    assert.ok(Math.abs(s0.controls!.focusX01 - 0.22) < 1e-6);
    assert.strictEqual(s0.foreground, "lantern_string");
    assert.deepStrictEqual(s0.atmosphere, ["aurora_soft", "candle_breath"]);

    const uniqueness = ledgerMod.auditPlanUniqueness(clean.shots, { videos: [], dailyImages: {} });
    assert.strictEqual(
      uniqueness.zeroIntraRepeats,
      true,
      "sanitizeIncomingPlan must enforce intra-video unique environments",
    );
  });

  await test("resolveLockedPlates & summarizePreparedForJob preserve 4 parallax layers, and server exports + /api/health telemetry work", async () => {
    const prepared = await pipeline.prepareKidsCinemaPlates({
      script: "Тиха нощна молитва под звездите. Златна зора над джамията.",
      styleMode: "safideen_velvet_gold",
      allowAi: false,
      jobId: "job_v5_locked_layers",
      durationSec: 12,
    });
    assert.strictEqual(prepared.plan.styleMode, "safideen_velvet_gold");
    assert.ok(prepared.plates.length >= 2);
    assert.strictEqual(prepared.plates[0].layers?.length, 4);

    const summary = pipeline.summarizePreparedForJob(prepared);
    assert.strictEqual(
      (summary.plates[0] as any).layers?.length,
      4,
      "summarizePreparedForJob should include layers metadata",
    );

    const locked = await pipeline.resolveLockedPlates([
      { shotIndex: 0, cacheKey: prepared.plates[0].cacheKey },
    ]);
    assert.strictEqual(locked.length, 1);
    assert.strictEqual(
      locked[0].layers?.length,
      4,
      "resolveLockedPlates must attach cached depth layers",
    );

    // Check all 9 server functions exist on shot-plates.functions.ts
    for (const fnName of [
      "planKidsCinemaStoryboard",
      "startKidsCinemaStoryboardPlates",
      "getKidsCinemaStoryboardStatus",
      "regenerateKidsCinemaShot",
      "getKidsCinemaUsage",
      "updateKidsCinemaShotControls",
      "applyKidsCinemaPresetToStoryboard",
      "swapKidsCinemaShotScene",
      "getKidsCinemaUniquenessReport",
    ] as const) {
      assert.strictEqual(
        typeof (shotPlatesFns as Record<string, unknown>)[fnName],
        "function",
        `Missing exported server function ${fnName} in shot-plates.functions.ts`,
      );
    }

    // Check /api/health includes kidsCinema telemetry
    const serverEntry = serverMod.default;
    const healthRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/health"),
      {},
      {},
    );
    assert.strictEqual(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as Record<string, any>;
    assert.ok(
      healthJson.kidsCinema && typeof healthJson.kidsCinema === "object",
      `/api/health must include kidsCinema telemetry object (got ${JSON.stringify(healthJson.kidsCinema)})`,
    );
    assert.strictEqual(typeof healthJson.kidsCinema.dailyImagesUsed, "number");
    assert.strictEqual(typeof healthJson.kidsCinema.dailyImagesCap, "number");
    assert.strictEqual(typeof healthJson.kidsCinema.trackedVideos, "number");
    assert.strictEqual(typeof healthJson.kidsCinema.plateCacheMb, "number");
  });

  console.log(`\n✅ ALL ${passed} SABR × SAFIDEEN V5 VERIFICATION CHECKS PASSED (100%)!`);
}

main()
  .then(async () => {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevNurDataDir === undefined) delete process.env.NUR_STUDIO_DATA_DIR;
    else process.env.NUR_STUDIO_DATA_DIR = prevNurDataDir;
    if (prevStudioDataDir === undefined) delete process.env.STUDIO_DATA_DIR;
    else process.env.STUDIO_DATA_DIR = prevStudioDataDir;
    if (prevGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevGeminiKey;
    if (prevAccessKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
    else process.env.STUDIO_ACCESS_KEY = prevAccessKey;
    await fsp.rm(sandbox, { recursive: true, force: true }).catch(() => {});
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("❌ Sabr × SafiDeen V5 verification failed:", err);
    await fsp.rm(sandbox, { recursive: true, force: true }).catch(() => {});
    process.exit(1);
  });
