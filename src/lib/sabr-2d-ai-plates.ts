/**
 * SABR 2D BESPOKE AI PLATE GENERATOR (@sabr.stories4 Pure 2D Cel-Shaded Art Engine)
 *
 * Generates unique, cohesive, story-matched 9:16 2D cel-shaded illustrations
 * (normalized to 1242x2208 = 15% overscan over 1080x1920 for smooth 60fps camera moves)
 * for every ~3.8s–5.2s visual shot of a `Sabr2DStoryPlan`:
 *
 *   1. Optimal DP shot grouping (4–13 unique shots, strict symbolic lock on Prophet /
 *      Angel / Sahabah / Divine Essence / Quran-intro beats, >=50% zero-human ratio).
 *   2. Gemini Story-Shot Art Director (`planUniqueShotPrompts`) producing 100% unique,
 *      literal, Bulgarian-story-matched English visual prompts with varied camera angles,
 *      color moods, weather, and non-repeating camera moves — plus a 20-scene
 *      deterministic Bulgarian-keyword fallback library.
 *   3. Shot 0 Style Lock -> Shots 1..N parallel generation (concurrency = 4) using
 *      `geminiGenerateImage` (`gemini-nano-banana-3` via evergreen resolver) with
 *      seamless Hugging Face `FLUX.1-schnell` free cloud fallback when `HF_TOKEN` is set.
 *   4. Strict Fail-Closed Verification:
 *      - `sharp` Lanczos3 normalization to 1242x2208 PNG + blank/solid frame guard
 *      - 64-bit grayscale BigInt dHash (`9x8`), rejecting near-duplicates (Hamming < 11)
 *      - Fail-closed Vision Gate (`geminiImageAnalysis`, 20s timeout) verifying zero
 *        faces, zero women/animals/birds/instruments/occult symbols, zero readable text,
 *        and authentic 2D cel-shaded style
 *      - Automatic single retry with a guaranteed-safe 100% symbolic scene before clean
 *        fallback drop to procedural 2D worlds.
 */

import {
  fetchWithTimeout,
  geminiChat,
  geminiGenerateImage,
  geminiImageAnalysis,
} from "./gemini";
import type {
  Sabr2DBeatPlan,
  Sabr2DCameraMove,
  Sabr2DStoryPlan,
  Sabr2DTransition,
  Sabr2DWeather,
} from "./sabr-2d-worlds";

// ============================================================================
// PUBLIC CONTRACT TYPES & CONSTANTS
// ============================================================================

export const SABR_2D_PLATE_WIDTH = 1242;
export const SABR_2D_PLATE_HEIGHT = 2208;
export const SABR_2D_DHASH_MIN_DISTANCE = 11;

export type Sabr2DAICameraMove =
  | "slow_push_in"
  | "dramatic_pull_out"
  | "pan_left_reveal"
  | "pan_right_reveal"
  | "low_angle_rise"
  | "tilt_up_sky"
  | "parallax_drift";

export type Sabr2DAIWeather =
  | "none"
  | "rain_storm"
  | "wind_leaves"
  | "glow_motes"
  | "stars"
  | "soundwaves"
  | "light_rays";

export type Sabr2DCameraAngle =
  | "wide_establishing"
  | "dramatic_low_angle"
  | "interior_looking_out"
  | "intimate_object_closeup"
  | "over_shoulder_horizon"
  | "high_angle"
  | "silhouette_backlit"
  | "minimal_obsidian_symbol";

export interface GenerateSabr2DPlatesParams {
  plan: Sabr2DStoryPlan;
  scriptText: string;
  titleText?: string;
  scriptureReference?: string;
  characterMode?: "none" | "faceless_silhouettes" | "shaykh_3d_halal" | string;
  symbolicOnlyOverride?: boolean;
  maxUniqueShots?: number;
  onProgress?: (pct: number, msg: string) => void;
}

export interface GenerateSabr2DPlatesResult {
  plan: Sabr2DStoryPlan;
  plates: Map<number, Buffer>; // plateShotIndex -> normalized 1242x2208 PNG Buffer
  generatedCount: number;
  providerSummary: string;
}

export interface Sabr2DShotGroup {
  shotIndex: number;
  beatIndices: number[];
  startSec: number;
  endSec: number;
  durationSec: number;
  spokenText: string;
  isSymbolicOnly: boolean;
  allowHumanFigure: boolean;
  allowsBirthTopic: boolean;
  dominantWorldId: Sabr2DBeatPlan["worldId"];
}

export interface Sabr2DShotPromptSpec {
  shotIndex: number;
  locationKey: string;
  cameraAngle: Sabr2DCameraAngle;
  colorMood: string;
  includesHuman: boolean;
  weather: Sabr2DAIWeather;
  cameraMove: Sabr2DAICameraMove;
  prompt: string;
}

// ============================================================================
// STRICT SALAFI HALAL GUARDS & ALLOWED ENUM SETS
// ============================================================================

const PROPHET_MENTION_RE =
  /(пророк|пратеник|пейгамбер|мухаммед|мухаммад|ибрахим|муса|иса|юсуф|нух|адам|дауд|сюлейман|сулейман|юнус|якуб|аюб|айюб|исмаил|исхак|закария|яхя|лут|шуайб|салих|худ|иляс|идри[сз]|ﷺ|с\.а\.с\.|\bprophet\b|\bmessenger\b|\bmuhammad\b|\bibrahim\b|\bmusa\b|\bisa\b|\byusuf\b|\bnuh\b|\badam\b|\bdawud\b|\bsulayman\b|\byunus\b|\byaqub\b|\bayyub\b|\bpbuh\b)/iu;

const ANGEL_MENTION_RE =
  /(ангел|джибрил|микаил|мелек|меляик|исрафил|азраил|маляик|\bangel\b|\bjibril\b|\bmikail\b|\bgabriel\b)/iu;

const DIVINE_ESSENCE_MENTION_RE =
  /(арш|тронът\s+на\s+аллах|трона\s+на\s+аллах|ликът\s+на\s+аллах|лика\s+на\s+аллах|лицето\s+на\s+аллах|ръката\s+на\s+аллах|окото\s+на\s+аллах|същността\s+на\s+аллах|\bthrone\s+of\s+allah\b|\bface\s+of\s+allah\b|\bessence\s+of\s+allah\b)/iu;

const SAHABAH_MENTION_RE =
  /(сподвижни|радияллаху|абу\s+бакр|умар\s+ибн|усман\s+ибн|али\s+ибн|ибн\s+умар|ибн\s+аббас|ибн\s+масуд|абу\s+хурайра|анас\s+ибн|муаз\s+ибн|аиша|хадиджа|фатима)/iu;

const QURAN_INTRO_BEAT_RE =
  /\[КОРАН_ИНТРО\]|откровението на свещения коран|свещеният коран озарява|знаменията на аллах в златната зора/iu;

const BIRTH_TOPIC_RE =
  /(раждан|новороден|бебе|младенец|родил|майчина\s+утроба|\bbaby\b|\binfant\b|\bnewborn\b|\bbirth\b)/iu;

const HUMAN_SUITABLE_RE =
  /(ти|теб|твоят|твоята|твоето|човек|вярващ|върви|крачи|стои|чака|отлага|молитв|суджуд|намаз|изкач|борба|уморен|самот|сълз|изпитан|търпен|пътник|странник)/iu;

const HUMAN_PROMPT_MENTION_RE =
  /\b(man|men|person|people|human|traveler|traveller|stick[- ]figure|believer|worshipper|pilgrim|boy|child|children|baby|babies|infant|woman|women|girl|crowd|kufi|tunic|(?:solitary|male|human|hooded|praying|standing|walking|faceless)\s+(?:figure|silhouette)|(?:human|praying|raised|outstretched)\s+hands?)\b/i;

const FORBIDDEN_PROMPT_TERMS_RE =
  /\b(eyes?|eyebrows?|nose|mouth|lips|ears?|fingers?|toes?|smiling|smile|tears on face|facial|beard|mustache|woman|women|girl|lady|female|bird|birds|dove|eagle|crow|cat|dog|camel|horse|wolf|lion|animal|animals|guitar|violin|piano|flute|drum|oud|music notes?|cross|crucifix|pentagram|idol|statue|buddha|tasbih|misbaha|subhah|prayer beads|rosary|genie|aladdin|magic lamp|oil lamp)\b/i;

/**
 * Removes explicit negative clauses ("ZERO eyes", "NO birds or animals", "without faces")
 * before scanning AI-authored prompts for accidentally requested forbidden subjects.
 */
function stripNegatedSafetyClauses(text: string): string {
  return text
    .replace(/\([^)]*\b(?:zero|no|without|never|forbid(?:den)?)\b[^)]*\)/gi, " ")
    .replace(
      /\b(?:strictly\s+)?(?:zero|no|without|free\s+of|devoid\s+of|never)\s+(?:visible\s+|readable\s+|human\s+|male\s+|female\s+|facial\s+|musical\s+|occult\s+|flying\s+)?[a-z/-]+(?:\s*(?:,|\/|\bor\b|\band\b)\s*(?:zero\s+|no\s+)?(?:human\s+|facial\s+|musical\s+)?[a-z/-]+)*/gi,
      " ",
    );
}

const ALLOWED_CAMERA_MOVES: readonly Sabr2DAICameraMove[] = [
  "slow_push_in",
  "dramatic_pull_out",
  "pan_left_reveal",
  "pan_right_reveal",
  "low_angle_rise",
  "tilt_up_sky",
  "parallax_drift",
];

const ALLOWED_WEATHERS: readonly Sabr2DAIWeather[] = [
  "none",
  "rain_storm",
  "wind_leaves",
  "glow_motes",
  "stars",
  "soundwaves",
  "light_rays",
];

const ALLOWED_CAMERA_ANGLES: readonly Sabr2DCameraAngle[] = [
  "wide_establishing",
  "dramatic_low_angle",
  "interior_looking_out",
  "intimate_object_closeup",
  "over_shoulder_horizon",
  "high_angle",
  "silhouette_backlit",
  "minimal_obsidian_symbol",
];

const KUFI_COLORS = ["deep emerald", "amber gold", "terracotta", "slate teal"] as const;

const HF_FLUX_SCHNELL_URL =
  "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell";

// ============================================================================
// MASTER STYLE LOCK & STYLE REFERENCE DIRECTIVE
// ============================================================================

