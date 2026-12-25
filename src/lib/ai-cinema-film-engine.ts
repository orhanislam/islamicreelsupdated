import crypto from "crypto";
import { execFile } from "child_process";
import fs from "fs/promises";
import os from "os";
import path from "path";
import { promisify } from "util";
import type { Blender3DAssetBundle } from "./blender-3d-bridge";
import { resolveFfmpegBin } from "./ffmpeg-bin";
import { fetchWithTimeout, geminiGenerateImage, geminiImageAnalysis } from "./gemini";
import type { Blender3DStorySceneId } from "./meshy-3d-catalog";
import type { MotionScenePlan, MotionStoryboardPlan } from "./motion-graphics-director";
import { requiresSymbolicOnlyAction } from "./real-action-animator";

const execFileAsync = promisify(execFile);

export type AiCinemaMotionBackend = "veo3" | "higgsfield_kling" | "depth_parallax_1080p";

export interface AiCinemaFilmSceneResult {
  sceneIndex: number;
  storyScene: Blender3DStorySceneId;
  symbolicOnly: boolean;
  keyframeModel: string;
  motionBackend: AiCinemaMotionBackend;
  halalVerified: boolean;
  frameFiles: string[];
  nativeWidth: number;
  nativeHeight: number;
}

export interface AiCinemaFilmRenderOptions {
  plan: MotionStoryboardPlan;
  titleText?: string;
  characterMode?: "shaykh_3d_halal" | "faceless_silhouettes" | "none";
  shouldAbort?: () => boolean;
  onProgress?: (pct: number) => void;
}

/**
 * Pure helper: builds a strict Salafi Halal 2K keyframe prompt for Nano Banana 3 / Gemini Image.
 * Enforces the 70/30 rule: any Prophet (peace be upon him), Angel, Sahabah, Mizan, Quran,
 * or miraculous cosmic theme is ALWAYS 100% character-free monumental architecture/nature.
 */
