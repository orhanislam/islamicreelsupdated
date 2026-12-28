import { createServerFn } from "@tanstack/react-start";

export interface BuildCarouselVideoInput {
  slides?: {
    overlayBase64?: string;
    imageBase64?: string;
    videoUrl?: string;
    text?: string;
    topTitle?: string;
    quoteText?: string;
    commentaryText?: string;
    mainText?: string;
  }[];
  script?: string;
  title: string;
  tiktokTheme?: string;
  bRollUrls?: string[];
  /** Optional non-blocking mode: enqueues job into backgroundRenderQueue and returns immediately (<50ms). */
  asyncQueue?: boolean;
}

export const buildCarouselVideo = createServerFn({ method: "POST" })
  .validator((input: BuildCarouselVideoInput) => input)
  .handler(async ({ data }) => {
    const path = await import("path");
    const {
      executeRenderTask,
      releaseActiveRenderTracking,
      startServerRenderJobDirect,
      updateActiveRenderProgress,
      withExclusiveRenderExecution,
    } = await import("./render.functions");
    const { synthesizeHadithNarration } = await import("./tts.functions");
    const { fetchMultiSceneBRoll } = await import("./pexels.functions");
    const { recordGenerationEntryDirect, updateGenerationEntryDirect } = await import(
      "./generation-history.functions"
    );
    const { ensureJobThumbnailOnDisk } = await import("./thumbnail.functions");
    const { emitStudioEvent } = await import("./studio-events");

    const displayTitle = (data.title || "Ислямско видео").trim();
    const safeFileTitle = displayTitle.replace(/[<>:"/\\|?*]+/g, "_").trim() || "islamic_video";

    // 1. Build cohesive, professional narration script from carousel content
    let narrationText = (data.script || "").trim();
    if (!narrationText && Array.isArray(data.slides)) {
      const parts: string[] = [];
      const seen = new Set<string>();

      for (const slide of data.slides) {
        const candidates = [slide.quoteText, slide.mainText, slide.commentaryText, slide.text]
          .filter((t): t is string => Boolean(t && typeof t === "string" && t.trim().length > 0));

        for (const text of candidates) {
          const clean = text
            .replace(/Продължава\s*👉?/gi, "")
            .replace(/👉/g, "")
            .replace(/Слайд\s*\d+/gi, "")
            .trim();
          if (clean && !seen.has(clean)) {
            seen.add(clean);
            parts.push(clean);
          }
        }
      }

      narrationText = parts.join(". ").replace(/\s+/g, " ").replace(/\.+/g, ".").trim();
    }

    if (!narrationText) {
      narrationText = displayTitle;
    }

    // Sanitize theology, respect, and artifacts with render-analyzer
    const { analyzeAndFixRenderPayloadSync } = await import("./render-analyzer");
    const preAnalysis = analyzeAndFixRenderPayloadSync({
      bulgarian: narrationText,
      topic: displayTitle,
      reference: displayTitle,
    });
    narrationText = preAnalysis.data.bulgarian || narrationText;

    console.log(
      `[carousel-video] Starting professional video render for "${displayTitle}". Narration length: ${narrationText.length}`,
    );

    // 2. Synthesize authentic voiceover narration with exact word-level timings
    const narr = await synthesizeHadithNarration({ data: { text: narrationText } });
    const audioUrl = `data:${narr.mimeType || "audio/mp3"};base64,${narr.base64}`;
    const estimatedDurationSec = Math.max(
      6,
      Math.round(Number((narr as any).durationSec || (narr as any).duration || 18)),
    );

    // 3. Collect & fetch dynamic, context-aware, Salafi-compliant B-Roll scenes
    let bRollClips: string[] = [];
    if (Array.isArray(data.bRollUrls) && data.bRollUrls.length > 0) {
      bRollClips = data.bRollUrls.filter((u) => typeof u === "string" && u.startsWith("http"));
    }

    if (bRollClips.length < 2 && Array.isArray(data.slides)) {
      for (const slide of data.slides) {
        if (slide.videoUrl && typeof slide.videoUrl === "string" && slide.videoUrl.startsWith("http")) {
          if (!bRollClips.includes(slide.videoUrl)) {
            bRollClips.push(slide.videoUrl);
          }
        }
      }
    }

    if (bRollClips.length < 2) {
      try {
        const bRollRes = await fetchMultiSceneBRoll({
          data: {
            query: "islamic calm nature peaceful cinematic landscape",
            text: narrationText,
          },
        });
        if (bRollRes.clips && bRollRes.clips.length > 0) {
          bRollClips = bRollRes.clips;
        }
      } catch (e) {
        console.warn("[carousel-video] fetchMultiSceneBRoll fallback:", e);
      }
    }

    const fallbackBg =
      "https://videos.pexels.com/video-files/30054113/12891205_1080_1920_30fps.mp4";
    const primaryBg = bRollClips[0] || fallbackBg;

    const renderPayload = {
      type: "carousel",
      backgroundUrl: primaryBg,
      backgroundVideoUrl: primaryBg,
      bRollUrls: bRollClips.length > 1 ? bRollClips : undefined,
      bulgarian: narrationText,
      bulgarianWordTimings: narr.wordTimings,
      whisperAligned: Boolean(narr.whisperAligned),
      reference: displayTitle,
      viralTitle: displayTitle,
      subtitlePosition: "middle",
      subtitleSlicingMode: "phrase",
      pacingMode: "punchy",
      tiktokTheme: data.tiktokTheme || "hormozi",
      audioUrl,
      requireAudio: true,
      quality: "1080p",
    };

    // Non-blocking background queue mode (prevents reverse-proxy 504 timeouts on slow VPS)
    if (data.asyncQueue) {
      const queued = await startServerRenderJobDirect({
        title: displayTitle,
        data: renderPayload,
      });
      const finalFilename = `${safeFileTitle}.mp4`;
      return {
        success: true,
        queued: true,
        jobId: queued.jobId,
        title: displayTitle,
        duration: estimatedDurationSec,
        downloadUrl: `/api/download/${queued.jobId}?filename=${encodeURIComponent(finalFilename)}`,
      };
    }

    const jobId = `reel_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const { getStudioDataDir } = await import("./studio-storage");
    const { mutateStudioJobs } = await import("./studio-db");
    const primaryDir = await getStudioDataDir();
    const targetMp4 = path.join(primaryDir, `${jobId}.mp4`);
    const finalFilename = `${safeFileTitle}.mp4`;
    const downloadUrl = `/api/download/${jobId}?filename=${encodeURIComponent(finalFilename)}`;
    const startedAt = Date.now();

    // Register as "rendering" first so aggressivelyCleanServerDisk treats it as active
    await mutateStudioJobs(async ({ jobs, save }) => {
      jobs.unshift({
        id: jobId,
        title: displayTitle || "Ислямско видео от карусел",
        status: "rendering",
        startedAt,
        progressPercent: 5,
        createdAt: startedAt,
        downloadUrl,
      });
      await save(jobs, { reason: "carousel_render_started" });
    }).catch(() => {});

    await recordGenerationEntryDirect({
      id: jobId,
      type: "carousel",
      title: displayTitle,
      reference: displayTitle,
      bulgarianText: narrationText,
      timestamp: startedAt,
      format: "video",
      theme: data.tiktokTheme || "hormozi",
      status: "rendering",
    }).catch(() => {});

    try {
      updateActiveRenderProgress(jobId, 5, "Подготовка на 1080p карусел рийл...");
      await withExclusiveRenderExecution(jobId, async () => {
        updateActiveRenderProgress(jobId, 12, "Рендиране на 1080p карусел рийл...");

        await executeRenderTask({
          data: {
            ...renderPayload,
            _activeJobId: jobId,
            targetOutputPath: targetMp4,
          },
        });
      });

      const thumbOk = await ensureJobThumbnailOnDisk({
        jobId,
        title: displayTitle,
        mp4FilePath: targetMp4,
      })
        .then(() => true)
        .catch(() => false);

      await mutateStudioJobs(async ({ jobs, save }) => {
        const existingIdx = jobs.findIndex((j: any) => j && j.id === jobId);
        if (existingIdx !== -1) {
          jobs[existingIdx].status = "completed";
          jobs[existingIdx].completedAt = Date.now();
          jobs[existingIdx].progressPercent = 100;
          jobs[existingIdx].downloadUrl = downloadUrl;
          if (thumbOk) jobs[existingIdx].hasThumbnail = true;
        } else {
          jobs.unshift({
            id: jobId,
            title: displayTitle || "Ислямско видео от карусел",
            status: "completed",
            createdAt: startedAt,
            completedAt: Date.now(),
            hasThumbnail: thumbOk,
            downloadUrl,
          });
        }
        await save(jobs, { reason: "carousel_render_completed" });
      });

      await updateGenerationEntryDirect(jobId, {
        status: "completed",
        completedAt: Date.now(),
        videoUrl: `/api/download/${jobId}?inline=1`,
        downloadUrl,
      }).catch(() => {});

      emitStudioEvent({
        type: "job:progress",
        jobId,
        progressPercent: 100,
        status: "completed",
        title: displayTitle,
        timestamp: Date.now(),
      });
    } catch (renderErr: any) {
      const errMsg = String(renderErr?.message || renderErr || "Carousel render failed");
      await mutateStudioJobs(async ({ jobs, save }) => {
        const existingIdx = jobs.findIndex((j: any) => j && j.id === jobId);
        if (existingIdx !== -1) {
          jobs[existingIdx].status = "error";
          jobs[existingIdx].error = errMsg;
          await save(jobs, { reason: "carousel_render_failed" });
        }
      }).catch(() => {});
      await updateGenerationEntryDirect(jobId, {
        status: "error",
        error: errMsg,
      }).catch(() => {});
      emitStudioEvent({
        type: "job:progress",
        jobId,
        progressPercent: 0,
        status: "error",
        title: displayTitle,
        timestamp: Date.now(),
      });
      throw renderErr;
    } finally {
      releaseActiveRenderTracking(jobId);
    }

    return {
      success: true,
      jobId,
      title: displayTitle,
      duration: estimatedDurationSec,
      downloadUrl,
    };
  });