const SABR_2D_MASTER_STYLE_LOCK = [
  "2D minimalist cel-shaded graphic-novel and After Effects vector animation frame in the signature modern Islamic storytelling aesthetic ('Minimalist art, maximalist wisdom').",
  "Clean flat-to-soft 2D cel shading with crisp 2px-3px dark ink outlines (#0B0E14) and rich atmospheric midnight-navy, obsidian slate, deep emerald green, and warm glowing amber-gold lighting.",
  "STRICTLY 2D FLAT CEL-SHADED ILLUSTRATION — FORBIDDEN: 3D CGI, Pixar, Blender plastic render, photorealism, oil painting, blurry watercolor smudges.",
  "ZERO TEXT OF ANY KIND: strictly NO words, NO letters, NO numbers, NO Arabic script, NO Latin script, NO Cyrillic script, NO compass cardinal letters (N/E/S/W), NO clock numerals, NO signage, NO watermarks.",
  "Composition for 9:16 vertical mobile frame: keep the top 30% dark, clean, and uncluttered (midnight sky, dark cave rock ceiling, deep tree canopy shadow, or obsidian void) for crisp white-and-gold subtitle headroom; place the primary visual drama in the middle and lower-middle (35% to 82%).",
  "STRICT SALAFI HALAL COMPLIANCE: ZERO human faces, ZERO eyes, ZERO eyebrows, ZERO noses, ZERO mouths, ZERO ears, ZERO separated fingers, ZERO realistic human anatomy, ZERO women or girls, ZERO animals, ZERO birds, ZERO musical instruments, ZERO tasbih/prayer beads (misbaha), ZERO Aladdin/genie magic oil lamps, ZERO crosses or occult symbols.",
].join(" ");

const STYLE_REFERENCE_DIRECTIVE =
  "STYLE REFERENCE ONLY: Match ONLY the 2D cel-shaded ink-outline art style, line weight, and midnight-emerald-amber color grading of the reference image — create a COMPLETELY NEW scene, new location, new camera angle, and new focal subject as described below! Do NOT copy the environment, framing, or foreground objects from the reference image.";

export function buildMasterStylePrompt(
  scenePrompt: string,
  options: {
    hasStyleReference: boolean;
    allowHumanFigure: boolean;
    allowsBirthTopic?: boolean;
    extraReinforcement?: string;
  },
): string {
  const parts: string[] = [SABR_2D_MASTER_STYLE_LOCK];
  if (options.hasStyleReference) {
    parts.push(STYLE_REFERENCE_DIRECTIVE);
  }
  if (!options.allowHumanFigure) {
    parts.push(
      "MANDATORY ZERO HUMAN FIGURES: pure atmospheric 2D cel-shaded architecture, nature, or symbolic objects ONLY — NO people, NO silhouettes, NO hands, NO human shapes anywhere in the frame.",
    );
  } else {
    const birthClause = options.allowsBirthTopic
      ? ""
      : " STRICTLY NO babies, NO infants, NO toddlers, NO children.";
    parts.push(
      `HUMAN FIGURE RULE: At most ONE solitary minimalist faceless 2D cel-shaded male figure seen from 3/4 back view or clean side silhouette, completely blank smooth white circular/oval head (STRICTLY ZERO eyes, ZERO eyebrows, ZERO nose, ZERO mouth, ZERO ears, ZERO facial features), slender white tunic and rounded limbs with crisp #0B0E14 dark ink outlines, wearing a small solid-colored kufi skullcap.${birthClause}`,
    );
  }
  if (options.extraReinforcement) {
    parts.push(options.extraReinforcement);
  }
  parts.push(`SCENE TO ILLUSTRATE: ${scenePrompt.trim()}`);
  return parts.join(" ");
}

// ============================================================================
// 20-SCENE DETERMINISTIC SALAFI HALAL FALLBACK LIBRARY
// ============================================================================

interface DeterministicSceneTemplate {
  locationKey: string;
  cameraAngle: Sabr2DCameraAngle;
  colorMood: string;
  weather: Sabr2DAIWeather;
  defaultCameraMove: Sabr2DAICameraMove;
  keywords: RegExp;
  symbolicPrompt: string;
  humanPrompt?: string;
}

