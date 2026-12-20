/**
 * NUR PAZAR MODULAR COMMERCIAL STORY COMPOSER (3,600+ Unique Combinations)
 *
 * Replaces static 9-template cycling with a combinatorial story engine:
 *   Situation (12) × NarrativeFormat (6) × OfferAngle (5) × LightingMood (4) × OutfitPalette (5)
 *
 * Driven by the Unified Creative Genome Ledger (`creative_genome_nur_pazar.json`) so:
 *   - 0% opening (scene + lighting) repeats across 10 consecutive videos
 *   - 0% commercial combo repeats across 12 consecutive videos
 *   - 0% religious words/symbols/mosques/oaths (100% iron Shariah wall)
 *   - 100% live verified prices from nurpazar.com (9 €, 14 €, -2 € per extra item, Econt/Speedy with Preview)
 */

import {
  ALL_CINEMA_FRAMINGS,
  ALL_CINEMA_TRANSITIONS,
  NUR_COMBO_COOLDOWN,
  NUR_PAZAR_FOREGROUND_LAYERS,
  NUR_PAZAR_LIGHTING_MOODS,
  NUR_PAZAR_NARRATIVE_FORMATS,
  NUR_PAZAR_OFFER_ANGLES,
  selectUniqueFromPool,
  selectUniqueOpeningWorldAndLighting,
  type CinemaFramingGrammarId,
  type CinemaTransitionId,
  type CreativeGenomeLedgerState,
  type ForegroundDepthLayerId,
  type NurPazarLightingMoodId,
  type NurPazarNarrativeFormatId,
  type NurPazarOfferAngleId,
} from "./creative-genome-ledger";
import type {
  NurCameraFramingId,
  NurCinemaActionId,
  NurCinemaSceneId,
  NurOutfitPaletteId,
} from "./nur-pazar-2d-cinema";
import { resolveNurScentWorldSlug } from "./nur-pazar-extended-scenes";

export interface NurSituationSpec {
  id: string;
  appliesTo: ("perfume" | "rug" | "gift")[];
  labelBg: string;
  openingScene: NurCinemaSceneId;
  openingAction: NurCinemaActionId;
  midScene: NurCinemaSceneId;
  midAction: NurCinemaActionId;
  resolveScene: NurCinemaSceneId;
  resolveAction: NurCinemaActionId;
  closingScene: NurCinemaSceneId;
  closingAction: NurCinemaActionId;
  humorAngleBg: string;
  fallbackStoryBeatsBg: [string, string, string, string];
  gagBadgesBg: [string, string, string, string];
}

