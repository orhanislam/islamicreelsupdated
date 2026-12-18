import {
  detectServedServiceTier,
  postGeminiGenerateContentWithFlexFallback,
  recordGeminiUsage,
} from "./gemini";
import type {
  Motion2DArtStyleId,
  MotionPaletteSpec,
  MotionScenePlan,
} from "./motion-graphics-director";

const IMAGE_MODELS = [
  "gemini-3.1-flash-image",
  "gemini-2.5-flash-image",
  "gemini-3.1-flash-lite-image",
];

const MOOD_BY_PALETTE: Record<string, string> = {
  emerald_royal: "deep emerald green and warm golden hour color palette, serene Islamic architectural elegance",
  midnight_sapphire: "deep midnight sapphire blue twilight with soft warm lantern gold accents, tranquil spiritual night",
  desert_amber: "warm golden desert amber sunrise with luminous sunbeams, hopeful majestic atmosphere",
  parchment_scholar: "warm ivory sunlit ancient Islamic courtyard and library arches, scholarly golden light",
  obsidian_glow: "dramatic deep charcoal night sky with radiant warm amber light rays piercing through clouds",
};

const ART_STYLE_BY_ID: Record<string, string> = {
  desert_dunes_horizon: "Modern 2D flat-vector desert horizon illustration",
  mosque_courtyard_night: "Minimalist 2D night mosque courtyard illustration",
  mountain_river_valley: "Warm 2D storybook mountain valley illustration",
  olive_grove_breeze: "Sleek 2D sunlit olive grove illustration",
  starlit_archway_journey: "Clean 2D animated film archway background",
};

const SALAFI_HALAL_NEGATIVE =
  "STRICTLY ZERO 3D renders, ZERO 3D CGI, ZERO photorealistic photos, " +
  "STRICTLY ZERO people, ZERO human figures, ZERO faces, ZERO eyes, ZERO hands, ZERO animals, ZERO birds, ZERO statues, " +
  "ZERO crystal balls, ZERO glass orbs, ZERO glowing spheres, ZERO pedestals or altars, ZERO magic/fortune-telling/occult/esoteric/mystical objects, ZERO amulets or talismans, ZERO evil eyes, ZERO pentagrams/mandalas, " +
  "ZERO text, ZERO letters, ZERO Arabic calligraphy, ZERO watermarks, ZERO logos. " +
  "ONLY pure 2D illustrated natural landscapes (mountains, sky, water, trees, desert, rain, sunlight) or real sunlit classical Islamic stone courtyards/arches.";

async function generateSingleSceneImage(promptText: string): Promise<Buffer | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  for (const model of IMAGE_MODELS) {
    try {
      const attempt = await postGeminiGenerateContentWithFlexFallback({
        model,
        apiKey,
        timeoutMs: 32_000,
        flexMinTimeoutMs: 80_000,
        body: {
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            responseModalities: ["IMAGE"],
          },
        },
      });
      const res = attempt.res;
      if (!res || !res.ok) {
        if (res) await res.text().catch(() => {});
        if (res?.status === 402) return null;
        continue;
      }

      const json: any = await res.json();
      const servedTier = detectServedServiceTier(res, json, attempt.requestedTier);
      recordGeminiUsage(model, servedTier, json?.usageMetadata);
      const imgPart = json?.candidates?.[0]?.content?.parts?.find((p: any) => p?.inlineData?.data);
      if (imgPart?.inlineData?.data) {
        const buf = Buffer.from(imgPart.inlineData.data, "base64");
        if (buf.length > 10_000) {
          return buf;
        }
      }
    } catch {
      continue;
    }
  }
  return null;
}

/**
 * Generates fresh, unique, 100% Salafi Halal PURE-2D 9:16 illustrated background frames
 * matched to EVERY timed scene's exact spoken topic — rotating across 5 distinct 2D art styles!
 */
export async function generateUniqueMotionSceneFrames(params: {
  scenes: MotionScenePlan[];
  palette: MotionPaletteSpec;
  artStyleId?: Motion2DArtStyleId;
  maxFrames?: number;
}): Promise<Map<number, Buffer>> {
  const result = new Map<number, Buffer>();
  if (!process.env.GEMINI_API_KEY?.trim() || !params.scenes.length) {
    return result;
  }

  const mood = MOOD_BY_PALETTE[params.palette.id] || MOOD_BY_PALETTE.emerald_royal;
  const artStyle =
    ART_STYLE_BY_ID[params.artStyleId || "desert_dunes_horizon"] ||
    ART_STYLE_BY_ID.desert_dunes_horizon;
  const runSeed = `${Date.now().toString(36)}-${Math.floor(Math.random() * 9999)}`;
  const targetScenes = params.scenes.slice(0, params.maxFrames ?? 10);

  const concurrency = 3;
  let cursor = 0;

  const worker = async () => {
    while (cursor < targetScenes.length) {
      const idx = cursor++;
      const sc = targetScenes[idx];
      const baseVisual =
        sc.visualPrompt && sc.visualPrompt.trim().length > 12
          ? sc.visualPrompt.trim()
          : `Serene breathtaking 2D Islamic nature landscape symbolizing "${sc.headlineTop} ${sc.headlineAccent}", majestic layered horizons, warm light rays`;

      const fullPrompt =
        `Vertical 9:16 portrait PURE 2D ANIMATION ARTWORK (variation ${runSeed}-${idx}): ${baseVisual}. ` +
        `Art style: ${artStyle}. Color grading & mood: ${mood}. Clean uncluttered center for 2.5D motion graphics overlay. ${SALAFI_HALAL_NEGATIVE}`;

      const buf = await generateSingleSceneImage(fullPrompt);
      if (buf) {
        result.set(sc.index, buf);
      }
    }
  };

  const t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(concurrency, targetScenes.length) }, () => worker()));
  console.log(
    `[motion-frames] Generated ${result.size}/${targetScenes.length} fresh unique PURE-2D (${params.artStyleId || "flat_vector_gouache"}) 9:16 Halal frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`,
  );
  return result;
}
