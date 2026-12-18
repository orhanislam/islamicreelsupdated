import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  acquireHeavyResourceSlot,
  getHeavyMutexSnapshot,
} from "../fortress-guards";
import {
  getJobAudioPath,
  getJobMp4Path,
  getStudioFilePath,
  getStudioSubdirPath,
} from "../studio-storage";
import {
  checkPublicApiRateLimit,
  checkStudioAuthRateLimit,
  getClientIpFromRequest,
  recordStudioAuthFailure,
  resetPublicApiRateLimit,
  resetStudioAuthRateLimit,
  verifyStudioRequestAccess,
} from "../api-security";
import { recordStudioTelemetry } from "../studio-telemetry";
import { capStudioJobsList } from "../studio-db";
import {
  detectServedServiceTier,
  getGeminiUsageSummary,
  recordGeminiUsage,
  resetGeminiUsageSummary,
} from "../gemini";
import { rankDiscoveredModels } from "../model-resolver";
import { parseElevenLabsTimings, parseVttTimings } from "../tts.functions";
import { executeRenderTask } from "../render.functions";
import serverEntry from "../../server";

async function runPackageEVerification() {
  process.env.NODE_ENV = "test";
  process.env.NUR_PAZAR_PRICING_OFFLINE = "1";

  const origDataDir = process.env.NUR_STUDIO_DATA_DIR;
  const origAccessKey = process.env.STUDIO_ACCESS_KEY;
  const origGpuWorkerUrl = process.env.COLAB_GPU_WORKER_URL;
  const origBlenderGpuUrl = process.env.BLENDER_GPU_WORKER_URL;
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), "nur-pkg-e-"));
  process.env.NUR_STUDIO_DATA_DIR = tempRoot;
  delete process.env.COLAB_GPU_WORKER_URL;
  delete process.env.BLENDER_GPU_WORKER_URL;

  try {
    console.log("=== [1/9] Heavy Resource Mutex Ownership & Eviction Guard ===");
    {
      const releaseFirst = await acquireHeavyResourceSlot("ffmpeg_master", "holder-1", 5_000);
      assert.strictEqual(getHeavyMutexSnapshot().activeKind, "ffmpeg_master");
      assert.strictEqual(getHeavyMutexSnapshot().activeLabel, "holder-1");

      let secondGranted = false;
      const secondPromise = acquireHeavyResourceSlot("blender_cycles", "holder-2", 5_000).then((rel) => {
        secondGranted = true;
        return rel;
      });

      await new Promise((r) => setTimeout(r, 15));
      assert.strictEqual(secondGranted, false, "Second waiter must queue while first holds lock");
      assert.strictEqual(getHeavyMutexSnapshot().queuedCount, 1);

      // Release holder 1 -> holder 2 MUST inherit its OWN kind & label (not holder-1's)
      releaseFirst();
      const releaseSecond = await secondPromise;
      const snap2 = getHeavyMutexSnapshot();
      assert.strictEqual(snap2.busy, true);
      assert.strictEqual(snap2.activeKind, "blender_cycles", "Queued waiter must get its own kind");
      assert.strictEqual(snap2.activeLabel, "holder-2", "Queued waiter must get its own label");

      // Double-releasing holder 1 must NOT steal holder 2's active lock
      releaseFirst();
      assert.strictEqual(
        getHeavyMutexSnapshot().busy,
        true,
        "Double release of previous holder must not release current holder",
      );
      assert.strictEqual(getHeavyMutexSnapshot().activeLabel, "holder-2");
      releaseSecond();
      assert.strictEqual(getHeavyMutexSnapshot().busy, false);

      // Auto-eviction race: holder A ages past maxHoldMs -> holder B evicts & gets lock -> stale releaseA() MUST NOT unlock B
      const releaseA = await acquireHeavyResourceSlot("playwright_upload", "stale-holder-A", 40);
      await new Promise((r) => setTimeout(r, 45));
      const releaseB = await acquireHeavyResourceSlot("ffmpeg_master", "fresh-holder-B", 25);
      assert.strictEqual(getHeavyMutexSnapshot().activeKind, "ffmpeg_master");
      assert.strictEqual(getHeavyMutexSnapshot().activeLabel, "fresh-holder-B");

      releaseA(); // stale release after eviction
      assert.strictEqual(
        getHeavyMutexSnapshot().busy,
        true,
        "Stale release after maxHoldMs eviction must NOT unlock the new active holder",
      );
      assert.strictEqual(getHeavyMutexSnapshot().activeLabel, "fresh-holder-B");
      releaseB();
      assert.strictEqual(getHeavyMutexSnapshot().busy, false);
    }

    console.log("=== [2/9] Studio Storage Path Traversal Containment ===");
    {
      const validFile = await getStudioFilePath("jobs.json");
      assert.ok(validFile.startsWith(tempRoot + path.sep), "Valid studio file must stay inside data dir");
      const validSubdir = await getStudioSubdirPath("polyhaven_cc0_cache", "hdris");
      assert.ok(validSubdir.startsWith(tempRoot + path.sep), "Valid subdir must stay inside data dir");
      const validMp4 = await getJobMp4Path("job_safe_123");
      assert.ok(validMp4.endsWith(`${path.sep}job_safe_123.mp4`));

      const badCases: Array<() => Promise<string>> = [
        () => getStudioFilePath("../etc/passwd"),
        () => getStudioFilePath("/etc/passwd"),
        () => getStudioFilePath("sub/../../escape.json"),
        () => getStudioFilePath("bad\0name.json"),
        () => getStudioSubdirPath("..", "escape"),
        () => getJobMp4Path("../evil"),
        () => getJobAudioPath("nested/evil"),
      ];
      for (const fn of badCases) {
        let rejected = false;
        try {
          await fn();
        } catch {
          rejected = true;
        }
        assert.strictEqual(rejected, true, "Unsafe studio-storage path MUST throw");
      }
    }

    console.log("=== [3/9] API Security: Loopback Bypass, IP Spoofing & Distributed Auth Limit ===");
    {
      const testKey = "super-secret-studio-key-pkg-e-99";
      process.env.STUDIO_ACCESS_KEY = testKey;

      // Spoofed external Host: 127.0.0.1 MUST be blocked
      const spoofedHostReq = new Request("http://127.0.0.1/api/autopilot-bootstrap", {
        headers: { host: "127.0.0.1" },
      });
      assert.strictEqual(
        await verifyStudioRequestAccess(spoofedHostReq),
        false,
        "External request with Host: 127.0.0.1 must NOT bypass Studio auth",
      );

      // Proxy-forwarded request to 127.0.0.1 URL MUST be blocked
      const proxiedReq = new Request("http://127.0.0.1/api/autopilot-bootstrap", {
        headers: { "x-forwarded-for": "198.51.100.7" },
      });
      assert.strictEqual(
        await verifyStudioRequestAccess(proxiedReq),
        false,
        "Proxy-forwarded request must NOT bypass Studio auth",
      );

      // Authenticated x-studio-key request MUST succeed
      const authedReq = new Request("http://127.0.0.1/api/autopilot-bootstrap", {
        headers: { host: "127.0.0.1", "x-studio-key": testKey },
      });
      assert.strictEqual(await verifyStudioRequestAccess(authedReq), true);

      // In-process synthetic tick (no host/proxy headers) remains allowed
      const inProcessReq = new Request("http://127.0.0.1/api/autopilot-bootstrap");
      assert.strictEqual(await verifyStudioRequestAccess(inProcessReq), true);

      // Spoofed loopback headers must NOT return "127.0.0.1" or bypass rate limits
      const spoofedCfReq = new Request("https://nur.studio/api/public/videos", {
        headers: { "cf-connecting-ip": "127.0.0.1", "x-forwarded-for": "127.0.0.1" },
      });
      const spoofedIp = getClientIpFromRequest(spoofedCfReq);
      assert.notStrictEqual(spoofedIp, "127.0.0.1");
      assert.notStrictEqual(spoofedIp, "local");
      assert.strictEqual(spoofedIp, "spoofed-loopback", `Expected spoofed-loopback sentinel, got ${spoofedIp}`);

      resetPublicApiRateLimit();
      let blockedSpoofed = false;
      for (let i = 0; i < 200; i++) {
        const res = checkPublicApiRateLimit(spoofedIp, "api");
        if (!res.allowed) {
          blockedSpoofed = true;
          break;
        }
      }
      assert.strictEqual(blockedSpoofed, true, "Spoofed loopback header IP must be rate-limited");
      resetPublicApiRateLimit();

      // cf-connecting-ip is trusted ONLY when cf-ray is present; otherwise rightmost XFF hop wins
      const cfWithoutRay = new Request("https://nur.studio/api/public/videos", {
        headers: {
          "cf-connecting-ip": "198.51.100.1",
          "x-forwarded-for": "198.51.100.2, 203.0.113.44",
        },
      });
      assert.strictEqual(getClientIpFromRequest(cfWithoutRay), "203.0.113.44");

      const cfWithRay = new Request("https://nur.studio/api/public/videos", {
        headers: {
          "cf-ray": "9876543210abcdef-SOF",
          "cf-connecting-ip": "198.51.100.1",
          "x-forwarded-for": "203.0.113.44",
        },
      });
      assert.strictEqual(getClientIpFromRequest(cfWithRay), "198.51.100.1");

      // Distributed auth brute-force protection (global sliding ceiling across rotating IPs)
      resetStudioAuthRateLimit();
      const baseNow = Date.now();
      for (let i = 1; i <= 40; i++) {
        recordStudioAuthFailure(`198.51.100.${i}`, baseNow + i);
      }
      const rotatingIpCheck = checkStudioAuthRateLimit("203.0.113.250", baseNow + 50);
      assert.strictEqual(
        rotatingIpCheck.allowed,
        false,
        "40 failures across rotating IPs must trigger global auth rate-limit ceiling",
      );
      resetStudioAuthRateLimit();
      assert.strictEqual(checkStudioAuthRateLimit("203.0.113.250", baseNow + 60).allowed, true);
    }

    console.log("=== [4/9] Telemetry Flush Hydration Before Disk Write ===");
    {
      const telemetryFile = path.join(tempRoot, "studio_telemetry.json");
      const seededEntry = {
        id: "tel_pre_restart_seed_001",
        timestamp: Date.now() - 10_000,
        level: "info",
        category: "system",
        messageBg: "Seeded entry from before restart",
      };
      await fs.writeFile(telemetryFile, JSON.stringify([seededEntry], null, 2), "utf8");

      // Simulate fresh process restart (clear global telemetry singleton)
      delete (globalThis as Record<string, unknown>).__NUR_STUDIO_TELEMETRY_V1__;

      // Record a new event BEFORE any listStudioTelemetryDirect() read
      const freshEntry = recordStudioTelemetry({
        level: "warn",
        category: "render",
        messageBg: "Fresh post-restart telemetry event",
      });

      // Wait for test-mode debounced disk flush (25ms) + write completion
      await new Promise((r) => setTimeout(r, 150));

      const rawDisk = JSON.parse(await fs.readFile(telemetryFile, "utf8")) as Array<{ id: string }>;
      const ids = new Set(rawDisk.map((e) => e.id));
      assert.ok(ids.has(seededEntry.id), "Pre-restart disk telemetry entry must NOT be wiped on early write");
      assert.ok(ids.has(freshEntry.id), "Fresh telemetry entry must also be persisted to disk");
    }

    console.log("=== [5/9] Studio DB Jobs Capping ===");
    {
      const fakeJobs = [
        ...Array.from({ length: 5 }, (_, i) => ({
          id: `active_${i}`,
          status: i % 2 === 0 ? "rendering" : "queued",
          createdAt: 1000 + i,
        })),
        ...Array.from({ length: 30 }, (_, i) => ({
          id: `done_${i}`,
          status: "completed",
          createdAt: 2000 + i,
        })),
      ];
      const capped = capStudioJobsList(fakeJobs, 12);
      assert.strictEqual(capped.length, 12, "capStudioJobsList must respect maxJobs bound");
      const activeCount = capped.filter((j) => j.status === "rendering" || j.status === "queued").length;
      assert.strictEqual(activeCount, 5, "All active jobs must be preserved when capping");
    }

    console.log("=== [6/9] Gemini Tier Enum Normalization, Ring Cap & TTS Model Ranking ===");
    {
      assert.strictEqual(
        detectServedServiceTier(null, { usageMetadata: { serviceTier: "SERVICE_TIER_STANDARD" } }, "flex"),
        "standard",
      );
      assert.strictEqual(
        detectServedServiceTier(null, { usageMetadata: { serviceTier: "SERVICE_TIER_FLEX" } }, "standard"),
        "flex",
      );

      resetGeminiUsageSummary();
      for (let i = 0; i < 2050; i++) {
        recordGeminiUsage("gemini-2.5-flash", "flex", {
          promptTokenCount: 10,
          candidatesTokenCount: 5,
        });
      }
      assert.strictEqual(
        getGeminiUsageSummary().totalCalls,
        2000,
        "geminiUsageCalls must be capped at 2000 entries to prevent unbounded memory growth",
      );
      resetGeminiUsageSummary();

      const rankedTts = rankDiscoveredModels(
        ["gemini-3.5-pro-tts", "gemini-2.5-flash-tts"],
        "tts",
        "MAX_FREE_NO_EXTRA",
        "executor",
      );
      assert.strictEqual(
        rankedTts[0],
        "gemini-2.5-flash-tts",
        "Non-pro TTS models must stay ranked ahead of pro TTS models on MAX_FREE_NO_EXTRA",
      );
    }

    console.log("=== [7/9] TTS WebVTT Cue Settings & ElevenLabs 1-Char Bulgarian Clitics ===");
    {
      const vttWithSettings = [
        "WEBVTT",
        "",
        "00:00:01.000 --> 00:00:02.500 align:start position:0%",
        "Търпението е светлина",
        "",
        "00:00:02.600 --> 00:00:03.400 line:90%",
        "в сърцето.",
      ].join("\n");
      const vttTimings = parseVttTimings(vttWithSettings);
      assert.ok(vttTimings.length >= 4, `Expected >=4 parsed WebVTT words, got ${vttTimings.length}`);
      assert.strictEqual(vttTimings[0].word, "Търпението");
      assert.ok(vttTimings[0].start >= 1.0 && vttTimings[0].end <= 2.5);

      const elevenAlignment = {
        characters: ["в", " ", "и", "м", "е", "т", "о", " ", "и", " ", "м", "и", "р"],
        character_start_times_seconds: [0.1, 0.12, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7],
        character_end_times_seconds: [0.1, 0.15, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.5, 0.58, 0.65, 0.7, 0.78],
      };
      const elTimings = parseElevenLabsTimings(elevenAlignment);
      const words = elTimings.map((t) => t.word);
      assert.deepStrictEqual(
        words,
        ["в", "името", "и", "мир"],
        "1-char Bulgarian clitics ('в', 'и') must be preserved even when end === start",
      );
      assert.ok(elTimings[0].end > elTimings[0].start, "Clitic 'в' must have positive duration floor");
      assert.ok(elTimings[2].end > elTimings[2].start, "Clitic 'и' must have positive duration floor");
    }

    console.log("=== [8/9] Server Malformed Percent-Encoding Guard (HTTP 400) ===");
    {
      const badVideoRes = await serverEntry.fetch(
        new Request("https://nur.studio/api/public/videos/%E0%A4%A"),
        {},
        {},
      );
      assert.strictEqual(
        badVideoRes.status,
        400,
        `Malformed URI on /api/public/videos must return 400, got ${badVideoRes.status}`,
      );

      const badSlideRes = await serverEntry.fetch(
        new Request("https://nur.studio/api/public/slide/%E0%A4%A/1"),
        {},
        {},
      );
      assert.strictEqual(
        badSlideRes.status,
        400,
        `Malformed URI on /api/public/slide must return 400, got ${badSlideRes.status}`,
      );
    }

    console.log("=== [9/9] Render Pipeline Unsafe targetOutputPath Rejection ===");
    {
      let blockedErr = "";
      try {
        await executeRenderTask({
          data: {
            targetOutputPath: "/etc/evil_overwrite.mp4",
            bulgarian: "Тестов текст за защита на пътя.",
          },
        });
      } catch (e: any) {
        blockedErr = String(e?.message || e);
      }
      assert.ok(
        blockedErr.includes("Blocked unsafe targetOutputPath"),
        `Expected targetOutputPath containment error, got: "${blockedErr}"`,
      );

      // Regression guard: executeRenderTask MUST await its FFmpeg Promise inside try/finally;
      // returning an unawaited Promise runs `finally` immediately and unlinks /tmp/motion_bg_*.mp4 while FFmpeg is opening it!
      const renderSrc = await fs.readFile(
        path.resolve(process.cwd(), "src/lib/render.functions.ts"),
        "utf-8",
      );
      assert.ok(
        renderSrc.includes("return await new Promise<string>((resolve, reject) => {"),
        "executeRenderTask must `return await new Promise<string>` inside try/finally so sessionTempFiles are not deleted before FFmpeg finishes",
      );
    }

    console.log("\n✅ ALL 9 PACKAGE E VERIFICATION CHECKS PASSED!");
  } finally {
    if (origDataDir === undefined) delete process.env.NUR_STUDIO_DATA_DIR;
    else process.env.NUR_STUDIO_DATA_DIR = origDataDir;
    if (origAccessKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
    else process.env.STUDIO_ACCESS_KEY = origAccessKey;
    if (origGpuWorkerUrl === undefined) delete process.env.COLAB_GPU_WORKER_URL;
    else process.env.COLAB_GPU_WORKER_URL = origGpuWorkerUrl;
    if (origBlenderGpuUrl === undefined) delete process.env.BLENDER_GPU_WORKER_URL;
    else process.env.BLENDER_GPU_WORKER_URL = origBlenderGpuUrl;
    resetPublicApiRateLimit();
    resetStudioAuthRateLimit();
    resetGeminiUsageSummary();
    await fs.rm(tempRoot, { recursive: true, force: true }).catch(() => {});
  }
}

runPackageEVerification().catch((err) => {
  console.error("❌ Package E verification failed:", err);
  process.exit(1);
});
