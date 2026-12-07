/**
 * GENERATED ASSET CACHE — content-addressed disk cache for AI/procedural background plates
 * and their transparent 2.5D parallax depth planes (`<key>_L0.png`..`<key>_L3.png`).
 *
 * Layout:
 *   `<studioData>/generated_plates/<sha256>.png` + `<sha256>.json` (plate metadata)
 *   `<studioData>/generated_plates/<sha256>_L0.png`..`_L3.png` + `<sha256>.layers.json`
 * LRU eviction by total size (default cap 2 GB, override `KIDS_PLATE_CACHE_MAX_MB`).
 */
import { getStudioSubdirPath } from "./studio-storage";

export interface GeneratedPlateMeta {
  key: string;
  createdAt: number;
  lastUsedAt: number;
  bytes: number;
  source: string;
  model?: string;
  prompt?: string;
  pHash?: string;
  layout?: unknown;
  audit?: unknown;
}

interface StoredPlateLayersMeta {
  key: string;
  createdAt: number;
  bytes: number;
  layers: Array<{ index: number; depth: number; bytes: number; cacheKey: string }>;
}

const DIR_NAME = "generated_plates";
const DEFAULT_LAYER_DEPTHS = [0, 0.3, 0.62, 0.95] as const;

export async function getPlateCacheDir(): Promise<string> {
  return getStudioSubdirPath(DIR_NAME);
}

export async function sha256Hex(input: string | Buffer): Promise<string> {
  const crypto = await import("node:crypto");
  return crypto.createHash("sha256").update(input).digest("hex");
}

function isSafeKey(key: string): boolean {
  return /^[a-f0-9]{16,64}$/i.test(key);
}

export async function getCachedPlate(
  key: string,
): Promise<{ filePath: string; meta: GeneratedPlateMeta } | null> {
  if (!isSafeKey(key)) return null;
  const path = await import("node:path");
  const fs = await import("node:fs/promises");
  const dir = await getPlateCacheDir();
  const filePath = path.join(dir, `${key}.png`);
  const metaPath = path.join(dir, `${key}.json`);
  try {
    const [stat, metaRaw] = await Promise.all([fs.stat(filePath), fs.readFile(metaPath, "utf8")]);
    if (!stat.isFile() || stat.size < 1024) return null;
    const meta = JSON.parse(metaRaw) as GeneratedPlateMeta;
    meta.lastUsedAt = Date.now();
    await fs.writeFile(metaPath, JSON.stringify(meta)).catch(() => {});
    return { filePath, meta };
  } catch {
    return null;
  }
}

export async function putCachedPlate(
  key: string,
  png: Buffer,
  meta: Omit<GeneratedPlateMeta, "key" | "createdAt" | "lastUsedAt" | "bytes">,
): Promise<string> {
  if (!isSafeKey(key)) throw new Error("Invalid plate cache key");
  const path = await import("node:path");
  const fs = await import("node:fs/promises");
  const dir = await getPlateCacheDir();
  const filePath = path.join(dir, `${key}.png`);
  const metaPath = path.join(dir, `${key}.json`);
  const tmp = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
  await fs.writeFile(tmp, png);
  await fs.rename(tmp, filePath);
  const now = Date.now();
  const full: GeneratedPlateMeta = {
    ...meta,
    key,
    createdAt: now,
    lastUsedAt: now,
    bytes: png.length,
  };
  await fs.writeFile(metaPath, JSON.stringify(full));
  // Opportunistic eviction (non-blocking for the caller).
  void evictPlateCache().catch(() => {});
  return filePath;
}

export async function putCachedPlateLayers(
  key: string,
  layers: Array<{ depth: number; png: Buffer }>,
): Promise<Array<{ depth: number; filePath: string; cacheKey: string }>> {
  if (!isSafeKey(key)) throw new Error("Invalid plate cache key");
  if (!Array.isArray(layers) || layers.length === 0) return [];
  const path = await import("node:path");
  const fs = await import("node:fs/promises");
  const dir = await getPlateCacheDir();
  const capped = layers.slice(0, 6);
  const out: Array<{ depth: number; filePath: string; cacheKey: string }> = [];
  const metaItems: StoredPlateLayersMeta["layers"] = [];
  let totalBytes = 0;

  for (let i = 0; i < capped.length; i++) {
    const item = capped[i];
    const depth = Number.isFinite(item.depth)
      ? Math.max(0, Math.min(1.5, item.depth))
      : (DEFAULT_LAYER_DEPTHS[i] ?? Math.min(1, i * 0.33));
    const layerCacheKey = `${key}_L${i}`;
    const filePath = path.join(dir, `${layerCacheKey}.png`);
    const tmp = `${filePath}.${process.pid}.${Date.now()}.${i}.tmp`;
    await fs.writeFile(tmp, item.png);
    await fs.rename(tmp, filePath);
    totalBytes += item.png.length;
    out.push({ depth, filePath, cacheKey: layerCacheKey });
    metaItems.push({ index: i, depth, bytes: item.png.length, cacheKey: layerCacheKey });
  }

  const layersMeta: StoredPlateLayersMeta = {
    key,
    createdAt: Date.now(),
    bytes: totalBytes,
    layers: metaItems,
  };
  await fs.writeFile(path.join(dir, `${key}.layers.json`), JSON.stringify(layersMeta)).catch(() => {});
  void evictPlateCache().catch(() => {});
  return out;
}

