import React from "react";
import { Composition } from "remotion";
import { SalafiReelComposition } from "./SalafiReelComposition";
import type { HerkRemotionEDL } from "./types";

const DEFAULT_EDL: HerkRemotionEDL = {
  title: "Светлината на Искреността",
  brandHandle: "@orhan.islam",
  citationLabel: "САХИХ АЛ-БУХАРИ",
  fps: 30,
  totalDurationSec: 6,
  palette: {
    id: "midnight_sapphire",
    isLight: false,
    bgOuter: "#060D1D",
    bgInner: "#142A52",
    accent: "#E9C46A",
    accentGlow: "rgba(233, 196, 106, 0.55)",
    accentSecondary: "#7DD3FC",
    textPrimary: "#F8FAFC",
    textMuted: "rgba(214, 230, 250, 0.72)",
    cardBg: "rgba(10, 22, 46, 0.84)",
    cardBorder: "rgba(233, 196, 106, 0.42)",
  },
  beats: [
    {
      index: 0,
      startSec: 0,
      endSec: 6,
      durationSec: 6,
      world3d: "mosque_courtyard_3d",
      cameraMove: "dolly_in",
      actor: {
        startPose: "walk",
        endPose: "dua",
        startX: 280,
        endX: 520,
        facing: 1,
        hasLantern: true,
      },
      herkCard: "glass_quote",
      headlineTop: "ДЕЛАТА СЕ ОЦЕНЯВАТ",
      headlineAccent: "ПО НАМЕРЕНИЯТА",
      subLabel: "ИСКРЕНОСТ",
    },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SalafiReelComposition"
      component={SalafiReelComposition}
      durationInFrames={180}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ edl: DEFAULT_EDL }}
      calculateMetadata={({ props }) => {
        const fps = props.edl?.fps || 30;
        const durSec = Math.max(2, props.edl?.totalDurationSec || 6);
        return {
          durationInFrames: Math.ceil(durSec * fps),
          fps,
          width: 1080,
          height: 1920,
        };
      }}
    />
  );
};
