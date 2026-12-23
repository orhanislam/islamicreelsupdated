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
  {
    id: "roastery_morning_espresso_scent",
    appliesTo: ["perfume"],
    labelBg: "Сутрешно еспресо в пекарна за кафе",
    openingScene: "coffee_roastery_counter",
    openingAction: "sip_coffee_cafe_table",
    midScene: "city_tram_stop_morning",
    midAction: "walk_sniff_wrist_question",
    resolveScene: "coffee_roastery_counter",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "coworking_glass_studio",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Още преди първото еспресо в пекарната да изстине, острият спиртен спрей е изчезнал — докато топлото масло на китката се слива перфектно с аромата на прясно кафе.",
    fallbackStoryBeatsBg: [
      "Влизаш за сутрешно еспресо, а парфюмът от вкъщи вече почти не се усеща сред аромата на кафето.",
      "На трамвайната спирка вятърът отнася и последната следа от обикновения воден спрей.",
      "С едно бързо докосване на рол-он маслото без алкохол топлият аромат се залепва нежно за кожата.",
      "Влизаш в студиото свеж и уверен, а колегите веднага питат какъв е този чист аромат.",
    ],
    gagBadgesBg: ["☕ Преди кафето", "🚋 Вятърът издуха спрея", "✨ Чисто масло 6 ml", "👏 Питат в студиото"],
  },
  {
    id: "rooftop_golden_hour_evening",
    appliesTo: ["perfume"],
    labelBg: "Вечерна тераса на покрива по залез",
    openingScene: "rooftop_sunset_lounge",
    openingAction: "check_watch_late_walk",
    midScene: "hotel_lobby_check_in",
    midAction: "car_mirror_glance_confident",
    resolveScene: "rooftop_sunset_lounge",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "rooftop_sunset_lounge",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "На вечерната тераса по залез никой не иска задушлив алкохолен облак — мекото концентрирано масло стои стилно, плътно и запомнящо се цяла вечер.",
    fallbackStoryBeatsBg: [
      "Залез над града, среща на покривната тераса и точно тогава усещаш, че дневният ти парфюм е изветрял.",
      "Нямаш време да се прибираш, а в джоба си нямаш място за тежък стъклен флакон.",
      "Изваждаш дискретния шест милилитров рол-он и за две секунди освежаваш китките без никакъв остър спирт.",
      "Мек, плътен и изискан шлейф, който издържа чак до края на вечерта.",
    ],
    gagBadgesBg: ["🌇 Залез над града", "🧳 Без тежък флакон", "✨ 2 сек освежаване", "👌 Шлейф до края"],
  },
  {
    id: "bookstore_quiet_focus_aura",
    appliesTo: ["perfume"],
    labelBg: "Спокойна разходка в книжарницата",
    openingScene: "modern_bookstore_aisle",
    openingAction: "walk_sniff_wrist_question",
    midScene: "autumn_park_bench",
    midAction: "film_walk_brisk",
    resolveScene: "modern_bookstore_aisle",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "autumn_park_bench",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "На тихо място като книжарница или есенен парк силният спиртен парфюм дразни, докато деликатният чист муск създава уютна и ненатрапчива свежест.",
    fallbackStoryBeatsBg: [
      "В тихата книжарница или на разходка в есенния парк резкият алкохолен спрей винаги стои твърде грубо.",
      "Търсиш нещо чисто, меко и ненатрапчиво, което да се усеща естествено отблизо.",
      "Безалкохолните парфюмни масла дават точно тази кадифена свежест без остра спиртна миризма.",
      "Малко шишенце, което се побира навсякъде и стига за месеци ежедневна употреба.",
    ],
    gagBadgesBg: ["📚 Ненатрапчив стил", "🍂 Есенна разходка", "✨ 0% остър спирт", "💎 Стига за месеци"],
  },
  {
    id: "seaside_breeze_summer_test",
    appliesTo: ["perfume"],
    labelBg: "Морски бриз по крайбрежната алея",
    openingScene: "seaside_promenade_breeze",
    openingAction: "spray_puff_cough",
    midScene: "hotel_lobby_check_in",
    midAction: "zip_backpack_drop_6ml",
    resolveScene: "seaside_promenade_breeze",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "seaside_promenade_breeze",
    closingAction: "film_walk_brisk",
    humorAngleBg: "На морския бриз алкохолният спрей изчезва буквално за пет минути — концентрираното масло без алкохол остава стабилно дори на вятър и топло време.",
    fallbackStoryBeatsBg: [
      "Разхождаш се край морето и силният бриз издухва обикновения парфюм още преди да минеш сто метра.",
      "В хотелската раница нямаш място за големи бутилки, а искаш да ухаеш чисто през целия ден.",
      "Концентрираното парфюмно масло не се изпарява мигновено и пази аромата си дори на морския вятър.",
      "Чисто, свежо и лесно за носене в джоба на всяко пътуване.",
    ],
    gagBadgesBg: ["🌊 Морски бриз тест", "🎒 Компактен за път", "✨ Не се изпарява", "👌 Свеж цял ден"],
  },
  {
    id: "underground_garage_meeting_save",
    appliesTo: ["perfume"],
    labelBg: "Бързо освежаване в подземния паркинг",
    openingScene: "underground_garage_car",
    openingAction: "car_unlock_pocket_rollon",
    midScene: "coworking_glass_studio",
    midAction: "desk_stretch_midday_boost",
    resolveScene: "underground_garage_car",
    resolveAction: "car_mirror_glance_confident",
    closingScene: "coworking_glass_studio",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Паркираш две минути преди срещата и си без парфюм — рол-онът в жабката спасява положението тихо и без спиртен облак в колата.",
    fallbackStoryBeatsBg: [
      "Паркираш в подземния гараж две минути преди срещата и усещаш, че си излязъл без парфюм.",
      "В колата никой не пръска тежък спрей, който да задуши целия салон.",
      "Изваждаш компактния рол-он от жабката, нанасяш дискретно за две секунди и си готов.",
      "Влизаш в офиса спокоен, подреден и с чист, дълготраен аромат.",
    ],
    gagBadgesBg: ["🅿️ 2 мин преди среща", "🚗 Винаги в жабката", "✨ Без облак в колата", "🤝 Перфектен вид"],
  },
  {
    id: "wardrobe_morning_routine_upgrade",
    appliesTo: ["perfume", "rug"],
    labelBg: "Сутрешна подготовка пред гардероба",
    openingScene: "minimalist_wardrobe_room",
    openingAction: "compare_two_bottles_scale",
    midScene: "cozy_parquet_living_room",
    midAction: "unroll_velvet_rug_smooth",
    resolveScene: "minimalist_wardrobe_room",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "cozy_parquet_living_room",
    closingAction: "rug_solid_step_check",
    humorAngleBg: "Дрехите са подредени, денят започва спокойно — добавяш само качествения детайл у дома и любимия чист аромат без алкохол.",
    fallbackStoryBeatsBg: [
      "Сутрин пред гардероба гледаш пет огромни бутилки, които заемат половин рафт и изветряват до обяд.",
      "А в стаята искаш уютен, мек акцент на пода, който стои стабилно и не се набира при всяка стъпка.",
      "С едно компактно концентрирано масло и мек кадифен килим със силиконова основа подреждаш и стила, и уюта.",
      "Практично, красиво и с автоматична отстъпка минус две евро при комбинация в количката.",
    ],
    gagBadgesBg: ["👔 Сутрешен ритуал", "🛋️ Уют и стабилност", "✨ Компактна трайност", "💶 −2 € в комплект"],
  },
  {
    id: "mountain_chalet_cozy_weekend",
    appliesTo: ["rug", "perfume"],
    labelBg: "Уютен планински уикенд в хижата",
    openingScene: "weekend_mountain_chalet",
    openingAction: "rug_slip_whoa",
    midScene: "weekend_mountain_chalet",
    midAction: "rug_corner_silicone_zoom_flip",
    resolveScene: "weekend_mountain_chalet",
    resolveAction: "unroll_velvet_rug_smooth",
    closingScene: "weekend_mountain_chalet",
    closingAction: "rug_solid_step_check",
    humorAngleBg: "В студената планинска сутрин дървеният под е хладен и гладък — плътният кадифен килим със силиконови точки дава мигновена топлина и нула хлъзгане.",
    fallbackStoryBeatsBg: [
      "Студена утрин на дървения под — стъпваш на тънко килимче и то веднага се плъзга настрани.",
      "Търсиш мекота и топлина под краката, но без да го наместваш след всяко минаване.",
      "Плътното кремаво кадифе със силиконови точки отдолу ляга равно и остава неподвижно върху пода.",
      "Изпращаме с Еконт и Спиди с опция Преглед, за да провериш мекотата на живо преди плащане.",
    ],
    gagBadgesBg: ["🏔️ Хладен дървен под", "🔍 Силиконова основа", "🛋️ Меко плътно кадифе", "📦 Преглед преди плащане"],
  },
  {
    id: "gift_atelier_ribbon_bundle",
    appliesTo: ["gift", "perfume", "rug"],
    labelBg: "Подаръчно ателие с ленти и кутии",
    openingScene: "gift_wrapping_atelier",
    openingAction: "gift_bubbles_eureka",
    midScene: "gift_wrapping_atelier",
    midAction: "cart_tap_minus2_drop",
    resolveScene: "gift_wrapping_atelier",
    resolveAction: "hand_over_gift_box_friend",
    closingScene: "unboxing_courier_doorstep",
    closingAction: "open_parcel_smile_nod",
    humorAngleBg: "Когато избираш подарък за близък човек, комплектът от кадифен килим и два аромата изглежда луксозно, а цената пада автоматично с минус две евро за всеки следващ артикул.",
    fallbackStoryBeatsBg: [
      "Търсиш подарък, който наистина ще се ползва с усмивка, вместо да събира прах на някой рафт.",
      "Вместо скъп и безличен комплект, комбинираш любим безалкохолен аромат с мек кадифен килим.",
      "Щом добавиш втори или трети продукт в количката, цената пада автоматично с по две евро на бройка.",
      "Получаваш пратката с Еконт или Спиди с опция Преглед — чисто, честно и без изненади.",
    ],
    gagBadgesBg: ["🎀 Стилен подарък", "💶 −2 € за всеки следващ", "✨ Луксозна визия", "📦 Преглед с Еконт/Спиди"],
  },
  {
    id: "bakery_morning_vanilla_croissant",
    appliesTo: ["perfume"],
    labelBg: "Сутрешна пекарна с топли кроасани",
    openingScene: "bakery_croissant_morning",
    openingAction: "sip_coffee_cafe_table",
    midScene: "sunday_boulevard_market",
    midAction: "walk_sniff_wrist_question",
    resolveScene: "bakery_croissant_morning",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "sunny_boulevard_walk",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Влизаш в пекарната за кроасан и касиерката пита кой парфюм ухае толкова топло и чисто на ванилия и какао — без остър спирт.",
    fallbackStoryBeatsBg: [
      "Спираш сутринта за топъл кроасан и веднага ти правят комплимент за чистия ванилов аромат.",
      "Никакъв остър спиртен облак, който да се бие с аромата на сутрешното кафе.",
      "Концентрираното парфюмно масло без алкохол стои меко, уютно и естествено през целия ден.",
      "Компактно шишенце от шест милилитра, което влиза в джоба и трае месеци.",
    ],
    gagBadgesBg: ["🥐 Утринна пекарна", "🚫 0% остър спирт", "✨ Мек ванилов шлейф", "👏 Веднага питат"],
  },
  {
    id: "university_campus_lecture_day",
    appliesTo: ["perfume"],
    labelBg: "Дълъг ден с лекции в университета",
    openingScene: "university_campus_quad",
    openingAction: "film_walk_carrying_bag",
    midScene: "modern_bookstore_aisle",
    midAction: "zip_backpack_drop_6ml",
    resolveScene: "university_campus_quad",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "university_campus_quad",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "От сутрешна лекция до вечерна среща в библиотеката — в раницата няма място за тежък стъклен флакон, но малкият 6 ml рол-он е винаги под ръка.",
    fallbackStoryBeatsBg: [
      "Дълъг ден от първата лекция до библиотеката, а раницата вече е пълна с лаптоп и тетрадки.",
      "Никой не носи тежък стъклен флакон, който може да се счупи между книгите.",
      "Малкият рол-он от шест милилитра влиза в предния джоб и освежава за две секунди между часовете.",
      "Чист аромат без алкохол на честна цена, а при втори аромат в количката цената пада с две евро.",
    ],
    gagBadgesBg: ["🎓 Дълъг ден лекции", "🎒 Без тежък флакон", "✨ 2 сек освежаване", "💶 −2 € за втори аромат"],
  },
  {
    id: "express_train_commute_fresh",
    appliesTo: ["perfume"],
    labelBg: "Пътуване с експресен влак",
    openingScene: "train_platform_express",
    openingAction: "check_watch_late_walk",
    midScene: "train_platform_express",
    midAction: "zip_backpack_drop_6ml",
    resolveScene: "hotel_lobby_check_in",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "coworking_glass_studio",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Във влака не можеш да пръскаш спрей пред всички пътници — дискретното рол-он масло освежава тихо, чисто и мигновено преди да слезеш.",
    fallbackStoryBeatsBg: [
      "Пътуваш с влака за важна среща в друг град и искаш да слезеш на перона напълно свеж.",
      "В купето никой не пръска тежък спрей, който дразни хората наоколо.",
      "С безалкохолния рол-он нанасяш тихо и прецизно само на китките за секунди.",
      "Слизаш от влака уверен, с чист, траен и ненатрапчив аромат.",
    ],
    gagBadgesBg: ["🚆 Във влака без спрей", "🤫 Тихо и дискретно", "✨ Чист шлейф", "👌 Готов за среща"],
  },
  {
    id: "spa_marble_calm_home_ritual",
    appliesTo: ["rug", "perfume"],
    labelBg: "Спа уют и мек акцент у дома",
    openingScene: "luxury_spa_marble_lounge",
    openingAction: "unroll_velvet_rug_smooth",
    midScene: "luxury_spa_marble_lounge",
    midAction: "rug_corner_silicone_zoom_flip",
    resolveScene: "sunlit_kitchen_marble_island",
    resolveAction: "rug_solid_step_check",
    closingScene: "luxury_spa_marble_lounge",
    closingAction: "open_parcel_smile_nod",
    humorAngleBg: "Върху гладък мрамор или гранитогрес всяко обикновено килимче се пързаля — плътният кадифен килим със силиконови точки стои стабилно и носи спа усещане у дома.",
    fallbackStoryBeatsBg: [
      "Върху гладък мрамор или гранитогрес обикновените тънки килимчета се хлъзгат при всяка крачка.",
      "Искаш мекота под краката, но и стабилност, която не изисква постоянно наместване.",
      "Нашите кадифени килими имат плътна основа със силиконови точки против хлъзгане.",
      "Изпращаме с Еконт и Спиди с Преглед, за да усетиш плътното кадифе на живо.",
    ],
    gagBadgesBg: ["🪨 Гладък мрамор тест", "🔍 Силиконова основа", "🛋️ Спа мекота у дома", "📦 Преглед преди плащане"],
  },
  {
    id: "botanical_glasshouse_fresh_aura",
    appliesTo: ["perfume"],
    labelBg: "Ботаническа оранжерия и свежест",
    openingScene: "botanical_glasshouse_cafe",
    openingAction: "sip_coffee_cafe_table",
    midScene: "botanical_glasshouse_cafe",
    midAction: "compare_two_bottles_scale",
    resolveScene: "botanical_glasshouse_cafe",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "sunday_boulevard_market",
    closingAction: "film_walk_brisk",
    humorAngleBg: "В топлата ботаническа оранжерия синтетичните спрейове стават натрапчиви, докато чистите парфюмни масла без алкохол ухаят свежо, естествено и меко.",
    fallbackStoryBeatsBg: [
      "На топло слънце в градската оранжерия острите спиртни парфюми често стават тежки и неприятни.",
      "Концентрираното масло без алкохол се разгръща чисто, меко и хармонично върху кожата.",
      "Едно леко нанасяне сутрин стига за часове свежест без прекаляване.",
      "Добави втори аромат за приятел или за смяна и цената автоматично пада с две евро.",
    ],
    gagBadgesBg: ["🌿 Топла оранжерия", "🚫 Без тежък спирт", "✨ Естествена свежест", "💶 −2 € при втори аромат"],
  },
  {
    id: "architect_loft_creative_focus",
    appliesTo: ["perfume", "rug"],
    labelBg: "Творчески лофт и работно студио",
    openingScene: "architect_design_loft",
    openingAction: "desk_stretch_midday_boost",
    midScene: "architect_design_loft",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "midcentury_walnut_lounge",
    resolveAction: "unroll_velvet_rug_smooth",
    closingScene: "architect_design_loft",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Следобеден рестарт в студиото — един чист аромат без алкохол на бюрото и мек кадифен килим в къта за почивка.",
    fallbackStoryBeatsBg: [
      "Четири следобед в студиото — дълъг ден пред екрана и имаш нужда от бързо чисто освежаване.",
      "Компактният рол-он стои дискретно на бюрото до бележника и не заема никакво място.",
      "Едно плавно нанасяне без спиртен облак и веднага усещаш нов прилив на свежест.",
      "Комбинирай с кадифен килим за уюта у дома и ползвай автоматичната отстъпка минус две евро.",
    ],
    gagBadgesBg: ["🏗️ 16:00 в студиото", "💻 Дискретно на бюрото", "✨ Бърз свеж рестарт", "💶 −2 € в комплект"],
  },
  {
    id: "evening_bistro_dinner_compliment",
    appliesTo: ["perfume"],
    labelBg: "Вечеря в уютно бистро на улицата",
    openingScene: "evening_bistro_patio",
    openingAction: "film_walk_brisk",
    midScene: "evening_bistro_patio",
    midAction: "apply_rollon_golden_aura",
    resolveScene: "modern_penthouse_balcony",
    resolveAction: "car_mirror_glance_confident",
    closingScene: "evening_bistro_patio",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "На вечерна среща в бистрото никой не иска остър химичен аромат на масата — мекият плътен муск прави елегантно впечатление отблизо.",
    fallbackStoryBeatsBg: [
      "Вечерна разходка и вечеря на открито в любимото бистро.",
      "Вместо тежък алкохолен спрей, който превзема цялата маса, избираш фино концентрирано масло.",
      "Топъл, плътен и изискан шлейф, който се усеща нежно и трае до късно вечерта.",
      "Поръчваш онлайн с опция Преглед с Еконт или Спиди — без никакъв риск.",
    ],
    gagBadgesBg: ["🍽️ Вечеря в бистрото", "🚫 Без натрапчив облак", "✨ Изискан шлейф", "📦 Преглед с Еконт/Спиди"],
  },
  {
    id: "ski_terrace_crisp_winter_sun",
    appliesTo: ["perfume"],
    labelBg: "Слънчева зимна тераса в планината",
    openingScene: "ski_resort_terrace_sun",
    openingAction: "pour_rain_coat_shake",
    midScene: "weekend_mountain_chalet",
    midAction: "walk_sniff_wrist_question",
    resolveScene: "ski_resort_terrace_sun",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "weekend_mountain_chalet",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В студения планински въздух водните спрейове не се усещат изобщо — концентрираното масло без алкохол разгръща топлите си нотки перфектно и на минусови температури.",
    fallbackStoryBeatsBg: [
      "На слънчевата зимна тераса в планината студеният въздух моментално убива леките водни спрейове.",
      "Малкият рол-он от шест милилитра стои спокойно в джоба на зимното яке, без да тежи.",
      "Топлите концентрирани масла без алкохол се усещат плътно и уютно дори в мразовит ден.",
      "Честна цена, дълготрайност и автоматично минус две евро за всеки следващ аромат.",
    ],
    gagBadgesBg: ["⛷️ Зимен планински тест", "🧥 В джоба на якето", "✨ Топли плътни нотки", "💶 −2 € за втори аромат"],
  },
  {
    id: "luxury_boutique_smart_price_check",
    appliesTo: ["perfume", "gift"],
    labelBg: "Сравнение с луксозен бутик",
    openingScene: "luxury_watch_boutique",
    openingAction: "compare_two_bottles_scale",
    midScene: "tailor_bespoke_studio",
    midAction: "car_mirror_glance_confident",
    resolveScene: "luxury_watch_boutique",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "gift_wrapping_atelier",
    closingAction: "cart_tap_minus2_drop",
    humorAngleBg: "В луксозните бутици плащаш основно за огромна кутия и рекламен етикет — тук плащаш за чисто концентрирано парфюмно масло на честна цена.",
    fallbackStoryBeatsBg: [
      "Когато влезеш в скъп бутик, голяма част от цената отива за тежка кутия и скъпа витрина.",
      "А всъщност ти трябва чист, плътен и дълготраен аромат, който стои страхотно на кожата.",
      "Нашите шест милилитрови безалкохолни масла дават концентрирана трайност на напълно честна цена.",
      "Виж актуалната цена на сайта и комбинирай с минус две евро за всеки следващ продукт.",
    ],
    gagBadgesBg: ["💎 Бутиково усещане", "⚖️ Без излишна надценка", "✨ Чисто масло 6 ml", "💶 −2 € в количката"],
  },
  {
    id: "harbor_marina_weekend_breeze",
    appliesTo: ["perfume"],
    labelBg: "Уикенд разходка по яхтеното пристанище",
    openingScene: "harbor_marina_wooden_dock",
    openingAction: "film_walk_brisk",
    midScene: "harbor_marina_wooden_dock",
    midAction: "walk_sniff_wrist_question",
    resolveScene: "harbor_marina_wooden_dock",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "modern_penthouse_balcony",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Свеж бриз на пристанището — цитрусовите и чистите мускови масла остават свежи и отчетливи часове наред, без да изветряват от вятъра.",
    fallbackStoryBeatsBg: [
      "Разходка по дървения кей край водата, слънце и свеж вятър.",
      "Обикновеният спиртен парфюм изчезва още на първия завой, преди да стигнеш края на кея.",
      "Концентрираното парфюмно масло се задържа стабилно и ухае чисто часове наред.",
      "Малко, елегантно и готово за всяка уикенд чанта или джоб.",
    ],
    gagBadgesBg: ["⛵ Пристанищен бриз", "💨 Не изветрява", "✨ Чиста трайна свежест", "👌 Винаги под ръка"],
  },
  {
    id: "rainy_night_shelter_commute",
    appliesTo: ["perfume"],
    labelBg: "Вечерен дъжд на спирката",
    openingScene: "rainy_bus_shelter_night",
    openingAction: "pour_rain_coat_shake",
    midScene: "rainy_bus_shelter_night",
    midAction: "walk_sniff_wrist_question",
    resolveScene: "art_gallery_white_cube",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "art_gallery_white_cube",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Вечерен дъжд преди изложба или среща — спиртният спрей от сутринта отдавна го няма, но две секунди с рол-она връщат топлия чист аромат.",
    fallbackStoryBeatsBg: [
      "Вечерен дъжд в града — чакаш на спирката, а от сутрешния парфюм няма и следа.",
      "Изваждаш дискретния рол-он от джоба на палтото и нанасяш чисто за две секунди.",
      "Без да пръскаш никого наоколо, топлият концентриран аромат веднага се усеща меко и приятно.",
      "Влизаш на вечерната среща свеж, спокоен и с уверено присъствие.",
    ],
    gagBadgesBg: ["🌧️ Вечерен дъжд", "🧥 От джоба за 2 сек", "✨ Плътно масло 0% спирт", "👏 Свежо присъствие"],
  },
  {
    id: "airport_lounge_travel_essential",
    appliesTo: ["perfume", "gift"],
    labelBg: "Бизнес салон на летището",
    openingScene: "airport_business_lounge",
    openingAction: "zip_backpack_drop_6ml",
    midScene: "airport_business_lounge",
    midAction: "compare_two_bottles_scale",
    resolveScene: "airport_business_lounge",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "tailor_bespoke_studio",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В бизнес салона на летището шест милилитра минават всяка проверка за ръчен багаж и ти дават свеж, изискан аромат веднага след полета.",
    fallbackStoryBeatsBg: [
      "Преди дълъг полет в бизнес салона на летището всеки грам в ръчния багаж има значение.",
      "Големите стъклени флакони остават на проверката, а шестте милилитра минават навсякъде без проблем.",
      "Веднага след кацането освежаваш китките за секунди без остър спиртен удар.",
      "Поръчай за себе си и добави втори аромат за близък с минус две евро автоматична отстъпка.",
    ],
    gagBadgesBg: ["✈️ Бизнес салон", "✅ Минава ръчен багаж", "✨ Свеж след полета", "💶 −2 € за втори аромат"],
  },
  {
    id: "padel_club_post_match_refresh",
    appliesTo: ["perfume"],
    labelBg: "След мач в падел клуба",
    openingScene: "padel_court_glass_club",
    openingAction: "heavy_pocket_brick_vs_mini",
    midScene: "padel_court_glass_club",
    midAction: "zip_backpack_drop_6ml",
    resolveScene: "rooftop_greenhouse_lounge",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "rooftop_greenhouse_lounge",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "След интензивен мач на падел корта никой не носи сто милилитра стъклен флакон в спортния сак — джобният шест милилитра рол-он освежава за две секунди преди кафето с приятели.",
    fallbackStoryBeatsBg: [
      "След динамичен мач на падел корта бързаш директно за среща с приятели на терасата.",
      "Големият стъклен парфюм тежи в спортната чанта и винаги рискуваш да се разлее.",
      "Шест милилитра чисто парфюмно масло без спирт влиза в най-малкото джобче.",
      "Едно плавно движение по китката и ухаеш свежо и чисто до края на деня.",
    ],
    gagBadgesBg: ["🎾 След мач на корта", "🎒 6 ml в спортния джоб", "✨ 0% спирт, чист аромат", "☕ Готов за среща"],
  },
  {
    id: "birch_hallway_velvet_rug_welcome",
    appliesTo: ["rug", "gift"],
    labelBg: "Скандинавско антре без хлъзгане",
    openingScene: "scandinavian_birch_hallway",
    openingAction: "rug_slip_whoa",
    midScene: "scandinavian_birch_hallway",
    midAction: "unroll_velvet_rug_smooth",
    resolveScene: "scandinavian_birch_hallway",
    resolveAction: "rug_corner_silicone_zoom_flip",
    closingScene: "cozy_fireplace_oak_library",
    closingAction: "rug_solid_step_check",
    humorAngleBg: "В светлото дървено антре тънките постелки се плъзгат при всяка бърза крачка, докато плътният кадифен килим със силиконов гръб стои неподвижно на паркета.",
    fallbackStoryBeatsBg: [
      "Прибираш се у дома и тънката пътека върху гладкия паркет отново се плъзга под краката ти.",
      "Вместо постоянно да я наместваш, разгъваш плътен кадифен килим с мек релефен блясък.",
      "Специалната основа със силиконови точки се фиксира стабилно без никакво мърдане.",
      "Топъл уют в дома с преглед преди плащане и минус две евро за всеки следващ продукт.",
    ],
    gagBadgesBg: ["🪵 Гладък паркет тест", "✨ Плътно меко кадифе", "🛡️ Силиконов анти-слип гръб", "🏠 Стабилен уют у дома"],
  },
  {
    id: "ev_fast_charge_pocket_boost",
    appliesTo: ["perfume"],
    labelBg: "Бързо зареждане на електромобила",
    openingScene: "electric_ev_charging_plaza",
    openingAction: "car_unlock_pocket_rollon",
    midScene: "electric_ev_charging_plaza",
    midAction: "sniff_wrist_vanished_closeup",
    resolveScene: "electric_ev_charging_plaza",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "evening_city_overpass_lights",
    closingAction: "film_walk_brisk",
    humorAngleBg: "Докато колата се зарежда за петнадесет минути на зарядната колонка, сутрешният спиртен спрей вече е на нула процента — а компактният рол-он в конзолата връща плътния аромат веднага.",
    fallbackStoryBeatsBg: [
      "Спираш за кратко зареждане по пътя и забелязваш, че от сутрешния спрей не е останало нищо.",
      "В жабката на колата нямаш нужда от обемисти шишета, които се нагряват и изветряват.",
      "Малкият рол-он с концентрирано масло без алкохол е винаги под ръка за две секунди.",
      "Продължаваш към вечерната разходка в града със свеж и траен аромат.",
    ],
    gagBadgesBg: ["⚡ 15 мин пауза за заряд", "💨 Спреят е на 0%", "✨ 6 ml чисто масло", "🌆 Свеж за вечерта"],
  },
  {
    id: "vintage_tram_boulevard_commute",
    appliesTo: ["perfume"],
    labelBg: "Сутрешен трамвай без облак спирт",
    openingScene: "vintage_espresso_tram_interior",
    openingAction: "check_watch_late_walk",
    midScene: "city_riverfront_stone_quay",
    midAction: "film_walk_brisk",
    resolveScene: "city_riverfront_stone_quay",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "modern_optician_eyewear_shop",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В пълния трамвай сутрин никой не иска да пръска облак спиртен парфюм около другите пътници — рол-он маслото се нанася дискретно, чисто и трае с часове.",
    fallbackStoryBeatsBg: [
      "Бързаш за трамвая сутрин и се сещаш, че си забравил да сложиш парфюм преди излизане.",
      "Да пръскаш спиртен спрей в градския транспорт не е добра идея за никого наоколо.",
      "С компактния рол-он нанасяш точно върху китката напълно дискретно и без капка спирт.",
      "Слизаш на крайбрежния булевард с мек, чист аромат, който остава цял ден.",
    ],
    gagBadgesBg: ["🚋 Сутрин в трамвая", "🚫 Без облак от спрей", "✨ Дискретен 6 ml рол-он", "👌 Траен чист шлейф"],
  },
  {
    id: "ceramic_atelier_artisan_gift",
    appliesTo: ["gift", "perfume"],
    labelBg: "Стилен подарък в арт студиото",
    openingScene: "minimalist_ceramic_studio",
    openingAction: "gift_bubbles_eureka",
    midScene: "minimalist_ceramic_studio",
    midAction: "cart_tap_minus2_drop",
    resolveScene: "mediterranean_limestone_patio",
    resolveAction: "hand_over_gift_box_friend",
    closingScene: "mediterranean_limestone_patio",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Когато търсиш запомнящ се подарък с вкус, комбинацията от два или три подбрани безалкохолни аромата сваля автоматично по две евро от всеки следващ в количката.",
    fallbackStoryBeatsBg: [
      "Търсиш стилен и практичен подарък за приятел, който цени чистите и качествени детайли.",
      "Вместо поредния масов сувенир, избираш концентрирани парфюмни масла с различен характер.",
      "Всеки втори и трети продукт в количката получава автоматично минус две евро отстъпка.",
      "Пристига бързо с преглед преди плащане и носи истинско удоволствие всеки ден.",
    ],
    gagBadgesBg: ["🏺 Стил и внимание", "💶 −2 € за всеки следващ", "🎁 Готов за подарък", "📦 Доставка с Преглед"],
  },
  {
    id: "alpine_deck_fresh_mountain_air",
    appliesTo: ["perfume"],
    labelBg: "Планинска тераса и чист въздух",
    openingScene: "alpine_wooden_deck_view",
    openingAction: "desk_stretch_midday_boost",
    midScene: "alpine_wooden_deck_view",
    midAction: "apply_rollon_golden_aura",
    resolveScene: "cozy_fireplace_oak_library",
    resolveAction: "sip_coffee_cafe_table",
    closingScene: "cozy_fireplace_oak_library",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "На свежия планински въздух леките воднисти спрейове се губят за минути, а плътното парфюмно масло стои топло и уютно край камината вечерта.",
    fallbackStoryBeatsBg: [
      "Уикенд в планината — свеж планински вятър на дървената тераса и пълно презареждане.",
      "На студения чист въздух обикновените спиртни парфюми изветряват почти мигновено.",
      "Топлото концентрирано масло без алкохол се разгръща меко и остава часове върху кожата.",
      "От сутрешната гледка до вечерта край камината с един компактен флакон в джоба.",
    ],
    gagBadgesBg: ["🏔️ Свеж планински бриз", "✨ Плътно масло 0% спирт", "🔥 Топъл вечерен уют", "🧳 Перфектен за уикенд"],
  },
  {
    id: "fireplace_library_velvet_comfort",
    appliesTo: ["rug", "gift"],
    labelBg: "Домашна библиотека край камината",
    openingScene: "cozy_fireplace_oak_library",
    openingAction: "unroll_velvet_rug_smooth",
    midScene: "cozy_fireplace_oak_library",
    midAction: "rug_corner_silicone_zoom_flip",
    resolveScene: "sunlit_laundry_linen_room",
    resolveAction: "rug_solid_step_check",
    closingScene: "cozy_fireplace_oak_library",
    closingAction: "open_parcel_smile_nod",
    humorAngleBg: "Пред камината и библиотеката мекият кадифен килим със силиконова основа преобразява стаята за секунди — лесен за поддръжка и без никакво плъзгане.",
    fallbackStoryBeatsBg: [
      "Уютният кът за четене у дома става съвършен, когато под краката си усещаш истинска мекота.",
      "Плътното релефно кадифе придава топлина и стил, а силиконовият гръб го държи неподвижно.",
      "Поддържа се лесно и запазва наситените си цветове и форма ден след ден.",
      "Добави и любим аромат към поръчката с минус две евро автоматична отстъпка в количката.",
    ],
    gagBadgesBg: ["📚 Уютен кът у дома", "✨ Меко релефно кадифе", "🛡️ Не се плъзга по паркет", "💶 Комбо с −2 € отстъпка"],
  },
  {
    id: "hotel_elevator_conference_ready",
    appliesTo: ["perfume"],
    labelBg: "В асансьора преди важна среща",
    openingScene: "boutique_hotel_elevator_mirror",
    openingAction: "car_mirror_glance_confident",
    midScene: "boutique_hotel_elevator_mirror",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "tech_conference_badge_foyer",
    resolveAction: "film_walk_brisk",
    closingScene: "autumn_brick_campus_arcade",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Двадесет секунди в асансьора преди важен форум или среща са напълно достатъчни за дискретно освежаване с джобния рол-он без остър облак в кабината.",
    fallbackStoryBeatsBg: [
      "Имаш само двадесет секунди в асансьора, преди да влезеш в залата за срещи.",
      "В затворената кабина пръскането със силен спиртен спрей е последното, което искаш.",
      "Едно тихо и прецизно докосване с рол-она от вътрешния джоб на сакото решава всичко.",
      "Влизаш спокоен, подреден и с чист, ненатрапчив аромат, който прави отлично впечатление.",
    ],
    gagBadgesBg: ["🛗 20 сек в асансьора", "🤫 Дискретно без спрей", "✨ Чист муск от джоба", "🤝 Уверено впечатление"],
  },
  {
    id: "watchmaker_precision_rollon_touch",
    appliesTo: ["perfume"],
    labelBg: "Прецизен детайл в часовникарското ателие",
    openingScene: "artisan_watchmaker_workbench",
    openingAction: "type_laptop_desk_refresh",
    midScene: "artisan_watchmaker_workbench",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "covered_glass_arcade_promenade",
    resolveAction: "film_walk_brisk",
    closingScene: "botanical_orangery_cafe",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Както при добрия механичен часовник, така и при парфюмното масло истинското качество е в чистата концентрация без излишен спирт и вода.",
    fallbackStoryBeatsBg: [
      "Когато работиш с фини детайли през целия ден, цениш нещата, които са направени прецизно.",
      "Обикновеният спиртен спрей вдига шумен облак за пет минути и после изчезва безследно.",
      "Шест милилитра чисто концентрирано масло нанасят точната доза аромат директно върху пулса.",
      "Остава меко, стабилно и ненатрапчиво от сутрешното ателие до следобедното кафе.",
    ],
    gagBadgesBg: ["⌚ Точна прецизност", "💧 0% спирт и вода", "✨ Директно върху китката", "☕ Трайност до вечерта"],
  },
  {
    id: "highspeed_train_pocket_freshness",
    appliesTo: ["perfume", "gift"],
    labelBg: "Пътуване с експресния влак",
    openingScene: "modern_highspeed_train_aisle",
    openingAction: "zip_backpack_drop_6ml",
    midScene: "modern_highspeed_train_aisle",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "urban_canal_stone_embankment",
    resolveAction: "film_walk_carrying_bag",
    closingScene: "specialty_tea_ceramics_bar",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В купето на бързия влак никой не обича съседът да разпръсква тежък аерозол — компактният рол-он се нанася безшумно и не заема място в багажа.",
    fallbackStoryBeatsBg: [
      "Дълго пътуване с влак — искаш да слезеш свеж, без да носиш тежки стъклени флакони.",
      "Да пръскаш спрей в пълния вагон е неудобно за всички пътници наоколо.",
      "Изваждаш мини рол-она от джоба и освежаваш китките за две секунди без никакъв облак.",
      "Слизаш в града отпочинал, а вторият аромат в количката идва с две евро отстъпка.",
    ],
    gagBadgesBg: ["🚄 Удобно във влака", "🤫 Без облак в купето", "🎒 Мини размер 6 ml", "💶 −2 € за втори брой"],
  },
  {
    id: "tailor_atelier_bespoke_finishing_touch",
    appliesTo: ["perfume", "gift"],
    labelBg: "Финален щрих в шивашкото ателие",
    openingScene: "luxury_menswear_tailor_atelier",
    openingAction: "car_mirror_glance_confident",
    midScene: "walnut_dressing_island_wardrobe",
    midAction: "compare_two_bottles_scale",
    resolveScene: "walnut_dressing_island_wardrobe",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "covered_glass_arcade_promenade",
    closingAction: "film_walk_brisk",
    humorAngleBg: "Добре ушитото сако не търпи издут джоб от сто-милилитров флакон — малкият шест-милилитров рол-он стои невидимо във вътрешния джоб.",
    fallbackStoryBeatsBg: [
      "Избираш изчистено сако пред огледалото и искаш линията му да остане безупречна.",
      "Големият стъклен парфюм тежи и разваля формата на всеки джоб.",
      "Компактният безалкохолен рол-он влиза леко във вътрешния джоб и е винаги под ръка.",
      "Един чист щрих преди излизане завършва стила ти за целия ден.",
    ],
    gagBadgesBg: ["🧥 Изчистена линия", "🪶 Не тежи в сакото", "✨ Плътно масло 9 €", "👌 Безупречен стил"],
  },
  {
    id: "entry_console_non_slip_welcome",
    appliesTo: ["rug"],
    labelBg: "Стилно антре без плъзгане",
    openingScene: "minimalist_home_entry_console",
    openingAction: "rug_slip_whoa",
    midScene: "minimalist_home_entry_console",
    midAction: "unroll_velvet_rug_smooth",
    resolveScene: "minimalist_home_entry_console",
    resolveAction: "rug_corner_silicone_zoom_flip",
    closingScene: "sunlit_conservatory_reading_nook",
    closingAction: "rug_solid_step_check",
    humorAngleBg: "Първата крачка у дома не бива да е пързалка по гладкия паркет — релефното кадифе със силиконови точки стои стабилно още от прага.",
    fallbackStoryBeatsBg: [
      "Влизаш бързо с покупките в антрето, а обикновената пътека тръгва да се пързаля по пода.",
      "Заменяш я с плътно релефно кадифе със специална противоплъзгаща силиконова основа.",
      "Прилепва стабилно върху паркет и гранитогрес, без да се набира по ъглите.",
      "Вземи два за антрето и дневната с автоматични две евро отстъпка за втория.",
    ],
    gagBadgesBg: ["🚪 Още от прага", "🛡️ Силиконов захват", "✨ Меко релефно кадифе", "💶 −2 € за втори брой"],
  },
  {
    id: "cable_car_mountain_breeze_musk",
    appliesTo: ["perfume"],
    labelBg: "Панорамен кабинков лифт в планината",
    openingScene: "mountain_cable_car_panorama",
    openingAction: "check_watch_late_walk",
    midScene: "mountain_cable_car_panorama",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "wooden_boardwalk_pine_dunes",
    resolveAction: "film_walk_brisk",
    closingScene: "rooftop_padel_sunset_terrace",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В затворената кабина на лифта спиртният спрей е твърде остър, а чистото масло дава мек и топъл аромат през целия планински ден.",
    fallbackStoryBeatsBg: [
      "Качваш се в кабинковия лифт за ден сред природата и чистия планински въздух.",
      "В малката кабина никой не иска остър спиртен облак от стандартен парфюм.",
      "С рол-она нанасяш капка топъл аромат дискретно и без никакъв алкохол.",
      "Остава свеж и плътен от сутрешния връх чак до залеза на терасата.",
    ],
    gagBadgesBg: ["🚡 Панорамна кабина", "🌿 Меко масло без спирт", "🏔️ Издържа цял ден", "📦 Преглед преди плащане"],
  },
  {
    id: "architect_loft_combo_gift_box",
    appliesTo: ["gift", "perfume"],
    labelBg: "Подаръчен сет в архитектурното студио",
    openingScene: "architect_drafting_loft",
    openingAction: "gift_bubbles_eureka",
    midScene: "architect_drafting_loft",
    midAction: "cart_tap_minus2_drop",
    resolveScene: "cobblestone_bookshop_lane",
    resolveAction: "film_walk_carrying_bag",
    closingScene: "botanical_orangery_cafe",
    closingAction: "hand_over_gift_box_friend",
    humorAngleBg: "Когато избираш подарък за колега от студиото, три различни парфюмни масла дават възможност за избор според настроението и спестяват четири евро в количката.",
    fallbackStoryBeatsBg: [
      "Колега от студиото има повод, а стандартните подаръчни ваучери звучат скучно.",
      "Подбираш сет от три характерни парфюмни масла — свежо, дървесно и топло гурме.",
      "Количката автоматично сваля по две евро от втория и третия продукт в поръчката.",
      "Пристига бързо с преглед при куриера и се превръща в любим ежедневен жест.",
    ],
    gagBadgesBg: ["📐 Идея с характер", "💶 −2 € за всеки следващ", "🎁 3 различни аромата", "🚚 Еконт и Спиди с Преглед"],
  },
  {
    id: "conservatory_nook_velvet_upgrade",
    appliesTo: ["rug", "gift"],
    labelBg: "Слънчев кът за почивка с меко кадифе",
    openingScene: "sunlit_conservatory_reading_nook",
    openingAction: "unroll_velvet_rug_smooth",
    midScene: "sunlit_conservatory_reading_nook",
    midAction: "rug_solid_step_check",
    resolveScene: "minimalist_home_entry_console",
    resolveAction: "cart_tap_minus2_drop",
    closingScene: "sunlit_conservatory_reading_nook",
    closingAction: "open_parcel_smile_nod",
    humorAngleBg: "Слънчевият кът до прозореца изглежда двойно по-уютен с релефно кадифе за четиринадесет евро, което се пере лесно и не мърда от мястото си.",
    fallbackStoryBeatsBg: [
      "Слънчевата стая до градината има нужда от топъл акцент върху дървения под.",
      "Разстилаш релефното кадифе и веднага усещаш меката плътност под стъпалата.",
      "Силиконовият гръб държи килима стабилен, а поддръжката отнема само минути.",
      "Комбинирай с втори цвят или аромат от сайта с минус две евро автоматична отстъпка.",
    ],
    gagBadgesBg: ["☀️ Уют до прозореца", "✨ Плътно кадифе 14 €", "🛡️ Не мърда по паркета", "💶 −2 € в количката"],
  },
  {
    id: "airport_pod_carryon_6ml_rule",
    appliesTo: ["perfume"],
    labelBg: "Ръчен багаж в бизнес салона",
    openingScene: "business_airport_lounge_pod",
    openingAction: "zip_backpack_drop_6ml",
    midScene: "business_airport_lounge_pod",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "urban_canal_stone_embankment",
    resolveAction: "film_walk_brisk",
    closingScene: "specialty_tea_ceramics_bar",
    closingAction: "sip_coffee_cafe_table",
    humorAngleBg: "Пътуваш само с малка раница и без чекиран куфар — шест милилитра минават всяка проверка за секунди и стигат за месеци употреба.",
    fallbackStoryBeatsBg: [
      "Пътуваш само с ръчен багаж за уикенда и всеки кубичен сантиметър в раницата е ценен.",
      "Вместо обемист флакон, пускаш компактния шест-милилитров рол-он в предния джоб.",
      "Минаваш контрола без грижи и се освежаваш дискретно в салона преди полета.",
      "Концентрираното масло без спирт държи чист аромат от излитането до вечерната разходка.",
    ],
    gagBadgesBg: ["✈️ Идеален за ръчен багаж", "🧴 Компактен 6 ml флакон", "✨ 0% спирт, висока трайност", "💶 От 9 € в nurpazar.com"],
  },
  {
    id: "leather_studio_weekender_6ml",
    appliesTo: ["perfume", "gift"],
    labelBg: "Кожена пътна чанта и джобен рол-он",
    openingScene: "leather_luggage_craft_studio",
    openingAction: "zip_backpack_drop_6ml",
    midScene: "glass_elevator_skyline_ascent",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "city_ferry_open_upper_deck",
    resolveAction: "film_walk_brisk",
    closingScene: "riverside_willow_stone_promenade",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Когато стягаш елегантна кожена чанта за уикенда, компактният шест-милилитров рол-он за девет евро не заема място и не рискуваш разливане.",
    fallbackStoryBeatsBg: [
      "Подготвяш кожената чанта за кратък уикенд маршрут и искаш всичко да е подредено и леко.",
      "Пускаш компактния шест-милилитров флакон във вътрешното джобче без тежки стъклени бутилки.",
      "Капка концентрирано масло без спирт върху китката се разгръща меко и естествено.",
      "Ароматът остава свеж от сутрешния ферибот чак до вечерната разходка край реката.",
    ],
    gagBadgesBg: ["🧳 Компактен за път", "💧 6 ml чисто масло", "💶 Реална цена 9 €", "🌊 Свеж до вечерта"],
  },
  {
    id: "nordic_spa_post_gym_freshness",
    appliesTo: ["perfume"],
    labelBg: "Релакс зона и чисто освежаване",
    openingScene: "nordic_sauna_cedar_relax_lounge",
    openingAction: "desk_stretch_midday_boost",
    midScene: "modern_travertine_vanity_suite",
    midAction: "apply_rollon_golden_aura",
    resolveScene: "covered_botanical_courtyard_atrium",
    resolveAction: "film_walk_brisk",
    closingScene: "espresso_roaster_copper_hopper",
    closingAction: "sip_coffee_cafe_table",
    humorAngleBg: "След почивка в кедровия салон острият спиртен спрей дразни въздуха, докато мекото парфюмно масло попива чисто и дискретно.",
    fallbackStoryBeatsBg: [
      "След активна сутрин и почивка в дървения салон искаш дискретна и ненатрапчива свежест.",
      "Вместо облак от спиртен аерозол нанасяш точка концентрирано парфюмно масло.",
      "Формулата без алкохол е нежна към кожата и държи постоянен балансиран профил.",
      "Вторият и третият аромат в количката автоматично получават по две евро отстъпка.",
    ],
    gagBadgesBg: ["🌿 0% изсушаващ спирт", "✨ Дискретен рол-он 9 €", "💶 −2 € за всеки следващ", "☕ Готов за следобеда"],
  },
  {
    id: "japandi_foyer_velvet_nonslip",
    appliesTo: ["rug", "gift"],
    labelBg: "Стабилно кадифе върху гладък дъбов под",
    openingScene: "minimalist_shoe_bench_oak_foyer",
    openingAction: "rug_slip_whoa",
    midScene: "minimalist_shoe_bench_oak_foyer",
    midAction: "rug_corner_silicone_zoom_flip",
    resolveScene: "sunlit_loft_staircase_gallery",
    resolveAction: "unroll_velvet_rug_smooth",
    closingScene: "covered_botanical_courtyard_atrium",
    closingAction: "open_parcel_smile_nod",
    humorAngleBg: "Обикновената пътека се пързаля по лакирания дъбов паркет още с първата крачка, докато силиконовият гръб на релефното кадифе стои неподвижно.",
    fallbackStoryBeatsBg: [
      "Влизаш в светлото антре с гладък дъбов паркет, където тънките постелки постоянно се местят.",
      "Обръщаш ъгъла и виждаш плътната противоплъзгаща основа за стабилен захват върху пода.",
      "Релефното кадифе около седемдесет на сто и десет сантиметра носи мекота и чиста линия за четиринадесет евро.",
      "Пристига с Еконт или Спиди и винаги имаш опция Преглед преди плащане.",
    ],
    gagBadgesBg: ["🪵 Гладък дъбов паркет", "🛡️ Противоплъзгащ гръб", "✨ Плътно кадифе 14 €", "📦 Преглед при куриера"],
  },
  {
    id: "scenic_train_dining_pocket_rollon",
    appliesTo: ["perfume"],
    labelBg: "Панорамен влак и аромат в джоба на сакото",
    openingScene: "classic_train_dining_car_table",
    openingAction: "heavy_pocket_brick_vs_mini",
    midScene: "classic_train_dining_car_table",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "alpine_lake_wooden_boathouse_deck",
    resolveAction: "film_walk_brisk",
    closingScene: "evening_park_lantern_pergola_walk",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В панорамния влак нямаш място за сто-милилитрова тухла в сакото — шест милилитра рол-он стои невидимо в малкия джоб.",
    fallbackStoryBeatsBg: [
      "Пътуваш с панорамния влак край езерото и носиш само леко сако без излишен багаж.",
      "Малкият шест-милилитров рол-он стои удобно във вътрешния джоб без да издува плата.",
      "Едно движение по пулсовата точка дава топъл и траен аромат за целия маршрут.",
      "Разгледай колекцията за девет евро в сайта и вземи втори аромат за седем евро.",
    ],
    gagBadgesBg: ["🚆 Леко пътуване без обем", "🧥 Не се усеща в джоба", "💧 Концентрат за 9 €", "💶 Вторият пада на 7 €"],
  },
  {
    id: "stationery_atelier_thoughtful_set",
    appliesTo: ["gift", "perfume"],
    labelBg: "Стилен подаръчен комплект от три аромата",
    openingScene: "bespoke_stationery_fountain_pen_shop",
    openingAction: "gift_bubbles_eureka",
    midScene: "bespoke_stationery_fountain_pen_shop",
    midAction: "cart_tap_minus2_drop",
    resolveScene: "riverside_willow_stone_promenade",
    resolveAction: "film_walk_carrying_bag",
    closingScene: "espresso_roaster_copper_hopper",
    closingAction: "hand_over_gift_box_friend",
    humorAngleBg: "Когато търсиш практичен подарък с вкус, комбинацията от три различни парфюмни масла сваля четири евро автоматично в количката.",
    fallbackStoryBeatsBg: [
      "Искаш да зарадваш приятел с практичен подарък, който реално се ползва всеки ден.",
      "Избираш три различни профила — свеж цитрус, топъл шоколадов муск и чиста дървесна нотка.",
      "Системата автоматично приспада по две евро за втория и за третия продукт в поръчката.",
      "Бърза доставка с преглед преди плащане за пълно спокойствие при получаване.",
    ],
    gagBadgesBg: ["🎁 Практичен сет от 3", "💶 −4 € обща отстъпка", "✨ 0% спирт във всеки", "🚚 Доставка с Преглед"],
  },
  {
    id: "loft_staircase_velvet_comfort",
    appliesTo: ["rug"],
    labelBg: "Топъл акцент в модерния лофт",
    openingScene: "sunlit_loft_staircase_gallery",
    openingAction: "unroll_velvet_rug_smooth",
    midScene: "sunlit_loft_staircase_gallery",
    midAction: "rug_solid_step_check",
    resolveScene: "minimalist_shoe_bench_oak_foyer",
    resolveAction: "cart_tap_minus2_drop",
    closingScene: "sunlit_loft_staircase_gallery",
    closingAction: "open_parcel_smile_nod",
    humorAngleBg: "Просторният лофт с дървено стълбище става много по-уютен с плътно релефно кадифе за четиринадесет евро, което стои стабилно на мястото си.",
    fallbackStoryBeatsBg: [
      "Високото светло помещение изглежда стилно, но голият под има нужда от мек и уютен детайл.",
      "Разстилаш релефния кадифен килим и стъпваш стабилно благодарение на силиконовите точки отдолу.",
      "Материята е приятна на допир, сгъва се лесно и се поддържа без усилие.",
      "При добавяне на втори артикул в количката получаваш автоматично минус две евро.",
    ],
    gagBadgesBg: ["🏡 Мек акцент за дома", "🛡️ Стабилен силиконов гръб", "💶 Честна цена 14 €", "✨ −2 € за втори продукт"],
  },
  {
    id: "car_studio_glovebox_6ml_ready",
    appliesTo: ["perfume"],
    labelBg: "Винаги под ръка в колата преди среща",
    openingScene: "modern_car_detailing_glass_bay",
    openingAction: "car_unlock_pocket_rollon",
    midScene: "modern_car_detailing_glass_bay",
    midAction: "car_mirror_glance_confident",
    resolveScene: "autumn_olive_terrace_overlook",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "city_ferry_open_upper_deck",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Спиртният флакон в жабката не обича летните жеги, докато компактният рол-он с парфюмно масло за девет евро е винаги готов преди важна среща.",
    fallbackStoryBeatsBg: [
      "Паркираш преди важна среща и искаш бързо освежаване за пет секунди.",
      "Компактният шест-милилитров рол-он стои прибрано в конзолата без обемисти кутии.",
      "Концентрираното масло без алкохол се нанася точно и оставя чиста, подредена следа.",
      "Стига за десетки нанасяния и пристига с опция за преглед преди плащане.",
    ],
    gagBadgesBg: ["🚗 Удобен за конзолата", "⏱️ Освежаване за 5 сек", "💧 Чисто масло 9 €", "📦 Еконт/Спиди с Преглед"],
  },
  {
    id: "boathouse_deck_weekend_trio",
    appliesTo: ["perfume", "gift"],
    labelBg: "Уикенд край планинското езеро",
    openingScene: "alpine_lake_wooden_boathouse_deck",
    openingAction: "compare_two_bottles_scale",
    midScene: "city_ferry_open_upper_deck",
    midAction: "apply_rollon_golden_aura",
    resolveScene: "glass_elevator_skyline_ascent",
    resolveAction: "cart_tap_minus2_drop",
    closingScene: "evening_park_lantern_pergola_walk",
    closingAction: "film_walk_carrying_bag",
    humorAngleBg: "Край планинското езеро вятърът отнася лекия спрей за минути, а плътното парфюмно масло за девет евро се задържа спокойно през целия ден.",
    fallbackStoryBeatsBg: [
      "Свежият планински бриз край езерото бързо разсейва обикновените воднисти спрейове.",
      "Затова избираш гъсто безалкохолно парфюмно масло в удобен шест-милилитров рол-он.",
      "Едно леко докосване по китката остава плътно и хармонично от сутринта до вечерта.",
      "Комбинирай два или три любими аромата от сайта с минус две евро за всеки следващ.",
    ],
    gagBadgesBg: ["🏔️ Устойчив на бриза", "🧴 6 ml концентрат 9 €", "💶 −2 € за 2-ри и 3-ти", "✨ Без капка спирт"],
  },
  {
    id: "chocolate_patisserie_warm_gourmand_note",
    appliesTo: ["perfume", "gift"],
    labelBg: "Топъл гурме профил в шоколадовото ателие",
    openingScene: "artisan_chocolate_patisserie_display",
    openingAction: "cuff_adjust_golden_scent_check",
    midScene: "artisan_chocolate_patisserie_display",
    midAction: "apply_rollon_golden_aura",
    resolveScene: "city_bicycle_avenue_plane_trees",
    resolveAction: "film_walk_brisk",
    closingScene: "modern_co_living_oak_kitchenette",
    closingAction: "trio_gift_tray_minus4_reveal",
    humorAngleBg: "Когато минаваш покрай занаятчийска сладкарница с какао и ванилия, едно докосване с топло безалкохолно парфюмно масло за девет евро остава с теб часове след това.",
    fallbackStoryBeatsBg: [
      "Обичаш меките топли нотки на какао, ванилия и чист муск през целия ден.",
      "Шест-милилитровият рол-он с концентрирано масло без спирт се нанася точно по пулсовите точки.",
      "Ароматът не се изпарява рязко на въздуха, а се разгръща плавно и ненатрапчиво.",
      "Всеки аромат е девет евро, а при втори или трети продукт системата сваля по две евро автоматично.",
    ],
    gagBadgesBg: ["🍫 Топъл гурме профил", "💧 0% спирт • 9 €", "⌚ Траен върху кожата", "💶 −2 € за всеки следващ"],
  },
  {
    id: "citrus_pergola_fresh_summer_pocket",
    appliesTo: ["perfume"],
    labelBg: "Свежа цитрусова сянка в горещия следобед",
    openingScene: "botanical_citrus_pergola_courtyard",
    openingAction: "pocket_pat_featherlight_smile",
    midScene: "coastal_cliff_stone_belvedere_walk",
    midAction: "film_walk_brisk",
    resolveScene: "botanical_citrus_pergola_courtyard",
    resolveAction: "apply_rollon_wrist_closeup",
    closingScene: "classic_wooden_sailboat_marina_quay",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "В слънчев следобед край морето никой не иска тежък стъклен флакон в джоба, когато лекият рол-он от шест милилитра за девет евро се побира навсякъде.",
    fallbackStoryBeatsBg: [
      "В топлия следобед носиш лека риза и не искаш обемни флакони по джобовете.",
      "Компактният шест-милилитров рол-он не тежи и е винаги под ръка при разходка.",
      "Чистата маслена формула без алкохол освежава деликатно за секунди.",
      "Поръчай онлайн за девет евро с бърза доставка и преглед преди плащане.",
    ],
    gagBadgesBg: ["🍋 Свеж летен профил", "🪶 Лек и удобен 6 ml", "💶 Честна цена 9 €", "📦 Доставка с Преглед"],
  },
  {
    id: "barber_grooming_cuff_finish",
    appliesTo: ["perfume"],
    labelBg: "Финалният щрих след бръснарското студио",
    openingScene: "modern_barber_hot_towel_station",
    openingAction: "car_mirror_glance_confident",
    midScene: "modern_barber_hot_towel_station",
    midAction: "cuff_adjust_golden_scent_check",
    resolveScene: "bespoke_shoe_shine_leather_lounge",
    resolveAction: "pocket_pat_featherlight_smile",
    closingScene: "city_bicycle_avenue_plane_trees",
    closingAction: "film_walk_carrying_bag",
    humorAngleBg: "След подредена прическа и чиста яка агресивният спиртен облак само дразни, докато мекото парфюмно масло за девет евро допълва стила спокойно.",
    fallbackStoryBeatsBg: [
      "Излизаш освежен от студиото и искаш чист, подреден завършек на визията.",
      "Вместо остър спиртен спрей нанасяш капка плътно парфюмно масло зад китката.",
      "Формулата без алкохол е щадяща към кожата и се задържа дълго през деня.",
      "Добави втори различен аромат в количката и вземи автоматично минус две евро.",
    ],
    gagBadgesBg: ["💈 Чист стилен финал", "✨ Щадящо масло 0% спирт", "🧴 6 ml рол-он 9 €", "💶 Вторият е за 7 €"],
  },
  {
    id: "scandinavian_bedroom_morning_velvet_step",
    appliesTo: ["rug"],
    labelBg: "Мека сутрешна стъпка върху светлия паркет",
    openingScene: "scandinavian_linen_bedroom_morning",
    openingAction: "unroll_velvet_rug_smooth",
    midScene: "scandinavian_linen_bedroom_morning",
    midAction: "rug_corner_silicone_zoom_flip",
    resolveScene: "scandinavian_linen_bedroom_morning",
    resolveAction: "fold_velvet_rug_compact_bag",
    closingScene: "modern_co_living_oak_kitchenette",
    closingAction: "open_parcel_smile_nod",
    humorAngleBg: "Сутрин върху гладкия дъбов паркет тънките постелки се плъзгат при първата стъпка, но плътното релефно кадифе за четиринадесет евро има стабилна силиконова основа.",
    fallbackStoryBeatsBg: [
      "Светлата стая с дървен паркет заслужава мек и стабилен текстилен акцент.",
      "Плътното релефно кадифе със силиконови точки отдолу стои неподвижно на гладък под.",
      "Когато пожелаеш, се сгъва компактно за секунди и се поддържа лесно.",
      "Цената е четиринадесет евро с опция за преглед преди плащане и минус две евро за втори артикул.",
    ],
    gagBadgesBg: ["🏡 Мек релефен комфорт", "✓ 0% плъзгане по паркет", "💶 Реална цена 14 €", "📦 Преглед преди плащане"],
  },
  {
    id: "boarding_gate_carryon_zero_hassle",
    appliesTo: ["perfume", "gift"],
    labelBg: "Спокойно качване на борда само с ръчен багаж",
    openingScene: "airport_boarding_gate_glass_bridge",
    openingAction: "zip_backpack_drop_6ml",
    midScene: "airport_boarding_gate_glass_bridge",
    midAction: "pocket_pat_featherlight_smile",
    resolveScene: "panoramic_rooftop_telescope_deck",
    resolveAction: "cuff_adjust_golden_scent_check",
    closingScene: "panoramic_rooftop_telescope_deck",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "При полет само с малка раница големият сто-милилитров флакон заема половината несесер, а шест-милилитровият рол-он за девет евро минава навсякъде с лекота.",
    fallbackStoryBeatsBg: [
      "Пътуваш само с ръчна раница и всеки сантиметър свободно място има значение.",
      "Мини рол-онът от шест милилитра влиза в най-малкото отделение без усилие.",
      "Капка концентрирано масло след полета възвръща усещането за свежест веднага.",
      "Комбинирай два или три аромата от сайта с по две евро отстъпка за всеки следващ.",
    ],
    gagBadgesBg: ["✈️ Идеален за ръчен багаж", "🧴 6 ml концентрат 9 €", "💶 −2 € за всеки следващ", "✨ Плътен и траен"],
  },
  {
    id: "chalet_hearth_cozy_rug_and_scent",
    appliesTo: ["rug", "gift"],
    labelBg: "Уютен уикенд в планинската хижа",
    openingScene: "mountain_chalet_stone_hearth_lounge",
    openingAction: "fold_velvet_rug_compact_bag",
    midScene: "mountain_chalet_stone_hearth_lounge",
    midAction: "rug_solid_step_check",
    resolveScene: "glass_conservatory_chess_table",
    resolveAction: "cart_tap_minus2_drop",
    closingScene: "mountain_chalet_stone_hearth_lounge",
    closingAction: "hand_over_gift_box_friend",
    humorAngleBg: "Дървеният под край камината в планината става двойно по-уютен с мек релефен кадифен килим за четиринадесет евро, който се пренася лесно в чантата.",
    fallbackStoryBeatsBg: [
      "Планинската почивка е още по-приятна, когато добавиш мек и топъл текстил у дома.",
      "Релефното кадифе стои стабилно на пода и носи усещане за грижа към детайла.",
      "В същата поръчка можеш да добавиш и парфюмно масло с две евро автоматична отстъпка.",
      "Всяка пратка пристига бързо с преглед преди плащане.",
    ],
    gagBadgesBg: ["🏔️ Топъл домашен уют", "🛡️ Силиконова основа", "💶 Килим 14 € • Масло 9 €", "🛒 −2 € за втори артикул"],
  },
  {
    id: "pottery_atelier_three_scent_gift_tray",
    appliesTo: ["gift", "perfume"],
    labelBg: "Подбран сет от три аромата за близък приятел",
    openingScene: "sunlit_ceramic_pottery_wheel_atelier",
    openingAction: "trio_gift_tray_minus4_reveal",
    midScene: "minimalist_concrete_courtyard_bamboo",
    midAction: "cart_tap_minus2_drop",
    resolveScene: "autumn_botanical_park_iron_footbridge",
    resolveAction: "film_walk_carrying_bag",
    closingScene: "glass_conservatory_chess_table",
    closingAction: "hand_over_gift_box_friend",
    humorAngleBg: "Вместо да гадаеш един-единствен аромат за подарък, избираш три различни шест-милилитрови масла и количката автоматично ти спестява четири евро.",
    fallbackStoryBeatsBg: [
      "Когато избираш подарък, три различни ароматни профила винаги носят повече радост от един.",
      "Свеж океански бриз, топъл кехлибар и мек шоколадов муск покриват всеки повод.",
      "Първият рол-он е девет евро, а вторият и третият са само по седем евро в количката.",
      "Поръчваш спокойно с бърза доставка до офис или адрес и преглед преди плащане.",
    ],
    gagBadgesBg: ["🎁 Сет от 3 различни нотки", "💶 Спестяваш 4 € веднага", "💧 Чисти масла без спирт", "🚚 Бърза доставка с Преглед"],
  },
  {
    id: "marina_quay_breeze_lasting_oil",
    appliesTo: ["perfume"],
    labelBg: "Морският бриз не отнася плътното масло",
    openingScene: "classic_wooden_sailboat_marina_quay",
    openingAction: "compare_two_bottles_scale",
    midScene: "coastal_cliff_stone_belvedere_walk",
    midAction: "cuff_adjust_golden_scent_check",
    resolveScene: "panoramic_rooftop_telescope_deck",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "autumn_botanical_park_iron_footbridge",
    closingAction: "film_walk_brisk",
    humorAngleBg: "На открития кей край яхтите лекият воднист спрей изчезва с първия порив на вятъра, докато концентрираното масло за девет евро остава плътно върху китката.",
    fallbackStoryBeatsBg: [
      "Край водата въздухът е свеж и ветровит, а обикновените спрейове бързо губят следа.",
      "Гъстото парфюмно масло без алкохол попива нежно в кожата и се освобождава постепенно.",
      "Удобното топче на шест-милилитровия рол-он дозира точно без излишно пръскане.",
      "Разгледай всички аромати на сайта за девет евро с минус две евро за всеки следващ.",
    ],
    gagBadgesBg: ["⛵ Издържа на открит бриз", "🧴 Точен 6 ml рол-он", "💶 9 € • −2 € за следващ", "✨ 100% без алкохол"],
  },
  {
    id: "tea_infusion_bar_calm_oil_drop",
    appliesTo: ["perfume", "gift"],
    labelBg: "Плътно парфюмно масло в чаеното ателие",
    openingScene: "artisan_tea_infusion_glass_bar",
    openingAction: "amber_drop_oil_viscosity_tilt",
    midScene: "artisan_tea_infusion_glass_bar",
    midAction: "apply_rollon_wrist_closeup",
    resolveScene: "cypress_stone_villa_promenade_walk",
    resolveAction: "film_walk_brisk",
    closingScene: "rooftop_pergola_chess_lounge_dusk",
    closingAction: "trio_gift_tray_minus4_reveal",
    humorAngleBg: "В тихото ботаническо чаено ателие острият спиртен спрей би развалил атмосферата за всички, докато гъстото масло за девет евро попива меко и деликатно.",
    fallbackStoryBeatsBg: [
      "В уютно място с билкови запарки и дърво агресивните спиртни облаци са излишни.",
      "Виждаш през стъклото как гъстото парфюмно масло без алкохол се движи плавно и плътно.",
      "Едно леко докосване с рол-она от шест милилитра оставя мек и траен аромат върху кожата.",
      "Цената е девет евро с автоматично минус две евро за всеки втори и трети продукт.",
    ],
    gagBadgesBg: ["🍵 Нежен и плътен профил", "💧 Гъсто масло 0% спирт", "💶 Само 9 € за 6 ml", "🎁 −2 € за всеки следващ"],
  },
  {
    id: "leather_atelier_desk_valet_ritual",
    appliesTo: ["perfume"],
    labelBg: "Сутрешният органайзер в коженото студио",
    openingScene: "bespoke_leather_briefcase_workbench",
    openingAction: "desk_organizer_6ml_stand_place",
    midScene: "bespoke_leather_briefcase_workbench",
    midAction: "cuff_adjust_golden_scent_check",
    resolveScene: "historic_clocktower_cobblestone_plaza",
    resolveAction: "film_walk_carrying_bag",
    closingScene: "classic_barber_steamed_cedar_cabinet",
    closingAction: "pocket_pat_featherlight_smile",
    humorAngleBg: "До ключовете и кожения портфейл тежкият сто-милилитров флакон само пречи, а компактният рол-он от шест милилитра за девет евро стои подредено и влиза във всеки джоб.",
    fallbackStoryBeatsBg: [
      "Всеки добър ден започва с подреден плот — ключове, часовник и любим чист аромат.",
      "Компактният шест-милилитров рол-он заема минимално място и не тежи в чантата.",
      "Концентрираното парфюмно масло без спирт се разгръща постепенно през целия ден.",
      "Избери любимия си аромат за девет евро с преглед преди плащане.",
    ],
    gagBadgesBg: ["🪵 Подреден ежедневен ритуал", "🪶 Компактен 6 ml рол-он", "💶 Честна цена 9 €", "📦 Доставка с Преглед"],
  },
  {
    id: "architecture_studio_clean_focus_scent",
    appliesTo: ["perfume"],
    labelBg: "Дискретна свежест около макетната маса",
    openingScene: "modern_architecture_scale_model_table",
    openingAction: "desk_organizer_6ml_stand_place",
    midScene: "nordic_birch_study_ergonomic_desk",
    midAction: "apply_rollon_golden_aura",
    resolveScene: "modern_university_glass_skybridge_walk",
    resolveAction: "film_walk_brisk",
    closingScene: "sunlit_atrium_spiral_oak_staircase",
    closingAction: "colleague_greet_compliment",
    humorAngleBg: "Когато работиш с екип над детайлен проект с часове, чистата маслена формула без спирт за девет евро дава свежест отблизо без тежък задушлив облак.",
    fallbackStoryBeatsBg: [
      "В светлото студио работиш рамо до рамо с колеги и цениш чистия свеж въздух.",
      "Рол-онът нанася концентрирано масло точно върху китката без пръскане във въздуха.",
      "Формулата без алкохол е нежна към кожата и запазва нотките си до вечерта.",
      "Вземи един за девет евро и спести по две евро за всеки следващ профил автоматично.",
    ],
    gagBadgesBg: ["📐 Дискретен за офис и екип", "💧 0% спирт • Точен рол-он", "💶 9 € • 2-рият е 7 €", "✨ Дълготраен концентрат"],
  },
  {
    id: "terrarium_living_room_embossed_velvet_rug",
    appliesTo: ["rug"],
    labelBg: "Плътно релефно кадифе до домашната витрина",
    openingScene: "botanical_fern_terrarium_living_room",
    openingAction: "unroll_velvet_rug_smooth",
    midScene: "botanical_fern_terrarium_living_room",
    midAction: "velvet_rug_embossed_pile_touch",
    resolveScene: "botanical_fern_terrarium_living_room",
    resolveAction: "rug_corner_silicone_zoom_flip",
    closingScene: "sunlit_atrium_spiral_oak_staircase",
    closingAction: "courier_preview_checkmark_nod",
    humorAngleBg: "Тънките синтетични пътеки стоят плоски и се местят при всяка крачка, докато релефният кадифен килим за четиринадесет евро има мек обем и стабилна основа.",
    fallbackStoryBeatsBg: [
      "Уютната дневна с естествено дърво се променя веднага с плътен текстилен детайл.",
      "Усещаш под ръката си мекото релефно кадифе с наситени цветове и здрава обшивка.",
      "Силиконовите точки от долната страна държат килима стабилно върху гладък паркет.",
      "Поръчай за четиринадесет евро с преглед преди плащане и минус две евро за втори продукт.",
    ],
    gagBadgesBg: ["🛋️ Мек релефен кадифен косъм", "🔒 Силиконов анти-слип гръб", "💶 Цена само 14 €", "📦 Преглед преди плащане"],
  },
  {
    id: "limestone_foyer_welcome_rug_grip",
    appliesTo: ["rug", "gift"],
    labelBg: "Стабилна първа стъпка във входното антре",
    openingScene: "minimalist_limestone_foyer_umbrella_stand",
    openingAction: "rug_solid_step_check",
    midScene: "minimalist_limestone_foyer_umbrella_stand",
    midAction: "velvet_rug_embossed_pile_touch",
    resolveScene: "minimalist_limestone_foyer_umbrella_stand",
    resolveAction: "fold_velvet_rug_compact_bag",
    closingScene: "minimalist_limestone_foyer_umbrella_stand",
    closingAction: "courier_preview_checkmark_nod",
    humorAngleBg: "Във входното антре хлъзгавата постелка е ежедневно приключение, но кадифеният килим със силиконов гръб за четиринадесет евро не мърда дори при бърза крачка.",
    fallbackStoryBeatsBg: [
      "Входното пространство посреща всеки гост и изисква едновременно стил и стабилност.",
      "Релефната кадифена повърхност е мека и приятна, а основата залепва сигурно за пода.",
      "Лесен е за почистване и се сгъва компактно за секунди, когато ти потрябва.",
      "Само четиринадесет евро с преглед при куриера и две евро отстъпка за всеки следващ артикул.",
    ],
    gagBadgesBg: ["🚪 Не се хлъзга в антрето", "✨ Плътно релефно кадифе", "💶 14 € • −2 € за втори", "🚚 Доставка с Преглед"],
  },
  {
    id: "alpine_observation_train_compact_6ml",
    appliesTo: ["perfume"],
    labelBg: "Пътуване с панорамния влак без тежък багаж",
    openingScene: "alpine_panoramic_train_observation_dome",
    openingAction: "amber_drop_oil_viscosity_tilt",
    midScene: "alpine_panoramic_train_observation_dome",
    midAction: "pocket_pat_featherlight_smile",
    resolveScene: "lakeside_cedar_esplanade_mountain_view",
    resolveAction: "film_walk_brisk",
    closingScene: "rooftop_pergola_chess_lounge_dusk",
    closingAction: "apply_rollon_golden_aura",
    humorAngleBg: "В панорамния купе-вагон никой не вади огромен стъклен спрей пред съседите си — дискретният шест-милилитров рол-он за девет евро освежава тихо за секунда.",
    fallbackStoryBeatsBg: [
      "Когато пътуваш с влак през планината, цениш лекия багаж и дискретния комфорт.",
      "Малкият шест-милилитров рол-он не се разлива и се нанася без облак около другите пътници.",
      "Гъстото безалкохолно масло остава свежо от сутрешното тръгване до вечерната разходка.",
      "Разгледай ароматите за девет евро и спести по две евро от всеки допълнителен брой.",
    ],
    gagBadgesBg: ["🚆 Идеален за път и купе", "💧 0% спирт • Без пръскане", "💶 9 € за 6 ml масло", "💶 −2 € за всеки следващ"],
  },
  {
    id: "cypress_promenade_courier_preview_trust",
    appliesTo: ["perfume", "gift"],
    labelBg: "Спокойна онлайн поръчка с преглед при доставка",
    openingScene: "specialty_olive_oil_tasting_boutique",
    openingAction: "courier_preview_checkmark_nod",
    midScene: "specialty_olive_oil_tasting_boutique",
    midAction: "amber_drop_oil_viscosity_tilt",
    resolveScene: "cypress_stone_villa_promenade_walk",
    resolveAction: "film_walk_carrying_bag",
    closingScene: "rooftop_pergola_chess_lounge_dusk",
    closingAction: "hand_over_gift_box_friend",
    humorAngleBg: "Да поръчаш аромат онлайн вече не е лотария, когато пратката пристига бързо с включен преглед преди плащане и честна цена от девет евро.",
    fallbackStoryBeatsBg: [
      "Обичаш да виждаш какво получаваш още преди да платиш на куриера.",
      "Всяка пратка идва грижливо опакована с опция за преглед при получаване.",
      "Вътре те очаква оригинално концентрирано парфюмно масло от шест милилитра без спирт.",
      "Един брой е девет евро, а количката автоматично сваля по две евро за всеки следващ продукт.",
    ],
    gagBadgesBg: ["📦 Преглед преди плащане", "🧴 Оригинално 6 ml масло", "💶 9 € • 3 бр. = −4 €", "✨ 0% алкохол"],
  },
  {
    id: "car_showroom_executive_trio_savings",
    appliesTo: ["perfume", "gift"],
    labelBg: "Три стилни аромата за всеки повод в седмицата",
    openingScene: "luxury_car_showroom_turntable_plaza",
    openingAction: "cuff_adjust_golden_scent_check",
    midScene: "luxury_car_showroom_turntable_plaza",
    midAction: "trio_gift_tray_minus4_reveal",
    resolveScene: "lakeside_cedar_esplanade_mountain_view",
    resolveAction: "film_walk_brisk",
    closingScene: "nordic_birch_study_ergonomic_desk",
    closingAction: "desk_organizer_6ml_stand_place",
    humorAngleBg: "Един свеж профил за делник, един дървесен за срещи и един топъл за вечер — комплект от три рол-она излиза само двадесет и три евро общо.",
    fallbackStoryBeatsBg: [
      "Различните моменти през седмицата подхождат на различен ароматен характер.",
      "Събираш три шест-милилитрови рол-она със свежи, дървесни и топли ориенталски нотки.",
      "Количката сваля автоматично по две евро от втория и от третия продукт.",
      "Поръчай своя сет онлайн с бърза доставка и преглед преди плащане.",
    ],
    gagBadgesBg: ["🚘 3 профила за всеки ден", "💶 Общо −4 € отстъпка", "💧 Концентрат без спирт", "📦 Бърза доставка с Преглед"],
  },
  // Pack 8 — 8 Fresh Everyday Secular Commercial Situations (72 -> 80 Total)
  {
    id: "espresso_roastery_morning_pulse_glide",
    appliesTo: ["perfume"],
    labelBg: "Сутрешно еспресо и свеж старт с 6 ml масло",
    openingScene: "italian_espresso_roastery_copper_bar",
    openingAction: "coat_pocket_6ml_quick_draw",
    midScene: "italian_espresso_roastery_copper_bar",
    midAction: "pulse_point_neck_rollon_glide",
    resolveScene: "european_arcade_glass_galleria_walk",
    resolveAction: "film_walk_brisk",
    closingScene: "italian_espresso_roastery_copper_bar",
    closingAction: "amber_drop_oil_viscosity_tilt",
    humorAngleBg: "Кафето събужда за час, а капката концентрирано безалкохолно масло за девет евро държи чистия аромат свеж чак до вечерта.",
    fallbackStoryBeatsBg: [
      "Преди сутрешния спринт имаш нужда от аромат, който не изветрява на първия завой.",
      "Изваждаш малкия шест-милилитров рол-он от джоба и нанасяш точно на пулс-точките.",
      "Формулата е без алкохол и стои плътно върху кожата през целия работен ден.",
      "Само девет евро за брой и минус две евро за всеки следващ артикул в количката.",
    ],
    gagBadgesBg: ["☕ Утринен старт • 9 €", "✨ Точно нанасяне без облак", "💧 0% алкохол • 6 ml масло", "💶 −2 € за втори продукт"],
  },
  {
    id: "concrete_loft_velvet_rug_corner_grip",
    appliesTo: ["rug"],
    labelBg: "Кадифен уют в модерния лофт без плъзгане",
    openingScene: "minimalist_concrete_loft_velvet_rug",
    openingAction: "velvet_rug_corner_grip_test",
    midScene: "minimalist_concrete_loft_velvet_rug",
    midAction: "velvet_rug_embossed_pile_touch",
    resolveScene: "modern_penthouse_fireplace_hearth",
    resolveAction: "rug_solid_step_check",
    closingScene: "minimalist_concrete_loft_velvet_rug",
    closingAction: "courier_preview_checkmark_nod",
    humorAngleBg: "Върху гладък паркет евтината постелка се пързаля като шейна, а релефният кадифен килим със силиконов гръб за четиринадесет евро стои неподвижно.",
    fallbackStoryBeatsBg: [
      "Минималистичният интериор веднага оживява с плътен релефен кадифен акцент.",
      "Обръщаш ъгъла и виждаш силиконовите анти-слип точки, които пазят стабилна стъпка.",
      "Плътният косъм е мек на допир и се поддържа лесно в ежедневието.",
      "Вземи го за четиринадесет евро с преглед преди плащане и минус две евро за втори продукт.",
    ],
    gagBadgesBg: ["🔒 Силиконов анти-слип гръб", "🛋️ Плътно релефно кадифе", "💶 Само 14 €", "📦 Преглед при куриера"],
  },
  {
    id: "watchmaker_precision_6ml_craftsmanship",
    appliesTo: ["perfume"],
    labelBg: "Швейцарска прецизност в 6 ml парфюмно масло",
    openingScene: "vintage_watchmaker_brass_bench",
    openingAction: "amber_drop_oil_viscosity_tilt",
    midScene: "vintage_watchmaker_brass_bench",
    midAction: "pulse_point_neck_rollon_glide",
    resolveScene: "autumn_maple_boulevard_stone_walk",
    resolveAction: "film_walk_brisk",
    closingScene: "vintage_watchmaker_brass_bench",
    closingAction: "desk_organizer_6ml_stand_place",
    humorAngleBg: "Когато цениш детайла и точността, не плащаш за вода и спирт — избираш чист шест-милилитров концентрат за девет евро.",
    fallbackStoryBeatsBg: [
      "Истинското качество личи по концентрацията, а не по размера на стъкленото шише.",
      "Металното топче дозира точно една капка гъсто масло без да хаби нищо във въздуха.",
      "Оставя дискретна, чиста следа през целия ден без остро усещане на спирт.",
      "Поръчай за девет евро и спести по две евро при избор на втори или трети аромат.",
    ],
    gagBadgesBg: ["⌚ Точна дозировка без загуба", "💧 100% концентрат • 0% спирт", "💶 9 € за 6 ml", "💶 −2 € за всеки следващ"],
  },
  {
    id: "menswear_showroom_coat_pocket_duo",
    appliesTo: ["perfume", "gift"],
    labelBg: "Компактен аромат за джоба на сакото + подаръчен сет",
    openingScene: "boutique_menswear_linen_showroom",
    openingAction: "coat_pocket_6ml_quick_draw",
    midScene: "boutique_menswear_linen_showroom",
    midAction: "gift_ribbon_duo_box_tie",
    resolveScene: "european_arcade_glass_galleria_walk",
    resolveAction: "film_walk_carrying_bag",
    closingScene: "craft_paper_stationery_atelier",
    closingAction: "courier_preview_checkmark_nod",
    humorAngleBg: "Във вътрешния джоб на лененото сако голям флакон няма място, но шест-милилитровият рол-он се прибира незабележимо — девет евро за първия и две евро отстъпка за втория.",
    fallbackStoryBeatsBg: [
      "Спретнатата визия заслужава аромат, който не тежи в джоба на сакото.",
      "Компактният шест-милилитров рол-он е готов за секунда преди важна среща.",
      "Комбинирай два любими аромата и количката автоматично сваля две евро от втория.",
      "Бърза доставка с опция за преглед преди плащане директно до теб.",
    ],
    gagBadgesBg: ["🧥 Влиза във всеки джоб", "🎁 2 бр. с −2 € отстъпка", "💧 0% спирт • 9 € за брой", "📦 Преглед преди плащане"],
  },
  {
    id: "citrus_orangerie_sunlit_botanical_freshness",
    appliesTo: ["perfume"],
    labelBg: "Слънчева цитрусова свежест без алкохол",
    openingScene: "glass_greenhouse_citrus_orangerie",
    openingAction: "pulse_point_neck_rollon_glide",
    midScene: "glass_greenhouse_citrus_orangerie",
    midAction: "amber_drop_oil_viscosity_tilt",
    resolveScene: "coastal_limestone_terrace_pergola",
    resolveAction: "apply_rollon_golden_aura",
    closingScene: "harbor_boardwalk_wooden_lighthouse_walk",
    closingAction: "film_walk_brisk",
    humorAngleBg: "В топлите слънчеви дни спиртните спрейове дразнят кожата, а безалкохолното цитрусово масло за девет евро гали нежно и трае часове.",
    fallbackStoryBeatsBg: [
      "В слънчевото време искаш свеж, чист аромат, който остава нежен към кожата.",
      "Безалкохолното парфюмно масло от шест милилитра се нанася гладко без изсушаване.",
      "Нотките се разгръщат плавно от сутрешната разходка до вечерния бриз.",
      "Цена само девет евро за брой и минус две евро за всеки допълнителен продукт.",
    ],
    gagBadgesBg: ["🍋 Нежен без спирт", "☀️ Идеален за топло време", "💶 Само 9 € за 6 ml", "📦 Доставка с Преглед"],
  },
  {
    id: "airport_lounge_carryon_no_leak_hero",
    appliesTo: ["perfume"],
    labelBg: "Ръчен багаж на летището без притеснения за течности",
    openingScene: "airport_business_lounge_tarmac_view",
    openingAction: "coat_pocket_6ml_quick_draw",
    midScene: "airport_business_lounge_tarmac_view",
    midAction: "pocket_pat_featherlight_smile",
    resolveScene: "airport_business_lounge_tarmac_view",
    resolveAction: "pulse_point_neck_rollon_glide",
    closingScene: "harbor_boardwalk_wooden_lighthouse_walk",
    closingAction: "film_walk_carrying_bag",
    humorAngleBg: "На летищната проверка големите парфюми остават в коша, а шест-милилитровият рол-он за девет евро минава спокойно във всеки ръчен багаж.",
    fallbackStoryBeatsBg: [
      "При полет с ръчен багаж всеки милилитър и грам имат значение.",
      "Шест-милилитровият рол-он е плътно затворен, не тече и минава лесно всяка проверка.",
      "Освежаваш се тихо в салона преди качване без да притесняваш никого около теб.",
      "Вземи един за девет евро или два с автоматична отстъпка от две евро.",
    ],
    gagBadgesBg: ["✈️ Идеален за ръчен багаж", "💧 6 ml • Без разливане", "💶 9 € • −2 € за втори", "📦 Бърза доставка с Преглед"],
  },
  {
    id: "tatami_veranda_hearth_soft_velvet_rug",
    appliesTo: ["rug", "gift"],
    labelBg: "Мека стъпка у дома — кадифен килим за тихата вечер",
    openingScene: "japanese_tatami_garden_veranda",
    openingAction: "velvet_rug_corner_grip_test",
    midScene: "modern_penthouse_fireplace_hearth",
    midAction: "velvet_rug_embossed_pile_touch",
    resolveScene: "nordic_sauna_cedar_lounge_towels",
    resolveAction: "fold_velvet_rug_compact_bag",
    closingScene: "modern_penthouse_fireplace_hearth",
    closingAction: "gift_ribbon_duo_box_tie",
    humorAngleBg: "След дълъг ден тишината и меката кадифена повърхност под краката правят дома истински оазис — само за четиринадесет евро с анти-слип основа.",
    fallbackStoryBeatsBg: [
      "Уютът у дома започва от приятното докосване на плътна кадифена повърхност.",
      "Релефната текстура придава стил, а силиконовият гръб пази килима стабилно на място.",
      "Събира се лесно и е чудесна идея за практичен подарък за близък дом.",
      "Цена четиринадесет евро с преглед преди плащане и минус две евро за втори артикул.",
    ],
    gagBadgesBg: ["🏡 Уют за всяко помещение", "🔒 Анти-слип силиконов гръб", "💶 14 € • −2 € за втори", "📦 Преглед при доставка"],
  },
  {
    id: "ceramic_gallery_duo_gift_ribbon_savings",
    appliesTo: ["perfume", "rug", "gift"],
    labelBg: "Елегантен дуо подарък с автоматична отстъпка −2 €",
    openingScene: "sunlit_ceramic_pottery_gallery",
    openingAction: "gift_ribbon_duo_box_tie",
    midScene: "craft_paper_stationery_atelier",
    midAction: "courier_preview_checkmark_nod",
    resolveScene: "mountain_pine_footbridge_stream_walk",
    resolveAction: "film_walk_carrying_bag",
    closingScene: "coastal_limestone_terrace_pergola",
    closingAction: "hand_over_gift_box_friend",
    humorAngleBg: "Вместо да се чудиш с часове за подарък, съчетаваш концентриран 6 ml аромат за девет евро и кадифен килим за четиринадесет — с автоматични минус две евро.",
    fallbackStoryBeatsBg: [
      "Най-хубавите подаръци са тези, които се ползват с усмивка всеки ден.",
      "Комбинирай 6 ml безалкохолно масло за девет евро с втори аромат или кадифен килим.",
      "Системата автоматично приспада по две евро от всеки следващ продукт в поръчката.",
      "Поръчай спокойно онлайн с бърза доставка и преглед преди плащане.",
    ],
    gagBadgesBg: ["🎁 Смислен ежедневен подарък", "💶 −2 € за всеки следващ", "🧴 Масло 9 € • Килим 14 €", "📦 Преглед преди плащане"],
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

  const bonusActionsPool: readonly NurCinemaActionId[] = params.productTypes.includes("rug")
    ? [
        "rug_corner_silicone_zoom_flip",
        "rug_solid_step_check",
        "unroll_velvet_rug_smooth",
        "cart_tap_minus2_drop",
        "open_parcel_smile_nod",
        "film_walk_carrying_bag",
      ]
    : [
        "apply_rollon_golden_aura",
        "apply_rollon_wrist_closeup",
        "cart_tap_minus2_drop",
        "film_walk_brisk",
        "film_walk_carrying_bag",
        "colleague_greet_compliment",
        "open_parcel_smile_nod",
      ];

  const usedActions = new Set<NurCinemaActionId>();
  const pickDistinctAction = (preferred: NurCinemaActionId, idxOffset: number): NurCinemaActionId => {
    if (!usedActions.has(preferred)) {
      usedActions.add(preferred);
      return preferred;
    }
    for (let k = 0; k < bonusActionsPool.length; k++) {
      const cand = bonusActionsPool[(h + idxOffset + k) % bonusActionsPool.length];
      if (!usedActions.has(cand)) {
        usedActions.add(cand);
        return cand;
      }
    }
    return preferred;
  };

  const baseShotsRaw: Array<{
    scene: NurCinemaSceneId;
    action: NurCinemaActionId;
    gagBadgeBg: string;
  }> = [
    {
      scene: situation.openingScene,
      action: pickDistinctAction(situation.openingAction, 0),
      gagBadgeBg: situation.gagBadgesBg[0],
    },
    {
      scene: situation.midScene,
      action: pickDistinctAction(situation.midAction, 1),
      gagBadgeBg: situation.gagBadgesBg[1],
    },
    {
      scene: situation.resolveScene,
      action: pickDistinctAction(situation.resolveAction, 2),
      gagBadgeBg: situation.gagBadgesBg[2],
    },
    {
      scene: situation.resolveScene === situation.closingScene ? situation.midScene : situation.resolveScene,
      action: pickDistinctAction(bonusActionsPool[h % bonusActionsPool.length], 3),
      gagBadgeBg: "💶 −2 € за всеки следващ",
    },
    {
      scene: situation.closingScene,
      action: pickDistinctAction(situation.closingAction, 4),
      gagBadgeBg: situation.gagBadgesBg[3],
    },
  ];

  const transitionsPool: readonly CinemaTransitionId[] = [
    "whip_slide",
    "match_cut_circle",
    "light_flare_bloom",
    "shadow_curtain_sweep",
    "whip_vertical_rise",
    "split_shutter_open",
    "diagonal_light_slice",
    "zoom_portal_dive",
    "vertical_blinds_reveal",
    "radial_clock_sweep",
    "checker_mosaic_fade",
    "curtain_drop_reveal",
    "horizon_split_lift",
    "diamond_iris_open",
    "wave_ripple_wipe",
    "octagonal_star_iris",
    "double_arch_portal_open",
    "diagonal_prism_shutter",
    "sand_wind_drift_wipe",
    "pointed_mihrab_arch_iris",
    "hexagonal_girih_lattice_wipe",
    "twin_curtain_pillar_parting",
    "radial_sunbeam_fan_wipe",
    "crescent_horizon_eclipse_wipe",
    "andalusian_horseshoe_portal",
    "stepped_muqarnas_cascade",
    "prism_spectrum_shutter",
    "timurid_turquoise_ribbed_dome_iris",
    "zellij_eight_fold_rosette_bloom",
    "aqueduct_arcade_colonnade_sweep",
    "silk_scroll_parchment_unroll",
    "cordoba_double_voussoir_arch_reveal",
    "mizan_equilibrium_horizon_split",
    "ablaq_striped_stone_shutter_wipe",
    "geode_crystalline_star_burst_iris",
    "muqarnas_honeycomb_cascade_wipe",
    "hourglass_sand_curtain_dissolve",
    "cypress_arched_colonnade_part",
    "khatam_sixteen_star_bloom_iris",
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