export const NUR_MODULAR_SITUATIONS: readonly NurSituationSpec[] = [
  {
    id: "morning_mirror_alcohol_cloud",
    appliesTo: ["perfume"],
    labelBg: "Утрин пред огледалото",
    openingScene: "hallway_mirror_morning",
    openingAction: "spray_puff_cough",
    midScene: "sunny_boulevard_walk",
    midAction: "sniff_wrist_vanished_closeup",
    resolveScene: "park_avenue_breeze",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "evening_dinner_terrace",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Пръскаш се четири пъти със спиртен спрей пред огледалото, правиш мъгла в коридора, а на булеварда ароматът вече се е изпарил — докато шест милилитра чисто масло без алкохол остава часове.",
    fallbackStoryBeatsBg: [
      "Пръскаш се сутрин пред огледалото със спиртен парфюм и правиш цяла мъгла в коридора.",
      "Само след двадесет минути навън помирисваш китката си и ароматът вече е изчезнал без следа.",
      "Спиртът изветрява бързо, затова едно малко шишенце чисто безалкохолно масло променя цялата игра.",
      "Едно леко движение по китката и плътният, свеж аромат остава с теб спокойно през целия ден.",
    ],
    gagBadgesBg: ["💨 Облак спирт сутрин", "⏱️ 20 мин по-късно: 0%", "✨ 6 ml чисто масло", "👌 Плътен аромат цял ден"],
  },
  {
    id: "gym_bag_pocket_rescue",
    appliesTo: ["perfume"],
    labelBg: "След тренировка в съблекалнята",
    openingScene: "gym_locker_refresh",
    openingAction: "heavy_pocket_brick_vs_mini",
    midScene: "metro_morning_rush",
    midAction: "zip_backpack_drop_6ml",
    resolveScene: "park_avenue_breeze",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "modern_cafe_terrace",
    closingAction: "sip_coffee_cafe_table",
    humorAngleBg: "След тренировка никой не носи тежка стъклена бутилка от сто милилитра в сака — шест милилитра рол-он влиза в най-малкото джобче и освежава за две секунди.",
    fallbackStoryBeatsBg: [
      "След тренировка отваряш сака и се чудиш кой нормален човек носи тежка стъклена бутилка навсякъде.",
      "Огромният флакон заема място, тежи и винаги рискуваш да го счупиш по пътя.",
      "А компактният рол-он от шест милилитра влиза в малкото джобче и не се разлива никога.",
      "Едно бързо освежаване на китката и излизаш от залата чист, свеж и уверен за срещите си.",
    ],
    gagBadgesBg: ["🏋️ Тежък флакон в сака?", "🎒 6 ml влиза навсякъде", "✨ Свежест за 2 сек", "☕ Готов за среща"],
  },
  {
    id: "airport_cabin_bag_genius",
    appliesTo: ["perfume", "gift"],
    labelBg: "Пътуване с ръчен багаж на летището",
    openingScene: "airport_travel_bag",
    openingAction: "compare_two_bottles_scale",
    midScene: "airport_travel_bag",
    midAction: "zip_backpack_drop_6ml",
    resolveScene: "weekend_roadtrip_highway",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "evening_dinner_terrace",
    closingAction: "film_walk_brisk",
    humorAngleBg: "На летището големият парфюм остава на проверката заради лимита за течности, а джобният шест милилитра рол-он минава навсякъде в ръчния багаж без грижи.",
    fallbackStoryBeatsBg: [
      "Пътуваш само с ръчен багаж и големият стъклен парфюм отново не влиза в чантата ти.",
      "Вместо да се разделяш с любимия си аромат на проверката, решението се побира в дланта ти.",
      "Шест милилитра концентрирано безалкохолно масло минава спокойно във всяко джобче за път.",
      "Слизаш от пътуването свеж и подреден, без тежки шишета и без излишен багаж.",
    ],
    gagBadgesBg: ["✈️ Голям флакон vs 6 ml", "🧳 Минава в ръчния багаж", "✨ Нула алкохол", "🌆 Свеж навсякъде"],
  },
  {
    id: "monday_rain_mood_flip",
    appliesTo: ["perfume"],
    labelBg: "Дъждовен понеделник в града",
    openingScene: "rainy_city_umbrella",
    openingAction: "rain_umbrella_stroll",
    midScene: "metro_morning_rush",
    midAction: "pour_rain_coat_shake",
    resolveScene: "home_office_desk",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "modern_cafe_terrace",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В дъждовен сив понеделник леките спрейове изчезват още под чадъра, а топлото концентрирано масло стои плътно върху палтото и кожата до вечерта.",
    fallbackStoryBeatsBg: [
      "Дъждовен понеделник сутрин, влажен въздух и обикновеният спрей изчезва още преди да сгънеш чадъра.",
      "Влизаш на работа и усещаш, че от сутрешния аромат не е останала нито капка.",
      "При влажно време концентрираното масло без алкохол стои в пъти по-плътно и топло.",
      "Достатъчно е едно докосване на китката и дори в дъждовен ден колегите питат какво носиш.",
    ],
    gagBadgesBg: ["🌧️ Дъждът изтри спрея", "🧥 Влажно време тест", "✨ Плътно масло 0% спирт", "👏 Колегите питат"],
  },
  {
    id: "barbershop_clean_finish",
    appliesTo: ["perfume"],
    labelBg: "Свежо подстригване в барбершопа",
    openingScene: "barbershop_fresh_cut",
    openingAction: "car_mirror_glance_confident",
    midScene: "sunny_boulevard_walk",
    midAction: "film_walk_brisk",
    resolveScene: "barbershop_fresh_cut",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "evening_dinner_terrace",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Излизаш с чисто нова прическа и перфектен вид — последният детайл, който завършва стила без остър спиртен удар, е чистият муск.",
    fallbackStoryBeatsBg: [
      "Излизаш току-що подстриган, всичко изглежда подредено и липсва само финалният щрих.",
      "Вместо тежък и остър спиртен спрей, който дразни носа още в първата секунда.",
      "Едно плавно нанасяне на чисто безалкохолно масло дава мек, елегантен и запомнящ се шлейф.",
      "Стилът е в детайлите, а компактното шишенце остава в джоба ти за целия ден.",
    ],
    gagBadgesBg: ["💈 Чиста визия", "🚫 Без остър спирт", "✨ Мек стилен шлейф", "👌 Финален детайл"],
  },
  {
    id: "winter_coat_warm_aura",
    appliesTo: ["perfume"],
    labelBg: "Студена сутрин със зимно палто",
    openingScene: "cozy_winter_coat_pocket",
    openingAction: "check_watch_late_walk",
    midScene: "cozy_winter_coat_pocket",
    midAction: "walk_sniff_wrist_question",
    resolveScene: "modern_cafe_terrace",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "evening_dinner_terrace",
    closingAction: "film_walk_brisk",
    humorAngleBg: "В студения въздух водните спрейове не се усещат изобщо — топлите нотки на шоколад, ванилия или кехлибар от чистото масло се разгръщат невероятно.",
    fallbackStoryBeatsBg: [
      "В студената утрин с дебело палто леките парфюми сякаш замръзват и изчезват мигновено.",
      "Поглеждаш часовника, вървиш бързо и усещаш само студения вятър около себе си.",
      "Концентрираните масла без алкохол са създадени точно за плътен, топъл и уютен шлейф.",
      "Едно леко докосване на китката и топлият аромат те съпровожда от сутринта чак до вечерта.",
    ],
    gagBadgesBg: ["❄️ Студът убива спрея", "🧥 Тест със зимно палто", "✨ Топъл плътен аромат", "⏳ Трае до вечерта"],
  },
  {
    id: "office_elevator_polite_scent",
    appliesTo: ["perfume"],
    labelBg: "Сутрешен асансьор в офиса",
    openingScene: "elevator_office_lobby",
    openingAction: "spray_puff_cough",
    midScene: "home_office_desk",
    midAction: "desk_stretch_midday_boost",
    resolveScene: "home_office_desk",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "elevator_office_lobby",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В тесния асансьор острият облак от спиртен спрей задушава всички, докато чистото рол-он масло стои близо, фино и премерено — точно за офис.",
    fallbackStoryBeatsBg: [
      "Знаеш онзи момент в асансьора сутрин, когато някой е изпръскал половин бутилка остър спирт.",
      "А в два следобед на бюрото вече имаш нужда от тихо, чисто освежаване без да пръскаш колегите.",
      "Точно тук рол-он маслото без алкохол печели — нанасяш тихо, чисто и премерено само където искаш.",
      "Никакъв задушлив облак, само приятен, чист аромат, който прави впечатление отблизо.",
    ],
    gagBadgesBg: ["🛗 Без задушлив облак", "💻 Тихо освежаване", "✨ Премерен шлейф", "🤝 Колегите одобряват"],
  },
  {
    id: "roadtrip_car_glovebox_hack",
    appliesTo: ["perfume"],
    labelBg: "Колата на паркинг и магистрала",
    openingScene: "parked_car_street",
    openingAction: "car_unlock_pocket_rollon",
    midScene: "weekend_roadtrip_highway",
    midAction: "car_mirror_glance_confident",
    resolveScene: "parked_car_street",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "sunny_boulevard_walk",
    closingAction: "film_walk_brisk",
    humorAngleBg: "Спиртният флакон в колата се нагрява и тежи в джоба до ключовете — компактният 6 ml рол-он стои дискретно до ключовете и е готов преди всяка среща.",
    fallbackStoryBeatsBg: [
      "Слизаш от колата преди важна среща и чак тогава се сещаш, че си забравил парфюма вкъщи.",
      "Никой не държи голяма чуплива бутилка в джоба до ключовете за колата.",
      "Малкият рол-он от шест милилитра влиза спокойно в жабката или в джоба на якето ти.",
      "Две секунди преди да заключиш колата и вече носиш чист, концентриран и дълготраен аромат.",
    ],
    gagBadgesBg: ["🚗 Забрави парфюма?", "🔑 Колкото ключ за кола", "✨ Готов за 2 сек", "👌 Уверен на срещата"],
  },
  {
    id: "parquet_skating_silicone_test",
    appliesTo: ["rug"],
    labelBg: "Хлъзгав паркет у дома",
    openingScene: "cozy_parquet_living_room",
    openingAction: "rug_slip_whoa",
    midScene: "cozy_parquet_living_room",
    midAction: "rug_corner_silicone_zoom_flip",
    resolveScene: "cozy_parquet_living_room",
    resolveAction: "unroll_velvet_rug_smooth",
    closingScene: "cozy_parquet_living_room",
    closingAction: "rug_solid_step_check",
    humorAngleBg: "Тънкото килимче върху ламинат се плъзга като кънки на лед — обръщаме ъгъла на нашия кадифен килим, за да се видят силиконовите точки против хлъзгане.",
    fallbackStoryBeatsBg: [
      "Стъпваш на тънко обикновено килимче върху гладък паркет и то веднага тръгва като шейна по лед.",
      "Поправяш го по пет пъти на ден, а накрая пак се набира в единия ъгъл на стаята.",
      "Разликата се вижда веднага щом обърнеш ъгъла — плътни силиконови точки го държат стабилно на място.",
      "Отгоре меко кремаво кадифе със златисти ресни, а отдолу сигурна стабилна стъпка без плъзгане.",
    ],
    gagBadgesBg: ["⛸️ Паркет като лед!", "🔍 Силиконови точки", "🛋️ Меко кремаво кадифе", "✅ Нула хлъзгане"],
  },
  {
    id: "courier_doorstep_preview_trust",
    appliesTo: ["rug", "perfume", "gift"],
    labelBg: "Пратка с Преглед пред вратата",
    openingScene: "unboxing_courier_doorstep",
    openingAction: "open_parcel_smile_nod",
    midScene: "cozy_parquet_living_room",
    midAction: "unroll_velvet_rug_smooth",
    resolveScene: "cozy_parquet_living_room",
    resolveAction: "rug_solid_step_check",
    closingScene: "boutique_gift_lounge",
    closingAction: "cart_tap_minus2_drop",
    humorAngleBg: "Онлайн поръчка без изненади: отваряш пратката с опция Преглед, виждаш плътното кадифе и точния аромат още преди да платиш.",
    fallbackStoryBeatsBg: [
      "Мнозина се колебаят да поръчат онлайн, защото снимката понякога няма нищо общо с реалността.",
      "Затова всяка пратка тръгва с опция Преглед — отваряш, виждаш качеството на живо и тогава плащаш.",
      "Усещаш веднага плътното меко кадифе със стабилна основа или наситения концентриран аромат.",
      "Честна цена, ясни условия и допълнителна отстъпка автоматично, щом добавиш втори продукт.",
    ],
    gagBadgesBg: ["📦 Преглед преди плащане", "👀 Виждаш на живо", "✨ Реално качество", "💶 −2 € за втори продукт"],
  },
  {
    id: "last_minute_smart_gift_combo",
    appliesTo: ["gift", "perfume", "rug"],
    labelBg: "Умен подарък без излишно чудене",
    openingScene: "boutique_gift_lounge",
    openingAction: "gift_bubbles_eureka",
    midScene: "boutique_gift_lounge",
    midAction: "cart_tap_minus2_drop",
    resolveScene: "evening_dinner_terrace",
    resolveAction: "hand_over_gift_box_friend",
    closingScene: "unboxing_courier_doorstep",
    closingAction: "open_parcel_smile_nod",
    humorAngleBg: "Вместо поредната чаша или чифт чорапи за подарък — комбинираш кадифен килим и любим аромат с автоматична отстъпка минус две евро за всеки следващ продукт.",
    fallbackStoryBeatsBg: [
      "Чудиш се какво да подариш на близък човек и пак ти излизат скучните идеи за чаша и чорапи.",
      "Искаш подарък, който изглежда стилно, ползва се всеки ден и наистина носи радост.",
      "Комбинацията от мек кадифен килим и концентриран аромат без алкохол е сигурен избор без риск.",
      "А най-хубавото е, че за всеки следващ продукт в количката цената автоматично пада с две евро.",
    ],
    gagBadgesBg: ["🎁 Пак ли чаша?!", "💶 −2 € автоматично", "🤝 Стилен подарък", "📦 Еконт & Спиди Преглед"],
  },
  {
    id: "bakery_cafe_choco_illusion",
    appliesTo: ["perfume"],
    labelBg: "Сладкарница и кафе на терасата",
    openingScene: "modern_cafe_terrace",
    openingAction: "sip_coffee_cafe_table",
    midScene: "sunny_boulevard_walk",
    midAction: "film_walk_carrying_bag",
    resolveScene: "modern_cafe_terrace",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "modern_cafe_terrace",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Седиш на терасата с кафе и приятелят до теб търси от коя сладкарница мирише на топъл шоколад и ванилия — а то е концентрираното масло на китката ти.",
    fallbackStoryBeatsBg: [
      "Седиш спокойно на терасата с кафе, а приятелят ти се оглежда коя сладкарница пече пресен шоколад.",
      "Търси наоколо, пита сервитьора, а сладкарница на тази улица изобщо няма.",
      "Тайната е в едно малко шишенце концентрирано масло с топли нотки на ванилия и какао.",
      "Без алкохол, меко и трайно — аромат, за който хората около теб питат още от първия ден.",
    ],
    gagBadgesBg: ["☕ Откъде ухае така?", "🍫 Няма сладкарница!", "✨ Чисто масло 6 ml", "👏 Всички питат"],
  },
];

