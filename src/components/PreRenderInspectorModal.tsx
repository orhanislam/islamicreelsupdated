import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { SafeZoneOverlayGuide } from "@/components/SafeZoneOverlayGuide";
import { evaluateViralRetentionScore } from "@/lib/viral-strategy";
import { detectAndHealSalafiTheologicalDeviations } from "@/lib/theological-sanitizer";
import {
  buildEnrichedWordSyncTimeline,
  createSceneWordSyncController,
  synthesizeWordTimingsFromText,
} from "@/lib/word-sync-timeline";
import {
  drawFlubberMorphBadge,
  drawRoughScholarlySketch,
  type LiveVisualAccentStyle,
} from "@/lib/live-word-animator";
import {
  buildSyntheticProsodyTimelineFromWords,
  sampleProsodyAt,
} from "@/lib/tts-prosody-analyzer";
import { buildVideoActingCueSheets } from "@/lib/word-acting-director";
import {
  applyTargetIKAndProsodyToRig,
  drawArticulatedKinematicsPerson,
  evaluateActingCueSheetAt,
  requiresSymbolicOnlyAction,
} from "@/lib/real-action-animator";
import { MOTION_PALETTES } from "@/lib/motion-graphics-director";
import type { VideoProposal } from "@/lib/assistant.functions";
import {
  Film,
  ShieldCheck,
  Sparkles,
  Eye,
  Volume2,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";

function extractPreviewBadge(rawTitle: string): string | null {
  const m = rawTitle.match(/\[([^\]]{3,52})\]/);
  if (m) return m[1].replace(/[\[\]]/g, "").trim().toUpperCase();
  return null;
}

function cleanPreviewTopBanner(rawTitle: string): string {
  return rawTitle
    .replace(/^\[[^\]]+\]\s*/, "")
    .replace(/^["„“'«»\s:\-–—]+|["„“'«»\s:\-–—]+$/g, "")
    .trim()
    .toUpperCase();
}

function hasQuranReference(rawTitle: string, proposal?: Partial<VideoProposal>): boolean {
  if (proposal?.surah && proposal?.ayah) return true;
  if (/хадис|бухари|муслим|тирмизи|науауи/i.test(rawTitle)) return false;
  return /(?:коран|сура|quran)?[^\d]{0,20}(\d{1,3})\s*:\s*(\d{1,3})/i.test(rawTitle);
}

export interface PreRenderInspectorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  proposal: VideoProposal | null;
  onConfirmRender: (updatedProposal: VideoProposal) => void;
  isRendering?: boolean;
}

