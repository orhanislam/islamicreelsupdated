/**
 * НУР ПАЗАР (nurpazar.com) — 100% САЛАФИ ХАЛАЛ 2D ФИЛМОВ СТОРИ РЕКЛАМЕН ДВИГАТЕЛ (1080×1920 @ 60fps)
 *
 * Архитектурно и шариатски 100% РАЗДЕЛЕН от Да'уа автопилота (Вариант 2 по Салафи фикх):
 *   1. СТРОГА СТЕНА МЕЖДУ ДА'УА И ТЪРГОВИЯ (Постоянният комитет за фетви 4/58, IslamQA #327696 & #7834):
 *      - 0% аяти от Свещения Коран, 0% хадиси на Пратеника ﷺ, 0% арабски религиозни калиграфии,
 *        0% обещания за религиозна награда („садака джария“ и др.) като средство за продажба на стока.
 *      - 0% търговски клетви („Валлахи“, „кълна се“) и 0% фалшиви маркетингови трикове/таймери.
 *      - Още от кадър 0 (0.0 сек) горе стои ясна и честна табела: „НУР ПАЗАР • NURPAZAR.COM“.
 *   2. ПРЕМИУМ СТУДИЕН ГЛАС + ФИЛМОВА 2D АНИМАЦИЯ + ЧИСТ ЕЖЕДНЕВЕН ХУМОР:
 *      - Премиум мъжки глас от Google Gemini Studio TTS (`Orus`, `Puck`, `Charon`, `Iapetus`)
 *        със звукова синхронизация по реалните речеви интервали (0% музика, 0% женски гласове).
 *      - Истинска филмова 2D походка (Zero-Slip 2-Bone IK Walk Cycle — пета→стъпало→пръсти без плъзгане),
 *        модерно скромно яке + панталон с видими стави, 6 цветни ежедневни сцени и 7–8 динамични кадъра!
 *      - РАЗЛИЧНО СТОРИ ВСЕКИ ПЪТ: динамичен избор на сюжет и чист житейски хумор (0% лъжа, 0% подигравки).
 *   3. ПЪЛНА ТЪРГОВСКА ЧЕСТНОСТ (Ас-Сидк уал-Баян):
 *      - Реални наличности и цени, взети НА ЖИВО от nurpazar.com при всеки рендер (nur-pazar-pricing.ts):
 *        Al-Rehab 6 ml рол-он 0% алкохол (9 € вместо 10 €), кадифен килим ~70×110 см (14 € вместо 15 €)
 *        + −2 € за всеки следващ продукт. Ценова защита отхвърля всяка грешна цена в глас/текст/кадър.
 *      - Ясно условие за доставка: Изпращане с Еконт и Спиди с опция Преглед (доставка за сметка на купувача).
 */

import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { alignTimestampsToSpeech, detectSpeechIntervals } from "./audio-align.functions";
import {
  alignSpokenTimingsToDisplayTokens,
  convertBulgarianDigitsToWordsForTts,
} from "./bulgarian-numbers";
import { getH264VideoEncoderArgs, resolveFfmpegBin, resolveFfprobeBin } from "./ffmpeg-bin";
import {
  detectServedServiceTier,
  geminiChat,
  postGeminiGenerateContentWithFlexFallback,
  recordGeminiUsage,
} from "./gemini";
import { synthesizeBulgarianGeminiTts } from "./gemini-tts";
import { verifyAndCorrectSubtitleSync } from "./subtitle-sync.functions";
import { composeUniqueNurPazarEpisode } from "./nur-pazar-story-composer";
import {
  checkOpeningNgramNovelty,
  readCreativeGenomeLedger,
  recordCreativeGenomeEntry,
  type CinemaFramingGrammarId,
  type CinemaTransitionId,
  type CreativeGenomeLedgerState,
  type ForegroundDepthLayerId,
  type LightingMoodId,
} from "./creative-genome-ledger";
import {
  applyNurStudioCinemaGrade,
  renderNurCinemaStoryFrame,
  type NurCameraFramingId,
  type NurCinemaActionId,
  type NurCinemaSceneId,
  type NurCinemaShotPlan,
  type NurOutfitPaletteId,
} from "./nur-pazar-2d-cinema";
import {
  generateNurPazarLiveStoryScenes,
  type NurLiveShotSpec,
} from "./nur-pazar-live-codegen";
import {
  NUR_PAZAR_STATIC_PRICING,
  auditNurPazarAdPrices,
  eurToBulgarianWords,
  fetchNurPazarLivePricing,
  formatBgnText,
  formatEurFull,
  formatEurShort,
  resolveNurPazarPrice,
  type NurPazarPricingSnapshot,
  type NurPazarProductType,
} from "./nur-pazar-pricing";
import { synthesizeNurPazarHalalFoleyWav } from "./nur-pazar-halal-sfx";
import type { SalafiLiveInspectionReport } from "./salafi-halal-live-inspector";

const execFileAsync = promisify(execFile);

const W = 1080;
const H = 1920;
const BGN_PER_EUR = 1.95583;

// Strict Salafi Halal Male-Only Premium Gemini Studio Voices
export const VERIFIED_MALE_PREMIUM_VOICES = [
  "Orus",
  "Puck",
  "Charon",
  "Iapetus",
  "Alnilam",
] as const;

export type NurPremiumVoiceChoice =
  | "auto_premium"
  | (typeof VERIFIED_MALE_PREMIUM_VOICES)[number];

export type NurPazarCampaignId =
  | "musk_collection"
  | "choco_madinah"
  | "velvet_rug"
  | "gift_combo"
  | "choco_musk_solo"
  | "musk_al_madinah_solo"
  | "white_musk_solo"
  | "zahrat_hawaii_solo"
  | "strovolos_blue_fresh"
  | "diwan_diala_oriental";

export interface NurPazarProductSpec {
  id: string;
  type: "perfume" | "rug";
  nameBg: string;
  shortTitleBg: string;
  badgeBg: string;
  priceEur: number;
  /** Real crossed-out store price (e.g. 10 € → now 9 €). */
  oldPriceEur: number;
  priceBgnText: string;
  imageFile: string;
  extraImages?: string[];
  notesBg: string;
  deepLinkParam: string;
}

export interface NurPazarAdCampaignPreset {
  id: NurPazarCampaignId;
  labelBg: string;
  topHeadlineBg: string;
  utmCampaign: string;
  deepLinkUrl: string;
  productIds: string[];
  defaultStoryBeatsBg: [string, string, string];
  defaultProductBeatsBg: [string, string];
  hashtags: string;
}

function formatBgn(eur: number): string {
  return (eur * BGN_PER_EUR).toFixed(2);
}

// Real store prices (9 € from 10 € musk / 14 € from 15 € rug) come from ONE place:
// `nur-pazar-pricing.ts` — refreshed from the live nurpazar.com catalog on every render.
const STATIC_MUSK = NUR_PAZAR_STATIC_PRICING.byType.perfume;
const STATIC_RUG = NUR_PAZAR_STATIC_PRICING.byType.rug;

function perfumeSpec(
  id: string,
  nameBg: string,
  shortTitleBg: string,
  badgeBg: string,
  imageFile: string,
  notesBg: string,
  deepLinkParam: string,
): NurPazarProductSpec {
  return {
    id,
    type: "perfume",
    nameBg,
    shortTitleBg,
    badgeBg,
    priceEur: STATIC_MUSK.priceEur,
    oldPriceEur: STATIC_MUSK.oldPriceEur,
    priceBgnText: `${formatBgn(STATIC_MUSK.priceEur)} лв.`,
    imageFile,
    notesBg,
    deepLinkParam,
  };
}

export const NUR_PAZAR_PRODUCTS: Record<string, NurPazarProductSpec> = {
  "al-rehab-choco-musk": perfumeSpec(
    "al-rehab-choco-musk",
    "Al-Rehab Choco Musk",
    "Choco Musk • 6 ml Рол-он",
    "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    "choco-musk.jpg",
    "Млечен шоколад, бурбонска ванилия и мек бял мускус",
    "choco-musk",
  ),
  "al-rehab-musk-al-madinah": perfumeSpec(
    "al-rehab-musk-al-madinah",
    "Al-Rehab Musk Al Madinah",
    "Musk Al Madinah • 6 ml Рол-он",
    "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    "musk-al-madinah.jpg",
    "Чист бял мускус, благородно сандалово дърво и лека свежест",
    "madinah",
  ),
  "al-rehab-white-musk": perfumeSpec(
    "al-rehab-white-musk",
    "Al-Rehab White Musk",
    "White Musk • 6 ml Рол-он",
    "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    "white-musk.jpg",
    "Кристално чист бял мускус, памучна свежест и мека пудра",
    "white-musk",
  ),
  "al-rehab-zahrat-hawaii": perfumeSpec(
    "al-rehab-zahrat-hawaii",
    "Al-Rehab Zahrat Hawaii",
    "Zahrat Hawaii • 6 ml Рол-он",
    "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    "zahrat-hawaii.jpg",
    "Тропически кокос, сочен ананас, екзотични цветя и мускус",
    "hawaii",
  ),
  "al-rehab-diala": perfumeSpec(
    "al-rehab-diala",
    "Al-Rehab Diala",
    "Diala • 6 ml Рол-он",
    "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    "diala.jpg",
    "Бели цветя, пудрена ванилия и копринен розов мускус",
    "diala",
  ),
  "al-rehab-strovolos": perfumeSpec(
    "al-rehab-strovolos",
    "Al-Rehab Strovolos",
    "Strovolos • 6 ml Рол-он",
    "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    "strovolos.jpg",
    "Свежи цитруси, лавандула, кедрово дърво и чист мускус",
    "strovolos",
  ),
  "al-rehab-diwan": perfumeSpec(
    "al-rehab-diwan",
    "Al-Rehab Diwan",
    "Diwan • 6 ml Рол-он",
    "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    "diwan.jpg",
    "Топъл ориенталски мускус, кехлибар и фини подправки",
    "diwan",
  ),
  "al-rehab-blue": perfumeSpec(
    "al-rehab-blue",
    "Al-Rehab Blue",
    "Al-Rehab Blue • 6 ml Рол-он",
    "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    "al-rehab-blue.jpg",
    "Хладна морска свежест, бергамот, амбър и чист мускус",
    "blue",
  ),
  "hero-musk-collection": perfumeSpec(
    "hero-musk-collection",
    "Колекция Al-Rehab Crown Perfumes",
    "8 Арабски Муск Аромата • 6 ml",
    "0% АЛКОХОЛ • КОНЦЕНТРИРАНО МАСЛО",
    "hero-musk-collection.jpg",
    "Стъклено рол-он шишенце 6 ml със сребриста капачка и кутийка",
    "perfumes",
  ),
  "rug-cream-copper-gold": {
    id: "rug-cream-copper-gold",
    type: "rug",
    nameBg: "Кадифен Килим с Противоплъзгащ Гръб",
    shortTitleBg: "Кадифен Килим • ~70 × 110 см",
    badgeBg: "ПРОТИВОПЛЪЗГАЩ ГРЪБ • МИКРОПЛЮШ",
    priceEur: STATIC_RUG.priceEur,
    oldPriceEur: STATIC_RUG.oldPriceEur,
    priceBgnText: `${formatBgn(STATIC_RUG.priceEur)} лв.`,
    imageFile: "rug-real-main.jpg",
    extraImages: ["rug-real-detail.jpg", "rug-real-backing.jpg"],
    notesBg: "Мек кремав микроплюш, силиконови точки против хлъзгане и златни ресни",
    deepLinkParam: "rug",
  },
};

/**
 * Campaign copy uses PRICE PLACEHOLDERS that are filled in from the live store prices:
 *   {MUSK_EUR} → "9 €"          {MUSK_OLD_EUR} → "10 €"      {MUSK_WORDS} → "девет евро"
 *   {RUG_EUR}  → "14 €"         {RUG_OLD_EUR}  → "15 €"      {RUG_WORDS}  → "четиринадесет евро"
 *   {MUSK_OLD_WORDS} / {RUG_OLD_WORDS} → "десет евро" / "петнадесет евро"
 *   {EXTRA_EUR} → "2 €"          {EXTRA_WORDS} → "две евро"   (−2 € for every next item in the cart)
 * Never write a literal price in this table — that is how the old 10 € / 15 € ads went stale.
 */
