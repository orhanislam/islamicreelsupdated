import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  ExternalLink,
  Film,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  VolumeX,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { copyToClipboardFallback } from "@/lib/utils";
import {
  GOOGLE_FLOW_STYLES,
  buildGoogleFlowRenderPayload,
  buildGoogleFlowScenesFromScript,
  estimateGoogleFlowCredits,
  formatAllGoogleFlowPromptsText,
  sortFlowFilesNaturally,
  type GoogleFlowClipLengthSec,
  type GoogleFlowHalalMode,
  type GoogleFlowRenderPayload,
  type GoogleFlowSceneSlot,
  type GoogleFlowStyleId,
  type GoogleFlowUploadedClip,
} from "@/lib/google-flow-workflow";

export interface GoogleFlowWorkflowState {
  active: boolean;
  slots: GoogleFlowSceneSlot[];
  payload: GoogleFlowRenderPayload | null;
}

interface GoogleFlowWorkflowPanelProps {
  title: string;
  script: string;
  wordTimings?: Array<{ word?: string; start: number; end: number }> | null;
  totalDurationSec?: number;
  initialOpen?: boolean;
  /** Increment only when a brand-new Ayah/Hadith/source is loaded so uploaded clips reset cleanly without losing clips during text/title edits. */
  resetKey?: number;
  rendering?: boolean;
  onChange: (state: GoogleFlowWorkflowState) => void;
  onQuickRender?: () => void;
}

const MAX_FLOW_CLIP_MB = 100;

function formatMb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function uploadVideoToStudioMedia(
  file: File,
  onProgress?: (pct: number) => void,
): Promise<{ url: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `/api/studio/upload-media?kind=video&filename=${encodeURIComponent(file.name)}`,
      true,
    );
    xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onProgress?.(Math.min(99, Math.max(1, Math.round((ev.loaded / ev.total) * 100))));
      }
    };
    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300 && parsed?.ok && parsed?.url) {
          resolve({
            url: String(parsed.url),
            mimeType: String(parsed.mimeType || file.type || "video/mp4"),
          });
        } else {
          reject(new Error(parsed?.error || "Неуспешно качване на Google Flow клипа."));
        }
      } catch {
        reject(new Error("Грешка при обработка на сървърния отговор."));
      }
    };
    xhr.onerror = () => reject(new Error("Мрежова грешка при качване на видеото."));
    xhr.send(file);
  });
}

function readLocalVideoDuration(file: File): Promise<number | undefined> {
  return new Promise((resolve) => {
    try {
      const objUrl = URL.createObjectURL(file);
      const vid = document.createElement("video");
      vid.preload = "metadata";
      const cleanup = () => {
        URL.revokeObjectURL(objUrl);
      };
      const timer = window.setTimeout(() => {
        cleanup();
        resolve(undefined);
      }, 4000);
      vid.onloadedmetadata = () => {
        window.clearTimeout(timer);
        const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? Number(vid.duration.toFixed(1)) : undefined;
        cleanup();
        resolve(dur);
      };
      vid.onerror = () => {
        window.clearTimeout(timer);
        cleanup();
        resolve(undefined);
      };
      vid.src = objUrl;
    } catch {
      resolve(undefined);
    }
  });
}

