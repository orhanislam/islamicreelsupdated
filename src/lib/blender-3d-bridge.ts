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
import { resolveFfmpegBin } from "./ffmpeg-bin";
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

export const BLENDER_WORLD_CACHE_SUBDIR = "blender3d_world_cache/v2";
export const BLENDER_STORY_CACHE_SALT = "true_3d_shaykh_v4";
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

    // 3. Collect distinct 3D worlds (cap at 3 unique Cycles worlds per video on 1-vCPU VPS for ~2 min total speed!)
    const maxWorlds = params.maxWorldsOverride ?? Number(process.env.BLENDER_MAX_WORLDS || 3);
    const chosenWorlds: string[] = [];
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
  /** When true (during urgent Post-Render QA self-repair), reuses existing cached 1080p45 3D Cycles worlds in 0.1s! */
  fastQaRepairReuseCache?: boolean;
}): Promise<Blender3DAssetBundle | null> {
  if (!import.meta.env?.SSR && typeof process === "undefined") {
    return null;
  }
  const characterMode = params.characterMode || "shaykh_3d_halal";

  const blenderBin = await resolveBlenderBinary();
  if (!blenderBin) {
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

  const liveFreshMode = LIVE_FRESH_3D_BACKGROUNDS_DEFAULT && !params.fastQaRepairReuseCache;
  const liveVideoNonce = params.fastQaRepairReuseCache
    ? 0
    : (crypto.randomBytes(4).readUInt32LE(0) & 0x7fffffff) || 1;

  // 1. Render 3D Typography (Title + Headlines + Word-Synced 3D Subtitle Atlases) via existing Blender 3D Studio
  const baseBundle = await renderBlender3DAssetsForVideo({
    plan: params.plan,
    text3d: params.text3d,
    shouldAbort: params.shouldAbort,
    onSpawnProcess: params.onSpawnProcess,
    onProgress: (p) => params.onProgress?.(Math.round(p * 0.35)),
    timeoutMs: params.timeoutMs,
    liveVideoNonce,
    fastQaRepairReuseCache: params.fastQaRepairReuseCache,
    maxWorldsOverride: process.env.BLENDER_MAX_WORLDS ? Number(process.env.BLENDER_MAX_WORLDS) : 1,
  });

  const storyOutDir = await fs.mkdtemp(path.join(os.tmpdir(), "meshy_blender3d_story_"));
  const cleanupAll = async () => {
    await fs.rm(storyOutDir, { recursive: true, force: true }).catch(() => {});
    if (baseBundle) await baseBundle.cleanup().catch(() => {});
  };

  try {
    // 2. Gather FREE Poly Haven CC0 pack (real HDRI sky + 2K PBR textures + Halal 3D GLTF models)
    //    AND all local uploaded / Meshy .glb 3D PBR assets (custom .glb takes priority per slot!)
    const paletteId = params.plan.paletteId || "midnight_sapphire";
    const [meshyAssets, polyhavenPack, mixamoAnimations] = await Promise.all([
      getAvailableMeshyGlbMapDirect(),
      getPolyHavenPackForBlenderDirect(paletteId, {
        autoDownloadIfMissing: process.env.POLYHAVEN_AUTO_DOWNLOAD !== "false",
        timeoutMs: 85000,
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

    // 3. Map every storyboard beat to its exact 3D animated Cycles story scene (honoring the
    //    pre-assigned `sc.blenderStoryScene` so Agent #1, Agent #2, Blender, and the 3D lighting
    //    compositor are 100% synchronized on every single sentence!)
    //    Quality-First Dark-Luxury Studio Profile (25-30 min budget OK on 1 vCPU):
    //    4 Cycles keyframes @ 540x960 (EXACT 1/2 of 1080x1920), 6spp + OIDN RGB_ALBEDO_NORMAL +
    //    native 3D Salafi Halal Shaykh inside Cycles (or Hybrid VFX 2D-in-3D only for faceless_silhouettes)!
    const embedActorIn3D =
      characterMode === "faceless_silhouettes" &&
      !params.fastQaRepairReuseCache &&
      (process.env.BLENDER_EMBED_3D_ACTOR || "true").toLowerCase() !== "false";
    const maxUniqueEmptyScenes = Math.max(1, Number(process.env.BLENDER_STORY_MAX_SCENES || 12));
    const maxEmbeddedActorScenes = Math.max(0, Number(process.env.BLENDER_STORY_MAX_EMBEDDED_SCENES || 6));
    const resX = Number(process.env.BLENDER_STORY_WIDTH || 540);
    const resY = Number(process.env.BLENDER_STORY_HEIGHT || 960);
    const samples = Number(process.env.BLENDER_STORY_SAMPLES || 6);
    const framesPerScene = Number(process.env.BLENDER_STORY_FRAMES || (embedActorIn3D ? 4 : 5));
    // Soft budget (default 1560s = 26 min) comfortably fits ALL 14-16 Cycles 3D scenes within the 60-min pre-render window;
    // hard safety timeout below is mathematically guaranteed >= (maxTotalSec + 420s) so Python ALWAYS finishes cleanly!
    const maxTotalSec = Number(process.env.BLENDER_STORY_SOFT_BUDGET_SEC || 1560);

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
    };

    const renderedByIdx = new Map<
      number,
      {
        storyScene: Blender3DStorySceneId;
        frameFiles: string[];
        embedded3DActor: boolean;
        native3DCharacter?: boolean;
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
        // Reserve at most 2 slots for dramatic character-free symbolic worlds (Prophets/Angels/Mizan/Quran)
        // and dedicate the majority (~75%, e.g. 6 of 8 scenes) to living 3D Pixar character storytelling!
        const symbolicQuota =
          symbolicPool.length === 0
            ? 0
            : pixarCharacterPool.length === 0
              ? remainingBudget
              : Math.min(symbolicPool.length, Math.max(1, Math.min(2, Math.floor(remainingBudget * 0.28))));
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
      let rot = 0;
      for (const beat of deferredLiveOverflowBeats) {
        const prevIdx = sceneToRenderedIndex.get(beat.index - 1);
        const nextIdx = sceneToRenderedIndex.get(beat.index + 1);
        const sameSymPool = pool.filter((w) => w.symbolicOnly === beat.symbolicOnly);
        const matchPool = sameSymPool.length > 0 ? sameSymPool : pool;
        const sameSceneMatch = matchPool.find(
          (w) => w.storyScene === beat.storyScene && w.index !== prevIdx && w.index !== nextIdx,
        );
        let chosen = sameSceneMatch;
        if (!chosen) {
          for (let tries = 0; tries < matchPool.length; tries++) {
            const cand = matchPool[(rot + tries) % matchPool.length];
            if (cand.index !== prevIdx && cand.index !== nextIdx) {
              chosen = cand;
              rot = (rot + tries + 1) % matchPool.length;
              break;
            }
          }
        }
        if (!chosen) {
          chosen = matchPool.find((w) => w.index !== prevIdx) || matchPool[rot++ % matchPool.length];
        }
        if (chosen) {
          sceneToRenderedIndex.set(beat.index, chosen.index);
        }
      }
    }

    if (scenesToRender.length > 0) {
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

      // CRITICAL INVARIANT: Node hard-kill timeout MUST ALWAYS exceed Python's soft budget by >= +420s (+7 min)
      // so Python's predictive soft-budget guard ALWAYS flushes `story_manifest_out.json` cleanly instead of getting SIGKILLed!
      const minSafeHardTimeoutMs = (maxTotalSec + 420) * 1000;
      const timeoutMs = Math.max(params.timeoutMs ?? 0, minSafeHardTimeoutMs);
      console.log(
        `[meshy-blender-3d] Animating ${scenesToRender.length} 3D Cycles scenes (${embeddedCount} with REAL embedded 2D-in-3D raytraced actors, ${renderedByIdx.size} cached worlds; ${framesPerScene} lossless PNG keyframes/scene @ ${resX}x${resY} ${samples}spp -> FFmpeg optical-flow + Lanczos 1080p 45fps, softBudget=${maxTotalSec}s, hardTimeout=${Math.round(timeoutMs / 1000)}s, HDRI=${polyhavenPack.hdriId || "procedural"})...`,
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
            ["--background", "--factory-startup", "--python-exit-code", "1", "--python", storyScriptPath, "--", manifestPath],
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
        console.warn(`[meshy-blender-3d] Blender run interrupted (${blenderRunError.message}) — checking atomic manifest to salvage completed 3D scenes...`);
      } finally {
        releaseHeavy();
      }

      let outMeta: any = null;
      try {
        outMeta = JSON.parse(await fs.readFile(path.join(storyOutDir, "story_manifest_out.json"), "utf-8"));
      } catch {
        outMeta = null;
      }
      if (!outMeta || !Array.isArray(outMeta.scenes) || outMeta.scenes.length === 0) {
        throw blenderRunError || new Error("Blender Story Animator produced 0 completed 3D scenes");
      }
      if (blenderRunError) {
        console.warn(`[meshy-blender-3d] SALVAGED ${outMeta.scenes.length} completed 3D Cycles scenes despite interruption!`);
      }
      // 5. Run FFmpeg Real Bidirectional Optical-Flow Motion Interpolation (`minterpolate`)
      //    + Dedicated Lanczos + Unsharp 1080x1920 upscale from lossless Cycles PNG keyframes!
      //    Zero double-JPEG blur & zero text-haloing!
      const ffmpegBin = resolveFfmpegBin();

      const flowScenes = Array.isArray(outMeta.scenes) ? outMeta.scenes : [];
      const flowConcurrency = Math.max(1, Math.min(4, os.cpus().length || 2, flowScenes.length || 1));
      let flowCursor = 0;
      const runFlowWorker = async () => {
        while (flowCursor < flowScenes.length) {
          const sc = flowScenes[flowCursor++];
          const rawEntries = (await fs.readdir(sc.framesDir))
            .filter((f) => /\.(jpe?g|png)$/i.test(f))
            .sort();
          if (rawEntries.length === 0) continue;

          const isEmbeddedActor = Boolean(sc.embedded3DActor);
          const ext = rawEntries[0].toLowerCase().endsWith(".png") ? "png" : "jpg";
          const inSceneTask = scenesToRender.find((s) => Number(s.index) === Number(sc.index));
          const permDir = cacheDirForScene(sc.storyScene, inSceneTask?.live3DSpec);
          const tmpSmoothDir = path.join(storyOutDir, `smooth_${sc.index}`);
          await fs.mkdir(tmpSmoothDir, { recursive: true });

          let smoothFiles: string[] = [];
          if (rawEntries.length >= 3) {
            try {
              const tFlow = Date.now();
              // Spread N lossless Cycles PNG keyframes over a 2.4s virtual span -> ~108 crisp 1080x1920 45fps Lanczos+Unsharp frames @ Q99!
              const inFps = Math.max(0.75, Math.min(4.0, (rawEntries.length - 1) / 2.4)).toFixed(3);
              await execFileAsync(
                ffmpegBin,
                [
                  "-y",
                  "-framerate",
                  inFps,
                  "-i",
                  path.join(sc.framesDir, `frame_%04d.${ext}`),
                  "-vf",
                  "minterpolate=fps=45:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int,unsharp=5:5:0.55:3:3:0.0",
                  "-q:v",
                  "1",
                  "-qmin",
                  "1",
                  "-qmax",
                  "1",
                  path.join(tmpSmoothDir, "smooth_%04d.jpg"),
                ],
                { timeout: 180_000 },
              );
              const gen = (await fs.readdir(tmpSmoothDir))
                .filter((f) => f.toLowerCase().endsWith(".jpg"))
                .sort();
              if (gen.length >= 48) {
                if (!isEmbeddedActor && !liveFreshMode) {
                  // Persist reusable empty 3D worlds into permanent cache ONLY when static cache reuse is explicitly enabled
                  await fs.rm(permDir, { recursive: true, force: true }).catch(() => {});
                  await fs.mkdir(permDir, { recursive: true });
                  for (const f of gen) {
                    await fs.copyFile(path.join(tmpSmoothDir, f), path.join(permDir, f));
                  }
                  if (sc.projectedFloor) {
                    await fs
                      .writeFile(
                        path.join(permDir, "projectedFloor.json"),
                        JSON.stringify(sc.projectedFloor),
                        "utf-8",
                      )
                      .catch(() => {});
                  }
                  await fs
                    .writeFile(
                      path.join(permDir, "sceneMeta.json"),
                      JSON.stringify({
                        native3DCharacter: Boolean(sc.native3DCharacter),
                        symbolicOnly: Boolean(inSceneTask?.live3DSpec?.symbolicOnly),
                      }),
                      "utf-8",
                    )
                    .catch(() => {});
                  smoothFiles = gen.map((f) => path.join(permDir, f));
                } else {
                  // Live fresh mode & embedded actor clips stay in temp `storyOutDir` (cleaned up on cleanupAll() -> 0 GB VPS disk bloat!)
                  smoothFiles = gen.map((f) => path.join(tmpSmoothDir, f));
                }
                console.log(
                  `[meshy-blender-3d] Optical-flow + Lanczos 1080p smoothed ${sc.storyScene} (${sc.native3DCharacter ? "3D+Shaykh" : isEmbeddedActor ? "3D+HybridVFX" : "3D-World"}): ${rawEntries.length} Cycles keyframes -> ${smoothFiles.length} razor-sharp 1080p 45fps frames in ${((Date.now() - tFlow) / 1000).toFixed(1)}s`,
                );
              }
            } catch (flowErr) {
              console.warn(`[meshy-blender-3d] Optical-flow fallback for ${sc.storyScene}:`, flowErr);
            }
          }

          const finalFiles =
            smoothFiles.length > 0 ? smoothFiles : rawEntries.map((f) => path.join(sc.framesDir, f));
          renderedByIdx.set(Number(sc.index), {
            storyScene: sc.storyScene,
            frameFiles: finalFiles,
            embedded3DActor: isEmbeddedActor,
            native3DCharacter: Boolean(sc.native3DCharacter),
            projectedFloor: sc.projectedFloor || undefined,
            actorScreenRect: sc.actorScreenRect || undefined,
            actorCropRect: sc.actorCropRect || undefined,
            hybridCrispOverlay: Boolean(sc.hybridCrispOverlay),
          });
        }
      };
      await Promise.all(Array.from({ length: flowConcurrency }, () => runFlowWorker()));
      params.onProgress?.(100);
    } else {
      console.log(
        `[meshy-blender-3d] Instant cache hit! Reusing all ${renderedByIdx.size} smooth optical-flow Cycles 3D scenes (0s render time)!`,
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
        projectedFloor?: BlenderProjectedFloorSync;
        actorScreenRect?: BlenderActorScreenRectSync;
        actorCropRect?: { x: number; y: number; w: number; h: number };
        hybridCrispOverlay?: boolean;
      }
    > = {};
    const renderedFallbackList = Array.from(renderedByIdx.values());
    for (const beat of allBeatChoices) {
      const srcIdx = sceneToRenderedIndex.get(beat.index) ?? beat.index;
      const direct = renderedByIdx.get(srcIdx);
      if (direct) {
        animatedStoryScenes[beat.index] = direct;
        continue;
      }
      // Graceful soft-budget overflow fallback: prefer same story world (& non-embedded for hybrid fallback)
      const sameWorld = renderedFallbackList.find((c) => c.storyScene === beat.storyScene && !c.embedded3DActor);
      const anyEmpty = renderedFallbackList.find((c) => !c.embedded3DActor);
      const fallbackClip = sameWorld || anyEmpty || renderedFallbackList[beat.index % Math.max(1, renderedFallbackList.length)];
      if (fallbackClip) {
        animatedStoryScenes[beat.index] = fallbackClip;
      }
    }

    const fallbackManifest: Blender3DManifestOut = baseBundle?.manifest || {
      engine: "polyhaven_blender_4_cycles_animated",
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
    if (String(err?.message || "").includes("RENDER_ABORTED_BY_USER")) {
      await cleanupAll();
      throw err;
    }
    // NEVER wipe `baseBundle` (3D extruded Typography + 3D Cycles Worlds) if only the animated story pass failed!
    await fs.rm(storyOutDir, { recursive: true, force: true }).catch(() => {});
    console.warn("[meshy-blender-3d] Animated story pass failed:", err);
    if (baseBundle) {
      console.warn("[meshy-blender-3d] Preserving Blender 3D Typography + 3D Architectural Worlds bundle (zero flat-2D collapse)!");
      return baseBundle;
    }
    return null;
  }
}
