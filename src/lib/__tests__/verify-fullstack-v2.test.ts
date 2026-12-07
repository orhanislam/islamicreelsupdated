import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  applySecurityHeaders,
  checkPublicApiRateLimit,
  renderStudioLoginHtml,
  resetPublicApiRateLimit,
  STUDIO_SESSION_COOKIE,
  createStudioSessionToken,
} from "../api-security";
import {
  mutateCollectionJson,
  mutateStudioJobs,
  readCollectionJson,
  syncStudioStateWithSupabaseDirect,
} from "../studio-db";
import { subscribeStudioEvents, type StudioRealtimeEvent } from "../studio-events";
import { recordGenerationEntryDirect, getGenerationHistoryDirect } from "../generation-history.functions";
import { recordVideoAnalyticsEntryDirect, listAnalyticsLedgerDirect } from "../analytics-ledger.functions";
import { writeAiMemory, readAiMemory } from "../memory.functions";
import {
  readShopAutoReplyConfigDirect,
  writeShopAutoReplyConfigDirect,
} from "../tiktok-shop-auto-reply.functions";
import {
  exportStudioBackupSnapshotDirect,
  importStudioBackupSnapshotDirect,
} from "../studio-backup.functions";
import { writeAutopilotConfigDirect } from "../autopilot.functions";
import {
  invalidatePublicSeoVideosCache,
  listPublicSeoVideosDirect,
} from "../public-videos-seo.functions";
import { runAutoDiskHygieneDirect } from "../studio-health.functions";
import { getStudioSystemHealthDirect } from "../system-health.functions";
import {
  listServerRenderJobsDirect,
  promoteServerRenderJobDirect,
} from "../render.functions";
import { writeJsonWithBackup } from "../fortress-guards";
import serverEntry from "../../server";

