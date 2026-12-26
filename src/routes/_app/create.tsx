import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { STUDIO_QUERY_KEYS } from "@/hooks/use-studio-queries";
import { fetchAyah, type AyahData } from "@/lib/quran.functions";
import { fetchHadith, listHadiths, type HadithData } from "@/lib/hadith.functions";
import {
  fetchSunnahHadith,
  randomSahihHadith,
  type SunnahCollection,
} from "@/lib/sunnah.functions";
import { translateToBulgarian } from "@/lib/translate.functions";
import { suggestBackgrounds, generateBackground } from "@/lib/backgrounds.functions";
import {
  searchPexelsPhotos,
  searchPexelsVideos,
  fetchMultiSceneBRoll,
  segmentScriptIntoSemanticScenes,
  type SemanticBRollSegment,
} from "@/lib/pexels.functions";
import { suggestViral } from "@/lib/suggestions.functions";
import {
  createSameOriginDownloadUrl,
  createSameOriginMediaUrl,
  cleanMediaMimeType,
  isIOSMediaDevice,
  sanitizeFilename,
  saveMediaBlob,
  saveMediaFromUrl,
} from "@/lib/download-media";
import { renderPhoto, blobToBase64, type RenderOptions } from "@/lib/render-photo";
import { renderVideo } from "@/lib/render-video";
import { enqueueDownload } from "@/lib/downloads-queue";
import { synthesizeHadithNarration } from "@/lib/tts.functions";
import { runServerRender, startServerRenderJob, balanceWordsIntoTwoLines, wrapTextToSafeWidth } from "@/lib/render.functions";
import {
  addGenerationHistoryEntry,
  checkScriptureCooldown,
  type CooldownCheckResult,
} from "@/lib/generation-history.functions";
import { formatViralSocialCaption } from "@/lib/caption.functions";
import { generateViralThumbnail } from "@/lib/thumbnail.functions";
import { alignAudioTimestamps } from "@/lib/audio-align.functions";
import { verifyAndCorrectSubtitleSync } from "@/lib/subtitle-sync.functions";
import { generateViralABHookVariants } from "@/lib/viral-strategy";
import { evaluateViralHalalScorecard } from "@/lib/viral-halal-scorecard";
import { SafeZoneOverlayGuide } from "@/components/SafeZoneOverlayGuide";
import {
  GoogleFlowWorkflowPanel,
  type GoogleFlowWorkflowState,
} from "@/components/GoogleFlowWorkflowPanel";
import { KidsCinemaStoryboardPanel } from "@/components/KidsCinemaStoryboardPanel";
import {
  DEFAULT_KIDS_CINEMA_SELECTION,
  type KidsCinemaSelection,
} from "@/components/kids-cinema-selection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { copyToClipboardFallback } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Loader2,
  Sparkles,
  Image as ImageIcon,
  Wand2,
  Upload,
  Download,
  Flame,
  BookOpen,
  ScrollText,
  Film,
  Mic,
  Copy,
  Shield,
  RotateCcw,
  Volume2,
  History,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Clapperboard,
  ExternalLink,
} from "lucide-react";

type BgSuggestion = { label: string; prompt: string };
type ViralItem = { kind: string; ref: string; title_bg: string; reason_bg: string; score: number };
type Content = {
  source_type: "ayah" | "hadith";
  source_ref: string;
  arabic: string;
  english: string;
  bulgarian?: string;
  audioUrl?: string;
  wordSegments?: { start: number; end: number }[];
  ayahBounds?: { ayah: number; start: number; end: number; arabic: string; english: string }[];
  arabicWordCount?: number;
};

export const Route = createFileRoute("/_app/create")({
  validateSearch: (search: Record<string, unknown>): { flow?: string } => ({
    flow: typeof search.flow === "string" ? search.flow : undefined,
  }),
  head: () => ({ meta: [{ title: "Създай — Nur Studio" }] }),
  component: CreatePage,
});