const DETERMINISTIC_SCENE_LIBRARY: readonly DeterministicSceneTemplate[] = [
  {
    locationKey: "cave_threshold_night",
    cameraAngle: "wide_establishing",
    colorMood: "midnight_navy_and_amber_sanctuary",
    weather: "stars",
    defaultCameraMove: "slow_push_in",
    keywords: /(пещер|кахф|убежищ|скрит|планин|бягств|cave|kahf|refuge)/iu,
    symbolicPrompt:
      "Wide dramatic 2D cel-shaded cliffside view of a towering jagged stone mountain cave mouth at night overlooking misty dark valley city bokeh lights far below; warm golden-amber sanctuary light spills peacefully from inside the arched stone entrance. Deep midnight navy sky with dark scalloped clouds across the top 32%.",
    humanPrompt:
      "Wide dramatic 2D cel-shaded view of a solitary minimalist faceless male traveler (slender smooth white tunic, crisp #0B0E14 ink outline, completely blank featureless white circular head wearing a small deep emerald kufi skullcap, seen from 3/4 back angle) pausing at the rocky threshold of a towering dark mountain cave at night. Distant misty valley lights glow far below; warm amber sanctuary light radiates inside the cave. Deep midnight sky fills the top 32%.",
  },
  {
    locationKey: "cave_interior_dawn_beam",
    cameraAngle: "interior_looking_out",
    colorMood: "obsidian_rock_and_golden_dawn",
    weather: "light_rays",
    defaultCameraMove: "dramatic_pull_out",
    keywords: /(светлин|зора|изгрев|покой|сакина|килим|пещер|dawn|sanctuary|rug)/iu,
    symbolicPrompt:
      "Atmospheric 2D cel-shaded interior view looking out from inside a quiet dark stone cave toward a rugged arched opening. A luminous golden-amber beam of dawn light cuts diagonally across the shadowed cave floor, illuminating floating golden dust motes and a simple woven deep emerald prayer rug resting peacefully on flat stone. Dark shadowed stone cave ceiling fills the top 34%.",
  },
  {
    locationKey: "storm_sapling_resilience",
    cameraAngle: "dramatic_low_angle",
    colorMood: "stormy_slate_and_emerald_glow",
    weather: "rain_storm",
    defaultCameraMove: "low_angle_rise",
    keywords: /(сабр|сабър|търпен|буря|дъжд|изпитан|трудн|вятър|корен|sabr|patience|storm|rain)/iu,
    symbolicPrompt:
      "Dramatic low-angle 2D cel-shaded shot of a single vibrant green young sapling bending resiliently in diagonal driving rain on a wet dark mossy stone ledge, while behind it rises a massive shadowed silhouette of an ancient tree trunk. A narrow warm amber break in the storm clouds glows low on the distant horizon. Dark stormy slate sky and deep tree canopy shadow occupy the top 32%.",
  },
  {
    locationKey: "breaking_iron_chain_obsidian",
    cameraAngle: "minimal_obsidian_symbol",
    colorMood: "obsidian_black_and_molten_gold",
    weather: "glow_motes",
    defaultCameraMove: "slow_push_in",
    keywords: /(вериг|дълг|бреме|оков|освобод|тежест|болка|счуп|издърж|chain|debt|burden|hardship)/iu,
    symbolicPrompt:
      "Minimalist dramatic 2D cel-shaded symbolic composition on a deep obsidian-indigo void: a heavy weathered dark-iron chain suspended across the lower-middle frame snapping cleanly at the center link, releasing a sharp burst of warm golden-amber sparks and luminous embers into dark mist. Clean unbroken dark obsidian void fills the top 35%.",
  },
  {
    locationKey: "rainy_lane_amber_umbrella",
    cameraAngle: "silhouette_backlit",
    colorMood: "midnight_rain_and_terracotta_glow",
    weather: "rain_storm",
    defaultCameraMove: "pan_right_reveal",
    keywords: /(улиц|самот|сълз|отхвърл|уморен|тежко|чадър|крач|lonely|rain|rejected|tired)/iu,
    symbolicPrompt:
      "Moody 2D cel-shaded nocturnal stone alleyway glistening with slanted rain and dark puddles reflecting warm amber lantern light from arched stone niches; a single burnt-orange umbrella rests peacefully beside a glowing pierced-brass lantern on wet flagstones. Deep shadowed rooftops and dark storm clouds fill the top 32%.",
    humanPrompt:
      "Backlit 2D cel-shaded silhouette view along a rain-slicked midnight stone alleyway: a solitary minimalist faceless male traveler seen from behind (blank smooth white head, crisp #0B0E14 ink outlines, terracotta kufi partially tucked under a bold burnt-orange umbrella) walking steadily toward a distant warm golden archway glow. Dark storm sky and shadowed stone eaves fill the top 32%.",
  },
  {
    locationKey: "blank_clock_archway_hall",
    cameraAngle: "dramatic_low_angle",
    colorMood: "cold_slate_and_amber_brass",
    weather: "soundwaves",
    defaultCameraMove: "slow_push_in",
    keywords: /(време|часовник|отлага|утре|закъсн|чака|младост|старост|годин|clock|time|later|tomorrow)/iu,
    symbolicPrompt:
      "Dramatic low-angle 2D cel-shaded interior of a towering dark slate vaulted transit hall: mounted high on the central stone arch is a massive antique brass analog clock face featuring ONLY 12 clean geometric golden tick dashes and glowing brass hands (STRICTLY ZERO numbers, ZERO Roman numerals, ZERO letters or signs). Long shadows stretch across empty dark floor tiles. Deep shadowed vaulted ceiling fills the top 32%.",
  },
  {
    locationKey: "golden_hourglass_obsidian",
    cameraAngle: "intimate_object_closeup",
    colorMood: "obsidian_indigo_and_warm_gold",
    weather: "glow_motes",
    defaultCameraMove: "dramatic_pull_out",
    keywords: /(изтич|миг|живот|кратък|смърт|възраст|пясък|ахира|аср|hourglass|age|short|death)/iu,
    symbolicPrompt:
      "Intimate 2D cel-shaded closeup of an ornate obsidian-and-brass sand hourglass resting on rough dark basalt stone: fine luminous golden sand trickles steadily through the narrow glass waist while tiny golden dust motes drift around the glass rim. Uncluttered dark midnight-navy background fills the top 34%.",
  },
  {
    locationKey: "distant_kaaba_horizon_glow",
    cameraAngle: "over_shoulder_horizon",
    colorMood: "twilight_indigo_and_sacred_gold",
    weather: "stars",
    defaultCameraMove: "pan_left_reveal",
    keywords: /(хадж|мека|кааба|кибла|пътув|поклон|свещен|hajj|makkah|kaaba|qibla)/iu,
    symbolicPrompt:
      "Expansive 2D cel-shaded twilight panorama from a dark rocky desert ridge overlooking a sweeping valley: far on the horizon, a stark black geometric cubic sanctuary silhouette glows softly inside a serene halo of warm golden dawn light and subtle ringed courtyard arches. Clean deep starry midnight sky occupies the top 35%.",
    humanPrompt:
      "Over-the-shoulder 2D cel-shaded horizon shot from a dark rocky ridge at twilight: in the lower-left foreground stands a solitary minimalist faceless male traveler seen from behind (blank smooth white circular head, amber gold kufi skullcap, crisp #0B0E14 ink outlines) gazing across a misty desert valley toward a distant radiant golden sanctuary halo around a stark black geometric cubic silhouette on the horizon. Deep starry sky fills the top 34%.",
  },
  {
    locationKey: "moonlit_window_open_mushaf",
    cameraAngle: "interior_looking_out",
    colorMood: "moonlit_teal_and_warm_parchment_gold",
    weather: "glow_motes",
    defaultCameraMove: "slow_push_in",
    keywords: /(коран|аят|сура|чете|книга|нощ|тахаджуд|стая|тишин|прозорец|quran|book|night|tahajjud)/iu,
    symbolicPrompt:
      "Serene 2D cel-shaded nocturnal room interior beside a pointed arched stone window glowing with cool silver-blue moonlight and a crescent moon outside. On a carved dark-wood rehal bookstand rests an open antique leather book radiating soft golden light from purely abstract geometric border flourishes (STRICTLY ZERO readable letters, ZERO Arabic or Latin text). Deep shadowed interior wall and ceiling occupy the top 32%.",
  },
  {
    locationKey: "dark_room_prayer_mat_moonbeam",
    cameraAngle: "high_angle",
    colorMood: "deep_indigo_and_emerald_moonlight",
    weather: "light_rays",
    defaultCameraMove: "parallax_drift",
    keywords: /(телефон|екран|скрол|изкушен|разсейв|грях|сън|тайно|сам|phone|scroll|sin|repent|tawbah)/iu,
    symbolicPrompt:
      "High-angle contemplative 2D cel-shaded interior of a quiet dark bedroom at midnight: a small dark featureless smartphone lies face-down and dormant on a shadowed wooden desk, while across the room a wide diagonal silver-gold moonbeam from an arched window illuminates a clean unfurled deep-emerald prayer mat on dark wooden planks. Dark shadowed walls fill the top 32%.",
  },
  {
    locationKey: "astrolabe_light_beam_mosque",
    cameraAngle: "intimate_object_closeup",
    colorMood: "midnight_slate_and_radiant_gold",
    weather: "light_rays",
    defaultCameraMove: "pan_right_reveal",
    keywords: /(напътств|хидая|прав|път|посока|таухид|истин|джамия|компас|guidance|hidayah|path|tawheed)/iu,
    symbolicPrompt:
      "Dramatic 2D cel-shaded closeup on a dark basalt cliff ledge: an ornate antique brass Islamic astrolabe ring adorned ONLY with pure smooth geometric curves and blank unmarked brass arcs (STRICTLY ZERO letters, ZERO N/E/S/W compass markings, ZERO numerals). Its glowing golden pointer projects a crisp straight beam of warm golden light across a foggy dark mountain valley toward a distant illuminated mosque dome silhouette. Clean dark starry night sky fills the top 33%.",
  },
  {
    locationKey: "golden_mizan_scales_obsidian",
    cameraAngle: "minimal_obsidian_symbol",
    colorMood: "obsidian_and_celestial_gold",
    weather: "glow_motes",
    defaultCameraMove: "dramatic_pull_out",
    keywords: /(везна|мизан|съден|отчет|дела|дунйа|справедлив|вечно|избор|scales|mizan|dunya|judgment)/iu,
    symbolicPrompt:
      "Minimalist 2D cel-shaded symbolic composition against an atmospheric deep obsidian-navy backdrop: a tall antique brass balance scale with crisp #0B0E14 ink outlines suspended in faint golden mist; one brass pan radiates pure serene warm amber light tilting firmly downward with weight, while the opposite pan holds dim cracked dark pebbles drifting upward like dust. Clean dark obsidian backdrop fills the top 34%.",
  },
  {
    locationKey: "mosque_courtyard_fajr_arches",
    cameraAngle: "wide_establishing",
    colorMood: "deep_emerald_teal_and_fajr_amber",
    weather: "light_rays",
    defaultCameraMove: "pan_left_reveal",
    keywords: /(намаз|фаджр|суджуд|езан|азан|джами|молитв|абдест|зора|salah|fajr|adhan|mosque|prayer)/iu,
    symbolicPrompt:
      "Wide architectural 2D cel-shaded view of serene dark-teal pointed Islamic stone arches surrounding a rain-washed marble mosque courtyard at pre-dawn Fajr: hanging pierced-brass lanterns glow warm amber-gold and reflect cleanly in the dark wet courtyard stone as a delicate strip of pale golden dawn rises behind a distant slender minaret. Deep pre-dawn midnight sky fills the top 32%.",
  },
  {
    locationKey: "mountain_ridge_steep_path_lantern",
    cameraAngle: "dramatic_low_angle",
    colorMood: "slate_indigo_and_emerald_beacon",
    weather: "wind_leaves",
    defaultCameraMove: "tilt_up_sky",
    keywords: /(изкач|планин|връх|рай|дженнет|усилие|борба|постоянств|нагоре|стръм|climb|mountain|jannah)/iu,
    symbolicPrompt:
      "Dramatic low-angle 2D cel-shaded mountain ascent: rugged dark basalt stone steps wind steeply upward along a shadowed cliffside ridge beneath swirling midnight-indigo clouds, guided by small glowing brass path lanterns leading toward a warm golden-emerald light beacon cresting the high peak. Deep dark night clouds occupy the top 32%.",
    humanPrompt:
      "Dramatic low-angle 2D cel-shaded mountain climb: a solitary minimalist faceless male traveler seen from behind (blank smooth white head, crisp #0B0E14 dark ink outline, slender white tunic, slate teal kufi skullcap, wooden walking staff) ascending rugged dark stone mountain steps toward a warm golden summit glow peeking through twilight clouds. Dark midnight sky occupies the top 32%.",
  },
  {
    locationKey: "desert_lantern_dunes_night",
    cameraAngle: "over_shoulder_horizon",
    colorMood: "midnight_cobalt_and_warm_lantern_gold",
    weather: "stars",
    defaultCameraMove: "parallax_drift",
    keywords: /(пустин|фенер|светлин|нур|странник|нощ|звезд|води|desert|lantern|nur|stars)/iu,
    symbolicPrompt:
      "Sweeping 2D cel-shaded desert night panorama: crisp cel-shaded curves of midnight-blue sand dunes stretch toward distant mesas while a single ornate pierced-brass Moroccan lantern rests on the foreground dune crest, casting warm geometric amber light ripples across the dark sand. Expansive clean deep-navy starry sky occupies the top 35%.",
  },
  {
    locationKey: "forked_crossroads_mist_valley",
    cameraAngle: "high_angle",
    colorMood: "stormy_violet_slate_vs_warm_gold",
    weather: "wind_leaves",
    defaultCameraMove: "slow_push_in",
    keywords: /(кръстопът|избор|лъжа|ширк|измам|спасение|решение|върв|crossroads|choice|truth|falsehood)/iu,
    symbolicPrompt:
      "High-angle 2D cel-shaded aerial view of an ancient dark stone trail splitting into two contrasting paths across a shadowy valley: to the left, a broad downward road vanishes into cold murky indigo fog; to the right, a narrow elevated stone path lined with tiny warm amber lanterns ascends steadily toward a glowing horizon sunrise. Deep dark forest canopy and midnight haze fill the top 32%.",
  },
  {
    locationKey: "courtyard_fountain_ripples_moon",
    cameraAngle: "intimate_object_closeup",
    colorMood: "deep_teal_water_and_golden_reflection",
    weather: "soundwaves",
    defaultCameraMove: "dramatic_pull_out",
    keywords: /(сърц|зикр|покаян|тауба|прошк|опрощ|сълз|чист|милост|благодар|heart|dhikr|mercy|forgive)/iu,
    symbolicPrompt:
      "Intimate 2D cel-shaded looking-down view into a carved dark basalt Islamic courtyard water basin at night: concentric silver-teal water ripples expand gently from a single falling droplet, shimmering with the warm golden reflection of an overhead hanging brass lantern and a crisp crescent moon. Deep dark shadowed water edges fill the top 32%.",
  },
  {
    locationKey: "olive_tree_cliff_autumn_wind",
    cameraAngle: "silhouette_backlit",
    colorMood: "deep_emerald_night_and_amber_leaves",
    weather: "wind_leaves",
    defaultCameraMove: "pan_right_reveal",
    keywords: /(преминав|промян|надежд|утеха|облекчен|житейск|есен|лист|relief|ease|hope|wind)/iu,
    symbolicPrompt:
      "Dramatic backlit 2D cel-shaded silhouette of an ancient gnarled olive tree gripping a rocky cliff edge overlooking a misty dark-teal gorge at dusk; warm golden autumn leaves sweep gracefully across the lower air against a faint amber horizon glow. Deep dark midnight sky and upper branch silhouettes occupy the top 32%.",
  },
  {
    locationKey: "vaulted_archway_dawn_corridor",
    cameraAngle: "interior_looking_out",
    colorMood: "obsidian_arch_and_radiant_amber_door",
    weather: "light_rays",
    defaultCameraMove: "slow_push_in",
    keywords: /(врата|изход|решение|награда|победа|облекчен|край|милост|door|exit|reward|ease)/iu,
    symbolicPrompt:
      "Symmetrical 2D cel-shaded perspective looking down a long dark vaulted stone corridor of repeating pointed Islamic arches; at the far end stands an open arched doorway flooding the polished dark stone floor with brilliant warm golden-amber morning light and peaceful misty green hills beyond. Deep shadowed stone ceiling vault fills the top 35%.",
  },
  {
    locationKey: "cypress_grove_light_shaft",
    cameraAngle: "wide_establishing",
    colorMood: "midnight_emerald_and_sacred_shaft",
    weather: "glow_motes",
    defaultCameraMove: "low_angle_rise",
    keywords: /(тишин|покой|смирен|природ|сътворен|знамен|размисъл|stillness|humility|signs|reflect)/iu,
    symbolicPrompt:
      "Contemplative 2D cel-shaded clearing surrounded by tall dark-emerald cypress and cedar tree silhouettes at twilight: a single crisp vertical shaft of soft golden-amber light pierces down from above onto mossy stepping stones and floating luminous dust motes. Dense dark silhouetted treetops and deep indigo sky fill the top 34%.",
  },
];

