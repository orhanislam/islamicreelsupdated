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
  totalDurationSec?: number;
  fps?: 30 | 60;
  quality?: "draft" | "looks" | "standard" | "high" | "delivery";
  watermark?: string;
  maxRepairRounds?: number;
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
  totalDurationSec?: number;
  fps?: 30 | 60;
  quality?: "draft" | "looks" | "standard" | "high" | "delivery";
  watermark?: string;
  maxRepairRounds?: number;
  outputMp4Path: string;
  workDir?: string;
  extractContactSheetPath?: string;
  model?: string;
}

export interface HyperFramesLiveResult {
  ok: boolean;
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  workDir: string;
  htmlPath: string;
  html: string;
  mp4Path: string;
  mp4SizeBytes: number;
  contactSheetPath?: string;
  totalDurationSec: number;
  fps: number;
  repairRoundsUsed: number;
  salafiViolationsFixed: number;
  lintPassed: boolean;
  checkPassed: boolean;
  timings: {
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
 * Extracts raw HTML from an LLM response (stripping markdown fences if present).
 */
export function extractHtmlFromLlmOutput(raw: string): string {
  const fenced = raw.match(/```(?:html)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : raw).trim();
  const docStart = candidate.search(/<!doctype\s+html|<html/i);
  return docStart >= 0 ? candidate.slice(docStart).trim() : candidate;
}

/**
 * Validates both Salafi Halal compliance and the HyperFrames structural contract deterministically.
 */
export function validateHyperFramesHtml(params: {
  html: string;
  mode: SalafiInspectionMode;
  characterEngine?: HyperFramesCharacterEngine;
  scriptText: string;
}): {
  salafiViolations: SalafiBeatViolation[];
  structuralErrors: string[];
} {
  const { html, mode, scriptText, characterEngine = "sabr_ik_canvas" } = params;
  // Normalize benign CSS/SVG/rig tokens that contain substrings like "face" or "portrait"
  const htmlForSalafiAudit = html
    .replace(/@font-face\b/gi, "@font_rule")
    .replace(/\bbackface-visibility\b/gi, "back_vis")
    .replace(/\borientation\s*:\s*portrait\b/gi, "orientation: vertical")
    .replace(/\bfaceless\b/gi, "blank_head");

  const salafiViolations = inspectSalafiCodeAndTextDeterministically({
    mode,
    beatIndex: 0,
    code: htmlForSalafiAudit,
    spokenText: scriptText,
    badgeOrCaptionText: "",
    allowActor: characterEngine !== "none",
  });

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
  if (/<svg[\s\S]*?<\/svg>/i.test(html) === false) {
    structuralErrors.push("Composition must include rich custom inline <svg> artwork (not text-only slides).");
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

function buildCharacterEnginePromptBlock(characterEngine: HyperFramesCharacterEngine, mode: SalafiInspectionMode): string {
  if (characterEngine === "none") {
    return `CHARACTER MODE: NONE (Pure Inanimate Architecture, Sacred Geometry, Light & Objects)
- ZERO human beings or silhouettes anywhere in any scene.`;
  }

  if (characterEngine === "sabr_ik_canvas") {
    const styleNote =
      mode === "dawah"
        ? `style: "cel_outlined" (or "void_glow" for dramatic obsidian night), kufiColor: "gold" | "emerald" | "terracotta", garmentColor: "ivory" | "sand" | "emerald" | "navy", garmentMode: "flowing_thobe"`
        : `style: "cel_outlined", kufiColor: "none", garmentColor: "slate" | "navy" | "ivory", garmentMode: "travel_tunic"`;

    return `CHARACTER MODE: VARIANT B — HYBRID SABR 2D IK CANVAS RIG (641 PRO ACTIONS INSIDE HYPERFRAMES!)
You MUST integrate the studio's real 60fps Sabr 2D IK character engine seamlessly inside your HyperFrames world:
1. Load the local rig bundle in <head> right after gsap.min.js:
   <script src="./sabr-rig-browser.js"></script>
2. Place ONE shared transparent 1080×1920 <canvas> layer inside #stage (above the SVG background scenes, BELOW the top captions!):
   <canvas id="sabr-actor-canvas" width="1080" height="1920" style="position:absolute;inset:0;width:1080px;height:1920px;pointer-events:none;z-index:20;"></canvas>
   Give every scene's caption box z-index: 30 so Bulgarian captions ALWAYS stay crisp on top, and every scene's architectural/geometric SVG z-index: 10 behind the hero!
3. Draw a visible ground/floor horizon line in your SVG architecture at y = 1440px (inside the safe zone, well above y = 1620px!) so the hero's feet stand solidly on the marble/courtyard floor with ZERO floating!
4. Define a scene-actor schedule array in JS matching each timed scene's [start, end] and call \`window.SabrRig.drawSabr2DStickman(ctx, opts)\` inside the GSAP timeline's \`onUpdate\` hook!
   EXACT WORKING PATTERN (follow this closely so HyperFrames frame-by-frame seeking is 100% deterministic!):
   \`\`\`js
   const actorCanvas = document.getElementById('sabr-actor-canvas');
   const actorCtx = actorCanvas.getContext('2d');
   const ACTOR_SCENES = [
     // For scenes where allowCharacter is true:
     { start: 0, end: 3.5, action: 'lantern_walk', x: 520, floorY: 1440, scale: 1.25, facing: 1, style: 'cel_outlined', kufiColor: 'gold', garmentColor: 'ivory', garmentMode: 'flowing_thobe', drawReflection: true },
     { start: 3.5, end: 7.0, action: 'dua_raised', x: 520, floorY: 1440, scale: 1.28, facing: 1, style: 'cel_outlined', kufiColor: 'gold', garmentColor: 'emerald', garmentMode: 'flowing_thobe', drawReflection: true },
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
5. Style guidelines for Variant B: ${styleNote}.
6. SACRED LOCK (MANDATORY): Whenever a scene has \`allowCharacter: false\` (e.g., Quran Ayah, Prophet ﷺ, Angels, Sahabah), DO NOT include it in ACTOR_SCENES (set \`action: null\`) — show ONLY pure majestic inanimate SVG art (Mushaf on rehal, light shafts, architecture, geometry)!
${CURATED_SABR_IK_ACTIONS_PROMPT_LIST}`;
  }

  // Variant A: Locked Faceless Articulated SVG+GSAP Rig
  return `CHARACTER MODE: VARIANT A — LOCKED SALAFI HALAL ARTICULATED SVG + GSAP HERO RIG
For every scene where \`allowCharacter: true\`, include a crisp, stylized, 100% BLANK-HEADED male silhouette hero built as an articulated inline SVG group \`<g data-sabr-svg-rig="true" class="hero-rig">\` standing solidly on the floor (y = 1440px, height ~380px) and animate its articulated parts smoothly with GSAP \`tl.fromTo(...)\` / \`tl.to(...)\`:
- **STRICT ANATOMY LOCK (ZERO TASWIR):**
  • Head MUST be a 100% smooth, blank alabaster/ivory oval/circle (\`<circle cx="0" cy="-315" r="34" fill="url(#heroSkinGrad)" stroke="#0B0E14" stroke-width="5"/>\`) with **ABSOLUTELY ZERO eyes, ZERO eyebrows, ZERO nose, ZERO mouth, ZERO ears, ZERO beard lines, ZERO facial marks**!
  • ${mode === "dawah" ? "Add a clean fitted golden dome Kufi cap on top of the blank head and a modest flowing ivory/emerald thobe silhouette with soft directional rim-light." : "No religious cap/thobe — clean modern smart-casual tunic silhouette."}
  • Separate articulated SVG sub-groups with explicit \`transform-origin\` at joints so GSAP rotates them naturally:
    - \`g.hero-torso\` (gentle breathing sway & subtle forward/back lean)
    - \`g.hero-head\` (gentle contemplative nod/gaze — NO facial elements inside!)
    - \`g.hero-arm-back\` + \`g.hero-forearm-back\` & \`g.hero-arm-front\` + \`g.hero-forearm-front\` (rounded mitten hand caps — ZERO separated fingers! Animate raising hands for Dua, holding a glowing lantern, or natural walking swing!)
    - \`g.hero-leg-back\` & \`g.hero-leg-front\` (rounded shoe caps planted solidly on floorY=1440 with a soft elliptical floor shadow beneath)
- **SACRED LOCK (MANDATORY):** On any scene where \`allowCharacter: false\` (Quran Ayah, Prophet ﷺ, Angels, Sahabah), DO NOT draw \`hero-rig\` at all — render ONLY pure inanimate sacred architecture, Mushaf on rehal, light shafts, and geometry!`;
}

function buildHyperFramesSystemPrompt(params: {
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
  watermark: string;
}): string {
  const { mode, characterEngine, watermark } = params;
  const complianceBlock =
    mode === "dawah"
      ? `STRICT SALAFI HALAL VISUAL RULES (NON-NEGOTIABLE):
- ZERO facial features (NO eyes, NO eyebrows, NO nose, NO mouth, NO ears, NO separated fingers).
- ZERO women/female silhouettes.
- ZERO animals, ZERO birds, ZERO butterflies, ZERO insects, ZERO living creatures with souls.
- ZERO tasbih / prayer beads / misbaha.
- ZERO Aladdin / genie magic oil lamps (ONLY authentic hanging geometric brass mosque lanterns / qandils).
- ZERO musical instruments, notes, crosses, evil-eye/nazar, zodiac/occult symbols.
- USE rich, museum-grade inanimate Islamic backdrops: Andalusian/Ottoman marble arches, glowing brass lanterns, 8/12-point Islamic girih star geometry with SVG pathLength="100" draw-on, open parchment Mushaf on carved walnut rehal, starry obsidian night sky, volumetric dawn light shafts, reflective courtyard marble floor at y=1440px.
- Subtle bottom-center watermark at y=1690px (inside TikTok safe zone): "${watermark}" in small tracked uppercase gold (opacity 0.58).`
      : `STRICT 100% SECULAR COMMERCIAL VISUAL RULES (NUR PAZAR):
- ZERO religious imagery, mosques, arches, crescents, Arabic calligraphy, or religious words.
- Modern luxury editorial e-commerce motion graphics: glassmorphism cards, golden amber/emerald bokeh, abstract scent waves, crisp Bulgarian product typography, clean geometric accents.`;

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
   body { margin: 0; padding: 0; width: 1080px; height: 1920px; overflow: hidden; background: #060B14; }
   <div id="stage" data-composition-id="main" data-start="0" data-width="1080" data-height="1920" data-duration="TOTAL_SECONDS" style="position:relative;width:1080px;height:1920px;overflow:hidden;">
4. Place a persistent full-bleed animated background layer inside #stage with position:absolute; inset:0;.
5. Each scene is a contiguous timed clip inside #stage:
   <section id="scene-0" class="clip scene" data-start="0" data-duration="3.5" data-track-index="1" style="position:absolute;inset:0;width:1080px;height:1920px;overflow:hidden;">
   Each scene's [data-start, data-start + data-duration] must tile cleanly across 0 .. TOTAL_SECONDS with ZERO gaps.
6. Seekable GSAP timeline:
   const tl = gsap.timeline({ paused: true, ... });
   // Animate EVERY element using tl.fromTo(...) or tl.to(...) with explicit absolute timestamps in seconds!
   // NEVER use tl.from(...)! NEVER use CSS @keyframes or requestAnimationFrame or setInterval for primary motion!
   // Always add a root progress tween from 0 to TOTAL_SECONDS so tl.duration() === TOTAL_SECONDS and onUpdate fires on every frame.
   window.__timelines = window.__timelines || {};
   window.__timelines.main = tl;
7. TIKTOK 9:16 SAFE ZONE & TYPOGRAPHY (CRITICAL):
   - Keep ALL headlines, captions, and focal artwork inside safe margins: left >= 72px, right <= 910px (leave right 170px clear for TikTok like/comment buttons!), top >= 220px, bottom <= 1620px (leave bottom 300px clear for TikTok caption UI).
   - Put bold Bulgarian captions in the clean upper-center safe band (y: 230px..560px, z-index: 30) and the visual stage + hero in the rich center/lower-middle stage (y: 620px..1480px) so text and artwork NEVER collide!
   - NEVER abbreviate or mangle Bulgarian text — keep exact Cyrillic spelling from the beats.

${buildCharacterEnginePromptBlock(characterEngine, mode)}

${complianceBlock}

VISUAL QUALITY BAR & MULTI-SCENE SCALABILITY (UNLIMITED SCENES):
- Studio-grade obsidian-emerald-midnight layered gradients, warm volumetric light rays, crisp multi-layered inline SVGs with gold metallic linearGradients, glowing dust motes animated via GSAP fromTo, architectural marble floor at y=1440px, smooth power3.out entrances, continuous floating/breathing mid-scene motion, and clean fade transitions between scenes.
- When there are many scenes (e.g. 6 to 25+ scenes for a full in-depth explanation), keep the HTML/JS clean, modular, and concise: put shared SVG <defs> gradients in a single hidden <svg width="0" height="0"> once, use clean CSS utility classes for captions/badges, and animate all scenes cleanly in a loop or structured timeline so EVERY single scene is distinct, visually rich, and never truncated!`;
}

function buildUserPrompt(params: {
  title: string;
  beats: HyperFramesLiveBeat[];
  totalDurationSec: number;
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
}): string {
  const beatsDesc = params.beats
    .map((b, i) => {
      const allowChar =
        params.characterEngine === "none"
          ? false
          : b.allowCharacter !== undefined
            ? b.allowCharacter
            : !isBeatSacredLocked(b.text);
      return `Scene ${i} (id="scene-${i}", data-start="${b.startSec}", data-duration="${b.durationSec}", allowCharacter=${allowChar}):
  Bulgarian text: "${b.text}"${
        b.visualDirection ? `\n  Visual metaphor hint: ${b.visualDirection}` : ""
      }${
        allowChar && b.suggestedAction
          ? `\n  Suggested hero action: "${b.suggestedAction}"`
          : !allowChar
            ? `\n  SACRED LOCK: ZERO human character on this scene — pure inanimate sacred artwork only!`
            : ""
      }`;
    })
    .join("\n\n");

  return `Create a breathtaking ${params.totalDurationSec}-second 1080×1920 vertical HyperFrames HTML composition for this Bulgarian ${
    params.mode === "dawah" ? "Salafi Halal Islamic Reminder" : "Nur Pazar Commercial"
  } Reel using characterEngine="${params.characterEngine}".

Title / Theme: "${params.title}"
Total Duration: ${params.totalDurationSec} seconds

Exact Timed Scenes (invent a DISTINCT, bespoke inline SVG environment for EACH scene that literally illustrates its Bulgarian sentence, with a visible architectural floor at y=1440px on scenes where allowCharacter=true):
${beatsDesc}

Remember:
- Exact root: <div id="stage" data-composition-id="main" data-start="0" data-width="1080" data-height="1920" data-duration="${params.totalDurationSec}">
- Load local <script src="./gsap.min.js"></script>${
    params.characterEngine === "sabr_ik_canvas"
      ? '\n- Load local <script src="./sabr-rig-browser.js"></script> and render the real Sabr 2D IK character on <canvas id="sabr-actor-canvas" width="1080" height="1920"> inside tl onUpdate!'
      : params.characterEngine === "svg_rig"
        ? '\n- Include the locked 100% blank-headed articulated SVG hero (<g data-sabr-svg-rig="true">) on allowCharacter=true scenes and animate its limbs/lantern/body smoothly with GSAP!'
        : ""
  }
- Register window.__timelines.main = tl with paused: true
- Use ONLY tl.fromTo(...) and tl.to(...) (NO tl.from)
- Zero text/artwork overlap: Bulgarian captions in top safe band (y: 230–550px, left: 72px, width: 830px, z-index: 30), visual scene + hero in middle stage (y: 620–1480px).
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

async function prepareWorkDirAssets(params: {
  repoRoot: string;
  engineDir: string;
  workDir: string;
  characterEngine: HyperFramesCharacterEngine;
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

async function auditRepairAndRenderHtml(params: {
  initialHtml: string;
  llmMsInitial: number;
  mode: SalafiInspectionMode;
  characterEngine: HyperFramesCharacterEngine;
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
          totalDurationSec: params.totalDurationSec,
          fps: params.fps,
          repairRoundsUsed,
          salafiViolationsFixed,
          lintPassed,
          checkPassed,
          timings: { llmMs, lintCheckMs, renderMs: 0, totalMs: Date.now() - params.tStart },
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
      { temperature: 0.3, timeoutMs: 150_000, serviceTier: "standard" },
    );
    llmMs += Date.now() - repairStart;
    currentHtml = extractHtmlFromLlmOutput(fixedRaw);
    await fs.writeFile(htmlPath, currentHtml, "utf-8");
  }

  // Real Deterministic MP4 Render via HyperFrames CLI
  const renderStart = Date.now();
  const absOutMp4 = path.resolve(params.outputMp4Path);
  await fs.mkdir(path.dirname(absOutMp4), { recursive: true });
  const renderRes = await runCliCommand({
    cmd: hfBin,
    args: [
      "render",
      params.workDir,
      "--output",
      absOutMp4,
      "--fps",
      String(params.fps),
      "--quality",
      params.quality,
    ],
    cwd: params.engineDir,
    timeoutMs: 15 * 60 * 1000,
  });
  const renderMs = Date.now() - renderStart;
  logs.push(
    `[render] exit=${renderRes.code} in ${renderMs}ms\n${(renderRes.stdout + "\n" + renderRes.stderr).trim().slice(0, 1200)}`,
  );

  if (renderRes.code !== 0) {
    return {
      ok: false,
      mode: params.mode,
      characterEngine: params.characterEngine,
      workDir: params.workDir,
      htmlPath,
      html: currentHtml,
      mp4Path: absOutMp4,
      mp4SizeBytes: 0,
      totalDurationSec: params.totalDurationSec,
      fps: params.fps,
      repairRoundsUsed,
      salafiViolationsFixed,
      lintPassed,
      checkPassed,
      timings: { llmMs, lintCheckMs, renderMs, totalMs: Date.now() - params.tStart },
      logs,
      error: `HyperFrames render failed (exit ${renderRes.code}): ${renderRes.stderr || renderRes.stdout}`,
    };
  }

  const stat = await fs.stat(absOutMp4);
  let contactSheetPath: string | undefined;

  if (params.extractContactSheetPath) {
    const absSheet = path.resolve(params.extractContactSheetPath);
    await fs.mkdir(path.dirname(absSheet), { recursive: true });
    const sampleFps = Number((9 / Math.max(1, params.totalDurationSec)).toFixed(4));
    const sheetRes = await runCliCommand({
      cmd: "ffmpeg",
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
    workDir: params.workDir,
    htmlPath,
    html: currentHtml,
    mp4Path: absOutMp4,
    mp4SizeBytes: stat.size,
    contactSheetPath,
    totalDurationSec: params.totalDurationSec,
    fps: params.fps,
    repairRoundsUsed,
    salafiViolationsFixed,
    lintPassed,
    checkPassed,
    timings: {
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
 * hybrid Sabr 2D IK character rig + live HyperFrames world), audits it, and renders a 1080x1920 MP4.
 */
export async function generateAndRenderHyperFramesLiveVideo(
  req: HyperFramesLiveRequest,
): Promise<HyperFramesLiveResult> {
  const path = await import("node:path");
  const os = await import("node:os");

  const tStart = Date.now();
  const mode: SalafiInspectionMode = req.mode ?? "dawah";
  const characterEngine: HyperFramesCharacterEngine = req.characterEngine ?? "sabr_ik_canvas";
  const fps = req.fps ?? 30;
  const quality = req.quality ?? "looks";
  const watermark = req.watermark ?? (mode === "dawah" ? "@ORHAN.ISLAM" : "NURPAZAR.COM");
  const maxRepairRounds = req.maxRepairRounds ?? 2;
  const beats =
    req.beats && req.beats.length > 0
      ? req.beats
      : splitScriptIntoHyperFramesBeats(req.scriptText, req.totalDurationSec ?? 10.5);
  const totalDurationSec = Number(
    (
      req.totalDurationSec ??
      beats.reduce((max, b) => Math.max(max, b.startSec + b.durationSec), 0)
    ).toFixed(2),
  );

  const repoRoot = process.cwd();
  const engineDir = path.resolve(repoRoot, "hyperframes-engine");
  const workDir =
    req.workDir ??
    path.join(os.tmpdir(), `hyperframes_live_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  await prepareWorkDirAssets({ repoRoot, engineDir, workDir, characterEngine });

  const model = req.model ?? "gemini-2.5-flash";
  const systemPrompt = buildHyperFramesSystemPrompt({ mode, characterEngine, watermark });
  const userPrompt = buildUserPrompt({
    title: req.title,
    beats,
    totalDurationSec,
    mode,
    characterEngine,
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
    { temperature: 0.6, timeoutMs: 150_000, serviceTier: "standard" },
  );
  const llmMs = Date.now() - llmStart;
  const initialHtml = extractHtmlFromLlmOutput(rawHtml);

  return auditRepairAndRenderHtml({
    initialHtml,
    llmMsInitial: llmMs,
    mode,
    characterEngine,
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
      `[codegen] Generated HyperFrames HTML (${characterEngine}, ${initialHtml.length} chars) in ${llmMs}ms`,
    ],
  });
}

/**
 * Interactive AI Chat Editor: takes an existing HyperFrames HTML composition + ANY natural
 * Bulgarian (or English) instruction from the user, modifies the animation live on the spot
 * (including switching between Variant A "svg_rig", Variant B "sabr_ik_canvas", or "none"),
 * runs the Salafi Halal + lint/check + self-repair loop, and renders the updated 1080x1920 MP4!
 */
export async function editHyperFramesLiveVideo(
  req: HyperFramesLiveEditRequest,
): Promise<HyperFramesLiveResult> {
  const path = await import("node:path");
  const os = await import("node:os");

  const tStart = Date.now();
  const mode: SalafiInspectionMode = req.mode ?? "dawah";
  const characterEngine: HyperFramesCharacterEngine = req.characterEngine ?? "sabr_ik_canvas";
  const fps = req.fps ?? 30;
  const quality = req.quality ?? "looks";
  const watermark = req.watermark ?? (mode === "dawah" ? "@ORHAN.ISLAM" : "NURPAZAR.COM");
  const maxRepairRounds = req.maxRepairRounds ?? 2;

  const durationMatch = req.currentHtml.match(/data-duration\s*=\s*["']([0-9.]+)["']/i);
  const totalDurationSec = Number(
    (req.totalDurationSec ?? (durationMatch ? parseFloat(durationMatch[1]) : 10.5)).toFixed(2),
  );

  const repoRoot = process.cwd();
  const engineDir = path.resolve(repoRoot, "hyperframes-engine");
  const workDir =
    req.workDir ??
    path.join(os.tmpdir(), `hyperframes_edit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  await prepareWorkDirAssets({ repoRoot, engineDir, workDir, characterEngine });

  const model = req.model ?? "gemini-2.5-flash";
  const systemPrompt = buildHyperFramesSystemPrompt({ mode, characterEngine, watermark });

  const messages: ChatMessage[] = [{ role: "system", content: systemPrompt }];
  if (req.chatHistory && req.chatHistory.length > 0) {
    for (const m of req.chatHistory.slice(-6)) {
      messages.push({ role: m.role, content: m.content });
    }
  }
  messages.push({
    role: "user",
    content: `Apply the user's live edit request below to the existing HyperFrames HTML composition.
Target characterEngine: "${characterEngine}" (keep or convert the hero layer to match this characterEngine!).
Keep ALL HyperFrames technical rules, Salafi Halal guardrails, and TikTok 9:16 safe zones intact.
Return ONLY the complete updated <!DOCTYPE html>...</html> document.

USER EDIT REQUEST:
${req.instruction}

CURRENT HTML:
${req.currentHtml}`,
  });

  const llmStart = Date.now();
  const rawHtml = await geminiChat(model, messages, false, false, {
    temperature: 0.45,
    timeoutMs: 150_000,
    serviceTier: "standard",
  });
  const llmMs = Date.now() - llmStart;
  const updatedHtml = extractHtmlFromLlmOutput(rawHtml);

  return auditRepairAndRenderHtml({
    initialHtml: updatedHtml,
    llmMsInitial: llmMs,
    mode,
    characterEngine,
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
      `[chat-edit] Applied live instruction ("${req.instruction.slice(0, 90)}") -> engine=${characterEngine} (${updatedHtml.length} chars) in ${llmMs}ms`,
    ],
  });
}