export function buildAiCinemaKeyframePrompt(params: {
  scene: MotionScenePlan;
  titleText?: string;
  characterMode?: "shaykh_3d_halal" | "faceless_silhouettes" | "none";
  forceSymbolicOnly?: boolean;
  shotIndex: number;
}): { prompt: string; symbolicOnly: boolean } {
  const { scene, titleText, characterMode = "shaykh_3d_halal", forceSymbolicOnly = false, shotIndex } = params;
  const combinedContext = [
    scene.spokenText || "",
    scene.actionSummaryBg || "",
    scene.headlineTop || "",
    scene.headlineAccent || "",
    titleText || "",
  ]
    .filter(Boolean)
    .join(" ");

  const sacredOrSymbolic =
    forceSymbolicOnly ||
    characterMode === "none" ||
    scene.liveFramePrompt?.useCharacter === false ||
    requiresSymbolicOnlyAction(scene.spokenText || "", titleText, `${scene.headlineTop || ""} ${scene.headlineAccent || ""}`);

  const topicVisual = (scene.actionSummaryBg || scene.spokenText || titleText || "Islamic mosque sanctuary at golden hour")
    .replace(/["`<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 260);

  const cameraFramings = [
    "wide establishing vertical 9:16 cinema composition with carved Islamic sandstone arches framing a warm twilight sky",
    "medium-wide three-quarter cinematic angle inside a sunlit marble and carved sandstone mosque courtyard",
    "dramatic low-angle architectural perspective looking toward ornate brass lanterns and golden volumetric god-rays",
    "intimate medium framing along a carved sandstone colonnade with rich woven Islamic prayer carpet and mashrabiya lattice shadows",
  ];
  const framing = cameraFramings[Math.abs(shotIndex) % cameraFramings.length];

  if (sacredOrSymbolic) {
    return {
      symbolicOnly: true,
      prompt: [
        "High-budget 3D animated feature film still (Pixar / Bilal: A New Breed of Hero / Unreal Engine 5 path-traced cinema look), vertical 9:16 aspect ratio, razor-sharp 2K detail.",
        `Scene concept: ${topicVisual}.`,
        `Composition: ${framing}. Leave clean calm headroom in the top 24% and lower 26% for subtitles.`,
        "Materials & lighting: carved warm desert limestone voussoir arches, intricate geometric mashrabiya screens, hand-woven emerald and 24K gold Islamic carpet, brass hanging mosque lanterns, volumetric golden hour sunbeams, crisp optical micro-texture, ZERO blur, ZERO bloom wash.",
        "STRICT SALAFI HALAL COMPLIANCE: ABSOLUTELY NO HUMANS, NO PEOPLE, NO SILHOUETTES, NO FACES, NO HANDS, NO ANIMALS, NO BIRDS, NO MUSICAL INSTRUMENTS, NO TEXT, NO LETTERS, NO ARABIC CALLIGRAPHY, NO WATERMARKS, NO OCCULT OR MAGIC ORBS.",
      ].join(" "),
    };
  }

  return {
    symbolicOnly: false,
    prompt: [
      "High-budget 3D animated feature film still (Pixar / Bilal: A New Breed of Hero / Unreal Engine 5 path-traced cinema look), vertical 9:16 aspect ratio, razor-sharp 2K detail.",
      `Scene concept: ${topicVisual}.`,
      `Composition: ${framing}. Include ONE dignified stylized 3D animated Muslim traveler/scholar seen strictly from behind or three-quarter rear-side profile, wearing a crisp off-white linen thobe, dark navy-emerald wool bisht cloak with subtle gold zari embroidery along the collar, and a modest cream headscarf.`,
      "CRITICAL FACELESS SALAFI RULE: The character MUST have a completely smooth, blank, featureless head/face — ZERO eyes, ZERO eyebrows, ZERO nose, ZERO mouth, ZERO facial expression, ZERO realistic human skin pores, ZERO separated fingers (smooth stylized mitten-form sleeves/hands). Prefer three-quarter rear view looking into the sanctuary light.",
      "Materials & lighting: finely woven realistic linen and wool folds, carved warm limestone arches, patterned Islamic prayer carpet, warm brass lanterns, volumetric golden light shafts, tack-sharp focus across foreground and midground, ZERO motion blur.",
      "STRICT PROHIBITIONS: NO FACIAL FEATURES (NO EYES/NOSE/MOUTH), NO WOMEN, NO ANIMALS OR BIRDS, NO MUSICAL INSTRUMENTS, NO TEXT OR LETTERS, NO WATERMARKS, NO CRYSTAL BALLS OR OCCULT SYMBOLS.",
    ].join(" "),
  };
}

/**
 * Fail-closed Salafi Halal Vision audit for a single generated keyframe or extracted video frame batch.
 * Rejects ANY human eyes/nose/mouth, women, animals/birds, musical instruments, occult symbols, or text/logos.
 */
export async function auditAiCinemaFramesHalal(
  frames: Array<{ base64: string; mimeType: string }>,
  opts: { allowFacelessStylizedFigure: boolean },
): Promise<{ passed: boolean; reasons: string[] }> {
  if (!process.env.GEMINI_API_KEY || frames.length === 0) {
    return { passed: false, reasons: ["no_api_key_or_frames"] };
  }
  const prompt = `You are a strict Salafi Islamic visual compliance auditor inspecting ${frames.length} 9:16 frame(s) of a 3D animated film.
Return ONLY valid JSON:
{
  "hasFacialFeatures": boolean,
  "hasWomen": boolean,
  "hasHumanWhenForbidden": boolean,
  "hasAnimalsOrBirds": boolean,
  "hasMusicalInstruments": boolean,
  "hasOccultOrIdols": boolean,
  "hasTextOrWatermark": boolean,
  "isBlurryOrCorrupted": boolean
}
Rules:
- "hasFacialFeatures": true if ANY eye, eyebrow, nose, mouth, lips, or human facial detail is visible on any figure.
- "hasWomen": true if ANY female figure appears.
- "hasHumanWhenForbidden": ${
    opts.allowFacelessStylizedFigure
      ? "always false (a single completely faceless stylized rear/profile 3D figure with NO eyes/nose/mouth is permitted)."
      : "true if ANY human figure, silhouette, or body part appears (this scene must be 100% character-free architecture/nature)."
  }
- "hasAnimalsOrBirds": true if ANY animal, bird, horse, camel, butterfly, or creature appears.
- "hasMusicalInstruments": true if ANY musical instrument appears.
- "hasOccultOrIdols": true if ANY cross, statue, idol, crystal ball, glowing magic orb on pedestal, or occult symbol appears.
- "hasTextOrWatermark": true if ANY letters, words, logos, or watermarks appear.
- "isBlurryOrCorrupted": true if the image is heavily smeared, double-exposed/ghosted, severely blurry, or garbled.`;

  try {
    const raw = await geminiImageAnalysis(frames, prompt, { jsonMode: true, timeoutMs: 35_000 });
    const cleaned = String(raw || "").replace(/```json/gi, "").replace(/```/g, "").trim();
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    const parsed = JSON.parse(first >= 0 && last > first ? cleaned.slice(first, last + 1) : cleaned);
    const reasons: string[] = [];
    if (parsed.hasFacialFeatures === true) reasons.push("facial_features");
    if (parsed.hasWomen === true) reasons.push("women");
    if (!opts.allowFacelessStylizedFigure && parsed.hasHumanWhenForbidden === true) reasons.push("human_in_symbolic_scene");
    if (parsed.hasAnimalsOrBirds === true) reasons.push("animals_or_birds");
    if (parsed.hasMusicalInstruments === true) reasons.push("musical_instruments");
    if (parsed.hasOccultOrIdols === true) reasons.push("occult_or_idols");
    if (parsed.hasTextOrWatermark === true) reasons.push("text_or_watermark");
    if (parsed.isBlurryOrCorrupted === true) reasons.push("blurry_or_corrupted");
    return { passed: reasons.length === 0, reasons };
  } catch (err: any) {
    // Fail-closed: if Vision audit fails, reject rather than letting unverified AI imagery through!
    return { passed: false, reasons: [`vision_audit_error:${String(err?.message || "unknown").slice(0, 60)}`] };
  }
}

/**
 * Backend A: Google Veo 3 / Veo 2 Image-to-Video via Gemini API `predictLongRunning`.
 * Gracefully returns null if the configured key/region does not have Veo enabled.
 */
async function tryAnimateWithGoogleVeo(params: {
  keyframeBase64: string;
  keyframeMimeType: string;
  motionPrompt: string;
  outMp4Path: string;
}): Promise<boolean> {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey || String(process.env.AI_CINEMA_ENABLE_VEO || "true").toLowerCase() === "false") {
    return false;
  }

  const veoModels = [
    process.env.AI_CINEMA_VEO_MODEL || "veo-3.0-generate-preview",
    "veo-2.0-generate-001",
  ].filter(Boolean);

  for (const model of veoModels) {
    try {
      const submitUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:predictLongRunning?key=${apiKey}`;
      const submitRes = await fetchWithTimeout(
        submitUrl,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instances: [
              {
                prompt: params.motionPrompt,
                image: {
                  bytesBase64Encoded: params.keyframeBase64,
                  mimeType: params.keyframeMimeType,
                },
              },
            ],
            parameters: {
              aspectRatio: "9:16",
              durationSeconds: 5,
              personGeneration: "dont_allow",
            },
          }),
        },
        30_000,
      );
      if (!submitRes || !submitRes.ok) {
        continue;
      }
      const opJson: any = await submitRes.json().catch(() => null);
      const opName = String(opJson?.name || "").trim();
      if (!opName) continue;

      const deadline = Date.now() + 180_000;
      while (Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 6000));
        const pollRes = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/${opName}?key=${apiKey}`,
          { method: "GET" },
          20_000,
        );
        if (!pollRes || !pollRes.ok) continue;
        const pollJson: any = await pollRes.json().catch(() => null);
        if (!pollJson?.done) continue;

        const videoObj =
          pollJson?.response?.generateVideoResponse?.generatedSamples?.[0]?.video ||
          pollJson?.response?.predictions?.[0]?.video;
        const videoUri = String(videoObj?.uri || "").trim();
        const bytesB64 = String(videoObj?.bytesBase64Encoded || "").trim();

        if (bytesB64) {
          await fs.writeFile(params.outMp4Path, Buffer.from(bytesB64, "base64"));
          return true;
        }
        if (videoUri) {
          const sep = videoUri.includes("?") ? "&" : "?";
          const dlRes = await fetchWithTimeout(`${videoUri}${sep}key=${apiKey}`, { method: "GET" }, 45_000);
          if (dlRes && dlRes.ok) {
            const arr = await dlRes.arrayBuffer();
            if (arr.byteLength > 20_000) {
              await fs.writeFile(params.outMp4Path, Buffer.from(arr));
              return true;
            }
          }
        }
        break;
      }
    } catch {
      // Try next Veo model or fall back gracefully
    }
  }
  return false;
}

