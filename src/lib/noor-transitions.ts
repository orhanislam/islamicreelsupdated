import * as culori from "culori";
import type { TikTokCinemaBeat, TikTokCinemaSceneId } from "./tiktok-islamic-cinema-director";

/**
 * NOOR CINEMA 9.0 — CINEMATIC SHOT TRANSITIONS
 *
 * Replaces uniform 0.45s cross-dissolves with scene-aware transitions:
 *   - light_wipe: directional golden light veil sweeping from previous to next shot
 *   - light_match_cut: celestial/lantern light orb glides smoothly across the cut
 *   - dip_to_black: moody cinema dip across dramatic tonal contrasts
 *   - push_pan: smooth lateral push between worlds of the same visual family
 *   - crossfade: gentle fallback dissolve
 */

const W = 1080;
const H = 1920;

export type NoorTransitionKind =
  | "light_wipe"
  | "light_match_cut"
  | "dip_to_black"
  | "push_pan"
  | "crossfade";

const HIGH_INTENSITY_SCENES = new Set<TikTokCinemaSceneId>([
  "scene_epic_halal_battle",
  "scene_raging_fire_warning",
  "scene_shattering_iron_chains",
  "scene_ocean_tempest_ark",
  "safi_warning_steps_beam",
  "safi_cracking_speech_bubble",
  "scene_fortress_shield_citadel",
]);

const SERENE_SCENES = new Set<TikTokCinemaSceneId>([
  "scene_night_masjid_tahajjud",
  "scene_starry_courtyard_dua",
  "scene_serene_lake_reflection",
  "scene_reading_book_sanctuary",
  "scene_warm_home_hearth_mercy",
  "sabr_moonlight_prayer_dua",
  "sabr_tahajjud_wakeup_night",
  "sabr_masjid_brothers_salam",
]);

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hexAlpha(hex: string, alpha: number): string {
  const a = clamp01(alpha);
  try {
    const c = culori.rgb(hex);
    if (!c) return `rgba(245, 199, 107, ${a.toFixed(3)})`;
    const r = Math.round(clamp01(c.r) * 255);
    const g = Math.round(clamp01(c.g) * 255);
    const b = Math.round(clamp01(c.b) * 255);
    return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
  } catch {
    return `rgba(245, 199, 107, ${a.toFixed(3)})`;
  }
}

/**
 * Deterministically picks the best transition between two consecutive shots.
 */
export function pickTransitionKind(
  prevBeat: TikTokCinemaBeat,
  activeBeat: TikTokCinemaBeat,
): NoorTransitionKind {
  const intenseToSerene =
    HIGH_INTENSITY_SCENES.has(prevBeat.sceneId) && SERENE_SCENES.has(activeBeat.sceneId);
  const sereneToIntense =
    SERENE_SCENES.has(prevBeat.sceneId) && HIGH_INTENSITY_SCENES.has(activeBeat.sceneId);
  if (intenseToSerene || sereneToIntense) {
    return "dip_to_black";
  }

  if (prevBeat.visualFamily === activeBeat.visualFamily) {
    return activeBeat.shotIndex % 2 === 0 ? "push_pan" : "light_wipe";
  }

  const dx = activeBeat.lightSource.x01 - prevBeat.lightSource.x01;
  const dy = activeBeat.lightSource.y01 - prevBeat.lightSource.y01;
  if (Math.hypot(dx, dy) > 0.12) {
    return "light_match_cut";
  }

  return "light_wipe";
}

