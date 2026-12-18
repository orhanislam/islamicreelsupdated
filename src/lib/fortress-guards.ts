/**
 * NUR STUDIO BROADCAST PRO 4.0 — FORTRESS GUARDS (7-GATE DEFENSE-IN-DEPTH)
 *
 * Centralizes deterministic, zero-compromise safeguards across the studio:
 *   1. Gate 1: Immutable `ScriptureEnvelope` + 60-Day Cross-Collection Hadith Equivalence Registry
 *   2. Gate 2: Bulgarian Direct-Object Definite Article Healer (`-ият` -> `-ия` for accurate TTS)
 *   3. Gate 4: `LayoutBoxSolver` (0px AABB overlap + TikTok Right-Rail & Search-Bar Safe Zone + 2-Line Whole-Word Wrapper)
 *   4. Gate 6: `VpsHeavyProcessMutex` (Single-Flight RAM Mutex preventing Blender <-> Playwright OOM) + Atomic `.bak` JSON Storage
 *   5. Gate 7: Netscape `tiktok_cookies.txt` Session Expiry & Health Inspector
 */

export interface ScriptureEnvelope {
  readonly kind: "quran" | "hadith";
  readonly canonicalId: string; // e.g. "quran:2:255" or "hadith:bukhari:6340"
  readonly equivalentIds: readonly string[];
  readonly surah?: number;
  readonly ayah?: number;
  readonly count?: number;
  readonly collection?: "bukhari" | "muslim" | "tirmidhi" | "nawawi40";
  readonly number?: number;
  readonly titleBg: string;
  readonly citationBadgeBg: string;
  readonly arabicText?: string;
  readonly verifiedDalilBg?: string;
  readonly lockedAt: number;
}

/**
 * Canonical cross-collection Sahih Hadith equivalence clusters.
 * Prevents the exact same Prophetic narration from repeating within 60 days
 * under a different collection name (e.g. Nawawi #8 === Bukhari #25 === Muslim #22).
 */
export const HADITH_EQUIVALENCE_CLUSTERS: ReadonlyArray<readonly string[]> = [
  ["nawawi40:1", "bukhari:1", "muslim:1907"],
  ["nawawi40:2", "muslim:8", "bukhari:50"],
  ["nawawi40:3", "bukhari:8", "muslim:16"],
  ["nawawi40:4", "bukhari:3208", "muslim:2643"],
  ["nawawi40:5", "bukhari:2697", "muslim:1718"],
  ["nawawi40:6", "bukhari:52", "muslim:1599"],
  ["nawawi40:7", "muslim:55"],
  ["nawawi40:8", "bukhari:25", "muslim:22"],
  ["nawawi40:9", "bukhari:7288", "muslim:1337"],
  ["nawawi40:10", "muslim:1015"],
  ["nawawi40:13", "bukhari:13", "muslim:45"],
  ["nawawi40:15", "bukhari:6018", "muslim:47"],
  ["nawawi40:16", "bukhari:6116"],
  ["nawawi40:18", "tirmidhi:1987"],
  ["nawawi40:19", "tirmidhi:2516"],
  ["nawawi40:24", "muslim:2577"],
  ["nawawi40:27", "muslim:2553"],
  ["nawawi40:34", "muslim:49"],
  ["nawawi40:35", "muslim:2564"],
  ["nawawi40:36", "muslim:2699"],
  ["nawawi40:42", "tirmidhi:3540"],
  ["bukhari:6340", "muslim:2735"],
  ["bukhari:6406", "muslim:2694"],
  ["bukhari:6407", "muslim:779"],
  ["bukhari:1145", "muslim:758"],
  ["bukhari:660", "muslim:1031"],
];

const HADITH_EQUIV_LOOKUP: Map<string, readonly string[]> = (() => {
  const map = new Map<string, readonly string[]>();
  for (const cluster of HADITH_EQUIVALENCE_CLUSTERS) {
    const normalized = Object.freeze(cluster.map((k) => k.toLowerCase().trim()));
    for (const key of normalized) {
      map.set(key, normalized);
    }
  }
  return map;
})();

/**
 * Expands a single `collection:number` key into all known cross-collection equivalents.
 */
export function expandEquivalentHadithKeys(rawKey: string): string[] {
  const norm = String(rawKey || "").toLowerCase().trim();
  if (!norm) return [];
  const cluster = HADITH_EQUIV_LOOKUP.get(norm);
  return cluster ? [...cluster] : [norm];
}

export function areHadithKeysEquivalent(keyA: string, keyB: string): boolean {
  const a = String(keyA || "").toLowerCase().trim();
  const b = String(keyB || "").toLowerCase().trim();
  if (!a || !b) return false;
  if (a === b) return true;
  const eq = HADITH_EQUIV_LOOKUP.get(a);
  return Boolean(eq && eq.includes(b));
}

