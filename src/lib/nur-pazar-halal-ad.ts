/**
 * НУР ПАЗАР (nurpazar.com) — 100% САЛАФИ ХАЛАЛ 2D СТОРИ РЕКЛАМЕН ДВИГАТЕЛ (1080×1920 @ 60fps)
 *
 * Архитектурно и шариатски 100% РАЗДЕЛЕН от Да'уа автопилота (Вариант 2 по Салафи фикх):
 *   1. СТРОГА СТЕНA МЕЖДУ ДА'УА И ТЪРГОВИЯ (Постоянният комитет за фетви 4/58, IslamQA #327696 & #7834):
 *      - 0% аяти от Свещения Коран, 0% хадиси на Пратеника ﷺ, 0% арабски религиозни калиграфии,
 *        0% обещания за религиозна награда („садака джария“ и др.) като средство за продажба на стока.
 *      - 0% търговски клетви („Валлахи“, „кълна се“) и 0% фалшиви маркетингови трикове/таймери.
 *      - Още от кадър 0 (0.0 сек) горе стои ясна и честна табела: „НУР ПАЗАР • NURPAZAR.COM“.
 *   2. 100% ХАЛАЛ ВИЗИЯ И ЗВУК:
 *      - 0% музика и музикални инструменти (само чист български дикторски глас + 100% тишина зад него).
 *      - 0% лица, 0% очи/черти, 0% жени — използва Pure 2D безлик силует (@sabr.stories4) в спокойни
 *        ежедневни 2D светове (стая с прозорец, слънчев двор, фенер, дървени врати — без интериор на джамия)
 *        + реалните снимки на неодушевените продукти от nurpazar.com.
 *   3. ПЪЛНА ТЪРГОВСКА ЧЕСТНОСТ (Ас-Сидк уал-Баян):
 *      - Реални наличности и цени: Al-Rehab 6 ml рол-он 0% алкохол (10.00 € / 19.56 лв.) и
 *        Кадифен килим ~70×110 см с противоплъзгащ гръб със силиконови точки (15.00 € / 29.34 лв.).
 *      - Ясно условие за доставка: Изпращане с Еконт и Спиди с опция Преглед (доставка за сметка на купувача).
 */

import { execFile } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { convertBulgarianDigitsToWordsForTts } from "./bulgarian-numbers";
import { resolveFfmpegBin, resolveFfprobeBin } from "./ffmpeg-bin";
import { geminiChat } from "./gemini";
import {
  renderSabr2DWorldFrame,
  type Sabr2DBeatPlan,
  type Sabr2DStoryPlan,
  type Sabr2DWorldId,
} from "./sabr-2d-worlds";

const execFileAsync = promisify(execFile);

const W = 1080;
const H = 1920;
const BGN_PER_EUR = 1.95583;

export type NurPazarCampaignId =
  | "musk_collection"
  | "choco_madinah"
  | "velvet_rug"
  | "gift_combo"
  | "choco_musk_solo"
  | "musk_al_madinah_solo"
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
  /** Default 100%-audited Salafi Halal everyday 2D story + honest product presentation (0% Quran/Hadith) */
  defaultStoryBeatsBg: [string, string, string];
  defaultProductBeatsBg: [string, string];
  hashtags: string;
}

function formatBgn(eur: number): string {
  return (eur * BGN_PER_EUR).toFixed(2);
}

export const NUR_PAZAR_PRODUCTS: Record<string, NurPazarProductSpec> = {
  "al-rehab-choco-musk": {
    id: "al-rehab-choco-musk",
    type: "perfume",
    nameBg: "Al-Rehab Choco Musk",
    shortTitleBg: "Choco Musk • 6 ml Рол-он",
    badgeBg: "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    priceEur: 10,
    priceBgnText: `${formatBgn(10)} лв.`,
    imageFile: "choco-musk.jpg",
    notesBg: "Млечен шоколад, бурбонска ванилия и мек бял мускус",
    deepLinkParam: "choco-musk",
  },
  "al-rehab-musk-al-madinah": {
    id: "al-rehab-musk-al-madinah",
    type: "perfume",
    nameBg: "Al-Rehab Musk Al Madinah",
    shortTitleBg: "Musk Al Madinah • 6 ml Рол-он",
    badgeBg: "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    priceEur: 10,
    priceBgnText: `${formatBgn(10)} лв.`,
    imageFile: "musk-al-madinah.jpg",
    notesBg: "Чист бял мускус, благородно сандалово дърво и лека свежест",
    deepLinkParam: "madinah",
  },
  "al-rehab-zahrat-hawaii": {
    id: "al-rehab-zahrat-hawaii",
    type: "perfume",
    nameBg: "Al-Rehab Zahrat Hawaii",
    shortTitleBg: "Zahrat Hawaii • 6 ml Рол-он",
    badgeBg: "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    priceEur: 10,
    priceBgnText: `${formatBgn(10)} лв.`,
    imageFile: "zahrat-hawaii.jpg",
    notesBg: "Тропически кокос, сочен ананас, екзотични цветя и мускус",
    deepLinkParam: "hawaii",
  },
  "al-rehab-diala": {
    id: "al-rehab-diala",
    type: "perfume",
    nameBg: "Al-Rehab Diala",
    shortTitleBg: "Diala • 6 ml Рол-он",
    badgeBg: "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    priceEur: 10,
    priceBgnText: `${formatBgn(10)} лв.`,
    imageFile: "diala.jpg",
    notesBg: "Бели цветя, пудрена ванилия и копринен розов мускус",
    deepLinkParam: "diala",
  },
  "al-rehab-strovolos": {
    id: "al-rehab-strovolos",
    type: "perfume",
    nameBg: "Al-Rehab Strovolos",
    shortTitleBg: "Strovolos • 6 ml Рол-он",
    badgeBg: "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    priceEur: 10,
    priceBgnText: `${formatBgn(10)} лв.`,
    imageFile: "strovolos.jpg",
    notesBg: "Свежи цитруси, лавандула, кедрово дърво и чист мускус",
    deepLinkParam: "strovolos",
  },
  "al-rehab-diwan": {
    id: "al-rehab-diwan",
    type: "perfume",
    nameBg: "Al-Rehab Diwan",
    shortTitleBg: "Diwan • 6 ml Рол-он",
    badgeBg: "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    priceEur: 10,
    priceBgnText: `${formatBgn(10)} лв.`,
    imageFile: "diwan.jpg",
    notesBg: "Топъл ориенталски мускус, кехлибар и фини подправки",
    deepLinkParam: "diwan",
  },
  "al-rehab-blue": {
    id: "al-rehab-blue",
    type: "perfume",
    nameBg: "Al-Rehab Blue",
    shortTitleBg: "Al-Rehab Blue • 6 ml Рол-он",
    badgeBg: "0% АЛКОХОЛ • 6 ML РОЛ-ОН",
    priceEur: 10,
    priceBgnText: `${formatBgn(10)} лв.`,
    imageFile: "al-rehab-blue.jpg",
    notesBg: "Хладна морска свежест, бергамот, амбър и чист мускус",
    deepLinkParam: "blue",
  },
  "hero-musk-collection": {
    id: "hero-musk-collection",
    type: "perfume",
    nameBg: "Колекция Al-Rehab Crown Perfumes",
    shortTitleBg: "7 Арабски Муск Аромата • 6 ml",
    badgeBg: "0% АЛКОХОЛ • КОНЦЕНТРИРАНО МАСЛО",
    priceEur: 10,
    priceBgnText: `${formatBgn(10)} лв.`,
    imageFile: "hero-musk-collection.jpg",
    notesBg: "Стъклено рол-он шишенце 6 ml със сребриста капачка и кутийка",
    deepLinkParam: "perfumes",
  },
  "rug-cream-copper-gold": {
    id: "rug-cream-copper-gold",
    type: "rug",
    nameBg: "Кадифен Килим с Противоплъзгащ Гръб",
    shortTitleBg: "Кадифен Килим • ~70 × 110 см",
    badgeBg: "ПРОТИВОПЛЪЗГАЩ ГРЪБ • МИКРОПЛЮШ",
    priceEur: 15,
    priceBgnText: `${formatBgn(15)} лв.`,
    imageFile: "rug-real-main.jpg",
    extraImages: ["rug-real-detail.jpg", "rug-real-backing.jpg"],
    notesBg: "Мек кремав микроплюш, силиконови точки против хлъзгане и златни ресни",
    deepLinkParam: "rug",
  },
};

