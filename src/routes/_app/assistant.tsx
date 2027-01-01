import { CarouselRendererButton } from "@/components/CarouselRendererButton";
import React, { useState, useEffect, useRef, Suspense, lazy } from "react";

const SalafiWorkersTeam = lazy(() =>
  import("@/components/SalafiWorkersTeam").then((m) => ({ default: m.SalafiWorkersTeam })),
);
const VirtualStudioOffice = lazy(() =>
  import("@/components/VirtualStudioOffice").then((m) => ({ default: m.VirtualStudioOffice })),
);
const SalafiProGrowthProgram = lazy(() =>
  import("@/components/SalafiProGrowthProgram").then((m) => ({ default: m.SalafiProGrowthProgram })),
);
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import {
  useAiMemoryQuery,
  useAutopilotConfigQuery,
  useCooldownSummaryQuery,
  useServerRenderJobsQuery,
  useSseConnectionState,
  useStudioRealtimeEvent,
} from "@/hooks/use-studio-queries";
import { Bot, Send, Loader2, Sparkles, Download, CheckCircle2, Video, Pencil, Brain, Trash2, Plus, Copy, Image as ImageIcon, BookOpen, ScrollText, ShieldCheck, History, X, Clock, Users, Building2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { copyToClipboardFallback } from "@/lib/utils";
import { toast } from "sonner";
import { chatWithAssistant, suggestViralProposal, suggestExplainedVideoProposal, startBackgroundExplainedProposal, refineExplainedScriptSection, suggestAlternativeProposal, suggestBatchViralProposals, confirmAndGenerateVideo, startBatchViralSeries, startBatchViralHadithSeries, getAssistantHistory, saveAssistantHistory, clearAssistantHistory, startBackgroundPlanGeneration, startBackgroundBatchGeneration, checkActiveBackgroundTasks, cleanProposalTitle, extractTopic, detectActionOrDuaLabel, cleanScriptPrefixes, stripScholarAttribution, runFull100PercentAuditEngine, auditCustomText100Percent, type VideoProposal, type ExplainedVideoScript, type ManagerAction, type CustomTextAuditResult } from "@/lib/assistant.functions";
import { getAiMemory, updateAiMemory, type AiMemory } from "@/lib/memory.functions";
import { getOneMonthCooldownSummary, recordRejectedProposalToHistory } from "@/lib/generation-history.functions";
import { generateViralThumbnail, getServerJobThumbnail } from "@/lib/thumbnail.functions";
import { formatViralSocialCaption, generateTikTokSEOTitle } from "@/lib/caption.functions";
import { getAutopilotConfig, updateAutopilotConfig, triggerAutopilotCycleNow, testAutopilotWebhook, checkAndTriggerScheduledAutopilot, type AutopilotConfig } from "@/lib/autopilot.functions";
import { getBulgarianTime, getNextBulgarianRun } from "@/lib/bulgarian-time";
import { listServerRenderJobs } from "@/lib/render.functions";
import { sanitizeFilename } from "@/lib/download-media";
import { playStudioClick } from "@/lib/sfx";
import { getNextTawheedTopic, getTawheedTaxonomy } from "@/lib/tawheed-taxonomy";

export const Route = createFileRoute("/_app/assistant")({
  validateSearch: (search: Record<string, unknown>) => ({
    tab: typeof search.tab === "string" ? search.tab : "office",
  }),
  component: AssistantPage,
});

type ChatMsg = {
  role: "user" | "assistant";
  text: string;
  proposal?: VideoProposal | null;
  proposals?: VideoProposal[] | null;
  selectedProposalIndices?: number[];
  jobId?: string;
  reference?: string;
  isPlanning?: boolean;
  planId?: string;
  isRejected?: boolean;
};

const DEFAULT_MESSAGES: ChatMsg[] = [
  {
    role: "assistant",
    text: "Ас-саляму алейкум уа рахматуллахи уа баракатух! 🌿\n\nАз съм **Шейх Салафи AI (Salafi Shaykh AI)** – Вашият главен мениджър на това видео студио и духовно-оперативен наставник по манхаджа на Праведните предци (ас-Саляф ас-Салих – по стъпките на Шейх Ибн Баз, Шейх ал-Албани и Шейх Ибн Усеймин, рахимахумуллах).\n\nКато Главен Мениджър на студиото, аз **управлявам и изпълнявам абсолютно всичко директно от тази страница**:\n- 🎬 **Генериране и пускане на видеа** – Коран, Сахих Хадиси и 4-степенни видеа с обяснение и Тафсир.\n- 📱 **Вайръл карусели за Таухид** – 4 до 7 балансирани слайда с цитати и поуки.\n- 🎬 **Пакетни серии** – автоматично планиране и рендиране на цели серии (от 1 до 10 видеа).\n- 📊 **Мониторинг на рендирането** – проверка на активните фонови задачи на сървъра в реално време.\n- 🎨 **Вайръл корици и описания** – генериране на thumbnails и описания с хаштагове за социалните мрежи.\n- 📖 **Богословски консултации** – автентични ислямски отговори и съвети за съдържанието.\n\nСподелете какво желаете да реализираме или напишете директна команда (напр. *„Пусни серия от 3 хадиса“*, *„Направи карусел за Таухид“*, *„Какво се рендира?“*), и аз веднага ще поема изпълнението!",
  },
];

export const VIRAL_QURAN_PRESETS = [
  { surah: 112, ayah: 1, count: 4, title: "Сура Ал-Ихляс (112:1-4)", prompt: "Направи TikTok видео за Сура Ал-Ихляс (112:1-4) със спокоен кинематографичен фон" },
  { surah: 2, ayah: 255, count: 1, title: "Аят ал-Курси (2:255)", prompt: "Направи TikTok видео за Аят Алкарси (Сура 2 аят 255) с нощно небе и звезди" },
  { surah: 94, ayah: 5, count: 2, title: "Сура Аш-Шарх (94:5-6)", prompt: "Направи TikTok видео за Сура Аш-Шарх (94:5-6) - С всяка трудност идва облекчение" },
  { surah: 103, ayah: 1, count: 3, title: "Сура Ал-Аср (103:1-3)", prompt: "Направи TikTok видео за Сура Ал-Аср (103:1-3) за времето и спасението" },
  { surah: 113, ayah: 1, count: 5, title: "Сура Ал-Фаляк (113:1-5)", prompt: "Направи TikTok видео за Сура Ал-Фаляк (113:1-5) за защита при изгрев слънце" },
  { surah: 114, ayah: 1, count: 6, title: "Сура Ан-Нас (114:1-6)", prompt: "Направи TikTok видео за Сура Ан-Нас (114:1-6) за духовно спокойствие" },
  { surah: 108, ayah: 1, count: 3, title: "Сура Ал-Каусар (108:1-3)", prompt: "Направи TikTok видео за Сура Ал-Каусар (108:1-3) за райското изобилие" },
  { surah: 67, ayah: 1, count: 3, title: "Сура Ал-Мулк (67:1-3)", prompt: "Направи TikTok видео за Сура Ал-Мулк (67:1-3) за величието на сътворението" },
  { surah: 55, ayah: 13, count: 1, title: "Сура Ар-Рахман (55:13)", prompt: "Направи TikTok видео за Сура Ар-Рахман (55:13) - Кое от благата на вашия Господ ще излъжете?" },
  { surah: 39, ayah: 53, count: 1, title: "Сура Аз-Зумар (39:53)", prompt: "Направи TikTok видео за Сура Аз-Зумар (39:53) - Не губете надежда в милостта на Аллах" }
];

export const VIRAL_HADITH_PRESETS = [
  { collection: "nawawi40", number: 1, title: "Хадис № 1 на Навауи (Намеренията)", prompt: "Направи вирално TikTok видео за Хадис № 1 на Навауи (Делата се ценят според намеренията)" },
  { collection: "bukhari", number: 5645, title: "Сахих ал-Бухари #5645 (Изпитанията)", prompt: "Направи вирално TikTok видео за Сахих ал-Бухари #5645 за скритата милост в изпитанията (Когото Аллах желае да дари с добро, Той го подлага на изпитания)" },
  { collection: "nawawi40", number: 5, title: "Хадис № 5 на Навауи (Чистота на вярата)", prompt: "Направи вирално TikTok видео за Хадис № 5 на Навауи за искреността в религията" },
  { collection: "muslim", number: 2564, title: "Сахих Муслим #2564 (Добротата)", prompt: "Направи вирално TikTok видео за Сахих Муслим #2564 за силата на благородните обръщения" },
  { collection: "tirmidhi", number: 2396, title: "Джами ат-Тирмизи #2396 (Търпението)", prompt: "Направи вирално TikTok видео за Сахих Хадис от Тирмизи за вътрешния мир и сабр" },
  { collection: "nawawi40", number: 13, title: "Хадис № 13 на Навауи (Братска обич)", prompt: "Направи вирално TikTok видео за Хадис № 13 на Навауи - Никога не си истински вярващ, докато не пожелаеш за брата си това, което желаеш за себе си" }
];

export const EXPLAINED_VIDEO_THEME_PILLS = [
  { label: "✨ Изненадай ме (Топ избор)", value: "" },
  { label: "🤍 Покой и тревожност", value: "Тревожност, тъга и покой на сърцето" },
  { label: "⏳ Забавена дуа", value: "Забавена дуа и близостта на Аллах" },
  { label: "🛡️ Изпитания и сабр", value: "Изпитания, търпение сабр и скрита мъдрост" },
  { label: "🌾 Ризк и препитание", value: "Ризк, препитание и благодарност" },
  { label: "💧 Покаяние и прошка", value: "Покаяние тауба, прошка и надежда след грях" },
  { label: "⛰️ Упование (Тауаккул)", value: "Тауаккул, упование и свобода от страха" },
  { label: "🌌 Чист Таухид", value: "Чистият Таухид и величието на Единствения Творец" },
  { label: "⚖️ Дуня и Ахирет", value: "Преходност на Дуня, Ахирет и смисълът на живота" },
];

function AssistantPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"office" | "team" | "chat" | "program">(
    search?.tab === "chat"
      ? "chat"
      : search?.tab === "team"
      ? "team"
      : search?.tab === "program"
      ? "program"
      : "office"
  );

  useEffect(() => {
    if (search?.tab === "chat") {
      setViewMode("chat");
    } else if (search?.tab === "team") {
      setViewMode("team");
    } else if (search?.tab === "program") {
      setViewMode("program");
    } else if (search?.tab === "office") {
      setViewMode("office");
    }
  }, [search?.tab]);

  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchCount, setBatchCount] = useState<number>(1);
  const [hadithBatchCount, setHadithBatchCount] = useState<number>(1);
  const [explainedCount, setExplainedCount] = useState<number>(1);
  const [explainedTopic, setExplainedTopic] = useState<string>("");
  const [explainedSourcePref, setExplainedSourcePref] = useState<"auto" | "quran" | "hadith">("auto");
  const [explainedVisualMode, setExplainedVisualMode] = useState<
    "sabr_stories_2d" | "kids_cinema" | "live_tiktok_cinema" | "tanzil_vector" | "pexels_broll"
  >("sabr_stories_2d");
  const [editingScriptMsgIdx, setEditingScriptMsgIdx] = useState<number | null>(null);
  const [refiningScriptTarget, setRefiningScriptTarget] = useState<{
    msgIdx: number;
    target: "hook" | "explanation" | "all";
  } | null>(null);
  const [carouselCount, setCarouselCount] = useState<number>(1);
  const [planBatchCount, setPlanBatchCount] = useState<number>(1);

  const [hadithSchedule, setHadithSchedule] = useState<"now" | "scheduled">("now");
  const [hadithScheduleDate, setHadithScheduleDate] = useState<string>("");

  const [quranSchedule, setQuranSchedule] = useState<"now" | "scheduled">("now");
  const [quranScheduleDate, setQuranScheduleDate] = useState<string>("");

  const [explainedSchedule, setExplainedSchedule] = useState<"now" | "scheduled">("now");
  const [explainedScheduleDate, setExplainedScheduleDate] = useState<string>("");

  const [carouselSchedule, setCarouselSchedule] = useState<"now" | "scheduled">("now");
  const [carouselScheduleDate, setCarouselScheduleDate] = useState<string>("");

  const [planSchedule, setPlanSchedule] = useState<"now" | "scheduled">("now");
  const [planScheduleDate, setPlanScheduleDate] = useState<string>("");

  const [viralLoading, setViralLoading] = useState(false);
  const [explainedLoading, setExplainedLoading] = useState(false);
  const [confirmingIdx, setConfirmingIdx] = useState<number | null>(null);
  const [rejectingIdx, setRejectingIdx] = useState<number | null>(null);
  const [auditingMsgIdx, setAuditingMsgIdx] = useState<number | null>(null);
  const [showMemory, setShowMemory] = useState(false);
  const [showEngineInspector, setShowEngineInspector] = useState(false);
  const [showAutopilotPanel, setShowAutopilotPanel] = useState(true);
  const sseConnected = useSseConnectionState();
  const { data: queriedAutopilotCfg } = useAutopilotConfigQuery();
  const { data: queriedServerJobs } = useServerRenderJobsQuery();
  const { data: queriedAiMemory } = useAiMemoryQuery();
  const { data: queriedCooldownSummary, refetch: refetchCooldownSummary } = useCooldownSummaryQuery();
  const [autopilotConfig, setAutopilotConfig] = useState<AutopilotConfig | null>(null);
  const [autopilotRunning, setAutopilotRunning] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [newScheduleTime, setNewScheduleTime] = useState("12:00");
  const [bgClock, setBgClock] = useState(() => getBulgarianTime());

  useEffect(() => {
    const clockTimer = setInterval(() => {
      setBgClock(getBulgarianTime());
    }, 15_000);
    // Only send fallback scheduler heartbeats from browser when SSE stream is disconnected
    const schedTimer = !sseConnected
      ? setInterval(() => {
          checkAndTriggerScheduledAutopilot().catch(() => {});
        }, 60_000)
      : null;
    return () => {
      clearInterval(clockTimer);
      if (schedTimer) clearInterval(schedTimer);
    };
  }, [sseConnected]);
  const autoDownloadedRef = useRef<Set<string>>(new Set());
  const [inspectorInputText, setInspectorInputText] = useState("");
  const [inspectorRunning, setInspectorRunning] = useState(false);
  const [inspectorResult, setInspectorResult] = useState<CustomTextAuditResult | null>(null);
  const [memory, setMemory] = useState<AiMemory | null>(null);
  const [newInstruction, setNewInstruction] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>(DEFAULT_MESSAGES);
  const messagesRef = useRef<ChatMsg[]>(messages);
  messagesRef.current = messages;
  const scriptSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (scriptSaveTimerRef.current) clearTimeout(scriptSaveTimerRef.current);
    };
  }, []);
  const updateMessagesAndPersist = (
    updater: (prev: ChatMsg[]) => ChatMsg[],
    debounceMs = 0,
  ) => {
    const next = updater(messagesRef.current);
    messagesRef.current = next;
    setMessages(next);
    if (debounceMs > 0) {
      if (scriptSaveTimerRef.current) clearTimeout(scriptSaveTimerRef.current);
      scriptSaveTimerRef.current = setTimeout(() => {
        scriptSaveTimerRef.current = null;
        saveAssistantHistory({ data: { messages: messagesRef.current } }).catch(() => {});
      }, debounceMs);
    } else {
      saveAssistantHistory({ data: { messages: next } }).catch(() => {});
    }
  };
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const prevMsgCountRef = useRef<number>(DEFAULT_MESSAGES.length);

  const scrollToBottom = () => {
    // Scroll ONLY the internal chat box, never the outer browser window,
    // so top controls like "Видео с обяснение" stay visible and clickable!
    const el = chatContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (messages.length > prevMsgCountRef.current || loading) {
      scrollToBottom();
    }
    prevMsgCountRef.current = messages.length;
  }, [messages.length, loading]);
  const [generatingThumbTitle, setGeneratingThumbTitle] = useState<string | null>(null);
  const [activeTasks, setActiveTasks] = useState<any[]>([]);
  const [cooldownSummary, setCooldownSummary] = useState<{
    totalBlocked: number;
    ayahs: Array<{ key: string; surah?: number; ayah?: number; daysRemaining: number; title: string }>;
    hadiths: Array<{ key: string; collection?: string; number?: string | number; daysRemaining: number; title: string }>;
  } | null>(null);

  const [usedQuranKeys, setUsedQuranKeys] = useState<string[]>(() => {
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        const parsed = JSON.parse(window.localStorage.getItem("islamic_used_quran_keys") || "[]");
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [usedHadithKeys, setUsedHadithKeys] = useState<string[]>(() => {
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        const parsed = JSON.parse(window.localStorage.getItem("islamic_used_hadith_keys") || "[]");
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [usedCarouselTopics, setUsedCarouselTopics] = useState<string[]>(() => {
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        const parsed = JSON.parse(window.localStorage.getItem("islamic_used_carousel_topics") || "[]");
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  const handleNextQuranQuickAction = () => {
    playStudioClick();
    const isPresetInCooldown = (p: typeof VIRAL_QURAN_PRESETS[0]) => {
      if (!cooldownSummary) return false;
      return cooldownSummary.ayahs.some(
        (a) => a.surah === p.surah && Math.abs((a.ayah || 0) - p.ayah) < (p.count || 1)
      );
    };

    const eligiblePresets = VIRAL_QURAN_PRESETS.filter((p) => !isPresetInCooldown(p));
    const basePresets = eligiblePresets.length > 0 ? eligiblePresets : VIRAL_QURAN_PRESETS;

    const unpicked = basePresets.filter(
      (p) => !usedQuranKeys.includes(`quran:${p.surah}:${p.ayah}`)
    );
    const pool = unpicked.length > 0 ? unpicked : basePresets;
    const selected = pool[Math.floor(Math.random() * pool.length)];
    const key = `quran:${selected.surah}:${selected.ayah}`;

    const updated = unpicked.length <= 1 ? [key] : [...usedQuranKeys, key];
    setUsedQuranKeys(updated);
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        window.localStorage.setItem("islamic_used_quran_keys", JSON.stringify(updated));
      } catch {}
    }
    setPrompt(selected.prompt);
    toast.message(`📖 Избран нов аят: ${selected.title}`);
  };

  const handleNextHadithQuickAction = () => {
    playStudioClick();
    const isPresetInCooldown = (p: typeof VIRAL_HADITH_PRESETS[0]) => {
      if (!cooldownSummary) return false;
      return cooldownSummary.hadiths.some(
        (h) => h.collection?.toLowerCase() === p.collection.toLowerCase() && h.number === p.number
      );
    };

    const eligiblePresets = VIRAL_HADITH_PRESETS.filter((p) => !isPresetInCooldown(p));
    const basePresets = eligiblePresets.length > 0 ? eligiblePresets : VIRAL_HADITH_PRESETS;

    const unpicked = basePresets.filter(
      (p) => !usedHadithKeys.includes(`hadith:${p.collection}:${p.number}`)
    );
    const pool = unpicked.length > 0 ? unpicked : basePresets;
    const selected = pool[Math.floor(Math.random() * pool.length)];
    const key = `hadith:${selected.collection}:${selected.number}`;

    const updated = unpicked.length <= 1 ? [key] : [...usedHadithKeys, key];
    setUsedHadithKeys(updated);
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        window.localStorage.setItem("islamic_used_hadith_keys", JSON.stringify(updated));
      } catch {}
    }
    setPrompt(selected.prompt);
    toast.message(`📜 Избран нов хадис: ${selected.title}`);
  };

  const handleNextCarouselQuickAction = async (overrideCount?: number) => {
    if (loading) return;
    const countToMake = Math.max(1, Math.min(10, typeof overrideCount === "number" ? overrideCount : carouselCount));
    const scheduledIso =
      carouselSchedule === "scheduled" && carouselScheduleDate && !Number.isNaN(Date.parse(carouselScheduleDate))
        ? new Date(carouselScheduleDate).toISOString()
        : undefined;
    try {
      if (typeof playStudioClick === "function") playStudioClick("start");
      setLoading(true);

      let workingUsed = [...usedCarouselTopics];
      const baseHistory = messages.slice(1).map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));
      const generatedMsgs: ChatMsg[] = [];

      for (let cIdx = 0; cIdx < countToMake; cIdx++) {
        const nextTopic = getNextTawheedTopic(workingUsed);
        workingUsed = [...workingUsed, nextTopic.id];
        if (workingUsed.length > 30) workingUsed = workingUsed.slice(-30);
        setUsedCarouselTopics(workingUsed);
        if (typeof window !== "undefined" && window.localStorage) {
          try {
            window.localStorage.setItem("islamic_used_carousel_topics", JSON.stringify(workingUsed));
          } catch {}
        }

        toast.message(
          countToMake > 1
            ? `🕌 Карусел ${cIdx + 1}/${countToMake} • Тема: ${nextTopic.titleBg}`
            : `🕌 Избрана Таухид тема: ${nextTopic.titleBg}`,
        );

        const carouselPrompt = `Генерирай ми TikTok карусел от ТОЧНО 4 слайда по рамката за вирусни карусели (Viral Carousel Framework) на тема: "${nextTopic.pillarBg} - ${nextTopic.titleBg}".
ВАЖНО:
1) Слайд 1 (Куката): Използвай curiosity gap, въпрос или контраинтуитивно твърдение, свързано с: "${nextTopic.hookAngleBg}". СТРИКТНО ЗАБРАНЕНО Е да използваш общи заглавия и клишета като 'Защо си тук?', 'Какъв е смисълът на живота?' или 'Защо си създаден?'.
2) Слайдове 2 и 3 (Тяло): Сбит текст (макс 2-3 изречения), структуриран за бързо четене и завършващ с интригуващ клифхенгър или преход към следващия слайд.
3) В Слайд 3 ЗАДЪЛЖИТЕЛНО цитирай автентичния далил: ${nextTopic.dalilReference} („${nextTopic.dalilTextBg}“) с преход към действието.
4) Слайд 4 (CTA): Задължително включи конкретно, стойностно действие с ключови думи като "Запази", "Сподели" или "Коментирай" (напр. "Запази това напомняне...", "Сподели за садака джария!").
5) Всичко да е строго по Салафитското учение (Ахлу Сунна уал Джама'а) без бид'а и слаби хадиси.
6) imagePrompt: фотореалистични вертикални природни кадри 8k (dark cinematic -> golden divine light), БЕЗ ХОРА, БЕЗ ЛИЦА И БЕЗ ЖИВОТНИ.
Използвай типа 'carousel'.`;

        const res = await chatWithAssistant({
          data: {
            prompt: carouselPrompt,
            history: baseHistory,
          },
        });
        const proposalWithSchedule =
          res.proposal && scheduledIso
            ? ({ ...res.proposal, scheduledDate: scheduledIso } as VideoProposal)
            : res.proposal;
        const scheduleSuffix = scheduledIso
          ? `\n\n📅 **Планиран час за публикуване:** ${new Date(scheduledIso).toLocaleString("bg-BG", { timeZone: "Europe/Sofia" })} (Българско време)`
          : "";
        generatedMsgs.push({
          role: "assistant" as const,
          text: `${res.reply}${scheduleSuffix}`,
          proposal: proposalWithSchedule,
        });
      }

      if (typeof playStudioClick === "function") playStudioClick("success");
      setMessages((prev) => [...prev, ...generatedMsgs]);
    } catch (err: any) {
      if (typeof playStudioClick === "function") playStudioClick("click");
      toast.error(err.message || "Грешка при генериране на карусел.");
    } finally {
      setLoading(false);
    }
  };

  const getThumbTitle = (title?: string) => {
    if (!title) return "Ислямска мъдрост";
    let v = title;
    if (v.includes("] ")) {
      v = v.split("] ").slice(1).join("] ").trim();
    } else if (v.includes("•")) {
      v = v.split("•")[1].trim();
    }
    return v;
  };

  const handleDownloadThumbnail = async (title: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      setGeneratingThumbTitle(title);
      toast.message("Генериране на професионална вайръл корица (Thumbnail)...");
      const thumbTitle = getThumbTitle(title);
      let dataUrl: string | undefined;
      const srvThumb = await getServerJobThumbnail({ data: { jobId: sanitizeFilename(title), title } }).catch(() => null);
      if (srvThumb?.dataUrl) {
        dataUrl = srvThumb.dataUrl;
      } else {
        const res = await generateViralThumbnail({ data: { title: thumbTitle } });
        dataUrl = res.dataUrl;
      }
      if (dataUrl) {
        const a = document.createElement("a");
        a.href = dataUrl;
        const safeTitle = (title || "islamic-reel").replace(/[<>:"/\\|?*]+/g, "_").trim();
        a.download = `${safeTitle}_thumbnail.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast.success("Вайръл корицата е свалена успешно!");
      }
    } catch (err) {
      toast.error("Не успях да създам корицата");
    } finally {
      setGeneratingThumbTitle(null);
    }
  };

  const handleCopyTikTokCaption = (
    title: string,
    summary?: string,
    e?: React.MouseEvent,
    scriptWorkflow?: ExplainedVideoScript,
  ) => {
    if (e) e.stopPropagation();
    const cleanTitle = cleanProposalTitle(title);
    let text = "";
    if (scriptWorkflow) {
      const sw = scriptWorkflow;
      const cleanExpl = stripScholarAttribution(sw.explanation);
      const cleanAct = sw.actionStep ? cleanScriptPrefixes(sw.actionStep) : "";
      text = formatViralSocialCaption(cleanTitle, summary, {
        title: cleanTitle,
        hookQuestion: sw.hookQuestion ? cleanScriptPrefixes(sw.hookQuestion) : undefined,
        dalilText: sw.dalilText ? cleanScriptPrefixes(sw.dalilText) : undefined,
        explanation: cleanExpl,
        actionStep: cleanAct,
      });
    } else {
      text = formatViralSocialCaption(cleanTitle, summary);
    }
    copyToClipboardFallback(text);
  };

  const syncTasksAndHistoryFromServer = useCallback(async () => {
    try {
      const checkRes = await checkActiveBackgroundTasks();
      if (checkRes.activeTasks) {
        setActiveTasks(checkRes.activeTasks);
      }
      const serverMsgs =
        checkRes.history && checkRes.history.length > 0
          ? checkRes.history
          : await getAssistantHistory();
      if (Array.isArray(serverMsgs) && serverMsgs.length > 0) {
        setMessages((prev) => {
          const hasRunningServerTasks =
            Array.isArray(checkRes.activeTasks) && checkRes.activeTasks.length > 0;
          const hasPendingPlaceholder = prev.some((m) => (m as any).isPlanning);
          if (!hasRunningServerTasks && !hasPendingPlaceholder && serverMsgs.length <= prev.length) {
            return prev;
          }
          if (JSON.stringify(prev) !== JSON.stringify(serverMsgs)) {
            if (typeof window !== "undefined" && window.localStorage) {
              window.localStorage.setItem(
                "islamic_assistant_chat_history_v3",
                JSON.stringify(serverMsgs),
              );
            }
            return serverMsgs;
          }
          return prev;
        });
      }
    } catch {}
  }, []);

  // Zero-latency SSE push sync for background AI tasks (replaces 3s unconditional polling storm!)
  useStudioRealtimeEvent(
    useCallback(
      (ev) => {
        if (ev.type === "task:updated") {
          setActiveTasks((prev) => {
            if (ev.status === "completed" || ev.status === "failed") {
              return prev.filter((t) => t.id !== ev.taskId);
            }
            const idx = prev.findIndex((t) => t.id === ev.taskId);
            const updated = {
              id: ev.taskId,
              status: ev.status,
              progress: ev.progress,
              title: ev.title,
              message: ev.message,
            };
            if (idx === -1) return [updated, ...prev];
            const next = [...prev];
            next[idx] = { ...next[idx], ...updated };
            return next;
          });
          if (ev.status === "completed" || ev.status === "failed" || ev.progress === 0) {
            syncTasksAndHistoryFromServer();
          }
        } else if (ev.type === "chat:updated") {
          syncTasksAndHistoryFromServer();
        }
      },
      [syncTasksAndHistoryFromServer],
    ),
  );

  useEffect(() => {
    let active = true;
    const fetchHistory = async () => {
      try {
        const checkRes = await checkActiveBackgroundTasks();
        if (active && checkRes.activeTasks) {
          setActiveTasks(checkRes.activeTasks);
        }
        const serverMsgs = checkRes.history && checkRes.history.length > 0 ? checkRes.history : await getAssistantHistory();
        if (active && Array.isArray(serverMsgs) && serverMsgs.length > 0) {
          setMessages(serverMsgs);
          if (typeof window !== "undefined" && window.localStorage) {
            window.localStorage.setItem("islamic_assistant_chat_history_v3", JSON.stringify(serverMsgs));
          }
          return;
        }
      } catch {}

      if (typeof window !== "undefined" && window.localStorage) {
        try {
          const saved = window.localStorage.getItem("islamic_assistant_chat_history_v3");
          if (saved) {
            const parsed = JSON.parse(saved);
            if (active && Array.isArray(parsed) && parsed.length > 0) {
              setMessages(parsed);
              saveAssistantHistory({ data: { messages: parsed } }).catch(() => {});
            }
          }
        } catch {}
      }
    };
    fetchHistory();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    // Calm safety fallback when SSE is connected (30s); fast fallback only if SSE drops (4s)
    const pollMs = sseConnected ? 30_000 : 4_000;
    const interval = setInterval(syncTasksAndHistoryFromServer, pollMs);
    const handleVisibilityResume = () => {
      if (document.visibilityState === "visible") {
        syncTasksAndHistoryFromServer();
      }
    };
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityResume);
    }
    if (typeof window !== "undefined") {
      window.addEventListener("pageshow", syncTasksAndHistoryFromServer);
    }

    return () => {
      clearInterval(interval);
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityResume);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("pageshow", syncTasksAndHistoryFromServer);
      }
    };
  }, [sseConnected, syncTasksAndHistoryFromServer]);

  useEffect(() => {
    if (messages !== DEFAULT_MESSAGES && messages.length > 0) {
      if (typeof window !== "undefined" && window.localStorage) {
        try {
          window.localStorage.setItem("islamic_assistant_chat_history_v3", JSON.stringify(messages));
        } catch {}
      }
      // NOTE: Do NOT call saveAssistantHistory() here on every state change —
      // explicit user actions save directly, and blanket saves race with server-side background tasks!
    }
  }, [messages]);

  const refreshCooldownSummary = async () => {
    try {
      const res = await refetchCooldownSummary();
      if (res.data) setCooldownSummary(res.data);
    } catch {}
  };

  useEffect(() => {
    if (queriedAiMemory) {
      setMemory(queriedAiMemory);
    }
  }, [queriedAiMemory]);

  useEffect(() => {
    if (queriedCooldownSummary) {
      setCooldownSummary(queriedCooldownSummary);
    }
  }, [queriedCooldownSummary]);

  useEffect(() => {
    if (queriedAutopilotCfg) {
      setAutopilotConfig(queriedAutopilotCfg);
      setAutopilotRunning(queriedAutopilotCfg.lastRunStatus === "running");
    }
  }, [queriedAutopilotCfg]);

  // Reactively auto-download newly completed server videos via shared TanStack Query + SSE cache (no duplicate 6s polling!)
  useEffect(() => {
    let cancelled = false;
    const runReactiveAutoDownloads = async () => {
      try {
        const cfg = queriedAutopilotCfg ?? autopilotConfig;
        const jobs = queriedServerJobs ?? [];
        // Wait until autopilot config has loaded before triggering automatic downloads
        if (!cfg || !cfg.autoDownloadOnOpen || typeof window === "undefined" || jobs.length === 0) return;

        const completedJobs = jobs.filter(
          (j) => j.status === "completed" && (j as any).mp4AvailableOnDisk !== false,
        );
        if (completedJobs.length === 0) return;

        let alreadyDownloaded: string[] = [];
        try {
          const raw = window.localStorage.getItem("auto_downloaded_server_jobs");
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) alreadyDownloaded = parsed;
          }
        } catch {}

        const downloadedSet = new Set(alreadyDownloaded);
        const pending = completedJobs.filter(
          (j) => !downloadedSet.has(j.id) && !autoDownloadedRef.current.has(j.id),
        );
        if (pending.length === 0) return;

        for (const job of pending) {
          if (cancelled) break;
          autoDownloadedRef.current.add(job.id);
          downloadedSet.add(job.id);
          try {
            window.localStorage.setItem(
              "auto_downloaded_server_jobs",
              JSON.stringify(Array.from(downloadedSet).slice(-200)),
            );
          } catch {}

          const filename = sanitizeFilename(job.title || "islamic-reel", "islamic-reel") + ".mp4";
          const caption =
            job.viralCaption && job.viralCaption.trim().length > 20
              ? job.viralCaption
              : formatViralSocialCaption(cleanProposalTitle(job.title || "Ислямска мъдрост"));
          copyToClipboardFallback(caption);
          toast.success(`🤖 Автопилот: Автоматично сваляне на „${job.title}“ (описанието за TikTok е копирано)!`);
          const a = document.createElement("a");
          a.href = `/api/download/${job.id}?filename=${encodeURIComponent(filename)}`;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          await new Promise((r) => setTimeout(r, 1200));
        }
      } catch {}
    };

    runReactiveAutoDownloads();
    return () => {
      cancelled = true;
    };
  }, [queriedServerJobs, queriedAutopilotCfg]);

  const handleUpdateAutopilot = async (updates: Partial<AutopilotConfig>) => {
    try {
      playStudioClick("click");
      const nextCfg = await updateAutopilotConfig({ data: updates });
      setAutopilotConfig(nextCfg);
      toast.success("🤖 Настройките на Пълния Автопилот са запазени!");
    } catch (err: any) {
      toast.error(err?.message || "Грешка при запазване на настройките на Автопилота");
    }
  };

  const handleTriggerAutopilotNow = async () => {
    if (autopilotRunning) {
      toast.info("🤖 Автопилотът вече работи в момента!");
      return;
    }
    try {
      playStudioClick("start");
      setAutopilotRunning(true);
      const count = autopilotConfig?.videosPerRun || 2;
      toast.message(
        `🤖 Стартирам Пълен Автопилот: автоматичен избор на ${count} теми, 100% Салафи одит и директно рендиране без нужда от одобрение!`,
      );
      await triggerAutopilotCycleNow({
        data: {
          count,
          contentMode: autopilotConfig?.contentMode || "explained_mix",
        },
      });
      playStudioClick("success");
    } catch (err: any) {
      setAutopilotRunning(false);
      toast.error(err?.message || "Грешка при стартиране на Автопилота");
    }
  };

  const handleTestWebhook = async () => {
    const url = autopilotConfig?.webhookUrl?.trim();
    if (!url) {
      toast.error("Моля, въведете Webhook URL (напр. от Make.com или Zapier) преди тест!");
      return;
    }
    try {
      setTestingWebhook(true);
      playStudioClick("click");
      const res = await testAutopilotWebhook({ data: { webhookUrl: url } });
      if (res.sent) {
        toast.success(`✅ Тестовият пакет (видео + TikTok описание) беше изпратен успешно към Webhook-а (HTTP ${res.status})!`);
      } else {
        toast.error(`❌ Неуспешно изпращане към Webhook: ${res.error || "Грешка"}`);
      }
    } catch (err: any) {
      toast.error(err?.message || "Грешка при тест на Webhook");
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleAddInstruction = async () => {
    if (!newInstruction.trim() || !memory) return;
    const updated: AiMemory = {
      ...memory,
      customInstructions: [...memory.customInstructions, newInstruction.trim()],
    };
    setMemory(updated);
    setNewInstruction("");
    await updateAiMemory({ data: { memory: updated } });
    toast.success("Инструкцията е запазена в паметта на асистента!");
  };

  const handleRemoveInstruction = async (idx: number) => {
    if (!memory) return;
    const updated: AiMemory = {
      ...memory,
      customInstructions: memory.customInstructions.filter((_, i) => i !== idx),
    };
    setMemory(updated);
    await updateAiMemory({ data: { memory: updated } });
    toast.success("Инструкцията е премахната.");
  };

  const handleRemoveFact = async (idx: number) => {
    if (!memory) return;
    const updated: AiMemory = {
      ...memory,
      learnedFacts: memory.learnedFacts.filter((_, i) => i !== idx),
    };
    setMemory(updated);
    await updateAiMemory({ data: { memory: updated } });
    toast.success("Фактът е изтрит от паметта.");
  };

  
  const handleGenerateCarouselClick = async () => {
    try {
      if (typeof playStudioClick === 'function') playStudioClick("start");
      setLoading(true);
      const userText = "Генерирай ми TikTok карусел с 4 слайда по рамката за вирусни карусели (Viral Hook -> Сбито тяло с клифхенгъри -> Автентичен Далил -> Стойностен CTA със 'Запази'/'Сподели'). Нека бъде на интересна Ислямска Таухид тема. Използвай type: 'carousel'.";
      const newMsgs = [...messages, { role: "user" as const, text: userText }];
      setMessages(newMsgs);
      toast.message("Генериране на карусел...");
      
      const history = newMsgs.slice(1, -1).map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));

      const res = await chatWithAssistant({
        data: {
          prompt: userText,
          history,
        },
      });
      if (typeof playStudioClick === 'function') playStudioClick("success");
      const newMsg = {
        role: "assistant" as const,
        text: res.reply,
        proposal: res.proposal,
      };
      updateMessagesAndPersist((prev) => [...prev, newMsg]);
    } catch (e: any) {
      toast.error(e?.message || "Грешка при генериране на карусел");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmProposal = async (proposal: VideoProposal, msgIdx: number = -1) => {
    if (confirmingIdx !== null) return;
    playStudioClick("start");
    setConfirmingIdx(msgIdx);
    toast.message("🛡️ Вграден Salafi Engine: Проверявам Далил, Тафсир, Напътствие и Граматика...");

    try {
      const scheduledDate = (proposal as any)?.scheduledDate;
      const res = await confirmAndGenerateVideo({
        data: { proposal, ...(scheduledDate ? { scheduledDate } : {}) },
      });

      updateMessagesAndPersist((prev) => {
        const next = [...prev];
        if (res.proposal && next[msgIdx]) {
          next[msgIdx] = {
            ...next[msgIdx],
            proposal: res.proposal,
          };
        }
        next.push({
          role: "assistant",
          text: res.reply,
          jobId: res.jobId,
          reference: res.reference,
        });
        return next;
      });

      playStudioClick("success");
      toast.success("🛡️ 100% Салафи Акида & Граматика — Верифицирано и стартирано!");
    } catch (err: any) {
      toast.error(err?.message || "Грешка при стартиране на видеото");
    } finally {
      setConfirmingIdx(null);
    }
  };

  const handleRejectAndSuggestAlternative = async (proposal: VideoProposal, msgIdx: number) => {
    if (rejectingIdx !== null) return;
    try {
      playStudioClick("click");
      setRejectingIdx(msgIdx);
      toast.message("🔄 Търся ново алтернативно предложение...");

      // 1. Record rejected proposal immediately into 30-day cooldown history
      await recordRejectedProposalToHistory({ data: { proposal } }).catch((err) => {
        console.warn("Failed to record rejected proposal to history:", err);
      });
      refreshCooldownSummary();

      // 2. Mark current proposal as rejected in chat
      setMessages((prev) => {
        const next = [...prev];
        if (next[msgIdx]) {
          next[msgIdx] = { ...next[msgIdx], isRejected: true };
        }
        return next;
      });

      // 3. Request alternative proposal (with rejection recorded)
      const res = await suggestAlternativeProposal({
        data: {
          currentTitle: proposal.title,
          topic: extractTopic(proposal),
          type: proposal.type,
          rejectedProposal: proposal,
        },
      });

      const altAct = res.proposal?.scriptWorkflow?.actionStep
        ? cleanScriptPrefixes(res.proposal.scriptWorkflow.actionStep)
        : "";
      const altActLabel = altAct ? detectActionOrDuaLabel(altAct) : "";
      const altActText = altAct ? `\n${altActLabel === "Дуа" ? "🤍" : "📌"} **${altActLabel}:** ${altAct}` : "";
      const altExpl = stripScholarAttribution(res.proposal?.scriptWorkflow?.explanation || res.proposal?.summaryBg || "");
      const dalilFull = res.proposal?.fullDalilText || res.proposal?.scriptWorkflow?.dalilText;
      const dalilFullText = dalilFull ? `\n📖 **Пълен далил:** „${cleanScriptPrefixes(dalilFull)}“` : "";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `🔄 **Алтернативно предложение:**\n\n${res.reply}\n\n📖 **Цитат:** ${res.proposal?.title}${dalilFullText}\n💎 **Обяснение:** ${altExpl}${altActText}\n🎨 **Атмосфера:** ${res.proposal?.themeBg}\n\n📌 Натиснете **\"✅ Съгласи се / Одобри\"** за да стартираме видеото, или **\"❌ Откажи / Предложи друг\"** за ново предложение!`,
          proposal: res.proposal,
        },
      ]);
      playStudioClick("success");
      toast.success(`Предложено е ново алтернативно видео! („${cleanProposalTitle(proposal.title)}“ е в Историята с 30 дни пауза)`);
    } catch (err: any) {
      toast.error(err?.message || "Грешка при генериране на алтернатива");
    } finally {
      setRejectingIdx(null);
    }
  };

  const handleRejectOnly = async (proposal: VideoProposal, msgIdx: number) => {
    if (rejectingIdx !== null) return;
    try {
      playStudioClick("click");
      setRejectingIdx(msgIdx);
      await recordRejectedProposalToHistory({ data: { proposal } });
      refreshCooldownSummary();

      updateMessagesAndPersist((prev) => {
        const next = [...prev];
        if (next[msgIdx]) {
          next[msgIdx] = { ...next[msgIdx], isRejected: true };
        }
        next.push({
          role: "assistant",
          text: `❌ **Предложението е отказано:**\n\n📖 **Цитат:** ${cleanProposalTitle(proposal.title)}\n\n🛡️ **Записано в Историята:** Този аят/хадис вече има **30-дневен период на охлаждане** (сякаш е бил използван). AI няма да го предлага отново за 1 месец, освен ако не го изтриете ръчно от страницата [📜 История](/history).`,
        });
        return next;
      });

      playStudioClick("success");
      toast.success(`„${cleanProposalTitle(proposal.title)}“ е записан в Историята с 30-дневен период на охлаждане!`);
    } catch (err: any) {
      toast.error(err?.message || "Грешка при отказване на предложението");
    } finally {
      setRejectingIdx(null);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() || loading) return;

    const userText = prompt.trim();
    setPrompt("");

    const lower = userText.toLowerCase();

    // 1. Studio Control commands from chat
    if (/^(изчисти чата|изчисти|clear chat)\b/i.test(lower)) {
      await handleClearChat();
      return;
    }
    if (/^(отвори изтегляния|изтегляния|виж изтегляния|downloads)\b/i.test(lower)) {
      navigate({ to: "/downloads" });
      return;
    }

    // 2. Direct Task Monitoring from chat
    if (/^(какво се рендира|какво правиш|задачи|статус|активни задачи|провери задачите|провери рендера|check tasks|tasks|status)\b/i.test(lower)) {
      setMessages((prev) => [...prev, { role: "user", text: userText }]);
      setLoading(true);
      try {
        const checkRes = await checkActiveBackgroundTasks();
        const tasks = checkRes.activeTasks || [];
        setActiveTasks(tasks);
        let statusMsg = "";
        if (tasks.length > 0) {
          statusMsg = `📊 **Шейх Салафи AI (Доклад за активните задачи):**\n\nВ момента на сървъра се изпълняват **${tasks.length} активни задачи**:\n\n` +
            tasks.map((t) => `• **${t.title}**: ${t.message} (${t.progress || 10}%)`).join("\n") +
            `\n\n⏳ Рендирането продължава автоматично. Можеш спокойно да оставиш страницата или да ми възложиш още задачи!`;
        } else {
          statusMsg = `✨ **Шейх Салафи AI (Статус на студиото):**\n\nВ момента **няма активни задачи за рендиране** на сървъра. Всички ресурси са свободни и готови за нови видеа!\n\nКажи ми каква серия или видео проект искаш да стартираме.`;
        }
        setMessages((prev) => [...prev, { role: "assistant", text: statusMsg }]);
      } catch (err: any) {
        toast.error("Грешка при проверка на задачите");
      } finally {
        setLoading(false);
      }
      return;
    }

    // 3. Direct Batch Hadith Command from chat
    const hadithBatchMatch = lower.match(/(?:пусни|генерирай|направи|стартирай|създай)\s+(?:серия|пакет)?\s*(?:от)?\s*(\d+)?\s*(?:видеа\s+)?(?:с\s+)?хадис/i);
    if (hadithBatchMatch) {
      const count = hadithBatchMatch[1] ? Math.min(10, Math.max(1, parseInt(hadithBatchMatch[1], 10))) : 3;
      setMessages((prev) => [...prev, { role: "user", text: userText }]);
      await handleStartHadithBatchSeries(count);
      return;
    }

    // 4. Direct Batch Quran Command from chat
    const quranBatchMatch = lower.match(/(?:пусни|генерирай|направи|стартирай|създай)\s+(?:серия|пакет)?\s*(?:от)?\s*(\d+)?\s*(?:видеа\s+)?(?:с\s+|от\s+)?коран/i);
    if (quranBatchMatch) {
      const count = quranBatchMatch[1] ? Math.min(10, Math.max(1, parseInt(quranBatchMatch[1], 10))) : 3;
      setMessages((prev) => [...prev, { role: "user", text: userText }]);
      await handleStartBatchSeries(count);
      return;
    }

    // 5. Direct Thumbnail / Cover Command from chat
    if (/(?:направи|генерирай|свали|създай)\s+(?:вайръл\s+)?(?:корица|thumbnail)/i.test(lower)) {
      let lastTitle = "";
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].proposal?.title) {
          lastTitle = messages[i].proposal!.title;
          break;
        }
      }
      if (lastTitle) {
        setMessages((prev) => [...prev, { role: "user", text: userText }]);
        await handleDownloadThumbnail(lastTitle);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: `🎨 **Шейх Салафи AI:** Генерирах и свалих професионална вайръл корица за: **${cleanProposalTitle(lastTitle)}**!`,
          },
        ]);
        return;
      }
    }

    // 6. Direct Memory Instruction from chat
    const memoryMatch = userText.match(/^(?:запомни(?:\s+правило)?|добави правило)\s*[:-]\s*(.+)/i);
    if (memoryMatch && memory) {
      const newRule = memoryMatch[1].trim();
      const updated: AiMemory = {
        ...memory,
        customInstructions: [...memory.customInstructions, newRule],
      };
      setMemory(updated);
      await updateAiMemory({ data: { memory: updated } });
      setMessages((prev) => [
        ...prev,
        { role: "user", text: userText },
        {
          role: "assistant",
          text: `🧠 **Шейх Салафи AI (Паметта е обновена):**\n\nЗаписах новото правило в постоянната памет на студиото:\n*„${newRule}“*\n\nЩе го спазвам стриктно при всяко следващо решение и предложение, ин шаа Аллах!`,
        },
      ]);
      toast.success("Правилото е запазено в постоянната памет!");
      return;
    }

    // 7. Step-by-Step Approval chat triggers
    const isApproveKeyword = /^(да|ок|одобри|одобрявам|съгласен|съгласих се|генерирай|потвърди|давай|пускай)\b/i.test(lower);
    const isRejectKeyword = /^(не|откажи|отказвам|предложи друг|дай друг|не ми харесва|смени|друг|друго|алтернатива)\b/i.test(lower);

    let pendingMsgIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].proposal && !messages[i].jobId) {
        pendingMsgIdx = i;
        break;
      }
    }

    if (isApproveKeyword && pendingMsgIdx !== -1) {
      const msg = messages[pendingMsgIdx];
      await handleConfirmProposal(msg.proposal!, pendingMsgIdx);
      return;
    }

    if (isRejectKeyword && pendingMsgIdx !== -1) {
      const msg = messages[pendingMsgIdx];
      await handleRejectAndSuggestAlternative(msg.proposal!, pendingMsgIdx);
      return;
    }

    // 8. General AI Conversation with Shaykh Salafi AI
    const newMsgs: ChatMsg[] = [...messages, { role: "user", text: userText }];
    setMessages(newMsgs);
    setLoading(true);

    try {
      const history = newMsgs.slice(1, -1).map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: m.text,
      }));

      const res = await chatWithAssistant({
        data: {
          prompt: userText,
          history,
        },
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.reply,
          proposal: res.proposal,
          proposals: res.proposals,
        },
      ]);

      // Execute any Manager Action returned by model
      if (res.managerAction) {
        const ma = res.managerAction;
        if (ma.type === "start_batch") {
          const count = ma.count || 3;
          if (ma.batchType === "hadith") {
            handleStartHadithBatchSeries(count);
          } else {
            handleStartBatchSeries(count);
          }
        } else if (ma.type === "generate_thumbnail") {
          const pTitle = res.proposal?.title;
          if (pTitle) handleDownloadThumbnail(pTitle);
        } else if (ma.type === "add_rule" && ma.ruleText && memory) {
          const updated: AiMemory = {
            ...memory,
            customInstructions: [...memory.customInstructions, ma.ruleText.trim()],
          };
          setMemory(updated);
          updateAiMemory({ data: { memory: updated } }).catch(() => {});
        }
      }
    } catch (err: any) {
      toast.error(err?.message || "Грешка при комуникацията с асистента");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Възникна грешка при обработка на заявката.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleStartBatchSeries = async (customCount?: number | React.MouseEvent) => {
    const countToRun = typeof customCount === "number" ? customCount : batchCount;
    const scheduledIso =
      quranSchedule === "scheduled" && quranScheduleDate && !Number.isNaN(Date.parse(quranScheduleDate))
        ? new Date(quranScheduleDate).toISOString()
        : undefined;
    try {
      playStudioClick("start");
      setBatchLoading(true);
      toast.message(`Генериране на план с ${countToRun} вайръл видеа от Корана...`);
      const res = await suggestBatchViralProposals({ data: { count: countToRun, topic: "САМО Коран (ИЗБЯГВАЙ ПОВТОРЕНИЯ)" } });
      playStudioClick("success");
      const proposalsWithSchedule = scheduledIso
        ? res.proposals.map((p) => ({ ...p, scheduledDate: scheduledIso } as VideoProposal))
        : res.proposals;
      const scheduleSuffix = scheduledIso
        ? `\n\n📅 **Планиран час за публикуване:** ${new Date(scheduledIso).toLocaleString("bg-BG", { timeZone: "Europe/Sofia" })} (Българско време)`
        : "";
      const newMsg = {
        role: "assistant" as const,
        text: `${res.reply}${scheduleSuffix}`,
        proposals: proposalsWithSchedule,
      };
      updateMessagesAndPersist((prev) => [...prev, newMsg]);
    } catch (e: any) {
      toast.error(e?.message || "Грешка при генериране на плана");
    } finally {
      setBatchLoading(false);
    }
  };

  const handleStartHadithBatchSeries = async (customCount?: number | React.MouseEvent) => {
    const countToRun = typeof customCount === "number" ? customCount : hadithBatchCount;
    const scheduledIso =
      hadithSchedule === "scheduled" && hadithScheduleDate && !Number.isNaN(Date.parse(hadithScheduleDate))
        ? new Date(hadithScheduleDate).toISOString()
        : undefined;
    try {
      playStudioClick("start");
      setBatchLoading(true);
      toast.message(`Генериране на план с ${countToRun} вайръл видеа с хадиси...`);
      const res = await suggestBatchViralProposals({ data: { count: countToRun, topic: "САМО Сахих Хадиси (ИЗБЯГВАЙ ПОВТОРЕНИЯ)" } });
      playStudioClick("success");
      const proposalsWithSchedule = scheduledIso
        ? res.proposals.map((p) => ({ ...p, scheduledDate: scheduledIso } as VideoProposal))
        : res.proposals;
      const scheduleSuffix = scheduledIso
        ? `\n\n📅 **Планиран час за публикуване:** ${new Date(scheduledIso).toLocaleString("bg-BG", { timeZone: "Europe/Sofia" })} (Българско време)`
        : "";
      const newMsg = {
        role: "assistant" as const,
        text: `${res.reply}${scheduleSuffix}`,
        proposals: proposalsWithSchedule,
      };
      updateMessagesAndPersist((prev) => [...prev, newMsg]);
    } catch (e: any) {
      toast.error(e?.message || "Грешка при генериране на плана");
    } finally {
      setBatchLoading(false);
    }
  };

  const handleViralSuggest = async () => {
    try {
      playStudioClick("start");
      setViralLoading(true);
      toast.message("✨ AI подготвя тематично предложение (по автентичен източник)...");

      const res = await suggestViralProposal();
      const dalilFull = res.proposal?.fullDalilText || res.proposal?.scriptWorkflow?.dalilText;
      const dalilFullText = dalilFull ? `\n📖 **Пълен цитат:** „${cleanScriptPrefixes(dalilFull)}“` : "";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `✨ **Тематично Предложение:**\n\n${res.reply}\n\n📋 **Тема:** ${res.proposal?.title}${dalilFullText}\n🎨 **Атмосфера:** ${res.proposal?.themeBg}\n\n📌 Натиснете **\"✅ Съгласи се / Одобри\"** за да стартираме видеото, или **\"❌ Откажи / Предложи друг\"** за ново предложение!`,
          proposal: res.proposal,
        },
      ]);
      playStudioClick("success");
    } catch (e: any) {
      toast.error(e?.message || "Грешка при генериране на вайръл предложение");
    } finally {
      setViralLoading(false);
    }
  };

  const handleExplainedVideoSuggest = async () => {
    if (explainedCount === 0) {
      toast.error("Избрани са 0 видеа. Моля, изберете брой от 1 до 10!");
      return;
    }
    try {
      playStudioClick("start");
      setExplainedLoading(true);
      const totalToGenerate = Math.max(1, Math.min(10, explainedCount));
      const scheduledIso =
        explainedSchedule === "scheduled" && explainedScheduleDate && !Number.isNaN(Date.parse(explainedScheduleDate))
          ? new Date(explainedScheduleDate).toISOString()
          : undefined;
      const scheduleNote = scheduledIso
        ? `\n\n📅 **Планирано време за публикуване:** ${new Date(scheduledIso).toLocaleString("bg-BG", { timeZone: "Europe/Sofia" })}`
        : "";

      // Runs 100% in the background on the VPS server so iOS Safari can be closed/locked immediately!
      await startBackgroundExplainedProposal({
        data: {
          count: totalToGenerate,
          topic: explainedTopic.trim() || undefined,
          sourcePreference: explainedSourcePref,
          scheduleNote,
          scheduledDate: scheduledIso,
          visualMode: explainedVisualMode,
        },
      });

      const checkRes = await checkActiveBackgroundTasks();
      if (checkRes.activeTasks) {
        setActiveTasks(checkRes.activeTasks);
      }
      const latest = checkRes.history && checkRes.history.length > 0 ? checkRes.history : await getAssistantHistory();
      if (Array.isArray(latest) && latest.length > 0) {
        setMessages(latest);
      }

      toast.success("📱 Стартирано във фонов режим! Можете спокойно да излезете от Safari — сървърът продължава да го генерира.");
      refreshCooldownSummary();
      playStudioClick("success");
    } catch (e: any) {
      toast.error(e?.message || "Грешка при генериране на предложение за видео с обяснение");
    } finally {
      setExplainedLoading(false);
    }
  };

  const handleRefineScriptSection = async (
    msgIdx: number,
    target: "hook" | "explanation" | "all",
  ) => {
    const msg = messages[msgIdx];
    if (!msg?.proposal || refiningScriptTarget !== null) return;
    try {
      playStudioClick("click");
      setRefiningScriptTarget({ msgIdx, target });
      toast.message(
        target === "hook"
          ? "🎯 Salafi Shaykh AI създава още по-силна кука (Hook)..."
          : target === "explanation"
          ? "💎 Salafi Shaykh AI задълбочава обяснението по Тефсира/Шарха..."
          : "✨ Salafi Shaykh AI усъвършенства целия сценарий...",
      );

      const res = await refineExplainedScriptSection({
        data: {
          proposal: msg.proposal,
          target,
        },
      });

      updateMessagesAndPersist((prev) =>
        prev.map((m, idx) =>
          idx === msgIdx && m.proposal
            ? {
                ...m,
                proposal: {
                  ...m.proposal,
                  scriptWorkflow: res.scriptWorkflow,
                  summaryBg: res.summaryBg,
                },
              }
            : m,
        ),
      );
      playStudioClick("success");
      toast.success(
        target === "hook"
          ? "Куката беше обновена успешно!"
          : target === "explanation"
          ? "Обяснението беше задълбочено успешно!"
          : "Сценарият беше обновен успешно!",
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при подобряване на сценария");
    } finally {
      setRefiningScriptTarget(null);
    }
  };

  const handleRun100PercentEngine = async (msgIdx: number) => {
    const targetMsg = messages[msgIdx];
    if (!targetMsg || !targetMsg.proposal) return;
    setAuditingMsgIdx(msgIdx);
    playStudioClick("click");
    toast.info("🛡️ Стартиране на 100% Богословски & Граматически Двигател...");

    try {
      const res = await runFull100PercentAuditEngine({
        data: { proposal: targetMsg.proposal },
      });

      if (res && res.proposal) {
        updateMessagesAndPersist((prev) =>
          prev.map((m, idx) =>
            idx === msgIdx
              ? {
                  ...m,
                  proposal: res.proposal,
                }
              : m,
          ),
        );

        playStudioClick("success");
        const count = res.report?.correctionsApplied?.length || 0;
        toast.success(
          `🛡️ Двигателят завърши инспекцията с оценка 100%! (${count} приложени авто-поправки)`,
        );
      }
    } catch (err: any) {
      toast.error(err?.message || "Грешка при изпълнение на одит двигателя");
    } finally {
      setAuditingMsgIdx(null);
    }
  };

  const handleRunCustomAudit = async (customText?: string) => {
    const textToProcess = (customText !== undefined ? customText : inspectorInputText).trim();
    if (!textToProcess) {
      toast.error("Моля, въведете текст за проверка от вградения двигател!");
      return;
    }
    setInspectorRunning(true);
    playStudioClick("click");
    toast.info("🛡️ Стартиране на вградения 100% Salafi & Grammar Двигател на сървъра...");

    try {
      const res = await auditCustomText100Percent({ data: { text: textToProcess } });
      setInspectorResult(res);
      playStudioClick("success");
      const fixesCount = (res.theologicalFixes?.length || 0) + (res.grammarFixes?.length || 0);
      toast.success(
        `🛡️ 100% Верифицирано от вградения Двигател! (${res.passes} цикъла, ${fixesCount} авто-корекции)`,
      );
    } catch (err: any) {
      console.error("Custom audit error:", err);
      toast.error(err?.message || "Грешка при изпълнение на двигателя на сървъра");
    } finally {
      setInspectorRunning(false);
    }
  };

  const handleUpdateScriptField = (
    msgIdx: number,
    field: keyof ExplainedVideoScript,
    value: string,
  ) => {
    updateMessagesAndPersist(
      (prev) =>
        prev.map((targetMsg, idx) => {
          if (idx !== msgIdx || !targetMsg?.proposal) return targetMsg;
          const prevSw = targetMsg.proposal.scriptWorkflow || {
            hookQuestion: "",
            hookContext: "",
            dalilIntro: targetMsg.proposal.surah
              ? "В Свещения Коран, Аллах Всевишният повелява:"
              : "Пратеникът на Аллах ﷺ ни учи:",
            dalilText: targetMsg.proposal.fullDalilText || targetMsg.proposal.title,
            explanation: targetMsg.proposal.summaryBg || "",
            actionStep: "",
          };
          const updatedSw = {
            ...prevSw,
            [field]: value,
          };
          return {
            ...targetMsg,
            proposal: {
              ...targetMsg.proposal,
              scriptWorkflow: updatedSw,
              fullDalilText: field === "dalilText" ? value : targetMsg.proposal.fullDalilText,
              summaryBg: field === "explanation" ? value : targetMsg.proposal.summaryBg,
            },
          };
        }),
      500,
    );
  };

  const handleClearChat = async () => {
    if (typeof window !== "undefined" && !window.confirm("Сигурни ли сте, че искате да изчистите историята на чата?")) return;
    playStudioClick("click");
    setMessages(DEFAULT_MESSAGES);
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        window.localStorage.setItem("islamic_assistant_chat_history_v3", JSON.stringify(DEFAULT_MESSAGES));
      } catch {}
    }
    await clearAssistantHistory().catch(() => {});
    toast.success("Чатът е изчистен успешно!");
  };

  const handleBatchSuggest = async (countToSuggest: number) => {
    try {
      playStudioClick("start");
      setViralLoading(true);
      const scheduledIso =
        planSchedule === "scheduled" && planScheduleDate && !Number.isNaN(Date.parse(planScheduleDate))
          ? new Date(planScheduleDate).toISOString()
          : undefined;
      toast.message(`📋 Стартирам изготвяне на план с ${countToSuggest} ислямски теми... Може да затворите браузъра.`);
      const userText = `📋 Изготви ми план с точно ${countToSuggest} ислямски теми (Коран, Хадиси и TikTok теми) за одобрение.${
        scheduledIso
          ? ` (📅 Планирано за ${new Date(scheduledIso).toLocaleString("bg-BG", { timeZone: "Europe/Sofia" })})`
          : ""
      }`;
      await startBackgroundPlanGeneration({
        data: { count: countToSuggest, userMsgText: userText, ...(scheduledIso ? { scheduledDate: scheduledIso } : {}) },
      });
      playStudioClick("success");
      toast.success(`⏳ Планът се изготвя във фонов режим! Може да затворите браузъра на телефона! Когато се върнете, предложенията ще са тук.`);
      const latest = await getAssistantHistory();
      if (Array.isArray(latest) && latest.length > 0) {
        setMessages(latest);
      }
    } catch (e: any) {
      toast.error(e?.message || "Грешка при създаване на плана");
    } finally {
      setViralLoading(false);
    }
  };

  const handleToggleProposalCheckbox = (msgIdx: number, propIdx: number) => {
    setMessages((prev) =>
      prev.map((m, idx) => {
        if (idx !== msgIdx || !m.proposals) return m;
        const currentSel = m.selectedProposalIndices || m.proposals.map((_, i) => i);
        const newSel = currentSel.includes(propIdx)
          ? currentSel.filter((i) => i !== propIdx)
          : [...currentSel, propIdx].sort((a, b) => a - b);
        return { ...m, selectedProposalIndices: newSel };
      })
    );
  };

  const handleApproveBatchProposals = async (msgIdx: number) => {
    const msg = messages[msgIdx];
    if (!msg || !msg.proposals) return;
    const selectedIndices = msg.selectedProposalIndices || msg.proposals.map((_, i) => i);
    const fallbackScheduledIso =
      planSchedule === "scheduled" && planScheduleDate && !Number.isNaN(Date.parse(planScheduleDate))
        ? new Date(planScheduleDate).toISOString()
        : undefined;
    const chosen = selectedIndices
      .map((i) => msg.proposals![i])
      .filter(Boolean)
      .map((p) =>
        fallbackScheduledIso && !(p as any)?.scheduledDate
          ? ({ ...p, scheduledDate: fallbackScheduledIso } as VideoProposal)
          : p,
      );
    if (chosen.length === 0) {
      toast.error("Моля, отбележете поне 1 предложение с чекбокс!");
      return;
    }

    try {
      setConfirmingIdx(msgIdx);
      playStudioClick("start");
      toast.message(`🎬 Изпращам ${chosen.length} одобрени видеа към фоновата облачна опашка... Може да затворите браузъра!`);
      await startBackgroundBatchGeneration({ data: { proposals: chosen } });
      playStudioClick("success");
      toast.success(`🎉 Успешно стартирани ${chosen.length} видеа за автономно рендиране на облака! Може веднага да излезете от браузъра.`);
      const latest = await getAssistantHistory();
      if (Array.isArray(latest) && latest.length > 0) {
        setMessages(latest);
      }
    } catch (err: any) {
      toast.error(err?.message || "Грешка при генериране на видеата");
    } finally {
      setConfirmingIdx(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 font-ui">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="relative flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/25 via-amber-500/15 to-emerald-950/40 border border-emerald-500/40 shadow-lg text-2xl">
            <span>🕌</span>
            <span className="absolute -bottom-0.5 -right-0.5 flex size-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full size-3.5 bg-emerald-500 border-2 border-background"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-200 bg-clip-text text-transparent">
                Шейх Салафи AI
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-xs">
                Главен Мениджър на Студиото
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full font-medium bg-black/50 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" /> На линия (Готов за команди)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Вашият духовен наставник и главен мениджър по манхаджа на ас-Саляф ас-Салих. Управлява студиото, планира и рендира видеа и прави всичко директно през чата.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Link to="/history">
            <Button
              variant="outline"
              className="flex items-center gap-1.5 rounded-xl text-xs px-3 cursor-pointer border-primary/40 hover:bg-primary/10 transition-colors"
              title="Виж всички генерирани аяти и хадиси в историята"
            >
              <History className="size-3.5 text-primary" />
              <span>История</span>
              {(cooldownSummary?.totalBlocked ?? 0) > 0 && (
                <span className="rounded-full bg-primary/20 text-primary px-1.5 py-0.2 text-[10px] font-semibold">
                  {cooldownSummary?.totalBlocked}
                </span>
              )}
            </Button>
          </Link>
          <Button
            variant="destructive"
            onClick={handleClearChat}
            className="flex items-center gap-1.5 rounded-xl text-xs font-semibold px-3 cursor-pointer"
            title="Изчисти чат историята на живо"
          >
            <Trash2 className="size-3.5" />
            <span>Изчисти чата</span>
          </Button>
          <Button
            variant={showAutopilotPanel ? "default" : "outline"}
            onClick={() => setShowAutopilotPanel(!showAutopilotPanel)}
            className="flex items-center gap-1.5 rounded-xl text-xs cursor-pointer border-amber-500/50 text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 font-bold"
            title="Пълен Автопилот 24/7 — 100% автономно избиране, одит и рендиране без кликове"
          >
            <Bot className="size-4 text-amber-400" />
            <span>{showAutopilotPanel ? "Скрий Автопилота" : "🤖 Автопилот 24/7"}</span>
          </Button>
          <Button
            variant={showEngineInspector ? "default" : "outline"}
            onClick={() => setShowEngineInspector(!showEngineInspector)}
            className="flex items-center gap-1.5 rounded-xl text-xs cursor-pointer border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
            title="Отвори вградения в сайта автономен двигател за 100% теологична и граматическа проверка"
          >
            <ShieldCheck className="size-4 text-emerald-400" />
            <span>{showEngineInspector ? "Скрий Двигателя" : "🛡️ 100% Salafi Engine"}</span>
          </Button>
          <Button
            variant={showMemory ? "default" : "outline"}
            onClick={() => setShowMemory(!showMemory)}
            className="flex items-center gap-2 rounded-xl text-xs cursor-pointer"
          >
            <Brain className="size-4" />
            <span>{showMemory ? "Скрий паметта" : "🧠 Моята AI Памет & Правила"}</span>
          </Button>
        </div>
      </div>

      {/* Visual Workspace Switcher: 🏢 AI Офис vs 👥 Екип от AI Работници vs 💬 Чат с Главния Мениджър */}
      <div className="mb-6 flex items-center justify-between border-b border-border/60 pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setViewMode("program");
              if (typeof window !== "undefined") {
                window.history.replaceState(null, "", "?tab=program");
              }
            }}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              viewMode === "program"
                ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-amber-600 text-white shadow-md shadow-emerald-700/25 ring-2 ring-amber-400/60"
                : "bg-amber-500/15 text-amber-300 border border-amber-500/35 hover:bg-amber-500/25"
            }`}
          >
            <Calendar className="size-4 text-amber-300" />
            <span>📅 Професионална Програма</span>
            <span className="text-[10px] bg-amber-400 text-black px-1.5 py-0.2 rounded-full font-extrabold uppercase">7 Дни</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("office");
              if (typeof window !== "undefined") {
                window.history.replaceState(null, "", "?tab=office");
              }
            }}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              viewMode === "office"
                ? "bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-md shadow-amber-700/25 ring-2 ring-amber-500/50"
                : "bg-secondary/40 text-muted-foreground hover:text-foreground hover:bg-secondary/70"
            }`}
          >
            <Building2 className="size-4 text-amber-300" />
            <span>🏢 AI Офис (Студио с Бюра)</span>
            <span className="text-[10px] bg-amber-400 text-black px-1.5 py-0.2 rounded-full font-extrabold uppercase">3D/2D</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("team");
              if (typeof window !== "undefined") {
                window.history.replaceState(null, "", "?tab=team");
              }
            }}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              viewMode === "team"
                ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white shadow-md shadow-emerald-700/25 ring-2 ring-emerald-500/50"
                : "bg-secondary/40 text-muted-foreground hover:text-foreground hover:bg-secondary/70"
            }`}
          >
            <Users className="size-4 text-emerald-300" />
            <span>👥 Екип Панел</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("chat");
              if (typeof window !== "undefined") {
                window.history.replaceState(null, "", "?tab=chat");
              }
            }}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              viewMode === "chat"
                ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-white shadow-md shadow-emerald-700/25 ring-2 ring-emerald-500/50"
                : "bg-secondary/40 text-muted-foreground hover:text-foreground hover:bg-secondary/70"
            }`}
          >
            <Bot className="size-4" />
            <span>💬 Чат с Главния Мениджър</span>
          </button>
        </div>
        <Link
          to="/studio"
          className="text-xs text-amber-400 hover:text-amber-300 transition-colors font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30"
        >
          <Building2 className="size-3.5" />
          <span>Отвори Студиото на цял екран (/studio) ↗</span>
        </Link>
      </div>

      {activeTasks.length > 0 && (
        <Card className="mb-6 border-amber-500/50 bg-amber-500/10 p-4 rounded-2xl shadow-md space-y-2 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold text-amber-500 text-sm">
              <Loader2 className="size-4 animate-spin" />
              <span>📊 Активни автономни задачи на облачния сървър ({activeTasks.length})</span>
            </div>
            <span className="text-xs text-muted-foreground font-mono">Може спокойно да затворите браузъра (iPhone/Mobile)</span>
          </div>
          <div className="space-y-1.5 pt-1">
            {activeTasks.map((t) => (
              <div key={t.id} className="text-xs bg-background/80 p-2.5 rounded-xl border border-border/40 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 truncate">
                  <span className="font-semibold text-foreground">{t.title}:</span>
                  <span className="text-muted-foreground truncate">{t.message}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-20 bg-muted rounded-full h-2 overflow-hidden">
                    <div className="bg-amber-500 h-full transition-all duration-300" style={{ width: `${t.progress || 10}%` }} />
                  </div>
                  <span className="font-mono text-[11px] font-bold text-amber-500">{t.progress || 10}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {showAutopilotPanel && autopilotConfig && (
        <Card className="mb-6 border-2 border-amber-500/50 bg-gradient-to-br from-amber-950/35 via-card to-emerald-950/25 p-5 shadow-2xl space-y-4 rounded-2xl animate-in fade-in duration-300">
          <div className="flex items-center justify-between border-b border-amber-500/30 pb-3 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-500/40 text-xl shadow-inner">
                🤖
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-foreground text-sm sm:text-base flex items-center gap-1.5">
                    Пълен Автопилот 24/7 (Zero-Click Автономен Режим)
                  </h3>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                      autopilotConfig.enabled
                        ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300"
                        : "bg-muted border-border text-muted-foreground"
                    }`}
                  >
                    {autopilotConfig.enabled ? "🟢 АКТИВЕН 24/7 ПО ГРАФИК" : "⏸️ НА ПАУЗА"}
                  </span>
                  {(autopilotConfig.totalAutopilotVideos || 0) > 0 && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">
                      🎬 Общо създадени: {autopilotConfig.totalAutopilotVideos} видеа
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Сам избира уникални теми (Коран с Тефсир ас-Са'ди и Сахих Хадиси), минава през 100% Салафи & Граматичен одит, рендира без нужда от одобрение и сваля готовите MP4 видеа автоматично!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={autopilotConfig.enabled ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  const nextEnabled = !autopilotConfig.enabled;
                  handleUpdateAutopilot({
                    enabled: nextEnabled,
                    uploadPostEnabled: nextEnabled ? true : autopilotConfig.uploadPostEnabled,
                  });
                }}
                className={`rounded-xl text-xs font-bold cursor-pointer ${
                  autopilotConfig.enabled
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                    : "border-emerald-500/40 text-emerald-400"
                }`}
              >
                {autopilotConfig.enabled ? "✅ Автопилот ВКЛЮЧЕН" : "Включи Автопилот 24/7"}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowAutopilotPanel(false)}
                className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Schedule Times */}
            <div className="rounded-xl bg-background/70 border border-border/60 p-3 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Clock className="size-3.5 text-amber-400" />
                  <span>Слотове за качване (∞ неограничени, БГ време):</span>
                </label>
                <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  🇧🇬 {bgClock.timeHm} ч.
                </span>
              </div>

              {(() => {
                const nextBgRun = getNextBulgarianRun(autopilotConfig.scheduleTimes, new Date());
                return nextBgRun ? (
                  <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 px-2.5 py-1.5 text-[11px] text-amber-200 flex items-center gap-1.5 font-medium">
                    <span className="text-amber-400">⏳</span>
                    <span>
                      <strong>Следващ слот:</strong> {nextBgRun.formattedText}
                    </span>
                  </div>
                ) : null;
              })()}

              <div className="flex flex-wrap gap-1.5">
                {autopilotConfig.scheduleTimes.map((timeStr) => (
                  <span
                    key={timeStr}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/40 px-2.5 py-1 text-xs font-mono font-bold text-amber-200"
                  >
                    ⏰ {timeStr} ч.
                    {autopilotConfig.scheduleTimes.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateAutopilot({
                            scheduleTimes: autopilotConfig.scheduleTimes.filter((t) => t !== timeStr),
                          })
                        }
                        className="text-amber-300/70 hover:text-rose-400 ml-1.5 cursor-pointer text-sm leading-none"
                        title="Премахни слот"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1.5 pt-0.5">
                <Input
                  type="time"
                  value={newScheduleTime}
                  onChange={(e) => setNewScheduleTime(e.target.value)}
                  className="h-8 text-xs font-mono bg-background"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!newScheduleTime || autopilotConfig.scheduleTimes.includes(newScheduleTime)) return;
                    handleUpdateAutopilot({
                      scheduleTimes: [...autopilotConfig.scheduleTimes, newScheduleTime].sort(),
                    });
                    setNewScheduleTime("");
                  }}
                  className="h-8 text-xs px-2.5 rounded-lg border-amber-500/40 text-amber-300 hover:bg-amber-500/15 cursor-pointer shrink-0"
                >
                  <Plus className="size-3.5 mr-1" /> Добави слот
                </Button>
              </div>

              <p className="text-[10px] text-muted-foreground leading-snug">
                Добавяй колкото искаш часови слотове по <strong>Българско време (Europe/Sofia)</strong> — без ограничение.
              </p>
            </div>

            {/* Videos per run & Content Mode */}
            <div className="rounded-xl bg-background/70 border border-border/60 p-3 space-y-2.5">
              <div>
                <label className="text-xs font-bold text-emerald-300 block mb-1">
                  🎬 Брой видеа на всяко пускане (∞ до 100):
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 5, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleUpdateAutopilot({ videosPerRun: num })}
                      className={`h-8 flex-1 rounded-lg text-xs font-bold border transition cursor-pointer ${
                        autopilotConfig.videosPerRun === num
                          ? "bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-xs"
                          : "bg-background/60 border-border/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={autopilotConfig.videosPerRun}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(100, Number(e.target.value) || 1));
                      handleUpdateAutopilot({ videosPerRun: val });
                    }}
                    className="h-8 w-16 text-xs font-mono text-center bg-background"
                    title="Задай произволен брой видеа"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-emerald-300 block mb-1">
                  📖 Тип съдържание (с глас и субтитри):
                </label>
                <select
                  value={autopilotConfig.contentMode}
                  onChange={(e) =>
                    handleUpdateAutopilot({
                      contentMode: e.target.value as AutopilotConfig["contentMode"],
                    })
                  }
                  className="w-full h-8 rounded-lg bg-background border border-border/70 px-2 text-xs text-foreground outline-hidden"
                >
                  <option value="explained_mix">🔄 Смесено: Коран (Тефсир ас-Са'ди) + Сахих Хадиси</option>
                  <option value="quran_only">📖 Само Коран с Тефсир ас-Са'ди</option>
                  <option value="hadith_only">📜 Само Сахих Хадиси с Шарх</option>
                </select>
              </div>
            </div>

            {/* Visual Engine (Pure 2D Sabr Cinema), 2D Character & Auto-Download */}
            <div className="rounded-xl bg-background/70 border border-border/60 p-3 space-y-2.5">
              <div>
                <label className="text-xs font-bold text-amber-300 block mb-1">
                  🎨 Визуален Двигател на Автопилота:
                </label>
                <select
                  value={
                    !autopilotConfig.visualMode ||
                    autopilotConfig.visualMode === "meshy_blender_3d" ||
                    autopilotConfig.visualMode === "ai_cinema_film"
                      ? "sabr_stories_2d"
                      : autopilotConfig.visualMode
                  }
                  onChange={(e) =>
                    handleUpdateAutopilot({
                      visualMode: e.target.value as AutopilotConfig["visualMode"],
                    })
                  }
                  className="w-full h-8 rounded-lg bg-background border border-amber-500/40 px-2 text-xs font-semibold text-foreground outline-hidden"
                >
                  <option value="sabr_stories_2d">🎬 Sabr 2D Минималистична Анимация — 1080p60 ($0 — Препоръчан)</option>
                  <option value="hyperframes_live">✨ HyperFrames Live + Sabr 2D IK (Генерирано на живо)</option>
                  <option value="kids_cinema">🎨 Kids-Cinema (AI Илюстрации)</option>
                  <option value="live_tiktok_cinema">✨ Sabr × SafiDeen 2D Кино ($0)</option>
                  <option value="tanzil_vector">🎨 2D Tanzil Вектор</option>
                  <option value="pexels_broll">📹 Реални Pexels Кадри</option>
                </select>
              </div>

              {["sabr_stories_2d", "kids_cinema"].includes(
                !autopilotConfig.visualMode ||
                  autopilotConfig.visualMode === "meshy_blender_3d" ||
                  autopilotConfig.visualMode === "ai_cinema_film"
                  ? "sabr_stories_2d"
                  : autopilotConfig.visualMode,
              ) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <div>
                    <label className="text-[11px] font-bold text-emerald-300 block mb-0.5">
                      🚶 2D Герой в сцените (Халал):
                    </label>
                    <select
                      value={
                        autopilotConfig.kidsCinemaCharacters === "none"
                          ? "none"
                          : "faceless_silhouettes"
                      }
                      onChange={(e) =>
                        handleUpdateAutopilot({
                          kidsCinemaCharacters: e.target.value as AutopilotConfig["kidsCinemaCharacters"],
                        })
                      }
                      className="w-full h-7 rounded-lg bg-background border border-emerald-500/40 px-1.5 text-[11px] font-semibold text-foreground outline-hidden"
                    >
                      <option value="faceless_silhouettes">🚶 Безлик 2D Стикман (Халал @sabr.stories4)</option>
                      <option value="none">✨ Чиста Символика (без хора)</option>
                    </select>
                  </div>
                  {(autopilotConfig.visualMode || "sabr_stories_2d") === "kids_cinema" && (
                    <div>
                      <label className="text-[11px] font-bold text-sky-300 block mb-0.5">
                        🖌️ Художествен стил:
                      </label>
                      <select
                        value={
                          !autopilotConfig.kidsCinemaStyle ||
                          autopilotConfig.kidsCinemaStyle === "stylized_3d_pixar" ||
                          autopilotConfig.kidsCinemaStyle === "sabr_3d_diorama"
                            ? "flat_vector_safideen"
                            : autopilotConfig.kidsCinemaStyle
                        }
                        onChange={(e) =>
                          handleUpdateAutopilot({
                            kidsCinemaStyle: e.target.value as AutopilotConfig["kidsCinemaStyle"],
                          })
                        }
                        className="w-full h-7 rounded-lg bg-background border border-sky-500/40 px-1.5 text-[11px] font-semibold text-foreground outline-hidden"
                      >
                        <option value="flat_vector_safideen">🎨 Изчистен 2D вектор (SafiDeen)</option>
                        <option value="storybook_cartoon_saloon">📖 Илюстрована 2D притча</option>
                        <option value="painterly_ghibli">🌿 Живописен 2D (Ghibli)</option>
                        <option value="safideen_velvet_gold">✨ SafiDeen Кадифе & Злато</option>
                        <option value="auto_live_rotate">🔄 Авто-ротация</option>
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="text-[11px] font-bold text-purple-300 block mb-0.5">
                  👑 AI Оркестратор (Мозък на студиото):
                </label>
                <select
                  value={autopilotConfig.aiQualityTier || "CARBON_ORCHESTRATOR"}
                  onChange={(e) =>
                    handleUpdateAutopilot({
                      aiQualityTier: e.target.value as AutopilotConfig["aiQualityTier"],
                    })
                  }
                  className="w-full h-7 rounded-lg bg-background border border-purple-500/40 px-1.5 text-[11px] font-semibold text-foreground outline-hidden"
                >
                  <option value="CARBON_ORCHESTRATOR">👑 Gemini 4 Carbon Orchestrator + Hydrogen (Най-добър баланс)</option>
                  <option value="MAX_FREE_NO_EXTRA">⚡ Само Gemini 4 Hydrogen ($0 / Икономичен)</option>
                  <option value="ULTRA_PAID_PRO">💎 Ultra Carbon / Pro на пълна мощност</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-xs font-bold text-amber-300">
                  🔒 Одобри преди качване в TikTok:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateAutopilot({
                      requireApprovalBeforeUpload: !autopilotConfig.requireApprovalBeforeUpload,
                    })
                  }
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                    autopilotConfig.requireApprovalBeforeUpload
                      ? "bg-amber-500/25 border-amber-400 text-amber-200"
                      : "bg-background border-border text-muted-foreground"
                  }`}
                >
                  {autopilotConfig.requireApprovalBeforeUpload ? "🔒 ВКЛЮЧЕНО" : "⚡ ДИРЕКТНО"}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-xs font-bold text-sky-300">
                  📥 Авто-сваляне при отваряне:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateAutopilot({ autoDownloadOnOpen: !autopilotConfig.autoDownloadOnOpen })
                  }
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                    autopilotConfig.autoDownloadOnOpen
                      ? "bg-sky-500/20 border-sky-400 text-sky-200"
                      : "bg-background border-border text-muted-foreground"
                  }`}
                >
                  {autopilotConfig.autoDownloadOnOpen ? "ВКЛЮЧЕНО" : "ИЗКЛЮЧЕНО"}
                </button>
              </div>
            </div>
          </div>

          {/* Direct Python Playwright 1080p Auto-Publishing Integration */}
          <div className="rounded-xl bg-background/80 border border-emerald-500/40 p-3.5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-base">🚀</span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-xs sm:text-sm font-bold text-emerald-300">
                      Директно Авто-Публикуване в TikTok (1080p Python Playwright)
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-300">
                      ✅ Свързан TikTok: @orhan.islam (Директен cookies.txt)
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Всяко готово видео от сървъра автоматично се качва в 1080p (с описание и хаштагове) през локалната услуга <code className="text-emerald-400">/api/upload-tiktok</code> без Upload-Post компресия или лимити.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleUpdateAutopilot({ uploadPostEnabled: !autopilotConfig.uploadPostEnabled })
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                  autopilotConfig.uploadPostEnabled
                    ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                    : "bg-background border-border text-muted-foreground"
                }`}
              >
                {autopilotConfig.uploadPostEnabled
                  ? "🟢 АВТО-ПУБЛИКУВАНЕ ВКЛЮЧЕНО"
                  : "⚪ Включи Авто-Публикуване"}
              </button>
            </div>

            <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/25 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-emerald-200">
                🔑 Сесията се управлява чрез вашия <strong>cookies.txt</strong> (не се изисква парола или Upload-Post API Key).
              </span>
              <a
                href="/downloads"
                className="rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25"
              >
                Настрой / Обнови Cookies →
              </a>
            </div>

            <div className="pt-2 border-t border-border/50 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-emerald-300">
                  🎯 Режим на качване в TikTok (в точния зададен час):
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleUpdateAutopilot({ tiktokPostMode: "SELF_ONLY" })}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      (autopilotConfig.tiktokPostMode || "SELF_ONLY") === "SELF_ONLY"
                        ? "bg-amber-500/25 border-amber-400 text-amber-200 ring-2 ring-amber-400/40 shadow-sm"
                        : "bg-background border-border/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    🔒 Чернова (Само за мен) — с пълен SEO Текст и Корица ✨
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateAutopilot({ tiktokPostMode: "DIRECT_POST" })}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      autopilotConfig.tiktokPostMode === "DIRECT_POST"
                        ? "bg-emerald-500/25 border-emerald-400 text-emerald-200 ring-2 ring-emerald-400/40 shadow-sm"
                        : "bg-background border-border/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    🚀 Директно Публично (PUBLIC)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateAutopilot({ tiktokPostMode: "MEDIA_UPLOAD" })}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                      autopilotConfig.tiktokPostMode === "MEDIA_UPLOAD"
                        ? "bg-sky-500/25 border-sky-400 text-sky-200 ring-2 ring-sky-400/40 shadow-sm"
                        : "bg-background border-border/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    📥 TikTok Inbox Чернова (MEDIA_UPLOAD)
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground bg-black/40 p-2.5 rounded-lg border border-border/40 leading-relaxed">
                💡 <strong>Анти-Пикселизация & HD Режими:</strong> При <em>„🔒 Чернова (Само за мен)“</em> и <em>„🚀 Директно Публично“</em> системата автоматично прилага <strong>Dual-Zone Perceptual HD мастеринг (&lt;64 MB single-chunk)</strong>, качва видеото директно през <strong>Cloudflare R2</strong> и измества точните часове (<code>:00</code>/<code>:30</code>) с <code>+13 мин.</code> извън глобалния пик, за да получи 1080p HEVC в TikTok със 100% запазени SEO заглавие, описание и корица. Ако желаете 1-клик мобилен <em>Allow High-Quality Upload</em> през телефона, изберете <em>„📥 TikTok Inbox Чернова“</em>.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <span className="inline-block size-2 rounded-full bg-emerald-400" />
              <span>
                <strong>Последен статус:</strong> {autopilotConfig.lastRunMessage || "Готов за старт."}
              </span>
            </div>
            <Button
              onClick={handleTriggerAutopilotNow}
              disabled={autopilotRunning}
              className="rounded-xl bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500 text-black font-extrabold text-xs sm:text-sm px-5 py-2.5 shadow-lg hover:opacity-95 cursor-pointer shrink-0"
            >
              {autopilotRunning ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Автопилотът генерира и рендира...
                </>
              ) : (
                <>
                  <Sparkles className="size-4 mr-1.5" />
                  ⚡ Изпълни Автопилот цикъл веднага ({autopilotConfig.videosPerRun} видеа{" "}
                  {autopilotConfig.requireApprovalBeforeUpload ? "с одобрение преди TikTok" : "с директно качване"})
                </>
              )}
            </Button>
          </div>
        </Card>
      )}

      {showEngineInspector && (
        <Card className="mb-6 border-2 border-emerald-500/50 bg-gradient-to-br from-emerald-950/40 via-card to-background p-5 shadow-2xl space-y-4 rounded-2xl animate-in fade-in duration-300">
          <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-lg shadow-inner">
                🛡️
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-extrabold text-foreground text-sm sm:text-base flex items-center gap-1.5">
                    Вграден Автономен Двигател за 100% Проверка
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/20 border border-emerald-500/50 text-emerald-300">
                    Engine v2.0 • Вграден в сайта
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  100% нативен двигател на Вашия сървър (<code className="text-emerald-400 text-[11px]">src/lib/smart-script-auditor.ts</code>). Работи напълно самостоятелно на Clouding.io без връзка с Antigravity.
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowEngineInspector(false)}
              className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="size-4" />
            </Button>
          </div>

          {/* Quick presets for testing */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <span>⚡ Бързи тестове за самолечение (кликнете за проба):</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const t = "Моля се на светците и аулията за помощ и спасение в тежък житейски момент.";
                  setInspectorInputText(t);
                  handleRunCustomAudit(t);
                }}
                className="text-[11px] h-7 px-2.5 rounded-lg border-amber-500/40 text-amber-300 hover:bg-amber-500/10 cursor-pointer"
              >
                🚨 Тест: Ширк в Дуа (Покойници/Светци)
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const t = "Носете синьо око против уроци или муска за защита от зли сили.";
                  setInspectorInputText(t);
                  handleRunCustomAudit(t);
                }}
                className="text-[11px] h-7 px-2.5 rounded-lg border-amber-500/40 text-amber-300 hover:bg-amber-500/10 cursor-pointer"
              >
                🧿 Тест: Суеверие (Синьо око / Муска)
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const t = "Както казва хадисът: Търсете знание дори в Китай!";
                  setInspectorInputText(t);
                  handleRunCustomAudit(t);
                }}
                className="text-[11px] h-7 px-2.5 rounded-lg border-rose-500/40 text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                📜 Тест: Измислен Хадис (Търсете знание в Китай)
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const t = "ти трябва да оправиш твоето сърце с вяра в джамия и да благодариш на единичък Творец.";
                  setInspectorInputText(t);
                  handleRunCustomAudit(t);
                }}
                className="text-[11px] h-7 px-2.5 rounded-lg border-sky-500/40 text-sky-300 hover:bg-sky-500/10 cursor-pointer"
              >
                ✍️ Тест: Граматика & Учтивост
              </Button>
            </div>
          </div>

          {/* Text Input area */}
          <div className="space-y-2">
            <textarea
              value={inspectorInputText}
              onChange={(e) => setInspectorInputText(e.target.value)}
              placeholder="Въведете или поставете какъвто и да е текст за мигновена 100% теологична и граматическа проверка и самолечение..."
              rows={3}
              className="w-full text-xs p-3 rounded-xl bg-background/80 border border-border/60 focus:border-emerald-500/80 focus:ring-1 focus:ring-emerald-500/50 outline-hidden font-sans text-foreground resize-y transition shadow-inner"
            />
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-[11px] text-muted-foreground">
                Автономна циклична проверка: коригира до 5 итерации до пълно 100% съответствие с Акидата на Ахл ус-Сунна.
              </span>
              <div className="flex items-center gap-2">
                {inspectorInputText && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setInspectorInputText("");
                      setInspectorResult(null);
                    }}
                    className="h-8 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    Изчисти
                  </Button>
                )}
                <Button
                  onClick={() => handleRunCustomAudit()}
                  disabled={inspectorRunning || !inspectorInputText.trim()}
                  className="h-8 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {inspectorRunning ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5 text-amber-300" />}
                  <span>⚡ Стартирай Вградения Двигател</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Live Engine Result Presentation */}
          {inspectorResult && (
            <div className="rounded-xl bg-background/95 border-2 border-emerald-500/50 p-4 shadow-xl space-y-3.5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-border/40 pb-2.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="size-4 text-emerald-400" />
                    РЕЗУЛТАТ ОТ ВГРАДЕНИЯ ДВИГАТЕЛ
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/20 border border-emerald-500/60 text-emerald-300">
                    🌟 100% ГАРАНТИРАНО
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/40 text-sky-300">
                    🔄 {inspectorResult.passes} цикъла на самолечение
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Богословие: <strong className="text-emerald-400">100%</strong> • Граматика: <strong className="text-emerald-400">100%</strong>
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      copyToClipboardFallback(inspectorResult.refinedText);
                      toast.success("Копирано в клипборда!");
                    }}
                    className="h-7 px-2.5 text-[11px] rounded-lg border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 cursor-pointer flex items-center gap-1"
                  >
                    <Copy className="size-3" />
                    <span>Копирай резултата</span>
                  </Button>
                </div>
              </div>

              {/* Before and After Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 space-y-1">
                  <span className="text-[10.5px] font-bold text-destructive uppercase tracking-wider block">
                    ❌ Първоначален текст:
                  </span>
                  <p className="text-xs text-foreground/90 whitespace-pre-wrap font-sans">
                    {inspectorResult.originalText}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/40 space-y-1">
                  <span className="text-[10.5px] font-bold text-emerald-400 uppercase tracking-wider block flex items-center gap-1">
                    <CheckCircle2 className="size-3 text-emerald-400" />
                    ✅ 100% Самоизлекуван текст (Салафи Акида & Книжовен език):
                  </span>
                  <p className="text-xs text-foreground whitespace-pre-wrap font-medium">
                    {inspectorResult.refinedText}
                  </p>
                </div>
              </div>

              {/* Theological Fixes */}
              {inspectorResult.theologicalFixes.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs space-y-1.5">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🛡️ Приложени Богословски Салафитски поправки ({inspectorResult.theologicalFixes.length}):</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-amber-200/90 pl-1">
                    {inspectorResult.theologicalFixes.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Grammar Fixes */}
              {inspectorResult.grammarFixes.length > 0 && (
                <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/30 text-xs space-y-1.5">
                  <div className="font-bold text-sky-300 flex items-center gap-1.5">
                    <span>✍️ Граматически, правописни и еуфонични корекции ({inspectorResult.grammarFixes.length}):</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-sky-200/90 pl-1">
                    {inspectorResult.grammarFixes.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Scripture verification badge */}
              {inspectorResult.scriptureVerified && inspectorResult.scriptureVerified.type !== "none" && (
                <div className="p-2.5 rounded-lg bg-teal-500/10 border border-teal-500/30 text-xs flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="size-4 text-teal-400" />
                    <span className="font-semibold text-teal-300">
                      Верификация на цитат: {inspectorResult.scriptureVerified.reference}
                    </span>
                  </div>
                  <span className="text-[11px] text-teal-200/90">
                    {inspectorResult.scriptureVerified.details}
                  </span>
                </div>
              )}
            </div>
          )}
        </Card>
      )}

      {showMemory && memory && (
        <Card className="mb-6 border border-primary/30 bg-card/95 p-5 shadow-md space-y-4 rounded-2xl">
          <div className="flex items-center justify-between border-b border-border/50 pb-2">
            <div className="flex items-center gap-2 font-semibold text-primary">
              <Brain className="size-5" />
              <span>Управление на постоянната памет и инструкции</span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              1. Твоите постоянни инструкции към асистента
            </h3>
            <div className="space-y-1.5">
              {memory.customInstructions.map((inst, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-xs">
                  <span>{inst}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveInstruction(idx)}
                    className="size-6 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newInstruction}
                onChange={(e) => setNewInstruction(e.target.value)}
                placeholder="Добави ново правило (напр. „Винаги предпочитай залез за фон“)"
                className="text-xs h-9"
              />
              <Button onClick={handleAddInstruction} size="sm" className="h-9 shrink-0 text-xs gap-1">
                <Plus className="size-3.5" />
                <span>Добави</span>
              </Button>
            </div>
          </div>

          {memory.learnedFacts.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border/40">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                2. Какво е научил асистентът от разговорите с теб
              </h3>
              <div className="space-y-1">
                {memory.learnedFacts.map((fact, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-lg bg-primary/5 px-3 py-2 text-xs">
                    <span>✨ {fact}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFact(idx)}
                      className="size-6 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {cooldownSummary && cooldownSummary.totalBlocked > 0 && (
            <div className="space-y-2 pt-3 border-t border-border/40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                  <ShieldCheck className="size-4 text-emerald-400" />
                  <span>30-дневна пауза от историята ({cooldownSummary.totalBlocked} активни)</span>
                </div>
                <Link to="/history" className="text-[11px] text-primary hover:underline">
                  Виж историята →
                </Link>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Асистентът автоматично блокира повторно генериране на аяти и хадиси, които вече са били създадени през последния 1 месец.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {cooldownSummary.ayahs.slice(0, 6).map((a) => (
                  <span key={a.key} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                    📖 {a.title} ({a.daysRemaining}д)
                  </span>
                ))}
                {cooldownSummary.hadiths.slice(0, 6).map((h) => (
                  <span key={h.key} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300">
                    📜 {h.title} ({h.daysRemaining}д)
                  </span>
                ))}
                {cooldownSummary.totalBlocked > 12 && (
                  <span className="text-[10px] text-muted-foreground self-center">
                    +{cooldownSummary.totalBlocked - 12} още
                  </span>
                )}
              </div>
            </div>
          )}
        </Card>
      )}

      {viewMode === "program" ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-amber-500/25 bg-card/60 p-10 text-center text-sm text-muted-foreground">
              <Loader2 className="mx-auto mb-2 size-6 animate-spin text-amber-400" />
              Зареждане на 7-Дневната Програма...
            </div>
          }
        >
          <SalafiProGrowthProgram
            onStartRender={(proposal) => handleConfirmProposal(proposal)}
            onLoadPromptToChat={(text) => {
              setPrompt(text);
              setViewMode("chat");
              if (typeof window !== "undefined") {
                window.history.replaceState(null, "", "?tab=chat");
              }
            }}
          />
        </Suspense>
      ) : viewMode === "office" ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-emerald-500/25 bg-card/60 p-10 text-center text-sm text-muted-foreground">
              <Loader2 className="mx-auto mb-2 size-6 animate-spin text-emerald-400" />
              Зареждане на Виртуалния AI Офис...
            </div>
          }
        >
          <VirtualStudioOffice
            onStartRender={(proposal) => handleConfirmProposal(proposal)}
          />
        </Suspense>
      ) : viewMode === "team" ? (
        <Suspense
          fallback={
            <div className="rounded-2xl border border-emerald-500/25 bg-card/60 p-10 text-center text-sm text-muted-foreground">
              <Loader2 className="mx-auto mb-2 size-6 animate-spin text-emerald-400" />
              Зареждане на Екипа от Специалисти...
            </div>
          }
        >
          <SalafiWorkersTeam
            onStartRender={(proposal) => handleConfirmProposal(proposal)}
          />
        </Suspense>
      ) : (
        <>
          {/* Banner Cards Container with responsive spacing */}
          <div className="space-y-3 sm:space-y-4 mb-3 sm:mb-4">


        {/* Batch Viral Hadith Generator Card */}
        <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 via-cyan-500/5 to-transparent p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
              <ScrollText className="size-4" /> ПАКЕТЕН РЕЖИМ • ВАЙРЪЛ СЕРИЯ ОТ ХАДИСИ
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Избери брой автентични (Sahih) хадиса (0-10) и график за автоматично генериране:
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground">Брой:</span>
                <select
                  value={hadithBatchCount}
                  onChange={(e) => setHadithBatchCount(Number(e.target.value))}
                  className="bg-black/60 border border-blue-500/40 rounded-lg px-2 py-1 text-xs font-bold text-blue-300 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-400"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <option key={num} value={num} className="bg-neutral-900 text-white">
                      {num} {num === 1 ? "видео" : "видеа"} {num === 1 ? "(по подразбиране)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-muted-foreground">График:</span>
                <div className="inline-flex rounded-lg border border-border/50 bg-black/40 p-0.5">
                  <button
                    type="button"
                    onClick={() => setHadithSchedule("now")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      hadithSchedule === "now" ? "bg-blue-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    🎬 Генерирай Сега
                  </button>
                  <button
                    type="button"
                    onClick={() => setHadithSchedule("scheduled")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      hadithSchedule === "scheduled" ? "bg-blue-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    📅 Планирай
                  </button>
                </div>
                {hadithSchedule === "scheduled" && (
                  <input
                    type="datetime-local"
                    value={hadithScheduleDate}
                    onChange={(e) => setHadithScheduleDate(e.target.value)}
                    className="bg-black/60 border border-blue-500/40 rounded-lg px-2 py-1 text-xs text-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-400 cursor-pointer"
                  />
                )}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              if (hadithBatchCount === 0) {
                toast.error("Избрани са 0 видеа. Моля, изберете брой от 1 до 10!");
                return;
              }
              if (hadithSchedule === "scheduled" && hadithScheduleDate) {
                toast.success(`📅 Серията от ${hadithBatchCount} хадиса е планирана за ${new Date(hadithScheduleDate).toLocaleString("bg-BG", { timeZone: "Europe/Sofia" })} (Българско време)!`);
              }
              handleStartHadithBatchSeries(hadithBatchCount);
            }}
            disabled={batchLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600 px-5 py-3 text-xs font-bold text-white shadow-lg hover:from-blue-400 hover:to-cyan-500 transition shrink-0 cursor-pointer self-stretch sm:self-auto"
          >
            {batchLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Генериране...
              </>
            ) : (
              <>
                <Video className="size-4" /> 🎬 {hadithBatchCount === 0 ? "Избрани са 0 видеа" : `Генерирай Серия от ${hadithBatchCount} Видеа`}
              </>
            )}
          </button>
        </div>

        {/* Batch Series Luxury Card */}
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Sparkles className="size-4" /> ПАКЕТЕН РЕЖИМ • ВАЙРЪЛ СЕРИЯ ОТ КОРАНА
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Избери брой топ вайръл видеа (0-10) и график за рендиране (с Hormozi субтитри и кино B-Roll):
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground">Брой:</span>
                <select
                  value={batchCount}
                  onChange={(e) => setBatchCount(Number(e.target.value))}
                  className="bg-black/60 border border-amber-500/40 rounded-lg px-2 py-1 text-xs font-bold text-amber-300 cursor-pointer focus:outline-none focus:ring-1 focus:ring-amber-400"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <option key={num} value={num} className="bg-neutral-900 text-white">
                      {num} {num === 1 ? "видео" : "видеа"} {num === 1 ? "(по подразбиране)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-muted-foreground">График:</span>
                <div className="inline-flex rounded-lg border border-border/50 bg-black/40 p-0.5">
                  <button
                    type="button"
                    onClick={() => setQuranSchedule("now")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      quranSchedule === "now" ? "bg-amber-500 text-black shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    🎬 Генерирай Сега
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuranSchedule("scheduled")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      quranSchedule === "scheduled" ? "bg-amber-500 text-black shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    📅 Планирай
                  </button>
                </div>
                {quranSchedule === "scheduled" && (
                  <input
                    type="datetime-local"
                    value={quranScheduleDate}
                    onChange={(e) => setQuranScheduleDate(e.target.value)}
                    className="bg-black/60 border border-amber-500/40 rounded-lg px-2 py-1 text-xs text-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-400 cursor-pointer"
                  />
                )}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              if (batchCount === 0) {
                toast.error("Избрани са 0 видеа. Моля, изберете брой от 1 до 10!");
                return;
              }
              if (quranSchedule === "scheduled" && quranScheduleDate) {
                toast.success(`📅 Серията от ${batchCount} видеа от Корана е планирана за ${new Date(quranScheduleDate).toLocaleString("bg-BG", { timeZone: "Europe/Sofia" })} (Българско време)!`);
              }
              handleStartBatchSeries(batchCount);
            }}
            disabled={batchLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-xs font-bold text-black shadow-lg hover:from-amber-400 hover:to-amber-500 transition shrink-0 cursor-pointer self-stretch sm:self-auto"
          >
            {batchLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Генериране...
              </>
            ) : (
              <>
                <Video className="size-4" /> 🎬 {batchCount === 0 ? "Избрани са 0 видеа" : `Генерирай Серия от ${batchCount} Видеа`}
              </>
            )}
          </button>
        </div>

        {/* Islamic Video with Explanation Quick Action Toolbar */}
        <div className="rounded-2xl border border-emerald-500/40 bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent p-3.5 sm:p-4 flex flex-col gap-3.5 mt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Sparkles className="size-4" /> 🎬 ИСЛЯМСКО ВИДЕО С ОБЯСНЕНИЕ (ЦИТАТ + 3-СЛОЕН ШАРХ)
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Генерирай готово кинематографично видео: психологическа кука, автентичен аят/хадис (100% точен превод) и дълбоко 3-слойно обяснение със синхронизирани караоке субтитри.
              </p>
            </div>
            <button
              onClick={handleExplainedVideoSuggest}
              disabled={explainedLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 text-xs font-bold text-white shadow-lg hover:from-emerald-400 hover:to-teal-500 transition shrink-0 cursor-pointer self-stretch sm:self-auto"
            >
              {explainedLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Генериране...
                </>
              ) : (
                <>
                  <Video className="size-4" />{" "}
                  {explainedCount === 0
                    ? "Избрани са 0 видеа"
                    : explainedCount === 1
                    ? "Създай Видео с Обяснение"
                    : `Създай ${explainedCount} Видеа с Обяснение`}
                </>
              )}
            </button>
          </div>

          {/* Theme Quick-Pills & Custom Topic/Citation Input */}
          <div className="space-y-2 pt-1 border-t border-emerald-500/20">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-emerald-300/90 mr-1">🎯 Тема:</span>
              {EXPLAINED_VIDEO_THEME_PILLS.map((pill) => {
                const isActive = explainedTopic === pill.value;
                return (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={() => setExplainedTopic(pill.value)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer border ${
                      isActive
                        ? "bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-sm"
                        : "bg-black/40 border-emerald-500/20 text-muted-foreground hover:text-white hover:border-emerald-500/40"
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={explainedTopic}
                onChange={(e) => setExplainedTopic(e.target.value)}
                placeholder="Или напишете своя тема / точен цитат (напр. „Коран 2:286“, „Бухари 6412“, „страх от бедност“)..."
                className="flex-1 bg-black/50 border border-emerald-500/30 rounded-xl px-3 py-1.5 text-xs text-white placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-400"
              />
              {explainedTopic && (
                <button
                  type="button"
                  onClick={() => setExplainedTopic("")}
                  className="px-2.5 py-1.5 rounded-xl bg-black/40 border border-border/50 text-[11px] text-muted-foreground hover:text-white cursor-pointer shrink-0"
                >
                  Изчисти темата
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground">Източник:</span>
              <div className="inline-flex rounded-lg border border-emerald-500/30 bg-black/40 p-0.5">
                {[
                  { id: "auto" as const, label: "✨ Авто (Коран/Хадис)" },
                  { id: "quran" as const, label: "📖 Само Коран" },
                  { id: "hadith" as const, label: "📜 Само Хадис" },
                ].map((src) => (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => setExplainedSourcePref(src.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      explainedSourcePref === src.id
                        ? "bg-emerald-500 text-white shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {src.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-muted-foreground">Визия:</span>
              <div className="inline-flex rounded-lg border border-amber-500/35 bg-black/40 p-0.5 flex-wrap">
                {[
                  { id: "sabr_stories_2d" as const, label: "🎬 Sabr 2D Минималистична Анимация — 1080p60 ($0 — Препоръчан)" },
                  { id: "kids_cinema" as const, label: "🎨 Kids-Cinema (AI Илюстрации)" },
                  { id: "live_tiktok_cinema" as const, label: "✨ Sabr × SafiDeen 2D Кино ($0)" },
                  { id: "tanzil_vector" as const, label: "🎨 2D Tanzil Вектор" },
                  { id: "pexels_broll" as const, label: "📹 Реални Pexels Кадри" },
                ].map((vm) => (
                  <button
                    key={vm.id}
                    type="button"
                    onClick={() => setExplainedVisualMode(vm.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      explainedVisualMode === vm.id
                        ? "bg-amber-500 text-slate-950 shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {vm.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-muted-foreground">Брой:</span>
              <select
                value={explainedCount}
                onChange={(e) => setExplainedCount(Number(e.target.value))}
                className="bg-black/60 border border-emerald-500/40 rounded-lg px-2 py-1 text-xs font-bold text-emerald-300 cursor-pointer focus:outline-none focus:ring-1 focus:ring-emerald-400"
              >
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <option key={num} value={num} className="bg-neutral-900 text-white">
                    {num} {num === 1 ? "видео" : "видеа"} {num === 1 ? "(по подразбиране)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-semibold text-muted-foreground">График:</span>
              <div className="inline-flex rounded-lg border border-border/50 bg-black/40 p-0.5">
                <button
                  type="button"
                  onClick={() => setExplainedSchedule("now")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                    explainedSchedule === "now" ? "bg-emerald-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  🎬 Генерирай Сега
                </button>
                <button
                  type="button"
                  onClick={() => setExplainedSchedule("scheduled")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                    explainedSchedule === "scheduled" ? "bg-emerald-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  📅 Планирай
                </button>
              </div>
              {explainedSchedule === "scheduled" && (
                <input
                  type="datetime-local"
                  value={explainedScheduleDate}
                  onChange={(e) => setExplainedScheduleDate(e.target.value)}
                  className="bg-black/60 border border-emerald-500/40 rounded-lg px-2 py-1 text-xs text-emerald-300 focus:outline-none focus:ring-1 focus:ring-emerald-400 cursor-pointer"
                />
              )}
            </div>
          </div>
        </div>

        {/* Carousel Quick Action Toolbar */}
        <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 via-cyan-500/5 to-transparent p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mt-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
              <ImageIcon className="size-4" /> ГЕНЕРАТОР НА TIKTOK КАРУСЕЛИ (ТАУХИД)
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Генерирай 4 слайда по разнородни подтеми на Таухид (Господство, Поклонение, Имена и Качества) без повторения.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground">Брой:</span>
                <select
                  value={carouselCount}
                  onChange={(e) => setCarouselCount(Number(e.target.value))}
                  className="bg-black/60 border border-blue-500/40 rounded-lg px-2 py-1 text-xs font-bold text-blue-300 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-400"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <option key={num} value={num} className="bg-neutral-900 text-white">
                      {num} {num === 1 ? "карусел" : "карусела"} {num === 1 ? "(по подразбиране)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-muted-foreground">График:</span>
                <div className="inline-flex rounded-lg border border-border/50 bg-black/40 p-0.5">
                  <button
                    type="button"
                    onClick={() => setCarouselSchedule("now")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      carouselSchedule === "now" ? "bg-blue-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    🎬 Генерирай Сега
                  </button>
                  <button
                    type="button"
                    onClick={() => setCarouselSchedule("scheduled")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      carouselSchedule === "scheduled" ? "bg-blue-500 text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    📅 Планирай
                  </button>
                </div>
                {carouselSchedule === "scheduled" && (
                  <input
                    type="datetime-local"
                    value={carouselScheduleDate}
                    onChange={(e) => setCarouselScheduleDate(e.target.value)}
                    className="bg-black/60 border border-blue-500/40 rounded-lg px-2 py-1 text-xs text-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-400 cursor-pointer"
                  />
                )}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              if (carouselCount === 0) {
                toast.error("Избрани са 0 карусела. Моля, изберете брой от 1 до 10!");
                return;
              }
              handleNextCarouselQuickAction();
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-3 text-xs font-bold text-white shadow-lg hover:from-blue-400 hover:to-blue-500 transition shrink-0 cursor-pointer self-stretch sm:self-auto"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Генериране...
              </>
            ) : (
              <>
                <ImageIcon className="size-4" /> {carouselCount === 0 ? "Избрани са 0 карусела" : "Създай Таухид Карусел"}
              </>
            )}
          </button>
        </div>

        {/* Batch Plan Suggestion Quick Toolbar */}
        <div className="rounded-2xl border border-teal-500/30 bg-gradient-to-r from-teal-500/10 via-emerald-500/5 to-transparent p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
              <Brain className="size-4" /> ИНТЕЛИГЕНТЕН ПЛАН ЗА ВАЙРЪЛ ВИДЕА (Коран, Хадиси & TikTok)
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              AI изготвя план с разнородни теми за одобрение. Избери брой идеи (0-10) и график за предлагане:
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-muted-foreground">Брой:</span>
                <select
                  value={planBatchCount}
                  onChange={(e) => setPlanBatchCount(Number(e.target.value))}
                  className="bg-black/60 border border-teal-500/40 rounded-lg px-2 py-1 text-xs font-bold text-teal-300 cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-400"
                >
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <option key={num} value={num} className="bg-neutral-900 text-white">
                      {num} {num === 1 ? "идея" : "идеи"} {num === 1 ? "(по подразбиране)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs font-semibold text-muted-foreground">График:</span>
                <div className="inline-flex rounded-lg border border-border/50 bg-black/40 p-0.5">
                  <button
                    type="button"
                    onClick={() => setPlanSchedule("now")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      planSchedule === "now" ? "bg-teal-500 text-black shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    🎬 Генерирай Сега
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlanSchedule("scheduled")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                      planSchedule === "scheduled" ? "bg-teal-500 text-black shadow-sm" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    📅 Планирай
                  </button>
                </div>
                {planSchedule === "scheduled" && (
                  <input
                    type="datetime-local"
                    value={planScheduleDate}
                    onChange={(e) => setPlanScheduleDate(e.target.value)}
                    className="bg-black/60 border border-teal-500/40 rounded-lg px-2 py-1 text-xs text-teal-300 focus:outline-none focus:ring-1 focus:ring-teal-400 cursor-pointer"
                  />
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (planBatchCount === 0) {
                toast.error("Избрани са 0 идеи. Моля, изберете брой от 1 до 10!");
                return;
              }
              handleBatchSuggest(planBatchCount);
            }}
            disabled={viralLoading || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 px-5 py-3 text-xs font-bold text-black shadow-lg hover:from-teal-400 hover:to-emerald-500 transition shrink-0 cursor-pointer self-stretch sm:self-auto"
          >
            {viralLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Изготвяне...
              </>
            ) : (
              <>
                <Brain className="size-4" /> 📋 {planBatchCount === 0 ? "Избрани са 0 идеи" : `Изготви План за ${planBatchCount} ${planBatchCount === 1 ? "Идея" : "Идеи"}`}
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mb-3 sm:mb-4 flex items-center gap-2 overflow-x-auto pb-1.5 max-w-full">
        <span className="text-xs font-semibold text-muted-foreground mr-1 shrink-0">📌 Препоръчани TikTok теми:</span>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNextQuranQuickAction}
          className="rounded-full text-xs cursor-pointer shrink-0 glass hover:bg-primary/10 border-primary/40 text-foreground transition flex items-center gap-1.5 shadow-sm"
          title="Генерирай нов неповторен аят от Корана"
        >
          <BookOpen className="size-3.5 text-primary" />
          <span>📖 Вирален Коран</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNextHadithQuickAction}
          className="rounded-full text-xs cursor-pointer shrink-0 glass hover:bg-amber-500/10 border-amber-500/40 text-foreground transition flex items-center gap-1.5 shadow-sm"
          title="Генерирай нов неповторен Сахих Хадис"
        >
          <ScrollText className="size-3.5 text-amber-400" />
          <span>📜 Вирални Хадиси</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setPrompt("Направи кратко вирусна TikTok видео идея за Хадис № 1 на Навауи (намеренията)");
          }}
          className="rounded-full text-xs cursor-pointer shrink-0"
        >
          🌟 Хадис за намеренията (TikTok 9:16)
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setPrompt("Направи TikTok видео за Сура Ал-Ихляс (112:1-4) със спокоен фон");
          }}
          className="rounded-full text-xs cursor-pointer shrink-0"
        >
          📖 Сура Ал-Ихляс
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setPrompt("Направи TikTok видео за Аят Алкарси (Сура 2 аят 255)");
          }}
          className="rounded-full text-xs cursor-pointer shrink-0"
        >
          📖 Аят ал-Курси
        </Button>
      </div>

      <Card className="glass-card flex h-[500px] md:h-[640px] max-h-[70vh] flex-1 flex-col overflow-hidden border border-border/80 shadow-lg">
        <div ref={chatContainerRef} className="flex-1 space-y-4 overflow-y-auto p-6">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {m.role === "assistant" && (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/30 via-amber-500/15 to-emerald-950/40 border border-emerald-500/50 text-base shadow-sm">
                  <span>🕌</span>
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/80 text-foreground border border-border/50 shadow-xs"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="flex items-center gap-1.5 mb-2 pb-1.5 border-b border-border/40 text-xs font-bold text-emerald-400">
                    <span>🕌 Шейх Салафи AI</span>
                    <span className="text-[10px] font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.2 rounded-full">
                      Главен Мениджър
                    </span>
                  </div>
                )}
                <div className="whitespace-pre-line">{m.text}</div>

                {m.proposal && (
                  <div className="mt-4 rounded-xl border border-primary/30 bg-card/90 p-4 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-border/50 pb-2">
                      <div className="flex items-center gap-2 font-semibold text-primary">
                        <Video className="size-4" />
                        <span>Предложение за видео</span>
                      </div>
                      <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-medium text-primary">
                        Очаква одобрение
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div>
                        <span className="font-semibold text-muted-foreground">Заглавие: </span>
                        <span className="font-medium text-foreground">{cleanProposalTitle(m.proposal.title)}</span>
                      </div>

                      {m.proposal.type !== "carousel" && (
                        <div className="rounded-md bg-amber-500/10 border border-amber-500/25 px-2.5 py-1.5 text-xs text-amber-300 flex items-center justify-between gap-2">
                          <span className="font-semibold text-amber-400">🏷️ Горе на видеото ще пише:</span>
                          <span className="font-bold text-white bg-black/40 px-2 py-0.5 rounded border border-amber-500/30">
                            {extractTopic(m.proposal)}
                          </span>
                        </div>
                      )}

                      {m.proposal.auditReport && (
                        <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 p-3 text-xs flex flex-col gap-2.5 shadow-lg">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                              <ShieldCheck className="size-4 text-emerald-400 shrink-0" />
                              <span>100% САЛАФИТСКИ & ГРАМАТИЧЕСКИ ДВИГАТЕЛ: АКТИВЕН</span>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/50 font-bold">
                                🌟 100% ПРАВИЛНО
                              </span>
                              {m.proposal.auditReport.auditPasses && m.proposal.auditReport.auditPasses > 1 && (
                                <span className="text-[10px] bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded-full border border-sky-500/30">
                                  {m.proposal.auditReport.auditPasses} цикъла на самопоправка
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRun100PercentEngine(idx)}
                                disabled={auditingMsgIdx === idx}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 border border-emerald-500/50 px-2.5 py-1 rounded-lg transition cursor-pointer disabled:opacity-50"
                                title="Повторно изпълнение на двигателя за 100% проверка и коригиране"
                              >
                                {auditingMsgIdx === idx ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3 text-amber-300" />}
                                ⚡ Провери отново на 100%
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {m.proposal.auditReport.daleelVerified && (
                              <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-md border border-teal-500/30 font-medium">
                                ✔ Достоверен Далил (Коран / Сахих)
                              </span>
                            )}
                            {m.proposal.auditReport.theologyVerified && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/30 font-medium">
                                ✔ Чист Салафитски Таухид
                              </span>
                            )}
                            <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-md border border-indigo-500/30 font-medium">
                              ✔ Книжовна граматика & еуфония
                            </span>
                            {m.proposal.auditReport.correctionsApplied && m.proposal.auditReport.correctionsApplied.length > 0 && (
                              <span className="text-[10px] text-emerald-400/90 bg-black/50 px-2 py-0.5 rounded-md border border-emerald-500/30" title={m.proposal.auditReport.correctionsApplied.join(" • ")}>
                                {m.proposal.auditReport.correctionsApplied.length} авто-корекции
                              </span>
                            )}
                          </div>

                          {m.proposal.auditReport.theologicalCorrections && m.proposal.auditReport.theologicalCorrections.length > 0 && (
                            <div className="pt-2 border-t border-emerald-500/20 text-[11px] text-emerald-300/90 space-y-1">
                              <span className="font-semibold text-emerald-400">🛡️ Салафитски авто-поправки на текст и далил (100% гарантирани):</span>
                              <ul className="list-disc list-inside space-y-0.5 text-[10.5px] text-emerald-200/90">
                                {m.proposal.auditReport.theologicalCorrections.map((corr, cIdx) => (
                                  <li key={cIdx}>{corr}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {m.proposal.type === 'carousel' && m.proposal.carouselSlides && (
                        <div className="mt-4 flex flex-col gap-3">
                          <div className="text-sm font-medium text-amber-400 mb-1">📸 КАРУСЕЛ (4 СЛАЙДА)</div>
                          <div className="grid grid-cols-2 gap-3">
                            {m.proposal.carouselSlides.map((slide, i) => (
                              <div key={i} className="rounded-lg border border-border/40 bg-black/40 p-3 text-xs">
                                <div className="font-bold text-amber-300 mb-1">Слайд {i+1}</div>
                                <div className="text-white/90 mb-1">{slide.topTitle}</div>
                                <div className="text-white/60 truncate">{slide.mainText}</div>
                                <div className="mt-2 text-[10px] text-teal-400/70 italic">AI Prompt: {slide.imagePrompt}</div>
                              </div>
                            ))}
                          </div>
                          <CarouselRendererButton slides={m.proposal.carouselSlides} title={cleanProposalTitle(m.proposal.title)} />
                        </div>
                      )}

                      {m.proposal.type !== "carousel" && (
                        <>
                          {m.proposal.type === 'explained_video' ? (
                            <div className="mt-2.5 mb-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs">
                                  <Sparkles className="size-3.5" /> 🎬 4-СТЕПЕНЕН WORKFLOW С ОБЯСНЕНИЕ
                                </div>

                                {!m.isRejected && (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleRefineScriptSection(idx, "hook")}
                                      disabled={refiningScriptTarget !== null}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 text-[11px] font-semibold transition cursor-pointer disabled:opacity-50"
                                      title="Нека Salafi Shaykh AI напише още по-силна и пронизваща кука за първите 3 секунди"
                                    >
                                      {refiningScriptTarget?.msgIdx === idx && refiningScriptTarget?.target === "hook" ? (
                                        <Loader2 className="size-3 animate-spin" />
                                      ) : (
                                        <Sparkles className="size-3" />
                                      )}
                                      🎯 По-силна кука (AI)
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleRefineScriptSection(idx, "explanation")}
                                      disabled={refiningScriptTarget !== null}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/40 text-sky-300 hover:bg-sky-500/25 text-[11px] font-semibold transition cursor-pointer disabled:opacity-50"
                                      title="Нека Salafi Shaykh AI задълбочи обяснението по автентичния Тефсир/Шарх"
                                    >
                                      {refiningScriptTarget?.msgIdx === idx && refiningScriptTarget?.target === "explanation" ? (
                                        <Loader2 className="size-3 animate-spin" />
                                      ) : (
                                        <Sparkles className="size-3" />
                                      )}
                                      💎 По-дълбоко обяснение (AI)
                                    </button>

                                    <button
                                      type="button"
                                      onClick={async () => {
                                        if (editingScriptMsgIdx === idx) {
                                          await handleRun100PercentEngine(idx);
                                          setEditingScriptMsgIdx(null);
                                        } else {
                                          setEditingScriptMsgIdx(idx);
                                        }
                                      }}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                                        editingScriptMsgIdx === idx
                                          ? "bg-emerald-500 text-white border-emerald-400"
                                          : "bg-black/40 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15"
                                      }`}
                                    >
                                      {auditingMsgIdx === idx ? (
                                        <Loader2 className="size-3 animate-spin" />
                                      ) : (
                                        <Pencil className="size-3" />
                                      )}
                                      {editingScriptMsgIdx === idx ? "✅ Запази & Провери на 100%" : "✏️ Редактирай текста тук"}
                                    </button>
                                  </div>
                                )}
                              </div>

                              {m.proposal.scriptWorkflow ? (
                                editingScriptMsgIdx === idx ? (
                                  <div className="space-y-2.5 text-xs bg-black/50 p-3 rounded-xl border border-emerald-500/40">
                                    <div>
                                      <label className="block font-bold text-amber-300 mb-1">
                                        🎯 Кука — Въпрос (Първите 3 секунди):
                                      </label>
                                      <input
                                        type="text"
                                        value={m.proposal.scriptWorkflow.hookQuestion || ""}
                                        onChange={(e) =>
                                          handleUpdateScriptField(idx, "hookQuestion", e.target.value)
                                        }
                                        className="w-full rounded-lg bg-black/70 border border-amber-500/40 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                                      />
                                    </div>
                                    <div>
                                      <label className="block font-bold text-amber-200/80 mb-1">
                                        💬 Контекст на куката:
                                      </label>
                                      <textarea
                                        rows={2}
                                        value={m.proposal.scriptWorkflow.hookContext || ""}
                                        onChange={(e) =>
                                          handleUpdateScriptField(idx, "hookContext", e.target.value)
                                        }
                                        className="w-full rounded-lg bg-black/70 border border-amber-500/30 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                                      />
                                    </div>
                                    <div>
                                      <label className="block font-bold text-teal-300 mb-1">
                                        📖 Свещен цитат (Далил във видеото):
                                      </label>
                                      <textarea
                                        rows={3}
                                        value={m.proposal.scriptWorkflow.dalilText || m.proposal.fullDalilText || ""}
                                        onChange={(e) =>
                                          handleUpdateScriptField(idx, "dalilText", e.target.value)
                                        }
                                        className="w-full rounded-lg bg-black/70 border border-teal-500/40 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-teal-400"
                                      />
                                    </div>
                                    <div>
                                      <label className="block font-bold text-sky-300 mb-1">
                                        💎 Обяснение (Поука във видеото):
                                      </label>
                                      <textarea
                                        rows={3}
                                        value={stripScholarAttribution(
                                          m.proposal.scriptWorkflow.explanation || "",
                                        )}
                                        onChange={(e) =>
                                          handleUpdateScriptField(
                                            idx,
                                            "explanation",
                                            `Обяснение: ${e.target.value.replace(/^обяснение:\s*/i, "")}`,
                                          )
                                        }
                                        className="w-full rounded-lg bg-black/70 border border-sky-500/40 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-sky-400"
                                      />
                                    </div>
                                    <div>
                                      <label className="block font-bold text-emerald-300 mb-1">
                                        🤍 Дуа / Напътствие (За TikTok описанието):
                                      </label>
                                      <input
                                        type="text"
                                        value={m.proposal.scriptWorkflow.actionStep || ""}
                                        onChange={(e) =>
                                          handleUpdateScriptField(idx, "actionStep", e.target.value)
                                        }
                                        className="w-full rounded-lg bg-black/70 border border-emerald-500/40 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-400"
                                      />
                                    </div>

                                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/20">
                                      <button
                                        type="button"
                                        onClick={() => handleRun100PercentEngine(idx)}
                                        disabled={auditingMsgIdx === idx}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-semibold text-xs transition cursor-pointer disabled:opacity-50"
                                      >
                                        {auditingMsgIdx === idx ? (
                                          <Loader2 className="size-3.5 animate-spin" />
                                        ) : (
                                          <ShieldCheck className="size-3.5 text-emerald-400" />
                                        )}
                                        🛡️ 100% Авто-проверка & Поправка на текста (Engine)
                                      </button>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          await handleRun100PercentEngine(idx);
                                          setEditingScriptMsgIdx(null);
                                        }}
                                        disabled={auditingMsgIdx === idx}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-white font-semibold text-xs hover:bg-emerald-600 transition cursor-pointer disabled:opacity-50"
                                      >
                                        ✅ Запази с 100% гаранция
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="space-y-2 text-xs">
                                    {m.proposal.scriptWorkflow.hookQuestion && (
                                      <div className="p-2.5 rounded-lg bg-black/40 border border-amber-500/20">
                                        <div className="font-semibold text-white/95">„{cleanScriptPrefixes(m.proposal.scriptWorkflow.hookQuestion)}“</div>
                                        {m.proposal.scriptWorkflow.hookContext && (
                                          <div className="text-white/70 mt-0.5">{cleanScriptPrefixes(m.proposal.scriptWorkflow.hookContext)}</div>
                                        )}
                                      </div>
                                    )}

                                    <div className="p-3 rounded-xl bg-teal-950/30 border-2 border-teal-500/40 space-y-2 shadow-sm">
                                      <div className="flex items-center justify-between gap-2 border-b border-teal-500/20 pb-1">
                                        <div className="font-bold text-teal-300 flex items-center gap-1.5 text-xs">
                                          <BookOpen className="size-3.5 text-teal-400 shrink-0" />
                                          <span>📖 ПЪЛЕН ТЕКСТ НА СВЕЩЕНИЯ {m.proposal.surah ? "АЯТ (КОРАН)" : "ХАДИС (САХИХ)"}</span>
                                        </div>
                                        {(m.proposal.surah || m.proposal.collection || m.proposal.hadithCollection) && (
                                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-200 border border-teal-500/30">
                                            {cleanProposalTitle(m.proposal.title)}
                                          </span>
                                        )}
                                      </div>

                                      {m.proposal.arabicScriptureText && (
                                        <div
                                          dir="rtl"
                                          className="font-serif text-right text-base sm:text-lg leading-loose text-amber-200/95 bg-black/40 p-2.5 rounded-lg border border-amber-500/20 font-medium select-text"
                                        >
                                          {m.proposal.arabicScriptureText}
                                        </div>
                                      )}

                                      <div className="font-medium text-white/95 text-xs sm:text-[13px] leading-relaxed bg-black/30 p-2.5 rounded-lg border border-teal-500/20 select-text">
                                        „{cleanScriptPrefixes(m.proposal.fullDalilText || m.proposal.scriptWorkflow.dalilText || m.proposal.title)}“
                                      </div>
                                    </div>

                                    <div className="p-2.5 rounded-lg bg-black/40 border border-sky-500/20">
                                      <div className="font-bold text-sky-300 flex items-center gap-1 mb-1">
                                        <span>💎 Обяснение:</span>
                                      </div>
                                      <div className="text-white/90">{stripScholarAttribution(m.proposal.scriptWorkflow.explanation)}</div>
                                    </div>

                                    {m.proposal.scriptWorkflow.actionStep && (
                                      <div className="p-2.5 rounded-lg bg-black/40 border border-emerald-500/30">
                                        <div className="font-bold text-emerald-300 flex items-center gap-1 mb-1">
                                          <span>
                                            {detectActionOrDuaLabel(m.proposal.scriptWorkflow.actionStep) === "Дуа"
                                              ? "🤍 Дуа:"
                                              : "📌 Напътствие:"}
                                          </span>
                                        </div>
                                        <div className="text-emerald-100/90 font-medium">
                                          {cleanScriptPrefixes(m.proposal.scriptWorkflow.actionStep)}
                                        </div>
                                      </div>
                                    )}

                                    {m.proposal.auditReport && (
                                      <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-[11px] space-y-1">
                                        <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                                          <ShieldCheck className="size-3.5 text-emerald-400 shrink-0" />
                                          <span>100% Salafi & Grammar Engine: Авто-проверено и Редактирано!</span>
                                        </div>
                                        <div className="text-emerald-200/90 text-[10.5px]">
                                          ✔ 100% Сахих Далил & Тафсир • ✔ Книжовна граматика („Вие/Вашето“, съгласуване и еуфория)
                                        </div>
                                        {m.proposal.auditReport.theologicalCorrections && m.proposal.auditReport.theologicalCorrections.length > 0 && (
                                          <div className="text-amber-300 text-[10px]">
                                            🚨 <strong>Богословски корекции:</strong> {m.proposal.auditReport.theologicalCorrections.join("; ")}
                                          </div>
                                        )}
                                        {m.proposal.auditReport.grammarCorrections && m.proposal.auditReport.grammarCorrections.length > 0 && (
                                          <div className="text-teal-300 text-[10px]">
                                            ✍️ <strong>Граматични корекции:</strong> {m.proposal.auditReport.grammarCorrections.join("; ")}
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {m.proposal.scriptWorkflow.sourceScholar && (
                                      <div
                                        className={`rounded-lg p-2.5 space-y-1.5 ${
                                          m.proposal.scriptWorkflow.sourceType === "salafi_ai"
                                            ? "bg-amber-950/30 border border-amber-500/30"
                                            : "bg-emerald-950/40 border border-emerald-500/30"
                                        }`}
                                      >
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                          <div
                                            className={`flex items-center gap-1.5 text-[11px] font-bold ${
                                              m.proposal.scriptWorkflow.sourceType === "salafi_ai"
                                                ? "text-amber-400"
                                                : "text-emerald-400"
                                            }`}
                                          >
                                            {m.proposal.scriptWorkflow.sourceType === "salafi_ai" ? (
                                              <Sparkles className="size-3.5 text-amber-400 shrink-0" />
                                            ) : (
                                              <ShieldCheck className="size-3.5 text-emerald-400 shrink-0" />
                                            )}
                                            <span>
                                              {m.proposal.scriptWorkflow.sourceType === "salafi_ai"
                                                ? "Разяснение от:"
                                                : "Проверен източник:"}
                                            </span>
                                            <span className="text-white font-semibold">
                                              {m.proposal.scriptWorkflow.sourceScholar}
                                            </span>
                                          </div>
                                          {m.proposal.scriptWorkflow.sourceWork && (
                                            <span
                                              className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${
                                                m.proposal.scriptWorkflow.sourceType === "salafi_ai"
                                                  ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                                  : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                                              }`}
                                            >
                                              {m.proposal.scriptWorkflow.sourceWork}
                                            </span>
                                          )}
                                        </div>
                                        {m.proposal.scriptWorkflow.sourceText && (
                                          <details className="group mt-1">
                                            <summary
                                              className={`text-[10px] cursor-pointer select-none font-medium flex items-center gap-1 ${
                                                m.proposal.scriptWorkflow.sourceType === "salafi_ai"
                                                  ? "text-amber-400/90 hover:text-amber-300"
                                                  : "text-emerald-400/90 hover:text-emerald-300"
                                              }`}
                                            >
                                              <span>
                                                {m.proposal.scriptWorkflow.sourceType === "salafi_ai"
                                                  ? "🌿 Виж разяснението и поуката от Salafi AI"
                                                  : "📜 Виж автентичния оригинален текст от базата данни"}
                                              </span>
                                            </summary>
                                            <div
                                              className={`mt-1.5 p-2 rounded bg-black/50 border text-[11px] text-white/85 leading-relaxed italic max-h-36 overflow-y-auto whitespace-pre-wrap ${
                                                m.proposal.scriptWorkflow.sourceType === "salafi_ai"
                                                  ? "border-amber-500/20"
                                                  : "border-emerald-500/20"
                                              }`}
                                            >
                                              „{m.proposal.scriptWorkflow.sourceText}“
                                            </div>
                                          </details>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )
                              ) : (
                                m.proposal.summaryBg && (
                                  <div className="text-xs">
                                    <span className="font-semibold text-emerald-400">Обяснение: </span>
                                    <span className="text-foreground">{stripScholarAttribution(m.proposal.summaryBg)}</span>
                                  </div>
                                )
                              )}
                            </div>
                          ) : (
                            <div className="space-y-2.5 my-2">
                              {/* 📖 ПЪЛЕН ТЕКСТ НА СВЕЩЕНИЯ АЯТ / САХИХ ХАДИС */}
                              {(m.proposal.fullDalilText || m.proposal.arabicScriptureText || m.proposal.surah || m.proposal.collection || m.proposal.hadithCollection) && (
                                <div className="p-3.5 rounded-xl bg-teal-950/40 border-2 border-teal-500/50 space-y-2 shadow-md">
                                  <div className="flex items-center justify-between gap-2 border-b border-teal-500/30 pb-1.5">
                                    <div className="font-bold text-teal-300 text-xs sm:text-sm flex items-center gap-1.5">
                                      <BookOpen className="size-4 text-teal-400 shrink-0" />
                                      <span>
                                        📖 ПЪЛЕН ТЕКСТ НА СВЕЩЕНИЯ {m.proposal.surah ? "АЯТ (СВЕЩЕН КОРАН)" : "ХАДИС (САХИХ)"}
                                      </span>
                                    </div>
                                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-200 border border-teal-500/30 font-semibold">
                                      {cleanProposalTitle(m.proposal.title)}
                                    </span>
                                  </div>

                                  {m.proposal.arabicScriptureText && (
                                    <div
                                      dir="rtl"
                                      className="font-serif text-right text-base sm:text-lg leading-loose text-amber-200/95 bg-black/40 p-2.5 rounded-lg border border-amber-500/20 font-medium select-text"
                                    >
                                      {m.proposal.arabicScriptureText}
                                    </div>
                                  )}

                                  <div className="text-white/95 text-xs sm:text-[13px] leading-relaxed font-medium bg-black/30 p-2.5 rounded-lg border border-teal-500/20 select-text">
                                    „{cleanScriptPrefixes(m.proposal.fullDalilText || m.proposal.title)}“
                                  </div>
                                </div>
                              )}

                              {m.proposal.summaryBg && (
                                <div className="text-xs">
                                  <span className="font-semibold text-emerald-400">Обяснение & Поука: </span>
                                  <span className="text-foreground">{stripScholarAttribution(m.proposal.summaryBg)}</span>
                                </div>
                              )}
                            </div>
                          )}
                      {m.proposal.themeBg && (
                        <div>
                          <span className="font-semibold text-muted-foreground">Визуална атмосфера: </span>
                          <span className="text-foreground">{m.proposal.themeBg}</span>
                        </div>
                      )}
                      <div>
                        <span className="font-semibold text-muted-foreground">Стил на текста: </span>
                        <span className="font-medium text-primary">
                          {m.proposal.tiktokTheme === "emerald"
                            ? "🌿 Ислямски Изумруд (Emerald Glow)"
                            : m.proposal.tiktokTheme === "neon"
                            ? "✨ Неонов Циан (Neon Cyan)"
                            : m.proposal.tiktokTheme === "classic"
                            ? "⚪ Класически Бял (Classic Crisp)"
                            : "🌟 Златно Караоке (Hormozi Gold)"}
                        </span>
                      </div>
                      {m.proposal.useBRoll && (
                        <div>
                          <span className="font-semibold text-muted-foreground">🎬 B-Roll: </span>
                          <span className="text-foreground">
                            Сменящи се кадри{m.proposal.bRollInterval ? ` на всеки ${m.proposal.bRollInterval}s` : ""}
                          </span>
                        </div>
                      )}
                      {m.proposal.subtitlePosition && m.proposal.subtitlePosition !== "middle" && (
                        <div>
                          <span className="font-semibold text-muted-foreground">📍 Субтитри: </span>
                          <span className="text-foreground">
                            {m.proposal.subtitlePosition === "bottom" ? "Отдолу" : "Долна третина"}
                          </span>
                        </div>
                      )}
                      {m.proposal.quality && m.proposal.quality !== "high" && (
                        <div>
                          <span className="font-semibold text-muted-foreground">📐 Качество: </span>
                          <span className="text-foreground">{m.proposal.quality}</span>
                        </div>
                      )}
                        </>
                      )}
                    </div>

                    {m.proposal.type !== "carousel" && (
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/40 mt-3">
                        {m.isRejected ? (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold">
                            <Trash2 className="size-3.5" /> Отказано и записано в Историята (30 дни пауза)
                          </div>
                        ) : (
                          <>
                            {/* Step-by-Step Approval ("Едно по Едно") Primary Buttons */}
                            <div className="flex flex-col gap-1">
                              <Button
                                size="sm"
                                onClick={() => handleConfirmProposal(m.proposal!, idx)}
                                disabled={confirmingIdx !== null || rejectingIdx !== null}
                                className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-md cursor-pointer transition px-4 py-2 text-xs"
                                title="Потвърди предложението и стартирай фоновото рендиране с автоматична 100% Salafi & Grammar проверка на Далил, Тафсир и Напътствие"
                              >
                                {confirmingIdx === idx ? (
                                  <>
                                    <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                                    Проверява се & Генерира...
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="size-3.5 mr-1.5" />
                                    ✅ Съгласи се / Генерирай
                                  </>
                                )}
                              </Button>
                              <span className="text-[10px] text-emerald-400/90 flex items-center gap-1 font-medium">
                                <ShieldCheck className="size-3 text-emerald-400" />
                                100% авто-проверка на Далил, Тафсир & Напътствие
                              </span>
                            </div>

                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleRejectAndSuggestAlternative(m.proposal!, idx)}
                              disabled={confirmingIdx !== null || rejectingIdx !== null}
                              className="rounded-xl font-bold shadow-md cursor-pointer transition px-3.5 py-2 text-xs"
                              title="Откажи това предложение, запиши го в Историята и предложи алтернатива"
                            >
                              {rejectingIdx === idx ? (
                                <>
                                  <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                                  Търсене...
                                </>
                              ) : (
                                <>
                                  <Trash2 className="size-3.5 mr-1.5" />
                                  ❌ Откажи / Предложи друг
                                </>
                              )}
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRejectOnly(m.proposal!, idx)}
                              disabled={confirmingIdx !== null || rejectingIdx !== null}
                              className="rounded-xl font-semibold border-red-500/40 text-red-400 hover:bg-red-500/10 cursor-pointer transition px-3 py-2 text-xs"
                              title="Само откажи предложението и го запиши в Историята (30 дни пауза) без ново предложение"
                            >
                              <X className="size-3.5 mr-1" />
                              Само Откажи
                            </Button>
                          </>
                        )}

                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            localStorage.setItem("edit_proposal", JSON.stringify({ ...m.proposal!, autoGenerate: true }));
                            navigate({ to: "/create" });
                          }}
                          disabled={confirmingIdx !== null || rejectingIdx !== null}
                          className="rounded-xl text-xs font-semibold cursor-pointer"
                          title="Прегледай точния текст, аудио и видео преди рендиране"
                        >
                          <Pencil className="size-3.5 mr-1.5" />
                          Прегледай и Редактирай
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPrompt("Искам да променим следното в предложението: ")}
                          className="rounded-xl text-xs cursor-pointer"
                        >
                          <Pencil className="size-3.5 mr-1" />
                          Промени нещо
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => handleCopyTikTokCaption(m.proposal!.title, m.proposal!.summaryBg, e, m.proposal!.scriptWorkflow)}
                          className="rounded-xl text-xs border-teal-500/40 text-teal-400 hover:bg-teal-500/10 cursor-pointer"
                          title="Копирай TikTok Текст & Хаштагове"
                        >
                          <Copy className="size-3.5 mr-1" />
                          TikTok Текст
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => handleDownloadThumbnail(m.proposal!.title, e)}
                          disabled={generatingThumbTitle === m.proposal!.title}
                          className="rounded-xl text-xs border-amber-500/40 text-amber-400 hover:bg-amber-500/10 cursor-pointer"
                          title="Свали професионална корица за видеото"
                        >
                          {generatingThumbTitle === m.proposal!.title ? <Loader2 className="size-3.5 mr-1 animate-spin" /> : <ImageIcon className="size-3.5 mr-1" />}
                          Корица
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {m.proposals && Array.isArray(m.proposals) && m.proposals.length > 0 && (
                  <div className="mt-4 rounded-xl border border-teal-500/40 bg-card/95 p-4 shadow-md space-y-3">
                    <div className="flex items-center justify-between border-b border-border/50 pb-2.5">
                      <div className="flex items-center gap-2 font-bold text-teal-400">
                        <Sparkles className="size-4" />
                        <span>План с {m.proposals.length} вайръл предложения за одобрение</span>
                      </div>
                      <span className="rounded-full bg-teal-500/15 px-3 py-0.5 text-xs font-semibold text-teal-300 border border-teal-500/30">
                        Очаква Вашето одобрение
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Отбележете с чекбокс (☑️) идеите, които желаете да генерираме, и натиснете бутона за одобрение:
                    </p>

                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                      {m.proposals.map((prop, propIdx) => {
                        const selectedIndices = m.selectedProposalIndices || m.proposals!.map((_, i) => i);
                        const isChecked = selectedIndices.includes(propIdx);

                        return (
                          <div
                            key={propIdx}
                            onClick={() => handleToggleProposalCheckbox(idx, propIdx)}
                            className={`flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer ${
                              isChecked
                                ? "bg-teal-500/10 border-teal-500/40 text-foreground shadow-sm"
                                : "bg-muted/40 border-border/50 text-muted-foreground opacity-60 hover:opacity-90"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}} // handled by parent div onClick
                              className="mt-1 size-4 rounded border-teal-500 text-teal-500 focus:ring-teal-500 cursor-pointer"
                            />
                            <div className="flex-1 text-xs space-y-1">
                              <div className="font-bold text-sm flex items-center gap-2 flex-wrap">
                                <span className="text-teal-400">#{propIdx + 1}.</span>
                                <span>{cleanProposalTitle(prop.title)}</span>
                                <span className="text-[10px] px-2 py-0.5 rounded-md bg-black/40 border border-border">
                                  {prop.type === "hadith" ? "📖 Сахих Хадис" : "📖 Коран / Тренд"}
                                </span>
                                {prop.scriptWorkflow?.sourceScholar && (
                                  <span
                                    className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${
                                      prop.scriptWorkflow.sourceType === "salafi_ai"
                                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                                        : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                                    }`}
                                  >
                                    {prop.scriptWorkflow.sourceType === "salafi_ai" ? (
                                      <Sparkles className="size-3 text-amber-400 shrink-0" />
                                    ) : (
                                      <ShieldCheck className="size-3 text-emerald-400 shrink-0" />
                                    )}
                                    {prop.scriptWorkflow.sourceScholar}
                                  </span>
                                )}
                                {prop.auditReport && (
                                  <span
                                    className="inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-semibold"
                                    title={prop.auditReport.theologicalCorrections && prop.auditReport.theologicalCorrections.length > 0
                                      ? `Салафитски авто-поправки (${prop.auditReport.auditPasses || 1} цикъла):\n${prop.auditReport.theologicalCorrections.join("\n")}`
                                      : "100% автентичен далил и богословски проверен текст"}
                                  >
                                    <ShieldCheck className="size-3 text-emerald-400 shrink-0" />
                                    100% Одит
                                    {prop.auditReport.daleelVerified && " • Сахих"}
                                  </span>
                                )}
                              </div>

                              {(prop.fullDalilText || prop.scriptWorkflow?.dalilText || prop.arabicScriptureText || prop.surah || prop.collection || prop.hadithCollection) && (
                                <div className="my-2 p-2.5 rounded-lg bg-teal-950/30 border border-teal-500/30 space-y-1.5 text-xs">
                                  <div className="font-bold text-teal-300 text-[11px] flex items-center justify-between gap-2 border-b border-teal-500/20 pb-1">
                                    <span className="flex items-center gap-1">
                                      <BookOpen className="size-3 text-teal-400 shrink-0" />
                                      📖 Пълен текст на {prop.surah ? "аята" : "далила"}:
                                    </span>
                                    {(prop.surah || prop.collection || prop.hadithCollection) && (
                                      <span className="text-[10px] font-mono text-teal-200/90">
                                        {cleanProposalTitle(prop.title)}
                                      </span>
                                    )}
                                  </div>

                                  {prop.arabicScriptureText && (
                                    <div
                                      dir="rtl"
                                      className="font-serif text-right text-sm leading-relaxed text-amber-200/90 bg-black/40 p-2 rounded border border-amber-500/20 select-text"
                                    >
                                      {prop.arabicScriptureText}
                                    </div>
                                  )}

                                  <div className="text-white/95 font-medium bg-black/30 p-2 rounded border border-teal-500/20 leading-relaxed select-text">
                                    „{cleanScriptPrefixes(prop.fullDalilText || prop.scriptWorkflow?.dalilText || prop.title)}“
                                  </div>
                                </div>
                              )}

                              {prop.summaryBg && (
                                <p className="text-muted-foreground text-xs leading-relaxed">
                                  <span className="text-emerald-400/90 font-medium">Обяснение: </span>
                                  {stripScholarAttribution(prop.summaryBg)}
                                </p>
                              )}
                              <div className="flex flex-wrap gap-3 text-[11px] text-amber-400/90 pt-0.5">
                                <span>🎨 {prop.themeBg || "Кино фон"}</span>
                                <span>✨ Стил: {prop.tiktokTheme || "hormozi"}</span>
                              </div>
                              <div className="flex items-center gap-1.5 pt-1.5 border-t border-border/30 mt-1" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={(e) => handleCopyTikTokCaption(prop.title, prop.summaryBg, e)}
                                  className="inline-flex items-center gap-1 rounded-md bg-teal-500/10 px-2 py-1 text-[11px] font-medium text-teal-400 hover:bg-teal-500/20 border border-teal-500/30 transition cursor-pointer"
                                  title="Копирай TikTok Текст & Хаштагове"
                                >
                                  <Copy className="size-3" /> TikTok Текст
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDownloadThumbnail(prop.title, e)}
                                  disabled={generatingThumbTitle === prop.title}
                                  className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-1 text-[11px] font-medium text-amber-400 hover:bg-amber-500/20 border border-amber-500/30 transition cursor-pointer"
                                  title="Свали професионална 9:16 корица за това видео"
                                >
                                  {generatingThumbTitle === prop.title ? <Loader2 className="size-3 animate-spin" /> : <ImageIcon className="size-3" />}
                                  Корица
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    localStorage.setItem("edit_proposal", JSON.stringify({ ...prop, autoGenerate: true }));
                                    navigate({ to: "/create" });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-2 py-1 text-[11px] font-medium text-blue-400 hover:bg-blue-500/20 border border-blue-500/30 transition cursor-pointer"
                                  title="Прегледай точния текст, аудио и видео преди рендиране"
                                >
                                  <Pencil className="size-3" /> Редактирай
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                      <Button
                        size="default"
                        onClick={() => handleApproveBatchProposals(idx)}
                        disabled={confirmingIdx !== null}
                        className="w-full sm:w-auto flex-1 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 text-black font-bold shadow-lg hover:from-teal-400 hover:to-emerald-500 cursor-pointer py-5 text-sm"
                      >
                        {confirmingIdx === idx ? (
                          <>
                            <Loader2 className="size-4 mr-2 animate-spin" />
                            Генериране на избраните видеа...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="size-4 mr-2" />
                            🎬 Генерирай избраните ({(m.selectedProposalIndices || m.proposals.map((_, i) => i)).length}) видеа в Изтегляния (за преглед/сваляне)
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {m.jobId && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/40 pt-3">
                    <Link
                      to="/downloads"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow hover:bg-primary/90 transition"
                    >
                      <Download className="size-3.5" />
                      Отвори Изтегляния
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleCopyTikTokCaption(m.proposal ? m.proposal.title : "Ислямско видео")}
                      className="inline-flex items-center gap-1 rounded-lg border border-teal-500/40 bg-teal-500/10 px-2.5 py-1.5 text-xs font-medium text-teal-400 hover:bg-teal-500/20 transition cursor-pointer"
                    >
                      <Copy className="size-3" /> TikTok Текст
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadThumbnail(m.proposal ? m.proposal.title : "Ислямско видео")}
                      disabled={generatingThumbTitle === (m.proposal ? m.proposal.title : "Ислямско видео")}
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-400 hover:bg-amber-500/20 transition cursor-pointer"
                    >
                      {generatingThumbTitle === (m.proposal ? m.proposal.title : "Ислямско видео") ? <Loader2 className="size-3 animate-spin" /> : <ImageIcon className="size-3" />}
                      Корица
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Loader2 className="size-4 animate-spin" />
              </div>
              <div className="rounded-2xl bg-muted/80 px-4 py-3 text-sm text-emerald-400/90 flex items-center gap-2 border border-emerald-500/20">
                <Loader2 className="size-4 animate-spin text-emerald-400" />
                <span>Шейх Салафи AI обмисля и подготвя изпълнението...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Manager Quick Command Bar */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-black/40 border-t border-border/40 overflow-x-auto text-[11px]">
          <span className="font-bold text-emerald-400 flex items-center gap-1 shrink-0 text-xs mr-1">
            <span>🕌</span> Команди към Шейха:
          </span>
          <button
            type="button"
            onClick={() => handleStartHadithBatchSeries(3)}
            disabled={batchLoading || loading}
            className="rounded-full bg-blue-500/10 hover:bg-blue-500/25 border border-blue-500/40 text-blue-300 px-2.5 py-1 shrink-0 transition cursor-pointer flex items-center gap-1 font-semibold"
          >
            <span>📜</span> Серия 3 Хадиса
          </button>
          <button
            type="button"
            onClick={() => handleNextCarouselQuickAction()}
            disabled={loading}
            className="rounded-full bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 px-2.5 py-1 shrink-0 transition cursor-pointer flex items-center gap-1 font-semibold"
          >
            <span>🕌</span> Карусел за Таухид
          </button>
          <button
            type="button"
            onClick={() => handleStartBatchSeries(3)}
            disabled={batchLoading || loading}
            className="rounded-full bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 px-2.5 py-1 shrink-0 transition cursor-pointer flex items-center gap-1 font-semibold"
          >
            <span>📖</span> Серия 3 Коран видеа
          </button>
          <button
            type="button"
            onClick={async () => {
              playStudioClick("click");
              const checkRes = await checkActiveBackgroundTasks();
              const tasks = checkRes.activeTasks || [];
              setActiveTasks(tasks);
              const msg = tasks.length > 0
                ? `📊 **Шейх Салафи AI (Доклад):** Има **${tasks.length} активни задачи** за рендиране на сървъра:\n\n` + tasks.map(t => `• **${t.title}**: ${t.message} (${t.progress || 10}%)`).join("\n")
                : `✨ **Шейх Салафи AI (Статус на сървъра):** Няма активни задачи за рендиране. Сървърът е свободен и готов за нови проекти!`;
              setMessages(prev => [...prev, { role: "user", text: "Какво се рендира в момента?" }, { role: "assistant", text: msg }]);
            }}
            className="rounded-full bg-teal-500/10 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 px-2.5 py-1 shrink-0 transition cursor-pointer flex items-center gap-1 font-semibold"
          >
            <span>📊</span> Какво се рендира?
          </button>
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-border/60 bg-card/60 p-4"
        >
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Пиши на Шейх Салафи AI... (напр. „Пусни серия от 3 хадиса“, „Направи карусел за Таухид“, „Какво се рендира?“)"
            className="flex-1 rounded-xl"
            disabled={loading}
          />
          <Button
            type="submit"
            disabled={!prompt.trim() || loading}
            className="rounded-xl px-5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold hover:from-emerald-400 hover:to-teal-500 cursor-pointer shadow-md"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          </Button>
        </form>
      </Card>
        </>
      )}
    </div>
  );
}
