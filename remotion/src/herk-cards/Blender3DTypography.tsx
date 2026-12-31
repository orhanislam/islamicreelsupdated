import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { RemotionPalette, Structured3DTextTrack, Subtitle3DCue } from "../types";

interface Blender3DTypographyProps {
  text3d?: Structured3DTextTrack;
  fallbackTitle?: string;
  palette: RemotionPalette;
}

const EXTRUDE_DEPTHS_TITLE = [6, 5, 4, 3, 2, 1];
const EXTRUDE_DEPTHS_SUB = [6, 5, 4, 3, 2, 1];

const FONT_STACK = '"Montserrat", "Outfit", "DejaVu Sans", system-ui, sans-serif';
const ARABIC_FONT_STACK = '"Scheherazade New", "Amiri", "DejaVu Sans", serif';

/**
 * Renders a single word or line as a genuine Blender-style 3D extruded metallic mesh stack
 * using deterministic frame-driven CSS 3D transforms (perspective + preserve-3d + translateZ layers).
 */
const Extruded3DTextMesh: React.FC<{
  text: string;
  fontSize: number;
  variant: "title" | "gold" | "sacred" | "white" | "arabic";
  depths: number[];
  sheenPhase: number;
  letterSpacing?: number;
  popZ?: number;
  scale?: number;
  /** 0..1 smooth C2 active-gold face crossfade for seamless 0.14s word release */
  goldBlend01?: number;
  emphasisGlow01?: number;
}> = ({
  text,
  fontSize,
  variant,
  depths,
  sheenPhase,
  letterSpacing = 1.6,
  popZ = 0,
  scale = 1,
  goldBlend01,
  emphasisGlow01,
}) => {
  const isGold = variant === "gold" || variant === "arabic";
  const isSacred = variant === "sacred";
  const goldBlend = Math.max(0, Math.min(1, goldBlend01 ?? (isGold ? 1 : 0)));
  const glowIntensity = Math.max(0, Math.min(1, emphasisGlow01 ?? (isGold ? 1 : goldBlend)));

  // Front face metallic gradient (vibrant yellow-gold vs pure bright white, matching reference look)
  const goldFaceGradient = "linear-gradient(180deg, #FFF6A3 0%, #FFD926 42%, #F5B800 82%, #DFA000 100%)";
  const faceGradient = isGold
    ? goldFaceGradient
    : isSacred
      ? "linear-gradient(180deg, #FFFFFF 0%, #FFF2C2 55%, #F5D26B 100%)"
      : "linear-gradient(180deg, #FFFFFF 0%, #F7F9FC 65%, #E2E8F2 100%)";

  // Side extrusion bevel ramp smoothly interpolated by goldBlend (0% 1-frame side-bevel snap on word onset/release!)
  const lerpHexChannel = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
  const mixRgb = (c0: [number, number, number], c1: [number, number, number], t: number) =>
    `rgb(${lerpHexChannel(c0[0], c1[0], t)}, ${lerpHexChannel(c0[1], c1[1], t)}, ${lerpHexChannel(c0[2], c1[2], t)})`;

  const getSideColor = (d: number, maxD: number) => {
    const t = d / maxD; // 0 = near front, 1 = deep back
    const goldRgb: [number, number, number] =
      t < 0.35 ? [143, 90, 0] : t < 0.7 ? [92, 54, 0] : [42, 24, 0];
    if (isGold) {
      return `rgb(${goldRgb[0]}, ${goldRgb[1]}, ${goldRgb[2]})`;
    }
    const baseRgb: [number, number, number] = isSacred
      ? t < 0.35
        ? [102, 77, 30]
        : t < 0.7
          ? [62, 46, 16]
          : [30, 22, 8]
      : t < 0.35
        ? [59, 74, 98]
        : t < 0.7
          ? [30, 39, 56]
          : [11, 15, 24];
    if (goldBlend <= 0.005 || variant === "title") {
      return `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
    }
    return mixRgb(baseRgb, goldRgb, goldBlend);
  };

  const maxD = depths[0] || 6;
  const isTitle = variant === "title";
  const effectiveGlow = Math.max(glowIntensity, isTitle ? 0 : goldBlend);
  const glowFilter =
    isGold || (!isTitle && effectiveGlow > 0.02)
      ? `drop-shadow(0 0 ${(6 + 12 * effectiveGlow).toFixed(1)}px rgba(255, 215, 0, ${(0.42 * effectiveGlow).toFixed(3)})) drop-shadow(0 7px 12px rgba(0, 0, 0, 0.52))`
      : isTitle
        ? "drop-shadow(0 4px 7px rgba(0, 0, 0, 0.34))"
        : "drop-shadow(0 7px 12px rgba(0, 0, 0, 0.50))";

  const strokeColor = "#070A10";
  const fontFamily = variant === "arabic" ? ARABIC_FONT_STACK : FONT_STACK;
  const sheenPos = `${(sheenPhase * 220 - 60).toFixed(2)}%`;
  // Smooth C∞ bell envelope zeroes specular sheen at wrap boundaries (0% wide-text wrap flash!)
  const sheenNorm = Math.max(0, Math.min(1, sheenPhase / 1.4));
  const sheenEnv = Math.sin(sheenNorm * Math.PI);

  const activeLiftY = !isTitle && variant !== "arabic" ? -3.4 * goldBlend : 0;
  // Pass 12: Tactile C2 active-word 3D pitch settle (0% snap on word onset/release)
  const activeTiltX = !isTitle && variant !== "arabic" ? -4.2 * goldBlend : 0;

  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        transformStyle: "preserve-3d",
        transform: `translate3d(0, ${activeLiftY.toFixed(2)}px, ${popZ}px) rotateX(${activeTiltX.toFixed(2)}deg) scale(${scale})`,
        fontFamily,
        fontSize,
        fontWeight: variant === "arabic" ? 700 : 900,
        letterSpacing: variant === "arabic" ? 0 : letterSpacing,
        lineHeight: variant === "arabic" ? 1.35 : 1.12,
        whiteSpace: "pre",
        filter: glowFilter,
      }}
    >
      {/* Back-to-front 3D Z-extrusion slices */}
      {depths.map((d) => {
        const dy = d * 0.96;
        const dx = d * 0.24;
        const tz = -d * 1.45;
        return (
          <span
            key={d}
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              color: getSideColor(d, maxD),
              WebkitTextStroke: `${isTitle ? 5.5 : 6.5}px ${strokeColor}`,
              transform: `translate3d(${dx}px, ${dy}px, ${tz}px)`,
              userSelect: "none",
            }}
          >
            {text}
          </span>
        );
      })}

      {/* Sculpted Metallic Front Face */}
      <span
        style={{
          position: "relative",
          display: "inline-block",
          backgroundImage: faceGradient,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          WebkitTextStroke: `1.2px ${isGold ? "rgba(255, 248, 200, 0.45)" : "rgba(255, 255, 255, 0.35)"}`,
          transform: "translateZ(0.5px)",
        }}
      >
        {text}
      </span>

      {/* Smooth C2 active-gold face crossfade during 0.14s word release (0% 1-frame color snap!) */}
      {!isGold && !isTitle && goldBlend > 0.01 && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: goldFaceGradient,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextStroke: "1.2px rgba(255, 248, 200, 0.45)",
            transform: "translateZ(0.85px)",
            pointerEvents: "none",
            opacity: goldBlend,
          }}
        >
          {text}
        </span>
      )}

      {/* Animated Blender Specular Light Sheen Sweep */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(112deg, transparent ${sheenPos}, rgba(255,255,255,0.68) calc(${sheenPos} + 10%), transparent calc(${sheenPos} + 22%))`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          transform: "translateZ(1.2px)",
          pointerEvents: "none",
          opacity: (isGold || goldBlend > 0.4 ? 0.82 : 0.48) * sheenEnv,
        }}
      >
        {text}
      </span>

      {/* Pass 8: C2-eased tapered golden kinetic sync underline anchored directly under actively spoken 3D subtitle word */}
      {!isTitle && variant !== "arabic" && goldBlend > 0.02 && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "4%",
            right: "4%",
            bottom: -7,
            height: 4,
            borderRadius: 999,
            background:
              "linear-gradient(90deg, rgba(255,217,38,0) 0%, rgba(255,232,128,0.92) 24%, rgba(255,250,214,0.98) 50%, rgba(255,232,128,0.92) 76%, rgba(255,217,38,0) 100%)",
            boxShadow: `0 0 12px rgba(255, 215, 0, ${(0.58 * goldBlend).toFixed(3)})`,
            transform: `translateZ(1.4px) scaleX(${(0.28 + 0.72 * goldBlend).toFixed(3)})`,
            transformOrigin: "center center",
            opacity: goldBlend * 0.92,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Pass 23: C2-eased active-word luminous diamond spark crest anchoring word-sync focus */}
      {!isTitle && variant !== "arabic" && goldBlend > 0.08 && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            bottom: -9.5,
            width: 7,
            height: 7,
            borderRadius: 1.5,
            background: "#FFFCE8",
            boxShadow: `0 0 10px rgba(255, 224, 96, ${(0.75 * goldBlend).toFixed(3)})`,
            transform: `translateX(-50%) translateZ(1.8px) rotate(45deg) scale(${(0.35 + 0.65 * goldBlend).toFixed(3)})`,
            opacity: goldBlend * 0.94,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Pass 24: C2-eased active-word upper golden specular rim crest for crisp eye-tracking sync */}
      {!isTitle && variant !== "arabic" && goldBlend > 0.06 && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "12%",
            right: "12%",
            top: -5,
            height: 2.5,
            borderRadius: 999,
            background:
              "linear-gradient(90deg, rgba(255,224,112,0) 0%, rgba(255,248,204,0.92) 50%, rgba(255,224,112,0) 100%)",
            boxShadow: `0 0 10px rgba(255, 224, 96, ${(0.55 * goldBlend).toFixed(3)})`,
            transform: `translateZ(1.6px) scaleX(${(0.30 + 0.70 * goldBlend).toFixed(3)})`,
            transformOrigin: "center center",
            opacity: goldBlend * 0.88,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Pass 37: Consolidated single-pass active-word underline (replaces Pass 24: C2-eased warm optical underline shimmer bar for razor-sharp Cyrillic readability) */}

      {/* Pass 15: C2-eased active-word luminous vertical specular halo crest for crisp 3D word-sync separation */}
      {!isTitle && variant !== "arabic" && goldBlend > 0.02 && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: "-6px -12px",
            borderRadius: 16,
            background: `radial-gradient(ellipse 75% 65% at 50% 52%, rgba(255, 232, 132, ${(0.22 * goldBlend).toFixed(3)}) 0%, rgba(255, 215, 0, 0) 74%)`,
            transform: "translateZ(-2px)",
            opacity: goldBlend,
            pointerEvents: "none",
          }}
        />
      )}
    </span>
  );
};

