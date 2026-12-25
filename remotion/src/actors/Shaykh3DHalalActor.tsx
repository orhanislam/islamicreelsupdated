import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

export interface Shaykh3DHalalActorProps {
  position?: [number, number, number];
  rotationY?: number;
  bishtColor?: string;
  trimColor?: string;
  shawlStyle?: "shimagh_scholar" | "shimagh_igal" | "gold_ghutrah" | "kufi";
  pose?: "dua" | "salah" | "walk_give" | "wave" | "sit_read";
  isShaykh?: boolean;
  tSec: number;
}

function spow(val: number, exp: number): number {
  return (val >= 0 ? 1 : -1) * Math.pow(Math.abs(val), exp);
}

function smooth01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function buildLoftedBufferGeometry(
  grid: [number, number, number][][],
  wrapCols: boolean,
  flipWinding = false,
): THREE.BufferGeometry {
  const R = grid.length;
  const C = grid[0].length;
  const cLim = wrapCols ? C : C - 1;
  const triCount = (R - 1) * cLim * 2;
  const positions = new Float32Array(triCount * 9);
  const uvs = new Float32Array(triCount * 6);

  let pIdx = 0;
  let uIdx = 0;

  const pushVert = (p: [number, number, number], u: number, v: number) => {
    positions[pIdx++] = p[0];
    positions[pIdx++] = p[1];
    positions[pIdx++] = p[2];
    uvs[uIdx++] = u;
    uvs[uIdx++] = v;
  };

  for (let r = 0; r < R - 1; r++) {
    const v0 = r / (R - 1);
    const v1 = (r + 1) / (R - 1);
    for (let c = 0; c < cLim; c++) {
      const cn = (c + 1) % C;
      const u0 = c / (wrapCols ? C : C - 1);
      const u1 = (c + 1) / (wrapCols ? C : C - 1);

      const q00 = grid[r][c];
      const q10 = grid[r][cn];
      const q11 = grid[r + 1][cn];
      const q01 = grid[r + 1][c];

      if (!flipWinding) {
        pushVert(q00, u0, v0);
        pushVert(q10, u1, v0);
        pushVert(q11, u1, v1);
        pushVert(q00, u0, v0);
        pushVert(q11, u1, v1);
        pushVert(q01, u0, v1);
      } else {
        pushVert(q00, u0, v0);
        pushVert(q11, u1, v1);
        pushVert(q10, u1, v0);
        pushVert(q00, u0, v0);
        pushVert(q01, u0, v1);
        pushVert(q11, u1, v1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an authentic woven Saudi Shimagh / Gold-Bordered Ghutrah PBR DataTexture
 * with Sadu/Tatreez geometric diamonds, twin stripes, houndstooth lattice & tassel fringe.
 */
function createDecorativeShimaghTexture(mode: "red" | "gold"): THREE.DataTexture {
  const W = 256;
  const H = 256;
  const data = new Uint8Array(W * H * 4);
  const acc = mode === "red" ? [168, 23, 28] : [214, 162, 46];
  const ivory = [251, 249, 245];

  for (let y = 0; y < H; y++) {
    const v = y / (H - 1);
    for (let x = 0; x < W; x++) {
      const u = x / (W - 1);
      let r = ivory[0];
      let g = ivory[1];
      let b = ivory[2];

      let mixAmt = 0;
      if (v < 0.03) {
        // Tassel fringe
        mixAmt = 0;
      } else if (v < 0.058) {
        mixAmt = 0.9;
      } else if (v >= 0.07 && v < 0.14) {
        const bv = (v - 0.07) / 0.07 - 0.5;
        const ru = ((u * 32) % 1) - 0.5;
        const d = Math.abs(ru) + Math.abs(bv);
        if ((d > 0.26 && d < 0.44) || d < 0.12) mixAmt = 0.9;
      } else if (Math.abs(v - 0.155) < 0.008 || Math.abs(v - 0.174) < 0.007) {
        mixAmt = 0.85;
      } else if (mode === "red" && v >= 0.19) {
        const g1 = Math.sin((u * 64 + v * 48) * Math.PI);
        const g2 = Math.sin((u * 64 - v * 48) * Math.PI);
        if (g1 * g2 < 0.05) mixAmt = 0.58;
      }

      r = Math.round(ivory[0] * (1 - mixAmt) + acc[0] * mixAmt);
      g = Math.round(ivory[1] * (1 - mixAmt) + acc[1] * mixAmt);
      b = Math.round(ivory[2] * (1 - mixAmt) + acc[2] * mixAmt);

      const idx = (y * W + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export const Shaykh3DHalalActor: React.FC<Shaykh3DHalalActorProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  bishtColor = "#13151C",
  trimColor = "#F2C44E",
  shawlStyle = "shimagh_scholar",
  pose = "dua",
  isShaykh = true,
  tSec,
}) => {
  const isSitting = pose === "sit_read";
  const isWalking = pose === "walk_give";
  const walkPhase = tSec * 3.3;
  const step = isWalking ? Math.sin(walkPhase) * 0.14 : 0;
  // C∞ smooth double-frequency gait bounce (eliminates Math.abs(Math.cos) V-cusp discontinuity!)
  const bob = isWalking
    ? (0.5 - 0.5 * Math.cos(walkPhase * 2)) * 0.022
    : Math.sin(tSec * 1.6) * 0.005;
  const sitDrop = isSitting ? -0.44 : 0;
  // Smooth C2 raised-cosine half-wave eliminates hard-clamped Math.max(0, Math.sin(...)) kinks
  const smoothWave = (rad: number) => smooth01(0.5 + 0.5 * Math.sin(rad));
  const salahWave = smoothWave(tSec * 1.0 - 0.5);
  const duaWave = smoothWave(tSec * 0.85 - 0.7);
  const bow =
    pose === "salah"
      ? 0.08 + salahWave * 0.30
      : pose === "dua"
        ? 0.02 + duaWave * 0.11
        : isSitting
          ? 0.13 + Math.sin(tSec * 1.15) * 0.018
          : isWalking
            ? 0.04 + Math.sin(walkPhase * 2) * 0.012
            : 0.015 + Math.sin(tSec * 1.35) * 0.012;

  // Organic secondary torso roll & yaw counter-rotation
  const torsoRoll = isWalking ? Math.sin(walkPhase) * 0.028 : Math.sin(tSec * 0.92) * 0.012;
  const torsoYaw = isWalking ? -Math.sin(walkPhase) * 0.055 : Math.sin(tSec * 0.7) * 0.018;
  // Grounded C2 quintic swing-phase foot lift & toe pitch (0 value, 0 velocity, 0 accel at heel-strike/toe-off!)
  const smoother01 = (v: number) => {
    const c = Math.max(0, Math.min(1, v));
    return c * c * c * (c * (c * 6 - 15) + 10);
  };
  const leftSwing = isWalking ? smoother01(Math.cos(walkPhase)) : 0;
  const rightSwing = isWalking ? smoother01(-Math.cos(walkPhase)) : 0;
  const leftFootLift = leftSwing * 0.046;
  const rightFootLift = rightSwing * 0.046;
  const leftFootPitch = isWalking ? -Math.cos(walkPhase) * 0.16 : 0;
  const rightFootPitch = isWalking ? Math.cos(walkPhase) * 0.16 : 0;

  const yHem = isSitting ? -0.30 : -0.73;
  const yShoulder = 0.54;
  const yCollar = 0.595;
  const headY = yCollar + 0.148;
  const headZ = 0.034;

  const shimaghTex = useMemo(
    () => createDecorativeShimaghTexture(shawlStyle === "gold_ghutrah" ? "gold" : "red"),
    [shawlStyle],
  );

  // Sculpted Static Lofted Meshes (Bisht, Thobe, Head, Properly-Positioned Sunnah Beard, Shoulder-Covering Shimagh)
  const { thobeGeo, bishtGeo, headGeo, beardGeo, shimaghGeo } = useMemo(() => {
    // 1. White Thobe
    const thGrid: [number, number, number][][] = [];
    for (let r = 0; r < 12; r++) {
      const v = r / 11;
      const dy = yHem + 0.01 + v * (yCollar - yHem - 0.01);
      const rx = v < 0.86 ? 0.22 * (1 - 0.06 * v) : 0.206 * (1 - (v - 0.86) / 0.14) + 0.088 * ((v - 0.86) / 0.14);
      const rz = v < 0.86 ? 0.156 * (1 - 0.08 * v) : 0.144 * (1 - (v - 0.86) / 0.14) + 0.088 * ((v - 0.86) / 0.14);
      const row: [number, number, number][] = [];
      for (let c = 0; c < 28; c++) {
        const a = (c / 28) * Math.PI * 2;
        row.push([Math.sin(a) * rx, dy, Math.cos(a) * rz]);
      }
      thGrid.push(row);
    }

    // 2. Broad-Shouldered Royal Bisht
    const bGrid: [number, number, number][][] = [];
    for (let r = 0; r < 18; r++) {
      const v = r / 17;
      let dy: number, rx: number, rz: number, sqX: number;
      if (v <= 0.86) {
        const k = v / 0.86;
        dy = yHem + k * (yShoulder - yHem);
        rx = 0.295 * (1 - k) + 0.256 * k;
        rz = 0.194 * (1 - k) + 0.154 * k;
        sqX = 0.92 - 0.1 * k;
      } else {
        const k = (v - 0.86) / 0.14;
        const sk = smooth01(k);
        dy = yShoulder + Math.pow(k, 0.75) * (yCollar + 0.012 - yShoulder);
        rx = 0.256 * (1 - sk) + 0.094 * sk;
        rz = 0.154 * (1 - sk) + 0.094 * sk;
        sqX = 0.82 + 0.16 * sk;
      }
      const openAng = 0.25 + 0.04 * Math.sin(v * Math.PI);
      const row: [number, number, number][] = [];
      for (let c = 0; c < 36; c++) {
        const u = c / 35;
        const a = openAng + u * (Math.PI * 2 - openAng * 2);
        row.push([spow(Math.sin(a), sqX) * rx, dy, spow(Math.cos(a), 0.92) * rz]);
      }
      bGrid.push(row);
    }

    // 3. Smooth Halal Featureless Head (0 eyes, 0 nose, 0 mouth, 0 ears)
    const hGrid: [number, number, number][][] = [];
    for (let r = 0; r < 18; r++) {
      const v = r / 17;
      const th = 0.04 + v * (Math.PI - 0.08);
      const st = Math.sin(th);
      const ct = Math.cos(th);
      const jawTaper = th > Math.PI * 0.52 ? 1.0 - 0.16 * Math.pow((th - Math.PI * 0.52) / (Math.PI * 0.48), 1.3) : 1.0;
      const row: [number, number, number][] = [];
      for (let c = 0; c < 28; c++) {
        const ph = (c / 28) * Math.PI * 2;
        row.push([
          Math.sin(ph) * 0.111 * st * jawTaper,
          headY + 0.132 * ct,
          headZ + Math.cos(ph) * 0.119 * st * jawTaper,
        ]);
      }
      hGrid.push(row);
    }

    // 4. Anatomically Positioned 3D Sunnah Beard (Open upper 2/3 face + sideburns + proud hanging chin beard)
    const bdGrid: [number, number, number][][] = [];
    for (let r = 0; r < 16; r++) {
      const v = r / 15;
      const tipRound = Math.pow(Math.sin(v * Math.PI * 0.5), 0.58);
      const rxB = 0.004 + 0.095 * tipRound + 0.006 * Math.sin(v * Math.PI);
      const zFront = 0.138 + 0.02 * Math.sin(v * Math.PI * 0.72) - 0.016 * Math.pow(v, 3);
      const zBack = 0.132 * (1 - smooth01(v / 0.65)) + 0.036 * smooth01(v / 0.65);
      const czB = (zFront + zBack) * 0.5;
      const rzB = Math.max(0.003, (zFront - zBack) * 0.5);
      const yFront = headY - 0.206 + v * (0.206 - 0.062);
      const row: [number, number, number][] = [];
      for (let c = 0; c < 28; c++) {
        const a = (c / 28) * Math.PI * 2;
        const sa = Math.sin(a);
        const ca = Math.cos(a);
        const sideburnRiseY = v > 0.58 ? smooth01((v - 0.58) / 0.42) * Math.pow(Math.abs(sa), 1.7) * 0.054 : 0;
        row.push([sa * rxB, yFront + sideburnRiseY, czB + ca * rzB]);
      }
      bdGrid.push(row);
    }

    // 5. Full Shoulder-Covering Decorative Triangular Shimagh Mantle
    const gGrid: [number, number, number][][] = [];
    for (let r = 0; r < 22; r++) {
      const v = r / 21;
      let baseY: number, rx: number, rz: number, openFace: number;
      if (v < 0.42) {
        const k = v / 0.42;
        baseY = 0.33 + Math.pow(k, 0.82) * (0.585 - 0.33);
        rx = 0.348 * (1 - k) + 0.292 * k;
        rz = 0.228 * (1 - k) + 0.194 * k;
        openFace = 0.25 + 0.29 * k;
      } else if (v < 0.8) {
        const k = (v - 0.42) / 0.38;
        const sk = smooth01(k);
        baseY = 0.585 + k * (headY + 0.092 - 0.585);
        rx = 0.292 * (1 - sk) + 0.121 * sk;
        rz = 0.194 * (1 - sk) + 0.129 * sk;
        openFace = 0.54 * (1 - Math.pow(k, 2.35));
      } else {
        const k = (v - 0.8) / 0.2;
        baseY = headY + 0.092 + 0.052 * Math.sin(k * Math.PI * 0.5);
        const dome = Math.max(0.003, Math.cos(k * Math.PI * 0.5));
        rx = 0.121 * dome;
        rz = 0.129 * dome;
        openFace = 0.001;
      }
      const zShift = 0.006 + (headZ - 0.006) * smooth01((v - 0.32) / 0.32);
      const row: [number, number, number][] = [];
      for (let c = 0; c < 40; c++) {
        const u = c / 39;
        const a = openFace + u * (Math.PI * 2 - openFace * 2);
        const sa = Math.sin(a);
        const ca = Math.cos(a);
        const hemF = Math.max(0, 1.0 - v / 0.48);
        const backDip = hemF * -0.14 * Math.pow(Math.max(0, -ca), 1.8);
        const frontDip = hemF * -0.075 * Math.pow(Math.max(0, ca), 1.5);
        const shArch =
          v > 0.18 && v < 0.56 ? Math.sin(((v - 0.18) / 0.38) * Math.PI) * 0.032 * Math.pow(Math.abs(sa), 1.4) : 0;
        const sq = v < 0.55 ? 0.86 : 0.98;
        row.push([spow(sa, sq) * rx, baseY + backDip + frontDip + shArch, spow(ca, 0.94) * rz + zShift]);
      }
      gGrid.push(row);
    }

    return {
      thobeGeo: buildLoftedBufferGeometry(thGrid, true, false),
      bishtGeo: buildLoftedBufferGeometry(bGrid, false, false),
      headGeo: buildLoftedBufferGeometry(hGrid, true, true),
      beardGeo: buildLoftedBufferGeometry(bdGrid, true, false),
      shimaghGeo: buildLoftedBufferGeometry(gGrid, false, false),
    };
  }, [yHem, yShoulder, yCollar, headY, headZ]);

  useEffect(() => {
    return () => {
      shimaghTex.dispose();
    };
  }, [shimaghTex]);

  useEffect(() => {
    return () => {
      thobeGeo.dispose();
      bishtGeo.dispose();
      headGeo.dispose();
      beardGeo.dispose();
      shimaghGeo.dispose();
    };
  }, [thobeGeo, bishtGeo, headGeo, beardGeo, shimaghGeo]);

  const duaLift = pose === "dua" || pose === "salah" ? 0.55 + 0.45 * Math.sin(tSec * 1.05) : 0.4;
  const headBreathPitch =
    pose === "dua"
      ? -0.06 + Math.sin(tSec * 0.95) * 0.03
      : pose === "sit_read"
        ? 0.08 + Math.sin(tSec * 1.35 - 0.35) * 0.025
        : Math.sin(tSec * 1.3) * 0.018;
  const headBreathYaw = Math.sin(tSec * 0.82) * 0.035;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Soft Contact Shadow on Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[0.42, 24]} />
        <meshBasicMaterial color="#05070D" transparent opacity={0.45} />
      </mesh>

      {/* Footwear with grounded swing-phase lift & toe-off pitch */}
      {!isSitting && (
        <>
          <mesh position={[-0.092, 0.04 + leftFootLift, step + 0.04]} rotation={[leftFootPitch, 0, 0]}>
            <boxGeometry args={[0.1, 0.06, 0.22]} />
            <meshStandardMaterial color="#181A20" roughness={0.5} />
          </mesh>
          <mesh position={[0.092, 0.04 + rightFootLift, -step + 0.04]} rotation={[rightFootPitch, 0, 0]}>
            <boxGeometry args={[0.1, 0.06, 0.22]} />
            <meshStandardMaterial color="#181A20" roughness={0.5} />
          </mesh>
        </>
      )}

      {/* Articulated Upper-Body Pivot around Hip with organic torso sway & counter-rotation */}
      <group position={[0, 0.84 + sitDrop + bob, 0]} rotation={[bow, torsoYaw, torsoRoll]}>
        {/* Snow-White Inner Saudi Thobe */}
        <mesh geometry={thobeGeo}>
          <meshStandardMaterial color="#FAFBFD" roughness={0.65} side={THREE.DoubleSide} />
        </mesh>

        {/* Royal Top-to-Bottom Bisht + 24K Gold Zari Front Trim */}
        <mesh geometry={bishtGeo}>
          <meshStandardMaterial color={bishtColor} roughness={0.55} metalness={0.08} side={THREE.DoubleSide} />
        </mesh>
        {[-0.068, 0.068].map((lx, i) => (
          <mesh key={i} position={[lx, (yHem + yShoulder) * 0.5, 0.16]}>
            <boxGeometry args={[0.018, yShoulder - yHem, 0.01]} />
            <meshStandardMaterial color={trimColor} roughness={0.25} metalness={0.85} />
          </mesh>
        ))}

        {/* Articulated 2-Segment Draped Sleeves (Shoulder -> Elbow Pivot -> Forearm + Gold Zari Cuff + Smooth Halal Hands) */}
        {[-1, 1].map((side) => {
          let upperRotX = -0.32 - duaLift * 0.16;
          let upperRotZ = side * 0.06;
          let elbowFlexX = -0.78 - duaLift * 0.22;
          let elbowYawY = -side * 0.22;

          if (pose === "wave" && side === 1) {
            upperRotX = -0.72 + Math.sin(tSec * 2.4) * 0.08;
            upperRotZ = 0.24 + Math.sin(tSec * 2.8) * 0.06;
            elbowFlexX = -0.95 + Math.sin(tSec * 2.8 - 0.35) * 0.18;
            elbowYawY = -0.14;
          } else if (pose === "walk_give") {
            if (side === -1) {
              upperRotX = -0.12 + step * 1.45;
              elbowFlexX = -0.26 - smoother01(step / 0.14) * 0.065;
              elbowYawY = 0.08;
            } else {
              const offerWave = 0.5 + 0.5 * Math.sin(tSec * 1.85);
              upperRotX = -0.42 - offerWave * 0.16;
              elbowFlexX = -0.58 - offerWave * 0.12;
              elbowYawY = -0.18;
            }
          } else if (pose === "sit_read") {
            const pageWave = Math.sin(tSec * 1.9);
            upperRotX = -0.38;
            elbowFlexX = -0.82 + (side === 1 ? pageWave * 0.14 : 0);
            elbowYawY = -side * 0.28 + (side === 1 ? pageWave * 0.08 : 0);
          } else if (pose === "salah") {
            upperRotX = -0.28 - salahWave * 0.18;
            elbowFlexX = -0.92 + salahWave * 0.22;
            elbowYawY = -side * 0.34;
          }

          return (
            <group
              key={side}
              position={[side * 0.20, yShoulder - 0.06, 0.02]}
              rotation={[upperRotX, -side * 0.12, upperRotZ]}
            >
              {/* Upper Bisht Sleeve */}
              <mesh position={[0, -0.105, 0]}>
                <cylinderGeometry args={[0.095, 0.084, 0.21, 18]} />
                <meshStandardMaterial color={bishtColor} roughness={0.55} />
              </mesh>
              {/* Elbow Articulation Joint -> Forearm + Gold Zari Cuff + White Thobe Cuff + Smooth Halal Hand */}
              <group position={[0, -0.20, 0]} rotation={[elbowFlexX, elbowYawY, 0]}>
                <mesh position={[0, -0.095, 0]}>
                  <cylinderGeometry args={[0.084, 0.075, 0.19, 18]} />
                  <meshStandardMaterial color={bishtColor} roughness={0.55} />
                </mesh>
                <mesh position={[0, -0.19, 0]}>
                  <torusGeometry args={[0.090, 0.008, 8, 20]} />
                  <meshStandardMaterial color={trimColor} roughness={0.25} metalness={0.85} />
                </mesh>
                <mesh position={[0, -0.225, 0]}>
                  <cylinderGeometry args={[0.046, 0.052, 0.075, 16]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
                </mesh>
                <mesh position={[0, -0.29, 0]} scale={[0.85, 1.35, 0.55]}>
                  <sphereGeometry args={[0.052, 16, 12]} />
                  <meshStandardMaterial color="#E6B88E" roughness={0.62} />
                </mesh>
              </group>
            </group>
          );
        })}

        {/* Subtle Living Head + Shimagh Pivot around Neck Base */}
        <group position={[0, yCollar, 0]} rotation={[headBreathPitch, headBreathYaw, 0]}>
          <group position={[0, -yCollar, 0]}>
            {/* Smooth Featureless Salafi Halal Head */}
            <mesh geometry={headGeo}>
              <meshStandardMaterial color="#E8BA91" roughness={0.6} />
            </mesh>

            {/* Properly Positioned 3D Sunnah Beard */}
            {isShaykh && (
              <mesh geometry={beardGeo}>
                <meshStandardMaterial color="#1F1815" roughness={0.78} />
              </mesh>
            )}

            {/* Decorative Shoulder-Covering Shimagh / Ghutrah OR Woven Kufi */}
            {shawlStyle === "kufi" ? (
              <mesh position={[0, headY + 0.055, headZ]}>
                <sphereGeometry args={[0.116, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.65} />
              </mesh>
            ) : (
              <>
                <mesh geometry={shimaghGeo}>
                  <meshStandardMaterial map={shimaghTex} roughness={0.68} side={THREE.DoubleSide} />
                </mesh>
                {shawlStyle === "shimagh_igal" && (
                  <mesh position={[0, headY + 0.098, headZ]} rotation={[Math.PI * 0.5 + 0.06, 0, 0]}>
                    <torusGeometry args={[0.124, 0.014, 10, 28]} />
                    <meshStandardMaterial color="#111216" roughness={0.5} />
                  </mesh>
                )}
              </>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