export const NUR_PAZAR_AD_CAMPAIGNS: readonly NurPazarAdCampaignPreset[] = [
  {
    id: "musk_collection",
    labelBg: "💧 Колекция Безалкохолни Муск Парфюми Al-Rehab (10 €)",
    topHeadlineBg: "АРАБСКИ МУСК ЗА МАЗАНЕ • 0% АЛКОХОЛ",
    utmCampaign: "musk_collection_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=musk_collection_2d&p=perfumes",
    productIds: ["hero-musk-collection", "al-rehab-choco-musk", "al-rehab-musk-al-madinah"],
    defaultStoryBeatsBg: [
      "В забързаното ежедневие често търсим аромат, който е чист, ненатрапчив и наистина траен.",
      "Обикновените спрейове с алкохол изветряват бързо, но концентрираното парфюмно масло остава с часове.",
      "Едно малко стъклено рол-он шишенце в джоба ти дава свежест и спокойствие през целия ден.",
    ],
    defaultProductBeatsBg: [
      "В Нур Пазар ще откриете седем оригинални безалкохолни муск парфюма за мазане Ал Рехаб от шест милилитра, на ясна цена от десет евро за брой.",
      "Разгледайте ароматите от линка в профила ни Нур Пазар точка ком, с бърза доставка по Еконт и Спиди с опция преглед.",
    ],
    hashtags: "#нурпазар #муск #арабскипарфюм #парфюмбезалкохол #подарък #българия",
  },
  {
    id: "choco_madinah",
    labelBg: "🍫 Choco Musk & Musk Al Madinah — Два Любими Аромата (10 €)",
    topHeadlineBg: "CHOCO MUSK & MUSK AL MADINAH • 10 €",
    utmCampaign: "choco_madinah_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=choco_madinah_2d&p=choco-musk",
    productIds: ["al-rehab-choco-musk", "al-rehab-musk-al-madinah"],
    defaultStoryBeatsBg: [
      "Всеки ден носи различно настроение и заслужава аромат, който му подхожда естествено.",
      "Понякога искаш топлия уют на ванилия и млечен шоколад, а друг път чистата прохлада на бял мускус и сандалово дърво.",
      "И в двата случая само едно леко докосване с рол-она е достатъчно, без капка спирт.",
    ],
    defaultProductBeatsBg: [
      "Шоко Муск и Муск Ал Медина на Ал Рехаб са в стъклени рол-он шишенца от шест милилитра, по десет евро за брой в магазин Нур Пазар.",
      "Поръчайте лесно от линка в профила ни Нур Пазар точка ком с доставка по Еконт или Спиди и преглед преди плащане.",
    ],
    hashtags: "#chocomusk #шокомуск #арабскипарфюм #нурпазар #муск #парфюмибг",
  },
  {
    id: "velvet_rug",
    labelBg: "🕌 Кадифен Килим с Противоплъзгащ Гръб (15 €)",
    topHeadlineBg: "МЕК КАДИФЕН КИЛИМ • ПРОТИВОПЛЪЗГАЩ ГРЪБ",
    utmCampaign: "velvet_rug_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=velvet_rug_2d&p=rug",
    productIds: ["rug-cream-copper-gold"],
    defaultStoryBeatsBg: [
      "Когато се прибереш у дома след дълъг ден, малките детайли създават истинското удобство и тишина.",
      "Всеки знае колко е неприятно тънкото килимче да се плъзга върху гладък паркет, ламинат или плочки.",
      "Затова меката материя отгоре и стабилната основа отдолу правят огромна разлика всеки ден.",
    ],
    defaultProductBeatsBg: [
      "Кадифеният килим в Нур Пазар е със стандартен размер седемдесет на сто и десет сантиметра, мек кремав микроплюш и противоплъзгащ гръб със силиконови точки, на цена петнадесет евро.",
      "Вижте реалните му снимки отблизо в линка в профила ни Нур Пазар точка ком, с изпращане по Еконт и Спиди с преглед.",
    ],
    hashtags: "#нурпазар #килим #сеждаде #дом #уют #подаръкбг",
  },
  {
    id: "gift_combo",
    labelBg: "🎁 Практичен Подарък: Кадифен Килим (15 €) + Муск Рол-он (10 €)",
    topHeadlineBg: "ИДЕЯ ЗА ЧИСТ И ПРАКТИЧЕН ПОДАРЪК",
    utmCampaign: "gift_combo_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=gift_combo_2d",
    productIds: ["rug-cream-copper-gold", "al-rehab-choco-musk", "al-rehab-musk-al-madinah"],
    defaultStoryBeatsBg: [
      "Когато избираме подарък за близък човек или родител, искаме да е нещо, което наистина ще се ползва с радост.",
      "Не поредната вещ, която събира прах на рафта, а нещо меко, чисто и практично за всеки ден.",
      "Съчетанието от уют за дома и нежен безалкохолен аромат винаги оставя топъл спомен.",
    ],
    defaultProductBeatsBg: [
      "В Нур Пазар можете да съчетаете мек кадифен килим с противоплъзгащ гръб за петнадесет евро и оригинален рол-он муск Ал Рехаб за десет евро.",
      "Разгледайте всички налични модели от линка в профила ни Нур Пазар точка ком, с доставка по Еконт и Спиди с опция преглед.",
    ],
    hashtags: "#подарък #идеязаподарък #нурпазар #муск #арабскипарфюм #килим",
  },
  {
    id: "choco_musk_solo",
    labelBg: "🍫 Al-Rehab Choco Musk — Шоколад, Ванилия и Бял Мускус (10 €)",
    topHeadlineBg: "AL-REHAB CHOCO MUSK • 6 ML РОЛ-ОН (10 €)",
    utmCampaign: "choco_musk_solo_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=choco_musk_solo_2d&p=choco-musk",
    productIds: ["al-rehab-choco-musk"],
    defaultStoryBeatsBg: [
      "Има аромати, които веднага носят усещане за топлина, спокойствие и домашен уют.",
      "Вместо остър спиртен облак, нежното парфюмно масло се разгръща меко и естествено върху кожата.",
      "Топли нотки на млечен шоколад, бурбонска ванилия и чист бял мускус остават с теб през целия ден.",
    ],
    defaultProductBeatsBg: [
      "Оригиналният Ал Рехаб Шоко Муск в стъклено рол-он шишенце от шест милилитра без алкохол е наличен в Нур Пазар на цена десет евро.",
      "Поръчайте от линка в профила ни Нур Пазар точка ком с Еконт или Спиди и преглед преди плащане.",
    ],
    hashtags: "#chocomusk #шокомуск #ванилия #арабскипарфюм #нурпазар #парфюм",
  },
  {
    id: "musk_al_madinah_solo",
    labelBg: "🌿 Al-Rehab Musk Al Madinah — Чист Бял Мускус и Сандал (10 €)",
    topHeadlineBg: "MUSK AL MADINAH • 0% АЛКОХОЛ (10 €)",
    utmCampaign: "musk_madinah_solo_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=musk_madinah_solo_2d&p=madinah",
    productIds: ["al-rehab-musk-al-madinah"],
    defaultStoryBeatsBg: [
      "Класическата чистота никога не излиза от мода, особено когато започваш нов ден.",
      "Лекият дървесен тон на сандалово дърво и чист бял мускус създава усещане за свежест и подреденост.",
      "Удобното рол-он шишенце от шест милилитра се побира във всеки джоб и не съдържа капка алкохол.",
    ],
    defaultProductBeatsBg: [
      "Ал Рехаб Муск Ал Медина е наличен в онлайн магазин Нур Пазар в оригинална опаковка на цена десет евро.",
      "Поръчайте бързо от линка в профила ни Нур Пазар точка ком с доставка по Еконт и Спиди с преглед.",
    ],
    hashtags: "#муск #арабскипарфюм #нурпазар #парфюмбезалкохол #свежест #българия",
  },
  {
    id: "zahrat_hawaii_solo",
    labelBg: "🌴 Al-Rehab Zahrat Hawaii — Кокос, Ананас и Мускус (10 €)",
    topHeadlineBg: "ZAHRAT HAWAII • СВЕЖ БЕЗАЛКОХОЛЕН РОЛ-ОН",
    utmCampaign: "zahrat_hawaii_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=zahrat_hawaii_2d&p=hawaii",
    productIds: ["al-rehab-zahrat-hawaii"],
    defaultStoryBeatsBg: [
      "Дори в най-обикновения и сив ден малко слънчево настроение променя цялата атмосфера.",
      "Свежите плодови нотки на кокос, ананас и нежни цветя носят лекота без да бъдат тежки.",
      "Концентрираната безалкохолна формула запазва мекия си аромат от сутринта до вечерта.",
    ],
    defaultProductBeatsBg: [
      "Ал Рехаб Захрат Хавай в стъклено рол-он шишенце от шест милилитра е наличен в Нур Пазар на цена десет евро.",
      "Открийте го в линка в профила ни Нур Пазар точка ком с доставка по Еконт и Спиди с преглед.",
    ],
    hashtags: "#zahrathawaii #кокос #арабскипарфюм #нурпазар #муск #парфюми",
  },
  {
    id: "strovolos_blue_fresh",
    labelBg: "🌊 Свежи Мъжки & Унисекс Аромати: Strovolos & Blue (10 €)",
    topHeadlineBg: "STROVOLOS & BLUE • ЦИТРУС, КЕДЪР И СВЕЖЕСТ",
    utmCampaign: "strovolos_blue_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=strovolos_blue_2d&p=strovolos",
    productIds: ["al-rehab-strovolos", "al-rehab-blue"],
    defaultStoryBeatsBg: [
      "Не всеки харесва сладки аромати — много хора предпочитат чиста, прохладна и свежа линия.",
      "Зелените цитруси, лавандулата, кедровото дърво и морският бергамот дават точно тази бодрост за работния ден.",
      "А когато ароматът е концентрирано масло без спирт, няколко капки с рол-она стигат за цял ден.",
    ],
    defaultProductBeatsBg: [
      "Ал Рехаб Струволос и Ал Рехаб Блу са в шест милилитрови рол-он шишенца без алкохол, по десет евро за брой в Нур Пазар.",
      "Разгледайте ги в линка в профила ни Нур Пазар точка ком с изпращане по Еконт и Спиди с преглед.",
    ],
    hashtags: "#мъжкипарфюм #свежаромат #арабскипарфюм #нурпазар #муск #българия",
  },
  {
    id: "diwan_diala_oriental",
    labelBg: "✨ Ориенталска Класика и Нежност: Diwan & Diala (10 €)",
    topHeadlineBg: "DIWAN & DIALA • ОРИЕНТАЛСКИ МУСК 6 ML",
    utmCampaign: "diwan_diala_2d",
    deepLinkUrl: "https://nurpazar.com/?ref=tiktok&utm_campaign=diwan_diala_2d&p=diwan",
    productIds: ["al-rehab-diwan", "al-rehab-diala"],
    defaultStoryBeatsBg: [
      "Красотата на източната парфюмерия е в нейната мекота и дълбочина без излишна показност.",
      "Диван съчетава топъл кехлибар и благородни дървесини, а Диала носи нежни бели цветя и пудрена ванилия.",
      "Чисти парфюмни масла за мазане в компактна стъклена опаковка, удобна за всеки ден.",
    ],
    defaultProductBeatsBg: [
      "Оригиналните рол-он парфюми Диван и Диала от шест милилитра без алкохол са налични в Нур Пазар по десет евро за брой.",
      "Поръчайте от линка в профила ни Нур Пазар точка ком с доставка по Еконт или Спиди и опция преглед.",
    ],
    hashtags: "#арабскипарфюм #ориенталскипарфюм #муск #нурпазар #подарък #българия",
  },
] as const;

