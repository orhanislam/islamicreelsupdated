/**
 * Meshy API v2 Server Functions & Local GLB Asset Library Manager
 *
 * Implements the official Meshy REST API v2 two-step Text-to-3D workflow:
 *   1. POST https://api.meshy.ai/openapi/v2/text-to-3d  (mode: "preview")
 *   2. Poll GET https://api.meshy.ai/openapi/v2/text-to-3d/{task_id}
 *   3. POST https://api.meshy.ai/openapi/v2/text-to-3d  (mode: "refine", enable_pbr: true)
 *   4. Download & cache textured .glb into ~/.islamicreels_jobs/meshy_3d_assets/<id>.glb
 *      so Blender 4.2 Cycles auto-imports every generated 3D asset at $0 reuse cost forever!
 *
 * Strictly SSR-safe: all Node built-ins are dynamically imported inside server helpers.
 */

import { createServerFn } from "@tanstack/react-start";
import {
  assertSafeAssetId,
  isMaskedSecret,
  maskSecretKey,
  mergeMaskedSecret,
  meshyConfigInputSchema,
} from "./api-security";
import { mutateCollectionJson, readCollectionJson } from "./studio-db";
import { emitStudioEvent } from "./studio-events";
import { getStudioDataDir, getStudioFilePath, getStudioSubdirPath } from "./studio-storage";
import {
  MESHY_ISLAMIC_STORY_ASSETS,
  buildSalafiHalalMeshyPrompt,
  validateMeshyHalalPrompt,
  type MeshyStoryAssetPreset,
} from "./meshy-3d-catalog";

const MESHY_BASE_URL = "https://api.meshy.ai";

export type MeshyJobStage = "preview" | "refine" | "downloading" | "ready" | "failed";

export interface MeshyAssetRecord {
  id: string;
  presetId?: string;
  label: string;
  prompt: string;
  texturePrompt: string;
  stage: MeshyJobStage;
  progress: number; // 0..100
  previewTaskId?: string;
  refineTaskId?: string;
  glbLocalPath?: string;
  glbSizeBytes?: number;
  thumbnailUrl?: string;
  error?: string;
  createdAt: number;
  updatedAt: number;
}

export interface MeshyConfigStatus {
  configured: boolean;
  source: "env" | "saved" | "none";
  keyPreview: string;
  cachedGlbCount: number;
  assetDir: string;
}

interface StoredMeshyConfig {
  apiKey?: string;
  aiModel?: string;
  updatedAt?: number;
}

async function getMeshyPaths() {
  const [baseDir, assetDir, configPath, registryPath] = await Promise.all([
    getStudioDataDir(),
    getStudioSubdirPath("meshy_3d_assets"),
    getStudioFilePath("meshy_3d_config.json"),
    getStudioFilePath("meshy_3d_registry.json"),
  ]);
  return { baseDir, assetDir, configPath, registryPath };
}

async function ensureMeshyDirs() {
  await getMeshyPaths();
}

export async function readStoredMeshyConfigDirect(): Promise<StoredMeshyConfig> {
  const raw = await readCollectionJson<StoredMeshyConfig>("meshy_3d_config.json", {});
  return raw && typeof raw === "object" ? raw : {};
}

async function resolveMeshyApiKey(transientKey?: string): Promise<{
  apiKey: string;
  source: "env" | "saved" | "none";
}> {
  if (transientKey && !isMaskedSecret(transientKey) && transientKey.trim().length > 8) {
    return { apiKey: transientKey.trim(), source: "saved" };
  }
  const envKey = process.env.MESHY_API_KEY?.trim();
  if (envKey && envKey.length > 8) {
    return { apiKey: envKey, source: "env" };
  }
  const stored = await readStoredMeshyConfigDirect();
  if (stored.apiKey && stored.apiKey.trim().length > 8) {
    return { apiKey: stored.apiKey.trim(), source: "saved" };
  }
  return { apiKey: "", source: "none" };
}

export async function readMeshyRegistryDirect(): Promise<MeshyAssetRecord[]> {
  const parsed = await readCollectionJson<MeshyAssetRecord[]>("meshy_3d_registry.json", []);
  return Array.isArray(parsed) ? parsed : [];
}

export async function upsertMeshyRegistryRecordDirect(
  record: MeshyAssetRecord,
  reason = "upserted",
): Promise<MeshyAssetRecord[]> {
  const updated = await mutateCollectionJson<MeshyAssetRecord[]>("meshy_3d_registry.json", [], (cur) => {
    const list = Array.isArray(cur) ? cur : [];
    const next = [record, ...list.filter((r) => r.id !== record.id)].slice(0, 100);
    return { next, mirrorKey: "meshy_registry" };
  });
  emitStudioEvent({
    type: "meshy:updated",
    reason,
    assetId: record.id,
    timestamp: Date.now(),
  });
  return updated;
}

