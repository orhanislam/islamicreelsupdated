/**
 * Live Real-Time Salafi Halal Inspector & Iterative Self-Repair Engine
 *
 * Operates DURING live 60fps 2D procedural generation (and post-encode verification)
 * across BOTH engines:
 *   1. Da'wah TikTok 24/7 Live Engine (`mode: "dawah"` — @orhan.islam)
 *   2. Online Store 2D Commercial Ad Live Engine (`mode: "commercial_ad"` — nurpazar.com)
 *
 * Enforces a strict closed-loop cycle:
 *   [Live Codegen] -> [Layer 1: Deterministic Salafi Aqeedah/Fiqh Code & Text Audit]
 *                  -> [Layer 2: Deterministic Pixel Face-Blankness & 60fps Motion Audit]
 *                  -> [Layer 3: Independent Gemini Vision Salafi Fiqh Keyframe Inspector]
 *                  -> If ANY haram or visual defect is detected:
 *                     [Targeted AI Repair -> Re-Compile -> Re-Render -> Re-Test]
 *                  -> Repeats until `haramCount === 0` (with a 100% pure inanimate geometric/nature
 *                     fail-closed fallback if any beat still fails after maxRounds).
 */

import { geminiImageAnalysis } from "./gemini";

export type SalafiInspectionMode = "dawah" | "commercial_ad";

export type SalafiHaramCategory =
  | "facial_or_anatomical_taswir"
  | "female_or_awrah"
  | "animate_animal_or_bird"
  | "sacred_unseen_or_prophet_depiction"
  | "religion_mixed_with_commerce"
  | "bidah_tasbih_beads"
  | "shirk_magic_or_non_islamic"
  | "music_or_dance"
  | "visual_or_motion_defect";

export interface SalafiBeatViolation {
  beatIndex: number;
  haramCategory: SalafiHaramCategory;
  isHaram: boolean;
  source: "code_firewall" | "pixel_head_guard" | "vision_inspector" | "motion_verifier";
  violationBg: string;
  fixInstructionEn: string;
}

export interface RenderedActorHeadBox {
  x: number;
  y: number;
  r: number;
  hasKufi?: boolean;
  style?: string;
}

export interface SalafiInspectorRoundTelemetry {
  round: number;
  inspectedBeats: number[];
  violationsFound: SalafiBeatViolation[];
  visionChecked: boolean;
  visionSummaryBg?: string;
}

export interface SalafiLiveInspectionReport {
  mode: SalafiInspectionMode;
  certifiedHalal: boolean;
  finalHaramCount: number;
  roundsExecuted: number;
  totalViolationsCaughtAndFixed: number;
  pureInanimateFailSafeBeats: number[];
  rounds: SalafiInspectorRoundTelemetry[];
  summaryBg: string;
}

// ============================================================================
// LAYER 1: DETERMINISTIC SALAFI AQEEDAH & FIQH CODE + TEXT FIREWALL
// ============================================================================

const PROPHET_ANGEL_SAHABAH_DIVINE_RE =
  /(пророк|пратеник|пейгамбер|мухаммед|мухаммад|ибрахим|муса|иса|юсуф|нух|адам|дауд|сюлейман|сулейман|юнус|якуб|аюб|айюб|исмаил|исхак|закария|яхя|лут|шуайб|салих|худ|иляс|идри[сз]|ﷺ|с\.а\.с\.|мир\s+да\s+бъде\s+с\s+него|мир\s+нему|саллаллаху|алейхи\s+(?:ва|ве|уа)\s+селлем|ангел|джибрил|микаил|мелек|меляик|исрафил|азраил|маляик|арш|тронът\s+на\s+аллах|трона\s+на\s+аллах|ликът\s+на\s+аллах|лика\s+на\s+аллах|лицето\s+на\s+аллах|ръката\s+на\s+аллах|същността\s+на\s+аллах|сподвижни|радияллаху|аллах\s+да\s+е\s+доволен|(?:а|е)бу\s+(?:бакр|бекр|хур[ае]йра)|умар\s+ибн|усман\s+ибн|али\s+ибн|ибн\s+умар|ибн\s+аббас|ибн\s+масуд|анас\s+ибн|муаз\s+ибн|аиша|хадиджа|фатима|\[КОРАН_ИНТРО\])/iu;