export function getNurPazarCampaignPreset(rawId?: string | null): NurPazarAdCampaignPreset {
  const clean = String(rawId || "").trim().toLowerCase();
  return (
    NUR_PAZAR_AD_CAMPAIGNS.find((c) => c.id === clean) || NUR_PAZAR_AD_CAMPAIGNS[0]
  );
}

// ============================================================================
// STRICT SALAFI HALAL COMMERCIAL AD FIREWALL (Lajnah ad-Da'imah 4/58, IslamQA #327696)
// ============================================================================

const FORBIDDEN_SACRED_IN_COMMERCIAL_AD_RE =
  /(коран|сура\b|аят|хадис|бухари|муслим|тирмизи|навауи|пророк|пратеник|пейгамбер|мухаммед|мухаммад|ﷺ|с\.а\.с\.|саллаллаху|сподвижни|сахаб|ангел|джибрил|садака\s+джария|ахирет|дженет|джанна|джаханнам|таухид|ширк|бид'а|бида|сунна\s+благоухание|по\s+сунната)/iu;

const FORBIDDEN_COMMERCIAL_OATH_OR_TRICK_RE =
  /(валлахи|уаллахи|кълна\s+се|бога\s+ми|ей\s+аллах|само\s+днес|последна\s+бройка|спешно\s+купи|чудодей|100%\s+гарантирано\s+изцеление)/iu;

const FORBIDDEN_HARAM_MEDIA_RE =
  /(музика|песен|мелодия|танц|алкохолен\s+спрей\s+е\s+най-добър)/iu;

export interface SalafiCommercialAdAuditResult {
  valid: boolean;
  violations: string[];
}

/**
 * Verifies that a commercial ad script or caption maintains a 100% wall of separation
 * between sacred Islamic texts (Quran/Hadith/Prophets/religious reward promises) and trade,
 * and contains zero commercial oaths or deceptive urgency tricks.
 */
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
  // Reject any Arabic script inside commercial ad narration/captions so sacred dhikr/ayat are never mixed with sales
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
  storyBeatsBg: [string, string, string];
  productBeatsBg: [string, string];
  fullSpokenScriptBg: string;
  captionBg: string;
  pinnedCommentBg: string;
  auditPassed: boolean;
  usedCustomAi: boolean;
}

