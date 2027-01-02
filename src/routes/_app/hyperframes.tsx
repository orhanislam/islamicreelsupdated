import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  Bot,
  CheckCircle2,
  Download,
  Infinity as InfinityIcon,
  Loader2,
  MessageSquare,
  RefreshCw,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { VpsHealthAndApprovalBar } from "@/components/VpsHealthAndApprovalBar";
import { updateAutopilotConfig } from "@/lib/autopilot.functions";
import {
  approveHyperFramesSlot,
  chatReviseHyperFramesSlot,
  createHyperFramesSlotsFromChat,
  deleteHyperFramesSlot,
  listHyperFramesSlots,
  type HyperFramesStudioSlot,
} from "@/lib/hyperframes-studio.functions";
import type { HyperFramesCharacterEngine, HyperFramesCinemaStyle } from "@/lib/hyperframes-live-engine";
import type { SalafiInspectionMode } from "@/lib/salafi-halal-live-inspector";
import { STUDIO_QUERY_KEYS, useAutopilotConfigQuery } from "@/hooks/use-studio-queries";

export const Route = createFileRoute("/_app/hyperframes")({
  component: HyperFramesLiveStudioPage,
});

const STARTER_PROMPTS: Array<{
  label: string;
  prompt: string;
  mode: SalafiInspectionMode;
  engine: HyperFramesCharacterEngine;
  cinemaStyle?: HyperFramesCinemaStyle;
}> = [
  {
    label: "🏡 2.5D Диорама: Къща в Рая (@tanzil_quran)",
    prompt:
      "Направи 1 стилно 2.5D Low-Poly Диорама видео (@tanzil_quran стил) за 12-те сунна ракята на ден, с които Аллах ти строи къща в Дженнета (Сахих Муслим 728): 2 преди Фаджр, 4 преди и 2 след Зухр, 2 след Магриб, 2 след Иша — златният план на къщата да се изгражда блок по блок с топъл залез и светулки.",
    mode: "dawah",
    engine: "none",
    cinemaStyle: "cinema_2_5d",
  },
  {
    label: "🌙 1 видео: Търпение и дуа (Вариант Б)",
    prompt:
      "Направи 1 подробно и увлекателно видео за търпението в трудните моменти, тихата дуа през нощта и аята от Сура Аш-Шарх 94:5 с Вариант Б герой.",
    mode: "dawah",
    engine: "sabr_ik_canvas",
  },
  {
    label: "📚 3 видеа наведнъж: Сабър, Дуа, Благодарност",
    prompt:
      "Направи 3 отделни видеа за одобрение: 1) Силата на сабъра, 2) Тихата дуа преди зазоряване, 3) Благодарността (Шукр) носи барака.",
    mode: "dawah",
    engine: "sabr_ik_canvas",
  },
  {
    label: "✨ Чиста символика (без герой)",
    prompt:
      "Направи 1 видео само с андалуска архитектура, светещи кандила и отворен Мусхаф за сутрешния зикр — без герой.",
    mode: "dawah",
    engine: "none",
  },
  {
    label: "🛍️ 2.5D Nur Pazar реклама (На Живо • 0% религия)",
    prompt:
      "Направи 1 модерна 2.5D Low-Poly 3D продуктова реклама на живо за безалкохолните муск парфюми Al-Rehab (Choco Musk & Musk Al Madinah, 9 € + −2 € за следващ продукт) от NurPazar.com — свеж аромат, 0% алкохол, 0% религия.",
    mode: "commercial_ad",
    engine: "none",
    cinemaStyle: "cinema_2_5d",
  },
];