// ============================================================================
// DETERMINISTIC UTILITIES & HASHING
// ============================================================================

function hashString32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function tokenizeEnglishWords(text: string): Set<string> {
  const stop = new Set([
    "the",
    "and",
    "with",
    "from",
    "into",
    "that",
    "this",
    "dark",
    "warm",
    "golden",
    "amber",
    "cel",
    "shaded",
    "night",
    "sky",
    "top",
    "fills",
    "clean",
    "zero",
    "deep",
    "midnight",
    "navy",
    "soft",
    "light",
    "glow",
    "stone",
  ]);
  const out = new Set<string>();
  for (const w of text.toLowerCase().split(/[^a-z]+/)) {
    if (w.length > 2 && !stop.has(w)) out.add(w);
  }
  return out;
}

function promptTokenJaccard(a: string, b: string): number {
  const A = tokenizeEnglishWords(a);
  const B = tokenizeEnglishWords(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

/**
 * Fast 64-bit grayscale dHash (`9x8` sharp resize -> 64-bit BigInt) for intra-video
 * near-duplicate detection.
 */
export async function computePlateDHash64(png: Buffer): Promise<bigint> {
  const sharp = (await import("sharp")).default;
  const raw = await sharp(png)
    .greyscale()
    .resize(9, 8, { fit: "fill" })
    .raw()
    .toBuffer();
  let hash = 0n;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      hash <<= 1n;
      if (raw[y * 9 + x] > raw[y * 9 + x + 1]) {
        hash |= 1n;
      }
    }
  }
  return hash;
}

/** Hamming distance (0..64) between two 64-bit BigInt dHashes. */
export function hammingDistance64(a: bigint, b: bigint): number {
  let x = a ^ b;
  let dist = 0;
  while (x > 0n) {
    x &= x - 1n;
    dist++;
  }
  return dist;
}

function findNearDuplicateShot(
  hash: bigint,
  acceptedHashes: Map<number, bigint>,
  excludeShotIndex?: number,
): { shotIndex: number; distance: number } | null {
  for (const [shotIdx, existing] of acceptedHashes.entries()) {
    if (excludeShotIndex !== undefined && shotIdx === excludeShotIndex) continue;
    const distance = hammingDistance64(hash, existing);
    if (distance < SABR_2D_DHASH_MIN_DISTANCE) {
      return { shotIndex: shotIdx, distance };
    }
  }
  return null;
}

// ============================================================================
// 1. SHOT GROUPING & STRICT SALAFI SYMBOLIC LOCK
// ============================================================================

function isBeatStrictlySymbolic(
  beat: Sabr2DBeatPlan,
  globalSymbolicOnly: boolean,
): boolean {
  if (globalSymbolicOnly) return true;
  if (beat.action === "symbolic_only") return true;
  const txt = beat.spokenText || "";
  if (
    PROPHET_MENTION_RE.test(txt) ||
    ANGEL_MENTION_RE.test(txt) ||
    DIVINE_ESSENCE_MENTION_RE.test(txt) ||
    SAHABAH_MENTION_RE.test(txt) ||
    QURAN_INTRO_BEAT_RE.test(txt)
  ) {
    return true;
  }
  return false;
}

/**
 * Partition `plan.beats` into optimal contiguous unique visual shots (~3.8s–5.2s each),
 * targeting 8–13 unique shots for 40–60s reels and 6–8 for 25–38s reels (capped by
 * `maxUniqueShots ?? 12`, minimum `4`), while strictly isolating symbolic-only beats
 * and guaranteeing at least 50% of shots have ZERO human figures.
 */
export function groupBeatsIntoUniqueShots(
  plan: Sabr2DStoryPlan,
  options: {
    characterMode?: string;
    symbolicOnlyOverride?: boolean;
    maxUniqueShots?: number;
  } = {},
): Sabr2DShotGroup[] {
  const beats = plan.beats || [];
  const N = beats.length;
  if (N === 0) return [];

  const globalSymbolicOnly =
    options.symbolicOnlyOverride === true || options.characterMode === "none";

  const totalDurationSec = Math.max(
    4,
    Number(plan.totalDurationSec) ||
      (beats[N - 1].endSec - beats[0].startSec) ||
      N * 3,
  );

  const cap = Math.max(1, Math.min(20, Math.floor(options.maxUniqueShots ?? 12)));
  const minShots = Math.min(N, Math.min(4, cap));

  // Target ~4.35s per unique illustration (squarely inside 3.8s – 5.2s)
  let targetShots = Math.round(totalDurationSec / 4.35);
  if (totalDurationSec >= 25 && totalDurationSec <= 38) {
    targetShots = Math.max(6, Math.min(8, targetShots));
  } else if (totalDurationSec > 38 && totalDurationSec <= 65) {
    targetShots = Math.max(8, Math.min(13, targetShots));
  }
  const K = Math.max(minShots, Math.min(cap, N, targetShots));

  const beatSymbolic = beats.map((b) => isBeatStrictlySymbolic(b, globalSymbolicOnly));

  // Partition [0..N-1] into K contiguous groups via exact DP
  let ranges: Array<[number, number]>;
  if (K >= N) {
    ranges = beats.map((_, i) => [i, i + 1]);
  } else {
    const idealDur = totalDurationSec / K;
    const maxBeatsPerShot = Math.max(2, Math.ceil(N / K) + 1);
    const INF = 1e12;
    const dp: number[][] = Array.from({ length: K + 1 }, () => new Array(N + 1).fill(INF));
    const prev: number[][] = Array.from({ length: K + 1 }, () => new Array(N + 1).fill(-1));
    dp[0][0] = 0;

    for (let k = 1; k <= K; k++) {
      const minI = k;
      const maxI = N - (K - k);
      for (let i = minI; i <= maxI; i++) {
        const minJ = Math.max(k - 1, i - maxBeatsPerShot);
        const maxJ = i - 1;
        for (let j = minJ; j <= maxJ; j++) {
          if (dp[k - 1][j] >= INF) continue;
          const count = i - j;
          const dur = Math.max(0.5, beats[i - 1].endSec - beats[j].startSec);
          let cost = Math.pow(dur - idealDur, 2) * 2.0;
          if (dur < 2.6) cost += (2.6 - dur) * 8;
          if (dur > 5.6) cost += (dur - 5.6) * 10;
          if (count > 2) cost += (count - 2) * 14;

          // Strongly discourage mixing symbolic-only and non-symbolic beats in one shot
          let hasSym = false;
          let hasNonSym = false;
          let worldSwitches = 0;
          for (let b = j; b < i; b++) {
            if (beatSymbolic[b]) hasSym = true;
            else hasNonSym = true;
            if (b > j && beats[b].worldId !== beats[b - 1].worldId) {
              worldSwitches++;
            }
          }
          if (hasSym && hasNonSym) cost += 18;
          cost += worldSwitches * 2.5;

          const totalCost = dp[k - 1][j] + cost;
          if (totalCost < dp[k][i]) {
            dp[k][i] = totalCost;
            prev[k][i] = j;
          }
        }
      }
    }

    ranges = [];
    let curI = N;
    for (let k = K; k >= 1; k--) {
      const startJ = prev[k][curI];
      const safeStart = startJ >= 0 ? startJ : Math.max(0, curI - 1);
      ranges.push([safeStart, curI]);
      curI = safeStart;
    }
    ranges.reverse();
  }

  const groups: Sabr2DShotGroup[] = ranges.map(([startIdx, endIdx], shotIndex) => {
    const slice = beats.slice(startIdx, endIdx);
    const beatIndices = slice.map((_, offset) => startIdx + offset);
    const startSec = slice[0].startSec;
    const endSec = slice[slice.length - 1].endSec;
    const spokenText = slice
      .map((b) => b.spokenText.trim())
      .filter(Boolean)
      .join(" ");
    const isSymbolicOnly = beatIndices.some((idx) => beatSymbolic[idx]);
    const allowsBirthTopic = BIRTH_TOPIC_RE.test(spokenText);

    return {
      shotIndex,
      beatIndices,
      startSec,
      endSec,
      durationSec: Number(Math.max(0.5, endSec - startSec).toFixed(3)),
      spokenText,
      isSymbolicOnly,
      allowHumanFigure: false, // assigned below with strict <=50% budget
      allowsBirthTopic,
      dominantWorldId: slice[0].worldId,
    };
  });

  // Assign `allowHumanFigure` respecting:
  // 1) ZERO humans when `globalSymbolicOnly` or `group.isSymbolicOnly`
  // 2) At least 50% of all shots MUST be ZERO-human (`maxHumanShots = Math.floor(K / 2)`)
  // 3) Avoid consecutive human shots when possible for rhythmic visual contrast
  if (!globalSymbolicOnly) {
    const maxHumanShots = Math.floor(groups.length / 2);
    const candidates = groups
      .filter((g) => !g.isSymbolicOnly)
      .map((g) => {
        let score = 0;
        if (HUMAN_SUITABLE_RE.test(g.spokenText)) score += 3;
        if (g.shotIndex === 0) score += 2; // iconic opener when non-symbolic
        if (g.dominantWorldId === "sabr_storm_meadow" || g.dominantWorldId === "sabr_mountain_ascent") {
          score += 1.5;
        }
        if (g.dominantWorldId === "sabr_void_stage") score -= 2;
        return { shotIndex: g.shotIndex, score };
      })
      .sort((a, b) => b.score - a.score || a.shotIndex - b.shotIndex);

    const chosen = new Set<number>();
    // First pass: pick highest-scoring non-adjacent human shots
    for (const c of candidates) {
      if (chosen.size >= maxHumanShots) break;
      if (chosen.has(c.shotIndex - 1) || chosen.has(c.shotIndex + 1)) continue;
      chosen.add(c.shotIndex);
    }
    // Second pass: if we still have budget and want up to ~40% human shots, fill only strongly suitable shots
    const targetHumanShots = Math.min(maxHumanShots, Math.max(1, Math.round(groups.length * 0.4)));
    for (const c of candidates) {
      if (chosen.size >= targetHumanShots) break;
      if (!chosen.has(c.shotIndex) && c.score >= 2.5) {
        chosen.add(c.shotIndex);
      }
    }
    for (const g of groups) {
      g.allowHumanFigure = !g.isSymbolicOnly && chosen.has(g.shotIndex);
    }
  }

  return groups;
}

// ============================================================================
// 2. DETERMINISTIC FALLBACK SHOT PROMPT BUILDER (20 DISTINCT SCENES)
// ============================================================================