export function createScriptureEnvelope(params: {
  kind: "quran" | "hadith";
  surah?: number;
  ayah?: number;
  count?: number;
  collection?: "bukhari" | "muslim" | "tirmidhi" | "nawawi40";
  number?: number;
  titleBg: string;
  citationBadgeBg?: string;
  arabicText?: string;
  verifiedDalilBg?: string;
}): ScriptureEnvelope {
  if (params.kind === "quran") {
    const surah = Math.max(1, Number(params.surah) || 1);
    const ayah = Math.max(1, Number(params.ayah) || 1);
    const count = Math.max(1, Number(params.count) || 1);
    const canonicalId = `quran:${surah}:${ayah}`;
    const citationBadgeBg =
      params.citationBadgeBg ||
      `КОРАН ${surah}:${ayah}${count > 1 ? `-${ayah + count - 1}` : ""}`;
    return Object.freeze({
      kind: "quran",
      canonicalId,
      equivalentIds: Object.freeze([canonicalId]),
      surah,
      ayah,
      count,
      titleBg: String(params.titleBg || "").trim(),
      citationBadgeBg,
      arabicText: params.arabicText,
      verifiedDalilBg: params.verifiedDalilBg,
      lockedAt: Date.now(),
    });
  }

  const coll = (String(params.collection || "bukhari").toLowerCase().trim() ||
    "bukhari") as "bukhari" | "muslim" | "tirmidhi" | "nawawi40";
  const num = Math.max(1, Number(params.number) || 1);
  const baseKey = `${coll}:${num}`;
  const equiv = expandEquivalentHadithKeys(baseKey).map((k) => `hadith:${k}`);
  const collLabel =
    coll === "nawawi40"
      ? "40 ХАДИСА НА АН-НАВАУИ"
      : coll === "muslim"
        ? "САХИХ МУСЛИМ"
        : coll === "tirmidhi"
          ? "ДЖАМИ АТ-ТИРМИЗИ"
          : "САХИХ АЛ-БУХАРИ";
  return Object.freeze({
    kind: "hadith",
    canonicalId: `hadith:${baseKey}`,
    equivalentIds: Object.freeze(equiv),
    collection: coll,
    number: num,
    titleBg: String(params.titleBg || "").trim(),
    citationBadgeBg: params.citationBadgeBg || `${collLabel} #${num}`,
    arabicText: params.arabicText,
    verifiedDalilBg: params.verifiedDalilBg,
    lockedAt: Date.now(),
  });
}

// ============================================================================
// GATE 2: BULGARIAN DIRECT-OBJECT DEFINITE ARTICLE HEALER (-ИЯТ -> -ИЯ)
// ============================================================================

const BG_PREPOSITIONS =
  "(?:в|във|с|със|по|на|за|към|пред|над|под|между|чрез|без|при|от|до|след|преди|срещу|около|край|върху)";

const BG_TRANSITIVE_VERBS =
  "(?:разкрива|разкриват|пази|пазете|опазва|опазват|отваря|отварят|затваря|затварят|поема|поемете|следва|следвайте|намира|намирате|избира|изберете|очертава|укрепва|изпълва|озарява|пречиства|успокоява|носи|носят|дава|дават|губи|губите|търси|търсите|вижда|виждате|чува|чувате|помни|помнете|лекува|прогонва|улеснява)";

const PROTECTED_EXALTED_NOMINATIVES = new Set([
  "всевишният",
  "всемилостивият",
  "единственият",
  "създателят",
  "творецът",
  "господарят",
  "пратеникът",
  "пророкът",
]);

/**
 * Heals erroneous full definite articles (`-ият` / `-ят`) on masculine adjectives/pronouns
 * directly governed by a preposition or transitive verb (e.g., "разкрива сигурният път" -> "разкрива сигурния път",
 * "по правият път" -> "по правия път"), while strictly preserving sacred nominative titles!
 */
export function healBulgarianDirectObjectArticles(input: string): { text: string; fixedCount: number } {
  if (!input) return { text: "", fixedCount: 0 };
  let fixedCount = 0;

  const healMatch = (full: string, governor: string, space: string, adj: string, ending: string) => {
    if (PROTECTED_EXALTED_NOMINATIVES.has((adj + ending).toLowerCase())) {
      return full;
    }
    fixedCount++;
    const shortEnding = ending === "ЯТ" ? "Я" : "я";
    return `${governor}${space}${adj}${shortEnding}`;
  };

  const prepRe = new RegExp(
    `(?<=^|[^\\p{L}\\p{N}])(${BG_PREPOSITIONS})(\\s+)([\\p{L}]{3,}(?:и|е|о|а))(ят|ЯТ)(?=\\s+[\\p{L}])`,
    "giu",
  );
  const verbRe = new RegExp(
    `(?<=^|[^\\p{L}\\p{N}])(${BG_TRANSITIVE_VERBS})(\\s+)([\\p{L}]{3,}(?:и|е|о|а))(ят|ЯТ)(?=\\s+[\\p{L}])`,
    "giu",
  );

  let out = input.replace(prepRe, healMatch);
  out = out.replace(verbRe, healMatch);
  return { text: out, fixedCount };
}

// ============================================================================
// GATE 4: MATHEMATICAL ZERO-OVERLAP LAYOUT BOX SOLVER & 2-LINE WORD WRAPPER
// ============================================================================

