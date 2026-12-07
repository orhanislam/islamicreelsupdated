import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  applySecurityHeaders,
  assertSafeExternalWebhookUrl,
  assertSafeJobId,
  checkStudioAuthRateLimit,
  createStudioSessionToken,
  isMaskedSecret,
  maskSecretKey,
  mergeMaskedSecret,
  recordStudioAuthFailure,
  resetStudioAuthRateLimit,
  STUDIO_SESSION_COOKIE,
  verifyStudioRequestAccess,
  verifyStudioSessionToken,
} from "../api-security";
import {
  createStudioSseResponse,
  emitStudioEvent,
  getActiveSseSubscribersCount,
  subscribeStudioEvents,
  type StudioRealtimeEvent,
} from "../studio-events";
import { getStudioHealthDirect, runAutoDiskHygieneDirect } from "../studio-health.functions";
import {
  exportStudioBackupSnapshotDirect,
  importStudioBackupSnapshotDirect,
} from "../studio-backup.functions";
import {
  buildGoogleVideoSitemapXml,
  buildRobotsTxt,
  buildSchemaOrgVideoObjectJsonLd,
  buildVideoBreadcrumbJsonLd,
  listPublicSeoVideosDirect,
} from "../public-videos-seo.functions";
import {
  mutateStudioJobs,
  readStudioJobs,
  readWeeklyProgramProgressDirect,
  updateStudioJobById,
  updateWeeklyProgramProgressDirect,
} from "../studio-db";
import { listServerRenderJobsDirect } from "../render.functions";
import {
  clearStudioTelemetryDirect,
  listStudioTelemetryDirect,
  recordStudioTelemetry,
} from "../studio-telemetry";
import { getStudioDataDir } from "../studio-storage";
import { writeAutopilotConfigDirect, readAutopilotConfigDirect } from "../autopilot.functions";
import { recordVideoAnalyticsEntryDirect, listAnalyticsLedgerDirect } from "../analytics-ledger.functions";
import { writeAiMemory, readAiMemory } from "../memory.functions";
import { renderErrorPage } from "../error-page";
import { readJsonWithBackupRecovery, writeJsonWithBackup } from "../fortress-guards";
import { pickTanzilWorldForScene } from "../tanzil-vector-style";
import { renderRealActionScene } from "../real-action-animator";
import { MOTION_PALETTES } from "../motion-graphics-director";
import serverEntry from "../../server";

