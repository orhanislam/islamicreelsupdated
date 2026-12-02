import type { MotionPaletteSpec } from "./motion-graphics-director";
import {
  sampleFallingLeafPhysics,
  sampleMizanScaleTiltRad,
  samplePendulumLanternAngles,
  sampleShatteringChainsPhysics,
} from "./stage-physics-world";
import type { ProsodyFrameSample } from "./tts-prosody-analyzer";
import type { SceneActingCueSheet, WordStageEvent } from "./word-acting-director";

/**
 * NUR STUDIO 6.0 ("HAYAH-STAGE") — LIVING 3D/2D ENVIRONMENT STAGE ACTOR
 *
 * Turns the background environment into a live co-actor reacting millisecond-by-millisecond
 * to the TTS narrator's words & acoustic prosody across two compositing layers:
 *   - `bg` (`atmosphere_bg_1080p` — behind the character): dynamic storm/dawn sky shifts,
 *     opening Islamic sanctuary gates, swaying olive branches, hanging pendulum lanterns,
 *     and emerging greenery sprouts on the 3D floor!
 *   - `fg` (`atmosphere_fg_1080p` — in front of/around the character): targeted volumetric
 *     24K golden god-rays tracking the character's live coordinates, fluttering `matter-js`
 *     olive leaves (`Quran 6:59`), shattering iron chain links bouncing on the 3D floor,
 *     tipping Mizan balance scale, and mercy rain ripples!
 */

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

export interface LivingStageRenderParams {
  ctx: any;
  layer: "bg" | "fg";
  tSecGlobal: number;
  localT: number;
  palette: MotionPaletteSpec;
  floorY: number;
  actorFocusPoint?: { x: number; y: number };
  prosody?: ProsodyFrameSample;
  cueSheet?: SceneActingCueSheet;
  sceneAlpha?: number;
}

