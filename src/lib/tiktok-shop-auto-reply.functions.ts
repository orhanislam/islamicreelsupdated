/// <reference path="../types/declarations.d.ts" />
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { readJsonWithBackupRecovery, writeJsonWithBackup } from "./fortress-guards";
import { emitStudioEvent } from "./studio-events";
import { getStudioFilePath } from "./studio-storage";
import {
  NUR_PAZAR_STATIC_PRICING,
  formatBgnText,
  formatEurFull,
  formatEurShort,
} from "./nur-pazar-pricing";
import { scheduleSupabaseMirror, withCollectionLock } from "./studio-db";

export interface ShopAutoReplyRule {
  id: string;
  labelBg: string;
  enabled: boolean;
  /** Comma-separated keywords or regex-friendly stems (case-insensitive Cyrillic/Latin) */
  keywords: string[];
  /** Polite Salafi Bulgarian reply template. Supports {storeName} and {handle}. */
  replyTemplate: string;
}

export interface ShopAutoReplyLogEntry {
  timestamp: number;
  postId: string;
  commentId: string;
  author: string;
  commentText: string;
  ruleId: string;
  replySent: string;
  dryRun: boolean;
}

export interface ShopAutoReplyConfig {
  enabled: boolean;
  storeName: string;
  storeUrl: string;
  tiktokHandle: string;
  maxRepliesPerSweep: number;
  rules: ShopAutoReplyRule[];
  lastSweepAt?: number;
  totalRepliesSent: number;
  recentLogs: ShopAutoReplyLogEntry[];
}

const MUSK_P = NUR_PAZAR_STATIC_PRICING.byType.perfume;
const RUG_P = NUR_PAZAR_STATIC_PRICING.byType.rug;
const EXTRA_P = NUR_PAZAR_STATIC_PRICING.extraItemDiscountEur;

// Prices come from nur-pazar-pricing.ts (same as nurpazar.com: 9 € вместо 10 € / 14 € вместо 15 € / −2 € за всеки следващ).
export const DEFAULT_SHOP_AUTO_REPLY_RULES: ShopAutoReplyRule[] = [
  {
    id: "musk",
    labelBg: `💧 Арабски Муск Парфюми Al-Rehab (${formatEurShort(MUSK_P.priceEur)})`,
    enabled: true,
    keywords: ["муск", "мускус", "атар", "парфюм", "аромат", "шоко", "choco", "al-rehab", "musk"],
    replyTemplate: `Здравейте! Оригиналните ни безалкохолни рол-он муск парфюми за мазане Al-Rehab (6 ml — ${formatEurFull(MUSK_P.priceEur)} / ${formatBgnText(MUSK_P.priceEur)} вместо ${formatEurFull(MUSK_P.oldPriceEur)}, и −${formatEurShort(EXTRA_P)} за всеки следващ продукт в количката) са в линка в профила (@{handle} → nurpazar.com) с доставка по Еконт/Спиди и Преглед.`,
  },
  {
    id: "rug",
    labelBg: `🕌 Кадифен Килим / Сеждаде с Противоплъзгащ Гръб (${formatEurShort(RUG_P.priceEur)})`,
    enabled: true,
    keywords: ["килим", "сеждад", "противоплъзг", "микроплюш", "кадифе"],
    replyTemplate: `Здравейте! Мекият кадифен килим (~70×110 см с противоплъзгащ гръб със силиконови точки — ${formatEurFull(RUG_P.priceEur)} / ${formatBgnText(RUG_P.priceEur)} вместо ${formatEurFull(RUG_P.oldPriceEur)}) е наличен в линка в профила (@{handle} → nurpazar.com) с Еконт/Спиди и Преглед.`,
  },
  {
    id: "gift_box",
    labelBg: `🎁 Подарък (Килим ${formatEurShort(RUG_P.priceEur)} + Муск ${formatEurShort(MUSK_P.priceEur)})`,
    enabled: true,
    keywords: ["подарък", "комплект", "сет", "подаръч"],
    replyTemplate: `Здравейте! В магазина ни в линка в профила (@{handle} → nurpazar.com) можете да комбинирате мек кадифен килим (${formatEurShort(RUG_P.priceEur)}) и безалкохолен муск парфюм Al-Rehab (${formatEurShort(MUSK_P.priceEur)}), а за втория продукт количката автоматично сваля още −${formatEurShort(EXTRA_P)} — изпращаме с Еконт и Спиди с Преглед.`,
  },
  {
    id: "price_link",
    labelBg: "💬 Общо: Цена / Поръчка / Линк / Доставка",
    enabled: true,
    keywords: ["цена", "цени", "колко струва", "поръч", "линк", "сайт", "откъде", "доставка", "еконт", "спиди", "нур пазар"],
    replyTemplate: `Здравейте! Всички наличности и бърза поръчка (муск рол-он 6 ml: ${formatEurShort(MUSK_P.priceEur)} • кадифен килим: ${formatEurShort(RUG_P.priceEur)} • −${formatEurShort(EXTRA_P)} за всеки следващ продукт • Еконт/Спиди с Преглед) са в кликаемия линк в профила ни (@{handle} → nurpazar.com).`,
  },
];