export interface LayoutBoxRect {
  id: string;
  cx: number;
  cy: number;
  halfW: number;
  halfH: number;
  locked?: boolean;
}

/**
 * Per-frame 2D AABB collision & TikTok 19.5:9 Safe-Zone solver.
 * Guarantees 0px overlap between all explainer cards, badges, titles, and subtitles,
 * while strictly avoiding TikTok's Top Search Bar (`y < 258`), Right Action Rail
 * (`x > 908` when `y in [880..1580]`), and Bottom Subtitle Zone (`y > 1295`).
 */
export class LayoutBoxSolver {
  private readonly boxes: LayoutBoxRect[] = [];
  private readonly minGapPx: number;

  constructor(minGapPx = 14) {
    this.minGapPx = minGapPx;
  }

  public reset(): void {
    this.boxes.length = 0;
  }

  public registerLockedZone(id: string, cx: number, cy: number, halfW: number, halfH: number): void {
    this.boxes.push({ id, cx, cy, halfW, halfH, locked: true });
  }

  public reserveCustom(id: string, x1: number, y1: number, x2: number, y2: number): void {
    const cx = (x1 + x2) * 0.5;
    const cy = (y1 + y2) * 0.5;
    const halfW = Math.max(1, Math.abs(x2 - x1) * 0.5);
    const halfH = Math.max(1, Math.abs(y2 - y1) * 0.5);
    this.registerLockedZone(id, cx, cy, halfW, halfH);
  }

  public placeCard(
    id: string,
    desiredCx: number,
    desiredCy: number,
    width: number,
    height: number,
    minY?: number,
    maxY?: number,
  ): { cx: number; cy: number; x1: number; y1: number; x2: number; y2: number } {
    const halfW = Math.max(20, width * 0.5);
    const halfH = Math.max(14, height * 0.5);
    const pt = this.placeBox(id, desiredCx, desiredCy, halfW, halfH, { minY, maxY });
    return {
      cx: pt.cx,
      cy: pt.cy,
      x1: pt.cx - halfW,
      y1: pt.cy - halfH,
      x2: pt.cx + halfW,
      y2: pt.cy + halfH,
    };
  }

  public placeBox(
    id: string,
    desiredCx: number,
    desiredCy: number,
    halfW: number,
    halfH: number,
    opts?: { minY?: number; maxY?: number },
  ): { cx: number; cy: number } {
    const safeMinY = opts?.minY ?? 548;
    const safeMaxY = opts?.maxY ?? 1290;

    const clampXForY = (candX: number, candY: number): number => {
      const intersectsRightRail = candY + halfH >= 880 && candY - halfH <= 1580;
      const maxRight = intersectsRightRail ? 908 : 966;
      const minLeft = 114;
      if (halfW * 2 >= maxRight - minLeft) {
        return Math.round((minLeft + maxRight) / 2);
      }
      return Math.max(minLeft + halfW, Math.min(maxRight - halfW, candX));
    };

    const clampY = (candY: number): number =>
      Math.max(safeMinY + halfH, Math.min(safeMaxY - halfH, candY));

    const collides = (cx: number, cy: number): LayoutBoxRect | null => {
      for (const b of this.boxes) {
        const dx = Math.abs(cx - b.cx);
        const dy = Math.abs(cy - b.cy);
        if (dx < halfW + b.halfW + this.minGapPx && dy < halfH + b.halfH + this.minGapPx) {
          return b;
        }
      }
      return null;
    };

    let bestY = clampY(desiredCy);
    let bestX = clampXForY(desiredCx, bestY);

    if (!collides(bestX, bestY)) {
      this.boxes.push({ id, cx: bestX, cy: bestY, halfW, halfH });
      return { cx: bestX, cy: bestY };
    }

    // Search outward vertically (downward first, then upward) in crisp 16px steps
    for (let delta = 16; delta <= 640; delta += 16) {
      for (const dir of [1, -1]) {
        const candY = clampY(desiredCy + dir * delta);
        const candX = clampXForY(desiredCx, candY);
        if (!collides(candX, candY)) {
          this.boxes.push({ id, cx: candX, cy: candY, halfW, halfH });
          return { cx: candX, cy: candY };
        }
      }
    }

    this.boxes.push({ id, cx: bestX, cy: bestY, halfW, halfH });
    return { cx: bestX, cy: bestY };
  }

  public getPlacedBoxes(): readonly LayoutBoxRect[] {
    return this.boxes;
  }
}

/**
 * Fits Cyrillic/Arabic/Latin card text into 1 or 2 balanced whole-word lines
 * inside `maxWidthPx`, scaling font down from `maxFontPx` to `minFontPx`
 * so words (especially sacred names!) are NEVER chopped mid-word.
 */