export async function replaceMeshyRegistryDirect(
  records: MeshyAssetRecord[],
  reason = "replaced",
): Promise<void> {
  await mutateCollectionJson<MeshyAssetRecord[]>("meshy_3d_registry.json", [], () => ({
    next: (Array.isArray(records) ? records : []).slice(0, 100),
    mirrorKey: "meshy_registry",
  }));
  emitStudioEvent({
    type: "meshy:updated",
    reason,
    timestamp: Date.now(),
  });
}

/**
 * Scans ~/.islamicreels_jobs/meshy_3d_assets/ and returns a map of `{ [assetId]: absoluteGlbPath }`
 * for every cached Meshy .glb ready to be imported into Blender 4.2 Cycles!
 */
export async function getAvailableMeshyGlbMapDirect(): Promise<Record<string, string>> {
  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");
  const { assetDir } = await getMeshyPaths();
  const map: Record<string, string> = {};

  try {
    const entries = await fs.readdir(assetDir);
    for (const name of entries) {
      if (!name.toLowerCase().endsWith(".glb")) continue;
      const fullPath = path.join(assetDir, name);
      const stat = await fs.stat(fullPath).catch(() => null);
      if (stat && stat.size > 2000) {
        const key = name.slice(0, -4);
        map[key] = fullPath;
      }
    }
  } catch {
    // assetDir not created yet -> empty map
  }

  // Also cross-link registry presetId -> glbLocalPath if filenames differ
  const reg = await readMeshyRegistryDirect();
  for (const r of reg) {
    if (r.stage === "ready" && r.glbLocalPath) {
      const ok = await fs.access(r.glbLocalPath).then(() => true).catch(() => false);
      if (ok) {
        map[r.id] = r.glbLocalPath;
        if (r.presetId) map[r.presetId] = r.glbLocalPath;
      }
    }
  }
  return map;
}

export async function getMeshyConfigStatusDirect(): Promise<MeshyConfigStatus> {
  const { assetDir } = await getMeshyPaths();
  const { apiKey, source } = await resolveMeshyApiKey();
  const glbMap = await getAvailableMeshyGlbMapDirect();
  const uniquePaths = new Set(Object.values(glbMap));
  const keyPreview = apiKey ? maskSecretKey(apiKey) : "";
  return {
    configured: Boolean(apiKey),
    source,
    keyPreview,
    cachedGlbCount: uniquePaths.size,
    assetDir,
  };
}

export async function saveMeshyConfigDirect(rawInput: {
  apiKey?: string;
  clear?: boolean;
}): Promise<MeshyConfigStatus> {
  const input = meshyConfigInputSchema.parse(rawInput || {});
  await ensureMeshyDirs();
  await mutateCollectionJson<StoredMeshyConfig>("meshy_3d_config.json", {}, (existing) => {
    if (input.clear) {
      return { next: {} };
    }
    const mergedKey = mergeMaskedSecret(input.apiKey, existing?.apiKey || "");
    const next: StoredMeshyConfig = mergedKey
      ? {
          ...existing,
          apiKey: mergedKey,
          updatedAt: Date.now(),
        }
      : {};
    return { next };
  });
  emitStudioEvent({
    type: "meshy:updated",
    reason: "config_updated",
    timestamp: Date.now(),
  });
  return getMeshyConfigStatusDirect();
}