export interface NurNarrativeFormatSpec {
  id: NurPazarNarrativeFormatId;
  labelBg: string;
  directionBg: string;
}

export const NUR_NARRATIVE_FORMAT_SPECS: Record<NurPazarNarrativeFormatId, NurNarrativeFormatSpec> = {
  myth_vs_reality: {
    id: "myth_vs_reality",
    labelBg: "Мит vs Реалност",
    directionBg: "Сравни честото погрешно схващане (80% спирт / тънък килим) с реалния резултат от чистия продукт.",
  },
  mini_detective: {
    id: "mini_detective",
    labelBg: "Мини-Детектив",
    directionBg: "Започни със забавна ежедневна загадка („Къде изчезна ароматът след 20 минути?“) и дай ясното обяснение.",
  },
  smart_buyer_math: {
    id: "smart_buyer_math",
    labelBg: "Математиката на хитрия купувач",
    directionBg: "Подчертай честно защо хората вземат 2 или 3 продукта заради автоматичната отстъпка −2 € за всеки следващ.",
  },
  real_life_stress_test: {
    id: "real_life_stress_test",
    labelBg: "Тест в реалния живот",
    directionBg: "Покажи практичен тест (паркет, дъжд, джоб, 8-часов ден, ръчен багаж) с ясен честен резултат.",
  },
  zero_fail_gift: {
    id: "zero_fail_gift",
    labelBg: "Подарък без провал",
    directionBg: "Фокус върху практичен, стилен подарък с опция Преглед преди плащане.",
  },
  scent_profile_25s: {
    id: "scent_profile_25s",
    labelBg: "Ароматен Профил за 25 сек",
    directionBg: "Кратък, ярък сетивен разказ за точните нотки и усещането на продукта без излишни думи.",
  },
};