export async function buildNurPazarHalalAdScriptPlan(params: {
  campaignId?: string;
  customNote?: string;
}): Promise<NurPazarPreparedAdPlan> {
  const campaign = getNurPazarCampaignPreset(params.campaignId);
  const products = campaign.productIds
    .map((id) => NUR_PAZAR_PRODUCTS[id])
    .filter(Boolean);

  let storyBeatsBg: [string, string, string] = [...campaign.defaultStoryBeatsBg];
  let productBeatsBg: [string, string] = [...campaign.defaultProductBeatsBg];
  let usedCustomAi = false;

  const customNote = String(params.customNote || "").trim();
  if (customNote && process.env.GEMINI_API_KEY) {
    try {
      const prodSummary = products
        .map((p) => `${p.nameBg} (${p.priceEur.toFixed(2)} € / ${p.priceBgnText} — ${p.notesBg})`)
        .join("; ");
      const sysPrompt = `Ти си честен копирайтър за българския онлайн магазин „Нур Пазар“ (nurpazar.com).
Пишеш кратък сценарий за 2D анимирана житейска история + представяне на реален продукт (общо ~50-68 думи, 5 кратки изречения).
ПРОДУКТИ В КАМПАНИЯТА: ${prodSummary}.
ДОСТАВКА: Еконт и Спиди с опция Преглед (доставката е за сметка на купувача). Линкът е в профила: nurpazar.com.

СТРОГИ САЛАФИ ХАЛАЛ ПРАВИЛА ЗА ТЪРГОВСКА РЕКЛАМА (ЗАДЪЛЖИТЕЛНИ):
1. СТРОГО ЗАБРАНЕНО е използването на аяти от Корана, хадиси, името на Пророка, сподвижници, ангели, арабски думи, „по Сунната“, „садака джария“ или каквито и да е религиозни обещания за продажба на стока!
2. СТРОГО ЗАБРАНЕНИ са клетви („Валлахи“, „кълна се“) и фалшиви трикове („само днес“, „последни бройки“).
3. Първите 3 изречения (storyBeats): топла, спокойна ЕЖЕДНЕВНА ЖИТЕЙСКА история (уют у дома, чистота, приятен аромат след работа, внимание към близък човек).
4. Последните 2 изречения (productBeats): точно и честно представяне на продукта с реалната цена в евро (10 евро за муск 6 мл без алкохол / 15 евро за кадифен килим 70 на 110 см с противоплъзгащ гръб) + поръчка от линка в профила nurpazar.com с Еконт и Спиди с преглед.
5. Пиши числата с думи на книжовен български за ясна дикция и без тирета или емоджита в изреченията.

Върни САМО валиден JSON:
{
  "storyBeats": ["Изречение 1", "Изречение 2", "Изречение 3"],
  "productBeats": ["Изречение 4 с точен продукт и цена", "Изречение 5 за линка в профила Нур Пазар точка ком с Еконт и Спиди с преглед"]
}`;

      const raw = await geminiChat(
        "gemini-2.5-flash",
        [
          { role: "system", content: sysPrompt },
          { role: "user", content: `Допълнителен фокус от собственика: ${customNote}` },
        ],
        true,
      );
      const clean = raw.replace(/```json\s*|\s*```/g, "").trim();
      const sIdx = clean.indexOf("{");
      const eIdx = clean.lastIndexOf("}");
      if (sIdx !== -1 && eIdx > sIdx) {
        const parsed = JSON.parse(clean.slice(sIdx, eIdx + 1));
        if (
          Array.isArray(parsed.storyBeats) &&
          parsed.storyBeats.length === 3 &&
          Array.isArray(parsed.productBeats) &&
          parsed.productBeats.length === 2
        ) {
          const candStory = parsed.storyBeats.map((s: any) => String(s || "").trim()) as [
            string,
            string,
            string,
          ];
          const candProd = parsed.productBeats.map((s: any) => String(s || "").trim()) as [
            string,
            string,
          ];
          const joinedCand = [...candStory, ...candProd].join(" ");
          const audit = auditSalafiHalalCommercialAdText(joinedCand);
          if (audit.valid && candStory.every((s) => s.length >= 18) && candProd.every((s) => s.length >= 22)) {
            storyBeatsBg = candStory;
            productBeatsBg = candProd;
            usedCustomAi = true;
          } else {
            console.warn(
              "[nur-pazar-halal-ad] Custom AI script rejected by Salafi Halal Firewall, using audited preset:",
              audit.violations,
            );
          }
        }
      }
    } catch (err) {
      console.warn("[nur-pazar-halal-ad] Custom AI generation skipped, using audited preset:", err);
    }
  }

  const fullSpokenScriptBg = [...storyBeatsBg, ...productBeatsBg].join(" ");
  const finalAudit = auditSalafiHalalCommercialAdText(fullSpokenScriptBg);
  if (!finalAudit.valid) {
    throw new Error(
      `Салафи Халал защитата блокира рекламния скрипт: ${finalAudit.violations.join("; ")}`,
    );
  }

  const priceSummaryLines = products.map(
    (p) => `• ${p.nameBg} — ${p.priceEur.toFixed(2)} € (${p.priceBgnText}) • ${p.notesBg}`,
  );

  const captionBg = [
    `🛍️ НУР ПАЗАР — ${campaign.labelBg.replace(/^[^\p{L}\p{N}]+\s*/u, "")}`,
    "",
    ...priceSummaryLines,
    "📦 Изпращане с Еконт и Спиди с опция Преглед (доставката е за сметка на купувача).",
    "🔗 Поръчайте директно от линка в профила → nurpazar.com",
    "",
    campaign.hashtags,
  ].join("\n");

  const pinnedCommentBg = [
    `Здравейте! Всички налични модели и бърза поръчка с Еконт или Спиди (с опция Преглед) са в линка в профила ни → nurpazar.com`,
    `• Муск парфюми за мазане Al-Rehab (6 ml рол-он, 0% алкохол): 10.00 € (19.56 лв.)`,
    `• Кадифен килим с противоплъзгащ гръб (~70×110 см): 15.00 € (29.34 лв.)`,
  ].join("\n");

  const capAudit = auditSalafiHalalCommercialAdText(captionBg);
  if (!capAudit.valid) {
    throw new Error(`Салафи Халал защитата блокира описанието: ${capAudit.violations.join("; ")}`);
  }

  return {
    campaign,
    products,
    storyBeatsBg,
    productBeatsBg,
    fullSpokenScriptBg,
    captionBg,
    pinnedCommentBg,
    auditPassed: true,
    usedCustomAi,
  };
}

