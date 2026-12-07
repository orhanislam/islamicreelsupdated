/* eslint-disable @typescript-eslint/no-explicit-any -- end-to-end verification & pixel inspection harness */
/**
 * 100% LIVE ON-THE-SPOT BACKGROUND GENERATION — End-to-End Stack Verification Suite
 *
 * Verifies:
 *  1. Per-Shot Intra-Video Uniqueness (`live-animation-agents.ts`):
 *     8-sentence Bulgarian Islamic script -> 8 distinct `Live3DSceneDirective`s, 0 duplicate
 *     `(archStyle, floorPattern, horizonBackdrop)` tuples, 0 adjacent duplicate `archStyle` /
 *     `floorPattern` / `cameraStyle` / `celestialBody`, 8 distinct `proceduralSeed` &
 *     `floorRgb` / `skyMidRgb` values, and 100% smooth character-harmonious `floorPattern`s.
 *  2. Cross-Video Zero Reuse on Identical Script (`live-animation-agents.ts` & `cartoon-plate-generator.ts`):
 *     Two default runs on the exact same Bulgarian script share 0/8 `proceduralSeed`s and 0/8
 *     directive signatures; `computePlateCacheKey` produces distinct keys for different `plan.seed`s
 *     for BOTH `"ai"` and `"procedural"` plates while remaining deterministic within the same storyboard.
 *  3. Live 1080x1920 Canvas World Synthesis & Frame-to-Frame Motion (`motion-live-codegen.ts` & `motion-graphics-renderer.ts`):
 *     Renders all 6 `floorPattern`s, all 8 `archStyle`s, and all 6 `horizonBackdrop`s onto 1080x1920
 *     `@napi-rs/canvas` (unique pixel hashes, measurable live motion p=0.1 -> p=0.8, smooth dark-luxury
 *     foreground floor y=1050..1350 with 0 NaN/transparent holes), VM layer transparency guard, and
 *     end-to-end `renderMotionFrameToPngBuffer` across 4 scenes × 2 `liveRenderSeed`s (4/4 intra-video
 *     distinct scenes, 0/4 cross-video identical frames).
 *  4. Blender 3D Live Parametric Synthesis & Cache Policy (`blender-3d-bridge.ts`, `blender_3d_story_animator.py`, `blender_3d_studio.py`):
 *     `py_compile` exit 0, `LIVE_FRESH_3D_BACKGROUNDS_DEFAULT === true`, and Python AST verification of all
 *     6 `floorPattern`s + `add_live_horizon_backdrop`, `add_live_celestial_feature`, `add_live_hanging_elements`,
 *     and `build_live_parametric_archway`.
 *  5. Autopilot 6-Style + Auto-Rotate Support (`autopilot.functions.ts`) + Render & Create UI Badges.
 *  6. Three 1080x1920 PNG Showcase Frames with grounded 2D character on smooth live courtyard floors.
 *
 * Run: npx tsx src/lib/__tests__/verify-100pct-live-backgrounds.test.ts
 */
import assert from "node:assert";
import crypto from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const prevNodeEnv = process.env.NODE_ENV;
const prevNurDataDir = process.env.NUR_STUDIO_DATA_DIR;
const prevStudioDataDir = process.env.STUDIO_DATA_DIR;
const prevGeminiKey = process.env.GEMINI_API_KEY;
const prevReuseStaticCache = process.env.BLENDER_REUSE_STATIC_CACHE;

const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), "verify-100pct-live-bg-"));
process.env.NUR_STUDIO_DATA_DIR = sandboxDir;
process.env.STUDIO_DATA_DIR = sandboxDir;
process.env.NODE_ENV = "test";
delete process.env.GEMINI_API_KEY;
delete process.env.BLENDER_REUSE_STATIC_CACHE;

const EIGHT_SENTENCE_BG_SCRIPT: Array<{ text: string; duration: number }> = [
  {
    text: "Когато нощта притихне над града, вярващото сърце застава само пред своя Единствен Създател в искрена молитва.",
    duration: 4.0,
  },
  {
    text: "Търпението сабр в мигове на тежко изпитание издига душата по-високо от всяка земна буря и тревога.",
    duration: 4.0,
  },
  {
    text: "Всяка крачка към знанието и четенето на Свещения Коран осветява пътя с чиста небесна мъдрост.",
    duration: 4.0,
  },
  {
    text: "Дори една скрита милостиня садака, дадена заради Аллах, носи благодат и пречиства сърцето от алчност.",
    duration: 4.0,
  },
  {
    text: "Когато човек пази езика си и отвръща на злото с благородство, враговете се превръщат в близки приятели.",
    duration: 4.0,
  },
  {
    text: "Упованието тауаккул не е бездействие, а твърда решителност след като си взел всички позволени причини.",
    duration: 4.0,
  },
  {
    text: "При пукването на зората фаджр ангелите свидетелстват за онези, които избират молитвата пред мекия сън.",
    duration: 4.0,
  },
  {
    text: "А вечната награда за праведните са градините на Дженнет, където мирът и светлината никога не свършват.",
    duration: 4.0,
  },
];

const DEFAULT_BRAIN_DIR = path.resolve(
  "C:/Users/admin/.gemini/antigravity/brain/ee256b0d-7e81-4126-ad30-4754934dd822",
);

let passedCount = 0;
async function runCheck(name: string, fn: () => Promise<void> | void): Promise<void> {
  const t0 = Date.now();
  try {
    await fn();
    passedCount++;
    console.log(`  ✔ ${name} (${Date.now() - t0}ms)`);
  } catch (err) {
    console.error(`  ✘ FAILED: ${name}`);
    throw err;
  }
}

function resolvePythonCommand(): string | null {
  for (const cmd of ["python", "python3", "py"]) {
    try {
      const res = spawnSync(cmd, ["--version"], { encoding: "utf-8", timeout: 5000 });
      if (res.status === 0) return cmd;
    } catch {
      // try next interpreter
    }
  }
  return null;
}

function sha256Buffer(buf: Buffer): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function rgbTupleKey(rgb?: [number, number, number]): string {
  assert(Array.isArray(rgb) && rgb.length === 3, `Expected 3-float RGB tuple, got ${JSON.stringify(rgb)}`);
  return rgb.map((v) => Number(v).toFixed(4)).join(",");
}

function buildDirectiveSignature(spec: Record<string, any>): string {
  return [
    spec.archStyle,
    spec.floorPattern,
    spec.horizonBackdrop,
    spec.cameraStyle,
    spec.celestialBody,
    spec.hangingElements,
    spec.columnLayout,
    spec.floorStyle,
    spec.proceduralSeed,
    rgbTupleKey(spec.floorRgb),
    rgbTupleKey(spec.skyMidRgb),
  ].join("|");
}