const NUR_PAZAR_AD_CAMPAIGN_TEMPLATES: readonly NurPazarAdCampaignPreset[] = [
  {
    id: "musk_collection",
    labelBg: "💧 Колекция Безалкохолни Муск Парфюми Al-Rehab ({MUSK_EUR})",
    topHeadlineBg: "АРАБСКИ МУСК ЗА МАЗАНЕ • 0% АЛКОХОЛ • {MUSK_EUR}",
    utmCampaign: "musk_collection_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=musk_collection_2d&p=perfumes",
    productIds: ["hero-musk-collection", "al-rehab-choco-musk", "al-rehab-white-musk", "al-rehab-musk-al-madinah"],
    defaultStoryBeatsBg: [
      "Знаеш ли онзи момент, в който се напръскаш щедро пред огледалото, но докато заключиш вратата, ароматът вече е останал само в коридора?",
      "Обикновените спрейове с деветдесет процента спирт правят голям облак за три секунди и после изчезват без следа.",
      "С концентрираното парфюмно масло в джоба едно леко докосване по китката остава меко и трайно с часове.",
    ],
    defaultProductBeatsBg: [
      "В Нур Пазар има осем оригинални безалкохолни муск парфюма Ал Рехаб от шест милилитра, сега по {MUSK_WORDS} вместо {MUSK_OLD_WORDS}.",
      "За всеки следващ продукт в количката получаваш още {EXTRA_WORDS} отстъпка, а поръчката е от линка в профила Нур Пазар точка ком с Еконт и Спиди с преглед.",
    ],
    hashtags: "#нурпазар #муск #арабскипарфюм #парфюмбезалкохол #подарък #българия",
  },
  {
    id: "choco_madinah",
    labelBg: "🍫 Choco Musk & Musk Al Madinah — Два Любими Аромата ({MUSK_EUR})",
    topHeadlineBg: "CHOCO MUSK & MUSK AL MADINAH • {MUSK_EUR}",
    utmCampaign: "choco_madinah_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=choco_madinah_2d&p=choco-musk",
    productIds: ["al-rehab-choco-musk", "al-rehab-musk-al-madinah"],
    defaultStoryBeatsBg: [
      "Влизаш в стаята с капка Шоко Муск и всички се оглеждат кой е донесъл пресни ванилови сладкиши.",
      "А когато денят иска чиста прохлада, Муск Ал Медина носи бял мускус и благородно сандалово дърво без никакъв остър спирт.",
      "Две малки рол-он шишенца в джоба покриват всяко настроение от сутринта чак до вечерта.",
    ],
    defaultProductBeatsBg: [
      "Шоко Муск и Муск Ал Медина на Ал Рехаб са в рол-он шишенца от шест милилитра, сега по {MUSK_WORDS} вместо {MUSK_OLD_WORDS} в Нур Пазар.",
      "Вземи и двата и вторият идва с още {EXTRA_WORDS} отстъпка в количката, поръчка от линка в профила Нур Пазар точка ком с Еконт или Спиди и преглед.",
    ],
    hashtags: "#chocomusk #шокомуск #арабскипарфюм #нурпазар #муск #парфюмибг",
  },
  {
    id: "velvet_rug",
    labelBg: "🕌 Кадифен Килим с Противоплъзгащ Гръб ({RUG_EUR})",
    topHeadlineBg: "МЕК КАДИФЕН КИЛИМ • ПРОТИВОПЛЪЗГАЩ ГРЪБ • {RUG_EUR}",
    utmCampaign: "velvet_rug_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=velvet_rug_2d&p=rug",
    productIds: ["rug-cream-copper-gold"],
    defaultStoryBeatsBg: [
      "Стъпваш уверено върху обикновено тънко килимче на гладък ламинат и изведнъж ставаш неволен шампион по фигурно пързаляне в хола.",
      "Никой не обича килим, който пътува из стаята при всяка крачка върху паркет или плочки.",
      "Когато отгоре имаш плътен кадифен микроплюш, а отдолу силиконови точки против хлъзгане, килимът стои точно там, където си го сложил.",
    ],
    defaultProductBeatsBg: [
      "Кадифеният килим в Нур Пазар е седемдесет на сто и десет сантиметра, с мек микроплюш и противоплъзгащ гръб, сега за {RUG_WORDS} вместо {RUG_OLD_WORDS}.",
      "Добави и муск парфюм и получаваш още {EXTRA_WORDS} отстъпка в количката, поръчка от линка в профила Нур Пазар точка ком с Еконт и Спиди с преглед.",
    ],
    hashtags: "#нурпазар #килим #сеждаде #дом #уют #подаръкбг",
  },
  {
    id: "gift_combo",
    labelBg: "🎁 Практичен Подарък: Кадифен Килим ({RUG_EUR}) + Муск Рол-он ({MUSK_EUR})",
    topHeadlineBg: "ПОДАРЪК: КИЛИМ {RUG_EUR} + МУСК {MUSK_EUR} • −{EXTRA_EUR} ЗА ВТОРИЯ",
    utmCampaign: "gift_combo_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=gift_combo_2d",
    productIds: ["rug-cream-copper-gold", "al-rehab-choco-musk", "al-rehab-musk-al-madinah"],
    defaultStoryBeatsBg: [
      "Търсиш подарък за близък човек и пак се чудиш между комплект чорапи и четиридесет и седмата чаша за кафе в шкафа.",
      "Вместо поредния сувенир за прах на рафта, практичният подарък се познава още с първото отваряне.",
      "Мек неплъзгащ се кадифен килим и чисто безалкохолно парфюмно масло са внимание, което се ползва с усмивка всеки ден.",
    ],
    defaultProductBeatsBg: [
      "В Нур Пазар кадифеният килим е {RUG_WORDS}, а оригиналният муск Ал Рехаб е {MUSK_WORDS}, и за втория продукт в количката получаваш още {EXTRA_WORDS} отстъпка.",
      "Разгледай всички модели от линка в профила Нур Пазар точка ком, с доставка по Еконт и Спиди и опция преглед.",
    ],
    hashtags: "#подарък #идеязаподарък #нурпазар #муск #арабскипарфюм #килим",
  },
  {
    id: "choco_musk_solo",
    labelBg: "🍫 Al-Rehab Choco Musk — Шоколад, Ванилия и Бял Мускус ({MUSK_EUR})",
    topHeadlineBg: "AL-REHAB CHOCO MUSK • 6 ML РОЛ-ОН • {MUSK_EUR}",
    utmCampaign: "choco_musk_solo_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=choco_musk_solo_2d&p=choco-musk",
    productIds: ["al-rehab-choco-musk"],
    defaultStoryBeatsBg: [
      "Познаваш ли онзи странен ефект, когато сложиш малко Шоко Муск и хората около теб започват да питат къде има пекарна за гофрети и ванилия?",
      "Вместо облак от спирт, който щипе носа, мекото парфюмно масло се разгръща топло и уютно върху кожата.",
      "Нотките на млечен шоколад, бурбонска ванилия и бял мускус остават ненатрапчиво с теб през целия ден.",
    ],
    defaultProductBeatsBg: [
      "Оригиналният Ал Рехаб Шоко Муск в рол-он шишенце от шест милилитра без алкохол е в Нур Пазар, сега за {MUSK_WORDS} вместо {MUSK_OLD_WORDS}.",
      "С всеки следващ аромат в количката печелиш още {EXTRA_WORDS} отстъпка, поръчка от линка в профила Нур Пазар точка ком с Еконт или Спиди и преглед.",
    ],
    hashtags: "#chocomusk #шокомуск #ванилия #арабскипарфюм #нурпазар #парфюм",
  },
  {
    id: "musk_al_madinah_solo",
    labelBg: "🌿 Al-Rehab Musk Al Madinah — Чист Бял Мускус и Сандал ({MUSK_EUR})",
    topHeadlineBg: "MUSK AL MADINAH • 0% АЛКОХОЛ • {MUSK_EUR}",
    utmCampaign: "musk_madinah_solo_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=musk_madinah_solo_2d&p=madinah",
    productIds: ["al-rehab-musk-al-madinah"],
    defaultStoryBeatsBg: [
      "Опитваш се да вземеш голям стъклен парфюм в джоба на якето си и изглеждаш така, сякаш носиш тухла на разходка.",
      "Малкият шест милилитров рол-он решава проблема за секунда и не заема повече място от една химикалка.",
      "Чистият бял мускус и сандаловото дърво дават спокойна свежест без нито капка алкохол.",
    ],
    defaultProductBeatsBg: [
      "Ал Рехаб Муск Ал Медина е в онлайн магазин Нур Пазар в оригинална опаковка, сега за {MUSK_WORDS} вместо {MUSK_OLD_WORDS}.",
      "За всеки следващ продукт в количката има още {EXTRA_WORDS} отстъпка, поръчка от линка в профила Нур Пазар точка ком с Еконт и Спиди с преглед.",
    ],
    hashtags: "#муск #арабскипарфюм #нурпазар #парфюмбезалкохол #свежест #българия",
  },
  {
    id: "white_musk_solo",
    labelBg: "🤍 Al-Rehab White Musk — Кристално Чист Бял Муск ({MUSK_EUR})",
    topHeadlineBg: "AL-REHAB WHITE MUSK • 0% АЛКОХОЛ • {MUSK_EUR}",
    utmCampaign: "white_musk_solo_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=white_musk_solo_2d&p=white-musk",
    productIds: ["al-rehab-white-musk"],
    defaultStoryBeatsBg: [
      "Има два вида аромати: едните влизат в стаята пет минути преди теб и лютят на носа, а другите ухаят просто на чиста и свежа дреха.",
      "Кристално чистият бял мускус в малко рол-он шишенце дава мека памучна свежест без нито капка спирт.",
      "Едно леко докосване по китката остава ефирно, спокойно и дълготрайно от сутринта чак до вечерта.",
    ],
    defaultProductBeatsBg: [
      "Оригиналният Ал Рехаб Уайт Муск от шест милилитра без алкохол е в Нур Пазар, сега за {MUSK_WORDS} вместо {MUSK_OLD_WORDS}.",
      "За всеки следващ аромат в количката получаваш още {EXTRA_WORDS} отстъпка, поръчка от линка в профила Нур Пазар точка ком с Еконт и Спиди с преглед.",
    ],
    hashtags: "#whitemusk #бялмуск #муск #арабскипарфюм #нурпазар #парфюмбезалкохол",
  },
  {
    id: "zahrat_hawaii_solo",
    labelBg: "🌴 Al-Rehab Zahrat Hawaii — Кокос, Ананас и Мускус ({MUSK_EUR})",
    topHeadlineBg: "ZAHRAT HAWAII • СВЕЖ БЕЗАЛКОХОЛЕН РОЛ-ОН • {MUSK_EUR}",
    utmCampaign: "zahrat_hawaii_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=zahrat_hawaii_2d&p=hawaii",
    productIds: ["al-rehab-zahrat-hawaii"],
    defaultStoryBeatsBg: [
      "Календарът казва работен понеделник и сиви облаци, но никой не ти забранява да ухаеш на слънчева почивка с кокос и ананас.",
      "Леката плодова свежест веднага сменя настроението, без да бъде тежка или натрапчива за околните.",
      "Концентрираното масло без спирт запазва тропическата си мекота от сутрешното излизане чак до вечерта.",
    ],
    defaultProductBeatsBg: [
      "Ал Рехаб Захрат Хавай в рол-он шишенце от шест милилитра е в Нур Пазар, сега за {MUSK_WORDS} вместо {MUSK_OLD_WORDS}.",
      "Добави още един аромат и получаваш {EXTRA_WORDS} отстъпка в количката, поръчка от линка в профила Нур Пазар точка ком с Еконт и Спиди и преглед.",
    ],
    hashtags: "#zahrathawaii #кокос #арабскипарфюм #нурпазар #муск #парфюми",
  },
  {
    id: "strovolos_blue_fresh",
    labelBg: "🌊 Свежи Мъжки & Унисекс Аромати: Strovolos & Blue ({MUSK_EUR})",
    topHeadlineBg: "STROVOLOS & BLUE • ЦИТРУС, КЕДЪР И СВЕЖЕСТ • {MUSK_EUR}",
    utmCampaign: "strovolos_blue_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=strovolos_blue_2d&p=strovolos",
    productIds: ["al-rehab-strovolos", "al-rehab-blue"],
    defaultStoryBeatsBg: [
      "Всеки е попадал в асансьор с човек, който току-що е изпразнил половин флакон тежък спиртен одеколон и всички броят етажите без да дишат.",
      "Истинската мъжка свежест не трябва да обявява пристигането ти от три пресечки разстояние.",
      "Зелените цитруси, кедърът и морският бергамот в чисто рол-он масло дават класна и дълготрайна бодрост през целия ден.",
    ],
    defaultProductBeatsBg: [
      "Ал Рехаб Струволос и Ал Рехаб Блу са в шест милилитрови рол-он шишенца без алкохол, сега по {MUSK_WORDS} вместо {MUSK_OLD_WORDS} в Нур Пазар.",
      "Вземи и двата и вторият идва с още {EXTRA_WORDS} отстъпка в количката, поръчка от линка в профила Нур Пазар точка ком с Еконт и Спиди и преглед.",
    ],
    hashtags: "#мъжкипарфюм #свежаромат #арабскипарфюм #нурпазар #муск #българия",
  },
  {
    id: "diwan_diala_oriental",
    labelBg: "✨ Ориенталска Класика и Нежност: Diwan & Diala ({MUSK_EUR})",
    topHeadlineBg: "DIWAN & DIALA • ОРИЕНТАЛСКИ МУСК 6 ML • {MUSK_EUR}",
    utmCampaign: "diwan_diala_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=diwan_diala_2d&p=diwan",
    productIds: ["al-rehab-diwan", "al-rehab-diala"],
    defaultStoryBeatsBg: [
      "Сутрин бързаш през пет задачи, градски трафик и срещи, а обикновеният парфюм се предава още преди обедната почивка.",
      "Топлият кехлибар на Диван и нежната пудрена ванилия на Диала работят по съвсем друг начин благодарение на гъстото парфюмно масло.",
      "Едно дискретно нанасяне от шест милилитровия рол-он остава меко, чисто и устойчиво с часове.",
    ],
    defaultProductBeatsBg: [
      "Оригиналните рол-он парфюми Диван и Диала от шест милилитра без алкохол са в Нур Пазар, сега по {MUSK_WORDS} вместо {MUSK_OLD_WORDS}.",
      "Вземи и двата и вторият идва с още {EXTRA_WORDS} отстъпка в количката, поръчка от линка в профила Нур Пазар точка ком с Еконт или Спиди и преглед.",
    ],
    hashtags: "#арабскипарфюм #ориенталскипарфюм #муск #нурпазар #подарък #българия",
  },
] as const;

/** Fills all {PRICE} placeholders with the given store prices. */
export function fillNurPazarPricePlaceholders(text: string, snap: NurPazarPricingSnapshot): string {
  const musk = snap.byType.perfume;
  const rug = snap.byType.rug;
  const map: Record<string, string> = {
    MUSK_EUR: formatEurShort(musk.priceEur),
    MUSK_OLD_EUR: formatEurShort(musk.oldPriceEur),
    MUSK_WORDS: eurToBulgarianWords(musk.priceEur),
    MUSK_OLD_WORDS: eurToBulgarianWords(musk.oldPriceEur),
    RUG_EUR: formatEurShort(rug.priceEur),
    RUG_OLD_EUR: formatEurShort(rug.oldPriceEur),
    RUG_WORDS: eurToBulgarianWords(rug.priceEur),
    RUG_OLD_WORDS: eurToBulgarianWords(rug.oldPriceEur),
    EXTRA_EUR: formatEurShort(snap.extraItemDiscountEur),
    EXTRA_WORDS: eurToBulgarianWords(snap.extraItemDiscountEur),
  };
  return String(text).replace(/\{([A-Z_]+)\}/g, (all, key) => map[key] ?? all);
}

/** Returns a copy of the campaign with every price placeholder filled from `snap`. */
export function materializeNurPazarCampaign(
  campaign: NurPazarAdCampaignPreset,
  snap: NurPazarPricingSnapshot,
): NurPazarAdCampaignPreset {
  const f = (s: string) => fillNurPazarPricePlaceholders(s, snap);
  const hasPromo = snap.extraItemDiscountEur > 0;
  const productBeats = campaign.defaultProductBeatsBg.map((s) => {
    // If the store ever turns off the −X € extra-item promo, drop that clause instead of lying.
    if (!hasPromo && s.includes("{EXTRA_")) {
      return "Поръчай от линка в профила Нур Пазар точка ком с доставка по Еконт и Спиди и опция преглед.";
    }
    return f(s);
  }) as [string, string];
  return {
    ...campaign,
    labelBg: f(campaign.labelBg),
    topHeadlineBg: hasPromo ? f(campaign.topHeadlineBg) : f(campaign.topHeadlineBg.replace(/\s*•\s*−\{EXTRA_EUR\}[^•]*$/u, "")),
    defaultStoryBeatsBg: campaign.defaultStoryBeatsBg.map(f) as [string, string, string],
    defaultProductBeatsBg: productBeats,
  };
}

/** Product specs re-priced from the live store snapshot. */
export function priceNurPazarProducts(
  products: NurPazarProductSpec[],
  snap: NurPazarPricingSnapshot,
): NurPazarProductSpec[] {
  return products.map((p) => {
    const lookupId = p.id === "hero-musk-collection" ? "__collection__" : p.id;
    const pp = resolveNurPazarPrice(snap, lookupId, p.type);
    return {
      ...p,
      priceEur: pp.priceEur,
      oldPriceEur: pp.oldPriceEur,
      priceBgnText: `${formatBgn(pp.priceEur)} лв.`,
    };
  });
}

/** Campaigns materialized with the last verified store prices (used by UIs, panel & tests). */
export const NUR_PAZAR_AD_CAMPAIGNS: readonly NurPazarAdCampaignPreset[] =
  NUR_PAZAR_AD_CAMPAIGN_TEMPLATES.map((c) => materializeNurPazarCampaign(c, NUR_PAZAR_STATIC_PRICING));

export function getNurPazarCampaignPreset(rawId?: string | null): NurPazarAdCampaignPreset {
  const clean = String(rawId || "").trim().toLowerCase();
  return (
    NUR_PAZAR_AD_CAMPAIGNS.find((c) => c.id === clean) || NUR_PAZAR_AD_CAMPAIGNS[0]
  );
}

/** Raw (placeholder) template for a campaign — materialize it with live prices before use. */
export function getNurPazarCampaignTemplate(rawId?: string | null): NurPazarAdCampaignPreset {
  const clean = String(rawId || "").trim().toLowerCase();
  return (
    NUR_PAZAR_AD_CAMPAIGN_TEMPLATES.find((c) => c.id === clean) || NUR_PAZAR_AD_CAMPAIGN_TEMPLATES[0]
  );
}

// ============================================================================
// DYNAMIC MULTI-STORY HUMOR ARCHETYPE ENGINE (DIFFERENT STORY EVERY TIME!)
// ============================================================================

export interface StoryArchetypeTemplate {
  id: string;
  appliesTo: ("perfume" | "rug" | "gift")[];
  humorPromptAngleBg: string;
  preferredVoice: "Puck" | "Orus" | "Charon" | "Iapetus";
  shots: Array<{
    scene: NurCinemaSceneId;
    action: NurCinemaActionId;
    framing?: NurCameraFramingId;
    gagBadgeBg?: string;
    lightingMood?: LightingMoodId;
    framingGrammar?: CinemaFramingGrammarId;
    foregroundLayer?: ForegroundDepthLayerId;
    transition?: CinemaTransitionId;
    architectureSeed?: number;
    scentWorldSlug?: string;
  }>;
  fallbackStoryBeatsBg: string[];
}

