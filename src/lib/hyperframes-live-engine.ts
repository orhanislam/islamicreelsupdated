/**
 * Live HyperFrames AI Animation Engine (HTML + CSS + SVG + GSAP -> Deterministic 1080x1920 MP4)
 *
 * Supports THREE character modes (default: "sabr_ik_canvas" — Variant B):
 *   1. `"sabr_ik_canvas"` (Variant B — DEFAULT): Embeds the full 641-action Sabr 2D IK Rig
 *      (`sabr-2d-stickman-rig.ts` bundled to `sabr-rig-browser.js`) on a synchronized
 *      transparent 1080x1920 <canvas> layer driven frame-accurately by HyperFrames' GSAP timeline!
 *   2. `"svg_rig"` (Variant A): Uses a locked, 100% Salafi Halal faceless articulated SVG
 *      silhouette rig animated live with GSAP transforms directly inside the HTML/SVG scene.
 *   3. `"none"`: Pure inanimate sacred architecture, geometry, lighting & typography.
 *
 * Also supports stateful, iterative AI Chat Editing (`editHyperFramesLiveVideo`) so the user can
 * write natural Bulgarian instructions at any time to change scenes, hero actions, colors, fonts,
 * timing, or switch between Variant A and Variant B on the spot.
 *
 * Browser-safe module: uses ONLY dynamic Node imports inside server functions so TanStack Start / Vite
 * client bundles never pull in Node built-ins or HyperFrames CLI packages.
 */

import { geminiChat, type ChatMessage } from "./gemini";
import {
  inspectSalafiCodeAndTextDeterministically,
  type SalafiBeatViolation,
  type SalafiInspectionMode,
} from "./salafi-halal-live-inspector";

export type HyperFramesCharacterEngine = "sabr_ik_canvas" | "svg_rig" | "none";
export type HyperFramesCinemaStyle = "standard_2d" | "cinema_2_5d";

export interface HyperFramesLiveBeat {
  text: string;
  startSec: number;
  durationSec: number;
  visualDirection?: string;
  /** Optional explicit override; if omitted, sacred beats (Quran/Prophet/Angels) auto-lock to false. */
  allowCharacter?: boolean;
  /** Optional suggested Sabr 2D IK action id (for Variant B) or gesture description (for Variant A). */
  suggestedAction?: string;
}

export interface HyperFramesLiveRequest {
  title: string;
  scriptText: string;
  beats?: HyperFramesLiveBeat[];
  mode?: SalafiInspectionMode;
  /** Character engine mode. Defaults to `"sabr_ik_canvas"` (Variant B — 641 IK actions). */
  characterEngine?: HyperFramesCharacterEngine;
  /** Visual depth style: `"standard_2d"` or `"cinema_2_5d"` (4-plane CSS 3D parallax camera + tilted marble floor + DoF bokeh). */
  cinemaStyle?: HyperFramesCinemaStyle;
  totalDurationSec?: number;
  /** Frame rate (defaults to 60 fps). */
  fps?: 30 | 60;
  quality?: "draft" | "looks" | "standard" | "high" | "delivery";
  watermark?: string;
  maxRepairRounds?: number;
  /** Enable automatic Bulgarian studio voiceover & exact beat-to-speech sync. Defaults to true. */
  voiceEnabled?: boolean;
  /** Gemini TTS prebuilt voice name (default: "Charon"). */
  voiceName?: string;
  outputMp4Path: string;
  workDir?: string;
  extractContactSheetPath?: string;
  model?: string;
}

export interface HyperFramesChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface HyperFramesLiveEditRequest {
  /** Existing HyperFrames HTML to modify on the spot. */
  currentHtml: string;
  /** Natural Bulgarian (or English) instruction from the user, e.g. "смени действието на дуа и направи небето изумрудено". */
  instruction: string;
  /** Optional previous chat turns so the AI remembers prior requests. */
  chatHistory?: HyperFramesChatMessage[];
  scriptText?: string;
  mode?: SalafiInspectionMode;
  /** Can switch characterEngine on the fly during a chat edit! */
  characterEngine?: HyperFramesCharacterEngine;
  /** Can switch between `"standard_2d"` and `"cinema_2_5d"` during a chat edit! */
  cinemaStyle?: HyperFramesCinemaStyle;
  totalDurationSec?: number;
  fps?: 30 | 60;
  quality?: "draft" | "looks" | "standard" | "high" | "delivery";
  watermark?: string;
  maxRepairRounds?: number;
  /** Optional existing narration.mp3 path to preserve voiceover during visual edits. */
  existingAudioPath?: string;
  /** Enable Bulgarian voiceover if existingAudioPath is missing. Defaults to true. */
  voiceEnabled?: boolean;
  voiceName?: string;
  outputMp4Path: string;
  workDir?: string;
  extractContactSheetPath?: string;
  model?: string;
}

export interface HyperFramesLiveResult {
  ok: boolean;
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  cinemaStyle?: HyperFramesCinemaStyle;
  workDir: string;
  htmlPath: string;
  html: string;
  mp4Path: string;
  mp4SizeBytes: number;
  audioMp3Path?: string;
  voiceProvider?: string;
  syncedBeats?: HyperFramesLiveBeat[];
  contactSheetPath?: string;
  totalDurationSec: number;
  fps: number;
  repairRoundsUsed: number;
  salafiViolationsFixed: number;
  lintPassed: boolean;
  checkPassed: boolean;
  timings: {
    ttsMs?: number;
    llmMs: number;
    lintCheckMs: number;
    renderMs: number;
    totalMs: number;
  };
  logs: string[];
  error?: string;
}

const SACRED_BEAT_NO_ACTOR_RE =
  /(коран|(?<!\p{L})сура(?:та)?(?!\p{L})|(?<!\p{L})аят(?:а|ът)?(?!\p{L})|пророк|пратеник|мухаммед|мухаммад|ибрахим|муса|иса|юсуф|нух|адам|ﷺ|с\.а\.с\.|саллаллаху|ангел|джибрил|микаил|мелек|сподвижни|радияллаху|арш|тронът\s+на\s+аллах|\[КОРАН_ИНТРО\])/iu;

/**
 * Returns true if the Bulgarian spoken beat references Quran quotes, Prophets, Angels, Sahabah,
 * or Allah's Essence/Throne — requiring 100% pure inanimate visuals (zero human silhouettes).
 */
export function isBeatSacredLocked(beatText: string): boolean {
  return SACRED_BEAT_NO_ACTOR_RE.test(beatText || "");
}

