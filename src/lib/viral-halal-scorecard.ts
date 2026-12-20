import {
  NUR_PAZAR_STATIC_PRICING,
  auditNurPazarAdPrices,
  type NurPazarPricingSnapshot,
  type NurPazarProductType,
} from "./nur-pazar-pricing";
import { TIKTOK_SAFE_ZONE } from "./safe-zone";
import {
  inspectSalafiCodeAndTextDeterministically,
  type SalafiInspectionMode,
  type SalafiLiveInspectionReport,
} from "./salafi-halal-live-inspector";

import {
  auditCreativeUniqueness,
  type CreativeGenomeLedgerState,
  type CreativeUniquenessAuditInput,
  type CreativeUniquenessAuditReport,
} from "./creative-genome-ledger";

/**
 * PRE-PUBLISH VIRAL & SALAFI HALAL SCORECARD (0–100)
 *
 * Unified deterministic quality gate for BOTH channels:
 *   - Track A: Da'wah TikTok (@orhan.islam)  -> mode: "dawah"
 *   - Track B: Nur Pazar Store (nurpazar.com) -> mode: "commercial_ad"
 *
 * Hard Fail-Closed Rule:
 *   If ANY Halal, Aqeedah, Taswir, Music, or Commercial Honesty check fails,
 *   `halalGatePassed` is `false`, `readyToPublish` is `false`, and `grade` is `"BLOCKED_HARAM"`.
 */

export interface ViralHalalBeatTiming {
  startSec: number;
  endSec: number;
}

export interface ViralHalalScorecardInput {
  mode: SalafiInspectionMode;
  durationSec: number;
  width?: number;
  height?: number;
  scriptTextBg: string;
  captionTextBg?: string;
  pinnedCommentBg?: string;
  beats: ViralHalalBeatTiming[];
  firstWordStartSec?: number;
  hookEarlyMad?: number;
  foleyEventsCount?: number;
  zeroMusicVerified: boolean;
  maleVoiceOnlyVerified: boolean;
  has3DHumanActor?: boolean;
  salafiReport?: Pick<SalafiLiveInspectionReport, "certifiedHalal" | "finalHaramCount">;
  /** Optional commercial pricing validation for Nur Pazar */
  pricing?: NurPazarPricingSnapshot;
  requiredPriceTypes?: NurPazarProductType[];
  /** Optional safe-zone geometry check */
  topTitleY?: number;
  captionBottomY?: number;
  rightMostInteractiveX?: number;
  /** Optional cross-video & intra-video Creative Uniqueness audit */
  uniquenessInput?: Omit<CreativeUniquenessAuditInput, "channel">;
  genomeLedger?: CreativeGenomeLedgerState;
}

export interface ViralHalalScoreDimensions {
  halalGate: number; // 0 or 100 (hard gate)
  hookVelocity: number; // 0..100
  beatPacing: number; // 0..100
  safeZone: number; // 0..100
  halalAudioFoley: number; // 0..100
  engagementAndLoop: number; // 0..100
  uniquenessScore: number; // 0..100
}

export interface ViralHalalScorecardResult {
  mode: SalafiInspectionMode;
  readyToPublish: boolean;
  halalGatePassed: boolean;
  totalScore: number;
  grade: "PRO_VIRAL" | "GOOD" | "NEEDS_FIX" | "BLOCKED_HARAM";
  dimensions: ViralHalalScoreDimensions;
  uniquenessReport?: CreativeUniquenessAuditReport;
  blockersBg: string[];
  recommendationsBg: string[];
  summaryBg: string;
}

