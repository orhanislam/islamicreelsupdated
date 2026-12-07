/**
 * STORY-LITERAL DIRECTOR ("Като в истински анимационен филм — прави това, което се говори")
 *
 * Maps every spoken Bulgarian / English / Arabic sentence or shot specification to:
 *   1. A photorealistic 3D architectural stage (`masjid_sanctuary`, `historic_street_market`,
 *      `scholar_home_study`, `wudu_marble_fountain`, `olive_garden_path`)
 *   2. Exact physical choreography enacted by the 3D Salafi Halal Shaykh (& second brother when interpersonal)
 *   3. Realistic interactive 3D props (`rahle_open_mushaf`, `dallah_coffee_tray`, `sadaqah_gold_pouch`,
 *      `minbar_and_mabkhara`, `wudu_flowing_fountain`, `brass_wayfarer_lantern`)
 *
 * Strict Salafi Halal Invariant:
 *   Whenever `symbolicOnly === true` OR the text directly depicts a Prophet (ﷺ) or Angels,
 *   `action` resolves to `"symbolic_no_human"` so zero human figures appear in that shot.
 */

export type Shaykh3DLocationId =
  | "masjid_sanctuary"
  | "historic_street_market"
  | "scholar_home_study"
  | "wudu_marble_fountain"
  | "olive_garden_path";

export type ShaykhLiteralActionId =
  | "dua_and_khushu"
  | "salah_ruku_sujood"
  | "walk_and_give_sadaqah"
  | "greet_brother_salam"
  | "sit_read_mushaf"
  | "perform_wudu"
  | "walk_lantern_sabr"
  | "symbolic_no_human";

export type ShaykhShawlStyle = "shimagh_scholar" | "shimagh_igal" | "gold_ghutrah";
export type ShaykhBishtThemeId = "onyx" | "camel" | "mahogany" | "navy";

export type Realistic3DPropId =
  | "minbar_and_mabkhara"
  | "rahle_open_mushaf"
  | "dallah_coffee_tray"
  | "sadaqah_gold_pouch"
  | "market_amphorae_baskets"
  | "wudu_flowing_fountain"
  | "brass_wayfarer_lantern";

export interface ShaykhShotDirection {
  location: Shaykh3DLocationId;
  action: ShaykhLiteralActionId;
  symbolicOnly: boolean;
  hasSecondBrother: boolean;
  shawlStyle: ShaykhShawlStyle;
  bishtTheme: ShaykhBishtThemeId;
  secondaryBishtTheme: ShaykhBishtThemeId;
  props: Realistic3DPropId[];
}

const SACRED_SYMBOLIC_RE =
  /(пророк(?:ът|а|а\s+мухаммед)?|пратеник(?:ът|а)?|мухаммед|мохамед|ибрахим|муса|иса|нух|юсуф|юнус|сулейман|дауд|джибрил|гавраил|ангел(?:и|ите|ът)?|меляике|\bprophet\b|\bmessenger\b|\bangel|\bjibril\b|ﷺ)/iu;

const BISHT_ROTATION: readonly ShaykhBishtThemeId[] = ["onyx", "navy", "mahogany", "camel"];
const SHAWL_ROTATION: readonly ShaykhShawlStyle[] = [
  "shimagh_scholar",
  "shimagh_igal",
  "gold_ghutrah",
];

export function requiresSymbolicNoHumanShot(text: string, explicitSymbolic?: boolean): boolean {
  if (explicitSymbolic) return true;
  return SACRED_SYMBOLIC_RE.test(String(text || ""));
}

/**
 * Deterministically resolves the exact literal action, realistic 3D location, and 3D props
 * matching what the narrator is speaking in the shot.
 */
