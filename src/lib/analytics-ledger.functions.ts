import { createServerFn } from "@tanstack/react-start";
import {
  diagnoseVideoMetrics,
  selectViralArchetypeForTopic,
  SALAFI_VIRAL_ARCHETYPES,
  type SalafiViralArchetypeId,
} from "./viral-strategy";
import { readAiMemory, writeAiMemory } from "./memory.functions";
import { readJsonWithBackupRecovery, writeJsonWithBackup } from "./fortress-guards";
import { emitStudioEvent } from "./studio-events";
import { scheduleSupabaseMirror, withCollectionLock } from "./studio-db";

export interface AnalyticsLedgerEntry {
  id: string;
  timestamp: number;
  videoTitle: string;
  archetypeId: SalafiViralArchetypeId;
  archetypeLabelBg: string;
  abVariant?: "A" | "B" | "C";
  postedSlot?: string;
  durationSec: number;
  views: number;
  avgWatchSec: number;
  completionRatePct: number;
  savesAndSharesCount: number;
  newFollowers: number;
  explosionIndex: number;
  waveLabelBg: string;
}

export interface AnalyticsLeaderboardSummary {
  totalTrackedVideos: number;
  totalViews: number;
  avgCompletionRatePct: number;
  avgExplosionIndex: number;
  totalNewFollowers: number;
  winningArchetype: {
    id: SalafiViralArchetypeId;
    labelBg: string;
    avgViews: number;
    avgExplosionIndex: number;
    count: number;
  } | null;
  winningAbVariant: {
    variant: "A" | "B" | "C";
    avgExplosionIndex: number;
    count: number;
  } | null;
  aiSelfLearningInsightBg: string;
}

async function getLedgerFilePath(): Promise<string> {
  const { getStudioFilePath } = await import("./studio-storage");
  return getStudioFilePath("analytics_ledger.json");
}

function withLedgerLock<T>(fn: () => Promise<T>): Promise<T> {
  return withCollectionLock("analytics_ledger.json", fn);
}

