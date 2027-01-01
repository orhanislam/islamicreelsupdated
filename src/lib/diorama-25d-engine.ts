/**
 * Nur Studio — Deterministic 2.5D Low-Poly Isometric Diorama Engine (60fps Canvas2D)
 *
 * Inspired by `@tanzil_quran` stylized low-poly 2.5D architectural & nature storytelling:
 * - Warm atmospheric sunset / golden dawn / twilight / meadow / library sky palettes
 * - Multi-plane parallax rolling hills, curved desert dunes & pebble-dotted foreground slopes
 * - Real 3D isometric projection (`isoProject`) with live animated camera dolly, pan, zoom & subtle orbit yaw
 * - Flat-shaded 3-face 3D geometry (sunlit top, warm lit left, cool shaded right) + soft cast ground shadows
 * - Glowing golden 3D wireframe blueprint draw-on + spring-bounce piece-by-piece block/arch/dome/house assembly
 * - Low-poly faceted geometric trees, stone foundation pads, stepping stones, Mushaf on rehal, hanging lanterns, bookshelves
 * - Warm floating golden firefly / light-orb particles across depth planes
 * - 100% STRICT SALAFI HALAL: ZERO animals, ZERO birds, ZERO faces/eyes/mouths, ZERO tasbih, ZERO magic lamps.
 *
 * Zero Node dependencies: compiles cleanly to `hyperframes-engine/dist/diorama-25d-browser.js`
 * (`window.Diorama25D`) and runs deterministically frame-by-frame inside HyperFrames GSAP `onUpdate`.
 */

export type DioramaPaletteId =
  | "jannah_sunset"
  | "golden_dawn"
  | "emerald_twilight"
  | "desert_dusk"
  | "scholar_warmth"
  | "fajr_serenity";

export interface DioramaPalette {
  id: DioramaPaletteId;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  sunGlow: string;
  farDune: string;
  farDuneShade: string;
  midHill: string;
  midHillShade: string;
  fgHill: string;
  fgHillShade: string;
  pebbleColor: string;
  treeSun: string;
  treeMid: string;
  treeDark: string;
  trunkLight: string;
  trunkDark: string;
  stoneTop: string;
  stoneLeft: string;
  stoneRight: string;
  goldTop: string;
  goldLeft: string;
  goldRight: string;
  goldWire: string;
  accentGlow: string;
}

export const DIORAMA_PALETTES: Record<DioramaPaletteId, DioramaPalette> = {
  // Flagship @tanzil_quran sunset palette: purple-slate top -> warm peach horizon -> sage hills & golden architecture
  jannah_sunset: {
    id: "jannah_sunset",
    skyTop: "#2E294E",
    skyMid: "#7A4B6C",
    skyHorizon: "#F4A261",
    sunGlow: "rgba(255, 214, 138, 0.52)",
    farDune: "#D9B08C",
    farDuneShade: "#BC8F6A",
    midHill: "#4A7C59",
    midHillShade: "#355E43",
    fgHill: "#5E9666",
    fgHillShade: "#3C6E47",
    pebbleColor: "rgba(248, 241, 214, 0.72)",
    treeSun: "#78B86A",
    treeMid: "#4F8F53",
    treeDark: "#2E5E3E",
    trunkLight: "#8B5E3C",
    trunkDark: "#5C3B24",
    stoneTop: "#DDD7C9",
    stoneLeft: "#BDB5A3",
    stoneRight: "#9A917E",
    goldTop: "#FFE184",
    goldLeft: "#F4B942",
    goldRight: "#C98821",
    goldWire: "#FFD66B",
    accentGlow: "#FFCE5C",
  },
  golden_dawn: {
    id: "golden_dawn",
    skyTop: "#1F365C",
    skyMid: "#5B6F99",
    skyHorizon: "#F6C27D",
    sunGlow: "rgba(255, 232, 168, 0.55)",
    farDune: "#DFC097",
    farDuneShade: "#C19D73",
    midHill: "#568562",
    midHillShade: "#3D664B",
    fgHill: "#6EA174",
    fgHillShade: "#487450",
    pebbleColor: "rgba(255, 247, 224, 0.75)",
    treeSun: "#85C472",
    treeMid: "#589957",
    treeDark: "#33633F",
    trunkLight: "#946642",
    trunkDark: "#634128",
    stoneTop: "#E6DFD2",
    stoneLeft: "#C7BEA9",
    stoneRight: "#A39983",
    goldTop: "#FFE899",
    goldLeft: "#F2BC4B",
    goldRight: "#C48A25",
    goldWire: "#FFDF7D",
    accentGlow: "#FFD76A",
  },
  emerald_twilight: {
    id: "emerald_twilight",
    skyTop: "#0F2038",
    skyMid: "#1B4965",
    skyHorizon: "#5FA8A0",
    sunGlow: "rgba(182, 242, 224, 0.38)",
    farDune: "#356373",
    farDuneShade: "#244A59",
    midHill: "#2D6A5E",
    midHillShade: "#1E4D46",
    fgHill: "#38826F",
    fgHillShade: "#235A4E",
    pebbleColor: "rgba(218, 246, 232, 0.58)",
    treeSun: "#5CC09B",
    treeMid: "#398F73",
    treeDark: "#1E5B4C",
    trunkLight: "#70513D",
    trunkDark: "#4A3326",
    stoneTop: "#CBD8D5",
    stoneLeft: "#9FB4B0",
    stoneRight: "#768F8C",
    goldTop: "#FFE58F",
    goldLeft: "#F2B844",
    goldRight: "#BE831D",
    goldWire: "#FFD970",
    accentGlow: "#FFD466",
  },
  desert_dusk: {
    id: "desert_dusk",
    skyTop: "#2B1E3D",
    skyMid: "#8D4E59",
    skyHorizon: "#F29D5C",
    sunGlow: "rgba(255, 198, 128, 0.54)",
    farDune: "#D4956A",
    farDuneShade: "#B3744C",
    midHill: "#C48252",
    midHillShade: "#9C6138",
    fgHill: "#A86C44",
    fgHillShade: "#7D4B2C",
    pebbleColor: "rgba(255, 228, 194, 0.65)",
    treeSun: "#6BA362",
    treeMid: "#477847",
    treeDark: "#2B4D32",
    trunkLight: "#805436",
    trunkDark: "#54341F",
    stoneTop: "#E8D4B8",
    stoneLeft: "#CBB08E",
    stoneRight: "#A38564",
    goldTop: "#FFE694",
    goldLeft: "#F5B83D",
    goldRight: "#C4831A",
    goldWire: "#FFDA75",
    accentGlow: "#FFC857",
  },
  scholar_warmth: {
    id: "scholar_warmth",
    skyTop: "#1D3A46",
    skyMid: "#3B6B73",
    skyHorizon: "#E8C38E",
    sunGlow: "rgba(255, 226, 166, 0.48)",
    farDune: "#D2B28A",
    farDuneShade: "#B08F67",
    midHill: "#4B7A67",
    midHillShade: "#33594C",
    fgHill: "#5B8F74",
    fgHillShade: "#3C6752",
    pebbleColor: "rgba(252, 241, 215, 0.68)",
    treeSun: "#7BB574",
    treeMid: "#4E8758",
    treeDark: "#2F593D",
    trunkLight: "#8A5B3A",
    trunkDark: "#593821",
    stoneTop: "#ECE1CE",
    stoneLeft: "#CEBFA5",
    stoneRight: "#A8967B",
    goldTop: "#FFE48A",
    goldLeft: "#F0B43C",
    goldRight: "#BD801C",
    goldWire: "#FFD96E",
    accentGlow: "#FFD05B",
  },
  fajr_serenity: {
    id: "fajr_serenity",
    skyTop: "#141E38",
    skyMid: "#3A4E7A",
    skyHorizon: "#E89F84",
    sunGlow: "rgba(255, 206, 178, 0.46)",
    farDune: "#A994A6",
    farDuneShade: "#857186",
    midHill: "#3D6A5E",
    midHillShade: "#2A4F48",
    fgHill: "#4B806B",
    fgHillShade: "#305B4B",
    pebbleColor: "rgba(244, 236, 230, 0.62)",
    treeSun: "#6EB083",
    treeMid: "#458262",
    treeDark: "#275242",
    trunkLight: "#78533D",
    trunkDark: "#4E3324",
    stoneTop: "#DCDCE2",
    stoneLeft: "#B5B7C4",
    stoneRight: "#8E91A3",
    goldTop: "#FFE594",
    goldLeft: "#F4BA46",
    goldRight: "#C2841F",
    goldWire: "#FFDC78",
    accentGlow: "#FFD56B",
  },
};

