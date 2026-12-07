import React, { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  STUDIO_QUERY_KEYS,
  useMeshyStudioQuery,
  usePolyHavenStudioQuery,
} from "@/hooks/use-studio-queries";
import { Link } from "@tanstack/react-router";
import {
  Box,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Download,
  Film,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  ALL_BLENDER_3D_STORY_SCENES,
  MESHY_ISLAMIC_STORY_ASSETS,
  type Blender3DStorySceneId,
} from "@/lib/meshy-3d-catalog";
import {
  deleteMeshyAssetFn,
  getMeshyStudioStateFn,
  pollMeshy3DAssetFn,
  saveMeshyConfigFn,
  startMeshy3DAssetFn,
  type MeshyAssetRecord,
  type MeshyConfigStatus,
} from "@/lib/meshy-3d.functions";
import {
  POLYHAVEN_CURATED_HDRIS,
  POLYHAVEN_CURATED_MODELS,
  POLYHAVEN_CURATED_TEXTURES,
  type PolyHavenAssetType,
  type PolyHavenCuratedAsset,
} from "@/lib/polyhaven-cc0-catalog";
import {
  deletePolyHavenAssetFn,
  downloadCorePolyHavenPackFn,
  downloadPolyHavenAssetFn,
  getPolyHavenStudioStateFn,
  searchPolyHavenHalalFn,
  uploadCustomGlbAssetFn,
  type PolyHavenCachedRecord,
  type PolyHavenSearchResult,
} from "@/lib/polyhaven-cc0.functions";

const STORY_SCENE_LABELS: Record<Blender3DStorySceneId, { title: string; desc: string }> = {
  story_mosque_dawn: {
    title: "Джамия на зората (3D колонада + фенери)",
    desc: "Реална 3D камера по мраморна колонада с люлеещи се месингови фенери и изгревни лъчи.",
  },
  story_desert_well_oasis: {
    title: "Пустинен кладенец и оазис (Юсуф / Ризк)",
    desc: "3D пясъчни дюни, древен каменен кладенец, оазисни дървета и движещи се слънчеви сенки.",
  },
  story_parting_sea_storm: {
    title: "Разделяне на бурно море (Муса / Изход)",
    desc: "Две огромни анимирани 3D водни стени се отварят вляво и вдясно към златна пътека.",
  },
  story_cave_boulder_opening: {
    title: "Отместване на скалата от пещерата (Ал-Кахф)",
    desc: "Масивна фотосканирана 3D скала физически се търкулва встрани и залива пещерата със златни лъчи.",
  },
  story_mizan_scales_judgment: {
    title: "Златна везна Мизан (Съден ден / Дела)",
    desc: "Реална 3D везна, чието рамо се накланя с пружинна физика към вечната награда.",
  },
  story_quran_revelation_light: {
    title: "Коран на резбовано рахле (Аяти / Знание)",
    desc: "3D рахле с отворен Коран, обръщаща се страница, антични томове и възходящи лъчи.",
  },
  story_sanctuary_gate_opening: {
    title: "Отваряне на двойната порта (Дуа / Дженнет)",
    desc: "Тежки 3D кедрови врати се отварят плавно на панти и разливат светлина по мрамора.",
  },
  story_growing_olive_barakah: {
    title: "Израстващо маслиново дърво (Садака / Барака)",
    desc: "Фотосканирано 3D дърво расте органично и се поклаща под златни слънчеви лъчи.",
  },
  story_breaking_chains_freedom: {
    title: "Разкъсване на железни вериги (Тауба)",
    desc: "3D ковани железни халки се опъват и пръскат встрани сред златен светлинен импулс.",
  },
  story_hourglass_asr_time: {
    title: "Античен 3D пясъчен часовник (Сура Ал-Аср)",
    desc: "Орбитална 3D камера около месингов часовник с изтичащ и трупащ се златен пясък.",
  },
  story_ark_waves_tawakkul: {
    title: "Древен дървен ковчег в буря (Нух / Тауаккул)",
    desc: "3D дървен кораб плава и се люлее по анимирани 3D вълни към разкъсващи се облаци.",
  },
  story_wudu_courtyard_water: {
    title: "Мраморен шадраван в двора (Абдест / Сакина)",
    desc: "Андалуски 3D мраморен фонтан с разширяващи се водни кръгове и обемна светлина.",
  },
  story_medina_courtyard_arch: {
    title: "Дворът с арките на Медина (Сунна / Братство)",
    desc: "Светла каменна аркада със сенчест двор, мека утринна светлина и спокойна симетрия.",
  },
  story_andalusian_courtyard: {
    title: "Андалуски мраморен двор (Мир / Хармония)",
    desc: "Резбовани арки, огледален воден басейн и геометрични златни отблясъци.",
  },
  story_starlit_observatory: {
    title: "Звездно небе за Тадаббур (Знаменията на Твореца)",
    desc: "Висока каменна тераса под кристално нощно небе със звезди и тиха светлина.",
  },
  story_mountain_fajr_summit: {
    title: "Планински връх при Фаджр (Упование / Възход)",
    desc: "Величествен скалист хребет над облаците, озарен от първите лъчи на зората.",
  },
  story_cedar_scholar_library: {
    title: "Кедрова библиотека на знанието (Илм / Хадис)",
    desc: "Топли кедрови лавици с древни свитъци, подвързани томове и слънчев лъч.",
  },
  story_lantern_stone_corridor: {
    title: "Каменен коридор с фенери (Напътствие / Нур)",
    desc: "Дълбок сводест проход с топли месингови фенери, водещи от мрак към светлина.",
  },
  story_rain_mercy_courtyard: {
    title: "Благословен дъжд в каменния двор (Милост / Ризк)",
    desc: "Нежни дъждовни капки и концентрични вълни по мокрия полиран камък.",
  },
  story_mihrab_light_sanctuary: {
    title: "Озарен михраб в тишината (Хушу / Намаз)",
    desc: "Архитектурен михраб с фина геометрична резба и мек вертикален сноп светлина.",
  },
  story_sundial_stone_pavilion: {
    title: "Каменен павилион със слънчев часовник (Време / Преходност)",
    desc: "Древен слънчев часовник с плавно движеща се сянка върху топъл варовик.",
  },
  story_date_palm_stream: {
    title: "Финикови палми край бистър ручей (Барака / Благодарност)",
    desc: "Спокоен поток сред финикови палми със златисти водни отражения.",
  },
  story_fortress_shield_bastion: {
    title: "Каменна крепост на защитата (Зикр / Устойчивост)",
    desc: "Непоклатим каменен бастион, устояващ на вятъра под пробиващи златни лъчи.",
  },
  story_desert_caravan_path: {
    title: "Пътека през златните дюни (Пътят към Ахирета)",
    desc: "Чиста осветена пътека през пустинните хребети към далечен хоризонт.",
  },
};

