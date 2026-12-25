/**
 * NOOR CINEMA 9.0 — WORD-LEVEL VISUAL CUE ENGINE
 *
 * Maps spoken Bulgarian words & `wordTimings` directly to deterministic time-locked visual cues
 * (`NoorVisualCue[]`) with C1 smoothstep attack/hold/decay envelopes (`0..1`).
 *
 * Invariants:
 *   - 100% deterministic (zero Math.random, zero external calls).
 *   - Strict Salafi Halal guard: animal words NEVER trigger visual cues.
 */

export type NoorCueKind =
  | "rain_burst"
  | "book_open"
  | "page_turn"
  | "arrow_volley"
  | "shield_impact"
  | "light_bloom"
  | "door_open"
  | "chain_snap"
  | "flame_flare"
  | "water_ripple"
  | "wind_gust"
  | "star_twinkle"
  | "sujood"
  | "lantern_raise";

export interface NoorVisualCue {
  kind: NoorCueKind;
  startSec: number;
  endSec: number;
  strength: number;
  word: string;
}

const ANIMAL_EXCLUSION_RE =
  /^(камил\p{L}*|кон(?:$|ь|я|е|че\p{L}*|ски\p{L}*)|птиц\p{L}*|орел\p{L}*|орли\p{L}*|гълъб\p{L}*|лъв(?:$|ове|ът|а)|вълк\p{L}*|вълц\p{L}*|овц\p{L}*|куч\p{L}*|котк\p{L}*|риб\p{L}*|пеперуд\p{L}*|животн\p{L}*|керван\p{L}*)/iu;

