import type { MotionStoryboardPlan, MotionScenePlan } from "./motion-graphics-director";
import { resolveRealActionForScene, type RealActionId } from "./real-action-animator";

export type Remotion3DWorldId =
  | "mosque_courtyard_3d"
  | "desert_dunes_3d"
  | "mountain_valley_3d"
  | "olive_archway_3d"
  | "starlit_pillars_3d";

export type RemotionCameraMoveId =
  | "dolly_in"
  | "orbit_pan_right"
  | "orbit_pan_left"
  | "crane_rise"
  | "push_reveal";

export type Flat2DPersonPose =
  | "walk"
  | "idle"
  | "talk"
  | "dua"
  | "sujood"
  | "sit_read"
  | "give"
  | "receive"
  | "climb"
  | "carry"
  | "shield"
  | "raise_arms";

export type HerkCardType =
  | "none"
  | "glass_quote"
  | "kinetic_stat"
  | "comparison_split"
  | "steps_ladder";

export interface HerkRemotionBeat {
  index: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  world3d: Remotion3DWorldId;
  cameraMove: RemotionCameraMoveId;
  actor: {
    startPose: Flat2DPersonPose;
    endPose: Flat2DPersonPose;
    startX: number;
    endX: number;
    facing: 1 | -1;
    hasSecondPerson?: boolean;
    secondPersonPose?: Flat2DPersonPose;
    secondPersonX?: number;
    hasLantern?: boolean;
    hasBook?: boolean;
  };
  /** Exact physically enacted real-action ID (human 2-bone kinematic OR Prophet/Angel-safe symbolic) */
  realAction?: RealActionId;
  herkCard: HerkCardType;
  headlineTop: string;
  headlineAccent: string;
  subLabel: string;
  leftLabel?: string;
  rightLabel?: string;
  steps?: [string, string, string];
  actionSummaryBg?: string;
}

export interface Subtitle3DWord {
  word: string;
  startSec: number;
  endSec: number;
  isSacred?: boolean;
  isTitleWord?: boolean;
}

export interface Subtitle3DCue {
  startSec: number;
  endSec: number;
  lines: string[];
  words: Subtitle3DWord[];
  fontSize?: number;
}

export interface QuranIntro3D {
  arabicText: string;
  startSec: number;
  endSec: number;
}

export interface Structured3DTextTrack {
  titleLines: string[];
  citationBadge?: string;
  quranIntro?: QuranIntro3D;
  cues: Subtitle3DCue[];
  highlightColorHex?: string;
}

export interface HerkRemotionEDL {
  title?: string;
  brandHandle?: string;
  citationLabel?: string;
  fps: number;
  totalDurationSec: number;
  palette: {
    id: string;
    isLight: boolean;
    bgOuter: string;
    bgInner: string;
    accent: string;
    accentGlow: string;
    accentSecondary: string;
    textPrimary: string;
    textMuted: string;
    cardBg: string;
    cardBorder: string;
  };
  beats: HerkRemotionBeat[];
  actorStyle?: "flat_2d_silhouette" | "pure_inanimate_3d" | "shaykh_3d_halal";
  text3d?: Structured3DTextTrack;
}

const WORLDS_3D: Remotion3DWorldId[] = [
  "mosque_courtyard_3d",
  "mountain_valley_3d",
  "olive_archway_3d",
  "starlit_pillars_3d",
  "desert_dunes_3d",
];

const CAMERA_MOVES: RemotionCameraMoveId[] = [
  "dolly_in",
  "orbit_pan_right",
  "crane_rise",
  "orbit_pan_left",
  "push_reveal",
];

const HERK_CARD_CYCLE: HerkCardType[] = [
  "glass_quote",
  "kinetic_stat",
  "comparison_split",
  "none",
  "steps_ladder",
];

function mapSceneToActor(scene: MotionScenePlan, idx: number): HerkRemotionBeat["actor"] {
  const txt = `${scene.spokenText || ""} ${scene.actionSummaryBg || ""}`.toLowerCase();

  if (/(разговор|съвет|пита|отговор|братя|помири|двама)/i.test(txt)) {
    return {
      startPose: "walk",
      endPose: "talk",
      startX: 280,
      endX: 390,
      facing: 1,
      hasSecondPerson: true,
      secondPersonPose: "talk",
      secondPersonX: 660,
    };
  }
  if (/(садака|милостиня|помог|дари|беден|нуждаещ)/i.test(txt)) {
    return {
      startPose: "walk",
      endPose: "give",
      startX: 290,
      endX: 410,
      facing: 1,
      hasSecondPerson: true,
      secondPersonPose: "receive",
      secondPersonX: 650,
    };
  }
  if (/(суджуд|поклон|смирени|намаз)/i.test(txt)) {
    return { startPose: "idle", endPose: "sujood", startX: 490, endX: 490, facing: 1 };
  }
  if (/(коран|чете|аят|книга|знание|хадис)/i.test(txt)) {
    return { startPose: "sit_read", endPose: "sit_read", startX: 440, endX: 440, facing: 1, hasBook: true };
  }
  if (/(дуа|молитв|моли|прошка|тауба|небе)/i.test(txt)) {
    return { startPose: "idle", endPose: "dua", startX: 500, endX: 500, facing: 1 };
  }
  if (/(нощ|тъмнин|фенер|мрак|светлин)/i.test(txt)) {
    return { startPose: "carry", endPose: "carry", startX: 250, endX: 640, facing: 1, hasLantern: true };
  }
  if (/(щит|защит|търпени|сабър|изпитани)/i.test(txt)) {
    return { startPose: "idle", endPose: "shield", startX: 460, endX: 520, facing: 1 };
  }
  if (/(изкач|стъпал|връх|усилие)/i.test(txt)) {
    return { startPose: "climb", endPose: "raise_arms", startX: 310, endX: 580, facing: 1 };
  }

  // Diverse rotating choreography so consecutive beats never look identical
  const patterns: HerkRemotionBeat["actor"][] = [
    { startPose: "walk", endPose: "dua", startX: 240, endX: 520, facing: 1, hasLantern: true },
    { startPose: "walk", endPose: "walk", startX: 220, endX: 700, facing: 1 },
    { startPose: "idle", endPose: "raise_arms", startX: 510, endX: 510, facing: 1 },
    { startPose: "sit_read", endPose: "sit_read", startX: 440, endX: 440, facing: 1, hasBook: true },
    { startPose: "walk", endPose: "talk", startX: 290, endX: 400, facing: 1, hasSecondPerson: true, secondPersonPose: "idle", secondPersonX: 650 },
  ];
  return patterns[idx % patterns.length];
}