async function runFullStackUpgradeVerification() {
  process.env.NODE_ENV = "test";
  console.log("=== [1/9] Verifying Zod Job ID & Path Traversal Guards ===");
  assert.strictEqual(assertSafeJobId("job_172990123_abc-99"), "job_172990123_abc-99");

  for (const malicious of [
    "../../etc/passwd",
    "..\\windows\\system32",
    "job/../../secret",
    "",
    "   ",
    "job with spaces",
    "a".repeat(125),
  ]) {
    let threw = false;
    try {
      assertSafeJobId(malicious);
    } catch {
      threw = true;
    }
    assert.strictEqual(threw, true, `Malicious jobId "${malicious}" MUST be rejected!`);
  }

  console.log("=== [2/9] Verifying SSRF Guard & API Secret Masking ===");
  for (const unsafeUrl of [
    "http://127.0.0.1:8787/internal",
    "http://localhost:3000/api",
    "http://169.254.169.254/latest/meta-data/",
    "http://192.168.1.10/webhook",
    "http://10.0.0.5/webhook",
    "http://172.16.5.4/webhook",
    "http://[::1]:8080/hook",
    "ftp://example.com/file",
  ]) {
    let blocked = false;
    try {
      await assertSafeExternalWebhookUrl(unsafeUrl, { skipDnsLookup: true });
    } catch {
      blocked = true;
    }
    assert.strictEqual(blocked, true, `SSRF URL "${unsafeUrl}" MUST be blocked!`);
  }

  const validHook = await assertSafeExternalWebhookUrl("https://hook.eu1.make.com/islamic-studio-webhook", {
    skipDnsLookup: true,
  });
  assert.strictEqual(validHook.hostname, "hook.eu1.make.com");

  const realSecret = "up_live_secret_token_9876";
  const masked = maskSecretKey(realSecret);
  assert.ok(isMaskedSecret(masked), "Masked key must be detected by isMaskedSecret");
  assert.ok(!masked.includes("up_live_secret"), "Plaintext prefix must never leak in masked key");
  assert.ok(masked.endsWith("9876"), "Last 4 chars should be preserved for UI confirmation");
  assert.strictEqual(mergeMaskedSecret(masked, realSecret), realSecret, "Masked round-trip must keep real secret");
  assert.strictEqual(mergeMaskedSecret(undefined, realSecret), realSecret, "Undefined update must keep real secret");
  assert.strictEqual(mergeMaskedSecret("", realSecret), "", "Explicit empty string must clear secret");
  assert.strictEqual(mergeMaskedSecret("up_new_key_1111", realSecret), "up_new_key_1111", "New key must overwrite");

  console.log("=== [3/9] Verifying HMAC v2 Session TTL, Brute-Force Rate Limit & Security Headers ===");
  const prevKey = process.env.STUDIO_ACCESS_KEY;
  try {
    delete process.env.STUDIO_ACCESS_KEY;
    assert.strictEqual(
      await verifyStudioRequestAccess(new Request("http://example.com/studio")),
      true,
      "When STUDIO_ACCESS_KEY is unset, access must be open by default",
    );

    const secretKey = "super-secret-studio-key-2026";
    process.env.STUDIO_ACCESS_KEY = secretKey;

    assert.strictEqual(
      await verifyStudioRequestAccess(new Request("https://nur.studio/studio")),
      false,
      "Protected /studio route must reject unauthenticated requests when STUDIO_ACCESS_KEY is set",
    );
    assert.strictEqual(
      await verifyStudioRequestAccess(new Request("https://nur.studio/videos/ayat-kursi")),
      true,
      "Public SEO /videos/* route must remain publicly accessible",
    );
    assert.strictEqual(
      await verifyStudioRequestAccess(new Request("https://nur.studio/api/health")),
      true,
      "Public /api/health endpoint must remain accessible for uptime monitors",
    );
    assert.strictEqual(
      await verifyStudioRequestAccess(new Request("http://127.0.0.1/api/autopilot-bootstrap")),
      true,
      "Internal loopback autopilot heartbeat must remain accessible",
    );

    const validToken = await createStudioSessionToken(secretKey);
    assert.ok(validToken.startsWith("v2."), "Session token must use v2 expiring format");
    assert.strictEqual(
      await verifyStudioSessionToken(validToken, secretKey),
      true,
      "Fresh v2 token must pass verification",
    );

    // Expired token test
    const expiredToken = await createStudioSessionToken(secretKey, {
      nowMs: Date.now() - 120_000,
      ttlMs: 10_000,
    });
    assert.strictEqual(
      await verifyStudioSessionToken(expiredToken, secretKey),
      false,
      "Expired v2 session token MUST be rejected",
    );

    // Tampered signature test
    const tamperedToken = validToken.slice(0, -4) + "ffff";
    assert.strictEqual(
      await verifyStudioSessionToken(tamperedToken, secretKey),
      false,
      "Tampered v2 session token MUST be rejected",
    );

    assert.strictEqual(
      await verifyStudioRequestAccess(
        new Request("https://nur.studio/studio", {
          headers: { cookie: `${STUDIO_SESSION_COOKIE}=${validToken}` },
        }),
      ),
      true,
      "Valid HMAC v2 session cookie must grant studio access",
    );

    // Brute-force sliding-window rate limiter test
    const testIp = "203.0.113.77";
    resetStudioAuthRateLimit(testIp);
    for (let i = 0; i < 8; i++) {
      assert.strictEqual(checkStudioAuthRateLimit(testIp).allowed, true);
      recordStudioAuthFailure(testIp);
    }
    const blockedCheck = checkStudioAuthRateLimit(testIp);
    assert.strictEqual(blockedCheck.allowed, false, "9th attempt within 15m window MUST be rate-limited");
    assert.ok(blockedCheck.retryAfterSec > 0, "Rate limit must report positive retryAfterSec");
    resetStudioAuthRateLimit(testIp);
    assert.strictEqual(checkStudioAuthRateLimit(testIp).allowed, true);

    const secRes = applySecurityHeaders(new Response("ok"));
    assert.strictEqual(secRes.headers.get("X-Content-Type-Options"), "nosniff");
    assert.strictEqual(secRes.headers.get("X-Frame-Options"), "SAMEORIGIN");
  } finally {
    if (prevKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
    else process.env.STUDIO_ACCESS_KEY = prevKey;
  }

  console.log("=== [4/9] Verifying HTTP Server Endpoints (/api/health, /robots.txt, /api/studio-logout, 429 Gate) ===");
  const healthHttpRes = await serverEntry.fetch(new Request("https://nur.studio/api/health"), {}, {});
  assert.strictEqual(healthHttpRes.status, 200);
  assert.strictEqual(healthHttpRes.headers.get("X-Frame-Options"), "SAMEORIGIN");
  const healthJson = (await healthHttpRes.json()) as any;
  assert.strictEqual(healthJson.ok, true);
  assert.strictEqual(healthJson.service, "nur-studio-os");

  const robotsHttpRes = await serverEntry.fetch(new Request("https://nur.studio/robots.txt"), {}, {});
  assert.strictEqual(robotsHttpRes.status, 200);
  const robotsBody = await robotsHttpRes.text();
  assert.ok(robotsBody.includes("Allow: /videos"), "robots.txt must allow /videos");
  assert.ok(robotsBody.includes("Disallow: /studio"), "robots.txt must disallow private /studio");
  assert.ok(robotsBody.includes("https://nur.studio/sitemap.xml") || robotsBody.includes("/sitemap.xml"));

  const logoutHttpRes = await serverEntry.fetch(
    new Request("https://nur.studio/api/studio-logout", {
      headers: { accept: "application/json" },
    }),
    {},
    {},
  );
  assert.strictEqual(logoutHttpRes.status, 200);
  assert.ok(
    (logoutHttpRes.headers.get("set-cookie") || "").includes("Max-Age=0"),
    "Logout endpoint must expire session cookie immediately",
  );

  console.log("=== [5/9] Verifying Clean Google Video Sitemap & Breadcrumb JSON-LD ===");
  const sampleSeoVideo = {
    jobId: "job_seo_1",
    slug: "ayat-kursi-seo1",
    category: "quran" as const,
    title: "[Коран 2:255] Аят ал-Курси — Великата защита",
    cleanTopicBg: "Аят ал-Курси — Великата защита",
    citationBg: "Коран 2:255",
    arabicText: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ",
    dalilTextBg: "Аллах! Няма друг бог освен Него, Живия, Вечния!",
    explanationBg: "Най-великият аят в Свещения Коран.",
    actionStepBg: "Четете го след всеки задължителен намаз.",
    fullTranscriptBg: "Аллах! Няма друг бог освен Него.",
    durationSec: 42,
    durationIso8601: "PT42S",
    uploadedAtIso: new Date().toISOString(),
    videoStreamUrl: "https://nur.studio/api/download/job_seo_1",
    thumbnailUrl: "https://nur.studio/api/thumbnail/job_seo_1",
    canonicalUrl: "https://nur.studio/videos/ayat-kursi-seo1",
  };
  const sitemapXml = buildGoogleVideoSitemapXml([sampleSeoVideo], "https://nur.studio");
  assert.ok(sitemapXml.includes("https://nur.studio/videos/ayat-kursi-seo1"));
  assert.ok(!sitemapXml.includes("https://nur.studio/studio"), "Sitemap MUST NOT expose private /studio route");
  assert.ok(!sitemapXml.includes("https://nur.studio/assistant"), "Sitemap MUST NOT expose private /assistant route");
  assert.ok(!sitemapXml.includes("https://nur.studio/create"), "Sitemap MUST NOT expose private /create route");

  const breadcrumbLd = buildVideoBreadcrumbJsonLd(sampleSeoVideo);
  assert.strictEqual(breadcrumbLd["@type"], "BreadcrumbList");
  const robotsDirect = buildRobotsTxt("https://example-studio.bg");
  assert.ok(robotsDirect.includes("Sitemap: https://example-studio.bg/sitemap.xml"));

  console.log("=== [6/9] Verifying Real-Time SSE Event Bus (job:progress ETA & task:updated) ===");
  const received: StudioRealtimeEvent[] = [];
  const unsub = subscribeStudioEvents((ev) => received.push(ev));
  emitStudioEvent({
    type: "job:progress",
    jobId: "job_test_1",
    progressPercent: 15,
    etaSeconds: 48,
    stageLabelBg: "Генериране на 1080p60 кинематографични кадри...",
    status: "rendering",
    timestamp: Date.now(),
  });
  emitStudioEvent({
    type: "job:progress",
    jobId: "job_test_1",
    progressPercent: 20, // Within 250ms throttle window
    status: "rendering",
    timestamp: Date.now(),
  });
  emitStudioEvent({
    type: "task:updated",
    taskId: "task_99",
    status: "processing",
    progress: 50,
    title: "AI Сценарий",
    timestamp: Date.now(),
  });
  emitStudioEvent({
    type: "job:progress",
    jobId: "job_test_1",
    progressPercent: 100, // Terminal 100% bypasses throttle!
    status: "completed",
    timestamp: Date.now(),
  });
  unsub();
  assert.strictEqual(received.length, 3, "Must deliver 15%, task:updated, and terminal 100% while throttling 20%");
  assert.strictEqual((received[0] as any).etaSeconds, 48);

  const abortCtrl = new AbortController();
  const sseRes = createStudioSseResponse(
    new Request("http://localhost/api/studio-events", { signal: abortCtrl.signal }),
  );
  assert.strictEqual(sseRes.status, 200);
  assert.ok(sseRes.headers.get("content-type")?.includes("text/event-stream"));
  assert.ok(getActiveSseSubscribersCount() >= 1);
  const reader = sseRes.body!.getReader();
  const firstChunk = await reader.read();
  const firstText = new TextDecoder().decode(firstChunk.value);
  assert.ok(firstText.includes('"type":"connected"'), "SSE handshake event must stream immediately");
  abortCtrl.abort();
  await reader.cancel().catch(() => {});

  console.log("=== [7/9] Verifying Isolated NUR_STUDIO_DATA_DIR & Fixed Disk Auto-Hygiene ===");
  const prevDataDir = process.env.NUR_STUDIO_DATA_DIR;
  const prevNodeEnv = process.env.NODE_ENV;
  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_fullstack_sandbox_"));
  try {
    process.env.NUR_STUDIO_DATA_DIR = sandboxDir;
    process.env.NODE_ENV = "test";

    const resolvedDir = await getStudioDataDir();
    assert.strictEqual(resolvedDir, path.resolve(sandboxDir), "getStudioDataDir must honor NUR_STUDIO_DATA_DIR");

    const tenDaysAgo = Date.now() - 10 * 24 * 60 * 60 * 1000;
    const oldPublishedId = "job_old_published_1";
    const draftUnpublishedId = "job_draft_unpublished_2";

    // Write dummy MP4, audio, and thumbnail files
    const dummyMp4Payload = Buffer.alloc(128 * 1024, 0xaa); // 128 KB
    await fs.writeFile(path.join(sandboxDir, `${oldPublishedId}.mp4`), dummyMp4Payload);
    await fs.writeFile(path.join(sandboxDir, `${oldPublishedId}_audio.mp3`), Buffer.alloc(32 * 1024, 0xbb));
    await fs.writeFile(path.join(sandboxDir, `${oldPublishedId}_thumbnail.jpg`), Buffer.alloc(8 * 1024, 0xcc));
    await fs.writeFile(path.join(sandboxDir, `${draftUnpublishedId}.mp4`), dummyMp4Payload);

    await writeJsonWithBackup(path.join(sandboxDir, "jobs.json"), [
      {
        id: oldPublishedId,
        title: "Old Published Video",
        status: "completed",
        createdAt: tenDaysAgo,
        completedAt: tenDaysAgo,
        tiktokPublished: true,
        tiktokPublishedAt: tenDaysAgo,
      },
      {
        id: draftUnpublishedId,
        title: "Unpublished Draft Video",
        status: "completed",
        createdAt: tenDaysAgo,
        completedAt: tenDaysAgo,
        tiktokPublished: false,
      },
    ]);

    const hygieneRes = await runAutoDiskHygieneDirect(7);
    assert.strictEqual(
      hygieneRes.removedOldUploadedVideos,
      1,
      "Fixed runAutoDiskHygieneDirect MUST delete old published ${id}.mp4!",
    );
    assert.ok(hygieneRes.freedMb >= 0.1, "Freed MB must reflect deleted MP4 + audio bytes");

    const oldMp4StillExists = await fs
      .stat(path.join(sandboxDir, `${oldPublishedId}.mp4`))
      .then(() => true)
      .catch(() => false);
    const oldThumbStillExists = await fs
      .stat(path.join(sandboxDir, `${oldPublishedId}_thumbnail.jpg`))
      .then(() => true)
      .catch(() => false);
    const draftMp4StillExists = await fs
      .stat(path.join(sandboxDir, `${draftUnpublishedId}.mp4`))
      .then(() => true)
      .catch(() => false);

    assert.strictEqual(oldMp4StillExists, false, "Old published MP4 must be removed from disk");
    assert.strictEqual(oldThumbStillExists, true, "Thumbnail JPG must be preserved for History & SEO");
    assert.strictEqual(draftMp4StillExists, true, "Unpublished draft MP4 must NEVER be deleted by auto-hygiene");

    console.log("=== [8/9] Verifying Studio Backup Export & Atomic Restore Round-Trip ===");
    await writeAutopilotConfigDirect({
      scheduleTimes: ["14:00", "20:15"],
      uploadPostApiKey: "up_real_production_secret_5555",
      webhookUrl: "https://hook.eu1.make.com/nur-backup-test",
    });
    await recordVideoAnalyticsEntryDirect({
      videoTitle: "[Коран 94:5] С всяка трудност идва облекчение",
      durationSec: 38,
      views: 18500,
      avgWatchSec: 26,
      completionRatePct: 68,
      savesAndSharesCount: 940,
      newFollowers: 120,
    });
    await writeAiMemory({
      userName: "Брат Орхан",
      preferredStyle: "hormozi",
      customInstructions: ["Винаги цитирай Сахих ал-Бухари и Муслим."],
      learnedFacts: ["Аудиторията обича кратки обяснения до 45 сек."],
    });
    await writeJsonWithBackup(path.join(sandboxDir, "generation_history.json"), [
      {
        id: "job_hist_1",
        type: "ayah",
        title: "Сура Аш-Шарх 94:5",
        reference: "Коран 94:5",
        surah: 94,
        ayah: 5,
        timestamp: Date.now(),
        status: "completed",
      },
    ]);

    await updateWeeklyProgramProgressDirect({
      completedSlots: { mon_1400: true, fri_2015: true },
    });

    const backupSnap = await exportStudioBackupSnapshotDirect({ includeRawSecrets: false });
    assert.strictEqual(backupSnap.schemaVersion, 3);
    assert.strictEqual(backupSnap.secretsRedacted, true);
    assert.ok(isMaskedSecret(backupSnap.autopilotConfig.uploadPostApiKey), "Exported key must be redacted");
    assert.strictEqual(backupSnap.stats.historyCount, 1);
    assert.strictEqual(backupSnap.stats.analyticsCount, 1);
    assert.strictEqual(backupSnap.stats.completedProgramSlotsCount, 2);

    // Wipe analytics, history & program progress in sandbox, keep real secret in autopilot_config, then restore
    await writeJsonWithBackup(path.join(sandboxDir, "analytics_ledger.json"), []);
    await writeJsonWithBackup(path.join(sandboxDir, "generation_history.json"), []);
    await updateWeeklyProgramProgressDirect({ resetAll: true });

    const restoreRes = await importStudioBackupSnapshotDirect(backupSnap);
    assert.strictEqual(restoreRes.historyRestored, 1);
    assert.strictEqual(restoreRes.analyticsRestored, 1);
    assert.strictEqual(restoreRes.programSlotsRestored, 2);
    assert.strictEqual(restoreRes.autopilotRestored, true);
    assert.strictEqual(restoreRes.memoryRestored, true);

    const restoredProg = await readWeeklyProgramProgressDirect();
    assert.strictEqual(restoredProg.completedSlots.mon_1400, true);
    assert.strictEqual(restoredProg.completedSlots.fri_2015, true);

    // Also verify backward-compatible v1 snapshot import
    const v1ImportRes = await importStudioBackupSnapshotDirect({
      schemaVersion: 1,
      generationHistory: backupSnap.generationHistory,
    });
    assert.strictEqual(v1ImportRes.historyRestored, 1);

    const restoredCfg = await readAutopilotConfigDirect();
    assert.strictEqual(
      restoredCfg.uploadPostApiKey,
      "up_real_production_secret_5555",
      "Restoring redacted backup MUST preserve target server's real secret via mergeMaskedSecret!",
    );
    const restoredLedger = await listAnalyticsLedgerDirect();
    assert.strictEqual(restoredLedger.entries.length, 1);
    const restoredMem = await readAiMemory();
    assert.strictEqual(restoredMem.userName, "Брат Орхан");

    // === [10/13] Concurrent studio-db Stress Test & Permanent SEO Lifecycle Verification ===
    console.log("=== [10/13] Verifying 12-Way Concurrent studio-db Transactions & Non-Destructive Lifecycle ===");
    // Note: oldPublishedId had its MP4 deleted in step [7], while draftUnpublishedId still has its MP4!
    const listedAfterHygiene = await listServerRenderJobsDirect();
    const cleanedEntry = listedAfterHygiene.find((j) => j.id === oldPublishedId);
    const draftEntry = listedAfterHygiene.find((j) => j.id === draftUnpublishedId);
    assert.ok(cleanedEntry, "Cleaned published job must still exist in listServerRenderJobsDirect");
    assert.strictEqual(
      cleanedEntry.status,
      "completed",
      "Cleaned published job MUST NEVER be mutated into status='error'!",
    );
    assert.strictEqual(cleanedEntry.mp4AvailableOnDisk, false, "Cleaned job must report mp4AvailableOnDisk=false");
    assert.ok(draftEntry && draftEntry.mp4AvailableOnDisk === true, "Draft job with MP4 must report mp4AvailableOnDisk=true");

    // Permanent SEO check: cleaned published video MUST remain indexed in listPublicSeoVideosDirect!
    const seoVideos = await listPublicSeoVideosDirect();
    const archivedSeoItem = seoVideos.find((v) => v.jobId === oldPublishedId);
    assert.ok(
      archivedSeoItem,
      "Published video whose MP4 was cleaned after 7 days MUST remain permanently indexed in SEO Videoteka!",
    );
    assert.strictEqual(archivedSeoItem.streamAvailable, false);
    const archivedJsonLd = buildSchemaOrgVideoObjectJsonLd(archivedSeoItem);
    assert.strictEqual(
      archivedJsonLd.contentUrl,
      undefined,
      "Archived VideoObject JSON-LD must omit broken contentUrl while preserving embedUrl",
    );

    // 12 concurrent writers hitting jobs.json simultaneously via mutateStudioJobs & updateStudioJobById
    await Promise.all(
      Array.from({ length: 12 }, (_, idx) =>
        mutateStudioJobs(async ({ jobs, save }) => {
          await new Promise((r) => setTimeout(r, (idx % 4) * 5));
          jobs.push({
            id: `job_concurrent_${idx}`,
            title: `Concurrent Video #${idx}`,
            status: "completed",
            createdAt: Date.now() + idx,
          });
          await save(jobs, { reason: `concurrent_${idx}`, skipEvent: true });
        }),
      ),
    );
    await Promise.all(
      Array.from({ length: 12 }, (_, idx) =>
        updateStudioJobById(
          `job_concurrent_${idx}`,
          (job) => {
            job.tiktokPublished = true;
          },
          { skipEvent: true },
        ),
      ),
    );
    const afterConcurrent = await readStudioJobs<any>();
    for (let idx = 0; idx < 12; idx++) {
      const found = afterConcurrent.find((j) => j.id === `job_concurrent_${idx}`);
      assert.ok(found, `Concurrent job_concurrent_${idx} MUST NOT be lost!`);
      assert.strictEqual(found.tiktokPublished, true, `Concurrent update on #${idx} MUST be preserved!`);
    }

    console.log("=== [11/13] Verifying Public ETag API, CSRF Same-Origin Guard & Streaming Clip Upload ===");
    const prevAccessKey = process.env.STUDIO_ACCESS_KEY;
    try {
      const gateKey = "prod-gate-secret-2026";
      process.env.STUDIO_ACCESS_KEY = gateKey;

      // 1. Public SPA API (/api/public/videos) must return 200 + ETag even when STUDIO_ACCESS_KEY is active!
      const pubRes1 = await serverEntry.fetch(new Request("https://nur.studio/api/public/videos"), {}, {});
      assert.strictEqual(pubRes1.status, 200, "/api/public/videos must be publicly accessible");
      const pubEtag = pubRes1.headers.get("etag");
      assert.ok(pubEtag && pubEtag.startsWith('W/"pubvids-'), "Public videos API must emit weak ETag");
      const pubJson = (await pubRes1.json()) as any;
      assert.strictEqual(pubJson.ok, true);
      assert.ok(Array.isArray(pubJson.videos) && pubJson.videos.length >= 2);

      // 2. Conditional GET with If-None-Match must return 304 Not Modified
      const pubRes304 = await serverEntry.fetch(
        new Request("https://nur.studio/api/public/videos", {
          headers: { "If-None-Match": pubEtag! },
        }),
        {},
        {},
      );
      assert.strictEqual(pubRes304.status, 304, "Matching ETag must return 304 Not Modified");

      // 3. Single public video by slug must return 200 even for archived MP4 job!
      const slugRes = await serverEntry.fetch(
        new Request(`https://nur.studio/api/public/videos/${encodeURIComponent(archivedSeoItem.slug)}`),
        {},
        {},
      );
      assert.strictEqual(slugRes.status, 200, "Archived video slug API must return 200 OK");

      // 4. Protected internal RPC path (/_serverFn/*) MUST reject unauthenticated public requests with 401!
      const blockedRpcRes = await serverEntry.fetch(
        new Request("https://nur.studio/_serverFn/admin_secret_action", {
          headers: { accept: "application/json" },
        }),
        {},
        {},
      );
      assert.strictEqual(blockedRpcRes.status, 401, "/_serverFn/* must remain locked behind STUDIO_ACCESS_KEY");

      // 5. Cross-Origin POST with valid session cookie MUST be blocked with 403 Forbidden (CSRF guard)!
      const adminCookie = `${STUDIO_SESSION_COOKIE}=${encodeURIComponent(await createStudioSessionToken(gateKey))}`;
      const csrfAttackRes = await serverEntry.fetch(
        new Request("https://nur.studio/api/studio/upload-clip?filename=attack.mp4", {
          method: "POST",
          headers: {
            cookie: adminCookie,
            origin: "https://evil-attacker.example.com",
            "content-type": "video/mp4",
          },
          body: new Uint8Array(256),
        }),
        {},
        {},
      );
      assert.strictEqual(csrfAttackRes.status, 403, "Cross-origin cookie POST MUST be blocked with 403 CSRF");

      // 6. Cross-site <img> logout CSRF MUST be blocked with 403!
      const imgLogoutAttack = await serverEntry.fetch(
        new Request("https://nur.studio/api/studio-logout", {
          headers: {
            cookie: adminCookie,
            "sec-fetch-site": "cross-site",
            "sec-fetch-dest": "image",
          },
        }),
        {},
        {},
      );
      assert.strictEqual(imgLogoutAttack.status, 403, "Cross-site <img> logout MUST be blocked with 403");

      // 7. Legitimate Same-Origin Streaming Binary Upload (/api/studio/upload-clip) must stream directly to disk!
      const fakeClipBytes = new Uint8Array(4096);
      fakeClipBytes.fill(0x42);
      const streamUploadRes = await serverEntry.fetch(
        new Request("https://nur.studio/api/studio/upload-clip?filename=musk_showcase.mp4", {
          method: "POST",
          headers: {
            cookie: adminCookie,
            origin: "https://nur.studio",
            "content-type": "video/mp4",
          },
          body: fakeClipBytes,
        }),
        {},
        {},
      );
      assert.strictEqual(streamUploadRes.status, 200, "Same-origin streaming clip upload must succeed");
      const uploadJson = (await streamUploadRes.json()) as any;
      assert.strictEqual(uploadJson.ok, true);
      assert.strictEqual(uploadJson.sizeBytes, 4096);
      assert.ok(String(uploadJson.clipId).startsWith("prod_") && String(uploadJson.clipId).endsWith(".mp4"));
      const uploadedStat = await fs.stat(path.join(sandboxDir, "product_uploads", uploadJson.clipId));
      assert.strictEqual(uploadedStat.size, 4096, "Uploaded clip on disk must match exact byte count");

      // Unsupported extension (.exe) must return 415 Unsupported Media Type
      const badExtRes = await serverEntry.fetch(
        new Request("https://nur.studio/api/studio/upload-clip?filename=malware.exe", {
          method: "POST",
          headers: {
            cookie: adminCookie,
            origin: "https://nur.studio",
          },
          body: fakeClipBytes,
        }),
        {},
        {},
      );
      assert.strictEqual(badExtRes.status, 415, "Disallowed file extension must return 415");
    } finally {
      if (prevAccessKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
      else process.env.STUDIO_ACCESS_KEY = prevAccessKey;
    }

    console.log("=== [12/13] Verifying Structured Telemetry Ring-Buffer & Live SSE Push ===");
    await clearStudioTelemetryDirect();
    const sseTelemetryCaptured: StudioRealtimeEvent[] = [];
    const unsubTel = subscribeStudioEvents((ev) => {
      if (ev.type === "telemetry:entry") sseTelemetryCaptured.push(ev);
    });
    recordStudioTelemetry({
      level: "info",
      category: "render",
      jobId: "job_tel_1",
      messageBg: "Тестов рендер стартиран успешно",
    });
    recordStudioTelemetry({
      level: "error",
      category: "publisher",
      messageBg: "Тестова грешка при връзка с TikTok",
    });
    unsubTel();
    assert.strictEqual(sseTelemetryCaptured.length, 2, "Telemetry entries must broadcast live over SSE");
    const errLogsOnly = await listStudioTelemetryDirect({ level: "error" });
    assert.strictEqual(errLogsOnly.length, 1);
    assert.strictEqual(errLogsOnly[0]?.category, "publisher");
    await clearStudioTelemetryDirect();
    assert.strictEqual((await listStudioTelemetryDirect()).length, 0);
  } finally {
    if (prevDataDir === undefined) delete process.env.NUR_STUDIO_DATA_DIR;
    else process.env.NUR_STUDIO_DATA_DIR = prevDataDir;
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
  }

  console.log("=== [13/13] Verifying Disk Telemetry, Atomic Backup Recovery & Kinematic Scenes ===");
  const health = await getStudioHealthDirect();
  assert.ok(health.diskTotalGb > 0, `Expected cross-platform diskTotalGb > 0, got ${health.diskTotalGb}`);
  assert.strictEqual(typeof health.cookieValid, "boolean", "cookieValid must be a boolean");

  const errHtml = renderErrorPage();
  assert.ok(
    errHtml.includes('lang="bg"') && errHtml.includes("Временна грешка"),
    "Error page must be localized in Bulgarian",
  );

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_atomic_test_"));
  try {
    const jsonFile = path.join(tmpDir, "state.json");
    await writeJsonWithBackup(jsonFile, { version: 4, ok: true });
    await fs.writeFile(jsonFile, "{corrupted_json", "utf-8");
    const recovered = await readJsonWithBackupRecovery<{ version: number; ok: boolean }>(jsonFile, {
      version: 0,
      ok: false,
    });
    assert.strictEqual(recovered.version, 4, "Must self-heal from .bak when primary JSON is corrupted");
    assert.strictEqual(recovered.ok, true);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }

  for (const action of [
    "close_door_fitnah",
    "secret_sadaqah_night",
    "tadabbur_starry_sky",
    "steady_heart_storm",
    "symbolic_mushaf_light",
    "symbolic_rain_revival",
    "symbolic_fortress_shield",
  ] as const) {
    const world = pickTanzilWorldForScene({ realAction: action, spokenText: "", sceneIndex: 0 });
    assert.ok(world && world.startsWith("tanzil_"), `Action ${action} must map to a valid Tanzil world`);
  }

  const canvasPkg = "@napi-rs/" + "canvas";
  const { createCanvas } = await import(canvasPkg);
  const canvas = createCanvas(1080, 1920);
  const ctx = canvas.getContext("2d");
  const palette = MOTION_PALETTES.emerald_royal;

  for (const heroAction of [
    "close_door_fitnah",
    "secret_sadaqah_night",
    "tadabbur_starry_sky",
    "steady_heart_storm",
  ] as const) {
    renderRealActionScene(ctx, {
      action: heroAction,
      p: 0.5,
      localT: 1.5,
      voiceEnergy: 0.4,
      palette,
      sceneAlpha: 1,
    });
  }

  console.log("✅ ALL 13/13 FULL-STACK UPGRADE VERIFICATION SUITES PASSED (100%)!");
}

runFullStackUpgradeVerification()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Full-stack verification failed:", err);
    process.exit(1);
  });
