import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  CloudSun,
  Layers,
  Loader2,
  Lock,
  Palette,
  Pencil,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Unlock,
  Wand2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { KidsCinemaLivePreviewCanvas } from "@/components/KidsCinemaLivePreviewCanvas";
import {
  applyKidsCinemaPresetToStoryboard,
  getKidsCinemaStoryboardStatus,
  getKidsCinemaUniquenessReport,
  planKidsCinemaStoryboard,
  regenerateKidsCinemaShot,
  startKidsCinemaStoryboardPlates,
  swapKidsCinemaShotScene,
  updateKidsCinemaShotControls,
  type KidsCinemaUniquenessReport,
  type StoryboardUniquenessAudit,
} from "@/lib/shot-plates.functions";
import {
  ALL_KIDS_CINEMA_ATMOSPHERE_KINDS,
  ALL_KIDS_CINEMA_CAMERA_MOVES,
  ALL_KIDS_CINEMA_ENVIRONMENTS,
  ALL_KIDS_CINEMA_FOREGROUND_KINDS,
  ALL_KIDS_CINEMA_LIGHTING_RECIPES,
  ALL_KIDS_CINEMA_STYLE_MODES,
  ALL_KIDS_CINEMA_TIMES_OF_DAY,
  ALL_KIDS_CINEMA_TRANSITIONS,
  ALL_KIDS_CINEMA_WEATHERS,
  DEFAULT_KIDS_SHOT_CONTROLS,
  KIDS_SHOT_CONTROL_RANGES,
  clampShotControls,
  type KidsCinemaAtmosphereKind,
  type KidsCinemaCameraMove,
  type KidsCinemaCharacterMode,
  type KidsCinemaEnvironment,
  type KidsCinemaForegroundKind,
  type KidsCinemaLightingRecipe,
  type KidsCinemaShotControls,
  type KidsCinemaShotPlan,
  type KidsCinemaShotSpec,
  type KidsCinemaStyleMode,
  type KidsCinemaTimeOfDay,
  type KidsCinemaTransition,
  type KidsCinemaWeather,
} from "@/lib/kids-cinema-types";
import {
  KIDS_ATMOSPHERE_LABELS_BG,
  KIDS_CAMERA_LABELS_BG,
  KIDS_ENV_LABELS_BG,
  KIDS_FOREGROUND_LABELS_BG,
  KIDS_LIGHTING_LABELS_BG,
  KIDS_STYLE_LABELS_BG,
  KIDS_TIME_LABELS_BG,
  KIDS_TRANSITION_LABELS_BG,
  KIDS_VISUAL_PRESETS,
  KIDS_WEATHER_LABELS_BG,
  deriveDefaultAtmosphere,
  deriveDefaultForeground,
  type KidsCinemaVisualPreset,
} from "@/lib/kids-cinema-presets";
import type {
  KidsCinemaLockedPlate,
  KidsCinemaSelection,
} from "@/components/kids-cinema-selection";

export type { KidsCinemaLockedPlate, KidsCinemaSelection };

const POLL_INTERVAL_MS = 1800;
const POLL_CAP_MS = 4 * 60_000;
const IDLE_MISSING_STOP_MS = 9000;
const CONTROLS_DEBOUNCE_MS = 250;

type StatusResult = Awaited<ReturnType<typeof getKidsCinemaStoryboardStatus>>;
type PlateStatus = Extract<StatusResult, { found: true }>["plates"][number];

interface PendingControlPatch {
  controls?: Partial<KidsCinemaShotControls>;
  camera?: KidsCinemaCameraMove;
  transitionIn?: KidsCinemaTransition;
  atmosphere?: KidsCinemaAtmosphereKind[];
  foreground?: KidsCinemaForegroundKind;
  updatedAt: number;
}

const FEATURED_STYLE_BADGES: Partial<Record<KidsCinemaStyleMode, { label: string; className: string }>> = {
  sabr_3d_diorama: {
    label: "Sabr 3D",
    className: "bg-amber-400 text-black font-bold",
  },
  safideen_velvet_gold: {
    label: "SafiDeen Gold",
    className: "bg-gradient-to-r from-amber-300 to-yellow-500 text-black font-bold",
  },
};

function sourceBadge(source: string | null): { label: string; className: string } | null {
  if (!source) return null;
  if (source === "gemini_image") return { label: "AI", className: "bg-emerald-500/90 text-black" };
  if (source === "cache" || source === "locked")
    return { label: "кеш", className: "bg-sky-500/90 text-black" };
  return { label: "процедурен", className: "bg-amber-500/90 text-black" };
}

function firstWords(text: string, n = 6): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length > n ? `${words.slice(0, n).join(" ")}…` : words.join(" ");
}

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** True when the text changed enough (>12% of words or the title) to invalidate the shot list. */
function textChangedSubstantially(
  prev: { title: string; script: string },
  next: { title: string; script: string },
): boolean {
  if (prev.title.trim() !== next.title.trim()) return true;
  const a = tokenize(prev.script);
  const b = tokenize(next.script);
  if (a.join(" ") === b.join(" ")) return false;
  const countA = new Map<string, number>();
  for (const w of a) countA.set(w, (countA.get(w) ?? 0) + 1);
  let common = 0;
  for (const w of b) {
    const c = countA.get(w) ?? 0;
    if (c > 0) {
      common++;
      countA.set(w, c - 1);
    }
  }
  const maxLen = Math.max(a.length, b.length, 1);
  return (maxLen - common) / maxLen > 0.12;
}

function errMsg(e: unknown, fallback: string): string {
  return e instanceof Error && e.message ? e.message : fallback;
}

function ControlSliderRow({
  label,
  value,
  range,
  step = 0.05,
  formatValue,
  onChange,
}: {
  label: string;
  value: number;
  range: readonly [number, number];
  step?: number;
  formatValue?: (v: number) => string;
  onChange: (next: number) => void;
}) {
  const display = formatValue ? formatValue(value) : value.toFixed(2);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-ui">
        <span className="text-foreground/90 font-medium">{label}</span>
        <span className="font-mono text-[11px] text-amber-300 bg-background/70 border border-border/40 px-1.5 py-0.5 rounded">
          {display}
        </span>
      </div>
      <Slider
        min={range[0]}
        max={range[1]}
        step={step}
        value={[value]}
        onValueChange={(vals) => {
          if (typeof vals[0] === "number" && Number.isFinite(vals[0])) {
            onChange(vals[0]);
          }
        }}
        aria-label={label}
      />
    </div>
  );
}

