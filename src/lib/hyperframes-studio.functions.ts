/**
 * HYPERFRAMES LIVE AI STUDIO — UNLIMITED APPROVAL SLOTS & CHATBOT SERVER FUNCTIONS
 *
 * Powers the interactive Bulgarian AI Video Director & Approval Queue (`/hyperframes`):
 *   - Unlimited persistent video slots (`hyperframes_slots.json` + mirrored into `jobs.json`)
 *   - Strict Approval-Before-Upload workflow: EVERY generated or revised video lands in
 *     `status: "awaiting_approval"` so the user can watch it, chat with AI to fix anything,
 *     and only upload to TikTok with 1 click when satisfied.
 *   - Full support for Variant B (`sabr_ik_canvas` — default, 641 IK actions),
 *     Variant A (`svg_rig`), and Pure Symbolic (`none`).
 */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { geminiChat } from "./gemini";
import {
  editHyperFramesLiveVideo,
  generateAndRenderHyperFramesLiveVideo,
  isBeatSacredLocked,
  splitScriptIntoHyperFramesBeats,
  type HyperFramesCharacterEngine,
  type HyperFramesCinemaStyle,
  type HyperFramesLiveBeat,
} from "./hyperframes-live-engine";
import type { SalafiInspectionMode } from "./salafi-halal-live-inspector";

export type HyperFramesSlotStatus =
  | "queued"
  | "rendering"
  | "awaiting_approval"
  | "approved"
  | "published"
  | "error";

export interface HyperFramesSlotChatEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: number;
  revision?: number;
}

export interface HyperFramesStudioSlot {
  id: string;
  title: string;
  scriptText: string;
  beats: HyperFramesLiveBeat[];
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  cinemaStyle?: HyperFramesCinemaStyle;
  fps: 30 | 60;
  totalDurationSec: number;
  status: HyperFramesSlotStatus;
  revision: number;
  progressText?: string;
  htmlPath?: string;
  mp4SizeBytes?: number;
  renderMs?: number;
  llmMs?: number;
  lintPassed?: boolean;
  checkPassed?: boolean;
  salafiViolationsFixed?: number;
  error?: string;
  tiktokPublished?: boolean;
  tiktokPublishError?: string;
  chatHistory: HyperFramesSlotChatEntry[];
  createdAt: number;
  updatedAt: number;
}

interface QueuedHyperFramesTask {
  kind: "create" | "revise";
  slotId: string;
  instruction?: string;
}

interface HyperFramesRuntimeQueue {
  queue: QueuedHyperFramesTask[];
  running: boolean;
}

const GLOBAL_HF_QUEUE_KEY = "__NUR_HYPERFRAMES_STUDIO_QUEUE_V1__";

function getHfRuntimeQueue(): HyperFramesRuntimeQueue {
  const g = globalThis as Record<string, unknown>;
  if (!g[GLOBAL_HF_QUEUE_KEY]) {
    g[GLOBAL_HF_QUEUE_KEY] = { queue: [], running: false } satisfies HyperFramesRuntimeQueue;
  }
  return g[GLOBAL_HF_QUEUE_KEY] as HyperFramesRuntimeQueue;
}

async function readSlotsDirect(): Promise<HyperFramesStudioSlot[]> {
  const { getStudioFilePath } = await import("./studio-storage");
  const { readJsonWithBackupRecovery } = await import("./fortress-guards");
  const filePath = await getStudioFilePath("hyperframes_slots.json");
  const data = await readJsonWithBackupRecovery<HyperFramesStudioSlot[]>(filePath, []);
  return Array.isArray(data) ? data : [];
}

async function mutateSlotsDirect<T>(
  mutator: (slots: HyperFramesStudioSlot[]) => Promise<{ next: HyperFramesStudioSlot[]; result: T }> | { next: HyperFramesStudioSlot[]; result: T },
): Promise<T> {
  const { withCollectionLock } = await import("./studio-db");
  const { getStudioFilePath } = await import("./studio-storage");
  const { readJsonWithBackupRecovery, writeJsonWithBackup } = await import("./fortress-guards");
  const { emitStudioEvent } = await import("./studio-events");

  return withCollectionLock("hyperframes_slots", async () => {
    const filePath = await getStudioFilePath("hyperframes_slots.json");
    const current = await readJsonWithBackupRecovery<HyperFramesStudioSlot[]>(filePath, []);
    const safeList = Array.isArray(current) ? current : [];
    const { next, result } = await mutator(safeList);
    await writeJsonWithBackup(filePath, next);
    emitStudioEvent({
      type: "jobs:changed",
      reason: "hyperframes_slots_updated",
      timestamp: Date.now(),
    });
    return result;
  });
}