const EXPLICIT_NO_CHARACTER_RE =
  /(?:(?:без|махни|премахни|махай|никакъв|никакви|без\s+никакъв)\s+(?:геро\p{L}*|човек\p{L}*|персонаж\p{L}*|стикмен\p{L}*|актьор\p{L}*)|(?:bez|mahni|premahni|mahai|nikakuv|nikakvi)\s+(?:gero\w*|chovek\w*|personaj\w*|stickman\w*|stikmen\w*)|\b(?:no|without|remove)\s+(?:character|hero|human|actor|stickman)\b|само\s+символ\p{L}*|samo\s+simvol\w*|чиста\s+символик\p{L}*|chista\s+simvolik\w*|само\s+архитектур\p{L}*|samo\s+arhitektur\w*|\bcharacterEngine\s*[:=]\s*["']?none["']?\b|\bnone\b)/iu;

const EXPLICIT_SVG_RIG_RE =
  /(?:вариант\s*[aа](?!\p{L})|\bvariant\s*a\b|svg\s*(?:геро\p{L}*|gero\w*|rig)|svg_rig|векторен\s+геро\p{L}*)/iu;

const EXPLICIT_SABR_IK_CHARACTER_RE =
  /(?:вариант\s*[bб2](?!\p{L})|\bvariant\s*[b2]\b|sabr\s*ik|sabr_ik_canvas|2d\s*ik|(?<!\p{L})(?:геро[йяи]|героят|героите|персонаж\p{L}*|стикмен\p{L}*)(?!\p{L})|\b(?:geroi|geroy|geroya|geroq|geroqt|geroite|personaj|personaji|character|characters|hero|heroes|stickman|stikmen)\b|(?:(?:с|със|има|добави|сложи|слагай|покажи|върни|включи|искам[^,.!?]{0,28}|s|sus|ima|dobavi|sloji|slagai|pokaji|vurni|vkluchi|iskam[^,.!?]{0,28})\s+(?:човек\p{L}*|chovek\w*|мъж\p{L}*|muj\w*|актьор\p{L}*)))/iu;

const SACRED_CLAUSE_NO_HERO_RE =
  /(?:(?:в|на|при|за|само\s+в|освен\s+в)\s+(?:свещени(?:те)?|коран\p{L}*|аят\p{L}*|хадис\p{L}*)\s+(?:сцени\p{L}*|кадр\p{L}*|момент\p{L}*)[^,.!?()]{0,28}(?:без\s+геро\p{L}*|bez\s+gero\w*)|(?:без\s+геро\p{L}*|bez\s+gero\w*)\s+(?:в|на|при|само\s+в)\s+(?:свещени(?:те)?|коран\p{L}*|аят\p{L}*|хадис\p{L}*))/giu;

/**
 * Detects whether a user prompt or chat revision instruction (Bulgarian Cyrillic, Latin/Shlyokavitsa,
 * or English) explicitly requests adding/switching/removing a character. Returns `null` if the text
 * makes no explicit mention of a character engine.
 */
export function hasExplicitCharacterRequest(text: string): HyperFramesCharacterEngine | null {
  const cleaned = (text || "").trim();
  if (!cleaned) return null;
  const withoutSacredNoHero = cleaned.replace(SACRED_CLAUSE_NO_HERO_RE, " ");
  if (EXPLICIT_NO_CHARACTER_RE.test(withoutSacredNoHero)) return "none";
  if (EXPLICIT_SVG_RIG_RE.test(cleaned)) return "svg_rig";
  if (EXPLICIT_SABR_IK_CHARACTER_RE.test(cleaned)) return "sabr_ik_canvas";
  return null;
}

/**
 * Resolves the target character engine from user text, falling back to `fallback` when no explicit
 * character preference was expressed in the text.
 */
export function detectCharacterEngineFromText(
  text: string,
  fallback: HyperFramesCharacterEngine,
): HyperFramesCharacterEngine {
  return hasExplicitCharacterRequest(text) ?? fallback;
}

/**
 * Splits a Bulgarian script into balanced 3–4 second visual beats when explicit timings are not provided.
 */
export function splitScriptIntoHyperFramesBeats(
  scriptText: string,
  totalDurationSec = 10,
): HyperFramesLiveBeat[] {
  const cleaned = scriptText.replace(/\s+/g, " ").trim();
  const rawParts = cleaned
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const parts =
    rawParts.length >= 2
      ? rawParts
      : cleaned
          .split(/[,;—–]\s+/)
          .map((s) => s.trim())
          .filter(Boolean);

  const finalParts = parts.length > 0 ? parts : [cleaned || "Търпението е светлина за сърцето."];
  const wordCounts = finalParts.map((p) => Math.max(2, p.split(/\s+/).length));
  const totalWords = wordCounts.reduce((a, b) => a + b, 0);

  let cursor = 0;
  return finalParts.map((text, idx) => {
    const isLast = idx === finalParts.length - 1;
    const rawDur = (wordCounts[idx] / totalWords) * totalDurationSec;
    const durationSec = isLast
      ? Number(Math.max(1.5, totalDurationSec - cursor).toFixed(2))
      : Number(Math.max(1.8, rawDur).toFixed(2));
    const startSec = Number(cursor.toFixed(2));
    cursor = Number((cursor + durationSec).toFixed(2));
    return {
      text,
      startSec,
      durationSec,
      allowCharacter: !isBeatSacredLocked(text),
    };
  });
}

/**
 * Post-processes generated HyperFrames HTML to prevent two real render defects:
 * 1. Replaces U+FDFA (`ﷺ`) in HTML with `(с.а.с.)` because Montserrat TTF lacks the Arabic ligature and renders a `□` tofu box.
 * 2. Ensures any GSAP `fromTo(..., { autoAlpha: 1 }, { autoAlpha: 0 ... })` exit tween sets `immediateRender: false`
 *    so HyperFrames frame-seeking never produces blank black frames or flickers at t=0 / scene boundaries.
 */
export function sanitizeRenderedHyperFramesHtml(html: string): string {
  let out = html
    // Prevent Montserrat tofu box (□) for U+FDFA ligature
    .replace(/\(\s*ﷺ\s*\)/g, "(с.а.с.)")
    .replace(/ﷺ/g, "(с.а.с.)")
    .replace(/\(\s*\(с\.а\.с\.\)\s*\)/g, "(с.а.с.)");

  // Guard GSAP fade-out fromTo(..., { autoAlpha: 1 }, { autoAlpha: 0, ... }) without immediateRender: false
  out = out.replace(
    /(\.fromTo\s*\([^;]*?\{\s*(?:autoAlpha|opacity)\s*:\s*1\s*\}\s*,\s*\{)([^}]*?(?:autoAlpha|opacity)\s*:\s*0[^}]*)(\})/g,
    (full, prefix: string, toVars: string, suffix: string) => {
      if (/immediateRender/i.test(toVars)) return full;
      return `${prefix}${toVars.trim().replace(/,\s*$/, "")}, immediateRender: false ${suffix}`;
    },
  );

  return out;
}

/**
 * Extracts raw HTML from an LLM response (stripping markdown fences if present) and applies deterministic render fixes.
 */
export function extractHtmlFromLlmOutput(raw: string): string {
  const fenced = raw.match(/```(?:html)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : raw).trim();
  const docStart = candidate.search(/<!doctype\s+html|<html/i);
  const extracted = docStart >= 0 ? candidate.slice(docStart).trim() : candidate;
  return sanitizeRenderedHyperFramesHtml(extracted);
}

/**
 * Extracts non-visual HTML caption/subtitle prose outside `<svg>`, `<script>`, and `<style>` blocks,
 * and builds a visual-code-only view of the HTML so legitimate Bulgarian Da'wah captions (e.g. Sahih
 * hadith references to birds/smiles) or negative comments (`<!-- no birds -->`) never false-positive
 * as drawn animals/faces, while ALL SVG/CSS/JS visual code, tag attributes, and forbidden emojis remain
 * 100% strictly audited.
 */
function splitHyperFramesHtmlForSalafiAudit(html: string, scriptText: string): {
  visualCode: string;
  visibleCaptionText: string;
} {
  const captionChunks: string[] = [];
  const placeholders: string[] = [];

  // 1. Protect <svg>, <script>, and <style> blocks while stripping comments inside them
  const withoutProtected = html.replace(
    /<(svg|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (block, tagName: string) => {
      const lowerTag = String(tagName || "").toLowerCase();
      let cleanedBlock = block;
      if (lowerTag === "script" || lowerTag === "style") {
        // Strip CSS/JS comments (never draw pixels; prevents "// no birds or eyes" false positives)
        cleanedBlock = cleanedBlock
          .replace(/\/\*[\s\S]*?\*\//g, " ")
          .replace(/(^|[^:\\])\/\/[^\n]*/g, "$1 ");
      } else if (lowerTag === "svg") {
        cleanedBlock = cleanedBlock.replace(/<!--[\s\S]*?-->/g, " ");
      }
      // Inside <script>, neutralize ONLY Bulgarian Cyrillic words that appear verbatim in the approved scriptText
      // (e.g. JS subtitle arrays syncing beat captions), while keeping all English identifiers & non-script tokens audited.
      if (lowerTag === "script" && scriptText.trim().length > 0) {
        const approvedCyrillicWords = new Set(
          (scriptText.toLowerCase().match(/\p{Script=Cyrillic}{3,}/gu) || []).filter(Boolean),
        );
        if (approvedCyrillicWords.size > 0) {
          cleanedBlock = cleanedBlock.replace(/\p{Script=Cyrillic}{3,}/gu, (word) =>
            approvedCyrillicWords.has(word.toLowerCase()) ? " " : word,
          );
        }
      }
      const idx = placeholders.push(cleanedBlock) - 1;
      return `__HF_PROTECTED_BLOCK_${idx}__`;
    },
  );

  // 2. Strip HTML comments outside protected blocks, then extract plain prose text nodes
  //    while keeping ALL tags, attributes, and __HF_PROTECTED_BLOCK_N__ placeholders intact!
  const visualMarkupOnly = withoutProtected
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/>([^<]+)</g, (_m, textNode: string) => {
      const keptPlaceholders: string[] = [];
      const proseOnly = textNode
        .replace(/__HF_PROTECTED_BLOCK_\d+__/g, (ph) => {
          keptPlaceholders.push(ph);
          return " ";
        })
        .trim();
      if (proseOnly) {
        captionChunks.push(proseOnly);
      }
      return `>${keptPlaceholders.join(" ")}<`;
    });

  // 3. Restore protected <svg>, <script>, and <style> blocks
  const restoredVisualCode = visualMarkupOnly.replace(
    /__HF_PROTECTED_BLOCK_(\d+)__/g,
    (_m, idxStr: string) => placeholders[Number(idxStr)] || "",
  );

  // 4. Normalize benign CSS/SVG/rig tokens that contain substrings like "face" or "portrait"
  const visualCode = restoredVisualCode
    .replace(/@font-face\b/gi, "@font_rule")
    .replace(/\bbackface-visibility\b/gi, "back_vis")
    .replace(/\borientation\s*:\s*portrait\b/gi, "orientation: vertical")
    .replace(/\bfaceless\b/gi, "blank_head");

  return {
    visualCode,
    visibleCaptionText: captionChunks.join(" "),
  };
}

const FORBIDDEN_ANIMATE_EMOJI_RE =
  /[\u{1F400}-\u{1F43F}\u{1F54A}\u{1F980}-\u{1F9AE}\u{1FAB0}-\u{1FAB3}\u{1F440}\u{1F441}\u{1F442}\u{1F443}\u{1F444}]/u;

/**
 * Validates both Salafi Halal compliance and the HyperFrames structural contract deterministically.
 */
export function validateHyperFramesHtml(params: {
  html: string;
  mode: SalafiInspectionMode;
  characterEngine?: HyperFramesCharacterEngine;
  cinemaStyle?: HyperFramesCinemaStyle;
  scriptText: string;
}): {
  salafiViolations: SalafiBeatViolation[];
  structuralErrors: string[];
} {
  const {
    html,
    mode,
    scriptText,
    characterEngine = "sabr_ik_canvas",
    cinemaStyle = "standard_2d",
  } = params;

  const { visualCode, visibleCaptionText } = splitHyperFramesHtmlForSalafiAudit(html, scriptText);

  const salafiViolations = inspectSalafiCodeAndTextDeterministically({
    mode,
    beatIndex: 0,
    code: visualCode,
    spokenText: scriptText,
    badgeOrCaptionText: visibleCaptionText,
    allowActor: characterEngine !== "none",
  });

  if (FORBIDDEN_ANIMATE_EMOJI_RE.test(html)) {
    salafiViolations.push({
      beatIndex: 0,
      haramCategory: "animate_animal_or_bird",
      isHaram: true,
      source: "code_firewall",
      violationBg: "Засечено е забранено емоджи на животно, птица или лицеви черти.",
      fixInstructionEn:
        "Remove ALL animal, bird, insect, eye, ear, nose, or mouth emojis from HTML and captions. Use only clean text or inanimate geometric/crescent/lantern motifs.",
    });
  }

  const structuralErrors: string[] = [];

  if (!/data-composition-id\s*=\s*["']main["']/i.test(html)) {
    structuralErrors.push('Missing root attribute data-composition-id="main".');
  }
  if (!/data-width\s*=\s*["']1080["']/i.test(html) || !/data-height\s*=\s*["']1920["']/i.test(html)) {
    structuralErrors.push('Root composition must declare data-width="1080" and data-height="1920".');
  }
  if (!/data-duration\s*=\s*["'][0-9.]+["']/i.test(html)) {
    structuralErrors.push('Root composition must declare numeric data-duration="...".');
  }
  if (!/window\.__timelines/i.test(html)) {
    structuralErrors.push("Missing window.__timelines registration for HyperFrames seekable timeline.");
  }
  if (!/gsap\.timeline\s*\(\s*\{\s*paused\s*:\s*true/i.test(html)) {
    structuralErrors.push("GSAP root timeline must be created with gsap.timeline({ paused: true }).");
  }
  if (/<(?:script|img|video|audio|link)[^>]+https?:\/\//i.test(html)) {
    structuralErrors.push("Do not load external scripts/images/media from remote URLs; use local scripts and inline SVG/CSS only.");
  }
  if (/\btl\.from\s*\(/i.test(html) || /\bmainTl\.from\s*\(/i.test(html)) {
    structuralErrors.push("Use .fromTo(...) or .to(...) instead of .from(...) so HyperFrames seeking never drifts.");
  }
  if (!/\.\/gsap\.min\.js/i.test(html)) {
    structuralErrors.push('Must load local GSAP via <script src="./gsap.min.js"></script>.');
  }

  if (cinemaStyle === "cinema_2_5d") {
    if (!/\.\/diorama-25d-browser\.js/i.test(html)) {
      structuralErrors.push('2.5D Diorama mode ("cinema_2_5d") must load <script src="./diorama-25d-browser.js"></script>.');
    }
    if (!/window\.Diorama25D|Diorama25D\./i.test(html)) {
      structuralErrors.push('2.5D Diorama mode ("cinema_2_5d") must render low-poly 2.5D isometric scenes using window.Diorama25D inside the GSAP timeline onUpdate callback.');
    }
    if (!/<canvas\b/i.test(html)) {
      structuralErrors.push('2.5D Diorama mode ("cinema_2_5d") must include a 1080x1920 <canvas id="diorama-25d-canvas"> layer.');
    }
  } else if (/<svg[\s\S]*?<\/svg>/i.test(html) === false) {
    structuralErrors.push("Composition must include rich custom inline <svg> artwork (not text-only slides).");
  }

  if (mode === "commercial_ad") {
    if (!/<img\b[^>]+src\s*=\s*["']\.\/products\/[^"']+\.(?:jpg|jpeg|png|webp)["']/i.test(html)) {
      structuralErrors.push(
        'Nur Pazar commercial_ad MUST showcase real local product photos (e.g. <img src="./products/choco-musk.jpg">, ./products/musk-al-madinah.jpg, ./products/rug-real-main.jpg, ./products/rug-real-backing.jpg) inside animated showcase cards so buyers see the actual product!',
      );
    }
  }

  if (characterEngine === "sabr_ik_canvas") {
    if (!/\.\/sabr-rig-browser\.js/i.test(html)) {
      structuralErrors.push('Variant B ("sabr_ik_canvas") must load <script src="./sabr-rig-browser.js"></script>.');
    }
    if (!/window\.SabrRig\.drawSabr2DStickman|SabrRig\.drawSabr2DStickman/i.test(html)) {
      structuralErrors.push('Variant B ("sabr_ik_canvas") must render the character via window.SabrRig.drawSabr2DStickman(...) inside the GSAP timeline onUpdate callback.');
    }
    if (!/<canvas\b/i.test(html)) {
      structuralErrors.push('Variant B ("sabr_ik_canvas") must include a transparent 1080x1920 <canvas> layer for the Sabr 2D IK character.');
    }
    if (cinemaStyle === "cinema_2_5d" && !/id\s*=\s*["']sabr-actor-canvas["']/i.test(html)) {
      structuralErrors.push('When combining 2.5D Diorama ("cinema_2_5d") with Variant B ("sabr_ik_canvas"), include a dedicated transparent <canvas id="sabr-actor-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;z-index:20;"></canvas> above #diorama-25d-canvas so the character renders cleanly over the 2.5D world without clearing the diorama.');
    }
    if (!/\baction\s*:\s*['"][a-z0-9_]+['"]/i.test(html)) {
      structuralErrors.push('Variant B ("sabr_ik_canvas") must schedule at least one real Sabr 2D IK action string (e.g. action: "dua_raised", "lantern_walk", "gaze_horizon_contemplate") on non-sacred scenes — do not leave all actions null/empty.');
    }
  } else if (characterEngine === "svg_rig") {
    if (!/data-sabr-svg-rig|id=["'][^"']*hero[^"']*["']/i.test(html)) {
      structuralErrors.push('Variant A ("svg_rig") must include the locked faceless articulated SVG hero rig (<g data-sabr-svg-rig="true">).');
    }
  }

  if (mode === "dawah") {
    if (/(?:human_face|eyeball|pupil|smiling_mouth|silhouette_woman|flying_bird)/i.test(html)) {
      salafiViolations.push({
        beatIndex: 0,
        haramCategory: "facial_or_anatomical_taswir",
        isHaram: true,
        source: "code_firewall",
        violationBg: "Открити са забранени човешки/животински елементи в HTML/SVG кода.",
        fixInstructionEn:
          "Remove ALL facial features (eyes, eyebrows, nose, mouth, ears, fingers) and ALL animals/birds. Characters must remain 100% smooth blank-headed male silhouettes only.",
      });
    }
  }

  // Deterministic TikTok 9:16 Safe Zone guardrails:
  // 1) Catch caption/eyebrow/headline CSS blocks placed inside TikTok's top Search bar danger zone (y < 275px)
  const cssCaptionTopRe =
    /\.(?:caption|headline|eyebrow|text-box|text-wrap|title-box|quote-box|subtitles?)[^{]*\{[^}]*?\btop\s*:\s*(\d{1,3})px/gi;
  let mCap: RegExpExecArray | null;
  while ((mCap = cssCaptionTopRe.exec(html)) !== null) {
    const topPx = Number(mCap[1]);
    if (Number.isFinite(topPx) && topPx < 275) {
      structuralErrors.push(
        `TikTok Top Safe Zone violation: caption/eyebrow CSS sets top:${topPx}px (< 275px), which gets hidden behind TikTok's top Search bar & header! Move ALL caption/eyebrow containers to top >= 295px.`,
      );
      break;
    }
  }

  // 2) Catch watermark placed inside TikTok's bottom UI overlay (y > 1475px or bottom < 430px)
  const cssWmTopRe = /\.watermark[^{]*\{[^}]*?\btop\s*:\s*(\d{3,4})px/i;
  const mWmTop = html.match(cssWmTopRe);
  if (mWmTop && Number(mWmTop[1]) > 1475) {
    structuralErrors.push(
      `TikTok Bottom Safe Zone violation: .watermark sets top:${mWmTop[1]}px (> 1475px), which is covered by TikTok's bottom caption & nav bar! Move .watermark to top: 1430px.`,
    );
  }
  const cssWmBotRe = /\.watermark[^{]*\{[^}]*?\bbottom\s*:\s*(\d{1,3})px/i;
  const mWmBot = html.match(cssWmBotRe);
  if (mWmBot && Number(mWmBot[1]) < 430) {
    structuralErrors.push(
      `TikTok Bottom Safe Zone violation: .watermark sets bottom:${mWmBot[1]}px (< 430px), which is covered by TikTok's bottom caption & nav bar! Place .watermark at top: 1430px (or bottom >= 455px).`,
    );
  }

  // 3) Catch Sabr IK hero floorY placed too low into TikTok bottom caption zone (> 1410px)
  const floorYMatches = html.matchAll(/\bfloorY\s*:\s*(\d{3,4})/g);
  for (const fm of floorYMatches) {
    const fy = Number(fm[1]);
    if (Number.isFinite(fy) && fy > 1410) {
      structuralErrors.push(
        `TikTok Bottom Safe Zone violation: hero floorY:${fy} (> 1410px) sits too close to TikTok's bottom caption overlay. Use floorY <= 1385 (in 2.5D, project feet with window.Diorama25D.projectActor(wx, wy, wz, cam)).`,
      );
      break;
    }
  }

  // 4) Catch giant/oversized Sabr IK hero in 2.5D Diorama mode (at scale 1.0 hero is 340px tall — taller than houses/trees!)
  if (cinemaStyle === "cinema_2_5d" && characterEngine === "sabr_ik_canvas") {
    const actorScalePatterns = [
      /\{[^{}]*(?:\bfloorY\s*:|\baction\s*:\s*['"][a-z0-9_]+['"])[^{}]*\bscale\s*:\s*([0-9]+(?:\.[0-9]+)?)[^{}]*\}/gi,
      /\{[^{}]*\bscale\s*:\s*([0-9]+(?:\.[0-9]+)?)[^{}]*(?:\bfloorY\s*:|\baction\s*:\s*['"][a-z0-9_]+['"])[^{}]*\}/gi,
    ];
    let oversizedScale: number | null = null;
    for (const re of actorScalePatterns) {
      for (const sm of html.matchAll(re)) {
        const sv = Number(sm[1]);
        if (Number.isFinite(sv) && sv > 0.78) {
          oversizedScale = sv;
          break;
        }
      }
      if (oversizedScale !== null) break;
    }
    if (oversizedScale !== null) {
      structuralErrors.push(
        `2.5D World Proportion violation: Sabr IK hero uses oversized scale:${oversizedScale} (> 0.78) in cinema_2_5d mode (at scale 1.0 the hero is 340px tall — taller than 2.5D buildings and trees!). Use world-proportional scale: 0.46..0.64 (best: window.Diorama25D.projectActor(wx, wy, wz, cam, { humanHeightUnits: 128 })) and keep 2.5D arches (h: 210..270) and trees (scale: 1.5..1.85) taller than the hero.`,
      );
    }
  }

  return { salafiViolations, structuralErrors };
}

const CURATED_SABR_IK_ACTIONS_PROMPT_LIST = `
Available Sabr 2D IK Actions (641 total — pick exact IDs that match each beat's meaning!):
- Walking & Journey: "lantern_walk", "walk_storm", "walk_courtyard_brisk", "walk_suitcase", "climb_burden", "shield_wind"
- Worship & Spiritual Reflection: "dua_raised", "stand_humble", "cradle_light", "read_mushaf", "salah_qiyam", "salah_ruku", "salah_sujood", "salah_jalsah", "unroll_prayer_rug", "make_wudu_shadirvan"
- Action, Doors & Light: "open_sanctuary_doors", "light_courtyard_lantern", "tend_lantern_wick", "set_down_burden_relief", "gaze_horizon_contemplate", "turn_from_phone", "sit_bench_wait"
- Charity, Knowledge & Craft: "give_sadaqah_chest", "write_reflection_qalam", "study_celestial_astrolabe", "plant_olive_sapling", "weigh_just_balance", "draw_well_water", "pour_tea_hospitality", "share_dates_iftar", "inspect_compass_qibla", "bind_leather_manuscript"
- Balkan/Heritage Craft (Pass 95-98): "pour_stara_zagora_rose_copper_ibrik", "calibrate_malaga_alcazaba_astrolabe", "inlay_manisa_muradiye_star_tile", "illuminate_manisa_walnut_gold_mushaf", "hoist_elbasan_walnut_sanctuary_qandil", "offer_stara_zagora_rose_halva_sofra"
`;

function buildCharacterEnginePromptBlock(
  characterEngine: HyperFramesCharacterEngine,
  mode: SalafiInspectionMode,
  cinemaStyle: HyperFramesCinemaStyle = "standard_2d",
): string {
  if (characterEngine === "none") {
    return `CHARACTER MODE: NONE (Pure Inanimate Architecture, Sacred Geometry, Light & Objects)
- ZERO human beings or silhouettes anywhere in any scene.`;
  }

  if (characterEngine === "sabr_ik_canvas") {
    const styleNote =
      mode === "dawah"
        ? `style: "cel_outlined" (or "void_glow" for dramatic obsidian night), kufiColor: "gold" | "emerald" | "terracotta", garmentColor: "ivory" | "sand" | "emerald" | "navy", garmentMode: "flowing_thobe"`
        : `style: "cel_outlined", kufiColor: "none", garmentColor: "slate" | "navy" | "ivory", garmentMode: "travel_tunic"`;

    if (cinemaStyle === "cinema_2_5d") {
      return `CHARACTER MODE: VARIANT B — HYBRID SABR 2D IK CANVAS RIG PROPORTIONALLY ANCHORED IN THE 2.5D WORLD (641 PRO ACTIONS!)
You MUST integrate the studio's real 60fps Sabr 2D IK character engine in TRUE ARCHITECTURAL SCALE inside your 2.5D world:
1. Load the local rig bundle in <head> right after diorama-25d-browser.js:
   <script src="./sabr-rig-browser.js"></script>
2. Place ONE shared transparent 1080×1920 <canvas> layer inside #stage (above #diorama-25d-canvas z-index:10, BELOW the top captions z-index:30!):
   <canvas id="sabr-actor-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;z-index:20;"></canvas>
3. **CRITICAL 2.5D WORLD PROPORTION LAW (NEVER MAKE A GIANT HERO!):**
   - At \`scale: 1.0\`, the Sabr 2D IK hero is **340 px tall** (410+ px at \`scale: 1.2\`), which makes him look like a giant towering over houses and trees!
   - In \`cinema_2_5d\`, **NEVER use \`scale > 0.68\`**! ALWAYS keep the hero at **world-proportional \`scale: 0.48 to 0.62\`** (~165–210 px tall — crisp & expressive on TikTok mobile, while arches/buildings stand 1.7×–2.2× taller and trees stand 1.6×–2.1× taller than him!).
   - **LIVE 3D GROUND LOCK (STRONGLY RECOMMENDED)**: Store the current scene's live \`cam\` (from \`D.createCamera(...)\`) and call \`window.Diorama25D.projectActor(wx, wy, wz, cam, { humanHeightUnits: 128 })\` to get exact \`{ x, floorY, scale }\` locked to the 3D stone courtyard/path! That guarantees the hero's feet stand solidly ON the 3D ground and scale smoothly with camera zoom/pan — ZERO floating and ZERO giant mismatch!
4. Keep hero screen placement inside TikTok's safe visual zone: **x between 260..720px** (well left of TikTok's right-side buttons at x >= 900px) and **floorY <= 1385px** (strictly above TikTok's bottom overlay!).
5. Define a scene-actor schedule array in JS matching each timed scene's [start, end] and call \`window.SabrRig.drawSabr2DStickman(ctx, opts)\` inside the GSAP timeline's \`onUpdate\` hook right after rendering the 2.5D world!
   EXACT WORKING PATTERN (deterministic 60fps HyperFrames seeking + 3D world lock!):
   \`\`\`js
   const actorCanvas = document.getElementById('sabr-actor-canvas');
   const actorCtx = actorCanvas.getContext('2d');
   let activeCam = window.Diorama25D.createCamera({ originX: 495, originY: 1285, zoom: 1.35 });
   const ACTOR_SCENES = [
     // World-locked 3D ground coords (wx, wy, wz) OR proportional scale 0.50..0.60:
     { start: 0, end: 3.5, action: 'lantern_walk', wx: -20, wy: 22, wz: 60, humanHeightUnits: 128, facing: 1, style: 'cel_outlined', kufiColor: 'gold', garmentColor: 'ivory', garmentMode: 'flowing_thobe', drawReflection: false },
     { start: 3.5, end: 7.0, action: 'dua_raised', wx: -15, wy: 22, wz: 45, humanHeightUnits: 132, facing: 1, style: 'cel_outlined', kufiColor: 'gold', garmentColor: 'emerald', garmentMode: 'flowing_thobe', drawReflection: false },
     // For sacred-locked scenes (Quran Ayah / Prophet / Angels): OMIT or set action: null!
   ];
   function renderActorsAt(t) {
     actorCtx.clearRect(0, 0, 1080, 1920);
     if (!window.SabrRig || !window.SabrRig.drawSabr2DStickman) return;
     const cur = ACTOR_SCENES.find(s => s.action && t >= s.start && t < s.end);
     if (!cur) return;
     const dur = Math.max(0.1, cur.end - cur.start);
     const localT = t - cur.start;
     const p = Math.max(0, Math.min(1, localT / dur));
     const fadeIn = Math.min(1, localT / 0.25);
     const fadeOut = Math.min(1, (cur.end - t) / 0.25);
     // Project hero feet directly onto the 3D scene's ground plane with world-proportional scale (0.48..0.62)!
     const projected = (window.Diorama25D && window.Diorama25D.projectActor)
       ? window.Diorama25D.projectActor(cur.wx ?? 0, cur.wy ?? 20, cur.wz ?? 50, activeCam, { humanHeightUnits: cur.humanHeightUnits ?? 128 })
       : { x: cur.x ?? 470, floorY: Math.min(1375, cur.floorY ?? 1330), scale: cur.scale ?? 0.54 };
     const effScale = Math.min(0.66, projected.scale);
     actorCtx.save();
     actorCtx.globalAlpha = Math.max(0, Math.min(fadeIn, fadeOut));
     let drawX = projected.x;
     let walkCycle = undefined;
     if (window.SabrRig.isSabrWalkingAction && window.SabrRig.isSabrWalkingAction(cur.action)) {
       const wp = window.SabrRig.computeSabrZeroSlipWalkPlacement({
         baseX: projected.x,
         progress01: p,
         beatDurationSec: dur,
         scale: effScale,
         facing: cur.facing,
         action: cur.action,
         minX: Math.max(220, projected.x - 110),
         maxX: Math.min(720, projected.x + 110),
       });
       drawX = wp.x;
       walkCycle = wp.walkCycle;
     }
     window.SabrRig.drawSabr2DStickman(actorCtx, {
       x: drawX,
       floorY: projected.floorY,
       scale: effScale,
       facing: cur.facing,
       tSec: localT,
       beatProgress01: p,
       style: cur.style,
       action: cur.action,
       kufiColor: cur.kufiColor,
       garmentColor: cur.garmentColor,
       garmentMode: cur.garmentMode,
       voiceEnergy: 0.45 + 0.25 * Math.sin(localT * 5.2),
       walkCycle,
       drawReflection: cur.drawReflection === true,
     });
     actorCtx.restore();
   }
   const tl = gsap.timeline({ paused: true, onUpdate: () => { renderDioramaAt(tl.time()); renderActorsAt(tl.time()); } });
   \`\`\`
6. Style guidelines for Variant B: ${styleNote}.
7. SACRED LOCK (MANDATORY): Whenever a scene has \`allowCharacter: false\` (e.g., Quran Ayah, Prophet ﷺ, Angels, Sahabah), DO NOT include it in ACTOR_SCENES (set \`action: null\`) — show ONLY pure majestic inanimate 2.5D art (Mushaf on rehal, light shafts, architecture, nature)!
${CURATED_SABR_IK_ACTIONS_PROMPT_LIST}`;
    }

    return `CHARACTER MODE: VARIANT B — HYBRID SABR 2D IK CANVAS RIG (641 PRO ACTIONS INSIDE HYPERFRAMES!)
You MUST integrate the studio's real 60fps Sabr 2D IK character engine seamlessly inside your HyperFrames world:
1. Load the local rig bundle in <head> right after gsap.min.js:
   <script src="./sabr-rig-browser.js"></script>
2. Place ONE shared transparent 1080×1920 <canvas> layer inside #stage (above the SVG background scenes, BELOW the top captions!):
   <canvas id="sabr-actor-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;z-index:20;"></canvas>
   Give every scene's caption box z-index: 30 so Bulgarian captions ALWAYS stay crisp on top, and every scene's architectural/geometric SVG z-index: 10 behind the hero!
3. Draw a visible ground/floor horizon line in your SVG architecture at **y = 1380px** (strictly above TikTok's bottom caption/nav danger zone y = 1480..1920px!) so the hero's feet and floor reflection stay 100% visible with ZERO floating!
4. Keep hero horizontal placement centered slightly left-of-center at **x = 470** (within x = 240..760px, well left of TikTok's right-side Like/Comment rail at x >= 900px!), with **scale: 1.05 to 1.15** and **floorY: 1380** (and make background 2D SVG archways/columns tall 650–800px so the hero stands proportionally beneath them).
5. Define a scene-actor schedule array in JS matching each timed scene's [start, end] and call \`window.SabrRig.drawSabr2DStickman(ctx, opts)\` inside the GSAP timeline's \`onUpdate\` hook!
   EXACT WORKING PATTERN (follow this closely so HyperFrames frame-by-frame seeking is 100% deterministic!):
   \`\`\`js
   const actorCanvas = document.getElementById('sabr-actor-canvas');
   const actorCtx = actorCanvas.getContext('2d');
   const ACTOR_SCENES = [
     // For scenes where allowCharacter is true (ALWAYS use floorY: 1380 and x around 470!):
     { start: 0, end: 3.5, action: 'lantern_walk', x: 470, floorY: 1380, scale: 1.12, facing: 1, style: 'cel_outlined', kufiColor: 'gold', garmentColor: 'ivory', garmentMode: 'flowing_thobe', drawReflection: true },
     { start: 3.5, end: 7.0, action: 'dua_raised', x: 470, floorY: 1380, scale: 1.14, facing: 1, style: 'cel_outlined', kufiColor: 'gold', garmentColor: 'emerald', garmentMode: 'flowing_thobe', drawReflection: true },
     // For sacred-locked scenes (Quran Ayah / Prophet / Angels): OMIT or set action: null!
   ];
   function renderActorsAt(t) {
     actorCtx.clearRect(0, 0, 1080, 1920);
     if (!window.SabrRig || !window.SabrRig.drawSabr2DStickman) return;
     const cur = ACTOR_SCENES.find(s => s.action && t >= s.start && t < s.end);
     if (!cur) return;
     const dur = Math.max(0.1, cur.end - cur.start);
     const localT = t - cur.start;
     const p = Math.max(0, Math.min(1, localT / dur));
     // Smooth subtle fade-in/out on scene edges so cuts feel cinematic
     const fadeIn = Math.min(1, localT / 0.25);
     const fadeOut = Math.min(1, (cur.end - t) / 0.25);
     actorCtx.save();
     actorCtx.globalAlpha = Math.max(0, Math.min(fadeIn, fadeOut));
     let drawX = cur.x;
     let walkCycle = undefined;
     if (window.SabrRig.isSabrWalkingAction && window.SabrRig.isSabrWalkingAction(cur.action)) {
       const wp = window.SabrRig.computeSabrZeroSlipWalkPlacement({
         baseX: cur.x,
         progress01: p,
         beatDurationSec: dur,
         scale: cur.scale,
         facing: cur.facing,
         action: cur.action,
       });
       drawX = wp.x;
       walkCycle = wp.walkCycle;
     }
     window.SabrRig.drawSabr2DStickman(actorCtx, {
       x: drawX,
       floorY: cur.floorY,
       scale: cur.scale,
       facing: cur.facing,
       tSec: localT,
       beatProgress01: p,
       style: cur.style,
       action: cur.action,
       kufiColor: cur.kufiColor,
       garmentColor: cur.garmentColor,
       garmentMode: cur.garmentMode,
       voiceEnergy: 0.45 + 0.25 * Math.sin(localT * 5.2),
       walkCycle,
       drawReflection: cur.drawReflection !== false,
     });
     actorCtx.restore();
   }
   const tl = gsap.timeline({ paused: true, onUpdate: () => renderActorsAt(tl.time()) });
   // IMPORTANT: add a full-duration tween on a dummy object { v: 0 } -> { v: 1, duration: TOTAL_SECONDS } at t=0
   // so tl.time() updates smoothly on EVERY frame from 0 to TOTAL_SECONDS!
   \`\`\`
6. Style guidelines for Variant B: ${styleNote}.
7. SACRED LOCK (MANDATORY): Whenever a scene has \`allowCharacter: false\` (e.g., Quran Ayah, Prophet ﷺ, Angels, Sahabah), DO NOT include it in ACTOR_SCENES (set \`action: null\`) — show ONLY pure majestic inanimate SVG art (Mushaf on rehal, light shafts, architecture, geometry)!
${CURATED_SABR_IK_ACTIONS_PROMPT_LIST}`;
  }

  // Variant A: Locked Faceless Articulated SVG+GSAP Rig
  const svgHeightNote =
    cinemaStyle === "cinema_2_5d"
      ? "standing proportionally on the 2.5D terrace at ~180–210px height (NEVER a 350px giant taller than the 2.5D arches/trees!)"
      : "standing solidly on the floor at **x = 470px, y = 1380px** (height ~320px, strictly clear of TikTok's right buttons and bottom caption bar!)";
  return `CHARACTER MODE: VARIANT A — LOCKED SALAFI HALAL ARTICULATED SVG + GSAP HERO RIG
For every scene where \`allowCharacter: true\`, include a crisp, stylized, 100% BLANK-HEADED male silhouette hero built as an articulated inline SVG group \`<g data-sabr-svg-rig="true" class="hero-rig">\` ${svgHeightNote} and animate its articulated parts smoothly with GSAP \`tl.fromTo(...)\` / \`tl.to(...)\`:
- **STRICT ANATOMY LOCK (ZERO TASWIR):**
  • Head MUST be a 100% smooth, blank alabaster/ivory oval/circle (\`<circle cx="0" cy="-300" r="32" fill="url(#heroSkinGrad)" stroke="#0B0E14" stroke-width="5"/>\`) with **ABSOLUTELY ZERO eyes, ZERO eyebrows, ZERO nose, ZERO mouth, ZERO ears, ZERO beard lines, ZERO facial marks**!
  • ${mode === "dawah" ? "Add a clean fitted golden dome Kufi cap on top of the blank head and a modest flowing ivory/emerald thobe silhouette with soft directional rim-light." : "No religious cap/thobe — clean modern smart-casual tunic silhouette."}
  • Separate articulated SVG sub-groups with explicit \`transform-origin\` at joints so GSAP rotates them naturally:
    - \`g.hero-torso\` (gentle breathing sway & subtle forward/back lean)
    - \`g.hero-head\` (gentle contemplative nod/gaze — NO facial elements inside!)
    - \`g.hero-arm-back\` + \`g.hero-forearm-back\` & \`g.hero-arm-front\` + \`g.hero-forearm-front\` (rounded mitten hand caps — ZERO separated fingers! Animate raising hands for Dua, holding a glowing lantern, or natural walking swing!)
    - \`g.hero-leg-back\` & \`g.hero-leg-front\` (rounded shoe caps planted solidly on the ground with a soft elliptical floor shadow beneath)
- **SACRED LOCK (MANDATORY):** On any scene where \`allowCharacter: false\` (Quran Ayah, Prophet ﷺ, Angels, Sahabah), DO NOT draw \`hero-rig\` at all — render ONLY pure inanimate sacred architecture, Mushaf on rehal, light shafts, and geometry!`;
}

function buildCinemaStylePromptBlock(
  cinemaStyle: HyperFramesCinemaStyle,
  mode: SalafiInspectionMode = "dawah",
): string {
  if (cinemaStyle !== "cinema_2_5d") {
    return `VISUAL DEPTH MODE: STANDARD 2D EDITORIAL (CLEAN FLAT-VECTOR MOTION GRAPHICS)
- Crisp layered 2D SVG worlds with smooth parallax pans, atmospheric light beams, and marble floor horizon at y=1380px.`;
  }

  if (mode === "commercial_ad") {
    return `VISUAL DEPTH MODE: HIGH-CONVERTING TIKTOK SALES AD — REAL PRODUCT PHOTOS + LIVE 2.5D STUDIO MOTION (NUR PAZAR @ 60FPS!)
CRITICAL SALES RULE — SHOW THE REAL PRODUCTS PEOPLE ARE BUYING!
A generic 3D cylinder alone NEVER gets TikTok orders. You MUST combine:
  A) **REAL STUDIO PRODUCT PHOTOGRAPHS** (pre-bundled locally in \`./products/\`!) rendered inside sleek floating luxury cards (\`z-index: 22\`) with smooth GSAP 3D perspective tilt, zoom-in reveals, specular light-sweep glare, and crisp price/feature callouts!
  B) **LIVE 2.5D ATMOSPHERIC STUDIO BACKGROUND** via \`./diorama-25d-browser.js\` (\`window.Diorama25D\` on \`#diorama-25d-canvas\`, \`z-index: 10\`) providing warm luxury depth, camera parallax, volumetric spotlight beams, floating golden bokeh/fireflies, and optional 3D accents (\`sc.perfumeBottle\`, \`sc.velvetCarpet\`, \`sc.giftBox\`, \`sc.beam\`, \`sc.ring\`).
  C) **KINETIC DIRECT-RESPONSE CONVERSION GRAPHICS** (animated with GSAP inside each scene!):
     - **0–2.5s Scroll-Stop Hook**: Big bold 2-color white+gold shock headline + instant visual proof (e.g., side-by-side comparison \`150 € спиртен парфюм ❌\` vs \`9 € маслен муск (0% алкохол) ✅\`, OR real rug texture/grip reveal!).
     - **Real Product Hero Cards**: Display the EXACT matching local product photo(s) from \`./products/\`:
       • \`./products/choco-musk.jpg\` (Al-Rehab Choco Musk — шоколад, ванилия, топъл мускус, 6 ml масло)
       • \`./products/musk-al-madinah.jpg\` (Al-Rehab Musk Al Madinah — фин бял мускус & сандал)
       • \`./products/white-musk.jpg\` (Al-Rehab White Musk — кристално чист свеж мускус)
       • \`./products/zahrat-hawaii.jpg\` (Al-Rehab Zahrat Hawaii — слънчев кокос & ананас)
       • \`./products/strovolos.jpg\` (Al-Rehab Strovolos — свеж цитрус & кедър)
       • \`./products/al-rehab-blue.jpg\` (Al-Rehab Blue — морска свежест)
       • \`./products/diwan.jpg\` (Al-Rehab Diwan — елегантна ориенталска класика)
       • \`./products/diala.jpg\` (Al-Rehab Diala — бели цветя & пудрена ванилия)
       • \`./products/hero-musk-collection.jpg\` (Цялата колекция 8 аромата Al-Rehab)
       • \`./products/rug-real-main.jpg\` (Мек кадифен килим ~70×110 см — пълен изглед)
       • \`./products/rug-real-detail.jpg\` (Кадифен килим — детайл на плюшената материя отблизо)
       • \`./products/rug-real-backing.jpg\` (Кадифен килим — реален противоплъзгащ гръб!)
     - **Animated Price Slash & Live −2 € Combo Calculator**: Animate \`10 €\` getting struck through -> glowing **\`9 €\`** (or \`15 €\` -> **\`14 €\`** for rug), and show the irresistible real combo math: \`1-ви: 9 € • 2-ри: −2 € (само 7 €!) • 2 аромата = 16 €!\` (or \`Килим 14 € + Муск 7 € = 21 €!\`).
     - **Zero-Risk Bulgarian Checkout Close (MANDATORY on final scene!)**: Crisp animated trust badges inside safe zone: \`📦 Еконт / Спиди\`, \`💵 Наложен платеж\`, \`👀 Опция ПРЕГЛЕД\`, and bold glowing pill \`👉 NURPAZAR.COM — ЛИНК В ПРОФИЛА\`. (NEVER promise fake "безплатна доставка" — stay 100% honest!)
  D) **STRICT 0% RELIGION IN COMMERCIAL ADS**: ZERO mosques, arches, crescents, domes, Mushaf, Quran, Hadith, Arabic calligraphy, or religious words/oaths! Pure secular Bulgarian lifestyle & shopping energy!

HOW TO WIRE THE 2.5D STUDIO + REAL PRODUCT PHOTO CARDS:
1. Load \`<script src="./diorama-25d-browser.js"></script>\` right after \`./gsap.min.js\`.
2. Place ONE full-bleed 1080×1920 \`<canvas id="diorama-25d-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;z-index:10;"></canvas>\` inside \`#stage\`.
3. Render warm luxury boutique backgrounds on \`#diorama-25d-canvas\` inside GSAP \`tl\` \`onUpdate\` (\`D.drawCustomSky\` with \`crescentMoon: false\`, \`D.drawCustomTerrain\`, subtle \`sc.beam\`, \`sc.ring\`, \`D.drawGoldenFireflies\`).
4. Inside each \`<section class="clip scene">\` (\`z-index: 25\`), place:
   - **Band 1 (Caption/Hook)**: \`top: 300px; left: 72px; width: 818px; text-align: center; z-index: 30;\` — clean floating 2-color white + warm gold (\`#FFD66B\`) ALL-CAPS Cyrillic display typography with crisp \`text-shadow: 0 4px 22px rgba(10, 8, 20, 0.78)\` (NO heavy dark boxes!).
   - **Band 2 (Real Product Showcase Stage)**: \`top: 635px; left: 72px; width: 818px; height: 740px; z-index: 25;\` — large crisp \`<img src="./products/..." style="width:460px;height:560px;object-fit:cover;border-radius:32px;border:3px solid rgba(255,214,107,0.75);box-shadow:0 28px 65px rgba(0,0,0,0.55);" />\` cards animated via GSAP \`fromTo\` (scale, subtle 3D \`rotateY\`, floating price pill, comparison split bars, aroma note tags, live cart calculator!).
   - **Watermark**: \`.watermark\` (\`NURPAZAR.COM\`) at \`top: 1430px; left: 72px; width: 818px; text-align: center; z-index: 30;\`!
5. If \`sabr_ik_canvas\` is ALSO enabled for an everyday story beat (e.g. colleague compliment / gift unboxing), render \`#sabr-actor-canvas\` at \`z-index: 20\` with \`kufiColor: "none", garmentMode: "travel_tunic"\` on story beats, and hide the actor (\`action: null\`) on close-up product photo & checkout beats!`;
  }

  return `VISUAL DEPTH MODE: LIVE AI-CODED 2.5D CINEMATIC LOW-POLY 3D WORLDS (@tanzil_quran + STORYTELLING AT 60FPS!)
CRITICAL CREATIVE RULE — NO REPETITIVE ARCHITECTURE BUILDING ON EVERY SCENE!
- NEVER repeat the same tiny square \`sc.pad()\` with yellow blocks/domes assembling on every beat!
- Reserve architectural wireframe/block building (\`sc.wireframe\`, block-by-block house assembly) ONLY for scenes whose spoken sentence is LITERALLY about building a house/structure (e.g., 12 Sunnah rak'ahs building a house in Jannah).
- For emotional, Dua, Sabr, everyday-story, and Islamic reminder scenes: build **grounded, cinematic, varied, larger-framed environments** (use \`zoom: 1.28..1.52\` and rich layered backgrounds!) that literally fit the emotion of each beat:
  • Quiet twilight courtyard with warm lantern glow & marble archway behind the hero
  • Rolling sunset hills with olive trees, golden light shafts, and floating fireflies
  • Desert oasis well & palm silhouettes under an amber dusk sky
  • Stormy dark-indigo ocean/horizon clearing into warm golden dawn rays
  • Peaceful hillside garden where a young olive tree / seed grows under sunlit rain/motes
  • Candlelit sanctuary with an open Mushaf on carved rehal under a soft volumetric light beam (for Sacred Lock Quran/Hadith beats!)

HOW TO LIVE-CODE 60FPS 2.5D WORLDS USING \`./diorama-25d-browser.js\` (\`window.Diorama25D\`):
1. Load \`<script src="./diorama-25d-browser.js"></script>\` right after \`./gsap.min.js\`.
2. Place ONE full-bleed 1080×1920 \`<canvas id="diorama-25d-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;z-index:10;"></canvas>\` inside \`#stage\`.
3. For EVERY beat, write a dedicated JS scene renderer \`renderSceneN(ctx, localT, p, tSec)\` invoked inside GSAP \`tl\` \`onUpdate\` (with smooth crossfade or camera continuity!). Inside each scene renderer:
   - **Step A — Live Camera** (frame larger and closer for cinematic presence, NOT tiny distant islands!):
     \`const cam = D.createCamera({ originX: 495, originY: 1290, panX: Math.sin(tSec * 0.45) * 26, panY: (0.5 - p) * 14, zoom: 1.32 + p * 0.14, yaw: (p - 0.5) * 0.16 });\`
   - **Step B — Custom Atmospheric Sky (NEVER boring pitch-black!)**:
     \`D.drawCustomSky(ctx, { top: '#2E294E', mid: '#7A4B6C', horizon: '#F4A261', sunColor: 'rgba(255,214,138,0.52)', stars: true, crescentMoon: false, clouds: true, tSec, cam });\`
     (Shift palette naturally with the story's emotional arc: indigo storm/twilight -> warm amber reflection -> emerald tranquility -> golden sunrise!)
   - **Step C — Multi-Plane Parallax 3D Terrain** (vary across scenes from all 7 terrains!):
     \`D.drawCustomTerrain(ctx, { style: 'hills' | 'desert_dunes' | 'mountain_peaks' | 'ocean_horizon' | 'courtyard_marble' | 'canyon_valley' | 'night_ridge', palette: 'jannah_sunset' | 'golden_dawn' | 'emerald_twilight' | 'desert_dusk' | 'scholar_warmth' | 'fajr_serenity', tSec, cam });\`
   - **Step D — LIVE-CODE GROUNDED 3D ENVIRONMENT PROPS WITH \`const sc = D.createScene(cam)\` (HUMAN-PROPORTIONAL ARCHITECTURAL SCALE!)**:
     • \`sc.pad({ cx: 0, cz: 0, w: 380, d: 340, steppingStones: true })\` — spacious courtyard terrace / stone floor (DO NOT overuse tiny cramped pads on nature/hill/ocean scenes!)
     • \`sc.arch({ cx, y, cz, w: 160, h: 235, d: 40, color: '#F2D5A5', progress: p01 })\` — monumental Islamic pointed archway / sanctuary entrance (make \`h: 210..270\` so it towers 1.7×–2.1× ABOVE the hero!)
     • \`sc.tree({ x, z, scale: 1.55, style: 'round' | 'pine' | 'palm' | 'olive', palette: 'jannah_sunset', tSec, seed })\` — tall lush trees (\`scale: 1.45..1.90\`) framing the shot so trees are genuinely taller than the human hero!
     • \`sc.water({ x, y: 2, z, w, d, color: '#3B9AB2', tSec })\` — shimmering animated water pool, river, or oasis
     • \`sc.mushaf({ cx: 0, cz: 0, baseY: 22, progress: p01, tSec })\` — open Mushaf on carved walnut rehal with light aura (ideal for Sacred Lock Quran/Hadith scenes!)
     • \`sc.beam({ cx, y: 20, cz, rBot: 110, rTop: 44, h: 460, color: '#FFE082', alpha: 0.36 })\` — volumetric light shaft from heaven
     • \`sc.ring({ cx, y: 8, cz, r: 90 + p * 95, color: '#FFD66B', alpha: 1 - p })\` — expanding glowing 3D aura/ripple ring
     • \`sc.box({ x, y, z, w, h, d, color: '#F4B942', progress: p01, dropHeight: 0, glow: 0.25 })\` — stone benches, courtyard walls, bridges, boat hulls, bookshelves, steps (keep \`dropHeight: 0\` for already-standing realistic scenery; only drop blocks when literally animating construction!)
     • \`sc.wireframe({ x, y, z, w, h, d, color: '#FFD66B', progress: p01, pulseSec: tSec })\` — use ONLY when a scene literally describes a blueprint/construction
     • \`sc.pyramid({ cx, y, cz, r, h, sides: 4, color: '#C89B6E', progress: p01, rotY: 0 })\` — mountain peaks, tents, minarets, roofs
     • \`sc.cylinder({ cx, y, cz, rTop, rBot, h, sides: 8, color: '#DDD4C3', progress: p01 })\` — wells, stone columns, hourglasses, lanterns
     • \`sc.dome({ cx, y, cz, r, h, color: '#F4B942', progress: p01 })\` — faceted golden/ivory sanctuary domes
     • \`sc.poly3D({ pts: [[x1,y1,z1], [x2,y2,z2], [x3,y3,z3]], fill: '#FFF5DC' })\` — custom 3D sails, banners, rays, stepping paths
     • Finish with \`sc.render(ctx);\` and \`D.drawGoldenFireflies(ctx, { tSec, count: 24, cam });\`!
4. SIGNATURE CLEAN FLOATING 2-COLOR TYPOGRAPHY (NO DARK GLASS BOXES!):
   - Place each scene's caption strictly inside TikTok Safe Zone: \`top: 300px; left: 72px; width: 818px; text-align: center; z-index: 30;\`
   - DO NOT wrap captions in a heavy black/glass rectangle! Float bold typography cleanly over the sky with crisp \`text-shadow: 0 4px 20px rgba(16, 12, 28, 0.72)\`:
     • Small tracked uppercase source / eyebrow tag (\`font-family:'ReelBody'; font-size:24px; letter-spacing:3px; color:rgba(255,240,200,0.92);\`)
     • Bold ALL-CAPS Cyrillic headline (\`font-family:'ReelDisplay'; font-size:48px..56px; line-height:1.12; color:#FFFFFF;\`) highlighting 1–2 key words in warm gold (\`<span style="color:#FFD66B">...</span>\`)!
     • Short crisp subtitle below (\`font-family:'ReelBody'; font-size:26px; color:rgba(255,255,255,0.9);\`).
5. Keep ALL TikTok 9:16 Safe Zones 100% intact: top \`y=0..290px\` pure sky only, captions inside \`y=300..615px, left:72px, width:818px\`, 2.5D 3D stage in \`y=700..1410px\`, and \`.watermark\` at \`top: 1430px; left: 72px; width: 818px;\`!
6. **DUAL-LAYER 2.5D WORLD + WORLD-PROPORTIONAL LIVE HERO INTEGRATION (WHEN \`sabr_ik_canvas\` IS ENABLED):**
   - Render \`#diorama-25d-canvas\` at \`z-index: 10\` AND a separate transparent \`<canvas id="sabr-actor-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;z-index:20;"></canvas>\` right above it!
   - Inside \`tl\`'s \`onUpdate\`, ALWAYS call BOTH \`renderDioramaAt(tl.time())\` AND \`renderActorsAt(tl.time())\`!
   - **STRICT ARCHITECTURAL PROPORTION (NO GIANT HERO!):** Project the hero onto the 3D ground using \`const pt = D.projectActor(wx, wy, wz, activeCam, { humanHeightUnits: 128 })\` (giving \`scale ≈ 0.48..0.60\`, ~165–205px tall — NEVER \`scale >= 1.0\`!) while arches (\`h: 210..270\`) and trees (\`scale: 1.45..1.90\`) rise 1.7×–2.1× ABOVE the hero so the character looks naturally scaled inside a monumental 2.5D world!
   - On EVERY non-sacred scene, give the hero a DIFFERENT expressive Sabr 2D IK action matching the Bulgarian line (\`dua_raised\`, \`lantern_walk\`, \`gaze_horizon_contemplate\`, \`stand_humble\`, \`walk_storm\`, \`plant_olive_sapling\`, \`set_down_burden_relief\`, \`cradle_light\`, \`open_sanctuary_doors\`, etc.). On Sacred Lock scenes (Quran Ayah / Prophet (с.а.с.) / Angels / Sahabah), set \`action: null\` so the open Mushaf / heavenly light beam fills center stage respectfully!`;
}

function buildHyperFramesSystemPrompt(params: {
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  cinemaStyle: HyperFramesCinemaStyle;
  watermark: string;
}): string {
  const { mode, characterEngine, cinemaStyle, watermark } = params;
  const complianceBlock =
    mode === "dawah"
      ? `STRICT SALAFI HALAL VISUAL RULES (NON-NEGOTIABLE):
- ZERO facial features (NO eyes, NO eyebrows, NO nose, NO mouth, NO ears, NO separated fingers).
- ZERO women/female silhouettes.
- ZERO animals, ZERO birds, ZERO butterflies, ZERO insects, ZERO living creatures with souls.
- ZERO tasbih / prayer beads / misbaha.
- ZERO Aladdin / genie magic oil lamps (ONLY authentic hanging geometric brass mosque lanterns / qandils).
- ZERO musical instruments, notes, crosses, evil-eye/nazar, zodiac/occult symbols.
- ${
          cinemaStyle === "cinema_2_5d"
            ? characterEngine === "none"
              ? "USE rich, varied 2.5D low-poly cinematic worlds via window.Diorama25D (sunset/dawn/twilight skies, hills, desert oases, courtyard archways, faceted trees, open Mushaf on rehal, volumetric light shafts, floating golden fireflies — ZERO birds or animals, and do NOT repeat tiny block-building pads unless the topic is literally about building!)."
              : "USE rich, varied 2.5D low-poly cinematic worlds via window.Diorama25D (sunset/dawn/twilight skies, hills, desert oases, monumental courtyard archways h:210..270, tall faceted trees scale:1.45..1.90, open Mushaf on rehal, volumetric light shafts, floating golden fireflies) PAIRED WITH the live faceless Sabr 2D IK character on #sabr-actor-canvas (z-index: 20, world-proportional scale 0.48..0.62 anchored via D.projectActor(wx, wy, wz, cam)) on all non-sacred beats, and Sacred Lock (no actor) on Quran/Prophet/Angel beats!"
            : "USE rich, museum-grade inanimate Islamic backdrops: Andalusian/Ottoman marble arches, glowing brass lanterns (placed BELOW y=650px — NEVER overlapping the top caption band!), 8/12-point Islamic girih star geometry with SVG pathLength=\"100\" draw-on, open parchment Mushaf on carved walnut rehal, starry obsidian night sky, volumetric dawn light shafts, reflective courtyard marble floor at y=1380px."
        }
- Subtle safe-zone watermark: place ".watermark" at **top: 1430px; left: 72px; width: 818px; text-align: center;** (strictly ABOVE TikTok's bottom UI at y >= 1480px — NEVER at y=1690px!): "${watermark}" in small tracked uppercase gold (opacity 0.62).`
      : `STRICT 100% SECULAR COMMERCIAL VISUAL RULES (NUR PAZAR):
- ZERO religious imagery, mosques, arches, crescents, domes, Arabic calligraphy, or religious words/oaths.
- ZERO facial features, ZERO female silhouettes, ZERO animals/birds/insects, ZERO musical instruments/notes.
- ${
          cinemaStyle === "cinema_2_5d"
            ? "USE warm luxury 2.5D low-poly 3D commercial product dioramas via window.Diorama25D (sc.perfumeBottle, sc.velvetCarpet, sc.giftBox, sc.pad, sc.box, sc.beam, sc.ring, floating golden particles, crisp 2-color white+gold Bulgarian typography without dark boxes)."
            : "Modern luxury editorial e-commerce motion graphics: clean cards, golden amber/emerald bokeh, abstract scent waves, crisp Bulgarian product typography, clean geometric accents."
        }
- Subtle safe-zone watermark: place ".watermark" at **top: 1430px; left: 72px; width: 818px; text-align: center;** (strictly ABOVE TikTok's bottom UI at y >= 1480px!): "${watermark}".`;

  return `You are an elite Motion Graphics Art Director & HyperFrames Engineer creating a breathtaking 1080×1920 vertical (9:16) TikTok Reel in a SINGLE standalone HTML file for HeyGen HyperFrames.

OUTPUT FORMAT:
Return ONLY the complete valid HTML document starting with <!DOCTYPE html> and ending with </html>. No explanation text before or after.

HYPERFRAMES TECHNICAL CONTRACT (EVERY SINGLE RULE IS MANDATORY):
1. Load local GSAP ONLY: <script src="./gsap.min.js"></script> (NEVER use CDN URLs, NEVER load external images/fonts from the internet).
2. Load local Cyrillic fonts via @font-face:
   @font-face { font-family: 'ReelDisplay'; src: url('./Montserrat-ExtraBold.ttf') format('truetype'); font-weight: 800; }
   @font-face { font-family: 'ReelSerif'; src: url('./PlayfairDisplay-SemiBoldItalic.ttf') format('truetype'); font-weight: 600; }
   @font-face { font-family: 'ReelBody'; src: url('./Montserrat-SemiBold.ttf') format('truetype'); font-weight: 600; }
3. Exact root container:
   body { margin: 0; padding: 0; width: 1080px; height: 1920px; overflow: hidden; background: ${cinemaStyle === "cinema_2_5d" ? "#2E294E" : "#060B14"}; }
   <div id="stage" data-composition-id="main" data-start="0" data-width="1080" data-height="1920" data-duration="TOTAL_SECONDS" style="position:relative;width:1080px;height:1920px;overflow:hidden;">
4. Place a persistent full-bleed animated background layer inside #stage with position:absolute; inset:0;.
5. Each scene is a contiguous timed clip inside #stage:
   <section id="scene-0" class="clip scene" data-start="0" data-duration="3.5" data-track-index="1" style="position:absolute;inset:0;width:1080px;height:1920px;overflow:hidden;">
   Each scene's [data-start, data-start + data-duration] must tile cleanly across 0 .. TOTAL_SECONDS with ZERO gaps.
6. Seekable GSAP timeline:
   const tl = gsap.timeline({ paused: true, ... });
   // Animate EVERY element using tl.fromTo(...) or tl.to(...) with explicit absolute timestamps in seconds!
   // NEVER use tl.from(...)! NEVER use CSS @keyframes or requestAnimationFrame or setInterval for primary motion!
   // Keep Scene 0 visible immediately at t=0 (NO fade-in from opacity 0 at t=0), and use tl.to(sec, { autoAlpha: 0, duration: 0.22 }, end - 0.22) for exits (NEVER a second tl.fromTo without immediateRender: false!).
   // Always add a root progress tween from 0 to TOTAL_SECONDS so tl.duration() === TOTAL_SECONDS and onUpdate fires on every frame.
   window.__timelines = window.__timelines || {};
   window.__timelines.main = tl;
7. TIKTOK 9:16 STRICT SAFE ZONE & ZERO-COLLISION BANDS (CRITICAL — ENFORCED BY VALIDATOR!):
   TikTok covers 3 danger zones on a 1080×1920 phone screen:
   • TOP DANGER ZONE (y = 0 .. 290px): Phone status bar + "Following | For You | Search 🔍" + TikTok's "Find related content" Search bar!
     -> Put ZERO text, ZERO eyebrow badges, ZERO hanging lanterns, ZERO decorative headers above y = 290px! Only pure atmospheric sky/gradient!
   • RIGHT DANGER ZONE (x = 900 .. 1080px): TikTok Profile Avatar + Like + Comment + Bookmark + Share buttons!
     -> Keep ALL text boxes, quote cards, AND focal hero/objects strictly inside x = 72px .. 890px (left: 72px; width: 818px;, leaving a full 190px right margin!).
   • BOTTOM DANGER ZONE (y = 1480 .. 1920px): TikTok @username, description caption, hashtags, sound bar, and bottom navigation bar!
     -> Put ZERO text, ZERO badges, ZERO watermark, ZERO hero feet below y = 1470px! Only pure floor fade/vignette!
   USE THESE EXACT NON-OVERLAPPING VERTICAL BANDS:
   - Band 1 — Bulgarian Caption Band (top: 295px to 615px, left: 72px, width: 818px, z-index: 30):
     ${
       cinemaStyle === "cinema_2_5d"
         ? "Floating clean 2-color typography directly over the sky (NO dark glass rectangle!): tracked uppercase gold eyebrow + bold ALL-CAPS white & gold (#FFD66B) Cyrillic headline (46–56px, crisp text-shadow) + concise subtitle."
         : "Eyebrow tag + bold high-contrast Cyrillic headline/quote card (max 3–4 readable lines, 38–44px font-size, dark glass backdrop so text pops cleanly). NEVER place any SVG prop inside y = 0..640px!"
     }
   - Band 2 — Visual Stage & Hero Band (y = 650px to 1380px, x = 72..890px, z-index: 10..20):
     ${
       cinemaStyle === "cinema_2_5d"
         ? mode === "commercial_ad"
           ? "Live 60fps window.Diorama25D low-poly 2.5D isometric commercial stage (stone podium, 3D perfume bottles, unrolling velvet carpet, assembling gift boxes, aroma rings, spotlights, floating golden particles)."
           : "Live 60fps window.Diorama25D low-poly 2.5D isometric world (rolling hills, tall faceted trees scale:1.45..1.90, monumental arches h:210..270, spacious stone courtyards, floating fireflies) with world-proportional hero (scale 0.48..0.62 via D.projectActor)."
         : mode === "commercial_ad"
           ? "Modern luxury boutique product visuals, warm spotlights, packaging silhouettes, aroma waves, and clean floor horizon at y = 1380px."
           : "Architectural arches, glowing lanterns (hanging starting BELOW y = 650px!), sacred geometry, Mushaf on rehal, and the hero standing solidly on the marble floor at y = 1380px (centered around x = 470px)."
     }
   - Band 3 — Safe Watermark Band (top: 1430px, left: 72px, width: 818px):
     Subtle "${watermark}" strictly above y = 1480px.
   - NEVER abbreviate or mangle Bulgarian text — keep exact Cyrillic spelling from the beats (use "(с.а.с.)" instead of the Unicode glyph ﷺ so Montserrat renders cleanly without boxes).

${buildCinemaStylePromptBlock(cinemaStyle, mode)}

${buildCharacterEnginePromptBlock(characterEngine, mode, cinemaStyle)}

${complianceBlock}

VISUAL QUALITY BAR & MULTI-SCENE SCALABILITY (UNLIMITED SCENES):
- ${
    cinemaStyle === "cinema_2_5d"
      ? mode === "commercial_ad"
        ? "Stylized luxury low-poly 2.5D isometric 3D commercial aesthetics: warm boutique studio/sunset palettes, smooth 60fps virtual camera dolly/orbit, piece-by-piece 3D product & gift box assembly, shimmering fragrance rings, and razor-sharp floating 2-color Cyrillic headlines!"
        : "Stylized @tanzil_quran low-poly 2.5D isometric diorama aesthetics: warm atmospheric sunset/dawn/twilight palettes, smooth 60fps virtual camera dolly/orbit, piece-by-piece golden architectural assembly, floating firefly orbs, and razor-sharp floating 2-color Cyrillic headlines!"
      : "Studio-grade layered gradients, warm volumetric light rays, crisp multi-layered inline SVGs with gold metallic linearGradients, glowing dust motes animated via GSAP fromTo, architectural marble floor at y=1380px, smooth power3.out entrances, continuous floating/breathing mid-scene motion, and clean fade transitions between scenes."
  }
- When there are many scenes (e.g. 6 to 25+ scenes for a full in-depth explanation), keep the HTML/JS clean, modular, and concise so EVERY single scene is distinct, visually rich, and never truncated!`;
}

function buildUserPrompt(params: {
  title: string;
  beats: HyperFramesLiveBeat[];
  totalDurationSec: number;
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  cinemaStyle: HyperFramesCinemaStyle;
}): string {
  const beatsDesc = params.beats
    .map((b, i) => {
      const allowChar =
        params.characterEngine === "none"
          ? false
          : b.allowCharacter !== undefined
            ? b.allowCharacter
            : params.mode === "dawah"
              ? !isBeatSacredLocked(b.text)
              : true;
      return `Scene ${i} (id="scene-${i}", data-start="${b.startSec}", data-duration="${b.durationSec}", allowCharacter=${allowChar}):
  Bulgarian text: "${b.text}"${
        b.visualDirection ? `\n  Visual metaphor hint: ${b.visualDirection}` : ""
      }${
        allowChar && b.suggestedAction
          ? `\n  Suggested hero action: "${b.suggestedAction}"`
          : !allowChar && params.mode === "dawah"
            ? `\n  SACRED LOCK: ZERO human character on this scene — pure inanimate sacred artwork only!`
            : !allowChar && params.mode === "commercial_ad"
              ? `\n  PURE 3D PRODUCT / LIFESTYLE STAGE: 0% religion — showcase Nur Pazar products, packaging, aroma waves, or cozy secular setting!`
              : ""
      }`;
    })
    .join("\n\n");

  const dioramaUserHint =
    params.cinemaStyle === "cinema_2_5d"
      ? params.mode === "commercial_ad"
        ? '\nVISUAL DEPTH & SALES CONVERSION: HIGH-CONVERTING TIKTOK AD (0% RELIGION!) — load <script src="./diorama-25d-browser.js"></script> for warm 2.5D studio motion on #diorama-25d-canvas (z-index:10) AND showcase REAL local Nur Pazar product photos (<img src="./products/choco-musk.jpg">, ./products/musk-al-madinah.jpg, ./products/white-musk.jpg, ./products/zahrat-hawaii.jpg, ./products/strovolos.jpg, ./products/al-rehab-blue.jpg, ./products/diwan.jpg, ./products/diala.jpg, ./products/hero-musk-collection.jpg, ./products/rug-real-main.jpg, ./products/rug-real-detail.jpg, ./products/rug-real-backing.jpg) inside animated luxury cards (z-index:25) with comparison split bars, animated price slash (10 € -> 9 € / 15 € -> 14 €), live −2 € combo calculator, and zero-risk Bulgarian checkout badges (Еконт/Спиди • Наложен платеж • Опция Преглед • nurpazar.com)!'
        : '\nVISUAL DEPTH: LIVE AI-CODED 2.5D LOW-POLY 3D ANIMATION (@tanzil_quran style) — load <script src="./diorama-25d-browser.js"></script>, render <canvas id="diorama-25d-canvas" width="1080" height="1920"> inside tl onUpdate, and LIVE-CODE a DIFFERENT bespoke 3D scene per beat using Diorama25D.drawCustomSky + drawCustomTerrain + createScene(cam) (.box, .pyramid, .cylinder, .dome, .arch, .tree, .water, .beam, .ring, .wireframe, .poly3D) — ZERO canned presets! Use clean floating 2-color white+gold typography with NO dark glass boxes!'
      : "";

  return `Create a breathtaking ${params.totalDurationSec}-second 1080×1920 vertical HyperFrames HTML composition for this Bulgarian ${
    params.mode === "dawah" ? "Salafi Halal Islamic Reminder" : "Nur Pazar Commercial (0% religion)"
  } Reel using characterEngine="${params.characterEngine}" and cinemaStyle="${params.cinemaStyle}".

Title / Theme: "${params.title}"
Total Duration: ${params.totalDurationSec} seconds${dioramaUserHint}

Exact Timed Scenes (make EVERY scene visually distinct and tied directly to its Bulgarian sentence):
${beatsDesc}

Remember:
- Exact root: <div id="stage" data-composition-id="main" data-start="0" data-width="1080" data-height="1920" data-duration="${params.totalDurationSec}">
- Load local <script src="./gsap.min.js"></script>${
    params.cinemaStyle === "cinema_2_5d"
      ? '\n- Load local <script src="./diorama-25d-browser.js"></script> and render window.Diorama25D onto <canvas id="diorama-25d-canvas" width="1080" height="1920"> inside tl onUpdate!'
      : ""
  }${
    params.characterEngine === "sabr_ik_canvas"
      ? params.cinemaStyle === "cinema_2_5d"
        ? '\n- Load local <script src="./sabr-rig-browser.js"></script> and render the real Sabr 2D IK character on <canvas id="sabr-actor-canvas" width="1080" height="1920"> inside tl onUpdate anchored to the 3D ground via window.Diorama25D.projectActor(wx, wy, wz, activeCam, { humanHeightUnits: 128 }) (world-proportional scale 0.48..0.62, NEVER giant scale >= 1.0 — arches h:210..270 and trees scale:1.45..1.90 MUST stand taller than the hero!)'
        : '\n- Load local <script src="./sabr-rig-browser.js"></script> and render the real Sabr 2D IK character on <canvas id="sabr-actor-canvas" width="1080" height="1920"> inside tl onUpdate with floorY: 1380 and x around 470!'
      : params.characterEngine === "svg_rig"
        ? params.cinemaStyle === "cinema_2_5d"
          ? '\n- Include the locked 100% blank-headed articulated SVG hero (<g data-sabr-svg-rig="true">) on allowCharacter=true scenes scaled proportionally (~180–210px tall, smaller than arches & trees) and animate its limbs/lantern/body smoothly with GSAP!'
          : '\n- Include the locked 100% blank-headed articulated SVG hero (<g data-sabr-svg-rig="true">) on allowCharacter=true scenes at x=470, floorY=1380 and animate its limbs/lantern/body smoothly with GSAP!'
        : ""
  }
- Register window.__timelines.main = tl with paused: true
- Use ONLY tl.fromTo(...) and tl.to(...) (NO tl.from)
- STRICT TIKTOK SAFE ZONES (NO HIDDEN ELEMENTS!):
  • Top y=0..290px: 100% EMPTY atmospheric sky (clear of TikTok Search bar & header!)
  • Captions band: top: 295px..615px, left: 72px, width: 818px (right edge <= 890px, clear of TikTok right buttons!), z-index: 30
  • Visual artwork band: y=650px..1380px, x=72..890px
  • Watermark (.watermark): top: 1430px, left: 72px, width: 818px (strictly ABOVE TikTok's bottom UI at y >= 1480px!)
- Output ONLY the complete standalone <!DOCTYPE html>...</html> document.`;
}

async function runCliCommand(params: {
  cmd: string;
  args: string[];
  cwd: string;
  timeoutMs: number;
  env?: NodeJS.ProcessEnv;
}): Promise<{ code: number; stdout: string; stderr: string }> {
  const { spawn } = await import("node:child_process");
  return new Promise((resolve, reject) => {
    const child = spawn(params.cmd, params.args, {
      cwd: params.cwd,
      stdio: ["ignore", "pipe", "pipe"],
      env: params.env ?? process.env,
    });
    let stdout = "";
    let stderr = "";
    child.stdout?.on("data", (d: Buffer) => {
      stdout += d.toString();
    });
    child.stderr?.on("data", (d: Buffer) => {
      stderr += d.toString();
    });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`Command timed out after ${params.timeoutMs}ms: ${params.cmd} ${params.args.join(" ")}`));
    }, params.timeoutMs);

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? 1, stdout, stderr });
    });
  });
}

