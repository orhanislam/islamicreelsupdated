import type { MotionPaletteId, MotionScenePlan } from "./motion-graphics-director";
import { buildEnrichedWordSyncTimeline, createSceneWordSyncController } from "./word-sync-timeline";

/**
 * 100% SALAFI HALAL ACOUSTIC FOLEY & ORGANIC AMBIENCE ENGINE
 *
 * Strictly Salafi Halal Audio Compliance (ZERO exceptions):
 *   - 0% music, 0% musical instruments (no strings, piano, flute, oud, ney, drums, daff, percussion)
 *   - 0% pitched musical notes, chords, melodies, chimes, bells, harps, or synth pads
 *   - 100% unpitched natural/organic physical acoustic textures synthesized from deterministic
 *     filtered noise, granular water/sand droplets, dry parchment/cloth/stone/wood friction,
 *     and stereo-panned air/wind physics envelopes at 48kHz Stereo 16-bit PCM WAV.
 *
 * Features:
 *   - Continuous ultra-subtle organic ambience bed matched to palette & 3D worlds
 *   - Exact TTS speech-envelope auto-ducking (ducks ambience/mid-foley smoothly under spoken
 *     syllables using aligned wordTimings, blooms subtly into natural breath pauses!)
 *   - Semantic per-sentence transition & mid-scene action foley synced to each spoken sentence
 *   - Respects Quran Arabic recitation intro (silent during Kalamullah recitation!)
 */

export type HalalAmbienceBedId =
  | "desert_night_air"
  | "sanctuary_stillness"
  | "water_oasis_stream"
  | "dawn_breeze";

export type HalalFoleyEventKind =
  | "silk_air_whoosh"
  | "deep_wind_gust"
  | "parchment_page_turn"
  | "stone_footsteps"
  | "water_mercy_ripple"
  | "pouring_rain_shower"
  | "battle_wind_and_shield"
  | "fire_embers_crackle"
  | "cloth_prayer_settle"
  | "earth_stone_rumble"
  | "wood_gate_open"
  | "dry_chain_snap"
  | "sand_hourglass_trickle"
  | "lantern_warm_flicker";

export interface HalalSfxScheduledEvent {
  timeSec: number;
  kind: HalalFoleyEventKind;
  gain: number;
  panStart: number; // -1 (left) .. +1 (right)
  panEnd: number;
  sceneIndex: number;
  role: "transition" | "action";
}

export interface HalalSfxPlan {
  ambienceBed: HalalAmbienceBedId;
  durationSec: number;
  quranMuteUntilSec: number;
  events: HalalSfxScheduledEvent[];
}

const SAMPLE_RATE = 48000;