async function runFullStackV2Verification() {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevDataDir = process.env.NUR_STUDIO_DATA_DIR;
  const prevAccessKey = process.env.STUDIO_ACCESS_KEY;
  const prevSupaUrl = process.env.SUPABASE_URL;
  const prevSupaKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_fullstack_v2_"));
  process.env.NODE_ENV = "test";
  process.env.NUR_STUDIO_DATA_DIR = sandboxDir;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;

  try {
    console.log("=== [1/5] Verifying Unified studio-db Locks, .bak Recovery & Live SSE Events ===");
    const capturedEvents: StudioRealtimeEvent[] = [];
    const unsub = subscribeStudioEvents((ev) => capturedEvents.push(ev));

    await Promise.all([
      ...Array.from({ length: 4 }, (_, idx) =>
        recordGenerationEntryDirect({
          id: `job_v2_hist_${idx}`,
          type: "ayah",
          title: `Сура Ал-Ихляс 112:${idx + 1}`,
          reference: `Коран 112:${idx + 1}`,
          surah: 112,
          ayah: idx + 1,
          timestamp: Date.now() + idx,
          status: "completed",
        }),
      ),
      ...Array.from({ length: 4 }, (_, idx) =>
        recordVideoAnalyticsEntryDirect({
          videoTitle: `[Коран 112:${idx + 1}] Тестов анализ #${idx}`,
          durationSec: 36,
          views: 10000 + idx * 1000,
          avgWatchSec: 25,
          completionRatePct: 62,
          savesAndSharesCount: 400 + idx * 20,
          newFollowers: 35,
        }),
      ),
      writeAiMemory({
        userName: "Брат Орхан",
        preferredStyle: "hormozi",
        customInstructions: ["Винаги цитирай точен Сахих далил."],
        learnedFacts: ["Тестов факт V2."],
      }),
      writeShopAutoReplyConfigDirect({
        enabled: true,
        storeName: "Nur Sunnah Boutique",
        storeUrl: "https://nur.studio/shop",
        tiktokHandle: "orhan.islam",
        maxRepliesPerSweep: 6,
      }),
    ]);

    unsub();

    const histItems = await getGenerationHistoryDirect();
    assert.ok(histItems.length >= 4, "All 4 concurrent history entries must be persisted");
    const ledgerRes = await listAnalyticsLedgerDirect();
    assert.strictEqual(ledgerRes.entries.length, 4, "All 4 concurrent analytics entries must be persisted");
    const mem = await readAiMemory();
    assert.strictEqual(mem.userName, "Брат Орхан");
    const shopCfg = await readShopAutoReplyConfigDirect();
    assert.strictEqual(shopCfg.storeName, "Nur Sunnah Boutique");
    assert.strictEqual(shopCfg.enabled, true);

    assert.ok(capturedEvents.some((e) => e.type === "history:updated"), "Must emit history:updated SSE");
    assert.ok(capturedEvents.some((e) => e.type === "analytics:updated"), "Must emit analytics:updated SSE");
    assert.ok(capturedEvents.some((e) => e.type === "memory:updated"), "Must emit memory:updated SSE");
    assert.ok(capturedEvents.some((e) => e.type === "shop:updated"), "Must emit shop:updated SSE");

    // Corrupt shop_auto_reply_config.json and verify automatic .bak self-healing
    await fs.writeFile(path.join(sandboxDir, "shop_auto_reply_config.json"), "{broken_json", "utf-8");
    const healedShopCfg = await readShopAutoReplyConfigDirect();
    assert.strictEqual(
      healedShopCfg.storeName,
      "Nur Sunnah Boutique",
      "shop_auto_reply_config.json MUST self-heal from .bak!",
    );

    // Verify generic collection helper & local-first Supabase sync fallback
    const counterVal = await mutateCollectionJson<{ count: number }, number>(
      "custom_counter.json",
      { count: 0 },
      (cur) => ({ next: { count: cur.count + 7 }, result: cur.count + 7 }),
    );
    assert.strictEqual(counterVal, 7);
    assert.strictEqual((await readCollectionJson("custom_counter.json", { count: 0 })).count, 7);

    const localSyncRes = await syncStudioStateWithSupabaseDirect("push");
    assert.strictEqual(localSyncRes.enabled, false, "Must report disabled cleanly when Supabase env is unset");

    console.log("=== [2/5] Verifying Fixed Backup Snapshot Round-Trip for shop_auto_reply_config.json ===");
    const snap = await exportStudioBackupSnapshotDirect({ includeRawSecrets: false });
    assert.ok(snap.shopAutoReplyConfig, "Exported snapshot MUST include shopAutoReplyConfig");
    assert.strictEqual((snap.shopAutoReplyConfig as any).storeName, "Nur Sunnah Boutique");

    // Wipe shop config & analytics, then restore using schemaVersion 3 compatibility
    await writeShopAutoReplyConfigDirect({
      enabled: false,
      storeName: "",
      maxRepliesPerSweep: 2,
    });
    await writeJsonWithBackup(path.join(sandboxDir, "analytics_ledger.json"), []);

    const restoreRes = await importStudioBackupSnapshotDirect({
      ...snap,
      schemaVersion: 3,
    });
    assert.strictEqual(restoreRes.shopAutoReplyRestored, true, "Must report shopAutoReplyRestored=true");
    assert.strictEqual(restoreRes.analyticsRestored, 4);
    const restoredShop = await readShopAutoReplyConfigDirect();
    assert.strictEqual(restoredShop.storeName, "Nur Sunnah Boutique");
    assert.strictEqual(restoredShop.enabled, true);
    assert.strictEqual(restoredShop.maxRepliesPerSweep, 6);

    console.log("=== [3/5] Verifying HSTS/CSP Headers, Referer CSRF, HTML Escaping, Burst Guard & Write SSRF ===");
    const httpsRes = applySecurityHeaders(new Response("ok"), { isHttps: true });
    assert.ok(
      (httpsRes.headers.get("Strict-Transport-Security") || "").includes("max-age=31536000"),
      "HTTPS responses must include HSTS header",
    );
    assert.ok(
      (httpsRes.headers.get("Content-Security-Policy") || "").includes("frame-ancestors 'self'"),
      "All responses must include CSP frame-ancestors guard",
    );

    const loginHtml = renderStudioLoginHtml('<img src=x onerror="alert(1)">');
    assert.ok(!loginHtml.includes("<img src=x"), "Login error message MUST escape raw HTML tags!");
    assert.ok(loginHtml.includes("&lt;img src=x"), "Escaped entity must be rendered safely");

    // Write-boundary SSRF guard on writeAutopilotConfigDirect
    for (const badHook of [
      "http://127.0.0.1:8787/internal",
      "http://169.254.169.254/latest/meta-data/",
      "http://localhost:3000/hook",
    ]) {
      let blocked = false;
      try {
        await writeAutopilotConfigDirect({ webhookUrl: badHook });
      } catch {
        blocked = true;
      }
      assert.strictEqual(blocked, true, `Unsafe webhookUrl "${badHook}" MUST be rejected at write time!`);
    }

    // Referer CSRF fallback guard when Origin & Sec-Fetch-Site are omitted
    process.env.STUDIO_ACCESS_KEY = "v2-gate-secret-key";
    const sessionCookie = `${STUDIO_SESSION_COOKIE}=${encodeURIComponent(
      await createStudioSessionToken("v2-gate-secret-key"),
    )}`;
    const refererCsrfRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/upload-clip?filename=evil.mp4", {
        method: "POST",
        headers: {
          cookie: sessionCookie,
          referer: "https://evil-phishing.example.org/attack.html",
          "content-type": "video/mp4",
        },
        body: new Uint8Array(128),
      }),
      {},
      {},
    );
    assert.strictEqual(
      refererCsrfRes.status,
      403,
      "Cross-origin Referer mutation without Origin header MUST be blocked with 403!",
    );

    // Public API sliding-window rate limiter check
    const scraperIp = "198.51.100.88";
    resetPublicApiRateLimit(scraperIp);
    for (let i = 0; i < 180; i++) {
      const rl = checkPublicApiRateLimit(scraperIp, "api");
      assert.strictEqual(rl.allowed, true);
    }
    const rateBlockedRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/public/videos", {
        headers: { "x-forwarded-for": scraperIp },
      }),
      {},
      {},
    );
    assert.strictEqual(rateBlockedRes.status, 429, "181st public API hit within 60s must return 429");
    assert.ok(Number(rateBlockedRes.headers.get("retry-after")) > 0, "429 must include Retry-After header");
    resetPublicApiRateLimit(scraperIp);

    console.log("=== [4/5] Verifying Zero-Leak HEAD/Range Streaming, AbortSignal & <1ms SEO Cache ===");
    const streamJobId = "job_stream_seo_1";
    const mp4Bytes = Buffer.alloc(65536, 0x55); // 64 KB
    const thumbBytes = Buffer.alloc(4096, 0xff); // 4 KB
    await fs.writeFile(path.join(sandboxDir, `${streamJobId}.mp4`), mp4Bytes);
    await fs.writeFile(path.join(sandboxDir, `${streamJobId}_thumbnail.jpg`), thumbBytes);

    await mutateStudioJobs(async ({ jobs, save }) => {
      jobs.push({
        id: streamJobId,
        title: "[Коран 2:255] Аят ал-Курси — Пълна защита",
        status: "completed",
        createdAt: Date.now(),
        completedAt: Date.now(),
        tiktokPublished: true,
        data: {
          arabic: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ",
          bulgarian: "Аллах! Няма друг бог освен Него.",
        },
      });
      await save(jobs, { reason: "seed_stream_job" });
    });

    // HEAD /api/thumbnail/:id fast-path + security headers
    const headThumbRes = await serverEntry.fetch(
      new Request(`https://nur.studio/api/thumbnail/${streamJobId}`, { method: "HEAD" }),
      {},
      {},
    );
    assert.strictEqual(headThumbRes.status, 200);
    assert.strictEqual(headThumbRes.headers.get("content-length"), "4096");
    assert.strictEqual(headThumbRes.headers.get("x-content-type-options"), "nosniff");
    assert.strictEqual((await headThumbRes.arrayBuffer()).byteLength, 0, "HEAD thumbnail must have empty body");

    // HEAD /api/download/:id with Range
    const headRangeRes = await serverEntry.fetch(
      new Request(`https://nur.studio/api/download/${streamJobId}`, {
        method: "HEAD",
        headers: { Range: "bytes=0-1023" },
      }),
      {},
      {},
    );
    assert.strictEqual(headRangeRes.status, 206);
    assert.strictEqual(headRangeRes.headers.get("content-length"), "1024");
    assert.strictEqual(headRangeRes.headers.get("x-frame-options"), "SAMEORIGIN");
    assert.strictEqual((await headRangeRes.arrayBuffer()).byteLength, 0, "HEAD download must have empty body");

    // GET /api/download/:id Range + mid-stream AbortController teardown
    const dlAbort = new AbortController();
    const getRangeRes = await serverEntry.fetch(
      new Request(`https://nur.studio/api/download/${streamJobId}?inline=1`, {
        headers: { Range: "bytes=0-32767" },
        signal: dlAbort.signal,
      }),
      {},
      {},
    );
    assert.strictEqual(getRangeRes.status, 206);
    const reader = getRangeRes.body!.getReader();
    const firstSlice = await reader.read();
    assert.ok(firstSlice.value && firstSlice.value.byteLength > 0);
    dlAbort.abort();
    await reader.cancel().catch(() => {});

    // Sitemap ETag & 304 Not Modified + security headers
    const sitemapRes1 = await serverEntry.fetch(new Request("https://nur.studio/sitemap.xml"), {}, {});
    assert.strictEqual(sitemapRes1.status, 200);
    assert.strictEqual(sitemapRes1.headers.get("x-content-type-options"), "nosniff");
    const sitemapEtag = sitemapRes1.headers.get("etag");
    assert.ok(sitemapEtag && sitemapEtag.startsWith('W/"sitemap-'), "Sitemap must emit ETag");
    const sitemap304 = await serverEntry.fetch(
      new Request("https://nur.studio/sitemap.xml", {
        headers: { "If-None-Match": sitemapEtag! },
      }),
      {},
      {},
    );
    assert.strictEqual(sitemap304.status, 304, "Conditional GET on /sitemap.xml must return 304");

    // SEO cache hit + instant SSE invalidation when new job arrives
    invalidatePublicSeoVideosCache();
    const seoFirst = await listPublicSeoVideosDirect();
    const seoCached = await listPublicSeoVideosDirect();
    assert.strictEqual(seoFirst.length, 1);
    assert.strictEqual(seoCached, seoFirst, "Repeat read must return exact in-memory cached array reference");

    await mutateStudioJobs(async ({ jobs, save }) => {
      jobs.push({
        id: "job_stream_seo_2",
        title: "[Коран 94:5] С всяка трудност идва улеснение",
        status: "completed",
        createdAt: Date.now() + 10,
        completedAt: Date.now() + 10,
        tiktokPublished: true,
      });
      await save(jobs, { reason: "add_second_seo_video" });
    });
    const seoAfterMutation = await listPublicSeoVideosDirect();
    assert.strictEqual(
      seoAfterMutation.length,
      2,
      "jobs:changed SSE event MUST immediately invalidate SEO cache!",
    );

    console.log("=== [5/5] Verifying Orphaned product_uploads Hygiene, Queue Promotion & Cloud Health Check ===");
    const uploadsDir = path.join(sandboxDir, "product_uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    const activeClipPath = path.join(uploadsDir, "prod_active_clip.mp4");
    const orphanClipPath = path.join(uploadsDir, "prod_orphan_old.mp4");
    const orphanStemPath = path.join(sandboxDir, "job_evicted_999_audio.mp3");

    await fs.writeFile(activeClipPath, Buffer.alloc(16384, 0x11));
    await fs.writeFile(orphanClipPath, Buffer.alloc(32768, 0x22));
    await fs.writeFile(orphanStemPath, Buffer.alloc(8192, 0x33));

    const twoDaysAgoSec = Math.floor((Date.now() - 48 * 60 * 60 * 1000) / 1000);
    await fs.utimes(activeClipPath, twoDaysAgoSec, twoDaysAgoSec);
    await fs.utimes(orphanClipPath, twoDaysAgoSec, twoDaysAgoSec);
    await fs.utimes(orphanStemPath, twoDaysAgoSec, twoDaysAgoSec);

    await mutateStudioJobs(async ({ jobs, save }) => {
      jobs.unshift(
        {
          id: "job_queued_first",
          title: "Първа чакаща задача",
          status: "queued",
          createdAt: Date.now() + 100,
          data: { localBackgroundVideoPath: activeClipPath },
        },
        {
          id: "job_queued_urgent",
          title: "Спешна задача за Приоритет #1",
          status: "queued",
          createdAt: Date.now() + 50,
          data: { bulgarian: "Тест" },
        },
      );
      await save(jobs, { reason: "seed_queued_jobs" });
    });

    const hygiene = await runAutoDiskHygieneDirect(7);
    assert.strictEqual(hygiene.removedOrphanedUploads, 1, "Must remove 1 orphaned product_uploads clip");
    assert.strictEqual(hygiene.removedOrphanedStems, 1, "Must remove 1 orphaned audio stem");

    const activeClipExists = await fs
      .stat(activeClipPath)
      .then(() => true)
      .catch(() => false);
    const orphanClipExists = await fs
      .stat(orphanClipPath)
      .then(() => true)
      .catch(() => false);
    assert.strictEqual(activeClipExists, true, "Clip referenced by queued job MUST NOT be deleted!");
    assert.strictEqual(orphanClipExists, false, "Unreferenced old product_uploads clip MUST be deleted!");

    const promoRes = await promoteServerRenderJobDirect("job_queued_urgent");
    assert.strictEqual(promoRes.promoted, true);
    assert.strictEqual(promoRes.queuePosition, 1);

    const listedJobs = await listServerRenderJobsDirect();
    assert.strictEqual(
      listedJobs[0]?.id,
      "job_queued_urgent",
      "Promoted job must move to the very front of jobs list & render queue!",
    );

    const sysHealth = await getStudioSystemHealthDirect();
    assert.ok(
      sysHealth.checks.some((c) => c.id === "cloud_db_sync"),
      "System health report must include cloud_db_sync preflight check",
    );

    console.log("✅ ALL 5/5 FULL-STACK V2 VERIFICATION SUITES PASSED (100%)!");
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevDataDir === undefined) delete process.env.NUR_STUDIO_DATA_DIR;
    else process.env.NUR_STUDIO_DATA_DIR = prevDataDir;
    if (prevAccessKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
    else process.env.STUDIO_ACCESS_KEY = prevAccessKey;
    if (prevSupaUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = prevSupaUrl;
    if (prevSupaKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevSupaKey;
    await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
  }
}

runFullStackV2Verification()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Full-stack V2 verification failed:", err);
    process.exit(1);
  });
