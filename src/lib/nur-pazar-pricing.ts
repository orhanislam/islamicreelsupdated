/**
 * НУР ПАЗАР — ЕДИНЕН ИЗТОЧНИК НА ИСТИНАТА ЗА ЦЕНИТЕ В РЕКЛАМИТЕ
 *
 * Проблемът, който решава: рекламите (видео, глас, описание, закачен коментар) имаха
 * твърдо зашити стари цени (10 € / 15 €), докато реалният магазин nurpazar.com вече продава
 * на 9 € (от 10 €) и 14 € (от 15 €) + −2 € за всеки следващ продукт в количката.
 *
 * Как работи:
 *   1. При всеки рендер чете РЕАЛНИТЕ цени директно от живия сайт (nurpazar.com/app.js →
 *      DEFAULT_PRODUCTS + PRODUCT_DISCOUNT_EUR + EXTRA_ITEM_CART_DISCOUNT_EUR) и, ако е достъпен,
 *      прилага промените от админ панела (`/api/catalog` → productOverrides) по същата логика
 *      като сайта.
 *   2. Ако сайтът е недостъпен → използва последните потвърдени цени (NUR_PAZAR_STATIC_PRICING).
 *   3. `auditNurPazarAdPrices()` открива ВСЯКА сума в текст (цифри или думи: „девет евро“,
 *      „17.60 лв.“) и отхвърля всяка цена, която не съвпада с реалната.
 */

import { integerToBulgarianWords } from "./bulgarian-numbers";

export const BGN_PER_EUR = 1.95583;

export type NurPazarProductType = "perfume" | "rug";

export interface NurPazarPricePoint {
  priceEur: number;
  oldPriceEur: number;
}

export interface NurPazarPricedProduct extends NurPazarPricePoint {
  id: string;
  type: NurPazarProductType;
  hidden?: boolean;
}

export interface NurPazarPricingSnapshot {
  source: "live_site" | "live_site+admin_overrides" | "static_fallback";
  fetchedAtIso: string;
  /** Промо намаление на всеки продукт (стара цена − нова цена). */
  productDiscountEur: number;
  /** Автоматична отстъпка за всеки следващ (2-ри, 3-ти…) продукт в количката. */
  extraItemDiscountEur: number;
  /** Типова цена по категория (най-често срещаната сред видимите продукти). */
  byType: Record<NurPazarProductType, NurPazarPricePoint>;
  byId: Record<string, NurPazarPricedProduct>;
}

export const NUR_PAZAR_SITE_ORIGIN = "https://nurpazar.com";
export const NUR_PAZAR_VAULT_CATALOG_URL =
  "https://raw.githubusercontent.com/orhanislam/nur-parfums-bg/orders-vault/encrypted_vault.json";
export const NUR_PAZAR_NTFY_CATALOG_URL =
  "https://ntfy.sh/nur_butik_cat_pub_4f8a2d1c9e73b605a128/json?poll=1&since=12h";

const PERFUME_IDS = [
  "al-rehab-choco-musk",
  "al-rehab-musk-al-madinah",
  "al-rehab-white-musk",
  "al-rehab-zahrat-hawaii",
  "al-rehab-diala",
  "al-rehab-strovolos",
  "al-rehab-diwan",
  "al-rehab-blue",
] as const;

function buildStaticSnapshot(): NurPazarPricingSnapshot {
  const perfume: NurPazarPricePoint = { priceEur: 9, oldPriceEur: 10 };
  const rug: NurPazarPricePoint = { priceEur: 14, oldPriceEur: 15 };
  const byId: Record<string, NurPazarPricedProduct> = {};
  for (const id of PERFUME_IDS) byId[id] = { id, type: "perfume", ...perfume };
  byId["rug-cream-copper-gold"] = { id: "rug-cream-copper-gold", type: "rug", ...rug };
  return {
    source: "static_fallback",
    fetchedAtIso: "2026-12-14T07:45:45Z",
    productDiscountEur: 1,
    extraItemDiscountEur: 2,
    byType: { perfume, rug },
    byId,
  };
}