// ============================================================================
// TTS AUDIO + WORD-BOUNDARY ALIGNMENT (0% MUSIC, CLEAN BULGARIAN MALE VOICE)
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
  return 0;
}

function buildFallbackWordTimings(text: string, totalDurSec: number): AdWordTiming[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const weights = tokens.map((w) => {
    let c = 1 + w.replace(/[^\p{L}\p{N}]/gu, "").length * 0.52;
    if (/[.!?]$/.test(w)) c += 3.0;
    else if (/[,;:]$/.test(w)) c += 1.5;
    return c;
  });
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const usable = Math.max(1, totalDurSec - 0.25);
  let acc = 0;
  return tokens.map((word, idx) => {
    const s = 0.08 + (acc / totalW) * usable;
    acc += weights[idx];
    const e = 0.08 + (acc / totalW) * usable;
    return {
      word,
      start: Math.round(s * 1000) / 1000,
      end: Math.round(e * 1000) / 1000,
    };
  });
}

async function synthesizeCleanBulgarianVoiceover(params: {
  spokenText: string;
  workDir: string;
}): Promise<{
  audioPath: string;
  audioDurationSec: number;
  wordTimings: AdWordTiming[];
  usedEdgeTts: boolean;
}> {
  const normalizedText = convertBulgarianDigitsToWordsForTts(params.spokenText);
  const txtFile = path.join(params.workDir, "narration.txt");
  const mp3File = path.join(params.workDir, "narration.mp3");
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
          "--rate=-4%",
          "--pitch=-2Hz",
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
            const lastEnd = Math.max(
              probedDur,
              Number(rawWords[rawWords.length - 1]?.end) || 18,
            );
            wordTimings = buildFallbackWordTimings(params.spokenText, lastEnd);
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
          usedEdgeTts: true,
        };
      }
    } catch (err) {
      console.warn("[nur-pazar-halal-ad] Edge-TTS failed, generating silent fallback audio:", err);
    }
  }

  // Deterministic offline fallback (e.g. sandboxed CI test without internet): silent clean AAC track
  const ffmpeg = resolveFfmpegBin();
  const estDur = Math.max(16, Math.round(params.spokenText.split(/\s+/).length * 0.38));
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
    usedEdgeTts: false,
  };
}

// ============================================================================
// 60FPS CANVAS STORY + LUXURY BOUTIQUE PRODUCT SHOWCASE COMPOSITOR
// ============================================================================

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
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
      // 1. Warm darkened ambient backdrop fill so there are never ugly black bars
      const bgScale = Math.max(w / img.width, h / img.height) * 1.12;
      const bgW = img.width * bgScale;
      const bgH = img.height * bgScale;
      ctx.drawImage(img, x + (w - bgW) / 2, y + (h - bgH) / 2, bgW, bgH);
      ctx.fillStyle = "rgba(28, 21, 16, 0.72)";
      ctx.fillRect(x, y, w, h);

      // 2. Full uncropped product photo centered cleanly on the left-center stage (leaving room for price badge on right)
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

interface CaptionChunk {
  startSec: number;
  endSec: number;
  words: AdWordTiming[];
}

function groupWordsIntoCaptionChunks(words: AdWordTiming[]): CaptionChunk[] {
  const chunks: CaptionChunk[] = [];
  let buf: AdWordTiming[] = [];
  let charCount = 0;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    buf.push(w);
    charCount += w.word.length + 1;
    const endsSentence = /[.!?;:]$/.test(w.word);
    if (buf.length >= 6 || charCount >= 36 || endsSentence || i === words.length - 1) {
      chunks.push({
        startSec: buf[0].start,
        endSec: buf[buf.length - 1].end + 0.18,
        words: buf,
      });
      buf = [];
      charCount = 0;
    }
  }
  for (let i = 0; i < chunks.length - 1; i++) {
    if (chunks[i].endSec > chunks[i + 1].startSec) {
      chunks[i].endSec = chunks[i + 1].startSec;
    }
  }
  return chunks;
}

