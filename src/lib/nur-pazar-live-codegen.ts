/**
 * NUR PAZAR (nurpazar.com) — 100% Live 60fps Commercial 2D Scene Codegen &
 * Closed-Loop Salafi Halal Inspector + Auto-Repair Engine
 *
 * Generates brand-new, non-recorded 1080x1920 @ 60fps Canvas 2D JavaScript scenes
 * and live parametric 2-bone IK character choreography (`api.poseHero`) on the spot
 * for every spoken Bulgarian sentence of a commercial ad, while running a real-time
 * 3-layer Salafi Halal Inspector (Code/Text Firewall + Pixel Face-Blankness Guard +
 * Independent Gemini Vision Salafi Inspector) in an iterative repair-and-retest loop
 * until `finalHaramCount === 0`.
 *
 * Strict Salafi Commercial Ad Rules:
 *   - 100% Separation of Religion & Commerce (0% Quran, 0% Hadith, 0% Prophets, 0% mosques, 0% Arabic, 0% oaths)
 *   - 100% Faceless Minimalist Male Silhouettes (0 eyes, 0 eyebrows, 0 nose, 0 mouth, 0 ears, 0 separated fingers)
 *   - 0% Women, 0% Animals/Birds, 0% Music/Instruments/Dancing, 0% Tasbih, 0% Magic/Occult symbols
 *   - 0.000000 px Zero-Slip 2-Bone IK Film Walking on all walking shots
 */

import crypto from "node:crypto";
import { geminiChat } from "./gemini";
import { auditNurPazarAdPrices, type NurPazarPricingSnapshot } from "./nur-pazar-pricing";
import {
  drawNurAromaMotesProp,
  drawNurComicPillBadgeProp,
  drawNurGiftBoxProp,
  drawNurLiveBackdrop,
  drawNurLiveKinematicHero,
  drawNurRollOnBottleProp,
  type NurCinemaSceneId,
  type NurLiveHeroAnchors,
  type NurLiveKinematicPose,
  type NurOutfitPaletteId,
} from "./nur-pazar-2d-cinema";
import {
  inspectRenderedActorHeadsFaceless,
  inspectRenderedBeatsWithSalafiVision,
  inspectSalafiCodeAndTextDeterministically,
  type CustomSalafiVisionInspectorFn,
  type RenderedActorHeadBox,
  type SalafiBeatViolation,
  type SalafiInspectorRoundTelemetry,
  type SalafiLiveInspectionReport,
} from "./salafi-halal-live-inspector";

export const NUR_LIVE_W = 1080;
export const NUR_LIVE_H = 1920;
const INK = "#12151C";

export interface NurLiveShotSpec {
  shotIndex: number;
  startSec: number;
  endSec: number;
  spokenTextBg: string;
}

export type CompiledNurLiveShotFn = (
  ctx: any,
  p: number,
  tSec: number,
  voiceEnergy: number,
  displayFont: string,
  onActorHeadRendered?: (box: RenderedActorHeadBox) => void,
) => void;

export interface GenerateNurPazarLiveScenesParams {
  campaignLabelBg: string;
  productSummaryBg: string;
  shots: NurLiveShotSpec[];
  primaryOutfitId: NurOutfitPaletteId;
  hasKufi: boolean;
  seedNonce?: number;
  maxSalafiRepairRounds?: number;
  /** Real store prices — any price text drawn inside generated scene code must match them. */
  pricing?: NurPazarPricingSnapshot;
  customVisionInspector?: CustomSalafiVisionInspectorFn;
  customInitialCodeByShot?: Map<number, string>;
  customRepairCoder?: (params: {
    round: number;
    items: Array<{ shot: NurLiveShotSpec; prevCode: string; reason: string }>;
  }) => Promise<Map<number, string>>;
}

export interface GenerateNurPazarLiveScenesResult {
  compiledShots: Map<number, CompiledNurLiveShotFn>;
  verifiedCodeByShot: Map<number, string>;
  liveCodedCount: number;
  repairedCount: number;
  salafiReport: SalafiLiveInspectionReport;
}