export interface DioramaCamera {
  /** Screen anchor X for world origin (0,0,0). Default: 495 (slightly left of center for TikTok right UI safe zone). */
  originX: number;
  /** Screen anchor Y for world ground plane (0,0,0). Default: 1210 (centered in TikTok safe visual band). */
  originY: number;
  /** Overall diorama scale. Default: 1.0 */
  zoom: number;
  /** Horizontal parallax camera shift in px. */
  panX: number;
  /** Vertical parallax camera shift in px. */
  panY: number;
  /** Subtle 3D orbit yaw in radians (-0.35 .. +0.35). */
  yaw: number;
  /** Vertical isometric pitch squash (0.42 .. 0.62). Default: 0.50 */
  pitch: number;
}

export interface IsoColorTriplet {
  top: string;
  left: string;
  right: string;
  stroke?: string;
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function easeOutBack(t: number, overshoot = 1.45): number {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function resolvePalette(id?: string): DioramaPalette {
  if (id && id in DIORAMA_PALETTES) {
    return DIORAMA_PALETTES[id as DioramaPaletteId];
  }
  return DIORAMA_PALETTES.jannah_sunset;
}

export function createCamera(partial?: Partial<DioramaCamera>): DioramaCamera {
  return {
    originX: partial?.originX ?? 480,
    originY: partial?.originY ?? 1250,
    zoom: partial?.zoom ?? 1.18,
    panX: partial?.panX ?? 0,
    panY: partial?.panY ?? 0,
    yaw: partial?.yaw ?? 0,
    pitch: partial?.pitch ?? 0.48,
  };
}

/**
 * Projects a 3D world coordinate `(x, y, z)` (where +y is UP, +x is front-right, +z is front-left)
 * into 1080×1920 screen pixels with live yaw rotation & zoom.
 */
export function isoProject(
  x: number,
  y: number,
  z: number,
  cam: DioramaCamera,
): { sx: number; sy: number; depth: number } {
  const angle = Math.PI / 4 + cam.yaw;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const rx = x * cosA - z * sinA;
  const rz = x * sinA + z * cosA;
  const sx = cam.originX + cam.panX + rx * cam.zoom;
  const sy = cam.originY + cam.panY + (rz * cam.pitch - y) * cam.zoom;
  return { sx, sy, depth: rz };
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ sx: number; sy: number }>,
  fill: string,
  stroke?: string,
  lineWidth = 1,
): void {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].sx, pts[0].sy);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].sx, pts[i].sy);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

/**
 * 1. Atmospheric sunset / dawn / twilight sky + radiant horizon sun/moon glow + subtle star dust.
 */
