/**
 * NUR PAZAR EXTENDED EVERYDAY SCENES (+182 Secular Lifestyle Locations -> 192 Total)
 * & 9 SCENT-WORLD 2.5D MACRO BACKDROPS (for Al-Rehab 6ml & Velvet Rug)
 *
 * Strictly 0% religious imagery/text/mosques. 100% deterministic 60fps cel-shaded Canvas 2D.
 */

import {
  drawNurCinemaPack2Scene,
  isNurCinemaPack2Scene,
  isNurPack2StationaryScene,
  NUR_CINEMA_PACK2_SCENES,
  type NurCinemaPack2SceneId,
} from "./nur-pazar-scenes-pack2";
import {
  drawNurCinemaPack3Scene,
  isNurCinemaPack3Scene,
  isNurPack3StationaryScene,
  NUR_CINEMA_PACK3_SCENES,
  type NurCinemaPack3SceneId,
} from "./nur-pazar-scenes-pack3";
import {
  drawNurCinemaPack4Scene,
  isNurCinemaPack4Scene,
  isNurPack4StationaryScene,
  NUR_CINEMA_PACK4_SCENES,
  type NurCinemaPack4SceneId,
} from "./nur-pazar-scenes-pack4";
import {
  drawNurCinemaPack5Scene,
  isNurCinemaPack5Scene,
  isNurPack5StationaryScene,
  NUR_CINEMA_PACK5_SCENES,
  type NurCinemaPack5SceneId,
} from "./nur-pazar-scenes-pack5";
import {
  drawNurCinemaPack6Scene,
  isNurCinemaPack6Scene,
  isNurPack6StationaryScene,
  NUR_CINEMA_PACK6_SCENES,
  type NurCinemaPack6SceneId,
} from "./nur-pazar-scenes-pack6";
import {
  drawNurCinemaPack7Scene,
  isNurCinemaPack7Scene,
  isNurPack7StationaryScene,
  NUR_CINEMA_PACK7_SCENES,
  type NurCinemaPack7SceneId,
} from "./nur-pazar-scenes-pack7";
import {
  drawNurCinemaPack8Scene,
  isNurCinemaPack8Scene,
  isNurPack8StationaryScene,
  NUR_CINEMA_PACK8_SCENES,
  type NurCinemaPack8SceneId,
} from "./nur-pazar-scenes-pack8";
import {
  drawNurCinemaPack9Scene,
  isNurCinemaPack9Scene,
  isNurPack9StationaryScene,
  NUR_CINEMA_PACK9_SCENES,
  type NurCinemaPack9SceneId,
} from "./nur-pazar-scenes-pack9";
import {
  drawNurCinemaPack10Scene,
  isNurCinemaPack10Scene,
  isNurPack10StationaryScene,
  NUR_CINEMA_PACK10_SCENES,
  type NurCinemaPack10SceneId,
} from "./nur-pazar-scenes-pack10";
import {
  drawNurCinemaPack11Scene,
  isNurCinemaPack11Scene,
  isNurPack11StationaryScene,
  NUR_CINEMA_PACK11_SCENES,
  type NurCinemaPack11SceneId,
} from "./nur-pazar-scenes-pack11";
import {
  drawNurCinemaPack12Scene,
  isNurCinemaPack12Scene,
  isNurPack12StationaryScene,
  NUR_CINEMA_PACK12_SCENES,
  type NurCinemaPack12SceneId,
} from "./nur-pazar-scenes-pack12";
import {
  drawNurCinemaPack13Scene,
  isNurCinemaPack13Scene,
  isNurPack13StationaryScene,
  NUR_CINEMA_PACK13_SCENES,
  type NurCinemaPack13SceneId,
} from "./nur-pazar-scenes-pack13";
import {
  drawNurCinemaPack14Scene,
  isNurCinemaPack14Scene,
  isNurPack14StationaryScene,
  NUR_CINEMA_PACK14_SCENES,
  type NurCinemaPack14SceneId,
} from "./nur-pazar-scenes-pack14";

export {
  NUR_CINEMA_PACK2_SCENES,
  NUR_CINEMA_PACK3_SCENES,
  NUR_CINEMA_PACK4_SCENES,
  NUR_CINEMA_PACK5_SCENES,
  NUR_CINEMA_PACK6_SCENES,
  NUR_CINEMA_PACK7_SCENES,
  NUR_CINEMA_PACK8_SCENES,
  NUR_CINEMA_PACK9_SCENES,
  NUR_CINEMA_PACK10_SCENES,
  NUR_CINEMA_PACK11_SCENES,
  NUR_CINEMA_PACK12_SCENES,
  NUR_CINEMA_PACK13_SCENES,
  NUR_CINEMA_PACK14_SCENES,
  type NurCinemaPack2SceneId,
  type NurCinemaPack3SceneId,
  type NurCinemaPack4SceneId,
  type NurCinemaPack5SceneId,
  type NurCinemaPack6SceneId,
  type NurCinemaPack7SceneId,
  type NurCinemaPack8SceneId,
  type NurCinemaPack9SceneId,
  type NurCinemaPack10SceneId,
  type NurCinemaPack11SceneId,
  type NurCinemaPack12SceneId,
  type NurCinemaPack13SceneId,
  type NurCinemaPack14SceneId,
};

const W = 1080;
const H = 1920;