type LibraryTab = "models" | "textures" | "hdris" | "search";

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 KB";
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export function Meshy3DStudio() {
  const queryClient = useQueryClient();
  const { data: meshyQueryData, isLoading: meshyLoading, refetch: refetchMeshy } = useMeshyStudioQuery();
  const { data: phQueryData, isLoading: phLoading, refetch: refetchPolyHaven } = usePolyHavenStudioQuery();

  const [config, setConfig] = useState<MeshyConfigStatus | null>(null);
  const [blender, setBlender] = useState<{ installed: boolean; binaryPath: string | null; versionLine: string } | null>(
    null,
  );
  const [assets, setAssets] = useState<MeshyAssetRecord[]>([]);
  const [cachedGlbIds, setCachedGlbIds] = useState<string[]>([]);

  // Free Poly Haven CC0 state
  const [phCached, setPhCached] = useState<PolyHavenCachedRecord[]>([]);
  const [phCounts, setPhCounts] = useState({ hdris: 0, textures: 0, models: 0 });
  const [phCacheDir, setPhCacheDir] = useState("");
  const [activeTab, setActiveTab] = useState<LibraryTab>("models");
  const [downloadingPhKey, setDownloadingPhKey] = useState<string | null>(null);
  const [downloadingPack, setDownloadingPack] = useState(false);

  // Live Poly Haven CC0 Search state
  const [searchType, setSearchType] = useState<PolyHavenAssetType>("models");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<PolyHavenSearchResult[]>([]);
  const [searchingPh, setSearchingPh] = useState(false);

  // Free .GLB Uploader state
  const [uploadPresetId, setUploadPresetId] = useState<string>(MESHY_ISLAMIC_STORY_ASSETS[0]?.id || "");
  const [uploadLabel, setUploadLabel] = useState("");
  const [uploadingGlb, setUploadingGlb] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Optional Meshy Pro API state
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savingKey, setSavingKey] = useState(false);
  const [customLabel, setCustomLabel] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [customTexture, setCustomTexture] = useState("");
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const loading = meshyLoading && phLoading && !config;
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (meshyQueryData) {
      setConfig(meshyQueryData.config);
      setAssets(meshyQueryData.assets || []);
      setCachedGlbIds(meshyQueryData.cachedAssetIds || []);
      setBlender(meshyQueryData.blender || null);
    }
  }, [meshyQueryData]);

  useEffect(() => {
    if (phQueryData) {
      setPhCached(phQueryData.cached || []);
      setPhCounts(phQueryData.counts || { hdris: 0, textures: 0, models: 0 });
      setPhCacheDir(phQueryData.cacheDir || "");
    }
  }, [phQueryData]);

  const refreshState = useCallback(async () => {
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.meshyStudio }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.polyHavenStudio }),
        refetchMeshy(),
        refetchPolyHaven(),
      ]);
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    }
  }, [queryClient, refetchMeshy, refetchPolyHaven]);

  // Auto-poll active Meshy preview/refine tasks every 5 seconds when tab is visible
  useEffect(() => {
    const activeJobs = assets.filter(
      (a) => a.stage === "preview" || a.stage === "refine" || a.stage === "downloading",
    );
    if (activeJobs.length === 0) return;

    const timer = setInterval(async () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      for (const job of activeJobs) {
        try {
          await pollMeshy3DAssetFn({ data: { id: job.id } });
        } catch {
          // Ignore transient poll errors
        }
      }
      refreshState();
    }, 5000);
    return () => clearInterval(timer);
  }, [assets, refreshState]);

  const isPhCached = (id: string, type: PolyHavenAssetType) =>
    phCached.find((r) => r.id === id && r.type === type);

  const handleDownloadCorePack = async () => {
    setDownloadingPack(true);
    setErrorMsg(null);
    setStatusMsg("Изтегляне на безплатния Poly Haven CC0 2K пакет (5 HDRI небета + 5 PBR текстури + 4 3D модела)... Това отнема ~15–30 сек и се кешира завинаги.");
    try {
      const res = await downloadCorePolyHavenPackFn({
        data: { includeAllHdris: true, includeModels: true, resolution: "2k" },
      });
      await refreshState();
      if (res.errors?.length) {
        setStatusMsg(
          `Изтеглени ${res.downloaded.length} нови Poly Haven CC0 актива ($0). Част от активите имаха предупреждения: ${res.errors.slice(0, 2).join("; ")}`,
        );
      } else {
        setStatusMsg(
          res.downloaded.length > 0
            ? `Готово! Изтеглени и кеширани ${res.downloaded.length} безплатни Poly Haven 2K актива ($0). Blender 4.2 Cycles вече ги използва автоматично!`
            : "Всички базови Poly Haven CC0 активи вече са изтеглени и активни в Blender 4.2 Cycles ($0)!",
        );
      }
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    } finally {
      setDownloadingPack(false);
    }
  };

  const handleDownloadPolyHavenOne = async (item: {
    id: string;
    type: PolyHavenAssetType;
    slot?: string;
    label?: string;
  }) => {
    const key = `${item.type}:${item.id}`;
    setDownloadingPhKey(key);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const rec = await downloadPolyHavenAssetFn({
        data: {
          id: item.id,
          type: item.type,
          resolution: "2k",
          slot: item.slot,
          label: item.label,
        },
      });
      setStatusMsg(
        `Безплатният Poly Haven актив „${rec.label}“ (${formatBytes(rec.sizeBytes)}) е изтеглен и активен в Blender 4.2 Cycles!`,
      );
      setSearchResults((prev) =>
        prev.map((r) => (r.id === item.id && r.type === item.type ? { ...r, cached: true } : r)),
      );
      await refreshState();
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    } finally {
      setDownloadingPhKey(null);
    }
  };

  const handleDeletePolyHaven = async (id: string, type: PolyHavenAssetType) => {
    try {
      await deletePolyHavenAssetFn({ data: { id, type } });
      await refreshState();
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    }
  };

  const handleSearchPolyHaven = async (overrideType?: PolyHavenAssetType) => {
    const t = overrideType || searchType;
    setSearchingPh(true);
    setErrorMsg(null);
    try {
      const res = await searchPolyHavenHalalFn({
        data: { type: t, query: searchQuery.trim(), limit: 24 },
      });
      setSearchResults(res);
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    } finally {
      setSearchingPh(false);
    }
  };

  const handleGlbFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".glb")) {
      setErrorMsg("Моля, изберете файл с разширение .glb (от app.meshy.ai, Sketchfab или Blender).");
      e.target.value = "";
      return;
    }
    if (file.size > 60 * 1024 * 1024) {
      setErrorMsg("Файлът е твърде голям (максимум 60 MB).");
      e.target.value = "";
      return;
    }

    setUploadingGlb(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const params = new URLSearchParams({ filename: file.name });
      if (uploadPresetId) params.set("presetId", uploadPresetId);
      if (uploadLabel.trim()) params.set("label", uploadLabel.trim());

      const streamRes = await fetch(`/api/studio/upload-glb?${params.toString()}`, {
        method: "POST",
        headers: { "Content-Type": "model/gltf-binary" },
        body: file,
      });
      const uploadedJson = await streamRes.json().catch(() => null);
      if (!streamRes.ok || !uploadedJson?.ok) {
        throw new Error(uploadedJson?.error || `Грешка при поточно качване на .glb (${streamRes.status}).`);
      }

      setUploadLabel("");
      setStatusMsg(
        `3D моделът „${uploadedJson.label}“ (${formatBytes(uploadedJson.glbSizeBytes)}) е качен безплатно ($0) чрез директен поток и вече е активен в Blender 4.2 Cycles!`,
      );
      await refreshState();
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    } finally {
      setUploadingGlb(false);
      e.target.value = "";
    }
  };

  // Optional Meshy Pro API handlers
  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) return;
    setSavingKey(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const updated = await saveMeshyConfigFn({ data: { apiKey: apiKeyInput.trim() } });
      setConfig(updated);
      setApiKeyInput("");
      setStatusMsg("Meshy Pro API ключът е запазен сигурно на сървъра.");
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    } finally {
      setSavingKey(false);
    }
  };

  const handleClearApiKey = async () => {
    setSavingKey(true);
    try {
      const updated = await saveMeshyConfigFn({ data: { clear: true } });
      setConfig(updated);
      setStatusMsg("Локалният Meshy API ключ е изчистен.");
    } finally {
      setSavingKey(false);
    }
  };

  const handleGeneratePreset = async (presetId: string) => {
    setSubmittingId(presetId);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const rec = await startMeshy3DAssetFn({ data: { presetId } });
      setStatusMsg(`Стартиран Meshy API генератор за „${rec.label}“.`);
      await refreshState();
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    } finally {
      setSubmittingId(null);
    }
  };

  const handleGenerateCustom = async () => {
    if (!customPrompt.trim()) return;
    setSubmittingId("custom");
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const rec = await startMeshy3DAssetFn({
        data: {
          label: customLabel.trim() || undefined,
          prompt: customPrompt.trim(),
          texturePrompt: customTexture.trim() || undefined,
        },
      });
      setCustomLabel("");
      setCustomPrompt("");
      setCustomTexture("");
      setStatusMsg(`Стартиран Meshy API модел „${rec.label}“.`);
      await refreshState();
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    } finally {
      setSubmittingId(null);
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await deleteMeshyAssetFn({ data: { id } });
      await refreshState();
    } catch (err: any) {
      setErrorMsg(String(err?.message || err));
    }
  };

  const renderCuratedGrid = (items: PolyHavenCuratedAsset[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
      {items.map((item) => {
        const cachedRec = isPhCached(item.id, item.type);
        const busy = downloadingPhKey === `${item.type}:${item.id}` || downloadingPack;
        return (
          <div
            key={`${item.type}:${item.id}`}
            className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
              cachedRec ? "border-emerald-500/45 bg-emerald-950/15" : "border-border bg-card"
            }`}
          >
            <div>
              <div className="relative h-32 w-full bg-slate-950 overflow-hidden">
                <img
                  src={item.thumbnailUrl}
                  alt={item.labelEn}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-2 left-2 flex gap-1">
                  {item.isCorePack && (
                    <Badge className="bg-amber-500/90 text-slate-950 border-none text-[10px] font-bold">
                      CORE
                    </Badge>
                  )}
                  <Badge className="bg-black/75 text-slate-200 border-white/15 text-[10px]">
                    CC0 • $0
                  </Badge>
                </div>
                {cachedRec && (
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-emerald-500/90 text-slate-950 border-none text-[10px] font-bold">
                      <CheckCircle2 className="size-3 mr-1" /> Активен
                    </Badge>
                  </div>
                )}
              </div>

              <div className="p-3.5 space-y-1">
                <div className="font-semibold text-sm leading-snug">{item.labelBg}</div>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.usageBg}</p>
              </div>
            </div>

            <div className="px-3.5 pb-3.5 pt-1 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400 truncate">
                {cachedRec ? `${formatBytes(cachedRec.sizeBytes)} • ${cachedRec.resolution}` : `slot: ${item.slot}`}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {cachedRec && (
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    title="Премахни от кеша"
                    onClick={() => handleDeletePolyHaven(item.id, item.type)}
                  >
                    <Trash2 className="size-3.5 text-slate-400 hover:text-red-400" />
                  </Button>
                )}
                <Button
                  size="sm"
                  variant={cachedRec ? "outline" : "default"}
                  disabled={busy}
                  onClick={() =>
                    handleDownloadPolyHavenOne({
                      id: item.id,
                      type: item.type,
                      slot: item.slot,
                      label: item.labelBg,
                    })
                  }
                >
                  {busy ? (
                    <Loader2 className="size-3.5 mr-1 animate-spin" />
                  ) : (
                    <Download className="size-3.5 mr-1" />
                  )}
                  {cachedRec ? "Презареди" : "Изтегли ($0)"}
                </Button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      {/* FREE-FIRST HERO BANNER */}
      <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/35 p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className="bg-emerald-500/25 text-emerald-300 border-emerald-400/40 gap-1 font-semibold">
                <Sparkles className="size-3.5" /> 100% БЕЗПЛАТНО ($0 • БЕЗ API КЛЮЧ)
              </Badge>
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-400/40 gap-1">
                <Box className="size-3.5" /> Poly Haven CC0 + Blender 4.2 Cycles
              </Badge>
              <Badge className="bg-sky-500/20 text-sky-300 border-sky-400/40 gap-1">
                <ShieldCheck className="size-3.5" /> Salafi Halal 3D Lock (0 лица / 0 животни)
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              3D Blender 4.2 Cycles + Poly Haven CC0 Studio
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl">
              Фотореалистични <strong>360° HDRI небета</strong>, <strong>2K фотосканирани PBR текстури</strong>{" "}
              (мрамор, пясъчник, пустинен пясък, кедър, пещерни скали) и <strong>CC0 3D модели</strong> от{" "}
              <code className="text-emerald-300">Poly Haven</code> — <strong>без API ключ и за $0 завинаги</strong>.
              Плюс <strong>1-клик качване на .glb файлове</strong> от безплатния уебсайт <code>app.meshy.ai</code> или
              Sketchfab CC0 директно в Blender 4.2!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              size="sm"
              disabled={downloadingPack}
              onClick={handleDownloadCorePack}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold shadow-md"
            >
              {downloadingPack ? (
                <Loader2 className="size-4 mr-1.5 animate-spin" />
              ) : (
                <Download className="size-4 mr-1.5" />
              )}
              Изтегли Безплатния 2K Пакет ($0)
            </Button>
            <Button variant="outline" size="sm" onClick={refreshState} disabled={loading}>
              <RefreshCw className={`size-4 mr-1.5 ${loading ? "animate-spin" : ""}`} /> Обнови
            </Button>
            <Link to="/create">
              <Button size="sm" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold">
                <Film className="size-4 mr-1.5" /> Създай Видео
              </Button>
            </Link>
          </div>
        </div>

        {/* Status Cards */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-500/25 bg-black/35 p-3.5 flex items-center gap-3">
            <Globe className="size-5 shrink-0 text-emerald-400" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">Poly Haven CC0 Кеш (Без API ключ • $0)</div>
              <div className="text-sm font-semibold text-white truncate">
                {phCounts.hdris} HDRI • {phCounts.textures} 2K PBR • {phCounts.models} 3D модела
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/35 p-3.5 flex items-center gap-3">
            <Cpu className={`size-5 shrink-0 ${blender?.installed ? "text-emerald-400" : "text-amber-400"}`} />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">Blender 4.2 Cycles Двигател</div>
              <div className="text-sm font-semibold text-white truncate">
                {blender?.installed
                  ? blender.versionLine
                  : "Активен на Linux VPS (локално fallback към Tanzil 2D)"}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/35 p-3.5 flex items-center gap-3">
            <Layers className="size-5 shrink-0 text-amber-400" />
            <div className="min-w-0">
              <div className="text-xs text-slate-400">Качени .GLB 3D Модели ($0)</div>
              <div className="text-sm font-semibold text-white">
                {config?.cachedGlbCount ?? 0} готови за автоматично импортиране
              </div>
            </div>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-sm text-red-200">
          {errorMsg}
        </div>
      )}

      {/* 1-CLICK FREE .GLB UPLOADER (Works with FREE app.meshy.ai web UI & Sketchfab CC0!) */}
      <div className="rounded-2xl border border-amber-500/30 bg-card p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold flex items-center gap-2">
              <Upload className="size-4 text-amber-400" /> Качи безплатен .GLB 3D Модел (от app.meshy.ai уеб / Sketchfab CC0)
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Не ви трябва платен Meshy API ключ! Генерирайте безплатно 3D модел в уебсайта{" "}
              <a
                href="https://app.meshy.ai"
                target="_blank"
                rel="noreferrer"
                className="text-amber-400 underline hover:text-amber-300"
              >
                app.meshy.ai
              </a>{" "}
              (или свалете CC0 <code>.glb</code> от{" "}
              <a
                href="https://sketchfab.com/features/free-3d-models"
                target="_blank"
                rel="noreferrer"
                className="text-amber-400 underline hover:text-amber-300"
              >
                Sketchfab Free
              </a>
              ), изберете слот и го качете тук — Blender 4.2 ще го анимира автоматично в историите за <strong>$0</strong>!
            </p>
          </div>
          <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-400/30 self-start sm:self-center">
            $0 • Без API ключ
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 items-center">
          <select
            value={uploadPresetId}
            onChange={(e) => setUploadPresetId(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
          >
            {MESHY_ISLAMIC_STORY_ASSETS.map((p) => (
              <option key={p.id} value={p.id}>
                {cachedGlbIds.includes(p.id) ? "✅ " : ""}Слот: {p.labelBg}
              </option>
            ))}
            <option value="">✨ Персонален 3D актив (по име на файл)</option>
          </select>

          <Input
            placeholder="Име в библиотеката (по избор)"
            value={uploadLabel}
            onChange={(e) => setUploadLabel(e.target.value)}
          />

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".glb"
              className="hidden"
              onChange={handleGlbFileSelected}
            />
            <Button
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold"
              disabled={uploadingGlb}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadingGlb ? (
                <Loader2 className="size-4 mr-2 animate-spin" />
              ) : (
                <Upload className="size-4 mr-2" />
              )}
              Избери и качи .GLB файл ($0)
            </Button>
          </div>
        </div>
      </div>

      {/* FREE POLY HAVEN CC0 LIBRARY TABS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Globe className="size-5 text-emerald-400" /> Безплатна Poly Haven CC0 3D Библиотека ($0)
            </h2>
            <p className="text-xs text-muted-foreground">
              Автоматично се изтеглят при първия Blender рендер или с 1 клик тук. Кеш:{" "}
              <code>{phCacheDir || "~/.islamicreels_jobs/polyhaven_cc0_cache"}</code>
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={activeTab === "models" ? "default" : "outline"}
              onClick={() => setActiveTab("models")}
            >
              <Box className="size-3.5 mr-1.5" /> 3D Модели ({POLYHAVEN_CURATED_MODELS.length})
            </Button>
            <Button
              size="sm"
              variant={activeTab === "textures" ? "default" : "outline"}
              onClick={() => setActiveTab("textures")}
            >
              <ImageIcon className="size-3.5 mr-1.5" /> 2K PBR Текстури ({POLYHAVEN_CURATED_TEXTURES.length})
            </Button>
            <Button
              size="sm"
              variant={activeTab === "hdris" ? "default" : "outline"}
              onClick={() => setActiveTab("hdris")}
            >
              <Sun className="size-3.5 mr-1.5" /> 360° HDRI Небета ({POLYHAVEN_CURATED_HDRIS.length})
            </Button>
            <Button
              size="sm"
              variant={activeTab === "search" ? "default" : "outline"}
              onClick={() => {
                setActiveTab("search");
                if (searchResults.length === 0) handleSearchPolyHaven("models");
              }}
            >
              <Search className="size-3.5 mr-1.5" /> Търси в целия каталог (CC0)
            </Button>
          </div>
        </div>

        {activeTab === "models" && renderCuratedGrid(POLYHAVEN_CURATED_MODELS)}
        {activeTab === "textures" && renderCuratedGrid(POLYHAVEN_CURATED_TEXTURES)}
        {activeTab === "hdris" && renderCuratedGrid(POLYHAVEN_CURATED_HDRIS)}

        {activeTab === "search" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row gap-2.5">
              <select
                value={searchType}
                onChange={(e) => {
                  const next = e.target.value as PolyHavenAssetType;
                  setSearchType(next);
                  handleSearchPolyHaven(next);
                }}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="models">3D Модели (.gltf)</option>
                <option value="textures">2K PBR Текстури</option>
                <option value="hdris">360° HDRI Небета</option>
              </select>
              <Input
                placeholder="Търси Халал активи на английски (напр. lantern, desert, marble, rock, tree, book, night)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchPolyHaven()}
              />
              <Button onClick={() => handleSearchPolyHaven()} disabled={searchingPh}>
                {searchingPh ? <Loader2 className="size-4 mr-1.5 animate-spin" /> : <Search className="size-4 mr-1.5" />}
                Търси
              </Button>
            </div>

            {searchResults.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {searchResults.map((res) => {
                  const cached = Boolean(isPhCached(res.id, res.type)) || res.cached;
                  const busy = downloadingPhKey === `${res.type}:${res.id}`;
                  return (
                    <div
                      key={`${res.type}:${res.id}`}
                      className={`rounded-xl border overflow-hidden flex flex-col justify-between ${
                        cached ? "border-emerald-500/45 bg-emerald-950/15" : "border-border bg-card"
                      }`}
                    >
                      <div>
                        <div className="relative h-28 bg-slate-950">
                          <img
                            src={res.thumbnailUrl}
                            alt={res.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                          {cached && (
                            <Badge className="absolute top-2 right-2 bg-emerald-500 text-slate-950 text-[10px]">
                              Готов
                            </Badge>
                          )}
                        </div>
                        <div className="p-3">
                          <div className="font-semibold text-xs truncate">{res.name}</div>
                          <div className="text-[11px] text-muted-foreground truncate">
                            {res.categories.slice(0, 3).join(" • ")}
                          </div>
                        </div>
                      </div>
                      <div className="px-3 pb-3">
                        <Button
                          size="sm"
                          variant={cached ? "outline" : "default"}
                          className="w-full h-8 text-xs"
                          disabled={busy}
                          onClick={() =>
                            handleDownloadPolyHavenOne({
                              id: res.id,
                              type: res.type,
                              label: res.name,
                            })
                          }
                        >
                          {busy ? (
                            <Loader2 className="size-3.5 mr-1 animate-spin" />
                          ) : (
                            <Download className="size-3.5 mr-1" />
                          )}
                          {cached ? "Презареди" : "Изтегли ($0)"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cached / Uploaded GLB Library */}
      {assets.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold">Качени и Кеширани .GLB 3D Модели ({assets.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {assets.map((rec) => (
              <div key={rec.id} className="rounded-xl border border-border bg-card p-4 flex items-center gap-3">
                {rec.thumbnailUrl ? (
                  <img
                    src={rec.thumbnailUrl}
                    alt={rec.label}
                    className="size-14 rounded-lg object-cover border border-white/10 shrink-0"
                  />
                ) : (
                  <div className="size-14 rounded-lg bg-slate-900 border border-white/10 grid place-items-center shrink-0">
                    <Box className="size-6 text-amber-400" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm truncate">{rec.label}</span>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {rec.stage} {rec.progress}%
                    </Badge>
                  </div>
                  {rec.error ? (
                    <div className="text-xs text-red-400 truncate mt-0.5">{rec.error}</div>
                  ) : rec.glbSizeBytes ? (
                    <div className="text-xs text-emerald-400 mt-0.5">
                      Кеширан GLB ({formatBytes(rec.glbSizeBytes)}) — активен в Blender 4.2 Cycles
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground mt-0.5">Обработва се...</div>
                  )}
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDeleteAsset(rec.id)}>
                  <Trash2 className="size-4 text-slate-400 hover:text-red-400" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 12 True Animated Blender 4.2 Cycles Story Scenes Overview */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Film className="size-5 text-amber-400" /> 12 Реални Анимирани Blender 4.2 Cycles 3D Истории ($0)
        </h2>
        <p className="text-xs text-muted-foreground">
          Всяка сцена автоматично комбинира <strong>Poly Haven CC0 360° HDRI небе</strong>,{" "}
          <strong>2K фотосканирани PBR текстури</strong> и <strong>импортирани 3D модели</strong> с истински
          анимирани камери и 3D физика.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ALL_BLENDER_3D_STORY_SCENES.map((id) => {
            const info = STORY_SCENE_LABELS[id];
            return (
              <div key={id} className="rounded-xl border border-border/70 bg-card/60 p-3.5 space-y-1">
                <div className="text-sm font-semibold text-amber-200">{info.title}</div>
                <p className="text-xs text-muted-foreground">{info.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* OPTIONAL COLLAPSIBLE: Meshy Pro Paid API (Not Required!) */}
      <details className="rounded-2xl border border-border/70 bg-card/50 p-5 group">
        <summary className="cursor-pointer list-none flex items-center justify-between gap-2 font-semibold text-sm text-muted-foreground hover:text-foreground">
          <span className="flex items-center gap-2">
            <KeyRound className="size-4 text-slate-400" /> По избор: Meshy Pro API (само ако имате платен Meshy API ключ — НЕ е нужен!)
          </span>
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
        </summary>

        <div className="mt-4 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <KeyRound className="size-4 text-amber-400" /> Meshy Pro API Key
              </h3>
              <p className="text-xs text-muted-foreground">
                Meshy API изисква платен план. Ако не желаете да плащате, използвайте безплатния Poly Haven CC0 пакет
                или качете <code>.glb</code> файл по-горе.
              </p>
              <div className="flex gap-2">
                <Input
                  type="password"
                  placeholder="msy_xxxxxxxxxxxxxxxxxxxxxxxx"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                />
                <Button onClick={handleSaveApiKey} disabled={savingKey || !apiKeyInput.trim()}>
                  {savingKey ? <Loader2 className="size-4 animate-spin" /> : "Запази"}
                </Button>
                {config?.source === "saved" && (
                  <Button variant="ghost" onClick={handleClearApiKey} disabled={savingKey}>
                    Изчисти
                  </Button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 space-y-2.5">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Wand2 className="size-4 text-amber-400" /> Персонален 3D Модел през Meshy Pro API
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input
                  placeholder="Име (напр. Древен мост)"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                />
                <Input
                  placeholder="PBR текстура (опционално)"
                  value={customTexture}
                  onChange={(e) => setCustomTexture(e.target.value)}
                />
              </div>
              <Textarea
                rows={2}
                placeholder="Опишете 3D обекта..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
              />
              <Button
                onClick={handleGenerateCustom}
                disabled={submittingId === "custom" || !customPrompt.trim() || !config?.configured}
                className="w-full"
              >
                {submittingId === "custom" ? (
                  <Loader2 className="size-4 mr-2 animate-spin" />
                ) : (
                  <Sparkles className="size-4 mr-2" />
                )}
                Генерирай през Meshy Pro API
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {MESHY_ISLAMIC_STORY_ASSETS.map((preset) => {
              const isCached = cachedGlbIds.includes(preset.id);
              const activeRec = assets.find((a) => a.presetId === preset.id || a.id === preset.id);
              const isBusy =
                submittingId === preset.id ||
                activeRec?.stage === "preview" ||
                activeRec?.stage === "refine" ||
                activeRec?.stage === "downloading";

              return (
                <div
                  key={preset.id}
                  className="rounded-xl border border-border bg-card p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs">{preset.labelBg}</span>
                      {isCached && (
                        <Badge className="bg-emerald-500/20 text-emerald-300 text-[10px]">GLB Готов</Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">{preset.storyUsageBg}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isBusy || !config?.configured}
                    onClick={() => handleGeneratePreset(preset.id)}
                  >
                    {isBusy ? <Loader2 className="size-3.5 mr-1 animate-spin" /> : <Sparkles className="size-3.5 mr-1" />}
                    {isCached ? "Обнови през Meshy API" : "Meshy API"}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </details>
    </div>
  );
}
