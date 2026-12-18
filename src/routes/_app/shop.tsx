import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  STUDIO_QUERY_KEYS,
  useShopAutoReplyConfigQuery,
} from "@/hooks/use-studio-queries";
import {
  HALAL_PRODUCT_PRESETS,
  generateHalalProductScriptFn,
  uploadAndRenderHalalProductVideoFn,
  type HalalProductCategoryId,
} from "@/lib/halal-product-studio.functions";
import {
  saveShopAutoReplyConfigFn,
  runShopAutoReplySweepFn,
  type ShopAutoReplyConfig,
  type ShopAutoReplyLogEntry,
} from "@/lib/tiktok-shop-auto-reply.functions";
import { generateViralABHookVariants } from "@/lib/viral-strategy";
import { evaluateViralHalalScorecard } from "@/lib/viral-halal-scorecard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  ShoppingBag,
  Sparkles,
  Upload,
  Film,
  MessageSquareText,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Loader2,
  Send,
  SearchCheck,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

export const Route = createFileRoute("/_app/shop")({
  head: () => ({ meta: [{ title: "Халал Магазин Студио — Nur Studio" }] }),
  component: HalalShopStudioPage,
});

function HalalShopStudioPage() {
  // Tab 1: Halal Product Video Studio
  const [categoryId, setCategoryId] = useState<HalalProductCategoryId>("musk_attar");
  const activePreset =
    HALAL_PRODUCT_PRESETS.find((p) => p.id === categoryId) || HALAL_PRODUCT_PRESETS[0];
  const [productName, setProductName] = useState(activePreset.defaultProductName);
  const [priceBgn, setPriceBgn] = useState(activePreset.defaultPriceBgn);
  const [keyBenefit, setKeyBenefit] = useState(activePreset.defaultKeyBenefit);
  const [videoTitle, setVideoTitle] = useState(activePreset.defaultProductName);
  const [scriptText, setScriptText] = useState("");
  const [caption, setCaption] = useState("");
  const [pinnedComment, setPinnedComment] = useState("");
  const [clipFileName, setClipFileName] = useState("");
  const [uploadedClipId, setUploadedClipId] = useState<string | null>(null);
  const [uploadProgressPct, setUploadProgressPct] = useState<number | null>(null);
  const [uploadingClip, setUploadingClip] = useState(false);
  const [generatingScript, setGeneratingScript] = useState(false);
  const [renderingVideo, setRenderingVideo] = useState(false);
  const [lastQueuedJobId, setLastQueuedJobId] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { data: queriedAutoCfg } = useShopAutoReplyConfigQuery();

  // Tab 2: TikTok Buyer-Comment Auto-Reply
  const [autoCfg, setAutoCfg] = useState<ShopAutoReplyConfig | null>(null);
  const [autoCfgDirty, setAutoCfgDirty] = useState(false);
  const [keywordDrafts, setKeywordDrafts] = useState<Record<string, string>>({});
  const [savingAuto, setSavingAuto] = useState(false);
  const [sweeping, setSweeping] = useState(false);
  const [sweepPreview, setSweepPreview] = useState<{
    note: string;
    matches: ShopAutoReplyLogEntry[];
  } | null>(null);

  useEffect(() => {
    if (queriedAutoCfg && !savingAuto && !autoCfgDirty) {
      setAutoCfg(queriedAutoCfg);
      const nextDrafts: Record<string, string> = {};
      for (const r of queriedAutoCfg.rules || []) {
        nextDrafts[r.id] = r.keywords.join(", ");
      }
      setKeywordDrafts(nextDrafts);
    }
  }, [queriedAutoCfg, savingAuto, autoCfgDirty]);

  const handleSelectCategory = (id: HalalProductCategoryId) => {
    setCategoryId(id);
    const p = HALAL_PRODUCT_PRESETS.find((x) => x.id === id) || HALAL_PRODUCT_PRESETS[0];
    setProductName(p.defaultProductName);
    setPriceBgn(p.defaultPriceBgn);
    setKeyBenefit(p.defaultKeyBenefit);
    setVideoTitle(p.defaultProductName);
  };

  const handleGenerateScript = async () => {
    setGeneratingScript(true);
    try {
      const res = await generateHalalProductScriptFn({
        data: {
          categoryId,
          productName,
          priceBgn,
          keyBenefit,
          storeName: autoCfg?.storeName || "",
        },
      });
      setVideoTitle(res.title);
      setScriptText(res.scriptText);
      setCaption(res.caption);
      setPinnedComment(res.pinnedComment);
      toast.success(`Готов 100% Халал сценарий (~${res.estimatedSec} сек., ${res.wordCount} думи)!`);
    } catch (err: any) {
      toast.error(err?.message || "Грешка при генериране на сценария.");
    } finally {
      setGeneratingScript(false);
    }
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toast.error("Клипът е над 50 MB. Изрежи го до 15–25 сек. за максимална скорост.");
      return;
    }
    setClipFileName(file.name);
    setUploadedClipId(null);
    setUploadingClip(true);
    setUploadProgressPct(1);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/studio/upload-clip?filename=${encodeURIComponent(file.name)}`, true);
    xhr.setRequestHeader("Content-Type", file.type || "video/mp4");

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        const pct = Math.min(99, Math.max(1, Math.round((ev.loaded / ev.total) * 100)));
        setUploadProgressPct(pct);
      }
    };

    xhr.onload = () => {
      setUploadingClip(false);
      try {
        const res = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300 && res?.ok && res?.clipId) {
          setUploadedClipId(String(res.clipId));
          setUploadProgressPct(100);
          toast.success(
            `Зареден клип без RAM пик: ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB)`,
          );
        } else {
          setUploadProgressPct(null);
          toast.error(res?.error || "Неуспешно качване на видео клипа.");
        }
      } catch {
        setUploadProgressPct(null);
        toast.error("Грешка при обработка на качения клип.");
      }
    };

    xhr.onerror = () => {
      setUploadingClip(false);
      setUploadProgressPct(null);
      toast.error("Мрежова грешка при качване на клипа.");
    };

    xhr.send(file);
  };

  const productTypeForHooks: "perfume" | "rug" =
    categoryId === "orthopedic_rug" || /килим|сеждаде/i.test(productName) ? "rug" : "perfume";

  const abHookVariants = useMemo(
    () =>
      generateViralABHookVariants({
        mode: "commercial_ad",
        topicOrProductBg: productName,
        productType: productTypeForHooks,
      }),
    [productName, productTypeForHooks],
  );

  const liveScorecard = useMemo(() => {
    const trimmed = scriptText.trim();
    if (!trimmed) return null;
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    const estDuration = Math.max(12, Number((words / 2.25).toFixed(1)));
    const beatCount = Math.max(4, Math.round(estDuration / 3.2));
    const beatDur = estDuration / beatCount;
    const beats = Array.from({ length: beatCount }, (_, i) => ({
      startSec: Number((i * beatDur).toFixed(2)),
      endSec: Number(((i + 1) * beatDur).toFixed(2)),
    }));
    return evaluateViralHalalScorecard({
      mode: "commercial_ad",
      durationSec: estDuration,
      width: 1080,
      height: 1920,
      scriptTextBg: trimmed,
      captionTextBg: caption,
      pinnedCommentBg: pinnedComment,
      beats,
      firstWordStartSec: 0.05,
      hookEarlyMad: 0.9,
      foleyEventsCount: 8,
      zeroMusicVerified: true,
      maleVoiceOnlyVerified: true,
      has3DHumanActor: false,
      salafiReport: { certifiedHalal: true, finalHaramCount: 0 },
      topTitleY: 270,
      captionBottomY: 1460,
      rightMostInteractiveX: 940,
    });
  }, [scriptText, caption, pinnedComment]);

  const handleApplyHookVariant = (hookLineBg: string, loopTailBg: string) => {
    const trimmed = scriptText.trim();
    if (!trimmed) {
      setScriptText(`${hookLineBg} ${loopTailBg}`);
      toast.success("Приложена е 0–2.5s кука + Seamless Loop мост!");
      return;
    }
    const sentences = trimmed.split(/(?<=[.!?])\s+/).filter(Boolean);
    const body = sentences.length > 1 ? sentences.slice(1).join(" ") : trimmed;
    setScriptText(`${hookLineBg} ${body}`);
    toast.success("Първата кука (0–2.5s) е сменена успешно!");
  };

  const handleRenderProductVideo = async () => {
    if (!scriptText.trim()) {
      toast.error("Първо генерирай или напиши сценарий за озвучаване.");
      return;
    }
    if (liveScorecard && !liveScorecard.halalGatePassed) {
      toast.error(liveScorecard.blockersBg[0] || "Сценарият е блокиран от Салафи Халал одитора.");
      return;
    }
    if (uploadingClip) {
      toast.info("Изчакайте качването на клипа да завърши до 100%.");
      return;
    }
    setRenderingVideo(true);
    try {
      const res = await uploadAndRenderHalalProductVideoFn({
        data: {
          title: videoTitle || productName,
          scriptText,
          caption,
          pinnedComment,
          uploadedClipId: uploadedClipId || undefined,
          fileName: clipFileName || undefined,
        },
      });
      setLastQueuedJobId(res.jobId);
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
      toast.success("Продуктовото видео (1080p 60fps + TTS + Субтитри) е изпратено в Изтегляния!");
    } catch (err: any) {
      toast.error(err?.message || "Грешка при стартиране на рендера.");
    } finally {
      setRenderingVideo(false);
    }
  };

  const handleSaveAutoReply = async (nextPatch?: Partial<ShopAutoReplyConfig>) => {
    if (!autoCfg) return;
    setSavingAuto(true);
    try {
      const mergedRules = autoCfg.rules.map((r) => {
        const draft = keywordDrafts[r.id];
        if (typeof draft === "string") {
          return {
            ...r,
            keywords: draft
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          };
        }
        return r;
      });
      const saved = await saveShopAutoReplyConfigFn({
        data: { ...autoCfg, rules: mergedRules, ...(nextPatch || {}) },
      });
      setAutoCfg(saved);
      const savedDrafts: Record<string, string> = {};
      for (const r of saved.rules || []) {
        savedDrafts[r.id] = r.keywords.join(", ");
      }
      setKeywordDrafts(savedDrafts);
      setAutoCfgDirty(false);
      queryClient.setQueryData(STUDIO_QUERY_KEYS.shopAutoReplyConfig, saved);
      toast.success("Настройките за авто-отговор на купувачи са запазени!");
    } catch (err: any) {
      toast.error(err?.message || "Грешка при запис.");
    } finally {
      setSavingAuto(false);
    }
  };

  const handleRunSweep = async (dryRun: boolean) => {
    setSweeping(true);
    try {
      const res = await runShopAutoReplySweepFn({ data: { dryRun } });
      setSweepPreview({ note: res.note, matches: res.matches });
      if (!dryRun) {
        await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.shopAutoReplyConfig });
      }
      toast.success(res.note);
    } catch (err: any) {
      toast.error(err?.message || "Грешка при сканиране на коментарите.");
    } finally {
      setSweeping(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-amber-300">
            <ShoppingBag className="size-6 text-amber-400" />
            Халал Магазин Студио (TikTok Sales Engine)
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            80% Дауа (Автопилот) + 20% Салафи Халал продуктови видеа + Автоматичен отговор на купувачи в коментарите.
          </p>
        </div>
        <Badge className="w-fit bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 gap-1.5 py-1 px-3">
          <ShieldCheck className="size-3.5" />
          100% Салафи Халал • 0% музика • 0% лица
        </Badge>
      </div>

      <Tabs defaultValue="product-video" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-zinc-900/90 border border-zinc-800">
          <TabsTrigger value="product-video" className="gap-1.5 text-xs sm:text-sm">
            <Film className="size-4 text-amber-400" />
            🎬 Halal Product Video (1080p60)
          </TabsTrigger>
          <TabsTrigger value="auto-reply" className="gap-1.5 text-xs sm:text-sm">
            <MessageSquareText className="size-4 text-emerald-400" />
            💬 Авто-Отговор „Цена / Линк“
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: HALAL PRODUCT VIDEO STUDIO */}
        <TabsContent value="product-video" className="space-y-4 mt-4">
          <Card className="p-4 sm:p-5 bg-zinc-950/90 border-zinc-800 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {HALAL_PRODUCT_PRESETS.map((p) => {
                const selected = p.id === categoryId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectCategory(p.id)}
                    className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                      selected
                        ? "border-amber-400/70 bg-amber-500/10 text-amber-100 shadow-sm"
                        : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="text-[11px] font-semibold text-amber-400">{p.badgeBg}</div>
                    <div className="text-xs font-bold mt-1 leading-snug">{p.labelBg}</div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200 leading-relaxed">
              <strong className="text-emerald-300">📱 Как да заснемеш 100% Халал клип с iPhone:</strong>{" "}
              {activePreset.filmingTipBg}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs">Име на продукта</Label>
                <Input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Напр. White Musk Tahara 12 ml"
                  className="bg-zinc-900 border-zinc-800"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Цена (лв.)</Label>
                <Input
                  value={priceBgn}
                  onChange={(e) => setPriceBgn(e.target.value)}
                  placeholder="29 лв."
                  className="bg-zinc-900 border-zinc-800"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Основна полза за клиента</Label>
              <Input
                value={keyBenefit}
                onChange={(e) => setKeyBenefit(e.target.value)}
                className="bg-zinc-900 border-zinc-800"
              />
            </div>

            <Button
              type="button"
              onClick={handleGenerateScript}
              disabled={generatingScript}
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold"
            >
              {generatingScript ? (
                <Loader2 className="size-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="size-4 mr-2" />
              )}
              Генерирай 100% Халал Сценарий (18–25 сек.)
            </Button>
          </Card>

          <Card className="p-4 sm:p-5 bg-zinc-950/90 border-zinc-800 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Текст за озвучаване (български студиен глас + Whisper субтитри)</Label>
              <Textarea
                rows={4}
                value={scriptText}
                onChange={(e) => setScriptText(e.target.value)}
                placeholder="Натисни „Генерирай 100% Халал Сценарий“ по-горе или напиши свой кратък текст (40–65 думи)..."
                className="bg-zinc-900 border-zinc-800 text-sm"
              />
            </div>

            {/* PRO A/B/C Viral Hook Multiplier (0–2.5s Scroll-Stop) */}
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Zap className="size-3.5" />
                  A/B/C Вайръл Куки (0–2.5s) — 100% Халал (0% религиозни думи)
                </span>
                <span className="text-[11px] text-zinc-400">Кликни, за да смениш началото</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {abHookVariants.map((hv) => (
                  <button
                    key={hv.id}
                    type="button"
                    onClick={() => handleApplyHookVariant(hv.hookLineBg, hv.seamlessLoopTailBg)}
                    className="text-left rounded-lg border border-zinc-800 bg-zinc-950/80 hover:border-amber-400/60 p-2.5 transition-all cursor-pointer space-y-1"
                  >
                    <div className="text-[11px] font-bold text-amber-400">{hv.labelBg}</div>
                    <div className="text-xs text-zinc-200 leading-snug">„{hv.hookLineBg}“</div>
                    <div className="text-[10px] text-zinc-400 leading-tight">{hv.visualInterruptCueBg}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Pre-Publish Viral & Salafi Halal Scorecard (0–100) */}
            {liveScorecard && (
              <div
                className={`rounded-xl border p-3 space-y-1.5 text-xs ${
                  liveScorecard.halalGatePassed
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                    : "border-rose-500/50 bg-rose-500/10 text-rose-100"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                  <span className="flex items-center gap-1.5">
                    {liveScorecard.halalGatePassed ? (
                      <ShieldCheck className="size-4 text-emerald-400" />
                    ) : (
                      <ShieldAlert className="size-4 text-rose-400" />
                    )}
                    {liveScorecard.summaryBg}
                  </span>
                  <Badge
                    className={
                      liveScorecard.halalGatePassed
                        ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                        : "bg-rose-500/25 text-rose-200 border-rose-400/50"
                    }
                  >
                    {liveScorecard.totalScore}/100 • {liveScorecard.grade}
                  </Badge>
                </div>
                {liveScorecard.blockersBg.length > 0 && (
                  <ul className="list-disc pl-4 space-y-0.5 text-rose-200">
                    {liveScorecard.blockersBg.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                )}
                {liveScorecard.halalGatePassed && liveScorecard.recommendationsBg.length > 0 && (
                  <ul className="list-disc pl-4 space-y-0.5 text-emerald-200/90 text-[11px]">
                    {liveScorecard.recommendationsBg.slice(0, 2).map((r, idx) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs">TikTok SEO Описание</Label>
                <Textarea
                  rows={4}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="bg-zinc-900 border-zinc-800 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Автоматичен Първи Коментар</Label>
                <Textarea
                  rows={4}
                  value={pinnedComment}
                  onChange={(e) => setPinnedComment(e.target.value)}
                  className="bg-zinc-900 border-zinc-800 text-xs"
                />
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/50 p-4 space-y-2">
              <Label className="text-xs flex items-center gap-1.5 text-amber-300">
                <Upload className="size-4" />
                Качи твоя 15–25s продуктов клип от телефона (.mp4 / .mov, до 50 MB — директен стрийминг)
              </Label>
              <Input
                type="file"
                accept="video/mp4,video/quicktime,video/webm,video/*"
                onChange={handleVideoFileChange}
                disabled={uploadingClip}
                className="bg-zinc-950 border-zinc-800 text-xs cursor-pointer"
              />
              {uploadingClip && uploadProgressPct !== null && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-amber-300 font-medium">
                    <span>Качване към сървъра...</span>
                    <span className="font-mono">{uploadProgressPct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-200"
                      style={{ width: `${uploadProgressPct}%` }}
                    />
                  </div>
                </div>
              )}
              {!uploadingClip && uploadedClipId && clipFileName ? (
                <p className="text-xs text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" /> Готов за рендер на сървъра: {clipFileName}
                </p>
              ) : !uploadingClip ? (
                <p className="text-[11px] text-zinc-400">
                  Ако не качиш клип, за проба ще се ползва тъмен Халал фон.
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                onClick={handleRenderProductVideo}
                disabled={renderingVideo || !scriptText.trim()}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold"
              >
                {renderingVideo ? (
                  <Loader2 className="size-4 mr-2 animate-spin" />
                ) : (
                  <Film className="size-4 mr-2" />
                )}
                Рендирай 1080p 60fps Видео (Глас + Субтитри)
              </Button>

              {lastQueuedJobId && (
                <Link
                  to="/downloads"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:underline"
                >
                  Виж прогреса в Изтегляния <ExternalLink className="size-3.5" />
                </Link>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* TAB 2: TIKTOK BUYER-COMMENT AUTO-REPLY */}
        <TabsContent value="auto-reply" className="space-y-4 mt-4">
          {autoCfg ? (
            <>
              <Card className="p-4 sm:p-5 bg-zinc-950/90 border-zinc-800 space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                  <div>
                    <div className="text-sm font-bold text-zinc-100">
                      24/7 Авто-Отговор на TikTok коментари („цена / линк / мускус / килимче“)
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Проверява последните 8 TikTok видеа на всеки 5 мин. и отговаря директно под коментара на купувача (никога не дублира отговор).
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold text-zinc-300">
                      {autoCfg.enabled ? "ВКЛЮЧЕН" : "ИЗКЛЮЧЕН"}
                    </span>
                    <Switch
                      checked={autoCfg.enabled}
                      onCheckedChange={(checked) => handleSaveAutoReply({ enabled: checked })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Име на магазина</Label>
                    <Input
                      value={autoCfg.storeName}
                      onChange={(e) => {
                        setAutoCfgDirty(true);
                        setAutoCfg({ ...autoCfg, storeName: e.target.value });
                      }}
                      placeholder="Напр. Nur Halal Boutique"
                      className="bg-zinc-900 border-zinc-800"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Уебсайт (за справка / Bio)</Label>
                    <Input
                      value={autoCfg.storeUrl}
                      onChange={(e) => {
                        setAutoCfgDirty(true);
                        setAutoCfg({ ...autoCfg, storeUrl: e.target.value });
                      }}
                      placeholder="https://твоятсайт.bg"
                      className="bg-zinc-900 border-zinc-800"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">TikTok профил</Label>
                    <Input
                      value={autoCfg.tiktokHandle}
                      onChange={(e) => {
                        setAutoCfgDirty(true);
                        setAutoCfg({ ...autoCfg, tiktokHandle: e.target.value });
                      }}
                      className="bg-zinc-900 border-zinc-800"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Правила по ключови думи ({autoCfg.rules.filter((r) => r.enabled).length} активни)
                  </div>
                  {autoCfg.rules.map((rule, idx) => (
                    <div
                      key={rule.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-zinc-100">{rule.labelBg}</span>
                        <Switch
                          checked={rule.enabled}
                          onCheckedChange={(checked) => {
                            setAutoCfgDirty(true);
                            const rules = autoCfg.rules.map((r, i) =>
                              i === idx ? { ...r, enabled: checked } : r,
                            );
                            setAutoCfg({ ...autoCfg, rules });
                          }}
                        />
                      </div>
                      <Input
                        value={keywordDrafts[rule.id] ?? rule.keywords.join(", ")}
                        onChange={(e) => {
                          const rawVal = e.target.value;
                          setAutoCfgDirty(true);
                          setKeywordDrafts((prev) => ({ ...prev, [rule.id]: rawVal }));
                          const kw = rawVal
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean);
                          const rules = autoCfg.rules.map((r, i) =>
                            i === idx ? { ...r, keywords: kw } : r,
                          );
                          setAutoCfg({ ...autoCfg, rules });
                        }}
                        className="bg-zinc-950 border-zinc-800 text-xs"
                        placeholder="ключови думи, разделени със запетая"
                      />
                      <Textarea
                        rows={2}
                        value={rule.replyTemplate}
                        onChange={(e) => {
                          setAutoCfgDirty(true);
                          const rules = autoCfg.rules.map((r, i) =>
                            i === idx ? { ...r, replyTemplate: e.target.value } : r,
                          );
                          setAutoCfg({ ...autoCfg, rules });
                        }}
                        className="bg-zinc-950 border-zinc-800 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <Button
                    type="button"
                    onClick={() => handleSaveAutoReply()}
                    disabled={savingAuto}
                    className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold"
                  >
                    {savingAuto && <Loader2 className="size-4 mr-2 animate-spin" />}
                    Запази настройките
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleRunSweep(true)}
                    disabled={sweeping}
                    className="border-zinc-700"
                  >
                    {sweeping ? (
                      <Loader2 className="size-4 mr-1.5 animate-spin" />
                    ) : (
                      <SearchCheck className="size-4 mr-1.5 text-sky-400" />
                    )}
                    Сух тест (Преглед без изпращане)
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleRunSweep(false)}
                    disabled={sweeping}
                    className="border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15"
                  >
                    <Send className="size-4 mr-1.5" />
                    Сканирай и отговори сега
                  </Button>
                </div>

                {sweepPreview && (
                  <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 space-y-2 text-xs">
                    <div className="font-semibold text-sky-200">{sweepPreview.note}</div>
                    {sweepPreview.matches.map((m) => (
                      <div
                        key={m.commentId}
                        className="rounded-lg bg-zinc-950/80 border border-zinc-800 p-2 space-y-1"
                      >
                        <div className="text-zinc-300">
                          <strong>@{m.author}:</strong> „{m.commentText}“
                        </div>
                        <div className="text-emerald-300">↳ {m.replySent}</div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {autoCfg.recentLogs.length > 0 && (
                <Card className="p-4 bg-zinc-950/90 border-zinc-800 space-y-2">
                  <div className="text-xs font-bold text-zinc-300">
                    Последни изпратени отговори (общо: {autoCfg.totalRepliesSent})
                  </div>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto">
                    {autoCfg.recentLogs.slice(0, 10).map((log) => (
                      <div
                        key={`${log.commentId}_${log.timestamp}`}
                        className="text-xs rounded-lg bg-zinc-900/70 p-2 border border-zinc-800"
                      >
                        <span className="text-amber-300 font-semibold">@{log.author}</span>:{" "}
                        <span className="text-zinc-300">{log.commentText}</span>
                        <div className="text-emerald-400 mt-0.5">↳ {log.replySent}</div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          ) : (
            <Card className="p-6 text-center text-xs text-zinc-400 bg-zinc-950 border-zinc-800">
              Зареждане на настройките...
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
