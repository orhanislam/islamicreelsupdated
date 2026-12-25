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
    // Symmetric C2 quintic cinema dip (f'=f''=0 at u=0, u=0.5 apex, and u=1 -> zero V-kink & zero boundary pop!)
    const dipAlpha = (u < 0.5 ? smootherstep01(u * 2) : smootherstep01((1 - u) * 2)) * 0.992;
    const crossU = clamp01((u - 0.42) / 0.16);
    if (crossU > 0.001) {
      ctx.save();
      ctx.globalAlpha = smootherstep01(crossU);
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }
    if (dipAlpha > 0.002) {
      ctx.save();
      ctx.fillStyle = hexAlpha(activeBeat.palette.vignetteDark || "#04060D", dipAlpha);
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    return;
  }

  if (kind === "light_wipe") {
    const fromRight = activeBeat.lightSource.x01 < prevBeat.lightSource.x01;
    const seamX = fromRight ? W * (1 - ease) : W * ease;

    if (ease > 0.0005) {
      ctx.save();
      ctx.beginPath();
      if (fromRight) {
        ctx.rect(seamX, 0, W - seamX, H);
      } else {
        ctx.rect(0, 0, seamX, H);
      }
      ctx.clip();
      ctx.drawImage(offCanvas, 0, 0);
      ctx.restore();
    }

    // Soft golden light veil along the moving wipe seam (C∞ smoothBell entry/exit)
    const veilW = 190;
    const veilAlpha = smoothBell(u) * 0.58;
    if (veilAlpha > 0.003) {
      ctx.save();
      const vg = ctx.createLinearGradient(seamX - veilW * 0.5, 0, seamX + veilW * 0.5, 0);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(0.5, hexAlpha(activeBeat.palette.accentWarm, veilAlpha));
      vg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = vg;
      ctx.fillRect(seamX - veilW * 0.5, 0, veilW, H);
      ctx.restore();
    }
    return;
  }

  if (kind === "push_pan") {
    const dir = activeBeat.shotIndex % 2 === 0 ? -1 : 1;
    const shiftIn = -dir * (1 - ease) * 140;
    const bell = smoothBell(u);
    ctx.save();
    // Seamless pan-in with zero u=0/u=1 pop (C∞ bell-enveloped motion trail)
    if (bell > 0.003) {
      ctx.globalAlpha = bell * 0.28;
      ctx.drawImage(offCanvas, shiftIn * 0.45, 0);
    }
    ctx.globalAlpha = ease;
    ctx.drawImage(offCanvas, shiftIn * 0.16, 0);
    ctx.globalAlpha = smoothClamp(ease * ease);
    ctx.drawImage(offCanvas, 0, 0);
    ctx.restore();
    return;
  }

  if (kind === "light_match_cut") {
    ctx.save();
    ctx.globalAlpha = ease;
    ctx.drawImage(offCanvas, 0, 0);

    // Bridge orb gliding smoothly from previous lightSource to next lightSource (C∞ pulse)
    const px = prevBeat.lightSource.x01 * W;
    const py = prevBeat.lightSource.y01 * H;
    const nx = activeBeat.lightSource.x01 * W;
    const ny = activeBeat.lightSource.y01 * H;
    const gx = px + (nx - px) * ease;
    const gy = py + (ny - py) * ease;
    const pulse = smoothBell(u);
    if (pulse > 0.003) {
      const orbR = 140 + pulse * 140;
      const g = ctx.createRadialGradient(gx, gy, 8, gx, gy, orbR);
      g.addColorStop(0, hexAlpha("#FFFBEB", pulse * 0.72));
      g.addColorStop(0.45, hexAlpha(activeBeat.palette.accentPrimary, pulse * 0.32));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(gx - orbR, gy - orbR, orbR * 2, orbR * 2);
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

function smoothClamp(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