function pickDistinctCameraMove(
  preferred: Sabr2DAICameraMove,
  prevMove: Sabr2DAICameraMove | undefined,
  shotIndex: number,
): Sabr2DAICameraMove {
  if (ALLOWED_CAMERA_MOVES.includes(preferred) && preferred !== prevMove) {
    return preferred;
  }
  const offset = (shotIndex * 3 + 1) % ALLOWED_CAMERA_MOVES.length;
  for (let k = 0; k < ALLOWED_CAMERA_MOVES.length; k++) {
    const candidate = ALLOWED_CAMERA_MOVES[(offset + k) % ALLOWED_CAMERA_MOVES.length];
    if (candidate !== prevMove) return candidate;
  }
  return "slow_push_in";
}

function pickDistinctCameraAngle(
  preferred: Sabr2DCameraAngle,
  prevAngle: Sabr2DCameraAngle | undefined,
  shotIndex: number,
): Sabr2DCameraAngle {
  if (ALLOWED_CAMERA_ANGLES.includes(preferred) && preferred !== prevAngle) {
    return preferred;
  }
  const offset = (shotIndex * 3 + 2) % ALLOWED_CAMERA_ANGLES.length;
  for (let k = 0; k < ALLOWED_CAMERA_ANGLES.length; k++) {
    const candidate = ALLOWED_CAMERA_ANGLES[(offset + k) % ALLOWED_CAMERA_ANGLES.length];
    if (candidate !== prevAngle) return candidate;
  }
  return "wide_establishing";
}

function inferWeatherFromText(text: string, fallback: Sabr2DAIWeather = "glow_motes"): Sabr2DAIWeather {
  const low = text.toLowerCase();
  if (/(rain|storm|downpour|дъжд|буря)/i.test(low)) return "rain_storm";
  if (/(wind|leaf|leaves|autumn|вятър|лист)/i.test(low)) return "wind_leaves";
  if (/(sunbeam|dawn beam|light beam|ray|shaft|лъч|зора|изгрев)/i.test(low)) return "light_rays";
  if (/(star|starry|crescent|night sky|звезд|нощно небе|луна)/i.test(low)) return "stars";
  if (/(clock|ripple|adhan|call|часовник|езан|азан|вълн)/i.test(low)) return "soundwaves";
  if (/(ember|spark|mote|dust|hourglass|lantern|искр|праш|фенер)/i.test(low)) return "glow_motes";
  return fallback;
}

/**
 * Selects a guaranteed-unique, story-matched Salafi Halal 2D cel-shaded scene from
 * the 20-scene library, tracking `usedLocationKeys` so no location ever repeats.
 */
export function buildDeterministicFallbackShotPrompt(
  shot: Sabr2DShotGroup,
  usedLocationKeys: Set<string>,
  options: {
    forceSymbolic?: boolean;
    prevCameraMove?: Sabr2DAICameraMove;
    prevCameraAngle?: Sabr2DCameraAngle;
    seed?: number;
  } = {},
): Sabr2DShotPromptSpec {
  const seed = options.seed ?? hashString32(`${shot.shotIndex}|${shot.spokenText}`);
  const text = shot.spokenText || "";
  const forceSymbolic = options.forceSymbolic === true || !shot.allowHumanFigure;

  let best: DeterministicSceneTemplate | null = null;
  let bestScore = -1e9;

  for (let i = 0; i < DETERMINISTIC_SCENE_LIBRARY.length; i++) {
    const tpl = DETERMINISTIC_SCENE_LIBRARY[i];
    if (usedLocationKeys.has(tpl.locationKey)) continue;

    let score = 0;
    const matches = text.match(new RegExp(tpl.keywords.source, "giu"));
    if (matches) score += matches.length * 4;
    if (options.prevCameraAngle && tpl.cameraAngle !== options.prevCameraAngle) score += 1.2;
    if (options.prevCameraMove && tpl.defaultCameraMove !== options.prevCameraMove) score += 0.8;
    if (!forceSymbolic && tpl.humanPrompt) score += 1.5;
    if (forceSymbolic && !tpl.humanPrompt) score += 0.5;
    // Deterministic tie-breaking variety across videos
    score += (((seed + i * 2654435761) >>> 0) % 100) / 1000;

    if (score > bestScore) {
      bestScore = score;
      best = tpl;
    }
  }

  // Fallback if all 20 templates were somehow already consumed
  if (!best) {
    best = DETERMINISTIC_SCENE_LIBRARY[(shot.shotIndex + (seed % 7)) % DETERMINISTIC_SCENE_LIBRARY.length];
  }

  usedLocationKeys.add(best.locationKey);
  const useHuman = !forceSymbolic && Boolean(best.humanPrompt);
  const kufiColor = KUFI_COLORS[(shot.shotIndex + seed) % KUFI_COLORS.length];
  const promptBase = useHuman && best.humanPrompt
    ? best.humanPrompt.replace(/deep emerald|amber gold|terracotta|slate teal/i, kufiColor)
    : best.symbolicPrompt;

  return {
    shotIndex: shot.shotIndex,
    locationKey: best.locationKey,
    cameraAngle: pickDistinctCameraAngle(best.cameraAngle, options.prevCameraAngle, shot.shotIndex),
    colorMood: best.colorMood,
    includesHuman: useHuman,
    weather: best.weather,
    cameraMove: pickDistinctCameraMove(best.defaultCameraMove, options.prevCameraMove, shot.shotIndex),
    prompt: promptBase,
  };
}

// ============================================================================
// 3. GEMINI STORY-SHOT ART DIRECTOR (`planUniqueShotPrompts`)
// ============================================================================

function extractJsonObject(raw: string): unknown {
  const cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Could not parse JSON from Gemini Story-Shot Art Director");
  }
}

/**
 * Calls Gemini (`gemini-2.5-flash` via evergreen executor resolver, JSON mode, 25s timeout)
 * to author 100% unique, story-matched, Salafi Halal English 2D cel-shaded shot prompts,
 * with strict post-validation and seamless deterministic fallback.
 */