/**
 * Backend B: Higgsfield / Fal.ai Video Generation (Kling 3 / Seedance) when API keys are configured.
 */
async function tryAnimateWithHiggsfieldOrFal(params: {
  motionPrompt: string;
  outMp4Path: string;
}): Promise<boolean> {
  const hasHiggsfield = Boolean(
    (process.env.HIGGSFIELD_API_KEY || "").trim() || (process.env.FAL_KEY || "").trim(),
  );
  if (!hasHiggsfield) return false;

  try {
    const { submitOpenHiggsfieldGenerationDirect, pollOpenHiggsfieldStatusesDirect } = await import(
      "./open-higgsfield.functions"
    );
    const preferredModel = process.env.AI_CINEMA_VIDEO_MODEL || "kling-3";
    const submitted = await submitOpenHiggsfieldGenerationDirect({
      modelId: preferredModel,
      prompt: params.motionPrompt,
      settings: { aspect_ratio: "9:16", duration: "5" },
      allowGeminiFallback: false,
    });
    if (!submitted?.requestId || submitted.providerUsed === "gemini-fallback") {
      return false;
    }

    const deadline = Date.now() + 180_000;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 6000));
      const statuses = await pollOpenHiggsfieldStatusesDirect({ requestIds: [submitted.requestId] });
      const st = statuses[0];
      if (!st) break;
      if (st.status === "failed" || st.status === "canceled") return false;
      if (st.status === "completed") {
        const videoUrl = (st.mediaUrls || []).find((u) => /^https?:\/\//i.test(u));
        if (!videoUrl) return false;
        const res = await fetchWithTimeout(videoUrl, { method: "GET" }, 45_000);
        if (!res || !res.ok) return false;
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.byteLength < 20_000) return false;
        await fs.writeFile(params.outMp4Path, buf);
        return true;
      }
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Extracts silent (`-an`, 0% music!) 1080×1920 24fps lossless PNG frames from a generated AI video clip,
 * then runs a fail-closed 4-frame Salafi Halal Vision audit at 15%, 40%, 65%, 90%.
 */