function drawOliveLeafShape(
  ctx: any,
  x: number,
  y: number,
  angle: number,
  scale: number,
  glowAlpha: number,
  accentColor: string,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  if (glowAlpha > 0.03) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    g.addColorStop(0, "rgba(255, 250, 220, 0.85)");
    g.addColorStop(0.45, accentColor);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = glowAlpha * 0.65;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 0.96;
  const leafGrad = ctx.createLinearGradient(-18, -6, 18, 6);
  leafGrad.addColorStop(0, "#10B981");
  leafGrad.addColorStop(0.55, "#34D399");
  leafGrad.addColorStop(1, "#F5C76B");
  ctx.fillStyle = leafGrad;
  ctx.strokeStyle = "#FFFBEB";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(0, -10, 18, 0);
  ctx.quadraticCurveTo(0, 10, -18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central leaf vein
  ctx.strokeStyle = "rgba(255, 251, 235, 0.85)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(15, 0);
  ctx.stroke();
  ctx.restore();
}

function renderSingleStageEventBg(
  ctx: any,
  ev: WordStageEvent,
  tSec: number,
  palette: MotionPaletteSpec,
  floorY: number,
  wind01: number,
): void {
  const elapsed = tSec - ev.startSec;
  if (elapsed < -0.25) return;
  const dur = Math.max(0.8, ev.endSec - ev.startSec);
  const pr = clamp01((elapsed + 0.15) / Math.min(1.6, dur));

  if (ev.kind === "storm_darkness_surge") {
    const surge = Math.sin(clamp01(pr) * Math.PI * 0.85);
    ctx.save();
    const stormGrad = ctx.createLinearGradient(0, 240, 0, 980);
    stormGrad.addColorStop(0, `rgba(6, 10, 20, ${(0.42 * surge).toFixed(3)})`);
    stormGrad.addColorStop(0.6, `rgba(12, 18, 32, ${(0.22 * surge).toFixed(3)})`);
    stormGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = stormGrad;
    ctx.fillRect(0, 240, 1080, 760);

    // Sweeping diagonal wind streaks reacting to storm word
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const wx = ((tSec * (260 + wind01 * 220) + i * 170) % 1240) - 80;
      const wy = 620 + i * 68;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 95, wy + 14);
      ctx.stroke();
    }
    ctx.restore();
  } else if (ev.kind === "fajr_dawn_rise") {
    const rise = easeOutCubic(pr);
    ctx.save();
    const horizonY = floorY - 36;
    const dawnGrad = ctx.createRadialGradient(
      520,
      horizonY + 30 - rise * 45,
      20,
      520,
      horizonY,
      440 * (0.5 + 0.5 * rise),
    );
    dawnGrad.addColorStop(0, "rgba(255, 243, 199, 0.52)");
    dawnGrad.addColorStop(0.45, "rgba(245, 158, 11, 0.24)");
    dawnGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = dawnGrad;
    ctx.fillRect(60, horizonY - 420, 960, 480);
    ctx.restore();
  } else if (ev.kind === "sanctuary_gate_open") {
    const openP = easeOutCubic(clamp01(elapsed / 1.15));
    const cx = clamp01(ev.targetX / 1080) * 420 + 310;
    const gateW = 220;
    const gateH = 310;
    const botY = floorY - 8;
    ctx.save();
    // Golden sanctuary light spilling out as doors swing open
    if (openP > 0.05) {
      const spill = ctx.createRadialGradient(cx, botY - gateH * 0.45, 10, cx, botY, 280 * openP);
      spill.addColorStop(0, "rgba(255, 248, 214, 0.68)");
      spill.addColorStop(0.5, palette.accentGlow);
      spill.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.arc(cx, botY - gateH * 0.35, 280 * openP, 0, Math.PI * 2);
      ctx.fill();
    }
    // Outer pointed Islamic stone arch frame
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - gateW / 2, botY);
    ctx.lineTo(cx - gateW / 2, botY - gateH * 0.62);
    ctx.quadraticCurveTo(cx - gateW * 0.42, botY - gateH * 0.92, cx, botY - gateH);
    ctx.quadraticCurveTo(cx + gateW * 0.42, botY - gateH * 0.92, cx + gateW / 2, botY - gateH * 0.62);
    ctx.lineTo(cx + gateW / 2, botY);
    ctx.stroke();

    // Perspective-foreshortened double wooden/brass doors swinging open on `openP`!
    const leafW = (gateW * 0.48) * Math.max(0.16, Math.cos(openP * 1.22));
    ctx.fillStyle = "rgba(18, 28, 42, 0.92)";
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.4;
    ctx.fillRect(cx - gateW / 2 + 2, botY - gateH * 0.64, leafW, gateH * 0.64);
    ctx.strokeRect(cx - gateW / 2 + 2, botY - gateH * 0.64, leafW, gateH * 0.64);
    ctx.fillRect(cx + gateW / 2 - 2 - leafW, botY - gateH * 0.64, leafW, gateH * 0.64);
    ctx.strokeRect(cx + gateW / 2 - 2 - leafW, botY - gateH * 0.64, leafW, gateH * 0.64);
    ctx.restore();
  } else if (ev.kind === "leaf_detach_and_fall") {
    // Swaying olive branch high on the side of the courtyard from which the leaf detaches!
    const sway = Math.sin(tSec * (2.2 + wind01 * 2.5)) * (6 + wind01 * 10);
    const bx = ev.originX < 520 ? 150 : 910;
    const dir = ev.originX < 520 ? 1 : -1;
    const by = ev.originY - 18;
    ctx.save();
    ctx.strokeStyle = "#6EE7B7";
    ctx.lineWidth = 3.2;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(bx, by - 22);
    ctx.quadraticCurveTo(bx + dir * 85, by + sway * 0.5, ev.originX, ev.originY + sway);
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const u = 0.32 + k * 0.24;
      const lx = bx + (ev.originX - bx) * u;
      const ly = by - 12 + (ev.originY - by + 12) * u + sway * u;
      drawOliveLeafShape(ctx, lx, ly, dir * (0.35 - k * 0.22) + sway * 0.01, 0.65, 0, palette.accent);
    }
    ctx.restore();
  } else if (ev.kind === "lanterns_ignite") {
    const angles = samplePendulumLanternAngles(3, wind01, tSec);
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const ax = 250 + i * 270;
      const ay = 568;
      const ropeLen = 76 + (i % 2) * 16;
      const ang = angles[i] || 0;
      const lx = ax + Math.sin(ang) * ropeLen;
      const ly = ay + Math.cos(ang) * ropeLen;
      const igniteP = clamp01((elapsed - i * 0.18) / 0.45);

      ctx.strokeStyle = "rgba(245, 199, 107, 0.58)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(lx, ly - 14);
      ctx.stroke();

      if (igniteP > 0.02) {
        const halo = ctx.createRadialGradient(lx, ly, 3, lx, ly, 68 * igniteP);
        halo.addColorStop(0, "rgba(255, 250, 220, 0.82)");
        halo.addColorStop(0.45, palette.accentGlow);
        halo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(lx, ly, 68 * igniteP, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang * 0.85);
      ctx.fillStyle = igniteP > 0.2 ? palette.accent : "rgba(51, 65, 85, 0.88)";
      ctx.strokeStyle = "#FFFBEB";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(12, -5);
      ctx.lineTo(8, 13);
      ctx.lineTo(0, 19);
      ctx.lineTo(-8, 13);
      ctx.lineTo(-12, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  } else if (ev.kind === "mercy_rain_sprout") {
    const sproutP = easeOutCubic(clamp01((elapsed - 0.15) / 1.1));
    if (sproutP > 0.02) {
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const sx = 250 + i * 135;
        const sy = floorY + (i % 2) * 8;
        const h = (26 + (i % 3) * 10) * sproutP;
        const bend = Math.sin(tSec * 2.4 + i) * 5 * sproutP;
        ctx.strokeStyle = "#34D399";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + bend * 0.5, sy - h * 0.5, sx + bend, sy - h);
        ctx.stroke();
        drawOliveLeafShape(ctx, sx + bend + 6, sy - h + 4, -0.35, 0.45 * sproutP, 0.25, palette.accent);
      }
      ctx.restore();
    }
  }
}