export function PreRenderInspectorModal({
  open,
  onOpenChange,
  proposal,
  onConfirmRender,
  isRendering = false,
}: PreRenderInspectorModalProps) {
  const [title, setTitle] = useState("");
  const [hookQuestion, setHookQuestion] = useState("");
  const [hookContext, setHookContext] = useState("");
  const [dalilText, setDalilText] = useState("");
  const [explanation, setExplanation] = useState("");
  const [actionStep, setActionStep] = useState("");

  const [tiktokTheme, setTiktokTheme] = useState<"hormozi" | "emerald" | "neon" | "classic">("hormozi");
  const [showCitationPill, setShowCitationPill] = useState(true);
  const [showRetentionProgressBar, setShowRetentionProgressBar] = useState(true);
  const [brandHandle, setBrandHandle] = useState("@orhan.islam");
  const [includeQuranRecitationIntro, setIncludeQuranRecitationIntro] = useState(false);
  const [quranReciter, setQuranReciter] = useState<"dosari" | "alafasy">("dosari");

  const [safeZoneProfile, setSafeZoneProfile] = useState<"tiktok" | "reels" | "shorts" | "off">("tiktok");
  const [liveAccentStyle, setLiveAccentStyle] = useState<LiveVisualAccentStyle>("noor_gold");
  const [isPlayingPreview, setIsPlayingPreview] = useState(true);
  const [previewProgress, setPreviewProgress] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    if (!proposal) return;
    setTitle(proposal.title || "");
    setHookQuestion(proposal.scriptWorkflow?.hookQuestion || "");
    setHookContext(proposal.scriptWorkflow?.hookContext || "");
    setDalilText(proposal.scriptWorkflow?.dalilText || proposal.fullDalilText || "");
    setExplanation(proposal.scriptWorkflow?.explanation || proposal.summaryBg || "");
    setActionStep(proposal.scriptWorkflow?.actionStep || "");
    setTiktokTheme(proposal.tiktokTheme || "hormozi");
    setShowCitationPill(proposal.showCitationPill !== false);
    setShowRetentionProgressBar(proposal.showRetentionProgressBar !== false);
    setBrandHandle(proposal.brandHandle ?? "@orhan.islam");
    setIncludeQuranRecitationIntro(Boolean(proposal.includeQuranRecitationIntro));
    setQuranReciter(proposal.quranReciter || "dosari");
    setLiveAccentStyle(((proposal as any).liveAccentStyle as LiveVisualAccentStyle) || "noor_gold");
    progressRef.current = 0;
    setPreviewProgress(0);
    setIsPlayingPreview(true);
  }, [proposal, open]);

  const retentionEval = useMemo(
    () =>
      evaluateViralRetentionScore({
        title,
        hookQuestion,
        hookContext,
        dalilText,
        explanation,
        actionStep,
      }),
    [title, hookQuestion, hookContext, dalilText, explanation, actionStep],
  );

  const theologyCheck = useMemo(() => {
    const combined = `${title} ${hookQuestion} ${hookContext} ${dalilText} ${explanation} ${actionStep}`;
    return detectAndHealSalafiTheologicalDeviations(combined);
  }, [title, hookQuestion, hookContext, dalilText, explanation, actionStep]);

  const isQuranCapable = useMemo(
    () => hasQuranReference(title, proposal || undefined),
    [title, proposal],
  );

  const citationBadge = useMemo(() => extractPreviewBadge(title), [title]);
  const topBannerUpper = useMemo(() => cleanPreviewTopBanner(title), [title]);

  const previewStages = useMemo(
    () => [
      { id: "hook", label: "01 КУКА", badge: "МУХАСАБА", text: hookQuestion || "Защо сърцето губи покой?" },
      { id: "dalil", label: "02 ДАЛИЛ", badge: citationBadge || "САХИХ ДАЛИЛ", text: dalilText || hookContext || "При споменаването на Аллах сърцата намират покой" },
      { id: "sharh", label: "03 ШАРХ", badge: "3-СЛОЙНО ОБЯСНЕНИЕ", text: explanation || "Истинският покой идва единствено от чистия Таухид" },
      { id: "action", label: "04 ДУА", badge: "НАПЪТСТВИЕ & ЛУУП", text: actionStep || "Направете искрена дуа още сега" },
    ],
    [hookQuestion, hookContext, dalilText, explanation, actionStep, citationBadge],
  );

  const activeStageIdx = Math.min(3, Math.floor(previewProgress * 4));
  const activeStage = previewStages[activeStageIdx] || previewStages[0];

  const previewWords = useMemo(() => {
    const wordsAll = String(activeStage.text || "")
      .replace(/^Обяснение:\s*/i, "")
      .toUpperCase()
      .split(/\s+/)
      .filter(Boolean);
    const localU = (previewProgress * 4) % 1;
    const chunkCount = Math.max(1, Math.ceil(wordsAll.length / 6));
    const chunkIdx = Math.min(chunkCount - 1, Math.floor(localU * chunkCount));
    const sample = wordsAll.slice(chunkIdx * 6, chunkIdx * 6 + 6);
    const activeWordInChunk = Math.min(
      Math.max(0, sample.length - 1),
      Math.floor(((localU * chunkCount) % 1) * Math.max(1, sample.length)),
    );
    const mid = Math.ceil(sample.length / 2);
    return {
      line1: sample.slice(0, mid),
      line2: sample.slice(mid),
      activeWordInChunk,
      mid,
    };
  }, [activeStage.text, previewProgress]);

  const previewWordCtrl = useMemo(() => {
    const fullScript = [hookQuestion, hookContext, dalilText, explanation, actionStep]
      .filter(Boolean)
      .join(" ");
    const synth = synthesizeWordTimingsFromText(fullScript || "Коран и Сунна носят светлина и покой в сърцето", 0, 16);
    const enriched = buildEnrichedWordSyncTimeline(synth, undefined, 16);
    const prosody = buildSyntheticProsodyTimelineFromWords(synth, 16, 60);
    const symOnly = requiresSymbolicOnlyAction(fullScript, title);
    const cueMap = buildVideoActingCueSheets({
      scenes: [
        {
          index: 0,
          startSec: 0,
          endSec: 16,
          durationSec: 16,
          spokenText: fullScript || "Коран и Сунна носят светлина и покой в сърцето",
          worldKey: "preview_stage",
          symbolicOnly: symOnly,
        },
      ],
      wordTimings: synth,
      totalDurationSec: 16,
    });
    return {
      ctrl: createSceneWordSyncController(enriched, 0, 16, fullScript),
      prosody,
      cueSheet: cueMap.get(0),
      symbolicOnly: symOnly,
    };
  }, [hookQuestion, hookContext, dalilText, explanation, actionStep, title]);

  useEffect(() => {
    progressRef.current = previewProgress;
  }, [previewProgress]);

  // 60fps Live HTML5 Canvas Salafi Cinema + Kalima-Sync Flubber/Rough.js Preview Engine
  useEffect(() => {
    if (!open) return;
    let rafId = 0;
    let lastTs = performance.now();
    let uiSyncAcc = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      if (isPlayingPreview) {
        progressRef.current = (progressRef.current + dt / 16) % 1;
        uiSyncAcc += dt;
        if (uiSyncAcc >= 0.08) {
          uiSyncAcc = 0;
          setPreviewProgress(progressRef.current);
        }
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        const W = canvas.width;
        const H = canvas.height;
        const t = now / 1000;
        const p = progressRef.current;
        const virtualSec = p * 16;

        // 1. Style-Adaptive Background (3D Sapphire Night / Dan Koe Minimalist Contrast / Parchment Ink)
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        if (liveAccentStyle === "dan_koe_contrast") {
          sky.addColorStop(0, "#030407");
          sky.addColorStop(1, "#080B12");
        } else if (liveAccentStyle === "parchment_ink") {
          sky.addColorStop(0, "#14100B");
          sky.addColorStop(0.6, "#1E1710");
          sky.addColorStop(1, "#0B0906");
        } else {
          sky.addColorStop(0, "#050B18");
          sky.addColorStop(0.58, "#0A162B");
          sky.addColorStop(1, "#04070E");
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // 2. Subtle Twinkling Stars
        for (let i = 0; i < 18; i++) {
          const sx = ((i * 73) % (W - 24)) + 12;
          const sy = ((i * 41) % Math.round(H * 0.48)) + 20;
          const twWave = 0.5 + 0.5 * Math.sin(t * 1.6 + i);
          const tw = 0.25 + 0.55 * twWave * twWave;
          ctx.fillStyle = `rgba(255, 244, 214, ${tw.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, i % 3 === 0 ? 1.6 : 1.0, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3. Volumetric Golden Noor Rays from Sanctuary Horizon
        const groundY = H * 0.65;
        const rayGrad = ctx.createRadialGradient(W * 0.5, groundY - 40, 8, W * 0.5, groundY - 40, W * 0.72);
        rayGrad.addColorStop(0, liveAccentStyle === "dan_koe_contrast" ? "rgba(255,255,255,0.14)" : "rgba(245, 199, 107, 0.28)");
        rayGrad.addColorStop(0.5, "rgba(52, 211, 153, 0.08)");
        rayGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = rayGrad;
        ctx.fillRect(0, 0, W, H);

        // 4. 3D Perspective Courtyard Floor Grid
        ctx.save();
        ctx.strokeStyle = liveAccentStyle === "dan_koe_contrast" ? "rgba(255,255,255,0.12)" : "rgba(245, 199, 107, 0.16)";
        ctx.lineWidth = 1;
        for (let k = -4; k <= 4; k++) {
          ctx.beginPath();
          ctx.moveTo(W * 0.5 + k * 14, groundY);
          ctx.lineTo(W * 0.5 + k * 95, H);
          ctx.stroke();
        }
        for (let r = 1; r <= 4; r++) {
          const fy = groundY + (H - groundY) * Math.pow(r / 4, 1.8);
          ctx.beginPath();
          ctx.moveTo(0, fy);
          ctx.lineTo(W, fy);
          ctx.stroke();
        }
        ctx.restore();

        // 5. LIVE KALIMA-SYNC 5.0 + HAYAH-STAGE 6.0 WORD-LOCKED ACTING & REACTIVE STAGE!
        const prosodyNow = sampleProsodyAt(previewWordCtrl.prosody, virtualSec);
        const morph = previewWordCtrl.ctrl.activeConceptMorphAt(virtualSec);
        const fromIcon = morph.previous?.iconKey || morph.current?.iconKey || "rub_el_hizb";
        const toIcon = morph.current?.iconKey || "mushaf";
        drawFlubberMorphBadge(
          ctx,
          fromIcon,
          toIcon,
          morph.hasConcept ? morph.morph01 : 1,
          morph.hasConcept ? morph.strokeDraw01 : 1,
          W * 0.5,
          H * 0.34,
          24,
          {
            tone: morph.current?.tone || "gold",
            style: liveAccentStyle,
            impactPulse01: morph.impactPulse01,
          },
        );
        const smooth01 = (v: number) => {
          const x = v < 0 ? 0 : v > 1 ? 1 : v;
          return x * x * x * (x * (x * 6 - 15) + 10);
        };
        const haloGate = smooth01((morph.impactPulse01 - 0.06) / 0.16);
        if (haloGate > 0.005) {
          ctx.save();
          ctx.globalAlpha = haloGate;
          drawRoughScholarlySketch(
            ctx,
            W * 0.5,
            H * 0.34,
            74,
            74,
            "circle",
            1 - morph.impactPulse01 * 0.25,
            { tone: morph.current?.tone || "gold", seed: (morph.current?.index || 1) + 5 },
          );
          ctx.restore();
        }

        // 5b. Live Hayah-Stage 6.0 Acting Believer + Targeted Prosody God-Ray!
        if (previewWordCtrl.cueSheet && !previewWordCtrl.symbolicOnly) {
          const evalAct = evaluateActingCueSheetAt(previewWordCtrl.cueSheet, virtualSec);
          const scaleFactor = W / 1080;
          const actorX = evalAct.x * scaleFactor;
          const actorFloorY = groundY + 42;
          // Targeted volumetric god-ray responding smoothly to TTS mercy/dua bloom (0% 1-frame flash!)
          const beamGate = smooth01((prosodyNow.lightBloom01 - 0.25) / 0.22);
          if (beamGate > 0.005) {
            const beamG = ctx.createLinearGradient(W * 0.5, H * 0.16, actorX, actorFloorY);
            beamG.addColorStop(0, "rgba(255, 250, 220, 0)");
            beamG.addColorStop(0.6, `rgba(245, 199, 107, ${(prosodyNow.lightBloom01 * beamGate * 0.22).toFixed(3)})`);
            beamG.addColorStop(1, "rgba(245, 199, 107, 0)");
            ctx.fillStyle = beamG;
            ctx.beginPath();
            ctx.moveTo(W * 0.5 - 14, H * 0.16);
            ctx.lineTo(W * 0.5 + 14, H * 0.16);
            ctx.lineTo(actorX + 36, actorFloorY);
            ctx.lineTo(actorX - 36, actorFloorY);
            ctx.closePath();
            ctx.fill();
          }
          const solvedPreviewRig = applyTargetIKAndProsodyToRig({
            baseRig: evalAct.rig,
            x: actorX,
            groundY: actorFloorY,
            rawScale: 0.36,
            facing: evalAct.facing,
            ikTarget: evalAct.ikTarget
              ? {
                  x: evalAct.ikTarget.x * scaleFactor,
                  y: evalAct.ikTarget.y * (H / 1920),
                  hand: evalAct.ikTarget.hand,
                  blend01: evalAct.ikTarget.blend01,
                }
              : undefined,
            gazeTarget: evalAct.gazeTarget
              ? {
                  x: evalAct.gazeTarget.x * scaleFactor,
                  y: evalAct.gazeTarget.y * (H / 1920),
                  blend01: evalAct.gazeTarget.blend01,
                }
              : undefined,
            prosody: prosodyNow,
            tSec: virtualSec,
          });
          drawArticulatedKinematicsPerson(ctx, {
            x: actorX,
            groundY: actorFloorY,
            scale: 0.36,
            facing: evalAct.facing,
            rig: solvedPreviewRig,
            palette: MOTION_PALETTES.midnight_sapphire,
            characterStyle: "tanzil_vector",
            thobeVariant: "cream",
          });
        }

        // 6. Rising Golden Light Motes (C∞ sin² wrap envelope = 0% edge pop)
        for (let m = 0; m < 8; m++) {
          const mu = (((t * 0.28 + m * 0.13) % 1) + 1) % 1;
          const mx = W * 0.5 + Math.sin(t + m * 1.9) * 85;
          const my = groundY - mu * 190;
          const moteSin = Math.sin(mu * Math.PI);
          const moteFade = moteSin * moteSin;
          ctx.fillStyle = `rgba(245, 199, 107, ${(moteFade * 0.78).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(mx, my, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [open, isPlayingPreview, previewWordCtrl, liveAccentStyle]);

  const activeWordClass =
    tiktokTheme === "emerald"
      ? "text-emerald-400"
      : tiktokTheme === "neon"
        ? "text-cyan-300"
        : tiktokTheme === "classic"
          ? "text-white"
          : "text-amber-300";

  const handleAutoHealText = () => {
    setTitle((v) => detectAndHealSalafiTheologicalDeviations(v).healedText);
    setHookQuestion((v) => detectAndHealSalafiTheologicalDeviations(v).healedText);
    setHookContext((v) => detectAndHealSalafiTheologicalDeviations(v).healedText);
    setDalilText((v) => detectAndHealSalafiTheologicalDeviations(v).healedText);
    setExplanation((v) => detectAndHealSalafiTheologicalDeviations(v).healedText);
    setActionStep((v) => detectAndHealSalafiTheologicalDeviations(v).healedText);
  };

  const handleSubmit = () => {
    if (!proposal) return;
    const updated: VideoProposal = {
      ...proposal,
      title: title.trim() || proposal.title,
      summaryBg: explanation.trim() || proposal.summaryBg,
      fullDalilText: dalilText.trim() || proposal.fullDalilText,
      tiktokTheme,
      enableBroadcastHud: true,
      showCitationPill,
      showRetentionProgressBar,
      brandHandle: brandHandle.trim(),
      includeQuranRecitationIntro: isQuranCapable ? includeQuranRecitationIntro : false,
      quranReciter,
      ...({ liveAccentStyle } as any),
      scriptWorkflow: {
        ...(proposal.scriptWorkflow || {}),
        hookQuestion: hookQuestion.trim(),
        hookContext: hookContext.trim(),
        dalilIntro:
          proposal.scriptWorkflow?.dalilIntro ||
          (isQuranCapable
            ? "В Свещения Коран, Аллах Всевишният повелява:"
            : "Пратеникът на Аллах ﷺ казва:"),
        dalilText: dalilText.trim(),
        explanation: explanation.trim(),
        actionStep: actionStep.trim(),
      },
    };
    onConfirmRender(updated);
  };

  if (!proposal) return null;

  const totalEstSec =
    retentionEval.estimatedDurationSec + (isQuranCapable && includeQuranRecitationIntro ? 6 : 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[92vh] overflow-y-auto bg-zinc-950 border-amber-500/30 text-zinc-100 p-4 sm:p-6">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
              <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl font-bold text-amber-300">
              <Sliders className="size-5 text-amber-400" />
              Режисьорски Инспектор преди Рендер (Broadcast Pro 4.0 • 60fps Live)
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                Retention: {retentionEval.totalScore}/100
              </Badge>
              <Badge
                className={
                  totalEstSec >= 36 && totalEstSec <= 60
                    ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                    : "bg-zinc-800 text-zinc-300 border-zinc-700"
                }
              >
                ⏱️ ~{totalEstSec} сек. ({retentionEval.wordCount} думи)
              </Badge>
            </div>
          </div>
          <DialogDescription className="text-zinc-400 text-xs sm:text-sm">
            Прегледайте точната 9:16 композиция в безопасната зона, редактирайте всяка дума по желание и изберете Broadcast мастеринг опциите преди финалния 1080p FFmpeg рендер.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2">
          {/* LEFT: 9:16 LIVE BROADCAST FRAME SIMULATOR */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                <Eye className="size-3.5 text-amber-400" />
                9:16 Safe-Zone Симулатор
              </span>
              <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-md p-0.5 text-[11px]">
                {(["tiktok", "reels", "shorts", "off"] as const).map((prof) => (
                  <button
                    key={prof}
                    type="button"
                    onClick={() => setSafeZoneProfile(prof)}
                    className={`px-2 py-0.5 rounded transition-colors ${
                      safeZoneProfile === prof
                        ? "bg-amber-500 text-zinc-950 font-semibold"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {prof === "off" ? "Чист" : prof === "tiktok" ? "TikTok" : prof === "reels" ? "Reels" : "Shorts"}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full max-w-[285px] aspect-[9/16] rounded-2xl overflow-hidden border-2 border-amber-500/30 shadow-2xl bg-black select-none">
              {/* 60fps Live HTML5 Salafi Cinema Canvas */}
              <canvas
                ref={canvasRef}
                width={360}
                height={640}
                className="absolute inset-0 h-full w-full object-cover"
              />

              {safeZoneProfile !== "off" && (
                <SafeZoneOverlayGuide
                  profile={safeZoneProfile}
                  visible={true}
                  showLabels={false}
                  showPlatformUi={true}
                />
              )}

              {/* Top Safe-Zone Header: Royal Gold Citation Pill + 2-Line Topic */}
              <div className="absolute top-[15.2%] left-[9%] right-[14%] flex flex-col items-center text-center z-20 gap-1.5">
                {showCitationPill && (citationBadge || activeStage.badge) && (
                  <span className="px-2.5 py-0.5 rounded-full bg-zinc-950/90 border border-amber-400/55 text-[9px] font-extrabold tracking-widest text-amber-300 shadow">
                    ✦ {citationBadge || activeStage.badge} ✦
                  </span>
                )}
                {topBannerUpper && (
                  <div className="text-[12px] leading-tight font-extrabold tracking-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] line-clamp-2">
                    {topBannerUpper}
                  </div>
                )}
              </div>

              {/* Dual-Voice Quran Recitation Intro Indicator OR Active Stage Luxury Card */}
              <div className="absolute top-[30.5%] inset-x-[11%] flex justify-center z-20">
                {isQuranCapable && includeQuranRecitationIntro && activeStageIdx === 0 ? (
                  <span className="px-2.5 py-1 rounded-md bg-emerald-950/90 border border-emerald-500/45 text-[10px] text-emerald-200 font-medium flex items-center gap-1">
                    <Volume2 className="size-3 text-emerald-400" />
                    Интро: Арабска рецитация ({quranReciter === "dosari" ? "Ясер ал-Досари" : "Ал-Афаси"})
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-xl bg-zinc-950/88 border border-amber-400/45 text-[9.5px] font-bold tracking-wider text-amber-200 shadow-lg">
                    ۞ {activeStage.label} • {activeStage.badge} ۞
                  </span>
                )}
              </div>

              {/* Center 76px Big-Letters Live Karaoke Subtitle Simulation */}
              <div className="absolute inset-x-[10%] top-[55%] -translate-y-1/2 text-center z-20 space-y-0.5">
                <div className="text-[15px] font-black tracking-tight leading-snug drop-shadow-[0_3px_6px_rgba(0,0,0,0.98)]">
                  {previewWords.line1.map((w, idx) => (
                    <span
                      key={idx}
                      className={idx === previewWords.activeWordInChunk ? activeWordClass : "text-white"}
                    >
                      {w}{" "}
                    </span>
                  ))}
                </div>
                {previewWords.line2.length > 0 && (
                  <div className="text-[15px] font-black tracking-tight leading-snug drop-shadow-[0_3px_6px_rgba(0,0,0,0.98)]">
                    {previewWords.line2.map((w, idx) => (
                      <span
                        key={idx}
                        className={
                          idx + previewWords.mid === previewWords.activeWordInChunk
                            ? activeWordClass
                            : "text-white"
                        }
                      >
                        {w}{" "}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Safe-Zone Brand Tag + Live Animated Golden Retention Progress Bar */}
              <div className="absolute bottom-[21.5%] left-[9.5%] right-[20%] flex flex-col items-center gap-1.5 z-20">
                {brandHandle.trim().length > 0 && (
                  <span className="text-[9px] font-bold tracking-[0.18em] text-white/70 uppercase">
                    {brandHandle.trim()}
                  </span>
                )}
                {showRetentionProgressBar && (
                  <div className="w-full h-1.5 rounded-full bg-zinc-900/90 overflow-hidden border border-white/15">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-yellow-200 rounded-full transition-all duration-75"
                      style={{ width: `${Math.max(4, Math.round(previewProgress * 100))}%` }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Interactive 60fps Storyboard Scrubber & Stage Selector */}
            <div className="mt-2.5 w-full max-w-[285px] space-y-2 rounded-xl border border-zinc-800 bg-zinc-900/80 p-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlayingPreview((v) => !v)}
                  aria-label={isPlayingPreview ? "Пауза на превюто" : "Пусни 60fps превю"}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-zinc-950 hover:bg-amber-400 transition cursor-pointer shrink-0"
                  title={isPlayingPreview ? "Пауза" : "Пусни 60fps превю"}
                >
                  {isPlayingPreview ? <Pause className="size-3.5" /> : <Play className="size-3.5 fill-current" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(previewProgress * 100)}
                  aria-label="Времева линия на 60fps превюто"
                  aria-valuetext={`${Math.round(previewProgress * 16)} от 16 секунди`}
                  onChange={(e) => {
                    const next = Number(e.target.value) / 100;
                    progressRef.current = next;
                    setPreviewProgress(next);
                  }}
                  className="h-1.5 flex-1 accent-amber-400 cursor-pointer"
                />
                <span className="font-mono text-[10px] text-zinc-400 tabular-nums shrink-0">
                  0:{String(Math.min(16, Math.floor(previewProgress * 16))).padStart(2, "0")}/0:16
                </span>
                <button
                  type="button"
                  onClick={() => {
                    progressRef.current = 0;
                    setPreviewProgress(0);
                  }}
                  aria-label="Върни превюто от начало"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 hover:text-white cursor-pointer shrink-0"
                  title="От начало"
                >
                  <RotateCcw className="size-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {previewStages.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      const next = idx * 0.25 + 0.02;
                      progressRef.current = next;
                      setPreviewProgress(next);
                    }}
                    className={`rounded-md py-1 text-[9.5px] font-bold transition cursor-pointer ${
                      activeStageIdx === idx
                        ? "bg-amber-500/25 border border-amber-400/50 text-amber-200"
                        : "bg-zinc-950/70 border border-zinc-800 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1 pt-0.5">
                {(
                  [
                    { id: "noor_gold", label: "✦ Златен Нур" },
                    { id: "dan_koe_contrast", label: "◐ Dan Koe" },
                    { id: "parchment_ink", label: "📜 Пергамент" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setLiveAccentStyle(mode.id)}
                    className={`rounded-md py-1 text-[9.5px] font-semibold transition cursor-pointer ${
                      liveAccentStyle === mode.id
                        ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-200"
                        : "bg-zinc-950/70 border border-zinc-800 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE SCRIPT & BROADCAST MASTERING CONTROLS */}
          <div className="lg:col-span-7 space-y-4">
            {/* Theological Sanitizer Live Gate */}
            <div
              className={`rounded-xl p-3 border text-xs flex items-center justify-between gap-3 ${
                theologyCheck.healed
                  ? "bg-amber-950/40 border-amber-500/50 text-amber-200"
                  : "bg-emerald-950/30 border-emerald-500/30 text-emerald-200"
              }`}
            >
              <div className="flex items-center gap-2">
                {theologyCheck.healed ? (
                  <AlertTriangle className="size-4 text-amber-400 shrink-0" />
                ) : (
                  <ShieldCheck className="size-4 text-emerald-400 shrink-0" />
                )}
                <span>
                  {theologyCheck.healed
                    ? `Открита неточност за корекция: ${theologyCheck.fixes[0]}`
                    : "100% Салафи Чистота: Нула отклонения, нула музика (-an), 100% книжовен стил."}
                </span>
              </div>
              {theologyCheck.healed && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAutoHealText}
                  className="h-7 text-xs border-amber-400/50 text-amber-200 hover:bg-amber-500/20 shrink-0"
                >
                  Излекувай с 1 клик
                </Button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <Label className="text-xs text-zinc-300">
                  Горен Банер & Източник (напр. [Коран 13:28] Защо сърцето губи покой)
                </Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-800 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-zinc-300">1. Спираща Кука (0 – 3 сек.)</Label>
                  <Textarea
                    rows={2}
                    value={hookQuestion}
                    onChange={(e) => setHookQuestion(e.target.value)}
                    className="mt-1 bg-zinc-900 border-zinc-800 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-xs text-zinc-300">2. Свещен Далил (Точен цитат)</Label>
                  <Textarea
                    rows={2}
                    value={dalilText}
                    onChange={(e) => setDalilText(e.target.value)}
                    className="mt-1 bg-zinc-900 border-zinc-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs text-zinc-300">
                  3. Салафи Разяснение (Тефсир ас-Са'ди / Шарх)
                </Label>
                <Textarea
                  rows={3}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-800 text-xs"
                />
              </div>

              <div>
                <Label className="text-xs text-zinc-300">
                  4. Практическо Действие & Безшевен Лууп Мост
                </Label>
                <Textarea
                  rows={2}
                  value={actionStep}
                  onChange={(e) => setActionStep(e.target.value)}
                  className="mt-1 bg-zinc-900 border-zinc-800 text-xs"
                />
              </div>
            </div>

            {/* Broadcast Visual & Audio Mastering Panel */}
            <div className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="size-3.5" />
                  Broadcast Графика & Аудио Мастеринг (-14 LUFS)
                </span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: "hormozi", label: "Royal Gold" },
                      { id: "emerald", label: "Emerald" },
                      { id: "neon", label: "Cyan" },
                      { id: "classic", label: "Classic" },
                    ] as const
                  ).map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => setTiktokTheme(th.id)}
                      className={`px-2 py-0.5 rounded text-[11px] border transition-colors ${
                        tiktokTheme === th.id
                          ? "bg-amber-500/20 border-amber-400 text-amber-200 font-semibold"
                          : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="flex items-center justify-between rounded-lg bg-zinc-950/70 px-3 py-2 border border-zinc-800/80">
                  <span className="text-xs text-zinc-300">Royal Gold Далил Значка</span>
                  <Switch checked={showCitationPill} onCheckedChange={setShowCitationPill} />
                </div>
                <div className="flex items-center justify-between rounded-lg bg-zinc-950/70 px-3 py-2 border border-zinc-800/80">
                  <span className="text-xs text-zinc-300">Златна Прогрес Лента</span>
                  <Switch
                    checked={showRetentionProgressBar}
                    onCheckedChange={setShowRetentionProgressBar}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-[11px] text-zinc-400">
                    Дискретен Бранд Подпис в Safe Zone (остави празно за изкл.)
                  </Label>
                  <Input
                    value={brandHandle}
                    onChange={(e) => setBrandHandle(e.target.value)}
                    placeholder="@orhan.islam"
                    className="mt-1 h-8 bg-zinc-950 border-zinc-800 text-xs"
                  />
                </div>

                <div className="rounded-lg bg-zinc-950/70 px-3 py-2 border border-zinc-800/80 flex flex-col justify-center">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-200 font-medium">
                      🎙️ Коран Рецитация Интро
                    </span>
                    <Switch
                      disabled={!isQuranCapable}
                      checked={isQuranCapable && includeQuranRecitationIntro}
                      onCheckedChange={setIncludeQuranRecitationIntro}
                    />
                  </div>
                  {isQuranCapable ? (
                    includeQuranRecitationIntro && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <button
                          type="button"
                          onClick={() => setQuranReciter("dosari")}
                          className={`text-[10px] px-2 py-0.5 rounded border ${
                            quranReciter === "dosari"
                              ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                              : "border-zinc-800 text-zinc-400"
                          }`}
                        >
                          Ясер ал-Досари
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuranReciter("alafasy")}
                          className={`text-[10px] px-2 py-0.5 rounded border ${
                            quranReciter === "alafasy"
                              ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                              : "border-zinc-800 text-zinc-400"
                          }`}
                        >
                          Мишари ал-Афаси
                        </button>
                      </div>
                    )
                  ) : (
                    <span className="text-[10px] text-zinc-500 mt-0.5">
                      Достъпно за видеа по аят от Корана (напр. 13:28)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <CheckCircle2 className="size-4" />
            <span>1080×1920 60fps (C2/C∞ Кинематика) • 67 Кино Прехода • EBU R128 -14 LUFS</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="border-zinc-700 text-zinc-300"
            >
              Отказ
            </Button>
            <Button
              type="button"
              disabled={isRendering}
              onClick={handleSubmit}
              className="bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-400 hover:to-emerald-500 text-zinc-950 font-bold gap-2"
            >
              <Film className="size-4" />
              {isRendering ? "Стартиране..." : "Потвърди & Рендирай 1080p MP4"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