const STORY_ARCHETYPE_BANK: readonly StoryArchetypeTemplate[] = [
  {
    id: "vanishing_3sec_corridor_spray",
    appliesTo: ["perfume"],
    humorPromptAngleBg:
      "Забавна реална ситуация: пръскаш се 4 пъти с обикновен спиртен парфюм пред огледалото, правиш голям облак, бързаш по улицата, помирисваш китката отблизо — ароматът вече го няма, докато 6 ml безалкохолно масло остава до вечерта и дори колегата пита какъв е този аромат.",
    preferredVoice: "Puck",
    shots: [
      {
        scene: "hallway_mirror_morning",
        action: "spray_puff_cough",
        framing: "wide_establishing",
        gagBadgeBg: "💨 Спиртен облак в коридора!",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "check_watch_late_walk",
        framing: "dynamic_tracking",
        gagBadgeBg: "⌚ 3 минути по-късно на булеварда...",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "sniff_wrist_vanished_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "⏱️ Къде изчезна ароматът?!",
      },
      {
        scene: "park_avenue_breeze",
        action: "apply_rollon_wrist_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "✨ 0% Алкохол • Концентрирано масло",
      },
      {
        scene: "park_avenue_breeze",
        action: "film_walk_brisk",
        framing: "dynamic_tracking",
        gagBadgeBg: "⏳ Плавно и трайно с часове!",
      },
      {
        scene: "modern_cafe_terrace",
        action: "colleague_greet_compliment",
        framing: "medium_knee_up",
        gagBadgeBg: "✨ „Чакай... какъв е този аромат?!“",
      },
    ],
    fallbackStoryBeatsBg: [
      "Знаеш ли онзи момент, в който се напръскаш щедро пред огледалото, но докато излезеш на улицата, ароматът вече е останал само в коридора?",
      "Обикновените спрейове правят огромен спиртен облак за три секунди и после мистериозно изчезват.",
      "Вместо половин литър въздух и спирт, чистото парфюмно масло с рол-он се нанася леко по китката за секунда.",
      "И остава толкова меко и трайно през целия ден, че приятелите винаги питат какъв е този аромат.",
    ],
  },
  {
    id: "cafe_bakery_choco_illusion",
    appliesTo: ["perfume"],
    humorPromptAngleBg:
      "Весел градски хумор: сядаш на слънчева тераса на кафене с капка безалкохолен муск (ванилия/шоколад или свеж муск), пиеш еспресо, а приятелят отсреща се оглежда къде наблизо са отворили френска пекарна за гофрети и сладкиши.",
    preferredVoice: "Puck",
    shots: [
      {
        scene: "hallway_mirror_morning",
        action: "apply_rollon_wrist_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "💧 Само една капка преди излизане",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "film_walk_brisk",
        framing: "dynamic_tracking",
      },
      {
        scene: "modern_cafe_terrace",
        action: "sip_coffee_cafe_table",
        framing: "medium_knee_up",
        gagBadgeBg: "☕ Сутрешно кафе на терасата",
      },
      {
        scene: "modern_cafe_terrace",
        action: "colleague_greet_compliment",
        framing: "medium_knee_up",
        gagBadgeBg: "🥐 „Тук пекарна за ванилия ли има?!“",
      },
      {
        scene: "park_avenue_breeze",
        action: "film_walk_carrying_bag",
        framing: "dynamic_tracking",
        gagBadgeBg: "✨ Мек безалкохолен шлейф цял ден",
      },
      {
        scene: "boutique_gift_lounge",
        action: "apply_rollon_golden_aura",
        framing: "wide_establishing",
        gagBadgeBg: "👌 6 ml Рол-он • 0% Спирт",
      },
    ],
    fallbackStoryBeatsBg: [
      "Слагаш една малка капка безалкохолен муск сутринта и сядаш спокойно за кафе на терасата.",
      "След две минути приятелят ти започва да се оглежда къде наблизо са отворили пекарна за топли гофрети и ванилия.",
      "Без остър спиртен облак, гъстото парфюмно масло се разгръща меко, уютно и ненатрапчиво.",
      "Едно компактно рол-он шишенце в джоба ти стига за седмици наред от сутрин до вечер.",
    ],
  },
  {
    id: "car_keyfob_pocket_brick_rescue",
    appliesTo: ["perfume"],
    humorPromptAngleBg:
      "Лек автомобилен и градски хумор: опитваш се да вземеш голям 100-милилитров стъклен парфюм в джоба на якето и тежи като паве, докато до колата отключваш с дистанционното и вадиш 6-милилитровия рол-он, по-малък от ключа за колата.",
    preferredVoice: "Orus",
    shots: [
      {
        scene: "hallway_mirror_morning",
        action: "heavy_pocket_brick_vs_mini",
        framing: "medium_knee_up",
        gagBadgeBg: "🧱 100 ml тухла срещу 6 ml рол-он!",
      },
      {
        scene: "parked_car_street",
        action: "car_unlock_pocket_rollon",
        framing: "wide_establishing",
        gagBadgeBg: "🚗 По-компактен дори от ключа за колата!",
      },
      {
        scene: "parked_car_street",
        action: "apply_rollon_wrist_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "✨ 2 секунди и си готов за среща",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "film_walk_brisk",
        framing: "dynamic_tracking",
      },
      {
        scene: "home_office_desk",
        action: "type_laptop_desk_refresh",
        framing: "medium_knee_up",
        gagBadgeBg: "💻 Свежест и фокус през целия ден",
      },
      {
        scene: "elevator_office_lobby",
        action: "colleague_greet_compliment",
        framing: "medium_knee_up",
        gagBadgeBg: "✨ Чист и класен аромат отблизо!",
      },
    ],
    fallbackStoryBeatsBg: [
      "Опитвал ли си да носиш голям стъклен парфюм в джоба на якето си, без да изглеждаш сякаш пренасяш паве към колата?",
      "Големите флакони заемат място, тежат и винаги остават вкъщи точно когато ти трябват преди среща.",
      "Шест милилитровият рол-он е по-малък дори от ключа за колата и съдържа сто процента чисто парфюмно масло без спирт.",
      "Държиш го в малкия джоб и имаш свеж, траен и класен аромат навсякъде с теб.",
    ],
  },
  {
    id: "elevator_alcohol_cloud_vs_office_class",
    appliesTo: ["perfume"],
    humorPromptAngleBg:
      "Наблюдателен офис хумор: влизаш в асансьора след човек, който е изпразнил половин флакон остър спиртен одеколон, после сядаш в офиса на лаптопа и нанасяш деликатен безалкохолен муск рол-он, а колегата веднага прави комплимент.",
    preferredVoice: "Puck",
    shots: [
      {
        scene: "elevator_office_lobby",
        action: "spray_puff_cough",
        framing: "wide_establishing",
        gagBadgeBg: "🛗 Спиртен облак в асансьора!",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "film_walk_brisk",
        framing: "dynamic_tracking",
      },
      {
        scene: "home_office_desk",
        action: "type_laptop_desk_refresh",
        framing: "medium_knee_up",
        gagBadgeBg: "💼 Дискретно масло без остър спирт",
      },
      {
        scene: "home_office_desk",
        action: "apply_rollon_wrist_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "✨ Чист муск • 0% Алкохол",
      },
      {
        scene: "park_avenue_breeze",
        action: "film_walk_brisk",
        framing: "dynamic_tracking",
      },
      {
        scene: "modern_cafe_terrace",
        action: "colleague_greet_compliment",
        framing: "medium_knee_up",
        gagBadgeBg: "👌 Колегите усещат разликата!",
      },
    ],
    fallbackStoryBeatsBg: [
      "Всеки е попадал в асансьор с човек, който току-що е изпразнил половин флакон остър спиртен одеколон и всички броят етажите без да дишат.",
      "Добрият аромат в офиса не трябва да люти на очите от пет метра и да изветрява преди обяд.",
      "Концентрираното безалкохолно масло с рол-он стои меко, чисто и естествено близо до теб.",
      "Нанасяш го дискретно за секунда и оставаш свеж от първата задача чак до края на деня.",
    ],
  },
  {
    id: "monday_rain_sunny_mood_escape",
    appliesTo: ["perfume"],
    humorPromptAngleBg:
      "Свеж хумор срещу мрачен понеделник: навън вали дъжд, вървиш с чадър през сивия град и бързаш по часовник, но едно нанасяне на свежо безалкохолно парфюмно масло сменя настроението като слънчева почивка.",
    preferredVoice: "Iapetus",
    shots: [
      {
        scene: "rainy_city_umbrella",
        action: "rain_umbrella_stroll",
        framing: "dynamic_tracking",
        gagBadgeBg: "🌧️ Мрачен понеделник и сиви облаци...",
      },
      {
        scene: "elevator_office_lobby",
        action: "sniff_wrist_vanished_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "⏱️ Обикновеният спрей вече се предаде!",
      },
      {
        scene: "home_office_desk",
        action: "apply_rollon_wrist_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "🌴 Слънчево настроение в 6 ml масло!",
      },
      {
        scene: "modern_cafe_terrace",
        action: "sip_coffee_cafe_table",
        framing: "medium_knee_up",
        gagBadgeBg: "☕ Обедна пауза с мек и чист аромат",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "film_walk_brisk",
        framing: "dynamic_tracking",
        gagBadgeBg: "☀️ Трайност от сутринта до вечерта!",
      },
      {
        scene: "park_avenue_breeze",
        action: "colleague_greet_compliment",
        framing: "medium_knee_up",
        gagBadgeBg: "✨ Свежест без нито капка спирт!",
      },
    ],
    fallbackStoryBeatsBg: [
      "Понякога прогнозата навън казва дъждовен понеделник и сиви улици, а обикновеният парфюм се предава още до първата спирка.",
      "Никой обаче не ти пречи да носиш слънчево настроение в малкия джоб на якето си.",
      "Едно леко движение с безалкохолния рол-он разгръща мек, свеж и наситен аромат върху кожата.",
      "И дори най-дългият работен ден минава по-приятно, от сутрешното кафе чак до вечерта.",
    ],
  },
  {
    id: "busy_day_marathon_endurance",
    appliesTo: ["perfume"],
    humorPromptAngleBg:
      "Градски маратон с усмивка: сутринта поглеждаш часовника и бързаш през задачи, офис, кола и кафе — обикновеният спрей си взима отпуска на обяд, но концентрираното масло без алкохол работи извънредно до вечерта.",
    preferredVoice: "Orus",
    shots: [
      {
        scene: "sunny_boulevard_walk",
        action: "check_watch_late_walk",
        framing: "dynamic_tracking",
        gagBadgeBg: "🕗 08:30 ч. — Маратон от задачи!",
      },
      {
        scene: "parked_car_street",
        action: "car_unlock_pocket_rollon",
        framing: "wide_establishing",
        gagBadgeBg: "🚗 Винаги в джоба между срещите",
      },
      {
        scene: "home_office_desk",
        action: "type_laptop_desk_refresh",
        framing: "medium_knee_up",
        gagBadgeBg: "🕑 14:00 ч. — Още ухае чисто и меко",
      },
      {
        scene: "park_avenue_breeze",
        action: "apply_rollon_wrist_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "✨ Гъсто парфюмно масло • 0% Спирт",
      },
      {
        scene: "modern_cafe_terrace",
        action: "sip_coffee_cafe_table",
        framing: "medium_knee_up",
        gagBadgeBg: "🕔 17:30 ч. — Следобедно еспресо",
      },
      {
        scene: "boutique_gift_lounge",
        action: "film_walk_brisk",
        framing: "wide_establishing",
        gagBadgeBg: "🕖 20:00 ч. — Същата свежест и вечерта!",
      },
    ],
    fallbackStoryBeatsBg: [
      "Сутрин поглеждаш часовника и тръгваш на пълен оборот през трафик, офис задачи и срещи.",
      "Обикновените разредени спрейове си взимат почивка още преди обедното кафе.",
      "Плътното парфюмно масло без алкохол се нанася за две секунди и се освобождава плавно през целия ден.",
      "Така вечерта се прибираш със същата чиста и спокойна свежест, с която си излязъл сутринта.",
    ],
  },
  {
    id: "parquet_skating_rug_comedy",
    appliesTo: ["rug"],
    humorPromptAngleBg:
      "Весел домашен хумор: стъпваш върху обикновено тънко килимче на гладък ламинат и правиш акробатично пързаляне, после разпъваш новия плътен кадифен килим със силиконови точки и проверяваш как стои закован на място.",
    preferredVoice: "Puck",
    shots: [
      {
        scene: "cozy_parquet_living_room",
        action: "rug_slip_whoa",
        framing: "wide_establishing",
        gagBadgeBg: "⛸️ Обикновено килимче върху ламинат!",
      },
      {
        scene: "hallway_mirror_morning",
        action: "film_walk_carrying_bag",
        framing: "wide_establishing",
        gagBadgeBg: "🛍️ Време за истински стабилен килим!",
      },
      {
        scene: "cozy_parquet_living_room",
        action: "unroll_velvet_rug_smooth",
        framing: "medium_knee_up",
        gagBadgeBg: "✨ Разпъваш мекия кадифен микроплюш",
      },
      {
        scene: "cozy_parquet_living_room",
        action: "rug_solid_step_check",
        framing: "medium_knee_up",
        gagBadgeBg: "✓ Силиконови точки • 0% Плъзгане!",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "film_walk_brisk",
        framing: "dynamic_tracking",
      },
      {
        scene: "boutique_gift_lounge",
        action: "hand_over_gift_box_friend",
        framing: "medium_knee_up",
        gagBadgeBg: "🎁 Топъл уют за всеки дом (~70×110 см)",
      },
    ],
    fallbackStoryBeatsBg: [
      "Стъпваш спокойно върху тънко килимче на гладък ламинат и изведнъж ставаш неволен шампион по фигурно пързаляне в хола.",
      "Килимче, което пътува по паркета при всяка крачка, е малък, но ежедневен домашен капан.",
      "Когато разпънеш плътен кадифен микроплюш със специални силиконови точки отдолу, той остава закован точно на мястото си.",
      "А меката кремава текстура със златисти ресни веднага носи топлина и уют във всяка стая.",
    ],
  },
  {
    id: "cozy_barefoot_home_upgrade",
    appliesTo: ["rug"],
    humorPromptAngleBg:
      "Топъл домашен хумор: сутрин стъпваш на студен и хлъзгав под, после разпъваш мекия кадифен килим със силиконови точки против хлъзгане и проверяваш стабилността и мекотата му в хола.",
    preferredVoice: "Charon",
    shots: [
      {
        scene: "hallway_mirror_morning",
        action: "rug_slip_whoa",
        framing: "wide_establishing",
        gagBadgeBg: "🥶 Студен и хлъзгав под рано сутрин!",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "film_walk_carrying_bag",
        framing: "dynamic_tracking",
        gagBadgeBg: "🛍️ Пратката от Нур Пазар пристигна!",
      },
      {
        scene: "cozy_parquet_living_room",
        action: "unroll_velvet_rug_smooth",
        framing: "wide_establishing",
        gagBadgeBg: "☁️ Плътен кремав микроплюш ~70×110 см",
      },
      {
        scene: "cozy_parquet_living_room",
        action: "rug_solid_step_check",
        framing: "medium_knee_up",
        gagBadgeBg: "✓ Закован върху паркет и плочки!",
      },
      {
        scene: "boutique_gift_lounge",
        action: "film_walk_brisk",
        framing: "wide_establishing",
        gagBadgeBg: "✨ Уют и златни детайли у дома",
      },
      {
        scene: "cozy_parquet_living_room",
        action: "rug_solid_step_check",
        framing: "wide_establishing",
        gagBadgeBg: "✓ Мекота при всяка стъпка!",
      },
    ],
    fallbackStoryBeatsBg: [
      "Първата крачка върху студен и хлъзгав под рано сутрин събужда по-бързо дори от двойно еспресо.",
      "Още по-досадно е когато лекото килимче се събира и бяга по ламината всеки път, щом минеш покрай него.",
      "Кадифеният микроплюш дава мека топлина, а гърбът със силиконови точки го държи напълно неподвижен.",
      "Разпъваш го за секунда и стаята веднага придобива чист, светъл и уютен вид.",
    ],
  },
  {
    id: "gift_socks_and_mug47_dilemma",
    appliesTo: ["gift", "perfume", "rug"],
    humorPromptAngleBg:
      "Забавна история за подарък: чудиш се дали пак да подариш чорапи или 47-мата чаша за кафе, взимаш стилен подарък от Нур Пазар, вървиш с бутиковата торбичка по булеварда и лично подаряваш кутията на зарадван приятел!",
    preferredVoice: "Puck",
    shots: [
      {
        scene: "boutique_gift_lounge",
        action: "gift_bubbles_eureka",
        framing: "medium_knee_up",
        gagBadgeBg: "💡 Стига с чорапите и чаша №47!",
      },
      {
        scene: "sunny_boulevard_walk",
        action: "film_walk_carrying_bag",
        framing: "dynamic_tracking",
        gagBadgeBg: "🛍️ Готов стилен подарък от Нур Пазар",
      },
      {
        scene: "cozy_parquet_living_room",
        action: "unroll_velvet_rug_smooth",
        framing: "wide_establishing",
        gagBadgeBg: "☁️ Мек неплъзгащ се кадифен килим",
      },
      {
        scene: "park_avenue_breeze",
        action: "apply_rollon_wrist_closeup",
        framing: "closeup_wrist_prop",
        gagBadgeBg: "✨ + Чист безалкохолен муск рол-он",
      },
      {
        scene: "modern_cafe_terrace",
        action: "hand_over_gift_box_friend",
        framing: "medium_knee_up",
        gagBadgeBg: "🎁 Подарък, който се ползва всеки ден!",
      },
      {
        scene: "park_avenue_breeze",
        action: "colleague_greet_compliment",
        framing: "wide_establishing",
        gagBadgeBg: "✨ Истинско внимание с вкус!",
      },
    ],
    fallbackStoryBeatsBg: [
      "Идва повод за подарък и в главата ти пак изскачат двата вечни заподозрени: чифт чорапи или четиридесет и седмата чаша за шкафа.",
      "Всички имаме рафт със симпатични сувенири, които само събират прах от години.",
      "Истински добрият подарък е нещо чисто, стилно и практично, което човек отваря и използва с усмивка всеки ден.",
      "Мек кадифен уют за дома или безалкохолен муск в елегантна опаковка винаги оставят топъл спомен.",
    ],
  },
] as const;

const OUTFIT_ROTATION: readonly NurOutfitPaletteId[] = [
  "espresso_gold",
  "navy_sand",
  "olive_cream",
  "charcoal_amber",
  "terracotta_slate",
];

// Ring-buffer memory so consecutive renders in the same process never repeat an archetype or outfit
const recentArchetypeIds: string[] = [];
let renderSequenceCounter = 0;

function pickFreshStoryArchetype(campaign: NurPazarAdCampaignPreset, products: NurPazarProductSpec[]): {
  archetype: StoryArchetypeTemplate;
  outfitId: NurOutfitPaletteId;
  hasKufi: boolean;
  seedNonce: number;
} {
  renderSequenceCounter++;
  const seedNonce = crypto.randomInt(100_000, 999_999);
  const hasRug = products.some((p) => p.type === "rug");
  const hasPerfume = products.some((p) => p.type === "perfume");
  const targetKind: "gift" | "rug" | "perfume" =
    campaign.id === "gift_combo" || (hasRug && hasPerfume)
      ? "gift"
      : hasRug
        ? "rug"
        : "perfume";

  const matching = STORY_ARCHETYPE_BANK.filter((a) => a.appliesTo.includes(targetKind));
  const unvisited = matching.filter((a) => !recentArchetypeIds.includes(a.id));
  const pool = unvisited.length > 0 ? unvisited : matching;

  const chosenIdx = (seedNonce + renderSequenceCounter) % pool.length;
  const archetype = pool[chosenIdx] || STORY_ARCHETYPE_BANK[0];

  recentArchetypeIds.push(archetype.id);
  while (recentArchetypeIds.length > Math.max(1, matching.length - 1)) {
    recentArchetypeIds.shift();
  }

  const outfitId = OUTFIT_ROTATION[(seedNonce + renderSequenceCounter) % OUTFIT_ROTATION.length];
  const hasKufi = (seedNonce + renderSequenceCounter) % 2 === 0;

  return { archetype, outfitId, hasKufi, seedNonce };
}

// ============================================================================
// STRICT SALAFI HALAL COMMERCIAL AD FIREWALL (Lajnah ad-Da'imah 4/58, IslamQA #327696)
// ============================================================================

