import type { MotionStoryboardPlan } from "./motion-graphics-director";
import type { Structured3DTextTrack } from "./remotion-edl-director";
import {
  pickBlender3DStorySceneForText,
  sanitizeBlender3DStorySceneChoice,
  type Blender3DStorySceneId,
} from "./meshy-3d-catalog";
import { getAvailableMeshyGlbMapDirect } from "./meshy-3d.functions";
import { getPolyHavenPackForBlenderDirect } from "./polyhaven-cc0.functions";
import type { BlenderEmbeddedActorCardSpec } from "./blender-3d-actor-exporter";
import { acquireHeavyResourceSlot } from "./fortress-guards";
import { resolveShaykhStoryDirection } from "./story-literal-director";
import { requiresSymbolicOnlyAction } from "./real-action-animator";
import { getAvailableMixamoAnimationMapDirect } from "./mixamo-3d-plugin";

export interface BlenderCropRect {
  x: number;
  y: number;
  w: number;
  h: number;
  empty?: boolean;
  cellCenterY?: number;
  offsetY?: number;
  baselineRelY?: number;
  renderedSize?: number;
}

export interface Blender3DManifestOut {
  engine: string;
  paletteId: string;
  title: {
    file: string;
    width: number;
    height: number;
    crop: BlenderCropRect;
  } | null;
  headlinesAtlas: {
    file: string;
    width: number;
    height: number;
    crops: Record<string, BlenderCropRect>;
  } | null;
  wordAtlases: Array<{
    file: string;
    width: number;
    height: number;
    atlasPixelRatio?: number;
    crops: Record<string, BlenderCropRect>;
  }>;
  worlds: Record<string, { file: string; width: number; height: number }>;
  timingsSec: Record<string, number>;
}

export interface BlenderProjectedFloorSample {
  nearY: number;
  midY: number;
  farY: number;
  rearLandmarkY?: number;
}

export interface BlenderProjectedFloorSync {
  start: BlenderProjectedFloorSample;
  end: BlenderProjectedFloorSample;
}

export interface BlenderActorScreenRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface BlenderActorScreenRectSync {
  start: BlenderActorScreenRect;
  mid: BlenderActorScreenRect;
  end: BlenderActorScreenRect;
}

export interface Blender3DAssetBundle {
  outputDir: string;
  manifest: Blender3DManifestOut;
  /** Optional multi-frame animated Cycles 3D story clips per scene index (Meshy + Blender 4.2 Cycles) */
  animatedStoryScenes?: Record<
    number,
    {
      storyScene: Blender3DStorySceneId;
      frameFiles: string[];
      /** True when the animated faceless 2D character/action was physically raytraced INSIDE Blender 4.2 Cycles! */
      embedded3DActor?: boolean;
      /** True when native 3D Salafi Halal Shaykh geometry (or characterless mode) is rendered directly inside Blender 3D Cycles */
      native3DCharacter?: boolean;
      /** Native rendered pixel width from Blender 4.2 Ultra 3.0 (1080 = 1:1 zero-resample!) */
      nativeWidth?: number;
      /** Native rendered pixel height from Blender 4.2 Ultra 3.0 (1920 = 1:1 zero-resample!) */
      nativeHeight?: number;
      /** Exact camera-projected 3D floor Y coordinates exported by Blender's `world_to_camera_view`! */
      projectedFloor?: BlenderProjectedFloorSync;
      /** Exact 4-corner screen projection of `ActorCard_3D` for razor-sharp 1080p60 hybrid VFX compositing! */
      actorScreenRect?: BlenderActorScreenRectSync;
      /** Exact source crop rect on 1080x1920 canvas mapped 1:1 to `actorScreenRect` */
      actorCropRect?: { x: number; y: number; w: number; h: number };
      /** True when Cycles rendered shadows/reflections (`visible_camera=False`) and Canvas composites 1080p60 foreground */
      hybridCrispOverlay?: boolean;
    }
  >;
  meshyAssetsUsed?: string[];
  cleanup: () => Promise<void>;
}

export async function checkBlender4AvailabilityDirect(): Promise<{
  installed: boolean;
  binaryPath: string | null;
  versionLine: string;
}> {
  const bin = await resolveBlenderBinary();
  if (!bin) {
    return { installed: false, binaryPath: null, versionLine: "" };
  }
  try {
    const { execFile } = await import("child_process");
    const util = await import("util");
    const execFileAsync = util.promisify(execFile);
    const { stdout } = await execFileAsync(bin, ["--version"], { timeout: 8000 });
    return {
      installed: true,
      binaryPath: bin,
      versionLine: String(stdout || "").split(/\r?\n/)[0]?.trim() || "Blender 4.x",
    };
  } catch {
    return { installed: true, binaryPath: bin, versionLine: "Blender 4.x" };
  }
}

export const BLENDER_WORLD_CACHE_SUBDIR = "blender3d_world_cache/v3";
export const BLENDER_STORY_CACHE_SALT = "true_3d_ultra_v5";
export const BLENDER_ULTRA_DEFAULTS = {
  resX: 1080,
  resY: 1920,
  samples: 36,
  framesPerScene: 48,
  maxScenes: 8,
  symbolicQuotaRatio: 0.3,
} as const;
export const LIVE_FRESH_3D_BACKGROUNDS_DEFAULT =
  (process.env.BLENDER_REUSE_STATIC_CACHE || "false").toLowerCase() === "true" ? false : true;

const WORLD_ID_CYCLE = [
  "mosque_courtyard_3d",
  "mountain_valley_3d",
  "desert_dunes_3d",
  "olive_archway_3d",
  "starlit_pillars_3d",
] as const;

export function mapSceneWorldToBlenderWorldId(worldId: string | undefined, sceneIdx: number): string {
  if (worldId === "mosque_courtyard_night" || worldId === "mosque_courtyard_3d") return "mosque_courtyard_3d";
  if (worldId === "mountain_river_valley" || worldId === "mountain_valley_3d") return "mountain_valley_3d";
  if (worldId === "desert_dunes_horizon" || worldId === "desert_dunes_3d") return "desert_dunes_3d";
  if (worldId === "olive_grove_breeze" || worldId === "olive_archway_3d") return "olive_archway_3d";
  if (worldId === "starlit_archway_journey" || worldId === "starlit_pillars_3d") return "starlit_pillars_3d";
  return WORLD_ID_CYCLE[sceneIdx % WORLD_ID_CYCLE.length];
}