function countChangedSamplesAndMeanDiff(
  rgbaA: Buffer,
  rgbaB: Buffer,
  width: number,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  step = 8,
): { changedSamples: number; meanAbsRgbDiff: number; bandHashA: string; bandHashB: string } {
  const hashA = crypto.createHash("sha256");
  const hashB = crypto.createHash("sha256");
  let changedSamples = 0;
  let totalAbsDiff = 0;
  let channelSamples = 0;

  for (let y = y0; y < y1; y += step) {
    for (let x = x0; x < x1; x += step) {
      const o = (y * width + x) * 4;
      const dr = Math.abs(rgbaA[o] - rgbaB[o]);
      const dg = Math.abs(rgbaA[o + 1] - rgbaB[o + 1]);
      const db = Math.abs(rgbaA[o + 2] - rgbaB[o + 2]);
      if (dr + dg + db > 12) changedSamples++;
      totalAbsDiff += dr + dg + db;
      channelSamples += 3;
      hashA.update(rgbaA.subarray(o, o + 4));
      hashB.update(rgbaB.subarray(o, o + 4));
    }
  }

  return {
    changedSamples,
    meanAbsRgbDiff: totalAbsDiff / Math.max(1, channelSamples),
    bandHashA: hashA.digest("hex"),
    bandHashB: hashB.digest("hex"),
  };
}

function inspectForegroundFloorZone(rgba: Buffer, width: number, height: number) {
  assert.strictEqual(rgba.length, width * height * 4, "Unexpected RGBA byte length");
  let lumSum = 0;
  let lumSqSum = 0;
  let samples = 0;
  let blownOutWhiteCount = 0;
  let transparentHoleCount = 0;

  // Check full-canvas alpha integrity (every pixel of a live background world must be opaque)
  for (let y = 0; y < height; y += 12) {
    for (let x = 0; x < width; x += 12) {
      const o = (y * width + x) * 4;
      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      const a = rgba[o + 3];
      assert(!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b) && !Number.isNaN(a), "NaN pixel channel");
      if (a < 250) transparentHoleCount++;
    }
  }

  // Inspect smooth character-harmonious foreground floor zone: y = 1050..1350
  for (let y = 1050; y <= 1350; y += 4) {
    for (let x = 80; x <= 1000; x += 6) {
      const o = (y * width + x) * 4;
      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];
      const a = rgba[o + 3];
      if (a < 255) transparentHoleCount++;
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      lumSum += lum;
      lumSqSum += lum * lum;
      if (lum > 235) blownOutWhiteCount++;
      samples++;
    }
  }

  const meanLum = lumSum / Math.max(1, samples);
  const variance = Math.max(0, lumSqSum / Math.max(1, samples) - meanLum * meanLum);
  return {
    meanLum,
    stdLum: Math.sqrt(variance),
    blownOutRatio: blownOutWhiteCount / Math.max(1, samples),
    transparentHoleCount,
    samples,
  };
}