export type NurCinemaExtendedSceneId =
  | "gym_locker_refresh"
  | "airport_travel_bag"
  | "evening_dinner_terrace"
  | "metro_morning_rush"
  | "barbershop_fresh_cut"
  | "cozy_winter_coat_pocket"
  | "unboxing_courier_doorstep"
  | "weekend_roadtrip_highway"
  | "coffee_roastery_counter"
  | "city_tram_stop_morning"
  | "rooftop_sunset_lounge"
  | "modern_bookstore_aisle"
  | "hotel_lobby_check_in"
  | "seaside_promenade_breeze"
  | "coworking_glass_studio"
  | "autumn_park_bench"
  | "underground_garage_car"
  | "minimalist_wardrobe_room"
  | "weekend_mountain_chalet"
  | "gift_wrapping_atelier"
  | NurCinemaPack2SceneId
  | NurCinemaPack3SceneId
  | NurCinemaPack4SceneId
  | NurCinemaPack5SceneId
  | NurCinemaPack6SceneId
  | NurCinemaPack7SceneId
  | NurCinemaPack8SceneId
  | NurCinemaPack9SceneId
  | NurCinemaPack10SceneId
  | NurCinemaPack11SceneId
  | NurCinemaPack12SceneId
  | NurCinemaPack13SceneId
  | NurCinemaPack14SceneId;

export const EXTENDED_NUR_CINEMA_SCENES: readonly NurCinemaExtendedSceneId[] = [
  "gym_locker_refresh",
  "airport_travel_bag",
  "evening_dinner_terrace",
  "metro_morning_rush",
  "barbershop_fresh_cut",
  "cozy_winter_coat_pocket",
  "unboxing_courier_doorstep",
  "weekend_roadtrip_highway",
  "coffee_roastery_counter",
  "city_tram_stop_morning",
  "rooftop_sunset_lounge",
  "modern_bookstore_aisle",
  "hotel_lobby_check_in",
  "seaside_promenade_breeze",
  "coworking_glass_studio",
  "autumn_park_bench",
  "underground_garage_car",
  "minimalist_wardrobe_room",
  "weekend_mountain_chalet",
  "gift_wrapping_atelier",
  ...NUR_CINEMA_PACK2_SCENES,
  ...NUR_CINEMA_PACK3_SCENES,
  ...NUR_CINEMA_PACK4_SCENES,
  ...NUR_CINEMA_PACK5_SCENES,
  ...NUR_CINEMA_PACK6_SCENES,
  ...NUR_CINEMA_PACK7_SCENES,
  ...NUR_CINEMA_PACK8_SCENES,
  ...NUR_CINEMA_PACK9_SCENES,
  ...NUR_CINEMA_PACK10_SCENES,
  ...NUR_CINEMA_PACK11_SCENES,
  ...NUR_CINEMA_PACK12_SCENES,
  ...NUR_CINEMA_PACK13_SCENES,
  ...NUR_CINEMA_PACK14_SCENES,
] as const;

export type NurCinemaExtendedActionId =
  | "zip_backpack_drop_6ml"
  | "open_parcel_smile_nod"
  | "pour_rain_coat_shake"
  | "desk_stretch_midday_boost"
  | "car_mirror_glance_confident"
  | "rug_corner_silicone_zoom_flip"
  | "cart_tap_minus2_drop"
  | "compare_two_bottles_scale"
  | "cuff_adjust_golden_scent_check"
  | "pocket_pat_featherlight_smile"
  | "fold_velvet_rug_compact_bag"
  | "trio_gift_tray_minus4_reveal"
  | "amber_drop_oil_viscosity_tilt"
  | "desk_organizer_6ml_stand_place"
  | "velvet_rug_embossed_pile_touch"
  | "courier_preview_checkmark_nod"
  | "pulse_point_neck_rollon_glide"
  | "velvet_rug_corner_grip_test"
  | "coat_pocket_6ml_quick_draw"
  | "gift_ribbon_duo_box_tie"
  | "luggage_zip_6ml_travel_tuck"
  | "velvet_rug_fold_edge_showcase"
  | "wrist_pulse_tap_scent_bloom"
  | "duo_gift_bag_premium_handover"
  | "wrist_dab_scent_trail_wave"
  | "travel_dopp_kit_6ml_tuck"
  | "velvet_rug_plush_press_rebound"
  | "three_bottle_gift_fan_display"
  | "car_console_6ml_pocket_stash"
  | "velvet_rug_anti_slip_backing_flip"
  | "jacket_lapel_scent_trail_check"
  | "unbox_nur_pazar_courier_parcel"
  | "collar_point_6ml_touch_refresh"
  | "gift_velvet_pouch_6ml_drawstring_pull"
  | "velvet_rug_unroll_floor_smooth_glide"
  | "pair_two_oils_side_by_side_compare";

export const EXTENDED_NUR_CINEMA_ACTIONS: readonly NurCinemaExtendedActionId[] = [
  "zip_backpack_drop_6ml",
  "open_parcel_smile_nod",
  "pour_rain_coat_shake",
  "desk_stretch_midday_boost",
  "car_mirror_glance_confident",
  "rug_corner_silicone_zoom_flip",
  "cart_tap_minus2_drop",
  "compare_two_bottles_scale",
  "cuff_adjust_golden_scent_check",
  "pocket_pat_featherlight_smile",
  "fold_velvet_rug_compact_bag",
  "trio_gift_tray_minus4_reveal",
  "amber_drop_oil_viscosity_tilt",
  "desk_organizer_6ml_stand_place",
  "velvet_rug_embossed_pile_touch",
  "courier_preview_checkmark_nod",
  "pulse_point_neck_rollon_glide",
  "velvet_rug_corner_grip_test",
  "coat_pocket_6ml_quick_draw",
  "gift_ribbon_duo_box_tie",
  "luggage_zip_6ml_travel_tuck",
  "velvet_rug_fold_edge_showcase",
  "wrist_pulse_tap_scent_bloom",
  "duo_gift_bag_premium_handover",
  "wrist_dab_scent_trail_wave",
  "travel_dopp_kit_6ml_tuck",
  "velvet_rug_plush_press_rebound",
  "three_bottle_gift_fan_display",
  "car_console_6ml_pocket_stash",
  "velvet_rug_anti_slip_backing_flip",
  "jacket_lapel_scent_trail_check",
  "unbox_nur_pazar_courier_parcel",
  "collar_point_6ml_touch_refresh",
  "gift_velvet_pouch_6ml_drawstring_pull",
  "velvet_rug_unroll_floor_smooth_glide",
  "pair_two_oils_side_by_side_compare",
] as const;