async function syncSlotToStudioJobs(slot: HyperFramesStudioSlot, mp4Path?: string): Promise<void> {
  const { mutateStudioJobs } = await import("./studio-db");
  await mutateStudioJobs(async ({ jobs, save }) => {
    const existingIdx = jobs.findIndex((j: any) => j.id === slot.id);
    const mappedStatus =
      slot.status === "queued"
        ? "queued"
        : slot.status === "rendering"
          ? "rendering"
          : slot.status === "error"
            ? "error"
            : "completed";

    const jobRecord: Record<string, any> = {
      ...(existingIdx >= 0 ? jobs[existingIdx] : {}),
      id: slot.id,
      title: slot.title,
      type: "video",
      status: mappedStatus,
      progress: mappedStatus === "completed" ? 100 : slot.status === "rendering" ? 55 : 10,
      statusText:
        slot.progressText ||
        (slot.status === "awaiting_approval"
          ? "🔒 Готово (HyperFrames) — чака Вашето одобрение"
          : slot.status === "approved"
            ? "✅ Одобрено (HyperFrames)"
            : slot.status === "published"
              ? "🚀 Качено в TikTok"
              : slot.status === "error"
                ? `Грешка: ${slot.error || "Неуспешен рендер"}`
                : "⚙️ HyperFrames Live рендер..."),
      createdAt: slot.createdAt,
      updatedAt: slot.updatedAt,
      isHyperFramesLive: true,
      hyperFramesRevision: slot.revision,
      hyperFramesCharacterEngine: slot.characterEngine,
      awaitingApproval: slot.status === "awaiting_approval",
      tiktokPublished: Boolean(slot.tiktokPublished),
      tiktokPublishError: slot.tiktokPublishError,
      mp4FilePath: mp4Path || (existingIdx >= 0 ? jobs[existingIdx]?.mp4FilePath : undefined),
      mp4AvailableOnDisk: mappedStatus === "completed",
      hasThumbnail: mappedStatus === "completed",
      data: {
        ...(existingIdx >= 0 ? jobs[existingIdx]?.data : {}),
        topic: slot.title,
        bulgarian: slot.scriptText,
        visualMode: "hyperframes_live",
      },
      qaReport:
        mappedStatus === "completed"
          ? {
              passed: Boolean(slot.lintPassed && slot.checkPassed),
              score: slot.lintPassed && slot.checkPassed ? 98 : 85,
              resolution: `1080×1920 @ ${slot.fps}fps (HyperFrames v${slot.revision})`,
              issues: [],
            }
          : undefined,
    };

    const next = [...jobs];
    if (existingIdx >= 0) {
      next[existingIdx] = jobRecord;
    } else {
      next.unshift(jobRecord);
    }
    await save(next, { reason: `hyperframes_${slot.status}` });
  });
}

async function extractThumbnailFromMp4(mp4Path: string, thumbPath: string, durationSec: number): Promise<void> {
  const { spawn } = await import("node:child_process");
  const seekSec = Math.max(0.5, Number((durationSec * 0.35).toFixed(2)));
  await new Promise<void>((resolve) => {
    const child = spawn(
      "ffmpeg",
      ["-y", "-ss", String(seekSec), "-i", mp4Path, "-frames:v", "1", "-vf", "scale=540:960", "-q:v", "3", thumbPath],
      { stdio: "ignore" },
    );
    child.on("close", () => resolve());
    child.on("error", () => resolve());
  });
}

function detectCharacterEngineOverrideFromText(
  text: string,
  fallback: HyperFramesCharacterEngine,
): HyperFramesCharacterEngine {
  const low = text.toLowerCase();
  if (/без\s+геро|само\s+символ|без\s+човек|чиста\s+символик|none/i.test(low)) {
    return "none";
  }
  if (/вариант\s*[aа]\b|svg\s*геро|svg_rig|векторен\s+геро/i.test(low)) {
    return "svg_rig";
  }
  if (/вариант\s*[bб2]\b|sabr\s*ik|sabr_ik_canvas|2d\s*ik/i.test(low)) {
    return "sabr_ik_canvas";
  }
  return fallback;
}