export function evaluateViralHalalScorecard(
  input: ViralHalalScorecardInput,
): ViralHalalScorecardResult {
  const blockersBg: string[] = [];
  const recommendationsBg: string[] = [];

  // -------------------------------------------------------------------------
  // 1. HARD SALAFI HALAL GATE (MUST BE 100/100)
  // -------------------------------------------------------------------------
  if (!input.zeroMusicVerified) {
    blockersBg.push("ХАРАМ БЛОК: Аудиото не е потвърдено като 0% музика / 0% инструменти.");
  }
  if (!input.maleVoiceOnlyVerified) {
    blockersBg.push("ХАРАМ БЛОК: Гласът не е потвърден като 100% мъжки студиен глас.");
  }
  if (input.has3DHumanActor) {
    blockersBg.push("ХАРАМ БЛОК: Засечен е 3D хуманоиден актьор (риск от тасуир) — позволени са само 2D безлики силуети или чиста нежива 3D архитектура.");
  }
  if (input.salafiReport && (!input.salafiReport.certifiedHalal || input.salafiReport.finalHaramCount > 0)) {
    blockersBg.push(
      `ХАРАМ БЛОК: 3-слойният Салафи инспектор отчете ${input.salafiReport.finalHaramCount} неотстранени нарушения.`,
    );
  }

  const combinedText = [input.scriptTextBg, input.captionTextBg || "", input.pinnedCommentBg || ""].join("\n");
  const textViolations = inspectSalafiCodeAndTextDeterministically({
    mode: input.mode,
    beatIndex: 0,
    code: "",
    spokenText: input.scriptTextBg,
    badgeOrCaptionText: combinedText,
    allowActor: true,
  });
  for (const v of textViolations) {
    blockersBg.push(`ХАРАМ БЛОК: ${v.violationBg}`);
  }

  // Commercial honesty check (As-Sidq wal-Bayan) for Nur Pazar
  if (input.mode === "commercial_ad") {
    const snap = input.pricing || NUR_PAZAR_STATIC_PRICING;
    const priceAudit = auditNurPazarAdPrices(combinedText, snap, {
      requireTypes: input.requiredPriceTypes,
    });
    if (!priceAudit.valid) {
      for (const pv of priceAudit.violations) {
        blockersBg.push(`ТЪРГОВСКА ЧЕСТНОСТ БЛОК (nurpazar.com): ${pv}`);
      }
    }
  }

  const halalGatePassed = blockersBg.length === 0;
  const halalGate = halalGatePassed ? 100 : 0;

  // -------------------------------------------------------------------------
  // 2. HOOK VELOCITY (0–2.5s SCROLL-STOP)
  // -------------------------------------------------------------------------
  let hookScore = 40;
  const firstWord = input.firstWordStartSec ?? 0.08;
  if (firstWord <= 0.15) hookScore += 25;
  else if (firstWord <= 0.35) hookScore += 14;
  else recommendationsBg.push(`Изрежете началната тишина (${firstWord.toFixed(2)}s -> 0.00s), за да удари гласът веднага.`);

  if (input.hookEarlyMad !== undefined) {
    if (input.hookEarlyMad >= 0.45) hookScore += 20;
    else if (input.hookEarlyMad >= 0.25) hookScore += 12;
    else recommendationsBg.push("Увеличете визуалното движение в кадър 0–18 (hookEarlyMAD < 0.25) за по-силен 3s Hold.");
  } else {
    hookScore += 12;
  }

  const firstSentence = (input.scriptTextBg.split(/[.!?…\n]+/)[0] || "").trim();
  const isClicheHook = /^(?:знаете\s+ли|замисляли\s+ли\s+сте\s+се)/iu.test(firstSentence);
  const hasStrongHookPattern =
    !isClicheHook &&
    (/[?]/.test(input.scriptTextBg.slice(0, 140)) ||
      /(?:защо|знаеш\s+ли|писна\s+ли|спри|спрете|преди\s+да|само\s+за|един\s+аят|една\s+дуа|ами\s+ако|никой|само|скрит|тайна|разлика|истината\s+за|чувал\s+ли\s+си)/iu.test(
        firstSentence,
      ));
  if (hasStrongHookPattern) hookScore += 15;
  else recommendationsBg.push("Започнете първите 2.5s с остър въпрос, контраст или любопитна кука (Curiosity Gap).");

  const hookVelocity = Math.min(100, hookScore);

  // -------------------------------------------------------------------------
  // 3. VISUAL BEAT PACING (2.0–3.8s IDEAL CADENCE)
  // -------------------------------------------------------------------------
  let beatPacing = 50;
  if (input.beats.length >= 4) {
    const durs = input.beats.map((b) => Math.max(0.2, b.endSec - b.startSec));
    const avgBeat = durs.reduce((a, b) => a + b, 0) / durs.length;
    const maxBeat = Math.max(...durs);
    if (avgBeat >= 1.8 && avgBeat <= 4.2 && maxBeat <= 6.0) {
      beatPacing = 100;
    } else if (avgBeat >= 1.2 && avgBeat <= 5.5 && maxBeat <= 8.0) {
      beatPacing = 78;
      recommendationsBg.push(`Средната дължина на бийт е ${avgBeat.toFixed(1)}s — стремете се към 2.2–3.8s за по-висок Watch Time.`);
    } else if (avgBeat < 1.2) {
      beatPacing = 52;
      recommendationsBg.push(`Твърде бързи и накъсани смени (средно ${avgBeat.toFixed(1)}s) — дръжте бийтовете между 2.0–3.8s.`);
    } else {
      beatPacing = 52;
      recommendationsBg.push(`Твърде бавна смяна на кадрите (средно ${avgBeat.toFixed(1)}s, макс ${maxBeat.toFixed(1)}s) — добавете визуален бийт на всеки 2.5–3.5s.`);
    }
  } else {
    beatPacing = 45;
    recommendationsBg.push("Добавете поне 4–6 динамични визуални сцени/бийта, за да няма статични участъци.");
  }

  // -------------------------------------------------------------------------
  // 4. TIKTOK 9:16 SAFE ZONE
  // -------------------------------------------------------------------------
  let safeZone = 100;
  const w = input.width ?? 1080;
  const h = input.height ?? 1920;
  if (w !== 1080 || h !== 1920) {
    safeZone -= 30;
    recommendationsBg.push(`Използвайте строго 1080×1920 вертикален формат (текущо: ${w}×${h}).`);
  }
  if (input.topTitleY !== undefined && input.topTitleY < TIKTOK_SAFE_ZONE.SAFE_TOP) {
    safeZone -= 25;
    recommendationsBg.push(`Горното заглавие (y=${input.topTitleY}px) влиза в TikTok Search Bar (под y=${TIKTOK_SAFE_ZONE.SAFE_TOP}px).`);
  }
  const maxSafeRightX = TIKTOK_SAFE_ZONE.W - TIKTOK_SAFE_ZONE.SAFE_RIGHT;
  if (input.rightMostInteractiveX !== undefined && input.rightMostInteractiveX > maxSafeRightX) {
    safeZone -= 20;
    recommendationsBg.push(`Дясната граница (x=${input.rightMostInteractiveX}px) се покрива от TikTok бутоните (дръжте <= ${maxSafeRightX}px).`);
  }
  if (input.captionBottomY !== undefined && input.captionBottomY > TIKTOK_SAFE_ZONE.BOTTOM_MAX_Y) {
    safeZone -= 25;
    recommendationsBg.push(`Субтитрите (y=${input.captionBottomY}px) влизат в зоната на описанието (дръжте <= ${TIKTOK_SAFE_ZONE.BOTTOM_MAX_Y}px).`);
  }
  safeZone = Math.max(0, safeZone);

  // -------------------------------------------------------------------------
  // 5. HALAL ORGANIC AUDIO & FOLEY (0% MUSIC)
  // -------------------------------------------------------------------------
  let halalAudioFoley = 40;
  if (input.zeroMusicVerified && input.maleVoiceOnlyVerified) halalAudioFoley += 25;
  const foleyCount = input.foleyEventsCount ?? 0;
  if (foleyCount >= 5) halalAudioFoley += 35;
  else if (foleyCount >= 2) halalAudioFoley += 22;
  else recommendationsBg.push("Добавете 48kHz органични халал фоли звуци (0% музика), за да премахнете сухата тишина зад гласа.");

  // -------------------------------------------------------------------------
  // 6. DURATION SWEET SPOT, PINNED COMMENT & REWATCH LOOP
  // -------------------------------------------------------------------------
  let engagementAndLoop = 40;
  const minDur = input.mode === "dawah" ? 32 : 20;
  const maxDur = input.mode === "dawah" ? 60 : 40;
  if (input.durationSec >= minDur && input.durationSec <= maxDur) {
    engagementAndLoop += 30;
  } else {
    engagementAndLoop += 14;
    recommendationsBg.push(
      `Оптималната дължина за ${input.mode === "dawah" ? "Да'уа" : "НУР ПАЗАР"} е ${minDur}–${maxDur}s (текущо: ${input.durationSec.toFixed(1)}s).`,
    );
  }

  if (input.pinnedCommentBg && input.pinnedCommentBg.trim().length >= 20) {
    engagementAndLoop += 20;
  } else {
    recommendationsBg.push("Добавете Закачен Първи Коментар (Pinned Comment), за да удвоите времето за гледане на заден план.");
  }

  const hasCtaOrLoop =
    /(запази|сподели|амин|nurpazar\.com|линка в профила|количката|следващия път|си спомни)/i.test(
      `${input.scriptTextBg} ${input.captionTextBg || ""}`,
    );
  if (hasCtaOrLoop) engagementAndLoop += 10;
  else recommendationsBg.push("Добавете ясен финал (CTA за Save/Share/линк в профила или Seamless Loop преход).");

  // -------------------------------------------------------------------------
  // 7. CREATIVE UNIQUENESS SCORE (INTRA-VIDEO + CROSS-VIDEO LEDGER)
  // -------------------------------------------------------------------------
  let uniquenessScore = 100;
  let uniquenessReport: CreativeUniquenessAuditReport | undefined;
  if (input.uniquenessInput) {
    const channel = input.mode === "dawah" ? "dawah" : "nur_pazar";
    const ledger = input.genomeLedger ?? { channel, entries: [] };
    uniquenessReport = auditCreativeUniqueness(
      {
        ...input.uniquenessInput,
        channel,
        openingText: input.uniquenessInput.openingText ?? firstSentence,
      },
      ledger,
    );
    uniquenessScore = uniquenessReport.score;
    for (const v of uniquenessReport.violations) {
      recommendationsBg.push(`УНИКАЛНОСТ: ${v}`);
    }
    for (const w of uniquenessReport.warnings) {
      recommendationsBg.push(`Уникалност (съвет): ${w}`);
    }
  }

  // Weighted viral score (Halal Gate is a mandatory hard multiplier!)
  const weightedViral = Math.round(
    input.uniquenessInput
      ? hookVelocity * 0.24 +
          beatPacing * 0.19 +
          halalAudioFoley * 0.18 +
          safeZone * 0.12 +
          engagementAndLoop * 0.14 +
          uniquenessScore * 0.13
      : hookVelocity * 0.28 +
          beatPacing * 0.22 +
          halalAudioFoley * 0.20 +
          safeZone * 0.14 +
          engagementAndLoop * 0.16,
  );
  const totalScore = halalGatePassed ? weightedViral : 0;

  let grade: ViralHalalScorecardResult["grade"] = "NEEDS_FIX";
  if (!halalGatePassed) grade = "BLOCKED_HARAM";
  else if (totalScore >= 85) grade = "PRO_VIRAL";
  else if (totalScore >= 70) grade = "GOOD";

  const readyToPublish = halalGatePassed && totalScore >= 75;
  const summaryBg = halalGatePassed
    ? `✅ 100% САЛАФИ ХАЛАЛ • Вайръл рейтинг: ${totalScore}/100 (${grade}) — ${readyToPublish ? "ГОТОВО ЗА ПУБЛИКУВАНЕ" : "Препоръчителни оптимизации преди качване"}`
    : `🚫 БЛОКИРАНО (${blockersBg.length} халал/честност нарушения): ${blockersBg[0]}`;

  return {
    mode: input.mode,
    readyToPublish,
    halalGatePassed,
    totalScore,
    grade,
    dimensions: {
      halalGate,
      hookVelocity,
      beatPacing,
      safeZone,
      halalAudioFoley,
      engagementAndLoop,
      uniquenessScore,
    },
    ...(uniquenessReport ? { uniquenessReport } : {}),
    blockersBg,
    recommendationsBg,
    summaryBg,
  };
}