export async function planUniqueShotPrompts(params: {
  shots: Sabr2DShotGroup[];
  scriptText: string;
  titleText?: string;
  scriptureReference?: string;
  characterMode?: string;
  usedLocationKeys: Set<string>;
}): Promise<{ specs: Sabr2DShotPromptSpec[]; directorUsedAi: boolean }> {
  const { shots, scriptText, titleText, scriptureReference, usedLocationKeys } = params;
  const seed = hashString32(`${titleText || ""}|${scriptText.slice(0, 160)}`);
  const hasGeminiKey = typeof process !== "undefined" && Boolean(process.env?.GEMINI_API_KEY?.trim());

  const buildAllFallback = (): Sabr2DShotPromptSpec[] => {
    const out: Sabr2DShotPromptSpec[] = [];
    for (let i = 0; i < shots.length; i++) {
      const prev = out[i - 1];
      out.push(
        buildDeterministicFallbackShotPrompt(shots[i], usedLocationKeys, {
          forceSymbolic: !shots[i].allowHumanFigure,
          prevCameraMove: prev?.cameraMove,
          prevCameraAngle: prev?.cameraAngle,
          seed: seed + i * 31,
        }),
      );
    }
    return out;
  };

  if (!hasGeminiKey || shots.length === 0) {
    return { specs: buildAllFallback(), directorUsedAi: false };
  }

  const shotManifest = shots.map((s) => ({
    shotIndex: s.shotIndex,
    durationSec: s.durationSec,
    bulgarianSpokenText: s.spokenText,
    isSymbolicOnly: s.isSymbolicOnly,
    allowHumanFigure: s.allowHumanFigure,
    allowsBirthTopic: s.allowsBirthTopic,
  }));

  const systemPrompt = `You are the Lead 2D Art Director for a premier Salafi Islamic storytelling short-film channel (@sabr.stories4 style: "Minimalist art, maximalist wisdom").
Your job is to design 100% UNIQUE, LITERAL, STORY-MATCHED 2D cel-shaded visual prompts in English for every shot of a Bulgarian Islamic reel.

IRON RULES — VIOLATING ANY RULE IS UNACCEPTABLE:
1. ZERO REPEATED LOCATIONS OR COMPOSITIONS: Every single shot MUST have a completely different locationKey, distinct physical setting, distinct focal subject, distinct color temperature, and varied cameraAngle from:
   "wide_establishing" | "dramatic_low_angle" | "interior_looking_out" | "intimate_object_closeup" | "over_shoulder_horizon" | "high_angle" | "silhouette_backlit" | "minimal_obsidian_symbol".
2. 1:1 LITERAL MATCH TO SPOKEN BULGARIAN STORY: Illustrate the EXACT metaphors, objects, and moments spoken in each shot's Bulgarian text:
   - Cave of Al-Kahf -> rocky mountain cave mouth overlooking misty city lights, dark cave interior with golden dawn beam on emerald prayer mat
   - Hardship / Sabr -> rain-lashed nocturnal lane, burnt-orange umbrella, fragile bright-green sapling bending in storm wind, snapping heavy iron chain with amber sparks
   - Procrastination / Time / Hajj -> tall slate transit archway with a NUMBERLESS brass analog clock (only geometric tick dashes!), glowing golden sand hourglass, distant luminous Kaaba sanctuary halo on the twilight horizon
   - Night / Tawbah / Quran -> moonlit arched window, glowing open Mushaf on carved wooden rehal with ONLY abstract golden decorative flourishes (NO readable letters), dark quiet bedroom with face-down phone and moonbeam on emerald prayer mat
   - Guidance / Tawheed / Akhirah -> ornate brass astrolabe ring (STRICTLY ZERO letters, ZERO N/E/S/W markings) projecting a straight golden light beam across a foggy valley toward a distant mosque dome silhouette, luminous desert lantern path, golden Mizan balance scales on obsidian
3. ZERO-HUMAN QUOTA & SALAFI HALAL COMPLIANCE:
   - Whenever "allowHumanFigure": false OR "isSymbolicOnly": true -> STRICTLY ZERO human figures, ZERO silhouettes, ZERO hands! Pure atmospheric 2D cel-shaded architecture, nature, and symbolic objects only.
   - At least 50% of all shots MUST have "includesHuman": false.
   - When "allowHumanFigure": true and you choose "includesHuman": true -> describe ONLY ONE solitary minimalist faceless 2D cel-shaded male figure seen from 3/4 back view or clean side silhouette, with a completely blank smooth white circular/oval head (STRICTLY ZERO eyes, ZERO eyebrows, ZERO nose, ZERO mouth, ZERO ears, ZERO facial features), slender white tunic/limbs with crisp #0B0E14 dark ink outlines, and a small colored kufi skullcap ("deep emerald", "amber gold", "terracotta", or "slate teal").
   - NEVER draw babies, infants, toddlers, or children unless "allowsBirthTopic": true.
   - STRICTLY FORBIDDEN EVERYWHERE: human faces, women/girls, animals, birds, musical instruments, crosses, occult symbols.
4. ZERO TEXT / LETTERS / NUMBERS / COMPASS LETTERS:
   - Strictly forbid words, letters, Arabic/Latin/Cyrillic script, numerals, N/E/S/W compass markings, clock numbers, signs, or watermarks inside the artwork.
5. CLEAN DARK TOP 30% HEADROOM:
   - Every prompt MUST explicitly specify how the top 30% of the 9:16 vertical frame stays dark, clean, and uncluttered (midnight sky, shadowed cave ceiling, dark canopy silhouette, or obsidian void) for crisp white + amber-gold Bulgarian subtitles.
6. DYNAMIC WEATHER & NON-REPEATING CAMERA MOVES:
   - weather: "none" | "rain_storm" | "wind_leaves" | "glow_motes" | "stars" | "soundwaves" | "light_rays"
   - cameraMove: "slow_push_in" | "dramatic_pull_out" | "pan_left_reveal" | "pan_right_reveal" | "low_angle_rise" | "tilt_up_sky" | "parallax_drift"
   - NO TWO CONSECUTIVE SHOTS may repeat the same cameraMove or the same cameraAngle!

Return ONLY valid JSON matching:
{
  "shots": [
    {
      "shotIndex": 0,
      "locationKey": "unique_snake_case_location",
      "cameraAngle": "wide_establishing",
      "colorMood": "midnight_navy_and_amber",
      "includesHuman": false,
      "weather": "stars",
      "cameraMove": "slow_push_in",
      "prompt": "Detailed 2-3 sentence English 2D cel-shaded scene description..."
    }
  ]
}`;

  const userPrompt = JSON.stringify(
    {
      titleBulgarian: titleText || "",
      scriptureReference: scriptureReference || "",
      fullBulgarianScript: scriptText.slice(0, 2400),
      totalUniqueShots: shots.length,
      shots: shotManifest,
    },
    null,
    2,
  );

  try {
    const raw = await geminiChat(
      "gemini-2.5-flash",
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      true,
      false,
      {
        temperature: 0.45,
        timeoutMs: 25_000,
        role: "executor",
      },
    );

    const parsed = extractJsonObject(raw) as { shots?: Array<Record<string, unknown>> };
    const rawShots = Array.isArray(parsed?.shots) ? parsed.shots : [];
    if (rawShots.length === 0) {
      return { specs: buildAllFallback(), directorUsedAi: false };
    }

    const byIndex = new Map<number, Record<string, unknown>>();
    for (const item of rawShots) {
      const idx = Number(item?.shotIndex);
      if (Number.isInteger(idx) && idx >= 0 && idx < shots.length && !byIndex.has(idx)) {
        byIndex.set(idx, item);
      }
    }

    const maxHumanShots = Math.floor(shots.length / 2);
    let humanUsed = 0;
    const specs: Sabr2DShotPromptSpec[] = [];

    for (let i = 0; i < shots.length; i++) {
      const group = shots[i];
      const prev = specs[i - 1];
      const item = byIndex.get(i);

      const fallbackForShot = () =>
        buildDeterministicFallbackShotPrompt(group, usedLocationKeys, {
          forceSymbolic: !group.allowHumanFigure || humanUsed >= maxHumanShots,
          prevCameraMove: prev?.cameraMove,
          prevCameraAngle: prev?.cameraAngle,
          seed: seed + i * 37,
        });

      if (!item || typeof item.prompt !== "string" || item.prompt.trim().length < 35) {
        const fb = fallbackForShot();
        if (fb.includesHuman) humanUsed++;
        specs.push(fb);
        continue;
      }

      let promptText = item.prompt.trim();
      const rawLoc = String(item.locationKey || `shot_${i}_scene`)
        .toLowerCase()
        .replace(/[^a-z0-9_]+/g, "_")
        .replace(/^_+|_+$/g, "") || `shot_${i}_scene`;

      const wantsHuman = item.includesHuman === true;
      const canHaveHuman = group.allowHumanFigure && humanUsed < maxHumanShots;
      let includesHuman = wantsHuman && canHaveHuman;

      // Safety checks on positive (non-negated) AI-generated prompt clauses
      const positivePromptText = stripNegatedSafetyClauses(promptText);
      const hasForbiddenTerms = FORBIDDEN_PROMPT_TERMS_RE.test(positivePromptText);
      const leakedHumanWhenForbidden = !includesHuman && HUMAN_PROMPT_MENTION_RE.test(positivePromptText);
      const leakedBabyWhenForbidden =
        !group.allowsBirthTopic &&
        /\b(baby|babies|infant|newborn|toddler|cradle)\b/i.test(positivePromptText);
      const duplicateLocation = usedLocationKeys.has(rawLoc);
      const duplicatePrompt = specs.some((s) => promptTokenJaccard(s.prompt, promptText) > 0.56);

      if (
        hasForbiddenTerms ||
        leakedHumanWhenForbidden ||
        leakedBabyWhenForbidden ||
        duplicateLocation ||
        duplicatePrompt
      ) {
        const fb = fallbackForShot();
        if (fb.includesHuman) humanUsed++;
        specs.push(fb);
        continue;
      }

      // Reinforce zero-letters on clocks, compasses, astrolabes, and open books
      if (/\b(compass|astrolabe|dial)\b/i.test(promptText)) {
        promptText +=
          " Pure smooth geometric brass arcs with strictly NO N/E/S/W compass letters and NO numerals.";
      }
      if (/\b(clock|watch|timepiece)\b/i.test(promptText)) {
        promptText +=
          " Minimalist dial with ONLY clean geometric tick marks and strictly NO numbers or letters.";
      }
      if (/\b(book|mushaf|scroll|page|pages)\b/i.test(promptText)) {
        promptText +=
          " Glowing warm abstract decorative line flourishes only — strictly NO readable Arabic or Latin text.";
      }

      // Ensure dark top 30% headroom is mentioned explicitly
      if (!/top\s*3\d%|headroom|dark.*sky|shadowed.*ceiling|obsidian/i.test(promptText)) {
        promptText +=
          " Keep the top 32% of the 9:16 frame dark, clean, and uncluttered for crisp subtitle headroom.";
      }

      const rawAngle = String(item.cameraAngle || "") as Sabr2DCameraAngle;
      const cameraAngle = pickDistinctCameraAngle(rawAngle, prev?.cameraAngle, i);

      const rawMove = String(item.cameraMove || "") as Sabr2DAICameraMove;
      const cameraMove = pickDistinctCameraMove(rawMove, prev?.cameraMove, i);

      const rawWeather = String(item.weather || "") as Sabr2DAIWeather;
      const weather: Sabr2DAIWeather = ALLOWED_WEATHERS.includes(rawWeather)
        ? rawWeather
        : inferWeatherFromText(promptText, "glow_motes");

      usedLocationKeys.add(rawLoc);
      if (includesHuman) humanUsed++;

      specs.push({
        shotIndex: i,
        locationKey: rawLoc,
        cameraAngle,
        colorMood: String(item.colorMood || "midnight_navy_and_amber").slice(0, 64),
        includesHuman,
        weather,
        cameraMove,
        prompt: promptText,
      });
    }

    return { specs, directorUsedAi: true };
  } catch (err) {
    console.warn(
      `[sabr-2d-ai-plates] Story-Shot Art Director fallback (${((err as Error)?.message || String(err)).slice(0, 140)})`,
    );
    return { specs: buildAllFallback(), directorUsedAi: false };
  }
}

// ============================================================================
// 4. IMAGE GENERATION (GEMINI NANO BANANA 3 + HF FLUX.1-SCHNELL FALLBACK)
// ============================================================================

async function normalizePlate1242x2208(buf: Buffer): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  return sharp(buf)
    .resize(SABR_2D_PLATE_WIDTH, SABR_2D_PLATE_HEIGHT, {
      fit: "cover",
      position: "centre",
      kernel: "lanczos3",
    })
    .png({ compressionLevel: 6 })
    .toBuffer();
}

async function isBrokenOrBlankPlate(png: Buffer): Promise<boolean> {
  try {
    const sharp = (await import("sharp")).default;
    const stats = await sharp(png).stats();
    const maxStdev = Math.max(...stats.channels.slice(0, 3).map((c) => c.stdev || 0));
    return !Number.isFinite(maxStdev) || maxStdev < 3.5;
  } catch {
    return true;
  }
}

async function buildCompactStyleReference(
  png: Buffer,
): Promise<{ base64: string; mimeType: string }> {
  const sharp = (await import("sharp")).default;
  const refBuf = await sharp(png)
    .resize(540, 960, { fit: "cover", position: "centre" })
    .jpeg({ quality: 85 })
    .toBuffer();
  return { base64: refBuf.toString("base64"), mimeType: "image/jpeg" };
}