export function drawSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  palette: DioramaPalette,
  tSec: number,
  cam: DioramaCamera,
): void {
  const W = 1080;
  const H = 1920;
  const grad = ctx.createLinearGradient(0, 0, 0, H * 0.68);
  grad.addColorStop(0, palette.skyTop);
  grad.addColorStop(0.5, palette.skyMid);
  grad.addColorStop(1, palette.skyHorizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle horizon sun/twilight halo (drifts slowest — far depth plane)
  const sunX = 490 + cam.panX * 0.14;
  const sunY = 980 + cam.panY * 0.12;
  const halo = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, 540);
  halo.addColorStop(0, palette.sunGlow);
  halo.addColorStop(0.45, palette.sunGlow.replace(/[\d.]+\)$/, "0.18)"));
  halo.addColorStop(1, "rgba(255, 220, 160, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 260, W, 1180);

  // Subtle upper sky stars (safe in top atmosphere, zero clutter)
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const seed = i * 97.13;
    const x = ((Math.sin(seed) * 0.5 + 0.5) * 1020 + 30 + cam.panX * 0.06) % 1080;
    const y = 70 + (Math.cos(seed * 1.7) * 0.5 + 0.5) * 560;
    const twinkle = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(tSec * 2.1 + i * 1.4));
    const r = 1.2 + (i % 3) * 0.7;
    ctx.fillStyle = `rgba(255, 246, 225, ${twinkle.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 2. Layered parallax rolling hills & curved warm dunes (3 depth speeds, `@tanzil_quran` signature!).
 */
export function drawParallaxLandscape(
  ctx: CanvasRenderingContext2D,
  palette: DioramaPalette,
  cam: DioramaCamera,
): void {
  const W = 1080;
  const H = 1920;

  // FAR PLANE: Curved desert dune / distant ridge (0.22x parallax)
  const fx = cam.panX * 0.22;
  const fy = cam.panY * 0.18;
  ctx.save();
  const duneGrad = ctx.createLinearGradient(0, 880 + fy, 0, 1260 + fy);
  duneGrad.addColorStop(0, palette.farDune);
  duneGrad.addColorStop(1, palette.farDuneShade);
  ctx.fillStyle = duneGrad;
  ctx.beginPath();
  ctx.moveTo(-120, H);
  ctx.lineTo(-120, 1020 + fy);
  ctx.bezierCurveTo(
    200 + fx,
    940 + fy,
    540 + fx,
    920 + fy,
    820 + fx,
    975 + fy,
  );
  ctx.bezierCurveTo(960 + fx, 1005 + fy, 1120 + fx, 955 + fy, W + 120, 990 + fy);
  ctx.lineTo(W + 120, H);
  ctx.closePath();
  ctx.fill();

  // MID PLANE: Rolling hillside (0.50x parallax)
  const mx = cam.panX * 0.5;
  const my = cam.panY * 0.4;
  const midGrad = ctx.createLinearGradient(0, 980 + my, 0, 1480 + my);
  midGrad.addColorStop(0, palette.midHill);
  midGrad.addColorStop(1, palette.midHillShade);
  ctx.fillStyle = midGrad;
  ctx.beginPath();
  ctx.moveTo(-140, H);
  ctx.lineTo(-140, 1085 + my);
  ctx.bezierCurveTo(
    180 + mx,
    1025 + my,
    460 + mx,
    1095 + my,
    780 + mx,
    1045 + my,
  );
  ctx.bezierCurveTo(960 + mx, 1018 + my, 1100 + mx, 1065 + my, W + 140, 1080 + my);
  ctx.lineTo(W + 140, H);
  ctx.closePath();
  ctx.fill();

  // STAGE GROUND HILL: Gentle sunlit meadow where the isometric diorama sits (0.85x parallax)
  const gx = cam.panX * 0.85;
  const gy = cam.panY * 0.72;
  const fgGrad = ctx.createLinearGradient(0, 1110 + gy, 0, H);
  fgGrad.addColorStop(0, palette.fgHill);
  fgGrad.addColorStop(0.52, palette.fgHillShade);
  fgGrad.addColorStop(1, "#13221C");
  ctx.fillStyle = fgGrad;
  ctx.beginPath();
  ctx.moveTo(-160, H);
  ctx.lineTo(-160, 1175 + gy);
  ctx.bezierCurveTo(
    190 + gx,
    1118 + gy,
    580 + gx,
    1122 + gy,
    920 + gx,
    1168 + gy,
  );
  ctx.lineTo(W + 160, 1190 + gy);
  ctx.lineTo(W + 160, H);
  ctx.closePath();
  ctx.fill();

  // Small pale stylized pebbles / meadow dots scattered across the slope (strictly inanimate!)
  ctx.fillStyle = palette.pebbleColor;
  const pebbles: Array<[number, number, number, number]> = [
    [135, 1260, 9, 4],
    [225, 1345, 7, 3.5],
    [175, 1410, 10, 4.5],
    [320, 1388, 6, 3],
    [680, 1365, 8, 3.8],
    [765, 1295, 7, 3.2],
    [825, 1395, 9, 4],
    [270, 1215, 6, 2.8],
    [715, 1225, 6.5, 3],
    [430, 1425, 8, 3.5],
    [590, 1435, 7, 3.2],
  ];
  for (const [px, py, rx, ry] of pebbles) {
    ctx.beginPath();
    ctx.ellipse(px + gx, py + gy, rx * cam.zoom, ry * cam.zoom, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft bottom dark vignette strictly in TikTok bottom UI danger zone (y >= 1500)
  const botVig = ctx.createLinearGradient(0, 1460, 0, H);
  botVig.addColorStop(0, "rgba(10, 16, 20, 0)");
  botVig.addColorStop(1, "rgba(8, 12, 18, 0.72)");
  ctx.fillStyle = botVig;
  ctx.fillRect(0, 1460, W, H - 1460);
  ctx.restore();
}

/**
 * 3. Draws a 3D flat-shaded isometric rectangular prism (block / wall / pillar / roof / step)
 *    with optional animated drop-in (`progress01`: 0 -> 1) and soft cast ground shadow.
 */
export function drawIsoBox(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    d: number;
    colors: IsoColorTriplet;
    progress01?: number;
    dropHeight?: number;
    castShadow?: boolean;
    glowAlpha?: number;
    cam: DioramaCamera;
  },
): void {
  const rawP = opts.progress01 === undefined ? 1 : clamp01(opts.progress01);
  if (rawP <= 0.001) return;

  const eased = easeOutBack(rawP, 1.15);
  const drop = (opts.dropHeight ?? 140) * (1 - Math.min(1, easeOutCubic(rawP)));
  const scaleFactor = Math.max(0.05, Math.min(1.04, eased));
  const cx = opts.x + opts.w * 0.5;
  const cz = opts.z + opts.d * 0.5;
  const w = opts.w * scaleFactor;
  const d = opts.d * scaleFactor;
  const h = opts.h * Math.min(1, rawP * 1.35);
  const x0 = cx - w * 0.5;
  const z0 = cz - d * 0.5;
  const y0 = opts.y + drop;
  const y1 = y0 + h;

  const { cam } = opts;

  // Ground cast shadow directly under block
  if (opts.castShadow !== false) {
    const s0 = isoProject(x0 - 4, 0, z0 + 6, cam);
    const s1 = isoProject(x0 + w + 8, 0, z0 + 6, cam);
    const s2 = isoProject(x0 + w + 8, 0, z0 + d + 10, cam);
    const s3 = isoProject(x0 - 4, 0, z0 + d + 10, cam);
    const shadowAlpha = 0.24 * Math.min(1, rawP * 1.4) * Math.max(0.25, 1 - drop / 260);
    drawPoly(ctx, [s0, s1, s2, s3], `rgba(18, 22, 28, ${shadowAlpha.toFixed(3)})`);
  }

  // 8 corners of the prism
  const b00 = isoProject(x0, y0, z0, cam);
  const b10 = isoProject(x0 + w, y0, z0, cam);
  const b11 = isoProject(x0 + w, y0, z0 + d, cam);
  const b01 = isoProject(x0, y0, z0 + d, cam);

  const t00 = isoProject(x0, y1, z0, cam);
  const t10 = isoProject(x0 + w, y1, z0, cam);
  const t11 = isoProject(x0 + w, y1, z0 + d, cam);
  const t01 = isoProject(x0, y1, z0 + d, cam);

  ctx.save();
  ctx.globalAlpha = Math.min(1, rawP * 2.2);
  if (opts.glowAlpha && opts.glowAlpha > 0) {
    ctx.shadowColor = opts.colors.top;
    ctx.shadowBlur = 24 * opts.glowAlpha;
  }

  const stroke = opts.colors.stroke ?? "rgba(255,255,255,0.12)";
  // Left visible face (z = z0 + d)
  drawPoly(ctx, [t01, t11, b11, b01], opts.colors.left, stroke, 0.9);
  // Right visible face (x = x0 + w)
  drawPoly(ctx, [t10, t11, b11, b10], opts.colors.right, stroke, 0.9);
  // Top face (y = y1)
  drawPoly(ctx, [t00, t10, t11, t01], opts.colors.top, stroke, 0.9);

  ctx.restore();
}

/**
 * 4. Glowing golden 3D wireframe blueprint (like `@tanzil_quran`'s glowing house outline in Jannah!).
 */
export function drawWireframeBox(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    d: number;
    color?: string;
    progress01?: number;
    pulseSec?: number;
    lineWidth?: number;
    cam: DioramaCamera;
  },
): void {
  const p = opts.progress01 === undefined ? 1 : clamp01(opts.progress01);
  if (p <= 0.001) return;
  const { x, y, z, w, h, d, cam } = opts;
  const color = opts.color ?? "#FFD66B";
  const pulse = opts.pulseSec !== undefined ? 0.78 + 0.22 * Math.sin(opts.pulseSec * 3.4) : 1;

  const corners = [
    isoProject(x, y, z, cam),
    isoProject(x + w, y, z, cam),
    isoProject(x + w, y, z + d, cam),
    isoProject(x, y, z + d, cam),
    isoProject(x, y + h, z, cam),
    isoProject(x + w, y + h, z, cam),
    isoProject(x + w, y + h, z + d, cam),
    isoProject(x, y + h, z + d, cam),
  ];

  const edges: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = (opts.lineWidth ?? 3.2) * cam.zoom;
  ctx.lineCap = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = 18 * pulse;
  ctx.globalAlpha = Math.min(1, p * 1.4) * pulse;

  const totalEdges = edges.length;
  const scaled = p * totalEdges;
  for (let i = 0; i < totalEdges; i++) {
    const edgeP = clamp01(scaled - i);
    if (edgeP <= 0) break;
    const a = corners[edges[i][0]];
    const b = corners[edges[i][1]];
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(a.sx + (b.sx - a.sx) * edgeP, a.sy + (b.sy - a.sy) * edgeP);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * 5. Stylized Low-Poly Faceted Geometric Tree (sunlit/mid/shadow triangle facets + tapered trunk + ground shadow).
 */
export function drawLowPolyTree(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    z: number;
    scale?: number;
    palette: DioramaPalette;
    tSec?: number;
    seed?: number;
    cam: DioramaCamera;
  },
): void {
  const s = (opts.scale ?? 1.0) * opts.cam.zoom;
  const base = isoProject(opts.x, 0, opts.z, opts.cam);
  const sway = Math.sin((opts.tSec ?? 0) * 1.6 + (opts.seed ?? 0) * 2.3) * 3.5 * s;

  ctx.save();
  // Ground shadow
  ctx.fillStyle = "rgba(22, 34, 28, 0.28)";
  ctx.beginPath();
  ctx.ellipse(base.sx + 10 * s, base.sy + 6 * s, 44 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tapered 2-tone trunk
  const trH = 66 * s;
  const trW = 10 * s;
  drawPoly(
    ctx,
    [
      { sx: base.sx - trW, sy: base.sy + 2 * s },
      { sx: base.sx, sy: base.sy + 4 * s },
      { sx: base.sx + sway * 0.35, sy: base.sy - trH },
      { sx: base.sx - trW * 0.55 + sway * 0.35, sy: base.sy - trH },
    ],
    opts.palette.trunkLight,
  );
  drawPoly(
    ctx,
    [
      { sx: base.sx, sy: base.sy + 4 * s },
      { sx: base.sx + trW, sy: base.sy + 2 * s },
      { sx: base.sx + trW * 0.55 + sway * 0.35, sy: base.sy - trH },
      { sx: base.sx + sway * 0.35, sy: base.sy - trH },
    ],
    opts.palette.trunkDark,
  );

  // Faceted low-poly crown (7 crisp geometric triangles = unmistakable Monument Valley / @tanzil_quran low-poly look!)
  const cx = base.sx + sway;
  const cy = base.sy - trH - 42 * s;
  const topPt = { sx: cx, sy: cy - 58 * s };
  const midL = { sx: cx - 54 * s, sy: cy - 8 * s };
  const midC = { sx: cx - 6 * s, sy: cy - 12 * s };
  const midR = { sx: cx + 52 * s, sy: cy - 4 * s };
  const botL = { sx: cx - 40 * s, sy: cy + 38 * s };
  const botC = { sx: cx + 2 * s, sy: cy + 44 * s };
  const botR = { sx: cx + 42 * s, sy: cy + 34 * s };

  drawPoly(ctx, [topPt, midL, midC], opts.palette.treeSun, "rgba(255,255,255,0.08)", 0.8);
  drawPoly(ctx, [topPt, midC, midR], opts.palette.treeMid, "rgba(255,255,255,0.06)", 0.8);
  drawPoly(ctx, [midL, botL, midC], opts.palette.treeMid, "rgba(255,255,255,0.06)", 0.8);
  drawPoly(ctx, [midC, botL, botC], opts.palette.treeDark, "rgba(0,0,0,0.06)", 0.8);
  drawPoly(ctx, [midC, botC, midR], opts.palette.treeDark, "rgba(0,0,0,0.08)", 0.8);
  drawPoly(ctx, [midR, botC, botR], opts.palette.treeDark, "rgba(0,0,0,0.1)", 0.8);
  ctx.restore();
}

/**
 * 6. Flat bevelled stone foundation pad + oval stepping stones (just like `@tanzil_quran` Jannah pad!).
 */
export function drawStoneFoundationPad(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx?: number;
    cz?: number;
    w?: number;
    d?: number;
    h?: number;
    palette: DioramaPalette;
    steppingStones?: boolean;
    cam: DioramaCamera;
  },
): void {
  const cx = opts.cx ?? 0;
  const cz = opts.cz ?? 0;
  const w = opts.w ?? 250;
  const d = opts.d ?? 250;
  const h = opts.h ?? 22;

  drawIsoBox(ctx, {
    x: cx - w * 0.5,
    y: 0,
    z: cz - d * 0.5,
    w,
    h,
    d,
    colors: {
      top: opts.palette.stoneTop,
      left: opts.palette.stoneLeft,
      right: opts.palette.stoneRight,
      stroke: "rgba(60, 50, 40, 0.16)",
    },
    castShadow: true,
    cam: opts.cam,
  });

  if (opts.steppingStones !== false) {
    const stones = [
      { x: cx + 8, z: cz + d * 0.5 + 48, rx: 32, ry: 14 },
      { x: cx + 22, z: cz + d * 0.5 + 104, rx: 26, ry: 11 },
    ];
    for (const st of stones) {
      const pt = isoProject(st.x, 0, st.z, opts.cam);
      ctx.save();
      ctx.fillStyle = "rgba(20, 26, 22, 0.25)";
      ctx.beginPath();
      ctx.ellipse(pt.sx + 3, pt.sy + 6, st.rx * opts.cam.zoom, st.ry * opts.cam.zoom, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = opts.palette.stoneLeft;
      ctx.beginPath();
      ctx.ellipse(pt.sx, pt.sy + 3, st.rx * opts.cam.zoom, st.ry * opts.cam.zoom, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = opts.palette.stoneTop;
      ctx.beginPath();
      ctx.ellipse(pt.sx, pt.sy, st.rx * opts.cam.zoom, st.ry * opts.cam.zoom, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/**
 * 7. Faceted Low-Poly Golden Dome (can sit atop any isometric pavilion, house, or masjid!).
 */
export function drawIsoDome(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    y: number;
    cz: number;
    radius: number;
    height: number;
    colors: IsoColorTriplet;
    progress01?: number;
    cam: DioramaCamera;
  },
): void {
  const p = opts.progress01 === undefined ? 1 : clamp01(opts.progress01);
  if (p <= 0.001) return;
  const eased = easeOutBack(p, 1.25);
  const r = opts.radius * Math.min(1.03, eased);
  const h = opts.height * Math.min(1.03, eased);
  const drop = 110 * (1 - easeOutCubic(p));
  const y0 = opts.y + drop;

  const rings = [
    { y: y0, rad: r },
    { y: y0 + h * 0.48, rad: r * 0.84 },
    { y: y0 + h * 0.84, rad: r * 0.42 },
  ];
  const apex = isoProject(opts.cx, y0 + h, opts.cz, opts.cam);
  const segs = 8;

  ctx.save();
  ctx.globalAlpha = Math.min(1, p * 2);
  const facets: Array<{ depth: number; pts: Array<{ sx: number; sy: number }>; fill: string; stroke: string }> = [];
  for (let ri = 0; ri < rings.length; ri++) {
    const cur = rings[ri];
    const next = rings[ri + 1];
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      const midA = (a0 + a1) * 0.5;
      const shade = Math.cos(midA - 0.8);
      const fill = shade > 0.3 ? opts.colors.top : shade > -0.35 ? opts.colors.left : opts.colors.right;
      const p0 = isoProject(opts.cx + Math.cos(a0) * cur.rad, cur.y, opts.cz + Math.sin(a0) * cur.rad, opts.cam);
      const p1 = isoProject(opts.cx + Math.cos(a1) * cur.rad, cur.y, opts.cz + Math.sin(a1) * cur.rad, opts.cam);
      if (next) {
        const p2 = isoProject(opts.cx + Math.cos(a1) * next.rad, next.y, opts.cz + Math.sin(a1) * next.rad, opts.cam);
        const p3 = isoProject(opts.cx + Math.cos(a0) * next.rad, next.y, opts.cz + Math.sin(a0) * next.rad, opts.cam);
        const depth = (p0.depth + p1.depth + p2.depth + p3.depth) * 0.25;
        facets.push({ depth, pts: [p0, p1, p2, p3], fill, stroke: "rgba(255,255,255,0.14)" });
      } else {
        const depth = (p0.depth + p1.depth + apex.depth) / 3;
        facets.push({ depth, pts: [p0, p1, apex], fill, stroke: "rgba(255,255,255,0.16)" });
      }
    }
  }
  facets.sort((a, b) => a.depth - b.depth);
  for (const f of facets) {
    drawPoly(ctx, f.pts, f.fill, f.stroke, 0.8);
  }
  // Golden finial spire on apex
  const spireTop = isoProject(opts.cx, y0 + h + 28, opts.cz, opts.cam);
  ctx.strokeStyle = opts.colors.top;
  ctx.lineWidth = 3.2 * opts.cam.zoom;
  ctx.beginPath();
  ctx.moveTo(apex.sx, apex.sy);
  ctx.lineTo(spireTop.sx, spireTop.sy);
  ctx.stroke();
  ctx.fillStyle = opts.colors.top;
  ctx.beginPath();
  ctx.arc(spireTop.sx, spireTop.sy, 5.5 * opts.cam.zoom, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 8. Flagship multi-stage 2.5D Assembling Golden Pavilion / House in Jannah
 *    (`buildProgress01`: 0.0..0.15 = glowing golden wireframe -> 0.16..0.85 = golden faceted blocks/walls/pillars assemble -> 1.0 = radiant dome + courtyard glow!)
 */
export function drawAssemblingGoldenHouse(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx?: number;
    cz?: number;
    baseY?: number;
    buildProgress01: number;
    palette: DioramaPalette;
    tSec: number;
    cam: DioramaCamera;
  },
): void {
  const cx = opts.cx ?? 0;
  const cz = opts.cz ?? 0;
  const baseY = opts.baseY ?? 22;
  const p = clamp01(opts.buildProgress01);
  const goldColors: IsoColorTriplet = {
    top: opts.palette.goldTop,
    left: opts.palette.goldLeft,
    right: opts.palette.goldRight,
    stroke: "rgba(255, 248, 215, 0.34)",
  };
  const creamColors: IsoColorTriplet = {
    top: "#FFF5DF",
    left: "#F2D5A5",
    right: "#CBA46C",
    stroke: "rgba(120, 82, 42, 0.16)",
  };

  // Phase 0: Full glowing golden wireframe blueprint completes rapidly by p=0.14!
  const wireFade = p < 0.72 ? 1 : Math.max(0.18, 1 - (p - 0.72) / 0.28);
  drawWireframeBox(ctx, {
    x: cx - 88,
    y: baseY,
    z: cz - 88,
    w: 176,
    h: 122,
    d: 176,
    color: opts.palette.goldWire,
    progress01: clamp01(0.35 + p * 6.5) * wireFade,
    pulseSec: opts.tSec,
    cam: opts.cam,
  });

  // Phase 1..4: Back-to-front solid isometric blocks assembling piece-by-piece!
  const blocks: Array<{
    x: number;
    y: number;
    z: number;
    w: number;
    h: number;
    d: number;
    startP: number;
    colors: IsoColorTriplet;
  }> = [
    // Back-left & back-right corner pillars
    { x: cx - 86, y: baseY, z: cz - 86, w: 34, h: 112, d: 34, startP: 0.16, colors: goldColors },
    { x: cx + 52, y: baseY, z: cz - 86, w: 34, h: 112, d: 34, startP: 0.24, colors: goldColors },
    // Back wall
    { x: cx - 52, y: baseY, z: cz - 84, w: 104, h: 106, d: 24, startP: 0.30, colors: creamColors },
    // Left wall
    { x: cx - 84, y: baseY, z: cz - 52, w: 24, h: 106, d: 104, startP: 0.38, colors: creamColors },
    // Right wall
    { x: cx + 60, y: baseY, z: cz - 52, w: 24, h: 106, d: 104, startP: 0.46, colors: creamColors },
    // Front-left & front-right entrance pillars (leaving glowing doorway in center!)
    { x: cx - 86, y: baseY, z: cz + 52, w: 46, h: 112, d: 34, startP: 0.54, colors: goldColors },
    { x: cx + 40, y: baseY, z: cz + 52, w: 46, h: 112, d: 34, startP: 0.60, colors: goldColors },
    // Entrance lintel beam above doorway
    { x: cx - 40, y: baseY + 76, z: cz + 54, w: 80, h: 36, d: 30, startP: 0.66, colors: goldColors },
    // Upper cornice roof slab
    { x: cx - 96, y: baseY + 112, z: cz - 96, w: 192, h: 20, d: 192, startP: 0.72, colors: goldColors },
  ];

  for (const b of blocks) {
    const bp = clamp01((p - b.startP) / 0.14);
    if (bp > 0) {
      drawIsoBox(ctx, {
        x: b.x,
        y: b.y,
        z: b.z,
        w: b.w,
        h: b.h,
        d: b.d,
        colors: b.colors,
        progress01: bp,
        dropHeight: 155,
        castShadow: b.y === baseY,
        glowAlpha: bp < 0.9 ? 0.55 : 0.18,
        cam: opts.cam,
      });
    }
  }

  // Warm sanctuary golden glow inside doorway once walls are up
  if (p > 0.58) {
    const doorAlpha = clamp01((p - 0.58) / 0.25) * (0.72 + 0.18 * Math.sin(opts.tSec * 2.8));
    const doorPt = isoProject(cx, baseY + 38, cz + 68, opts.cam);
    const dg = ctx.createRadialGradient(doorPt.sx, doorPt.sy, 4, doorPt.sx, doorPt.sy, 76 * opts.cam.zoom);
    dg.addColorStop(0, `rgba(255, 240, 178, ${(0.85 * doorAlpha).toFixed(3)})`);
    dg.addColorStop(1, "rgba(255, 200, 90, 0)");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(doorPt.sx, doorPt.sy, 76 * opts.cam.zoom, 0, Math.PI * 2);
    ctx.fill();
  }

  // Phase 5: Faceted golden dome crowning the pavilion
  const domeP = clamp01((p - 0.80) / 0.18);
  if (domeP > 0) {
    drawIsoDome(ctx, {
      cx,
      y: baseY + 132,
      cz,
      radius: 66,
      height: 76,
      colors: goldColors,
      progress01: domeP,
      cam: opts.cam,
    });
  }
}

/**
 * 9. 3D Isometric Open Mushaf on Carved Walnut Rehal with radiant light rings (for Quran/Dhikr scenes).
 */
export function drawIsoMushafOnRehal(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx?: number;
    cz?: number;
    baseY?: number;
    progress01?: number;
    tSec: number;
    cam: DioramaCamera;
  },
): void {
  const cx = opts.cx ?? 0;
  const cz = opts.cz ?? 0;
  const baseY = opts.baseY ?? 22;
  const p = opts.progress01 === undefined ? 1 : clamp01(opts.progress01);
  if (p <= 0.001) return;

  const walnut: IsoColorTriplet = { top: "#8D5B3A", left: "#694026", right: "#4B2B17" };
  const parchment: IsoColorTriplet = { top: "#FFF8E7", left: "#EBDAB7", right: "#D1BA8E" };
  const goldTrim: IsoColorTriplet = { top: "#FFE38A", left: "#E8B03C", right: "#B87E1E" };

  // Rehal pedestal base
  drawIsoBox(ctx, {
    x: cx - 56,
    y: baseY,
    z: cz - 38,
    w: 112,
    h: 46,
    d: 76,
    colors: walnut,
    progress01: clamp01(p * 1.8),
    dropHeight: 80,
    cam: opts.cam,
  });
  // Gold cover frame
  drawIsoBox(ctx, {
    x: cx - 64,
    y: baseY + 46,
    z: cz - 46,
    w: 128,
    h: 12,
    d: 92,
    colors: goldTrim,
    progress01: clamp01((p - 0.18) * 1.8),
    dropHeight: 70,
    castShadow: false,
    cam: opts.cam,
  });
  // Open parchment pages (left & right leaves)
  drawIsoBox(ctx, {
    x: cx - 58,
    y: baseY + 58,
    z: cz - 40,
    w: 54,
    h: 16,
    d: 80,
    colors: parchment,
    progress01: clamp01((p - 0.32) * 1.9),
    dropHeight: 50,
    castShadow: false,
    glowAlpha: 0.35,
    cam: opts.cam,
  });
  drawIsoBox(ctx, {
    x: cx + 4,
    y: baseY + 58,
    z: cz - 40,
    w: 54,
    h: 16,
    d: 80,
    colors: parchment,
    progress01: clamp01((p - 0.38) * 1.9),
    dropHeight: 50,
    castShadow: false,
    glowAlpha: 0.35,
    cam: opts.cam,
  });

  // Soft rising light halo above open Mushaf
  const topPt = isoProject(cx, baseY + 88, cz, opts.cam);
  const pulse = 0.72 + 0.28 * Math.sin(opts.tSec * 2.5);
  const rg = ctx.createRadialGradient(topPt.sx, topPt.sy, 8, topPt.sx, topPt.sy, 140 * opts.cam.zoom);
  rg.addColorStop(0, `rgba(255, 232, 152, ${(0.58 * p * pulse).toFixed(3)})`);
  rg.addColorStop(1, "rgba(255, 214, 108, 0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(topPt.sx, topPt.sy, 140 * opts.cam.zoom, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 10. Warm glowing golden firefly / light-orb particles drifting upward across depth planes.
 */
export function drawGoldenFireflies(
  ctx: CanvasRenderingContext2D,
  opts: {
    tSec: number;
    count?: number;
    color?: string;
    cam: DioramaCamera;
  },
): void {
  const count = opts.count ?? 22;
  const color = opts.color ?? "#FFD466";
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = i * 47.31 + 11.7;
    const speed = 18 + (i % 5) * 9;
    const depthMul = i % 3 === 0 ? 1.45 : i % 3 === 1 ? 0.9 : 0.45;
    const baseX = 95 + (Math.sin(seed) * 0.5 + 0.5) * 780;
    const driftX = Math.sin(opts.tSec * (0.9 + (i % 4) * 0.25) + seed) * 28;
    const x = baseX + driftX + opts.cam.panX * depthMul;
    const spanY = 820;
    const rawY = 1440 - ((opts.tSec * speed + i * 73) % spanY);
    const y = rawY + opts.cam.panY * (depthMul * 0.5);
    const alpha =
      Math.sin(((1440 - rawY) / spanY) * Math.PI) *
      (0.45 + 0.45 * Math.sin(opts.tSec * 3.1 + seed));
    if (alpha <= 0.02) continue;

    const r = (2.8 + (i % 4) * 1.6) * (depthMul > 1.2 ? 1.35 : 1);
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r * 4.2);
    g.addColorStop(0, `rgba(255, 248, 210, ${Math.min(1, alpha * 1.2).toFixed(3)})`);
    g.addColorStop(0.35, color.startsWith("#") ? `rgba(255, 208, 96, ${(alpha * 0.65).toFixed(3)})` : color);
    g.addColorStop(1, "rgba(255, 190, 70, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Convenience helper: Renders a full `@tanzil_quran` stylized 2.5D Low-Poly Diorama frame in 1 call!
 * Supports:
 *   - `"jannah_house"` : Stone foundation pad + stepping stones + glowing wireframe -> assembling golden house in Jannah
 *   - `"mushaf_sanctuary"` : Stone courtyard + open Mushaf on carved walnut rehal + 4 golden courtyard pillars
 *   - `"pillars_steps"` : Ascending stepped golden isometric pillars / path of deeds lighting up one by one
 *   - `"olive_grove"` : Sunlit terraced stone garden + low-poly trees growing & glowing lanterns
 *   - `"scholar_library"` : Isometric scholar's sanctuary with terraced wooden bookshelves, colorful 3D book volumes & golden archway
 */
export function renderCompleteDioramaScene(
  ctx: CanvasRenderingContext2D,
  opts: {
    preset: "jannah_house" | "mushaf_sanctuary" | "pillars_steps" | "olive_grove" | "scholar_library";
    paletteId?: DioramaPaletteId;
    progress01: number;
    tSec: number;
    cam?: Partial<DioramaCamera>;
  },
): void {
  const palette = resolvePalette(opts.paletteId);
  const p = clamp01(opts.progress01);
  const cam = createCamera({
    panX: opts.cam?.panX ?? Math.sin(p * Math.PI - Math.PI / 2) * 26,
    panY: opts.cam?.panY ?? (0.5 - p) * 14,
    zoom: opts.cam?.zoom ?? 1.14 + p * 0.1,
    yaw: opts.cam?.yaw ?? (p - 0.5) * 0.16,
    pitch: opts.cam?.pitch ?? 0.48,
    originX: opts.cam?.originX ?? 480,
    originY: opts.cam?.originY ?? 1250,
  });

  // 1. Sky & parallax hills
  drawSkyBackdrop(ctx, palette, opts.tSec, cam);
  drawParallaxLandscape(ctx, palette, cam);

  // 2. Back low-poly trees framing the hillside cleanly behind the central pad
  drawLowPolyTree(ctx, { x: -275, z: -155, scale: 1.0, palette, tSec: opts.tSec, seed: 1, cam });
  drawLowPolyTree(ctx, { x: -185, z: -225, scale: 0.78, palette, tSec: opts.tSec, seed: 2, cam });
  drawLowPolyTree(ctx, { x: 225, z: -185, scale: 0.9, palette, tSec: opts.tSec, seed: 3, cam });

  // 3. Central stone foundation pad + stepping stones
  drawStoneFoundationPad(ctx, { palette, steppingStones: true, cam });

  // 4. Central assembling 2.5D structure
  if (opts.preset === "jannah_house") {
    drawAssemblingGoldenHouse(ctx, {
      buildProgress01: p,
      palette,
      tSec: opts.tSec,
      cam,
    });
  } else if (opts.preset === "mushaf_sanctuary") {
    const goldCols: IsoColorTriplet = {
      top: palette.goldTop,
      left: palette.goldLeft,
      right: palette.goldRight,
    };
    const pillars: Array<[number, number, number]> = [
      [-92, -92, 0.08],
      [64, -92, 0.16],
      [-92, 64, 0.24],
      [64, 64, 0.32],
    ];
    for (const [px, pz, sp] of pillars) {
      drawIsoBox(ctx, {
        x: px,
        y: 22,
        z: pz,
        w: 28,
        h: 120,
        d: 28,
        colors: goldCols,
        progress01: clamp01((p - sp) / 0.22),
        cam,
      });
    }
    drawIsoMushafOnRehal(ctx, { progress01: clamp01((p - 0.12) / 0.38), tSec: opts.tSec, cam });
  } else if (opts.preset === "pillars_steps") {
    const goldCols: IsoColorTriplet = {
      top: palette.goldTop,
      left: palette.goldLeft,
      right: palette.goldRight,
    };
    const count = 6;
    for (let i = 0; i < count; i++) {
      const sp = i * 0.12;
      const bp = clamp01((p - sp) / 0.2);
      const h = 34 + i * 26;
      const bx = -105 + i * 36;
      const bz = 45 - i * 26;
      drawWireframeBox(ctx, {
        x: bx,
        y: 22,
        z: bz,
        w: 32,
        h,
        d: 32,
        color: palette.goldWire,
        progress01: clamp01(0.4 + p * 3.5),
        pulseSec: opts.tSec,
        lineWidth: 2,
        cam,
      });
      drawIsoBox(ctx, {
        x: bx,
        y: 22,
        z: bz,
        w: 32,
        h,
        d: 32,
        colors: goldCols,
        progress01: bp,
        glowAlpha: bp > 0.2 ? 0.32 : 0,
        cam,
      });
    }
  } else if (opts.preset === "scholar_library") {
    const wood: IsoColorTriplet = { top: "#9A6741", left: "#764B2C", right: "#52321C" };
    const bookColors: IsoColorTriplet[] = [
      { top: "#3A8D7B", left: "#28695B", right: "#1A4A40" },
      { top: "#D96B43", left: "#B04E2C", right: "#82351A" },
      { top: "#F2C14E", left: "#CF9C2D", right: "#9E7218" },
      { top: "#4D6FA9", left: "#375284", right: "#24395F" },
    ];
    // Back wooden bookshelf frame
    drawIsoBox(ctx, {
      x: -88,
      y: 22,
      z: -86,
      w: 176,
      h: 132,
      d: 34,
      colors: wood,
      progress01: clamp01(p * 2.5),
      cam,
    });
    // Stacking 3D book volumes sliding onto the shelves
    for (let i = 0; i < 8; i++) {
      const col = bookColors[i % bookColors.length];
      const bx = -76 + i * 19;
      drawIsoBox(ctx, {
        x: bx,
        y: 86,
        z: -74,
        w: 15,
        h: 48 + (i % 3) * 6,
        d: 26,
        colors: col,
        progress01: clamp01((p - 0.14 - i * 0.05) / 0.18),
        dropHeight: 80,
        castShadow: false,
        cam,
      });
    }
    drawIsoMushafOnRehal(ctx, { cx: 0, cz: 36, baseY: 22, progress01: clamp01((p - 0.25) / 0.35), tSec: opts.tSec, cam });
  } else {
    // olive_grove: growing terraced garden & low-poly golden-lit olive tree
    drawIsoBox(ctx, {
      x: -78,
      y: 22,
      z: -78,
      w: 156,
      h: 24,
      d: 156,
      colors: { top: palette.goldTop, left: palette.goldLeft, right: palette.goldRight },
      progress01: clamp01(p * 2.4),
      cam,
    });
    drawLowPolyTree(ctx, {
      x: 0,
      z: 0,
      scale: 0.45 + easeOutBack(clamp01((p - 0.15) / 0.65)) * 0.9,
      palette,
      tSec: opts.tSec,
      seed: 7,
      cam,
    });
  }

  // 5. Flanking foreground low-poly trees pushed cleanly outside the central pad (zero doorway occlusion!)
  drawLowPolyTree(ctx, { x: 315, z: 118, scale: 1.05, palette, tSec: opts.tSec, seed: 5, cam });
  drawLowPolyTree(ctx, { x: -320, z: 85, scale: 0.88, palette, tSec: opts.tSec, seed: 6, cam });

  // 6. Floating golden firefly / light-orb particles across foreground & midground
  drawGoldenFireflies(ctx, { tSec: opts.tSec, count: 26, color: palette.accentGlow, cam });
}
