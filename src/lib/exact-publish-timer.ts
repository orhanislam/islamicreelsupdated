/**
 * Exact Bulgarian Time (Europe/Sofia) Pre-Render & On-The-Dot TikTok Publish Gate
 *
 * Allows scheduled workflows to trigger 15–20 minutes BEFORE the target publish clock time,
 * finish all rendering + Salafi Halal QA cleanly ahead of time, and hold right before the
 * TikTok Playwright upload step so the video publishes right at HH:MM:00 Bulgaria time!
 */

export interface ExactPublishWaitComputation {
  validTarget: boolean;
  shouldWait: boolean;
  waitSec: number;
  nowBgHms: string;
  targetHmBg: string;
  uploadStartHmBg: string;
}

function getSofiaHmsSeconds(now: Date): { h: number; m: number; s: number; totalSec: number; hms: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Sofia",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const h = Number(parts.find((p) => p.type === "hour")?.value || 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value || 0);
  const s = Number(parts.find((p) => p.type === "second")?.value || 0);
  const hms = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return { h, m, s, totalSec: h * 3600 + m * 60 + s, hms };
}

function formatSecOfDay(sec: number): string {
  const wrapped = ((sec % 86400) + 86400) % 86400;
  const hh = Math.floor(wrapped / 3600);
  const mm = Math.floor((wrapped % 3600) / 60);
  const ss = wrapped % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

/**
 * Computes how many seconds to wait before starting the TikTok Playwright upload so
 * that the final Publish click lands right on `targetHmBg` (HH:MM:00 Europe/Sofia).
 */
export function computeExactPublishWaitSeconds(params: {
  targetHmBg?: string | null;
  now?: Date;
  /** Average Playwright upload duration before Publish click (default 25s) */
  uploadLeadSec?: number;
  /** Safety cap: never wait longer than 28 minutes (prevents accidental hangs on manual runs) */
  maxWaitSec?: number;
}): ExactPublishWaitComputation {
  const raw = String(params.targetHmBg || "").trim();
  const now = params.now || new Date();
  const bgNow = getSofiaHmsSeconds(now);
  const m = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) {
    return {
      validTarget: false,
      shouldWait: false,
      waitSec: 0,
      nowBgHms: bgNow.hms,
      targetHmBg: raw,
      uploadStartHmBg: "",
    };
  }

  const targetH = Number(m[1]);
  const targetM = Number(m[2]);
  if (targetH < 0 || targetH > 23 || targetM < 0 || targetM > 59) {
    return {
      validTarget: false,
      shouldWait: false,
      waitSec: 0,
      nowBgHms: bgNow.hms,
      targetHmBg: raw,
      uploadStartHmBg: "",
    };
  }

  const normalizedTarget = `${String(targetH).padStart(2, "0")}:${String(targetM).padStart(2, "0")}`;
  const uploadLeadSec = Math.max(0, Math.min(120, params.uploadLeadSec ?? 25));
  const maxWaitSec = Math.max(60, Math.min(3600, params.maxWaitSec ?? 1680));

  const targetSec = targetH * 3600 + targetM * 60;
  const uploadStartSec = ((targetSec - uploadLeadSec) % 86400 + 86400) % 86400;

  let diffSec = uploadStartSec - bgNow.totalSec;
  if (diffSec > 43200) diffSec -= 86400;
  if (diffSec < -43200) diffSec += 86400;

  const shouldWait = diffSec > 0 && diffSec <= maxWaitSec;

  return {
    validTarget: true,
    shouldWait,
    waitSec: shouldWait ? Math.round(diffSec) : 0,
    nowBgHms: bgNow.hms,
    targetHmBg: normalizedTarget,
    uploadStartHmBg: formatSecOfDay(uploadStartSec),
  };
}

/**
 * Sleeps cleanly until the exact Bulgarian pre-upload timestamp (`targetHmBg - uploadLeadSec`)
 * so the rendered MP4 publishes on TikTok right at `targetHmBg:00` Europe/Sofia.
 */
export async function waitUntilExactBulgarianPublishTime(params: {
  targetHmBg?: string | null;
  uploadLeadSec?: number;
  maxWaitSec?: number;
  label?: string;
}): Promise<ExactPublishWaitComputation> {
  const initial = computeExactPublishWaitSeconds(params);
  if (!initial.shouldWait || initial.waitSec <= 0) {
    return initial;
  }

  const tag = params.label ? `[${params.label}] ` : "";
  console.log(
    `⏱️ ${tag}Видеото е готово рано (${initial.nowBgHms} БГ)! Изчаквам точно до ${initial.uploadStartHmBg} БГ (${initial.waitSec}s), за да се публикува в TikTok на секундата в ${initial.targetHmBg}:00 ч. БГ...`,
  );

  const deadlineMs = Date.now() + initial.waitSec * 1000;
  while (true) {
    const remainingMs = deadlineMs - Date.now();
    if (remainingMs <= 0) break;
    const stepMs = Math.min(remainingMs, 15_000);
    await new Promise((resolve) => setTimeout(resolve, stepMs));
    const afterMs = deadlineMs - Date.now();
    if (afterMs > 15_000) {
      const remSec = Math.ceil(afterMs / 1000);
      console.log(`⏳ ${tag}Остават ${remSec}s до точното качване в ${initial.targetHmBg}:00 ч. БГ...`);
    }
  }

  const finalNow = getSofiaHmsSeconds(new Date());
  console.log(
    `🎯 ${tag}Точният час настъпи (${finalNow.hms} БГ) -> стартирам TikTok качването за ${initial.targetHmBg}:00 ч.!`,
  );
  return {
    ...initial,
    nowBgHms: finalNow.hms,
  };
}
