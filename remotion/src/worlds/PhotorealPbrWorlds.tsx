import React, { useEffect, useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { HerkRemotionBeat, RemotionPalette } from "../types";

const PbrCameraRig: React.FC<{
  position: [number, number, number];
  lookAt: [number, number, number];
}> = ({ position, lookAt }) => {
  const { camera } = useThree();
  const [px, py, pz] = position;
  const [lx, ly, lz] = lookAt;

  useLayoutEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(lx, ly, lz);
    camera.updateProjectionMatrix();
  }, [camera, px, py, pz, lx, ly, lz]);

  return null;
};

export interface PhotorealPbrWorldStageProps {
  beat: HerkRemotionBeat;
  palette: RemotionPalette;
  localFrame: number;
  durationInFrames: number;
}

function createProceduralPbrTexture(kind: "marble" | "carpet" | "cobble" | "parquet" | "zellige"): THREE.DataTexture {
  const S = 256;
  const data = new Uint8Array(S * S * 4);

  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      let r = 220;
      let g = 210;
      let b = 195;

      if (kind === "marble") {
        const wave = Math.pow(1 - Math.abs(Math.sin((u * 4 + Math.sin(v * 6.28) * 0.35) * Math.PI)), 8);
        r = Math.round(240 - wave * 48);
        g = Math.round(232 - wave * 52);
        b = Math.round(215 - wave * 58);
      } else if (kind === "carpet") {
        const saff = Math.abs(((v * 4) % 1) - 0.5) < 0.04;
        const arch = Math.abs(((v * 4) % 1) - 0.25 - Math.pow(((u * 6) % 1) - 0.5, 2) * 0.9) < 0.035;
        if (saff || arch) {
          r = 238; g = 192; b = 74;
        } else {
          r = 138; g = 24; b = 29;
        }
      } else if (kind === "cobble") {
        const row = Math.floor(v * 10);
        const cu = ((u * 8 + (row % 2) * 0.5) % 1) - 0.5;
        const cv = ((v * 10) % 1) - 0.5;
        const mortar = Math.max(Math.abs(cu), Math.abs(cv)) > 0.43;
        r = mortar ? 58 : 112;
        g = mortar ? 52 : 104;
        b = mortar ? 46 : 94;
      } else if (kind === "parquet") {
        const seam = (u * 8) % 1 < 0.05 || (v * 3) % 1 < 0.03;
        const grain = Math.round(Math.sin(v * 90 + Math.sin(u * 25) * 3) * 10);
        r = seam ? 72 : 148 + grain;
        g = seam ? 44 : 96 + grain;
        b = seam ? 24 : 56 + grain;
      } else {
        const cx = ((u * 8) % 1) - 0.5;
        const cy = ((v * 8) % 1) - 0.5;
        const d = Math.hypot(cx, cy);
        if (d < 0.24) {
          r = 22; g = 98; b = 88;
        } else if (d < 0.29) {
          r = 232; g = 186; b = 68;
        } else {
          r = 28; g = 56; b = 108;
        }
      }

      const idx = (y * S + x) * 4;
      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, g));
      data[idx + 2] = Math.max(0, Math.min(255, b));
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

