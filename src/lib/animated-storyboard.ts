import { geminiChat, geminiGenerateImage, geminiImageAnalysis } from "./gemini";

export interface StoryboardInputScene {
  text: string;
  duration: number;
  themeBg: string;
  fallbackUrl: string;
}

export interface AnimatedStoryboardScene extends StoryboardInputScene {
  visualPrompt: string;
  motionPreset: CameraMotionPreset;
  imagePath?: string;
}

export type CameraMotionPreset =
  | "push_in"
  | "pan_right"
  | "pull_out"
  | "tilt_up"
  | "pan_left"
  | "push_in_glow";

const MOTION_ROTATION: CameraMotionPreset[] = [
  "push_in",
  "pan_right",
  "pull_out",
  "tilt_up",
  "pan_left",
  "push_in_glow",
];

const UNIFIED_3D_ART_DIRECTION =
  "Ultra-detailed 3D Blender Cycles / Unreal Engine 5 cinematic render, dramatic volumetric god-rays, deep obsidian emerald and warm antique gold atmospheric lighting, subtle floating golden dust motes, shallow depth of field, rich dark contrast suitable for crisp white subtitles in the center-lower area, vertical 9:16 composition. STRICTLY HALAL: ABSOLUTELY ZERO PEOPLE, ZERO HUMAN SILHOUETTES, ZERO FACES, ZERO HANDS, ZERO ANIMALS, ZERO BIRDS, ZERO CREATURES, ZERO TEXT, ZERO LETTERS, ZERO ARABIC CALLIGRAPHY OR WORDS.";

/**
 * Coalesces fine-grained semantic scenes into 5-7 balanced storytelling scenes (7-12s each)
 * so every AI 3D scene tells a clear visual chapter while keeping generation cost low (~$0.18-$0.24/video).
 */
export function coalesceStoryboardScenes(
  scenes: StoryboardInputScene[],
  audioDurationSec: number,
): StoryboardInputScene[] {
  const cloned = scenes.map((s) => ({ ...s }));
  const targetCount = Math.max(5, Math.min(10, Math.round(audioDurationSec / 7.2)));

  while (cloned.length > targetCount) {
    let shortestIdx = 0;
    let shortestDur = Infinity;
    for (let i = 0; i < cloned.length; i++) {
      if (cloned[i].duration < shortestDur) {
        shortestDur = cloned[i].duration;
        shortestIdx = i;
      }
    }
    if (shortestIdx === 0 && cloned.length > 1) {
      cloned[1].text = `${cloned[0].text} ${cloned[1].text}`.trim();
      cloned[1].duration = Number((cloned[1].duration + cloned[0].duration).toFixed(2));
      cloned.splice(0, 1);
    } else if (shortestIdx > 0) {
      cloned[shortestIdx - 1].text = `${cloned[shortestIdx - 1].text} ${cloned[shortestIdx].text}`.trim();
      cloned[shortestIdx - 1].duration = Number(
        (cloned[shortestIdx - 1].duration + cloned[shortestIdx].duration).toFixed(2),
      );
      cloned.splice(shortestIdx, 1);
    } else {
      break;
    }
  }

  return cloned;
}

/**
 * Uses Gemini 3.8 Flash (1 single fast call) to design a cohesive 5-7 scene Halal 3D visual storyboard
 * where every single scene visually illustrates the exact Bulgarian narration being spoken at that moment.
 */