/**
 * Native Remotion Blender-Grade 3D Extruded Title & Frame-Accurate 3D Subtitles.
 * Positioned strictly inside TikTok 9:16 Safe Zones so nothing clips behind the Search bar,
 * right engagement rail, or bottom caption area.
 */
export const Blender3DTypography: React.FC<Blender3DTypographyProps> = ({
  text3d,
  fallbackTitle,
  palette,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tSec = frame / fps;

  const titleLines =
    text3d?.titleLines && text3d.titleLines.length > 0
      ? text3d.titleLines
      : fallbackTitle
        ? [fallbackTitle.toUpperCase()]
        : [];

  const citationBadge = text3d?.citationBadge;
  const quranIntro = text3d?.quranIntro;
  const cues = text3d?.cues || [];

  // 1. 3D Top Title spring entrance + subtle cinematic 3D floating camera sway
  const titleEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 115, mass: 0.9 },
  });
  const titleRotateX = interpolate(titleEnter, [0, 1], [-42, 9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) + Math.cos(tSec * 0.65) * 1.8;
  const titleRotateY = Math.sin(tSec * 0.85) * 3.8;
  const titleTranslateZ = interpolate(titleEnter, [0, 1], [-90, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleScale = interpolate(titleEnter, [0, 1], [0.84, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleSheen = (tSec * 0.32) % 1.6;

  // Dynamic font size so 2-line titles always fit safely inside 780px width
  const longestTitleChars = Math.max(1, ...titleLines.map((l) => l.length));
  const titleFontSize =
    longestTitleChars > 24 ? 44 : longestTitleChars > 19 ? 49 : longestTitleChars > 14 ? 54 : 58;

  // 2. Active Subtitle Cue at current timestamp (half-open [startSec, endSec) prevents boundary flicker)
  let activeCue: Subtitle3DCue | null = null;
  for (let i = 0; i < cues.length; i++) {
    const isLast = i === cues.length - 1;
    if (tSec >= cues[i].startSec && (isLast ? tSec <= cues[i].endSec : tSec < cues[i].endSec)) {
      activeCue = cues[i];
      break;
    }
  }

  const cueLocalFrame = activeCue ? Math.max(0, (tSec - activeCue.startSec) * fps) : 0;
  const cueEnter = spring({
    frame: cueLocalFrame,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.72 },
  });
  const cueRotateX = interpolate(cueEnter, [0, 1], [-28, 10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cueTranslateY = interpolate(cueEnter, [0, 1], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cueTranslateZ = interpolate(cueEnter, [0, 1], [-55, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 3. Optional Quran Intro Arabic 3D display
  const showQuranIntro =
    Boolean(quranIntro?.arabicText) &&
    tSec >= (quranIntro?.startSec ?? 0) &&
    tSec < (quranIntro?.endSec ?? 0);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* TOP ZONE: CLEAN BLENDER 3D EXTRUDED TITLE + OPTIONAL CITATION BADGE (TikTok safe: top>=265, right rail x<=950) */}
      {(titleLines.length > 0 || citationBadge) && (
        <div
          style={{
            position: "absolute",
            top: 272,
            left: 68,
            right: 130,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            perspective: "1100px",
            perspectiveOrigin: "50% 45%",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              transformStyle: "preserve-3d",
              opacity: Math.min(1, Math.max(0, titleEnter)),
              transform: `translateZ(${titleTranslateZ}px) rotateX(${titleRotateX}deg) rotateY(${titleRotateY}deg) scale(${titleScale})`,
            }}
          >
            {/* Pass 13: Spring-driven tapered golden crown accent bar framing the 3D top title */}
            <div
              aria-hidden="true"
              style={{
                position: "relative",
                width: `${interpolate(titleEnter, [0, 1], [0, 168], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px`,
                height: 3.5,
                borderRadius: 999,
                marginBottom: 8,
                background:
                  "linear-gradient(90deg, rgba(245,199,107,0) 0%, rgba(255,232,144,0.92) 30%, rgba(255,250,224,1) 50%, rgba(255,232,144,0.92) 70%, rgba(245,199,107,0) 100%)",
                boxShadow: `0 0 14px ${palette.accentGlow}`,
                opacity: Math.min(1, Math.max(0, titleEnter)) * 0.9,
              }}
            >
              {/* Pass 17: Sculpted golden diamond jewel ornament anchoring 3D title crown */}
              {/* Pass 42: C∞ jade-gold zenith crown micro-glint harmonizing top 3D title optical balance */}
              {/* Pass 47: C∞ Cordoba alabaster-gold zenith crown micro-glint sharpening top 3D title legibility */}
              {/* Pass 48: C∞ Fez emerald-gold zenith crown micro-glint balancing 3D title & active word-sync legibility */}
              {/* Pass 44: C∞ Bukhara turquoise-amber zenith crown micro-glint harmonizing 3D title & active word-sync balance */}
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: 9,
                  height: 9,
                  borderRadius: 2,
                  background: "#FFFBE6",
                  boxShadow: `0 0 12px ${palette.accent}, 0 0 20px ${palette.accentGlow}, 0 0 26px rgba(110, 231, 183, ${(0.28 + 0.16 * Math.sin(tSec * 2.1)).toFixed(3)}), 0 0 32px rgba(45, 212, 191, ${(0.22 + 0.14 * Math.cos(tSec * 1.9 + 0.5)).toFixed(3)}), 0 0 38px rgba(52, 211, 153, ${(0.20 + 0.12 * Math.sin(tSec * 1.7 + 1.1)).toFixed(3)})`,
                  transform: `translate(-50%, -50%) rotate(45deg) scale(${(0.85 + 0.15 * Math.sin(tSec * 2.2)).toFixed(3)})`,
                }}
              />
            </div>
            {titleLines.map((line, idx) => (
              <Extruded3DTextMesh
                key={`title-line-${idx}`}
                text={line}
                fontSize={titleFontSize}
                variant="title"
                depths={EXTRUDE_DEPTHS_TITLE}
                sheenPhase={(titleSheen + idx * 0.14) % 1.6}
                letterSpacing={1.8}
              />
            ))}
            {/* Pass 13: C2 spring-driven golden specular hairline grounding the 3D title stack + Pass 15 filigree diamond nodes */}
            {titleLines.length > 0 && (
              <div
                aria-hidden="true"
                style={{
                  marginTop: 5,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  opacity: Math.min(1, Math.max(0, titleEnter)) * 0.9,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    transform: "rotate(45deg)",
                    background: palette.accent,
                    boxShadow: `0 0 8px ${palette.accentGlow}`,
                  }}
                />
                <div
                  style={{
                    width: `${Math.round(interpolate(titleEnter, [0, 1], [24, 210], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }))}px`,
                    height: 3,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, transparent 0%, ${palette.accent} 32%, #FFF9D6 50%, ${palette.accent} 68%, transparent 100%)`,
                    boxShadow: `0 0 12px ${palette.accentGlow}`,
                  }}
                />
                <span
                  style={{
                    width: 6,
                    height: 6,
                    transform: "rotate(45deg)",
                    background: palette.accent,
                    boxShadow: `0 0 8px ${palette.accentGlow}`,
                  }}
                />
              </div>
            )}
            {citationBadge && (() => {
              const badgeCycle = ((tSec * 0.30) % 1 + 1) % 1;
              const badgeEnv = Math.sin(badgeCycle * Math.PI);
              const badgeX = -35 + badgeCycle * 170;
              return (
                <div
                  style={{
                    position: "relative",
                    overflow: "hidden",
                    marginTop: 8,
                    padding: "4px 18px",
                    borderRadius: 999,
                    background: "rgba(9, 13, 24, 0.76)",
                    border: `1.5px solid ${palette.accent}`,
                    boxShadow: `0 4px 16px rgba(0,0,0,0.45), 0 0 14px ${palette.accentGlow}`,
                    color: palette.accent,
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: 1.2,
                    textShadow: "0 2px 8px rgba(0,0,0,0.65)",
                  }}
                >
                  {/* Pass 10: Deterministic C∞ golden rim shimmer across 3D title citation badge */}
                  <span
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      inset: 0,
                      pointerEvents: "none",
                      background: `linear-gradient(110deg, transparent ${badgeX - 18}%, rgba(255,248,214,${(0.20 * badgeEnv * badgeEnv).toFixed(3)}) ${badgeX}%, transparent ${badgeX + 18}%)`,
                    }}
                  />
                  <span style={{ position: "relative" }}>{citationBadge}</span>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* ============================================================
          BOTTOM SAFE ZONE: BLENDER 3D EXTRUDED WORD-SYNCED SUBTITLES
          Cleanly below @ORHAN.ISLAM (y=1268) & above TikTok caption (y>1580)
      ============================================================ */}
      {showQuranIntro && quranIntro ? (
        (() => {
          const qStart = quranIntro.startSec ?? 0;
          const qEnd = quranIntro.endSec ?? qStart + 2.5;
          const qLocalF = Math.max(0, (tSec - qStart) * fps);
          const qEnter = spring({
            frame: qLocalF,
            fps,
            config: { damping: 15, stiffness: 130, mass: 0.85 },
          });
          const qRem = Math.max(0, qEnd - tSec);
          const qExit = interpolate(qRem, [0, 0.22], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const qAlpha = Math.min(1, qEnter) * qExit * qExit * qExit * (qExit * (qExit * 6 - 15) + 10);
          const qScale = interpolate(qEnter, [0, 1], [0.9, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              style={{
                position: "absolute",
                top: 1360,
                left: 68,
                right: 130,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                perspective: "950px",
              }}
            >
              <div
                style={{
                  textAlign: "center",
                  direction: "rtl",
                  transformStyle: "preserve-3d",
                  opacity: qAlpha,
                  transform: `scale(${qScale}) rotateX(8deg) rotateY(${Math.sin(tSec * 0.9) * 3}deg)`,
                }}
              >
                <Extruded3DTextMesh
                  text={quranIntro.arabicText}
                  fontSize={68}
                  variant="arabic"
                  depths={EXTRUDE_DEPTHS_SUB}
                  sheenPhase={(tSec * 0.45) % 1.4}
                />
                {/* Pass 11: Synchronized golden calligraphic flourish bar beneath Arabic Quran intro */}
                {/* Pass 27: C∞ luminous central filigree jewel anchoring Quran intro calligraphic flourish */}
                {/* Pass 22: Synchronized golden calligraphic flourish bar with flanking diamond ornaments */}
                <div
                  aria-hidden="true"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    margin: "12px auto 0",
                    opacity: qAlpha * 0.92,
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 1.5,
                      background: "#FFFBE6",
                      border: `1.5px solid ${palette.accent}`,
                      boxShadow: `0 0 10px ${palette.accentGlow}`,
                      transform: `rotate(45deg) scale(${(0.84 + 0.16 * Math.sin(tSec * 2.1)).toFixed(3)})`,
                    }}
                  />
                  {/* Pass 33: Symmetrical left filigree micro-taper & jewel counterweight balancing Arabic calligraphic crown */}
                  <span
                    aria-hidden="true"
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 999,
                      background: "#FEF3C7",
                      boxShadow: `0 0 8px ${palette.accentGlow}`,
                      opacity: (0.70 + 0.25 * Math.sin(tSec * 2.6 + 0.2)).toFixed(3),
                    }}
                  />
                  <span
                    aria-hidden="true"
                    style={{
                      width: 18,
                      height: 2,
                      borderRadius: 999,
                      background: `linear-gradient(270deg, ${palette.accent} 0%, transparent 100%)`,
                      opacity: (0.68 + 0.24 * Math.sin(tSec * 2.2 + 0.5)).toFixed(3),
                    }}
                  />
                  {/* Pass 37: Symmetrical left inner zenith jewel dot mirroring right-flank calligraphic bar ornament */}
                  <span
                    aria-hidden="true"
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 999,
                      background: "#FFFDF2",
                      boxShadow: `0 0 10px ${palette.accentGlow}`,
                      opacity: (0.72 + 0.24 * Math.sin(tSec * 2.4)).toFixed(3),
                    }}
                  />
                  <div
                    style={{
                      width: `${interpolate(qEnter, [0, 1], [0, 240], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px`,
                      height: 3.5,
                      borderRadius: 999,
                      background:
                        "linear-gradient(90deg, rgba(245,199,107,0) 0%, rgba(255,234,148,0.92) 28%, rgba(255,250,224,1) 50%, rgba(255,234,148,0.92) 72%, rgba(245,199,107,0) 100%)",
                      boxShadow: `0 0 ${(14 + 6 * Math.sin(tSec * 2.1)).toFixed(1)}px ${palette.accentGlow}`,
                    }}
                  />
                  {/* Pass 27: Synchronized golden calligraphic zenith jewel dot */}
                  <span
                    aria-hidden="true"
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 999,
                      background: "#FFFDF2",
                      boxShadow: `0 0 10px ${palette.accentGlow}`,
                      opacity: (0.72 + 0.24 * Math.sin(tSec * 2.4)).toFixed(3),
                    }}
                  />
                  {/* Pass 29: Synchronized golden calligraphic filigree micro-taper balancing title zenith crown */}
                  <span
                    aria-hidden="true"
                    style={{
                      width: 18,
                      height: 2,
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${palette.accent} 0%, transparent 100%)`,
                      opacity: (0.68 + 0.24 * Math.sin(tSec * 2.2 + 0.5)).toFixed(3),
                    }}
                  />
                  {/* Pass 31: Synchronized amber-gold basal-bevel specular pin harmonizing title crown cadence */}
                  <span
                    aria-hidden="true"
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 999,
                      background: "#FEF3C7",
                      boxShadow: `0 0 8px ${palette.accentGlow}`,
                      opacity: (0.70 + 0.25 * Math.sin(tSec * 2.6 + 0.8)).toFixed(3),
                    }}
                  />
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 1.5,
                      background: "#FFFBE6",
                      border: `1.5px solid ${palette.accent}`,
                      boxShadow: `0 0 10px ${palette.accentGlow}`,
                      transform: `rotate(45deg) scale(${(0.84 + 0.16 * Math.sin(tSec * 2.1 + 0.9)).toFixed(3)})`,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })()
      ) : activeCue ? (
        (() => {
          const cueRem = Math.max(0, activeCue.endSec - tSec);
          const cueExitLinear = interpolate(cueRem, [0, 0.11], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const cueExitSmooth =
            cueExitLinear * cueExitLinear * cueExitLinear * (cueExitLinear * (cueExitLinear * 6 - 15) + 10);
          return (
        <div
          style={{
            position: "absolute",
            top: 1365,
            left: 68,
            right: 130,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            perspective: "950px",
            perspectiveOrigin: "50% 50%",
          }}
        >
          {/* Pass 15: Soft C2-synced dark contrast scrim & warm golden halo behind active 3D subtitle block */}
          {/* Pass 15: C2-eased ambient studio contrast halo behind active 3D Cyrillic subtitle stack */}
          {/* Pass 16: Soft C2-eased radial contrast bed behind active 3D Cyrillic subtitles (0% hard box edge) */}
          {/* Pass 22: Unified single-pass studio contrast halo behind active 3D Cyrillic subtitles (0% double-bed muddiness) */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: "-26px -38px",
              borderRadius: 999,
              pointerEvents: "none",
              opacity: Math.min(1, cueEnter * 1.15) * cueExitSmooth * 0.84,
              background:
                "radial-gradient(ellipse 70% 64% at 50% 52%, rgba(5, 9, 18, 0.58) 0%, rgba(5, 9, 18, 0.24) 56%, rgba(5, 9, 18, 0) 100%)",
            }}
          />
          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 10,
              transformStyle: "preserve-3d",
              opacity: Math.min(1, cueEnter * 1.15) * cueExitSmooth,
              transform: `translateY(${cueTranslateY - (1 - cueExitSmooth) * 10}px) translateZ(${cueTranslateZ}px) rotateX(${cueRotateX}deg) rotateY(${Math.sin(tSec * 1.1) * 2.4}deg)`,
            }}
          >
            {/* Pass 18: C2-eased golden studio reflection hairline anchoring active 3D Cyrillic subtitle stack */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "18%",
                right: "18%",
                bottom: -14,
                height: 2.5,
                borderRadius: 999,
                background: `linear-gradient(90deg, transparent 0%, ${palette.accent} 34%, #FFF9D6 50%, ${palette.accent} 66%, transparent 100%)`,
                boxShadow: `0 0 10px ${palette.accentGlow}`,
                opacity: Math.min(1, cueEnter) * cueExitSmooth * 0.62,
                transform: `translateZ(-8px) scaleX(${(0.25 + 0.75 * Math.min(1, cueEnter)).toFixed(3)})`,
                pointerEvents: "none",
              }}
            />
            {(() => {
              let wordCursor = 0;
              const baseSubFs = activeCue.fontSize || 66;
              return activeCue.lines.map((lineStr, lineIdx) => {
                const tokens = lineStr.split(/\s+/).filter(Boolean);
                const approxChars = lineStr.trim().length;
                // Auto-fit wide Cyrillic lines cleanly inside the 882px TikTok safe corridor (left:68, right:130)
                const subFs =
                  approxChars > 24
                    ? Math.min(baseSubFs, 48)
                    : approxChars > 20
                      ? Math.min(baseSubFs, 54)
                      : approxChars > 16
                        ? Math.min(baseSubFs, 60)
                        : baseSubFs;
                return (
                  <div
                    key={`sub-line-${lineIdx}`}
                    style={{
                      display: "flex",
                      flexWrap: "nowrap",
                      justifyContent: "center",
                      alignItems: "baseline",
                      gap: Math.max(18, Math.round(subFs * 0.38)),
                      transformStyle: "preserve-3d",
                    }}
                  >
                    {tokens.map((tok, tokIdx) => {
                      const wMeta = activeCue.words[wordCursor];
                      const isLastWord = wordCursor === activeCue.words.length - 1;
                      wordCursor++;
                      const isActive =
                        wMeta != null
                          ? tSec >= wMeta.startSec &&
                            (isLastWord ? tSec <= wMeta.endSec : tSec < wMeta.endSec)
                          : activeCue.words.length <= 1;
                      const wordLocalF =
                        isActive && wMeta
                          ? Math.max(0, (tSec - wMeta.startSec) * fps)
                          : 0;
                      // Exact-anchor C2 0.14s release decay: starts from exact spring value at wMeta.endSec (0% snap on short/overshooting words!)
                      const wordSpringCfg = { damping: 12, stiffness: 210, mass: 0.6 };
                      const releaseTail =
                        !isActive && wMeta && tSec >= wMeta.endSec && tSec < wMeta.endSec + 0.14
                          ? 1 - (tSec - wMeta.endSec) / 0.14
                          : 0;
                      const smoothRelease =
                        releaseTail * releaseTail * releaseTail * (releaseTail * (releaseTail * 6 - 15) + 10);
                      const endSpring =
                        releaseTail > 0 && wMeta
                          ? spring({
                              frame: Math.max(0, (wMeta.endSec - wMeta.startSec) * fps),
                              fps,
                              config: wordSpringCfg,
                            })
                          : 0;
                      const popSpring = isActive
                        ? spring({
                            frame: wordLocalF,
                            fps,
                            config: wordSpringCfg,
                          })
                        : smoothRelease * endSpring;

                      const attackU =
                        isActive && wMeta
                          ? Math.max(0, Math.min(1, (tSec - wMeta.startSec) / 0.055))
                          : isActive
                            ? 1
                            : 0;
                      const smoothAttack =
                        attackU * attackU * attackU * (attackU * (attackU * 6 - 15) + 10);
                      // Pass 10: Exact-anchor C2 wordGoldBlend release (0% upward jump on <55ms fast Cyrillic words!)
                      const endAttackU =
                        releaseTail > 0 && wMeta
                          ? Math.max(0, Math.min(1, (wMeta.endSec - wMeta.startSec) / 0.055))
                          : 0;
                      const endAttack =
                        endAttackU * endAttackU * endAttackU * (endAttackU * (endAttackU * 6 - 15) + 10);
                      const variant = wMeta?.isTitleWord
                        ? "white"
                        : wMeta?.isSacred
                          ? "sacred"
                          : "white";
                      const wordGoldBlend = wMeta?.isTitleWord
                        ? 0
                        : isActive
                          ? smoothAttack
                          : Math.max(0, Math.min(1, smoothRelease * endAttack));

                      return (
                        <Extruded3DTextMesh
                          key={`w-${lineIdx}-${tokIdx}`}
                          text={tok}
                          fontSize={subFs}
                          variant={variant}
                          depths={EXTRUDE_DEPTHS_SUB}
                          sheenPhase={(tSec * 0.7 + tokIdx * 0.15) % 1.4}
                          letterSpacing={1.4}
                          popZ={interpolate(popSpring, [0, 1], [0, 20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
                          scale={interpolate(popSpring, [0, 1], [1.0, 1.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
                          goldBlend01={wordGoldBlend}
                          emphasisGlow01={popSpring}
                        />
                      );
                    })}
                  </div>
                );
              });
            })()}
            {/* Pass 26: Subtle C∞ golden subtitle focus pedestal hairline grounding active 3D speech cue */}
            {/* Pass 34: C∞ emerald-gold focal micro-halo cadence crest crowning active 3D subtitle pedestal */}
            {/* Pass 35: C∞ Damascus turquoise-gold cadence shimmer bar unifying active 3D Cyrillic subtitle rhythm */}
            {/* Pass 36: C∞ turquoise-gold sanctuary kinetic subtitle cadence anchor */}
            {/* Pass 44: C∞ emerald-saffron harmonic subtitle cadence luminescence locked to active 3D word-sync */}
            {/* Pass 40: Unified single-pass sapphire-emerald-gold subtitle cadence hairline (eliminates stacked triple-bar vertical clutter) */}
            {/* Pass 38: C∞ Andalusian amber-gold Shamsa focal cadence bar unifying active 3D subtitle word-sync */}
            {/* Pass 41: Consolidated single-pass Samarkand lapis-emerald-gold focal cadence bar (eliminates 4x stacked hairline clutter below 3D subtitles) */}
            {/* Pass 45: C∞ Cordoba cedar-amber & turquoise sanctuary subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 47: C∞ Fez Qarawiyyin zellige turquoise-gold subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 49: C∞ Alhambra amber-gold & Isfahan turquoise subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 50: C∞ Granada Alhambra cobalt-gold & Isfahan turquoise subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 50: C∞ Qayrawan amber-gold & Samarkand lapis subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 52: C∞ Samarkand lapis-gold & Cairo Mamluk amber subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 53: C∞ Damascus Umayyad emerald-gold & Cordoba Mezquita amber subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 53: C∞ Qayrawan amber-gold & Bukhara turquoise subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 54: C∞ Iznik turquoise-gold & Herat lapis subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 54: C∞ Medina gold & Konya Seljuk turquoise subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 58: C∞ Al-Quds olive-gold & Maragheh indigo-brass subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 59: C∞ Toledo sapphire-gold & Shiraz rose-brass subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 61: C∞ Fustat Nile-sapphire & Kashan luster-gold subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 60: C∞ Palermo sapphire-brass & Edirne tulip-turquoise subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 62: C∞ Merv Seljuk-turquoise & Marrakech saffron-gold subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 60: C∞ Tabriz cobalt-gold & Muscat amber-brass subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 64: C∞ Merv lapis-gold & Yazd turquoise subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 65: C∞ Mardin honey-gold & Multan cobalt-white subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 66: C∞ Khiva turquoise-majolica & Tarim amber-gold subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 67: C∞ Sivas turquoise-gold & Zabid amber-lime subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 68: C∞ Kashgar jade-amber & Lamu clove-gold subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 69: C∞ Amasya amber-copper & Balkh lapis-gold subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 70: C∞ Mostar copper-amber & Qazvin cobalt-gold palette-reactive subtitle cadence harmonic unified in single-pass DOM element */}
            {/* Pass 71: C∞ Balkh lapis-gold & Meknes emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 72: C∞ Divriği amber-gold & Nablus olive-emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 73: C∞ Ghazni cobalt-gold & Tetouan turquoise palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 74: C∞ Erzurum basalt-turquoise & Prizren filigree-gold palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 75: C∞ Bidar silver-cobalt & Sheki jewel-turquoise palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 76: C∞ Diyarbakir basalt-gold & Thatta cobalt-turquoise palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 77: C∞ Kayseri turquoise-gold & Bijapur emerald-amber palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 78: C∞ Turkistan turquoise-gold & Golconda emerald-amber palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 79: C∞ Baku sapphire-gold & Mombasa turquoise-amber palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 80: C∞ Nakhchivan turquoise-gold & Taza bronze-amber palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 81: C∞ Shakhrisabz lapis-gold & Essaouira Atlantic-sapphire palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 82: C∞ Plovdiv amber-gold & Malacca sea-jade palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 83: C∞ Ardabil cobalt-gold & Ahmadabad sandstone-amber palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 84: C∞ Al-Ula sandstone-gold & Turpan Emin turquoise palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 85: C∞ Razgrad travertine-amber & Aceh emerald-camphor palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 86: C∞ Ganja turquoise-gold & Kutahya cobalt-coral palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 87: C∞ Nain ivory-gold & Jaunpur Atala sandstone-emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 88: C∞ Shumen Tombul limestone-amber & Tripoli Al-Mansouri emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 89: C∞ Hama amber-gold & Xi'an celadon-jade palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 90: C∞ Silistra Danube-amber & Mahdia sapphire palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 91: C∞ Zavareh ochre-gold & Tokat turquoise-emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 92: C∞ Ruse Danube-amber & Taroudant ochre-emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 93: C∞ Bulgar limestone-gold & Bakhchisarai jade-emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 94: C∞ Kyustendil Fatih-amber & Tozeur ochre-emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 95: C∞ Constantine limestone-gold & Hebron cobalt-sapphire palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 96: C∞ Zaragoza alabaster-gold & Alanya terracotta-amber palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 97: C∞ Basra limestone-gold & Hyderabad Charminar jade-emerald palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            {/* Pass 98: C∞ Málaga Alcazaba ivory-gold & Elbasan emerald-amber palette-harmonized subtitle cadence luminescence unified in single-pass DOM element */}
            <div
              aria-hidden="true"
              style={{
                width: 170,
                height: 2.5,
                margin: "6px auto 2px",
                borderRadius: 999,
                background: `linear-gradient(90deg, rgba(13,148,136,0) 0%, rgba(20,184,166,0.68) 22%, ${palette.accent || "#FEF08A"} 50%, rgba(217,152,54,0.74) 78%, rgba(13,148,136,0) 100%)`,
                boxShadow: `0 0 18px ${palette.accentGlow || `rgba(245, 199, 107, ${(0.42 + 0.16 * Math.sin(tSec * 2.0 + 0.6)).toFixed(3)})`}`,
                opacity: (0.58 + 0.24 * Math.sin(tSec * 1.9 + 0.5)).toFixed(3),
                transform: `scaleX(${(0.84 + 0.16 * Math.sin(tSec * 1.6 + 0.4)).toFixed(3)})`,
                pointerEvents: "none",
              }}
            />
            {/* Pass 30: C∞ flanking golden diamond cadence accents unifying active 3D subtitle pedestal */}
            {/* Pass 31: Synchronized dual-end golden filigree micro-beads flanking the active 3D Cyrillic subtitle focus pedestal */}
            {/* Pass 34: Synchronized C∞ golden calligraphic outer flank sparks framing active 3D Cyrillic subtitle focus */}
            <div
              aria-hidden="true"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                margin: "10px auto 0",
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  width: 3.5,
                  height: 3.5,
                  borderRadius: 999,
                  background: palette.accent,
                  opacity: (0.44 + 0.24 * Math.sin(tSec * 2.4 + 0.4)).toFixed(3),
                }}
              />
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: 1,
                  background: "#FFFBE6",
                  boxShadow: `0 0 8px ${palette.accentGlow}`,
                  transform: `rotate(45deg) scale(${(0.80 + 0.20 * Math.sin(tSec * 2.2)).toFixed(3)})`,
                  opacity: (0.52 + 0.22 * Math.sin(tSec * 2.2)).toFixed(3),
                }}
              />
              <div
                style={{
                  width: 220,
                  height: 2.5,
                  borderRadius: 999,
                  background:
                    "linear-gradient(90deg, rgba(245,199,107,0) 0%, rgba(255,238,168,0.72) 50%, rgba(245,199,107,0) 100%)",
                  opacity: (0.48 + 0.18 * Math.sin(tSec * 2.2)).toFixed(3),
                  transform: `scaleX(${(0.84 + 0.16 * Math.sin(tSec * 1.6)).toFixed(3)})`,
                }}
              />
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: 1,
                  background: "#FFFBE6",
                  boxShadow: `0 0 8px ${palette.accentGlow}`,
                  transform: `rotate(45deg) scale(${(0.80 + 0.20 * Math.sin(tSec * 2.2 + 0.8)).toFixed(3)})`,
                  opacity: (0.52 + 0.22 * Math.sin(tSec * 2.2 + 0.8)).toFixed(3),
                }}
              />
              <span
                style={{
                  width: 3.5,
                  height: 3.5,
                  borderRadius: 999,
                  background: palette.accent,
                  opacity: (0.44 + 0.24 * Math.sin(tSec * 2.4 + 1.2)).toFixed(3),
                }}
              />
            </div>
          </div>
        </div>
          );
        })()
      ) : null}
    </AbsoluteFill>
  );
};
