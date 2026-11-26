/**
 * End-to-End Verification for 100% FREE Poly Haven CC0 + Blender 4.2 Cycles + Free .GLB Uploader
 *
 * Run with: npx tsx src/lib/__tests__/verify-polyhaven-free-3d.test.ts
 */

import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import {
  POLYHAVEN_CURATED_ALL,
  POLYHAVEN_CURATED_HDRIS,
  POLYHAVEN_CURATED_MODELS,
  POLYHAVEN_CURATED_TEXTURES,
  isPolyHavenAssetHalal,
  pickHdriIdForPalette,
} from "../polyhaven-cc0-catalog";
import {
  downloadPolyHavenAssetDirect,
  getPolyHavenPackForBlenderDirect,
  searchPolyHavenHalalCatalogDirect,
  uploadCustomGlbAssetDirect,
} from "../polyhaven-cc0.functions";
import { deleteMeshyAssetDirect, getAvailableMeshyGlbMapDirect } from "../meshy-3d.functions";

async function run() {
  console.log("=== 1. Verifying Curated Poly Haven CC0 Catalog & Salafi Halal Guardrails ===");
  assert.equal(POLYHAVEN_CURATED_HDRIS.length, 6, "Expected 6 curated HDRIs");
  assert.equal(POLYHAVEN_CURATED_TEXTURES.length, 6, "Expected 6 curated 2K PBR textures");
  assert.equal(POLYHAVEN_CURATED_MODELS.length, 10, "Expected 10 curated Halal 3D models");

  for (const item of POLYHAVEN_CURATED_ALL) {
    assert.ok(
      isPolyHavenAssetHalal(item.id, item.labelEn),
      `Curated asset "${item.id}" must pass strict Salafi Halal filter`,
    );
  }

  for (const pal of ["midnight_sapphire", "emerald_royal", "desert_amber", "parchment_scholar", "obsidian_glow"]) {
    const hdriId = pickHdriIdForPalette(pal);
    assert.ok(
      POLYHAVEN_CURATED_HDRIS.some((h) => h.id === hdriId),
      `Palette ${pal} mapped to unknown HDRI ${hdriId}`,
    );
  }

  // Negative Halal tests — MUST be rejected
  const bannedSamples = [
    ["marble_bust_01", "Marble Bust 01", ["statue"]],
    ["wine_bottle_01", "Red Wine Bottle", ["alcohol", "bar"]],
    ["electric_guitar_01", "Acoustic Guitar", ["music"]],
    ["cathedral_interior", "Old Church Cathedral", ["indoor"]],
    ["wooden_horse_toy", "Carved Horse Figurine", ["animal"]],
    ["human_skull_01", "Human Skull", ["anatomy"]],
    ["boombox", "Retro Boombox Speaker", ["electronics"]],
  ] as const;

  for (const [id, name, cats] of bannedSamples) {
    assert.equal(
      isPolyHavenAssetHalal(id, name, [...cats]),
      false,
      `Expected Halal filter to block "${id}" (${name})`,
    );
  }

  // Positive Halal tests — MUST be accepted
  const safeSamples = [
    ["Lantern_01", "Antique Brass Lantern", ["props", "lighting"]],
    ["sandstone_blocks_05", "Sandstone Blocks 05", ["wall", "stone"]],
    ["rogland_clear_night", "Rogland Clear Night", ["skies", "night"]],
    ["decorative_book_set_01", "Decorative Book Set 01", ["books"]],
    ["namaqualand_boulder_02", "Namaqualand Boulder 02", ["rocks", "nature"]],
  ] as const;

  for (const [id, name, cats] of safeSamples) {
    assert.equal(
      isPolyHavenAssetHalal(id, name, [...cats]),
      true,
      `Expected Halal filter to allow "${id}" (${name})`,
    );
  }
  console.log("  PASS: Curated catalog + Halal filter verified!");

  console.log("=== 2. Verifying Live Poly Haven CC0 Halal Search (Zero API Key) ===");
  const searchModels = await searchPolyHavenHalalCatalogDirect({
    type: "models",
    query: "lantern",
    limit: 10,
  });
  assert.ok(searchModels.length >= 1, "Live search for 'lantern' should return at least Lantern_01");
  assert.ok(
    searchModels.some((m) => m.id === "Lantern_01"),
    "Live search for 'lantern' should include Lantern_01",
  );
  for (const m of searchModels) {
    assert.ok(isPolyHavenAssetHalal(m.id, m.name, m.categories), `Returned unsafe search item: ${m.id}`);
  }
  console.log(`  PASS: Live search returned ${searchModels.length} Halal CC0 models (includes Lantern_01)!`);

  console.log("=== 3. Verifying Real Poly Haven CC0 Download & Permanent Disk Cache ($0) ===");
  // Download 1 real HDRI (1k for fast CI test), 1 real PBR texture set (1k), and 1 real 3D GLTF model (1k)
  const [hdriRec, texRec, modelRec] = await Promise.all([
    downloadPolyHavenAssetDirect({ id: "rogland_clear_night", type: "hdris", resolution: "1k" }),
    downloadPolyHavenAssetDirect({ id: "marble_01", type: "textures", resolution: "1k", slot: "floor" }),
    downloadPolyHavenAssetDirect({ id: "Lantern_01", type: "models", resolution: "1k", slot: "brass_islamic_lantern" }),
  ]);

  assert.ok(hdriRec.sizeBytes > 10_000, "HDRI file should be > 10KB");
  await fs.access(hdriRec.localPath);

  assert.ok(texRec.textureMaps?.diff, "Marble PBR texture should have Diffuse map");
  assert.ok(texRec.textureMaps?.nor_gl, "Marble PBR texture should have Normal OpenGL map");
  assert.ok(texRec.textureMaps?.rough, "Marble PBR texture should have Roughness map");
  await fs.access(texRec.textureMaps!.diff!);
  await fs.access(texRec.textureMaps!.nor_gl!);

  assert.ok(modelRec.localPath.endsWith(".gltf"), "Poly Haven model should save .gltf file");
  await fs.access(modelRec.localPath);
  const modelFiles = await fs.readdir(path.dirname(modelRec.localPath));
  assert.ok(
    modelFiles.some((f) => f.endsWith(".bin")),
    `Expected .bin buffer beside .gltf, found: ${modelFiles.join(", ")}`,
  );

  // Verify Blender pack assembler picks them all up automatically!
  const pack = await getPolyHavenPackForBlenderDirect("midnight_sapphire", {
    autoDownloadIfMissing: false,
  });
  assert.equal(pack.hdriId, "rogland_clear_night");
  assert.ok(pack.hdriPath && pack.hdriPath.endsWith(".hdr"), "Pack should include cached .hdr path");
  assert.ok(pack.textures.floor?.diff, "Pack should map marble_01 into textures.floor");
  assert.ok(pack.models.brass_islamic_lantern?.endsWith(".gltf"), "Pack should map Lantern_01 into models.brass_islamic_lantern");
  console.log(
    `  PASS: Downloaded & cached HDRI (${Math.round(hdriRec.sizeBytes / 1024)}KB), Marble PBR (${Math.round(texRec.sizeBytes / 1024)}KB), Lantern GLTF (${Math.round(modelRec.sizeBytes / 1024)}KB)!`,
  );

  console.log("=== 4. Verifying 1-Click Free .GLB Uploader + Magic Header Guard ===");
  // Reject non-GLB garbage
  let rejectedInvalid = false;
  try {
    await uploadCustomGlbAssetDirect({
      fileName: "fake.glb",
      base64Data: Buffer.alloc(4096, 0x41).toString("base64"),
      label: "Fake Test",
    });
  } catch (err: any) {
    rejectedInvalid = String(err?.message || "").includes("glTF");
  }
  assert.ok(rejectedInvalid, "Uploader MUST reject files lacking binary 'glTF' header");

  // Accept valid binary glTF 2.0 header ("glTF" + version 2 + length)
  const validGlb = Buffer.alloc(4096, 0);
  validGlb.write("glTF", 0, "ascii");
  validGlb.writeUInt32LE(2, 4);
  validGlb.writeUInt32LE(validGlb.length, 8);

  const testAssetId = "verify_test_upload";
  try {
    const uploaded = await uploadCustomGlbAssetDirect({
      fileName: `${testAssetId}.glb`,
      base64Data: `data:model/gltf-binary;base64,${validGlb.toString("base64")}`,
      label: "Synthetic Verify GLB",
    });
    assert.equal(uploaded.id, testAssetId);
    assert.equal(uploaded.glbSizeBytes, 4096);

    const glbMap = await getAvailableMeshyGlbMapDirect();
    assert.equal(glbMap[testAssetId], uploaded.glbLocalPath, "Uploaded GLB must be auto-discovered by Blender bridge");
  } finally {
    // Clean up synthetic test upload so real cache stays spotless
    await deleteMeshyAssetDirect(testAssetId);
  }
  console.log("  PASS: Free .GLB uploader validated & cleaned up cleanly!");

  console.log("\n✅ ALL POLY HAVEN CC0 + FREE GLB UPLOADER VERIFICATIONS PASSED!");
}

run().catch((err) => {
  console.error("❌ VERIFICATION FAILED:", err);
  process.exit(1);
});
