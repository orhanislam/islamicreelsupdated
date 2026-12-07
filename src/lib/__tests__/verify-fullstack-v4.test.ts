import assert from "node:assert";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  createStudioSessionToken,
  decryptStudioSecretAtRest,
  detectMediaMagicBytes,
  encryptStudioSecretAtRest,
  isEncryptedSecretEnvelope,
  STUDIO_SESSION_COOKIE,
} from "../api-security";
import { triggerMakeWebhookDirect } from "../make.functions";
import {
  deleteMeshyAssetDirect,
  getMeshyConfigStatusDirect,
  readMeshyRegistryDirect,
  saveMeshyConfigDirect,
  upsertMeshyRegistryRecordDirect,
} from "../meshy-3d.functions";
import {
  deleteOpenHiggsfieldItemDirect,
  listOpenHiggsfieldGalleryDirect,
  replaceOpenHiggsfieldGalleryDirect,
  saveOpenHiggsfieldConfigDirect,
} from "../open-higgsfield.functions";
import { registerUploadedGlbBufferDirect } from "../polyhaven-cc0.functions";
import { getCachedHalalStatus, setCachedHalalStatus } from "../pexels.functions";
import { saveDirectTikTokCookiesDirect } from "../autopilot.functions";
import { inspectTikTokCookiesHealth } from "../fortress-guards";
import {
  exportStudioBackupSnapshotDirect,
  importStudioBackupSnapshotDirect,
} from "../studio-backup.functions";
import { runAutoDiskHygieneDirect } from "../studio-health.functions";
import { subscribeStudioEvents, type StudioRealtimeEvent } from "../studio-events";
import serverEntry from "../../server";