export function computeAnalyticsLeaderboard(
  entries: readonly AnalyticsLedgerEntry[],
): AnalyticsLeaderboardSummary {
  if (!entries || entries.length === 0) {
    return {
      totalTrackedVideos: 0,
      totalViews: 0,
      avgCompletionRatePct: 0,
      avgExplosionIndex: 0,
      totalNewFollowers: 0,
      winningArchetype: null,
      winningAbVariant: null,
      aiSelfLearningInsightBg:
        "Запишете резултатите от първите си качени видеа, за да активирате автоматичното самообучение на AI Копирайтъра по най-печелившите куки за Вашия профил.",
    };
  }

  const totalViews = entries.reduce((s, e) => s + (Number(e.views) || 0), 0);
  const avgCompletionRatePct = Math.round(
    entries.reduce((s, e) => s + (Number(e.completionRatePct) || 0), 0) / entries.length,
  );
  const avgExplosionIndex = Math.round(
    entries.reduce((s, e) => s + (Number(e.explosionIndex) || 0), 0) / entries.length,
  );
  const totalNewFollowers = entries.reduce((s, e) => s + (Number(e.newFollowers) || 0), 0);

  const byArch = new Map<
    SalafiViralArchetypeId,
    { labelBg: string; viewsSum: number; indexSum: number; count: number }
  >();
  for (const e of entries) {
    const cur = byArch.get(e.archetypeId) || {
      labelBg: e.archetypeLabelBg,
      viewsSum: 0,
      indexSum: 0,
      count: 0,
    };
    cur.viewsSum += Number(e.views) || 0;
    cur.indexSum += Number(e.explosionIndex) || 0;
    cur.count += 1;
    byArch.set(e.archetypeId, cur);
  }

  let winningArchetype: AnalyticsLeaderboardSummary["winningArchetype"] = null;
  for (const [id, stats] of byArch.entries()) {
    const avgViews = Math.round(stats.viewsSum / stats.count);
    const avgIdx = Math.round(stats.indexSum / stats.count);
    if (
      !winningArchetype ||
      avgIdx > winningArchetype.avgExplosionIndex ||
      (avgIdx === winningArchetype.avgExplosionIndex && avgViews > winningArchetype.avgViews)
    ) {
      winningArchetype = {
        id,
        labelBg: stats.labelBg,
        avgViews,
        avgExplosionIndex: avgIdx,
        count: stats.count,
      };
    }
  }

  const byVar = new Map<"A" | "B" | "C", { indexSum: number; count: number }>();
  for (const e of entries) {
    if (e.abVariant === "A" || e.abVariant === "B" || e.abVariant === "C") {
      const cur = byVar.get(e.abVariant) || { indexSum: 0, count: 0 };
      cur.indexSum += Number(e.explosionIndex) || 0;
      cur.count += 1;
      byVar.set(e.abVariant, cur);
    }
  }

  let winningAbVariant: AnalyticsLeaderboardSummary["winningAbVariant"] = null;
  for (const [variant, stats] of byVar.entries()) {
    const avgIdx = Math.round(stats.indexSum / stats.count);
    if (!winningAbVariant || avgIdx > winningAbVariant.avgExplosionIndex) {
      winningAbVariant = { variant, avgExplosionIndex: avgIdx, count: stats.count };
    }
  }

  const aiSelfLearningInsightBg = winningArchetype
    ? `AI Паметта е синхронизирана: Архетипът „${winningArchetype.labelBg}“ носи средно ${winningArchetype.avgViews.toLocaleString("bg-BG")} гледания (Индекс ${winningArchetype.avgExplosionIndex}/100)${winningAbVariant ? `, а Вариант ${winningAbVariant.variant} печели при куките` : ""}. Копирайтърът автоматично приоритизира тази структура!`
    : "AI Паметта анализира натрупаните метрики.";

  return {
    totalTrackedVideos: entries.length,
    totalViews,
    avgCompletionRatePct,
    avgExplosionIndex,
    totalNewFollowers,
    winningArchetype,
    winningAbVariant,
    aiSelfLearningInsightBg,
  };
}

export async function listAnalyticsLedgerDirect(): Promise<{
  entries: AnalyticsLedgerEntry[];
  summary: AnalyticsLeaderboardSummary;
}> {
  return withLedgerLock(async () => {
    const filePath = await getLedgerFilePath();
    const parsed = await readJsonWithBackupRecovery<AnalyticsLedgerEntry[]>(filePath, []);
    const entries: AnalyticsLedgerEntry[] = Array.isArray(parsed)
      ? [...parsed].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
      : [];
    return {
      entries,
      summary: computeAnalyticsLeaderboard(entries),
    };
  });
}

export interface RecordVideoAnalyticsInput {
  videoTitle: string;
  archetypeId?: SalafiViralArchetypeId;
  abVariant?: "A" | "B" | "C";
  postedSlot?: string;
  durationSec: number;
  views: number;
  avgWatchSec: number;
  completionRatePct: number;
  savesAndSharesCount: number;
  newFollowers?: number;
}