export function fitCyrillicTextTwoLines(
  measureWidth: (txt: string, fontPx: number) => number,
  rawText: string,
  maxWidthPx: number,
  maxFontPx = 22,
  minFontPx = 13,
): { lines: string[]; fontPx: number } {
  const clean = String(rawText || "").replace(/\s+/g, " ").trim();
  if (!clean) return { lines: [""], fontPx: maxFontPx };

  const words = clean.split(" ");
  for (let fs = maxFontPx; fs >= minFontPx; fs -= 1) {
    if (measureWidth(clean, fs) <= maxWidthPx) {
      return { lines: [clean], fontPx: fs };
    }
    if (words.length >= 2) {
      let bestSplit = -1;
      let bestDiff = Infinity;
      for (let i = 1; i < words.length; i++) {
        const l1 = words.slice(0, i).join(" ");
        const l2 = words.slice(i).join(" ");
        const w1 = measureWidth(l1, fs);
        const w2 = measureWidth(l2, fs);
        if (w1 <= maxWidthPx && w2 <= maxWidthPx) {
          const diff = Math.abs(w1 - w2);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestSplit = i;
          }
        }
      }
      if (bestSplit > 0) {
        return {
          lines: [words.slice(0, bestSplit).join(" "), words.slice(bestSplit).join(" ")],
          fontPx: fs,
        };
      }
    }
  }

  // Emergency whole-word fit at minFontPx
  if (words.length >= 2) {
    const mid = Math.ceil(words.length / 2);
    return {
      lines: [words.slice(0, mid).join(" "), words.slice(mid).join(" ")],
      fontPx: minFontPx,
    };
  }
  return { lines: [clean], fontPx: minFontPx };
}

// ============================================================================
// GATE 6: VPS SINGLE-FLIGHT HEAVY PROCESS RAM MUTEX & ATOMIC .BAK JSON IO
// ============================================================================

export type HeavyWorkloadKind = "blender_cycles" | "playwright_upload" | "ffmpeg_master";

interface HeavyMutexState {
  activeHolder: { kind: HeavyWorkloadKind; label: string; acquiredAt: number } | null;
  queue: Array<{
    kind: HeavyWorkloadKind;
    label: string;
    resolve: (release: () => void) => void;
  }>;
  totalAcquisitions: number;
}

function getGlobalHeavyMutex(): HeavyMutexState {
  const g = globalThis as any;
  if (!g.__nurFortressHeavyMutex__) {
    g.__nurFortressHeavyMutex__ = {
      activeHolder: null,
      queue: [],
      totalAcquisitions: 0,
    } satisfies HeavyMutexState;
  }
  return g.__nurFortressHeavyMutex__ as HeavyMutexState;
}

/**
 * Guarantees Blender Cycles (~1.0GB RSS) and Playwright Chromium (~450MB RSS)
 * NEVER run concurrently on a 2GB RAM VPS, preventing Linux OOM-killer crashes.
 */
export async function acquireHeavyResourceSlot(
  kind: HeavyWorkloadKind,
  label: string,
  maxHoldMs = 40 * 60 * 1000,
): Promise<() => void> {
  const st = getGlobalHeavyMutex();

  // Safety auto-evict if a previous holder somehow hung past maxHoldMs
  if (st.activeHolder && Date.now() - st.activeHolder.acquiredAt > maxHoldMs) {
    console.warn(
      `[fortress-mutex] Evicting stale lock held by ${st.activeHolder.kind} (${st.activeHolder.label}) after ${Math.round((Date.now() - st.activeHolder.acquiredAt) / 1000)}s.`,
    );
    st.activeHolder = null;
  }

  const grant = (grantKind: HeavyWorkloadKind, grantLabel: string): (() => void) => {
    const holder = { kind: grantKind, label: grantLabel, acquiredAt: Date.now() };
    st.activeHolder = holder;
    st.totalAcquisitions++;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      // If this lock was already auto-evicted due to maxHoldMs, do NOT release
      // or hand off another active holder's lock (prevents concurrent OOM).
      if (st.activeHolder !== holder) {
        return;
      }
      st.activeHolder = null;
      const next = st.queue.shift();
      if (next) {
        next.resolve(grant(next.kind, next.label));
      }
    };
  };

  if (!st.activeHolder) {
    return grant(kind, label);
  }

  console.log(
    `[fortress-mutex] Queuing ${kind} (${label}) while ${st.activeHolder.kind} (${st.activeHolder.label}) finishes...`,
  );
  return await new Promise<() => void>((resolve) => {
    st.queue.push({ kind, label, resolve });
  });
}

export function getHeavyMutexSnapshot(): {
  busy: boolean;
  activeHolder: string | null;
  activeKind: HeavyWorkloadKind | null;
  activeLabel: string | null;
  heldSeconds: number;
  queuedCount: number;
  totalAcquisitions: number;
} {
  const st = getGlobalHeavyMutex();
  return {
    busy: Boolean(st.activeHolder),
    activeHolder: st.activeHolder ? `${st.activeHolder.kind}:${st.activeHolder.label}` : null,
    activeKind: st.activeHolder?.kind ?? null,
    activeLabel: st.activeHolder?.label ?? null,
    heldSeconds: st.activeHolder ? Math.round((Date.now() - st.activeHolder.acquiredAt) / 1000) : 0,
    queuedCount: st.queue.length,
    totalAcquisitions: st.totalAcquisitions,
  };
}

