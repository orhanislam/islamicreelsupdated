/**
 * Open-Higgsfield Model Catalog & Salafi Halal Faceless 2D Animation Prompt Engine
 *
 * Faithfully ported from `wide-trace/open-higgsfield` (`src/generation/catalog/*` and
 * `src/generation/to-platform.ts`) into TanStack Start, extended with provider routing
 * (`higgsfield` | `fal` | `gemini`) and strict Salafi Halal Faceless 2D animation
 * guardrails matching `@tanzil_quran` visual style.
 */

export type OpenHiggsfieldSurface = "image" | "video";
export type OpenHiggsfieldProvider = "higgsfield" | "fal" | "gemini";
export type OpenHiggsfieldMediaRole = "start" | "end" | "reference" | "video" | "audio";

export type OpenHiggsfieldMediaItem = {
  id: string;
  url: string;
  role: OpenHiggsfieldMediaRole;
};

export type OpenHiggsfieldSettingField =
  | { type: "enum"; values: readonly string[]; default: string }
  | { type: "range"; min: number; max: number; default: number; step?: number }
  | { type: "boolean"; default: boolean };

export type OpenHiggsfieldPlatformPaths = {
  text?: string;
  image?: string;
  firstLast?: string;
  reference?: string;
};

export type OpenHiggsfieldModelEntry = {
  id: string;
  surface: OpenHiggsfieldSurface;
  label: string;
  provider: OpenHiggsfieldProvider;
  fallbackProvider?: OpenHiggsfieldProvider;
  vendorGroup: string;
  falEndpoint?: string;
  recommendedForTanzil?: boolean;
  roles: Partial<Record<OpenHiggsfieldMediaRole, number>>;
  settings: Record<string, OpenHiggsfieldSettingField>;
  /** Submit paths when the shared mapper is enough. Soul, Kling 3, and Seedance keep custom maps. */
  paths?: OpenHiggsfieldPlatformPaths;
};

export type OpenHiggsfieldSettingValue = string | number | boolean;
export type OpenHiggsfieldSettingsMap = Record<string, OpenHiggsfieldSettingValue>;

export type OpenHiggsfieldGenerationPlane = {
  model: string;
  prompt: { text: string };
  media: Partial<Record<OpenHiggsfieldMediaRole, OpenHiggsfieldMediaItem[]>>;
  settings: OpenHiggsfieldSettingsMap;
};

export type PlatformMappedRequest = {
  path: string;
  body: Record<string, unknown>;
};

// ============================================================================
// 1. PORTED `wide-trace/open-higgsfield` TOKENS & CATALOG BUILDERS
// (Adapted with 9:16 default for TikTok Reels & audio OFF by default for Halal)
// ============================================================================

export const SOUL_ASPECT = ["9:16", "16:9", "4:3", "3:4", "1:1", "2:3", "3:2"] as const;
export const SEEDANCE_ASPECT = ["9:16", "16:9", "4:3", "1:1", "3:4", "21:9"] as const;
export const IMAGE_ASPECT = ["9:16", "1:1", "4:3", "3:4", "16:9", "auto"] as const;
export const VIDEO_ASPECT = ["9:16", "16:9", "1:1"] as const;

function t2v(path: string): OpenHiggsfieldPlatformPaths {
  if (!path.endsWith("/text-to-video")) return { text: path };
  return { text: path, image: path.replace(/\/text-to-video$/, "/image-to-video") };
}

function imageModel(
  id: string,
  label: string,
  vendorGroup: string,
  paths: OpenHiggsfieldPlatformPaths,
  extra?: Partial<Pick<OpenHiggsfieldModelEntry, "provider" | "fallbackProvider" | "falEndpoint" | "recommendedForTanzil">>,
): OpenHiggsfieldModelEntry {
  return {
    id,
    surface: "image",
    label,
    provider: extra?.provider ?? "higgsfield",
    fallbackProvider: extra?.fallbackProvider,
    vendorGroup,
    falEndpoint: extra?.falEndpoint,
    recommendedForTanzil: extra?.recommendedForTanzil,
    roles: { reference: 8 },
    settings: {
      aspectRatio: { type: "enum", values: IMAGE_ASPECT, default: "9:16" },
      resolution: { type: "enum", values: ["1k", "2k", "4k"], default: "1k" },
    },
    paths,
  };
}

function videoModel(
  id: string,
  label: string,
  vendorGroup: string,
  roles: Partial<Record<OpenHiggsfieldMediaRole, number>>,
  paths: OpenHiggsfieldPlatformPaths,
  extra?: Partial<Pick<OpenHiggsfieldModelEntry, "provider" | "fallbackProvider" | "falEndpoint" | "recommendedForTanzil">>,
): OpenHiggsfieldModelEntry {
  return {
    id,
    surface: "video",
    label,
    provider: extra?.provider ?? "higgsfield",
    fallbackProvider: extra?.fallbackProvider,
    vendorGroup,
    falEndpoint: extra?.falEndpoint,
    recommendedForTanzil: extra?.recommendedForTanzil,
    roles,
    settings: {
      aspectRatio: { type: "enum", values: VIDEO_ASPECT, default: "9:16" },
      resolution: { type: "enum", values: ["720p", "1080p"], default: "720p" },
      duration: { type: "range", min: 4, max: 10, default: 5 },
    },
    paths,
  };
}

// Soul settings (exact open-higgsfield spec, default 9:16)
const soulSettings = {
  aspectRatio: { type: "enum", values: SOUL_ASPECT, default: "9:16" },
  resolution: { type: "enum", values: ["720p", "1080p"], default: "1080p" },
  batchSize: { type: "enum", values: ["1", "4"], default: "1" },
  enhancePrompt: { type: "boolean", default: false },
} as const satisfies OpenHiggsfieldModelEntry["settings"];

// Kling 3 settings (exact open-higgsfield spec, sound default false for Salafi Halal lock)
const klingTurboSettings = {
  aspectRatio: { type: "enum", values: VIDEO_ASPECT, default: "9:16" },
  resolution: { type: "enum", values: ["720p", "1080p"], default: "720p" },
  duration: { type: "range", min: 3, max: 15, default: 5 },
} as const satisfies OpenHiggsfieldModelEntry["settings"];

const kling3Settings = {
  aspectRatio: { type: "enum", values: VIDEO_ASPECT, default: "9:16" },
  duration: { type: "range", min: 3, max: 15, default: 5 },
  sound: { type: "boolean", default: false },
  cfgScale: { type: "range", min: 0, max: 1, default: 0.5, step: 0.01 },
  multiShots: { type: "boolean", default: false },
} as const satisfies OpenHiggsfieldModelEntry["settings"];

const klingMotionSettings = {
  keepOriginalSound: { type: "boolean", default: false },
  characterOrientation: { type: "enum", values: ["video", "image"], default: "image" },
} as const satisfies OpenHiggsfieldModelEntry["settings"];

// Seedance settings (exact open-higgsfield spec, generateAudio default false for Salafi Halal lock)
const seedance2Roles = { start: 1, end: 1, reference: 9, video: 3, audio: 3 } as const;
const seedance2BaseSettings = {
  aspectRatio: { type: "enum", values: SEEDANCE_ASPECT, default: "9:16" },
  duration: { type: "range", min: 4, max: 15, default: 5 },
  generateAudio: { type: "boolean", default: false },
} as const satisfies OpenHiggsfieldModelEntry["settings"];