/**
 * Последните потвърдени цени от nurpazar.com (commit eb70190 „−1 EUR catalog discount
 * and −2 EUR per extra cart item promo“). Използват се само ако живият сайт е недостъпен.
 */
export const NUR_PAZAR_STATIC_PRICING: NurPazarPricingSnapshot = buildStaticSnapshot();

// ============================================================================
// Formatting helpers
// ============================================================================

export function round2(n: number): number {
  return Math.round(Number(n) * 100) / 100;
}

/** „9.00 €“ */
export function formatEurFull(eur: number): string {
  return `${round2(eur).toFixed(2)} €`;
}

/** „9 €“ или „8.50 €“ */
export function formatEurShort(eur: number): string {
  const r = round2(eur);
  return Number.isInteger(r) ? `${r} €` : `${r.toFixed(2)} €`;
}

export function eurToBgn(eur: number): number {
  return round2(eur * BGN_PER_EUR);
}

/** „17.60 лв.“ */
export function formatBgnText(eur: number): string {
  return `${eurToBgn(eur).toFixed(2)} лв.`;
}

/** „девет евро“, „четиринадесет евро“, „осем евро и петдесет цента“ */
export function eurToBulgarianWords(eur: number): string {
  const r = round2(eur);
  const whole = Math.floor(r);
  const cents = Math.round((r - whole) * 100);
  const wholeWords = `${integerToBulgarianWords(whole, "neuter")} евро`;
  if (cents === 0) return wholeWords;
  return `${wholeWords} и ${integerToBulgarianWords(cents, "masculine")} цента`;
}

function capitalizeBg(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/**
 * Попълва всички ценови placeholder-и от реалния ценови snapshot на nurpazar.com:
 *   {MUSK_EUR}, {MUSK_OLD_EUR}, {MUSK_WORDS}, {MUSK_WORDS_CAP}, {MUSK_OLD_WORDS}
 *   {RUG_EUR}, {RUG_OLD_EUR}, {RUG_WORDS}, {RUG_WORDS_CAP}, {RUG_OLD_WORDS}
 *   {EXTRA_EUR}, {EXTRA_WORDS}, {EXTRA_WORDS_CAP}
 *   {MUSK_NEXT_EUR}, {MUSK_NEXT_WORDS}, {MUSK_NEXT_WORDS_CAP} (цена на 2-ри/следващ муск с отстъпката)
 */
export function fillNurPazarPricePlaceholders(text: string, snap: NurPazarPricingSnapshot): string {
  const musk = snap.byType.perfume;
  const rug = snap.byType.rug;
  const extra = round2(Math.max(0, snap.extraItemDiscountEur || 0));
  const muskNext = round2(Math.max(0.01, musk.priceEur - extra));
  const muskWords = eurToBulgarianWords(musk.priceEur);
  const rugWords = eurToBulgarianWords(rug.priceEur);
  const extraWords = eurToBulgarianWords(extra);
  const muskNextWords = eurToBulgarianWords(muskNext);
  const map: Record<string, string> = {
    MUSK_EUR: formatEurShort(musk.priceEur),
    MUSK_OLD_EUR: formatEurShort(musk.oldPriceEur),
    MUSK_WORDS: muskWords,
    MUSK_WORDS_CAP: capitalizeBg(muskWords),
    MUSK_OLD_WORDS: eurToBulgarianWords(musk.oldPriceEur),
    RUG_EUR: formatEurShort(rug.priceEur),
    RUG_OLD_EUR: formatEurShort(rug.oldPriceEur),
    RUG_WORDS: rugWords,
    RUG_WORDS_CAP: capitalizeBg(rugWords),
    RUG_OLD_WORDS: eurToBulgarianWords(rug.oldPriceEur),
    EXTRA_EUR: formatEurShort(extra),
    EXTRA_WORDS: extraWords,
    EXTRA_WORDS_CAP: capitalizeBg(extraWords),
    MUSK_NEXT_EUR: formatEurShort(muskNext),
    MUSK_NEXT_WORDS: muskNextWords,
    MUSK_NEXT_WORDS_CAP: capitalizeBg(muskNextWords),
  };
  return String(text).replace(/\{([A-Z_]+)\}/g, (all, key) => map[key] ?? all);
}

// ============================================================================
// Live fetch from nurpazar.com (+ optional admin overrides)
// ============================================================================

async function fetchTextWithTimeout(url: string, timeoutMs: number): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "Cache-Control": "no-cache", "User-Agent": "NurPazarAdEngine/1.0" },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function isSanePrice(n: unknown): n is number {
  return typeof n === "number" && Number.isFinite(n) && n > 0 && n < 1000;
}

