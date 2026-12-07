import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import {
  STUDIO_QUERY_KEYS,
  useOpenHiggsfieldConfigQuery,
  useOpenHiggsfieldGalleryQuery,
} from "@/hooks/use-studio-queries";
import { toast } from "sonner";
import {
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Image as ImageIcon,
  Film,
  Heart,
  Layers,
  Search,
  ChevronDown,
  Download,
  Copy,
  RotateCcw,
  Trash2,
  Send,
  Loader2,
  X,
  Check,
  SlidersHorizontal,
  Wand2,
  ArrowUpRight,
  EyeOff,
  AlertTriangle,
  RefreshCw,
  PlugZap,
  Star,
} from "lucide-react";
import {
  OPEN_HIGGSFIELD_MODELS,
  TANZIL_HALAL_PRESETS,
  buildSalafiHalalAnimationPrompt,
  describeOpenHiggsfieldModel,
  getOpenHiggsfieldModel,
  groupModelsByVendor,
  parseOpenHiggsfieldSettings,
  validateSalafiPromptCompliance,
  type OpenHiggsfieldModelEntry,
  type OpenHiggsfieldSettingsMap,
  type OpenHiggsfieldSettingValue,
  type OpenHiggsfieldSurface,
  type SalafiHalalPromptOptions,
  type TanzilHalalPreset,
} from "@/lib/open-higgsfield-models";
import {
  clearOpenHiggsfieldConfig,
  deleteOpenHiggsfieldItem,
  getOpenHiggsfieldConfigStatus,
  getOpenHiggsfieldMediaData,
  listOpenHiggsfieldGallery,
  pollOpenHiggsfieldStatuses,
  saveOpenHiggsfieldConfig,
  submitOpenHiggsfieldGeneration,
  testOpenHiggsfieldConnection,
  toggleOpenHiggsfieldFavorite,
  type OpenHiggsfieldConfigStatus,
  type OpenHiggsfieldGalleryItem,
} from "@/lib/open-higgsfield.functions";
import { copyToClipboardFallback } from "@/lib/utils";
import { saveMediaBlob, saveMediaFromUrl } from "@/lib/download-media";

type GalleryScope = "all" | "image" | "video" | "favorites";

const POLL_INTERVAL_MS = 4000;

const SETTING_LABELS_BG: Record<string, string> = {
  aspectRatio: "Съотношение",
  resolution: "Резолюция",
  duration: "Продължителност",
  outputFormat: "Формат",
  generateAudio: "Аудио (Халал: Изкл.)",
  sound: "Звук (Халал: Изкл.)",
  keepOriginalSound: "Ориг. звук (Изкл.)",
  batchSize: "Брой кадри",
  enhancePrompt: "Enhance",
  cfgScale: "CFG",
  multiShots: "Multi-shot",
  characterOrientation: "Ориентация",
};

const THOBE_PALETTES: Array<{
  id: NonNullable<SalafiHalalPromptOptions["thobePalette"]>;
  label: string;
  swatch: string;
}> = [
  { id: "mixed", label: "Бяло + Тюркоаз", swatch: "linear-gradient(135deg, #f3efe6 50%, #48a692 50%)" },
  { id: "white", label: "Кремаво бяло", swatch: "#f3efe6" },
  { id: "teal", label: "Тюркоаз", swatch: "#48a692" },
  { id: "sand", label: "Пустинен пясък", swatch: "#d4b483" },
  { id: "sage", label: "Маслинено", swatch: "#7c9473" },
  { id: "slate", label: "Тъмносиньо", swatch: "#546b84" },
];