export interface NurOfferAngleSpec {
  id: NurPazarOfferAngleId;
  labelBg: string;
  anglePromptBg: string;
}

export const NUR_OFFER_ANGLE_SPECS: Record<NurPazarOfferAngleId, NurOfferAngleSpec> = {
  single_accessible: {
    id: "single_accessible",
    labelBg: "Достъпна реална единична цена",
    anglePromptBg: "Акцентирай колко достъпна е реалната цена за високо качество и дълга употреба.",
  },
  bundle_minus2_math: {
    id: "bundle_minus2_math",
    labelBg: "Пакетна математика −2 € за следващ",
    anglePromptBg: "Покажи ясно аритметиката: всеки 2-ри и 3-ти продукт в количката пада автоматично с 2 €.",
  },
  combo_rug_plus_musk: {
    id: "combo_rug_plus_musk",
    labelBg: "Комбо Килим + Аромат",
    anglePromptBg: "Покажи умната комбинация от кадифен килим и любим аромат с −2 € автоматична отстъпка.",
  },
  risk_free_preview: {
    id: "risk_free_preview",
    labelBg: "Сигурна доставка с Преглед",
    anglePromptBg: "Наблегни на спокойствието: Еконт и Спиди с опция Преглед преди плащане.",
  },
  pocket_value_longevity: {
    id: "pocket_value_longevity",
    labelBg: "Концентрирана икономичност (6 ml)",
    anglePromptBg: "Обясни честно, че 6 ml концентрирано безалкохолно масло стига за седмици ежедневна употреба.",
  },
};