/**
 * Ensures the browser bundle `hyperframes-engine/dist/sabr-rig-browser.js` exists and is up-to-date
 * with `src/lib/sabr-2d-stickman-rig.ts`.
 */
async function ensureSabrRigBrowserBundle(repoRoot: string): Promise<string> {
  const path = await import("node:path");
  const fs = (await import("node:fs")).promises;

  const srcPath = path.join(repoRoot, "src", "lib", "sabr-2d-stickman-rig.ts");
  const distDir = path.join(repoRoot, "hyperframes-engine", "dist");
  const outPath = path.join(distDir, "sabr-rig-browser.js");

  let needsRebuild = true;
  try {
    const [srcStat, outStat] = await Promise.all([fs.stat(srcPath), fs.stat(outPath)]);
    if (outStat.size > 100_000 && outStat.mtimeMs >= srcStat.mtimeMs) {
      needsRebuild = false;
    }
  } catch {
    needsRebuild = true;
  }

  if (needsRebuild) {
    const ts = await import("typescript");
    const src = await fs.readFile(srcPath, "utf-8");
    const transpiled = ts.transpileModule(src, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        removeComments: true,
      },
    });
    const iife = `(function(global){ var exports = {};\n${transpiled.outputText}\nglobal.SabrRig = exports; })(window);\n`;
    await fs.mkdir(distDir, { recursive: true });
    await fs.writeFile(outPath, iife, "utf-8");
  }

  return outPath;
}