/**
 * Парсва DEFAULT_PRODUCTS и константите за отстъпки от сорса на живия сайт (app.js).
 * Експортирано за тестове.
 */
export function parseNurPazarSiteAppJs(js: string): {
  productDiscountEur: number | null;
  extraItemDiscountEur: number | null;
  products: NurPazarPricedProduct[];
} {
  const num = (re: RegExp) => {
    const m = js.match(re);
    return m ? Number(m[1]) : null;
  };
  const productDiscountEur = num(/const\s+PRODUCT_DISCOUNT_EUR\s*=\s*([\d.]+)/);
  const extraItemDiscountEur = num(/const\s+EXTRA_ITEM_CART_DISCOUNT_EUR\s*=\s*([\d.]+)/);

  const products: NurPazarPricedProduct[] = [];
  const idRe = /\bid:\s*"([a-z0-9-]+)",\s*type:\s*"(perfume|rug)"/g;
  const hits: Array<{ id: string; type: NurPazarProductType; idx: number }> = [];
  let m: RegExpExecArray | null;
  while ((m = idRe.exec(js))) {
    hits.push({ id: m[1], type: m[2] as NurPazarProductType, idx: m.index });
  }
  hits.forEach((hit, i) => {
    const block = js.slice(hit.idx, i + 1 < hits.length ? hits[i + 1].idx : hit.idx + 2500);
    const pm = block.match(/\bpriceEur:\s*([\d.]+)/);
    const om = block.match(/\boldPriceEur:\s*([\d.]+)/);
    const priceEur = pm ? Number(pm[1]) : NaN;
    if (!isSanePrice(priceEur)) return;
    const oldRaw = om ? Number(om[1]) : NaN;
    const oldPriceEur = isSanePrice(oldRaw)
      ? oldRaw
      : round2(priceEur + (productDiscountEur ?? 0));
    products.push({ id: hit.id, type: hit.type, priceEur, oldPriceEur });
  });
  return { productDiscountEur, extraItemDiscountEur, products };
}

function modePricePoint(items: NurPazarPricedProduct[]): NurPazarPricePoint | null {
  const visible = items.filter((p) => !p.hidden);
  if (visible.length === 0) return null;
  const counts = new Map<string, { n: number; p: NurPazarPricePoint }>();
  for (const it of visible) {
    const key = `${it.priceEur}|${it.oldPriceEur}`;
    const cur = counts.get(key);
    if (cur) cur.n++;
    else counts.set(key, { n: 1, p: { priceEur: it.priceEur, oldPriceEur: it.oldPriceEur } });
  }
  return [...counts.values()].sort((a, b) => b.n - a.n)[0].p;
}

let cachedSnapshot: { at: number; snap: NurPazarPricingSnapshot } | null = null;

/**
 * Взима реалните цени от nurpazar.com. Никога не хвърля грешка — при проблем връща
 * последните потвърдени статични цени. `NUR_PAZAR_PRICING_OFFLINE=1` изключва мрежата.
 */