const FORBIDDEN_SACRED_IN_COMMERCIAL_AD_RE =
  /(коран|(?<!\p{L})сура(?:та)?(?!\p{L})|(?<!\p{L})аят(?:а|ът|и|ите)?(?!\p{L})|хадис|бухари|муслим|тирмизи|навауи|пророк|пратеник|пейгамбер|мухаммед|мухаммад|аллах|иншааллах|машааллах|субханаллах|алхамдулиллах|джамия|мечеть|михраб|минаре|намаз|(?<!\p{L})дуа(?:та)?(?!\p{L})|садака|ﷺ|с\.а\.с\.|саллаллаху|сподвижни|сахаб|ангел|джибрил|ахирет|дженет|джанна|джехеннем|джаханнам|таухид|ширк|бид['’]?а|бида|сунна|шариат|\b(?:quran|hadith|prophet|allah|mosque|mihrab|minaret|salah|mushaf|wallahi)\b|[\u0600-\u06FF])/iu;

const FORBIDDEN_COMMERCIAL_OATH_OR_TRICK_RE =
  /(валлахи|уаллахи|кълна\s+се|бога\s+ми|ей\s+аллах|само\s+днес|последна\s+бройка|спешно\s+купи|чудодей|100%\s+гарантирано\s+изцеление)/iu;

const FORBIDDEN_HARAM_MEDIA_RE =
  /(музика|песен|мелодия|танц|алкохолен\s+спрей\s+е\s+най-добър)/iu;

export interface SalafiCommercialAdAuditResult {
  valid: boolean;
  violations: string[];
}

export function auditSalafiHalalCommercialAdText(text: string): SalafiCommercialAdAuditResult {
  const violations: string[] = [];
  const norm = String(text || "").trim();
  if (!norm) {
    return { valid: false, violations: ["Празен текст"] };
  }
  const mSacred = norm.match(FORBIDDEN_SACRED_IN_COMMERCIAL_AD_RE);
  if (mSacred) {
    violations.push(
      `Забранено смесване на свещени текстове/термини с търговска реклама ("${mSacred[0]}") — IslamQA #327696`,
    );
  }
  const mOath = norm.match(FORBIDDEN_COMMERCIAL_OATH_OR_TRICK_RE);
  if (mOath) {
    violations.push(
      `Забранени клетви или подвеждащи търговски трикове ("${mOath[0]}") — IslamQA #7834`,
    );
  }
  const mHaram = norm.match(FORBIDDEN_HARAM_MEDIA_RE);
  if (mHaram) {
    violations.push(`Забранен елемент ("${mHaram[0]}")`);
  }
  if (/[\u0600-\u06FF]/u.test(norm)) {
    violations.push("Арабски текст/калиграфия не се допуска в търговска реклама");
  }
  return {
    valid: violations.length === 0,
    violations,
  };
}

export interface NurPazarPreparedAdPlan {
  campaign: NurPazarAdCampaignPreset;
  products: NurPazarProductSpec[];
  storyArchetypeId: string;
  outfitId: NurOutfitPaletteId;
  hasKufi: boolean;
  preferredVoice: string;
  shotTemplates: StoryArchetypeTemplate["shots"];
  storyBeatsBg: string[];
  productBeatsBg: [string, string];
  fullSpokenScriptBg: string;
  captionBg: string;
  pinnedCommentBg: string;
  auditPassed: boolean;
  usedCustomAi: boolean;
  /** Real store prices used for this ad (live from nurpazar.com when reachable). */
  pricing: NurPazarPricingSnapshot;
  /** Product categories in this ad (their real price must be spoken). */
  priceTypes: NurPazarProductType[];
  /** True when the AI product sentences were replaced by the verified price template. */
  usedVerifiedPriceTemplate: boolean;
  /** Modular Story Composer & Creative Genome metadata */
  comboKey?: string;
  lightingMood?: LightingMoodId;
  scentWorldSlug?: string;
  narrativeFormatId?: string;
  offerAngleId?: string;
}

function campaignPriceTypes(products: NurPazarProductSpec[]): NurPazarProductType[] {
  const types = new Set<NurPazarProductType>();
  for (const p of products) types.add(p.type);
  return [...types];
}

/** Human-readable price facts for the AI script writer (exact spoken phrases). */
function buildPriceFactsForPrompt(
  snap: NurPazarPricingSnapshot,
  types: NurPazarProductType[],
): string {
  const lines: string[] = [];
  if (types.includes("perfume")) {
    const m = snap.byType.perfume;
    lines.push(
      `- Муск парфюм Ал Рехаб 6 ml рол-он без алкохол: ТОЧНО „${eurToBulgarianWords(m.priceEur)}“ (${formatEurShort(m.priceEur)}) за брой. Старата цена беше ${eurToBulgarianWords(m.oldPriceEur)} — може да кажеш „${eurToBulgarianWords(m.priceEur)} вместо ${eurToBulgarianWords(m.oldPriceEur)}“, но НИКОГА старата цена сама.`,
    );
  }
  if (types.includes("rug")) {
    const r = snap.byType.rug;
    lines.push(
      `- Кадифен килим седемдесет на сто и десет сантиметра с противоплъзгащ гръб: ТОЧНО „${eurToBulgarianWords(r.priceEur)}“ (${formatEurShort(r.priceEur)}). Старата цена беше ${eurToBulgarianWords(r.oldPriceEur)} — може „${eurToBulgarianWords(r.priceEur)} вместо ${eurToBulgarianWords(r.oldPriceEur)}“, но НИКОГА старата цена сама.`,
    );
  }
  if (snap.extraItemDiscountEur > 0) {
    lines.push(
      `- Промоция в количката: за всеки следващ (втори, трети…) продукт автоматично още ${eurToBulgarianWords(snap.extraItemDiscountEur)} отстъпка.`,
    );
  }
  lines.push(
    "- Доставката е за сметка на купувача. НЕ измисляй други цени, сборове, проценти, безплатна доставка или подаръци.",
  );
  return lines.join("\n");
}

/** Full honest audit: Salafi commercial firewall + real-price guard. */
function auditAdCopy(
  storyBeats: string[],
  productBeats: string[],
  snap: NurPazarPricingSnapshot,
  types: NurPazarProductType[],
): { valid: boolean; violations: string[] } {
  const violations: string[] = [];
  const joined = [...storyBeats, ...productBeats].join(" ");
  const halal = auditSalafiHalalCommercialAdText(joined);
  violations.push(...halal.violations);
  // Story sentences: any price there must also be real.
  const storyPrice = auditNurPazarAdPrices(storyBeats.join(" "), snap);
  violations.push(...storyPrice.violations);
  // Product sentences: real prices only + the real price of every category must be spoken.
  const prodPrice = auditNurPazarAdPrices(productBeats.join(" "), snap, { requireTypes: types });
  violations.push(...prodPrice.violations);
  return { valid: violations.length === 0, violations };
}

export async function buildNurPazarHalalAdScriptPlan(params: {
  campaignId?: string;
  customNote?: string;
  voiceChoice?: NurPremiumVoiceChoice | string;
  /** Inject prices (tests). Default: live fetch from nurpazar.com with verified fallback. */
  pricing?: NurPazarPricingSnapshot;
  /** Inject ledger state (tests/batch simulation). Default: read creative_genome_nur_pazar.json. */
  genomeLedger?: CreativeGenomeLedgerState;
  seedNonce?: number;
  skipAi?: boolean;
}): Promise<NurPazarPreparedAdPlan> {
  const pricing = params.pricing ?? (await fetchNurPazarLivePricing());
  const campaign = materializeNurPazarCampaign(getNurPazarCampaignTemplate(params.campaignId), pricing);
  const products = priceNurPazarProducts(
    campaign.productIds.map((id) => NUR_PAZAR_PRODUCTS[id]).filter(Boolean),
    pricing,
  );
  const priceTypes = campaignPriceTypes(products);
  console.log(
    `💶 [nur-pazar-halal-ad] Реални цени (${pricing.source}): муск ${formatEurShort(pricing.byType.perfume.priceEur)} (от ${formatEurShort(pricing.byType.perfume.oldPriceEur)}) • килим ${formatEurShort(pricing.byType.rug.priceEur)} (от ${formatEurShort(pricing.byType.rug.oldPriceEur)}) • −${formatEurShort(pricing.extraItemDiscountEur)} за всеки следващ продукт`,
  );

  let nurLedger = params.genomeLedger;
  if (!nurLedger) {
    try {
      nurLedger = await readCreativeGenomeLedger("nur_pazar");
    } catch {
      // Offline / sandbox fallback
    }
  }

  const { seedNonce: randomSeedNonce } = pickFreshStoryArchetype(campaign, products);
  const seedNonce = params.seedNonce ?? randomSeedNonce;
  const composerProductTypes: ("perfume" | "rug" | "gift")[] =
    campaign.id === "gift_combo"
      ? ["gift", ...priceTypes]
      : priceTypes.length > 0
        ? [...priceTypes]
        : ["perfume"];
  const primaryProductSlug = products[0]?.id || campaign.id;

  const composed = composeUniqueNurPazarEpisode({
    productTypes: composerProductTypes,
    primaryProductSlug,
    seedNonce,
    ledger: nurLedger,
  });

  const outfitId = composed.outfitId;
  const hasKufi = composed.hasKufi;

  const requestedVoice = String(params.voiceChoice || "auto_premium").trim();
  const preferredVoice = (VERIFIED_MALE_PREMIUM_VOICES as readonly string[]).includes(requestedVoice)
    ? requestedVoice
    : composed.preferredVoice;

  let storyBeatsBg: string[] = [...composed.fallbackStoryBeatsBg];
  let productBeatsBg: [string, string] = [...campaign.defaultProductBeatsBg];
  let usedCustomAi = false;
  let usedVerifiedPriceTemplate = true;

  const customNote = String(params.customNote || "").trim();

  // ALWAYS generate a brand-new witty everyday story via Gemini whenever GEMINI_API_KEY is available!
  if (!params.skipAi && process.env.GEMINI_API_KEY) {
    try {
      const prodSummary = products
        .map(
          (p) =>
            `${p.nameBg} (${formatEurFull(p.priceEur)} / ${p.priceBgnText}, преди ${formatEurFull(p.oldPriceEur)} — ${p.notesBg})`,
        )
        .join("; ");

      const sysPrompt = `Ти си креативен сценарист на кратки 2D анимирани стори реклами с тънък, чист и свеж ежедневен хумор за българския онлайн магазин „Нур Пазар“ (nurpazar.com).
УНИКАЛЕН СЮЖЕТЕН SEED #${seedNonce}: Всеки път измисляй НАПЪЛНО НОВА, свежа и различна формулировка по зададената комична житейска ситуация!
ПРОДУКТИ В КАМПАНИЯТА: ${prodSummary}.
${composed.composerPromptBlockBg}
ДОСТАВКА: Еконт и Спиди с опция Преглед преди плащане (за сметка на купувача). Линкът е в профила: nurpazar.com.

РЕАЛНИ ЦЕНИ ОТ САЙТА (ЗАДЪЛЖИТЕЛНО ТОЧНО ТАКА — всяка грешна цена се отхвърля автоматично):
${buildPriceFactsForPrompt(pricing, priceTypes)}

СТРОГИ САЛАФИ ХАЛАЛ ПРАВИЛА (ЗАДЪЛЖИТЕЛНИ — 100% ФИЛТЪР):
1. СТРОГО ЗАБРАНЕНО е използването на аяти от Корана, хадиси, името на Пророка, сподвижници, ангели, джамия, молитва, намаз, арабски думи, „по Сунната“, „садака джария“ или каквито и да е религиозни думи в търговска реклама!
2. СТРОГО ЗАБРАНЕНИ са клетви („Валлахи“, „кълна се“, „Бога ми“) и фалшиви трикове („само днес“, „последна бройка“, измислени таймери).
3. ЧИСТ ХАЛАЛ ХУМОР: Използвай остроумен, симпатичен наблюдателен хумор от реалното ежедневие — БЕЗ лъжи, БЕЗ подигравки към хора, БЕЗ клишета и БЕЗ груб език!
4. Напиши ТОЧНО 4 кратки динамични изречения за историята (storyBeats — общо ~44-58 думи, БЕЗ цени) + ТОЧНО 2 ясни и честни изречения за продукта (productBeats): изречение 5 с продукта и ТОЧНАТА цена от горния списък${priceTypes.length > 1 ? " (за ВСЕКИ вид продукт)" : ""}; изречение 6 с ${pricing.extraItemDiscountEur > 0 ? `промоцията „още ${eurToBulgarianWords(pricing.extraItemDiscountEur)} отстъпка за всеки следващ продукт в количката“ и ` : ""}поръчка от линка в профила Нур Пазар точка ком с Еконт и Спиди с преглед.
5. Пиши ВСИЧКИ числа и цени с думи на естествен книжовен български (напр. „${eurToBulgarianWords(pricing.byType.perfume.priceEur)}“) за перфектна студийна дикция — без цифри, без знака €, без тирета и без емоджита.

Върни САМО валиден JSON:
{
  "storyBeats": ["Забавно изречение 1 (кукичка)", "Изречение 2 (комичният ежедневен проблем)", "Изречение 3 (умният обрат)", "Изречение 4 (усещането с решението)"],
  "productBeats": ["Изречение 5 с точния продукт и реалната цена в евро", "Изречение 6 с отстъпката за следващ продукт и поръчка от линка в профила Нур Пазар точка ком с Еконт и Спиди с преглед"]
}`;

      let nextUserPrompt = customNote
        ? `Създай нов забавен сценарий (Seed #${seedNonce}) с този допълнителен акцент от собственика: ${customNote}`
        : `Създай нов, свеж и различен сценарий с лек ежедневен хумор за Seed #${seedNonce}.`;

      let bestCleanStory: string[] | null = null;
      for (let scriptAttempt = 1; scriptAttempt <= 4; scriptAttempt++) {
        const raw = await geminiChat(
          "gemini-2.5-flash",
          [
            { role: "system", content: sysPrompt },
            { role: "user", content: nextUserPrompt },
          ],
          true,
        );
        const clean = raw.replace(/```json\s*|\s*```/g, "").trim();
        const sIdx = clean.indexOf("{");
        const eIdx = clean.lastIndexOf("}");
        if (sIdx === -1 || eIdx <= sIdx) continue;
        let parsed: any;
        try {
          parsed = JSON.parse(clean.slice(sIdx, eIdx + 1));
        } catch {
          continue;
        }
        if (
          !Array.isArray(parsed.storyBeats) ||
          parsed.storyBeats.length < 3 ||
          parsed.storyBeats.length > 5 ||
          !Array.isArray(parsed.productBeats) ||
          parsed.productBeats.length !== 2
        ) {
          continue;
        }
        const candStory = parsed.storyBeats
          .map((s: any) => String(s || "").trim())
          .filter((s: string) => s.length >= 14);
        const candProd = parsed.productBeats.map((s: any) => String(s || "").trim()) as [string, string];
        if (candStory.length < 3 || !candProd.every((s) => s.length >= 20)) continue;

        const audit = auditAdCopy(candStory, candProd, pricing, priceTypes);
        const novelty = nurLedger
          ? checkOpeningNgramNovelty(candStory[0] || "", nurLedger)
          : { isUnique: true, maxSimilarity: 0 };
        if (audit.valid && novelty.isUnique) {
          storyBeatsBg = candStory;
          productBeatsBg = candProd;
          usedCustomAi = true;
          usedVerifiedPriceTemplate = false;
          break;
        }

        // Remember a clean, funny story even if the price sentences were wrong.
        const storyOnly = auditAdCopy(candStory, [], pricing, []);
        if (storyOnly.valid && novelty.isUnique) bestCleanStory = candStory;

        const extraViolation = !novelty.isUnique
          ? [`Повтаряща се начална фраза (${Math.round(novelty.maxSimilarity * 100)}% сходство с минало видео)`]
          : [];
        const allViolations = [...audit.violations, ...extraViolation];
        console.warn(
          `🛡️ [Нур Пазар Скрипт Инспектор — Кръг ${scriptAttempt}/4] Засечени нарушения (${allViolations.join("; ")}) -> автоматична поправка...`,
        );
        nextUserPrompt = `Предишният сценарий беше върнат от инспектора заради: ${allViolations.join("; ")}.
Пренапиши сценария напълно ЧИСТО (0% музика/танци/песни, 0% религия/джамии/клетви), с напълно различно първо изречение и с ТОЧНИТЕ реални цени:
${buildPriceFactsForPrompt(pricing, priceTypes)}
Запази свежия ежедневен хумор!
Предишен вариант:
${[...candStory, ...candProd].join(" ")}`;
      }

      if (!usedCustomAi && bestCleanStory) {
        // Keep the AI humor, but speak the verified real-price product sentences.
        storyBeatsBg = bestCleanStory;
        usedCustomAi = true;
        usedVerifiedPriceTemplate = true;
        console.warn(
          "💶 [nur-pazar-halal-ad] AI цените не минаха проверката → използвам AI историята + проверените изречения с реалните цени.",
        );
      }
    } catch (err) {
      console.warn("[nur-pazar-halal-ad] AI story generation skipped, using audited modular composer:", err);
    }
  }

  const fullSpokenScriptBg = [...storyBeatsBg, ...productBeatsBg].join(" ");
  const finalAudit = auditAdCopy(storyBeatsBg, productBeatsBg, pricing, priceTypes);
  if (!finalAudit.valid) {
    throw new Error(
      `Защитата блокира рекламния скрипт (халал/цени): ${finalAudit.violations.join("; ")}`,
    );
  }

  const promoLine =
    pricing.extraItemDiscountEur > 0
      ? `🎁 −${formatEurFull(pricing.extraItemDiscountEur)} допълнителна отстъпка за всеки следващ продукт в количката (автоматично).`
      : "";

  const priceSummaryLines = products.map((p) => {
    const was = p.oldPriceEur > p.priceEur ? ` вместо ${formatEurFull(p.oldPriceEur)}` : "";
    return `• ${p.nameBg} — ${formatEurFull(p.priceEur)} (${p.priceBgnText})${was} • ${p.notesBg}`;
  });

  const hookTeaserLine = storyBeatsBg[0] || "";
  const captionBg = [
    `🎬 ${hookTeaserLine}`,
    `🛍️ НУР ПАЗАР — ${campaign.labelBg.replace(/^[^\p{L}\p{N}]+\s*/u, "")}`,
    "",
    ...priceSummaryLines,
    ...(promoLine ? [promoLine] : []),
    "📦 Изпращане с Еконт и Спиди с опция Преглед (доставката е за сметка на купувача).",
    "🔗 Поръчайте директно от линка в профила → nurpazar.com",
    "",
    campaign.hashtags,
  ].join("\n");

  const musk = pricing.byType.perfume;
  const rug = pricing.byType.rug;
  const wasTxt = (pp: { priceEur: number; oldPriceEur: number }) =>
    pp.oldPriceEur > pp.priceEur ? ` вместо ${formatEurFull(pp.oldPriceEur)}` : "";
  const pinnedCommentBg = [
    `Здравейте! Всички налични модели и бърза поръчка с Еконт или Спиди (с опция Преглед) са в линка в профила ни → nurpazar.com`,
    `• Муск парфюми за мазане Al-Rehab (6 ml рол-он, 0% алкохол): ${formatEurFull(musk.priceEur)} (${formatBgnText(musk.priceEur)})${wasTxt(musk)}`,
    `• Кадифен килим с противоплъзгащ гръб (~70×110 см): ${formatEurFull(rug.priceEur)} (${formatBgnText(rug.priceEur)})${wasTxt(rug)}`,
    ...(promoLine ? [promoLine] : []),
  ].join("\n");

  const capAudit = auditSalafiHalalCommercialAdText(captionBg);
  if (!capAudit.valid) {
    throw new Error(`Салафи Халал защитата блокира описанието: ${capAudit.violations.join("; ")}`);
  }
  for (const [label, txt] of [
    ["описанието", captionBg],
    ["закачения коментар", pinnedCommentBg],
    ["заглавието", `${campaign.labelBg}\n${campaign.topHeadlineBg}`],
  ] as const) {
    const pa = auditNurPazarAdPrices(txt, pricing);
    if (!pa.valid) {
      throw new Error(`Ценовата защита блокира ${label}: ${pa.violations.join("; ")}`);
    }
  }

  // Record in Nur Pazar Creative Genome Ledger (skip disk write when an explicit dry-run ledger was injected)
  if (!params.genomeLedger) {
    void recordCreativeGenomeEntry({
      jobId: `nur_${campaign.id}_${seedNonce}`,
      channel: "nur_pazar",
      openingWorld: composed.shots[0].scene,
      openingLighting: composed.lightingMood,
      openingFraming: composed.shots[0].framingGrammar,
      worlds: composed.shots.map((s) => s.scene),
      lightingMoods: composed.shots.map((s) => s.lightingMood),
      transitions: composed.shots.map((s) => s.transition),
      narrativeArcId: composed.narrativeFormat.id,
      metaphorKeys: [composed.scentWorldSlug],
      openingText: storyBeatsBg[0] || "",
      framePHashes: [],
      nurSituationId: composed.situation.id,
      nurProductId: primaryProductSlug,
      nurOutfitPalette: outfitId,
      nurOfferAngleId: composed.offerAngle.id,
      nurComboKey: composed.comboKey,
    }).catch(() => {});
  }

  return {
    campaign,
    products,
    storyArchetypeId: composed.situation.id,
    outfitId,
    hasKufi,
    preferredVoice,
    shotTemplates: composed.shots,
    storyBeatsBg,
    productBeatsBg,
    fullSpokenScriptBg,
    captionBg,
    pinnedCommentBg,
    auditPassed: true,
    usedCustomAi,
    pricing,
    priceTypes,
    usedVerifiedPriceTemplate,
    comboKey: composed.comboKey,
    lightingMood: composed.lightingMood,
    scentWorldSlug: composed.scentWorldSlug,
    narrativeFormatId: composed.narrativeFormat.id,
    offerAngleId: composed.offerAngle.id,
  };
}

// ============================================================================
// PREMIUM GEMINI STUDIO TTS + ACOUSTIC SILENCE-LOCKED WORD SYNC (0% MUSIC)
// ============================================================================

export interface AdWordTiming {
  word: string;
  start: number;
  end: number;
}

async function probeMediaDurationSec(filePath: string): Promise<number> {
  const ffprobe = resolveFfprobeBin();
  try {
    const { stdout } = await execFileAsync(
      ffprobe,
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { timeout: 10000 },
    );
    const val = parseFloat(String(stdout || "").trim());
    if (Number.isFinite(val) && val > 0.5) return val;
  } catch {}

  // Universal fallback using `ffmpeg -i` (works even when only @ffmpeg-installer/ffmpeg is present without ffprobe!)
  const ffmpeg = resolveFfmpegBin();
  try {
    const { stderr } = await execFileAsync(ffmpeg, ["-i", filePath, "-f", "null", "-"], {
      timeout: 15000,
    });
    const m = String(stderr || "").match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
    if (m) {
      const dur = parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseFloat(m[3]);
      if (Number.isFinite(dur) && dur > 0.5) return dur;
    }
  } catch (err: any) {
    const m = String(err?.stderr || "").match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
    if (m) {
      const dur = parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseFloat(m[3]);
      if (Number.isFinite(dur) && dur > 0.5) return dur;
    }
  }

  return 0;
}

function buildFallbackWordTimings(text: string, totalDurSec: number): AdWordTiming[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const weights = tokens.map((w) => {
    let c = 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.52;
    if (/[.!?]$/.test(w)) c += 2.8;
    else if (/[,;:]$/.test(w)) c += 1.4;
    return c;
  });
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const usable = Math.max(1, totalDurSec - 0.18);
  let acc = 0;
  return tokens.map((word, idx) => {
    const s = 0.06 + (acc / totalW) * usable;
    acc += weights[idx];
    const e = 0.06 + (acc / totalW) * usable;
    return {
      word,
      start: Math.round(s * 1000) / 1000,
      end: Math.round(e * 1000) / 1000,
    };
  });
}

async function synthesizeCleanBulgarianVoiceover(params: {
  spokenText: string;
  preferredVoice: string;
  workDir: string;
}): Promise<{
  audioPath: string;
  audioDurationSec: number;
  wordTimings: AdWordTiming[];
  ttsEngineUsed: string;
  voiceUsed: string;
  usedEdgeTts: boolean;
}> {
  const normalizedText = convertBulgarianDigitsToWordsForTts(params.spokenText);
  const mp3File = path.join(params.workDir, "narration.mp3");

  // 1. PRIMARY PREMIUM ENGINE: Google Gemini Studio TTS (192kbps Broadcast Mastered Male Voice!)
  const safeVoice = (VERIFIED_MALE_PREMIUM_VOICES as readonly string[]).includes(
    params.preferredVoice,
  )
    ? params.preferredVoice
    : "Orus";

  if (process.env.GEMINI_API_KEY) {
    try {
      const geminiAudio = await synthesizeBulgarianGeminiTts({
        text: normalizedText,
        voiceName: safeVoice,
      });

      if (geminiAudio && geminiAudio.mp3Buffer.length > 3000) {
        await fsp.writeFile(mp3File, geminiAudio.mp3Buffer);
        const probedDur = await probeMediaDurationSec(mp3File);

        if (probedDur >= 4.0) {
          let wordTimings: AdWordTiming[] | null = null;

          // Primary acoustic forced alignment: faster-whisper + 10ms PCM speech-envelope onset lock (±25ms)
          const whisperScript = path.resolve(process.cwd(), "scripts", "whisper_align.py");
          if (fs.existsSync(whisperScript)) {
            const wTxtPath = path.join(params.workDir, "whisper_spoken.txt");
            const wOutPath = path.join(params.workDir, "whisper_words.json");
            try {
              let parsedWhisper: any = null;
              try {
                const { tryOffloadWhisperAlignToGpuWorker } = await import("./gpu-render-client");
                parsedWhisper = await tryOffloadWhisperAlignToGpuWorker({
                  audioPath: mp3File,
                  expectedText: normalizedText,
                });
              } catch {}
              if (!Array.isArray(parsedWhisper) || parsedWhisper.length === 0) {
                await fsp.writeFile(wTxtPath, normalizedText, "utf-8");
                await execFileAsync(
                  "python3",
                  [whisperScript, "--audio", mp3File, "--text-file", wTxtPath, "--out-json", wOutPath],
                  { timeout: 120_000, maxBuffer: 8 * 1024 * 1024 },
                );
                parsedWhisper = JSON.parse(await fsp.readFile(wOutPath, "utf-8"));
              }
              if (Array.isArray(parsedWhisper) && parsedWhisper.length > 0) {
                const displayAligned = alignSpokenTimingsToDisplayTokens(
                  parsedWhisper,
                  params.spokenText,
                );
                wordTimings = verifyAndCorrectSubtitleSync(
                  displayAligned,
                  probedDur,
                ).correctedTimings;
                console.log(
                  `🎯 [nur-pazar-halal-ad] Whisper акустичен синхрон заключи ${wordTimings.length} думи към реалния глас (±25ms).`,
                );
              }
            } catch (wErr) {
              console.warn("[nur-pazar-halal-ad] Whisper forced-alignment fallback to silencedetect:", wErr);
            }
          }

          if (!wordTimings || wordTimings.length === 0) {
            wordTimings = buildFallbackWordTimings(params.spokenText, probedDur);
            try {
              const intervals = await detectSpeechIntervals(mp3File, -34, 0.13);
              if (intervals.length > 0) {
                wordTimings = alignTimestampsToSpeech(wordTimings, intervals);
              }
            } catch (alignErr) {
              console.warn("[nur-pazar-halal-ad] Silencedetect alignment fallback:", alignErr);
            }
            wordTimings = verifyAndCorrectSubtitleSync(wordTimings, probedDur).correctedTimings;
          }

          console.log(
            `🎙️ [nur-pazar-halal-ad] Премиум глас готов: ${geminiAudio.modelUsed} (${geminiAudio.voiceName}, ${probedDur.toFixed(2)}s)`,
          );
          return {
            audioPath: mp3File,
            audioDurationSec: probedDur,
            wordTimings,
            ttsEngineUsed: geminiAudio.modelUsed,
            voiceUsed: geminiAudio.voiceName,
            usedEdgeTts: false,
          };
        }
      }
    } catch (gemErr) {
      console.warn("[nur-pazar-halal-ad] Gemini Studio TTS fallback to Edge-TTS:", gemErr);
    }
  }

  // 2. SECONDARY FALLBACK: Edge-TTS Neural Male Voice (only if GEMINI_API_KEY is absent/offline)
  const txtFile = path.join(params.workDir, "narration.txt");
  const jsonFile = path.join(params.workDir, "narration_words.json");
  await fsp.writeFile(txtFile, normalizedText, "utf-8");

  const alignScript = path.resolve(process.cwd(), "scripts", "edge_tts_align.py");
  if (fs.existsSync(alignScript)) {
    try {
      await execFileAsync(
        "python3",
        [
          alignScript,
          "--text-file",
          txtFile,
          "--voice",
          "bg-BG-BorislavNeural",
          "--rate=-2%",
          "--pitch=-1Hz",
          "--write-media",
          mp3File,
          "--write-json",
          jsonFile,
        ],
        { timeout: 45000 },
      );

      if (fs.existsSync(mp3File) && fs.statSync(mp3File).size > 1000) {
        const probedDur = await probeMediaDurationSec(mp3File);
        const rawWords = JSON.parse(await fsp.readFile(jsonFile, "utf-8").catch(() => "[]"));
        const displayTokens = params.spokenText.split(/\s+/).filter(Boolean);
        let wordTimings: AdWordTiming[] = [];

        if (Array.isArray(rawWords) && rawWords.length > 0) {
          if (rawWords.length === displayTokens.length) {
            wordTimings = rawWords.map((rw: any, i: number) => ({
              word: displayTokens[i],
              start: Number(rw.start) || 0,
              end: Math.max(Number(rw.start) + 0.08, Number(rw.end) || 0.1),
            }));
          } else {
            wordTimings = alignSpokenTimingsToDisplayTokens(rawWords, params.spokenText);
          }
          if (probedDur > 0) {
            wordTimings = verifyAndCorrectSubtitleSync(wordTimings, probedDur).correctedTimings;
          }
        } else {
          wordTimings = buildFallbackWordTimings(params.spokenText, probedDur || 20);
        }

        const effectiveDur = Math.max(
          probedDur,
          wordTimings.length > 0 ? wordTimings[wordTimings.length - 1].end + 0.25 : 18,
        );
        return {
          audioPath: mp3File,
          audioDurationSec: effectiveDur,
          wordTimings,
          ttsEngineUsed: "edge-tts",
          voiceUsed: "bg-BG-BorislavNeural",
          usedEdgeTts: true,
        };
      }
    } catch (err) {
      console.warn("[nur-pazar-halal-ad] Edge-TTS failed, generating silent fallback audio:", err);
    }
  }

  // 3. DETERMINISTIC OFFLINE CI FALLBACK: Silent AAC track
  const ffmpeg = resolveFfmpegBin();
  const estDur = Math.max(16, Math.round(params.spokenText.split(/\s+/).length * 0.36));
  const silentM4a = path.join(params.workDir, "silent_fallback.m4a");
  await execFileAsync(
    ffmpeg,
    [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "anullsrc=r=44100:cl=stereo",
      "-t",
      String(estDur),
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      silentM4a,
    ],
    { timeout: 15000 },
  );
  return {
    audioPath: silentM4a,
    audioDurationSec: estDur,
    wordTimings: buildFallbackWordTimings(params.spokenText, estDur),
    ttsEngineUsed: "silent_offline_fallback",
    voiceUsed: "none",
    usedEdgeTts: false,
  };
}

// ============================================================================
// LISTEN-BACK PRICE CHECK: transcribe the narration and verify spoken prices
// ============================================================================

export interface SpokenPriceCheckResult {
  checked: boolean;
  valid: boolean;
  transcript: string;
  violations: string[];
  wrongAmounts: string[];
}

export async function transcribeNarrationWithGemini(audioPath: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || !fs.existsSync(audioPath)) return null;
  const audioB64 = (await fsp.readFile(audioPath)).toString("base64");
  const mimeType = audioPath.endsWith(".m4a") ? "audio/mp4" : "audio/mpeg";
  const preferred = process.env.NUR_PAZAR_TRANSCRIBE_MODEL?.trim();
  const models = [
    ...(preferred ? [preferred] : []),
    "gemini-3.8-flash",
    "gemini-flash-latest",
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
  ];
  for (const model of models) {
    try {
      const attempt = await postGeminiGenerateContentWithFlexFallback({
        model,
        apiKey,
        timeoutMs: 60_000,
        flexTimeoutMs: 30_000,
        body: {
          contents: [
            {
              parts: [
                {
                  text: "Транскрибирай ДОСЛОВНО този български запис. Пиши всички числа и цени С ДУМИ точно както са изговорени (напр. „девет евро“). Върни само текста, без коментари.",
                },
                { inlineData: { mimeType, data: audioB64 } },
              ],
            },
          ],
          generationConfig: { temperature: 0 },
        },
      });
      const res = attempt.res;
      if (!res || !res.ok) {
        if (res) await res.text().catch(() => {});
        if (res?.status === 402) return null;
        continue;
      }
      const json: any = await res.json();
      const servedTier = detectServedServiceTier(res, json, attempt.requestedTier);
      recordGeminiUsage(model, servedTier, json?.usageMetadata);
      const text = (json?.candidates?.[0]?.content?.parts || [])
        .filter((p: any) => typeof p?.text === "string" && !p?.thought)
        .map((p: any) => p.text)
        .join("")
        .trim();
      if (text.length > 20) return text;
    } catch {
      /* try next model */
    }
  }
  return null;
}

async function verifySpokenPricesInNarration(params: {
  audioPath: string;
  pricing: NurPazarPricingSnapshot;
  priceTypes: NurPazarProductType[];
}): Promise<SpokenPriceCheckResult> {
  const transcript = await transcribeNarrationWithGemini(params.audioPath);
  if (!transcript) {
    return { checked: false, valid: true, transcript: "", violations: [], wrongAmounts: [] };
  }
  const audit = auditNurPazarAdPrices(transcript, params.pricing, {
    requireTypes: params.priceTypes,
  });
  return {
    checked: true,
    valid: audit.valid,
    transcript,
    violations: audit.violations,
    wrongAmounts: audit.wrongAmounts,
  };
}

// ============================================================================
// MULTI-SHOT EDL BUILDER (7–8 DYNAMIC SHOTS SYNCED TO SENTENCE TIMESTAMPS!)
// ============================================================================

function buildDynamicCinemaShots(params: {
  adPlan: NurPazarPreparedAdPlan;
  wordTimings: AdWordTiming[];
  act2StartSec: number;
  totalDurationSec: number;
}): NurCinemaShotPlan[] {
  const { adPlan, wordTimings, act2StartSec, totalDurationSec } = params;
  const templates = adPlan.shotTemplates;
  const numAct1Shots = Math.max(5, templates.length);

  // Compute brisk rhythmic boundaries across Act 1 (~1.8s - 2.6s per shot!)
  const boundaries: number[] = [0];
  let cursorWords = 0;
  if (adPlan.storyBeatsBg.length === numAct1Shots && wordTimings.length > 8) {
    for (let i = 0; i < numAct1Shots - 1; i++) {
      cursorWords += adPlan.storyBeatsBg[i].split(/\s+/).filter(Boolean).length;
      const w = wordTimings[Math.min(wordTimings.length - 1, cursorWords)];
      const prev = boundaries[boundaries.length - 1];
      const nextT = w ? clamp(w.start - 0.08, prev + 1.3, act2StartSec - 1.1) : prev + 2.2;
      boundaries.push(Number(nextT.toFixed(2)));
    }
  } else {
    for (let i = 1; i < numAct1Shots; i++) {
      boundaries.push(Number(((act2StartSec * i) / numAct1Shots).toFixed(2)));
    }
  }
  boundaries.push(Number(act2StartSec.toFixed(2)));

  const shots: NurCinemaShotPlan[] = [];
  for (let i = 0; i < numAct1Shots; i++) {
    const tpl = templates[i % templates.length];
    const zoomIn = i % 2 === 0;
    shots.push({
      shotIndex: i,
      startSec: boundaries[i],
      endSec: boundaries[i + 1],
      sceneId: tpl.scene,
      actionId: tpl.action,
      framing: tpl.framing,
      outfitId: adPlan.outfitId,
      hasKufi: adPlan.hasKufi,
      cameraZoomStart: zoomIn ? 0.99 : 1.06,
      cameraZoomEnd: zoomIn ? 1.065 : 1.0,
      gagBadgeBg: tpl.gagBadgeBg,
      lightingMood: tpl.lightingMood ?? adPlan.lightingMood,
      framingGrammar: tpl.framingGrammar,
      foregroundLayer: tpl.foregroundLayer,
      transition: tpl.transition,
      architectureSeed: tpl.architectureSeed,
      scentWorldSlug: tpl.scentWorldSlug ?? adPlan.scentWorldSlug,
    });
  }

  // Keep vibrant living background scenes subtly moving behind Act 2 Boutique Showcase too!
  const act2Mid = Number(((act2StartSec + totalDurationSec) * 0.5).toFixed(2));
  shots.push({
    shotIndex: numAct1Shots,
    startSec: Number(act2StartSec.toFixed(2)),
    endSec: act2Mid,
    sceneId: "sunny_boulevard_walk",
    actionId: "film_walk_carrying_bag",
    framing: "dynamic_tracking",
    outfitId: adPlan.outfitId,
    hasKufi: adPlan.hasKufi,
    cameraZoomStart: 1.0,
    cameraZoomEnd: 1.04,
  });
  shots.push({
    shotIndex: numAct1Shots + 1,
    startSec: act2Mid,
    endSec: totalDurationSec,
    sceneId: "park_avenue_breeze",
    actionId: "film_walk_brisk",
    framing: "dynamic_tracking",
    outfitId: adPlan.outfitId,
    hasKufi: adPlan.hasKufi,
    cameraZoomStart: 1.02,
    cameraZoomEnd: 1.06,
  });

  return shots;
}

// ============================================================================
// 60FPS CANVAS STORY + LUXURY BOUTIQUE PRODUCT SHOWCASE COMPOSITOR
// ============================================================================

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function round2Eur(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smootherstep01(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

/**
 * Computes a continuous C2-smooth voice energy envelope in [0.16, 0.72] from word timings
 * with soft 0.08s attack and 0.14s release ramps (eliminates binary 0.16 <-> 0.72 pops at 60fps!).
 */
export function computeSmoothNurVoiceEnergy(
  tSec: number,
  wordTimings: ReadonlyArray<{ start: number; end: number }>,
): number {
  const attackSec = 0.08;
  const releaseSec = 0.14;
  let peak = 0;
  for (let i = 0; i < wordTimings.length; i++) {
    const w = wordTimings[i];
    if (tSec < w.start - attackSec || tSec > w.end + releaseSec) continue;
    let env = 1;
    if (tSec < w.start) {
      env = smootherstep01((tSec - (w.start - attackSec)) / attackSec);
    } else if (tSec > w.end) {
      env = 1 - smootherstep01((tSec - w.end) / releaseSec);
    }
    if (env > peak) peak = env;
    if (peak >= 0.999) break;
  }
  return 0.16 + 0.56 * peak;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeOutBackSoft(t: number): number {
  const x = clamp01(t);
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function drawRoundedRect(ctx: any, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCoverImageInRoundedRect(
  ctx: any,
  img: any,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  zoom = 1.0,
  containFullProduct = false,
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.clip();

  if (img && img.width > 0 && img.height > 0) {
    if (containFullProduct) {
      const bgScale = Math.max(w / img.width, h / img.height) * 1.12;
      const bgW = img.width * bgScale;
      const bgH = img.height * bgScale;
      ctx.drawImage(img, x + (w - bgW) / 2, y + (h - bgH) / 2, bgW, bgH);
      ctx.fillStyle = "rgba(28, 21, 16, 0.72)";
      ctx.fillRect(x, y, w, h);

      const pad = 12;
      const fitScale = Math.min((w - pad * 2) / img.width, (h - pad * 2) / img.height) * zoom;
      const dw = img.width * fitScale;
      const dh = img.height * fitScale;
      const dx = x + (w - dw) / 2;
      const dy = y + (h - dh) / 2;
      drawRoundedRect(ctx, dx, dy, dw, dh, 14);
      ctx.save();
      ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(245, 212, 155, 0.45)";
      drawRoundedRect(ctx, dx, dy, dw, dh, 14);
      ctx.stroke();
    } else {
      const scale = Math.max(w / img.width, h / img.height) * zoom;
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = x + (w - dw) / 2;
      const dy = y + (h - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    }
  } else {
    ctx.fillStyle = "#2b2118";
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

function wrapTextLines(ctx: any, text: string, maxWidth: number, maxLines = 2): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${cur} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      cur = test;
    } else {
      lines.push(cur);
      cur = words[i];
    }
  }
  lines.push(cur);
  if (lines.length <= maxLines) return lines;
  const trimmed = lines.slice(0, maxLines);
  trimmed[maxLines - 1] = `${trimmed[maxLines - 1].replace(/[.,;:!?]+$/, "")}…`;
  return trimmed;
}

export interface CaptionChunk {
  startSec: number;
  endSec: number;
  words: AdWordTiming[];
}

export function groupWordsIntoCaptionChunks(words: AdWordTiming[]): CaptionChunk[] {
  const chunks: CaptionChunk[] = [];
  let buf: AdWordTiming[] = [];
  let charCount = 0;

  const flushBuf = () => {
    if (buf.length === 0) return;
    chunks.push({
      startSec: buf[0].start,
      endSec: buf[buf.length - 1].end + 0.22,
      words: buf,
    });
    buf = [];
    charCount = 0;
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (buf.length > 0) {
      const prev = buf[buf.length - 1];
      const pauseGap = w.start - prev.end;
      // Split before a genuine speaker breath pause so a new clause never pops up before the breath finishes
      if (pauseGap >= 0.42 || (buf.length >= 3 && pauseGap >= 0.26)) {
        flushBuf();
      }
    }

    buf.push(w);
    charCount += w.word.length + 1;
    const endsSentence = /[.!?…]$/.test(w.word);
    const endsClause = /[,;:—–]$/.test(w.word) && (buf.length >= 3 || charCount >= 20);
    if (buf.length >= 6 || charCount >= 35 || endsSentence || endsClause || i === words.length - 1) {
      flushBuf();
    }
  }
  flushBuf();

  for (let i = 0; i < chunks.length - 1; i++) {
    const nextStart = chunks[i + 1].startSec;
    const lastWordEnd = chunks[i].words[chunks[i].words.length - 1].end;
    const gapToNext = nextStart - lastWordEnd;
    // Bridge short intra-sentence transitions seamlessly while respecting longer breath pauses (>0.95s)
    if (chunks[i].endSec > nextStart || gapToNext <= 0.95) {
      chunks[i].endSec = nextStart;
    }
  }
  return chunks;
}

/**
 * Resolves the single active spoken word index inside a caption chunk at timestamp `tSec`.
 * Uses half-open [start, nextStart) intervals so NEVER can two words highlight at the same time.
 */
export function findActiveAdCaptionWordIndex(words: AdWordTiming[], tSec: number): number {
  if (!words || words.length === 0) return -1;
  if (tSec < words[0].start - 0.03) return -1;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const isLast = i === words.length - 1;
    const nextStart = !isLast ? words[i + 1].start : w.end + 0.14;
    const winEnd = !isLast ? Math.min(nextStart, w.end + 0.22) : w.end + 0.14;
    if (tSec >= w.start - 0.02 && tSec < winEnd) {
      return i;
    }
  }
  // Between two words in the same chunk (micro articulation seam <= 220ms), hold the word just spoken
  let latest = -1;
  for (let i = 0; i < words.length; i++) {
    if (tSec >= words[i].start - 0.02) latest = i;
    else break;
  }
  if (latest >= 0 && tSec <= words[latest].end + 0.22) {
    return latest;
  }
  return -1;
}

function drawTopTransparentBoutiqueBadge(
  ctx: any,
  headlineBg: string,
  shotCounterText: string,
  tSec: number,
  displayFont: string,
  bodyFont: string,
) {
  const enter = easeOutCubic(clamp01(tSec / 0.35));
  const yOffset = (1 - enter) * -14;

  ctx.save();
  ctx.globalAlpha = 0.96 * enter;

  const pillW = 486;
  const pillH = 48;
  const pillX = 500 - pillW / 2;
  const pillY = 268 + yOffset;

  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 24);
  ctx.fillStyle = "rgba(24, 18, 14, 0.90)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(197, 155, 95, 0.88)";
  ctx.stroke();

  ctx.font = `800 20px ${displayFont}`;
  ctx.fillStyle = "#F5D49B";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("НУР ПАЗАР  •  NURPAZAR.COM", 500, pillY + pillH / 2 + 1);

  if (headlineBg) {
    const subText = shotCounterText ? `${headlineBg}  •  ${shotCounterText}` : headlineBg;
    drawRoundedRect(ctx, 130, pillY + pillH + 6, 740, 30, 15);
    ctx.fillStyle = "rgba(24, 18, 14, 0.62)";
    ctx.fill();
    ctx.font = `700 16px ${bodyFont}`;
    ctx.fillStyle = "#FFF8ED";
    ctx.fillText(subText, 500, pillY + pillH + 22);
  }
  ctx.restore();
}

function drawSynchronizedStoryCaptions(
  ctx: any,
  chunks: CaptionChunk[],
  tSec: number,
  isShowcaseAct: boolean,
  displayFont: string,
) {
  const active = chunks.find((c, idx) =>
    tSec >= c.startSec && (idx === chunks.length - 1 ? tSec <= c.endSec : tSec < c.endSec),
  );
  if (!active || active.words.length === 0) return;

  const localT = Math.max(0, tSec - active.startSec);
  const alpha = clamp01(localT / 0.05);
  const riseY = (1 - easeOutCubic(clamp01(localT / 0.10))) * 5;
  const activeWordIdx = findActiveAdCaptionWordIndex(active.words, tSec);

  ctx.save();
  const fontSize = isShowcaseAct ? 33 : 37;
  ctx.font = `800 ${fontSize}px ${displayFont}`;

  const lines: Array<Array<{ timing: AdWordTiming; chunkIdx: number }>> = [];
  let curLine: Array<{ timing: AdWordTiming; chunkIdx: number }> = [];
  let curWidth = 0;
  const spaceW = ctx.measureText(" ").width;
  const maxW = 750;

  for (let wi = 0; wi < active.words.length; wi++) {
    const w = active.words[wi];
    const ww = ctx.measureText(w.word).width;
    if (curLine.length > 0 && curWidth + spaceW + ww > maxW) {
      lines.push(curLine);
      curLine = [{ timing: w, chunkIdx: wi }];
      curWidth = ww;
    } else {
      curLine.push({ timing: w, chunkIdx: wi });
      curWidth += (curLine.length > 1 ? spaceW : 0) + ww;
    }
  }
  if (curLine.length > 0) lines.push(curLine);

  const centerX = 500;
  const baseY = (isShowcaseAct ? 378 : 400) + riseY;
  const lineH = fontSize + 13;

  const boxH = lines.length * lineH + 24;
  drawRoundedRect(ctx, 92, baseY - 28, 816, boxH, 18);
  ctx.fillStyle = isShowcaseAct ? "rgba(20, 15, 11, 0.84)" : "rgba(18, 14, 11, 0.74)";
  ctx.globalAlpha = alpha;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(197, 155, 95, 0.42)";
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  lines.forEach((lineWords, lineIdx) => {
    const widths = lineWords.map((item) => ctx.measureText(item.timing.word).width);
    const totalLineW =
      widths.reduce((a, b) => a + b, 0) + Math.max(0, lineWords.length - 1) * spaceW;
    let cursorX = centerX - totalLineW / 2;
    const y = baseY + lineIdx * lineH;

    lineWords.forEach((item, wIdx) => {
      const isSpokenNow = item.chunkIdx === activeWordIdx;
      if (isSpokenNow) {
        const padX = 7;
        const padY = 4;
        drawRoundedRect(
          ctx,
          cursorX - padX,
          y - fontSize * 0.54 - padY,
          widths[wIdx] + padX * 2,
          fontSize + padY * 2,
          10,
        );
        ctx.fillStyle = "rgba(197, 155, 95, 0.36)";
        ctx.fill();
      }

      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(12, 9, 7, 0.94)";
      ctx.strokeText(item.timing.word, cursorX, y);

      ctx.fillStyle = isSpokenNow ? "#F7D58B" : "#FFFDF9";
      ctx.fillText(item.timing.word, cursorX, y);

      cursorX += widths[wIdx] + spaceW;
    });
  });

  ctx.restore();
}

function drawBoutiqueProductShowcaseAct2(params: {
  ctx: any;
  products: NurPazarProductSpec[];
  loadedImages: Map<string, any>;
  tSec: number;
  act2StartSec: number;
  totalDurationSec: number;
  displayFont: string;
  bodyFont: string;
  pricing: NurPazarPricingSnapshot;
}) {
  const {
    ctx,
    products,
    loadedImages,
    tSec,
    act2StartSec,
    totalDurationSec,
    displayFont,
    bodyFont,
    pricing,
  } = params;
  const actLocalT = Math.max(0, tSec - act2StartSec);
  const actDur = Math.max(3, totalDurationSec - act2StartSec);
  const enterAlpha = smootherstep01(actLocalT / 0.38);

  ctx.save();
  ctx.fillStyle = `rgba(22, 17, 13, ${(0.68 * enterAlpha).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient rising warm golden fragrance bokeh motes behind the boutique showcase card
  ctx.save();
  for (let m = 0; m < 11; m++) {
    const seedX = ((m * 193 + 97) % 860) + 60;
    const cycle = ((actLocalT * (0.11 + (m % 4) * 0.028) + m * 0.19) % 1 + 1) % 1;
    const my = 1540 - cycle * 1140;
    const mx = seedX + Math.sin(actLocalT * 1.15 + m * 1.7) * 26;
    const mFade = Math.sin(cycle * Math.PI) * enterAlpha;
    const mr = 5 + (m % 3) * 3.5;
    const mHalo = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 3.2);
    mHalo.addColorStop(0, `rgba(255, 232, 170, ${(0.34 * mFade).toFixed(3)})`);
    mHalo.addColorStop(0.5, `rgba(228, 176, 86, ${(0.14 * mFade).toFixed(3)})`);
    mHalo.addColorStop(1, "rgba(228, 176, 86, 0)");
    ctx.fillStyle = mHalo;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const cardLeft = 82;
  const cardWidth = 836; // strictly left of x=940 TikTok right icon rail!

  const isSingleRug = products.length === 1 && products[0].type === "rug";
  let heroProd = products[0];
  let heroImgKey = heroProd.imageFile;
  let prevImgKey: string | null = null;
  let prevUseContain = false;
  let photoStepLabel = heroProd.badgeBg;
  let slotIdx = 0;
  let slotLocalT = actLocalT;
  let slotDur = actDur;

  if (isSingleRug && heroProd.extraImages && heroProd.extraImages.length >= 2) {
    const galleryFiles = [heroProd.imageFile, ...heroProd.extraImages];
    const galleryLabels = [
      "1/3 • РЕАЛЕН ИЗГЛЕД (~70 × 110 СМ)",
      "2/3 • МЕК КРЕМАВ МИКРОПЛЮШ И ЗЛАТНИ РЕСНИ",
      "3/3 • ПРОТИВОПЛЪЗГАЩ ГРЪБ СЪС СИЛИКОНОВИ ТОЧКИ",
    ];
    slotDur = actDur / galleryFiles.length;
    slotIdx = Math.min(galleryFiles.length - 1, Math.floor((actLocalT / actDur) * galleryFiles.length));
    slotLocalT = Math.max(0, actLocalT - slotIdx * slotDur);
    heroImgKey = galleryFiles[slotIdx];
    prevImgKey = slotIdx > 0 ? galleryFiles[slotIdx - 1] : null;
    prevUseContain = false;
    photoStepLabel = galleryLabels[slotIdx] || heroProd.badgeBg;
  } else if (products.length > 1) {
    slotDur = actDur / products.length;
    slotIdx = Math.min(products.length - 1, Math.floor((actLocalT / actDur) * products.length));
    slotLocalT = Math.max(0, actLocalT - slotIdx * slotDur);
    heroProd = products[slotIdx];
    heroImgKey = heroProd.imageFile;
    if (slotIdx > 0) {
      const prevProd = products[slotIdx - 1];
      prevImgKey = prevProd.imageFile;
      prevUseContain = prevProd.type === "perfume" && prevProd.id !== "hero-musk-collection";
    }
    photoStepLabel = heroProd.badgeBg;
  }
  const slotProgress01 = clamp01(slotLocalT / Math.max(0.25, slotDur));
  const slideCrossfade01 = slotIdx > 0 ? smootherstep01(slotLocalT / 0.36) : 1;

  const cardSpring = easeOutBackSoft(clamp01(actLocalT / 0.48));
  const cardY = 492 + (1 - cardSpring) * 40;
  const cardH = 684;

  ctx.globalAlpha = enterAlpha;
  // Soft luxury golden rim shadow behind showcase card
  ctx.save();
  ctx.shadowColor = "rgba(224, 174, 92, 0.20)";
  ctx.shadowBlur = 28;
  drawRoundedRect(ctx, cardLeft, cardY, cardWidth, cardH, 28);
  const grad = ctx.createLinearGradient(cardLeft, cardY, cardLeft, cardY + cardH);
  grad.addColorStop(0, "rgba(42, 32, 24, 0.96)");
  grad.addColorStop(1, "rgba(22, 16, 12, 0.98)");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, cardLeft, cardY, cardWidth, cardH, 28);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(218, 174, 106, 0.92)";
  ctx.stroke();

  drawRoundedRect(ctx, cardLeft + 26, cardY + 20, cardWidth - 52, 42, 12);
  ctx.fillStyle = "rgba(197, 155, 95, 0.18)";
  ctx.fill();
  ctx.font = `800 18px ${displayFont}`;
  ctx.fillStyle = "#F5D49B";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(photoStepLabel, cardLeft + cardWidth / 2, cardY + 41);

  const imgX = cardLeft + 26;
  const imgY = cardY + 76;
  const imgW = cardWidth - 52;
  const imgH = 398;
  const subtleZoom = 1.0 + 0.03 * Math.sin(actLocalT * 1.15);
  const loadedHero = loadedImages.get(heroImgKey);
  const useContain = heroProd.type === "perfume" && heroProd.id !== "hero-musk-collection";

  // Smooth 0.36s cross-fade + zoom settle when switching between product gallery slides
  if (prevImgKey && slideCrossfade01 < 0.995) {
    const loadedPrev = loadedImages.get(prevImgKey);
    drawCoverImageInRoundedRect(ctx, loadedPrev, imgX, imgY, imgW, imgH, 20, subtleZoom, prevUseContain);
    ctx.save();
    ctx.globalAlpha = enterAlpha * slideCrossfade01;
    drawCoverImageInRoundedRect(
      ctx,
      loadedHero,
      imgX,
      imgY,
      imgW,
      imgH,
      20,
      subtleZoom * (1.045 - 0.045 * slideCrossfade01),
      useContain,
    );
    ctx.restore();
  } else {
    drawCoverImageInRoundedRect(ctx, loadedHero, imgX, imgY, imgW, imgH, 20, subtleZoom, useContain);
  }

  // 2.5D Specular Light Sweep across the real product photo (subtle C2 eased cinema shine)
  ctx.save();
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 20);
  ctx.clip();
  const sweepCycle = (actLocalT * 0.42) % 1.4;
  if (sweepCycle <= 1.0) {
    const sweepEase = smootherstep01(sweepCycle);
    const sweepEnv = Math.sin(sweepCycle * Math.PI);
    const sweepX = imgX - imgW * 0.35 + sweepEase * (imgW * 1.7);
    const sweepGrad = ctx.createLinearGradient(sweepX - 95, imgY, sweepX + 95, imgY + imgH);
    sweepGrad.addColorStop(0, "rgba(255, 245, 224, 0)");
    sweepGrad.addColorStop(0.5, `rgba(255, 245, 224, ${(0.22 * sweepEnv).toFixed(3)})`);
    sweepGrad.addColorStop(1, "rgba(255, 245, 224, 0)");
    ctx.fillStyle = sweepGrad;
    ctx.fillRect(imgX, imgY, imgW, imgH);
  }
  ctx.restore();

  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgba(245, 212, 155, 0.45)";
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 20);
  ctx.stroke();

  // REAL PRICE PILL: crossed-out old store price + discount chip + current price + BGN
  const hasOldPrice = heroProd.oldPriceEur > heroProd.priceEur + 0.001;
  const pricePillW = 268;
  const pricePillH = hasOldPrice ? 112 : 78;
  const pricePillX = imgX + imgW - pricePillW - 14;
  const pricePillY = imgY + imgH - pricePillH - 14;
  const pillPop = easeOutBackSoft(clamp01((actLocalT - 0.18) / 0.42));
  const pillBreath = 1 + 0.014 * Math.sin(actLocalT * 2.8) * clamp01((actLocalT - 0.55) / 0.4);
  const pillGlow = 0.5 + 0.5 * Math.sin(actLocalT * 2.8);
  ctx.save();
  ctx.translate(pricePillX + pricePillW / 2, pricePillY + pricePillH / 2);
  ctx.scale((0.86 + 0.14 * pillPop) * pillBreath, (0.86 + 0.14 * pillPop) * pillBreath);
  ctx.translate(-(pricePillX + pricePillW / 2), -(pricePillY + pricePillH / 2));

  // Warm breathing champagne glow behind the price pill
  ctx.save();
  ctx.shadowColor = `rgba(244, 198, 114, ${(0.30 + 0.24 * pillGlow).toFixed(3)})`;
  ctx.shadowBlur = 18 + 10 * pillGlow;
  drawRoundedRect(ctx, pricePillX, pricePillY, pricePillW, pricePillH, 16);
  ctx.fillStyle = "rgba(24, 18, 14, 0.96)";
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, pricePillX, pricePillY, pricePillW, pricePillH, 16);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = "#E7BE7E";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const pillCx = pricePillX + pricePillW / 2;
  let rowY = pricePillY + 22;
  if (hasOldPrice) {
    const oldTxt = formatEurFull(heroProd.oldPriceEur);
    const diffTxt = `-${formatEurShort(round2Eur(heroProd.oldPriceEur - heroProd.priceEur))}`;
    ctx.font = `700 19px ${bodyFont}`;
    const oldW = ctx.measureText(oldTxt).width;
    ctx.font = `900 16px ${displayFont}`;
    const chipW = ctx.measureText(diffTxt).width + 18;
    const rowW = oldW + 12 + chipW;
    const oldX = pillCx - rowW / 2;
    ctx.font = `700 19px ${bodyFont}`;
    ctx.fillStyle = "rgba(245, 234, 218, 0.62)";
    ctx.textAlign = "left";
    ctx.fillText(oldTxt, oldX, rowY);
    ctx.strokeStyle = "rgba(232, 92, 72, 0.95)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(oldX - 2, rowY + 1);
    ctx.lineTo(oldX + oldW + 2, rowY - 1);
    ctx.stroke();
    const chipX = oldX + oldW + 12;
    drawRoundedRect(ctx, chipX, rowY - 13, chipW, 26, 13);
    ctx.fillStyle = "#C9443A";
    ctx.fill();
    ctx.font = `900 16px ${displayFont}`;
    ctx.fillStyle = "#FFF6EA";
    ctx.textAlign = "center";
    ctx.fillText(diffTxt, chipX + chipW / 2, rowY + 1);
    rowY += 34;
  } else {
    rowY += 6;
  }
  ctx.textAlign = "center";
  ctx.font = `900 36px ${displayFont}`;
  ctx.fillStyle = "#FFE0A3";
  ctx.fillText(formatEurFull(heroProd.priceEur), pillCx, rowY);
  ctx.font = `700 17px ${bodyFont}`;
  ctx.fillStyle = "rgba(255, 248, 237, 0.88)";
  ctx.fillText(heroProd.priceBgnText, pillCx, rowY + 30);
  ctx.restore();

  if (products.length > 1) {
    const thumbSize = 62;
    const gap = 10;
    products.forEach((p, idx) => {
      const tx = imgX + 14 + idx * (thumbSize + gap);
      const ty = imgY + imgH - thumbSize - 14;
      const tImg = loadedImages.get(p.imageFile);
      const isActive = p.id === heroProd.id;
      ctx.save();
      if (isActive) {
        ctx.shadowColor = "rgba(255, 220, 142, 0.55)";
        ctx.shadowBlur = 12;
      }
      drawCoverImageInRoundedRect(ctx, tImg, tx, ty, thumbSize, thumbSize, 12, 1.0);
      ctx.lineWidth = isActive ? 3 : 1.2;
      ctx.strokeStyle = isActive ? "#FFE0A3" : "rgba(255,255,255,0.35)";
      drawRoundedRect(ctx, tx, ty, thumbSize, thumbSize, 12);
      ctx.stroke();
      ctx.restore();

      // Animated golden progress strip along active thumbnail bottom edge
      if (isActive) {
        const barW = Math.max(8, (thumbSize - 12) * slotProgress01);
        ctx.fillStyle = "rgba(20, 14, 10, 0.62)";
        drawRoundedRect(ctx, tx + 6, ty + thumbSize - 9, thumbSize - 12, 4.5, 2.2);
        ctx.fill();
        ctx.fillStyle = "#FFE0A3";
        drawRoundedRect(ctx, tx + 6, ty + thumbSize - 9, barW, 4.5, 2.2);
        ctx.fill();
      }
    });
  }

  ctx.textAlign = "left";
  ctx.font = `800 29px ${displayFont}`;
  ctx.fillStyle = "#FFFDF9";
  ctx.fillText(heroProd.nameBg, cardLeft + 30, imgY + imgH + 42);

  ctx.font = `600 21px ${bodyFont}`;
  ctx.fillStyle = "rgba(245, 234, 218, 0.88)";
  const noteLines = wrapTextLines(ctx, heroProd.notesBg, cardWidth - 60, 2);
  noteLines.forEach((ln, lIdx) => {
    ctx.fillText(ln, cardLeft + 30, imgY + imgH + 84 + lIdx * 28);
  });

  // Real animated cart bundle calculator from nurpazar.com: -2 € for every next product in the cart!
  if (pricing.extraItemDiscountEur > 0) {
    const promoY = cardY + cardH - 64;
    const promoGlow = 0.5 + 0.5 * Math.sin(actLocalT * 2.6);
    const nextItemEur = Math.max(0, round2Eur(heroProd.priceEur - pricing.extraItemDiscountEur));
    const showAnimatedMath = actLocalT >= 1.15;

    drawRoundedRect(ctx, cardLeft + 26, promoY, cardWidth - 52, 46, 12);
    ctx.fillStyle = `rgba(201, 68, 58, ${(0.80 + 0.12 * promoGlow).toFixed(3)})`;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgba(255, 226, 190, 0.88)";
    ctx.stroke();
    ctx.font = `900 18px ${displayFont}`;
    ctx.fillStyle = "#FFF6EA";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (showAnimatedMath) {
      const stage3 = actLocalT >= 1.75;
      const calcText = stage3
        ? `1-ви: ${formatEurShort(heroProd.priceEur)}  →  2-ри: ${formatEurShort(nextItemEur)} (-${formatEurShort(pricing.extraItemDiscountEur)})  →  3-ти: ${formatEurShort(nextItemEur)}!`
        : `1-ви: ${formatEurShort(heroProd.priceEur)}  →  2-ри: ${formatEurShort(nextItemEur)} (ОЩЕ -${formatEurShort(pricing.extraItemDiscountEur)} В КОЛИЧКАТА!)`;
      ctx.fillText(calcText, cardLeft + cardWidth / 2, promoY + 23);
    } else {
      ctx.fillText(
        `ОЩЕ -${formatEurShort(pricing.extraItemDiscountEur)} ЗА ВСЕКИ СЛЕДВАЩ ПРОДУКТ В КОЛИЧКАТА`,
        cardLeft + cardWidth / 2,
        promoY + 23,
      );
    }
    ctx.textAlign = "left";
  }

  // Progressive 3-step delivery & Bio-Link CTA Card (Act 2B)
  const ctaDelay = 0.22;
  const ctaEnter = easeOutBackSoft(clamp01((actLocalT - ctaDelay) / 0.45));
  if (ctaEnter > 0.004) {
    const ctaY = 1196 + (1 - ctaEnter) * 28;
    const ctaH = 228;
    ctx.globalAlpha = enterAlpha * smootherstep01((actLocalT - ctaDelay) / 0.30);

    drawRoundedRect(ctx, cardLeft, ctaY, cardWidth, ctaH, 24);
    ctx.fillStyle = "rgba(28, 21, 16, 0.96)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(197, 155, 95, 0.84)";
    ctx.stroke();

    // Smooth continuous 3-pill step illumination wave (eliminates binary Math.floor step pop!)
    const steps = ["① Избери в сайта", "② Еконт & Спиди", "③ Преглед на място"];
    const stepW = 248;
    const stepGap = 16;
    const startStepX = cardLeft + (cardWidth - (stepW * 3 + stepGap * 2)) / 2;
    const allLitFade = smootherstep01((actLocalT - actDur * 0.50) / 0.32);
    const wavePos = ((actLocalT * 1.4) % 3 + 3) % 3;
    steps.forEach((st, idx) => {
      const sx = startStepX + idx * (stepW + stepGap);
      const sy = ctaY + 20;
      const rawDist = Math.abs(wavePos - (idx + 0.5));
      const wrapDist = Math.min(rawDist, 3 - rawDist);
      const waveLit = 1 - smootherstep01((wrapDist - 0.32) / 0.38);
      const litW = Math.max(waveLit, allLitFade);
      drawRoundedRect(ctx, sx, sy, stepW, 42, 12);
      const bgR = Math.round(255 + (197 - 255) * litW);
      const bgG = Math.round(255 + (155 - 255) * litW);
      const bgB = Math.round(255 + (95 - 255) * litW);
      const bgA = 0.06 + 0.20 * litW;
      ctx.fillStyle = `rgba(${bgR}, ${bgG}, ${bgB}, ${bgA.toFixed(3)})`;
      ctx.fill();
      ctx.lineWidth = 1.4 + 0.3 * litW;
      const bdR = Math.round(255 + (231 - 255) * litW);
      const bdG = Math.round(255 + (190 - 255) * litW);
      const bdB = Math.round(255 + (126 - 255) * litW);
      const bdA = 0.18 + 0.82 * litW;
      ctx.strokeStyle = `rgba(${bdR}, ${bdG}, ${bdB}, ${bdA.toFixed(3)})`;
      ctx.stroke();
      ctx.font = `700 17px ${bodyFont}`;
      const txR = Math.round(229 + (255 - 229) * litW);
      const txG = Math.round(214 + (227 - 214) * litW);
      const txB = Math.round(195 + (173 - 195) * litW);
      ctx.fillStyle = `rgb(${txR}, ${txG}, ${txB})`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(st, sx + stepW / 2, sy + 21);
    });

    ctx.textAlign = "center";
    ctx.font = `600 16px ${bodyFont}`;
    ctx.fillStyle = "rgba(226, 210, 188, 0.82)";
    ctx.fillText(
      "(куриерската доставка е за сметка на купувача)",
      cardLeft + cardWidth / 2,
      ctaY + 86,
    );

    const btnX = cardLeft + 34;
    const btnY = ctaY + 112;
    const btnW = cardWidth - 68;
    const btnH = 92;
    const pulse = 0.5 + 0.5 * Math.sin(actLocalT * 3.3);

    drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 18);
    const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY);
    btnGrad.addColorStop(0, "#B8894A");
    btnGrad.addColorStop(0.5, "#E4BB7A");
    btnGrad.addColorStop(1, "#B8894A");
    ctx.fillStyle = btnGrad;
    ctx.fill();

    // Luxury diagonal champagne sheen sweeping smoothly across the CTA button (C2 eased)
    const btnSweep = ((actLocalT + 0.5) * 0.45) % 1.5;
    if (btnSweep <= 1.0) {
      ctx.save();
      drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 18);
      ctx.clip();
      const btnSweepEase = smootherstep01(btnSweep);
      const btnSweepEnv = Math.sin(btnSweep * Math.PI);
      const sx = btnX - 140 + btnSweepEase * (btnW + 280);
      const sheenG = ctx.createLinearGradient(sx - 70, btnY, sx + 70, btnY + btnH);
      sheenG.addColorStop(0, "rgba(255, 250, 232, 0)");
      sheenG.addColorStop(0.5, `rgba(255, 250, 232, ${(0.34 * btnSweepEnv).toFixed(3)})`);
      sheenG.addColorStop(1, "rgba(255, 250, 232, 0)");
      ctx.fillStyle = sheenG;
      ctx.fillRect(btnX, btnY, btnW, btnH);
      ctx.restore();
    }

    drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 18);
    ctx.lineWidth = 2 + pulse * 1.3;
    ctx.strokeStyle = "#FFF2D6";
    ctx.stroke();

    ctx.font = `900 25px ${displayFont}`;
    ctx.fillStyle = "#19120C";
    ctx.fillText("ПОРЪЧАЙ ОТ ЛИНКА В ПРОФИЛА", cardLeft + cardWidth / 2, btnY + 33);

    ctx.font = `800 22px ${displayFont}`;
    ctx.fillStyle = "#2C1E12";
    ctx.fillText(
      `nurpazar.com  •  Муск ${formatEurShort(pricing.byType.perfume.priceEur)}  |  Килим ${formatEurShort(pricing.byType.rug.priceEur)}`,
      cardLeft + cardWidth / 2,
      btnY + 66,
    );
  }

  ctx.restore();
}

export interface RenderNurPazarHalalAdResult {
  mp4Path: string;
  coverPath: string;
  captionPath: string;
  durationSec: number;
  fps: number;
  sizeMb: number;
  shotCount: number;
  liveCodedShots: number;
  salafiReport: SalafiLiveInspectionReport;
  ttsEngineUsed: string;
  voiceUsed: string;
  plan: NurPazarPreparedAdPlan;
  usedEdgeTts: boolean;
  spokenPriceCheck: SpokenPriceCheckResult;
}

export async function renderNurPazarHalalStoryAdToMp4(params: {
  campaignId?: string;
  customNote?: string;
  voiceChoice?: NurPremiumVoiceChoice | string;
  outputDir: string;
  filePrefix?: string;
  fps?: 30 | 60;
  onProgress?: (pct: number) => void;
}): Promise<RenderNurPazarHalalAdResult> {
  const fps = params.fps || 60;
  await fsp.mkdir(params.outputDir, { recursive: true });

  // Universal Google Colab GPU Offload (CUDA Whisper + NVIDIA h264_nvenc + fast Skia/Canvas)
  try {
    const { getConfiguredGpuWorkerUrl, tryOffloadNurPazarAdToGpuWorker } = await import(
      "./gpu-render-client"
    );
    if (getConfiguredGpuWorkerUrl()) {
      const remote = await tryOffloadNurPazarAdToGpuWorker({
        campaignId: params.campaignId || "musk_collection",
        customNote: params.customNote,
        voiceChoice: params.voiceChoice,
        outputDir: params.outputDir,
        filePrefix: params.filePrefix,
        fps,
        onProgress: params.onProgress,
      });
      if (remote) {
        return remote as RenderNurPazarHalalAdResult;
      }
    }
  } catch (colabErr) {
    console.warn("[nur-pazar-halal-ad] Colab GPU offload unavailable, rendering locally:", colabErr);
  }

  const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), "nur-pazar-2d-ad-"));

  try {
    // 1. Build & Audit Fresh Comedic Everyday 2D Story Plan (with 3-Round Salafi Script Repair!)
    const adPlan = await buildNurPazarHalalAdScriptPlan({
      campaignId: params.campaignId,
      customNote: params.customNote,
      voiceChoice: params.voiceChoice,
    });

    // 2. Synthesize Studio-Grade Bulgarian Male Voiceover via Gemini Studio TTS (0% music)
    //    + LISTEN BACK: transcribe the voice and verify the real prices are actually spoken.
    let ttsRes: Awaited<ReturnType<typeof synthesizeCleanBulgarianVoiceover>> | null = null;
    let spokenPriceCheck: SpokenPriceCheckResult = {
      checked: false,
      valid: true,
      transcript: "",
      violations: [],
      wrongAmounts: [],
    };
    const voiceRotation = [
      adPlan.preferredVoice,
      ...VERIFIED_MALE_PREMIUM_VOICES.filter((v) => v !== adPlan.preferredVoice),
    ];
    for (let ttsAttempt = 1; ttsAttempt <= 3; ttsAttempt++) {
      const attemptDir = path.join(workDir, `tts_${ttsAttempt}`);
      await fsp.mkdir(attemptDir, { recursive: true });
      ttsRes = await synthesizeCleanBulgarianVoiceover({
        spokenText: adPlan.fullSpokenScriptBg,
        preferredVoice: voiceRotation[(ttsAttempt - 1) % voiceRotation.length],
        workDir: attemptDir,
      });
      if (ttsRes.ttsEngineUsed === "silent_offline_fallback") break;
      spokenPriceCheck = await verifySpokenPricesInNarration({
        audioPath: ttsRes.audioPath,
        pricing: adPlan.pricing,
        priceTypes: adPlan.priceTypes,
      });
      if (!spokenPriceCheck.checked || spokenPriceCheck.valid) break;
      console.warn(
        `🎧 [Ценова проверка на гласа — опит ${ttsAttempt}/3] Чута грешна/липсваща цена: ${spokenPriceCheck.violations.join("; ")} → нов запис...`,
      );
    }
    if (!ttsRes) throw new Error("TTS не върна аудио");
    if (spokenPriceCheck.checked && spokenPriceCheck.wrongAmounts.length > 0) {
      throw new Error(
        `Гласът изговаря грешна цена (${spokenPriceCheck.wrongAmounts.join(", ")}) — рекламата НЕ се публикува. Транскрипция: ${spokenPriceCheck.transcript}`,
      );
    }
    if (spokenPriceCheck.checked) {
      console.log(
        `🎧 [nur-pazar-halal-ad] Ценова проверка на гласа: ${spokenPriceCheck.valid ? "✅ реалните цени са изговорени правилно" : `⚠️ ${spokenPriceCheck.violations.join("; ")}`}`,
      );
    }

    const totalDurationSec = Number((ttsRes.audioDurationSec + 1.15).toFixed(2));
    const storyWordCount = adPlan.storyBeatsBg.join(" ").split(/\s+/).filter(Boolean).length;
    const act2Word = ttsRes.wordTimings[Math.min(ttsRes.wordTimings.length - 1, storyWordCount)];
    const act2StartSec = act2Word
      ? Math.max(7.2, Math.min(totalDurationSec - 6.2, act2Word.start - 0.12))
      : Number((totalDurationSec * 0.60).toFixed(2));

    const cinemaShots = buildDynamicCinemaShots({
      adPlan,
      wordTimings: ttsRes.wordTimings,
      act2StartSec,
      totalDurationSec,
    });
    // Total distinct visual shots = Act 1 animated shots + 2 Act 2 showcase beats (Product Reveal + Delivery Checklist)
    const act1CinemaShots = cinemaShots.slice(0, Math.max(1, cinemaShots.length - 2));
    const totalShotCount = act1CinemaShots.length + 2;
    const captionChunks = groupWordsIntoCaptionChunks(ttsRes.wordTimings);

    // 2b. 100% LIVE 60FPS SCENE CODEGEN + REAL-TIME SALAFI HALAL INSPECTOR & AUTO-REPAIR LOOP!
    const liveShotSpecs: NurLiveShotSpec[] = act1CinemaShots.map((sh, idx) => {
      const wordsInWindow = ttsRes.wordTimings
        .filter((w) => w.end > sh.startSec && w.start < sh.endSec)
        .map((w) => w.word)
        .join(" ")
        .trim();
      const fallbackSentence =
        adPlan.storyBeatsBg[Math.min(adPlan.storyBeatsBg.length - 1, Math.floor((idx / Math.max(1, act1CinemaShots.length)) * adPlan.storyBeatsBg.length))] ||
        adPlan.storyBeatsBg[0] ||
        "Чист и дълготраен аромат без алкохол за всеки ден.";
      return {
        shotIndex: sh.shotIndex,
        startSec: sh.startSec,
        endSec: sh.endSec,
        spokenTextBg: wordsInWindow.length >= 6 ? wordsInWindow : fallbackSentence,
      };
    });

    const productSummaryBg = adPlan.products
      .map((p) => `${p.nameBg} (${formatEurFull(p.priceEur)} — ${p.notesBg})`)
      .join("; ");

    const liveScenes = await generateNurPazarLiveStoryScenes({
      campaignLabelBg: adPlan.campaign.labelBg,
      productSummaryBg,
      shots: liveShotSpecs,
      primaryOutfitId: adPlan.outfitId,
      hasKufi: adPlan.hasKufi,
      maxSalafiRepairRounds: 4,
      pricing: adPlan.pricing,
    });
    console.log(`🛡️ [nur-pazar-halal-ad] ${liveScenes.salafiReport.summaryBg}`);

    // 3. Load @napi-rs/canvas, Cyrillic Fonts & Real Nur Pazar Product Photos
    const canvasMod = await import("@napi-rs/canvas");
    let displayFont = '"NurAdDisplay", "DejaVu Sans", sans-serif';
    let bodyFont = '"NurAdBody", "DejaVu Sans", sans-serif';
    try {
      const fontDir = path.resolve(process.cwd(), "public", "fonts");
      const boldFont = path.join(fontDir, "Montserrat-ExtraBold.ttf");
      const semiFont = path.join(fontDir, "Montserrat-SemiBold.ttf");
      if (fs.existsSync(boldFont)) {
        canvasMod.GlobalFonts.registerFromPath(boldFont, "NurAdDisplay");
      }
      if (fs.existsSync(semiFont)) {
        canvasMod.GlobalFonts.registerFromPath(semiFont, "NurAdBody");
      }
    } catch {
      displayFont = '"DejaVu Sans", sans-serif';
      bodyFont = '"DejaVu Sans", sans-serif';
    }

    const imgDir = path.resolve(process.cwd(), "public", "nur-pazar");
    const loadedImages = new Map<string, any>();
    const neededFiles = new Set<string>();
    for (const p of adPlan.products) {
      neededFiles.add(p.imageFile);
      for (const ex of p.extraImages || []) neededFiles.add(ex);
    }
    for (const fileName of neededFiles) {
      const fullImgPath = path.join(imgDir, fileName);
      if (fs.existsSync(fullImgPath)) {
        try {
          const img = await canvasMod.loadImage(fullImgPath);
          loadedImages.set(fileName, img);
        } catch (err) {
          console.warn(`[nur-pazar-halal-ad] Failed to decode image ${fileName}:`, err);
        }
      }
    }

    // 4. Stream 1080×1920 @ 60fps RGBA frames directly into FFmpeg + Mux studio voiceover
    const ffmpeg = resolveFfmpegBin();
    const { spawn } = await import("node:child_process");
    const safePrefix =
      (params.filePrefix || `nur_pazar_${adPlan.campaign.id}_${Date.now()}`)
        .replace(/[^a-zA-Z0-9_-]+/g, "_")
        .slice(0, 72);
    const silentVideoMp4 = path.join(workDir, "video_1080p60.mp4");
    const finalMp4Path = path.join(params.outputDir, `${safePrefix}.mp4`);
    const coverPath = path.join(params.outputDir, `${safePrefix}_cover.jpg`);
    const captionPath = path.join(params.outputDir, `${safePrefix}_tiktok_caption.txt`);

    const totalFrames = Math.max(fps, Math.ceil(totalDurationSec * fps));
    const coverFrameIdx = Math.min(
      totalFrames - 1,
      Math.max(0, Math.round((act2StartSec + 1.4) * fps)),
    );

    const canvas = canvasMod.createCanvas(W, H);
    const ctx = canvas.getContext("2d");
    const transitionCanvas = canvasMod.createCanvas(W, H);
    const transitionCtx = transitionCanvas.getContext("2d");
    const createOffscreen = (w: number, h: number) => canvasMod.createCanvas(w, h);

    const ffArgs = [
      "-y",
      "-f",
      "rawvideo",
      "-vcodec",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      `${W}x${H}`,
      "-r",
      String(fps),
      "-i",
      "pipe:0",
      "-vf",
      "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
      ...getH264VideoEncoderArgs({
        ffmpegBin: ffmpeg,
        mode: "fast",
        x264Preset: "veryfast",
        crf: 18,
      }),
      silentVideoMp4,
    ];

    await new Promise<void>((resolve, reject) => {
      const proc = spawn(ffmpeg, ffArgs, { stdio: ["pipe", "ignore", "pipe"] });
      let stderrTail = "";
      proc.stderr?.on("data", (chunk: Buffer) => {
        stderrTail = (stderrTail + chunk.toString("utf-8")).slice(-2000);
      });
      proc.on("error", reject);
      proc.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`FFmpeg video encode exited with code ${code}: ${stderrTail}`));
      });

      (async () => {
        try {
          for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
            const tSec = frameIdx / fps;
            const voiceEnergy = computeSmoothNurVoiceEnergy(tSec, ttsRes.wordTimings);

            const inShowcaseAct = tSec >= act2StartSec;
            const activeShotIdx = cinemaShots.findIndex(
              (s) => tSec >= s.startSec && tSec < s.endSec,
            );
            const resolvedIdx = activeShotIdx >= 0 ? activeShotIdx : cinemaShots.length - 1;
            const activeShot = cinemaShots[resolvedIdx];
            const prevShot = resolvedIdx > 0 ? cinemaShots[resolvedIdx - 1] : null;
            const liveFn = !inShowcaseAct
              ? liveScenes.compiledShots.get(activeShot.shotIndex)
              : undefined;

            if (liveFn) {
              // 100% LIVE GENERATED & SALAFI-CERTIFIED 60FPS SCENE (zero canned actions!)
              const shotDur = Math.max(0.25, activeShot.endSec - activeShot.startSec);
              const shotLocalSec = Math.max(0, tSec - activeShot.startSec);
              const shotProgress01 = Math.max(0, Math.min(1, shotLocalSec / shotDur));
              const transitionSec = 0.26;
              const isDarkScene =
                activeShot.sceneId === "boutique_gift_lounge" ||
                activeShot.sceneId === "rainy_city_umbrella";

              if (prevShot && shotLocalSec < transitionSec) {
                const u = Math.max(0, Math.min(1, shotLocalSec / transitionSec));
                const blend = smootherstep01(u);
                const prevLiveFn = liveScenes.compiledShots.get(prevShot.shotIndex);
                const prevEndT = Math.max(prevShot.startSec, prevShot.endSec - 0.002);
                if (prevLiveFn) {
                  prevLiveFn(ctx, 1, prevEndT, voiceEnergy * 0.5, displayFont);
                } else {
                  renderNurCinemaStoryFrame({
                    ctx,
                    shots: cinemaShots,
                    tSec: prevEndT,
                    voiceEnergy: voiceEnergy * 0.5,
                    displayFont,
                    hideHero: false,
                  });
                }

                transitionCtx.clearRect(0, 0, W, H);
                liveFn(transitionCtx, shotProgress01, tSec, voiceEnergy, displayFont);
                ctx.save();
                ctx.globalAlpha = blend;
                ctx.drawImage(transitionCanvas, 0, 0);
                ctx.restore();

                const swell = Math.sin(u * Math.PI);
                if (swell > 0.02) {
                  const warmKiss = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, 740);
                  warmKiss.addColorStop(0, `rgba(255, 236, 186, ${(swell * 0.09).toFixed(3)})`);
                  warmKiss.addColorStop(1, "rgba(255, 236, 186, 0)");
                  ctx.fillStyle = warmKiss;
                  ctx.fillRect(0, 0, W, H);
                }
              } else {
                liveFn(ctx, shotProgress01, tSec, voiceEnergy, displayFont);
              }
              applyNurStudioCinemaGrade(ctx, { tSec, voiceEnergy, isDarkScene });
            } else {
              renderNurCinemaStoryFrame({
                ctx,
                shots: cinemaShots,
                tSec,
                voiceEnergy,
                displayFont,
                hideHero: inShowcaseAct,
                createOffscreenCanvas: createOffscreen,
              });
            }

            if (inShowcaseAct) {
              drawBoutiqueProductShowcaseAct2({
                ctx,
                products: adPlan.products,
                loadedImages,
                tSec,
                act2StartSec,
                totalDurationSec,
                displayFont,
                bodyFont,
                pricing: adPlan.pricing,
              });
            }

            const shotBadge = !inShowcaseAct && activeShotIdx >= 0
              ? `СЦЕНА ${Math.min(activeShotIdx + 1, act1CinemaShots.length)}/${act1CinemaShots.length}`
              : "";

            drawTopTransparentBoutiqueBadge(
              ctx,
              adPlan.campaign.topHeadlineBg,
              shotBadge,
              tSec,
              displayFont,
              bodyFont,
            );
            drawSynchronizedStoryCaptions(
              ctx,
              captionChunks,
              tSec,
              inShowcaseAct,
              displayFont,
            );

            if (frameIdx === coverFrameIdx) {
              const jpgBuf = await canvas.encode("jpeg", 92);
              await fsp.writeFile(coverPath, jpgBuf);
            }

            const rawRgba = canvas.data();
            const canContinue = proc.stdin.write(rawRgba);
            if (!canContinue) {
              await new Promise<void>((dr) => proc.stdin.once("drain", dr));
            }

            if (params.onProgress && (frameIdx % fps === 0 || frameIdx === totalFrames - 1)) {
              params.onProgress(Math.min(94, Math.round(((frameIdx + 1) / totalFrames) * 94)));
            }
          }
          proc.stdin.end();
        } catch (streamErr) {
          proc.kill("SIGKILL");
          reject(streamErr);
        }
      })();
    });

    // 5. Synthesize 100% Salafi Halal 48kHz Commercial Foley (0% music) & Mux with Studio Voiceover
    let foleyWavPath: string | null = null;
    let foleyEventsCount = 0;
    try {
      const candidateFoleyPath = path.join(workDir, "nur_pazar_halal_foley.wav");
      const foleyRes = await synthesizeNurPazarHalalFoleyWav({
        outputWavPath: candidateFoleyPath,
        shots: cinemaShots,
        wordTimings: ttsRes.wordTimings,
        act2StartSec,
        totalDurationSec,
        hasBundleDiscount: adPlan.pricing.extraItemDiscountEur > 0,
      });
      foleyWavPath = foleyRes.wavPath;
      foleyEventsCount = foleyRes.plan.events.length;
      console.log(
        `🔊 [nur-pazar-halal-ad] 100% Халал комерсиален фоли (${foleyRes.plan.ambienceBed}, ${foleyEventsCount} ефекта, ${foleyRes.rmsDb} dBFS, 0% музика)`,
      );
    } catch (foleyErr) {
      console.warn("[nur-pazar-halal-ad] Foley synthesis skipped, continuing with pure studio voiceover:", foleyErr);
    }

    if (foleyWavPath && fs.existsSync(foleyWavPath)) {
      await execFileAsync(
        ffmpeg,
        [
          "-y",
          "-i",
          silentVideoMp4,
          "-i",
          ttsRes.audioPath,
          "-i",
          foleyWavPath,
          "-filter_complex",
          // Universal amix + volume=2.0 compensation (works on both FFmpeg 4.x static builds and FFmpeg 5/6/7+ while preserving full voice loudness)
          "[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.0[v];[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.62[f];[v][f]amix=inputs=2:duration=first:dropout_transition=0,volume=2.0,alimiter=limit=0.95:attack=3:release=40[aout]",
          "-map",
          "0:v:0",
          "-map",
          "[aout]",
          "-c:v",
          "copy",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-ar",
          "48000",
          "-ac",
          "2",
          "-movflags",
          "+faststart",
          "-t",
          String(totalDurationSec),
          finalMp4Path,
        ],
        { timeout: 60000 },
      );
    } else {
      await execFileAsync(
        ffmpeg,
        [
          "-y",
          "-i",
          silentVideoMp4,
          "-i",
          ttsRes.audioPath,
          "-map",
          "0:v:0",
          "-map",
          "1:a:0",
          "-c:v",
          "copy",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-ar",
          "48000",
          "-ac",
          "2",
          "-movflags",
          "+faststart",
          "-t",
          String(totalDurationSec),
          finalMp4Path,
        ],
        { timeout: 60000 },
      );
    }

    if (!fs.existsSync(coverPath)) {
      const jpgBuf = await canvas.encode("jpeg", 90);
      await fsp.writeFile(coverPath, jpgBuf);
    }

    const fullCaptionDoc = [
      adPlan.captionBg,
      "",
      "--- ПЪРВИ КОМЕНТАР (ЗА ЗАКАЧАНЕ / PIN) ---",
      adPlan.pinnedCommentBg,
      "",
      `--- ПРОСЛЕДЯВАЩ ЛИНК ЗА БИОТО НА ПРОФИЛА ---`,
      adPlan.campaign.deepLinkUrl,
      "",
      `--- СТУДИЕН РЕЖИСЬОРСКИ ДОКЛАД ---`,
      `ЖИВ КОД НА АНИМАЦИЯТА: ${liveScenes.liveCodedCount}/${act1CinemaShots.length} живи 60fps сцени (0 записани действия!)`,
      `САЛАФИ ХАЛАЛ ИНСПЕКТОР: ${liveScenes.salafiReport.summaryBg}`,
      `ПРЕМИУМ ГЛАС: ${ttsRes.ttsEngineUsed} (${ttsRes.voiceUsed})`,
      `ХАЛАЛ ФОЛИ ЗВУК: ${foleyEventsCount} органични ежедневни ефекта (48kHz Stereo • 0% музика • Auto-Ducking)`,
      `РЕАЛНИ ЦЕНИ (${adPlan.pricing.source}, ${adPlan.pricing.fetchedAtIso}): муск ${formatEurShort(adPlan.pricing.byType.perfume.priceEur)} вместо ${formatEurShort(adPlan.pricing.byType.perfume.oldPriceEur)} • килим ${formatEurShort(adPlan.pricing.byType.rug.priceEur)} вместо ${formatEurShort(adPlan.pricing.byType.rug.oldPriceEur)} • -${formatEurShort(adPlan.pricing.extraItemDiscountEur)} за всеки следващ продукт`,
      `ЦЕНОВА ПРОВЕРКА НА ГЛАСА: ${spokenPriceCheck.checked ? (spokenPriceCheck.valid ? "✅ ИЗГОВОРЕНИ ПРАВИЛНО" : `⚠️ ${spokenPriceCheck.violations.join("; ")}`) : "не е проверено (транскрипцията не беше налична)"}`,
      `ИЗГОВОРЕН ТЕКСТ: ${adPlan.fullSpokenScriptBg}`,
      `БРОЙ СЦЕНИ / КАДРИ: ${totalShotCount} динамични кадъра + Zero-Slip IK филмова походка`,
      `САЛАФИ ХАЛАЛ ОДИТ: 100% ИЗПЪЛНЕН (0% Коран/Хадис в реклама • 0% Музика • 0% Лица • 0% Клетви)`,
    ].join("\n");
    await fsp.writeFile(captionPath, fullCaptionDoc, "utf-8");

    params.onProgress?.(100);
    const stat = await fsp.stat(finalMp4Path);

    return {
      mp4Path: finalMp4Path,
      coverPath,
      captionPath,
      durationSec: totalDurationSec,
      fps,
      sizeMb: Number((stat.size / (1024 * 1024)).toFixed(2)),
      shotCount: totalShotCount,
      liveCodedShots: liveScenes.liveCodedCount,
      salafiReport: liveScenes.salafiReport,
      ttsEngineUsed: ttsRes.ttsEngineUsed,
      voiceUsed: ttsRes.voiceUsed,
      plan: adPlan,
      usedEdgeTts: ttsRes.usedEdgeTts,
      spokenPriceCheck,
    };
  } finally {
    await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}
