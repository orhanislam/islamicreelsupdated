import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  buildGoogleFlowRenderPayload,
  buildGoogleFlowScenesFromScript,
  estimateGoogleFlowCredits,
  formatAllGoogleFlowPromptsText,
  sortFlowFilesNaturally,
  type GoogleFlowSceneSlot,
} from "../google-flow-workflow";
import { resolveRequestedVisualModeEarly } from "../render.functions";
import { isBackgroundUrlOrMetadataHaram } from "../render-analyzer";
import {
  STUDIO_SESSION_COOKIE,
  autopilotConfigUpdateSchema,
  createStudioSessionToken,
} from "../api-security";
import { runAutoDiskHygieneDirect } from "../studio-health.functions";
import serverEntry from "../../server";

async function main() {
  console.log("=== [1/4] Verifying Google Flow scene & Salafi Halal prompt builder ===");
  const sampleScript =
    "Когато сърцето ти натежи от тревоги, спомни си, че Аллах е близо и чува всяко тихо дуа в нощта. " +
    "Търпението в трудния момент носи светлина и спокойствие. " +
    "А за търпеливите е подготвен вечният Рай с бистри реки и мир.";

  const scenes = buildGoogleFlowScenesFromScript({
    script: sampleScript,
    title: "Упование в Аллах",
    totalDurationSec: 24,
    styleId: "islamic_cinema_realism",
    halalMode: "faceless_rear_silhouette",
    targetClipSec: 8,
  });

  assert.ok(scenes.length >= 2 && scenes.length <= 5, `Expected 2-5 merged ~8s scenes, got ${scenes.length}`);
  for (const sc of scenes) {
    assert.strictEqual(sc.symbolicOnly, true, "Sacred title/text mentioning Allah must force 100% character-free symbolicOnly");
    assert.ok(sc.promptEn.includes("9:16"), "Prompt must request vertical 9:16 video");
    assert.ok(/NO music/i.test(sc.promptEn), "Prompt must forbid background music");
    assert.ok(/NO animals/i.test(sc.promptEn), "Prompt must forbid animals/birds");
    assert.ok(/NO watermarks/i.test(sc.promptEn), "Prompt must forbid watermarks");
  }

  const credits = estimateGoogleFlowCredits(4);
  assert.deepStrictEqual(credits, {
    veoLiteProCredits: 40,
    veoLiteUltraCredits: 20,
    omniFlash720pCredits: 96,
  });

  const formattedAll = formatAllGoogleFlowPromptsText(scenes, "Упование в Аллах");
  assert.ok(formattedAll.includes("GOOGLE FLOW SALAFI HALAL STORYBOARD"));
  assert.ok(formattedAll.includes("СЦЕНА 1"));

  const sorted = sortFlowFilesNaturally([
    { name: "flow_10.mp4" },
    { name: "flow_2.mp4" },
    { name: "flow_1.mp4" },
  ]);
  assert.deepStrictEqual(
    sorted.map((f) => f.name),
    ["flow_1.mp4", "flow_2.mp4", "flow_10.mp4"],
  );
  console.log("✅ [1/4] Prompt builder, credit estimator & natural sorting passed.");

  console.log("=== [2/4] Verifying Google Flow render payload mapping ===");
  const emptySlots: GoogleFlowSceneSlot[] = scenes.map((s) => ({ ...s, uploadedClip: null }));
  assert.strictEqual(buildGoogleFlowRenderPayload(emptySlots, 24), null);

  // Single uploaded full-length clip
  const singleSlots: GoogleFlowSceneSlot[] = emptySlots.map((s, idx) =>
    idx === 0
      ? {
          ...s,
          uploadedClip: {
            url: "/api/studio/media/media_1001_single.mp4",
            fileName: "flow_full.mp4",
            sizeBytes: 12_000_000,
            mimeType: "video/mp4",
            durationSec: 24,
          },
        }
      : s,
  );
  const singlePayload = buildGoogleFlowRenderPayload(singleSlots, 24);
  assert.ok(singlePayload);
  assert.strictEqual(singlePayload.singleFullClip, true);
  assert.strictEqual(singlePayload.backgroundVideoUrl, "/api/studio/media/media_1001_single.mp4");
  assert.strictEqual(singlePayload.bRollSegments.length, 1);

  // Multi-clip partial upload (must cycle ONLY uploaded Flow clips, never stock)
  const multiSlots: GoogleFlowSceneSlot[] = emptySlots.map((s, idx) =>
    idx < 2
      ? {
          ...s,
          uploadedClip: {
            url: `/api/studio/media/media_1002_clip${idx + 1}.mp4`,
            fileName: `clip_${idx + 1}.mp4`,
            sizeBytes: 6_000_000,
            mimeType: "video/mp4",
            durationSec: 8,
          },
        }
      : s,
  );
  const multiPayload = buildGoogleFlowRenderPayload(multiSlots, 24);
  assert.ok(multiPayload);
  assert.strictEqual(multiPayload.singleFullClip, false);
  assert.strictEqual(multiPayload.uploadedCount, 2);
  assert.strictEqual(multiPayload.bRollSegments.length, emptySlots.length);
  assert.ok(
    multiPayload.bRollSegments.every((seg) => seg.url.startsWith("/api/studio/media/media_1002_clip")),
    "Every scene segment must reference only uploaded Google Flow clips",
  );
  console.log("✅ [2/4] Single-clip and multi-clip payload mapping passed.");

  console.log("=== [3/4] Verifying visualMode resolution, schema & render-analyzer trust ===");
  const resolvedMode = await resolveRequestedVisualModeEarly({ visualMode: "google_flow_clips" });
  assert.strictEqual(resolvedMode, "google_flow_clips");
  assert.strictEqual(autopilotConfigUpdateSchema.safeParse({ visualMode: "google_flow_clips" }).success, true);
  const haramCheck = isBackgroundUrlOrMetadataHaram("/api/studio/media/media_1799999999_flow01.mp4");
  assert.strictEqual(haramCheck.isHaram, false);
  console.log("✅ [3/4] visualMode & render-analyzer checks passed.");

  console.log("=== [4/4] Verifying MP4 streaming upload & bRollSegments disk-hygiene protection ===");
  const sandboxDir = await fs.mkdtemp(path.join(os.tmpdir(), "nur_google_flow_test_"));
  const prevDataDir = process.env.NUR_STUDIO_DATA_DIR;
  const prevAccessKey = process.env.STUDIO_ACCESS_KEY;
  const prevNodeEnv = process.env.NODE_ENV;
  try {
    process.env.NUR_STUDIO_DATA_DIR = sandboxDir;
    process.env.STUDIO_ACCESS_KEY = "google-flow-test-secret";
    process.env.NODE_ENV = "test";

    const cookie = `${STUDIO_SESSION_COOKIE}=${encodeURIComponent(
      await createStudioSessionToken("google-flow-test-secret"),
    )}`;

    // Minimal valid ISO-BMFF MP4 magic header (`ftypisom`)
    const fakeMp4 = new Uint8Array(512);
    fakeMp4.set([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d], 0);
    const upRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/upload-media?kind=video&filename=flow_scene_1.mp4", {
        method: "POST",
        headers: {
          cookie,
          origin: "https://nur.studio",
          "content-type": "video/mp4",
        },
        body: fakeMp4,
      }),
      {},
      {},
    );
    assert.strictEqual(upRes.status, 200, "Valid MP4 Google Flow clip upload must return 200");
    const upJson = (await upRes.json()) as { ok: boolean; mediaId: string; url: string };
    assert.strictEqual(upJson.ok, true);
    assert.ok(upJson.url.startsWith("/api/studio/media/media_"));

    // Verify HTTP Range (206 Partial Content) streaming on /api/studio/media/ (required by iOS Safari <video>)
    const rangeRes = await serverEntry.fetch(
      new Request(`https://nur.studio${upJson.url}`, {
        method: "GET",
        headers: {
          cookie,
          range: "bytes=0-15",
        },
      }),
      {},
      {},
    );
    assert.strictEqual(rangeRes.status, 206, "/api/studio/media/ must support HTTP 206 Partial Content for Safari");
    assert.strictEqual(rangeRes.headers.get("accept-ranges"), "bytes");
    assert.strictEqual(rangeRes.headers.get("content-range"), "bytes 0-15/512");
    const rangeChunk = new Uint8Array(await rangeRes.arrayBuffer());
    assert.strictEqual(rangeChunk.byteLength, 16);

    // Verify extensionless MP4 upload infers `.mp4` from magic bytes (never `.bin`)
    const extlessRes = await serverEntry.fetch(
      new Request("https://nur.studio/api/studio/upload-media?kind=video&filename=flow_clip_no_ext", {
        method: "POST",
        headers: {
          cookie,
          origin: "https://nur.studio",
          "content-type": "video/mp4",
        },
        body: fakeMp4,
      }),
      {},
      {},
    );
    assert.strictEqual(extlessRes.status, 200);
    const extlessJson = (await extlessRes.json()) as { ok: boolean; mediaId: string };
    assert.ok(extlessJson.mediaId.endsWith(".mp4"), `Expected .mp4 inferred extension, got ${extlessJson.mediaId}`);

    // Verify spoofed loopback proxy headers cannot bypass rate limiting on non-loopback requests
    const { getClientIpFromRequest } = await import("../api-security");
    const spoofedReq = new Request("https://nur.studio/api/studio-auth", {
      headers: {
        "cf-connecting-ip": "127.0.0.1",
        "x-forwarded-for": "127.0.0.1, 203.0.113.77",
      },
    });
    assert.strictEqual(
      getClientIpFromRequest(spoofedReq),
      "203.0.113.77",
      "Unverified CF-Connecting-IP without CF-Ray must be ignored and rightmost XFF hop used",
    );
    const spoofedLoopbackOnly = new Request("https://nur.studio/api/studio-auth", {
      headers: { "x-forwarded-for": "127.0.0.1" },
    });
    assert.strictEqual(
      getClientIpFromRequest(spoofedLoopbackOnly),
      "spoofed-loopback",
      "Spoofed 127.0.0.1 on public URL must never map to rate-limit-exempt loopback",
    );

    // Create a queued job referencing this uploaded clip ONLY inside bRollSegments
    await fs.writeFile(
      path.join(sandboxDir, "jobs.json"),
      JSON.stringify([
        {
          id: "job_flow_guard_1",
          status: "queued",
          title: "Flow Guard Test",
          createdAt: Date.now(),
          data: {
            visualMode: "google_flow_clips",
            bRollSegments: [{ url: upJson.url, start: 0, end: 8, duration: 8 }],
          },
        },
      ]),
    );

    const diskFile = path.join(sandboxDir, "studio_media_uploads", upJson.mediaId);
    const oldSec = Math.floor((Date.now() - 48 * 60 * 60 * 1000) / 1000);
    await fs.utimes(diskFile, oldSec, oldSec);

    await runAutoDiskHygieneDirect(7);
    const stillExists = await fs
      .access(diskFile)
      .then(() => true)
      .catch(() => false);
    assert.strictEqual(
      stillExists,
      true,
      "Disk hygiene MUST preserve uploaded Google Flow clips referenced by queued job bRollSegments!",
    );
    console.log("✅ [4/4] MP4 upload, Range 206, extension inference, IP-spoof guard & hygiene passed.");
  } finally {
    if (prevDataDir === undefined) delete process.env.NUR_STUDIO_DATA_DIR;
    else process.env.NUR_STUDIO_DATA_DIR = prevDataDir;
    if (prevAccessKey === undefined) delete process.env.STUDIO_ACCESS_KEY;
    else process.env.STUDIO_ACCESS_KEY = prevAccessKey;
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevNodeEnv;
    await fs.rm(sandboxDir, { recursive: true, force: true }).catch(() => {});
  }

  console.log("🎉 ALL 4/4 GOOGLE FLOW WORKFLOW TESTS PASSED!");
}

main().catch((err) => {
  console.error("❌ Google Flow workflow test failed:", err);
  process.exit(1);
});