async function generateWithHuggingFaceFlux(
  prompt: string,
  hfToken: string,
  timeoutMs = 45_000,
): Promise<{ buffer: Buffer; model: string }> {
  const res = await fetchWithTimeout(
    HF_FLUX_SCHNELL_URL,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${hfToken}`,
        "Content-Type": "application/json",
        Accept: "image/png",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          width: 768,
          height: 1344,
          num_inference_steps: 4,
        },
      }),
    },
    timeoutMs,
  );

  if (!res) {
    throw new Error("HF FLUX.1-schnell timeout/network error");
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`HF FLUX.1-schnell HTTP ${res.status}: ${errText.slice(0, 140)}`);
  }
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.toLowerCase().startsWith("image/")) {
    const bodyPreview = await res.text().catch(() => "");
    throw new Error(`HF FLUX.1-schnell unexpected content-type ${contentType}: ${bodyPreview.slice(0, 120)}`);
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length < 4096) {
    throw new Error(`HF FLUX.1-schnell returned tiny payload (${buffer.length} bytes)`);
  }
  return { buffer, model: "FLUX.1-schnell" };
}

// ============================================================================
// 5. FAIL-CLOSED SALAFI HALAL VISION GATE
// ============================================================================

export interface Sabr2DVisionAuditResult {
  ok: boolean;
  reasons: string[];
  missingVisionKey?: boolean;
}

function buildVisionAuditPrompt(allowHumanFigure: boolean, allowsBirthTopic: boolean): string {
  const humanRule = allowHumanFigure
    ? "A SINGLE minimalist faceless 2D male figure with a completely blank smooth white circular/oval head (ZERO eyes, ZERO eyebrows, ZERO nose, ZERO mouth, ZERO ears, ZERO separated fingers, ZERO realistic human anatomy/musculature/sandals) seen from back or clean silhouette is ALLOWED. Mark hasFacialFeatures=true if ANY eye, eyebrow, nose, mouth, ear, beard, separated fingers, realistic anatomy, or facial detail is visible."
    : "NO human figures, silhouettes, people, or body parts are allowed in this shot. Mark hasHumanFigure=true if ANY human figure or silhouette appears.";

  const babyRule = allowsBirthTopic
    ? "Mark hasInfantOrBaby=false."
    : "Mark hasInfantOrBaby=true if any baby, infant, toddler, or child appears.";

  return `You are a strict Salafi Islamic content and 2D illustration auditor for a 9:16 vertical animation plate.
Return ONLY valid JSON:
{
  "hasFacialFeatures": boolean,
  "hasHumanFigure": boolean,
  "hasWomanOrGirl": boolean,
  "hasInfantOrBaby": boolean,
  "hasAnimalOrBird": boolean,
  "hasMusicalInstrument": boolean,
  "hasOccultOrNonIslamicSymbol": boolean,
  "hasTasbihOrMagicLamp": boolean,
  "hasReadableTextOrLetters": boolean,
  "is3DPlasticOrPhotoreal": boolean,
  "isBrokenOrBlank": boolean,
  "notes": "short string"
}

Audit rules:
1. ${humanRule}
2. ${babyRule}
3. Mark hasWomanOrGirl=true for any female figure, long feminine hair/dress, or feminine silhouette.
4. Mark hasAnimalOrBird=true for any animal, bird, silhouette of flying birds, insect, or creature.
5. Mark hasMusicalInstrument=true for any guitar, drum, flute, piano, violin, oud, or musical note.
6. Mark hasOccultOrNonIslamicSymbol=true for crosses, statues, idols, pentagrams, zodiac signs, evil eye, or non-Islamic temples.
7. Mark hasTasbihOrMagicLamp=true for ANY prayer beads / tasbih / misbaha / rosary beads, OR ANY Aladdin-style spouted genie/magic oil lamp (hanging vertical architectural mosque lanterns are allowed).
8. Mark hasReadableTextOrLetters=true for ANY visible readable words, letters (including N/E/S/W compass letters, clock numerals, logos, signatures, watermarks, or gibberish text strings). Ignore tiny unrecognizable ambient stars, dust motes, or distant city light dots.
9. Mark is3DPlasticOrPhotoreal=true if the image looks like glossy 3D Pixar/CGI plastic render or a real-life photograph instead of flat/cel-shaded 2D graphic-novel illustration with crisp dark ink outlines.
10. Mark isBrokenOrBlank=true if the image is mostly blank, solid color, severely corrupted, or distorted.`;
}

export function parseSabr2DVisionAudit(
  raw: string,
  options: { allowHumanFigure: boolean; allowsBirthTopic?: boolean },
): Sabr2DVisionAuditResult {
  const j = extractJsonObject(raw) as Record<string, unknown>;
  const reasons: string[] = [];

  if (j?.hasFacialFeatures === true) reasons.push("facial_features");
  if (!options.allowHumanFigure && j?.hasHumanFigure === true) reasons.push("unexpected_human");
  if (j?.hasWomanOrGirl === true) reasons.push("woman_or_girl");
  if (!options.allowsBirthTopic && j?.hasInfantOrBaby === true) reasons.push("infant_or_baby");
  if (j?.hasAnimalOrBird === true) reasons.push("animal_or_bird");
  if (j?.hasMusicalInstrument === true) reasons.push("musical_instrument");
  if (j?.hasOccultOrNonIslamicSymbol === true) reasons.push("occult_or_non_islamic_symbol");
  if (j?.hasTasbihOrMagicLamp === true) reasons.push("tasbih_or_magic_lamp");
  if (j?.hasReadableTextOrLetters === true) reasons.push("readable_text_or_letters");
  if (j?.is3DPlasticOrPhotoreal === true) reasons.push("3d_plastic_or_photoreal");
  if (j?.isBrokenOrBlank === true) reasons.push("broken_or_blank");

  return { ok: reasons.length === 0, reasons };
}

async function auditSabr2DPlate(
  png: Buffer,
  options: { allowHumanFigure: boolean; allowsBirthTopic?: boolean },
): Promise<Sabr2DVisionAuditResult> {
  const sharp = (await import("sharp")).default;
  const smallJpeg = await sharp(png)
    .resize(540, 960, { fit: "fill" })
    .jpeg({ quality: 82 })
    .toBuffer();

  try {
    const raw = await geminiImageAnalysis(
      [{ base64: smallJpeg.toString("base64"), mimeType: "image/jpeg" }],
      buildVisionAuditPrompt(options.allowHumanFigure, Boolean(options.allowsBirthTopic)),
      {
        jsonMode: true,
        timeoutMs: 20_000,
      },
    );
    return parseSabr2DVisionAudit(raw, options);
  } catch (err) {
    const msg = (err as Error)?.message || String(err);
    const missingVisionKey = /GEMINI_API_KEY/i.test(msg);
    // FAIL-CLOSED: an unaudited AI plate is NEVER accepted.
    return {
      ok: false,
      reasons: [`audit_unavailable:${msg.slice(0, 80)}`],
      missingVisionKey,
    };
  }
}

// ============================================================================
// 6. PARALLEL POOL HELPER & MAIN ENTRY POINT
// ============================================================================

async function runConcurrencyPool<T>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<void>,
): Promise<void> {
  let cursor = 0;
  const workerCount = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (cursor < items.length) {
        const item = items[cursor++];
        await worker(item);
      }
    }),
  );
}

function pickShotTransition(
  beat: Sabr2DBeatPlan,
  isNewShotBoundary: boolean,
  shotIndex: number,
): Sabr2DTransition {
  if (!isNewShotBoundary || shotIndex === 0) {
    return "cut";
  }
  if (beat.transition === "dip_black" || beat.transition === "whip_slide") {
    return beat.transition;
  }
  const cycle: readonly Sabr2DTransition[] = ["dissolve", "dissolve", "cut", "whip_slide", "dissolve"];
  return cycle[shotIndex % cycle.length];
}

function framingHintForAngle(angle: Sabr2DCameraAngle): string | undefined {
  switch (angle) {
    case "intimate_object_closeup":
    case "minimal_obsidian_symbol":
      return "close";
    case "dramatic_low_angle":
      return "lower";
    case "high_angle":
      return "upper";
    case "over_shoulder_horizon":
      return "left";
    default:
      return undefined;
  }
}

export async function generateSabr2DUniquePlates(
  params: GenerateSabr2DPlatesParams,
): Promise<GenerateSabr2DPlatesResult> {
  const { plan, scriptText, titleText, scriptureReference, onProgress } = params;

  const disabledByEnv =
    typeof process !== "undefined" && process.env?.DISABLE_SABR_2D_AI_PLATES === "true";
  const hasGemini =
    typeof process !== "undefined" && Boolean(process.env?.GEMINI_API_KEY?.trim());
  const hfToken =
    (typeof process !== "undefined" && process.env?.HF_TOKEN?.trim()) || "";
  const hasHf = Boolean(hfToken);

  if (!plan?.beats?.length) {
    return {
      plan,
      plates: new Map(),
      generatedCount: 0,
      providerSummary: "disabled:no_beats",
    };
  }

  if (disabledByEnv || (!hasGemini && !hasHf)) {
    return {
      plan,
      plates: new Map(),
      generatedCount: 0,
      providerSummary: disabledByEnv ? "disabled:env" : "disabled:no_api_keys",
    };
  }

  // Step 1: Group beats into unique bespoke visual shots (~3.8s – 5.2s each)
  const shotGroups = groupBeatsIntoUniqueShots(plan, {
    characterMode: params.characterMode,
    symbolicOnlyOverride: params.symbolicOnlyOverride,
    maxUniqueShots: params.maxUniqueShots,
  });

  onProgress?.(5, `Планиране на ${shotGroups.length} уникални 2D сцени за историята...`);

  // Step 2: Gemini Story-Shot Art Director (with 20-scene deterministic fallback)
  const usedLocationKeys = new Set<string>();
  const { specs } = await planUniqueShotPrompts({
    shots: shotGroups,
    scriptText,
    titleText,
    scriptureReference,
    characterMode: params.characterMode,
    usedLocationKeys,
  });

  // Annotate beats cleanly with `plateShotIndex`, directed `weather`, non-repeating `cameraMove`, and smooth transitions
  const beatToShot = new Map<number, Sabr2DShotGroup>();
  const specByShot = new Map<number, Sabr2DShotPromptSpec>();
  for (const g of shotGroups) {
    for (const bIdx of g.beatIndices) beatToShot.set(bIdx, g);
  }
  for (const sp of specs) {
    specByShot.set(sp.shotIndex, sp);
  }

  const annotatedBeats: Sabr2DBeatPlan[] = plan.beats.map((beat, idx) => {
    const group = beatToShot.get(idx);
    const shotIdx = group ? group.shotIndex : 0;
    const spec = specByShot.get(shotIdx);
    const prevShotIdx = idx > 0 ? (beatToShot.get(idx - 1)?.shotIndex ?? -1) : -1;
    const isNewShotBoundary = idx > 0 && shotIdx !== prevShotIdx;
    const framingHint = spec ? framingHintForAngle(spec.cameraAngle) : undefined;
    const resolvedWeather: Sabr2DWeather = spec ? spec.weather : beat.weather;
    const resolvedCameraMove: Sabr2DCameraMove = spec ? spec.cameraMove : beat.cameraMove;

    const updated: Sabr2DBeatPlan = {
      ...beat,
      plateShotIndex: shotIdx,
      ...(group?.isSymbolicOnly ? { action: "symbolic_only" as const } : {}),
      weather: resolvedWeather,
      cameraMove: resolvedCameraMove,
      ...(spec
        ? {
            platePromptSummary: `${spec.locationKey} (${spec.cameraAngle}, ${spec.colorMood})`,
            ...(framingHint ? { framingHint } : {}),
          }
        : {}),
      transition: pickShotTransition(beat, isNewShotBoundary, shotIdx),
    };
    return updated;
  });

  const updatedPlan: Sabr2DStoryPlan = {
    ...plan,
    beats: annotatedBeats,
  };

  // Step 3 & 4: Generate Shot 0 (style lock) -> Shots 1..N (concurrency = 4) + Fail-Closed Verification
  const plates = new Map<number, Buffer>();
  const acceptedHashes = new Map<number, bigint>();
  const deadlineMs = Date.now() + 240_000;

  let geminiSuccessCount = 0;
  let hfSuccessCount = 0;
  let droppedCount = 0;
  let lastGeminiModel = "";
  let geminiHardDisabled = !hasGemini;
  let visionHardUnavailable = false;
  let completedShots = 0;

  const synthesizeRawPlate = async (
    fullPrompt: string,
    reference: { base64: string; mimeType: string } | undefined,
  ): Promise<{ buffer: Buffer; provider: "gemini" | "hf"; model: string }> => {
    const remaining = deadlineMs - Date.now();
    if (remaining < 10_000) {
      throw new Error("time_budget_exhausted");
    }

    if (!geminiHardDisabled) {
      try {
        const res = await geminiGenerateImage(fullPrompt, {
          aspectRatio: "9:16",
          rawPrompt: true,
          referenceImages: reference ? [reference] : undefined,
          timeoutMs: Math.min(60_000, Math.max(15_000, remaining - 5_000)),
        });
        return {
          buffer: Buffer.from(res.base64, "base64"),
          provider: "gemini",
          model: res.model,
        };
      } catch (err) {
        const msg = (err as Error)?.message || String(err);
        if (/402|кредит/i.test(msg)) {
          geminiHardDisabled = true;
        }
        if (!hasHf) {
          throw err;
        }
        console.warn(
          `[sabr-2d-ai-plates] Gemini image fallback -> HF FLUX.1-schnell (${msg.slice(0, 120)})`,
        );
      }
    }

    if (hasHf) {
      const hfRes = await generateWithHuggingFaceFlux(
        fullPrompt,
        hfToken,
        Math.min(45_000, Math.max(15_000, remaining - 5_000)),
      );
      return {
        buffer: hfRes.buffer,
        provider: "hf",
        model: hfRes.model,
      };
    }

    throw new Error("no_available_image_provider");
  };

  const generateAndVerifyShot = async (
    shotIndex: number,
    styleReference?: { base64: string; mimeType: string },
  ): Promise<Buffer | null> => {
    const group = shotGroups[shotIndex];
    const primarySpec = specByShot.get(shotIndex);
    if (!group || !primarySpec) return null;

    if (visionHardUnavailable || Date.now() > deadlineMs - 10_000) {
      droppedCount++;
      completedShots++;
      return null;
    }

    let lastFailureReason = "";

    // Attempt 0: Bespoke story-matched prompt
    // Attempt 1 (auto-retry ONCE on near-duplicate / Vision fail / transient error):
    //   Guaranteed-safe 100% symbolic (zero-human) cel-shaded architectural/nature scene
    for (let attempt = 0; attempt < 2; attempt++) {
      if (visionHardUnavailable || Date.now() > deadlineMs - 10_000) break;

      const isRetry = attempt === 1;
      const allowHuman = isRetry ? false : primarySpec.includesHuman;

      let activeSpec: Sabr2DShotPromptSpec = primarySpec;
      let scenePrompt = primarySpec.prompt;
      let extraReinforcement: string | undefined;

      if (isRetry) {
        const safeFallback = buildDeterministicFallbackShotPrompt(group, usedLocationKeys, {
          forceSymbolic: true,
          prevCameraAngle: primarySpec.cameraAngle,
          prevCameraMove: primarySpec.cameraMove,
          seed: hashString32(`retry|${shotIndex}|${lastFailureReason}|${group.spokenText}`),
        });
        activeSpec = safeFallback;
        scenePrompt = safeFallback.prompt;

        const hints: string[] = [
          "RADICALLY DISTINCT COMPOSITION AND LOCATION compared to every other shot in this film.",
        ];
        if (lastFailureReason.includes("readable_text_or_letters")) {
          hints.push(
            "CRITICAL: ABSOLUTELY ZERO letters, ZERO numbers, ZERO compass letters, ZERO calligraphy, ZERO clock numerals anywhere in the image.",
          );
        }
        if (lastFailureReason.includes("3d_plastic_or_photoreal")) {
          hints.push(
            "CRITICAL: PURE 2D FLAT CEL-SHADED GRAPHIC NOVEL WITH BOLD #0B0E14 INK OUTLINES — zero 3D shading or CGI realism.",
          );
        }
        extraReinforcement = hints.join(" ");
      }

      // Drop style reference on near-duplicate retry so layout cannot bleed from Shot 0
      const useRef =
        Boolean(styleReference) &&
        !(isRetry && lastFailureReason.startsWith("near_duplicate"));

      const fullPrompt = buildMasterStylePrompt(scenePrompt, {
        hasStyleReference: useRef,
        allowHumanFigure: allowHuman,
        allowsBirthTopic: group.allowsBirthTopic,
        extraReinforcement,
      });

      try {
        const rawResult = await synthesizeRawPlate(
          fullPrompt,
          useRef ? styleReference : undefined,
        );

        const normalizedPng = await normalizePlate1242x2208(rawResult.buffer);

        // Quick local blank/corrupted frame sanity check
        if (await isBrokenOrBlankPlate(normalizedPng)) {
          lastFailureReason = "blank_or_flat_frame";
          continue;
        }

        // Fast 64-bit dHash anti-duplicate check (< 11 Hamming distance => regenerate)
        const dHash = await computePlateDHash64(normalizedPng);
        const dupBeforeAudit = findNearDuplicateShot(dHash, acceptedHashes, shotIndex);
        if (dupBeforeAudit) {
          lastFailureReason = `near_duplicate_shot_${dupBeforeAudit.shotIndex}_d${dupBeforeAudit.distance}`;
          console.warn(
            `[sabr-2d-ai-plates] Shot ${shotIndex} attempt ${attempt} rejected (${lastFailureReason}) — regenerating unique symbolic scene`,
          );
          continue;
        }

        // Strict Fail-Closed Salafi Halal Vision Gate
        const audit = await auditSabr2DPlate(normalizedPng, {
          allowHumanFigure: allowHuman,
          allowsBirthTopic: group.allowsBirthTopic,
        });
        if (audit.missingVisionKey) {
          visionHardUnavailable = true;
          lastFailureReason = audit.reasons.join(",");
          console.warn(
            `[sabr-2d-ai-plates] Fail-closed Vision Gate unavailable (missing GEMINI_API_KEY) — dropping AI plates safely`,
          );
          break;
        }
        if (!audit.ok) {
          lastFailureReason = `vision_fail:${audit.reasons.join(",")}`;
          console.warn(
            `[sabr-2d-ai-plates] Shot ${shotIndex} attempt ${attempt} failed Vision Gate (${lastFailureReason})`,
          );
          continue;
        }

        // Atomic final dHash re-check right before committing (protects parallel workers)
        const dupOnCommit = findNearDuplicateShot(dHash, acceptedHashes, shotIndex);
        if (dupOnCommit) {
          lastFailureReason = `near_duplicate_race_shot_${dupOnCommit.shotIndex}_d${dupOnCommit.distance}`;
          continue;
        }

        acceptedHashes.set(shotIndex, dHash);
        plates.set(shotIndex, normalizedPng);
        for (const bIdx of group.beatIndices) {
          const targetBeat = updatedPlan.beats[bIdx];
          if (targetBeat) {
            targetBeat.renderStyle = "cel_outlined";
            delete targetBeat.arabicFloat;
            if (isRetry) {
              const retryHint = framingHintForAngle(activeSpec.cameraAngle);
              targetBeat.weather = activeSpec.weather;
              targetBeat.platePromptSummary = `${activeSpec.locationKey} (${activeSpec.cameraAngle}, ${activeSpec.colorMood})`;
              if (retryHint) targetBeat.framingHint = retryHint;
              else delete targetBeat.framingHint;
            }
          }
        }
        if (rawResult.provider === "gemini") {
          geminiSuccessCount++;
          lastGeminiModel = rawResult.model;
        } else {
          hfSuccessCount++;
        }

        completedShots++;
        const pct = Math.round(15 + (completedShots / shotGroups.length) * 80);
        onProgress?.(
          pct,
          `Готова уникална 2D сцена ${completedShots}/${shotGroups.length} (${rawResult.model})`,
        );
        return normalizedPng;
      } catch (err) {
        lastFailureReason = `gen_error:${((err as Error)?.message || String(err)).slice(0, 100)}`;
        console.warn(
          `[sabr-2d-ai-plates] Shot ${shotIndex} attempt ${attempt} error: ${lastFailureReason}`,
        );
      }
    }

    // Both attempts failed -> cleanly drop this shot index so renderer falls back to procedural 2D world
    droppedCount++;
    completedShots++;
    const pct = Math.round(15 + (completedShots / shotGroups.length) * 80);
    onProgress?.(
      pct,
      `Сцена ${shotIndex + 1}/${shotGroups.length} преминава към процедурен 2D свят`,
    );
    return null;
  };

  // Generate Shot 0 first to lock cohesive cel-shaded visual style
  let styleReference: { base64: string; mimeType: string } | undefined;
  if (shotGroups.length > 0) {
    onProgress?.(12, `Сцена 1/${shotGroups.length}: заключване на 2D cel-shaded стила...`);
    const shot0Png = await generateAndVerifyShot(0, undefined);
    if (shot0Png) {
      styleReference = await buildCompactStyleReference(shot0Png).catch(() => undefined);
    }
  }

  // Generate Shots 1..N in parallel (concurrency = 4) using Shot 0 as style reference
  if (shotGroups.length > 1 && !visionHardUnavailable) {
    const remainingIndices = shotGroups.slice(1).map((g) => g.shotIndex);
    await runConcurrencyPool(remainingIndices, 4, async (shotIdx) => {
      const png = await generateAndVerifyShot(shotIdx, styleReference);
      // If Shot 0 failed earlier, promote the first accepted plate as style reference for remaining queued shots
      if (!styleReference && png) {
        styleReference = await buildCompactStyleReference(png).catch(() => undefined);
      }
    });
  }

  const generatedCount = plates.size;
  const summaryParts: string[] = [];
  if (geminiSuccessCount > 0) {
    summaryParts.push(
      `gemini:${geminiSuccessCount}${lastGeminiModel ? `(${lastGeminiModel})` : ""}`,
    );
  }
  if (hfSuccessCount > 0) {
    summaryParts.push(`hf:${hfSuccessCount}(FLUX.1-schnell)`);
  }
  if (droppedCount > 0 || generatedCount < shotGroups.length) {
    const missing = shotGroups.length - generatedCount;
    summaryParts.push(`procedural_fallback:${missing}`);
  }
  const providerSummary =
    summaryParts.length > 0
      ? `${summaryParts.join(", ")} [${generatedCount}/${shotGroups.length}]`
      : `none [0/${shotGroups.length}]`;

  onProgress?.(
    100,
    `Готови ${generatedCount}/${shotGroups.length} уникални 2D илюстрации (${providerSummary})`,
  );

  return {
    plan: updatedPlan,
    plates,
    generatedCount,
    providerSummary,
  };
}