export function KidsCinemaStoryboardPanel({
  title,
  script,
  durationSec,
  value,
  onChange,
}: {
  title: string;
  script: string;
  durationSec?: number;
  value: KidsCinemaSelection;
  onChange: (v: KidsCinemaSelection) => void;
}) {
  const runPlan = useServerFn(planKidsCinemaStoryboard);
  const runStart = useServerFn(startKidsCinemaStoryboardPlates);
  const runStatus = useServerFn(getKidsCinemaStoryboardStatus);
  const runRegenerate = useServerFn(regenerateKidsCinemaShot);
  const runUpdateControls = useServerFn(updateKidsCinemaShotControls);
  const runApplyPreset = useServerFn(applyKidsCinemaPresetToStoryboard);
  const runSwapScene = useServerFn(swapKidsCinemaShotScene);
  const runUniquenessReport = useServerFn(getKidsCinemaUniquenessReport);

  const [planning, setPlanning] = useState(false);
  const [polling, setPolling] = useState(false);
  const [plates, setPlates] = useState<PlateStatus[]>([]);
  const [usage, setUsage] = useState<{ used: number; cap: number } | null>(null);
  const [uniquenessAudit, setUniquenessAudit] = useState<StoryboardUniquenessAudit | null>(null);
  const [ledgerReport, setLedgerReport] = useState<KidsCinemaUniquenessReport | null>(null);
  const [regenerating, setRegenerating] = useState<Set<number>>(new Set());
  const [swappingShot, setSwappingShot] = useState<number | null>(null);
  const [unlocked, setUnlocked] = useState<Set<number>>(new Set());
  const [editShot, setEditShot] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [planSnapshot, setPlanSnapshot] = useState<{ title: string; script: string } | null>(null);

  // Active shot & studio inspector state
  const [selectedShotIndex, setSelectedShotIndex] = useState<number>(0);
  const [inspectorTab, setInspectorTab] = useState<string>("presets");
  const [overriddenFgShots, setOverriddenFgShots] = useState<Set<number>>(new Set());

  // Scene swap draft state for the currently selected shot
  const [swapEnv, setSwapEnv] = useState<KidsCinemaEnvironment>("sabr_moonlit_prayer_room");
  const [swapTime, setSwapTime] = useState<KidsCinemaTimeOfDay>("night");
  const [swapWeather, setSwapWeather] = useState<KidsCinemaWeather>("clear");
  const [swapLighting, setSwapLighting] = useState<KidsCinemaLightingRecipe>("sabr_warm_window");

  // Refs for async polling & debounced control sync
  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;
  const mountedRef = useRef(true);
  const pollTimerRef = useRef<number | null>(null);
  const pollDeadlineRef = useRef(0);
  const idleMissingSinceRef = useRef<number | null>(null);
  const pollErrorsRef = useRef(0);
  const lastServerErrorRef = useRef<string | null>(null);
  const activeIdRef = useRef<string | undefined>(value.storyboardId);
  activeIdRef.current = value.storyboardId;
  const pollGenRef = useRef(0);
  const announceRef = useRef(true);
  const restoreUnlockedRef = useRef(false);

  // Per-shot debounced control sync timers + optimistic dirty patches so background polls never overwrite slider drags
  const debounceTimersRef = useRef<Map<number, number>>(new Map());
  const dirtyPatchesRef = useRef<Map<number, PendingControlPatch>>(new Map());

  const emit = useCallback((patch: Partial<KidsCinemaSelection>) => {
    const next = { ...valueRef.current, ...patch };
    valueRef.current = next;
    onChangeRef.current(next);
  }, []);

  const clearPollTimer = () => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const clearDebounceTimers = () => {
    for (const t of debounceTimersRef.current.values()) {
      window.clearTimeout(t);
    }
    debounceTimersRef.current.clear();
    dirtyPatchesRef.current.clear();
  };

  const refreshUniquenessReport = useCallback(
    async (sbId?: string) => {
      try {
        const rep = await runUniquenessReport({ data: sbId ? { storyboardId: sbId } : {} });
        if (!mountedRef.current) return;
        setLedgerReport(rep);
        if (rep.uniqueness) setUniquenessAudit(rep.uniqueness);
        if (rep.dailyCap > 0) setUsage({ used: rep.dailyUsed, cap: rep.dailyCap });
      } catch {
        // Non-blocking telemetry read
      }
    },
    [runUniquenessReport],
  );

  // Merge any in-flight optimistic control tweaks onto a server-returned plan so sliders never snap back
  const mergeDirtyControlsIntoPlan = (serverPlan: KidsCinemaShotPlan): KidsCinemaShotPlan => {
    const now = Date.now();
    let changed = false;
    const mergedShots = serverPlan.shots.map((shot) => {
      const dirty = dirtyPatchesRef.current.get(shot.shotIndex);
      if (!dirty || now - dirty.updatedAt > 2500) return shot;
      changed = true;
      return {
        ...shot,
        controls: clampShotControls({ ...shot.controls, ...(dirty.controls || {}) }),
        ...(dirty.camera !== undefined ? { camera: dirty.camera } : {}),
        ...(dirty.transitionIn !== undefined ? { transitionIn: dirty.transitionIn } : {}),
        ...(dirty.atmosphere !== undefined ? { atmosphere: dirty.atmosphere } : {}),
        ...(dirty.foreground !== undefined ? { foreground: dirty.foreground } : {}),
      };
    });
    return changed ? { ...serverPlan, shots: mergedShots } : serverPlan;
  };

  const computeLocked = (list: PlateStatus[], skip: Set<number>): KidsCinemaLockedPlate[] =>
    list
      .filter((p): p is PlateStatus & { cacheKey: string } => Boolean(p.cacheKey))
      .filter((p) => !skip.has(p.shotIndex))
      .map((p) => ({ shotIndex: p.shotIndex, cacheKey: p.cacheKey }));

  const sameLocked = (a: KidsCinemaLockedPlate[], b: KidsCinemaLockedPlate[]) =>
    a.length === b.length &&
    a.every((x, i) => x.shotIndex === b[i].shotIndex && x.cacheKey === b[i].cacheKey);

  const pollOnce = async (id: string, gen: number) => {
    pollTimerRef.current = null;
    const stale = () =>
      !mountedRef.current || activeIdRef.current !== id || pollGenRef.current !== gen;
    if (stale()) return;
    let st: StatusResult;
    try {
      st = await runStatus({ data: { storyboardId: id } });
      pollErrorsRef.current = 0;
    } catch (e) {
      pollErrorsRef.current++;
      if (stale()) return;
      if (pollErrorsRef.current >= 3) {
        setPolling(false);
        toast.error(errMsg(e, "Неуспешна проверка на статуса на кадрите"));
        return;
      }
      pollTimerRef.current = window.setTimeout(
        () => void pollRef.current(id, gen),
        POLL_INTERVAL_MS,
      );
      return;
    }
    if (stale()) return;

    if (!st.found) {
      setPolling(false);
      if (announceRef.current) toast.error("Storyboard-ът е изтекъл. Генерирайте кадрите отново.");
      return;
    }

    setPlates(st.plates);
    setUsage(st.usage);
    if (st.uniqueness) setUniquenessAudit(st.uniqueness);

    setRegenerating((prev) => {
      if (prev.size === 0) return prev;
      const n = new Set(prev);
      for (const p of st.plates) if (p.cacheKey && !p.running) n.delete(p.shotIndex);
      return n.size === prev.size ? prev : n;
    });

    if (restoreUnlockedRef.current) {
      restoreUnlockedRef.current = false;
      const lockedKeys = new Set(valueRef.current.lockedPlates.map((p) => p.cacheKey));
      const restored = new Set(
        st.plates.filter((p) => p.cacheKey && !lockedKeys.has(p.cacheKey)).map((p) => p.shotIndex),
      );
      unlockedRef.current = restored;
      setUnlocked(restored);
    }

    const locked = computeLocked(st.plates, unlockedRef.current);
    const mergedPlan = mergeDirtyControlsIntoPlan(st.plan);
    const cur = valueRef.current;
    if (!sameLocked(locked, cur.lockedPlates) || cur.plan !== mergedPlan) {
      emit({ lockedPlates: locked, plan: mergedPlan, storyboardId: id });
    }

    if (st.error && st.error !== lastServerErrorRef.current) {
      lastServerErrorRef.current = st.error;
      toast.error(`Грешка при генериране на кадри: ${st.error}`);
    }

    const anyRunning = st.plates.some((p) => p.running);
    const anyMissing = st.plates.some((p) => !p.cacheKey);
    let keepPolling = anyRunning || anyMissing;
    if (!anyRunning && anyMissing) {
      const now = Date.now();
      if (idleMissingSinceRef.current === null) idleMissingSinceRef.current = now;
      if (st.error || now - idleMissingSinceRef.current > IDLE_MISSING_STOP_MS) keepPolling = false;
    } else {
      idleMissingSinceRef.current = null;
    }

    if (keepPolling && Date.now() < pollDeadlineRef.current) {
      pollTimerRef.current = window.setTimeout(
        () => void pollRef.current(id, gen),
        POLL_INTERVAL_MS,
      );
      return;
    }
    setPolling(false);
    setRegenerating(new Set());
    if (!announceRef.current) return;
    if (keepPolling) {
      toast.message(
        "Генерирането отнема повече време — останалите кадри ще се създадат при рендиране.",
      );
    } else if (!anyMissing) {
      toast.success("Всички 2.5D кадри са готови ✨");
      void refreshUniquenessReport(id);
    }
  };
  const pollRef = useRef(pollOnce);
  pollRef.current = pollOnce;

  const startPolling = (id: string, announce = true, immediateMs = 550) => {
    clearPollTimer();
    announceRef.current = announce;
    activeIdRef.current = id;
    const gen = ++pollGenRef.current;
    pollDeadlineRef.current = Date.now() + POLL_CAP_MS;
    idleMissingSinceRef.current = null;
    pollErrorsRef.current = 0;
    setPolling(true);
    pollTimerRef.current = window.setTimeout(() => void pollRef.current(id, gen), immediateMs);
  };
  const startPollingRef = useRef(startPolling);
  startPollingRef.current = startPolling;

  // Mount: hydrate existing storyboard & subscribe to SSE `nur:storyboard-updated` push events!
  useEffect(() => {
    mountedRef.current = true;
    const existing = valueRef.current.storyboardId;
    if (existing && valueRef.current.plan) {
      restoreUnlockedRef.current = valueRef.current.lockedPlates.length > 0;
      startPollingRef.current(existing, false, 120);
    }
    void refreshUniquenessReport(existing);

    const onSseStoryboardUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<{ storyboardId?: string; reason?: string }>).detail;
      const curId = activeIdRef.current;
      if (!curId) return;
      if (detail?.storyboardId && detail.storyboardId !== curId) return;
      // Skip heavy image status fetch when SSE echoes our own control/preset update
      if (detail?.reason === "controls_updated" || detail?.reason === "preset_applied") return;
      clearPollTimer();
      const gen = ++pollGenRef.current;
      pollTimerRef.current = window.setTimeout(() => void pollRef.current(curId, gen), 60);
    };

    if (typeof window !== "undefined") {
      window.addEventListener("nur:storyboard-updated", onSseStoryboardUpdated);
    }

    return () => {
      mountedRef.current = false;
      clearPollTimer();
      clearDebounceTimers();
      if (typeof window !== "undefined") {
        window.removeEventListener("nur:storyboard-updated", onSseStoryboardUpdated);
      }
    };
  }, [refreshUniquenessReport]);

  const shots = value.plan?.shots ?? [];

  // Keep selectedShotIndex valid & sync scene-swap draft selectors when user picks another shot
  const selectedShot: KidsCinemaShotSpec | null = useMemo(() => {
    if (!shots.length) return null;
    return shots.find((s) => s.shotIndex === selectedShotIndex) ?? shots[0];
  }, [shots, selectedShotIndex]);

  useEffect(() => {
    if (!selectedShot) return;
    if (selectedShot.shotIndex !== selectedShotIndex) {
      setSelectedShotIndex(selectedShot.shotIndex);
    }
    setSwapEnv(selectedShot.environment);
    setSwapTime(selectedShot.timeOfDay);
    setSwapWeather(selectedShot.weather);
    setSwapLighting(selectedShot.lighting);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedShot?.shotIndex,
    selectedShot?.environment,
    selectedShot?.timeOfDay,
    selectedShot?.weather,
    selectedShot?.lighting,
  ]);

  const resetStoryboard = () => {
    clearPollTimer();
    clearDebounceTimers();
    pollGenRef.current++;
    activeIdRef.current = undefined;
    setPolling(false);
    setPlates([]);
    setUnlocked(new Set());
    setRegenerating(new Set());
    setOverriddenFgShots(new Set());
    setPlanSnapshot(null);
    setUniquenessAudit(null);
  };

  // Zero-latency optimistic shot update + 250ms debounced server persistence (never regenerates plate!)
  const applyOptimisticShotPatch = useCallback(
    (
      shotIndex: number,
      patch: {
        controls?: Partial<KidsCinemaShotControls>;
        camera?: KidsCinemaCameraMove;
        transitionIn?: KidsCinemaTransition;
        atmosphere?: KidsCinemaAtmosphereKind[];
        foreground?: KidsCinemaForegroundKind;
      },
    ) => {
      const curPlan = valueRef.current.plan;
      if (!curPlan) return;

      const updatedShots = curPlan.shots.map((s) => {
        if (s.shotIndex !== shotIndex) return s;
        const nextControls = patch.controls
          ? clampShotControls({ ...s.controls, ...patch.controls })
          : clampShotControls(s.controls);
        return {
          ...s,
          controls: nextControls,
          ...(patch.camera !== undefined ? { camera: patch.camera } : {}),
          ...(patch.transitionIn !== undefined ? { transitionIn: patch.transitionIn } : {}),
          ...(patch.atmosphere !== undefined ? { atmosphere: patch.atmosphere } : {}),
          ...(patch.foreground !== undefined ? { foreground: patch.foreground } : {}),
        };
      });

      if (patch.foreground !== undefined) {
        setOverriddenFgShots((prev) => {
          const next = new Set(prev);
          next.add(shotIndex);
          return next;
        });
      }

      const nextPlan: KidsCinemaShotPlan = { ...curPlan, shots: updatedShots };
      emit({ plan: nextPlan });

      const prevDirty = dirtyPatchesRef.current.get(shotIndex);
      const mergedDirty: PendingControlPatch = {
        controls: { ...(prevDirty?.controls || {}), ...(patch.controls || {}) },
        camera: patch.camera ?? prevDirty?.camera,
        transitionIn: patch.transitionIn ?? prevDirty?.transitionIn,
        atmosphere: patch.atmosphere ?? prevDirty?.atmosphere,
        foreground: patch.foreground ?? prevDirty?.foreground,
        updatedAt: Date.now(),
      };
      dirtyPatchesRef.current.set(shotIndex, mergedDirty);

      const sbId = valueRef.current.storyboardId;
      if (!sbId) return;

      const existingTimer = debounceTimersRef.current.get(shotIndex);
      if (existingTimer !== undefined) window.clearTimeout(existingTimer);

      const timerId = window.setTimeout(async () => {
        debounceTimersRef.current.delete(shotIndex);
        const toSend = dirtyPatchesRef.current.get(shotIndex);
        if (!toSend) return;
        try {
          await runUpdateControls({
            data: {
              storyboardId: sbId,
              shotIndex,
              controls: toSend.controls,
              camera: toSend.camera,
              transitionIn: toSend.transitionIn,
              atmosphere: toSend.atmosphere,
              foreground: toSend.foreground,
            },
          });
          // Clear dirty marker only if no newer keystroke arrived while awaiting
          if (dirtyPatchesRef.current.get(shotIndex) === toSend) {
            dirtyPatchesRef.current.delete(shotIndex);
          }
        } catch (e) {
          if (mountedRef.current) {
            toast.error(errMsg(e, "Неуспешно запазване на контролите"));
          }
        }
      }, CONTROLS_DEBOUNCE_MS);

      debounceTimersRef.current.set(shotIndex, timerId);
    },
    [emit, runUpdateControls],
  );

  const onApplyPreset = async (preset: KidsCinemaVisualPreset, scope: "shot" | "all") => {
    const curPlan = valueRef.current.plan;
    if (!curPlan) return;
    const targetShotIndex = scope === "shot" ? (selectedShot?.shotIndex ?? 0) : undefined;
    const clamped = clampShotControls(preset.controls);

    // Clear pending debounced control saves for affected shot(s) so stale sliders cannot overwrite the preset
    if (targetShotIndex !== undefined) {
      const pendingTimer = debounceTimersRef.current.get(targetShotIndex);
      if (pendingTimer !== undefined) {
        window.clearTimeout(pendingTimer);
        debounceTimersRef.current.delete(targetShotIndex);
      }
      dirtyPatchesRef.current.delete(targetShotIndex);
    } else {
      for (const timerId of debounceTimersRef.current.values()) {
        window.clearTimeout(timerId);
      }
      debounceTimersRef.current.clear();
      dirtyPatchesRef.current.clear();
    }

    // 1. Optimistic 0ms client update
    const updatedShots = curPlan.shots.map((s) => {
      if (targetShotIndex !== undefined && s.shotIndex !== targetShotIndex) return s;
      const nextLighting =
        preset.lighting
          ? s.symbolicOnly &&
            preset.lighting !== "divine_beam" &&
            preset.lighting !== "noor_orb" &&
            preset.lighting !== "safideen_champagne_cone"
            ? s.lighting
            : preset.lighting
          : s.lighting;
      return {
        ...s,
        controls: { ...clamped },
        ...(preset.atmosphere !== undefined ? { atmosphere: [...preset.atmosphere] } : {}),
        lighting: nextLighting,
      };
    });
    emit({ plan: { ...curPlan, shots: updatedShots }, activePresetId: preset.id });

    toast.success(
      scope === "shot"
        ? `Пресет „${preset.labelBg}“ е приложен за Кадър #${(targetShotIndex ?? 0) + 1}`
        : `Пресет „${preset.labelBg}“ е приложен за всички ${curPlan.shots.length} кадъра`,
    );

    // 2. Persist on server storyboard without regenerating plates
    const sbId = valueRef.current.storyboardId;
    if (!sbId) return;
    try {
      const res = await runApplyPreset({
        data: {
          storyboardId: sbId,
          presetId: preset.id,
          ...(targetShotIndex !== undefined ? { shotIndex: targetShotIndex } : {}),
        },
      });
      if (mountedRef.current) {
        emit({ plan: mergeDirtyControlsIntoPlan(res.plan), activePresetId: preset.id });
      }
    } catch (e) {
      if (mountedRef.current) toast.error(errMsg(e, "Грешка при прилагане на пресета"));
    }
  };

  const onGenerate = async () => {
    if (!script.trim()) {
      toast.error("Липсва текст — първо добавете български превод.");
      return;
    }
    setPlanning(true);
    resetStoryboard();
    lastServerErrorRef.current = null;
    try {
      const cur = valueRef.current;
      const r = await runPlan({
        data: {
          title,
          script,
          styleMode: cur.styleMode,
          characterMode: cur.characterMode,
          durationSec,
        },
      });
      if (!mountedRef.current) return;
      emit({ storyboardId: r.storyboardId, plan: r.plan, lockedPlates: [] });
      setSelectedShotIndex(r.plan.shots[0]?.shotIndex ?? 0);
      setPlanSnapshot({ title, script });
      setPlates(
        r.plan.shots.map((s) => ({
          shotIndex: s.shotIndex,
          running: true,
          cacheKey: null,
          source: null,
          fallbackReason: null,
          previewUrl: null,
          layout: null,
          layerPreviewUrls: [],
        })),
      );
      await runStart({ data: { storyboardId: r.storyboardId } });
      if (!mountedRef.current) return;
      toast.message(`Режисьорът планира ${r.plan.shots.length} уникални кадъра — рисувам 2.5D фоновете…`);
      startPolling(r.storyboardId);
      void refreshUniquenessReport(r.storyboardId);
    } catch (e) {
      if (mountedRef.current) {
        setPlates((prev) => prev.map((p) => ({ ...p, running: false })));
      }
      toast.error(errMsg(e, "Неуспешно планиране на кадрите"));
    } finally {
      if (mountedRef.current) setPlanning(false);
    }
  };

  const onRegenerate = async (shotIndex: number, description?: string) => {
    const id = valueRef.current.storyboardId;
    if (!id) return;
    clearPollTimer();
    pollGenRef.current++;
    setRegenerating((s) => new Set(s).add(shotIndex));
    setUnlocked((s) => {
      const n = new Set(s);
      n.delete(shotIndex);
      return n;
    });
    setOverriddenFgShots((s) => {
      const n = new Set(s);
      n.delete(shotIndex);
      return n;
    });
    setPlates((list) =>
      list.map((p) =>
        p.shotIndex === shotIndex
          ? {
              ...p,
              running: true,
              cacheKey: null,
              previewUrl: null,
              source: null,
              layout: null,
              layerPreviewUrls: [],
            }
          : p,
      ),
    );
    emit({
      lockedPlates: valueRef.current.lockedPlates.filter((p) => p.shotIndex !== shotIndex),
    });
    try {
      const r = await runRegenerate({ data: { storyboardId: id, shotIndex, description } });
      if (!mountedRef.current) return;
      emit({ plan: mergeDirtyControlsIntoPlan(r.plan) });
      lastServerErrorRef.current = null;
      startPolling(id, true, 350);
    } catch (e) {
      toast.error(errMsg(e, "Неуспешно регенериране на кадъра"));
      setRegenerating((s) => {
        const n = new Set(s);
        n.delete(shotIndex);
        return n;
      });
      startPolling(id);
    }
  };

  const onSwapScene = async () => {
    const id = valueRef.current.storyboardId;
    const shot = selectedShot;
    if (!id || !shot) return;

    const collision = shots.find(
      (s) => s.shotIndex !== shot.shotIndex && s.environment === swapEnv,
    );
    if (collision) {
      toast.error(
        `Тази среда вече се използва в Кадър #${collision.shotIndex + 1} — изберете уникална сцена!`,
      );
      return;
    }

    clearPollTimer();
    pollGenRef.current++;
    setSwappingShot(shot.shotIndex);
    setRegenerating((s) => new Set(s).add(shot.shotIndex));
    setUnlocked((s) => {
      const n = new Set(s);
      n.delete(shot.shotIndex);
      return n;
    });
    setOverriddenFgShots((s) => {
      const n = new Set(s);
      n.delete(shot.shotIndex);
      return n;
    });
    setPlates((list) =>
      list.map((p) =>
        p.shotIndex === shot.shotIndex
          ? {
              ...p,
              running: true,
              cacheKey: null,
              previewUrl: null,
              source: null,
              layout: null,
              layerPreviewUrls: [],
            }
          : p,
      ),
    );
    emit({
      lockedPlates: valueRef.current.lockedPlates.filter((p) => p.shotIndex !== shot.shotIndex),
    });

    try {
      const res = await runSwapScene({
        data: {
          storyboardId: id,
          shotIndex: shot.shotIndex,
          environment: swapEnv,
          timeOfDay: swapTime,
          weather: swapWeather,
          lighting: swapLighting,
        },
      });
      if (!mountedRef.current) return;
      emit({ plan: mergeDirtyControlsIntoPlan(res.plan) });
      toast.success(
        `Кадър #${shot.shotIndex + 1} е сменен на „${KIDS_ENV_LABELS_BG[swapEnv]}“ — рисувам новия 2.5D фон…`,
      );
      lastServerErrorRef.current = null;
      startPolling(id, true, 300);
      void refreshUniquenessReport(id);
    } catch (e) {
      toast.error(errMsg(e, "Неуспешна смяна на сцената"));
      setRegenerating((s) => {
        const n = new Set(s);
        n.delete(shot.shotIndex);
        return n;
      });
      startPolling(id);
    } finally {
      if (mountedRef.current) setSwappingShot(null);
    }
  };

  const toggleLock = (plate: PlateStatus) => {
    if (!plate.cacheKey) return;
    const isUnlocked = unlocked.has(plate.shotIndex);
    const nextUnlocked = new Set(unlocked);
    if (isUnlocked) nextUnlocked.delete(plate.shotIndex);
    else nextUnlocked.add(plate.shotIndex);
    setUnlocked(nextUnlocked);
    unlockedRef.current = nextUnlocked;
    emit({ lockedPlates: computeLocked(plates, nextUnlocked) });
  };

  const onStyleChange = (mode: KidsCinemaStyleMode) => {
    if (mode === value.styleMode) return;
    if (value.plan) {
      resetStoryboard();
      emit({
        styleMode: mode,
        plan: undefined,
        storyboardId: undefined,
        lockedPlates: [],
        activePresetId: undefined,
      });
      toast.message("Стилът е сменен — генерирайте кадрите отново.");
    } else {
      emit({ styleMode: mode });
    }
  };

  const onCharacterChange = (mode: KidsCinemaCharacterMode) => {
    if (mode === value.characterMode) return;
    if (value.plan) {
      resetStoryboard();
      emit({
        characterMode: mode,
        plan: undefined,
        storyboardId: undefined,
        lockedPlates: [],
      });
      toast.message("Режимът на персонажите е сменен — генерирайте кадрите отново.");
    } else {
      emit({ characterMode: mode });
    }
  };

  const textStale = useMemo(
    () =>
      Boolean(value.plan && planSnapshot) &&
      textChangedSubstantially(planSnapshot ?? { title: "", script: "" }, { title, script }),
    [value.plan, planSnapshot, title, script],
  );

  // Live intra-video uniqueness map (`environment -> shotIndex`)
  const envOwnerMap = useMemo(() => {
    const m = new Map<KidsCinemaEnvironment, number>();
    for (const s of shots) {
      if (!m.has(s.environment)) m.set(s.environment, s.shotIndex);
    }
    return m;
  }, [shots]);

  const uniqueEnvCount = envOwnerMap.size;
  const zeroIntraRepeats =
    shots.length > 0
      ? uniqueEnvCount === shots.length && (uniquenessAudit ? uniquenessAudit.zeroIntraRepeats : true)
      : true;

  const plateByIndex = useMemo(() => new Map(plates.map((p) => [p.shotIndex, p])), [plates]);
  const doneCount = shots.filter((s) => plateByIndex.get(s.shotIndex)?.cacheKey).length;
  const multiLayerCount = shots.filter(
    (s) => (plateByIndex.get(s.shotIndex)?.layerPreviewUrls?.length ?? 0) >= 2,
  ).length;
  const busy = planning;

  const activeControls = clampShotControls(selectedShot?.controls);
  const activeAtmosphere: KidsCinemaAtmosphereKind[] = useMemo(() => {
    if (!selectedShot) return [];
    return selectedShot.atmosphere !== undefined
      ? selectedShot.atmosphere
      : deriveDefaultAtmosphere(selectedShot);
  }, [selectedShot]);
  const activeForeground: KidsCinemaForegroundKind = useMemo(() => {
    if (!selectedShot) return "none";
    return selectedShot.foreground ?? deriveDefaultForeground(selectedShot, selectedShot.shotIndex);
  }, [selectedShot]);

  return (
    <Card className="glass-card mt-6 p-5 space-y-5 animate-fade-up border-amber-500/35">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clapperboard className="size-5 text-amber-400" aria-hidden />
              🎬 Кадри — Sabr × SafiDeen Детско Кино 2.5D
            </h2>
            <Badge
              variant="outline"
              className="border-amber-500/40 bg-amber-500/10 text-amber-300 text-[10px] font-ui"
            >
              44 Уникални Сцени · 60 FPS Жив Контрол
            </Badge>
          </div>
          <p className="font-ui text-xs text-muted-foreground max-w-2xl">
            Многослойни 2.5D паралакс фонове за всеки кадър според смисъла на текста — 100% Халал
            (без лица, хора, животни или музикални инструменти). Всяка настройка се отразява
            мигновено в живия преглед и при финалното рендиране.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="kids-cinema-enabled" className="font-ui text-sm cursor-pointer">
            Уникални фонове (Детско кино)
          </Label>
          <Switch
            id="kids-cinema-enabled"
            checked={value.enabled}
            onCheckedChange={(v) => emit({ enabled: v })}
          />
        </div>
      </div>

      {!value.enabled ? (
        <p className="font-ui text-xs text-muted-foreground rounded-lg border border-border/40 bg-background/40 p-3">
          Изключено — ще се използва избраният стоков фон (Pexels / качен).
        </p>
      ) : (
        <div className="space-y-5">
          {/* Zero-Repetition Shield Banner */}
          <div className="rounded-xl border border-emerald-500/35 bg-gradient-to-r from-emerald-950/45 via-background/60 to-amber-950/25 px-3.5 py-2.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="size-4 text-emerald-400 shrink-0" />
              <div className="font-ui text-xs">
                <span className="font-semibold text-emerald-300">
                  {zeroIntraRepeats
                    ? "100% Уникални сцени · 0 повторения"
                    : "Открити дублирани среди — сменете от инспектора"}
                </span>
                <span className="text-muted-foreground ml-2">
                  {shots.length > 0
                    ? `${uniqueEnvCount}/${shots.length} уникални среди в това видео`
                    : "Автоматична защита срещу повтарящи се фонове във и между видеата"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap text-[11px] font-ui">
              {ledgerReport && (
                <span className="px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-200">
                  Регистър: {ledgerReport.trackedVideos} видеа ·{" "}
                  {ledgerReport.uniqueEnvironmentsUsed}/44 използвани среди
                </span>
              )}
              {multiLayerCount > 0 && (
                <span className="px-2 py-0.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-200 flex items-center gap-1">
                  <Layers className="size-3" />
                  {multiLayerCount} многослойни 2.5D фона
                </span>
              )}
            </div>
          </div>

          {/* 6 Style Modes Selector with Sabr 3D & SafiDeen Gold Featured Badges */}
          <div className="space-y-2">
            <p className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Визуален стил (6 кинематографични свята)
            </p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Стил на кадрите">
              {ALL_KIDS_CINEMA_STYLE_MODES.map((mode) => {
                const active = value.styleMode === mode;
                const featured = FEATURED_STYLE_BADGES[mode];
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={busy}
                    onClick={() => onStyleChange(mode)}
                    className={`font-ui text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                      active
                        ? "border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.2)]"
                        : featured
                          ? "border-amber-500/40 bg-amber-500/5 text-foreground/90 hover:border-amber-400 hover:bg-amber-500/15"
                          : "border-border/50 bg-background/40 text-muted-foreground hover:border-amber-500/50 hover:text-foreground"
                    }`}
                  >
                    {featured && (
                      <span
                        className={`text-[9px] uppercase tracking-wide px-1.5 py-0.5 rounded-full leading-none ${featured.className}`}
                      >
                        {featured.label}
                      </span>
                    )}
                    <span>{KIDS_STYLE_LABELS_BG[mode] ?? mode}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Character Mode + Daily AI Usage + Generate Button */}
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <div className="space-y-2">
              <p className="font-ui text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Персонажи (Халал)
              </p>
              <div
                className="inline-flex rounded-lg border border-border/50 bg-background/40 p-0.5"
                role="radiogroup"
                aria-label="Персонажи"
              >
                {(
                  [
                    ["shaykh_3d_halal", "🎬 3D Salafi Шейх (Изиграва думите)"],
                    ["faceless_silhouettes", "Безлики силуети (в гръб)"],
                    ["none", "Без персонажи"],
                  ] as const
                ).map(([mode, label]) => {
                  const active = value.characterMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      disabled={busy}
                      onClick={() => onCharacterChange(mode)}
                      className={`font-ui text-xs px-3 py-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-50 ${
                        active
                          ? "bg-emerald-500/20 text-emerald-300 font-medium"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {usage && usage.cap > 0 && (
                <span className="font-ui text-xs text-muted-foreground" aria-live="polite">
                  AI изображения днес:{" "}
                  <span
                    className={
                      usage.used >= usage.cap ? "text-amber-400 font-semibold" : "text-emerald-400"
                    }
                  >
                    {usage.used}/{usage.cap}
                  </span>
                </span>
              )}
              <Button
                type="button"
                onClick={onGenerate}
                disabled={busy || !script.trim()}
                className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold cursor-pointer shadow-sm"
              >
                {planning ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-1.5" /> Планирам уникални кадри…
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4 mr-1.5" />
                    {value.plan ? "Генерирай кадри отново" : "Генерирай кадри"}
                  </>
                )}
              </Button>
            </div>
          </div>

          {textStale && (
            <p
              className="font-ui text-xs text-amber-300/90 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2"
              role="status"
            >
              Текстът е променен — препоръчва се да генерирате кадрите отново.
            </p>
          )}

          {!value.plan && !planning && (
            <p className="font-ui text-xs text-muted-foreground">
              Натиснете „Генерирай кадри“, за да отворите 60fps студиото за жив паралакс, Sabr &
              SafiDeen пресети и контрол на всеки кадър (или рендирайте директно — сървърът ще ги
              създаде автоматично).
            </p>
          )}

          {/* MASTER STORYBOARD STRIP + 2-COLUMN LIVE STUDIO */}
          {shots.length > 0 && (
            <div className="space-y-5 pt-1">
              {/* 1. Horizontal Interactive Shot Strip */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-ui text-xs text-muted-foreground flex-wrap gap-2">
                  <span aria-live="polite" className="font-medium text-foreground/90">
                    Готови кадри: {doneCount}/{shots.length}
                    {polling && <Loader2 className="inline size-3.5 animate-spin ml-1.5 text-amber-400" />}
                    <span className="text-muted-foreground font-normal ml-2">
                      · Изберете кадър за реално-времеви 2.5D контрол по-долу
                    </span>
                  </span>
                  {value.plan?.source === "procedural_grammar" && (
                    <span className="text-amber-400/85">
                      Процедурен режисьор (100% офлайн уникална граматика)
                    </span>
                  )}
                </div>

                <div className="flex gap-3 overflow-x-auto pb-2.5 pt-1 px-0.5 snap-x" role="list">
                  {shots.map((shot) => {
                    const plate = plateByIndex.get(shot.shotIndex);
                    const running =
                      Boolean(plate?.running) ||
                      regenerating.has(shot.shotIndex) ||
                      (!plate?.cacheKey && polling);
                    const badge = sourceBadge(plate?.source ?? null);
                    const has25D = (plate?.layerPreviewUrls?.length ?? 0) >= 2;
                    const isLocked = Boolean(plate?.cacheKey) && !unlocked.has(shot.shotIndex);
                    const isSelected = selectedShot?.shotIndex === shot.shotIndex;
                    const envLabel = KIDS_ENV_LABELS_BG[shot.environment] ?? shot.environment;
                    const timeLabel = KIDS_TIME_LABELS_BG[shot.timeOfDay] ?? shot.timeOfDay;

                    const tooltip = [
                      `Кадър ${shot.shotIndex + 1}: ${envLabel} (${timeLabel})`,
                      `Текст: ${shot.text}`,
                      plate?.fallbackReason ? `Резервен режим: ${plate.fallbackReason}` : "",
                    ]
                      .filter(Boolean)
                      .join("\n");

                    return (
                      <div
                        key={shot.shotIndex}
                        onClick={() => setSelectedShotIndex(shot.shotIndex)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedShotIndex(shot.shotIndex);
                          }
                        }}
                        tabIndex={0}
                        role="listitem"
                        className="w-28 shrink-0 snap-start space-y-1.5 cursor-pointer group focus:outline-none"
                      >
                        <div
                          className={`relative w-28 aspect-[9/16] rounded-xl overflow-hidden border transition-all ${
                            isSelected
                              ? "border-amber-400 ring-2 ring-amber-400/80 shadow-[0_0_18px_rgba(251,191,36,0.3)]"
                              : "border-border/50 bg-muted/40 group-hover:border-amber-500/60"
                          }`}
                          title={tooltip}
                        >
                          {plate?.previewUrl && !regenerating.has(shot.shotIndex) ? (
                            <img
                              src={plate.previewUrl}
                              alt={`Кадър ${shot.shotIndex + 1}: ${envLabel}`}
                              className="absolute inset-0 size-full object-cover"
                            />
                          ) : (
                            <div
                              className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center"
                              style={{
                                background: `linear-gradient(180deg, ${shot.palette.skyTop} 0%, ${shot.palette.horizon} 62%, ${shot.palette.near} 100%)`,
                              }}
                            >
                              {running ? (
                                <Loader2
                                  className="size-5 animate-spin text-amber-300 drop-shadow"
                                  aria-label="Генерира се"
                                />
                              ) : (
                                <span className="font-ui text-[10px] text-white/85 bg-black/50 px-1.5 py-0.5 rounded">
                                  2.5D макет
                                </span>
                              )}
                            </div>
                          )}

                          {/* Top-Left Shot Number */}
                          <span
                            className={`absolute top-1 left-1 font-ui text-[10px] font-bold rounded px-1.5 py-0.5 ${
                              isSelected ? "bg-amber-400 text-black" : "bg-black/70 text-white"
                            }`}
                          >
                            #{shot.shotIndex + 1}
                          </span>

                          {/* Top-Right Source + 2.5D Badges */}
                          <div className="absolute top-1 right-1 flex flex-col items-end gap-0.5">
                            {badge && !regenerating.has(shot.shotIndex) && (
                              <span
                                className={`font-ui text-[9px] font-bold rounded px-1 leading-tight ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            )}
                            {has25D && !regenerating.has(shot.shotIndex) && (
                              <span className="font-mono text-[8px] font-extrabold rounded px-1 bg-purple-500/90 text-white leading-tight">
                                2.5D
                              </span>
                            )}
                          </div>

                          {/* Quick Action Bar */}
                          <div
                            className="absolute bottom-1 inset-x-1 flex justify-between gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => void onRegenerate(shot.shotIndex)}
                              disabled={running || busy}
                              className="size-6 rounded bg-black/65 text-white flex items-center justify-center hover:bg-black/85 disabled:opacity-40 cursor-pointer"
                              aria-label={`Нов вариант на кадър ${shot.shotIndex + 1}`}
                              title="Нов вариант"
                            >
                              <RefreshCw className="size-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => plate && toggleLock(plate)}
                              disabled={!plate?.cacheKey}
                              className={`size-6 rounded flex items-center justify-center disabled:opacity-40 cursor-pointer ${
                                isLocked
                                  ? "bg-emerald-500/85 text-black hover:bg-emerald-500"
                                  : "bg-black/65 text-white hover:bg-black/85"
                              }`}
                              aria-pressed={isLocked}
                              aria-label={
                                isLocked
                                  ? `Отключи кадър ${shot.shotIndex + 1}`
                                  : `Заключи кадър ${shot.shotIndex + 1}`
                              }
                              title={
                                isLocked
                                  ? "Заключен — използва се при рендиране"
                                  : "Отключен — ще се прегенерира"
                              }
                            >
                              {isLocked ? <Lock className="size-3" /> : <Unlock className="size-3" />}
                            </button>
                            <Popover
                              open={editShot === shot.shotIndex}
                              onOpenChange={(o) => {
                                if (o) {
                                  setEditShot(shot.shotIndex);
                                  setEditText(shot.description);
                                } else {
                                  setEditShot(null);
                                }
                              }}
                            >
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  disabled={running || busy}
                                  className="size-6 rounded bg-black/65 text-white flex items-center justify-center hover:bg-black/85 disabled:opacity-40 cursor-pointer"
                                  aria-label={`Редактирай описанието на кадър ${shot.shotIndex + 1}`}
                                  title="Редактирай описанието"
                                >
                                  <Pencil className="size-3" />
                                </button>
                              </PopoverTrigger>
                              <PopoverContent className="w-80 space-y-2" align="start">
                                <Label
                                  htmlFor={`kc-desc-${shot.shotIndex}`}
                                  className="font-ui text-xs font-semibold"
                                >
                                  Описание на кадър {shot.shotIndex + 1} (на английски)
                                </Label>
                                <Textarea
                                  id={`kc-desc-${shot.shotIndex}`}
                                  rows={5}
                                  maxLength={420}
                                  value={editText}
                                  onChange={(e) => setEditText(e.target.value)}
                                  className="text-xs"
                                />
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-ui text-[10px] text-muted-foreground">
                                    {editText.length}/420 · без хора и лица
                                  </span>
                                  <div className="flex gap-1.5">
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => setEditShot(null)}
                                    >
                                      Отказ
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      disabled={!editText.trim()}
                                      onClick={() => {
                                        const desc = editText.trim();
                                        setEditShot(null);
                                        void onRegenerate(shot.shotIndex, desc);
                                      }}
                                    >
                                      Прегенерирай
                                    </Button>
                                  </div>
                                </div>
                              </PopoverContent>
                            </Popover>
                          </div>
                        </div>

                        <p
                          className={`font-ui text-[10px] leading-tight truncate font-medium ${
                            isSelected ? "text-amber-300" : "text-emerald-300/90"
                          }`}
                        >
                          {envLabel}
                        </p>
                        <p className="font-ui text-[10px] leading-tight text-muted-foreground line-clamp-2">
                          {firstWords(shot.text)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Responsive 2-Column Real-Time Visual Control & 60fps Live Preview Studio */}
              {selectedShot && (
                <div className="rounded-2xl border border-amber-500/25 bg-background/45 p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap border-b border-border/40 pb-3">
                    <div>
                      <h3 className="font-ui text-sm font-bold text-amber-300 flex items-center gap-1.5">
                        <Wand2 className="size-4 text-amber-400" />
                        Реално-времеви Визуален Контрол & Жив Преглед
                      </h3>
                      <p className="font-ui text-xs text-muted-foreground">
                        Активен:{" "}
                        <span className="text-foreground font-medium">
                          Кадър #{selectedShot.shotIndex + 1} —{" "}
                          {KIDS_ENV_LABELS_BG[selectedShot.environment] ?? selectedShot.environment}
                        </span>{" "}
                        · {KIDS_TIME_LABELS_BG[selectedShot.timeOfDay] ?? selectedShot.timeOfDay}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={selectedShot.shotIndex <= 0}
                        onClick={() => {
                          const curPos = shots.findIndex(
                            (s) => s.shotIndex === selectedShot.shotIndex,
                          );
                          if (curPos > 0) setSelectedShotIndex(shots[curPos - 1].shotIndex);
                        }}
                        className="h-7 px-2 cursor-pointer"
                        title="Предишен кадър"
                      >
                        <ChevronLeft className="size-3.5" />
                      </Button>
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted/60 border border-border/40">
                        {selectedShot.shotIndex + 1} / {shots.length}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={
                          shots.findIndex((s) => s.shotIndex === selectedShot.shotIndex) >=
                          shots.length - 1
                        }
                        onClick={() => {
                          const curPos = shots.findIndex(
                            (s) => s.shotIndex === selectedShot.shotIndex,
                          );
                          if (curPos >= 0 && curPos < shots.length - 1) {
                            setSelectedShotIndex(shots[curPos + 1].shotIndex);
                          }
                        }}
                        className="h-7 px-2 cursor-pointer"
                        title="Следващ кадър"
                      >
                        <ChevronRight className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-[340px_1fr] items-start">
                    {/* LEFT: 60fps 2.5D Parallax Live Canvas Player */}
                    <KidsCinemaLivePreviewCanvas
                      shots={shots}
                      plates={plates}
                      selectedShotIndex={selectedShot.shotIndex}
                      onSelectShot={setSelectedShotIndex}
                      styleMode={value.styleMode}
                      characterMode={value.characterMode}
                      durationSec={durationSec}
                      seed={value.plan?.seed ?? 1}
                      overriddenForegroundShots={overriddenFgShots}
                      onFocusChange={(shotIdx, fx, fy) => {
                        applyOptimisticShotPatch(shotIdx, {
                          controls: { focusX01: fx, focusY01: fy },
                        });
                      }}
                    />

                    {/* RIGHT: Organized 4-Tab Real-Time Inspector */}
                    <div className="space-y-3 min-w-0">
                      <Tabs value={inspectorTab} onValueChange={setInspectorTab}>
                        <TabsList className="w-full flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
                          <TabsTrigger value="presets" className="font-ui text-xs flex-1 py-1.5">
                            <Sparkles className="size-3.5 mr-1 text-amber-400" />
                            Бързи Пресети
                          </TabsTrigger>
                          <TabsTrigger value="parallax" className="font-ui text-xs flex-1 py-1.5">
                            <Camera className="size-3.5 mr-1 text-sky-400" />
                            Паралакс & Камера
                          </TabsTrigger>
                          <TabsTrigger value="atmosphere" className="font-ui text-xs flex-1 py-1.5">
                            <CloudSun className="size-3.5 mr-1 text-emerald-400" />
                            Жива Атмосфера
                          </TabsTrigger>
                          <TabsTrigger value="scene" className="font-ui text-xs flex-1 py-1.5">
                            <Palette className="size-3.5 mr-1 text-purple-400" />
                            Цветове & Сцена
                          </TabsTrigger>
                        </TabsList>

                        {/* TAB 1: Бързи Пресети (Sabr & SafiDeen) */}
                        <TabsContent value="presets" className="space-y-3 pt-2">
                          <p className="font-ui text-xs text-muted-foreground">
                            Изберете куриран Sabr, SafiDeen или Ghibli пресет за мигновена настройка на
                            паралакс, светлина, топлина и живи частици (без да губите готовия фон):
                          </p>
                          <div className="grid gap-2.5 sm:grid-cols-2 max-h-[460px] overflow-y-auto pr-1">
                            {KIDS_VISUAL_PRESETS.map((preset) => {
                              const isActivePreset = value.activePresetId === preset.id;
                              const isSabr = preset.id.startsWith("sabr_");
                              const isSafi = preset.id.startsWith("safideen_");
                              return (
                                <div
                                  key={preset.id}
                                  className={`rounded-xl border p-3 space-y-2.5 transition-all flex flex-col justify-between ${
                                    isActivePreset
                                      ? "border-amber-400 bg-amber-500/15 shadow-xs"
                                      : "border-border/50 bg-card/60 hover:border-amber-500/40"
                                  }`}
                                >
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span className="font-ui text-xs font-bold text-foreground">
                                        {preset.labelBg}
                                      </span>
                                      {(isSabr || isSafi) && (
                                        <span
                                          className={`font-ui text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                                            isSabr
                                              ? "bg-amber-400/90 text-black"
                                              : "bg-yellow-300 text-black"
                                          }`}
                                        >
                                          {isSabr ? "Sabr" : "SafiDeen"}
                                        </span>
                                      )}
                                    </div>
                                    <p className="font-ui text-[11px] text-muted-foreground leading-snug">
                                      {preset.subtitleBg}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="secondary"
                                      onClick={() => void onApplyPreset(preset, "shot")}
                                      className="h-7 text-[11px] font-ui flex-1 cursor-pointer"
                                    >
                                      Приложи за кадъра
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      onClick={() => void onApplyPreset(preset, "all")}
                                      className="h-7 text-[11px] font-ui flex-1 border-amber-500/40 text-amber-300 hover:bg-amber-500/15 cursor-pointer"
                                    >
                                      Приложи за всички кадри
                                    </Button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </TabsContent>

                        {/* TAB 2: Паралакс & Камера */}
                        <TabsContent value="parallax" className="space-y-4 pt-2">
                          <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-border/45 bg-card/50 p-3.5">
                            <ControlSliderRow
                              label="Дълбочина на паралакса (2.5D)"
                              value={activeControls.parallaxDepth}
                              range={KIDS_SHOT_CONTROL_RANGES.parallaxDepth}
                              step={0.05}
                              formatValue={(v) => `${Math.round(v * 100)}%`}
                              onChange={(v) =>
                                applyOptimisticShotPatch(selectedShot.shotIndex, {
                                  controls: { parallaxDepth: v },
                                })
                              }
                            />
                            <ControlSliderRow
                              label="Интензитет на движението"
                              value={activeControls.cameraIntensity}
                              range={KIDS_SHOT_CONTROL_RANGES.cameraIntensity}
                              step={0.05}
                              formatValue={(v) => `${Math.round(v * 100)}%`}
                              onChange={(v) =>
                                applyOptimisticShotPatch(selectedShot.shotIndex, {
                                  controls: { cameraIntensity: v },
                                })
                              }
                            />
                            <ControlSliderRow
                              label="Скорост на камерата"
                              value={activeControls.cameraSpeed}
                              range={KIDS_SHOT_CONTROL_RANGES.cameraSpeed}
                              step={0.05}
                              formatValue={(v) => `${v.toFixed(2)}×`}
                              onChange={(v) =>
                                applyOptimisticShotPatch(selectedShot.shotIndex, {
                                  controls: { cameraSpeed: v },
                                })
                              }
                            />
                            <div className="flex flex-col justify-between gap-1.5">
                              <span className="font-ui text-xs font-medium text-foreground/90">
                                Интерактивен фокус (X / Y)
                              </span>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs text-amber-300 bg-background/70 border border-border/40 px-2 py-1 rounded">
                                  X: {(activeControls.focusX01 * 100).toFixed(0)}% · Y:{" "}
                                  {(activeControls.focusY01 * 100).toFixed(0)}%
                                </span>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    applyOptimisticShotPatch(selectedShot.shotIndex, {
                                      controls: { focusX01: 0.5, focusY01: 0.5 },
                                    })
                                  }
                                  className="h-7 text-[11px] font-ui cursor-pointer"
                                >
                                  <RotateCcw className="size-3 mr-1" />
                                  Нулирай фокуса
                                </Button>
                              </div>
                            </div>
                          </div>

                          {/* 14 Camera Moves */}
                          <div className="space-y-2">
                            <Label className="font-ui text-xs font-semibold">
                              Движение на камерата (14 кинематографични траектории)
                            </Label>
                            <div className="flex flex-wrap gap-1.5">
                              {ALL_KIDS_CINEMA_CAMERA_MOVES.map((camMove) => {
                                const active = selectedShot.camera === camMove;
                                return (
                                  <button
                                    key={camMove}
                                    type="button"
                                    onClick={() =>
                                      applyOptimisticShotPatch(selectedShot.shotIndex, {
                                        camera: camMove,
                                      })
                                    }
                                    className={`font-ui text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                                      active
                                        ? "border-sky-400 bg-sky-500/20 text-sky-200 font-semibold"
                                        : "border-border/50 bg-background/50 text-muted-foreground hover:text-foreground hover:border-sky-500/40"
                                    }`}
                                  >
                                    {KIDS_CAMERA_LABELS_BG[camMove] ?? camMove}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* 9 Transitions */}
                          <div className="space-y-2">
                            <Label className="font-ui text-xs font-semibold">
                              Преход към кадъра (9 филмови прехода — виж в „Плавен преглед на цялото видео“)
                            </Label>
                            <div className="flex flex-wrap gap-1.5">
                              {ALL_KIDS_CINEMA_TRANSITIONS.map((tr) => {
                                const active = selectedShot.transitionIn === tr;
                                return (
                                  <button
                                    key={tr}
                                    type="button"
                                    onClick={() =>
                                      applyOptimisticShotPatch(selectedShot.shotIndex, {
                                        transitionIn: tr,
                                      })
                                    }
                                    className={`font-ui text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                                      active
                                        ? "border-amber-400 bg-amber-500/20 text-amber-200 font-semibold"
                                        : "border-border/50 bg-background/50 text-muted-foreground hover:text-foreground hover:border-amber-500/40"
                                    }`}
                                  >
                                    {KIDS_TRANSITION_LABELS_BG[tr] ?? tr}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </TabsContent>

                        {/* TAB 3: Жива Атмосфера & Преден план */}
                        <TabsContent value="atmosphere" className="space-y-4 pt-2">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <Label className="font-ui text-xs font-semibold">
                                Жива атмосфера (изберете до няколко слоя едновременно)
                              </Label>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  applyOptimisticShotPatch(selectedShot.shotIndex, {
                                    atmosphere: deriveDefaultAtmosphere(selectedShot),
                                  })
                                }
                                className="h-6 text-[11px] font-ui text-emerald-300 hover:text-emerald-200 cursor-pointer"
                              >
                                <Wand2 className="size-3 mr-1" />
                                Авто според сцената
                              </Button>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {ALL_KIDS_CINEMA_ATMOSPHERE_KINDS.map((kind) => {
                                const active = activeAtmosphere.includes(kind);
                                return (
                                  <button
                                    key={kind}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                      const next = active
                                        ? activeAtmosphere.filter((k) => k !== kind)
                                        : [...activeAtmosphere, kind].slice(0, 6);
                                      applyOptimisticShotPatch(selectedShot.shotIndex, {
                                        atmosphere: next,
                                      });
                                    }}
                                    className={`font-ui text-[11px] px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                                      active
                                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200 font-semibold"
                                        : "border-border/50 bg-background/50 text-muted-foreground hover:text-foreground hover:border-emerald-500/40"
                                    }`}
                                  >
                                    {KIDS_ATMOSPHERE_LABELS_BG[kind] ?? kind}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* 12 Foreground Elements */}
                          <div className="space-y-2">
                            <Label className="font-ui text-xs font-semibold">
                              Преден паралакс план (12 дълбочинни рамки без хора)
                            </Label>
                            <div className="flex flex-wrap gap-1.5">
                              {ALL_KIDS_CINEMA_FOREGROUND_KINDS.map((fg) => {
                                const active = activeForeground === fg;
                                return (
                                  <button
                                    key={fg}
                                    type="button"
                                    onClick={() =>
                                      applyOptimisticShotPatch(selectedShot.shotIndex, {
                                        foreground: fg,
                                      })
                                    }
                                    className={`font-ui text-[11px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                                      active
                                        ? "border-amber-400 bg-amber-500/20 text-amber-200 font-semibold"
                                        : "border-border/50 bg-background/50 text-muted-foreground hover:text-foreground hover:border-amber-500/40"
                                    }`}
                                  >
                                    {KIDS_FOREGROUND_LABELS_BG[fg] ?? fg}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-border/45 bg-card/50 p-3.5">
                            <ControlSliderRow
                              label="Плътност на атмосферата"
                              value={activeControls.atmosphereDensity}
                              range={KIDS_SHOT_CONTROL_RANGES.atmosphereDensity}
                              step={0.05}
                              formatValue={(v) => `${Math.round(v * 100)}%`}
                              onChange={(v) =>
                                applyOptimisticShotPatch(selectedShot.shotIndex, {
                                  controls: { atmosphereDensity: v },
                                })
                              }
                            />
                            <ControlSliderRow
                              label="Сила на светлината"
                              value={activeControls.lightIntensity}
                              range={KIDS_SHOT_CONTROL_RANGES.lightIntensity}
                              step={0.05}
                              formatValue={(v) => `${Math.round(v * 100)}%`}
                              onChange={(v) =>
                                applyOptimisticShotPatch(selectedShot.shotIndex, {
                                  controls: { lightIntensity: v },
                                })
                              }
                            />
                            <ControlSliderRow
                              label="Дълбочинна омара / мъгла"
                              value={activeControls.fogAmount}
                              range={KIDS_SHOT_CONTROL_RANGES.fogAmount}
                              step={0.02}
                              formatValue={(v) => `${Math.round(v * 100)}%`}
                              onChange={(v) =>
                                applyOptimisticShotPatch(selectedShot.shotIndex, {
                                  controls: { fogAmount: v },
                                })
                              }
                            />
                          </div>
                        </TabsContent>

                        {/* TAB 4: Цветове & Сцена (Без повторение) */}
                        <TabsContent value="scene" className="space-y-4 pt-2">
                          {/* Color Grading Sliders */}
                          <div className="rounded-xl border border-border/45 bg-card/50 p-3.5 space-y-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-ui text-xs font-semibold text-foreground">
                                Кинематографична цветна корекция (в реално време)
                              </span>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  applyOptimisticShotPatch(selectedShot.shotIndex, {
                                    controls: { ...DEFAULT_KIDS_SHOT_CONTROLS },
                                  })
                                }
                                className="h-7 text-[11px] font-ui text-muted-foreground hover:text-foreground cursor-pointer"
                              >
                                <RotateCcw className="size-3 mr-1" />
                                Нулирай контролите
                              </Button>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                              <ControlSliderRow
                                label="Топлина (Хладна луна ↔ Топъл кехлибар)"
                                value={activeControls.warmth}
                                range={KIDS_SHOT_CONTROL_RANGES.warmth}
                                step={0.05}
                                formatValue={(v) => `${v > 0 ? "+" : ""}${Math.round(v * 100)}%`}
                                onChange={(v) =>
                                  applyOptimisticShotPatch(selectedShot.shotIndex, {
                                    controls: { warmth: v },
                                  })
                                }
                              />
                              <ControlSliderRow
                                label="Наситеност"
                                value={activeControls.saturation}
                                range={KIDS_SHOT_CONTROL_RANGES.saturation}
                                step={0.05}
                                formatValue={(v) => `${Math.round(v * 100)}%`}
                                onChange={(v) =>
                                  applyOptimisticShotPatch(selectedShot.shotIndex, {
                                    controls: { saturation: v },
                                  })
                                }
                              />
                              <ControlSliderRow
                                label="Винетиране"
                                value={activeControls.vignette}
                                range={KIDS_SHOT_CONTROL_RANGES.vignette}
                                step={0.02}
                                formatValue={(v) => `${Math.round(v * 100)}%`}
                                onChange={(v) =>
                                  applyOptimisticShotPatch(selectedShot.shotIndex, {
                                    controls: { vignette: v },
                                  })
                                }
                              />
                              <ControlSliderRow
                                label="Филмово зърно (35mm)"
                                value={activeControls.grain}
                                range={KIDS_SHOT_CONTROL_RANGES.grain}
                                step={0.02}
                                formatValue={(v) => `${Math.round(v * 100)}%`}
                                onChange={(v) =>
                                  applyOptimisticShotPatch(selectedShot.shotIndex, {
                                    controls: { grain: v },
                                  })
                                }
                              />
                            </div>
                          </div>

                          {/* Zero-Repetition Scene Swap Studio */}
                          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3.5 space-y-3">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div>
                                <h4 className="font-ui text-xs font-bold text-amber-300 flex items-center gap-1.5">
                                  <ShieldCheck className="size-3.5 text-emerald-400" />
                                  Смяна на кинематографична сцена (Без повторение)
                                </h4>
                                <p className="font-ui text-[11px] text-muted-foreground">
                                  Сцените, които вече се използват в друг кадър от това видео, са
                                  заключени за избор, за да се гарантират 100% уникални фонове.
                                </p>
                              </div>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                              <div className="space-y-1 sm:col-span-2">
                                <Label className="font-ui text-xs">Среда (44 свята)</Label>
                                <Select
                                  value={swapEnv}
                                  onValueChange={(v) => setSwapEnv(v as KidsCinemaEnvironment)}
                                >
                                  <SelectTrigger className="font-ui text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="max-h-72">
                                    {ALL_KIDS_CINEMA_ENVIRONMENTS.map((env) => {
                                      const ownerIdx = envOwnerMap.get(env);
                                      const usedInOtherShot =
                                        ownerIdx !== undefined &&
                                        ownerIdx !== selectedShot.shotIndex;
                                      return (
                                        <SelectItem
                                          key={env}
                                          value={env}
                                          disabled={usedInOtherShot}
                                          className="font-ui text-xs"
                                        >
                                          {KIDS_ENV_LABELS_BG[env] ?? env}
                                          {usedInOtherShot ? ` — (заета в Кадър #${ownerIdx + 1})` : ""}
                                        </SelectItem>
                                      );
                                    })}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1">
                                <Label className="font-ui text-xs">Час от денонощието (7)</Label>
                                <Select
                                  value={swapTime}
                                  onValueChange={(v) => setSwapTime(v as KidsCinemaTimeOfDay)}
                                >
                                  <SelectTrigger className="font-ui text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {ALL_KIDS_CINEMA_TIMES_OF_DAY.map((tod) => (
                                      <SelectItem key={tod} value={tod} className="font-ui text-xs">
                                        {KIDS_TIME_LABELS_BG[tod] ?? tod}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1">
                                <Label className="font-ui text-xs">Време (12)</Label>
                                <Select
                                  value={swapWeather}
                                  onValueChange={(v) => setSwapWeather(v as KidsCinemaWeather)}
                                >
                                  <SelectTrigger className="font-ui text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="max-h-64">
                                    {ALL_KIDS_CINEMA_WEATHERS.map((w) => (
                                      <SelectItem key={w} value={w} className="font-ui text-xs">
                                        {KIDS_WEATHER_LABELS_BG[w] ?? w}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div className="space-y-1 sm:col-span-2">
                                <Label className="font-ui text-xs">Осветление (9 рецепти вкл. Sabr & SafiDeen)</Label>
                                <Select
                                  value={swapLighting}
                                  onValueChange={(v) =>
                                    setSwapLighting(v as KidsCinemaLightingRecipe)
                                  }
                                >
                                  <SelectTrigger className="font-ui text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="max-h-64">
                                    {ALL_KIDS_CINEMA_LIGHTING_RECIPES.map((lr) => (
                                      <SelectItem key={lr} value={lr} className="font-ui text-xs">
                                        {KIDS_LIGHTING_LABELS_BG[lr] ?? lr}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="flex justify-end pt-1">
                              <Button
                                type="button"
                                onClick={() => void onSwapScene()}
                                disabled={
                                  busy ||
                                  swappingShot === selectedShot.shotIndex ||
                                  regenerating.has(selectedShot.shotIndex) ||
                                  !value.storyboardId
                                }
                                className="bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs font-ui cursor-pointer"
                              >
                                {swappingShot === selectedShot.shotIndex ? (
                                  <>
                                    <Loader2 className="size-3.5 animate-spin mr-1.5" />
                                    Сменям сцената…
                                  </>
                                ) : (
                                  <>
                                    <RefreshCw className="size-3.5 mr-1.5" />
                                    Смени сцената и генерирай нов фон
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </TabsContent>
                      </Tabs>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
