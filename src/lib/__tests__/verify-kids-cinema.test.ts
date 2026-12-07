/* eslint-disable @typescript-eslint/no-explicit-any -- fetch mocks */
/**
 * KIDS-CINEMA ENGINE — verification suite (offline, deterministic, no real API calls).
 * Run: npx tsx src/lib/__tests__/verify-kids-cinema.test.ts
 */
import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";

const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "kids-cinema-test-"));
process.env.NUR_STUDIO_DATA_DIR = sandbox;
process.env.NODE_ENV = "test";
delete process.env.GEMINI_API_KEY;

const SCRIPT =
  "Когато хората спят, вярващият става през нощта и се моли в тишината на джамията. " +
  "Пророка Мухаммед, мир нему, е казал, че Аллах слиза до най-ниското небе в последната третина на нощта. " +
  "Който се покае искрено, ще намери светлина по пътя си. " +
  "Пустинята е тиха, но сърцето на вярващия е спокойно. " +
  "А наградата е Дженнета, градини под които текат реки.";

let passed = 0;
async function test(name: string, fn: () => Promise<void> | void) {
  const t0 = Date.now();
  try {
    await fn();
    passed++;
    console.log(`  ✔ ${name} (${Date.now() - t0}ms)`);
  } catch (e) {
    console.error(`  ✘ ${name}`);
    throw e;
  }
}

