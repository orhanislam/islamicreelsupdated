import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  STUDIO_QUERY_KEYS,
  useAutopilotConfigQuery,
  useServerRenderJobsQuery,
} from "@/hooks/use-studio-queries";
import { VpsHealthAndApprovalBar } from "@/components/VpsHealthAndApprovalBar";
import { QuickEditRerenderModal } from "@/components/QuickEditRerenderModal";
import {
  getDownloadsQueue,
  deleteDownloadItem,
  clearDownloadsQueue,
  markDownloadItemAutoDownloaded,
  type DownloadItem,
} from "@/lib/downloads-queue";
import {
  getServerRenderJobDownloadUrl,
  deleteServerRenderJob,
  promoteServerRenderJob,
  retryServerRenderJob,
  updateAndRerenderServerJob,
  cleanServerDiskSpace,
  clearFailedServerRenderJobs,
  type ServerJobRecord as ServerJob,
} from "@/lib/render.functions";
import { generateViralThumbnail, getServerJobThumbnail } from "@/lib/thumbnail.functions";
import { formatViralSocialCaption, generateTikTokSEOTitle, extractTikTokDescriptionBody, generatePinnedFirstComment, generateTikTokSearchTriggerPack } from "@/lib/caption.functions";
import { cleanProposalTitle, clearAllBackgroundTasks } from "@/lib/assistant.functions";
import {
  publishServerJobToUploadPost,
  scheduleServerJobPublish,
  cancelServerJobSchedule,
  getDirectTikTokUploaderStatus,
  saveDirectTikTokCookies,
  publishServerJobViaDirectTikTok,
} from "@/lib/autopilot.functions";
import { saveMediaBlob, saveMediaFromUrl, isIOSMediaDevice, sanitizeFilename } from "@/lib/download-media";
import { Download, Trash2, CheckCircle2, ArrowLeft, ArrowUpCircle, Clock, Video, Film, RefreshCw, Loader2, AlertCircle, CloudCheck, Image as ImageIcon, Sparkles, Copy, Package, MoreVertical, CalendarClock, X, KeyRound, UploadCloud, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyToClipboardFallback } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import JSZip from "jszip";

function formatRenderEtaShort(sec?: number): string | null {
  if (sec === undefined || !Number.isFinite(sec) || sec <= 0) return null;
  if (sec < 60) return `~${Math.round(sec)} сек.`;
  const mins = Math.floor(sec / 60);
  const rem = Math.round(sec % 60);
  return rem > 0 ? `~${mins}м ${rem}с` : `~${mins} мин.`;
}

