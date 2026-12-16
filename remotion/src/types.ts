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

export interface RemotionPalette {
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
}

export interface HerkRemotionBeat {
  index: number;
  startSec: number;
  endSec: number;
  durationSec: number;
  world3d: Remotion3DWorldId;
  cameraMove: RemotionCameraMoveId;
  /** 100% flat 2D faceless silhouette storyteller choreography from startSec -> endSec */
  actor: {
    startPose: Flat2DPersonPose;
    endPose: Flat2DPersonPose;
    startX: number; // 0..1080
    endX: number; // 0..1080
    facing: 1 | -1;
    hasSecondPerson?: boolean;
    secondPersonPose?: Flat2DPersonPose;
    secondPersonX?: number;
    hasLantern?: boolean;
    hasBook?: boolean;
  };
  /** Exact physically enacted real-action choreography ID (2-bone articulated or Prophet-safe symbolic) */
  realAction?: string;
  /** Herk Edit Kit modular motion-graphics card overlay */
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
  palette: RemotionPalette;
  beats: HerkRemotionBeat[];
  /** Default: "flat_2d_silhouette" (100% Salafi Halal 2D faceless silhouette or pure inanimate 3D; legacy "shaykh_3d_halal" downgrades to no 3D human) */
  actorStyle?: "flat_2d_silhouette" | "pure_inanimate_3d" | "shaykh_3d_halal";
  /** Native Blender-style 3D extruded Title + Word-Synced 3D Subtitles */
  text3d?: Structured3DTextTrack;
}
