import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { parseHttpByteRange } from "../http-range";
import { createStudioSseResponse, getActiveSseSubscribersCount } from "../studio-events";
import { mutateStudioJobs, readStudioJobs } from "../studio-db";
import { clearFailedServerRenderJobsDirect, retryServerRenderJobDirect } from "../render.functions";
import serverEntry from "../../server";

async function runStreamingAndRenderLifecycleVerification() {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevDataDir = process.env.NUR_STUDIO_DATA_DIR;
  const prevAccessKey = process.env.STUDIO_ACCESS_KEY;
  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_lifecycle_test_"));

  process.env.NODE_ENV = "test";
  process.env.NUR_STUDIO_DATA_DIR = sandboxDir;
  delete process.env.STUDIO_ACCESS_KEY;

  try {
    // =========================================================================
    // [1/4] RFC 9110 HTTP Byte-Range Parser Unit Verification
    // =========================================================================
    console.log("=== [1/4] Verifying RFC 9110 parseHttpByteRange Edge Cases ===");

    assert.deepStrictEqual(parseHttpByteRange(null, 1000), { kind: "none" });
    assert.deepStrictEqual(parseHttpByteRange("items=0-10", 1000), { kind: "none" });
    assert.deepStrictEqual(parseHttpByteRange("bytes=0-10, 20-30", 1000), { kind: "none" });

    assert.deepStrictEqual(parseHttpByteRange("bytes=0-99", 1000), {
      kind: "range",
      start: 0,
      end: 99,
      chunkLength: 100,
    });
    assert.deepStrictEqual(parseHttpByteRange("BYTES=900-", 1000), {
      kind: "range",
      start: 900,
      end: 999,
      chunkLength: 100,
    });
    // RFC 9110 §14.1.2: end >= totalSize clamps to totalSize - 1
    assert.deepStrictEqual(parseHttpByteRange("bytes=950-999999", 1000), {
      kind: "range",
      start: 950,
      end: 999,
      chunkLength: 50,
    });
    // Suffix byte range (Safari/iOS MP4 moov atom probe)
    assert.deepStrictEqual(parseHttpByteRange("bytes=-250", 1000), {
      kind: "range",
      start: 750,
      end: 999,
      chunkLength: 250,
    });
    // Suffix larger than totalSize clamps to full file
    assert.deepStrictEqual(parseHttpByteRange("bytes=-5000", 1000), {
      kind: "range",
      start: 0,
      end: 999,
      chunkLength: 1000,
    });

    // Unsatisfiable / malformed inputs
    for (const bad of [
      "bytes=",
      "bytes=-",
      "bytes=-0",
      "bytes=1000-",
      "bytes=500-200",
      "bytes=0abc-10",
      "bytes=0-10xyz",
      "bytes=1-2-3",
    ]) {
      assert.deepStrictEqual(
        parseHttpByteRange(bad, 1000),
        { kind: "unsatisfiable" },
        `Range "${bad}" must be unsatisfiable`,
      );
    }
    assert.deepStrictEqual(parseHttpByteRange("bytes=0-0", 0), { kind: "unsatisfiable" });

    // =========================================================================
    // [2/4] End-to-End HTTP Streaming Verification (All 3 Media Endpoints)
    // =========================================================================
    console.log(
      "=== [2/4] Verifying Suffix-Range & EOF-Clamping Across All 3 Streaming Endpoints ===",
    );

    // Create deterministic 256-byte payloads where every byte equals its index (0..255)
    // so any wrong offset (like serving bytes 0..15 instead of 240..255!) is caught immediately.
    const pattern = Uint8Array.from({ length: 256 }, (_, i) => i);

    const jobMp4 = path.join(sandboxDir, "job_range_check.mp4");
    await fs.writeFile(jobMp4, pattern);

    const mediaDir = path.join(sandboxDir, "studio_media_uploads");
    await fs.mkdir(mediaDir, { recursive: true });
    await fs.writeFile(path.join(mediaDir, "media_range_check.mp4"), pattern);

    const hfDir = path.join(sandboxDir, "open_higgsfield_media");
    await fs.mkdir(hfDir, { recursive: true });
    await fs.writeFile(path.join(hfDir, "hf_range_check.mp4"), pattern);

    const endpoints = [
      "http://localhost:8080/api/download/job_range_check?inline=1",
      "http://localhost:8080/api/studio/media/media_range_check.mp4",
      "http://localhost:8080/api/studio/higgsfield-media/hf_range_check.mp4",
    ];

    for (const endpoint of endpoints) {
      // 2a. Suffix range `bytes=-16` MUST return the LAST 16 bytes (240..255)
      const suffixRes = await serverEntry.fetch(
        new Request(endpoint, { headers: { Range: "bytes=-16" } }),
        {},
        {},
      );
      assert.strictEqual(suffixRes.status, 206, `${endpoint} suffix range must return 206`);
      assert.strictEqual(
        suffixRes.headers.get("content-range"),
        "bytes 240-255/256",
        `${endpoint} suffix Content-Range must be bytes 240-255/256`,
      );
      assert.strictEqual(suffixRes.headers.get("content-length"), "16");
      const suffixBytes = new Uint8Array(await suffixRes.arrayBuffer());
      assert.strictEqual(suffixBytes.byteLength, 16);
      assert.strictEqual(
        suffixBytes[0],
        240,
        `${endpoint} suffix range byte[0] must be 240 (NOT 0!)`,
      );
      assert.strictEqual(suffixBytes[15], 255);

      // 2b. Past-EOF clamped end `bytes=248-9999` MUST return 206 with bytes 248..255
      const clampRes = await serverEntry.fetch(
        new Request(endpoint, { headers: { Range: "BYTES=248-9999" } }),
        {},
        {},
      );
      assert.strictEqual(clampRes.status, 206, `${endpoint} clamped range must return 206`);
      assert.strictEqual(clampRes.headers.get("content-range"), "bytes 248-255/256");
      const clampBytes = new Uint8Array(await clampRes.arrayBuffer());
      assert.strictEqual(clampBytes.byteLength, 8);
      assert.strictEqual(clampBytes[0], 248);
      assert.strictEqual(clampBytes[7], 255);

      // 2c. Unsatisfiable range `bytes=500-600` MUST return 416 with `bytes */256`
      const badRes = await serverEntry.fetch(
        new Request(endpoint, { headers: { Range: "bytes=500-600" } }),
        {},
        {},
      );
      assert.strictEqual(badRes.status, 416, `${endpoint} out-of-bounds range must return 416`);
      assert.strictEqual(badRes.headers.get("content-range"), "bytes */256");
    }

    // =========================================================================
    // [3/4] SSE Event Stream Zero-Leak Cleanup Verification
    // =========================================================================
    console.log("=== [3/4] Verifying SSE Already-Aborted & Disconnect Zero-Leak Cleanup ===");

    const baselineSubs = getActiveSseSubscribersCount();

    // 3a. Already-aborted request signal must NOT register a lingering subscriber
    const preAborted = new AbortController();
    preAborted.abort();
    const abortedRes = createStudioSseResponse(
      new Request("http://localhost:8080/api/studio-events", { signal: preAborted.signal }),
    );
    await abortedRes.text().catch(() => {});
    assert.strictEqual(
      getActiveSseSubscribersCount(),
      baselineSubs,
      "Pre-aborted SSE request must leave 0 active subscribers",
    );

    // 3b. Active SSE stream closed via AbortController cleans up subscriber immediately
    const liveCtrl = new AbortController();
    const liveRes = createStudioSseResponse(
      new Request("http://localhost:8080/api/studio-events", { signal: liveCtrl.signal }),
    );
    const reader = liveRes.body!.getReader();
    const firstChunk = await reader.read();
    assert.ok(!firstChunk.done, "Live SSE must emit initial connected handshake");
    assert.strictEqual(getActiveSseSubscribersCount(), baselineSubs + 1);
    liveCtrl.abort();
    await reader.cancel().catch(() => {});
    assert.strictEqual(
      getActiveSseSubscribersCount(),
      baselineSubs,
      "Aborted live SSE stream must release subscriber immediately",
    );

    // =========================================================================
    // [4/4] Render Retry Persistence & Failed-Job Full Artifact Cleanup
    // =========================================================================
    console.log(
      "=== [4/4] Verifying retryServerRenderJobDirect Persistence & clearFailedServerRenderJobsDirect ===",
    );

    await mutateStudioJobs(async ({ jobs, save }) => {
      jobs.push(
        {
          id: "job_retry_persist",
          title: "Тест за повторен рендер",
          status: "error",
          error: "Transient ffmpeg error",
          createdAt: Date.now() - 5000,
          completedAt: Date.now() - 4000,
          diskCleanedAt: Date.now() - 3000,
          tiktokPublishError: "Old upload error",
          awaitingApproval: true,
          qaReport: { score: 42, passed: false, issues: ["Old QA defect"] },
          data: {
            bulgarian: "Тестов текст",
            liveRenderSeed: 11111,
            forceReuseStoryboard: true,
            motionStoryboard: { stale: true },
            kidsCinemaPlan: { stale: true },
            kidsCinemaPlates: ["stale.png"],
            whisperAligned: true,
          },
        },
        {
          id: "job_failed_artifacts",
          title: "Неуспешна задача с всички файлове",
          status: "error",
          error: "Disk full",
          createdAt: Date.now() - 6000,
          data: { bulgarian: "Тест" },
        },
        {
          id: "job_completed_keep",
          title: "Успешна задача за запазване",
          status: "completed",
          createdAt: Date.now() - 7000,
          data: { bulgarian: "Запази ме" },
        },
      );
      await save(jobs, { reason: "seed_lifecycle_test" });
    });

    // 4a. Retry must persist refreshed `data` (new seed, cleared stale storyboards) + reset error/QA flags
    const retryRes = await retryServerRenderJobDirect("job_retry_persist", {
      autoStartQueue: false,
    });
    assert.strictEqual(retryRes.success, true);
    assert.ok(retryRes.liveRenderSeed > 0 && retryRes.liveRenderSeed !== 11111);

    const afterRetryJobs = await readStudioJobs();
    const retried = afterRetryJobs.find((j) => j.id === "job_retry_persist");
    assert.ok(retried, "Retried job must exist on disk");
    assert.strictEqual(retried.status, "queued");
    assert.strictEqual(retried.error, undefined);
    assert.strictEqual(retried.completedAt, undefined);
    assert.strictEqual(retried.diskCleanedAt, undefined);
    assert.strictEqual(retried.tiktokPublishError, undefined);
    const retriedRecord = retried as Record<string, unknown>;
    assert.strictEqual(retriedRecord.awaitingApproval, false);
    assert.strictEqual(retriedRecord.qaReport, undefined);
    assert.strictEqual(
      retried.data?.liveRenderSeed,
      retryRes.liveRenderSeed,
      "New liveRenderSeed MUST be persisted into jobs.json",
    );
    assert.strictEqual(retried.data?.forceReuseStoryboard, false);
    assert.strictEqual(retried.data?.motionStoryboard, undefined);
    assert.strictEqual(retried.data?.kidsCinemaPlan, undefined);
    assert.strictEqual(retried.data?.kidsCinemaPlates, undefined);
    assert.strictEqual(retried.data?.whisperAligned, false);

    // 4b. Create all 5 artifacts for the failed job + 1 artifact for the completed job
    const failedArtifactFiles = [
      "job_failed_artifacts.mp4",
      "job_failed_artifacts_audio.mp3",
      "job_failed_artifacts_thumbnail.jpg",
      "job_failed_artifacts_caption.txt",
      "job_failed_artifacts_pinned_comment.txt",
    ];
    for (const fname of failedArtifactFiles) {
      await fs.writeFile(path.join(sandboxDir, fname), "dummy");
    }
    const keptMp4 = path.join(sandboxDir, "job_completed_keep.mp4");
    await fs.writeFile(keptMp4, "keep-me");

    const cleared = await clearFailedServerRenderJobsDirect();
    assert.strictEqual(cleared.removedCount, 1, "Must remove exactly 1 failed job");

    for (const fname of failedArtifactFiles) {
      const exists = await fs
        .access(path.join(sandboxDir, fname))
        .then(() => true)
        .catch(() => false);
      assert.strictEqual(exists, false, `Failed job artifact ${fname} MUST be deleted`);
    }
    const keptExists = await fs
      .access(keptMp4)
      .then(() => true)
      .catch(() => false);
    assert.strictEqual(keptExists, true, "Completed job MP4 MUST remain untouched");

    console.log("✅ ALL 4/4 STREAMING, SSE & RENDER LIFECYCLE TESTS PASSED (100%)!");
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevDataDir === undefined) delete process.env.NUR_STUDIO_DATA_DIR;
    else process.env.NUR_STUDIO_DATA_DIR = prevDataDir;
    if (prevAccessKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
    else process.env.STUDIO_ACCESS_KEY = prevAccessKey;
    await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
  }
}

runStreamingAndRenderLifecycleVerification()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ STREAMING & RENDER LIFECYCLE VERIFICATION FAILED:", err);
    process.exit(1);
  });
