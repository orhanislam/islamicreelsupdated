import React, { useState, useEffect } from "react";
import {
  SALAFI_PRO_WEEKLY_PROGRAM,
  PRO_30_DAY_GROWTH_PHASES,
  DAILY_POST_UPLOAD_PROTOCOL,
  AUDIENCE_DOUBTS_AND_QUESTIONS_BANK,
  SALAFI_VIRAL_MINI_SERIES,
  SALAFI_PROFILE_BIO_AND_PINNED_MATRIX,
  getTodayProgramSchedule,
  generateAbcHookVariants,
  buildCommentReplyStudioPrompt,
  generateTikTokSearchTriggerPack,
  diagnoseVideoMetrics,
  type WeeklyProgramSlot,
  type WeekdayKey,
  type AbcHookVariant,
} from "@/lib/viral-strategy";
import {
  runMultiWorkerPipeline,
  type MultiWorkerCollaborationResult,
} from "@/lib/team-pipeline.functions";
import { confirmAndGenerateVideo } from "@/lib/assistant.functions";
import {
  generateCarouselScript,
  type CarouselSlideData,
} from "@/lib/carousel.functions";
import { CarouselRendererButton } from "@/components/CarouselRendererButton";
import { PreRenderInspectorModal } from "@/components/PreRenderInspectorModal";
import {
  listAnalyticsLedger,
  recordVideoAnalyticsEntry,
  deleteAnalyticsLedgerEntry,
  type AnalyticsLedgerEntry,
  type AnalyticsLeaderboardSummary,
} from "@/lib/analytics-ledger.functions";
import {
  getWeeklyProgramProgress,
  updateWeeklyProgramProgress,
} from "@/lib/studio-db";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
} from "recharts";
import {
  getAutopilotConfig,
  updateAutopilotConfig,
  type AutopilotConfig,
} from "@/lib/autopilot.functions";
import { copyToClipboardFallback } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  Copy,
  Play,
  Loader2,
  TrendingUp,
  ShieldCheck,
  Bot,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Target,
  MessageSquare,
  Layers,
  Sliders,
  BarChart3,
  Search,
  Image as ImageIcon,
  Zap,
  Trash2,
  Trophy,
} from "lucide-react";

interface SalafiProGrowthProgramProps {
  onStartRender?: (proposal: any) => void;
  onLoadPromptToChat?: (promptText: string) => void;
  className?: string;
}

type ProgramSubTab = "weekly" | "qa_flywheel" | "mini_series" | "hook_lab" | "diagnostics";

const STORAGE_KEY_COMPLETED_SLOTS = "nur_pro_program_completed_slots_v1";

const METRIC_BADGE_STYLES: Record<string, string> = {
  "Shares & Comments": "bg-rose-500/15 text-rose-300 border-rose-500/35",
  "Saves (Bookmarks)": "bg-amber-500/15 text-amber-300 border-amber-500/35",
  "Watch Time & Completion": "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  "DM Sends": "bg-sky-500/15 text-sky-300 border-sky-500/35",
  "Rewatch Loop": "bg-violet-500/15 text-violet-300 border-violet-500/35",
};

