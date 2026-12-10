/**
 * Poly Haven CC0 Free Downloader + Local Permanent Cache + Free .GLB Uploader
 *
 * 100% FREE, ZERO API KEY, CC0 Public Domain:
 *   - Downloads real HDRI skies (.hdr) from https://api.polyhaven.com
 *   - Downloads real 2K photoscanned PBR texture sets (Diffuse + Normal + Roughness + Displacement)
 *   - Downloads real photoscanned Halal 3D models (.gltf + .bin + PBR textures)
 *   - Supports 1-click local .glb upload (e.g. from free app.meshy.ai web UI or Sketchfab CC0)
 *
 * Cached permanently in:
 *   ~/.islamicreels_jobs/polyhaven_cc0_cache/{hdris,textures,models}/
 *   ~/.islamicreels_jobs/meshy_3d_assets/  (for uploaded .glb models)
 *
 * Strictly SSR-safe: all Node.js built-ins are dynamically imported inside server helpers.
 */

import { createServerFn } from "@tanstack/react-start";
import { assertSafeAssetId } from "./api-security";
import { upsertMeshyRegistryRecordDirect } from "./meshy-3d.functions";
import { mutateCollectionJson, readCollectionJson } from "./studio-db";
import { emitStudioEvent } from "./studio-events";
import { getStudioSubdirPath } from "./studio-storage";
import {
  POLYHAVEN_CURATED_ALL,
  POLYHAVEN_CURATED_HDRIS,
  POLYHAVEN_CURATED_MODELS,
  POLYHAVEN_CURATED_TEXTURES,
  getPolyHavenThumbUrl,
  isPolyHavenAssetHalal,
  pickHdriIdForPalette,
  type PolyHavenAssetType,
  type PolyHavenPbrSlot,
} from "./polyhaven-cc0-catalog";
import { MESHY_ISLAMIC_STORY_ASSETS } from "./meshy-3d-catalog";

const POLYHAVEN_API_BASE = "https://api.polyhaven.com";
const POLYHAVEN_HEADERS = {
  "User-Agent": "IslamicReelsStudio/1.0 (+https://islamicreels.studio)",
  Accept: "application/json",
};

export interface PolyHavenCachedRecord {
  id: string;
  type: PolyHavenAssetType;
  label: string;
  slot?: string;
  resolution: string;
  localPath: string;
  /** For PBR textures: individual map paths */
  textureMaps?: {
    diff?: string;
    nor_gl?: string;
    rough?: string;
    disp?: string;
  };
  sizeBytes: number;
  thumbnailUrl: string;
  downloadedAt: number;
}

export interface PolyHavenBlenderPack {
  hdriPath: string | null;
  hdriId: string | null;
  textures: Partial<
    Record<
      PolyHavenPbrSlot,
      {
        id: string;
        diff?: string;
        nor_gl?: string;
        rough?: string;
        disp?: string;
      }
    >
  >;
  models: Record<string, string>;
  allHdris?: Record<string, string>;
}

export interface PolyHavenSearchResult {
  id: string;
  type: PolyHavenAssetType;
  name: string;
  categories: string[];
  downloadCount: number;
  thumbnailUrl: string;
  cached: boolean;
}

// 10-minute in-memory cache of Poly Haven live catalog lists for snappy search
const catalogCache: Partial<Record<PolyHavenAssetType, { fetchedAt: number; data: Record<string, any> }>> = {};

