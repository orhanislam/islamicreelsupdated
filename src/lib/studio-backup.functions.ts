import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  assertSafeExternalWebhookUrl,
  maskSecretKey,
  mergeMaskedSecret,
} from "./api-security";
import { readJsonWithBackupRecovery, writeJsonWithBackup } from "./fortress-guards";
import { emitStudioEvent } from "./studio-events";
import { getStudioFilePath } from "./studio-storage";
import { readAiMemory, writeAiMemory, type AiMemory } from "./memory.functions";
import { readAutopilotConfigDirect, writeAutopilotConfigDirect, type AutopilotConfig } from "./autopilot.functions";
import { listAnalyticsLedgerDirect, type AnalyticsLedgerEntry } from "./analytics-ledger.functions";
import {
  compactStudioJobForDisk,
  computePayloadChecksumSha256,
  mutateAssistantChatDirect,
  mutateStudioJobs,
  readAssistantChatDirect,
  readStudioJobs,
  readWeeklyProgramProgressDirect,
  updateWeeklyProgramProgressDirect,
  withCollectionLock,
  type WeeklyProgramProgressState,
} from "./studio-db";
import {
  readShopAutoReplyConfigDirect,
  writeShopAutoReplyConfigDirect,
  type ShopAutoReplyConfig,
} from "./tiktok-shop-auto-reply.functions";
import type { GenerationHistoryItem } from "./generation-history.functions";

export interface StudioBackupSnapshot {
  schemaVersion: 1 | 2 | 3 | 4;
  studioName: "Nur Studio OS";
  exportedAtIso: string;
  exportedAtMs: number;
  secretsRedacted: boolean;
  integrityHash?: string;
  autopilotConfig: Partial<AutopilotConfig>;
  generationHistory: GenerationHistoryItem[];
  analyticsLedger: AnalyticsLedgerEntry[];
  aiMemory: AiMemory;
  jobsMetadata?: Array<Record<string, any>>;
  weeklyProgramProgress?: WeeklyProgramProgressState;
  shopAutoReplyConfig?: Record<string, any>;
  assistantHistory?: Array<Record<string, any>>;
  meshyRegistry?: Array<Record<string, any>>;
  openHiggsfieldGallery?: Array<Record<string, any>>;
  stats: {
    historyCount: number;
    analyticsCount: number;
    customInstructionsCount: number;
    jobsMetadataCount?: number;
    completedProgramSlotsCount?: number;
    assistantMessagesCount?: number;
    meshyAssetsCount?: number;
    higgsfieldItemsCount?: number;
  };
}

const studioBackupSnapshotSchema = z.object({
  schemaVersion: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  studioName: z.string().max(120).optional(),
  exportedAtIso: z.string().max(80).optional(),
  exportedAtMs: z.number().optional(),
  secretsRedacted: z.boolean().optional(),
  integrityHash: z.string().max(128).optional(),
  autopilotConfig: z.record(z.unknown()).optional(),
  generationHistory: z.array(z.record(z.unknown())).max(5000).optional(),
  analyticsLedger: z.array(z.record(z.unknown())).max(5000).optional(),
  jobsMetadata: z.array(z.record(z.unknown())).max(1000).optional(),
  assistantHistory: z.array(z.record(z.unknown())).max(1000).optional(),
  meshyRegistry: z.array(z.record(z.unknown())).max(500).optional(),
  openHiggsfieldGallery: z.array(z.record(z.unknown())).max(500).optional(),
  weeklyProgramProgress: z
    .object({
      completedSlots: z.record(z.boolean()).default({}),
      updatedAtMs: z.number().optional(),
    })
    .passthrough()
    .optional(),
  shopAutoReplyConfig: z.record(z.unknown()).optional(),
  aiMemory: z
    .object({
      userName: z.string().max(120).optional(),
      preferredStyle: z.enum(["hormozi", "emerald", "neon", "classic"]).optional(),
      customInstructions: z.array(z.string().max(2000)).max(200).default([]),
      learnedFacts: z.array(z.string().max(2000)).max(300).default([]),
      usageHistory: z.array(z.record(z.unknown())).max(1000).optional(),
      carouselHistory: z.array(z.record(z.unknown())).max(500).optional(),
    })
    .passthrough()
    .optional(),
});

async function savePreRestoreCopy(filePath: string): Promise<void> {
  const fs = await import("node:fs/promises");
  try {
    const stat = await fs.stat(filePath).catch(() => null);
    if (stat && stat.isFile() && stat.size > 2) {
      await fs.copyFile(filePath, `${filePath}.pre_restore.bak`);
    }
  } catch {
    // Non-fatal pre-restore snapshot
  }
}

