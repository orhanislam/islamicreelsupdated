import {
  resolveShaykhStoryDirection,
  type Realistic3DPropId,
  type ShaykhBishtThemeId,
  type ShaykhLiteralActionId,
  type ShaykhShawlStyle,
  type ShaykhShotDirection,
} from "./story-literal-director";

/**
 * PHOTOREAL-SHADED 3D SALAFI HALAL SHAYKH & REALISTIC 3D PROPS RENDERER
 *
 * Works deterministically at 60fps in BOTH:
 *   - Server 1080x1920 Full HD renders (`@napi-rs/canvas` SKRSContext2D)
 *   - Browser 360x640 real-time preview (`HTMLCanvasElement` CanvasRenderingContext2D)
 *
 * Strict Salafi Halal Design:
 *   - 0 eyes, 0 eyebrows, 0 nose, 0 mouth, 0 ears, 0 individual fingers.
 *   - Upper 2/3 of face is clean, serene subsurface-shaded skin under the Shimagh brow arch.
 *   - Anatomically positioned Sunnah beard: sleek sideburns from temples along jaw + full rounded
 *     beard hanging freely downward in front of the snow-white Saudi Thobe collar.
 *   - Decorative shoulder-covering triangular Saudi Shimagh / Ghutrah with geometric Sadu diamond
 *     frieze & tassels draped completely over broad Royal Bisht shoulders.
 */

interface BishtPalette {
  light: string;
  mid: string;
  dark: string;
  lining: string;
  trim: string;
  trimGlow: string;
}

const BISHT_PALETTES: Record<ShaykhBishtThemeId, BishtPalette> = {
  onyx: {
    light: "#222530",
    mid: "#13151C",
    dark: "#090A0E",
    lining: "#06070A",
    trim: "#F2C44E",
    trimGlow: "rgba(242, 196, 78, 0.35)",
  },
  camel: {
    light: "#CDB08A",
    mid: "#B4936B",
    dark: "#7E6242",
    lining: "#5E472E",
    trim: "#F7D36A",
    trimGlow: "rgba(247, 211, 106, 0.35)",
  },
  mahogany: {
    light: "#5A2F20",
    mid: "#3F1F14",
    dark: "#241009",
    lining: "#190B06",
    trim: "#F2C44E",
    trimGlow: "rgba(242, 196, 78, 0.35)",
  },
  navy: {
    light: "#243D6B",
    mid: "#162849",
    dark: "#0B1528",
    lining: "#080F1D",
    trim: "#F2C44E",
    trimGlow: "rgba(242, 196, 78, 0.35)",
  },
};

interface ProjPt {
  x: number;
  y: number;
  s: number;
  z: number;
}

type Projector3D = (wx: number, wy: number, wz: number) => ProjPt;