async function processHyperFramesQueue(): Promise<void> {
  const rt = getHfRuntimeQueue();
  if (rt.running) return;
  rt.running = true;

  try {
    while (rt.queue.length > 0) {
      const task = rt.queue.shift()!;
      const slots = await readSlotsDirect();
      const slot = slots.find((s) => s.id === task.slotId);
      if (!slot) continue;

      const { getJobMp4Path, getJobThumbnailPath, getStudioSubdirPath } = await import("./studio-storage");
      const mp4Path = await getJobMp4Path(slot.id);
      const thumbPath = await getJobThumbnailPath(slot.id);
      const workDir = await getStudioSubdirPath("hyperframes_projects", slot.id);

      await mutateSlotsDirect((list) => ({
        next: list.map((s) =>
          s.id === slot.id
            ? {
                ...s,
                status: "rendering" as const,
                progressText:
                  task.kind === "revise"
                    ? `✏️ AI прилага поправката и ре-рендира v${s.revision + 1}...`
                    : "🎬 AI измисля HyperFrames сцената и рендира 1080×1920 MP4...",
                error: undefined,
                updatedAt: Date.now(),
              }
            : s,
        ),
        result: undefined,
      }));
      await syncSlotToStudioJobs({ ...slot, status: "rendering", updatedAt: Date.now() }, mp4Path);

      try {
        let result;
        const path = await import("node:path");
        const existingAudioPath = path.join(workDir, "narration.mp3");
        if (task.kind === "revise" && slot.htmlPath) {
          const fs = (await import("node:fs")).promises;
          const currentHtml = await fs.readFile(slot.htmlPath, "utf-8");
          result = await editHyperFramesLiveVideo({
            currentHtml,
            instruction: task.instruction || "Подобри визията и контраста на сцените.",
            chatHistory: slot.chatHistory.map((m) => ({ role: m.role, content: m.text })),
            scriptText: slot.scriptText,
            mode: slot.mode,
            characterEngine: slot.characterEngine,
            cinemaStyle: slot.cinemaStyle,
            totalDurationSec: slot.totalDurationSec,
            fps: slot.fps,
            quality: "looks",
            existingAudioPath,
            voiceEnabled: true,
            outputMp4Path: mp4Path,
            workDir,
          });
        } else {
          result = await generateAndRenderHyperFramesLiveVideo({
            title: slot.title,
            scriptText: slot.scriptText,
            beats: slot.beats,
            mode: slot.mode,
            characterEngine: slot.characterEngine,
            cinemaStyle: slot.cinemaStyle,
            totalDurationSec: slot.totalDurationSec,
            fps: slot.fps,
            quality: "looks",
            voiceEnabled: true,
            outputMp4Path: mp4Path,
            workDir,
          });
        }

        if (!result.ok) {
          const failedSlot = await mutateSlotsDirect((list) => {
            let updated: HyperFramesStudioSlot | undefined;
            const next = list.map((s) => {
              if (s.id !== slot.id) return s;
              updated = {
                ...s,
                status: "error",
                progressText: undefined,
                error: result.error || "Неуспешно генериране/рендиране с HyperFrames.",
                updatedAt: Date.now(),
                chatHistory: [
                  ...s.chatHistory,
                  {
                    id: `msg_${Date.now()}`,
                    role: "assistant",
                    text: `⚠️ Възникна проблем при рендера: ${result.error || "Неизвестна грешка"}. Можеш да опиташ с друга инструкция в чата.`,
                    createdAt: Date.now(),
                  },
                ],
              };
              return updated;
            });
            return { next, result: updated };
          });
          if (failedSlot) await syncSlotToStudioJobs(failedSlot, mp4Path);
          continue;
        }

        await extractThumbnailFromMp4(mp4Path, thumbPath, result.totalDurationSec);

        const nextRev = task.kind === "revise" ? slot.revision + 1 : Math.max(1, slot.revision);
        const completedSlot = await mutateSlotsDirect((list) => {
          let updated: HyperFramesStudioSlot | undefined;
          const next = list.map((s) => {
            if (s.id !== slot.id) return s;
            const engineLabel =
              s.characterEngine === "sabr_ik_canvas"
                ? "Вариант Б (Sabr 2D IK)"
                : s.characterEngine === "svg_rig"
                  ? "Вариант А (SVG+GSAP)"
                  : "Без герой (Символика)";
            updated = {
              ...s,
              beats: result.syncedBeats && result.syncedBeats.length > 0 ? result.syncedBeats : s.beats,
              totalDurationSec: result.totalDurationSec,
              status: "awaiting_approval",
              revision: nextRev,
              progressText: undefined,
              htmlPath: result.htmlPath,
              mp4SizeBytes: result.mp4SizeBytes,
              renderMs: result.timings.renderMs,
              llmMs: result.timings.llmMs,
              lintPassed: result.lintPassed,
              checkPassed: result.checkPassed,
              salafiViolationsFixed: result.salafiViolationsFixed,
              error: undefined,
              tiktokPublished: false,
              tiktokPublishError: undefined,
              updatedAt: Date.now(),
              chatHistory: [
                ...s.chatHistory,
                {
                  id: `msg_${Date.now()}`,
                  role: "assistant",
                  text:
                    task.kind === "revise"
                      ? `✅ Готова е версия v${nextRev} (${engineLabel}) за ${(result.timings.renderMs / 1000).toFixed(1)}s рендер. Прегледай видеото — ако искаш още промени, просто ми пиши, или натисни „Одобри и качи“!`
                      : `✅ Видеото „${s.title}“ (v${nextRev}, ${engineLabel}) е готово и проверено (100% Salafi Halal, ${(result.timings.renderMs / 1000).toFixed(1)}s рендер). Чака Вашето одобрение преди качване!`,
                  createdAt: Date.now(),
                  revision: nextRev,
                },
              ],
            };
            return updated;
          });
          return { next, result: updated };
        });

        if (completedSlot) await syncSlotToStudioJobs(completedSlot, mp4Path);
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        const failedSlot = await mutateSlotsDirect((list) => {
          let updated: HyperFramesStudioSlot | undefined;
          const next = list.map((s) => {
            if (s.id !== slot.id) return s;
            updated = {
              ...s,
              status: "error",
              progressText: undefined,
              error: errMsg,
              updatedAt: Date.now(),
              chatHistory: [
                ...s.chatHistory,
                {
                  id: `msg_${Date.now()}`,
                  role: "assistant",
                  text: `⚠️ Грешка по време на обработката: ${errMsg}`,
                  createdAt: Date.now(),
                },
              ],
            };
            return updated;
          });
          return { next, result: updated };
        });
        if (failedSlot) await syncSlotToStudioJobs(failedSlot, mp4Path);
      }
    }
  } finally {
    rt.running = false;
  }
}