export async function fetchNurPazarLivePricing(opts?: {
  timeoutMs?: number;
  force?: boolean;
}): Promise<NurPazarPricingSnapshot> {
  if (process.env.NUR_PAZAR_PRICING_OFFLINE === "1") return NUR_PAZAR_STATIC_PRICING;
  if (!opts?.force && cachedSnapshot && Date.now() - cachedSnapshot.at < 5 * 60_000) {
    return cachedSnapshot.snap;
  }
  const timeoutMs = opts?.timeoutMs ?? 9000;
  try {
    const js = await fetchTextWithTimeout(
      `${NUR_PAZAR_SITE_ORIGIN}/app.js?ts=${Date.now()}`,
      timeoutMs,
    );
    if (!js) return NUR_PAZAR_STATIC_PRICING;
    const parsed = parseNurPazarSiteAppJs(js);
    if (parsed.products.length === 0) return NUR_PAZAR_STATIC_PRICING;

    const productDiscountEur = isSanePrice(parsed.productDiscountEur)
      ? parsed.productDiscountEur
      : 0;
    const extraItemDiscountEur = isSanePrice(parsed.extraItemDiscountEur)
      ? parsed.extraItemDiscountEur
      : 0;

    const byId: Record<string, NurPazarPricedProduct> = {};
    for (const p of parsed.products) byId[p.id] = { ...p };

    // Admin overrides (same merge order as getPublicCatalog() + getAllProducts() in nurpazar.com)
    let usedOverrides = false;
    let bestOverridesUpdatedAt = 0;
    let activeOverrides: Record<string, any> = {};

    const [vaultRaw, ntfyRaw] = await Promise.all([
      fetchTextWithTimeout(`${NUR_PAZAR_VAULT_CATALOG_URL}?t=${Math.floor(Date.now() / 30000)}`, timeoutMs),
      fetchTextWithTimeout(NUR_PAZAR_NTFY_CATALOG_URL, timeoutMs),
    ]);

    if (vaultRaw) {
      try {
        const vault = JSON.parse(vaultRaw);
        const pubCat = vault?.publicCatalog;
        if (pubCat && typeof pubCat.productOverrides === "object") {
          activeOverrides = { ...pubCat.productOverrides };
          bestOverridesUpdatedAt = Number(pubCat.updatedAt || 0);
        }
      } catch {
        /* ignore malformed vault */
      }
    }

    if (ntfyRaw) {
      for (const line of ntfyRaw.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const outer = JSON.parse(trimmed);
          if (outer?.event && outer.event !== "message") continue;
          const msgStr = typeof outer?.message === "string" ? outer.message : trimmed;
          const upd = JSON.parse(msgStr);
          const updTs = Number(upd?.updatedAt || upd?.ts || 0);
          if (upd?.type === "catalog_snapshot" && upd?.catalog?.productOverrides && updTs >= bestOverridesUpdatedAt) {
            activeOverrides = { ...upd.catalog.productOverrides };
            bestOverridesUpdatedAt = updTs;
          } else if (upd?.type === "catalog_overrides" && upd?.productOverrides && updTs > bestOverridesUpdatedAt) {
            activeOverrides = { ...upd.productOverrides };
            bestOverridesUpdatedAt = updTs;
          }
        } catch {
          /* skip non-JSON line */
        }
      }
    }

    for (const [id, ov] of Object.entries(activeOverrides)) {
      const base = byId[id];
      if (!base || !ov || typeof ov !== "object") continue;
      if (ov.hidden) {
        base.hidden = true;
        usedOverrides = true;
      }
      if (isSanePrice(Number(ov.priceEur))) {
        base.priceEur = Number(ov.priceEur);
        base.oldPriceEur = isSanePrice(Number(ov.oldPriceEur))
          ? Number(ov.oldPriceEur)
          : round2(Number(ov.priceEur) + productDiscountEur);
        usedOverrides = true;
      } else if (isSanePrice(Number(ov.oldPriceEur))) {
        base.oldPriceEur = Number(ov.oldPriceEur);
        usedOverrides = true;
      }
    }

    const all = Object.values(byId);
    const perfume = modePricePoint(all.filter((p) => p.type === "perfume"));
    const rug = modePricePoint(all.filter((p) => p.type === "rug"));
    const snap: NurPazarPricingSnapshot = {
      source: usedOverrides ? "live_site+admin_overrides" : "live_site",
      fetchedAtIso: new Date().toISOString(),
      productDiscountEur,
      extraItemDiscountEur,
      byType: {
        perfume: perfume ?? NUR_PAZAR_STATIC_PRICING.byType.perfume,
        rug: rug ?? NUR_PAZAR_STATIC_PRICING.byType.rug,
      },
      byId,
    };
    cachedSnapshot = { at: Date.now(), snap };
    return snap;
  } catch {
    return NUR_PAZAR_STATIC_PRICING;
  }
}