function buildCommercialSabr2DStoryPlan(params: {
  storyBeatsBg: [string, string, string];
  productBeatsBg: [string, string];
  act2StartSec: number;
  totalDurationSec: number;
}): Sabr2DStoryPlan {
  const { storyBeatsBg, productBeatsBg, act2StartSec, totalDurationSec } = params;
  const beat1End = Number((act2StartSec * 0.34).toFixed(2));
  const beat2End = Number((act2StartSec * 0.68).toFixed(2));
  const beat3End = Number(act2StartSec.toFixed(2));
  const beat4End = Number((act2StartSec + (totalDurationSec - act2StartSec) * 0.54).toFixed(2));

  const worlds: [
    Sabr2DWorldId,
    Sabr2DWorldId,
    Sabr2DWorldId,
    Sabr2DWorldId,
    Sabr2DWorldId,
  ] = [
    "sabr_mountain_ascent",
    "sabr_night_room",
    "sabr_desert_lantern",
    "sabr_opening_arch_doors",
    "sabr_olive_cliff_dawn",
  ];

  const beats: Sabr2DBeatPlan[] = [
    {
      beatIndex: 0,
      startSec: 0,
      endSec: beat1End,
      spokenText: storyBeatsBg[0],
      worldId: worlds[0],
      renderStyle: "cel_outlined",
      action: "walk_suitcase",
      prop: "briefcase",
      kufiColor: "gold",
      cameraMove: "slow_push_in",
      transition: "cut",
      weather: "glow_motes",
    },
    {
      beatIndex: 1,
      startSec: beat1End,
      endSec: beat2End,
      spokenText: storyBeatsBg[1],
      worldId: worlds[1],
      renderStyle: "cel_outlined",
      action: "turn_from_phone",
      prop: "none",
      kufiColor: "gold",
      cameraMove: "parallax_drift",
      transition: "dissolve",
      weather: "glow_motes",
    },
    {
      beatIndex: 2,
      startSec: beat2End,
      endSec: beat3End,
      spokenText: storyBeatsBg[2],
      worldId: worlds[2],
      renderStyle: "cel_outlined",
      action: "lantern_walk",
      prop: "lantern",
      kufiColor: "gold",
      cameraMove: "wide_to_hero",
      transition: "dissolve",
      weather: "stars",
    },
    {
      beatIndex: 3,
      startSec: beat3End,
      endSec: beat4End,
      spokenText: productBeatsBg[0],
      worldId: worlds[3],
      renderStyle: "cel_outlined",
      action: "symbolic_only",
      prop: "none",
      kufiColor: "none",
      cameraMove: "slow_push_in",
      transition: "dissolve",
      weather: "light_rays",
    },
    {
      beatIndex: 4,
      startSec: beat4End,
      endSec: totalDurationSec,
      spokenText: productBeatsBg[1],
      worldId: worlds[4],
      renderStyle: "cel_outlined",
      action: "symbolic_only",
      prop: "none",
      kufiColor: "none",
      cameraMove: "steady_contemplate",
      transition: "dissolve",
      weather: "glow_motes",
    },
  ];

  return {
    version: "sabr_2d_v1",
    totalDurationSec,
    primaryTheme: "nur_pazar_halal_story",
    headerArabic: "", // STRICT: ZERO Arabic religious header on commercial ads!
    beats,
  };
}