async function getPolyHavenPaths() {
  const path = await import("node:path");
  const fs = (await import("node:fs")).promises;
  const os = await import("node:os");
  const customEnv = (process.env.NUR_POLYHAVEN_CACHE_DIR || "").trim();
  if (customEnv) {
    const expanded = customEnv.startsWith("~/") ? path.join(os.homedir(), customEnv.slice(2)) : customEnv;
    const baseDir = path.resolve(expanded);
    const hdrisDir = path.join(baseDir, "hdris");
    const texturesDir = path.join(baseDir, "textures");
    const modelsDir = path.join(baseDir, "models");
    await Promise.all([
      fs.mkdir(baseDir, { recursive: true }),
      fs.mkdir(hdrisDir, { recursive: true }),
      fs.mkdir(texturesDir, { recursive: true }),
      fs.mkdir(modelsDir, { recursive: true }),
    ]);
    return {
      baseDir,
      hdrisDir,
      texturesDir,
      modelsDir,
      registryPath: path.join(baseDir, "polyhaven_registry.json"),
      registryRelKey: "polyhaven_cc0_cache/polyhaven_registry.json",
      isExternalCacheDir: true,
    };
  }
  const [baseDir, hdrisDir, texturesDir, modelsDir] = await Promise.all([
    getStudioSubdirPath("polyhaven_cc0_cache"),
    getStudioSubdirPath("polyhaven_cc0_cache", "hdris"),
    getStudioSubdirPath("polyhaven_cc0_cache", "textures"),
    getStudioSubdirPath("polyhaven_cc0_cache", "models"),
  ]);
  return {
    baseDir,
    hdrisDir,
    texturesDir,
    modelsDir,
    registryPath: path.join(baseDir, "polyhaven_registry.json"),
    registryRelKey: "polyhaven_cc0_cache/polyhaven_registry.json",
    isExternalCacheDir: false,
  };
}

async function ensurePolyHavenDirs() {
  return getPolyHavenPaths();
}

export async function readPolyHavenRegistryDirect(): Promise<PolyHavenCachedRecord[]> {
  const fs = (await import("node:fs")).promises;
  const { registryRelKey, registryPath, isExternalCacheDir } = await getPolyHavenPaths();
  try {
    const parsed = isExternalCacheDir
      ? JSON.parse(await fs.readFile(registryPath, "utf-8").catch(() => "[]"))
      : await readCollectionJson<PolyHavenCachedRecord[]>(registryRelKey, []);
    if (!Array.isArray(parsed)) return [];
    // Verify each cached entry still exists on disk
    const valid: PolyHavenCachedRecord[] = [];
    for (const rec of parsed) {
      if (!rec?.id || !rec?.localPath) continue;
      const ok = await fs.access(rec.localPath).then(() => true).catch(() => false);
      if (ok) valid.push(rec);
    }
    return valid;
  } catch {
    return [];
  }
}

let polyHavenRegistryLockChain: Promise<void> = Promise.resolve();
async function withPolyHavenRegistryLock<T>(fn: () => Promise<T>): Promise<T> {
  const prev = polyHavenRegistryLockChain;
  let release!: () => void;
  polyHavenRegistryLockChain = new Promise<void>((resolve) => {
    release = resolve;
  });
  await prev.catch(() => {});
  try {
    return await fn();
  } finally {
    release();
  }
}

async function writePolyHavenRegistryDirect(records: PolyHavenCachedRecord[]): Promise<void> {
  const fs = (await import("node:fs")).promises;
  const { registryRelKey, registryPath, isExternalCacheDir } = await ensurePolyHavenDirs();
  const nextArr = Array.isArray(records) ? records : [];
  if (isExternalCacheDir) {
    const tmpPath = `${registryPath}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(nextArr, null, 2), "utf-8");
    await fs.rename(tmpPath, registryPath);
  } else {
    await mutateCollectionJson<PolyHavenCachedRecord[]>(registryRelKey, [], () => ({
      next: nextArr,
      mirrorKey: "polyhaven_registry",
    }));
  }
  emitStudioEvent({
    type: "meshy:updated",
    reason: "polyhaven_updated",
    timestamp: Date.now(),
  });
}

async function fetchWithTimeout(url: string, timeoutMs = 25000, headers?: Record<string, string>): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: headers || POLYHAVEN_HEADERS,
      signal: ctrl.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function downloadFileToDisk(url: string, targetPath: string, timeoutMs = 30000): Promise<number> {
  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");
  await fs.mkdir(path.dirname(targetPath), { recursive: true });

  const existing = await fs.stat(targetPath).catch(() => null);
  if (existing && existing.size > 256) {
    return existing.size;
  }

  const res = await fetchWithTimeout(url, timeoutMs, { "User-Agent": POLYHAVEN_HEADERS["User-Agent"] });
  if (!res.ok) {
    throw new Error(`Poly Haven download failed (${res.status}) for ${url}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 128) {
    throw new Error(`Poly Haven downloaded file too small (${buf.length} bytes)`);
  }
  const tmp = `${targetPath}.part.${Date.now()}`;
  await fs.writeFile(tmp, buf);
  await fs.rename(tmp, targetPath);
  return buf.length;
}