const seedance25Settings = {
  resolution: { type: "enum", values: ["480p", "720p"], default: "720p" },
  generateAudio: { type: "boolean", default: false },
  outputFormat: { type: "enum", values: ["mp4", "mov"], default: "mp4" },
} as const satisfies OpenHiggsfieldModelEntry["settings"];

/**
 * Full 39-model catalog:
 * - All 38 real models from `wide-trace/open-higgsfield` (8 image + 30 video)
 * - Plus `nano-banana-2` (Gemini 3.1 Flash Image / Imagen) built-in zero-friction provider
 */
export const OPEN_HIGGSFIELD_MODELS: readonly OpenHiggsfieldModelEntry[] = [
  // ---- Built-in Gemini Zero-Friction Image Model ----
  {
    id: "nano-banana-2",
    surface: "image",
    label: "Nano Banana 2 (Gemini Imagen)",
    provider: "gemini",
    vendorGroup: "Gemini / Nano Banana (Instant)",
    recommendedForTanzil: true,
    roles: {},
    settings: {
      aspectRatio: { type: "enum", values: ["9:16", "1:1", "16:9"], default: "9:16" },
      resolution: { type: "enum", values: ["1k", "2k"], default: "1k" },
    },
    paths: { text: "gemini-3.1-flash-image" },
  },

  // ---- Higgsfield Platform Image Models (8 from wide-trace/open-higgsfield) ----
  {
    id: "soul-2",
    surface: "image",
    label: "Soul 2",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Higgsfield Soul & DoP",
    roles: {},
    settings: soulSettings,
  },
  {
    id: "soul-cinema",
    surface: "image",
    label: "Soul Cinema",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Higgsfield Soul & DoP",
    roles: {},
    settings: soulSettings,
  },
  imageModel(
    "recraft-4.1",
    "Recraft 4.1 (2D Vector)",
    "Flux / Recraft / Ideogram",
    { text: "recraft/v4.1/text-to-image" },
    { fallbackProvider: "fal", falEndpoint: "fal-ai/recraft/v3/text-to-image", recommendedForTanzil: true },
  ),
  imageModel(
    "flux-2",
    "Flux 2",
    "Flux / Recraft / Ideogram",
    { text: "flux-2-pro" },
    { fallbackProvider: "fal", falEndpoint: "fal-ai/flux-pro/v1.1", recommendedForTanzil: true },
  ),
  imageModel(
    "ideogram-4",
    "Ideogram 4.0",
    "Flux / Recraft / Ideogram",
    { text: "ideogram/v4.0" },
    { fallbackProvider: "fal", falEndpoint: "fal-ai/ideogram/v3" },
  ),
  imageModel(
    "grok-imagine-2",
    "Grok Imagine 2.0",
    "Grok / Qwen / Z-Image",
    { text: "xai/grok-imagine-image-2.0" },
    { fallbackProvider: "gemini" },
  ),
  imageModel(
    "qwen-image-3",
    "Qwen Image 3",
    "Grok / Qwen / Z-Image",
    { text: "alibaba/qwen-image-3/text-to-image" },
    { fallbackProvider: "gemini" },
  ),
  imageModel(
    "z-image-turbo",
    "Z-Image Turbo",
    "Grok / Qwen / Z-Image",
    { text: "z-image/turbo" },
    { fallbackProvider: "gemini" },
  ),

  // ---- Higgsfield Platform Video Models (ALL 30 from wide-trace/open-higgsfield) ----
  {
    id: "seedance-2.5",
    surface: "video",
    label: "Seedance 2.5",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Seedance (ByteDance)",
    recommendedForTanzil: true,
    roles: { start: 1, end: 1, reference: 30, video: 10, audio: 10 },
    settings: {
      aspectRatio: { type: "enum", values: SEEDANCE_ASPECT, default: "9:16" },
      duration: { type: "range", min: 4, max: 30, default: 5 },
      ...seedance25Settings,
    },
  },
  {
    id: "seedance-2.5-edit",
    surface: "video",
    label: "Seedance 2.5 Edit",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Seedance (ByteDance)",
    roles: { video: 1, reference: 30, audio: 10 },
    settings: seedance25Settings,
  },
  {
    id: "seedance-2.5-extend",
    surface: "video",
    label: "Seedance 2.5 Extend",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Seedance (ByteDance)",
    roles: { video: 1, reference: 30, audio: 10 },
    settings: {
      duration: { type: "range", min: 4, max: 30, default: 5 },
      ...seedance25Settings,
    },
  },
  {
    id: "seedance-2",
    surface: "video",
    label: "Seedance 2.0",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Seedance (ByteDance)",
    roles: seedance2Roles,
    settings: {
      ...seedance2BaseSettings,
      resolution: { type: "enum", values: ["480p", "720p", "1080p", "4k"], default: "720p" },
    },
  },
  {
    id: "seedance-2-fast",
    surface: "video",
    label: "Seedance 2.0 Fast",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Seedance (ByteDance)",
    roles: seedance2Roles,
    settings: {
      ...seedance2BaseSettings,
      resolution: { type: "enum", values: ["480p", "720p"], default: "720p" },
    },
  },
  {
    id: "seedance-2-mini",
    surface: "video",
    label: "Seedance 2.0 Mini",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Seedance (ByteDance)",
    roles: seedance2Roles,
    settings: {
      ...seedance2BaseSettings,
      resolution: { type: "enum", values: ["480p", "720p"], default: "720p" },
    },
  },
  {
    id: "kling-3-turbo",
    surface: "video",
    label: "Kling 3.0 Turbo",
    provider: "higgsfield",
    fallbackProvider: "fal",
    falEndpoint: "fal-ai/kling-video/v2.1/standard/text-to-video",
    vendorGroup: "Kling Video",
    recommendedForTanzil: true,
    roles: { start: 1 },
    settings: klingTurboSettings,
  },
  {
    id: "kling-3-std",
    surface: "video",
    label: "Kling 3.0 Standard",
    provider: "higgsfield",
    fallbackProvider: "fal",
    falEndpoint: "fal-ai/kling-video/v2.1/standard/text-to-video",
    vendorGroup: "Kling Video",
    roles: { start: 1, end: 1 },
    settings: kling3Settings,
  },
  {
    id: "kling-3-pro",
    surface: "video",
    label: "Kling 3.0 Pro",
    provider: "higgsfield",
    fallbackProvider: "fal",
    falEndpoint: "fal-ai/kling-video/v2.1/pro/text-to-video",
    vendorGroup: "Kling Video",
    recommendedForTanzil: true,
    roles: { start: 1, end: 1 },
    settings: kling3Settings,
  },
  {
    id: "kling-3-4k",
    surface: "video",
    label: "Kling 3.0 4K",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Kling Video",
    roles: { start: 1, end: 1 },
    settings: kling3Settings,
  },
  {
    id: "kling-3-motion-std",
    surface: "video",
    label: "Kling 3.0 Motion Control",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Kling Video",
    roles: { start: 1, video: 1 },
    settings: klingMotionSettings,
  },
  {
    id: "kling-3-motion-pro",
    surface: "video",
    label: "Kling 3.0 Motion Control Pro",
    provider: "higgsfield",
    fallbackProvider: "gemini",
    vendorGroup: "Kling Video",
    roles: { start: 1, video: 1 },
    settings: klingMotionSettings,
  },
  videoModel(
    "kling-2.6",
    "Kling 2.6",
    "Kling Video",
    { start: 1 },
    t2v("kling-video/v2.6/pro/text-to-video"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/kling-video/v2.1/pro/text-to-video" },
  ),
  videoModel(
    "kling-2.5",
    "Kling 2.5",
    "Kling Video",
    { start: 1 },
    { image: "kling-video/v2.5-turbo/standard/image-to-video" },
    { fallbackProvider: "gemini" },
  ),
  videoModel(
    "kling-o3",
    "Kling O3",
    "Kling Video",
    { start: 1, end: 1 },
    { firstLast: "kling-video/o3/first-last-frame" },
    { fallbackProvider: "gemini" },
  ),
  videoModel(
    "kling-o1",
    "Kling O1 (Omni)",
    "Kling Video",
    { start: 1, end: 1 },
    { firstLast: "kling-video/omni/first-last-frame" },
    { fallbackProvider: "gemini" },
  ),
  videoModel(
    "wan-3",
    "Wan 3.0",
    "Wan (Alibaba)",
    { start: 1 },
    t2v("alibaba/wan-3.0/text-to-video"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/wan-t2v", recommendedForTanzil: true },
  ),
  videoModel(
    "wan-3-prime",
    "Wan 3.0 Prime",
    "Wan (Alibaba)",
    { start: 1 },
    t2v("alibaba/wan-3.0-prime/text-to-video"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/wan-t2v" },
  ),
  videoModel(
    "wan-2.7",
    "Wan 2.7",
    "Wan (Alibaba)",
    { start: 1 },
    t2v("wan/v2.7/text-to-video"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/wan-t2v" },
  ),
  videoModel(
    "wan-2.6",
    "Wan 2.6",
    "Wan (Alibaba)",
    { start: 1 },
    t2v("wan/v2.6/text-to-video"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/wan-t2v" },
  ),
  videoModel(
    "ltx-2.5-fast",
    "LTX 2.5 Fast",
    "LTX (Lightricks)",
    { start: 1 },
    t2v("lightricks/ltx-2.5/text-to-video/fast"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/ltx-video" },
  ),
  videoModel(
    "ltx-2.5-pro",
    "LTX 2.5 Pro",
    "LTX (Lightricks)",
    { start: 1 },
    t2v("lightricks/ltx-2.5/text-to-video/pro"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/ltx-video" },
  ),
  videoModel(
    "minimax-h3",
    "MiniMax H3",
    "MiniMax",
    { start: 1 },
    t2v("minimax/h3/text-to-video"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/minimax-video" },
  ),
  videoModel(
    "minimax-hailuo-2.3",
    "MiniMax Hailuo 2.3",
    "MiniMax",
    { start: 1 },
    t2v("minimax/hailuo-2.3/standard/text-to-video"),
    { fallbackProvider: "fal", falEndpoint: "fal-ai/minimax-video" },
  ),
  videoModel(
    "flux-3",
    "Flux 3 Video",
    "Flux / Recraft / Ideogram",
    { start: 1 },
    t2v("blackforestlabs/flux-3/text-to-video"),
    { fallbackProvider: "gemini" },
  ),
  videoModel(
    "happy-horse-1",
    "Happy Horse 1.0",
    "Wan (Alibaba)",
    { start: 1 },
    t2v("alibaba/happy-horse/text-to-video"),
    { fallbackProvider: "gemini" },
  ),
  videoModel(
    "happy-horse-1.1",
    "Happy Horse 1.1",
    "Wan (Alibaba)",
    { start: 1 },
    t2v("alibaba/happy-horse/v1.1/text-to-video"),
    { fallbackProvider: "gemini" },
  ),
  videoModel(
    "grok-imagine-video-1.5",
    "Grok Imagine Video 1.5",
    "Grok / PixVerse / DoP",
    { reference: 8, video: 3 },
    { reference: "xai/grok-imagine-video/v1.5/reference-to-video" },
    { fallbackProvider: "gemini" },
  ),
  videoModel(
    "pixverse-6",
    "PixVerse 6",
    "Grok / PixVerse / DoP",
    { start: 1 },
    t2v("pixverse/v6/text-to-video"),
    { fallbackProvider: "gemini" },
  ),
  videoModel(
    "dop",
    "DoP (Higgsfield)",
    "Higgsfield Soul & DoP",
    { start: 1 },
    { image: "higgsfield-ai/dop/lite" },
    { fallbackProvider: "gemini" },
  ),
];

export function getOpenHiggsfieldModel(id: string): OpenHiggsfieldModelEntry {
  const model = OPEN_HIGGSFIELD_MODELS.find((entry) => entry.id === id);
  if (!model) throw new Error(`Unknown Open-Higgsfield model: ${id}`);
  return model;
}

export function getOpenHiggsfieldModelsBySurface(
  surface: OpenHiggsfieldSurface,
): OpenHiggsfieldModelEntry[] {
  return OPEN_HIGGSFIELD_MODELS.filter((entry) => entry.surface === surface);
}

export function groupModelsByVendor(
  models: readonly OpenHiggsfieldModelEntry[],
): Array<{ vendorGroup: string; models: OpenHiggsfieldModelEntry[] }> {
  const map = new Map<string, OpenHiggsfieldModelEntry[]>();
  for (const model of models) {
    const existing = map.get(model.vendorGroup);
    if (existing) existing.push(model);
    else map.set(model.vendorGroup, [model]);
  }
  return Array.from(map.entries()).map(([vendorGroup, list]) => ({
    vendorGroup,
    models: list,
  }));
}

// ============================================================================
// 2. PORTED `parseSettings` & `toPlatformRequest` (`wide-trace/open-higgsfield`)
// ============================================================================

export function parseOpenHiggsfieldSettings(
  model: OpenHiggsfieldModelEntry,
  raw: Record<string, unknown> = {},
): OpenHiggsfieldSettingsMap {
  const out: OpenHiggsfieldSettingsMap = {};
  for (const [key, field] of Object.entries(model.settings)) {
    const value = raw[key];
    if (field.type === "enum") {
      const picked = typeof value === "string" && field.values.includes(value) ? value : field.default;
      out[key] = picked;
      continue;
    }
    if (field.type === "range") {
      const num = typeof value === "number" && !Number.isNaN(value) ? value : field.default;
      out[key] = Math.min(field.max, Math.max(field.min, num));
      continue;
    }
    out[key] = typeof value === "boolean" ? value : field.default;
  }
  return out;
}

function mediaUrls(plane: OpenHiggsfieldGenerationPlane, role: OpenHiggsfieldMediaRole): string[] {
  return (plane.media[role] ?? []).map((item) => item.url).filter(Boolean);
}

function mapSoul(plane: OpenHiggsfieldGenerationPlane, path: string): PlatformMappedRequest {
  return {
    path,
    body: {
      prompt: plane.prompt.text,
      batch_size: Number(plane.settings.batchSize ?? 1),
      resolution: plane.settings.resolution ?? "1080p",
      aspect_ratio: plane.settings.aspectRatio ?? "9:16",
      enhance_prompt: Boolean(plane.settings.enhancePrompt),
    },
  };
}

function mapKlingTurbo(plane: OpenHiggsfieldGenerationPlane): PlatformMappedRequest {
  const start = mediaUrls(plane, "start")[0];
  return {
    path: start
      ? "kling-video/v3.0-turbo/image-to-video"
      : "kling-video/v3.0-turbo/text-to-video",
    body: {
      prompt: plane.prompt.text,
      duration: plane.settings.duration ?? 5,
      resolution: plane.settings.resolution ?? "720p",
      ...(start ? { image_url: start } : { aspect_ratio: plane.settings.aspectRatio ?? "9:16" }),
    },
  };
}

function mapKling3(plane: OpenHiggsfieldGenerationPlane, prefix: string): PlatformMappedRequest {
  const start = mediaUrls(plane, "start")[0];
  const end = mediaUrls(plane, "end")[0];
  const body: Record<string, unknown> = {
    prompt: plane.prompt.text,
    // Always enforce Halal silent output unless explicitly requested (never music)
    sound: plane.settings.sound ? "on" : "off",
    duration: plane.settings.duration ?? 5,
    cfg_scale: plane.settings.cfgScale ?? 0.5,
    multi_shots: Boolean(plane.settings.multiShots),
  };
  if (start) {
    body.image_url = start;
    if (end) body.last_image_url = end;
    return { path: `${prefix}/image-to-video`, body };
  }
  body.aspect_ratio = plane.settings.aspectRatio ?? "9:16";
  return { path: `${prefix}/text-to-video`, body };
}

function mapKlingMotion(plane: OpenHiggsfieldGenerationPlane, path: string): PlatformMappedRequest {
  const start = mediaUrls(plane, "start")[0];
  const video = mediaUrls(plane, "video")[0];
  return {
    path,
    body: {
      prompt: plane.prompt.text,
      ...(start ? { image_url: start } : {}),
      ...(video ? { video_url: video } : {}),
      keep_original_sound: plane.settings.keepOriginalSound ? "yes" : "no",
      character_orientation: plane.settings.characterOrientation ?? "image",
    },
  };
}

function seedanceBody(plane: OpenHiggsfieldGenerationPlane, withDuration: boolean) {
  return {
    prompt: plane.prompt.text,
    resolution: plane.settings.resolution ?? "720p",
    generate_audio: Boolean(plane.settings.generateAudio),
    ...(withDuration ? { duration: plane.settings.duration ?? 5 } : {}),
    ...(plane.settings.outputFormat ? { output_format: plane.settings.outputFormat } : {}),
  };
}

function mapSeedance(plane: OpenHiggsfieldGenerationPlane, prefix: string): PlatformMappedRequest {
  const start = mediaUrls(plane, "start")[0];
  const end = mediaUrls(plane, "end")[0];
  const refs = mediaUrls(plane, "reference");
  const videos = mediaUrls(plane, "video");
  const audios = mediaUrls(plane, "audio");
  const shared = seedanceBody(plane, true);
  if (start) {
    return {
      path: `${prefix}/image-to-video`,
      body: { ...shared, image_url: start, ...(end ? { end_image_url: end } : {}) },
    };
  }
  if (refs.length || videos.length || audios.length) {
    return {
      path: `${prefix}/reference-to-video`,
      body: {
        ...shared,
        aspect_ratio: plane.settings.aspectRatio ?? "9:16",
        ...(refs.length ? { image_urls: refs } : {}),
        ...(videos.length ? { video_urls: videos } : {}),
        ...(audios.length ? { audio_urls: audios } : {}),
      },
    };
  }
  return {
    path: `${prefix}/text-to-video`,
    body: { ...shared, aspect_ratio: plane.settings.aspectRatio ?? "9:16" },
  };
}

function mapSeedanceSource(
  plane: OpenHiggsfieldGenerationPlane,
  path: string,
  withDuration: boolean,
): PlatformMappedRequest {
  const [video, ...extraVideos] = mediaUrls(plane, "video");
  const refs = mediaUrls(plane, "reference");
  const audios = mediaUrls(plane, "audio");
  return {
    path,
    body: {
      ...seedanceBody(plane, withDuration),
      ...(video ? { video_url: video } : {}),
      ...(refs.length ? { image_urls: refs } : {}),
      ...(extraVideos.length ? { video_urls: extraVideos } : {}),
      ...(audios.length ? { audio_urls: audios } : {}),
    },
  };
}

function mapByPaths(
  plane: OpenHiggsfieldGenerationPlane,
  spec: OpenHiggsfieldPlatformPaths,
): PlatformMappedRequest {
  const start = mediaUrls(plane, "start")[0];
  const end = mediaUrls(plane, "end")[0];
  const refs = mediaUrls(plane, "reference");
  const videos = mediaUrls(plane, "video");
  const body: Record<string, unknown> = {
    prompt: plane.prompt.text,
    ...(plane.settings.aspectRatio ? { aspect_ratio: plane.settings.aspectRatio } : {}),
    ...(plane.settings.resolution ? { resolution: plane.settings.resolution } : {}),
    ...(typeof plane.settings.duration === "number" ? { duration: plane.settings.duration } : {}),
  };
  if (spec.firstLast && (start || end)) {
    return {
      path: spec.firstLast,
      body: {
        ...body,
        ...(start ? { first_frame_url: start } : {}),
        ...(end ? { last_frame_url: end } : {}),
      },
    };
  }
  if (spec.image && start) {
    return {
      path: spec.image,
      body: { ...body, image_url: start, ...(end ? { last_image_url: end } : {}) },
    };
  }
  if (spec.reference && (refs.length || videos.length)) {
    return {
      path: spec.reference,
      body: {
        ...body,
        ...(refs.length ? { image_urls: refs } : {}),
        ...(videos.length ? { video_urls: videos } : {}),
      },
    };
  }
  if (spec.text) {
    return {
      path: spec.text,
      body: refs.length ? { ...body, image_urls: refs } : body,
    };
  }
  if (spec.image) return { path: spec.image, body };
  if (spec.reference) return { path: spec.reference, body };
  if (spec.firstLast) return { path: spec.firstLast, body };
  throw new Error("Model has no platform path");
}

const CUSTOM_PLATFORM_MAPPERS: Record<string, (plane: OpenHiggsfieldGenerationPlane) => PlatformMappedRequest> = {
  "soul-cinema": (plane) => mapSoul(plane, "higgsfield-ai/soul/cinema"),
  "soul-2": (plane) => mapSoul(plane, "higgsfield-ai/soul/v2/standard"),
  "kling-3-turbo": mapKlingTurbo,
  "kling-3-std": (plane) => mapKling3(plane, "kling-video/v3.0/std"),
  "kling-3-pro": (plane) => mapKling3(plane, "kling-video/v3.0/pro"),
  "kling-3-4k": (plane) => mapKling3(plane, "kling-video/v3.0/4k"),
  "kling-3-motion-std": (plane) => mapKlingMotion(plane, "kling-video/v3/motion-control/std"),
  "kling-3-motion-pro": (plane) => mapKlingMotion(plane, "kling-video/v3/motion-control/pro"),
  "seedance-2": (plane) => mapSeedance(plane, "bytedance/seedance-2.0"),
  "seedance-2-fast": (plane) => mapSeedance(plane, "bytedance/seedance-2.0/fast"),
  "seedance-2-mini": (plane) => mapSeedance(plane, "bytedance/seedance-2.0/mini"),
  "seedance-2.5": (plane) => mapSeedance(plane, "bytedance/seedance-2.5"),
  "seedance-2.5-edit": (plane) => mapSeedanceSource(plane, "bytedance/seedance-2.5/video-edit", false),
  "seedance-2.5-extend": (plane) => mapSeedanceSource(plane, "bytedance/seedance-2.5/video-extend", true),
};

export function toPlatformRequest(plane: OpenHiggsfieldGenerationPlane): PlatformMappedRequest {
  const model = getOpenHiggsfieldModel(plane.model);
  const custom = CUSTOM_PLATFORM_MAPPERS[model.id];
  if (custom) return custom(plane);
  if (model.paths) return mapByPaths(plane, model.paths);
  throw new Error(`No platform map for ${plane.model}`);
}

export function describeOpenHiggsfieldModel(model: OpenHiggsfieldModelEntry): string {
  const noun = model.surface === "image" ? "2D Faceless Images" : "2D Faceless Video";
  const roles = Object.keys(model.roles);
  const inputs = roles.length > 0 ? ` + ${roles.join("/")}` : "";
  const limits: string[] = [];
  const res = model.settings.resolution;
  if (res?.type === "enum" && res.values.length) {
    limits.push(`to ${res.values[res.values.length - 1]!.toUpperCase()}`);
  }
  const dur = model.settings.duration;
  if (dur?.type === "range") {
    limits.push(`${dur.min}–${dur.max}s`);
  }
  return `${noun}${inputs}${limits.length ? ` · ${limits.join(", ")}` : ""}`;
}

// ============================================================================
// 3. SALAFI HALAL FACELESS 2D ANIMATION ENGINE (`@tanzil_quran` STYLE)
// ============================================================================

export type SalafiHalalPromptOptions = {
  surface?: OpenHiggsfieldSurface;
  aspectRatio?: string;
  thobePalette?: "white" | "teal" | "sand" | "sage" | "slate" | "mixed";
  includeBeardSilhouette?: boolean;
  forceSymbolicOnly?: boolean;
  motionPace?: "gentle" | "storybeat" | "calm_cinematic";
};

export type SacredDetectionResult = {
  triggered: boolean;
  matchedTerms: string[];
  reason: string;
};

export type BuiltSalafiHalalPrompt = {
  originalPrompt: string;
  sanitizedSubject: string;
  finalPrompt: string;
  negativePrompt: string;
  isSymbolicOnly: boolean;
  sacredProtection: SacredDetectionResult;
  removedForbiddenTerms: string[];
  styleTags: string[];
};

export type SalafiComplianceReport = {
  compliant: boolean;
  isSymbolicOnly: boolean;
  sacredTriggers: string[];
  hasFacelessLock: boolean;
  hasFlat2DVectorStyle: boolean;
  hasNegativeGuardrails: boolean;
  violations: string[];
  warnings: string[];
};

const SACRED_ENTITY_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  // Prophets & Messengers — English & Arabic transliteration
  { label: "Prophet / Messenger", regex: /\b(prophet|prophets|messenger|messengers|rasul|rasulullah|rasool|nabi|anbiya)\b/gi },
  { label: "Prophet Muhammad ﷺ", regex: /\b(muhammad|mohammed|mohammad|mohamad|ahmad|mustafa)\b|ﷺ/gi },
  {
    label: "Prophet Name (EN)",
    regex: /\b(ibrahim|abraham|musa|moses|isa|jesus|nuh|noah|yusuf|joseph|dawud|david|sulayman|solomon|yunus|jonah|ayyub|ayub|ismail|ishmael|ishaq|isaac|yaqub|jacob|zakariyya|zakariya|yahya|idris|salih|shuayb|shuaib|harun|aaron|ilyas|elijah|dhul-?kifl|adam\s+(?:as|a\.s\.|alaihi|prophet))\b/gi,
  },
  // Prophets & Messengers — Bulgarian Cyrillic & Salawat honorifics
  {
    label: "Пророк / Пратеник (BG)",
    regex: /(?<![а-яА-ЯёЁ])(пророк[аъ]?т?|пророци(?:те)?|пратеник[аъ]?т?|пратеници(?:те)?|мухам+ед|мохам+ед|мухам+ад|ибрахим|муса|иса|нух|юсуф|дауд|сюлейман|сулейман|юнус|айюб|аюб|исмаил|исхак|якуб|закария|яхя|харун|шуайб|салих|идрис|салляллаху|алейхи\s+селям)(?![а-яА-ЯёЁ])|(?<![а-яА-ЯёЁa-zA-Z])с\.а\.[св]\.?/gi,
  },
  // Angels — English, Arabic transliteration & Bulgarian
  {
    label: "Angel / Malaikah (EN)",
    regex: /\b(angel|angels|archangel|jibril|jibreel|gabriel|mikail|mikael|michael|israfil|azrael|izrail|malak|malaikah|malaika|munkar|nakir|ridwan|kiraman\s+katibin)\b/gi,
  },
  {
    label: "Ангел / Мелек (BG)",
    regex: /(?<![а-яА-ЯёЁ])(ангел[аъ]?т?|ангели(?:те)?|мелек[аъ]?т?|мелеци(?:те)?|меляик(?:е|ета|ите)?|джибрил|микаил|исрафил|азраил|мункар|накир)(?![а-яА-ЯёЁ])/gi,
  },
  // Direct depiction of Allah / Divine Being
  {
    label: "Divine Non-Depiction Guard",
    regex: /\b(depict\s+allah|show\s+allah|face\s+of\s+god|image\s+of\s+allah|god\s+sitting|throne\s+of\s+god)\b|(?<![а-яА-ЯёЁ])(изобрази\s+аллах|лицето\s+на\s+аллах|образ\s+на\s+аллах)(?![а-яА-ЯёЁ])/gi,
  },
];

const FORBIDDEN_INPUT_TERMS: Array<{ label: string; regex: RegExp }> = [
  { label: "facial features", regex: /\b(eyes|eye|nose|mouth|lips|eyebrows|eyelashes|smiling\s+face|crying\s+eyes|realistic\s+face|human\s+face|facial\s+expression|close-?up\s+face|portrait\s+face)\b|(?<![а-яА-ЯёЁ])(очи(?:те)?|нос[аъ]?т?|уста(?:та)?|устни(?:те)?|вежди(?:те)?|човешко\s+лице|реалистично\s+лице|усмихнато\s+лице)(?![а-яА-ЯёЁ])/gi },
  { label: "women/female figure", regex: /\b(woman|women|girl|girls|female|lady|ladies|wife|mother|sister|hijabi|actress)\b|(?<![а-яА-ЯёЁ])(жена(?:та)?|жени(?:те)?|момиче(?:то)?|момичета(?:та)?|дама|майка|сестра|съпруга)(?![а-яА-ЯёЁ])/gi },
  { label: "animals/birds", regex: /\b(animal|animals|bird|birds|dove|eagle|owl|cat|cats|dog|dogs|lion|wolf|horse|camel|sheep|goat|fish|butterfly|insect|creature|creatures)\b|(?<![а-яА-ЯёЁ])(животно|животни(?:те)?|птица|птици(?:те)?|гълъб|орел|котка|куче|лъв|вълк|кон|камила|овца|риба|пеперуда)(?![а-яА-ЯёЁ])/gi },
  { label: "music/instruments", regex: /\b(music|musical|guitar|piano|violin|drums|drum|flute|oud|concert|singing|singer|headphones|orchestra|melody)\b|(?<![а-яА-ЯёЁ])(музика(?:та)?|музикален|музикална|музикално|музикални|китара|пиано|цигулка|барабан(?:и)?|флейта|концерт|пеене|певец|инструмент(?:и)?)(?![а-яА-ЯёЁ])/gi },
  { label: "occult/magic", regex: /\b(magic|magical|wizard|witch|sorcery|sorcerer|spell|pentagram|occult|tarot|zodiac|horoscope|amulet|talisman|demon|djinn\s+face|ghost)\b|(?<![а-яА-ЯёЁ])(магия|магически|магьосник|вещица|пентаграм|окултен|зодия|хороскоп|амулет|талисман)(?![а-яА-ЯёЁ])/gi },
];

export function detectSacredNonDepictableEntities(text: string): SacredDetectionResult {
  const matchedTerms: string[] = [];
  if (!text || !text.trim()) {
    return { triggered: false, matchedTerms: [], reason: "" };
  }
  for (const entry of SACRED_ENTITY_PATTERNS) {
    entry.regex.lastIndex = 0;
    const matches = text.match(entry.regex);
    if (matches && matches.length > 0) {
      for (const m of matches) {
        const clean = m.trim();
        if (clean && !matchedTerms.some((t) => t.toLowerCase() === clean.toLowerCase())) {
          matchedTerms.push(clean);
        }
      }
    }
  }
  if (matchedTerms.length === 0) {
    return { triggered: false, matchedTerms: [], reason: "" };
  }
  return {
    triggered: true,
    matchedTerms,
    reason: `Salafi Aqeedah Protection: detected sacred reference (${matchedTerms.join(", ")}). Automatically locked to 0-HUMAN symbolic architectural/nature 2D flat-vector animation — Prophets and Angels are NEVER depicted.`,
  };
}

export const SALAFI_HALAL_NEGATIVE_PROMPT =
  "eyes, nose, mouth, lips, eyebrows, eyelashes, ears, pupils, iris, facial features, human face, realistic face, photorealistic human, women, female figures, girls, animals, birds, mammals, insects, living creatures, music, musical instruments, guitars, drums, pianos, occult symbols, magic, sorcery, pentagrams, zodiac, depictions of Prophets, depictions of Angels, halos, idols, statues, uncanny 3D skin, glossy anime eyes, watermarks, messy garbled text";

const THOBE_PALETTE_DESC: Record<NonNullable<SalafiHalalPromptOptions["thobePalette"]>, string> = {
  white: "crisp clean cream-white modest full-length thobe",
  teal: "clean muted sage-teal modest full-length thobe",
  sand: "warm desert-sand beige modest full-length thobe",
  sage: "soft olive-sage modest full-length thobe",
  slate: "calm slate-blue modest full-length thobe",
  mixed: "modest solid pastel/neutral full-length thobes (cream-white and muted sage-teal)",
};

/**
 * Builds a strict Salafi Halal faceless 2D storybook vector prompt modeled on `@tanzil_quran`.
 * ALWAYS enforces:
 * - Flat 2D geometric storybook vector animation aesthetic (Kurzgesagt / @tanzil_quran)
 * - ZERO eyes, ZERO nose, ZERO mouth, ZERO facial features
 * - White kufi/taqiyah cap, modest thobe, optional clean flat beard silhouette (when characters allowed)
 * - Automatic 0-human pure symbolic architectural/nature lock whenever ANY Prophet or Angel is mentioned (BG/EN)
 * - Strict negative guardrails embedded in both `negativePrompt` and `finalPrompt`
 */
export function buildSalafiHalalAnimationPrompt(
  userPrompt: string,
  opts: SalafiHalalPromptOptions = {},
): BuiltSalafiHalalPrompt {
  const raw = (userPrompt || "").trim();
  const sacredProtection = detectSacredNonDepictableEntities(raw);
  const isSymbolicOnly = Boolean(opts.forceSymbolicOnly || sacredProtection.triggered);

  // Strip/neutralize any forbidden affirmative terms from the raw user subject
  let sanitizedSubject = raw || "Serene Islamic dusk courtyard with geometric arches and calm twilight sky";
  const removedForbiddenTerms: string[] = [];

  for (const rule of FORBIDDEN_INPUT_TERMS) {
    rule.regex.lastIndex = 0;
    const found = sanitizedSubject.match(rule.regex);
    if (found && found.length > 0) {
      removedForbiddenTerms.push(...found.map((f) => f.trim()));
      sanitizedSubject = sanitizedSubject.replace(rule.regex, "").replace(/\s{2,}/g, " ").trim();
    }
  }

  // When sacred entity is detected, scrub person/depiction phrasing so model NEVER draws a human figure
  if (isSymbolicOnly) {
    for (const entry of SACRED_ENTITY_PATTERNS) {
      entry.regex.lastIndex = 0;
      sanitizedSubject = sanitizedSubject.replace(entry.regex, "sacred Islamic lesson");
    }
    sanitizedSubject = sanitizedSubject
      .replace(/\b(man|men|person|people|brother|brothers|character|characters|figure|figures|human|humans|walking|standing|talking|praying)\b/gi, "serene symbolic architecture")
      .replace(/(?<![а-яА-ЯёЁ])(мъж[еъ]?т?|човек|хора|брат|братя|персонаж[и]?|фигура)(?![а-яА-ЯёЁ])/gi, "спокойна ислямска архитектура")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  const aspectRatio = opts.aspectRatio || "9:16";
  const surface = opts.surface || "image";
  const thobeDesc = THOBE_PALETTE_DESC[opts.thobePalette ?? "mixed"];
  const beardClause =
    opts.includeBeardSilhouette !== false
      ? "optional neat minimal flat dark-charcoal rounded beard silhouette along lower chin (still 100% blank upper face)"
      : "clean smooth blank oval head with no beard";

  const motionDirective =
    surface === "video"
      ? opts.motionPace === "storybeat"
        ? "Smooth crisp 2D flat-vector explainer animation (24fps storybook motion graphics pacing, clean easing, subtle parallax backdrop, gentle lighting pulse, silent visual with zero music)."
        : "Calm smooth 2D flat-vector storybook animation with gentle atmospheric motion, clean vector parallax, subtle geometric glow, silent visual with zero music."
      : "Single razor-sharp 2D flat-vector storybook keyframe illustration, editorial explainer frame composition.";

  const characterOrSymbolicBlock = isSymbolicOnly
    ? [
        "STRICT 0-HUMAN SYMBOLIC SALAFI ANIMATION MODE: ZERO human figures, ZERO people, ZERO silhouettes, ZERO faces, ZERO hands, ZERO characters anywhere in frame.",
        "Pure symbolic flat 2D vector Islamic storytelling environment: serene geometric masjid arches, warm desert dunes, stone well, palm silhouettes, soft celestial crescent moon, glowing architectural lanterns, and radiant dawn rays.",
      ].join(" ")
    : [
        `SALAFI HALAL FACELESS CHARACTER DESIGN (@tanzil_quran style): Stylized flat 2D geometric male character wearing a crisp white kufi/taqiyah skullcap, ${thobeDesc}, and ${beardClause}.`,
        "CRITICAL FACELESS LOCK: COMPLETELY FACELESS smooth blank solid-tone oval head with ZERO eyes, ZERO nose, ZERO mouth, ZERO eyebrows, ZERO facial features whatsoever — pure smooth flat skin-tone silhouette with absolutely blank face.",
      ].join(" ");

  const styleCore = [
    "Flat 2D storybook vector animation in @tanzil_quran / Kurzgesagt inspired minimalist geometric art direction.",
    "Crisp clean vector shapes, rich harmonious atmospheric gradients, bold readable silhouettes, zero clutter, vertical",
    `${aspectRatio} TikTok Reels composition with generous upper safe-zone margin for bold typography and clean lower safe-zone.`,
    motionDirective,
  ].join(" ");

  const negativeBlock = `STRICT SALAFI HALAL EXCLUSIONS (NEVER GENERATE): ${SALAFI_HALAL_NEGATIVE_PROMPT}.`;

  const finalPrompt = [
    `SCENE: ${sanitizedSubject}.`,
    styleCore,
    characterOrSymbolicBlock,
    negativeBlock,
  ].join(" ");

  const styleTags = isSymbolicOnly
    ? ["Flat 2D Vector", "@tanzil_quran", "0-Human Symbolic Lock", "Prophet/Angel Protected", aspectRatio]
    : ["Flat 2D Vector", "@tanzil_quran", "0 Eyes / 0 Nose / 0 Mouth", "White Kufi + Modest Thobe", aspectRatio];

  return {
    originalPrompt: raw,
    sanitizedSubject,
    finalPrompt,
    negativePrompt: SALAFI_HALAL_NEGATIVE_PROMPT,
    isSymbolicOnly,
    sacredProtection,
    removedForbiddenTerms: Array.from(new Set(removedForbiddenTerms)),
    styleTags,
  };
}

/**
 * Automated verifier for Salafi Halal Faceless 2D prompt compliance.
 */
export function validateSalafiPromptCompliance(
  promptOrBuilt: string | BuiltSalafiHalalPrompt,
): SalafiComplianceReport {
  const text = typeof promptOrBuilt === "string" ? promptOrBuilt : promptOrBuilt.finalPrompt;
  const original = typeof promptOrBuilt === "string" ? promptOrBuilt : promptOrBuilt.originalPrompt;
  const lower = text.toLowerCase();

  // Split out the negative/exclusion section so we don't flag words listed under STRICT EXCLUSIONS as affirmative violations
  const exclusionIdx = lower.indexOf("strict salafi halal exclusions");
  const positiveSection = exclusionIdx >= 0 ? lower.slice(0, exclusionIdx) : lower;
  const exclusionSection = exclusionIdx >= 0 ? lower.slice(exclusionIdx) : lower;

  // When validating a raw finalPrompt string, inspect only positiveSection for sacred mentions
  // so the mandatory "depictions of Prophets, depictions of Angels" inside STRICT EXCLUSIONS
  // never triggers a false positive on non-sacred faceless character prompts.
  const sacredFromOriginal =
    typeof promptOrBuilt === "string"
      ? { triggered: false, matchedTerms: [] as string[], reason: "" }
      : detectSacredNonDepictableEntities(original);
  const sacredFromPositive = detectSacredNonDepictableEntities(positiveSection);
  const sacredTriggers = Array.from(
    new Set([...sacredFromOriginal.matchedTerms, ...sacredFromPositive.matchedTerms]),
  );

  const isSymbolicOnly =
    /0-human|zero human figures|zero people|symbolic.*animation/i.test(positiveSection);

  const hasFacelessLock =
    isSymbolicOnly ||
    (/completely faceless|blank.*head/i.test(positiveSection) &&
      /zero eyes/i.test(positiveSection) &&
      /zero nose/i.test(positiveSection) &&
      /zero mouth/i.test(positiveSection) &&
      /zero facial features/i.test(positiveSection));

  const hasFlat2DVectorStyle =
    /flat 2d/i.test(positiveSection) &&
    /vector/i.test(positiveSection) &&
    (/storybook|@tanzil_quran|kurzgesagt|geometric/i.test(positiveSection));

  const hasNegativeGuardrails =
    /eyes/i.test(exclusionSection) &&
    /nose/i.test(exclusionSection) &&
    /mouth/i.test(exclusionSection) &&
    /women/i.test(exclusionSection) &&
    /animals/i.test(exclusionSection) &&
    /music/i.test(exclusionSection) &&
    /prophets/i.test(exclusionSection) &&
    /angels/i.test(exclusionSection);

  const violations: string[] = [];
  const warnings: string[] = [];

  if (!hasFacelessLock) {
    violations.push("Missing mandatory faceless lock (ZERO eyes, ZERO nose, ZERO mouth, ZERO facial features).");
  }
  if (!hasFlat2DVectorStyle) {
    violations.push("Missing flat 2D storybook vector animation style (@tanzil_quran / Kurzgesagt).");
  }
  if (!hasNegativeGuardrails) {
    violations.push("Missing full Salafi Halal negative guardrails (eyes/nose/mouth, women, animals, music, Prophets/Angels).");
  }

  // If Prophet/Angel was mentioned in original or positive section, MUST be 0-human symbolic only!
  if (sacredTriggers.length > 0 && !isSymbolicOnly) {
    violations.push(
      `Sacred entity detected (${sacredTriggers.join(", ")}) without 0-human symbolic-only lock!`,
    );
  }
  if (sacredTriggers.length > 0 && /male character|wearing a crisp white kufi/i.test(positiveSection)) {
    violations.push("Character description leaked into a Prophet/Angel sacred-protected symbolic prompt.");
  }

  // Check for affirmative forbidden content leaking into positiveSection (ignoring negated phrases like "zero eyes", "no music")
  const sanitizedPositive = positiveSection
    .replace(/\b(zero|no|without|never)\s+[a-z0-9\s/-]{1,35}/gi, " ")
    .replace(/completely\s+faceless/gi, " ");

  if (/\b(woman|women|girl|female|actress)\b/i.test(sanitizedPositive)) {
    violations.push("Affirmative mention of female figure detected in positive prompt.");
  }
  if (/\b(bird|birds|dog|cat|lion|horse|camel|animal|animals)\b/i.test(sanitizedPositive)) {
    violations.push("Affirmative mention of animals/birds detected in positive prompt.");
  }
  if (/\b(guitar|piano|violin|drums|orchestra|concert|musical\s+instrument)\b/i.test(sanitizedPositive)) {
    violations.push("Affirmative mention of music/instruments detected in positive prompt.");
  }
  if (/\b(magic|wizard|witch|pentagram|occult|sorcery|tarot)\b/i.test(sanitizedPositive)) {
    violations.push("Affirmative mention of occult/magic detected in positive prompt.");
  }

  if (typeof promptOrBuilt !== "string" && promptOrBuilt.removedForbiddenTerms.length > 0) {
    warnings.push(
      `Auto-sanitized forbidden terms from input: ${promptOrBuilt.removedForbiddenTerms.join(", ")}`,
    );
  }

  return {
    compliant: violations.length === 0,
    isSymbolicOnly,
    sacredTriggers,
    hasFacelessLock,
    hasFlat2DVectorStyle,
    hasNegativeGuardrails,
    violations,
    warnings,
  };
}

// ============================================================================
// 4. CURATED `@tanzil_quran` SALAFI HALAL SCENE PRESETS
// (Directly inspired by reference screenshot media_1795719767082_42da3b69.jpg)
// ============================================================================

export type TanzilHalalPreset = {
  id: string;
  titleBg: string;
  titleEn: string;
  referenceTag: string;
  surface: OpenHiggsfieldSurface;
  symbolicOnly: boolean;
  thobePalette: NonNullable<SalafiHalalPromptOptions["thobePalette"]>;
  palette: [string, string, string];
  prompt: string;
};

export const TANZIL_HALAL_PRESETS: readonly TanzilHalalPreset[] = [
  {
    id: "sunset-reconciliation",
    titleBg: "Помирение при залез",
    titleEn: "Brothers Reconciling at Sunset",
    referenceTag: "NOT TALKING?",
    surface: "video",
    symbolicOnly: false,
    thobePalette: "mixed",
    palette: ["#B56C4D", "#4F3F57", "#48A692"],
    prompt:
      "Two faceless Muslim brothers standing face-to-face on a dusk city sidewalk beneath a glowing warm peach-to-plum sunset sky, dark geometric city skyline and glowing streetlight behind them, one wearing a cream-white thobe and one wearing a sage-teal thobe, both wearing crisp white kufi caps and neat flat beard silhouettes, red exclamation conflict badge softening into warm peaceful reconciliation glow",
  },
  {
    id: "generosity-courtyard",
    titleBg: "Щедрост и Садака",
    titleEn: "Palm Courtyard Generosity Meter",
    referenceTag: "THINK YOU'RE GENEROUS?",
    surface: "video",
    symbolicOnly: true,
    thobePalette: "white",
    palette: ["#1F2640", "#4A4E6E", "#EFC044"],
    prompt:
      "Twilight deep navy-violet Islamic courtyard lined with tall dark palm tree silhouettes and glowing geometric sandstone archways, shining golden coins cascading gently downward into neat golden coin stacks beside two minimal translucent vertical percentage bars and tiny clean white vector houses",
  },
  {
    id: "desert-well-tawbah",
    titleBg: "Пустинен кладенец (Тауба)",
    titleEn: "Golden Desert Well of Mercy",
    referenceTag: "YOU'VE SINNED TOO MUCH",
    surface: "image",
    symbolicOnly: true,
    thobePalette: "sand",
    palette: ["#C8842E", "#F6E2A1", "#6D767F"],
    prompt:
      "Vast serene golden-amber desert dunes under a radiant pale-cream flat geometric sun with soft concentric light rings, a dark minimalist nomadic tent silhouette on the left, and a circular grey stone desert well with still reflective dark blue water on the right",
  },
  {
    id: "leaving-house-dua",
    titleBg: "Дуа при излизане от дома",
    titleEn: "Home Doorway Protection Barrier",
    referenceTag: "DUA FOR LEAVING HOUSE",
    surface: "image",
    symbolicOnly: false,
    thobePalette: "white",
    palette: ["#5E5A47", "#B8B296", "#C94A3E"],
    prompt:
      "Warm olive-beige minimalist house interior looking toward a tall arched doorway, green potted plant on the left, sunlit gridded window on the right, one calm faceless Muslim man in a white kufi cap, neat dark beard silhouette, and clean white thobe standing peacefully behind a crisp red-and-white striped protective barrier bar",
  },
  {
    id: "sunnah-hygiene-counter",
    titleBg: "Сунна дисциплина (Брояч 08)",
    titleEn: "Teal Flip-Counter Sunnah Habit",
    referenceTag: "CHECK YOUR NAILS",
    surface: "image",
    symbolicOnly: true,
    thobePalette: "teal",
    palette: ["#153C45", "#225B66", "#E6EEF0"],
    prompt:
      "Minimalist dark-teal geometric tiled bathroom wall featuring a crisp charcoal mechanical split-flap day counter displaying clean white digits 08 above a sleek floating light-grey shelf holding minimalist geometric nail clippers, a clean blue bottle, and a small white cup",
  },
  {
    id: "night-masjid-serenity",
    titleBg: "Нощна джамия и спокойствие",
    titleEn: "Night Masjid Crescent & Lanterns",
    referenceTag: "MASJID ADAB",
    surface: "video",
    symbolicOnly: false,
    thobePalette: "slate",
    palette: ["#0C1B33", "#1F3F66", "#F0C85A"],
    prompt:
      "Deep tranquil night-blue sky with a crisp golden crescent moon and soft tiny stars over a clean geometric layered flat-vector masjid dome with golden finial and warm glowing arched windows, a serene faceless Muslim man in a white kufi cap and modest white thobe walking respectfully on a stone courtyard path toward prayer",
  },
  {
    id: "akhira-flames-warning",
    titleBg: "Предупреждение — Ахира",
    titleEn: "Layered Geometric Flame Warning",
    referenceTag: "YOU THINK HELL IS RED?",
    surface: "video",
    symbolicOnly: true,
    thobePalette: "mixed",
    palette: ["#7D0F0B", "#CC2E12", "#F57C1F"],
    prompt:
      "Dramatic high-contrast layered flat-vector jagged flame silhouettes rising cleanly from the bottom frame in deep crimson red, burnt orange, and glowing fiery amber gradients, razor-sharp Kurzgesagt geometric minimalism, pure symbolic warning background",
  },
  {
    id: "cave-boulder-hope",
    titleBg: "Пещерата с камъка (Ихлас)",
    titleEn: "Cave Entrance Sealed by Boulder",
    referenceTag: "A BOULDER SEALS THE CAVE",
    surface: "image",
    symbolicOnly: true,
    thobePalette: "sand",
    palette: ["#1A1715", "#5C5147", "#E6C78A"],
    prompt:
      "Atmospheric dark charcoal cave opening framed by crisp layered flat-vector smooth stone boulders forming a dramatic circular arch, with a soft warm golden shaft of daylight breaking past the heavy stone edge symbolizing sincerity and reliance upon Allah",
  },
];