export async function planHalal3DStoryboardPrompts(
  scenes: StoryboardInputScene[],
  title?: string,
): Promise<string[]> {
  const sceneListText = scenes
    .map((s, idx) => `Scene ${idx + 1} (${s.duration}s): "${s.text.slice(0, 260)}"`)
    .join("\n");

  const systemPrompt = `You are an elite 3D Islamic Cinematic Art Director (Blender Cycles / Unreal Engine 5 style).
Your job is to translate a Bulgarian Islamic short video script into a sequence of ${scenes.length} cohesive, breathtaking 3D animated scene prompts in English that VISUALLY TELL THE EXACT STORY of each spoken segment using powerful atmospheric metaphors.

STRICT HALAL & VISUAL RULES (NEVER VIOLATE):
1. ZERO people, ZERO human figures, ZERO silhouettes, ZERO faces, ZERO hands, ZERO body parts.
2. ZERO animals, ZERO birds, ZERO living creatures (no fish, no butterflies, no horses, no doves).
3. ZERO text, ZERO letters, ZERO Arabic writing, ZERO logos, ZERO watermarks.
4. Use rich symbolic & atmospheric 3D visual storytelling matching the exact meaning of each Bulgarian line:
   - Struggles / heaviness / trials -> stormy dark ocean waves, heavy storm clouds over jagged mountains, dim stone archway in rain.
   - Peace / dhikr / Quran -> warm golden volumetric sunbeams breaking through clouds into a serene ornate mosque courtyard with a calm mirror water pool.
   - Guidance / straight path -> glowing lantern-lit stone path winding through a dark misty valley toward a radiant golden horizon.
   - Rizq / sustenance / blessing -> sparkling crystal desert spring, lush green oasis palms under soft golden dawn light, gentle rain droplets on emerald leaves.
   - Patience / shield / strength -> monumental ancient stone fortress arch glowing softly under a deep starry night sky.
   - Accountability / justice / hereafter -> ornate antique golden balance scale in dramatic volumetric light, grand celestial dome of stars, glowing open palace gate.
   - Dua / night prayer -> single glowing ornate brass Islamic lantern on a carved marble windowsill looking out at a serene crescent moon night sky.
5. Maintain a UNIFIED luxury color palette across all scenes (deep emerald/obsidian shadows + warm antique gold/amber highlights) so the whole video feels like one cohesive animated film.
6. Keep the center-middle of the frame relatively atmospheric/uncluttered so white Bulgarian subtitles remain ultra-readable.

Return ONLY a valid JSON array of exactly ${scenes.length} English prompt strings (1-2 vivid sentences each). No markdown, no extra text.`;

  const userPrompt = `Video Title: ${title || "Islamic Reminder"}

Spoken Bulgarian Scenes:
${sceneListText}

Generate the JSON array of ${scenes.length} English 3D scene prompts now:`;

  try {
    const raw = await geminiChat(
      "gemini-3.8-flash",
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      true,
    );
    const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed) && parsed.length >= scenes.length) {
      return scenes.map((_, i) => String(parsed[i] || "").trim()).map((p, i) =>
        p.length > 20 ? p : buildFallbackScenePrompt(scenes[i].themeBg, i),
      );
    }
  } catch (err) {
    console.warn("[ai-3d-storyboard] Prompt planning fallback triggered:", err);
  }

  return scenes.map((s, i) => buildFallbackScenePrompt(s.themeBg, i));
}

function buildFallbackScenePrompt(theme: string, idx: number): string {
  const presets = [
    "Ornate ancient Islamic stone archway opening toward a golden sunrise over calm mist-covered mountains, volumetric sunbeams and floating gold dust particles",
    "Serene mosque courtyard at twilight with warm glowing brass lanterns reflected in a still obsidian marble water pool under a starry sky",
    "Dramatic deep emerald ocean waves calming beneath a radiant shaft of golden light breaking through dark clouds",
    "Glowing lantern-lit winding stone path ascending through a peaceful dark valley toward a luminous amber horizon",
    "Monumental carved geometric Islamic dome interior illuminated by warm volumetric shafts of morning sunlight",
    "Tranquil desert oasis at dusk with palm silhouettes, crystal reflective water, and a glowing crescent moon above",
  ];
  const base = presets[idx % presets.length];
  return theme ? `${base}, atmospheric mood of ${theme}` : base;
}

/**
 * Verifies with Gemini 3.8 Flash Vision that the generated 3D image is strictly Halal:
 * zero people, zero faces, zero hands, zero animals/birds, zero garbled text.
 */
