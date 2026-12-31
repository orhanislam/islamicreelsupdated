import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { Remotion3DWorldId, RemotionCameraMoveId, RemotionPalette } from "../types";

interface ThreeDWorldStageProps {
  world: Remotion3DWorldId;
  cameraMove: RemotionCameraMoveId;
  palette: RemotionPalette;
  localFrame: number;
  durationInFrames: number;
}

const CameraRig: React.FC<{
  cameraMove: RemotionCameraMoveId;
  progress: number;
  tSec: number;
}> = ({ cameraMove, progress, tSec }) => {
  // Deterministic 3D camera transform applied via group wrapper (Remotion best practice: no useFrame!)
  return null;
};

const SceneContents: React.FC<{
  world: Remotion3DWorldId;
  cameraMove: RemotionCameraMoveId;
  palette: RemotionPalette;
  progress: number;
  tSec: number;
}> = ({ world, cameraMove, palette, progress, tSec }) => {
  const accentColor = palette.accent || "#F5C76B";
  const secondaryColor = palette.accentSecondary || "#34D399";
  const floorColor = palette.isLight ? "#C7B89A" : "#0A1320";
  const stoneColor = palette.isLight ? "#B5A486" : "#18283B";
  const mountainColor = palette.isLight ? "#8C7D65" : "#101E30";

  // Smooth C2 quintic-eased deterministic 3D camera motion + subtle organic cinema breath (zero end-of-beat freeze!)
  const clampedP = Math.min(1, Math.max(0, progress));
  const easedP = clampedP * clampedP * clampedP * (clampedP * (clampedP * 6 - 15) + 10);
  const camBreathY = Math.sin(tSec * 0.72) * 0.045;
  const camBreathX = Math.cos(tSec * 0.48 + 0.4) * 0.055;
  const lanternPulse = 1 + 0.1 * Math.sin(tSec * 3.1) + 0.04 * Math.sin(tSec * 5.7 + 0.9);

  const camZ =
    cameraMove === "dolly_in"
      ? interpolate(easedP, [0, 1], [-1.2, 2.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : cameraMove === "push_reveal"
        ? interpolate(easedP, [0, 1], [1.4, -0.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : Math.sin(tSec * 0.45) * 0.4;

  const camX =
    cameraMove === "orbit_pan_right"
      ? interpolate(easedP, [0, 1], [1.8, -1.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + camBreathX
      : cameraMove === "orbit_pan_left"
        ? interpolate(easedP, [0, 1], [-1.8, 1.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + camBreathX
        : Math.sin(tSec * 0.35) * 0.35;

  const camY =
    cameraMove === "crane_rise"
      ? interpolate(easedP, [0, 1], [0.5, -1.2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + camBreathY
      : Math.sin(tSec * 0.5) * 0.12;

  const rotY =
    cameraMove === "orbit_pan_right"
      ? interpolate(easedP, [0, 1], [-0.14, 0.14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : cameraMove === "orbit_pan_left"
        ? interpolate(easedP, [0, 1], [0.14, -0.14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : Math.sin(tSec * 0.3) * 0.04;

  const rotX =
    cameraMove === "crane_rise"
      ? interpolate(easedP, [0, 1], [0.045, -0.055], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : cameraMove === "dolly_in"
        ? interpolate(easedP, [0, 1], [0.02, -0.015], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : Math.cos(tSec * 0.38) * 0.012;

  // Deterministic 3D floating light motes
  const particles = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        x: ((i * 3.71) % 14) - 7,
        y: ((i * 2.13) % 7) - 1.2,
        z: -((i * 1.97) % 16) - 1.5,
        size: 0.045 + (i % 4) * 0.022,
        speed: 0.35 + (i % 5) * 0.14,
        phase: i * 1.17,
      })),
    [],
  );

  // Perspective floor tile ribs
  const floorLinesZ = [-2, -4, -6, -8, -10, -12, -15, -18];
  const floorLinesX = [-6, -4, -2, 0, 2, 4, 6];

  return (
    <>
      <fog attach="fog" args={[palette.bgOuter, 8, 30]} />
      <ambientLight intensity={palette.isLight ? 0.78 : 0.34} />
      {/* Physically grounded sky-to-ground hemisphere bounce light for deeper 3D pillar & arch modeling */}
      <hemisphereLight
        args={[accentColor, palette.isLight ? "#8C7B62" : "#070E1A", palette.isLight ? 0.55 : 0.42]}
      />
      <directionalLight position={[6, 12, 8]} intensity={1.38} color={accentColor} />
      <directionalLight position={[-7, 6, -9]} intensity={0.48} color={secondaryColor} />

      <group position={[camX, camY, camZ]} rotation={[rotX, rotY, 0]}>
        {/* World-anchored 3D arch & lantern point lights (track 3D architecture during camera pans/dollies) */}
        <pointLight position={[0, 2.2, -5.5]} intensity={3.2 * lanternPulse} distance={18} color={accentColor} />
        <pointLight position={[-5, 3.5, -3]} intensity={1.4 * (0.94 + 0.06 * Math.sin(tSec * 1.9))} distance={14} color={secondaryColor} />

        {/* 1. 3D Perspective Marble/Stone Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.4, -8]}>
          <planeGeometry args={[42, 42]} />
          <meshStandardMaterial color={floorColor} roughness={0.32} metalness={0.55} />
        </mesh>

        {/* Glowing 3D Perspective Floor Grid Lines */}
        {floorLinesZ.map((z, idx) => (
          <mesh key={`fz-${idx}`} position={[0, -2.38, z]}>
            <boxGeometry args={[22, 0.015, 0.02]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.22} />
          </mesh>
        ))}
        {floorLinesX.map((x, idx) => (
          <mesh key={`fx-${idx}`} position={[x, -2.38, -10]}>
            <boxGeometry args={[0.02, 0.015, 22]} />
            <meshBasicMaterial color={accentColor} transparent opacity={0.18} />
          </mesh>
        ))}

        {/* Illuminated 3D Central Pathway */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.36, -6.5]}>
          <planeGeometry args={[2.1, 15]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.45 + 0.08 * Math.sin(tSec * 1.9)}
            transparent
            opacity={0.35}
          />
        </mesh>

        {/* Pass 10: Deterministic C∞ golden floor caustic shimmer bands gliding along central marble pathway */}
        {[0, 1, 2].map((ci) => {
          const cLoop = (((tSec * 0.22 + ci * 0.333) % 1) + 1) % 1;
          const cEnv = Math.sin(cLoop * Math.PI);
          const cAlpha = cEnv * cEnv * 0.22;
          return (
            <mesh key={`caustic-${ci}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.35, -1.5 - cLoop * 12]}>
              <planeGeometry args={[1.95, 0.42]} />
              <meshBasicMaterial color="#FFF6D2" transparent opacity={cAlpha} depthWrite={false} />
            </mesh>
          );
        })}

        {/* Pass 13: Low-poly inlaid octagonal brass floor medallions along central marble walkway (SwiftShader-fast depth cadence) | Pass 15: Low-poly inlaid octagonal golden sanctuary medallions */}
        {[-3.0, -6.0, -9.0].map((mz, mi) => {
          const mBreath = 0.5 + 0.5 * Math.sin(tSec * 1.65 - mi * 0.9);
          return (
            <mesh key={`medallion-${mi}`} rotation={[-Math.PI / 2, 0, Math.PI / 8]} position={[0, -2.345, mz]}>
              <ringGeometry args={[0.38, 0.54, 8]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={0.18 + 0.16 * mBreath}
                depthWrite={false}
              />
            </mesh>
          );
        })}

        {/* Pass 17: Low-poly sculpted brass courtyard walkway lantern bollards with C∞ warm flame breath */}
        {[-2.4, -5.2].map((bz, bi) => {
          const bollardGlow = 0.88 + 0.12 * Math.sin(tSec * 2.9 + bi * 1.6);
          return (
            <React.Fragment key={`bollard-pair-${bi}`}>
              {[-1.55, 1.55].map((bx, sIdx) => (
                <group key={`bollard-${bi}-${sIdx}`} position={[bx, -2.4, bz]}>
                  <mesh position={[0, 0.24, 0]}>
                    <cylinderGeometry args={[0.10, 0.14, 0.48, 6]} />
                    <meshStandardMaterial color={stoneColor} roughness={0.48} metalness={0.32} />
                  </mesh>
                  <mesh position={[0, 0.58, 0]}>
                    <cylinderGeometry args={[0.09, 0.08, 0.22, 6]} />
                    <meshStandardMaterial
                      color="#FFF5D4"
                      emissive={accentColor}
                      emissiveIntensity={1.15 * bollardGlow}
                      roughness={0.2}
                    />
                  </mesh>
                  <mesh position={[0, 0.74, 0]}>
                    <coneGeometry args={[0.13, 0.14, 6]} />
                    <meshStandardMaterial color={accentColor} metalness={0.78} roughness={0.25} />
                  </mesh>
                </group>
              ))}
            </React.Fragment>
          );
        })}

        {/* Pass 31: Low-poly carved travertine sanctuary colonnade lantern obelisks with C∞ warm amber breath */}
        {[-2.35, 2.35].map((ox, oi) => {
          const obGlow = 0.90 + 0.14 * Math.sin(tSec * 2.5 + oi * 1.8);
          return (
            <group key={`pass31-obelisk-${oi}`} position={[ox, -2.4, -3.8]}>
              <mesh position={[0, 0.55, 0]}>
                <cylinderGeometry args={[0.11, 0.16, 1.1, 6]} />
                <meshStandardMaterial color={stoneColor} roughness={0.44} metalness={0.30} />
              </mesh>
              <mesh position={[0, 1.24, 0]}>
                <cylinderGeometry args={[0.10, 0.085, 0.28, 6]} />
                <meshStandardMaterial
                  color="#FFF6D6"
                  emissive={accentColor}
                  emissiveIntensity={1.18 * obGlow}
                  roughness={0.18}
                />
              </mesh>
              <mesh position={[0, 1.46, 0]}>
                <coneGeometry args={[0.14, 0.18, 6]} />
                <meshStandardMaterial color={accentColor} metalness={0.82} roughness={0.22} />
              </mesh>
            </group>
          );
        })}

        {/* Pass 34: Low-poly carved Damascus archway brass suspension finials & warm sanctuary meridian halo ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.338, -4.4]}>
          <ringGeometry args={[1.05, 1.18, 12]} />
          <meshBasicMaterial
            color={accentColor}
            transparent
            opacity={0.14 + 0.08 * Math.sin(tSec * 1.45)}
            depthWrite={false}
          />
        </mesh>
        {[-2.85, 2.85].map((fx, fi) => {
          const fBreath = 0.90 + 0.10 * Math.sin(tSec * 2.4 + fi * 1.5);
          return (
            <group key={`pass34-damascus-finial-${fi}`} position={[fx, -2.4, -5.8]}>
              <mesh position={[0, 0.72, 0]}>
                <cylinderGeometry args={[0.09, 0.14, 1.44, 6]} />
                <meshStandardMaterial color={stoneColor} roughness={0.44} metalness={0.30} />
              </mesh>
              <mesh position={[0, 1.54, 0]}>
                <octahedronGeometry args={[0.13, 0]} />
                <meshStandardMaterial
                  color="#FFF6D6"
                  emissive={accentColor}
                  emissiveIntensity={1.10 * fBreath}
                  metalness={0.78}
                  roughness={0.22}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 37: Low-poly suspended emerald-brass sanctuary qandils with gentle C∞ pendulum breath */}
        {[-1.95, 1.95].map((qx, qi) => {
          const swayZ = Math.sin(tSec * 1.18 + qi * 1.6) * 0.045;
          const qGlow = 0.88 + 0.14 * Math.sin(tSec * 2.5 + qi * 1.3);
          return (
            <group key={`pass37-emerald-qandil-${qi}`} position={[qx, 1.65, -4.8]} rotation={[0, 0, swayZ]}>
              <mesh position={[0, -0.34, 0]}>
                <cylinderGeometry args={[0.014, 0.014, 0.68, 5]} />
                <meshStandardMaterial color="#D97706" metalness={0.84} roughness={0.22} />
              </mesh>
              <mesh position={[0, -0.78, 0]}>
                <octahedronGeometry args={[0.16, 0]} />
                <meshStandardMaterial
                  color="#34D399"
                  emissive="#10B981"
                  emissiveIntensity={0.95 * qGlow}
                  metalness={0.35}
                  roughness={0.22}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 40: Low-poly suspended brass-and-sapphire sanctuary meridian rings with C∞ orbital breath */}
        {[-2.08, 2.08].map((mx, mi) => {
          const orbYaw = Math.sin(tSec * 0.95 + mi * 1.7) * 0.28;
          const mGlow = 0.86 + 0.14 * Math.sin(tSec * 2.4 + mi * 1.5);
          return (
            <group key={`pass40-meridian-ring-${mi}`} position={[mx, 2.15, -5.5]} rotation={[0.18, orbYaw, 0]}>
              <mesh>
                <torusGeometry args={[0.24, 0.022, 6, 16]} />
                <meshStandardMaterial
                  color="#F5C76B"
                  emissive="#D97706"
                  emissiveIntensity={0.62 * mGlow}
                  metalness={0.86}
                  roughness={0.22}
                />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.085, 0]} />
                <meshStandardMaterial
                  color="#93C5FD"
                  emissive="#3B82F6"
                  emissiveIntensity={0.96 * mGlow}
                  metalness={0.38}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 42: Low-poly suspended jade-and-gold courtyard mishkat arch rings with C∞ harmonic sway */}
        {[-2.48, 2.48].map((jx, ji) => {
          const jSway = Math.sin(tSec * 1.05 + ji * 1.9) * 0.22;
          const jGlow = 0.86 + 0.14 * Math.sin(tSec * 2.5 + ji * 1.4);
          return (
            <group key={`pass42-jade-mishkat-ring-${ji}`} position={[jx, 1.82, -6.2]} rotation={[0.14, jSway, 0]}>
              <mesh>
                <torusGeometry args={[0.20, 0.020, 6, 16]} />
                <meshStandardMaterial
                  color="#F5C76B"
                  emissive="#D99A2E"
                  emissiveIntensity={0.58 * jGlow}
                  metalness={0.86}
                  roughness={0.22}
                />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.078, 0]} />
                <meshStandardMaterial
                  color="#6EE7B7"
                  emissive="#10B981"
                  emissiveIntensity={0.94 * jGlow}
                  metalness={0.36}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 44: Low-poly suspended Bukhara turquoise-and-gold octagonal dome crown lantern rings with C∞ harmonic sway */}
        {[-2.86, 2.86].map((bx, bi) => {
          const bSway = Math.sin(tSec * 0.98 + bi * 2.1) * 0.20;
          const bGlow = 0.86 + 0.14 * Math.sin(tSec * 2.4 + bi * 1.5);
          return (
            <group key={`pass44-bukhara-dome-ring-${bi}`} position={[bx, 2.12, -6.9]} rotation={[0.12, bSway, 0]}>
              <mesh>
                <torusGeometry args={[0.21, 0.020, 6, 16]} />
                <meshStandardMaterial
                  color="#2DD4BF"
                  emissive="#0D9488"
                  emissiveIntensity={0.62 * bGlow}
                  metalness={0.78}
                  roughness={0.22}
                />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.080, 0]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#D97706"
                  emissiveIntensity={0.92 * bGlow}
                  metalness={0.42}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 44: Symmetrical low-poly brass-and-emerald sanctuary courtyard fanous octagrams with C∞ gentle sway */}
        {[-1.56, 1.56].map((fx, fi) => {
          const swayZ = Math.sin(tSec * 1.05 + fi * 1.9) * 0.06;
          const fGlow = 0.85 + 0.15 * Math.sin(tSec * 2.5 + fi * 1.4);
          return (
            <group key={`pass44-emerald-fanous-${fi}`} position={[fx, 1.72, -4.65]} rotation={[0, 0, swayZ]}>
              <mesh position={[0, 0.14, 0]}>
                <coneGeometry args={[0.12, 0.14, 8]} />
                <meshStandardMaterial color="#D9A441" metalness={0.86} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.13, 0]} />
                <meshStandardMaterial
                  color="#6EE7B7"
                  emissive="#10B981"
                  emissiveIntensity={0.94 * fGlow}
                  metalness={0.32}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 45: Symmetrical low-poly pierced-brass Cordoba crescent sanctuary qandils with C∞ pendulum sway */}
        {[-2.18, 2.18].map((cx3, ci3) => {
          const cSway = Math.sin(tSec * 1.18 + ci3 * 1.7) * 0.055;
          const cGlow = 0.86 + 0.14 * Math.sin(tSec * 2.35 + ci3 * 1.5);
          return (
            <group key={`pass45-cordoba-qandil-${ci3}`} position={[cx3, 2.08, -5.05]} rotation={[0, 0, cSway]}>
              <mesh position={[0, 0.16, 0]}>
                <coneGeometry args={[0.11, 0.13, 8]} />
                <meshStandardMaterial color="#B45309" metalness={0.86} roughness={0.22} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.115, 8, 8]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#F59E0B"
                  emissiveIntensity={0.96 * cGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {(() => {
          const midLanternKey = `${world}:${cameraMove}:${palette.accent || ""}`;
          const midLanternSlot = Math.abs(midLanternKey.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 47)) % 11;
          return (
            <>
        {/* Pass 47: Low-poly suspended Cordoba alabaster-and-bronze horseshoe sanctuary sconces with C∞ pendulum breath */}
        {midLanternSlot === 0 && [-2.62, 2.62].map((cx3, ci) => {
          const cSway = Math.sin(tSec * 0.98 + ci * 1.7) * 0.18;
          const cGlow = 0.88 + 0.12 * Math.sin(tSec * 2.4 + ci * 1.5);
          return (
            <group key={`pass47-cordoba-alabaster-sconce-${ci}`} position={[cx3, 1.96, -6.8]} rotation={[0.12, cSway, 0]}>
              <mesh>
                <torusGeometry args={[0.18, 0.018, 6, 16]} />
                <meshStandardMaterial
                  color="#D97706"
                  emissive="#B45309"
                  emissiveIntensity={0.56 * cGlow}
                  metalness={0.84}
                  roughness={0.24}
                />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.072, 0]} />
                <meshStandardMaterial
                  color="#FEF3C7"
                  emissive="#F5C76B"
                  emissiveIntensity={0.96 * cGlow}
                  metalness={0.28}
                  roughness={0.20}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 47: Symmetrical low-poly pierced-bronze Qarawiyyin octagonal sanctuary fanous lanterns with C∞ gentle sway */}
        {midLanternSlot === 1 && [-2.42, 2.42].map((qx4, qi4) => {
          const qSway = Math.sin(tSec * 1.12 + qi4 * 1.8) * 0.052;
          const qGlow = 0.85 + 0.15 * Math.sin(tSec * 2.45 + qi4 * 1.6);
          return (
            <group key={`pass47-qarawiyyin-fanous-${qi4}`} position={[qx4, 1.92, -5.35]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <coneGeometry args={[0.105, 0.125, 8]} />
                <meshStandardMaterial color="#92400E" metalness={0.86} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.12, 0]} />
                <meshStandardMaterial
                  color="#2DD4BF"
                  emissive="#0F766E"
                  emissiveIntensity={0.95 * qGlow}
                  metalness={0.30}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 48: Low-poly suspended Fez emerald-and-brass octagonal sanctuary qandils with C∞ pendulum breath */}
        {midLanternSlot === 2 && [-2.36, 2.36].map((fx4, fi4) => {
          const fSway = Math.sin(tSec * 1.02 + fi4 * 1.8) * 0.16;
          const fGlow = 0.88 + 0.12 * Math.sin(tSec * 2.45 + fi4 * 1.4);
          return (
            <group key={`pass48-fez-emerald-qandil-${fi4}`} position={[fx4, 2.02, -5.85]} rotation={[0.10, fSway, 0]}>
              <mesh>
                <torusGeometry args={[0.17, 0.017, 6, 16]} />
                <meshStandardMaterial
                  color="#F5C76B"
                  emissive="#B45309"
                  emissiveIntensity={0.56 * fGlow}
                  metalness={0.86}
                  roughness={0.22}
                />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.074, 0]} />
                <meshStandardMaterial
                  color="#6EE7B7"
                  emissive="#10B981"
                  emissiveIntensity={0.96 * fGlow}
                  metalness={0.30}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 49: Symmetrical low-poly Alhambra pierced-amber sanctuary qandil pendants with C∞ gentle pendulum sway */}
        {midLanternSlot === 3 && [-2.58, 2.58].map((ax9, ai9) => {
          const aSway = Math.sin(tSec * 1.08 + ai9 * 1.7 + 0.5) * 0.048;
          const aGlow = 0.86 + 0.14 * Math.sin(tSec * 2.35 + ai9 * 1.5);
          return (
            <group key={`pass49-alhambra-qandil-${ai9}`} position={[ax9, 1.84, -5.65]} rotation={[0, 0, aSway]}>
              <mesh position={[0, 0.14, 0]}>
                <coneGeometry args={[0.10, 0.12, 6]} />
                <meshStandardMaterial color="#B45309" metalness={0.86} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.115, 0]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#FBBF24"
                  emissiveIntensity={0.96 * aGlow}
                  metalness={0.28}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 50: Symmetrical low-poly Alhambra cobalt-and-gold hexagonal sanctuary qandils with C∞ pendulum sway */}
        {midLanternSlot === 4 && [-1.96, 1.96].map((ax5, ai5) => {
          const aSway = Math.sin(tSec * 1.06 + ai5 * 1.9) * 0.048;
          const aGlow = 0.85 + 0.15 * Math.sin(tSec * 2.35 + ai5 * 1.7);
          return (
            <group key={`pass50-alhambra-qandil-${ai5}`} position={[ax5, 2.06, -4.85]} rotation={[0, 0, aSway]}>
              <mesh position={[0, 0.14, 0]}>
                <coneGeometry args={[0.095, 0.115, 6]} />
                <meshStandardMaterial color="#D97706" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.115, 0]} />
                <meshStandardMaterial
                  color="#60A5FA"
                  emissive="#1D4ED8"
                  emissiveIntensity={0.96 * aGlow}
                  metalness={0.28}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 52: Symmetrical low-poly Cairo Sultan Hassan amber-gold enamelled sanctuary qandils with C∞ pendulum sway */}
        {midLanternSlot === 5 && [-2.42, 2.42].map((sx52, si52) => {
          const sSway = Math.sin(tSec * 0.98 + si52 * 2.1) * 0.044;
          const sGlow = 0.86 + 0.14 * Math.sin(tSec * 2.25 + si52 * 1.5);
          return (
            <group key={`pass52-sultan-hassan-qandil-${si52}`} position={[sx52, 2.18, -5.65]} rotation={[0, 0, sSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.065, 0.105, 0.13, 6]} />
                <meshStandardMaterial color="#D97706" metalness={0.86} roughness={0.22} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.105, 0.072, 0.19, 6]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#F59E0B"
                  emissiveIntensity={0.98 * sGlow}
                  metalness={0.22}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 50: Symmetrical low-poly Qayrawan pierced-bronze sanctuary chandelier pendants with C∞ gentle pendulum sway */}
        {midLanternSlot === 6 && [-2.82, 2.82].map((qx0, qi0) => {
          const qSway = Math.sin(tSec * 1.04 + qi0 * 1.8 + 0.6) * 0.046;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.25 + qi0 * 1.6);
          return (
            <group key={`pass50-qayrawan-chandelier-${qi0}`} position={[qx0, 1.92, -6.05]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.12, 0]}>
                <torusGeometry args={[0.11, 0.018, 6, 12]} />
                <meshStandardMaterial color="#B47B22" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.105, 0]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#F59E0B"
                  emissiveIntensity={0.94 * qGlow}
                  metalness={0.24}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 53: Symmetrical low-poly Qayrawan amber-jade hexagonal minaret qandils with C∞ pendulum sway */}
        {midLanternSlot === 7 && [-2.58, 2.58].map((qx53, qi53) => {
          const qSway = Math.sin(tSec * 0.94 + qi53 * 2.3) * 0.042;
          const qGlow = 0.85 + 0.15 * Math.sin(tSec * 2.18 + qi53 * 1.7);
          return (
            <group key={`pass53-qayrawan-qandil-${qi53}`} position={[qx53, 2.24, -5.85]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.062, 0.102, 0.12, 6]} />
                <meshStandardMaterial color="#B45309" metalness={0.86} roughness={0.22} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.102, 0.070, 0.19, 6]} />
                <meshStandardMaterial
                  color="#5EEAD4"
                  emissive="#14B8A6"
                  emissiveIntensity={0.94 * qGlow}
                  metalness={0.24}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 54: Symmetrical low-poly Medina brass crescent qandil pendants with Konya turquoise-gold C∞ sway */}
        {midLanternSlot === 8 && [-2.62, 2.62].map((mx4, mi4) => {
          const mSway = Math.sin(tSec * 0.96 + mi4 * 2.0 + 0.4) * 0.042;
          const mGlow = 0.86 + 0.14 * Math.sin(tSec * 2.15 + mi4 * 1.5);
          return (
            <group key={`pass54-medina-crescent-qandil-${mi4}`} position={[mx4, 2.06, -5.85]} rotation={[0, 0, mSway]}>
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.058, 0.096, 0.12, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.102, 0]} />
                <meshStandardMaterial
                  color="#99F6E4"
                  emissive="#14B8A6"
                  emissiveIntensity={0.92 * mGlow}
                  metalness={0.22}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 54: Symmetrical low-poly Iznik turquoise-cobalt & gold sanctuary qandil pendants with C∞ gentle pendulum sway */}
        {midLanternSlot === 9 && [-2.14, 2.14].map((ix54, ii54) => {
          const iSway = Math.sin(tSec * 0.96 + ii54 * 1.9 + 0.4) * 0.042;
          const iGlow = 0.86 + 0.14 * Math.sin(tSec * 2.18 + ii54 * 1.7);
          return (
            <group key={`pass54-iznik-qandil-${ii54}`} position={[ix54, 2.06, -5.85]} rotation={[0, 0, iSway]}>
              <mesh position={[0, 0.13, 0]}>
                <cylinderGeometry args={[0.058, 0.092, 0.12, 6]} />
                <meshStandardMaterial color="#1D4ED8" metalness={0.62} roughness={0.24} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.098, 0]} />
                <meshStandardMaterial
                  color="#5EEAD4"
                  emissive="#2DD4BF"
                  emissiveIntensity={0.92 * iGlow}
                  metalness={0.28}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 53: Symmetrical low-poly Cordoba Mezquita pierced bronze star chandeliers with C∞ pendulum sway */}
        {midLanternSlot === 10 && [-2.68, 2.68].map((cx53, ci53) => {
          const cSway = Math.sin(tSec * 0.94 + ci53 * 2.2) * 0.042;
          const cGlow = 0.86 + 0.14 * Math.sin(tSec * 2.15 + ci53 * 1.4);
          return (
            <group key={`pass53-cordoba-chandelier-${ci53}`} position={[cx53, 2.26, -5.95]} rotation={[0, 0, cSway]}>
              <mesh position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.048, 0.125, 0.10, 6]} />
                <meshStandardMaterial color="#B45309" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <torusGeometry args={[0.135, 0.024, 6, 8]} />
                <meshStandardMaterial
                  color="#FEF08A"
                  emissive="#F59E0B"
                  emissiveIntensity={0.96 * cGlow}
                  metalness={0.34}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

            </>
          );
        })()}

        {(() => {
          const outerLanternKey = `${world}:${cameraMove}:${palette.accent || ""}`;
          const outerLanternSlot = Math.abs(outerLanternKey.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 65)) % 41;
          return (
            <>
        {/* Pass 58: Symmetrical low-poly Al-Quds pierced-brass & olive-glass sanctuary qandil lanterns with C∞ pendulum sway */}
        {outerLanternSlot === 0 && [-2.42, 2.42].map((ax58, ai58) => {
          const qSway = Math.sin(tSec * 0.92 + ai58 * 2.1) * 0.040;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.10 + ai58 * 1.5);
          return (
            <group key={`pass58-alquds-qandil-${ai58}`} position={[ax58, 2.34, -6.25]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.095, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.125, 0]} />
                <meshStandardMaterial
                  color="#BEF264"
                  emissive="#65A30D"
                  emissiveIntensity={0.94 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 59: Symmetrical low-poly Tlemcen pierced-bronze & turquoise-glass sanctuary qandil lanterns with C∞ pendulum sway */}
        {outerLanternSlot === 1 && [-2.52, 2.52].map((tx59, ti59) => {
          const qSway = Math.sin(tSec * 0.94 + ti59 * 2.2) * 0.042;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.14 + ti59 * 1.6);
          return (
            <group key={`pass59-tlemcen-qandil-${ti59}`} position={[tx59, 2.38, -6.38]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.095, 0.11, 6]} />
                <meshStandardMaterial color="#C9963B" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#5EEAD4"
                  emissive="#0D9488"
                  emissiveIntensity={0.94 * qGlow}
                  metalness={0.28}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 60: Symmetrical low-poly Edirne Selimiye pierced-brass & turquoise-glass tulip qandil lanterns with C∞ pendulum sway */}
        {outerLanternSlot === 2 && [-2.56, 2.56].map((ex60, ei60) => {
          const eSway = Math.sin(tSec * 0.90 + ei60 * 2.0 + 0.3) * 0.038;
          const eGlow = 0.86 + 0.14 * Math.sin(tSec * 2.12 + ei60 * 1.6);
          return (
            <group key={`pass60-edirne-tulip-qandil-${ei60}`} position={[ex60, 2.40, -6.45]} rotation={[0, 0, eSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.044, 0.098, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#5EEAD4"
                  emissive="#14B8A6"
                  emissiveIntensity={0.95 * eGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 61: Symmetrical low-poly Tlemcen horseshoe-brass & honey-glass sanctuary qandil lanterns with C∞ pendulum sway */}
        {outerLanternSlot === 3 && [-2.58, 2.58].map((tx61, ti61) => {
          const qSway = Math.sin(tSec * 0.88 + ti61 * 2.2) * 0.038;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.05 + ti61 * 1.4);
          return (
            <group key={`pass61-tlemcen-qandil-${ti61}`} position={[tx61, 2.28, -6.48]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.040, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.122, 0]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#D97706"
                  emissiveIntensity={0.96 * qGlow}
                  metalness={0.24}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 62: Symmetrical low-poly Marrakech Koutoubia pierced-brass & saffron-glass sanctuary qandil lanterns with C∞ pendulum sway */}
        {outerLanternSlot === 4 && [-2.74, 2.74].map((mx62, mi62) => {
          const kSway = Math.sin(tSec * 0.86 + mi62 * 2.1 + 0.5) * 0.036;
          const kGlow = 0.86 + 0.14 * Math.sin(tSec * 2.08 + mi62 * 1.5);
          return (
            <group key={`pass62-marrakech-koutoubia-qandil-${mi62}`} position={[mx62, 2.52, -6.68]} rotation={[0, 0, kSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.094, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.124, 0]} />
                <meshStandardMaterial
                  color="#FDBA74"
                  emissive="#EA580C"
                  emissiveIntensity={0.96 * kGlow}
                  metalness={0.24}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 60: Symmetrical low-poly Tabriz pierced-bronze & cobalt-sapphire sanctuary qandil lanterns with C∞ pendulum sway */}
        {outerLanternSlot === 5 && [-2.58, 2.58].map((tx60, ti60) => {
          const qSway = Math.sin(tSec * 0.92 + ti60 * 2.3) * 0.040;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.18 + ti60 * 1.7);
          return (
            <group key={`pass60-tabriz-qandil-${ti60}`} position={[tx60, 2.40, -6.54]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.095, 0.11, 6]} />
                <meshStandardMaterial color="#C9963B" metalness={0.88} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#60A5FA"
                  emissive="#1D4ED8"
                  emissiveIntensity={0.96 * qGlow}
                  metalness={0.30}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 64: Symmetrical low-poly Yazd pierced-copper & turquoise-glass badgir qandil lanterns with C∞ pendulum sway */}
        {outerLanternSlot === 6 && [-2.64, 2.64].map((yx62, yi62) => {
          const qSway = Math.sin(tSec * 0.86 + yi62 * 2.1) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.08 + yi62 * 1.5);
          return (
            <group key={`pass64-yazd-qandil-${yi62}`} position={[yx62, 2.24, -6.54]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.040, 0.090, 0.11, 6]} />
                <meshStandardMaterial color="#C48A56" metalness={0.68} roughness={0.26} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.124, 0]} />
                <meshStandardMaterial
                  color="#5EEAD4"
                  emissive="#0D9488"
                  emissiveIntensity={0.96 * qGlow}
                  metalness={0.24}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 65: Symmetrical low-poly Multan pierced-brass & Kashigari cobalt-glass sanctuary qandil lanterns with C∞ pendulum sway */}
        {outerLanternSlot === 7 && [-2.70, 2.70].map((mx65, mi65) => {
          const qSway = Math.sin(tSec * 0.84 + mi65 * 2.2) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.04 + mi65 * 1.6);
          return (
            <group key={`pass65-multan-qandil-${mi65}`} position={[mx65, 2.26, -6.60]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.040, 0.090, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.74} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#60A5FA"
                  emissive="#1D4ED8"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 66: Symmetrical low-poly Seville pierced-bronze & amber-gold Giralda qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 8 && [-2.62, 2.62].map((sx65, si65) => {
          const qSway = Math.sin(tSec * 0.88 + si65 * 2.15) * 0.038;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.10 + si65 * 1.55);
          return (
            <group key={`pass65-seville-giralda-qandil-${si65}`} position={[sx65, 2.30, -6.52]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.094, 0.11, 6]} />
                <meshStandardMaterial color="#B45309" metalness={0.82} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#D97706"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 67: Symmetrical low-poly Zanzibar pierced-brass & emerald-amber coral qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 9 && [-2.66, 2.66].map((zx67, zi67) => {
          const qSway = Math.sin(tSec * 0.86 + zi67 * 2.18) * 0.037;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.08 + zi67 * 1.58);
          return (
            <group key={`pass67-zanzibar-coral-qandil-${zi67}`} position={[zx67, 2.28, -6.56]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.78} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#5EEAD4"
                  emissive="#0D9488"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 68: Symmetrical low-poly Sivas pierced-brass & Gok Medrese turquoise-glass sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 10 && [-2.70, 2.70].map((sx68, si68) => {
          const qSway = Math.sin(tSec * 0.82 + si68 * 2.15) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.02 + si68 * 1.55);
          return (
            <group key={`pass68-sivas-qandil-${si68}`} position={[sx68, 2.28, -6.62]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.040, 0.090, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.76} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#2DD4BF"
                  emissive="#0D9488"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 69: Symmetrical low-poly Kilwa pierced-brass & sea-emerald coral-dome qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 11 && [-2.66, 2.66].map((kx69, ki69) => {
          const qSway = Math.sin(tSec * 0.85 + ki69 * 2.18) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.06 + ki69 * 1.58);
          return (
            <group key={`pass69-kilwa-coral-qandil-${ki69}`} position={[kx69, 2.28, -6.58]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.78} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#6EE7B7"
                  emissive="#059669"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 70: Symmetrical low-poly Tunis Zaytuna pierced-brass & amber-emerald courtyard qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 12 && [-2.68, 2.68].map((tx70, ti70) => {
          const qSway = Math.sin(tSec * 0.84 + ti70 * 2.16) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.04 + ti70 * 1.56);
          return (
            <group key={`pass70-tunis-zaytuna-qandil-${ti70}`} position={[tx70, 2.28, -6.60]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.78} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#D97706"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 71: Symmetrical low-poly Meknes pierced-brass & Bab Mansour emerald-zellij sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 13 && [-2.72, 2.72].map((sx70, si70) => {
          const qSway = Math.sin(tSec * 0.80 + si70 * 2.18) * 0.035;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 1.98 + si70 * 1.52);
          return (
            <group key={`pass71-meknes-qandil-${si70}`} position={[sx70, 2.30, -6.64]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.040, 0.090, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.78} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#34D399"
                  emissive="#059669"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 72: Symmetrical low-poly Nablus pierced-brass & olive-emerald glass sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 14 && [-2.70, 2.70].map((nx72, ni72) => {
          const qSway = Math.sin(tSec * 0.82 + ni72 * 2.16) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.00 + ni72 * 1.54);
          return (
            <group key={`pass72-nablus-olive-qandil-${ni72}`} position={[nx72, 2.30, -6.62]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.78} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#A3E635"
                  emissive="#4D7C0F"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 73: Symmetrical low-poly Tetouan Andalusian pierced-brass & turquoise-zellij sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 15 && [-2.74, 2.74].map((tx73, ti73) => {
          const qSway = Math.sin(tSec * 0.82 + ti73 * 2.20) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.00 + ti73 * 1.54);
          return (
            <group key={`pass73-tetouan-qandil-${ti73}`} position={[tx73, 2.32, -6.66]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.80} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#5EEAD4"
                  emissive="#0D9488"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 74: Symmetrical low-poly Sfax Aghlabid pierced-brass & amber-glass courtyard qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 16 && [-2.76, 2.76].map((sx74, si74) => {
          const qSway = Math.sin(tSec * 0.82 + si74 * 2.22) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.00 + si74 * 1.56);
          return (
            <group key={`pass74-sfax-qandil-${si74}`} position={[sx74, 2.34, -6.68]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.80} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.126, 0]} />
                <meshStandardMaterial
                  color="#FDE68A"
                  emissive="#D97706"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.26}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 75: Symmetrical low-poly Sheki carved-walnut & jewel-glass shebeke sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 17 && [-2.78, 2.78].map((sx75, si75) => {
          const qSway = Math.sin(tSec * 0.80 + si75 * 2.24) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.02 + si75 * 1.56);
          return (
            <group key={`pass75-sheki-qandil-${si75}`} position={[sx75, 2.34, -6.70]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.82} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#2DD4BF"
                  emissive="#14B8A6"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 76: Symmetrical low-poly Thatta sandstone & cobalt-turquoise glazed kashi sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 18 && [-2.80, 2.80].map((tx76, ti76) => {
          const qSway = Math.sin(tSec * 0.80 + ti76 * 2.26) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.02 + ti76 * 1.58);
          return (
            <group key={`pass76-thatta-qandil-${ti76}`} position={[tx76, 2.34, -6.72]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.82} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#06B6D4"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 77: Symmetrical low-poly Bijapur pierced-brass & emerald-amber dome qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 19 && [-2.82, 2.82].map((bx77, bi77) => {
          const qSway = Math.sin(tSec * 0.80 + bi77 * 2.28) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.02 + bi77 * 1.60);
          return (
            <group key={`pass77-bijapur-qandil-${bi77}`} position={[bx77, 2.34, -6.74]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.82} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#34D399"
                  emissive="#10B981"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 78: Symmetrical low-poly Golconda granite & emerald-gold glazed sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 20 && [-2.80, 2.80].map((gx78, gi78) => {
          const qSway = Math.sin(tSec * 0.80 + gi78 * 2.28) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.04 + gi78 * 1.60);
          return (
            <group key={`pass78-golconda-qandil-${gi78}`} position={[gx78, 2.34, -6.72]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#D9A441" metalness={0.82} roughness={0.20} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#34D399"
                  emissive="#10B981"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 79: Symmetrical low-poly Mombasa Swahili coral-stone & ocean-turquoise glazed sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 21 && [-2.82, 2.82].map((mx79, mi79) => {
          const qSway = Math.sin(tSec * 0.82 + mi79 * 2.30) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.06 + mi79 * 1.62);
          return (
            <group key={`pass79-mombasa-qandil-${mi79}`} position={[mx79, 2.36, -6.74]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#D6C5A9" metalness={0.42} roughness={0.34} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#2DD4BF"
                  emissive="#0D9488"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 81: Symmetrical low-poly Essaouira sandstone & Atlantic-sapphire glazed sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 23 && [-2.84, 2.84].map((ex81, ei81) => {
          const qSway = Math.sin(tSec * 0.82 + ei81 * 2.34) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.08 + ei81 * 1.66);
          return (
            <group key={`pass81-essaouira-qandil-${ei81}`} position={[ex81, 2.36, -6.74]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#D4A373" metalness={0.44} roughness={0.32} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#0284C7"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 80: Symmetrical low-poly Taza pierced-bronze & amber-turquoise sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 22 && [-2.80, 2.80].map((tx80, ti80) => {
          const qSway = Math.sin(tSec * 0.80 + ti80 * 2.28) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.06 + ti80 * 1.60);
          return (
            <group key={`pass80-taza-qandil-${ti80}`} position={[tx80, 2.34, -6.70]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.094, 0.11, 6]} />
                <meshStandardMaterial color="#B45309" metalness={0.86} roughness={0.18} />
              </mesh>
              <mesh>
                <coneGeometry args={[0.148, 0.21, 8]} />
                <meshStandardMaterial
                  color="#F5C76B"
                  emissive="#D97706"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.48}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 82: Symmetrical low-poly Malacca carved-teak & sea-jade glazed sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot; Pass 84 removed duplicate slot-23 Z-fighting copy) */}
        {outerLanternSlot === 24 && [-2.84, 2.84].map((mx82, mi82) => {
          const qSway = Math.sin(tSec * 0.84 + mi82 * 2.34) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.08 + mi82 * 1.66);
          return (
            <group key={`pass82-malacca-qandil-${mi82}`} position={[mx82, 2.38, -6.76]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#724626" metalness={0.38} roughness={0.36} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.128, 0]} />
                <meshStandardMaterial
                  color="#34D399"
                  emissive="#10B981"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 87: Symmetrical low-poly Jaunpur Atala carved-sandstone & gilded-brass sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 29 && [-2.90, 2.90].map((jx87, ji87) => {
          const qSway = Math.sin(tSec * 0.86 + ji87 * 2.36) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.12 + ji87 * 1.68);
          return (
            <group key={`pass87-jaunpur-qandil-${ji87}`} position={[jx87, 2.40, -6.80]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#B47E52" metalness={0.44} roughness={0.34} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.132, 0]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#D97706"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.32}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 91: Symmetrical low-poly Mandu red-sandstone & pierced-brass sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 33 && [-2.92, 2.92].map((mx91, mi91) => {
          const qSway = Math.sin(tSec * 0.84 + mi91 * 2.40) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.14 + mi91 * 1.70);
          return (
            <group key={`pass91-mandu-qandil-${mi91}`} position={[mx91, 2.42, -6.82]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#99382E" metalness={0.42} roughness={0.32} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.134, 0]} />
                <meshStandardMaterial
                  color="#B91C1C"
                  emissive="#F5C76B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.48}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 93: Symmetrical low-poly Gulbarga Deccan basalt & pierced-emerald sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 35 && [-2.94, 2.94].map((gx93, gi93) => {
          const qSway = Math.sin(tSec * 0.85 + gi93 * 2.42) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.16 + gi93 * 1.72);
          return (
            <group key={`pass93-gulbarga-qandil-${gi93}`} position={[gx93, 2.44, -6.84]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#605448" metalness={0.44} roughness={0.30} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.135, 0]} />
                <meshStandardMaterial
                  color="#0F766E"
                  emissive="#F5C76B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.48}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 95: Symmetrical low-poly Hebron cobalt-glass & pierced-brass sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 37 && [-2.96, 2.96].map((hx95, hi95) => {
          const qSway = Math.sin(tSec * 0.86 + hi95 * 2.44) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.18 + hi95 * 1.74);
          return (
            <group key={`pass95-hebron-qandil-${hi95}`} position={[hx95, 2.46, -6.86]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#E2D8C6" metalness={0.34} roughness={0.32} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.136, 0]} />
                <meshStandardMaterial
                  color="#1D4ED8"
                  emissive="#F5C76B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.48}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 96: Symmetrical low-poly Alanya Kızıl Kule terracotta-brick & pierced-brass sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 38 && [-2.97, 2.97].map((ax96, ai96) => {
          const qSway = Math.sin(tSec * 0.86 + ai96 * 2.46) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.20 + ai96 * 1.76);
          return (
            <group key={`pass96-alanya-qandil-${ai96}`} position={[ax96, 2.46, -6.88]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#B4532A" metalness={0.34} roughness={0.32} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.136, 0]} />
                <meshStandardMaterial
                  color="#C2410C"
                  emissive="#F5C76B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.48}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 97: Symmetrical low-poly Hyderabad Charminar jade-enamel & pierced-brass sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 39 && [-2.96, 2.96].map((hx97, hi97) => {
          const qSway = Math.sin(tSec * 0.87 + hi97 * 2.46) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.20 + hi97 * 1.76);
          return (
            <group key={`pass97-hyderabad-qandil-${hi97}`} position={[hx97, 2.46, -6.86]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#E8DECC" metalness={0.34} roughness={0.32} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.136, 0]} />
                <meshStandardMaterial
                  color="#0F766E"
                  emissive="#F5C76B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.48}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 98: Symmetrical low-poly Elbasan Xhamia Mbret carved walnut & pierced-brass emerald sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 40 && [-2.98, 2.98].map((ex98, ei98) => {
          const qSway = Math.sin(tSec * 0.87 + ei98 * 2.48) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.22 + ei98 * 1.78);
          return (
            <group key={`pass98-elbasan-qandil-${ei98}`} position={[ex98, 2.46, -6.90]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#683A1C" metalness={0.34} roughness={0.32} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.136, 0]} />
                <meshStandardMaterial
                  color="#047857"
                  emissive="#F5C76B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.48}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 86: Symmetrical low-poly Kutahya cobalt-ceramic & brass sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 28 && [-2.82, 2.82].map((ax86, ai86) => {
          const qSway = Math.sin(tSec * 0.80 + ai86 * 2.38) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.12 + ai86 * 1.66);
          return (
            <group key={`pass86-kutahya-qandil-${ai86}`} position={[ax86, 2.34, -6.72]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.094, 0.11, 6]} />
                <meshStandardMaterial color="#1E3A8A" metalness={0.62} roughness={0.18} />
              </mesh>
              <mesh>
                <coneGeometry args={[0.148, 0.21, 8]} />
                <meshStandardMaterial
                  color="#38BDF8"
                  emissive="#F5C76B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.54}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 84: Symmetrical low-poly Turpan Emin baked-ochre & turquoise sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 26 && [-2.88, 2.88].map((tx84, ti84) => {
          const qSway = Math.sin(tSec * 0.84 + ti84 * 2.34) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.10 + ti84 * 1.66);
          return (
            <group key={`pass84-turpan-qandil-${ti84}`} position={[tx84, 2.38, -6.78]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#CA8A4A" metalness={0.42} roughness={0.34} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.130, 0]} />
                <meshStandardMaterial
                  color="#14B8A6"
                  emissive="#0D9488"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 83: Symmetrical low-poly Ahmadabad pierced-brass & sandstone-amber sanctuary qandil chandeliers with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 25 && [-2.82, 2.82].map((ax83, ai83) => {
          const qSway = Math.sin(tSec * 0.80 + ai83 * 2.30) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.08 + ai83 * 1.62);
          return (
            <group key={`pass83-ahmadabad-qandil-${ai83}`} position={[ax83, 2.34, -6.72]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.094, 0.11, 6]} />
                <meshStandardMaterial color="#B47D4C" metalness={0.84} roughness={0.20} />
              </mesh>
              <mesh>
                <coneGeometry args={[0.148, 0.21, 8]} />
                <meshStandardMaterial
                  color="#F5C76B"
                  emissive="#F59E0B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.50}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}

        {/* Pass 85: Symmetrical low-poly Aceh Baiturrahman carved camphor-wood & emerald-glazed sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 27 && [-2.86, 2.86].map((ax85, ai85) => {
          const qSway = Math.sin(tSec * 0.86 + ai85 * 2.36) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.10 + ai85 * 1.68);
          return (
            <group key={`pass85-aceh-qandil-${ai85}`} position={[ax85, 2.40, -6.78]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.041, 0.091, 0.11, 6]} />
                <meshStandardMaterial color="#60381E" metalness={0.36} roughness={0.36} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.130, 0]} />
                <meshStandardMaterial
                  color="#10B981"
                  emissive="#34D399"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.28}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 88: Symmetrical low-poly Tripoli Al-Mansouri pierced-bronze & emerald-glass sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 30 && [-2.88, 2.88].map((tx88, ti88) => {
          const qSway = Math.sin(tSec * 0.85 + ti88 * 2.38) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.12 + ti88 * 1.70);
          return (
            <group key={`pass88-tripoli-qandil-${ti88}`} position={[tx88, 2.41, -6.80]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#8C6239" metalness={0.82} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.132, 0]} />
                <meshStandardMaterial
                  color="#059669"
                  emissive="#34D399"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.30}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 89: Symmetrical low-poly Xi'an celadon-jade & cedar sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 31 && [-2.84, 2.84].map((xx89, xi89) => {
          const qSway = Math.sin(tSec * 0.80 + xi89 * 2.38) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.12 + xi89 * 1.66);
          return (
            <group key={`pass89-xian-qandil-${xi89}`} position={[xx89, 2.34, -6.72]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.094, 0.11, 6]} />
                <meshStandardMaterial color="#7C2D12" metalness={0.44} roughness={0.30} />
              </mesh>
              <mesh>
                <coneGeometry args={[0.148, 0.21, 8]} />
                <meshStandardMaterial
                  color="#34D399"
                  emissive="#F5C76B"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.48}
                  roughness={0.18}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 90: Symmetrical low-poly Mahdia pierced-bronze & Mediterranean-sapphire sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 32 && [-2.88, 2.88].map((mx90, mi90) => {
          const qSway = Math.sin(tSec * 0.86 + mi90 * 2.40) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.14 + mi90 * 1.72);
          return (
            <group key={`pass90-mahdia-qandil-${mi90}`} position={[mx90, 2.42, -6.82]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#8C6239" metalness={0.82} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.133, 0]} />
                <meshStandardMaterial
                  color="#2563EB"
                  emissive="#38BDF8"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.30}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 92: Symmetrical low-poly Taroudant pierced-brass & emerald-amber sanctuary qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 34 && [-2.90, 2.90].map((tx92, ti92) => {
          const qSway = Math.sin(tSec * 0.88 + ti92 * 2.44) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.16 + ti92 * 1.74);
          return (
            <group key={`pass92-taroudant-qandil-${ti92}`} position={[tx92, 2.44, -6.86]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#B45309" metalness={0.82} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.135, 0]} />
                <meshStandardMaterial
                  color="#059669"
                  emissive="#34D399"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.32}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
        {/* Pass 94: Symmetrical low-poly Tozeur pierced-brass & ochre-emerald oasis qandil lanterns with C∞ pendulum sway (anti-Z-fighting slot) */}
        {outerLanternSlot === 36 && [-2.90, 2.90].map((tx94, ti94) => {
          const qSway = Math.sin(tSec * 0.89 + ti94 * 2.48) * 0.036;
          const qGlow = 0.86 + 0.14 * Math.sin(tSec * 2.18 + ti94 * 1.76);
          return (
            <group key={`pass94-tozeur-qandil-${ti94}`} position={[tx94, 2.44, -6.88]} rotation={[0, 0, qSway]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.042, 0.092, 0.11, 6]} />
                <meshStandardMaterial color="#CA8A4A" metalness={0.82} roughness={0.22} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.135, 0]} />
                <meshStandardMaterial
                  color="#059669"
                  emissive="#34D399"
                  emissiveIntensity={0.98 * qGlow}
                  metalness={0.32}
                  roughness={0.16}
                />
              </mesh>
            </group>
          );
        })}
            </>
          );
        })()}

        {/* 2. World-Specific 3D Architecture & Nature */}
        {(world === "mosque_courtyard_3d" || world === "starlit_pillars_3d" || world === "olive_archway_3d") && (
          <>
            {/* Grand 3D Glowing Islamic Arch Portal */}
            <group position={[0, -2.4, -7.2]}>
              {/* Left & Right 3D Arch Pillars + Pass 18 sculpted golden capital collars & threshold accent */}
              <mesh position={[-1.9, 2.2, 0]}>
                <cylinderGeometry args={[0.28, 0.34, 4.4, 16]} />
                <meshStandardMaterial color={stoneColor} roughness={0.45} metalness={0.35} />
              </mesh>
              <mesh position={[-1.9, 4.26, 0]}>
                <cylinderGeometry args={[0.38, 0.30, 0.24, 12]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.28 + 0.08 * Math.sin(tSec * 2.0)} roughness={0.28} metalness={0.78} />
              </mesh>
              <mesh position={[1.9, 2.2, 0]}>
                <cylinderGeometry args={[0.28, 0.34, 4.4, 16]} />
                <meshStandardMaterial color={stoneColor} roughness={0.45} metalness={0.35} />
              </mesh>
              <mesh position={[1.9, 4.26, 0]}>
                <cylinderGeometry args={[0.38, 0.30, 0.24, 12]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.28 + 0.08 * Math.sin(tSec * 2.0 + 0.6)} roughness={0.28} metalness={0.78} />
              </mesh>
              <mesh position={[0, 0.04, 0.08]}>
                <boxGeometry args={[3.5, 0.06, 0.14]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.42 + 0.10 * Math.sin(tSec * 1.8)} roughness={0.26} metalness={0.75} />
              </mesh>
              {/* Pass 22: Soft C∞ golden archway threshold caustic bounce pool grounding the sanctuary portal */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.55]}>
                <circleGeometry args={[1.65, 24]} />
                <meshBasicMaterial
                  color="#FFF5D4"
                  transparent
                  opacity={0.11 + 0.04 * Math.sin(tSec * 2.1)}
                  depthWrite={false}
                />
              </mesh>
              {/* Pass 23: Sculpted brass sanctuary pillar-crown lanterns with C∞ warm amber breath */}
              {[-1.9, 1.9].map((px, pi) => {
                const crownGlow = 1.05 + 0.22 * Math.sin(tSec * 2.6 + pi * 1.4);
                return (
                  <group key={`arch-crown-lamp-${pi}`} position={[px, 4.52, 0.22]}>
                    <mesh position={[0, 0.14, 0]}>
                      <cylinderGeometry args={[0.095, 0.075, 0.26, 6]} />
                      <meshStandardMaterial
                        color="#FFF6D6"
                        emissive={accentColor}
                        emissiveIntensity={crownGlow}
                        roughness={0.2}
                      />
                    </mesh>
                    <mesh position={[0, 0.31, 0]}>
                      <coneGeometry args={[0.13, 0.13, 6]} />
                      <meshStandardMaterial color={accentColor} metalness={0.82} roughness={0.24} />
                    </mesh>
                  </group>
                );
              })}
              {/* Pass 24: Sculpted brass sanctuary arch-rosette medallion with C∞ warm rim breath */}
              <group position={[0, 5.72, 0.18]} rotation={[0, 0, Math.sin(tSec * 0.45) * 0.08]}>
                <mesh>
                  <ringGeometry args={[0.24, 0.34, 8]} />
                  <meshStandardMaterial
                    color="#FFF6D6"
                    emissive={accentColor}
                    emissiveIntensity={0.62 + 0.16 * Math.sin(tSec * 2.1)}
                    metalness={0.82}
                    roughness={0.22}
                  />
                </mesh>
                <mesh position={[0, 0, -0.02]}>
                  <circleGeometry args={[0.48, 16]} />
                  <meshBasicMaterial
                    color={accentColor}
                    transparent
                    opacity={0.14 + 0.05 * Math.sin(tSec * 2.1)}
                    depthWrite={false}
                  />
                </mesh>
              </group>
              {/* Pass 26: Low-poly twin brass side-arcade sconces flanking the grand sanctuary arch */}
              {[-2.85, 2.85].map((sx, si) => {
                const sconceBreath = 0.92 + 0.16 * Math.sin(tSec * 2.8 + si * 1.7);
                return (
                  <group key={`side-arcade-sconce-${si}`} position={[sx, 2.65, 0.25]}>
                    <mesh position={[0, -0.18, 0]}>
                      <cylinderGeometry args={[0.055, 0.08, 0.36, 6]} />
                      <meshStandardMaterial color={accentColor} metalness={0.82} roughness={0.24} />
                    </mesh>
                    <mesh position={[0, 0.12, 0]}>
                      <cylinderGeometry args={[0.09, 0.07, 0.24, 6]} />
                      <meshStandardMaterial
                        color="#FFF8D8"
                        emissive={accentColor}
                        emissiveIntensity={1.18 * sconceBreath}
                        roughness={0.18}
                      />
                    </mesh>
                  </group>
                );
              })}

              {/* Pass 24: C∞ breathing golden sanctuary colonnade floor reflection strips grounding 3D pillars */}
              {[-1.9, 1.9].map((px, pi) => {
                const stripOp = 0.085 + 0.03 * Math.sin(tSec * 1.9 + pi * 1.5);
                return (
                  <mesh key={`colonnade-floor-strip-${pi}`} rotation={[-Math.PI / 2, 0, 0]} position={[px, 0.014, 0.12]}>
                    <planeGeometry args={[0.56, 2.3]} />
                    <meshBasicMaterial
                      color="#FFE8A6"
                      transparent
                      opacity={stripOp}
                      depthWrite={false}
                    />
                  </mesh>
                );
              })}
              {/* Pass 27: C∞ gilded sanctuary archway threshold reflection ring grounding 2D storyteller */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0.36]}>
                <ringGeometry args={[0.92, 1.18, 24]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={0.11 + 0.035 * Math.sin(tSec * 1.8)}
                  depthWrite={false}
                />
              </mesh>
              {/* 3D Arch Crown Torus */}
              <mesh position={[0, 4.3, 0]}>
                <torusGeometry args={[1.9, 0.26, 12, 32, Math.PI]} />
                <meshStandardMaterial
                  color={accentColor}
                  emissive={accentColor}
                  emissiveIntensity={0.5}
                  roughness={0.3}
                  metalness={0.7}
                />
              </mesh>
              {/* Pass 10: Low-poly brass architectural finial spire crowning the Islamic arch apex */}
              <group position={[0, 6.45, 0]}>
                <mesh position={[0, -0.15, 0]}>
                  <cylinderGeometry args={[0.04, 0.08, 0.42, 8]} />
                  <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.35} metalness={0.82} roughness={0.22} />
                </mesh>
                <mesh position={[0, 0.22, 0]} rotation={[0, 0, Math.PI * 0.22]}>
                  <torusGeometry args={[0.22, 0.045, 8, 18, Math.PI * 1.45]} />
                  <meshStandardMaterial color="#FFF4CC" emissive={accentColor} emissiveIntensity={0.65 + 0.12 * Math.sin(tSec * 2.4)} metalness={0.85} roughness={0.18} />
                </mesh>
              </group>
              {/* Pass 15: Deterministic pendulum-swaying brass arch-crest pendant qandil centered beneath crown */}
              <group
                position={[0, 6.0, 0.05]}
                rotation={[Math.cos(tSec * 1.05) * 0.025, 0, Math.sin(tSec * 1.42) * 0.055]}
              >
                <mesh position={[0, -0.58, 0]}>
                  <cylinderGeometry args={[0.016, 0.016, 1.16, 6]} />
                  <meshStandardMaterial color={accentColor} metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0, -1.24, 0]}>
                  <cylinderGeometry args={[0.16, 0.11, 0.34, 6]} />
                  <meshStandardMaterial
                    color="#FFF6D6"
                    emissive={accentColor}
                    emissiveIntensity={1.25 + 0.2 * Math.sin(tSec * 3.8)}
                    roughness={0.18}
                  />
                </mesh>
              </group>
              {/* Inner Volumetric Light Backplane */}
              <mesh position={[0, 2.8, -0.35]}>
                <circleGeometry args={[1.85, 28]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={0.28 + 0.06 * Math.sin(tSec * 2) + 0.03 * Math.sin(tSec * 3.7 + 0.8)}
                />
              </mesh>
              {/* Pass 9: Low-poly volumetric arch-crest golden light shafts (SwiftShader-fast depth beams) */}
              {[-0.65, 0, 0.65].map((rx, rIdx) => (
                <mesh
                  key={`arch-ray-${rIdx}`}
                  position={[rx * 1.1, 2.55, 0.45]}
                  rotation={[0.26, 0, -rx * 0.24]}
                >
                  <coneGeometry args={[0.92, 5.4, 8, 1, true]} />
                  <meshBasicMaterial
                    color={accentColor}
                    transparent
                    opacity={0.075 + 0.025 * Math.sin(tSec * 1.85 + rIdx * 1.4)}
                    side={THREE.DoubleSide}
                    depthWrite={false}
                  />
                </mesh>
              ))}
              {/* Pass 22: Low-poly celestial brass astrolabe halo ring & sanctuary threshold floor reflection disc */}
              <mesh
                position={[0, 4.35, -0.22]}
                rotation={[0, 0, tSec * 0.16]}
              >
                <torusGeometry args={[1.42, 0.032, 8, 24]} />
                <meshStandardMaterial
                  color="#FFF4CC"
                  emissive={accentColor}
                  emissiveIntensity={0.48 + 0.12 * Math.sin(tSec * 2.1)}
                  metalness={0.86}
                  roughness={0.2}
                  transparent
                  opacity={0.78}
                />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0.65]}>
                <circleGeometry args={[1.82, 24]} />
                <meshBasicMaterial
                  color="#FFEBB8"
                  transparent
                  opacity={0.12 + 0.035 * Math.sin(tSec * 2.0)}
                  depthWrite={false}
                />
              </mesh>
              {/* Pass 27: Low-poly carved golden octagonal sanctuary threshold compass inlay */}
              <mesh rotation={[-Math.PI / 2, 0, Math.PI / 8 + tSec * 0.04]} position={[0, 0.026, 0.65]}>
                <ringGeometry args={[0.92, 1.06, 8]} />
                <meshBasicMaterial
                  color="#FFF6D6"
                  transparent
                  opacity={0.22 + 0.06 * Math.sin(tSec * 2.2 + 0.5)}
                  depthWrite={false}
                />
              </mesh>
              {/* Pass 29: Low-poly counter-rotating inner octagonal emerald-gold sanctuary compass star ring */}
              <mesh rotation={[-Math.PI / 2, 0, -tSec * 0.035]} position={[0, 0.028, 0.65]}>
                <ringGeometry args={[0.62, 0.72, 8]} />
                <meshBasicMaterial
                  color={secondaryColor}
                  transparent
                  opacity={0.18 + 0.05 * Math.sin(tSec * 2.0 + 1.1)}
                  depthWrite={false}
                />
              </mesh>
              {/* Pass 34: Twin low-poly sculpted Andalusian bronze fanous floor-lantern pedestals with C∞ starlight core breath */}
              {[-1.44, 1.44].map((lx, li) => {
                const fanousBreath = 0.88 + 0.16 * Math.sin(tSec * 2.45 + li * 1.4);
                return (
                  <group key={`arch-fanous-pedestal-${li}`} position={[lx, 0, 1.75]}>
                    <mesh position={[0, 0.18, 0]}>
                      <cylinderGeometry args={[0.11, 0.14, 0.36, 6]} />
                      <meshStandardMaterial color={stoneColor} roughness={0.46} metalness={0.34} />
                    </mesh>
                    <mesh position={[0, 0.48, 0]}>
                      <cylinderGeometry args={[0.095, 0.085, 0.24, 6]} />
                      <meshStandardMaterial
                        color="#FFF6D6"
                        emissive={accentColor}
                        emissiveIntensity={1.08 * fanousBreath}
                        roughness={0.22}
                      />
                    </mesh>
                    <mesh position={[0, 0.66, 0]}>
                      <coneGeometry args={[0.125, 0.14, 6]} />
                      <meshStandardMaterial color={accentColor} metalness={0.82} roughness={0.24} />
                    </mesh>
                  </group>
                );
              })}
              {/* Pass 35: Twin low-poly hanging Damascus turquoise-mosaic archway qandil lanterns with C∞ pendulum sway */}
              {[-1.18, 1.18].map((qx, qi) => {
                const qSway = Math.sin(tSec * 1.65 + qi * 1.3) * 0.07;
                const qGlow = 0.88 + 0.16 * Math.sin(tSec * 2.55 + qi * 1.5);
                return (
                  <group key={`arch-turquoise-qandil-${qi}`} position={[qx, 3.85, 0.35]} rotation={[0, 0, qSway]}>
                    <mesh position={[0, -0.28, 0]}>
                      <cylinderGeometry args={[0.014, 0.014, 0.56, 6]} />
                      <meshStandardMaterial color={accentColor} metalness={0.86} roughness={0.22} />
                    </mesh>
                    <mesh position={[0, -0.64, 0]}>
                      <octahedronGeometry args={[0.135, 0]} />
                      <meshStandardMaterial
                        color="#99F6E4"
                        emissive="#2DD4BF"
                        emissiveIntensity={1.12 * qGlow}
                        roughness={0.18}
                      />
                    </mesh>
                    <mesh position={[0, -0.49, 0]}>
                      <coneGeometry args={[0.11, 0.12, 6]} />
                      <meshStandardMaterial color={accentColor} metalness={0.84} roughness={0.22} />
                    </mesh>
                  </group>
                );
              })}
              {/* Pass 36: Twin low-poly carved cedar-and-brass sanctuary clepsydra hourglass pedestals with C∞ golden sand glow */}
              {[-2.02, 2.02].map((hx, hi) => {
                const sandGlow = 0.78 + 0.22 * Math.sin(tSec * 2.15 + hi * 1.5);
                return (
                  <group key={`arch-clepsydra-pedestal-${hi}`} position={[hx, 0, 1.15]}>
                    <mesh position={[0, 0.16, 0]}>
                      <cylinderGeometry args={[0.10, 0.13, 0.32, 6]} />
                      <meshStandardMaterial color="#6B3A1E" roughness={0.52} metalness={0.22} />
                    </mesh>
                    <mesh position={[0, 0.42, 0]}>
                      <coneGeometry args={[0.085, 0.18, 6]} />
                      <meshStandardMaterial
                        color="#FEF08A"
                        emissive={accentColor}
                        emissiveIntensity={0.82 * sandGlow}
                        roughness={0.24}
                      />
                    </mesh>
                    <mesh position={[0, 0.56, 0]} rotation={[Math.PI, 0, 0]}>
                      <coneGeometry args={[0.085, 0.18, 6]} />
                      <meshStandardMaterial
                        color="#FEF08A"
                        emissive={accentColor}
                        emissiveIntensity={0.82 * sandGlow}
                        roughness={0.24}
                      />
                    </mesh>
                  </group>
                );
              })}
              {/* Pass 38: Twin low-poly Andalusian amber-glass mishkat globes with C∞ pendulum sway & warm sanctuary breath */}
              {[-1.78, 1.78].map((mx, mi) => {
                const mSway = Math.sin(tSec * 1.48 + mi * 1.6) * 0.065;
                const mGlow = 0.88 + 0.16 * Math.sin(tSec * 2.4 + mi * 1.4);
                return (
                  <group key={`arch-amber-mishkat-${mi}`} position={[mx, 3.65, -0.45]} rotation={[0, 0, mSway]}>
                    <mesh position={[0, -0.26, 0]}>
                      <cylinderGeometry args={[0.013, 0.013, 0.52, 6]} />
                      <meshStandardMaterial color={accentColor} metalness={0.86} roughness={0.22} />
                    </mesh>
                    <mesh position={[0, -0.62, 0]}>
                      <sphereGeometry args={[0.145, 10, 8]} />
                      <meshStandardMaterial
                        color="#FDE68A"
                        emissive="#F59E0B"
                        emissiveIntensity={1.16 * mGlow}
                        roughness={0.16}
                      />
                    </mesh>
                    <mesh position={[0, -0.46, 0]}>
                      <coneGeometry args={[0.11, 0.12, 6]} />
                      <meshStandardMaterial color={accentColor} metalness={0.84} roughness={0.22} />
                    </mesh>
                  </group>
                );
              })}
              {/* Pass 41: Twin low-poly pierced-brass Qayrawan multi-tier sanctuary chandeliers with C∞ pendulum sway */}
              {[-2.24, 2.24].map((qx, qi) => {
                const qSway = Math.sin(tSec * 1.38 + qi * 1.7) * 0.055;
                const qGlow = 0.86 + 0.16 * Math.sin(tSec * 2.25 + qi * 1.5);
                return (
                  <group key={`arch-qayrawan-chandelier-${qi}`} position={[qx, 3.72, -1.05]} rotation={[0, 0, qSway]}>
                    <mesh position={[0, -0.28, 0]}>
                      <cylinderGeometry args={[0.012, 0.012, 0.56, 6]} />
                      <meshStandardMaterial color={accentColor} metalness={0.86} roughness={0.22} />
                    </mesh>
                    <mesh position={[0, -0.60, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <torusGeometry args={[0.16, 0.024, 6, 12]} />
                      <meshStandardMaterial
                        color="#F5C76B"
                        emissive="#F59E0B"
                        emissiveIntensity={0.96 * qGlow}
                        metalness={0.86}
                        roughness={0.20}
                      />
                    </mesh>
                    <mesh position={[0, -0.74, 0]} rotation={[Math.PI / 2, 0, 0]}>
                      <torusGeometry args={[0.10, 0.018, 6, 10]} />
                      <meshStandardMaterial
                        color="#FEF08A"
                        emissive="#F59E0B"
                        emissiveIntensity={1.12 * qGlow}
                        metalness={0.84}
                        roughness={0.18}
                      />
                    </mesh>
                  </group>
                );
              })}
              {/* Pass 30: Twin C∞ gilded sanctuary floor-channel light inlays flanking archway path */}
              {[-1.58, 1.58].map((fx, fi) => (
                <mesh key={`arch-floor-rail-${fi}`} rotation={[-Math.PI / 2, 0, 0]} position={[fx, 0.02, 0.65]}>
                  <planeGeometry args={[0.08, 3.6]} />
                  <meshBasicMaterial
                    color="#FFEBA8"
                    transparent
                    opacity={0.16 + 0.05 * Math.sin(tSec * 1.95 + fi * 1.2)}
                    depthWrite={false}
                  />
                </mesh>
              ))}
              {/* Pass 31: Low-poly golden qibla-meridian sanctuary threshold halo ring with harmonic rotation */}
              <mesh rotation={[-Math.PI / 2, 0, tSec * 0.042]} position={[0, 0.030, 0.65]}>
                <ringGeometry args={[0.92, 0.99, 12]} />
                <meshBasicMaterial
                  color="#FDE68A"
                  transparent
                  opacity={0.16 + 0.05 * Math.sin(tSec * 2.3 + 0.6)}
                  depthWrite={false}
                />
              </mesh>
              {/* Pass 33: Low-poly counter-rotating gilded Kufic inner medallion ring deepening 3D archway focal floor */}
              <mesh rotation={[-Math.PI / 2, 0, -tSec * 0.034]} position={[0, 0.034, 0.65]}>
                <ringGeometry args={[0.52, 0.57, 8]} />
                <meshBasicMaterial
                  color="#FEF3C7"
                  transparent
                  opacity={0.14 + 0.04 * Math.sin(tSec * 2.0 + 1.1)}
                  depthWrite={false}
                />
              </mesh>
            </group>

            {/* Flanking 3D Colonnade Pillars receding into depth + Pass 11/Pass 12 glowing brass pillar sconces */}
            {[-3.2, -6.4, -9.6].map((z, idx) => {
              const sconceGlow = 0.85 + 0.15 * Math.sin(tSec * 2.8 + idx * 1.4);
              return (
                <React.Fragment key={`col-${idx}`}>
                  <group position={[-4.2, -2.4, z]}>
                    {/* Pass 13: Sculpted golden base plinth collar for crisp marble-floor grounding */}
                    <mesh position={[0, 0.12, 0]}>
                      <boxGeometry args={[0.88, 0.24, 0.88]} />
                      <meshStandardMaterial color={accentColor} roughness={0.36} metalness={0.62} />
                    </mesh>
                    <mesh position={[0, 2.5, 0]}>
                      <cylinderGeometry args={[0.26, 0.32, 5.0, 14]} />
                      <meshStandardMaterial color={stoneColor} roughness={0.5} metalness={0.3} />
                    </mesh>
                    <mesh position={[0, 5.1, 0]}>
                      <boxGeometry args={[0.85, 0.28, 0.85]} />
                      <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.65} />
                    </mesh>
                    {/* Pass 11: Low-poly brass colonnade wall sconce lantern with C∞ warm flame breath */}
                    <mesh position={[0.40, 3.25, 0]}>
                      <cylinderGeometry args={[0.10, 0.07, 0.26, 6]} />
                      <meshStandardMaterial
                        color="#FFF5D4"
                        emissive={accentColor}
                        emissiveIntensity={1.12 * sconceGlow}
                        roughness={0.2}
                      />
                    </mesh>
                  </group>
                  <group position={[4.2, -2.4, z]}>
                    <mesh position={[0, 0.12, 0]}>
                      <boxGeometry args={[0.88, 0.24, 0.88]} />
                      <meshStandardMaterial color={accentColor} roughness={0.36} metalness={0.62} />
                    </mesh>
                    <mesh position={[0, 2.5, 0]}>
                      <cylinderGeometry args={[0.26, 0.32, 5.0, 14]} />
                      <meshStandardMaterial color={stoneColor} roughness={0.5} metalness={0.3} />
                    </mesh>
                    <mesh position={[0, 5.1, 0]}>
                      <boxGeometry args={[0.85, 0.28, 0.85]} />
                      <meshStandardMaterial color={accentColor} roughness={0.35} metalness={0.65} />
                    </mesh>
                    <mesh position={[-0.40, 3.25, 0]}>
                      <cylinderGeometry args={[0.10, 0.07, 0.26, 6]} />
                      <meshStandardMaterial
                        color="#FFF5D4"
                        emissive={accentColor}
                        emissiveIntensity={1.12 * sconceGlow}
                        roughness={0.2}
                      />
                    </mesh>
                  </group>
                </React.Fragment>
              );
            })}
            {/* Pass 15: Sculpted golden colonnade architrave cornice beams & soft horizon mist halo ring */}
            {[-4.2, 4.2].map((cx, cIdx) => (
              <mesh key={`architrave-${cIdx}`} position={[cx, 2.86, -6.4]}>
                <boxGeometry args={[0.42, 0.22, 7.2]} />
                <meshStandardMaterial
                  color={accentColor}
                  emissive={accentColor}
                  emissiveIntensity={0.24 + 0.06 * Math.sin(tSec * 1.9 + cIdx)}
                  roughness={0.32}
                  metalness={0.72}
                />
              </mesh>
            ))}
            <mesh position={[0, 0.4, -10.4]}>
              <ringGeometry args={[2.4, 3.2, 32]} />
              <meshBasicMaterial
                color={accentColor}
                transparent
                opacity={0.09 + 0.03 * Math.sin(tSec * 1.6)}
                depthWrite={false}
              />
            </mesh>
            {/* Pass 16: Low-poly inlaid brass sanctuary aisle runner trim strips framing the central approach */}
            {[-2.15, 2.15].map((rx, rIdx) => (
              <mesh key={`aisle-trim-${rIdx}`} position={[rx, -2.375, -6.2]}>
                <boxGeometry args={[0.10, 0.02, 9.6]} />
                <meshStandardMaterial
                  color={accentColor}
                  emissive={accentColor}
                  emissiveIntensity={0.24 + 0.08 * Math.sin(tSec * 1.9 + rIdx * Math.PI)}
                  metalness={0.82}
                  roughness={0.22}
                />
              </mesh>
            ))}
          </>
        )}

        {/* Pass 11: Subtle C∞ twilight/night zenith starlight arc in dark 3D worlds (zero wrap pop!) */}
        {!palette.isLight &&
          [-5.4, -3.2, -1.1, 1.3, 3.5, 5.6].map((sx, si) => {
            const tw = 0.5 + 0.5 * Math.sin(tSec * (1.7 + si * 0.23) + si * 1.9);
            return (
              <mesh key={`zenith-star-${si}`} position={[sx, 4.4 + (si % 3) * 0.65, -14.5 - (si % 2) * 2.2]}>
                <octahedronGeometry args={[0.065, 0]} />
                <meshBasicMaterial color="#FFF6D6" transparent opacity={0.26 + 0.52 * tw * tw} />
              </mesh>
            );
          })}

        {world === "mountain_valley_3d" && (
          <>
            {/* 3D Faceted Mountain Peaks */}
            <mesh position={[-5.2, 0.4, -12]} rotation={[0, 0.4, 0]}>
              <coneGeometry args={[4.8, 6.2, 6]} />
              <meshStandardMaterial color={mountainColor} flatShading roughness={0.75} />
            </mesh>
            <mesh position={[5.4, 0.9, -13]} rotation={[0, -0.3, 0]}>
              <coneGeometry args={[5.4, 7.2, 6]} />
              <meshStandardMaterial color={mountainColor} flatShading roughness={0.75} />
            </mesh>
            <mesh position={[0.2, 1.4, -17]} rotation={[0, 0.2, 0]}>
              <coneGeometry args={[6.8, 8.4, 7]} />
              <meshStandardMaterial color={stoneColor} flatShading roughness={0.68} />
            </mesh>
          </>
        )}

        {world === "desert_dunes_3d" && (
          <>
            {/* Smooth Sculpted Rolling 3D Desert Dunes (low-poly ellipsoid hills, distinct from alpine peaks) */}
            <mesh position={[-4.6, -2.2, -10.5]} scale={[2.6, 0.72, 1.4]} rotation={[0, 0.22, 0]}>
              <sphereGeometry args={[3.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={palette.isLight ? "#D2AE78" : "#2D251C"} roughness={0.82} metalness={0.08} />
            </mesh>
            <mesh position={[4.8, -2.2, -12.2]} scale={[2.9, 0.85, 1.5]} rotation={[0, -0.18, 0]}>
              <sphereGeometry args={[3.5, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={palette.isLight ? "#C49A62" : "#221C16"} roughness={0.85} metalness={0.06} />
            </mesh>
            <mesh position={[0.4, -2.2, -16.8]} scale={[3.4, 1.05, 1.6]}>
              <sphereGeometry args={[4.0, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={palette.isLight ? "#DFBE8B" : "#382D21"} roughness={0.8} metalness={0.08} />
            </mesh>
          </>
        )}

        {(world === "mountain_valley_3d" || world === "desert_dunes_3d") && (
          <>
            {/* Pass 13: Low-poly sculpted brass celestial crescent beacon & warm dawn halo above horizon */}
            <group position={[0, 3.6 + Math.sin(tSec * 0.9) * 0.08, -14.2]}>
              <mesh rotation={[0, 0, Math.PI * 0.24]}>
                <torusGeometry args={[1.15, 0.14, 10, 24, Math.PI * 1.42]} />
                <meshStandardMaterial
                  color="#FFF4CC"
                  emissive={accentColor}
                  emissiveIntensity={0.72 + 0.14 * Math.sin(tSec * 2.2)}
                  metalness={0.78}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0, 0, -0.3]}>
                <circleGeometry args={[2.4, 24]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={0.14 + 0.04 * Math.sin(tSec * 1.7)}
                  depthWrite={false}
                />
              </mesh>
            </group>
            {/* 3D Ascending Illuminated Stone Steps in Center (progressive golden light breath + Pass 15 brass edge trim) */}
            {[0, 1, 2, 3].map((s) => {
              const stepPulse = 0.5 + 0.5 * Math.sin(tSec * 2.1 - s * 0.75);
              return (
                <group key={`step-${s}`} position={[0, -2.1 + s * 0.35, -4.5 - s * 1.1]}>
                  <mesh>
                    <boxGeometry args={[3.2 - s * 0.25, 0.32, 0.95]} />
                    <meshStandardMaterial
                      color={s === 3 ? accentColor : stoneColor}
                      emissive={accentColor}
                      emissiveIntensity={s === 3 ? 0.38 + stepPulse * 0.22 : 0.05 + stepPulse * 0.08}
                      roughness={0.4}
                      metalness={0.4}
                    />
                  </mesh>
                  <mesh position={[0, 0.165, 0.45]}>
                    <boxGeometry args={[3.16 - s * 0.25, 0.035, 0.05]} />
                    <meshStandardMaterial
                      color="#FFF5D4"
                      emissive={accentColor}
                      emissiveIntensity={0.42 + stepPulse * 0.32}
                      metalness={0.78}
                      roughness={0.22}
                    />
                  </mesh>
                </group>
              );
            })}
            {/* Pass 10: Low-poly volumetric horizon sunbeams rising above mountain/desert steps (SwiftShader-fast depth shafts) */}
            {[-0.75, 0, 0.75].map((hx, hIdx) => (
              <mesh
                key={`horizon-ray-${hIdx}`}
                position={[hx * 1.45, 0.85, -9.2]}
                rotation={[0.22, 0, -hx * 0.28]}
              >
                <coneGeometry args={[1.15, 6.4, 8, 1, true]} />
                <meshBasicMaterial
                  color={accentColor}
                  transparent
                  opacity={0.07 + 0.024 * Math.sin(tSec * 1.65 + hIdx * 1.3)}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            ))}
          </>
        )}

        {world === "olive_archway_3d" && (
          <>
            {/* Stylized 3D Low-Poly Olive Trees with natural wind sway (not axial spin!) */}
            {[
              [-3.1, -5.2],
              [3.1, -5.6],
            ].map(([tx, tz], idx) => (
              <group key={`tree-${idx}`} position={[tx, -2.4, tz]}>
                <mesh position={[0, 1.1, 0]}>
                  <cylinderGeometry args={[0.14, 0.22, 2.2, 10]} />
                  <meshStandardMaterial color="#4A3525" roughness={0.8} />
                </mesh>
                <mesh
                  position={[0, 2.5, 0]}
                  rotation={[
                    Math.sin(tSec * 1.15 + idx * 1.7) * 0.045,
                    idx * 0.8 + Math.sin(tSec * 0.55 + idx) * 0.05,
                    Math.cos(tSec * 0.95 + idx * 1.3) * 0.055,
                  ]}
                >
                  <dodecahedronGeometry args={[1.05, 0]} />
                  <meshStandardMaterial color={secondaryColor} flatShading roughness={0.65} />
                </mesh>
              </group>
            ))}
          </>
        )}

        {/* 3. 3D Volumetric Hanging Sculpted Brass Fanous Lanterns (true 2-axis ceiling-hook pendulum pivot + warm flame breath) */}
        {[
          [-2.3, 2.6, -4.2],
          [2.3, 2.4, -4.8],
        ].map(([lx, ly, lz], idx) => {
          const swingZ =
            Math.sin(tSec * 1.55 + idx * 2.1) * 0.075 +
            Math.sin(tSec * 0.68 + idx * 1.3) * 0.02;
          const swingX = Math.cos(tSec * 1.12 + idx * 1.7) * 0.036;
          const flameBreath =
            1.55 +
            0.22 * Math.sin(tSec * 4.2 + idx * 1.9) +
            0.08 * Math.sin(tSec * 7.1 + idx);
          return (
            <group key={`lantern-${idx}`} position={[lx, ly + 1.6, lz]} rotation={[swingX, 0, swingZ]}>
              {/* Braided brass suspension chain */}
              <mesh position={[0, -0.72, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 1.44, 6]} />
                <meshStandardMaterial color={accentColor} metalness={0.82} roughness={0.22} />
              </mesh>
              {/* Pierced brass cupola dome */}
              <mesh position={[0, -1.5, 0]}>
                <coneGeometry args={[0.24, 0.22, 6]} />
                <meshStandardMaterial color="#8A6123" metalness={0.78} roughness={0.28} />
              </mesh>
              {/* Upper brass rim ring */}
              <mesh position={[0, -1.61, 0]}>
                <cylinderGeometry args={[0.26, 0.26, 0.05, 6]} />
                <meshStandardMaterial color={accentColor} metalness={0.85} roughness={0.22} />
              </mesh>
              {/* Faceted glowing amber-glass lantern chamber */}
              <mesh position={[0, -1.82, 0]}>
                <cylinderGeometry args={[0.21, 0.16, 0.38, 6]} />
                <meshStandardMaterial
                  color="#FFF4CC"
                  emissive={accentColor}
                  emissiveIntensity={flameBreath}
                  roughness={0.18}
                />
              </mesh>
              {/* Lower brass collar & tapered finial drop */}
              <mesh position={[0, -2.03, 0]}>
                <cylinderGeometry args={[0.19, 0.19, 0.045, 6]} />
                <meshStandardMaterial color={accentColor} metalness={0.85} roughness={0.22} />
              </mesh>
              <mesh position={[0, -2.14, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.12, 0.18, 6]} />
                <meshStandardMaterial color="#8A6123" metalness={0.8} roughness={0.26} />
              </mesh>
            </group>
          );
        })}

        {/* 4. 3D Floating Depth Light Particles (C∞ sin^2 scale & opacity envelope = 0% wrap pop!) */}
        {particles.map((pt, idx) => {
          const loopU = (((tSec * pt.speed + pt.phase) / 6) % 1 + 1) % 1;
          const yOffset = loopU * 6 - 1.5;
          const xSway = Math.sin(tSec * 0.9 + pt.phase) * 0.35;
          const s = Math.sin(loopU * Math.PI);
          const env = s * s;
          const fadeAlpha = env * 0.82;
          const scale = 0.35 + 0.65 * env;
          return (
            <mesh key={`pt-${idx}`} position={[pt.x + xSway, yOffset, pt.z]} scale={scale}>
              <sphereGeometry args={[pt.size, 8, 8]} />
              <meshBasicMaterial color={accentColor} transparent opacity={fadeAlpha} />
            </mesh>
          );
        })}
      </group>
    </>
  );
};

export const ThreeDWorldStage: React.FC<ThreeDWorldStageProps> = ({
  world,
  cameraMove,
  palette,
  localFrame,
  durationInFrames,
}) => {
  const { width, height, fps } = useVideoConfig();
  const progress = Math.min(1, Math.max(0, localFrame / Math.max(1, durationInFrames)));
  const tSec = localFrame / fps;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 42%, ${palette.bgInner} 0%, ${palette.bgOuter} 78%)`,
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 46, position: [0, 0.6, 5.2], near: 0.1, far: 120 }}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      >
        <SceneContents
          world={world}
          cameraMove={cameraMove}
          palette={palette}
          progress={progress}
          tSec={tSec}
        />
      </ThreeCanvas>

      {/* Soft Volumetric Atmospheric God-Ray Overlay */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse 65% 42% at 50% 44%, ${palette.accentGlow} 0%, transparent 70%)`,
          opacity: 0.28 + 0.08 * Math.sin(tSec * 2.2),
        }}
      />
    </AbsoluteFill>
  );
};