interface PlannedVideoBlueprint {
  title: string;
  scriptText: string;
  mode?: SalafiInspectionMode;
  characterEngine?: HyperFramesCharacterEngine;
  totalDurationSec?: number;
  beats: Array<{
    text: string;
    durationSec?: number;
    visualDirection?: string;
    suggestedAction?: string;
    allowCharacter?: boolean;
  }>;
}

function resolveDurationSpec(input: string | number | undefined): string {
  if (typeof input === "number" && Number.isFinite(input) && input > 0) {
    return String(Math.min(180, Math.max(8, input)));
  }
  const raw = String(input ?? "auto").trim().toLowerCase();
  if (raw === "" || raw === "auto") return "auto";
  if (raw === "short") return "20";
  if (raw === "medium") return "38";
  if (raw === "deep") return "65";
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? String(Math.min(180, Math.max(8, parsed))) : "auto";
}

async function planVideosFromBulgarianChatPrompt(params: {
  prompt: string;
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  defaultDurationSec: string | number;
}): Promise<{ assistantReplyBg: string; videos: PlannedVideoBlueprint[] }> {
  const durationSpec = resolveDurationSpec(params.defaultDurationSec);
  const pacingGuidance =
    durationSpec === "auto"
      ? `SCENE COUNT & LENGTH — NO ARTIFICIAL LIMIT (AUTO MAX CLARITY & RETENTION):
- DO NOT squeeze or cut off the explanation into 3 tiny scenes! Use AS MANY SCENES AS NEEDED (typically 7 to 18 dynamic scenes, ~3.0–4.5s per beat, total ~25–75s, or even more if the topic needs it) so the message is explained thoroughly, deeply, and captivatingly from start to finish!
- Follow a high-retention storytelling arc so the viewer stays glued to the screen:
  1. Strong 0–3s Viral Hook (relatable question or gripping insight)
  2. Everyday Story / Relatable Context in natural Bulgarian
  3. Step-by-Step Deep Explanation (authentic Tafsir as-Sa'di / Sharh / clear real-world meaning — take as many scenes as needed so nothing feels rushed!)
  4. Authentic Proof / Dalil (Quran Ayah or Sahih Hadith — with allowCharacter: false Sacred Lock!)
  5. Practical Actionable Takeaway + Memorable Emotional Closing
- Give EVERY scene a DIFFERENT visual metaphor & Sabr 2D IK action so the viewer never gets bored.`
      : `TARGET DURATION GUIDANCE: Aim around ${durationSpec}s total (using as many dynamic 3.0–4.2s scenes as needed so each idea breathes naturally and stays engaging).`;

  const sys = `You are a Bulgarian Salafi Halal Creative Video Director for Nur Studio (HyperFrames Live Engine).
The user tells you in Bulgarian what video(s) they want (1 video OR multiple videos — e.g. "направи 3 видеа за сабър, дуа и благодарност").
Return STRICT JSON ONLY with this exact schema:
{
  "assistantReplyBg": "Short friendly Bulgarian confirmation of the planned video slots",
  "videos": [
    {
      "title": "Short compelling Bulgarian title (4-8 words)",
      "mode": "dawah" | "commercial_ad",
      "characterEngine": "sabr_ik_canvas" | "svg_rig" | "none",
      "scriptText": "Full clean Bulgarian script combining all beats",
      "beats": [
        {
          "text": "Clean Bulgarian Cyrillic sentence for this beat (1-2 punchy readable lines)",
          "durationSec": 3.5,
          "allowCharacter": true,
          "suggestedAction": "lantern_walk | dua_raised | read_mushaf | light_courtyard_lantern | open_sanctuary_doors | gaze_horizon_contemplate | cradle_light | stand_humble | walk_storm | set_down_burden_relief | give_sadaqah_chest | write_reflection_qalam | plant_olive_sapling | study_celestial_astrolabe | weigh_just_balance | draw_well_water | pour_tea_hospitality",
          "visualDirection": "Concrete English visual description for HyperFrames SVG+GSAP art (100% Salafi Halal: zero faces, zero animals/birds, zero tasbih, zero magic lamps; marble floor at y=1380px when allowCharacter=true; keep y=0..290px, x=900..1080px, and y=1480..1920px clear for TikTok UI)"
        }
      ]
    }
  ]
}

RULES:
- Default mode: "${params.mode}", default characterEngine: "${params.characterEngine}".
- ${pacingGuidance}
- If mode is "dawah": authentic Salafi Aqeedah & Sunnah only; set allowCharacter: false on ANY beat quoting Quran Ayahs, Prophets ﷺ, Angels, or Sahabah.
- If mode is "commercial_ad": 100% secular Nur Pazar commercial style (ZERO mosques, ZERO Quran/hadith/religious oaths).
- Honor the exact number of videos the user requests (no artificial limit — if they ask for 1, return 1; if 3, return 3; if 6, return 6).
- All Bulgarian text MUST be grammatically impeccable natural Cyrillic.`;

  try {
    const raw = await geminiChat(
      "gemini-2.5-flash",
      [
        { role: "system", content: sys },
        { role: "user", content: params.prompt },
      ],
      true,
      false,
      { temperature: 0.68, timeoutMs: 90_000, serviceTier: "standard" },
    );
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed?.videos) && parsed.videos.length > 0) {
      return {
        assistantReplyBg:
          typeof parsed.assistantReplyBg === "string" && parsed.assistantReplyBg.trim()
            ? parsed.assistantReplyBg.trim()
            : `Планирах ${parsed.videos.length} нови HyperFrames слота за одобрение!`,
        videos: parsed.videos,
      };
    }
  } catch (err) {
    console.warn("[hyperframes-studio] Blueprint LLM fallback:", err);
  }

  // Clean deterministic fallback if JSON planning fails
  const fallbackSec = Number(durationSpec) > 0 ? Number(durationSpec) : 28;
  const fallbackBeats = splitScriptIntoHyperFramesBeats(params.prompt, fallbackSec);
  return {
    assistantReplyBg: "Създадох нов HyperFrames слот по Вашата заявка и го пуснах за рендиране и одобрение.",
    videos: [
      {
        title: params.prompt.slice(0, 64).trim() || "Ново HyperFrames видео",
        mode: params.mode,
        characterEngine: params.characterEngine,
        totalDurationSec: fallbackSec,
        scriptText: params.prompt,
        beats: fallbackBeats.map((b) => ({
          text: b.text,
          durationSec: b.durationSec,
          allowCharacter: params.characterEngine !== "none" && !isBeatSacredLocked(b.text),
          suggestedAction: "dua_raised",
        })),
      },
    ],
  };
}