async function extractAndAuditSilentClipFrames(params: {
  mp4Path: string;
  outFramesDir: string;
  allowFacelessStylizedFigure: boolean;
  maxFrames?: number;
}): Promise<string[] | null> {
  const ffmpegBin = resolveFfmpegBin();
  await fs.mkdir(params.outFramesDir, { recursive: true });
  const maxFrames = Math.max(24, Math.min(96, params.maxFrames ?? 48));

  try {
    await execFileAsync(
      ffmpegBin,
      [
        "-y",
        "-i",
        params.mp4Path,
        "-an",
        "-vf",
        "scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,fps=24",
        "-frames:v",
        String(maxFrames),
        "-compression_level",
        "3",
        path.join(params.outFramesDir, "frame_%04d.png"),
      ],
      { timeout: 60_000, maxBuffer: 8 * 1024 * 1024 },
    );
  } catch {
    return null;
  }

  const entries = (await fs.readdir(params.outFramesDir).catch(() => []))
    .filter((f) => /^frame_\d+\.png$/i.test(f))
    .sort()
    .map((f) => path.join(params.outFramesDir, f));

  if (entries.length < 12) return null;

  // 4-frame fail-closed Salafi Halal Vision audit (15%, 40%, 65%, 90%)
  const auditIndices = [0.15, 0.40, 0.65, 0.90].map((p) =>
    Math.min(entries.length - 1, Math.max(0, Math.floor(p * (entries.length - 1)))),
  );
  const uniqueAuditPaths = Array.from(new Set(auditIndices)).map((i) => entries[i]);
  const auditFrames: Array<{ base64: string; mimeType: string }> = [];
  for (const fp of uniqueAuditPaths) {
    try {
      const sharpMod = (await import("sharp")).default;
      const jpgBuf = await sharpMod(fp).jpeg({ quality: 88 }).toBuffer();
      auditFrames.push({ base64: jpgBuf.toString("base64"), mimeType: "image/jpeg" });
    } catch {
      const rawBuf = await fs.readFile(fp).catch(() => null);
      if (rawBuf) auditFrames.push({ base64: rawBuf.toString("base64"), mimeType: "image/png" });
    }
  }

  const audit = await auditAiCinemaFramesHalal(auditFrames, {
    allowFacelessStylizedFigure: params.allowFacelessStylizedFigure,
  });
  if (!audit.passed) {
    console.warn(`[ai-cinema-film] ❌ AI clip rejected by 4-frame Halal Vision audit: ${audit.reasons.join(", ")}`);
    return null;
  }
  return entries;
}