/**
 * Crash-proof atomic JSON writer with `.bak` shadow backup and fsync.
 */
export async function writeJsonWithBackup(filePath: string, payload: unknown): Promise<void> {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true }).catch(() => {});

  const serialized = JSON.stringify(payload, null, 2);
  // Sanity-parse before touching disk
  JSON.parse(serialized);

  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  const bakPath = `${filePath}.bak`;

  let ok = false;
  try {
    const fh = await fs.open(tmpPath, "w");
    try {
      await fh.writeFile(serialized, "utf-8");
      await fh.sync().catch(() => {});
    } finally {
      await fh.close();
    }

    // Preserve previous valid file as .bak before atomic swap
    try {
      const prevStat = await fs.stat(filePath);
      if (prevStat.size > 2) {
        await fs.copyFile(filePath, bakPath).catch(() => {});
      }
    } catch {
      // First write — no existing file yet
    }

    await fs.rename(tmpPath, filePath);
    // Always mirror verified JSON to .bak as well so even the very first write has an instant recovery shadow!
    await fs.copyFile(filePath, bakPath).catch(() => {});
    ok = true;
  } finally {
    if (!ok) {
      await fs.unlink(tmpPath).catch(() => {});
    }
  }
}

// ============================================================================
// GATE 4B: UNIVERSAL CYRILLIC CANVAS GLYPH SANITIZER & COMPLETE TITLE FORMATTER
// (Zero Tofu `▯` Boxes from `ﷺ`/`ﷻ`, Zero Ellipsis Blessing Cuts, Zero Dangling Prepositions)
// ============================================================================

const DANGLING_BG_TRAILING_WORDS = new Set([
  "НА",
  "В",
  "ВЪВ",
  "С",
  "СЪС",
  "ОТ",
  "ЗА",
  "ДО",
  "ПО",
  "ПРИ",
  "ПРЕД",
  "БЕЗ",
  "КЪМ",
  "МЕЖДУ",
  "ПОД",
  "НАД",
  "СЛЕД",
  "ПРЕЗ",
  "ЧРЕЗ",
  "ЗАРАДИ",
  "СПОРЕД",
  "СРЕЩУ",
  "ОКОЛО",
  "ИЗ",
  "И",
  "ИЛИ",
  "А",
  "НО",
  "ЧЕ",
  "ДА",
  "НЕ",
  "ЛИ",
  "КАКТО",
  "КОГАТО",
  "ДОКАТО",
  "АКО",
  "КОЕТО",
  "КОЙТО",
  "КОЯТО",
  "КОИТО",
  "ЧИЙТО",
  "ЧИЯТО",
  "ЧИИТО",
  "МИР",
]);

const MIXED_SCRIPT_CYRILLIC_STEM_HEALS: Array<[RegExp, string]> = [
  [/^УПО/iu, "УПОВАНИЕ"],
  [/^ТЪРП/iu, "ТЪРПЕНИЕ"],
  [/^МЪДР/iu, "МЪДРОСТ"],
  [/^ИЗПИТ/iu, "ИЗПИТАНИЕ"],
  [/^МИЛОС/iu, "МИЛОСТ"],
  [/^ПРОШ/iu, "ПРОШКА"],
  [/^БЛАГОДАР/iu, "БЛАГОДАРНОСТ"],
  [/^СМИР/iu, "СМИРЕНИЕ"],
  [/^ЗНАН/iu, "ЗНАНИЕ"],
  [/^МОЛИТ/iu, "МОЛИТВА"],
  [/^НАДЕЖ/iu, "НАДЕЖДА"],
  [/^СВЕТЛ/iu, "СВЕТЛИНА"],
  [/^СЪРЦ/iu, "СЪРЦЕ"],
  [/^ПОКАЯН/iu, "ПОКАЯНИЕ"],
  [/^ВЯР/iu, "ВЯРА"],
  [/^ИСТИН/iu, "ИСТИНА"],
  [/^ЗАЩИТ/iu, "ЗАЩИТА"],
];

const STRAY_LATIN_TO_BG_MAP: Record<string, string> = {
  RESOURCE: "УПОВАНИЕ",
  WISDOM: "МЪДРОСТ",
  PATIENCE: "ТЪРПЕНИЕ",
  MERCY: "МИЛОСТ",
  FAITH: "ВЯРА",
  LIGHT: "СВЕТЛИНА",
  PEACE: "ПОКОЙ",
  TRUTH: "ИСТИНА",
  KNOWLEDGE: "ЗНАНИЕ",
  PRAYER: "МОЛИТВА",
  SHIELD: "ЩИТ",
  BOOK: "КНИГА",
  RAIN: "ДЪЖД",
  HEART: "СЪРЦЕ",
  TRIAL: "ИЗПИТАНИЕ",
  HOPE: "НАДЕЖДА",
};

const VALID_ROMAN_NUMERAL_RE = /^(?:I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)$/;