/** Old built-in replies with stale prices (10 € / 15 €) — auto-upgraded in saved configs. */
const LEGACY_DEFAULT_REPLY_TEMPLATES: Record<string, string[]> = {
  musk: ["Здравейте! Оригиналните ни безалкохолни рол-он муск парфюми за мазане Al-Rehab (6 ml — 10.00 € / 19.56 лв.) са в линка в профила (@{handle} → nurpazar.com) с доставка по Еконт/Спиди и Преглед."],
  rug: ["Здравейте! Мекият кадифен килим (~70×110 см с противоплъзгащ гръб със силиконови точки — 15.00 € / 29.34 лв.) е наличен в линка в профила (@{handle} → nurpazar.com) с Еконт/Спиди и Преглед."],
  gift_box: ["Здравейте! В магазина ни в линка в профила (@{handle} → nurpazar.com) можете да комбинирате мек кадифен килим (15 €) и безалкохолен муск парфюм Al-Rehab (10 €) — изпращаме с Еконт и Спиди с Преглед."],
  price_link: ["Здравейте! Всички наличности и бърза поръчка (муск рол-он 6 ml: 10 € • кадифен килим: 15 € • Еконт/Спиди с Преглед) са в кликаемия линк в профила ни (@{handle} → nurpazar.com)."],
};

function upgradeLegacyShopRules(rules: ShopAutoReplyRule[]): ShopAutoReplyRule[] {
  return rules.map((r) => {
    const legacy = LEGACY_DEFAULT_REPLY_TEMPLATES[r.id];
    const fresh = DEFAULT_SHOP_AUTO_REPLY_RULES.find((d) => d.id === r.id);
    if (legacy && fresh && legacy.includes(String(r.replyTemplate || "").trim())) {
      return { ...r, labelBg: fresh.labelBg, replyTemplate: fresh.replyTemplate };
    }
    return r;
  });
}

export const DEFAULT_SHOP_AUTO_REPLY_CONFIG: ShopAutoReplyConfig = {
  enabled: false, // Stays OFF by default so Da'wah comments are never touched unless explicitly enabled
  storeName: "Нур Пазар",
  storeUrl: "https://nurpazar.com/?ref=tiktok",
  tiktokHandle: "orhan.islam",
  maxRepliesPerSweep: 5,
  rules: DEFAULT_SHOP_AUTO_REPLY_RULES,
  totalRepliesSent: 0,
  recentLogs: [],
};

/**
 * Pure deterministic matcher: returns the first enabled buyer rule matching `commentText`, or null.
 */
export function matchBuyerCommentToRule(
  commentText: string,
  rules: ShopAutoReplyRule[],
): ShopAutoReplyRule | null {
  const norm = String(commentText || "").trim().toLowerCase();
  if (!norm || norm.length < 3) return null;
  for (const rule of rules) {
    if (!rule.enabled) continue;
    const hit = (rule.keywords || []).some((kw) => {
      const k = String(kw || "").trim().toLowerCase();
      return k.length >= 2 && norm.includes(k);
    });
    if (hit) return rule;
  }
  return null;
}

export function renderShopReplyMessage(
  template: string,
  cfg: Pick<ShopAutoReplyConfig, "storeName" | "storeUrl" | "tiktokHandle">,
): string {
  const handle = (cfg.tiktokHandle || "orhan.islam").replace(/^@/, "").trim();
  const storeName = (cfg.storeName || "").trim();
  return String(template || "")
    .replace(/\{handle\}/gi, handle)
    .replace(/\{storeName\}/gi, storeName || `@${handle}`)
    .trim();
}