function CreatePage() {
  const { flow: flowSearchParam } = Route.useSearch();
  const openGoogleFlowByDefault = flowSearchParam === "1" || flowSearchParam === "true";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const runFetchAyah = useServerFn(fetchAyah);
  const runFetchHadith = useServerFn(fetchHadith);
  const runListHadiths = useServerFn(listHadiths);
  const runFetchSunnah = useServerFn(fetchSunnahHadith);
  const runRandomSahih = useServerFn(randomSahihHadith);
  const runTranslate = useServerFn(translateToBulgarian);
  const runSuggest = useServerFn(suggestBackgrounds);
  const runGenerate = useServerFn(generateBackground);
  const runPexels = useServerFn(searchPexelsPhotos);
  const runPexelsVideos = useServerFn(searchPexelsVideos);
  const runSuggestViral = useServerFn(suggestViral);
  const runNarrate = useServerFn(synthesizeHadithNarration);
  const runFetchMultiScene = useServerFn(fetchMultiSceneBRoll);
  const runCheckCooldown = useServerFn(checkScriptureCooldown);
  const runAlignTimestamps = useServerFn(alignAudioTimestamps);

  // sources
  const [tab, setTab] = useState<"ayah" | "hadith" | "viral">("ayah");
  const [surah, setSurah] = useState<number | "">("");
  const [ayah, setAyah] = useState<number | "">("");
  const [ayahEnd, setAyahEnd] = useState<number | "">("");
  const [hadithNum, setHadithNum] = useState<number | "">("");
  const [hadithList, setHadithList] = useState<HadithData[]>([]);
  const [hadithSource, setHadithSource] = useState<"nawawi40" | SunnahCollection>("bukhari");
  const [sunnahNum, setSunnahNum] = useState<number | "">("");
  const [theme, setTheme] = useState("надежда и спокойствие в трудни моменти");
  const [viral, setViral] = useState<ViralItem[]>([]);
  const [suggestingViral, setSuggestingViral] = useState(false);
  const [cooldownWarning, setCooldownWarning] = useState<CooldownCheckResult | null>(null);

  const verifyCooldown = async (params: {
    type?: string;
    surah?: number;
    ayah?: number;
    ayahEnd?: number;
    collection?: string;
    number?: number | string;
    title?: string;
    reference?: string;
  }) => {
    try {
      const res = await runCheckCooldown({ data: params });
      if (res?.isBlocked) {
        setCooldownWarning(res);
      } else {
        setCooldownWarning(null);
      }
    } catch {
      setCooldownWarning(null);
    }
  };

  // current content
  const [content, setContent] = useState<Content | null>(null);
  const [bulgarian, setBulgarian] = useState("");
  const [topic, setTopic] = useState("");
  const [kidsCinema, setKidsCinema] = useState<KidsCinemaSelection>(
    DEFAULT_KIDS_CINEMA_SELECTION,
  );
  const kidsCinemaRef = useRef<KidsCinemaSelection>(kidsCinema);
  kidsCinemaRef.current = kidsCinema;
  const handleKidsCinemaChange = (next: KidsCinemaSelection) => {
    kidsCinemaRef.current = next;
    setKidsCinema(next);
  };

  const [googleFlowState, setGoogleFlowState] = useState<GoogleFlowWorkflowState>({
    active: false,
    slots: [],
    payload: null,
  });
  const [googleFlowResetKey, setGoogleFlowResetKey] = useState<number>(0);
  const googleFlowStateRef = useRef<GoogleFlowWorkflowState>(googleFlowState);
  googleFlowStateRef.current = googleFlowState;
  const googleFlowOwnedBgRef = useRef<boolean>(false);
  const handleGoogleFlowChange = useCallback((next: GoogleFlowWorkflowState) => {
    const prev = googleFlowStateRef.current;
    googleFlowStateRef.current = next;
    setGoogleFlowState(next);
    if (next.active && next.payload) {
      const nextPrimary = next.payload.backgroundVideoUrl;
      const prevPrimary = prev.active ? prev.payload?.backgroundVideoUrl : null;
      const nextUrlsKey = next.payload.bRollUrls.join("|");
      const prevUrlsKey = prev.active && prev.payload ? prev.payload.bRollUrls.join("|") : "";
      if (nextPrimary !== prevPrimary || nextUrlsKey !== prevUrlsKey) {
        googleFlowOwnedBgRef.current = true;
        setBgVideoUrl(nextPrimary);
        setBgUrl(null);
        setMultiSceneUrls(next.payload.bRollUrls);
        setMultiSceneSegments(next.payload.bRollSegments);
        setBgPrompt(
          next.payload.singleFullClip
            ? "Google Flow клип (цяло видео)"
            : `Google Flow (${next.payload.uploadedCount} клипа / ${next.payload.totalScenes} сцени)`,
        );
        setFormat("video");
      }
    } else if (googleFlowOwnedBgRef.current) {
      // User paused or cleared Google Flow clips — clear Flow-owned background so standard render mode resumes cleanly
      googleFlowOwnedBgRef.current = false;
      setBgVideoUrl(null);
      setMultiSceneUrls([]);
      setMultiSceneSegments([]);
      setBgPrompt("");
    }
  }, []);

  const dawahAbHooks = useMemo(
    () =>
      generateViralABHookVariants({
        mode: "dawah",
        topicOrProductBg: topic || theme || content?.source_ref || "покоя на сърцето",
      }),
    [topic, theme, content?.source_ref],
  );

  const appliedDawahHookRef = useRef<string | null>(null);
  const renderedUrlRef = useRef<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);

  // background
  const [suggestions, setSuggestions] = useState<BgSuggestion[]>([]);
  const [suggesting, setSuggesting] = useState(false);
  const [generatingIdx, setGeneratingIdx] = useState<number | null>(null);
  const [bgUrl, setBgUrl] = useState<string | null>(null);
  const [bgPrompt, setBgPrompt] = useState<string>("");
  const [bgVideoUrl, setBgVideoUrl] = useState<string | null>(null);
  const [pexelsPhotos, setPexelsPhotos] = useState<
    { id: number; url: string; full: string; photographer: string }[]
  >([]);
  const [pexelsVideos, setPexelsVideos] = useState<
    { id: number; link: string; poster: string; photographer: string; duration: number }[]
  >([]);
  const [pexelsQuery, setPexelsQuery] = useState<string>("");
  const [pexelsTheme, setPexelsTheme] = useState<string>("");
  const [pexelsTried, setPexelsTried] = useState<string[]>([]);
  const [pexelsAvoid, setPexelsAvoid] = useState<string[]>([]);
  const [pexelsLoading, setPexelsLoading] = useState(false);
  const [pexelsVideosLoading, setPexelsVideosLoading] = useState(false);
  const [minPexelsDuration, setMinPexelsDuration] = useState<number>(30);

  // audio: custom upload
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);

  // caption style + output format
  const [captionStyle, setCaptionStyle] = useState<RenderOptions["style"]>("lower-third");
  const [tiktokTheme, setTiktokTheme] = useState<
    "hormozi" | "gold" | "emerald" | "neon" | "classic" | "fire" | "box"
  >("hormozi");
  const [pacingMode, setPacingMode] = useState<"punchy" | "ayah">("punchy");
  const [subtitlePosition, setSubtitlePosition] = useState<
    "tiktok" | "reels" | "shorts" | "center"
  >("center");
  const [showSafeZones, setShowSafeZones] = useState<boolean>(false);
  const [subtitleSlicingMode, setSubtitleSlicingMode] = useState<"phrase" | "single">("phrase");
  const [aligningSync, setAligningSync] = useState(false);
  const [showTimingEditor, setShowTimingEditor] = useState(false);
  const [format, setFormat] = useState<"photo" | "video">("video");
  const [videoQuality, setVideoQuality] = useState<"1080p" | "720p">("1080p");
  const [renderMode, setRenderMode] = useState<"client" | "server">("server");
  // Bulgarian male narration (hadiths)
  const [useBgNarration, setUseBgNarration] = useState(true);
  const [narrationUrl, setNarrationUrl] = useState<string | null>(null);
  const [narrationTimings, setNarrationTimings] = useState<
    { start: number; end: number; word?: string }[] | null
  >(null);
  const [narrating, setNarrating] = useState(false);
  const [multiSceneUrls, setMultiSceneUrls] = useState<string[]>([]);
  const [multiSceneSegments, setMultiSceneSegments] = useState<SemanticBRollSegment[]>([]);
  const [multiSceneLoading, setMultiSceneLoading] = useState(false);

  // render
  const [rendering, setRendering] = useState(false);
  const [renderedUrl, setRenderedUrl] = useState<string | null>(null);
  const [renderedBlob, setRenderedBlob] = useState<Blob | null>(null);
  const [renderedKind, setRenderedKind] = useState<"photo" | "video" | null>(null);
  const [renderedExt, setRenderedExt] = useState<"png" | "webm" | "mp4">("png");
  const [renderedMime, setRenderedMime] = useState<string>("image/png");
  const [generatingThumb, setGeneratingThumb] = useState(false);
  const [autoViralRunning, setAutoViralRunning] = useState(false);
  const [autoViralStep, setAutoViralStep] = useState<string>("");

  renderedUrlRef.current = renderedUrl;
  useEffect(() => {
    return () => {
      if (renderedUrlRef.current) {
        URL.revokeObjectURL(renderedUrlRef.current);
      }
    };
  }, []);

  const clearRendered = () => {
    setRenderedUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
    setRenderedBlob(null);
  };

  const dawahScorecard = useMemo(() => {
    const trimmed = bulgarian.trim();
    if (!trimmed) return null;
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    const timedEnd =
      narrationTimings && narrationTimings.length > 0
        ? Math.max(...narrationTimings.map((t) => Number(t.end) || 0))
        : 0;
    const estDuration = timedEnd > 0 ? Number(timedEnd.toFixed(1)) : Math.max(8, Number((words / 2.2).toFixed(1)));
    const firstWordStartSec =
      narrationTimings && narrationTimings.length > 0
        ? Math.max(0, Number(narrationTimings[0]?.start) || 0)
        : 0.12;
    const plannedBeats =
      kidsCinema.plan?.shots?.length
        ? (() => {
            const totalPlanWords = Math.max(1, kidsCinema.plan.totalWords || words);
            return kidsCinema.plan.shots.map((s) => ({
              startSec: Number(((Math.max(0, s.wordStart) / totalPlanWords) * estDuration).toFixed(2)),
              endSec: Number(((Math.min(totalPlanWords, s.wordEnd + 1) / totalPlanWords) * estDuration).toFixed(2)),
            }));
          })()
        : multiSceneSegments.length > 0
          ? multiSceneSegments.map((s) => ({ startSec: s.start, endSec: s.end }))
          : (() => {
              const beatCount = Math.max(3, Math.round(estDuration / 3.4));
              const beatDur = estDuration / beatCount;
              return Array.from({ length: beatCount }, (_, i) => ({
                startSec: Number((i * beatDur).toFixed(2)),
                endSec: Number(((i + 1) * beatDur).toFixed(2)),
              }));
            })();
    const width = videoQuality === "720p" ? 720 : 1080;
    const height = videoQuality === "720p" ? 1280 : 1920;
    const has3DHumanActor = kidsCinema.characterMode === "shaykh_3d_halal";
    return evaluateViralHalalScorecard({
      mode: "dawah",
      durationSec: estDuration,
      width,
      height,
      scriptTextBg: trimmed,
      pinnedCommentBg:
        "Напишете «Амин» и споделете с един близък човек за Садака Джария.",
      beats: plannedBeats,
      firstWordStartSec,
      hookEarlyMad: multiSceneUrls.length > 1 || kidsCinema.enabled ? 0.82 : 0.45,
      foleyEventsCount: Math.max(plannedBeats.length, multiSceneUrls.length),
      zeroMusicVerified: true,
      maleVoiceOnlyVerified: useBgNarration || !customAudioUrl,
      has3DHumanActor,
      topTitleY: subtitlePosition === "tiktok" ? 280 : 240,
      captionBottomY: subtitlePosition === "center" ? 1320 : 1450,
      rightMostInteractiveX: 930,
    });
  }, [
    bulgarian,
    narrationTimings,
    kidsCinema.plan,
    kidsCinema.characterMode,
    kidsCinema.enabled,
    multiSceneSegments,
    multiSceneUrls.length,
    videoQuality,
    useBgNarration,
    customAudioUrl,
    subtitlePosition,
  ]);

  const applyDawahHookVariant = (hookLineBg: string, loopTailBg: string) => {
    const trimmed = bulgarian.trim();
    if (!trimmed) {
      appliedDawahHookRef.current = hookLineBg;
      setBulgarian(`${hookLineBg}\n\n${loopTailBg}`);
      setNarrationUrl(null);
      setNarrationTimings(null);
      clearRendered();
      toast.success("Приложена е 0–2.5s Салафи Да'уа кука + Seamless Loop!");
      return;
    }
    // Strip any previously applied A/B/C hook so clicking variants replaces instead of stacking
    let baseBody = trimmed;
    const candidatePriorHooks = [
      appliedDawahHookRef.current,
      ...dawahAbHooks.map((h) => h.hookLineBg),
    ].filter((h): h is string => Boolean(h));
    for (const prior of candidatePriorHooks) {
      if (baseBody.startsWith(prior)) {
        baseBody = baseBody.slice(prior.length).trim();
        break;
      }
    }
    appliedDawahHookRef.current = hookLineBg;
    setBulgarian(baseBody ? `${hookLineBg} ${baseBody}` : hookLineBg);
    setNarrationUrl(null);
    setNarrationTimings(null);
    clearRendered();
    toast.success("Приложена е 0–2.5s кука в началото на Да'уа сценария!");
  };

  const fileRef = useRef<HTMLInputElement>(null);
  const customBgFileRef = useRef<HTMLInputElement>(null);
  const [uploadingMediaPct, setUploadingMediaPct] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const audioPreviewRef = useRef<HTMLAudioElement>(null);
  const [previewTime, setPreviewTime] = useState(0);
  const [pendingAutoGenerate, setPendingAutoGenerate] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("edit_proposal");
    if (saved) {
      localStorage.removeItem("edit_proposal");
      try {
        const proposal = JSON.parse(saved);
        console.log("Loaded proposal from storage:", proposal);
        if (proposal.source === "open-higgsfield-halal-studio") {
          const mediaUrl = String(proposal.higgsfieldMediaUrl || "").trim();
          const isVideoMedia =
            proposal.higgsfieldSurface === "video" ||
            /\.(mp4|mov|webm|m4v)(?:[?#]|$)/i.test(mediaUrl);
          const handoffTitle = String(proposal.title || proposal.themeBg || "Халал сцена").trim();
          if (handoffTitle) setTopic(handoffTitle);
          if (proposal.searchQuery) setPexelsQuery(String(proposal.searchQuery));
          setBgPrompt(String(proposal.higgsfieldHalalPrompt || proposal.themeBg || handoffTitle));
          if (mediaUrl) {
            if (isVideoMedia) {
              setBgVideoUrl(mediaUrl);
              setBgUrl(null);
              setFormat("video");
            } else {
              setBgUrl(mediaUrl);
              setBgVideoUrl(null);
            }
          }
          setContent({
            source_type: "ayah",
            arabic: "",
            english: String(proposal.themeBg || handoffTitle),
            source_ref: handoffTitle,
          });
          localStorage.removeItem("open_higgsfield_handoff");
          toast.success("Сцената от Open-Higgsfield е заредена в Reel Studio!");
          return;
        }
        if (proposal.tiktokTheme) setTiktokTheme(proposal.tiktokTheme);
        if (proposal.quality) {
          setVideoQuality(proposal.quality === "720p" ? "720p" : "1080p");
        }
        if (proposal.subtitlePosition) {
          const rawPos = String(proposal.subtitlePosition).toLowerCase();
          if (rawPos === "middle" || rawPos === "center" || rawPos === "centered") {
            setSubtitlePosition("center");
          } else if (rawPos === "reels" || rawPos === "shorts" || rawPos === "tiktok") {
            setSubtitlePosition(rawPos);
          } else {
            setSubtitlePosition("tiktok");
          }
        }
        if (proposal.searchQuery) setPexelsQuery(proposal.searchQuery);
        if (proposal.autoGenerate) setPendingAutoGenerate(true);

        let pType = proposal.type || "general";
        let surah = Number(proposal.surah);
        let ayah = Number(proposal.ayah);
        let count = Number(proposal.count) || 1;
        let collection = proposal.collection;
        let number = Number(proposal.number);

        // Fallback for missing surah/ayah using the title regex
        let cleanTitle = "";
        if (proposal.title) {
          const title = proposal.title;
          cleanTitle = title.replace(/\[.*?\]\s*/, "").trim();
          const colonMatch = title.match(/\b(\d{1,3})\s*[:.]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?\b/);
          if (colonMatch && (pType === "quran" || pType === "general" || pType === "explained_video")) {
            pType = "quran";
            surah = parseInt(colonMatch[1], 10);
            ayah = parseInt(colonMatch[2], 10);
            if (colonMatch[3]) {
              const end = parseInt(colonMatch[3], 10);
              if (end >= ayah && end - ayah < 7) count = end - ayah + 1;
            }
          } else if (title.includes("Сахих ал-Бухари") || title.toLowerCase().includes("bukhari")) {
            pType = "hadith";
            collection = "bukhari";
            const numMatch = title.match(/(?:#|№|No\.|No|номер|хадис|hadith)\s*(\d+)/i) || title.match(/#(\d+)/);
            if (numMatch) number = parseInt(numMatch[1], 10);
          } else if (title.includes("Сахих Муслим") || title.toLowerCase().includes("muslim")) {
            pType = "hadith";
            collection = "muslim";
            const numMatch = title.match(/(?:#|№|No\.|No|номер|хадис|hadith)\s*(\d+)/i) || title.match(/#(\d+)/);
            if (numMatch) number = parseInt(numMatch[1], 10);
          } else if (title.includes("Тирмизи") || title.toLowerCase().includes("tirmidhi")) {
            pType = "hadith";
            collection = "tirmidhi";
            const numMatch = title.match(/(?:#|№|No\.|No|номер|хадис|hadith)\s*(\d+)/i) || title.match(/#(\d+)/);
            if (numMatch) number = parseInt(numMatch[1], 10);
          } else if (/навауи|науауи|nawawi|40\s*(?:хадиса|hadith)/i.test(title)) {
            pType = "hadith";
            collection = "nawawi40";
            const numMatch = title.match(/(?:#|№|No\.|No|номер|хадис|hadith)\s*(\d+)/i) || title.match(/№\s*(\d+)|#\s*(\d+)/);
            if (numMatch) number = parseInt(numMatch[1] || numMatch[2], 10);
          }
        }

        const proposalTopic = cleanTitle || proposal.themeBg || "";
        if (proposalTopic) {
          setTopic(proposalTopic);
        }

        if (pType === "quran" && surah && ayah) {
          setTab("ayah");
          setSurah(surah);
          setAyah(ayah);
          const end = count > 1 ? ayah + count - 1 : undefined;
          if (end) setAyahEnd(end);
          setTimeout(() => {
            loadAyah(surah, ayah, end, cleanTitle);
          }, 100);
        } else if (pType === "hadith" && collection && number) {
          setTab("hadith");
          setHadithSource(collection as SunnahCollection);
          setSunnahNum(number);
          if (collection === "nawawi40") {
            setHadithNum(number);
          }
          setTimeout(() => {
            loadSunnah(collection as SunnahCollection, number, true, cleanTitle);
          }, 100);
        } else if (proposal.scriptWorkflow || proposal.summaryBg || proposal.bulgarianText) {
          const sw = proposal.scriptWorkflow;
          const composedBg = sw
            ? [sw.hookQuestion, sw.hookContext, sw.dalilIntro, sw.dalilText, sw.explanation, sw.actionStep]
                .filter(Boolean)
                .join(" ")
            : proposal.bulgarianText || proposal.summaryBg || "";
          setContent({
            source_type: "ayah",
            arabic: proposal.arabicText || "",
            english: composedBg,
            source_ref: cleanTitle || proposal.reference || "Ислямско напомняне",
          });
          setBulgarian(composedBg);
        } else {
          toast.error(`Непознат формат на предложението: липсват Сура/Аят или Хадис номер.`);
        }
      } catch (e) {
        console.error("Error parsing proposal", e);
      }
    }
  }, []);

  const reset = () => {
    setContent(null);
    setBulgarian("");
    setSuggestions([]);
    setBgUrl(null);
    setBgVideoUrl(null);
    setBgPrompt("");
    clearRendered();
    setCustomAudioUrl(null);
    setNarrationUrl(null);
    setNarrationTimings(null);
    setPexelsPhotos([]);
    setPexelsVideos([]);
    setPexelsTheme("");
    setPexelsTried([]);
    setPexelsAvoid([]);
    setCooldownWarning(null);
    setGoogleFlowState({ active: false, slots: [], payload: null });
    googleFlowStateRef.current = { active: false, slots: [], payload: null };
    googleFlowOwnedBgRef.current = false;
    setGoogleFlowResetKey((k) => k + 1);
    setMultiSceneUrls([]);
    setMultiSceneSegments([]);
    // New source text -> previous Kids-Cinema storyboard no longer matches (keep style prefs).
    setKidsCinema((k) => {
      const next = {
        ...k,
        storyboardId: undefined,
        plan: undefined,
        lockedPlates: [],
        activePresetId: undefined,
      };
      kidsCinemaRef.current = next;
      return next;
    });
  };

  /**
   * Visual mode for server render jobs. Prioritizes active Google Flow uploaded clips
   * (and manually uploaded studio media backgrounds) so they are never silently overridden by 2D templates.
   */
  const buildVisualModePayload = (opts?: { ignoreGoogleFlow?: boolean }) => {
    if (!opts?.ignoreGoogleFlow) {
      const gf = googleFlowStateRef.current;
      if (gf.active && gf.payload) {
        return { visualMode: "google_flow_clips" as const };
      }
      if (
        !googleFlowOwnedBgRef.current &&
        typeof bgVideoUrl === "string" &&
        bgVideoUrl.startsWith("/api/studio/media/")
      ) {
        return { visualMode: "google_flow_clips" as const };
      }
    }
    const kc = kidsCinemaRef.current;
    if (!kc.enabled) return { visualMode: "pexels_broll" as const };
    const plan =
      kc.plan && kc.plan.styleMode === kc.styleMode && kc.plan.characterMode === kc.characterMode
        ? kc.plan
        : undefined;
    const hasExplicitKidsPlates = Boolean(kc.storyboardId || kc.activePresetId || (plan && kc.lockedPlates?.length));
    return {
      visualMode: hasExplicitKidsPlates ? ("kids_cinema" as const) : ("sabr_stories_2d" as const),
      kidsCinemaStyle: kc.styleMode,
      kidsCinemaCharacters: kc.characterMode,
      ...(kc.storyboardId ? { kidsCinemaStoryboardId: kc.storyboardId } : {}),
      ...(kc.activePresetId ? { kidsCinemaPresetId: kc.activePresetId } : {}),
      ...(plan ? { kidsCinemaPlan: plan, kidsCinemaLockedPlates: kc.lockedPlates } : {}),
    };
  };

  const loadAyah = async (s: number, a: number, aEnd?: number, prependTheme?: string) => {
    setLoading(true);
    reset();
    verifyCooldown({ type: "ayah", surah: s, ayah: a, ayahEnd: aEnd });
    try {
      const d: AyahData = await runFetchAyah({ data: { surah: s, ayah: a, ayahEnd: aEnd } });
      const refStr =
        d.ayahEnd && d.ayahEnd > d.ayah
          ? `Сура ${d.surah} (${d.surahName}) • Аяти ${d.ayah}–${d.ayahEnd}`
          : `Сура ${d.surah} (${d.surahName}) • Аят ${d.ayah}`;
      const c: Content = {
        source_type: "ayah",
        source_ref: refStr,
        arabic: d.arabic,
        english: d.english,
        audioUrl: d.audioUrl,
        wordSegments: d.wordSegments,
        ayahBounds: d.ayahBounds,
        arabicWordCount: d.arabicWordCount,
      };
      setContent(c);
      setTranslating(true);
      const t = await runTranslate({
        data: { english: d.english, sourceRef: c.source_ref, ayahBounds: d.ayahBounds },
      });
      const stripped = t.bulgarian.replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.)\s*/g, "$1").trim();
      const finalBulgarian = prependTheme
        ? `${prependTheme} <break time="1.0s" />\n\n${stripped}`
        : stripped;
      setBulgarian(finalBulgarian);
      if (prependTheme) {
        setTopic(prependTheme);
      }
      if (t.ayahBounds) {
        c.ayahBounds = t.ayahBounds;
        setContent({ ...c, ayahBounds: t.ayahBounds });
      }
      toast.success(t.cached ? "От кеша" : "Преведено");
      return true;
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
      return false;
    } finally {
      setLoading(false);
      setTranslating(false);
    }
  };

  const loadHadith = async (n: number) => {
    setLoading(true);
    reset();
    verifyCooldown({ type: "hadith", number: n, title: `Хадис #${n}` });
    try {
      const h = await runFetchHadith({ data: { number: n } });
      const c: Content = {
        source_type: "hadith",
        source_ref: `${h.reference}`,
        arabic: h.arabic,
        english: h.english,
      };
      setContent(c);
      setTranslating(true);
      const t = await runTranslate({
        data: { arabic: h.arabic, english: h.english, sourceRef: h.reference },
      });
      const stripped = t.bulgarian.replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.)\s*/g, "$1").trim();
      setBulgarian(stripped);
      toast.success(t.cached ? "От кеша" : "Преведено");
      return true;
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
      return false;
    } finally {
      setLoading(false);
      setTranslating(false);
    }
  };

  const loadHadithIndex = async () => {
    if (hadithList.length) return;
    try {
      setHadithList(await runListHadiths());
    } catch {
      /* ignore */
    }
  };

  const loadSunnah = async (
    collection: SunnahCollection,
    number: number,
    requireSahih = true,
    prependTheme?: string,
  ) => {
    setLoading(true);
    reset();
    verifyCooldown({ type: "hadith", collection, number, title: `${collection} #${number}` });
    try {
      const h = await runFetchSunnah({ data: { collection, number, requireSahih } });
      const c: Content = {
        source_type: "hadith",
        source_ref: `${h.reference}`,
        arabic: h.arabic,
        english: h.english,
      };
      setContent(c);
      setTranslating(true);
      const t = await runTranslate({
        data: { arabic: h.arabic, english: h.english, sourceRef: h.reference },
      });
      const stripped = t.bulgarian.replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.)\s*/g, "$1").trim();
      const finalBulgarian = prependTheme
        ? `${prependTheme} <break time="1.0s" />\n\n${stripped}`
        : stripped;
      setBulgarian(finalBulgarian);
      if (prependTheme) {
        setTopic(prependTheme);
      }
      toast.success(`${h.reference} · ${h.grade ?? "Sahih"}`);
      return true;
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
      return false;
    } finally {
      setLoading(false);
      setTranslating(false);
    }
  };

  const loadRandomSahih = async (collection: SunnahCollection) => {
    setLoading(true);
    reset();
    try {
      const h = await runRandomSahih({ data: { collection } });
      setSunnahNum(h.number);
      verifyCooldown({ type: "hadith", collection, number: h.number, title: `${collection} #${h.number}` });
      const c: Content = {
        source_type: "hadith",
        source_ref: `${h.reference}`,
        arabic: h.arabic,
        english: h.english,
      };
      setContent(c);
      setTranslating(true);
      const t = await runTranslate({
        data: { arabic: h.arabic, english: h.english, sourceRef: h.reference },
      });
      const stripped = t.bulgarian.replace(/(^|\n)\s*(?:\(\d+\)|\[\d+\]|\d+\.)\s*/g, "$1").trim();
      setBulgarian(stripped);
      toast.success(`${h.reference} · ${h.grade ?? "Sahih"}`);
      return true;
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
      return false;
    } finally {
      setLoading(false);
      setTranslating(false);
    }
  };

  const runViral = async () => {
    setSuggestingViral(true);
    try {
      const r = await runSuggestViral({ data: { theme, kind: "any" } });
      setViral(r.items);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
    } finally {
      setSuggestingViral(false);
    }
  };

  const [approvingId, setApprovingId] = useState<number | null>(null);

  const approveViral = async (item: ViralItem, index: number) => {
    setApprovingId(index);
    try {
      if (item.kind === "ayah") {
        const m = item.ref.match(/(\d+)\s*[:.\s-]\s*(\d+)/);
        if (!m) {
          toast.error(
            `Невалидна препратка към Коран: ${item.ref}. Очаква се формат СУРА:АЯТ (напр. 2:255)`,
          );
          return;
        }
        setSurah(+m[1]);
        setAyah(+m[2]);
        const success = await loadAyah(+m[1], +m[2]);
        if (success !== false) setTab("ayah");
      } else {
        const collMatch = item.ref
          .toLowerCase()
          .match(/(bukhari|muslim|dawud|tirmidhi|nasai|majah|nawawi)/);
        const m = item.ref.match(/(\d+)/);
        const n = m ? +m[1] : 1;

        if (collMatch) {
          let coll = collMatch[1] as string;
          if (coll === "dawud") coll = "abudawud";

          if (coll === "nawawi") {
            setHadithSource("nawawi40");
            setHadithNum(n);
            const success = await loadHadith(n);
            if (success !== false) setTab("hadith");
          } else {
            setHadithSource(coll as SunnahCollection);
            setSunnahNum(n);
            const success = await loadSunnah(coll as SunnahCollection, n, false);
            if (success !== false) setTab("hadith");
          }
        } else {
          setHadithSource("bukhari");
          setSunnahNum(n);
          const success = await loadSunnah("bukhari", n, false);
          if (success !== false) setTab("hadith");
        }
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка при одобряване");
    } finally {
      setApprovingId(null);
    }
  };

  const onSuggest = async () => {
    if (!content) return;
    setSuggesting(true);
    setSuggestions([]);
    try {
      const r = await runSuggest({
        data: {
          text: `${content.english}\n\nБългарски: ${bulgarian}`,
          sourceRef: content.source_ref,
        },
      });
      setSuggestions(r.suggestions);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
    } finally {
      setSuggesting(false);
    }
  };

  const onGenerateBg = async (idx: number, prompt: string) => {
    setGeneratingIdx(idx);
    try {
      const r = await runGenerate({ data: { prompt } });
      setBgUrl(`data:${r.mimeType};base64,${r.base64}`);
      setBgVideoUrl(null);
      setBgPrompt(prompt);
      clearRendered();
      toast.success("Фонът е готов");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
    } finally {
      setGeneratingIdx(null);
    }
  };

  const onPexelsSearch = async (overrideQuery?: string) => {
    if (!content) return;
    setPexelsLoading(true);
    try {
      const r = await runPexels({
        data: {
          text: `${content.english}\n${bulgarian}`,
          query: overrideQuery ?? pexelsQuery,
          avoid: pexelsAvoid,
        },
      });
      setPexelsPhotos(r.photos);
      setPexelsQuery(r.query);
      setPexelsTheme(r.theme ?? "");
      setPexelsTried(r.queriesTried ?? []);
      if (!r.photos.length) toast.message("Няма резултати — опитай друга тема");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
    } finally {
      setPexelsLoading(false);
    }
  };

  const onPexelsVideoSearch = async (overrideQuery?: string, overrideAvoid?: string[]) => {
    if (!content) return;
    const textToSearch = `${content.english}${bulgarian ? `\n${bulgarian}` : ""}`;
    setPexelsVideosLoading(true);
    try {
      const r = await runPexelsVideos({
        data: {
          text: textToSearch,
          query: overrideQuery ?? pexelsQuery,
          avoid: overrideAvoid ?? pexelsAvoid,
          minDuration: minPexelsDuration,
        },
      });
      setPexelsVideos(r.videos);
      setPexelsQuery(r.query);
      setPexelsTheme(r.theme ?? "");
      setPexelsTried(r.queriesTried ?? []);
      if (!r.videos.length) toast.message("Няма видеа — опитай друга тема");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
    } finally {
      setPexelsVideosLoading(false);
    }
  };

  const onAutoPickPexelsVideo = async () => {
    if (!content) return;
    const textToSearch = `${content.english}${bulgarian ? `\n${bulgarian}` : ""}`;
    setPexelsVideosLoading(true);
    try {
      const r = await runPexelsVideos({
        data: { text: textToSearch, avoid: pexelsAvoid, minDuration: minPexelsDuration },
      });
      setPexelsVideos(r.videos);
      setPexelsQuery(r.query);
      setPexelsTheme(r.theme ?? "");
      setPexelsTried(r.queriesTried ?? []);
      const best = r.videos[0];
      if (best) {
        setBgVideoUrl(best.link);
        setBgUrl(best.poster || null);
        setBgPrompt(`Pexels stock video by ${best.photographer} — ${r.theme || r.query}`);
        clearRendered();
        setFormat("video");
        toast.success(`Авто-избор: ${r.theme || r.query}`);
      } else {
        toast.message("Няма подходящи видеа");
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка");
    } finally {
      setPexelsVideosLoading(false);
    }
  };

  const onRotateTheme = () => {
    const next = pexelsTheme ? [...new Set([...pexelsAvoid, pexelsTheme])].slice(-5) : pexelsAvoid;
    setPexelsAvoid(next);
    void onPexelsVideoSearch(undefined, next);
  };

  const handleFetchMultiScene = async () => {
    try {
      setMultiSceneLoading(true);
      toast.message("Анализирам текста и избирам контекстни B-Roll сцени според думите...");
      const r = await runFetchMultiScene({
        data: {
          query: pexelsQuery || content?.source_ref || "islamic nature",
          text: bulgarian,
          wordTimings: narrationTimings ?? undefined,
        },
      });
      if (r.clips && r.clips.length > 0) {
        setMultiSceneUrls(r.clips);
        if (r.segments && r.segments.length > 0) {
          setMultiSceneSegments(r.segments);
        }
        setBgVideoUrl(r.clips[0]);
        clearRendered();
        setFormat("video");
        toast.success(`Избрани ${r.clips.length} контекстни B-Roll сцени според текста (${r.theme})!`);
      } else {
        toast.message("Не бяха намерени достатъчно клипове, използва се един фон");
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка при избор на B-Roll");
    } finally {
      setMultiSceneLoading(false);
    }
  };

  const handleNarrate = async () => {
    if (!content) return;
    setNarrating(true);
    clearRendered();
    try {
      toast.message("Генерирам български глас…");
      const r = await runNarrate({ data: { text: bulgarian, reference: content.source_ref } });
      setNarrationUrl(`data:${r.mimeType};base64,${r.base64}`);
      const newTimings = r.wordTimings ?? null;
      setNarrationTimings(newTimings);
      if (newTimings && newTimings.length > 0 && multiSceneUrls.length > 0) {
        const scenes = segmentScriptIntoSemanticScenes(bulgarian, newTimings);
        setMultiSceneSegments(
          scenes.map((s, idx) => ({
            url: multiSceneUrls[idx % multiSceneUrls.length],
            start: s.start,
            end: s.end,
            duration: s.duration,
            theme: s.themeBg,
            conceptId: s.conceptId,
            query: s.query,
            textSnippet: s.text.slice(0, 80),
          })),
        );
      }
      if (!useBgNarration) setUseBgNarration(true);
      toast.success("Гласът е готов — пусни плейъра по-долу.");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Не успях да генерирам глас");
    } finally {
      setNarrating(false);
    }
  };

  useEffect(() => {
    if (pendingAutoGenerate && content && bulgarian && !translating) {
      setPendingAutoGenerate(false);
      handleNarrate();
      handleFetchMultiScene();
    }
  }, [pendingAutoGenerate, content, bulgarian, translating]);

  useEffect(() => {
    if (content?.english) {
      void onPexelsVideoSearch();
    }
  }, [content?.english]);

  const onPickPexels = (photo: { url: string; full: string; photographer: string }) => {
    setBgUrl(photo.full);
    setBgVideoUrl(null);
    setMultiSceneUrls([]);
    setMultiSceneSegments([]);
    setBgPrompt(`Pexels stock photo by ${photo.photographer}`);
    clearRendered();
    toast.success("Стоковият фон е избран");
  };

  const onPickPexelsVideo = (v: { link: string; poster: string; photographer: string }) => {
    setBgVideoUrl(v.link);
    setBgUrl(v.poster || null);
    setMultiSceneUrls([]);
    setMultiSceneSegments([]);
    setBgPrompt(`Pexels stock video by ${v.photographer}`);
    clearRendered();
    if (format !== "video") {
      setFormat("video");
      toast.message("Превключих на видео — стоковите видеа работят само във видео режим.");
    } else {
      toast.success("Стоковото видео е избрано");
    }
  };

  const uploadStudioMediaStream = (
    file: File,
    kind: "audio" | "image" | "video",
  ): Promise<{ url: string; mimeType: string }> =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(
        "POST",
        `/api/studio/upload-media?kind=${encodeURIComponent(kind)}&filename=${encodeURIComponent(file.name)}`,
        true,
      );
      xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && ev.total > 0) {
          setUploadingMediaPct(Math.min(99, Math.max(1, Math.round((ev.loaded / ev.total) * 100))));
        }
      };
      xhr.onload = () => {
        setUploadingMediaPct(null);
        try {
          const parsed = JSON.parse(xhr.responseText || "{}");
          if (xhr.status >= 200 && xhr.status < 300 && parsed?.ok && parsed?.url) {
            resolve({ url: String(parsed.url), mimeType: String(parsed.mimeType || file.type) });
          } else {
            reject(new Error(parsed?.error || "Неуспешно качване на медийния файл."));
          }
        } catch {
          reject(new Error("Грешка при обработка на сървърния отговор."));
        }
      };
      xhr.onerror = () => {
        setUploadingMediaPct(null);
        reject(new Error("Мрежова грешка при стрийминг качване."));
      };
      xhr.send(file);
    });

  const onAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) return toast.error("Файлът е твърде голям (макс 25MB)");
    try {
      toast.message("Качване на аудиото без RAM натоварване...");
      setUploadingMediaPct(1);
      try {
        const uploaded = await uploadStudioMediaStream(f, "audio");
        setCustomAudioUrl(uploaded.url);
      } catch {
        // Offline / client-only fallback
        const rawBase64 = await blobToBase64(f);
        const mime = f.type && f.type.startsWith("audio/") ? f.type : "audio/mp3";
        const dataUrl = rawBase64.startsWith("data:") ? rawBase64 : `data:${mime};base64,${rawBase64}`;
        setCustomAudioUrl(dataUrl);
      }
      toast.success("Аудиото е заредено и готово за авто-синхронизация!");
    } catch {
      setUploadingMediaPct(null);
      toast.error("Не успях да заредя аудио файла");
    }
  };

  const onCustomBgMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const isVideo = f.type.startsWith("video/") || /\.(mp4|mov|webm|m4v)$/i.test(f.name);
    const maxMb = isVideo ? 100 : 15;
    if (f.size > maxMb * 1024 * 1024) {
      toast.error(`Файлът надвишава лимита от ${maxMb} MB.`);
      return;
    }
    try {
      setUploadingMediaPct(1);
      toast.message("Качване на собствен Халал фон...");
      const uploaded = await uploadStudioMediaStream(f, isVideo ? "video" : "image");
      clearRendered();
      googleFlowOwnedBgRef.current = false;
      setMultiSceneUrls([]);
      setMultiSceneSegments([]);
      setBgPrompt(`Собствен Халал фон: ${f.name}`);
      if (isVideo) {
        setBgVideoUrl(uploaded.url);
        setBgUrl(null);
        if (format !== "video") setFormat("video");
        toast.success(`Видео фонът е качен успешно (${(f.size / (1024 * 1024)).toFixed(1)} MB)!`);
      } else {
        setBgUrl(uploaded.url);
        setBgVideoUrl(null);
        toast.success("Изображението за фон е качено успешно!");
      }
    } catch (err: any) {
      setUploadingMediaPct(null);
      toast.error(err?.message || "Неуспешно качване на фона");
    }
  };

  const handleAutoAlignSync = async () => {
    const audio = customAudioUrl || narrationUrl || content?.audioUrl;
    if (!audio) {
      toast.error("Първо генерирайте или качете аудио за синхронизиране!");
      return;
    }
    if (!bulgarian.trim()) {
      toast.error("Няма български текст за синхронизиране!");
      return;
    }
    setAligningSync(true);
    try {
      toast.message("Акустичен AI анализ на аудиото за синхронизация...");
      const words = bulgarian.split(/\s+/).filter(Boolean);
      const existingItems =
        narrationTimings && narrationTimings.length > 0
          ? narrationTimings
          : words.map((w, idx) => ({ word: w, start: idx * 0.4, end: (idx + 1) * 0.4 }));
      const res = await runAlignTimestamps({
        data: {
          audioUrl: audio,
          items: existingItems,
          text: bulgarian,
        },
      });
      if (res.alignedItems && res.alignedItems.length > 0) {
        const lastAlignedEnd = Number(res.alignedItems[res.alignedItems.length - 1]?.end) || 0;
        const intervalEnd = res.intervals?.length
          ? Number(res.intervals[res.intervals.length - 1].end) || 0
          : 0;
        const effectiveMaxDur = Math.max(lastAlignedEnd + 0.2, intervalEnd, 1);
        const verified = verifyAndCorrectSubtitleSync(res.alignedItems, effectiveMaxDur);
        setNarrationTimings(verified.correctedTimings);
        toast.success("Субтитрите са синхронизирани с милисекундна точност!");
      } else {
        toast.warning("Не бяха открити ясни думи в аудиото.");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Грешка при синхронизацията на субтитрите");
    } finally {
      setAligningSync(false);
    }
  };

  const onRender = async () => {
    if (!content || !bulgarian) return;
    if (dawahScorecard && !dawahScorecard.halalGatePassed) {
      toast.error(
        dawahScorecard.blockersBg[0] ||
          "Рендирането е блокирано от Салафи Халал стената. Поправете текста или настройките преди рендер.",
      );
      return;
    }
    setRendering(true);
    try {
      const effectiveTopic = topic.trim() || undefined;
      const displayRef = effectiveTopic || content.source_ref;

      if (format === "photo") {
        const blob = await renderPhoto({
          backgroundUrl: bgUrl,
          arabic: content.arabic,
          bulgarian,
          reference: displayRef,
          topic: effectiveTopic,
          style: captionStyle,
          tiktokTheme,
          pacingMode,
          subtitlePosition,
          subtitleSlicingMode,
        });
        if (renderedUrl) URL.revokeObjectURL(renderedUrl);
        setRenderedUrl(URL.createObjectURL(blob));
        setRenderedBlob(blob);
        setRenderedKind("photo");
        setRenderedExt("png");
        setRenderedMime("image/png");
        toast.success("Снимката е готова");
        addGenerationHistoryEntry({
          data: {
            entry: {
              type: content.source_type === "hadith" ? "hadith" : "ayah",
              title: effectiveTopic || content.source_ref,
              reference: displayRef,
              arabicText: content.arabic,
              bulgarianText: bulgarian,
              format: "photo",
              theme: tiktokTheme,
              timestamp: Date.now(),
            },
          },
        }).catch(() => {});
      } else {
        let narration = narrationUrl;
        let timings = narrationTimings;
        if (
          content.source_type === "hadith" &&
          useBgNarration &&
          !customAudioUrl &&
          !narration &&
          bulgarian.trim().length > 0
        ) {
          setNarrating(true);
          try {
            toast.message("Генерирам български глас…");
            const r = await runNarrate({
              data: { text: bulgarian, reference: content.source_ref },
            });
            narration = `data:${r.mimeType};base64,${r.base64}`;
            timings = r.wordTimings ?? null;
            setNarrationUrl(narration);
            setNarrationTimings(timings);
          } catch (e: unknown) {
            throw new Error(e instanceof Error ? e.message : "Не успях да генерирам глас");
          } finally {
            setNarrating(false);
          }
        }
        const audio = customAudioUrl ?? narration ?? content.audioUrl ?? null;
        if (content.source_type === "hadith" && useBgNarration && !audio) {
          throw new Error(
            "Първо генерирай гласа с „Чуй гласа“, за да не стане нямо или отрязано видео.",
          );
        } else if (!audio) {
          toast.message("Без аудио — ще се рендира 8s видео.");
        }
        toast.message("Рендирам видео в реално време — изчакай края на аудиото.");

        const activeTimings = timings && timings.length > 0 ? timings : undefined;
        const activeFlowPayload =
          googleFlowStateRef.current.active && googleFlowStateRef.current.payload
            ? googleFlowStateRef.current.payload
            : null;
        let activeSegments = activeFlowPayload
          ? activeFlowPayload.bRollSegments
          : multiSceneSegments;
        const activeMultiUrlsList = activeFlowPayload
          ? activeFlowPayload.bRollUrls
          : multiSceneUrls;
        if (!activeFlowPayload && activeMultiUrlsList.length > 1 && activeSegments.length === 0 && bulgarian.trim()) {
          const rawScenes = segmentScriptIntoSemanticScenes(bulgarian, activeTimings);
          activeSegments = rawScenes.map((s, idx) => ({
            url: activeMultiUrlsList[idx % activeMultiUrlsList.length],
            start: s.start,
            end: s.end,
            duration: s.duration,
            theme: s.themeBg,
            conceptId: s.conceptId,
            query: s.query,
            textSnippet: s.text.slice(0, 80),
          }));
        }
        const opts = {
          backgroundUrl: activeFlowPayload ? null : bgUrl,
          backgroundVideoUrl: activeFlowPayload ? activeFlowPayload.backgroundVideoUrl : bgVideoUrl,
          arabic: content.arabic,
          bulgarian,
          reference: displayRef,
          topic: effectiveTopic,
          style: captionStyle,
          tiktokTheme,
          pacingMode,
          subtitlePosition,
          subtitleSlicingMode,
          audioUrl: audio,
          requireAudio: Boolean(audio),
          fallbackDuration: 8,
          wordSegments: customAudioUrl || narration ? undefined : content.wordSegments,
          ayahBounds:
            pacingMode === "ayah" && content.ayahBounds
              ? content.ayahBounds
              : customAudioUrl || narration
                ? undefined
                : content.ayahBounds,
          arabicWordCount: customAudioUrl || narration ? undefined : content.arabicWordCount,
          bulgarianWordTimings: activeTimings,
          quality: videoQuality,
          bRollUrls: activeMultiUrlsList.length > 1 ? activeMultiUrlsList : undefined,
          bRollSegments: activeSegments.length > 0 ? activeSegments : undefined,
        };

        let blob: Blob;
        let mimeType: string;

        if (renderMode === "server") {
          toast.message("Стартирам фоново рендиране на сървъра...");
          await startServerRenderJob({
            data: {
              data: { ...opts, ...buildVisualModePayload() },
              title: effectiveTopic || content.source_ref || "Ислямско видео",
            },
          });
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs }),
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.generationHistory }),
            queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.cooldownSummary }),
          ]);
          toast.success(
            "Видео се рендира във фонов режим на сървъра! Можеш да затвориш Safari и да го свалиш по-късно от Изтегляния.",
          );
          setRendering(false);
          navigate({ to: "/downloads" });
          return;
        } else {
          const result = await renderVideo(opts);
          blob = result.blob;
          mimeType = result.mimeType;
        }

        const ext = mimeType.includes("mp4") ? "mp4" : "webm";
        const title = sanitizeFilename(`${content?.source_ref ?? "nur-studio-video"}`);
        const id = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        await enqueueDownload({
          id,
          title,
          blob,
          ext,
          mimeType: cleanMediaMimeType(mimeType),
          createdAt: Date.now(),
        });
        addGenerationHistoryEntry({
          data: {
            entry: {
              id,
              type: content.source_type === "hadith" ? "hadith" : "ayah",
              title: effectiveTopic || content.source_ref,
              reference: displayRef,
              arabicText: content.arabic,
              bulgarianText: bulgarian,
              format: "video",
              theme: tiktokTheme,
              timestamp: Date.now(),
            },
          },
        }).catch(() => {});
        toast.success("Видеото е готово! Прехвърляне към изтегляния...");
        navigate({ to: "/downloads" });
        return;
      }
      window.setTimeout(() => {
        previewRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка при рендиране");
    } finally {
      setRendering(false);
    }
  };

  const onOneClickAutoViralStudio = async () => {
    if (!content) {
      toast.error("Моля, първо избери Аят или Хадис от списъка вляво.");
      return;
    }
    setAutoViralRunning(true);
    try {
      let currentBulgarian = bulgarian;
      if (!currentBulgarian || !currentBulgarian.trim()) {
        setAutoViralStep("1/4: Превод на професионален български...");
        toast.message("✨ 1-Click: Изготвяне на български превод...");
        const t = await runTranslate({
          data: {
            arabic: content.arabic,
            english: content.english,
            sourceRef: content.source_ref,
          },
        });
        currentBulgarian = t.bulgarian || content.english;
        setBulgarian(currentBulgarian);
      }

      let activeAudioUrl = customAudioUrl ?? narrationUrl ?? null;
      let activeTimings = narrationTimings;
      if (!activeAudioUrl && currentBulgarian.trim().length > 0) {
        setAutoViralStep("2/4: Генериране на глас и акустично караоке...");
        toast.message("✨ 1-Click: Синхронизиране на българско озвучаване...");
        const r = await runNarrate({
          data: { text: currentBulgarian, reference: content.source_ref },
        });
        activeAudioUrl = `data:${r.mimeType};base64,${r.base64}`;
        activeTimings = r.wordTimings ?? null;
        setNarrationUrl(activeAudioUrl);
        setNarrationTimings(activeTimings);
      }
      if (!activeAudioUrl) {
        activeAudioUrl = content.audioUrl ?? null;
      }

      setAutoViralStep("3/4: Контекстен подбор на B-Roll сцени според думите в текста...");
      toast.message("🎬 1-Click: Подбор на контекстни вертикални видеа според смисъла на текста...");
      let activeBgVideoUrl = bgVideoUrl;
      let activeBgPosterUrl = bgUrl;
      let activeMultiUrls = multiSceneUrls;
      let activeMultiSegments = multiSceneSegments;
      try {
        const query = pexelsQuery || content.source_ref || "islamic nature";
        const multiRes = await runFetchMultiScene({
          data: {
            query,
            text: currentBulgarian,
            wordTimings: activeTimings ?? undefined,
          },
        });
        if (multiRes.clips && multiRes.clips.length > 0) {
          activeMultiUrls = multiRes.clips;
          activeBgVideoUrl = multiRes.clips[0];
          activeBgPosterUrl = null;
          setMultiSceneUrls(multiRes.clips);
          if (multiRes.segments && multiRes.segments.length > 0) {
            activeMultiSegments = multiRes.segments;
            setMultiSceneSegments(multiRes.segments);
          }
          setBgVideoUrl(activeBgVideoUrl);
          setBgUrl(null);
        } else {
          const r = await runPexelsVideos({
            data: {
              text: `${content.english}\n${currentBulgarian}`,
              avoid: pexelsAvoid,
              minDuration: minPexelsDuration,
            },
          });
          if (r.videos && r.videos[0]) {
            activeBgVideoUrl = r.videos[0].link;
            activeBgPosterUrl = r.videos[0].poster || null;
            setBgVideoUrl(activeBgVideoUrl);
            setBgUrl(activeBgPosterUrl);
          }
        }
      } catch {
        // Ignore fallback video fetch failure
      }

      setAutoViralStep("4/4: Стартиране на сървърно рендиране във формат Hormozi...");
      toast.message("🎬 1-Click: Изпращане за рендиране на сървъра!");
      setTiktokTheme("hormozi");
      setCaptionStyle("lower-third");
      setPacingMode("punchy");
      setFormat("video");
      setUseBgNarration(true);
      setRenderMode("server");

      const activeTimingsFinal =
        activeTimings && activeTimings.length > 0 ? activeTimings : undefined;
      const effectiveTopic = topic.trim() || undefined;
      const displayRef = effectiveTopic || content.source_ref;
      const opts = {
        backgroundUrl: activeBgPosterUrl,
        backgroundVideoUrl: activeBgVideoUrl,
        arabic: content.arabic,
        bulgarian: currentBulgarian,
        reference: displayRef,
        topic: effectiveTopic,
        style: "lower-third" as const,
        tiktokTheme: "hormozi" as const,
        pacingMode: "punchy" as const,
        audioUrl: activeAudioUrl,
        requireAudio: Boolean(activeAudioUrl),
        fallbackDuration: 8,
        ayahBounds: content.ayahBounds,
        arabicWordCount: content.arabicWordCount,
        wordSegments: content.wordSegments,
        bulgarianWordTimings: activeTimingsFinal,
        quality: videoQuality,
        bRollUrls: activeMultiUrls.length > 1 ? activeMultiUrls : undefined,
        bRollSegments: activeMultiSegments.length > 0 ? activeMultiSegments : undefined,
      };

      googleFlowOwnedBgRef.current = false;
      await startServerRenderJob({
        data: {
          data: { ...opts, ...buildVisualModePayload({ ignoreGoogleFlow: true }) },
          title: effectiveTopic || content.source_ref || "Ислямско видео",
        },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.generationHistory }),
        queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.cooldownSummary }),
      ]);
      toast.success(
        "🎯 1-Click Автоматизация завърши успешно! Видеото се рендира на сървъра. Прехвърляне към Изтегляния...",
      );
      navigate({ to: "/downloads" });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Грешка в 1-Click автоматизацията");
    } finally {
      setAutoViralRunning(false);
      setAutoViralStep("");
    }
  };

  const onDownload = async () => {
    if (!renderedUrl) return;
    const filename = sanitizeFilename(`${content?.source_ref ?? "post"}.${renderedExt}`);
    try {
      const result: Awaited<ReturnType<typeof saveMediaBlob>> = renderedBlob
        ? await saveMediaBlob(renderedBlob, filename, renderedMime)
        : await saveMediaFromUrl(renderedUrl, filename, renderedMime);
      if (result === "shared")
        toast.success("Избери 'Save Video' (Запази видео), за да го запазиш в Снимки/Photos");
      else if (result === "opened")
        toast.message("Отворено е като файл — избери Share/Сподели → Save to Files.");
      else toast.success("Свалянето започна");
    } catch (e) {
      toast.error(e instanceof Error ? `Сваляне: ${e.message}` : "Грешка при сваляне");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Създай видео / пост</h1>
          <p className="font-ui text-sm text-muted-foreground mt-0.5">
            Избери източник, преведи, добави фон и каптион, рендирай.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <a
            href="https://flow.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition shadow-sm"
          >
            <Clapperboard className="size-3.5 text-sky-300" />
            <span>Google Flow</span>
            <ExternalLink className="size-3" />
          </a>
          <Link to="/history">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 border-primary/30 hover:bg-primary/10 shadow-sm"
            >
              <History className="size-4 text-primary" />
              <span>История на генериранията</span>
            </Button>
          </Link>
        </div>
      </div>

      {openGoogleFlowByDefault && !content && (
        <div className="mt-4 mb-4 rounded-xl border border-sky-400/40 bg-sky-500/10 p-4 flex items-start gap-3 text-sky-100 shadow-sm">
          <Clapperboard className="size-5 text-sky-300 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs font-ui">
            <p className="font-semibold text-sm text-sky-200">
              Google Flow Поток е готов — избери Аят, Хадис или AI идея по-долу
            </p>
            <p className="text-sky-100/85 leading-relaxed">
              Веднага щом заредиш текст, автоматично ще подготвим 100% Халал 9:16 промптове за Google Flow по сцени и полета за масово качване на свалените .mp4 клипове (аудиото на клиповете се премахва автоматично с -an, без музика и без блър).
            </p>
          </div>
        </div>
      )}

      {cooldownWarning && cooldownWarning.isBlocked && (
        <div className="mt-4 mb-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-amber-200 shadow-sm">
          <AlertTriangle className="size-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-amber-200 text-sm">
                Внимание: Този текст е в активна 30-дневна пауза за уникалност!
              </span>
              <Badge variant="outline" className="text-[10px] bg-amber-500/20 text-amber-300 border-amber-500/30">
                Остават още {cooldownWarning.daysRemaining} {cooldownWarning.daysRemaining === 1 ? "ден" : "дни"}
              </Badge>
            </div>
            <p className="text-amber-300/90 text-xs leading-relaxed">
              {cooldownWarning.reason}
            </p>
            <p className="text-muted-foreground text-[11px]">
              Препоръчва се да изберете друг аят или хадис, за да гарантирате разнообразие на вашето TikTok съдържание.
            </p>
          </div>
        </div>
      )}

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="mt-6">
        <TabsList>
          <TabsTrigger value="ayah">
            <BookOpen className="size-4 mr-1" /> Аят
          </TabsTrigger>
          <TabsTrigger value="hadith" onClick={loadHadithIndex}>
            <ScrollText className="size-4 mr-1" /> Хадис
          </TabsTrigger>
          <TabsTrigger value="viral">
            <Flame className="size-4 mr-1" /> AI вирални
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ayah">
          <Card className="glass-card p-6">
            <div className="font-ui flex flex-wrap items-end gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="surah">Сура</Label>
                <Input
                  id="surah"
                  type="number"
                  min={1}
                  max={114}
                  placeholder="Напр. 2"
                  value={surah}
                  onChange={(e) => setSurah(e.target.value ? +e.target.value : "")}
                  className="w-24"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ayah">От Аят</Label>
                <Input
                  id="ayah"
                  type="number"
                  min={1}
                  placeholder="Напр. 255"
                  value={ayah}
                  onChange={(e) => setAyah(e.target.value ? +e.target.value : "")}
                  className="w-24"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ayahEnd">До Аят (по избор)</Label>
                <Input
                  id="ayahEnd"
                  type="number"
                  min={1}
                  placeholder="Напр. 257"
                  value={ayahEnd}
                  onChange={(e) => setAyahEnd(e.target.value ? +e.target.value : "")}
                  className="w-28"
                />
              </div>
              <Button
                onClick={() =>
                  loadAyah(
                    surah as number,
                    ayah as number,
                    ayahEnd ? (ayahEnd as number) : undefined,
                  )
                }
                disabled={loading || !surah || !ayah}
              >
                {loading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4 mr-1" />
                )}
                Извлечи и преведи
              </Button>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="hadith">
          <Card className="glass-card p-6 space-y-4 animate-fade-up">
            <p className="font-ui text-sm text-muted-foreground">
              Сахих хадиси директно от sunnah.com.
            </p>
            <div className="font-ui flex flex-wrap items-end gap-3">
              <div className="space-y-1.5">
                <Label>Колекция</Label>
                <Select
                  value={hadithSource}
                  onValueChange={(v) => setHadithSource(v as typeof hadithSource)}
                >
                  <SelectTrigger className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bukhari">Сахих ал-Бухари (1–7563)</SelectItem>
                    <SelectItem value="muslim">Сахих Муслим (1–3033)</SelectItem>
                    <SelectItem value="tirmidhi">Джами ат-Тирмизи — само сахих</SelectItem>
                    <SelectItem value="nawawi40">40 Хадиса на ан-Навауи (куриран)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {hadithSource === "nawawi40" ? (
                <>
                  <div className="space-y-1.5">
                    <Label>Номер (1–40)</Label>
                    <Select value={String(hadithNum || "")} onValueChange={(v) => setHadithNum(+v)}>
                      <SelectTrigger className="w-64">
                        <SelectValue placeholder="Избери хадис" />
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {(hadithList.length
                          ? hadithList
                          : [{ number: 1, reference: "40 Хадиса на ан-Навауи • Хадис № 1" }]
                        ).map((h) => (
                          <SelectItem key={h.number} value={String(h.number)}>
                            {h.reference}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={() => loadHadith(hadithNum as number)}
                    disabled={loading || !hadithNum}
                  >
                    {loading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Sparkles className="size-4 mr-1" />
                    )}
                    Извлечи и преведи
                  </Button>
                </>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <Label>Номер</Label>
                    <Input
                      type="number"
                      min={1}
                      placeholder="Напр. 1"
                      value={sunnahNum}
                      onChange={(e) =>
                        setSunnahNum(
                          e.target.value ? Math.max(1, parseInt(e.target.value, 10)) : "",
                        )
                      }
                      className="w-32"
                    />
                  </div>
                  <Button
                    onClick={() =>
                      loadSunnah(hadithSource as SunnahCollection, sunnahNum as number)
                    }
                    disabled={loading || !sunnahNum}
                  >
                    {loading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Sparkles className="size-4 mr-1" />
                    )}
                    Извлечи и преведи
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => loadRandomSahih(hadithSource as SunnahCollection)}
                    disabled={loading}
                  >
                    <Wand2 className="size-4 mr-1" /> Случаен сахих
                  </Button>
                </>
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="viral">
          <Card className="glass-card p-6 space-y-3 animate-fade-up">
            <Label className="font-ui">Тема или настроение</Label>
            <div className="flex gap-2">
              <Input
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="напр. търпение в труден момент"
              />
              <Button onClick={runViral} disabled={suggestingViral}>
                {suggestingViral ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Flame className="size-4 mr-1" />
                )}
                AI вирални
              </Button>
            </div>
            {viral.length > 0 && (
              <div className="grid gap-3 mt-3">
                {viral.map((v, i) => (
                  <Card key={i} className="p-4 flex items-start gap-3">
                    <div className="grid place-items-center size-12 rounded-full bg-accent text-accent-foreground font-bold">
                      {v.score}
                    </div>
                    <div className="flex-1 font-ui">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{v.kind}</Badge>
                        <Badge>{v.ref}</Badge>
                      </div>
                      <p className="font-semibold mt-1">{v.title_bg}</p>
                      <p className="text-sm text-muted-foreground">{v.reason_bg}</p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => approveViral(v, i)}
                      disabled={approvingId === i}
                    >
                      {approvingId === i ? <Loader2 className="size-4 animate-spin mr-1" /> : null}
                      Одобри
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {content && (
        <>
          <Card className="mt-6 border-amber-500/60 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-primary/15 p-6 rounded-2xl shadow-xl space-y-4 animate-fade-up border">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-amber-500 text-lg">
                  <Sparkles className="size-5 text-amber-400 animate-pulse" />
                  <span>✨ 1-Click Auto-Viral Studio (Пълна Автоматизация)</span>
                </div>
                <p className="text-sm text-muted-foreground max-w-2xl font-ui">
                  С едно кликване системата автоматично изпълнява всичко за{" "}
                  <strong>„{content.source_ref}“</strong>: превежда на български, избира
                  най-подходящи вертикални видео кадри от Pexels без хора, генерира глас, прави
                  милисекундно караоке и стартира рендиране във формат Hormozi!
                </p>
              </div>
              <Button
                size="lg"
                onClick={onOneClickAutoViralStudio}
                disabled={autoViralRunning || rendering}
                className="w-full md:w-auto font-bold text-base px-6 py-6 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black shadow-lg shadow-amber-500/20 rounded-xl transition-all hover:scale-105 shrink-0 cursor-pointer"
              >
                {autoViralRunning ? (
                  <>
                    <Loader2 className="size-5 animate-spin mr-2" />
                    <span>{autoViralStep || "Автоматизирам..."}</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="size-5 mr-2" />
                    <span>✨ 1-Click Автоматизация</span>
                  </>
                )}
              </Button>
            </div>
            {autoViralRunning && (
              <div className="bg-background/80 p-3 rounded-xl border border-amber-500/30 flex items-center justify-between text-xs font-mono text-amber-400 animate-pulse">
                <span>⏳ В процес на изпълнение: {autoViralStep}</span>
                <span>Моля изчакайте...</span>
              </div>
            )}
          </Card>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <Card className="glass-card p-6 space-y-4 animate-fade-up">
              <div>
                <p className="font-ui text-xs uppercase tracking-wider text-muted-foreground">
                  {content.source_ref}
                </p>
                <p className="font-arabic text-3xl leading-loose mt-2 text-right" dir="rtl">
                  {content.arabic}
                </p>
              </div>
              <div>
                <p className="font-ui text-xs uppercase tracking-wider text-muted-foreground">
                  Английски (оригинал)
                </p>
                <p className="font-ui text-sm mt-1 text-muted-foreground">{content.english}</p>
              </div>
              {content.source_type === "ayah" && content.audioUrl && (
                <div>
                  <p className="font-ui text-xs uppercase tracking-wider text-muted-foreground">
                    Рецитация — Ясер ал-Досари (синхронизирани думи)
                  </p>
                  <audio
                    controls
                    src={customAudioUrl ?? content.audioUrl}
                    className="mt-2 w-full"
                  />
                </div>
              )}
              <div className="rounded-lg border p-3 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Mic className="size-4 text-primary" />
                    <Label htmlFor="bg-narr" className="font-ui cursor-pointer">
                      {content.source_type === "hadith"
                        ? "Български глас (мъжки) при видео"
                        : "Български глас за превода (по избор при видео)"}
                    </Label>
                  </div>
                  <Switch
                    id="bg-narr"
                    checked={useBgNarration}
                    onCheckedChange={(v) => {
                      setUseBgNarration(v);
                      setNarrationUrl(null);
                      clearRendered();
                    }}
                  />
                </div>
                <p className="font-ui text-xs text-muted-foreground">
                  Естествен мъжки глас на български (ElevenLabs · George). Натисни „Чуй гласа", за
                  да го генерираш и прослушаш преди рендиране.
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={narrating || !bulgarian.trim()}
                    onClick={async () => {
                      if (!content) return;
                      setNarrating(true);
                      clearRendered();
                      try {
                        toast.message("Генерирам български глас…");
                        const r = await runNarrate({
                          data: { text: bulgarian, reference: content.source_ref },
                        });
                        setNarrationUrl(`data:${r.mimeType};base64,${r.base64}`);
                        setNarrationTimings(r.wordTimings ?? null);
                        if (!useBgNarration) setUseBgNarration(true);
                        toast.success("Гласът е готов — пусни плейъра по-долу.");
                      } catch (e: unknown) {
                        toast.error(e instanceof Error ? e.message : "Не успях да генерирам глас");
                      } finally {
                        setNarrating(false);
                      }
                    }}
                  >
                    {narrating ? (
                      <>
                        <Loader2 className="size-3 animate-spin mr-1" /> Генерирам…
                      </>
                    ) : (
                      <>
                        <Mic className="size-3 mr-1" /> Чуй гласа
                      </>
                    )}
                  </Button>
                </div>
                {narrationUrl && !narrating && (
                  <audio controls src={narrationUrl} className="w-full" />
                )}
              </div>

              <div className="space-y-2">
                <Label className="font-ui">Собствено аудио (по избор)</Label>
                <div className="flex gap-2 items-center">
                  <Input ref={fileRef} type="file" accept="audio/*" onChange={onAudioUpload} />
                  {uploadingMediaPct !== null && (
                    <span className="text-xs font-mono text-emerald-400 shrink-0">
                      {uploadingMediaPct}%
                    </span>
                  )}
                </div>
                {customAudioUrl && content.source_type === "hadith" && (
                  <audio controls src={customAudioUrl} className="w-full" />
                )}
              </div>
            </Card>

            <Card className="glass-card p-6 space-y-4 animate-fade-up">
              <div className="flex items-center justify-between">
                <Label className="font-ui" htmlFor="bg">
                  Български превод (можеш да редактираш)
                </Label>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={translating || !content}
                  onClick={async () => {
                    if (!content) return;
                    setTranslating(true);
                    try {
                      const t = await runTranslate({
                        data: {
                          arabic: content.arabic,
                          english: content.english,
                          sourceRef: content.source_ref,
                          ayahBounds: content.ayahBounds,
                        },
                      });
                      setBulgarian(t.bulgarian);
                      if (t.ayahBounds) {
                        content.ayahBounds = t.ayahBounds;
                        setContent({ ...content, ayahBounds: t.ayahBounds });
                      }
                      toast.success("Преведено на български");
                    } catch (err: unknown) {
                      toast.error(err instanceof Error ? err.message : "Грешка при превод");
                    } finally {
                      setTranslating(false);
                    }
                  }}
                >
                  Преведи отново
                </Button>
              </div>
              {translating ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Превеждам…
                </div>
              ) : (
                <Textarea
                  id="bg"
                  rows={10}
                  value={bulgarian}
                  onChange={(e) => {
                    setBulgarian(e.target.value);
                    setNarrationUrl(null);
                    setNarrationTimings(null);
                    clearRendered();
                  }}
                  className="text-base leading-relaxed"
                />
              )}

              {/* PRO Da'wah A/B/C Viral Hook Multiplier (0–2.5s) */}
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Zap className="size-3.5" />
                    A/B/C Да&apos;уа Куки (0–2.5s) — 100% Салафи Мухасаба
                  </span>
                  <span className="text-[11px] text-muted-foreground">Кликни за добавяне отпред</span>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {dawahAbHooks.map((hv) => (
                    <button
                      key={hv.id}
                      type="button"
                      onClick={() => applyDawahHookVariant(hv.hookLineBg, hv.seamlessLoopTailBg)}
                      className="text-left rounded-lg border border-border/60 bg-background/70 hover:border-amber-400/60 p-2.5 transition-all cursor-pointer space-y-0.5"
                    >
                      <div className="text-[11px] font-bold text-amber-400">{hv.labelBg}</div>
                      <div className="text-xs text-foreground/90 leading-snug">„{hv.hookLineBg}“</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Pre-Publish Viral & Salafi Halal Scorecard (0–100) */}
              {dawahScorecard && (
                <div
                  className={`rounded-xl border p-3 space-y-1.5 text-xs ${
                    dawahScorecard.halalGatePassed
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                      : "border-rose-500/50 bg-rose-500/10 text-rose-100"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                    <span className="flex items-center gap-1.5">
                      {dawahScorecard.halalGatePassed ? (
                        <ShieldCheck className="size-4 text-emerald-400" />
                      ) : (
                        <ShieldAlert className="size-4 text-rose-400" />
                      )}
                      {dawahScorecard.summaryBg}
                    </span>
                    <Badge
                      className={
                        dawahScorecard.halalGatePassed
                          ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                          : "bg-rose-500/25 text-rose-200 border-rose-400/50"
                      }
                    >
                      {dawahScorecard.totalScore}/100 • {dawahScorecard.grade}
                    </Badge>
                  </div>
                  {dawahScorecard.blockersBg.length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5 text-rose-200">
                      {dawahScorecard.blockersBg.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {dawahScorecard.halalGatePassed && dawahScorecard.recommendationsBg.length > 0 && (
                    <ul className="list-disc pl-4 space-y-0.5 text-emerald-200/90 text-[11px]">
                      {dawahScorecard.recommendationsBg.slice(0, 2).map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-border/40">
                <div className="space-y-2">
                  <Label className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Метод на рендиране
                  </Label>
                  <Select
                    value={renderMode}
                    onValueChange={(v) => {
                      setRenderMode(v as "client" | "server");
                      clearRendered();
                    }}
                  >
                    <SelectTrigger className="font-ui bg-background/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="server">
                        🎬 Сървърно рендиране (Препоръчано 1080p, Фонов режим за всички устройства)
                      </SelectItem>
                      <SelectItem value="client">
                        💻 Клиентско в браузъра (Чернова / Бърз преглед за PC/Mac)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Позиция на субтитрите
                  </Label>
                  <Select
                    value={captionStyle}
                    onValueChange={(v) => {
                      setCaptionStyle(v as RenderOptions["style"]);
                      clearRendered();
                    }}
                  >
                    <SelectTrigger className="font-ui bg-background/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lower-third">
                        📍 Долна трета (TikTok / Reels Safe Area)
                      </SelectItem>
                      <SelectItem value="centered">🎯 Центриран (В центъра на екрана)</SelectItem>
                      <SelectItem value="minimal">👁️ Минималистичен (Без караоке)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Тема за видеото (заглавие горе на екрана)
                    </Label>
                    <span className="text-[10px] text-muted-foreground">Safe Zone горе</span>
                  </div>
                  <Input
                    value={topic}
                    onChange={(e) => {
                      setTopic(e.target.value);
                      clearRendered();
                    }}
                    placeholder={content?.source_ref ? `напр. Покоят на сърцата (по подразбиране: ${content.source_ref})` : "напр. Покоят на сърцата"}
                    className="font-ui bg-background/60 text-sm"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Вместо името на сурата или хадиса, най-горе на екрана се изписва темата за по-голямо задържане на вниманието.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Вирусен цвят / Тема (Active Karaoke Glow)
                  </Label>
                  <Select
                    value={tiktokTheme}
                    onValueChange={(v) => {
                      setTiktokTheme(
                        v as "hormozi" | "gold" | "emerald" | "neon" | "classic" | "fire" | "box",
                      );
                      clearRendered();
                    }}
                  >
                    <SelectTrigger className="font-ui bg-background/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hormozi">
                        🥇 Hormozi / Злато (#FFD700) — Висок контраст
                      </SelectItem>
                      <SelectItem value="emerald">
                        💎 Изумруд (#32CD32) — Ислямско зелено + Златен акцент
                      </SelectItem>
                      <SelectItem value="neon">✨ Неон (#00FFFF) — Модерен циан</SelectItem>
                      <SelectItem value="classic">
                        ❄️ Класически бял — Минималистичен стил
                      </SelectItem>
                      <SelectItem value="fire">
                        ✨ Оранжев кехлибар (#FF6600) — Изразен акцент
                      </SelectItem>
                      <SelectItem value="box">
                        📦 Box Style (Тъмна подложка за 100% четливост)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Динамика и темп (Pacing Mode)
                  </Label>
                  <Select
                    value={pacingMode}
                    onValueChange={(v) => {
                      setPacingMode(v as "punchy" | "ayah");
                      clearRendered();
                    }}
                  >
                    <SelectTrigger className="font-ui bg-background/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="punchy">
                        🎬 Динамичен темп (2-4 думи на ред — TikTok/Reels)
                      </SelectItem>
                      <SelectItem value="ayah">
                        📖 Пълен аят / дълга фраза — класическо четене
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Позиция (Safe Area Profile)
                  </Label>
                  <Select
                    value={subtitlePosition}
                    onValueChange={(v) => {
                      setSubtitlePosition(v as "tiktok" | "reels" | "shorts" | "center");
                      clearRendered();
                    }}
                  >
                    <SelectTrigger className="font-ui bg-background/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tiktok">📱 TikTok (Горна над долни икони)</SelectItem>
                      <SelectItem value="reels">🎬 Instagram Reels (Оптимизирано)</SelectItem>
                      <SelectItem value="shorts">▶️ YouTube Shorts (Оптимизирано)</SelectItem>
                      <SelectItem value="center">🎯 Център (В средата на екрана)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Караоке анимация
                  </Label>
                  <Select
                    value={subtitleSlicingMode}
                    onValueChange={(v) => {
                      setSubtitleSlicingMode(v as "phrase" | "single");
                      clearRendered();
                    }}
                  >
                    <SelectTrigger className="font-ui bg-background/60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="phrase">
                        ✨ Фразово (2-4 думи с микро-скок на активната)
                      </SelectItem>
                      <SelectItem value="single">
                        ✨ Дума по дума (1 дума на екран — прецизен темп)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-foreground font-ui">
                <span className="font-bold text-emerald-400">🔤 Големи букви (ALL CAPS):</span>
                <span className="text-muted-foreground">Включени заглавие и субтитри с дебел контур и дълбока сянка за 100% четимост в TikTok/Reels.</span>
              </div>

              <div className="pt-3 border-t border-border/40 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAutoAlignSync}
                    disabled={
                      aligningSync || (!customAudioUrl && !narrationUrl && !content?.audioUrl)
                    }
                    className="font-ui border-amber-500/30 text-amber-500 hover:bg-amber-500/10 transition-all shadow-sm"
                  >
                    {aligningSync ? (
                      <Loader2 className="size-3.5 animate-spin mr-1.5" />
                    ) : (
                      <Wand2 className="size-3.5 mr-1.5 text-amber-500" />
                    )}
                    ✨ Авто-синхронизация на таймингите
                  </Button>
                  {narrationTimings && narrationTimings.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowTimingEditor(!showTimingEditor)}
                      className="font-ui text-xs text-muted-foreground hover:text-foreground"
                    >
                      <ScrollText className="size-3.5 mr-1.5" />
                      {showTimingEditor
                        ? "Скрий редактора на думи"
                        : `📝 Редактор на тайминги (${narrationTimings.length} думи)`}
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-ui">
                  <Badge
                    variant="outline"
                    className="font-mono bg-primary/5 text-primary border-primary/20"
                  >
                    1080p • 30 FPS • Pro Karaoke
                  </Badge>
                  <span>Active Word Glow + Pro Outlines</span>
                </div>
              </div>

              {showTimingEditor && narrationTimings && narrationTimings.length > 0 && (
                <div className="mt-3 p-3 rounded-lg bg-background/80 border border-border/50 max-h-56 overflow-y-auto space-y-1.5 font-mono text-xs animate-fade-in">
                  <div className="flex items-center justify-between text-muted-foreground pb-1 border-b border-border/40 font-ui text-[11px]">
                    <span>Дума</span>
                    <span>Начало (s) → Край (s)</span>
                  </div>
                  {narrationTimings.map((t, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 py-0.5 hover:bg-muted/30 px-1 rounded transition-colors"
                    >
                      <input
                        type="text"
                        value={t.word || ""}
                        onChange={(e) => {
                          const next = [...narrationTimings];
                          next[i] = { ...next[i], word: e.target.value };
                          setNarrationTimings(next);
                        }}
                        className="bg-transparent border-none font-medium text-foreground focus:outline-none focus:ring-1 focus:ring-primary rounded px-1 w-32"
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.05"
                          value={t.start}
                          onChange={(e) => {
                            const next = [...narrationTimings];
                            next[i] = { ...next[i], start: parseFloat(e.target.value) || 0 };
                            setNarrationTimings(next);
                          }}
                          className="bg-muted/40 text-right w-16 px-1 rounded border border-border/30 focus:outline-none focus:border-primary"
                        />
                        <span className="text-muted-foreground">→</span>
                        <input
                          type="number"
                          step="0.05"
                          value={t.end}
                          onChange={(e) => {
                            const next = [...narrationTimings];
                            next[i] = { ...next[i], end: parseFloat(e.target.value) || 0 };
                            setNarrationTimings(next);
                          }}
                          className="bg-muted/40 text-right w-16 px-1 rounded border border-border/30 focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}

      {content && (
        <GoogleFlowWorkflowPanel
          title={topic.trim() || content.source_ref || ""}
          script={bulgarian}
          wordTimings={narrationTimings}
          totalDurationSec={
            narrationTimings && narrationTimings.length > 0
              ? narrationTimings[narrationTimings.length - 1].end
              : undefined
          }
          initialOpen={openGoogleFlowByDefault}
          resetKey={googleFlowResetKey}
          rendering={rendering}
          onChange={handleGoogleFlowChange}
          onQuickRender={onRender}
        />
      )}

      {content && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-ui text-emerald-200">
              <span className="inline-block size-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <Sparkles className="size-4 text-amber-300 shrink-0" />
              <span className="font-semibold">
                На живо генерирани фонове за всеки кадър · 0 шаблони · 0 повторения
              </span>
            </div>
            <Badge
              variant="outline"
              className="border-amber-400/40 bg-amber-500/10 text-amber-200 text-[11px] font-ui"
            >
              100% Уникален свят за всяко видео
            </Badge>
          </div>
          <KidsCinemaStoryboardPanel
            title={topic.trim() || content.source_ref || ""}
            script={bulgarian}
            durationSec={
              narrationTimings && narrationTimings.length > 0
                ? narrationTimings[narrationTimings.length - 1].end
                : undefined
            }
            value={kidsCinema}
            onChange={handleKidsCinemaChange}
          />
        </div>
      )}

      {content && (
        <Card className="glass-card mt-6 p-6 space-y-4 animate-fade-up">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="text-2xl">Стокови видеа от Pexels (1080p / 30 FPS)</h2>
              <p className="font-ui text-sm text-muted-foreground">
                AI чете текста и подбира визуално подходящи вертикални видео кадри. Без хора,
                животни или религиозни символи.
              </p>
            </div>
            <div className="flex gap-2 items-center flex-wrap">
              <Input
                value={pexelsQuery}
                onChange={(e) => setPexelsQuery(e.target.value)}
                placeholder="напр. mountain sunset"
                className="w-48 font-ui"
              />
              <Select
                value={String(minPexelsDuration)}
                onValueChange={(v) => setMinPexelsDuration(Number(v))}
              >
                <SelectTrigger className="w-[140px] font-ui">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">Мин. 15 сек.</SelectItem>
                  <SelectItem value="30">Мин. 30 сек.</SelectItem>
                  <SelectItem value="45">Мин. 45 сек.</SelectItem>
                  <SelectItem value="60">Мин. 60 сек.</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="secondary"
                onClick={() => onPexelsVideoSearch()}
                disabled={pexelsVideosLoading}
              >
                {pexelsVideosLoading ? (
                  <Loader2 className="size-4 animate-spin mr-1" />
                ) : (
                  <Film className="size-4 mr-1" />
                )}
                {pexelsVideos.length ? "Видеа отново" : "Търси видеа"}
              </Button>
              <Button onClick={onAutoPickPexelsVideo} disabled={pexelsVideosLoading}>
                {pexelsVideosLoading ? (
                  <Loader2 className="size-4 animate-spin mr-1" />
                ) : (
                  <Sparkles className="size-4 mr-1" />
                )}
                Авто-избор
              </Button>
              <Button
                variant="outline"
                className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10"
                onClick={handleFetchMultiScene}
                disabled={multiSceneLoading || pexelsVideosLoading}
              >
                {multiSceneLoading ? (
                  <Loader2 className="size-4 animate-spin mr-1" />
                ) : (
                  <Film className="size-4 mr-1" />
                )}
                🎬 Контекстни B-Roll сцени (според текста)
              </Button>
              <input
                ref={customBgFileRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm,image/png,image/jpeg,image/webp"
                onChange={onCustomBgMediaUpload}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                className="border-emerald-500/45 text-emerald-300 hover:bg-emerald-500/10"
                disabled={uploadingMediaPct !== null}
                onClick={() => customBgFileRef.current?.click()}
              >
                {uploadingMediaPct !== null ? (
                  <Loader2 className="size-4 animate-spin mr-1" />
                ) : (
                  <Upload className="size-4 mr-1" />
                )}
                {uploadingMediaPct !== null
                  ? `Качване ${uploadingMediaPct}%...`
                  : "Качи собствен Халал фон"}
              </Button>
            </div>
          </div>

          {multiSceneSegments.length > 0 && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-2">
              <div className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <Film className="size-3.5" />
                Контекстна смяна на фоновете според думите в текста ({multiSceneSegments.length} сцени):
              </div>
              <div className="flex flex-wrap gap-2">
                {multiSceneSegments.map((seg, i) => (
                  <div
                    key={`${seg.conceptId}-${i}`}
                    className="text-[11px] bg-background/80 border border-border/60 rounded-md px-2.5 py-1 flex items-center gap-2"
                  >
                    <span className="font-mono text-amber-400 font-semibold">
                      {seg.start.toFixed(1)}s–{seg.end.toFixed(1)}s
                    </span>
                    <span className="font-medium text-foreground">{seg.theme}</span>
                    <span className="text-muted-foreground truncate max-w-[180px]">
                      „{seg.textSnippet}“
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(pexelsTheme || pexelsTried.length > 0) && (
            <div className="flex items-center gap-2 flex-wrap text-xs font-ui">
              {pexelsTheme && <Badge variant="secondary">Тема: {pexelsTheme}</Badge>}
              {pexelsTried.map((q) => (
                <Badge
                  key={q}
                  variant={q === pexelsQuery ? "default" : "outline"}
                  className="font-mono"
                >
                  {q}
                </Badge>
              ))}
              {pexelsTheme && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onRotateTheme}
                  disabled={pexelsVideosLoading}
                  className="h-6"
                >
                  Друга тема
                </Button>
              )}
            </div>
          )}

          {pexelsVideos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-2">
              {pexelsVideos.map((v) => {
                const isActive = bgVideoUrl === v.link;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onPickPexelsVideo(v)}
                    className={`relative aspect-[9/16] overflow-hidden rounded-md border transition ${isActive ? "ring-2 ring-primary border-primary" : "hover:border-primary/60"}`}
                  >
                    {v.poster ? (
                      <img
                        src={v.poster}
                        alt=""
                        className="size-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="size-full bg-muted" />
                    )}
                    <span className="absolute top-1 left-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1">
                      <Film className="size-3" />
                      {v.duration}s
                    </span>
                    <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] px-1 py-0.5 truncate text-left">
                      {v.photographer}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {content && bulgarian && !translating && (
        <Card className="glass-card mt-6 p-6 space-y-4 animate-fade-up">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-2xl">Преглед и рендиране</h2>
                <Badge
                  variant="outline"
                  className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300 font-ui text-xs py-0.5 px-2.5 flex items-center gap-1.5"
                >
                  <span className="inline-block size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  На живо генерирани фонове за всеки кадър · 0 шаблони · 0 повторения
                </Badge>
              </div>
              <p className="font-ui text-sm text-muted-foreground">
                TikTok / Reels формат 1080×1920 (60 FPS сървърен майстор) — видео със синхронизиран караоке превод и живи уникални сцени.
              </p>
            </div>
            <div className="flex gap-2 flex-wrap items-center">
              {/* Safe Zone Overlay Toggle & Platform Switcher */}
              <Button
                variant={showSafeZones ? "default" : "outline"}
                size="sm"
                onClick={() => setShowSafeZones(!showSafeZones)}
                className={
                  showSafeZones
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
                    : "border-border/60 text-muted-foreground hover:text-foreground cursor-pointer"
                }
                title="Превключи Safe Zone водачи (TikTok / Reels / Shorts)"
              >
                <Shield className="size-3.5 mr-1.5" />
                {showSafeZones ? "Скрий Safe Zone" : "Safe Zone водачи"}
              </Button>

              {showSafeZones && (
                <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg border border-border/40 text-xs">
                  {(["tiktok", "reels", "shorts"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSubtitlePosition(p)}
                      className={`px-2 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                        subtitlePosition === p
                          ? "bg-primary text-primary-foreground shadow-xs font-bold"
                          : "text-muted-foreground hover:text-foreground hover:bg-background/40"
                      }`}
                    >
                      {p === "tiktok" ? "TikTok" : p === "reels" ? "Reels" : "Shorts"}
                    </button>
                  ))}
                </div>
              )}

              <Button variant="secondary" onClick={onRender} disabled={rendering}>
                {rendering ? (
                  <Loader2 className="size-4 animate-spin mr-1" />
                ) : (
                  <Film className="size-4 mr-1" />
                )}
                {renderedUrl ? "Рендирай отново" : "Рендирай видео"}
              </Button>
              {renderedUrl ? (
                <>
                  <Button variant="outline" onClick={onDownload}>
                    <Download className="size-4 mr-1" />
                    Свали .{renderedExt}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      const title = content?.source_ref || "Ислямска Мъдрост";
                      const text = formatViralSocialCaption(title, content?.bulgarian || bulgarian);
                      copyToClipboardFallback(text);
                    }}
                    className="border-teal-500/40 text-teal-400 hover:bg-teal-500/10 cursor-pointer"
                  >
                    <Copy className="size-4 mr-1" />
                    TikTok Текст
                  </Button>
                  <Button
                    variant="outline"
                    onClick={async () => {
                      try {
                        setGeneratingThumb(true);
                        const title = content?.source_ref || "Ислямска Мъдрост";
                        toast.message("Генериране на професионална вайръл корица (Thumbnail)...");
                        const res = await generateViralThumbnail({ data: { title } });
                        const a = document.createElement("a");
                        a.href = res.dataUrl;
                        a.download = `${sanitizeFilename(title)}_thumbnail.jpg`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                        toast.success("Вайръл корицата е свалена успешно!");
                      } catch (err) {
                        toast.error("Грешка при създаване на корица");
                      } finally {
                        setGeneratingThumb(false);
                      }
                    }}
                    disabled={generatingThumb}
                    className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10 cursor-pointer"
                  >
                    {generatingThumb ? (
                      <Loader2 className="size-4 mr-1 animate-spin" />
                    ) : (
                      <ImageIcon className="size-4 mr-1" />
                    )}
                    Корица
                  </Button>
                </>
              ) : null}
            </div>
          </div>
          {(renderedUrl || bgVideoUrl || bgUrl) && (
            <div
              ref={previewRef}
              className="grid gap-4 md:grid-cols-[360px_1fr] items-start scroll-mt-24"
            >
              <div className="flex flex-col">
                <div
                  id="video-preview-container"
                  className="relative bg-black rounded-lg border group [&:fullscreen]:flex [&:fullscreen]:items-center [&:fullscreen]:justify-center [&:fullscreen]:border-none"
                >
                  <style>{`
                    #video-preview-container:fullscreen .preview-inner {
                      height: 100vh !important;
                      width: calc(100vh * 9 / 16) !important;
                      max-width: 100vw !important;
                    }
                  `}</style>
                  <div className="preview-inner @container relative w-full aspect-[9/16] overflow-hidden [container-type:inline-size]">
                    {/* Fullscreen Button */}
                    <button
                      type="button"
                      onClick={() => {
                        const el = document.getElementById("video-preview-container");
                        if (el) {
                          if (document.fullscreenElement) document.exitFullscreen();
                          else el.requestFullscreen();
                        }
                      }}
                      className="absolute top-2 right-2 z-50 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                      title="Цял екран"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
                      </svg>
                    </button>

                    {renderedUrl && renderedKind === "video" ? (
                      <video
                        key={renderedUrl}
                        src={renderedUrl}
                        controls
                        playsInline
                        preload="metadata"
                        className="size-full object-contain"
                      />
                    ) : renderedUrl ? (
                      <img
                        key={renderedUrl}
                        src={renderedUrl}
                        alt="Готова снимка"
                        className="size-full object-contain"
                      />
                    ) : (
                      <>
                        {(() => {
                          if (multiSceneUrls && multiSceneUrls.length > 1) {
                            let activeIdx = 0;
                            if (multiSceneSegments && multiSceneSegments.length > 0) {
                              const segIdx = multiSceneSegments.findIndex(
                                (s) => previewTime >= s.start && previewTime <= s.end,
                              );
                              if (segIdx >= 0) {
                                const segUrl = multiSceneSegments[segIdx].url;
                                const urlIdx = multiSceneUrls.indexOf(segUrl);
                                activeIdx = urlIdx >= 0 ? urlIdx : segIdx % multiSceneUrls.length;
                              } else {
                                activeIdx = multiSceneUrls.length - 1;
                              }
                            } else {
                              const scenes = segmentScriptIntoSemanticScenes(
                                bulgarian,
                                narrationTimings ?? undefined,
                              );
                              const segIdx = scenes.findIndex(
                                (s) => previewTime >= s.start && previewTime <= s.end,
                              );
                              activeIdx =
                                segIdx >= 0
                                  ? segIdx % multiSceneUrls.length
                                  : Math.floor(previewTime / 4.5) % multiSceneUrls.length;
                            }
                            return multiSceneUrls.map((url, idx) => (
                              <video
                                key={`${url}-${idx}`}
                                id={`bg-preview-video-${idx}`}
                                className={`bg-preview-video absolute inset-0 size-full object-cover transition-opacity duration-500 ${activeIdx === idx ? "opacity-100 z-10" : "opacity-0 z-0"}`}
                                src={url}
                                controls={false}
                                playsInline
                                loop
                                autoPlay
                                muted
                              />
                            ));
                          } else if (bgVideoUrl) {
                            return (
                              <video
                                key={bgVideoUrl}
                                id="bg-preview-video"
                                className="bg-preview-video absolute inset-0 size-full object-cover z-10"
                                src={bgVideoUrl}
                                controls={false}
                                playsInline
                                loop
                                autoPlay
                                muted
                              />
                            );
                          } else if (bgUrl) {
                            return (
                              <img
                                src={bgUrl}
                                alt="Избран фон"
                                className="absolute inset-0 size-full object-cover z-10"
                              />
                            );
                          }
                          return null;
                        })()}

                        {/* Safe Zone Visual Overlay Guide */}
                        <SafeZoneOverlayGuide profile={subtitlePosition} visible={showSafeZones} />

                        {/* Live Preview Overlay */}
                        <div className="absolute inset-0 pointer-events-none z-20">
                          {/* Dark overlay for readability */}
                          <div className="absolute inset-0 bg-black/20" />

                          {/* Reference / Topic Text Overlay positioned at SAFE_TOP (15.6%) */}
                          {(topic || content?.source_ref) && (
                            <div className="absolute top-[15.6%] inset-x-0 text-center px-4 z-10 pointer-events-none">
                              <p
                                className="text-white font-extrabold tracking-wide uppercase"
                                style={{
                                  fontSize: "clamp(12px, 3.8cqi, 20px)",
                                  lineHeight: 1.25,
                                  textShadow:
                                    "2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 0 4px 14px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.85)",
                                }}
                              >
                                {(() => {
                                  const raw = (topic || content?.source_ref || "")
                                    .replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "")
                                    .trim()
                                    .toUpperCase();
                                  const words = raw.split(/\s+/).filter(Boolean);
                                  if (words.length >= 2) {
                                    let bestIdx = 1;
                                    let minDiff = Infinity;
                                    for (let i = 1; i < words.length; i++) {
                                      const l1 = words.slice(0, i).join(" ");
                                      const l2 = words.slice(i).join(" ");
                                      const diff = Math.abs(l1.length - l2.length);
                                      if (diff < minDiff) {
                                        minDiff = diff;
                                        bestIdx = i;
                                      }
                                    }
                                    return (
                                      <>
                                        <span className="block">{words.slice(0, bestIdx).join(" ")}</span>
                                        <span className="block">{words.slice(bestIdx).join(" ")}</span>
                                      </>
                                    );
                                  }
                                  return raw;
                                })()}
                              </p>
                            </div>
                          )}

                          {/* Subtitle text: dynamically positioned (Center 50% vs Lower-Third 72%) */}
                          <div
                            className={`absolute inset-x-0 -translate-y-1/2 text-center pointer-events-none px-6 z-10 transition-all duration-300 ${
                              subtitlePosition === "center" ? "top-[50%]" : "top-[72%]"
                            }`}
                          >
                            <p
                              className="text-white font-extrabold leading-tight break-words uppercase"
                              style={{
                                fontSize: "clamp(18px, 6.8cqi, 36px)",
                                textShadow:
                                  "2.5px 2.5px 0 #000, -2.5px -2.5px 0 #000, 2.5px -2.5px 0 #000, -2.5px 2.5px 0 #000, 0 4px 16px rgba(0,0,0,0.95), 0 0 10px rgba(0,0,0,0.85)",
                              }}
                            >
                              {(() => {
                                const activeTimings =
                                  narrationTimings ||
                                  (content?.wordSegments && bulgarian
                                    ? [
                                        {
                                          start: 0,
                                          end: 10,
                                          word: bulgarian.substring(0, 50) + "...",
                                        },
                                      ]
                                    : null);
                                if (activeTimings && activeTimings.length > 0) {
                                  const themeColor =
                                    tiktokTheme === "emerald"
                                      ? "#32CD32"
                                      : tiktokTheme === "neon"
                                        ? "#00FFFF"
                                        : tiktokTheme === "fire"
                                          ? "#FF6B00"
                                          : tiktokTheme === "box"
                                            ? "#FF3B30"
                                            : tiktokTheme === "classic"
                                              ? "#FFFFFF"
                                              : "#FFB700";

                                  if (subtitleSlicingMode === "single") {
                                    const currentWord = activeTimings.find(
                                      (t) => previewTime >= t.start && previewTime <= t.end,
                                    );
                                    if (currentWord && currentWord.word) {
                                      return (
                                        <span style={{ color: themeColor }}>{currentWord.word.toUpperCase()}</span>
                                      );
                                    }
                                    return "";
                                  }

                                  // Phrase mode: group into 2-line balanced sentences with contiguous timing
                                  type PreviewPhrase = {
                                    words: { word: string; start: number; end: number; globalIdx: number }[];
                                    start: number;
                                    end: number;
                                    lines: string[];
                                  };

                                  const phrases: PreviewPhrase[] = [];
                                  let cur: { word: string; start: number; end: number; globalIdx: number }[] = [];
                                  const flushPhrase = () => {
                                    if (!cur.length) return;
                                    const pWords = cur.map((w) => w.word.toUpperCase());
                                    const lines =
                                      pWords.length >= 2
                                        ? balanceWordsIntoTwoLines(pWords, 68, 640)
                                        : wrapTextToSafeWidth(pWords, 68, 640);
                                    phrases.push({
                                      words: cur,
                                      start: cur[0].start,
                                      end: cur[cur.length - 1].end,
                                      lines,
                                    });
                                    cur = [];
                                  };

                                  const MAX_WORDS = 7;
                                  const MIN_CLAUSE = 2;
                                  for (let i = 0; i < activeTimings.length; i++) {
                                    const item = activeTimings[i];
                                    const w = (item.word || "").toUpperCase();
                                    
                                    const pWordsTest = [...cur.map(x => x.word.toUpperCase()), w];
                                    const testLines = wrapTextToSafeWidth(pWordsTest, 68, 640);
                                    if (testLines.length > 2 && cur.length > 0) {
                                      flushPhrase();
                                    }

                                    if (cur.length >= MIN_CLAUSE && i > 0 && item.start - activeTimings[i - 1].end >= 0.65) {
                                      flushPhrase();
                                    }
                                    cur.push({ ...item, word: w, globalIdx: i });
                                    
                                    const isSentenceEnd = /[.!?…]$/.test(w);
                                    const isClauseBreak = /[,;:—]$/.test(w) && cur.length >= MIN_CLAUSE;
                                    if ((isSentenceEnd && cur.length >= 2) || isClauseBreak || cur.length >= MAX_WORDS) {
                                      flushPhrase();
                                    }
                                  }
                                  flushPhrase();

                                  // Seamless contiguous timing: eliminate blank pauses between sentences
                                  for (let i = 0; i < phrases.length - 1; i++) {
                                    phrases[i].end = phrases[i + 1].start;
                                  }
                                  if (phrases.length > 0) {
                                    phrases[phrases.length - 1].end = Math.max(
                                      phrases[phrases.length - 1].end + 2.0,
                                      phrases[phrases.length - 1].start + 2.5,
                                    );
                                  }

                                  // Pick active phrase
                                  let activePhrase = phrases.find(
                                    (p) => previewTime >= p.start && previewTime < p.end,
                                  );
                                  if (!activePhrase && phrases.length > 0) {
                                    if (previewTime <= phrases[0].start) {
                                      activePhrase = phrases[0];
                                    } else if (previewTime >= phrases[phrases.length - 1].end) {
                                      activePhrase = phrases[phrases.length - 1];
                                    }
                                  }

                                  if (activePhrase) {
                                    let wordCounter = 0;
                                    return (
                                      <span className="block text-center">
                                        {activePhrase.lines.map((lineText, lIdx) => {
                                          const lineTokens = lineText.split(/\s+/).filter(Boolean);
                                          return (
                                            <span key={lIdx} className="block">
                                              {lineTokens.map((token, tIdx) => {
                                                const wordIdxInPhrase = wordCounter++;
                                                const wordObj = activePhrase!.words[wordIdxInPhrase];
                                                const isActive =
                                                  wordObj &&
                                                  previewTime >= wordObj.start &&
                                                  previewTime <= wordObj.end;
                                                return (
                                                  <span
                                                    key={tIdx}
                                                    style={{
                                                      color: isActive ? themeColor : "#FFFFFF",
                                                      textShadow: isActive
                                                        ? `2.5px 2.5px 0 #000, -2.5px -2.5px 0 #000, 2.5px -2.5px 0 #000, -2.5px 2.5px 0 #000, 0 0 18px ${themeColor}, 0 4px 16px rgba(0,0,0,0.95)`
                                                        : undefined,
                                                      fontWeight: isActive ? 900 : 800,
                                                    }}
                                                  >
                                                    {token.toUpperCase()}
                                                    {tIdx < lineTokens.length - 1 ? " " : ""}
                                                  </span>
                                                );
                                              })}
                                            </span>
                                          );
                                        })}
                                      </span>
                                    );
                                  }

                                  return bulgarian ? bulgarian.substring(0, 40).toUpperCase() + "..." : "";
                                }

                                if (bulgarian) {
                                  const clean = bulgarian.replace(/<[^>]+>/g, "").trim();
                                  const firstSentence = (clean.split(/[.!?…\n]/)[0] || clean.substring(0, 40)).toUpperCase();
                                  const words = firstSentence.split(/\s+/).filter(Boolean).slice(0, 8);
                                  const lines =
                                    words.length >= 2
                                      ? balanceWordsIntoTwoLines(words, 68, 600)
                                      : [words.join(" ")];
                                  return (
                                    <span className="block text-center uppercase font-extrabold">
                                      {lines.map((line, idx) => (
                                        <span key={idx} className="block text-white">
                                          {line.toUpperCase()}
                                        </span>
                                      ))}
                                    </span>
                                  );
                                }
                                return "";
                              })()}
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* DOCKED AUDIO CONTROLLER: Dedicated transport bar positioned below the 9:16 frame */}
                {(customAudioUrl || narrationUrl || content?.audioUrl) && (
                  <div className="mt-3 p-3.5 bg-card/90 backdrop-blur border border-border/50 rounded-xl shadow-xs space-y-2 font-ui">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-medium text-foreground">
                        <Volume2 className="size-3.5 text-primary" />
                        <span>Аудио възпроизвеждане & Караоке синхрон</span>
                      </div>
                      <span className="font-mono text-[11px] bg-muted/80 text-muted-foreground px-2 py-0.5 rounded border border-border/40">
                        {previewTime.toFixed(1)}s
                      </span>
                    </div>
                    <audio
                      ref={audioPreviewRef}
                      src={customAudioUrl || narrationUrl || content?.audioUrl || undefined}
                      controls
                      controlsList="nodownload noplaybackrate"
                      onTimeUpdate={(e) => setPreviewTime(e.currentTarget.currentTime)}
                      onPlay={() => {
                        document
                          .querySelectorAll<HTMLVideoElement>(".bg-preview-video")
                          .forEach((v) => v.play().catch(() => {}));
                      }}
                      onPause={() => {
                        document
                          .querySelectorAll<HTMLVideoElement>(".bg-preview-video")
                          .forEach((v) => v.pause());
                      }}
                      className="w-full h-8 [&::-webkit-media-controls-panel]:bg-transparent"
                    />
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>✨ Управлява караоке анимацията и смяната на сцените</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (audioPreviewRef.current) {
                            audioPreviewRef.current.currentTime = 0;
                            setPreviewTime(0);
                            audioPreviewRef.current.play().catch(() => {});
                          }
                        }}
                        className="text-primary hover:underline flex items-center gap-1 cursor-pointer font-medium"
                      >
                        <RotateCcw className="size-3" />
                        Отначало
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <div className="font-ui text-sm space-y-2">
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {renderedUrl ? "Финална композиция (1080p60 • C2/C∞ Плавност)" : "Избрано стоково видео"}
                </p>
                {bgPrompt && <p className="text-muted-foreground">{bgPrompt}</p>}
                <p className="text-xs text-muted-foreground">
                  Ако на iPhone не се сваля автоматично, натисни Share и избери Save to Files.
                </p>
              </div>
            </div>
          )}
          {!bgVideoUrl && !bgUrl && !renderedUrl && (
            kidsCinema.enabled ? (
              <p className="font-ui text-sm text-emerald-300/90 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 flex items-center gap-2">
                <ShieldCheck className="size-4 text-emerald-400 shrink-0" />
                <span>
                  Активен режим <strong>Sabr 2D Минималистична Анимация (1080p60 — 100% 2D Халал)</strong>:{" "}
                  {kidsCinema.plan
                    ? `${kidsCinema.plan.shots.length} уникални 2D кадъра (C2/C∞ кинематика и Catmull-Rom физика) ще се рендират директно на сървъра.`
                    : "352 уникални 2D @sabr.stories4 свята, 54 действия, 76 осветления и 67 кино-прехода с C2/C∞ 60fps плавност ще се планират и рендират автоматично на сървъра."}
                </span>
              </p>
            ) : (
              <p className="font-ui text-sm text-muted-foreground flex items-center gap-2">
                <Upload className="size-4" /> Избери стоково видео от Pexels по-горе, преди да
                рендираш.
              </p>
            )
          )}
        </Card>
      )}
    </div>
  );
}