/**
 * Ensures the browser bundle `hyperframes-engine/dist/diorama-25d-browser.js` exists and is up-to-date
 * with `src/lib/diorama-25d-engine.ts` (`window.Diorama25D`).
 */
async function ensureDiorama25DBrowserBundle(repoRoot: string): Promise<string> {
  const path = await import("node:path");
  const fs = (await import("node:fs")).promises;

  const srcPath = path.join(repoRoot, "src", "lib", "diorama-25d-engine.ts");
  const distDir = path.join(repoRoot, "hyperframes-engine", "dist");
  const outPath = path.join(distDir, "diorama-25d-browser.js");

  let needsRebuild = true;
  try {
    const [srcStat, outStat] = await Promise.all([fs.stat(srcPath), fs.stat(outPath)]);
    if (outStat.size > 8_000 && outStat.mtimeMs >= srcStat.mtimeMs) {
      needsRebuild = false;
    }
  } catch {
    needsRebuild = true;
  }

  if (needsRebuild) {
    const ts = await import("typescript");
    const src = await fs.readFile(srcPath, "utf-8");
    const transpiled = ts.transpileModule(src, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        removeComments: true,
      },
    });
    const iife = `(function(global){ var exports = {};\n${transpiled.outputText}\nglobal.Diorama25D = exports; })(window);\n`;
    await fs.mkdir(distDir, { recursive: true });
    await fs.writeFile(outPath, iife, "utf-8");
  }

  return outPath;
}