/** Deterministic fast xorshift32 PRNG for reproducible, natural broadband noise */
function createRng(seed: number): () => number {
  let s = (seed | 0) || 0x13579bdf;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

/** Smooth 2-pole State-Variable Filter (Chamberlin SVF) for clean non-resonant organic air/foley sculpting */
class SvfFilter {
  private lp = 0;
  private bp = 0;
  step(input: number, cutoffHz: number, q = 0.72): { lp: number; bp: number; hp: number } {
    const clampedHz = Math.max(25, Math.min(SAMPLE_RATE * 0.42, cutoffHz));
    const f = 2 * Math.sin((Math.PI * clampedHz) / SAMPLE_RATE);
    const damp = Math.max(0.18, Math.min(2.0, 1 / Math.max(0.45, q)));
    const hp = input - this.lp - damp * this.bp;
    this.bp += f * hp;
    this.lp += f * this.bp;
    return { lp: this.lp, bp: this.bp, hp };
  }
}

/** Chooses the most fitting natural Halal ambient bed for the video palette & scenes */
export function pickHalalAmbienceBed(
  paletteId: MotionPaletteId | string | undefined,
  scenes: Array<Pick<MotionScenePlan, "blenderStoryScene" | "spokenText">>,
): HalalAmbienceBedId {
  const allText = scenes.map((s) => `${s.spokenText || ""} ${s.blenderStoryScene || ""}`).join(" ").toLowerCase();
  const waterMatches = (allText.match(/(вода|дъжд|море|вълн|реки|извор|абдест|оазис|шадраван|wudu|parting_sea|ark_waves)/gi) || []).length;
  if (waterMatches >= 3) return "water_oasis_stream";
  if (paletteId === "desert_amber") return "dawn_breeze";
  if (paletteId === "emerald_royal" || paletteId === "parchment_scholar") return "sanctuary_stillness";
  return "desert_night_air";
}

/** Chooses the exact semantic transition & mid-scene organic foley for a single spoken sentence */
function chooseSceneFoley(scene: MotionScenePlan, idx: number): {
  transition: HalalFoleyEventKind;
  action: HalalFoleyEventKind | null;
} {
  const txt = `${scene.spokenText || ""} ${scene.headlineTop || ""} ${scene.headlineAccent || ""} ${scene.actionSummaryBg || ""}`.toLowerCase();
  const story = scene.blenderStoryScene || "";
  const fp = scene.liveFramePrompt;

  // 1. Transition SFX matched to incoming scene energy
  let transition: HalalFoleyEventKind = "silk_air_whoosh";
  if (/(коран|аят|сура|хадис|книга|свитък|знани|чете|откровени|писани)/i.test(txt) || story === "story_quran_revelation_light") {
    transition = "parchment_page_turn";
  } else if (/(врата|порта|отвор|дженнет|рай|облекчени|ключ|изход)/i.test(txt) || story === "story_sanctuary_gate_opening") {
    transition = "wood_gate_open";
  } else if (/(облац|небе|буря|море|вълн|вятър|величие|всевишн|небес|земят)/i.test(txt) || story === "story_parting_sea_storm" || story === "story_ark_waves_tawakkul") {
    transition = "deep_wind_gust";
  } else if (idx % 3 === 1) {
    transition = "deep_wind_gust";
  }

  // 2. Mid-scene semantic action foley matched to what literally happens in the animation!
  //    Honor AI Agent #1's live `sfxHint` first (blocking footsteps on character-free scenes!)
  const charFree = Boolean(fp && (fp.symbolicOnly || fp.useCharacter === false));
  let action: HalalFoleyEventKind | null = null;
  if (fp?.sfxHint && !(charFree && fp.sfxHint === "stone_footsteps")) {
    action = fp.sfxHint;
  } else if (/(дъжд|завал|вали|порой|роса)/i.test(txt)) {
    action = "pouring_rain_shower";
  } else if (/(битк|сражени|сражав|(?<!\p{L})бой(?!\p{L})|бойн|войн|стрел|щит|меч|знамен)/iu.test(txt)) {
    action = "battle_wind_and_shield";
  } else if (/(огън|огнен|пламъ|(?<!\p{L})ад(?:а|ът)?(?!\p{L})|джаханнам|джехеннем|изгаря|жарав)/iu.test(txt)) {
    action = "fire_embers_crackle";
  } else if (/(прошк|опрощ|милост|сълз|вода|абдест|изми|чистот|пречист|оазис|кладенец|реки)/i.test(txt) || story === "story_wudu_courtyard_water" || story === "story_desert_well_oasis") {
    action = "water_mercy_ripple";
  } else if (/(вериг|окови|разкъс|освобод|щит|стрел|защит|шейтан|побед)/i.test(txt) || story === "story_breaking_chains_freedom") {
    action = "dry_chain_snap";
  } else if (/(време|часовник|пясък|аср|кратък|живот|бързай|отминав)/i.test(txt) || story === "story_hourglass_asr_time") {
    action = "sand_hourglass_trickle";
  } else if (/(пещер|скал|камък|планин|тежък|товар|съден|земят|везна|грехове.*зем)/i.test(txt) || story === "story_cave_boulder_opening" || story === "story_mizan_scales_judgment") {
    action = "earth_stone_rumble";
  } else if (/(коран|книга|свитък|чете|знани|сура|аят)/i.test(txt) || story === "story_quran_revelation_light") {
    action = "parchment_page_turn";
  } else if (/(намаз|суджуд|руку|моли|молитв|дуа|смирен|килим|дари|садака|помощ)/i.test(txt)) {
    action = "cloth_prayer_settle";
  } else if (/(фенер|нощ|тъмнин|тахаджуд|зора|фаджр|светлин|сияни)/i.test(txt) || story === "story_mosque_dawn") {
    action = "lantern_warm_flicker";
  } else if (
    !charFree &&
    fp &&
    (Math.abs((fp.endX ?? 520) - (fp.startX ?? 520)) > 95 || Math.abs((fp.endDepth ?? 0.3) - (fp.startDepth ?? 0.3)) > 0.22)
  ) {
    action = "stone_footsteps";
  } else if (!charFree && /(път|крач|върв|тръгн|дойдеш|приближ|стъпк)/i.test(txt)) {
    action = "stone_footsteps";
  } else {
    // Gentle non-repetitive organic accent fallback
    action = idx % 2 === 0 ? "cloth_prayer_settle" : "lantern_warm_flicker";
  }

  return { transition, action };
}

/**
 * Plans all timestamped 100% Salafi Halal sound effects across a storyboard.
 */
export function planSalafiHalalSfxEvents(params: {
  scenes: MotionScenePlan[];
  durationSec: number;
  paletteId?: MotionPaletteId | string;
  quranIntroEndSec?: number;
  wordTimings?: Array<{ word?: string; start: number; end: number }>;
}): HalalSfxPlan {
  const { scenes, durationSec, paletteId, quranIntroEndSec = 0, wordTimings } = params;
  const ambienceBed = pickHalalAmbienceBed(paletteId, scenes);
  const muteUntil = Math.max(0, Number(quranIntroEndSec) || 0);
  const events: HalalSfxScheduledEvent[] = [];
  const hasWordStrings = Boolean(wordTimings?.some((w) => typeof w?.word === "string" && w.word.length > 0));
  const enrichedWords = hasWordStrings ? buildEnrichedWordSyncTimeline(wordTimings, undefined, durationSec) : [];

  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const startSec = Number(sc.startSec) || 0;
    const endSec = Number(sc.endSec) || Math.min(durationSec, startSec + (Number(sc.durationSec) || 3.5));
    const dur = Math.max(0.8, endSec - startSec);
    const { transition, action } = chooseSceneFoley(sc, i);
    const dir = i % 2 === 0 ? 1 : -1;

    // 1. Opening subtle breeze on scene 0 (when no Quran intro) OR scene transition foley on scenes 1..N
    if (i === 0 && muteUntil <= 0.1) {
      events.push({
        timeSec: 0.04,
        kind: "deep_wind_gust",
        gain: 0.32,
        panStart: -0.35,
        panEnd: 0.35,
        sceneIndex: i,
        role: "transition",
      });
    } else if (i > 0 && startSec > muteUntil + 0.35 && startSec < durationSec - 0.55) {
      events.push({
        timeSec: Math.max(0, startSec - 0.14),
        kind: transition,
        gain: transition === "parchment_page_turn" ? 0.48 : transition === "wood_gate_open" ? 0.42 : 0.45,
        panStart: -0.45 * dir,
        panEnd: 0.45 * dir,
        sceneIndex: i,
        role: "transition",
      });
    }

    // 2. Semantic mid-scene action foley locked to exact spoken keyword timestamp when available!
    if (action && dur >= 1.9) {
      const sceneCtrl =
        enrichedWords.length > 0
          ? createSceneWordSyncController(enrichedWords, startSec, endSec, sc.spokenText)
          : null;
      const firstKeyWord = sceneCtrl?.keyMoments?.[0];
      const exactKeySec =
        firstKeyWord && firstKeyWord.start > startSec + 0.18 && firstKeyWord.start < endSec - 0.35
          ? firstKeyWord.start
          : null;
      const actionTime = exactKeySec ?? startSec + Math.min(dur * 0.36, 1.35);
      const resolvedKind: HalalFoleyEventKind = (firstKeyWord?.sfxCue as HalalFoleyEventKind) || action;
      if (actionTime > muteUntil + 0.45 && actionTime < durationSec - 0.7) {
        events.push({
          timeSec: Number(actionTime.toFixed(3)),
          kind: resolvedKind,
          gain:
            resolvedKind === "earth_stone_rumble"
              ? 0.40
              : resolvedKind === "water_mercy_ripple"
                ? 0.38
                : resolvedKind === "stone_footsteps"
                  ? 0.38
                  : resolvedKind === "dry_chain_snap"
                    ? 0.42
                    : 0.36,
          panStart: 0.25 * dir,
          panEnd: -0.20 * dir,
          sceneIndex: i,
          role: "action",
        });
      }

      // Secondary delicate -28dB micro-foley accent on 2nd concept morph in longer sentences!
      const secondKeyWord = sceneCtrl?.keyMoments?.[1];
      if (
        secondKeyWord &&
        secondKeyWord.start - actionTime >= 1.35 &&
        secondKeyWord.start > muteUntil + 0.45 &&
        secondKeyWord.start < durationSec - 0.65
      ) {
        events.push({
          timeSec: Number(secondKeyWord.start.toFixed(3)),
          kind: (secondKeyWord.sfxCue as HalalFoleyEventKind) || "silk_air_whoosh",
          gain: 0.22,
          panStart: -0.22 * dir,
          panEnd: 0.22 * dir,
          sceneIndex: i,
          role: "action",
        });
      }
    }
  }

  return {
    ambienceBed,
    durationSec: Math.max(1, durationSec),
    quranMuteUntilSec: muteUntil,
    events,
  };
}

