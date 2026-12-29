/**
 * SABR 2D EXTENDED LIVING WORLDS (+264 Signature 60fps Salafi Halal Worlds -> 280 Total)
 *
 * 100% deterministic (zero Math.random()), 100% Salafi Halal sacred-safe worlds
 * (zero faces, zero animals/birds/insects, dark top safe-zone band y=0..460 for crisp captions).
 */

import {
  computeSabrZeroSlipWalkPlacement,
  drawSabr2DStickman,
  isSabrWalkingAction,
} from "./sabr-2d-stickman-rig";
import {
  isSabr2DPack2World,
  renderSabr2DPack2World,
  SABR_2D_PACK2_WORLDS,
  type Sabr2DPack2WorldId,
} from "./sabr-2d-worlds-pack2";
import {
  isSabr2DPack3World,
  renderSabr2DPack3World,
  SABR_2D_PACK3_WORLDS,
  type Sabr2DPack3WorldId,
} from "./sabr-2d-worlds-pack3";
import {
  isSabr2DPack4World,
  renderSabr2DPack4World,
  SABR_2D_PACK4_CHARACTER_WORLDS,
  SABR_2D_PACK4_SYMBOLIC_WORLDS,
  SABR_2D_PACK4_WORLDS,
  type Pack4BeatActorContext,
  type Sabr2DPack4CharacterWorldId,
  type Sabr2DPack4SymbolicWorldId,
  type Sabr2DPack4WorldId,
} from "./sabr-2d-worlds-pack4";
import {
  isSabr2DPack5World,
  renderSabr2DPack5World,
  SABR_2D_PACK5_CHARACTER_WORLDS,
  SABR_2D_PACK5_SYMBOLIC_WORLDS,
  SABR_2D_PACK5_WORLDS,
  type Pack5BeatActorContext,
  type Sabr2DPack5CharacterWorldId,
  type Sabr2DPack5SymbolicWorldId,
  type Sabr2DPack5WorldId,
} from "./sabr-2d-worlds-pack5";
import {
  isSabr2DPack6World,
  renderSabr2DPack6World,
  SABR_2D_PACK6_CHARACTER_WORLDS,
  SABR_2D_PACK6_SYMBOLIC_WORLDS,
  SABR_2D_PACK6_WORLDS,
  type Pack6BeatActorContext,
  type Sabr2DPack6CharacterWorldId,
  type Sabr2DPack6SymbolicWorldId,
  type Sabr2DPack6WorldId,
} from "./sabr-2d-worlds-pack6";
import {
  isSabr2DPack7World,
  renderSabr2DPack7World,
  SABR_2D_PACK7_CHARACTER_WORLDS,
  SABR_2D_PACK7_SYMBOLIC_WORLDS,
  SABR_2D_PACK7_WORLDS,
  type Pack7BeatActorContext,
  type Sabr2DPack7CharacterWorldId,
  type Sabr2DPack7SymbolicWorldId,
  type Sabr2DPack7WorldId,
} from "./sabr-2d-worlds-pack7";
import {
  isSabr2DPack8World,
  renderSabr2DPack8World,
  SABR_2D_PACK8_CHARACTER_WORLDS,
  SABR_2D_PACK8_SYMBOLIC_WORLDS,
  SABR_2D_PACK8_WORLDS,
  type Pack8BeatActorContext,
  type Sabr2DPack8CharacterWorldId,
  type Sabr2DPack8SymbolicWorldId,
  type Sabr2DPack8WorldId,
} from "./sabr-2d-worlds-pack8";
import {
  isSabr2DPack9World,
  renderSabr2DPack9World,
  SABR_2D_PACK9_CHARACTER_WORLDS,
  SABR_2D_PACK9_SYMBOLIC_WORLDS,
  SABR_2D_PACK9_WORLDS,
  type Pack9BeatActorContext,
  type Sabr2DPack9CharacterWorldId,
  type Sabr2DPack9SymbolicWorldId,
  type Sabr2DPack9WorldId,
} from "./sabr-2d-worlds-pack9";
import {
  isSabr2DPack10World,
  renderSabr2DPack10World,
  SABR_2D_PACK10_CHARACTER_WORLDS,
  SABR_2D_PACK10_SYMBOLIC_WORLDS,
  SABR_2D_PACK10_WORLDS,
  type Pack10BeatActorContext,
  type Sabr2DPack10CharacterWorldId,
  type Sabr2DPack10SymbolicWorldId,
  type Sabr2DPack10WorldId,
} from "./sabr-2d-worlds-pack10";
import {
  isSabr2DPack11World,
  renderSabr2DPack11World,
  SABR_2D_PACK11_CHARACTER_WORLDS,
  SABR_2D_PACK11_SYMBOLIC_WORLDS,
  SABR_2D_PACK11_WORLDS,
  type Pack11BeatActorContext,
  type Sabr2DPack11CharacterWorldId,
  type Sabr2DPack11SymbolicWorldId,
  type Sabr2DPack11WorldId,
} from "./sabr-2d-worlds-pack11";
import {
  isSabr2DPack12World,
  renderSabr2DPack12World,
  SABR_2D_PACK12_CHARACTER_WORLDS,
  SABR_2D_PACK12_SYMBOLIC_WORLDS,
  SABR_2D_PACK12_WORLDS,
  type Pack12BeatActorContext,
  type Sabr2DPack12CharacterWorldId,
  type Sabr2DPack12SymbolicWorldId,
  type Sabr2DPack12WorldId,
} from "./sabr-2d-worlds-pack12";
import {
  isSabr2DPack13World,
  renderSabr2DPack13World,
  SABR_2D_PACK13_WORLDS,
  type Sabr2DPack13WorldId,
} from "./sabr-2d-worlds-pack13";
import {
  isSabr2DPack14World,
  renderSabr2DPack14World,
  SABR_2D_PACK14_WORLDS,
  type Sabr2DPack14WorldId,
} from "./sabr-2d-worlds-pack14";

export {
  SABR_2D_PACK2_WORLDS,
  SABR_2D_PACK3_WORLDS,
  SABR_2D_PACK4_CHARACTER_WORLDS,
  SABR_2D_PACK4_SYMBOLIC_WORLDS,
  SABR_2D_PACK4_WORLDS,
  SABR_2D_PACK5_CHARACTER_WORLDS,
  SABR_2D_PACK5_SYMBOLIC_WORLDS,
  SABR_2D_PACK5_WORLDS,
  SABR_2D_PACK6_CHARACTER_WORLDS,
  SABR_2D_PACK6_SYMBOLIC_WORLDS,
  SABR_2D_PACK6_WORLDS,
  SABR_2D_PACK7_CHARACTER_WORLDS,
  SABR_2D_PACK7_SYMBOLIC_WORLDS,
  SABR_2D_PACK7_WORLDS,
  SABR_2D_PACK8_CHARACTER_WORLDS,
  SABR_2D_PACK8_SYMBOLIC_WORLDS,
  SABR_2D_PACK8_WORLDS,
  SABR_2D_PACK9_CHARACTER_WORLDS,
  SABR_2D_PACK9_SYMBOLIC_WORLDS,
  SABR_2D_PACK9_WORLDS,
  SABR_2D_PACK10_CHARACTER_WORLDS,
  SABR_2D_PACK10_SYMBOLIC_WORLDS,
  SABR_2D_PACK10_WORLDS,
  SABR_2D_PACK11_CHARACTER_WORLDS,
  SABR_2D_PACK11_SYMBOLIC_WORLDS,
  SABR_2D_PACK11_WORLDS,
  SABR_2D_PACK12_CHARACTER_WORLDS,
  SABR_2D_PACK12_SYMBOLIC_WORLDS,
  SABR_2D_PACK12_WORLDS,
  SABR_2D_PACK13_WORLDS,
  SABR_2D_PACK14_WORLDS,
  type Pack4BeatActorContext,
  type Pack5BeatActorContext,
  type Pack6BeatActorContext,
  type Pack7BeatActorContext,
  type Pack8BeatActorContext,
  type Pack9BeatActorContext,
  type Pack10BeatActorContext,
  type Pack11BeatActorContext,
  type Pack12BeatActorContext,
  type Sabr2DPack2WorldId,
  type Sabr2DPack3WorldId,
  type Sabr2DPack4CharacterWorldId,
  type Sabr2DPack4SymbolicWorldId,
  type Sabr2DPack4WorldId,
  type Sabr2DPack5CharacterWorldId,
  type Sabr2DPack5SymbolicWorldId,
  type Sabr2DPack5WorldId,
  type Sabr2DPack6CharacterWorldId,
  type Sabr2DPack6SymbolicWorldId,
  type Sabr2DPack6WorldId,
  type Sabr2DPack7CharacterWorldId,
  type Sabr2DPack7SymbolicWorldId,
  type Sabr2DPack7WorldId,
  type Sabr2DPack8CharacterWorldId,
  type Sabr2DPack8SymbolicWorldId,
  type Sabr2DPack8WorldId,
  type Sabr2DPack9CharacterWorldId,
  type Sabr2DPack9SymbolicWorldId,
  type Sabr2DPack9WorldId,
  type Sabr2DPack10CharacterWorldId,
  type Sabr2DPack10SymbolicWorldId,
  type Sabr2DPack10WorldId,
  type Sabr2DPack11CharacterWorldId,
  type Sabr2DPack11SymbolicWorldId,
  type Sabr2DPack11WorldId,
  type Sabr2DPack12CharacterWorldId,
  type Sabr2DPack12SymbolicWorldId,
  type Sabr2DPack12WorldId,
  type Sabr2DPack13WorldId,
  type Sabr2DPack14WorldId,
};

const W = 1080;
const H = 1920;

export type Sabr2DExtendedWorldId =
  | "sabr_rain_window_contemplation"
  | "sabr_oasis_reflection_mirror"
  | "sabr_ancient_library_scrolls"
  | "sabr_bridge_over_mist_valley"
  | "sabr_lighthouse_dark_sea"
  | "sabr_cedar_roots_storm"
  | "sabr_starry_compass_dunes"
  | "sabr_candle_to_dawn_arch"
  | "sabr_mountain_waterfall_mist"
  | "sabr_crescent_minaret_dawn"
  | "sabr_courtyard_colonnade_sun"
  | "sabr_cracked_earth_spring"
  | "sabr_desert_caravan_horizon"
  | "sabr_copper_mirror_clearing"
  | "sabr_qalam_ink_parchment"
  | "sabr_cypress_avenue_rain"
  | "sabr_stained_mihrab_rays"
  | "sabr_night_sea_moonpath"
  | "sabr_alpine_pines_fog"
  | "sabr_sand_dunes_wind_sweep"
  | "sabr_stone_steps_clouds"
  | "sabr_lantern_bridge_dusk"
  | "sabr_marble_basin_wudu"
  | "sabr_dawn_clouds_parting"
  | Sabr2DPack2WorldId
  | Sabr2DPack3WorldId
  | Sabr2DPack4WorldId
  | Sabr2DPack5WorldId
  | Sabr2DPack6WorldId
  | Sabr2DPack7WorldId
  | Sabr2DPack8WorldId
  | Sabr2DPack9WorldId
  | Sabr2DPack10WorldId
  | Sabr2DPack11WorldId
  | Sabr2DPack12WorldId
  | Sabr2DPack13WorldId
  | Sabr2DPack14WorldId;