function sanitizeAssetId(raw: string): string {
  const clean = String(raw || "").trim();
  if (!/^[A-Za-z0-9_-]{2,80}$/.test(clean)) {
    throw new Error(`Невалиден Poly Haven ID: "${raw}"`);
  }
  return clean;
}

function pickResolutionEntry<T>(resObj: Record<string, T> | undefined, preferred: string): { res: string; value: T } | null {
  if (!resObj || typeof resObj !== "object") return null;
  const order = [preferred, "2k", "1k", "4k"];
  for (const r of order) {
    if (resObj[r]) return { res: r, value: resObj[r] };
  }
  const firstKey = Object.keys(resObj)[0];
  return firstKey ? { res: firstKey, value: resObj[firstKey] } : null;
}

/**
 * Downloads & permanently caches a Poly Haven CC0 asset (HDRI, 2K PBR texture set, or 3D GLTF model)
 * for $0 with ZERO API key!
 */
export async function downloadPolyHavenAssetDirect(input: {
  id: string;
  type: PolyHavenAssetType;
  resolution?: "1k" | "2k" | "4k";
  slot?: string;
  label?: string;
  timeoutMs?: number;
}): Promise<PolyHavenCachedRecord> {
  const id = sanitizeAssetId(input.id);
  const type = input.type;
  const preferredRes = input.resolution || "2k";
  const timeoutMs = input.timeoutMs ?? 35000;

  const curated = POLYHAVEN_CURATED_ALL.find((a) => a.id === id && a.type === type);

  // Enforce strict Salafi Halal filter on all non-curated assets before downloading
  if (!curated) {
    const infoRes = await fetchWithTimeout(`${POLYHAVEN_API_BASE}/info/${encodeURIComponent(id)}`, 12000).catch(
      () => null,
    );
    if (infoRes && infoRes.ok) {
      const info = await infoRes.json();
      if (!isPolyHavenAssetHalal(id, info?.name || "", info?.categories || [], info?.tags || [])) {
        throw new Error(
          `Salafi Halal филтърът блокира актива „${info?.name || id}“ (съдържа живи същества, статуи, музикални инструменти или харам обекти).`,
        );
      }
    } else if (!isPolyHavenAssetHalal(id, input.label || "")) {
      throw new Error(`Salafi Halal филтърът блокира актива „${id}“.`);
    }
  }

  const dirs = await ensurePolyHavenDirs();
  const path = await import("node:path");
  const fs = (await import("node:fs")).promises;

  const filesRes = await fetchWithTimeout(`${POLYHAVEN_API_BASE}/files/${encodeURIComponent(id)}`, 15000);
  if (!filesRes.ok) {
    throw new Error(`Poly Haven API върна грешка ${filesRes.status} за „${id}“.`);
  }
  const filesJson: any = await filesRes.json();

  let localPath = "";
  let totalBytes = 0;
  let actualRes: string = preferredRes;
  let textureMaps: PolyHavenCachedRecord["textureMaps"] | undefined;

  if (type === "hdris") {
    const picked = pickResolutionEntry<any>(filesJson?.hdri, preferredRes);
    const fmt = picked?.value?.hdr || picked?.value?.exr;
    if (!fmt?.url) {
      throw new Error(`HDRI активът „${id}“ няма наличен .hdr/.exr файл.`);
    }
    actualRes = picked!.res;
    const ext = picked?.value?.hdr ? "hdr" : "exr";
    localPath = path.join(dirs.hdrisDir, `${id}_${actualRes}.${ext}`);
    totalBytes = await downloadFileToDisk(fmt.url, localPath, timeoutMs);
  } else if (type === "textures") {
    const texDir = path.join(dirs.texturesDir, id);
    await fs.mkdir(texDir, { recursive: true });
    const maps: NonNullable<PolyHavenCachedRecord["textureMaps"]> = {};

    const mapSpecs: Array<{ apiKey: string; outKey: keyof NonNullable<PolyHavenCachedRecord["textureMaps"]> }> = [
      { apiKey: "Diffuse", outKey: "diff" },
      { apiKey: "nor_gl", outKey: "nor_gl" },
      { apiKey: "Rough", outKey: "rough" },
      { apiKey: "Displacement", outKey: "disp" },
    ];

    for (const spec of mapSpecs) {
      const picked = pickResolutionEntry<any>(filesJson?.[spec.apiKey], preferredRes);
      if (!picked?.value) continue;
      // Prefer compact fast-loading JPG (fallback to PNG)
      const fmtEntry = picked.value.jpg || picked.value.png;
      if (!fmtEntry?.url) continue;
      actualRes = picked.res;
      const ext = picked.value.jpg ? "jpg" : "png";
      const fileOut = path.join(texDir, `${spec.outKey}_${actualRes}.${ext}`);
      totalBytes += await downloadFileToDisk(fmtEntry.url, fileOut, timeoutMs);
      maps[spec.outKey] = fileOut;
    }

    if (!maps.diff && !maps.nor_gl) {
      throw new Error(`PBR текстурата „${id}“ няма Diffuse/Normal карти.`);
    }
    textureMaps = maps;
    localPath = path.join(texDir, "meta.json");
    await fs.writeFile(
      localPath,
      JSON.stringify({ id, resolution: actualRes, maps, updatedAt: Date.now() }, null, 2),
      "utf-8",
    );
  } else if (type === "models") {
    const picked = pickResolutionEntry<any>(filesJson?.gltf, preferredRes);
    const gltfEntry = picked?.value?.gltf;
    if (!gltfEntry?.url) {
      throw new Error(`3D моделът „${id}“ няма наличен .gltf формат в Poly Haven.`);
    }
    actualRes = picked!.res;
    const modelDir = path.join(dirs.modelsDir, id);
    await fs.mkdir(modelDir, { recursive: true });

    // Derive exact .gltf basename from URL so relative references inside the GLTF match 1:1
    const urlBase = path.basename(new URL(gltfEntry.url).pathname) || `${id}.gltf`;
    localPath = path.join(modelDir, urlBase);
    totalBytes += await downloadFileToDisk(gltfEntry.url, localPath, timeoutMs);

    // Download all included .bin and PBR textures preserving relative subpaths (e.g. textures/*.jpg)
    const includes = gltfEntry.include && typeof gltfEntry.include === "object" ? gltfEntry.include : {};
    for (const [relPath, incObj] of Object.entries<any>(includes)) {
      if (!incObj?.url) continue;
      // Guard against directory traversal
      const normalizedRel = path.normalize(relPath).replace(/^(\.\.[/\\])+/, "");
      const dest = path.resolve(modelDir, normalizedRel);
      if (!dest.startsWith(path.resolve(modelDir))) continue;
      totalBytes += await downloadFileToDisk(incObj.url, dest, timeoutMs);
    }
  }

  const rec: PolyHavenCachedRecord = {
    id,
    type,
    label: input.label?.trim() || curated?.labelBg || id.replace(/_/g, " "),
    slot: input.slot || curated?.slot,
    resolution: actualRes,
    localPath,
    textureMaps,
    sizeBytes: totalBytes,
    thumbnailUrl: getPolyHavenThumbUrl(id),
    downloadedAt: Date.now(),
  };

  await withPolyHavenRegistryLock(async () => {
    const existing = await readPolyHavenRegistryDirect();
    const next = [rec, ...existing.filter((r) => !(r.id === id && r.type === type))];
    await writePolyHavenRegistryDirect(next);
  });
  return rec;
}