export async function exportStudioBackupSnapshotDirect(options?: {
  includeRawSecrets?: boolean;
  schemaVersion?: 3 | 4;
}): Promise<StudioBackupSnapshot> {
  const includeRawSecrets = Boolean(options?.includeRawSecrets);
  const targetSchemaVersion: 3 | 4 = options?.schemaVersion ?? 3;
  const { readMeshyRegistryDirect } = await import("./meshy-3d.functions");
  const { listOpenHiggsfieldGalleryDirect } = await import("./open-higgsfield.functions");

  const [
    rawAutopilot,
    ledgerRes,
    aiMemory,
    historyPath,
    rawJobs,
    programProgress,
    shopConfigPath,
    legacyShopPath,
    assistantHistory,
    meshyRegistryRaw,
    higgsfieldRaw,
  ] = await Promise.all([
    readAutopilotConfigDirect(),
    listAnalyticsLedgerDirect(),
    readAiMemory(),
    getStudioFilePath("generation_history.json"),
    readStudioJobs<Record<string, any>>(),
    readWeeklyProgramProgressDirect(),
    getStudioFilePath("shop_auto_reply_config.json"),
    getStudioFilePath("tiktok_shop_auto_reply.json"),
    readAssistantChatDirect<Record<string, any>>(),
    readMeshyRegistryDirect().catch(() => []),
    listOpenHiggsfieldGalleryDirect({ includeDataUrls: false }).catch(() => []),
  ]);

  const rawHistory = await withCollectionLock("generation_history.json", () =>
    readJsonWithBackupRecovery<GenerationHistoryItem[]>(historyPath, []),
  );
  const generationHistory = Array.isArray(rawHistory) ? rawHistory : [];
  const fsMod = await import("node:fs/promises");
  const hasPrimaryShopCfg = await fsMod
    .stat(shopConfigPath)
    .then((s) => s.isFile() && s.size > 2)
    .catch(() => false);
  const shopAutoReplyConfig = hasPrimaryShopCfg
    ? ((await readShopAutoReplyConfigDirect()) as unknown as Record<string, any>)
    : await readJsonWithBackupRecovery<Record<string, any> | null>(legacyShopPath, null);
  const jobsMetadata = Array.isArray(rawJobs)
    ? rawJobs.slice(0, 120).map((j) => compactStudioJobForDisk(j))
    : [];

  const sanitizedAutopilot: Partial<AutopilotConfig> = {
    ...rawAutopilot,
    uploadPostApiKey: includeRawSecrets
      ? rawAutopilot.uploadPostApiKey
      : maskSecretKey(rawAutopilot.uploadPostApiKey),
  };

  const meshyRegistry = Array.isArray(meshyRegistryRaw)
    ? (meshyRegistryRaw.slice(0, 100) as unknown as Array<Record<string, any>>)
    : [];
  const openHiggsfieldGallery = Array.isArray(higgsfieldRaw)
    ? higgsfieldRaw.slice(0, 80).map((it) => ({
        ...it,
        mediaUrls: Array.isArray(it.mediaUrls)
          ? it.mediaUrls.filter((u: string) => !u.startsWith("data:"))
          : [],
      }))
    : [];

  const now = Date.now();
  const corePayloadForHash =
    targetSchemaVersion === 4
      ? {
          autopilotConfig: sanitizedAutopilot,
          generationHistory,
          analyticsLedger: ledgerRes.entries,
          aiMemory,
          jobsMetadata,
          weeklyProgramProgress: programProgress,
          shopAutoReplyConfig: shopAutoReplyConfig ?? null,
          assistantHistory,
          meshyRegistry,
          openHiggsfieldGallery,
        }
      : {
          autopilotConfig: sanitizedAutopilot,
          generationHistory,
          analyticsLedger: ledgerRes.entries,
          aiMemory,
          jobsMetadata,
          weeklyProgramProgress: programProgress,
          shopAutoReplyConfig: shopAutoReplyConfig ?? null,
          assistantHistory,
        };
  const integrityHash = await computePayloadChecksumSha256(corePayloadForHash);

  return {
    schemaVersion: targetSchemaVersion,
    studioName: "Nur Studio OS",
    exportedAtIso: new Date(now).toISOString(),
    exportedAtMs: now,
    secretsRedacted: !includeRawSecrets,
    integrityHash,
    autopilotConfig: sanitizedAutopilot,
    generationHistory,
    analyticsLedger: ledgerRes.entries,
    aiMemory,
    jobsMetadata,
    weeklyProgramProgress: programProgress,
    assistantHistory,
    meshyRegistry,
    openHiggsfieldGallery,
    ...(shopAutoReplyConfig && typeof shopAutoReplyConfig === "object"
      ? { shopAutoReplyConfig }
      : {}),
    stats: {
      historyCount: generationHistory.length,
      analyticsCount: ledgerRes.entries.length,
      customInstructionsCount: aiMemory.customInstructions?.length ?? 0,
      jobsMetadataCount: jobsMetadata.length,
      completedProgramSlotsCount: Object.keys(programProgress.completedSlots || {}).length,
      assistantMessagesCount: assistantHistory.length,
      meshyAssetsCount: meshyRegistry.length,
      higgsfieldItemsCount: openHiggsfieldGallery.length,
    },
  };
}

