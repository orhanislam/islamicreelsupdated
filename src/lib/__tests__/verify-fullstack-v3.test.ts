import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  checkPublicApiRateLimit,
  createStudioSessionToken,
  detectMediaMagicBytes,
  resetPublicApiRateLimit,
  STUDIO_SESSION_COOKIE,
} from "../api-security";
import {
  computePayloadChecksumSha256,
  mutateAssistantChatDirect,
  mutateCollectionJson,
  mutateStudioJobs,
  readAssistantChatDirect,
  readCollectionJson,
  readStudioJobs,
} from "../studio-db";
import { subscribeStudioEvents, type StudioRealtimeEvent } from "../studio-events";
import {
  exportStudioBackupSnapshotDirect,
  importStudioBackupSnapshotDirect,
} from "../studio-backup.functions";
import { getVideoCacheDir } from "../backgrounds.functions";
import {
  claimNextQueuedTask,
  clearAllTasks,
  createTask,
  listTasks,
  recoverInterruptedBackgroundTasksDirect,
  unmarkTaskInFlight,
  updateTask,
} from "../tasks-engine";
import {
  ensureRenderQueueRecoveredDirect,
  withExclusiveRenderExecution,
} from "../render.functions";
import { runAutoDiskHygieneDirect } from "../studio-health.functions";
import serverEntry from "../../server";