const QUICK_REVISE_CHIPS: Array<{
  label: string;
  instruction: string;
  engineOverride?: HyperFramesCharacterEngine;
  cinemaOverride?: HyperFramesCinemaStyle;
}> = [
  {
    label: "🏡 2.5D Диорама (@tanzil_quran)",
    instruction:
      "Преобразувай всички сцени в 2.5D Low-Poly Изометрична Диорама (@tanzil_quran стил) чрез window.Diorama25D с топъл залез/зора, хълмове, low-poly дървета, златна конструкция на сграда/Мусхаф/стълбове, светулки и чисти плаващи 2-цветни бяло-златни заглавия без тъмни кутии.",
    engineOverride: "none",
    cinemaOverride: "cinema_2_5d",
  },
  {
    label: "🤲 Смени героя на дуа",
    instruction: "Смени действието на героя в активните сцени на dua_raised (вдигнати ръце в тиха дуа) и добави мека златиста светлина.",
  },
  {
    label: "🏮 Герой с фенер",
    instruction: "Смени действието на героя в първата сцена на lantern_walk (вървене с фенер) върху тъмен мраморен под.",
  },
  {
    label: "🟢 По-изумрудени цветове",
    instruction: "Направи цветовата палитра по-наситено изумрудено-златиста с по-силен контраст на текста.",
  },
  {
    label: "🔠 По-едър текст",
    instruction: "Уголеми българския текст с ~15%, добави по-тъмна стъклена подложка зад субтитрите и запази всичко в TikTok safe zone.",
  },
  {
    label: "🚶 Вариант Б (Sabr IK)",
    instruction: "Превключи героя на Вариант Б (sabr_ik_canvas — 641 Sabr 2D IK действия) с плавно движение и огледално отражение на пода.",
    engineOverride: "sabr_ik_canvas",
  },
  {
    label: "🎨 Вариант А (SVG)",
    instruction: "Превключи героя на Вариант А (svg_rig — заключен безличен SVG+GSAP герой).",
    engineOverride: "svg_rig",
  },
  {
    label: "✨ Без герой (Символика)",
    instruction: "Премахни героя напълно и направи всички сцени чисто символни с ислямска архитектура, кандила и геометрия.",
    engineOverride: "none",
  },
];

function engineBadgeLabel(engine: HyperFramesCharacterEngine): string {
  if (engine === "sabr_ik_canvas") return "🚶 Вариант Б: Sabr 2D IK";
  if (engine === "svg_rig") return "🎨 Вариант А: SVG+GSAP";
  return "✨ Символика (без герой)";
}

function statusBadge(slot: HyperFramesStudioSlot) {
  switch (slot.status) {
    case "awaiting_approval":
      return {
        text: "🔒 Чака одобрение",
        cls: "bg-amber-500/20 border-amber-400/50 text-amber-200",
      };
    case "rendering":
    case "queued":
      return {
        text: slot.status === "rendering" ? "⚙️ Рендира се..." : "⏳ В опашката",
        cls: "bg-sky-500/20 border-sky-400/50 text-sky-200",
      };
    case "published":
      return {
        text: "🚀 Качено в TikTok",
        cls: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200",
      };
    case "approved":
      return {
        text: "✅ Одобрено (готово)",
        cls: "bg-emerald-500/15 border-emerald-500/40 text-emerald-300",
      };
    case "error":
      return {
        text: "⚠️ Грешка",
        cls: "bg-red-500/20 border-red-400/50 text-red-200",
      };
  }
}