function formatRenderElapsed(sec?: number): string | null {
  if (sec === undefined || !Number.isFinite(sec) || sec <= 0) return null;
  const total = Math.round(sec);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export const Route = createFileRoute("/_app/downloads")({
  component: DownloadsPage,
});

function VideoPreview({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  if (!url) return null;

  return (
    <video
      src={url}
      controls
      playsInline
      className="w-full h-full object-contain"
    />
  );
}

function DownloadsPage() {
  const queryClient = useQueryClient();
  const { data: queriedServerJobs, isLoading: jobsLoading, refetch: refetchServerJobs } = useServerRenderJobsQuery();
  const { data: autopilotConfig } = useAutopilotConfigQuery();
  const serverJobs = queriedServerJobs ?? [];
  const [items, setItems] = useState<DownloadItem[]>([]);
  const [localLoading, setLocalLoading] = useState(true);
  const loading = localLoading && jobsLoading;
  const [downloadedIds, setDownloadedIds] = useState<Set<string>>(new Set());
  const [downloadingServerId, setDownloadingServerId] = useState<string | null>(null);
  const [savingToIphoneId, setSavingToIphoneId] = useState<string | null>(null);
  const [readyShareFiles, setReadyShareFiles] = useState<Record<string, File>>({});
  const [downloadingBatch, setDownloadingBatch] = useState(false);
  const [downloadingZipBatch, setDownloadingZipBatch] = useState(false);
  const [downloadingKitId, setDownloadingKitId] = useState<string | null>(null);
  const [generatingThumbId, setGeneratingThumbId] = useState<string | null>(null);
  const [cleaningDisk, setCleaningDisk] = useState(false);
  const [publishingJobId, setPublishingJobId] = useState<string | null>(null);
  const [directStatus, setDirectStatus] = useState<{ online: boolean; hasCookies: boolean } | null>(null);
  const [cookiesModalOpen, setCookiesModalOpen] = useState(false);
  const [cookiesInput, setCookiesInput] = useState("");
  const [savingCookies, setSavingCookies] = useState(false);
  const [schedulingJob, setSchedulingJob] = useState<ServerJob | null>(null);
  const [editingJob, setEditingJob] = useState<ServerJob | null>(null);
  const [scheduleDate, setScheduleDate] = useState<string>("");
  const [scheduleTime, setScheduleTime] = useState<string>("20:15");
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "ready" | "approval" | "scheduled" | "published" | "archived" | "error"
  >("all");
  const [visibleLimit, setVisibleLimit] = useState<number>(12);
  const [clearingFailed, setClearingFailed] = useState(false);
  const [promotingJobId, setPromotingJobId] = useState<string | null>(null);
  const [confirmCancelJobId, setConfirmCancelJobId] = useState<string | null>(null);
  const [preloadedUrls, setPreloadedUrls] = useState<Record<string, string>>({});
  const preloadingRef = useRef<Set<string>>(new Set());
  const autoDownloadingRef = useRef<Set<string>>(new Set());

  const getTodayBgDateYmd = () => {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Sofia" }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  };

  const openScheduleModal = (job: ServerJob) => {
    setSchedulingJob(job);
    setScheduleDate(job.scheduledPublishDate || getTodayBgDateYmd());
    setScheduleTime(job.scheduledPublishTime || "20:15");
  };

  const handleSaveSchedule = async () => {
    if (!schedulingJob) return;
    if (!scheduleDate || !scheduleTime) {
      toast.error("Изберете дата и час (БГ време).");
      return;
    }
    try {
      setSavingSchedule(true);
      await scheduleServerJobPublish({
        data: { jobId: schedulingJob.id, date: scheduleDate, time: scheduleTime },
      });
      toast.success(`⏰ Планирано! Автопилотът ще качи „${schedulingJob.title}“ на ${scheduleDate} в ${scheduleTime} ч. (БГ време).`);
      setSchedulingJob(null);
      loadAll();
    } catch (e: any) {
      toast.error(e?.message || "Грешка при планиране на качването");
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleCancelSchedule = async (job: ServerJob) => {
    try {
      await cancelServerJobSchedule({ data: { jobId: job.id } });
      toast.info(`Отменено планираното качване за „${job.title}“.`);
      loadAll();
    } catch (e: any) {
      toast.error(e?.message || "Грешка при отмяна на графика");
    }
  };

  const handlePublishToTikTok = async (job: ServerJob, force = false) => {
    if (job.tiktokPublished && !force) {
      const ok = window.confirm(
        `⚠️ Внимание: Това видео („${job.title}“) вече е успешно качено в TikTok (@orhan.islam)!\n\nСигурни ли сте, че искате да го качите повторно?`
      );
      if (!ok) return;
      force = true;
    }

    try {
      const st = await getDirectTikTokUploaderStatus().catch(() => ({ online: false, hasCookies: false }));
      const hasUploadPostFallback = Boolean(autopilotConfig?.uploadPostApiKey);
      if (!st.online && !hasUploadPostFallback) {
        toast.error("Python TikTok Uploader услугата не е активна на сървъра.");
        return;
      }
      if (st.online && !st.hasCookies && !hasUploadPostFallback) {
        setCookiesModalOpen(true);
        toast.info("Поставете своите TikTok cookies.txt, за да качвате директно в 1080p.");
        return;
      }

      setPublishingJobId(job.id);
      toast.message(`🚀 Качване на „${job.title}“ в TikTok (1080p)...`);
      const res = await publishServerJobToUploadPost({ data: { jobId: job.id, force } });
      if (res.published) {
        if ((res as any).alreadyPublished) {
          toast.info(`ℹ️ Видеото вече е успешно качено в TikTok! Предотвратено е повторно дублиране.`);
        } else {
          toast.success(`✅ Видеото е качено директно в TikTok (1080p)!`);
        }
        loadAll();
      } else {
        if (String(res.error || "").toLowerCase().includes("cookies")) {
          setCookiesModalOpen(true);
        }
        toast.error(`❌ Грешка при качване в TikTok: ${res.error || "Проверете TikTok Cookies (.txt)"}`);
      }
    } catch (e: any) {
      toast.error(e?.message || "Грешка при публикуване в TikTok");
    } finally {
      setPublishingJobId(null);
    }
  };

  const handleDirectPythonTikTokUpload = async (job: ServerJob) => {
    try {
      const st = await getDirectTikTokUploaderStatus();
      setDirectStatus(st);
      if (!st.online) {
        toast.error("Python TikTok Uploader услугата не е активна на сървъра.");
        return;
      }
      if (!st.hasCookies) {
        setCookiesModalOpen(true);
        toast.info("Поставете своите TikTok cookies.txt, за да качвате директно в 1080p без Upload-Post.");
        return;
      }
      setPublishingJobId(job.id);
      toast.message(`🚀 Директно качване на „${job.title}“ в TikTok чрез Python Playwright...`);
      const res: any = await publishServerJobViaDirectTikTok({
        data: { jobId: job.id, description: getJobCaption(job), force: Boolean(job.tiktokPublished) },
      });
      if (res?.ok) {
        toast.success("✅ Видеото е качено директно в TikTok (1080p)!");
        loadAll();
      } else {
        if (res?.needsCookies) setCookiesModalOpen(true);
        toast.error(res?.error || "Неуспешно директно качване в TikTok.");
      }
    } catch (e: any) {
      toast.error(e?.message || "Грешка при директно качване в TikTok");
    } finally {
      setPublishingJobId(null);
    }
  };

  const handleSaveCookies = async () => {
    if (!cookiesInput.trim()) {
      toast.error("Поставете съдържанието на cookies.txt.");
      return;
    }
    try {
      setSavingCookies(true);
      await saveDirectTikTokCookies({ data: { cookiesContent: cookiesInput } });
      setDirectStatus({ online: true, hasCookies: true });
      setCookiesModalOpen(false);
      setCookiesInput("");
      toast.success("✅ TikTok Cookies са запазени криптирано на сървъра! Вече може да качвате директно.");
    } catch (e: any) {
      toast.error(e?.message || "Грешка при запис на cookies.");
    } finally {
      setSavingCookies(false);
    }
  };

  const getJobCaption = (job: ServerJob) => {
    if (job.viralCaption && job.viralCaption.trim().length > 20) {
      return job.viralCaption;
    }
    return formatViralSocialCaption(cleanProposalTitle(job.title || "Ислямска мъдрост"));
  };

  const getJobPinnedComment = (job: ServerJob) => {
    if (job.pinnedComment && job.pinnedComment.trim().length > 15) {
      return job.pinnedComment;
    }
    return generatePinnedFirstComment({
      title: job.title || "Ислямска мъдрост",
      dalilReference: job.data?.scriptWorkflow?.dalilReference || job.data?.scriptureReference,
      dalilText: job.data?.fullDalilText || job.data?.scriptWorkflow?.dalilText,
      explanation: job.data?.scriptWorkflow?.explanation || job.data?.summaryBg,
      actionStep: job.data?.scriptWorkflow?.actionStep,
    });
  };

  const handleCopyTikTokCaption = (title: string, job?: ServerJob) => {
    if (job) {
      copyToClipboardFallback(getJobCaption(job));
      return;
    }
    copyToClipboardFallback(formatViralSocialCaption(cleanProposalTitle(title)));
  };

  const handleCopyPinnedComment = (title: string, job?: ServerJob) => {
    const comment = job
      ? getJobPinnedComment(job)
      : generatePinnedFirstComment({ title: cleanProposalTitle(title) });
    copyToClipboardFallback(
      comment,
      "Първият закачен коментар е копиран! Закачете го под видеото за повече гледания 📌",
    );
  };

  const handleCleanServerDisk = async () => {
    try {
      setCleaningDisk(true);
      toast.message("🧹 Изчиствам всички временни файлове, кеш и логове на сървъра...");
      await cleanServerDiskSpace();
      toast.success("✅ Дисковото пространство на сървъра е успешно освободено!");
      loadAll();
    } catch (e: any) {
      toast.error(e?.message || "Грешка при почистване на диска");
    } finally {
      setCleaningDisk(false);
    }
  };

  const loadAll = async () => {
    try {
      const [localData] = await Promise.all([
        getDownloadsQueue().catch(() => [] as DownloadItem[]),
        refetchServerJobs(),
      ]);
      setItems(localData);
      queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.vpsHealth });
    } catch (e) {
      console.error("Failed to load downloads:", e);
    } finally {
      setLocalLoading(false);
    }
  };

  useEffect(() => {
    getDownloadsQueue()
      .then((localData) => setItems(localData))
      .catch(() => {})
      .finally(() => setLocalLoading(false));
  }, []);

  // Note: We fetch base64 video data on-demand upon download or explicit click to save network bandwidth and avoid ENOSPC/memory spikes.

  // Auto-trigger download for newly rendered local items AT MOST ONCE (persisted in IndexedDB)
  useEffect(() => {
    if (items.length === 0) return;
    items.forEach((item) => {
      if (!item.autoDownloadedAt && !downloadedIds.has(item.id)) {
        markDownloadItemAutoDownloaded(item.id).catch(() => {});
        triggerDownload(item, false);
      }
    });
  }, [items]);

  // Zero-Click Autopilot Auto-Download: Automatically download newly completed server videos when browser opens
  useEffect(() => {
    if (!autopilotConfig?.autoDownloadOnOpen || typeof window === "undefined") return;
    const completedServer = serverJobs.filter(
      (j) => j.status === "completed" && j.mp4AvailableOnDisk !== false,
    );
    if (completedServer.length === 0) return;

    let alreadyDownloaded: string[] = [];
    try {
      const raw = window.localStorage.getItem("auto_downloaded_server_jobs");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) alreadyDownloaded = parsed;
      }
    } catch {}

    const downloadedSet = new Set(alreadyDownloaded);
    const pendingJobs = completedServer.filter(
      (j) => !downloadedSet.has(j.id) && !autoDownloadingRef.current.has(j.id),
    );

    if (pendingJobs.length === 0) return;

    (async () => {
      for (const job of pendingJobs) {
        autoDownloadingRef.current.add(job.id);
        downloadedSet.add(job.id);
        try {
          window.localStorage.setItem(
            "auto_downloaded_server_jobs",
            JSON.stringify(Array.from(downloadedSet).slice(-200)),
          );
        } catch {}

        toast.message(`🤖 Автопилот: Автоматично сваляне на готово видео „${job.title}“...`);
        await handleDownloadServerJob(job);
        await new Promise((r) => setTimeout(r, 1200));
      }
    })();
  }, [serverJobs, autopilotConfig?.autoDownloadOnOpen]);

  const triggerDownload = async (item: DownloadItem, manual = false) => {
    setDownloadedIds((prev) => new Set([...prev, item.id]));
    try {
      if (manual) {
        copyToClipboardFallback(formatViralSocialCaption(item.title || "Ислямска мъдрост"));
      }
      await saveMediaBlob(item.blob, `${item.title || "nur-studio-video"}.${item.ext}`, item.mimeType);
      if (manual) {
        toast.success("Изтеглянето е успешно!");
      } else {
        toast.success(`Изтегляне: ${item.title}.${item.ext}`);
      }
    } catch (err) {
      toast.error("Грешка при изтегляне на видеото");
    }
  };

  const handleSaveToIphonePhotos = async (job: ServerJob) => {
    const filename = sanitizeFilename(job.title || "islamic-reel", "islamic-reel") + ".mp4";
    const nav = typeof navigator !== "undefined" ? (navigator as Navigator & { canShare?: (data: ShareData) => boolean }) : null;

    // 1. If the File is already preloaded in memory, invoke navigator.share synchronously (0ms user gesture)
    const cachedFile = readyShareFiles[job.id];
    if (cachedFile && nav && typeof nav.share === "function") {
      try {
        copyToClipboardFallback(getJobCaption(job));
        await nav.share({ files: [cachedFile], title: filename });
        toast.success("📱 Избери 'Save Video' (Запази видеото), за да влезе в iPhone Снимки с максимално качество за TikTok!");
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") return;
      }
    }

    setSavingToIphoneId(job.id);
    try {
      copyToClipboardFallback(getJobCaption(job));
      toast.message("📱 Подготвям оригиналния 1080p MP4 файл за iPhone Галерия (TikTok)...");
      const res = await fetch(`/api/download/${job.id}?inline=1&filename=${encodeURIComponent(filename)}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const mp4File = new File([blob], filename, {
        type: "video/mp4",
        lastModified: Date.now(),
      });
      setReadyShareFiles((prev) => ({ ...prev, [job.id]: mp4File }));

      if (nav && typeof nav.share === "function" && (!nav.canShare || nav.canShare({ files: [mp4File] }))) {
        try {
          await nav.share({ files: [mp4File], title: filename });
          toast.success("📱 Избери 'Save Video' (Запази видеото) за запазване директно в Снимки (Photos)!");
          return;
        } catch (shareErr: any) {
          if (shareErr?.name === "AbortError") return;
          // Transient user activation expired during fetch -> file is now in readyShareFiles for instant 0ms second tap!
          toast.success("✅ Видеото е заредено! Натисни зеления бутон още веднъж за директно запазване в iPhone Снимки!");
          return;
        }
      }

      // Desktop or non-share fallback: save directly as MP4 file
      await saveMediaBlob(blob, filename, "video/mp4");
      toast.success("Оригиналният 1080p MP4 файл е свален успешно! (Текстът за TikTok е копиран)");
    } catch (e) {
      toast.error("Грешка при подготовка на файла — стартирам директно сваляне...");
      window.location.href = `/api/download/${job.id}?filename=${encodeURIComponent(filename)}`;
    } finally {
      setSavingToIphoneId(null);
    }
  };

  const handleDownloadServerJob = async (job: ServerJob) => {
    setDownloadingServerId(job.id);
    try {
      const filename = sanitizeFilename(job.title || "islamic-reel", "islamic-reel") + ".mp4";
      const downloadUrl = `/api/download/${job.id}?filename=${encodeURIComponent(filename)}`;

      toast.message("Изтеглянето стартира... (Провери мениджъра за изтегляния на браузъра)");
      copyToClipboardFallback(getJobCaption(job));
      
      // Use direct navigation for server files to trigger native OS download manager.
      window.location.href = downloadUrl;
      
      toast.success("Изтеглянето стартира веднага! (Текстът за TikTok е копиран)");
    } catch (e) {
      toast.error("Възникна грешка при изтеглянето.");
    } finally {
      setTimeout(() => setDownloadingServerId(null), 1000);
    }
  };

  const handleDownloadAllCompleted = async () => {
    const completedServerJobs = serverJobs.filter(
      (j) => j.status === "completed" && j.mp4AvailableOnDisk !== false,
    );
    const allCount = completedServerJobs.length + items.length;
    if (allCount === 0) {
      toast.error("Няма готови видеа за сваляне");
      return;
    }
    try {
      setDownloadingBatch(true);
      toast.message(`📦 Стартирам последователно сваляне на всички ${allCount} готови видеа...`);
      for (let i = 0; i < completedServerJobs.length; i++) {
        const job = completedServerJobs[i];
        toast.message(`Сваляне на ${i + 1}/${allCount}: ${job.title}...`);
        await handleDownloadServerJob(job);
        await new Promise((r) => setTimeout(r, 800));
      }
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        toast.message(`Сваляне на ${completedServerJobs.length + i + 1}/${allCount}: ${item.title}...`);
        await triggerDownload(item, false);
        await new Promise((r) => setTimeout(r, 800));
      }
      toast.success(`🎉 Всички ${allCount} видеа са свалени успешно!`);
    } catch (e) {
      toast.error("Грешка при масовото сваляне");
    } finally {
      setDownloadingBatch(false);
    }
  };

  const getThumbTitle = (title?: string, payloadViral?: string) => {
    if (payloadViral) return payloadViral;
    if (!title) return "Ислямска мъдрост";
    let v = title;
    if (v.includes("] ")) {
      v = v.split("] ").slice(1).join("] ").trim();
    } else if (v.includes("•")) {
      v = v.split("•")[1].trim();
    }
    return v;
  };

  const handleDownloadAllZip = async () => {
    const completedServerJobs = serverJobs.filter(
      (j) => j.status === "completed" && j.mp4AvailableOnDisk !== false,
    );
    const allCount = completedServerJobs.length + items.length;
    if (allCount === 0) {
      toast.error("Няма готови видеа за пакетиране");
      return;
    }
    try {
      setDownloadingZipBatch(true);
      toast.message(`📦 Създаване на масивна All-in-One ZIP архива с ${allCount} видеа + Social Kits...`);
      const zip = new JSZip();

      for (let i = 0; i < completedServerJobs.length; i++) {
        const job = completedServerJobs[i];
        toast.message(`Пакетиране на ${i + 1}/${allCount}: ${job.title}...`);
        const folderName = sanitizeFilename(`${i + 1}_${job.title || "islamic_video"}`);
        const folder = zip.folder(folderName) || zip;

        const { downloadUrl } = await getServerRenderJobDownloadUrl({ data: { id: job.id, title: job.title } });
        const res = await fetch(downloadUrl);
        if (res.ok) {
          const blob = await res.blob();
          folder.file(`${folderName}.mp4`, blob);
        }
        
        const captionText = getJobCaption(job);
        folder.file(`${folderName}_tiktok_caption.txt`, captionText);
        folder.file(`${folderName}_pinned_comment.txt`, getJobPinnedComment(job));
        try {
          const thumbTitle = getThumbTitle(job.title, job.data?.viralTitle || job.payload?.data?.viralTitle);
          let thumbDataUrl = job.thumbnailDataUrl;
          if (!thumbDataUrl) {
            const srvThumb = await getServerJobThumbnail({ data: { jobId: job.id, title: job.title } }).catch(() => null);
            thumbDataUrl = srvThumb?.dataUrl;
          }
          if (!thumbDataUrl) {
            const thumbRes = await generateViralThumbnail({ data: { title: thumbTitle } }).catch(() => null);
            thumbDataUrl = thumbRes?.dataUrl;
          }
          if (thumbDataUrl && thumbDataUrl.includes("base64,")) {
            const thumbBase64 = thumbDataUrl.split("base64,")[1];
            folder.file(`${folderName}_thumbnail.jpg`, thumbBase64, { base64: true });
          }
        } catch {}
      }

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        toast.message(`Пакетиране на ${completedServerJobs.length + i + 1}/${allCount}: ${item.title}...`);
        const folderName = sanitizeFilename(`${completedServerJobs.length + i + 1}_${item.title || "islamic_video"}`);
        const folder = zip.folder(folderName) || zip;
        folder.file(`${folderName}.${item.ext}`, item.blob);
        const captionText = formatViralSocialCaption(item.title || "Ислямска мъдрост");
        folder.file(`${folderName}_tiktok_caption.txt`, captionText);
      }

      toast.message("Генериране на ZIP файла...");
      const zipBlob = await zip.generateAsync({ type: "blob" });
      await saveMediaBlob(zipBlob, `Islamic_Reels_All_In_One_Package_${Date.now()}.zip`, "application/zip");
      toast.success(`🎉 All-in-One ZIP пакетът със ${allCount} видеа е свален успешно!`);
    } catch (e) {
      toast.error("Грешка при създаване на общата ZIP архива");
    } finally {
      setDownloadingZipBatch(false);
    }
  };

  const handleDownloadSocialKit = async (job: ServerJob) => {
    setDownloadingKitId(job.id);
    try {
      toast.message("📦 Изграждане на 1-Click Viral Social Kit (MP4 + TikTok Текст + Корица в ZIP)...");
      const zip = new JSZip();
      const folderName = sanitizeFilename(job.title || "islamic_video");
      const folder = zip.folder(folderName) || zip;

      const searchPack = generateTikTokSearchTriggerPack({
        title: job.title || "Ислямска мъдрост",
        explanation: job.data?.scriptWorkflow?.explanation || job.data?.summaryBg,
      });

      const { downloadUrl } = await getServerRenderJobDownloadUrl({ data: { id: job.id, title: job.title } });
      const res = await fetch(downloadUrl);
      if (res.ok) {
        const blob = await res.blob();
        folder.file(searchPack.seoMp4Filename, blob);
      }

      const captionText = getJobCaption(job);
      folder.file(`${folderName}_tiktok_caption.txt`, captionText);
      folder.file(`${folderName}_pinned_comment.txt`, getJobPinnedComment(job));
      folder.file(
        `${folderName}_tiktok_search_seo_pack.txt`,
        `🔍 ЦЕЛЕВА ФРАЗА ЗА СИНЯТА ТЪРСАЧКА (TIKTOK SEARCH BAR):\n${searchPack.blueSearchPhraseBg}\n\n📁 SEO ИМЕ НА MP4 ФАЙЛА:\n${searchPack.seoMp4Filename}\n\n💬 3 ГОТОВИ ОТГОВОРА НА ПЪРВИТЕ КОМЕНТАРИ (ЗА УДВОЯВАНЕ НА ENGAGEMENT VELOCITY):\n1. ${searchPack.commentVelocityRepliesBg[0]}\n2. ${searchPack.commentVelocityRepliesBg[1]}\n3. ${searchPack.commentVelocityRepliesBg[2]}`,
      );

      try {
        const thumbTitle = getThumbTitle(job.title, job.payload?.data?.viralTitle);
        let thumbDataUrl = job.thumbnailDataUrl;
        if (!thumbDataUrl) {
          const srvThumb = await getServerJobThumbnail({ data: { jobId: job.id, title: job.title } }).catch(() => null);
          thumbDataUrl = srvThumb?.dataUrl;
        }
        if (!thumbDataUrl) {
          const thumbRes = await generateViralThumbnail({ data: { title: thumbTitle } }).catch(() => null);
          thumbDataUrl = thumbRes?.dataUrl;
        }
        if (thumbDataUrl && thumbDataUrl.includes("base64,")) {
          const thumbBase64 = thumbDataUrl.split("base64,")[1];
          folder.file(`${folderName}_thumbnail.jpg`, thumbBase64, { base64: true });
        }
      } catch {}

      const content = await zip.generateAsync({ type: "blob" });
      await saveMediaBlob(content, `${folderName}_Viral_Social_Kit.zip`, "application/zip");
      toast.success("🎉 Viral Social Kit (ZIP) е изтеглен успешно!");
    } catch (e: any) {
      toast.error("Грешка при създаване на Viral Social Kit ZIP");
    } finally {
      setDownloadingKitId(null);
    }
  };

  const handleDownloadLocalSocialKit = async (item: DownloadItem) => {
    setDownloadingKitId(item.id);
    try {
      toast.message("📦 Изграждане на 1-Click Viral Social Kit (MP4 + TikTok Текст + Корица в ZIP)...");
      const zip = new JSZip();
      const folderName = sanitizeFilename(item.title || "islamic_video");
      const folder = zip.folder(folderName) || zip;

      folder.file(`${folderName}_video.${item.ext}`, item.blob);

      const captionText = formatViralSocialCaption(item.title || "Ислямска мъдрост");
      folder.file(`${folderName}_tiktok_caption.txt`, captionText);

      try {
        const thumbTitle = getThumbTitle(item.title);
        const thumbRes = await generateViralThumbnail({ data: { title: thumbTitle } });
        if (thumbRes && thumbRes.dataUrl && thumbRes.dataUrl.includes("base64,")) {
          const thumbBase64 = thumbRes.dataUrl.split("base64,")[1];
          folder.file(`${folderName}_thumbnail.jpg`, thumbBase64, { base64: true });
        }
      } catch {}

      const content = await zip.generateAsync({ type: "blob" });
      await saveMediaBlob(content, `${folderName}_Viral_Social_Kit.zip`, "application/zip");
      toast.success("🎉 Viral Social Kit (ZIP) е изтеглен успешно!");
    } catch (e: any) {
      toast.error("Грешка при създаване на Viral Social Kit ZIP");
    } finally {
      setDownloadingKitId(null);
    }
  };

  const handleDownloadThumbnail = async (id: string, title: string, payloadViralTitle?: string) => {
    try {
      setGeneratingThumbId(id);
      toast.message("Зареждане на професионална вайръл корица (Thumbnail)...");
      let dataUrl: string | undefined;
      const srvThumb = await getServerJobThumbnail({ data: { jobId: id, title } }).catch(() => null);
      if (srvThumb?.dataUrl) {
        dataUrl = srvThumb.dataUrl;
      } else {
        const thumbTitle = getThumbTitle(title, payloadViralTitle);
        const res = await generateViralThumbnail({ data: { title: thumbTitle } });
        dataUrl = res.dataUrl;
      }
      if (dataUrl) {
        const safeTitle = (title || "islamic-reel").replace(/[<>:"/\\|?*]+/g, "_").trim();
        const fetchRes = await fetch(dataUrl);
        const blob = await fetchRes.blob();
        await saveMediaBlob(blob, `${safeTitle}_thumbnail.jpg`, "image/jpeg");
        toast.success("Вайръл корицата е свалена успешно!");
      }
    } catch (e) {
      toast.error("Не успях да създам корицата");
    } finally {
      setGeneratingThumbId(null);
    }
  };

  const handleRemoveLocal = async (id: string) => {
    await deleteDownloadItem(id);
    setItems((prev) => prev.filter((x) => x.id !== id));
    toast.success("Видеото е изтрито от списъка");
  };

  const handleRemoveServerJob = async (id: string) => {
    try {
      await deleteServerRenderJob({ data: { id } });
      queryClient.setQueryData<ServerJob[]>(STUDIO_QUERY_KEYS.serverJobs, (prev) =>
        prev ? prev.filter((x) => x.id !== id) : [],
      );
      toast.success("Фоновият запис е изтрит от сървъра");
    } catch (e: any) {
      toast.error(e?.message || "Неуспешно изтриване на записа от сървъра");
    }
  };

  const handleRetryServerJob = async (id: string) => {
    try {
      toast.message("Стартирам повторен опит за рендиране на сървъра...");
      await retryServerRenderJob({ data: { id } });
      toast.success("Рендирането започна отново на сървъра!");
      loadAll();
    } catch (e: any) {
      toast.error(e?.message || "Не успях да стартирам повторно рендирането");
    }
  };

  const handlePromoteServerJob = async (id: string, title?: string) => {
    try {
      setPromotingJobId(id);
      const res = await promoteServerRenderJob({ data: { id } });
      if (res.promoted) {
        toast.success(`⚡ „${title || id}“ вече е с Приоритет #1 в опашката!`);
      }
      await queryClient.invalidateQueries({ queryKey: STUDIO_QUERY_KEYS.serverJobs });
    } catch (e: any) {
      toast.error(e?.message || "Грешка при приоритизиране на задачата");
    } finally {
      setPromotingJobId(null);
    }
  };

  const handleClearAll = async () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        `Сигурни ли сте, че искате да изтриете всички ${items.length + serverJobs.length} видеа и фонови задачи? Действието е необратимо.`,
      )
    ) {
      return;
    }
    try {
      await clearAllBackgroundTasks();
      await clearDownloadsQueue();
      const failedIds: string[] = [];
      for (const j of serverJobs) {
        try {
          await deleteServerRenderJob({ data: { id: j.id } });
        } catch {
          failedIds.push(j.id);
        }
      }
      setItems([]);
      queryClient.setQueryData<ServerJob[]>(STUDIO_QUERY_KEYS.serverJobs, (prev) =>
        prev ? prev.filter((x) => failedIds.includes(x.id)) : [],
      );
      if (failedIds.length > 0) {
        toast.warning(`Изчистени повечето видеа (${failedIds.length} не можаха да се изтрият).`);
      } else {
        toast.success("Всички видеа са изчистени");
      }
    } catch (e: any) {
      toast.error(e?.message || "Грешка при изчистване на видеата");
    }
  };

  const totalCount = items.length + serverJobs.length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 rounded-2xl border border-primary/30 bg-primary/10 p-4 flex items-center gap-3 text-sm">
        <CloudCheck className="size-6 text-primary shrink-0" />
        <div>
          <p className="font-semibold text-foreground">
            ☁️ 100% Автономно рендиране — Можеш спокойно да затвориш сайта!
          </p>
          <p className="text-muted-foreground text-xs mt-0.5">
            Когато одобриш видео от AI Асистента, то се рендира на сървъра. Можеш да затвориш браузъра веднага — когато се върнеш тук по-късно, видеото ще те чака готово за изтегляне!
          </p>
        </div>
      </div>

      <VpsHealthAndApprovalBar />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-primary font-medium text-sm mb-1">
            <Link to="/create" className="inline-flex items-center gap-1 hover:underline">
              <ArrowLeft className="size-4" /> Назад към Създай
            </Link>
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Film className="size-7 text-primary" />
            Готови видеа за изтегляне
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Вашите рендирани видеа се запазват тук — включително фонови сървърни рендери, дори при затворен браузър!
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(serverJobs.some((j) => j.status === "completed" && j.mp4AvailableOnDisk !== false) ||
            items.length > 0) && (
            <>
              <button
                onClick={handleDownloadAllZip}
                disabled={downloadingZipBatch || downloadingBatch}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2.5 text-sm font-bold text-black shadow-lg hover:from-amber-400 hover:to-amber-500 transition cursor-pointer scale-105"
              >
                {downloadingZipBatch ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Пакетиране в ZIP...
                  </>
                ) : (
                  <>
                    <Package className="size-4" /> 📦 Свали Всички като ZIP Пакет ({serverJobs.filter((j) => j.status === "completed" && j.mp4AvailableOnDisk !== false).length + items.length})
                  </>
                )}
              </button>
              <button
                onClick={handleDownloadAllCompleted}
                disabled={downloadingBatch || downloadingZipBatch}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-sm font-bold text-black shadow-lg hover:from-emerald-400 hover:to-teal-500 transition cursor-pointer"
              >
                {downloadingBatch ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Сваляне 1 по 1...
                  </>
                ) : (
                  <>
                    <Download className="size-4" /> Свали Всички 1 по 1
                  </>
                )}
              </button>
            </>
          )}
          {serverJobs.some((j) => j.status === "error") && (
            <button
              type="button"
              disabled={clearingFailed}
              onClick={async () => {
                try {
                  setClearingFailed(true);
                  const res = await clearFailedServerRenderJobs();
                  toast.success(`🧹 Премахнати ${res.removedCount} задачи с грешка.`);
                  loadAll();
                } catch (e: any) {
                  toast.error(e?.message || "Грешка при изчистване на грешните задачи");
                } finally {
                  setClearingFailed(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-sm font-medium text-rose-300 hover:bg-rose-500/20 transition cursor-pointer"
            >
              {clearingFailed ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              Изчисти само грешните ({serverJobs.filter((j) => j.status === "error").length})
            </button>
          )}
          <button
            onClick={handleCleanServerDisk}
            disabled={cleaningDisk}
            className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3.5 py-2 text-sm font-medium text-primary hover:bg-primary/20 transition cursor-pointer"
          >
            {cleaningDisk ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            🧹 Изчисти диска на сървъра
          </button>
          {totalCount > 0 && (
            <button
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-sm font-medium hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition cursor-pointer"
            >
              <Trash2 className="size-4" /> Изчисти всички
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-muted-foreground">
          <RefreshCw className="size-6 animate-spin mr-2" /> Зареждане на видеа...
        </div>
      ) : totalCount === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-card/40 p-12 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Video className="size-7" />
          </div>
          <h3 className="text-lg font-semibold">Няма чакащи видеа</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            Когато рендирате видео от страницата „Създай“, то ще се появи тук готовo за сваляне.
          </p>
          <div className="mt-6">
            <Link
              to="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-md hover:bg-primary/90 transition"
            >
              Създай ново видео
            </Link>
          </div>
        </div>
      ) : (
        <>
          {serverJobs.some((j) => j.status === "rendering" || j.status === "queued") && (() => {
            const activeJob = serverJobs.find((j) => j.status === "rendering");
            const queuedCount = serverJobs.filter((j) => j.status === "queued").length;
            const bannerElapsed = activeJob ? formatRenderElapsed(activeJob.elapsedSeconds) : null;
            const bannerEta = activeJob ? formatRenderEtaShort(activeJob.etaSeconds) : null;
            return (
              <div className="mb-5 rounded-2xl border border-blue-500/35 bg-blue-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-blue-300 font-semibold">
                    <Loader2 className="size-4 animate-spin text-blue-400 shrink-0" />
                    <span className="truncate">
                      {activeJob
                        ? `🎬 В момента се рендира: „${activeJob.title}“ (${activeJob.progressPercent ?? 10}%)`
                        : "⏳ Подготовка на следващото видео от опашката..."}
                    </span>
                  </div>
                  {activeJob && (activeJob.stageLabelBg || bannerElapsed || bannerEta) && (
                    <div className="pl-6 flex flex-wrap items-center gap-2 text-[11px] text-blue-200/80">
                      {activeJob.stageLabelBg && <span>{activeJob.stageLabelBg}</span>}
                      {(bannerElapsed || bannerEta) && (
                        <span className="inline-flex items-center gap-1 font-mono text-amber-300/90">
                          <Clock className="size-3" />
                          {bannerElapsed || ""}
                          {bannerElapsed && bannerEta ? " • " : ""}
                          {bannerEta ? `остават ${bannerEta}` : ""}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                {queuedCount > 0 && (
                  <span className="text-amber-300 font-medium shrink-0">
                    ⏳ Още {queuedCount} {queuedCount === 1 ? "видео чака" : "видеа чакат"} в опашката
                  </span>
                )}
              </div>
            );
          })()}
          {/* Search & Status Filter Toolbar */}
          {serverJobs.length > 0 && (() => {
            const counts = {
              all: serverJobs.length,
              ready: serverJobs.filter((j) => j.status === "completed" && j.mp4AvailableOnDisk !== false).length,
              approval: serverJobs.filter((j) => j.status === "completed" && j.awaitingApproval && !j.tiktokPublished).length,
              scheduled: serverJobs.filter((j) => j.status === "completed" && !j.tiktokPublished && Boolean(j.scheduledPublishDate)).length,
              published: serverJobs.filter((j) => Boolean(j.tiktokPublished)).length,
              archived: serverJobs.filter((j) => j.status === "completed" && j.mp4AvailableOnDisk === false).length,
              error: serverJobs.filter((j) => j.status === "error").length,
            };
            const filterTabs: Array<{ id: typeof statusFilter; label: string; count: number }> = [
              { id: "all", label: "Всички", count: counts.all },
              { id: "approval", label: "🔒 За одобрение", count: counts.approval },
              { id: "ready", label: "Готови на диска", count: counts.ready },
              ...(counts.scheduled > 0 ? [{ id: "scheduled" as const, label: "Планирани", count: counts.scheduled }] : []),
              ...(counts.published > 0 ? [{ id: "published" as const, label: "В TikTok", count: counts.published }] : []),
              ...(counts.archived > 0 ? [{ id: "archived" as const, label: "Архивирани", count: counts.archived }] : []),
              ...(counts.error > 0 ? [{ id: "error" as const, label: "Грешки", count: counts.error }] : []),
            ];
            return (
              <div className="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/60 p-3.5">
                <div className="relative flex-1 max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setVisibleLimit(12);
                    }}
                    placeholder="Търси видео по заглавие, сура, хадис или ID..."
                    className="w-full rounded-xl border border-border/80 bg-background/80 py-2 pl-9 pr-8 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {filterTabs.map((tab) => {
                    const active = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setStatusFilter(tab.id);
                          setVisibleLimit(12);
                        }}
                        className={`rounded-xl border px-2.5 py-1.5 font-semibold transition cursor-pointer ${
                          active
                            ? "border-amber-400/60 bg-amber-500/20 text-amber-300"
                            : "border-border/70 bg-secondary/40 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {tab.label} ({tab.count})
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {(() => {
            const q = searchQuery.trim().toLowerCase();
            const filteredServerJobs = [...serverJobs]
              .filter((j) => {
                if (statusFilter === "ready" && !(j.status === "completed" && j.mp4AvailableOnDisk !== false)) return false;
                if (statusFilter === "approval" && !(j.status === "completed" && j.awaitingApproval && !j.tiktokPublished)) return false;
                if (statusFilter === "scheduled" && !(j.status === "completed" && !j.tiktokPublished && Boolean(j.scheduledPublishDate))) return false;
                if (statusFilter === "published" && !j.tiktokPublished) return false;
                if (statusFilter === "archived" && !(j.status === "completed" && j.mp4AvailableOnDisk === false)) return false;
                if (statusFilter === "error" && j.status !== "error") return false;
                if (!q) return true;
                return `${j.title || ""} ${j.id} ${j.seoTitle || ""}`.toLowerCase().includes(q);
              })
              .sort((a, b) => {
                const rank = (s: string) => (s === "rendering" ? 0 : s === "queued" ? 1 : 2);
                const rDiff = rank(a.status) - rank(b.status);
                if (rDiff !== 0) return rDiff;
                if (a.status === "queued" && b.status === "queued") {
                  return (a.queuePosition ?? 999) - (b.queuePosition ?? 999);
                }
                return 0;
              });

            const displayedServerJobs = filteredServerJobs.slice(0, visibleLimit);
            const hasMoreJobs = filteredServerJobs.length > visibleLimit;

            return (
              <>
                {filteredServerJobs.length === 0 && items.length === 0 && (
                  <div className="mb-6 rounded-2xl border border-border/70 bg-card/40 p-10 text-center">
                    <p className="text-sm font-semibold text-foreground">
                      Няма намерени задачи за избрания филтър
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setStatusFilter("all");
                      }}
                      className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                    >
                      Покажи всички
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Server background jobs (active rendering floated first so iPhone users see live progress immediately) */}
                {displayedServerJobs.map((job) => {
                  const isArchivedMp4 = job.status === "completed" && job.mp4AvailableOnDisk === false;
            return (
              <div
                key={job.id}
                className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/70 backdrop-blur shadow-sm hover:shadow-md transition flex flex-col p-5"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-semibold text-base line-clamp-1">{job.title}</h3>
                      {job.isAutopilot && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400 border border-amber-500/30">
                          🤖 Автопилот
                        </span>
                      )}
                      {job.webhookDispatched && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-400 border border-sky-500/30">
                          🌐 Webhook
                        </span>
                      )}
                      {job.tiktokPublished && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                          📲 Качено в TikTok
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      iPhone 16 Pro Max • 1080×1920 60 FPS (CRF 15 • Dark-Luxury TikTok ≤280MB)
                    </p>
                  </div>
                  {job.status === "rendering" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-500 border border-blue-500/20">
                      <Loader2 className="size-3.5 animate-spin" />
                      Рендира се на сървъра...
                    </span>
                  )}
                  {job.status === "queued" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-500 border border-amber-500/20">
                      <Loader2 className="size-3.5 animate-spin" />
                      Чака в опашка (1 по 1)...
                    </span>
                  )}
                  {job.status === "completed" && !isArchivedMp4 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500 border border-emerald-500/20">
                      <CheckCircle2 className="size-3.5" />
                      Готово (Сървър)
                    </span>
                  )}
                  {isArchivedMp4 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-300 border border-sky-500/30">
                      <CloudCheck className="size-3.5" />
                      Архивирано
                    </span>
                  )}
                  {job.status === "error" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-500 border border-rose-500/20">
                      <AlertCircle className="size-3.5" />
                      Грешка
                    </span>
                  )}
                </div>

                {job.status === "completed" && (
                  <div className="my-2 rounded-xl overflow-hidden bg-black/60 aspect-[9/16] max-h-96 w-full max-w-[240px] mx-auto flex items-center justify-center border border-border/40 relative">
                    {!isArchivedMp4 ? (
                      <video
                        src={`/api/download/${job.id}?inline=1`}
                        controls
                        preload="metadata"
                        playsInline
                        onError={(ev) => {
                          const v = ev.currentTarget;
                          if (!v.dataset.retried) {
                            v.dataset.retried = "1";
                            v.src = `/api/download/${job.id}?inline=1&r=${Date.now()}`;
                            v.load();
                          }
                        }}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="relative w-full h-full">
                        <img
                          src={`/api/thumbnail/${job.id}`}
                          alt={job.title}
                          loading="lazy"
                          className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-3 text-center">
                          <span className="text-[11px] font-bold text-sky-300 block">
                            ☁️ Дискът е освободен
                          </span>
                          <span className="text-[10px] text-zinc-300 leading-tight block mt-0.5">
                            Корицата и SEO страницата са запазени. Натиснете 🔄 за нов MP4.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {job.status === "completed" && (job as any).qaReport && (
                  <div className={`my-1.5 rounded-xl border px-3 py-1.5 text-[11px] flex items-center justify-between gap-2 font-medium ${(job as any).qaReport.passed ? "border-emerald-500/35 bg-emerald-950/25 text-emerald-300" : "border-amber-500/45 bg-amber-950/30 text-amber-200"}`}>
                    <span>{(job as any).qaReport.passed ? `🛡️ Post-Render QA: ${(job as any).qaReport.score}% (${(job as any).qaReport.resolution})` : `⚠️ QA: ${((job as any).qaReport.issues || []).join("; ")}`}</span>
                  </div>
                )}

                {job.status === "completed" && (job as any).awaitingApproval && !job.tiktokPublished && !job.tiktokPublishError && (
                  <div className="my-2 rounded-xl border border-amber-500/45 bg-amber-950/25 p-3 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">🔒 Готово и проверено — чака Вашето одобрение за TikTok</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {(job as any).isHyperFramesLive && (
                        <Link
                          to="/hyperframes"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-bold text-xs transition"
                        >
                          🤖 Поправи с AI
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePublishToTikTok(job, false)}
                        disabled={publishingJobId === job.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shrink-0 cursor-pointer"
                      >
                        {publishingJobId === job.id ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                        <span>🚀 Одобри и качи</span>
                      </button>
                    </div>
                  </div>
                )}

                {job.status === "completed" && job.tiktokPublishError && !job.tiktokPublished && (
                  <div className="my-2 rounded-xl border border-amber-500/40 bg-amber-950/25 p-3 text-xs text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5 font-bold text-amber-300">
                        <span>⚠️</span>
                        <span>
                          {job.tiktokPublishError.includes("15/15") || job.tiktokPublishError.includes("daily posting cap")
                            ? "Достигнат дневен лимит на TikTok (15/15 видеа за деня)"
                            : "TikTok съобщение"}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-300">
                        {job.tiktokPublishError.includes("15/15") || job.tiktokPublishError.includes("daily posting cap")
                          ? "Видеото е напълно готово и запазено на сървъра. TikTok налага максимум 15 качвания за 24ч. Опитайте пак веднага след нулиране на лимита!"
                          : job.tiktokPublishError}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handlePublishToTikTok(job, false)}
                      disabled={publishingJobId === job.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shrink-0 cursor-pointer shadow transition"
                    >
                      {publishingJobId === job.id ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
                      <span>Опитай качване отново</span>
                    </button>
                  </div>
                )}

                {job.status === "completed" && job.tiktokPublished && (
                  <div className="my-1.5 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 text-xs text-emerald-300 flex items-center justify-between gap-2 font-medium">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-emerald-400 shrink-0" />
                      <span>Качено автоматично в TikTok (@orhan.islam) ✓</span>
                    </div>
                    <span className="text-[10px] text-emerald-400/80 bg-emerald-900/40 px-2 py-0.5 rounded-full border border-emerald-500/30 font-mono">
                      Защитено от дублиране
                    </span>
                  </div>
                )}

                {job.status === "completed" && !job.tiktokPublished && job.scheduledPublishDate && job.scheduledPublishTime && (
                  <div className="my-1.5 rounded-xl border border-amber-500/45 bg-amber-950/30 px-3 py-2 text-xs text-amber-200 flex items-center justify-between gap-2 font-medium">
                    <div className="flex items-center gap-2 min-w-0">
                      <CalendarClock className="size-4 text-amber-400 shrink-0" />
                      <span className="truncate">
                        Автопилот: <strong>{job.scheduledPublishDate}</strong> в <strong>{job.scheduledPublishTime} ч.</strong> (БГ)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openScheduleModal(job)}
                        className="rounded-lg border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                      >
                        Промени
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCancelSchedule(job)}
                        title="Отмени планираното качване"
                        className="inline-flex items-center justify-center rounded-lg border border-red-400/30 bg-red-500/10 p-1 text-red-300 hover:bg-red-500/20 cursor-pointer"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                  {isArchivedMp4 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRetryServerJob(job.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/45 bg-amber-500/15 px-3 py-2.5 text-xs sm:text-sm font-bold text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
                      >
                        <RefreshCw className="size-4" />
                        Ре-рендирай HD MP4
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingJob(job)}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-border bg-muted/50 px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition cursor-pointer shrink-0"
                      >
                        ✏️ Редактирай
                      </button>
                    </>
                  ) : job.status === "completed" ? (
                    <>
                      <button
                        onClick={() => handleSaveToIphonePhotos(job)}
                        disabled={savingToIphoneId === job.id}
                        className={`flex-1 min-w-[155px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold shadow transition cursor-pointer ${
                          readyShareFiles[job.id]
                            ? "bg-emerald-600 text-white hover:bg-emerald-500 ring-2 ring-emerald-400/50"
                            : "bg-primary text-primary-foreground hover:bg-primary/90"
                        }`}
                        title="Запази директно в iPhone Снимки (Camera Roll) с максимално качество за TikTok"
                      >
                        {savingToIphoneId === job.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Sparkles className="size-4" />
                        )}
                        {savingToIphoneId === job.id
                          ? "Подготовка..."
                          : readyShareFiles[job.id]
                            ? "📲 Запази в iPhone Снимки"
                            : "📱 Запази за TikTok (iPhone)"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingJob(job)}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-border bg-muted/50 px-3 py-2.5 text-xs font-semibold text-foreground hover:bg-muted transition cursor-pointer shrink-0"
                        title="Редактирай заглавието, палитрата или текста и рендирай пак"
                      >
                        ✏️ Редактирай
                      </button>
                      <button
                        onClick={() => handleDownloadServerJob(job)}
                        disabled={downloadingServerId === job.id}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 py-2.5 text-sm font-medium text-primary hover:bg-primary/20 transition cursor-pointer shrink-0"
                        title="Директно изтегляне на MP4 файла"
                      >
                        {downloadingServerId === job.id ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                        {downloadingServerId === job.id ? "Зареждане..." : "MP4"}
                      </button>
                      {!job.tiktokPublished && (
                        <button
                          onClick={() => openScheduleModal(job)}
                          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer shrink-0 ${
                            job.scheduledPublishDate
                              ? "border-amber-400/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30"
                              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                          }`}
                          title="Планирай дата и час за автоматично качване от Автопилота"
                        >
                          <CalendarClock className="size-4" />
                          <span>{job.scheduledPublishTime ? job.scheduledPublishTime : "Планирай"}</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleRetryServerJob(job.id)}
                        title="Рендирай отново"
                        className="inline-flex items-center justify-center size-10 rounded-xl border border-primary/30 bg-primary/10 p-2.5 text-sm font-medium text-primary hover:bg-primary/20 transition cursor-pointer shrink-0"
                      >
                        <RefreshCw className="size-4" />
                      </button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            className="inline-flex items-center justify-center gap-1 rounded-xl border border-border/80 bg-secondary px-3 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 transition cursor-pointer shrink-0"
                            title="Още опции"
                          >
                            <MoreVertical className="size-4" />
                            <span className="text-xs font-semibold">Още</span>
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <DropdownMenuItem
                            onClick={() => handlePublishToTikTok(job, false)}
                            disabled={publishingJobId === job.id}
                            className={job.tiktokPublished ? "cursor-pointer font-medium text-emerald-400/90" : "cursor-pointer font-semibold text-emerald-400"}
                          >
                            {publishingJobId === job.id ? (
                              <Loader2 className="size-4 mr-2 animate-spin" />
                            ) : job.tiktokPublished ? (
                              <CheckCircle2 className="size-4 mr-2 text-emerald-400" />
                            ) : (
                              <Sparkles className="size-4 mr-2 text-emerald-400" />
                            )}
                            <span>
                              {job.tiktokPublished
                                ? "Вече е в TikTok (Повторно)"
                                : "Публикувай в TikTok (1080p Директно)"}
                            </span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setCookiesModalOpen(true)}
                            className="cursor-pointer text-amber-300"
                          >
                            <KeyRound className="size-4 mr-2 text-amber-400" />
                            <span>Настрой TikTok Cookies (.txt)</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              const seoHeadline = job.seoTitle || generateTikTokSEOTitle(job.title || "Ислямска мъдрост");
                              copyToClipboardFallback(seoHeadline, "TikTok SEO Заглавието е копирано!");
                            }}
                            className="cursor-pointer"
                          >
                            <Copy className="size-4 mr-2 text-amber-300" />
                            <span>Копирай Заглавие (SEO)</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              const descOnly = extractTikTokDescriptionBody(getJobCaption(job), job.title);
                              copyToClipboardFallback(descOnly, "TikTok SEO Описанието е копирано!");
                            }}
                            className="cursor-pointer"
                          >
                            <Copy className="size-4 mr-2 text-sky-400" />
                            <span>Копирай Описание (SEO)</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              handleCopyTikTokCaption(job.title, job);
                            }}
                            className="cursor-pointer"
                          >
                            <Copy className="size-4 mr-2 text-teal-400" />
                            <span>Целият TikTok SEO Текст</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              handleCopyPinnedComment(job.title, job);
                            }}
                            className="cursor-pointer"
                          >
                            <Copy className="size-4 mr-2 text-emerald-400" />
                            <span>Първи Закачен Коментар</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="cursor-pointer font-medium"
                            onClick={() => handleDownloadThumbnail(job.id, job.title, job.data?.viralTitle || job.payload?.data?.viralTitle)}
                            disabled={generatingThumbId === job.id}
                          >
                            <ImageIcon className="size-4 mr-2 text-amber-400" />
                            <span>Cover Image (Корица)</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDownloadSocialKit(job)}
                            disabled={downloadingKitId === job.id}
                            className="cursor-pointer"
                          >
                            <Package className="size-4 mr-2 text-primary" />
                            <span>Social Kit (ZIP)</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={(e) => {
                              e.preventDefault();
                              copyToClipboardFallback(`${window.location.origin}/api/download/${job.id}?filename=${encodeURIComponent(sanitizeFilename(job.title || "islamic-reel", "islamic-reel") + ".mp4")}`, "Линкът е копиран! Отвори браузъра Safari и го постави там, за да изтеглиш.");
                            }}
                            className="cursor-pointer"
                          >
                            <Copy className="size-4 mr-2" />
                            <span>Copy Link (Safari)</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </>
                  ) : job.status === "rendering" || job.status === "queued" ? (() => {
                    const cardElapsed = formatRenderElapsed(job.elapsedSeconds);
                    const cardEta = formatRenderEtaShort(job.etaSeconds);
                    const canPromote = job.status === "queued" && (job.queuePosition ?? 99) > 1;
                    return (
                      <div className="flex-1 space-y-2 py-3 px-3 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-400">
                          <span className="flex items-center gap-1.5 min-w-0">
                            <Loader2 className="size-3.5 animate-spin text-blue-400 shrink-0" />
                            <span className="truncate">
                              {job.status === "rendering"
                                ? job.stageLabelBg || "🎬 Сървърен фонов рендер..."
                                : `⏳ В опашка${job.queuePosition ? ` (#${job.queuePosition})` : ""}...`}
                            </span>
                          </span>
                          <span className="font-mono shrink-0">
                            {job.status === "rendering"
                              ? `${job.progressPercent ?? 10}% • Live`
                              : job.queuePosition
                                ? `#${job.queuePosition} в реда`
                                : "Опашка"}
                          </span>
                        </div>
                        <div className="w-full bg-blue-500/10 rounded-full h-2 overflow-hidden border border-blue-500/20">
                          <div
                            style={
                              job.status === "rendering"
                                ? { width: `${Math.max(8, Math.min(99, job.progressPercent ?? 12))}%` }
                                : { width: "20%" }
                            }
                            className={`h-full bg-gradient-to-r from-blue-500 via-teal-400 to-amber-400 rounded-full transition-all duration-700 ${
                              job.status === "rendering" ? "animate-pulse" : "opacity-60"
                            }`}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                          <span>
                            {job.status === "rendering"
                              ? "✨ Автономен сървърен рендер — можете да затворите браузъра."
                              : "⏳ Ще стартира веднага щом текущото видео завърши."}
                          </span>
                          {job.status === "rendering" && (cardElapsed || cardEta) && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-amber-300/90 shrink-0">
                              <Clock className="size-3" />
                              {cardElapsed || ""}
                              {cardElapsed && cardEta ? " • " : ""}
                              {cardEta || ""}
                            </span>
                          )}
                          {canPromote && (
                            <button
                              type="button"
                              disabled={promotingJobId === job.id}
                              onClick={() => handlePromoteServerJob(job.id, job.title)}
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-300 hover:bg-amber-500/25 transition cursor-pointer disabled:opacity-50 shrink-0"
                              title="Премести най-отпред в опашката (Приоритет #1)"
                            >
                              {promotingJobId === job.id ? (
                                <Loader2 className="size-3 animate-spin" />
                              ) : (
                                <ArrowUpCircle className="size-3" />
                              )}
                              Приоритет #1
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })() : (
                    <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-3 py-2 bg-rose-500/10 rounded-xl border border-rose-500/20">
                      <span className="text-xs text-rose-500 line-clamp-2">
                        {job.error || "Грешка при рендиране"}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                        <button
                          onClick={async () => {
                            await handleCleanServerDisk();
                            await handleRetryServerJob(job.id);
                          }}
                          disabled={cleaningDisk}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-bold text-black hover:bg-amber-400 transition cursor-pointer"
                        >
                          🧹 Изчисти диска и опитай
                        </button>
                        <button
                          onClick={() => handleRetryServerJob(job.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-600 transition shrink-0 cursor-pointer"
                        >
                          <RefreshCw className="size-3" />
                          Опитай пак
                        </button>
                      </div>
                    </div>
                  )}

                  {job.status === "rendering" && confirmCancelJobId === job.id ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmCancelJobId(null);
                          handleRemoveServerJob(job.id);
                        }}
                        className="inline-flex items-center justify-center h-10 px-2.5 rounded-xl bg-destructive text-white text-xs font-bold hover:bg-destructive/90 transition cursor-pointer"
                        title="Потвърди спирането на активния рендер"
                      >
                        Спри
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelJobId(null)}
                        className="inline-flex items-center justify-center h-10 px-2 rounded-xl border border-border/80 text-xs text-muted-foreground hover:text-foreground transition cursor-pointer"
                        title="Отказ"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (job.status === "rendering") {
                          setConfirmCancelJobId(job.id);
                        } else {
                          handleRemoveServerJob(job.id);
                        }
                      }}
                      className="inline-flex items-center justify-center size-10 rounded-xl border border-border/80 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition cursor-pointer shrink-0"
                      title={job.status === "rendering" ? "Спри активния рендер" : "Изтрий от сървъра"}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Client local browser queue */}
          {items.map((item) => {
            const isDownloaded = downloadedIds.has(item.id);
            const sizeMB = (item.blob.size / (1024 * 1024)).toFixed(1);

            return (
              <div
                key={item.id}
                className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card/70 backdrop-blur shadow-sm hover:shadow-md transition flex flex-col p-5"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-semibold text-base line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.ext.toUpperCase()} • {sizeMB} MB • 1080p 30 FPS
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500 border border-emerald-500/20">
                    <CheckCircle2 className="size-3.5" />
                    {isDownloaded ? "Изтеглено / Готово" : "Готово"}
                  </span>
                </div>

                <div className="my-2 rounded-xl overflow-hidden bg-black/60 aspect-[9/16] max-h-96 w-full max-w-[240px] mx-auto flex items-center justify-center border border-border/40 relative">
                  <VideoPreview blob={item.blob} />
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    onClick={() => triggerDownload(item, true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2.5 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 transition cursor-pointer"
                  >
                    <Download className="size-4" />
                    MP4
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-border/80 bg-secondary px-3 py-2.5 text-sm font-medium text-secondary-foreground hover:bg-secondary/80 transition cursor-pointer shrink-0"
                        title="Още опции"
                      >
                        <MoreVertical className="size-4" />
                        <span className="text-xs font-semibold">Още</span>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          handleCopyTikTokCaption(item.title || "islamic-reel");
                        }}
                        className="cursor-pointer"
                      >
                        <Copy className="size-4 mr-2 text-teal-400" />
                        <span>TikTok Текст</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDownloadThumbnail(item.id, item.title || "islamic-reel")}
                        disabled={generatingThumbId === item.id}
                        className="cursor-pointer"
                      >
                        <ImageIcon className="size-4 mr-2 text-amber-400" />
                        <span>Cover Image (Корица)</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDownloadLocalSocialKit(item)}
                        disabled={downloadingKitId === item.id}
                        className="cursor-pointer"
                      >
                        <Package className="size-4 mr-2 text-primary" />
                        <span>Social Kit (ZIP)</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={(e) => {
                          e.preventDefault();
                          copyToClipboardFallback(generateTikTokSEOTitle(cleanProposalTitle(item.title || "islamic-reel")), "Заглавието за TikTok е копирано!");
                        }}
                        className="cursor-pointer"
                      >
                        <Copy className="size-4 mr-2" />
                        <span>Копирай TikTok Заглавие</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <button
                    onClick={() => handleRemoveLocal(item.id)}
                    className="inline-flex items-center justify-center size-10 rounded-xl border border-border/80 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition cursor-pointer shrink-0"
                    title="Изтрий от паметта"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
          </div>
          {hasMoreJobs && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 12)}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-5 py-2.5 text-xs sm:text-sm font-bold text-amber-200 hover:bg-amber-500/25 transition cursor-pointer"
              >
                Покажи още видеа ({filteredServerJobs.length - visibleLimit} оставащи)
              </button>
            </div>
          )}
        </>
      );
    })()}
        </>
      )}

      {editingJob && (
        <QuickEditRerenderModal
          job={editingJob}
          onClose={() => setEditingJob(null)}
          onSubmit={async (payload) => {
            await updateAndRerenderServerJob({ data: payload });
            await loadAll();
          }}
        />
      )}

      <Dialog open={Boolean(schedulingJob)} onOpenChange={(open) => !open && setSchedulingJob(null)}>
        <DialogContent className="sm:max-w-md bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <CalendarClock className="size-5 text-emerald-400" />
              <span>Планирай качване от Автопилота</span>
            </DialogTitle>
          </DialogHeader>
          {schedulingJob && (
            <div className="space-y-4 pt-1">
              <div className="rounded-xl border border-border/70 bg-secondary/40 px-3 py-2 text-xs text-muted-foreground">
                Видео: <span className="font-semibold text-foreground">{schedulingJob.title}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Дата (БГ време)</label>
                  <input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Час (Europe/Sofia)</label>
                  <input
                    type="time"
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-muted-foreground">Пикови часове за TikTok в България:</div>
                <div className="flex flex-wrap gap-1.5">
                  {["13:00", "17:30", "19:15", "20:15", "21:30"].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setScheduleTime(preset)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        scheduleTime === preset
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
                          : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {preset} ч.
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSchedulingJob(null)}
                  disabled={savingSchedule}
                >
                  Отказ
                </Button>
                <Button
                  type="button"
                  onClick={handleSaveSchedule}
                  disabled={savingSchedule}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  {savingSchedule ? <Loader2 className="size-4 mr-1.5 animate-spin" /> : <CalendarClock className="size-4 mr-1.5" />}
                  Запази в Автопилота
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={cookiesModalOpen} onOpenChange={setCookiesModalOpen}>
        <DialogContent className="sm:max-w-lg bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <KeyRound className="size-5 text-amber-400" />
              <span>TikTok Cookies (Директен Python 1080p Uploader)</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Експортирайте активните си TikTok cookies (чрез разширението <strong>Get cookies.txt LOCALLY</strong> от tiktok.com)
              и поставете текста по-долу. Използва се локалната FastAPI услуга (<code className="text-emerald-400">/api/upload-tiktok</code>)
              с <strong>wkaisertexas/tiktok-uploader</strong> за директно 1080p качване без Upload-Post компресия.
            </p>
            <textarea
              rows={7}
              value={cookiesInput}
              onChange={(e) => setCookiesInput(e.target.value)}
              placeholder="# Netscape HTTP Cookie File&#10;.tiktok.com	TRUE	/	TRUE	..."
              className="w-full rounded-xl border border-border bg-background p-3 font-mono text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
            <div className="flex items-center justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setCookiesModalOpen(false)} disabled={savingCookies}>
                Затвори
              </Button>
              <Button
                type="button"
                onClick={handleSaveCookies}
                disabled={savingCookies}
                className="bg-amber-500 hover:bg-amber-400 text-black font-semibold"
              >
                {savingCookies ? <Loader2 className="size-4 mr-1.5 animate-spin" /> : <KeyRound className="size-4 mr-1.5" />}
                Запази TikTok Cookies
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