export const EXTENDED_SABR_2D_WORLDS: readonly Sabr2DExtendedWorldId[] = [
  "sabr_rain_window_contemplation",
  "sabr_oasis_reflection_mirror",
  "sabr_ancient_library_scrolls",
  "sabr_bridge_over_mist_valley",
  "sabr_lighthouse_dark_sea",
  "sabr_cedar_roots_storm",
  "sabr_starry_compass_dunes",
  "sabr_candle_to_dawn_arch",
  "sabr_mountain_waterfall_mist",
  "sabr_crescent_minaret_dawn",
  "sabr_courtyard_colonnade_sun",
  "sabr_cracked_earth_spring",
  "sabr_desert_caravan_horizon",
  "sabr_copper_mirror_clearing",
  "sabr_qalam_ink_parchment",
  "sabr_cypress_avenue_rain",
  "sabr_stained_mihrab_rays",
  "sabr_night_sea_moonpath",
  "sabr_alpine_pines_fog",
  "sabr_sand_dunes_wind_sweep",
  "sabr_stone_steps_clouds",
  "sabr_lantern_bridge_dusk",
  "sabr_marble_basin_wudu",
  "sabr_dawn_clouds_parting",
  ...SABR_2D_PACK2_WORLDS,
  ...SABR_2D_PACK3_WORLDS,
  ...SABR_2D_PACK4_WORLDS,
  ...SABR_2D_PACK5_WORLDS,
  ...SABR_2D_PACK6_WORLDS,
  ...SABR_2D_PACK7_WORLDS,
  ...SABR_2D_PACK8_WORLDS,
  ...SABR_2D_PACK9_WORLDS,
  ...SABR_2D_PACK10_WORLDS,
  ...SABR_2D_PACK11_WORLDS,
  ...SABR_2D_PACK12_WORLDS,
  ...SABR_2D_PACK13_WORLDS,
  ...SABR_2D_PACK14_WORLDS,
] as const;

export function isExtendedSabr2DWorld(id: string): id is Sabr2DExtendedWorldId {
  return (EXTENDED_SABR_2D_WORLDS as readonly string[]).includes(id);
}