export function resolveShaykhStoryDirection(params: {
  text: string;
  environmentHint?: string;
  shotIndex?: number;
  videoSeed?: number;
  symbolicOnly?: boolean;
}): ShaykhShotDirection {
  const txt = String(params.text || "").toLowerCase();
  const env = String(params.environmentHint || "").toLowerCase();
  const idx = Math.max(0, Math.floor(params.shotIndex ?? 0));
  const seed = Math.abs(Math.floor(params.videoSeed ?? 7));

  const bishtTheme = BISHT_ROTATION[seed % BISHT_ROTATION.length];
  const secondaryBishtTheme: ShaykhBishtThemeId = bishtTheme === "camel" ? "navy" : "camel";
  const shawlStyle = SHAWL_ROTATION[seed % SHAWL_ROTATION.length];

  const symbolicOnly = requiresSymbolicNoHumanShot(txt, params.symbolicOnly);

  // 1. Wudu / Purification / Washing away sins
  if (/абдест|(?<![а-я])уду(?![а-я])|измив|пречиств|чешм|шадраван|чиста\s+вода|\bwudu\b|\bablution\b/iu.test(txt) || /wudu|fountain/.test(env)) {
    return {
      location: "wudu_marble_fountain",
      action: symbolicOnly ? "symbolic_no_human" : "perform_wudu",
      symbolicOnly,
      hasSecondBrother: false,
      shawlStyle,
      bishtTheme,
      secondaryBishtTheme,
      props: ["wudu_flowing_fountain"],
    };
  }

  // 2. Giving Sadaqah / Charity / Helping the poor & needy on the street/market
  if (/садака|милостиня|беден|бедни|нуждаещ|нахрани|дари|похарчи\s+по\s+пътя|богатств|имот|\bsadaqah\b|\bcharity\b/iu.test(txt) || /souq|market/.test(env)) {
    return {
      location: "historic_street_market",
      action: symbolicOnly ? "symbolic_no_human" : "walk_and_give_sadaqah",
      symbolicOnly,
      hasSecondBrother: !symbolicOnly,
      shawlStyle,
      bishtTheme,
      secondaryBishtTheme,
      props: ["sadaqah_gold_pouch", "market_amphorae_baskets"],
    };
  }

  // 3. Greeting a brother with Salam / Good word / Smile / Brotherhood / Neighbor on the street
  if (/салям|поздрав|усмивк|брат(?:я|ство|а\s+си)?|съсед|добра\s+дума|простиш\s+на|сдобр|характер|нрав|улиц|\bsalam\b|\bbrother|\bsmile\b/iu.test(txt) || /old_town|alley|street/.test(env)) {
    return {
      location: "historic_street_market",
      action: symbolicOnly ? "symbolic_no_human" : "greet_brother_salam",
      symbolicOnly,
      hasSecondBrother: !symbolicOnly,
      shawlStyle,
      bishtTheme,
      secondaryBishtTheme,
      props: ["market_amphorae_baskets"],
    };
  }

  // 4. Reading / Learning / Reciting Qur'an, Knowledge, Home / Night Study
  if (/коран|мусхаф|аят|сура|чете|прочет|учи|знани|книг|дом(?:а|ът)?|стая|нощ(?:ем)?\s+чете|\bquran\b|\bmushaf\b|\brecit/iu.test(txt) || /library|scroll|home|mushaf/.test(env)) {
    return {
      location: "scholar_home_study",
      action: symbolicOnly ? "symbolic_no_human" : "sit_read_mushaf",
      symbolicOnly,
      hasSecondBrother: false,
      shawlStyle,
      bishtTheme,
      secondaryBishtTheme,
      props: ["rahle_open_mushaf", "dallah_coffee_tray"],
    };
  }

  // 5. Salah / Sujood / Ruku inside the Masjid
  if (/намаз|молитва(?:та)?|суджуд|руку|поклон|саф|джами|меджид|михраб|минбар|фаджр|\bsalah\b|\bsujood\b|\bmasjid\b/iu.test(txt)) {
    return {
      location: "masjid_sanctuary",
      action: symbolicOnly ? "symbolic_no_human" : "salah_ruku_sujood",
      symbolicOnly,
      hasSecondBrother: false,
      shawlStyle,
      bishtTheme,
      secondaryBishtTheme,
      props: ["minbar_and_mabkhara"],
    };
  }

  // 6. Dua / Forgiveness / Repentance / Dhikr / Calling upon Allah
  if (/дуа|молб|моли|зов|прошк|истигфар|покаян|тевбе|зикр|споменаван|сърц|\bdua\b|\bforgive|\brepent/iu.test(txt) || /masjid|prayer_room|sanctuary/.test(env)) {
    return {
      location: "masjid_sanctuary",
      action: symbolicOnly ? "symbolic_no_human" : "dua_and_khushu",
      symbolicOnly,
      hasSecondBrother: false,
      shawlStyle,
      bishtTheme,
      secondaryBishtTheme,
      props: ["minbar_and_mabkhara"],
    };
  }

  // 7. Sabr / Journey / Path / Trials / Nature / Creation -> Olive Garden Path or Street rotation
  if (/път(?:я|ят|ека)?|търпени|сабр|изпитан|тежест|светлин|дърв|градин|дженнет|природ|\bpath\b|\bsabr\b|\bpatience\b/iu.test(txt) || /olive|garden|oasis|valley|path/.test(env)) {
    return {
      location: "olive_garden_path",
      action: symbolicOnly ? "symbolic_no_human" : "walk_lantern_sabr",
      symbolicOnly,
      hasSecondBrother: false,
      shawlStyle,
      bishtTheme,
      secondaryBishtTheme,
      props: ["brass_wayfarer_lantern"],
    };
  }

  // Balanced rotation across core realistic locations so adjacent generic sentences never stall on one static room
  const fallbackCycle: Array<{
    loc: Shaykh3DLocationId;
    act: ShaykhLiteralActionId;
    props: Realistic3DPropId[];
    second: boolean;
  }> = [
    { loc: "masjid_sanctuary", act: "dua_and_khushu", props: ["minbar_and_mabkhara"], second: false },
    { loc: "scholar_home_study", act: "sit_read_mushaf", props: ["rahle_open_mushaf", "dallah_coffee_tray"], second: false },
    { loc: "historic_street_market", act: "greet_brother_salam", props: ["market_amphorae_baskets"], second: true },
    { loc: "olive_garden_path", act: "walk_lantern_sabr", props: ["brass_wayfarer_lantern"], second: false },
  ];
  const pick = fallbackCycle[(idx + seed) % fallbackCycle.length];

  return {
    location: pick.loc,
    action: symbolicOnly ? "symbolic_no_human" : pick.act,
    symbolicOnly,
    hasSecondBrother: !symbolicOnly && pick.second,
    shawlStyle,
    bishtTheme,
    secondaryBishtTheme,
    props: pick.props,
  };
}