export interface StudioRestoreResult {
  restoredAtIso: string;
  historyRestored: number;
  analyticsRestored: number;
  jobsMetadataRestored: number;
  programSlotsRestored: number;
  assistantMessagesRestored?: number;
  meshyAssetsRestored?: number;
  higgsfieldItemsRestored?: number;
  autopilotRestored: boolean;
  memoryRestored: boolean;
  shopAutoReplyRestored?: boolean;
  integrityVerified?: boolean;
}

export async function importStudioBackupSnapshotDirect(
  rawSnapshot: unknown,
): Promise<StudioRestoreResult> {
  let payload: unknown = rawSnapshot;
  if (typeof rawSnapshot === "string") {
    try {
      payload = JSON.parse(rawSnapshot);
    } catch {
      throw new Error("Невалиден JSON формат на архивния файл.");
    }
  }

  const parsed = studioBackupSnapshotSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error(
      `Невалидна структура на архива: ${parsed.error.issues[0]?.message || "отхвърлен от схемата"}`,
    );
  }

  const rawObj =
    payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null;
  let integrityVerified = false;
  if (
    rawObj &&
    typeof rawObj.integrityHash === "string" &&
    /^[a-f0-9]{64}$/i.test(rawObj.integrityHash)
  ) {
    const isV4 = Number(rawObj.schemaVersion) === 4;
    const recomputed = await computePayloadChecksumSha256(
      isV4
        ? {
            autopilotConfig: rawObj.autopilotConfig,
            generationHistory: rawObj.generationHistory ?? [],
            analyticsLedger: rawObj.analyticsLedger ?? [],
            aiMemory: rawObj.aiMemory,
            jobsMetadata: rawObj.jobsMetadata ?? [],
            weeklyProgramProgress: rawObj.weeklyProgramProgress,
            shopAutoReplyConfig: rawObj.shopAutoReplyConfig ?? null,
            assistantHistory: rawObj.assistantHistory ?? [],
            meshyRegistry: rawObj.meshyRegistry ?? [],
            openHiggsfieldGallery: rawObj.openHiggsfieldGallery ?? [],
          }
        : {
            autopilotConfig: rawObj.autopilotConfig,
            generationHistory: rawObj.generationHistory ?? [],
            analyticsLedger: rawObj.analyticsLedger ?? [],
            aiMemory: rawObj.aiMemory,
            jobsMetadata: rawObj.jobsMetadata ?? [],
            weeklyProgramProgress: rawObj.weeklyProgramProgress,
            shopAutoReplyConfig: rawObj.shopAutoReplyConfig ?? null,
            assistantHistory: rawObj.assistantHistory ?? [],
          },
    );
    if (recomputed !== rawObj.integrityHash.toLowerCase()) {
      throw new Error(
        "Контролната сума (SHA-256) на архива не съвпада — файлът е повреден или модифициран ръчно.",
      );
    }
    integrityVerified = true;
  }

  const data = parsed.data;

  let autopilotRestored = false;
  let historyRestored = 0;
  let analyticsRestored = 0;
  let memoryRestored = false;

  // 1. Validate & restore Autopilot config (preserving masked secrets safely!)
  if (data.autopilotConfig && typeof data.autopilotConfig === "object") {
    const incomingCfg = data.autopilotConfig as Partial<AutopilotConfig>;
    if (typeof incomingCfg.webhookUrl === "string" && incomingCfg.webhookUrl.trim().length > 0) {
      await assertSafeExternalWebhookUrl(incomingCfg.webhookUrl.trim(), { skipDnsLookup: true });
    }
    const autopilotPath = await getStudioFilePath("autopilot_config.json");
    await savePreRestoreCopy(autopilotPath);
    const { normalizeConfig: normalizeAutopilotCfg } = await import("./autopilot.functions");
    const existingCfg = await readAutopilotConfigDirect();
    const normalizedIncoming = normalizeAutopilotCfg(incomingCfg);
    const mergedUploadKey = mergeMaskedSecret(
      typeof incomingCfg.uploadPostApiKey === "string" ? incomingCfg.uploadPostApiKey : undefined,
      existingCfg.uploadPostApiKey,
    );
    await writeAutopilotConfigDirect({
      ...normalizedIncoming,
      uploadPostApiKey: mergedUploadKey,
    });
    autopilotRestored = true;
  }

  // 2. Restore 60-day Generation History (serialized behind studio-db lock)
  if (Array.isArray(data.generationHistory)) {
    const validHistory = data.generationHistory.filter(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item.id === "string" && typeof item.title === "string"),
    ) as unknown as GenerationHistoryItem[];
    const historyPath = await getStudioFilePath("generation_history.json");
    await withCollectionLock("generation_history.json", async () => {
      await savePreRestoreCopy(historyPath);
      await writeJsonWithBackup(historyPath, validHistory);
    });
    historyRestored = validHistory.length;
    emitStudioEvent({ type: "history:updated", reason: "backup_restore", timestamp: Date.now() });
  }

  // 3. Restore Analytics Self-Learning Ledger (serialized behind studio-db lock)
  if (Array.isArray(data.analyticsLedger)) {
    const validLedger = data.analyticsLedger.filter(
      (entry): entry is Record<string, unknown> =>
        Boolean(entry && typeof entry.id === "string" && typeof entry.videoTitle === "string"),
    ) as unknown as AnalyticsLedgerEntry[];
    const ledgerPath = await getStudioFilePath("analytics_ledger.json");
    await withCollectionLock("analytics_ledger.json", async () => {
      await savePreRestoreCopy(ledgerPath);
      await writeJsonWithBackup(ledgerPath, validLedger);
    });
    analyticsRestored = validLedger.length;
    emitStudioEvent({
      type: "analytics:updated",
      totalTrackedVideos: validLedger.length,
      timestamp: Date.now(),
    });
  }

  // 4. Restore AI Memory
  if (data.aiMemory) {
    const memPath = await getStudioFilePath("assistant_memory.json");
    await savePreRestoreCopy(memPath);
    await writeAiMemory(data.aiMemory as unknown as AiMemory);
    memoryRestored = true;
  }

  // 5. Merge Jobs Metadata safely without clobbering active in-flight renders
  let jobsMetadataRestored = 0;
  if (Array.isArray(data.jobsMetadata) && data.jobsMetadata.length > 0) {
    const jobsPath = await getStudioFilePath("jobs.json");
    await savePreRestoreCopy(jobsPath);
    await mutateStudioJobs(async ({ jobs, save }) => {
      const byId = new Map<string, any>();
      for (const cur of jobs) {
        if (cur && typeof cur.id === "string") byId.set(cur.id, cur);
      }
      for (const incoming of data.jobsMetadata!) {
        if (!incoming || typeof incoming.id !== "string") continue;
        const cur = byId.get(incoming.id);
        if (cur && (cur.status === "rendering" || cur.status === "queued")) {
          continue; // Keep active local render state untouched
        }
        byId.set(incoming.id, cur ? { ...incoming, ...cur } : incoming);
        jobsMetadataRestored++;
      }
      const merged = Array.from(byId.values()).sort(
        (a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0),
      );
      await save(merged, { reason: "backup_restore", skipEvent: true });
    });
  }

  // 6. Restore 7-Day Weekly Program Progress
  let programSlotsRestored = 0;
  if (data.weeklyProgramProgress?.completedSlots) {
    const updatedProg = await updateWeeklyProgramProgressDirect({
      completedSlots: data.weeklyProgramProgress.completedSlots,
    });
    programSlotsRestored = Object.keys(updatedProg.completedSlots).length;
  }

  // 7. Restore Halal Shop Auto-Reply Rules into the canonical `shop_auto_reply_config.json`
  let shopAutoReplyRestored = false;
  if (data.shopAutoReplyConfig && typeof data.shopAutoReplyConfig === "object") {
    const shopAutoPath = await getStudioFilePath("shop_auto_reply_config.json");
    await savePreRestoreCopy(shopAutoPath);
    await writeShopAutoReplyConfigDirect(data.shopAutoReplyConfig as Partial<ShopAutoReplyConfig>);
    shopAutoReplyRestored = true;
  }

  // 8. Restore AI Assistant Chat History
  let assistantMessagesRestored = 0;
  if (Array.isArray(data.assistantHistory)) {
    const validMsgs = data.assistantHistory.filter(
      (m): m is Record<string, any> =>
        Boolean(m && typeof m === "object" && typeof m.role === "string"),
    );
    const chatPath = await getStudioFilePath("assistant_chat_history.json");
    await savePreRestoreCopy(chatPath);
    await mutateAssistantChatDirect(() => ({
      next: validMsgs,
      reason: "backup_restore",
    }));
    assistantMessagesRestored = validMsgs.length;
  }

  // 9. Restore Meshy 3D Registry & Open-Higgsfield Gallery Metadata
  let meshyAssetsRestored = 0;
  if (Array.isArray(data.meshyRegistry) && data.meshyRegistry.length > 0) {
    const { replaceMeshyRegistryDirect, readMeshyRegistryDirect } = await import(
      "./meshy-3d.functions"
    );
    const existingMeshy = await readMeshyRegistryDirect().catch(() => []);
    const mergedMap = new Map<string, any>();
    for (const r of existingMeshy) {
      if (r && typeof r.id === "string") mergedMap.set(r.id, r);
    }
    for (const inc of data.meshyRegistry) {
      if (inc && typeof inc.id === "string" && typeof inc.label === "string") {
        mergedMap.set(inc.id, { ...inc, ...(mergedMap.get(inc.id) || {}) });
        meshyAssetsRestored++;
      }
    }
    await replaceMeshyRegistryDirect(Array.from(mergedMap.values()), "backup_restore");
  }

  let higgsfieldItemsRestored = 0;
  if (Array.isArray(data.openHiggsfieldGallery) && data.openHiggsfieldGallery.length > 0) {
    const { replaceOpenHiggsfieldGalleryDirect, listOpenHiggsfieldGalleryDirect } = await import(
      "./open-higgsfield.functions"
    );
    const existingHf = await listOpenHiggsfieldGalleryDirect({ includeDataUrls: false }).catch(
      () => [],
    );
    const hfMap = new Map<string, any>();
    for (const it of existingHf) {
      if (it && typeof it.id === "string") hfMap.set(it.id, it);
    }
    for (const inc of data.openHiggsfieldGallery) {
      if (inc && typeof inc.id === "string" && typeof inc.modelId === "string") {
        hfMap.set(inc.id, { ...inc, ...(hfMap.get(inc.id) || {}) });
        higgsfieldItemsRestored++;
      }
    }
    await replaceOpenHiggsfieldGalleryDirect(Array.from(hfMap.values()), "backup_restore");
  }

  const now = Date.now();
  emitStudioEvent({
    type: "jobs:changed",
    reason: "studio_backup_restored",
    timestamp: now,
  });
  emitStudioEvent({
    type: "autopilot:updated",
    status: "restored",
    timestamp: now,
  });

  return {
    restoredAtIso: new Date(now).toISOString(),
    historyRestored,
    analyticsRestored,
    jobsMetadataRestored,
    programSlotsRestored,
    assistantMessagesRestored,
    meshyAssetsRestored,
    higgsfieldItemsRestored,
    autopilotRestored,
    memoryRestored,
    shopAutoReplyRestored,
    integrityVerified,
  };
}

export const exportStudioBackupSnapshot = createServerFn({ method: "POST" })
  .validator((input?: { includeRawSecrets?: boolean; schemaVersion?: 3 | 4 }) => ({
    includeRawSecrets: Boolean(input?.includeRawSecrets),
    schemaVersion: (input?.schemaVersion === 3 ? 3 : 4) as 3 | 4,
  }))
  .handler(async ({ data }) => {
    return await exportStudioBackupSnapshotDirect(data);
  });

export const importStudioBackupSnapshot = createServerFn({ method: "POST" })
  .validator((input: { snapshot: unknown }) => {
    if (!input || input.snapshot === undefined || input.snapshot === null) {
      throw new Error("Липсва съдържание на архива за възстановяване.");
    }
    return input;
  })
  .handler(async ({ data }) => {
    return await importStudioBackupSnapshotDirect(data.snapshot);
  });