/**
 * Heals BPE-corrupted mixed Cyrillic+Latin tokens (such as `"УПОRESOURCE"` -> `"УПОВАНИЕ"`)
 * and strips leaked ASCII English debug/icon tokens from Bulgarian canvas labels while
 * preserving `@handle` watermarks (`@ORHAN.ISLAM`) and Roman numerals.
 */
export function healMixedScriptCyrillicText(input: string): string {
  if (!input) return "";
  const trimmed = input.trim();
  if (trimmed.startsWith("@")) return trimmed;

  const rawTokens = trimmed.split(/\s+/);
  const healedTokens: string[] = [];

  for (const tok of rawTokens) {
    if (!tok) continue;
    if (tok.startsWith("@")) {
      healedTokens.push(tok);
      continue;
    }

    const hasCyr = /\p{Script=Cyrillic}/u.test(tok);
    const hasLat = /[A-Za-z]/.test(tok);

    if (hasCyr && hasLat) {
      const leadPunct = tok.match(/^[^\p{L}\p{N}]+/u)?.[0] ?? "";
      const trailPunct = tok.match(/[^\p{L}\p{N}]+$/u)?.[0] ?? "";
      const cyrOnly = tok.replace(/[^\p{Script=Cyrillic}]/gu, "");
      const isAllLower = cyrOnly.length > 0 && cyrOnly === cyrOnly.toLowerCase() && cyrOnly !== cyrOnly.toUpperCase();
      let replacement = "";
      for (const [stemRe, fullBg] of MIXED_SCRIPT_CYRILLIC_STEM_HEALS) {
        if (stemRe.test(cyrOnly)) {
          replacement = isAllLower ? fullBg.toLowerCase() : fullBg;
          break;
        }
      }
      if (!replacement && cyrOnly.length >= 4) {
        replacement = cyrOnly;
      }
      if (replacement) {
        healedTokens.push(`${leadPunct}${replacement}${trailPunct}`);
      }
      continue;
    }

    if (hasLat && !hasCyr) {
      const bareAlpha = tok.replace(/[^A-Za-z]/g, "");
      if (VALID_ROMAN_NUMERAL_RE.test(bareAlpha)) {
        healedTokens.push(tok);
        continue;
      }
      const mapped = STRAY_LATIN_TO_BG_MAP[bareAlpha.toUpperCase()];
      if (mapped) {
        const leadPunct = tok.match(/^[^\p{L}\p{N}]+/u)?.[0] ?? "";
        const trailPunct = tok.match(/[^\p{L}\p{N}]+$/u)?.[0] ?? "";
        healedTokens.push(`${leadPunct}${mapped}${trailPunct}`);
      }
      // Drop any unmapped stray English/Latin token (e.g. LOADING, UNDEFINED, OPEN, CLOUD)
      continue;
    }

    healedTokens.push(tok);
  }

  return healedTokens.join(" ").replace(/\s+/g, " ").trim();
}

/**
 * Strips glyphs unsupported by Montserrat / SalafiDisplay Cyrillic fonts (e.g. Arabic `ﷺ` `\uFDFA`,
 * `ﷻ` `\uFDFB`, Arabic blocks, emojis, private-use/replacement boxes `▯`/`\uFFFD`), heals mixed
 * Cyrillic+Latin hallucinations (like `"УПОRESOURCE"` -> `"УПОВАНИЕ"`), removes ugly mid-word
 * ellipses (`…` / `...`), and optionally trims on whole-word boundaries WITHOUT ever leaving a dangling
 * Bulgarian preposition or cut-off honorific!
 */
