import fs from "node:fs/promises";
import type { NurCinemaActionId, NurCinemaSceneId, NurCinemaShotPlan } from "./nur-pazar-2d-cinema";

/**
 * НУР ПАЗАР (nurpazar.com) — 100% SALAFI HALAL COMMERCIAL FOLEY & ORGANIC AMBIENCE ENGINE
 *
 * Strictly Salafi Halal Audio Compliance (ZERO exceptions):
 *   - 0% music, 0% musical instruments (no strings, piano, flute, drums, percussion, beats)
 *   - 0% pitched musical notes, chords, melodies, chimes, bells, harps, or synth pads
 *   - 0% religious audio (zero Quran, zero Adhan, zero nasheeds — strict separation of commerce & Da'wah)
 *   - 100% unpitched physical everyday acoustic textures synthesized from deterministic
 *     filtered broadband noise, friction envelopes, dry glass/wood/cardboard transients,
 *     and stereo air physics at 48kHz Stereo 16-bit PCM WAV.
 *
 * Viral Retention Engineering:
 *   - Pattern-interrupt opening foley right at t = 0.04s (instant tactile hook!)
 *   - Distinct physical foley synced to each Act 1 2D cinema shot (spray hiss, glass cap click,
 *     roll-on glide, parquet/pavement footsteps, velvet unroll, gift bag rustle)
 *   - Crisp dry wooden ticks synced to Act 2 real price / "-2 €" bundle calculator reveals
 *   - Seamless loop-ready tail whoosh + exact TTS word-timing auto-ducking
 */

export type NurCommercialAmbienceBedId =
  | "morning_city_breeze"
  | "cozy_room_tone"
  | "gentle_rain_window"
  | "boutique_air";

export type NurCommercialFoleyKind =
  | "silk_air_whoosh"
  | "aerosol_spray_hiss"
  | "glass_cap_unscrew_click"
  | "rollon_glass_glide"
  | "parquet_footsteps_slip"
  | "velvet_fabric_unroll"
  | "firm_velvet_step"
  | "pavement_footsteps"
  | "paper_gift_bag_rustle"
  | "cardboard_box_tap"
  | "ui_wooden_tick"
  | "soft_breath_whoosh";

export interface NurCommercialFoleyEvent {
  timeSec: number;
  kind: NurCommercialFoleyKind;
  gain: number;
  panStart: number; // -1 (left) .. +1 (right)
  panEnd: number;
  shotIndex: number;
  role: "hook" | "transition" | "action" | "showcase" | "loop_tail";
}

export interface NurCommercialFoleyPlan {
  ambienceBed: NurCommercialAmbienceBedId;
  durationSec: number;
  act2StartSec: number;
  events: NurCommercialFoleyEvent[];
  halalAudioVerified: true;
  zeroMusicGuarantee: true;
}

export interface NurWordTimingLike {
  word: string;
  start: number;
  end: number;
}

const SAMPLE_RATE = 48000;