async function main() {
  console.log("=== VERIFYING 100% LIVE ON-THE-SPOT BACKGROUND GENERATION ACROSS ENTIRE STACK ===");

  const liveAgents = await import("../live-animation-agents");
  const liveCodegen = await import("../motion-live-codegen");
  const motionDirector = await import("../motion-graphics-director");
  const motionRenderer = await import("../motion-graphics-renderer");
  const blenderBridge = await import("../blender-3d-bridge");
  const plateGen = await import("../cartoon-plate-generator");
  const autopilotMod = await import("../autopilot.functions");
  const { createCanvas, loadImage } = await import("@napi-rs/canvas");

  // =========================================================================
  // 1. PER-SHOT INTRA-VIDEO UNIQUENESS (`live-animation-agents.ts`)
  // =========================================================================
  console.log("\n--- [1/6] Per-Shot Intra-Video Uniqueness (`live-animation-agents.ts`) ---");

  await runCheck(
    "synthesizeUniqueLive3DSpecForSentence produces 8 distinct directives with 0 tuple or adjacent repeats and smooth dark-luxury floors",
    () => {
      assert.strictEqual(liveAgents.ALL_FLOOR_PATTERNS.length, 6, "Expected 6 smooth floorPattern modes");
      assert.strictEqual(liveAgents.ALL_ARCH_STYLES.length, 8, "Expected 8 archStyle modes");
      assert.strictEqual(liveAgents.ALL_HORIZON_BACKDROPS.length, 6, "Expected 6 horizonBackdrop modes");

      const usedSignatures = new Set<string>();
      const specs = EIGHT_SENTENCE_BG_SCRIPT.map((seg, idx) =>
        liveAgents.synthesizeUniqueLive3DSpecForSentence({
          spokenText: seg.text,
          sceneIndex: idx,
          totalScenes: EIGHT_SENTENCE_BG_SCRIPT.length,
          paletteId: "midnight_sapphire",
          videoLiveNonce: 77712345,
          usedSignatures,
        }),
      );

      assert.strictEqual(specs.length, 8);
      const tupleSet = new Set<string>();
      const seedSet = new Set<number>();
      const floorRgbSet = new Set<string>();
      const skyMidRgbSet = new Set<string>();

      for (let i = 0; i < specs.length; i++) {
        const s = specs[i];
        assert(
          liveAgents.ALL_FLOOR_PATTERNS.includes(s.floorPattern!),
          `Shot ${i} invalid floorPattern: ${s.floorPattern}`,
        );
        assert(
          liveAgents.ALL_ARCH_STYLES.includes(s.archStyle!),
          `Shot ${i} invalid archStyle: ${s.archStyle}`,
        );
        assert(
          liveAgents.ALL_HORIZON_BACKDROPS.includes(s.horizonBackdrop!),
          `Shot ${i} invalid horizonBackdrop: ${s.horizonBackdrop}`,
        );
        assert(
          liveAgents.SMOOTH_COURTYARD_FLOOR_STYLES.includes(s.floorStyle),
          `Shot ${i} must use smooth character-harmonious courtyard floorStyle, got ${s.floorStyle}`,
        );
        assert(
          typeof s.cameraLensMm === "number" && s.cameraLensMm >= 28 && s.cameraLensMm <= 40,
          `Shot ${i} cameraLensMm out of 28..40mm range: ${s.cameraLensMm}`,
        );

        // Dark-luxury floorRgb check (0.004..0.075 linear, never washed-out beige!)
        assert(Array.isArray(s.floorRgb) && s.floorRgb.length === 3, `Shot ${i} missing floorRgb`);
        for (const ch of s.floorRgb) {
          assert(
            ch >= 0.004 && ch <= 0.075,
            `Shot ${i} floorRgb channel ${ch} must stay in dark-luxury linear range [0.004, 0.075]`,
          );
        }

        tupleSet.add(`${s.archStyle}|${s.floorPattern}|${s.horizonBackdrop}`);
        seedSet.add(s.proceduralSeed);
        floorRgbSet.add(rgbTupleKey(s.floorRgb));
        skyMidRgbSet.add(rgbTupleKey(s.skyMidRgb));

        if (i > 0) {
          const prev = specs[i - 1];
          assert.notStrictEqual(
            s.archStyle,
            prev.archStyle,
            `Adjacent duplicate archStyle on shots ${i - 1} & ${i}: ${s.archStyle}`,
          );
          assert.notStrictEqual(
            s.floorPattern,
            prev.floorPattern,
            `Adjacent duplicate floorPattern on shots ${i - 1} & ${i}: ${s.floorPattern}`,
          );
          assert.notStrictEqual(
            s.cameraStyle,
            prev.cameraStyle,
            `Adjacent duplicate cameraStyle on shots ${i - 1} & ${i}: ${s.cameraStyle}`,
          );
          assert.notStrictEqual(
            s.celestialBody,
            prev.celestialBody,
            `Adjacent duplicate celestialBody on shots ${i - 1} & ${i}: ${s.celestialBody}`,
          );
        }
      }

      assert.strictEqual(tupleSet.size, 8, "Expected 8 distinct (archStyle, floorPattern, horizonBackdrop) tuples");
      assert.strictEqual(seedSet.size, 8, "Expected 8 distinct proceduralSeed values");
      assert.strictEqual(floorRgbSet.size, 8, "Expected 8 distinct floorRgb tuples");
      assert.strictEqual(skyMidRgbSet.size, 8, "Expected 8 distinct skyMidRgb tuples");
    },
  );

  await runCheck(
    "generateLiveShotPromptsAndCode (deterministic offline mode) wires 8 distinct live3DSpec directives & bespoke code across all 8 shots",
    async () => {
      const res = await liveAgents.generateLiveShotPromptsAndCode({
        title: "Търпението Сабр и Светлината на Вярата",
        palette: motionDirector.MOTION_PALETTES.emerald_royal,
        segments: EIGHT_SENTENCE_BG_SCRIPT,
        videoLiveNonce: 91827364,
        offline: true,
      });

      assert.strictEqual(res.framePrompts.length, 8);
      assert.strictEqual(res.shots.length, 8);
      assert.strictEqual(res.verifiedCount, 8);

      const tuples = new Set<string>();
      const seeds = new Set<number>();
      const floorRgbs = new Set<string>();
      const skyMidRgbs = new Set<string>();

      for (let i = 0; i < 8; i++) {
        const spec = res.framePrompts[i].live3DSpec;
        assert(spec, `framePrompts[${i}] must carry live3DSpec`);
        assert(
          liveAgents.ALL_FLOOR_PATTERNS.includes(spec.floorPattern!),
          `framePrompts[${i}] invalid floorPattern: ${spec.floorPattern}`,
        );
        tuples.add(`${spec.archStyle}|${spec.floorPattern}|${spec.horizonBackdrop}`);
        seeds.add(spec.proceduralSeed);
        floorRgbs.add(rgbTupleKey(spec.floorRgb));
        skyMidRgbs.add(rgbTupleKey(spec.skyMidRgb));

        if (i > 0) {
          const prev = res.framePrompts[i - 1].live3DSpec!;
          assert.notStrictEqual(spec.archStyle, prev.archStyle, `Shot ${i} repeated adjacent archStyle`);
          assert.notStrictEqual(spec.floorPattern, prev.floorPattern, `Shot ${i} repeated adjacent floorPattern`);
          assert.notStrictEqual(spec.cameraStyle, prev.cameraStyle, `Shot ${i} repeated adjacent cameraStyle`);
          assert.notStrictEqual(spec.celestialBody, prev.celestialBody, `Shot ${i} repeated adjacent celestialBody`);
        }
      }

      assert.strictEqual(tuples.size, 8, "Offline pipeline must emit 8 unique (arch, floor, horizon) tuples");
      assert.strictEqual(seeds.size, 8, "Offline pipeline must emit 8 unique proceduralSeeds");
      assert.strictEqual(floorRgbs.size, 8, "Offline pipeline must emit 8 unique floorRgb tuples");
      assert.strictEqual(skyMidRgbs.size, 8, "Offline pipeline must emit 8 unique skyMidRgb tuples");
    },
  );

  // =========================================================================
  // 2. CROSS-VIDEO ZERO REUSE ON IDENTICAL SCRIPT
  // =========================================================================
  console.log("\n--- [2/6] Cross-Video Zero Reuse on Identical Script ---");

  await runCheck(
    "two default video generations on the exact same 8-sentence Bulgarian script share 0/8 proceduralSeeds & 0/8 directive signatures",
    async () => {
      const videoA = await liveAgents.generateLiveShotPromptsAndCode({
        title: "Искреност пред Аллах",
        palette: motionDirector.MOTION_PALETTES.midnight_sapphire,
        segments: EIGHT_SENTENCE_BG_SCRIPT,
        offline: true,
      });
      const videoB = await liveAgents.generateLiveShotPromptsAndCode({
        title: "Искреност пред Аллах",
        palette: motionDirector.MOTION_PALETTES.midnight_sapphire,
        segments: EIGHT_SENTENCE_BG_SCRIPT,
        offline: true,
      });

      assert.notStrictEqual(
        videoA.videoLiveNonce,
        videoB.videoLiveNonce,
        "Each video call must generate a fresh cryptographic videoLiveNonce by default",
      );

      const seedsA = new Set(videoA.framePrompts.map((fp) => fp.live3DSpec!.proceduralSeed));
      const seedsB = new Set(videoB.framePrompts.map((fp) => fp.live3DSpec!.proceduralSeed));
      const sigsA = new Set(videoA.framePrompts.map((fp) => buildDirectiveSignature(fp.live3DSpec!)));
      const sigsB = new Set(videoB.framePrompts.map((fp) => buildDirectiveSignature(fp.live3DSpec!)));

      let sharedSeeds = 0;
      for (const seed of seedsB) {
        if (seedsA.has(seed)) sharedSeeds++;
      }
      let sharedSignatures = 0;
      for (const sig of sigsB) {
        if (sigsA.has(sig)) sharedSignatures++;
      }

      assert.strictEqual(sharedSeeds, 0, `Expected 0/8 shared proceduralSeeds across videos, got ${sharedSeeds}`);
      assert.strictEqual(
        sharedSignatures,
        0,
        `Expected 0/8 shared Live3DSceneDirective signatures across videos, got ${sharedSignatures}`,
      );
    },
  );

  await runCheck(
    "computePlateCacheKey in cartoon-plate-generator.ts produces distinct keys across different plan.seeds even for 'ai' plates",
    async () => {
      const identicalSpec: any = {
        shotIndex: 0,
        environment: "sabr_moonlit_prayer_room",
        timeOfDay: "night",
        weather: "clear",
        shotType: "wide_establishing",
        camera: "dolly_in",
        transitionIn: "cross_dissolve",
        lighting: "sabr_warm_window",
        palette: ["sabr_cozy_amber"],
        keyElements: ["prayer rug", "arch window", "crescent moonbeam"],
        subjectAnchor: "center_ rug",
        description: "Quiet moonlit prayer room with warm amber lantern glow",
        symbolicOnly: true,
        foreground: "archway_frame",
        variationKey: "var_sabr_0",
      };

      const keyAiVideoA = await plateGen.computePlateCacheKey(
        identicalSpec,
        { styleMode: "sabr_3d_diorama", seed: 192837465 },
        "ai",
      );
      const keyAiVideoB = await plateGen.computePlateCacheKey(
        identicalSpec,
        { styleMode: "sabr_3d_diorama", seed: 564738291 },
        "ai",
      );
      const keyAiSameStoryboardRepeat = await plateGen.computePlateCacheKey(
        identicalSpec,
        { styleMode: "sabr_3d_diorama", seed: 192837465 },
        "ai",
      );
      const keyAiNextShot = await plateGen.computePlateCacheKey(
        { ...identicalSpec, shotIndex: 1 },
        { styleMode: "sabr_3d_diorama", seed: 192837465 },
        "ai",
      );
      const keyProcVideoA = await plateGen.computePlateCacheKey(
        identicalSpec,
        { styleMode: "sabr_3d_diorama", seed: 192837465 },
        "procedural",
      );
      const keyProcVideoB = await plateGen.computePlateCacheKey(
        identicalSpec,
        { styleMode: "sabr_3d_diorama", seed: 564738291 },
        "procedural",
      );

      assert.notStrictEqual(
        keyAiVideoA,
        keyAiVideoB,
        "AI plate cache keys MUST differ when plan.seed differs so new videos never reuse old plates",
      );
      assert.strictEqual(
        keyAiVideoA,
        keyAiSameStoryboardRepeat,
        "AI plate cache key MUST remain deterministic within the same storyboard seed",
      );
      assert.notStrictEqual(
        keyAiVideoA,
        keyAiNextShot,
        "AI plate cache keys MUST differ for different shotIndex values",
      );
      assert.notStrictEqual(
        keyProcVideoA,
        keyProcVideoB,
        "Procedural plate cache keys MUST differ when plan.seed differs",
      );
    },
  );

  // =========================================================================
  // 3. LIVE 1080x1920 CANVAS WORLD SYNTHESIS & FRAME-TO-FRAME MOTION
  // =========================================================================
  console.log("\n--- [3/6] Live 1080x1920 Canvas World Synthesis & Frame-to-Frame Motion ---");

  await runCheck(
    "renderProceduralLiveWorldFromDirective renders all 6 floorPatterns, 8 archStyles & 6 horizonBackdrops with unique hashes, live motion, and smooth dark-luxury floors",
    () => {
      const W = 1080;
      const H = 1920;
      const cA = createCanvas(W, H);
      const ctxA = cA.getContext("2d");
      const cB = createCanvas(W, H);
      const ctxB = cB.getContext("2d");

      const paletteList = [
        motionDirector.MOTION_PALETTES.midnight_sapphire,
        motionDirector.MOTION_PALETTES.emerald_royal,
        motionDirector.MOTION_PALETTES.desert_amber,
        motionDirector.MOTION_PALETTES.parchment_scholar,
        motionDirector.MOTION_PALETTES.obsidian_glow,
      ];

      // Build 20 distinct live world specs covering ALL 6 floorPatterns, ALL 8 archStyles, and ALL 6 horizonBackdrops!
      const sweepCases: Array<{ label: string; spec: Record<string, any>; pal: any }> = [];
      const baseSpecs = liveAgents.ALL_FLOOR_PATTERNS.map((fp, i) => ({
        label: `floor:${fp}`,
        pal: paletteList[i % paletteList.length],
        spec: {
          ...liveAgents.synthesizeUniqueLive3DSpecForSentence({
            spokenText: EIGHT_SENTENCE_BG_SCRIPT[i % EIGHT_SENTENCE_BG_SCRIPT.length].text,
            sceneIndex: i,
            totalScenes: 20,
            paletteId: paletteList[i % paletteList.length].id,
            videoLiveNonce: 31000 + i * 97,
          }),
          floorPattern: fp,
          archStyle: liveAgents.ALL_ARCH_STYLES[i % 7], // architectural arch visible
          horizonBackdrop: liveAgents.ALL_HORIZON_BACKDROPS[i % 6],
          celestialBody: liveAgents.ALL_CELESTIAL_BODIES[i % 6],
          hangingElements: liveAgents.ALL_HANGING_ELEMENTS[i % 3],
          proceduralSeed: 400001 + i * 13337,
        },
      }));
      sweepCases.push(...baseSpecs);

      liveAgents.ALL_ARCH_STYLES.forEach((arch, i) => {
        const idx = 6 + i;
        const pal = paletteList[idx % paletteList.length];
        sweepCases.push({
          label: `arch:${arch}`,
          pal,
          spec: {
            ...liveAgents.synthesizeUniqueLive3DSpecForSentence({
              spokenText: EIGHT_SENTENCE_BG_SCRIPT[idx % EIGHT_SENTENCE_BG_SCRIPT.length].text,
              sceneIndex: idx,
              totalScenes: 20,
              paletteId: pal.id,
              videoLiveNonce: 52000 + i * 131,
            }),
            archStyle: arch,
            floorPattern: liveAgents.ALL_FLOOR_PATTERNS[i % 6],
            horizonBackdrop: liveAgents.ALL_HORIZON_BACKDROPS[(i + 2) % 6],
            celestialBody: liveAgents.ALL_CELESTIAL_BODIES[(i + 1) % 6],
            hangingElements: arch === "none" ? "suspended_noor_orbs" : liveAgents.ALL_HANGING_ELEMENTS[i % 3],
            proceduralSeed: 700003 + i * 19937,
          },
        });
      });

      liveAgents.ALL_HORIZON_BACKDROPS.forEach((hb, i) => {
        const idx = 14 + i;
        const pal = paletteList[idx % paletteList.length];
        sweepCases.push({
          label: `horizon:${hb}`,
          pal,
          spec: {
            ...liveAgents.synthesizeUniqueLive3DSpecForSentence({
              spokenText: EIGHT_SENTENCE_BG_SCRIPT[idx % EIGHT_SENTENCE_BG_SCRIPT.length].text,
              sceneIndex: idx,
              totalScenes: 20,
              paletteId: pal.id,
              videoLiveNonce: 84000 + i * 173,
            }),
            horizonBackdrop: hb,
            archStyle: liveAgents.ALL_ARCH_STYLES[(i + 1) % 7],
            floorPattern: liveAgents.ALL_FLOOR_PATTERNS[(i + 3) % 6],
            celestialBody: liveAgents.ALL_CELESTIAL_BODIES[(i + 4) % 6],
            hangingElements: liveAgents.ALL_HANGING_ELEMENTS[i % 3],
            proceduralSeed: 950009 + i * 27649,
          },
        });
      });

      assert.strictEqual(sweepCases.length, 20);
      const pixelHashes = new Set<string>();

      for (let idx = 0; idx < sweepCases.length; idx++) {
        const { label, spec, pal } = sweepCases[idx];

        ctxA.clearRect(0, 0, W, H);
        liveCodegen.renderProceduralLiveWorldFromDirective(ctxA, {
          spec,
          palette: pal,
          p: 0.1,
          localT: 0.3,
          tSecGlobal: idx * 3.5 + 0.3,
          voiceEnergy: 0.45,
          groundY: 1136,
          sceneIndex: idx,
        });
        const rgbaEarly = Buffer.from(cA.data());

        ctxB.clearRect(0, 0, W, H);
        liveCodegen.renderProceduralLiveWorldFromDirective(ctxB, {
          spec,
          palette: pal,
          p: 0.8,
          localT: 2.8,
          tSecGlobal: idx * 3.5 + 2.8,
          voiceEnergy: 0.78,
          groundY: 1136,
          sceneIndex: idx,
        });
        const rgbaLate = Buffer.from(cB.data());

        const shotHash = sha256Buffer(rgbaEarly);
        assert(
          !pixelHashes.has(shotHash),
          `Duplicate pixel hash produced for ${label} — every live shot must render a unique background!`,
        );
        pixelHashes.add(shotHash);

        // Verify genuine live frame-to-frame animation between p=0.1 (0.3s) and p=0.8 (2.8s)
        const motion = countChangedSamplesAndMeanDiff(rgbaEarly, rgbaLate, W, 40, 1040, 80, 1840, 12);
        assert(
          motion.changedSamples >= 80 && motion.meanAbsRgbDiff > 0.35,
          `Expected genuine live animation motion on ${label} between p=0.1 and p=0.8 (got changedSamples=${motion.changedSamples}, meanDiff=${motion.meanAbsRgbDiff.toFixed(3)})`,
        );

        // Verify smooth character-harmonious foreground floor zone (y = 1050..1350)
        const floorStats = inspectForegroundFloorZone(rgbaEarly, W, H);
        assert.strictEqual(
          floorStats.transparentHoleCount,
          0,
          `Live world ${label} must have 0 transparent holes (got ${floorStats.transparentHoleCount})`,
        );
        assert(
          floorStats.meanLum >= 2.5 && floorStats.meanLum <= 110,
          `Foreground floor zone (y=1050..1350) on ${label} must have dark-luxury honed luminance, got meanLum=${floorStats.meanLum.toFixed(2)}`,
        );
        assert(
          floorStats.blownOutRatio < 0.005,
          `Foreground floor zone on ${label} must NOT have blown-out white snow glare, got blownOutRatio=${floorStats.blownOutRatio.toFixed(4)}`,
        );
      }

      assert.strictEqual(pixelHashes.size, 20, "All 20 swept live world configurations must yield 20 unique pixel hashes");

      // Regression guard: single-bay wide horseshoe_cordoba arch must NEVER draw floating red voussoirs above entablatureTop
      ctxA.clearRect(0, 0, W, H);
      liveCodegen.renderProceduralLiveWorldFromDirective(ctxA, {
        spec: {
          floorStyle: "dark_polished_marble",
          cameraStyle: "slow_dolly_in",
          atmosphereMood: "calm_clear_night",
          archStyle: "horseshoe_cordoba",
          archCount: 1,
          archWidth: 4.4,
          archHeight: 4.3,
          columnLayout: "flanking_pair",
          floorPattern: "octagonal_star_inlay",
          floorRgb: [0.012, 0.024, 0.048],
          stoneRgb: [0.042, 0.068, 0.115],
          goldRgb: [0.84, 0.64, 0.24],
          skyHighRgb: [0.006, 0.014, 0.038],
          skyMidRgb: [0.018, 0.048, 0.118],
          skyLowRgb: [0.048, 0.105, 0.215],
          horizonBackdrop: "starry_open_infinity",
          celestialBody: "starfield_only",
          hangingElements: "swaying_brass_lanterns",
          cameraLensMm: 32,
          proceduralSeed: 606060,
        },
        palette: motionDirector.MOTION_PALETTES.midnight_sapphire,
        p: 0.5,
        localT: 1.5,
        groundY: 1136,
        sceneIndex: 0,
      });
      const cordobaPx = Buffer.from(cA.data());
      let floatingRedSkyPixels = 0;
      // For archCount=1 & archHeight=4.3 at horizonY~825, entablatureTop is ~575; sky y=340..540 must have 0 red voussoir wedges!
      for (let y = 340; y <= 540; y += 2) {
        for (let x = 320; x <= 760; x += 4) {
          const o = (y * W + x) * 4;
          if (cordobaPx[o] - cordobaPx[o + 2] > 28) floatingRedSkyPixels++;
        }
      }
      assert.strictEqual(
        floatingRedSkyPixels,
        0,
        `horseshoe_cordoba (archCount=1) must NOT draw floating red voussoirs in sky above wall! floatingRedSkyPixels=${floatingRedSkyPixels}`,
      );
    },
  );

  await runCheck(
    "VM sandbox exposes live_world_bg_1080p APIs while keeping actor_3d_card, atmosphere_bg/fg_1080p & explainer_1080p 100% transparent",
    async () => {
      const pal = motionDirector.MOTION_PALETTES.midnight_sapphire;
      const code = `
        if (state.renderLayer === "live_world_bg_1080p") {
          api.drawHangingLantern(260, 185, 110, api.sin(t * 2.1) * 0.08, 0.72);
        }
        const walkP = api.easeOut(api.clamp01(p / 0.6));
        const sk = api.drawPerson3D(api.lerp(320, 540, walkP), api.lerp(0.18, 0.42, walkP), "walk", { facing: 1, phase: t * 5.2 });
        api.drawSparkTrail(sk.rHand.x, sk.rHand.y, 540, 680, p, 12, pal.accent, t);
      `;
      const fn = await liveCodegen.compileLiveShotCode(code, {
        symbolicOnly: false,
        overlayOn3DBackground: true,
      });
      assert(fn, "Live shot code using state.renderLayer === 'live_world_bg_1080p' must compile cleanly");

      const ver = await liveCodegen.verifyCompiledLiveShotDetailed(fn!, pal, {
        overlayOn3DBackground: true,
        storyScene: "story_sanctuary_gate_opening",
        characterStyle: "tanzil_vector",
      });
      assert(ver.ok, `verifyCompiledLiveShotDetailed failed: ${ver.reason}`);
      assert(ver.opaqueCoverageRatio < 0.5, `Overlay must stay transparent, got ${ver.opaqueCoverageRatio}`);

      for (const transparentLayer of [
        "actor_3d_card",
        "atmosphere_bg_1080p",
        "atmosphere_fg_1080p",
        "explainer_1080p",
      ] as const) {
        const layerCanvas = createCanvas(1080, 1920);
        const layerCtx = layerCanvas.getContext("2d");
        fn!(layerCtx, 0.5, 2.0, 0.6, pal, {
          overlayOn3DBackground: true,
          renderLayer: transparentLayer,
          storyScene: "story_sanctuary_gate_opening",
        });
        const px = Buffer.from(layerCanvas.data());
        let opaqueCount = 0;
        let totalCount = 0;
        for (let y = 100; y < 1800; y += 30) {
          for (let x = 80; x < 1000; x += 30) {
            totalCount++;
            if (px[(y * 1080 + x) * 4 + 3] > 235) opaqueCount++;
          }
        }
        assert(
          opaqueCount / totalCount < 0.35,
          `Layer ${transparentLayer} must stay transparent (opaqueRatio=${(opaqueCount / totalCount).toFixed(3)})`,
        );
      }
    },
  );

  await runCheck(
    "renderMotionFrameToPngBuffer across 4 scenes × 2 liveRenderSeeds yields 4/4 distinct intra-video backgrounds and 0/4 identical cross-video frames",
    async () => {
      const fourSegments = EIGHT_SENTENCE_BG_SCRIPT.slice(0, 4);
      const basePlan = await motionDirector.planSalafiMotionStoryboard({
        segments: fourSegments,
        totalDurationSec: 16.0,
        title: "Светлина и Търпение",
        skipAi: true,
      });

      const normalizedScenes = fourSegments.map((seg, idx) => ({
        ...(basePlan.scenes[idx] || basePlan.scenes[0]),
        index: idx,
        startSec: idx * 4.0,
        endSec: (idx + 1) * 4.0,
        durationSec: 4.0,
        spokenText: seg.text,
        headlineTop: `ПОУКА ${idx + 1}`,
        headlineAccent: ["ИХЛЯС", "САБР", "КОРАН", "САДАКА"][idx],
        // Clear any pre-baked spec so renderer synthesizes live worlds purely from plan + liveRenderSeed!
        liveFramePrompt: undefined,
        liveCode: undefined,
        liveCodeVerified: false,
      }));

      const sharedPlan = {
        ...basePlan,
        artEngine: "tanzil_vector" as const,
        paletteId: "midnight_sapphire" as const,
        palette: motionDirector.MOTION_PALETTES.midnight_sapphire,
        totalDurationSec: 16.0,
        scenes: normalizedScenes,
      };

      const seedVideoA = 13579246;
      const seedVideoB = 86420975;
      const sampleTimes = [1.6, 5.6, 9.6, 13.6]; // middle of scenes 0, 1, 2, 3 (outside cross-dissolve window)

      const decodeRgba = async (png: Buffer) => {
        const img = await loadImage(png);
        assert.strictEqual(img.width, 1080);
        assert.strictEqual(img.height, 1920);
        const cv = createCanvas(1080, 1920);
        const cx = cv.getContext("2d");
        cx.drawImage(img, 0, 0);
        return Buffer.from(cv.data());
      };

      const framesA: Buffer[] = [];
      const framesB: Buffer[] = [];
      const fullHashesA = new Set<string>();
      const fullHashesB = new Set<string>();
      const bgSkyArchHashesA = new Set<string>();
      const bgSkyArchHashesB = new Set<string>();

      for (let sIdx = 0; sIdx < sampleTimes.length; sIdx++) {
        const tSec = sampleTimes[sIdx];
        const pngA = await motionRenderer.renderMotionFrameToPngBuffer(sharedPlan, tSec, {
          liveRenderSeed: seedVideoA,
          titleText: "Светлина и Търпение",
        });
        const pngB = await motionRenderer.renderMotionFrameToPngBuffer(sharedPlan, tSec, {
          liveRenderSeed: seedVideoB,
          titleText: "Светлина и Търпение",
        });

        const rgbaA = await decodeRgba(pngA);
        const rgbaB = await decodeRgba(pngB);
        framesA.push(rgbaA);
        framesB.push(rgbaB);

        const hashA = sha256Buffer(rgbaA);
        const hashB = sha256Buffer(rgbaB);
        fullHashesA.add(hashA);
        fullHashesB.add(hashB);

        // Compare outer sky + horizon + arch margin bands (x=40..220 & x=860..1040, y=520..1360) avoiding center actor/text
        const cmpCross = countChangedSamplesAndMeanDiff(rgbaA, rgbaB, 1080, 40, 240, 520, 1360, 6);
        bgSkyArchHashesA.add(cmpCross.bandHashA);
        bgSkyArchHashesB.add(cmpCross.bandHashB);

        assert.notStrictEqual(
          hashA,
          hashB,
          `Scene ${sIdx} must NOT produce identical frames between Video A and Video B!`,
        );
        assert.notStrictEqual(
          cmpCross.bandHashA,
          cmpCross.bandHashB,
          `Scene ${sIdx} background world band must differ between Video A and Video B!`,
        );
        assert(
          cmpCross.changedSamples >= 40 && cmpCross.meanAbsRgbDiff > 0.8,
          `Scene ${sIdx} cross-video background world must visibly change (changed=${cmpCross.changedSamples}, meanDiff=${cmpCross.meanAbsRgbDiff.toFixed(2)})`,
        );
      }

      assert.strictEqual(fullHashesA.size, 4, "Video A must have 4/4 distinct rendered scene frames");
      assert.strictEqual(fullHashesB.size, 4, "Video B must have 4/4 distinct rendered scene frames");
      assert.strictEqual(bgSkyArchHashesA.size, 4, "Video A must have 4/4 distinct background world bands");
      assert.strictEqual(bgSkyArchHashesB.size, 4, "Video B must have 4/4 distinct background world bands");

      // Intra-video determinism check (zero 60fps flicker for identical timestamp & seed)
      const repeatPngA0 = await motionRenderer.renderMotionFrameToPngBuffer(sharedPlan, sampleTimes[0], {
        liveRenderSeed: seedVideoA,
        titleText: "Светлина и Търпение",
      });
      const repeatRgbaA0 = await decodeRgba(repeatPngA0);
      assert.strictEqual(
        sha256Buffer(repeatRgbaA0),
        sha256Buffer(framesA[0]),
        "Same video & same timestamp must render deterministically with 0 flicker",
      );
    },
  );

  // =========================================================================
  // 4. BLENDER 3D LIVE PARAMETRIC SYNTHESIS & CACHE POLICY
  // =========================================================================
  console.log("\n--- [4/6] Blender 3D Live Parametric Synthesis & Cache Policy ---");

  await runCheck(
    "py_compile passes on blender_3d_story_animator.py & blender_3d_studio.py, LIVE_FRESH_3D_BACKGROUNDS_DEFAULT === true, and AST confirms all 6 floorPatterns & 4 parametric builders",
    () => {
      assert.strictEqual(
        blenderBridge.LIVE_FRESH_3D_BACKGROUNDS_DEFAULT,
        true,
        "LIVE_FRESH_3D_BACKGROUNDS_DEFAULT must be true by default (cross-video disk cache disabled)",
      );

      const repoRoot = process.cwd();
      const storyPyPath = path.resolve(repoRoot, "scripts", "blender_3d_story_animator.py");
      const studioPyPath = path.resolve(repoRoot, "scripts", "blender_3d_studio.py");
      const bridgeTsPath = path.resolve(repoRoot, "src", "lib", "blender-3d-bridge.ts");

      const bridgeSrc = fs.readFileSync(bridgeTsPath, "utf-8");
      assert(
        bridgeSrc.includes("LIVE_FRESH_3D_BACKGROUNDS_DEFAULT") &&
          bridgeSrc.includes("liveVideoNonce") &&
          bridgeSrc.includes("disableWorldDiskCache"),
        "blender-3d-bridge.ts must wire LIVE_FRESH_3D_BACKGROUNDS_DEFAULT, liveVideoNonce, and disableWorldDiskCache",
      );

      const pyCmd = resolvePythonCommand();
      assert(pyCmd, "Python interpreter must be available for py_compile and AST audit");

      execFileSync(pyCmd, ["-m", "py_compile", storyPyPath, studioPyPath], {
        stdio: "pipe",
        timeout: 15000,
      });

      const pyAstCheck = `
import ast, json, sys

story_path, studio_path = sys.argv[1], sys.argv[2]
with open(story_path, "r", encoding="utf-8") as f:
    story_src = f.read()
    story_tree = ast.parse(story_src, filename=story_path)
with open(studio_path, "r", encoding="utf-8") as f:
    studio_src = f.read()
    studio_tree = ast.parse(studio_src, filename=studio_path)

defined_funcs = {n.name for n in ast.walk(story_tree) if isinstance(n, ast.FunctionDef)}
called_funcs = {
    n.func.id for n in ast.walk(story_tree)
    if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)
}
string_constants = {
    n.value for n in ast.walk(story_tree)
    if isinstance(n, ast.Constant) and isinstance(n.value, str)
}
studio_strings = {
    n.value for n in ast.walk(studio_tree)
    if isinstance(n, ast.Constant) and isinstance(n.value, str)
}

print(json.dumps({
    "definedFuncs": sorted(list(defined_funcs)),
    "calledFuncs": sorted(list(called_funcs)),
    "floorPatternsFound": [
        p for p in [
            "perspective_gold_grid",
            "octagonal_star_inlay",
            "concentric_sanctuary_rings",
            "wide_travertine_slabs",
            "herringbone_courtyard",
            "minimalist_mirror_seam",
        ]
        if p in string_constants
    ],
    "archStylesFound": [
        a for a in [
            "pointed_andalusian",
            "horseshoe_cordoba",
            "multifoil_moroccan",
            "twin_arcade",
            "open_colonnade",
            "minimalist_monolith",
            "domed_pavilion",
            "none",
        ]
        if a in string_constants
    ],
    "studioHasDisableCache": "disableWorldDiskCache" in studio_strings,
    "studioHasLiveSeed": "liveSeed" in studio_strings,
}))
`;
      const astOut = execFileSync(pyCmd, ["-c", pyAstCheck, storyPyPath, studioPyPath], {
        encoding: "utf-8",
        timeout: 15000,
      });
      const report = JSON.parse(astOut.trim());

      assert.strictEqual(
        report.floorPatternsFound.length,
        6,
        `Expected all 6 floorPatterns in blender_3d_story_animator.py AST, got ${JSON.stringify(report.floorPatternsFound)}`,
      );
      assert.strictEqual(
        report.archStylesFound.length,
        8,
        `Expected all 8 archStyles in blender_3d_story_animator.py AST, got ${JSON.stringify(report.archStylesFound)}`,
      );

      for (const reqFn of [
        "add_live_horizon_backdrop",
        "add_live_celestial_feature",
        "add_live_hanging_elements",
        "build_live_parametric_archway",
      ]) {
        assert(
          report.definedFuncs.includes(reqFn),
          `Missing function definition ${reqFn} in blender_3d_story_animator.py`,
        );
        assert(
          report.calledFuncs.includes(reqFn),
          `Function ${reqFn} is defined but NEVER called in blender_3d_story_animator.py`,
        );
      }

      assert(report.studioHasDisableCache, "blender_3d_studio.py must read disableWorldDiskCache");
      assert(report.studioHasLiveSeed, "blender_3d_studio.py must read liveSeed");
    },
  );

  // =========================================================================
  // 5. AUTOPILOT 6-STYLE + AUTO-ROTATE SUPPORT & PIPELINE WIRING
  // =========================================================================
  console.log("\n--- [5/6] Autopilot 6-Style + Auto-Rotate Support & Pipeline Wiring ---");

  await runCheck(
    "autopilot.functions.ts preserves all 6 KidsCinema styles + auto_live_rotate and rotates cleanly across consecutive runs",
    () => {
      for (const style of [
        "painterly_ghibli",
        "storybook_cartoon_saloon",
        "stylized_3d_pixar",
        "flat_vector_safideen",
        "sabr_3d_diorama",
        "safideen_velvet_gold",
        "auto_live_rotate",
      ] as const) {
        const normalized = autopilotMod.normalizeConfig({ kidsCinemaStyle: style });
        assert.strictEqual(
          normalized.kidsCinemaStyle,
          style,
          `normalizeConfig failed to preserve kidsCinemaStyle="${style}" (got "${normalized.kidsCinemaStyle}")`,
        );
      }

      const rotated = new Set<string>();
      for (let i = 0; i < 6; i++) {
        rotated.add(autopilotMod.resolveAutopilotKidsCinemaStyle("auto_live_rotate", i));
      }
      assert.strictEqual(rotated.size, 6, "auto_live_rotate must cycle through all 6 Kids-Cinema styles");
      assert(rotated.has("sabr_3d_diorama"), "Rotation must include sabr_3d_diorama");
      assert(rotated.has("safideen_velvet_gold"), "Rotation must include safideen_velvet_gold");

      const renderSrc = fs.readFileSync(path.resolve(process.cwd(), "src/lib/render.functions.ts"), "utf-8");
      assert(
        renderSrc.includes("liveRenderSeed"),
        "src/lib/render.functions.ts must generate & thread fresh cryptographic liveRenderSeed per render job",
      );

      const createSrc = fs.readFileSync(path.resolve(process.cwd(), "src/routes/_app/create.tsx"), "utf-8");
      assert(
        createSrc.includes("На живо генерирани фонове за всеки кадър"),
        "src/routes/_app/create.tsx must display the Bulgarian live-backgrounds status badge",
      );
    },
  );

  // =========================================================================
  // 6. SAVE 3 RENDERED 1080x1920 PNG SHOWCASE FRAMES
  // =========================================================================
  console.log("\n--- [6/6] Rendering 3 Showcase 1080x1920 PNG Frames (Live Worlds + Smooth Floor + 2D Character) ---");

  await runCheck(
    "renders 3 distinct 1080x1920 showcase PNGs with bespoke live worlds, smooth courtyard inlays, and grounded 2D character",
    async () => {
      const outDir =
        process.env.LIVE_BG_SHOWCASE_OUT_DIR ||
        (fs.existsSync(DEFAULT_BRAIN_DIR) ? DEFAULT_BRAIN_DIR : sandboxDir);
      await fsp.mkdir(outDir, { recursive: true });

      const showcaseConfigs: Array<{
        fileName: string;
        caption: string;
        paletteId: keyof typeof motionDirector.MOTION_PALETTES;
        spokenText: string;
        headlineTop: string;
        headlineAccent: string;
        realAction: any;
        spec: Record<string, any>;
      }> = [
        {
          fileName: "showcase_live_world_1_sapphire_cordoba.png",
          caption: "Live Cordoba arch, minaret skyline, octagonal floor, dua believer",
          paletteId: "midnight_sapphire",
          spokenText:
            "В тишината на нощта вярващият вдига ръце в искрена дуа към своя Господар.",
          headlineTop: "ИСКРЕНА ДУА",
          headlineAccent: "В ПОЛУНОЩ",
          realAction: "dua_hands_sky",
          spec: {
            floorStyle: "dark_polished_marble",
            cameraStyle: "slow_dolly_in",
            atmosphereMood: "calm_clear_night",
            archStyle: "horseshoe_cordoba",
            archCount: 3,
            archWidth: 3.6,
            archHeight: 5.2,
            columnLayout: "flanking_pair",
            floorPattern: "octagonal_star_inlay",
            floorRgb: [0.011, 0.023, 0.046],
            stoneRgb: [0.044, 0.070, 0.122],
            goldRgb: [0.88, 0.68, 0.28],
            skyHighRgb: [0.005, 0.012, 0.036],
            skyMidRgb: [0.018, 0.048, 0.118],
            skyLowRgb: [0.052, 0.112, 0.224],
            accentRgb: [0.92, 0.76, 0.38],
            keyLightRgb: [0.96, 0.84, 0.58],
            horizonBackdrop: "distant_minaret_skyline",
            celestialBody: "crescent_right",
            hangingElements: "swaying_brass_lanterns",
            cameraLensMm: 32,
            proceduralSeed: 10192837,
          },
        },
        {
          fileName: "showcase_live_world_2_emerald_andalusian.png",
          caption: "Live Andalusian colonnade, misty mountains, sanctuary rings, seeker",
          paletteId: "emerald_royal",
          spokenText:
            "Всяка крачка към знанието и търпението води сърцето към вечна светлина.",
          headlineTop: "ПЪТЯТ НА",
          headlineAccent: "ЗНАНИЕТО",
          realAction: "walk_forward_lantern",
          spec: {
            floorStyle: "emerald_zellige_marble",
            cameraStyle: "crane_rise_reveal",
            atmosphereMood: "dramatic_godrays",
            archStyle: "pointed_andalusian",
            archCount: 3,
            archWidth: 3.4,
            archHeight: 5.4,
            columnLayout: "octagonal_pillars",
            floorPattern: "concentric_sanctuary_rings",
            floorRgb: [0.010, 0.031, 0.026],
            stoneRgb: [0.038, 0.084, 0.072],
            goldRgb: [0.86, 0.68, 0.26],
            skyHighRgb: [0.004, 0.019, 0.016],
            skyMidRgb: [0.016, 0.068, 0.056],
            skyLowRgb: [0.048, 0.148, 0.118],
            accentRgb: [0.94, 0.78, 0.40],
            keyLightRgb: [0.97, 0.86, 0.60],
            horizonBackdrop: "misty_mountain_silhouettes",
            celestialBody: "divine_zenith_shaft",
            hangingElements: "suspended_noor_orbs",
            cameraLensMm: 34,
            proceduralSeed: 48271963,
          },
        },
        {
          fileName: "showcase_live_world_3_amber_moroccan.png",
          caption: "Live Moroccan pavilion, dawn dunes, gold grid floor, sakina",
          paletteId: "desert_amber",
          spokenText:
            "Упованието в Аллах носи спокойствие дори сред най-дългите пустинни изпитания.",
          headlineTop: "СПОКОЙСТВИЕ И",
          headlineAccent: "УПОВАНИЕ",
          realAction: "heart_clarity_peace",
          spec: {
            floorStyle: "warm_sandstone",
            cameraStyle: "low_hero_push",
            atmosphereMood: "warm_dawn_haze",
            archStyle: "multifoil_moroccan",
            archCount: 1,
            archWidth: 4.1,
            archHeight: 5.5,
            columnLayout: "wide_courtyard",
            floorPattern: "perspective_gold_grid",
            floorRgb: [0.033, 0.021, 0.014],
            stoneRgb: [0.104, 0.070, 0.046],
            goldRgb: [0.92, 0.70, 0.28],
            skyHighRgb: [0.018, 0.011, 0.024],
            skyMidRgb: [0.072, 0.038, 0.050],
            skyLowRgb: [0.190, 0.102, 0.058],
            accentRgb: [0.96, 0.80, 0.42],
            keyLightRgb: [0.99, 0.86, 0.58],
            horizonBackdrop: "rolling_far_dunes",
            celestialBody: "low_dawn_glow",
            hangingElements: "draped_arch_lamps",
            cameraLensMm: 30,
            proceduralSeed: 93746281,
          },
        },
      ];

      const showcaseHashes = new Set<string>();

      for (let i = 0; i < showcaseConfigs.length; i++) {
        const cfg = showcaseConfigs[i];
        const pal = motionDirector.MOTION_PALETTES[cfg.paletteId];
        const basePlan = await motionDirector.planSalafiMotionStoryboard({
          segments: [{ text: cfg.spokenText, duration: 5.0 }],
          totalDurationSec: 5.0,
          title: `${cfg.headlineTop} ${cfg.headlineAccent}`,
          skipAi: true,
        });

        const bespokeCode = [
          `const walkP = api.easeOut(api.clamp01(p / 0.55));`,
          `const x = api.lerp(${360 + i * 35}, ${520 + (i - 1) * 28}, walkP);`,
          `const depth = api.lerp(0.14, 0.32, walkP);`,
          i === 0
            ? `const sk = api.blendPerson3D(x, depth, "walk", "dua", walkP, { facing: 1, phase: t * 3.0 }); api.drawSparkTrail(sk.rHand.x, sk.rHand.y, 540, 620, p, 14, pal.accent, t);`
            : i === 1
              ? `const sk = api.drawPerson3D(x, depth, "carry", { facing: 1, phase: t * 4.5 }); api.drawLantern(sk.rHand.x + 10, sk.rHand.y + 6, 0.78, api.sin(t * 2.8) * 0.1, 0.88);`
              : `const sk = api.blendPerson3D(x, depth, "idle", "heart_hands", walkP, { facing: -1, phase: t * 2.4 }); api.drawGroundRipple(x, depth, 185, 3, t, pal.accent, 0.55);`,
          `api.drawParticles(540, 860, 620, 420, 14, t, -1);`,
        ].join("\n");

        const scene = {
          ...basePlan.scenes[0],
          index: 0,
          startSec: 0,
          endSec: 5.0,
          durationSec: 5.0,
          paletteId: cfg.paletteId,
          spokenText: cfg.spokenText,
          headlineTop: cfg.headlineTop,
          headlineAccent: cfg.headlineAccent,
          realAction: cfg.realAction,
          liveCode: bespokeCode,
          liveCodeVerified: true,
          liveFramePrompt: {
            sceneIndex: 0,
            shotTitleBg: `${cfg.headlineTop} ${cfg.headlineAccent}`,
            stageIntegrationNote: "Grounded 2D believer on smooth dark-luxury perspective courtyard floor",
            startX: 380,
            endX: 520,
            startDepth: 0.14,
            endDepth: 0.32,
            keyframes: {
              p00_start: "Влизане в двора",
              p33_action: "Движение по гладкия под",
              p66_climax: "Кулминация под арката",
              p100_resolve: "Спокойствие и светлина",
            },
            propsAndEffects: ["lantern", "particles"],
            useCharacter: true,
            symbolicOnly: false,
            blenderStoryScene: "story_sanctuary_gate_opening" as const,
            live3DSpec: cfg.spec as any,
          },
        };

        const plan = {
          ...basePlan,
          artEngine: "tanzil_vector" as const,
          paletteId: cfg.paletteId,
          palette: pal,
          totalDurationSec: 5.0,
          liveSeed: cfg.spec.proceduralSeed,
          scenes: [scene],
        };

        // Render at tSec = 3.4s so opening badge has cleared and full 2-color headline + character + live world shine
        const pngBuf = await motionRenderer.renderMotionFrameToPngBuffer(plan, 3.4, {
          liveRenderSeed: cfg.spec.proceduralSeed,
          titleText: `${cfg.headlineTop} ${cfg.headlineAccent}`,
        });

        assert(pngBuf.length > 45_000, `Showcase PNG ${cfg.fileName} must be rich (>45KB), got ${pngBuf.length}B`);
        const img = await loadImage(pngBuf);
        assert.strictEqual(img.width, 1080);
        assert.strictEqual(img.height, 1920);

        const hash = sha256Buffer(pngBuf);
        assert(!showcaseHashes.has(hash), `Showcase PNG ${cfg.fileName} must be visually unique`);
        showcaseHashes.add(hash);

        const absOut = path.resolve(outDir, cfg.fileName);
        await fsp.writeFile(absOut, pngBuf);
        console.log(`Screenshot: ${absOut} | ${cfg.caption}`);
      }

      assert.strictEqual(showcaseHashes.size, 3, "All 3 showcase PNGs must be 100% distinct");
    },
  );

  console.log(`\n✅ ALL ${passedCount} LIVE ON-THE-SPOT BACKGROUND VERIFICATION SUITES PASSED (100%)!`);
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
    if (prevReuseStaticCache === undefined) delete process.env.BLENDER_REUSE_STATIC_CACHE;
    else process.env.BLENDER_REUSE_STATIC_CACHE = prevReuseStaticCache;
    await fsp.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
    process.exit(0);
  })
  .catch(async (err) => {
    console.error("❌ 100% Live Background Verification Suite FAILED:", err);
    await fsp.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
    process.exit(1);
  });