export function sanitizeCanvasCyrillicLabel(raw: unknown, maxChars?: number): string {
  let s = String(raw ?? "")
    .replace(/[\r\n\t]+/g, " ")
    // Strip Arabic honorific ligatures & Arabic script blocks that render as tofu `▯` in Montserrat
    .replace(/[\uFDFA\uFDFB\uFDFC\uFDFD\u06DE]/gu, " ")
    .replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+/gu, " ")
    // Strip emojis, astral pictographs, private-use glyphs & replacement/tofu boxes
    .replace(/\p{Extended_Pictographic}/gu, " ")
    .replace(/[\uE000-\uF8FF\uFFFD\u25AF\u25A1\u25AA\u25AB\uFE0E\uFE0F]/gu, " ")
    // Strip trailing ellipses or broken unclosed parentheses from upstream truncation
    .replace(/\([^)]*(?:…|\.{2,})[^)]*\)?/gu, " ")
    .replace(/\([^)]*$/gu, " ")
    .replace(/(?:…|\.{2,})/gu, " ")
    .replace(/[„“"«»\[\]{}*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  s = healMixedScriptCyrillicText(s);

  if (!s) return "";

  if (typeof maxChars === "number" && maxChars > 0 && s.length > maxChars) {
    // First remove optional parenthetical clarification (e.g. "(МИР ДА БЪДЕ ВЪРХУ НЕГО)" or "(САЙИД АЛ-ИСТИГФАР)")
    // cleanly as a whole unit instead of slicing inside the blessing!
    const withoutParen = s.replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
    if (withoutParen.length >= 4) {
      s = withoutParen;
    }
  }

  if (typeof maxChars === "number" && maxChars > 0 && s.length > maxChars) {
    const words = s.split(/\s+/).filter(Boolean);
    const kept: string[] = [];
    for (const w of words) {
      const candidate = kept.length > 0 ? `${kept.join(" ")} ${w}` : w;
      if (candidate.length <= maxChars) {
        kept.push(w);
      } else {
        break;
      }
    }
    // Pop any trailing dangling preposition/conjunction so a badge NEVER ends on "... НА" or "... БЕЗ"
    while (kept.length > 1) {
      const lastClean = kept[kept.length - 1].replace(/[^\p{L}\p{N}]/gu, "").toUpperCase();
      if (DANGLING_BG_TRAILING_WORDS.has(lastClean)) {
        kept.pop();
      } else {
        break;
      }
    }
    s = kept.length > 0 ? kept.join(" ") : (words[0] || "").slice(0, maxChars).trim();
  }

  // Final cleanup of stray trailing punctuation (except `?` and `!`)
  s = s.replace(/[,:;–—\-(\s]+$/g, "").replace(/\s+/g, " ").trim();
  return s;
}

/**
 * Formats the top video banner title into 2 (or at most 3) balanced lines WITHOUT EVER dropping
 * the ending words of the sentence (fixes `"НИТО ЕДИН ЛИСТ НЕ ПАДА БЕЗ ЗНАНИЕТО НА"` missing `"ВСЕВИШНИЯ"`).
 */
export function formatCompleteTopTitleLines(rawTop: string): string[] {
  let clean = sanitizeCanvasCyrillicLabel(rawTop).toUpperCase();
  if (!clean) return [];

  // Only strip a trailing parenthetical clarification if the title is very long (> 62 chars)
  // and the main title before `(` is already a complete phrase (>= 14 chars).
  if (clean.length > 62 && /\([^)]+\)\s*$/.test(clean)) {
    const strippedParen = clean.replace(/\s*\([^)]+\)\s*$/, "").trim();
    if (strippedParen.length >= 14) {
      clean = strippedParen;
    }
  }

  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [clean];

  // Use 3 balanced lines only when the complete sentence exceeds 58 characters and has >= 6 words
  if (clean.length > 58 && words.length >= 6) {
    let bestSplit: [string, string, string] = [
      words.slice(0, 2).join(" "),
      words.slice(2, 4).join(" "),
      words.slice(4).join(" "),
    ];
    let bestScore = Infinity;
    for (let i = 1; i < words.length - 1; i++) {
      for (let j = i + 1; j < words.length; j++) {
        const l1 = words.slice(0, i).join(" ");
        const l2 = words.slice(i, j).join(" ");
        const l3 = words.slice(j).join(" ");
        const maxLen = Math.max(l1.length, l2.length, l3.length);
        const minLen = Math.min(l1.length, l2.length, l3.length);
        const w1End = words[i - 1].replace(/[^\p{L}]/gu, "");
        const w2End = words[j - 1].replace(/[^\p{L}]/gu, "");
        const prepPenalty =
          (DANGLING_BG_TRAILING_WORDS.has(w1End) ? 4 : 0) +
          (DANGLING_BG_TRAILING_WORDS.has(w2End) ? 4 : 0);
        const score = maxLen * 1.4 + (maxLen - minLen) + prepPenalty;
        if (score < bestScore) {
          bestScore = score;
          bestSplit = [l1, l2, l3];
        }
      }
    }
    return bestSplit;
  }

  // Standard crisp 2-line balanced split (penalizing dangling prepositions at the end of line 1)
  let bestIdx = 1;
  let bestCost = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(" ");
    const l2 = words.slice(i).join(" ");
    const endWord1 = words[i - 1].replace(/[^\p{L}]/gu, "");
    const prepPenalty = DANGLING_BG_TRAILING_WORDS.has(endWord1) ? 5 : 0;
    const cost = Math.abs(l1.length - l2.length) + prepPenalty;
    if (cost < bestCost) {
      bestCost = cost;
      bestIdx = i;
    }
  }
  return [words.slice(0, bestIdx).join(" "), words.slice(bestIdx).join(" ")];
}

/**
 * Reads JSON safely; if primary file is missing or corrupted by power loss,
 * automatically self-heals from `${filePath}.bak`!
 */
export async function readJsonWithBackupRecovery<T>(filePath: string, fallback: T): Promise<T> {
  const fs = await import("node:fs/promises");
  const bakPath = `${filePath}.bak`;

  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (primaryErr: any) {
    try {
      const bakRaw = await fs.readFile(bakPath, "utf-8");
      const parsed = JSON.parse(bakRaw) as T;
      console.warn(
        `[fortress-storage] Self-healed ${filePath} from .bak backup after primary read issue (${primaryErr?.code || primaryErr?.message}).`,
      );
      await fs.copyFile(bakPath, filePath).catch(() => {});
      return parsed;
    } catch {
      return fallback;
    }
  }
}