export function isExtendedNurScene(id: string): id is NurCinemaExtendedSceneId {
  return (EXTENDED_NUR_CINEMA_SCENES as readonly string[]).includes(id);
}

export function isExtendedNurStationaryScene(id: string): boolean {
  if (isNurPack2StationaryScene(id)) return true;
  if (isNurPack3StationaryScene(id)) return true;
  if (isNurPack4StationaryScene(id)) return true;
  if (isNurPack5StationaryScene(id)) return true;
  if (isNurPack6StationaryScene(id)) return true;
  if (isNurPack7StationaryScene(id)) return true;
  if (isNurPack8StationaryScene(id)) return true;
  if (isNurPack9StationaryScene(id)) return true;
  if (isNurPack10StationaryScene(id)) return true;
  if (isNurPack11StationaryScene(id)) return true;
  if (isNurPack12StationaryScene(id)) return true;
  if (isNurPack13StationaryScene(id)) return true;
  if (isNurPack14StationaryScene(id)) return true;
  return (
    id === "gym_locker_refresh" ||
    id === "barbershop_fresh_cut" ||
    id === "unboxing_courier_doorstep" ||
    id === "evening_dinner_terrace" ||
    id === "coffee_roastery_counter" ||
    id === "rooftop_sunset_lounge" ||
    id === "hotel_lobby_check_in" ||
    id === "coworking_glass_studio" ||
    id === "minimalist_wardrobe_room" ||
    id === "weekend_mountain_chalet" ||
    id === "gift_wrapping_atelier"
  );
}