/** Цена за конкретен продукт (по id), с резервен вариант по категория. */
export function resolveNurPazarPrice(
  snap: NurPazarPricingSnapshot,
  id: string,
  type: NurPazarProductType,
): NurPazarPricePoint {
  const hit = snap.byId[id];
  if (hit && !hit.hidden) return { priceEur: hit.priceEur, oldPriceEur: hit.oldPriceEur };
  return snap.byType[type];
}

// ============================================================================
// PRICE GUARD — открива всяка сума (цифри и думи) и я сверява с реалните цени
// ============================================================================

const NUMBER_WORDS: Record<string, number> = {
  нула: 0,
  един: 1,
  една: 1,
  едно: 1,
  два: 2,
  две: 2,
  три: 3,
  четири: 4,
  пет: 5,
  шест: 6,
  седем: 7,
  осем: 8,
  девет: 9,
  десет: 10,
  единадесет: 11,
  единайсет: 11,
  дванадесет: 12,
  дванайсет: 12,
  тринадесет: 13,
  тринайсет: 13,
  четиринадесет: 14,
  четиринайсет: 14,
  петнадесет: 15,
  петнайсет: 15,
  шестнадесет: 16,
  шестнайсет: 16,
  седемнадесет: 17,
  седемнайсет: 17,
  осемнадесет: 18,
  осемнайсет: 18,
  деветнадесет: 19,
  деветнайсет: 19,
  двадесет: 20,
  двайсет: 20,
  тридесет: 30,
  трийсет: 30,
  четиридесет: 40,
  четирийсет: 40,
  петдесет: 50,
  шестдесет: 60,
  седемдесет: 70,
  осемдесет: 80,
  деветдесет: 90,
  сто: 100,
  двеста: 200,
  триста: 300,
  четиристотин: 400,
  петстотин: 500,
};

const EUR_WORD_RE = /^(?:евро|eur|€)$/iu;
const BGN_WORD_RE = /^(?:лв|лв\.|лева|лев)$/iu;
const CENT_WORD_RE = /^(?:цента|цент|евроцента|стотинки|стотинка|ст\.?)$/iu;

export interface NurPazarMoneyMention {
  amount: number;
  currency: "EUR" | "BGN";
  raw: string;
  sentenceIdx: number;
}