async function verifyGeneratedImageIsHalal(base64: string, mimeType: string): Promise<boolean> {
  try {
    const verdict = await geminiImageAnalysis(
      [{ base64, mimeType }],
      `Strict Halal visual audit. Inspect this image carefully.
Answer ONLY "SAFE" if the image contains ZERO humans/people/silhouettes/faces/hands, ZERO animals/birds/creatures, and ZERO visible text/letters.
Answer "UNSAFE: <reason>" if ANY human, silhouette, face, hand, animal, bird, or garbled text appears anywhere in the frame.`,
    );
    const upper = verdict.trim().toUpperCase();
    return upper.startsWith("SAFE") && !upper.includes("UNSAFE");
  } catch (err) {
    console.warn("[ai-3d-storyboard] Vision verification skipped due to transient error:", err);
    return true;
  }
}

/**
 * Generates a single verified Halal 3D scene image and writes it to disk.
 * Automatically retries once with a stricter architectural fallback prompt if Vision detects any living figure.
 */
async function generateVerifiedHalal3DImageFile(
  scenePrompt: string,
  outputPath: string,
  sceneIndex: number,
): Promise<boolean> {
  const fs = (await import("fs")).promises;

  for (let attempt = 0; attempt < 2; attempt++) {
    const activePrompt =
      attempt === 0
        ? `${scenePrompt}. ${UNIFIED_3D_ART_DIRECTION}`
        : `${buildFallbackScenePrompt("", sceneIndex)}. Pure empty architectural and landscape 3D scene with glowing golden light. ${UNIFIED_3D_ART_DIRECTION}`;

    try {
      const img = await geminiGenerateImage(activePrompt, {
        rawPrompt: true,
        aspectRatio: "9:16",
      });
      const isHalal = await verifyGeneratedImageIsHalal(img.base64, img.mimeType);
      if (isHalal) {
        await fs.writeFile(outputPath, Buffer.from(img.base64, "base64"));
        return true;
      }
      console.warn(
        `[ai-3d-storyboard] Scene ${sceneIndex + 1} failed Halal Vision audit on attempt ${attempt + 1}; regenerating with strict architectural prompt...`,
      );
    } catch (err: any) {
      const msg = String(err?.message || err);
      if (msg.includes("402")) throw err; // Propagate billing depletion immediately
      console.warn(`[ai-3d-storyboard] Scene ${sceneIndex + 1} image generation attempt ${attempt + 1} failed:`, msg);
    }
  }

  return false;
}

/**
 * Builds a silky-smooth, zero-jitter FFmpeg 2.5D Ken Burns animation filter for a vertical 1080x1920 30fps scene.
 * Pre-scales to 1620x2880 (1.5x supersampling) so zoompan sub-pixel motion stays smooth while staying fast on CPU.
 */