/**
 * Downloads the essential FREE Poly Haven CC0 starter pack:
 *  - Real HDRI sky(s)
 *  - Core 5 photoscanned 2K PBR textures (marble, sandstone, desert sand, dark cedar wood, cave rock)
 *  - Optionally core 4 Halal 3D GLTF models (antique lantern, cave boulder, olive tree, oasis tree)
 */
export async function ensureCorePolyHavenPackDirect(options?: {
  paletteId?: string;
  includeAllHdris?: boolean;
  includeModels?: boolean;
  resolution?: "1k" | "2k" | "4k";
  hdriResolution?: "2k" | "4k";
  textureResolution?: "2k" | "4k";
  timeoutMs?: number;
}): Promise<{
  downloaded: PolyHavenCachedRecord[];
  errors: string[];
}> {
  const existing = await readPolyHavenRegistryDirect();
  const hasKeyAtMinRes = (id: string, type: PolyHavenAssetType, minRes: "2k" | "4k") => {
    const rec = existing.find((r) => r.id === id && r.type === type);
    if (!rec) return false;
    const rank = (resStr: string | undefined) => {
      const s = String(resStr || "").toLowerCase();
      if (s === "8k") return 8;
      if (s === "4k") return 4;
      if (s === "2k") return 2;
      return 1;
    };
    return rank(rec.resolution) >= rank(minRes);
  };

  const hdriRes: "2k" | "4k" =
    options?.hdriResolution ||
    (process.env.POLYHAVEN_HDRI_RES === "2k" ? "2k" : "4k");
  const texRes: "2k" | "4k" =
    options?.textureResolution ||
    (options?.resolution === "4k" || process.env.POLYHAVEN_TEXTURE_RES === "4k" ? "4k" : "2k");
  const modelRes: "2k" | "4k" = options?.resolution === "4k" ? "4k" : "2k";

  const targets: Array<{
    id: string;
    type: PolyHavenAssetType;
    slot?: string;
    label?: string;
    targetRes: "1k" | "2k" | "4k";
  }> = [];

  if (options?.includeAllHdris) {
    for (const h of POLYHAVEN_CURATED_HDRIS.filter((x) => x.isCorePack)) {
      if (!hasKeyAtMinRes(h.id, "hdris", hdriRes)) {
        targets.push({ id: h.id, type: "hdris", slot: h.slot, label: h.labelBg, targetRes: hdriRes });
      }
    }
  } else {
    const hdriId = pickHdriIdForPalette(options?.paletteId);
    const meta = POLYHAVEN_CURATED_HDRIS.find((h) => h.id === hdriId);
    if (!hasKeyAtMinRes(hdriId, "hdris", hdriRes)) {
      targets.push({ id: hdriId, type: "hdris", slot: meta?.slot, label: meta?.labelBg, targetRes: hdriRes });
    }
  }

  for (const t of POLYHAVEN_CURATED_TEXTURES.filter((x) => x.isCorePack)) {
    if (!hasKeyAtMinRes(t.id, "textures", texRes)) {
      targets.push({ id: t.id, type: "textures", slot: t.slot, label: t.labelBg, targetRes: texRes });
    }
  }

  if (options?.includeModels !== false) {
    for (const m of POLYHAVEN_CURATED_MODELS.filter((x) => x.isCorePack)) {
      if (!hasKeyAtMinRes(m.id, "models", "2k")) {
        targets.push({ id: m.id, type: "models", slot: m.slot, label: m.labelBg, targetRes: modelRes });
      }
    }
  }

  const downloaded: PolyHavenCachedRecord[] = [];
  const errors: string[] = [];
  const deadline = Date.now() + (options?.timeoutMs ?? 120000);

  // Download with polite concurrency of 3
  let cursor = 0;
  async function worker() {
    while (cursor < targets.length) {
      if (Date.now() > deadline) return;
      const item = targets[cursor++];
      try {
        const rec = await downloadPolyHavenAssetDirect({
          id: item.id,
          type: item.type,
          resolution: item.targetRes,
          slot: item.slot,
          label: item.label,
          timeoutMs: Math.max(10000, Math.min(35000, deadline - Date.now())),
        });
        downloaded.push(rec);
      } catch (err: any) {
        errors.push(`${item.id}: ${String(err?.message || err)}`);
      }
    }
  }

  await Promise.all([worker(), worker(), worker()]);
  return { downloaded, errors };
}

