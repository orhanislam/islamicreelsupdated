import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Shaykh3DHalalActor } from "../actors/Shaykh3DHalalActor";
import type { HerkRemotionBeat, RemotionPalette } from "../types";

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

  const act = String(beat.realAction || "");
  const isSymbolicOnly = act.startsWith("symbolic_");
  const isStreet = beat.actor.hasSecondPerson || /give|sadaqah|salam|brothers/.test(act);
  const isStudy = beat.actor.hasBook || /quran|read|mushaf/.test(act);

  const camOrbit =
    beat.cameraMove === "orbit_pan_right"
      ? interpolate(progress, [0, 1], [-0.24, 0.24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : beat.cameraMove === "orbit_pan_left"
        ? interpolate(progress, [0, 1], [0.24, -0.24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : Math.sin(tSec * 0.4) * 0.14;

  const camDist =
    beat.cameraMove === "dolly_in"
      ? interpolate(progress, [0, 1], [3.35, 2.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 3.10;

  const camPos: [number, number, number] = [
    Math.sin(camOrbit) * camDist,
    1.46,
    -0.65 + Math.cos(camOrbit) * camDist,
  ];

  const skyBg = isStreet ? "#6BB5E8" : isStudy ? "#141D30" : palette.bgOuter || "#121726";

  return (
    <AbsoluteFill style={{ backgroundColor: skyBg }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: 43, near: 0.1, far: 60, position: camPos }}
      >
        <fog attach="fog" args={[skyBg, 6, 22]} />
        <ambientLight intensity={isStreet ? 0.72 : 0.52} />
        <directionalLight position={[-4, 7, 4]} intensity={1.35} color="#FFF1D0" />
        <pointLight position={[0.3, 2.2, -1.2]} intensity={2.4} distance={10} color="#F6C863" />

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
            {/* Carved Bookcase */}
            <mesh position={[-2.85, 1.45, -1.6]}>
              <boxGeometry args={[0.55, 2.9, 2.0]} />
              <meshStandardMaterial map={parquetTex} roughness={0.45} />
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
              <mesh position={[-0.12, 0.47, 0]} rotation={[0, 0, 0.14]}>
                <boxGeometry args={[0.24, 0.02, 0.34]} />
                <meshBasicMaterial color="#FFFBEB" />
              </mesh>
              <mesh position={[0.12, 0.47, 0]} rotation={[0, 0, -0.14]}>
                <boxGeometry args={[0.24, 0.02, 0.34]} />
                <meshBasicMaterial color="#FFFBEB" />
              </mesh>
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
            {/* Brass Chandelier */}
            <mesh position={[0, 3.05, -1.6]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.82, 0.03, 10, 28]} />
              <meshStandardMaterial color="#F2C44E" roughness={0.22} metalness={0.88} />
            </mesh>
          </group>
        )}

        {/* 3D Salafi Halal Shaykh (& Second Brother on Street) */}
        {!isSymbolicOnly && (
          <>
            {isStreet ? (
              <>
                <Shaykh3DHalalActor
                  position={[-0.45 + Math.sin(tSec * 0.8) * 0.12, 0.16, -0.55]}
                  rotationY={Math.PI * 0.4}
                  pose="walk_give"
                  shawlStyle="shimagh_scholar"
                  tSec={tSec}
                />
                <Shaykh3DHalalActor
                  position={[0.55, 0.16, -0.55]}
                  rotationY={-Math.PI * 0.42}
                  bishtColor="#B4936B"
                  pose="wave"
                  shawlStyle="kufi"
                  isShaykh={false}
                  tSec={tSec}
                />
              </>
            ) : isStudy ? (
              <Shaykh3DHalalActor
                position={[-0.22, 0.01, -0.52]}
                rotationY={Math.PI * 0.42}
                pose="sit_read"
                shawlStyle="shimagh_scholar"
                tSec={tSec}
              />
            ) : (
              <Shaykh3DHalalActor
                position={[0, 0.01, -0.85]}
                rotationY={-0.36}
                pose={beat.actor.endPose === "sujood" ? "salah" : "dua"}
                shawlStyle="shimagh_scholar"
                tSec={tSec}
              />
            )}
          </>
        )}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
