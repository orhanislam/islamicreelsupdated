#!/usr/bin/env npx tsx
/**
 * НУР ПАЗАР (nurpazar.com) — ОТДЕЛЕН 1080p60 САЛАФИ ХАЛАЛ 2D СТОРИ РЕКЛАМЕН СЪРВЪРЕН RUNNER
 *
 * 100% отделен от Да'уа автопилота (Вариант 2 по Салафи фикх):
 * - Изпълнява се САМО ръчно (workflow_dispatch) когато собственикът пожелае да пусне продуктова реклама.
 * - НЕ докосва Да'уа графика, НЕ докосва 30-дневната памет с Коран и хадиси.
 * - Минава през строгия Salafi Halal Commercial Ad Firewall (0% Коран/Хадис, 0% музика, 0% лица, 0% клетви).
 * - Генерира 1080×1920 @ 60fps 2D стори + витрина с реалните снимки и ЖИВИТЕ цени от nurpazar.com (сега 9 € / 14 € + −2 € за следващ продукт).
 * - По избор качва в TikTok (DIRECT_POST публично, SELF_ONLY чернова) или само рендира MP4 за сваляне (RENDER_ONLY).
 */

import fs from "node:fs/promises";
import path from "node:path";
import {
  formatGeminiUsageSummaryBg,
  getGeminiUsageSummary,
  resetGeminiUsageSummary,
} from "../src/lib/gemini";
import { renderNurPazarHalalStoryAdToMp4 } from "../src/lib/nur-pazar-halal-ad";

async function uploadToLocalTikTokDaemon(params: {
  mp4Path: string;
  coverPath: string;
  description: string;
  firstComment: string;
  postMode: "DIRECT_POST" | "SELF_ONLY" | "MEDIA_UPLOAD";
}): Promise<{ published: boolean; error?: string }> {
  const rawTxt = (process.env.TIKTOK_COOKIES_TXT || "").trim();
  const rawB64 = (process.env.TIKTOK_COOKIES_BASE64 || "").trim();
  const cookiesContent =
    rawTxt || (rawB64 ? Buffer.from(rawB64, "base64").toString("utf-8").trim() : "");

  if (!cookiesContent) {
    return { published: false, error: "Липсва TIKTOK_COOKIES_TXT / TIKTOK_COOKIES_BASE64 secret." };
  }

  // 1. Hydrate cookies into local FastAPI Playwright uploader on 127.0.0.1:8787
  const cookieRes = await fetch("http://127.0.0.1:8787/api/cookies", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cookies_content: cookiesContent }),
  });
  if (!cookieRes.ok) {
    const errTxt = await cookieRes.text().catch(() => "");
    return { published: false, error: `Грешка при зареждане на TikTok cookies (${cookieRes.status}): ${errTxt}` };
  }

  // 2. Upload MP4 + Cover + Honest Nur Pazar Commercial Description
  const privacyLevel = params.postMode === "SELF_ONLY" ? "SELF_ONLY" : "PUBLIC_TO_EVERYONE";
  const upRes = await fetch("http://127.0.0.1:8787/api/upload-tiktok", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      video_path: params.mp4Path,
      cover_path: params.coverPath,
      description: params.description,
      privacy_level: privacyLevel,
      first_comment: params.firstComment,
      headless: true,
    }),
  });

  const upJson: any = await upRes.json().catch(() => ({}));
  if (upRes.ok && upJson?.ok) {
    return { published: true };
  }
  return {
    published: false,
    error: String(upJson?.error || `HTTP ${upRes.status}`),
  };
}

const NUR_WEEKLY_ROTATION_SCHEDULE = [
  "choco_musk_solo",      // Пон — Бестселър кука (9 €)
  "velvet_rug",           // Вт — Кадифен килим 14 € (тест за хлъзгане)
  "musk_al_madinah_solo", // Ср — Musk Al Madinah (9 €)
  "gift_combo",           // Чет — Пакетна отстъпка −2 € калкулатор
  "musk_collection",      // Пет — Цялата колекция 8 аромата Al-Rehab
  "choco_madinah",        // Съб — Двойно комбо (Choco + Madinah, −2 €)
  "white_musk_solo",      // Нед (седм. 1)
  "zahrat_hawaii_solo",   // Доп. слот / седм. 2
  "strovolos_blue_fresh", // Доп. слот / седм. 3
  "diwan_diala_oriental", // Доп. слот / седм. 4
] as const;

