import { geminiChat } from "./gemini";
import { ALL_BLENDER_3D_STORY_SCENES, type Blender3DStorySceneId } from "./meshy-3d-catalog";
import type { MotionPaletteSpec } from "./motion-graphics-director";
import { requiresSymbolicOnlyAction } from "./real-action-animator";
import { getStage3DProfile } from "./stage-3d-profiles";
import {
  compileLiveShotCode,
  sanitizeLiveShotCode,
  verifyCompiledLiveShotDetailed,
  type LiveShotRuntimeContext,
} from "./motion-live-codegen";
import { sanitizeTheologicalRespect } from "./theological-sanitizer";

/**
 * TWO-AGENT LIVE PER-SENTENCE ANIMATION PIPELINE
 *
 * For EVERY SINGLE spoken sentence in a video, two specialized AI agents work live on the spot:
 *   - AI Agent #1 (Live Frame Prompt Director):
 *       Analyzes each sentence's exact meaning + its calibrated Blender 4.2 Cycles 3D background stage
 *       and invents a brand-new, non-repeating 4-keyframe (`0% -> 33% -> 66% -> 100%`) live animation prompt
 *       with exact 3D floor depth coordinates so actors move INSIDE the 3D world and NEVER collide with rear props.
 *   - AI Agent #2 (Live 30fps Animation Coder):
 *       Reads AI Agent #1's live frame-by-frame prompts and codes brand-new bespoke 30fps JavaScript Canvas
 *       animations on the spot using the 3D-integrated Canvas API, compiles each shot inside a hardened
 *       Node `vm` sandbox, verifies 4 rendered keyframes on `@napi-rs/canvas` (0 errors, visible pixels,
 *       transparent 3D background preservation, genuine frame-to-frame motion, strict Salafi Halal guardrails),
 *       and runs an automatic self-repair pass for any shot that fails validation!
 */

export interface LiveFrameShotPrompt {
  sceneIndex: number;
  shotTitleBg: string;
  /** Exact visual takeaway: what a viewer watching ON MUTE immediately understands from this scene */
  visualExplanationBg?: string;
  /** Concrete visual explainer mechanic chosen for this sentence */
  explainerMechanic?: string;
  /** 1-3 ultra-crisp uppercase Bulgarian callout labels shown right next to animated props/diagrams */
  calloutLabelsBg?: string[];
  /** Exact note on how foreground elements live INSIDE the 3D background without overlapping rear props */
  stageIntegrationNote: string;
  startX: number;
  endX: number;
  /** 0.0 = close foreground (y≈1152, scale≈1.12), 1.0 = deeper midground (y≈1066, scale≈0.80) */
  startDepth: number;
  endDepth: number;
  keyframes: {
    p00_start: string;
    p33_action: string;
    p66_climax: string;
    p100_resolve: string;
  };
  propsAndEffects: string[];
  /** Strict Salafi Halal guardrail: true whenever Prophet/Angel is referenced (0 humans allowed!) */
  symbolicOnly: boolean;
  /** Matched Blender 4.2 Cycles 3D stage rendered behind this shot */
  blenderStoryScene: Blender3DStorySceneId;
}

export interface LiveSentenceInput {
  index: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  spokenText: string;
  headlineTop: string;
  headlineAccent: string;
  blenderStoryScene: Blender3DStorySceneId;
  symbolicOnly?: boolean;
}

export interface LiveAnimationAgentShotResult {
  sceneIndex: number;
  framePrompt: LiveFrameShotPrompt;
  liveCode?: string;
  verified: boolean;
  repaired: boolean;
  diagnostics?: string;
}

export interface LiveAnimationPipelineSummary {
  shots: LiveAnimationAgentShotResult[];
  promptedCount: number;
  verifiedCount: number;
  repairedCount: number;
  elapsedMs: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
}

function extractJsonPayload(raw: string): any | null {
  if (!raw || typeof raw !== "string") return null;
  const stripped = raw
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .trim();
  try {
    return JSON.parse(stripped);
  } catch {
    // Try extracting the outermost JSON object or array
    const objStart = stripped.indexOf("{");
    const objEnd = stripped.lastIndexOf("}");
    if (objStart >= 0 && objEnd > objStart) {
      try {
        return JSON.parse(stripped.slice(objStart, objEnd + 1));
      } catch {}
    }
    const arrStart = stripped.indexOf("[");
    const arrEnd = stripped.lastIndexOf("]");
    if (arrStart >= 0 && arrEnd > arrStart) {
      try {
        return JSON.parse(stripped.slice(arrStart, arrEnd + 1));
      } catch {}
    }
    return null;
  }
}

function buildDeterministicFallbackPrompt(
  sc: LiveSentenceInput,
  symbolicOnly: boolean,
): LiveFrameShotPrompt {
  const profile = getStage3DProfile(sc.blenderStoryScene);
  const sideDir = sc.index % 2 === 0 ? 1 : -1;
  const startX = sideDir > 0 ? 290 : 750;
  const endX = sideDir > 0 ? 640 : 400;
  const startDepth = sc.index % 3 === 0 ? 0.12 : 0.45;
  const endDepth = sc.index % 3 === 0 ? 0.58 : 0.18;

  const fallbackLabel = `${sc.headlineAccent || sc.headlineTop || "ПОУКА"}`.trim().toUpperCase().slice(0, 18);
  return {
    sceneIndex: sc.index,
    shotTitleBg: `${sc.headlineTop} ${sc.headlineAccent}`.trim().slice(0, 48) || `Сцена ${sc.index + 1}`,
    visualExplanationBg: `Визуално показва и разяснява: ${sc.spokenText.slice(0, 95)}`,
    explainerMechanic: symbolicOnly ? "transformation_split" : "literal_action_callout",
    calloutLabelsBg: [fallbackLabel],
    stageIntegrationNote: symbolicOnly
      ? `Символична 3D-интегрирана сцена без човешки фигури пред: ${profile.rearLandmarkBg}`
      : `Безлик 2D персонаж се движи по свободния преден 3D под пред: ${profile.rearLandmarkBg}`,
    startX,
    endX,
    startDepth,
    endDepth,
    keyframes: symbolicOnly
      ? {
          p00_start: `Начало: меки златни лъчи и вълни се зараждат над свободния преден под за „${sc.spokenText.slice(0, 60)}“.`,
          p33_action: "Действие: символичният светлинен обект се разгръща плавно в центъра на предния план.",
          p66_climax: "Кулминация: златни искри и сакина кръгове озаряват пода в хармония със задния 3D декор.",
          p100_resolve: "Финал: спокойна сияйна атмосфера подготвя прехода към следващото изречение.",
        }
      : {
          p00_start: `Начало: вярващият влиза по свободния преден 3D под (depth=${startDepth}) за „${sc.spokenText.slice(0, 60)}“.`,
          p33_action: "Действие: крачи плавно в перспектива и извършва смирен жест, съответстващ на изречението.",
          p66_climax: "Кулминация: златна светлина и искри откликват около ръцете и стъпките му по 3D пода.",
          p100_resolve: "Финал: застава спокойно, обърнат към светлината в дълбочина на 3D сцената.",
        },
    propsAndEffects: symbolicOnly
      ? ["drawLightBeam", "drawGroundRipple", "drawParticles"]
      : ["drawPerson3D", "drawFootprints", "drawSparkTrail", "drawParticles"],
    symbolicOnly,
    blenderStoryScene: sc.blenderStoryScene,
  };
}