function tokenize(sentence: string): string[] {
  return sentence
    .replace(/(\d)\s*([€])/g, "$1 $2")
    .replace(/([€])\s*(\d)/g, "$1 $2")
    .replace(/(\d)(?=(?:евро|eur|лв\.?|лева|лев|цента|цент|евроцента|стотинки|стотинка|ст\.?)(?!\p{L}))/giu, "$1 ")
    .replace(/(?<![\p{L}\d])(eur)(?=\d)/giu, "$1 ")
    .replace(/(\d)\s*[-–—]\s*(\d)/g, "$1 $2")
    .replace(/(\d),(\d{1,2})(?!\d)/g, "$1.$2")
    .split(/[\s"„“”«»()\[\]!?;:—–]+/u)
    .map((t) => t.replace(/^[,.\-−+]+|[,.\-]+$/g, ""))
    .filter(Boolean);
}

/** Чете число в думи/цифри назад от позиция `end` (не включително). */
function readNumberBackwards(tokens: string[], end: number): { value: number; start: number } | null {
  let i = end - 1;
  if (i < 0) return null;
  const tok = tokens[i].replace(/\.$/, "");
  if (/^\d+(?:\.\d+)?$/.test(tok)) {
    return { value: Number(tok), start: i };
  }
  let sum = 0;
  let found = false;
  let start = end;
  while (i >= 0) {
    const t = tokens[i].toLowerCase().replace(/[.,]$/, "");
    if (t in NUMBER_WORDS) {
      sum += NUMBER_WORDS[t];
      found = true;
      start = i;
      i--;
      continue;
    }
    if (t === "и" && found && i - 1 >= 0 && tokens[i - 1].toLowerCase().replace(/[.,]$/, "") in NUMBER_WORDS) {
      i--;
      continue;
    }
    break;
  }
  return found ? { value: sum, start } : null;
}

/** Открива всички парични суми в текста (цифри или думи + евро/€/лв./лева). */
export function extractNurPazarMoneyMentions(text: string): NurPazarMoneyMention[] {
  const sentences = String(text || "")
    .split(/(?<=[.!?])(?<!лв\.)(?<!ст\.)(?<!см\.)\s+|\n+/u)
    .map((s) => s.trim())
    .filter(Boolean);
  const out: NurPazarMoneyMention[] = [];
  sentences.forEach((sentence, sentenceIdx) => {
    const tokens = tokenize(sentence);
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i].toLowerCase();
      const isEur = EUR_WORD_RE.test(t);
      const isBgn = BGN_WORD_RE.test(t);
      if (!isEur && !isBgn) continue;
      let num = readNumberBackwards(tokens, i);
      let rawEndExclusive = i + 1;
      // "€ 9" / "€9" / "EUR 9" prefix form
      if (!num && isEur && i + 1 < tokens.length && /^\d+(?:\.\d+)?$/.test(tokens[i + 1])) {
        num = { value: Number(tokens[i + 1]), start: i };
        rawEndExclusive = i + 2;
      }
      if (!num) continue;
      let amount = num.value;
      // "... евро и петдесет цента"
      if (isEur && tokens[i + 1]?.toLowerCase() === "и") {
        let j = i + 2;
        let cents = 0;
        let anyCent = false;
        while (j < tokens.length) {
          const cw = tokens[j].toLowerCase().replace(/[.,]$/, "");
          if (cw in NUMBER_WORDS) {
            cents += NUMBER_WORDS[cw];
            anyCent = true;
            j++;
            continue;
          }
          if (cw === "и" && anyCent) {
            j++;
            continue;
          }
          if (/^\d{1,2}$/.test(cw)) {
            cents += Number(cw);
            anyCent = true;
            j++;
            continue;
          }
          break;
        }
        if (anyCent && j < tokens.length && CENT_WORD_RE.test(tokens[j].toLowerCase())) {
          amount = round2(amount + cents / 100);
          rawEndExclusive = j + 1;
        }
      }
      out.push({
        amount: round2(amount),
        currency: isEur ? "EUR" : "BGN",
        raw: tokens.slice(num.start, rawEndExclusive).join(" "),
        sentenceIdx,
      });
    }
  });
  return out;
}

export interface NurPazarPriceAuditResult {
  valid: boolean;
  violations: string[];
  mentions: NurPazarMoneyMention[];
  /** Сумите за неправилни цени (за бърза диагностика). */
  wrongAmounts: string[];
  /** Категории в кампанията, чиято реална цена НЕ беше спомената. */
  missingTypes: NurPazarProductType[];
}

const near = (a: number, b: number, tol = 0.011) => Math.abs(a - b) <= tol;

/**
 * Проверява, че всяка цена в текста съвпада с реалните цени в nurpazar.com.
 *  - Позволени: текущите цени, отстъпките (−1 € / −2 €), изчислените промо цени за 2-ри продукт
 *    и 2-продуктов комплект (−extraItemDiscountEur), както и левовите им равностойности.
 *  - Старата (зачеркната) цена е позволена САМО в изречение, което съдържа и новата цена
 *    („девет евро вместо десет“), за да не звучи като актуална цена.
 *  - `requireTypes`: за всяка от тези категории текущата цена трябва да се спомене поне веднъж.
 */
