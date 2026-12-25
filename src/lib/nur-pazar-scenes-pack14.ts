/**
 * NUR PAZAR EVERYDAY SCENES — PACK 5 (+16 Secular Commercial Lifestyle Locations -> 96 Total)
 *
 * Strictly 0% religious imagery/text/mosques, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women. 100% deterministic 60fps cel-shaded Canvas 2D.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack14SceneId =
  | "botanical_orangery_terracotta_walk"
  | "minimalist_barista_pour_over_bar"
  | "high_speed_train_panoramic_aisle"
  | "nordic_sauna_cedar_relax_deck"
  | "urban_canal_brick_promenade"
  | "bespoke_leather_valet_dresser"
  | "glass_skybridge_business_tower"
  | "artisan_chocolate_patisserie_vitrine"
  | "coastal_cliffside_wooden_boardwalk"
  | "modern_barber_hot_towel_cedar_station"
  | "sunlit_terrazzo_courtyard_benches"
  | "evening_tramway_cobblestone_avenue"
  | "minimalist_home_entry_mudroom"
  | "rooftop_padel_clubhouse_terrace"
  | "design_museum_concrete_atrium"
  | "cozy_autumn_cabin_porch_swing";

export const NUR_CINEMA_PACK14_SCENES: readonly NurCinemaPack14SceneId[] = [
  "botanical_orangery_terracotta_walk",
  "minimalist_barista_pour_over_bar",
  "high_speed_train_panoramic_aisle",
  "nordic_sauna_cedar_relax_deck",
  "urban_canal_brick_promenade",
  "bespoke_leather_valet_dresser",
  "glass_skybridge_business_tower",
  "artisan_chocolate_patisserie_vitrine",
  "coastal_cliffside_wooden_boardwalk",
  "modern_barber_hot_towel_cedar_station",
  "sunlit_terrazzo_courtyard_benches",
  "evening_tramway_cobblestone_avenue",
  "minimalist_home_entry_mudroom",
  "rooftop_padel_clubhouse_terrace",
  "design_museum_concrete_atrium",
  "cozy_autumn_cabin_porch_swing",
] as const;

export function isNurCinemaPack14Scene(id: string): id is NurCinemaPack14SceneId {
  return (NUR_CINEMA_PACK14_SCENES as readonly string[]).includes(id);
}

export function isNurPack14StationaryScene(id: string): boolean {
  return (
    id === "minimalist_barista_pour_over_bar" ||
    id === "high_speed_train_panoramic_aisle" ||
    id === "nordic_sauna_cedar_relax_deck" ||
    id === "bespoke_leather_valet_dresser" ||
    id === "artisan_chocolate_patisserie_vitrine" ||
    id === "modern_barber_hot_towel_cedar_station" ||
    id === "sunlit_terrazzo_courtyard_benches" ||
    id === "minimalist_home_entry_mudroom" ||
    id === "rooftop_padel_clubhouse_terrace" ||
    id === "cozy_autumn_cabin_porch_swing"
  );
}

export function drawNurCinemaPack14Scene(
  ctx: any,
  sceneId: NurCinemaPack14SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "botanical_orangery_terracotta_walk") {
    // Sunlit Victorian-modern glass orangery gallery with scrolling iron mullions & potted citrus trees
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#6BA8D2");
    sky.addColorStop(0.55, "#CBE6F6");
    sky.addColorStop(1, "#F7F4EA");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Scrolling iron conservatory bays & potted citrus trees
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.strokeStyle = "#2A3E38";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(x, 380);
      ctx.lineTo(x, floorY);
      ctx.arc(x + 180, 560, 180, Math.PI, Math.PI * 2);
      ctx.stroke();

      // Terracotta pot & swaying citrus canopy (world-locked phase for 0% scroll-wrap snap!)
      const sway = Math.sin(tSec * 1.6 + (x + cameraWorldX) * 0.01) * 10;
      ctx.fillStyle = "#B85C3A";
      ctx.beginPath();
      ctx.moveTo(x + 125, floorY - 135);
      ctx.lineTo(x + 235, floorY - 135);
      ctx.lineTo(x + 215, floorY);
      ctx.lineTo(x + 145, floorY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#5C3D24";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(x + 180, floorY - 135);
      ctx.lineTo(x + 180 + sway * 0.5, floorY - 290);
      ctx.stroke();

      ctx.fillStyle = "#2D6E46";
      ctx.beginPath();
      ctx.arc(x + 180 + sway, floorY - 340, 92, 0, Math.PI * 2);
      ctx.fill();

      // Bright citrus fruits (separate paths so no connecting chords appear between circles)
      ctx.fillStyle = "#F59E0B";
      for (const [ox, oy, or] of [
        [152, -355, 13],
        [214, -325, 14],
        [178, -300, 12],
      ] as const) {
        ctx.beginPath();
        ctx.arc(x + ox + sway, floorY + oy, or, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Warm terracotta tiled walkway
    ctx.fillStyle = "#C2704D";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "minimalist_barista_pour_over_bar") {
    // Specialty pour-over coffee bar with travertine counter, glass carafes, steam wisps & warm pendant globes
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2C241E");
    wall.addColorStop(1, "#4A3A30");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Floating walnut shelf with minimalist coffee canisters
    ctx.fillStyle = "#7D5434";
    ctx.fillRect(110, 620, 860, 26);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#EAE0D0" : "#1F1B18";
      ctx.beginPath();
      ctx.roundRect(160 + i * 168, 520, 82, 100, 12);
      ctx.fill();
    }

    // Three warm pendant glass globes
    for (let p = 0; p < 3; p++) {
      const px = 240 + p * 300;
      ctx.strokeStyle = "#171311";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px, 280);
      ctx.lineTo(px, 440);
      ctx.stroke();

      const glow = ctx.createRadialGradient(px, 468, 6, px, 468, 120);
      glow.addColorStop(0, "rgba(255, 224, 152, 0.92)");
      glow.addColorStop(1, "rgba(255, 198, 106, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, 468, 120, 0, Math.PI * 2);
      ctx.fill();
    }

    // Travertine stone bar counter + rising aromatic steam above glass pour-over drippers
    ctx.fillStyle = "#DFD3C0";
    ctx.fillRect(80, floorY - 340, 920, 340);
    ctx.fillStyle = "#C7B7A0";
    ctx.fillRect(64, floorY - 358, 952, 26);

    for (let c = 0; c < 2; c++) {
      const cx = 330 + c * 410;
      ctx.fillStyle = "rgba(216, 240, 250, 0.55)";
      ctx.beginPath();
      ctx.moveTo(cx - 28, floorY - 358);
      ctx.lineTo(cx + 28, floorY - 358);
      ctx.lineTo(cx + 18, floorY - 432);
      ctx.lineTo(cx - 18, floorY - 432);
      ctx.closePath();
      ctx.fill();

      // Rising steam wisp
      const wave = Math.sin(tSec * 2.2 + c * 1.5) * 14;
      ctx.strokeStyle = "rgba(255, 248, 238, 0.42)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, floorY - 442);
      ctx.quadraticCurveTo(cx + wave, floorY - 495, cx - wave * 0.7, floorY - 548);
      ctx.stroke();
    }

    ctx.fillStyle = "#6E5A4C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "high_speed_train_panoramic_aisle") {
    // Sleek European high-speed express train panoramic window with fast-scrolling alpine hills outside
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, 0, W, floorY);

    // Panoramic window frame (y = 480..1040)
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(70, 480, 940, 540, 44);
    ctx.clip();

    const outSky = ctx.createLinearGradient(0, 480, 0, 1020);
    outSky.addColorStop(0, "#3A78B2");
    outSky.addColorStop(0.65, "#9FD0F0");
    outSky.addColorStop(1, "#5B9E6E");
    ctx.fillStyle = outSky;
    ctx.fillRect(70, 480, 940, 540);

    // Fast-scrolling distant emerald hills & power poles outside train window (seamless wrap, 0% right-edge pop)
    const fastShift = (((tSec * 420) % 480) + 480) % 480;
    ctx.fillStyle = "#3E7B54";
    for (let hIdx = -1; hIdx <= 4; hIdx++) {
      const hx = hIdx * 480 - fastShift;
      ctx.beginPath();
      ctx.arc(hx + 240, 1060, 290, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    const poleShift = (((tSec * 780) % 360) + 360) % 360;
    ctx.strokeStyle = "rgba(30, 41, 59, 0.45)";
    ctx.lineWidth = 7;
    for (let p = -1; p <= 4; p++) {
      const px = p * 360 - poleShift;
      ctx.beginPath();
      ctx.moveTo(px, 560);
      ctx.lineTo(px, 1020);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(70, 480, 940, 540, 44);
    ctx.stroke();

    // Ergonomic navy passenger seat backs & carpeted cabin aisle
    for (const sx of [130, 740]) {
      ctx.fillStyle = "#1E3A5F";
      ctx.beginPath();
      ctx.roundRect(sx, floorY - 320, 190, 320, [34, 34, 0, 0]);
      ctx.fill();
    }
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "nordic_sauna_cedar_relax_deck") {
    // Warm aromatic red-cedar spa relaxation lounge with horizontal wood slats & gently steaming stone bowl
    const wood = ctx.createLinearGradient(0, 0, 0, floorY);
    wood.addColorStop(0, "#5C351E");
    wood.addColorStop(1, "#8F5734");
    ctx.fillStyle = wood;
    ctx.fillRect(0, 0, W, floorY);

    // Horizontal cedar tongue-and-groove wall slats
    ctx.strokeStyle = "rgba(48, 24, 12, 0.36)";
    ctx.lineWidth = 4;
    for (let y = 380; y < floorY; y += 54) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Frosted glass spa window panel on right glowing with cool Nordic daylight
    const glassG = ctx.createLinearGradient(620, 480, 960, 1120);
    glassG.addColorStop(0, "#D8EEF8");
    glassG.addColorStop(1, "#9CC6DE");
    ctx.fillStyle = glassG;
    ctx.beginPath();
    ctx.roundRect(620, 480, 340, 620, 22);
    ctx.fill();

    // Cedar slat relaxation bench & dark thermal stone bowl with rising steam
    ctx.fillStyle = "#B87C4C";
    ctx.fillRect(80, floorY - 175, 480, 36);
    ctx.fillRect(115, floorY - 139, 28, 139);
    ctx.fillRect(500, floorY - 139, 28, 139);

    ctx.fillStyle = "#292524";
    ctx.beginPath();
    ctx.arc(800, floorY - 85, 85, 0, Math.PI);
    ctx.fill();

    for (let s = 0; s < 3; s++) {
      const sway = Math.sin(tSec * 1.8 + s * 1.6) * 18;
      ctx.strokeStyle = "rgba(255, 250, 242, 0.34)";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(765 + s * 35, floorY - 105);
      ctx.quadraticCurveTo(765 + s * 35 + sway, floorY - 220, 765 + s * 35 - sway, floorY - 330);
      ctx.stroke();
    }

    ctx.fillStyle = "#704225";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "urban_canal_brick_promenade") {
    // Contemporary brick canal-side promenade with scrolling black iron railing & shimmering water
    const sky = ctx.createLinearGradient(0, 0, 0, 960);
    sky.addColorStop(0, "#244D75");
    sky.addColorStop(1, "#A8D2EE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 960);

    // Warm brick loft gables across the canal
    const houses = [
      { x: 40, w: 220, top: 520, col: "#9E4733" },
      { x: 260, w: 210, top: 575, col: "#C27D48" },
      { x: 470, w: 240, top: 490, col: "#7A3B2E" },
      { x: 710, w: 195, top: 560, col: "#B35D3E" },
      { x: 905, w: 190, top: 515, col: "#5E463A" },
    ];
    for (const hs of houses) {
      ctx.fillStyle = hs.col;
      ctx.fillRect(hs.x, hs.top, hs.w, 960 - hs.top);
      ctx.fillStyle = "#FDF6E9";
      for (let wy = hs.top + 60; wy < 880; wy += 120) {
        ctx.fillRect(hs.x + 42, wy, 44, 68);
        ctx.fillRect(hs.x + hs.w - 86, wy, 44, 68);
      }
    }

    // Shimmering turquoise-slate canal water between y = 960..floorY
    const canalG = ctx.createLinearGradient(0, 960, 0, floorY);
    canalG.addColorStop(0, "#235E73");
    canalG.addColorStop(1, "#163F52");
    ctx.fillStyle = canalG;
    ctx.fillRect(0, 960, W, floorY - 960);

    const canalSpan = W + 220;
    for (let r = 0; r < 14; r++) {
      const u = ((((r * 135 - cameraWorldX * 0.6 + Math.sin(tSec * 2.2 + r) * 20) % canalSpan) + canalSpan) % canalSpan) / canalSpan;
      const rx = u * canalSpan - 110;
      const ry = 1010 + (r % 5) * 62;
      if (ry < floorY - 30) {
        ctx.fillStyle = `rgba(255, 236, 186, ${(0.34 * Math.sin(u * Math.PI)).toFixed(3)})`;
        ctx.fillRect(rx, ry, 76, 7);
      }
    }

    // Scrolling wrought-iron canal balustrade & stone quay pavement
    ctx.strokeStyle = "#1E242B";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 190);
    ctx.lineTo(W, floorY - 190);
    for (let x = -scroll; x < W + 360; x += 90) {
      ctx.moveTo(x, floorY - 190);
      ctx.lineTo(x, floorY);
    }
    ctx.stroke();

    ctx.fillStyle = "#8C96A4";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "bespoke_leather_valet_dresser") {
    // Elegant masculine walnut dresser room with backlit round mirror, leather valet tray & folded blazer
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1A202C");
    wall.addColorStop(1, "#2D3748");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Warm LED backlit circular dressing mirror (cx = 540, cy = 740)
    const halo = ctx.createRadialGradient(W * 0.5, 740, 175, W * 0.5, 740, 290);
    halo.addColorStop(0, "rgba(255, 218, 146, 0.72)");
    halo.addColorStop(1, "rgba(255, 218, 146, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(W * 0.5, 740, 290, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#4A627A";
    ctx.beginPath();
    ctx.arc(W * 0.5, 740, 195, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#C99E52";
    ctx.lineWidth = 10;
    ctx.stroke();

    // Gliding mirror sheen
    const sheen = Math.sin(tSec * 1.1) * 35;
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.beginPath();
    ctx.ellipse(W * 0.5 - 45 + sheen, 720, 42, 145, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Fluted walnut credenza dresser & cognac leather valet tray
    ctx.fillStyle = "#5C3A24";
    ctx.beginPath();
    ctx.roundRect(140, floorY - 330, 800, 260, 16);
    ctx.fill();
    ctx.fillStyle = "#9C6137";
    ctx.fillRect(360, floorY - 352, 240, 22);

    ctx.fillStyle = "#3D2618";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "glass_skybridge_business_tower") {
    // Sunlit corporate glass skybridge overlooking distant city towers with scrolling diagonal steel trusses
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#2B5E91");
    sky.addColorStop(0.6, "#88BEE6");
    sky.addColorStop(1, "#E2F1FC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant modern city skyline towers
    const towers = [
      { x: 80, w: 150, top: 760 },
      { x: 270, w: 185, top: 640 },
      { x: 510, w: 160, top: 720 },
      { x: 710, w: 205, top: 590 },
    ];
    ctx.fillStyle = "rgba(51, 85, 118, 0.45)";
    for (const tw of towers) {
      ctx.fillRect(tw.x, tw.top, tw.w, floorY - tw.top);
    }

    // Scrolling structural steel skybridge trusses
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 16;
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.beginPath();
      ctx.moveTo(x, 380);
      ctx.lineTo(x + 180, floorY);
      ctx.lineTo(x + 360, 380);
      ctx.stroke();
    }

    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "artisan_chocolate_patisserie_vitrine") {
    // Warm cocoa-and-cream patisserie boutique with illuminated glass pastry vitrine (ideal for Choco Musk!)
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2E1B14");
    wall.addColorStop(1, "#523124");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Decorative gold-framed patisserie wall panels
    ctx.strokeStyle = "rgba(232, 188, 108, 0.42)";
    ctx.lineWidth = 6;
    ctx.strokeRect(90, 440, 410, 420);
    ctx.strokeRect(580, 440, 410, 420);

    // Illuminated glass pastry & praline display vitrine
    const vitG = ctx.createLinearGradient(110, floorY - 410, 110, floorY - 170);
    vitG.addColorStop(0, "rgba(255, 238, 198, 0.78)");
    vitG.addColorStop(1, "rgba(255, 214, 142, 0.45)");
    ctx.fillStyle = vitG;
    ctx.beginPath();
    ctx.roundRect(110, floorY - 410, 860, 230, [28, 28, 0, 0]);
    ctx.fill();

    // Neat rows of chocolate eclairs & cocoa tarts inside glass case
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#4E2718" : "#7C452B";
      ctx.beginPath();
      ctx.roundRect(165 + i * 130, floorY - 255, 86, 44, 18);
      ctx.fill();
    }

    // Smooth sine-enveloped warm glass reflection sweep across vitrine (0% snap!)
    const sweepU = (((tSec * 0.16) % 1) + 1) % 1;
    const sweepX = 140 + sweepU * 760;
    const sweepAlpha = Math.sin(sweepU * Math.PI) * 0.28;
    ctx.fillStyle = `rgba(255, 255, 255, ${sweepAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(sweepX, floorY - 410);
    ctx.lineTo(sweepX + 65, floorY - 410);
    ctx.lineTo(sweepX - 25, floorY - 180);
    ctx.lineTo(sweepX - 90, floorY - 180);
    ctx.closePath();
    ctx.fill();

    // Cream marble base & checkerboard patisserie floor
    ctx.fillStyle = "#EFE5D5";
    ctx.fillRect(95, floorY - 180, 890, 180);
    ctx.fillStyle = "#8C684E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "coastal_cliffside_wooden_boardwalk") {
    // Breezy Mediterranean turquoise sea cliff promenade with scrolling cedar boardwalk posts
    const sky = ctx.createLinearGradient(0, 0, 0, 960);
    sky.addColorStop(0, "#19649E");
    sky.addColorStop(1, "#9CE0F5");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 960);

    // Turquoise sea & gentle white wave crests
    const sea = ctx.createLinearGradient(0, 960, 0, floorY);
    sea.addColorStop(0, "#0F8BA8");
    sea.addColorStop(1, "#1CC4C8");
    ctx.fillStyle = sea;
    ctx.fillRect(0, 960, W, floorY - 960);

    for (let w = 0; w < 10; w++) {
      const wx = ((((w * 180 - cameraWorldX * 0.5) % (W + 180)) + (W + 180)) % (W + 180)) - 90;
      const wy = 1020 + (w % 4) * 72 + Math.sin(tSec * 2 + w) * 8;
      if (wy < floorY - 40) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.quadraticCurveTo(wx + 45, wy - 10, wx + 90, wy);
        ctx.stroke();
      }
    }

    // Scrolling weathered cedar boardwalk posts, rope rail & plank deck
    ctx.strokeStyle = "#D6B88D";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, floorY - 175);
    ctx.lineTo(W, floorY - 175);
    ctx.stroke();

    ctx.fillStyle = "#8C623E";
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.fillRect(x, floorY - 210, 26, 210);
    }

    ctx.fillStyle = "#A87C54";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_barber_hot_towel_cedar_station") {
    // Matte-charcoal & brushed-brass modern grooming lounge with glowing vanity mirror & folded white towels
    ctx.fillStyle = "#1E2229";
    ctx.fillRect(0, 0, W, floorY);

    // Subtle charcoal subway tile grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.lineWidth = 3;
    for (let y = 420; y < floorY; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Pill-shaped brass-rimmed barber mirror with pulsing warm vanity glow
    const glowAlpha = 0.55 + 0.15 * Math.sin(tSec * 2.1);
    const glow = ctx.createRadialGradient(370, 760, 120, 370, 760, 300);
    glow.addColorStop(0, `rgba(255, 218, 138, ${glowAlpha.toFixed(3)})`);
    glow.addColorStop(1, "rgba(255, 218, 138, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(40, 420, 660, 680);

    ctx.fillStyle = "#3A4A5E";
    ctx.strokeStyle = "#D4A857";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(210, 490, 320, 520, 160);
    ctx.fill();
    ctx.stroke();

    // Open walnut shelf on right stacked with crisp rolled white cotton towels
    ctx.fillStyle = "#6B442A";
    ctx.fillRect(650, 640, 320, 380);
    ctx.fillStyle = "#F8FAFC";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(715 + c * 92, 720 + r * 105, 32, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "sunlit_terrazzo_courtyard_benches") {
    // Bright Mediterranean architectural atrium with pergola sun-slat shadows & olive planter bench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#FAF5EC");
    wall.addColorStop(1, "#E8DEC9");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Diagonal moving timber pergola sun-slat shadow stripes across limestone wall
    const shift = Math.sin(tSec * 0.9) * 28;
    ctx.fillStyle = "rgba(156, 128, 96, 0.18)";
    for (let i = -2; i < 8; i++) {
      const x0 = i * 160 + shift;
      ctx.beginPath();
      ctx.moveTo(x0, 360);
      ctx.lineTo(x0 + 78, 360);
      ctx.lineTo(x0 - 140, floorY);
      ctx.lineTo(x0 - 218, floorY);
      ctx.closePath();
      ctx.fill();
    }

    // Built-in terracotta planter bench & swaying ornamental olive bush
    ctx.fillStyle = "#C97A57";
    ctx.beginPath();
    ctx.roundRect(140, floorY - 170, 800, 170, [20, 20, 0, 0]);
    ctx.fill();

    const sway = Math.sin(tSec * 1.6) * 12;
    ctx.strokeStyle = "#5C402E";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(810, floorY - 170);
    ctx.lineTo(810 + sway * 0.5, floorY - 340);
    ctx.stroke();
    ctx.fillStyle = "#567D63";
    ctx.beginPath();
    ctx.arc(810 + sway, floorY - 390, 95, 0, Math.PI * 2);
    ctx.fill();

    // Speckled cream terrazzo floor
    ctx.fillStyle = "#DDD3C2";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "evening_tramway_cobblestone_avenue") {
    // Twilight European cobblestone avenue with warm glowing streetlamps & scrolling steel tram rails
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#101935");
    sky.addColorStop(0.62, "#2D426B");
    sky.addColorStop(1, "#D88C5E");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Overhead tram catenary wire
    ctx.strokeStyle = "rgba(20, 25, 40, 0.7)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(W, 470);
    ctx.stroke();

    // Scrolling cast-iron boulevard streetlamps with warm amber halos
    for (let x = -scroll + 110; x < W + 360; x += 360) {
      ctx.fillStyle = "#1B2230";
      ctx.fillRect(x - 10, 620, 20, floorY - 620);

      const halo = ctx.createRadialGradient(x, 600, 10, x, 600, 155);
      halo.addColorStop(0, "rgba(255, 224, 142, 0.94)");
      halo.addColorStop(0.45, "rgba(255, 182, 84, 0.28)");
      halo.addColorStop(1, "rgba(255, 182, 84, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, 600, 155, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cobblestone avenue & gleaming steel tram rails
    ctx.fillStyle = "#3E4656";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "rgba(255, 218, 156, 0.45)";
    ctx.fillRect(0, floorY + 42, W, 8);
    ctx.fillRect(0, floorY + 112, W, 8);
    return;
  }

  if (sceneId === "minimalist_home_entry_mudroom") {
    // Clean modern apartment mudroom entryway with fluted oak cabinet, brass coat hooks & warm parquet
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F4EFE6");
    wall.addColorStop(1, "#DFD5C5");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Oak peg rail with neatly hung trench coat silhouette (inanimate garment)
    ctx.fillStyle = "#A67B51";
    ctx.fillRect(120, 560, 460, 28);
    for (let hIdx = 0; hIdx < 4; hIdx++) {
      ctx.fillStyle = "#C89D54";
      ctx.beginPath();
      ctx.arc(175 + hIdx * 115, 574, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hung camel coat on first hook swaying subtly
    const coatSway = Math.sin(tSec * 1.2) * 5;
    ctx.fillStyle = "#B8895A";
    ctx.beginPath();
    ctx.moveTo(155, 586);
    ctx.lineTo(205, 586);
    ctx.lineTo(235 + coatSway, 980);
    ctx.lineTo(135 + coatSway, 980);
    ctx.closePath();
    ctx.fill();

    // Fluted oak shoe console on right with small ceramic key dish
    ctx.fillStyle = "#8F6339";
    ctx.beginPath();
    ctx.roundRect(620, floorY - 320, 340, 320, [18, 18, 0, 0]);
    ctx.fill();

    // Warm herringbone oak parquet floor (perfect showcase for non-slip Velvet Rug!)
    ctx.fillStyle = "#A87849";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "rooftop_padel_clubhouse_terrace") {
    // Sunny modern sports clubhouse lounge deck with cedar pergola & chilled citrus water pitcher
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#2B72AD");
    sky.addColorStop(0.65, "#8AC7EB");
    sky.addColorStop(1, "#E8F6FD");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Overhead slatted cedar pergola beams
    ctx.fillStyle = "#6E472B";
    for (let b = 0; b < 6; b++) {
      ctx.fillRect(b * 195, 340, 88, 38);
    }

    // Glass terrace balustrade & lounge side table with sparkling citrus water carafe (0% alcohol!)
    ctx.fillStyle = "rgba(220, 244, 255, 0.34)";
    ctx.fillRect(0, floorY - 260, W, 260);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY - 268, W, 14);

    ctx.fillStyle = "#F8FAFC";
    ctx.beginPath();
    ctx.roundRect(720, floorY - 220, 210, 220, 20);
    ctx.fill();
    // Chilled water pitcher with lemon slice
    ctx.fillStyle = "rgba(156, 230, 250, 0.75)";
    ctx.beginPath();
    ctx.roundRect(795, floorY - 330, 64, 110, 14);
    ctx.fill();
    ctx.fillStyle = "#FACC15";
    ctx.beginPath();
    ctx.arc(827, floorY - 275, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8B6343";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "design_museum_concrete_atrium") {
    // Soaring minimalist architectural museum atrium with scrolling board-formed concrete columns & skylight beams
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#CBD2D9");
    wall.addColorStop(1, "#9AA5B1");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Scrolling monolithic concrete fins & diagonal daylight shafts
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#7B8794";
      ctx.fillRect(x, 320, 74, floorY - 320);

      const ray = ctx.createLinearGradient(x + 74, 340, x + 290, floorY);
      ray.addColorStop(0, "rgba(255, 252, 238, 0.44)");
      ray.addColorStop(1, "rgba(255, 252, 238, 0)");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(x + 74, 340);
      ctx.lineTo(x + 210, 340);
      ctx.lineTo(x + 350, floorY);
      ctx.lineTo(x + 160, floorY);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = "#E4E7EB";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // 16. cozy_autumn_cabin_porch_swing
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#2C3E58");
  sky.addColorStop(0.55, "#C97D4E");
  sky.addColorStop(1, "#F5C678");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Golden autumn pine ridges in the mountain valley
  ctx.fillStyle = "#7C4B2B";
  ctx.beginPath();
  ctx.moveTo(0, 1080);
  ctx.quadraticCurveTo(320, 910, 660, 1040);
  ctx.quadraticCurveTo(890, 1120, W, 980);
  ctx.lineTo(W, floorY);
  ctx.lineTo(0, floorY);
  ctx.closePath();
  ctx.fill();

  // Timber cabin porch posts, roof beam & gently swaying warm porch lantern
  ctx.fillStyle = "#4A2E1B";
  ctx.fillRect(0, 380, W, 68);
  ctx.fillRect(70, 448, 56, floorY - 448);
  ctx.fillRect(W - 126, 448, 56, floorY - 448);
  ctx.fillRect(0, floorY - 210, W, 24);

  const sway = Math.sin(tSec * 1.5) * 14;
  ctx.strokeStyle = "#1E1410";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(810, 448);
  ctx.lineTo(810 + sway, 600);
  ctx.stroke();

  const glow = ctx.createRadialGradient(810 + sway, 635, 8, 810 + sway, 635, 150);
  glow.addColorStop(0, "rgba(255, 224, 138, 0.92)");
  glow.addColorStop(1, "rgba(255, 184, 82, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(810 + sway, 635, 150, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#6B4226";
  ctx.fillRect(0, floorY, W, H - floorY);
}