async function getAutoReplyPaths() {
  const [configPath, statePath] = await Promise.all([
    getStudioFilePath("shop_auto_reply_config.json"),
    getStudioFilePath("shop_auto_reply_state.json"),
  ]);
  return { configPath, statePath };
}

function normalizeShopAutoReplyConfig(
  parsed: Partial<ShopAutoReplyConfig> | null | undefined,
): ShopAutoReplyConfig {
  if (!parsed || typeof parsed !== "object") {
    return { ...DEFAULT_SHOP_AUTO_REPLY_CONFIG, rules: [...DEFAULT_SHOP_AUTO_REPLY_RULES], recentLogs: [] };
  }
  return {
    ...DEFAULT_SHOP_AUTO_REPLY_CONFIG,
    ...parsed,
    enabled: Boolean(parsed.enabled),
    storeName: String(parsed.storeName ?? "").trim().slice(0, 120),
    storeUrl: String(parsed.storeUrl ?? "").trim().slice(0, 500),
    tiktokHandle: String(parsed.tiktokHandle || "orhan.islam").trim().slice(0, 80),
    maxRepliesPerSweep: Math.min(10, Math.max(1, Number(parsed.maxRepliesPerSweep) || 5)),
    totalRepliesSent: Math.max(0, Number(parsed.totalRepliesSent) || 0),
    rules:
      Array.isArray(parsed.rules) && parsed.rules.length > 0
        ? upgradeLegacyShopRules(parsed.rules)
        : [...DEFAULT_SHOP_AUTO_REPLY_RULES],
    recentLogs: Array.isArray(parsed.recentLogs) ? parsed.recentLogs.slice(0, 40) : [],
  };
}

export async function readShopAutoReplyConfigDirect(): Promise<ShopAutoReplyConfig> {
  return withCollectionLock("shop_auto_reply_config.json", async () => {
    const { configPath } = await getAutoReplyPaths();
    const parsed = await readJsonWithBackupRecovery<Partial<ShopAutoReplyConfig> | null>(
      configPath,
      null,
    );
    return normalizeShopAutoReplyConfig(parsed);
  });
}

export async function writeShopAutoReplyConfigDirect(
  updates: Partial<ShopAutoReplyConfig>,
): Promise<ShopAutoReplyConfig> {
  return withCollectionLock("shop_auto_reply_config.json", async () => {
    const { configPath } = await getAutoReplyPaths();
    const parsedCur = await readJsonWithBackupRecovery<Partial<ShopAutoReplyConfig> | null>(
      configPath,
      null,
    );
    const cur = normalizeShopAutoReplyConfig(parsedCur);
    const next = normalizeShopAutoReplyConfig({
      ...cur,
      ...updates,
      maxRepliesPerSweep: Math.min(
        10,
        Math.max(1, Number(updates.maxRepliesPerSweep ?? cur.maxRepliesPerSweep) || 5),
      ),
      recentLogs: Array.isArray(updates.recentLogs ?? cur.recentLogs)
        ? (updates.recentLogs ?? cur.recentLogs)!.slice(0, 40)
        : [],
    });
    await writeJsonWithBackup(configPath, next);
    emitStudioEvent({
      type: "shop:updated",
      enabled: next.enabled,
      timestamp: Date.now(),
    });
    scheduleSupabaseMirror("shop_auto_reply", async () => next);
    return next;
  });
}

async function readRepliedCommentIdSet(): Promise<Set<string>> {
  return withCollectionLock("shop_auto_reply_state.json", async () => {
    const { statePath } = await getAutoReplyPaths();
    const parsed = await readJsonWithBackupRecovery<{ repliedIds?: unknown[] } | null>(
      statePath,
      null,
    );
    if (Array.isArray(parsed?.repliedIds)) {
      return new Set<string>(parsed.repliedIds.map(String));
    }
    return new Set<string>();
  });
}

async function saveRepliedCommentIdSet(ids: Set<string>): Promise<void> {
  return withCollectionLock("shop_auto_reply_state.json", async () => {
    const { statePath } = await getAutoReplyPaths();
    const arr = Array.from(ids).slice(-2000);
    await writeJsonWithBackup(statePath, { repliedIds: arr, updatedAt: Date.now() });
  });
}

/**
 * Scans the latest TikTok videos for buyer-intent comments (price/link/musk/rug/gift/apparel)
 * and replies via Upload-Post TikTok Comments API (`POST /api/uploadposts/comments/create`).
 * Supports `dryRun: true` so the user can preview matched comments safely without sending anything!
 */