export function GoogleFlowWorkflowPanel({
  title,
  script,
  wordTimings,
  totalDurationSec,
  initialOpen = false,
  resetKey = 0,
  rendering = false,
  onChange,
  onQuickRender,
}: GoogleFlowWorkflowPanelProps) {
  const [expanded, setExpanded] = useState<boolean>(initialOpen);
  const [active, setActive] = useState<boolean>(false);
  const [styleId, setStyleId] = useState<GoogleFlowStyleId>("islamic_cinema_realism");
  const [halalMode, setHalalMode] = useState<GoogleFlowHalalMode>("symbolic_only");
  const [targetClipSec, setTargetClipSec] = useState<GoogleFlowClipLengthSec>(8);
  const [slots, setSlots] = useState<GoogleFlowSceneSlot[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [uploadingLabel, setUploadingLabel] = useState<string | null>(null);
  const [uploadingPct, setUploadingPct] = useState<number>(0);
  const [dragOverBulk, setDragOverBulk] = useState<boolean>(false);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);

  const bulkFileInputRef = useRef<HTMLInputElement>(null);
  const lastResetKeyRef = useRef<number>(resetKey);

  const rebuildSlots = useCallback(
    (preserveUploadedClips: boolean) => {
      const generated = buildGoogleFlowScenesFromScript({
        script,
        title,
        wordTimings,
        totalDurationSec,
        styleId,
        halalMode,
        targetClipSec,
      });
      setSlots((prev) => {
        const next: GoogleFlowSceneSlot[] = generated.map((scene, idx) => ({
          ...scene,
          uploadedClip: preserveUploadedClips ? prev[idx]?.uploadedClip ?? null : null,
        }));
        // Preserve any extra uploaded slots added via "+ Сцена" or bulk multi-clip drop beyond generated.length
        if (preserveUploadedClips && prev.length > generated.length) {
          for (let i = generated.length; i < prev.length && next.length < 16; i++) {
            const extra = prev[i];
            if (!extra?.uploadedClip) continue;
            const prevEnd = next.length > 0 ? next[next.length - 1].endSec : 0;
            const dur = Math.max(
              1.5,
              extra.uploadedClip.durationSec && extra.uploadedClip.durationSec >= 2
                ? extra.uploadedClip.durationSec
                : extra.durationSec || targetClipSec,
            );
            const newIdx = next.length;
            next.push({
              ...extra,
              index: newIdx,
              startSec: Number(prevEnd.toFixed(2)),
              endSec: Number((prevEnd + dur).toFixed(2)),
              durationSec: Number(dur.toFixed(2)),
            });
          }
        }
        return next;
      });
    },
    [script, title, wordTimings, totalDurationSec, styleId, halalMode, targetClipSec],
  );

  // Sync slots when script/timings/settings change; preserve uploaded clips across text/title edits and only wipe on explicit source resetKey change
  useEffect(() => {
    const isExplicitSourceReset = lastResetKeyRef.current !== resetKey;
    lastResetKeyRef.current = resetKey;
    rebuildSlots(!isExplicitSourceReset);
    if (isExplicitSourceReset) {
      setActive(false);
    }
  }, [rebuildSlots, resetKey]);

  useEffect(() => {
    if (initialOpen) setExpanded(true);
  }, [initialOpen]);

  const payload = useMemo(
    () => buildGoogleFlowRenderPayload(slots, totalDurationSec || 15),
    [slots, totalDurationSec],
  );

  const uploadedCount = payload?.uploadedCount ?? 0;

  useEffect(() => {
    onChange({
      active: active && Boolean(payload),
      slots,
      payload,
    });
  }, [active, slots, payload, onChange]);

  const creditEstimate = useMemo(() => estimateGoogleFlowCredits(slots.length), [slots.length]);

  const handleCopyPrompt = (slot: GoogleFlowSceneSlot) => {
    copyToClipboardFallback(slot.promptEn);
    setCopiedId(slot.id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === slot.id ? null : cur));
    }, 1800);
  };

  const handleCopyAllPrompts = () => {
    if (slots.length === 0) return;
    const text = formatAllGoogleFlowPromptsText(slots, title);
    copyToClipboardFallback(text);
    setCopiedId("__all__");
    toast.success(`Копирани са всички ${slots.length} Google Flow промпта!`);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === "__all__" ? null : cur));
    }, 2000);
  };

  const validateVideoFile = (file: File): string | null => {
    const isVideo =
      file.type.startsWith("video/") || /\.(mp4|mov|webm|m4v)$/i.test(file.name);
    if (!isVideo) {
      return `Файлът „${file.name}“ не е видео (.mp4, .mov, .webm, .m4v).`;
    }
    if (file.size > MAX_FLOW_CLIP_MB * 1024 * 1024) {
      return `Файлът „${file.name}“ надвишава ${MAX_FLOW_CLIP_MB} MB.`;
    }
    return null;
  };

  const uploadSingleClipToSlot = async (slotIndex: number, file: File) => {
    const err = validateVideoFile(file);
    if (err) {
      toast.error(err);
      return;
    }
    setUploadingLabel(`Качване на Сцена ${slotIndex + 1} (${file.name})...`);
    setUploadingPct(1);
    try {
      const [uploaded, durationSec] = await Promise.all([
        uploadVideoToStudioMedia(file, (pct) => setUploadingPct(pct)),
        readLocalVideoDuration(file),
      ]);
      const clipObj: GoogleFlowUploadedClip = {
        url: uploaded.url,
        fileName: file.name,
        sizeBytes: file.size,
        mimeType: uploaded.mimeType,
        durationSec,
      };
      setSlots((prev) =>
        prev.map((s, idx) => (idx === slotIndex ? { ...s, uploadedClip: clipObj } : s)),
      );
      setActive(true);
      toast.success(`Клипът за Сцена ${slotIndex + 1} е качен (${formatMb(file.size)})!`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка при качване на клипа.");
    } finally {
      setUploadingLabel(null);
      setUploadingPct(0);
    }
  };

  const uploadBulkClips = async (fileList: FileList | File[]) => {
    const rawFiles = Array.from(fileList);
    if (rawFiles.length === 0) return;

    const validFiles: File[] = [];
    for (const f of sortFlowFilesNaturally(rawFiles)) {
      const err = validateVideoFile(f);
      if (err) {
        toast.error(err);
      } else {
        validFiles.push(f);
      }
    }
    if (validFiles.length === 0) return;

    const uploadedClips: GoogleFlowUploadedClip[] = [];
    try {
      for (let i = 0; i < validFiles.length; i++) {
        const f = validFiles[i];
        setUploadingLabel(`Качване ${i + 1}/${validFiles.length}: ${f.name}`);
        setUploadingPct(1);
        const [uploaded, durationSec] = await Promise.all([
          uploadVideoToStudioMedia(f, (pct) => setUploadingPct(pct)),
          readLocalVideoDuration(f),
        ]);
        uploadedClips.push({
          url: uploaded.url,
          fileName: f.name,
          sizeBytes: f.size,
          mimeType: uploaded.mimeType,
          durationSec,
        });
      }

      setSlots((prev) => {
        const next = prev.map((s) => ({ ...s }));
        // Fill empty slots first; if all slots already have clips, fill from Scene 1
        const emptyIndices = next
          .map((s, idx) => (!s.uploadedClip ? idx : -1))
          .filter((idx) => idx >= 0);

        let cursor = 0;
        if (emptyIndices.length > 0) {
          for (const slotIdx of emptyIndices) {
            if (cursor >= uploadedClips.length) break;
            next[slotIdx] = { ...next[slotIdx], uploadedClip: uploadedClips[cursor++] };
          }
        } else {
          for (let i = 0; i < next.length && cursor < uploadedClips.length; i++) {
            next[i] = { ...next[i], uploadedClip: uploadedClips[cursor++] };
          }
        }

        // If user dropped more Flow clips than current scene count, append extra slots cleanly (up to 16)
        while (cursor < uploadedClips.length && next.length < 16) {
          const clip = uploadedClips[cursor++];
          const prevEnd = next.length > 0 ? next[next.length - 1].endSec : 0;
          const dur = clip.durationSec && clip.durationSec >= 2 ? clip.durationSec : targetClipSec;
          const newIdx = next.length;
          next.push({
            id: `flow_scene_${newIdx + 1}_${Date.now()}`,
            index: newIdx,
            startSec: Number(prevEnd.toFixed(2)),
            endSec: Number((prevEnd + dur).toFixed(2)),
            durationSec: Number(dur.toFixed(2)),
            conceptId: "google_flow",
            themeBg: `Google Flow сцена ${newIdx + 1}`,
            scriptSnippetBg: "",
            symbolicOnly: halalMode === "symbolic_only",
            promptEn: next[newIdx - 1]?.promptEn || "",
            recommendedDurationSec: targetClipSec,
            uploadedClip: clip,
          });
        }

        return next.map((s, i) => ({ ...s, index: i }));
      });

      setActive(true);
      setExpanded(true);
      toast.success(
        uploadedClips.length === 1
          ? `Качен е 1 Google Flow клип и режимът е активиран!`
          : `Качени са ${uploadedClips.length} Google Flow клипа по ред и режимът е активиран!`,
      );
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Грешка при масовото качване.");
    } finally {
      setUploadingLabel(null);
      setUploadingPct(0);
    }
  };

  const swapClipWithNeighbor = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    setSlots((prev) => {
      if (target < 0 || target >= prev.length) return prev;
      const next = prev.map((s) => ({ ...s }));
      const tmp = next[idx].uploadedClip ?? null;
      next[idx].uploadedClip = next[target].uploadedClip ?? null;
      next[target].uploadedClip = tmp;
      return next;
    });
  };

  const removeClipFromSlot = (idx: number) => {
    setSlots((prev) => {
      const next = prev.map((s, i) => (i === idx ? { ...s, uploadedClip: null } : s));
      if (!next.some((s) => s.uploadedClip)) {
        setActive(false);
      }
      return next;
    });
  };

  const clearAllClips = () => {
    setSlots((prev) => prev.map((s) => ({ ...s, uploadedClip: null })));
    setActive(false);
    toast.message("Качените Google Flow клипове са изчистени.");
  };

  const addExtraSceneSlot = () => {
    if (slots.length >= 16) {
      toast.warning("Максимум 16 сцени на видео.");
      return;
    }
    setSlots((prev) => {
      const prevEnd = prev.length > 0 ? prev[prev.length - 1].endSec : 0;
      const newIdx = prev.length;
      return [
        ...prev,
        {
          id: `flow_scene_${newIdx + 1}_${Date.now()}`,
          index: newIdx,
          startSec: Number(prevEnd.toFixed(2)),
          endSec: Number((prevEnd + targetClipSec).toFixed(2)),
          durationSec: targetClipSec,
          conceptId: "google_flow",
          themeBg: `Допълнителна сцена ${newIdx + 1}`,
          scriptSnippetBg: "",
          symbolicOnly: halalMode === "symbolic_only",
          promptEn: prev[newIdx - 1]?.promptEn || "",
          recommendedDurationSec: targetClipSec,
          uploadedClip: null,
        },
      ];
    });
  };

  return (
    <Card
      id="google-flow-studio"
      className={`glass-card mt-6 p-5 sm:p-6 space-y-4 transition-all ${
        active && uploadedCount > 0
          ? "border-emerald-500/60 ring-1 ring-emerald-500/35 bg-emerald-950/15"
          : "border-sky-500/35 bg-sky-950/10"
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center justify-center size-8 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300">
              <Clapperboard className="size-4" />
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Google Flow Поток (Твоите Flow кредити)
            </h2>
            {active && uploadedCount > 0 ? (
              <Badge className="bg-emerald-500 text-black font-semibold text-[11px]">
                АКТИВЕН • {uploadedCount}/{slots.length} клипа
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="border-sky-400/40 bg-sky-500/10 text-sky-200 text-[11px] font-ui"
              >
                Veo 3.1 Lite / Gemini Omni 1.2
              </Badge>
            )}
          </div>
          <p className="font-ui text-xs sm:text-sm text-muted-foreground">
            1) Копирай готовите 100% Халал 9:16 промптове → 2) Генерирай ги с твоите кредити в{" "}
            <span className="text-sky-300 font-medium">flow.google.com</span> → 3) Пусни .mp4 клиповете тук за автоматично 1080p рендиране със субтитри и глас (0% музика).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://flow.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 transition"
          >
            Отвори Google Flow
            <ExternalLink className="size-3.5" />
          </a>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExpanded((v) => !v)}
            className="border-border/60"
          >
            {expanded ? (
              <>
                Скрий <ChevronUp className="size-4 ml-1" />
              </>
            ) : (
              <>
                Отвори потока <ChevronDown className="size-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-5 pt-2 border-t border-border/50">
          {/* Step 1: Prompt & Credit Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label className="font-ui text-xs text-muted-foreground">Визуален стил за Flow</Label>
              <Select value={styleId} onValueChange={(v) => setStyleId(v as GoogleFlowStyleId)}>
                <SelectTrigger className="font-ui text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GOOGLE_FLOW_STYLES.map((st) => (
                    <SelectItem key={st.id} value={st.id}>
                      {st.labelBg}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="font-ui text-xs text-muted-foreground">Салафи Халал правило</Label>
              <Select value={halalMode} onValueChange={(v) => setHalalMode(v as GoogleFlowHalalMode)}>
                <SelectTrigger className="font-ui text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="symbolic_only">
                    100% Без хора (само архитектура/природа — препоръчано)
                  </SelectItem>
                  <SelectItem value="faceless_rear_silhouette">
                    Безличен силует в гръб (авто-защита при свети теми)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="font-ui text-xs text-muted-foreground">Целева дължина на клип</Label>
              <Select
                value={String(targetClipSec)}
                onValueChange={(v) => setTargetClipSec(Number(v) as GoogleFlowClipLengthSec)}
              >
                <SelectTrigger className="font-ui text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="8">8 сек. (най-малко кредити в Google Flow)</SelectItem>
                  <SelectItem value="6">6 сек. (по-динамични смени)</SelectItem>
                  <SelectItem value="5">5 сек. (бърз TikTok ритъм)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Credit Estimate + Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/60 bg-background/50 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-ui">
              <Badge variant="secondary" className="font-mono">
                {slots.length} сцени
              </Badge>
              <span className="text-muted-foreground">
                Приблизителен разход във Flow (Veo 3.1 Lite):{" "}
                <strong className="text-emerald-300">
                  ~{creditEstimate.veoLiteUltraCredits} кредита (Ultra)
                </strong>{" "}
                /{" "}
                <strong className="text-sky-300">
                  ~{creditEstimate.veoLiteProCredits} кредита (Pro)
                </strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleCopyAllPrompts}
                disabled={slots.length === 0}
              >
                {copiedId === "__all__" ? (
                  <Check className="size-3.5 mr-1 text-emerald-400" />
                ) : (
                  <Copy className="size-3.5 mr-1" />
                )}
                {copiedId === "__all__" ? "Копирани!" : "Копирай всички промптове"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => rebuildSlots(true)}
                title="Преизчисли сцените според текущия текст и тайминги"
              >
                <RefreshCw className="size-3.5 mr-1" />
                Обнови от текста
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addExtraSceneSlot}
                disabled={slots.length >= 16}
              >
                <Plus className="size-3.5 mr-1" />
                Сцена
              </Button>
            </div>
          </div>

          {/* Step 2: Bulk Multi-Clip Drag & Drop Upload Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverBulk(true);
            }}
            onDragLeave={() => setDragOverBulk(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverBulk(false);
              if (e.dataTransfer.files?.length) {
                void uploadBulkClips(e.dataTransfer.files);
              }
            }}
            onClick={() => !uploadingLabel && bulkFileInputRef.current?.click()}
            className={`rounded-xl border-2 border-dashed p-4 sm:p-5 text-center transition cursor-pointer ${
              dragOverBulk
                ? "border-emerald-400 bg-emerald-500/15"
                : "border-sky-400/40 bg-background/40 hover:border-sky-400/75 hover:bg-sky-500/5"
            }`}
          >
            <input
              ref={bulkFileInputRef}
              type="file"
              multiple
              accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
              onChange={(e) => {
                if (e.target.files?.length) {
                  void uploadBulkClips(e.target.files);
                }
                e.target.value = "";
              }}
              className="hidden"
            />

            {uploadingLabel ? (
              <div className="space-y-2 max-w-md mx-auto">
                <div className="flex items-center justify-center gap-2 text-sm font-medium text-sky-300">
                  <Loader2 className="size-4 animate-spin" />
                  <span>{uploadingLabel}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-150"
                    style={{ width: `${uploadingPct}%` }}
                  />
                </div>
                <p className="text-[11px] font-mono text-muted-foreground">{uploadingPct}%</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-center gap-2 text-sm font-semibold text-foreground">
                  <Upload className="size-4 text-sky-400" />
                  <span>
                    Пусни тук свалените .mp4 клипове от Google Flow (1 или много наведнъж)
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-ui">
                  Подреждат се автоматично по номер (1, 2, 3...) и попълват сцените по ред • До {MAX_FLOW_CLIP_MB} MB на клип • Работи и с 1 общ клип от SceneBuilder
                </p>
              </div>
            )}
          </div>

          {/* Step 3: Per-Scene Prompts + Clip Upload Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {slots.map((slot, idx) => {
              const clip = slot.uploadedClip;
              const isSlotDragged = dragOverSlotId === slot.id;
              return (
                <div
                  key={slot.id}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverSlotId(slot.id);
                  }}
                  onDragLeave={() => setDragOverSlotId((cur) => (cur === slot.id ? null : cur))}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverSlotId(null);
                    const file = e.dataTransfer.files?.[0];
                    if (file) void uploadSingleClipToSlot(idx, file);
                  }}
                  className={`rounded-xl border p-3.5 space-y-2.5 transition ${
                    isSlotDragged
                      ? "border-emerald-400 bg-emerald-500/15"
                      : clip
                        ? "border-emerald-500/45 bg-emerald-950/15"
                        : "border-border/60 bg-background/60"
                  }`}
                >
                  {/* Scene header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className="bg-sky-500/20 text-sky-200 border border-sky-400/35 font-mono text-[11px]">
                        Сцена {idx + 1}
                      </Badge>
                      <span className="font-mono text-[11px] text-amber-300">
                        {slot.startSec.toFixed(1)}s–{slot.endSec.toFixed(1)}s ({slot.durationSec.toFixed(1)}s)
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {slot.themeBg}
                      </Badge>
                    </div>
                    {slot.symbolicOnly && (
                      <span
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-300"
                        title="100% Без хора, без животни, без музика"
                      >
                        <ShieldCheck className="size-3" />
                        Без хора
                      </span>
                    )}
                  </div>

                  {slot.scriptSnippetBg && (
                    <p className="text-xs text-muted-foreground italic line-clamp-2">
                      „{slot.scriptSnippetBg}“
                    </p>
                  )}

                  {/* Body: Prompt + Clip slot */}
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_118px] gap-2.5 items-start">
                    <div className="space-y-1.5">
                      <Textarea
                        value={slot.promptEn}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSlots((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, promptEn: val } : s)),
                          );
                        }}
                        rows={4}
                        className="text-[11px] leading-relaxed font-mono bg-background/80 resize-y"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="h-7 text-[11px]"
                          onClick={() => handleCopyPrompt(slot)}
                        >
                          {copiedId === slot.id ? (
                            <Check className="size-3 mr-1 text-emerald-400" />
                          ) : (
                            <Copy className="size-3 mr-1" />
                          )}
                          {copiedId === slot.id ? "Копирано!" : "Копирай промпт"}
                        </Button>
                        <label className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-sky-400/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-200 text-[11px] font-medium cursor-pointer transition">
                          <Upload className="size-3" />
                          <span>{clip ? "Смени клип" : "Качи .mp4"}</span>
                          <input
                            type="file"
                            accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
                            disabled={Boolean(uploadingLabel)}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file) void uploadSingleClipToSlot(idx, file);
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {/* Right 9:16 preview tile */}
                    <div className="flex flex-col items-center gap-1.5">
                      {clip ? (
                        <>
                          <div className="relative w-[112px] aspect-[9/16] rounded-lg overflow-hidden border border-emerald-400/50 bg-black shadow-md">
                            <video
                              src={clip.url}
                              muted
                              loop
                              playsInline
                              controls
                              className="size-full object-cover"
                            />
                            {clip.durationSec && (
                              <span className="pointer-events-none absolute top-1 left-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-mono text-emerald-300">
                                {clip.durationSec}s
                              </span>
                            )}
                          </div>
                          <div className="w-full text-center">
                            <p
                              className="text-[10px] text-emerald-300 truncate max-w-[112px]"
                              title={clip.fileName}
                            >
                              {clip.fileName}
                            </p>
                            <p className="text-[9px] text-muted-foreground font-mono">
                              {formatMb(clip.sizeBytes)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-6"
                              disabled={idx === 0}
                              onClick={() => swapClipWithNeighbor(idx, -1)}
                              title="Премести клипа нагоре"
                            >
                              <ArrowUp className="size-3" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-6"
                              disabled={idx === slots.length - 1}
                              onClick={() => swapClipWithNeighbor(idx, 1)}
                              title="Премести клипа надолу"
                            >
                              <ArrowDown className="size-3" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-6 text-red-400 hover:text-red-300"
                              onClick={() => removeClipFromSlot(idx)}
                              title="Премахни клипа"
                            >
                              <Trash2 className="size-3" />
                            </Button>
                          </div>
                        </>
                      ) : (
                        <label className="w-[112px] aspect-[9/16] rounded-lg border border-dashed border-border/70 bg-muted/20 hover:border-sky-400/60 hover:bg-sky-500/5 flex flex-col items-center justify-center gap-1.5 p-2 text-center cursor-pointer transition">
                          <Film className="size-5 text-muted-foreground" />
                          <span className="text-[10px] text-muted-foreground leading-tight">
                            Пусни .mp4 за Сцена {idx + 1}
                          </span>
                          <input
                            type="file"
                            accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
                            disabled={Boolean(uploadingLabel)}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file) void uploadSingleClipToSlot(idx, file);
                            }}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Step 4: Activation Footer + Quick Render */}
          <div className="rounded-xl border border-border/60 bg-background/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Switch
                  id="google-flow-active-switch"
                  checked={active && uploadedCount > 0}
                  disabled={uploadedCount === 0}
                  onCheckedChange={(checked) => setActive(checked)}
                />
                <Label htmlFor="google-flow-active-switch" className="font-ui text-xs sm:text-sm cursor-pointer">
                  {uploadedCount === 0
                    ? "Качи поне 1 Google Flow клип, за да активираш режима"
                    : active
                      ? payload?.singleFullClip
                        ? "Активно: 1 Google Flow клип покрива цялото видео (1080×1920, без блър)"
                        : `Активно: ${uploadedCount} Google Flow клипа синхронизирани в ${slots.length} сцени (1080×1920, без блър)`
                      : "Google Flow клиповете са на пауза (рендира се стандартният режим)"}
                </Label>
              </div>
              <Badge
                variant="outline"
                className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-[10px] font-ui"
              >
                <VolumeX className="size-3 mr-1" />
                Звукът от Flow клиповете се премахва (-an)
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {uploadedCount > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-red-400 hover:text-red-300 text-xs"
                  onClick={clearAllClips}
                >
                  <Trash2 className="size-3.5 mr-1" />
                  Изчисти клиповете
                </Button>
              )}
              {active && uploadedCount > 0 && onQuickRender && (
                <Button
                  type="button"
                  size="sm"
                  disabled={rendering}
                  onClick={onQuickRender}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  {rendering ? (
                    <Loader2 className="size-4 animate-spin mr-1.5" />
                  ) : (
                    <Sparkles className="size-4 mr-1.5" />
                  )}
                  Рендирай видео с Google Flow клиповете
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