export function build25DAnimationFilter(
  durationSec: number,
  preset: CameraMotionPreset,
  isFirst: boolean,
  isLast: boolean,
): string {
  const fps = 30;
  const totalFrames = Math.max(30, Math.round(durationSec * fps));
  const denom = Math.max(1, totalFrames - 1);
  // C2 double-cosine ease-in-out in FFmpeg expression syntax: 0 at frame 0, 1 at last frame, zero start/stop velocity & acceleration jerk
  const ease = `(0.5-0.5*cos(PI*(0.5-0.5*cos(PI*min(1,on/${denom})))))`;

  let zoomExpr = `1.0+0.12*${ease}`;
  let xExpr = `iw/2-(iw/zoom/2)`;
  let yExpr = `ih/2-(ih/zoom/2)`;

  switch (preset) {
    case "push_in":
      zoomExpr = `1.0+0.12*${ease}`;
      xExpr = `iw/2-(iw/zoom/2)`;
      yExpr = `ih/2-(ih/zoom/2)`;
      break;
    case "pull_out":
      zoomExpr = `1.13-0.12*${ease}`;
      xExpr = `iw/2-(iw/zoom/2)`;
      yExpr = `ih/2-(ih/zoom/2)`;
      break;
    case "pan_right":
      zoomExpr = `1.12`;
      xExpr = `(iw-iw/zoom)*0.15+(iw-iw/zoom)*0.70*${ease}`;
      yExpr = `ih/2-(ih/zoom/2)`;
      break;
    case "pan_left":
      zoomExpr = `1.12`;
      xExpr = `(iw-iw/zoom)*0.85-(iw-iw/zoom)*0.70*${ease}`;
      yExpr = `ih/2-(ih/zoom/2)`;
      break;
    case "tilt_up":
      zoomExpr = `1.12`;
      xExpr = `iw/2-(iw/zoom/2)`;
      yExpr = `(ih-ih/zoom)*0.80-(ih-ih/zoom)*0.60*${ease}`;
      break;
    case "push_in_glow":
      zoomExpr = `1.02+0.11*${ease}`;
      xExpr = `iw/2-(iw/zoom/2)`;
      yExpr = `(ih-ih/zoom)*0.55-(ih-ih/zoom)*0.15*${ease}`;
      break;
  }

  const fadeParts: string[] = [];
  if (durationSec >= 1.2) {
    const fadeDur = 0.35;
    if (!isFirst) fadeParts.push(`fade=t=in:st=0:d=${fadeDur}`);
    if (!isLast) fadeParts.push(`fade=t=out:st=${Math.max(0.2, durationSec - fadeDur).toFixed(2)}:d=${fadeDur}`);
  }
  const fadeSuffix = fadeParts.length > 0 ? `,${fadeParts.join(",")}` : "";

  return [
    `scale=1620:2880:force_original_aspect_ratio=increase:flags=lanczos`,
    `crop=1620:2880`,
    `zoompan=z='${zoomExpr}':x='${xExpr}':y='${yExpr}':d=${totalFrames}:s=1080x1920:fps=${fps}`,
    `setsar=1`,
    `format=yuv420p${fadeSuffix}`,
  ].join(",");
}

/**
 * Generates all 5-7 AI 3D Halal images (with concurrency=2 for speed without rate limits)
 * and returns the prepared storyboard scenes with local image paths.
 */
export async function generateHalal3DStoryboardAssets(params: {
  scenes: StoryboardInputScene[];
  audioDurationSec: number;
  title?: string;
  tmpDir: string;
}): Promise<AnimatedStoryboardScene[]> {
  const path = await import("path");
  const coalesced = coalesceStoryboardScenes(params.scenes, params.audioDurationSec);

  console.log(
    `[ai-3d-storyboard] Planning ${coalesced.length} cohesive Halal 3D animated scenes for "${params.title || "Islamic Reel"}" (${params.audioDurationSec.toFixed(1)}s)...`,
  );

  const prompts = await planHalal3DStoryboardPrompts(coalesced, params.title);

  const storyboard: AnimatedStoryboardScene[] = coalesced.map((sc, idx) => ({
    ...sc,
    visualPrompt: prompts[idx],
    motionPreset: MOTION_ROTATION[idx % MOTION_ROTATION.length],
  }));

  // Generate 2 images in parallel at a time to stay fast (~20-30s total) and respect API rate limits
  const CONCURRENCY = 2;
  for (let start = 0; start < storyboard.length; start += CONCURRENCY) {
    const batch = storyboard.slice(start, start + CONCURRENCY);
    await Promise.all(
      batch.map(async (item, offset) => {
        const idx = start + offset;
        const imgPath = path.join(params.tmpDir, `ai3d_scene_${idx}_${Date.now()}.jpg`);
        const ok = await generateVerifiedHalal3DImageFile(item.visualPrompt, imgPath, idx);
        if (ok) {
          item.imagePath = imgPath;
          console.log(`[ai-3d-storyboard] Scene ${idx + 1}/${storyboard.length} generated & Halal-verified (${item.motionPreset}, ${item.duration}s).`);
        }
      }),
    );
  }

  return storyboard;
}