export async function recordVideoAnalyticsEntryDirect(
  input: RecordVideoAnalyticsInput,
): Promise<{
  entry: AnalyticsLedgerEntry;
  entries: AnalyticsLedgerEntry[];
  summary: AnalyticsLeaderboardSummary;
}> {
  const txResult = await withLedgerLock(async () => {
    const filePath = await getLedgerFilePath();
    const parsed = await readJsonWithBackupRecovery<AnalyticsLedgerEntry[]>(filePath, []);
    const existing: AnalyticsLedgerEntry[] = Array.isArray(parsed) ? parsed : [];

    const cleanTitle = (input.videoTitle || "Салафи Напомняне").trim();
    const detectedArch = input.archetypeId
      ? SALAFI_VIRAL_ARCHETYPES.find((a) => a.id === input.archetypeId) ||
        selectViralArchetypeForTopic(cleanTitle)
      : selectViralArchetypeForTopic(cleanTitle);

    const diag = diagnoseVideoMetrics({
      views: input.views,
      durationSec: input.durationSec,
      avgWatchSec: input.avgWatchSec,
      completionRatePct: input.completionRatePct,
      savesAndSharesCount: input.savesAndSharesCount,
    });

    const entry: AnalyticsLedgerEntry = {
      id: `an_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      videoTitle: cleanTitle,
      archetypeId: detectedArch.id,
      archetypeLabelBg: detectedArch.nameBg,
      abVariant: input.abVariant,
      postedSlot: input.postedSlot,
      durationSec: Math.max(15, Number(input.durationSec) || 45),
      views: Math.max(1, Number(input.views) || 0),
      avgWatchSec: Math.max(1, Number(input.avgWatchSec) || 0),
      completionRatePct: Math.max(0, Math.min(100, Number(input.completionRatePct) || 0)),
      savesAndSharesCount: Math.max(0, Number(input.savesAndSharesCount) || 0),
      newFollowers: Math.max(0, Number(input.newFollowers) || 0),
      explosionIndex: diag.explosionIndex,
      waveLabelBg: diag.currentWaveLabelBg,
    };

    const updated = [entry, ...existing].slice(0, 200);
    await writeJsonWithBackup(filePath, updated);

    emitStudioEvent({
      type: "analytics:updated",
      totalTrackedVideos: updated.length,
      timestamp: Date.now(),
    });
    scheduleSupabaseMirror("analytics_ledger", async () => updated);

    const summary = computeAnalyticsLeaderboard(updated);
    return { entry, entries: updated, summary };
  });

  // Closed-Loop Self-Learning (executed outside ledger lock): feed winning archetype & A/B angle into AI Memory
  if (txResult.summary.winningArchetype) {
    try {
      const mem = await readAiMemory();
      const prefix = "[ANALYTICS-WINNER]";
      const filteredFacts = (mem.learnedFacts || []).filter((f) => !f.startsWith(prefix));
      filteredFacts.push(
        `${prefix} Най-високо представящ се Салафи архетип в профила: „${txResult.summary.winningArchetype.labelBg}“ (средно ${txResult.summary.winningArchetype.avgViews} гледания, Индекс ${txResult.summary.winningArchetype.avgExplosionIndex}/100)${txResult.summary.winningAbVariant ? `, печеливш стил кука Вариант ${txResult.summary.winningAbVariant.variant}` : ""}. Приоритизирай тази емоционална структура при генериране на сценарии!`,
      );
      mem.learnedFacts = filteredFacts;
      await writeAiMemory(mem);
    } catch {
      /* non-fatal */
    }
  }

  return txResult;
}

export async function deleteAnalyticsLedgerEntryDirect(id: string): Promise<{
  entries: AnalyticsLedgerEntry[];
  summary: AnalyticsLeaderboardSummary;
}> {
  return withLedgerLock(async () => {
    const filePath = await getLedgerFilePath();
    const parsed = await readJsonWithBackupRecovery<AnalyticsLedgerEntry[]>(filePath, []);
    const existing: AnalyticsLedgerEntry[] = Array.isArray(parsed) ? parsed : [];
    const updated = existing.filter((e) => e.id !== id);
    await writeJsonWithBackup(filePath, updated);
    emitStudioEvent({
      type: "analytics:updated",
      totalTrackedVideos: updated.length,
      timestamp: Date.now(),
    });
    scheduleSupabaseMirror("analytics_ledger", async () => updated);
    return {
      entries: updated,
      summary: computeAnalyticsLeaderboard(updated),
    };
  });
}

export const listAnalyticsLedger = createServerFn({ method: "POST" }).handler(async () => {
  return await listAnalyticsLedgerDirect();
});

export const recordVideoAnalyticsEntry = createServerFn({ method: "POST" })
  .validator((input: RecordVideoAnalyticsInput) => input)
  .handler(async ({ data }) => {
    return await recordVideoAnalyticsEntryDirect(data);
  });

export const deleteAnalyticsLedgerEntry = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => input)
  .handler(async ({ data }) => {
    return await deleteAnalyticsLedgerEntryDirect(data.id);
  });