/**
 * Backend C ($0 Local Fallback): Renders 48 razor-sharp 1080×1920 24fps PNG frames from an audited 2K keyframe
 * using Depth-Anything-V2 4-plane parallax layers (when available) or high-precision 2K Lanczos3 sub-pixel dolly.
 * ZERO FFmpeg minterpolate, ZERO JPEG recompression!
 */
async function renderDepthParallax1080pFrames(params: {
  keyframePngPath: string;
  outFramesDir: string;
  frameCount?: number;
  shotIndex: number;
}): Promise<string[]> {
  const sharp = (await import("sharp")).default;
  await fs.mkdir(params.outFramesDir, { recursive: true });
  const frameCount = Math.max(24, Math.min(72, params.frameCount ?? 48));

  // Normalize keyframe to high-res 1224×2176 master plate (13.3% overscan for silky 1080×1920 pan/dolly!)
  const masterW = 1224;
  const masterH = 2176;
  const masterBuf = await sharp(params.keyframePngPath)
    .resize(masterW, masterH, { fit: "cover", kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 3 })
    .toBuffer();

  // Attempt optional 4-layer Depth-Anything-V2 split for true foreground/midground parallax
  let fgBuf: Buffer | null = null;
  const splitterScript = path.resolve(process.cwd(), "scripts", "depth_3d_layer_splitter.py");
  const hasSplitter = await fs.access(splitterScript).then(() => true).catch(() => false);
  if (hasSplitter && process.env.AI_CINEMA_DISABLE_DEPTH_SPLIT !== "true") {
    try {
      const splitDir = path.join(params.outFramesDir, "_depth_layers");
      await fs.mkdir(splitDir, { recursive: true });
      const plateTmp = path.join(splitDir, "master.png");
      await fs.writeFile(plateTmp, masterBuf);
      let gpuDepthOk = false;
      try {
        const { tryOffloadDepthSplitToGpuWorker } = await import("./gpu-render-client");
        const gpuRes = await tryOffloadDepthSplitToGpuWorker({
          images: [{ id: `shot_${params.shotIndex}`, pngBuffer: masterBuf }],
          outRootDir: splitDir,
        });
        const fgLayer = gpuRes?.[0]?.layers?.find((l) => l.filePath.includes("layer_fg") || l.depth >= 0.85);
        if (fgLayer?.filePath) {
          fgBuf = await fs.readFile(fgLayer.filePath).catch(() => null);
          gpuDepthOk = Boolean(fgBuf);
        }
      } catch {}
      if (!gpuDepthOk) {
        await execFileAsync(
          "python3",
          [splitterScript, "--input", plateTmp, "--out-dir", splitDir],
          { timeout: 35_000, maxBuffer: 4 * 1024 * 1024 },
        );
        const fgCandidate = path.join(splitDir, "layer_fg.png");
        const fgExists = await fs.access(fgCandidate).then(() => true).catch(() => false);
        if (fgExists) {
          fgBuf = await fs.readFile(fgCandidate);
        }
      }
    } catch {
      fgBuf = null;
    }
  }

  const outFiles: string[] = [];
  const panDir = params.shotIndex % 2 === 0 ? 1 : -1;
  for (let f = 0; f < frameCount; f++) {
    const t = frameCount > 1 ? f / (frameCount - 1) : 0;
    // C2 quintic smootherstep: zero velocity AND zero acceleration at shot boundaries!
    const ease = t * t * t * (t * (t * 6 - 15) + 10);
    // Gentle 100% crisp 1:1 crop dolly across the 2K plate (ZERO upscaling blur!)
    const cropW = Math.round(1188 - ease * 108); // 1188 -> 1080
    const cropH = Math.round((cropW * 16) / 9);
    const maxLeft = Math.max(0, masterW - cropW);
    const maxTop = Math.max(0, masterH - cropH);
    const left = Math.round(maxLeft * (0.5 + panDir * (ease - 0.5) * 0.45));
    const top = Math.round(maxTop * (0.48 - ease * 0.14));

    const outPath = path.join(params.outFramesDir, `frame_${String(f + 1).padStart(4, "0")}.png`);
    let pipeline = sharp(masterBuf)
      .extract({
        left: Math.max(0, Math.min(maxLeft, left)),
        top: Math.max(0, Math.min(maxTop, top)),
        width: Math.min(masterW, cropW),
        height: Math.min(masterH, cropH),
      })
      .resize(1080, 1920, { kernel: sharp.kernel.lanczos3 });

    if (fgBuf) {
      // Foreground parallax shifts 1.45x faster than background for subtle theatrical 2.5D depth
      const fgLeft = Math.max(
        0,
        Math.min(maxLeft, Math.round(maxLeft * (0.5 + panDir * (ease - 0.5) * 0.68))),
      );
      const fgSlice = await sharp(fgBuf)
        .extract({
          left: fgLeft,
          top: Math.max(0, Math.min(maxTop, top)),
          width: Math.min(masterW, cropW),
          height: Math.min(masterH, cropH),
        })
        .resize(1080, 1920, { kernel: sharp.kernel.lanczos3 })
        .png({ compressionLevel: 1 })
        .toBuffer();
      pipeline = pipeline.composite([{ input: fgSlice, blend: "over" }]);
    }

    await pipeline.png({ compressionLevel: 3 }).toFile(outPath);
    outFiles.push(outPath);
  }
  return outFiles;
}