async function prepareWorkDirAssets(params: {
  repoRoot: string;
  engineDir: string;
  workDir: string;
  mode?: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  cinemaStyle?: HyperFramesCinemaStyle;
}): Promise<void> {
  const path = await import("node:path");
  const fs = (await import("node:fs")).promises;
  await fs.mkdir(params.workDir, { recursive: true });

  const gsapSrc = path.join(params.engineDir, "node_modules", "gsap", "dist", "gsap.min.js");
  await fs.copyFile(gsapSrc, path.join(params.workDir, "gsap.min.js"));

  if (params.characterEngine === "sabr_ik_canvas") {
    const rigBundlePath = await ensureSabrRigBrowserBundle(params.repoRoot);
    await fs.copyFile(rigBundlePath, path.join(params.workDir, "sabr-rig-browser.js"));
  }

  if (params.cinemaStyle === "cinema_2_5d") {
    const dioramaBundlePath = await ensureDiorama25DBrowserBundle(params.repoRoot);
    await fs.copyFile(dioramaBundlePath, path.join(params.workDir, "diorama-25d-browser.js"));
  }

  if (params.mode === "commercial_ad") {
    const prodSrcDir = path.join(params.repoRoot, "public", "nur-pazar");
    const prodDestDir = path.join(params.workDir, "products");
    try {
      const files = await fs.readdir(prodSrcDir);
      await fs.mkdir(prodDestDir, { recursive: true });
      for (const f of files) {
        if (/\.(?:jpg|jpeg|png|webp)$/i.test(f)) {
          await fs.copyFile(path.join(prodSrcDir, f), path.join(prodDestDir, f)).catch(() => {});
        }
      }
    } catch {
      // Optional local product photo folder
    }
  }

  const fontFiles = [
    "Montserrat-ExtraBold.ttf",
    "Montserrat-SemiBold.ttf",
    "PlayfairDisplay-SemiBoldItalic.ttf",
    "Lora-SemiBoldItalic.ttf",
  ];
  for (const ff of fontFiles) {
    const srcFont = path.join(params.repoRoot, "public", "fonts", ff);
    await fs.copyFile(srcFont, path.join(params.workDir, ff)).catch(() => {});
  }
}

