/**
 * NUR PAZAR EVERYDAY SCENES — PACK 11 (+16 Secular Commercial Lifestyle Locations -> 192 Total)
 *
 * Strictly 0% religious imagery/text/mosques/Arabic, 0% alcohol, 0% musical instruments,
 * 0% animals/birds, 0% faces/women, 0% crosses/bells. 100% deterministic 60fps cel-shaded
 * Canvas 2D with grounded furniture/architecture flush on floorY and distinct multi-plane parallax.
 */

const W = 1080;
const H = 1920;

export type NurCinemaPack11SceneId =
  | "kyoto_cedar_tea_pavilion_garden"
  | "milan_marble_perfumery_glass_counter"
  | "paris_haussmann_herringbone_parquet_salon"
  | "copenhagen_minimalist_linen_wardrobe_bay"
  | "vienna_brass_lamp_walnut_study_desk"
  | "lisbon_azulejo_sunlit_courtyard_bench"
  | "zurich_modern_glass_train_concourse_lounge"
  | "tokyo_concrete_minimalist_coffee_bar"
  | "stockholm_warm_wool_living_room_rug"
  | "barcelona_terracotta_rooftop_pergola_dusk"
  | "london_savile_oak_menswear_fitting_bay"
  | "florence_travertine_courtyard_loggia_noon"
  | "amsterdam_brick_canal_linden_promenade_walk"
  | "vienna_ringstrasse_limestone_arcade_walk"
  | "geneva_lakeside_cedar_jetty_alps_walk"
  | "seoul_modern_stone_stream_pavilion_walk";

export const NUR_CINEMA_PACK11_SCENES: readonly NurCinemaPack11SceneId[] = [
  "kyoto_cedar_tea_pavilion_garden",
  "milan_marble_perfumery_glass_counter",
  "paris_haussmann_herringbone_parquet_salon",
  "copenhagen_minimalist_linen_wardrobe_bay",
  "vienna_brass_lamp_walnut_study_desk",
  "lisbon_azulejo_sunlit_courtyard_bench",
  "zurich_modern_glass_train_concourse_lounge",
  "tokyo_concrete_minimalist_coffee_bar",
  "stockholm_warm_wool_living_room_rug",
  "barcelona_terracotta_rooftop_pergola_dusk",
  "london_savile_oak_menswear_fitting_bay",
  "florence_travertine_courtyard_loggia_noon",
  "amsterdam_brick_canal_linden_promenade_walk",
  "vienna_ringstrasse_limestone_arcade_walk",
  "geneva_lakeside_cedar_jetty_alps_walk",
  "seoul_modern_stone_stream_pavilion_walk",
] as const;

export function isNurCinemaPack11Scene(id: string): id is NurCinemaPack11SceneId {
  return (NUR_CINEMA_PACK11_SCENES as readonly string[]).includes(id);
}

export function isNurPack11StationaryScene(id: string): boolean {
  return (
    id === "kyoto_cedar_tea_pavilion_garden" ||
    id === "milan_marble_perfumery_glass_counter" ||
    id === "paris_haussmann_herringbone_parquet_salon" ||
    id === "copenhagen_minimalist_linen_wardrobe_bay" ||
    id === "vienna_brass_lamp_walnut_study_desk" ||
    id === "lisbon_azulejo_sunlit_courtyard_bench" ||
    id === "zurich_modern_glass_train_concourse_lounge" ||
    id === "tokyo_concrete_minimalist_coffee_bar" ||
    id === "stockholm_warm_wool_living_room_rug" ||
    id === "barcelona_terracotta_rooftop_pergola_dusk" ||
    id === "london_savile_oak_menswear_fitting_bay" ||
    id === "florence_travertine_courtyard_loggia_noon"
  );
}