function drawTopTransparentBoutiqueBadge(
  ctx: any,
  headlineBg: string,
  tSec: number,
  displayFont: string,
  bodyFont: string,
) {
  // Strictly inside TIKTOK_SAFE_ZONE (y >= 265px, x within 90..920px)
  const enter = easeOutCubic(clamp01(tSec / 0.35));
  const yOffset = (1 - enter) * -14;

  ctx.save();
  ctx.globalAlpha = 0.96 * enter;

  // Top dark espresso pill with warm gold border: НУР ПАЗАР • NURPAZAR.COM
  const pillW = 470;
  const pillH = 48;
  const pillX = 500 - pillW / 2;
  const pillY = 268 + yOffset;

  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 24);
  ctx.fillStyle = "rgba(24, 18, 14, 0.88)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(197, 155, 95, 0.85)";
  ctx.stroke();

  ctx.font = `800 20px ${displayFont}`;
  ctx.fillStyle = "#F5D49B";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("НУР ПАЗАР  •  NURPAZAR.COM", 500, pillY + pillH / 2 + 1);

  // Clean campaign subtitle line right below pill
  if (headlineBg) {
    ctx.font = `700 18px ${bodyFont}`;
    ctx.fillStyle = "rgba(255, 248, 237, 0.86)";
    ctx.fillText(headlineBg, 500, pillY + pillH + 22);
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
  const active = chunks.find((c) => tSec >= c.startSec && tSec <= c.endSec);
  if (!active || active.words.length === 0) return;

  const localT = Math.max(0, tSec - active.startSec);
  const alpha = clamp01(localT / 0.12);
  const riseY = (1 - easeOutCubic(clamp01(localT / 0.18))) * 8;

  // Split chunk words into 1 or 2 balanced lines within safe width 760px (x = 120..880)
  ctx.save();
  const fontSize = isShowcaseAct ? 33 : 38;
  ctx.font = `800 ${fontSize}px ${displayFont}`;

  const lines: AdWordTiming[][] = [];
  let curLine: AdWordTiming[] = [];
  let curWidth = 0;
  const spaceW = ctx.measureText(" ").width;
  const maxW = 750;

  for (const w of active.words) {
    const ww = ctx.measureText(w.word).width;
    if (curLine.length > 0 && curWidth + spaceW + ww > maxW) {
      lines.push(curLine);
      curLine = [w];
      curWidth = ww;
    } else {
      curLine.push(w);
      curWidth += (curLine.length > 1 ? spaceW : 0) + ww;
    }
  }
  if (curLine.length > 0) lines.push(curLine);

  const centerX = 500;
  const baseY = (isShowcaseAct ? 372 : 395) + riseY;
  const lineH = fontSize + 13;

  // Subtle dark scrim behind caption lines for 100% legibility across all worlds
  const boxH = lines.length * lineH + 24;
  drawRoundedRect(ctx, 92, baseY - 28, 816, boxH, 18);
  ctx.fillStyle = isShowcaseAct ? "rgba(20, 15, 11, 0.78)" : "rgba(15, 12, 10, 0.56)";
  ctx.globalAlpha = alpha;
  ctx.fill();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  lines.forEach((lineWords, lineIdx) => {
    const widths = lineWords.map((w) => ctx.measureText(w.word).width);
    const totalLineW =
      widths.reduce((a, b) => a + b, 0) + Math.max(0, lineWords.length - 1) * spaceW;
    let cursorX = centerX - totalLineW / 2;
    const y = baseY + lineIdx * lineH;

    lineWords.forEach((w, wIdx) => {
      const isSpokenNow = tSec >= w.start - 0.04 && tSec <= w.end + 0.08;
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
        ctx.fillStyle = "rgba(197, 155, 95, 0.32)";
        ctx.fill();
      }

      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(12, 9, 7, 0.92)";
      ctx.strokeText(w.word, cursorX, y);

      ctx.fillStyle = isSpokenNow ? "#F7D58B" : "#FFFDF9";
      ctx.fillText(w.word, cursorX, y);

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
  } = params;
  const actLocalT = Math.max(0, tSec - act2StartSec);
  const actDur = Math.max(3, totalDurationSec - act2StartSec);
  const enterAlpha = easeOutCubic(clamp01(actLocalT / 0.42));

  ctx.save();

  // Warm dark espresso backdrop scrim over the living 2D courtyard world
  ctx.fillStyle = `rgba(22, 17, 13, ${(0.64 * enterAlpha).toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  // Strictly obey TIKTOK_SAFE_ZONE: x in [82..918] (clear of right rail x=940+), y in [485..1445] (clear of bottom captions y=1480+)
  const cardLeft = 82;
  const cardWidth = 836; // right edge = 918px (< 940px TikTok right icon rail!)

  // Determine active featured product (rotates smoothly if multiple products, or shows rug 3-photo gallery!)
  const isSingleRug = products.length === 1 && products[0].type === "rug";
  let heroProd = products[0];
  let heroImgKey = heroProd.imageFile;
  let photoStepLabel = heroProd.badgeBg;

  if (isSingleRug && heroProd.extraImages && heroProd.extraImages.length >= 2) {
    const galleryFiles = [heroProd.imageFile, ...heroProd.extraImages];
    const galleryLabels = [
      "1/3 • РЕАЛЕН ИЗГЛЕД (~70 × 110 СМ)",
      "2/3 • МЕК КРЕМАВ МИКРОПЛЮШ И ЗЛАТНИ РЕСНИ",
      "3/3 • ПРОТИВОПЛЪЗГАЩ ГРЪБ СЪС СИЛИКОНОВИ ТОЧКИ",
    ];
    const slotIdx = Math.min(
      galleryFiles.length - 1,
      Math.floor((actLocalT / actDur) * galleryFiles.length),
    );
    heroImgKey = galleryFiles[slotIdx];
    photoStepLabel = galleryLabels[slotIdx] || heroProd.badgeBg;
  } else if (products.length > 1) {
    const slotIdx = Math.min(
      products.length - 1,
      Math.floor((actLocalT / actDur) * products.length),
    );
    heroProd = products[slotIdx];
    heroImgKey = heroProd.imageFile;
    photoStepLabel = heroProd.badgeBg;
  }

  const cardSpring = easeOutBackSoft(clamp01(actLocalT / 0.52));
  const cardY = 492 + (1 - cardSpring) * 42;
  const cardH = 684;

  // Main luxury travertine-espresso showcase card
  ctx.globalAlpha = enterAlpha;
  drawRoundedRect(ctx, cardLeft, cardY, cardWidth, cardH, 28);
  const grad = ctx.createLinearGradient(cardLeft, cardY, cardLeft, cardY + cardH);
  grad.addColorStop(0, "rgba(38, 29, 22, 0.96)");
  grad.addColorStop(1, "rgba(24, 18, 14, 0.98)");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(197, 155, 95, 0.88)";
  ctx.stroke();

  // Top gold accent bar
  drawRoundedRect(ctx, cardLeft + 26, cardY + 20, cardWidth - 52, 42, 12);
  ctx.fillStyle = "rgba(197, 155, 95, 0.18)";
  ctx.fill();
  ctx.font = `800 18px ${displayFont}`;
  ctx.fillStyle = "#F5D49B";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(photoStepLabel, cardLeft + cardWidth / 2, cardY + 41);

  // Real product image frame with gentle 60fps float zoom (uncropped bottle+box for perfumes, full edge-to-edge for wide rug shots)
  const imgX = cardLeft + 26;
  const imgY = cardY + 76;
  const imgW = cardWidth - 52;
  const imgH = 398;
  const subtleZoom = 1.0 + 0.025 * Math.sin(actLocalT * 0.85);
  const loadedHero = loadedImages.get(heroImgKey);
  const useContain = heroProd.type === "perfume" && heroProd.id !== "hero-musk-collection";
  drawCoverImageInRoundedRect(ctx, loadedHero, imgX, imgY, imgW, imgH, 20, subtleZoom, useContain);

  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgba(245, 212, 155, 0.42)";
  drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 20);
  ctx.stroke();

  // Honest Price Pill floating cleanly at bottom-right of image
  const pricePillW = 248;
  const pricePillH = 74;
  const pricePillX = imgX + imgW - pricePillW - 14;
  const pricePillY = imgY + imgH - pricePillH - 14;
  drawRoundedRect(ctx, pricePillX, pricePillY, pricePillW, pricePillH, 16);
  ctx.fillStyle = "rgba(24, 18, 14, 0.94)";
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = "#E7BE7E";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.font = `900 31px ${displayFont}`;
  ctx.fillStyle = "#FFE0A3";
  ctx.fillText(
    `${heroProd.priceEur.toFixed(2)} €`,
    pricePillX + pricePillW / 2,
    pricePillY + 28,
  );
  ctx.font = `700 17px ${bodyFont}`;
  ctx.fillStyle = "rgba(255, 248, 237, 0.86)";
  ctx.fillText(heroProd.priceBgnText, pricePillX + pricePillW / 2, pricePillY + 55);

  // Thumbnail mini-strip when multiple products exist
  if (products.length > 1) {
    const thumbSize = 62;
    const gap = 10;
    products.forEach((p, idx) => {
      const tx = imgX + 14 + idx * (thumbSize + gap);
      const ty = imgY + imgH - thumbSize - 14;
      const tImg = loadedImages.get(p.imageFile);
      drawCoverImageInRoundedRect(ctx, tImg, tx, ty, thumbSize, thumbSize, 12, 1.0);
      ctx.lineWidth = p.id === heroProd.id ? 3 : 1.2;
      ctx.strokeStyle = p.id === heroProd.id ? "#FFE0A3" : "rgba(255,255,255,0.35)";
      drawRoundedRect(ctx, tx, ty, thumbSize, thumbSize, 12);
      ctx.stroke();
    });
  }

  // Product Name + Honest Specs below image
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

  // Honest Delivery & Bio Link CTA Card (inside y = 1196..1430, strictly above y = 1480 bottom caption rail!)
  const ctaDelay = 0.25;
  const ctaEnter = easeOutBackSoft(clamp01((actLocalT - ctaDelay) / 0.48));
  if (ctaEnter > 0.01) {
    const ctaY = 1196 + (1 - ctaEnter) * 28;
    const ctaH = 224;
    ctx.globalAlpha = enterAlpha * clamp01((actLocalT - ctaDelay) / 0.32);

    drawRoundedRect(ctx, cardLeft, ctaY, cardWidth, ctaH, 24);
    ctx.fillStyle = "rgba(28, 21, 16, 0.96)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(197, 155, 95, 0.82)";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = `700 21px ${bodyFont}`;
    ctx.fillStyle = "#F8EFE2";
    ctx.fillText(
      "✦  Еконт & Спиди с опция ПРЕГЛЕД преди плащане  ✦",
      cardLeft + cardWidth / 2,
      ctaY + 42,
    );

    ctx.font = `600 17px ${bodyFont}`;
    ctx.fillStyle = "rgba(226, 210, 188, 0.82)";
    ctx.fillText(
      "(куриерската доставка е за сметка на купувача)",
      cardLeft + cardWidth / 2,
      ctaY + 74,
    );

    // Highlighted Gold Button Banner pointing to Profile Bio Link
    const btnX = cardLeft + 34;
    const btnY = ctaY + 106;
    const btnW = cardWidth - 68;
    const btnH = 92;
    const pulse = 0.5 + 0.5 * Math.sin(actLocalT * 3.1);

    drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 18);
    const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY);
    btnGrad.addColorStop(0, "#B8894A");
    btnGrad.addColorStop(0.5, "#DFB574");
    btnGrad.addColorStop(1, "#B8894A");
    ctx.fillStyle = btnGrad;
    ctx.fill();

    ctx.lineWidth = 2 + pulse * 1.2;
    ctx.strokeStyle = "#FFF2D6";
    ctx.stroke();

    ctx.font = `900 25px ${displayFont}`;
    ctx.fillStyle = "#19120C";
    ctx.fillText("ПОРЪЧАЙ ОТ ЛИНКА В ПРОФИЛА", cardLeft + cardWidth / 2, btnY + 33);

    ctx.font = `800 22px ${displayFont}`;
    ctx.fillStyle = "#2C1E12";
    ctx.fillText("nurpazar.com  •  Муск 10 € | Килими 15 €", cardLeft + cardWidth / 2, btnY + 66);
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
  plan: NurPazarPreparedAdPlan;
  usedEdgeTts: boolean;
}

export async function renderNurPazarHalalStoryAdToMp4(params: {
  campaignId?: string;
  customNote?: string;
  outputDir: string;
  filePrefix?: string;
  fps?: 30 | 60;
  onProgress?: (pct: number) => void;
}): Promise<RenderNurPazarHalalAdResult> {
  const fps = params.fps || 60;
  await fsp.mkdir(params.outputDir, { recursive: true });
  const workDir = await fsp.mkdtemp(path.join(os.tmpdir(), "nur-pazar-2d-ad-"));

  try {
    // 1. Build & Audit 100% Salafi Halal Commercial Story Plan (0% Quran/Hadith, 0% oaths)
    const adPlan = await buildNurPazarHalalAdScriptPlan({
      campaignId: params.campaignId,
      customNote: params.customNote,
    });

    // 2. Synthesize Clean Bulgarian Male Voiceover (0% music) + Word Timings
    const ttsRes = await synthesizeCleanBulgarianVoiceover({
      spokenText: adPlan.fullSpokenScriptBg,
      workDir,
    });

    const totalDurationSec = Number((ttsRes.audioDurationSec + 1.15).toFixed(2));
    const storyWordCount = adPlan.storyBeatsBg.join(" ").split(/\s+/).filter(Boolean).length;
    const act2Word = ttsRes.wordTimings[Math.min(ttsRes.wordTimings.length - 1, storyWordCount)];
    const act2StartSec = act2Word
      ? Math.max(6.5, Math.min(totalDurationSec - 6.0, act2Word.start - 0.15))
      : Number((totalDurationSec * 0.58).toFixed(2));

    const sabrStoryPlan = buildCommercialSabr2DStoryPlan({
      storyBeatsBg: adPlan.storyBeatsBg,
      productBeatsBg: adPlan.productBeatsBg,
      act2StartSec,
      totalDurationSec,
    });
    const captionChunks = groupWordsIntoCaptionChunks(ttsRes.wordTimings);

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

    // 4. Stream 1080×1920 @ 60fps RGBA frames directly into FFmpeg + Mux clean voiceover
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
    const offscreenFactory = (w: number, h: number) => canvasMod.createCanvas(w, h);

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
      "-c:v",
      "libx264",
      "-tag:v",
      "avc1",
      "-preset",
      "fast",
      "-crf",
      "18",
      "-profile:v",
      "high",
      "-level",
      "4.2",
      "-pix_fmt",
      "yuv420p",
      "-colorspace",
      "bt709",
      "-color_trc",
      "bt709",
      "-color_primaries",
      "bt709",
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
            const isSpoken = ttsRes.wordTimings.some(
              (w) => tSec >= w.start && tSec <= w.end,
            );
            const voiceEnergy = isSpoken ? 0.68 : 0.16;

            // Render Pure 2D @sabr.stories4 living background + faceless 2D character (Act 1)
            renderSabr2DWorldFrame(
              ctx,
              sabrStoryPlan,
              tSec,
              voiceEnergy,
              offscreenFactory,
            );

            const inShowcaseAct = tSec >= act2StartSec;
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
              });
            }

            // Always render transparent top Nur Pazar boutique badge from 0.0s + synced Bulgarian captions
            drawTopTransparentBoutiqueBadge(
              ctx,
              adPlan.campaign.topHeadlineBg,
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

    // 5. Mux clean voiceover MP3/M4A with 1080p60 H.264 stream (-c:v copy, 0% background music!)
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
        "44100",
        "-t",
        String(totalDurationSec),
        "-movflags",
        "+faststart",
        finalMp4Path,
      ],
      { timeout: 45000 },
    );

    const metadataText = [
      `МАГАЗИН: НУР ПАЗАР (https://nurpazar.com)`,
      `КАМПАНИЯ: ${adPlan.campaign.labelBg}`,
      `САЛАФИ ХАЛАЛ ОДИТ: 100% ИЗПЪЛНЕН (0% Коран/Хадис в реклама • 0% Музика • 0% Лица • 0% Клетви)`,
      `ПРОСЛЕДЯВАЩ ЛИНК ЗА TIKTOK БИО: ${adPlan.campaign.deepLinkUrl}`,
      "",
      "=== TIKTOK ОПИСАНИЕ И ХАШТАГОВЕ ===",
      adPlan.captionBg,
      "",
      "=== ПЪРВИ ЗАКАЧЕН КОМЕНТАР ===",
      adPlan.pinnedCommentBg,
      "",
      "=== ОЗВУЧЕН ТЕКСТ (100% БЪЛГАРСКИ ГЛАС БЕЗ МУЗИКА) ===",
      adPlan.fullSpokenScriptBg,
    ].join("\n");
    await fsp.writeFile(captionPath, metadataText, "utf-8");

    if (params.onProgress) params.onProgress(100);
    const stat = await fsp.stat(finalMp4Path);

    return {
      mp4Path: finalMp4Path,
      coverPath,
      captionPath,
      durationSec: totalDurationSec,
      fps,
      sizeMb: Number((stat.size / (1024 * 1024)).toFixed(2)),
      plan: adPlan,
      usedEdgeTts: ttsRes.usedEdgeTts,
    };
  } finally {
    await fsp.rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}
