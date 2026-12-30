import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeDWorldStage } from "./worlds/ThreeDWorldStage";
import { PhotorealPbrWorldStage } from "./worlds/PhotorealPbrWorlds";
import { Flat2DSilhouettePerson } from "./actors/Flat2DSilhouettePerson";
import { HerkMotionCards } from "./herk-cards/HerkMotionCards";
import { Blender3DTypography } from "./herk-cards/Blender3DTypography";
import type { HerkRemotionEDL } from "./types";

export const SalafiReelComposition: React.FC<{ edl: HerkRemotionEDL }> = ({ edl }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const tSec = frame / fps;

  const beats = edl.beats && edl.beats.length > 0 ? edl.beats : [];
  let activeBeatIdx = 0;
  let activeBeat = beats[0];
  if (beats.length > 0) {
    if (tSec < beats[0].startSec) {
      activeBeatIdx = 0;
      activeBeat = beats[0];
    } else if (tSec >= beats[beats.length - 1].endSec) {
      activeBeatIdx = beats.length - 1;
      activeBeat = beats[beats.length - 1];
    } else {
      activeBeatIdx = beats.length - 1;
      activeBeat = beats[beats.length - 1];
      for (let i = 0; i < beats.length; i++) {
        if (tSec >= beats[i].startSec && tSec < beats[i].endSec) {
          activeBeatIdx = i;
          activeBeat = beats[i];
          break;
        }
        if (i < beats.length - 1 && tSec >= beats[i].endSec && tSec < beats[i + 1].startSec) {
          activeBeatIdx = i;
          activeBeat = beats[i];
          break;
        }
      }
    }
  }

  if (!activeBeat) {
    return <AbsoluteFill style={{ backgroundColor: edl.palette.bgOuter }} />;
  }

  // Exact frame-aligned beat boundaries matching tSec = frame / fps lookup (zero 1-frame asymmetric cut dip!)
  const startFrame = Math.ceil(activeBeat.startSec * fps - 1e-6);
  const exactEndFrame = Math.max(startFrame + 15, Math.ceil(activeBeat.endSec * fps - 1e-6));
  const beatDurFrames = Math.max(15, exactEndFrame - startFrame);
  const localFrame = Math.max(0, frame - startFrame);
  const framesToBeatEnd = Math.max(0, exactEndFrame - frame);

  // Pass 9: C2 quintic smootherstep 20-frame (@60fps) velvet dip bridge symmetrically aligned to exact beat cut boundaries
  const fadeHalfFrames = Math.max(6, Math.round(fps * 0.16));
  const smootherInv = (u: number) => {
    const c = Math.max(0, Math.min(1, u));
    return 1 - c * c * c * (c * (c * 6 - 15) + 10);
  };
  const enterDip = activeBeatIdx > 0 && localFrame < fadeHalfFrames ? smootherInv(localFrame / fadeHalfFrames) : 0;
  const exitDip =
    activeBeatIdx < beats.length - 1 && framesToBeatEnd <= fadeHalfFrames
      ? smootherInv(Math.max(0, framesToBeatEnd - 1) / fadeHalfFrames)
      : 0;
  const beatBridgeAlpha = Math.max(enterDip, exitDip) * 0.58;

  const effectiveActorStyle = edl.actorStyle ?? "flat_2d_silhouette";
  const showFlat2DActor = effectiveActorStyle !== "pure_inanimate_3d";

  return (
    <AbsoluteFill style={{ backgroundColor: edl.palette.bgOuter, overflow: "hidden" }}>
      {/* Layer 1: 100% Pure Inanimate 3D World Stage (ZERO 3D human/animal anatomy) */}
      {effectiveActorStyle === "flat_2d_silhouette" ? (
        <ThreeDWorldStage
          world={activeBeat.world3d}
          cameraMove={activeBeat.cameraMove}
          palette={edl.palette}
          localFrame={localFrame}
          durationInFrames={beatDurFrames}
        />
      ) : (
        <PhotorealPbrWorldStage
          beat={activeBeat}
          palette={edl.palette}
          localFrame={localFrame}
          durationInFrames={beatDurFrames}
        />
      )}

      {/* Layer 2: Strict Salafi Halal Flat 2D Faceless Silhouette Storyteller (or pure inanimate 2D symbolic SVG on symbolic_* beats) */}
      {showFlat2DActor && (
        <Flat2DSilhouettePerson
          startPose={activeBeat.actor.startPose}
          endPose={activeBeat.actor.endPose}
          startX={activeBeat.actor.startX}
          endX={activeBeat.actor.endX}
          facing={activeBeat.actor.facing}
          hasSecondPerson={activeBeat.actor.hasSecondPerson}
          secondPersonPose={activeBeat.actor.secondPersonPose}
          secondPersonX={activeBeat.actor.secondPersonX}
          hasLantern={activeBeat.actor.hasLantern}
          hasBook={activeBeat.actor.hasBook}
          realAction={activeBeat.realAction}
          leftLabel={activeBeat.leftLabel}
          rightLabel={activeBeat.rightLabel}
          palette={edl.palette}
          localFrame={localFrame}
          durationInFrames={beatDurFrames}
        />
      )}

      {/* Pass 15: Subtle deterministic C∞ cinematic atmospheric vignette framing 3D+2D stage cleanly behind typography */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 78% 72% at 50% 48%, transparent 56%, rgba(5, 8, 16, ${(0.28 + 0.04 * Math.sin(tSec * 0.9)).toFixed(3)}) 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 23: Warm golden sanctuary top-arch atmospheric breath unifying 3D stage & 3D typography */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 68% 26% at 50% 18%, rgba(255, 228, 148, ${(0.075 + 0.025 * Math.sin(tSec * 1.15)).toFixed(3)}) 0%, transparent 72%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 24: Subtle C∞ lower sanctuary floor reflection bloom grounding 2D silhouette & subtitle stage */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 66% 18% at 50% 62%, rgba(246, 200, 102, ${(0.06 + 0.02 * Math.sin(tSec * 1.35 + 0.9)).toFixed(3)}) 0%, transparent 74%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 26: Subtle C∞ diagonal sanctuary colonnade light-shaft veil unifying mid-stage depth */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(124deg, transparent 24%, rgba(255, 232, 162, ${(0.048 + 0.018 * Math.sin(tSec * 0.95 + 0.5)).toFixed(3)}) 48%, transparent 72%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 24: Subtle C∞ lower-sanctuary floor-lift radiance framing 2D silhouette & subtitle separation */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 74% 22% at 50% 74%, rgba(248, 214, 128, ${(0.065 + 0.022 * Math.sin(tSec * 1.35 + 1.1)).toFixed(3)}) 0%, transparent 74%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 27: Subtle C∞ golden sanctuary corridor arch breath unifying 3D depth & 2D actor silhouette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 64% 34% at 50% 42%, rgba(255, 232, 160, ${(0.055 + 0.018 * Math.sin(tSec * 1.05 + 0.4)).toFixed(3)}) 0%, transparent 72%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 27: Subtle C∞ upper-zenith skylight veil harmonizing 3D ceiling arch into top title safe zone */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 62% 20% at 50% 10%, rgba(255, 240, 188, ${(0.055 + 0.018 * Math.sin(tSec * 1.2 + 0.6)).toFixed(3)}) 0%, transparent 72%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 29: Subtle C∞ emerald-gold sanctuary horizon mist ribbon harmonizing lower 3D archway depth & 2D actor grounding */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 72% 20% at 50% 66%, rgba(167, 243, 208, ${(0.042 + 0.014 * Math.sin(tSec * 1.18 + 0.7)).toFixed(3)}) 0%, transparent 74%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 34: Subtle C∞ sanctuary mid-horizon amber-emerald balance veil harmonizing 3D fanous depth & 2D silhouette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 70% 18% at 50% 56%, rgba(246, 214, 128, ${(0.036 + 0.012 * Math.sin(tSec * 1.14 + 0.4)).toFixed(3)}) 0%, transparent 72%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 36: Subtle C∞ turquoise-amber sanctuary arch depth mist harmonizing 3D clepsydra & fanous contrast */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 68% 18% at 50% 50%, rgba(94, 234, 212, ${(0.032 + 0.010 * Math.sin(tSec * 1.08 + 0.8)).toFixed(3)}) 0%, transparent 74%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 30: Subtle C∞ lower-arch golden ground-mist horizon feather unifying 3D floor & 2D actor shadow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 72% 16% at 50% 68%, rgba(255, 236, 174, ${(0.048 + 0.016 * Math.sin(tSec * 1.1 + 0.7)).toFixed(3)}) 0%, transparent 74%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 31: Subtle C∞ warm amber-gold sanctuary arch-crest atmospheric glaze unifying 3D vault depth & 2D storyteller contrast */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 24% at 50% 30%, rgba(253, 224, 138, ${(0.036 + 0.012 * Math.sin(tSec * 1.12 + 0.3)).toFixed(3)}) 0%, transparent 76%)`,
          pointerEvents: "none",
        }}
      />

      {/* Pass 33: Subtle C∞ chiaroscuro emerald-amber colonnade rim-contrast frame sharpening 3D/2D figure-ground separation */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 84% 78% at 50% 46%, transparent 62%, rgba(4, 10, 18, ${(0.18 + 0.03 * Math.sin(tSec * 0.85 + 0.4)).toFixed(3)}) 100%)`,
          pointerEvents: "none",
        }}
      />

      {/* Soft cinematic beat-boundary velvet bridge with Pass 22 warm golden optical horizon ribbon (keeps title/subtitles crisp above) */}
      {beatBridgeAlpha > 0.005 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(245, 200, 102, ${(beatBridgeAlpha * 0.16).toFixed(3)}) 0%, ${edl.palette.bgOuter || "#070B14"} 76%)`,
            opacity: beatBridgeAlpha,
            pointerEvents: "none",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "12%",
              right: "12%",
              top: "58%",
              height: 3,
              borderRadius: 999,
              background: `linear-gradient(90deg, transparent 0%, ${edl.palette.accent || "#F5C76B"} 50%, transparent 100%)`,
              opacity: Math.min(1, beatBridgeAlpha * 1.35),
              transform: `scaleX(${(0.3 + 0.7 * Math.min(1, beatBridgeAlpha * 1.7)).toFixed(3)})`,
            }}
          />
          {/* Pass 31: C2-eased warm golden sanctuary optical shimmer crown centering beat transitions */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "24%",
              right: "24%",
              top: "57.2%",
              height: 10,
              borderRadius: 999,
              background: `radial-gradient(ellipse 60% 100% at 50% 50%, rgba(255, 248, 214, ${(Math.min(1, beatBridgeAlpha * 1.4) * 0.42).toFixed(3)}) 0%, transparent 100%)`,
              transform: `scaleX(${(0.45 + 0.55 * Math.min(1, beatBridgeAlpha * 1.7)).toFixed(3)})`,
            }}
          />
        </AbsoluteFill>
      )}

      {/* Layer 3: Herk Edit Kit Modular Motion Graphics Cards + Safe-Zone Chrome */}
      <HerkMotionCards
        beat={activeBeat}
        palette={edl.palette}
        localFrame={localFrame}
        durationInFrames={beatDurFrames}
        globalFrame={frame}
        totalFrames={durationInFrames}
        brandHandle={edl.brandHandle || "@orhan.islam"}
        citationLabel={edl.text3d?.citationBadge ? undefined : edl.citationLabel}
      />

      {/* Layer 4: Blender-Grade 3D Extruded Top Title + Word-Synced 3D Subtitles */}
      <Blender3DTypography
        text3d={edl.text3d}
        fallbackTitle={edl.title}
        palette={edl.palette}
      />
    </AbsoluteFill>
  );
};