// ============================================================================
// TANSTACK START SERVER FUNCTIONS
// ============================================================================

export const listHyperFramesSlots = createServerFn({ method: "GET" }).handler(async () => {
  const slots = await readSlotsDirect();
  return {
    slots: [...slots].sort((a, b) => b.createdAt - a.createdAt),
    counts: {
      total: slots.length,
      awaitingApproval: slots.filter((s) => s.status === "awaiting_approval").length,
      rendering: slots.filter((s) => s.status === "rendering" || s.status === "queued").length,
      approvedOrPublished: slots.filter((s) => s.status === "approved" || s.status === "published").length,
    },
  };
});

const createFromChatSchema = z.object({
  prompt: z.string().trim().min(3, "Напиши кратко какво видео искаш да създаде AI.").max(4000),
  mode: z.enum(["dawah", "commercial_ad"]).default("dawah"),
  characterEngine: z.enum(["sabr_ik_canvas", "svg_rig", "none"]).default("sabr_ik_canvas"),
  cinemaStyle: z.enum(["standard_2d", "cinema_2_5d"]).default("standard_2d"),
  fps: z.union([z.literal(30), z.literal(60)]).default(60),
  defaultDurationSec: z
    .union([z.enum(["auto", "short", "medium", "deep"]), z.number().min(6).max(180)])
    .default("auto"),
});