function addStereoSample(
  bufL: Float32Array,
  bufR: Float32Array,
  idx: number,
  sample: number,
  pan: number,
) {
  if (idx < 0 || idx >= bufL.length) return;
  const p = Math.max(-1, Math.min(1, pan));
  // Equal-power stereo panning
  const angle = (p + 1) * 0.25 * Math.PI;
  bufL[idx] += sample * Math.cos(angle);
  bufR[idx] += sample * Math.sin(angle);
}

/** Renders a single 100% unpitched organic Salafi Halal foley event into stereo Float32 buffers */
function mixFoleyEvent(
  bufL: Float32Array,
  bufR: Float32Array,
  ev: HalalSfxScheduledEvent,
  rng: () => number,
) {
  const startIdx = Math.floor(ev.timeSec * SAMPLE_RATE);

  if (ev.kind === "silk_air_whoosh") {
    const dur = 0.48;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svf = new SvfFilter();
    const svfAir = new SvfFilter();
    let pink = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const white = rng();
      pink = 0.94 * pink + 0.06 * white;
      // Smooth bell-shaped cinema air envelope
      const env = Math.sin(Math.PI * Math.pow(u, 0.85)) ** 1.6;
      const freq = 220 + 1280 * Math.sin(Math.PI * u);
      const body = svf.step(pink * 2.2, freq, 1.35).bp;
      const air = svfAir.step(white * 0.28, 1900 + 900 * u, 0.8).bp;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, (body * 0.95 + air * 0.35) * env * ev.gain, pan);
    }
    return;
  }

  if (ev.kind === "deep_wind_gust") {
    const dur = 0.92;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svfLow = new SvfFilter();
    const svfMid = new SvfFilter();
    let brown = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      brown = Math.max(-1, Math.min(1, brown * 0.985 + w * 0.055));
      const env = Math.sin(Math.PI * Math.pow(u, 0.78)) ** 1.45;
      const fLow = 95 + 240 * Math.sin(Math.PI * u);
      const fMid = 340 + 480 * Math.sin(Math.PI * Math.pow(u, 0.9));
      const s = svfLow.step(brown * 3.4, fLow, 0.95).lp * 0.85 + svfMid.step(w * 0.35, fMid, 1.25).bp * 0.55;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, s * env * ev.gain, pan);
    }
    return;
  }

  if (ev.kind === "parchment_page_turn") {
    // Organic two-stage parchment lift & settle rustle (pure crisp paper friction)
    const dur = 0.38;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svf = new SvfFilter();
    const hp = new SvfFilter();
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      // Two gentle peaks: initial page lift (u≈0.28) + page settle (u≈0.74)
      const p1 = Math.exp(-Math.pow((u - 0.28) / 0.16, 2));
      const p2 = 0.72 * Math.exp(-Math.pow((u - 0.74) / 0.14, 2));
      const env = (p1 + p2) * Math.sin(Math.PI * u);
      const cutoff = 1850 + 2100 * p1 + 850 * p2;
      const crisp = svf.step(w, cutoff, 1.4).bp;
      const fine = hp.step(w * 0.35, 3600, 0.8).hp * 0.22;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, (crisp * 0.85 + fine) * env * ev.gain, pan);
    }
    return;
  }

  if (ev.kind === "stone_footsteps") {
    // 3 gentle natural footsteps on stone courtyard (soft low thud + short sand grit)
    const stepOffsets = [0.0, 0.48, 0.96];
    for (let sIdx = 0; sIdx < stepOffsets.length; sIdx++) {
      const stepStart = startIdx + Math.floor(stepOffsets[sIdx] * SAMPLE_RATE);
      const dur = 0.13;
      const n = Math.floor(dur * SAMPLE_RATE);
      const svfThud = new SvfFilter();
      const svfGrit = new SvfFilter();
      const stepPan = (sIdx % 2 === 0 ? -0.22 : 0.22) + ev.panStart * 0.3;
      const stepScale = 1 - sIdx * 0.12;
      for (let i = 0; i < n; i++) {
        const u = i / n;
        const w = rng();
        const envThud = Math.exp(-u * 14) * Math.min(1, u * 45);
        const envGrit = Math.exp(-Math.pow((u - 0.26) / 0.16, 2)) * 0.35;
        const thud = svfThud.step(w * 2.4, 155 - 65 * u, 0.95).lp;
        const grit = svfGrit.step(w * 0.65, 2200, 1.1).bp;
        addStereoSample(bufL, bufR, stepStart + i, (thud * envThud + grit * envGrit) * ev.gain * stepScale, stepPan);
      }
    }
    return;
  }

  if (ev.kind === "water_mercy_ripple") {
    // Soft natural flowing water shimmer + gentle unpitched water splash droplets (0% metallic/musical!)
    const dur = 0.95;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svfWash = new SvfFilter();
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      const env = Math.sin(Math.PI * u) ** 1.3;
      const mod = 0.65 + 0.35 * Math.sin(u * 26);
      const wash = svfWash.step(w * 0.72, 720 + 680 * Math.sin(u * 9), 0.9).bp;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, wash * mod * env * ev.gain * 0.72, pan);
    }
    // 5 subtle micro water-droplet splashes (very short unpitched filtered bursts)
    for (let d = 0; d < 5; d++) {
      const dropStart = startIdx + Math.floor((0.10 + d * 0.16 + Math.abs(rng()) * 0.04) * SAMPLE_RATE);
      const dn = Math.floor(0.045 * SAMPLE_RATE);
      const svfD = new SvfFilter();
      const dropPan = (d % 2 === 0 ? -0.4 : 0.4) * (0.6 + 0.4 * Math.abs(rng()));
      const baseHz = 1150 + d * 240;
      for (let i = 0; i < dn; i++) {
        const u = i / dn;
        const env = Math.exp(-u * 10) * Math.min(1, u * 35);
        // Upward water-bubble cavity noise sweep (pure filtered noise, zero sine oscillator!)
        const s = svfD.step(rng() * 1.1, baseHz + u * 850, 2.2).bp;
        addStereoSample(bufL, bufR, dropStart + i, s * env * ev.gain * 0.42, dropPan);
      }
    }
    return;
  }

  if (ev.kind === "cloth_prayer_settle") {
    const dur = 0.46;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svf = new SvfFilter();
    let lpNoise = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      lpNoise = 0.78 * lpNoise + 0.22 * w;
      const env = Math.sin(Math.PI * Math.pow(u, 0.8)) ** 1.5;
      const freq = 620 + 1100 * Math.sin(Math.PI * u);
      const s = svf.step(lpNoise * 1.7, freq, 0.9).bp;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, s * env * ev.gain, pan);
    }
    return;
  }

  if (ev.kind === "earth_stone_rumble") {
    // Deep unpitched natural mountain/cave stone rumble (55Hz-170Hz pure brown-noise swell)
    const dur = 1.05;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svf = new SvfFilter();
    let brown = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      brown = Math.max(-1, Math.min(1, brown * 0.992 + rng() * 0.048));
      const env = Math.sin(Math.PI * Math.pow(u, 0.75)) ** 1.4;
      const s = svf.step(brown * 4.2, 75 + 95 * Math.sin(Math.PI * u), 0.85).lp;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, s * env * ev.gain, pan);
    }
    return;
  }

  if (ev.kind === "wood_gate_open") {
    // Heavy carved wooden sanctuary door swinging open + warm air rush
    const dur = 0.68;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svfWood = new SvfFilter();
    const svfAir = new SvfFilter();
    let brown = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      brown = Math.max(-1, Math.min(1, brown * 0.97 + w * 0.08));
      const envWood = Math.sin(Math.PI * Math.min(1, u * 1.25)) ** 1.4 * (1 - 0.35 * u);
      const envAir = Math.sin(Math.PI * Math.max(0, (u - 0.18) / 0.82)) ** 1.6;
      const wood = svfWood.step(brown * 2.8, 175 + 165 * u, 1.35).bp;
      const air = svfAir.step(w * 0.55, 520 + 780 * u, 0.95).bp;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, (wood * envWood * 0.85 + air * envAir * 0.65) * ev.gain, pan);
    }
    return;
  }

  if (ev.kind === "dry_chain_snap") {
    // Crisp dry non-metallic snap + falling stone/dust scatter (zero ringing bell harmonics!)
    const dur = 0.42;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svfImpactBp = new SvfFilter();
    const svfImpactLp = new SvfFilter();
    const svfScatter = new SvfFilter();
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      const snapEnv = Math.exp(-u * 26) * Math.min(1, u * 120);
      const scatterGate = Math.abs(Math.sin(u * 48)) > 0.65 ? 1 : 0.25;
      const scatterEnv = Math.max(0, u - 0.06) * Math.exp(-(u - 0.06) * 6.5) * 4.5 * scatterGate;
      const imp = svfImpactBp.step(w * 2.2, 420, 0.85).bp + svfImpactLp.step(w * 1.8, 130, 0.8).lp * 0.6;
      const scat = svfScatter.step(w * 0.7, 2600, 1.1).bp;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, (imp * snapEnv + scat * scatterEnv * 0.55) * ev.gain, pan);
    }
    return;
  }

  if (ev.kind === "sand_hourglass_trickle") {
    // Fine silky dry desert sand pouring steadily
    const dur = 0.95;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svf = new SvfFilter();
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      const env = Math.sin(Math.PI * u) ** 1.15;
      const shimmer = 0.72 + 0.28 * Math.sin(u * 38);
      const s = svf.step(w * 0.48, 4200 + 1100 * Math.sin(u * 11), 1.1).bp;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, s * env * shimmer * ev.gain * 0.75, pan);
    }
    return;
  }

  if (ev.kind === "lantern_warm_flicker") {
    // Warm soft sanctuary lantern air breath + 3 gentle hearth micro-crackles
    const dur = 0.72;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svf = new SvfFilter();
    let pink = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      pink = 0.95 * pink + 0.05 * w;
      const env = Math.sin(Math.PI * u) ** 1.4;
      const breath = svf.step(pink * 1.6, 360 + 260 * Math.sin(u * 6), 0.9).bp;
      addStereoSample(bufL, bufR, startIdx + i, breath * env * ev.gain * 0.65, ev.panStart * 0.4);
    }
    for (let c = 0; c < 3; c++) {
      const cStart = startIdx + Math.floor((0.14 + c * 0.19) * SAMPLE_RATE);
      const cn = Math.floor(0.014 * SAMPLE_RATE);
      const svfC = new SvfFilter();
      for (let i = 0; i < cn; i++) {
        const u = i / cn;
        const env = Math.exp(-u * 14);
        const s = svfC.step(rng(), 2800 + c * 500, 1.3).bp;
        addStereoSample(bufL, bufR, cStart + i, s * env * ev.gain * 0.28, (c - 1) * 0.35);
      }
    }
    return;
  }

  if (ev.kind === "pouring_rain_shower") {
    // Natural unpitched rain shower wash + 12 stereo raindrop patter splashes (0% musical/tonal!)
    const dur = 1.22;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svfBody = new SvfFilter();
    const svfAir = new SvfFilter();
    let pink = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      pink = 0.92 * pink + 0.08 * w;
      const env = Math.sin(Math.PI * Math.pow(u, 0.85)) ** 1.2;
      const wash = svfBody.step(pink * 1.4, 1350 + 450 * Math.sin(u * 7), 0.85).bp;
      const hiss = svfAir.step(w * 0.32, 3900, 0.9).bp;
      const pan = ev.panStart * 0.5 + (ev.panEnd - ev.panStart) * 0.5 * u;
      addStereoSample(bufL, bufR, startIdx + i, (wash * 0.8 + hiss * 0.45) * env * ev.gain * 0.78, pan);
    }
    for (let d = 0; d < 12; d++) {
      const dStart = startIdx + Math.floor((0.06 + d * 0.092) * SAMPLE_RATE);
      const dn = Math.floor(0.026 * SAMPLE_RATE);
      const svfD = new SvfFilter();
      const dPan = ((d * 7) % 11) / 5.5 - 1;
      for (let i = 0; i < dn; i++) {
        const u = i / dn;
        const env = Math.exp(-u * 13);
        const drop = svfD.step(rng(), 1650 + (d % 4) * 380 + u * 600, 1.8).bp;
        addStereoSample(bufL, bufR, dStart + i, drop * env * ev.gain * 0.34, dPan * 0.7);
      }
    }
    return;
  }

  if (ev.kind === "battle_wind_and_shield") {
    // Canyon wind rush + unpitched solid wood/leather shield impact & arrow shaft deflection (0% bells/chimes!)
    const dur = 0.96;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svfWind = new SvfFilter();
    const svfThud = new SvfFilter();
    const svfSnap = new SvfFilter();
    let brown = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      brown = Math.max(-1, Math.min(1, brown * 0.982 + w * 0.06));
      const windEnv = Math.sin(Math.PI * u) ** 1.3;
      const wind = svfWind.step(brown * 2.6, 240 + 380 * Math.sin(Math.PI * u), 1.1).bp;
      const impU = u - 0.28;
      const thudEnv = impU >= 0 ? Math.exp(-impU * 26) * Math.min(1, impU * 180) : 0;
      const snapEnv = impU >= 0 ? Math.exp(-impU * 48) : 0;
      const thud = svfThud.step(w * 2.8, 135, 0.9).lp * thudEnv;
      const snap = svfSnap.step(w * 1.4, 2150, 1.35).bp * snapEnv * 0.65;
      const pan = ev.panStart + (ev.panEnd - ev.panStart) * u;
      addStereoSample(bufL, bufR, startIdx + i, (wind * windEnv * 0.65 + thud + snap) * ev.gain, pan);
    }
    return;
  }

  if (ev.kind === "fire_embers_crackle") {
    // Natural unpitched hearth/canyon fire air draft + 8 dry wood/ember crackles
    const dur = 1.04;
    const n = Math.floor(dur * SAMPLE_RATE);
    const svfRoar = new SvfFilter();
    let brown = 0;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const w = rng();
      brown = Math.max(-1, Math.min(1, brown * 0.986 + w * 0.055));
      const env = Math.sin(Math.PI * u) ** 1.25;
      const roar = svfRoar.step(brown * 2.5, 165 + 110 * Math.sin(u * 13), 0.85).lp;
      addStereoSample(bufL, bufR, startIdx + i, roar * env * ev.gain * 0.72, ev.panStart * 0.35);
    }
    for (let c = 0; c < 8; c++) {
      const cStart = startIdx + Math.floor((0.08 + c * 0.11) * SAMPLE_RATE);
      const cn = Math.floor(0.016 * SAMPLE_RATE);
      const svfC = new SvfFilter();
      const cPan = ((c * 5) % 9) / 4.5 - 1;
      for (let i = 0; i < cn; i++) {
        const u = i / cn;
        const env = Math.exp(-u * 16);
        const pop = svfC.step(rng() * 1.3, 2400 + (c % 4) * 520, 1.5).bp;
        addStereoSample(bufL, bufR, cStart + i, pop * env * ev.gain * 0.4, cPan * 0.65);
      }
    }
  }
}