const CUE_LEXICON: ReadonlyArray<{
  kind: NoorCueKind;
  re: RegExp;
  strength: number;
}> = [
  { kind: "rain_burst", re: /^(дъжд|вали|поро|капк|облак|бур)/iu, strength: 1.0 },
  { kind: "book_open", re: /^(книг|коран|сура|аят|пис)/iu, strength: 1.0 },
  { kind: "page_turn", re: /^(чет|страниц|прочит|рецит|листа)/iu, strength: 0.95 },
  { kind: "arrow_volley", re: /^(битк|стрел|враг|напад|бой|войн)/iu, strength: 1.0 },
  { kind: "shield_impact", re: /^(щит|защит|удар|отблъск|брон)/iu, strength: 1.0 },
  { kind: "light_bloom", re: /^(светлин|нур|сия|лъч|озар|изгрев|изгря|слънц)/iu, strength: 0.95 },
  { kind: "door_open", re: /^(врат|порта|отвор|влез|праг)/iu, strength: 0.9 },
  { kind: "chain_snap", re: /^(вериг|оков|скъс|освобод|прекъсн)/iu, strength: 1.0 },
  { kind: "flame_flare", re: /^(огън|пламък|свещ|жар|огнищ|гори)/iu, strength: 0.95 },
  { kind: "water_ripple", re: /^(вод|езер|рек|море|вълн|извор|водопад|фонтан)/iu, strength: 0.9 },
  { kind: "wind_gust", re: /^(вятър|вихър|пясък|пустин)/iu, strength: 0.9 },
  { kind: "star_twinkle", re: /^(звезд|лун|космос|вселен|небе|нощ)/iu, strength: 0.85 },
  { kind: "sujood", re: /^(сежд|молитв|намаз|дуа|покло|тахаджуд)/iu, strength: 0.95 },
  { kind: "lantern_raise", re: /^(фенер|ламп|светилник|мрак|тъмн)/iu, strength: 0.95 },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** C2-continuous quintic smootherstep (zero velocity & acceleration snaps at cue boundaries). */
function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function cleanWordToken(raw: string): string {
  return raw
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    .toLowerCase();
}

export function matchWordToCue(
  rawWord: string,
  nextRawWord = "",
): { kind: NoorCueKind; strength: number } | null {
  const w = cleanWordToken(rawWord);
  if (!w || w.length < 2) return null;
  if (ANIMAL_EXCLUSION_RE.test(w)) return null;

  const nextW = cleanWordToken(nextRawWord);
  if (/^отвор/iu.test(w) && /^(книг|коран|страниц|свитък)/iu.test(nextW)) {
    return { kind: "book_open", strength: 0.85 };
  }

  for (const rule of CUE_LEXICON) {
    if (rule.re.test(w)) {
      return { kind: rule.kind, strength: rule.strength };
    }
  }
  return null;
}

/**
 * Extracts time-locked visual cues from `spokenText` + `wordTimings` inside `[beatStartSec, beatEndSec]`.
 */
export function extractVisualCues(
  spokenText: string,
  wordTimings: Array<{ word?: string; start: number; end: number }> | undefined,
  beatStartSec: number,
  beatEndSec: number,
): NoorVisualCue[] {
  const rawCues: NoorVisualCue[] = [];
  const matchingTimings = (wordTimings || []).filter(
    (wt) =>
      typeof wt.word === "string" &&
      wt.word.trim().length > 0 &&
      wt.end >= beatStartSec - 0.05 &&
      wt.start <= beatEndSec + 0.05,
  );

  if (matchingTimings.length > 0) {
    for (let i = 0; i < matchingTimings.length; i++) {
      const wt = matchingTimings[i];
      const nextWord = i + 1 < matchingTimings.length ? matchingTimings[i + 1].word || "" : "";
      const hit = matchWordToCue(wt.word || "", nextWord);
      if (!hit) continue;
      const startSec = Number(wt.start.toFixed(3));
      const endSec = Number(Math.max(wt.end, wt.start + 0.25).toFixed(3));
      rawCues.push({
        kind: hit.kind,
        startSec,
        endSec,
        strength: hit.strength,
        word: cleanWordToken(wt.word || ""),
      });
    }
  } else {
    const tokens = (spokenText || "")
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const dur = Math.max(0.4, beatEndSec - beatStartSec);
    if (tokens.length > 0) {
      const step = dur / tokens.length;
      for (let i = 0; i < tokens.length; i++) {
        const nextWord = i + 1 < tokens.length ? tokens[i + 1] : "";
        const hit = matchWordToCue(tokens[i], nextWord);
        if (!hit) continue;
        const startSec = Number((beatStartSec + i * step).toFixed(3));
        const endSec = Number(Math.min(beatEndSec, Math.max(startSec + 0.25, startSec + step * 0.9)).toFixed(3));
        rawCues.push({
          kind: hit.kind,
          startSec,
          endSec,
          strength: hit.strength,
          word: cleanWordToken(tokens[i]),
        });
      }
    }
  }

  // Deduplicate overlapping identical kinds within 0.35s
  const deduped: NoorVisualCue[] = [];
  for (const cue of rawCues) {
    let prevSame: NoorVisualCue | undefined;
    for (let j = deduped.length - 1; j >= 0; j--) {
      if (deduped[j].kind === cue.kind) {
        prevSame = deduped[j];
        break;
      }
    }
    if (prevSame && cue.startSec - prevSame.endSec <= 0.35) {
      prevSame.endSec = Math.max(prevSame.endSec, cue.endSec);
      prevSame.strength = Math.max(prevSame.strength, cue.strength);
      continue;
    }
    deduped.push({ ...cue });
  }
  return deduped;
}

const ATTACK_SEC = 0.12;
const DECAY_SEC = 0.9;

function singleCueEnvelope(c: NoorVisualCue, tSec: number): number {
  if (tSec <= c.startSec || tSec >= c.endSec + DECAY_SEC) return 0;
  // Multiplicative C2 attack * decay is guaranteed smooth for EVERY cue duration (even endSec - startSec < ATTACK_SEC!)
  const attack = smootherstep((tSec - c.startSec) / ATTACK_SEC);
  const decay = 1 - smootherstep((tSec - c.endSec) / DECAY_SEC);
  return clamp01(attack * decay * c.strength);
}

/**
 * Returns deterministic C2 smootherstep envelope `0..1` for a visual cue kind at `tSec`.
 */
export function cueEnvelope(
  cues: NoorVisualCue[] | undefined,
  kind: NoorCueKind,
  tSec: number,
): number {
  if (!cues || cues.length === 0) return 0;
  let combined = 0;
  for (const c of cues) {
    if (c.kind !== kind) continue;
    const weighted = singleCueEnvelope(c, tSec);
    if (weighted > 0) {
      // C2-smooth probabilistic union (equals `weighted` for a single cue; zero kink when two cues cross)
      combined = 1 - (1 - combined) * (1 - weighted);
    }
  }
  return clamp01(combined);
}

export function getStrongestCueAt(
  cues: NoorVisualCue[] | undefined,
  tSec: number,
): { cue: NoorVisualCue; value: number } | null {
  if (!cues || cues.length === 0) return null;
  let best: { cue: NoorVisualCue; value: number } | null = null;
  for (const c of cues) {
    const value = singleCueEnvelope(c, tSec);
    if (value > 0 && (!best || value > best.value)) {
      best = { cue: c, value };
    }
  }
  return best;
}
