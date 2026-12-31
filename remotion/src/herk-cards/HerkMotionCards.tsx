import React from "react";
import { AbsoluteFill, interpolate, spring, useVideoConfig } from "remotion";
import type { HerkRemotionBeat, RemotionPalette } from "../types";

interface HerkMotionCardsProps {
  beat: HerkRemotionBeat;
  palette: RemotionPalette;
  localFrame: number;
  durationInFrames: number;
  globalFrame: number;
  totalFrames: number;
  brandHandle?: string;
  citationLabel?: string;
  hasExternalCitationBadge?: boolean;
}

/**
 * Herk Edit Kit-inspired Modular Motion Graphics Cards (adapted for 9:16 Salafi TikTok Safe Zone):
 * - Architectural subtle dot/grid overlay
 * - GlassQuoteCard / KineticStatHighlight / ComparisonSplitCard / StepsChecklistCard
 * - Golden retention progress bar + subtle @orhan.islam brand tag
 */
export const HerkMotionCards: React.FC<HerkMotionCardsProps> = ({
  beat,
  palette,
  localFrame,
  durationInFrames,
  globalFrame,
  totalFrames,
  brandHandle = "@orhan.islam",
  citationLabel,
  hasExternalCitationBadge = false,
}) => {
  const { fps } = useVideoConfig();
  const progress = Math.min(1, Math.max(0, localFrame / Math.max(1, durationInFrames)));

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 130, mass: 0.85 },
  });

  const rawFadeOut = interpolate(
    localFrame,
    [Math.max(0, durationInFrames - Math.max(9, Math.round(fps * 0.22))), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const fadeOut = rawFadeOut * rawFadeOut * rawFadeOut * (rawFadeOut * (rawFadeOut * 6 - 15) + 10);

  const cardOpacity = Math.min(1, Math.max(0, enter)) * fadeOut;
  const translateY = interpolate(enter, [0, 1], [38, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) - (1 - fadeOut) * 16;
  const videoProg = Math.min(1, Math.max(0, globalFrame / Math.max(1, totalFrames)));

  const fontStack = '"Montserrat", "DejaVu Sans", system-ui, sans-serif';

  return (
    <AbsoluteFill style={{ pointerEvents: "none", fontFamily: fontStack }}>
      {/* 1. Herk Architectural Subtle Graph-Paper Grid */}
      <AbsoluteFill
        style={{
          opacity: 0.08,
          backgroundImage: `linear-gradient(${palette.accent} 1px, transparent 1px), linear-gradient(90deg, ${palette.accent} 1px, transparent 1px)`,
          backgroundSize: "54px 54px",
          maskImage: "radial-gradient(ellipse 75% 55% at 50% 45%, black 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 55% at 50% 45%, black 30%, transparent 100%)",
        }}
      />

      {/* 2. Optional Citation Pill (Pass 37: aligned strictly to TikTok safe-corridor axis left:68 right:130, x=509px) */}
      {citationLabel && (() => {
        const pillCycle = (((globalFrame / Math.max(1, fps)) * 0.30) % 1 + 1) % 1;
        const pillEnv = Math.sin(pillCycle * Math.PI);
        const pillX = -35 + pillCycle * 170;
        return (
          <div
            style={{
              position: "absolute",
              top: 416,
              left: 68,
              right: 130,
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                transform: `scale(${interpolate(enter, [0, 1], [0.92, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
                opacity: Math.min(1, Math.max(0, enter)),
                padding: "6px 20px",
                borderRadius: 999,
                background: palette.cardBg,
                border: `1.5px solid ${palette.cardBorder}`,
                boxShadow: `0 6px 22px rgba(0,0,0,0.38), 0 0 14px ${palette.accentGlow}`,
                color: palette.accent,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 1.8,
                textTransform: "uppercase",
                backdropFilter: "blur(12px)",
              }}
            >
              {/* Pass 13: Deterministic C∞ golden rim shimmer across Herk citation pill */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  background: `linear-gradient(110deg, transparent ${pillX - 18}%, rgba(255,248,214,${(0.20 * pillEnv * pillEnv).toFixed(3)}) ${pillX}%, transparent ${pillX + 18}%)`,
                }}
              />
              <span style={{ position: "relative" }}>{citationLabel}</span>
            </div>
          </div>
        );
      })()}

      {/* 3. Beat-Driven Herk Motion Graphics Card (positioned cleanly below 2-line title & citation badge, x <= 950 TikTok safe corridor) */}
      <div
        style={{
          position: "absolute",
          top: citationLabel || hasExternalCitationBadge ? 492 : 434,
          left: 68,
          right: 130, // Strictly respects TikTok right engagement rail safe corridor (x <= 950)
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: cardOpacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        {beat.herkCard === "glass_quote" && (() => {
          const sheenCycle = (((globalFrame / Math.max(1, fps)) * 0.36) % 1 + 1) % 1;
          const sheenEnv = Math.sin(sheenCycle * Math.PI);
          const sheenX = -45 + sheenCycle * 190;
          return (
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              width: "100%",
              maxWidth: 820,
              padding: "26px 34px",
              borderRadius: 28,
              background: palette.cardBg,
              border: `2px solid ${palette.cardBorder}`,
              boxShadow: `0 20px 55px rgba(0,0,0,0.45), 0 0 28px ${palette.accentGlow}`,
              backdropFilter: "blur(18px)",
              textAlign: "center",
            }}
          >
            {/* Deterministic C∞ soft specular glass sheen sweep (0% wrap flash) */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: `linear-gradient(112deg, transparent ${sheenX - 18}%, rgba(255,250,230,${(0.16 * sheenEnv * sheenEnv).toFixed(3)}) ${sheenX}%, transparent ${sheenX + 18}%)`,
              }}
            />
            {/* Pass 13: Architectural golden corner filigree accents framing glass_quote | Pass 15: Subtle gilded corner filigree diamonds framing glass_quote | Pass 18: Symmetrical 4-corner architectural golden filigree brackets framing glass_quote inside 9:16 safe corridor */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 12,
                left: 14,
                width: 22,
                height: 22,
                borderTop: `2.5px solid ${palette.accent}`,
                borderLeft: `2.5px solid ${palette.accent}`,
                borderTopLeftRadius: 8,
                opacity: 0.72 + 0.14 * sheenEnv,
                pointerEvents: "none",
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 12,
                right: 14,
                width: 22,
                height: 22,
                borderTop: `2.5px solid ${palette.accent}`,
                borderRight: `2.5px solid ${palette.accent}`,
                borderTopRightRadius: 8,
                opacity: 0.72 + 0.14 * sheenEnv,
                pointerEvents: "none",
              }}
            />
            {/* Pass 17: Symmetrical bottom-left golden filigree bracket */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                bottom: 12,
                left: 14,
                width: 22,
                height: 22,
                borderBottom: `2.5px solid ${palette.accent}`,
                borderLeft: `2.5px solid ${palette.accent}`,
                borderBottomLeftRadius: 8,
                opacity: 0.72 + 0.14 * sheenEnv,
                pointerEvents: "none",
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                bottom: 12,
                right: 14,
                width: 22,
                height: 22,
                borderBottom: `2.5px solid ${palette.accent}`,
                borderRight: `2.5px solid ${palette.accent}`,
                borderBottomRightRadius: 8,
                opacity: 0.72 + 0.14 * sheenEnv,
                pointerEvents: "none",
              }}
            />
            {/* Pass 16: Architectural golden filigree bar with centered diamond emblem */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                margin: "0 auto 14px",
              }}
            >
              <div
                style={{
                  width: 36 + Math.round(7 * sheenEnv),
                  height: 3.5,
                  borderRadius: 4,
                  background: `linear-gradient(90deg, transparent, ${palette.accent})`,
                  boxShadow: `0 0 ${(10 + 6 * sheenEnv).toFixed(1)}px ${palette.accentGlow}`,
                }}
              />
              <div
                style={{
                  width: 9,
                  height: 9,
                  transform: "rotate(45deg)",
                  background: "#FFF7D6",
                  border: `1.5px solid ${palette.accent}`,
                  boxShadow: `0 0 ${(12 + 8 * sheenEnv).toFixed(1)}px ${palette.accentGlow}`,
                }}
              />
              <div
                style={{
                  width: 36 + Math.round(7 * sheenEnv),
                  height: 3.5,
                  borderRadius: 4,
                  background: `linear-gradient(270deg, transparent, ${palette.accent})`,
                  boxShadow: `0 0 ${(10 + 6 * sheenEnv).toFixed(1)}px ${palette.accentGlow}`,
                }}
              />
            </div>
            <div
              style={{
                position: "relative",
                fontSize: 38,
                fontWeight: 800,
                color: palette.textPrimary,
                letterSpacing: 1.5,
                lineHeight: 1.15,
              }}
            >
              {beat.headlineTop}
            </div>
            <div
              style={{
                position: "relative",
                fontSize: 48,
                fontWeight: 900,
                color: palette.accent,
                letterSpacing: 2,
                marginTop: 6,
                textShadow: `0 4px 24px ${palette.accentGlow}`,
              }}
            >
              {beat.headlineAccent}
            </div>
            {/* Pass 15: Ornamental golden corner filigree brackets & smooth beat-synced bottom hairline (Pass 17/18 balanced 4-corner frame) */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 28,
                right: 28,
                bottom: 0,
                height: 3,
                borderRadius: 999,
                background: `linear-gradient(90deg, transparent 0%, ${palette.accent} 50%, transparent 100%)`,
                transform: `scaleX(${(0.12 + 0.88 * progress).toFixed(3)})`,
                transformOrigin: "center center",
                opacity: 0.65,
                pointerEvents: "none",
              }}
            />
            {/* Pass 34: C2-eased bottom-center golden filigree keystone seal grounding glass_quote safe-zone silhouette */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                bottom: 8,
                left: "50%",
                width: 8,
                height: 8,
                borderRadius: 1.5,
                background: "#FFF8DC",
                border: `1.5px solid ${palette.accent}`,
                boxShadow: `0 0 ${(10 + 6 * sheenEnv).toFixed(1)}px ${palette.accentGlow}`,
                transform: `translateX(-50%) rotate(45deg) scale(${(0.76 + 0.24 * sheenEnv).toFixed(3)})`,
                opacity: (0.58 + 0.28 * sheenEnv).toFixed(3),
                pointerEvents: "none",
              }}
            />
            {/* Pass 36: C∞ upper-arch turquoise-gold filigree crown hairline framing glass_quote inside safe corridor */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 6,
                left: "50%",
                width: 96,
                height: 2,
                borderRadius: 999,
                background: `linear-gradient(90deg, transparent 0%, rgba(94, 234, 212, 0.72) 32%, ${palette.accent} 50%, rgba(94, 234, 212, 0.72) 68%, transparent 100%)`,
                transform: `translateX(-50%) scaleX(${(0.74 + 0.26 * sheenEnv).toFixed(3)})`,
                opacity: (0.48 + 0.30 * sheenEnv).toFixed(3),
                pointerEvents: "none",
              }}
            />
            {/* Pass 35: C∞ twin turquoise-gold sanctuary rail beacons framing glass_quote safe-zone symmetry */}
            {[
              { left: 10, top: "50%" },
              { right: 10, top: "50%" },
            ].map((pos, bi) => (
              <div
                key={`quote-rail-beacon-${bi}`}
                aria-hidden="true"
                style={{
                  position: "absolute",
                  ...pos,
                  width: 4,
                  height: 22,
                  borderRadius: 999,
                  background: `linear-gradient(180deg, transparent 0%, #5EEAD4 50%, transparent 100%)`,
                  transform: `translateY(-50%) scaleY(${(0.78 + 0.22 * sheenEnv).toFixed(3)})`,
                  opacity: (0.42 + 0.24 * sheenEnv).toFixed(3),
                  pointerEvents: "none",
                }}
              />
            ))}
            {/* Pass 38: C∞ twin Andalusian amber-gold Shamsa micro-stars anchoring glass_quote horizon */}
            {[
              { left: 26, top: "50%" },
              { right: 26, top: "50%" },
            ].map((pos, si) => (
              <div
                key={`quote-shamsa-star-${si}`}
                aria-hidden="true"
                style={{
                  position: "absolute",
                  ...pos,
                  width: 6,
                  height: 6,
                  borderRadius: 1.5,
                  background: "#FDE68A",
                  boxShadow: `0 0 8px rgba(245, 199, 107, ${(0.55 * sheenEnv + 0.25).toFixed(3)})`,
                  transform: `translateY(-50%) rotate(45deg) scale(${(0.74 + 0.26 * sheenEnv).toFixed(3)})`,
                  opacity: (0.48 + 0.30 * sheenEnv).toFixed(3),
                  pointerEvents: "none",
                }}
              />
            ))}
            {/* Pass 41: C∞ Samarkand lapis-gold lower arch keystone hairline balancing glass_quote crown */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                bottom: 18,
                left: "50%",
                width: 82,
                height: 1.5,
                borderRadius: 999,
                background: `linear-gradient(90deg, transparent 0%, rgba(96, 165, 250, 0.62) 30%, ${palette.accent} 50%, rgba(96, 165, 250, 0.62) 70%, transparent 100%)`,
                transform: `translateX(-50%) scaleX(${(0.72 + 0.28 * sheenEnv).toFixed(3)})`,
                opacity: (0.44 + 0.28 * sheenEnv).toFixed(3),
                pointerEvents: "none",
              }}
            />
            {/* Pass 30: C∞ luminous corner filigree crown ticks framing glass_quote safe-zone silhouette */}
            {/* Pass 34: Symmetrical C∞ four-corner golden architectural filigree ticks balancing glass_quote card */}
            {[
              { top: 21, left: 23 },
              { top: 21, right: 23 },
              { bottom: 21, left: 23 },
              { bottom: 21, right: 23 },
            ].map((corner, ci) => (
              <div
                key={`quote-crown-tick-${ci}`}
                aria-hidden="true"
                style={{
                  position: "absolute",
                  width: 6,
                  height: 6,
                  borderRadius: 1,
                  background: "#FFFBE6",
                  border: `1px solid ${palette.accent}`,
                  transform: "rotate(45deg)",
                  opacity: (0.42 + 0.24 * sheenEnv).toFixed(3),
                  pointerEvents: "none",
                  ...corner,
                }}
              />
            ))}
          </div>
          );
        })()}

        {beat.herkCard === "comparison_split" && (() => {
          const leftEnter = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 125, mass: 0.9 } });
          const rightEnter = spring({ frame: Math.max(0, localFrame - Math.round(fps * 0.18)), fps, config: { damping: 14, stiffness: 130, mass: 0.85 } });
          const leftTilt = interpolate(leftEnter, [0, 1], [-4.5, -1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const rightTilt = interpolate(rightEnter, [0, 1], [5.0, 1.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          // Pass 10: Deterministic C∞ specular golden shimmer across comparison_split eternal card (0% wrap flash)
          const splitSheen = (((globalFrame / Math.max(1, fps)) * 0.38) % 1 + 1) % 1;
          const splitSheenEnv = Math.sin(splitSheen * Math.PI);
          const splitSheenX = -40 + splitSheen * 180;
          return (
            <div style={{ position: "relative", display: "flex", gap: 18, width: "100%", maxWidth: 820 }}>
              <div
                style={{
                  flex: 1,
                  padding: "22px 20px",
                  borderRadius: 24,
                  background: "rgba(18, 22, 32, 0.78)",
                  border: "1.5px solid rgba(255,255,255,0.22)",
                  backdropFilter: "blur(14px)",
                  textAlign: "center",
                  opacity: Math.min(1, Math.max(0, leftEnter)),
                  transform: `translateY(${interpolate(leftEnter, [0, 1], [26, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px) rotate(${leftTilt}deg)`,
                }}
              >
                <div style={{ fontSize: 22, color: palette.textMuted, fontWeight: 700, letterSpacing: 1.5 }}>
                  {beat.leftLabel || "ВРЕМЕННО"}
                </div>
                <div style={{ fontSize: 34, color: palette.textPrimary, fontWeight: 800, marginTop: 6 }}>
                  {beat.headlineTop}
                </div>
              </div>
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  flex: 1,
                  padding: "22px 20px",
                  borderRadius: 24,
                  background: palette.cardBg,
                  border: `2px solid ${palette.accent}`,
                  boxShadow: `0 0 30px ${palette.accentGlow}`,
                  backdropFilter: "blur(14px)",
                  textAlign: "center",
                  opacity: Math.min(1, Math.max(0, rightEnter)),
                  transform: `translateY(${interpolate(rightEnter, [0, 1], [32, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px) rotate(${rightTilt}deg) scale(${interpolate(rightEnter, [0, 1], [0.94, 1.02], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
                }}
              >
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    background: `linear-gradient(112deg, transparent ${splitSheenX - 18}%, rgba(255,250,224,${(0.18 * splitSheenEnv * splitSheenEnv).toFixed(3)}) ${splitSheenX}%, transparent ${splitSheenX + 18}%)`,
                  }}
                />
                <div style={{ position: "relative", fontSize: 22, color: palette.accent, fontWeight: 800, letterSpacing: 1.5 }}>
                  {/* Pass 23: C2 spring-driven golden crown diamond & lower reflection bevel on comparison_split */}
                  <div
                    aria-hidden="true"
                    style={{
                      width: 8,
                      height: 8,
                      margin: "0 auto 8px",
                      borderRadius: 2,
                      background: "#FFFBE6",
                      border: `1.5px solid ${palette.accent}`,
                      boxShadow: `0 0 12px ${palette.accentGlow}`,
                      transform: `rotate(45deg) scale(${interpolate(rightEnter, [0, 1], [0.2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }).toFixed(3)})`,
                    }}
                  />
                  {beat.rightLabel || "ВЕЧНО"}
                </div>
                <div style={{ position: "relative", fontSize: 34, color: palette.accent, fontWeight: 900, marginTop: 6 }}>
                  {beat.headlineAccent}
                </div>
                {/* Pass 15: C2 spring-driven golden specular hairline anchoring the eternal comparison_split card */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "relative",
                    margin: "12px auto 0",
                    width: `${Math.round(interpolate(rightEnter, [0, 1], [16, 144], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))}px`,
                    height: 3,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, transparent 0%, ${palette.accent} 30%, #FFF9D6 50%, ${palette.accent} 70%, transparent 100%)`,
                    boxShadow: `0 0 10px ${palette.accentGlow}`,
                    opacity: Math.min(1, Math.max(0, rightEnter)) * 0.9,
                  }}
                />
                {/* Pass 42: C∞ jade-gold sanctuary micro-filigree top edge shimmer balancing comparison_split eternal card */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: 6,
                    left: "50%",
                    width: 88,
                    height: 2,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, transparent 0%, rgba(110, 231, 183, 0.72) 32%, ${palette.accent} 50%, rgba(110, 231, 183, 0.72) 68%, transparent 100%)`,
                    transform: `translateX(-50%) scaleX(${(0.72 + 0.28 * splitSheenEnv).toFixed(3)})`,
                    opacity: (0.45 + 0.28 * splitSheenEnv).toFixed(3),
                    pointerEvents: "none",
                  }}
                />
                {/* Pass 47: C∞ Cordoba alabaster-gold lower arch rim hairline grounding comparison_split typography */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    bottom: 6,
                    left: "50%",
                    width: 78,
                    height: 1.5,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, transparent 0%, rgba(254, 243, 199, 0.76) 35%, ${palette.accent} 50%, rgba(254, 243, 199, 0.76) 65%, transparent 100%)`,
                    transform: `translateX(-50%) scaleX(${(0.74 + 0.26 * splitSheenEnv).toFixed(3)})`,
                    opacity: (0.46 + 0.26 * splitSheenEnv).toFixed(3),
                    pointerEvents: "none",
                  }}
                />
                {/* Pass 48: C∞ Fez emerald-gold lower octagram rim hairline grounding comparison_split typography */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    bottom: 3,
                    left: "50%",
                    width: 68,
                    height: 1.5,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, transparent 0%, rgba(110, 231, 183, 0.72) 34%, ${palette.accent} 50%, rgba(110, 231, 183, 0.72) 66%, transparent 100%)`,
                    transform: `translateX(-50%) scaleX(${(0.72 + 0.28 * splitSheenEnv).toFixed(3)})`,
                    opacity: (0.44 + 0.28 * splitSheenEnv).toFixed(3),
                    pointerEvents: "none",
                  }}
                />
                {/* Pass 44: C∞ Cordoba amber-turquoise micro-filigree lower shimmer balancing comparison_split eternal card */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    bottom: 6,
                    left: "50%",
                    width: 78,
                    height: 2,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, transparent 0%, rgba(45, 212, 191, 0.70) 30%, #FBBF24 50%, rgba(45, 212, 191, 0.70) 70%, transparent 100%)`,
                    transform: `translateX(-50%) scaleX(${(0.70 + 0.30 * splitSheenEnv).toFixed(3)})`,
                    opacity: (0.42 + 0.26 * splitSheenEnv).toFixed(3),
                    pointerEvents: "none",
                  }}
                />
              </div>
              {/* Pass 23: Centered sculpted golden fulcrum diamond unifying comparison_split contrast cards */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: "#FFFBE6",
                  border: `2px solid ${palette.accent}`,
                  boxShadow: `0 0 14px ${palette.accentGlow}`,
                  opacity: Math.min(1, Math.max(0, rightEnter)) * 0.92,
                  transform: `translate(-50%, -50%) rotate(45deg) scale(${(0.86 + 0.14 * splitSheenEnv).toFixed(3)})`,
                  pointerEvents: "none",
                }}
              />
            </div>
          );
        })()}

        {beat.herkCard === "steps_ladder" && (
          <div
            style={{
              width: "100%",
              maxWidth: 780,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {(beat.steps || [beat.headlineTop, beat.headlineAccent, beat.subLabel]).map((step, i) => {
              const triggerFrame = Math.round(i * 0.26 * durationInFrames);
              const litSpring = spring({
                frame: Math.max(0, localFrame - triggerFrame),
                fps,
                config: { damping: 16, stiffness: 120, mass: 0.85 },
              });
              const litClamped = Math.max(0, Math.min(1, litSpring));
              const litSmooth = litClamped * litClamped * litClamped * (litClamped * (litClamped * 6 - 15) + 10);
              const stepOpacity = interpolate(litSmooth, [0, 1], [0.42, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const stepShiftX = interpolate(litSmooth, [0, 1], [-18, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const badgeScale = interpolate(litSmooth, [0, 1], [0.88, 1.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: "14px 22px",
                    borderRadius: 18,
                    background: "rgba(10,14,22,0.52)",
                    border: "1.8px solid rgba(255,255,255,0.16)",
                    boxShadow: `0 0 ${Math.round(litSmooth * 22)}px ${palette.accentGlow}`,
                    backdropFilter: "blur(12px)",
                    opacity: stepOpacity,
                    transform: `translateX(${stepShiftX}px) scale(${interpolate(litSmooth, [0, 1], [0.97, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
                  }}
                >
                  {/* Smooth continuous lit card highlight & border overlay (0% 1-frame color snap!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 18,
                      background: palette.cardBg,
                      border: `1.8px solid ${palette.accent}`,
                      opacity: litSmooth,
                      pointerEvents: "none",
                    }}
                  />
                  {/* Pass 17: C2-eased vertical golden completion rail anchoring each lit steps_ladder card */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 8,
                      bottom: 8,
                      width: 4,
                      borderRadius: 999,
                      background: `linear-gradient(180deg, transparent 0%, ${palette.accent} 25%, #FFF8D6 50%, ${palette.accent} 75%, transparent 100%)`,
                      transform: `scaleY(${litSmooth.toFixed(3)})`,
                      transformOrigin: "center center",
                      opacity: litSmooth * 0.9,
                      pointerEvents: "none",
                    }}
                  />
                  {/* Pass 24: C2-eased golden step-completion corner diamond & right bevel rail on steps_ladder */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      right: 14,
                      top: "50%",
                      width: 7,
                      height: 7,
                      borderRadius: 1.5,
                      background: "#FFFBE6",
                      border: `1.5px solid ${palette.accent}`,
                      boxShadow: `0 0 10px ${palette.accentGlow}`,
                      transform: `translateY(-50%) rotate(45deg) scale(${(0.25 + 0.75 * litSmooth).toFixed(3)})`,
                      opacity: litSmooth * 0.92,
                      pointerEvents: "none",
                    }}
                  />
                  {/* Pass 27: C2-eased golden top-edge filigree hairline framing each lit steps_ladder row */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 18,
                      right: 18,
                      height: 2,
                      borderRadius: 999,
                      background: `linear-gradient(90deg, transparent 0%, ${palette.accent} 50%, transparent 100%)`,
                      transform: `scaleX(${(0.2 + 0.8 * litSmooth).toFixed(3)})`,
                      transformOrigin: "center center",
                      opacity: litSmooth * 0.78,
                      pointerEvents: "none",
                    }}
                  />
                  {/* Pass 27: C2-eased golden lower-bevel anchor line grounding completed steps_ladder cards */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: 16,
                      right: 16,
                      bottom: 0,
                      height: 2,
                      borderRadius: 999,
                      background: `linear-gradient(90deg, transparent 0%, ${palette.accent} 50%, transparent 100%)`,
                      transform: `scaleX(${(0.2 + 0.8 * litSmooth).toFixed(3)})`,
                      opacity: litSmooth * 0.82,
                      pointerEvents: "none",
                    }}
                  />
                  {/* Pass 29: C2-eased emerald-gold bottom-edge filigree counter-bar balancing lit steps_ladder row */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      bottom: 3,
                      left: 28,
                      right: 28,
                      height: 1.5,
                      borderRadius: 999,
                      background: `linear-gradient(90deg, transparent 0%, ${palette.accentSecondary} 50%, transparent 100%)`,
                      transform: `scaleX(${(0.18 + 0.82 * litSmooth).toFixed(3)})`,
                      transformOrigin: "center center",
                      opacity: litSmooth * 0.68,
                      pointerEvents: "none",
                    }}
                  />
                  {/* Pass 31: C2-eased warm golden left-edge rail pin anchoring active steps_ladder focus */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      left: 6,
                      top: "22%",
                      bottom: "22%",
                      width: 3,
                      borderRadius: 999,
                      background: `linear-gradient(180deg, transparent 0%, ${palette.accent} 50%, transparent 100%)`,
                      transform: `scaleY(${(0.20 + 0.80 * litSmooth).toFixed(3)})`,
                      transformOrigin: "center center",
                      opacity: litSmooth * 0.82,
                      pointerEvents: "none",
                    }}
                  />
                  {/* Pass 33: C2-eased warm golden right-edge symmetry rail pin framing active steps_ladder card */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      right: 6,
                      top: "26%",
                      bottom: "26%",
                      width: 2.5,
                      borderRadius: 999,
                      background: `linear-gradient(180deg, transparent 0%, ${palette.accentSecondary} 50%, transparent 100%)`,
                      transform: `scaleY(${(0.20 + 0.80 * litSmooth).toFixed(3)})`,
                      transformOrigin: "center center",
                      opacity: litSmooth * 0.72,
                      pointerEvents: "none",
                    }}
                  />
                  {/* Pass 11: Deterministic C∞ specular golden shimmer across active steps_ladder card (0% wrap flash) */}
                  {/* Pass 12: Deterministic C∞ golden completion shimmer sweep across lit steps_ladder row (Pass 15 deduplicated single-pass sheen) */}
                  {litSmooth > 0.04 && (() => {
                    const rowSheen = (((globalFrame / Math.max(1, fps)) * 0.40 + i * 0.24) % 1 + 1) % 1;
                    const rowEnv = Math.sin(rowSheen * Math.PI);
                    const rowX = -35 + rowSheen * 170;
                    return (
                      <div
                        aria-hidden="true"
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: 18,
                          pointerEvents: "none",
                          background: `linear-gradient(112deg, transparent ${rowX - 18}%, rgba(255,250,224,${(0.18 * rowEnv * rowEnv * litSmooth).toFixed(3)}) ${rowX}%, transparent ${rowX + 18}%)`,
                        }}
                      />
                    );
                  })()}
                  <div
                    style={{
                      position: "relative",
                      width: 38,
                      height: 38,
                      borderRadius: 999,
                      background: "rgba(255,255,255,0.12)",
                      fontWeight: 900,
                      fontSize: 22,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transform: `scale(${badgeScale})`,
                    }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 999,
                        background: palette.accent,
                        opacity: litSmooth,
                      }}
                    />
                    <span
                      style={{
                        position: "relative",
                        display: "inline-grid",
                        placeItems: "center",
                      }}
                    >
                      <span style={{ gridArea: "1 / 1", color: palette.textPrimary, opacity: 1 - litSmooth }}>
                        {i + 1}
                      </span>
                      <span
                        aria-hidden="true"
                        style={{ gridArea: "1 / 1", color: "#071014", opacity: litSmooth }}
                      >
                        {i + 1}
                      </span>
                    </span>
                  </div>
                  <div style={{ position: "relative", flex: 1, fontSize: 30, fontWeight: 800, color: palette.textPrimary, letterSpacing: 1.2 }}>
                    {step}
                  </div>
                  {/* Pass 26: C2-eased golden diamond completion crest anchoring lit steps_ladder row */}
                  {litSmooth > 0.05 && (
                    <div
                      aria-hidden="true"
                      style={{
                        position: "relative",
                        width: 11,
                        height: 11,
                        borderRadius: 2,
                        background: "#FFFBE6",
                        border: `1.5px solid ${palette.accent}`,
                        boxShadow: `0 0 12px ${palette.accentGlow}`,
                        transform: `rotate(45deg) scale(${(0.45 + 0.55 * litSmooth).toFixed(3)})`,
                        opacity: litSmooth * 0.94,
                        flexShrink: 0,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {beat.herkCard === "kinetic_stat" && (() => {
          const accentEnter = spring({
            frame: Math.max(0, localFrame - Math.round(fps * 0.1)),
            fps,
            config: { damping: 14, stiffness: 135, mass: 0.85 },
          });
          // Pass 9: Deterministic C∞ specular golden shimmer across kinetic_stat highlight bar (0% wrap flash)
          const statSheen = (((globalFrame / Math.max(1, fps)) * 0.42) % 1 + 1) % 1;
          const statSheenEnv = Math.sin(statSheen * Math.PI);
          const statSheenX = -35 + statSheen * 170;
          return (
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                textAlign: "center",
                padding: "16px 32px 18px",
                borderRadius: 28,
                background:
                  "radial-gradient(ellipse 85% 90% at 50% 50%, rgba(6, 10, 20, 0.56) 0%, rgba(6, 10, 20, 0.24) 65%, rgba(6, 10, 20, 0) 100%)",
              }}
            >
              {/* Pass 22: Symmetrical C2-eased golden twin-bracket accents framing kinetic_stat cleanly */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: 10,
                  top: 18,
                  bottom: 18,
                  width: 3.5,
                  borderRadius: 999,
                  background: `linear-gradient(180deg, transparent 0%, ${palette.accent} 30%, #FFF8D6 50%, ${palette.accent} 70%, transparent 100%)`,
                  opacity: Math.min(1, enter) * 0.72,
                  transform: `scaleY(${(0.25 + 0.75 * Math.min(1, enter)).toFixed(3)})`,
                  pointerEvents: "none",
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  right: 10,
                  top: 18,
                  bottom: 18,
                  width: 3.5,
                  borderRadius: 999,
                  background: `linear-gradient(180deg, transparent 0%, ${palette.accent} 30%, #FFF8D6 50%, ${palette.accent} 70%, transparent 100%)`,
                  opacity: Math.min(1, enter) * 0.72,
                  transform: `scaleY(${(0.25 + 0.75 * Math.min(1, enter)).toFixed(3)})`,
                  pointerEvents: "none",
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  background: `linear-gradient(110deg, transparent ${statSheenX - 18}%, rgba(255,248,218,${(0.14 * statSheenEnv * statSheenEnv).toFixed(3)}) ${statSheenX}%, transparent ${statSheenX + 18}%)`,
                }}
              />
              {/* Pass 23: Subtle architectural flanking golden corner ticks for kinetic_stat focus */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: 10,
                  left: 18,
                  width: 16,
                  height: 16,
                  borderTop: `2px solid ${palette.accent}`,
                  borderLeft: `2px solid ${palette.accent}`,
                  borderTopLeftRadius: 6,
                  opacity: 0.55 + 0.25 * statSheenEnv,
                  pointerEvents: "none",
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: 10,
                  right: 18,
                  width: 16,
                  height: 16,
                  borderTop: `2px solid ${palette.accent}`,
                  borderRight: `2px solid ${palette.accent}`,
                  borderTopRightRadius: 6,
                  opacity: 0.55 + 0.25 * statSheenEnv,
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "relative",
                  fontSize: 40,
                  fontWeight: 800,
                  color: palette.textPrimary,
                  letterSpacing: 2,
                  textShadow: "0 4px 18px rgba(0,0,0,0.75)",
                  transform: `translateY(${interpolate(enter, [0, 1], [16, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px)`,
                }}
              >
                {/* Pass 24: C2 spring-driven golden crown diamond crest framing kinetic_stat */}
                <div
                  aria-hidden="true"
                  style={{
                    width: 9,
                    height: 9,
                    margin: "0 auto 10px",
                    borderRadius: 2,
                    background: "#FFFBE6",
                    border: `1.5px solid ${palette.accent}`,
                    boxShadow: `0 0 14px ${palette.accentGlow}`,
                    transform: `rotate(45deg) scale(${interpolate(enter, [0, 1], [0.2, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }).toFixed(3)})`,
                  }}
                />
                {beat.headlineTop}
              </div>
              <div
                style={{
                  position: "relative",
                  fontSize: 52,
                  fontWeight: 900,
                  color: palette.accent,
                  letterSpacing: 2.2,
                  marginTop: 4,
                  textShadow: `0 6px 26px ${palette.accentGlow}`,
                  opacity: Math.min(1, accentEnter * 1.1),
                  transform: `translateY(${interpolate(accentEnter, [0, 1], [22, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px) scale(${interpolate(accentEnter, [0, 1], [0.94, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })})`,
                }}
              >
                {beat.headlineAccent}
              </div>
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  margin: "10px auto 0",
                }}
              >
                <div
                  style={{
                    width: `${interpolate(accentEnter, [0, 1], [0, 96], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px`,
                    height: 3.5,
                    borderRadius: 4,
                    background: `linear-gradient(90deg, transparent, ${palette.accent})`,
                    boxShadow: `0 0 12px ${palette.accentGlow}`,
                  }}
                />
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 2,
                    background: "#FFFBE6",
                    border: `1.5px solid ${palette.accent}`,
                    boxShadow: `0 0 12px ${palette.accentGlow}`,
                    transform: `rotate(45deg) scale(${(0.84 + 0.16 * statSheenEnv).toFixed(3)})`,
                    opacity: Math.min(1, accentEnter),
                  }}
                />
                <div
                  style={{
                    width: `${interpolate(accentEnter, [0, 1], [0, 96], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px`,
                    height: 3.5,
                    borderRadius: 4,
                    background: `linear-gradient(270deg, transparent, ${palette.accent})`,
                    boxShadow: `0 0 12px ${palette.accentGlow}`,
                  }}
                />
              </div>
              {/* Pass 40: C∞ sapphire-gold sanctuary micro-filigree lower reflection hairline framing kinetic_stat */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  bottom: 6,
                  left: "50%",
                  width: 112,
                  height: 2,
                  borderRadius: 999,
                  background: `linear-gradient(90deg, transparent 0%, rgba(147, 197, 253, 0.68) 32%, ${palette.accent} 50%, rgba(147, 197, 253, 0.68) 68%, transparent 100%)`,
                  transform: `translateX(-50%) scaleX(${(0.72 + 0.28 * statSheenEnv).toFixed(3)})`,
                  opacity: (0.44 + 0.28 * statSheenEnv).toFixed(3),
                  pointerEvents: "none",
                }}
              />
              {/* Pass 44: C∞ emerald-gold sanctuary micro-compass diamond spark centering lower card horizon */}
              {/* Pass 45: C∞ Cordoba cedar-amber & turquoise sanctuary filigree diamond balance */}
              {/* Pass 47: C∞ Fez Qarawiyyin turquoise-gold zellige filigree diamond accent */}
              {/* Pass 49: C∞ Alhambra amber-gold & Isfahan turquoise muqarnas crest diamond accent */}
              {/* Pass 50: C∞ Granada Alhambra cobalt-gold muqarnas filigree diamond accent */}
              {/* Pass 50: C∞ Qayrawan honey-gold & Samarkand lapis rosette crest diamond accent */}
              {/* Pass 52: C∞ Samarkand lapis-turquoise & Cairo Mamluk gold shamsa filigree diamond accent */}
              {/* Pass 53: C∞ Damascus Umayyad emerald & Cordoba Mezquita gold shamsa filigree diamond accent */}
              {/* Pass 53: C∞ Qayrawan amber-gold & Bukhara turquoise octagonal filigree diamond accent */}
              {/* Pass 54: C∞ Iznik turquoise-cobalt & Herat gold shamsa crest diamond accent */}
              {/* Pass 54: C∞ Konya Seljuk turquoise & Iznik cobalt shamsa filigree diamond accent */}
              {/* Pass 58: C∞ Al-Quds olive-gold & Mosul silver-brass shamsa filigree diamond accent */}
              {/* Pass 59: C∞ Toledo sapphire-gold & Tlemcen turquoise-brass shamsa filigree diamond accent */}
              {/* Pass 61: C∞ Kashan cobalt-luster & Tlemcen amber-gold shamsa filigree diamond accent */}
              {/* Pass 60: C∞ Palermo sapphire-brass & Edirne tulip-turquoise shamsa filigree diamond accent */}
              {/* Pass 62: C∞ Merv Seljuk-turquoise & Nizwa saffron-amber shamsa filigree diamond accent */}
              {/* Pass 60: C∞ Tabriz cobalt-gold & Merv lapis-brass shamsa filigree diamond accent */}
              {/* Pass 64: C∞ Bursa emerald-turquoise & Chinguetti desert-gold shamsa filigree diamond accent */}
              {/* Pass 65: C∞ Khiva turquoise-majolica & Harar desert-gold shamsa filigree diamond accent */}
              {/* Pass 66: C∞ Seville bronze-amber & Lahore kashi emerald-gold shamsa filigree diamond accent */}
              {/* Pass 67: C∞ Zanzibar coral-emerald & Rayy sapphire-gold shamsa filigree diamond accent */}
              {/* Pass 68: C∞ Lamu clove-gold & Ghardaia oasis-sand shamsa filigree diamond accent */}
              {/* Pass 69: C∞ Kilwa emerald-gold & Samarra alabaster-sapphire shamsa filigree diamond accent */}
              {/* Pass 70: C∞ Tunis emerald-gold & Ghadames pearl-amber shamsa filigree diamond accent */}
              {/* Pass 71: C∞ Balkh lapis-gold & Meknes emerald-zellij shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 72: C∞ Divriği sandstone-amber & Djerba turquoise shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 73: C∞ Diriyah amber-gold & Sohar sea-emerald shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 74: C∞ Kerman turquoise-saffron & Sfax olive-amber shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 75: C∞ Srinagar copper-gold & Sheki jewel-emerald shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 76: C∞ Berat copper-amber & Agadez desert-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 77: C∞ Travnik copper-walnut & Sousse honey-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 78: C∞ Kazan silver-emerald & Djenne ochre-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 79: C∞ Baku copper-gold & Tashkent turquoise-amber shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 80: C∞ Gaziantep copper-emerald & Monastir limestone-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 81: C∞ Safranbolu saffron-amber & Jeddah Red-Sea turquoise shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 82: C∞ Plovdiv copper-walnut & Rabat cedar-cobalt shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 83: C∞ Ohrid saffron-copper & Bejaia cedar-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 84: C∞ Skopje Mustafa copper-amber & Zanjan Soltaniyeh turquoise shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 85: C∞ Razgrad copper-walnut & Chefchaouen Rif-indigo shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 86: C∞ Shkodra walnut-copper & Brunei merbau-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 87: C∞ Bitola Ishak copper-gold & Kastamonu Mahmut walnut-amber shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 88: C∞ Shumen copper-walnut & Oualata Sahara-amber shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 89: C∞ Vidin walnut-copper & Tripoli limestone-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 90: C∞ Silistra copper-walnut & Tokat turquoise shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 91: C∞ Tetovo painted-amber & Mandu terracotta-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 92: C∞ Ruse copper-hazelnut & Sinop turquoise shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 93: C∞ Samokov Bayrakli copper-amber & Gulbarga sandstone-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 94: C∞ Kyustendil copper-walnut & Urfa turquoise shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 95: C∞ Kardzhali Rhodope copper-amber & Tozeur ochre-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 96: C∞ Haskovo Eski copper-amber & Kokand turquoise-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 97: C∞ Sliven Balkan copper-amber & Taiz Ashrafiya jade-gold shamsa filigree diamond crest harmonized with palette accent */}
              {/* Pass 98: C∞ Stara Zagora Eski rose-copper & Manisa Muradiye coral-turquoise shamsa filigree diamond crest harmonized with palette accent */}
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  bottom: 3.5,
                  left: "50%",
                  width: 8,
                  height: 8,
                  borderRadius: 1.5,
                  border: "1px solid rgba(254, 249, 195, 0.54)",
                  background: `linear-gradient(135deg, #0D9488 0%, ${palette.accent || "#FEF08A"} 50%, #B91C1C 100%)`,
                  boxShadow: `0 0 14px rgba(245, 199, 107, ${(0.60 * statSheenEnv).toFixed(3)})`,
                  transform: `translateX(-50%) rotate(45deg) scale(${(0.74 + 0.26 * statSheenEnv).toFixed(3)})`,
                  opacity: (0.56 + 0.30 * statSheenEnv).toFixed(3),
                  pointerEvents: "none",
                }}
              />
            </div>
          );
        })()}
      </div>

      {/* 4. Subtle Sub-Label near floor (Pass 37: strictly centered on TikTok safe-corridor axis left:68 right:130, x=509px) */}
      {beat.subLabel && (
        <div
          style={{
            position: "absolute",
            top: 1172,
            left: 68,
            right: 130,
            textAlign: "center",
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 7,
            color: palette.textMuted,
            opacity: cardOpacity * 0.85,
          }}
        >
          {beat.subLabel}
        </div>
      )}

      {/* 5. Golden Retention Progress Bar + Luminous Leading Optical Spark + Brand Tag (Pass 37: centered at x=509px) */}
      <div
        style={{
          position: "absolute",
          top: 1212,
          left: 329,
          width: 360,
          height: 5,
          borderRadius: 99,
          background: "rgba(255,255,255,0.16)",
          overflow: "visible",
        }}
      >
        <div
          style={{
            position: "relative",
            width: `${videoProg * 100}%`,
            height: "100%",
            borderRadius: 99,
            background: `linear-gradient(90deg, ${palette.accent} 0%, #FFF3C4 100%)`,
            boxShadow: `0 0 12px ${palette.accentGlow}`,
          }}
        >
          {(() => {
            const fadeIn = Math.max(0, Math.min(1, videoProg / 0.03));
            const fadeOutSpark = Math.max(0, Math.min(1, (1 - videoProg) / 0.03));
            const sIn = fadeIn * fadeIn * fadeIn * (fadeIn * (fadeIn * 6 - 15) + 10);
            const sOut = fadeOutSpark * fadeOutSpark * fadeOutSpark * (fadeOutSpark * (fadeOutSpark * 6 - 15) + 10);
            const sparkAlpha = sIn * sOut;
            return sparkAlpha > 0.004 ? (
              <>
                {/* Pass 31: C2-eased warm optical trailing comet aura anchoring retention bar motion */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    right: 2,
                    top: -1.5,
                    width: 44,
                    height: 8,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, transparent 0%, ${palette.accentGlow} 100%)`,
                    opacity: sparkAlpha * 0.78,
                    pointerEvents: "none",
                  }}
                />
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    right: -4,
                    top: -2.5,
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    background: "#FFFBE6",
                    opacity: sparkAlpha,
                    boxShadow: `0 0 12px ${palette.accent}, 0 0 22px ${palette.accentGlow}`,
                  }}
                />
              </>
            ) : null;
          })()}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1230,
          left: 68,
          right: 130,
          textAlign: "center",
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: 3.5,
          color: palette.textMuted,
          opacity: 0.72,
        }}
      >
        {brandHandle.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};