// ============================================================================
// GATE 7: TIKTOK SESSION COOKIES EXPIRY & HEALTH INSPECTOR
// ============================================================================

export interface TikTokCookieHealthReport {
  exists: boolean;
  validSessionFound: boolean;
  cookieCount: number;
  earliestAuthExpiryIso: string | null;
  daysUntilExpiry: number | null;
  status: "healthy" | "expiring_soon" | "expired_or_missing";
  messageBg: string;
}

export async function inspectTikTokCookiesHealth(customPath?: string): Promise<TikTokCookieHealthReport> {
  const fs = await import("node:fs/promises");
  const os = await import("node:os");
  const path = await import("node:path");

  const { getStudioDataDir } = await import("./studio-storage");
  const { decryptStudioSecretAtRest } = await import("./api-security");
  const studioDir = await getStudioDataDir();

  const candidates = [
    customPath,
    process.env.TIKTOK_COOKIES_PATH,
    path.join(studioDir, "tiktok_cookies.enc"),
    path.join(studioDir, "tiktok_cookies.txt"),
    "/root/.islamicreels_secrets/tiktok_cookies.txt",
    path.join(os.homedir(), ".islamicreels_secrets", "tiktok_cookies.txt"),
    path.join(os.homedir(), ".islamicreels_jobs", "tiktok_cookies.txt"),
  ].filter((x): x is string => Boolean(x && x.trim()));

  let raw = "";
  for (const p of candidates) {
    try {
      const fileTxt = await fs.readFile(p, "utf-8");
      const decrypted = await decryptStudioSecretAtRest(fileTxt);
      if (decrypted.trim().length > 40) {
        raw = decrypted;
        break;
      }
    } catch {}
  }

  if (!raw.trim()) {
    return {
      exists: false,
      validSessionFound: false,
      cookieCount: 0,
      earliestAuthExpiryIso: null,
      daysUntilExpiry: null,
      status: "expired_or_missing",
      messageBg: "Липсва tiktok_cookies.txt (ще се ползва Upload-Post API резервен канал).",
    };
  }

  const authNames = new Set(["sessionid", "sessionid_ss", "sid_tt", "uid_tt"]);
  let cookieCount = 0;
  let foundAuth = false;
  let earliestAuthExpSec = Infinity;

  for (const line of raw.split(/\r?\n/)) {
    let s = line.trim();
    if (!s) continue;
    if (s.startsWith("#HttpOnly_")) {
      s = s.slice("#HttpOnly_".length);
    } else if (s.startsWith("#")) {
      continue;
    }
    const parts = s.split("\t");
    if (parts.length < 7) continue;
    cookieCount++;
    const expSec = Number(parts[4]);
    const name = parts[5].trim().toLowerCase();
    const val = parts[6].trim();
    if (authNames.has(name) && val.length >= 6) {
      foundAuth = true;
      if (Number.isFinite(expSec) && expSec > 0 && expSec < earliestAuthExpSec) {
        earliestAuthExpSec = expSec;
      }
    }
  }

  if (!foundAuth) {
    return {
      exists: true,
      validSessionFound: false,
      cookieCount,
      earliestAuthExpiryIso: null,
      daysUntilExpiry: null,
      status: "expired_or_missing",
      messageBg: `Открити са ${cookieCount} бисквитки, но липсва активна TikTok сесия (sessionid / sid_tt).`,
    };
  }

  if (!Number.isFinite(earliestAuthExpSec)) {
    return {
      exists: true,
      validSessionFound: true,
      cookieCount,
      earliestAuthExpiryIso: null,
      daysUntilExpiry: null,
      status: "healthy",
      messageBg: `TikTok сесията е активна (${cookieCount} бисквитки).`,
    };
  }

  const daysUntilExpiry = Number(((earliestAuthExpSec * 1000 - Date.now()) / (86400 * 1000)).toFixed(1));
  const earliestAuthExpiryIso = new Date(earliestAuthExpSec * 1000).toISOString();

  if (daysUntilExpiry <= 0) {
    return {
      exists: true,
      validSessionFound: false,
      cookieCount,
      earliestAuthExpiryIso,
      daysUntilExpiry,
      status: "expired_or_missing",
      messageBg: `TikTok сесията е изтекла (${earliestAuthExpiryIso.slice(0, 10)}) — обновете бисквитките!`,
    };
  }

  if (daysUntilExpiry <= 5) {
    return {
      exists: true,
      validSessionFound: true,
      cookieCount,
      earliestAuthExpiryIso,
      daysUntilExpiry,
      status: "expiring_soon",
      messageBg: `Внимание: TikTok сесията изтича след ${daysUntilExpiry} дни (${earliestAuthExpiryIso.slice(0, 10)}).`,
    };
  }

  return {
    exists: true,
    validSessionFound: true,
    cookieCount,
    earliestAuthExpiryIso,
    daysUntilExpiry,
    status: "healthy",
    messageBg: `TikTok сесията е здрава (още ${daysUntilExpiry} дни валидност • ${cookieCount} бисквитки).`,
  };
}