/**
 * Returns the exact cached Poly Haven CC0 4K HDRI + 2K/4K PBR textures + 3D GLTF models ready for
 * `scripts/blender_3d_story_animator.py`. Never downgrades to 1K on GitHub Actions (kills 13.6x sky blur!).
 */
export async function getPolyHavenPackForBlenderDirect(
  paletteId: string,
  options?: { autoDownloadIfMissing?: boolean; timeoutMs?: number },
): Promise<PolyHavenBlenderPack> {
  const hdriId = pickHdriIdForPalette(paletteId);
  let records = await readPolyHavenRegistryDirect();

  const desiredHdriRes: "2k" | "4k" = process.env.POLYHAVEN_HDRI_RES === "2k" ? "2k" : "4k";
  const desiredTexRes: "2k" | "4k" = process.env.POLYHAVEN_TEXTURE_RES === "4k" ? "4k" : "2k";
  const isAtLeast = (actual: string | undefined, min: "2k" | "4k") => {
    const rank = (s: string | undefined) => (s === "8k" ? 8 : s === "4k" ? 4 : s === "2k" ? 2 : 1);
    return rank(String(actual || "").toLowerCase()) >= rank(min);
  };

  const hasPaletteHdri = records.some(
    (r) => r.type === "hdris" && r.id === hdriId && isAtLeast(r.resolution, desiredHdriRes),
  );
  const coreTexIds = POLYHAVEN_CURATED_TEXTURES.filter((t) => t.isCorePack).map((t) => t.id);
  const hasAllCoreTex = coreTexIds.every((id) =>
    records.some((r) => r.type === "textures" && r.id === id && isAtLeast(r.resolution, "2k")),
  );
  const hasCoreModels = records.filter((r) => r.type === "models").length >= 4;

  if (options?.autoDownloadIfMissing && (!hasPaletteHdri || !hasAllCoreTex || !hasCoreModels)) {
    try {
      await ensureCorePolyHavenPackDirect({
        paletteId,
        includeAllHdris: true,
        includeModels: true,
        hdriResolution: desiredHdriRes,
        textureResolution: desiredTexRes,
        timeoutMs: options.timeoutMs ?? 120000,
      });
      records = await readPolyHavenRegistryDirect();
    } catch (err) {
      console.warn("[polyhaven-cc0] Auto-download skipped (offline or timeout):", err);
    }
  }

  const hdriRec =
    records.find((r) => r.type === "hdris" && r.id === hdriId) ||
    records.find((r) => r.type === "hdris");

  const textures: PolyHavenBlenderPack["textures"] = {};
  for (const rec of records.filter((r) => r.type === "textures")) {
    const slot = (rec.slot || POLYHAVEN_CURATED_TEXTURES.find((t) => t.id === rec.id)?.slot) as
      | PolyHavenPbrSlot
      | undefined;
    if (slot && rec.textureMaps) {
      textures[slot] = {
        id: rec.id,
        ...rec.textureMaps,
      };
    }
  }

  const models: Record<string, string> = {};
  for (const rec of records.filter((r) => r.type === "models")) {
    const slot = rec.slot || POLYHAVEN_CURATED_MODELS.find((m) => m.id === rec.id)?.slot || rec.id;
    models[slot] = rec.localPath;
    models[rec.id] = rec.localPath;
  }

  const allHdris: Record<string, string> = {};
  for (const rec of records.filter((r) => r.type === "hdris")) {
    const slot = rec.slot || POLYHAVEN_CURATED_HDRIS.find((h) => h.id === rec.id)?.slot || rec.id;
    allHdris[slot] = rec.localPath;
    allHdris[rec.id] = rec.localPath;
  }

  return {
    hdriPath: hdriRec?.localPath || null,
    hdriId: hdriRec?.id || null,
    textures,
    models,
    allHdris,
  };
}