/**
 * Main Entrypoint for `visualMode: "ai_cinema_film"`.
 * Generates 2K stylized 3D keyframes (Nano Banana 3 + style continuity from Shot 0) ->
 * Fail-closed Salafi Halal Vision Gate -> Veo 3 / Kling 3 / Seedance OR $0 Depth-Anything-V2 1080p parallax ->
 * Returns a `Blender3DAssetBundle` ready for exact 1:1 zero-blur compositing in `motion-graphics-renderer.ts`!
 */
export async function renderAiCinemaFilmBundle(
  opts: AiCinemaFilmRenderOptions,
): Promise<Blender3DAssetBundle | null> {
  if (!process.env.GEMINI_API_KEY) {
    console.warn("[ai-cinema-film] GEMINI_API_KEY is missing; cannot run AI Cinema Film engine.");
    return null;
  }

  const scenes = (opts.plan.scenes || []).slice(0, 8);
  if (scenes.length === 0) return null;

  const hash = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        v: "ai_cinema_film_v1",
        title: opts.titleText || "",
        characterMode: opts.characterMode || "shaykh_3d_halal",
        scenes: scenes.map((s) => ({ i: s.index, txt: s.spokenText, bg: s.blenderStoryScene })),
      }),
    )
    .digest("hex")
    .slice(0, 16);

  const outputDir = path.join(os.tmpdir(), `nur_ai_cinema_film_${hash}_${Date.now()}`);
  await fs.mkdir(outputDir, { recursive: true });

  const animatedStoryScenes: NonNullable<Blender3DAssetBundle["animatedStoryScenes"]> = {};
  let masterStyleRef: { base64: string; mimeType: string } | undefined;

  for (let i = 0; i < scenes.length; i++) {
    if (opts.shouldAbort?.()) {
      throw new Error("RENDER_ABORTED_BY_USER");
    }
    const scene = scenes[i];
    const sceneDir = path.join(outputDir, `scene_${String(scene.index).padStart(2, "0")}`);
    await fs.mkdir(sceneDir, { recursive: true });

    let approvedKeyframe: { base64: string; mimeType: string; model: string; symbolicOnly: boolean } | null = null;

    // Attempt 1: planned 70/30 prompt; Attempt 2 (if Halal gate rejects): pure character-free symbolic prompt!
    for (let attempt = 0; attempt < 2; attempt++) {
      const built = buildAiCinemaKeyframePrompt({
        scene,
        titleText: opts.titleText,
        characterMode: opts.characterMode,
        forceSymbolicOnly: attempt === 1,
        shotIndex: i,
      });
      try {
        const gen = await geminiGenerateImage(built.prompt, {
          rawPrompt: true,
          aspectRatio: "9:16",
          imageSize: "2K",
          referenceImages: masterStyleRef ? [masterStyleRef] : undefined,
          timeoutMs: 75_000,
        });
        const audit = await auditAiCinemaFramesHalal(
          [{ base64: gen.base64, mimeType: gen.mimeType }],
          { allowFacelessStylizedFigure: !built.symbolicOnly },
        );
        if (audit.passed) {
          approvedKeyframe = { ...gen, symbolicOnly: built.symbolicOnly };
          if (!masterStyleRef) {
            masterStyleRef = { base64: gen.base64, mimeType: gen.mimeType };
          }
          break;
        }
        console.warn(
          `[ai-cinema-film] Scene ${scene.index} keyframe attempt ${attempt + 1} rejected by Halal gate (${audit.reasons.join(",")}).`,
        );
      } catch (err: any) {
        console.warn(`[ai-cinema-film] Scene ${scene.index} keyframe attempt ${attempt + 1} error:`, err?.message || err);
      }
    }

    if (!approvedKeyframe) {
      continue;
    }

    const keyframePath = path.join(sceneDir, "keyframe_2k.png");
    const sharp = (await import("sharp")).default;
    await sharp(Buffer.from(approvedKeyframe.base64, "base64"))
      .png({ compressionLevel: 3 })
      .toFile(keyframePath);

    const motionPrompt = approvedKeyframe.symbolicOnly
      ? "Slow majestic cinema camera dolly through carved Islamic sandstone architecture, gentle warm golden volumetric sunbeams, flickering brass lantern glow, subtle atmospheric dust motes. Strictly zero humans, zero animals, zero text, zero camera shake."
      : "Slow subtle cinema dolly in 3D animated Pixar/Bilal film style, gentle wind rippling the dark bisht cloak fabric, warm golden lantern light, calm reverent posture seen from three-quarter rear view. Strictly faceless with zero eyes/nose/mouth, zero sudden limb movement, zero text.";

    const rawVideoPath = path.join(sceneDir, "ai_clip.mp4");
    const framesDir = path.join(sceneDir, "frames_1080p");
    let frameFiles: string[] | null = null;
    let motionBackend: AiCinemaMotionBackend = "depth_parallax_1080p";

    // Try Veo 3/2 first, then Higgsfield/Fal Kling 3, then $0 Depth-Anything-V2 1080p parallax
    if (
      await tryAnimateWithGoogleVeo({
        keyframeBase64: approvedKeyframe.base64,
        keyframeMimeType: approvedKeyframe.mimeType,
        motionPrompt,
        outMp4Path: rawVideoPath,
      })
    ) {
      frameFiles = await extractAndAuditSilentClipFrames({
        mp4Path: rawVideoPath,
        outFramesDir: framesDir,
        allowFacelessStylizedFigure: !approvedKeyframe.symbolicOnly,
      });
      if (frameFiles) motionBackend = "veo3";
    }

    if (
      !frameFiles &&
      (await tryAnimateWithHiggsfieldOrFal({
        motionPrompt,
        outMp4Path: rawVideoPath,
      }))
    ) {
      frameFiles = await extractAndAuditSilentClipFrames({
        mp4Path: rawVideoPath,
        outFramesDir: framesDir,
        allowFacelessStylizedFigure: !approvedKeyframe.symbolicOnly,
      });
      if (frameFiles) motionBackend = "higgsfield_kling";
    }

    if (!frameFiles) {
      frameFiles = await renderDepthParallax1080pFrames({
        keyframePngPath: keyframePath,
        outFramesDir: framesDir,
        frameCount: 48,
        shotIndex: i,
      });
      motionBackend = "depth_parallax_1080p";
    }

    const storySceneId = (scene.blenderStoryScene || "mosque_courtyard_dawn") as Blender3DStorySceneId;
    animatedStoryScenes[scene.index] = {
      storyScene: storySceneId,
      frameFiles,
      embedded3DActor: true,
      native3DCharacter: !approvedKeyframe.symbolicOnly,
      nativeWidth: 1080,
      nativeHeight: 1920,
    };

    console.log(
      `[ai-cinema-film] ✅ Scene ${scene.index}/${scenes.length}: ${frameFiles.length} crisp 1080×1920 PNGs (keyframe=${approvedKeyframe.model}, motion=${motionBackend}, symbolicOnly=${approvedKeyframe.symbolicOnly})`,
    );
    opts.onProgress?.(Math.round(((i + 1) / scenes.length) * 100));
  }

  if (Object.keys(animatedStoryScenes).length === 0) {
    await fs.rm(outputDir, { recursive: true, force: true }).catch(() => {});
    return null;
  }

  return {
    outputDir,
    manifest: {
      engine: "ai_cinema_film",
      paletteId: opts.plan.paletteId || "midnight_sapphire",
      title: null,
      headlinesAtlas: null,
      worlds: {},
      wordAtlases: [],
      timingsSec: {},
    },
    animatedStoryScenes,
    cleanup: async () => {
      await fs.rm(outputDir, { recursive: true, force: true }).catch(() => {});
    },
  };
}