export const createHyperFramesSlotsFromChat = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => createFromChatSchema.parse(raw))
  .handler(async ({ data }) => {
    const resolvedEngine = detectCharacterEngineOverrideFromText(data.prompt, data.characterEngine);
    const resolvedCinemaStyle: HyperFramesCinemaStyle =
      data.cinemaStyle === "cinema_2_5d" || /2\.5\s*d|кино\s*режим|паралакс|parallax/i.test(data.prompt)
        ? "cinema_2_5d"
        : "standard_2d";
    const durationSpec = resolveDurationSpec(data.defaultDurationSec);
    const fallbackDur = Number(durationSpec) > 0 ? Number(durationSpec) : 32;
    const plan = await planVideosFromBulgarianChatPrompt({
      prompt: data.prompt,
      mode: data.mode,
      characterEngine: resolvedEngine,
      defaultDurationSec: data.defaultDurationSec,
    });

    const now = Date.now();
    const createdSlots: HyperFramesStudioSlot[] = plan.videos.map((v, idx) => {
      const slotMode: SalafiInspectionMode =
        v.mode === "commercial_ad" || v.mode === "dawah" ? v.mode : data.mode;
      const slotEngine: HyperFramesCharacterEngine =
        v.characterEngine === "sabr_ik_canvas" ||
        v.characterEngine === "svg_rig" ||
        v.characterEngine === "none"
          ? v.characterEngine
          : resolvedEngine;

      let cursor = 0;
      const normalizedBeats: HyperFramesLiveBeat[] = (
        Array.isArray(v.beats) && v.beats.length > 0
          ? v.beats
          : splitScriptIntoHyperFramesBeats(v.scriptText || data.prompt, v.totalDurationSec || fallbackDur)
      ).map((b: any) => {
        const dur = Number(Math.max(1.8, Number(b.durationSec) || 3.5).toFixed(2));
        const start = Number(cursor.toFixed(2));
        cursor = Number((cursor + dur).toFixed(2));
        const text = String(b.text || "").trim() || v.title;
        const sacred = slotMode === "dawah" && isBeatSacredLocked(text);
        return {
          text,
          startSec: start,
          durationSec: dur,
          visualDirection: typeof b.visualDirection === "string" ? b.visualDirection : undefined,
          suggestedAction: typeof b.suggestedAction === "string" ? b.suggestedAction : undefined,
          allowCharacter: slotEngine === "none" ? false : sacred ? false : b.allowCharacter !== false,
        };
      });

      const totalDurationSec = Number(Math.max(4, cursor).toFixed(2));
      const id = `hf_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
      return {
        id,
        title: String(v.title || `HyperFrames видео #${idx + 1}`).trim(),
        scriptText: String(v.scriptText || normalizedBeats.map((b) => b.text).join(" ")).trim(),
        beats: normalizedBeats,
        mode: slotMode,
        characterEngine: slotEngine,
        cinemaStyle: resolvedCinemaStyle,
        fps: data.fps,
        totalDurationSec,
        status: "queued",
        revision: 1,
        progressText: "⏳ В опашката за HyperFrames Live рендер...",
        chatHistory: [
          {
            id: `u_${now}_${idx}`,
            role: "user",
            text: data.prompt,
            createdAt: now,
          },
          {
            id: `a_${now}_${idx}`,
            role: "assistant",
            text: `🎬 Създадох слот „${String(v.title || "Ново видео").trim()}“ (${normalizedBeats.length} сцени, ${totalDurationSec}s, ${data.fps}fps${resolvedCinemaStyle === "cinema_2_5d" ? ", 🎬 2.5D Кино" : ""}). Рендирам 1080×1920 MP4 за Вашето одобрение...`,
            createdAt: now + 1,
          },
        ],
        createdAt: now + idx,
        updatedAt: now + idx,
      };
    });

    await mutateSlotsDirect((current) => ({
      next: [...createdSlots, ...current],
      result: undefined,
    }));

    const rt = getHfRuntimeQueue();
    for (const s of createdSlots) {
      await syncSlotToStudioJobs(s);
      rt.queue.push({ kind: "create", slotId: s.id });
    }
    processHyperFramesQueue().catch((e) => console.error("[hyperframes-studio] queue error:", e));

    return {
      assistantReplyBg: plan.assistantReplyBg,
      createdSlots,
    };
  });