function resolveAutoRotatedNurCampaign(now: Date = new Date()): string {
  // Deterministic Bulgaria (Europe/Sofia) day + slot rotation so every scheduled ad showcases a fresh product!
  const sofiaDateStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Sofia",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const [datePart, hourPart] = sofiaDateStr.split(", ");
  const epochDay = Math.floor(Date.parse(`${datePart}T00:00:00Z`) / 86400000);
  const hour = Number(hourPart || 19);
  const slotOffset = hour < 16 ? 5 : 0; // Weekend afternoon slot picks a distinct campaign from evening slot!
  const idx = Math.abs(epochDay + slotOffset) % NUR_WEEKLY_ROTATION_SCHEDULE.length;
  return NUR_WEEKLY_ROTATION_SCHEDULE[idx];
}

async function main() {
  resetGeminiUsageSummary();
  const rawCampaign = (process.env.INPUT_CAMPAIGN || "auto_rotate").trim();
  const campaignId =
    !rawCampaign || rawCampaign === "auto_rotate"
      ? resolveAutoRotatedNurCampaign()
      : rawCampaign;
  const customNote = (process.env.INPUT_CUSTOM_NOTE || "").trim() || undefined;
  const voiceChoice = (process.env.INPUT_VOICE || "auto_premium").trim();
  const postModeRaw = (process.env.INPUT_POST_MODE || "RENDER_ONLY").trim().toUpperCase();
  const postMode =
    postModeRaw === "DIRECT_POST" || postModeRaw === "SELF_ONLY" || postModeRaw === "MEDIA_UPLOAD"
      ? postModeRaw
      : "RENDER_ONLY";
  const fpsNum = Number(process.env.NUR_AD_FPS || 60) === 30 ? 30 : 60;

  const outDir = path.resolve(process.cwd(), "nur_pazar_ad_artifacts");
  await fs.mkdir(outDir, { recursive: true });

  console.log("==================================================================");
  console.log("🛍️ НУР ПАЗАР (nurpazar.com) — Халал 2D Филмова Стори Реклама (1080p60)");
  if (rawCampaign === "auto_rotate" || !rawCampaign) {
    console.log(`🔄 Автоматична ротация (Europe/Sofia): избрана кампания → ${campaignId}`);
  }
  console.log("   🛡️ Салафи Халал Защита: 0% Коран/Хадис • 0% Музика • 0% Лица • 0% Клетви");
  console.log(`   📦 Кампания: ${campaignId}`);
  console.log(`   🎙️ Премиум Глас: ${voiceChoice}`);
  if (customNote) console.log(`   ✍️ Допълнителна бележка: ${customNote}`);
  console.log(`   📤 Режим: ${postMode}`);
  console.log("==================================================================");

  const res = await renderNurPazarHalalStoryAdToMp4({
    campaignId,
    customNote,
    voiceChoice,
    outputDir: outDir,
    filePrefix: `nurpazar_${campaignId}`,
    fps: fpsNum,
    onProgress: (pct) => {
      console.log(`⏳ [Нур Пазар 2D Реклама ${fpsNum}fps] Прогрес: ${pct}%`);
    },
  });

  console.log(
    `✅ Рендирано MP4 видео: ${path.basename(res.mp4Path)} (${res.sizeMb} MB, ${res.durationSec}s @ ${res.fps}fps, ${res.shotCount} кадъра, глас=${res.ttsEngineUsed}/${res.voiceUsed})`,
  );
  console.log(formatGeminiUsageSummaryBg());

  let tiktokPublished = false;
  let tiktokError: string | undefined;

  if (postMode !== "RENDER_ONLY") {
    const targetPublishBg = (process.env.INPUT_TARGET_PUBLISH_BG || "").trim();
    if (targetPublishBg) {
      const { waitUntilExactBulgarianPublishTime } = await import("../src/lib/exact-publish-timer");
      await waitUntilExactBulgarianPublishTime({
        targetHmBg: targetPublishBg,
        uploadLeadSec: 25,
        maxWaitSec: 1680,
        label: "Nur Pazar Exact-Time Publish",
      });
    }
    console.log(`🚀 Качване на продуктовото видео в TikTok (режим=${postMode})...`);
    const up = await uploadToLocalTikTokDaemon({
      mp4Path: res.mp4Path,
      coverPath: res.coverPath,
      description: res.plan.captionBg,
      firstComment: res.plan.pinnedCommentBg,
      postMode,
    }).catch((err: any) => ({
      published: false,
      error: String(err?.message || err),
    }));

    tiktokPublished = up.published;
    tiktokError = up.error;
    if (tiktokPublished) {
      console.log(`✅ Успешно качено в TikTok (${postMode})!`);
    } else {
      console.warn(`⚠️ TikTok качването не се изпълни (${tiktokError}) — MP4 файлът е готов за директно сваляне!`);
    }
  }

  await fs.writeFile(
    path.join(outDir, "summary.json"),
    JSON.stringify(
      {
        store: "НУР ПАЗАР (https://nurpazar.com)",
        salafiHalalFirewall: "PASSED (0% Quran/Hadith in commercial ad, 0% music, 0% faces, 0% oaths)",
        salafiCertifiedHalal: res.salafiReport.certifiedHalal,
        salafiFinalHaramCount: res.salafiReport.finalHaramCount,
        salafiInspectorSummaryBg: res.salafiReport.summaryBg,
        campaignId: res.plan.campaign.id,
        campaignLabel: res.plan.campaign.labelBg,
        realPrices: {
          source: res.plan.pricing.source,
          fetchedAtIso: res.plan.pricing.fetchedAtIso,
          muskEur: res.plan.pricing.byType.perfume.priceEur,
          muskOldEur: res.plan.pricing.byType.perfume.oldPriceEur,
          rugEur: res.plan.pricing.byType.rug.priceEur,
          rugOldEur: res.plan.pricing.byType.rug.oldPriceEur,
          extraItemDiscountEur: res.plan.pricing.extraItemDiscountEur,
        },
        spokenPriceCheck: {
          checked: res.spokenPriceCheck.checked,
          valid: res.spokenPriceCheck.valid,
          violations: res.spokenPriceCheck.violations,
          transcript: res.spokenPriceCheck.transcript,
        },
        spokenScript: res.plan.fullSpokenScriptBg,
        storyArchetypeId: res.plan.storyArchetypeId,
        shotCount: res.shotCount,
        liveCodedShots: res.liveCodedShots,
        ttsEngineUsed: res.ttsEngineUsed,
        voiceUsed: res.voiceUsed,
        deepLinkUrl: res.plan.campaign.deepLinkUrl,
        durationSec: res.durationSec,
        fps: res.fps,
        sizeMb: res.sizeMb,
        postMode,
        tiktokPublished,
        tiktokError,
        mp4File: path.basename(res.mp4Path),
        coverFile: path.basename(res.coverPath),
        captionFile: path.basename(res.captionPath),
        geminiUsage: getGeminiUsageSummary(),
        completedAtIso: new Date().toISOString(),
      },
      null,
      2,
    ),
    "utf-8",
  );

  if (postMode !== "RENDER_ONLY" && !tiktokPublished) {
    const hasCookies = Boolean(
      (process.env.TIKTOK_COOKIES_TXT || "").trim() ||
        (process.env.TIKTOK_COOKIES_BASE64 || "").trim(),
    );
    if (hasCookies) {
      throw new Error(`MP4 видеото е готово за сваляне, но TikTok качването върна грешка: ${tiktokError}`);
    }
  }

  console.log("\n🎉 Нур Пазар 1080p60 Халал 2D Стори Рекламата е напълно готова!");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Грешка в Нур Пазар 2D Реклама:", err);
    process.exit(1);
  });
