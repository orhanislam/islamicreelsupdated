/**
 * Nur Cinema 10.0 — Cloud GPU Cycles Worker Client (HF GPU Space / Modal / RunPod)
 *
 * When `BLENDER_GPU_WORKER_URL` is configured, transparently offloads Blender 4.2 Cycles
 * rendering to an NVIDIA OPTIX/CUDA GPU worker (1080x1920 @ 64-96 spp, 48-72 native frames/scene
 * in ~90-150s total) and extracts the returned lossless PNG archive into `storyOutDir`.
 *
 * If unset or unreachable, returns `null` so `blender-3d-bridge.ts` falls back seamlessly to
 * the $0 8-way GitHub Actions CPU matrix or local Blender binary.
 */

export interface GpuWorkerHealthStatus {
  configured: boolean;
  reachable: boolean;
  url?: string;
  gpuAvailable?: boolean;
  gpuSummary?: string;
  blender?: string;
}

export function getConfiguredGpuWorkerUrl(): string | null {
  const raw = (typeof process !== "undefined" && process.env?.BLENDER_GPU_WORKER_URL) || "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  return /^https?:\/\//i.test(trimmed) ? trimmed : null;
}

export async function checkGpuBlenderWorkerHealthDirect(): Promise<GpuWorkerHealthStatus> {
  const url = getConfiguredGpuWorkerUrl();
  if (!url) return { configured: false, reachable: false };
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(`${url}/health`, { method: "GET", signal: ctrl.signal }).finally(() =>
      clearTimeout(timer),
    );
    if (!res.ok) return { configured: true, reachable: false, url };
    const json: any = await res.json();
    return {
      configured: true,
      reachable: Boolean(json?.ok),
      url,
      gpuAvailable: Boolean(json?.gpuAvailable),
      gpuSummary: String(json?.gpuSummary || ""),
      blender: String(json?.blender || ""),
    };
  } catch {
    return { configured: true, reachable: false, url };
  }
}

export async function tryOffloadBlenderStoryToGpuWorker(params: {
  manifest: Record<string, any>;
  storyOutDir: string;
  shardIndex?: number;
  timeoutMs?: number;
}): Promise<any | null> {
  const baseUrl = getConfiguredGpuWorkerUrl();
  if (!baseUrl) return null;

  const token = (process.env.BLENDER_GPU_WORKER_TOKEN || "").trim();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const timeoutMs = params.timeoutMs ?? 12 * 60 * 1000;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    console.log(`[gpu-cycles] Offloading 1080p Cycles Ultra render to Cloud GPU Worker (${baseUrl})...`);
    const res = await fetch(`${baseUrl}/render-story-bundle`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        manifest: params.manifest,
        ...(typeof params.shardIndex === "number" ? { shardIndex: params.shardIndex } : {}),
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => "");
      console.warn(`[gpu-cycles] Worker HTTP ${res.status}: ${errTxt.slice(0, 240)}`);
      return null;
    }

    const zipBuf = Buffer.from(await res.arrayBuffer());
    const JSZip = (await import("jszip")).default;
    const fs = (await import("node:fs")).promises;
    const path = await import("node:path");

    const zip = await JSZip.loadAsync(zipBuf);
    const outRoot = path.resolve(params.storyOutDir);
    await fs.mkdir(outRoot, { recursive: true });

    for (const [relName, entry] of Object.entries(zip.files)) {
      if (entry.dir) continue;
      const safeRel = path.normalize(relName).replace(/^(\.\.[/\\])+/, "");
      const dest = path.resolve(outRoot, safeRel);
      if (!dest.startsWith(outRoot)) continue;
      await fs.mkdir(path.dirname(dest), { recursive: true });
      const data = await entry.async("nodebuffer");
      await fs.writeFile(dest, data);
    }

    const outMetaPath = path.join(outRoot, "story_manifest_out.json");
    const outMeta = JSON.parse(await fs.readFile(outMetaPath, "utf-8"));
    for (const sc of outMeta.scenes || []) {
      if (sc.framesDirRel) {
        sc.framesDir = path.resolve(outRoot, sc.framesDirRel);
      } else if (typeof sc.index === "number") {
        sc.framesDir = path.join(outRoot, `scene_${String(sc.index).padStart(2, "0")}`);
      }
    }
    console.log(
      `[gpu-cycles] Cloud GPU Worker completed ${outMeta.scenes?.length || 0} native 1080p scenes in ${outMeta.gpuWorkerSec || "?"}s!`,
    );
    return outMeta;
  } catch (err: any) {
    console.warn(`[gpu-cycles] GPU offload unavailable, falling back cleanly to CPU pipeline:`, err?.message || err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
