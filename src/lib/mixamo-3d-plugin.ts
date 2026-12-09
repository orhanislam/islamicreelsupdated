/**
 * Mixamo & Rigged 3D Animation Plugin Bridge ($0 Forever — Blender 4.2 Armature Plugin)
 *
 * Scans local & repository Mixamo directories for free Adobe Mixamo `.fbx` / `.glb` / `.gltf`
 * skeletal animation clips and maps them to our 23-bone `mixamorig:*` Pixar Blender Armature
 * in `scripts/blender_3d_pixar_character.py`.
 *
 * Directories scanned (highest priority first):
 *   1. `~/.islamicreels_jobs/mixamo_3d_animations/`
 *   2. `<repo>/assets/3d/mixamo/`
 *
 * When a matching Mixamo file is present, Blender 4.2 auto-retargets its bone curves cleanly
 * onto our Salafi Halal robed 3D character. When absent, our built-in 10-action Pixar skeletal
 * animation library runs seamlessly at $0.
 */

export type Pixar3DPoseActionId =
  | "dua"
  | "salah"
  | "sit_read"
  | "walk"
  | "walk_lantern"
  | "walk_staff"
  | "open_gate"
  | "give_sadaqah"
  | "greet"
  | "gaze_horizon"
  | "perform_wudu";

export interface MixamoClipSlotSpec {
  action: Pixar3DPoseActionId;
  labelBg: string;
  mixamoSearchName: string;
  matchKeywords: string[];
}

export const MIXAMO_ACTION_SLOTS: readonly MixamoClipSlotSpec[] = [
  {
    action: "walk_lantern",
    labelBg: "Вървене с фенер (Walk Cycle)",
    mixamoSearchName: "Walking",
    matchKeywords: ["walk_lantern", "walking", "walk", "stride"],
  },
  {
    action: "walk_staff",
    labelBg: "Пътник с тояга (Desert Walk)",
    mixamoSearchName: "Walking With Staff",
    matchKeywords: ["walk_staff", "staff", "walking", "walk"],
  },
  {
    action: "dua",
    labelBg: "Дуа с вдигнати ръце (Praying / Supplication)",
    mixamoSearchName: "Praying",
    matchKeywords: ["dua", "pray", "supplicat", "hands_up"],
  },
  {
    action: "salah",
    labelBg: "Намаз / Поклон (Bowing / Khushu)",
    mixamoSearchName: "Bowing",
    matchKeywords: ["salah", "ruku", "sujood", "bow"],
  },
  {
    action: "sit_read",
    labelBg: "Четене на Коран (Seated Reading)",
    mixamoSearchName: "Sitting",
    matchKeywords: ["sit_read", "reading", "sit", "mushaf"],
  },
  {
    action: "open_gate",
    labelBg: "Отваряне на порта (Opening Door)",
    mixamoSearchName: "Opening Door Inwards",
    matchKeywords: ["open_gate", "open_door", "door", "push"],
  },
  {
    action: "give_sadaqah",
    labelBg: "Даване на садака (Giving / Offering)",
    mixamoSearchName: "Handing Over",
    matchKeywords: ["sadaqah", "give", "charity", "offer"],
  },
  {
    action: "greet",
    labelBg: "Поздрав Салям (Greeting / Salam)",
    mixamoSearchName: "Greeting",
    matchKeywords: ["greet", "salam", "salute", "acknowledge"],
  },
  {
    action: "gaze_horizon",
    labelBg: "Поглед към хоризонта (Standing Idle / Look)",
    mixamoSearchName: "Standing Idle",
    matchKeywords: ["gaze", "horizon", "idle", "standing", "look"],
  },
  {
    action: "perform_wudu",
    labelBg: "Абдест край шадраван (Kneeling / Washing)",
    mixamoSearchName: "Kneeling",
    matchKeywords: ["wudu", "wash", "kneel", "fountain"],
  },
];

const SUPPORTED_EXT_RE = /\.(fbx|glb|gltf)$/i;

/**
 * Discovers any locally dropped or repo-bundled Mixamo `.fbx` / `.glb` skeletal animations
 * and maps them by `Pixar3DPoseActionId` for `scripts/blender_3d_story_animator.py`.
 */
export async function getAvailableMixamoAnimationMapDirect(): Promise<Record<string, string>> {
  const fs = (await import("node:fs")).promises;
  const path = await import("node:path");
  const { getStudioSubdirPath } = await import("./studio-storage");

  const searchDirs: string[] = [];
  try {
    searchDirs.push(await getStudioSubdirPath("mixamo_3d_animations"));
  } catch {}
  searchDirs.push(path.resolve(process.cwd(), "assets", "3d", "mixamo"));

  const discoveredFiles: Array<{ nameLower: string; fullPath: string }> = [];
  for (const dir of searchDirs) {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const ent of entries) {
        if (!ent.isFile() || !SUPPORTED_EXT_RE.test(ent.name)) continue;
        discoveredFiles.push({
          nameLower: ent.name.toLowerCase(),
          fullPath: path.join(dir, ent.name),
        });
      }
    } catch {
      // Directory optional
    }
  }

  const out: Record<string, string> = {};
  if (discoveredFiles.length === 0) return out;

  for (const slot of MIXAMO_ACTION_SLOTS) {
    for (const kw of slot.matchKeywords) {
      const hit = discoveredFiles.find((f) => f.nameLower.includes(kw));
      if (hit) {
        out[slot.action] = hit.fullPath;
        break;
      }
    }
  }
  if (!out.walk && out.walk_lantern) {
    out.walk = out.walk_lantern;
  }
  return out;
}
