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

/**
 * Projects a 3D world ground anchor `(wx, wy, wz)` into Sabr 2D IK actor screen coordinates
 * `{ x, floorY, scale, depth }` so the character stands solidly ON the 2.5D terrain/terrace
 * and scales in true architectural proportion to trees, arches, and buildings (never a 400px giant!).
 *
 * Sabr 2D IK reference height is ~340px at `scale = 1.0`.
 * With default `humanHeightUnits = 128` and `cam.zoom = 1.35`, `scale ≈ 0.51` (~173px tall),
 * while arches (`h: 210..270`) and trees (`scale: 1.5..1.85`) stand ~290..370px tall (1.7×–2.1× hero height).
 */
export function projectActor(
  wx: number,
  wy: number,
  wz: number,
  cam: DioramaCamera,
  opts?: {
    humanHeightUnits?: number;
    minScale?: number;
    maxScale?: number;
    minFloorY?: number;
    maxFloorY?: number;
  },
): { x: number; floorY: number; scale: number; depth: number } {
  const proj = isoProject(wx, wy, wz, cam);
  const humanHeightUnits = Number.isFinite(opts?.humanHeightUnits) ? (opts!.humanHeightUnits as number) : 128;
  const minScale = Number.isFinite(opts?.minScale) ? (opts!.minScale as number) : 0.36;
  const maxScale = Number.isFinite(opts?.maxScale) ? (opts!.maxScale as number) : 0.68;
  const minFloorY = Number.isFinite(opts?.minFloorY) ? (opts!.minFloorY as number) : 760;
  const maxFloorY = Number.isFinite(opts?.maxFloorY) ? (opts!.maxFloorY as number) : 1385;
  const rawScale = (humanHeightUnits / 340) * Math.max(0.5, cam.zoom);
  const scale = Math.max(minScale, Math.min(maxScale, rawScale));
  const floorY = Math.max(minFloorY, Math.min(maxFloorY, proj.sy));
  return {
    x: proj.sx,
    floorY,
    scale,
    depth: proj.depth,
  };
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

// ============================================================================
// LIVE AI-CODED 2.5D LOW-POLY 3D SCENE GRAPH & COMPOSABLE PRIMITIVE SDK
// Allows Gemini to LIVE-CODE any bespoke 2.5D world on the fly (boats, scales,
// bridges, wells, mountains, fortresses, mosques, rivers, libraries, trees, etc.)
// with automatic 3-face shading & back-to-front painter depth sorting at 60fps!
// ============================================================================

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = (hex || "#E8B94C").replace("#", "").trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 200,
      parseInt(clean[1] + clean[1], 16) || 160,
      parseInt(clean[2] + clean[2], 16) || 80,
    ];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return [232, 185, 76];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

/**
 * Automatically derives a 3-face sunlit low-poly color triplet from ONE hex color:
 * - `top`: sunlit warm highlight (+24%)
 * - `left`: base midtone
 * - `right`: cool shaded face (-26%)
 */
export function shadeColor(color: string | IsoColorTriplet): IsoColorTriplet {
  if (typeof color !== "string") return color;
  const [r, g, b] = parseHexColor(color);
  return {
    top: rgbToHex(r + (255 - r) * 0.28, g + (255 - g) * 0.26, b + (255 - b) * 0.18),
    left: rgbToHex(r, g, b),
    right: rgbToHex(r * 0.72, g * 0.71, b * 0.76),
    stroke: "rgba(255, 255, 255, 0.12)",
  };
}

export type TerrainStyle =
  | "hills"
  | "desert_dunes"
  | "mountain_peaks"
  | "ocean_horizon"
  | "courtyard_marble"
  | "canyon_valley"
  | "night_ridge";

/**
 * Draws ANY bespoke atmospheric sky with optional crescent moon, stars, low-poly drifting clouds, and horizon sun glow.
 */