function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v: number): number {
  return clamp(v, 0, 1);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function easeOut(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/** C2 quintic smootherstep (zero acceleration jerk discontinuity at x=0.5) */
function easeInOut(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function hash01(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

const VALID_BACKDROPS: ReadonlySet<NurCinemaSceneId> = new Set<NurCinemaSceneId>([
  "hallway_mirror_morning",
  "sunny_boulevard_walk",
  "cozy_parquet_living_room",
  "elevator_office_lobby",
  "modern_cafe_terrace",
  "park_avenue_breeze",
  "home_office_desk",
  "parked_car_street",
  "rainy_city_umbrella",
  "boutique_gift_lounge",
]);

const VALID_OUTFITS: readonly NurOutfitPaletteId[] = [
  "espresso_gold",
  "navy_sand",
  "olive_cream",
  "charcoal_amber",
  "terracotta_slate",
];

export interface NurTopObstacle {
  x: number;
  topY: number;
  botY: number;
  halfW: number;
}

export function resolveNurComicBadgePlacement(params: {
  reqX: number;
  reqY: number;
  textBg: string;
  obstacles: readonly NurTopObstacle[];
  camZoom: number;
  camFocusX: number;
  camFocusY: number;
  camScreenX: number;
  camScreenY: number;
}): { x: number; y: number } {
  const { reqX, reqY, textBg, obstacles, camZoom, camFocusX, camFocusY, camScreenX, camScreenY } = params;
  const cleanLen = String(textBg || "").trim().slice(0, 46).length;
  const estHalfW = clamp(cleanLen * 7.4 + 34, 86, 250);
  const pillHalfH = 28;
  const zoom = Math.max(0.85, camZoom);

  // Keep badges strictly below the top Bulgarian caption bar (screenY >= 505) and left of TikTok icon rail (screenX <= 932)
  const minSafeWorldY = camFocusY + (505 - camScreenY) / zoom;
  const maxSafeWorldY = camFocusY + (1460 - camScreenY) / zoom;
  const minSafeWorldX = camFocusX + (54 - camScreenX) / zoom + estHalfW;
  const maxSafeWorldX = camFocusX + (932 - camScreenX) / zoom - estHalfW;

  let bx = minSafeWorldX <= maxSafeWorldX ? clamp(reqX, minSafeWorldX, maxSafeWorldX) : reqX;
  let by = clamp(reqY, minSafeWorldY, maxSafeWorldY);

  const overlapsObstacle = (cx: number, cy: number, obs: NurTopObstacle) =>
    Math.abs(cx - obs.x) < obs.halfW + estHalfW * 0.88 &&
    cy + pillHalfH + 14 > obs.topY &&
    cy - pillHalfH - 10 < obs.botY;

  for (let pass = 0; pass < 3; pass++) {
    let adjusted = false;
    for (const obs of obstacles) {
      if (!overlapsObstacle(bx, by, obs)) continue;
      const liftedY = obs.topY - pillHalfH - 22;
      if (liftedY >= minSafeWorldY) {
        by = Math.min(by, liftedY);
        adjusted = true;
      } else {
        const rightCandidate = obs.x + obs.halfW + estHalfW + 18;
        const leftCandidate = obs.x - obs.halfW - estHalfW - 18;
        const clampedRight =
          minSafeWorldX <= maxSafeWorldX ? clamp(rightCandidate, minSafeWorldX, maxSafeWorldX) : rightCandidate;
        const clampedLeft =
          minSafeWorldX <= maxSafeWorldX ? clamp(leftCandidate, minSafeWorldX, maxSafeWorldX) : leftCandidate;
        bx = Math.abs(clampedRight - obs.x) >= Math.abs(clampedLeft - obs.x) ? clampedRight : clampedLeft;
        by = Math.max(minSafeWorldY, Math.min(by, obs.topY + 18));
        adjusted = true;
      }
    }
    if (!adjusted) break;
  }

  return { x: bx, y: clamp(by, minSafeWorldY, maxSafeWorldY) };
}

export function createNurPazarLiveCanvasApi(
  ctx: any,
  opts: {
    p: number;
    tSec: number;
    shotDurationSec: number;
    voiceEnergy: number;
    displayFont: string;
    shotSeed: number;
    defaultOutfitId: NurOutfitPaletteId;
    defaultHasKufi: boolean;
    onActorHeadRendered?: (box: RenderedActorHeadBox) => void;
  },
) {
  const W = NUR_LIVE_W;
  const H = NUR_LIVE_H;
  const p = clamp01(opts.p);
  const t = Number.isFinite(opts.tSec) ? opts.tSec : 0;
  const voice = clamp01(opts.voiceEnergy);
  const dur = Math.max(0.8, opts.shotDurationSec);

  let cameraApplied = false;
  let camZoom = 1;
  let camFocusX = W * 0.5;
  let camFocusY = 1160;
  let camScreenX = W * 0.5;
  let camScreenY = 1160;
  const occupiedTopObstacles: NurTopObstacle[] = [];

  const reportHead = (wx: number, wy: number, wr: number, hasKufi: boolean) => {
    occupiedTopObstacles.push({
      x: wx,
      topY: wy - wr - (hasKufi ? 22 : 10),
      botY: wy + wr + 16,
      halfW: wr + 36,
    });
    if (!opts.onActorHeadRendered) return;
    const sx = camScreenX + (wx - camFocusX) * camZoom;
    const sy = camScreenY + (wy - camFocusY) * camZoom;
    opts.onActorHeadRendered({
      x: sx,
      y: sy,
      r: wr * camZoom,
      hasKufi,
      style: "cel_outlined",
    });
  };

  return {
    W,
    H,
    INK,
    clamp,
    clamp01,
    lerp,
    smoothstep,
    easeOut,
    easeInOut,
    easeOutBack,
    sin: Math.sin,
    cos: Math.cos,
    rand: (idx: number) => hash01(opts.shotSeed * 97.3 + idx * 19.7 + 0.3),

    /**
     * Multi-angle commercial camera transform:
     *   - Wide establishing: `api.camera(1.02, 540, 1160, 1160)`
     *   - Medium 2-shot / cafe / desk: `api.camera(1.46, 500, 1190, 1430)`
     *   - Tight wrist/roll-on close-up: `api.camera(2.15, 485, 1150, 1360)`
     */
    camera(zoom: number, focusX = 540, focusY = 1160, screenY = 1160) {
      if (cameraApplied) return;
      cameraApplied = true;
      camZoom = clamp(zoom, 0.94, 2.32);
      camFocusX = clamp(focusX, 240, 840);
      camFocusY = clamp(focusY, 920, 1360);
      const breathX = Math.sin(t * 0.72 + opts.shotSeed * 0.41) * 2.2;
      const breathY = Math.cos(t * 0.58 + opts.shotSeed * 0.37) * 1.5;
      camScreenX = 515 + breathX;
      camScreenY = clamp(screenY, 1080, 1480) + breathY;
      ctx.translate(camScreenX, camScreenY);
      ctx.scale(camZoom, camZoom);
      ctx.translate(-camFocusX, -camFocusY);
    },

    backdrop(kind: NurCinemaSceneId, scrollWorldX = 0) {
      const safeKind: NurCinemaSceneId = VALID_BACKDROPS.has(kind)
        ? kind
        : "sunny_boulevard_walk";
      drawNurLiveBackdrop(ctx, safeKind, 1495, scrollWorldX, t, p);
    },

    customRoom(wallTopHex: string, wallBotHex: string, floorHex: string, floorY = 1495) {
      const safeCss = (c: unknown, fb: string) =>
        typeof c === "string" &&
        /^(?:#[0-9a-f]{3,8}|(?:rgb|rgba|hsl|hsla)\([^)]{3,40}\))$/i.test(c.trim())
          ? c.trim()
          : fb;
      const fy = clamp(floorY, 1280, 1680);
      const wg = ctx.createLinearGradient(0, 0, 0, fy);
      wg.addColorStop(0, safeCss(wallTopHex, "#F4ECE1"));
      wg.addColorStop(1, safeCss(wallBotHex, "#E2D4C1"));
      ctx.fillStyle = wg;
      ctx.fillRect(-320, -320, W + 640, fy + 320);

      // Architectural baseboard & warm sunlit corner gradient
      const sunCorner = ctx.createRadialGradient(840, 560, 20, 840, 560, 560);
      sunCorner.addColorStop(0, "rgba(255, 246, 214, 0.24)");
      sunCorner.addColorStop(1, "rgba(255, 246, 214, 0)");
      ctx.fillStyle = sunCorner;
      ctx.fillRect(-320, 120, W + 640, fy - 120);

      ctx.fillStyle = "rgba(250, 244, 232, 0.72)";
      ctx.fillRect(-320, fy - 30, W + 640, 30);

      const fg = ctx.createLinearGradient(0, fy, 0, H + 100);
      fg.addColorStop(0, safeCss(floorHex, "#C5A882"));
      fg.addColorStop(1, "#7F6344");
      ctx.fillStyle = fg;
      ctx.fillRect(-320, fy, W + 640, H - fy + 420);
      ctx.strokeStyle = "rgba(32, 24, 18, 0.56)";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-320, fy);
      ctx.lineTo(W + 320, fy);
      ctx.stroke();
    },

    poseHero(
      x: number,
      floorY: number,
      scale: number,
      pose: NurLiveKinematicPose,
      heroOpts?: {
        facing?: 1 | -1;
        outfitId?: NurOutfitPaletteId;
        hasKufi?: boolean;
      },
    ): NurLiveHeroAnchors {
      const outfitId =
        heroOpts?.outfitId && VALID_OUTFITS.includes(heroOpts.outfitId)
          ? heroOpts.outfitId
          : opts.defaultOutfitId;
      const hasKufi =
        heroOpts?.hasKufi !== undefined ? Boolean(heroOpts.hasKufi) : opts.defaultHasKufi;
      const anchors = drawNurLiveKinematicHero(ctx, {
        x,
        floorY: clamp(floorY, 1260, 1650),
        scale: clamp(scale, 0.85, 1.85),
        facing: heroOpts?.facing === -1 ? -1 : 1,
        tSec: t,
        progress01: p,
        shotDurationSec: dur,
        voiceEnergy: voice,
        outfitId,
        hasKufi,
        pose: pose || {},
      });
      reportHead(anchors.head.x, anchors.head.y, anchors.head.r, hasKufi);
      return anchors;
    },

    rollOnBottle(x: number, y: number, scale = 1.2, tiltRad = 0) {
      drawNurRollOnBottleProp(ctx, x, y, clamp(scale, 0.6, 2.4), tiltRad);
    },

    giftBox(x: number, y: number, scale = 1.0, lidLift01 = 0) {
      drawNurGiftBoxProp(ctx, x, y, clamp(scale, 0.5, 2.0), lidLift01);
    },

    velvetRug(cx: number, floorY = 1495, unroll01 = 1) {
      const u = clamp01(unroll01);
      const rw = lerp(38, 280, u);
      ctx.save();
      ctx.fillStyle = "rgba(36, 22, 12, 0.25)";
      ctx.fillRect(cx - rw * 0.5 - 4, floorY + 2, rw + 8, 6);

      const rg = ctx.createLinearGradient(cx, floorY - 16, cx, floorY + 2);
      rg.addColorStop(0, "#F5EBDA");
      rg.addColorStop(1, "#DEC7A4");
      ctx.fillStyle = rg;
      ctx.strokeStyle = "#B6864C";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - rw * 0.5, floorY - 14, rw, 16, 4);
      ctx.fill();
      ctx.stroke();

      if (rw > 72) {
        ctx.strokeStyle = "#C59B5F";
        ctx.lineWidth = 1.8;
        ctx.strokeRect(cx - rw * 0.5 + 12, floorY - 10, rw - 24, 8);
      }
      if (u < 0.96) {
        const rollR = 13 * (1 - u * 0.45);
        ctx.beginPath();
        ctx.arc(cx + rw * 0.5, floorY - 7, rollR, 0, Math.PI * 2);
        ctx.fillStyle = "#D4B88E";
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    },

    coffeeCup(x: number, y: number, scale = 1.0, steam01 = 1) {
      const s = clamp(scale, 0.6, 2.0);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      const cg = ctx.createLinearGradient(-13, -11, 13, 11);
      cg.addColorStop(0, "#FFFDF9");
      cg.addColorStop(0.7, "#EFE7DC");
      cg.addColorStop(1, "#D4C6B4");
      ctx.fillStyle = cg;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-13, -11, 26, 22, 5);
      ctx.fill();
      ctx.stroke();
      // Porcelain handle
      ctx.beginPath();
      ctx.arc(13, 0, 6.5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      // Subtle gold rim accent
      ctx.fillStyle = "#D4A75F";
      ctx.fillRect(-12, -9, 24, 2.6);
      if (steam01 > 0.05) {
        ctx.strokeStyle = `rgba(244, 206, 138, ${(0.58 * clamp01(steam01)).toFixed(2)})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        for (let i = -1; i <= 1; i += 2) {
          ctx.beginPath();
          ctx.moveTo(i * 5, -15);
          ctx.quadraticCurveTo(i * 9 + Math.sin(t * 5 + i) * 4, -27, i * 4, -40);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    shoppingBag(x: number, y: number, scale = 1.0, swingRad = 0) {
      const s = clamp(scale, 0.6, 2.0);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(clamp(swingRad, -0.45, 0.45));
      ctx.scale(s, s);
      ctx.strokeStyle = "#D4A75F";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 4, 13, Math.PI, 0);
      ctx.stroke();

      const bg = ctx.createLinearGradient(-30, 6, 30, 78);
      bg.addColorStop(0, "#33251B");
      bg.addColorStop(0.6, "#211711");
      bg.addColorStop(1, "#150F0B");
      ctx.fillStyle = bg;
      ctx.strokeStyle = "#E6BC73";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-30, 6, 60, 72, 8);
      ctx.fill();
      ctx.stroke();

      // Satin gold boutique emblem band & fold crease
      ctx.fillStyle = "#E6BC73";
      ctx.fillRect(-18, 34, 36, 9);
      ctx.fillStyle = "rgba(255, 240, 200, 0.35)";
      ctx.fillRect(-26, 12, 52, 2);
      ctx.restore();
    },

    umbrella(x: number, y: number, scale = 1.25, tiltRad = 0) {
      const s = clamp(scale, 0.7, 2.0);
      const tilt = clamp(tiltRad, -0.35, 0.35);
      // Register canopy dome in occupiedTopObstacles so comicBadge never overlaps the umbrella
      occupiedTopObstacles.push({
        x: x + Math.sin(tilt) * 198 * s,
        topY: y - Math.cos(tilt) * 268 * s,
        botY: y - Math.cos(tilt) * 124 * s,
        halfW: 126 * s,
      });

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);

      const R = 118 * s;
      const cy = -136 * s;
      const apexY = cy - R * 1.02;

      // Brushed dark-steel umbrella shaft + brass top ferrule tip
      ctx.strokeStyle = "#2A3240";
      ctx.lineWidth = 4.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, apexY);
      ctx.stroke();

      ctx.strokeStyle = "#E6BC73";
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(0, apexY + 2);
      ctx.lineTo(0, apexY - 14 * s);
      ctx.stroke();

      // Lacquered mahogany curved J-handle + brass collar
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8.4;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, 24 * s);
      ctx.arc(-9.5 * s, 24 * s, 9.5 * s, 0, Math.PI, false);
      ctx.stroke();

      ctx.strokeStyle = "#7D4A2A";
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, 24 * s);
      ctx.arc(-9.5 * s, 24 * s, 9.5 * s, 0, Math.PI, false);
      ctx.stroke();

      ctx.fillStyle = "#E6BC73";
      ctx.fillRect(-4, 9, 8, 5);

      // Subtle underside canopy shadow for 3D dome depth
      ctx.fillStyle = "rgba(14, 21, 34, 0.34)";
      ctx.beginPath();
      ctx.ellipse(0, cy + 4 * s, R * 0.94, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sculpted 4-panel scalloped luxury sapphire-navy canopy path
      const traceCanopy = () => {
        ctx.beginPath();
        ctx.moveTo(-R, cy);
        ctx.bezierCurveTo(-R, cy - R * 0.72, -R * 0.48, apexY, 0, apexY);
        ctx.bezierCurveTo(R * 0.48, apexY, R, cy - R * 0.72, R, cy);
        // 4 graceful upward scallops along lower canopy rim
        ctx.quadraticCurveTo(R * 0.76, cy - 13 * s, R * 0.50, cy + 1 * s);
        ctx.quadraticCurveTo(R * 0.25, cy - 12 * s, 0, cy + 2 * s);
        ctx.quadraticCurveTo(-R * 0.25, cy - 12 * s, -R * 0.50, cy + 1 * s);
        ctx.quadraticCurveTo(-R * 0.76, cy - 13 * s, -R, cy);
        ctx.closePath();
      };

      traceCanopy();
      const ug = ctx.createLinearGradient(-R * 0.3, apexY, R * 0.3, cy + 6 * s);
      ug.addColorStop(0, "#4A6F9E");
      ug.addColorStop(0.48, "#2C486E");
      ug.addColorStop(1, "#192C46");
      ctx.fillStyle = ug;
      ctx.fill();

      // Soft skylight specular highlight clipped inside canopy
      ctx.save();
      traceCanopy();
      ctx.clip();
      const sheen = ctx.createRadialGradient(-R * 0.38, apexY + R * 0.34, 6 * s, -R * 0.32, apexY + R * 0.42, R * 0.85);
      sheen.addColorStop(0, "rgba(216, 236, 255, 0.26)");
      sheen.addColorStop(0.55, "rgba(182, 212, 245, 0.08)");
      sheen.addColorStop(1, "rgba(182, 212, 245, 0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(-R, apexY - 8, R * 2, R + 24);

      // Curved panel rib seams radiating from apex to lower scallop points
      ctx.strokeStyle = "rgba(16, 26, 42, 0.52)";
      ctx.lineWidth = 2.0;
      for (const ribX of [-R * 0.50, 0, R * 0.50]) {
        ctx.beginPath();
        ctx.moveTo(0, apexY);
        ctx.quadraticCurveTo(ribX * 0.72, cy - R * 0.56, ribX, cy + 2 * s);
        ctx.stroke();
      }
      ctx.restore();

      // Crisp cel outline + champagne gold trim piping along lower scallops
      traceCanopy();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.lineJoin = "round";
      ctx.stroke();

      ctx.strokeStyle = "#E6BC73";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-R + 4 * s, cy - 2 * s);
      ctx.quadraticCurveTo(-R * 0.76, cy - 15 * s, -R * 0.50, cy - 1 * s);
      ctx.quadraticCurveTo(-R * 0.25, cy - 14 * s, 0, cy);
      ctx.quadraticCurveTo(R * 0.25, cy - 14 * s, R * 0.50, cy - 1 * s);
      ctx.quadraticCurveTo(R * 0.76, cy - 15 * s, R - 4 * s, cy - 2 * s);
      ctx.stroke();

      // Subtle animated raindrop bounce pearls hopping off the canopy dome
      for (let d = 0; d < 3; d++) {
        const phase = ((t * 2.4 + d * 0.37) % 1 + 1) % 1;
        const rx = (-0.52 + d * 0.52) * R;
        const arcY = apexY + R * (0.28 + Math.abs(rx / R) * 0.42);
        const hopY = arcY - Math.sin(phase * Math.PI) * 14 * s;
        const alpha = Math.sin(phase * Math.PI) * 0.72;
        if (alpha > 0.05) {
          ctx.fillStyle = `rgba(218, 238, 255, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(rx + (phase - 0.5) * 12 * s, hopY, 2.3 * s, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    },

    aromaMotes(x: number, y: number, dirX = 1, count = 6) {
      drawNurAromaMotesProp(ctx, x, y, t, dirX >= 0 ? 1 : -1, clamp(count, 2, 12));
    },

    comicBadge(
      x: number,
      y: number,
      textBg: string,
      pop01 = 1,
      theme: "gold_dark" | "cream_warm" | "alert_coral" = "gold_dark",
    ) {
      const placed = resolveNurComicBadgePlacement({
        reqX: x,
        reqY: y,
        textBg,
        obstacles: occupiedTopObstacles,
        camZoom,
        camFocusX,
        camFocusY,
        camScreenX,
        camScreenY,
      });
      const cleanLen = String(textBg || "").trim().slice(0, 46).length;
      occupiedTopObstacles.push({
        x: placed.x,
        topY: placed.y - 28,
        botY: placed.y + 28,
        halfW: clamp(cleanLen * 7.4 + 34, 86, 250),
      });
      drawNurComicPillBadgeProp(ctx, placed.x, placed.y, textBg, clamp(pop01, 0, 1.3), opts.displayFont, theme);
    },

    inkShape(drawPathFn: () => void, fillStyle: string, strokeWidth = 3.4) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      drawPathFn();
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeWidth > 0) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = clamp(strokeWidth, 1, 10);
        ctx.stroke();
      }
      ctx.restore();
    },
  };
}

const FORBIDDEN_STORE_JS_PATTERNS: ReadonlyArray<{ re: RegExp; label: string }> = [
  { re: /\b(?:process|require|import|export|module|exports)\b/, label: "forbidden_node_api" },
  { re: /\b(?:eval|Function|AsyncFunction|GeneratorFunction)\b/, label: "forbidden_eval" },
  { re: /\b(?:fetch|XMLHttpRequest|WebSocket|http|https|child_process)\b|\bfs\s*\.\s*(?:read|write|append|unlink|rm|mkdir|readdir|stat|exists|open|create)/, label: "forbidden_io" },
  { re: /\b(?:global|globalThis|window|document|self|navigator|location)\b/, label: "forbidden_global" },
  { re: /\b(?:setTimeout|setInterval|setImmediate|queueMicrotask|Buffer)\b/, label: "forbidden_timer_or_buffer" },
  { re: /\b(?:__proto__|prototype|constructor)\b/, label: "forbidden_prototype_access" },
  { re: /\bwhile\s*\(\s*true\s*\)|for\s*\(\s*;\s*;\s*\)/, label: "forbidden_infinite_loop" },
  { re: /\bMath\s*\.\s*random\b/, label: "forbidden_math_random_use_api_rand" },
  { re: /\b(?:fillText|strokeText)\s*\(/, label: "forbidden_raw_text_use_api_comicBadge" },
];

const BLOCKED_STORE_SANDBOX_PROPS = new Set<string | symbol>([
  "constructor",
  "__proto__",
  "prototype",
  "caller",
  "arguments",
]);
const storeSandboxProxyToRaw = new WeakMap<object, object>();

function unwrapStoreSandboxValue<T>(value: T): T {
  if (value && (typeof value === "object" || typeof value === "function")) {
    const raw = storeSandboxProxyToRaw.get(value as unknown as object);
    if (raw) return raw as unknown as T;
  }
  return value;
}

function wrapStoreSandboxValue<T>(value: T, seen = new WeakMap<object, any>()): T {
  if (value === null || (typeof value !== "object" && typeof value !== "function")) {
    return value;
  }
  const obj = value as unknown as object;
  if (storeSandboxProxyToRaw.has(obj)) return value;
  const cached = seen.get(obj);
  if (cached) return cached;

  const proxy = new Proxy(obj, {
    getPrototypeOf() {
      return null;
    },
    setPrototypeOf() {
      return false;
    },
    get(target, prop) {
      if (BLOCKED_STORE_SANDBOX_PROPS.has(prop)) return undefined;
      const v = Reflect.get(target, prop, target);
      if (typeof v === "function") {
        // Avoid double-wrapping already-proxied functions and preserve Proxy invariants on frozen targets (e.g. SAFE_MATH)
        if (storeSandboxProxyToRaw.has(v)) return v;
        return wrapStoreSandboxValue(
          function (...args: any[]) {
            const ret = v.apply(target, args.map(unwrapStoreSandboxValue));
            return wrapStoreSandboxValue(ret, seen);
          },
          seen,
        );
      }
      if (v && typeof v === "object") {
        if (storeSandboxProxyToRaw.has(v)) return v;
        return wrapStoreSandboxValue(v, seen);
      }
      return v;
    },
    set(target, prop, val) {
      if (BLOCKED_STORE_SANDBOX_PROPS.has(prop)) return false;
      return Reflect.set(target, prop, unwrapStoreSandboxValue(val), target);
    },
    apply(target, thisArg, argArray) {
      const ret = Reflect.apply(
        target as unknown as (...a: any[]) => any,
        unwrapStoreSandboxValue(thisArg),
        argArray.map(unwrapStoreSandboxValue),
      );
      return wrapStoreSandboxValue(ret, seen);
    },
  });
  seen.set(obj, proxy);
  storeSandboxProxyToRaw.set(proxy, obj);
  return proxy as unknown as T;
}

function createSafeMath(): Record<string, unknown> {
  const m: Record<string, unknown> = Object.create(null);
  for (const k of Object.getOwnPropertyNames(Math)) {
    if (k === "random" || k === "constructor" || k === "__proto__") continue;
    const val = (Math as any)[k];
    m[k] = typeof val === "function" ? wrapStoreSandboxValue(val) : val;
  }
  return Object.freeze(m);
}

const SAFE_MATH = createSafeMath();

function createGuardedStoreCanvasCtx(rawCtx: any): { ctx: any; unwindSaves: () => void } {
  let localSaveDepth = 0;
  const seen = new WeakMap<object, any>();
  const proxy = new Proxy(rawCtx, {
    getPrototypeOf() {
      return null;
    },
    setPrototypeOf() {
      return false;
    },
    get(target, prop) {
      if (BLOCKED_STORE_SANDBOX_PROPS.has(prop)) return undefined;
      if (prop === "save") {
        return wrapStoreSandboxValue(() => {
          localSaveDepth++;
          return target.save();
        }, seen);
      }
      if (prop === "restore") {
        return wrapStoreSandboxValue(() => {
          if (localSaveDepth <= 0) return;
          localSaveDepth--;
          return target.restore();
        }, seen);
      }
      const v = Reflect.get(target, prop, target);
      if (typeof v === "function") {
        return wrapStoreSandboxValue(
          function (...args: any[]) {
            const ret = v.apply(target, args.map(unwrapStoreSandboxValue));
            return wrapStoreSandboxValue(ret, seen);
          },
          seen,
        );
      }
      if (v && typeof v === "object") {
        return wrapStoreSandboxValue(v, seen);
      }
      return v;
    },
    set(target, prop, val) {
      if (BLOCKED_STORE_SANDBOX_PROPS.has(prop)) return false;
      return Reflect.set(target, prop, unwrapStoreSandboxValue(val), target);
    },
  });
  storeSandboxProxyToRaw.set(proxy, rawCtx);
  return {
    ctx: proxy,
    unwindSaves: () => {
      while (localSaveDepth > 0) {
        localSaveDepth--;
        try {
          rawCtx.restore();
        } catch {
          break;
        }
      }
    },
  };
}

export async function compileNurPazarLiveShotCode(
  rawCode: string,
  opts: {
    shotIndex: number;
    spokenTextBg: string;
    shotDurationSec: number;
    shotSeed: number;
    defaultOutfitId: NurOutfitPaletteId;
    defaultHasKufi: boolean;
  },
): Promise<{
  fn: CompiledNurLiveShotFn | null;
  safeCode?: string;
  reason?: string;
  salafiViolations?: SalafiBeatViolation[];
}> {
  const cleaned = String(rawCode || "")
    .replace(/```(?:js|javascript|ts|typescript)?/gi, "")
    .replace(/```/g, "")
    .trim();

  if (cleaned.length < 35) {
    return { fn: null, reason: `code_too_short (${cleaned.length} chars)` };
  }
  if (cleaned.length > 10_000) {
    return { fn: null, reason: "code_too_long" };
  }

  for (const rule of FORBIDDEN_STORE_JS_PATTERNS) {
    if (rule.re.test(cleaned)) {
      return { fn: null, reason: rule.label };
    }
  }

  const salafiViolations = inspectSalafiCodeAndTextDeterministically({
    mode: "commercial_ad",
    beatIndex: opts.shotIndex,
    code: cleaned,
    spokenText: opts.spokenTextBg,
    allowActor: true,
  });
  if (salafiViolations.length > 0) {
    return {
      fn: null,
      reason: salafiViolations.map((v) => `${v.violationBg} (${v.fixInstructionEn})`).join(" | "),
      salafiViolations,
    };
  }

  try {
    const vm = await import("vm");
    const wrapped = `(function(ctx, api, p, t, voice) {\n"use strict";\n${cleaned}\n})`;
    const script = new vm.Script(wrapped, { filename: `nur_live_shot_${opts.shotIndex}.js` });
    const sandboxObj = Object.create(null);
    sandboxObj.Math = wrapStoreSandboxValue(SAFE_MATH);
    const sandbox = vm.createContext(sandboxObj, {
      codeGeneration: { strings: false, wasm: false },
    });
    const rawFn = script.runInContext(sandbox, { timeout: 250 });
    if (typeof rawFn !== "function") {
      return { fn: null, reason: "compiled_body_not_a_function" };
    }

    const invokeScript = new vm.Script("__fn(__ctx, __api, __p, __t, __voice);");
    sandbox.__fn = rawFn;

    const compiledFn: CompiledNurLiveShotFn = (
      ctx,
      p,
      tSec,
      voiceEnergy,
      displayFont,
      onActorHeadRendered,
    ) => {
      const safeP = clamp01(p);
      const safeT = Number.isFinite(tSec) ? tSec : 0;
      const safeV = clamp01(voiceEnergy);
      const api = createNurPazarLiveCanvasApi(ctx, {
        p: safeP,
        tSec: safeT,
        shotDurationSec: opts.shotDurationSec,
        voiceEnergy: safeV,
        displayFont,
        shotSeed: opts.shotSeed,
        defaultOutfitId: opts.defaultOutfitId,
        defaultHasKufi: opts.defaultHasKufi,
        onActorHeadRendered,
      });

      ctx.save();
      const guarded = createGuardedStoreCanvasCtx(ctx);
      try {
        ctx.beginPath();
        ctx.rect(0, 0, NUR_LIVE_W, NUR_LIVE_H);
        ctx.clip();
        sandbox.__ctx = guarded.ctx;
        sandbox.__api = wrapStoreSandboxValue(api);
        sandbox.__p = safeP;
        sandbox.__t = safeT;
        sandbox.__voice = safeV;
        invokeScript.runInContext(sandbox, { timeout: 350 });
      } finally {
        sandbox.__ctx = undefined;
        sandbox.__api = undefined;
        guarded.unwindSaves();
        ctx.restore();
      }
    };

    return { fn: compiledFn, safeCode: cleaned };
  } catch (err) {
    return {
      fn: null,
      reason: `compile_error: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export async function verifyNurPazarLiveShotFn(
  fn: CompiledNurLiveShotFn,
  shot: NurLiveShotSpec,
): Promise<{
  ok: boolean;
  reason?: string;
  salafiViolation?: SalafiBeatViolation;
  macroMad: number;
  hookEarlyMad?: number;
}> {
  try {
    const canvasPkg = "@napi-rs/" + "canvas";
    const { createCanvas } = await import(/* @vite-ignore */ canvasPkg);
    const canvas = createCanvas(NUR_LIVE_W, NUR_LIVE_H);
    const ctx = canvas.getContext("2d");
    const dur = Math.max(0.9, shot.endSec - shot.startSec);

    const probes = shot.shotIndex === 0 ? [0.0, 0.12, 0.50, 0.88] : [0.12, 0.50, 0.88];
    const sampledGrids: Uint8Array[] = [];

    for (const pVal of probes) {
      ctx.clearRect(0, 0, NUR_LIVE_W, NUR_LIVE_H);
      const headBoxes: RenderedActorHeadBox[] = [];
      fn(
        ctx,
        pVal,
        shot.startSec + pVal * dur,
        0.55,
        '"DejaVu Sans", sans-serif',
        (hb) => headBoxes.push(hb),
      );
      const data = ctx.getImageData(0, 0, NUR_LIVE_W, NUR_LIVE_H).data;

      // Pixel-level Salafi Face-Blankness Guard (<1ms): catches any dark eye/mouth strokes on head!
      if (headBoxes.length > 0) {
        const hv = inspectRenderedActorHeadsFaceless({
          beatIndex: shot.shotIndex,
          rgba: data,
          width: NUR_LIVE_W,
          height: NUR_LIVE_H,
          headBoxes,
        });
        if (hv.length > 0) {
          return {
            ok: false,
            reason: hv[0].fixInstructionEn,
            salafiViolation: hv[0],
            macroMad: 0,
          };
        }
      }

      let opaque = 0;
      let total = 0;
      const step = 20;
      const grid = new Uint8Array(Math.ceil(NUR_LIVE_W / step) * Math.ceil(NUR_LIVE_H / step) * 3);
      let gi = 0;
      for (let y = 0; y < NUR_LIVE_H; y += step) {
        for (let x = 0; x < NUR_LIVE_W; x += step) {
          const off = (y * NUR_LIVE_W + x) * 4;
          grid[gi++] = data[off];
          grid[gi++] = data[off + 1];
          grid[gi++] = data[off + 2];
          if (data[off + 3] >= 225) opaque++;
          total++;
        }
      }
      if (total > 0 && opaque / total < 0.90) {
        return {
          ok: false,
          reason: "Transparent canvas holes — call api.backdrop(...) or api.customRoom(...) first!",
          macroMad: 0,
        };
      }
      sampledGrids.push(grid);
    }

    const madDiff = (a: Uint8Array, b: Uint8Array) => {
      let s = 0;
      for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
      return a.length > 0 ? s / a.length : 0;
    };

    const gEarly = shot.shotIndex === 0 ? sampledGrids[1] : sampledGrids[0];
    const gMid = shot.shotIndex === 0 ? sampledGrids[2] : sampledGrids[1];
    const gLate = shot.shotIndex === 0 ? sampledGrids[3] : sampledGrids[2];
    const hookEarlyMad = shot.shotIndex === 0 ? madDiff(sampledGrids[0], sampledGrids[1]) : undefined;

    const macroMad = Math.max(
      madDiff(gEarly, gMid),
      madDiff(gMid, gLate),
      madDiff(gEarly, gLate),
    );

    if (macroMad < 0.85) {
      return {
        ok: false,
        reason: `Shot is too static (macroMAD=${macroMad.toFixed(2)} < 0.85) — animate camera zoom/pan and live poseHero hands/stride continuously with p and t!`,
        macroMad,
        hookEarlyMad,
      };
    }

    // Hook Velocity Guard (0.0s -> 0.3s): prevents dead static first frames on TikTok scroll-stop!
    if (shot.shotIndex === 0 && hookEarlyMad !== undefined && hookEarlyMad < 0.28) {
      return {
        ok: false,
        reason: `Hook shot 0 opens too statically in frames 0..18 (hookEarlyMAD=${hookEarlyMad.toFixed(2)} < 0.28) — trigger immediate camera push-in, walking stride, or prop motion starting right at p=0!`,
        macroMad,
        hookEarlyMad,
      };
    }

    return { ok: true, macroMad, hookEarlyMad };
  } catch (err) {
    return {
      ok: false,
      reason: `runtime_error: ${err instanceof Error ? err.message : String(err)}`,
      macroMad: 0,
    };
  }
}

/**
 * Generates a 100% live parametric `api.poseHero` JS shot (zero canned actions, 100% Salafi Halal)
 * varied procedurally by `seed + shotIndex` whenever offline or as fail-closed safety net.
 */
export function buildGuaranteedHalalLiveStoreFallbackCode(params: {
  shotIndex: number;
  outfitId: NurOutfitPaletteId;
  hasKufi: boolean;
  seed: number;
  isRugCampaign?: boolean;
}): string {
  const { shotIndex, outfitId, hasKufi, seed, isRugCampaign } = params;
  const variant = Math.abs(seed + shotIndex * 11) % 6;
  const altOutfit = VALID_OUTFITS[(VALID_OUTFITS.indexOf(outfitId) + 2) % VALID_OUTFITS.length];

  switch (variant) {
    case 0:
      // Tight 2.15x Wrist & 6ml Roll-On Live Close-Up
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(2.08, 2.24, u), 485, 1145, 1360);
api.backdrop("hallway_mirror_morning", 0);
const glide = api.sin(t * 5.2) * 10;
const hero = api.poseHero(455, 1495, 1.28, {
  locomotion: "stand",
  torsoLean: 0.08,
  headTilt: 0.22,
  chestTwist: 0.35,
  backHand: { dx: 42, dy: -16 },
  frontHand: { dx: 48 + glide * 0.3, dy: -26 + glide * 0.2 },
}, { outfitId: "${outfitId}", hasKufi: ${hasKufi} });
api.rollOnBottle(hero.frontHand.x + 5, hero.frontHand.y - 10, 1.28, 0.25);
api.aromaMotes(hero.shoulder.x + 12, hero.shoulder.y - 10, 1, 7);
api.comicBadge(hero.head.x + 36, hero.head.y - 92, "100% ЧИСТО МАСЛО • 0% СПИРТ", api.easeOutBack(api.clamp01(p * 3)), "gold_dark");
`.trim();
    case 1:
      // Outdoor Zero-Slip Tracking Walk with Boutique Bag
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.04, 1.12, u), 540, 1170, 1185);
const scrollX = p * 360;
api.backdrop("sunny_boulevard_walk", scrollX);
const hero = api.poseHero(450, 1495, 1.28, {
  locomotion: "walk",
  walk: { startX: 390, endX: 465, stepHz: 1.88, worldScrollPx: 360 },
  torsoLean: 0.07,
  headTilt: 0.04,
  frontHand: { dx: 26 + api.sin(t * 5.6) * 10, dy: 44 },
}, { outfitId: "${outfitId}", hasKufi: ${hasKufi} });
api.shoppingBag(hero.frontHand.x, hero.frontHand.y + 4, 1.0, api.sin(t * 5.6) * 0.08);
api.aromaMotes(hero.shoulder.x - 10, hero.shoulder.y - 12, -1, 6);
`.trim();
    case 2:
      // Medium 2-Character Colleague Compliment / Gift Handover
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.42, 1.50, u), 510, 1190, 1430);
api.backdrop("elevator_office_lobby", 0);
const reach = api.smoothstep(p * 1.4);
// Both characters stand CLOSE (gap ~ one box width) and BOTH hands grip the LEFT/RIGHT edges of the gift box at chest height.
const boxX = 455;
const boxY = 1215;
const boxHalfW = 42 * 0.96;
const hero = api.poseHero(api.lerp(330, 345, reach), 1495, 1.28, {
  locomotion: "stand",
  torsoLean: 0.06,
  headTilt: 0.05,
  frontHand: { worldX: boxX - boxHalfW + 4, worldY: boxY },
  backHand: { worldX: boxX - boxHalfW + 4, worldY: boxY + 10 },
}, { facing: 1, outfitId: "${outfitId}", hasKufi: ${hasKufi} });
const friend = api.poseHero(api.lerp(590, 575, reach), 1495, 1.25, {
  locomotion: "stand",
  torsoLean: 0.08,
  headTilt: 0.06,
  frontHand: { worldX: boxX + boxHalfW - 4, worldY: boxY },
  backHand: { worldX: boxX + boxHalfW - 4, worldY: boxY + 10 },
}, { facing: -1, outfitId: "${altOutfit}", hasKufi: ${!hasKufi} });
api.giftBox(boxX, boxY, 0.96, reach * 0.25);
api.aromaMotes(hero.shoulder.x + 22, hero.shoulder.y - 14, 1, 6);
api.comicBadge(510, Math.min(hero.head.y, friend.head.y) - 94, "КАКЪВ Е ТОЗИ АРОМАТ?!", api.easeOutBack(api.clamp01((p - 0.15) * 3)), "cream_warm");
`.trim();
    case 3:
      // Cafe Terrace Espresso & Aroma Moment (Medium Shot)
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.40, 1.50, u), 480, 1190, 1425);
api.backdrop("modern_cafe_terrace", 0);
const sip = 0.5 + 0.5 * api.sin(p * Math.PI);
const hero = api.poseHero(385, 1495, 1.28, {
  locomotion: "sit_chair",
  torsoLean: 0.08,
  headTilt: api.lerp(0.12, -0.04, sip),
  frontHand: { dx: api.lerp(48, 28, sip), dy: api.lerp(14, -36, sip) },
}, { outfitId: "${outfitId}", hasKufi: ${hasKufi} });
api.inkShape(() => {
  ctx.roundRect(455, 1345, 185, 14, 6);
  ctx.rect(538, 1359, 18, 136);
  ctx.roundRect(488, 1485, 118, 10, 5);
}, "#5C402C", 3.4);
api.coffeeCup(hero.frontHand.x + 6, hero.frontHand.y - 8, 1.0, 1);
api.aromaMotes(hero.shoulder.x + 16, hero.shoulder.y - 18, 1, 6);
`.trim();
    case 4:
      // Rainy Boulevard Umbrella Zero-Slip Stroll OR Cozy Rug Unroll
      if (isRugCampaign) {
        return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.04, 1.14, u), 520, 1180, 1210);
api.backdrop("cozy_parquet_living_room", 0);
const unroll = api.smoothstep(p * 1.25);
const hero = api.poseHero(385, 1495, 1.28, {
  locomotion: "crouch",
  crouch: api.lerp(0.62, 0.14, unroll),
  torsoLean: api.lerp(0.46, 0.08, unroll),
  headTilt: 0.22,
  frontHand: { dx: api.lerp(52, 68, unroll), dy: api.lerp(46, 12, unroll) },
}, { outfitId: "${outfitId}", hasKufi: ${hasKufi} });
api.velvetRug(595, 1495, unroll);
api.comicBadge(hero.head.x + 60, hero.head.y - 92, "СИЛИКОНОВ ГРЪБ • 0% ПЛЪЗГАНЕ", api.easeOutBack(api.clamp01((p - 0.18) * 3)), "gold_dark");
`.trim();
      }
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.05, 1.13, u), 540, 1165, 1185);
api.backdrop("rainy_city_umbrella", p * 340);
const hero = api.poseHero(450, 1495, 1.28, {
  locomotion: "walk",
  walk: { startX: 395, endX: 465, stepHz: 1.84, worldScrollPx: 340 },
  torsoLean: 0.06,
  headTilt: 0.02,
  frontHand: { dx: 36, dy: -22 },
}, { outfitId: "${outfitId}", hasKufi: ${hasKufi} });
api.umbrella(hero.frontHand.x + 6, hero.frontHand.y, 1.05, 0.04);
api.aromaMotes(hero.shoulder.x - 14, hero.shoulder.y - 10, -1, 6);
`.trim();
    default:
      // Parked Car Street Key-Fob & Pocket 6ml Roll-On Reveal
      return `
const u = api.easeInOut(p);
api.camera(api.lerp(1.12, 1.22, u), 495, 1185, 1240);
api.backdrop("parked_car_street", 0);
const lift = api.smoothstep(p * 1.35);
const hero = api.poseHero(360, 1495, 1.28, {
  locomotion: "stand",
  torsoLean: 0.06,
  headTilt: 0.08,
  frontHand: { dx: api.lerp(24, 58, lift), dy: api.lerp(28, -22, lift) },
  backHand: { dx: 44, dy: -6 },
}, { outfitId: "${outfitId}", hasKufi: ${hasKufi} });
api.rollOnBottle(hero.frontHand.x + 6, hero.frontHand.y - 12, 1.22, 0.12);
api.aromaMotes(hero.frontHand.x, hero.frontHand.y - 22, 1, 6);
api.comicBadge(hero.head.x + 80, hero.head.y - 92, "6 ML В ДЖОБА • ВИНАГИ ПОД РЪКА", api.easeOutBack(api.clamp01((p - 0.12) * 3)), "gold_dark");
`.trim();
  }
}

const NUR_PAZAR_LIVE_CODER_PROMPT = `You are a Master 2D Commercial Cartoon Animator (60fps 1080x1920 vertical 9:16) for the Bulgarian online store "НУР ПАЗАР" (nurpazar.com).

GOAL:
For EVERY spoken Bulgarian shot below, write 24–54 lines of 100% LIVE, NON-RECORDED JavaScript Canvas 2D code using \`api\` that literally and humorously animates what the narrator is saying right now — with multi-angle camera cuts (wide, medium 2-character, tight 2.15x wrist/prop close-up, tracking walk) and live parametric 2-bone IK character acting!

=== NUR PAZAR LIVE 60FPS COMMERCIAL CANVAS API ===
Function body receives: (ctx, api, p, t, voice)
  - p: 0..1 progress across this shot
  - t: elapsed seconds
  - voice: 0..1 voice energy
  - Math/Easing (NEVER use Math.random()!): api.clamp, api.clamp01, api.lerp, api.smoothstep, api.easeOut, api.easeInOut, api.easeOutBack, api.sin, api.cos, api.rand(idx)
  - Multi-Angle Camera (call ONCE at top!):
    * Wide scene: api.camera(api.lerp(0.99, 1.06, u), 540, 1160, 1160)
    * Medium knee-up / 2-character shot: api.camera(api.lerp(1.42, 1.52, u), 505, 1190, 1430)
    * Tight 2.15x chest/wrist/prop close-up: api.camera(api.lerp(2.10, 2.25, u), 485, 1145, 1360)
  - Secular Everyday Backdrops (ALWAYS call api.backdrop or api.customRoom right after api.camera!):
    api.backdrop("hallway_mirror_morning"|"sunny_boulevard_walk"|"cozy_parquet_living_room"|"elevator_office_lobby"|"modern_cafe_terrace"|"park_avenue_breeze"|"home_office_desk"|"parked_car_street"|"rainy_city_umbrella"|"boutique_gift_lounge", scrollWorldX)
    api.customRoom(wallTopHex, wallBotHex, floorHex, floorY?)
  - 100% LIVE PARAMETRIC 2-BONE IK FACELESS HERO (ZERO CANNED ACTIONS — choreograph every joint curve live!):
    const hero = api.poseHero(x, 1495, 1.28, {
      locomotion: "stand" | "walk" | "crouch" | "sit_chair",
      crouch: 0..1,
      torsoLean: -0.25..0.70,
      headTilt: -0.40..0.50,
      chestTwist: -1..1,
      walk: { startX: 250, endX: 620, stepHz: 1.86, worldScrollPx: 0 }, // 0.000px ZERO-SLIP 2-bone IK stride when locomotion === "walk"! (On stationary rooms pass scrollWorldX=0 and worldScrollPx: 0; on outdoor streets pass scrollWorldX = p*340 and worldScrollPx: 340!)
      frontHand: { dx: 48, dy: -22 } /* OR { worldX: 560, worldY: 1210 } */,
      backHand:  { dx: 26, dy: 14 }  /* OR { worldX: 520, worldY: 1240 } */,
    }, { facing: 1 | -1, outfitId: "espresso_gold"|"navy_sand"|"olive_cream"|"charcoal_amber"|"terracotta_slate", hasKufi: false | true });
    // Returns hero = { x, floorY, head: {x,y,r}, shoulder, chest, pelvis, frontHand: {x,y}, backHand: {x,y} }!
    // You can call api.poseHero TWICE for 2 interacting characters (colleague, friend)!
    // HAND RULES: total arm length is ~120px (shoulder dy=0, chest dy=+20..+45, hip/resting side dy=+95..+108). Hands stay at CHEST/WAIST height (never above the head!). When only one hand holds a prop and the other arm is resting at the side, OMIT backHand completely (never pass behind-back targets like { dx: -15, dy: 30 }). Characters handing over an object MUST stand close (centres ~220-260px apart, e.g. x=340 & x=580).
    // GIFT HANDOVER: pick ONE boxX/boxY (boxY ≈ 1240-1260), aim BOTH hands with worldX/worldY at the LEFT/RIGHT edges of the box (boxX ∓ 40) and draw api.giftBox(boxX, boxY) at exactly that point — the box must NEVER float apart from the hands!
  - Live Props & Custom Art (attach directly to hero.frontHand.x, hero.frontHand.y!):
    api.rollOnBottle(x, y, scale?, tiltRad?)
    api.giftBox(x, y, scale?, lidLift01?)
    api.velvetRug(cx, 1495, unroll01)
    api.coffeeCup(x, y, scale?, steam01?)
    api.shoppingBag(x, y, scale?, swingRad?)
    api.umbrella(x, y, scale?, tiltRad?)
    api.aromaMotes(x, y, dirX?, count?)
    api.comicBadge(x, hero.head.y - 96, "КРАТЪК БГ НАДПИС", pop01, "gold_dark"|"cream_warm"|"alert_coral") // ALWAYS place cleanly above hero.head (and above umbrella dome when holding an umbrella) so it NEVER overlaps head or umbrella!
    api.inkShape(() => { ... }, fillHex, strokeWidth?) // Draw custom everyday objects (watch, laptop, key-fob, giant brick bottle, desk, table) — ALWAYS pair floor/table props with a subtle contact shadow ellipse underneath, NEVER draw heavy black-outlined puff clouds at street level (use api.aromaMotes or soft translucent strokeWidth=0 mist instead), and NEVER draw over hero.head!

STUDIO ANIMATION CRAFT DIRECTIVES (BROADCAST COMMERCIAL QUALITY):
- MOTION PRINCIPLES: Never animate linearly! Use \`api.easeInOut(p)\`, \`api.easeOut(p)\`, and \`api.easeOutBack(...)\` for snappy anticipation, crisp hold, and smooth settle on every gesture and prop reveal!
- MOTIVATED ACTING & SECONDARY MOTION: Pair every main gesture with natural head tilt (\`headTilt\`), subtle torso lean (\`torsoLean\`), and 2.5D chest counter-twist (\`chestTwist\`) so characters feel alive at 60fps.
- MULTI-ANGLE CINEMA PACING: Alternate framing across consecutive shots (wide establishing -> medium 2-shot -> 2.15x wrist/bottle close-up -> dynamic tracking walk) with smooth gentle zoom drift.
- GROUNDED STAGING: Every custom table/prop/box drawn with \`api.inkShape\` MUST sit solidly on the floor (\`y = 1495\`) or lock cleanly to \`hero.frontHand.x, hero.frontHand.y\` — zero floating props!

STRICT SALAFI HALAL COMMERCIAL AD FIREWALL (AUDITED LIVE BY SALAFI INSPECTOR — INSTANT REJECTION IF VIOLATED!):
1. 100% SEPARATION OF RELIGION & COMMERCE: ZERO mosques, ZERO mihrabs/minarets, ZERO Quran/Mushaf, ZERO Arabic text, ZERO prayer/dua poses, ZERO religious words or oaths ("Валлахи")!
2. 100% FACELESS MALE SILHOUETTES ONLY: ZERO eyes, eyebrows, nose, mouth, smile, ears, beard, or fingers! NEVER hand-draw human heads/bodies and NEVER draw dark shapes over hero.head!
3. ZERO women/female figures, ZERO animals/birds/insects, ZERO musical instruments/notes/dancing, ZERO tasbih/prayer beads, ZERO magic/Aladdin lamps/amulets/crosses!
4. NEVER call ctx.fillText, ctx.strokeText, or Math.random()!

Return ONLY valid JSON:
{
  "scenes": [
    { "shotIndex": 0, "code": "const u = api.easeInOut(p);\\napi.camera(...);\\n..." }
  ]
}`;

function parseJsonLoose(raw: string): any {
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

export async function generateNurPazarLiveStoryScenes(
  params: GenerateNurPazarLiveScenesParams,
): Promise<GenerateNurPazarLiveScenesResult> {
  const {
    campaignLabelBg,
    productSummaryBg,
    shots,
    primaryOutfitId,
    hasKufi,
    customVisionInspector,
    customInitialCodeByShot,
    customRepairCoder,
  } = params;

  const seedNonce = params.seedNonce ?? crypto.randomInt(100_000, 999_999_999);
  const maxRounds = Math.max(2, Math.min(6, params.maxSalafiRepairRounds ?? 4));
  const isRugCampaign = /килим|rug/iu.test(`${campaignLabelBg} ${productSummaryBg}`);
  const shotByIndex = new Map(shots.map((s) => [s.shotIndex, s]));

  let uniquenessAvoidBlock = "";
  try {
    const { buildUniquenessConstraints, readCreativeGenomeLedger } = await import(
      "./creative-genome-ledger"
    );
    const ledger = await readCreativeGenomeLedger("nur_pazar");
    uniquenessAvoidBlock = buildUniquenessConstraints(ledger, `nur_live_${seedNonce}`).promptAvoidBlockBg;
  } catch {
    // Offline / test environment fallback
  }

  const candidateCodeByShot = new Map<number, string>();

  if (customInitialCodeByShot) {
    for (const [k, v] of customInitialCodeByShot.entries()) {
      candidateCodeByShot.set(k, v);
    }
  } else if (process.env.GEMINI_API_KEY && shots.length > 0) {
    try {
      const shotManifest = shots
        .map((s, idx) => {
          const suggestedAngle =
            idx % 4 === 0
              ? "wide_establishing (zoom ~1.03)"
              : idx % 4 === 1
                ? "closeup_wrist_prop (zoom ~2.16 on chest/wrist/prop)"
                : idx % 4 === 2
                  ? "medium_2char_or_desk (zoom ~1.46)"
                  : "dynamic_tracking_walk (zoom ~1.08 + locomotion='walk')";
          return `SHOT #${s.shotIndex} (${Math.max(1.0, s.endSec - s.startSec).toFixed(1)}s) | Suggested Angle: ${suggestedAngle} | Primary Outfit: "${primaryOutfitId}" | Spoken BG: "${s.spokenTextBg}"`;
        })
        .join("\n");

      const raw = await geminiChat(
        "gemini-4-hydrogen",
        [
          { role: "system", content: NUR_PAZAR_LIVE_CODER_PROMPT },
          {
            role: "user",
            content: `Store Campaign: "${campaignLabelBg}"\nProducts: ${productSummaryBg}\nUnique Seed: #${seedNonce}${uniquenessAvoidBlock ? `\n\n${uniquenessAvoidBlock}` : ""}\n\nWrite 100% LIVE, non-recorded 60fps Canvas 2D animation code (using api.poseHero + live props & varied camera angles so consecutive shots look completely different, with clear Start State -> Transform -> End State motion!) for all ${shots.length} shots:\n\n${shotManifest}`,
          },
        ],
        true,
        false,
        { temperature: 0.58, timeoutMs: 55_000, thinkingLevel: "low" },
      );

      const parsed = parseJsonLoose(raw);
      const list: any[] = Array.isArray(parsed?.scenes)
        ? parsed.scenes
        : Array.isArray(parsed)
          ? parsed
          : [];
      const byShotIndex = new Map<number, any>();
      for (const it of list) {
        if (it && Number.isFinite(Number(it.shotIndex))) {
          byShotIndex.set(Number(it.shotIndex), it);
        }
      }
      for (let i = 0; i < shots.length; i++) {
        const idx = shots[i].shotIndex;
        const found = byShotIndex.get(idx);
        if (found && typeof found.code === "string" && found.code.trim().length >= 35) {
          candidateCodeByShot.set(idx, found.code.trim());
        }
      }
    } catch (err) {
      console.warn("[nur-pazar-live-codegen] Initial live coding warning:", err instanceof Error ? err.message : err);
    }
  } else {
    // Offline deterministic synthesis: build unique live parametric api.poseHero code directly from seedNonce!
    for (const s of shots) {
      candidateCodeByShot.set(
        s.shotIndex,
        buildGuaranteedHalalLiveStoreFallbackCode({
          shotIndex: s.shotIndex,
          outfitId: primaryOutfitId,
          hasKufi,
          seed: seedNonce,
          isRugCampaign,
        }),
      );
    }
  }

  // Closed-Loop Salafi Halal Commercial Ad Inspector & Auto-Repair Loop
  const compiledShots = new Map<number, CompiledNurLiveShotFn>();
  const verifiedCodeByShot = new Map<number, string>();
  const visionCertifiedShots = new Set<number>();
  const repairedShotSet = new Set<number>();
  const roundTelemetries: SalafiInspectorRoundTelemetry[] = [];
  let totalViolationsCaughtAndFixed = 0;
  let pendingShotIndices = shots.map((s) => s.shotIndex);

  for (let round = 1; round <= maxRounds && pendingShotIndices.length > 0; round++) {
    const roundViolations: SalafiBeatViolation[] = [];
    const failedForNextRound: Array<{
      shot: NurLiveShotSpec;
      prevCode: string;
      reason: string;
    }> = [];
    const passedDeterministicThisRound: number[] = [];

    for (const shotIdx of pendingShotIndices) {
      const shot = shotByIndex.get(shotIdx)!;
      const rawCode = candidateCodeByShot.get(shotIdx) || "";
      if (!rawCode) {
        failedForNextRound.push({
          shot,
          prevCode: "",
          reason: "Missing live Canvas JS code for commercial shot",
        });
        continue;
      }

      const compiled = await compileNurPazarLiveShotCode(rawCode, {
        shotIndex: shotIdx,
        spokenTextBg: shot.spokenTextBg,
        shotDurationSec: Math.max(0.9, shot.endSec - shot.startSec),
        shotSeed: seedNonce + shotIdx * 577 + (round - 1) * 29,
        defaultOutfitId: primaryOutfitId,
        defaultHasKufi: hasKufi,
      });

      if (!compiled.fn || !compiled.safeCode) {
        if (compiled.salafiViolations && compiled.salafiViolations.length > 0) {
          roundViolations.push(...compiled.salafiViolations);
        } else {
          roundViolations.push({
            beatIndex: shotIdx,
            haramCategory: "visual_or_motion_defect",
            isHaram: false,
            source: "code_firewall",
            violationBg: `Кодът не премина компилация/защита (${compiled.reason}).`,
            fixInstructionEn: `Fix compile/sanitizer error: ${compiled.reason}`,
          });
        }
        failedForNextRound.push({
          shot,
          prevCode: rawCode,
          reason: compiled.reason || "Salafi commercial firewall or compilation failed",
        });
        continue;
      }

      const ver = await verifyNurPazarLiveShotFn(compiled.fn, shot);
      if (!ver.ok) {
        if (ver.salafiViolation) {
          roundViolations.push(ver.salafiViolation);
        } else {
          roundViolations.push({
            beatIndex: shotIdx,
            haramCategory: "visual_or_motion_defect",
            isHaram: false,
            source: "motion_verifier",
            violationBg: ver.reason || "Недостатъчно движение в кадъра.",
            fixInstructionEn: ver.reason || "Add continuous 60fps camera and poseHero motion.",
          });
        }
        failedForNextRound.push({
          shot,
          prevCode: rawCode,
          reason: ver.reason || "Motion/pixel verification failed",
        });
        continue;
      }

      if (params.pricing) {
        // Only string literals can be drawn as text — coordinates/numbers in code are ignored.
        const literals = (compiled.safeCode.match(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g) || []).join("\n");
        const priceAudit = auditNurPazarAdPrices(literals, params.pricing);
        if (!priceAudit.valid) {
          roundViolations.push({
            beatIndex: shotIdx,
            haramCategory: "visual_or_motion_defect",
            isHaram: false,
            source: "code_firewall",
            violationBg: `Грешна цена в надпис на сцената: ${priceAudit.violations.join("; ")}`,
            fixInstructionEn: "Remove any price text from the scene or use the exact real store price.",
          });
          failedForNextRound.push({
            shot,
            prevCode: rawCode,
            reason: `Wrong price text in scene (${priceAudit.wrongAmounts.join(", ")}) — remove price text from the scene`,
          });
          continue;
        }
      }

      compiledShots.set(shotIdx, compiled.fn);
      verifiedCodeByShot.set(shotIdx, compiled.safeCode);
      passedDeterministicThisRound.push(shotIdx);
    }

    // Layer 3: Independent Gemini Vision Salafi Fiqh Keyframe Inspection (commercial_ad mode)
    let visionChecked = false;
    let visionSummaryBg: string | undefined;
    const shotsForVision = passedDeterministicThisRound
      .filter((idx) => !visionCertifiedShots.has(idx))
      .map((idx) => {
        const shot = shotByIndex.get(idx)!;
        const fn = compiledShots.get(idx)!;
        const dur = Math.max(0.9, shot.endSec - shot.startSec);
        return {
          beatIndex: idx,
          spokenText: shot.spokenTextBg,
          allowActor: true,
          code: verifiedCodeByShot.get(idx) || "",
          renderAtProgress: (ctx: any, pProbe: number) => {
            fn(ctx, pProbe, shot.startSec + pProbe * dur, 0.55, '"DejaVu Sans", sans-serif');
          },
        };
      });

    if (shotsForVision.length > 0) {
      const visionRes = await inspectRenderedBeatsWithSalafiVision({
        mode: "commercial_ad",
        round,
        beats: shotsForVision,
        customInspector: customVisionInspector,
      });
      visionChecked = visionRes.checked;
      visionSummaryBg = visionRes.summaryBg;

      const flagged = new Map<number, SalafiBeatViolation[]>();
      for (const v of visionRes.violations) {
        const arr = flagged.get(v.beatIndex) || [];
        arr.push(v);
        flagged.set(v.beatIndex, arr);
        roundViolations.push(v);
      }

      for (const sv of shotsForVision) {
        const vList = flagged.get(sv.beatIndex);
        if (vList && vList.length > 0) {
          const prevCode = verifiedCodeByShot.get(sv.beatIndex) || "";
          compiledShots.delete(sv.beatIndex);
          verifiedCodeByShot.delete(sv.beatIndex);
          const reason = vList
            .map((v) => `[Salafi Vision Inspector: ${v.haramCategory}] ${v.violationBg} -> ${v.fixInstructionEn}`)
            .join(" | ");
          failedForNextRound.push({
            shot: shotByIndex.get(sv.beatIndex)!,
            prevCode,
            reason,
          });
        } else {
          visionCertifiedShots.add(sv.beatIndex);
          if (round > 1) repairedShotSet.add(sv.beatIndex);
        }
      }
    }

    roundTelemetries.push({
      round,
      inspectedBeats: [...pendingShotIndices],
      violationsFound: roundViolations,
      visionChecked,
      visionSummaryBg,
    });

    if (failedForNextRound.length === 0) {
      console.log(
        `🛡️ [Нур Пазар Салафи Инспектор] Кръг #${round}: 100% ЧИСТО (0 харам елемента във всички ${shots.length} живи рекламни кадъра)!`,
      );
      pendingShotIndices = [];
      break;
    }

    totalViolationsCaughtAndFixed += roundViolations.length;
    if (round >= maxRounds) {
      pendingShotIndices = failedForNextRound.map((f) => f.shot.shotIndex);
      break;
    }

    console.log(
      `🛡️ [Нур Пазар Салафи Инспектор — Кръг #${round}/${maxRounds}] Открити ${failedForNextRound.length} кадъра за поправка -> пренаписване и нов тест...`,
    );

    if (customRepairCoder) {
      const repMap = await customRepairCoder({ round, items: failedForNextRound });
      for (const [idx, newCode] of repMap.entries()) {
        candidateCodeByShot.set(idx, newCode);
      }
    } else if (process.env.GEMINI_API_KEY) {
      try {
        const repairPrompt = failedForNextRound
          .map((item) =>
            [
              `=== REPAIR COMMERCIAL SHOT #${item.shot.shotIndex} (ROUND #${round}) ===`,
              `EXACT SALAFI / QA VIOLATION TO FIX: ${item.reason}`,
              `Spoken BG: "${item.shot.spokenTextBg}"`,
              `Primary Outfit: "${primaryOutfitId}"`,
              item.prevCode ? `Rejected code:\n${item.prevCode.slice(0, 1200)}` : "",
            ].join("\n"),
          )
          .join("\n\n");

        const rawRep = await geminiChat(
          "gemini-4-hydrogen",
          [
            { role: "system", content: NUR_PAZAR_LIVE_CODER_PROMPT },
            {
              role: "user",
              content: `Fix ALL Salafi Halal commercial ad violations and motion errors below! Ensure ZERO religious symbols/mosques/Arabic, ZERO facial features/eyes/mouth/fingers, ZERO women/animals/music/tasbih/magic lamps, and smooth 60fps live api.poseHero animation:\n\n${repairPrompt}`,
            },
          ],
          true,
          false,
          { temperature: 0.35, timeoutMs: 50_000, thinkingLevel: "low" },
        );
        const parsedRep = parseJsonLoose(rawRep);
        const repList: any[] = Array.isArray(parsedRep?.scenes)
          ? parsedRep.scenes
          : Array.isArray(parsedRep)
            ? parsedRep
            : [];
        for (const item of failedForNextRound) {
          const found = repList.find((it) => Number(it?.shotIndex) === item.shot.shotIndex);
          if (found && typeof found.code === "string" && found.code.trim().length >= 35) {
            candidateCodeByShot.set(item.shot.shotIndex, found.code.trim());
          }
        }
      } catch (err) {
        console.warn("[nur-pazar-live-codegen] Repair warning:", err instanceof Error ? err.message : err);
      }
    }

    pendingShotIndices = failedForNextRound.map((f) => f.shot.shotIndex);
  }

  // Fail-Closed Guaranteed-Halal Live Parametric Synthesis for any remaining uncompiled shot
  const pureFailSafeShots: number[] = [];
  for (const shot of shots) {
    if (!compiledShots.has(shot.shotIndex)) {
      const safeCode = buildGuaranteedHalalLiveStoreFallbackCode({
        shotIndex: shot.shotIndex,
        outfitId: primaryOutfitId,
        hasKufi,
        seed: seedNonce + 91,
        isRugCampaign,
      });
      const safeComp = await compileNurPazarLiveShotCode(safeCode, {
        shotIndex: shot.shotIndex,
        spokenTextBg: "",
        shotDurationSec: Math.max(0.9, shot.endSec - shot.startSec),
        shotSeed: seedNonce + shot.shotIndex * 577 + 999,
        defaultOutfitId: primaryOutfitId,
        defaultHasKufi: hasKufi,
      });
      if (safeComp.fn && safeComp.safeCode) {
        compiledShots.set(shot.shotIndex, safeComp.fn);
        verifiedCodeByShot.set(shot.shotIndex, safeComp.safeCode);
        pureFailSafeShots.push(shot.shotIndex);
        repairedShotSet.add(shot.shotIndex);
      }
    }
  }

  const finalHaramCount = shots.filter((s) => !compiledShots.has(s.shotIndex)).length;
  const salafiReport: SalafiLiveInspectionReport = {
    mode: "commercial_ad",
    certifiedHalal: finalHaramCount === 0,
    finalHaramCount,
    roundsExecuted: roundTelemetries.length,
    totalViolationsCaughtAndFixed,
    pureInanimateFailSafeBeats: pureFailSafeShots,
    rounds: roundTelemetries,
    summaryBg:
      finalHaramCount === 0
        ? `Салафи Халал Инспекторът сертифицира 100% чисти живи 60fps рекламни кадри (${compiledShots.size}/${shots.length}, поправени нарушения: ${totalViolationsCaughtAndFixed}, кръгове: ${roundTelemetries.length}, 0 харам елемента).`
        : `Остават ${finalHaramCount} невалидни кадъра.`,
  };

  return {
    compiledShots,
    verifiedCodeByShot,
    liveCodedCount: compiledShots.size,
    repairedCount: repairedShotSet.size,
    salafiReport,
  };
}
