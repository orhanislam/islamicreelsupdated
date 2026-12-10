import type {
  KidsCinemaCharacterMode,
  KidsCinemaShotPlan,
  KidsCinemaStyleMode,
} from "@/lib/kids-cinema-types";

export type KidsCinemaLockedPlate = { shotIndex: number; cacheKey: string };

export type KidsCinemaSelection = {
  enabled: boolean;
  styleMode: KidsCinemaStyleMode;
  characterMode: KidsCinemaCharacterMode;
  storyboardId?: string;
  plan?: KidsCinemaShotPlan;
  lockedPlates: KidsCinemaLockedPlate[];
  activePresetId?: string;
};

export const DEFAULT_KIDS_CINEMA_SELECTION: KidsCinemaSelection = {
  enabled: true,
  styleMode: "flat_vector_safideen",
  characterMode: "faceless_silhouettes",
  lockedPlates: [],
};