interface DrawItem3D {
  z: number;
  draw: () => void;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smooth01(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function createProjector(
  canvasW: number,
  horizonPxY: number,
  camOrbitRad: number,
  camDist: number,
  camHeight: number,
): Projector3D {
  const fov = canvasW * 1.18;
  const pivotY = 0.92;
  const camX = Math.sin(camOrbitRad) * camDist;
  const camZ = Math.cos(camOrbitRad) * camDist;
  const camY = camHeight;
  const yaw = -camOrbitRad;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  return (wx: number, wy: number, wz: number): ProjPt => {
    const dx = wx - camX;
    const dy = wy - camY;
    const dz = wz - camZ;
    const rx = dx * cosY - dz * sinY;
    const rz = Math.max(0.35, -(dx * sinY + dz * cosY));
    const s = fov / rz;
    return {
      x: canvasW * 0.5 + rx * s,
      y: horizonPxY - (dy + (camY - pivotY) * 0.32) * s,
      s,
      z: rz,
    };
  };
}

function drawShadedCapsule(
  ctx: any,
  pA: ProjPt,
  rA: number,
  pB: ProjPt,
  rB: number,
  cLight: string,
  cMid: string,
  cDark: string,
): void {
  const dx = pB.x - pA.x;
  const dy = pB.y - pA.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const radA = Math.max(1.5, rA * pA.s);
  const radB = Math.max(1.5, rB * pB.s);
  const maxR = Math.max(radA, radB);
  const mx = (pA.x + pB.x) * 0.5;
  const my = (pA.y + pB.y) * 0.5;

  const grad = ctx.createLinearGradient(
    mx - nx * maxR,
    my - ny * maxR,
    mx + nx * maxR,
    my + ny * maxR,
  );
  grad.addColorStop(0.0, cLight);
  grad.addColorStop(0.46, cMid);
  grad.addColorStop(0.88, cDark);
  grad.addColorStop(1.0, cMid);

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(pA.x + nx * radA, pA.y + ny * radA);
  ctx.lineTo(pB.x + nx * radB, pB.y + ny * radB);
  ctx.lineTo(pB.x - nx * radB, pB.y - ny * radB);
  ctx.lineTo(pA.x - nx * radA, pA.y - ny * radA);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pA.x, pA.y, radA, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(pB.x, pB.y, radB, 0, Math.PI * 2);
  ctx.fill();
}

function parseRgb6(hex: string): [number, number, number] {
  const c = hex.replace(/^#/, "");
  return [
    parseInt(c.slice(0, 2), 16) || 0,
    parseInt(c.slice(2, 4), 16) || 0,
    parseInt(c.slice(4, 6), 16) || 0,
  ];
}

function mixHexRgb(hexA: string, hexB: string, t: number): string {
  const k = clamp01(t);
  const [r1, g1, b1] = parseRgb6(hexA);
  const [r2, g2, b2] = parseRgb6(hexB);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawPropFloorAO(ctx: any, pFloor: ProjPt, radiusM: number, alpha = 0.52): void {
  const r = Math.max(8, radiusM * pFloor.s);
  const g = ctx.createRadialGradient(pFloor.x, pFloor.y, r * 0.08, pFloor.x, pFloor.y, r);
  g.addColorStop(0, `rgba(4, 7, 14, ${alpha.toFixed(3)})`);
  g.addColorStop(0.55, `rgba(4, 7, 14, ${(alpha * 0.42).toFixed(3)})`);
  g.addColorStop(1, "rgba(4, 7, 14, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(pFloor.x, pFloor.y, r, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSculptedBrassFanous3D(
  ctx: any,
  cx: number,
  topY: number,
  botY: number,
  scaleS: number,
  tSec: number,
  tiltRad = 0,
  haloScale = 1,
): void {
  const h = Math.max(18, botY - topY);
  const midY = (topY + botY) * 0.5;
  const halfW = Math.max(7, h * 0.34);
  const flicker = 0.94 + 0.045 * Math.sin(tSec * 6.8) + 0.02 * Math.sin(tSec * 12.1);

  // Unclipped screen-blended volumetric lantern halo
  const haloR = Math.max(36, 0.38 * scaleS * haloScale) * flicker;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const halo = ctx.createRadialGradient(cx, midY, haloR * 0.06, cx, midY, haloR);
  halo.addColorStop(0, "rgba(255, 246, 204, 0.64)");
  halo.addColorStop(0.32, "rgba(248, 200, 92, 0.28)");
  halo.addColorStop(0.68, "rgba(218, 146, 42, 0.09)");
  halo.addColorStop(1, "rgba(218, 146, 42, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(cx - haloR, midY - haloR, haloR * 2, haloR * 2);
  ctx.restore();

  ctx.save();
  ctx.translate(cx, topY);
  ctx.rotate(tiltRad);

  const brassG = ctx.createLinearGradient(-halfW, 0, halfW, 0);
  brassG.addColorStop(0, "#6E4716");
  brassG.addColorStop(0.4, "#FDE68A");
  brassG.addColorStop(0.75, "#CA8A04");
  brassG.addColorStop(1, "#5C370E");

  // Finial ring & pointed brass dome cap
  ctx.strokeStyle = "#F5CB69";
  ctx.lineWidth = Math.max(1.2, h * 0.045);
  ctx.beginPath();
  ctx.arc(0, -h * 0.07, h * 0.08, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = brassG;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(halfW * 0.72, h * 0.1, halfW * 1.12, h * 0.24);
  ctx.lineTo(-halfW * 1.12, h * 0.24);
  ctx.quadraticCurveTo(-halfW * 0.72, h * 0.1, 0, 0);
  ctx.closePath();
  ctx.fill();

  // Tapered amber glass chamber
  const glassG = ctx.createRadialGradient(0, h * 0.56, h * 0.04, 0, h * 0.56, halfW * 1.35);
  glassG.addColorStop(0, "#FFFDF2");
  glassG.addColorStop(0.45, "#FDE078");
  glassG.addColorStop(1, "#D97706");
  ctx.fillStyle = glassG;
  ctx.beginPath();
  ctx.moveTo(-halfW, h * 0.24);
  ctx.lineTo(halfW, h * 0.24);
  ctx.lineTo(halfW * 0.74, h * 0.86);
  ctx.lineTo(-halfW * 0.74, h * 0.86);
  ctx.closePath();
  ctx.fill();

  // Dark bronze filigree mullions
  ctx.strokeStyle = "#784914";
  ctx.lineWidth = Math.max(1.1, h * 0.04);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.34, h * 0.24);
  ctx.lineTo(-halfW * 0.25, h * 0.86);
  ctx.moveTo(halfW * 0.34, h * 0.24);
  ctx.lineTo(halfW * 0.25, h * 0.86);
  ctx.stroke();

  // Luminous teardrop inner candle flame
  ctx.fillStyle = "#FFFDF6";
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.quadraticCurveTo(-halfW * 0.28, h * 0.54, 0, h * 0.38);
  ctx.quadraticCurveTo(halfW * 0.28, h * 0.54, 0, h * 0.68);
  ctx.closePath();
  ctx.fill();

  // Sculpted brass base & bottom drop finial
  ctx.fillStyle = brassG;
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.92, h * 0.86);
  ctx.lineTo(halfW * 0.92, h * 0.86);
  ctx.lineTo(halfW * 0.48, h * 0.98);
  ctx.lineTo(0, h * 1.08);
  ctx.lineTo(-halfW * 0.48, h * 0.98);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawQuadPts(
  ctx: any,
  pts: [ProjPt, ProjPt, ProjPt, ProjPt],
  fill: string | CanvasGradient,
  stroke?: string,
  lineW = 1,
): void {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  ctx.lineTo(pts[1].x, pts[1].y);
  ctx.lineTo(pts[2].x, pts[2].y);
  ctx.lineTo(pts[3].x, pts[3].y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineJoin = "round";
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.stroke();
  }
}

/**
 * Appends realistic sculpted 3D props into the depth-sorted render queue.
 */
function enqueueRealistic3DProps(
  ctx: any,
  proj: Projector3D,
  queue: DrawItem3D[],
  props: readonly Realistic3DPropId[],
  tSec: number,
  symbolicCenter: boolean,
): void {
  for (const propId of props) {
    if (propId === "rahle_open_mushaf") {
      const cx = symbolicCenter ? 0.0 : 0.36;
      const cz = symbolicCenter ? -0.15 : -0.12;
      const pBase = proj(cx, 0.24, cz);

      queue.push({
        z: pBase.z + 0.02,
        draw: () => {
          drawPropFloorAO(ctx, proj(cx, 0, cz), 0.32, 0.50);
          // Soft warm Quranic Noor halo around the open Mushaf
          const pGlow = proj(cx, 0.48, cz);
          const gr = 0.44 * pGlow.s;
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          const halo = ctx.createRadialGradient(pGlow.x, pGlow.y, gr * 0.06, pGlow.x, pGlow.y, gr);
          halo.addColorStop(0, `rgba(255, 240, 178, ${(0.52 + Math.sin(tSec * 2.0) * 0.08).toFixed(3)})`);
          halo.addColorStop(0.55, "rgba(245, 196, 82, 0.18)");
          halo.addColorStop(1, "rgba(245, 196, 82, 0)");
          ctx.fillStyle = halo;
          ctx.fillRect(pGlow.x - gr, pGlow.y - gr, gr * 2, gr * 2);
          ctx.restore();

          // Carved X-Frame Walnut Rahle legs
          [-0.14, 0.14].forEach((ox) => {
            drawShadedCapsule(
              ctx,
              proj(cx + ox, 0.02, cz - 0.16),
              0.020,
              proj(cx + ox, 0.46, cz + 0.15),
              0.018,
              "#7C4A27",
              "#563117",
              "#331B0B",
            );
            drawShadedCapsule(
              ctx,
              proj(cx + ox, 0.02, cz + 0.16),
              0.020,
              proj(cx + ox, 0.46, cz - 0.15),
              0.018,
              "#6E4020",
              "#4A2912",
              "#2B1608",
            );
          });

          // Emerald & Gold Leather Mushaf Binding + Curved Parchment Pages + Calligraphic Lines
          const b0 = proj(cx - 0.25, 0.44, cz + 0.16);
          const b1 = proj(cx + 0.25, 0.44, cz + 0.16);
          const b2 = proj(cx + 0.25, 0.46, cz - 0.16);
          const b3 = proj(cx - 0.25, 0.46, cz - 0.16);
          drawQuadPts(ctx, [b0, b1, b2, b3], "#134E3A", "#EAB308", Math.max(1.2, 2.2 * pBase.s * 0.02));

          [-1, 1].forEach((side) => {
            const spineF = proj(cx, 0.455, cz + 0.145);
            const spineB = proj(cx, 0.472, cz - 0.145);
            const midF = proj(cx + side * 0.12, 0.492, cz + 0.145);
            const midB = proj(cx + side * 0.12, 0.508, cz - 0.145);
            const outF = proj(cx + side * 0.23, 0.468, cz + 0.145);
            const outB = proj(cx + side * 0.23, 0.484, cz - 0.145);

            drawQuadPts(ctx, [spineF, midF, midB, spineB], "#FFFBEB", "#D97706", Math.max(1, 0.008 * pBase.s));
            drawQuadPts(ctx, [midF, outF, outB, midB], "#FEF3C7", "#D97706", Math.max(1, 0.008 * pBase.s));

            // Fine calligraphic script lines on each curved page
            ctx.strokeStyle = "rgba(62, 39, 22, 0.55)";
            ctx.lineWidth = Math.max(0.8, 0.004 * pBase.s);
            for (let ln = 0.22; ln <= 0.78; ln += 0.14) {
              const lz = cz + 0.12 - ln * 0.24;
              const lA = proj(cx + side * 0.04, 0.482, lz);
              const lB = proj(cx + side * 0.19, 0.486, lz);
              ctx.beginPath();
              ctx.moveTo(lA.x, lA.y);
              ctx.lineTo(lB.x, lB.y);
              ctx.stroke();
            }
          });

          // Crimson Silk Bookmark Tassel Ribbon
          drawShadedCapsule(
            ctx,
            proj(cx + 0.02, 0.46, cz + 0.15),
            0.006,
            proj(cx + 0.05, 0.31, cz + 0.19),
            0.008,
            "#DC2626",
            "#991B1B",
            "#5F0F0F",
          );
        },
      });
    } else if (propId === "dallah_coffee_tray") {
      const tx = 0.70, tz = -0.52;
      const pT = proj(tx, 0.35, tz);
      queue.push({
        z: pT.z,
        draw: () => {
          drawPropFloorAO(ctx, proj(tx, 0, tz), 0.28, 0.54);
          // Carved Walnut Side Table
          drawShadedCapsule(ctx, proj(tx, 0.02, tz), 0.16, proj(tx, 0.06, tz), 0.05, "#6E4020", "#4A2912", "#281508");
          drawShadedCapsule(ctx, proj(tx, 0.06, tz), 0.04, proj(tx, 0.46, tz), 0.038, "#6E4020", "#4A2912", "#281508");
          const topP = proj(tx, 0.48, tz);
          ctx.fillStyle = "#563117";
          ctx.strokeStyle = "#D97706";
          ctx.lineWidth = Math.max(1, 0.008 * topP.s);
          ctx.beginPath();
          ctx.ellipse(topP.x, topP.y, 0.28 * topP.s, 0.08 * topP.s, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Arabian Brass Dallah Coffee Pot (waisted body + spire lid + curved spout)
          drawShadedCapsule(ctx, proj(tx - 0.04, 0.50, tz), 0.068, proj(tx - 0.04, 0.64, tz), 0.046, "#FEF08A", "#EAB308", "#92400E");
          drawShadedCapsule(ctx, proj(tx - 0.04, 0.64, tz), 0.054, proj(tx - 0.04, 0.76, tz), 0.012, "#FEF08A", "#D97706", "#78350F");
          drawShadedCapsule(ctx, proj(tx + 0.01, 0.62, tz), 0.018, proj(tx + 0.10, 0.70, tz), 0.006, "#FEF08A", "#EAB308", "#92400E");
          // Porcelain Finjan Cups
          [0.09, 0.16].forEach((ox, idx) => {
            drawShadedCapsule(
              ctx,
              proj(tx + ox, 0.49, tz + (idx === 0 ? 0.06 : -0.04)),
              0.022,
              proj(tx + ox, 0.54, tz + (idx === 0 ? 0.06 : -0.04)),
              0.030,
              "#FFFFFF",
              "#E2E8F0",
              "#94A3B8",
            );
          });
        },
      });
    } else if (propId === "market_amphorae_baskets") {
      // Positioned cleanly inside safe 9:16 corridor so camera orbit never clips the amphorae off-frame!
      const mx = -0.54, mz = -0.68;
      const pM = proj(mx, 0.25, mz);
      queue.push({
        z: pM.z,
        draw: () => {
          drawPropFloorAO(ctx, proj(mx + 0.10, 0, mz + 0.06), 0.34, 0.52);
          // Terracotta Amphora & Glazed Ceramic Olive Jar + Wicker Basket
          drawShadedCapsule(ctx, proj(mx, 0.03, mz), 0.11, proj(mx, 0.28, mz), 0.16, "#D97742", "#B4532A", "#6C2E14");
          drawShadedCapsule(ctx, proj(mx, 0.28, mz), 0.15, proj(mx, 0.48, mz), 0.075, "#E08552", "#B4532A", "#6C2E14");
          drawShadedCapsule(ctx, proj(mx + 0.26, 0.03, mz + 0.14), 0.13, proj(mx + 0.26, 0.18, mz + 0.14), 0.17, "#D4A359", "#A67832", "#6B4B1B");
        },
      });
    } else if (propId === "minbar_and_mabkhara") {
      const bx = symbolicCenter ? 0.0 : -0.66;
      const bz = symbolicCenter ? -0.18 : -0.58;
      const pB = proj(bx, 0.35, bz);
      queue.push({
        z: pB.z,
        draw: () => {
          drawPropFloorAO(ctx, proj(bx, 0, bz), 0.26, 0.52);
          // Veined Marble Pedestal + Brass Mabkhara Incense Burner + Soft Incense Noor Glow
          if (symbolicCenter) {
            const pGlow = proj(bx, 0.68, bz);
            const gr = 0.44 * pGlow.s;
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            const halo = ctx.createRadialGradient(pGlow.x, pGlow.y, gr * 0.05, pGlow.x, pGlow.y, gr);
            halo.addColorStop(0, "rgba(255, 236, 165, 0.48)");
            halo.addColorStop(1, "rgba(255, 236, 165, 0)");
            ctx.fillStyle = halo;
            ctx.fillRect(pGlow.x - gr, pGlow.y - gr, gr * 2, gr * 2);
            ctx.restore();
          }
          drawShadedCapsule(ctx, proj(bx, 0.02, bz), 0.13, proj(bx, 0.56, bz), 0.11, "#F8F5EE", "#DDD6C7", "#A89F8D");
          drawShadedCapsule(ctx, proj(bx, 0.57, bz), 0.05, proj(bx, 0.72, bz), 0.11, "#FEF08A", "#EAB308", "#92400E");
          drawShadedCapsule(ctx, proj(bx, 0.72, bz), 0.09, proj(bx, 0.84, bz), 0.02, "#FEF08A", "#D97706", "#78350F");
        },
      });
    } else if (propId === "brass_wayfarer_lantern") {
      // Positioned cleanly inside safe 9:16 corridor so wrought-iron post & fanous stay 100% unclipped!
      const lx = symbolicCenter ? 0.0 : -0.58;
      const lz = symbolicCenter ? -0.15 : -0.48;
      const pL = proj(lx, 0.55, lz);
      queue.push({
        z: pL.z,
        draw: () => {
          drawPropFloorAO(ctx, proj(lx - 0.04, 0, lz), 0.24, 0.54);
          // Wrought-Iron Garden Post + Ornamental Bracket Arm
          drawShadedCapsule(ctx, proj(lx - 0.06, 0.02, lz), 0.05, proj(lx - 0.06, 1.08, lz), 0.032, "#4B5563", "#27272A", "#18181B");
          drawShadedCapsule(ctx, proj(lx - 0.06, 1.05, lz), 0.024, proj(lx + 0.14, 1.02, lz), 0.018, "#6B7280", "#27272A", "#18181B");

          // Sculpted Brass & Amber Glass Islamic Fanous Lantern with warm volumetric halo
          const pTop = proj(lx + 0.14, 1.00, lz);
          const pBot = proj(lx + 0.14, 0.70, lz);
          const sway = Math.sin(tSec * 1.9) * 0.045;
          drawSculptedBrassFanous3D(
            ctx,
            pTop.x,
            pTop.y,
            pBot.y,
            pTop.s,
            tSec,
            sway,
            symbolicCenter ? 1.35 : 1.0,
          );
        },
      });
    } else if (propId === "sadaqah_gold_pouch" && symbolicCenter) {
      const sx = 0.0, sz = -0.16;
      const pS = proj(sx, 0.42, sz);
      queue.push({
        z: pS.z,
        draw: () => {
          drawPropFloorAO(ctx, proj(sx, 0, sz), 0.28, 0.52);
          drawShadedCapsule(ctx, proj(sx, 0.02, sz), 0.15, proj(sx, 0.44, sz), 0.13, "#F5F2EB", "#D6CFC2", "#9C9484");
          drawShadedCapsule(ctx, proj(sx, 0.45, sz), 0.08, proj(sx, 0.60, sz), 0.05, "#FEF08A", "#EAB308", "#92400E");
        },
      });
    } else if (propId === "wudu_flowing_fountain") {
      const fx = symbolicCenter ? 0.0 : 0.42;
      const fz = -0.18;
      const pF = proj(fx, 0.45, fz);
      queue.push({
        z: pF.z,
        draw: () => {
          drawPropFloorAO(ctx, proj(fx, 0, fz), 0.40, 0.54);
          // Carved Marble Basin & Stone Fountain Pillar + Brass Spout + Flowing Water Stream!
          drawShadedCapsule(ctx, proj(fx, 0.02, fz), 0.30, proj(fx, 0.32, fz), 0.34, "#F5F2EB", "#D6CFC2", "#9C9484");
          drawShadedCapsule(ctx, proj(fx + 0.16, 0.32, fz), 0.10, proj(fx + 0.16, 0.96, fz), 0.09, "#EFECE4", "#CFC7B8", "#948C7C");
          drawShadedCapsule(ctx, proj(fx + 0.14, 0.78, fz), 0.022, proj(fx - 0.02, 0.74, fz), 0.014, "#FEF08A", "#D97706", "#78350F");
          // Animated crystal water stream + ripples
          const wTop = proj(fx - 0.02, 0.73, fz);
          const wBot = proj(fx - 0.04, 0.34, fz);
          ctx.strokeStyle = "rgba(186, 230, 253, 0.82)";
          ctx.lineWidth = Math.max(2, 0.018 * wTop.s);
          ctx.beginPath();
          ctx.moveTo(wTop.x, wTop.y);
          ctx.lineTo(wBot.x, wBot.y);
          ctx.stroke();

          for (let r = 0; r < 2; r++) {
            const uR = ((tSec * 1.15 + r * 0.5) % 1 + 1) % 1;
            const ripR = (0.05 + uR * 0.17) * wBot.s;
            const ripAlpha = Math.sin(uR * Math.PI) * 0.62;
            ctx.strokeStyle = `rgba(224, 242, 254, ${ripAlpha.toFixed(3)})`;
            ctx.lineWidth = Math.max(1, (0.0065 - uR * 0.002) * wBot.s);
            ctx.beginPath();
            ctx.ellipse(wBot.x, wBot.y, ripR, ripR * 0.32, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        },
      });
    }
  }
}

/**
 * Enqueues a complete 3D-shaded Salafi Halal Shaykh (or younger Kufi brother) into the 3D scene queue.
 */
function enqueue3DShaykhActor(
  ctx: any,
  proj: Projector3D,
  queue: DrawItem3D[],
  opts: {
    wx: number;
    wz: number;
    yaw: number;
    bishtId: ShaykhBishtThemeId;
    shawl: ShaykhShawlStyle | "kufi";
    action: ShaykhLiteralActionId | "receive_brother";
    tSec: number;
    isShaykh: boolean;
    reflectiveFloor: boolean;
  },
): void {
  const { wx, wz, yaw, bishtId, shawl, action, tSec, isShaykh, reflectiveFloor } = opts;
  const bisht = BISHT_PALETTES[bishtId] || BISHT_PALETTES.onyx;
  const cY = Math.cos(yaw);
  const sY = Math.sin(yaw);

  const isWalking = action === "walk_and_give_sadaqah" || action === "walk_lantern_sabr";
  const isSitting = action === "sit_read_mushaf";
  const walkP = isWalking ? tSec * 3.4 : 0;
  const step = isWalking ? Math.sin(walkP) * 0.14 : 0;
  // C∞ smooth double-frequency walk bob (replaces V-kinked Math.abs(Math.cos(walkP)))
  const bob = isWalking
    ? (0.5 - 0.5 * Math.cos(walkP * 2)) * 0.022
    : Math.sin(tSec * 1.6) * 0.006;
  const sitDrop = isSitting ? -0.42 : 0;

  const smoothWave = (rad: number) => smooth01(0.5 + 0.5 * Math.sin(rad));
  let bow = 0.02 + Math.sin(tSec * 1.35) * 0.010;
  if (action === "salah_ruku_sujood") {
    bow = 0.08 + smoothWave(tSec * 1.0 - 0.4) * 0.40;
  } else if (action === "dua_and_khushu") {
    bow = 0.03 + smoothWave(tSec * 0.85 - 0.7) * 0.12;
  } else if (isSitting || action === "perform_wudu") {
    bow = 0.14 + Math.sin(tSec * 1.2) * 0.018;
  } else if (isWalking) {
    bow = 0.04 + Math.sin(walkP * 2) * 0.012;
  }

  const cb = Math.cos(bow);
  const sb = Math.sin(bow);
  const hipH = 0.84 + sitDrop + bob;
  const torsoSwayX = isWalking ? Math.sin(walkP) * 0.016 : Math.sin(tSec * 0.92) * 0.007;

  const wPt = (lx: number, ly: number, lz: number): [number, number, number] => [
    wx + lx * cY + lz * sY,
    ly,
    wz - lx * sY + lz * cY,
  ];
  const bPt = (lx: number, dy: number, lz: number): [number, number, number] =>
    wPt(lx + torsoSwayX * Math.max(0, dy + 0.35), hipH + dy * cb - lz * sb, dy * sb + lz * cb);

  // 0. Ground Contact Shadow + Subtle Planar Floor Mirror Reflection!
  const pGround = proj(wx, 0, wz);
  queue.push({
    z: pGround.z + 0.85,
    draw: () => {
      if (reflectiveFloor) {
        ctx.save();
        ctx.globalAlpha *= 0.14;
        drawShadedCapsule(
          ctx,
          proj(wx, -0.05, wz),
          0.26,
          proj(wx, -1.15, wz),
          0.20,
          bisht.mid,
          bisht.dark,
          bisht.lining,
        );
        ctx.restore();
      }
      const shR = 0.42 * pGround.s;
      const g = ctx.createRadialGradient(pGround.x, pGround.y, shR * 0.08, pGround.x, pGround.y, shR);
      g.addColorStop(0, "rgba(6, 9, 16, 0.56)");
      g.addColorStop(0.55, "rgba(6, 9, 16, 0.22)");
      g.addColorStop(1, "rgba(6, 9, 16, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(pGround.x, pGround.y, shR, shR * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  });

  // 1. Shoes with C2 quintic grounded swing-phase lift / Kneeling Fold (zero heel-strike/toe-off acceleration kink!)
  if (!isSitting) {
    const lSwing = isWalking ? Math.max(0, Math.cos(walkP)) : 0;
    const rSwing = isWalking ? Math.max(0, -Math.cos(walkP)) : 0;
    [
      { sx: -0.092, sz: step, lift: smooth01(lSwing) * 0.044, pitch: isWalking ? -Math.cos(walkP) * 0.015 : 0 },
      { sx: 0.092, sz: -step, lift: smooth01(rSwing) * 0.044, pitch: isWalking ? Math.cos(walkP) * 0.015 : 0 },
    ].forEach((lg) => {
      const fA = proj(...wPt(lg.sx, 0.04 + lg.lift - lg.pitch, lg.sz - 0.03));
      const fB = proj(...wPt(lg.sx, 0.035 + lg.lift + lg.pitch, lg.sz + 0.09));
      queue.push({
        z: (fA.z + fB.z) * 0.5,
        draw: () => drawShadedCapsule(ctx, fA, 0.056, fB, 0.048, "#2B303C", "#181C24", "#0B0D12"),
      });
    });
  } else {
    const kL = proj(...wPt(-0.16, 0.12, 0.04));
    const kR = proj(...wPt(0.16, 0.12, 0.04));
    queue.push({
      z: (kL.z + kR.z) * 0.5,
      draw: () => drawShadedCapsule(ctx, kL, 0.14, kR, 0.14, bisht.light, bisht.mid, bisht.dark),
    });
  }

  const yHem = isSitting ? -0.30 : -0.73;
  const yShoulder = 0.54;
  const yCollar = 0.595;

  // 2. Crisp Snow-White Inner Saudi Thobe Core + Collar (with soft beard shadow!)
  const thBot = proj(...bPt(0, yHem + 0.02, 0));
  const thTop = proj(...bPt(0, yCollar + 0.02, 0));
  queue.push({
    z: (thBot.z + thTop.z) * 0.5,
    draw: () => {
      drawShadedCapsule(ctx, thBot, 0.215, thTop, 0.165, "#FFFFFF", "#F1F5F9", "#CBD5E1");
      // Soft ambient shadow cast onto upper white Thobe chest beneath beard & Shimagh
      if (isShaykh) {
        const pCh = proj(...bPt(0, yCollar - 0.08, 0.14));
        const rCh = 0.12 * pCh.s;
        const cg = ctx.createRadialGradient(pCh.x, pCh.y, 2, pCh.x, pCh.y, rCh);
        cg.addColorStop(0, "rgba(15, 23, 42, 0.26)");
        cg.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(pCh.x, pCh.y, rCh, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  });

  // 3. Broad-Shouldered Top-to-Bottom Royal Bisht Cloak (16 3D circumferential cloth strips + 24K Gold Zari!)
  const segs = 16;
  const openAng = 0.26;
  for (let i = 0; i < segs; i++) {
    const u0 = i / segs;
    const u1 = (i + 1) / segs;
    const a0 = openAng + u0 * (Math.PI * 2 - openAng * 2);
    const a1 = openAng + u1 * (Math.PI * 2 - openAng * 2);
    const aMid = (a0 + a1) * 0.5;

    const rHemAt = (a: number) =>
      0.292 +
      0.012 * Math.cos(a * 8.0) +
      (isWalking ? Math.sin(walkP + a) * 0.022 : Math.sin(tSec * 1.45 + a * 2) * 0.008);
    const rHem0 = rHemAt(a0);
    const rHem1 = rHemAt(a1);
    const rSh = 0.258;

    const hemTrailZ = isWalking ? step * step * 0.85 : 0;
    const b0 = proj(...bPt(Math.sin(a0) * rHem0, yHem, Math.cos(a0) * 0.195 - hemTrailZ));
    const b1 = proj(...bPt(Math.sin(a1) * rHem1, yHem, Math.cos(a1) * 0.195 - hemTrailZ));
    const t1 = proj(...bPt(Math.sin(a1) * rSh, yShoulder, Math.cos(a1) * 0.158));
    const t0 = proj(...bPt(Math.sin(a0) * rSh, yShoulder, Math.cos(a0) * 0.158));

    const worldNormAng = aMid + yaw;
    const lit01 = 0.5 + 0.5 * Math.sin(worldNormAng - 0.65);
    const col =
      lit01 >= 0.5
        ? mixHexRgb(bisht.mid, bisht.light, (lit01 - 0.5) * 2)
        : mixHexRgb(bisht.dark, bisht.mid, lit01 * 2);
    const isFrontLapel = i === 0 || i === segs - 1;

    queue.push({
      z: (b0.z + b1.z + t0.z + t1.z) * 0.25,
      draw: () => {
        drawQuadPts(ctx, [b0, b1, t1, t0], col, col, 2.2);
        if (isFrontLapel) {
          const eB = i === 0 ? b0 : b1;
          const eT = i === 0 ? t0 : t1;
          ctx.strokeStyle = bisht.trim;
          ctx.lineWidth = Math.max(1.8, 0.018 * eT.s);
          ctx.beginPath();
          ctx.moveTo(eT.x, eT.y);
          ctx.lineTo(eB.x, eB.y);
          ctx.stroke();
        }
      },
    });
  }

  // 4. Continuous Draped Sleeves (Shoulder -> Low Natural Elbow -> Wrist + Crisp White Thobe Cuffs + Halal Hands)
  let lEl: [number, number, number] = [-0.25, yShoulder - 0.30, 0.05];
  let rEl: [number, number, number] = [0.25, yShoulder - 0.30, 0.05];
  let lWr: [number, number, number] = [-0.115, yShoulder - 0.12, 0.23];
  let rWr: [number, number, number] = [0.115, yShoulder - 0.12, 0.23];

  if (action === "dua_and_khushu" || action === "salah_ruku_sujood") {
    const lift = 0.55 + 0.45 * Math.sin(tSec * 1.05);
    lWr = [-0.115, yShoulder - 0.22 + lift * 0.18, 0.23];
    rWr = [0.115, yShoulder - 0.22 + lift * 0.18, 0.23];
  } else if (action === "walk_and_give_sadaqah") {
    const gl = 0.5 + 0.5 * Math.sin(tSec * 1.9);
    lEl = [-0.245, yShoulder - 0.30, -step * 0.35];
    lWr = [-0.235, yShoulder - 0.54, 0.04 - step * 0.6];
    rEl = [0.245, yShoulder - 0.26, 0.10];
    rWr = [0.15, yShoulder - 0.20 + gl * 0.07, 0.31];
  } else if (action === "greet_brother_salam" || action === "receive_brother") {
    const wv = Math.sin(tSec * 2.8) * 0.045;
    lEl = [-0.245, yShoulder - 0.30, 0.02];
    lWr = [-0.235, yShoulder - 0.54, 0.06];
    rEl = [0.265, yShoulder - 0.19, 0.09];
    rWr = [0.29 + wv, yShoulder + 0.04, 0.19];
  } else if (action === "sit_read_mushaf" || action === "perform_wudu") {
    const pg = Math.sin(tSec * 1.9) * 0.035;
    lEl = [-0.245, yShoulder - 0.28, 0.08];
    lWr = [-0.12, yShoulder - 0.36, 0.28];
    rEl = [0.245, yShoulder - 0.28, 0.08];
    rWr = [0.12 + pg, yShoulder - 0.35, 0.30];
  } else if (action === "walk_lantern_sabr") {
    lEl = [-0.245, yShoulder - 0.30, -step * 0.35];
    lWr = [-0.235, yShoulder - 0.54, 0.04 - step * 0.6];
    rEl = [0.24, yShoulder - 0.24, 0.12];
    rWr = [0.18, yShoulder - 0.12 + Math.sin(walkP * 2) * 0.012, 0.32];
  }

  [
    { sh: [-0.185, yShoulder - 0.04, 0] as [number, number, number], el: lEl, wr: lWr, side: -1 },
    { sh: [0.185, yShoulder - 0.04, 0] as [number, number, number], el: rEl, wr: rWr, side: 1 },
  ].forEach((arm) => {
    const pSh = proj(...bPt(...arm.sh));
    const pEl = proj(...bPt(...arm.el));
    const pWr = proj(...bPt(...arm.wr));
    const pCuffStart: ProjPt = {
      x: pEl.x + (pWr.x - pEl.x) * 0.80,
      y: pEl.y + (pWr.y - pEl.y) * 0.80,
      s: (pEl.s + pWr.s) * 0.5,
      z: (pEl.z + pWr.z) * 0.5,
    };

    queue.push({
      z: (pSh.z + pEl.z) * 0.5,
      draw: () => drawShadedCapsule(ctx, pSh, 0.074, pEl, 0.088, bisht.light, bisht.mid, bisht.dark),
    });
    queue.push({
      z: (pEl.z + pWr.z) * 0.5,
      draw: () => {
        drawShadedCapsule(ctx, pEl, 0.088, pCuffStart, 0.104, bisht.light, bisht.mid, bisht.dark);
        // Gold Zari sleeve cuff ring
        ctx.strokeStyle = bisht.trim;
        ctx.lineWidth = Math.max(1.5, 0.012 * pCuffStart.s);
        ctx.beginPath();
        ctx.arc(pCuffStart.x, pCuffStart.y, 0.095 * pCuffStart.s, 0, Math.PI * 2);
        ctx.stroke();
        // Crisp White Thobe Cuff + Oriented Smooth Halal Hand (0 fingers!)
        drawShadedCapsule(ctx, pCuffStart, 0.052, pWr, 0.045, "#FFFFFF", "#F1F5F9", "#CBD5E1");

        const dx = pWr.x - pEl.x;
        const dy = pWr.y - pEl.y;
        const len = Math.hypot(dx, dy) || 1;
        const pTip: ProjPt = {
          x: pWr.x + (dx / len) * 0.068 * pWr.s,
          y: pWr.y + (dy / len) * 0.068 * pWr.s,
          s: pWr.s,
          z: pWr.z,
        };
        drawShadedCapsule(ctx, pWr, 0.040, pTip, 0.032, "#FCE0C2", "#E5B890", "#B5835A");

        // Interactive Hand Props: Sadaqah Gold Pouch OR Inertially Swinging Brass Wayfarer Lantern!
        if (arm.side === 1 && action === "walk_and_give_sadaqah") {
          const pouchSway = Math.sin(walkP - 0.55) * 0.014 * pTip.s;
          const pPouch: ProjPt = { ...pTip, x: pTip.x + pouchSway, y: pTip.y + 0.07 * pTip.s };
          drawShadedCapsule(ctx, pTip, 0.035, pPouch, 0.062, "#FEF08A", "#EAB308", "#92400E");
        } else if (arm.side === 1 && action === "walk_lantern_sabr") {
          const swingAng = Math.sin(walkP - 0.65) * 0.22 + Math.sin(tSec * 2.1) * 0.06;
          const lanTopX = pTip.x + Math.sin(swingAng) * 0.04 * pTip.s;
          const lanTopY = pTip.y + Math.cos(swingAng) * 0.04 * pTip.s;
          const lanBotY = lanTopY + 0.22 * pTip.s;
          drawSculptedBrassFanous3D(ctx, lanTopX, lanTopY, lanBotY, pTip.s, tSec, -swingAng * 0.85, 0.92);
        }
      },
    });
  });

  // 5. Forward-Seated Halal Head (0 eyes/nose/mouth/ears!) + Properly Positioned Hanging Sunnah Beard!
  const headY = yCollar + 0.148;
  const headZ = 0.034;
  const pHead = proj(...bPt(0, headY, headZ));

  queue.push({
    z: pHead.z,
    draw: () => {
      const rH = 0.124 * pHead.s;
      const skinGrad = ctx.createRadialGradient(
        pHead.x - rH * 0.28,
        pHead.y - rH * 0.22,
        rH * 0.08,
        pHead.x,
        pHead.y,
        rH,
      );
      skinGrad.addColorStop(0.0, "#FCE2C4");
      skinGrad.addColorStop(0.55, "#E8BA91");
      skinGrad.addColorStop(1.0, "#B38058");
      ctx.fillStyle = skinGrad;
      ctx.beginPath();
      ctx.ellipse(pHead.x, pHead.y, rH * 0.90, rH * 1.06, 0, 0, Math.PI * 2);
      ctx.fill();
    },
  });

  if (isShaykh) {
    // Properly positioned Sunnah Beard:
    // Leaves upper 2/3 of face clean & open; sleek sideburns from temples along jaw;
    // full rounded Qabdah beard hanging downward IN FRONT OF the white Thobe collar!
    const pChinTop = proj(...bPt(0, headY - 0.064, headZ + 0.104));
    const pBeardTip = proj(...bPt(0, headY - 0.204, headZ + 0.108));
    const pTempleL = proj(...bPt(-0.098, headY - 0.008, headZ + 0.045));
    const pTempleR = proj(...bPt(0.098, headY - 0.008, headZ + 0.045));
    const pJawL = proj(...bPt(-0.092, headY - 0.095, headZ + 0.080));
    const pJawR = proj(...bPt(0.092, headY - 0.095, headZ + 0.080));

    queue.push({
      z: Math.min(pChinTop.z, pHead.z - 0.02),
      draw: () => {
        const bGrad = ctx.createLinearGradient(pTempleL.x, pChinTop.y, pTempleR.x, pBeardTip.y);
        bGrad.addColorStop(0.0, "#322722");
        bGrad.addColorStop(0.45, "#1F1815");
        bGrad.addColorStop(1.0, "#110D0B");
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        // Left temple sideburn -> downward U-curve across lower face -> right temple sideburn
        ctx.moveTo(pTempleL.x, pTempleL.y);
        ctx.quadraticCurveTo(pChinTop.x, pChinTop.y + 0.018 * pChinTop.s, pTempleR.x, pTempleR.y);
        // Outer right jaw -> proud hanging rounded beard tip -> outer left jaw
        ctx.quadraticCurveTo(pJawR.x + 0.012 * pJawR.s, pJawR.y, pBeardTip.x, pBeardTip.y);
        ctx.quadraticCurveTo(pJawL.x - 0.012 * pJawL.s, pJawL.y, pTempleL.x, pTempleL.y);
        ctx.closePath();
        ctx.fill();
      },
    });
  }

  // 6. FULL SHOULDER-COVERING DECORATIVE SHIMAGH / GHUTRAH MANTLE (or Woven Kufi for younger brother)
  if (shawl === "kufi") {
    const pKufi = proj(...bPt(0, headY + 0.055, headZ));
    queue.push({
      z: pHead.z - 0.01,
      draw: () => {
        const rk = 0.116 * pKufi.s;
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = Math.max(1, 0.008 * pKufi.s);
        ctx.beginPath();
        ctx.arc(pHead.x, pHead.y - 0.022 * pHead.s, rk, Math.PI * 1.02, Math.PI * 1.98);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      },
    });
  } else {
    const accent = shawl === "gold_ghutrah" ? "#D49B2A" : "#A61B22";
    const bodyBase = shawl === "gold_ghutrah" ? "#FAF8F4" : "#F3E5E6";
    const bodyShade = shawl === "gold_ghutrah" ? "#DFD8CA" : "#DDD0D2";
    const sCols = 22;
    const fOpen = 0.44;

    for (let i = 0; i < sCols; i++) {
      const u0 = i / sCols;
      const u1 = (i + 1) / sCols;
      const a0 = fOpen + u0 * (Math.PI * 2 - fOpen * 2);
      const a1 = fOpen + u1 * (Math.PI * 2 - fOpen * 2);
      const aM = (a0 + a1) * 0.5;

      // Triangular shawl contour: covers 100% of shoulders (rx = 0.345m > Bisht 0.258m!),
      // dips into V-point down back & two chest lappets in front!
      const hemY = (a: number) =>
        0.34 - 0.13 * Math.pow(Math.max(0, -Math.cos(a)), 1.7) - 0.065 * Math.pow(Math.max(0, Math.cos(a)), 1.4);

      const h0 = proj(...bPt(Math.sin(a0) * 0.345, hemY(a0), Math.cos(a0) * 0.225 + 0.01));
      const h1 = proj(...bPt(Math.sin(a1) * 0.345, hemY(a1), Math.cos(a1) * 0.225 + 0.01));
      const m1 = proj(...bPt(Math.sin(a1) * 0.285, 0.585, Math.cos(a1) * 0.192 + 0.02));
      const m0 = proj(...bPt(Math.sin(a0) * 0.285, 0.585, Math.cos(a0) * 0.192 + 0.02));
      const c1 = proj(...bPt(Math.sin(a1) * 0.115, headY + 0.125, headZ + Math.cos(a1) * 0.122));
      const c0 = proj(...bPt(Math.sin(a0) * 0.115, headY + 0.125, headZ + Math.cos(a0) * 0.122));

      const sLit = 0.5 + 0.5 * Math.sin(aM + yaw - 0.6);
      const shade = mixHexRgb(bodyShade, bodyBase, sLit);

      queue.push({
        z: (h0.z + h1.z + m0.z + m1.z) * 0.25 - 0.015,
        draw: () => {
          drawQuadPts(ctx, [m0, m1, c1, c0], shade, shade, 1.9);
          drawQuadPts(ctx, [h0, h1, m1, m0], shade, shade, 1.9);

          // Decorative Woven Shaykh Border (Twin Ornamental Bands + Sadu Geometric Diamonds + Fringe!)
          const bTop0: ProjPt = { x: h0.x + (m0.x - h0.x) * 0.22, y: h0.y + (m0.y - h0.y) * 0.22, s: h0.s, z: h0.z };
          const bTop1: ProjPt = { x: h1.x + (m1.x - h1.x) * 0.22, y: h1.y + (m1.y - h1.y) * 0.22, s: h1.s, z: h1.z };

          ctx.strokeStyle = accent;
          ctx.lineWidth = Math.max(1.6, 0.016 * h0.s);
          ctx.beginPath();
          ctx.moveTo(bTop0.x, bTop0.y);
          ctx.lineTo(bTop1.x, bTop1.y);
          ctx.stroke();

          ctx.lineWidth = Math.max(1.1, 0.009 * h0.s);
          ctx.beginPath();
          ctx.moveTo((h0.x + bTop0.x) * 0.5, (h0.y + bTop0.y) * 0.5);
          ctx.lineTo((h1.x + bTop1.x) * 0.5, (h1.y + bTop1.y) * 0.5);
          ctx.stroke();

          // White tassel selvedge along bottom edge
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = Math.max(1.2, 0.010 * h0.s);
          ctx.beginPath();
          ctx.moveTo(h0.x, h0.y);
          ctx.lineTo(h1.x, h1.y);
          ctx.stroke();
        },
      });
    }

    // Smooth Crown Arch Bridge over the Forehead (Mirzam) + Optional Double Black Igal!
    const pBrowL = proj(...bPt(-0.108, headY + 0.052, headZ + 0.085));
    const pBrowTop = proj(...bPt(0, headY + 0.138, headZ + 0.065));
    const pBrowR = proj(...bPt(0.108, headY + 0.052, headZ + 0.085));

    queue.push({
      z: pHead.z - 0.025,
      draw: () => {
        ctx.fillStyle = "#FAF8F5";
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(1.2, 0.008 * pBrowTop.s);
        ctx.beginPath();
        ctx.moveTo(pBrowL.x, pBrowL.y);
        ctx.quadraticCurveTo(pBrowTop.x, pBrowTop.y - 0.045 * pBrowTop.s, pBrowR.x, pBrowR.y);
        ctx.quadraticCurveTo(pBrowTop.x, pBrowTop.y + 0.025 * pBrowTop.s, pBrowL.x, pBrowL.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (shawl === "shimagh_igal") {
          const igL = proj(...bPt(-0.118, headY + 0.098, headZ + 0.02));
          const igF = proj(...bPt(0, headY + 0.090, headZ + 0.128));
          const igR = proj(...bPt(0.118, headY + 0.098, headZ + 0.02));
          [0, -0.016 * igF.s].forEach((dyOff) => {
            ctx.strokeStyle = "#111216";
            ctx.lineWidth = Math.max(2.2, 0.016 * igF.s);
            ctx.beginPath();
            ctx.moveTo(igL.x, igL.y + dyOff);
            ctx.quadraticCurveTo(igF.x, igF.y + dyOff + 0.012 * igF.s, igR.x, igR.y + dyOff);
            ctx.stroke();
          });
        }
      },
    });
  }
}

/**
 * Main entry point: renders the 3D Salafi Halal Shaykh, optional second brother,
 * and realistic 3D interactive props enacting the spoken text of the shot.
 */
export function renderShaykh3DStoryLayer(params: {
  ctx: any;
  canvasW: number;
  canvasH: number;
  horizonY01?: number;
  spokenText: string;
  environmentHint?: string;
  shotIndex?: number;
  videoSeed?: number;
  symbolicOnly?: boolean;
  localSec: number;
  alpha?: number;
  overrideDirection?: ShaykhShotDirection;
}): void {
  const { ctx, canvasW, canvasH } = params;
  const localSec = Number.isFinite(params.localSec) ? params.localSec : 0;
  const alpha = clamp01(params.alpha ?? 1);
  if (alpha <= 0.005) return;

  const dir =
    params.overrideDirection ??
    resolveShaykhStoryDirection({
      text: params.spokenText,
      environmentHint: params.environmentHint,
      shotIndex: params.shotIndex,
      videoSeed: params.videoSeed,
      symbolicOnly: params.symbolicOnly,
    });

  const hy01 = Math.max(0.36, Math.min(0.76, params.horizonY01 ?? 0.58));
  const horizonPxY = hy01 * canvasH;
  const camOrbit = Math.sin(localSec * 0.42) * 0.16;
  const proj = createProjector(canvasW, horizonPxY, camOrbit, 3.05, 1.38);

  const reflectiveFloor =
    dir.location === "masjid_sanctuary" ||
    dir.location === "scholar_home_study" ||
    dir.location === "wudu_marble_fountain";

  const queue: DrawItem3D[] = [];

  // 1. Always render realistic 3D interactive props for the spoken sentence
  enqueueRealistic3DProps(ctx, proj, queue, dir.props, localSec, dir.symbolicOnly);

  // 2. Render 3D Salafi Halal Shaykh (& second brother when interpersonal) unless symbolic-only
  if (!dir.symbolicOnly && dir.action !== "symbolic_no_human") {
    if (dir.hasSecondBrother) {
      const walkX = -0.38 + Math.sin(localSec * 0.8) * 0.10;
      enqueue3DShaykhActor(ctx, proj, queue, {
        wx: walkX,
        wz: 0.0,
        yaw: Math.PI * 0.36,
        bishtId: dir.bishtTheme,
        shawl: dir.shawlStyle,
        action: dir.action,
        tSec: localSec,
        isShaykh: true,
        reflectiveFloor,
      });
      enqueue3DShaykhActor(ctx, proj, queue, {
        wx: 0.42,
        wz: 0.0,
        yaw: -Math.PI * 0.38,
        bishtId: dir.secondaryBishtTheme,
        shawl: "kufi",
        action: "receive_brother",
        tSec: localSec,
        isShaykh: false,
        reflectiveFloor,
      });
    } else {
      const actorX = dir.action === "sit_read_mushaf" ? -0.18 : dir.action === "perform_wudu" ? -0.22 : 0.0;
      const actorYaw =
        dir.action === "sit_read_mushaf" || dir.action === "perform_wudu" ? Math.PI * 0.34 : -0.32;
      enqueue3DShaykhActor(ctx, proj, queue, {
        wx: actorX,
        wz: 0.0,
        yaw: actorYaw,
        bishtId: dir.bishtTheme,
        shawl: dir.shawlStyle,
        action: dir.action,
        tSec: localSec,
        isShaykh: true,
        reflectiveFloor,
      });
    }
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  queue.sort((a, b) => b.z - a.z);
  for (const item of queue) {
    item.draw();
  }

  ctx.restore();
}
