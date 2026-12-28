import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, HardDrive, Cpu, Sparkles, Loader2, CheckCircle2, Layers, Cookie, Globe, Radio } from "lucide-react";
import { toast } from "sonner";
import { runAutoDiskHygiene } from "@/lib/studio-health.functions";
import { updateAutopilotConfig } from "@/lib/autopilot.functions";
import {
  STUDIO_QUERY_KEYS,
  useAutopilotConfigQuery,
  useSseConnectionState,
  useStudioVpsHealthQuery,
} from "@/hooks/use-studio-queries";

export function VpsHealthAndApprovalBar() {
  const queryClient = useQueryClient();
  const { data: health } = useStudioVpsHealthQuery();
  const { data: autopilotCfg } = useAutopilotConfigQuery();
  const sseConnected = useSseConnectionState();
  const requireApproval = Boolean(autopilotCfg?.requireApprovalBeforeUpload);

  const [savingApproval, setSavingApproval] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [cleanMsg, setCleanMsg] = useState<string | null>(null);

  const handleToggleApproval = async () => {
    setSavingApproval(true);
    try {
      const next = !requireApproval;
      const updated = await updateAutopilotConfig({
        data: { requireApprovalBeforeUpload: next },
      });
      queryClient.setQueryData(STUDIO_QUERY_KEYS.autopilotConfig, updated);
      toast.success(
        next
          ? "🔒 Включено: Автопилотът ще чака Вашето одобрение с 1 клик преди TikTok."
          : "⚡ Включено: Автопилотът ще качва директно след преминат QA.",
      );
    } catch (err: any) {
      toast.error(err?.message || "Грешка при запазване на настройката за одобрение");
    } finally {
      setSavingApproval(false);
    }
  };

  const handleHygiene = async () => {
    setCleaning(true);
    setCleanMsg(null);
    try {
      const res = await runAutoDiskHygiene({ data: { maxAgeDays: 7 } });
      setCleanMsg(
        `Почистени: ${res.removedTempEntries} врем. / ${res.removedOldUploadedVideos} стари (${res.freedMb} MB)`,
      );
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth });
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
    } catch (err: any) {
      toast.error(err?.message || "Грешка при почистване на диска");
    } finally {
      setCleaning(false);
    }
  };

  return (
    <div className="mb-6 rounded-2xl border border-emerald-500/25 bg-card/70 backdrop-blur-sm p-3.5 sm:p-4 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Live VPS Health Metrics */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 font-semibold text-emerald-400">
            <ShieldCheck className="size-3.5" />
            Fortress {health?.fortressGatesActive ?? 7}-Gate QA: Активен
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
              sseConnected
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-muted/60 border-border text-muted-foreground"
            }`}
            title="Реално-времеви Server-Sent Events поток"
          >
            <Radio className={`size-3 ${sseConnected ? "text-emerald-400 animate-pulse" : ""}`} />
            {sseConnected ? "Live SSE" : "Sync"}
          </span>

          {health && typeof health.cached3DWorldsCount === "number" && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 font-medium text-amber-300">
              <Layers className="size-3.5 text-amber-400" />
              3D Кеш: {health.cached3DWorldsCount} свята
            </span>
          )}

          {health && health.cookieDaysUntilExpiry !== null && health.cookieDaysUntilExpiry !== undefined && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
                health.cookieDaysUntilExpiry < 7
                  ? "bg-red-500/15 border-red-500/35 text-red-300"
                  : "bg-muted/60 border-border text-foreground/85"
              }`}
            >
              <Cookie className="size-3.5 text-emerald-400" />
              TikTok Сесия: {health.cookieDaysUntilExpiry}д
            </span>
          )}

          {health && health.heavyMutexActive && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-500/35 px-2.5 py-1 font-semibold text-sky-300">
              <Loader2 className="size-3.5 animate-spin" />
              RAM Слот: {health.heavyMutexActive}
            </span>
          )}

          <Link
            to="/videos"
            className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 border border-border px-2.5 py-1 font-medium text-amber-300 hover:border-amber-400/50 transition"
          >
            <Globe className="size-3.5" />
            SEO Видеотека
          </Link>

          {health && health.diskTotalGb > 0 && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-medium ${
                health.diskUsedPct >= 85
                  ? "bg-red-500/15 border-red-500/35 text-red-400"
                  : "bg-muted/60 border-border text-foreground/85"
              }`}
            >
              <HardDrive className="size-3.5 text-amber-400" />
              Диск: {health.diskFreeGb} GB свободни ({health.diskUsedPct}%)
            </span>
          )}

          {health && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 border border-border px-2.5 py-1 font-medium text-foreground/85">
              <Cpu className="size-3.5 text-sky-400" />
              RAM: {health.processRssMb} MB
            </span>
          )}

          {health && health.jobsAwaitingApproval > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/35 px-2.5 py-1 font-semibold text-amber-400">
              <CheckCircle2 className="size-3.5" />
              Чакат одобрение: {health.jobsAwaitingApproval}
            </span>
          )}
        </div>

        {/* Controls: 1-Click Approval Gate + Auto Hygiene */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleApproval}
            disabled={savingApproval}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              requireApproval
                ? "bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/30"
                : "bg-muted/60 border-border text-muted-foreground hover:text-foreground"
            }`}
            title="Когато е включено, Автопилотът рендира и проверява видеото, но чака Вашето одобрение с 1 клик преди качване в TikTok"
          >
            {savingApproval ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="size-3.5" />
            )}
            {requireApproval
              ? "🔒 Автопилот: Одобри с 1 клик преди TikTok (ВКЛ)"
              : "⚡ Автопилот: Директно качване в TikTok"}
          </button>

          <button
            type="button"
            onClick={handleHygiene}
            disabled={cleaning}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
          >
            {cleaning ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
            Авто-хигиена (&gt;7 дни)
          </button>
        </div>
      </div>

      {cleanMsg && (
        <p className="mt-2 text-[11px] text-emerald-400 font-medium">✅ {cleanMsg}</p>
      )}
    </div>
  );
}