async function resolveBlenderBinary(): Promise<string | null> {
  const fs = (await import("fs")).promises;
  const os = await import("os");
  const path = await import("path");
  const { execFile } = await import("child_process");
  const util = await import("util");
  const execFileAsync = util.promisify(execFile);

  const candidates = [
    process.env.BLENDER_PATH,
    path.join(os.homedir(), ".local", "blender-4.2", "blender"),
    "/usr/local/bin/blender",
    "/opt/blender/blender",
    "/usr/bin/blender",
    "blender",
  ].filter((c): c is string => Boolean(c && c.trim()));

  for (const bin of candidates) {
    try {
      if (bin.startsWith("/") || /^[A-Za-z]:[\\/]/.test(bin)) {
        const ok = await fs.access(bin).then(() => true).catch(() => false);
        if (!ok) continue;
      }
      const { stdout } = await execFileAsync(bin, ["--version"], { timeout: 8000 });
      if (stdout && /Blender\s+[34]\./i.test(stdout)) {
        return bin;
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

/**
 * Invokes real headless Blender 4.2 LTS Cycles (`scripts/blender_3d_studio.py`) to render:
 * - High-end 3D Islamic architectural worlds (PBR + OIDN + Fog Glow Bloom)
 * - Real 3D extruded & beveled Top Title (with clean subtle shadow)
 * - Real 3D extruded & beveled Scene Headlines Atlas
 * - Real 3D extruded & beveled Word-Synced Subtitle Atlases (Pearl White + 24K Gold + Sacred)
 *
 * Returns null gracefully if Blender is not installed in the current environment.
 */
export async function renderBlender3DAssetsForVideo(params: {
  plan: MotionStoryboardPlan;
  text3d?: Structured3DTextTrack;
  shouldAbort?: () => boolean;
  onSpawnProcess?: (proc: any) => void;
  onProgress?: (percent0to100: number) => void;
  timeoutMs?: number;
  liveVideoNonce?: number;
  fastQaRepairReuseCache?: boolean;
  maxWorldsOverride?: number;
  skipWorlds?: boolean;
}): Promise<Blender3DAssetBundle | null> {
  if (!import.meta.env?.SSR && typeof process === "undefined") {
    return null;
  }

  const mode = (process.env.BLENDER_3D_MODE || "auto").toLowerCase();
  if (mode === "off" || mode === "disabled" || mode === "false") {
    return null;
  }

  const path = await import("path");
  const fs = (await import("fs")).promises;
  const os = await import("os");
  const crypto = await import("crypto");
  const { spawn } = await import("child_process");

  const scriptPath = path.resolve(process.cwd(), "scripts", "blender_3d_studio.py");
  const hasScript = await fs.access(scriptPath).then(() => true).catch(() => false);
  if (!hasScript) {
    console.warn("[blender-3d] scripts/blender_3d_studio.py not found; skipping Blender 3D pass.");
    return null;
  }

  const blenderBin = await resolveBlenderBinary();
  if (!blenderBin) {
    console.warn("[blender-3d] Blender binary not installed on host; falling back to Canvas 3D renderer.");
    return null;
  }

  // Locate overlap-free Cyrillic 3D font (generated via fontTools.removeOverlaps)
  const fontCandidates = [
    path.resolve(process.cwd(), "public", "fonts", "Montserrat-ExtraBold-3D.ttf"),
    path.resolve(process.cwd(), ".output", "public", "fonts", "Montserrat-ExtraBold-3D.ttf"),
    path.resolve(process.cwd(), "public", "fonts", "Montserrat-ExtraBold.ttf"),
    path.resolve(process.cwd(), ".output", "public", "fonts", "Montserrat-ExtraBold.ttf"),
  ];
  let fontPath = "";
  for (const fp of fontCandidates) {
    if (await fs.access(fp).then(() => true).catch(() => false)) {
      fontPath = fp;
      break;
    }
  }
  if (!fontPath) {
    console.warn("[blender-3d] Montserrat 3D font file not found; falling back to Canvas 3D renderer.");
    return null;
  }

  const outDir = await fs.mkdtemp(path.join(os.tmpdir(), "blender3d_"));
  const cleanup = async () => {
    await fs.rm(outDir, { recursive: true, force: true }).catch(() => {});
  };

  try {
    // 1. Collect unique subtitle words (with sacred flag) across all cues
    const wordMap = new Map<string, { text: string; isSacred: boolean }>();
    if (params.text3d?.cues) {
      for (const cue of params.text3d.cues) {
        let cursor = 0;
        for (const lineStr of cue.lines || []) {
          const tokens = lineStr.split(/\s+/).filter(Boolean);
          for (const tok of tokens) {
            const meta = cue.words?.[cursor];
            cursor++;
            const existing = wordMap.get(tok);
            const isSacred = Boolean(meta?.isSacred) || Boolean(existing?.isSacred);
            wordMap.set(tok, { text: tok, isSacred });
          }
        }
      }
    }

    // 2. Collect headlines per scene
    const headlines = (params.plan.scenes || []).map((sc, idx) => ({
      sceneIndex: sc.index ?? idx,
      headlineTop: sc.headlineTop || "",
      headlineAccent: sc.headlineAccent || "",
    }));

    // 3. Collect distinct 3D worlds (skipped completely when Stage 3 hydrates native 1080p animated shards!)
    const maxWorlds = params.maxWorldsOverride ?? Number(process.env.BLENDER_MAX_WORLDS || 3);
    const chosenWorlds: string[] = [];
    if (!params.skipWorlds) {
      for (let i = 0; i < (params.plan.scenes || []).length; i++) {
        const sc = params.plan.scenes[i];
        const wId = mapSceneWorldToBlenderWorldId(sc.customBlueprint?.world, i);
        if (!chosenWorlds.includes(wId) && chosenWorlds.length < Math.max(1, maxWorlds)) {
          chosenWorlds.push(wId);
        }
      }
      if (chosenWorlds.length === 0) {
        chosenWorlds.push("mosque_courtyard_3d");
      }
    }

    const { getStudioDataDir } = await import("./studio-storage");
    const dataRootDir = await getStudioDataDir();
    const worldCacheDir = path.join(dataRootDir, BLENDER_WORLD_CACHE_SUBDIR);
    const disableWorldDiskCache =
      LIVE_FRESH_3D_BACKGROUNDS_DEFAULT && !params.fastQaRepairReuseCache;
    const liveVideoNonce =
      typeof params.liveVideoNonce === "number" && Number.isFinite(params.liveVideoNonce)
        ? params.liveVideoNonce & 0x7fffffff
        : params.fastQaRepairReuseCache
          ? 0
          : (crypto.randomBytes(4).readUInt32LE(0) & 0x7fffffff) || 1;

    const manifestIn = {
      outputDir: outDir,
      worldCacheDir,
      disableWorldDiskCache,
      liveSeed: liveVideoNonce,
      fontPath,
      paletteId: params.plan.paletteId || "midnight_sapphire",
      titleLines: params.text3d?.titleLines || [],
      headlines,
      skipHeadlinesAtlas: true,
      skipWorlds: Boolean(params.skipWorlds),
      words: Array.from(wordMap.values()),
      worlds: chosenWorlds,
      worldResX: Number(process.env.BLENDER_WORLD_WIDTH || 576),
      worldResY: Number(process.env.BLENDER_WORLD_HEIGHT || 1024),
      worldSamples: Number(process.env.BLENDER_WORLD_SAMPLES || 6),
    };

    const manifestPath = path.join(outDir, "manifest_in.json");
    await fs.writeFile(manifestPath, JSON.stringify(manifestIn, null, 2), "utf-8");

    console.log(
      `[blender-3d] Launching Blender 4.2 Cycles Studio (${chosenWorlds.length} 3D worlds, ${manifestIn.words.length} unique 3D subtitle words, ${headlines.length} 3D headlines, palette=${manifestIn.paletteId})...`,
    );

    const timeoutMs = params.timeoutMs ?? 10 * 60 * 1000;

    await new Promise<void>((resolve, reject) => {
      const child = spawn(
        blenderBin,
        ["--background", "--factory-startup", "--python-exit-code", "1", "--python", scriptPath, "--", manifestPath],
        {
          stdio: ["ignore", "pipe", "pipe"],
          env: { ...process.env },
        },
      );

      params.onSpawnProcess?.(child);

      let stderrTail = "";
      let stdoutTail = "";

      const handleChunk = (text: string) => {
        for (const rawLine of text.split(/\r?\n/)) {
          const line = rawLine.trim();
          if (!line) continue;
          if (line.startsWith("BLENDER_PROGRESS:")) {
            const parts = line.split(":");
            const pct = Number(parts[1]);
            const lbl = parts.slice(2).join(":");
            if (Number.isFinite(pct)) {
              params.onProgress?.(Math.max(0, Math.min(100, pct)));
            }
            console.log(`[blender-3d] ${pct}% — ${lbl}`);
          } else if (line.startsWith("BLENDER_STUDIO_OK")) {
            console.log(`[blender-3d] ${line}`);
          }
        }
      };

      child.stdout?.on("data", (chunk: Buffer) => {
        const s = chunk.toString("utf-8");
        stdoutTail = (stdoutTail + s).slice(-2000);
        handleChunk(s);
      });

      child.stderr?.on("data", (chunk: Buffer) => {
        stderrTail = (stderrTail + chunk.toString("utf-8")).slice(-2000);
      });

      const abortPoll = setInterval(() => {
        if (params.shouldAbort?.()) {
          clearInterval(abortPoll);
          clearTimeout(timer);
          try {
            child.kill("SIGKILL");
          } catch {}
          reject(new Error("RENDER_ABORTED_BY_USER"));
        }
      }, 600);

      const timer = setTimeout(() => {
        clearInterval(abortPoll);
        try {
          child.kill("SIGKILL");
        } catch {}
        reject(new Error(`Blender 3D Studio timed out after ${Math.round(timeoutMs / 1000)}s`));
      }, timeoutMs);

      child.on("error", (err) => {
        clearInterval(abortPoll);
        clearTimeout(timer);
        reject(err);
      });

      child.on("close", (code) => {
        clearInterval(abortPoll);
        clearTimeout(timer);
        if (params.shouldAbort?.()) {
          reject(new Error("RENDER_ABORTED_BY_USER"));
        } else if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Blender exited with code ${code}: ${stderrTail || stdoutTail}`));
        }
      });
    });

    const outJsonPath = path.join(outDir, "manifest_out.json");
    const manifestOut: Blender3DManifestOut = JSON.parse(await fs.readFile(outJsonPath, "utf-8"));
    return {
      outputDir: outDir,
      manifest: manifestOut,
      cleanup,
    };
  } catch (err: any) {
    await cleanup();
    if (String(err?.message || "").includes("RENDER_ABORTED_BY_USER")) {
      throw err;
    }
    console.warn("[blender-3d] Blender 3D Studio error (falling back cleanly to Canvas 3D):", err);
    return null;
  }
}

/**
 * Invokes the TRUE ANIMATED Meshy + Blender 4.2 LTS Cycles Story Engine (`scripts/blender_3d_story_animator.py`)
 * alongside the 3D Typography pass (`scripts/blender_3d_studio.py`), automatically loading all cached
 * Meshy `.glb` PBR 3D models from `~/.islamicreels_jobs/meshy_3d_assets/` and rendering real multi-frame
 * animated 3D story sequences per spoken beat!
 */
export async function renderMeshyBlender3DStoryBundle(params: {
  plan: MotionStoryboardPlan;
  text3d?: Structured3DTextTrack;
  titleText?: string;
  characterMode?: "shaykh_3d_halal" | "faceless_silhouettes" | "none";
  shouldAbort?: () => boolean;
  onSpawnProcess?: (proc: any) => void;
  onProgress?: (percent0to100: number) => void;
  timeoutMs?: number;
  /** When true (during urgent Post-Render QA self-repair), reuses existing cached Ultra 3D worlds in 0.1s! */
  fastQaRepairReuseCache?: boolean;
  /** Force full 1080p Ultra-Crisp pass (disables cache reuse and boosts Cycles samples on QA blur recovery). */
  forceUltraCrispPass?: boolean;
  /** When true (during QA self-repair after a 3D character clipping/pose defect), remap beats onto clean symbolic Stage 2 shards. */
  qaAvoidNative3DCharacterShards?: boolean;
  /** Optional directory containing pre-rendered 8-way GitHub Actions matrix shards (Stage 3 Assemble). */
  preRenderedShardsDir?: string;
  /** Optional: when set, writes sharded manifest_in.json + beat map to this dir and returns early (Stage 1 Prepare). */
  exportShardsManifestDir?: string;
}): Promise<Blender3DAssetBundle | null> {
  if (!import.meta.env?.SSR && typeof process === "undefined") {
    return null;
  }
  const characterMode = params.characterMode || "shaykh_3d_halal";
  const effectivePreRenderedShardsDir = (
    params.preRenderedShardsDir ||
    process.env.BLENDER_PRERENDERED_SHARDS_DIR ||
    ""
  ).trim();
  const skipLocalBlenderCheck = Boolean(
    effectivePreRenderedShardsDir ||
      params.exportShardsManifestDir ||
      process.env.COLAB_GPU_WORKER_URL ||
      process.env.BLENDER_GPU_WORKER_URL,
  );

  const blenderBin = await resolveBlenderBinary();
  if (!blenderBin && !skipLocalBlenderCheck) {
    console.warn("[meshy-blender-3d] Blender 4.2 binary not installed locally; falling back cleanly.");
    return null;
  }

  const path = await import("path");
  const fs = (await import("fs")).promises;
  const os = await import("os");
  const crypto = await import("crypto");
  const { spawn } = await import("child_process");

  const storyScriptPath = path.resolve(process.cwd(), "scripts", "blender_3d_story_animator.py");
  const hasStoryScript = await fs.access(storyScriptPath).then(() => true).catch(() => false);
  if (!hasStoryScript) {
    console.warn("[meshy-blender-3d] scripts/blender_3d_story_animator.py missing; falling back.");
    return null;
  }

  // Read Stage 1 shard_beat_map.json up front so Stage 3 reuses Stage 1's exact liveVideoNonce & sceneCount!
  let preRenderedBeatMapMeta: { liveVideoNonce?: number; sceneCount?: number } | null = null;
  if (effectivePreRenderedShardsDir) {
    try {
      const bmRaw = JSON.parse(
        await fs.readFile(path.join(path.resolve(effectivePreRenderedShardsDir), "shard_beat_map.json"), "utf-8"),
      );
      if (bmRaw && typeof bmRaw === "object") {
        preRenderedBeatMapMeta = {
          liveVideoNonce: typeof bmRaw.liveVideoNonce === "number" ? bmRaw.liveVideoNonce : undefined,
          sceneCount: typeof bmRaw.sceneCount === "number" ? bmRaw.sceneCount : undefined,
        };
      }
    } catch {}
  }

  const liveFreshMode =
    (LIVE_FRESH_3D_BACKGROUNDS_DEFAULT && !params.fastQaRepairReuseCache) || Boolean(params.forceUltraCrispPass);
  const liveVideoNonce =
    typeof preRenderedBeatMapMeta?.liveVideoNonce === "number" && preRenderedBeatMapMeta.liveVideoNonce > 0
      ? preRenderedBeatMapMeta.liveVideoNonce & 0x7fffffff
      : params.fastQaRepairReuseCache && !params.forceUltraCrispPass
        ? 0
        : (crypto.randomBytes(4).readUInt32LE(0) & 0x7fffffff) || 1;

  // 1. Render 3D Typography (Title + Word-Synced 3D Subtitle Atlases) via Blender 3D Studio
  //    (Skipped during Stage 1 Prepare; skips unused static 576x1024 3D worlds when hydrating Stage 2 1080p shards!)
  const baseBundle =
    params.exportShardsManifestDir || !blenderBin
      ? null
      : await renderBlender3DAssetsForVideo({
          plan: params.plan,
          text3d: params.text3d,
          shouldAbort: params.shouldAbort,
          onSpawnProcess: params.onSpawnProcess,
          onProgress: (p) => params.onProgress?.(Math.round(p * 0.35)),
          timeoutMs: params.timeoutMs,
          liveVideoNonce,
          fastQaRepairReuseCache: params.fastQaRepairReuseCache && !params.forceUltraCrispPass,
          maxWorldsOverride: process.env.BLENDER_MAX_WORLDS ? Number(process.env.BLENDER_MAX_WORLDS) : 1,
          skipWorlds: Boolean(effectivePreRenderedShardsDir),
        });

  const storyOutDir = params.exportShardsManifestDir
    ? path.resolve(params.exportShardsManifestDir)
    : await fs.mkdtemp(path.join(os.tmpdir(), "meshy_blender3d_story_"));
  await fs.mkdir(storyOutDir, { recursive: true });
  const cleanupAll = async () => {
    if (!params.exportShardsManifestDir) {
      await fs.rm(storyOutDir, { recursive: true, force: true }).catch(() => {});
    }
    if (baseBundle) await baseBundle.cleanup().catch(() => {});
  };

  try {
    // 2. Gather FREE Poly Haven CC0 4K HDRI + 2K/4K PBR textures + Halal 3D GLTF models
    const paletteId = params.plan.paletteId || "midnight_sapphire";
    const [meshyAssets, polyhavenPack, mixamoAnimations] = await Promise.all([
      getAvailableMeshyGlbMapDirect(),
      getPolyHavenPackForBlenderDirect(paletteId, {
        autoDownloadIfMissing: process.env.POLYHAVEN_AUTO_DOWNLOAD !== "false",
        timeoutMs: 120000,
      }).catch(() => ({ hdriPath: null, hdriId: null, textures: {}, models: {}, allHdris: {} })),
      getAvailableMixamoAnimationMapDirect().catch(() => ({} as Record<string, string>)),
    ]);

    const combined3DModels: Record<string, string> = {
      ...(polyhavenPack.models || {}),
      ...meshyAssets,
    };

    const { execFile } = await import("child_process");
    const util = await import("util");
    const execFileAsync = util.promisify(execFile);

    // 3. Nur Cinema 10.0 — Theatrical 1080x1920 Native 24fps Profile (ZERO 540p blur, ZERO FFmpeg minterpolate!):
    //    - Default: 1080x1920 native lossless PNG, 36+ Cycles spp + OpenPGL + OIDN RGB_ALBEDO_NORMAL + Mist Depth Bokeh
    //    - 48 native frames/scene (true 24fps cinema motion) + optional Neural RIFE v4.25 (max 2x -> 48fps)
    const embedActorIn3D =
      characterMode === "faceless_silhouettes" &&
      !params.fastQaRepairReuseCache &&
      (process.env.BLENDER_EMBED_3D_ACTOR || "true").toLowerCase() !== "false";
    const maxUniqueEmptyScenes = Math.max(
      1,
      Number(process.env.BLENDER_STORY_MAX_SCENES || BLENDER_ULTRA_DEFAULTS.maxScenes),
    );
    const maxEmbeddedActorScenes = Math.max(0, Number(process.env.BLENDER_STORY_MAX_EMBEDDED_SCENES || 6));
    const resX = Math.max(
      810,
      Number(process.env.BLENDER_STORY_WIDTH || BLENDER_ULTRA_DEFAULTS.resX),
    );
    const resY = Math.max(
      1440,
      Number(process.env.BLENDER_STORY_HEIGHT || BLENDER_ULTRA_DEFAULTS.resY),
    );
    const baseSamples = Number(process.env.BLENDER_STORY_SAMPLES || BLENDER_ULTRA_DEFAULTS.samples);
    const samples = params.forceUltraCrispPass ? Math.max(48, baseSamples + 12) : Math.max(28, baseSamples);
    const framesPerScene = Math.max(
      16,
      Number(process.env.BLENDER_STORY_FRAMES || BLENDER_ULTRA_DEFAULTS.framesPerScene),
    );
    const maxTotalSec = Number(process.env.BLENDER_STORY_SOFT_BUDGET_SEC || 1800);

    let prevStory: Blender3DStorySceneId | undefined;
    const usedStoryCounts = new Map<Blender3DStorySceneId, number>();
    const planScenes = params.plan.scenes || [];
    const allBeatChoices = planScenes.map((sc, idx) => {
      if (sc.blenderStoryScene) {
        let safeStoryScene = sanitizeBlender3DStorySceneChoice(
          sc.blenderStoryScene,
          `${sc.spokenText || ""} ${sc.actionSummaryBg || ""} ${sc.headlineTop || ""} ${sc.headlineAccent || ""}`,
          params.titleText || "",
          idx,
        );
        if ((usedStoryCounts.get(safeStoryScene) || 0) >= 1 && usedStoryCounts.size < 20) {
          const alt = pickBlender3DStorySceneForText(
            `${sc.spokenText || ""} ${sc.actionSummaryBg || ""} ${sc.headlineTop || ""}`,
            params.titleText || "",
            idx,
            prevStory,
            usedStoryCounts,
          );
          safeStoryScene = alt.storyScene;
        }
        prevStory = safeStoryScene;
        usedStoryCounts.set(safeStoryScene, (usedStoryCounts.get(safeStoryScene) || 0) + 1);
        return {
          index: sc.index ?? idx,
          scene: sc,
          storyScene: safeStoryScene,
        };
      }
      const picked = pickBlender3DStorySceneForText(
        `${sc.spokenText || ""} ${sc.actionSummaryBg || ""}`,
        params.titleText || "",
        idx,
        prevStory,
        usedStoryCounts,
      );
      prevStory = picked.storyScene;
      return {
        index: sc.index ?? idx,
        scene: sc,
        storyScene: picked.storyScene,
      };
    });

    // 4. Permanent Smart Disk Cache for reusable empty 3D worlds (v4 + stage_floor_v2 = Honed character-harmonious stage floor)
    //    Bespoke per-sentence embedded-actor Cycles clips stay in temp `storyOutDir` (0 VPS disk bloat!).
    const assetsHash = crypto
      .createHash("md5")
      .update(
        JSON.stringify({
          salt: "stage_floor_v2",
          version: BLENDER_STORY_CACHE_SALT,
          hdri: polyhavenPack.hdriId || "none",
          tex: Object.keys(polyhavenPack.textures || {}).sort(),
          models: Object.entries(combined3DModels).sort(),
        }),
      )
      .digest("hex")
      .slice(0, 8);
    const { getStudioDataDir } = await import("./studio-storage");
    const dataRootDir = await getStudioDataDir();
    const storyCacheRoot = path.join(dataRootDir, "blender3d_story_cache", "v3");
    if (!liveFreshMode) {
      await fs.mkdir(storyCacheRoot, { recursive: true });
    }

    const cacheDirForScene = (
      storyScene: Blender3DStorySceneId,
      live3DSpec?: Record<string, any> | null,
    ) => {
      const floorKey = String(live3DSpec?.floorStyle || "std").replace(/[^a-z0-9_]/gi, "").slice(0, 18) || "std";
      const camKey = String(live3DSpec?.cameraStyle || "std").replace(/[^a-z0-9_]/gi, "").slice(0, 18) || "std";
      const charKey = `${String(live3DSpec?.characterMode || characterMode).slice(0, 10)}_${live3DSpec?.symbolicOnly ? "sym" : String(live3DSpec?.shaykhPose || "dua").slice(0, 8)}`;
      return path.join(storyCacheRoot, `${paletteId}_${storyScene}_${floorKey}_${camKey}_${charKey}_${BLENDER_STORY_CACHE_SALT}_${assetsHash}`);
    };

    const readCachedSceneBundle = async (
      dir: string,
    ): Promise<{ frames: string[]; projectedFloor?: BlenderProjectedFloorSync; native3DCharacter?: boolean }> => {
      try {
        const list = (await fs.readdir(dir))
          .filter((f) => /\.(jpe?g|png)$/i.test(f))
          .sort()
          .map((f) => path.join(dir, f));
        if (list.length < 48) return { frames: [] };
        let projectedFloor: BlenderProjectedFloorSync | undefined;
        try {
          projectedFloor = JSON.parse(await fs.readFile(path.join(dir, "projectedFloor.json"), "utf-8"));
        } catch {}
        let native3DCharacter: boolean | undefined;
        try {
          const meta = JSON.parse(await fs.readFile(path.join(dir, "sceneMeta.json"), "utf-8"));
          if (typeof meta?.native3DCharacter === "boolean") {
            native3DCharacter = meta.native3DCharacter;
          }
        } catch {}
        return { frames: list, projectedFloor, native3DCharacter };
      } catch {
        return { frames: [] };
      }
    };

    type RenderSceneTask = {
      index: number;
      storyScene: Blender3DStorySceneId;
      actorCard?: BlenderEmbeddedActorCardSpec | null;
      live3DSpec?: Record<string, any> | null;
      frameCount?: number;
    };

    const renderedByIdx = new Map<
      number,
      {
        storyScene: Blender3DStorySceneId;
        frameFiles: string[];
        embedded3DActor: boolean;
        native3DCharacter?: boolean;
        nativeWidth?: number;
        nativeHeight?: number;
        projectedFloor?: BlenderProjectedFloorSync;
        actorScreenRect?: BlenderActorScreenRectSync;
        actorCropRect?: { x: number; y: number; w: number; h: number };
        hybridCrispOverlay?: boolean;
      }
    >();
    const scenesToRender: RenderSceneTask[] = [];
    const sceneToRenderedIndex = new Map<number, number>();
    const emptyWorldToIndex = new Map<Blender3DStorySceneId, number>();
    const emptyWorldsList: Array<{ index: number; storyScene: Blender3DStorySceneId; symbolicOnly: boolean }> = [];

    // 4b. TRUE 2D-IN-3D RAYTRACED ACTOR PIPELINE (faceless_silhouettes only; shaykh_3d_halal uses native 3D Cycles Shaykh geometry!)
    let exporterMod: typeof import("./blender-3d-actor-exporter") | null = null;
    if (embedActorIn3D) {
      try {
        exporterMod = await import("./blender-3d-actor-exporter");
      } catch (expErr) {
        console.warn("[meshy-blender-3d] Actor card exporter unavailable, falling back to world-only:", expErr);
      }
    }

    let embeddedCount = 0;
    const emptyVariantToIndex = new Map<string, number>();

    // Fast QA Self-Repair Cache Index: discover all already-rendered 1080p45 Cycles 3D worlds in v3 cache
    // so an urgent in-place QA repair reuses real raytraced 3D worlds in ~0.1s instead of waiting 45 min!
    let preScannedCacheDirs: string[] = [];
    if (params.fastQaRepairReuseCache) {
      try {
        const entries = await fs.readdir(storyCacheRoot, { withFileTypes: true });
        for (const ent of entries) {
          if (!ent.isDirectory() || !ent.name.includes(BLENDER_STORY_CACHE_SALT)) continue;
          const fullD = path.join(storyCacheRoot, ent.name);
          const check = await readCachedSceneBundle(fullD);
          if (check.frames.length >= 48) {
            preScannedCacheDirs.push(fullD);
          }
        }
      } catch {}
    }

    const PURE_SYMBOLIC_METAPHOR_SCENES = new Set<Blender3DStorySceneId>([
      "story_mizan_scales_judgment",
      "story_quran_revelation_light",
      "story_breaking_chains_freedom",
      "story_hourglass_asr_time",
      "story_growing_olive_barakah",
      "story_ark_waves_tawakkul",
      "story_parting_sea_storm",
      "story_cave_boulder_opening",
      "story_starlit_observatory",
      "story_sundial_stone_pavilion",
    ]);

    const resolveBeatDirection = (beat: (typeof allBeatChoices)[number], procSeedVal: number) => {
      const strictSacredSymbolic =
        characterMode === "none" ||
        Boolean(beat.scene.liveFramePrompt?.symbolicOnly) ||
        requiresSymbolicOnlyAction(
          beat.scene.spokenText || "",
          params.titleText || "",
          `${beat.scene.headlineTop || ""} ${beat.scene.headlineAccent || ""}`,
        );
      const directorRequestedNoChar =
        beat.scene.liveFramePrompt?.useCharacter === false &&
        (characterMode !== "shaykh_3d_halal" || PURE_SYMBOLIC_METAPHOR_SCENES.has(beat.storyScene));
      const isBeatSymbolic = strictSacredSymbolic || directorRequestedNoChar;
      const combinedText = [
        beat.scene.spokenText,
        beat.scene.actionSummaryBg,
        beat.scene.headlineTop,
        beat.scene.headlineAccent,
      ]
        .filter(Boolean)
        .join(" ");
      const dir = resolveShaykhStoryDirection({
        text: combinedText,
        environmentHint: beat.storyScene,
        shotIndex: beat.index,
        videoSeed: procSeedVal || beat.index + 7,
        symbolicOnly: isBeatSymbolic,
      });
      const txtLower = combinedText.toLowerCase();
      const isDesertOrSummit =
        beat.storyScene === "story_desert_well_oasis" ||
        beat.storyScene === "story_desert_caravan_path" ||
        beat.storyScene === "story_mountain_fajr_summit" ||
        beat.storyScene === "story_cave_boulder_opening";
      const isGateStory =
        beat.storyScene === "story_sanctuary_gate_opening" ||
        /врат|порт|отваря|дженнет|милост/iu.test(txtLower);
      const isHorizonContemplation =
        isDesertOrSummit ||
        beat.storyScene === "story_starlit_observatory" ||
        beat.storyScene === "story_ark_waves_tawakkul" ||
        /небе|звезд|слънц|хоризонт|планин|пустин|море|размис|творени/iu.test(txtLower);

      const shaykhPose =
        dir.action === "symbolic_no_human" || dir.symbolicOnly
          ? "none"
          : dir.action === "salah_ruku_sujood"
            ? "salah"
            : dir.action === "sit_read_mushaf"
              ? "sit_read"
              : dir.action === "walk_and_give_sadaqah"
                ? "give_sadaqah"
                : dir.action === "greet_brother_salam"
                  ? "two_brothers_salam"
                  : dir.action === "perform_wudu"
                    ? "perform_wudu"
                    : isGateStory
                      ? "open_gate"
                      : isHorizonContemplation
                        ? (beat.index % 2 === 0 ? "gaze_horizon" : "walk_staff")
                        : dir.action === "walk_lantern_sabr"
                          ? (isDesertOrSummit ? "walk_staff" : "walk_lantern")
                          : "dua";

      const pixarArchetype =
        isDesertOrSummit || shaykhPose === "walk_staff" || shaykhPose === "gaze_horizon"
          ? "traveler_hooded"
          : shaykhPose === "sit_read" || shaykhPose === "perform_wudu" || beat.index % 3 === 1
            ? "seeker_emerald"
            : "elder_scholar";

      const pixarShawlStyle =
        pixarArchetype === "traveler_hooded"
          ? "desert_hood"
          : pixarArchetype === "seeker_emerald"
            ? "kufi_seeker"
            : (procSeedVal % 3 === 0 ? "shimagh_igal" : "imamah_turban");

      return {
        symbolicOnly: Boolean(dir.symbolicOnly || characterMode === "none"),
        shaykhPose,
        pixarArchetype,
        bishtTheme: dir.bishtTheme,
        shawlStyle: pixarShawlStyle,
        hasSecondBrother: Boolean(
          (dir.hasSecondBrother || shaykhPose === "give_sadaqah" || shaykhPose === "two_brothers_salam") &&
            !dir.symbolicOnly &&
            characterMode === "shaykh_3d_halal",
        ),
      };
    };

    const minEmptyPool =
      allBeatChoices.length > maxUniqueEmptyScenes
        ? Math.min(maxUniqueEmptyScenes, Math.min(4, Math.max(2, Math.ceil(maxUniqueEmptyScenes * 0.5))))
        : 0;
    const effectiveMaxEmbedded =
      allBeatChoices.length > maxUniqueEmptyScenes
        ? Math.max(0, Math.min(maxEmbeddedActorScenes, maxUniqueEmptyScenes - minEmptyPool))
        : maxEmbeddedActorScenes;

    const selectedLiveEmbedSet = new Set<number>();
    const selectedLiveEmptySet = new Set<number>();
    const deferredLiveOverflowBeats: Array<(typeof allBeatChoices)[number] & { symbolicOnly: boolean }> = [];

    if (liveFreshMode) {
      const pickEvenDistinct = (pool: typeof allBeatChoices, limit: number, target: Set<number>) => {
        if (limit <= 0 || pool.length === 0) return;
        if (pool.length <= limit) {
          for (const b of pool) target.add(b.index);
          return;
        }
        const seenScenes = new Set<string>();
        for (const b of allBeatChoices) {
          if (target.has(b.index)) seenScenes.add(b.storyScene);
        }
        const targetEnd = target.size + limit;
        for (let k = 0; k < limit * 2 && target.size < targetEnd; k++) {
          const pos = Math.min(pool.length - 1, Math.floor(((k + 0.5) * pool.length) / (limit * 2)));
          const cand = pool[pos];
          if (!target.has(cand.index) && !seenScenes.has(cand.storyScene)) {
            target.add(cand.index);
            seenScenes.add(cand.storyScene);
          }
        }
        for (let k = 0; k < pool.length && target.size < targetEnd; k++) {
          const pos = Math.min(pool.length - 1, Math.floor(((k + 0.5) * pool.length) / pool.length));
          if (!target.has(pool[pos].index)) target.add(pool[pos].index);
        }
      };

      const heroPool =
        embedActorIn3D && exporterMod
          ? allBeatChoices.filter(
              (b) =>
                (b.scene.liveFramePrompt?.symbolicOnly === false && b.scene.liveFramePrompt?.useCharacter !== false) ||
                allBeatChoices.length <= 4,
            )
          : [];
      pickEvenDistinct(heroPool, Math.min(effectiveMaxEmbedded, maxUniqueEmptyScenes), selectedLiveEmbedSet);
      const remainingBudget = Math.max(0, maxUniqueEmptyScenes - selectedLiveEmbedSet.size);
      const nonEmbedPool = allBeatChoices.filter((b) => !selectedLiveEmbedSet.has(b.index));
      if (characterMode === "shaykh_3d_halal" && nonEmbedPool.length > 0 && remainingBudget > 0) {
        const symbolicPool = nonEmbedPool.filter(
          (b) => resolveBeatDirection(b, (liveVideoNonce ^ Math.imul(b.index, 2654435761)) & 0x7fffffff).symbolicOnly,
        );
        const pixarCharacterPool = nonEmbedPool.filter(
          (b) => !resolveBeatDirection(b, (liveVideoNonce ^ Math.imul(b.index, 2654435761)) & 0x7fffffff).symbolicOnly,
        );
        // Cinematic 70/30 balance: ~70% Pixar/Bilal Hero 3.0 scenes + ~30% monumental character-free symbolic worlds
        // (Prophets ﷺ, Angels, Sahabah, Mizan, Quran, Parting Sea).
        const symbolicQuota =
          symbolicPool.length === 0
            ? 0
            : pixarCharacterPool.length === 0
              ? remainingBudget
              : Math.min(
                  symbolicPool.length,
                  Math.max(1, Math.min(3, Math.round(remainingBudget * BLENDER_ULTRA_DEFAULTS.symbolicQuotaRatio))),
                );
        const pixarQuota = Math.max(0, remainingBudget - symbolicQuota);
        pickEvenDistinct(pixarCharacterPool, pixarQuota, selectedLiveEmptySet);
        pickEvenDistinct(symbolicPool, symbolicQuota, selectedLiveEmptySet);
        // Fill any leftover budget if either sub-pool was smaller than its quota
        const leftover = Math.max(0, remainingBudget - selectedLiveEmptySet.size);
        if (leftover > 0) {
          pickEvenDistinct(
            nonEmbedPool.filter((b) => !selectedLiveEmptySet.has(b.index)),
            leftover,
            selectedLiveEmptySet,
          );
        }
      } else {
        pickEvenDistinct(nonEmbedPool, remainingBudget, selectedLiveEmptySet);
      }
    }

    for (const beat of allBeatChoices) {
      const rawLiveSpec = beat.scene.liveFramePrompt?.live3DSpec || null;
      const beatSeedMix = (liveVideoNonce ^ Math.imul(beat.index, 2654435761)) & 0x7fffffff;
      const baseProcSeed = Number(rawLiveSpec?.proceduralSeed ?? 0) & 0x7fffffff;
      const mixedProcSeed = liveFreshMode
        ? ((baseProcSeed ^ beatSeedMix) & 0x7fffffff) || ((liveVideoNonce + beat.index + 1) & 0x7fffffff) || 1
        : baseProcSeed;
      const beatDir = resolveBeatDirection(beat, mixedProcSeed);
      const liveSpec: Record<string, any> = {
        ...(rawLiveSpec || {}),
        ...(liveFreshMode ? { proceduralSeed: mixedProcSeed } : {}),
        characterMode,
        symbolicOnly: beatDir.symbolicOnly,
        shaykhPose: beatDir.shaykhPose,
        pixarArchetype: beatDir.pixarArchetype,
        bishtTheme: beatDir.bishtTheme,
        shawlStyle: beatDir.shawlStyle,
        hasSecondBrother: beatDir.hasSecondBrother,
      };

      const wantsCharacterHero =
        !beatDir.symbolicOnly &&
        beat.scene.liveFramePrompt?.symbolicOnly === false &&
        beat.scene.liveFramePrompt?.useCharacter !== false;
      const shouldEmbedRaytracedActor =
        embedActorIn3D &&
        exporterMod &&
        (liveFreshMode
          ? selectedLiveEmbedSet.has(beat.index)
          : embeddedCount < effectiveMaxEmbedded && (wantsCharacterHero || allBeatChoices.length <= 4));

      if (shouldEmbedRaytracedActor && exporterMod) {
        try {
          const actorCard = await exporterMod.exportSceneActorCardSequenceForBlender({
            scene: beat.scene,
            palette: params.plan.palette,
            storyScene: beat.storyScene,
            outDir: storyOutDir,
            frameCount: framesPerScene,
            titleText: params.titleText,
          });
          if (actorCard && actorCard.frameFiles.length > 0) {
            scenesToRender.push({
              index: beat.index,
              storyScene: beat.storyScene,
              actorCard,
              live3DSpec: liveSpec,
            });
            sceneToRenderedIndex.set(beat.index, beat.index);
            embeddedCount++;
            continue;
          }
        } catch (cardErr) {
          console.warn(
            `[meshy-blender-3d] Actor card export fallback for scene #${beat.index + 1}:`,
            cardErr instanceof Error ? cardErr.message : cardErr,
          );
        }
        if (liveFreshMode && scenesToRender.length < maxUniqueEmptyScenes) {
          selectedLiveEmptySet.add(beat.index);
        }
      }

      // 100% Live Fresh Mode (default): selected beats render fresh live into temp `storyOutDir`
      // with unique `proceduralSeed` (strictly capped at BLENDER_STORY_MAX_SCENES total scenes),
      // while overflow beats share distinct non-consecutive 3D worlds from the live pool!
      if (liveFreshMode) {
        if (
          selectedLiveEmptySet.has(beat.index) ||
          (scenesToRender.length < Math.min(maxUniqueEmptyScenes, allBeatChoices.length) &&
            !selectedLiveEmbedSet.has(beat.index) &&
            selectedLiveEmptySet.size === 0)
        ) {
          emptyWorldsList.push({ index: beat.index, storyScene: beat.storyScene, symbolicOnly: beatDir.symbolicOnly });
          emptyWorldToIndex.set(beat.storyScene, beat.index);
          sceneToRenderedIndex.set(beat.index, beat.index);
          scenesToRender.push({
            index: beat.index,
            storyScene: beat.storyScene,
            live3DSpec: liveSpec,
          });
        } else {
          deferredLiveOverflowBeats.push({ ...beat, symbolicOnly: beatDir.symbolicOnly });
        }
        continue;
      }

      // Legacy / Fast QA Repair Content-Addressed Cache path (only when BLENDER_REUSE_STATIC_CACHE=true or fastQaRepairReuseCache=true)
      let variantCacheDir = cacheDirForScene(beat.storyScene, liveSpec);
      if (params.fastQaRepairReuseCache && preScannedCacheDirs.length > 0) {
        const exactCheck = await readCachedSceneBundle(variantCacheDir);
        if (exactCheck.frames.length < 48) {
          const baseNames = preScannedCacheDirs.map((d) => ({ dir: d, name: path.basename(d) }));
          const palAndScene = baseNames.find((x) => x.name.startsWith(`${paletteId}_${beat.storyScene}_`));
          const anySameScene = baseNames.find((x) => x.name.includes(`_${beat.storyScene}_`));
          const samePalPool = baseNames.filter((x) => x.name.startsWith(`${paletteId}_`));
          const chosenFallback =
            palAndScene ||
            anySameScene ||
            (samePalPool.length > 0 ? samePalPool[beat.index % samePalPool.length] : baseNames[beat.index % baseNames.length]);
          if (chosenFallback) {
            variantCacheDir = chosenFallback.dir;
          }
        }
      }
      const existingIdx = emptyVariantToIndex.get(variantCacheDir);
      if (existingIdx !== undefined) {
        sceneToRenderedIndex.set(beat.index, existingIdx);
      } else if (emptyWorldsList.length < maxUniqueEmptyScenes) {
        emptyWorldsList.push({ index: beat.index, storyScene: beat.storyScene, symbolicOnly: beatDir.symbolicOnly });
        emptyVariantToIndex.set(variantCacheDir, beat.index);
        emptyWorldToIndex.set(beat.storyScene, beat.index);
        sceneToRenderedIndex.set(beat.index, beat.index);
        const cachedBundle = await readCachedSceneBundle(variantCacheDir);
        if (cachedBundle.frames.length >= 48) {
          renderedByIdx.set(beat.index, {
            storyScene: beat.storyScene,
            frameFiles: cachedBundle.frames,
            embedded3DActor: false,
            native3DCharacter: cachedBundle.native3DCharacter ?? (characterMode !== "faceless_silhouettes"),
            projectedFloor: cachedBundle.projectedFloor,
          });
        } else {
          scenesToRender.push({
            index: beat.index,
            storyScene: beat.storyScene,
            live3DSpec: liveSpec,
          });
        }
      } else {
        const sameSym = emptyWorldsList.filter((w) => w.symbolicOnly === beatDir.symbolicOnly);
        const targetList = sameSym.length > 0 ? sameSym : emptyWorldsList;
        const reuseTarget = targetList[beat.index % targetList.length];
        sceneToRenderedIndex.set(beat.index, reuseTarget.index);
      }
    }

    if (deferredLiveOverflowBeats.length > 0) {
      const pool =
        emptyWorldsList.length > 0
          ? emptyWorldsList
          : scenesToRender.map((s) => ({
              index: s.index,
              storyScene: s.storyScene,
              symbolicOnly: Boolean(s.live3DSpec?.symbolicOnly),
            }));
      // Track usage counts per rendered shard so ALL 8 rendered scenes distribute evenly across 25 beats
      // (fixes legacy shared-rot bug where symbolic length-2 pool reset rot to 0/1 and starved shards 8/10/12!)
      const usageCount = new Map<number, number>();
      for (const w of pool) usageCount.set(w.index, 0);
      for (const targetIdx of sceneToRenderedIndex.values()) {
        usageCount.set(targetIdx, (usageCount.get(targetIdx) || 0) + 1);
      }
      for (const beat of deferredLiveOverflowBeats) {
        const prevIdx = sceneToRenderedIndex.get(beat.index - 1);
        const nextIdx = sceneToRenderedIndex.get(beat.index + 1);
        const sameSymPool = pool.filter((w) => w.symbolicOnly === beat.symbolicOnly);
        const matchPool = sameSymPool.length > 0 ? sameSymPool : pool;
        const nonAdjacent = matchPool.filter((w) => w.index !== prevIdx && w.index !== nextIdx);
        const candidates = nonAdjacent.length > 0 ? nonAdjacent : matchPool.filter((w) => w.index !== prevIdx);
        const finalCands = candidates.length > 0 ? candidates : matchPool;

        // Sort strictly by lowest usageCount first (preferring exact storyScene match only as tie-breaker!)
        const sorted = [...finalCands].sort((a, b) => {
          const ua = usageCount.get(a.index) || 0;
          const ub = usageCount.get(b.index) || 0;
          if (ua !== ub) return ua - ub;
          const ma = a.storyScene === beat.storyScene ? 0 : 1;
          const mb = b.storyScene === beat.storyScene ? 0 : 1;
          if (ma !== mb) return ma - mb;
          return a.index - b.index;
        });
        const chosen = sorted[0];
        if (chosen) {
          sceneToRenderedIndex.set(beat.index, chosen.index);
          usageCount.set(chosen.index, (usageCount.get(chosen.index) || 0) + 1);
        }
      }
    }

    // Helper: optionally apply strict <=2x Neural RIFE v4.25 (ONNX, lossless PNG) & lossless Lanczos3 upscale ONLY if < 1080p
    const finalizeLosslessSceneFrames = async (
      rawFramesDir: string,
      outSceneDir: string,
      nativeW: number,
      nativeH: number,
      label: string,
      explicitFrameFiles?: string[],
    ): Promise<string[]> => {
      let currentFiles: string[] = [];
      let currentDir = rawFramesDir;
      if (Array.isArray(explicitFrameFiles) && explicitFrameFiles.length > 0) {
        currentFiles = [...explicitFrameFiles];
      } else {
        const rawEntries = (await fs.readdir(rawFramesDir))
          .filter((f) => /\.(jpe?g|png)$/i.test(f))
          .sort();
        currentFiles = rawEntries.map((f) => path.join(rawFramesDir, f));
      }
      if (currentFiles.length === 0) return [];

      // 1. Optional Neural RIFE v4.25 max-2x frame doubling (STRICTLY <= 2x, ZERO block-matching minterpolate!)
      const interpMode = (process.env.BLENDER_FRAME_INTERP_MODE || "none").trim().toLowerCase();
      if (interpMode === "rife_2x" && currentFiles.length >= 2) {
        const rifeScript = path.resolve(process.cwd(), "scripts", "rife_neural_interpolator.py");
        const hasRife = await fs.access(rifeScript).then(() => true).catch(() => false);
        if (hasRife) {
          const rifeInDir = path.join(outSceneDir, "rife_in_png");
          const rifeOutDir = path.join(outSceneDir, "rife_2x_png");
          await fs.mkdir(rifeOutDir, { recursive: true });
          try {
            let inputDirForRife = currentDir;
            if (Array.isArray(explicitFrameFiles) && explicitFrameFiles.length > 0) {
              await fs.mkdir(rifeInDir, { recursive: true });
              for (let fi = 0; fi < currentFiles.length; fi++) {
                await fs.copyFile(
                  currentFiles[fi],
                  path.join(rifeInDir, `frame_${String(fi + 1).padStart(4, "0")}.png`),
                );
              }
              inputDirForRife = rifeInDir;
            }
            const tRife = Date.now();
            const { tryOffloadRifeToGpuWorker } = await import("./gpu-render-client");
            const offloadedRife = await tryOffloadRifeToGpuWorker({
              inputDir: inputDirForRife,
              outputDir: rifeOutDir,
              multiplier: 2,
            }).catch(() => false);
            if (!offloadedRife) {
              await execFileAsync("python3", [rifeScript, inputDirForRife, rifeOutDir, "--multiplier", "2"], {
                timeout: 300_000,
              });
            }
            const genPngs = (await fs.readdir(rifeOutDir))
              .filter((f) => f.toLowerCase().endsWith(".png"))
              .sort();
            if (genPngs.length >= currentFiles.length) {
              currentDir = rifeOutDir;
              currentFiles = genPngs.map((f) => path.join(rifeOutDir, f));
              console.log(
                `[meshy-blender-3d] Neural RIFE 2x PNG (${label}): ${explicitFrameFiles?.length || currentFiles.length} -> ${currentFiles.length} lossless frames in ${((Date.now() - tRife) / 1000).toFixed(1)}s`,
              );
            }
          } catch (rifeErr) {
            console.warn(`[meshy-blender-3d] RIFE 2x skipped for ${label}, preserving native 24fps PNGs:`, rifeErr);
          }
        }
      }

      // 2. If explicitly rendered below 1080x1920 (e.g. balanced 810x1440 mode), upscale losslessly to 1080x1920 PNG
      //    via sharp Lanczos3 (ZERO JPEG compression, ZERO FFmpeg minterpolate ghosting!)
      if (nativeW < 1080 || nativeH < 1920) {
        try {
          const sharp = (await import("sharp")).default;
          const upDir = path.join(outSceneDir, "upscaled_1080p_png");
          await fs.mkdir(upDir, { recursive: true });
          const upFiles: string[] = [];
          for (let i = 0; i < currentFiles.length; i++) {
            const dst = path.join(upDir, `frame_${String(i + 1).padStart(4, "0")}.png`);
            await sharp(currentFiles[i])
              .resize(1080, 1920, { fit: "cover", kernel: "lanczos3" })
              .sharpen({ sigma: 0.55 })
              .png({ compressionLevel: 3 })
              .toFile(dst);
            upFiles.push(dst);
          }
          if (upFiles.length === currentFiles.length) {
            currentFiles = upFiles;
          }
        } catch (upErr) {
          console.warn(`[meshy-blender-3d] Lossless PNG Lanczos upscale note (${label}):`, upErr);
        }
      }

      return currentFiles;
    };

    // STAGE 1 PREPARE EXPORT MODE: write `story_manifest_in.json` + `shard_beat_map.json` for 8-way GitHub Actions matrix!
    if (params.exportShardsManifestDir) {
      const manifestIn = {
        outputDir: storyOutDir,
        paletteId,
        liveSeed: liveVideoNonce,
        disableWorldDiskCache: liveFreshMode,
        meshyAssets: combined3DModels,
        mixamoAnimations,
        polyhaven: {
          hdriPath: polyhavenPack.hdriPath,
          hdriId: polyhavenPack.hdriId,
          textures: polyhavenPack.textures,
          allHdris: polyhavenPack.allHdris || {},
        },
        scenes: scenesToRender,
        resX,
        resY,
        samples,
        framesPerScene,
        maxTotalSec,
      };
      await fs.writeFile(
        path.join(storyOutDir, "story_manifest_in.json"),
        JSON.stringify(manifestIn, null, 2),
        "utf-8",
      );
      await fs.writeFile(
        path.join(storyOutDir, "shard_beat_map.json"),
        JSON.stringify(
          {
            paletteId,
            characterMode,
            liveVideoNonce,
            resX,
            resY,
            samples,
            framesPerScene,
            sceneCount: scenesToRender.length,
            beatToRenderedIndex: Object.fromEntries(sceneToRenderedIndex.entries()),
            beats: allBeatChoices.map((b) => ({ index: b.index, storyScene: b.storyScene })),
          },
          null,
          2,
        ),
        "utf-8",
      );
      console.log(
        `[meshy-blender-3d] Exported ${scenesToRender.length} shard specs (${resX}x${resY} @ ${samples}spp, ${framesPerScene} native PNG frames/scene) -> ${storyOutDir}`,
      );
      return {
        outputDir: storyOutDir,
        manifest: {
          engine: "polyhaven_blender_4_cycles_ultra_v3_manifest",
          paletteId,
          title: null,
          headlinesAtlas: null,
          wordAtlases: [],
          worlds: {},
          timingsSec: {},
        },
        animatedStoryScenes: {},
        meshyAssetsUsed: Object.keys(combined3DModels),
        cleanup: async () => {},
      };
    }

    // STAGE 3 ASSEMBLE MODE: Hydrate pre-rendered 1080p PNG shards from the parallel GitHub Actions matrix (0s local Blender!)
    let hydratedFromShards = false;
    if (effectivePreRenderedShardsDir) {
      const hydrated = await hydratePreRenderedBlenderShards(effectivePreRenderedShardsDir);
      if (hydrated.scenes.length > 0) {
        for (const sc of hydrated.scenes) {
          const finalFiles = await finalizeLosslessSceneFrames(
            sc.framesDir,
            path.join(storyOutDir, `hydrated_${sc.index}`),
            Number(sc.nativeWidth || hydrated.resX || 1080),
            Number(sc.nativeHeight || hydrated.resY || 1920),
            sc.storyScene,
            sc.frameFiles,
          );
          if (finalFiles.length > 0) {
            renderedByIdx.set(Number(sc.index), {
              storyScene: sc.storyScene,
              frameFiles: finalFiles,
              embedded3DActor: Boolean(sc.embedded3DActor),
              native3DCharacter: Boolean(sc.native3DCharacter),
              nativeWidth: 1080,
              nativeHeight: 1920,
              projectedFloor: sc.projectedFloor || undefined,
              actorScreenRect: sc.actorScreenRect || undefined,
              actorCropRect: sc.actorCropRect || undefined,
              hybridCrispOverlay: Boolean(sc.hybridCrispOverlay),
            });
          }
        }
        // Restore exact beat-to-shard mapping exported in Stage 1 if present
        if (hydrated.beatToRenderedIndex) {
          for (const [k, v] of Object.entries(hydrated.beatToRenderedIndex)) {
            sceneToRenderedIndex.set(Number(k), Number(v));
          }
        }
        const expectedSceneCount = Math.max(
          1,
          Number(preRenderedBeatMapMeta?.sceneCount || scenesToRender.length || renderedByIdx.size),
        );
        const missingScenes = scenesToRender.filter((s) => !renderedByIdx.has(Number(s.index)));
        if (missingScenes.length === 0 || renderedByIdx.size >= expectedSceneCount) {
          hydratedFromShards = true;
          console.log(
            `[meshy-blender-3d] Hydrated ALL ${renderedByIdx.size}/${expectedSceneCount} pre-rendered 1080p native matrix shards from ${effectivePreRenderedShardsDir} (0s local render)!`,
          );
          params.onProgress?.(100);
        } else if (
          process.env.BLENDER_REQUIRE_MATRIX_SHARDS === "true" &&
          renderedByIdx.size < Math.max(2, Math.ceil(expectedSceneCount * 0.5))
        ) {
          throw new Error(
            `MATRIX_SHARDS_INCOMPLETE: Only ${renderedByIdx.size}/${expectedSceneCount} 3D scenes were hydrated from ${effectivePreRenderedShardsDir} — aborting Stage 3 instead of producing duplicate single-scene video.`,
          );
        } else if (missingScenes.length === 1 && blenderBin && process.env.BLENDER_REQUIRE_MATRIX_SHARDS !== "true") {
          console.warn(
            `[meshy-blender-3d] Hydrated ${renderedByIdx.size}/${expectedSceneCount} matrix shards; locally repairing 1 missing scene (#${missingScenes[0].index}:${missingScenes[0].storyScene}) with bounded 10m budget.`,
          );
          scenesToRender.length = 0;
          scenesToRender.push({
            ...missingScenes[0],
            frameCount: Math.min(framesPerScene, 12),
          });
        } else {
          hydratedFromShards = true;
          console.warn(
            `[meshy-blender-3d] Hydrated ${renderedByIdx.size}/${expectedSceneCount} pre-rendered 1080p matrix shards (${missingScenes.length} missing -> reusing distinct rendered worlds without delaying Stage 3).`,
          );
          params.onProgress?.(100);
        }
      } else if (process.env.BLENDER_REQUIRE_MATRIX_SHARDS === "true") {
        throw new Error(
          `MATRIX_SHARDS_EMPTY: 0/${scenesToRender.length} pre-rendered 3D shards found in ${effectivePreRenderedShardsDir} — aborting Stage 3 instead of timing out on 8-scene sequential fallback.`,
        );
      }
    }

    if (!hydratedFromShards && scenesToRender.length > 0) {
      const manifestIn = {
        outputDir: storyOutDir,
        paletteId,
        liveSeed: liveVideoNonce,
        disableWorldDiskCache: liveFreshMode,
        meshyAssets: combined3DModels,
        mixamoAnimations,
        polyhaven: {
          hdriPath: polyhavenPack.hdriPath,
          hdriId: polyhavenPack.hdriId,
          textures: polyhavenPack.textures,
          allHdris: polyhavenPack.allHdris || {},
        },
        scenes: scenesToRender,
        resX,
        resY,
        samples,
        framesPerScene,
        maxTotalSec,
      };
      const manifestPath = path.join(storyOutDir, "story_manifest_in.json");
      await fs.writeFile(manifestPath, JSON.stringify(manifestIn, null, 2), "utf-8");

      const minSafeHardTimeoutMs = (maxTotalSec + 420) * 1000;
      const timeoutMs = Math.max(params.timeoutMs ?? 0, minSafeHardTimeoutMs);

      // Engine 2 (Optional Turbo): Offload to Cloud/Colab GPU Cycles Worker if configured!
      let outMeta: any = null;
      if (process.env.COLAB_GPU_WORKER_URL || process.env.BLENDER_GPU_WORKER_URL) {
        const { tryOffloadBlenderStoryToGpuWorker } = await import("./gpu-render-client");
        outMeta = await tryOffloadBlenderStoryToGpuWorker({
          manifest: manifestIn,
          storyOutDir,
          timeoutMs,
        });
      }

      if (!outMeta) {
        if (!blenderBin) {
          throw new Error("Neither Cloud GPU worker nor local Blender 4.2 binary is available");
        }
        console.log(
          `[meshy-blender-3d] Animating ${scenesToRender.length} 3D Cycles Ultra scenes (${framesPerScene} native lossless PNG frames/scene @ ${resX}x${resY} ${samples}spp, ZERO minterpolate, softBudget=${maxTotalSec}s, HDRI=${polyhavenPack.hdriId || "procedural"})...`,
        );

        let blenderRunError: Error | null = null;
        const releaseHeavy = await acquireHeavyResourceSlot(
          "blender_cycles",
          `blender-story-${scenesToRender.length}sc`,
          timeoutMs + 60_000,
        );
        try {
          await new Promise<void>((resolve, reject) => {
            const child = spawn(
              blenderBin,
              [
                "--background",
                "--factory-startup",
                "--python-exit-code",
                "1",
                "--python",
                storyScriptPath,
                "--",
                manifestPath,
              ],
              { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env } },
            );
            params.onSpawnProcess?.(child);
            let stderrTail = "";
            let stdoutTail = "";

            child.stdout?.on("data", (chunk: Buffer) => {
              const s = chunk.toString("utf-8");
              stdoutTail = (stdoutTail + s).slice(-2000);
              for (const rawLine of s.split(/\r?\n/)) {
                const line = rawLine.trim();
                if (line.startsWith("BLENDER_STORY_PROGRESS:")) {
                  const parts = line.split(":");
                  const pct = Number(parts[1]);
                  if (Number.isFinite(pct)) {
                    params.onProgress?.(Math.min(92, 35 + Math.round(pct * 0.55)));
                  }
                  console.log(`[meshy-blender-3d] ${pct}% — ${parts.slice(2).join(":")}`);
                } else if (line.startsWith("BLENDER_STORY_OK")) {
                  console.log(`[meshy-blender-3d] ${line}`);
                }
              }
            });
            child.stderr?.on("data", (chunk: Buffer) => {
              stderrTail = (stderrTail + chunk.toString("utf-8")).slice(-2000);
            });

            const abortPoll = setInterval(() => {
              if (params.shouldAbort?.()) {
                clearInterval(abortPoll);
                clearTimeout(timer);
                try {
                  child.kill("SIGKILL");
                } catch {}
                reject(new Error("RENDER_ABORTED_BY_USER"));
              }
            }, 600);

            const timer = setTimeout(() => {
              clearInterval(abortPoll);
              try {
                child.kill("SIGKILL");
              } catch {}
              reject(new Error(`Meshy+Blender 3D Animator timed out after ${Math.round(timeoutMs / 1000)}s`));
            }, timeoutMs);

            child.on("error", (err) => {
              clearInterval(abortPoll);
              clearTimeout(timer);
              reject(err);
            });
            child.on("close", (code) => {
              clearInterval(abortPoll);
              clearTimeout(timer);
              if (params.shouldAbort?.()) reject(new Error("RENDER_ABORTED_BY_USER"));
              else if (code === 0) resolve();
              else reject(new Error(`Blender Story Animator exited with code ${code}: ${stderrTail || stdoutTail}`));
            });
          });
        } catch (runErr: any) {
          if (String(runErr?.message || "").includes("RENDER_ABORTED_BY_USER")) {
            throw runErr;
          }
          blenderRunError = runErr instanceof Error ? runErr : new Error(String(runErr));
          console.warn(
            `[meshy-blender-3d] Blender run interrupted (${blenderRunError.message}) — salvaging completed 3D scenes...`,
          );
        } finally {
          releaseHeavy();
        }

        try {
          outMeta = JSON.parse(await fs.readFile(path.join(storyOutDir, "story_manifest_out.json"), "utf-8"));
        } catch {
          outMeta = null;
        }
        if (!outMeta || !Array.isArray(outMeta.scenes) || outMeta.scenes.length === 0) {
          throw blenderRunError || new Error("Blender Story Animator produced 0 completed 3D scenes");
        }
        if (blenderRunError) {
          console.warn(`[meshy-blender-3d] SALVAGED ${outMeta.scenes.length} completed 3D Cycles Ultra scenes!`);
        }
      }

      // 5. Lossless 1080p PNG Native Handoff (+ optional strict <=2x Neural RIFE v4.25; ZERO FFmpeg minterpolate!)
      const doneScenes = Array.isArray(outMeta.scenes) ? outMeta.scenes : [];
      for (const sc of doneScenes) {
        const isEmbeddedActor = Boolean(sc.embedded3DActor);
        const nativeW = Number(sc.nativeWidth || outMeta.resX || resX);
        const nativeH = Number(sc.nativeHeight || outMeta.resY || resY);
        const finalFiles = await finalizeLosslessSceneFrames(
          sc.framesDir,
          path.join(storyOutDir, `final_${sc.index}`),
          nativeW,
          nativeH,
          sc.storyScene,
        );
        if (finalFiles.length === 0) continue;

        const inSceneTask = scenesToRender.find((s) => Number(s.index) === Number(sc.index));
        const permDir = cacheDirForScene(sc.storyScene, inSceneTask?.live3DSpec);
        let storedFiles = finalFiles;
        if (!isEmbeddedActor && !liveFreshMode) {
          await fs.rm(permDir, { recursive: true, force: true }).catch(() => {});
          await fs.mkdir(permDir, { recursive: true });
          const copied: string[] = [];
          for (const fp of finalFiles) {
            const dst = path.join(permDir, path.basename(fp));
            await fs.copyFile(fp, dst);
            copied.push(dst);
          }
          if (sc.projectedFloor) {
            await fs
              .writeFile(path.join(permDir, "projectedFloor.json"), JSON.stringify(sc.projectedFloor), "utf-8")
              .catch(() => {});
          }
          await fs
            .writeFile(
              path.join(permDir, "sceneMeta.json"),
              JSON.stringify({
                native3DCharacter: Boolean(sc.native3DCharacter),
                symbolicOnly: Boolean(inSceneTask?.live3DSpec?.symbolicOnly),
                nativeWidth: 1080,
                nativeHeight: 1920,
              }),
              "utf-8",
            )
            .catch(() => {});
          storedFiles = copied;
        }

        renderedByIdx.set(Number(sc.index), {
          storyScene: sc.storyScene,
          frameFiles: storedFiles,
          embedded3DActor: isEmbeddedActor,
          native3DCharacter: Boolean(sc.native3DCharacter),
          nativeWidth: 1080,
          nativeHeight: 1920,
          projectedFloor: sc.projectedFloor || undefined,
          actorScreenRect: sc.actorScreenRect || undefined,
          actorCropRect: sc.actorCropRect || undefined,
          hybridCrispOverlay: Boolean(sc.hybridCrispOverlay),
        });
      }
      params.onProgress?.(100);
    } else if (!hydratedFromShards) {
      console.log(
        `[meshy-blender-3d] Instant cache hit! Reusing all ${renderedByIdx.size} lossless 1080p Cycles 3D scenes (0s render time)!`,
      );
      params.onProgress?.(100);
    }

    const animatedStoryScenes: Record<
      number,
      {
        storyScene: Blender3DStorySceneId;
        frameFiles: string[];
        embedded3DActor?: boolean;
        native3DCharacter?: boolean;
        nativeWidth?: number;
        nativeHeight?: number;
        projectedFloor?: BlenderProjectedFloorSync;
        actorScreenRect?: BlenderActorScreenRectSync;
        actorCropRect?: { x: number; y: number; w: number; h: number };
        hybridCrispOverlay?: boolean;
      }
    > = {};
    const renderedFallbackList = Array.from(renderedByIdx.values());
    const cleanSymbolicList = renderedFallbackList.filter((c) => !c.native3DCharacter && !c.embedded3DActor);
    const shouldAvoidCharShards = Boolean(params.qaAvoidNative3DCharacterShards && cleanSymbolicList.length > 0);
    if (shouldAvoidCharShards) {
      console.log(
        `[meshy-blender-3d] QA self-heal active (_qaAvoidNative3DCharacterShards=true): remapping character-defect beats onto ${cleanSymbolicList.length} clean symbolic 1080p Stage 2 shard(s).`,
      );
    }
    let cleanSymCursor = 0;
    for (const beat of allBeatChoices) {
      const srcIdx = sceneToRenderedIndex.get(beat.index) ?? beat.index;
      const direct = renderedByIdx.get(srcIdx);
      if (direct && (!shouldAvoidCharShards || !direct.native3DCharacter)) {
        animatedStoryScenes[beat.index] = direct;
        continue;
      }
      if (shouldAvoidCharShards) {
        const pickedSym = cleanSymbolicList[cleanSymCursor++ % cleanSymbolicList.length];
        if (pickedSym) {
          animatedStoryScenes[beat.index] = pickedSym;
          continue;
        }
      }
      const sameWorld = renderedFallbackList.find((c) => c.storyScene === beat.storyScene && !c.embedded3DActor);
      const anyEmpty = renderedFallbackList.find((c) => !c.embedded3DActor);
      const fallbackClip =
        sameWorld || anyEmpty || renderedFallbackList[beat.index % Math.max(1, renderedFallbackList.length)];
      if (fallbackClip) {
        animatedStoryScenes[beat.index] = fallbackClip;
      }
    }

    const fallbackManifest: Blender3DManifestOut = baseBundle?.manifest || {
      engine: "polyhaven_blender_4_cycles_ultra_v3",
      paletteId,
      title: null,
      headlinesAtlas: null,
      wordAtlases: [],
      worlds: {},
      timingsSec: {},
    };

    return {
      outputDir: baseBundle?.outputDir || storyOutDir,
      manifest: fallbackManifest,
      animatedStoryScenes,
      meshyAssetsUsed: Object.keys(combined3DModels),
      cleanup: cleanupAll,
    };
  } catch (err: any) {
    const errMsg = String(err?.message || "");
    if (
      errMsg.includes("RENDER_ABORTED_BY_USER") ||
      errMsg.includes("MATRIX_SHARDS_EMPTY") ||
      errMsg.includes("MATRIX_SHARDS_INCOMPLETE")
    ) {
      await cleanupAll();
      throw err;
    }
    if (!params.exportShardsManifestDir) {
      await fs.rm(storyOutDir, { recursive: true, force: true }).catch(() => {});
    }
    console.warn("[meshy-blender-3d] Animated story pass failed:", err);
    if (baseBundle) {
      console.warn(
        "[meshy-blender-3d] Preserving Blender 3D Typography + 3D Architectural Worlds bundle (zero flat-2D collapse)!",
      );
      return baseBundle;
    }
    return null;
  }
}

/**
 * Renders a single 3D scene shard (`--shard-index N`, with optional `--frame-start` / `--frame-end`
 * frame-range sub-sharding for 16-way parallelism) from a prepared `story_manifest_in.json`.
 */
export async function renderSingleBlender3DSceneShard(params: {
  manifestPath: string;
  shardIndex: number;
  outputDir: string;
  frameStart?: number;
  frameEnd?: number;
  timeoutMs?: number;
}): Promise<{ outManifestPath: string; sceneCount: number; framesDir: string }> {
  const path = await import("path");
  const fs = (await import("fs")).promises;
  const { spawn } = await import("child_process");

  const blenderBin = await resolveBlenderBinary();
  if (!blenderBin) {
    throw new Error("Blender 4.2 binary not found for shard rendering");
  }
  const storyScriptPath = path.resolve(process.cwd(), "scripts", "blender_3d_story_animator.py");
  const rawManifest = JSON.parse(await fs.readFile(params.manifestPath, "utf-8"));
  await fs.mkdir(params.outputDir, { recursive: true });

  // Refresh local Poly Haven 4K paths on the shard runner (so runner home paths always resolve!)
  const paletteId = String(rawManifest.paletteId || "midnight_sapphire");
  const polyhavenPack = await getPolyHavenPackForBlenderDirect(paletteId, {
    autoDownloadIfMissing: true,
    timeoutMs: 120000,
  }).catch(() => rawManifest.polyhaven || {});

  const hasFrameSlice =
    Number.isInteger(params.frameStart) &&
    Number.isInteger(params.frameEnd) &&
    (params.frameStart as number) >= 1 &&
    (params.frameEnd as number) >= (params.frameStart as number);

  const shardTag = hasFrameSlice
    ? `shard_${String(params.shardIndex).padStart(2, "0")}_f${String(params.frameStart).padStart(2, "0")}-${String(params.frameEnd).padStart(2, "0")}`
    : `shard_${String(params.shardIndex).padStart(2, "0")}`;

  const shardManifest = {
    ...rawManifest,
    outputDir: path.resolve(params.outputDir),
    shardIndex: params.shardIndex,
    ...(hasFrameSlice ? { frameStart: params.frameStart, frameEnd: params.frameEnd } : {}),
    polyhaven: {
      hdriPath: polyhavenPack?.hdriPath || rawManifest.polyhaven?.hdriPath || null,
      hdriId: polyhavenPack?.hdriId || rawManifest.polyhaven?.hdriId || null,
      textures: polyhavenPack?.textures || rawManifest.polyhaven?.textures || {},
      allHdris: polyhavenPack?.allHdris || rawManifest.polyhaven?.allHdris || {},
    },
    meshyAssets: {
      ...(polyhavenPack?.models || {}),
      ...(rawManifest.meshyAssets || {}),
    },
  };
  const localManifestPath = path.join(params.outputDir, `${shardTag}_in.json`);
  await fs.writeFile(localManifestPath, JSON.stringify(shardManifest, null, 2), "utf-8");

  const blenderArgs = [
    "--background",
    "--factory-startup",
    "--python-exit-code",
    "1",
    "--python",
    storyScriptPath,
    "--",
    localManifestPath,
    "--shard-index",
    String(params.shardIndex),
  ];
  if (hasFrameSlice) {
    blenderArgs.push("--frame-start", String(params.frameStart), "--frame-end", String(params.frameEnd));
  }

  const timeoutMs = params.timeoutMs ?? 28 * 60 * 1000;
  await new Promise<void>((resolve, reject) => {
    const child = spawn(blenderBin, blenderArgs, {
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env },
    });
    let stderrTail = "";
    child.stdout?.on("data", (chunk: Buffer) => {
      process.stdout.write(chunk);
    });
    child.stderr?.on("data", (chunk: Buffer) => {
      stderrTail = (stderrTail + chunk.toString("utf-8")).slice(-2000);
    });
    const timer = setTimeout(() => {
      try {
        child.kill("SIGKILL");
      } catch {}
      reject(new Error(`Shard #${shardTag} timed out after ${Math.round(timeoutMs / 1000)}s`));
    }, timeoutMs);
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`Shard #${shardTag} exited with code ${code}: ${stderrTail}`));
    });
  });

  const preferredOut = path.join(params.outputDir, `${shardTag}_out.json`);
  const legacyOut = path.join(params.outputDir, `shard_${String(params.shardIndex).padStart(2, "0")}_out.json`);
  const outPath = (await fs.access(preferredOut).then(() => true).catch(() => false)) ? preferredOut : legacyOut;
  const parsed = JSON.parse(await fs.readFile(outPath, "utf-8"));
  const firstScene = parsed?.scenes?.[0];
  return {
    outManifestPath: outPath,
    sceneCount: Array.isArray(parsed?.scenes) ? parsed.scenes.length : 0,
    framesDir: String(firstScene?.framesDir || ""),
  };
}