/**
 * AI AGENT #1 — Live Animation Frame Prompt Director ("Специален AI Режисьор на Кадри").
 * Produces a bespoke, non-repeating 4-keyframe live shot prompt for EVERY SINGLE SENTENCE,
 * mathematically matched to the calibrated 3D background stage behind that sentence.
 */
export async function runLiveFrameDirectorAgent(params: {
  title: string;
  palette: MotionPaletteSpec;
  sentences: LiveSentenceInput[];
  overlayOn3DBackground?: boolean;
}): Promise<LiveFrameShotPrompt[]> {
  const { title, palette, sentences, overlayOn3DBackground = true } = params;
  if (!sentences || sentences.length === 0) return [];

  const resolvedFlags = sentences.map((sc) =>
    sc.symbolicOnly !== undefined
      ? Boolean(sc.symbolicOnly)
      : requiresSymbolicOnlyAction(sc.spokenText, title, `${sc.headlineTop} ${sc.headlineAccent}`),
  );

  // Chunk into batches of 8 sentences so even 20-sentence videos get rich, untruncated frame prompts in parallel!
  const BATCH_SIZE = 8;
  const batches: Array<{ items: LiveSentenceInput[]; flags: boolean[] }> = [];
  for (let i = 0; i < sentences.length; i += BATCH_SIZE) {
    batches.push({
      items: sentences.slice(i, i + BATCH_SIZE),
      flags: resolvedFlags.slice(i, i + BATCH_SIZE),
    });
  }

  const systemPrompt = `Ти си AI Агент #1 — СПЕЦИАЛЕН ВИЗУАЛЕН РАЗКАЗВАЧ И РЕЖИСЬОР НА ОБЯСНИТЕЛНИ АНИМАЦИИ (Visual Context Explainer Director) за Салафи Ислямско 3D/2D Видео Студио.

ТВОЯТА ГЛАВНА МИСИЯ (ТЕСТ ЗА РАЗБИРАНЕ БЕЗ ЗВУК!):
Зрителят ТРЯБВА да може да гледа цялото видео ДОРИ С ИЗКЛЮЧЕН ЗВУК и само от анимациите да разбере 100% КАКВО СЕ СЛУЧВА, ЗАЩО СЕ СЛУЧВА (причина -> действие -> резултат) и целия смисъл на историята!
За ВСЯКО изречение създай покадров промпт (4 ключови кадъра: p00_start -> p33_action -> p66_climax -> p100_resolve), който СВЪРЗВА историята от предишната сцена към следващата и БУКВАЛНО РАЗЯСНЯВА текста чрез визуални метафори, действия и кратки български етикети!

КАК СЕ ПРАВИ ИСТИНСКО ВИЗУАЛНО РАЗЯСНЕНИЕ (ЗАБРАНЕНИ СА ОБЩИ ПРАЗНИ СЦЕНИ!):
- НИКОГА не режисирай скучно „човек просто ходи с фенер и искри“, ако текстът говори за нещо конкретно!
- ВСЯКА сцена комбинира ДВА СИНХРОНИЗИРАНИ СЛОЯ:
  (А) ФИЗИЧЕСКО ДЕЙСТВИЕ В 3D ПРОСТРАНСТВОТО (depth 0.05..0.75, x=210..840px пред задния 3D декор): героят (или символичните обекти при SYMBOLIC_ONLY=TRUE) буквално разиграва действието (коленичи в дуа, отблъсква стрели с щит, разкъсва окови, подава садака, гледа към небето/земята, чете свитък).
  (Б) КРИСТАЛЕН 1080p ВИЗУАЛЕН ОБЯСНИТЕЛЕН СЛОЙ (зона y=565..745 над героя или до обектите): конкретна обяснителна механика с 1–3 кратки български етикета (1–2 думи на главни букви), която мигновено разяснява контекста:
    • stack_and_erase (drawExplainerStack): напр. „грехове достигнат облаците“ -> блокове ГРЕХОВЕ буквално се трупат нагоре до линия ОБЛАЦИТЕ, а при молба за прошка златен лъч ги ИЗТРИВА до 0!
    • cause_to_effect (drawCauseEffectFlow): напр. „докато Ми се молиш -> Аз ти прощавам“ -> карта ИСКРЕНА ДУА ➔ анимирана златна стрелка ➔ карта ОПРОЩЕНИЕ!
    • comparison_vs (drawComparisonCards): напр. „без да съдружаваш нищо / Таухид“ -> карта ✕ ШИРК (зачерква се и потъмнява) срещу карта ✓ ТАУХИД (издига се и сияе)!
    • meter_shift (drawVisualMeter): напр. „грехове почти колкото земята -> също толкова опрощение“ -> скала ГРЕХОВЕ: ПЪЛНА ЗЕМЯ се превръща в ОПРОЩЕНИЕ: 100%!
    • transformation_split (drawTransformationSplit): драматичен преход ПРЕДИ ➔ СЛЕД (напр. ТЕЖЪК ТОВАР ➔ ЧИСТО СЪРЦЕ)!
    • literal_action_callout (drawConceptBubble + drawFlowArrow + drawVerdictStamp): пояснителни балончета с икона и стрелка точно към действието на героя!

ПРАВИЛА ЗА 3D ИНТЕГРАЦИЯ И РАЗНООБРАЗИЕ:
1. ${overlayOn3DBackground ? "Зад анимацията има истински 3D Blender Cycles свят със СВОБОДЕН ПРЕДЕН ПОД (depth 0.05..0.75). Задният 3D декор стои далеч отзад — НЕ го дублирай в центъра!" : "Сцената е върху слоест 2D свят с отворен преден под."}
2. НИКОГА две съседни сцени да не използват една и съща обяснителна механика или една и съща поза! Редувай: stack_and_erase -> cause_to_effect -> comparison_vs -> meter_shift -> literal_action_callout -> transformation_split!
3. МОЖЕШ ДА УТОЧНИШ 3D СЦЕНАТА ("blenderStoryScene") измежду 12-те свята: ${ALL_BLENDER_3D_STORY_SCENES.join(", ")}.

СТРОГИ САЛАФИ ХАЛАЛ ПРАВИЛА (ЗАДЪЛЖИТЕЛНИ):
- Персонажите са САМО 100% безлики плоски 2D мъжки фигури (0 очи, 0 нос, 0 уста, 0 лица, 0 пръсти, 0 жени, 0 животни/птици, 0 музикални инструменти, 0 магия/кристални топки).
- Ако за изречение е указано "SYMBOLIC_ONLY: TRUE" (споменава Пророк или Ангел), ЗАБРАНЕНИ са всякакви човешки фигури — обясни сцената 100% символично + с визуалните обяснителни графики!

ВЪРНИ САМО ВАЛИДЕН JSON обект:
{
  "shots": [
    {
      "sceneIndex": 0,
      "blenderStoryScene": "story_parting_sea_storm",
      "shotTitleBg": "Грехове до облаците -> Прошка",
      "visualExplanationBg": "Блокове ГРЕХОВЕ се трупат нагоре до ОБЛАЦИТЕ, после златна светлина на прошката ги изтрива до 0",
      "explainerMechanic": "stack_and_erase",
      "calloutLabelsBg": ["ГРЕХОВЕ", "ОБЛАЦИТЕ", "ПРОШКА"],
      "stageIntegrationNote": "Персонажът коленичи вляво на предния 3D под, вдясно се трупат и изтриват блоковете",
      "startX": 320,
      "endX": 360,
      "startDepth": 0.22,
      "endDepth": 0.34,
      "keyframes": {
        "p00_start": "Кадър 0%-25%: тъмни блокове ГРЕХОВЕ започват да се трупат високо нагоре към буреносни облаци",
        "p33_action": "Кадър 25%-55%: кулата достига линията ОБЛАЦИТЕ; вярващият коленичи и вдига ръце в искрена дуа",
        "p66_climax": "Кадър 55%-85%: облаците се разтварят от златен лъч и светлинна вълна изтрива всички блокове до 0",
        "p100_resolve": "Кадър 85%-100%: остава чиста златна светлина и печат 0 — ОПРОСТЕНИ ✓"
      },
      "propsAndEffects": ["blendPerson3D", "drawSkyCloudsClearing", "drawExplainerStack", "drawRisingDuaRays", "drawConceptBubble"]
    }
  ]
}`;

  // Give EVERY batch the full numbered story outline so Agent #1 maintains whole-video narrative continuity!
  const fullStoryArc = sentences
    .map((s) => `  #${s.index + 1}: "${s.spokenText.slice(0, 150)}"`)
    .join("\n");

  const batchResults = await Promise.all(
    batches.map(async ({ items, flags }) => {
      const promptLines = items
        .map((sc, idx) => {
          const sym = flags[idx];
          const stage = getStage3DProfile(sc.blenderStoryScene);
          return [
            `--- SENTENCE sceneIndex=${sc.index} [${sc.startSec.toFixed(2)}s -> ${sc.endSec.toFixed(2)}s, ${sc.durationSec.toFixed(1)}s] ---`,
            `Spoken BG: "${sc.spokenText.slice(0, 280)}"`,
            `Headline: "${sc.headlineTop} ${sc.headlineAccent}"`,
            `3D Background Scene: ${sc.blenderStoryScene}`,
            `Rear 3D Landmark (DO NOT OBSTRUCT OR DUPLICATE IN CENTER): ${stage.rearLandmarkEn}`,
            `Open Walkable 3D Floor: ${stage.clearForegroundEn}`,
            `SYMBOLIC_ONLY: ${sym ? "TRUE (ZERO HUMANS ALLOWED — PROPHET/ANGEL SAFE!)" : "FALSE (1-2 faceless 2D male believers allowed on open 3D floor)"}`,
          ].join("\n");
        })
        .join("\n\n");

      try {
        const raw = await geminiChat(
          "gemini-3.8-flash",
          [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Видео заглавие: "${title}"\nЦветова 3D палитра: ${palette.id} (${palette.nameBg})\n\nПЪЛЕН СЮЖЕТ НА ЦЯЛОТО ВИДЕО (за 100% контекстна връзка между сцените):\n${fullStoryArc}\n\nСега режисирай БУКВАЛНА ВИЗУАЛНО-ОБЯСНИТЕЛНА анимация (разбираема дори без звук!) за тези ${items.length} изречения:\n\n${promptLines}`,
            },
          ],
          true,
        );

        const parsed = extractJsonPayload(raw);
        const shotsArr: any[] = Array.isArray(parsed?.shots)
          ? parsed.shots
          : Array.isArray(parsed)
            ? parsed
            : [];

        return items.map((sc, idx) => {
          const sym = flags[idx];
          const fb = buildDeterministicFallbackPrompt(sc, sym);
          const ai = shotsArr.find((s) => Number(s?.sceneIndex) === sc.index) || shotsArr[idx];
          if (!ai || typeof ai !== "object") return fb;

          const kf = ai.keyframes || {};
          const cleanStr = (v: unknown, fallback: string, max = 260) => {
            const s = typeof v === "string" ? sanitizeTheologicalRespect(v.trim()) : "";
            return s.length >= 6 ? s.slice(0, max) : fallback;
          };

          const aiStoryScene =
            typeof ai.blenderStoryScene === "string" &&
            (ALL_BLENDER_3D_STORY_SCENES as string[]).includes(ai.blenderStoryScene.trim())
              ? (ai.blenderStoryScene.trim() as Blender3DStorySceneId)
              : sc.blenderStoryScene;

          return {
            sceneIndex: sc.index,
            shotTitleBg: cleanStr(ai.shotTitleBg, fb.shotTitleBg, 60),
            visualExplanationBg: cleanStr(ai.visualExplanationBg, fb.visualExplanationBg || fb.shotTitleBg, 200),
            explainerMechanic: cleanStr(ai.explainerMechanic, fb.explainerMechanic || "literal_action_callout", 40),
            calloutLabelsBg: Array.isArray(ai.calloutLabelsBg)
              ? ai.calloutLabelsBg
                  .map((x: any) => sanitizeTheologicalRespect(String(x || "").trim()).toUpperCase().slice(0, 22))
                  .filter(Boolean)
                  .slice(0, 4)
              : fb.calloutLabelsBg,
            stageIntegrationNote: cleanStr(ai.stageIntegrationNote, fb.stageIntegrationNote, 200),
            startX: Math.round(clamp(Number(ai.startX ?? fb.startX), 210, 840)),
            endX: Math.round(clamp(Number(ai.endX ?? fb.endX), 210, 840)),
            startDepth: Number(clamp(Number(ai.startDepth ?? fb.startDepth), 0.05, 0.78).toFixed(2)),
            endDepth: Number(clamp(Number(ai.endDepth ?? fb.endDepth), 0.05, 0.78).toFixed(2)),
            keyframes: {
              p00_start: cleanStr(kf.p00_start, fb.keyframes.p00_start),
              p33_action: cleanStr(kf.p33_action, fb.keyframes.p33_action),
              p66_climax: cleanStr(kf.p66_climax, fb.keyframes.p66_climax),
              p100_resolve: cleanStr(kf.p100_resolve, fb.keyframes.p100_resolve),
            },
            propsAndEffects: Array.isArray(ai.propsAndEffects)
              ? ai.propsAndEffects.map((x: any) => String(x || "").trim()).filter(Boolean).slice(0, 8)
              : fb.propsAndEffects,
            symbolicOnly: sym,
            blenderStoryScene: aiStoryScene,
          } satisfies LiveFrameShotPrompt;
        });
      } catch (err) {
        console.warn("[live-agents] AI#1 Frame Director batch fallback:", err instanceof Error ? err.message : err);
        return items.map((sc, idx) => buildDeterministicFallbackPrompt(sc, flags[idx]));
      }
    }),
  );

  return batchResults.flat().sort((a, b) => a.sceneIndex - b.sceneIndex);
}

const LIVE_CODER_API_REFERENCE = `AVAILABLE FUNCTION SIGNATURE:
Code executes inside: function(ctx, p, t, voice, pal, api) { "use strict"; <YOUR CODE> }
  - p: normalized progress 0.0 -> 1.0 across THIS exact sentence
  - t: local elapsed seconds (0 -> durationSec)
  - voice: real-time narrator voice energy 0.0 -> 1.0 (use for subtle glow/gesture pulsing!)
  - pal: { accent, accentGlow, accentSecondary, warningColor, textPrimary, strokeMain, isLight }
  - Canvas size: api.W=1080, api.H=1920, api.CX=520, api.CY=865, api.GROUND_Y=1136
  - Safe visual stage corridor: x in [190..850], y in [580..1160] (title is at y=286, headline at y=500, subtitles at y=1385!)

3D FLOOR & CHARACTER INTEGRATION API (AUTOMATICALLY MATCHES 3D CYCLES LIGHTING, SHADOWS & MARBLE REFLECTION!):
  - api.floorPoint(x, depth01) -> { x, y, scale, depth01, fogAlpha }
      depth01=0.0 is close foreground (y≈1152, scale≈1.12); depth01=0.85 is deeper inside 3D courtyard (y≈1078, scale≈0.84)
  - api.drawPerson3D(x, depth01, pose, opts?) -> returns skeleton { head, chest, pelvis, lHand, rHand, lFoot, rFoot }
      poses: "idle" | "walk" | "talk" | "dua" | "ruku" | "sujood" | "sit_read" | "kneel" | "give" | "receive" | "climb" | "point" | "shield" | "carry" | "raise_arms" | "heart_hands" | "hunched" | "push_door" | "plant_kneel" | "chain_strain" | "turn_away"
      opts: { facing?: 1|-1, phase?: number, lean?: number, headTilt?: number, armLeftAngle?: number, armRightAngle?: number, thobe?: "cream"|"sage_teal"|"warm_olive"|"soft_slate"|"warm_sand", frontFacing?: boolean, alpha?: number }
  - api.blendPerson3D(x, depth01, poseA, poseB, blendT, opts?) -> smoothly morphs poseA -> poseB (blendT 0..1), returns skeleton!

CRISP 1080p VISUAL EXPLAINER GRAPHICS API (ALWAYS RENDERED RAZOR-SHARP AT 1080x1920 @ 30fps OVER 3D — USE AT LEAST 1-2 PER SCENE SO VIEWER UNDERSTANDS THE CONTEXT EVEN ON MUTE!):
  * Keep upper explainer diagrams at y = 655..760 (guaranteed >= 70px breathing space below headline y<=535 & cleanly above actor head y≈840!)
  - api.drawExplainerStack(x, baseY, count, fillProgress01, eraseProgress01?, labelBg?, targetTopLabel?, color?)
      // Visually piles dark blocks upward (e.g. 'ГРЕХОВЕ' up to 'ОБЛАЦИТЕ') then sweeps golden light erasing them to '0 — ОПРОСТЕНИ ✓'!
  - api.drawCauseEffectFlow(leftLabel, rightLabel, progress01, opts?)
      // opts: { y?: 670, leftTone?: "warning"|"neutral"|"gold", rightTone?: "gold"|"emerald", arrowLabel?: string }
      // Animated Cause card ➔ glowing arrow ➔ Result card (e.g. 'ИСКРЕНА ДУА' ➔ 'ОПРОЩЕНИЕ')!
  - api.drawComparisonCards(leftLabel, rightLabel, progress01, opts?)
      // opts: { y?: 672, leftBad?: true, rightGood?: true }
      // Side-by-side '✕ ШИРК' (dimmed & struck through) vs '✓ ТАУХИД' (elevated & glowing gold)!
  - api.drawVisualMeter(x, y, width, value01, labelBg, opts?)
      // opts: { fillColor?: string, displayValue?: string, alpha?: number }
      // Sleek progress/fill meter (e.g. 'ГРЕХОВЕ: ПЪЛНА ЗЕМЯ' -> 'ОПРОЩЕНИЕ: 100%')!
  - api.drawConceptBubble(x, y, labelBg, progress01?, opts?)
      // opts: { icon?: "heart"|"book"|"dua"|"shield"|"warning"|"light"|"check"|"cross"|"time"|"scale", tone?: "gold"|"emerald"|"warning"|"neutral", pointerDir?: "down"|"left"|"right"|"none" }
      // Frosted-glass callout bubble pointing directly to sk.head / sk.rHand / prop explaining WHAT is happening!
  - api.drawFlowArrow(x1, y1, x2, y2, progress01, labelBg?, color?)
      // Smooth curved animated vector arrow connecting character/hands to a target concept!
  - api.drawVerdictStamp(x, y, type, progress01, labelBg?)
      // type: "check" | "cross" | "zero" | "one" — punchy kinetic stamp with Bulgarian caption!
  - api.drawTransformationSplit(beforeLabel, afterLabel, wipeProgress01, y?)
      // Dramatic BEFORE ➔ AFTER golden wipe banner (e.g. 'ТЕЖЪК ГРЯХ' ➔ '✓ ЧИСТО СЪРЦЕ')!
  - api.drawTextBadge(text, x, y, color?, alpha?)

PROPS, ATMOSPHERE & VISUAL STORYTELLING API:
  - api.drawPrayerMat(x, depth01, scale?, alpha?)
  - api.drawFootprints(pointsArrayOf_{x,depth01,alpha}, color?, alpha?)
  - api.drawSparkTrail(x1, y1, x2, y2, progress01, count?, color?, t?)
  - api.drawGroundRipple(x, depth01, maxRadius, count, t, color?, alpha?)
  - api.drawRainOrMist(intensity01, t, color?, angleRad?)
  - api.drawGiftParcel(x, y, scale?, color?, glowAlpha?)
  - api.drawScroll(x, y, scale?, unrollProgress01?, glowAlpha?)
  - api.drawHeartLight(x, y, scale?, clarityProgress01?, t?)
  - api.drawShield(x, y, scale?, glowAlpha?, hitPulse?)
  - api.drawKey(x, y, scale?, rotateRad?, glowAlpha?)
  - api.drawChains(x1, y1, x2, y2, breakProgress01?, t?)
  - api.drawDarkArrows(targetX, targetY, count, progress01, deflectX?)
  - api.drawCrescentDawn(x, y, scale?, riseProgress01?, alpha?)
  - api.drawStoneBurden(x, y, scale?, shatterProgress01?, t?)
  - api.drawTextBadge(text, x, y, color?, alpha?)
  - api.drawSkyCloudsClearing(progress01, t?, color?)   // Dramatic dark storm clouds parting as golden mercy beam breaks through!
  - api.drawEarthHorizonGlow(cx, y, radius?, clarityProgress01?, t?)  // Curved earth arc where dark shadows dissolve into pure golden light!
  - api.drawRisingDuaRays(x, y, progress01, t?, color?) // Luminous silk-like golden prayer rays ascending skyward from raised hands!
  - api.drawLantern(x, y, scale?, swingAngle?, glowAlpha?)
  - api.drawBook(x, y, scale?, openProgress01?, glowAlpha?)
  - api.drawTree(x, baseY, height, growProgress01?, swayPhase?)
  - api.drawScale(cx, bottomY, scale?, tiltRad?, leftLabel?, rightLabel?)
  - api.drawHourglass(cx, bottomY, scale?, drainProgress01?, t?)
  - api.drawWaterBasin(cx, bottomY, t?, splashIntensity?)
  - api.drawSteps(xStart, yStart, count, stepW, stepH, highlightIdx?)
  - api.drawDoor(cx, bottomY, width, height, openProgress01?)
  - api.drawPath(xStart, yStart, xEnd, yEnd, widthStart, widthEnd, progress01?)
  - api.drawLightBeam(x1, y1, x2, y2, wTop, wBot, color?, alpha?)
  - api.drawGlow(x, y, radius, color?, alpha?)
  - api.drawWaves(cx, cy, maxRadius, count, t, color?, alpha?)
  - api.drawParticles(cx, cy, spreadX, spreadY, count, t, dirY?, color?)
  - api.drawCloud(x, y, scale?, alpha?)
  - Math helpers: api.lerp(a,b,t), api.clamp01(x), api.easeOut(t), api.easeInOut(t), api.easeOutBack(t), api.sin(x), api.cos(x)`;

/**
 * AI AGENT #2 — Live 30fps Animation Coder ("Специален AI Програмист на Живи Анимации").
 * Reads AI Agent #1's bespoke frame prompts and writes brand-new custom JavaScript Canvas
 * animation code for EVERY SINGLE SENTENCE, then compiles, self-tests across 4 keyframes
 * on `@napi-rs/canvas`, and auto-repairs any failed shot!
 */
export async function runLiveAnimationCoderAgent(params: {
  title: string;
  palette: MotionPaletteSpec;
  sentences: LiveSentenceInput[];
  framePrompts: LiveFrameShotPrompt[];
  overlayOn3DBackground?: boolean;
}): Promise<LiveAnimationAgentShotResult[]> {
  const { title, palette, sentences, framePrompts, overlayOn3DBackground = true } = params;
  const promptByIdx = new Map(framePrompts.map((fp) => [fp.sceneIndex, fp]));
  const sentenceByIdx = new Map(sentences.map((s) => [s.index, s]));

  const systemPrompt = `Ти си AI Агент #2 — СПЕЦИАЛЕН ПРОГРАМИСТ НА ЖИВИ 30FPS АНИМАЦИИ (Live Canvas Animator Coder) за Салафи 3D/2D Видео Студио.

ТВОЯТА ЗАДАЧА:
Получаваш покадровите промптове от AI Агент #1 (Режисьор). За ВСЯКО ИЗРЕЧЕНИЕ напиши изцяло НОВ, ОРИГИНАЛЕН, ПЛАВЕН JavaScript код (18–48 реда), който БУКВАЛНО реализира 4-те ключови кадъра (p=0.00 -> 0.33 -> 0.66 -> 1.00) на 30fps!

${LIVE_CODER_API_REFERENCE}

ЖЕЛЕЗНИ ПРАВИЛА (ЗАДЪЛЖИТЕЛНИ ЗА ПРЕМИНАВАНЕ НА АВТОМАТИЧНИЯ ВИЗУАЛЕН ТЕСТ):
1. ЗАБРАНЕНО е да извикваш api.playRealAction(...)! Трябва да КОДИРАШ изцяло нова, уникална хореография за всяко изречение с api.drawPerson3D / api.blendPerson3D, прикрепване на обекти към sk.rHand / sk.lHand / sk.head, пропсове, светлинни лъчи, следи от стъпки и частици!
2. ${overlayOn3DBackground ? "3D ФОНЪТ ВЕЧЕ Е РЕНДИРАН ОТЗАД! НИКОГА не викай api.drawGround(), api.drawStars(), api.drawMountain(), api.drawArch(), api.drawPillar() и НИКОГА не запълвай целия екран с ctx.fillRect(0,0,1080,1920)! Рисувай САМО прозрачния преден план (персонажи по 3D пода, интерактивен реквизит, светлини, частици), така че 3D Blender сцената да блести отзад!" : "Рисувай чисто върху отворената сцена без да закриваш заглавието (y<520) и субтитрите (y>1220)."}
3. РЕАЛНО 3D ВПИСВАНЕ: Използвай api.drawPerson3D(x, depth, pose, opts) и api.blendPerson3D(x, depth, poseA, poseB, blendT, opts) с плавна промяна на x (210..840) и depth (0.05..0.75) — така персонажът естествено се смалява/уголемява по 3D пода и получава 3D сенки, отражения и златна контурна светлина!
4. 100% ОБЯСНИТЕЛНА ЯСНОТА (РАЗБИРАЕМА ДОРИ БЕЗ ЗВУК!) + БОГАТО ДВИЖЕНИЕ ОТ p=0 ДО p=1:
   - ВСЯКА СЦЕНА ТРЯБВА да комбинира МИНИМУМ 3 елемента:
     (1) Физическо действие/метафора на 3D пода: blendPerson3D с плавна смяна на пози (напр. hunched -> kneel -> dua, walk -> push_door, chain_strain -> raise_arms) ИЛИ монументален символ при SYMBOLIC_ONLY=TRUE (drawSkyCloudsClearing, drawEarthHorizonGlow, drawChains, drawShield, drawScale, drawHourglass, drawBook, drawScroll, drawStoneBurden, drawHeartLight).
     (2) ЗАДЪЛЖИТЕЛНО поне 1–2 КРИСТАЛНИ 1080p ВИЗУАЛНИ ОБЯСНИТЕЛНИ ГРАФИКИ (drawExplainerStack, drawCauseEffectFlow, drawComparisonCards, drawVisualMeter, drawConceptBubble, drawFlowArrow, drawVerdictStamp, drawTransformationSplit) с точните български етикети от Агент #1 — така зрителят МИГНОВЕНО разбира какво се случва в изречението!
     (3) Атмосферна светлина/ефекти (drawLightBeam, drawRisingDuaRays, drawGroundRipple, drawSparkTrail, drawParticles) пулсиращи с voice!
   - ПРИМЕР ЗА ВИСОК КЛАС ОБЯСНИТЕЛНА СЦЕНА (НЕ го копирай дословно, кодирай уникално за всяко изречение!):
     const fillP = api.clamp01(p / 0.50);
     const eraseP = api.clamp01((p - 0.52) / 0.44);
     api.drawSkyCloudsClearing(eraseP, t, pal.accent);
     const sk = api.blendPerson3D(330, 0.28, "hunched", "dua", api.easeInOut(api.clamp01((p - 0.30) / 0.35)), { facing: 1 });
     api.drawRisingDuaRays(sk.rHand.x, sk.rHand.y - 12, eraseP, t, pal.accent);
     api.drawExplainerStack(730, 1080, 6, fillP, eraseP, "ГРЕХОВЕ", "ОБЛАЦИТЕ", "#FB7185");
     api.drawConceptBubble(sk.head.x, sk.head.y - 70, eraseP > 0.2 ? "ИСТИГФАР" : "СЪЖАЛЕНИЕ", p, { icon: "dua", tone: "gold", pointerDir: "down" });
     api.drawParticles(api.CX, 840, 560, 420, 16, t, -1);
5. СТРОГО ХАЛАЛ ПРАВИЛО: Ако за дадена сцена е указано SYMBOLIC_ONLY=TRUE -> НИКОГА не извиквай drawPerson3D, blendPerson3D или drawPerson! Кодирай богата 100% символична анимация с лъчи, свитъци, дъжд/мъгла, вълни, искри, щит, ключ, вериги, везна, растящо дърво, пясъчен часовник или изгряващ полумесец!
6. БЕЗОПАСЕН JS: Забранени са process, require, import, eval, Function, fetch, global, window, document, setTimeout, setInterval, while(true), for(;;). Не използвай променливи, които не си декларирал (strict mode!).

ВЪРНИ САМО ВАЛИДЕН JSON обект:
{
  "animations": [
    {
      "sceneIndex": 0,
      "liveCode": "const walkP = api.easeOut(api.clamp01(p / 0.45));\\n..."
    }
  ]
}`;

  // Run Coder Agent in parallel batches of 4 sentences for rich 25-45 line code per sentence & low latency
  const CODE_BATCH_SIZE = 4;
  const batches: LiveFrameShotPrompt[][] = [];
  for (let i = 0; i < framePrompts.length; i += CODE_BATCH_SIZE) {
    batches.push(framePrompts.slice(i, i + CODE_BATCH_SIZE));
  }

  const rawCodeByScene = new Map<number, string>();

  await Promise.all(
    batches.map(async (batch) => {
      const batchSpec = batch
        .map((fp) => {
          const sc = sentenceByIdx.get(fp.sceneIndex);
          const stage = getStage3DProfile(fp.blenderStoryScene);
          return [
            `=== SHOT sceneIndex=${fp.sceneIndex} (${sc ? `${sc.durationSec.toFixed(1)}s` : "3.5s"}) ===`,
            `Spoken BG: "${sc?.spokenText?.slice(0, 260) || ""}"`,
            `Shot Title: ${fp.shotTitleBg}`,
            `What viewer must understand EVEN ON MUTE: ${fp.visualExplanationBg || fp.shotTitleBg}`,
            `Explainer Mechanic: ${fp.explainerMechanic || "literal_action_callout"}`,
            `Exact Bulgarian Callout Labels to display: ${(fp.calloutLabelsBg || []).join(" | ")}`,
            `SYMBOLIC_ONLY: ${fp.symbolicOnly ? "TRUE (ZERO drawPerson/drawPerson3D/blendPerson3D CALLS!)" : "FALSE"}`,
            `3D Background: ${fp.blenderStoryScene} (${stage.rearLandmarkEn})`,
            `3D Stage Integration: ${fp.stageIntegrationNote}`,
            `3D Floor Path: x ${fp.startX} -> ${fp.endX}, depth01 ${fp.startDepth} -> ${fp.endDepth}`,
            `Keyframe 0%->25%: ${fp.keyframes.p00_start}`,
            `Keyframe 25%->55%: ${fp.keyframes.p33_action}`,
            `Keyframe 55%->85%: ${fp.keyframes.p66_climax}`,
            `Keyframe 85%->100%: ${fp.keyframes.p100_resolve}`,
            `Suggested Props/FX: ${fp.propsAndEffects.join(", ")}`,
          ].join("\n");
        })
        .join("\n\n");

      try {
        const raw = await geminiChat(
          "gemini-3.8-flash",
          [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Видео: "${title}" | Палитра: ${palette.id}\n\nКодирай уникални 30fps JS анимации за следните ${batch.length} покадрови промпта от Агент #1:\n\n${batchSpec}`,
            },
          ],
          true,
        );

        const parsed = extractJsonPayload(raw);
        const anims: any[] = Array.isArray(parsed?.animations)
          ? parsed.animations
          : Array.isArray(parsed)
            ? parsed
            : [];

        for (let i = 0; i < batch.length; i++) {
          const fp = batch[i];
          const item = anims.find((a) => Number(a?.sceneIndex) === fp.sceneIndex) || anims[i];
          if (item && typeof item.liveCode === "string" && item.liveCode.trim().length >= 25) {
            rawCodeByScene.set(fp.sceneIndex, item.liveCode.trim());
          }
        }
      } catch (err) {
        console.warn("[live-agents] AI#2 Animation Coder batch error:", err instanceof Error ? err.message : err);
      }
    }),
  );

  // Compile & visually verify EVERY coded animation across 4 keyframes on real @napi-rs/canvas!
  const verifyOne = async (fp: LiveFrameShotPrompt, rawCode: string | undefined) => {
    if (!rawCode) {
      return { ok: false, safeCode: undefined, reason: "AI did not return code for this scene" };
    }
    // Disallow lazy preset shortcut playRealAction in bespoke live-coded shots
    if (/\bplayRealAction\s*\(/i.test(rawCode)) {
      return { ok: false, safeCode: undefined, reason: "Code called playRealAction instead of coding a bespoke animation" };
    }
    // Enforce visual explainer clarity: every shot MUST include at least one crisp 1080p visual explainer graphic!
    const hasExplainerGraphic =
      /\b(?:drawExplainerStack|drawCauseEffectFlow|drawComparisonCards|drawVisualMeter|drawConceptBubble|drawFlowArrow|drawVerdictStamp|drawTransformationSplit|drawTextBadge)\s*\(/i.test(
        rawCode,
      );
    if (!hasExplainerGraphic) {
      return {
        ok: false,
        safeCode: undefined,
        reason:
          "Missing crisp 1080p visual explainer graphic (add drawExplainerStack / drawCauseEffectFlow / drawComparisonCards / drawVisualMeter / drawConceptBubble / drawFlowArrow / drawTransformationSplit so viewer understands the sentence even on mute!)",
      };
    }
    const safeCode = sanitizeLiveShotCode(rawCode, {
      symbolicOnly: fp.symbolicOnly,
      overlayOn3DBackground,
    });
    if (!safeCode) {
      return {
        ok: false,
        safeCode: undefined,
        reason: fp.symbolicOnly
          ? "Code rejected by Halal/security sanitizer (check no drawPerson* in symbolicOnly scene and no forbidden tokens)"
          : "Code rejected by security/overlay sanitizer (check no full-screen fillRect or forbidden tokens)",
      };
    }
    const fn = await compileLiveShotCode(safeCode, {
      symbolicOnly: fp.symbolicOnly,
      overlayOn3DBackground,
    });
    if (!fn) {
      return { ok: false, safeCode: undefined, reason: "JavaScript syntax or VM compilation error" };
    }
    const runtimeCtx: LiveShotRuntimeContext = {
      overlayOn3DBackground,
      storyScene: fp.blenderStoryScene,
      characterStyle: "tanzil_vector",
    };
    const check = await verifyCompiledLiveShotDetailed(fn, palette, runtimeCtx);
    return {
      ok: check.ok,
      safeCode: check.ok ? safeCode : undefined,
      reason: check.reason,
    };
  };

  const resultsMap = new Map<number, LiveAnimationAgentShotResult>();
  const failedForRepair: Array<{ fp: LiveFrameShotPrompt; prevCode: string; error: string }> = [];

  for (const fp of framePrompts) {
    const rawCode = rawCodeByScene.get(fp.sceneIndex);
    const v = await verifyOne(fp, rawCode);
    if (v.ok && v.safeCode) {
      resultsMap.set(fp.sceneIndex, {
        sceneIndex: fp.sceneIndex,
        framePrompt: fp,
        liveCode: v.safeCode,
        verified: true,
        repaired: false,
      });
    } else {
      failedForRepair.push({
        fp,
        prevCode: rawCode || "",
        error: v.reason || "Unknown validation failure",
      });
      resultsMap.set(fp.sceneIndex, {
        sceneIndex: fp.sceneIndex,
        framePrompt: fp,
        liveCode: undefined,
        verified: false,
        repaired: false,
        diagnostics: v.reason,
      });
    }
  }

  // Automatic 1-pass Self-Repair for any failed sentence shots (capped at 6 per pass for speed)
  if (failedForRepair.length > 0 && failedForRepair.length <= 12) {
    const repairBatch = failedForRepair.slice(0, 6);
    console.log(
      `[live-agents] AI#2 Self-Repair pass for ${repairBatch.length} sentence(s): ${repairBatch.map((r) => `#${r.fp.sceneIndex + 1} (${r.error})`).join("; ")}`,
    );
    try {
      const repairPrompt = repairBatch
        .map((r) =>
          [
            `=== REPAIR sceneIndex=${r.fp.sceneIndex} ===`,
            `ERROR TO FIX: ${r.error}`,
            `SYMBOLIC_ONLY: ${r.fp.symbolicOnly ? "TRUE (ZERO drawPerson* calls!)" : "FALSE"}`,
            `Shot: ${r.fp.shotTitleBg}`,
            `Path: x ${r.fp.startX}->${r.fp.endX}, depth01 ${r.fp.startDepth}->${r.fp.endDepth}`,
            `Keyframes: 0%=${r.fp.keyframes.p00_start} | 33%=${r.fp.keyframes.p33_action} | 66%=${r.fp.keyframes.p66_climax} | 100%=${r.fp.keyframes.p100_resolve}`,
            r.prevCode ? `Previous broken code:\n${r.prevCode.slice(0, 900)}` : "",
          ].join("\n"),
        )
        .join("\n\n");

      const rawRepair = await geminiChat(
        "gemini-4-neon",
        [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Поправи следните счупени/отхвърлени живи анимации така, че да минат 100% през компилатора и 4-кадровия визуален тест (реално движение, 0 грешки, прозрачен 3D фон, спазен SYMBOLIC_ONLY):\n\n${repairPrompt}`,
          },
        ],
        true,
      );
      const parsedRep = extractJsonPayload(rawRepair);
      const repAnims: any[] = Array.isArray(parsedRep?.animations)
        ? parsedRep.animations
        : Array.isArray(parsedRep)
          ? parsedRep
          : [];

      for (const r of repairBatch) {
        const repItem = repAnims.find((a) => Number(a?.sceneIndex) === r.fp.sceneIndex);
        if (repItem && typeof repItem.liveCode === "string") {
          const v2 = await verifyOne(r.fp, repItem.liveCode.trim());
          if (v2.ok && v2.safeCode) {
            resultsMap.set(r.fp.sceneIndex, {
              sceneIndex: r.fp.sceneIndex,
              framePrompt: r.fp,
              liveCode: v2.safeCode,
              verified: true,
              repaired: true,
            });
          } else {
            resultsMap.set(r.fp.sceneIndex, {
              sceneIndex: r.fp.sceneIndex,
              framePrompt: r.fp,
              liveCode: undefined,
              verified: false,
              repaired: false,
              diagnostics: v2.reason,
            });
          }
        }
      }
    } catch (repErr) {
      console.warn("[live-agents] AI#2 Self-Repair error:", repErr instanceof Error ? repErr.message : repErr);
    }
  }

  return framePrompts.map(
    (fp) =>
      resultsMap.get(fp.sceneIndex) || {
        sceneIndex: fp.sceneIndex,
        framePrompt: fp,
        verified: false,
        repaired: false,
      },
  );
}

/**
 * Full 2-Agent Orchestrator:
 *   Step 1: AI Agent #1 (Live Frame Prompt Director) designs bespoke 4-keyframe prompts for every sentence.
 *   Step 2: AI Agent #2 (Live 30fps Animation Coder) writes, compiles, self-tests & auto-repairs live JS code.
 */
export async function generateLivePerSentenceAnimations(params: {
  title: string;
  palette: MotionPaletteSpec;
  sentences: LiveSentenceInput[];
  overlayOn3DBackground?: boolean;
}): Promise<LiveAnimationPipelineSummary> {
  const t0 = Date.now();
  const overlayOn3DBackground = params.overlayOn3DBackground ?? true;

  console.log(
    `[live-agents] Launching 2-Agent Live Animation Pipeline for ${params.sentences.length} sentences (palette=${params.palette.id}, 3dOverlay=${overlayOn3DBackground})...`,
  );

  // Agent #1: Live Frame Prompt Director
  const framePrompts = await runLiveFrameDirectorAgent({
    title: params.title,
    palette: params.palette,
    sentences: params.sentences,
    overlayOn3DBackground,
  });
  console.log(
    `[live-agents] AI#1 Live Frame Director finished ${framePrompts.length}/${params.sentences.length} bespoke shot prompts in ${((Date.now() - t0) / 1000).toFixed(1)}s.`,
  );

  // Agent #2: Live 30fps Animation Coder + 4-keyframe Canvas Verifier + Self-Repair
  const shots = await runLiveAnimationCoderAgent({
    title: params.title,
    palette: params.palette,
    sentences: params.sentences,
    framePrompts,
    overlayOn3DBackground,
  });

  const verifiedCount = shots.filter((s) => s.verified).length;
  const repairedCount = shots.filter((s) => s.repaired).length;
  const elapsedMs = Date.now() - t0;

  console.log(
    `[live-agents] AI#2 Live Animation Coder verified ${verifiedCount}/${shots.length} bespoke 30fps animations (auto-repaired=${repairedCount}) in ${(elapsedMs / 1000).toFixed(1)}s!`,
  );

  return {
    shots,
    promptedCount: framePrompts.length,
    verifiedCount,
    repairedCount,
    elapsedMs,
  };
}