function HyperFramesLiveStudioPage() {
  const queryClient = useQueryClient();
  const { data: autopilotCfg } = useAutopilotConfigQuery();
  const requireApproval = Boolean(autopilotCfg?.requireApprovalBeforeUpload);

  const [slots, setSlots] = useState<HyperFramesStudioSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "awaiting_approval" | "rendering" | "done">("all");

  // Main AI Director Chat composer
  const [chatPrompt, setChatPrompt] = useState("");
  const [mode, setMode] = useState<SalafiInspectionMode>("dawah");
  const [characterEngine, setCharacterEngine] = useState<HyperFramesCharacterEngine>("sabr_ik_canvas");
  const [cinemaStyle, setCinemaStyle] = useState<HyperFramesCinemaStyle>("cinema_2_5d");
  const [fps, setFps] = useState<30 | 60>(60);
  const [defaultDurationSec, setDefaultDurationSec] = useState<"auto" | "short" | "medium" | "deep">("auto");
  const [submittingChat, setSubmittingChat] = useState(false);
  const [directorMessages, setDirectorMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    {
      role: "assistant",
      text: "Ассаляму алейкум! Аз съм твоят жив AI HyperFrames видео режисьор. Напиши ми какви видеа искаш (1, 3 или колкото слота пожелаеш) — по подразбиране рендирам ултра плавно на 60 fps, а можеш да включиш и новия 🎬 2.5D Кино режим (4-слоен паралакс). Нито едно видео няма да се качи без твоето одобрение!",
    },
  ]);

  // Per-slot AI revision input state
  const [reviseInputs, setReviseInputs] = useState<Record<string, string>>({});
  const [reviseEngines, setReviseEngines] = useState<Record<string, HyperFramesCharacterEngine>>({});
  const [busySlotId, setBusySlotId] = useState<string | null>(null);
  const [togglingApproval, setTogglingApproval] = useState(false);

  const fetchSlots = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await listHyperFramesSlots();
      setSlots(res.slots || []);
    } catch (err: any) {
      if (!silent) toast.error(err?.message || "Грешка при зареждане на слотовете");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSlots(false);
  }, [fetchSlots]);

  const hasActiveRenders = useMemo(
    () => slots.some((s) => s.status === "queued" || s.status === "rendering"),
    [slots],
  );

  useEffect(() => {
    if (!hasActiveRenders) return;
    const timer = setInterval(() => {
      fetchSlots(true);
    }, 3000);
    return () => clearInterval(timer);
  }, [hasActiveRenders, fetchSlots]);

  const handleToggleGlobalApproval = async () => {
    setTogglingApproval(true);
    try {
      const next = !requireApproval;
      const updated = await updateAutopilotConfig({
        data: { requireApprovalBeforeUpload: next },
      });
      queryClient.setQueryData(STUDIO_QUERY_KEYS.autopilotConfig, updated);
      toast.success(
        next
          ? "🔒 Включено за целия сайт: всички видеа чакат Вашето одобрение преди качване."
          : "⚡ Автопилотът е върнат на директно качване (HyperFrames слотовете тук винаги чакат одобрение).",
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при промяна на режима за одобрение");
    } finally {
      setTogglingApproval(false);
    }
  };

  const handleCreateFromChat = async () => {
    const prompt = chatPrompt.trim();
    if (prompt.length < 3) {
      toast.error("Напиши на AI какво видео искаш да направи.");
      return;
    }
    setSubmittingChat(true);
    setDirectorMessages((prev) => [...prev, { role: "user", text: prompt }]);
    setChatPrompt("");
    try {
      const res = await createHyperFramesSlotsFromChat({
        data: {
          prompt,
          mode,
          characterEngine,
          cinemaStyle,
          fps,
          defaultDurationSec,
        },
      });
      setDirectorMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `${res.assistantReplyBg} (Добавени нови слотове: ${res.createdSlots.length} — всички са на опашка за преглед и одобрение!)`,
        },
      ]);
      toast.success(`🎬 Създадени ${res.createdSlots.length} нови HyperFrames слота!`);
      await fetchSlots(true);
      queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
    } catch (err: any) {
      const msg = err?.message || "Грешка при създаване на видеото";
      setDirectorMessages((prev) => [...prev, { role: "assistant", text: `⚠️ ${msg}` }]);
      toast.error(msg);
    } finally {
      setSubmittingChat(false);
    }
  };

  const handleReviseSlot = async (
    slot: HyperFramesStudioSlot,
    customInstruction?: string,
    engineOverride?: HyperFramesCharacterEngine,
    cinemaOverride?: HyperFramesCinemaStyle,
  ) => {
    const instruction = (customInstruction ?? reviseInputs[slot.id] ?? "").trim();
    if (instruction.length < 2) {
      toast.error("Напиши какво искаш AI да промени в това видео.");
      return;
    }
    setBusySlotId(slot.id);
    try {
      await chatReviseHyperFramesSlot({
        data: {
          slotId: slot.id,
          instruction,
          characterEngine: engineOverride ?? reviseEngines[slot.id],
          cinemaStyle: cinemaOverride,
          fps,
        },
      });
      setReviseInputs((prev) => ({ ...prev, [slot.id]: "" }));
      toast.success(`✏️ AI започна поправката на „${slot.title}“ (v${slot.revision + 1})...`);
      await fetchSlots(true);
    } catch (err: any) {
      toast.error(err?.message || "Грешка при поправка с AI");
    } finally {
      setBusySlotId(null);
    }
  };

  const handleApproveSlot = async (slot: HyperFramesStudioSlot, publishToTikTok: boolean) => {
    setBusySlotId(slot.id);
    try {
      if (publishToTikTok) {
        toast.message(`🚀 Одобряване и качване на „${slot.title}“ в TikTok...`);
      }
      const res = await approveHyperFramesSlot({
        data: { slotId: slot.id, publishToTikTok },
      });
      if (res.ok) {
        toast.success(
          publishToTikTok
            ? `🚀 „${slot.title}“ е одобрено и качено в TikTok!`
            : `✅ „${slot.title}“ е одобрено и запазено като готово!`,
        );
      } else {
        toast.error(
          `⚠️ Видеото е запазено, но TikTok върна грешка: ${res.publishResult?.error || "Проверете cookies.txt"}`,
        );
      }
      await fetchSlots(true);
      queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
    } catch (err: any) {
      toast.error(err?.message || "Грешка при одобряване");
    } finally {
      setBusySlotId(null);
    }
  };

  const handleDeleteSlot = async (slot: HyperFramesStudioSlot) => {
    if (!window.confirm(`Сигурни ли сте, че искате да изтриете слот „${slot.title}“?`)) return;
    setBusySlotId(slot.id);
    try {
      await deleteHyperFramesSlot({ data: { slotId: slot.id } });
      toast.success("🗑️ Слотът е изтрит.");
      await fetchSlots(true);
      queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
    } catch (err: any) {
      toast.error(err?.message || "Грешка при изтриване");
    } finally {
      setBusySlotId(null);
    }
  };

  const counts = useMemo(
    () => ({
      all: slots.length,
      awaiting_approval: slots.filter((s) => s.status === "awaiting_approval").length,
      rendering: slots.filter((s) => s.status === "queued" || s.status === "rendering").length,
      done: slots.filter((s) => s.status === "approved" || s.status === "published").length,
    }),
    [slots],
  );

  const filteredSlots = useMemo(() => {
    return slots.filter((s) => {
      if (filter === "awaiting_approval") return s.status === "awaiting_approval";
      if (filter === "rendering") return s.status === "queued" || s.status === "rendering";
      if (filter === "done") return s.status === "approved" || s.status === "published";
      return true;
    });
  }, [slots, filter]);

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-5 py-5 space-y-5">
      <VpsHealthAndApprovalBar />

      {/* Header & Global Approval Gate */}
      <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-emerald-950/60 via-card to-amber-950/30 p-4 sm:p-5 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/45 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                <InfinityIcon className="size-3.5" />
                Неограничени слотове
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
                <Wand2 className="size-3.5" />
                HyperFrames Live + Sabr 2D IK
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
              🤖 AI Чатбот за Видеа & Одобрение преди Качване
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl">
              Пиши на AI какви видеа искаш (1, 5 или 20 слота наведнъж). Всяко видео се рендира на живо, чака тук за твоето одобрение, а ако нещо не ти хареса — просто му пиши и AI ще го поправи веднага.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              onClick={handleToggleGlobalApproval}
              disabled={togglingApproval}
              className={`rounded-xl text-xs font-bold cursor-pointer ${
                requireApproval
                  ? "bg-amber-500 hover:bg-amber-400 text-black"
                  : "bg-secondary hover:bg-secondary/80 text-foreground border border-border"
              }`}
            >
              {togglingApproval ? (
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
              ) : (
                <ShieldCheck className="size-3.5 mr-1.5" />
              )}
              {requireApproval
                ? "🔒 Одобрение преди TikTok: ВКЛЮЧЕНО"
                : "🔓 Включи одобрение преди TikTok за Автопилота"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fetchSlots(false)}
              className="rounded-xl text-xs cursor-pointer"
            >
              <RefreshCw className={`size-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Обнови
            </Button>
          </div>
        </div>
      </div>

      {/* AI Chatbot Director Panel */}
      <div className="rounded-2xl border border-emerald-500/30 bg-card/85 backdrop-blur-sm p-4 sm:p-5 space-y-4 shadow-md">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="size-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 grid place-items-center text-emerald-300">
              <Bot className="size-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">
                AI Видео Чатбот — Задай какви видеа искаш
              </h2>
              <p className="text-[11px] text-muted-foreground">
                Можеш да поискаш 1 или много видеа наведнъж, конкретни теми, цитати, стил или да смениш героя.
              </p>
            </div>
          </div>

          {/* Mode & Character Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as SalafiInspectionMode)}
              className="h-8 rounded-lg border border-border bg-background px-2.5 text-xs font-semibold text-foreground"
            >
              <option value="dawah">🕌 Salafi Halal Да'уа</option>
              <option value="commercial_ad">🛍️ Nur Pazar (0% религия)</option>
            </select>

            <select
              value={characterEngine}
              onChange={(e) => setCharacterEngine(e.target.value as HyperFramesCharacterEngine)}
              className="h-8 rounded-lg border border-amber-500/45 bg-background px-2.5 text-xs font-semibold text-amber-200"
            >
              <option value="sabr_ik_canvas">🚶 Вариант Б — Sabr 2D IK (Препоръчан)</option>
              <option value="svg_rig">🎨 Вариант А — SVG+GSAP герой</option>
              <option value="none">✨ Без герой (Чиста символика)</option>
            </select>

            <select
              value={cinemaStyle}
              onChange={(e) => setCinemaStyle(e.target.value as HyperFramesCinemaStyle)}
              className="h-8 rounded-lg border border-purple-500/45 bg-background px-2.5 text-xs font-semibold text-purple-200"
            >
              <option value="standard_2d">🎨 Класически 2D</option>
              <option value="cinema_2_5d">🏡 2.5D На Живо (AI Low-Poly 3D)</option>
            </select>

            <select
              value={defaultDurationSec}
              onChange={(e) => setDefaultDurationSec(e.target.value as "auto" | "short" | "medium" | "deep")}
              className="h-8 rounded-lg border border-border bg-background px-2 text-xs font-semibold text-foreground"
            >
              <option value="auto">✨ Авто (колкото сцени са нужни)</option>
              <option value="short">⚡ Кратко (~15–25 сек)</option>
              <option value="medium">🎬 Средно (~30–45 сек)</option>
              <option value="deep">📚 Дълбоко (~50–90 сек)</option>
            </select>

            <select
              value={fps}
              onChange={(e) => setFps(Number(e.target.value) === 30 ? 30 : 60)}
              className="h-8 rounded-lg border border-border bg-background px-2 text-xs font-semibold text-foreground"
            >
              <option value={60}>60 fps (ултра плавен — по подразбиране)</option>
              <option value={30}>30 fps (по-бърз)</option>
            </select>
          </div>
        </div>

        {/* Chat transcript */}
        <div className="max-h-52 overflow-y-auto space-y-2 rounded-xl border border-border/60 bg-background/60 p-3">
          {directorMessages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-amber-500/20 border border-amber-400/40 text-amber-100"
                    : "bg-secondary/80 border border-border/70 text-foreground"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        {/* Starter Quick Chips */}
        <div className="flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((sp) => (
            <button
              key={sp.label}
              type="button"
              onClick={() => {
                setChatPrompt(sp.prompt);
                setMode(sp.mode);
                setCharacterEngine(sp.engine);
                setCinemaStyle(sp.cinemaStyle ?? "standard_2d");
              }}
              className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/20 transition cursor-pointer"
            >
              {sp.label}
            </button>
          ))}
        </div>

        {/* Prompt Input */}
        <div className="flex flex-col sm:flex-row gap-2">
          <Textarea
            rows={2}
            value={chatPrompt}
            onChange={(e) => setChatPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleCreateFromChat();
              }
            }}
            placeholder="Напиши на AI какви видеа искаш (напр.: „Направи 4 видеа за търпението, нощната дуа, благодарността и упованието в Аллах“ или „Направи реклама за мускус“)..."
            className="flex-1 rounded-xl bg-background/90 border-border text-sm resize-none"
          />
          <Button
            type="button"
            disabled={submittingChat || chatPrompt.trim().length < 3}
            onClick={handleCreateFromChat}
            className="sm:w-48 h-auto rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm cursor-pointer"
          >
            {submittingChat ? (
              <>
                <Loader2 className="size-4 mr-1.5 animate-spin" />
                Планирам слотове...
              </>
            ) : (
              <>
                <Send className="size-4 mr-1.5" />
                Създай видеа (∞)
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Filter Bar for Unlimited Slots */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { id: "all" as const, label: `∞ Всички слотове (${counts.all})` },
            { id: "awaiting_approval" as const, label: `🔒 Чакат одобрение (${counts.awaiting_approval})` },
            { id: "rendering" as const, label: `⚙️ Рендират се (${counts.rendering})` },
            { id: "done" as const, label: `✅ Одобрени / В TikTok (${counts.done})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl border px-3 py-1.5 font-semibold transition cursor-pointer ${
                filter === tab.id
                  ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                  : "border-border/70 bg-secondary/40 text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {hasActiveRenders && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300">
            <Loader2 className="size-3.5 animate-spin" />
            Автоматично обновяване на живо...
          </span>
        )}
      </div>

      {/* Unlimited Approval Slots Grid */}
      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          <Loader2 className="size-6 animate-spin mx-auto mb-2 text-amber-400" />
          Зареждане на слотовете за одобрение...
        </div>
      ) : filteredSlots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card/40 p-10 text-center space-y-2">
          <Sparkles className="size-8 mx-auto text-amber-400/80" />
          <p className="text-sm font-semibold text-foreground">
            Няма слотове в този филтър — напиши на AI чатбота по-горе какво видео да създаде!
          </p>
          <p className="text-xs text-muted-foreground">
            Можеш да създаваш неограничен брой слотове, да гледаш всяко видео тук, да го поправяш с чат и да го одобряваш с 1 клик.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredSlots.map((slot) => {
            const badge = statusBadge(slot);
            const isBusy = busySlotId === slot.id || slot.status === "queued" || slot.status === "rendering";
            const canPlayMp4 =
              slot.status === "awaiting_approval" ||
              slot.status === "approved" ||
              slot.status === "published";
            const selectedEditEngine = reviseEngines[slot.id] ?? slot.characterEngine;

            return (
              <div
                key={slot.id}
                className="rounded-2xl border border-border/80 bg-card/90 shadow-lg overflow-hidden flex flex-col"
              >
                {/* Card Header */}
                <div className="p-3.5 border-b border-border/60 flex items-start justify-between gap-2 bg-secondary/25">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                        {badge.text}
                      </span>
                      <span className="rounded-full border border-border/80 bg-background/70 px-2 py-0.5 text-[10px] font-mono font-semibold text-amber-300">
                        v{slot.revision}
                      </span>
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {engineBadgeLabel(slot.characterEngine)}
                      </span>
                      {slot.cinemaStyle === "cinema_2_5d" && (
                        <span className="rounded-full border border-purple-400/45 bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                          🎬 2.5D Кино
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-foreground truncate">
                      {slot.title}
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      {slot.beats.length} сцени · {slot.totalDurationSec}s · {slot.fps}fps
                      {slot.mp4SizeBytes ? ` · ${(slot.mp4SizeBytes / 1024 / 1024).toFixed(1)} MB` : ""}
                      {slot.renderMs ? ` · рендер ${(slot.renderMs / 1000).toFixed(1)}s` : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteSlot(slot)}
                    disabled={isBusy}
                    title="Изтрий слот"
                    className="rounded-lg p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer shrink-0"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                {/* Video Preview + Revision Chat Split */}
                <div className="p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-3.5 flex-1">
                  {/* 9:16 Video Player */}
                  <div className="sm:col-span-5 flex flex-col items-center">
                    <div className="w-full max-w-[230px] aspect-[9/16] rounded-xl overflow-hidden border border-amber-500/30 bg-[#060B14] relative shadow-inner">
                      {canPlayMp4 ? (
                        <video
                          key={`${slot.id}_v${slot.revision}`}
                          controls
                          playsInline
                          preload="metadata"
                          poster={`/api/thumbnail/${slot.id}?v=${slot.revision}`}
                          src={`/api/download/${slot.id}?v=${slot.revision}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center gap-2">
                          {slot.status === "error" ? (
                            <>
                              <span className="text-2xl">⚠️</span>
                              <p className="text-xs font-semibold text-red-300">Грешка при рендер</p>
                              <p className="text-[11px] text-muted-foreground line-clamp-4">{slot.error}</p>
                            </>
                          ) : (
                            <>
                              <Loader2 className="size-8 animate-spin text-amber-400" />
                              <p className="text-xs font-semibold text-amber-200">
                                {slot.progressText || "AI генерира и рендира..."}
                              </p>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Per-Video AI Revision Chat */}
                  <div className="sm:col-span-7 flex flex-col gap-2.5 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1.5">
                        <MessageSquare className="size-3.5" />
                        AI Чат за поправка на това видео
                      </span>
                      <select
                        value={selectedEditEngine}
                        onChange={(e) =>
                          setReviseEngines((prev) => ({
                            ...prev,
                            [slot.id]: e.target.value as HyperFramesCharacterEngine,
                          }))
                        }
                        className="h-7 rounded-lg border border-border bg-background px-1.5 text-[11px] font-semibold text-foreground"
                        title="Смени варианта на героя при поправка"
                      >
                        <option value="sabr_ik_canvas">Вариант Б (Sabr IK)</option>
                        <option value="svg_rig">Вариант А (SVG)</option>
                        <option value="none">Без герой</option>
                      </select>
                    </div>

                    {/* Slot chat log */}
                    <div className="flex-1 min-h-[120px] max-h-44 overflow-y-auto rounded-xl border border-border/60 bg-background/70 p-2.5 space-y-1.5">
                      {slot.chatHistory.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-lg px-2.5 py-1.5 text-[11px] leading-snug ${
                            m.role === "user"
                              ? "bg-amber-500/15 border border-amber-400/30 text-amber-100 ml-4"
                              : "bg-secondary/70 border border-border/60 text-foreground mr-3"
                          }`}
                        >
                          <span className="font-bold mr-1">
                            {m.role === "user" ? "Ти:" : "AI:"}
                          </span>
                          {m.text}
                        </div>
                      ))}
                    </div>

                    {/* Quick 1-click AI Fix Chips */}
                    <div className="flex flex-wrap gap-1">
                      {QUICK_REVISE_CHIPS.map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleReviseSlot(slot, chip.instruction, chip.engineOverride, chip.cinemaOverride)
                          }
                          className="rounded-full border border-border/80 bg-secondary/50 px-2 py-0.5 text-[10px] font-medium text-foreground/90 hover:border-amber-400/50 hover:bg-amber-500/15 transition cursor-pointer disabled:opacity-50"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    {/* Free-text fix box */}
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={reviseInputs[slot.id] ?? ""}
                        onChange={(e) =>
                          setReviseInputs((prev) => ({ ...prev, [slot.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleReviseSlot(slot);
                          }
                        }}
                        disabled={isBusy}
                        placeholder="Не ти харесва нещо? Кажи на AI какво да поправи..."
                        className="flex-1 h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-400/40"
                      />
                      <Button
                        type="button"
                        size="sm"
                        disabled={isBusy || !(reviseInputs[slot.id] ?? "").trim()}
                        onClick={() => handleReviseSlot(slot)}
                        className="h-9 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-3 cursor-pointer shrink-0"
                      >
                        {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3.5 mr-1" />}
                        Поправи
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Approval & Upload Footer */}
                {slot.tiktokPublishError && !slot.tiktokPublished && (
                  <div className="mx-3.5 mb-2 rounded-xl border border-amber-500/40 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200">
                    ⚠️ TikTok: {slot.tiktokPublishError}
                  </div>
                )}

                <div className="p-3.5 pt-2 border-t border-border/60 bg-secondary/20 flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    disabled={isBusy || !canPlayMp4}
                    onClick={() => handleApproveSlot(slot, true)}
                    className="flex-1 min-w-[170px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs cursor-pointer"
                  >
                    {busySlotId === slot.id ? (
                      <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <Rocket className="size-3.5 mr-1.5" />
                    )}
                    {slot.tiktokPublished ? "Качи повторно в TikTok" : "🚀 Одобри и качи в TikTok"}
                  </Button>

                  {slot.status === "awaiting_approval" && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy || !canPlayMp4}
                      onClick={() => handleApproveSlot(slot, false)}
                      className="rounded-xl border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15 text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="size-3.5 mr-1" />
                      Одобри (запази)
                    </Button>
                  )}

                  {canPlayMp4 && (
                    <a
                      href={`/api/download/${slot.id}?filename=${encodeURIComponent(
                        `${slot.title.replace(/[^\p{L}\p{N}_-]+/gu, "_")}_v${slot.revision}.mp4`,
                      )}`}
                      download
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-border bg-background/80 px-3 py-2 text-xs font-semibold text-foreground hover:bg-secondary transition"
                    >
                      <Download className="size-3.5" />
                      MP4
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