function mapWorld3D(worldId: string | undefined, idx: number): Remotion3DWorldId {
  if (worldId === "mosque_courtyard_night") return "mosque_courtyard_3d";
  if (worldId === "desert_dunes_horizon") return "desert_dunes_3d";
  if (worldId === "mountain_river_valley") return "mountain_valley_3d";
  if (worldId === "olive_grove_breeze") return "olive_archway_3d";
  if (worldId === "starlit_archway_journey") return "starlit_pillars_3d";
  return WORLDS_3D[idx % WORLDS_3D.length];
}

/**
 * Converts our AI MotionStoryboardPlan into a frame-accurate Herk + Remotion 3D/2D EDL.
 */
export function buildHerkRemotionEDL(
  plan: MotionStoryboardPlan,
  meta?: {
    title?: string;
    brandHandle?: string;
    citationLabel?: string;
    actorStyle?: "flat_2d_silhouette" | "pure_inanimate_3d" | "shaykh_3d_halal";
    text3d?: Structured3DTextTrack;
  },
): HerkRemotionEDL {
  const beats: HerkRemotionBeat[] = plan.scenes.map((sc, idx) => {
    const txt = `${sc.spokenText || ""}`.toLowerCase();
    let herkCard: HerkCardType = HERK_CARD_CYCLE[idx % HERK_CARD_CYCLE.length];
    if (idx === 0) herkCard = "kinetic_stat";
    else if (/(коран|сура|аят|хадис|бухари|муслим|тирмизи|каза\s+пратеник|всевишният\s+каза)/i.test(txt)) {
      herkCard = "glass_quote";
    } else if (/(дунйа|дуня|ахира|ахирет|сравн|разлик|време|вечно)/i.test(txt)) {
      herkCard = "comparison_split";
    } else if (/(първо|второ|трето|стъпк|три неща|3 неща|запази)/i.test(txt)) {
      herkCard = "steps_ladder";
    }

    const resolvedRealAction = resolveRealActionForScene({
      aiAction: sc.realAction,
      spokenText: sc.spokenText,
      actionSummaryBg: sc.actionSummaryBg,
      headlineTop: sc.headlineTop,
      headlineAccent: sc.headlineAccent,
      actorId: sc.customBlueprint?.actor,
      template: sc.template,
      titleText: meta?.title,
      sceneIndex: idx,
    });

    return {
      index: idx,
      startSec: sc.startSec,
      endSec: sc.endSec,
      durationSec: sc.durationSec,
      world3d: mapWorld3D(sc.customBlueprint?.world, idx),
      cameraMove: CAMERA_MOVES[idx % CAMERA_MOVES.length],
      actor: mapSceneToActor(sc, idx),
      realAction: resolvedRealAction,
      herkCard,
      headlineTop: sc.headlineTop,
      headlineAccent: sc.headlineAccent,
      subLabel: sc.subLabel,
      leftLabel: sc.leftLabel,
      rightLabel: sc.rightLabel,
      steps: sc.steps,
      actionSummaryBg: sc.actionSummaryBg,
    };
  });

  // Strict Salafi Halal guardrail: never default to 3D humanoid actor; legacy requests downgrade to flat_2d_silhouette.
  const safeActorStyle: "flat_2d_silhouette" | "pure_inanimate_3d" =
    meta?.actorStyle === "pure_inanimate_3d" ? "pure_inanimate_3d" : "flat_2d_silhouette";

  return {
    title: meta?.title,
    brandHandle: meta?.brandHandle || "@orhan.islam",
    citationLabel: meta?.citationLabel,
    fps: 30,
    totalDurationSec: plan.totalDurationSec,
    palette: {
      id: plan.palette.id,
      isLight: plan.palette.isLight,
      bgOuter: plan.palette.bgOuter,
      bgInner: plan.palette.bgInner,
      accent: plan.palette.accent,
      accentGlow: plan.palette.accentGlow,
      accentSecondary: plan.palette.accentSecondary,
      textPrimary: plan.palette.textPrimary,
      textMuted: plan.palette.textMuted,
      cardBg: plan.palette.cardBg,
      cardBorder: plan.palette.cardBorder,
    },
    beats,
    actorStyle: safeActorStyle,
    text3d: meta?.text3d,
  };
}