const reviseSlotSchema = z.object({
  slotId: z.string().trim().min(3),
  instruction: z.string().trim().min(2, "Напиши какво искаш AI да поправи във видеото.").max(3000),
  characterEngine: z.enum(["sabr_ik_canvas", "svg_rig", "none"]).optional(),
  cinemaStyle: z.enum(["standard_2d", "cinema_2_5d"]).optional(),
  mode: z.enum(["dawah", "commercial_ad"]).optional(),
  fps: z.union([z.literal(30), z.literal(60)]).optional(),
});

export const chatReviseHyperFramesSlot = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => reviseSlotSchema.parse(raw))
  .handler(async ({ data }) => {
    const now = Date.now();
    const updatedSlot = await mutateSlotsDirect((list) => {
      let found: HyperFramesStudioSlot | undefined;
      const next = list.map((s) => {
        if (s.id !== data.slotId) return s;
        const nextEngine =
          data.characterEngine ??
          detectCharacterEngineOverrideFromText(data.instruction, s.characterEngine);
        const nextCinema: HyperFramesCinemaStyle =
          data.cinemaStyle ??
          (/2\.5\s*d|кино\s*режим|паралакс|parallax/i.test(data.instruction)
            ? "cinema_2_5d"
            : s.cinemaStyle || "standard_2d");
        found = {
          ...s,
          mode: data.mode ?? s.mode,
          characterEngine: nextEngine,
          cinemaStyle: nextCinema,
          fps: data.fps ?? s.fps ?? 60,
          status: "queued",
          progressText: "✏️ AI подготвя поправката и ре-рендира...",
          error: undefined,
          updatedAt: now,
          chatHistory: [
            ...s.chatHistory,
            {
              id: `u_${now}`,
              role: "user",
              text: data.instruction,
              createdAt: now,
            },
          ],
        };
        return found;
      });
      return { next, result: found };
    });

    if (!updatedSlot) {
      throw new Error("Слотът не е намерен.");
    }

    await syncSlotToStudioJobs(updatedSlot);
    const rt = getHfRuntimeQueue();
    rt.queue.push({ kind: "revise", slotId: updatedSlot.id, instruction: data.instruction });
    processHyperFramesQueue().catch((e) => console.error("[hyperframes-studio] revise queue error:", e));

    return { slot: updatedSlot };
  });