async function runFullStackV3Verification() {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevDataDir = process.env.NUR_STUDIO_DATA_DIR;
  const prevAccessKey = process.env.STUDIO_ACCESS_KEY;

  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_fullstack_v3_"));
  process.env.NODE_ENV = "test";
  process.env.NUR_STUDIO_DATA_DIR = sandboxDir;
  delete process.env.STUDIO_ACCESS_KEY;

  try {
    console.log("=== [1/4] Verifying Transactional Chat Lock, SSE chat:updated & Sandbox Path Isolation ===");
    const events: StudioRealtimeEvent[] = [];
    const unsub = subscribeStudioEvents((ev) => events.push(ev));

    // Fire 8 concurrent chat mutations and verify zero lost messages
    await Promise.all(
      Array.from({ length: 8 }, (_, idx) =>
        mutateAssistantChatDirect((cur) => ({
          next: [...cur, { role: idx % 2 === 0 ? "user" : "assistant", text: `Msg #${idx}` }],
          reason: `concurrent_${idx}`,
        })),
      ),
    );
    unsub();

    const chatMsgs = await readAssistantChatDirect<{ role: string; text: string }>();
    assert.strictEqual(chatMsgs.length, 8, "All 8 concurrent chat mutations MUST be preserved losslessly");
    assert.ok(events.some((e) => e.type === "chat:updated"), "Must emit chat:updated SSE event");

    // Corrupt assistant_chat_history.json and verify automatic .bak self-healing
    await fs.writeFile(path.join(sandboxDir, "assistant_chat_history.json"), "{corrupted_json", "utf-8");
    const healedMsgs = await readAssistantChatDirect<{ role: string; text: string }>();
    assert.strictEqual(
      healedMsgs.length,
      8,
      "assistant_chat_history.json MUST self-heal from atomic .bak!",
    );

    // Verify NUR_STUDIO_DATA_DIR isolation on backgrounds & generic caches
    const resolvedVideoCache = getVideoCacheDir();
    assert.ok(
      resolvedVideoCache.replace(/\\/g, "/").includes(sandboxDir.replace(/\\/g, "/")),
      "getVideoCacheDir() MUST respect NUR_STUDIO_DATA_DIR",
    );

    await mutateCollectionJson<Record<string, unknown>>("tafsir_cache.json", {}, (cur) => ({
      next: { ...cur, "112:1": { surah: 112, ayah: 1, text: "Тефсир ас-Са'ди" } },
    }));
    const tafsirCached = await readCollectionJson<Record<string, any>>("tafsir_cache.json", {});
    assert.strictEqual(tafsirCached["112:1"]?.surah, 112);

    console.log("=== [2/4] Verifying Backup v3 SHA-256 Integrity Checksum, Tamper Rejection & Chat Round-Trip ===");
    const snap = await exportStudioBackupSnapshotDirect({ includeRawSecrets: false });
    assert.strictEqual(snap.schemaVersion, 3, "Exported backup must use schemaVersion 3");
    assert.ok(
      typeof snap.integrityHash === "string" && snap.integrityHash.length === 64,
      "Exported backup must include 64-char SHA-256 integrityHash",
    );
    assert.strictEqual(snap.assistantHistory?.length, 8);

    // Verify tamper rejection when payload is altered without updating integrityHash
    let tamperRejected = false;
    try {
      await importStudioBackupSnapshotDirect({
        ...snap,
        assistantHistory: [{ role: "user", text: "TAMPERED_INJECTION" }],
      });
    } catch (err: any) {
      if (String(err?.message || "").includes("SHA-256")) {
        tamperRejected = true;
      }
    }
    assert.strictEqual(tamperRejected, true, "Tampered backup snapshot MUST be rejected by SHA-256 guard!");

    // Wipe chat, then restore valid v3 snapshot
    await mutateAssistantChatDirect(() => ({ next: [], reason: "wipe_before_restore" }));
    assert.strictEqual((await readAssistantChatDirect()).length, 0);

    const restoreRes = await importStudioBackupSnapshotDirect(snap);
    assert.strictEqual(restoreRes.integrityVerified, true, "Valid SHA-256 backup must verify cleanly");
    assert.strictEqual(restoreRes.assistantMessagesRestored, 8);
    assert.strictEqual((await readAssistantChatDirect()).length, 8);

    const checksumDirect = await computePayloadChecksumSha256({ a: 1 });
    assert.strictEqual(checksumDirect.length, 64);

    console.log("=== [3/4] Verifying Strict FIFO Task Claiming, Orphan Crash-Recovery & Exclusive Render Mutex ===");
    await clearAllTasks();
    const t1 = await createTask("plan_generation", "Task #1 (Oldest)", "Queued", { seq: 1 });
    await new Promise((r) => setTimeout(r, 5));
    const t2 = await createTask("plan_generation", "Task #2 (Middle)", "Queued", { seq: 2 });
    await new Promise((r) => setTimeout(r, 5));
    const t3 = await createTask("plan_generation", "Task #3 (Newest)", "Queued", { seq: 3 });

    const claimed1 = await claimNextQueuedTask();
    assert.strictEqual(claimed1?.id, t1.id, "claimNextQueuedTask MUST claim oldest task first (FIFO)");
    assert.strictEqual(claimed1?.status, "processing");

    // Simulate abrupt server crash by dropping in-flight memory tracking for t1
    unmarkTaskInFlight(t1.id);
    const taskRec = await recoverInterruptedBackgroundTasksDirect({ maxAttempts: 2 });
    assert.strictEqual(taskRec.requeuedCount, 1, "Orphaned processing task must be requeued on boot");

    const claimedOrder: string[] = [];
    while (true) {
      const next = await claimNextQueuedTask();
      if (!next) break;
      claimedOrder.push(next.id);
      await updateTask(next.id, { status: "completed", progress: 100 });
    }
    assert.deepStrictEqual(
      claimedOrder,
      [t1.id, t2.id, t3.id],
      "All 3 tasks MUST drain in exact FIFO order!",
    );
    assert.ok((await listTasks()).every((x) => x.status === "completed"));

    // Verify orphaned `"rendering"` job recovery in jobs.json (with resumeQueue: false so FFmpeg isn't invoked)
    await mutateStudioJobs(async ({ jobs, save }) => {
      jobs.unshift({
        id: "job_crashed_mid_render",
        title: "Прекъснат при рестарт рендер",
        status: "rendering",
        createdAt: Date.now(),
        data: { bulgarian: "Тест" },
      });
      await save(jobs, { reason: "seed_crashed_job" });
    });
    const renderRec = await ensureRenderQueueRecoveredDirect({ resumeQueue: false });
    assert.strictEqual(renderRec.recoveredCount, 1, "Orphaned rendering job must recover back to queued");
    const jobsAfterRec = await readStudioJobs<any>();
    const recoveredJob = jobsAfterRec.find((j) => j.id === "job_crashed_mid_render");
    assert.strictEqual(recoveredJob?.status, "queued");

    // Verify `withExclusiveRenderExecution` strictly serializes overlapping async tasks
    const execTimeline: string[] = [];
    await Promise.all([
      withExclusiveRenderExecution("job_A", async () => {
        execTimeline.push("A:start");
        await new Promise((r) => setTimeout(r, 25));
        execTimeline.push("A:end");
      }),
      withExclusiveRenderExecution("job_B", async () => {
        execTimeline.push("B:start");
        await new Promise((r) => setTimeout(r, 10));
        execTimeline.push("B:end");
      }),
    ]);
    assert.deepStrictEqual(
      execTimeline,
      ["A:start", "A:end", "B:start", "B:end"],
      "Exclusive render mutex MUST serialize concurrent render executions",
    );

    console.log("=== [4/4] Verifying /api/studio/upload-media Magic Bytes, X-Request-Id, RPC Guard & /api/health ===");
    process.env.STUDIO_ACCESS_KEY = "v3-gate-secret-key";
    const sessionCookie = `${STUDIO_SESSION_COOKIE}=${encodeURIComponent(
      await createStudioSessionToken("v3-gate-secret-key"),
    )}`;

    // Direct unit check on magic-byte detector
    assert.strictEqual(
      detectMediaMagicBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))?.mimeType,
      "image/png",
    );
    assert.strictEqual(
      detectMediaMagicBytes(new Uint8Array([0x49, 0x44, 0x33, 0x04, 0x00, 0x00]))?.mimeType,
      "audio/mpeg",
    );
    assert.strictEqual(detectMediaMagicBytes(new TextEncoder().encode("<html>evil</html>")), null);

    // 1. Valid MP3 upload via /api/studio/upload-media -> 200 + GET /api/studio/media/:id -> 200
    const fakeMp3Bytes = new Uint8Array(256);
    fakeMp3Bytes.set([0x49, 0x44, 0x33, 0x04, 0x00, 0x00], 0); // ID3v2 header
    const validUploadRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/upload-media?kind=audio&filename=narration.mp3", {
        method: "POST",
        headers: {
          cookie: sessionCookie,
          origin: "https://nur.studio",
          "content-type": "audio/mpeg",
        },
        body: fakeMp3Bytes,
      }),
      {},
      {},
    );
    assert.strictEqual(validUploadRes.status, 200, "Valid ID3 MP3 upload must succeed with 200");
    assert.ok(validUploadRes.headers.get("x-request-id")?.startsWith("req_"), "Must include X-Request-Id");
    assert.ok(validUploadRes.headers.get("server-timing")?.includes("app;dur="), "Must include Server-Timing");
    const uploadJson = (await validUploadRes.json()) as {
      ok: boolean;
      mediaId: string;
      url: string;
      mimeType: string;
    };
    assert.strictEqual(uploadJson.ok, true);
    assert.strictEqual(uploadJson.mimeType, "audio/mpeg");

    const mediaFetchRes = await serverEntry.fetch(
      new Request(`https://nur.studio${uploadJson.url}`, {
        headers: { cookie: sessionCookie },
      }),
      {},
      {},
    );
    assert.strictEqual(mediaFetchRes.status, 200);
    assert.strictEqual((await mediaFetchRes.arrayBuffer()).byteLength, 256);

    // 2. Spoofed `.mp3` containing HTML script -> MUST be blocked with 415!
    const spoofedUploadRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/upload-media?kind=audio&filename=spoof.mp3", {
        method: "POST",
        headers: {
          cookie: sessionCookie,
          origin: "https://nur.studio",
          "content-type": "audio/mpeg",
        },
        body: new TextEncoder().encode("<script>alert('xss')</script>"),
      }),
      {},
      {},
    );
    assert.strictEqual(
      spoofedUploadRes.status,
      415,
      "Spoofed non-audio payload disguised as .mp3 MUST be rejected with 415!",
    );

    // 3. Enriched /api/health check
    const healthRes = await serverEntry.fetch(new Request("https://nur.studio/api/health"), {}, {});
    assert.strictEqual(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as any;
    assert.ok(
      healthJson.version === "3.5.0" || healthJson.version === "4.0.0",
      "Health version must be 3.5.0 or 4.0.0",
    );
    assert.ok(typeof healthJson.renderQueue?.queuedCount === "number");
    assert.ok(typeof healthJson.backgroundTasks?.queuedCount === "number");
    assert.ok(typeof healthJson.supabaseMirror?.enabled === "boolean");

    // 4. `/_serverFn/*` RPC burst rate-limiter check
    const externalRpcIp = "203.0.113.77";
    resetPublicApiRateLimit(externalRpcIp);
    for (let i = 0; i < 150; i++) {
      assert.strictEqual(checkPublicApiRateLimit(externalRpcIp, "rpc").allowed, true);
    }
    const rpcBlockedRes = await serverEntry.fetch(
      new Request("https://nur.studio/_serverFn/test_fn", {
        method: "POST",
        headers: {
          cookie: sessionCookie,
          origin: "https://nur.studio",
          "x-forwarded-for": externalRpcIp,
        },
      }),
      {},
      {},
    );
    assert.strictEqual(rpcBlockedRes.status, 429, "151st RPC mutation within 60s must return 429");
    resetPublicApiRateLimit(externalRpcIp);

    // 5. Verify disk hygiene cleans old unreferenced `studio_media_uploads/media_*`
    const uploadedDiskFile = path.join(sandboxDir, "studio_media_uploads", uploadJson.mediaId);
    const twoDaysAgoSec = Math.floor((Date.now() - 48 * 60 * 60 * 1000) / 1000);
    await fs.utimes(uploadedDiskFile, twoDaysAgoSec, twoDaysAgoSec);
    const hyg = await runAutoDiskHygieneDirect(7);
    assert.ok(hyg.removedOrphanedUploads >= 1, "Disk hygiene must prune old unreferenced studio_media_uploads");

    console.log("✅ ALL 4/4 FULL-STACK V3 VERIFICATION SUITES PASSED (100%)!");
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

runFullStackV3Verification()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Full-stack V3 verification failed:", err);
    process.exit(1);
  });