export function auditNurPazarAdPrices(
  text: string,
  snap: NurPazarPricingSnapshot,
  opts?: { requireTypes?: NurPazarProductType[] },
): NurPazarPriceAuditResult {
  const mentions = extractNurPazarMoneyMentions(text);
  const violations: string[] = [];
  const wrongAmounts: string[] = [];

  const types: NurPazarProductType[] = ["perfume", "rug"];
  const currentEur = new Set<number>();
  const oldEur = new Set<number>();
  for (const p of Object.values(snap.byId)) {
    if (p.hidden) continue;
    currentEur.add(round2(p.priceEur));
    oldEur.add(round2(p.oldPriceEur));
  }
  for (const t of types) {
    currentEur.add(round2(snap.byType[t].priceEur));
    oldEur.add(round2(snap.byType[t].oldPriceEur));
  }
  const discountEur = new Set<number>(
    [snap.productDiscountEur, snap.extraItemDiscountEur].filter((d) => d > 0).map(round2),
  );
  const derivedPromoEur = new Set<number>();
  const extraDisc = round2(snap.extraItemDiscountEur || 0);
  if (extraDisc > 0) {
    const unitPrices = [...currentEur];
    for (const u of unitPrices) {
      const extraUnit = round2(u - extraDisc);
      if (extraUnit > 0 && ![...oldEur].some((ov) => near(extraUnit, ov))) {
        derivedPromoEur.add(extraUnit);
      }
    }
    const perfP = round2(snap.byType.perfume.priceEur);
    const rugP = round2(snap.byType.rug.priceEur);
    for (const combo of [
      round2(perfP + rugP - extraDisc),
      round2(perfP * 2 - extraDisc),
      round2(rugP * 2 - extraDisc),
    ]) {
      if (combo > 0 && ![...oldEur].some((ov) => near(combo, ov))) {
        derivedPromoEur.add(combo);
      }
    }
  }

  const toEur = (m: NurPazarMoneyMention) => (m.currency === "EUR" ? m.amount : m.amount / BGN_PER_EUR);
  const matchesSet = (m: NurPazarMoneyMention, set: Set<number>) =>
    [...set].some((v) =>
      m.currency === "EUR" ? near(m.amount, v) : near(m.amount, eurToBgn(v), 0.02),
    );

  for (const m of mentions) {
    if (matchesSet(m, currentEur) || matchesSet(m, discountEur) || matchesSet(m, derivedPromoEur)) continue;
    if (matchesSet(m, oldEur)) {
      // old price must be paired with a current price in the same sentence
      const paired = mentions.some(
        (o) => o !== m && o.sentenceIdx === m.sentenceIdx && matchesSet(o, currentEur),
      );
      if (paired) continue;
      violations.push(
        `Старата цена „${m.raw}“ е спомената като актуална — реалната цена е ${types
          .map((t) => formatEurShort(snap.byType[t].priceEur))
          .join(" / ")} (старата може да се каже само заедно с новата: „… вместо …“).`,
      );
      wrongAmounts.push(m.raw);
      continue;
    }
    violations.push(
      `Грешна цена „${m.raw}“ (≈${round2(toEur(m)).toFixed(2)} €). Реални цени в nurpazar.com: муск ${formatEurShort(
        snap.byType.perfume.priceEur,
      )}, килим ${formatEurShort(snap.byType.rug.priceEur)}, −${formatEurShort(
        snap.extraItemDiscountEur,
      )} за всеки следващ продукт.`,
    );
    wrongAmounts.push(m.raw);
  }

  const missingTypes: NurPazarProductType[] = [];
  for (const t of opts?.requireTypes || []) {
    const target = snap.byType[t].priceEur;
    const said = mentions.some((m) =>
      m.currency === "EUR" ? near(m.amount, target) : near(m.amount, eurToBgn(target), 0.02),
    );
    if (!said) {
      missingTypes.push(t);
      violations.push(
        `Липсва реалната цена за ${t === "rug" ? "килима" : "муск парфюма"}: ${eurToBulgarianWords(target)} (${formatEurShort(target)}).`,
      );
    }
  }

  return { valid: violations.length === 0, violations, mentions, wrongAmounts, missingTypes };
}