function formatElapsed(startedAt: number, now: number): string {
  const sec = Math.max(0, Math.floor((now - startedAt) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatTimeAgo(ts: number): string {
  const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diff < 60) return "току-що";
  if (diff < 3600) return `преди ${Math.floor(diff / 60)} мин`;
  if (diff < 86400) return `преди ${Math.floor(diff / 3600)} ч`;
  return `преди ${Math.floor(diff / 86400)} дни`;
}

function formatSettingVal(key: string, val: unknown): string {
  if (typeof val === "boolean") return val ? "Вкл." : "Изкл.";
  if (typeof val === "number") return key === "duration" ? `${val}s` : String(val);
  const s = String(val ?? "");
  if (/^\d+k$/i.test(s) || key === "outputFormat") return s.toUpperCase();
  return s;
}

export function OpenHiggsfieldStudio() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: queriedConfigStatus } = useOpenHiggsfieldConfigQuery();
  const { data: queriedGallery, isLoading: galleryQueryLoading } = useOpenHiggsfieldGalleryQuery();

  // Server function bindings
  const runGetConfig = useServerFn(getOpenHiggsfieldConfigStatus);
  const runSaveConfig = useServerFn(saveOpenHiggsfieldConfig);
  const runClearConfig = useServerFn(clearOpenHiggsfieldConfig);
  const runTestConn = useServerFn(testOpenHiggsfieldConnection);
  const runListGallery = useServerFn(listOpenHiggsfieldGallery);
  const runSubmit = useServerFn(submitOpenHiggsfieldGeneration);
  const runPoll = useServerFn(pollOpenHiggsfieldStatuses);
  const runToggleFav = useServerFn(toggleOpenHiggsfieldFavorite);
  const runDelete = useServerFn(deleteOpenHiggsfieldItem);
  const runGetMedia = useServerFn(getOpenHiggsfieldMediaData);

  // Core studio state
  const [surface, setSurface] = useState<OpenHiggsfieldSurface>("image");
  const [modelId, setModelId] = useState<string>("nano-banana-2");
  const [settingsByModel, setSettingsByModel] = useState<Record<string, OpenHiggsfieldSettingsMap>>({});
  const [promptText, setPromptText] = useState<string>("");
  const [startFrameUrl, setStartFrameUrl] = useState<string>("");

  // Salafi Halal Faceless Lock options (Lock itself is ALWAYS ON!)
  const [thobePalette, setThobePalette] =
    useState<NonNullable<SalafiHalalPromptOptions["thobePalette"]>>("mixed");
  const [includeBeard, setIncludeBeard] = useState<boolean>(true);
  const [manualSymbolic, setManualSymbolic] = useState<boolean>(false);
  const [showGuardInspector, setShowGuardInspector] = useState<boolean>(false);

  // Gallery, runs, modals
  const [scope, setScope] = useState<GalleryScope>("all");
  const [gallery, setGallery] = useState<OpenHiggsfieldGalleryItem[]>([]);
  const [loadingGallery, setLoadingGallery] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [modelSearch, setModelSearch] = useState<string>("");
  const [viewerItem, setViewerItem] = useState<OpenHiggsfieldGalleryItem | null>(null);
  const [keysDrawerOpen, setKeysDrawerOpen] = useState<boolean>(false);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  // API config state
  const [configStatus, setConfigStatus] = useState<OpenHiggsfieldConfigStatus | null>(null);
  const [keyInput, setKeyInput] = useState<string>("");
  const [secretInput, setSecretInput] = useState<string>("");
  const [baseUrlInput, setBaseUrlInput] = useState<string>("https://platform.higgsfield.ai");
  const [falKeyInput, setFalKeyInput] = useState<string>("");
  const [savingKeys, setSavingKeys] = useState<boolean>(false);
  const [testingConn, setTestingConn] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const pickerRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);

  const activeModel = useMemo<OpenHiggsfieldModelEntry>(() => {
    try {
      return getOpenHiggsfieldModel(modelId);
    } catch {
      return OPEN_HIGGSFIELD_MODELS[0]!;
    }
  }, [modelId]);

  const resolvedSettings = useMemo(
    () => parseOpenHiggsfieldSettings(activeModel, settingsByModel[activeModel.id] ?? {}),
    [activeModel, settingsByModel],
  );

  // Live Salafi Halal prompt preview & compliance audit
  const liveBuiltPrompt = useMemo(
    () =>
      buildSalafiHalalAnimationPrompt(promptText, {
        surface: activeModel.surface,
        aspectRatio: String(resolvedSettings.aspectRatio ?? "9:16"),
        thobePalette,
        includeBeardSilhouette: includeBeard,
        forceSymbolicOnly: manualSymbolic,
      }),
    [promptText, activeModel.surface, resolvedSettings.aspectRatio, thobePalette, includeBeard, manualSymbolic],
  );

  const liveCompliance = useMemo(
    () => validateSalafiPromptCompliance(liveBuiltPrompt),
    [liveBuiltPrompt],
  );

  // Sync shared TanStack Query caches (kept live in 0ms by `higgsfield:updated` SSE events!)
  useEffect(() => {
    if (queriedConfigStatus) {
      setConfigStatus(queriedConfigStatus);
      if (queriedConfigStatus.apiBaseUrl) {
        setBaseUrlInput(queriedConfigStatus.apiBaseUrl);
      }
    }
  }, [queriedConfigStatus]);

  useEffect(() => {
    if (Array.isArray(queriedGallery)) {
      setGallery(queriedGallery);
      setLoadingGallery(false);
    } else if (!galleryQueryLoading) {
      setLoadingGallery(false);
    }
  }, [queriedGallery, galleryQueryLoading]);

  // Close model picker on outside click / Escape
  useEffect(() => {
    if (!pickerOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPickerOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [pickerOpen]);

  // Live ticking clock & 4-second batched polling for async Higgsfield & fal.ai jobs
  const runningRequestIds = useMemo(
    () =>
      gallery
        .filter(
          (item) =>
            (item.status === "running" || item.status === "queued") &&
            (item.providerUsed === "higgsfield" || item.providerUsed === "fal"),
        )
        .map((item) => item.requestId),
    [gallery],
  );

  useEffect(() => {
    if (runningRequestIds.length === 0 && !submitting) return;
    const clock = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(clock);
  }, [runningRequestIds.length, submitting]);

  useEffect(() => {
    if (runningRequestIds.length === 0) return;
    let cancelled = false;
    const timer = setInterval(async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      try {
        const results = await runPoll({ data: { requestIds: runningRequestIds } });
        if (cancelled || !Array.isArray(results)) return;
        setGallery((prev) =>
          prev.map((item) => {
            const match = results.find((r) => r.requestId === item.requestId);
            if (!match) return item;
            return {
              ...item,
              status: match.status,
              mediaUrls: match.mediaUrls?.length ? match.mediaUrls : item.mediaUrls,
              error: match.error ?? item.error,
              updatedAt: Date.now(),
            };
          }),
        );
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.higgsfieldGallery });
      } catch {
        // Silent retry on next poll interval (matches open-higgsfield MAX_MISSES resilience)
      }
    }, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [runningRequestIds, runPoll, queryClient]);

  const switchSurface = useCallback((nextSurface: OpenHiggsfieldSurface) => {
    setSurface(nextSurface);
    const current = OPEN_HIGGSFIELD_MODELS.find((m) => m.id === modelId);
    if (!current || current.surface !== nextSurface) {
      const preferred =
        nextSurface === "image"
          ? OPEN_HIGGSFIELD_MODELS.find((m) => m.id === "nano-banana-2")
          : OPEN_HIGGSFIELD_MODELS.find((m) => m.id === "seedance-2.5") ??
            OPEN_HIGGSFIELD_MODELS.find((m) => m.surface === "video");
      if (preferred) setModelId(preferred.id);
    }
  }, [modelId]);

  const updateModelSetting = useCallback(
    (key: string, value: OpenHiggsfieldSettingValue) => {
      setSettingsByModel((prev) => ({
        ...prev,
        [activeModel.id]: {
          ...(prev[activeModel.id] ?? {}),
          [key]: value,
        },
      }));
    },
    [activeModel.id],
  );

  const applyPreset = useCallback((preset: TanzilHalalPreset) => {
    setPromptText(preset.prompt);
    setThobePalette(preset.thobePalette);
    setManualSymbolic(preset.symbolicOnly);
    setSurface(preset.surface);
    // Keep Nano Banana 2 if user has no Higgsfield key yet so 1-click generate works immediately
    if (preset.surface === "video" && configStatus?.higgsfieldConfigured) {
      setModelId("kling-3-pro");
    } else if (preset.surface === "image") {
      setModelId(configStatus?.higgsfieldConfigured ? "recraft-4.1" : "nano-banana-2");
    } else {
      setModelId("seedance-2.5");
    }
    toast.success(`Зареден @tanzil_quran пресет: ${preset.titleBg}`);
    promptRef.current?.focus();
  }, [configStatus?.higgsfieldConfigured]);

  const handleGenerate = useCallback(async () => {
    const cleanPrompt = promptText.trim();
    if (!cleanPrompt) {
      toast.error("Въведете описание на сцената или изберете @tanzil_quran пресет.");
      promptRef.current?.focus();
      return;
    }
    if (!liveCompliance.compliant) {
      toast.error(`Salafi Halal проверка блокира заявката: ${liveCompliance.violations[0]}`);
      return;
    }

    setSubmitting(true);
    try {
      const mediaPayload =
        startFrameUrl.trim() && activeModel.roles.start
          ? {
              start: [
                {
                  id: `start-${Date.now()}`,
                  url: startFrameUrl.trim(),
                  role: "start" as const,
                },
              ],
            }
          : undefined;

      const created = await runSubmit({
        data: {
          modelId: activeModel.id,
          prompt: cleanPrompt,
          settings: resolvedSettings,
          media: mediaPayload,
          halalOptions: {
            surface: activeModel.surface,
            aspectRatio: String(resolvedSettings.aspectRatio ?? "9:16"),
            thobePalette,
            includeBeardSilhouette: includeBeard,
            forceSymbolicOnly: manualSymbolic,
          },
          allowGeminiFallback: true,
        },
      });

      setGallery((prev) => [created, ...prev.filter((i) => i.id !== created.id)]);
      if (created.status === "completed") {
        toast.success(
          created.fallbackNote
            ? "Генериран е безличен 2D Salafi кадър (Gemini Fallback)!"
            : `Готово! Генерирано с ${created.modelLabel}.`,
        );
      } else {
        toast.info(`Задачата е изпратена към ${created.modelLabel} — следене на статус...`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(msg || "Грешка при генериране.");
      if (msg.toLowerCase().includes("ключ") || msg.toLowerCase().includes("key")) {
        setKeysDrawerOpen(true);
      }
    } finally {
      setSubmitting(false);
    }
  }, [
    promptText,
    liveCompliance,
    startFrameUrl,
    activeModel,
    resolvedSettings,
    thobePalette,
    includeBeard,
    manualSymbolic,
    runSubmit,
  ]);

  const handleToggleFavorite = useCallback(
    async (item: OpenHiggsfieldGalleryItem) => {
      setGallery((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, favorite: !row.favorite } : row)),
      );
      try {
        await runToggleFav({ data: { id: item.id } });
      } catch {
        toast.error("Неуспешно обновяване на любими.");
      }
    },
    [runToggleFav],
  );

  const handleDelete = useCallback(
    async (item: OpenHiggsfieldGalleryItem) => {
      setGallery((prev) => prev.filter((row) => row.id !== item.id));
      if (viewerItem?.id === item.id) setViewerItem(null);
      try {
        await runDelete({ data: { id: item.id } });
        toast.success("Записът е изтрит от галерията.");
      } catch {
        toast.error("Грешка при изтриване.");
      }
    },
    [runDelete, viewerItem?.id],
  );

  const handleReuse = useCallback((item: OpenHiggsfieldGalleryItem) => {
    const exists = OPEN_HIGGSFIELD_MODELS.find((m) => m.id === item.modelId);
    if (exists) {
      setSurface(exists.surface);
      setModelId(exists.id);
      if (item.settings) {
        setSettingsByModel((prev) => ({ ...prev, [exists.id]: item.settings }));
      }
    }
    setPromptText(item.originalPrompt);
    setManualSymbolic(item.isSymbolicOnly && item.sacredTriggers.length === 0);
    setViewerItem(null);
    toast.info("Промптът и настройките са възстановени в композитора.");
    promptRef.current?.focus();
  }, []);

  const handleCopyHalalPrompt = useCallback((item: OpenHiggsfieldGalleryItem) => {
    const text = `${item.finalHalalPrompt}\n\nNEGATIVE PROMPT: ${item.negativePrompt}`;
    copyToClipboardFallback(text);
    toast.success("Salafi Halal промптът е копиран!");
  }, []);

  const handleDownload = useCallback(
    async (item: OpenHiggsfieldGalleryItem) => {
      try {
        const directUrl = item.mediaUrls[0];
        const ext = item.surface === "video" ? "mp4" : item.mimeType?.includes("png") ? "png" : "jpg";
        const filename = `halal-tanzil-${item.modelId}-${item.id.slice(-6)}.${ext}`;

        if (directUrl && directUrl.startsWith("data:")) {
          const res = await fetch(directUrl);
          const blob = await res.blob();
          await saveMediaBlob(blob, filename, item.mimeType);
          toast.success("Файлът е изтеглен!");
          return;
        }
        if (directUrl && /^https?:\/\//i.test(directUrl)) {
          await saveMediaFromUrl(directUrl, filename, item.mimeType);
          toast.success("Файлът е изтеглен!");
          return;
        }
        const media = await runGetMedia({ data: { id: item.id } });
        if (!media?.dataUrl) {
          toast.error("Медийният файл не е намерен.");
          return;
        }
        if (media.dataUrl.startsWith("data:")) {
          const res = await fetch(media.dataUrl);
          const blob = await res.blob();
          await saveMediaBlob(blob, media.filename, media.mimeType);
        } else {
          await saveMediaFromUrl(media.dataUrl, media.filename, media.mimeType);
        }
        toast.success("Файлът е изтеглен!");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Грешка при изтегляне.");
      }
    },
    [runGetMedia],
  );

  const handleUseInReelStudio = useCallback(
    (item: OpenHiggsfieldGalleryItem) => {
      try {
        const payload = {
          source: "open-higgsfield-halal-studio",
          title: item.originalPrompt.slice(0, 72),
          themeBg: item.originalPrompt,
          searchQuery: item.originalPrompt,
          visualStyle: "open_higgsfield",
          higgsfieldAssetId: item.id,
          higgsfieldMediaUrl: item.mediaUrls[0] ?? "",
          higgsfieldSurface: item.surface,
          higgsfieldModelId: item.modelId,
          higgsfieldHalalPrompt: item.finalHalalPrompt,
          isSymbolicOnly: item.isSymbolicOnly,
          createdAt: Date.now(),
        };
        localStorage.setItem("open_higgsfield_handoff", JSON.stringify(payload));
        localStorage.setItem("edit_proposal", JSON.stringify(payload));
        toast.success("Сцената е прехвърлена към Reel Studio (/create)!");
        navigate({ to: "/create" });
      } catch {
        toast.error("Неуспешно прехвърляне към Reel Studio.");
      }
    },
    [navigate],
  );

  const handleSaveKeys = useCallback(async () => {
    setSavingKeys(true);
    setTestResult(null);
    try {
      const updated = await runSaveConfig({
        data: {
          apiKey: keyInput.trim() || undefined,
          apiSecret: secretInput.trim() || undefined,
          apiBaseUrl: baseUrlInput.trim() || undefined,
          falKey: falKeyInput.trim() || undefined,
        },
      });
      setConfigStatus(updated);
      setKeyInput("");
      setSecretInput("");
      setFalKeyInput("");
      toast.success("API настройките са запазени локално!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Невалиден формат на API ключа.");
    } finally {
      setSavingKeys(false);
    }
  }, [keyInput, secretInput, baseUrlInput, falKeyInput, runSaveConfig]);

  const handleTestConnection = useCallback(async () => {
    setTestingConn(true);
    setTestResult(null);
    try {
      const res = await runTestConn({
        data: {
          apiKey: keyInput.trim() || undefined,
          apiSecret: secretInput.trim() || undefined,
          apiBaseUrl: baseUrlInput.trim() || undefined,
        },
      });
      setTestResult({ ok: res.ok, message: res.message });
      setConfigStatus(res.status);
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : "Грешка при тест на връзката.",
      });
    } finally {
      setTestingConn(false);
    }
  }, [keyInput, secretInput, baseUrlInput, runTestConn]);

  const handleClearKeys = useCallback(async () => {
    setSavingKeys(true);
    try {
      const updated = await runClearConfig();
      setConfigStatus(updated);
      setTestResult(null);
      toast.info("Запазените ключове са изчистени.");
    } finally {
      setSavingKeys(false);
    }
  }, [runClearConfig]);

  // Filtered model groups for picker
  const filteredModelGroups = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    const list = OPEN_HIGGSFIELD_MODELS.filter((m) => {
      if (m.surface !== surface) return false;
      if (!q) return true;
      return `${m.label} ${m.id} ${m.vendorGroup} ${m.provider} ${describeOpenHiggsfieldModel(m)}`
        .toLowerCase()
        .includes(q);
    });
    return groupModelsByVendor(list);
  }, [surface, modelSearch]);

  // Filtered gallery items
  const visibleGallery = useMemo(() => {
    if (scope === "favorites") return gallery.filter((i) => i.favorite);
    if (scope === "image") return gallery.filter((i) => i.surface === "image");
    if (scope === "video") return gallery.filter((i) => i.surface === "video");
    return gallery;
  }, [gallery, scope]);

  const counts = useMemo(
    () => ({
      all: gallery.length,
      image: gallery.filter((i) => i.surface === "image").length,
      video: gallery.filter((i) => i.surface === "video").length,
      favorites: gallery.filter((i) => i.favorite).length,
    }),
    [gallery],
  );

  const imageModelCount = useMemo(
    () => OPEN_HIGGSFIELD_MODELS.filter((m) => m.surface === "image").length,
    [],
  );
  const videoModelCount = useMemo(
    () => OPEN_HIGGSFIELD_MODELS.filter((m) => m.surface === "video").length,
    [],
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#080a0f] text-slate-100 flex flex-col">
      {/* ================================================================== */}
      {/* 1. STUDIO TOPBAR (Inspired by wide-trace/open-higgsfield Topbar)   */}
      {/* ================================================================== */}
      <div className="border-b border-white/10 bg-[#0d1017]/95 backdrop-blur-md sticky top-14 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-[#d1fe17] text-black grid place-items-center shadow-[0_0_24px_rgba(209,254,23,0.28)]">
              <Sparkles className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  Open-Higgsfield Halal Studio
                </h1>
                <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10">
                  {OPEN_HIGGSFIELD_MODELS.length} модела
                </span>
              </div>
              <p className="text-xs text-slate-400">
                @tanzil_quran 2D Faceless Vector Animation · {imageModelCount} image + {videoModelCount} video
              </p>
            </div>
          </div>

          {/* Scope Tabs */}
          <div className="flex items-center bg-black/50 p-1 rounded-xl border border-white/10 text-xs">
            {(
              [
                { id: "all", label: "Всички", icon: Layers, count: counts.all },
                { id: "image", label: "Кадри", icon: ImageIcon, count: counts.image },
                { id: "video", label: "Видео", icon: Film, count: counts.video },
                { id: "favorites", label: "Любими", icon: Heart, count: counts.favorites },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScope(tab.id)}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    active
                      ? "bg-[#d1fe17] text-black font-semibold shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="size-3.5" />
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums text-[10px] px-1.5 py-0.2 rounded-full ${
                      active ? "bg-black/15 text-black" : "bg-white/5 text-slate-400"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Status Badges: Salafi Halal Lock + API Key Config */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGuardInspector((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                liveBuiltPrompt.isSymbolicOnly
                  ? "bg-amber-500/15 border-amber-400/40 text-amber-300"
                  : "bg-emerald-500/15 border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/20"
              }`}
              title="Salafi Halal Faceless Lock е винаги активен — кликни за преглед на промпта"
            >
              {liveBuiltPrompt.isSymbolicOnly ? (
                <ShieldAlert className="size-3.5 shrink-0" />
              ) : (
                <ShieldCheck className="size-3.5 shrink-0" />
              )}
              <span>
                {liveBuiltPrompt.isSymbolicOnly
                  ? "0-Human Symbolic Lock"
                  : "Salafi Faceless Lock: ON"}
              </span>
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            <button
              type="button"
              onClick={() => setKeysDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 transition-colors cursor-pointer"
            >
              <span
                className={`size-2 rounded-full ${
                  configStatus?.higgsfieldConfigured
                    ? "bg-[#d1fe17]"
                    : configStatus?.geminiConfigured
                      ? "bg-emerald-400"
                      : "bg-rose-500"
                }`}
              />
              <KeyRound className="size-3.5 text-slate-300" />
              <span className="hidden sm:inline">
                {configStatus?.higgsfieldConfigured
                  ? "Higgsfield API Активен"
                  : configStatus?.geminiConfigured
                    ? "Gemini Instant + Ключ"
                    : "Добави API Ключ"}
              </span>
            </button>
          </div>
        </div>

        {/* Live Salafi Halal Guardrails Inspector Drawer */}
        {showGuardInspector && (
          <div className="border-t border-emerald-500/20 bg-emerald-950/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 grid grid-cols-1 lg:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1.5">
                <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
                  <EyeOff className="size-3.5" />
                  <span>Задължителен Salafi Faceless Стандарт</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {liveBuiltPrompt.styleTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-[11px]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Всяка заявка автоматично инжектира плоска 2D @tanzil_quran векторна естетика:
                  бяло куфи, скромен тоб, <strong>0 очи, 0 нос, 0 уста</strong>, 0 жени, 0 животни,
                  0 музика. При споменаване на Пророк или Ангел (BG/EN) се включва автоматичен{" "}
                  <strong className="text-amber-300">0-Human Symbolic</strong> режим.
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-200">
                  Инжектиран финален Halal Prompt:
                </div>
                <div className="p-2 rounded-lg bg-black/50 border border-white/10 text-[11px] text-slate-300 max-h-24 overflow-y-auto leading-relaxed">
                  {liveBuiltPrompt.finalPrompt}
                </div>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-rose-300">
                  Strict Negative Guardrails (Вградени):
                </div>
                <div className="p-2 rounded-lg bg-black/50 border border-rose-500/20 text-[11px] text-rose-200/80 max-h-24 overflow-y-auto leading-relaxed">
                  {liveBuiltPrompt.negativePrompt}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================================================================== */}
      {/* 2. ONE-CLICK @tanzil_quran SCENE PRESETS RAIL                      */}
      {/* ================================================================== */}
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Wand2 className="size-3.5 text-[#d1fe17]" />
            <span>@tanzil_quran Сцени с 1 клик (9:16 TikTok Reels)</span>
          </div>
          <span className="text-[11px] text-slate-500">
            {configStatus?.activeProviderSummary ?? "Зареждане на доставчици..."}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {TANZIL_HALAL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="group text-left p-2 rounded-xl bg-[#111520] hover:bg-[#171c2b] border border-white/10 hover:border-[#d1fe17]/50 transition-all cursor-pointer flex flex-col justify-between gap-1.5"
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  {preset.palette.map((color, idx) => (
                    <span
                      key={idx}
                      className="size-2.5 rounded-full border border-white/20"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-white/5 text-slate-400 group-hover:text-[#d1fe17]">
                  {preset.symbolicOnly ? "0-Human" : "Faceless"}
                </span>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-100 leading-tight line-clamp-1">
                  {preset.titleBg}
                </div>
                <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                  {preset.referenceTag}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ================================================================== */}
      {/* 3. UNIFIED MEDIA GALLERY                                           */}
      {/* ================================================================== */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 pb-64">
        {loadingGallery ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="aspect-[9/16] max-h-[420px] w-full rounded-2xl bg-white/5 animate-pulse border border-white/10"
              />
            ))}
          </div>
        ) : visibleGallery.length === 0 && !submitting ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#0e121b]/80 p-8 sm:p-12 text-center max-w-2xl mx-auto mt-6">
            <div className="size-12 rounded-2xl bg-[#d1fe17]/15 border border-[#d1fe17]/30 text-[#d1fe17] grid place-items-center mx-auto mb-4">
              <Sparkles className="size-6" />
            </div>
            <h2 className="text-lg font-bold text-white mb-2">
              {scope === "favorites"
                ? "Все още нямате запазени любими сцени"
                : "Вашите 2D Salafi Halal анимации и кадри ще се появят тук"}
            </h2>
            <p className="text-sm text-slate-400 mb-5 leading-relaxed">
              Изберете един от 8-те <span className="text-slate-200 font-medium">@tanzil_quran</span>{" "}
              пресета по-горе или опишете сцена долу. Всеки кадър е защитен със{" "}
              <span className="text-emerald-300 font-medium">Salafi Faceless Lock</span> (0 очи, 0
              нос, 0 уста) и се запазва автоматично локално.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {TANZIL_HALAL_PRESETS.slice(0, 3).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="px-3 py-1.5 rounded-xl text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Wand2 className="size-3 text-[#d1fe17]" />
                  <span>{preset.titleBg}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* Instant Optimistic Skeleton Tile while Submitting */}
            {submitting && (
              <div className="rounded-2xl bg-[#111520] border border-[#d1fe17]/40 p-4 flex flex-col items-center justify-center aspect-[9/14] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#d1fe17]/10 via-transparent to-emerald-500/10 animate-pulse" />
                <Loader2 className="size-8 text-[#d1fe17] animate-spin mb-3 relative z-10" />
                <div className="text-sm font-semibold text-white relative z-10">
                  Генериране ({activeModel.label})
                </div>
                <div className="text-xs text-emerald-300 mt-1 relative z-10">
                  Salafi Faceless 2D Vector Lock активен
                </div>
              </div>
            )}

            {visibleGallery.map((item) => {
              const mediaUrl = item.mediaUrls[0];
              const isRunning = item.status === "running" || item.status === "queued";
              const isFailed = item.status === "failed" || item.status === "canceled";

              return (
                <div
                  key={item.id}
                  className="group rounded-2xl bg-[#111520] border border-white/10 hover:border-white/25 overflow-hidden flex flex-col transition-all shadow-lg"
                >
                  {/* Media Canvas */}
                  <div
                    className="relative aspect-[9/14] bg-[#0a0d14] overflow-hidden cursor-pointer"
                    onClick={() => !isRunning && !isFailed && setViewerItem(item)}
                  >
                    {isRunning ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-gradient-to-b from-[#131926] to-[#0a0d14]">
                        <RefreshCw className="size-7 text-[#d1fe17] animate-spin mb-2" />
                        <span className="text-xs font-semibold text-white">Рендиране...</span>
                        <span className="text-xs font-mono text-slate-400 mt-1 tabular-nums">
                          {formatElapsed(item.createdAt, nowTick)}
                        </span>
                        <span className="text-[10px] text-slate-500 mt-2">{item.modelLabel}</span>
                      </div>
                    ) : isFailed ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-rose-950/20">
                        <AlertTriangle className="size-7 text-rose-400 mb-2" />
                        <span className="text-xs font-semibold text-rose-200">
                          {item.modelLabel} не успя
                        </span>
                        <p className="text-[11px] text-rose-300/80 mt-1 line-clamp-3">
                          {item.error || "Грешка от платформата"}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReuse(item);
                          }}
                          className="mt-3 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="size-3" />
                          <span>Опитай пак</span>
                        </button>
                      </div>
                    ) : mediaUrl ? (
                      item.surface === "video" ? (
                        <video
                          src={mediaUrl}
                          className="w-full h-full object-cover"
                          muted
                          loop
                          playsInline
                          onMouseEnter={(e) => void e.currentTarget.play().catch(() => {})}
                          onMouseLeave={(e) => {
                            e.currentTarget.pause();
                            e.currentTarget.currentTime = 0;
                          }}
                        />
                      ) : (
                        <img
                          src={mediaUrl}
                          alt={item.originalPrompt}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          loading="lazy"
                        />
                      )
                    ) : (
                      <div className="absolute inset-0 grid place-items-center text-xs text-slate-500">
                        Няма медия
                      </div>
                    )}

                    {/* Top badges */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-1 pointer-events-none">
                      <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-semibold text-white border border-white/10">
                        {item.modelLabel}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md backdrop-blur-md text-[10px] font-semibold border ${
                          item.isSymbolicOnly
                            ? "bg-amber-950/80 text-amber-300 border-amber-400/30"
                            : "bg-emerald-950/80 text-emerald-300 border-emerald-400/30"
                        }`}
                      >
                        {item.isSymbolicOnly ? "0-Human" : "Faceless"}
                      </span>
                    </div>

                    {/* Favorite button top-right below badge */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleToggleFavorite(item);
                      }}
                      className={`absolute bottom-2.5 right-2.5 size-8 rounded-full grid place-items-center backdrop-blur-md border transition-all cursor-pointer ${
                        item.favorite
                          ? "bg-rose-500 text-white border-rose-400"
                          : "bg-black/60 text-slate-200 border-white/15 hover:bg-black/80"
                      }`}
                      title={item.favorite ? "Премахни от любими" : "Запази в любими"}
                    >
                      <Heart className={`size-4 ${item.favorite ? "fill-current" : ""}`} />
                    </button>
                  </div>

                  {/* Card Footer Info & Actions */}
                  <div className="p-3 flex flex-col gap-2.5 flex-1 justify-between">
                    <div>
                      <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                        {item.originalPrompt}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5">
                        <span>
                          {item.aspectRatio} · {item.providerUsed}
                        </span>
                        <span>{formatTimeAgo(item.createdAt)}</span>
                      </div>
                      {item.fallbackNote && (
                        <p className="text-[10px] text-amber-300/90 mt-1.5 leading-snug bg-amber-500/10 border border-amber-500/20 rounded-lg px-2 py-1">
                          {item.fallbackNote}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => handleUseInReelStudio(item)}
                        className="flex-1 min-w-[110px] px-2.5 py-1.5 rounded-lg bg-[#d1fe17] hover:bg-[#c2ef0e] text-black font-semibold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <ArrowUpRight className="size-3.5" />
                        <span>Use in Reel Studio</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyHalalPrompt(item)}
                        className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-[11px] flex items-center gap-1 border border-white/10 cursor-pointer"
                        title="Копирай Salafi Halal Prompt"
                      >
                        <Copy className="size-3" />
                      </button>
                      {mediaUrl && (
                        <button
                          type="button"
                          onClick={() => void handleDownload(item)}
                          className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-[11px] flex items-center gap-1 border border-white/10 cursor-pointer"
                          title="Изтегли"
                        >
                          <Download className="size-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleReuse(item)}
                        className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-[11px] flex items-center gap-1 border border-white/10 cursor-pointer"
                        title="Възстанови промпта и модела"
                      >
                        <RotateCcw className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item)}
                        className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 text-[11px] flex items-center gap-1 border border-white/10 cursor-pointer"
                        title="Изтрий"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================================================================== */}
      {/* 4. UNIFIED BOTTOM COMPOSER DOCK (open-higgsfield signature UX)     */}
      {/* ================================================================== */}
      <div className="fixed bottom-0 inset-x-0 z-30 pointer-events-none px-3 sm:px-6 pb-3 sm:pb-4 bg-gradient-to-t from-[#080a0f] via-[#080a0f]/95 to-transparent pt-6">
        <div className="max-w-4xl mx-auto pointer-events-auto relative" ref={pickerRef}>
          {/* Live Prophet/Angel Auto-Symbolic Alert Strip */}
          {liveBuiltPrompt.sacredProtection.triggered && (
            <div className="mb-2 px-3.5 py-2 rounded-xl bg-amber-950/90 border border-amber-400/50 text-amber-200 text-xs flex items-start gap-2 shadow-lg backdrop-blur-md">
              <ShieldAlert className="size-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-amber-300">
                  Автоматична Salafi защита (Пророк / Ангел):{" "}
                </span>
                <span>
                  Открито споменаване ({liveBuiltPrompt.sacredProtection.matchedTerms.join(", ")}).
                  Активиран е <strong>0-Human Symbolic Architectural/Nature режим</strong> — Пророци
                  и Ангели никога не се изобразяват.
                </span>
              </div>
            </div>
          )}

          {/* Searchable Provider-Grouped Model Picker Popover */}
          {pickerOpen && (
            <div className="absolute bottom-full left-0 mb-2 w-full sm:w-[560px] max-h-[430px] rounded-2xl bg-[#121622] border border-white/15 shadow-2xl overflow-hidden flex flex-col z-40">
              <div className="p-3 border-b border-white/10 flex items-center gap-2 bg-[#0d1018]">
                <Search className="size-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={modelSearch}
                  onChange={(e) => setModelSearch(e.target.value)}
                  placeholder="Търси модел (Kling, Seedance, Wan, Flux, Recraft, LTX, Nano Banana)..."
                  className="bg-transparent text-sm text-white placeholder:text-slate-500 flex-1 outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="size-7 rounded-lg hover:bg-white/10 grid place-items-center text-slate-400 cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="overflow-y-auto p-2 space-y-3">
                {filteredModelGroups.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    Няма модел за &ldquo;{modelSearch}&rdquo;.
                  </div>
                ) : (
                  filteredModelGroups.map((group) => (
                    <div key={group.vendorGroup}>
                      <div className="px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold text-slate-500">
                        {group.vendorGroup}
                      </div>
                      <div className="space-y-0.5">
                        {group.models.map((m) => {
                          const selected = m.id === activeModel.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                setModelId(m.id);
                                setPickerOpen(false);
                                setModelSearch("");
                              }}
                              className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                selected
                                  ? "bg-[#d1fe17]/15 border border-[#d1fe17]/40 text-white"
                                  : "hover:bg-white/5 border border-transparent text-slate-200"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-semibold truncate">{m.label}</span>
                                  {m.recommendedForTanzil && (
                                    <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold">
                                      <Star className="size-2.5 fill-current" />
                                      Tanzil
                                    </span>
                                  )}
                                  <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-white/5 text-slate-400">
                                    {m.provider}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {describeOpenHiggsfieldModel(m)}
                                </div>
                              </div>
                              {selected && <Check className="size-4 text-[#d1fe17] shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Main Composer Surface */}
          <div className="rounded-2xl bg-[#121622]/95 backdrop-blur-xl border border-white/15 shadow-[0_12px_50px_rgba(0,0,0,0.75)] p-3 sm:p-4 space-y-3">
            {/* Top Mode Row: Image vs Video + Faceless Character Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center bg-black/50 p-0.5 rounded-xl border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => switchSurface("image")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    surface === "image"
                      ? "bg-white/15 text-white font-semibold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <ImageIcon className="size-3.5 text-[#d1fe17]" />
                  <span>Изображение ({imageModelCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchSurface("video")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all cursor-pointer ${
                    surface === "video"
                      ? "bg-white/15 text-white font-semibold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Film className="size-3.5 text-[#d1fe17]" />
                  <span>Видео ({videoModelCount})</span>
                </button>
              </div>

              {/* Faceless Character Style Controls */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  disabled={liveBuiltPrompt.sacredProtection.triggered}
                  onClick={() => setManualSymbolic((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                    liveBuiltPrompt.isSymbolicOnly
                      ? "bg-amber-500/20 border-amber-400/40 text-amber-200 font-semibold"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                  title="Превключи между безличен персонаж (бяло куфи + тоб) и чисто символична сцена без хора"
                >
                  {liveBuiltPrompt.isSymbolicOnly ? "Режим: 0-Human Символичен" : "Режим: Безличен Куфи"}
                </button>

                {!liveBuiltPrompt.isSymbolicOnly && (
                  <>
                    <select
                      aria-label="Цвят на тоба"
                      value={thobePalette}
                      onChange={(e) =>
                        setThobePalette(
                          e.target.value as NonNullable<SalafiHalalPromptOptions["thobePalette"]>,
                        )
                      }
                      className="px-2 py-1 rounded-lg bg-black/50 border border-white/10 text-slate-200 outline-none cursor-pointer"
                    >
                      {THOBE_PALETTES.map((p) => (
                        <option key={p.id} value={p.id} className="bg-[#121622]">
                          Тоб: {p.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setIncludeBeard((v) => !v)}
                      className={`px-2 py-1 rounded-lg border transition-colors cursor-pointer ${
                        includeBeard
                          ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-200"
                          : "bg-white/5 border-white/10 text-slate-400"
                      }`}
                    >
                      Брада: {includeBeard ? "Да" : "Не"}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Prompt Input */}
            <textarea
              ref={promptRef}
              rows={2}
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  void handleGenerate();
                }
              }}
              placeholder={
                surface === "video"
                  ? "Опишете 2D @tanzil_quran анимацията (напр. двама братя се помиряват на залез, пустинен кладенец, нощна джамия)... Ctrl+Enter за генерация"
                  : "Опишете 2D @tanzil_quran ключов кадър (винаги безличен: 0 очи, 0 нос, 0 уста)... Ctrl+Enter за генерация"
              }
              className="w-full resize-none bg-black/40 border border-white/10 focus:border-[#d1fe17]/50 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none leading-relaxed"
            />

            {/* Optional I2V Start Frame URL for Video Models */}
            {activeModel.surface === "video" && activeModel.roles.start && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 shrink-0">Start Frame URL (опц.):</span>
                <input
                  type="url"
                  value={startFrameUrl}
                  onChange={(e) => setStartFrameUrl(e.target.value)}
                  placeholder="https://... (начален безличен кадър за Image-to-Video)"
                  className="flex-1 bg-black/40 border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-200 placeholder:text-slate-600 outline-none focus:border-[#d1fe17]/40"
                />
              </div>
            )}

            {/* Bottom Control Rail: Model Selector + Catalog-Driven Settings + Generate CTA */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Model Picker Pill */}
                <button
                  type="button"
                  onClick={() => setPickerOpen((v) => !v)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="size-3.5 text-[#d1fe17]" />
                  <span>{activeModel.label}</span>
                  <ChevronDown className="size-3.5 text-slate-400" />
                </button>

                {/* Dynamic Per-Model Settings from Catalog */}
                {Object.entries(activeModel.settings).map(([key, field]) => {
                  const val = resolvedSettings[key];
                  const label = SETTING_LABELS_BG[key] ?? key;

                  if (field.type === "enum") {
                    return (
                      <label
                        key={key}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs text-slate-300"
                      >
                        <span className="text-[10px] text-slate-500 hidden sm:inline">{label}:</span>
                        <select
                          aria-label={label}
                          value={String(val ?? field.default)}
                          onChange={(e) => updateModelSetting(key, e.target.value)}
                          className="bg-transparent text-xs font-semibold text-white outline-none cursor-pointer"
                        >
                          {field.values.map((opt) => (
                            <option key={opt} value={opt} className="bg-[#121622] text-white">
                              {formatSettingVal(key, opt)}
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  }

                  if (field.type === "range") {
                    return (
                      <label
                        key={key}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/50 border border-white/10 text-xs text-slate-300"
                      >
                        <span className="text-[10px] text-slate-500">{label}:</span>
                        <input
                          type="range"
                          min={field.min}
                          max={field.max}
                          step={field.step ?? 1}
                          value={Number(val ?? field.default)}
                          onChange={(e) => updateModelSetting(key, Number(e.target.value))}
                          className="w-16 accent-[#d1fe17] cursor-pointer"
                        />
                        <span className="tabular-nums font-semibold text-white text-[11px]">
                          {formatSettingVal(key, val)}
                        </span>
                      </label>
                    );
                  }

                  // Boolean flag (keep audio flags clearly labeled for Halal safety)
                  const isAudioFlag =
                    key === "generateAudio" || key === "sound" || key === "keepOriginalSound";
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isAudioFlag}
                      onClick={() => !isAudioFlag && updateModelSetting(key, !val)}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs transition-colors ${
                        isAudioFlag
                          ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300 cursor-not-allowed opacity-90"
                          : val
                            ? "bg-[#d1fe17]/15 border-[#d1fe17]/40 text-[#d1fe17] cursor-pointer"
                            : "bg-black/50 border-white/10 text-slate-400 hover:text-white cursor-pointer"
                      }`}
                      title={
                        isAudioFlag
                          ? "Аудиото е заключено ИЗКЛ. за Salafi Halal съответствие (0 музика)"
                          : label
                      }
                    >
                      {label}: {formatSettingVal(key, val)}
                    </button>
                  );
                })}
              </div>

              {/* Generate Action Button */}
              <button
                type="button"
                disabled={submitting || !promptText.trim()}
                onClick={() => void handleGenerate()}
                className="px-4 py-2 rounded-xl bg-[#d1fe17] hover:bg-[#c2ef0e] disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold text-xs sm:text-sm flex items-center gap-2 shadow-[0_0_24px_rgba(209,254,23,0.22)] transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Генериране...</span>
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    <span>Генерирай</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* 5. API KEYS & PROVIDER CONFIGURATION MODAL                         */}
      {/* ================================================================== */}
      {keysDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm grid place-items-center p-4"
          onClick={() => setKeysDrawerOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#111522] border border-white/15 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-[#d1fe17]" />
                <h2 className="text-base font-bold text-white">
                  Open-Higgsfield API Настройки
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setKeysDrawerOpen(false)}
                className="size-8 rounded-lg hover:bg-white/10 grid place-items-center text-slate-400 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              {/* Live Status Summary */}
              <div className="rounded-xl bg-black/40 border border-white/10 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Higgsfield Platform (id:secret):</span>
                  <span
                    className={`font-semibold ${
                      configStatus?.higgsfieldConfigured ? "text-[#d1fe17]" : "text-slate-400"
                    }`}
                  >
                    {configStatus?.higgsfieldConfigured
                      ? `Активен (${configStatus.higgsfieldKeyPreview})`
                      : "Не е конфигуриран"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Gemini Nano Banana 2 (.env):</span>
                  <span
                    className={`font-semibold ${
                      configStatus?.geminiConfigured ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {configStatus?.geminiConfigured
                      ? "Готов (Мигновен безличен fallback)"
                      : "Липсва GEMINI_API_KEY"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">fal.ai Router (опционално):</span>
                  <span className="text-slate-300">
                    {configStatus?.falConfigured ? "Активен" : "Не е конфигуриран"}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    HIGGSFIELD_API_KEY (или директно <code className="text-[#d1fe17]">id:secret</code>)
                  </label>
                  <input
                    type="password"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder="key_id или key_id:key_secret"
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white placeholder:text-slate-500 outline-none focus:border-[#d1fe17]/50"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    HIGGSFIELD_API_SECRET (ако горното поле е само Key ID)
                  </label>
                  <input
                    type="password"
                    value={secretInput}
                    onChange={(e) => setSecretInput(e.target.value)}
                    placeholder="api_secret..."
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white placeholder:text-slate-500 outline-none focus:border-[#d1fe17]/50"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      HF_API_BASE_URL
                    </label>
                    <input
                      type="url"
                      value={baseUrlInput}
                      onChange={(e) => setBaseUrlInput(e.target.value)}
                      placeholder="https://platform.higgsfield.ai"
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white placeholder:text-slate-500 outline-none focus:border-[#d1fe17]/50"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      FAL_KEY (опционално)
                    </label>
                    <input
                      type="password"
                      value={falKeyInput}
                      onChange={(e) => setFalKeyInput(e.target.value)}
                      placeholder="fal_key..."
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white placeholder:text-slate-500 outline-none focus:border-[#d1fe17]/50"
                    />
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Използва точно протокола на <code>wide-trace/open-higgsfield</code> (
                <code>Authorization: Key id:secret</code>, <code>POST /{"{model}"}</code>,{" "}
                <code>GET /requests/{"{id}"}/status</code>). Ключовете се съхраняват само локално на
                сървъра и никога не се изпращат обратно в браузъра.
              </p>

              {testResult && (
                <div
                  className={`p-3 rounded-xl border text-xs ${
                    testResult.ok
                      ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-200"
                      : "bg-rose-950/50 border-rose-500/40 text-rose-200"
                  }`}
                >
                  {testResult.message}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={testingConn}
                    onClick={() => void handleTestConnection()}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 font-medium flex items-center gap-1.5 cursor-pointer"
                  >
                    {testingConn ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <PlugZap className="size-3.5 text-[#d1fe17]" />
                    )}
                    <span>Тествай</span>
                  </button>
                  {configStatus?.higgsfieldSource === "saved" && (
                    <button
                      type="button"
                      disabled={savingKeys}
                      onClick={() => void handleClearKeys()}
                      className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 font-medium cursor-pointer"
                    >
                      Изчисти
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  disabled={savingKeys}
                  onClick={() => void handleSaveKeys()}
                  className="px-4 py-2 rounded-xl bg-[#d1fe17] hover:bg-[#c2ef0e] text-black font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {savingKeys && <Loader2 className="size-3.5 animate-spin" />}
                  <span>Запази ключовете</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* 6. FULLSCREEN LIGHTBOX VIEWER MODAL                                */}
      {/* ================================================================== */}
      {viewerItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setViewerItem(null)}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] rounded-2xl bg-[#10141f] border border-white/15 overflow-hidden grid grid-cols-1 md:grid-cols-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-black flex items-center justify-center p-4 max-h-[55vh] md:max-h-[90vh]">
              {viewerItem.mediaUrls[0] ? (
                viewerItem.surface === "video" ? (
                  <video
                    src={viewerItem.mediaUrls[0]}
                    controls
                    autoPlay
                    loop
                    className="max-h-[82vh] max-w-full rounded-xl"
                  />
                ) : (
                  <img
                    src={viewerItem.mediaUrls[0]}
                    alt={viewerItem.originalPrompt}
                    className="max-h-[82vh] max-w-full object-contain rounded-xl"
                  />
                )
              ) : (
                <div className="text-slate-500 text-sm">Няма медия</div>
              )}
            </div>

            <div className="p-5 flex flex-col justify-between gap-4 overflow-y-auto max-h-[85vh]">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white">{viewerItem.modelLabel}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
                        {viewerItem.isSymbolicOnly ? "0-Human Symbolic" : "Faceless Salafi Lock"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {viewerItem.aspectRatio} · {viewerItem.providerUsed} ·{" "}
                      {formatTimeAgo(viewerItem.createdAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewerItem(null)}
                    className="size-8 rounded-lg hover:bg-white/10 grid place-items-center text-slate-400 cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-400 uppercase mb-1">
                    Оригинална идея
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed bg-black/40 p-3 rounded-xl border border-white/10">
                    {viewerItem.originalPrompt}
                  </p>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-emerald-400 uppercase mb-1">
                    Пълен инжектиран Salafi Halal Prompt
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-black/40 p-3 rounded-xl border border-emerald-500/20 max-h-40 overflow-y-auto">
                    {viewerItem.finalHalalPrompt}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleUseInReelStudio(viewerItem)}
                  className="flex-1 px-4 py-2 rounded-xl bg-[#d1fe17] hover:bg-[#c2ef0e] text-black font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowUpRight className="size-4" />
                  <span>Use in Reel Studio</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownload(viewerItem)}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="size-3.5" />
                  <span>Изтегли</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyHalalPrompt(viewerItem)}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="size-3.5" />
                  <span>Copy Halal Prompt</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleReuse(viewerItem)}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Reuse</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