/**
 * Discovers and merges all completed `shard_XX_out.json` (and frame-split `shard_XX_f01-12_out.json`)
 * artifacts downloaded by Stage 3 Assemble into complete sorted frame sequences per scene index.
 */
export async function hydratePreRenderedBlenderShards(shardsRootDir: string): Promise<{
  resX: number;
  resY: number;
  beatToRenderedIndex?: Record<string, number>;
  scenes: Array<{
    index: number;
    storyScene: Blender3DStorySceneId;
    framesDir: string;
    frameFiles?: string[];
    nativeWidth?: number;
    nativeHeight?: number;
    embedded3DActor?: boolean;
    native3DCharacter?: boolean;
    hybridCrispOverlay?: boolean;
    actorScreenRect?: BlenderActorScreenRectSync;
    actorCropRect?: { x: number; y: number; w: number; h: number };
    projectedFloor?: BlenderProjectedFloorSync;
  }>;
}> {
  const path = await import("path");
  const fs = (await import("fs")).promises;
  const root = path.resolve(shardsRootDir);

  let beatToRenderedIndex: Record<string, number> | undefined;
  try {
    const bm = JSON.parse(await fs.readFile(path.join(root, "shard_beat_map.json"), "utf-8"));
    if (bm?.beatToRenderedIndex && typeof bm.beatToRenderedIndex === "object") {
      beatToRenderedIndex = bm.beatToRenderedIndex;
    }
  } catch {}

  const shardJsonFiles: string[] = [];
  const walk = async (dir: string, depth: number) => {
    if (depth > 4) return;
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        await walk(full, depth + 1);
      } else if (ent.isFile() && /^shard_\d+(?:_f\d+-\d+)?_out\.json$/i.test(ent.name)) {
        shardJsonFiles.push(full);
      }
    }
  };
  await walk(root, 0);
  shardJsonFiles.sort();

  let resX = 1080;
  let resY = 1920;
  const mergedByIdx = new Map<
    number,
    {
      meta: any;
      framesDir: string;
      frameMap: Map<string, string>;
    }
  >();

  for (const jf of shardJsonFiles) {
    try {
      const parsed = JSON.parse(await fs.readFile(jf, "utf-8"));
      if (parsed?.resX) resX = Number(parsed.resX);
      if (parsed?.resY) resY = Number(parsed.resY);
      const shardDir = path.dirname(jf);
      for (const sc of parsed?.scenes || []) {
        const scIdx = Number(sc.index);
        // Resolve framesDir robustly: prefer shard-local directory first so multi-part frame splits stay isolated
        const candidateDirs = [
          path.join(shardDir, `scene_${String(scIdx).padStart(2, "0")}`),
          path.join(shardDir, path.basename(String(sc.framesDir || ""))),
          sc.framesDir,
        ].filter(Boolean);
        let resolvedDir = "";
        let dirFrameNames: string[] = [];
        for (const cand of candidateDirs) {
          const imgs = await fs
            .readdir(cand)
            .then((ls) => ls.filter((f) => /\.(png|jpe?g)$/i.test(f)).sort())
            .catch(() => [] as string[]);
          if (imgs.length > 0) {
            resolvedDir = cand;
            dirFrameNames = imgs;
            break;
          }
        }
        if (!resolvedDir || dirFrameNames.length === 0) continue;

        let bucket = mergedByIdx.get(scIdx);
        if (!bucket) {
          bucket = {
            meta: sc,
            framesDir: resolvedDir,
            frameMap: new Map<string, string>(),
          };
          mergedByIdx.set(scIdx, bucket);
        }
        for (const fname of dirFrameNames) {
          if (!bucket.frameMap.has(fname)) {
            bucket.frameMap.set(fname, path.join(resolvedDir, fname));
          }
        }
      }
    } catch {}
  }

  const scenes: Array<any> = [];
  for (const scIdx of Array.from(mergedByIdx.keys()).sort((a, b) => a - b)) {
    const bucket = mergedByIdx.get(scIdx)!;
    const sortedFrameFiles = Array.from(bucket.frameMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, fullPath]) => fullPath);
    if (sortedFrameFiles.length === 0) continue;
    scenes.push({
      ...bucket.meta,
      framesDir: bucket.framesDir,
      frameFiles: sortedFrameFiles,
    });
  }

  return { resX, resY, beatToRenderedIndex, scenes };
}