export async function getCachedPlateLayers(
  key: string,
): Promise<Array<{ depth: number; filePath: string; cacheKey: string }>> {
  if (!isSafeKey(key)) return [];
  const path = await import("node:path");
  const fs = await import("node:fs/promises");
  const dir = await getPlateCacheDir();
  const layersMetaPath = path.join(dir, `${key}.layers.json`);

  try {
    const raw = await fs.readFile(layersMetaPath, "utf8");
    const parsed = JSON.parse(raw) as StoredPlateLayersMeta;
    if (Array.isArray(parsed?.layers) && parsed.layers.length > 0) {
      const verified: Array<{ depth: number; filePath: string; cacheKey: string }> = [];
      for (const item of parsed.layers) {
        const cacheKey = `${key}_L${item.index}`;
        const filePath = path.join(dir, `${cacheKey}.png`);
        const st = await fs.stat(filePath).catch(() => null);
        if (!st || !st.isFile() || st.size < 64) return [];
        verified.push({
          depth: Number.isFinite(item.depth) ? item.depth : 0.5,
          filePath,
          cacheKey,
        });
      }
      return verified;
    }
  } catch {
    // Fallback probe for `<key>_L0.png`..`<key>_L3.png` when `.layers.json` is absent.
  }

  const probed: Array<{ depth: number; filePath: string; cacheKey: string }> = [];
  for (let i = 0; i < 4; i++) {
    const cacheKey = `${key}_L${i}`;
    const filePath = path.join(dir, `${cacheKey}.png`);
    const st = await fs.stat(filePath).catch(() => null);
    if (!st || !st.isFile() || st.size < 64) break;
    probed.push({ depth: DEFAULT_LAYER_DEPTHS[i], filePath, cacheKey });
  }
  return probed.length === 4 ? probed : [];
}

export async function getPlateCacheStats(): Promise<{
  plateCount: number;
  totalBytes: number;
  totalMb: number;
  capMb: number;
}> {
  const path = await import("node:path");
  const fs = await import("node:fs/promises");
  const capMb = Number(process.env.KIDS_PLATE_CACHE_MAX_MB) || 2048;
  const dir = await getPlateCacheDir();
  const names = await fs.readdir(dir).catch(() => [] as string[]);
  let plateCount = 0;
  let totalBytes = 0;
  for (const name of names) {
    if (!name.endsWith(".png")) continue;
    const isLayer = /_L\d+\.png$/i.test(name);
    if (!isLayer) plateCount++;
    const st = await fs.stat(path.join(dir, name)).catch(() => null);
    if (st?.isFile()) totalBytes += st.size;
  }
  const totalMb = Math.round((totalBytes / (1024 * 1024)) * 100) / 100;
  return { plateCount, totalBytes, totalMb, capMb };
}

let evicting = false;

export async function evictPlateCache(
  maxBytes?: number,
): Promise<{ removed: number; totalBytes: number }> {
  if (evicting) return { removed: 0, totalBytes: 0 };
  evicting = true;
  try {
    const path = await import("node:path");
    const fs = await import("node:fs/promises");
    const capMb = Number(process.env.KIDS_PLATE_CACHE_MAX_MB) || 2048;
    const cap = maxBytes ?? capMb * 1024 * 1024;
    const dir = await getPlateCacheDir();
    const names = await fs.readdir(dir).catch(() => [] as string[]);
    const layerBytesByKey = new Map<string, number>();
    for (const n of names) {
      if (!n.endsWith(".layers.json")) continue;
      try {
        const lm = JSON.parse(await fs.readFile(path.join(dir, n), "utf8")) as StoredPlateLayersMeta;
        if (lm?.key && Number.isFinite(lm.bytes)) {
          layerBytesByKey.set(lm.key, lm.bytes);
        }
      } catch {
        // skip unreadable layer metadata
      }
    }
    const entries: Array<{ key: string; bytes: number; lastUsedAt: number }> = [];
    for (const n of names) {
      if (!n.endsWith(".json") || n.endsWith(".layers.json")) continue;
      try {
        const meta = JSON.parse(await fs.readFile(path.join(dir, n), "utf8")) as GeneratedPlateMeta;
        const extraLayerBytes = layerBytesByKey.get(meta.key) || 0;
        entries.push({
          key: meta.key,
          bytes: (meta.bytes || 0) + extraLayerBytes,
          lastUsedAt: meta.lastUsedAt || 0,
        });
      } catch {
        // skip unreadable metadata
      }
    }
    let total = entries.reduce((s, e) => s + e.bytes, 0);
    entries.sort((a, b) => a.lastUsedAt - b.lastUsedAt);
    let removed = 0;
    for (const e of entries) {
      if (total <= cap) break;
      await fs.rm(path.join(dir, `${e.key}.png`), { force: true }).catch(() => {});
      await fs.rm(path.join(dir, `${e.key}.json`), { force: true }).catch(() => {});
      await fs.rm(path.join(dir, `${e.key}.layers.json`), { force: true }).catch(() => {});
      for (let i = 0; i < 6; i++) {
        await fs.rm(path.join(dir, `${e.key}_L${i}.png`), { force: true }).catch(() => {});
      }
      total -= e.bytes;
      removed++;
    }
    return { removed, totalBytes: total };
  } finally {
    evicting = false;
  }
}

/** 64-bit difference hash (dHash) as 16 hex chars — used for near-duplicate detection. */
export async function computeDHash(image: Buffer): Promise<string> {
  const sharp = (await import("sharp")).default;
  const raw = await sharp(image).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let bits = "";
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      bits += raw[y * 9 + x] > raw[y * 9 + x + 1] ? "1" : "0";
    }
  }
  let hex = "";
  for (let i = 0; i < 64; i += 4) hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  return hex;
}

export function hammingHex(a: string, b: string): number {
  if (!a || !b || a.length !== b.length) return 64;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) {
      d += x & 1;
      x >>= 1;
    }
  }
  return d;
}