async function main() {
  console.log("=== VERIFYING KIDS-CINEMA UNIQUE BACKGROUND ENGINE ===");
  const director = await import("../scene-art-director");
  const bible = await import("../kids-cinema-style-bible");
  const types = await import("../kids-cinema-types");
  const ledgerMod = await import("../visual-uniqueness-ledger");
  const cache = await import("../generated-asset-cache");
  const gen = await import("../cartoon-plate-generator");
  const pipeline = await import("../kids-cinema-pipeline");
  const painter = await import("../procedural-cartoon-world");
  const gemini = await import("../gemini");
  const emptyLedger = { videos: [], dailyImages: {} };

  await test("script chunking covers every word contiguously", () => {
    const words = director.tokenizeScriptWords(SCRIPT);
    const chunks = director.chunkScriptForShots(SCRIPT, { durationSec: 40 });
    assert.ok(chunks.length >= 4 && chunks.length <= 10, `chunks=${chunks.length}`);
    assert.strictEqual(chunks[0].wordStart, 0);
    assert.strictEqual(chunks[chunks.length - 1].wordEnd, words.length - 1);
    for (let i = 1; i < chunks.length; i++)
      assert.strictEqual(chunks[i].wordStart, chunks[i - 1].wordEnd + 1);
  });

  await test("offline art director yields valid, people-free, symbolic-aware shot specs", async () => {
    const plan = await director.planKidsCinemaShots({
      title: "Нощната молитва",
      script: SCRIPT,
      seed: 42,
      skipAi: true,
      ledger: emptyLedger,
      durationSec: 40,
    });
    assert.strictEqual(plan.version, "kids_cinema_1");
    assert.strictEqual(plan.source, "procedural_grammar");
    assert.strictEqual(plan.characterMode, "none");
    for (const s of plan.shots) {
      assert.ok(types.ALL_KIDS_CINEMA_ENVIRONMENTS.includes(s.environment));
      for (const v of Object.values(s.palette)) assert.ok(bible.isValidHex(v), `bad hex ${v}`);
      assert.ok(s.keyElements.length >= 3);
      assert.ok(!/person|man|woman|face|animal|camel/i.test(s.keyElements.join(" ")));
    }
    const prophetShot = plan.shots.find((s) => /Пророка/.test(s.text));
    assert.ok(prophetShot, "expected a chunk mentioning the Prophet");
    assert.strictEqual(prophetShot!.symbolicOnly, true, "prophet chunk must be symbolic-only");
  });

  await test("different seeds produce different shot lists (no built-in repetition)", async () => {
    const fps = new Set<string>();
    for (let seed = 1; seed <= 6; seed++) {
      const plan = await director.planKidsCinemaShots({
        script: SCRIPT,
        seed,
        skipAi: true,
        ledger: emptyLedger,
        durationSec: 40,
      });
      fps.add(plan.shots.map((s) => ledgerMod.shotFingerprint(s)).join("#"));
    }
    assert.strictEqual(fps.size, 6, "every seed must yield a unique plan");
  });

  await test("uniqueness pass mutates shots that collide with history", async () => {
    const base = await director.planKidsCinemaShots({
      script: SCRIPT,
      seed: 7,
      skipAi: true,
      ledger: emptyLedger,
      durationSec: 40,
    });
    const history = {
      videos: [
        {
          jobId: "old",
          createdAt: Date.now(),
          fingerprints: base.shots.map((s) => ledgerMod.shotFingerprint(s)),
          pHashes: [],
          summaries: [],
        },
      ],
      dailyImages: {},
    };
    const again = await director.planKidsCinemaShots({
      script: SCRIPT,
      seed: 7,
      skipAi: true,
      ledger: history,
      durationSec: 40,
    });
    for (const s of again.shots) {
      assert.ok(
        ledgerMod.maxSimilarityToHistory(ledgerMod.shotFingerprint(s), history) <=
          ledgerMod.SPEC_SIMILARITY_LIMIT + 1e-9,
        "shot still too similar to history",
      );
    }
  });

  await test("element / description sanitizer blocks people, animals and text", () => {
    const out = director.sanitizeElements(
      ["a man praying", "camel caravan", "glowing lantern", "Arabic calligraphy", "date palms"],
      ["stone well"],
    );
    assert.deepStrictEqual(out.slice(0, 2), ["glowing lantern", "date palms"]);
    assert.strictEqual(
      director.sanitizeDescription("a woman walking to the masjid", "FALLBACK"),
      "FALLBACK",
    );
  });

  await test("plate prompt carries style, composition and negative constraints", async () => {
    const plan = await director.planKidsCinemaShots({
      script: SCRIPT,
      seed: 3,
      skipAi: true,
      ledger: emptyLedger,
    });
    const p = bible.buildPlatePrompt(plan.shots[0], "painterly_ghibli", {
      strict: true,
      continuity: true,
    });
    assert.ok(/Ghibli/.test(p));
    assert.ok(/upper 35%/.test(p));
    assert.ok(/no people/i.test(p) && /no faces/i.test(p));
    assert.ok(/Avoid: people/.test(p));
    assert.ok(/reference image/.test(p));
  });

  await test("audit parser rejects people/animals/text and clamps layout", () => {
    const bad = gen.parseAuditResponse(
      JSON.stringify({
        people: true,
        animals: false,
        text: true,
        horizonY01: 3,
        lights: [{ x01: -1, y01: 0.5, r01: 9 }],
      }),
    );
    assert.strictEqual(bad.ok, false);
    assert.deepStrictEqual(bad.reasons, ["people", "text"]);
    assert.strictEqual(bad.layout.horizonY01, 1);
    assert.strictEqual(bad.layout.lights[0].x01, 0);
    assert.ok(bad.layout.lights[0].r01 <= 0.3);
    const good = gen.parseAuditResponse(
      '```json\n{"people":false,"faces":false,"animals":false,"text":false,"horizonY01":0.6,"skyBottom01":0.9,"lights":[],"moon":null}\n```',
    );
    assert.strictEqual(good.ok, true);
    assert.ok(good.layout.skyBottom01 <= good.layout.horizonY01);
  });

  await test("fetchWithTimeout aborts a hung request", async () => {
    const realFetch = globalThis.fetch;
    (globalThis as any).fetch = (_u: string, init: any) =>
      new Promise((_res, rej) =>
        init.signal.addEventListener("abort", () => rej(new Error("aborted"))),
      );
    try {
      const t0 = Date.now();
      const res = await gemini.fetchWithTimeout("https://example.invalid", {}, 1000);
      assert.strictEqual(res, null);
      assert.ok(Date.now() - t0 < 3000);
    } finally {
      (globalThis as any).fetch = realFetch;
    }
  });

  await test("procedural plates are unique per seed (pHash) and painted fast enough", async () => {
    const plan = await director.planKidsCinemaShots({
      script: SCRIPT,
      seed: 11,
      skipAi: true,
      ledger: emptyLedger,
    });
    const spec = plan.shots[0];
    const hashes: string[] = [];
    const t0 = Date.now();
    for (let seed = 100; seed < 106; seed++) {
      const { png, layout } = await painter.paintProceduralCartoonPlate({
        spec,
        styleMode: "painterly_ghibli",
        seed,
      });
      assert.ok(png.length > 20_000);
      assert.ok(layout.horizonY01 > 0.5 && layout.horizonY01 < 0.8);
      hashes.push(await cache.computeDHash(png));
    }
    const msPerPlate = (Date.now() - t0) / 6;
    assert.ok(msPerPlate < 6000, `procedural plate too slow: ${msPerPlate}ms`);
    let minDist = 64;
    for (let i = 0; i < hashes.length; i++)
      for (let j = i + 1; j < hashes.length; j++)
        minDist = Math.min(minDist, cache.hammingHex(hashes[i], hashes[j]));
    assert.ok(minDist >= 4, `two seeds painted (almost) the same plate: hamming=${minDist}`);
    console.log(`     ms/plate=${msPerPlate.toFixed(0)} minHamming=${minDist}`);
  });

  await test("daily image budget is enforced and releasable", async () => {
    process.env.KIDS_CINEMA_DAILY_IMAGE_CAP = "3";
    assert.strictEqual(await ledgerMod.reserveDailyImages(2), 2);
    assert.strictEqual(await ledgerMod.reserveDailyImages(5), 1);
    assert.strictEqual(await ledgerMod.reserveDailyImages(1), 0);
    await ledgerMod.releaseDailyImages(3);
    assert.strictEqual((await ledgerMod.getDailyImageUsage()).used, 0);
    delete process.env.KIDS_CINEMA_DAILY_IMAGE_CAP;
  });

  await test("Halal Vision gate is FAIL-CLOSED: unaudited AI image falls back to procedural", async () => {
    const sharp = (await import("sharp")).default;
    const fakeImg = await sharp({
      create: { width: 288, height: 512, channels: 3, background: { r: 30, g: 60, b: 120 } },
    })
      .png()
      .toBuffer();
    const realFetch = globalThis.fetch;
    let imageCalls = 0;
    (globalThis as any).fetch = async (url: string) => {
      if (String(url).includes("flash-image")) {
        imageCalls++;
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    { inlineData: { mimeType: "image/png", data: fakeImg.toString("base64") } },
                  ],
                },
              },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response("vision down", { status: 503 }); // vision audit unavailable
    };
    process.env.GEMINI_API_KEY = "test-key";
    try {
      const plan = await director.planKidsCinemaShots({
        script: SCRIPT,
        seed: 21,
        skipAi: true,
        ledger: emptyLedger,
      });
      const small = { ...plan, shots: plan.shots.slice(0, 2) };
      const plates = await gen.generateShotPlates({
        plan: small,
        jobId: "job_test_gate",
        budgetMs: 60_000,
      });
      assert.strictEqual(plates.length, 2);
      for (const p of plates) {
        assert.strictEqual(p.source, "procedural", "unaudited AI plate must never be used");
        assert.ok(/halal_gate/.test(p.fallbackReason || ""), `reason=${p.fallbackReason}`);
        assert.ok(fs.existsSync(p.filePath));
      }
      assert.ok(imageCalls >= 2);
      // unused reservations released: used == api calls actually made
      const usage = await ledgerMod.getDailyImageUsage();
      assert.strictEqual(usage.used, imageCalls);
    } finally {
      (globalThis as any).fetch = realFetch;
      delete process.env.GEMINI_API_KEY;
    }
  });

  await test("audited AI plate is used, cached, and reused on the next run (cache hit)", async () => {
    const sharp = (await import("sharp")).default;
    const fakeImg = await sharp({
      create: { width: 288, height: 512, channels: 3, background: { r: 200, g: 140, b: 60 } },
    })
      .png()
      .toBuffer();
    const realFetch = globalThis.fetch;
    let imageCalls = 0;
    (globalThis as any).fetch = async (url: string) => {
      if (String(url).includes("flash-image")) {
        imageCalls++;
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    { inlineData: { mimeType: "image/png", data: fakeImg.toString("base64") } },
                  ],
                },
              },
            ],
          }),
          { status: 200 },
        );
      }
      const audit = {
        people: false,
        faces: false,
        animals: false,
        text: false,
        nonIslamicSymbols: false,
        instruments: false,
        scary: false,
        horizonY01: 0.63,
        skyBottom01: 0.4,
        lights: [{ x01: 0.5, y01: 0.55, r01: 0.05, warm: true }],
        moon: null,
      };
      return new Response(
        JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(audit) }] } }] }),
        { status: 200 },
      );
    };
    process.env.GEMINI_API_KEY = "test-key";
    try {
      const plan = await director.planKidsCinemaShots({
        script: SCRIPT,
        seed: 33,
        skipAi: true,
        ledger: emptyLedger,
      });
      const small = { ...plan, shots: plan.shots.slice(0, 1) };
      const first = await gen.generateShotPlates({
        plan: small,
        jobId: "job_test_ai_1",
        recordInLedger: false,
      });
      assert.strictEqual(first[0].source, "gemini_image");
      assert.strictEqual(first[0].layout.lights.length, 1);
      const meta = await sharp(first[0].filePath).metadata();
      assert.strictEqual(meta.width, types.KIDS_PLATE_W);
      assert.strictEqual(meta.height, types.KIDS_PLATE_H);
      const callsAfterFirst = imageCalls;
      const second = await gen.generateShotPlates({
        plan: small,
        jobId: "job_test_ai_2",
        recordInLedger: false,
      });
      assert.strictEqual(second[0].source, "cache");
      assert.strictEqual(imageCalls, callsAfterFirst, "cache hit must not call the image API");
    } finally {
      (globalThis as any).fetch = realFetch;
      delete process.env.GEMINI_API_KEY;
    }
  });

  await test("client-supplied plate paths are ignored; only cache keys are trusted", async () => {
    const resolved = await pipeline.resolveLockedPlates([
      { shotIndex: 0, cacheKey: "../../etc/passwd", filePath: "/etc/passwd" },
      { shotIndex: 1, cacheKey: "a".repeat(64), filePath: "C:/Windows/win.ini" },
    ]);
    assert.strictEqual(resolved.length, 0);
  });

  await test("shot timings follow word timings, are monotonic and cover the whole video", async () => {
    const prepared = await pipeline.prepareKidsCinemaPlates({
      script: SCRIPT,
      allowAi: false,
      jobId: "job_test_timing",
    });
    const words = director.tokenizeScriptWords(SCRIPT);
    const wt = words.map((w, i) => ({ word: w, start: 0.5 + i * 0.4, end: 0.5 + i * 0.4 + 0.35 }));
    const total = wt[wt.length - 1].end + 0.5;
    const assets = pipeline.finalizeKidsCinemaAssets({
      prepared,
      totalDurationSec: total,
      wordTimings: wt,
    });
    assert.strictEqual(assets.shots.length, prepared.plan.shots.length);
    assert.strictEqual(assets.shots[0].startSec, 0);
    for (let i = 1; i < assets.shots.length; i++) {
      assert.ok(assets.shots[i].startSec >= assets.shots[i - 1].startSec + 1.39);
      assert.strictEqual(assets.shots[i].startSec, assets.shots[i - 1].endSec);
    }
    assert.ok(assets.shots[assets.shots.length - 1].endSec >= total);
    // shot 1 must start near its first word
    const s1 = assets.shots[1];
    assert.ok(Math.abs(s1.startSec - wt[s1.spec.wordStart].start) < 0.5);
  });

  await test("renderer draws Kids-Cinema plates (not the legacy 42 worlds) with live animation", async () => {
    const { planSalafiMotionStoryboard } = await import("../motion-graphics-director");
    const { renderMotionFrameToPngBuffer } = await import("../motion-graphics-renderer");
    const prepared = await pipeline.prepareKidsCinemaPlates({
      script: SCRIPT,
      allowAi: false,
      jobId: "job_test_render",
    });
    const assets = pipeline.finalizeKidsCinemaAssets({ prepared, totalDurationSec: 20 });
    const storyboard = await planSalafiMotionStoryboard({
      title: "Нощната молитва",
      artEngine: "live_tiktok_cinema",
      skipAi: true,
      totalDurationSec: 20,
      segments: [{ text: SCRIPT, duration: 20 }],
    } as any);
    const legacy = await renderMotionFrameToPngBuffer(storyboard, 1.0);
    const kidsA = await renderMotionFrameToPngBuffer(storyboard, 1.0, { kidsCinema: assets });
    const kidsB = await renderMotionFrameToPngBuffer(storyboard, 2.5, { kidsCinema: assets });
    const sharp = (await import("sharp")).default;
    const meta = await sharp(kidsA).metadata();
    assert.strictEqual(meta.width, 1080);
    assert.strictEqual(meta.height, 1920);
    const dLegacy = cache.hammingHex(
      await cache.computeDHash(legacy),
      await cache.computeDHash(kidsA),
    );
    assert.ok(dLegacy >= 6, `kids frame looks like the legacy world (hamming=${dLegacy})`);
    const rawA = await sharp(kidsA).raw().toBuffer();
    const rawB = await sharp(kidsB).raw().toBuffer();
    let diff = 0;
    for (let i = 0; i < rawA.length; i += 4 * 97) diff += Math.abs(rawA[i] - rawB[i]);
    assert.ok(diff > 0, "frames 1.5s apart must differ (camera / live layers)");
    fs.writeFileSync(path.join(sandbox, "kids_frame.png"), kidsA);
    console.log(`     sample frame: ${path.join(sandbox, "kids_frame.png")}`);
  });

  console.log(`\n✅ ${passed} Kids-Cinema checks passed.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