async function runFullStackV4Verification() {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevDataDir = process.env.NUR_STUDIO_DATA_DIR;
  const prevAccessKey = process.env.STUDIO_ACCESS_KEY;
  const prevSecretSalt = process.env.STUDIO_SECRET_SALT;

  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_fullstack_v4_"));
  process.env.NODE_ENV = "test";
  process.env.NUR_STUDIO_DATA_DIR = sandboxDir;
  process.env.STUDIO_SECRET_SALT = "v4-enterprise-vault-salt-2026";
  delete process.env.STUDIO_ACCESS_KEY;

  try {
    console.log("=== [1/4] Verifying AES-256-GCM Vault, SSRF Guards, Secret Masking & Path Traversal ===");

    // 1A. AES-256-GCM Secret Vault round-trip + tamper detection + plaintext backward-compat
    const secretPlain = "# Netscape HTTP Cookie File\n.tiktok.com\tTRUE\t/\tTRUE\t1999999999\tsessionid\tsuper_secret_token_999\n";
    const encrypted = await encryptStudioSecretAtRest(secretPlain);
    assert.ok(isEncryptedSecretEnvelope(encrypted), "Encrypted payload MUST start with ENCv1:");
    assert.ok(!encrypted.includes("super_secret_token_999"), "Ciphertext MUST NOT leak raw secret");
    const decrypted = await decryptStudioSecretAtRest(encrypted);
    assert.strictEqual(decrypted, secretPlain, "AES-256-GCM decryption must match exact plaintext");
    assert.strictEqual(
      await decryptStudioSecretAtRest("legacy_plaintext_value"),
      "legacy_plaintext_value",
      "Plaintext legacy values must pass through transparently",
    );

    let gcmTamperBlocked = false;
    try {
      const flipped = encrypted.slice(0, -4) + (encrypted.endsWith("aaaa") ? "bbbb" : "aaaa");
      await decryptStudioSecretAtRest(flipped);
    } catch {
      gcmTamperBlocked = true;
    }
    assert.strictEqual(gcmTamperBlocked, true, "Tampered AES-256-GCM ciphertext MUST throw authTag error");

    // 1B. Encrypted TikTok Cookies persistence & session expiry health inspection
    const futureExp = Math.floor(Date.now() / 1000) + 25 * 86400;
    const jsonCookieExport = JSON.stringify([
      {
        domain: ".tiktok.com",
        path: "/",
        secure: true,
        expirationDate: futureExp,
        name: "sessionid",
        value: "valid_tiktok_session_1234567890",
      },
    ]);
    const cookieSaveRes = await saveDirectTikTokCookiesDirect(jsonCookieExport);
    assert.strictEqual(cookieSaveRes.ok, true);
    assert.strictEqual(cookieSaveRes.encryptedAtRest, true);

    const onDiskEnc = await fs.readFile(path.join(sandboxDir, "tiktok_cookies.enc"), "utf-8");
    assert.ok(onDiskEnc.startsWith("ENCv1:"), "tiktok_cookies.enc on disk MUST be AES-256-GCM encrypted");
    const cookieHealth = await inspectTikTokCookiesHealth();
    assert.strictEqual(cookieHealth.exists, true);
    assert.strictEqual(cookieHealth.validSessionFound, true);
    assert.ok((cookieHealth.daysUntilExpiry ?? 0) > 20, "Must parse decrypted session expiry accurately");

    // 1C. SSRF blocking on Make.com & Open-Higgsfield custom Base URL
    const validTinyPng = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64",
    );
    const validPngDataUrl = `data:image/png;base64,${validTinyPng.toString("base64")}`;

    for (const ssrfTarget of [
      "http://127.0.0.1:8787/api/cookies",
      "http://169.254.169.254/latest/meta-data/",
      "http://localhost:3000/internal",
    ]) {
      let makeBlocked = false;
      try {
        await triggerMakeWebhookDirect(
          { title: "SSRF Test", slides: [validPngDataUrl], webhookUrl: ssrfTarget },
          { skipDnsLookup: true },
        );
      } catch (e: any) {
        if (String(e?.message || "").includes("SSRF")) makeBlocked = true;
      }
      assert.strictEqual(makeBlocked, true, `Make webhook MUST block SSRF target: ${ssrfTarget}`);

      let hfBlocked = false;
      try {
        await saveOpenHiggsfieldConfigDirect({ apiBaseUrl: ssrfTarget });
      } catch (e: any) {
        if (String(e?.message || "").includes("SSRF")) hfBlocked = true;
      }
      assert.strictEqual(hfBlocked, true, `Higgsfield config MUST block SSRF baseUrl: ${ssrfTarget}`);
    }

    // 1D. Meshy secret masking & round-trip preservation + Path Traversal rejection
    const savedMeshy = await saveMeshyConfigDirect({ apiKey: "msy_live_secret_key_987654321" });
    assert.strictEqual(savedMeshy.configured, true);
    assert.ok(savedMeshy.keyPreview.startsWith("••••"), "Meshy keyPreview MUST use maskSecretKey()");
    assert.ok(savedMeshy.keyPreview.endsWith("4321"), "Meshy keyPreview MUST keep only last 4 chars");
    await saveMeshyConfigDirect({ apiKey: savedMeshy.keyPreview });
    const afterMaskedRoundTrip = await getMeshyConfigStatusDirect();
    assert.strictEqual(afterMaskedRoundTrip.configured, true, "Masked round-trip MUST preserve saved Meshy key");

    let traversalBlocked = false;
    try {
      await deleteMeshyAssetDirect("../outside_secret");
    } catch {
      traversalBlocked = true;
    }
    assert.strictEqual(traversalBlocked, true, "deleteMeshyAssetDirect MUST block ../ path traversal");

    let hfTraversalBlocked = false;
    try {
      await deleteOpenHiggsfieldItemDirect("../../etc/passwd");
    } catch {
      hfTraversalBlocked = true;
    }
    assert.strictEqual(hfTraversalBlocked, true, "deleteOpenHiggsfieldItemDirect MUST block ../ path traversal");

    console.log("=== [2/4] Verifying 100% Sandbox Isolation, Concurrent Locks & SSE Event Bus ===");
    const receivedEvents: StudioRealtimeEvent[] = [];
    const unsub = subscribeStudioEvents((ev) => receivedEvents.push(ev));

    // Fire concurrent Meshy + GLB + Pexels Halal Cache writes
    const validGlbBuf = Buffer.alloc(640, 0);
    validGlbBuf.write("glTF", 0, "ascii");
    validGlbBuf.writeUInt32LE(2, 4);
    validGlbBuf.writeUInt32LE(640, 8);

    await Promise.all([
      ...Array.from({ length: 5 }, (_, i) =>
        upsertMeshyRegistryRecordDirect({
          id: `meshy_concurrent_${i}`,
          label: `Халал Арка #${i}`,
          prompt: "Islamic arch",
          texturePrompt: "Carved sandstone and gold leaf",
          stage: "ready",
          progress: 100,
          createdAt: Date.now() + i,
          updatedAt: Date.now() + i,
        }),
      ),
      registerUploadedGlbBufferDirect({
        fileName: "masjid_lantern.glb",
        buffer: validGlbBuf,
        label: "Фенер в джамия",
      }),
      setCachedHalalStatus("pexels_9991", "HALAL", "Pure nature mountain"),
      setCachedHalalStatus("pexels_9992", "HARAM", "Rejected"),
    ]);

    const meshyList = await readMeshyRegistryDirect();
    assert.strictEqual(
      meshyList.length,
      6,
      "All 5 concurrent Meshy records + 1 GLB upload MUST be preserved without race loss!",
    );
    assert.strictEqual(await getCachedHalalStatus("pexels_9991"), "HALAL");
    assert.strictEqual(await getCachedHalalStatus("pexels_9992"), "HARAM");
    assert.ok(
      await fs
        .stat(path.join(sandboxDir, "halal_verified_videos.json"))
        .then((s) => s.isFile())
        .catch(() => false),
      "halal_verified_videos.json MUST be isolated inside NUR_STUDIO_DATA_DIR",
    );

    // Corrupt meshy_3d_registry.json and verify automatic .bak self-healing!
    await fs.writeFile(path.join(sandboxDir, "meshy_3d_registry.json"), "{broken_json", "utf-8");
    const healedMeshy = await readMeshyRegistryDirect();
    assert.strictEqual(healedMeshy.length, 6, "meshy_3d_registry.json MUST self-heal from .bak!");

    console.log("=== [3/4] Verifying Zero-Base64 HTTP Range Streaming & glTF Magic-Byte Upload ===");
    process.env.STUDIO_ACCESS_KEY = "v4-gate-secret-key";
    const sessionCookie = `${STUDIO_SESSION_COOKIE}=${encodeURIComponent(
      await createStudioSessionToken("v4-gate-secret-key"),
    )}`;

    // 3A. Unit verify glTF magic-byte signature
    assert.strictEqual(detectMediaMagicBytes(new Uint8Array(validGlbBuf.subarray(0, 16)))?.mimeType, "model/gltf-binary");

    // 3B. Stream valid .glb to POST /api/studio/upload-glb -> 200
    const glbStreamRes = await serverEntry.fetch(
      new Request(
        "https://nur.studio/api/studio/upload-glb?filename=minaret_arch.glb&label=%D0%9C%D0%B8%D0%BD%D0%B0%D1%80%D0%B5",
        {
          method: "POST",
          headers: {
            cookie: sessionCookie,
            origin: "https://nur.studio",
            "content-type": "model/gltf-binary",
          },
          body: new Uint8Array(validGlbBuf),
        },
      ),
      {},
      {},
    );
    assert.strictEqual(glbStreamRes.status, 200, "Valid binary glTF stream upload MUST return 200");
    const glbStreamJson = (await glbStreamRes.json()) as any;
    assert.strictEqual(glbStreamJson.ok, true);
    assert.strictEqual(glbStreamJson.id, "minaret_arch");

    // 3C. Spoofed HTML disguised as .glb -> MUST return 415!
    const spoofedGlbRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/upload-glb?filename=evil.glb", {
        method: "POST",
        headers: {
          cookie: sessionCookie,
          origin: "https://nur.studio",
          "content-type": "model/gltf-binary",
        },
        body: new TextEncoder().encode("<!DOCTYPE html><script>evil()</script>"),
      }),
      {},
      {},
    );
    assert.strictEqual(spoofedGlbRes.status, 415, "Spoofed non-glTF payload MUST be blocked with 415");

    // 3D. Open-Higgsfield zero-Base64 gallery & Range/ETag media streaming
    const hfMediaDir = path.join(sandboxDir, "open_higgsfield_media");
    await fs.mkdir(hfMediaDir, { recursive: true });
    const sampleImgBytes = Buffer.alloc(128, 0xab);
    sampleImgBytes.set(validTinyPng, 0);
    const localImgPath = path.join(hfMediaDir, "hf_item_1.png");
    await fs.writeFile(localImgPath, sampleImgBytes);

    await replaceOpenHiggsfieldGalleryDirect([
      {
        id: "hf_item_1",
        requestId: "req_hf_1",
        modelId: "nano-banana-2",
        modelLabel: "Nano Banana 2",
        surface: "image",
        providerUsed: "gemini-fallback",
        originalPrompt: "Islamic courtyard",
        finalHalalPrompt: "Islamic courtyard, faceless architecture",
        negativePrompt: "faces, music",
        isSymbolicOnly: true,
        sacredTriggers: [],
        aspectRatio: "9:16",
        settings: { aspectRatio: "9:16" },
        status: "completed",
        mediaUrls: ["local://hf_item_1.png"],
        localMediaPaths: [localImgPath],
        mimeType: "image/png",
        favorite: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ]);

    const galleryItems = await listOpenHiggsfieldGalleryDirect({ includeDataUrls: false });
    assert.strictEqual(galleryItems.length, 1);
    assert.strictEqual(
      galleryItems[0]?.mediaUrls[0],
      "/api/studio/higgsfield-media/hf_item_1.png",
      "Gallery list MUST return lightweight stream URL instead of multi-MB Base64!",
    );

    // Range request (bytes=0-31 -> 206 Partial Content) + ETag 304 check
    const rangeRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/higgsfield-media/hf_item_1.png", {
        headers: {
          cookie: sessionCookie,
          range: "bytes=0-31",
        },
      }),
      {},
      {},
    );
    assert.strictEqual(rangeRes.status, 206, "Range request MUST return 206 Partial Content");
    assert.strictEqual((await rangeRes.arrayBuffer()).byteLength, 32);
    const hfEtag = rangeRes.headers.get("etag");
    assert.ok(hfEtag, "Streaming endpoint MUST emit ETag");

    const cached304Res = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/higgsfield-media/hf_item_1.png", {
        headers: {
          cookie: sessionCookie,
          "if-none-match": hfEtag!,
        },
      }),
      {},
      {},
    );
    assert.strictEqual(cached304Res.status, 304, "Matching If-None-Match MUST return 304 Not Modified");

    unsub();
    assert.ok(receivedEvents.some((e) => e.type === "meshy:updated"), "Must emit meshy:updated SSE event");
    assert.ok(
      receivedEvents.some((e) => e.type === "higgsfield:updated"),
      "Must emit higgsfield:updated SSE event",
    );

    console.log("=== [4/4] Verifying Backup v4 SHA-256 Round-Trip, /api/health v4.0 & Slide Hygiene ===");
    const snapV4 = await exportStudioBackupSnapshotDirect({
      includeRawSecrets: false,
      schemaVersion: 4,
    });
    assert.strictEqual(snapV4.schemaVersion, 4);
    assert.strictEqual(snapV4.meshyRegistry?.length, 7);
    assert.strictEqual(snapV4.openHiggsfieldGallery?.length, 1);

    // Tamper with meshyRegistry and ensure SHA-256 rejects it
    let v4TamperRejected = false;
    try {
      await importStudioBackupSnapshotDirect({
        ...snapV4,
        meshyRegistry: [{ id: "hacked", label: "Tampered" }],
      });
    } catch (err: any) {
      if (String(err?.message || "").includes("SHA-256")) v4TamperRejected = true;
    }
    assert.strictEqual(v4TamperRejected, true, "Tampered Backup v4 MUST be rejected by SHA-256 check!");

    // Wipe Meshy & Higgsfield, then restore from Backup v4
    await replaceOpenHiggsfieldGalleryDirect([]);
    assert.strictEqual((await listOpenHiggsfieldGalleryDirect({ includeDataUrls: false })).length, 0);
    const v4Restore = await importStudioBackupSnapshotDirect(snapV4);
    assert.strictEqual(v4Restore.integrityVerified, true);
    assert.strictEqual(v4Restore.higgsfieldItemsRestored, 1);
    assert.strictEqual((await listOpenHiggsfieldGalleryDirect({ includeDataUrls: false })).length, 1);

    // Verify /api/public/slide/:filename delivery + >24h disk hygiene cleanup
    const slidesDir = path.join(sandboxDir, "webhook_slides");
    await fs.mkdir(slidesDir, { recursive: true });
    const slidePath = path.join(slidesDir, "slide_170000_ab12_0.png");
    await fs.writeFile(slidePath, validTinyPng);

    const slideRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/public/slide/slide_170000_ab12_0.png"),
      {},
      {},
    );
    assert.strictEqual(slideRes.status, 200, "Public webhook slide endpoint MUST serve PNG cleanly");

    const twoDaysAgoSec = Math.floor((Date.now() - 48 * 3600 * 1000) / 1000);
    await fs.utimes(slidePath, twoDaysAgoSec, twoDaysAgoSec);
    const hyg = await runAutoDiskHygieneDirect(7);
    assert.ok(hyg.removedOrphanedUploads >= 1, "Disk hygiene MUST prune expired >24h webhook_slides");

    // Verify /api/health v4.0 payload
    const healthRes = await serverEntry.fetch(new Request("https://nur.studio/api/health"), {}, {});
    assert.strictEqual(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as any;
    assert.strictEqual(healthJson.version, "4.0.0");
    assert.strictEqual(healthJson.tiktokSession?.configured, true);
    assert.strictEqual(healthJson.tiktokSession?.status, "healthy");

    console.log("✅ ALL 4/4 FULL-STACK V4 VERIFICATION SUITES PASSED (100%)!");
  } finally {
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    if (prevDataDir === undefined) delete process.env.NUR_STUDIO_DATA_DIR;
    else process.env.NUR_STUDIO_DATA_DIR = prevDataDir;
    if (prevAccessKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
    else process.env.STUDIO_ACCESS_KEY = prevAccessKey;
    if (prevSecretSalt === undefined) delete process.env.STUDIO_SECRET_SALT;
    else process.env.STUDIO_SECRET_SALT = prevSecretSalt;
    await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
  }
}

runFullStackV4Verification()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Full-stack V4 verification failed:", err);
    process.exit(1);
  });