function renderSingleStageEventFg(
  ctx: any,
  ev: WordStageEvent,
  tSec: number,
  palette: MotionPaletteSpec,
  floorY: number,
  actorFocus: { x: number; y: number },
): void {
  const elapsed = tSec - ev.startSec;
  if (elapsed < -0.08) return;
  const dur = Math.max(0.9, ev.endSec - ev.startSec);

  if (ev.kind === "clouds_part_godray" || ev.kind === "quran_noor_ascend") {
    const beamP = easeOutCubic(clamp01((elapsed + 0.08) / 0.65));
    const tx = actorFocus.x;
    const ty = floorY;
    ctx.save();
    const beamGrad = ctx.createLinearGradient(520, 290, tx, ty);
    beamGrad.addColorStop(0, "rgba(255, 250, 224, 0)");
    beamGrad.addColorStop(0.28, `rgba(255, 245, 200, ${(0.22 * beamP).toFixed(3)})`);
    beamGrad.addColorStop(0.85, `rgba(245, 199, 107, ${(0.28 * beamP).toFixed(3)})`);
    beamGrad.addColorStop(1, "rgba(245, 199, 107, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(520 - 42, 290);
    ctx.lineTo(520 + 42, 290);
    ctx.lineTo(tx + 115 * beamP, ty + 14);
    ctx.lineTo(tx - 115 * beamP, ty + 14);
    ctx.closePath();
    ctx.fill();

    // Warm golden floor light pool tracking the actor's exact feet!
    ctx.strokeStyle = palette.accent;
    ctx.globalAlpha = 0.42 * beamP;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 78 * beamP, 18 * beamP, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (ev.kind === "leaf_detach_and_fall") {
    const fallSpan = Math.max(1.1, Math.min(2.6, dur * 0.78));
    const fallP = clamp01(elapsed / fallSpan);
    const destX = actorFocus.x + (ev.targetX >= actorFocus.x ? 64 : -64);
    const destY = Math.min(floorY - 22, actorFocus.y);
    const pt = sampleFallingLeafPhysics({
      originX: ev.originX,
      originY: ev.originY,
      targetX: destX,
      targetY: destY,
      progress01: fallP,
      seed: ev.eventIndex + 19,
    });
    drawOliveLeafShape(ctx, pt.x, pt.y, pt.angle, 1.05, 0.45 + 0.45 * fallP, palette.accent);
  } else if (ev.kind === "chains_shatter_physics") {
    if (elapsed >= 0 && elapsed <= 2.5) {
      const links = sampleShatteringChainsPhysics({
        originX: actorFocus.x,
        originY: actorFocus.y + 18,
        floorY,
        elapsedAfterSnapSec: elapsed,
        seed: ev.eventIndex + 11,
      });
      const fade = 1 - clamp01((elapsed - 1.7) / 0.8);
      ctx.save();
      ctx.globalAlpha = fade * 0.92;
      for (const lk of links) {
        ctx.save();
        ctx.translate(lk.x, lk.y);
        ctx.rotate(lk.angle);
        ctx.strokeStyle = "#94A3B8";
        ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(-lk.w / 2, -lk.h / 2, lk.w, lk.h, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mizan_scale_tip") {
    const enter = easeOutCubic(clamp01((elapsed + 0.1) / 0.45));
    const tilt = sampleMizanScaleTiltRad(Math.max(0, elapsed - 0.18), "right");
    const sx = clamp01(actorFocus.x / 1080) < 0.5 ? 690 : 350;
    const baseY = floorY - 6;
    ctx.save();
    ctx.globalAlpha = enter * 0.95;
    ctx.strokeStyle = palette.accent;
    ctx.fillStyle = palette.accent;
    ctx.lineWidth = 4;
    // Pillar
    ctx.beginPath();
    ctx.moveTo(sx, baseY);
    ctx.lineTo(sx, baseY - 168);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx, baseY, 38, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tilting beam with `matter-js`-calibrated rotational inertia
    ctx.translate(sx, baseY - 164);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-82, 0);
    ctx.lineTo(82, 0);
    ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 78, 0);
      ctx.rotate(-tilt); // Pans hang vertically under gravity!
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-22, 46);
      ctx.moveTo(0, 0);
      ctx.lineTo(22, 46);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 46, 24, 0, Math.PI);
      ctx.fill();
      if (side === 1 && elapsed > 0.12) {
        // Luminous pearl of good deed resting in the heavier right pan!
        ctx.fillStyle = "#FFFDF5";
        ctx.beginPath();
        ctx.arc(0, 38, 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  } else if (ev.kind === "mercy_rain_sprout") {
    const rainAlpha = Math.sin(clamp01(elapsed / dur) * Math.PI) * 0.55;
    if (rainAlpha > 0.03) {
      ctx.save();
      ctx.strokeStyle = "rgba(186, 230, 253, 0.58)";
      ctx.globalAlpha = rainAlpha;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 16; i++) {
        const rx = ((i * 97 + tSec * 90) % 860) + 110;
        const ry = ((i * 163 + tSec * 680) % (floorY - 560)) + 560;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 22);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

/**
 * Renders the reactive Living Stage Environment (`bg` behind actor, `fg` volumetric & physics props)
 * locked to exact TTS word events and 60fps acoustic prosody!
 */
export function renderLivingStageEnvironment(params: LivingStageRenderParams): void {
  const { ctx, layer, tSecGlobal, palette, floorY, prosody, cueSheet } = params;
  const alpha = clamp01(params.sceneAlpha ?? 1);
  if (alpha <= 0.01) return;

  const wind01 = prosody?.windBoost01 ?? 0.24;
  const bloom01 = prosody?.lightBloom01 ?? 0.42;
  const focus = params.actorFocusPoint || {
    x: cueSheet ? (cueSheet.symbolicOnly ? 520 : cueSheet.exitX) : 520,
    y: floorY - 135,
  };

  ctx.save();
  // Strict TikTok 9:16 Safe-Corridor Clip (x in [128..912], y in [282..1192]) -> 0px Search-Bar or Right-Rail bleed!
  ctx.beginPath();
  ctx.rect(128, 282, 784, 910);
  ctx.clip();
  ctx.globalAlpha *= alpha;

  if (layer === "bg") {
    // Subtle continuous prosody-linked sanctuary light bloom on `hopeful_mercy` / `humble_dua` words
    if (bloom01 > 0.45) {
      const bStrength = (bloom01 - 0.45) * 0.42;
      const g = ctx.createRadialGradient(focus.x, floorY - 180, 20, focus.x, floorY - 120, 420);
      g.addColorStop(0, `rgba(255, 248, 220, ${bStrength.toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(80, 320, 920, 900);
    }

    for (const ev of cueSheet?.stageEvents || []) {
      renderSingleStageEventBg(ctx, ev, tSecGlobal, palette, floorY, wind01);
    }
  } else {
    for (const ev of cueSheet?.stageEvents || []) {
      renderSingleStageEventFg(ctx, ev, tSecGlobal, palette, floorY, focus);
    }
  }

  ctx.restore();
}