export async function runTikTokBuyerCommentSweepDirect(options?: {
  dryRun?: boolean;
  forceEvenIfDisabled?: boolean;
}): Promise<{
  scannedPosts: number;
  scannedComments: number;
  matchedCount: number;
  repliedCount: number;
  matches: ShopAutoReplyLogEntry[];
  note: string;
}> {
  const dryRun = Boolean(options?.dryRun);
  const cfg = await readShopAutoReplyConfigDirect();
  if (!cfg.enabled && !dryRun && !options?.forceEvenIfDisabled) {
    return {
      scannedPosts: 0,
      scannedComments: 0,
      matchedCount: 0,
      repliedCount: 0,
      matches: [],
      note: "Авто-отговорът е изключен.",
    };
  }

  const { readAutopilotConfigDirect, DEFAULT_UPLOAD_POST_API_KEY, DEFAULT_UPLOAD_POST_USER } =
    await import("./autopilot.functions");
  const apCfg = await readAutopilotConfigDirect();
  const rawKey = (apCfg.uploadPostApiKey || DEFAULT_UPLOAD_POST_API_KEY || "")
    .trim()
    .replace(/^ApiKey\s+/i, "");
  const user = (apCfg.uploadPostUser || DEFAULT_UPLOAD_POST_USER || "default").trim();
  if (!rawKey) {
    return {
      scannedPosts: 0,
      scannedComments: 0,
      matchedCount: 0,
      repliedCount: 0,
      matches: [],
      note: "Липсва Upload-Post API ключ за четене на TikTok коментари.",
    };
  }

  const headers = { Authorization: `Apikey ${rawKey}` };
  const repliedIds = await readRepliedCommentIdSet();
  const ownHandle = (cfg.tiktokHandle || "orhan.islam").replace(/^@/, "").toLowerCase();

  // 1. Fetch up to 8 newest TikTok posts
  const mediaRes = await fetch(
    `https://api.upload-post.com/api/uploadposts/media?user=${encodeURIComponent(user)}&platform=tiktok&limit=8`,
    { headers, signal: AbortSignal.timeout(10000) },
  ).catch(() => null);

  if (!mediaRes || !mediaRes.ok) {
    return {
      scannedPosts: 0,
      scannedComments: 0,
      matchedCount: 0,
      repliedCount: 0,
      matches: [],
      note: `Неуспешно зареждане на последните TikTok видеа (HTTP ${mediaRes?.status || "timeout"}).`,
    };
  }

  const mJson: any = await mediaRes.json().catch(() => null);
  const rawMedia = mJson?.media || mJson?.data || mJson?.items || [];
  const posts: Array<{ id: string }> = (Array.isArray(rawMedia) ? rawMedia : [])
    .filter((p: any) => p?.id)
    .slice(0, 8)
    .map((p: any) => ({ id: String(p.id) }));

  let scannedComments = 0;
  let repliedCount = 0;
  const matches: ShopAutoReplyLogEntry[] = [];

  for (const post of posts) {
    if (!dryRun && repliedCount >= cfg.maxRepliesPerSweep) break;

    const cRes = await fetch(
      `https://api.upload-post.com/api/uploadposts/comments?platform=tiktok&user=${encodeURIComponent(user)}&post_id=${encodeURIComponent(post.id)}&limit=30`,
      { headers, signal: AbortSignal.timeout(9000) },
    ).catch(() => null);
    if (!cRes || !cRes.ok) continue;

    const cJson: any = await cRes.json().catch(() => null);
    const comments: any[] = cJson?.comments || cJson?.data || cJson?.items || [];
    if (!Array.isArray(comments)) continue;

    for (const cm of comments) {
      if (!dryRun && repliedCount >= cfg.maxRepliesPerSweep) break;
      scannedComments++;

      const commentId = String(cm?.id || cm?.comment_id || "").trim();
      const text = String(cm?.text || cm?.message || cm?.comment || "").trim();
      const author = String(
        cm?.username || cm?.author_username || cm?.author || cm?.user?.username || "",
      )
        .replace(/^@/, "")
        .trim();

      if (!commentId || !text) continue;
      if (author.toLowerCase() === ownHandle || cm?.is_author) continue;
      if (repliedIds.has(commentId)) continue;

      const matchedRule = matchBuyerCommentToRule(text, cfg.rules);
      if (!matchedRule) continue;

      // Double-check threaded replies on TikTok to guarantee ZERO duplicate replies
      const repCheckRes = await fetch(
        `https://api.upload-post.com/api/uploadposts/comments?platform=tiktok&user=${encodeURIComponent(user)}&post_id=${encodeURIComponent(post.id)}&comment_id=${encodeURIComponent(commentId)}&limit=10`,
        { headers, signal: AbortSignal.timeout(7000) },
      ).catch(() => null);
      if (repCheckRes && repCheckRes.ok) {
        const repJson: any = await repCheckRes.json().catch(() => null);
        const existingReplies: any[] = repJson?.comments || repJson?.replies || repJson?.data || [];
        const alreadyAnsweredByUs =
          Array.isArray(existingReplies) &&
          existingReplies.some(
            (r: any) =>
              String(r?.username || r?.author_username || r?.author || "")
                .replace(/^@/, "")
                .toLowerCase() === ownHandle || Boolean(r?.is_author),
          );
        if (alreadyAnsweredByUs) {
          repliedIds.add(commentId);
          continue;
        }
      }

      const replyMessage = renderShopReplyMessage(matchedRule.replyTemplate, cfg);
      const entry: ShopAutoReplyLogEntry = {
        timestamp: Date.now(),
        postId: post.id,
        commentId,
        author: author || "зрител",
        commentText: text.slice(0, 140),
        ruleId: matchedRule.id,
        replySent: replyMessage,
        dryRun,
      };
      matches.push(entry);

      if (!dryRun) {
        const sendRes = await fetch("https://api.upload-post.com/api/uploadposts/comments/create", {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({
            user,
            platform: "tiktok",
            post_id: post.id,
            comment_id: commentId,
            message: replyMessage,
          }),
          signal: AbortSignal.timeout(10000),
        }).catch(() => null);

        if (sendRes && sendRes.ok) {
          repliedCount++;
          repliedIds.add(commentId);
        }
      }
    }
  }

  if (!dryRun) {
    await saveRepliedCommentIdSet(repliedIds).catch(() => {});
    await writeShopAutoReplyConfigDirect({
      lastSweepAt: Date.now(),
      totalRepliesSent: cfg.totalRepliesSent + repliedCount,
      recentLogs: [...matches.filter((m) => !m.dryRun), ...cfg.recentLogs].slice(0, 40),
    }).catch(() => {});
  }

  return {
    scannedPosts: posts.length,
    scannedComments,
    matchedCount: matches.length,
    repliedCount,
    matches,
    note: dryRun
      ? `Сух тест: сканирани ${posts.length} видеа / ${scannedComments} коментара, открити ${matches.length} купувачески въпроса (нищо не е изпратено).`
      : `Сканирани ${posts.length} видеа / ${scannedComments} коментара, изпратени ${repliedCount} отговора.`,
  };
}