function seeded01(seed: number, i: number): number {
  let x = (seed ^ Math.imul(i + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 2246822519) >>> 0;
  x = Math.imul(x ^ (x >>> 13), 3266489917) >>> 0;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

export function drawExtendedNurCinemaScene(
  ctx: any,
  sceneId: NurCinemaExtendedSceneId,
  floorY: number,
  cameraWorldX: number,
  tSec: number,
): void {
  if (isNurCinemaPack2Scene(sceneId)) {
    drawNurCinemaPack2Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack3Scene(sceneId)) {
    drawNurCinemaPack3Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack4Scene(sceneId)) {
    drawNurCinemaPack4Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack5Scene(sceneId)) {
    drawNurCinemaPack5Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack6Scene(sceneId)) {
    drawNurCinemaPack6Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack7Scene(sceneId)) {
    drawNurCinemaPack7Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack8Scene(sceneId)) {
    drawNurCinemaPack8Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack9Scene(sceneId)) {
    drawNurCinemaPack9Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack10Scene(sceneId)) {
    drawNurCinemaPack10Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack11Scene(sceneId)) {
    drawNurCinemaPack11Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack12Scene(sceneId)) {
    drawNurCinemaPack12Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack13Scene(sceneId)) {
    drawNurCinemaPack13Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  if (isNurCinemaPack14Scene(sceneId)) {
    drawNurCinemaPack14Scene(ctx, sceneId, floorY, cameraWorldX, tSec);
    return;
  }
  const scroll = ((cameraWorldX % 360) + 360) % 360;

  if (sceneId === "gym_locker_refresh") {
    // Clean modern fitness locker room with slate steel lockers & warm oak bench
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#1E293B");
    wall.addColorStop(1, "#334155");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Steel locker doors
    for (let i = 0; i < 5; i++) {
      const lx = 60 + i * 195;
      ctx.fillStyle = i % 2 === 0 ? "#475569" : "#3E4C5E";
      ctx.fillRect(lx, 360, 178, 920);
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 6;
      ctx.strokeRect(lx, 360, 178, 920);
      // Vent slats
      ctx.fillStyle = "#1E293B";
      for (let v = 0; v < 4; v++) ctx.fillRect(lx + 34, 420 + v * 20, 110, 8);
    }

    // Wooden bench & tiled floor
    ctx.fillStyle = "#B47B48";
    ctx.fillRect(90, floorY - 125, W - 180, 34);
    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "airport_travel_bag") {
    // Bright glass airport terminal overlooking runway twilight (6ml passes cabin bag check!)
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1C2E4A");
    sky.addColorStop(0.55, "#4E79A7");
    sky.addColorStop(1, "#F3C68F");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Terminal glass mullions scrolling seamlessly with exact 270px tile period
    const mullionScroll = ((cameraWorldX % 270) + 270) % 270;
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 14;
    for (let x = -mullionScroll; x < W + 270; x += 270) {
      ctx.beginPath();
      ctx.moveTo(x, 220);
      ctx.lineTo(x, floorY);
      ctx.stroke();
    }
    ctx.fillStyle = "#CBD5E1";
    ctx.fillRect(0, floorY, W, H - floorY);
    // Floor reflection strips
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (let x = -mullionScroll; x < W + 270; x += 270) {
      ctx.fillRect(x + 20, floorY + 24, 120, 16);
    }
    return;
  }

  if (sceneId === "evening_dinner_terrace") {
    // Warm modern rooftop terrace with string amber bulbs (0% alcohol bottles, clean cafe vibes)
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#161B33");
    sky.addColorStop(0.65, "#3B2D4A");
    sky.addColorStop(1, "#8A564C");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm terrace string lights
    ctx.strokeStyle = "#1F1A24";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 460);
    ctx.quadraticCurveTo(W * 0.5, 590, W, 450);
    ctx.stroke();

    for (let i = 1; i <= 7; i++) {
      const u = i / 8;
      const bx = u * W;
      const by = 458 + Math.sin(u * Math.PI) * 118 + Math.sin(tSec * 1.3 + i * 0.7) * 3;
      const bulbPulse = 0.86 + 0.14 * Math.sin(tSec * 2.6 + i * 1.3);
      const glow = ctx.createRadialGradient(bx, by, 4, bx, by, 54 * bulbPulse);
      glow.addColorStop(0, `rgba(255, 226, 146, ${(0.92 * bulbPulse).toFixed(3)})`);
      glow.addColorStop(1, "rgba(255, 198, 96, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, 54 * bulbPulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wooden terrace railing & deck
    ctx.fillStyle = "#422E26";
    ctx.fillRect(0, floorY - 210, W, 22);
    ctx.fillStyle = "#5B3E31";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "metro_morning_rush") {
    // Crisp modern metro station platform with geometric ceramic tiles & moving train blur
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(0, 0, W, floorY);
    ctx.fillStyle = "#1E3A5F";
    ctx.fillRect(0, 440, W, 86);

    // Subway tiled pillars scrolling cleanly
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(x + 40, 260, 88, floorY - 260);
    }

    // Yellow safety line on platform floor
    ctx.fillStyle = "#64748B";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(0, floorY + 26, W, 22);
    return;
  }

  if (sceneId === "barbershop_fresh_cut") {
    // Warm modern men's barbershop studio with large lit mirror & walnut counter
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, "#241D1B");
    bg.addColorStop(1, "#40312B");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, floorY);

    // Tall backlit mirror frame
    ctx.fillStyle = "#F5E8D0";
    ctx.beginPath();
    ctx.roundRect(210, 420, 660, 720, 26);
    ctx.fill();
    ctx.fillStyle = "#C7D7E2";
    ctx.beginPath();
    ctx.roundRect(232, 442, 616, 676, 18);
    ctx.fill();

    // Walnut shelf & warm herringbone floor
    ctx.fillStyle = "#5A3B28";
    ctx.fillRect(140, 1175, 800, 42);
    ctx.fillStyle = "#7D563B";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "cozy_winter_coat_pocket") {
    // Crisp winter European avenue with softly falling snow & warm shopfront glow
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#24344D");
    sky.addColorStop(0.65, "#6985A3");
    sky.addColorStop(1, "#D8E4EE");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Warm amber boutique windows in background
    for (let x = -scroll; x < W + 360; x += 360) {
      ctx.fillStyle = "#3E4C5E";
      ctx.fillRect(x, 620, 320, floorY - 620);
      ctx.fillStyle = "#F7CB7C";
      ctx.fillRect(x + 42, 740, 236, 460);
    }

    // Soft snow flakes (padded horizontal wrap + breeze sway + smooth C∞ sin^2 vertical fade = 0% 60fps wrap pop)
    for (let i = 0; i < 36; i++) {
      const yPhase = ((seeded01(19, i * 2 + 1) + (tSec * (55 + (i % 4) * 18)) / (floorY + 30)) % 1 + 1) % 1;
      const sx =
        (((seeded01(19, i * 2) * (W + 40) - tSec * 30 + Math.sin(tSec * 1.4 + i) * 14) % (W + 40)) + (W + 40)) %
          (W + 40) -
        20;
      const sy = yPhase * (floorY + 30) - 15;
      const sFade = Math.sin(yPhase * Math.PI);
      const edgeFade = sFade * sFade;
      ctx.fillStyle = `rgba(255,255,255,${(0.72 * edgeFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "unboxing_courier_doorstep") {
    // Bright sunlit apartment entrance & warm wooden door — courier parcel with Preview option!
    const bg = ctx.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, "#EFE5D8");
    bg.addColorStop(1, "#D7C4AE");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, floorY);

    // Solid oak entry door
    ctx.fillStyle = "#6F4A31";
    ctx.fillRect(280, 440, 520, floorY - 440);
    ctx.strokeStyle = "#4B301E";
    ctx.lineWidth = 10;
    ctx.strokeRect(320, 500, 440, 420);
    ctx.strokeRect(320, 960, 440, 440);

    // Brass handle & welcome mat
    ctx.fillStyle = "#E5B95C";
    ctx.beginPath();
    ctx.arc(740, 1020, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#9A846F";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#5B4636";
    ctx.fillRect(300, floorY + 24, 480, 96);
    return;
  }

  if (sceneId === "weekend_roadtrip_highway") {
    // Sunlit scenic highway vista with passing mountain silhouettes
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E4470");
    sky.addColorStop(0.55, "#6CA6CD");
    sky.addColorStop(1, "#FCE1B4");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Rolling hills
    ctx.fillStyle = "#3E6B5C";
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    for (let x = 0; x <= W; x += 120) {
      ctx.lineTo(x, floorY - 190 - Math.sin((x + cameraWorldX * 0.25) * 0.005) * 90);
    }
    ctx.lineTo(W, floorY);
    ctx.closePath();
    ctx.fill();

    // Clean asphalt road & scrolling dashed road stripe
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "#F8FAFC";
    for (let x = -scroll; x < W + 360; x += 180) {
      ctx.fillRect(x, floorY + 90, 90, 14);
    }
    return;
  }

  if (sceneId === "coffee_roastery_counter") {
    // Warm artisan espresso bar with copper pendant lights, brick backsplash & marble counter
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2B1E19");
    wall.addColorStop(1, "#4D3429");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // 3 glowing copper pendant lamps with gentle ambient shimmer
    for (let i = 0; i < 3; i++) {
      const lx = 210 + i * 330;
      const sway = Math.sin(tSec * 1.05 + i * 1.6) * 4;
      const lampPulse = 0.88 + 0.12 * Math.sin(tSec * 2.1 + i * 1.4);
      ctx.strokeStyle = "#18100C";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx + sway, 480);
      ctx.stroke();

      const glow = ctx.createRadialGradient(lx + sway, 540, 18, lx + sway, 540, 210 * lampPulse);
      glow.addColorStop(0, `rgba(255, 224, 152, ${(0.72 * lampPulse).toFixed(3)})`);
      glow.addColorStop(1, "rgba(255, 224, 152, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx + sway, 540, 210 * lampPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#C97D45";
      ctx.beginPath();
      ctx.arc(lx + sway, 520, 62, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Walnut shelves & espresso machine silhouette + rising steam
    ctx.fillStyle = "#3A241A";
    ctx.fillRect(80, 740, W - 160, 28);
    ctx.fillStyle = "#94A3B8";
    ctx.fillRect(160, floorY - 340, 270, 220);
    ctx.strokeStyle = "rgba(255, 246, 232, 0.42)";
    ctx.lineWidth = 8;
    for (let s = 0; s < 3; s++) {
      const sx = 240 + s * 46;
      const wave = Math.sin(tSec * 2.2 + s) * 18;
      ctx.beginPath();
      ctx.moveTo(sx, floorY - 350);
      ctx.quadraticCurveTo(sx + wave, floorY - 430, sx - wave, floorY - 520);
      ctx.stroke();
    }

    // Cream marble bar counter & warm oak floor
    ctx.fillStyle = "#EFE6D8";
    ctx.fillRect(0, floorY - 120, W, 120);
    ctx.fillStyle = "#7D5438";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "city_tram_stop_morning") {
    // Bright European morning avenue with glass tram shelter & passing golden tram silhouette
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#386896");
    sky.addColorStop(0.6, "#93C2DE");
    sky.addColorStop(1, "#FBE0B4");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Classic European pastel building facades scrolling seamlessly (4-facade period = 1280px)
    const facades = ["#E8D5C4", "#D8C2B0", "#CBD8E2", "#E4CEB5"];
    const bldScroll = (((cameraWorldX * 0.6) % 1280) + 1280) % 1280;
    for (let i = -1; i < 9; i++) {
      const bx = i * 320 - bldScroll;
      if (bx > W + 40 || bx < -340) continue;
      ctx.fillStyle = facades[((i % 4) + 4) % 4];
      ctx.fillRect(bx, 540, 305, floorY - 540);
      ctx.fillStyle = "#5B748C";
      for (let r = 0; r < 3; r++) {
        ctx.fillRect(bx + 42, 620 + r * 170, 74, 110);
        ctx.fillRect(bx + 178, 620 + r * 170, 74, 110);
      }
    }

    // Passing sleek yellow city tram across street background (460px body wrapped strictly off-screen: -500..W+460, 0% nose pop!)
    const tramSpan = W + 960;
    const tramX = ((((tSec * 260) % tramSpan) + tramSpan) % tramSpan) - 500;
    ctx.fillStyle = "#F4C244";
    ctx.beginPath();
    ctx.roundRect(tramX, floorY - 310, 460, 260, 26);
    ctx.fill();
    ctx.fillStyle = "#1E3A54";
    for (let w = 0; w < 4; w++) {
      ctx.fillRect(tramX + 32 + w * 102, floorY - 265, 82, 112);
    }

    // Cobblestone sidewalk
    ctx.fillStyle = "#6B7280";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "rooftop_sunset_lounge") {
    // Sleek urban rooftop terrace at coral-amber sunset with glowing overhead string lights
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1C1B3D");
    sky.addColorStop(0.45, "#873957");
    sky.addColorStop(0.82, "#EB8252");
    sky.addColorStop(1, "#FCD281");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant city skyline silhouette
    ctx.fillStyle = "#221A32";
    const heights = [320, 480, 290, 540, 380, 450, 310, 490];
    for (let i = 0; i < heights.length; i++) {
      ctx.fillRect(i * 140, floorY - heights[i], 128, heights[i]);
    }

    // Glass terrace balustrade & festoon string bulbs
    ctx.strokeStyle = "#1E1A2A";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.quadraticCurveTo(W * 0.5, 650, W, 520);
    ctx.stroke();
    for (let b = 0; b < 9; b++) {
      const f = b / 8;
      const bx = f * W;
      const by = 520 + Math.sin(f * Math.PI) * 68;
      const glow = 0.72 + 0.28 * Math.sin(tSec * 3.1 + b);
      ctx.fillStyle = `rgba(255, 232, 152, ${glow.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm timber terrace decking
    ctx.fillStyle = "#4A3228";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "modern_bookstore_aisle") {
    // Warm sunlit oak bookstore shelves with colorful contemporary book spines & brass sconces
    ctx.fillStyle = "#F4ECE1";
    ctx.fillRect(0, 0, W, floorY);

    // Tall oak bookcases
    const spineCols = ["#2F5D62", "#C96F4B", "#D9A441", "#3D4E6B", "#7A4B52", "#52796F"];
    for (let shelf = 0; shelf < 5; shelf++) {
      const sy = 440 + shelf * 195;
      ctx.fillStyle = "#8C5E3C";
      ctx.fillRect(40, sy + 140, W - 80, 24);
      for (let b = 0; b < 18; b++) {
        const bx = 70 + b * 52;
        const bh = 96 + ((b * 17 + shelf * 23) % 44);
        ctx.fillStyle = spineCols[(b + shelf) % spineCols.length];
        ctx.fillRect(bx, sy + 140 - bh, 42, bh);
      }
    }

    // Warm reading lamp glow & oak parquet floor
    const lamp = ctx.createRadialGradient(W * 0.5, 620, 20, W * 0.5, 620, 420);
    lamp.addColorStop(0, "rgba(255, 224, 150, 0.38)");
    lamp.addColorStop(1, "rgba(255, 224, 150, 0)");
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 200, W, 920);
    ctx.fillStyle = "#A97B50";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "hotel_lobby_check_in") {
    // Contemporary boutique hotel lobby with travertine marble panels & warm brass chandelier
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#2C2824");
    wall.addColorStop(0.55, "#6E6254");
    wall.addColorStop(1, "#D8CEBE");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Vertical travertine columns with gold inlays
    for (let c = 0; c < 4; c++) {
      const cx = 80 + c * 285;
      ctx.fillStyle = "#E6DFD3";
      ctx.fillRect(cx, 320, 120, floorY - 320);
      ctx.fillStyle = "#D4A852";
      ctx.fillRect(cx + 56, 320, 8, floorY - 320);
    }

    // Sculptural chandelier glow
    const ch = ctx.createRadialGradient(W * 0.5, 440, 24, W * 0.5, 440, 340);
    ch.addColorStop(0, "rgba(255, 236, 178, 0.78)");
    ch.addColorStop(1, "rgba(255, 236, 178, 0)");
    ctx.fillStyle = ch;
    ctx.beginPath();
    ctx.arc(W * 0.5, 440, 340, 0, Math.PI * 2);
    ctx.fill();

    // Polished marble floor
    ctx.fillStyle = "#C5BCB0";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "seaside_promenade_breeze") {
    // Crisp Mediterranean coastal boardwalk with turquoise ocean waves & bright sky
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#1E6F9F");
    sky.addColorStop(0.58, "#7AD2E8");
    sky.addColorStop(1, "#E4F8FC");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Animated turquoise ocean horizon & rolling foam waves
    ctx.fillStyle = "#1985A1";
    ctx.fillRect(0, floorY - 360, W, 360);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 6;
    for (let w = 0; w < 5; w++) {
      const wy = floorY - 310 + w * 62;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 60) {
        const y = wy + Math.sin(x * 0.012 + tSec * 2.4 + w) * 10;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // White coastal handrail & warm cedar boardwalk planks
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, floorY - 140, W, 18);
    for (let p = -scroll * 0.5; p < W + 180; p += 180) {
      ctx.fillRect(p, floorY - 140, 14, 140);
    }
    ctx.fillStyle = "#C89B6E";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "coworking_glass_studio") {
    // Minimalist Scandinavian bright glass studio with botanical greenery & sunlit windows
    const wall = ctx.createLinearGradient(0, 0, 0, floorY);
    wall.addColorStop(0, "#DCE6EE");
    wall.addColorStop(1, "#F5F7FA");
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, floorY);

    // Floor-to-ceiling black steel loft window grid
    ctx.fillStyle = "#B8D9EC";
    ctx.fillRect(90, 380, W - 180, floorY - 380);
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 10;
    for (let gx = 90; gx <= W - 90; gx += 225) {
      ctx.beginPath();
      ctx.moveTo(gx, 380);
      ctx.lineTo(gx, floorY);
      ctx.stroke();
    }
    for (let gy = 380; gy <= floorY; gy += 240) {
      ctx.beginPath();
      ctx.moveTo(90, gy);
      ctx.lineTo(W - 90, gy);
      ctx.stroke();
    }

    // Diagonal bright morning sunbeam across studio
    ctx.fillStyle = "rgba(255, 248, 212, 0.34)";
    ctx.beginPath();
    ctx.moveTo(140, 380);
    ctx.lineTo(480, 380);
    ctx.lineTo(840, floorY);
    ctx.lineTo(390, floorY);
    ctx.closePath();
    ctx.fill();

    // Pale birch wood studio floor
    ctx.fillStyle = "#D8C7AE";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "autumn_park_bench") {
    // Golden-ochre European park walkway with grounded autumn trees, slatted park bench & drifting maple leaves
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, "#4B5D75");
    sky.addColorStop(0.55, "#CE8A54");
    sky.addColorStop(1, "#F5CA82");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, floorY);

    // Distant warm park lawn
    ctx.fillStyle = "#5B6E46";
    ctx.fillRect(0, floorY - 110, W, 110);

    // Autumn trees with grounded dark trunks + layered foliage canopies (seamless 4-tree period = 900px)
    const treeCols = ["#B4532A", "#D9772B", "#8F3B24", "#E2A03F"];
    const treeScroll = (((cameraWorldX * 0.25) % 900) + 900) % 900;
    for (let i = -1; i < 10; i++) {
      const tx = 110 + i * 225 - treeScroll;
      if (tx > W + 220 || tx < -220) continue;
      const crownY = 760 + (Math.abs(i) % 2) * 75;
      ctx.fillStyle = "#4A2E20";
      ctx.fillRect(tx - 18, crownY + 80, 36, floorY - crownY - 80);
      ctx.fillStyle = treeCols[((i % 4) + 4) % 4];
      ctx.beginPath();
      ctx.arc(tx, crownY, 155, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = treeCols[(((i + 1) % 4) + 4) % 4];
      ctx.beginPath();
      ctx.arc(tx + 55, crownY + 35, 110, 0, Math.PI * 2);
      ctx.fill();
    }

    // Classic European wooden slatted park bench with dark iron legs (right-center background)
    const bx = 640;
    ctx.fillStyle = "#262626";
    ctx.fillRect(bx + 24, floorY - 125, 14, 125);
    ctx.fillRect(bx + 292, floorY - 125, 14, 125);
    ctx.fillStyle = "#8C522E";
    ctx.fillRect(bx, floorY - 155, 330, 26);
    ctx.fillRect(bx, floorY - 118, 330, 26);
    ctx.fillRect(bx - 10, floorY - 76, 350, 22);

    // Drifting golden autumn leaves (padded X wrap + smooth vertical sine fade + organic flutter)
    ctx.save();
    for (let l = 0; l < 24; l++) {
      const lx =
        (((seeded01(31, l * 2) * (W + 80) + tSec * (65 + (l % 4) * 20) + Math.sin(tSec * 1.8 + l) * 18) % (W + 80)) +
          (W + 80)) %
          (W + 80) -
        40;
      const yPhase = ((seeded01(31, l * 2 + 1) + (tSec * (70 + (l % 3) * 25)) / (floorY + 30)) % 1 + 1) % 1;
      const ly = yPhase * (floorY + 30) - 15;
      ctx.globalAlpha = Math.sin(yPhase * Math.PI);
      ctx.fillStyle = l % 2 === 0 ? "#E06D32" : "#F3B649";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 14, 7, tSec * 1.2 + l + Math.sin(tSec * 2.5 + l) * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Park stone pathway
    ctx.fillStyle = "#78716C";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "underground_garage_car") {
    // Clean architectural concrete parking deck with cool white LED ceiling strips
    ctx.fillStyle = "#1E242D";
    ctx.fillRect(0, 0, W, floorY);

    // Concrete structural pillars & overhead LED light bars
    for (let i = 0; i < 4; i++) {
      const lx = 110 + i * 260;
      ctx.fillStyle = "#334155";
      ctx.fillRect(lx, 360, 84, floorY - 360);
      ctx.fillStyle = "#F59E0B";
      ctx.fillRect(lx, floorY - 240, 84, 38);
    }
    for (let b = 0; b < 3; b++) {
      const by = 420 + b * 110;
      ctx.fillStyle = "#E2F2FF";
      ctx.fillRect(140 + b * 70, by, W - 280 - b * 140, 18);
    }

    // Sleek glossy dark epoxy garage floor with reflections
    ctx.fillStyle = "#2A323E";
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.fillStyle = "rgba(226, 242, 255, 0.16)";
    ctx.fillRect(210, floorY + 38, W - 420, 26);
    return;
  }

  if (sceneId === "minimalist_wardrobe_room") {
    // Warm beige boutique walk-in closet with illuminated walnut shelves & soft linen drapes
    ctx.fillStyle = "#EAE2D6";
    ctx.fillRect(0, 0, W, floorY);

    // Illuminated walnut shelving niches
    for (let col = 0; col < 3; col++) {
      const cx = 75 + col * 320;
      ctx.fillStyle = "#5C4030";
      ctx.fillRect(cx, 380, 290, floorY - 380);
      for (let row = 0; row < 4; row++) {
        const ry = 430 + row * 225;
        ctx.fillStyle = "#FFF4DB";
        ctx.fillRect(cx + 16, ry, 258, 12);
        // Neatly folded knitwear blocks
        ctx.fillStyle = row % 2 === 0 ? "#D6C5B3" : "#475569";
        ctx.beginPath();
        ctx.roundRect(cx + 46, ry + 110, 198, 72, 12);
        ctx.fill();
      }
    }

    // Soft cream wool rug over oak floor
    ctx.fillStyle = "#C7B299";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  if (sceneId === "weekend_mountain_chalet") {
    // Cozy Nordic timber cabin with panoramic snowy alpine window & warm fireplace glow
    ctx.fillStyle = "#5A3A28";
    ctx.fillRect(0, 0, W, floorY);

    // Wide panoramic mountain window
    const winSky = ctx.createLinearGradient(140, 420, 140, 1180);
    winSky.addColorStop(0, "#244C74");
    winSky.addColorStop(0.65, "#9AC7E4");
    winSky.addColorStop(1, "#F2F7FA");
    ctx.fillStyle = winSky;
    ctx.fillRect(120, 420, W - 240, 740);

    // Snowy mountain peaks inside window
    ctx.fillStyle = "#E2EDF5";
    ctx.beginPath();
    ctx.moveTo(120, 1160);
    ctx.lineTo(360, 720);
    ctx.lineTo(580, 960);
    ctx.lineTo(790, 680);
    ctx.lineTo(W - 120, 1160);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#3A2216";
    ctx.lineWidth = 18;
    ctx.strokeRect(120, 420, W - 240, 740);

    // Pulsing warm hearth light wash along cabin floor
    const hearth = ctx.createRadialGradient(W * 0.5, floorY, 20, W * 0.5, floorY, 480);
    hearth.addColorStop(0, `rgba(255, 182, 92, ${(0.34 + 0.08 * Math.sin(tSec * 4.5)).toFixed(3)})`);
    hearth.addColorStop(1, "rgba(255, 182, 92, 0)");
    ctx.fillStyle = hearth;
    ctx.fillRect(0, floorY - 260, W, 520);

    ctx.fillStyle = "#7D5236";
    ctx.fillRect(0, floorY, W, H - floorY);
    return;
  }

  // gift_wrapping_atelier — boutique cream & pastel ribbon gift studio (perfect for -2€ gift bundle promos!)
  const wall = ctx.createLinearGradient(0, 0, 0, floorY);
  wall.addColorStop(0, "#F7EDE2");
  wall.addColorStop(1, "#EDD9C4");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, floorY);

  // Wall rack of satin ribbon spools
  const ribbonCols = ["#D4A373", "#84A98C", "#B5838D", "#52796F", "#E9C46A", "#457B9D"];
  ctx.fillStyle = "#6F4E37";
  ctx.fillRect(110, 620, W - 220, 16);
  ctx.fillRect(110, 840, W - 220, 16);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = ribbonCols[i];
    ctx.beginPath();
    ctx.roundRect(145 + i * 135, 540, 96, 150, 18);
    ctx.fill();
    ctx.fillStyle = ribbonCols[(i + 2) % ribbonCols.length];
    ctx.beginPath();
    ctx.roundRect(145 + i * 135, 760, 96, 150, 18);
    ctx.fill();
  }

  // Warm craft table & linen gift box silhouettes
  ctx.fillStyle = "#C9A27B";
  ctx.fillRect(0, floorY - 120, W, 120);
  ctx.fillStyle = "#FAF3EB";
  ctx.fillRect(140, floorY - 250, 190, 130);
  ctx.fillStyle = "#D4A373";
  ctx.fillRect(225, floorY - 250, 20, 130);

  ctx.fillStyle = "#9C7A5B";
  ctx.fillRect(0, floorY, W, H - floorY);
}

// ─────────────────────────────────────────────────────────────────────────────
// 8 SCENT-WORLD 2.5D MACRO BACKDROPS FOR PRODUCT REVEAL (ACT 2)
// ─────────────────────────────────────────────────────────────────────────────

export interface NurScentWorldProfile {
  slug: string;
  labelBg: string;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  particleColor: string;
  glowColor: string;
  vibe: "chocolate_vanilla" | "pure_silk" | "cotton_cloud" | "tropical_splash" | "ocean_ice" | "golden_amber" | "velvet_plush";
}

export const NUR_SCENT_WORLD_PROFILES: Record<string, NurScentWorldProfile> = {
  choco_musk: {
    slug: "choco_musk",
    labelBg: "Топъл Млечен Шоколад & Ванилия",
    bgTop: "#1F110B",
    bgMid: "#4C2819",
    bgBottom: "#24130D",
    particleColor: "#F6D08A",
    glowColor: "rgba(246, 189, 102, 0.42)",
    vibe: "chocolate_vanilla",
  },
  musk_al_madinah: {
    slug: "musk_al_madinah",
    labelBg: "Чиста Коприна & Утринна Светлина",
    bgTop: "#1B222C",
    bgMid: "#3E4A59",
    bgBottom: "#1E2530",
    particleColor: "#FFF5DF",
    glowColor: "rgba(255, 240, 206, 0.38)",
    vibe: "pure_silk",
  },
  white_musk: {
    slug: "white_musk",
    labelBg: "Бели Памучни Облаци & Сребърен Блясък",
    bgTop: "#1D2B3A",
    bgMid: "#47627A",
    bgBottom: "#223344",
    particleColor: "#FFFFFF",
    glowColor: "rgba(226, 242, 255, 0.44)",
    vibe: "cotton_cloud",
  },
  zahrat_hawaii: {
    slug: "zahrat_hawaii",
    labelBg: "Тропически Бриз & Слънчеви Капки",
    bgTop: "#143038",
    bgMid: "#2A7278",
    bgBottom: "#193A42",
    particleColor: "#FFE27A",
    glowColor: "rgba(255, 210, 102, 0.42)",
    vibe: "tropical_splash",
  },
  blue: {
    slug: "blue",
    labelBg: "Кристални Сини Вълни",
    bgTop: "#091A30",
    bgMid: "#194C7D",
    bgBottom: "#0B203A",
    particleColor: "#9EE7FF",
    glowColor: "rgba(120, 215, 255, 0.42)",
    vibe: "ocean_ice",
  },
  strovolos: {
    slug: "strovolos",
    labelBg: "Ледена Свежест & Цитрус",
    bgTop: "#0B2133",
    bgMid: "#1E5C75",
    bgBottom: "#0D2436",
    particleColor: "#B7F4FF",
    glowColor: "rgba(148, 236, 255, 0.42)",
    vibe: "ocean_ice",
  },
  diwan: {
    slug: "diwan",
    labelBg: "Топъл Течен Кехлибар & Златен Прах",
    bgTop: "#24130B",
    bgMid: "#6B3818",
    bgBottom: "#28140A",
    particleColor: "#FFD479",
    glowColor: "rgba(255, 194, 88, 0.45)",
    vibe: "golden_amber",
  },
  diala: {
    slug: "diala",
    labelBg: "Ориенталски Кехлибар & Меден Блясък",
    bgTop: "#281518",
    bgMid: "#70363C",
    bgBottom: "#281317",
    particleColor: "#FFCE91",
    glowColor: "rgba(255, 198, 130, 0.44)",
    vibe: "golden_amber",
  },
  velvet_rug: {
    slug: "velvet_rug",
    labelBg: "Макро Кремаво Кадифе & Златисти Ресни",
    bgTop: "#241D18",
    bgMid: "#57463A",
    bgBottom: "#261E19",
    particleColor: "#F5DEB3",
    glowColor: "rgba(245, 220, 174, 0.42)",
    vibe: "velvet_plush",
  },
};

export function resolveNurScentWorldSlug(productIdOrName: string): string {
  const s = String(productIdOrName || "").toLowerCase();
  if (/choco|шоколад/.test(s)) return "choco_musk";
  if (/madinah|медина/.test(s)) return "musk_al_madinah";
  if (/white|бял/.test(s)) return "white_musk";
  if (/hawaii|zahrat|хаваи/.test(s)) return "zahrat_hawaii";
  if (/strovolos|строволос/.test(s)) return "strovolos";
  if (/blue|син/.test(s)) return "blue";
  if (/diwan|диван/.test(s)) return "diwan";
  if (/diala|диала/.test(s)) return "diala";
  if (/rug|килим|кадиф/.test(s)) return "velvet_rug";
  return "choco_musk";
}

export function drawNurScentWorldBackdrop(
  ctx: any,
  slug: string,
  tSec: number,
  seed = 7,
): void {
  const prof = NUR_SCENT_WORLD_PROFILES[slug] || NUR_SCENT_WORLD_PROFILES.choco_musk;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, prof.bgTop);
  g.addColorStop(0.5, prof.bgMid);
  g.addColorStop(1, prof.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Center radial product stage glow
  const rg = ctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.48, 560);
  rg.addColorStop(0, prof.glowColor);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);

  // Flowing scent ribbons
  ctx.save();
  ctx.strokeStyle = prof.particleColor;
  for (let r = 0; r < 4; r++) {
    ctx.globalAlpha = 0.14 + r * 0.04;
    ctx.lineWidth = 10 - r * 1.5;
    ctx.beginPath();
    const baseY = 580 + r * 220;
    for (let x = 0; x <= W; x += 60) {
      const y = baseY + Math.sin(x * 0.008 + tSec * (1.2 + r * 0.3) + r * 1.8) * 48;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Rising thematic aroma particles (padded vertical wrap + C∞ sin^2 fade = 0% top/bottom teleport)
  for (let i = 0; i < 26; i++) {
    const px = seeded01(seed, i * 3 + 1) * W + Math.sin(tSec * 1.2 + i) * 22;
    const yPhase = ((seeded01(seed, i * 3 + 2) - (tSec * (32 + (i % 5) * 14)) / (H + 60)) % 1 + 1) % 1;
    const py = yPhase * (H + 60) - 30;
    const rad = 4 + seeded01(seed, i * 3 + 3) * 12;
    const sFade = Math.sin(yPhase * Math.PI);
    const edgeFade = sFade * sFade;
    ctx.globalAlpha = (0.28 + 0.25 * Math.sin(tSec * 2 + i)) * edgeFade;
    ctx.fillStyle = prof.particleColor;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