export const PhotorealPbrWorldStage: React.FC<PhotorealPbrWorldStageProps> = ({
  beat,
  palette,
  localFrame,
  durationInFrames,
}) => {
  const { width, height, fps } = useVideoConfig();
  const progress = Math.min(1, Math.max(0, localFrame / Math.max(1, durationInFrames)));
  const tSec = localFrame / fps;

  const marbleTex = useMemo(() => createProceduralPbrTexture("marble"), []);
  const carpetTex = useMemo(() => createProceduralPbrTexture("carpet"), []);
  const cobbleTex = useMemo(() => createProceduralPbrTexture("cobble"), []);
  const parquetTex = useMemo(() => createProceduralPbrTexture("parquet"), []);
  const zelligeTex = useMemo(() => createProceduralPbrTexture("zellige"), []);

  useEffect(() => {
    return () => {
      marbleTex.dispose();
      carpetTex.dispose();
      cobbleTex.dispose();
      parquetTex.dispose();
      zelligeTex.dispose();
    };
  }, [marbleTex, carpetTex, cobbleTex, parquetTex, zelligeTex]);

  const act = String(beat.realAction || "");
  const isSymbolicOnly = act.startsWith("symbolic_");
  const isStreet = beat.actor.hasSecondPerson || /give|sadaqah|salam|brothers/.test(act);
  const isStudy = beat.actor.hasBook || /quran|read|mushaf/.test(act);

  const smoothP = progress * progress * progress * (progress * (progress * 6 - 15) + 10);

  const camOrbitBreath = Math.sin(tSec * 0.38 + 0.4) * 0.014;
  const camOrbit =
    beat.cameraMove === "orbit_pan_right"
      ? interpolate(smoothP, [0, 1], [-0.24, 0.24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + camOrbitBreath
      : beat.cameraMove === "orbit_pan_left"
        ? interpolate(smoothP, [0, 1], [0.24, -0.24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + camOrbitBreath
        : Math.sin(tSec * 0.42) * 0.14;

  const camDistBreath = Math.cos(tSec * 0.34 + 0.2) * 0.018;
  const camDist =
    beat.cameraMove === "dolly_in"
      ? interpolate(smoothP, [0, 1], [3.35, 2.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + camDistBreath
      : beat.cameraMove === "push_reveal"
        ? interpolate(smoothP, [0, 1], [2.78, 3.36], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + camDistBreath
        : 3.1 + Math.sin(tSec * 0.35) * 0.05;

  const craneRiseY =
    beat.cameraMove === "crane_rise"
      ? interpolate(smoothP, [0, 1], [-0.14, 0.24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 0;
  const camBreathY = Math.sin(tSec * 0.9) * 0.022 + Math.sin(tSec * 0.43 + 1.1) * 0.008;
  const camPos: [number, number, number] = [
    Math.sin(camOrbit) * camDist,
    1.46 + craneRiseY + camBreathY,
    -0.65 + Math.cos(camOrbit) * camDist,
  ];
  const lookAtTarget: [number, number, number] = [
    Math.sin(camOrbit * 0.4) * 0.08,
    1.05 + craneRiseY * 0.35 + camBreathY * 0.5,
    -0.65,
  ];

  // Deterministic living light breath & physical chandelier pendulum sway (100% frame-driven, zero useFrame)
  const warmFlicker =
    1 +
    Math.sin(tSec * 2.4) * 0.075 +
    Math.sin(tSec * 5.1 + 1.1) * 0.035 +
    Math.sin(tSec * 8.7 + 2.3) * 0.018;
  const chandelierSwayX = Math.sin(tSec * 0.85) * 0.045 + Math.sin(tSec * 1.72 + 0.6) * 0.012;
  const chandelierSwayZ = Math.cos(tSec * 0.62 + 0.7) * 0.035 + Math.cos(tSec * 1.38 + 1.2) * 0.01;
  const chandelierYaw = Math.sin(tSec * 0.48 + 0.3) * 0.04;
  const sunDriftX = -4 + Math.sin(tSec * 0.35) * 0.55;
  const leftPageFlutter = Math.sin(tSec * 1.1) * 0.012 + Math.sin(tSec * 2.35 + 0.5) * 0.005;
  const rightPageFlutter = Math.sin(tSec * 1.1 + 0.45) * 0.012 + Math.sin(tSec * 2.15 + 1.4) * 0.005;

  const skyBg = isStreet ? "#6BB5E8" : isStudy ? "#141D30" : palette.bgOuter || "#121726";

  // Modest instanced-style luminous dust motes (low poly for fast SwiftShader rendering)
  const dustMotes = useMemo(
    () =>
      Array.from({ length: 10 }, (_, idx) => ({
        x: ((idx * 37) % 100) / 100 * 3.2 - 1.6,
        yBase: 0.45 + ((idx * 53) % 100) / 100 * 2.0,
        z: -0.4 - ((idx * 29) % 100) / 100 * 2.6,
        speed: 0.14 + (idx % 4) * 0.04,
        phase: idx * 1.37,
        radius: 0.014 + (idx % 3) * 0.005,
      })),
    [],
  );

  return (
    <AbsoluteFill style={{ backgroundColor: skyBg }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 43, near: 0.1, far: 60, position: camPos }}
      >
        <PbrCameraRig position={camPos} lookAt={lookAtTarget} />
        <fog attach="fog" args={[skyBg, 6, 22]} />
        <ambientLight intensity={(isStreet ? 0.60 : 0.40) * (0.96 + 0.04 * Math.sin(tSec * 0.7))} />
        <hemisphereLight
          args={[isStreet ? "#D8EEFF" : "#FCE6B8", isStreet ? "#6C5B48" : "#121826", isStreet ? 0.55 : 0.42]}
        />
        <directionalLight position={[sunDriftX, 7, 4]} intensity={1.38 * (isStreet ? 1.0 + 0.04 * Math.sin(tSec * 0.8) : 1.0)} color="#FFF1D0" />
        <pointLight position={[0.3, 2.2, -1.2]} intensity={2.4 * warmFlicker} distance={10} color="#F6C863" />

        {isStreet ? (
          <group>
            {/* Basalt Cobblestone Street + Veined Limestone Sidewalks */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3]}>
              <planeGeometry args={[3.4, 18]} />
              <meshStandardMaterial map={cobbleTex} roughness={0.55} />
            </mesh>
            <mesh position={[-2.9, 0.08, -3]}>
              <boxGeometry args={[2.5, 0.16, 18]} />
              <meshStandardMaterial map={marbleTex} roughness={0.35} />
            </mesh>
            <mesh position={[2.9, 0.08, -3]}>
              <boxGeometry args={[2.5, 0.16, 18]} />
              <meshStandardMaterial map={marbleTex} roughness={0.35} />
            </mesh>
            {/* Historic Limestone Townhouses + Carved Mashrabiya Bay Windows + Amphorae Props */}
            {[-3.5, 3.5].map((hx, idx) => (
              <group key={idx} position={[hx, 2.0, -2.2]}>
                <mesh>
                  <boxGeometry args={[1.8, 4.0, 4.2]} />
                  <meshStandardMaterial color={idx === 0 ? "#EFE1C6" : "#EBD6BA"} roughness={0.75} />
                </mesh>
                <mesh position={[idx === 0 ? 0.95 : -0.95, 0.65, 0]}>
                  <boxGeometry args={[0.38, 1.1, 1.4]} />
                  <meshStandardMaterial map={parquetTex} roughness={0.45} />
                </mesh>
              </group>
            ))}
            {/* Amphorae & Wicker Baskets */}
            <mesh position={[-2.05, 0.34, -1.4]}>
              <cylinderGeometry args={[0.10, 0.18, 0.52, 16]} />
              <meshStandardMaterial color="#BE5E32" roughness={0.62} />
            </mesh>
          </group>
        ) : isStudy ? (
          <group>
            {/* Varnished Walnut Parquet + Tasseled Sajjadah + Carved Bookcase + Rahle & Mushaf + Brass Dallah */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
              <planeGeometry args={[8, 9]} />
              <meshStandardMaterial map={parquetTex} roughness={0.28} metalness={0.12} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -0.5]}>
              <planeGeometry args={[1.45, 2.15]} />
              <meshStandardMaterial map={carpetTex} roughness={0.85} />
            </mesh>
            <mesh position={[0, 2.0, -3.8]}>
              <boxGeometry args={[7.4, 4.0, 0.25]} />
              <meshStandardMaterial color="#EAE5D5" roughness={0.8} />
            </mesh>
            {/* Carved Bookcase + Pass 15 warm brass study candle lamp */}
            <mesh position={[-2.85, 1.45, -1.6]}>
              <boxGeometry args={[0.55, 2.9, 2.0]} />
              <meshStandardMaterial map={parquetTex} roughness={0.45} />
            </mesh>
            <mesh position={[-2.48, 1.12, -1.25]}>
              <cylinderGeometry args={[0.075, 0.06, 0.22, 8]} />
              <meshStandardMaterial
                color="#FFF5D4"
                emissive="#F6C863"
                emissiveIntensity={1.2 * warmFlicker}
                roughness={0.2}
              />
            </mesh>
            {/* Carved Walnut X-Frame Rahle + Open Illuminated Mushaf */}
            <group position={[isSymbolicOnly ? 0 : 0.36, 0, -0.52]}>
              <mesh position={[0, 0.24, 0]} rotation={[0.68, 0, 0]}>
                <boxGeometry args={[0.42, 0.52, 0.03]} />
                <meshStandardMaterial map={parquetTex} roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.24, 0]} rotation={[-0.68, 0, 0]}>
                <boxGeometry args={[0.42, 0.52, 0.03]} />
                <meshStandardMaterial map={parquetTex} roughness={0.4} />
              </mesh>
              <mesh position={[-0.12, 0.47, 0]} rotation={[0, 0, 0.14 + leftPageFlutter]}>
                <boxGeometry args={[0.24, 0.02, 0.34]} />
                <meshBasicMaterial color="#FFFBEB" />
              </mesh>
              <mesh position={[0.12, 0.47, 0]} rotation={[0, 0, -0.14 - rightPageFlutter]}>
                <boxGeometry args={[0.24, 0.02, 0.34]} />
                <meshBasicMaterial color="#FFFBEB" />
              </mesh>
              {/* Warm study glow bathing the open Mushaf */}
              <pointLight position={[0, 0.85, 0.15]} intensity={1.15 * warmFlicker} distance={4.5} color="#FDE68A" />
            </group>
            {/* Side Table + Brass Dallah Coffee Pot */}
            <group position={[1.25, 0, -1.1]}>
              <mesh position={[0, 0.30, 0]}>
                <cylinderGeometry args={[0.38, 0.18, 0.60, 18]} />
                <meshStandardMaterial map={parquetTex} roughness={0.38} />
              </mesh>
              <mesh position={[-0.05, 0.74, 0]}>
                <cylinderGeometry args={[0.04, 0.09, 0.28, 16]} />
                <meshStandardMaterial color="#F2C44E" roughness={0.22} metalness={0.88} />
              </mesh>
              {/* Pass 22: Deterministic C∞ rising warm steam wisps above brass Dallah hospitality pot */}
              {[0, 1, 2].map((wi) => {
                const wLoop = (((tSec * 0.42 + wi * 0.333) % 1) + 1) % 1;
                const wSin = Math.sin(wLoop * Math.PI);
                return (
                  <mesh
                    key={`dallah-steam-${wi}`}
                    position={[-0.05 + Math.sin(tSec * 1.6 + wi * 2.1) * 0.04, 0.92 + wLoop * 0.48, 0]}
                    rotation={[Math.PI / 2, 0, 0]}
                    scale={0.6 + wLoop * 0.9}
                  >
                    <ringGeometry args={[0.028, 0.042, 12]} />
                    <meshBasicMaterial
                      color="#FFF7DF"
                      transparent
                      opacity={wSin * wSin * 0.26}
                      side={THREE.DoubleSide}
                      depthWrite={false}
                    />
                  </mesh>
                );
              })}
            </group>
          </group>
        ) : (
          <group>
            {/* Grand Masjid Sanctuary: Veined Carrara Marble + Plush Saff Carpet + Zellige Dado + Minbar + Chandelier */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]}>
              <planeGeometry args={[10, 12]} />
              <meshStandardMaterial map={marbleTex} roughness={0.18} metalness={0.15} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -1]}>
              <planeGeometry args={[3.7, 9.2]} />
              <meshStandardMaterial map={carpetTex} roughness={0.86} />
            </mesh>
            <mesh position={[0, 2.2, -5.5]}>
              <boxGeometry args={[9.2, 4.4, 0.3]} />
              <meshStandardMaterial color="#EAE0CC" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.65, -5.32]}>
              <boxGeometry args={[8.8, 1.3, 0.05]} />
              <meshStandardMaterial map={zelligeTex} roughness={0.25} metalness={0.1} />
            </mesh>
            {/* Pass 15: Sculpted golden-inlaid Mihrab sanctuary arch niche on central Qibla wall */}
            {/* Pass 15: Sculpted golden Mihrab sanctuary arch niche & warm glowing suspended brass qandil */}
            <group position={[0, 0, -5.24]}>
              <mesh position={[0, 1.95, 0]}>
                <torusGeometry args={[0.92, 0.09, 10, 28, Math.PI]} />
                <meshStandardMaterial
                  color="#F2C44E"
                  emissive="#E5AE3A"
                  emissiveIntensity={0.34 * warmFlicker}
                  roughness={0.26}
                  metalness={0.82}
                />
              </mesh>
              <mesh position={[-0.92, 1.0, 0]}>
                <cylinderGeometry args={[0.08, 0.09, 1.95, 12]} />
                <meshStandardMaterial color="#D4AF37" roughness={0.28} metalness={0.80} />
              </mesh>
              <mesh position={[0.92, 1.0, 0]}>
                <cylinderGeometry args={[0.08, 0.09, 1.95, 12]} />
                <meshStandardMaterial color="#D4AF37" roughness={0.28} metalness={0.80} />
              </mesh>
              <mesh position={[0, 2.24, 0.14]}>
                <cylinderGeometry args={[0.012, 0.012, 0.68, 6]} />
                <meshStandardMaterial color="#D4AF37" roughness={0.25} metalness={0.86} />
              </mesh>
              <mesh position={[0, 1.82, 0.14]}>
                <cylinderGeometry args={[0.11, 0.075, 0.24, 8]} />
                <meshStandardMaterial
                  color="#FFF5D4"
                  emissive="#F6C863"
                  emissiveIntensity={1.38 * warmFlicker}
                  roughness={0.18}
                />
              </mesh>
              {/* Pass 22: Sculpted golden brass Mihrab keystone rosette emblem & inlaid threshold runner */}
              <mesh position={[0, 2.94, 0.05]} rotation={[0, 0, Math.PI / 8 + Math.sin(tSec * 0.6) * 0.04]}>
                <ringGeometry args={[0.12, 0.20, 8]} />
                <meshStandardMaterial
                  color="#FFF4CC"
                  emissive="#F6C863"
                  emissiveIntensity={0.62 * warmFlicker}
                  metalness={0.86}
                  roughness={0.2}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Pass 26: Twin brass arch-spandrel inlaid star medallions flanking the Mihrab crown */}
              {[-0.86, 0.86].map((mx, mi) => (
                <mesh key={`mihrab-spandrel-star-${mi}`} position={[mx, 2.52, 0.05]} rotation={[0, 0, Math.PI / 8 + mi * 0.2]}>
                  <ringGeometry args={[0.075, 0.135, 8]} />
                  <meshStandardMaterial
                    color="#FFF4CC"
                    emissive="#F6C863"
                    emissiveIntensity={0.54 * warmFlicker}
                    metalness={0.84}
                    roughness={0.22}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              ))}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0.56]}>
                <planeGeometry args={[2.45, 0.14]} />
                <meshBasicMaterial
                  color="#FFE8A8"
                  transparent
                  opacity={0.18 * warmFlicker}
                  depthWrite={false}
                />
              </mesh>
              {/* Pass 27: Hanging pierced brass sanctuary qandil pendant centered beneath the Mihrab crown */}
              <group position={[0, 2.38, 0.18]} rotation={[0, 0, Math.sin(tSec * 0.9) * 0.035]}>
                <mesh position={[0, 0.24, 0]}>
                  <cylinderGeometry args={[0.012, 0.012, 0.48, 6]} />
                  <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.22} />
                </mesh>
                <mesh position={[0, -0.04, 0]}>
                  <cylinderGeometry args={[0.09, 0.065, 0.22, 8]} />
                  <meshStandardMaterial
                    color="#FFF6D4"
                    emissive="#F6C863"
                    emissiveIntensity={1.22 * warmFlicker}
                    roughness={0.18}
                  />
                </mesh>
              </group>
              {/* Pass 29: Twin PBR sculpted brass muqarnas capital corbels flanking the Mihrab arch springline */}
              {[-1.12, 1.12].map((cxPos, ci) => (
                <group key={`mihrab-corbel-${ci}`} position={[cxPos, 1.92, 0.14]}>
                  <mesh position={[0, 0, 0]}>
                    <cylinderGeometry args={[0.14, 0.08, 0.20, 8]} />
                    <meshStandardMaterial color="#D4AF37" metalness={0.86} roughness={0.24} />
                  </mesh>
                  <mesh position={[0, 0.12, 0]}>
                    <cylinderGeometry args={[0.18, 0.14, 0.08, 8]} />
                    <meshStandardMaterial
                      color="#F6D782"
                      emissive="#F5C76B"
                      emissiveIntensity={0.32 * warmFlicker}
                      metalness={0.82}
                      roughness={0.20}
                    />
                  </mesh>
                </group>
              ))}
              {/* Pass 31: Twin PBR sculpted amber-brass sanctuary hearth finials grounding the Mihrab threshold */}
              {[-1.24, 1.24].map((hxPos, hi) => (
                <group key={`mihrab-hearth-finial-${hi}`} position={[hxPos, 0.06, 0.34]}>
                  <mesh position={[0, 0.08, 0]}>
                    <cylinderGeometry args={[0.09, 0.12, 0.16, 8]} />
                    <meshStandardMaterial color="#B45309" metalness={0.84} roughness={0.28} />
                  </mesh>
                  <mesh position={[0, 0.22, 0]}>
                    <octahedronGeometry args={[0.075, 0]} />
                    <meshStandardMaterial
                      color="#FDE68A"
                      emissive="#F59E0B"
                      emissiveIntensity={0.44 * warmFlicker}
                      metalness={0.76}
                      roughness={0.20}
                    />
                  </mesh>
                </group>
              ))}
              {/* Pass 33: Twin PBR carved sandstone & warm brass courtyard brazier plinths grounding Mihrab side depth */}
              {[-1.62, 1.62].map((bxPos, bi) => (
                <group key={`mihrab-brazier-plinth-${bi}`} position={[bxPos, 0.04, 0.48]}>
                  <mesh position={[0, 0.09, 0]}>
                    <cylinderGeometry args={[0.10, 0.13, 0.18, 8]} />
                    <meshStandardMaterial color="#C8B89A" metalness={0.18} roughness={0.62} />
                  </mesh>
                  <mesh position={[0, 0.22, 0]}>
                    <sphereGeometry args={[0.075, 8, 6]} />
                    <meshStandardMaterial
                      color="#FEF08A"
                      emissive="#F59E0B"
                      emissiveIntensity={0.48 * warmFlicker}
                      metalness={0.72}
                      roughness={0.22}
                    />
                  </mesh>
                </group>
              ))}
              {/* Pass 17: Flanking sculpted brass sanctuary floor lanterns framing the Mihrab niche */}
              {[-1.36, 1.36].map((fx, fi) => (
                <group key={`mihrab-floor-lamp-${fi}`} position={[fx, 0, 0.24]}>
                  <mesh position={[0, 0.34, 0]}>
                    <cylinderGeometry args={[0.06, 0.14, 0.68, 8]} />
                    <meshStandardMaterial color="#D4AF37" roughness={0.26} metalness={0.84} />
                  </mesh>
                  <mesh position={[0, 0.78, 0]}>
                    <cylinderGeometry args={[0.085, 0.065, 0.22, 8]} />
                    <meshStandardMaterial
                      color="#FFF7D6"
                      emissive="#F6C863"
                      emissiveIntensity={1.24 * warmFlicker}
                      roughness={0.18}
                    />
                  </mesh>
                </group>
              ))}
            </group>
            {/* Veined Marble Columns */}
            {[-2.3, 2.3].map((cx) =>
              [-3.9, -1.7, 0.5].map((cz) => (
                <group key={`${cx}-${cz}`} position={[cx, 0, cz]}>
                  <mesh position={[0, 1.45, 0]}>
                    <cylinderGeometry args={[0.16, 0.18, 2.7, 20]} />
                    <meshStandardMaterial map={marbleTex} roughness={0.22} />
                  </mesh>
                  <mesh position={[0, 2.85, 0]}>
                    <boxGeometry args={[0.46, 0.12, 0.46]} />
                    <meshStandardMaterial color="#F2C44E" roughness={0.25} metalness={0.82} />
                  </mesh>
                  {/* Pass 16: Glowing brass marble-column sconce lantern with warm flicker */}
                  <mesh position={[cx < 0 ? 0.24 : -0.24, 1.92, 0]}>
                    <cylinderGeometry args={[0.065, 0.045, 0.20, 8]} />
                    <meshStandardMaterial
                      color="#FFF5D4"
                      emissive="#F6C863"
                      emissiveIntensity={1.15 * warmFlicker}
                      roughness={0.22}
                    />
                  </mesh>
                </group>
              )),
            )}
            {/* Carved Walnut Minbar Steps */}
            {[0, 1, 2, 3, 4].map((s) => (
              <mesh key={s} position={[1.55, 0.22 + s * 0.12, -3.9 - s * 0.25]}>
                <boxGeometry args={[0.7, 0.44 + s * 0.24, 0.26]} />
                <meshStandardMaterial map={parquetTex} roughness={0.42} />
              </mesh>
            ))}
                {/* Gently Swaying Sculpted Brass Masjid Chandelier with 6 Emissive Amber Lantern Cups */}
            <group position={[0, 4.05, -1.6]} rotation={[chandelierSwayX, chandelierYaw, chandelierSwayZ]}>
              {/* Central brass suspension rod + ornamental finial drop */}
              <mesh position={[0, -0.5, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 1.0, 8]} />
                <meshStandardMaterial color="#D4AF37" roughness={0.28} metalness={0.86} />
              </mesh>
              <mesh position={[0, -1.16, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.09, 0.2, 8]} />
                <meshStandardMaterial color="#B5892A" roughness={0.26} metalness={0.88} />
              </mesh>
              {/* Main sculpted brass crown ring */}
              <mesh position={[0, -1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.82, 0.032, 10, 28]} />
                <meshStandardMaterial color="#F2C44E" roughness={0.22} metalness={0.88} />
              </mesh>
              {/* 6 Radial Spokes & Glowing Amber Glass Lantern Cups */}
              {[0, 1, 2, 3, 4, 5].map((ci) => {
                const ca = (ci / 6) * Math.PI * 2;
                const lx = Math.cos(ca) * 0.82;
                const lz = Math.sin(ca) * 0.82;
                return (
                  <group key={`cup-${ci}`} position={[lx, -0.94, lz]}>
                    <mesh position={[0, 0.07, 0]}>
                      <cylinderGeometry args={[0.072, 0.052, 0.16, 8]} />
                      <meshStandardMaterial
                        color="#FFF4CC"
                        emissive="#F6C863"
                        emissiveIntensity={1.25 * warmFlicker}
                        roughness={0.2}
                      />
                    </mesh>
                    <mesh position={[0, -0.02, 0]}>
                      <cylinderGeometry args={[0.068, 0.042, 0.04, 8]} />
                      <meshStandardMaterial color="#D4AF37" roughness={0.25} metalness={0.85} />
                    </mesh>
                  </group>
                );
              })}
              <pointLight position={[0, -1.05, 0]} intensity={1.45 * warmFlicker} distance={8.5} color="#FDE68A" />
            </group>
            {/* Pass 18: Chandelier-coupled C∞ warm golden floor bounce pool grounding masjid sanctuary carpet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, -1.6]}>
              <circleGeometry args={[1.38, 28]} />
              <meshBasicMaterial
                color="#FFEAB2"
                transparent
                opacity={0.11 * warmFlicker}
                depthWrite={false}
              />
            </mesh>
          </group>
        )}

        {/* Deterministic Floating Luminous Dust Motes (pure inanimate atmosphere, C∞ sin^2 wrap fade = 0% pop) */}
        <group>
          {dustMotes.map((m, idx) => {
            const cycle = (((tSec * m.speed + m.phase * 0.2) % 1) + 1) % 1;
            const yPos = 0.35 + cycle * 2.4;
            const xPos = m.x + Math.sin(tSec * 0.75 + m.phase) * 0.18;
            const zPos = m.z + Math.cos(tSec * 0.62 + m.phase) * 0.14;
            const sFade = Math.sin(cycle * Math.PI);
            const fade = sFade * sFade;
            return (
              <mesh key={idx} position={[xPos, yPos, zPos]} scale={0.001 + 0.999 * fade}>
                <sphereGeometry args={[m.radius, 6, 6]} />
                <meshBasicMaterial
                  color={isStreet ? "#FFFBEB" : "#FDE68A"}
                  transparent
                  opacity={fade * (isStreet ? 0.35 : 0.55)}
                />
              </mesh>
            );
          })}
        </group>

        {/* Pass 12: Deterministic low-poly volumetric golden sanctuary light shafts + C∞ floor caustic shimmer */}
        {!isStreet && (
          <group>
            {[-0.85, 0, 0.85].map((sx, sIdx) => (
              <mesh
                key={`pbr-ray-${sIdx}`}
                position={[sx * 1.15, 2.15, -2.1]}
                rotation={[0.24, 0, -sx * 0.22]}
              >
                <coneGeometry args={[0.68, 4.4, 8, 1, true]} />
                <meshBasicMaterial
                  color="#FDE68A"
                  transparent
                  opacity={0.055 + 0.02 * Math.sin(tSec * 1.55 + sIdx * 1.35)}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            ))}
            {[0, 1].map((ci) => {
              const loop = (((tSec * 0.20 + ci * 0.5) % 1) + 1) % 1;
              const env = Math.sin(loop * Math.PI);
              return (
                <mesh key={`pbr-caustic-${ci}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.3 - loop * 3.6]}>
                  <planeGeometry args={[1.65, 0.32]} />
                  <meshBasicMaterial color="#FFF6D2" transparent opacity={env * env * 0.16} depthWrite={false} />
                </mesh>
              );
            })}
            {/* Pass 23: Deterministic C∞ gilded arched window caustics grounding PBR sanctuary floor */}
            {[-1.18, 1.18].map((cx, cIdx) => {
              const winPulse = 0.09 + 0.035 * Math.sin(tSec * 1.45 + cIdx * 1.7);
              return (
                <mesh
                  key={`pbr-window-caustic-${cIdx}`}
                  rotation={[-Math.PI / 2, 0, cIdx === 0 ? 0.12 : -0.12]}
                  position={[cx, 0.017, isStudy ? -1.45 : -2.25]}
                >
                  <circleGeometry args={[0.72, 18]} />
                  <meshBasicMaterial
                    color="#FFE9AD"
                    transparent
                    opacity={winPulse * warmFlicker}
                    depthWrite={false}
                  />
                </mesh>
              );
            })}
            {/* Pass 24: Inlaid octagonal brass floor compass medallion with C∞ specular breath grounding PBR aisle */}
            <mesh
              rotation={[-Math.PI / 2, 0, Math.PI / 8 + Math.sin(tSec * 0.35) * 0.04]}
              position={[0, 0.018, isStudy ? -1.85 : -2.65]}
            >
              <ringGeometry args={[0.42, 0.56, 8]} />
              <meshBasicMaterial
                color="#FDE68A"
                transparent
                opacity={(0.14 + 0.05 * Math.sin(tSec * 1.75)) * warmFlicker}
                depthWrite={false}
              />
            </mesh>
            {/* Pass 27: Sculpted brass sanctuary dado inlay rail with C∞ warm specular breath */}
            <mesh position={[0, 1.08, isStudy ? -3.52 : -5.14]}>
              <boxGeometry args={[4.4, 0.045, 0.04]} />
              <meshStandardMaterial
                color="#F6D57A"
                emissive="#D9A441"
                emissiveIntensity={(0.32 + 0.12 * Math.sin(tSec * 1.65)) * warmFlicker}
                metalness={0.86}
                roughness={0.22}
              />
            </mesh>
            {/* Pass 34: Twin carved brass Andalusian sanctuary niche wall sconces with C∞ amber filament breath */}
            {[-2.08, 2.08].map((sx, si) => (
              <group key={`pbr-niche-sconce-${si}`} position={[sx, 1.72, isStudy ? -2.95 : -4.45]}>
                <mesh position={[0, -0.10, 0]}>
                  <cylinderGeometry args={[0.065, 0.045, 0.18, 6]} />
                  <meshStandardMaterial color="#D4A64A" metalness={0.86} roughness={0.24} />
                </mesh>
                <mesh position={[0, 0.08, 0]}>
                  <octahedronGeometry args={[0.105, 0]} />
                  <meshStandardMaterial
                    color="#FFF8DE"
                    emissive="#F5C156"
                    emissiveIntensity={(0.92 + 0.22 * Math.sin(tSec * 2.35 + si * 1.5)) * warmFlicker}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 35: Inlaid marble-and-silver sanctuary courtyard sundial plinth with gentle meridian gnomon glint (re-spaced cleanly along front-right aisle) */}
            <group position={[1.38, 0, isStudy ? -1.55 : -2.25]}>
              <mesh position={[0, 0.44, 0]}>
                <cylinderGeometry args={[0.15, 0.18, 0.88, 8]} />
                <meshStandardMaterial map={marbleTex} roughness={0.28} metalness={0.14} />
              </mesh>
              <mesh position={[0, 0.90, 0]}>
                <cylinderGeometry args={[0.20, 0.20, 0.04, 12]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.86} roughness={0.20} />
              </mesh>
              <mesh position={[0, 0.98, 0]} rotation={[0, Math.sin(tSec * 0.7) * 0.18, 0]}>
                <coneGeometry args={[0.06, 0.16, 4]} />
                <meshStandardMaterial
                  color="#F5C76B"
                  emissive="#F5C156"
                  emissiveIntensity={0.48 + 0.18 * Math.sin(tSec * 2.2)}
                  metalness={0.88}
                  roughness={0.18}
                />
              </mesh>
            </group>
            {/* Pass 36: Twin PBR octagonal turquoise-glass & brass sanctuary floor fanous lanterns with C∞ starlight breath */}
            {[-1.82, 1.82].map((fx, fi) => (
              <group key={`pbr-turquoise-fanous-${fi}`} position={[fx, 0, isStudy ? -2.10 : -3.15]}>
                <mesh position={[0, 0.22, 0]}>
                  <cylinderGeometry args={[0.095, 0.125, 0.44, 8]} />
                  <meshStandardMaterial color="#CBD5E1" roughness={0.38} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.56, 0]}>
                  <cylinderGeometry args={[0.09, 0.075, 0.26, 8]} />
                  <meshStandardMaterial
                    color="#5EEAD4"
                    emissive="#2DD4BF"
                    emissiveIntensity={(0.88 + 0.24 * Math.sin(tSec * 2.45 + fi * 1.6)) * warmFlicker}
                    roughness={0.20}
                  />
                </mesh>
                <mesh position={[0, 0.76, 0]}>
                  <coneGeometry args={[0.11, 0.14, 8]} />
                  <meshStandardMaterial color="#D9A441" metalness={0.86} roughness={0.22} />
                </mesh>
              </group>
            ))}
            {/* Pass 38: Carved walnut astronomer astrolabe plinth with rotating gilded brass reticle ring */}
            <group position={[-1.48, 0, isStudy ? -2.25 : -3.25]}>
              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.13, 0.17, 0.84, 8]} />
                <meshStandardMaterial color="#5C3A21" roughness={0.40} metalness={0.18} />
              </mesh>
              <mesh position={[0, 0.98, 0]} rotation={[0, tSec * 0.45, 0]}>
                <torusGeometry args={[0.16, 0.022, 8, 16]} />
                <meshStandardMaterial
                  color="#F5C76B"
                  emissive="#D99A2E"
                  emissiveIntensity={0.46 + 0.16 * Math.sin(tSec * 2.1)}
                  metalness={0.88}
                  roughness={0.18}
                />
              </mesh>
              <mesh position={[0, 0.98, 0]} rotation={[0, -tSec * 0.65, Math.PI / 4]}>
                <torusGeometry args={[0.10, 0.014, 6, 12]} />
                <meshStandardMaterial color="#FEF08A" metalness={0.90} roughness={0.16} />
              </mesh>
            </group>
            {/* Pass 41: Turned walnut & brass celestial armillary sphere pedestal balancing sanctuary aisle symmetry */}
            <group position={[1.48, 0, isStudy ? -2.25 : -3.25]}>
              <mesh position={[0, 0.42, 0]}>
                <cylinderGeometry args={[0.12, 0.16, 0.84, 8]} />
                <meshStandardMaterial color="#5C3A21" roughness={0.40} metalness={0.18} />
              </mesh>
              <mesh position={[0, 1.00, 0]} rotation={[tSec * 0.35, tSec * 0.50, 0]}>
                <torusGeometry args={[0.165, 0.020, 8, 16]} />
                <meshStandardMaterial
                  color="#F5C76B"
                  emissive="#D99A2E"
                  emissiveIntensity={0.48 + 0.16 * Math.sin(tSec * 2.0 + 0.8)}
                  metalness={0.88}
                  roughness={0.18}
                />
              </mesh>
              <mesh position={[0, 1.00, 0]} rotation={[Math.PI / 2, -tSec * 0.58, 0.35]}>
                <torusGeometry args={[0.115, 0.015, 6, 14]} />
                <meshStandardMaterial color="#93C5FD" emissive="#3B82F6" emissiveIntensity={0.34} metalness={0.78} roughness={0.20} />
              </mesh>
            </group>
            {/* Pass 30: Twin sculpted brass-capped sanctuary aisle threshold plinth finials with C∞ warm bounce */}
            {[-1.56, 1.56].map((px, pi) => (
              <mesh key={`pbr-aisle-finial-${pi}`} position={[px, 0.24, isStudy ? -1.85 : -2.65]}>
                <cylinderGeometry args={[0.075, 0.105, 0.48, 8]} />
                <meshStandardMaterial
                  color="#E8C778"
                  emissive="#C89336"
                  emissiveIntensity={(0.24 + 0.10 * Math.sin(tSec * 1.85 + pi * 1.3)) * warmFlicker}
                  metalness={0.84}
                  roughness={0.26}
                />
              </mesh>
            ))}
            {/* Pass 24: Sculpted hanging sanctuary brass lantern pendants with deterministic C∞ warm amber breath */}
            {[-1.42, 1.42].map((lx, li) => {
              const pGlow = 0.95 + 0.24 * Math.sin(tSec * 2.4 + li * 1.6);
              return (
                <group key={`pbr-pendant-lamp-${li}`} position={[lx, 2.86, isStudy ? -2.85 : -4.25]}>
                  <mesh position={[0, 0.34, 0]}>
                    <cylinderGeometry args={[0.015, 0.015, 0.68, 6]} />
                    <meshStandardMaterial color="#D4AF37" metalness={0.88} roughness={0.22} />
                  </mesh>
                  <mesh position={[0, -0.06, 0]}>
                    <cylinderGeometry args={[0.088, 0.062, 0.24, 6]} />
                    <meshStandardMaterial
                      color="#FFF7DC"
                      emissive="#F6C863"
                      emissiveIntensity={pGlow * warmFlicker}
                      roughness={0.18}
                    />
                  </mesh>
                </group>
              );
            })}
            {/* Pass 15: Sculpted brass sanctuary wall sconces with deterministic C∞ warm flame breath */}
            {[-2.05, 2.05].map((wx, wi) => (
              <group key={`pbr-sconce-${wi}`} position={[wx, 2.18, isStudy ? -3.55 : -5.18]}>
                <mesh position={[0, -0.14, 0]}>
                  <cylinderGeometry args={[0.04, 0.07, 0.14, 8]} />
                  <meshStandardMaterial color="#D4AF37" roughness={0.26} metalness={0.85} />
                </mesh>
                <mesh position={[0, 0.04, 0]}>
                  <cylinderGeometry args={[0.095, 0.068, 0.24, 8]} />
                  <meshStandardMaterial
                    color="#FFF6D6"
                    emissive="#F6C863"
                    emissiveIntensity={1.18 * warmFlicker}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 31: Sculpted brass sanctuary floor mabkhara incense plinths with C∞ rising mist rings */}
            {[-1.58, 1.58].map((mx, mi) => {
              const mLoop = (((tSec * 0.38 + mi * 0.5) % 1) + 1) % 1;
              const mSin = Math.sin(mLoop * Math.PI);
              return (
                <group key={`pass31-mabkhara-${mi}`} position={[mx, 0, isStudy ? -2.45 : -3.65]}>
                  <mesh position={[0, 0.32, 0]}>
                    <cylinderGeometry args={[0.11, 0.14, 0.64, 6]} />
                    <meshStandardMaterial color="#6B3A1E" roughness={0.48} metalness={0.18} />
                  </mesh>
                  <mesh position={[0, 0.72, 0]}>
                    <cylinderGeometry args={[0.13, 0.08, 0.18, 6]} />
                    <meshStandardMaterial
                      color="#F6D57A"
                      emissive="#D9A441"
                      emissiveIntensity={0.45 * warmFlicker}
                      metalness={0.86}
                      roughness={0.22}
                    />
                  </mesh>
                  <mesh
                    position={[Math.sin(tSec * 1.4 + mi * 1.9) * 0.03, 0.88 + mLoop * 0.52, 0]}
                    rotation={[Math.PI / 2, 0, 0]}
                    scale={0.65 + mLoop * 0.85}
                  >
                    <ringGeometry args={[0.035, 0.052, 12]} />
                    <meshBasicMaterial
                      color="#FFF8E2"
                      transparent
                      opacity={mSin * mSin * 0.24}
                      side={THREE.DoubleSide}
                      depthWrite={false}
                    />
                  </mesh>
                </group>
              );
            })}
            {/* Pass 34: Sculpted walnut-brass scriptorium plinth lanterns & travertine sanctuary meridian floor ring */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, isStudy ? -1.4 : -2.2]}>
              <ringGeometry args={[0.68, 0.78, 12]} />
              <meshBasicMaterial
                color="#FDE68A"
                transparent
                opacity={(0.12 + 0.05 * Math.sin(tSec * 1.55)) * warmFlicker}
                depthWrite={false}
              />
            </mesh>
            {[-1.82, 1.82].map((sx, si) => (
              <group key={`pass34-scriptorium-plinth-${si}`} position={[sx, 0, isStudy ? -1.35 : -2.35]}>
                <mesh position={[0, 0.36, 0]}>
                  <cylinderGeometry args={[0.09, 0.12, 0.72, 6]} />
                  <meshStandardMaterial color="#5C3A21" roughness={0.44} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.80, 0]}>
                  <octahedronGeometry args={[0.10, 0]} />
                  <meshStandardMaterial
                    color="#FFF6D6"
                    emissive="#F5C76B"
                    emissiveIntensity={(0.85 + 0.18 * Math.sin(tSec * 2.3 + si * 1.4)) * warmFlicker}
                    metalness={0.82}
                    roughness={0.20}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 37: PBR carved cedar & brass sanctuary floor sconces with emerald-gold lantern cores */}
            {[-1.24, 1.24].map((cxS, ci) => (
              <group key={`pass37-cedar-sconce-${ci}`} position={[cxS, 0, isStudy ? -2.05 : -3.05]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.075, 0.105, 0.56, 6]} />
                  <meshStandardMaterial color="#6B3A1E" roughness={0.46} metalness={0.14} />
                </mesh>
                <mesh position={[0, 0.64, 0]}>
                  <octahedronGeometry args={[0.095, 0]} />
                  <meshStandardMaterial
                    color="#A7F3D0"
                    emissive="#10B981"
                    emissiveIntensity={(0.82 + 0.18 * Math.sin(tSec * 2.1 + ci * 1.6)) * warmFlicker}
                    metalness={0.45}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 40: Symmetrical PBR fluted limestone & sapphire-glass mihrab qandil pedestals anchoring rear sanctuary depth */}
            {[-1.66, 1.66].map((qx, qi) => (
              <group key={`pass40-sapphire-qandil-pedestal-${qi}`} position={[qx, 0, isStudy ? -2.95 : -4.35]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.085, 0.115, 0.56, 8]} />
                  <meshStandardMaterial map={marbleTex} roughness={0.34} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.68, 0]}>
                  <cylinderGeometry args={[0.095, 0.075, 0.28, 8]} />
                  <meshStandardMaterial
                    color="#93C5FD"
                    emissive="#3B82F6"
                    emissiveIntensity={(0.90 + 0.22 * Math.sin(tSec * 2.35 + qi * 1.5)) * warmFlicker}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, 0.88, 0]}>
                  <coneGeometry args={[0.11, 0.14, 8]} />
                  <meshStandardMaterial color="#D9A441" metalness={0.86} roughness={0.22} />
                </mesh>
              </group>
            ))}
            {(() => {
              const midPedKey = `${beat.world3d || ""}:${beat.realAction || ""}`;
              const midPedestalSlot = Math.abs(midPedKey.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 42)) % 15;
              return (
                <>
            {/* Pass 42: Symmetrical PBR fluted marble & jade-glass courtyard mishkat pedestals framing sanctuary colonnade */}
            {midPedestalSlot === 0 && [-1.38, 1.38].map((jx, ji) => (
              <group key={`pass42-jade-mishkat-pedestal-${ji}`} position={[jx, 0, isStudy ? -2.65 : -3.95]}>
                <mesh position={[0, 0.26, 0]}>
                  <cylinderGeometry args={[0.08, 0.11, 0.52, 8]} />
                  <meshStandardMaterial map={marbleTex} roughness={0.32} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.64, 0]}>
                  <cylinderGeometry args={[0.09, 0.072, 0.26, 8]} />
                  <meshStandardMaterial
                    color="#6EE7B7"
                    emissive="#10B981"
                    emissiveIntensity={(0.88 + 0.20 * Math.sin(tSec * 2.25 + ji * 1.6)) * warmFlicker}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, 0.84, 0]}>
                  <coneGeometry args={[0.105, 0.13, 8]} />
                  <meshStandardMaterial color="#D9A441" metalness={0.86} roughness={0.22} />
                </mesh>
              </group>
            ))}
            {/* Pass 44: Symmetrical PBR fluted marble & brass Qibla armillary pedestals framing sanctuary horizon */}
            {midPedestalSlot === 1 && [-2.04, 2.04].map((ax, ai) => (
              <group key={`pass44-qibla-armillary-pedestal-${ai}`} position={[ax, 0, isStudy ? -2.25 : -3.45]}>
                <mesh position={[0, 0.30, 0]}>
                  <cylinderGeometry args={[0.08, 0.11, 0.60, 8]} />
                  <meshStandardMaterial map={marbleTex} roughness={0.32} metalness={0.14} />
                </mesh>
                <mesh position={[0, 0.76, 0]} rotation={[0.24, Math.sin(tSec * 0.9 + ai * 1.4) * 0.32, 0]}>
                  <torusGeometry args={[0.15, 0.018, 6, 16]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#D97706"
                    emissiveIntensity={(0.65 + 0.18 * Math.sin(tSec * 2.2 + ai)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.20}
                  />
                </mesh>
                <mesh position={[0, 0.76, 0]}>
                  <octahedronGeometry args={[0.055, 0]} />
                  <meshStandardMaterial
                    color="#6EE7B7"
                    emissive="#10B981"
                    emissiveIntensity={(0.92 + 0.18 * Math.sin(tSec * 2.5 + ai * 1.5)) * warmFlicker}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 45: Symmetrical PBR carved limestone & brass Cordoba sundial pedestals grounding sanctuary aisle */}
            {midPedestalSlot === 2 && [-1.78, 1.78].map((sx, si) => (
              <group key={`pass45-cordoba-sundial-pedestal-${si}`} position={[sx, 0, isStudy ? -2.65 : -3.85]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.085, 0.115, 0.56, 8]} />
                  <meshStandardMaterial color="#D6C7B2" roughness={0.44} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.60, 0]}>
                  <cylinderGeometry args={[0.14, 0.14, 0.04, 12]} />
                  <meshStandardMaterial
                    color="#D97706"
                    emissive="#B45309"
                    emissiveIntensity={(0.48 + 0.14 * Math.sin(tSec * 2.0 + si)) * warmFlicker}
                    metalness={0.86}
                    roughness={0.22}
                  />
                </mesh>
                <mesh position={[0, 0.70, 0]} rotation={[0, Math.sin(tSec * 0.8 + si) * 0.35, 0.22]}>
                  <coneGeometry args={[0.04, 0.16, 4]} />
                  <meshStandardMaterial color="#FDE68A" metalness={0.90} roughness={0.16} />
                </mesh>
              </group>
            ))}
            {/* Pass 44: Symmetrical PBR fluted sandstone & amber-glass Damascus qandil pedestals framing sanctuary aisle */}
            {midPedestalSlot === 3 && [-1.92, 1.92].map((dx, di) => (
              <group key={`pass44-amber-qandil-pedestal-${di}`} position={[dx, 0, isStudy ? -3.15 : -4.65]}>
                <mesh position={[0, 0.27, 0]}>
                  <cylinderGeometry args={[0.082, 0.112, 0.54, 8]} />
                  <meshStandardMaterial map={marbleTex} color="#D8C8AE" roughness={0.38} metalness={0.10} />
                </mesh>
                <mesh position={[0, 0.65, 0]}>
                  <cylinderGeometry args={[0.092, 0.072, 0.26, 8]} />
                  <meshStandardMaterial
                    color="#FBBF24"
                    emissive="#D97706"
                    emissiveIntensity={(0.90 + 0.22 * Math.sin(tSec * 2.3 + di * 1.4)) * warmFlicker}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, 0.85, 0]}>
                  <coneGeometry args={[0.108, 0.135, 8]} />
                  <meshStandardMaterial color="#2DD4BF" emissive="#0D9488" emissiveIntensity={0.32} metalness={0.74} roughness={0.24} />
                </mesh>
              </group>
            ))}
            {/* Pass 47: Symmetrical PBR carved Cordoba alabaster & bronze sanctuary lantern pedestals framing colonnade */}
            {midPedestalSlot === 4 && [-1.56, 1.56].map((ax, ai) => (
              <group key={`pass47-cordoba-alabaster-pedestal-${ai}`} position={[ax, 0, isStudy ? -2.92 : -4.22]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.075, 0.105, 0.56, 8]} />
                  <meshStandardMaterial map={marbleTex} roughness={0.30} metalness={0.14} />
                </mesh>
                <mesh position={[0, 0.68, 0]}>
                  <cylinderGeometry args={[0.085, 0.068, 0.28, 8]} />
                  <meshStandardMaterial
                    color="#FEF3C7"
                    emissive="#F5C76B"
                    emissiveIntensity={(0.90 + 0.18 * Math.sin(tSec * 2.35 + ai * 1.5)) * warmFlicker}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, 0.88, 0]}>
                  <coneGeometry args={[0.10, 0.125, 8]} />
                  <meshStandardMaterial color="#B45309" metalness={0.85} roughness={0.22} />
                </mesh>
              </group>
            ))}
            {/* Pass 47: Symmetrical PBR carved cedar & brass Fez water-astrolabe pedestals grounding sanctuary aisle */}
            {midPedestalSlot === 5 && [-2.06, 2.06].map((fx, fi) => (
              <group key={`pass47-fez-water-astrolabe-${fi}`} position={[fx, 0, isStudy ? -2.95 : -4.25]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#5C3A21" roughness={0.46} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.60, 0]}>
                  <cylinderGeometry args={[0.145, 0.145, 0.04, 12]} />
                  <meshStandardMaterial
                    color="#0F766E"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.46 + 0.14 * Math.sin(tSec * 2.1 + fi)) * warmFlicker}
                    metalness={0.35}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, 0.74, 0]} rotation={[0, Math.sin(tSec * 0.85 + fi) * 0.42, 0]}>
                  <torusGeometry args={[0.11, 0.018, 6, 12]} />
                  <meshStandardMaterial color="#F5C76B" metalness={0.88} roughness={0.20} />
                </mesh>
              </group>
            ))}
            {/* Pass 48: Symmetrical PBR carved Qayrawan limestone & emerald-glass sanctuary lantern pedestals framing colonnade */}
            {midPedestalSlot === 6 && [-1.46, 1.46].map((qx4, qi4) => (
              <group key={`pass48-qayrawan-emerald-pedestal-${qi4}`} position={[qx4, 0, isStudy ? -2.78 : -4.08]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.076, 0.106, 0.56, 8]} />
                  <meshStandardMaterial map={marbleTex} color="#D6C7B2" roughness={0.34} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.68, 0]}>
                  <cylinderGeometry args={[0.086, 0.068, 0.28, 8]} />
                  <meshStandardMaterial
                    color="#6EE7B7"
                    emissive="#10B981"
                    emissiveIntensity={(0.90 + 0.18 * Math.sin(tSec * 2.3 + qi4 * 1.6)) * warmFlicker}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, 0.88, 0]}>
                  <coneGeometry args={[0.102, 0.125, 8]} />
                  <meshStandardMaterial color="#D9A441" metalness={0.86} roughness={0.22} />
                </mesh>
              </group>
            ))}
            {/* Pass 49: Symmetrical PBR carved Granada marble & brass Qibla quadrant pedestals grounding sanctuary colonnade */}
            {midPedestalSlot === 7 && [-2.24, 2.24].map((gx9, gi9) => (
              <group key={`pass49-granada-quadrant-${gi9}`} position={[gx9, 0, isStudy ? -3.15 : -4.55]}>
                <mesh position={[0, 0.29, 0]}>
                  <cylinderGeometry args={[0.082, 0.110, 0.58, 8]} />
                  <meshStandardMaterial color="#E7E2D8" roughness={0.38} metalness={0.08} />
                </mesh>
                <mesh position={[0, 0.62, 0]} rotation={[0, Math.sin(tSec * 0.78 + gi9) * 0.36, 0]}>
                  <torusGeometry args={[0.115, 0.017, 6, 12, Math.PI * 0.55]} />
                  <meshStandardMaterial
                    color="#D99B2B"
                    emissive="#F59E0B"
                    emissiveIntensity={(0.36 + 0.14 * Math.sin(tSec * 2.0 + gi9)) * warmFlicker}
                    metalness={0.86}
                    roughness={0.20}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 50: Symmetrical PBR carved walnut & brass Granada celestial globe pedestals framing sanctuary aisle */}
            {midPedestalSlot === 8 && [-2.28, 2.28].map((gx, gi) => (
              <group key={`pass50-granada-celestial-globe-${gi}`} position={[gx, 0, isStudy ? -3.35 : -4.65]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.082, 0.112, 0.56, 8]} />
                  <meshStandardMaterial color="#5C3A21" roughness={0.44} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.72, 0]}>
                  <sphereGeometry args={[0.095, 10, 8]} />
                  <meshStandardMaterial
                    color="#1D4ED8"
                    emissive="#3B82F6"
                    emissiveIntensity={(0.46 + 0.14 * Math.sin(tSec * 2.0 + gi)) * warmFlicker}
                    metalness={0.32}
                    roughness={0.20}
                  />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.45, Math.sin(tSec * 0.80 + gi) * 0.50, 0]}>
                  <torusGeometry args={[0.132, 0.016, 6, 12]} />
                  <meshStandardMaterial color="#F5C76B" metalness={0.90} roughness={0.18} />
                </mesh>
              </group>
            ))}
            {/* Pass 50: Symmetrical PBR carved Samarkand marble & brass meridian sextant pedestals grounding sanctuary colonnade */}
            {midPedestalSlot === 9 && [-2.42, 2.42].map((sx0, si0) => (
              <group key={`pass50-samarkand-sextant-${si0}`} position={[sx0, 0, isStudy ? -3.32 : -4.78]}>
                <mesh position={[0, 0.30, 0]}>
                  <cylinderGeometry args={[0.084, 0.112, 0.60, 8]} />
                  <meshStandardMaterial color="#D8CFC2" roughness={0.38} metalness={0.08} />
                </mesh>
                <mesh position={[0, 0.64, 0]} rotation={[0, Math.sin(tSec * 0.74 + si0) * 0.38, 0]}>
                  <torusGeometry args={[0.12, 0.017, 6, 12, Math.PI * 0.65]} />
                  <meshStandardMaterial
                    color="#D9A441"
                    emissive="#60A5FA"
                    emissiveIntensity={(0.36 + 0.14 * Math.sin(tSec * 2.1 + si0)) * warmFlicker}
                    metalness={0.86}
                    roughness={0.20}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 52: Symmetrical PBR lapis-marble & brass Samarkand meridian sextant pedestals framing sanctuary aisle */}
            {midPedestalSlot === 10 && [-2.52, 2.52].map((sx, si) => (
              <group key={`pass52-samarkand-sextant-${si}`} position={[sx, 0, isStudy ? -3.85 : -5.15]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#1E3A8A" roughness={0.38} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0, Math.sin(tSec * 0.72 + si) * 0.42, Math.PI * 0.25]}>
                  <torusGeometry args={[0.138, 0.018, 6, 12, Math.PI * 0.85]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#F59E0B"
                    emissiveIntensity={(0.36 + 0.12 * Math.sin(tSec * 2.1 + si)) * warmFlicker}
                    metalness={0.90}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 53: Symmetrical PBR carved limestone & brass Qayrawan equatorial ring pedestals framing sanctuary aisle */}
            {midPedestalSlot === 11 && [-2.64, 2.64].map((qx, qi) => (
              <group key={`pass53-qayrawan-equatorial-ring-${qi}`} position={[qx, 0, isStudy ? -3.98 : -5.32]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.082, 0.112, 0.56, 8]} />
                  <meshStandardMaterial color="#D6C5A5" roughness={0.42} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.73, 0]} rotation={[0.42, Math.sin(tSec * 0.70 + qi) * 0.46, 0]}>
                  <torusGeometry args={[0.136, 0.017, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.34 + 0.12 * Math.sin(tSec * 2.0 + qi)) * warmFlicker}
                    metalness={0.90}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 54: Symmetrical PBR Baghdad marble & brass House of Wisdom armillary pedestals grounding sanctuary colonnade */}
            {midPedestalSlot === 12 && [-2.62, 2.62].map((bx4, bi4) => (
              <group key={`pass54-baghdad-armillary-${bi4}`} position={[bx4, 0, isStudy ? -3.58 : -4.95]}>
                <mesh position={[0, 0.29, 0]}>
                  <cylinderGeometry args={[0.082, 0.112, 0.58, 8]} />
                  <meshStandardMaterial map={marbleTex} color="#E2DDD4" roughness={0.34} metalness={0.12} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.35, Math.sin(tSec * 0.78 + bi4) * 0.46, 0]}>
                  <torusGeometry args={[0.132, 0.016, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.38 + 0.14 * Math.sin(tSec * 2.0 + bi4)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 54: Symmetrical PBR carved Nishapur turquoise-marble & brass torquetum pedestals grounding sanctuary colonnade */}
            {midPedestalSlot === 13 && [-2.24, 2.24].map((nx54, ni54) => (
              <group key={`pass54-nishapur-torquetum-${ni54}`} position={[nx54, 0, isStudy ? -3.58 : -4.96]}>
                <mesh position={[0, 0.29, 0]}>
                  <cylinderGeometry args={[0.082, 0.110, 0.58, 8]} />
                  <meshStandardMaterial color="#0D9488" roughness={0.36} metalness={0.18} />
                </mesh>
                <mesh position={[0, 0.68, 0]} rotation={[0.32, Math.sin(tSec * 0.70 + ni54) * 0.44, 0]}>
                  <torusGeometry args={[0.132, 0.017, 6, 12]} />
                  <meshStandardMaterial
                    color="#D9A441"
                    emissive="#2DD4BF"
                    emissiveIntensity={(0.36 + 0.13 * Math.sin(tSec * 2.05 + ni54)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 53: Symmetrical PBR Damascus emerald-limestone & brass equatorial sundial pedestals framing sanctuary aisle */}
            {midPedestalSlot === 14 && [-2.68, 2.68].map((dx53, di53) => (
              <group key={`pass53-damascus-sundial-${di53}`} position={[dx53, 0, isStudy ? -4.05 : -5.35]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#047857" roughness={0.36} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.42, Math.sin(tSec * 0.70 + di53) * 0.44, 0]}>
                  <torusGeometry args={[0.136, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#FEF08A"
                    emissive="#10B981"
                    emissiveIntensity={(0.36 + 0.12 * Math.sin(tSec * 2.0 + di53)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
                </>
              );
            })()}
            {(() => {
              const pedKey = `${beat.world3d || ""}:${beat.realAction || ""}`;
              const outerPedestalSlot = Math.abs(pedKey.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 65)) % 41;
              return (
                <>
            {/* Pass 58: Symmetrical PBR Maragheh basalt & gilded brass mural quadrant pedestals framing sanctuary aisle */}
            {outerPedestalSlot === 0 && [-2.48, 2.48].map((mx58, mi58) => (
              <group key={`pass58-maragheh-quadrant-${mi58}`} position={[mx58, 0, isStudy ? -4.35 : -5.65]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#312E81" roughness={0.38} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.38, Math.sin(tSec * 0.68 + mi58) * 0.44, 0]}>
                  <torusGeometry args={[0.136, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#818CF8"
                    emissiveIntensity={(0.36 + 0.12 * Math.sin(tSec * 2.02 + mi58)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 59: Symmetrical PBR Toledo marble & gilded brass astrolabe pedestals framing sanctuary aisle */}
            {outerPedestalSlot === 1 && [-2.56, 2.56].map((tx59, ti59) => (
              <group key={`pass59-toledo-astrolabe-${ti59}`} position={[tx59, 0, isStudy ? -4.45 : -5.75]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#1E3A8A" roughness={0.34} metalness={0.24} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.42, Math.sin(tSec * 0.70 + ti59) * 0.46, 0]}>
                  <torusGeometry args={[0.138, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.36 + 0.12 * Math.sin(tSec * 2.04 + ti59)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 61: Symmetrical PBR Fustat carved limestone & gilded brass planispheric astrolabe pedestals framing sanctuary aisle */}
            {outerPedestalSlot === 2 && [-2.62, 2.62].map((fx61, fi61) => (
              <group key={`pass61-fustat-astrolabe-${fi61}`} position={[fx61, 0, isStudy ? -4.55 : -5.88]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.082, 0.112, 0.56, 8]} />
                  <meshStandardMaterial color="#C2AB84" roughness={0.42} metalness={0.14} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.34, Math.sin(tSec * 0.72 + fi61) * 0.48, 0]}>
                  <torusGeometry args={[0.138, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.36 + 0.12 * Math.sin(tSec * 2.06 + fi61)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 62: Symmetrical PBR Merv Seljuk glazed turquoise-brick & gilded brass armillary sphere pedestals framing sanctuary aisle */}
            {outerPedestalSlot === 3 && [-2.78, 2.78].map((mx62, mi62) => (
              <group key={`pass62-merv-armillary-${mi62}`} position={[mx62, 0, isStudy ? -4.72 : -6.08]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#0F766E" roughness={0.34} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.36, Math.sin(tSec * 0.70 + mi62) * 0.50, 0]}>
                  <torusGeometry args={[0.140, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 2.04 + mi62)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 64: Symmetrical PBR Merv alabaster-lapis & gilded brass hydrostatic wisdom balance pedestals framing sanctuary aisle */}
            {outerPedestalSlot === 4 && [-2.68, 2.68].map((mx64, mi64) => (
              <group key={`pass64-merv-balance-${mi64}`} position={[mx64, 0, isStudy ? -4.60 : -5.92]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.082, 0.112, 0.56, 8]} />
                  <meshStandardMaterial color="#CBD5E1" roughness={0.38} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.4 + mi64), Math.sin(tSec * 0.66 + mi64) * 0.42, 0]}>
                  <torusGeometry args={[0.136, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#3B82F6"
                    emissiveIntensity={(0.36 + 0.12 * Math.sin(tSec * 2.04 + mi64)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 65: Symmetrical PBR Mardin Artuqid honey-limestone & gilded brass water-clock pedestals framing sanctuary aisle */}
            {outerPedestalSlot === 7 && [-2.74, 2.74].map((mx65, mi65) => (
              <group key={`pass65-mardin-clock-${mi65}`} position={[mx65, 0, isStudy ? -4.64 : -5.98]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#D6AE7B" roughness={0.40} metalness={0.14} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.07 * Math.sin(tSec * 1.38 + mi65), Math.sin(tSec * 0.64 + mi65) * 0.44, 0]}>
                  <torusGeometry args={[0.138, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#0EA5E9"
                    emissiveIntensity={(0.36 + 0.12 * Math.sin(tSec * 2.02 + mi65)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 60: Symmetrical PBR Palermo cobalt-marble & gilded brass astrolabe pedestals framing sanctuary aisle */}
            {outerPedestalSlot === 5 && [-2.62, 2.62].map((tx60, ti60) => (
              <group key={`pass60-palermo-astrolabe-${ti60}`} position={[tx60, 0, isStudy ? -4.55 : -5.85]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.086, 0.116, 0.56, 8]} />
                  <meshStandardMaterial color="#1E3A8A" roughness={0.36} metalness={0.24} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.32, Math.sin(tSec * 0.72 + ti60) * 0.48, 0]}>
                  <torusGeometry args={[0.140, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 2.06 + ti60)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 60: Symmetrical PBR Merv lapis-marble & gilded brass armillary pedestals framing sanctuary aisle */}
            {outerPedestalSlot === 6 && [-2.62, 2.62].map((tx60, ti60) => (
              <group key={`pass60-merv-armillary-${ti60}`} position={[tx60, 0, isStudy ? -4.58 : -5.88]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#1D4ED8" roughness={0.32} metalness={0.26} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.44, Math.sin(tSec * 0.72 + ti60) * 0.48, 0]}>
                  <torusGeometry args={[0.140, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#2563EB"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 2.08 + ti60)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 66: Symmetrical PBR Khiva turquoise-majolica & gilded brass equatorial sundial pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 8 && [-2.64, 2.64].map((kx65, ki65) => (
              <group key={`pass65-khiva-sundial-${ki65}`} position={[kx65, 0, isStudy ? -4.56 : -5.86]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#0F766E" roughness={0.32} metalness={0.24} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.38, Math.sin(tSec * 0.70 + ki65) * 0.46, 0]}>
                  <torusGeometry args={[0.138, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 2.06 + ki65)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 67: Symmetrical PBR Rayy white-marble & gilded brass Al-Khujandi mural sextant pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 9 && [-2.68, 2.68].map((rx67, ri67) => (
              <group key={`pass67-rayy-sextant-${ri67}`} position={[rx67, 0, isStudy ? -4.58 : -5.88]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#CBD5E1" roughness={0.34} metalness={0.18} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.32, Math.sin(tSec * 0.68 + ri67) * 0.44, 0]}>
                  <torusGeometry args={[0.138, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 2.04 + ri67)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 68: Symmetrical PBR Sivas Seljuk honey-limestone & gilded brass sundial pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 10 && [-2.74, 2.74].map((sx68, si68) => (
              <group key={`pass68-sivas-sundial-${si68}`} position={[sx68, 0, isStudy ? -4.64 : -5.96]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#D6AE7B" roughness={0.38} metalness={0.14} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.07 * Math.sin(tSec * 1.36 + si68), Math.sin(tSec * 0.62 + si68) * 0.44, 0]}>
                  <torusGeometry args={[0.138, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.36 + 0.12 * Math.sin(tSec * 2.00 + si68)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 69: Symmetrical PBR Samarra spiral-fluted alabaster & gilded brass Malwiya azimuth pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 11 && [-2.68, 2.68].map((sx69, si69) => (
              <group key={`pass69-samarra-azimuth-${si69}`} position={[sx69, 0, isStudy ? -4.58 : -5.88]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.32} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.34, Math.sin(tSec * 0.66 + si69) * 0.46, 0]}>
                  <torusGeometry args={[0.138, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 2.02 + si69)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 70: Symmetrical PBR Qazvin lapis-marble & gilded brass celestial meridian ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 12 && [-2.70, 2.70].map((qx70, qi70) => (
              <group key={`pass70-qazvin-meridian-${qi70}`} position={[qx70, 0, isStudy ? -4.60 : -5.92]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#1E3A8A" roughness={0.34} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.36, Math.sin(tSec * 0.64 + qi70) * 0.48, 0]}>
                  <torusGeometry args={[0.140, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 2.04 + qi70)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 71: Symmetrical PBR Balkh Timurid lapis-limestone & gilded brass meridian astrolabe pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 13 && [-2.76, 2.76].map((sx71, si71) => (
              <group key={`pass71-balkh-astrolabe-${si71}`} position={[sx71, 0, isStudy ? -4.66 : -5.98]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#E2D2B2" roughness={0.36} metalness={0.14} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.07 * Math.sin(tSec * 1.34 + si71), Math.sin(tSec * 0.60 + si71) * 0.46, 0]}>
                  <torusGeometry args={[0.140, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#3B82F6"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 1.96 + si71)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 72: Symmetrical PBR Divriği carved ochre-sandstone & gilded brass solar-arc astrolabe pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 14 && [-2.74, 2.74].map((dx72, di72) => (
              <group key={`pass72-divrigi-sundial-${di72}`} position={[dx72, 0, isStudy ? -4.64 : -5.96]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#D6AE7B" roughness={0.38} metalness={0.14} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.32 + di72), Math.sin(tSec * 0.62 + di72) * 0.46, 0]}>
                  <torusGeometry args={[0.140, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 1.98 + di72)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 73: Symmetrical PBR Ghazni carved-marble & gilded brass celestial astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 15 && [-2.78, 2.78].map((gx73, gi73) => (
              <group key={`pass73-ghazni-astrolabe-${gi73}`} position={[gx73, 0, isStudy ? -4.68 : -6.00]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#F1F5F9" roughness={0.32} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.32 + gi73), Math.sin(tSec * 0.62 + gi73) * 0.46, 0]}>
                  <torusGeometry args={[0.140, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 1.98 + gi73)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 74: Symmetrical PBR Erzurum carved basalt & turquoise-inlaid gilded brass solar quadrant pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 16 && [-2.80, 2.80].map((ex74, ei74) => (
              <group key={`pass74-erzurum-quadrant-${ei74}`} position={[ex74, 0, isStudy ? -4.70 : -6.02]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#334155" roughness={0.34} metalness={0.18} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.30 + ei74), Math.sin(tSec * 0.60 + ei74) * 0.46, 0]}>
                  <torusGeometry args={[0.140, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F7CE68"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.38 + 0.12 * Math.sin(tSec * 1.96 + ei74)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 75: Symmetrical PBR Bidar blackened-zinc & inlaid-silver Bidriware celestial astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 17 && [-2.82, 2.82].map((bx75, bi75) => (
              <group key={`pass75-bidar-astrolabe-${bi75}`} position={[bx75, 0, isStudy ? -4.72 : -6.04]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#1E293B" roughness={0.30} metalness={0.48} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.30 + bi75), Math.sin(tSec * 0.60 + bi75) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#E2E8F0"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 1.96 + bi75)) * warmFlicker}
                    metalness={0.92}
                    roughness={0.14}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 76: Symmetrical PBR Diyarbakir black-basalt ablaq & gilded brass solar dial ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 18 && [-2.84, 2.84].map((dx76, di76) => (
              <group key={`pass76-diyarbakir-dial-${di76}`} position={[dx76, 0, isStudy ? -4.74 : -6.06]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#1E293B" roughness={0.34} metalness={0.28} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.30 + di76), Math.sin(tSec * 0.60 + di76) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#D97706"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 1.96 + di76)) * warmFlicker}
                    metalness={0.90}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 77: Symmetrical PBR Kayseri carved ochre tufa & turquoise-inlaid gilded brass astrolabe pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 19 && [-2.86, 2.86].map((kx77, ki77) => (
              <group key={`pass77-kayseri-astrolabe-${ki77}`} position={[kx77, 0, isStudy ? -4.76 : -6.08]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#B48656" roughness={0.36} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.30 + ki77), Math.sin(tSec * 0.60 + ki77) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 1.96 + ki77)) * warmFlicker}
                    metalness={0.90}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 78: Symmetrical PBR Turkistan Timurid turquoise-glazed & gilded bronze astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 20 && [-2.84, 2.84].map((tx78, ti78) => (
              <group key={`pass78-turkistan-astrolabe-${ti78}`} position={[tx78, 0, isStudy ? -4.74 : -6.06]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#0F4C5C" roughness={0.30} metalness={0.32} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.32 + ti78), Math.sin(tSec * 0.62 + ti78) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#2DD4BF"
                    emissive="#F5C76B"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 1.98 + ti78)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 79: Symmetrical PBR Baku Shirvanshah carved sandstone & Caspian-sapphire gilded bronze astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 21 && [-2.86, 2.86].map((bx79, bi79) => (
              <group key={`pass79-baku-astrolabe-${bi79}`} position={[bx79, 0, isStudy ? -4.76 : -6.08]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#B89364" roughness={0.38} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.34 + bi79), Math.sin(tSec * 0.64 + bi79) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#F5C76B"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.00 + bi79)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 81: Symmetrical PBR Shakhrisabz Ak-Saray lapis-majolica & gilded brass astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 23 && [-2.86, 2.86].map((sx81, si81) => (
              <group key={`pass81-shakhrisabz-astrolabe-${si81}`} position={[sx81, 0, isStudy ? -4.76 : -6.08]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#1D4ED8" roughness={0.32} metalness={0.28} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.36 + si81), Math.sin(tSec * 0.66 + si81) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#06B6D4"
                    emissive="#F5C76B"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.02 + si81)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 80: Symmetrical PBR Nakhchivan Momine Khatun terracotta-turquoise & gilded brass astrolabe pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 22 && [-2.84, 2.84].map((nx80, ni80) => (
              <group key={`pass80-nakhchivan-astrolabe-${ni80}`} position={[nx80, 0, isStudy ? -4.74 : -6.06]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#9A4E2A" roughness={0.34} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.34 + ni80), Math.sin(tSec * 0.64 + ni80) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#14B8A6"
                    emissive="#F5C76B"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.00 + ni80)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 82: Symmetrical PBR Plovdiv Dzhumaya carved limestone & gilded bronze solar sundial ring pedestals framing sanctuary aisle (anti-Z-fighting slot; Pass 84 removed duplicate slot-23 Z-fighting copy) */}
            {outerPedestalSlot === 24 && [-2.88, 2.88].map((px82, pi82) => (
              <group key={`pass82-plovdiv-sundial-${pi82}`} position={[px82, 0, isStudy ? -4.78 : -6.10]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#D6C5A9" roughness={0.36} metalness={0.20} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.36 + pi82), Math.sin(tSec * 0.66 + pi82) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#10B981"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.02 + pi82)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 87: Symmetrical PBR Nain carved gypsum stucco & gilded brass astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 29 && [-2.90, 2.90].map((nx87, ni87) => (
              <group key={`pass87-nain-astrolabe-${ni87}`} position={[nx87, 0, isStudy ? -4.80 : -6.12]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#D6C4A5" roughness={0.34} metalness={0.18} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.40 + ni87), Math.sin(tSec * 0.70 + ni87) * 0.46, 0]}>
                  <torusGeometry args={[0.144, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#0D9488"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.06 + ni87)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 91: Symmetrical PBR Zavareh Seljuk stucco-brick & gilded bronze astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 33 && [-2.92, 2.92].map((zx91, zi91) => (
              <group key={`pass91-zavareh-astrolabe-${zi91}`} position={[zx91, 0, isStudy ? -4.82 : -6.14]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.085, 0.115, 0.56, 8]} />
                  <meshStandardMaterial color="#CAA67A" roughness={0.34} metalness={0.20} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.42 + zi91), Math.sin(tSec * 0.72 + zi91) * 0.46, 0]}>
                  <torusGeometry args={[0.145, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.08 + zi91)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 93: Symmetrical PBR Bulgar Volga white-limestone & gilded bronze astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 35 && [-2.94, 2.94].map((bx93, bi93) => (
              <group key={`pass93-bulgar-astrolabe-${bi93}`} position={[bx93, 0, isStudy ? -4.84 : -6.16]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.085, 0.115, 0.56, 8]} />
                  <meshStandardMaterial color="#EBE5D8" roughness={0.32} metalness={0.18} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.44 + bi93), Math.sin(tSec * 0.74 + bi93) * 0.46, 0]}>
                  <torusGeometry args={[0.146, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#10B981"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.10 + bi93)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 95: Symmetrical PBR Constantine Cirta honey-limestone & gilded bronze astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 37 && [-2.96, 2.96].map((cx95, ci95) => (
              <group key={`pass95-constantine-astrolabe-${ci95}`} position={[cx95, 0, isStudy ? -4.86 : -6.18]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.085, 0.115, 0.56, 8]} />
                  <meshStandardMaterial color="#E8D6B8" roughness={0.32} metalness={0.18} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.46 + ci95), Math.sin(tSec * 0.76 + ci95) * 0.46, 0]}>
                  <torusGeometry args={[0.146, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.12 + ci95)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 96: Symmetrical PBR Zaragoza Aljafería carved alabaster & gilded bronze astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 38 && [-2.97, 2.97].map((zx96, zi96) => (
              <group key={`pass96-zaragoza-astrolabe-${zi96}`} position={[zx96, 0, isStudy ? -4.88 : -6.20]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.085, 0.115, 0.56, 8]} />
                  <meshStandardMaterial color="#F6EEE0" roughness={0.28} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.48 + zi96), Math.sin(tSec * 0.78 + zi96) * 0.46, 0]}>
                  <torusGeometry args={[0.146, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.14 + zi96)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 97: Symmetrical PBR Basra Shatt al-Arab palm-limestone & gilded bronze astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 39 && [-2.96, 2.96].map((bx97, bi97) => (
              <group key={`pass97-basra-astrolabe-${bi97}`} position={[bx97, 0, isStudy ? -4.86 : -6.18]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.085, 0.115, 0.56, 8]} />
                  <meshStandardMaterial color="#ECDCBC" roughness={0.32} metalness={0.18} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.48 + bi97), Math.sin(tSec * 0.78 + bi97) * 0.46, 0]}>
                  <torusGeometry args={[0.146, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#10B981"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.14 + bi97)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 98: Symmetrical PBR Málaga Alcazaba carved ivory-stucco & gilded brass astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 40 && [-2.98, 2.98].map((mx98, mi98) => (
              <group key={`pass98-malaga-astrolabe-${mi98}`} position={[mx98, 0, isStudy ? -4.90 : -6.22]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.085, 0.115, 0.56, 8]} />
                  <meshStandardMaterial color="#F8F2E6" roughness={0.28} metalness={0.16} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.50 + mi98), Math.sin(tSec * 0.80 + mi98) * 0.46, 0]}>
                  <torusGeometry args={[0.146, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#10B981"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.16 + mi98)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 86: Symmetrical PBR Ganja Seljuk turquoise-brick & gilded bronze astrolabe pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 28 && [-2.86, 2.86].map((ax86, ai86) => (
              <group key={`pass86-ganja-astrolabe-${ai86}`} position={[ax86, 0, isStudy ? -4.76 : -6.08]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#9A3412" roughness={0.34} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.38 + ai86), Math.sin(tSec * 0.68 + ai86) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#14B8A6"
                    emissive="#F5C76B"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.04 + ai86)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 84: Symmetrical PBR Al-Ula Hejazi sandstone & gilded brass astrolabe ring pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 26 && [-2.88, 2.88].map((ax84, ai84) => (
              <group key={`pass84-alula-astrolabe-${ai84}`} position={[ax84, 0, isStudy ? -4.78 : -6.10]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#C2723E" roughness={0.36} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.38 + ai84), Math.sin(tSec * 0.68 + ai84) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F59E0B"
                    emissive="#FDE047"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.04 + ai84)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 83: Symmetrical PBR Ardabil Safavid cobalt-turquoise & gilded brass astrolabe pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 25 && [-2.86, 2.86].map((ax83, ai83) => (
              <group key={`pass83-ardabil-astrolabe-${ai83}`} position={[ax83, 0, isStudy ? -4.76 : -6.08]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#1E3A8A" roughness={0.32} metalness={0.26} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.36 + ai83), Math.sin(tSec * 0.66 + ai83) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#38BDF8"
                    emissive="#F5C76B"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.02 + ai83)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 85: Symmetrical PBR Razgrad Ibrahim Pasha carved travertine & gilded bronze solar sundial pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 27 && [-2.90, 2.90].map((rx85, ri85) => (
              <group key={`pass85-razgrad-sundial-${ri85}`} position={[rx85, 0, isStudy ? -4.80 : -6.12]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#D4C0A1" roughness={0.36} metalness={0.22} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.38 + ri85), Math.sin(tSec * 0.68 + ri85) * 0.46, 0]}>
                  <torusGeometry args={[0.144, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.04 + ri85)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 88: Symmetrical PBR Shumen Tombul dressed-limestone & gilded bronze solar sundial pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 30 && [-2.92, 2.92].map((sx88, si88) => (
              <group key={`pass88-shumen-sundial-${si88}`} position={[sx88, 0, isStudy ? -4.82 : -6.14]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#E5D3B3" roughness={0.34} metalness={0.24} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.40 + si88), Math.sin(tSec * 0.70 + si88) * 0.46, 0]}>
                  <torusGeometry args={[0.146, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#10B981"
                    emissiveIntensity={(0.41 + 0.12 * Math.sin(tSec * 2.06 + si88)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 89: Symmetrical PBR Hama ablaq limestone & gilded brass astrolabe pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 31 && [-2.86, 2.86].map((hx89, hi89) => (
              <group key={`pass89-hama-astrolabe-${hi89}`} position={[hx89, 0, isStudy ? -4.76 : -6.08]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#D6C5A9" roughness={0.34} metalness={0.20} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.38 + hi89), Math.sin(tSec * 0.68 + hi89) * 0.46, 0]}>
                  <torusGeometry args={[0.142, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#38BDF8"
                    emissiveIntensity={(0.40 + 0.12 * Math.sin(tSec * 2.04 + hi89)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 90: Symmetrical PBR Silistra Danube dressed-limestone & gilded bronze solar sundial pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 32 && [-2.92, 2.92].map((sx90, si90) => (
              <group key={`pass90-silistra-sundial-${si90}`} position={[sx90, 0, isStudy ? -4.84 : -6.16]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#E8D9BD" roughness={0.34} metalness={0.24} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.42 + si90), Math.sin(tSec * 0.72 + si90) * 0.46, 0]}>
                  <torusGeometry args={[0.147, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F5C76B"
                    emissive="#14B8A6"
                    emissiveIntensity={(0.42 + 0.12 * Math.sin(tSec * 2.08 + si90)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 92: Symmetrical PBR Ruse Danube dressed-sandstone & gilded brass solar sundial pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 34 && [-2.94, 2.94].map((rx92, ri92) => (
              <group key={`pass92-ruse-sundial-${ri92}`} position={[rx92, 0, isStudy ? -4.88 : -6.20]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#D9BA8A" roughness={0.34} metalness={0.24} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.44 + ri92), Math.sin(tSec * 0.74 + ri92) * 0.46, 0]}>
                  <torusGeometry args={[0.148, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F59E0B"
                    emissive="#2DD4BF"
                    emissiveIntensity={(0.42 + 0.12 * Math.sin(tSec * 2.10 + ri92)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
            {/* Pass 94: Symmetrical PBR Kyustendil Fatih dressed-sandstone & gilded brass solar sundial pedestals framing sanctuary aisle (anti-Z-fighting slot) */}
            {outerPedestalSlot === 36 && [-2.94, 2.94].map((rx94, ri94) => (
              <group key={`pass94-kyustendil-sundial-${ri94}`} position={[rx94, 0, isStudy ? -4.88 : -6.20]}>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.084, 0.114, 0.56, 8]} />
                  <meshStandardMaterial color="#DEC296" roughness={0.34} metalness={0.24} />
                </mesh>
                <mesh position={[0, 0.72, 0]} rotation={[0.08 * Math.sin(tSec * 1.46 + ri94), Math.sin(tSec * 0.75 + ri94) * 0.46, 0]}>
                  <torusGeometry args={[0.148, 0.018, 6, 12]} />
                  <meshStandardMaterial
                    color="#F59E0B"
                    emissive="#34D399"
                    emissiveIntensity={(0.42 + 0.12 * Math.sin(tSec * 2.12 + ri94)) * warmFlicker}
                    metalness={0.88}
                    roughness={0.16}
                  />
                </mesh>
              </group>
            ))}
                </>
              );
            })()}
          </group>
        )}

        {/* Strict Salafi Halal Guardrail: PhotorealPbrWorldStage renders 100% pure inanimate 3D architecture/nature (ZERO 3D human/animal anatomy). Any permitted human storyteller is composited as a flat 2D faceless silhouette in SalafiReelComposition. */}
        {isSymbolicOnly && (
          <pointLight
            position={[0, 2.35, -1.8]}
            intensity={1.6 + Math.sin(tSec * 2.2) * 0.25}
            color="#F5D37A"
            distance={10}
          />
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