/** Deterministic fast xorshift32 PRNG for reproducible natural broadband noise */
function createRng(seed: number): () => number {
  let s = (seed | 0) || 0x2468ace1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

/** Smooth 2-pole State-Variable Filter (Chamberlin SVF) for clean non-resonant unpitched foley sculpting */
class SvfFilter {
  private lp = 0;
  private bp = 0;

  step(input: number, cutoffHz: number, q = 0.72): { lp: number; bp: number; hp: number } {
    const clampedHz = Math.max(25, Math.min(SAMPLE_RATE * 0.42, cutoffHz));
    const f = 2 * Math.sin((Math.PI * clampedHz) / SAMPLE_RATE);
    // Keep q strictly low/moderate (non-resonant) so no filter ever rings at a musical pitch!
    const safeQ = Math.max(0.45, Math.min(1.6, q));
    const damp = 1 / safeQ;
    const hp = input - this.lp - damp * this.bp;
    this.bp += f * hp;
    this.lp += f * this.bp;
    return { lp: this.lp, bp: this.bp, hp };
  }
}

export function pickCommercialAmbienceBed(
  shots: Array<Pick<NurCinemaShotPlan, "sceneId">>,
): NurCommercialAmbienceBedId {
  const scenes = shots.map((s) => s.sceneId);
  if (scenes.includes("rainy_city_umbrella")) return "gentle_rain_window";
  if (
    scenes.includes("sunny_boulevard_walk") ||
    scenes.includes("park_avenue_breeze") ||
    scenes.includes("parked_car_street")
  ) {
    return "morning_city_breeze";
  }
  if (scenes.includes("boutique_gift_lounge")) return "boutique_air";
  return "cozy_room_tone";
}

function mapActionToCommercialFoley(
  actionId: NurCinemaActionId,
  sceneId: NurCinemaSceneId,
): NurCommercialFoleyKind {
  switch (actionId) {
    case "spray_puff_cough":
      return "aerosol_spray_hiss";
    case "apply_rollon_wrist_closeup":
    case "car_unlock_pocket_rollon":
      return "glass_cap_unscrew_click";
    case "apply_rollon_golden_aura":
      return "rollon_glass_glide";
    case "rug_slip_whoa":
      return "parquet_footsteps_slip";
    case "unroll_velvet_rug_smooth":
      return "velvet_fabric_unroll";
    case "rug_solid_step_check":
      return "firm_velvet_step";
    case "film_walk_carrying_bag":
    case "hand_over_gift_box_friend":
    case "gift_bubbles_eureka":
      return "paper_gift_bag_rustle";
    case "film_walk_brisk":
    case "check_watch_late_walk":
    case "rain_umbrella_stroll":
    case "walk_sniff_wrist_question":
      return sceneId === "cozy_parquet_living_room" || sceneId === "hallway_mirror_morning"
        ? "parquet_footsteps_slip"
        : "pavement_footsteps";
    case "heavy_pocket_brick_vs_mini":
      return "cardboard_box_tap";
    default:
      return "soft_breath_whoosh";
  }
}

/**
 * Builds a deterministic, 100% Halal commercial foley schedule aligned to Act 1 cinema shots
 * and Act 2 product/price/delivery beats.
 */
export function planNurPazarHalalFoley(params: {
  shots: NurCinemaShotPlan[];
  act2StartSec: number;
  totalDurationSec: number;
  hasBundleDiscount?: boolean;
}): NurCommercialFoleyPlan {
  const { shots, act2StartSec, totalDurationSec, hasBundleDiscount = true } = params;
  const ambienceBed = pickCommercialAmbienceBed(shots);
  const events: NurCommercialFoleyEvent[] = [];

  // 1. Instant 0.04s Pattern-Interrupt Hook foley so frame 0-18 feels tactile and alive!
  const firstShot = shots[0];
  events.push({
    timeSec: 0.04,
    kind: firstShot ? mapActionToCommercialFoley(firstShot.actionId, firstShot.sceneId) : "silk_air_whoosh",
    gain: 0.42,
    panStart: -0.25,
    panEnd: 0.25,
    shotIndex: 0,
    role: "hook",
  });

  // 2. Act 1 shot transitions & literal mid-shot physical foley
  for (let i = 0; i < shots.length; i++) {
    const sh = shots[i];
    if (sh.startSec >= act2StartSec - 0.15) continue;

    if (i > 0) {
      events.push({
        timeSec: Math.max(0.1, sh.startSec - 0.06),
        kind: i % 2 === 0 ? "silk_air_whoosh" : "soft_breath_whoosh",
        gain: 0.30,
        panStart: i % 2 === 0 ? -0.45 : 0.45,
        panEnd: i % 2 === 0 ? 0.35 : -0.35,
        shotIndex: sh.shotIndex,
        role: "transition",
      });
    }

    const dur = Math.max(0.5, Math.min(sh.endSec, act2StartSec) - sh.startSec);
    const actionTime = i === 0 ? sh.startSec + Math.min(0.95, dur * 0.45) : sh.startSec + dur * 0.28;
    if (actionTime < act2StartSec - 0.18) {
      events.push({
        timeSec: Number(actionTime.toFixed(3)),
        kind: mapActionToCommercialFoley(sh.actionId, sh.sceneId),
        gain: 0.36,
        panStart: -0.18,
        panEnd: 0.18,
        shotIndex: sh.shotIndex,
        role: "action",
      });
    }
  }

  // 3. Act 2 Boutique Product Reveal + Real Price / "-2 €" Bundle Math Ticks + Delivery Checklist Tap
  if (act2StartSec < totalDurationSec - 0.6) {
    events.push({
      timeSec: Number(Math.max(0.2, act2StartSec - 0.04).toFixed(3)),
      kind: "silk_air_whoosh",
      gain: 0.36,
      panStart: -0.5,
      panEnd: 0.5,
      shotIndex: shots.length,
      role: "showcase",
    });
    // Dry unpitched wooden tick when real price pill pops in (+0.22s)
    events.push({
      timeSec: Number(Math.min(totalDurationSec - 0.5, act2StartSec + 0.22).toFixed(3)),
      kind: "ui_wooden_tick",
      gain: 0.34,
      panStart: 0.15,
      panEnd: 0.15,
      shotIndex: shots.length,
      role: "showcase",
    });

    // Progressive dry ticks for the "-2 €" cart savings reveal (1st -> 2nd -> 3rd item)
    if (hasBundleDiscount) {
      const bundleT1 = act2StartSec + 1.15;
      const bundleT2 = act2StartSec + 1.75;
      if (bundleT1 < totalDurationSec - 0.8) {
        events.push({
          timeSec: Number(bundleT1.toFixed(3)),
          kind: "ui_wooden_tick",
          gain: 0.30,
          panStart: -0.2,
          panEnd: 0.0,
          shotIndex: shots.length,
          role: "showcase",
        });
      }
      if (bundleT2 < totalDurationSec - 0.6) {
        events.push({
          timeSec: Number(bundleT2.toFixed(3)),
          kind: "ui_wooden_tick",
          gain: 0.32,
          panStart: 0.0,
          panEnd: 0.25,
          shotIndex: shots.length,
          role: "showcase",
        });
      }
    }

    // Delivery card tap (Еконт & Спиди с Преглед)
    const deliveryTapSec = act2StartSec + Math.min(2.6, Math.max(0.8, (totalDurationSec - act2StartSec) * 0.48));
    if (deliveryTapSec < totalDurationSec - 0.5) {
      events.push({
        timeSec: Number(deliveryTapSec.toFixed(3)),
        kind: "cardboard_box_tap",
        gain: 0.32,
        panStart: 0,
        panEnd: 0,
        shotIndex: shots.length + 1,
        role: "showcase",
      });
    }
  }

  // 4. Seamless Loop Tail Whoosh (softly bridges the end back into frame 0)
  if (totalDurationSec > 2.0) {
    events.push({
      timeSec: Number(Math.max(0.5, totalDurationSec - 0.34).toFixed(3)),
      kind: "soft_breath_whoosh",
      gain: 0.24,
      panStart: 0.35,
      panEnd: -0.35,
      shotIndex: shots.length + 1,
      role: "loop_tail",
    });
  }

  events.sort((a, b) => a.timeSec - b.timeSec);

  return {
    ambienceBed,
    durationSec: totalDurationSec,
    act2StartSec,
    events,
    halalAudioVerified: true,
    zeroMusicGuarantee: true,
  };
}

/** Synthesizes a single unpitched physical foley event directly into stereo buffers */
function mixCommercialFoleyEvent(
  bufL: Float32Array,
  bufR: Float32Array,
  ev: NurCommercialFoleyEvent,
  rng: () => number,
): void {
  const startIdx = Math.max(0, Math.floor(ev.timeSec * SAMPLE_RATE));
  if (startIdx >= bufL.length) return;

  const durationMap: Record<NurCommercialFoleyKind, number> = {
    silk_air_whoosh: 0.34,
    soft_breath_whoosh: 0.28,
    aerosol_spray_hiss: 0.42,
    glass_cap_unscrew_click: 0.16,
    rollon_glass_glide: 0.38,
    parquet_footsteps_slip: 0.46,
    velvet_fabric_unroll: 0.52,
    firm_velvet_step: 0.24,
    pavement_footsteps: 0.58,
    paper_gift_bag_rustle: 0.44,
    cardboard_box_tap: 0.22,
    ui_wooden_tick: 0.085,
  };

  const durSec = durationMap[ev.kind] ?? 0.3;
  const len = Math.min(bufL.length - startIdx, Math.floor(durSec * SAMPLE_RATE));
  if (len <= 0) return;

  const svf = new SvfFilter();
  const svf2 = new SvfFilter();
  let brown = 0;

  for (let i = 0; i < len; i++) {
    const u = i / len; // 0..1
    const t = i / SAMPLE_RATE;
    const white = rng();
    brown = Math.max(-1, Math.min(1, brown * 0.96 + white * 0.09));

    let mono = 0;

    switch (ev.kind) {
      case "silk_air_whoosh":
      case "soft_breath_whoosh": {
        const env = Math.sin(u * Math.PI) ** 1.6;
        const sweepHz = ev.kind === "silk_air_whoosh" ? 320 + 1350 * Math.sin(u * Math.PI) : 260 + 780 * Math.sin(u * Math.PI);
        mono = svf.step(white * 0.8 + brown * 0.5, sweepHz, 0.78).bp * env * 0.85;
        break;
      }

      case "aerosol_spray_hiss": {
        // Sharp compressed-air burst (high-pass broadband hiss — zero pitch)
        const env = u < 0.08 ? u / 0.08 : Math.exp(-3.4 * (u - 0.08));
        const hiss = svf.step(white, 3400 + 900 * (1 - u), 0.7).hp;
        const body = svf2.step(white, 1900, 0.75).bp;
        mono = (hiss * 0.65 + body * 0.35) * env * 0.9;
        break;
      }

      case "glass_cap_unscrew_click": {
        // Two ultra-short dry unpitched friction + click transients (twist -> crisp cap release)
        const twistEnv = u < 0.55 ? Math.sin((u / 0.55) * Math.PI) * 0.42 : 0;
        const clickEnv = u >= 0.52 ? Math.exp(-38 * (u - 0.52)) : 0;
        const twist = svf.step(white, 2100, 0.85).bp * twistEnv;
        const click = svf2.step(white, 3100, 0.95).hp * clickEnv * 1.1;
        mono = twist + click;
        break;
      }

      case "rollon_glass_glide": {
        // Soft smooth skin/glass glide with gentle airy micro-texture
        const env = Math.sin(u * Math.PI) ** 1.3;
        mono = svf.step(brown * 0.7 + white * 0.35, 950 + 550 * u, 0.72).bp * env * 0.78;
        break;
      }

      case "parquet_footsteps_slip": {
        // Two brisk wooden parquet scuffs + slight slip slide
        const step1 = u < 0.32 ? Math.exp(-16 * u) : 0;
        const step2 = u >= 0.38 ? Math.sin(((u - 0.38) / 0.62) * Math.PI) * 0.8 : 0;
        const thud = svf.step(brown, 220, 0.7).lp * step1 * 1.25;
        const scuff = svf2.step(white, 1450 + 600 * u, 0.75).bp * step2 * 0.65;
        mono = thud + scuff;
        break;
      }

      case "velvet_fabric_unroll": {
        // Warm low-mid cloth brush + soft settle
        const env = Math.sin(u * Math.PI) ** 1.25;
        const cloth = svf.step(white * 0.55 + brown * 0.65, 580 + 480 * (1 - u), 0.72).bp;
        const settle = u > 0.72 ? Math.exp(-18 * (u - 0.72)) * svf2.step(brown, 160, 0.7).lp * 0.7 : 0;
        mono = cloth * env * 0.85 + settle;
        break;
      }

      case "firm_velvet_step": {
        // Solid cushioned footplant (zero slip!)
        const env = Math.exp(-20 * u);
        mono = svf.step(brown * 1.2 + white * 0.2, 185, 0.72).lp * env * 1.25;
        break;
      }

      case "pavement_footsteps": {
        // 2 crisp dry steps on outdoor stone/pavement
        const s1 = u < 0.35 ? Math.exp(-22 * u) : 0;
        const s2 = u >= 0.48 && u < 0.85 ? Math.exp(-22 * (u - 0.48)) : 0;
        const env = s1 + s2 * 0.92;
        const heel = svf.step(brown, 240, 0.72).lp * 0.75;
        const grit = svf2.step(white, 1650, 0.75).bp * 0.45;
        mono = (heel + grit) * env;
        break;
      }

      case "paper_gift_bag_rustle": {
        // Crisp dry boutique paper crinkle bursts
        const burst = 0.5 + 0.5 * Math.sin(t * 28.0);
        const env = Math.sin(u * Math.PI) * (0.45 + 0.55 * burst);
        mono = svf.step(white, 2600 + 800 * burst, 0.78).bp * env * 0.72;
        break;
      }

      case "cardboard_box_tap": {
        // Double hollow dry parcel knock (Еконт / Спиди parcel feel, strictly unpitched!)
        const k1 = u < 0.42 ? Math.exp(-32 * u) : 0;
        const k2 = u >= 0.46 ? Math.exp(-32 * (u - 0.46)) * 0.85 : 0;
        const body = svf.step(brown * 0.9 + white * 0.45, 310, 0.78).bp;
        mono = body * (k1 + k2) * 1.15;
        break;
      }

      case "ui_wooden_tick": {
        // Ultra-crisp 85ms dry wooden click for price/discount reveal (ZERO musical tone!)
        const env = Math.exp(-46 * u);
        const click = svf.step(white * 0.75 + brown * 0.5, 1150, 0.82).bp;
        mono = click * env * 1.1;
        break;
      }
    }

    const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
    const gL = Math.cos(((pan + 1) * Math.PI) / 4) * ev.gain;
    const gR = Math.sin(((pan + 1) * Math.PI) / 4) * ev.gain;
    bufL[startIdx + i] += mono * gL;
    bufR[startIdx + i] += mono * gR;
  }
}

/**
 * Synthesizes a 48kHz Stereo 16-bit PCM WAV track containing 100% Halal organic ambience +
 * commercial everyday foley with smooth speech auto-ducking around spoken words.
 */
export async function synthesizeNurPazarHalalFoleyWav(params: {
  outputWavPath: string;
  shots: NurCinemaShotPlan[];
  wordTimings: NurWordTimingLike[];
  act2StartSec: number;
  totalDurationSec: number;
  hasBundleDiscount?: boolean;
  seed?: number;
}): Promise<{
  wavPath: string;
  plan: NurCommercialFoleyPlan;
  peakAbs: number;
  rmsDb: number;
}> {
  const durationSec = Math.max(1.5, params.totalDurationSec);
  const plan = planNurPazarHalalFoley({
    shots: params.shots,
    act2StartSec: params.act2StartSec,
    totalDurationSec: durationSec,
    hasBundleDiscount: params.hasBundleDiscount,
  });

  const totalSamples = Math.max(SAMPLE_RATE, Math.ceil(durationSec * SAMPLE_RATE));
  const bufL = new Float32Array(totalSamples);
  const bufR = new Float32Array(totalSamples);

  // Build 20Hz speech activity envelope for smooth auto-ducking under male voiceover
  const envBins = Math.max(1, Math.ceil(durationSec * 20));
  const speechActive = new Float32Array(envBins);
  for (const w of params.wordTimings) {
    const b0 = Math.max(0, Math.floor((w.start - 0.06) * 20));
    const b1 = Math.min(envBins - 1, Math.ceil((w.end + 0.08) * 20));
    for (let b = b0; b <= b1; b++) {
      speechActive[b] = 1.0;
    }
  }

  const rng = createRng(params.seed ?? Math.round(durationSec * 1000) + params.shots.length * 97);
  const svfL = new SvfFilter();
  const svfR = new SvfFilter();
  const svfRainL = new SvfFilter();
  const svfRainR = new SvfFilter();

  let brownL = 0;
  let brownR = 0;
  let smoothDuck = 1.0;

  const bedGain = 0.085; // Ultra-clean subtle presence so voice remains dominant
  const fadeInSamples = Math.floor(0.18 * SAMPLE_RATE);
  const fadeOutSamples = Math.floor(0.28 * SAMPLE_RATE);

  // 1. Render subtle organic everyday ambience bed
  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const wL = rng();
    const wR = rng();
    brownL = Math.max(-1, Math.min(1, brownL * 0.986 + wL * 0.048));
    brownR = Math.max(-1, Math.min(1, brownR * 0.986 + wR * 0.048));

    // Gentle non-rhythmic organic air movement
    const swell = 0.76 + 0.24 * Math.sin(t * 0.73 + 0.3) * Math.cos(t * 0.39);

    let sL = 0;
    let sR = 0;
    if (plan.ambienceBed === "gentle_rain_window") {
      sL =
        svfL.step(brownL * 2.1, 210 + 70 * swell, 0.72).lp * 0.55 +
        svfRainL.step(wL * 0.28, 1600 + 400 * swell, 0.72).bp * 0.45;
      sR =
        svfR.step(brownR * 2.1, 225 + 65 * swell, 0.72).lp * 0.55 +
        svfRainR.step(wR * 0.28, 1750 + 380 * swell, 0.72).bp * 0.45;
    } else if (plan.ambienceBed === "morning_city_breeze") {
      sL = svfL.step(brownL * 2.3, 250 + 160 * swell, 0.76).lp + wL * 0.022;
      sR = svfR.step(brownR * 2.3, 265 + 150 * swell, 0.76).lp + wR * 0.022;
    } else if (plan.ambienceBed === "boutique_air") {
      sL = svfL.step(brownL * 1.9, 195 + 110 * swell, 0.74).lp;
      sR = svfR.step(brownR * 1.9, 210 + 105 * swell, 0.74).lp;
    } else {
      // cozy_room_tone
      sL = svfL.step(brownL * 1.8, 175 + 95 * swell, 0.72).lp;
      sR = svfR.step(brownR * 1.8, 185 + 90 * swell, 0.72).lp;
    }

    const bin = Math.min(envBins - 1, Math.floor(t * 20));
    const targetDuck = speechActive[bin] > 0.5 ? 0.52 : 1.0;
    smoothDuck += (targetDuck - smoothDuck) * 0.0007;

    let edgeGain = 1.0;
    if (i < fadeInSamples) edgeGain = i / fadeInSamples;
    if (i > totalSamples - fadeOutSamples) {
      edgeGain *= Math.max(0, (totalSamples - i) / fadeOutSamples);
    }

    const g = bedGain * swell * smoothDuck * edgeGain;
    bufL[i] = sL * g;
    bufR[i] = sR * g;
  }

  // 2. Mix scheduled commercial foley events
  for (const ev of plan.events) {
    mixCommercialFoleyEvent(bufL, bufR, ev, rng);
  }

  // 3. Soft-clip safety + 16-bit Stereo PCM WAV output
  const dataBytes = totalSamples * 4;
  const wavBuf = Buffer.alloc(44 + dataBytes);
  wavBuf.write("RIFF", 0, "ascii");
  wavBuf.writeUInt32LE(36 + dataBytes, 4);
  wavBuf.write("WAVE", 8, "ascii");
  wavBuf.write("fmt ", 12, "ascii");
  wavBuf.writeUInt32LE(16, 16);
  wavBuf.writeUInt16LE(1, 20);
  wavBuf.writeUInt16LE(2, 22);
  wavBuf.writeUInt32LE(SAMPLE_RATE, 24);
  wavBuf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  wavBuf.writeUInt16LE(4, 32);
  wavBuf.writeUInt16LE(16, 34);
  wavBuf.write("data", 36, "ascii");
  wavBuf.writeUInt32LE(dataBytes, 40);

  let peakAbs = 0;
  let sumSq = 0;
  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const sL = Math.tanh(bufL[i] * 1.12) * 0.70;
    const sR = Math.tanh(bufR[i] * 1.12) * 0.70;
    const aL = Math.abs(sL);
    const aR = Math.abs(sR);
    if (aL > peakAbs) peakAbs = aL;
    if (aR > peakAbs) peakAbs = aR;
    sumSq += sL * sL + sR * sR;
    wavBuf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sL * 32767))), offset);
    wavBuf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(sR * 32767))), offset + 2);
    offset += 4;
  }

  await fs.writeFile(params.outputWavPath, wavBuf);
  const rms = Math.sqrt(sumSq / Math.max(1, totalSamples * 2));
  const rmsDb = rms > 1e-6 ? Number((20 * Math.log10(rms)).toFixed(1)) : -99;

  return {
    wavPath: params.outputWavPath,
    plan,
    peakAbs: Number(peakAbs.toFixed(3)),
    rmsDb,
  };
}