export function SalafiProGrowthProgram({
  onStartRender,
  onLoadPromptToChat,
  className = "",
}: SalafiProGrowthProgramProps) {
  const initialSchedule = getTodayProgramSchedule();
  const [subTab, setSubTab] = useState<ProgramSubTab>("weekly");
  const [selectedDayFilter, setSelectedDayFilter] = useState<WeekdayKey | "all">(
    initialSchedule.todayProgram.dayKey,
  );
  const [sofiaTimeHm, setSofiaTimeHm] = useState<string>(initialSchedule.bulgarianTimeHm);
  const [todayKey, setTodayKey] = useState<WeekdayKey>(initialSchedule.todayProgram.dayKey);
  const [nextSlot, setNextSlot] = useState<WeeklyProgramSlot>(initialSchedule.nextSlot);

  const [completedSlots, setCompletedSlots] = useState<Record<string, boolean>>({});
  const [expandedSlotIds, setExpandedSlotIds] = useState<Record<string, boolean>>({});
  const [producingId, setProducingId] = useState<string | null>(null);
  const [producedResults, setProducedResults] = useState<Record<string, MultiWorkerCollaborationResult>>({});
  const [selectedAbVariantByKey, setSelectedAbVariantByKey] = useState<Record<string, "A" | "B" | "C">>({});
  const [renderingId, setRenderingId] = useState<string | null>(null);

  // Dual-Feed Carousel per slot
  const [generatingCarouselId, setGeneratingCarouselId] = useState<string | null>(null);
  const [slotCarousels, setSlotCarousels] = useState<Record<string, CarouselSlideData[]>>({});

  // Comment-to-Video Q&A Flywheel state
  const [customViewerQuestion, setCustomViewerQuestion] = useState<string>("");

  // A/B Hook & Search SEO Lab state
  const [labTopicInput, setLabTopicInput] = useState<string>(
    "[Коран 39:38] Защита от уроки и завист по пречистената Сунна",
  );

  // Interactive Algorithm Diagnostic Calculator + Persistent Analytics Ledger state
  const [diagTitle, setDiagTitle] = useState<string>(
    "[Коран 39:38] Опасната заблуда за защита от уроки",
  );
  const [diagAbVariant, setDiagAbVariant] = useState<"A" | "B" | "C">("A");
  const [diagNewFollowers, setDiagNewFollowers] = useState<number>(14);
  const [diagViews, setDiagViews] = useState<number>(650);
  const [diagDurationSec, setDiagDurationSec] = useState<number>(46);
  const [diagAvgWatchSec, setDiagAvgWatchSec] = useState<number>(21);
  const [diagCompletionPct, setDiagCompletionPct] = useState<number>(34);
  const [diagSavesShares, setDiagSavesShares] = useState<number>(9);
  const [ledgerEntries, setLedgerEntries] = useState<AnalyticsLedgerEntry[]>([]);
  const [ledgerSummary, setLedgerSummary] = useState<AnalyticsLeaderboardSummary | null>(null);
  const [savingLedger, setSavingLedger] = useState<boolean>(false);

  // Batch Day Producer & Pre-Render Broadcast Inspector state
  const [batchDayRunningKey, setBatchDayRunningKey] = useState<string | null>(null);
  const [batchProgressText, setBatchProgressText] = useState<string>("");
  const [inspectorContext, setInspectorContext] = useState<{
    itemId: string;
    proposal: any;
    markWeeklySlot?: boolean;
  } | null>(null);

  // Autopilot sync state
  const [autopilotCfg, setAutopilotCfg] = useState<AutopilotConfig | null>(null);
  const [syncingAutopilot, setSyncingAutopilot] = useState<boolean>(false);

  useEffect(() => {
    let localInitial: Record<string, boolean> = {};
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_COMPLETED_SLOTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          localInitial = parsed;
          setCompletedSlots(parsed);
        }
      }
    } catch {}

    // Cross-device server sync (PC <-> iPhone) for 7-Day Weekly Program slots
    getWeeklyProgramProgress()
      .then(async (srv) => {
        const srvSlots = srv?.completedSlots || {};
        const localKeys = Object.keys(localInitial).filter((k) => localInitial[k]);
        const missingOnServer = localKeys.some((k) => !srvSlots[k]);
        if (missingOnServer) {
          const mergedRes = await updateWeeklyProgramProgress({
            data: { completedSlots: { ...srvSlots, ...localInitial } },
          });
          setCompletedSlots(mergedRes.completedSlots);
          try {
            window.localStorage.setItem(
              STORAGE_KEY_COMPLETED_SLOTS,
              JSON.stringify(mergedRes.completedSlots),
            );
          } catch {}
        } else {
          setCompletedSlots(srvSlots);
          try {
            window.localStorage.setItem(STORAGE_KEY_COMPLETED_SLOTS, JSON.stringify(srvSlots));
          } catch {}
        }
      })
      .catch(() => {});

    getAutopilotConfig()
      .then((cfg) => setAutopilotCfg(cfg))
      .catch(() => {});

    listAnalyticsLedger()
      .then((res) => {
        setLedgerEntries(res.entries || []);
        setLedgerSummary(res.summary || null);
      })
      .catch(() => {});

    const timer = setInterval(() => {
      const cur = getTodayProgramSchedule();
      setSofiaTimeHm(cur.bulgarianTimeHm);
      setTodayKey(cur.todayProgram.dayKey);
      setNextSlot(cur.nextSlot);
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  const toggleSlotCompleted = (slotId: string, forceValue?: boolean) => {
    setCompletedSlots((prev) => {
      const nextVal = forceValue !== undefined ? forceValue : !prev[slotId];
      const updated = { ...prev };
      if (nextVal) updated[slotId] = true;
      else delete updated[slotId];
      try {
        window.localStorage.setItem(STORAGE_KEY_COMPLETED_SLOTS, JSON.stringify(updated));
      } catch {}
      updateWeeklyProgramProgress({
        data: { slotId, completed: nextVal },
      }).catch(() => {});
      return updated;
    });
  };

  const handleResetWeekProgress = () => {
    setCompletedSlots({});
    try {
      window.localStorage.removeItem(STORAGE_KEY_COMPLETED_SLOTS);
    } catch {}
    updateWeeklyProgramProgress({ data: { resetAll: true } }).catch(() => {});
    toast.success("Седмичният прогрес е нулиран на всички устройства за новата седмица!");
  };

  const handleSyncAutopilotToProSchedule = async (postMode?: "SELF_ONLY" | "DIRECT_POST") => {
    setSyncingAutopilot(true);
    try {
      const nextMode = postMode || autopilotCfg?.tiktokPostMode || "SELF_ONLY";
      const updated = await updateAutopilotConfig({
        data: {
          enabled: true,
          scheduleTimes: ["14:00", "20:15"],
          videosPerRun: 1,
          contentMode: "explained_mix",
          uploadPostEnabled: true,
          uploadPostPlatforms: ["tiktok", "instagram", "youtube"],
          tiktokPostMode: nextMode,
        },
      });
      setAutopilotCfg(updated);
      toast.success(
        `Професионалната програма (14:00 и 20:15 ч. • ${nextMode === "DIRECT_POST" ? "Директно публикуване" : "Чернова за преглед"}) е активирана в Автопилота!`,
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при синхронизиране на Автопилота.");
    } finally {
      setSyncingAutopilot(false);
    }
  };

  const handleProduceItem = async (params: {
    itemId: string;
    prompt: string;
    sourcePreference?: "auto" | "quran" | "hadith";
    labelBg: string;
  }) => {
    if (producingId) return;
    setProducingId(params.itemId);
    try {
      toast.message(`🎬 5-членният екип изработва: „${params.labelBg}“...`);
      const res = await runMultiWorkerPipeline({
        data: {
          topic: params.prompt,
          sourcePreference: params.sourcePreference || "auto",
        },
      });
      setProducedResults((prev) => ({ ...prev, [params.itemId]: res }));
      setExpandedSlotIds((prev) => ({ ...prev, [params.itemId]: true }));
      toast.success(
        `Сценарият е готов и 100% одитиран! (Retention Score: ${res.viralMetrics?.retentionScore || 96}/100)`,
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при генериране на сценария.");
    } finally {
      setProducingId(null);
    }
  };

  const handleApplyAbVariantToResult = (itemId: string, variant: AbcHookVariant) => {
    setSelectedAbVariantByKey((prev) => ({ ...prev, [itemId]: variant.variantKey }));
    setProducedResults((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      const immutableBaseTitle =
        (existing.finalProposal as any)?._baseAbTitle ||
        existing.finalProposal?.title ||
        existing.seoWorker?.seoTitle ||
        "";
      const updatedProposal = {
        ...existing.finalProposal,
        _baseAbTitle: immutableBaseTitle,
        title: variant.bannerTitleBg,
        scriptWorkflow: existing.finalProposal.scriptWorkflow
          ? {
              ...existing.finalProposal.scriptWorkflow,
              hookQuestion: variant.hookQuestionBg,
            }
          : undefined,
      };
      return {
        ...prev,
        [itemId]: {
          ...existing,
          copywriter: {
            ...existing.copywriter,
            hookQuestion: variant.hookQuestionBg,
          },
          finalProposal: updatedProposal,
        },
      };
    });
    toast.success(`Приложен Вариант ${variant.variantKey} (Горен банер + 2-сек. кука)!`);
  };

  const handleRenderProducedProposal = async (itemId: string, proposal: any, markWeeklySlot?: boolean) => {
    setRenderingId(itemId);
    try {
      if (onStartRender) {
        await onStartRender(proposal);
      } else {
        const res = await confirmAndGenerateVideo({ data: { proposal } });
        toast.success(
          `Видеото се рендира автономно на сървъра! (Job ID: ${res?.jobId || "активно"})`,
        );
      }
      if (markWeeklySlot) {
        toggleSlotCompleted(itemId, true);
      }
    } catch (err: any) {
      toast.error(err?.message || "Грешка при стартиране на рендера.");
    } finally {
      setRenderingId(null);
    }
  };

  const handleBatchProduceDaySlots = async (dayKey: WeekdayKey, slots: readonly WeeklyProgramSlot[]) => {
    if (batchDayRunningKey || producingId) return;
    setBatchDayRunningKey(dayKey);
    try {
      for (let i = 0; i < slots.length; i++) {
        const sl = slots[i];
        setBatchProgressText(`Слот ${i + 1}/${slots.length} (${sl.timeHm} ч.)`);
        toast.message(`⚡ Пакетно производство (${i + 1}/${slots.length}): „${sl.bannerTitleBg}“...`);
        const res = await runMultiWorkerPipeline({
          data: {
            topic: sl.studioPromptBg,
            sourcePreference: sl.sourcePreference,
          },
        });
        setProducedResults((prev) => ({ ...prev, [sl.id]: res }));
        setExpandedSlotIds((prev) => ({ ...prev, [sl.id]: true }));
        await confirmAndGenerateVideo({
          data: { proposal: res.finalProposal, force: true },
        });
        toggleSlotCompleted(sl.id, true);
      }
      toast.success(
        `✅ И двата слота за деня са генерирани и изпратени за 1080p сървърен рендер! Проверете раздел „Изтегляния“.`,
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при пакетното производство.");
    } finally {
      setBatchDayRunningKey(null);
      setBatchProgressText("");
    }
  };

  const handleSaveAnalyticsLedgerEntry = async () => {
    if (savingLedger) return;
    setSavingLedger(true);
    try {
      const res = await recordVideoAnalyticsEntry({
        data: {
          videoTitle: diagTitle,
          abVariant: diagAbVariant,
          durationSec: diagDurationSec,
          views: diagViews,
          avgWatchSec: diagAvgWatchSec,
          completionRatePct: diagCompletionPct,
          savesAndSharesCount: diagSavesShares,
          newFollowers: diagNewFollowers,
        },
      });
      setLedgerEntries(res.entries);
      setLedgerSummary(res.summary);
      toast.success(
        "📊 Резултатът е записан и AI Копирайтърът обнови паметта си по най-печелившите куки!",
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при запис на аналитиката.");
    } finally {
      setSavingLedger(false);
    }
  };

  const handleDeleteLedgerItem = async (id: string) => {
    try {
      const res = await deleteAnalyticsLedgerEntry({ data: { id } });
      setLedgerEntries(res.entries);
      setLedgerSummary(res.summary);
      toast.success("Записът е изтрит от аналитичния дневник.");
    } catch {
      toast.error("Грешка при изтриване на записа.");
    }
  };

  const handleGenerateSlotCarousel = async (slot: WeeklyProgramSlot) => {
    if (generatingCarouselId) return;
    setGeneratingCarouselId(slot.id);
    try {
      toast.message(`📱 Генериране на 4-слайдов Таухид Карусел за слот ${slot.timeHm} ч....`);
      const slides = await generateCarouselScript({
        data: { topic: `${slot.bannerTitleBg} — ${slot.hookPreviewBg}` },
      });
      setSlotCarousels((prev) => ({ ...prev, [slot.id]: slides }));
      toast.success("4-слайдовият вирален карусел е готов за сваляне (ZIP / PNG / Видео)!");
    } catch (err: any) {
      toast.error(err?.message || "Грешка при генериране на карусела.");
    } finally {
      setGeneratingCarouselId(null);
    }
  };

  const handleCopyFullWeeklyPlan = () => {
    const lines: string[] = [
      "📅 7-ДНЕВНА ПРОФЕСИОНАЛНА САЛАФИ & МАРКЕТИНГ ПРОГРАМА [Nur Growth OS 2.0]",
      "Цел: Експлозивни органични гледания (Watch Time >100%, Saves, Shares, TikTok Search) при 100% чист Таухид и Сахих Сунна",
      "",
    ];
    for (const day of SALAFI_PRO_WEEKLY_PROGRAM) {
      lines.push(`=== ${day.dayNameBg.toUpperCase()} (${day.strategicThemeBg}) ===`);
      for (const s of day.slots) {
        const searchPack = generateTikTokSearchTriggerPack({ title: s.bannerTitleBg });
        lines.push(`• ${s.timeHm} ч. [${s.scriptureRefBg}] ${s.bannerTitleBg}`);
        lines.push(`  Рубрика: ${s.seriesNameBg} | Цел: ${s.targetMetric} | Синя Търсачка: "${searchPack.blueSearchPhraseBg}"`);
        lines.push(`  Кука (0-2s): ${s.hookPreviewBg}`);
        lines.push(`  Контекст за студиото: ${s.studioPromptBg}`);
        lines.push(`  Първи Закачен Коментар: ${s.pinnedCommentBg.replace(/\n/g, " ")}`);
        lines.push("");
      }
    }
    copyToClipboardFallback(
      lines.join("\n"),
      "Цялата 7-дневна професионална програма (14 слота + Search SEO) е копирана! 📋",
    );
  };

  const completedCount = Object.values(completedSlots).filter(Boolean).length;
  const totalSlots = SALAFI_PRO_WEEKLY_PROGRAM.length * 2; // 14 slots
  const progressPct = Math.round((completedCount / totalSlots) * 100);

  const visibleDays =
    selectedDayFilter === "all"
      ? SALAFI_PRO_WEEKLY_PROGRAM
      : SALAFI_PRO_WEEKLY_PROGRAM.filter((d) => d.dayKey === selectedDayFilter);

  const todayProgramObj =
    SALAFI_PRO_WEEKLY_PROGRAM.find((d) => d.dayKey === todayKey) || SALAFI_PRO_WEEKLY_PROGRAM[0];

  const labAbVariants = generateAbcHookVariants({ topicOrTitle: labTopicInput });
  const labSearchPack = generateTikTokSearchTriggerPack({ title: labTopicInput });
  const liveDiagnosis = diagnoseVideoMetrics({
    views: diagViews,
    durationSec: diagDurationSec,
    avgWatchSec: diagAvgWatchSec,
    completionRatePct: diagCompletionPct,
    savesAndSharesCount: diagSavesShares,
  });

  // Reusable Result Card for any produced video (Weekly Slot, Q&A Reply, Mini-Series Episode, or Hook Lab)
  const renderProducedDeliverable = (
    itemId: string,
    scriptureRefHint?: string,
    markWeeklySlot?: boolean,
  ) => {
    const result = producedResults[itemId];
    if (!result) return null;
    const isRendering = renderingId === itemId;
    const baseAbTitle =
      (result.finalProposal as any)?._baseAbTitle ||
      result.finalProposal?.title ||
      result.seoWorker.seoTitle;
    const abVariants = generateAbcHookVariants({
      topicOrTitle: baseAbTitle,
      scriptureRef: scriptureRefHint,
    });
    const activeVar = selectedAbVariantByKey[itemId];
    const searchPack = generateTikTokSearchTriggerPack({
      title: result.finalProposal?.title || "",
      explanation: result.copywriter.explanation,
    });

    return (
      <div className="rounded-xl border-2 border-emerald-500/55 bg-emerald-950/30 p-3.5 space-y-3 text-xs animate-in fade-in duration-200">
        <div className="flex items-center justify-between flex-wrap gap-1.5 border-b border-emerald-500/25 pb-2">
          <span className="font-extrabold text-emerald-300 flex items-center gap-1.5">
            <ShieldCheck className="size-4" />
            Готов 100% Салафи Сценарий ({result.copywriter.wordCount} думи • ~{result.copywriter.estimatedDurationSec}s)
          </span>
          {result.viralMetrics && (
            <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
              Retention Score: {result.viralMetrics.retentionScore}/100
            </span>
          )}
        </div>

        {/* Live A/B/C Hook Switcher right before MP4 render */}
        <div className="rounded-lg bg-black/45 border border-amber-500/30 p-2.5 space-y-1.5">
          <span className="text-[10px] font-mono uppercase font-bold text-amber-300 block">
            ⚖️ Избери A/B/C Кука & Банер преди рендиране:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {abVariants.map((v) => (
              <button
                key={v.variantKey}
                type="button"
                onClick={() => handleApplyAbVariantToResult(itemId, v)}
                className={`text-left rounded-lg border p-2 transition cursor-pointer ${
                  activeVar === v.variantKey
                    ? "border-amber-400 bg-amber-500/20 text-white"
                    : "border-border/60 bg-background/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-amber-300">Вариант {v.variantKey}</span>
                  <span className="font-mono text-emerald-400">{v.predictedStopRatePct}% Stop</span>
                </div>
                <p className="text-[10px] line-clamp-2 mt-0.5">{v.hookQuestionBg}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1 text-[11px]">
          <p className="text-amber-200 font-bold">
            Горен банер: {result.finalProposal?.title}
          </p>
          <p className="text-foreground/95">
            <strong>1. Кука (0–2s):</strong> {result.copywriter.hookQuestion}
          </p>
          <p className="text-foreground/95">
            <strong>2. Далил:</strong> „{result.copywriter.dalilText}“ ({result.copywriter.dalilSource})
          </p>
          <p className="text-muted-foreground">
            <strong>3. Шарх:</strong> {result.copywriter.explanation}
          </p>
          <p className="text-emerald-300/90">
            <strong>4. Лууп Финал:</strong> {result.copywriter.actionStep}
          </p>
        </div>

        {/* TikTok Blue Search Bar Trigger */}
        <div className="rounded-lg bg-sky-950/35 border border-sky-500/30 px-2.5 py-1.5 flex items-center justify-between gap-2 flex-wrap text-[11px]">
          <span className="text-sky-300 font-medium">
            🔍 Синя Търсачка: <strong>„{searchPack.blueSearchPhraseBg}“</strong>
          </span>
          <button
            type="button"
            onClick={() =>
              copyToClipboardFallback(
                searchPack.commentVelocityRepliesBg.join("\n\n"),
                "3-те готови отговора за коментари са копирани!",
              )
            }
            className="text-[10px] font-bold text-sky-300 hover:underline cursor-pointer"
          >
            Копирай 3 отговора за коментари
          </button>
        </div>

        <div className="flex items-center gap-2 pt-1 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setInspectorContext({
                itemId,
                proposal: result.finalProposal,
                markWeeklySlot,
              })
            }
            className="rounded-xl text-xs font-bold border-amber-500/50 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 cursor-pointer"
          >
            <Sliders className="size-3.5 mr-1.5 text-amber-400" />
            Режисьорски Инспектор (9:16)
          </Button>
          <Button
            size="sm"
            disabled={isRendering}
            onClick={() =>
              handleRenderProducedProposal(itemId, result.finalProposal, markWeeklySlot)
            }
            className="rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white shadow cursor-pointer"
          >
            {isRendering ? (
              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
            ) : (
              <Play className="size-3.5 mr-1.5" />
            )}
            🎬 Рендирай MP4 на Сървъра
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              copyToClipboardFallback(
                result.seoWorker.caption,
                "TikTok описанието е копирано!",
              )
            }
            className="rounded-xl text-xs cursor-pointer"
          >
            <Copy className="size-3 mr-1" />
            TikTok Текст
          </Button>
          {result.seoWorker.pinnedComment && (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                copyToClipboardFallback(
                  result.seoWorker.pinnedComment || "",
                  "Закаченият коментар е копиран! 📌",
                )
              }
              className="rounded-xl text-xs border-emerald-500/40 text-emerald-300 cursor-pointer"
            >
              <Copy className="size-3 mr-1" />
              Закачен Коментар
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 1. EXECUTIVE GROWTH OS COMMAND HEADER */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-500/45 bg-gradient-to-br from-emerald-950/65 via-neutral-950 to-amber-950/40 p-5 sm:p-6 shadow-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-emerald-500/25 pb-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300">
              <TrendingUp className="size-3.5 text-emerald-300" />
              <span>Nur Growth OS 2.0 • 100% Salafi Manhaj & TikTok Explosion Engine ({sofiaTimeHm} ч.)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Calendar className="size-6 text-amber-400 shrink-0" />
              <span>Пълна Професионална Програма за Гледания</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 max-w-3xl leading-relaxed">
              Обединява <strong>14 Седмични Видео Слота + Карусели</strong>, <strong>Видео-Отговори на Зрителски Въпроси</strong>, <strong>4 Трилогии (Сериали за Последователи)</strong>, <strong>A/B Куки & Синя Търсачка</strong> и <strong>Алгоритмичен Диагностик</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyFullWeeklyPlan}
              className="rounded-xl text-xs font-bold border-amber-500/40 text-amber-200 hover:bg-amber-500/15 cursor-pointer"
            >
              <Copy className="size-3.5 mr-1.5" />
              Копирай Цялата Програма
            </Button>
            {completedCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetWeekProgress}
                className="rounded-xl text-xs text-neutral-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="size-3.5 mr-1" />
                Нова седмица
              </Button>
            )}
          </div>
        </div>

        {/* Today's Priority Slot + Autopilot Sync */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rounded-2xl border border-amber-500/40 bg-black/55 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                🎯 СЛЕДВАЩ ЗЛАТЕН СЛОТ ДНЕС • {todayProgramObj.dayNameBg} ({nextSlot.timeHm} ч.)
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  METRIC_BADGE_STYLES[nextSlot.targetMetric] || ""
                }`}
              >
                Цел: {nextSlot.targetMetric}
              </span>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                {nextSlot.bannerTitleBg}
              </h3>
              <p className="text-xs text-emerald-300 font-medium mt-1">
                Кука (0–2 сек.): „{nextSlot.hookPreviewBg}“
              </p>
              <p className="text-[11px] text-neutral-400 mt-1">{nextSlot.whyItGoesViralBg}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                onClick={() => {
                  setSubTab("weekly");
                  setSelectedDayFilter(todayKey);
                  handleProduceItem({
                    itemId: nextSlot.id,
                    prompt: nextSlot.studioPromptBg,
                    sourcePreference: nextSlot.sourcePreference,
                    labelBg: nextSlot.bannerTitleBg,
                  });
                }}
                disabled={producingId === nextSlot.id}
                className="rounded-xl text-xs font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg cursor-pointer"
              >
                {producingId === nextSlot.id ? (
                  <>
                    <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                    Екипът изработва слота...
                  </>
                ) : (
                  <>
                    <Sparkles className="size-3.5 mr-1.5 text-amber-300" />
                    🎬 Изработи Днешния Слот Сега
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSubTab("weekly");
                  setSelectedDayFilter(todayKey);
                  handleGenerateSlotCarousel(nextSlot);
                }}
                disabled={generatingCarouselId === nextSlot.id}
                className="rounded-xl text-xs font-semibold border-amber-500/40 text-amber-200 hover:bg-amber-500/15 cursor-pointer"
              >
                {generatingCarouselId === nextSlot.id ? (
                  <Loader2 className="size-3.5 mr-1 animate-spin" />
                ) : (
                  <ImageIcon className="size-3.5 mr-1 text-amber-300" />
                )}
                4-Слайдов Карусел
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  copyToClipboardFallback(
                    nextSlot.pinnedCommentBg,
                    "Първият закачен коментар е копиран! 📌",
                  )
                }
                className="rounded-xl text-xs font-semibold border-emerald-500/40 text-emerald-300 cursor-pointer"
              >
                <Copy className="size-3.5 mr-1" />
                Закачен Коментар
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-emerald-500/30 bg-black/55 p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Target className="size-4 text-emerald-400" />
                  Седмична Дисциплина (Истикама):
                </span>
                <span className="font-mono font-bold text-emerald-300">
                  {completedCount} / {totalSlots} слота ({progressPct}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-neutral-800 overflow-hidden border border-neutral-700">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 transition-all duration-500"
                  style={{ width: `${Math.max(4, progressPct)}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Bot className="size-4" />
                  24/7 Автопилот Синхронизация:
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/60 border border-amber-500/30 text-amber-200">
                  {autopilotCfg?.scheduleTimes?.join(" & ") || "14:00 & 20:15"} •{" "}
                  {autopilotCfg?.tiktokPostMode === "DIRECT_POST" ? "ДИРЕКТЕН ПОСТ" : "ЧЕРНОВА"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                <Button
                  size="sm"
                  disabled={syncingAutopilot}
                  onClick={() => handleSyncAutopilotToProSchedule("DIRECT_POST")}
                  className="h-7 px-2.5 rounded-lg text-[11px] font-bold bg-amber-500 hover:bg-amber-400 text-black cursor-pointer"
                >
                  {syncingAutopilot ? (
                    <Loader2 className="size-3 animate-spin mr-1" />
                  ) : (
                    <Sparkles className="size-3 mr-1" />
                  )}
                  Активирай 24/7 (Директен Пост)
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={syncingAutopilot}
                  onClick={() => handleSyncAutopilotToProSchedule("SELF_ONLY")}
                  className="h-7 px-2.5 rounded-lg text-[11px] font-semibold border-amber-500/40 text-amber-200 hover:bg-amber-500/15 cursor-pointer"
                >
                  Като Чернова (SELF_ONLY)
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* 5 MODULE SUB-NAVIGATION BAR */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-500/20">
          {[
            { id: "weekly" as const, icon: Calendar, label: "1. 7-Дневен График (14 Слота)" },
            { id: "qa_flywheel" as const, icon: MessageSquare, label: "2. Видео-Отговор на Коментар" },
            { id: "mini_series" as const, icon: Layers, label: "3. 3-Частови Сериали (4 Трилогии)" },
            { id: "hook_lab" as const, icon: Sliders, label: "4. A/B Куки & Синя Търсачка" },
            { id: "diagnostics" as const, icon: BarChart3, label: "5. Диагностик & 30-Дневен План" },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  active
                    ? "bg-white text-black border-white shadow-md"
                    : "bg-black/45 text-neutral-300 border-white/15 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          SUB-TAB 1: 7-DAY WEEKLY SCHEDULE (14 SLOTS + VIDEO & CAROUSEL 2-IN-1)
         ===================================================================== */}
      {subTab === "weekly" && (
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 flex-wrap">
            {SALAFI_PRO_WEEKLY_PROGRAM.map((d) => {
              const isToday = d.dayKey === todayKey;
              const isSelected = selectedDayFilter === d.dayKey;
              const dayDoneCount = d.slots.filter((s) => completedSlots[s.id]).length;

              return (
                <button
                  key={d.dayKey}
                  type="button"
                  onClick={() => setSelectedDayFilter(d.dayKey)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                    isSelected
                      ? "bg-emerald-600 text-white border-emerald-400 shadow-md"
                      : isToday
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/50 hover:bg-amber-500/25"
                      : "bg-card/70 text-muted-foreground border-border/60 hover:text-foreground"
                  }`}
                >
                  <span>{d.dayKey === "fri" ? `🕌 ${d.shortNameBg}` : d.dayNameBg}</span>
                  {isToday && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-400 text-black font-extrabold uppercase">
                      Днес
                    </span>
                  )}
                  {dayDoneCount > 0 && (
                    <span className="text-[10px] font-mono text-emerald-300">
                      ({dayDoneCount}/2 ✓)
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSelectedDayFilter("all")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                selectedDayFilter === "all"
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : "bg-secondary/40 text-foreground border-border/60 hover:bg-secondary/80"
              }`}
            >
              📅 Всички 7 Дни (14 Слота)
            </button>
          </div>

          <div className="space-y-6">
            {visibleDays.map((day) => {
              const isToday = day.dayKey === todayKey;

              return (
                <Card
                  key={day.dayKey}
                  className={`p-4 sm:p-5 rounded-2xl space-y-4 border ${
                    isToday
                      ? "border-emerald-500/60 bg-gradient-to-br from-emerald-950/25 via-card to-card shadow-lg"
                      : "border-border/80 bg-card/60"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base sm:text-lg font-extrabold text-foreground flex items-center gap-2">
                        <span>{day.dayNameBg}</span>
                        {isToday && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono uppercase">
                            Активен Днес
                          </span>
                        )}
                      </h3>
                      <span className="text-xs text-muted-foreground">• {day.strategicThemeBg}</span>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-[11px] font-mono text-muted-foreground">
                        Златни часове: {day.slots[0].timeHm} ч. & {day.slots[1].timeHm} ч.
                      </span>
                      <Button
                        size="sm"
                        disabled={Boolean(batchDayRunningKey)}
                        onClick={() => handleBatchProduceDaySlots(day.dayKey, day.slots)}
                        className="h-8 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-400 hover:to-emerald-500 text-zinc-950 shadow cursor-pointer"
                      >
                        {batchDayRunningKey === day.dayKey ? (
                          <>
                            <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                            {batchProgressText || "Пакетна обработка..."}
                          </>
                        ) : (
                          <>
                            <Zap className="size-3.5 mr-1" />
                            Подготви 2-та Слота Пакетно
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {day.slots.map((slot) => {
                      const isDone = Boolean(completedSlots[slot.id]);
                      const isExpanded = Boolean(expandedSlotIds[slot.id]);
                      const isProducing = producingId === slot.id;
                      const carouselSlides = slotCarousels[slot.id];
                      const searchPack = generateTikTokSearchTriggerPack({ title: slot.bannerTitleBg });

                      return (
                        <div
                          key={slot.id}
                          className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3.5 transition-all ${
                            isDone
                              ? "border-emerald-500/50 bg-emerald-950/20"
                              : "border-border/70 bg-background/70 hover:border-primary/40"
                          }`}
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-secondary text-foreground border border-border/60 font-mono">
                                  <Clock className="size-3 text-amber-400" />
                                  {slot.timeHm} ч.
                                </span>
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/25">
                                  {slot.sourcePreference === "quran" ? "📖 Коран + Тефсир" : "📜 Сахих Хадис"}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                    METRIC_BADGE_STYLES[slot.targetMetric] || ""
                                  }`}
                                >
                                  {slot.targetMetric}
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => toggleSlotCompleted(slot.id)}
                                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border cursor-pointer transition ${
                                  isDone
                                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50"
                                    : "bg-secondary/50 text-muted-foreground border-border hover:text-foreground"
                                }`}
                              >
                                <CheckCircle2 className="size-3.5" />
                                <span>{isDone ? "Изпълнено" : "Отбележи"}</span>
                              </button>
                            </div>

                            <div>
                              <span className="text-[10px] uppercase tracking-wider font-mono font-bold text-amber-400">
                                {slot.seriesNameBg} • {slot.scriptureRefBg}
                              </span>
                              <h4 className="text-sm sm:text-base font-extrabold text-foreground mt-0.5 leading-snug">
                                {slot.bannerTitleBg}
                              </h4>
                            </div>

                            <div className="rounded-xl bg-secondary/35 border border-border/60 p-2.5 text-xs space-y-1">
                              <span className="text-[10px] font-mono uppercase font-bold text-emerald-400 block">
                                Кука в първите 2 секунди:
                              </span>
                              <p className="text-foreground/95 font-medium leading-relaxed">
                                „{slot.hookPreviewBg}“
                              </p>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-[11px] text-sky-300/90 bg-sky-950/25 border border-sky-500/25 rounded-lg px-2.5 py-1">
                              <span className="truncate">
                                🔍 Синя Търсачка: <strong>{searchPack.blueSearchPhraseBg}</strong>
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  copyToClipboardFallback(
                                    searchPack.blueSearchPhraseBg,
                                    "Ключовата фраза за TikTok Search е копирана!",
                                  )
                                }
                                className="text-[10px] font-bold underline shrink-0 cursor-pointer"
                              >
                                Копирай
                              </button>
                            </div>

                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                              <strong className="text-foreground/90">Маркетинг логика:</strong>{" "}
                              {slot.whyItGoesViralBg}
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSlotIds((prev) => ({
                                  ...prev,
                                  [slot.id]: !prev[slot.id],
                                }))
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="size-3.5" />
                                  Скрий контекста и Първия Закачен Коментар
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="size-3.5" />
                                  Виж контекста и Първия Закачен Коментар
                                </>
                              )}
                            </button>

                            {isExpanded && (
                              <div className="space-y-2.5 pt-1">
                                <div className="rounded-xl bg-neutral-950/70 border border-border/60 p-3 text-xs space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono uppercase font-bold text-amber-300">
                                      📋 Пълен Контекст за Студиото:
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        copyToClipboardFallback(
                                          slot.studioPromptBg,
                                          "Контекстът е копиран!",
                                        )
                                      }
                                      className="text-[10px] font-bold text-amber-300 hover:underline cursor-pointer"
                                    >
                                      Копирай
                                    </button>
                                  </div>
                                  <p className="text-muted-foreground leading-relaxed">
                                    {slot.studioPromptBg}
                                  </p>
                                </div>

                                <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 text-xs space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono uppercase font-bold text-emerald-300">
                                      💬 Първи Закачен Коментар:
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        copyToClipboardFallback(
                                          slot.pinnedCommentBg,
                                          "Закаченият коментар е копиран! 📌",
                                        )
                                      }
                                      className="text-[10px] font-bold text-emerald-300 hover:underline cursor-pointer"
                                    >
                                      Копирай
                                    </button>
                                  </div>
                                  <p className="text-foreground/90 whitespace-pre-line leading-relaxed">
                                    {slot.pinnedCommentBg}
                                  </p>
                                </div>
                              </div>
                            )}

                            {/* Produced Video Script + A/B Switcher */}
                            {renderProducedDeliverable(slot.id, slot.scriptureRefBg, true)}

                            {/* Produced 4-Slide Swipe Carousel */}
                            {carouselSlides && (
                              <div className="rounded-xl border border-amber-500/45 bg-amber-950/20 p-3 space-y-2">
                                <span className="text-xs font-bold text-amber-300 block">
                                  📱 Готов 4-Слайдов Вирален Карусел (За TikTok Photo Mode):
                                </span>
                                <CarouselRendererButton
                                  slides={carouselSlides}
                                  title={slot.bannerTitleBg}
                                />
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-border/50 flex-wrap">
                            <Button
                              size="sm"
                              disabled={isProducing}
                              onClick={() =>
                                handleProduceItem({
                                  itemId: slot.id,
                                  prompt: slot.studioPromptBg,
                                  sourcePreference: slot.sourcePreference,
                                  labelBg: slot.bannerTitleBg,
                                })
                              }
                              className="rounded-xl text-xs font-bold bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer flex-1 min-w-[165px]"
                            >
                              {isProducing ? (
                                <>
                                  <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                                  Изработване...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="size-3.5 mr-1.5" />
                                  🎬 Видео (5 Работници)
                                </>
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={generatingCarouselId === slot.id}
                              onClick={() => handleGenerateSlotCarousel(slot)}
                              className="rounded-xl text-xs font-semibold border-amber-500/40 text-amber-300 hover:bg-amber-500/10 cursor-pointer"
                            >
                              {generatingCarouselId === slot.id ? (
                                <Loader2 className="size-3.5 mr-1 animate-spin" />
                              ) : (
                                <ImageIcon className="size-3.5 mr-1" />
                              )}
                              Карусел
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                copyToClipboardFallback(slot.studioPromptBg, "Контекстът е копиран!");
                                if (onLoadPromptToChat) onLoadPromptToChat(slot.studioPromptBg);
                              }}
                              className="rounded-xl text-xs font-semibold cursor-pointer"
                            >
                              <Copy className="size-3.5 mr-1" />
                              Контекст
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 2: COMMENT-TO-VIDEO VIRAL FLYWHEEL (Q&A DOUBT RESPONDER)
         ===================================================================== */}
      {subTab === "qa_flywheel" && (
        <div className="space-y-5">
          <Card className="border-2 border-emerald-500/45 bg-card/75 p-5 rounded-2xl space-y-4">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-extrabold text-foreground flex items-center gap-2">
                <MessageSquare className="size-5 text-emerald-400" />
                <span>Вирален Маховик: Превърни Всеки Зрителски Коментар в Хитово Видео</span>
              </h3>
              <p className="text-xs text-muted-foreground">
                В TikTok видеата, които отговарят на реален въпрос или съмнение от коментарите, получават до <strong>5× по-силна дискусия</strong>. Постави въпрос от твой зрител или избери от най-горещите балкански въпроси по-долу:
              </p>
            </div>

            <div className="space-y-2.5">
              <Textarea
                value={customViewerQuestion}
                onChange={(e) => setCustomViewerQuestion(e.target.value)}
                placeholder="Постави тук коментар или въпрос на зрител (напр. „Може ли да чета Коран от телефона без абдест?“ или „Защо изпитвам тревога дори след дуа?“)..."
                rows={2}
                className="rounded-xl text-xs"
              />
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  disabled={!customViewerQuestion.trim() || producingId === "custom_qa"}
                  onClick={() =>
                    handleProduceItem({
                      itemId: "custom_qa",
                      prompt: buildCommentReplyStudioPrompt(customViewerQuestion),
                      sourcePreference: "auto",
                      labelBg: customViewerQuestion.slice(0, 50),
                    })
                  }
                  className="rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                >
                  {producingId === "custom_qa" ? (
                    <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                  ) : (
                    <Sparkles className="size-3.5 mr-1.5" />
                  )}
                  🎬 Създай Видео-Отговор с 5 Работници
                </Button>
                {customViewerQuestion.trim() && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      copyToClipboardFallback(
                        buildCommentReplyStudioPrompt(customViewerQuestion),
                        "Промптът за видео-отговор е копиран!",
                      )
                    }
                    className="rounded-xl text-xs cursor-pointer"
                  >
                    <Copy className="size-3.5 mr-1" />
                    Копирай Промпта
                  </Button>
                )}
              </div>

              {renderProducedDeliverable("custom_qa")}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {AUDIENCE_DOUBTS_AND_QUESTIONS_BANK.map((qa) => {
              const qaPrompt = buildCommentReplyStudioPrompt(
                qa.viewerQuestionBg,
                qa.salafiAnswerAngleBg,
                qa.dalilRefBg,
              );
              const isProd = producingId === qa.id;

              return (
                <Card
                  key={qa.id}
                  className="border border-border/75 bg-card/65 p-4 rounded-2xl flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                        {qa.categoryBadgeBg} • {qa.dalilRefBg}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-amber-300">
                        Viral Потенциал: {qa.viralPotentialScore}%
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-foreground leading-snug">
                      „{qa.viewerQuestionBg}“
                    </h4>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      <strong className="text-foreground/90">Салафи посока:</strong>{" "}
                      {qa.salafiAnswerAngleBg}
                    </p>
                    {renderProducedDeliverable(qa.id, qa.dalilRefBg)}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                    <Button
                      size="sm"
                      disabled={isProd}
                      onClick={() =>
                        handleProduceItem({
                          itemId: qa.id,
                          prompt: qaPrompt,
                          sourcePreference: qa.sourcePreference,
                          labelBg: qa.viewerQuestionBg,
                        })
                      }
                      className="rounded-xl text-xs font-bold flex-1 cursor-pointer"
                    >
                      {isProd ? (
                        <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                      ) : (
                        <Sparkles className="size-3.5 mr-1.5" />
                      )}
                      🎬 Изработи Видео-Отговор
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboardFallback(qaPrompt, "Контекстът за отговора е копиран!")}
                      className="rounded-xl text-xs cursor-pointer"
                    >
                      <Copy className="size-3.5" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 3: 4 BINGE-WORTHY 3-PART SALAFI MINI-SERIES (12 EPISODES)
         ===================================================================== */}
      {subTab === "mini_series" && (
        <div className="space-y-6">
          {SALAFI_VIRAL_MINI_SERIES.map((series) => (
            <Card
              key={series.id}
              className="border border-amber-500/35 bg-card/70 p-5 rounded-2xl space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/60 pb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-extrabold text-foreground">
                      {series.seriesTitleBg}
                    </h3>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/35">
                      {series.badgeBg}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {series.followerConversionGoalBg}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {series.episodes.map((ep) => {
                  const epKey = `${series.id}_ep_${ep.episodeNumber}`;
                  const isProd = producingId === epKey;

                  return (
                    <div
                      key={epKey}
                      className="rounded-2xl border border-border/70 bg-background/70 p-4 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono font-extrabold px-2.5 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            {ep.partLabelBg}
                          </span>
                          <span className="text-[11px] font-mono text-emerald-300">
                            {ep.scriptureRefBg}
                          </span>
                        </div>
                        <h4 className="text-sm font-extrabold text-foreground leading-snug">
                          {ep.bannerTitleBg}
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          „{ep.hookPreviewBg}“
                        </p>
                        {renderProducedDeliverable(epKey, ep.scriptureRefBg)}
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-border/50">
                        <Button
                          size="sm"
                          disabled={isProd}
                          onClick={() =>
                            handleProduceItem({
                              itemId: epKey,
                              prompt: ep.studioPromptBg,
                              sourcePreference: ep.sourcePreference,
                              labelBg: ep.bannerTitleBg,
                            })
                          }
                          className="rounded-xl text-xs font-bold flex-1 cursor-pointer"
                        >
                          {isProd ? (
                            <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                          ) : (
                            <Sparkles className="size-3.5 mr-1.5" />
                          )}
                          🎬 Изработи {ep.partLabelBg}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            copyToClipboardFallback(
                              ep.pinnedCommentBg,
                              "Закаченият коментар за епизода е копиран!",
                            )
                          }
                          className="rounded-xl text-xs border-emerald-500/35 text-emerald-300 cursor-pointer"
                          title="Копирай Закачен Коментар за препратка към следващия епизод"
                        >
                          💬 Pin
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 4: A/B/C HOOK LAB & TIKTOK BLUE SEARCH SEO PACK
         ===================================================================== */}
      {subTab === "hook_lab" && (
        <div className="space-y-5">
          <Card className="border-2 border-amber-500/40 bg-card/75 p-5 rounded-2xl space-y-4">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-extrabold text-foreground flex items-center gap-2">
                <Sliders className="size-5 text-amber-400" />
                <span>A/B/C Лаборатория за 2-Секундни Куки, Горен Банер & Синя Търсачка</span>
              </h3>
              <p className="text-xs text-muted-foreground">
                80% от гледанията се решават в първите 1.8 секунди. Въведете всякаква ислямска тема или аят/хадис и изберете най-силния психологически ъгъл:
              </p>
            </div>

            <Input
              value={labTopicInput}
              onChange={(e) => setLabTopicInput(e.target.value)}
              placeholder="Въведете тема или референция (напр. [Коран 65:2-3] Изход от трудна ситуация и ризк)..."
              className="rounded-xl text-xs sm:text-sm"
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {labAbVariants.map((v) => {
                const labId = `lab_var_${v.variantKey}`;
                const isProd = producingId === labId;

                return (
                  <div
                    key={v.variantKey}
                    className="rounded-2xl border border-amber-500/30 bg-background/75 p-4 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-amber-300">
                          Вариант {v.variantKey}: {v.angleLabelBg}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-emerald-400">
                          {v.predictedStopRatePct}% Stop
                        </span>
                      </div>
                      <div className="rounded-lg bg-amber-500/10 border border-amber-500/25 p-2 text-xs font-extrabold text-foreground">
                        {v.bannerTitleBg}
                      </div>
                      <p className="text-xs text-foreground/95 font-medium">
                        <strong>Кука (0–2s):</strong> „{v.hookQuestionBg}“
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        <strong>Безшевен Лууп Мост:</strong> {v.loopEndingHintBg}
                      </p>
                      {renderProducedDeliverable(labId)}
                    </div>

                    <Button
                      size="sm"
                      disabled={isProd}
                      onClick={() =>
                        handleProduceItem({
                          itemId: labId,
                          prompt: `Направи ударно 45-секундно Салафи видео със заглавие „${v.bannerTitleBg}“ и първо изречение на куката: „${v.hookQuestionBg}“. Завърши с безшевен лууп мост: „${v.loopEndingHintBg}“.`,
                          sourcePreference: "auto",
                          labelBg: v.bannerTitleBg,
                        })
                      }
                      className="rounded-xl text-xs font-bold cursor-pointer"
                    >
                      {isProd ? (
                        <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                      ) : (
                        <Sparkles className="size-3.5 mr-1.5" />
                      )}
                      🎬 Изработи Вариант {v.variantKey}
                    </Button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-sky-500/35 bg-sky-950/25 p-4 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-extrabold text-sky-300 flex items-center gap-1.5">
                  <Search className="size-4" />
                  TikTok Search SEO Пакет (Активиране на Синята Търсачка над коментарите)
                </span>
                <span className="text-[11px] font-mono text-sky-200">
                  Файл: {labSearchPack.seoMp4Filename}
                </span>
              </div>
              <p className="text-xs text-foreground">
                Целева ключова фраза (кажете я в гласа и я оставете в описанието):{" "}
                <strong className="text-sky-300">„{labSearchPack.blueSearchPhraseBg}“</strong>
              </p>
              <div className="space-y-1 text-[11px] text-muted-foreground">
                <span className="font-bold text-foreground block">
                  Готови отговори с Дуа за първите 3 коментара под видеото:
                </span>
                {labSearchPack.commentVelocityRepliesBg.map((rep, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-lg bg-black/40 px-2.5 py-1.5 border border-border/50"
                  >
                    <span className="truncate">{rep}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboardFallback(rep, "Отговорът за коментар е копиран!")}
                      className="text-[10px] font-bold text-sky-300 hover:underline shrink-0 cursor-pointer"
                    >
                      Копирай
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* =====================================================================
          SUB-TAB 5: INTERACTIVE DIAGNOSTIC CALCULATOR + PROFILE MATRIX + 30-DAY PLAN
         ===================================================================== */}
      {subTab === "diagnostics" && (
        <div className="space-y-6">
          {/* Interactive Algorithm Bottleneck Diagnostic */}
          <Card className="border-2 border-emerald-500/45 bg-card/75 p-5 rounded-2xl space-y-4">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-extrabold text-foreground flex items-center gap-2">
                <BarChart3 className="size-5 text-emerald-400" />
                <span>Интерактивен Алгоритмичен Диагностик („Защо видеото ми спря на X гледания?“)</span>
              </h3>
              <p className="text-xs text-muted-foreground">
                Въведете данните от TikTok Analytics на последното си видео и вижте коя точно секунда спира влизането в 50 000+ гледания:
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-muted-foreground block">Гледания</label>
                <Input
                  type="number"
                  value={diagViews}
                  onChange={(e) => setDiagViews(Number(e.target.value))}
                  className="rounded-xl text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-muted-foreground block">Дължина (сек.)</label>
                <Input
                  type="number"
                  value={diagDurationSec}
                  onChange={(e) => setDiagDurationSec(Number(e.target.value))}
                  className="rounded-xl text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-muted-foreground block">Средно гледане (сек.)</label>
                <Input
                  type="number"
                  value={diagAvgWatchSec}
                  onChange={(e) => setDiagAvgWatchSec(Number(e.target.value))}
                  className="rounded-xl text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-muted-foreground block">% Пълно доглеждане</label>
                <Input
                  type="number"
                  value={diagCompletionPct}
                  onChange={(e) => setDiagCompletionPct(Number(e.target.value))}
                  className="rounded-xl text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-muted-foreground block">Saves + Shares (общо)</label>
                <Input
                  type="number"
                  value={diagSavesShares}
                  onChange={(e) => setDiagSavesShares(Number(e.target.value))}
                  className="rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/25 p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-4 text-center rounded-xl bg-black/50 border border-emerald-500/30 p-3 space-y-1">
                <span className="text-[10px] font-mono uppercase text-muted-foreground block">
                  TikTok Explosion Index
                </span>
                <div className="text-3xl font-black text-emerald-400">
                  {liveDiagnosis.explosionIndex} / 100
                </div>
                <span className="text-[11px] font-bold text-amber-300 block">
                  {liveDiagnosis.currentWaveLabelBg}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground block">
                  Средно задържане: {liveDiagnosis.metricsSummary.watchRatioPct}% • Save+Share:{" "}
                  {liveDiagnosis.metricsSummary.engagementShareSavePct}%
                </span>
              </div>

              <div className="md:col-span-8 space-y-2 text-xs">
                <div className="rounded-xl bg-rose-950/30 border border-rose-500/30 p-3">
                  <span className="text-[10px] font-mono uppercase font-bold text-rose-300 block">
                    Открита Спирачка:
                  </span>
                  <p className="font-bold text-foreground mt-0.5">
                    {liveDiagnosis.primaryBottleneckBg}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-950/30 border border-amber-500/30 p-3">
                  <span className="text-[10px] font-mono uppercase font-bold text-amber-300 block">
                    Точно Професионално Решение за Следващото Видео:
                  </span>
                  <p className="text-foreground/95 mt-0.5">{liveDiagnosis.exactActionFixBg}</p>
                </div>
              </div>
            </div>

            {/* Save to Persistent Server Analytics Ledger + AI Self-Learning */}
            <div className="rounded-2xl border border-amber-500/35 bg-black/40 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                  <Trophy className="size-4 text-amber-400" />
                  Сървърен Дневник на Резултатите & Самообучаващ се AI Копирайтър
                </span>
                {ledgerSummary && ledgerSummary.totalTrackedVideos > 0 && (
                  <span className="text-[11px] font-mono text-emerald-300">
                    Общо записани: {ledgerSummary.totalTrackedVideos} видеа •{" "}
                    {ledgerSummary.totalViews.toLocaleString("bg-BG")} гледания • +
                    {ledgerSummary.totalNewFollowers} последователи
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end text-xs">
                <div className="sm:col-span-6 space-y-1">
                  <label className="text-[11px] font-bold text-muted-foreground block">
                    Заглавие / Тема на каченото видео
                  </label>
                  <Input
                    value={diagTitle}
                    onChange={(e) => setDiagTitle(e.target.value)}
                    placeholder="[Коран 39:38] ..."
                    className="rounded-xl text-xs h-9"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-muted-foreground block">
                    Кука A/B/C
                  </label>
                  <div className="flex gap-1">
                    {(["A", "B", "C"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setDiagAbVariant(v)}
                        className={`flex-1 h-9 rounded-lg text-xs font-bold border cursor-pointer ${
                          diagAbVariant === v
                            ? "bg-amber-500 text-zinc-950 border-amber-400"
                            : "bg-background/60 text-muted-foreground border-border/60"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-muted-foreground block">
                    Нови последователи
                  </label>
                  <Input
                    type="number"
                    value={diagNewFollowers}
                    onChange={(e) => setDiagNewFollowers(Number(e.target.value))}
                    className="rounded-xl text-xs h-9"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button
                    type="button"
                    disabled={savingLedger}
                    onClick={handleSaveAnalyticsLedgerEntry}
                    className="w-full h-9 rounded-xl text-xs font-extrabold bg-amber-500 hover:bg-amber-400 text-zinc-950 cursor-pointer"
                  >
                    {savingLedger ? "Запис..." : "💾 Запиши & Обучи AI"}
                  </Button>
                </div>
              </div>

              {ledgerSummary && (
                <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-200">
                  🧠 {ledgerSummary.aiSelfLearningInsightBg}
                </div>
              )}

              {ledgerEntries.length > 0 && (() => {
                const chronological = [...ledgerEntries]
                  .slice(0, 12)
                  .reverse()
                  .map((e, i) => ({
                    name: `#${i + 1}`,
                    title: e.videoTitle.slice(0, 32),
                    views: Number(e.views) || 0,
                    index: Number(e.explosionIndex) || 0,
                    completion: Number(e.completionRatePct) || 0,
                  }));

                const variantBuckets: Record<"A" | "B" | "C", { sumIdx: number; sumComp: number; count: number }> = {
                  A: { sumIdx: 0, sumComp: 0, count: 0 },
                  B: { sumIdx: 0, sumComp: 0, count: 0 },
                  C: { sumIdx: 0, sumComp: 0, count: 0 },
                };
                for (const item of ledgerEntries) {
                  const v = item.abVariant === "B" || item.abVariant === "C" ? item.abVariant : "A";
                  variantBuckets[v].sumIdx += Number(item.explosionIndex) || 0;
                  variantBuckets[v].sumComp += Number(item.completionRatePct) || 0;
                  variantBuckets[v].count += 1;
                }
                const abData = (["A", "B", "C"] as const).map((v) => ({
                  variant: `Кука ${v}`,
                  avgIndex: variantBuckets[v].count
                    ? Math.round(variantBuckets[v].sumIdx / variantBuckets[v].count)
                    : 0,
                  avgCompletion: variantBuckets[v].count
                    ? Math.round(variantBuckets[v].sumComp / variantBuckets[v].count)
                    : 0,
                }));

                return (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl border border-border/70 bg-background/60 p-3">
                      <div className="text-[11px] font-bold text-amber-300 mb-2">
                        📈 Тренд на Гледанията & Explosion Index (последни {chronological.length} видеа)
                      </div>
                      <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chronological} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                            <defs>
                              <linearGradient id="nurViewsGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
                            <RechartsTooltip
                              contentStyle={{
                                backgroundColor: "#090d16",
                                border: "1px solid rgba(245,199,107,0.35)",
                                borderRadius: "10px",
                                fontSize: "11px",
                              }}
                            />
                            <Area
                              type="monotone"
                              dataKey="views"
                              name="Гледания"
                              stroke="#10b981"
                              strokeWidth={2}
                              fill="url(#nurViewsGrad)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border/70 bg-background/60 p-3">
                      <div className="text-[11px] font-bold text-emerald-300 mb-2">
                        🧪 Сравнение на A / B / C Куките (Среден Индекс & % Доглеждане)
                      </div>
                      <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={abData} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                            <XAxis dataKey="variant" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                            <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
                            <RechartsTooltip
                              contentStyle={{
                                backgroundColor: "#090d16",
                                border: "1px solid rgba(16,185,129,0.35)",
                                borderRadius: "10px",
                                fontSize: "11px",
                              }}
                            />
                            <Bar dataKey="avgIndex" name="Explosion Индекс" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="avgCompletion" name="% Доглеждане" fill="#10b981" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {ledgerEntries.length > 0 && (
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {ledgerEntries.slice(0, 8).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-background/60 border border-border/60 px-3 py-1.5 text-[11px]"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-foreground truncate block">
                          {item.videoTitle}
                        </span>
                        <span className="text-muted-foreground font-mono text-[10px]">
                          {item.archetypeLabelBg} • Вариант {item.abVariant || "A"} •{" "}
                          {item.views.toLocaleString("bg-BG")} гл. • {item.completionRatePct}% догл. • Индекс{" "}
                          <strong className="text-emerald-400">{item.explosionIndex}/100</strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteLedgerItem(item.id)}
                        className="text-muted-foreground hover:text-rose-400 p-1 shrink-0 cursor-pointer"
                        title="Изтрий запис"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* Profile Bio + Top 3 Pinned Videos Conversion Matrix */}
          <Card className="border border-amber-500/35 bg-card/65 p-5 rounded-2xl space-y-4">
            <h3 className="text-base font-extrabold text-foreground">
              🕌 Витрина на Профила за 30%+ Конверсия в Последователи (Био + 3 Закачени Видеа)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SALAFI_PROFILE_BIO_AND_PINNED_MATRIX.biosBg.map((bio, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border/70 bg-background/70 p-3.5 flex items-start justify-between gap-2 text-xs"
                >
                  <p className="whitespace-pre-line leading-relaxed">{bio}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboardFallback(bio, "Профилното био е копирано!")}
                    className="rounded-lg text-[11px] shrink-0 cursor-pointer"
                  >
                    <Copy className="size-3 mr-1" /> Био #{i + 1}
                  </Button>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {SALAFI_PROFILE_BIO_AND_PINNED_MATRIX.pinnedTop3StrategyBg.map((p, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-amber-500/25 bg-amber-950/15 p-3.5 space-y-1 text-xs"
                >
                  <span className="text-[10px] font-mono font-bold text-amber-300 uppercase block">
                    {p.pinSlot}
                  </span>
                  <strong className="text-foreground block">{p.roleBg}</strong>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {p.recommendationBg}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* 30-Day Roadmap + 5-Minute Protocol */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-7 border border-border/80 bg-card/60 p-5 rounded-2xl space-y-4">
              <h3 className="text-base font-extrabold text-foreground">
                📈 30-Дневен План за Мащабиране (4 Фази)
              </h3>
              <div className="space-y-3">
                {PRO_30_DAY_GROWTH_PHASES.map((phase) => (
                  <div
                    key={phase.phaseNumber}
                    className="rounded-xl border border-border/70 bg-background/60 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-foreground">
                        Фаза {phase.phaseNumber}: {phase.titleBg}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {phase.weekRangeBg}
                      </span>
                    </div>
                    <p className="text-xs text-emerald-300/90 font-medium">{phase.goalBg}</p>
                    <ul className="space-y-1 text-[11px] text-muted-foreground list-disc pl-4">
                      {phase.keyActionsBg.map((act, idx) => (
                        <li key={idx}>{act}</li>
                      ))}
                    </ul>
                    <div className="text-[10px] font-mono text-foreground/80 bg-secondary/40 rounded-lg px-2.5 py-1">
                      🎯 Целеви KPI: <strong>{phase.kpiTargetBg}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-5 border border-emerald-500/35 bg-card/60 p-5 rounded-2xl space-y-4">
              <h3 className="text-base font-extrabold text-foreground">
                🛡️ Златен 5-Минутен Протокол след Всяко Качване
              </h3>
              <div className="space-y-2.5">
                {DAILY_POST_UPLOAD_PROTOCOL.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-emerald-500/25 bg-emerald-950/15 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-foreground">{item.step}</span>
                      <span className="text-[10px] font-mono text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        {item.timing}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
      <PreRenderInspectorModal
        open={Boolean(inspectorContext)}
        onOpenChange={(open) => {
          if (!open) setInspectorContext(null);
        }}
        proposal={inspectorContext?.proposal || null}
        isRendering={Boolean(renderingId)}
        onConfirmRender={async (updatedProposal) => {
          if (!inspectorContext) return;
          const ctx = inspectorContext;
          setInspectorContext(null);
          await handleRenderProducedProposal(ctx.itemId, updatedProposal, ctx.markWeeklySlot);
        }}
      />
    </div>
  );
}
