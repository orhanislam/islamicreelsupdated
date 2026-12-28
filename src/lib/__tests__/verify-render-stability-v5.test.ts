import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import serverEntry from "../../server";
import { STUDIO_SESSION_COOKIE, createStudioSessionToken } from "../api-security";
import {
  ensureRenderQueueRecoveredDirect,
  getActiveRenderTelemetry,
  listServerRenderJobsDirect,
  promoteServerRenderJobDirect,
  releaseActiveRenderTracking,
  updateActiveRenderProgress,
  withExclusiveRenderExecution,
} from "../render.functions";
import { mutateStudioJobs, readStudioJobs } from "../studio-db";
import { subscribeStudioEvents, type StudioRealtimeEvent } from "../studio-events";

async function run() {
  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_render_stability_v5_"));
  const prevNodeEnv = process.env.NODE_ENV;
  const prevDataDir = process.env.NUR_STUDIO_DATA_DIR;
  const prevDisableRecovery = process.env.NUR_DISABLE_SERVER_RECOVERY;
  const prevAccessKey = process.env.STUDIO_ACCESS_KEY;

  process.env.NODE_ENV = "test";
  process.env.NUR_STUDIO_DATA_DIR = sandboxDir;
  process.env.NUR_DISABLE_SERVER_RECOVERY = "true";

  try {
    console.log("=== [1/4] Verifying RealtimeProgressMap Telemetry, QA Stage Labels & Cleanup ===");
    const capturedEvents: StudioRealtimeEvent[] = [];
    const unsub = subscribeStudioEvents((ev) => {
      if (ev.type === "job:progress" && ev.jobId === "job_telemetry_check") {
        capturedEvents.push(ev);
      }
    });
    try {
      updateActiveRenderProgress("job_telemetry_check", 3);
      const t1 = getActiveRenderTelemetry("job_telemetry_check");
      assert.ok(t1, "Telemetry must exist after initial progress update");
      const initialStartedAt = t1.startedAt;

      await new Promise((r) => setTimeout(r, 25));
      updateActiveRenderProgress("job_telemetry_check", 4);
      const t2 = getActiveRenderTelemetry("job_telemetry_check");
      assert.strictEqual(
        t2?.startedAt,
        initialStartedAt,
        "startedAt MUST remain stable across early <=4% progress updates",
      );

      const qaLabel = "🔧 QA Самопоправка (опит 1/2)...";
      updateActiveRenderProgress("job_telemetry_check", 46, qaLabel);
      const t3 = getActiveRenderTelemetry("job_telemetry_check");
      assert.strictEqual(t3?.stageLabelBg, qaLabel, "Custom QA self-heal stage label must be exposed");

      updateActiveRenderProgress("job_telemetry_check", 99, "");
      const t4 = getActiveRenderTelemetry("job_telemetry_check");
      assert.ok(
        t4?.stageLabelBg && !t4.stageLabelBg.includes("QA Самопоправка"),
        "Clearing custom stage label must fall back to default stage resolver",
      );

      releaseActiveRenderTracking("job_telemetry_check");
      assert.strictEqual(
        getActiveRenderTelemetry("job_telemetry_check"),
        undefined,
        "releaseActiveRenderTracking must clean up telemetry map with zero leaks",
      );
      assert.ok(capturedEvents.length >= 1, "SSE event bus must receive job:progress frames");
    } finally {
      unsub();
    }

    console.log("=== [2/4] Verifying Orphan Recovery (With Data, Without Data, & Active Mutex Guard) ===");
    await mutateStudioJobs(async ({ jobs, save }) => {
      jobs.length = 0;
      jobs.push(
        {
          id: "job_active_direct_carousel",
          title: "Активен директен карусел рендер",
          status: "rendering",
          createdAt: Date.now(),
        },
        {
          id: "job_crashed_with_data",
          title: "Прекъснат рендер с данни",
          status: "rendering",
          createdAt: Date.now() - 1000,
          data: { bulgarian: "Тестово видео за възстановяване" },
        },
        {
          id: "job_crashed_no_data",
          title: "Прекъснат директен рендер без payload",
          status: "rendering",
          createdAt: Date.now() - 2000,
        },
      );
      await save(jobs, { reason: "seed_stability_recovery_jobs" });
    });

    const recoveryOutcome = await withExclusiveRenderExecution("job_active_direct_carousel", async () => {
      return await ensureRenderQueueRecoveredDirect({ resumeQueue: false });
    });

    assert.strictEqual(
      recoveryOutcome.recoveredCount,
      1,
      "Exactly 1 interrupted rendering job with payload must recover back to queued",
    );
    assert.strictEqual(
      recoveryOutcome.orphanedErrorCount,
      1,
      "Exactly 1 data-less orphaned rendering job must transition to error instead of sticking forever",
    );

    const jobsAfterRecovery = await readStudioJobs<any>();
    const activeJob = jobsAfterRecovery.find((j) => j.id === "job_active_direct_carousel");
    const requeuedJob = jobsAfterRecovery.find((j) => j.id === "job_crashed_with_data");
    const orphanedJob = jobsAfterRecovery.find((j) => j.id === "job_crashed_no_data");

    assert.strictEqual(
      activeJob?.status,
      "rendering",
      "Job actively holding exclusive render mutex MUST NOT be interrupted by recovery",
    );
    assert.strictEqual(requeuedJob?.status, "queued", "Interrupted job with payload must become queued");
    assert.strictEqual(orphanedJob?.status, "error", "Data-less orphaned job must transition to error");
    assert.ok(
      typeof orphanedJob?.error === "string" && orphanedJob.error.length > 10,
      "Orphaned job must record a clear Bulgarian error reason",
    );

    console.log("=== [3/4] Verifying Queued Job Promotion Ordering ===");
    await mutateStudioJobs(async ({ jobs, save }) => {
      jobs.push({
        id: "job_urgent_priority",
        title: "Приоритетно видео",
        status: "queued",
        createdAt: Date.now() + 50,
        data: { bulgarian: "Спешно видео" },
      });
      await save(jobs, { reason: "seed_promote_target" });
    });

    const promo = await promoteServerRenderJobDirect("job_urgent_priority", { resumeQueue: false });
    assert.strictEqual(promo.promoted, true);
    assert.strictEqual(promo.queuePosition, 1);
    const listed = await listServerRenderJobsDirect();
    assert.strictEqual(listed[0]?.id, "job_urgent_priority", "Promoted job must be first in list");
    assert.strictEqual(listed[0]?.queuePosition, 1, "Promoted job must report queuePosition=1");

    console.log("=== [4/4] Verifying /api/studio/upload-clip Standardized Security & Timing Headers ===");
    process.env.STUDIO_ACCESS_KEY = "stability-v5-secret";
    const cookie = `${STUDIO_SESSION_COOKIE}=${encodeURIComponent(
      await createStudioSessionToken("stability-v5-secret"),
    )}`;
    const payload = new Uint8Array(512);
    payload.fill(0x55);

    const okRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/upload-clip?filename=oud_preview.mp4", {
        method: "POST",
        headers: {
          cookie,
          origin: "https://nur.studio",
          "content-type": "video/mp4",
        },
        body: payload,
      }),
      {},
      {},
    );
    assert.strictEqual(okRes.status, 200);
    assert.ok(
      okRes.headers.get("x-request-id")?.startsWith("req_"),
      "/api/studio/upload-clip 200 response must include X-Request-Id via withSec",
    );
    assert.ok(
      okRes.headers.get("server-timing")?.includes("app;dur="),
      "/api/studio/upload-clip 200 response must include Server-Timing via withSec",
    );

    const badExtRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/upload-clip?filename=bad.txt", {
        method: "POST",
        headers: {
          cookie,
          origin: "https://nur.studio",
        },
        body: payload,
      }),
      {},
      {},
    );
    assert.strictEqual(badExtRes.status, 415);
    assert.ok(
      badExtRes.headers.get("x-request-id")?.startsWith("req_"),
      "/api/studio/upload-clip 415 response must include X-Request-Id via withSec",
    );

    console.log("✅ ALL 4/4 RENDER STABILITY V5 VERIFICATION SUITES PASSED (100%)!");
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevDataDir === undefined) delete process.env.NUR_STUDIO_DATA_DIR;
    else process.env.NUR_STUDIO_DATA_DIR = prevDataDir;
    if (prevDisableRecovery === undefined) delete process.env.NUR_DISABLE_SERVER_RECOVERY;
    else process.env.NUR_DISABLE_SERVER_RECOVERY = prevDisableRecovery;
    if (prevAccessKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
    else process.env.STUDIO_ACCESS_KEY = prevAccessKey;
    await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
  }
}

run().catch((err) => {
  console.error("❌ RENDER STABILITY V5 TEST FAILED:", err);
  process.exit(1);
});