function smootherstep01(v: number): number {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function smoothBell(v: number): number {
  const s = Math.sin(clamp01(v) * Math.PI);
  return s * s;
}

/**
 * Composites transition from `ctx` (prevBeat already drawn) to `offCanvas` (activeBeat already drawn).
 * Zero offscreen canvas allocations.
 */
export function renderShotTransition(params: {
  ctx: any;
  offCanvas: any;
  prevBeat: TikTokCinemaBeat;
  activeBeat: TikTokCinemaBeat;
  u01: number;
  kind: NoorTransitionKind;
}): void {
  const { ctx, offCanvas, prevBeat, activeBeat, u01, kind } = params;
  const u = clamp01(u01);
  // C2 quintic smootherstep (f'=f''=0 at u=0,1; smooth inflection at u=0.5)
  const ease = smootherstep01(u);

  if (kind === "dip_to_black") {
    // C∞ raised-cosine bell (sin^2): zero derivative at u=0, u=0.5, u=1 and gentle max slope pi!
    const dipAlpha = smoothBell(u) * 0.985;
    const crossU = clamp01((u - 0.42) / 0.16);
    if (crossU > 0.001) {
      ctx.save();
      ctx.globalAlpha = smootherstep01(crossU);
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (dipAlpha > 0.002) {
      // Iris-feathered velvet cinema dip: perimeter closes slightly ahead of optical center!
      const darkHex = activeBeat.palette.vignetteDark || "#04060D";
      const centerAlpha = dipAlpha * (0.78 + 0.22 * dipAlpha);
      const edgeAlpha = clamp01(dipAlpha * 1.08);
      ctx.save();
      const irisG = ctx.createRadialGradient(W * 0.5, H * 0.48, 120, W * 0.5, H * 0.48, 1180);
      irisG.addColorStop(0, hexAlpha(darkHex, centerAlpha));
      irisG.addColorStop(0.62, hexAlpha(darkHex, (centerAlpha + edgeAlpha) * 0.5));
      irisG.addColorStop(1, hexAlpha(darkHex, edgeAlpha));
      ctx.fillStyle = irisG;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (kind === "light_wipe") {
    const fromRight = activeBeat.lightSource.x01 < prevBeat.lightSource.x01;
    // C∞ raised-cosine sweep (zero start/end velocity, gentle peak slope π/2 = 1.571 vs 1.875 -> ultra-silky 60fps motion!)
    const wipeEase = 0.5 - 0.5 * Math.cos(u * Math.PI);
    const slant = 76;
    const featherHalfW = 72;
    const totalTravel = W + slant + featherHalfW * 2;
    const seamTopX = fromRight
      ? W + slant + featherHalfW - totalTravel * wipeEase
      : -featherHalfW + totalTravel * wipeEase;
    const seamBotX = seamTopX - slant;

    if (wipeEase > 0.0005) {
      // 1. Solid revealed region cleanly behind the feathered leading edge
      const solidTopX = fromRight ? seamTopX + featherHalfW : seamTopX - featherHalfW;
      const solidBotX = fromRight ? seamBotX + featherHalfW : seamBotX - featherHalfW;
      ctx.save();
      ctx.beginPath();
      if (fromRight) {
        ctx.moveTo(solidTopX, 0);
        ctx.lineTo(W + slant + featherHalfW * 2, 0);
        ctx.lineTo(W + slant + featherHalfW * 2, H);
        ctx.lineTo(solidBotX, H);
      } else {
        ctx.moveTo(-slant - featherHalfW * 2, 0);
        ctx.lineTo(solidTopX, 0);
        ctx.lineTo(solidBotX, H);
        ctx.lineTo(-slant - featherHalfW * 2, H);
      }
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();

      // 2. 22-band C2-feathered diagonal dissolve zone across [-featherHalfW .. +featherHalfW] (~6.5px per band)
      //    Eliminates visible strip steps even across high-contrast dark-to-bright doorways with ZERO offscreen allocations!
      const stripCount = 22;
      const stripW = (featherHalfW * 2) / stripCount;
      for (let si = 0; si < stripCount; si++) {
        // frac = 0 at leading edge (entering), 1 at trailing edge (meeting solid region)
        const frac = (si + 0.5) / stripCount;
        const stripAlpha = smootherstep01(frac);
        const offsetA = fromRight
          ? -featherHalfW + si * stripW
          : featherHalfW - (si + 1) * stripW;
        const offsetB = offsetA + stripW + 0.8; // +0.8px overlap prevents subpixel anti-alias hairline cracks
        ctx.save();
        ctx.globalAlpha = stripAlpha;
        ctx.beginPath();
        ctx.moveTo(seamTopX + offsetA, 0);
        ctx.lineTo(seamTopX + offsetB, 0);
        ctx.lineTo(seamBotX + offsetB, H);
        ctx.lineTo(seamBotX + offsetA, H);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(offCanvas, 0, 0);
        ctx.restore();
      }
    }

    // Angled feathered anamorphic cinema light-leak sweep (warm optical bloom masking the soft dissolve band)
    const veilAlpha = smoothBell(u);
    if (veilAlpha > 0.002) {
      const seamMidX = (seamTopX + seamBotX) * 0.5;
      const angle = Math.atan2(H, seamBotX - seamTopX) - Math.PI * 0.5;
      const diagLen = Math.hypot(W, H) + 240;

      ctx.save();
      ctx.translate(seamMidX, H * 0.5);
      ctx.rotate(angle);
      ctx.globalCompositeOperation = "screen";

      // Broad warm outer atmospheric light-leak veil
      const outerW = 240;
      const og = ctx.createLinearGradient(-outerW * 0.5, 0, outerW * 0.5, 0);
      og.addColorStop(0, "rgba(0,0,0,0)");
      og.addColorStop(0.24, hexAlpha(activeBeat.palette.accentPrimary || "#E5B454", veilAlpha * 0.14));
      og.addColorStop(0.5, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", veilAlpha * 0.31));
      og.addColorStop(0.76, hexAlpha(activeBeat.palette.accentPrimary || "#E5B454", veilAlpha * 0.14));
      og.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = og;
      ctx.fillRect(-outerW * 0.5, -diagLen * 0.5, outerW, diagLen);

      // Soft luminous ivory-gold optical core streak
      const coreW = 80;
      const cg = ctx.createLinearGradient(-coreW * 0.5, 0, coreW * 0.5, 0);
      cg.addColorStop(0, "rgba(0,0,0,0)");
      cg.addColorStop(0.32, hexAlpha("#FFF3CA", veilAlpha * 0.12));
      cg.addColorStop(0.5, hexAlpha("#FFFBF0", veilAlpha * 0.24));
      cg.addColorStop(0.68, hexAlpha("#FFF3CA", veilAlpha * 0.12));
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.fillRect(-coreW * 0.5, -diagLen * 0.5, coreW, diagLen);

      ctx.restore();
    }
    return;
  }

  if (kind === "push_pan") {
    const dir = activeBeat.shotIndex % 2 === 0 ? -1 : 1;
    const bell = smoothBell(u);
    // Single clean overscanned lateral push-zoom (ZERO triple-ghosting, ZERO edge seams, 100% exact at u=0 and u=1!)
    const zoom = 1 + bell * 0.048;
    const shiftX = -dir * bell * 22;

    if (ease > 0.0005) {
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate(W * 0.5 + shiftX, H * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-W * 0.5, -H * 0.5);
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    // Subtle directional golden light-drift atmosphere across peak motion
    if (bell > 0.004) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const streakX = dir < 0 ? W * (1 - ease) : W * ease;
      const streakW = 460;
      const sg = ctx.createLinearGradient(streakX - streakW * 0.5, 0, streakX + streakW * 0.5, 0);
      sg.addColorStop(0, "rgba(0,0,0,0)");
      sg.addColorStop(0.5, hexAlpha(activeBeat.palette.accentWarm || "#F5D27B", bell * 0.22));
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(streakX - streakW * 0.5, 0, streakW, H);
      ctx.restore();
    }
    return;
  }

  if (kind === "light_match_cut") {
    const pulse = smoothBell(u);
    // Subtle C∞ optical zoom breathe peaking cleanly at midpoint (100% identity at u=0 and u=1!)
    const matchZoom = 1 + pulse * 0.016;
    ctx.save();
    if (ease > 0.0005) {
      ctx.save();
      ctx.globalAlpha = ease;
      ctx.translate(W * 0.5, H * 0.5);
      ctx.scale(matchZoom, matchZoom);
      ctx.translate(-W * 0.5, -H * 0.5);
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    // Bridge orb gliding smoothly from previous lightSource to next lightSource with trailing comet & anamorphic lens flare
    const px = prevBeat.lightSource.x01 * W;
    const py = prevBeat.lightSource.y01 * H;
    const nx = activeBeat.lightSource.x01 * W;
    const ny = activeBeat.lightSource.y01 * H;
    const gx = px + (nx - px) * ease;
    const gy = py + (ny - py) * ease;
    if (pulse > 0.003) {
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "screen";

      // Soft trailing comet wake lagging slightly behind the gliding orb
      const trailEase = smootherstep01(clamp01(u - 0.09));
      const tx = px + (nx - px) * trailEase;
      const ty = py + (ny - py) * trailEase;
      const trailR = 110 + pulse * 95;
      const tg = ctx.createRadialGradient(tx, ty, 4, tx, ty, trailR);
      tg.addColorStop(0, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.34));
      tg.addColorStop(0.55, hexAlpha(activeBeat.palette.accentPrimary || "#D4A146", pulse * 0.14));
      tg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = tg;
      ctx.fillRect(tx - trailR, ty - trailR, trailR * 2, trailR * 2);

      // Core celestial bridge orb bloom
      const orbR = 165 + pulse * 170;
      const g = ctx.createRadialGradient(gx, gy, 6, gx, gy, orbR);
      g.addColorStop(0, hexAlpha("#FFFDF0", pulse * 0.88));
      g.addColorStop(0.24, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.54));
      g.addColorStop(0.58, hexAlpha(activeBeat.palette.accentPrimary || "#D4A146", pulse * 0.22));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(gx - orbR, gy - orbR, orbR * 2, orbR * 2);

      // Subtle horizontal anamorphic cinema lens streak across the orb
      const flareHalfW = 240 + pulse * 180;
      const flareHalfH = 14 + pulse * 10;
      const fg = ctx.createLinearGradient(gx - flareHalfW, gy, gx + flareHalfW, gy);
      fg.addColorStop(0, "rgba(0,0,0,0)");
      fg.addColorStop(0.32, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.18));
      fg.addColorStop(0.5, hexAlpha("#FFFDF2", pulse * 0.44));
      fg.addColorStop(0.68, hexAlpha(activeBeat.palette.accentWarm || "#F8DF9C", pulse * 0.18));
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(gx, gy, flareHalfW, flareHalfH, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Fallback crossfade
  ctx.save();
  ctx.globalAlpha = ease;
  ctx.drawImage(offCanvas, 0, 0);
  ctx.restore();
}