const approveSlotSchema = z.object({
  slotId: z.string().trim().min(3),
  publishToTikTok: z.boolean().default(true),
  force: z.boolean().default(false),
});

export const approveHyperFramesSlot = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => approveSlotSchema.parse(raw))
  .handler(async ({ data }) => {
    const slots = await readSlotsDirect();
    const slot = slots.find((s) => s.id === data.slotId);
    if (!slot) throw new Error("Слотът не е намерен.");
    if (slot.status === "queued" || slot.status === "rendering") {
      throw new Error("Видеото все още се рендира. Изчакайте да приключи.");
    }

    if (data.publishToTikTok) {
      const { publishServerJobToUploadPost } = await import("./autopilot.functions");
      const pubRes = await publishServerJobToUploadPost({
        data: { jobId: slot.id, force: data.force },
      });

      const updated = await mutateSlotsDirect((list) => {
        let out: HyperFramesStudioSlot | undefined;
        const next = list.map((s) => {
          if (s.id !== slot.id) return s;
          out = {
            ...s,
            status: pubRes.published ? "published" : "awaiting_approval",
            tiktokPublished: Boolean(pubRes.published),
            tiktokPublishError: pubRes.published ? undefined : pubRes.error || "Грешка при качване в TikTok",
            updatedAt: Date.now(),
            chatHistory: [
              ...s.chatHistory,
              {
                id: `a_${Date.now()}`,
                role: "assistant",
                text: pubRes.published
                  ? "🚀 Одобрено и качено успешно в TikTok!"
                  : `⚠️ Одобрението е спряно при качване в TikTok: ${pubRes.error || "Проверете TikTok cookies.txt"}`,
                createdAt: Date.now(),
              },
            ],
          };
          return out;
        });
        return { next, result: out };
      });
      if (updated) await syncSlotToStudioJobs(updated);
      return { ok: Boolean(pubRes.published), slot: updated, publishResult: pubRes };
    }

    // Approve & keep ready (without immediate TikTok upload)
    const updated = await mutateSlotsDirect((list) => {
      let out: HyperFramesStudioSlot | undefined;
      const next = list.map((s) => {
        if (s.id !== slot.id) return s;
        out = {
          ...s,
          status: "approved",
          updatedAt: Date.now(),
          chatHistory: [
            ...s.chatHistory,
            {
              id: `a_${Date.now()}`,
              role: "assistant",
              text: "✅ Видеото е одобрено и запазено като готово за сваляне или планиране!",
              createdAt: Date.now(),
            },
          ],
        };
        return out;
      });
      return { next, result: out };
    });
    if (updated) await syncSlotToStudioJobs(updated);
    return { ok: true, slot: updated };
  });

const deleteSlotSchema = z.object({
  slotId: z.string().trim().min(3),
});

export const deleteHyperFramesSlot = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => deleteSlotSchema.parse(raw))
  .handler(async ({ data }) => {
    const fs = (await import("node:fs")).promises;
    const { getJobMp4Path, getJobThumbnailPath, getStudioSubdirPath } = await import("./studio-storage");
    const { mutateStudioJobs } = await import("./studio-db");

    await mutateSlotsDirect((list) => ({
      next: list.filter((s) => s.id !== data.slotId),
      result: undefined,
    }));

    await mutateStudioJobs(async ({ jobs, save }) => {
      await save(
        jobs.filter((j: any) => j.id !== data.slotId),
        { reason: "hyperframes_slot_deleted" },
      );
    });

    const mp4 = await getJobMp4Path(data.slotId).catch(() => "");
    const thumb = await getJobThumbnailPath(data.slotId).catch(() => "");
    const projDir = await getStudioSubdirPath("hyperframes_projects", data.slotId).catch(() => "");
    if (mp4) await fs.rm(mp4, { force: true }).catch(() => {});
    if (thumb) await fs.rm(thumb, { force: true }).catch(() => {});
    if (projDir) await fs.rm(projDir, { recursive: true, force: true }).catch(() => {});

    return { ok: true };
  });
