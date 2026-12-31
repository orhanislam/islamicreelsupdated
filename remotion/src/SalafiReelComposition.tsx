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
      {/* Pass 23: Warm golden sanctuary top-arch atmospheric breath unifying 3D stage & 3D typography */}
      {/* Pass 24: Subtle C∞ lower sanctuary floor reflection bloom grounding 2D silhouette & subtitle stage */}
      {/* Pass 24: Subtle C∞ lower-sanctuary floor-lift radiance framing 2D silhouette & subtitle separation */}
      {/* Pass 26: Subtle C∞ diagonal sanctuary colonnade light-shaft veil unifying mid-stage depth */}
      {/* Pass 27: Subtle C∞ golden sanctuary corridor arch breath unifying 3D depth & 2D actor silhouette */}
      {/* Pass 27: Subtle C∞ upper-zenith skylight veil harmonizing 3D ceiling arch into top title safe zone */}
      {/* Pass 29: Subtle C∞ emerald-gold sanctuary horizon mist ribbon harmonizing lower 3D archway depth & 2D actor grounding */}
      {/* Pass 34: Subtle C∞ sanctuary mid-horizon amber-emerald balance veil harmonizing 3D fanous depth & 2D silhouette */}
      {/* Pass 35: Subtle C∞ Damascus turquoise-gold twilight arch rim harmonizing 3D mosque vault & 2D storyteller contrast */}
      {/* Pass 30: Subtle C∞ lower-arch golden ground-mist horizon feather unifying 3D floor & 2D actor shadow */}
      {/* Pass 31: Subtle C∞ warm amber-gold sanctuary arch-crest atmospheric glaze unifying 3D vault depth & 2D storyteller contrast */}
      {/* Pass 33: Subtle C∞ chiaroscuro emerald-amber colonnade rim-contrast frame sharpening 3D/2D figure-ground separation */}
      {/* Pass 34: Unified single-pass multi-gradient sanctuary lighting compositor (eliminates multi-layer DOM overdraw while enriching contrast & warm amber-emerald depth) */}
      {/* Pass 37: Consolidated chiaroscuro rim-contrast + emerald-qandil zenith balance in single GPU-friendly compositor pass */}
      {/* Pass 38: True single-pass sanctuary lighting compositor — folds Pass 33 chiaroscuro rim + adds C∞ Andalusian amber-lapis mishkat vault aura */}
      {/* Pass 41: Single-pass Samarkand lapis-gold clerestory vault depth accent (zero extra DOM layers) */}
      <AbsoluteFill
        style={{
          background: (() => {
            const heritageVaultRims = [
              /* Pass 36: Subtle C∞ turquoise-amber sanctuary arch depth mist harmonizing 3D clepsydra & fanous contrast */
              `radial-gradient(ellipse 68% 18% at 50% 50%, rgba(94, 234, 212, ${(0.042 + 0.012 * Math.sin(tSec * 1.08 + 0.8)).toFixed(3)}) 0%, transparent 74%)`,
              /* Pass 40: Subtle C∞ sapphire-gold sanctuary twilight vault balance sharpening 3D arch & 2D storyteller contrast */
              `radial-gradient(ellipse 72% 22% at 50% 34%, rgba(96, 165, 250, ${(0.044 + 0.012 * Math.sin(tSec * 1.02 + 0.5)).toFixed(3)}) 0%, transparent 74%)`,
              /* Pass 42: Subtle C∞ jade-gold sanctuary floor-arch caustic lift unifying 3D architecture & 2D silhouette depth */
              `radial-gradient(ellipse 66% 18% at 50% 60%, rgba(52, 211, 153, ${(0.042 + 0.012 * Math.sin(tSec * 1.14 + 0.7)).toFixed(3)}) 0%, transparent 74%)`,
              /* Pass 44: Subtle C∞ Bukhara turquoise-amber zenith clerestory glow harmonizing 3D dome crown & 2D storyteller contrast (single-pass, zero extra DOM layers) */
              `radial-gradient(ellipse 70% 20% at 50% 28%, rgba(45, 212, 191, ${(0.042 + 0.012 * Math.sin(tSec * 1.06 + 0.9)).toFixed(3)}) 0%, rgba(251, 191, 36, ${(0.022 + 0.007 * Math.cos(tSec * 0.92)).toFixed(3)}) 44%, transparent 76%)`,
              /* Pass 44: Subtle C∞ Samarkand emerald-saffron sanctuary horizon luminescence harmonizing 3D fanous & 2D silhouette */
              `radial-gradient(ellipse 70% 20% at 50% 56%, rgba(110, 231, 183, ${(0.042 + 0.012 * Math.sin(tSec * 1.06 + 0.7)).toFixed(3)}) 0%, transparent 74%)`,
              /* Pass 45: Subtle C∞ Cordoba cedar-amber sanctuary clerestory warmth balancing 3D crescent qandil & 2D figure separation */
              `radial-gradient(ellipse 66% 18% at 50% 28%, rgba(245, 199, 107, ${(0.044 + 0.012 * Math.sin(tSec * 1.04 + 0.9)).toFixed(3)}) 0%, transparent 74%)`,
              /* Pass 47: World-aware C∞ Cordoba alabaster-gold sanctuary arch warmth adapting cleanly to active 3D stage mood */
              `radial-gradient(ellipse 70% 22% at 50% 42%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "147, 197, 253" : "254, 243, 199"}, ${(0.044 + 0.013 * Math.sin(tSec * 1.06 + 0.4)).toFixed(3)}) 0%, transparent 74%)`,
              /* Pass 47: Subtle C∞ Fez Qarawiyyin turquoise-amber sanctuary vault balance sharpening 3D fanous & 2D silhouette depth */
              `radial-gradient(ellipse 68% 19% at 50% 42%, rgba(45, 212, 191, ${(0.042 + 0.012 * Math.sin(tSec * 1.06 + 0.8)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.022 + 0.007 * Math.cos(tSec * 0.94)).toFixed(3)}) 46%, transparent 76%)`,
              /* Pass 48: World-aware C∞ Fez emerald-gold sanctuary clerestory depth wash sharpening 3D/2D separation */
              `radial-gradient(ellipse 68% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "94, 234, 212" : "110, 231, 183"}, ${(0.042 + 0.012 * Math.sin(tSec * 1.04 + 0.8)).toFixed(3)}) 0%, transparent 74%)`,
              /* Pass 49: World-aware C∞ Alhambra amber-gold & Isfahan turquoise sanctuary vault balance elevating 3D/2D rim contrast */
              `radial-gradient(ellipse 69% 20% at 50% 46%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "45, 212, 191" : "245, 199, 107"}, ${(0.042 + 0.012 * Math.sin(tSec * 1.04 + 0.5)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.020 + 0.006 * Math.cos(tSec * 0.92)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 50: World-aware C∞ Granada Alhambra cobalt-gold & Isfahan turquoise arch depth balance sharpening figure-ground contrast */
              `radial-gradient(ellipse 68% 20% at 50% 38%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "96, 165, 250" : "45, 212, 191"}, ${(0.042 + 0.012 * Math.sin(tSec * 1.04 + 0.5)).toFixed(3)}) 0%, rgba(253, 224, 132, ${(0.022 + 0.006 * Math.cos(tSec * 0.92 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 52: World-aware C∞ Samarkand lapis-turquoise & Cairo Mamluk amber sanctuary vault rim sharpening figure-ground depth */
              `radial-gradient(ellipse 69% 19% at 50% 34%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "59, 130, 246" : "251, 191, 36"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.02 + 0.6)).toFixed(3)}) 0%, rgba(45, 212, 191, ${(0.020 + 0.006 * Math.cos(tSec * 0.90 + 0.3)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 50: World-aware C∞ Qayrawan honey-gold & Samarkand lapis sanctuary vault balance elevating 3D/2D figure-ground contrast */
              `radial-gradient(ellipse 70% 21% at 50% 44%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "96, 165, 250" : "217, 155, 43"}, ${(0.042 + 0.012 * Math.sin(tSec * 1.02 + 0.7)).toFixed(3)}) 0%, rgba(254, 243, 199, ${(0.020 + 0.006 * Math.cos(tSec * 0.90)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 53: World-aware C∞ Qayrawan amber-gold & Bukhara turquoise sanctuary vault wash elevating 3D/2D rim separation */
              `radial-gradient(ellipse 70% 19% at 50% 33%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "20, 184, 166" : "245, 199, 107"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.00 + 0.7)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.020 + 0.006 * Math.cos(tSec * 0.88 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 54: World-aware C∞ Konya Seljuk turquoise & Baghdad amber sanctuary vault depth wash elevating figure-ground clarity */
              `radial-gradient(ellipse 68% 20% at 50% 40%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "45, 212, 191" : "245, 199, 107"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.04 + 0.5)).toFixed(3)}) 0%, rgba(20, 184, 166, ${(0.020 + 0.006 * Math.cos(tSec * 0.92 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 54: World-aware C∞ Iznik turquoise-cobalt & Herat amber sanctuary vault rim sharpening 3D/2D figure-ground separation */
              `radial-gradient(ellipse 70% 20% at 50% 40%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "45, 212, 191" : "245, 199, 107"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.01 + 0.5)).toFixed(3)}) 0%, rgba(59, 130, 246, ${(0.019 + 0.006 * Math.cos(tSec * 0.88 + 0.3)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 53: World-aware C∞ Damascus Umayyad emerald & Cordoba Mezquita amber sanctuary vault rim sharpening 3D/2D contrast */
              `radial-gradient(ellipse 68% 19% at 50% 40%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "16, 185, 129" : "245, 158, 11"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.01 + 0.5)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.020 + 0.006 * Math.cos(tSec * 0.89 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 58: World-aware C∞ Al-Quds olive-gold & Maragheh indigo-brass sanctuary vault rim elevating 3D/2D contrast */
              `radial-gradient(ellipse 68% 20% at 50% 38%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "129, 140, 248" : "132, 204, 22"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.02 + 0.6)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.020 + 0.006 * Math.cos(tSec * 0.90 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 59: World-aware C∞ Toledo sapphire-brass & Tlemcen turquoise-gold sanctuary vault rim elevating 3D/2D contrast */
              `radial-gradient(ellipse 68% 20% at 50% 37%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "56, 189, 248" : "20, 184, 166"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.03 + 0.7)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.020 + 0.006 * Math.cos(tSec * 0.91 + 0.5)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 60: World-aware C∞ Palermo sapphire-brass & Edirne tulip-turquoise sanctuary vault rim sharpening 3D/2D separation */
              `radial-gradient(ellipse 69% 20% at 50% 39%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "56, 189, 248" : "20, 184, 166"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.03 + 0.5)).toFixed(3)}) 0%, rgba(253, 233, 138, ${(0.020 + 0.006 * Math.cos(tSec * 0.91 + 0.3)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 61: World-aware C∞ Fustat Nile-sapphire & Kashan luster-gold sanctuary vault rim elevating 3D/2D contrast */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "56, 189, 248" : "251, 191, 36"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.03 + 0.5)).toFixed(3)}) 0%, rgba(247, 206, 104, ${(0.020 + 0.006 * Math.cos(tSec * 0.91 + 0.3)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 62: World-aware C∞ Merv Seljuk-turquoise & Marrakech saffron-gold sanctuary vault rim elevating 3D/2D contrast */
              `radial-gradient(ellipse 71% 20% at 50% 35%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "20, 184, 166" : "234, 88, 12"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.02 + 0.6)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.020 + 0.006 * Math.cos(tSec * 0.90 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 60: World-aware C∞ Tabriz cobalt-gold & Merv lapis-amber sanctuary vault rim elevating 3D/2D contrast */
              `radial-gradient(ellipse 68% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "37, 99, 235" : "217, 119, 6"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.04 + 0.8)).toFixed(3)}) 0%, rgba(253, 224, 132, ${(0.020 + 0.006 * Math.cos(tSec * 0.92 + 0.6)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 64: World-aware C∞ Merv Seljuk lapis-gold & Yazd turquoise-amber sanctuary vault rim elevating 3D/2D contrast */
              `radial-gradient(ellipse 70% 20% at 50% 37%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "59, 130, 246" : "20, 184, 166"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.02 + 0.6)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.020 + 0.006 * Math.cos(tSec * 0.90 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 65: World-aware C∞ Khiva turquoise-majolica & Mardin Artuqid honey-gold sanctuary vault rim elevating 3D/2D contrast */
              `radial-gradient(ellipse 71% 20% at 50% 37%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "37, 99, 235" : "20, 184, 166"}, ${(0.040 + 0.012 * Math.sin(tSec * 1.00 + 0.5)).toFixed(3)}) 0%, rgba(247, 206, 104, ${(0.020 + 0.006 * Math.cos(tSec * 0.88 + 0.3)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 66: World-aware C∞ Khiva turquoise-majolica & Seville bronze-amber sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "20, 184, 166" : "245, 158, 11"}, ${(0.044 + 0.013 * Math.sin(tSec * 1.02 + 0.5)).toFixed(3)}) 0%, rgba(253, 224, 132, ${(0.022 + 0.007 * Math.cos(tSec * 0.90 + 0.3)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 67: World-aware C∞ Rayy sapphire-brass & Sivas turquoise-gold sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "56, 189, 248" : "20, 184, 166"}, ${(0.044 + 0.013 * Math.sin(tSec * 1.01 + 0.6)).toFixed(3)}) 0%, rgba(247, 206, 104, ${(0.022 + 0.007 * Math.cos(tSec * 0.89 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 68: World-aware C∞ Kashgar emerald-jade & Lamu coral-amber sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "16, 185, 129" : "217, 119, 6"}, ${(0.044 + 0.013 * Math.sin(tSec * 0.99 + 0.5)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.022 + 0.007 * Math.cos(tSec * 0.87 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 69: World-aware C∞ Samarra alabaster-sapphire & Kilwa sea-emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "56, 189, 248" : "16, 185, 129"}, ${(0.044 + 0.013 * Math.sin(tSec * 1.00 + 0.7)).toFixed(3)}) 0%, rgba(253, 224, 132, ${(0.022 + 0.007 * Math.cos(tSec * 0.88 + 0.5)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 70: World-aware C∞ Qazvin cobalt-gold & Mostar emerald-amber sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "59, 130, 246" : "13, 148, 136"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.01 + 0.6)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.89 + 0.4)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 71: World-aware C∞ Balkh lapis-gold & Meknes emerald-cedar sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "59, 130, 246" : "16, 185, 129"}, ${(0.044 + 0.013 * Math.sin(tSec * 1.00 + 0.55)).toFixed(3)}) 0%, rgba(253, 224, 132, ${(0.022 + 0.007 * Math.cos(tSec * 0.88 + 0.35)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 72: World-aware C∞ Divriği sandstone-amber & Djerba turquoise sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "20, 184, 166" : "217, 119, 6"}, ${(0.044 + 0.013 * Math.sin(tSec * 1.01 + 0.62)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.022 + 0.007 * Math.cos(tSec * 0.89 + 0.42)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 73: World-aware C∞ Ghazni cobalt-gold & Tetouan turquoise-emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "56, 189, 248" : "13, 148, 136"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.01 + 0.62)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.89 + 0.42)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 74: World-aware C∞ Erzurum basalt-turquoise & Prizren filigree-amber sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "20, 184, 166" : "217, 119, 6"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.64)).toFixed(3)}) 0%, rgba(253, 224, 132, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.44)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 75: World-aware C∞ Bidar silver-cobalt & Sheki jewel-emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "148, 163, 184" : "20, 184, 166"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.64)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.44)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 76: World-aware C∞ Diyarbakir basalt-amber & Thatta cobalt-turquoise sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "6, 182, 212" : "245, 199, 107"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.66)).toFixed(3)}) 0%, rgba(226, 232, 240, ${(0.022 + 0.007 * Math.cos(tSec * 0.88 + 0.46)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 77: World-aware C∞ Kayseri tufa-turquoise & Bijapur basalt-emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "45, 212, 191" : "16, 185, 129"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.68)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.48)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 78: World-aware C∞ Turkistan turquoise-gold & Golconda emerald-amber sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "45, 212, 191" : "16, 185, 129"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.70)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.022 + 0.007 * Math.cos(tSec * 0.88 + 0.50)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 79: World-aware C∞ Baku Caspian-sapphire & Mombasa coral-turquoise sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "56, 189, 248" : "13, 148, 136"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.72)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.52)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 81: World-aware C∞ Shakhrisabz lapis-gold & Jeddah coral-turquoise sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "6, 182, 212" : "245, 158, 11"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.76)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.56)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 80: World-aware C∞ Nakhchivan turquoise-brick & Taza bronze-amber sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "20, 184, 166" : "217, 119, 6"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.72)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.52)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 82: World-aware C∞ Plovdiv Balkan-amber & Malacca sea-jade sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "245, 199, 107" : "16, 185, 129"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.02 + 0.76)).toFixed(3)}) 0%, rgba(52, 211, 153, ${(0.023 + 0.007 * Math.cos(tSec * 0.90 + 0.56)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 87: World-aware C∞ Nain stucco-gold & Jaunpur sandstone-emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "15, 118, 110" : "180, 83, 9"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.86)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.66)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 84: World-aware C∞ Al-Ula sandstone-amber & Zanjan Soltaniyeh turquoise-gold sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "8, 145, 178" : "217, 119, 6"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.80)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.60)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 83: World-aware C∞ Ardabil cobalt-turquoise & Ahmadabad sandstone-amber sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "59, 130, 246" : "245, 158, 11"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.00 + 0.74)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.88 + 0.54)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 85: World-aware C∞ Razgrad travertine-amber & Chefchaouen Rif-indigo sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "56, 189, 248" : "245, 199, 107"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.02 + 0.78)).toFixed(3)}) 0%, rgba(56, 189, 248, ${(0.023 + 0.007 * Math.cos(tSec * 0.90 + 0.58)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 86: World-aware C∞ Ganja turquoise-brick & Kutahya cobalt-coral sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "20, 184, 166" : "37, 99, 235"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.01 + 0.84)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.89 + 0.64)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 88: World-aware C∞ Shumen Tombul limestone-amber & Tripoli Al-Mansouri emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "16, 185, 129" : "245, 199, 107"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.02 + 0.80)).toFixed(3)}) 0%, rgba(16, 185, 129, ${(0.023 + 0.007 * Math.cos(tSec * 0.90 + 0.60)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 89: World-aware C∞ Hama ablaq-amber & Xi'an celadon-jade sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "52, 211, 153" : "217, 119, 6"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.01 + 0.88)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.89 + 0.68)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 90: World-aware C∞ Silistra Danube-amber & Mahdia sapphire sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "37, 99, 235" : "245, 199, 107"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.02 + 0.84)).toFixed(3)}) 0%, rgba(20, 184, 166, ${(0.023 + 0.007 * Math.cos(tSec * 0.90 + 0.64)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 91: World-aware C∞ Zavareh stucco-gold & Mandu crimson-sandstone sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "217, 152, 54" : "185, 28, 28"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.01 + 0.92)).toFixed(3)}) 0%, rgba(254, 240, 138, ${(0.023 + 0.007 * Math.cos(tSec * 0.89 + 0.72)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 92: World-aware C∞ Ruse Danube-amber & Taroudant ochre-emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "16, 185, 129" : "245, 158, 11"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.02 + 0.88)).toFixed(3)}) 0%, rgba(45, 212, 191, ${(0.023 + 0.007 * Math.cos(tSec * 0.90 + 0.68)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 93: World-aware C∞ Bulgar limestone-emerald & Gulbarga basalt-gold sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "16, 185, 129" : "217, 119, 6"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.02 + 0.96)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.90 + 0.76)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 94: World-aware C∞ Kyustendil Fatih-amber & Tozeur ochre-emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "16, 185, 129" : "217, 119, 6"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.03 + 0.94)).toFixed(3)}) 0%, rgba(52, 211, 153, ${(0.023 + 0.007 * Math.cos(tSec * 0.91 + 0.74)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 95: World-aware C∞ Constantine limestone-cobalt & Hebron sapphire-gold sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "29, 78, 216" : "15, 118, 110"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.03 + 0.98)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.91 + 0.78)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 96: World-aware C∞ Zaragoza alabaster-gold & Alanya terracotta-amber sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "194, 65, 12" : "13, 148, 136"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.04 + 1.02)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.92 + 0.82)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 97: World-aware C∞ Basra limestone-emerald & Hyderabad Charminar jade-gold sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "15, 118, 110" : "4, 120, 87"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.05 + 1.04)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.93 + 0.84)).toFixed(3)}) 48%, transparent 76%)`,
              /* Pass 98: World-aware C∞ Málaga Alcazaba ivory-gold & Elbasan walnut-emerald sanctuary vault rim elevating 3D/2D contrast (single-active anti-washout selector) */
              `radial-gradient(ellipse 70% 20% at 50% 36%, rgba(${activeBeat.world3d === "starlit_pillars_3d" ? "4, 120, 87" : "159, 18, 57"}, ${(0.045 + 0.013 * Math.sin(tSec * 1.06 + 1.08)).toFixed(3)}) 0%, rgba(245, 199, 107, ${(0.023 + 0.007 * Math.cos(tSec * 0.94 + 0.88)).toFixed(3)}) 48%, transparent 76%)`,
            ];
            const activeHeritageRim = heritageVaultRims[activeBeatIdx % heritageVaultRims.length];
            return [
              `radial-gradient(ellipse 84% 78% at 50% 46%, transparent 62%, rgba(4, 10, 18, ${(0.20 + 0.03 * Math.sin(tSec * 0.85 + 0.4)).toFixed(3)}) 100%)`,
              `radial-gradient(ellipse 78% 72% at 50% 48%, transparent 56%, rgba(5, 8, 16, ${(0.32 + 0.04 * Math.sin(tSec * 0.9)).toFixed(3)}) 100%)`,
              `radial-gradient(ellipse 64% 24% at 50% 18%, rgba(255, 232, 158, ${(0.072 + 0.020 * Math.sin(tSec * 1.15)).toFixed(3)}) 0%, transparent 72%)`,
              `linear-gradient(124deg, transparent 24%, rgba(255, 232, 162, ${(0.046 + 0.016 * Math.sin(tSec * 0.95 + 0.5)).toFixed(3)}) 48%, transparent 72%)`,
              `radial-gradient(ellipse 68% 20% at 50% 66%, rgba(248, 214, 128, ${(0.064 + 0.018 * Math.sin(tSec * 1.25 + 0.9)).toFixed(3)}) 0%, transparent 74%)`,
              activeHeritageRim,
            ].join(", ");
          })(),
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
        hasExternalCitationBadge={Boolean(edl.text3d?.citationBadge)}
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