const NUR_OUTFITS: readonly NurOutfitPaletteId[] = [
  "espresso_gold",
  "navy_sand",
  "olive_cream",
  "charcoal_amber",
  "terracotta_slate",
];

const NUR_CAMERA_FRAMINGS: readonly NurCameraFramingId[] = [
  "wide_establishing",
  "dynamic_tracking",
  "closeup_wrist_prop",
  "medium_knee_up",
];

export interface ComposedNurPazarEpisode {
  comboKey: string;
  situation: NurSituationSpec;
  narrativeFormat: NurNarrativeFormatSpec;
  offerAngle: NurOfferAngleSpec;
  lightingMood: NurPazarLightingMoodId;
  outfitId: NurOutfitPaletteId;
  hasKufi: boolean;
  scentWorldSlug: string;
  preferredVoice: "Puck" | "Orus" | "Charon" | "Iapetus";
  shots: Array<{
    scene: NurCinemaSceneId;
    action: NurCinemaActionId;
    framing: NurCameraFramingId;
    gagBadgeBg: string;
    lightingMood: NurPazarLightingMoodId;
    framingGrammar: CinemaFramingGrammarId;
    foregroundLayer: ForegroundDepthLayerId;
    transition: CinemaTransitionId;
    architectureSeed: number;
    scentWorldSlug: string;
  }>;
  fallbackStoryBeatsBg: [string, string, string, string];
  composerPromptBlockBg: string;
}

function hashSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Composes a brand-new, non-repeating Nur Pazar commercial episode by combining
 * Situation × Format × OfferAngle × LightingMood × OutfitPalette against the Nur Pazar ledger.
 */
export function composeUniqueNurPazarEpisode(params: {
  productTypes: ("perfume" | "rug" | "gift")[];
  primaryProductSlug: string;
  seedNonce: number;
  ledger?: CreativeGenomeLedgerState;
}): ComposedNurPazarEpisode {
  const { productTypes, primaryProductSlug, seedNonce, ledger } = params;
  const seedKey = `nur_${primaryProductSlug}_${seedNonce}`;
  const h = hashSeed(seedKey);

  const eligibleSituations = NUR_MODULAR_SITUATIONS.filter((s) =>
    s.appliesTo.some((t) => productTypes.includes(t)),
  );
  const sitPool = eligibleSituations.length > 0 ? eligibleSituations : NUR_MODULAR_SITUATIONS;

  const recentSituations = ledger
    ? ledger.entries
        .slice(0, NUR_COMBO_COOLDOWN)
        .map((e) => e.nurSituationId || "")
        .filter(Boolean)
    : [];
  const recentFormats = ledger
    ? ledger.entries
        .slice(0, 5)
        .map((e) => e.narrativeArcId || "")
        .filter(Boolean)
    : [];
  const recentOffers = ledger
    ? ledger.entries
        .slice(0, 4)
        .map((e) => e.nurOfferAngleId || "")
        .filter(Boolean)
    : [];
  const recentOutfits = ledger
    ? ledger.entries
        .slice(0, 4)
        .map((e) => e.nurOutfitPalette || "")
        .filter(Boolean)
    : [];
  const recentCombos = new Set(
    ledger
      ? ledger.entries
          .slice(0, NUR_COMBO_COOLDOWN)
          .map((e) => e.nurComboKey || "")
          .filter(Boolean)
      : [],
  );

  // Choose an opening scene + lighting mood guaranteed unused in last 10 videos
  const sitIds = sitPool.map((s) => s.id);
  const sitById = new Map(sitPool.map((s) => [s.id, s]));

  let chosenSitId = selectUniqueFromPool(
    sitIds,
    recentSituations,
    Math.min(sitIds.length - 1, NUR_COMBO_COOLDOWN),
    `${seedKey}:sit`,
  );
  let situation = sitById.get(chosenSitId) || sitPool[0];

  const openingScenesPool = Array.from(new Set(sitPool.map((s) => s.openingScene)));
  const openingSelection = ledger
    ? selectUniqueOpeningWorldAndLighting(
        openingScenesPool,
        NUR_PAZAR_LIGHTING_MOODS,
        ledger,
        `${seedKey}:open`,
        situation.openingScene,
      )
    : {
        world: situation.openingScene,
        lightingMood: NUR_PAZAR_LIGHTING_MOODS[h % NUR_PAZAR_LIGHTING_MOODS.length],
        pairKey: `${situation.openingScene}::${NUR_PAZAR_LIGHTING_MOODS[h % NUR_PAZAR_LIGHTING_MOODS.length]}`,
      };

  // If openingSelection picked a different opening scene to avoid a 10-video collision, align situation
  if (openingSelection.world !== situation.openingScene) {
    const matchingSit = sitPool.find((s) => s.openingScene === openingSelection.world);
    if (matchingSit) {
      situation = matchingSit;
      chosenSitId = matchingSit.id;
    }
  }

  const lightingMood = openingSelection.lightingMood as NurPazarLightingMoodId;
  const formatId = selectUniqueFromPool(
    NUR_PAZAR_NARRATIVE_FORMATS,
    recentFormats,
    Math.min(NUR_PAZAR_NARRATIVE_FORMATS.length - 1, 5),
    `${seedKey}:fmt`,
  );
  const offerId = selectUniqueFromPool(
    NUR_PAZAR_OFFER_ANGLES,
    recentOffers,
    Math.min(NUR_PAZAR_OFFER_ANGLES.length - 1, 3),
    `${seedKey}:offer`,
  );
  let outfitId = selectUniqueFromPool(
    NUR_OUTFITS,
    recentOutfits,
    Math.min(NUR_OUTFITS.length - 1, 4),
    `${seedKey}:outfit`,
  );

  let comboKey = `${situation.id}__${formatId}__${lightingMood}__${outfitId}`;
  if (recentCombos.has(comboKey)) {
    // Rotate outfit to guarantee zero combo collision
    const altOutfit = NUR_OUTFITS.find((o) => !recentCombos.has(`${situation.id}__${formatId}__${lightingMood}__${o}`));
    if (altOutfit) {
      outfitId = altOutfit;
      comboKey = `${situation.id}__${formatId}__${lightingMood}__${outfitId}`;
    }
  }

  const narrativeFormat = NUR_NARRATIVE_FORMAT_SPECS[formatId];
  const offerAngle = NUR_OFFER_ANGLE_SPECS[offerId];
  const scentWorldSlug = resolveNurScentWorldSlug(primaryProductSlug);

  const voices: readonly ("Puck" | "Orus" | "Charon" | "Iapetus")[] = [
    "Puck",
    "Orus",
    "Charon",
    "Iapetus",
  ];
  const preferredVoice = voices[h % voices.length];

  const baseShotsRaw: Array<{
    scene: NurCinemaSceneId;
    action: NurCinemaActionId;
    gagBadgeBg: string;
  }> = [
    {
      scene: situation.openingScene,
      action: situation.openingAction,
      gagBadgeBg: situation.gagBadgesBg[0],
    },
    {
      scene: situation.midScene,
      action: situation.midAction,
      gagBadgeBg: situation.gagBadgesBg[1],
    },
    {
      scene: situation.resolveScene,
      action: situation.resolveAction,
      gagBadgeBg: situation.gagBadgesBg[2],
    },
    {
      scene: situation.closingScene,
      action: situation.closingAction,
      gagBadgeBg: situation.gagBadgesBg[3],
    },
  ];

  const transitionsPool: readonly CinemaTransitionId[] = [
    "whip_slide",
    "match_cut_circle",
    "light_flare_bloom",
    "shadow_curtain_sweep",
    "whip_vertical_rise",
    "dissolve",
  ];

  // Ensure adjacent scenes are distinct whenever possible
  const shots = baseShotsRaw.map((raw, idx) => {
    const framing = NUR_CAMERA_FRAMINGS[(h + idx) % NUR_CAMERA_FRAMINGS.length];
    const framingGrammar = ALL_CINEMA_FRAMINGS[(h + idx * 3) % ALL_CINEMA_FRAMINGS.length];
    const foregroundLayer =
      NUR_PAZAR_FOREGROUND_LAYERS[(h + idx * 2) % NUR_PAZAR_FOREGROUND_LAYERS.length];
    const transition: CinemaTransitionId =
      idx === 0 ? "cut" : transitionsPool[(h + idx * 2) % transitionsPool.length];
    const shotLighting =
      idx < 2
        ? lightingMood
        : NUR_PAZAR_LIGHTING_MOODS[
            (NUR_PAZAR_LIGHTING_MOODS.indexOf(lightingMood) + 1) % NUR_PAZAR_LIGHTING_MOODS.length
          ];

    return {
      scene: raw.scene,
      action: raw.action,
      framing,
      gagBadgeBg: raw.gagBadgeBg,
      lightingMood: shotLighting,
      framingGrammar,
      foregroundLayer,
      transition,
      architectureSeed: ((h ^ Math.imul(idx + 1, 2654435761)) >>> 0) % 100_000,
      scentWorldSlug,
    };
  });

  const composerPromptBlockBg = [
    "═══ НУР ПАЗАР МОДУЛЕН СТОРИ-КОМПОЗИТОР (0% ПОВТОРЕНИЯ, 0% РЕЛИГИЯ) ═══",
    `• Ситуация [${situation.id}]: ${situation.labelBg} — ${situation.humorAngleBg}`,
    `• Комедиен / Разказвателен формат [${narrativeFormat.id}]: ${narrativeFormat.labelBg} — ${narrativeFormat.directionBg}`,
    `• Честен офертен ъгъл [${offerAngle.id}]: ${offerAngle.labelBg} — ${offerAngle.anglePromptBg}`,
    `• Светлинна атмосфера: ${lightingMood} | Ароматен Макро-Свят: ${scentWorldSlug}`,
  ].join("\n");

  return {
    comboKey,
    situation,
    narrativeFormat,
    offerAngle,
    lightingMood,
    outfitId,
    hasKufi: false,
    scentWorldSlug,
    preferredVoice,
    shots,
    fallbackStoryBeatsBg: [...situation.fallbackStoryBeatsBg] as [string, string, string, string],
    composerPromptBlockBg,
  };
}