function seeded01(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function wrap01(v: number): number {
  return ((v % 1) + 1) % 1;
}

function cycleBell(u01: number): number {
  const s = Math.sin(Math.max(0, Math.min(1, u01)) * Math.PI);
  return s * s;
}

function smootherstep01(v: number): number {
  const t = v < 0 ? 0 : v > 1 ? 1 : v;
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function fillSky(ctx: any, stops: Array<[number, string]>): void {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [pos, col] of stops) g.addColorStop(pos, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawPointedArchPath(ctx: any, cx: number, baseY: number, halfW: number, archH: number): void {
  const topY = baseY - archH;
  const shoulderY = topY + archH * 0.36;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx - halfW, shoulderY);
  ctx.quadraticCurveTo(cx - halfW * 0.92, topY + archH * 0.1, cx, topY);
  ctx.quadraticCurveTo(cx + halfW * 0.92, topY + archH * 0.1, cx + halfW, shoulderY);
  ctx.lineTo(cx + halfW, baseY);
  ctx.closePath();
}

function drawExtendedWorldActorIfRequested(
  ctx: any,
  beat: Pack4BeatActorContext | undefined,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed: number,
): void {
  if (!beat || beat.action === "symbolic_only") return;
  const floorY = 1488;
  const scale = 1.12;
  const facing: 1 | -1 = seed % 2 === 0 ? 1 : -1;
  const baseX = facing === 1 ? 470 : 610;
  let actorX = baseX;
  let walkCycle: number | undefined;
  if (isSabrWalkingAction(beat.action)) {
    const dur = Math.max(1.6, beat.endSec - beat.startSec);
    const wp = computeSabrZeroSlipWalkPlacement({
      baseX,
      progress01,
      beatDurationSec: dur,
      scale,
      facing,
      action: beat.action,
      minX: 210,
      maxX: 820,
    });
    actorX = wp.x;
    walkCycle = wp.walkCycle;
  }

  // Soft studio contact shadow grounding character onto stage floor
  ctx.save();
  const shGrad = ctx.createRadialGradient(actorX, floorY + 4, 10, actorX, floorY + 4, 82 * scale);
  shGrad.addColorStop(0, "rgba(4, 8, 16, 0.48)");
  shGrad.addColorStop(0.65, "rgba(4, 8, 16, 0.22)");
  shGrad.addColorStop(1, "rgba(4, 8, 16, 0)");
  ctx.fillStyle = shGrad;
  ctx.beginPath();
  ctx.ellipse(actorX, floorY + 4, 82 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const garmentColors = ["ivory", "sand", "slate", "emerald", "navy"] as const;
  drawSabr2DStickman(ctx, {
    x: actorX,
    floorY,
    scale,
    facing,
    tSec,
    beatProgress01: progress01,
    style: beat.renderStyle,
    action: beat.action,
    prop: beat.prop,
    kufiColor: beat.kufiColor,
    garmentColor: garmentColors[Math.abs(seed) % garmentColors.length],
    garmentMode: "flowing_thobe",
    voiceEnergy,
    walkCycle,
    drawReflection: false,
  });
}

function applyExtendedWorldDepthAtmosphere(
  ctx: any,
  tSec: number,
  seed: number,
  worldId: Sabr2DExtendedWorldId,
): void {
  // Mood-adaptive cinema horizon mist + soft floor depth grounding across all extended worlds
  ctx.save();
  const id = String(worldId);
  const isCoolNight = /night|moon|star|midnight|obsidian|winter|snow|frost|rain|storm|mist|cave|well|cobalt|indigo|eclipse|lunar/i.test(id);
  const isEmeraldGarden = /garden|olive|oasis|meadow|cypress|palm|grove|spring|orchard|botanical|forest|vine|valley|river/i.test(id);
  const mistRgb = isCoolNight
    ? "142, 186, 238"
    : isEmeraldGarden
      ? "168, 224, 196"
      : "255, 224, 162";
  const mistPeakAlpha = isCoolNight ? 0.075 : 0.065;

  const mistDrift = Math.sin(tSec * 0.55 + (seed % 11)) * 18;
  const mistGrad = ctx.createLinearGradient(0, 1180 + mistDrift, 0, 1520 + mistDrift);
  mistGrad.addColorStop(0, `rgba(${mistRgb}, 0)`);
  mistGrad.addColorStop(0.5, `rgba(${mistRgb}, ${mistPeakAlpha})`);
  mistGrad.addColorStop(1, "rgba(10, 14, 24, 0)");
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 1160, W, 380);

  const floorShade = ctx.createLinearGradient(0, 1520, 0, H);
  floorShade.addColorStop(0, "rgba(4, 7, 14, 0)");
  floorShade.addColorStop(1, "rgba(4, 7, 14, 0.24)");
  ctx.fillStyle = floorShade;
  ctx.fillRect(0, 1520, W, H - 1520);
  ctx.restore();
}

export function renderExtendedSabr2DWorld(
  ctx: any,
  worldId: Sabr2DExtendedWorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 17,
  beat?: Pack4BeatActorContext,
): void {
  if (isSabr2DPack2World(worldId)) {
    renderSabr2DPack2World(ctx, worldId, tSec, progress01, voiceEnergy, seed);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    drawExtendedWorldActorIfRequested(ctx, beat, tSec, progress01, voiceEnergy, seed);
    return;
  }
  if (isSabr2DPack3World(worldId)) {
    renderSabr2DPack3World(ctx, worldId, tSec, progress01, voiceEnergy, seed);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    drawExtendedWorldActorIfRequested(ctx, beat, tSec, progress01, voiceEnergy, seed);
    return;
  }
  if (isSabr2DPack4World(worldId)) {
    renderSabr2DPack4World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack5World(worldId)) {
    renderSabr2DPack5World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack6World(worldId)) {
    renderSabr2DPack6World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack7World(worldId)) {
    renderSabr2DPack7World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack8World(worldId)) {
    renderSabr2DPack8World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack9World(worldId)) {
    renderSabr2DPack9World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack10World(worldId)) {
    renderSabr2DPack10World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack11World(worldId)) {
    renderSabr2DPack11World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack12World(worldId)) {
    renderSabr2DPack12World(ctx, worldId, tSec, progress01, voiceEnergy, seed, beat);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    return;
  }
  if (isSabr2DPack13World(worldId)) {
    renderSabr2DPack13World(ctx, worldId, tSec, progress01, voiceEnergy, seed);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    drawExtendedWorldActorIfRequested(ctx, beat, tSec, progress01, voiceEnergy, seed);
    return;
  }
  if (isSabr2DPack14World(worldId)) {
    renderSabr2DPack14World(ctx, worldId, tSec, progress01, voiceEnergy, seed);
    applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
    drawExtendedWorldActorIfRequested(ctx, beat, tSec, progress01, voiceEnergy, seed);
    return;
  }
  renderBaseExtendedSabr2DWorld(ctx, worldId, tSec, progress01, voiceEnergy, seed);
  applyExtendedWorldDepthAtmosphere(ctx, tSec, seed, worldId);
  drawExtendedWorldActorIfRequested(ctx, beat, tSec, progress01, voiceEnergy, seed);
}

function renderBaseExtendedSabr2DWorld(
  ctx: any,
  worldId: Sabr2DExtendedWorldId,
  tSec: number,
  progress01: number,
  voiceEnergy: number,
  seed = 17,
): void {
  const pulse = 1 + voiceEnergy * 0.08;

  if (worldId === "sabr_rain_window_contemplation") {
    // Deep stormy cobalt exterior seen through a warm candlelit pointed stained-arch window
    fillSky(ctx, [
      [0, "#08101E"],
      [0.45, "#152842"],
      [0.75, "#23405E"],
      [1, "#0B121D"],
    ]);

    // Distant blue rain streaks outside window
    ctx.save();
    ctx.strokeStyle = "rgba(170, 210, 245, 0.28)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 42; i++) {
      const rx = seeded01(seed, i * 3 + 1) * W;
      const ry = ((seeded01(seed, i * 3 + 2) * H + tSec * (540 + (i % 5) * 90)) % (H + 180)) - 90;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 58);
      ctx.stroke();
    }
    ctx.restore();

    // Warm interior stone wall framing the glowing pointed arch window (counter-clockwise cutout)
    ctx.save();
    ctx.fillStyle = "#141118";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    // Inner pointed arch subpath (reversing direction guarantees hole in nonzero AND evenodd!)
    const cx = W * 0.5;
    const baseY = 1440;
    const halfW = 340;
    const archH = 860;
    const topY = baseY - archH;
    const shoulderY = topY + archH * 0.36;
    ctx.moveTo(cx + halfW, baseY);
    ctx.lineTo(cx + halfW, shoulderY);
    ctx.quadraticCurveTo(cx + halfW * 0.92, topY + archH * 0.1, cx, topY);
    ctx.quadraticCurveTo(cx - halfW * 0.92, topY + archH * 0.1, cx - halfW, shoulderY);
    ctx.lineTo(cx - halfW, baseY);
    ctx.closePath();
    ctx.fill("evenodd");

    // Warm amber interior windowsill glow
    const sillGlow = ctx.createRadialGradient(W * 0.5, 1430, 30, W * 0.5, 1430, 420 * pulse);
    sillGlow.addColorStop(0, "rgba(255, 198, 108, 0.48)");
    sillGlow.addColorStop(0.55, "rgba(218, 134, 58, 0.14)");
    sillGlow.addColorStop(1, "rgba(218, 134, 58, 0)");
    ctx.fillStyle = sillGlow;
    ctx.fillRect(0, 1000, W, 860);

    // Lattice mullions inside arch
    ctx.strokeStyle = "rgba(28, 22, 32, 0.85)";
    ctx.lineWidth = 10;
    drawPointedArchPath(ctx, W * 0.5, 1440, 340, 860);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 580);
    ctx.lineTo(W * 0.5, 1440);
    ctx.moveTo(W * 0.5 - 340, 1020);
    ctx.lineTo(W * 0.5 + 340, 1020);
    ctx.moveTo(W * 0.5 - 340, 1230);
    ctx.lineTo(W * 0.5 + 340, 1230);
    ctx.stroke();

    // Slow glass droplets sliding down the panes (C∞ boundary fade = 0% wrap pop)
    for (let i = 0; i < 20; i++) {
      const dx = W * 0.5 + (seeded01(seed + 4, i * 2) - 0.5) * 600;
      const u = wrap01(seeded01(seed + 4, i * 2 + 1) + (tSec * (24 + (i % 4) * 10)) / 760);
      const dy = 660 + u * 760;
      const alpha = 0.45 * cycleBell(u);
      if (alpha < 0.005) continue;
      ctx.fillStyle = `rgba(220, 238, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 4, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Simple pillar candle on stone sill
    ctx.fillStyle = "#2A2029";
    ctx.fillRect(140, 1435, 800, 48);
    ctx.fillStyle = "#EBD9B7";
    ctx.fillRect(W * 0.5 - 24, 1345, 48, 92);
    const flicker = Math.sin(tSec * 9.5) * 3;
    ctx.fillStyle = "#FFD978";
    ctx.beginPath();
    ctx.ellipse(W * 0.5 + flicker * 0.4, 1326, 11, 22 + flicker * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_oasis_reflection_mirror") {
    // Serene nocturnal desert oasis with starry sky mirrored across rippling water
    fillSky(ctx, [
      [0, "#050B1A"],
      [0.36, "#0F2442"],
      [0.58, "#1F445C"],
      [0.62, "#132B3D"],
      [1, "#06101B"],
    ]);

    // Stars in upper sky & mirrored softly in lower water
    for (let i = 0; i < 55; i++) {
      const sx = seeded01(seed + 1, i * 3) * W;
      const sy = 60 + seeded01(seed + 1, i * 3 + 1) * 900;
      const tw = 0.45 + 0.55 * Math.sin(tSec * 2.2 + i * 1.7);
      const r = 1.4 + seeded01(seed + 1, i * 3 + 2) * 2.4;
      ctx.fillStyle = `rgba(255, 244, 214, ${(tw * 0.85).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      // Mirror reflection below horizon (y=1140)
      const my = 1140 + (1140 - sy) * 0.68;
      if (my < H - 40) {
        const waveX = Math.sin(tSec * 2.1 + my * 0.04) * 8;
        ctx.fillStyle = `rgba(248, 226, 174, ${(tw * 0.28).toFixed(3)})`;
        ctx.fillRect(sx + waveX - r * 2, my, r * 4, 2);
      }
    }

    // Horizon dunes silhouette
    ctx.fillStyle = "#0A1726";
    ctx.beginPath();
    ctx.moveTo(0, 1140);
    ctx.quadraticCurveTo(260, 1045, 520, 1110);
    ctx.quadraticCurveTo(820, 1020, W, 1125);
    ctx.lineTo(W, 1160);
    ctx.lineTo(0, 1160);
    ctx.closePath();
    ctx.fill();

    // Animated moonlit water shimmer bands & drifting turquoise aurora glow across the oasis
    const moonX = W * 0.5 + Math.sin(tSec * 0.55) * 95;
    const moonGlow = ctx.createRadialGradient(moonX, 820, 18, moonX, 820, 340 * pulse);
    moonGlow.addColorStop(0, "rgba(255, 240, 188, 0.72)");
    moonGlow.addColorStop(0.45, "rgba(110, 210, 200, 0.24)");
    moonGlow.addColorStop(1, "rgba(110, 210, 200, 0)");
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 480, W, 680);

    for (let row = 0; row < 16; row++) {
      const wy = 1175 + row * 44;
      const shift = Math.sin(tSec * (2.2 + row * 0.14) + row * 1.1) * (85 + row * 12);
      const bandW = 240 + (row % 4) * 95;
      ctx.fillStyle = row % 2 === 0 ? "rgba(248, 224, 152, 0.22)" : "rgba(112, 206, 220, 0.18)";
      ctx.beginPath();
      ctx.roundRect(W * 0.5 + shift - bandW * 0.5, wy, bandW, 14, 7);
      ctx.fill();
    }

    // Expanding concentric golden-silver water ripples in center of oasis (smooth spawn + decay)
    ctx.save();
    for (let k = 0; k < 6; k++) {
      const phase = wrap01(tSec * 0.45 + k / 6);
      const rx = 50 + phase * 480;
      const ry = 18 + phase * 145;
      const rippleAlpha = Math.sin(phase * Math.PI) * (1 - phase * 0.35) * 0.62;
      if (rippleAlpha < 0.005) continue;
      ctx.strokeStyle = `rgba(243, 213, 134, ${rippleAlpha.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1420, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_ancient_library_scrolls") {
    // Tall classical Islamic library hall with wooden shelving, glowing scroll, and diagonal sunbeam
    fillSky(ctx, [
      [0, "#100B09"],
      [0.45, "#231712"],
      [0.85, "#332219"],
      [1, "#120B08"],
    ]);

    // Wooden shelves on left and right
    ctx.fillStyle = "#1B110D";
    ctx.fillRect(0, 360, 210, 1360);
    ctx.fillRect(W - 210, 360, 210, 1360);
    ctx.fillStyle = "#3E291D";
    for (let y = 440; y < 1660; y += 135) {
      ctx.fillRect(0, y, 210, 14);
      ctx.fillRect(W - 210, y, 210, 14);
      for (let b = 0; b < 5; b++) {
        ctx.fillStyle = b % 2 === 0 ? "#5C3D28" : "#2D423A";
        ctx.fillRect(22 + b * 34, y - 82, 24, 82);
        ctx.fillRect(W - 190 + b * 34, y - 78, 24, 78);
      }
      ctx.fillStyle = "#3E291D";
    }

    // Warm diagonal sunlight shaft descending onto carved reading desk
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const beam = ctx.createLinearGradient(160, 420, 740, 1480);
    beam.addColorStop(0, "rgba(255, 226, 152, 0.28)");
    beam.addColorStop(0.65, "rgba(243, 198, 108, 0.14)");
    beam.addColorStop(1, "rgba(243, 198, 108, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(210, 420);
    ctx.lineTo(520, 420);
    ctx.lineTo(900, 1520);
    ctx.lineTo(360, 1520);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Carved reading desk + illuminated unfurling parchment scroll
    ctx.fillStyle = "#2E1C13";
    ctx.fillRect(230, 1350, 620, 280);
    ctx.fillStyle = "#462C1E";
    ctx.fillRect(210, 1335, 660, 28);

    const unfurl = 160 + Math.sin(progress01 * Math.PI * 0.5) * 190;
    ctx.fillStyle = "#F3E3C2";
    ctx.beginPath();
    ctx.roundRect(W * 0.5 - unfurl, 1275, unfurl * 2, 72, 10);
    ctx.fill();
    ctx.fillStyle = "#C99A49";
    ctx.fillRect(W * 0.5 - unfurl - 14, 1265, 18, 92);
    ctx.fillRect(W * 0.5 + unfurl - 4, 1265, 18, 92);

    // Floating dust motes in sunbeam
    for (let i = 0; i < 24; i++) {
      const mx = 260 + seeded01(seed + 7, i * 2) * 560 + Math.sin(tSec + i) * 18;
      const u = wrap01(seeded01(seed + 7, i * 2 + 1) - (tSec * 22) / 900);
      const my = 540 + u * 900;
      const alpha = 0.55 * cycleBell(u);
      if (alpha < 0.005) continue;
      ctx.fillStyle = `rgba(255, 232, 168, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (worldId === "sabr_bridge_over_mist_valley") {
    // Narrow monumental stone bridge crossing a deep misty canyon toward a glowing sunrise
    fillSky(ctx, [
      [0, "#0E1629"],
      [0.42, "#283D5B"],
      [0.64, "#D79252"],
      [0.72, "#F6C87A"],
      [1, "#121D2D"],
    ]);

    // Rising sun orb at horizon
    const sunY = 1090 - progress01 * 55;
    const sunGrad = ctx.createRadialGradient(W * 0.5, sunY, 15, W * 0.5, sunY, 320 * pulse);
    sunGrad.addColorStop(0, "rgba(255, 246, 206, 0.92)");
    sunGrad.addColorStop(0.4, "rgba(246, 194, 102, 0.42)");
    sunGrad.addColorStop(1, "rgba(246, 194, 102, 0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 680, W, 760);

    // Canyon cliffs left & right
    ctx.fillStyle = "#162133";
    ctx.beginPath();
    ctx.moveTo(0, 980);
    ctx.lineTo(310, 1140);
    ctx.lineTo(240, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 960);
    ctx.lineTo(W - 310, 1140);
    ctx.lineTo(W - 240, H);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Rolling valley mist layers
    for (let m = 0; m < 4; m++) {
      const drift = Math.sin(tSec * (0.4 + m * 0.15) + m * 2) * 90;
      const my = 1240 + m * 120;
      const mg = ctx.createLinearGradient(0, my - 60, 0, my + 90);
      mg.addColorStop(0, "rgba(218, 228, 242, 0)");
      mg.addColorStop(0.5, `rgba(218, 228, 242, ${(0.18 - m * 0.03).toFixed(3)})`);
      mg.addColorStop(1, "rgba(218, 228, 242, 0)");
      ctx.fillStyle = mg;
      ctx.fillRect(-100 + drift, my - 60, W + 200, 150);
    }

    // Perspective stone bridge deck leading straight to golden horizon
    ctx.fillStyle = "#2A3447";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 42, 1125);
    ctx.lineTo(W * 0.5 + 42, 1125);
    ctx.lineTo(W * 0.5 + 290, H);
    ctx.lineTo(W * 0.5 - 290, H);
    ctx.closePath();
    ctx.fill();

    // Warm rim highlight along bridge parapets
    ctx.strokeStyle = "rgba(250, 212, 128, 0.55)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 42, 1125);
    ctx.lineTo(W * 0.5 - 290, H);
    ctx.moveTo(W * 0.5 + 42, 1125);
    ctx.lineTo(W * 0.5 + 290, H);
    ctx.stroke();
    return;
  }

  if (worldId === "sabr_lighthouse_dark_sea") {
    // Tall stone lighthouse sweeping a golden guidance beam across dark rhythmic ocean waves
    fillSky(ctx, [
      [0, "#050B16"],
      [0.45, "#0E2038"],
      [0.72, "#173352"],
      [1, "#071221"],
    ]);

    // Sweeping lighthouse guidance light cone
    const sweep = Math.sin(tSec * 0.85) * 0.28;
    const lx = W * 0.5;
    const ly = 875;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.translate(lx, ly);
    ctx.rotate(sweep);
    const beamL = ctx.createLinearGradient(0, 0, -680, -90);
    beamL.addColorStop(0, "rgba(255, 232, 154, 0.62)");
    beamL.addColorStop(1, "rgba(255, 232, 154, 0)");
    ctx.fillStyle = beamL;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-680, -210);
    ctx.lineTo(-680, 120);
    ctx.closePath();
    ctx.fill();

    const beamR = ctx.createLinearGradient(0, 0, 680, -90);
    beamR.addColorStop(0, "rgba(255, 232, 154, 0.62)");
    beamR.addColorStop(1, "rgba(255, 232, 154, 0)");
    ctx.fillStyle = beamR;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(680, -210);
    ctx.lineTo(680, 120);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Stone tower & rocky cliff
    ctx.fillStyle = "#192638";
    ctx.beginPath();
    ctx.moveTo(lx - 48, 880);
    ctx.lineTo(lx + 48, 880);
    ctx.lineTo(lx + 86, 1340);
    ctx.lineTo(lx - 86, 1340);
    ctx.closePath();
    ctx.fill();

    // Lantern room glow
    ctx.fillStyle = "#FFF0B8";
    ctx.beginPath();
    ctx.arc(lx, ly, 26 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Layered dark ocean waves below
    for (let w = 0; w < 5; w++) {
      const baseY = 1340 + w * 115;
      ctx.fillStyle = w % 2 === 0 ? "#0B1E33" : "#071525";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 60) {
        const y = baseY + Math.sin(x * 0.01 + tSec * (1.5 + w * 0.35) + w * 1.6) * (18 + w * 4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (worldId === "sabr_cedar_roots_storm") {
    // Cross-section metaphor: ancient cedar standing upright in gale anchored by deep golden roots
    fillSky(ctx, [
      [0, "#0A1220"],
      [0.52, "#1D314A"],
      [0.64, "#2B4055"],
      [0.65, "#1E1612"],
      [1, "#0B0807"],
    ]);

    const groundY = 1235;
    const windSway = Math.sin(tSec * 2.6) * 16;

    // Ground horizon line
    ctx.fillStyle = "#2A1F18";
    ctx.fillRect(0, groundY, W, H - groundY);

    // Deep illuminated golden root network underground (stability of Tawheed!)
    ctx.save();
    ctx.strokeStyle = "#E7B95D";
    ctx.lineCap = "round";
    for (let r = -3; r <= 3; r++) {
      ctx.lineWidth = Math.max(4, 14 - Math.abs(r) * 2.5);
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(tSec * 1.4 + r);
      ctx.beginPath();
      ctx.moveTo(W * 0.5, groundY);
      ctx.bezierCurveTo(
        W * 0.5 + r * 45,
        groundY + 120,
        W * 0.5 + r * 95,
        groundY + 260,
        W * 0.5 + r * 125,
        groundY + 420 + (3 - Math.abs(r)) * 40,
      );
      ctx.stroke();
    }
    ctx.restore();

    // Solid upright trunk & wind-bent cedar canopy above
    ctx.fillStyle = "#161B24";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 32, groundY + 6);
    ctx.lineTo(W * 0.5 - 18 + windSway * 0.25, 860);
    ctx.lineTo(W * 0.5 + 18 + windSway * 0.25, 860);
    ctx.lineTo(W * 0.5 + 32, groundY + 6);
    ctx.closePath();
    ctx.fill();

    for (let tier = 0; tier < 4; tier++) {
      const ty = 740 + tier * 95;
      const tw = 140 + tier * 68;
      ctx.fillStyle = tier % 2 === 0 ? "#12242E" : "#18313D";
      ctx.beginPath();
      ctx.ellipse(W * 0.5 + windSway * (1 - tier * 0.18), ty, tw, 46, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wind streaks crossing upper sky
    ctx.strokeStyle = "rgba(210, 228, 248, 0.26)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const wx = ((seeded01(seed + 11, i * 2) * (W + 300) + tSec * 380) % (W + 300)) - 150;
      const wy = 480 + seeded01(seed + 11, i * 2 + 1) * 680;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 120, wy - 14);
      ctx.stroke();
    }
    return;
  }

  if (worldId === "sabr_starry_compass_dunes") {
    // Starry dunes with a large gleaming brass astrolabe/compass locking onto true north
    fillSky(ctx, [
      [0, "#060917"],
      [0.48, "#151E3D"],
      [0.72, "#2B365C"],
      [1, "#12101B"],
    ]);

    // Star field
    for (let i = 0; i < 45; i++) {
      const sx = seeded01(seed + 13, i * 2) * W;
      const sy = 80 + seeded01(seed + 13, i * 2 + 1) * 980;
      ctx.fillStyle = `rgba(255, 240, 200, ${(0.35 + 0.55 * Math.sin(tSec * 2 + i)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // Guiding polar star beam
    const starGlow = ctx.createRadialGradient(W * 0.5, 580, 6, W * 0.5, 580, 240 * pulse);
    starGlow.addColorStop(0, "rgba(255, 246, 210, 0.95)");
    starGlow.addColorStop(0.4, "rgba(243, 209, 121, 0.32)");
    starGlow.addColorStop(1, "rgba(243, 209, 121, 0)");
    ctx.fillStyle = starGlow;
    ctx.fillRect(240, 340, 600, 480);

    // Dunes
    ctx.fillStyle = "#1B1929";
    ctx.beginPath();
    ctx.moveTo(0, 1260);
    ctx.quadraticCurveTo(320, 1140, 640, 1230);
    ctx.quadraticCurveTo(880, 1180, W, 1250);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Brass compass / astrolabe dial in center stage
    const cx = W * 0.5;
    const cy = 1120;
    const rad = 210;
    ctx.save();
    ctx.strokeStyle = "#E8C36E";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(232, 195, 110, 0.45)";
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    // Animated needle settling smoothly to true north (0 rad)
    const settleAngle = Math.sin(tSec * 2.5) * (1 - progress01) * 0.85;
    ctx.translate(cx, cy);
    ctx.rotate(settleAngle);
    ctx.fillStyle = "#F7D983";
    ctx.beginPath();
    ctx.moveTo(0, -rad * 0.72);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 26);
    ctx.lineTo(-18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_candle_to_dawn_arch") {
    // Trembling candle giving way to golden Fajr sunrise through arch (100% smooth continuous RGB dawn transition!)
    const u = Math.max(0, Math.min(1, progress01));
    const dawnMix = 0.15 + 0.85 * (u * u * u * (u * (u * 6 - 15) + 10));
    const mixRgb = (a: [number, number, number], b: [number, number, number], k: number) =>
      `rgb(${Math.round(a[0] + (b[0] - a[0]) * k)}, ${Math.round(a[1] + (b[1] - a[1]) * k)}, ${Math.round(a[2] + (b[2] - a[2]) * k)})`;
    fillSky(ctx, [
      [0, "#0A0E1E"],
      [0.45, mixRgb([24, 27, 51], [53, 44, 77], dawnMix)],
      [0.75, mixRgb([110, 74, 57], [223, 148, 78], dawnMix)],
      [1, "#161114"],
    ]);

    // Dawn glow surging through central arch
    const dawnGlow = ctx.createRadialGradient(
      W * 0.5,
      1180,
      40,
      W * 0.5,
      1180,
      440 + dawnMix * 280,
    );
    dawnGlow.addColorStop(0, `rgba(255, 232, 168, ${(0.35 + dawnMix * 0.5).toFixed(3)})`);
    dawnGlow.addColorStop(0.55, `rgba(236, 154, 78, ${(0.18 + dawnMix * 0.25).toFixed(3)})`);
    dawnGlow.addColorStop(1, "rgba(236, 154, 78, 0)");
    ctx.fillStyle = dawnGlow;
    ctx.fillRect(0, 560, W, 1180);

    // Stone sanctuary arch framing the radiant Fajr sunrise opening
    ctx.save();
    ctx.fillStyle = "#110E14";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    {
      const cx = W * 0.5;
      const baseY = 1480;
      const halfW = 310;
      const archH = 820;
      const topY = baseY - archH;
      const shoulderY = topY + archH * 0.36;
      ctx.moveTo(cx + halfW, baseY);
      ctx.lineTo(cx + halfW, shoulderY);
      ctx.quadraticCurveTo(cx + halfW * 0.92, topY + archH * 0.1, cx, topY);
      ctx.quadraticCurveTo(cx - halfW * 0.92, topY + archH * 0.1, cx - halfW, shoulderY);
      ctx.lineTo(cx - halfW, baseY);
      ctx.closePath();
    }
    ctx.fill("evenodd");

    // Subtle sunrise rim highlight tracing the inner pointed archway bevel
    {
      const cx = W * 0.5;
      const baseY = 1480;
      const halfW = 310;
      const archH = 820;
      const topY = baseY - archH;
      const shoulderY = topY + archH * 0.36;
      ctx.strokeStyle = `rgba(255, 224, 156, ${(0.28 + dawnMix * 0.34).toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx + halfW, baseY);
      ctx.lineTo(cx + halfW, shoulderY);
      ctx.quadraticCurveTo(cx + halfW * 0.92, topY + archH * 0.1, cx, topY);
      ctx.quadraticCurveTo(cx - halfW * 0.92, topY + archH * 0.1, cx - halfW, shoulderY);
      ctx.lineTo(cx - halfW, baseY);
      ctx.stroke();
    }

    // Warm stone sanctuary floor with 14-layer Gaussian-feathered dawn archway light spill (ZERO sharp trapezoid edges!)
    const stoneFloorG = ctx.createLinearGradient(0, 1475, 0, H);
    stoneFloorG.addColorStop(0, "#1E161B");
    stoneFloorG.addColorStop(0.55, "#140F14");
    stoneFloorG.addColorStop(1, "#09070B");
    ctx.fillStyle = stoneFloorG;
    ctx.fillRect(0, 1475, W, H - 1475);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const dawnSpillSteps = 14;
    for (let s = 0; s < dawnSpillSteps; s++) {
      const u = s / (dawnSpillSteps - 1);
      const wMul = 1.48 - u * 0.96;
      const gaussW = Math.exp(-Math.pow((1 - u) * 1.8, 2));
      const aTop = (0.02 + 0.032 * gaussW) * (0.55 + dawnMix * 0.65);
      const aMid = aTop * 0.48;
      const spG = ctx.createLinearGradient(0, 1475, 0, H);
      spG.addColorStop(0, `rgba(255, 226, 162, ${aTop.toFixed(4)})`);
      spG.addColorStop(0.5, `rgba(242, 178, 96, ${aMid.toFixed(4)})`);
      spG.addColorStop(1, "rgba(232, 152, 74, 0)");
      ctx.fillStyle = spG;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - 290 * wMul, 1475);
      ctx.lineTo(W * 0.5 + 290 * wMul, 1475);
      ctx.lineTo(W * 0.5 + 465 * wMul, H);
      ctx.lineTo(W * 0.5 - 465 * wMul, H);
      ctx.closePath();
      ctx.fill();
    }

    // Floating golden dawn dust motes drifting across the sunlit arch opening
    for (let m = 0; m < 16; m++) {
      const mu = (((tSec * (0.06 + (m % 4) * 0.016) + m * 0.17) % 1) + 1) % 1;
      const mx = W * 0.5 + Math.sin(tSec * 0.8 + m * 2.1) * 235;
      const my = 1465 - mu * 680;
      const env = Math.sin(mu * Math.PI);
      const ma = env * env * (0.28 + dawnMix * 0.34);
      if (ma <= 0.01) continue;
      ctx.fillStyle = `rgba(255, 240, 192, ${ma.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 1.5 + (m % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Sculpted cylindrical beeswax pillar candle with warm halo & multi-zone flickering teardrop flame
    const fSway = Math.sin(tSec * 7.8) * 1.9 + Math.sin(tSec * 12.6 + 0.8) * 0.7;
    const fPulse = 0.93 + 0.07 * Math.sin(tSec * 9.4);
    const candleX = W * 0.5;
    const candleBaseY = 1476;
    const candleTopY = 1390;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const cHalo = ctx.createRadialGradient(candleX, candleTopY - 18, 4, candleX, candleTopY - 18, 128 * fPulse);
    cHalo.addColorStop(0, "rgba(255, 246, 206, 0.52)");
    cHalo.addColorStop(0.35, "rgba(250, 190, 82, 0.24)");
    cHalo.addColorStop(1, "rgba(245, 150, 42, 0)");
    ctx.fillStyle = cHalo;
    ctx.fillRect(candleX - 140, candleTopY - 158, 280, 280);
    ctx.restore();

    const waxG = ctx.createLinearGradient(candleX - 18, candleTopY, candleX + 18, candleTopY);
    waxG.addColorStop(0, "#B89A74");
    waxG.addColorStop(0.38, "#FFF3DC");
    waxG.addColorStop(0.75, "#E8CEAA");
    waxG.addColorStop(1, "#8C7052");
    ctx.fillStyle = waxG;
    ctx.beginPath();
    ctx.roundRect(candleX - 18, candleTopY, 36, candleBaseY - candleTopY, [5, 5, 2, 2]);
    ctx.fill();

    // Wick & outer amber + inner white-hot teardrop flame
    ctx.strokeStyle = "#2A1B12";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(candleX, candleTopY);
    ctx.lineTo(candleX + fSway * 0.2, candleTopY - 8);
    ctx.stroke();

    ctx.fillStyle = "#F59E0B";
    ctx.beginPath();
    ctx.moveTo(candleX, candleTopY - 5);
    ctx.bezierCurveTo(candleX - 12, candleTopY - 15, candleX - 9, candleTopY - 30, candleX + fSway, candleTopY - 40 * fPulse);
    ctx.bezierCurveTo(candleX + 9, candleTopY - 30, candleX + 12, candleTopY - 15, candleX, candleTopY - 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#FFFDF0";
    ctx.beginPath();
    ctx.moveTo(candleX, candleTopY - 8);
    ctx.bezierCurveTo(candleX - 6, candleTopY - 14, candleX - 4, candleTopY - 23, candleX + fSway * 0.65, candleTopY - 29 * fPulse);
    ctx.bezierCurveTo(candleX + 4, candleTopY - 23, candleX + 6, candleTopY - 14, candleX, candleTopY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_mountain_waterfall_mist") {
    // Cascading turquoise alpine waterfall plunging between dark basalt cliffs into billowing mist
    fillSky(ctx, [
      [0, "#07141C"],
      [0.36, "#0F2B38"],
      [0.68, "#1B4B59"],
      [1, "#081C22"],
    ]);

    // Soft volumetric sunlit mist rays fading smoothly from y=0 (zero hard horizontal top cut!)
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const shift = Math.sin(tSec * 0.75 + i * 1.4) * 140;
      const g = ctx.createLinearGradient(160 + i * 220 + shift, 0, 300 + i * 200 + shift, 1480);
      g.addColorStop(0, "rgba(182, 240, 232, 0)");
      g.addColorStop(0.32, "rgba(182, 240, 232, 0.20)");
      g.addColorStop(0.75, "rgba(182, 240, 232, 0.08)");
      g.addColorStop(1, "rgba(182, 240, 232, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(80 + i * 220 + shift, 0);
      ctx.lineTo(260 + i * 220 + shift, 0);
      ctx.lineTo(440 + i * 190 + shift, 1520);
      ctx.lineTo(180 + i * 190 + shift, 1520);
      ctx.closePath();
      ctx.fill();
    }

    // Left & right stepped basalt canyon cliffs framing the waterfall
    ctx.fillStyle = "#09151C";
    ctx.beginPath();
    ctx.moveTo(0, 500);
    ctx.lineTo(240, 540);
    ctx.lineTo(390, 625);
    ctx.lineTo(330, 1460);
    ctx.lineTo(0, 1480);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W, 480);
    ctx.lineTo(840, 530);
    ctx.lineTo(690, 625);
    ctx.lineTo(750, 1460);
    ctx.lineTo(W, 1480);
    ctx.closePath();
    ctx.fill();

    // Flowing central waterfall column + high-velocity falling foam ribbons
    const fallGrad = ctx.createLinearGradient(350, 610, 730, 1480);
    fallGrad.addColorStop(0, "#64C8D0");
    fallGrad.addColorStop(0.5, "#B6F0F2");
    fallGrad.addColorStop(1, "#E8FEFF");
    ctx.fillStyle = fallGrad;
    ctx.beginPath();
    ctx.roundRect(380, 612, 320, 848, 22);
    ctx.fill();

    for (let i = 0; i < 24; i++) {
      const fx = 395 + seeded01(seed, i * 3 + 1) * 290;
      const speed = 380 + (i % 5) * 95;
      const u = wrap01(seeded01(seed, i * 3 + 2) + (tSec * speed) / 840);
      const fy = 620 + u * 840;
      const fh = 75 + (i % 4) * 35;
      const alpha = (i % 2 === 0 ? 0.68 : 0.52) * cycleBell(u);
      if (alpha < 0.005) continue;
      ctx.fillStyle =
        i % 2 === 0
          ? `rgba(255,255,255,${alpha.toFixed(3)})`
          : `rgba(120,218,228,${alpha.toFixed(3)})`;
      ctx.fillRect(fx, fy, 12 + (i % 3) * 6, Math.min(fh, 1460 - fy));
    }

    // Swirling pool & billowing rising mist clouds at waterfall base (overscan wrap > 2*rad = 0% pop)
    ctx.fillStyle = "#0B2933";
    ctx.fillRect(0, 1440, W, H - 1440);
    for (let m = 0; m < 10; m++) {
      const span = W + 680;
      const mu = wrap01((m * 165 + tSec * (55 + (m % 3) * 28)) / span);
      const mx = mu * span - 340;
      const my = 1430 + Math.sin(tSec * 1.4 + m) * 55;
      const rad = 160 + (m % 3) * 55;
      const mistA = 0.52 * Math.sin(mu * Math.PI);
      if (mistA < 0.005) continue;
      const mg = ctx.createRadialGradient(mx, my, 15, mx, my, rad);
      mg.addColorStop(0, `rgba(220, 250, 252, ${mistA.toFixed(3)})`);
      mg.addColorStop(1, "rgba(220, 250, 252, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_crescent_minaret_dawn") {
    // Carved stone minaret & dome silhouette rising into sweeping amber-violet Fajr clouds
    fillSky(ctx, [
      [0, "#090D24"],
      [0.34, "#1E224A"],
      [0.64, "#A84E44"],
      [0.84, "#F2AE5C"],
      [1, "#2A181F"],
    ]);

    // Soft feathered Fajr cloud strata (overscan > 2*336px + smooth sine fade = zero wrap pops!)
    ctx.save();
    for (let c = 0; c < 7; c++) {
      const span = W + 820;
      const cu = wrap01((c * 260 + tSec * (72 + (c % 3) * 34)) / span);
      const cx = cu * span - 410;
      const cy = 660 + (c % 4) * 145;
      const cloudFade = Math.sin(cu * Math.PI);
      if (cloudFade < 0.005) continue;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(2.8, 0.65);
      const cg = ctx.createRadialGradient(0, 0, 10, 0, 0, 120);
      cg.addColorStop(
        0,
        c % 2 === 0
          ? `rgba(255, 214, 134, ${(0.34 * cloudFade).toFixed(3)})`
          : `rgba(235, 130, 102, ${(0.28 * cloudFade).toFixed(3)})`,
      );
      cg.addColorStop(1, "rgba(255, 214, 134, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Rising dawn solar halo pulsing behind minaret
    const sunY = 1360 - progress01 * 180;
    const sunG = ctx.createRadialGradient(W * 0.5, sunY, 30, W * 0.5, sunY, 520 * pulse);
    sunG.addColorStop(0, "rgba(255, 244, 198, 0.82)");
    sunG.addColorStop(0.45, "rgba(246, 174, 84, 0.34)");
    sunG.addColorStop(1, "rgba(246, 174, 84, 0)");
    ctx.fillStyle = sunG;
    ctx.fillRect(0, 500, W, 1200);

    // Mosque dome & slender carved minaret silhouette
    ctx.fillStyle = "#120D1A";
    ctx.beginPath();
    ctx.arc(340, 1520, 260, Math.PI, 0);
    ctx.lineTo(600, H);
    ctx.lineTo(80, H);
    ctx.closePath();
    ctx.fill();

    // Minaret tower (right-center)
    ctx.fillRect(720, 790, 96, 1130);
    ctx.fillRect(694, 980, 148, 36);
    ctx.fillRect(700, 1200, 136, 34);
    ctx.beginPath();
    ctx.moveTo(720, 790);
    ctx.lineTo(768, 635);
    ctx.lineTo(816, 790);
    ctx.closePath();
    ctx.fill();

    // Gracefully upright golden crescent finial with pulsing glint
    const glint = 0.72 + 0.28 * Math.sin(tSec * 4.5);
    ctx.save();
    ctx.translate(768, 594);
    ctx.rotate(-Math.PI * 0.52);
    ctx.strokeStyle = `rgba(255, 232, 148, ${glint.toFixed(3)})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0.45, Math.PI * 1.65);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_courtyard_colonnade_sun") {
    // Andalusian sandstone colonnade with sweeping diagonal golden sunbeams & shifting floor light
    fillSky(ctx, [
      [0, "#121018"],
      [0.32, "#291E1A"],
      [0.65, "#6E4A2E"],
      [1, "#1C1410"],
    ]);

    ctx.save();
    // Repeating sunlit stone arches in perspective
    const slide = Math.sin(tSec * 0.65) * 44;
    for (let i = 0; i < 4; i++) {
      const ax = 120 + i * 280;
      const archG = ctx.createLinearGradient(ax, 540, ax, 1440);
      archG.addColorStop(0, "#E7B46A");
      archG.addColorStop(1, "#FBE0A4");
      ctx.fillStyle = archG;
      drawPointedArchPath(ctx, ax + 110, 1430, 102, 760);
      ctx.fill();

      // Diagonal sunbeam shaft sweeping across marble floor
      const beamG = ctx.createLinearGradient(ax + 80, 760, ax + 240 + slide, H);
      beamG.addColorStop(0, "rgba(255, 235, 168, 0.44)");
      beamG.addColorStop(1, "rgba(255, 212, 128, 0.05)");
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(ax + 30, 740);
      ctx.lineTo(ax + 190, 740);
      ctx.lineTo(ax + 360 + slide * 2.2, H);
      ctx.lineTo(ax + 120 + slide * 2.2, H);
      ctx.closePath();
      ctx.fill();
    }

    // Marble floor with animated geometric light tiles
    ctx.fillStyle = "#261B16";
    ctx.fillRect(0, 1430, W, H - 1430);
    for (let i = 0; i < 6; i++) {
      const span = W + 640;
      const fu = wrap01((i * 220 + tSec * 70) / span);
      const fx = fu * span - 320;
      const fa = 0.28 * Math.sin(fu * Math.PI);
      if (fa < 0.005) continue;
      ctx.fillStyle = `rgba(255, 224, 152, ${fa.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(fx, 1430);
      ctx.lineTo(fx + 140, 1430);
      ctx.lineTo(fx + 290, H);
      ctx.lineTo(fx + 90, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cracked_earth_spring") {
    // Dry cracked desert earth opening into a crystal turquoise spring with expanding ripples & emerald leaves
    fillSky(ctx, [
      [0, "#0D131E"],
      [0.36, "#2A2422"],
      [0.64, "#5E432C"],
      [1, "#2A1E15"],
    ]);

    ctx.save();
    // Parched desert floor
    ctx.fillStyle = "#4A3321";
    ctx.fillRect(0, 900, W, H - 900);
    ctx.strokeStyle = "#24160D";
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(W * 0.5, 1340);
      ctx.lineTo(W * 0.5 + Math.cos(ang) * 580, 1340 + Math.sin(ang) * 320);
      ctx.stroke();
    }

    // Smoothly breathing crystal turquoise spring mist radius (zero modulo snap!)
    const poolR = 270 + Math.sin(tSec * 1.45) * 95;
    const waterG = ctx.createRadialGradient(W * 0.5, 1340, 20, W * 0.5, 1340, 380);
    waterG.addColorStop(0, "#9CF6F0");
    waterG.addColorStop(0.55, "#2FA8B0");
    waterG.addColorStop(1, "rgba(28, 122, 132, 0)");
    ctx.fillStyle = waterG;
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1340, 390, 200, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated concentric ripple rings with smooth fade-in and fade-out
    for (let r = 0; r < 6; r++) {
      const prog = ((tSec * 0.58 + r / 6) % 1 + 1) % 1;
      const ringAlpha = Math.sin(prog * Math.PI) * 0.78;
      ctx.strokeStyle = `rgba(218, 255, 252, ${ringAlpha.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1340, 60 + prog * 360, 32 + prog * 185, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rising water shimmer column & sprouting emerald botanical stems around spring
    const mistG = ctx.createRadialGradient(W * 0.5, 1180, 10, W * 0.5, 1180, poolR);
    mistG.addColorStop(0, "rgba(170, 250, 240, 0.34)");
    mistG.addColorStop(1, "rgba(170, 250, 240, 0)");
    ctx.fillStyle = mistG;
    ctx.fillRect(0, 600, W, 900);

    ctx.strokeStyle = "#3BC984";
    ctx.fillStyle = "#52E09B";
    ctx.lineWidth = 6;
    for (let s = -3; s <= 3; s++) {
      if (s === 0) continue;
      const bx = W * 0.5 + s * 105;
      const sway = Math.sin(tSec * 2.2 + s) * 22;
      const hGrow = 120 + 60 * Math.sin(tSec * 1.1 + Math.abs(s));
      ctx.beginPath();
      ctx.moveTo(bx, 1400);
      ctx.quadraticCurveTo(bx + sway, 1400 - hGrow * 0.5, bx + sway * 1.4, 1400 - hGrow);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(bx + sway * 1.4, 1400 - hGrow, 22, 10, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_desert_caravan_horizon") {
    // Vast amber twilight desert ridges with sweeping warm cloud strata and distant glowing sanctuary beacons (0 animals/people)
    fillSky(ctx, [
      [0, "#0A0C20"],
      [0.36, "#2D1D3B"],
      [0.66, "#B65A3C"],
      [0.85, "#F2B362"],
      [1, "#2A150E"],
    ]);

    ctx.save();
    // Moving glowing twilight dust & cloud bands
    for (let i = 0; i < 8; i++) {
      const bx = ((i * 260 + tSec * (80 + (i % 3) * 35)) % (W + 600)) - 300;
      const by = 580 + (i % 4) * 140;
      const bg = ctx.createRadialGradient(bx, by, 15, bx, by, 260);
      bg.addColorStop(0, "rgba(255, 206, 132, 0.34)");
      bg.addColorStop(1, "rgba(255, 206, 132, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(bx, by, 300, 62, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered rolling desert dunes shifting gently in parallax
    const duneColors = ["#7A3E24", "#552816", "#2D140B"];
    for (let layer = 0; layer < 3; layer++) {
      const baseY = 1220 + layer * 185;
      const phase = tSec * (0.45 + layer * 0.35);
      ctx.fillStyle = duneColors[layer];
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const y = baseY + Math.sin(x * 0.0055 + phase + layer * 2.1) * (54 + layer * 22);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    // Distant warm brass lantern beacons glowing along the ridge
    for (let b = 0; b < 5; b++) {
      const lx = 180 + b * 185;
      const ly = 1215 + Math.sin(lx * 0.0055 + tSec * 0.45) * 44;
      const rad = 52 + 24 * Math.sin(tSec * 3.4 + b * 1.2);
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, rad);
      lg.addColorStop(0, "rgba(255, 240, 172, 0.92)");
      lg.addColorStop(1, "rgba(255, 190, 90, 0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_copper_mirror_clearing") {
    // Octagonal ornate brass mirror clearing of mist to reflect pure golden dawn light
    fillSky(ctx, [
      [0, "#0A0C16"],
      [0.45, "#191F2E"],
      [0.8, "#2E2520"],
      [1, "#0E0B0D"],
    ]);

    ctx.save();
    const cx = W * 0.5;
    const cy = 1120;
    const r = 340;

    // Radiant golden aura behind octagonal frame
    const aura = ctx.createRadialGradient(cx, cy, 80, cx, cy, 520 * pulse);
    aura.addColorStop(0, "rgba(248, 206, 114, 0.48)");
    aura.addColorStop(1, "rgba(248, 206, 114, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 560, W, 1140);

    // Draw octagonal mirror clip
    const drawOctagon = (radius: number) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = cx + Math.cos(a) * radius;
        const py = cy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    // Copper outer rim
    ctx.fillStyle = "#B87A3E";
    drawOctagon(r + 24);
    ctx.fill();

    // Inner gleaming mirror surface + sweeping specular sheen
    ctx.save();
    drawOctagon(r);
    ctx.clip();
    const mGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    mGrad.addColorStop(0, "#1D3648");
    mGrad.addColorStop(0.5, "#74B8C4");
    mGrad.addColorStop(1, "#F7DCA0");
    ctx.fillStyle = mGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Sweeping light sheen bar & dissipating fog clouds inside mirror (C∞ cycleBell fade = 0% wrap pop)
    const sweepU = wrap01((tSec * 290) / (r * 3.4));
    const sweep = sweepU * (r * 3.4) - r * 1.7;
    const sweepAlpha = 0.52 * cycleBell(sweepU);
    if (sweepAlpha > 0.005) {
      ctx.fillStyle = `rgba(255, 250, 224, ${sweepAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(cx + sweep - 90, cy - r);
      ctx.lineTo(cx + sweep + 50, cy - r);
      ctx.lineTo(cx + sweep - 120, cy + r);
      ctx.lineTo(cx + sweep - 260, cy + r);
      ctx.closePath();
      ctx.fill();
    }

    for (let m = 0; m < 6; m++) {
      const mSpan = r * 2.8 + 320;
      const mu = wrap01((m * 160 + tSec * (95 + m * 18)) / mSpan);
      const mx = cx - r - 160 + mu * mSpan;
      const my = cy - 190 + (m % 3) * 185;
      const mAlpha = 0.56 * cycleBell(mu);
      if (mAlpha < 0.005) continue;
      const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 150);
      mg.addColorStop(0, `rgba(22, 26, 36, ${mAlpha.toFixed(3)})`);
      mg.addColorStop(1, "rgba(22, 26, 36, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, 150, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  if (worldId === "sabr_qalam_ink_parchment") {
    // Illuminated antique parchment scroll with golden geometric margin & floating luminous ink sparks (zero hands)
    fillSky(ctx, [
      [0, "#0D0A0B"],
      [0.42, "#221712"],
      [0.78, "#3B261B"],
      [1, "#160E0A"],
    ]);

    ctx.save();
    // Warm candlelight pool sweeping gently across parchment desk
    const glowX = W * 0.5 + Math.sin(tSec * 1.2) * 140;
    const deskGlow = ctx.createRadialGradient(glowX, 1140, 40, glowX, 1140, 560);
    deskGlow.addColorStop(0, "rgba(255, 218, 132, 0.55)");
    deskGlow.addColorStop(0.55, "rgba(204, 134, 60, 0.22)");
    deskGlow.addColorStop(1, "rgba(204, 134, 60, 0)");
    ctx.fillStyle = deskGlow;
    ctx.fillRect(0, 520, W, 1240);

    // Parchment sheet with ornate gold double border
    ctx.fillStyle = "#EAD6B0";
    ctx.beginPath();
    ctx.roundRect(140, 680, 800, 940, 22);
    ctx.fill();
    ctx.strokeStyle = "#B88432";
    ctx.lineWidth = 8;
    ctx.strokeRect(174, 714, 732, 872);

    // Animated golden calligraphic-style light strokes: monotonic C2 reveal + traveling gold shimmer (0% snap!)
    for (let line = 0; line < 7; line++) {
      const ly = 820 + line * 102;
      const staggerStart = line * 0.085;
      const revealP = smootherstep01((progress01 - staggerStart) / 0.42);
      const breathe = 0.5 + 0.5 * Math.sin(tSec * 1.65 - line * 0.72);
      const lineW = 190 + revealP * 395 + breathe * 24;
      const shimmerStop = Math.max(0.15, Math.min(0.88, 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(tSec * 2.1 - line * 0.9))));
      const grad = ctx.createLinearGradient(840 - lineW, ly, 840, ly);
      grad.addColorStop(0, "rgba(184, 132, 50, 0.22)");
      grad.addColorStop(Math.max(0.05, shimmerStop - 0.14), "#3A2312");
      grad.addColorStop(shimmerStop, "#F0B94E");
      grad.addColorStop(Math.min(0.98, shimmerStop + 0.14), "#3A2312");
      grad.addColorStop(1, "#D89A38");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(840 - lineW, ly, lineW, 18, 9);
      ctx.fill();
    }

    // Rising golden motes above parchment (C∞ cycleBell fade)
    for (let i = 0; i < 22; i++) {
      const mx = 160 + seeded01(seed, i * 3 + 1) * 760;
      const u = wrap01(seeded01(seed, i * 3 + 2) * (900 / 920) + (tSec * (110 + (i % 4) * 32)) / 920);
      const my = 1580 - u * 920;
      const alpha = 0.72 * cycleBell(u);
      if (alpha < 0.005) continue;
      ctx.fillStyle = `rgba(255, 232, 152, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, 4 + (i % 4) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_cypress_avenue_rain") {
    // Wind-swaying dark emerald cypress trees along a wet stone path under diagonal silver rainfall
    fillSky(ctx, [
      [0, "#071017"],
      [0.38, "#10242E"],
      [0.72, "#1D3B46"],
      [1, "#0B161C"],
    ]);

    ctx.save();
    // Perspective wet cobblestone avenue
    ctx.fillStyle = "#16242C";
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 90, 960);
    ctx.lineTo(W * 0.5 + 90, 960);
    ctx.lineTo(W * 0.5 + 460, H);
    ctx.lineTo(W * 0.5 - 460, H);
    ctx.closePath();
    ctx.fill();

    // Expanding raindrop puddle ripples on stone path (smooth spawn & fade)
    for (let p = 0; p < 8; p++) {
      const prog = wrap01(tSec * 0.75 + p * 0.17);
      const px = W * 0.5 + (seeded01(seed, p * 4 + 1) - 0.5) * 420;
      const py = 1140 + seeded01(seed, p * 4 + 2) * 620;
      const ripA = Math.sin(prog * Math.PI) * (1 - prog * 0.35) * 0.62;
      if (ripA < 0.005) continue;
      ctx.strokeStyle = `rgba(176, 224, 240, ${ripA.toFixed(3)})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(px, py, 12 + prog * 92, 5 + prog * 34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Swaying left & right cypress tree silhouettes
    for (let i = 0; i < 5; i++) {
      const depth = i / 4;
      const treeH = 260 + depth * 420;
      const treeW = 48 + depth * 64;
      const baseY = 1040 + depth * 560;
      const sway = Math.sin(tSec * 2.1 + i * 0.9) * (16 + depth * 28);
      for (const side of [-1, 1]) {
        const tx = W * 0.5 + side * (145 + depth * 330);
        ctx.fillStyle = i % 2 === 0 ? "#091B19" : "#0E2924";
        ctx.beginPath();
        ctx.moveTo(tx - treeW, baseY);
        ctx.quadraticCurveTo(tx - treeW * 0.7 + sway * 0.5, baseY - treeH * 0.55, tx + sway, baseY - treeH);
        ctx.quadraticCurveTo(tx + treeW * 0.7 + sway * 0.5, baseY - treeH * 0.55, tx + treeW, baseY);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Diagonal sweeping silver rainfall sheets
    ctx.strokeStyle = "rgba(195, 232, 248, 0.44)";
    ctx.lineWidth = 3;
    for (let r = 0; r < 68; r++) {
      const rx = seeded01(seed, r * 3 + 1) * (W + 200);
      const ry = ((seeded01(seed, r * 3 + 2) * H + tSec * (780 + (r % 5) * 110)) % (H + 220)) - 110;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 44, ry + 110);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_stained_mihrab_rays") {
    // Jewel-toned geometric stained-glass mihrab casting sweeping emerald/sapphire/gold sunbeams
    fillSky(ctx, [
      [0, "#090B14"],
      [0.45, "#141826"],
      [0.8, "#1F1B24"],
      [1, "#0B0A10"],
    ]);

    ctx.save();
    const cx = W * 0.5;
    // Glowing stained-glass pointed arch window
    const winG = ctx.createLinearGradient(cx, 560, cx, 1340);
    winG.addColorStop(0, "#1E78B4");
    winG.addColorStop(0.5, "#1CA684");
    winG.addColorStop(1, "#F0B64A");
    ctx.fillStyle = winG;
    drawPointedArchPath(ctx, cx, 1340, 260, 760);
    ctx.fill();

    // Rotating 8-point rosette stained glass lattice inside arch
    ctx.save();
    ctx.translate(cx, 920);
    ctx.rotate(tSec * 0.25);
    ctx.strokeStyle = "rgba(14, 16, 26, 0.85)";
    ctx.lineWidth = 10;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 230, Math.sin(a) * 230);
      ctx.stroke();
    }
    ctx.strokeRect(-140, -140, 280, 280);
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-140, -140, 280, 280);
    ctx.restore();

    // Sweeping jewel-toned volumetric light rays pouring onto prayer hall floor
    const rayColors = [
      "rgba(66, 178, 245, 0.36)",
      "rgba(42, 214, 168, 0.36)",
      "rgba(255, 206, 98, 0.42)",
    ];
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 3; i++) {
      const swing = Math.sin(tSec * 0.85 + i * 1.3) * 170;
      const rg = ctx.createLinearGradient(cx, 820, cx + swing, H);
      rg.addColorStop(0, rayColors[i]);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(cx - 120 + i * 80, 780);
      ctx.lineTo(cx - 20 + i * 80, 780);
      ctx.lineTo(cx + 220 + swing + i * 95, H);
      ctx.lineTo(cx - 180 + swing + i * 95, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_night_sea_moonpath") {
    // Deep sapphire ocean under crescent moonlight with rolling waves and shimmering silver moonpath
    fillSky(ctx, [
      [0, "#050A18"],
      [0.42, "#0C1B38"],
      [0.62, "#17345E"],
      [1, "#061124"],
    ]);

    ctx.save();
    // Twinkling stars
    for (let s = 0; s < 40; s++) {
      const sx = seeded01(seed, s * 2 + 1) * W;
      const sy = 440 + seeded01(seed, s * 2 + 2) * 520;
      const a = 0.35 + 0.55 * Math.sin(tSec * 2.8 + s * 1.4);
      ctx.fillStyle = `rgba(225, 240, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (s % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing moon orb above horizon
    const moonG = ctx.createRadialGradient(W * 0.5, 860, 24, W * 0.5, 860, 260 * pulse);
    moonG.addColorStop(0, "rgba(242, 249, 255, 0.96)");
    moonG.addColorStop(0.35, "rgba(148, 198, 245, 0.36)");
    moonG.addColorStop(1, "rgba(148, 198, 245, 0)");
    ctx.fillStyle = moonG;
    ctx.beginPath();
    ctx.arc(W * 0.5, 860, 260 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rolling layered dark-blue ocean swells
    const waveCols = ["#0F2C52", "#0B2242", "#081933", "#051024"];
    for (let w = 0; w < 4; w++) {
      const wy = 1090 + w * 195;
      ctx.fillStyle = waveCols[w];
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 30) {
        const y = wy + Math.sin(x * 0.011 + tSec * (1.8 + w * 0.55) + w * 1.7) * (26 + w * 10);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    // Dancing liquid-silver moonpath shimmer bars across ocean surface
    for (let b = 0; b < 24; b++) {
      const frac = b / 24;
      const by = 1090 + frac * 790;
      const bw = 90 + frac * 340 + Math.sin(tSec * 3.5 + b * 0.9) * 58;
      const bx = W * 0.5 - bw * 0.5 + Math.sin(tSec * 2.4 + b * 1.3) * 45;
      ctx.fillStyle = `rgba(220, 242, 255, ${(0.22 + 0.36 * (1 - frac * 0.4)).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 10 + frac * 12, 6);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_alpine_pines_fog") {
    // Layered misty mountain peaks and swaying pine silhouettes with rolling silver valley fog
    fillSky(ctx, [
      [0, "#0A121C"],
      [0.38, "#1A2E3F"],
      [0.68, "#45687C"],
      [1, "#0E1A22"],
    ]);

    ctx.save();
    // Distant mountain range
    ctx.fillStyle = "#162A38";
    ctx.beginPath();
    ctx.moveTo(0, 1260);
    ctx.lineTo(240, 820);
    ctx.lineTo(520, 1040);
    ctx.lineTo(810, 760);
    ctx.lineTo(W, 1080);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Soft seamless rolling valley mist & cloud ribbons (overscan > 2*377px + smooth sine fade = 0% wrap pop)
    for (let f = 0; f < 10; f++) {
      const span = W + 860;
      const fu = wrap01((f * 230 + tSec * (115 + (f % 3) * 42)) / span);
      const fx = fu * span - 430;
      const fy = 1040 + (f % 4) * 165;
      const fogA = 0.44 * Math.sin(fu * Math.PI);
      if (fogA < 0.005) continue;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(2.6, 0.72);
      const fg = ctx.createRadialGradient(0, 0, 12, 0, 0, 145);
      fg.addColorStop(0, `rgba(218, 238, 246, ${fogA.toFixed(3)})`);
      fg.addColorStop(1, "rgba(218, 238, 246, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, 0, 145, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Foreground swaying dark pine ridge
    ctx.fillStyle = "#08141A";
    for (let p = 0; p < 11; p++) {
      const px = p * 108;
      const ph = 280 + (p % 3) * 110;
      const sway = Math.sin(tSec * 1.9 + p * 0.8) * 20;
      ctx.beginPath();
      ctx.moveTo(px - 68, H);
      ctx.lineTo(px + sway, H - ph - 140);
      ctx.lineTo(px + 68, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_sand_dunes_wind_sweep") {
    // Sculpted sunlit Sahara dunes with high-speed streaming golden sand ribbons across crests
    fillSky(ctx, [
      [0, "#101222"],
      [0.34, "#3A2C35"],
      [0.62, "#C87A3E"],
      [0.82, "#F2BA68"],
      [1, "#4A2712"],
    ]);

    ctx.save();
    // Layered warm dunes
    const layers = [
      { y: 1120, amp: 80, col: "#B96E36" },
      { y: 1340, amp: 95, col: "#8E4A20" },
      { y: 1580, amp: 70, col: "#54270F" },
    ];
    for (let i = 0; i < layers.length; i++) {
      const L = layers[i];
      ctx.fillStyle = L.col;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const y = L.y + Math.sin(x * 0.0045 + i * 2.2 + tSec * 0.35) * L.amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }

    // Dramatic wind-swept golden sand ribbons streaming horizontally (overscan > 320px + sine fade)
    for (let s = 0; s < 18; s++) {
      const span = W + 720;
      const su = wrap01((s * 145 + tSec * (340 + (s % 4) * 90)) / span);
      const sx = su * span - 360;
      const sy = 960 + seeded01(seed, s * 3 + 1) * 760;
      const sa = 0.56 * Math.sin(su * Math.PI);
      if (sa < 0.005) continue;
      const sg = ctx.createLinearGradient(sx, sy, sx + 320, sy);
      sg.addColorStop(0, "rgba(255, 224, 152, 0)");
      sg.addColorStop(0.5, `rgba(255, 224, 152, ${sa.toFixed(3)})`);
      sg.addColorStop(1, "rgba(255, 224, 152, 0)");
      ctx.strokeStyle = sg;
      ctx.lineWidth = 10 + (s % 3) * 6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 160, sy - 24 * Math.sin(tSec * 2 + s), sx + 320, sy + 8);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_stone_steps_clouds") {
    // Monumental ascending stone stairway rising into radiant parting golden clouds
    fillSky(ctx, [
      [0, "#0A1024"],
      [0.36, "#1E3056"],
      [0.68, "#82645E"],
      [1, "#2A1E24"],
    ]);

    ctx.save();
    // Vertical crepuscular light shafts fanning softly from y=0 (zero hard top cutoff!)
    for (let r = 0; r < 5; r++) {
      const sway = Math.sin(tSec * 0.8 + r * 1.1) * 95;
      const rg = ctx.createLinearGradient(W * 0.5, 0, W * 0.5 + sway, 1580);
      rg.addColorStop(0, "rgba(255, 236, 174, 0)");
      rg.addColorStop(0.28, "rgba(255, 236, 174, 0.36)");
      rg.addColorStop(1, "rgba(255, 236, 174, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(W * 0.5 - 50 + (r - 2) * 48, 0);
      ctx.lineTo(W * 0.5 + 50 + (r - 2) * 48, 0);
      ctx.lineTo(W * 0.5 + 260 + (r - 2) * 180 + sway, 1650);
      ctx.lineTo(W * 0.5 - 260 + (r - 2) * 180 + sway, 1650);
      ctx.closePath();
      ctx.fill();
    }

    // Ascending marble/sandstone steps in central perspective
    for (let step = 0; step < 12; step++) {
      const frac = step / 11;
      const sy = 960 + frac * 840;
      const sw = 180 + frac * 760;
      const sh = 24 + frac * 42;
      ctx.fillStyle = step % 2 === 0 ? "#D8C6A8" : "#BFA886";
      ctx.fillRect(W * 0.5 - sw * 0.5, sy, sw, sh);
      ctx.fillStyle = "#4A3D32";
      ctx.fillRect(W * 0.5 - sw * 0.5, sy + sh, sw, 10 + frac * 14);
    }

    // Soft feathered parting illuminated clouds drifting outward left & right (C∞ cycleBell = 0% pop!)
    for (let c = 0; c < 8; c++) {
      const side = c % 2 === 0 ? -1 : 1;
      const du = wrap01((tSec * (78 + (c % 3) * 28) + c * 95) / 480);
      const drift = du * 480;
      const cx = W * 0.5 + side * (160 + drift);
      const cy = 860 + (c % 4) * 210;
      const cloudAlpha = 0.56 * cycleBell(du);
      if (cloudAlpha < 0.005) continue;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(2.3, 0.78);
      const cg = ctx.createRadialGradient(0, 0, 12, 0, 0, 130);
      cg.addColorStop(0, `rgba(255, 240, 212, ${cloudAlpha.toFixed(3)})`);
      cg.addColorStop(1, "rgba(255, 240, 212, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_lantern_bridge_dusk") {
    // Stone arch bridge over a rushing Maghrib river lined with glowing swaying brass lanterns
    fillSky(ctx, [
      [0, "#0A0C1D"],
      [0.36, "#2A1B3A"],
      [0.64, "#8E3E44"],
      [0.82, "#DF8B4C"],
      [1, "#0C1829"],
    ]);

    ctx.save();
    // Flowing dusk river below bridge (overscan > 320px + sine fade = 0% wrap pop)
    ctx.fillStyle = "#10233A";
    ctx.fillRect(0, 1280, W, H - 1280);
    for (let r = 0; r < 18; r++) {
      const span = W + 700;
      const ru = wrap01((r * 135 + tSec * (160 + (r % 4) * 45)) / span);
      const rx = ru * span - 350;
      const ry = 1320 + (r % 6) * 95;
      const ra = (r % 2 === 0 ? 0.42 : 0.28) * Math.sin(ru * Math.PI);
      if (ra < 0.005) continue;
      ctx.fillStyle =
        r % 2 === 0
          ? `rgba(248, 178, 98, ${ra.toFixed(3)})`
          : `rgba(130, 188, 230, ${ra.toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(rx, ry, 180 + (r % 3) * 70, 12, 6);
      ctx.fill();
    }

    // Arched stone bridge silhouette
    ctx.fillStyle = "#14111A";
    ctx.beginPath();
    ctx.moveTo(0, 1080);
    ctx.quadraticCurveTo(W * 0.5, 920, W, 1080);
    ctx.lineTo(W, 1340);
    ctx.lineTo(840, 1340);
    ctx.arc(W * 0.5, 1340, 300, 0, Math.PI, true);
    ctx.lineTo(0, 1340);
    ctx.closePath();
    ctx.fill();

    // 5 glowing warm brass lanterns along bridge parapet + dancing river reflections
    for (let i = 0; i < 5; i++) {
      const lx = 150 + i * 195;
      const ly = 995 - Math.sin((i / 4) * Math.PI) * 75;
      const sway = Math.sin(tSec * 2.4 + i) * 14;
      const halo = ctx.createRadialGradient(lx + sway, ly, 8, lx + sway, ly, 125 * pulse);
      halo.addColorStop(0, "rgba(255, 236, 156, 0.92)");
      halo.addColorStop(0.5, "rgba(245, 162, 66, 0.36)");
      halo.addColorStop(1, "rgba(245, 162, 66, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx + sway, ly, 125 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Shimmering vertical water reflection column
      ctx.fillStyle = "rgba(255, 206, 114, 0.34)";
      ctx.beginPath();
      ctx.roundRect(lx - 18 + sway * 1.4, 1350, 36, 460, 18);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (worldId === "sabr_marble_basin_wudu") {
    // Carved white marble shadirvan fountain with pouring arching turquoise water stream & expanding ripples
    fillSky(ctx, [
      [0, "#081218"],
      [0.42, "#132930"],
      [0.74, "#1F424A"],
      [1, "#0B191E"],
    ]);

    ctx.save();
    // Carved marble courtyard wall backdrop
    ctx.fillStyle = "#172E34";
    ctx.fillRect(0, 560, W, 860);

    // Sculpted white marble octagonal shadirvan basin
    ctx.fillStyle = "#E4E8E6";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1430, 420, 180, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1E7484";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, 1425, 365, 145, 0, 0, Math.PI * 2);
    ctx.fill();

    // Central marble spout pedestal
    ctx.fillStyle = "#D4DCD8";
    ctx.fillRect(W * 0.5 - 52, 920, 104, 480);

    // 4 continuously arching glistening turquoise water jets pouring into basin
    ctx.strokeStyle = "rgba(182, 248, 252, 0.85)";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      for (const tier of [0, 1]) {
        const y0 = 980 + tier * 120;
        const spread = 170 + tier * 95 + Math.sin(tSec * 5 + tier) * 14;
        ctx.beginPath();
        ctx.moveTo(W * 0.5 + dir * 48, y0);
        ctx.quadraticCurveTo(W * 0.5 + dir * (spread * 0.72), y0 - 20, W * 0.5 + dir * spread, 1420);
        ctx.stroke();
      }
    }

    // Animated falling glistening droplets & concentric basin ripples (C∞ cycleBell = 0% spawn/vanish pop)
    for (let d = 0; d < 24; d++) {
      const side = d % 2 === 0 ? -1 : 1;
      const frac = wrap01(tSec * 1.15 + d * 0.13);
      const dx = W * 0.5 + side * (52 + frac * 220);
      const dy = 980 + frac * frac * 440;
      const da = 0.9 * cycleBell(frac);
      if (da < 0.005) continue;
      ctx.fillStyle = `rgba(232, 255, 255, ${da.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let r = 0; r < 6; r++) {
      const prog = wrap01(tSec * 0.72 + r / 6);
      const ra = Math.sin(prog * Math.PI) * (1 - prog * 0.35) * 0.78;
      if (ra < 0.005) continue;
      ctx.strokeStyle = `rgba(218, 255, 254, ${ra.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, 1425, 45 + prog * 315, 18 + prog * 122, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Default: sabr_dawn_clouds_parting — dark slate storm clouds parting horizontally to reveal blazing Fajr sunrise
  const openAmt = 0.25 + smootherstep01(progress01) * 0.75;
  fillSky(ctx, [
    [0, "#090F20"],
    [0.36, "#202A4A"],
    [0.64, "#DE8744"],
    [0.82, "#FFE08C"],
    [1, "#18141E"],
  ]);

  ctx.save();
  // Blazing golden sunrise crepuscular fan
  const burst = ctx.createRadialGradient(W * 0.5, 1280, 30, W * 0.5, 1280, 620 * pulse);
  burst.addColorStop(0, "rgba(255, 248, 206, 0.96)");
  burst.addColorStop(0.45, "rgba(248, 178, 84, 0.45)");
  burst.addColorStop(1, "rgba(248, 178, 84, 0)");
  ctx.fillStyle = burst;
  ctx.fillRect(0, 520, W, 1260);

  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.88 + (i / 6) * (Math.PI * 0.76) + Math.sin(tSec * 0.9 + i) * 0.05;
    ctx.fillStyle = "rgba(255, 236, 166, 0.24)";
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 1280);
    ctx.lineTo(W * 0.5 + Math.cos(a - 0.06) * 980, 1280 + Math.sin(a - 0.06) * 980);
    ctx.lineTo(W * 0.5 + Math.cos(a + 0.06) * 980, 1280 + Math.sin(a + 0.06) * 980);
    ctx.closePath();
    ctx.fill();
  }

  // Heavy organic storm cloud banks parting cleanly left & right (feathered volumetric clouds)
  const slideOffset = openAmt * 290 + Math.sin(tSec * 0.8) * 36;
  for (let c = 0; c < 5; c++) {
    const cy = 540 + c * 190;
    const rad = 290 + (c % 2) * 70;
    const lx = 170 - slideOffset - (c % 2) * 45;
    const lg = ctx.createRadialGradient(lx, cy, 40, lx, cy, rad);
    lg.addColorStop(0, "rgba(15, 21, 38, 0.95)");
    lg.addColorStop(0.65, "rgba(22, 30, 52, 0.78)");
    lg.addColorStop(1, "rgba(22, 30, 52, 0)");
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, cy, rad, 0, Math.PI * 2);
    ctx.fill();

    const rx = W - 170 + slideOffset + (c % 2) * 45;
    const rg = ctx.createRadialGradient(rx, cy, 40, rx, cy, rad);
    rg.addColorStop(0, "rgba(15, 21, 38, 0.95)");
    rg.addColorStop(0.65, "rgba(22, 30, 52, 0.78)");
    rg.addColorStop(1, "rgba(22, 30, 52, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(rx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark mountain horizon silhouette at bottom
  ctx.fillStyle = "#100E18";
  ctx.beginPath();
  ctx.moveTo(0, 1520);
  ctx.lineTo(290, 1410);
  ctx.lineTo(560, 1490);
  ctx.lineTo(840, 1390);
  ctx.lineTo(W, 1510);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
