/**
 * GitHub Actions Runner for the Unified Static Control Panel (HF Space / GitHub Pages)
 *
 * Powers 3 actions directly from the user's phone panel using unlimited GitHub Releases (`hf-slot-*`):
 *   1. `create`         — AI Chatbot plans 1..N Bulgarian videos from user prompt, renders each with
 *                         HyperFrames Live (default Variant B: Sabr 2D IK), saves MP4 + thumbnail +
 *                         3x3 contact sheet + index.html + meta.json into a persistent `hf-slot-<id>` Release
 *                         with `status: "awaiting_approval"` (NEVER auto-uploads to TikTok!).
 *   2. `revise`         — Downloads existing `index.html` & `meta.json` from `hf-slot-<slotId>`, applies
 *                         the user's natural Bulgarian chat fix via `editHyperFramesLiveVideo`, re-renders MP4
 *                         & preview sheet, bumps `revision`, and updates the Release in place.
 *   3. `approve_upload` — Downloads the approved MP4 + metadata from `hf-slot-<slotId>`, publishes directly
 *                         to TikTok via the local Playwright daemon (127.0.0.1:8787) or Upload-Post fallback,
 *                         and marks the Release slot `status: "published"`.
 */

import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import {
  formatGeminiUsageSummaryBg,
  geminiChat,
  resetGeminiUsageSummary,
} from "../src/lib/gemini";
import {
  detectCharacterEngineFromText,
  editHyperFramesLiveVideo,
  generateAndRenderHyperFramesLiveVideo,
  hasExplicitCharacterRequest,
  isBeatSacredLocked,
  splitScriptIntoHyperFramesBeats,
  type HyperFramesCharacterEngine,
  type HyperFramesCinemaStyle,
  type HyperFramesLiveBeat,
} from "../src/lib/hyperframes-live-engine";
import type { SalafiInspectionMode } from "../src/lib/salafi-halal-live-inspector";
import { uploadMediaToHfSpace } from "./hf-space-media";
import { uploadToLocalTikTokDaemon } from "./tiktok-local-client";
import { generateProCoverForSlot } from "./pro-cover-helper";

interface SlotChatMsg {
  role: "user" | "assistant";
  text: string;
  createdAt: number;
  revision?: number;
}

interface SlotMeta {
  id: string;
  tag: string;
  title: string;
  scriptText: string;
  caption: string;
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  cinemaStyle?: HyperFramesCinemaStyle;
  fps: 30 | 60;
  totalDurationSec: number;
  sceneCount?: number;
  hasAudio?: boolean;
  voiceProvider?: string;
  streamUrl?: string;
  queuedForSchedule?: boolean;
  queueOrder?: number;
  queuedAt?: number;
  scheduledPostMode?: string;
  publishedSlotBg?: string;
  status: "awaiting_approval" | "scheduled" | "published" | "error";
  revision: number;
  mp4SizeBytes: number;
  renderMs: number;
  lintPassed: boolean;
  checkPassed: boolean;
  tiktokPublished: boolean;
  tiktokPostMode?: string;
  tiktokError?: string;
  chatHistory: SlotChatMsg[];
  createdAt: number;
  updatedAt: number;
}

const GH_REPO = process.env.GITHUB_REPOSITORY || "orhanislam/islamicreelsupdated";
const GH_TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";

function ghHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${GH_TOKEN}`,
    "User-Agent": "nur-hyperframes-runner",
    ...extra,
  };
}

async function ghApiJson(url: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(url, {
    ...init,
    headers: ghHeaders((init.headers as Record<string, string>) || {}),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`GitHub API ${init.method || "GET"} ${url} -> HTTP ${res.status}: ${txt.slice(0, 300)}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function getReleaseByTag(tag: string): Promise<any | null> {
  const res = await fetch(`https://api.github.com/repos/${GH_REPO}/releases/tags/${encodeURIComponent(tag)}`, {
    headers: ghHeaders(),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed reading release ${tag}: HTTP ${res.status}`);
  return res.json();
}

async function upsertReleaseWithMeta(meta: SlotMeta): Promise<any> {
  const body = `HYPERFRAMES_SLOT_META_JSON:\n\`\`\`json\n${JSON.stringify(meta, null, 2)}\n\`\`\``;
  const existing = await getReleaseByTag(meta.tag);
  if (existing) {
    return ghApiJson(`https://api.github.com/repos/${GH_REPO}/releases/${existing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `[v${meta.revision}] ${meta.title}`,
        body,
        prerelease: true,
        draft: false,
      }),
    });
  }
  return ghApiJson(`https://api.github.com/repos/${GH_REPO}/releases`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tag_name: meta.tag,
      target_commitish: "main",
      name: `[v${meta.revision}] ${meta.title}`,
      body,
      prerelease: true,
      draft: false,
    }),
  });
}