export function drawNurCinemaPack11Scene(
  ctx: any,
  sceneId: NurCinemaPack11SceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "kyoto_cedar_tea_pavilion_garden") {
    // Warm hinoki-cedar minimalist veranda framing manicured gravel garden & soft sunlit shoji screen
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#DCE8DC");
    sky.addColorStop(0.65, "#EDF3E8");
    sky.addColorStop(1, "#D6CEBF");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Soft distant manicured garden hedge & maple canopy
    ctx.fillStyle = "#4A6B53";
    ctx.fillRect(0, 920, W, floorY - 920);
    ctx.fillStyle = "#D4CFC4";
    ctx.fillRect(0, 1120, W, floorY - 1120);

    // Translucent shoji sliding screen on left grounded flush on floorY
    ctx.fillStyle = "#F7F3E9";
    ctx.fillRect(60, 520, 320, floorY - 520);
    ctx.strokeStyle = "#A47B51";
    ctx.lineWidth = 10;
    ctx.strokeRect(60, 520, 320, floorY - 520);
    for (let y = 660; y < floorY; y += 140) {
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(380, y);
      ctx.stroke();
    }

    // Grounded hinoki cedar low tea table on right with ceramic teapot
    ctx.fillStyle = "#8C5E36";
    ctx.fillRect(650, floorY - 145, 320, 26);
    ctx.fillRect(678, floorY - 120, 24, 120);
    ctx.fillRect(920, floorY - 120, 24, 120);
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.arc(810, floorY - 170, 28, 0, Math.PI * 2);
    ctx.fill();

    // Warm golden cedar deck planks
    ctx.fillStyle = "#B08457";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "milan_marble_perfumery_glass_counter") {
    // Sleek dark-green Verde Alpi marble boutique counter with brass vitrines & amber 6ml testers
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#122B24");
    wall.addColorStop(1, "#1D4438");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall recessed brass-framed backlit perfumery vitrines
    for (const vx of [110, 620]) {
      ctx.fillStyle = "#265245";
      ctx.fillRect(vx, 540, 340, 540);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 8;
      ctx.strokeRect(vx, 540, 340, 540);
      for (let r = 0; r < 2; r++) {
        const sy = 760 + r * 180;
        ctx.fillStyle = "#D4AF37";
        ctx.fillRect(vx + 20, sy, 300, 8);
        for (let b = 0; b < 3; b++) {
          ctx.fillStyle = "#D97706";
          ctx.fillRect(vx + 68 + b * 86, sy - 58, 22, 58);
          ctx.fillStyle = "#FACC15";
          ctx.fillRect(vx + 70 + b * 86, sy - 72, 18, 14);
        }
      }
    }

    // Grounded Verde Alpi marble tasting counter flush on floorY
    ctx.fillStyle = "#0D241E";
    ctx.fillRect(580, floorY - 240, 410, 240);
    ctx.fillStyle = "#D4AF37";
    ctx.fillRect(580, floorY - 246, 410, 12);

    ctx.fillStyle = "#1E2925";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "paris_haussmann_herringbone_parquet_salon") {
    // Cream molded Haussmann wall paneling, tall sunlit French window & embossed velvet floor runner
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F4F0E8");
    wall.addColorStop(1, "#E5DDD0");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Classic cream wall boiserie molding frames
    ctx.strokeStyle = "#D0C4B0";
    ctx.lineWidth = 6;
    ctx.strokeRect(90, 560, 340, 620);
    ctx.strokeRect(650, 560, 340, 620);

    // Tall sunlit French window center-left
    ctx.fillStyle = "#CBE4F6";
    ctx.fillRect(130, 580, 260, 580);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 10;
    ctx.strokeRect(130, 580, 260, 580);
    ctx.beginPath();
    ctx.moveTo(260, 580);
    ctx.lineTo(260, 1160);
    ctx.stroke();

    // Grounded marble console table on right flush on floorY
    ctx.fillStyle = "#2E2A26";
    ctx.fillRect(700, floorY - 220, 16, 220);
    ctx.fillRect(934, floorY - 220, 16, 220);
    ctx.fillStyle = "#F8F6F2";
    ctx.fillRect(675, floorY - 244, 300, 26);

    // Warm oak herringbone parquet floor + grounded embossed emerald velvet rug
    ctx.fillStyle = "#A47B51";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#12493D";
    ctx.fillRect(150, floorY + 26, 780, 112);
    ctx.strokeStyle = "#E5C17A";
    ctx.lineWidth = 6;
    ctx.strokeRect(172, floorY + 42, 736, 80);
    return;
  }

  if (sceneId === "copenhagen_minimalist_linen_wardrobe_bay") {
    // Bright Danish oak slat-wall dressing alcove with brass coat rail & grounded cedar bench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#ECE7DF");
    wall.addColorStop(1, "#DBD2C5");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Vertical acoustic pale-oak slat wall panel on left
    for (let x = 70; x < 480; x += 28) {
      ctx.fillStyle = "#B8936A";
      ctx.fillRect(x, 520, 16, floorY - 520);
    }

    // Minimalist matte-brass coat rail on right with neatly hung charcoal & camel tailored coats
    ctx.fillStyle = "#D4AF37";
    ctx.fillRect(590, 680, 390, 12);
    ctx.fillStyle = "#334155";
    ctx.fillRect(635, 692, 110, 340);
    ctx.fillStyle = "#9C734B";
    ctx.fillRect(775, 692, 110, 340);

    // Grounded oak dressing bench flush on floorY
    ctx.fillStyle = "#9A744B";
    ctx.fillRect(610, floorY - 155, 360, 28);
    ctx.fillRect(635, floorY - 127, 24, 127);
    ctx.fillRect(920, floorY - 127, 24, 127);

    ctx.fillStyle = "#8C7D6B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "vienna_brass_lamp_walnut_study_desk") {
    // Rich dark walnut European study desk with glowing emerald bankers lamp & vertical bookshelves
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#241B16");
    wall.addColorStop(1, "#3A2B22");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Floor-to-ceiling walnut bookshelves background
    ctx.fillStyle = "#4A3222";
    ctx.fillRect(80, 520, 920, floorY - 520);
    for (let s = 0; s < 3; s++) {
      const sy = 690 + s * 190;
      ctx.fillStyle = "#2E1E14";
      ctx.fillRect(96, sy, 888, 20);
      for (let b = 0; b < 9; b++) {
        ctx.fillStyle = ["#0F766E", "#7C2D12", "#1E3A5F", "#92400E", "#334155"][(s + b) % 5];
        ctx.fillRect(120 + b * 92, sy - 110, 62, 110);
      }
    }

    // Grounded walnut study desk on right with warm emerald-glass desk lamp
    ctx.fillStyle = "#5C3A21";
    ctx.fillRect(580, floorY - 235, 420, 235);
    ctx.fillStyle = "#7C4D2B";
    ctx.fillRect(565, floorY - 255, 450, 24);
    // Warm glow & emerald shade
    const glow = ctx.createRadialGradient(840, floorY - 315, 8, 840, floorY - 315, 130);
    glow.addColorStop(0, "rgba(255, 244, 180, 0.7)");
    glow.addColorStop(1, "rgba(255, 244, 180, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(840, floorY - 315, 130, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#D4AF37";
    ctx.fillRect(834, floorY - 335, 12, 80);
    ctx.fillStyle = "#047857";
    ctx.fillRect(796, floorY - 365, 88, 34);

    ctx.fillStyle = "#2B1E15";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "lisbon_azulejo_sunlit_courtyard_bench") {
    // Sun-drenched geometric cobalt-and-cream ceramic tile courtyard wall & grounded stone bench
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E6091");
    sky.addColorStop(0.55, "#74B4DB");
    sky.addColorStop(1, "#F7E7CE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Cream plaster patio wall with geometric blue-and-white tile wainscot
    ctx.fillStyle = "#F5EFE6";
    ctx.fillRect(0, 740, W, floorY - 740);
    ctx.fillStyle = "#1D4E89";
    ctx.fillRect(0, floorY - 340, W, 340);
    ctx.fillStyle = "#F8FAFC";
    for (let x = 20; x < W; x += 68) {
      for (let y = floorY - 320; y < floorY - 20; y += 68) {
        ctx.fillRect(x, y, 42, 42);
        ctx.fillStyle = "#2563EB";
        ctx.fillRect(x + 12, y + 12, 18, 18);
        ctx.fillStyle = "#F8FAFC";
      }
    }

    // Grounded carved limestone garden bench on right flush on floorY
    ctx.fillStyle = "#D6CEC2";
    ctx.fillRect(610, floorY - 155, 360, 32);
    ctx.fillRect(645, floorY - 123, 44, 123);
    ctx.fillRect(890, floorY - 123, 44, 123);

    ctx.fillStyle = "#B8A894";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "zurich_modern_glass_train_concourse_lounge") {
    // Bright Swiss architectural steel-and-glass terminal lounge with warm oak slats & travel bench
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#3A7CA5");
    sky.addColorStop(0.6, "#B9D7EA");
    sky.addColorStop(1, "#E8F1F5");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Crisp architectural steel mullion glass curtain wall
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 10;
    for (let x = 140; x < W; x += 220) {
      ctx.beginPath();
      ctx.moveTo(x, 480);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 820);
    ctx.lineTo(W, 820);
    ctx.stroke();

    // Sleek Swiss airport/train waiting bench + matte charcoal carry-on flush on floorY
    ctx.fillStyle = "#334155";
    ctx.fillRect(610, floorY - 140, 360, 26);
    ctx.fillRect(645, floorY - 114, 18, 114);
    ctx.fillRect(920, floorY - 114, 18, 114);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(500, floorY - 168, 86, 168);
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 5;
    ctx.strokeRect(528, floorY - 228, 30, 60);

    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "tokyo_concrete_minimalist_coffee_bar") {
    // Architectural smooth concrete pour-over coffee counter with warm oak shelving & copper kettle
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#CBD5E1");
    wall.addColorStop(1, "#94A3B8");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Concrete architectural tie-rod dimples
    ctx.fillStyle = "#64748B";
    for (let x = 120; x < W; x += 220) {
      for (let y = 580; y < 1100; y += 220) {
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating warm oak display shelf & minimalist coffee canisters
    ctx.fillStyle = "#B08457";
    ctx.fillRect(610, 740, 360, 20);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = "#334155";
      ctx.fillRect(655 + k * 96, 668, 52, 72);
    }

    // Grounded raw-concrete pour-over bar counter flush on floorY with copper kettle
    ctx.fillStyle = "#64748B";
    ctx.fillRect(590, floorY - 245, 410, 245);
    ctx.fillStyle = "#B45309";
    ctx.fillRect(760, floorY - 305, 68, 60);

    ctx.fillStyle = "#475569";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "stockholm_warm_wool_living_room_rug") {
    // Cozy Nordic living room with cream plaster wall, ribbed oak credenza & burgundy velvet rug
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#F3ECE2");
    wall.addColorStop(1, "#E2D7C7");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Warm sunlit arched floor lamp on left grounded flush on floorY
    ctx.fillStyle = "#334155";
    ctx.fillRect(156, floorY - 460, 12, 460);
    ctx.fillStyle = "#FEF3C7";
    ctx.beginPath();
    ctx.arc(162, floorY - 472, 46, 0, Math.PI * 2);
    ctx.fill();

    // Ribbed oak Scandinavian credenza flush on floorY on right
    ctx.fillStyle = "#A47B51";
    ctx.fillRect(580, floorY - 220, 410, 220);
    ctx.fillStyle = "#7D5835";
    for (let x = 602; x < 970; x += 24) {
      ctx.fillRect(x, floorY - 200, 8, 175);
    }

    // Pale ash flooring + grounded embossed burgundy velvet rug
    ctx.fillStyle = "#C2A88B";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#6B1D2A";
    ctx.fillRect(140, floorY + 26, 790, 114);
    ctx.strokeStyle = "#E5C17A";
    ctx.lineWidth = 6;
    ctx.strokeRect(164, floorY + 42, 742, 82);
    return;
  }

  if (sceneId === "barcelona_terracotta_rooftop_pergola_dusk") {
    // Warm terracotta rooftop terrace with timber pergola slats & golden evening city skyline
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E293B");
    sky.addColorStop(0.55, "#9A5B4B");
    sky.addColorStop(1, "#F4B982");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Overhead timber pergola roof slats
    ctx.fillStyle = "#4A2C1A";
    ctx.fillRect(0, 500, W, 34);
    for (let x = 60; x < W; x += 130) {
      ctx.fillRect(x, 480, 46, 22);
    }
    ctx.fillRect(920, 534, 44, floorY - 534);

    // Low terracotta parapet wall flush on floorY
    ctx.fillStyle = "#A95238";
    ctx.fillRect(0, floorY - 190, W, 190);
    ctx.fillStyle = "#C97A57";
    ctx.fillRect(0, floorY - 210, W, 24);

    ctx.fillStyle = "#7C3E2A";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "london_savile_oak_menswear_fitting_bay") {
    // Classic bespoke oak-paneled menswear dressing alcove with brass rail & full-length mirror
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2C231D");
    wall.addColorStop(1, "#433429");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Tall brass-framed fitting mirror left-center flush on floorY
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(110, 560, 290, floorY - 560);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 14;
    ctx.strokeRect(110, 560, 290, floorY - 560);

    // Bespoke oak suit cabinet & velvet ottoman on right flush on floorY
    ctx.fillStyle = "#5C402C";
    ctx.fillRect(620, 560, 360, floorY - 560);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(655, 640, 120, 380);
    ctx.fillStyle = "#334155";
    ctx.fillRect(805, 640, 120, 380);
    ctx.fillStyle = "#145345";
    ctx.fillRect(640, floorY - 120, 320, 120);

    ctx.fillStyle = "#36261B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "florence_travertine_courtyard_loggia_noon") {
    // Sun-drenched Italian travertine columns, vaulted limestone loggia & diagonal noon sunbeams
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#2563A6");
    sky.addColorStop(0.65, "#93C5FD");
    sky.addColorStop(1, "#F5ECD9");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Pale Italian travertine stone arcade columns & round Renaissance arches
    ctx.fillStyle = "#E5DAC8";
    ctx.fillRect(0, 620, W, 190);
    for (const cx of [140, 540, 940]) {
      ctx.fillStyle = "#D6C7B2";
      ctx.fillRect(cx - 38, 790, 76, floorY - 790);
      ctx.fillStyle = "#C3B29B";
      ctx.fillRect(cx - 52, 760, 104, 34);
      ctx.fillRect(cx - 48, floorY - 32, 96, 32);
    }

    // Soft warm noon sunbeams angling diagonally across floor
    const beam = ctx.createLinearGradient(200, 680, 820, floorY);
    beam.addColorStop(0, "rgba(255, 248, 220, 0.24)");
    beam.addColorStop(1, "rgba(255, 248, 220, 0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(220, 790);
    ctx.lineTo(520, 790);
    ctx.lineTo(860, floorY);
    ctx.lineTo(480, floorY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#B8A894";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 4 SCROLLING WALKING SCENES (SMOOTH PARALLAX, ZERO MODULO JUMPS)
  // ═══════════════════════════════════════════════════════════════════════════

  if (sceneId === "amsterdam_brick_canal_linden_promenade_walk") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#2B5B84");
    sky.addColorStop(0.65, "#96C4E0");
    sky.addColorStop(1, "#E8F1F8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Calm blue canal band
    ctx.fillStyle = "#2A6F97";
    ctx.fillRect(0, 1110, W, floorY - 1110);

    // Scrolling Dutch red-and-ochre gabled canal facades + cast-iron quay rail (2-facade period = 720px)
    const facadeScroll = ((cameraWorldX % 720) + 720) % 720;
    for (let i = -1; i <= 5; i++) {
      const hx = i * 360 - facadeScroll + 80;
      if (hx > W + 120 || hx < -360) continue;
      const parity = Math.abs(i) % 2;
      ctx.fillStyle = parity === 0 ? "#8C4A3B" : "#4A5568";
      ctx.fillRect(hx, 760, 260, 360);
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(hx + 34, 830, 56, 86);
      ctx.fillRect(hx + 162, 830, 56, 86);
      // Green linden canopy swaying gently (wrap-invariant phase)
      const sway = Math.sin(tSec * 1.4 + parity * Math.PI) * 6;
      ctx.fillStyle = "#2D6A4F";
      ctx.beginPath();
      ctx.arc(hx + 220 + sway, floorY - 360, 92, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, floorY - 175, W, 12);
    for (let i = -1; i <= 4; i++) {
      const rx = i * 360 - scroll + 120;
      ctx.fillRect(rx, floorY - 175, 16, 175);
    }

    ctx.fillStyle = "#645A52";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "vienna_ringstrasse_limestone_arcade_walk") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E3A5F");
    sky.addColorStop(0.62, "#7CA5C8");
    sky.addColorStop(1, "#F5E6CC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Grand Viennese pale-limestone boulevard arcade pillars scrolling cleanly
    ctx.fillStyle = "#E5DDD0";
    ctx.fillRect(0, 640, W, 140);
    const lampHaloA = 0.22 + 0.08 * Math.sin(tSec * 2.0);
    for (let i = -1; i <= 4; i++) {
      const px = i * 360 - scroll + 140;
      ctx.fillStyle = "#D6CBB8";
      ctx.fillRect(px, 760, 74, floorY - 760);
      // Warm glass globe street lamp mounted to pillar with soft breathing halo
      ctx.fillStyle = `rgba(254, 240, 138, ${lampHaloA.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px + 96, 940, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(px + 96, 940, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#6B7280";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "geneva_lakeside_cedar_jetty_alps_walk") {
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1B4965");
    sky.addColorStop(0.6, "#7CC6FE");
    sky.addColorStop(1, "#E0F2FE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant snow-dusted Alpine peaks across Lake Geneva
    ctx.fillStyle = "#64748B";
    ctx.beginPath();
    ctx.moveTo(0, 1080);
    ctx.lineTo(260, 820);
    ctx.lineTo(540, 960);
    ctx.lineTo(840, 780);
    ctx.lineTo(W, 920);
    ctx.lineTo(W, 1080);
    ctx.closePath();
    ctx.fill();

    // Sparkling lake water band with gentle animated shimmer
    ctx.fillStyle = "#0284C7";
    ctx.fillRect(0, 1080, W, floorY - 1080);
    ctx.fillStyle = "rgba(224, 242, 254, 0.28)";
    for (let r = 0; r < 8; r++) {
      const rx = 50 + r * 128 + Math.sin(tSec * 1.45 + r * 1.2) * 16;
      ctx.fillRect(rx, 1106 + (r % 3) * 34, 62, 4);
    }

    // Scrolling cedar pier posts & horizontal safety rail
    ctx.fillStyle = "#9C6644";
    ctx.fillRect(0, floorY - 190, W, 18);
    for (let i = -1; i <= 4; i++) {
      const px = i * 360 - scroll + 150;
      ctx.fillStyle = "#7C4D2B";
      ctx.fillRect(px, floorY - 205, 28, 205);
    }

    ctx.fillStyle = "#6E4326";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // Default Pack 11 fallback: seoul_modern_stone_stream_pavilion_walk
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, "#0F172A");
  sky.addColorStop(0.58, "#334155");
  sky.addColorStop(1, "#94A3B8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, floorY);

  // Contemporary urban stream water reflection & warm recessed LED stone curb
  ctx.fillStyle = "#1E3A5F";
  ctx.fillRect(0, 1140, W, floorY - 1140);
  ctx.fillStyle = "rgba(253, 230, 138, 0.22)";
  for (let r = 0; r < 8; r++) {
    const rx = 45 + r * 130 + Math.sin(tSec * 1.55 + r * 1.15) * 15;
    ctx.fillRect(rx, 1165 + (r % 3) * 24, 58, 3.5);
  }
  ctx.fillStyle = "#FDE68A";
  ctx.fillRect(0, floorY - 18, W, 10);

  // Scrolling sleek granite retaining blocks & architectural steel light columns
  for (let i = -1; i <= 4; i++) {
    const bx = i * 360 - scroll + 120;
    ctx.fillStyle = "#475569";
    ctx.fillRect(bx, floorY - 260, 26, 260);
    ctx.fillStyle = "#FEF3C7";
    ctx.fillRect(bx + 6, floorY - 245, 14, 48);
  }

  ctx.fillStyle = "#334155";
  ctx.fillRect(0, floorY, W, H - floorY);
}