export function drawCustomSky(
  ctx: CanvasRenderingContext2D,
  opts: {
    top?: string;
    mid?: string;
    horizon?: string;
    sunColor?: string;
    sunY?: number;
    stars?: boolean;
    crescentMoon?: boolean;
    clouds?: boolean;
    tSec: number;
    cam: DioramaCamera;
  },
): void {
  const W = 1080;
  const H = 1920;
  const top = opts.top ?? "#2E294E";
  const mid = opts.mid ?? "#7A4B6C";
  const horizon = opts.horizon ?? "#F4A261";
  const grad = ctx.createLinearGradient(0, 0, 0, H * 0.7);
  grad.addColorStop(0, top);
  grad.addColorStop(0.5, mid);
  grad.addColorStop(1, horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Horizon sun / dawn glow
  const sunX = 485 + opts.cam.panX * 0.14;
  const sunY = (opts.sunY ?? 990) + opts.cam.panY * 0.12;
  const halo = ctx.createRadialGradient(sunX, sunY, 24, sunX, sunY, 540);
  halo.addColorStop(0, opts.sunColor ?? "rgba(255, 218, 145, 0.50)");
  halo.addColorStop(0.5, "rgba(255, 200, 128, 0.14)");
  halo.addColorStop(1, "rgba(255, 200, 128, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 260, W, 1220);

  if (opts.stars !== false) {
    ctx.save();
    for (let i = 0; i < 32; i++) {
      const seed = i * 91.7 + 7.3;
      const x = ((Math.sin(seed) * 0.5 + 0.5) * 1020 + 30 + opts.cam.panX * 0.06) % 1080;
      const y = 75 + (Math.cos(seed * 1.6) * 0.5 + 0.5) * 580;
      const tw = 0.22 + 0.52 * (0.5 + 0.5 * Math.sin(opts.tSec * 2.3 + i * 1.3));
      ctx.fillStyle = `rgba(255, 248, 228, ${tw.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.2 + (i % 3) * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Optional stylized geometric crescent moon (placed safely in sky band y=680..760, x=730)
  if (opts.crescentMoon) {
    const mx = 740 + opts.cam.panX * 0.1;
    const my = 720 + opts.cam.panY * 0.1;
    ctx.save();
    const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 110);
    mg.addColorStop(0, "rgba(255, 244, 200, 0.36)");
    mg.addColorStop(1, "rgba(255, 244, 200, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFF4D2";
    ctx.beginPath();
    ctx.arc(mx, my, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.arc(mx - 14, my - 8, 33, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Optional faceted low-poly drifting clouds
  if (opts.clouds) {
    ctx.save();
    const cloudList = [
      { bx: 180, y: 745, s: 1.0, spd: 12 },
      { bx: 680, y: 695, s: 0.85, spd: 8 },
      { bx: 420, y: 815, s: 0.72, spd: 15 },
    ];
    for (const cl of cloudList) {
      const cx = ((cl.bx + opts.tSec * cl.spd + opts.cam.panX * 0.18 + 1300) % 1300) - 110;
      const s = cl.s;
      drawPoly(
        ctx,
        [
          { sx: cx - 72 * s, sy: cl.y + 12 * s },
          { sx: cx - 34 * s, sy: cl.y - 22 * s },
          { sx: cx + 18 * s, sy: cl.y - 28 * s },
          { sx: cx + 76 * s, sy: cl.y + 12 * s },
        ],
        "rgba(255, 242, 224, 0.24)",
      );
      drawPoly(
        ctx,
        [
          { sx: cx - 34 * s, sy: cl.y - 22 * s },
          { sx: cx + 18 * s, sy: cl.y - 28 * s },
          { sx: cx + 48 * s, sy: cl.y + 12 * s },
          { sx: cx - 12 * s, sy: cl.y + 12 * s },
        ],
        "rgba(255, 250, 240, 0.16)",
      );
    }
    ctx.restore();
  }
}

/**
 * Draws 7 distinct multi-plane 2.5D parallax terrains so every video & beat has a completely different world!
 */
export function drawCustomTerrain(
  ctx: CanvasRenderingContext2D,
  opts: {
    style: TerrainStyle;
    palette?: DioramaPalette | DioramaPaletteId;
    tSec: number;
    cam: DioramaCamera;
  },
): void {
  const palette = typeof opts.palette === "string" || !opts.palette ? resolvePalette(opts.palette as any) : opts.palette;
  const W = 1080;
  const H = 1920;
  const { cam, tSec } = opts;

  if (opts.style === "hills") {
    drawParallaxLandscape(ctx, palette, cam);
    return;
  }

  ctx.save();
  const fx = cam.panX * 0.2;
  const fy = cam.panY * 0.16;
  const mx = cam.panX * 0.5;
  const my = cam.panY * 0.4;
  const gx = cam.panX * 0.85;
  const gy = cam.panY * 0.72;

  if (opts.style === "desert_dunes") {
    const layers = [
      { y: 970, c1: "#E3B282", c2: "#C28B5B", dx: fx, dy: fy, amp: 55 },
      { y: 1065, c1: "#D69A64", c2: "#AE7242", dx: mx, dy: my, amp: 70 },
      { y: 1170, c1: "#C4844E", c2: "#6B3F22", dx: gx, dy: gy, amp: 48 },
    ];
    for (let li = 0; li < layers.length; li++) {
      const l = layers[li];
      const g = ctx.createLinearGradient(0, l.y - 60, 0, H);
      g.addColorStop(0, l.c1);
      g.addColorStop(1, l.c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-160, H);
      ctx.lineTo(-160, l.y + l.dy);
      ctx.bezierCurveTo(
        220 + l.dx,
        l.y - l.amp + l.dy,
        540 + l.dx,
        l.y + l.amp * 0.6 + l.dy,
        860 + l.dx,
        l.y - l.amp * 0.5 + l.dy,
      );
      ctx.lineTo(W + 160, l.y + 20 + l.dy);
      ctx.lineTo(W + 160, H);
      ctx.closePath();
      ctx.fill();
    }
  } else if (opts.style === "mountain_peaks") {
    // Low-poly faceted sunlit & shaded mountain peaks across the horizon!
    const peaks: Array<[number, number, number, number]> = [
      [140, 1080, 290, 220],
      [430, 1060, 340, 270],
      [760, 1070, 320, 250],
      [990, 1090, 260, 190],
    ];
    for (const [px, py, pw, ph] of peaks) {
      const x = px + fx;
      const y = py + fy;
      drawPoly(
        ctx,
        [
          { sx: x, sy: y - ph },
          { sx: x - pw * 0.55, sy: y + 40 },
          { sx: x + pw * 0.08, sy: y + 40 },
        ],
        palette.farDune,
      );
      drawPoly(
        ctx,
        [
          { sx: x, sy: y - ph },
          { sx: x + pw * 0.08, sy: y + 40 },
          { sx: x + pw * 0.55, sy: y + 40 },
        ],
        palette.farDuneShade,
      );
      // Warm sunlit ridge cap
      drawPoly(
        ctx,
        [
          { sx: x, sy: y - ph },
          { sx: x - pw * 0.17, sy: y - ph * 0.65 },
          { sx: x + pw * 0.03, sy: y - ph * 0.62 },
        ],
        "rgba(255, 240, 212, 0.45)",
      );
    }
    // Foreground meadow plateau
    const fg = ctx.createLinearGradient(0, 1100 + gy, 0, H);
    fg.addColorStop(0, palette.fgHill);
    fg.addColorStop(0.55, palette.fgHillShade);
    fg.addColorStop(1, "#101B1B");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-160, H);
    ctx.lineTo(-160, 1140 + gy);
    ctx.quadraticCurveTo(480 + gx, 1095 + gy, W + 160, 1150 + gy);
    ctx.lineTo(W + 160, H);
    ctx.closePath();
    ctx.fill();
  } else if (opts.style === "ocean_horizon") {
    // Deep shimmering low-poly faceted sea with animated moving wave facets!
    const seaTop = 1010 + fy;
    const seaGrad = ctx.createLinearGradient(0, seaTop, 0, H);
    seaGrad.addColorStop(0, "#1E5B78");
    seaGrad.addColorStop(0.45, "#123C59");
    seaGrad.addColorStop(1, "#081929");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaTop, W, H - seaTop);

    // Sun reflection ribbon on the water
    const refGrad = ctx.createRadialGradient(485 + fx, seaTop + 30, 15, 485 + fx, seaTop + 180, 320);
    refGrad.addColorStop(0, "rgba(255, 216, 138, 0.45)");
    refGrad.addColorStop(1, "rgba(255, 216, 138, 0)");
    ctx.fillStyle = refGrad;
    ctx.fillRect(100, seaTop, 800, 420);

    // Animated low-poly wave triangles across 5 depth rows
    for (let row = 0; row < 6; row++) {
      const y = seaTop + 35 + row * 82 + cam.panY * (0.25 + row * 0.12);
      const speed = (row % 2 === 0 ? 1 : -1) * (14 + row * 5);
      const step = 110 + row * 18;
      for (let col = -2; col < 12; col++) {
        const x = col * step + ((tSec * speed) % step) + cam.panX * (0.25 + row * 0.14);
        const h = 14 + row * 4 + Math.sin(tSec * 2.4 + col + row) * 5;
        const alpha = 0.08 + (row % 2) * 0.05;
        drawPoly(
          ctx,
          [
            { sx: x, sy: y },
            { sx: x + step * 0.55, sy: y - h },
            { sx: x + step, sy: y + 4 },
          ],
          `rgba(160, 232, 245, ${alpha.toFixed(3)})`,
        );
      }
    }
  } else if (opts.style === "canyon_valley") {
    // Deep valley with sunlit left cliff & shaded right cliff — perfect for bridges & paths!
    const mist = ctx.createLinearGradient(0, 980, 0, H);
    mist.addColorStop(0, "rgba(255, 210, 148, 0.28)");
    mist.addColorStop(0.55, "#1E2A3A");
    mist.addColorStop(1, "#0B111C");
    ctx.fillStyle = mist;
    ctx.fillRect(0, 980, W, H - 980);

    // Left faceted cliff plateau
    drawPoly(
      ctx,
      [
        { sx: -120, sy: 1120 + gy },
        { sx: 300 + gx, sy: 1145 + gy },
        { sx: 245 + gx, sy: H },
        { sx: -120, sy: H },
      ],
      "#6B5B4E",
    );
    drawPoly(
      ctx,
      [
        { sx: -120, sy: 1120 + gy },
        { sx: 300 + gx, sy: 1145 + gy },
        { sx: 345 + gx, sy: 1188 + gy },
        { sx: -120, sy: 1170 + gy },
      ],
      palette.fgHill,
    );
    // Right faceted cliff plateau
    drawPoly(
      ctx,
      [
        { sx: 690 + gx, sy: 1145 + gy },
        { sx: W + 120, sy: 1120 + gy },
        { sx: W + 120, sy: H },
        { sx: 745 + gx, sy: H },
      ],
      "#4F4239",
    );
    drawPoly(
      ctx,
      [
        { sx: 690 + gx, sy: 1145 + gy },
        { sx: W + 120, sy: 1120 + gy },
        { sx: W + 120, sy: 1170 + gy },
        { sx: 645 + gx, sy: 1188 + gy },
      ],
      palette.fgHillShade,
    );
  } else if (opts.style === "courtyard_marble") {
    // 3D perspective tiled Islamic sanctuary courtyard with subtle golden grout lines
    const horizonY = 1095 + my;
    const fl = ctx.createLinearGradient(0, horizonY, 0, H);
    fl.addColorStop(0, "#3A4B5C");
    fl.addColorStop(0.45, "#23303E");
    fl.addColorStop(1, "#0E151E");
    ctx.fillStyle = fl;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    ctx.strokeStyle = "rgba(255, 224, 150, 0.16)";
    ctx.lineWidth = 1.6;
    const vpX = 485 + fx;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(vpX + i * 38, horizonY);
      ctx.lineTo(vpX + i * 195 + gx * 0.5, H);
      ctx.stroke();
    }
    for (let r = 1; r <= 9; r++) {
      const t = (r / 9) * (r / 9);
      const y = horizonY + t * (H - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  } else {
    // night_ridge: serene dark sapphire/emerald night hills
    drawParallaxLandscape(ctx, resolvePalette("emerald_twilight"), cam);
  }

  // Soft bottom dark fade for TikTok bottom UI safety
  const botVig = ctx.createLinearGradient(0, 1465, 0, H);
  botVig.addColorStop(0, "rgba(8, 12, 18, 0)");
  botVig.addColorStop(1, "rgba(8, 12, 18, 0.72)");
  ctx.fillStyle = botVig;
  ctx.fillRect(0, 1465, W, H - 1465);
  ctx.restore();
}

/**
 * 3D Faceted Pyramid / Cone / Tent / Spire / Mountain Peak.
 */
export function drawIsoPyramid(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    y: number;
    cz: number;
    r: number;
    h: number;
    sides?: number;
    color: string | IsoColorTriplet;
    rotY?: number;
    progress01?: number;
    dropHeight?: number;
    cam: DioramaCamera;
  },
): void {
  const p = opts.progress01 === undefined ? 1 : clamp01(opts.progress01);
  if (p <= 0.001) return;
  const cols = shadeColor(opts.color);
  const eased = easeOutBack(p, 1.15);
  const r = opts.r * Math.min(1.04, eased);
  const h = opts.h * Math.min(1.04, eased);
  const drop = (opts.dropHeight ?? 90) * (1 - easeOutCubic(p));
  const y0 = opts.y + drop;
  const sides = Math.max(3, Math.min(12, Math.round(opts.sides ?? 4)));
  const rot = opts.rotY ?? Math.PI / 4;
  const apex = isoProject(opts.cx, y0 + h, opts.cz, opts.cam);

  const faces: Array<{ depth: number; pts: Array<{ sx: number; sy: number }>; fill: string }> = [];
  for (let i = 0; i < sides; i++) {
    const a0 = rot + (i / sides) * Math.PI * 2;
    const a1 = rot + ((i + 1) / sides) * Math.PI * 2;
    const p0 = isoProject(opts.cx + Math.cos(a0) * r, y0, opts.cz + Math.sin(a0) * r, opts.cam);
    const p1 = isoProject(opts.cx + Math.cos(a1) * r, y0, opts.cz + Math.sin(a1) * r, opts.cam);
    const midA = (a0 + a1) * 0.5;
    const lit = Math.cos(midA - 0.7);
    const fill = lit > 0.3 ? cols.top : lit > -0.35 ? cols.left : cols.right;
    faces.push({ depth: (p0.depth + p1.depth + apex.depth) / 3, pts: [p0, p1, apex], fill });
  }
  faces.sort((a, b) => a.depth - b.depth);
  ctx.save();
  ctx.globalAlpha = Math.min(1, p * 2);
  for (const f of faces) {
    drawPoly(ctx, f.pts, f.fill, "rgba(255,255,255,0.1)", 0.8);
  }
  ctx.restore();
}

/**
 * 3D Faceted Cylinder / Column / Well / Tower / Lantern / Trunk.
 */
export function drawIsoCylinder(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    y: number;
    cz: number;
    rTop: number;
    rBot?: number;
    h: number;
    sides?: number;
    color: string | IsoColorTriplet;
    progress01?: number;
    dropHeight?: number;
    cam: DioramaCamera;
  },
): void {
  const p = opts.progress01 === undefined ? 1 : clamp01(opts.progress01);
  if (p <= 0.001) return;
  const cols = shadeColor(opts.color);
  const eased = easeOutBack(p, 1.1);
  const rt = opts.rTop * Math.min(1.03, eased);
  const rb = (opts.rBot ?? opts.rTop) * Math.min(1.03, eased);
  const h = opts.h * Math.min(1, p * 1.3);
  const drop = (opts.dropHeight ?? 80) * (1 - easeOutCubic(p));
  const y0 = opts.y + drop;
  const y1 = y0 + h;
  const sides = Math.max(5, Math.min(14, Math.round(opts.sides ?? 8)));

  const faces: Array<{ depth: number; pts: Array<{ sx: number; sy: number }>; fill: string }> = [];
  const topRing: Array<{ sx: number; sy: number }> = [];
  for (let i = 0; i < sides; i++) {
    const a0 = (i / sides) * Math.PI * 2;
    const a1 = ((i + 1) / sides) * Math.PI * 2;
    const b0 = isoProject(opts.cx + Math.cos(a0) * rb, y0, opts.cz + Math.sin(a0) * rb, opts.cam);
    const b1 = isoProject(opts.cx + Math.cos(a1) * rb, y0, opts.cz + Math.sin(a1) * rb, opts.cam);
    const t0 = isoProject(opts.cx + Math.cos(a0) * rt, y1, opts.cz + Math.sin(a0) * rt, opts.cam);
    const t1 = isoProject(opts.cx + Math.cos(a1) * rt, y1, opts.cz + Math.sin(a1) * rt, opts.cam);
    topRing.push(t0);
    const lit = Math.cos((a0 + a1) * 0.5 - 0.7);
    const fill = lit > 0.25 ? cols.left : cols.right;
    faces.push({ depth: (b0.depth + b1.depth + t0.depth + t1.depth) * 0.25, pts: [b0, b1, t1, t0], fill });
  }
  faces.sort((a, b) => a.depth - b.depth);
  ctx.save();
  ctx.globalAlpha = Math.min(1, p * 2);
  for (const f of faces) {
    drawPoly(ctx, f.pts, f.fill, "rgba(255,255,255,0.08)", 0.7);
  }
  drawPoly(ctx, topRing, cols.top, "rgba(255,255,255,0.14)", 0.8);
  ctx.restore();
}

/**
 * 3D Pointed Islamic Archway / Glowing Sanctuary Portal.
 */
export function drawIsoArch(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    y: number;
    cz: number;
    w?: number;
    h?: number;
    d?: number;
    color?: string | IsoColorTriplet;
    glowColor?: string;
    progress01?: number;
    cam: DioramaCamera;
  },
): void {
  const p = opts.progress01 === undefined ? 1 : clamp01(opts.progress01);
  if (p <= 0.001) return;
  const w = opts.w ?? 140;
  const h = opts.h ?? 150;
  const d = opts.d ?? 34;
  const pillarW = w * 0.24;
  const cols = shadeColor(opts.color ?? "#F2D5A5");

  // Left & right pillars + top beam
  drawIsoBox(ctx, {
    x: opts.cx - w * 0.5,
    y: opts.y,
    z: opts.cz - d * 0.5,
    w: pillarW,
    h: h * 0.78,
    d,
    colors: cols,
    progress01: clamp01(p * 1.6),
    cam: opts.cam,
  });
  drawIsoBox(ctx, {
    x: opts.cx + w * 0.5 - pillarW,
    y: opts.y,
    z: opts.cz - d * 0.5,
    w: pillarW,
    h: h * 0.78,
    d,
    colors: cols,
    progress01: clamp01((p - 0.1) * 1.6),
    cam: opts.cam,
  });
  drawIsoBox(ctx, {
    x: opts.cx - w * 0.52,
    y: opts.y + h * 0.78,
    z: opts.cz - d * 0.52,
    w: w * 1.04,
    h: h * 0.22,
    d: d * 1.04,
    colors: shadeColor("#F4B942"),
    progress01: clamp01((p - 0.22) * 1.7),
    castShadow: false,
    cam: opts.cam,
  });

  // Glowing inner sanctuary light portal
  if (p > 0.3) {
    const center = isoProject(opts.cx, opts.y + h * 0.44, opts.cz, opts.cam);
    const ga = clamp01((p - 0.3) / 0.4);
    const rg = ctx.createRadialGradient(center.sx, center.sy, 6, center.sx, center.sy, w * 0.65 * opts.cam.zoom);
    rg.addColorStop(0, opts.glowColor ?? `rgba(255, 236, 168, ${(0.82 * ga).toFixed(3)})`);
    rg.addColorStop(1, "rgba(255, 210, 110, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(center.sx, center.sy, w * 0.65 * opts.cam.zoom, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Animated shimmering 3D low-poly water patch (river, spring, pool, oasis).
 */
export function drawIsoWater(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y?: number;
    z: number;
    w: number;
    d: number;
    color?: string;
    tSec: number;
    cam: DioramaCamera;
  },
): void {
  const y = opts.y ?? 2;
  const cols = 4;
  const rows = 4;
  const cw = opts.w / cols;
  const cd = opts.d / rows;
  const [br, bg, bb] = parseHexColor(opts.color ?? "#3B9AB2");

  ctx.save();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = opts.x + c * cw;
      const z0 = opts.z + r * cd;
      const wave = Math.sin(opts.tSec * 2.8 + c * 1.1 + r * 0.9);
      const lift = wave * 3.5;
      const p0 = isoProject(x0, y + lift, z0, opts.cam);
      const p1 = isoProject(x0 + cw, y - lift * 0.5, z0, opts.cam);
      const p2 = isoProject(x0 + cw, y + lift * 0.5, z0 + cd, opts.cam);
      const p3 = isoProject(x0, y - lift, z0 + cd, opts.cam);
      const sh = wave * 18;
      drawPoly(ctx, [p0, p1, p2], rgbToHex(br + sh + 12, bg + sh + 16, bb + sh + 18), "rgba(255,255,255,0.14)", 0.6);
      drawPoly(ctx, [p0, p2, p3], rgbToHex(br - sh * 0.6, bg - sh * 0.4, bb), "rgba(255,255,255,0.08)", 0.6);
    }
  }
  ctx.restore();
}

/**
 * Volumetric golden light beam descending from heaven onto any 3D focal point!
 */
export function drawVolumetricBeam(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    y?: number;
    cz: number;
    rBot?: number;
    rTop?: number;
    h?: number;
    color?: string;
    alpha?: number;
    cam: DioramaCamera;
  },
): void {
  const base = isoProject(opts.cx, opts.y ?? 20, opts.cz, opts.cam);
  const top = isoProject(opts.cx, (opts.y ?? 20) + (opts.h ?? 420), opts.cz, opts.cam);
  const rb = (opts.rBot ?? 95) * opts.cam.zoom;
  const rt = (opts.rTop ?? 42) * opts.cam.zoom;
  const alpha = clamp01(opts.alpha ?? 0.34);
  const [r, g, b] = parseHexColor(opts.color ?? "#FFE082");

  ctx.save();
  const grad = ctx.createLinearGradient(top.sx, top.sy, base.sx, base.sy);
  grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
  grad.addColorStop(0.55, `rgba(${r},${g},${b},${(alpha * 0.72).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${r},${g},${b},${alpha.toFixed(3)})`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(top.sx - rt, top.sy);
  ctx.lineTo(top.sx + rt, top.sy);
  ctx.lineTo(base.sx + rb, base.sy);
  ctx.lineTo(base.sx - rb, base.sy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Glowing 3D expanding light ring on the ground or around a floating 3D object.
 */
export function drawIsoRing(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    y?: number;
    cz: number;
    r: number;
    color?: string;
    alpha?: number;
    lineWidth?: number;
    cam: DioramaCamera;
  },
): void {
  const pt = isoProject(opts.cx, opts.y ?? 6, opts.cz, opts.cam);
  const rx = opts.r * opts.cam.zoom;
  const ry = rx * opts.cam.pitch;
  ctx.save();
  ctx.strokeStyle = opts.color ?? "#FFD66B";
  ctx.globalAlpha = clamp01(opts.alpha ?? 0.7);
  ctx.lineWidth = (opts.lineWidth ?? 3) * opts.cam.zoom;
  ctx.shadowColor = opts.color ?? "#FFD66B";
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.ellipse(pt.sx, pt.sy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Stylized low-poly tree supporting 4 distinct silhouettes: 'round' | 'pine' | 'palm' | 'olive'.
 */
export function drawStylizedTree(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    z: number;
    scale?: number;
    style?: "round" | "pine" | "palm" | "olive";
    palette?: DioramaPalette | DioramaPaletteId;
    tSec?: number;
    seed?: number;
    cam: DioramaCamera;
  },
): void {
  const palette = typeof opts.palette === "string" || !opts.palette ? resolvePalette(opts.palette as any) : opts.palette;
  const kind = opts.style ?? "round";
  if (kind === "round") {
    drawLowPolyTree(ctx, { x: opts.x, z: opts.z, scale: opts.scale, palette, tSec: opts.tSec, seed: opts.seed, cam: opts.cam });
    return;
  }
  const s = opts.scale ?? 1.0;
  if (kind === "pine") {
    drawIsoCylinder(ctx, { cx: opts.x, y: 0, cz: opts.z, rTop: 6 * s, rBot: 9 * s, h: 38 * s, color: palette.trunkLight, cam: opts.cam });
    drawIsoPyramid(ctx, { cx: opts.x, y: 30 * s, cz: opts.z, r: 42 * s, h: 65 * s, sides: 5, color: palette.treeDark, cam: opts.cam });
    drawIsoPyramid(ctx, { cx: opts.x, y: 66 * s, cz: opts.z, r: 34 * s, h: 58 * s, sides: 5, color: palette.treeMid, cam: opts.cam });
    drawIsoPyramid(ctx, { cx: opts.x, y: 100 * s, cz: opts.z, r: 24 * s, h: 48 * s, sides: 5, color: palette.treeSun, cam: opts.cam });
  } else if (kind === "palm") {
    // Segmented curved desert date palm
    const base = isoProject(opts.x, 0, opts.z, opts.cam);
    const sway = Math.sin((opts.tSec ?? 0) * 1.5 + (opts.seed ?? 0)) * 4 * s * opts.cam.zoom;
    const zScale = s * opts.cam.zoom;
    const topX = base.sx + 16 * zScale + sway;
    const topY = base.sy - 115 * zScale;
    ctx.save();
    ctx.strokeStyle = palette.trunkLight;
    ctx.lineWidth = 12 * zScale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(base.sx, base.sy);
    ctx.quadraticCurveTo(base.sx + 14 * zScale, base.sy - 55 * zScale, topX, topY);
    ctx.stroke();
    // 5 faceted palm fronds radiating from crown
    const angles = [-2.5, -1.7, -0.7, 0.25, 1.0];
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      const fx = topX + Math.cos(a) * 62 * zScale;
      const fy = topY + Math.sin(a) * 34 * zScale + 18 * zScale;
      const mx = topX + Math.cos(a) * 34 * zScale;
      const my = topY + Math.sin(a) * 18 * zScale - 10 * zScale;
      drawPoly(
        ctx,
        [
          { sx: topX, sy: topY },
          { sx: mx, sy: my },
          { sx: fx, sy: fy },
          { sx: mx, sy: my + 12 * zScale },
        ],
        i % 2 === 0 ? palette.treeSun : palette.treeMid,
      );
    }
    ctx.restore();
  } else {
    // olive: broad silver-green 2-tier faceted olive canopy
    drawLowPolyTree(ctx, {
      x: opts.x,
      z: opts.z,
      scale: s * 1.08,
      palette: { ...palette, treeSun: "#96BA7B", treeMid: "#6D9463", treeDark: "#466848" },
      tSec: opts.tSec,
      seed: opts.seed,
      cam: opts.cam,
    });
  }
}

interface SceneRenderItem {
  depth: number;
  layerOrder: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

export interface LiveDioramaScene3D {
  cam: DioramaCamera;
  pad: (opts?: { cx?: number; cz?: number; w?: number; d?: number; h?: number; palette?: DioramaPalette | DioramaPaletteId; steppingStones?: boolean }) => LiveDioramaScene3D;
  box: (opts: { x: number; y: number; z: number; w: number; h: number; d: number; color: string | IsoColorTriplet; progress?: number; dropHeight?: number; castShadow?: boolean; glow?: number }) => LiveDioramaScene3D;
  wireframe: (opts: { x: number; y: number; z: number; w: number; h: number; d: number; color?: string; progress?: number; pulseSec?: number; lineWidth?: number }) => LiveDioramaScene3D;
  pyramid: (opts: { cx: number; y: number; cz: number; r: number; h: number; sides?: number; color: string | IsoColorTriplet; rotY?: number; progress?: number; dropHeight?: number }) => LiveDioramaScene3D;
  cylinder: (opts: { cx: number; y: number; cz: number; rTop: number; rBot?: number; h: number; sides?: number; color: string | IsoColorTriplet; progress?: number; dropHeight?: number }) => LiveDioramaScene3D;
  dome: (opts: { cx: number; y: number; cz: number; r: number; h: number; color: string | IsoColorTriplet; progress?: number }) => LiveDioramaScene3D;
  arch: (opts: { cx: number; y: number; cz: number; w?: number; h?: number; d?: number; color?: string | IsoColorTriplet; glowColor?: string; progress?: number }) => LiveDioramaScene3D;
  tree: (opts: { x: number; z: number; scale?: number; style?: "round" | "pine" | "palm" | "olive"; palette?: DioramaPalette | DioramaPaletteId; tSec?: number; seed?: number }) => LiveDioramaScene3D;
  water: (opts: { x: number; y?: number; z: number; w: number; d: number; color?: string; tSec: number }) => LiveDioramaScene3D;
  beam: (opts: { cx: number; y?: number; cz: number; rBot?: number; rTop?: number; h?: number; color?: string; alpha?: number }) => LiveDioramaScene3D;
  ring: (opts: { cx: number; y?: number; cz: number; r: number; color?: string; alpha?: number; lineWidth?: number }) => LiveDioramaScene3D;
  mushaf: (opts?: { cx?: number; cz?: number; baseY?: number; progress?: number; tSec?: number }) => LiveDioramaScene3D;
  perfumeBottle: (opts?: { cx?: number; y?: number; cz?: number; scale?: number; liquidColor?: string; capColor?: string; labelColor?: string; progress?: number; tSec?: number }) => LiveDioramaScene3D;
  velvetCarpet: (opts?: { cx?: number; y?: number; cz?: number; w?: number; d?: number; color?: string; borderColor?: string; progress?: number }) => LiveDioramaScene3D;
  giftBox: (opts?: { cx?: number; y?: number; cz?: number; w?: number; h?: number; d?: number; boxColor?: string; ribbonColor?: string; openProgress?: number; progress?: number }) => LiveDioramaScene3D;
  poly3D: (opts: { pts: Array<[number, number, number]>; fill: string; stroke?: string; lineWidth?: number; alpha?: number }) => LiveDioramaScene3D;
  render: (ctx: CanvasRenderingContext2D) => void;
}

/**
 * Creates a live Z-depth-sorted 3D Scene Graph!
 * Gemini can compose ANY bespoke 2.5D low-poly scene live by chaining `.box()`, `.pyramid()`, `.dome()`,
 * `.arch()`, `.cylinder()`, `.tree()`, `.water()`, `.beam()`, `.ring()`, `.perfumeBottle()`, `.velvetCarpet()`,
 * `.giftBox()`, `.poly3D()`, then calling `.render(ctx)`.
 * Every primitive is automatically sorted back-to-front in 3D camera space!
 */
export function createScene(camInput?: Partial<DioramaCamera>): LiveDioramaScene3D {
  const cam = createCamera(camInput);
  const items: SceneRenderItem[] = [];

  const pushItem = (wx: number, wy: number, wz: number, layerOrder: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
    const proj = isoProject(wx, wy, wz, cam);
    // Painter sort: back-to-front by rotated camera depth, with slight Y bias so upper blocks draw atop lower blocks
    items.push({ depth: proj.depth + wy * 0.08, layerOrder, draw });
  };

  const api: LiveDioramaScene3D = {
    cam,
    pad(opts = {}) {
      const palette = typeof opts.palette === "string" || !opts.palette ? resolvePalette(opts.palette as any) : opts.palette;
      pushItem(opts.cx ?? 0, -40, opts.cz ?? 0, 1, (ctx) =>
        drawStoneFoundationPad(ctx, { ...opts, palette, cam }),
      );
      return api;
    },
    water(opts) {
      pushItem(opts.x + opts.w * 0.5, (opts.y ?? 2) - 35, opts.z + opts.d * 0.5, 1, (ctx) =>
        drawIsoWater(ctx, { ...opts, cam }),
      );
      return api;
    },
    ring(opts) {
      pushItem(opts.cx, (opts.y ?? 6) - 10, opts.cz, 2, (ctx) => drawIsoRing(ctx, { ...opts, cam }));
      return api;
    },
    box(opts) {
      pushItem(opts.x + opts.w * 0.5, opts.y + opts.h * 0.5, opts.z + opts.d * 0.5, 3, (ctx) =>
        drawIsoBox(ctx, {
          x: opts.x,
          y: opts.y,
          z: opts.z,
          w: opts.w,
          h: opts.h,
          d: opts.d,
          colors: shadeColor(opts.color),
          progress01: opts.progress,
          dropHeight: opts.dropHeight,
          castShadow: opts.castShadow,
          glowAlpha: opts.glow,
          cam,
        }),
      );
      return api;
    },
    wireframe(opts) {
      pushItem(opts.x + opts.w * 0.5, opts.y + opts.h * 0.5, opts.z + opts.d * 0.5, 3, (ctx) =>
        drawWireframeBox(ctx, {
          x: opts.x,
          y: opts.y,
          z: opts.z,
          w: opts.w,
          h: opts.h,
          d: opts.d,
          color: opts.color,
          progress01: opts.progress,
          pulseSec: opts.pulseSec,
          lineWidth: opts.lineWidth,
          cam,
        }),
      );
      return api;
    },
    pyramid(opts) {
      pushItem(opts.cx, opts.y + opts.h * 0.5, opts.cz, 3, (ctx) =>
        drawIsoPyramid(ctx, { ...opts, progress01: opts.progress, cam }),
      );
      return api;
    },
    cylinder(opts) {
      pushItem(opts.cx, opts.y + opts.h * 0.5, opts.cz, 3, (ctx) =>
        drawIsoCylinder(ctx, { ...opts, progress01: opts.progress, cam }),
      );
      return api;
    },
    dome(opts) {
      pushItem(opts.cx, opts.y + opts.h * 0.6, opts.cz, 4, (ctx) =>
        drawIsoDome(ctx, {
          cx: opts.cx,
          y: opts.y,
          cz: opts.cz,
          radius: opts.r,
          height: opts.h,
          colors: shadeColor(opts.color),
          progress01: opts.progress,
          cam,
        }),
      );
      return api;
    },
    arch(opts) {
      pushItem(opts.cx, opts.y + (opts.h ?? 150) * 0.5, opts.cz, 3, (ctx) =>
        drawIsoArch(ctx, { ...opts, progress01: opts.progress, cam }),
      );
      return api;
    },
    tree(opts) {
      pushItem(opts.x, 30, opts.z, 3, (ctx) => drawStylizedTree(ctx, { ...opts, cam }));
      return api;
    },
    mushaf(opts = {}) {
      pushItem(opts.cx ?? 0, (opts.baseY ?? 22) + 40, opts.cz ?? 0, 3, (ctx) =>
        drawIsoMushafOnRehal(ctx, {
          cx: opts.cx,
          cz: opts.cz,
          baseY: opts.baseY,
          progress01: opts.progress,
          tSec: opts.tSec ?? 0,
          cam,
        }),
      );
      return api;
    },
    perfumeBottle(opts = {}) {
      const cx = opts.cx ?? 0;
      const cz = opts.cz ?? 0;
      const baseY = opts.y ?? 14;
      const s = opts.scale ?? 1;
      const p = clamp01(opts.progress ?? 1);
      const tSec = opts.tSec ?? 0;
      const bob = Math.sin(tSec * 2.4) * 4 * s;
      const liquidColor = opts.liquidColor ?? "#E8A838";
      const capColor = opts.capColor ?? "#F4C96B";
      const labelColor = opts.labelColor ?? "#FFF7E6";
      pushItem(cx, baseY + 60 * s, cz, 3, (ctx) => {
        if (p <= 0.01) return;
        const y0 = baseY + bob;
        // Glass base pedestal + amber/perfume oil body + gold shoulder collar + metallic cap
        drawIsoCylinder(ctx, {
          cx,
          y: y0,
          cz,
          rTop: 26 * s,
          rBot: 28 * s,
          h: 16 * s,
          sides: 10,
          color: "#E8EFF5",
          progress01: clamp01(p * 1.5),
          cam,
        });
        drawIsoCylinder(ctx, {
          cx,
          y: y0 + 16 * s,
          cz,
          rTop: 25 * s,
          rBot: 26 * s,
          h: 82 * s,
          sides: 10,
          color: liquidColor,
          progress01: clamp01((p - 0.08) * 1.45),
          cam,
        });
        // Crisp boutique band label around center
        drawIsoCylinder(ctx, {
          cx,
          y: y0 + 42 * s,
          cz,
          rTop: 26.2 * s,
          rBot: 26.2 * s,
          h: 28 * s,
          sides: 10,
          color: labelColor,
          progress01: clamp01((p - 0.16) * 1.5),
          cam,
        });
        // Metallic gold collar & roll-on cap
        drawIsoCylinder(ctx, {
          cx,
          y: y0 + 98 * s,
          cz,
          rTop: 15 * s,
          rBot: 22 * s,
          h: 14 * s,
          sides: 10,
          color: capColor,
          progress01: clamp01((p - 0.24) * 1.6),
          cam,
        });
        drawIsoCylinder(ctx, {
          cx,
          y: y0 + 112 * s,
          cz,
          rTop: 16 * s,
          rBot: 16 * s,
          h: 34 * s,
          sides: 10,
          color: capColor,
          progress01: clamp01((p - 0.32) * 1.7),
          cam,
        });
        // Subtle fragrance shimmer halo
        if (p > 0.45) {
          drawIsoRing(ctx, {
            cx,
            y: y0 + 92 * s + ((tSec * 22) % (38 * s)),
            cz,
            r: (32 + ((tSec * 28) % 34)) * s,
            color: capColor,
            alpha: 0.42 * (1 - ((tSec * 28) % 34) / 34),
            lineWidth: 2,
            cam,
          });
        }
      });
      return api;
    },
    velvetCarpet(opts = {}) {
      const cx = opts.cx ?? 0;
      const cz = opts.cz ?? 0;
      const y = opts.y ?? 12;
      const w = opts.w ?? 145;
      const d = opts.d ?? 220;
      const p = clamp01(opts.progress ?? 1);
      const color = opts.color ?? "#165B4C";
      const borderColor = opts.borderColor ?? "#F4C96B";
      pushItem(cx, y + 6, cz, 2, (ctx) => {
        if (p <= 0.01) return;
        const curD = Math.max(18, d * p);
        const zStart = cz - d * 0.5;
        // Plush velvet mat with double golden border trim
        drawIsoBox(ctx, {
          x: cx - w * 0.5,
          y,
          z: zStart,
          w,
          h: 8,
          d: curD,
          colors: shadeColor(borderColor),
          progress01: 1,
          castShadow: true,
          cam,
        });
        drawIsoBox(ctx, {
          x: cx - w * 0.44,
          y: y + 4,
          z: zStart + 8,
          w: w * 0.88,
          h: 6,
          d: Math.max(10, curD - 16),
          colors: shadeColor(color),
          progress01: 1,
          castShadow: false,
          cam,
        });
        // Rolled velvet cylinder edge while unrolling (p < 0.96)
        if (p < 0.96) {
          drawIsoBox(ctx, {
            x: cx - w * 0.5,
            y: y + 6,
            z: zStart + curD - 14,
            w,
            h: 22,
            d: 22,
            colors: shadeColor(color),
            progress01: 1,
            castShadow: true,
            cam,
          });
        }
      });
      return api;
    },
    giftBox(opts = {}) {
      const cx = opts.cx ?? 0;
      const cz = opts.cz ?? 0;
      const y = opts.y ?? 14;
      const w = opts.w ?? 118;
      const h = opts.h ?? 86;
      const d = opts.d ?? 118;
      const p = clamp01(opts.progress ?? 1);
      const openP = clamp01(opts.openProgress ?? 0);
      const boxColor = opts.boxColor ?? "#1C4E46";
      const ribbonColor = opts.ribbonColor ?? "#F4C96B";
      pushItem(cx, y + h * 0.5, cz, 3, (ctx) => {
        if (p <= 0.01) return;
        // Main box body
        drawIsoBox(ctx, {
          x: cx - w * 0.5,
          y,
          z: cz - d * 0.5,
          w,
          h: h * 0.78,
          d,
          colors: shadeColor(boxColor),
          progress01: clamp01(p * 1.4),
          castShadow: true,
          cam,
        });
        // Golden ribbon cross wraps
        drawIsoBox(ctx, {
          x: cx - w * 0.09,
          y,
          z: cz - d * 0.51,
          w: w * 0.18,
          h: h * 0.79,
          d: d * 1.02,
          colors: shadeColor(ribbonColor),
          progress01: clamp01((p - 0.1) * 1.5),
          castShadow: false,
          cam,
        });
        drawIsoBox(ctx, {
          x: cx - w * 0.51,
          y,
          z: cz - d * 0.09,
          w: w * 1.02,
          h: h * 0.79,
          d: d * 0.18,
          colors: shadeColor(ribbonColor),
          progress01: clamp01((p - 0.12) * 1.5),
          castShadow: false,
          cam,
        });
        // Animated lid lifting slightly upward when openProgress > 0
        const lidLift = openP * 48;
        drawIsoBox(ctx, {
          x: cx - w * 0.54,
          y: y + h * 0.78 + lidLift,
          z: cz - d * 0.54,
          w: w * 1.08,
          h: h * 0.24,
          d: d * 1.08,
          colors: shadeColor(boxColor),
          progress01: clamp01((p - 0.22) * 1.6),
          castShadow: openP < 0.2,
          cam,
        });
        drawIsoBox(ctx, {
          x: cx - w * 0.11,
          y: y + h * 0.78 + lidLift,
          z: cz - d * 0.55,
          w: w * 0.22,
          h: h * 0.25,
          d: d * 1.1,
          colors: shadeColor(ribbonColor),
          progress01: clamp01((p - 0.26) * 1.6),
          castShadow: false,
          cam,
        });
      });
      return api;
    },
    poly3D(opts) {
      if (opts.pts.length >= 3) {
        let ax = 0, ay = 0, az = 0;
        for (const [x, y, z] of opts.pts) {
          ax += x; ay += y; az += z;
        }
        const n = opts.pts.length;
        pushItem(ax / n, ay / n, az / n, 3, (ctx) => {
          const projected = opts.pts.map(([x, y, z]) => isoProject(x, y, z, cam));
          ctx.save();
          if (opts.alpha !== undefined) ctx.globalAlpha = clamp01(opts.alpha);
          drawPoly(ctx, projected, opts.fill, opts.stroke, opts.lineWidth ?? 1);
          ctx.restore();
        });
      }
      return api;
    },
    beam(opts) {
      pushItem(opts.cx, (opts.y ?? 20) + 180, opts.cz, 5, (ctx) => drawVolumetricBeam(ctx, { ...opts, cam }));
      return api;
    },
    render(ctx) {
      items.sort((a, b) => (a.layerOrder !== b.layerOrder ? a.layerOrder - b.layerOrder : a.depth - b.depth));
      for (const it of items) {
        it.draw(ctx);
      }
    },
  };

  return api;
}