async function replaceReleaseAsset(release: any, assetName: string, filePath: string, contentType: string): Promise<void> {
  let existingAssets: any[] = release.assets || [];
  try {
    const freshAssets = await ghApiJson(`https://api.github.com/repos/${GH_REPO}/releases/${release.id}/assets`);
    if (Array.isArray(freshAssets)) existingAssets = freshAssets;
  } catch {
    // Fall back to cached release.assets list if assets endpoint transiently fails
  }
  for (const asset of existingAssets) {
    if (asset.name === assetName) {
      await fetch(`https://api.github.com/repos/${GH_REPO}/releases/assets/${asset.id}`, {
        method: "DELETE",
        headers: ghHeaders(),
      });
    }
  }
  const uploadBase = String(release.upload_url || "").replace(/\{.*$/, "");
  const uploadUrl = `${uploadBase}?name=${encodeURIComponent(assetName)}`;
  const buf = await fsp.readFile(filePath);
  const res = await fetch(uploadUrl, {
    method: "POST",
    headers: ghHeaders({
      "Content-Type": contentType,
      "Content-Length": String(buf.length),
    }),
    body: new Uint8Array(buf),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Asset upload ${assetName} failed (HTTP ${res.status}): ${txt.slice(0, 260)}`);
  }
}

async function downloadReleaseAsset(release: any, assetName: string, outPath: string): Promise<boolean> {
  const asset = (release.assets || []).find((a: any) => a.name === assetName);
  if (!asset) return false;
  const res = await fetch(asset.url, {
    headers: ghHeaders({ Accept: "application/octet-stream" }),
    redirect: "follow",
  });
  if (!res.ok) return false;
  const arr = Buffer.from(await res.arrayBuffer());
  await fsp.writeFile(outPath, arr);
  return true;
}

async function extractThumbnail(mp4Path: string, thumbPath: string, durSec: number): Promise<void> {
  const ss = Math.max(0.5, Number((durSec * 0.35).toFixed(2)));
  await new Promise<void>((resolve) => {
    const c = spawn(
      "ffmpeg",
      ["-y", "-ss", String(ss), "-i", mp4Path, "-frames:v", "1", "-vf", "scale=540:960", "-q:v", "3", thumbPath],
      { stdio: "ignore" },
    );
    c.on("close", () => resolve());
    c.on("error", () => resolve());
  });
}

function detectEngineFromPrompt(text: string, fallback: HyperFramesCharacterEngine): HyperFramesCharacterEngine {
  return detectCharacterEngineFromText(text, fallback);
}

async function planVideos(params: {
  prompt: string;
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  durationSpec: string;
  requestedCount?: number;
}) {
  const pacingGuidance =
    params.mode === "commercial_ad"
      ? `HIGH-CONVERTING TIKTOK AD PACING (DIRECT-RESPONSE SALES ARC — 6 TO 9 PUNCHY SCENES, ~22–34s TOTAL):
- TikTok shoppers decide in 1.5 seconds! NEVER start with "Представяме ви..." or "Добре дошли в Нур Пазар"!
- Build a gripping, high-retention 6–9 scene Bulgarian sales story (2.8–4.0s per beat):
  1. 0–2.5s PATTERN-INTERRUPT HOOK (Price shock / Pain point / Relatable everyday office/gift story — e.g. „Спри да даваш 150 € за парфюм, който изветрява за 2 часа!“ or „Колегата в офиса ме спря и пита...“)
  2. THE PROBLEM / CONTRAST (Why ordinary alcohol sprays evaporate fast or ordinary rugs slip on parquet)
  3. REAL PRODUCT REVEAL (Show the REAL local product photo from ./products/*.jpg with aroma notes / texture proof!)
  4. SENSORY / PRACTICAL PROOF (0% alcohol concentrated 6 ml perfume oil that lasts hours, or real close-up plush texture + dotted anti-slip backing!)
  5. IRRESISTIBLE PRICE & COMBO MATH (10 € -> 9 € / 15 € -> 14 €, PLUS live −2 € combo math: 2nd perfume is only 7 € -> 2 for 16 €! Rug 14 € + Musk 7 € = 21 €!)
  6. ZERO-RISK BULGARIAN TRUST CLOSE + CLEAR CTA (Еконт или Спиди • Наложен платеж • Опция ПРЕГЛЕД преди плащане • „Линкът е в профила — nurpazar.com!“)
- Make the Bulgarian spoken script sound like a real, witty, trustworthy Bulgarian friend sharing a great find — NEVER robotic catalog copy!`
      : params.durationSpec === "auto"
      ? `SCENE COUNT & LENGTH — NO ARTIFICIAL LIMIT (AUTO MAX CLARITY & RETENTION):
- DO NOT squeeze or cut off the explanation into 3 tiny scenes! Use AS MANY SCENES AS NEEDED (typically 7 to 18 dynamic scenes, ~3.0–4.5s per beat, total ~25–75s, or even more if the topic needs it) so the message is explained thoroughly, deeply, and captivatingly from start to finish!
- Follow a high-retention storytelling arc so the viewer stays glued to the screen:
  1. Strong 0–3s Viral Hook (relatable question or gripping insight)
  2. Everyday Story / Relatable Context in natural Bulgarian
  3. Step-by-Step Deep Explanation (authentic Tafsir as-Sa'di / Sharh / clear real-world meaning — take as many scenes as needed so nothing feels rushed!)
  4. Authentic Proof / Dalil (Quran Ayah or Sahih Hadith — with allowCharacter: false Sacred Lock!)
  5. Practical Actionable Takeaway + Memorable Emotional Closing
- Give EVERY scene a DIFFERENT visual metaphor & Sabr 2D IK action so the viewer never gets bored.`
      : `TARGET DURATION GUIDANCE: Aim around ${params.durationSpec}s total (using as many dynamic 3.0–4.2s scenes as needed so each idea breathes naturally and stays engaging).`;

  const commercialCatalogNote =
    params.mode === "commercial_ad"
      ? `
VERIFIED LIVE NUR PAZAR (nurpazar.com) CATALOG, REAL PHOTOS & STRICT COMMERCIAL RULES:
- 0% RELIGION / 0% MOSQUES / 0% QURAN / 0% HADITH / 0% ARABIC / 0% OATHS / 0% MUSIC!
- Pure secular everyday Bulgarian storytelling, relatable humor, price comparisons & visual proof.
- Verified LIVE prices & honest delivery terms at nurpazar.com:
  • Alcohol-free 6 ml concentrated roll-on musk perfume oils (Al-Rehab Choco Musk, Musk Al Madinah, White Musk, Zahrat Hawaii, Strovolos, Al-Rehab Blue, Diwan, Diala): **9 €** (instead of 10 €)
  • Soft velvet non-slip rug (~70×110 cm): **14 €** (instead of 15 €)
  • Automatic multi-item combo discount in cart: **−2 € off EVERY additional product** (e.g. 2 musks = 9 € + 7 € = 16 €; 3 musks = 23 €; Rug 14 € + Musk 7 € = 21 €!)
  • Delivery: Econt or Speedy with Cash on Delivery (Наложен платеж) + Preview option before paying (Опция Преглед). NEVER claim fake "безплатна доставка"!
  • Store URL: nurpazar.com (link in TikTok bio)
- REAL LOCAL PRODUCT PHOTOS AVAILABLE IN \`./products/\` (specify exact filenames in visualDirection so every product beat shows the REAL product!):
  • \`./products/choco-musk.jpg\`, \`./products/musk-al-madinah.jpg\`, \`./products/white-musk.jpg\`, \`./products/zahrat-hawaii.jpg\`, \`./products/strovolos.jpg\`, \`./products/al-rehab-blue.jpg\`, \`./products/diwan.jpg\`, \`./products/diala.jpg\`, \`./products/hero-musk-collection.jpg\`
  • \`./products/rug-real-main.jpg\`, \`./products/rug-real-detail.jpg\`, \`./products/rug-real-backing.jpg\`
- TikTok Caption MUST include: scroll-stop hook line, verified prices (9 € / 14 € / −2 € за всеки следващ), trust line (📦 Еконт/Спиди • 💵 Наложен платеж • 👀 Опция Преглед), CTA (👉 nurpazar.com — линк в профила), and 5–6 buyer hashtags (#арабскипарфюм #муск #парфюми #подарък #нурпазар #българия).`
      : "";

  const sys = `You are a Bulgarian Salafi Halal Creative Video Director for Nur Studio (HyperFrames Live Engine).
Return STRICT JSON ONLY:
{
  "videos": [
    {
      "title": "Short compelling Bulgarian title (4-8 words)",
      "caption": "Engaging Bulgarian TikTok caption with 4-6 relevant hashtags",
      "mode": "dawah" | "commercial_ad",
      "characterEngine": "sabr_ik_canvas" | "svg_rig" | "none",
      "beats": [
        {
          "text": "Clean Bulgarian Cyrillic sentence for this beat (1-2 punchy readable lines)",
          "durationSec": 3.5,
          "allowCharacter": true,
          "suggestedAction": "lantern_walk | dua_raised | read_mushaf | light_courtyard_lantern | open_sanctuary_doors | gaze_horizon_contemplate | cradle_light | stand_humble | walk_storm | set_down_burden_relief | give_sadaqah_chest | write_reflection_qalam | plant_olive_sapling | study_celestial_astrolabe | weigh_just_balance | draw_well_water | pour_tea_hospitality",
          "visualDirection": "Concrete English visual description for HyperFrames 2.5D Low-Poly 3D / SVG art (100% Salafi Halal — NEVER mention animals, birds, faces, or women even negatively; keep y=0..290px and x=900..1080px and y=1480..1920px clear for TikTok UI)"
        }
      ]
    }
  ]
}
RULES:
- Default mode: "${params.mode}", default characterEngine: "${params.characterEngine}".
- ${pacingGuidance}
- If user asks for N videos in the prompt, return N videos; otherwise return ${params.requestedCount || 1} video(s).
- In "dawah" mode: authentic Salafi Aqeedah & Sunnah only; set allowCharacter: false on ANY beat quoting Quran Ayahs, Prophets ﷺ, Angels, or Sahabah.
- In "commercial_ad" mode: 0% religion/mosques/Quran/oaths — pure secular Nur Pazar lifestyle/product visuals.${commercialCatalogNote}`;

  try {
    const raw = await geminiChat(
      "gemini-4-neon",
      [
        { role: "system", content: sys },
        { role: "user", content: params.prompt },
      ],
      true,
      false,
      {
        models: ["gemini-4-neon", "gemini-4-hydrogen"],
        thinkingLevel: "high",
        temperature: 0.68,
        timeoutMs: 180_000,
        flexTimeoutMs: 150_000,
      },
    );
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed?.videos) && parsed.videos.length > 0) {
      return parsed.videos;
    }
  } catch (e) {
    console.warn("[hf-runner] Blueprint fallback:", e);
  }

  const fallbackSec = Number(params.durationSpec) > 0 ? Number(params.durationSpec) : 28;
  const fbBeats = splitScriptIntoHyperFramesBeats(params.prompt, fallbackSec);
  return [
    {
      title: params.prompt.slice(0, 64).trim() || "HyperFrames видео",
      caption: `${params.prompt.slice(0, 120)} #ислям #напомняне #българия`,
      mode: params.mode,
      characterEngine: params.characterEngine,
      scriptText: params.prompt,
      beats: fbBeats.map((b) => ({
        text: b.text,
        durationSec: b.durationSec,
        allowCharacter: params.characterEngine !== "none" && !isBeatSacredLocked(b.text),
        suggestedAction: "dua_raised",
      })),
    },
  ];
}

async function handleCreate() {
  const prompt = (process.env.INPUT_PROMPT || "").trim();
  if (!prompt) throw new Error("Missing INPUT_PROMPT");
  const mode = (process.env.INPUT_MODE === "commercial_ad" ? "commercial_ad" : "dawah") as SalafiInspectionMode;
  const rawCinema = (process.env.INPUT_CINEMA_STYLE || "").trim();
  const explicitlyWants2D =
    rawCinema === "standard_2d" || /класически\s*2d|обикновен\s*2d|стикмен|вариант\s*[аaбb]\b/i.test(prompt);
  const explicitlyWants25D =
    rawCinema === "cinema_2_5d" || /2\.5\s*d|диорама|diorama|tanzil|кино\s*режим|паралакс|parallax/i.test(prompt);
  const cinemaStyle: HyperFramesCinemaStyle =
    explicitlyWants25D || !explicitlyWants2D ? "cinema_2_5d" : "standard_2d";
  const defaultEngineForMode: HyperFramesCharacterEngine =
    mode === "commercial_ad" ? "none" : "sabr_ik_canvas";
  const explicitFromPrompt = hasExplicitCharacterRequest(prompt);
  const rawEngineInput = (process.env.INPUT_CHARACTER_ENGINE || "").trim() as HyperFramesCharacterEngine | "";
  const rawEngine: HyperFramesCharacterEngine =
    rawEngineInput === "sabr_ik_canvas" || rawEngineInput === "svg_rig" || rawEngineInput === "none"
      ? rawEngineInput
      : defaultEngineForMode;
  const characterEngine: HyperFramesCharacterEngine = explicitFromPrompt ?? rawEngine;
  const fps: 30 | 60 = Number(process.env.INPUT_FPS) === 30 ? 30 : 60;
  const rawDur = (process.env.INPUT_DURATION || "auto").trim().toLowerCase();
  const durationSpec =
    rawDur === "auto" || rawDur === ""
      ? "auto"
      : rawDur === "short"
        ? "20"
        : rawDur === "medium"
          ? "38"
          : rawDur === "deep"
            ? "65"
            : String(Math.min(180, Math.max(8, Number(rawDur) || 35)));
  const requestedCount = Math.min(20, Math.max(1, Number(process.env.INPUT_COUNT) || 1));

  console.log(`🤖 Planning HyperFrames video(s): mode=${mode}, engine=${characterEngine}, cinema=${cinemaStyle}, fps=${fps}, duration=${durationSpec}, count=${requestedCount}`);
  const blueprints = await planVideos({ prompt, mode, characterEngine, durationSpec, requestedCount });
  console.log(`📋 Planned ${blueprints.length} video slot(s) for approval.`);

  const artifactsDir = path.resolve("hyperframes_artifacts");
  await fsp.mkdir(artifactsDir, { recursive: true });

  for (let i = 0; i < blueprints.length; i++) {
    const bp = blueprints[i];
    const now = Date.now();
    const slotId = `${now}_${i}_${Math.random().toString(36).slice(2, 6)}`;
    const tag = `hf-slot-${slotId}`;
    const slotMode: SalafiInspectionMode = bp.mode === "commercial_ad" || bp.mode === "dawah" ? bp.mode : mode;
    const bpEngine =
      bp.characterEngine === "sabr_ik_canvas" || bp.characterEngine === "svg_rig" || bp.characterEngine === "none"
        ? bp.characterEngine
        : undefined;
    // Never let the planner LLM silently strip out the hero when user didn't ask for "none"!
    const slotEngine: HyperFramesCharacterEngine =
      explicitFromPrompt ??
      (slotMode === "commercial_ad" && !rawEngineInput
        ? "none"
        : characterEngine !== "none"
          ? characterEngine
          : bpEngine ?? characterEngine);

    let cursor = 0;
    const beats: HyperFramesLiveBeat[] = (
      Array.isArray(bp.beats) && bp.beats.length > 0
        ? bp.beats
        : splitScriptIntoHyperFramesBeats(
            bp.scriptText || prompt,
            bp.totalDurationSec || (Number(durationSpec) > 0 ? Number(durationSpec) : 32),
          )
    ).map((b: any) => {
      const dur = Number(Math.max(1.8, Number(b.durationSec) || 3.5).toFixed(2));
      const start = Number(cursor.toFixed(2));
      cursor = Number((cursor + dur).toFixed(2));
      const text = String(b.text || "").trim() || bp.title;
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

    const plannedDur = Number(Math.max(4, cursor).toFixed(2));
    const tmpDir = path.join(os.tmpdir(), `hf_slot_${slotId}`);
    const mp4Path = path.join(artifactsDir, `${slotId}.mp4`);
    const sheetPath = path.join(artifactsDir, `${slotId}_sheet.png`);
    const thumbPath = path.join(artifactsDir, `${slotId}_thumb.jpg`);
    const metaPath = path.join(artifactsDir, `${slotId}_meta.json`);

    console.log(`\n🎬 [${i + 1}/${blueprints.length}] Rendering "${bp.title}" (${slotEngine}, ${cinemaStyle}, ${beats.length} scenes, planned ~${plannedDur}s @ ${fps}fps + BG Voice)...`);
    const res = await generateAndRenderHyperFramesLiveVideo({
      title: String(bp.title || `Видео #${i + 1}`),
      scriptText: String(bp.scriptText || beats.map((b) => b.text).join(" ")),
      beats,
      mode: slotMode,
      characterEngine: slotEngine,
      cinemaStyle,
      totalDurationSec: plannedDur,
      fps,
      quality: "looks",
      voiceEnabled: true,
      outputMp4Path: mp4Path,
      workDir: tmpDir,
      extractContactSheetPath: sheetPath,
    });

    if (!res.ok) {
      if (Array.isArray(res.logs) && res.logs.length > 0) {
        console.error("📋 HyperFrames audit/repair logs:\n" + res.logs.slice(-12).join("\n"));
      }
      throw new Error(`Render failed for "${bp.title}": ${res.error}`);
    }

    const finalDur = res.totalDurationSec || plannedDur;
    const hasAudio = Boolean(res.audioMp3Path && fs.existsSync(res.audioMp3Path));
    await extractThumbnail(mp4Path, thumbPath, finalDur);

    let streamUrl: string | undefined;
    try {
      const uploaded = await uploadMediaToHfSpace({
        localFilePath: mp4Path,
        remotePath: `slots/${slotId}_v1.mp4`,
        summary: `Upload HyperFrames slot ${slotId} v1`,
      });
      if (uploaded) {
        streamUrl = uploaded;
        console.log(`📱 Uploaded iPhone-streamable MP4: ${streamUrl}`);
      }
    } catch (hfErr) {
      console.warn("[hf-runner] HF Space MP4 upload skipped:", hfErr);
    }

    const meta: SlotMeta = {
      id: slotId,
      tag,
      title: String(bp.title || `Видео #${i + 1}`),
      scriptText: String(bp.scriptText || beats.map((b) => b.text).join(" ")),
      caption: String(bp.caption || `${bp.title} #ислям #напомняне #българия`),
      mode: slotMode,
      characterEngine: slotEngine,
      cinemaStyle,
      fps,
      totalDurationSec: finalDur,
      sceneCount: (res.syncedBeats || beats).length,
      hasAudio,
      voiceProvider: res.voiceProvider,
      streamUrl,
      status: "awaiting_approval",
      revision: 1,
      mp4SizeBytes: res.mp4SizeBytes,
      renderMs: res.timings.renderMs,
      lintPassed: res.lintPassed,
      checkPassed: res.checkPassed,
      tiktokPublished: false,
      chatHistory: [
        { role: "user", text: prompt, createdAt: now },
        {
          role: "assistant",
          text: `✅ Готово е видео v1 („${bp.title}“, ${(res.syncedBeats || beats).length} сцени, ${finalDur}s @ ${fps}fps${cinemaStyle === "cinema_2_5d" ? ", 🎬 2.5D Кино" : ""}${hasAudio ? ", 🔊 БГ студиен глас" : ""}, TikTok Safe Zone ✓). Чака Вашето одобрение преди качване!`,
          createdAt: Date.now(),
          revision: 1,
        },
      ],
      createdAt: now,
      updatedAt: Date.now(),
    };
    await fsp.writeFile(metaPath, JSON.stringify(meta, null, 2), "utf-8");

    // Generate signature 1080x1920 @orhan.islam golden-olive PRO TikTok cover
    const proCoverPath = path.join(artifactsDir, `${slotId}_pro_cover.jpg`);
    try {
      const cov = await generateProCoverForSlot({
        slotId,
        title: meta.title,
        scriptText: meta.scriptText,
        caption: meta.caption,
        mode: meta.mode,
        outPath: proCoverPath,
      });
      console.log(`🖼️ Generated PRO cover for ${tag}: "${cov.headline}" (${Math.round(cov.sizeBytes / 1024)} KB)`);
    } catch (covErr: any) {
      console.warn(`[hf-runner] PRO cover generation warning for ${tag}:`, covErr?.message || covErr);
    }

    if (GH_TOKEN) {
      const release = await upsertReleaseWithMeta(meta);
      await replaceReleaseAsset(release, "video.mp4", mp4Path, "video/mp4");
      await replaceReleaseAsset(release, "thumb.jpg", thumbPath, "image/jpeg");
      if (fs.existsSync(proCoverPath)) {
        await replaceReleaseAsset(release, "pro_cover.jpg", proCoverPath, "image/jpeg");
      }
      if (fs.existsSync(sheetPath)) {
        await replaceReleaseAsset(release, "sheet.png", sheetPath, "image/png");
      }
      if (hasAudio && res.audioMp3Path) {
        await replaceReleaseAsset(release, "narration.mp3", res.audioMp3Path, "audio/mpeg");
      }
      await replaceReleaseAsset(release, "index.html", res.htmlPath, "text/html");
      await replaceReleaseAsset(release, "meta.json", metaPath, "application/json");
      console.log(`✅ Published approval slot ${tag} (${(res.mp4SizeBytes / 1024 / 1024).toFixed(1)} MB, audio=${hasAudio}, proCover=${fs.existsSync(proCoverPath)})`);
    }
  }
}

async function handleRevise() {
  const slotId = (process.env.INPUT_SLOT_ID || "").replace(/^hf-slot-/, "").trim();
  const instruction = (process.env.INPUT_INSTRUCTION || "").trim();
  if (!slotId || !instruction) throw new Error("Missing INPUT_SLOT_ID or INPUT_INSTRUCTION");
  const tag = `hf-slot-${slotId}`;
  const release = await getReleaseByTag(tag);
  if (!release) throw new Error(`Slot release ${tag} not found.`);

  const tmpDir = path.join(os.tmpdir(), `hf_revise_${slotId}_${Date.now()}`);
  await fsp.mkdir(tmpDir, { recursive: true });
  const metaFile = path.join(tmpDir, "meta.json");
  const htmlFile = path.join(tmpDir, "index.html");
  const audioFile = path.join(tmpDir, "narration.mp3");

  const okMeta = await downloadReleaseAsset(release, "meta.json", metaFile);
  const okHtml = await downloadReleaseAsset(release, "index.html", htmlFile);
  const okAudio = await downloadReleaseAsset(release, "narration.mp3", audioFile);
  if (!okMeta || !okHtml) throw new Error(`Missing meta.json or index.html in release ${tag}`);

  const meta: SlotMeta = JSON.parse(await fsp.readFile(metaFile, "utf-8"));
  const currentHtml = await fsp.readFile(htmlFile, "utf-8");

  const explicitFromInstruction = hasExplicitCharacterRequest(instruction);
  const explicitEngine = (process.env.INPUT_CHARACTER_ENGINE || "").trim() as HyperFramesCharacterEngine | "";
  const nextEngine: HyperFramesCharacterEngine =
    explicitFromInstruction ??
    (explicitEngine === "sabr_ik_canvas" || explicitEngine === "svg_rig" || explicitEngine === "none"
      ? explicitEngine
      : meta.characterEngine);
  const explicitCinema = (process.env.INPUT_CINEMA_STYLE || "").trim();
  const nextCinema: HyperFramesCinemaStyle =
    explicitCinema === "cinema_2_5d" || /2\.5\s*d|диорама|diorama|tanzil|кино\s*режим|паралакс|parallax/i.test(instruction)
      ? "cinema_2_5d"
      : explicitCinema === "standard_2d" && /класически\s*2d|обикновен\s*2d/i.test(instruction)
        ? "standard_2d"
        : meta.cinemaStyle || "standard_2d";
  const fps: 30 | 60 = Number(process.env.INPUT_FPS) === 30 ? 30 : 60;

  const artifactsDir = path.resolve("hyperframes_artifacts");
  await fsp.mkdir(artifactsDir, { recursive: true });
  const mp4Path = path.join(artifactsDir, `${slotId}.mp4`);
  const sheetPath = path.join(artifactsDir, `${slotId}_sheet.png`);
  const thumbPath = path.join(artifactsDir, `${slotId}_thumb.jpg`);

  console.log(`✏️ Revising slot ${tag} -> v${meta.revision + 1} (${nextEngine}, ${nextCinema}, ${fps}fps, existingAudio=${okAudio}): "${instruction}"`);
  const res = await editHyperFramesLiveVideo({
    currentHtml,
    instruction,
    chatHistory: meta.chatHistory.map((m) => ({ role: m.role, content: m.text })),
    scriptText: meta.scriptText,
    mode: meta.mode,
    characterEngine: nextEngine,
    cinemaStyle: nextCinema,
    totalDurationSec: meta.totalDurationSec,
    fps,
    quality: "looks",
    existingAudioPath: okAudio ? audioFile : undefined,
    voiceEnabled: true,
    outputMp4Path: mp4Path,
    workDir: path.join(tmpDir, "work"),
    extractContactSheetPath: sheetPath,
  });

  if (!res.ok) {
    if (Array.isArray(res.logs) && res.logs.length > 0) {
      console.error("📋 HyperFrames revision audit/repair logs:\n" + res.logs.slice(-12).join("\n"));
    }
    throw new Error(`Revision failed: ${res.error}`);
  }

  await extractThumbnail(mp4Path, thumbPath, res.totalDurationSec);

  const hasAudio = Boolean(res.audioMp3Path && fs.existsSync(res.audioMp3Path));
  const nextRev = (meta.revision || 1) + 1;

  // NEVER reuse old v1 streamUrl on a newly revised video (otherwise iPhone plays the old silent v1!)
  let streamUrl: string | undefined;
  try {
    const uploaded = await uploadMediaToHfSpace({
      localFilePath: mp4Path,
      remotePath: `slots/${slotId}_v${nextRev}.mp4`,
      summary: `Upload HyperFrames slot ${slotId} v${nextRev}`,
    });
    if (uploaded) {
      streamUrl = uploaded;
      console.log(`📱 Uploaded iPhone-streamable MP4: ${streamUrl}`);
    }
  } catch (hfErr) {
    console.warn("[hf-runner] HF Space MP4 upload skipped:", hfErr);
  }

  const updatedMeta: SlotMeta = {
    ...meta,
    characterEngine: nextEngine,
    cinemaStyle: nextCinema,
    fps,
    totalDurationSec: res.totalDurationSec,
    hasAudio,
    voiceProvider: res.voiceProvider || meta.voiceProvider,
    streamUrl,
    status: "awaiting_approval",
    revision: nextRev,
    mp4SizeBytes: res.mp4SizeBytes,
    renderMs: res.timings.renderMs,
    lintPassed: res.lintPassed,
    checkPassed: res.checkPassed,
    tiktokPublished: false,
    tiktokError: undefined,
    updatedAt: Date.now(),
    chatHistory: [
      ...meta.chatHistory,
      { role: "user", text: instruction, createdAt: Date.now() - 1 },
      {
        role: "assistant",
        text: `✅ Готова е версия v${nextRev} (${res.totalDurationSec}s${hasAudio ? ", 🔊 БГ глас" : ""}, TikTok Safe Zone ✓, ${(res.timings.renderMs / 1000).toFixed(1)}s рендер). Провери с „📱 TikTok Рамка“ и натисни „Одобри и качи“!`,
        createdAt: Date.now(),
        revision: nextRev,
      },
    ],
  };

  await fsp.writeFile(metaFile, JSON.stringify(updatedMeta, null, 2), "utf-8");
  const proCoverPath = path.join(tmpDir, "pro_cover.jpg");
  try {
    const cov = await generateProCoverForSlot({
      slotId,
      title: updatedMeta.title,
      scriptText: updatedMeta.scriptText,
      caption: updatedMeta.caption,
      mode: updatedMeta.mode,
      outPath: proCoverPath,
    });
    console.log(`🖼️ Generated PRO cover for ${tag} v${nextRev}: "${cov.headline}" (${Math.round(cov.sizeBytes / 1024)} KB)`);
  } catch (covErr: any) {
    console.warn(`[hf-runner] PRO cover generation warning for ${tag}:`, covErr?.message || covErr);
  }

  const updatedRelease = await upsertReleaseWithMeta(updatedMeta);
  await replaceReleaseAsset(updatedRelease, "video.mp4", mp4Path, "video/mp4");
  await replaceReleaseAsset(updatedRelease, "thumb.jpg", thumbPath, "image/jpeg");
  if (fs.existsSync(proCoverPath)) {
    await replaceReleaseAsset(updatedRelease, "pro_cover.jpg", proCoverPath, "image/jpeg");
  }
  if (fs.existsSync(sheetPath)) {
    await replaceReleaseAsset(updatedRelease, "sheet.png", sheetPath, "image/png");
  }
  if (hasAudio && res.audioMp3Path) {
    await replaceReleaseAsset(updatedRelease, "narration.mp3", res.audioMp3Path, "audio/mpeg");
  }
  await replaceReleaseAsset(updatedRelease, "index.html", res.htmlPath, "text/html");
  await replaceReleaseAsset(updatedRelease, "meta.json", metaFile, "application/json");
  console.log(`✅ Updated slot ${tag} to v${nextRev} (audio=${hasAudio}, proCover=${fs.existsSync(proCoverPath)})!`);
}

async function handleApproveUpload() {
  const slotId = (process.env.INPUT_SLOT_ID || "").replace(/^hf-slot-/, "").trim();
  const postMode = (process.env.INPUT_POST_MODE || "DIRECT_POST").trim();
  if (!slotId) throw new Error("Missing INPUT_SLOT_ID");
  const tag = `hf-slot-${slotId}`;
  const release = await getReleaseByTag(tag);
  if (!release) throw new Error(`Slot release ${tag} not found.`);

  const tmpDir = path.join(os.tmpdir(), `hf_upload_${slotId}_${Date.now()}`);
  await fsp.mkdir(tmpDir, { recursive: true });
  const metaFile = path.join(tmpDir, "meta.json");
  const mp4File = path.join(tmpDir, "video.mp4");
  const proCoverFile = path.join(tmpDir, "pro_cover.jpg");
  const okMeta = await downloadReleaseAsset(release, "meta.json", metaFile);
  const okMp4 = await downloadReleaseAsset(release, "video.mp4", mp4File);
  if (!okMeta || !okMp4) throw new Error(`Missing video.mp4 or meta.json in ${tag}`);

  const meta: SlotMeta = JSON.parse(await fsp.readFile(metaFile, "utf-8"));
  const description = meta.caption || `${meta.title} #ислям #напомняне`;

  // Ensure a 1080x1920 PRO editorial TikTok cover exists before publishing!
  let hasProCover = await downloadReleaseAsset(release, "pro_cover.jpg", proCoverFile);
  let generatedNewCover = false;
  if (!hasProCover || (await fsp.stat(proCoverFile).then((s) => s.size).catch(() => 0)) < 5000) {
    try {
      const cov = await generateProCoverForSlot({
        slotId,
        title: meta.title,
        scriptText: meta.scriptText,
        caption: meta.caption,
        mode: meta.mode,
        outPath: proCoverFile,
      });
      hasProCover = cov.sizeBytes > 5000;
      generatedNewCover = hasProCover;
      console.log(`🖼️ Generated on-the-spot PRO cover for ${tag}: "${cov.headline}" (${Math.round(cov.sizeBytes / 1024)} KB)`);
    } catch (covErr: any) {
      console.warn(`[hf-runner] PRO cover generation warning for ${tag}:`, covErr?.message || covErr);
      hasProCover = false;
    }
  }

  console.log(`🚀 Publishing approved slot ${tag} ("${meta.title}") to TikTok (mode=${postMode}, proCover=${hasProCover})...`);

  let published = false;
  let errorMsg = "";

  // 1. Try local FastAPI Playwright TikTok Uploader daemon on 127.0.0.1:8787
  //    (hydrates cookies via POST /api/cookies, then uploads via POST /api/upload-tiktok with PRO cover!)
  try {
    const res = await uploadToLocalTikTokDaemon({
      videoPath: mp4File,
      coverPath: hasProCover ? proCoverFile : undefined,
      description,
      postMode,
      headless: true,
    });
    if (res.published) {
      published = true;
    } else {
      errorMsg = res.error || "Неуспешно качване през TikTok Playwright сървъра";
    }
  } catch (err: any) {
    errorMsg = err?.message || String(err);
  }

  // 2. Fallback: Upload-Post API if configured
  if (!published && (process.env.UPLOAD_POST_API_KEY || "").trim()) {
    try {
      const { publishVideoViaUploadPostDirect } = await import("../src/lib/autopilot.functions");
      const up2 = await publishVideoViaUploadPostDirect({
        jobId: tag,
        mp4FilePath: mp4File,
        coverImagePath: hasProCover ? proCoverFile : undefined,
        title: String(meta.title || "Напомняне"),
        caption: description,
        platforms: ["tiktok"],
      });
      if (up2?.published) {
        published = true;
        errorMsg = "";
      } else if (up2?.error) {
        errorMsg = errorMsg ? `${errorMsg} | Upload-Post: ${up2.error}` : up2.error;
      }
    } catch (err: any) {
      const fbErr = err?.message || String(err);
      errorMsg = errorMsg ? `${errorMsg} | Upload-Post: ${fbErr}` : fbErr;
    }
  }

  const updatedMeta: SlotMeta = {
    ...meta,
    status: published ? "published" : "awaiting_approval",
    tiktokPublished: published,
    tiktokPostMode: postMode,
    tiktokError: published ? undefined : errorMsg || "Неуспешно качване в TikTok (проверете TIKTOK_COOKIES_TXT)",
    updatedAt: Date.now(),
    chatHistory: [
      ...meta.chatHistory,
      {
        role: "assistant",
        text: published
          ? `🚀 Одобрено и качено успешно в TikTok (${postMode}${hasProCover ? " • 🖼️ с PRO корица" : ""})!`
          : `⚠️ Грешка при качване в TikTok: ${errorMsg || "Проверете TIKTOK_COOKIES_TXT"}`,
        createdAt: Date.now(),
      },
    ],
  };

  await fsp.writeFile(metaFile, JSON.stringify(updatedMeta, null, 2), "utf-8");
  const updatedRelease = await upsertReleaseWithMeta(updatedMeta);
  if (generatedNewCover && fs.existsSync(proCoverFile)) {
    await replaceReleaseAsset(updatedRelease, "pro_cover.jpg", proCoverFile, "image/jpeg");
  }
  await replaceReleaseAsset(updatedRelease, "meta.json", metaFile, "application/json");

  if (!published) {
    throw new Error(`TikTok publish failed: ${updatedMeta.tiktokError}`);
  }
  console.log(`✅ Approved slot ${tag} published to TikTok (proCover=${hasProCover})!`);
}

async function main() {
  resetGeminiUsageSummary();
  const action = (process.env.INPUT_ACTION || "create").trim();
  try {
    if (action === "create") {
      await handleCreate();
    } else if (action === "revise") {
      await handleRevise();
    } else if (action === "approve_upload") {
      await handleApproveUpload();
    } else {
      throw new Error(`Unknown INPUT_ACTION: ${action}`);
    }
  } finally {
    console.log(formatGeminiUsageSummaryBg());
  }
}

main().catch((err) => {
  console.error("❌ HyperFrames GitHub runner failed:", err);
  process.exit(1);
});