const shopAutoReplyRuleSchema = z.object({
  id: z.string().trim().min(1).max(64),
  labelBg: z.string().trim().min(1).max(160),
  enabled: z.boolean(),
  keywords: z.array(z.string().trim().max(80)).max(40),
  replyTemplate: z.string().trim().min(1).max(800),
});

const shopAutoReplyUpdateSchema = z.object({
  enabled: z.boolean().optional(),
  storeName: z.string().max(120).optional(),
  storeUrl: z.string().max(500).optional(),
  tiktokHandle: z.string().max(80).optional(),
  maxRepliesPerSweep: z.number().int().min(1).max(10).optional(),
  rules: z.array(shopAutoReplyRuleSchema).max(20).optional(),
});

export const getShopAutoReplyConfigFn = createServerFn({ method: "GET" }).handler(async () => {
  return await readShopAutoReplyConfigDirect();
});

export const saveShopAutoReplyConfigFn = createServerFn({ method: "POST" })
  .validator((input: Partial<ShopAutoReplyConfig>) => shopAutoReplyUpdateSchema.parse(input || {}))
  .handler(async ({ data }) => {
    return await writeShopAutoReplyConfigDirect(data);
  });

export const runShopAutoReplySweepFn = createServerFn({ method: "POST" })
  .validator((input: { dryRun?: boolean }) => input || {})
  .handler(async ({ data }) => {
    return await runTikTokBuyerCommentSweepDirect({
      dryRun: Boolean(data?.dryRun),
      forceEvenIfDisabled: true,
    });
  });