/**
 * Generates a complete, studio-mastered 48kHz Stereo 16-bit PCM WAV file containing:
 *   1) Subtle scene-appropriate natural organic ambience bed (auto-ducked under TTS speech!)
 *   2) Semantic per-sentence Salafi Halal foley transitions & action textures
 * 100% Salafi Halal: ZERO music, ZERO instruments, ZERO pitched tones/bells/chimes.
 */
export async function generateSalafiHalalSfxWav(params: {
  scenes: MotionScenePlan[];
  durationSec: number;
  outputWavPath: string;
  paletteId?: MotionPaletteId | string;
  wordTimings?: Array<{ word?: string; start: number; end: number }>;
  quranIntroEndSec?: number;
  renderSeed?: number;
}): Promise<{ wavPath: string; plan: HalalSfxPlan; peakAbs: number; rmsDb: number }> {
  const fs = (await import("fs")).promises;
  const plan = planSalafiHalalSfxEvents({
    scenes: params.scenes,
    durationSec: params.durationSec,
    paletteId: params.paletteId,
    quranIntroEndSec: params.quranIntroEndSec,
    wordTimings: params.wordTimings,
  });

  const totalSamples = Math.max(SAMPLE_RATE, Math.ceil(plan.durationSec * SAMPLE_RATE));
  const bufL = new Float32Array(totalSamples);
  const bufR = new Float32Array(totalSamples);
  const seedBase = params.renderSeed ?? Date.now();
  const rng = createRng((seedBase | 0) ^ Math.round(plan.durationSec * 1000) ^ (params.scenes.length * 9973));

  // 1. Render subtle continuous organic natural ambience bed (two decorrelated stereo air channels)
  const svfL = new SvfFilter();
  const svfR = new SvfFilter();
  const svfWaterL = new SvfFilter();
  const svfWaterR = new SvfFilter();
  let brownL = 0;
  let brownR = 0;
  const bedGain =
    plan.ambienceBed === "water_oasis_stream"
      ? 0.068
      : plan.ambienceBed === "dawn_breeze"
        ? 0.072
        : 0.062;

  // Pre-compute speech-activity lookup at 20Hz (50ms resolution) for smooth voice auto-ducking
  const envBins = Math.ceil(plan.durationSec * 20) + 2;
  const speechActive = new Float32Array(envBins);
  if (Array.isArray(params.wordTimings) && params.wordTimings.length > 0) {
    for (const w of params.wordTimings) {
      const b0 = Math.max(0, Math.floor((Number(w.start) || 0) * 20));
      const b1 = Math.min(envBins - 1, Math.ceil((Number(w.end) || 0) * 20));
      for (let b = b0; b <= b1; b++) speechActive[b] = 1.0;
    }
  }

  let smoothDuck = 1.0;
  const muteSamples = Math.floor(plan.quranMuteUntilSec * SAMPLE_RATE);
  const fadeInSamples = Math.floor(0.35 * SAMPLE_RATE);
  const fadeOutSamples = Math.floor(0.45 * SAMPLE_RATE);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const wL = rng();
    const wR = rng();
    brownL = Math.max(-1, Math.min(1, brownL * 0.988 + wL * 0.048));
    brownR = Math.max(-1, Math.min(1, brownR * 0.988 + wR * 0.048));

    // Gentle natural wind-swell breathing (0.14Hz & 0.23Hz — never rhythmic!)
    const swell = 0.72 + 0.28 * Math.sin(t * 0.88 + 0.4) * Math.cos(t * 0.43);

    let sampleL = 0;
    let sampleR = 0;
    if (plan.ambienceBed === "water_oasis_stream") {
      sampleL =
        svfL.step(brownL * 2.2, 220 + 80 * swell, 0.72).lp * 0.55 +
        svfWaterL.step(wL * 0.32, 950 + 320 * swell, 0.75).bp * 0.45;
      sampleR =
        svfR.step(brownR * 2.2, 240 + 75 * swell, 0.72).lp * 0.55 +
        svfWaterR.step(wR * 0.32, 1080 + 290 * swell, 0.75).bp * 0.45;
    } else if (plan.ambienceBed === "dawn_breeze") {
      sampleL = svfL.step(brownL * 2.4, 240 + 180 * swell, 0.8).lp + wL * 0.025;
      sampleR = svfR.step(brownR * 2.4, 260 + 165 * swell, 0.8).lp + wR * 0.025;
    } else if (plan.ambienceBed === "sanctuary_stillness") {
      sampleL = svfL.step(brownL * 2.2, 190 + 120 * swell, 0.75).lp;
      sampleR = svfR.step(brownR * 2.2, 205 + 115 * swell, 0.75).lp;
    } else {
      // desert_night_air
      sampleL = svfL.step(brownL * 2.5, 165 + 135 * swell, 0.82).lp;
      sampleR = svfR.step(brownR * 2.5, 180 + 125 * swell, 0.82).lp;
    }

    // Smooth auto-ducking: -5dB (0.56x) under active TTS speech, 1.0x during pauses
    const bin = Math.min(envBins - 1, Math.floor(t * 20));
    const targetDuck = speechActive[bin] > 0.5 ? 0.56 : 1.0;
    smoothDuck += (targetDuck - smoothDuck) * 0.0006;

    // Respect Quran Arabic recitation intro (silent until intro finishes)
    let edgeGain = 1.0;
    if (muteSamples > 0) {
      if (i < muteSamples) edgeGain = 0.0;
      else if (i < muteSamples + fadeInSamples) edgeGain = (i - muteSamples) / fadeInSamples;
    } else if (i < fadeInSamples) {
      edgeGain = i / fadeInSamples;
    }
    if (i > totalSamples - fadeOutSamples) {
      edgeGain *= Math.max(0, (totalSamples - i) / fadeOutSamples);
    }

    const g = bedGain * swell * smoothDuck * edgeGain;
    bufL[i] = sampleL * g;
    bufR[i] = sampleR * g;
  }

  // 2. Mix all scheduled semantic Salafi Halal foley transitions & action sounds
  for (const ev of plan.events) {
    mixFoleyEvent(bufL, bufR, ev, rng);
  }

  // 3. Soft-limiting safety + 16-bit Stereo PCM WAV encoding
  const dataBytes = totalSamples * 4; // 2 channels * 2 bytes/sample
  const wavBuf = Buffer.alloc(44 + dataBytes);
  wavBuf.write("RIFF", 0, "ascii");
  wavBuf.writeUInt32LE(36 + dataBytes, 4);
  wavBuf.write("WAVE", 8, "ascii");
  wavBuf.write("fmt ", 12, "ascii");
  wavBuf.writeUInt32LE(16, 16); // PCM fmt chunk size
  wavBuf.writeUInt16LE(1, 20); // PCM format
  wavBuf.writeUInt16LE(2, 22); // Stereo
  wavBuf.writeUInt32LE(SAMPLE_RATE, 24);
  wavBuf.writeUInt32LE(SAMPLE_RATE * 4, 28); // byte rate
  wavBuf.writeUInt16LE(4, 32); // block align
  wavBuf.writeUInt16LE(16, 34); // bits per sample
  wavBuf.write("data", 36, "ascii");
  wavBuf.writeUInt32LE(dataBytes, 40);

  let peakAbs = 0;
  let sumSq = 0;
  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    // Respect Quran intro silence across the entire SFX track too
    const qGate = muteSamples > 0 && i < muteSamples ? 0 : 1;
    // Gentle soft-clip limiter guarantees zero harsh digital clipping when mixed with -14 LUFS voice
    const sL = Math.tanh(bufL[i] * qGate * 1.15) * 0.72;
    const sR = Math.tanh(bufR[i] * qGate * 1.15) * 0.72;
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