/**
 * Live Halal-filtered search over the entire free Poly Haven CC0 library (HDRIs, Textures, 3D Models).
 */
export async function searchPolyHavenHalalCatalogDirect(input: {
  type: PolyHavenAssetType;
  query?: string;
  limit?: number;
}): Promise<PolyHavenSearchResult[]> {
  const type = input.type;
  const limit = Math.max(1, Math.min(40, input.limit ?? 18));
  const q = (input.query || "").trim().toLowerCase();

  const cachedBucket = catalogCache[type];
  let catalogObj: Record<string, any>;
  if (cachedBucket && Date.now() - cachedBucket.fetchedAt < 10 * 60 * 1000) {
    catalogObj = cachedBucket.data;
  } else {
    const res = await fetchWithTimeout(`${POLYHAVEN_API_BASE}/assets?t=${encodeURIComponent(type)}`, 15000);
    if (!res.ok) {
      throw new Error(`Poly Haven каталогът върна HTTP ${res.status}`);
    }
    catalogObj = await res.json();
    catalogCache[type] = { fetchedAt: Date.now(), data: catalogObj };
  }

  const installed = await readPolyHavenRegistryDirect();
  const installedSet = new Set(installed.filter((r) => r.type === type).map((r) => r.id));

  const results: PolyHavenSearchResult[] = [];
  for (const [id, info] of Object.entries<any>(catalogObj)) {
    const name = String(info?.name || id);
    const categories: string[] = Array.isArray(info?.categories) ? info.categories : [];
    const tags: string[] = Array.isArray(info?.tags) ? info.tags : [];

    if (!isPolyHavenAssetHalal(id, name, categories, tags)) continue;

    if (q) {
      const hay = `${id} ${name} ${categories.join(" ")} ${tags.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }

    results.push({
      id,
      type,
      name,
      categories,
      downloadCount: Number(info?.download_count || 0),
      thumbnailUrl: getPolyHavenThumbUrl(id),
      cached: installedSet.has(id),
    });
  }

  results.sort((a, b) => b.downloadCount - a.downloadCount);
  return results.slice(0, limit);
}

export async function deletePolyHavenAssetDirect(input: {
  id: string;
  type: PolyHavenAssetType;
}): Promise<boolean> {
  const safeId = assertSafeAssetId(input.id, "id");
  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");
  const { baseDir, registryRelKey } = await getPolyHavenPaths();
  const resolvedBase = path.resolve(baseDir);
  let targetToDelete: PolyHavenCachedRecord | undefined;

  await mutateCollectionJson<PolyHavenCachedRecord[]>(registryRelKey, [], (cur) => {
    const list = Array.isArray(cur) ? cur : [];
    targetToDelete = list.find((r) => r.id === safeId && r.type === input.type);
    return {
      next: list.filter((r) => !(r.id === safeId && r.type === input.type)),
      mirrorKey: "polyhaven_registry",
    };
  });

  if (targetToDelete?.localPath) {
    const resolvedTarget = path.resolve(targetToDelete.localPath);
    if (resolvedTarget.startsWith(resolvedBase)) {
      if (targetToDelete.type === "hdris") {
        await fs.unlink(resolvedTarget).catch(() => {});
      } else {
        await fs.rm(path.dirname(resolvedTarget), { recursive: true, force: true }).catch(() => {});
      }
    }
  }
  emitStudioEvent({
    type: "meshy:updated",
    reason: "polyhaven_deleted",
    assetId: safeId,
    timestamp: Date.now(),
  });
  return true;
}

export async function registerUploadedGlbBufferDirect(input: {
  fileName: string;
  buffer: Buffer;
  presetId?: string;
  label?: string;
}): Promise<{
  id: string;
  presetId?: string;
  label: string;
  glbLocalPath: string;
  glbSizeBytes: number;
}> {
  const buf = input.buffer;
  if (!buf || buf.length < 512) {
    throw new Error("Файлът е твърде малък, за да е валиден 3D .glb модел.");
  }
  if (buf.length > 64 * 1024 * 1024) {
    throw new Error("Максималният размер за качване на .glb модел е 64 MB.");
  }
  const magic = buf.subarray(0, 4).toString("ascii");
  if (magic !== "glTF") {
    throw new Error(
      `Невалиден .glb файл (очаква се бинарен glTF хедър "glTF", получен "${magic.replace(/[^\x20-\x7E]/g, "?")}"). Моля, качете реален .glb модел.`,
    );
  }

  const path = await import("node:path");
  const fs = (await import("node:fs")).promises;
  const assetDir = await getStudioSubdirPath("meshy_3d_assets");

  const preset = input.presetId
    ? MESHY_ISLAMIC_STORY_ASSETS.find((p) => p.id === input.presetId)
    : undefined;

  const stem = String(input.fileName || "custom_model.glb")
    .replace(/\.glb$/i, "")
    .replace(/[^a-z0-9_-]+/gi, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);

  const id = preset ? preset.id : stem || `uploaded_${Date.now()}`;
  const label = input.label?.trim() || preset?.labelBg || stem.replace(/_/g, " ") || "Качен 3D модел";
  const targetPath = path.join(assetDir, `${id}.glb`);

  await fs.writeFile(targetPath, buf);

  const now = Date.now();
  await upsertMeshyRegistryRecordDirect(
    {
      id,
      presetId: preset?.id,
      label,
      prompt: `Uploaded free .glb (${input.fileName})`,
      texturePrompt: "Embedded PBR GLB textures",
      stage: "ready",
      progress: 100,
      glbLocalPath: targetPath,
      glbSizeBytes: buf.length,
      createdAt: now,
      updatedAt: now,
    },
    "glb_uploaded",
  );

  return {
    id,
    presetId: preset?.id,
    label,
    glbLocalPath: targetPath,
    glbSizeBytes: buf.length,
  };
}

/**
 * 1-Click FREE Local `.glb` Uploader!
 * Lets users drop any free `.glb` downloaded from `app.meshy.ai` web UI, Sketchfab CC0,
 * or Blender directly into a story slot so Blender 4.2 Cycles uses it forever at $0!
 */
export async function uploadCustomGlbAssetDirect(input: {
  fileName: string;
  base64Data: string;
  presetId?: string;
  label?: string;
}): Promise<{
  id: string;
  presetId?: string;
  label: string;
  glbLocalPath: string;
  glbSizeBytes: number;
}> {
  const rawBase64 = String(input.base64Data || "").replace(/^data:[^;]+;base64,/i, "").trim();
  if (!rawBase64) {
    throw new Error("Липсва съдържание на .glb файла.");
  }

  const buf = Buffer.from(rawBase64, "base64");
  if (buf.length < 512) {
    throw new Error("Файлът е твърде малък, за да е валиден 3D .glb модел.");
  }
  if (buf.length > 48 * 1024 * 1024) {
    throw new Error("Максималният размер за качване на .glb модел е 48 MB.");
  }

  return registerUploadedGlbBufferDirect({
    fileName: input.fileName,
    buffer: buf,
    presetId: input.presetId,
    label: input.label,
  });
}

// ============================================================================
// TANSTACK START SERVER FUNCTIONS FOR FREE POLY HAVEN + GLB UPLOAD UI
// ============================================================================

export const getPolyHavenStudioStateFn = createServerFn({ method: "GET" }).handler(async () => {
  const [cached, paths] = await Promise.all([readPolyHavenRegistryDirect(), getPolyHavenPaths()]);
  return {
    cached,
    cacheDir: paths.baseDir,
    counts: {
      hdris: cached.filter((r) => r.type === "hdris").length,
      textures: cached.filter((r) => r.type === "textures").length,
      models: cached.filter((r) => r.type === "models").length,
    },
  };
});

export const downloadPolyHavenAssetFn = createServerFn({ method: "POST" })
  .validator(
    (data: { id: string; type: PolyHavenAssetType; resolution?: "1k" | "2k" | "4k"; slot?: string; label?: string }) =>
      data,
  )
  .handler(async ({ data }) => downloadPolyHavenAssetDirect(data));

export const downloadCorePolyHavenPackFn = createServerFn({ method: "POST" })
  .validator((data?: { includeAllHdris?: boolean; includeModels?: boolean; resolution?: "1k" | "2k" }) => data || {})
  .handler(async ({ data }) =>
    ensureCorePolyHavenPackDirect({
      includeAllHdris: data.includeAllHdris ?? true,
      includeModels: data.includeModels ?? true,
      resolution: data.resolution || "2k",
      timeoutMs: 120000,
    }),
  );

export const searchPolyHavenHalalFn = createServerFn({ method: "POST" })
  .validator((data: { type: PolyHavenAssetType; query?: string; limit?: number }) => data)
  .handler(async ({ data }) => searchPolyHavenHalalCatalogDirect(data));

export const deletePolyHavenAssetFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; type: PolyHavenAssetType }) => data)
  .handler(async ({ data }) => deletePolyHavenAssetDirect(data));

export const uploadCustomGlbAssetFn = createServerFn({ method: "POST" })
  .validator(
    (data: { fileName: string; base64Data: string; presetId?: string; label?: string }) => data,
  )
  .handler(async ({ data }) => uploadCustomGlbAssetDirect(data));