async function meshyFetchJson(
  apiKey: string,
  endpoint: string,
  init?: RequestInit,
): Promise<any> {
  const res = await fetch(`${MESHY_BASE_URL}${endpoint}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  const text = await res.text();
  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const msg = json?.message || json?.error || `Meshy HTTP ${res.status}`;
    throw new Error(String(msg));
  }
  return json;
}

/**
 * Starts a Meshy API v2 Text-to-3D Preview task (with strict Salafi Halal sanitization!).
 */
export async function startMeshy3DAssetGenerationDirect(input: {
  presetId?: string;
  label?: string;
  prompt?: string;
  texturePrompt?: string;
  transientApiKey?: string;
  aiModel?: string;
}): Promise<MeshyAssetRecord> {
  const { apiKey } = await resolveMeshyApiKey(input.transientApiKey);
  if (!apiKey) {
    throw new Error(
      "MESHY_API_KEY не е конфигуриран. Добавете Meshy API ключ в настройките (или .env), за да генерирате реалистични 3D .glb модели.",
    );
  }

  const preset: MeshyStoryAssetPreset | undefined = input.presetId
    ? MESHY_ISLAMIC_STORY_ASSETS.find((p) => p.id === input.presetId)
    : undefined;

  const rawPrompt = input.prompt?.trim() || preset?.prompt || "";
  const rawTexture = input.texturePrompt?.trim() || preset?.texturePrompt;
  if (!rawPrompt) {
    throw new Error("Моля, въведете описание за 3D модела или изберете готов Халал шаблон.");
  }

  const built = buildSalafiHalalMeshyPrompt(rawPrompt, rawTexture);
  const check = validateMeshyHalalPrompt(built.prompt);
  if (!check.safe) {
    throw new Error(`Salafi Halal филтърът блокира заявката: ${check.violations.join(" ")}`);
  }

  const created = await meshyFetchJson(apiKey, "/openapi/v2/text-to-3d", {
    method: "POST",
    body: JSON.stringify({
      mode: "preview",
      prompt: built.prompt,
      ai_model: input.aiModel || process.env.MESHY_AI_MODEL || "meshy-5",
      should_remesh: true,
      target_polycount: 30000,
    }),
  });

  const previewTaskId = String(created?.result || "").trim();
  if (!previewTaskId) {
    throw new Error("Meshy API не върна task_id за preview задачата.");
  }

  const now = Date.now();
  const id = preset ? preset.id : `meshy_${now}_${Math.random().toString(36).slice(2, 7)}`;
  const record: MeshyAssetRecord = {
    id,
    presetId: preset?.id,
    label: input.label?.trim() || preset?.labelBg || built.sanitizedOriginal.slice(0, 42),
    prompt: built.prompt,
    texturePrompt: built.texturePrompt,
    stage: "preview",
    progress: 5,
    previewTaskId,
    createdAt: now,
    updatedAt: now,
  };

  await upsertMeshyRegistryRecordDirect(record, "started");
  return record;
}

/**
 * Advances active Meshy tasks automatically through:
 *   preview (0..45%) -> refine with PBR textures (45..90%) -> download & cache .glb (100% ready)!
 */
export async function pollMeshy3DAssetDirect(input: {
  id: string;
  transientApiKey?: string;
}): Promise<MeshyAssetRecord> {
  const records = await readMeshyRegistryDirect();
  const idx = records.findIndex((r) => r.id === input.id);
  if (idx < 0) {
    throw new Error(`Meshy задачата "${input.id}" не е намерена.`);
  }
  const rec = { ...records[idx] };
  if (rec.stage === "ready" || rec.stage === "failed") {
    return rec;
  }

  const { apiKey } = await resolveMeshyApiKey(input.transientApiKey);
  if (!apiKey) {
    throw new Error("Липсва MESHY_API_KEY за проверка на статуса.");
  }

  try {
    if (rec.stage === "preview" && rec.previewTaskId) {
      const status = await meshyFetchJson(apiKey, `/openapi/v2/text-to-3d/${encodeURIComponent(rec.previewTaskId)}`);
      const st = String(status?.status || "").toUpperCase();
      const rawProg = Number(status?.progress ?? 0);
      const pct = rawProg <= 1 ? Math.round(rawProg * 100) : Math.round(rawProg);
      if (status?.thumbnail_url) rec.thumbnailUrl = String(status.thumbnail_url);

      if (st === "FAILED" || st === "EXPIRED" || st === "CANCELED") {
        rec.stage = "failed";
        rec.error = String(status?.task_error?.message || `Meshy preview ${st}`);
      } else if (st === "SUCCEEDED") {
        // Automatically trigger Step 2: PBR Refine task!
        const refine = await meshyFetchJson(apiKey, "/openapi/v2/text-to-3d", {
          method: "POST",
          body: JSON.stringify({
            mode: "refine",
            preview_task_id: rec.previewTaskId,
            texture_prompt: rec.texturePrompt,
            enable_pbr: true,
          }),
        });
        const refineTaskId = String(refine?.result || "").trim();
        if (refineTaskId) {
          rec.refineTaskId = refineTaskId;
          rec.stage = "refine";
          rec.progress = 50;
        } else if (status?.model_urls?.glb) {
          // Fallback: save preview GLB if refine returned no ID
          await downloadGlbToLocalCache(rec, String(status.model_urls.glb));
        }
      } else {
        rec.progress = Math.max(5, Math.min(45, Math.round(pct * 0.45)));
      }
    } else if (rec.stage === "refine" && rec.refineTaskId) {
      const status = await meshyFetchJson(apiKey, `/openapi/v2/text-to-3d/${encodeURIComponent(rec.refineTaskId)}`);
      const st = String(status?.status || "").toUpperCase();
      const rawProg = Number(status?.progress ?? 0);
      const pct = rawProg <= 1 ? Math.round(rawProg * 100) : Math.round(rawProg);
      if (status?.thumbnail_url) rec.thumbnailUrl = String(status.thumbnail_url);

      if (st === "FAILED" || st === "EXPIRED" || st === "CANCELED") {
        rec.stage = "failed";
        rec.error = String(status?.task_error?.message || `Meshy refine ${st}`);
      } else if (st === "SUCCEEDED") {
        const glbUrl = String(status?.model_urls?.glb || "").trim();
        if (!glbUrl) {
          throw new Error("Meshy refine завърши без GLB линк за изтегляне.");
        }
        rec.stage = "downloading";
        rec.progress = 94;
        await downloadGlbToLocalCache(rec, glbUrl);
      } else {
        rec.progress = Math.max(50, Math.min(92, 50 + Math.round(pct * 0.42)));
      }
    }
  } catch (err: any) {
    rec.stage = "failed";
    rec.error = String(err?.message || err);
  }

  rec.updatedAt = Date.now();
  await upsertMeshyRegistryRecordDirect(rec, "polled");
  return rec;
}

async function downloadGlbToLocalCache(rec: MeshyAssetRecord, glbUrl: string): Promise<void> {
  await ensureMeshyDirs();
  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");
  const { assetDir } = await getMeshyPaths();

  const res = await fetch(glbUrl);
  if (!res.ok) {
    throw new Error(`Неуспешно изтегляне на GLB модела (HTTP ${res.status})`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1500) {
    throw new Error("Изтегленият GLB файл е твърде малък или повреден.");
  }

  const safeFileName = `${rec.id.replace(/[^a-z0-9_-]/gi, "_")}.glb`;
  const targetPath = path.join(assetDir, safeFileName);
  await fs.writeFile(targetPath, buf);
  rec.glbLocalPath = targetPath;
  rec.glbSizeBytes = buf.length;
  rec.stage = "ready";
  rec.progress = 100;
}

export async function deleteMeshyAssetDirect(rawId: string): Promise<boolean> {
  const id = assertSafeAssetId(rawId, "id");
  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");
  const { assetDir } = await getMeshyPaths();
  let unlinkPath: string | undefined;

  await mutateCollectionJson<MeshyAssetRecord[]>("meshy_3d_registry.json", [], (cur) => {
    const list = Array.isArray(cur) ? cur : [];
    const target = list.find((r) => r.id === id);
    if (target?.glbLocalPath) {
      const resolved = path.resolve(target.glbLocalPath);
      if (resolved.startsWith(path.resolve(assetDir))) {
        unlinkPath = resolved;
      }
    }
    return {
      next: list.filter((r) => r.id !== id),
      mirrorKey: "meshy_registry",
    };
  });

  if (unlinkPath) {
    await fs.unlink(unlinkPath).catch(() => {});
  } else {
    await fs.unlink(path.join(assetDir, `${id}.glb`)).catch(() => {});
  }

  emitStudioEvent({
    type: "meshy:updated",
    reason: "deleted",
    assetId: id,
    timestamp: Date.now(),
  });
  return true;
}

// ============================================================================
// TANSTACK START SERVER FUNCTIONS FOR `/meshy` UI
// ============================================================================

export const getMeshyStudioStateFn = createServerFn({ method: "GET" }).handler(async () => {
  const { checkBlender4AvailabilityDirect } = await import("./blender-3d-bridge");
  const [config, assets, glbMap, blender] = await Promise.all([
    getMeshyConfigStatusDirect(),
    readMeshyRegistryDirect(),
    getAvailableMeshyGlbMapDirect(),
    checkBlender4AvailabilityDirect(),
  ]);
  return { config, assets, cachedAssetIds: Object.keys(glbMap), blender };
});

export const saveMeshyConfigFn = createServerFn({ method: "POST" })
  .validator((data: { apiKey?: string; clear?: boolean }) => meshyConfigInputSchema.parse(data || {}))
  .handler(async ({ data }) => saveMeshyConfigDirect(data));

export const startMeshy3DAssetFn = createServerFn({ method: "POST" })
  .validator(
    (data: {
      presetId?: string;
      label?: string;
      prompt?: string;
      texturePrompt?: string;
      transientApiKey?: string;
      aiModel?: string;
    }) => data || {},
  )
  .handler(async ({ data }) => startMeshy3DAssetGenerationDirect(data));

export const pollMeshy3DAssetFn = createServerFn({ method: "POST" })
  .validator((data: { id: string; transientApiKey?: string }) => ({
    id: assertSafeAssetId(data?.id, "id"),
    transientApiKey: typeof data?.transientApiKey === "string" ? data.transientApiKey : undefined,
  }))
  .handler(async ({ data }) => pollMeshy3DAssetDirect(data));

export const deleteMeshyAssetFn = createServerFn({ method: "POST" })
  .validator((data: { id: string }) => ({ id: assertSafeAssetId(data?.id, "id") }))
  .handler(async ({ data }) => deleteMeshyAssetDirect(data.id));
