/// <reference path="../types/declarations.d.ts" />
import { createServerFn } from "@tanstack/react-start";
import { getJobsDir } from "./render.functions";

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

export const DEFAULT_SHOP_AUTO_REPLY_RULES: ShopAutoReplyRule[] = [
  {
    id: "musk",
    labelBg: "💧 Арабски Мускус / Атар",
    enabled: true,
    keywords: ["мускус", "атар", "парфюм", "аромат", "ухание", "мирис", "musk", "oud"],
    replyTemplate:
      "Ас-саляму алейкум! 🤍 Нашите 100% безалкохолни арабски мускуси можете да разгледате и поръчате от кликаемия линк в профила ни (@{handle}) — с Еконт/Спиди и Преглед! ✨",
  },
  {
    id: "rug",
    labelBg: "🕌 Ортопедично килимче (Сеждаде)",
    enabled: true,
    keywords: ["килим", "сеждад", "ортопедич", "подложк", "мемори"],
    replyTemplate:
      "Ас-саляму алейкум! 🤍 Ортопедичните ни кадифени килимчета за намаз с мемори пяна са в кликаемия линк в профила (@{handle}) — бърза доставка с Еконт/Спиди и Преглед! 🕌",
  },
  {
    id: "gift_box",
    labelBg: "🎁 Подаръчна кутия / Комплект",
    enabled: true,
    keywords: ["подарък", "кутия", "комплект", "сет", "подаръч"],
    replyTemplate:
      "Ас-саляму алейкум! 🤍 Луксозните ни подаръчни комплекти (ортопедично килимче + безалкохолен мускус) са в кликаемия линк в профила (@{handle}) — готови за подаряване с Еконт и Преглед! 🎁",
  },
  {
    id: "apparel",
    labelBg: "🌿 Ислямско облекло (Абая / Хиджаб / Камис)",
    enabled: true,
    keywords: ["абая", "хиджаб", "кимар", "джилбаб", "камис", "тоуб", "дрех", "облекло", "шал"],
    replyTemplate:
      "Ас-саляму алейкум! 🤍 Моделите ни скромно ислямско облекло можете да разгледате в кликаемия линк в профила (@{handle}) — доставка с Еконт/Спиди и Преглед! 🌿",
  },
  {
    id: "price_link",
    labelBg: "💬 Общо: Цена / Поръчка / Линк / Доставка",
    enabled: true,
    keywords: ["цена", "цени", "колко струва", "поръч", "линк", "сайт", "откъде", "доставка", "еконт", "спиди"],
    replyTemplate:
      "Ас-саляму алейкум! 🤍 Всички цени, наличности и бърза 1-клик поръчка с Еконт/Спиди (с Преглед) ще откриете в кликаемия линк в профила ни (@{handle})! ✨",
  },
];

export const DEFAULT_SHOP_AUTO_REPLY_CONFIG: ShopAutoReplyConfig = {
  enabled: false, // Stays OFF until the user connects their store URL & enables it!
  storeName: "",
  storeUrl: "",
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
  const path = await import("path");
  const dir = await getJobsDir();
  return {
    configPath: path.join(dir, "shop_auto_reply_config.json"),
    statePath: path.join(dir, "shop_auto_reply_state.json"),
  };
}

export async function readShopAutoReplyConfigDirect(): Promise<ShopAutoReplyConfig> {
  const fs = (await import("fs")).promises;
  const { configPath } = await getAutoReplyPaths();
  try {
    const parsed = JSON.parse(await fs.readFile(configPath, "utf-8"));
    return {
      ...DEFAULT_SHOP_AUTO_REPLY_CONFIG,
      ...parsed,
      rules:
        Array.isArray(parsed?.rules) && parsed.rules.length > 0
          ? parsed.rules
          : DEFAULT_SHOP_AUTO_REPLY_RULES,
      recentLogs: Array.isArray(parsed?.recentLogs) ? parsed.recentLogs.slice(0, 40) : [],
    };
  } catch {
    return { ...DEFAULT_SHOP_AUTO_REPLY_CONFIG };
  }
}

export async function writeShopAutoReplyConfigDirect(
  updates: Partial<ShopAutoReplyConfig>,
): Promise<ShopAutoReplyConfig> {
  const fs = (await import("fs")).promises;
  const { configPath } = await getAutoReplyPaths();
  const cur = await readShopAutoReplyConfigDirect();
  const next: ShopAutoReplyConfig = {
    ...cur,
    ...updates,
    maxRepliesPerSweep: Math.min(10, Math.max(1, Number(updates.maxRepliesPerSweep ?? cur.maxRepliesPerSweep) || 5)),
    recentLogs: Array.isArray(updates.recentLogs ?? cur.recentLogs)
      ? (updates.recentLogs ?? cur.recentLogs).slice(0, 40)
      : [],
  };
  const tmp = `${configPath}.tmp.${Date.now()}`;
  await fs.writeFile(tmp, JSON.stringify(next, null, 2), "utf-8");
  await fs.rename(tmp, configPath);
  return next;
}

async function readRepliedCommentIdSet(): Promise<Set<string>> {
  const fs = (await import("fs")).promises;
  const { statePath } = await getAutoReplyPaths();
  try {
    const parsed = JSON.parse(await fs.readFile(statePath, "utf-8"));
    if (Array.isArray(parsed?.repliedIds)) {
      return new Set<string>(parsed.repliedIds.map(String));
    }
  } catch {}
  return new Set<string>();
}

async function saveRepliedCommentIdSet(ids: Set<string>): Promise<void> {
  const fs = (await import("fs")).promises;
  const { statePath } = await getAutoReplyPaths();
  const arr = Array.from(ids).slice(-2000);
  const tmp = `${statePath}.tmp.${Date.now()}`;
  await fs.writeFile(tmp, JSON.stringify({ repliedIds: arr, updatedAt: Date.now() }, null, 2), "utf-8");
  await fs.rename(tmp, statePath);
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

export const getShopAutoReplyConfigFn = createServerFn({ method: "GET" }).handler(async () => {
  return await readShopAutoReplyConfigDirect();
});

export const saveShopAutoReplyConfigFn = createServerFn({ method: "POST" })
  .validator((input: Partial<ShopAutoReplyConfig>) => input)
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