async function probeAudioDurationSec(audioPath: string): Promise<number> {
  const { resolveFfprobeBin } = await import("./ffmpeg-bin");
  const res = await runCliCommand({
    cmd: resolveFfprobeBin(),
    args: [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      audioPath,
    ],
    cwd: process.cwd(),
    timeoutMs: 15_000,
  });
  const parsed = parseFloat((res.stdout || "").trim());
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

async function synthesizeSingleBeatMp3(params: {
  spokenText: string;
  rawOutPath: string;
  preferredProvider: "gemini" | "edge";
  voiceName: string;
}): Promise<{ ok: boolean; provider: "gemini" | "edge"; label: string }> {
  const fs = (await import("node:fs")).promises;
  const { resolveFfmpegBin } = await import("./ffmpeg-bin");

  if (params.preferredProvider === "gemini") {
    try {
      const { synthesizeBulgarianGeminiTts } = await import("./gemini-tts");
      const gRes = await synthesizeBulgarianGeminiTts({
        text: params.spokenText,
        voiceName: params.voiceName,
      });
      if (gRes && gRes.mp3Buffer.length > 2000) {
        await fs.writeFile(params.rawOutPath, gRes.mp3Buffer);
        return { ok: true, provider: "gemini", label: `gemini-tts:${gRes.modelUsed}:${gRes.voiceName}` };
      }
    } catch (err) {
      console.warn("[hyperframes-tts] Gemini TTS failed, falling back to EdgeTTS:", err);
    }
  }

  // Fallback: Microsoft Edge Neural Bulgarian male voice (bg-BG-BorislavNeural)
  try {
    const { EdgeTTS } = await import("node-edge-tts");
    const tmpEdgePath = `${params.rawOutPath}.edge.mp3`;
    const tts = new EdgeTTS({
      voice: "bg-BG-BorislavNeural",
      lang: "bg-BG",
      outputFormat: "audio-24khz-48kbitrate-mono-mp3",
      rate: "-5%",
      pitch: "-2Hz",
    });
    await tts.ttsPromise(params.spokenText, tmpEdgePath);
    const masterRes = await runCliCommand({
      cmd: resolveFfmpegBin(),
      args: [
        "-y",
        "-i",
        tmpEdgePath,
        "-af",
        "silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,highpass=f=65,equalizer=f=125:t=q:w=1.0:g=2.0,equalizer=f=3200:t=q:w=1.2:g=1.2,alimiter=limit=0.95",
        "-ar",
        "44100",
        "-ac",
        "1",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        params.rawOutPath,
      ],
      cwd: process.cwd(),
      timeoutMs: 25_000,
    });
    await fs.unlink(tmpEdgePath).catch(() => {});
    if (masterRes.code === 0) {
      return { ok: true, provider: "edge", label: "edge-tts:bg-BG-BorislavNeural" };
    }
  } catch (err) {
    console.warn("[hyperframes-tts] node-edge-tts fallback failed:", err);
  }

  return { ok: false, provider: params.preferredProvider, label: "none" };
}

/**
 * Synthesizes studio-grade Bulgarian voiceover per beat, measures exact `ffprobe` durations,
 * pads with natural studio breath pauses, normalizes loudness (-16 LUFS), and returns
 * millisecond-accurate `syncedBeats` + `narration.mp3` path.
 */
async function synthesizeBeatsNarration(params: {
  beats: HyperFramesLiveBeat[];
  mode: SalafiInspectionMode;
  workDir: string;
  voiceName?: string;
}): Promise<{
  audioMp3Path?: string;
  voiceProvider?: string;
  syncedBeats: HyperFramesLiveBeat[];
  totalDurationSec: number;
  ttsMs: number;
  logs: string[];
}> {
  const path = await import("node:path");
  const fs = (await import("node:fs")).promises;
  const { resolveFfmpegBin } = await import("./ffmpeg-bin");
  const { sanitizeTheologicalRespect } = await import("./theological-sanitizer");
  const { normalizeIslamicArabicPhoneticsForTts } = await import("./islamic-phonetics");
  const { convertBulgarianDigitsToWordsForTts } = await import("./bulgarian-numbers");

  const t0 = Date.now();
  const logs: string[] = [];
  const voiceName = params.voiceName || "Charon";
  const ttsDir = path.join(params.workDir, "_tts_beats");
  await fs.mkdir(ttsDir, { recursive: true });

  let lockedProvider: "gemini" | "edge" = process.env.GEMINI_API_KEY?.trim() ? "gemini" : "edge";
  let providerLabel = "none";

  const paddedPaths: string[] = [];
  const syncedBeats: HyperFramesLiveBeat[] = [];
  let cursor = 0;

  try {
    for (let i = 0; i < params.beats.length; i++) {
      const b = params.beats[i];
      const isLast = i === params.beats.length - 1;
      const pauseSec = isLast ? 0.55 : 0.28;

      let spoken = String(b.text || "")
        .replace(/\[[^\]]*\]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (params.mode === "dawah") {
        spoken = sanitizeTheologicalRespect(spoken);
        spoken = normalizeIslamicArabicPhoneticsForTts(spoken);
      }
      spoken = convertBulgarianDigitsToWordsForTts(spoken);
      if (!spoken) spoken = "Търпението е светлина.";

      const rawPath = path.join(ttsDir, `beat_${i}_raw.mp3`);
      const paddedPath = path.join(ttsDir, `beat_${i}_pad.mp3`);

      const synth = await synthesizeSingleBeatMp3({
        spokenText: spoken,
        rawOutPath: rawPath,
        preferredProvider: lockedProvider,
        voiceName,
      });

      if (!synth.ok) {
        throw new Error(`TTS failed on beat ${i}`);
      }

      // Lock consistent voice across the entire video from beat 0
      if (i === 0) {
        lockedProvider = synth.provider;
      }
      providerLabel = synth.label;

      // Normalize format & append natural breath pause so scenes never feel rushed
      const padRes = await runCliCommand({
        cmd: resolveFfmpegBin(),
        args: [
          "-y",
          "-i",
          rawPath,
          "-af",
          `apad=pad_dur=${pauseSec}`,
          "-ar",
          "44100",
          "-ac",
          "1",
          "-c:a",
          "libmp3lame",
          "-b:a",
          "192k",
          paddedPath,
        ],
        cwd: ttsDir,
        timeoutMs: 25_000,
      });
      if (padRes.code !== 0) {
        throw new Error(`FFmpeg pad failed on beat ${i}: ${padRes.stderr.slice(0, 200)}`);
      }

      const exactDur = await probeAudioDurationSec(paddedPath);
      const safeDur = Number(Math.max(1.8, exactDur || b.durationSec || 3.5).toFixed(2));
      const startSec = Number(cursor.toFixed(2));
      cursor = Number((cursor + safeDur).toFixed(2));

      paddedPaths.push(paddedPath);
      syncedBeats.push({
        ...b,
        startSec,
        durationSec: safeDur,
      });
    }

    const concatListPath = path.join(ttsDir, "concat.txt");
    const concatContent = paddedPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n");
    await fs.writeFile(concatListPath, concatContent, "utf-8");

    const narrationPath = path.join(params.workDir, "narration.mp3");
    const concatRes = await runCliCommand({
      cmd: resolveFfmpegBin(),
      args: [
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatListPath,
        "-af",
        "loudnorm=I=-16:TP=-1.5:LRA=11",
        "-ar",
        "44100",
        "-ac",
        "1",
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        narrationPath,
      ],
      cwd: ttsDir,
      timeoutMs: 45_000,
    });
    if (concatRes.code !== 0) {
      throw new Error(`FFmpeg concat/loudnorm failed: ${concatRes.stderr.slice(0, 250)}`);
    }

    const finalAudioDur = await probeAudioDurationSec(narrationPath);
    // Add 0.15s safety buffer to the last scene so the final spoken word NEVER gets clipped
    const totalDurationSec = Number(Math.max(cursor, finalAudioDur + 0.15).toFixed(2));
    if (syncedBeats.length > 0 && totalDurationSec > cursor) {
      const delta = Number((totalDurationSec - cursor).toFixed(2));
      syncedBeats[syncedBeats.length - 1] = {
        ...syncedBeats[syncedBeats.length - 1],
        durationSec: Number((syncedBeats[syncedBeats.length - 1].durationSec + delta).toFixed(2)),
      };
    }

    const ttsMs = Date.now() - t0;
    logs.push(
      `[tts] Synthesized ${syncedBeats.length} Bulgarian beats via ${providerLabel} -> ${finalAudioDur.toFixed(2)}s narration.mp3 (video ${totalDurationSec}s) in ${ttsMs}ms`,
    );
    return {
      audioMp3Path: narrationPath,
      voiceProvider: providerLabel,
      syncedBeats,
      totalDurationSec,
      ttsMs,
      logs,
    };
  } catch (err: any) {
    const ttsMs = Date.now() - t0;
    logs.push(`[tts] WARNING: Voice synthesis skipped (${err?.message || err}); falling back to silent timing.`);
    const fallbackTotal = Number(
      params.beats.reduce((max, b) => Math.max(max, b.startSec + b.durationSec), 0).toFixed(2),
    );
    return {
      syncedBeats: params.beats,
      totalDurationSec: Math.max(4, fallbackTotal),
      ttsMs,
      logs,
    };
  } finally {
    await fs.rm(ttsDir, { recursive: true, force: true }).catch(() => {});
  }
}

async function auditRepairAndRenderHtml(params: {
  initialHtml: string;
  llmMsInitial: number;
  ttsMs?: number;
  audioMp3Path?: string;
  voiceProvider?: string;
  syncedBeats?: HyperFramesLiveBeat[];
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  cinemaStyle?: HyperFramesCinemaStyle;
  scriptText: string;
  systemPrompt: string;
  model: string;
  maxRepairRounds: number;
  workDir: string;
  engineDir: string;
  outputMp4Path: string;
  extractContactSheetPath?: string;
  totalDurationSec: number;
  fps: number;
  quality: string;
  tStart: number;
  initialLogs: string[];
}): Promise<HyperFramesLiveResult> {
  const path = await import("node:path");
  const fs = (await import("node:fs")).promises;
  const { resolveFfmpegBin } = await import("./ffmpeg-bin");

  const hfBin = path.join(params.engineDir, "node_modules", ".bin", "hyperframes");
  const htmlPath = path.join(params.workDir, "index.html");
  let currentHtml = params.initialHtml;
  await fs.writeFile(htmlPath, currentHtml, "utf-8");

  const logs = [...params.initialLogs];
  let llmMs = params.llmMsInitial;
  let lintCheckMs = 0;
  let repairRoundsUsed = 0;
  let salafiViolationsFixed = 0;
  let lintPassed = false;
  let checkPassed = false;

  for (let round = 0; round <= params.maxRepairRounds; round++) {
    const checkStart = Date.now();
    const { salafiViolations, structuralErrors } = validateHyperFramesHtml({
      html: currentHtml,
      mode: params.mode,
      characterEngine: params.characterEngine,
      cinemaStyle: params.cinemaStyle,
      scriptText: params.scriptText,
    });

    const lintRes = await runCliCommand({
      cmd: hfBin,
      args: ["lint", params.workDir, "--json"],
      cwd: params.engineDir,
      timeoutMs: 30_000,
    });
    const checkRes = await runCliCommand({
      cmd: hfBin,
      args: ["check", params.workDir, "--json"],
      cwd: params.engineDir,
      timeoutMs: 75_000,
    });
    lintCheckMs += Date.now() - checkStart;

    let lintErrors: string[] = [];
    try {
      const parsed = JSON.parse(lintRes.stdout || "{}");
      lintPassed = lintRes.code === 0 && parsed.ok !== false;
      const issues = parsed.errors ?? parsed.issues ?? [];
      if (Array.isArray(issues)) {
        lintErrors = issues
          .filter((i: any) => !i.severity || i.severity === "error")
          .map((i: any) => String(i.message ?? i.code ?? JSON.stringify(i)));
      }
    } catch {
      lintPassed = lintRes.code === 0;
      if (!lintPassed) lintErrors.push((lintRes.stderr || lintRes.stdout).slice(0, 600));
    }

    let checkErrors: string[] = [];
    try {
      const parsed = JSON.parse(checkRes.stdout || "{}");
      checkPassed = checkRes.code === 0 && parsed.ok !== false;
      const issues = parsed.errors ?? parsed.issues ?? parsed.findings ?? parsed.diagnostics ?? [];
      if (Array.isArray(issues)) {
        checkErrors = issues
          .filter((i: any) => !i.severity || i.severity === "error" || i.level === "error")
          .map((i: any) => String(i.message ?? i.summary ?? JSON.stringify(i)));
      }
      if (!checkPassed && checkErrors.length === 0) {
        checkErrors.push(String(parsed.error ?? parsed.message ?? (checkRes.stderr || checkRes.stdout)).slice(0, 700));
      }
    } catch {
      checkPassed = checkRes.code === 0;
      if (!checkPassed) checkErrors.push((checkRes.stderr || checkRes.stdout).slice(0, 700));
    }

    logs.push(
      `[audit round ${round}] engine=${params.characterEngine}, salafi=${salafiViolations.length}, structural=${structuralErrors.length}, lint=${lintPassed}, check=${checkPassed}`,
    );

    const hasBlockingIssues =
      salafiViolations.length > 0 ||
      structuralErrors.length > 0 ||
      !lintPassed ||
      checkErrors.length > 0;

    if (!hasBlockingIssues) {
      break;
    }

    if (round === params.maxRepairRounds) {
      if (salafiViolations.length > 0) {
        return {
          ok: false,
          mode: params.mode,
          characterEngine: params.characterEngine,
          workDir: params.workDir,
          htmlPath,
          html: currentHtml,
          mp4Path: params.outputMp4Path,
          mp4SizeBytes: 0,
          audioMp3Path: params.audioMp3Path,
          voiceProvider: params.voiceProvider,
          syncedBeats: params.syncedBeats,
          totalDurationSec: params.totalDurationSec,
          fps: params.fps,
          repairRoundsUsed,
          salafiViolationsFixed,
          lintPassed,
          checkPassed,
          timings: { ttsMs: params.ttsMs, llmMs, lintCheckMs, renderMs: 0, totalMs: Date.now() - params.tStart },
          logs,
          error: `Fail-closed Salafi Halal block: ${salafiViolations.map((v) => v.violationBg).join("; ")}`,
        };
      }
      break;
    }

    repairRoundsUsed++;
    salafiViolationsFixed += salafiViolations.length;
    const repairInstructions = [
      ...salafiViolations.map((v) => `[SALAFI HALAL VIOLATION] ${v.fixInstructionEn}`),
      ...structuralErrors.map((e) => `[STRUCTURAL ERROR] ${e}`),
      ...lintErrors.map((e) => `[HYPERFRAMES LINT] ${e}`),
      ...checkErrors.map((e) => `[HYPERFRAMES CHECK] ${e}`),
    ].join("\n");

    logs.push(`[repair round ${repairRoundsUsed}] Fixing:\n${repairInstructions}`);
    const repairStart = Date.now();
    const fixedRaw = await geminiChat(
      params.model,
      [
        { role: "system", content: params.systemPrompt },
        {
          role: "user",
          content: `Fix ALL issues below in this HyperFrames HTML composition and return ONLY the complete fixed <!DOCTYPE html>...</html> document.\n\nISSUES TO FIX:\n${repairInstructions}\n\nCURRENT HTML:\n${currentHtml}`,
        },
      ],
      false,
      false,
      {
        models: [params.model, "gemini-4-hydrogen"],
        thinkingLevel: "medium",
        temperature: 0.3,
        timeoutMs: 210_000,
        flexTimeoutMs: 150_000,
      },
    );
    llmMs += Date.now() - repairStart;
    currentHtml = extractHtmlFromLlmOutput(fixedRaw);
    await fs.writeFile(htmlPath, currentHtml, "utf-8");
  }

  // Real Deterministic MP4 Render via HyperFrames CLI
  const renderStart = Date.now();
  const absOutMp4 = path.resolve(params.outputMp4Path);
  await fs.mkdir(path.dirname(absOutMp4), { recursive: true });

  const hasAudio = Boolean(
    params.audioMp3Path && (await fs.stat(params.audioMp3Path).then((s) => s.size > 1000).catch(() => false)),
  );
  const renderTargetMp4 = hasAudio ? path.join(params.workDir, "video_silent.mp4") : absOutMp4;

  const renderRes = await runCliCommand({
    cmd: hfBin,
    args: [
      "render",
      params.workDir,
      "--output",
      renderTargetMp4,
      "--fps",
      String(params.fps),
      "--quality",
      params.quality,
    ],
    cwd: params.engineDir,
    timeoutMs: 15 * 60 * 1000,
  });

  if (renderRes.code !== 0) {
    const renderMs = Date.now() - renderStart;
    logs.push(
      `[render] exit=${renderRes.code} in ${renderMs}ms\n${(renderRes.stdout + "\n" + renderRes.stderr).trim().slice(0, 1200)}`,
    );
    return {
      ok: false,
      mode: params.mode,
      characterEngine: params.characterEngine,
      workDir: params.workDir,
      htmlPath,
      html: currentHtml,
      mp4Path: absOutMp4,
      mp4SizeBytes: 0,
      audioMp3Path: params.audioMp3Path,
      voiceProvider: params.voiceProvider,
      syncedBeats: params.syncedBeats,
      totalDurationSec: params.totalDurationSec,
      fps: params.fps,
      repairRoundsUsed,
      salafiViolationsFixed,
      lintPassed,
      checkPassed,
      timings: { ttsMs: params.ttsMs, llmMs, lintCheckMs, renderMs, totalMs: Date.now() - params.tStart },
      logs,
      error: `HyperFrames render failed (exit ${renderRes.code}): ${renderRes.stderr || renderRes.stdout}`,
    };
  }

  // Mux studio Bulgarian voiceover cleanly into the rendered 1080x1920 MP4 (AAC 192k stereo + faststart)
  if (hasAudio && params.audioMp3Path) {
    const muxRes = await runCliCommand({
      cmd: resolveFfmpegBin(),
      args: [
        "-y",
        "-i",
        renderTargetMp4,
        "-i",
        params.audioMp3Path,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-ar",
        "44100",
        "-ac",
        "2",
        "-movflags",
        "+faststart",
        absOutMp4,
      ],
      cwd: params.workDir,
      timeoutMs: 60_000,
    });
    if (muxRes.code !== 0) {
      logs.push(`[mux] WARNING: FFmpeg audio mux failed (${muxRes.stderr.slice(0, 250)}), keeping silent video.`);
      await fs.copyFile(renderTargetMp4, absOutMp4);
    } else {
      logs.push(`[mux] Muxed Bulgarian studio voiceover (${params.voiceProvider || "narration.mp3"}) into ${absOutMp4}`);
      await fs.unlink(renderTargetMp4).catch(() => {});
    }
  }

  const renderMs = Date.now() - renderStart;
  logs.push(
    `[render] exit=${renderRes.code} in ${renderMs}ms\n${(renderRes.stdout + "\n" + renderRes.stderr).trim().slice(0, 1200)}`,
  );

  const stat = await fs.stat(absOutMp4);
  let contactSheetPath: string | undefined;

  if (params.extractContactSheetPath) {
    const absSheet = path.resolve(params.extractContactSheetPath);
    await fs.mkdir(path.dirname(absSheet), { recursive: true });
    const sampleFps = Number((9 / Math.max(1, params.totalDurationSec)).toFixed(4));
    const sheetRes = await runCliCommand({
      cmd: resolveFfmpegBin(),
      args: [
        "-y",
        "-i",
        absOutMp4,
        "-vf",
        `fps=${sampleFps},scale=360:640,tile=3x3`,
        "-frames:v",
        "1",
        absSheet,
      ],
      cwd: params.workDir,
      timeoutMs: 30_000,
    });
    if (sheetRes.code === 0) {
      contactSheetPath = absSheet;
      logs.push(`[qa] Extracted 3x3 contact sheet to ${absSheet}`);
    }
  }

  return {
    ok: true,
    mode: params.mode,
    characterEngine: params.characterEngine,
    cinemaStyle: params.cinemaStyle,
    workDir: params.workDir,
    htmlPath,
    html: currentHtml,
    mp4Path: absOutMp4,
    mp4SizeBytes: stat.size,
    audioMp3Path: hasAudio ? params.audioMp3Path : undefined,
    voiceProvider: hasAudio ? params.voiceProvider : undefined,
    syncedBeats: params.syncedBeats,
    contactSheetPath,
    totalDurationSec: params.totalDurationSec,
    fps: params.fps,
    repairRoundsUsed,
    salafiViolationsFixed,
    lintPassed,
    checkPassed,
    timings: {
      ttsMs: params.ttsMs,
      llmMs,
      lintCheckMs,
      renderMs,
      totalMs: Date.now() - params.tStart,
    },
    logs,
  };
}

/**
 * Generates a brand-new live HyperFrames HTML+SVG+GSAP animation (defaulting to Variant B:
 * hybrid Sabr 2D IK character rig + live HyperFrames world at 60fps), synthesizes Bulgarian studio
 * voiceover synced per beat, audits Salafi Halal + TikTok safe zones, and renders a 1080x1920 MP4.
 */
export async function generateAndRenderHyperFramesLiveVideo(
  req: HyperFramesLiveRequest,
): Promise<HyperFramesLiveResult> {
  const path = await import("node:path");
  const os = await import("node:os");

  const tStart = Date.now();
  const mode: SalafiInspectionMode = req.mode ?? "dawah";
  const characterEngine: HyperFramesCharacterEngine = req.characterEngine ?? "sabr_ik_canvas";
  const cinemaStyle: HyperFramesCinemaStyle = req.cinemaStyle ?? "standard_2d";
  const fps = req.fps ?? 60;
  const quality = req.quality ?? "looks";
  const watermark = req.watermark ?? (mode === "dawah" ? "@ORHAN.ISLAM" : "NURPAZAR.COM");
  const maxRepairRounds = req.maxRepairRounds ?? 1;
  const voiceEnabled = req.voiceEnabled !== false;

  const rawBeats =
    req.beats && req.beats.length > 0
      ? req.beats
      : splitScriptIntoHyperFramesBeats(req.scriptText, req.totalDurationSec ?? 10.5);

  const repoRoot = process.cwd();
  const engineDir = path.resolve(repoRoot, "hyperframes-engine");
  const workDir =
    req.workDir ??
    path.join(os.tmpdir(), `hyperframes_live_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  await prepareWorkDirAssets({ repoRoot, engineDir, workDir, mode, characterEngine, cinemaStyle });

  // Synthesize studio Bulgarian voiceover FIRST so every scene matches the EXACT spoken duration!
  let beats = rawBeats;
  let totalDurationSec = Number(
    (
      req.totalDurationSec ??
      beats.reduce((max, b) => Math.max(max, b.startSec + b.durationSec), 0)
    ).toFixed(2),
  );
  let audioMp3Path: string | undefined;
  let voiceProvider: string | undefined;
  let ttsMs = 0;
  const preLogs: string[] = [];

  if (voiceEnabled) {
    const narration = await synthesizeBeatsNarration({
      beats: rawBeats,
      mode,
      workDir,
      voiceName: req.voiceName,
    });
    beats = narration.syncedBeats;
    totalDurationSec = narration.totalDurationSec;
    audioMp3Path = narration.audioMp3Path;
    voiceProvider = narration.voiceProvider;
    ttsMs = narration.ttsMs;
    preLogs.push(...narration.logs);
  }

  const model = req.model ?? "gemini-4-neon";
  const systemPrompt = buildHyperFramesSystemPrompt({ mode, characterEngine, cinemaStyle, watermark });
  const userPrompt = buildUserPrompt({
    title: req.title,
    beats,
    totalDurationSec,
    mode,
    characterEngine,
    cinemaStyle,
  });

  const llmStart = Date.now();
  const rawHtml = await geminiChat(
    model,
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    false,
    false,
    {
      models: [model, "gemini-4-hydrogen"],
      thinkingLevel: "high",
      temperature: 0.6,
      timeoutMs: 240_000,
      flexTimeoutMs: 180_000,
    },
  );
  const llmMs = Date.now() - llmStart;
  const initialHtml = extractHtmlFromLlmOutput(rawHtml);

  return auditRepairAndRenderHtml({
    initialHtml,
    llmMsInitial: llmMs,
    ttsMs,
    audioMp3Path,
    voiceProvider,
    syncedBeats: beats,
    mode,
    characterEngine,
    cinemaStyle,
    scriptText: req.scriptText,
    systemPrompt,
    model,
    maxRepairRounds,
    workDir,
    engineDir,
    outputMp4Path: req.outputMp4Path,
    extractContactSheetPath: req.extractContactSheetPath,
    totalDurationSec,
    fps,
    quality,
    tStart,
    initialLogs: [
      ...preLogs,
      `[codegen] Generated HyperFrames HTML (${characterEngine}, ${cinemaStyle}, ${fps}fps, ${initialHtml.length} chars) in ${llmMs}ms`,
    ],
  });
}

/**
 * Interactive AI Chat Editor: takes an existing HyperFrames HTML composition + ANY natural
 * Bulgarian (or English) instruction from the user, modifies the animation live on the spot
 * (including switching between Variant A "svg_rig", Variant B "sabr_ik_canvas", "none", or "cinema_2_5d"),
 * preserves or synthesizes Bulgarian voiceover, enforces Salafi Halal + TikTok safe zones,
 * and renders the updated 1080x1920 MP4!
 */
export async function editHyperFramesLiveVideo(
  req: HyperFramesLiveEditRequest,
): Promise<HyperFramesLiveResult> {
  const path = await import("node:path");
  const os = await import("node:os");
  const fs = (await import("node:fs")).promises;

  const tStart = Date.now();
  const mode: SalafiInspectionMode = req.mode ?? "dawah";
  const explicitFromInstruction = hasExplicitCharacterRequest(req.instruction);
  const characterEngine: HyperFramesCharacterEngine =
    explicitFromInstruction ?? req.characterEngine ?? "sabr_ik_canvas";
  const inferredCinemaStyle: HyperFramesCinemaStyle =
    req.cinemaStyle ??
    (/2\.5\s*d|диорама|diorama|tanzil|кино\s*режим|паралакс|parallax|cinema_2_5d/i.test(req.instruction)
      ? "cinema_2_5d"
      : "standard_2d");
  const fps = req.fps ?? 60;
  const quality = req.quality ?? "looks";
  const watermark = req.watermark ?? (mode === "dawah" ? "@ORHAN.ISLAM" : "NURPAZAR.COM");
  const maxRepairRounds = req.maxRepairRounds ?? 1;
  const voiceEnabled = req.voiceEnabled !== false;

  const durationMatch = req.currentHtml.match(/data-duration\s*=\s*["']([0-9.]+)["']/i);
  let totalDurationSec = Number(
    (req.totalDurationSec ?? (durationMatch ? parseFloat(durationMatch[1]) : 10.5)).toFixed(2),
  );

  const repoRoot = process.cwd();
  const engineDir = path.resolve(repoRoot, "hyperframes-engine");
  const workDir =
    req.workDir ??
    path.join(os.tmpdir(), `hyperframes_edit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  await prepareWorkDirAssets({ repoRoot, engineDir, workDir, mode, characterEngine, cinemaStyle: inferredCinemaStyle });

  // Preserve existing narration.mp3 OR synthesize voiceover if the original slot was silent!
  let audioMp3Path: string | undefined;
  let voiceProvider: string | undefined;
  let ttsMs = 0;
  const preLogs: string[] = [];

  if (req.existingAudioPath) {
    const exists = await fs.stat(req.existingAudioPath).then((s) => s.size > 1000).catch(() => false);
    if (exists) {
      const targetAudio = path.join(workDir, "narration.mp3");
      if (path.resolve(req.existingAudioPath) !== path.resolve(targetAudio)) {
        await fs.copyFile(req.existingAudioPath, targetAudio);
      }
      audioMp3Path = targetAudio;
      voiceProvider = "preserved";
      preLogs.push(`[tts] Preserved existing Bulgarian voiceover (${req.existingAudioPath})`);
    }
  }

  let timingUpdateNote = "";
  if (!audioMp3Path && voiceEnabled && req.scriptText && req.scriptText.trim().length >= 6) {
    const fallbackBeats = splitScriptIntoHyperFramesBeats(req.scriptText, totalDurationSec);
    const narration = await synthesizeBeatsNarration({
      beats: fallbackBeats,
      mode,
      workDir,
      voiceName: req.voiceName,
    });
    if (narration.audioMp3Path) {
      audioMp3Path = narration.audioMp3Path;
      voiceProvider = narration.voiceProvider;
      ttsMs = narration.ttsMs;
      totalDurationSec = narration.totalDurationSec;
      preLogs.push(...narration.logs);
      const beatSchedule = narration.syncedBeats
        .map((b, idx) => `Scene ${idx}: data-start="${b.startSec}" data-duration="${b.durationSec}"`)
        .join("; ");
      timingUpdateNote = `\nAUDIO TIMING UPDATE (IMPORTANT): Bulgarian voiceover was newly synthesized (${totalDurationSec}s total). Update data-duration="${totalDurationSec}" on #stage and align scene/GSAP timings to: ${beatSchedule}.`;
    }
  }

  const model = req.model ?? "gemini-4-neon";
  const systemPrompt = buildHyperFramesSystemPrompt({
    mode,
    characterEngine,
    cinemaStyle: inferredCinemaStyle,
    watermark,
  });

  const messages: ChatMessage[] = [{ role: "system", content: systemPrompt }];
  if (req.chatHistory && req.chatHistory.length > 0) {
    for (const m of req.chatHistory.slice(-6)) {
      messages.push({ role: m.role, content: m.content });
    }
  }
  const characterMigrationNote =
    characterEngine === "sabr_ik_canvas"
      ? inferredCinemaStyle === "cinema_2_5d"
        ? `\nMANDATORY CHARACTER LAYER (Variant B — Sabr 2D IK Rig, WORLD-PROPORTIONAL IN 2.5D):
- Load <script src="./sabr-rig-browser.js"></script> in <head>.
- Add a dedicated transparent <canvas id="sabr-actor-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;z-index:20;"></canvas> inside #stage ABOVE #diorama-25d-canvas (z-index:10) and BELOW captions (z-index:30).
- CRITICAL WORLD PROPORTION: NEVER use giant scale >= 1.0 in cinema_2_5d (at scale 1.0 the hero is 340px tall — taller than houses and trees!). Anchor the hero to each scene's live 3D camera using \`window.Diorama25D.projectActor(wx, wy, wz, activeCam, { humanHeightUnits: 128 })\` (producing world-proportional \`scale: 0.48..0.62\`, ~165–205px tall) AND make 2.5D arches (\`h: 210..270\`), trees (\`scale: 1.45..1.90\`), and stone courtyards (\`w: 360..460, d: 320..420\`) genuinely taller/larger than the hero!
- Create ACTOR_SCENES matching EVERY scene's [start, end] with expressive, varied Sabr 2D IK actions (e.g. "lantern_walk", "dua_raised", "gaze_horizon_contemplate", "stand_humble", "walk_storm", "plant_olive_sapling", "set_down_burden_relief", "cradle_light", "open_sanctuary_doors").
- Set action: null ONLY on Sacred Lock beats (Quran Ayah, Prophet (с.а.с.), Angels, Sahabah) — ALL other beats MUST show the live animated character!
- Call BOTH the 2.5D background renderer AND renderActorsAt(tl.time()) inside tl's onUpdate callback.`
        : `\nMANDATORY CHARACTER LAYER (Variant B — Sabr 2D IK Rig):
- Load <script src="./sabr-rig-browser.js"></script> in <head>.
- Add a dedicated transparent <canvas id="sabr-actor-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;z-index:20;"></canvas> inside #stage ABOVE the background scenes (z-index:10) and BELOW captions (z-index:30).
- Create ACTOR_SCENES matching EVERY scene's [start, end] with expressive, varied Sabr 2D IK actions at floorY: 1380, x: 470, scale: 1.08..1.14 (or obey user's explicit size request!).
- Set action: null ONLY on Sacred Lock beats (Quran Ayah, Prophet (с.а.с.), Angels, Sahabah).
- Call renderActorsAt(tl.time()) inside tl's onUpdate callback.`
      : characterEngine === "svg_rig"
        ? `\nMANDATORY CHARACTER LAYER (Variant A — Faceless Articulated SVG Rig):
- Add <g data-sabr-svg-rig="true" class="hero-rig"> ${inferredCinemaStyle === "cinema_2_5d" ? "scaled proportionally (~180–210px tall, smaller than 2.5D arches/trees)" : "standing at x=470, y=1380"} on all non-sacred scenes and animate limbs/body smoothly with GSAP.`
        : "";

  messages.push({
    role: "user",
    content: `Apply the user's live edit request below to the existing HyperFrames HTML composition.
ALWAYS honor the user's explicit visual, proportion, sizing, and framing requests in USER EDIT REQUEST!
Target characterEngine: "${characterEngine}" (keep or convert the hero layer to match this characterEngine!).
Target cinemaStyle: "${inferredCinemaStyle}"${
      inferredCinemaStyle === "cinema_2_5d"
        ? mode === "commercial_ad"
          ? ' (LIVE SECULAR 2.5D LOW-POLY 3D BOUTIQUE MODE — 0% RELIGION! Load <script src="./diorama-25d-browser.js"></script>, render <canvas id="diorama-25d-canvas" width="1080" height="1920"> inside tl onUpdate via window.Diorama25D AND showcase real local product photos from ./products/ with warm boutique lighting and clean floating 2-color white+gold typography with NO dark glass boxes!)'
          : ' (LIVE 2.5D CINEMATIC WORLDS via window.Diorama25D on <canvas id="diorama-25d-canvas" width="1080" height="1920" style="...z-index:10">: frame grounded, architecturally scaled worlds — tall arches h:210..270, tall trees scale:1.45..1.90, spacious stone courtyards, sunset hills, desert oasis, ocean dawn, starry ridge, open Mushaf on Sacred Lock beats — do NOT repeat tiny floating architectural block-building pads! Keep clean floating 2-color white+gold typography with NO dark glass boxes!)'
        : ""
    }.${characterMigrationNote}
Keep ALL HyperFrames technical rules, Salafi Halal guardrails, and STRICT TikTok 9:16 safe zones (top >= 295px for captions, left: 72px width: 818px, .watermark top: 1430px) intact.${timingUpdateNote}
Return ONLY the complete updated <!DOCTYPE html>...</html> document.

USER EDIT REQUEST:
${req.instruction}

CURRENT HTML:
${req.currentHtml}`,
  });

  const llmStart = Date.now();
  const rawHtml = await geminiChat(model, messages, false, false, {
    models: [model, "gemini-4-hydrogen"],
    thinkingLevel: "high",
    temperature: 0.45,
    timeoutMs: 240_000,
    flexTimeoutMs: 180_000,
  });
  const llmMs = Date.now() - llmStart;
  const updatedHtml = extractHtmlFromLlmOutput(rawHtml);

  return auditRepairAndRenderHtml({
    initialHtml: updatedHtml,
    llmMsInitial: llmMs,
    ttsMs,
    audioMp3Path,
    voiceProvider,
    mode,
    characterEngine,
    cinemaStyle: inferredCinemaStyle,
    scriptText: req.scriptText ?? req.instruction,
    systemPrompt,
    model,
    maxRepairRounds,
    workDir,
    engineDir,
    outputMp4Path: req.outputMp4Path,
    extractContactSheetPath: req.extractContactSheetPath,
    totalDurationSec,
    fps,
    quality,
    tStart,
    initialLogs: [
      ...preLogs,
      `[chat-edit] Applied live instruction ("${req.instruction.slice(0, 90)}") -> engine=${characterEngine}, cinema=${inferredCinemaStyle}, fps=${fps} (${updatedHtml.length} chars) in ${llmMs}ms`,
    ],
  });
}