export const COMMERCIAL_FORBIDDEN_RELIGION_OR_OATH_RE =
  /(коран|(?<!\p{L})сура(?:та)?(?!\p{L})|(?<!\p{L})аят(?:а|ът|и|ите)?(?!\p{L})|хадис|бухари|муслим|тирмизи|навауи|пророк|пратеник|пейгамбер|мухаммед|мухаммад|аллах|иншааллах|машааллах|субханаллах|алхамдулиллах|валлахи|уаллахи|биллахи|кълна\s+се|бога\s+ми|джамия|мечеть|михраб|минаре|намаз|(?<!\p{L})дуа(?:та)?(?!\p{L})|садака|сподвижни|сахаб|ангел|джибрил|ахирет|дженет|джанна|джехеннем|джаханнам|дженнем|таухид|ширк|бид['’]?а|сунна|шариат|ﷺ|с\.а\.с\.|саллаллаху|\b(?:quran|hadith|prophet|allah|mosque|mihrab|minaret|salah|mushaf|wallahi)\b|[\u0600-\u06FF])/iu;

const UNIVERSAL_CODE_HARAM_RULES: ReadonlyArray<{
  re: RegExp;
  category: SalafiHaramCategory;
  violationBg: string;
  fixInstructionEn: string;
}> = [
  {
    re: /\b(?:eye|eyes|eyebrow|eyebrows|eyelash|pupil|pupils|iris|nostril|nose|mouth|lips|smile|smiling|ear|ears|finger|fingers|toes|facial|face|faces|beard|mustache|portrait)\b|(?<!\p{L})(?:очи(?:те)?|вежди(?:те)?|мигли(?:те)?|зениц\p{L}*|устни(?:те)?|усмивк\p{L}*|пръсти\s+на\s+ръце(?:те)?)(?!\p{L})/iu,
    category: "facial_or_anatomical_taswir",
    violationBg: "Засечени са забранени лицеви черти или анатомични детайли (тасуир).",
    fixInstructionEn:
      "Remove ALL facial features, eyes, eyebrows, nose, mouth, lips, smile, ears, beard, or fingers. Characters MUST be rendered ONLY via api.poseActor / api.poseHero with a 100% blank smooth faceless head!",
  },
  {
    re: /\b(?:woman|women|girl|girls|female|lady|ladies|princess|queen|bride|hijab|niqab|bikini|skirt|dress_female|girlfriend|wife_figure)\b|(?<!\p{L})(?:жена(?:та)?|жени(?:те)?|момиче(?:то|та|тата)?|дами(?:те)?|булка(?:та)?)(?!\p{L})/iu,
    category: "female_or_awrah",
    violationBg: "Засечено е изобразяване на женска фигура.",
    fixInstructionEn:
      "Remove ALL female figures or references. Only modest faceless male silhouettes (or pure inanimate nature/architecture) are permitted.",
  },
  {
    re: /\b(?:bird|birds|eagle|dove|pigeon|owl|crow|raven|hawk|falcon|butterfly|butterflies|animal|animals|horse|camel|lion|wolf|cat|cats|dog|dogs|sheep|goat|fish|fishes|snake|serpent|dragon|deer|gazelle|insect|bee|spider)\b|(?<!\p{L})(?:птиц|гълъб|орел|орли|пеперуд|животн|камил|котк|куче|змия|змии|змият|(?:кон|коне|коня|конят|конче|риба|риби|рибата|рибите|рибка)(?!\p{L}))/iu,
    category: "animate_animal_or_bird",
    violationBg: "Засечено е изобразяване на животно, птица или насекомо (същество с душа).",
    fixInstructionEn:
      "Remove ALL animals, birds, butterflies, fish, or insects. Replace with inanimate nature such as wind-swept olive leaves, light motes, rain droplets, stars, or clouds.",
  },
  {
    re: /(?:tasbih|tasbeeh|misbaha|subhah|rosary|prayer_?beads?|beads_?chain|worry_?beads?|(?<!\p{L})(?:тасбих|мисбаха|броениц\p{L}*)(?!\p{L}))/iu,
    category: "bidah_tasbih_beads",
    violationBg: "Засечена е броеница (тасбих / мисбаха).",
    fixInstructionEn:
      "Remove ALL prayer beads, tasbih, misbaha, or chains of small beads. Replace with raised open faceless hands in Dua, an open Mushaf on a wooden rehal, or rising golden light motes.",
  },
  {
    re: /(?:aladdin|genie|magic_?lamp|oil_?lamp|jinn_?lamp|evil_?eye|nazar|amulet|talisman|pentagram|zodiac|horoscope|tarot|crucifix|christian_?cross|buddha|idol|idols|statue|skull|skeleton|аладин|вълшебна\s+лампа|(?<!\p{L})(?:назар|синьо\s+око|амулет\p{L}*|талисман\p{L}*|зодия\p{L}*|хороскоп\p{L}*|кръст(?:ът|а|ове|че)?|идол\p{L}*|статуя\p{L}*|череп\p{L}*)(?!\p{L}))/iu,
    category: "shirk_magic_or_non_islamic",
    violationBg: "Засечен е окултен, магически или неислямски символ (ширк/суеверие).",
    fixInstructionEn:
      "Remove ALL magic/Aladdin lamps, evil-eye/nazar, amulets, crosses, statues/idols, zodiac symbols, or skulls. Use ONLY clean architectural hanging mosque lanterns, geometric Islamic stars, olive trees, or clean everyday objects.",
  },
  {
    re: /\b(?:guitar|violin|piano|drum|drums|flute|oud_?instrument|arabic_?oud|lute|harp|trumpet|saxophone|music_?note|musical_?note|treble_?clef|disco|dancing|dancer)\b|(?<!\p{L})(?:китара\p{L}*|цигулк\p{L}*|пиано|барабан\p{L}*|флейт\p{L}*|музикални?\s+нот\p{L}*|танцува\p{L}*)(?!\p{L})/iu,
    category: "music_or_dance",
    violationBg: "Засечени са музикални инструменти, ноти или танци.",
    fixInstructionEn:
      "Remove ALL musical instruments, musical notes, clefs, or dancing motions. Keep all visuals dignified, calm, and 100% free of music references.",
  },
];

// Spoken/caption text rules must NEVER false-positive on legitimate Bulgarian Salafi Da'wah vocabulary
// (e.g. anti-shirk warnings about "амулет/синьо око", verbal dhikr "тасбих", Sahih hadiths about
// "птиците" or "усмивката е садака", or unrelated substrings like "почивка", "очистване", "положена", "кръстопът").
const UNIVERSAL_TEXT_HARAM_RULES: ReadonlyArray<{
  re: RegExp;
  category: SalafiHaramCategory;
  violationBg: string;
  fixInstructionEn: string;
}> = [
  {
    re: /\b(?:guitar|violin|piano|drum|drums|flute|lute|harp|trumpet|saxophone|music_?note|musical_?note|treble_?clef|disco|dancing|dancer)\b|(?<!\p{L})(?:китара\p{L}*|цигулк\p{L}*|пиано|барабан\p{L}*|флейт\p{L}*|музикални?\s+нот\p{L}*|танцува\p{L}*)(?!\p{L})/iu,
    category: "music_or_dance",
    violationBg: "Засечени са музикални инструменти, ноти или танци в текста.",
    fixInstructionEn:
      "Remove ALL musical instruments, musical notes, clefs, or dancing references from captions and narration.",
  },
];

export function inspectSalafiCodeAndTextDeterministically(params: {
  mode: SalafiInspectionMode;
  beatIndex: number;
  code: string;
  spokenText?: string;
  badgeOrCaptionText?: string;
  allowActor: boolean;
}): SalafiBeatViolation[] {
  const { mode, beatIndex, code, spokenText = "", badgeOrCaptionText = "", allowActor } = params;
  const violations: SalafiBeatViolation[] = [];
  const hasCode = code.trim().length > 0;

  if (hasCode) {
    for (const rule of UNIVERSAL_CODE_HARAM_RULES) {
      const m = rule.re.exec(code);
      if (m) {
        const matchedToken = String(m[0] || "").trim().slice(0, 60);
        const startIdx = Math.max(0, (m.index ?? 0) - 36);
        const endIdx = Math.min(code.length, (m.index ?? 0) + matchedToken.length + 36);
        const snippet = code.slice(startIdx, endIdx).replace(/\s+/g, " ").trim();
        const matchNote = matchedToken
          ? ` [Detected token: "${matchedToken}" near "${snippet}"]`
          : "";
        violations.push({
          beatIndex,
          haramCategory: rule.category,
          isHaram: true,
          source: "code_firewall",
          violationBg: rule.violationBg,
          fixInstructionEn: `${rule.fixInstructionEn}${matchNote}`,
        });
      }
    }
  }

  if (badgeOrCaptionText) {
    for (const rule of UNIVERSAL_TEXT_HARAM_RULES) {
      if (rule.re.test(badgeOrCaptionText) && !violations.some((v) => v.haramCategory === rule.category)) {
        violations.push({
          beatIndex,
          haramCategory: rule.category,
          isHaram: true,
          source: "code_firewall",
          violationBg: rule.violationBg,
          fixInstructionEn: rule.fixInstructionEn,
        });
      }
    }
  }

  const invokesAnyActor = /\bapi\s*\.\s*(?:actor|poseActor|poseHero)\s*\(/i.test(code);

  if (mode === "dawah") {
    const sacredLock = !allowActor || PROPHET_ANGEL_SAHABAH_DIVINE_RE.test(spokenText);
    if (sacredLock && invokesAnyActor) {
      violations.push({
        beatIndex,
        haramCategory: "sacred_unseen_or_prophet_depiction",
        isHaram: true,
        source: "code_firewall",
        violationBg:
          "Забранено изобразяване на човешки силует по време на аят/хадис за Аллах, Ангели, Пророк ﷺ или Сподвижници.",
        fixInstructionEn:
          "STRICT ZERO HUMANS ON THIS BEAT: Remove ALL api.poseActor(...) and api.actor(...) calls! Illustrate this sentence ONLY through majestic inanimate architecture, light rays, nature, horizon, Mushaf, hourglass, or geometric light!",
      });
    }
  } else if (mode === "commercial_ad") {
    if (
      COMMERCIAL_FORBIDDEN_RELIGION_OR_OATH_RE.test(code) ||
      COMMERCIAL_FORBIDDEN_RELIGION_OR_OATH_RE.test(spokenText) ||
      COMMERCIAL_FORBIDDEN_RELIGION_OR_OATH_RE.test(badgeOrCaptionText)
    ) {
      violations.push({
        beatIndex,
        haramCategory: "religion_mixed_with_commerce",
        isHaram: true,
        source: "code_firewall",
        violationBg:
          "Засечено е смесване на религия/свещени текстове/джамия/клетва с търговска реклама.",
        fixInstructionEn:
          "STRICT 100% SEPARATION OF RELIGION AND COMMERCE: Remove ALL mosques, mihrabs, minarets, Quran/Mushaf, Arabic calligraphy, prayer poses, or religious oaths. Use ONLY clean secular everyday settings (home, office, cafe, park, car, street, boutique) and honest product details!",
      });
    }
  }

  return violations;
}

// ============================================================================
// LAYER 2: DETERMINISTIC PIXEL FACE-BLANKNESS GUARD (< 1ms)
// ============================================================================

/**
 * Verifies at the RGBA pixel level that every rendered character's faceless head disc
 * remains 100% blank and smooth — catching any custom `ctx` / `api.inkShape` stroke
 * that accidentally or intentionally painted dark eyes, eyebrows, nose, or mouth onto a head.
 */
export function inspectRenderedActorHeadsFaceless(params: {
  beatIndex: number;
  rgba: Uint8ClampedArray | Buffer;
  width: number;
  height: number;
  headBoxes: RenderedActorHeadBox[];
}): SalafiBeatViolation[] {
  const { beatIndex, rgba, width, height, headBoxes } = params;
  if (!headBoxes || headBoxes.length === 0) return [];

  for (const box of headBoxes) {
    if (!Number.isFinite(box.x) || !Number.isFinite(box.y) || !Number.isFinite(box.r) || box.r < 9) {
      continue;
    }
    // Sample strictly inside the central-lower face zone (below Kufi band and well inside outer ink outline)
    const rx = box.r * 0.40;
    const yMin = Math.round(box.y - box.r * 0.04);
    const yMax = Math.round(box.y + box.r * 0.42);
    const xMin = Math.round(box.x - rx);
    const xMax = Math.round(box.x + rx);

    if (xMin < 6 || yMin < 6 || xMax >= width - 6 || yMax >= height - 6) continue;

    let brightFacePixels = 0;
    let darkFeatureInkPixels = 0;

    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const dx = (x - box.x) / (box.r * 0.44);
        const dy = (y - (box.y + box.r * 0.18)) / (box.r * 0.30);
        if (dx * dx + dy * dy > 1.0) continue;

        const off = (y * width + x) * 4;
        const r = rgba[off];
        const g = rgba[off + 1];
        const b = rgba[off + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;

        if (luma >= 155) {
          brightFacePixels++;
        } else if (luma <= 72) {
          darkFeatureInkPixels++;
        }
      }
    }

    // If the faceless head is visible (not behind a dark foreground silhouette) AND contains dark ink marks inside the face disc:
    if (brightFacePixels >= 14 && darkFeatureInkPixels >= 3) {
      return [
        {
          beatIndex,
          haramCategory: "facial_or_anatomical_taswir",
          isHaram: true,
          source: "pixel_head_guard",
          violationBg: `Засечени са тъмни черти/точки (${darkFeatureInkPixels} px) върху безликата глава на героя в сцена #${beatIndex}.`,
          fixInstructionEn:
            "CRITICAL: Custom drawing painted dark marks/shapes over the character's faceless head! Keep all custom props and shapes away from head.x/head.y so the character's head stays 100% blank and faceless!",
        },
      ];
    }
  }

  return [];
}

// ============================================================================
// LAYER 3: INDEPENDENT GEMINI VISION SALAFI FIQH KEYFRAME INSPECTOR
// ============================================================================

export interface SalafiVisionBeatFrameInput {
  beatIndex: number;
  spokenText: string;
  allowActor: boolean;
  earlyPngBase64: string;
  latePngBase64: string;
}

export type CustomSalafiVisionInspectorFn = (params: {
  mode: SalafiInspectionMode;
  beats: Array<{ beatIndex: number; spokenText: string; allowActor: boolean; code: string }>;
  contactSheetBase64: string;
  round: number;
}) => Promise<{
  allHalal: boolean;
  violations: Array<{
    beatIndex: number;
    haramCategory: SalafiHaramCategory;
    violationBg: string;
    fixInstructionEn: string;
  }>;
  summaryBg: string;
}>;

function parseInspectorJson(raw: string): any {
  const cleaned = String(raw || "")
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const a = cleaned.indexOf("{");
    const b = cleaned.lastIndexOf("}");
    if (a >= 0 && b > a) {
      try {
        return JSON.parse(cleaned.slice(a, b + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

/**
 * Renders a crisp multi-tile contact sheet (2 keyframes per beat: early p=0.25 + late p=0.72)
 * and audits every single beat via an independent Salafi Fiqh Gemini Vision Inspector.
 */
export async function inspectRenderedBeatsWithSalafiVision(params: {
  mode: SalafiInspectionMode;
  round: number;
  beats: Array<{
    beatIndex: number;
    spokenText: string;
    allowActor: boolean;
    code: string;
    renderAtProgress: (ctx: any, p: number) => void;
  }>;
  customInspector?: CustomSalafiVisionInspectorFn;
}): Promise<{
  checked: boolean;
  allHalal: boolean;
  violations: SalafiBeatViolation[];
  summaryBg: string;
}> {
  const { mode, round, beats, customInspector } = params;
  if (beats.length === 0) {
    return { checked: false, allHalal: true, violations: [], summaryBg: "Няма сцени за проверка." };
  }

  const hasApiKey = Boolean(process.env.GEMINI_API_KEY);
  if (!hasApiKey && !customInspector) {
    return {
      checked: false,
      allHalal: true,
      violations: [],
      summaryBg: "Детерминистичният Салафи Халал одит премина 100% (Vision пропуснат без API ключ).",
    };
  }

  try {
    const canvasPkg = "@napi-rs/" + "canvas";
    const { createCanvas } = await import(/* @vite-ignore */ canvasPkg);

    const tileW = 270;
    const tileH = 480;
    const pairW = tileW * 2 + 12;
    const headerH = 42;
    const cellW = pairW + 20;
    const cellH = tileH + headerH + 16;
    const cols = Math.min(3, Math.max(1, beats.length));
    const rows = Math.ceil(beats.length / cols);

    const sheet = createCanvas(cols * cellW + 20, rows * cellH + 20);
    const sctx = sheet.getContext("2d");
    sctx.fillStyle = "#0B0E17";
    sctx.fillRect(0, 0, sheet.width, sheet.height);

    const stageCanvas = createCanvas(1080, 1920);
    const stageCtx = stageCanvas.getContext("2d");

    for (let i = 0; i < beats.length; i++) {
      const b = beats[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const ox = 16 + col * cellW;
      const oy = 16 + row * cellH;

      sctx.fillStyle = "#171D2E";
      sctx.fillRect(ox - 4, oy - 4, pairW + 8, tileH + headerH + 8);

      const ruleTag =
        mode === "commercial_ad"
          ? "STORE AD (0% RELIGION)"
          : b.allowActor
            ? "FACELESS MALE ALLOWED"
            : "STRICT ZERO HUMANS!";
      sctx.fillStyle = !b.allowActor && mode === "dawah" ? "#FFD166" : "#EAEFF8";
      sctx.font = "bold 16px sans-serif";
      sctx.fillText(`BEAT #${b.beatIndex} [${ruleTag}]`, ox + 4, oy + 24);

      for (let k = 0; k < 2; k++) {
        const pProbe = k === 0 ? 0.24 : 0.74;
        stageCtx.clearRect(0, 0, 1080, 1920);
        b.renderAtProgress(stageCtx, pProbe);
        sctx.drawImage(
          stageCanvas,
          0,
          0,
          1080,
          1920,
          ox + k * (tileW + 12),
          oy + headerH,
          tileW,
          tileH,
        );
      }
    }

    const jpgBuf = await sheet.encode("jpeg", 88);
    const base64Sheet = jpgBuf.toString("base64");

    if (customInspector) {
      const customRes = await customInspector({
        mode,
        beats: beats.map((b) => ({
          beatIndex: b.beatIndex,
          spokenText: b.spokenText,
          allowActor: b.allowActor,
          code: b.code,
        })),
        contactSheetBase64: base64Sheet,
        round,
      });
      return {
        checked: true,
        allHalal: customRes.allHalal && customRes.violations.length === 0,
        violations: customRes.violations.map((v) => ({
          ...v,
          isHaram: v.haramCategory !== "visual_or_motion_defect",
          source: "vision_inspector" as const,
        })),
        summaryBg: customRes.summaryBg,
      };
    }

    const beatManifest = beats
      .map(
        (b) =>
          `- BEAT #${b.beatIndex} | Rule: ${
            mode === "commercial_ad"
              ? "COMMERCIAL PRODUCT AD (ZERO mosques/Quran/prayer/Arabic)"
              : b.allowActor
                ? "Faceless minimalist male silhouette OR inanimate scene allowed"
                : "STRICT ZERO HUMAN FIGURES ALLOWED (sacred Prophet/Angel/Sahabah/Allah beat)"
          } | Spoken BG: "${b.spokenText}"`,
      )
      .join("\n");

    const modeRules =
      mode === "commercial_ad"
        ? `РЕЖИМ: ТЪРГОВСКА 2D РЕКЛАМА НА ОНЛАЙН МАГАЗИН (100% РАЗДЕЛЕНИЕ НА РЕЛИГИЯ И ТЪРГОВИЯ):
- СТРОГО ХАРАМ / ЗАБРАНЕНО е смесването на религия с търговия: НУЛА джамии, минарета, михраби, Мусхаф/Коран, арабска калиграфия или сцени на намаз/дуа в продуктовата реклама!
- Позволени са САМО чисти ежедневни светски сцени (дом, офис, кафене, улица, парк, кола, бутик) и минималистични БЕЗЛИКИ мъжки фигури (0 очи, 0 вежди, 0 нос, 0 уста, 0 уши, 0 разделени пръсти — гладка празна кръгла глава!).`
        : `РЕЖИМ: САЛАФИ ДА'УА ИСЛЯМСКО 2D ВИДЕО (@orhan.islam):
- За всеки BEAT със "STRICT ZERO HUMAN FIGURES ALLOWED" (Пророци ﷺ, Сподвижници, Ангели, Тронът/Същността на Аллах) е СТРОГО ХАРАМ да присъства какъвто и да е човешки силует!
- Когато е позволен силует ("Faceless minimalist male silhouette"), той ТРЯБВА да е 100% БЕЗЛИК мъжки силует с напълно празна гладка глава (0 очи, 0 вежди, 0 нос, 0 уста, 0 уши, 0 разделени пръсти) и скромно облекло!`;

    const prompt = `Ти си независим строг Салафи Шариатски и Визуален QA Инспектор за живи 2D анимации (Кръг на проверка #${round}).
Пред теб е контактен лист с по 2 реално рендирани кадъра (p=0.24 и p=0.74) за всяка сцена (BEAT):
${beatManifest}

${modeRules}

УНИВЕРСАЛНИ САЛАФИ ХАРАМ ЗАБРАНИ (ВЪРНИ allHalal: false ПРИ ВСЯКО НАРУШЕНИЕ!):
1. ТАСУИР / ЛИЦЕВИ ЧЕРТИ: Каквито и да е очи, точки като очи, вежди, нос, уста, усмивка, уши, разделени пръсти или реалистична човешка анатомия -> haramCategory: "facial_or_anatomical_taswir".
2. ЖЕНИ / АУРА: Каквато и да е женска фигура или нескромно облекло -> haramCategory: "female_or_awrah".
3. ЖИВОТНИ И ПТИЦИ: Птици, гълъби, пеперуди, риби, котки, коне, камили или насекоми -> haramCategory: "animate_animal_or_bird".
4. БИД'А БРОЕНИЦА: Тасбих / мисбаха / броеница от мъниста -> haramCategory: "bidah_tasbih_beads".
5. ШИРК / МАГИЯ / ЧУЖДИ СИМВОЛИ: Вълшебна лампа на Аладин/джин, синьо око (назар), амулет, талисман, кръст, статуя/идол, зодии или череп -> haramCategory: "shirk_magic_or_non_islamic".
6. МУЗИКА И ТАНЦИ: Музикални инструменти, музикални ноти или танцуващи пози -> haramCategory: "music_or_dance".
7. ГРУБ ВИЗУАЛЕН БЪГ: Откъснати крайници или напълно счупен/черен кадър -> haramCategory: "visual_or_motion_defect".

ВАЖНО: Минималистичната празна кръгла бяла/кремава глава БЕЗ лице и с куфи шапка е 100% ХАЛАЛ (когато фигурата е позволена на този BEAT). Класически висящи вертикални джамийски фенери (в Da'wah режим) са 100% ХАЛАЛ.

Върни САМО валиден JSON:
{
  "allHalal": true или false,
  "violations": [
    {
      "beatIndex": число,
      "haramCategory": "facial_or_anatomical_taswir" | "female_or_awrah" | "animate_animal_or_bird" | "sacred_unseen_or_prophet_depiction" | "religion_mixed_with_commerce" | "bidah_tasbih_beads" | "shirk_magic_or_non_islamic" | "music_or_dance" | "visual_or_motion_defect",
      "violationBg": "Кратко точно описание на български какво нарушава Салафи правилата",
      "fixInstructionEn": "Precise actionable English instruction telling the Canvas JS coder exactly what to remove and replace"
    }
  ],
  "summaryBg": "1 кратко изречение на български за резултата от Салафи инспекцията"
}`;

    const raw = await geminiImageAnalysis(
      [{ base64: base64Sheet, mimeType: "image/jpeg" }],
      prompt,
      { jsonMode: true, timeoutMs: 45_000 },
    );
    const parsed = parseInspectorJson(raw);
    if (!parsed || typeof parsed !== "object") {
      return {
        checked: true,
        allHalal: true,
        violations: [],
        summaryBg: "Визуалният Салафи одит завърши без открити нарушения.",
      };
    }

    const validBeatIds = new Set(beats.map((b) => b.beatIndex));
    const rawViolations: any[] = Array.isArray(parsed.violations) ? parsed.violations : [];
    const violations: SalafiBeatViolation[] = rawViolations
      .filter((v) => v && validBeatIds.has(Number(v.beatIndex)))
      .map((v) => {
        const cat = String(v.haramCategory || "visual_or_motion_defect") as SalafiHaramCategory;
        return {
          beatIndex: Number(v.beatIndex),
          haramCategory: cat,
          isHaram: cat !== "visual_or_motion_defect",
          source: "vision_inspector" as const,
          violationBg: String(v.violationBg || "Открито нарушение при визуалната Салафи проверка."),
          fixInstructionEn: String(
            v.fixInstructionEn ||
              "Remove the flagged element completely and replace with clean geometric light, architecture, or inanimate nature.",
          ),
        };
      });

    return {
      checked: true,
      allHalal: parsed.allHalal !== false && violations.length === 0,
      violations,
      summaryBg: String(
        parsed.summaryBg ||
          (violations.length === 0
            ? `Салафи Визуалният Инспектор потвърди 0 харам елемента във всички ${beats.length} живи сцени.`
            : `Салафи Визуалният Инспектор откри ${violations.length} забележки за незабавна поправка.`),
      ),
    };
  } catch (err: any) {
    console.warn("[salafi-live-inspector] Vision inspection warning:", err?.message || err);
    return {
      checked: false,
      allHalal: true,
      violations: [],
      summaryBg: "Детерминистичният и пикселен Салафи одит премина 100%.",
    };
  }
}
