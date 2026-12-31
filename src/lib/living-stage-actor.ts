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

function smoothstep01(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function eventEnvelope(elapsed: number, dur: number, attackSec = 0.28, decaySec = 0.45): number {
  const attack = smoothstep01((elapsed + 0.25) / Math.max(0.08, attackSec));
  const release = 1 - smoothstep01((elapsed - Math.max(dur, 0.8)) / Math.max(0.12, decaySec));
  return attack * release;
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
  const env = eventEnvelope(elapsed, dur + 0.35, 0.32, 0.5);
  if (env <= 0.005) return;
  const pr = clamp01((elapsed + 0.15) / Math.min(1.6, dur));

  if (ev.kind === "storm_darkness_surge") {
    const surge = smoothstep01(pr) * (1 - smoothstep01((elapsed - dur) / 0.55));
    if (surge <= 0.005) return;
    ctx.save();
    const stormGrad = ctx.createLinearGradient(0, 240, 0, 980);
    stormGrad.addColorStop(0, `rgba(6, 10, 20, ${(0.42 * surge).toFixed(3)})`);
    stormGrad.addColorStop(0.6, `rgba(12, 18, 32, ${(0.22 * surge).toFixed(3)})`);
    stormGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = stormGrad;
    ctx.fillRect(0, 240, 1080, 760);

    // Sweeping diagonal wind streaks smoothly modulated by surge (0 pop-in, C∞ sin^2 edge fade)
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const span = 1280;
      const u = (((tSec * (260 + wind01 * 220) + i * 170) % span) + span) % span / span;
      const wx = u * span - 120;
      const wy = 620 + i * 68;
      const sEdge = Math.sin(u * Math.PI);
      const edgeFade = sEdge * sEdge;
      ctx.strokeStyle = `rgba(148, 163, 184, ${(0.24 * surge * edgeFade).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 95, wy + 14);
      ctx.stroke();
    }
    ctx.restore();
  } else if (ev.kind === "fajr_dawn_rise") {
    const rise = smoothstep01(pr);
    const fadeOut = 1 - smoothstep01((elapsed - (dur + 0.8)) / 0.65);
    const dawnAlpha = smoothstep01(pr * 1.4) * fadeOut;
    if (dawnAlpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha *= dawnAlpha;
    const horizonY = floorY - 36;
    const dawnGrad = ctx.createRadialGradient(
      520,
      horizonY + 30 - rise * 45,
      20,
      520,
      horizonY,
      440 * (0.45 + 0.55 * rise),
    );
    dawnGrad.addColorStop(0, "rgba(255, 243, 199, 0.52)");
    dawnGrad.addColorStop(0.45, "rgba(245, 158, 11, 0.24)");
    dawnGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = dawnGrad;
    ctx.fillRect(60, horizonY - 420, 960, 480);
    ctx.restore();
  } else if (ev.kind === "sanctuary_gate_open") {
    const enterAlpha = smoothstep01((elapsed + 0.25) / 0.34);
    const exitFade = 1 - smoothstep01((elapsed - (dur + 0.95)) / 0.65);
    const gateAlpha = enterAlpha * exitFade;
    if (gateAlpha <= 0.004) return;
    const openP = smoothstep01(elapsed / 1.15);
    const cx = clamp01(ev.targetX / 1080) * 420 + 310;
    const gateW = 228;
    const gateH = 318;
    const botY = floorY - 6;
    const springY = botY - gateH * 0.60;
    const apexY = botY - gateH;

    const tracePointedArch = (halfW: number, ySpring: number, yApex: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - halfW, botY);
      ctx.lineTo(cx - halfW, ySpring);
      ctx.bezierCurveTo(
        cx - halfW,
        ySpring - (ySpring - yApex) * 0.56,
        cx - halfW * 0.44,
        yApex + (ySpring - yApex) * 0.14,
        cx,
        yApex,
      );
      ctx.bezierCurveTo(
        cx + halfW * 0.44,
        yApex + (ySpring - yApex) * 0.14,
        cx + halfW,
        ySpring - (ySpring - yApex) * 0.56,
        cx + halfW,
        ySpring,
      );
      ctx.lineTo(cx + halfW, botY);
      ctx.closePath();
    };

    ctx.save();
    ctx.globalAlpha *= gateAlpha;

    // 1. Multi-layer feathered volumetric golden light spilling outward from sanctuary interior
    if (openP > 0.008) {
      const spillAlpha = smoothstep01(openP / 0.28);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha *= spillAlpha;

      // Soft wide atmospheric aura around open sanctuary threshold
      const outerR = 320 * (0.35 + 0.65 * openP);
      const aura = ctx.createRadialGradient(cx, botY - gateH * 0.42, 12, cx, botY - gateH * 0.30, outerR);
      aura.addColorStop(0, "rgba(255, 250, 224, 0.52)");
      aura.addColorStop(0.32, "rgba(248, 212, 124, 0.28)");
      aura.addColorStop(0.68, "rgba(218, 162, 68, 0.10)");
      aura.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = aura;
      ctx.fillRect(cx - outerR, botY - gateH * 0.30 - outerR, outerR * 2, outerR * 2);

      // 8-layer feathered floor light carpet pouring forward across the sanctuary floor
      const carpetLayers = 8;
      const maxSpread = 165 * (0.32 + 0.68 * openP);
      const carpetLen = 110 * (0.35 + 0.65 * openP);
      for (let li = 0; li < carpetLayers; li++) {
        const frac = (li + 0.5) / carpetLayers; // 0 = widest/softest, 1 = tightest/brightest
        const wTop = gateW * 0.46 * (1 - frac * 0.32);
        const wBot = maxSpread * (1.12 - frac * 0.55);
        const layerA = (0.045 + frac * 0.048) * openP;
        const cg = ctx.createLinearGradient(cx, botY - 6, cx, botY + carpetLen);
        cg.addColorStop(0, `rgba(255, 244, 198, ${layerA.toFixed(4)})`);
        cg.addColorStop(0.62, `rgba(245, 199, 107, ${(layerA * 0.42).toFixed(4)})`);
        cg.addColorStop(1, "rgba(245, 199, 107, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(cx - wTop, botY);
        ctx.lineTo(cx + wTop, botY);
        ctx.lineTo(cx + wBot, botY + carpetLen);
        ctx.lineTo(cx - wBot, botY + carpetLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Sculpted outer limestone/stone sanctuary arch surround with stepped bevel
    const archWallGrad = ctx.createLinearGradient(cx - gateW * 0.6, apexY, cx + gateW * 0.6, botY);
    archWallGrad.addColorStop(0, "rgba(46, 56, 78, 0.92)");
    archWallGrad.addColorStop(0.5, "rgba(28, 36, 54, 0.94)");
    archWallGrad.addColorStop(1, "rgba(16, 22, 36, 0.96)");
    ctx.fillStyle = archWallGrad;
    tracePointedArch(gateW * 0.5 + 16, springY + 4, apexY - 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(245, 199, 107, 0.52)";
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // 3. Luminous interior sanctuary portal clipped to pointed arch
    ctx.save();
    tracePointedArch(gateW * 0.5, springY, apexY);
    ctx.clip();

    const portalGrad = ctx.createRadialGradient(
      cx,
      botY - gateH * 0.44,
      14,
      cx,
      botY - gateH * 0.34,
      gateH * 0.78,
    );
    portalGrad.addColorStop(0, `rgba(255, 252, 232, ${(0.22 + 0.76 * openP).toFixed(3)})`);
    portalGrad.addColorStop(0.45, `rgba(247, 206, 112, ${(0.14 + 0.58 * openP).toFixed(3)})`);
    portalGrad.addColorStop(1, "rgba(24, 32, 48, 0.92)");
    ctx.fillStyle = portalGrad;
    ctx.fillRect(cx - gateW * 0.52, apexY - 4, gateW * 1.04, gateH + 12);

    // 4. Perspective-foreshortened pointed-arch double walnut & brass doors swinging open cleanly!
    const cosSwing = Math.max(0.14, Math.cos(openP * 1.28));
    for (const side of [-1, 1] as const) {
      const hingeX = cx + side * (gateW * 0.5);
      ctx.save();
      ctx.translate(hingeX, botY);
      ctx.scale(side * -cosSwing, 1);
      // Door leaf spans x in [0 .. gateW*0.5] from hinge inward toward center, contoured to arch!
      const leafSpan = gateW * 0.5;
      const woodGrad = ctx.createLinearGradient(0, -gateH, leafSpan, 0);
      woodGrad.addColorStop(0, "#3A281E");
      woodGrad.addColorStop(0.55, "#261A14");
      woodGrad.addColorStop(1, "#19110D");
      ctx.fillStyle = woodGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -(botY - springY));
      ctx.bezierCurveTo(
        0,
        -(botY - springY) - (springY - apexY) * 0.56,
        leafSpan * 0.56,
        -(botY - apexY) + (springY - apexY) * 0.14,
        leafSpan,
        -(botY - apexY),
      );
      ctx.lineTo(leafSpan, 0);
      ctx.closePath();
      ctx.fill();

      // Golden inner backlit door rim & carved recessed panel moldings
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2.4 / Math.max(0.35, cosSwing);
      ctx.stroke();

      // Upper & lower recessed wooden panels
      ctx.strokeStyle = "rgba(245, 199, 107, 0.42)";
      ctx.lineWidth = 1.6 / Math.max(0.35, cosSwing);
      ctx.strokeRect(leafSpan * 0.16, -(botY - springY) + 18, leafSpan * 0.68, (botY - springY) * 0.36);
      ctx.strokeRect(leafSpan * 0.16, -(botY - springY) * 0.46, leafSpan * 0.68, (botY - springY) * 0.36);

      // Ornate brass door knocker ring
      ctx.strokeStyle = "#FDE68A";
      ctx.lineWidth = 2.2 / Math.max(0.38, cosSwing);
      ctx.beginPath();
      ctx.arc(leafSpan * 0.72, -(botY - springY) * 0.54, 8.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Crisp gilded inner pointed-arch trim framing the threshold
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 3.2;
    tracePointedArch(gateW * 0.5, springY, apexY);
    ctx.stroke();

    // Subtle rising golden sanctuary dust motes streaming out when doors open
    if (openP > 0.12) {
      for (let m = 0; m < 7; m++) {
        const u = (((tSec * (0.28 + (m % 3) * 0.08) + m * 0.17) % 1) + 1) % 1;
        const envM = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.4 + m * 2.1) * (gateW * 0.32 * openP);
        const my = botY - 20 - u * (gateH * 0.78);
        ctx.fillStyle = `rgba(255, 248, 214, ${(0.55 * envM * envM * openP).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (m % 3) * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (ev.kind === "leaf_detach_and_fall") {
    // Swaying olive branch high on the side of the courtyard with smooth entrance alpha
    const branchAlpha = smoothstep01((elapsed + 0.25) / 0.28);
    const sway = Math.sin(tSec * (2.2 + wind01 * 2.5)) * (6 + wind01 * 10);
    const bx = ev.originX < 520 ? 150 : 910;
    const dir = ev.originX < 520 ? 1 : -1;
    const by = ev.originY - 18;
    ctx.save();
    ctx.strokeStyle = "#6EE7B7";
    ctx.lineWidth = 3.2;
    ctx.globalAlpha *= 0.78 * branchAlpha;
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
    const enterAlpha = smoothstep01((elapsed + 0.25) / 0.3);
    const exitFade = 1 - smoothstep01((elapsed - (dur + 1.0)) / 0.65);
    const totalA = enterAlpha * exitFade;
    if (totalA <= 0.004) return;
    const angles = samplePendulumLanternAngles(3, wind01, tSec);
    ctx.save();
    ctx.globalAlpha *= totalA;
    for (let i = 0; i < 3; i++) {
      const ax = 250 + i * 270;
      const ay = 528;
      const ropeLen = 84 + (i % 2) * 20;
      const ang = angles[i] || 0;
      const lx = ax + Math.sin(ang) * ropeLen;
      const ly = ay + Math.cos(ang) * ropeLen;
      const igniteP = smoothstep01((elapsed - i * 0.18) / 0.45);
      const flicker =
        0.92 +
        0.055 * Math.sin(tSec * (5.4 + i * 1.3) + i * 2.1) +
        0.025 * Math.sin(tSec * (11.7 + i * 2.3) + i * 0.8);

      // Ornate hanging chain links from ceiling mount
      ctx.strokeStyle = "rgba(245, 199, 107, 0.62)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(lx, ly - 24);
      ctx.stroke();

      // Dual-radius feathered volumetric lantern halo (screen blend)
      if (igniteP > 0.01) {
        const wideR = (88 + 46 * igniteP) * flicker;
        const tightR = (34 + 18 * igniteP) * flicker;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha *= igniteP;
        const wideHalo = ctx.createRadialGradient(lx, ly + 4, 4, lx, ly + 4, wideR);
        wideHalo.addColorStop(0, "rgba(255, 246, 206, 0.52)");
        wideHalo.addColorStop(0.32, "rgba(245, 196, 92, 0.24)");
        wideHalo.addColorStop(0.68, "rgba(217, 146, 46, 0.08)");
        wideHalo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = wideHalo;
        ctx.fillRect(lx - wideR, ly + 4 - wideR, wideR * 2, wideR * 2);

        const coreHalo = ctx.createRadialGradient(lx, ly + 4, 2, lx, ly + 4, tightR);
        coreHalo.addColorStop(0, "rgba(255, 253, 240, 0.78)");
        coreHalo.addColorStop(0.55, "rgba(253, 214, 118, 0.26)");
        coreHalo.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = coreHalo;
        ctx.fillRect(lx - tightR, ly + 4 - tightR, tightR * 2, tightR * 2);
        ctx.restore();
      }

      // Sculpted Islamic Brass Fanous Lantern (finial ring, dome crown, tapered glass cage, candle flame & tassel)
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang * 0.85);

      // Hanging brass ring
      ctx.strokeStyle = "#E5B95C";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, -23, 4.2, 0, Math.PI * 2);
      ctx.stroke();

      // Domed brass crown cap
      const brassGrad = ctx.createLinearGradient(-15, -18, 15, -8);
      brassGrad.addColorStop(0, "#7C5824");
      brassGrad.addColorStop(0.45, "#F6D585");
      brassGrad.addColorStop(1, "#5C3E16");
      ctx.fillStyle = brassGrad;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.quadraticCurveTo(10, -16, 15, -9);
      ctx.lineTo(-15, -9);
      ctx.quadraticCurveTo(-10, -16, 0, -20);
      ctx.closePath();
      ctx.fill();

      // Tapered hexagonal amber glass chamber (smooth transition from dark unlit slate to glowing amber)
      ctx.beginPath();
      ctx.moveTo(-13, -9);
      ctx.lineTo(13, -9);
      ctx.lineTo(9.5, 16);
      ctx.lineTo(-9.5, 16);
      ctx.closePath();
      ctx.fillStyle = "rgba(38, 49, 68, 0.90)";
      ctx.fill();

      if (igniteP > 0.01) {
        ctx.save();
        ctx.globalAlpha *= igniteP * flicker;
        const glassG = ctx.createRadialGradient(0, 3, 1.5, 0, 4, 17);
        glassG.addColorStop(0, "#FFFDF0");
        glassG.addColorStop(0.45, "#FDE07A");
        glassG.addColorStop(1, "#D98A2B");
        ctx.fillStyle = glassG;
        ctx.fill();
        ctx.restore();
      }

      // Brass filigree mullions framing the glass chamber
      ctx.strokeStyle = "#C99A44";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4.5, -9);
      ctx.lineTo(-3.2, 16);
      ctx.moveTo(4.5, -9);
      ctx.lineTo(3.2, 16);
      ctx.stroke();

      // Inner living teardrop candle flame when lit
      if (igniteP > 0.05) {
        const fSway = Math.sin(tSec * 7.5 + i * 2.1) * 1.1;
        const fH = 7.5 * igniteP * flicker;
        ctx.save();
        ctx.globalAlpha *= igniteP;
        ctx.fillStyle = "#FFFDF4";
        ctx.beginPath();
        ctx.moveTo(0, 9);
        ctx.quadraticCurveTo(-3.5, 4, fSway, 9 - fH * 1.5);
        ctx.quadraticCurveTo(3.5, 4, 0, 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Sculpted brass base & delicate bottom finial drop
      ctx.fillStyle = brassGrad;
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.lineTo(12, 16);
      ctx.lineTo(6, 22);
      ctx.lineTo(0, 27);
      ctx.lineTo(-6, 22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  } else if (ev.kind === "mercy_rain_sprout") {
    const sproutP = smoothstep01((elapsed - 0.15) / 1.1);
    const exitFade = 1 - smoothstep01((elapsed - (dur + 0.9)) / 0.6);
    const sprAlpha = smoothstep01(sproutP / 0.18) * exitFade;
    if (sproutP > 0.01 && sprAlpha > 0.004) {
      ctx.save();
      ctx.globalAlpha *= sprAlpha;
      for (let i = 0; i < 6; i++) {
        const sx = 225 + i * 116;
        const sy = floorY + (i % 2) * 7;
        const h = (38 + (i % 3) * 14) * sproutP;
        const bend = Math.sin(tSec * 2.2 + i * 1.1) * 6.5 * sproutP;

        // Soft emerald-gold ground dew glow around each emerging shoot
        const dewG = ctx.createRadialGradient(sx, sy, 2, sx, sy, 24 * sproutP);
        dewG.addColorStop(0, "rgba(52, 211, 153, 0.28)");
        dewG.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.fillStyle = dewG;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 24 * sproutP, 7 * sproutP, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tapered organic stem
        const stemG = ctx.createLinearGradient(sx, sy, sx + bend, sy - h);
        stemG.addColorStop(0, "#059669");
        stemG.addColorStop(0.6, "#34D399");
        stemG.addColorStop(1, "#A7F3D0");
        ctx.strokeStyle = stemG;
        ctx.lineCap = "round";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + bend * 0.45, sy - h * 0.52, sx + bend, sy - h);
        ctx.stroke();

        // Paired graceful olive leaves on both sides of the stem
        drawOliveLeafShape(
          ctx,
          sx + bend * 0.95 + 8,
          sy - h + 4,
          -0.42 + bend * 0.035,
          0.56 * sproutP,
          0.32,
          palette.accent,
        );
        drawOliveLeafShape(
          ctx,
          sx + bend * 0.65 - 7,
          sy - h * 0.68,
          Math.PI + 0.48 + bend * 0.03,
          0.46 * sproutP,
          0.22,
          palette.accent,
        );
      }
      ctx.restore();
    }
  } else if (ev.kind === "celestial_crescent_halo") {
    const enterA = smoothstep01((elapsed + 0.25) / 0.45);
    const exitA = 1 - smoothstep01((elapsed - (dur + 0.6)) / 0.55);
    const moonA = enterA * exitA;
    if (moonA <= 0.004) return;
    const mx = 740;
    const my = 410 - enterA * 14 + Math.sin(tSec * 0.9) * 4;
    const R = 42;
    ctx.save();
    ctx.globalAlpha *= moonA;

    // 6-layer feathered silver-gold atmospheric lunar halo (zero hard edges)
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let li = 0; li < 6; li++) {
      const r = R * (1.8 + li * 0.95);
      const a = (0.14 - li * 0.02) * moonA;
      const g = ctx.createRadialGradient(mx, my, R * 0.2, mx, my, r);
      g.addColorStop(0, `rgba(255, 248, 224, ${a.toFixed(4)})`);
      g.addColorStop(0.55, `rgba(218, 232, 255, ${(a * 0.42).toFixed(4)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // True analytical vector crescent moon (two intersecting circular arcs — never dark circle mask!)
    const dx = 18;
    const r2 = R * 0.88;
    const xInt = (R * R - r2 * r2 + dx * dx) / (2 * dx);
    const yInt = Math.sqrt(Math.max(1, R * R - xInt * xInt));
    const a1Top = Math.atan2(-yInt, xInt);
    const a1Bot = Math.atan2(yInt, xInt);
    const a2Bot = Math.atan2(yInt, xInt - dx);
    const a2Top = Math.atan2(-yInt, xInt - dx);
    const moonGrad = ctx.createLinearGradient(mx - R, my - R, mx + R * 0.5, my + R);
    moonGrad.addColorStop(0, "#FFFDF4");
    moonGrad.addColorStop(0.6, "#F7E5B2");
    moonGrad.addColorStop(1, "#D8B364");
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(mx, my, R, a1Bot, a1Top, false);
    ctx.arc(mx + dx, my, r2, a2Top, a2Bot, true);
    ctx.closePath();
    ctx.fill();

    // Subtle twinkling constellation stars with C∞ sin^2 shimmer
    for (let i = 0; i < 9; i++) {
      const sx = 220 + ((i * 89) % 620);
      const sy = 318 + ((i * 53) % 190);
      const tw = Math.sin(tSec * (1.4 + (i % 3) * 0.45) + i * 1.7);
      const sa = (0.28 + 0.52 * tw * tw) * moonA;
      ctx.fillStyle = `rgba(255, 250, 230, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 2) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (ev.kind === "olive_blossom_bloom") {
    const enterA = smoothstep01((elapsed + 0.25) / 0.48);
    const exitA = 1 - smoothstep01((elapsed - (dur + 0.65)) / 0.55);
    const bloomA = enterA * exitA;
    if (bloomA <= 0.004) return;
    const sway = Math.sin(tSec * 1.65) * (0.04 + wind01 * 0.05);
    ctx.save();
    ctx.globalAlpha *= bloomA;
    ctx.translate(150, 390);
    ctx.rotate(sway);

    // Graceful curved olive bough entering from left sanctuary margin
    const grow = smoothstep01(pr);
    ctx.strokeStyle = "#5C4734";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.quadraticCurveTo(95 * grow, -34 * grow, 215 * grow, 16 * grow);
    ctx.stroke();

    // Unfurling paired emerald olive leaves + soft ivory-gold blossom buds
    for (let i = 0; i < 6; i++) {
      const frac = 0.22 + i * 0.14;
      if (grow < frac * 0.6) continue;
      const lf = smoothstep01((grow - frac * 0.5) / 0.45);
      const lx = -24 + 239 * frac * grow;
      const ly = -22 * Math.sin(frac * Math.PI) * grow + 16 * frac * grow;
      const side = i % 2 === 0 ? -1 : 1;
      drawOliveLeafShape(ctx, lx, ly + side * 14 * lf, side * 0.55 + sway, 0.85 * lf, 0.32 * lf, palette.accentGlow || "#F5C76B");
    }
    ctx.restore();
  }
}

function renderSingleStageEventFg(
  ctx: any,
  ev: WordStageEvent,
  tSec: number,
  palette: MotionPaletteSpec,
  floorY: number,
  actorFocus: { x: number; y: number },
  wind01: number,
): void {
  const elapsed = tSec - ev.startSec;
  if (elapsed < -0.08) return;
  const dur = Math.max(0.9, ev.endSec - ev.startSec);

  if (ev.kind === "clouds_part_godray" || ev.kind === "quran_noor_ascend") {
    const beamIn = smoothstep01((elapsed + 0.08) / 0.65);
    const beamOut = 1 - smoothstep01((elapsed - (dur + 0.55)) / 0.6);
    const beamP = beamIn * beamOut;
    if (beamP <= 0.005) return;
    const tx = actorFocus.x;
    const ty = floorY;
    const topX = 520;
    const topY = 284;

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    // 11-layer feathered volumetric Gaussian-like god-ray (ZERO sharp geometric polygon edges!)
    const layers = 11;
    for (let li = 0; li < layers; li++) {
      const frac = (li + 0.5) / layers; // 0 = widest/softest outer veil, 1 = tight luminous core
      const topHalf = 82 * (1.28 - frac * 0.88);
      const botHalf = (178 * (1.26 - frac * 0.82)) * (0.45 + 0.55 * beamP);
      const layerWeight = Math.sin(frac * Math.PI * 0.5);
      const aMid = (0.022 + 0.036 * layerWeight) * beamP;
      const aBot = (0.028 + 0.044 * layerWeight) * beamP;

      const beamGrad = ctx.createLinearGradient(topX, topY, tx, ty + 24);
      beamGrad.addColorStop(0, "rgba(255, 252, 232, 0)");
      beamGrad.addColorStop(0.18, `rgba(255, 248, 214, ${(aMid * 0.82).toFixed(4)})`);
      beamGrad.addColorStop(0.72, `rgba(248, 210, 120, ${aBot.toFixed(4)})`);
      beamGrad.addColorStop(0.92, `rgba(245, 196, 94, ${(aBot * 0.55).toFixed(4)})`);
      beamGrad.addColorStop(1, "rgba(245, 196, 94, 0)");
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(topX - topHalf, topY);
      ctx.lineTo(topX + topHalf, topY);
      ctx.lineTo(tx + botHalf, ty + 18);
      ctx.lineTo(tx - botHalf, ty + 18);
      ctx.closePath();
      ctx.fill();
    }

    // Drifting golden dust motes illuminated inside the volumetric shaft (C∞ sin^2 vertical fade)
    for (let m = 0; m < 10; m++) {
      const u = (((tSec * (0.14 + (m % 3) * 0.05) + m * 0.13) % 1) + 1) % 1;
      const mEnv = Math.sin(u * Math.PI);
      const mx = topX + (tx - topX) * u + Math.sin(tSec * 1.1 + m * 2.4) * (28 + u * 56);
      const my = topY + 35 + u * (ty - topY - 55);
      const mr = 1.6 + (m % 3) * 0.85;
      const ma = 0.58 * mEnv * mEnv * beamP;
      if (ma > 0.01) {
        const mg = ctx.createRadialGradient(mx, my, 0.4, mx, my, mr * 3.2);
        mg.addColorStop(0, `rgba(255, 253, 238, ${ma.toFixed(3)})`);
        mg.addColorStop(0.45, `rgba(248, 214, 128, ${(ma * 0.42).toFixed(3)})`);
        mg.addColorStop(1, "rgba(248, 214, 128, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, mr * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft multi-stop radial golden floor light pool tracking the actor's exact feet!
    const poolRx = 148 * (0.45 + 0.55 * beamP);
    const poolRy = 34 * (0.45 + 0.55 * beamP);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(1, poolRy / Math.max(1, poolRx));
    const poolG = ctx.createRadialGradient(0, 0, 4, 0, 0, poolRx);
    poolG.addColorStop(0, `rgba(255, 252, 232, ${(0.52 * beamP).toFixed(3)})`);
    poolG.addColorStop(0.35, `rgba(248, 212, 122, ${(0.32 * beamP).toFixed(3)})`);
    poolG.addColorStop(0.72, `rgba(226, 168, 66, ${(0.11 * beamP).toFixed(3)})`);
    poolG.addColorStop(1, "rgba(226, 168, 66, 0)");
    ctx.fillStyle = poolG;
    ctx.beginPath();
    ctx.arc(0, 0, poolRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  } else if (ev.kind === "leaf_detach_and_fall") {
    const fallSpan = Math.max(1.1, Math.min(2.6, dur * 0.78));
    const fallP = clamp01(elapsed / fallSpan);
    const leafEnter = smoothstep01((elapsed + 0.08) / 0.16);
    // Align leaf detachment smoothly with the swaying branch tip at detachment time
    const detachSway = Math.sin(ev.startSec * (2.2 + wind01 * 2.5)) * (6 + wind01 * 10);
    const liveSway = Math.sin(tSec * (2.2 + wind01 * 2.5)) * (6 + wind01 * 10);
    const preDetachBlend = 1 - smoothstep01(fallP / 0.08);
    const destX = actorFocus.x + (ev.targetX >= actorFocus.x ? 64 : -64);
    const destY = Math.min(floorY - 22, actorFocus.y);
    const pt = sampleFallingLeafPhysics({
      originX: ev.originX,
      originY: ev.originY + detachSway,
      targetX: destX,
      targetY: destY,
      progress01: fallP,
      seed: ev.eventIndex + 19,
    });
    ctx.save();
    ctx.globalAlpha *= leafEnter;
    drawOliveLeafShape(
      ctx,
      pt.x,
      pt.y + (liveSway - detachSway) * preDetachBlend,
      pt.angle,
      1.05,
      0.45 + 0.45 * fallP,
      palette.accent,
    );
    ctx.restore();
  } else if (ev.kind === "chains_shatter_physics") {
    if (elapsed >= 0 && elapsed <= 2.5) {
      const links = sampleShatteringChainsPhysics({
        originX: actorFocus.x,
        originY: actorFocus.y + 18,
        floorY,
        elapsedAfterSnapSec: elapsed,
        seed: ev.eventIndex + 11,
      });
      const fadeIn = smoothstep01(elapsed / 0.06);
      const fadeOut = 1 - smoothstep01((elapsed - 1.7) / 0.8);
      const mainAlpha = fadeIn * fadeOut;

      // Golden liberation flash & radiant kinetic sparks radiating from chain fracture point
      const sparkEnv = smoothstep01(elapsed / 0.05) * (1 - smoothstep01((elapsed - 0.12) / 0.72));
      if (sparkEnv > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const flashR = 65 + elapsed * 170;
        const fg = ctx.createRadialGradient(actorFocus.x, actorFocus.y + 18, 4, actorFocus.x, actorFocus.y + 18, flashR);
        fg.addColorStop(0, `rgba(255, 251, 232, ${(0.58 * sparkEnv).toFixed(3)})`);
        fg.addColorStop(0.42, `rgba(245, 199, 107, ${(0.28 * sparkEnv).toFixed(3)})`);
        fg.addColorStop(1, "rgba(245, 199, 107, 0)");
        ctx.fillStyle = fg;
        ctx.fillRect(actorFocus.x - flashR, actorFocus.y + 18 - flashR, flashR * 2, flashR * 2);

        for (let s = 0; s < 10; s++) {
          const ang = (s / 10) * Math.PI * 2 + 0.31;
          const dist = 28 + elapsed * (220 + (s % 3) * 65);
          const sx = actorFocus.x + Math.cos(ang) * dist;
          const sy = actorFocus.y + 18 + Math.sin(ang) * dist * 0.78 + elapsed * elapsed * 110;
          const tailX = sx - Math.cos(ang) * 16;
          const tailY = sy - Math.sin(ang) * 12;
          const sg = ctx.createLinearGradient(tailX, tailY, sx, sy);
          sg.addColorStop(0, "rgba(245, 199, 107, 0)");
          sg.addColorStop(1, `rgba(255, 248, 214, ${(0.82 * sparkEnv).toFixed(3)})`);
          ctx.strokeStyle = sg;
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3D beveled hollow metallic iron chain links
      ctx.save();
      ctx.globalAlpha *= mainAlpha * 0.96;
      for (const lk of links) {
        const w = Math.max(18, lk.w * 1.25);
        const h = Math.max(10, lk.h * 1.25);
        ctx.save();
        ctx.translate(lk.x, lk.y);
        ctx.rotate(lk.angle);

        // Dark outer bevel + metallic steel highlight gradient
        const metalG = ctx.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
        metalG.addColorStop(0, "#E2E8F0");
        metalG.addColorStop(0.35, "#94A3B8");
        metalG.addColorStop(0.72, "#475569");
        metalG.addColorStop(1, "#1E293B");
        ctx.strokeStyle = metalG;
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.roundRect(-w * 0.5, -h * 0.5, w, h, h * 0.45);
        ctx.stroke();

        // Crisp top-edge specular metallic glint
        ctx.strokeStyle = "rgba(255, 251, 235, 0.55)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-w * 0.5 + 1, -h * 0.5 + 1, w - 2, h - 2, Math.max(2, h * 0.42));
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mizan_scale_tip") {
    const enter = smoothstep01((elapsed + 0.1) / 0.45);
    const exitFade = 1 - smoothstep01((elapsed - (dur + 0.9)) / 0.55);
    const alpha = enter * exitFade;
    if (alpha <= 0.005) return;
    const tilt = sampleMizanScaleTiltRad(Math.max(0, elapsed - 0.18), "right");
    // Anchor side to stable event targetX so walking past x=540 NEVER teleports the scale 340px!
    const sx = clamp01(ev.targetX / 1080) < 0.5 ? 690 : 350;
    const baseY = floorY - 4;
    ctx.save();
    ctx.globalAlpha *= alpha * 0.98;

    // Grounded ambient occlusion floor shadow beneath stepped brass pedestal
    const aoG = ctx.createRadialGradient(sx, baseY + 3, 6, sx, baseY + 3, 64);
    aoG.addColorStop(0, "rgba(4, 8, 16, 0.62)");
    aoG.addColorStop(0.6, "rgba(4, 8, 16, 0.22)");
    aoG.addColorStop(1, "rgba(4, 8, 16, 0)");
    ctx.fillStyle = aoG;
    ctx.beginPath();
    ctx.ellipse(sx, baseY + 3, 64, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // 24K Metallic Brass Gradient for sculpted pedestal & pillar
    const brassCol = ctx.createLinearGradient(sx - 44, baseY - 190, sx + 44, baseY);
    brassCol.addColorStop(0, "#A16207");
    brassCol.addColorStop(0.32, "#FDE68A");
    brassCol.addColorStop(0.55, "#EAB308");
    brassCol.addColorStop(0.82, "#B45309");
    brassCol.addColorStop(1, "#78350F");

    // Stepped double pedestal base
    ctx.fillStyle = brassCol;
    ctx.beginPath();
    ctx.ellipse(sx, baseY, 48, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx, baseY - 7, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tapered central fluted brass pillar + ornamental finial apex
    ctx.beginPath();
    ctx.moveTo(sx - 7, baseY - 8);
    ctx.lineTo(sx - 3.6, baseY - 186);
    ctx.lineTo(sx + 3.6, baseY - 186);
    ctx.lineTo(sx + 7, baseY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx, baseY - 193, 7, 0, Math.PI * 2);
    ctx.fill();

    // Tilting sculpted crossbar with underdamped rotational inertia
    ctx.translate(sx, baseY - 176);
    ctx.rotate(tilt);

    const beamG = ctx.createLinearGradient(-92, -6, 92, 6);
    beamG.addColorStop(0, "#B45309");
    beamG.addColorStop(0.28, "#FDE68A");
    beamG.addColorStop(0.5, "#FEF9C3");
    beamG.addColorStop(0.72, "#EAB308");
    beamG.addColorStop(1, "#92400E");
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(-92, 0);
    ctx.quadraticCurveTo(0, -10, 92, 0);
    ctx.quadraticCurveTo(0, 6, -92, 0);
    ctx.closePath();
    ctx.fill();

    // Smooth pearl descent onto the right pan right as the beam reacts
    const pearlDrop = smoothstep01((elapsed - 0.02) / 0.18);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 86, 0);
      ctx.rotate(-tilt); // Pans hang vertically under gravity!

      // 3-strand delicate brass suspension chains
      ctx.strokeStyle = "rgba(253, 224, 130, 0.82)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-27, 52);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 52);
      ctx.moveTo(0, 0);
      ctx.lineTo(27, 52);
      ctx.stroke();

      // Sculpted metallic brass balance pan (beveled bowl + rim)
      const panG = ctx.createLinearGradient(-30, 50, 30, 68);
      panG.addColorStop(0, "#92400E");
      panG.addColorStop(0.4, "#FDE68A");
      panG.addColorStop(0.75, "#D97706");
      panG.addColorStop(1, "#78350F");
      ctx.fillStyle = panG;
      ctx.beginPath();
      ctx.arc(0, 52, 29, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#FEF3C7";
      ctx.beginPath();
      ctx.ellipse(0, 52, 29, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (side === 1 && pearlDrop > 0.01) {
        // Radiant luminous Noor pearl descending smoothly onto the right pan with golden halo!
        const pearlY = 42 - (1 - pearlDrop) * 32;
        const pR = 10.5 * (0.65 + 0.35 * pearlDrop);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha *= pearlDrop;
        const auraR = 44 * pearlDrop;
        const pg = ctx.createRadialGradient(0, pearlY, 2, 0, pearlY, auraR);
        pg.addColorStop(0, "rgba(255, 253, 240, 0.85)");
        pg.addColorStop(0.42, "rgba(253, 224, 130, 0.38)");
        pg.addColorStop(1, "rgba(253, 224, 130, 0)");
        ctx.fillStyle = pg;
        ctx.fillRect(-auraR, pearlY - auraR, auraR * 2, auraR * 2);
        ctx.restore();

        ctx.save();
        ctx.globalAlpha *= pearlDrop;
        const orbG = ctx.createRadialGradient(-pR * 0.3, pearlY - pR * 0.3, 1, 0, pearlY, pR);
        orbG.addColorStop(0, "#FFFFFF");
        orbG.addColorStop(0.55, "#FEF3C7");
        orbG.addColorStop(1, "#F59E0B");
        ctx.fillStyle = orbG;
        ctx.beginPath();
        ctx.arc(0, pearlY, pR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  } else if (ev.kind === "mercy_rain_sprout") {
    const rainBell = Math.sin(clamp01(elapsed / dur) * Math.PI);
    const rainAlpha = rainBell * rainBell * 0.72;
    const dropSpan = Math.max(140, floorY - 480);
    if (rainAlpha > 0.01) {
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < 24; i++) {
        // Consistent wind-driven diagonal velocity matching tapered streak vector (+dx right, +dy down)
        const spd = 640 + (i % 4) * 95;
        const uY = (((i * 163 + tSec * spd) % dropSpan) + dropSpan) % dropSpan / dropSpan;
        const ry = 480 + uY * dropSpan;
        const rx = ((((i * 97 + tSec * (spd * 0.22)) % 840) + 840) % 840) + 120;
        const sY = Math.sin(uY * Math.PI);
        const edgeFade = sY * sY;
        const streakLen = 28 + (i % 3) * 14;
        const dx = streakLen * 0.22;
        const dy = streakLen;
        const rg = ctx.createLinearGradient(rx, ry, rx + dx, ry + dy);
        rg.addColorStop(0, "rgba(186, 230, 253, 0)");
        rg.addColorStop(0.65, `rgba(186, 230, 253, ${(0.42 * rainAlpha * edgeFade).toFixed(3)})`);
        rg.addColorStop(1, `rgba(240, 249, 255, ${(0.88 * rainAlpha * edgeFade).toFixed(3)})`);
        ctx.strokeStyle = rg;
        ctx.lineWidth = 1.4 + (i % 3) * 0.45;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + dx, ry + dy);
        ctx.stroke();
      }
      // Expanding luminous mercy rain ripples on the 3D floor (C∞ smooth birth/fade)!
      for (let r = 0; r < 8; r++) {
        const ripU = (((tSec * 1.45 + r * 0.13) % 1) + 1) % 1;
        const rx = 200 + ((r * 137) % 660);
        const ry = floorY - 3 + (r % 3) * 6;
        const sR = Math.sin(ripU * Math.PI);
        const ripFade = sR * sR * (1 - ripU * 0.3);
        ctx.strokeStyle = `rgba(224, 242, 254, ${(0.64 * rainAlpha * ripFade).toFixed(3)})`;
        ctx.lineWidth = 1.8 - ripU * 0.8;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 6 + ripU * 30, 1.8 + ripU * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "water_ripples_purify") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const waterA = bell * bell;
    if (waterA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 620 + 230;
      const cy = floorY - 2;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Soft luminous turquoise-ivory floor pool reflection
      const poolG = ctx.createRadialGradient(cx, cy, 12, cx, cy, 195);
      poolG.addColorStop(0, `rgba(186, 230, 253, ${(0.34 * waterA).toFixed(3)})`);
      poolG.addColorStop(0.55, `rgba(56, 189, 248, ${(0.16 * waterA).toFixed(3)})`);
      poolG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = poolG;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 195, 42, 0, 0, Math.PI * 2);
      ctx.fill();

      // Concentric expanding C∞ purification water ripples
      for (let i = 0; i < 5; i++) {
        const uR = (((tSec * 0.85 + i * 0.2) % 1) + 1) % 1;
        const sFade = Math.sin(uR * Math.PI);
        const aR = sFade * sFade * waterA * 0.72;
        ctx.strokeStyle = `rgba(224, 242, 254, ${aR.toFixed(3)})`;
        ctx.lineWidth = 2.2 - uR * 1.1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 18 + uR * 165, 5 + uR * 32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rising luminous purification mist droplets
      for (let d = 0; d < 10; d++) {
        const dp = (((tSec * 0.95 + d * 0.1) % 1) + 1) % 1;
        const dx = cx + Math.sin(tSec * 1.8 + d * 1.9) * (35 + (d % 4) * 28);
        const dy = cy - 10 - dp * 145;
        const sD = Math.sin(dp * Math.PI);
        const da = sD * sD * waterA * 0.75;
        ctx.fillStyle = d % 3 === 0 ? `rgba(254, 243, 199, ${da.toFixed(3)})` : `rgba(186, 230, 253, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.0 + (1 - dp) * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mihrab_gold_caustics") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const caustA = bell * bell;
    if (caustA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 560 + 260;
      const cy = floorY - 4;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Shimmering 24K golden caustic light ribbons across the sanctuary floor
      for (let i = 0; i < 6; i++) {
        const phase = tSec * (0.95 + i * 0.14) + i * 1.35;
        const rx = cx + Math.sin(phase) * (88 + i * 24);
        const ry = cy - 6 + Math.cos(phase * 0.7) * 12;
        const rw = 62 + 24 * Math.sin(tSec * 1.2 + i);
        const rh = 11 + 4 * Math.cos(tSec * 1.5 + i);
        const cg = ctx.createRadialGradient(rx, ry, 2, rx, ry, rw);
        cg.addColorStop(0, `rgba(255, 246, 204, ${(0.28 * caustA).toFixed(3)})`);
        cg.addColorStop(0.52, `rgba(245, 198, 86, ${(0.12 * caustA).toFixed(3)})`);
        cg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(rx, ry, rw, rh, Math.sin(phase) * 0.08, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle arched golden shimmer halo behind floor bounce
      const archG = ctx.createRadialGradient(cx, cy - 110, 14, cx, cy - 110, 210);
      archG.addColorStop(0, `rgba(255, 248, 214, ${(0.22 * caustA).toFixed(3)})`);
      archG.addColorStop(0.55, `rgba(245, 194, 78, ${(0.09 * caustA).toFixed(3)})`);
      archG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = archG;
      ctx.fillRect(cx - 210, cy - 320, 420, 340);
      ctx.restore();
    }
  } else if (ev.kind === "starfield_sakina_drift") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const starA = bell * bell;
    if (starA > 0.008) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 14; i++) {
        const u = (((tSec * (0.04 + (i % 4) * 0.012) + i * 0.071) % 1) + 1) % 1;
        const sx = 170 + u * 700;
        const sy = 330 + ((i * 53) % 340) + Math.sin(tSec * 0.65 + i * 1.4) * 8;
        const edge = Math.sin(u * Math.PI);
        const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * (2.2 + (i % 3) * 0.6) + i * 2.1));
        const a = edge * edge * tw * starA * 0.72;
        if (a < 0.01) continue;
        const r = 1.6 + (i % 3) * 0.9;
        const sg = ctx.createRadialGradient(sx, sy, 0.5, sx, sy, r * 4.2);
        sg.addColorStop(0, `rgba(255, 251, 226, ${a.toFixed(3)})`);
        sg.addColorStop(0.45, `rgba(245, 212, 134, ${(a * 0.36).toFixed(3)})`);
        sg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "amber_brazier_sparks") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const fireA = bell * bell;
    if (fireA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 600 + 240;
      const baseY = floorY - 12;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Soft floor firelight bounce halo
      const bounceG = ctx.createRadialGradient(cx, baseY, 10, cx, baseY, 210);
      bounceG.addColorStop(0, `rgba(254, 240, 175, ${(0.34 * fireA).toFixed(3)})`);
      bounceG.addColorStop(0.52, `rgba(245, 158, 11, ${(0.18 * fireA).toFixed(3)})`);
      bounceG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bounceG;
      ctx.beginPath();
      ctx.ellipse(cx, baseY, 210, 52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Helical golden-amber embers spiraling upward (zero pop wrap via sin^2)
      for (let i = 0; i < 14; i++) {
        const ep = (((tSec * (0.72 + (i % 3) * 0.14) + i * 0.071) % 1) + 1) % 1;
        const sE = Math.sin(ep * Math.PI);
        const ea = sE * sE * fireA * 0.86;
        const ex = cx + Math.sin(tSec * 2.2 + i * 1.7 + ep * 4.8) * (24 + ep * 88);
        const ey = baseY - 16 - ep * 310;
        ctx.fillStyle = i % 3 === 0 ? `rgba(255, 251, 224, ${ea.toFixed(3)})` : `rgba(251, 191, 36, ${ea.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.0 + (1 - ep) * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sand_veil_parting_path") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const sandA = bell * bell;
    if (sandA > 0.008) {
      const partP = smoothstep01(clamp01(elapsed / Math.max(0.85, dur * 0.72)));
      const cx = clamp01(actorFocus.x / 1080) * 560 + 260;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Sunlit inlaid path beam revealed on floor as golden sand mist parts outward
      const pathW = 60 + partP * 190;
      const pathG = ctx.createRadialGradient(cx, floorY - 4, 8, cx, floorY - 4, pathW);
      pathG.addColorStop(0, `rgba(254, 243, 199, ${(0.38 * sandA * partP).toFixed(3)})`);
      pathG.addColorStop(0.6, `rgba(245, 198, 92, ${(0.16 * sandA * partP).toFixed(3)})`);
      pathG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = pathG;
      ctx.beginPath();
      ctx.ellipse(cx, floorY - 4, pathW, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Parting golden sand grains drifting symmetrically left & right
      for (let i = 0; i < 12; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const gp = (((tSec * 1.15 + i * 0.083) % 1) + 1) % 1;
        const sG = Math.sin(gp * Math.PI);
        const ga = sG * sG * sandA * 0.72;
        const gx = cx + side * (22 + partP * 75 + gp * 135);
        const gy = floorY - 12 - Math.sin(gp * Math.PI) * (36 + (i % 4) * 18);
        ctx.fillStyle = `rgba(246, 214, 146, ${ga.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(gx, gy, 1.8 + (1 - gp) * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "lantern_oil_gold_stream") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const oilA = bell * bell;
    if (oilA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 540 + 270;
      const lampY = floorY - 160;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Luminous liquid-gold oil arc & expanding sanctuary halo
      const haloR = 75 + oilA * 155;
      const haloG = ctx.createRadialGradient(cx, lampY, 8, cx, lampY, haloR);
      haloG.addColorStop(0, `rgba(255, 250, 220, ${(0.44 * oilA).toFixed(3)})`);
      haloG.addColorStop(0.45, `rgba(245, 198, 72, ${(0.22 * oilA).toFixed(3)})`);
      haloG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = haloG;
      ctx.beginPath();
      ctx.arc(cx, lampY, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(253, 224, 128, ${(0.72 * oilA).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 56, lampY - 96);
      ctx.quadraticCurveTo(cx - 14, lampY - 58, cx, lampY);
      ctx.stroke();

      // Shimmering gold droplets cascading along oil arc
      for (let i = 0; i < 6; i++) {
        const dp = (((tSec * 1.4 + i * 0.167) % 1) + 1) % 1;
        const sD = Math.sin(dp * Math.PI);
        const da = sD * sD * oilA * 0.85;
        const dx = cx - 56 * (1 - dp) * (1 - dp) - 28 * dp * (1 - dp);
        const dy = lampY - 96 * (1 - dp);
        ctx.fillStyle = `rgba(255, 246, 200, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2 + (1 - dp) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "keystone_arch_halo") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const haloA = bell * bell;
    if (haloA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 520 + 280;
      const archY = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const r = 90 + haloA * 165;
      const g = ctx.createRadialGradient(cx, archY, 10, cx, archY, r);
      g.addColorStop(0, `rgba(255, 249, 218, ${(0.44 * haloA).toFixed(3)})`);
      g.addColorStop(0.48, `rgba(245, 199, 107, ${(0.20 * haloA).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, archY, r, 0, Math.PI * 2);
      ctx.fill();

      // Rising warm limestone alignment motes
      for (let i = 0; i < 7; i++) {
        const mp = (((tSec * 1.15 + i * 0.143) % 1) + 1) % 1;
        const mS = Math.sin(mp * Math.PI);
        const ma = mS * mS * haloA * 0.78;
        const mx = cx + Math.sin(i * 2.3 + tSec * 1.3) * 86;
        const my = archY + 54 - mp * 145;
        ctx.fillStyle = `rgba(255, 244, 198, ${ma.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (1 - mp) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "charity_trough_ripples") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const ripA = bell * bell;
    if (ripA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 520 + 280;
      const fy = floorY - 12;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rp = (((tSec * 1.1 + i * 0.25) % 1) + 1) % 1;
        const rS = Math.sin(rp * Math.PI);
        const ra = rS * rS * ripA * 0.72;
        ctx.strokeStyle = `rgba(186, 242, 255, ${ra.toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, fy, 28 + rp * 165, 6 + rp * 32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Ascending turquoise-gold barakah droplets
      for (let i = 0; i < 6; i++) {
        const dp = (((tSec * 1.35 + i * 0.167) % 1) + 1) % 1;
        const dS = Math.sin(dp * Math.PI);
        const da = dS * dS * ripA * 0.78;
        const dx = cx + (i - 2.5) * 32 + Math.sin(tSec * 2.2 + i) * 8;
        const dy = fy - dp * 110;
        ctx.fillStyle = `rgba(224, 249, 255, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 1.8 + (1 - dp) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "path_clear_gold_sweep") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const sweepA = bell * bell;
    if (sweepA > 0.008) {
      const prog = smoothstep01(elapsed / Math.max(0.9, dur));
      const sx = 240 + prog * 540;
      const fy = floorY - 10;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(sx, fy, 10, sx, fy, 180);
      sg.addColorStop(0, `rgba(255, 248, 214, ${(0.42 * sweepA).toFixed(3)})`);
      sg.addColorStop(0.52, `rgba(245, 199, 107, ${(0.18 * sweepA).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(sx, fy, 180, 48, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gentle parting dust sparkles drifting away from the cleared straight path
      for (let i = 0; i < 6; i++) {
        const sp = (((tSec * 1.5 + i * 0.167) % 1) + 1) % 1;
        const sS = Math.sin(sp * Math.PI);
        const sa = sS * sS * sweepA * 0.76;
        const px = sx + (sp * 110 + (i - 2.5) * 18);
        const py = fy - 12 - Math.sin(sp * Math.PI) * (32 + (i % 3) * 14);
        ctx.fillStyle = `rgba(253, 230, 152, ${sa.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.7 + (1 - sp) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qandil_amber_cascade") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const qA = bell * bell;
    if (qA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const topY = floorY - 340;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Soft descending amber veil from hanging sanctuary qandil
      const qg = ctx.createRadialGradient(cx, topY + 60, 14, cx, topY + 120, 220);
      qg.addColorStop(0, `rgba(255, 249, 212, ${(0.44 * qA).toFixed(3)})`);
      qg.addColorStop(0.5, `rgba(248, 198, 86, ${(0.20 * qA).toFixed(3)})`);
      qg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = qg;
      ctx.beginPath();
      ctx.arc(cx, topY + 120, 220, 0, Math.PI * 2);
      ctx.fill();

      // Gently drifting golden qandil motes descending in calm harmonic sway
      for (let i = 0; i < 7; i++) {
        const mp = (((tSec * 1.05 + i * 0.143) % 1) + 1) % 1;
        const mS = Math.sin(mp * Math.PI);
        const ma = mS * mS * qA * 0.80;
        const mx = cx + Math.sin(tSec * 1.6 + i * 1.9) * (46 + (i % 3) * 24);
        const my = topY + 24 + mp * 240;
        ctx.fillStyle = `rgba(255, 240, 174, ${ma.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (1 - mp) * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tawakkul_steadfast_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const rA = bell * bell;
    if (rA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 520 + 280;
      const fy = floorY - 8;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rp = (((tSec * 0.95 + i * 0.25) % 1) + 1) % 1;
        const rS = Math.sin(rp * Math.PI);
        const ra = rS * rS * rA * 0.74;
        ctx.strokeStyle = `rgba(248, 212, 124, ${ra.toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, fy, 32 + rp * 180, 7 + rp * 34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Rising steadfast warm desert embers
      for (let i = 0; i < 6; i++) {
        const ep = (((tSec * 1.2 + i * 0.167) % 1) + 1) % 1;
        const eS = Math.sin(ep * Math.PI);
        const ea = eS * eS * rA * 0.78;
        const ex = cx + (i - 2.5) * 34 + Math.sin(tSec * 1.8 + i) * 6;
        const ey = fy - ep * 125;
        ctx.fillStyle = `rgba(255, 232, 152, ${ea.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 1.9 + (1 - ep) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sadaqah_grain_blessing") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const gA = bell * bell;
    if (gA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 520 + 280;
      const fy = floorY - 14;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Seven-ear golden grain blessing burst blooming upward (evoking Quran 2:261)
      const bg = ctx.createRadialGradient(cx, fy - 42, 8, cx, fy - 42, 165);
      bg.addColorStop(0, `rgba(255, 246, 198, ${(0.40 * gA).toFixed(3)})`);
      bg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 * gA).toFixed(3)})`);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, fy - 42, 165, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 7; i++) {
        const gp = (((tSec * 1.35 + i * 0.143) % 1) + 1) % 1;
        const gS = Math.sin(gp * Math.PI);
        const ga = gS * gS * gA * 0.84;
        const spreadAngle = ((i - 3) / 3) * 0.62;
        const gx = cx + Math.sin(spreadAngle) * gp * 145;
        const gy = fy - gp * 155 + Math.pow(gp, 2) * 28;
        ctx.fillStyle = `rgba(255, 232, 134, ${ga.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(gx, gy, 3.0, 1.8, spreadAngle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sajjadah_shukr_halo") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const sA = bell * bell;
    if (sA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 520 + 280;
      const fy = floorY - 36;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Warm emerald-gold gratitude aura radiating above folded sajjadah
      const sg = ctx.createRadialGradient(cx, fy, 10, cx, fy, 195);
      sg.addColorStop(0, `rgba(255, 248, 212, ${(0.42 * sA).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(52, 211, 153, ${(0.16 * sA).toFixed(3)})`);
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, fy, 195, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const sp = (((tSec * 1.15 + i * 0.167) % 1) + 1) % 1;
        const sSin = Math.sin(sp * Math.PI);
        const sa = sSin * sSin * sA * 0.80;
        const sx = cx + Math.sin(tSec * 1.5 + i * 1.4) * (36 + (i % 3) * 20);
        const sy = fy + 24 - sp * 175;
        ctx.fillStyle = `rgba(253, 236, 168, ${sa.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8 + (1 - sp) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "oud_incense_gold_plumes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const oA = bell * bell;
    if (oA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const fy = floorY - 30;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const op = (((tSec * 0.78 + i * 0.25) % 1) + 1) % 1;
        const oSin = Math.sin(op * Math.PI);
        const oa = oSin * oSin * oA * 0.56;
        const sway1 = Math.sin(tSec * 1.8 + i * 1.7) * 42;
        const sway2 = Math.cos(tSec * 1.4 + i * 2.1) * 54;
        const yEnd = fy - 40 - op * 240;
        ctx.strokeStyle = `rgba(255, 242, 200, ${oa.toFixed(3)})`;
        ctx.lineWidth = 4.2 - op * 2.0;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + (i - 1.5) * 18, fy);
        ctx.bezierCurveTo(cx + sway1, fy - 75, cx + sway2, yEnd + 55, cx + sway1 * 0.65, yEnd);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "fountain_crystal_ripples") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const fA = bell * bell;
    if (fA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const fy = floorY - 10;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rp = (((tSec * 1.05 + i * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(rp * Math.PI);
        const ra = rSin * rSin * fA * 0.74;
        ctx.strokeStyle = `rgba(164, 246, 248, ${ra.toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, fy, 28 + rp * 175, 6 + rp * 32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const dp = (((tSec * 1.45 + i * 0.167) % 1) + 1) % 1;
        const dSin = Math.sin(dp * Math.PI);
        const da = dSin * dSin * fA * 0.82;
        const dx = cx + (i - 2.5) * 28;
        const dy = fy - 12 - dSin * 88;
        ctx.fillStyle = `rgba(218, 252, 255, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.0 + (1 - dp) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "honey_barakah_ribbon") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const hA = bell * bell;
    if (hA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 520 + 280;
      const topY = Math.max(320, floorY - 360);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Shimmering amber healing ribbon descending gently with glowing shifa drops
      const hg = ctx.createRadialGradient(cx, floorY - 64, 8, cx, floorY - 64, 155);
      hg.addColorStop(0, `rgba(255, 238, 152, ${(0.42 * hA).toFixed(3)})`);
      hg.addColorStop(0.55, `rgba(245, 180, 56, ${(0.18 * hA).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, floorY - 64, 155, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const dp = (((tSec * 1.15 + i * 0.167) % 1) + 1) % 1;
        const dS = Math.sin(dp * Math.PI);
        const da = dS * dS * hA * 0.82;
        const dx = cx + Math.sin(dp * Math.PI * 2 + i) * 34;
        const dy = topY + dp * (floorY - topY - 22);
        ctx.fillStyle = `rgba(255, 218, 88, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(dx, dy, 2.8, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "hospitality_hearth_glow") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const wA = bell * bell;
    if (wA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 520 + 280;
      const fy = floorY - 12;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Warm Sunnah hospitality dual-ring lantern glow expanding across floor
      for (let ri = 0; ri < 2; ri++) {
        const rp = (((tSec * 0.65 + ri * 0.5) % 1) + 1) % 1;
        const rS = Math.sin(rp * Math.PI);
        const rx = 55 + rp * 195;
        const ry = 16 + rp * 42;
        ctx.strokeStyle = `rgba(255, 230, 146, ${(rS * rS * wA * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, fy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      const wg = ctx.createRadialGradient(cx, fy - 54, 10, cx, fy - 54, 185);
      wg.addColorStop(0, `rgba(255, 244, 198, ${(0.38 * wA).toFixed(3)})`);
      wg.addColorStop(0.6, `rgba(242, 184, 78, ${(0.16 * wA).toFixed(3)})`);
      wg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(cx, fy - 54, 185, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (ev.kind === "qibla_meridian_beam") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const qA = bell * bell;
    if (qA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 520 + 280;
      const fy = floorY - 10;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Crisp golden compass meridian arc + ascending guidance shaft
      const shaftG = ctx.createLinearGradient(cx, fy - 340, cx, fy);
      shaftG.addColorStop(0, "rgba(255, 244, 192, 0)");
      shaftG.addColorStop(0.55, `rgba(255, 232, 138, ${(0.28 * qA).toFixed(3)})`);
      shaftG.addColorStop(1, `rgba(255, 248, 214, ${(0.44 * qA).toFixed(3)})`);
      ctx.fillStyle = shaftG;
      ctx.beginPath();
      ctx.moveTo(cx - 26, fy - 340);
      ctx.lineTo(cx + 26, fy - 340);
      ctx.lineTo(cx + 64, fy);
      ctx.lineTo(cx - 64, fy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 240, 168, ${(0.76 * qA).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx, fy, 118, 28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (ev.kind === "rahle_noor_pillars") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const pillarA = bell * bell;
    if (pillarA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const baseY = floorY - 24;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const side of [-1, 1] as const) {
        const px = cx + side * 64;
        const sway = Math.sin(tSec * 1.1 + side) * 10;
        const pg = ctx.createLinearGradient(px, baseY, px + sway, baseY - 380);
        pg.addColorStop(0, `rgba(255, 250, 222, ${(0.36 * pillarA).toFixed(3)})`);
        pg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 * pillarA).toFixed(3)})`);
        pg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.moveTo(px - 22, baseY);
        ctx.lineTo(px + 22, baseY);
        ctx.lineTo(px + sway + 46, baseY - 380);
        ctx.lineTo(px + sway - 46, baseY - 380);
        ctx.closePath();
        ctx.fill();
      }
      // Rising gilded page-light motes
      for (let i = 0; i < 8; i++) {
        const u = (((tSec * 0.95 + i * 0.125) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const ma = sU * sU * pillarA * 0.82;
        const mx = cx + Math.sin(tSec * 1.3 + i * 1.8) * 78;
        const my = baseY - 18 - u * 310;
        ctx.fillStyle = `rgba(255, 248, 214, ${ma.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (1 - u) * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "wellspring_aqua_caustics") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const aquaA = bell * bell;
    if (aquaA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const fy = floorY - 16;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Concentric glowing turquoise-gold floor caustics
      for (let i = 0; i < 5; i++) {
        const rp = (((tSec * 1.05 + i * 0.2) % 1) + 1) % 1;
        const rS = Math.sin(rp * Math.PI);
        const ra = rS * rS * aquaA * 0.68;
        ctx.strokeStyle = i % 2 === 0 ? `rgba(165, 243, 252, ${ra.toFixed(3)})` : `rgba(253, 230, 152, ${(ra * 0.72).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(cx, fy, 26 + rp * 178, 7 + rp * 34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Ascending pearl mist droplets
      for (let i = 0; i < 7; i++) {
        const dp = (((tSec * 1.25 + i * 0.143) % 1) + 1) % 1;
        const dS = Math.sin(dp * Math.PI);
        const da = dS * dS * aquaA * 0.80;
        const dx = cx + (i - 3) * 28 + Math.sin(tSec * 2.1 + i * 1.4) * 9;
        const dy = fy - dp * 140;
        ctx.fillStyle = `rgba(224, 249, 255, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 1.9 + (1 - dp) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "brotherhood_lantern_bridge") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const bridgeA = bell * bell;
    if (bridgeA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const ay = floorY - 155;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Warm amber horizontal brotherhood light-arc connecting both silhouettes
      const bg = ctx.createRadialGradient(cx, ay, 14, cx, ay, 210);
      bg.addColorStop(0, `rgba(255, 248, 214, ${(0.44 * bridgeA).toFixed(3)})`);
      bg.addColorStop(0.45, `rgba(245, 199, 107, ${(0.22 * bridgeA).toFixed(3)})`);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(cx, ay, 210, 86, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shared golden lantern embers gliding gently left-to-right across the arc
      for (let i = 0; i < 8; i++) {
        const u = (((tSec * 0.85 + i * 0.125) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const ea = sU * sU * bridgeA * 0.84;
        const ex = cx - 150 + u * 300;
        const ey = ay - Math.sin(u * Math.PI) * 34 + Math.sin(tSec * 2.2 + i * 1.6) * 8;
        ctx.fillStyle = `rgba(255, 244, 192, ${ea.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.0 + sU * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "rosewater_hospitality_mist") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const rA = bell * bell;
    if (rA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const fy = floorY - 52;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, fy, 8, cx, fy, 185);
      rg.addColorStop(0, `rgba(255, 228, 236, ${(0.38 * rA).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(248, 206, 146, ${(0.16 * rA).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, fy, 185, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 7; i++) {
        const mp = (((tSec * 1.2 + i * 0.143) % 1) + 1) % 1;
        const mSin = Math.sin(mp * Math.PI);
        const ma = mSin * mSin * rA * 0.82;
        const mx = cx + Math.sin(tSec * 1.7 + i * 1.3) * (32 + (i % 3) * 22);
        const my = fy + 26 - mp * 170;
        ctx.fillStyle = `rgba(255, 234, 240, ${ma.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.9 + (1 - mp) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "astrolabe_celestial_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const aA = bell * bell;
    if (aA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const cy = floorY - 190;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 3; k++) {
        const rad = 64 + k * 42;
        const rot = tSec * (0.42 - k * 0.11) * (k % 2 === 0 ? 1 : -1);
        ctx.strokeStyle = `rgba(255, 232, 148, ${((0.52 - k * 0.12) * aA).toFixed(3)})`;
        ctx.lineWidth = 2.4 - k * 0.4;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, rot, rot + Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "beacon_staff_halo_beams") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const bA = bell * bell;
    if (bA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 235;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 220);
      bg.addColorStop(0, `rgba(255, 250, 214, ${(0.48 * bA).toFixed(3)})`);
      bg.addColorStop(0.5, `rgba(248, 198, 86, ${(0.20 * bA).toFixed(3)})`);
      bg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(cx, cy, 220, 0, Math.PI * 2);
      ctx.fill();
      for (let r = 0; r < 5; r++) {
        const ang = -Math.PI * 0.78 + r * 0.24 + Math.sin(tSec * 0.9 + r) * 0.04;
        ctx.strokeStyle = `rgba(255, 242, 182, ${(0.28 * bA).toFixed(3)})`;
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * 210, cy + Math.sin(ang) * 210);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "saff_golden_alignment_lines") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const saffA = bell * bell;
    if (saffA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const fy = floorY - 12;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Progressive golden saff prayer-row alignment lines sweeping softly across floor
      for (let r = 0; r < 3; r++) {
        const rowY = fy - r * 36;
        const sweep = smoothstep01(clamp01(elapsed / Math.max(0.65, dur * 0.55) - r * 0.12));
        const halfLen = (110 + r * 32) * sweep;
        if (halfLen < 4) continue;
        const lg = ctx.createLinearGradient(cx - halfLen, rowY, cx + halfLen, rowY);
        lg.addColorStop(0, "rgba(245, 199, 107, 0)");
        lg.addColorStop(0.5, `rgba(255, 246, 206, ${(0.56 * saffA * (1 - r * 0.18)).toFixed(3)})`);
        lg.addColorStop(1, "rgba(245, 199, 107, 0)");
        ctx.strokeStyle = lg;
        ctx.lineWidth = 3.2 - r * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx - halfLen, rowY);
        ctx.lineTo(cx + halfLen, rowY);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "rosewater_pearl_mist_bloom") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const mistA = bell * bell;
    if (mistA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const fy = floorY - 22;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const mg = ctx.createRadialGradient(cx, fy - 42, 10, cx, fy - 42, 185);
      mg.addColorStop(0, `rgba(255, 244, 240, ${(0.42 * mistA).toFixed(3)})`);
      mg.addColorStop(0.5, `rgba(186, 242, 232, ${(0.22 * mistA).toFixed(3)})`);
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(cx, fy - 42, 185, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 7; i++) {
        const u = (((tSec * 0.92 + i * 0.143) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const pa = sU * sU * mistA * 0.78;
        const px = cx + Math.sin(tSec * 1.4 + i * 1.9) * 86;
        const py = fy - u * 195;
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 240, 236, ${pa.toFixed(3)})` : `rgba(196, 248, 240, ${pa.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.0 + sU * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kufic_gold_spark_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const ribA = bell * bell;
    if (ribA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const baseY = floorY - 38;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let s = 0; s < 2; s++) {
        const dir = s === 0 ? -1 : 1;
        ctx.strokeStyle = `rgba(255, 238, 174, ${(0.46 * ribA).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let k = 0; k <= 16; k++) {
          const frac = k / 16;
          const x = cx + dir * (28 + frac * 112) + Math.sin(tSec * 1.8 + frac * 5.2 + s * 1.4) * 14;
          const y = baseY - frac * 260;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const u = (((tSec * 1.05 + i * 0.167) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const sa = sU * sU * ribA * 0.84;
        const sx = cx + (i - 2.5) * 34 + Math.cos(tSec * 1.9 + i * 1.3) * 12;
        const sy = baseY - u * 255;
        ctx.fillStyle = `rgba(255, 248, 214, ${sa.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2 + sU * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "astrolabe_star_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const aA = bell * bell;
    if (aA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let ring = 0; ring < 3; ring++) {
        const rad = 66 + ring * 38;
        const rot = tSec * (ring % 2 === 0 ? 0.55 : -0.42) + ring * 1.1;
        ctx.strokeStyle = `rgba(255, 232, 152, ${(aA * (0.48 - ring * 0.11)).toFixed(3)})`;
        ctx.lineWidth = 2.4 - ring * 0.4;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, rot, rot + Math.PI * 1.18);
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const sp = (((tSec * 1.15 + i * 0.167) % 1) + 1) % 1;
        const sSin = Math.sin(sp * Math.PI);
        const sa = sSin * sSin * aA * 0.85;
        const ang = i * (Math.PI / 3) + tSec * 0.28;
        const rDist = 78 + sp * 74;
        ctx.fillStyle = `rgba(255, 249, 214, ${sa.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * rDist, cy + Math.sin(ang) * rDist, 2.4 + (1 - sp) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "jasmine_blossom_mist") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const jA = bell * bell;
    if (jA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const fy = floorY - 18;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const mistG = ctx.createRadialGradient(cx, fy - 48, 12, cx, fy - 48, 185);
      mistG.addColorStop(0, `rgba(236, 255, 245, ${(0.36 * jA).toFixed(3)})`);
      mistG.addColorStop(0.5, `rgba(110, 231, 183, ${(0.18 * jA).toFixed(3)})`);
      mistG.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mistG;
      ctx.beginPath();
      ctx.arc(cx, fy - 48, 185, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 7; i++) {
        const bp = (((tSec * 0.92 + i * 0.143) % 1) + 1) % 1;
        const bSin = Math.sin(bp * Math.PI);
        const ba = bSin * bSin * jA * 0.86;
        const bx = cx + (i - 3) * 38 + Math.sin(tSec * 1.8 + i) * 14;
        const by = fy - 14 - bp * 155;
        ctx.fillStyle = `rgba(255, 252, 238, ${ba.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 3.2 + bSin * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mizan_equilibrium_gleam") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const mA = bell * bell;
    if (mA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 190;
      const halfSpan = 138 * (0.45 + 0.55 * mA);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const barG = ctx.createLinearGradient(cx - halfSpan, cy, cx + halfSpan, cy);
      barG.addColorStop(0, "rgba(245, 199, 107, 0)");
      barG.addColorStop(0.28, `rgba(255, 238, 168, ${(0.72 * mA).toFixed(3)})`);
      barG.addColorStop(0.5, `rgba(255, 252, 224, ${(0.92 * mA).toFixed(3)})`);
      barG.addColorStop(0.72, `rgba(255, 238, 168, ${(0.72 * mA).toFixed(3)})`);
      barG.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.strokeStyle = barG;
      ctx.lineWidth = 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - halfSpan, cy);
      ctx.lineTo(cx + halfSpan, cy);
      ctx.stroke();

      for (const side of [-1, 1]) {
        const px = cx + side * halfSpan * 0.72;
        const glowR = 26 + 10 * Math.sin(tSec * 2.6 + side);
        const pg = ctx.createRadialGradient(px, cy + 48, 2, px, cy + 48, glowR);
        pg.addColorStop(0, `rgba(255, 248, 212, ${(0.62 * mA).toFixed(3)})`);
        pg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, cy + 48, glowR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "saff_carpet_gold_weave") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const wA = bell * bell;
    if (wA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const fy = floorY - 12;
      const span = 120 + 180 * clamp01(elapsed / Math.max(0.8, dur * 0.7));
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createLinearGradient(cx - span, fy, cx + span, fy);
      sg.addColorStop(0, "rgba(52, 211, 153, 0)");
      sg.addColorStop(0.25, `rgba(52, 211, 153, ${(0.28 * wA).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(255, 240, 178, ${(0.44 * wA).toFixed(3)})`);
      sg.addColorStop(0.75, `rgba(52, 211, 153, ${(0.28 * wA).toFixed(3)})`);
      sg.addColorStop(1, "rgba(52, 211, 153, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(cx - span, fy - 18, span * 2, 28);
      for (let i = -2; i <= 2; i++) {
        const rx = cx + i * 54;
        const pulse = 0.5 + 0.5 * Math.sin(tSec * 2.4 + i * 0.9);
        ctx.strokeStyle = `rgba(255, 242, 186, ${((0.28 + 0.36 * pulse) * wA).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(rx - 14, fy - 4);
        ctx.lineTo(rx, fy - 16);
        ctx.lineTo(rx + 14, fy - 4);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cistern_water_prism_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const cA = bell * bell;
    if (cA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const fy = floorY - 38;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 6; k++) {
        const dp = (((tSec * 1.15 + k * 0.167) % 1) + 1) % 1;
        const dSin = Math.sin(dp * Math.PI);
        const da = dSin * dSin * cA * 0.80;
        const dir = k % 2 === 0 ? 1 : -1;
        const px = cx + dir * (18 + dp * 115);
        const py = fy - Math.sin(dp * Math.PI) * 110 + dp * 26;
        ctx.fillStyle = `rgba(176, 242, 255, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 3.2 + 1.8 * dSin, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "codex_calligraphy_light_ribbon") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const lA = bell * bell;
    if (lA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const fy = floorY - 96;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rp = (((tSec * 0.65 + i * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(rp * Math.PI);
        const ra = rSin * rSin * lA * 0.68;
        const y0 = fy - rp * 190;
        const sway = Math.sin(tSec * 1.8 + i * 1.5) * 32;
        ctx.strokeStyle = `rgba(255, 242, 188, ${ra.toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 56 + sway, y0 + 26);
        ctx.quadraticCurveTo(cx + sway * 0.4, y0 - 18, cx + 56 - sway * 0.6, y0 - 42);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qandil_polish_starburst") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const qA = bell * bell;
    if (qA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glowR = 135 * (0.5 + 0.5 * qA);
      const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, glowR);
      rg.addColorStop(0, `rgba(255, 250, 218, ${(0.56 * qA).toFixed(3)})`);
      rg.addColorStop(0.45, `rgba(245, 199, 107, ${(0.28 * qA).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.24;
        const r1 = 26;
        const r2 = 64 + 62 * qA;
        ctx.strokeStyle = `rgba(255, 245, 198, ${(0.48 * qA).toFixed(3)})`;
        ctx.lineWidth = i % 2 === 0 ? 3.0 : 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "pool_lantern_ripple_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const pA = bell * bell;
    if (pA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const py = floorY - 20;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rp = (((tSec * 0.78 + i * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(rp * Math.PI);
        const ra = rSin * rSin * pA * 0.76;
        ctx.strokeStyle = `rgba(255, 244, 196, ${ra.toFixed(3)})`;
        ctx.lineWidth = 2.6 - rp * 1.1;
        ctx.beginPath();
        ctx.ellipse(cx, py, 32 + rp * 195, 8 + rp * 44, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      const poolGlow = ctx.createRadialGradient(cx, py, 6, cx, py, 145);
      poolGlow.addColorStop(0, `rgba(255, 250, 214, ${(0.34 * pA).toFixed(3)})`);
      poolGlow.addColorStop(0.5, `rgba(56, 189, 248, ${(0.14 * pA).toFixed(3)})`);
      poolGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = poolGlow;
      ctx.beginPath();
      ctx.ellipse(cx, py, 145, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (ev.kind === "compass_arch_geometry_trace") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const cA = bell * bell;
    if (cA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const baseY = floorY - 120;
      const archR = 148;
      const archOff = 54;
      const beta = Math.acos(archOff / archR);
      const sweep = clamp01(elapsed / Math.max(0.9, dur * 0.72)) * beta;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 238, 172, ${(0.78 * cA).toFixed(3)})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx + archOff, baseY, archR, Math.PI, Math.PI + sweep, false);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - archOff, baseY, archR, 0, -sweep, true);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const sp = (((tSec * 1.1 + i * 0.167) % 1) + 1) % 1;
        const sSin = Math.sin(sp * Math.PI);
        const a = -Math.PI * 0.5 + (i - 2.5) * 0.36;
        const px = cx + Math.cos(a) * (105 + sp * 35);
        const py = baseY - 60 + Math.sin(a) * (105 + sp * 35);
        ctx.fillStyle = `rgba(255, 250, 224, ${(sSin * sSin * cA * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cedar_lattice_gold_dust") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const cA = bell * bell;
    if (cA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Rotating geometric 8-point cedar mihrab star outline
      const starR = 72 + 22 * cA;
      ctx.strokeStyle = `rgba(255, 232, 152, ${(0.52 * cA).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const ang = (i * Math.PI) / 8 + tSec * 0.22;
        const rad = i % 2 === 0 ? starR : starR * 0.56;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const u = (((tSec * 0.92 + i * 0.125) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const da = sU * sU * cA * 0.86;
        const dx = cx + (i - 3.5) * 34 + Math.sin(tSec * 1.9 + i * 1.2) * 14;
        const dy = cy - 42 + u * 180;
        ctx.fillStyle = `rgba(255, 244, 198, ${da.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.6 + (1 - u) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "shadirvan_ripple_mist") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const fA = bell * bell;
    if (fA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const fy = floorY - 26;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const mg = ctx.createRadialGradient(cx, fy - 40, 10, cx, fy - 40, 190);
      mg.addColorStop(0, `rgba(218, 252, 255, ${(0.38 * fA).toFixed(3)})`);
      mg.addColorStop(0.55, `rgba(56, 189, 248, ${(0.18 * fA).toFixed(3)})`);
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(cx, fy - 40, 190, 0, Math.PI * 2);
      ctx.fill();

      for (let r = 0; r < 3; r++) {
        const u = (((tSec * 0.78 + r * 0.333) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        ctx.strokeStyle = `rgba(224, 250, 255, ${(sU * sU * fA * 0.68).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, fy, 42 + u * 165, 11 + u * 34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sadaqah_ribbon_barakah") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const sA = bell * bell;
    if (sA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const baseY = floorY - 40;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const side of [-1, 1]) {
        ctx.strokeStyle = `rgba(255, 228, 134, ${(0.64 * sA).toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(cx + side * 26, baseY);
        ctx.bezierCurveTo(
          cx + side * (78 + Math.sin(tSec * 1.8) * 16),
          baseY - 95,
          cx + side * (36 - Math.cos(tSec * 1.6) * 18),
          baseY - 190,
          cx + side * 62,
          baseY - 265,
        );
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const u = (((tSec * 0.96 + i * 0.167) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const px = cx + (i - 2.5) * 36 + Math.sin(tSec * 2.0 + i) * 12;
        const py = baseY - u * 250;
        ctx.fillStyle = `rgba(255, 248, 212, ${(sU * sU * sA * 0.88).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.5 + sU * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "zamzam_crystal_arc_ripples") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const zA = bell * bell;
    if (zA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const fy = floorY - 34;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rp = (((tSec * 0.82 + i * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(rp * Math.PI);
        const rx = 46 + rp * 168;
        ctx.strokeStyle = `rgba(176, 244, 255, ${(rSin * rSin * zA * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, fy + 20, rx, rx * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 5; k++) {
        const dp = (((tSec * 1.25 + k * 0.2) % 1) + 1) % 1;
        const dSin = Math.sin(dp * Math.PI);
        const px = cx + (k - 2) * 34 * dp;
        const py = fy - Math.sin(dp * Math.PI) * 118 + 16;
        ctx.fillStyle = `rgba(220, 252, 255, ${(dSin * dSin * zA * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 3.0 + 1.4 * dSin, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qibla_compass_meridian_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const qA = bell * bell;
    if (qA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const cy = floorY - 120;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createLinearGradient(cx, cy + 90, cx, cy - 230);
      rg.addColorStop(0, `rgba(255, 244, 194, ${(0.52 * qA).toFixed(3)})`);
      rg.addColorStop(0.6, `rgba(245, 199, 107, ${(0.24 * qA).toFixed(3)})`);
      rg.addColorStop(1, "rgba(245, 199, 107, 0)");
      ctx.fillStyle = rg;
      ctx.fillRect(cx - 26, cy - 230, 52, 320);

      for (let i = 0; i < 2; i++) {
        const rot = tSec * (i === 0 ? 0.55 : -0.42);
        const rad = 76 + i * 38;
        ctx.strokeStyle = `rgba(255, 236, 174, ${(0.44 * qA).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, rot, rot + Math.PI * 0.72);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "minbar_cedar_golden_motifs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const mA = bell * bell;
    if (mA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const fy = floorY - 82;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const sp = (((tSec * 0.78 + i * 0.2) % 1) + 1) % 1;
        const sSin = Math.sin(sp * Math.PI);
        const sx = cx + (i - 2) * 42 + Math.sin(tSec * 1.9 + i) * 14;
        const sy = fy - sp * 176;
        const sz = 7 + 4 * sSin;
        ctx.strokeStyle = `rgba(255, 238, 176, ${(sSin * sSin * mA * 0.72).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(sx, sy - sz);
        ctx.lineTo(sx + sz, sy);
        ctx.lineTo(sx, sy + sz);
        ctx.lineTo(sx - sz, sy);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "imaret_mercy_steam_plume") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const sA = bell * bell;
    if (sA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const fy = floorY - 56;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Warm amber hearth aura
      const hg = ctx.createRadialGradient(cx, fy, 8, cx, fy, 128 * (0.6 + 0.4 * sA));
      hg.addColorStop(0, `rgba(255, 222, 134, ${(0.34 * sA).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, fy, 128 * (0.6 + 0.4 * sA), 0, Math.PI * 2);
      ctx.fill();

      // Rising C∞ mercy steam ribbons & glowing hospitality embers
      for (let i = 0; i < 5; i++) {
        const loop = (((tSec * 0.48 + i * 0.2) % 1) + 1) % 1;
        const lSin = Math.sin(loop * Math.PI);
        const ra = lSin * lSin * sA * 0.56;
        const sx = cx + (i - 2) * 34 + Math.sin(tSec * 1.9 + i * 1.4) * 14;
        const sy = fy - loop * 195;
        ctx.strokeStyle = `rgba(255, 248, 220, ${ra.toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 24);
        ctx.quadraticCurveTo(sx + 14, sy, sx - 8, sy - 24);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "clepsydra_time_ripples") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const cA = bell * bell;
    if (cA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const fy = floorY - 34;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Rhythmic falling luminous water drops
      for (let d = 0; d < 2; d++) {
        const dLoop = (((tSec * 0.95 + d * 0.5) % 1) + 1) % 1;
        const dSin = Math.sin(dLoop * Math.PI);
        const dy = fy - 240 + dLoop * 240;
        ctx.fillStyle = `rgba(176, 248, 255, ${(dSin * dSin * cA * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(cx, dy, 4.2, 8.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Expanding concentric turquoise-gold water-clock ripples
      for (let r = 0; r < 3; r++) {
        const rLoop = (((tSec * 0.72 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(rLoop * Math.PI);
        const rx = 26 + rLoop * 146;
        const ry = 7 + rLoop * 32;
        ctx.strokeStyle = `rgba(255, 242, 186, ${(rSin * rSin * cA * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, fy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cedar_star_craft_sparks") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const kA = bell * bell;
    if (kA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 175;
      const r = 46 * (0.55 + 0.45 * kA);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Subtle luminous 8-point geometric Rub-el-Hizb craft blueprint halo
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = `rgba(255, 238, 168, ${(0.58 * kA).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      for (let sq = 0; sq < 2; sq++) {
        ctx.save();
        ctx.rotate(sq * (Math.PI / 4) + tSec * 0.12);
        ctx.strokeRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
      ctx.restore();

      // Golden cedar-shaving sparks drifting outward with C∞ fade
      for (let i = 0; i < 6; i++) {
        const sLoop = (((tSec * 0.64 + i * 0.166) % 1) + 1) % 1;
        const sSin = Math.sin(sLoop * Math.PI);
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const dist = 24 + sLoop * 112;
        ctx.fillStyle = `rgba(255, 246, 198, ${(sSin * sSin * kA * 0.84).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 2.8 + sSin * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mashrabiya_sunbeam_grid") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const mA = bell * bell;
    if (mA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const topY = Math.max(305, floorY - 460);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = -2; i <= 2; i++) {
        const bx = cx + i * 52;
        const beamG = ctx.createLinearGradient(bx, topY, bx + i * 34, floorY - 12);
        beamG.addColorStop(0, `rgba(255, 248, 212, ${(0.34 * mA).toFixed(3)})`);
        beamG.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 * mA).toFixed(3)})`);
        beamG.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = beamG;
        ctx.beginPath();
        ctx.moveTo(bx - 12, topY);
        ctx.lineTo(bx + 12, topY);
        ctx.lineTo(bx + i * 34 + 36, floorY - 12);
        ctx.lineTo(bx + i * 34 - 36, floorY - 12);
        ctx.closePath();
        ctx.fill();
      }
      for (let k = 0; k < 5; k++) {
        const u = (((tSec * 0.65 + k * 0.2) % 1) + 1) % 1;
        const env = Math.sin(u * Math.PI);
        const mx = cx + (k - 2) * 56 + Math.sin(tSec * 1.3 + k) * 14;
        const my = topY + 60 + u * (floorY - topY - 120);
        ctx.strokeStyle = `rgba(255, 244, 196, ${(env * env * mA * 0.72).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(mx, my - 9);
        ctx.lineTo(mx + 9, my);
        ctx.lineTo(mx, my + 9);
        ctx.lineTo(mx - 9, my);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sanctuary_lamp_oil_gleam") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const oA = bell * bell;
    if (oA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 215;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glowR = 138 * (0.45 + 0.55 * oA);
      const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, glowR);
      rg.addColorStop(0, `rgba(255, 250, 214, ${(0.54 * oA).toFixed(3)})`);
      rg.addColorStop(0.5, `rgba(245, 199, 107, ${(0.24 * oA).toFixed(3)})`);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        const dp = (((tSec * 0.95 + i * 0.25) % 1) + 1) % 1;
        const dEnv = Math.sin(dp * Math.PI);
        const dx = cx + Math.sin(i * 1.9) * 18;
        const dy = cy - 75 + dp * 90;
        ctx.fillStyle = `rgba(255, 236, 152, ${(dEnv * dEnv * oA * 0.84).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(dx, dy, 3.2, 6.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kufic_parchment_gold_ribbon") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const kA = bell * bell;
    if (kA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 190;
      const span = 160 * (0.3 + 0.7 * clamp01(elapsed / Math.max(0.8, dur * 0.65)));
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = -1; r <= 1; r++) {
        const ry = cy + r * 36;
        const wave = Math.sin(tSec * 2.1 + r * 1.2) * 10;
        ctx.strokeStyle = `rgba(255, 240, 178, ${((0.68 - Math.abs(r) * 0.14) * kA).toFixed(3)})`;
        ctx.lineWidth = r === 0 ? 3.8 : 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - span, ry);
        ctx.quadraticCurveTo(cx, ry - 18 + wave, cx + span, ry);
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const u = (((tSec * 0.85 + i * 0.167) % 1) + 1) % 1;
        const sEnv = Math.sin(u * Math.PI);
        const px = cx - span + u * span * 2;
        const py = cy + Math.sin(u * Math.PI * 2 + i) * 34;
        ctx.fillStyle = `rgba(255, 250, 224, ${(sEnv * sEnv * kA * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "candelabra_amber_flares") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const cA = bell * bell;
    if (cA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 175;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 175);
      cg.addColorStop(0, `rgba(255, 250, 214, ${(0.46 * cA).toFixed(3)})`);
      cg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.20 * cA).toFixed(3)})`);
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, 175, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const u = (((tSec * 0.84 + i * 0.167) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const fx = cx + (i - 2.5) * 34 + Math.sin(tSec * 2.1 + i) * 10;
        const fy = cy + 60 - u * 185;
        ctx.fillStyle = `rgba(255, 244, 188, ${(sU * sU * cA * 0.86).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2 + sU * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "iftar_hospitality_lantern_glow") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const hA = bell * bell;
    if (hA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 120;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 210);
      hg.addColorStop(0, `rgba(255, 244, 200, ${(0.42 * hA).toFixed(3)})`);
      hg.addColorStop(0.55, `rgba(245, 172, 72, ${(0.18 * hA).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, cy, 210, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.72 + i * 0.2) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const rx = cx + Math.cos(i * 1.3 + tSec * 0.9) * (54 + u * 56);
        const ry = cy + 28 - u * 160;
        ctx.fillStyle = `rgba(255, 236, 172, ${(sU * sU * hA * 0.82).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(rx, ry, 2.8 + sU * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qibla_meridian_light_compass") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const qA = bell * bell;
    if (qA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = floorY - 140;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Vertical golden Qibla meridian ray
      const qg = ctx.createLinearGradient(cx, floorY - 20, cx, floorY - 340);
      qg.addColorStop(0, `rgba(255, 246, 206, ${(0.56 * qA).toFixed(3)})`);
      qg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.28 * qA).toFixed(3)})`);
      qg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.strokeStyle = qg;
      ctx.lineWidth = 6.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, floorY - 20);
      ctx.lineTo(cx, floorY - 340);
      ctx.stroke();

      // Concentric calibrated azimuth arcs
      for (let r = 0; r < 3; r++) {
        const u = (((tSec * 0.65 + r * 0.333) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        ctx.strokeStyle = `rgba(255, 242, 184, ${(sU * sU * qA * 0.66).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, 48 + u * 118, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sanctuary_beacon_ember_rise") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const bx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const by = floorY - 170;
      ctx.globalCompositeOperation = "screen";
      const grad = ctx.createRadialGradient(bx, by - 30, 12, bx, by - 30, 200);
      grad.addColorStop(0, `rgba(255, 228, 140, ${(0.38 * env).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(245, 168, 56, ${(0.16 * env).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bx, by - 30, 200, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 8; i++) {
        const u = (((tSec * (0.46 + (i % 3) * 0.11) + i * 0.125) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const ex = bx + Math.sin(tSec * 1.9 + i * 1.7) * (50 + (i % 4) * 20) + wind01 * 22 * u;
        const ey = by + 40 - u * 290;
        ctx.fillStyle = `rgba(255, 242, 186, ${(sU * sU * env * 0.84).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.0 + sU * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "oasis_channel_shimmer_stream") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const oy = floorY - 12;
      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.54 + i * 0.20) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const rx = 240 + u * 560;
        ctx.strokeStyle = `rgba(178, 246, 255, ${(sU * sU * env * 0.64).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.ellipse(rx, oy - 8, 36 + sU * 22, 7.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 5; k++) {
        const mu = (((tSec * 0.62 + k * 0.20) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        ctx.fillStyle = `rgba(148, 244, 214, ${(mSin * mSin * env * 0.68).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(320 + k * 105 + Math.sin(tSec * 2.1 + k) * 14, oy - 24 - mu * 130, 2.2 + mSin * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "muqarnas_celestial_gold_lattice") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = Math.max(360, Math.min(540, ev.originY));
      ctx.translate(cx, cy);
      ctx.rotate(tSec * 0.14);
      const r = 82 + 24 * env;
      ctx.strokeStyle = `rgba(255, 232, 148, ${(0.56 * env).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      for (let sq = 0; sq < 2; sq++) {
        ctx.save();
        ctx.rotate((sq * Math.PI) / 4);
        ctx.strokeRect(-r * 0.68, -r * 0.68, r * 1.36, r * 1.36);
        ctx.restore();
      }
      ctx.strokeStyle = `rgba(255, 246, 206, ${(0.34 * env).toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (ev.kind === "qandil_star_filigree_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const cy = Math.max(360, Math.min(540, ev.originY));
      ctx.globalCompositeOperation = "screen";
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 210);
      grad.addColorStop(0, `rgba(255, 240, 176, ${(0.38 * env).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(245, 192, 72, ${(0.16 * env).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 210, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy);
      ctx.rotate(tSec * 0.16);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = `rgba(255, 236, 156, ${(0.44 * env).toFixed(3)})`;
        ctx.lineWidth = i % 2 === 0 ? 3.2 : 2.0;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
        ctx.lineTo(Math.cos(a) * (135 + 32 * env), Math.sin(a) * (135 + 32 * env));
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ibrik_crystal_ripple_mist") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const oy = floorY - 14;
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      for (let i = 0; i < 4; i++) {
        const ru = (((tSec * 0.64 + i * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(186, 248, 255, ${(rSin * rSin * env * 0.66).toFixed(3)})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 26 + ru * 145, 6 + ru * 22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 6; k++) {
        const mu = (((tSec * 0.58 + k * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        ctx.fillStyle = `rgba(165, 243, 252, ${(mSin * mSin * env * 0.68).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + (k - 2.5) * 48 + Math.sin(tSec * 2.1 + k) * 14, oy - 18 - mu * 136, 2.2 + mSin * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "muqarnas_artisan_gold_dust") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 500 + 290;
      const baseY = floorY - 110;
      for (let i = 0; i < 9; i++) {
        const du = (((tSec * (0.44 + (i % 3) * 0.10) + i * 0.111) % 1) + 1) % 1;
        const dSin = Math.sin(du * Math.PI);
        const dx = cx + Math.sin(tSec * 1.8 + i * 1.6) * (62 + (i % 4) * 24) + wind01 * 20 * du;
        const dy = baseY - du * 265;
        ctx.fillStyle = `rgba(255, 240, 178, ${(dSin * dSin * env * 0.80).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 1.9 + dSin * 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "candelabra_triple_gold_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      const baseY = floorY - 190;
      for (let i = -1; i <= 1; i++) {
        const rx = cx + i * 54;
        const g = ctx.createLinearGradient(rx, baseY - 210, rx, floorY);
        g.addColorStop(0, "rgba(255, 244, 186, 0)");
        g.addColorStop(0.5, `rgba(255, 232, 142, ${(0.28 * env).toFixed(3)})`);
        g.addColorStop(1, "rgba(245, 190, 72, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(rx - 18, baseY - 210, 36, floorY - (baseY - 210));
      }
      for (let k = 0; k < 6; k++) {
        const eu = (((tSec * 0.62 + k * 0.166) % 1) + 1) % 1;
        const eSin = Math.sin(eu * Math.PI);
        ctx.fillStyle = `rgba(255, 244, 184, ${(eSin * eSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + (k - 2.5) * 34 + Math.sin(tSec * 2.2 + k) * 12, baseY + 40 - eu * 210, 2.0 + eSin * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "zamzam_mist_prism_ripples") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const oy = floorY - 14;
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      for (let i = 0; i < 4; i++) {
        const ru = (((tSec * 0.62 + i * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(196, 250, 255, ${(rSin * rSin * env * 0.68).toFixed(3)})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 28 + ru * 148, 6 + ru * 22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 6; k++) {
        const mu = (((tSec * 0.56 + k * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        ctx.fillStyle = `rgba(186, 248, 255, ${(mSin * mSin * env * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + (k - 2.5) * 46 + Math.sin(tSec * 2.0 + k) * 14, oy - 18 - mu * 142, 2.2 + mSin * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "marble_rosette_chisel_sparks") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const cy = floorY - 175;
      ctx.translate(cx, cy);
      ctx.rotate(tSec * 0.18);
      ctx.strokeStyle = `rgba(255, 240, 178, ${(0.44 * env).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const r = i % 2 === 0 ? 78 + 22 * env : 42 + 12 * env;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const du = (((tSec * 0.52 + k * 0.125) % 1) + 1) % 1;
        const dSin = Math.sin(du * Math.PI);
        const a = (k / 8) * Math.PI * 2;
        ctx.fillStyle = `rgba(255, 248, 214, ${(dSin * dSin * env * 0.80).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (36 + du * 78), Math.sin(a) * (36 + du * 78), 2.0 + dSin * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "astrolabe_celestial_reticle_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const aA = bell * bell;
    if (aA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const cy = floorY - 220;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const u = (((tSec * 0.58 + r * 0.333) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const rad = 52 + u * 134;
        ctx.strokeStyle = `rgba(255, 244, 192, ${(sU * sU * aA * 0.64).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, -Math.PI * 0.85 + r * 0.2, -Math.PI * 0.15 + r * 0.2);
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const u = (((tSec * 0.72 + i * 0.167) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const ang = i * 1.05 + tSec * 0.55;
        const px = cx + Math.cos(ang) * (48 + u * 96);
        const py = cy + Math.sin(ang) * (36 + u * 64);
        ctx.fillStyle = `rgba(255, 250, 218, ${(sU * sU * aA * 0.84).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.2 + sU * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "charity_hearth_warmth_wisps") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const wA = bell * bell;
    if (wA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const cy = floorY - 125;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const hg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 195);
      hg.addColorStop(0, `rgba(255, 244, 196, ${(0.40 * wA).toFixed(3)})`);
      hg.addColorStop(0.55, `rgba(235, 168, 72, ${(0.18 * wA).toFixed(3)})`);
      hg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, cy, 195, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.70 + i * 0.2) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const wx = cx + (i - 2) * 32 + Math.sin(tSec * 1.9 + i) * 14;
        const wy = cy + 36 - u * 188;
        ctx.strokeStyle = `rgba(255, 248, 214, ${(sU * sU * wA * 0.68).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx, wy + 18);
        ctx.quadraticCurveTo(wx + 12, wy, wx - 4, wy - 18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "zellige_turquoise_prism_glints") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const zA = bell * bell;
    if (zA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 480 + 300;
      const cy = floorY - 155;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const zg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 185);
      zg.addColorStop(0, `rgba(148, 244, 248, ${(0.38 * zA).toFixed(3)})`);
      zg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 * zA).toFixed(3)})`);
      zg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = zg;
      ctx.beginPath();
      ctx.arc(cx, cy, 185, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 6; i++) {
        const u = (((tSec * 0.76 + i * 0.167) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const gx = cx + Math.cos(i * 1.1 + tSec * 0.8) * (44 + u * 86);
        const gy = cy + Math.sin(i * 1.1 + tSec * 0.8) * (32 + u * 62);
        const sz = 4.5 + sU * 5.0;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(Math.PI / 4 + tSec * 0.6);
        ctx.fillStyle = i % 2 === 0
          ? `rgba(162, 248, 250, ${(sU * sU * zA * 0.80).toFixed(3)})`
          : `rgba(255, 244, 188, ${(sU * sU * zA * 0.80).toFixed(3)})`;
        ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      }
      ctx.restore();
    }
  } else if (ev.kind === "astrolabe_meridian_star_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = Math.min(floorY - 230, 520);
      const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 195);
      rg.addColorStop(0, `rgba(255, 238, 168, ${(0.32 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(255, 238, 168, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 195, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy);
      ctx.rotate(tSec * 0.14);
      ctx.strokeStyle = `rgba(255, 232, 148, ${(0.48 * env).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 88 + 18 * env, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 246, 204, ${(0.36 * env).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 126 + 22 * env, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rIn = 88 + 18 * env;
        const rOut = 126 + 22 * env;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "brazier_amber_hearth_sparks") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      const baseY = floorY - 36;
      const hg = ctx.createRadialGradient(cx, baseY - 24, 10, cx, baseY - 24, 170);
      hg.addColorStop(0, `rgba(255, 206, 104, ${(0.36 * env).toFixed(3)})`);
      hg.addColorStop(1, "rgba(217, 119, 6, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(cx, baseY - 24, 170, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 9; i++) {
        const eu = (((tSec * (0.48 + (i % 3) * 0.10) + i * 0.111) % 1) + 1) % 1;
        const eSin = Math.sin(eu * Math.PI);
        const ex = cx + Math.sin(tSec * 2.0 + i * 1.7) * (46 + (i % 3) * 24) + wind01 * 22 * eu;
        const ey = baseY - 12 - eu * 250;
        ctx.fillStyle = `rgba(255, 232, 146, ${(eSin * eSin * env * 0.84).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.0 + eSin * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "pomegranate_blossom_dew_glint") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      const oy = floorY - 12;
      for (let i = 0; i < 3; i++) {
        const ru = (((tSec * 0.60 + i * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(186, 248, 232, ${(rSin * rSin * env * 0.64).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 28 + ru * 140, 6 + ru * 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 7; k++) {
        const bu = (((tSec * 0.46 + k * 0.143) % 1) + 1) % 1;
        const bSin = Math.sin(bu * Math.PI);
        const bx = cx + (k - 3) * 44 + Math.sin(tSec * 1.9 + k * 1.4) * 16;
        const by = oy - 24 - bu * 165;
        ctx.fillStyle = k % 2 === 0
          ? `rgba(252, 165, 165, ${(bSin * bSin * env * 0.74).toFixed(3)})`
          : `rgba(167, 243, 208, ${(bSin * bSin * env * 0.74).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 2.2 + bSin * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qandil_olive_amber_aurora") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 250;
      const ag = ctx.createRadialGradient(cx, cy, 10, cx, cy, 175);
      ag.addColorStop(0, `rgba(255, 236, 152, ${(0.36 * env).toFixed(3)})`);
      ag.addColorStop(1, "rgba(245, 180, 62, 0)");
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(cx, cy, 175, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        const ru = (((tSec * 0.46 + i * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(255, 240, 176, ${(rSin * rSin * env * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, 24 + ru * 116, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kufic_gold_ink_shimmer") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 140;
      for (let k = 0; k < 8; k++) {
        const ku = (((tSec * 0.44 + k * 0.125) % 1) + 1) % 1;
        const kSin = Math.sin(ku * Math.PI);
        const kx = cx + (k - 3.5) * 42 + Math.sin(tSec * 1.8 + k * 1.3) * 14 + wind01 * 18 * ku;
        const ky = cy + 20 - ku * 195;
        ctx.fillStyle = `rgba(255, 232, 138, ${(kSin * kSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(kx, ky - 5);
        ctx.lineTo(kx + 4, ky);
        ctx.lineTo(kx, ky + 5);
        ctx.lineTo(kx - 4, ky);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sabil_crystal_water_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 14;
      for (let i = 0; i < 3; i++) {
        const ru = (((tSec * 0.58 + i * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(153, 246, 228, ${(rSin * rSin * env * 0.68).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 26 + ru * 142, 6 + ru * 22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let d = 0; d < 6; d++) {
        const du = (((tSec * 0.62 + d * 0.166) % 1) + 1) % 1;
        const dSin = Math.sin(du * Math.PI);
        const dx = cx + (d - 2.5) * 32;
        const dy = oy - 16 - dSin * 88;
        ctx.fillStyle = `rgba(204, 251, 241, ${(dSin * dSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2 + dSin * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "chandelier_tiered_gold_shafts") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const cA = bell * bell;
    if (cA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      const topY = 320;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = -2; i <= 2; i++) {
        const bx = cx + i * 56;
        const g = ctx.createLinearGradient(bx, topY, bx + i * 24, floorY - 30);
        g.addColorStop(0, `rgba(255, 240, 174, ${(0.28 * cA).toFixed(3)})`);
        g.addColorStop(0.65, `rgba(245, 198, 98, ${(0.12 * cA).toFixed(3)})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx - 16, topY);
        ctx.lineTo(bx + 16, topY);
        ctx.lineTo(bx + i * 24 + 44, floorY - 30);
        ctx.lineTo(bx + i * 24 - 44, floorY - 30);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sadaqah_grain_sparkle_cascade") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const gA = bell * bell;
    if (gA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      const cy = floorY - 120;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 175);
      glow.addColorStop(0, `rgba(255, 232, 138, ${(0.36 * gA).toFixed(3)})`);
      glow.addColorStop(0.6, `rgba(245, 184, 72, ${(0.16 * gA).toFixed(3)})`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 175, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 7; i++) {
        const u = (((tSec * 0.84 + i * 0.143) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const px = cx + Math.sin(i * 1.9 + tSec * 0.9) * (36 + u * 64);
        const py = cy + 28 - u * 165;
        ctx.fillStyle = `rgba(255, 242, 172, ${(sU * sU * gA * 0.82).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(px, py, 3.2 + sU * 2.2, 5.2 + sU * 2.8, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mason_plumb_geometry_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const mA = bell * bell;
    if (mA > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      const cy = floorY - 190;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(255, 236, 166, ${(0.52 * mA).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 165);
      ctx.lineTo(cx, floorY - 24);
      ctx.stroke();

      for (let r = 0; r < 3; r++) {
        const rad = 52 + r * 46 + Math.sin(tSec * 1.6 + r) * 6;
        ctx.strokeStyle = `rgba(255, 242, 186, ${(0.34 * mA * (1 - r * 0.22)).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ceramic_qandil_cobalt_halo") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = Math.min(floorY - 220, 520);
      const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 200);
      rg.addColorStop(0, `rgba(255, 236, 162, ${(0.34 * env).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(96, 165, 250, ${(0.20 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(59, 130, 246, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 200, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy);
      ctx.rotate(tSec * 0.12);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rIn = 46 + 12 * env;
        const rOut = 128 + 26 * env;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(255, 236, 160, ${(0.44 * env).toFixed(3)})`
          : `rgba(147, 197, 253, ${(0.38 * env).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sandstone_rosette_gold_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 145;
      ctx.strokeStyle = `rgba(253, 224, 138, ${(0.38 * env).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const rOut = 84 + 18 * env;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + tSec * 0.14;
        const r = i % 2 === 0 ? rOut : rOut * 0.56;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      for (let i = 0; i < 9; i++) {
        const mu = (((tSec * (0.46 + (i % 3) * 0.10) + i * 0.111) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = cx + Math.sin(tSec * 2.0 + i * 1.6) * (48 + (i % 3) * 20) + wind01 * 18 * mu;
        const my = cy - 42 + mu * 195;
        ctx.fillStyle = `rgba(255, 240, 178, ${(mSin * mSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.0 + mSin * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "citrus_blossom_spring_mist") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      const oy = floorY - 14;
      for (let i = 0; i < 3; i++) {
        const ru = (((tSec * 0.58 + i * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(186, 238, 250, ${(rSin * rSin * env * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 26 + ru * 144, 6 + ru * 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 8; k++) {
        const bu = (((tSec * 0.44 + k * 0.125) % 1) + 1) % 1;
        const bSin = Math.sin(bu * Math.PI);
        const bx = cx + (k - 3.5) * 42 + Math.sin(tSec * 1.8 + k * 1.5) * 18;
        const by = oy - 22 - bu * 172;
        ctx.fillStyle = k % 2 === 0
          ? `rgba(255, 251, 235, ${(bSin * bSin * env * 0.78).toFixed(3)})`
          : `rgba(253, 186, 116, ${(bSin * bSin * env * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 2.2 + bSin * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "minaret_lantern_golden_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 265;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 210);
      g.addColorStop(0, `rgba(255, 244, 186, ${(0.34 * env).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(245, 198, 92, ${(0.16 * env).toFixed(3)})`);
      g.addColorStop(1, "rgba(245, 198, 92, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 210, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI * 0.88 + (i / 5) * Math.PI * 0.76 + Math.sin(tSec * 0.9 + i) * 0.04;
        const len = 148 + 34 * Math.sin(tSec * 1.7 + i * 1.2);
        ctx.strokeStyle = `rgba(255, 236, 162, ${(0.38 * env).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 22, cy + Math.sin(ang) * 22);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cardamom_qahwa_steam_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const baseY = floorY - 120;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let s = 0; s < 4; s++) {
        const su = (((tSec * 0.36 + s * 0.25) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const ox = cx + (s - 1.5) * 34;
        const oy = baseY - su * 155;
        ctx.strokeStyle = `rgba(255, 242, 206, ${(sSin * sSin * env * 0.56).toFixed(3)})`;
        ctx.lineWidth = 2.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ox, oy + 46);
        ctx.bezierCurveTo(
          ox + Math.sin(tSec * 1.8 + s * 1.4) * 22 + wind01 * 12,
          oy + 22,
          ox - Math.sin(tSec * 1.8 + s * 1.4) * 18 + wind01 * 18,
          oy - 8,
          ox + wind01 * 24,
          oy - 32,
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cypress_dawn_emerald_dewdrops") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 16;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const ru = (((tSec * 0.52 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(110, 231, 183, ${(rSin * rSin * env * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 24 + ru * 136, 5 + ru * 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 7; k++) {
        const ku = (((tSec * 0.42 + k * 0.143) % 1) + 1) % 1;
        const kSin = Math.sin(ku * Math.PI);
        const kx = cx + (k - 3) * 34 + Math.sin(tSec * 1.6 + k * 1.1) * 12 + wind01 * 14 * ku;
        const ky = oy - 24 - ku * 188;
        ctx.fillStyle = `rgba(210, 250, 229, ${(kSin * kSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(kx, ky, 2.2 + kSin * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mother_of_pearl_star_glints") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 138;
      for (let i = 0; i < 8; i++) {
        const pu = (((tSec * 0.54 + i * 0.125) % 1) + 1) % 1;
        const pSin = Math.sin(pu * Math.PI);
        const angle = (i / 8) * Math.PI * 2 + tSec * 0.25;
        const dist = 36 + pu * 116;
        const px = cx + Math.cos(angle) * dist;
        const py = cy + Math.sin(angle) * dist * 0.72;
        const r = 3.2 + pSin * 4.4;
        ctx.fillStyle = `rgba(240, 253, 250, ${(pSin * pSin * env * 0.82).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(px, py - r);
        ctx.lineTo(px + r, py);
        ctx.lineTo(px, py + r);
        ctx.lineTo(px - r, py);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "orange_blossom_basin_ripples") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 460 + 310;
      const oy = floorY - 16;
      for (let i = 0; i < 3; i++) {
        const ru = (((tSec * 0.62 + i * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(224, 242, 254, ${(rSin * rSin * env * 0.68).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 24 + ru * 148, 6 + ru * 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 7; k++) {
        const bu = (((tSec * 0.46 + k * 0.142) % 1) + 1) % 1;
        const bSin = Math.sin(bu * Math.PI);
        const bx = cx + (k - 3) * 44 + Math.sin(tSec * 1.9 + k * 1.4) * 18 + wind01 * 14 * bu;
        const by = oy - 24 - bu * 168;
        ctx.fillStyle = `rgba(255, 251, 235, ${(bSin * bSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(bx, by, 5.0 + bSin * 2.5, 2.5 + bSin * 1.4, tSec * 0.8 + k, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mizan_equilibrium_gold_halo") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 165;
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 138 * env + 44);
      g.addColorStop(0, `rgba(255, 245, 196, ${(0.34 * env).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 138 * env + 44, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(252, 211, 77, ${(0.56 * env).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      const halfSpan = 88 * (0.45 + 0.55 * env);
      ctx.beginPath();
      ctx.moveTo(cx - halfSpan, cy);
      ctx.lineTo(cx + halfSpan, cy);
      ctx.moveTo(cx, cy - 32 * env);
      ctx.lineTo(cx, cy + 32 * env);
      ctx.stroke();
      ctx.restore();
    }
  } else if (ev.kind === "barley_broth_hearth_wisps") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const baseY = floorY - 122;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glow = ctx.createRadialGradient(cx, baseY - 24, 8, cx, baseY - 24, 180);
      glow.addColorStop(0, `rgba(255, 236, 174, ${(0.30 * env).toFixed(3)})`);
      glow.addColorStop(1, "rgba(255, 236, 174, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, baseY - 24, 180, 0, Math.PI * 2);
      ctx.fill();
      for (let s = 0; s < 4; s++) {
        const su = (((tSec * 0.35 + s * 0.25) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const ox = cx + (s - 1.5) * 32;
        const oy = baseY - su * 150;
        ctx.strokeStyle = `rgba(255, 246, 212, ${(sSin * sSin * env * 0.56).toFixed(3)})`;
        ctx.lineWidth = 2.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ox, oy + 42);
        ctx.bezierCurveTo(
          ox + Math.sin(tSec * 1.9 + s * 1.3) * 20 + wind01 * 12,
          oy + 18,
          ox - Math.sin(tSec * 1.9 + s * 1.3) * 16 + wind01 * 18,
          oy - 10,
          ox + wind01 * 22,
          oy - 32,
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qibla_compass_golden_meridian") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 2; r++) {
        const rad = 52 + r * 42 + Math.sin(tSec * 1.8 + r) * 5;
        ctx.strokeStyle = `rgba(253, 224, 71, ${((0.46 - r * 0.14) * env).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      const rot = tSec * 0.45;
      for (let i = 0; i < 4; i++) {
        const ang = rot + i * (Math.PI * 0.5);
        ctx.strokeStyle = `rgba(255, 248, 200, ${(0.48 * env).toFixed(3)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
        ctx.lineTo(cx + Math.cos(ang) * 124, cy + Math.sin(ang) * 124);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sahn_marble_rain_shimmer") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 12;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 4; r++) {
        const ru = (((tSec * 0.48 + r * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(125, 211, 252, ${(rSin * rSin * env * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx + (r - 1.5) * 46, oy, 22 + ru * 116, 4 + ru * 18, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  } else if (ev.kind === "mabkhara_amber_incense_veils") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const baseY = floorY - 70;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(cx, baseY - 60, 12, cx, baseY - 60, 190);
      g.addColorStop(0, `rgba(255, 232, 152, ${(0.34 * env).toFixed(3)})`);
      g.addColorStop(1, "rgba(217, 119, 6, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, baseY - 60, 190, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.44 + i * 0.2) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const wx = cx + (i - 2) * 28 + Math.sin(tSec * 1.9 + i * 1.3) * 16 + wind01 * 18 * u;
        const wy = baseY - 10 - u * 230;
        ctx.strokeStyle = `rgba(255, 248, 220, ${(sU * sU * env * 0.68).toFixed(3)})`;
        ctx.lineWidth = 2.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx - 5, wy + 16);
        ctx.quadraticCurveTo(wx + 12, wy, wx - 4, wy - 18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mint_tea_golden_steam_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 115;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 175);
      g.addColorStop(0, `rgba(209, 250, 229, ${(0.32 * env).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.18 * env).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 175, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.52 + i * 0.2) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const sx = cx + (i - 2) * 26 + Math.sin(tSec * 2.1 + i) * 12;
        const sy = cy + 20 - u * 180;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(210, 252, 232, ${(sU * sU * env * 0.72).toFixed(3)})`
          : `rgba(255, 244, 194, ${(sU * sU * env * 0.70).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 14);
        ctx.quadraticCurveTo(sx + 10, sy, sx - 4, sy - 14);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "olive_bough_sunbeam_pollen") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 22;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const ru = (((tSec * 0.48 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(187, 247, 208, ${(rSin * rSin * env * 0.58).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 26 + ru * 138, 6 + ru * 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let k = 0; k < 8; k++) {
        const ku = (((tSec * 0.40 + k * 0.125) % 1) + 1) % 1;
        const kSin = Math.sin(ku * Math.PI);
        const kx = cx + (k - 3.5) * 32 + Math.sin(tSec * 1.7 + k * 1.2) * 14 + wind01 * 16 * ku;
        const ky = oy - 30 - ku * 210;
        ctx.fillStyle = k % 2 === 0
          ? `rgba(255, 246, 184, ${(kSin * kSin * env * 0.78).toFixed(3)})`
          : `rgba(167, 243, 208, ${(kSin * kSin * env * 0.76).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(kx, ky, 2.2 + kSin * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "chamomile_golden_steam_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 38;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const su = (((tSec * 0.44 + i * 0.25) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = cx + (i - 1.5) * 34 + Math.sin(tSec * 1.9 + i * 1.5) * 14 + wind01 * 12 * su;
        const sy = oy - 24 - su * 210;
        ctx.strokeStyle = `rgba(255, 246, 204, ${(sSin * sSin * env * 0.68).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 18);
        ctx.quadraticCurveTo(sx + 12, sy, sx - 6, sy - 18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "scriptorium_gold_leaf_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 56;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 8; k++) {
        const ku = (((tSec * 0.36 + k * 0.125) % 1) + 1) % 1;
        const kSin = Math.sin(ku * Math.PI);
        const kx = cx + (k - 3.5) * 36 + Math.sin(tSec * 1.6 + k * 1.3) * 16;
        const ky = oy - 20 - ku * 220;
        ctx.fillStyle = `rgba(255, 236, 148, ${(kSin * kSin * env * 0.80).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(kx, ky - 4.2 * kSin - 1.2);
        ctx.lineTo(kx + 4.2 * kSin + 1.2, ky);
        ctx.lineTo(kx, ky + 4.2 * kSin + 1.2);
        ctx.lineTo(kx - 4.2 * kSin - 1.2, ky);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sundial_meridian_sunbeam_arc") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 26;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const ru = (((tSec * 0.42 + r * 0.333) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(255, 238, 162, ${(rSin * rSin * env * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, oy, 38 + ru * 165, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      const ang = -Math.PI * 0.72 + Math.sin(tSec * 0.9) * 0.24;
      ctx.strokeStyle = `rgba(255, 248, 210, ${(env * 0.56).toFixed(3)})`;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx, oy);
      ctx.lineTo(cx + Math.cos(ang) * 210, oy + Math.sin(ang) * 210);
      ctx.stroke();
      ctx.restore();
    }
  } else if (ev.kind === "fanous_starlight_filigree_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 175;
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 134 * env + 42);
      g.addColorStop(0, `rgba(255, 240, 178, ${(0.34 * env).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 134 * env + 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(252, 211, 77, ${(0.52 * env).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.24;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
        ctx.lineTo(cx + Math.cos(a) * (62 + 64 * env), cy + Math.sin(a) * (62 + 64 * env));
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "waqf_scroll_emerald_gold_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 150;
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 6; k++) {
        const mu = (((tSec * 0.56 + k * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = cx + (k - 2.5) * 32 + Math.sin(tSec * 1.9 + k * 1.3) * 14;
        const my = cy - mu * 135;
        ctx.fillStyle = k % 2 === 0
          ? `rgba(110, 231, 183, ${(mSin * mSin * env * 0.78).toFixed(3)})`
          : `rgba(255, 236, 168, ${(mSin * mSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + mSin * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "myrtle_courtyard_dew_shimmer") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 135;
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 6; k++) {
        const du = (((tSec * 0.60 + k * 0.166) % 1) + 1) % 1;
        const dSin = Math.sin(du * Math.PI);
        const dx = cx + Math.cos(k * 1.1 + tSec * 0.7) * (36 + du * 52);
        const dy = cy - du * 112;
        ctx.fillStyle = `rgba(236, 253, 245, ${(dSin * dSin * env * 0.80).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.5 + dSin * 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mint_tea_steam_arabesques") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 122;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const u = (((tSec * 0.56 + i * 0.25) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const wx = cx + (i - 1.5) * 34 + Math.sin(tSec * 2.1 + i * 1.4) * 14;
        const wy = oy - u * 168;
        ctx.strokeStyle = `rgba(167, 243, 208, ${(sU * sU * env * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx, wy + 18);
        ctx.quadraticCurveTo(wx + 12, wy, wx - 6, wy - 18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kufic_gold_leaf_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 172;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const u = (((tSec * 0.48 + i * 0.125) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.7 + i * 1.3) * 96;
        const my = cy + 44 - u * 156;
        ctx.fillStyle = `rgba(254, 240, 138, ${(sU * sU * env * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.2 + (i % 3) * 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "oasis_well_starlight_ripples") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 18;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 4; r++) {
        const ru = (((tSec * 0.46 + r * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(186, 230, 253, ${(rSin * rSin * env * 0.60).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 26 + ru * 134, 5 + ru * 20, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cardamom_saffron_steam_curls") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 42;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const su = (((tSec * 0.42 + i * 0.25) % 1) + 1) % 1;
        const sSin = Math.sin(su * Math.PI);
        const sx = cx + (i - 1.5) * 32 + Math.sin(tSec * 1.85 + i * 1.4) * 15 + wind01 * 11 * su;
        const sy = oy - 22 - su * 215;
        ctx.strokeStyle = `rgba(253, 224, 138, ${(sSin * sSin * env * 0.66).toFixed(3)})`;
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy + 18);
        ctx.quadraticCurveTo(sx + 13, sy, sx - 8, sy - 18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cedar_rosette_gold_shavings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 58;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 7; k++) {
        const ku = (((tSec * 0.38 + k * 0.142) % 1) + 1) % 1;
        const kSin = Math.sin(ku * Math.PI);
        const kx = cx + (k - 3) * 36 + Math.sin(tSec * 1.65 + k * 1.2) * 18;
        const ky = oy - 18 - ku * 205;
        ctx.fillStyle = `rgba(251, 191, 36, ${(kSin * kSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(kx, ky, 4.4 * kSin + 1.1, 2.0 * kSin + 0.6, tSec * 1.2 + k, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "wudu_fountain_crystal_droplets") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 22;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 4; r++) {
        const ru = (((tSec * 0.44 + r * 0.25) % 1) + 1) % 1;
        const rSin = Math.sin(ru * Math.PI);
        ctx.strokeStyle = `rgba(103, 232, 249, ${(rSin * rSin * env * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.ellipse(cx, oy, 24 + ru * 140, 4.5 + ru * 19, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let d = 0; d < 5; d++) {
        const du = (((tSec * 0.52 + d * 0.2) % 1) + 1) % 1;
        const dSin = Math.sin(du * Math.PI);
        const dx = cx + (d - 2) * 28 + Math.sin(tSec * 1.5 + d) * 10;
        const dy = oy - 16 - du * 148;
        ctx.fillStyle = `rgba(207, 250, 254, ${(dSin * dSin * env * 0.74).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2 + dSin * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "thuluth_gilded_ink_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 165;
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 6; k++) {
        const mu = (((tSec * 0.56 + k * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(mu * Math.PI);
        const mx = cx + (k - 2.5) * 32 + Math.sin(tSec * 1.9 + k * 1.3) * 14;
        const my = cy - mu * 136;
        ctx.fillStyle = k % 2 === 0
          ? `rgba(255, 236, 168, ${(mSin * mSin * env * 0.80).toFixed(3)})`
          : `rgba(110, 231, 183, ${(mSin * mSin * env * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + mSin * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "turquoise_mosaic_star_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 185;
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 136 * env + 42);
      g.addColorStop(0, `rgba(94, 234, 212, ${(0.36 * env).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(245, 199, 107, ${(0.20 * env).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 136 * env + 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(94, 234, 212, ${(0.52 * env).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.24;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
        ctx.lineTo(cx + Math.cos(a) * (64 + 66 * env), cy + Math.sin(a) * (64 + 66 * env));
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "silver_sundial_meridian_beam") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 140;
      ctx.globalCompositeOperation = "screen";
      const beamG = ctx.createLinearGradient(cx, cy, cx + Math.sin(tSec * 0.8) * 32, cy - 220);
      beamG.addColorStop(0, `rgba(255, 248, 214, ${(0.42 * env).toFixed(3)})`);
      beamG.addColorStop(1, "rgba(255, 248, 214, 0)");
      ctx.strokeStyle = beamG;
      ctx.lineWidth = 10 * env + 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.sin(tSec * 0.8) * 32, cy - 220);
      ctx.stroke();
      ctx.restore();
    }
  } else if (ev.kind === "shamsa_gold_leaf_rosette_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 190;
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.25;
        ctx.strokeStyle = `rgba(255, 236, 152, ${(0.34 * env).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
        ctx.lineTo(cx + Math.cos(a) * (58 + 56 * env), cy + Math.sin(a) * (58 + 56 * env));
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mishkat_amber_globe_radiance") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 235;
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 130 + 68 * env);
      rg.addColorStop(0, `rgba(255, 240, 178, ${(0.44 * env).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(245, 158, 11, ${(0.22 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 130 + 68 * env, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (ev.kind === "astrolabe_zenith_star_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 170;
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rr = 38 + i * 32 + env * 22;
        ctx.strokeStyle = `rgba(253, 224, 132, ${(0.34 * env).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, -Math.PI * 0.85 + Math.sin(tSec * 0.9 + i) * 0.14, -Math.PI * 0.15 + Math.sin(tSec * 0.9 + i) * 0.14);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "samarkand_lapis_star_shimmer") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 196;
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + tSec * 0.22;
        ctx.strokeStyle = i % 2 === 0 ? `rgba(147, 197, 253, ${(0.34 * env).toFixed(3)})` : `rgba(253, 224, 132, ${(0.36 * env).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16);
        ctx.lineTo(cx + Math.cos(a) * (54 + 52 * env), cy + Math.sin(a) * (54 + 52 * env));
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qayrawan_chandelier_gold_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 242;
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 128 + 70 * env);
      rg.addColorStop(0, `rgba(255, 244, 186, ${(0.44 * env).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(245, 199, 107, ${(0.22 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 128 + 70 * env, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (ev.kind === "armillary_meridian_zenith_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      ctx.save();
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 178;
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rr = 34 + i * 30 + env * 20;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(0.34 * env).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rr, rr * (0.45 + 0.14 * Math.sin(tSec * 1.1 + i)), i * 0.35, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "hibiscus_ruby_steam_veils") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 120;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const u = (((tSec * 0.56 + i * 0.25) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const wx = cx + (i - 1.5) * 34 + Math.sin(tSec * 2.0 + i * 1.4) * 14;
        const wy = oy - u * 168;
        ctx.strokeStyle = `rgba(253, 164, 175, ${(sU * sU * env * 0.62).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx, wy + 18);
        ctx.quadraticCurveTo(wx + 12, wy, wx - 6, wy - 18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "clepsydra_golden_sand_stream") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const topY = floorY - 290;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const u = (((tSec * 0.54 + i * 0.125) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const gx = cx + Math.sin(tSec * 2.2 + i * 1.5) * (10 + u * 26);
        const gy = topY + u * 210;
        ctx.fillStyle = `rgba(254, 240, 138, ${(sU * sU * env * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(gx, gy, 2.2 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "turquoise_fanous_starlight_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 190;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 6; r++) {
        const ang = (r / 6) * Math.PI * 2 + tSec * 0.35;
        const pulse = 0.65 + 0.35 * Math.sin(tSec * 2.4 + r * 1.1);
        const x1 = cx + Math.cos(ang) * 32;
        const y1 = cy + Math.sin(ang) * 26;
        const x2 = cx + Math.cos(ang) * 148;
        const y2 = cy + Math.sin(ang) * 116;
        ctx.strokeStyle = r % 2 === 0
          ? `rgba(94, 234, 212, ${(env * pulse * 0.50).toFixed(3)})`
          : `rgba(254, 240, 138, ${(env * pulse * 0.46).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "rosewater_petal_mist_veils") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const oy = floorY - 126;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.52 + i * 0.2) % 1) + 1) % 1;
        const sU = Math.sin(u * Math.PI);
        const wx = cx + (i - 2) * 30 + Math.sin(tSec * 1.9 + i * 1.3) * 14;
        const wy = oy - u * 164;
        ctx.strokeStyle = `rgba(251, 207, 232, ${(sU * sU * env * 0.60).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(wx, wy + 16);
        ctx.quadraticCurveTo(wx + 10, wy, wx - 6, wy - 16);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "orrery_celestial_meridian_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = 54 + i * 32;
        const rot = tSec * (0.42 + i * 0.14) * (i % 2 === 0 ? 1 : -1);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * 0.48).toFixed(3)})`
          : `rgba(147, 197, 253, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rad, rad * 0.44, rot, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sapphire_qandil_cobalt_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 190;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 6; r++) {
        const ang = (r / 6) * Math.PI * 2 + tSec * 0.34;
        const pulse = 0.65 + 0.35 * Math.sin(tSec * 2.4 + r * 1.1);
        const x1 = cx + Math.cos(ang) * 32;
        const y1 = cy + Math.sin(ang) * 26;
        const x2 = cx + Math.cos(ang) * 148;
        const y2 = cy + Math.sin(ang) * 116;
        ctx.strokeStyle = r % 2 === 0
          ? `rgba(147, 197, 253, ${(env * pulse * 0.52).toFixed(3)})`
          : `rgba(254, 240, 138, ${(env * pulse * 0.46).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "pomegranate_ruby_mist_veils") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 170;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.42 + i * 0.2) % 1) + 1) % 1;
        const s = Math.sin(u * Math.PI);
        const px = cx + (i - 2) * 52 + Math.sin(tSec * 1.6 + i * 1.4) * 20;
        const py = cy + 32 - u * 164;
        const g = ctx.createRadialGradient(px, py, 2, px, py, 46);
        g.addColorStop(0, `rgba(251, 113, 133, ${(env * s * s * 0.46).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(254, 240, 138, ${(env * s * s * 0.24).toFixed(3)})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 46, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "amber_tasbih_golden_constellation") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 188;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(253, 224, 71, ${(env * 0.36).toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx - 148, cy + 16);
      ctx.quadraticCurveTo(cx, cy - 86, cx + 148, cy + 16);
      ctx.stroke();
      for (let b = 0; b < 9; b++) {
        const u = (b + 0.5) / 9;
        const inv = 1 - u;
        const bx = inv * inv * (cx - 148) + 2 * inv * u * cx + u * u * (cx + 148);
        const by = inv * inv * (cy + 16) + 2 * inv * u * (cy - 86) + u * u * (cy + 16) + Math.sin(tSec * 2.4 + b * 0.7) * 5;
        const pulse = 0.65 + 0.35 * Math.sin(tSec * 2.8 + b * 0.85);
        ctx.fillStyle = `rgba(254, 240, 138, ${(env * pulse * 0.68).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bx, by, b === 4 ? 7.0 : 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "jade_mishkat_sanctuary_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 196;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 6; r++) {
        const ang = (r / 6) * Math.PI * 2 + tSec * 0.32;
        const pulse = 0.65 + 0.35 * Math.sin(tSec * 2.4 + r * 1.15);
        const x1 = cx + Math.cos(ang) * 32;
        const y1 = cy + Math.sin(ang) * 26;
        const x2 = cx + Math.cos(ang) * 152;
        const y2 = cy + Math.sin(ang) * 118;
        ctx.strokeStyle = r % 2 === 0
          ? `rgba(110, 231, 183, ${(env * pulse * 0.54).toFixed(3)})`
          : `rgba(254, 240, 138, ${(env * pulse * 0.46).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "saffron_honey_warmth_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 172;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const u = (((tSec * 0.42 + i * 0.166) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.4 + i * 1.7) * 84;
        const my = cy + 28 - u * 168;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 71, ${(env * mSin * mSin * 0.62).toFixed(3)})`
          : `rgba(251, 191, 36, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 3.0 + (i % 2) * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qibla_armillary_azimuth_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = 56 + i * 32;
        const rot = tSec * (0.40 + i * 0.14) * (i % 2 === 0 ? 1 : -1);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * 0.50).toFixed(3)})`
          : `rgba(52, 211, 153, ${(env * 0.44).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rad, rad * 0.42, rot, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "bukhara_turquoise_dome_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 216;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 8; r++) {
        const ang = (r / 8) * Math.PI * 2 + tSec * 0.28;
        const pulse = 0.65 + 0.35 * Math.sin(tSec * 2.5 + r * 0.95);
        const x1 = cx + Math.cos(ang) * 28;
        const y1 = cy + Math.sin(ang) * 24;
        const x2 = cx + Math.cos(ang) * 156;
        const y2 = cy + Math.sin(ang) * 124;
        ctx.strokeStyle = r % 2 === 0
          ? `rgba(45, 212, 191, ${(env * pulse * 0.56).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * pulse * 0.48).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cordoba_amber_arch_caustics") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 420 + 330;
      const cy = floorY - 120;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let k = 0; k < 3; k++) {
        const radX = 76 + k * 42 + Math.sin(tSec * 1.9 + k * 1.1) * 10;
        const radY = 54 + k * 28;
        const pulse = 0.62 + 0.38 * Math.sin(tSec * 2.3 + k * 1.2);
        ctx.strokeStyle = k === 1
          ? `rgba(254, 240, 138, ${(env * pulse * 0.52).toFixed(3)})`
          : `rgba(245, 158, 11, ${(env * pulse * 0.46).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, radX, Math.PI, 0, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx, floorY - 10, radX * 0.92, radY * 0.18, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "damascus_qandil_lantern_bloom") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224 + Math.sin(tSec * 2.0) * 6;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, 138);
      g.addColorStop(0, `rgba(255, 248, 214, ${(env * 0.46).toFixed(3)})`);
      g.addColorStop(0.5, `rgba(245, 158, 11, ${(env * 0.24).toFixed(3)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 138, 0, Math.PI * 2);
      ctx.fill();
      for (let m = 0; m < 7; m++) {
        const ang = (m / 7) * Math.PI * 2 + tSec * 0.42;
        const dist = 54 + 34 * (0.5 + 0.5 * Math.sin(tSec * 2.2 + m * 1.1));
        ctx.fillStyle = `rgba(254, 243, 199, ${(env * 0.68).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 0.72, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "emerald_fanous_sanctuary_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 196;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 6; r++) {
        const ang = (r / 6) * Math.PI * 2 + tSec * 0.34;
        const pulse = 0.65 + 0.35 * Math.sin(tSec * 2.4 + r * 1.1);
        const x1 = cx + Math.cos(ang) * 30;
        const y1 = cy + Math.sin(ang) * 24;
        const x2 = cx + Math.cos(ang) * 148;
        const y2 = cy + Math.sin(ang) * 116;
        ctx.strokeStyle = r % 2 === 0
          ? `rgba(110, 231, 183, ${(env * pulse * 0.52).toFixed(3)})`
          : `rgba(254, 240, 138, ${(env * pulse * 0.46).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cordoba_sundial_shadow_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 214;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 7; i++) {
        const ang = -Math.PI * 0.85 + (i / 6) * Math.PI * 0.70 + Math.sin(tSec * 0.7) * 0.08;
        const len = 62 + (i % 2) * 34 + env * 44;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * 0.50).toFixed(3)})`
          : `rgba(245, 158, 11, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cordoba_qandil_amber_halo") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 228;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 136 + 68 * env);
      rg.addColorStop(0, `rgba(255, 244, 186, ${(0.46 * env).toFixed(3)})`);
      rg.addColorStop(0.55, `rgba(245, 158, 11, ${(0.22 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 136 + 68 * env, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (ev.kind === "pistachio_halwa_hospitality_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 170;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.45 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.4 + i * 1.7) * (36 + i * 8);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(110, 231, 183, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * mSin * mSin * 0.56).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cordoba_alabaster_golden_shafts") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const topY = floorY - 360;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const offset = (i - 2) * 58 + Math.sin(tSec * 1.1 + i * 0.9) * 14;
        const pulse = 0.65 + 0.35 * Math.sin(tSec * 2.1 + i * 1.2);
        const grad = ctx.createLinearGradient(cx + offset, topY, cx + offset + 32, floorY - 24);
        grad.addColorStop(0, `rgba(254, 243, 199, ${(env * pulse * 0.36).toFixed(3)})`);
        grad.addColorStop(0.65, `rgba(245, 199, 107, ${(env * pulse * 0.20).toFixed(3)})`);
        grad.addColorStop(1, "rgba(245, 199, 107, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(cx + offset - 12, topY);
        ctx.lineTo(cx + offset + 12, topY);
        ctx.lineTo(cx + offset + 48, floorY - 24);
        ctx.lineTo(cx + offset + 8, floorY - 24);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "clove_orange_amber_steam_ribbon") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.44 + i * 0.2) % 1) + 1) % 1;
        const wEnv = Math.sin(u * Math.PI);
        const sx = cx + (i - 2) * 34 + Math.sin(tSec * 2.0 + i * 1.3) * 18;
        const sy = floorY - 76 - u * 230;
        const g = ctx.createRadialGradient(sx, sy, 3, sx, sy, 34 + wEnv * 22);
        g.addColorStop(0, `rgba(254, 215, 170, ${(env * wEnv * wEnv * 0.46).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(234, 88, 12, ${(env * wEnv * wEnv * 0.20).toFixed(3)})`);
        g.addColorStop(1, "rgba(234, 88, 12, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, 34 + wEnv * 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "baghdad_astrolabe_celestial_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let ring = 0; ring < 3; ring++) {
        const rad = 58 + ring * 44 + Math.sin(tSec * 1.4 + ring) * 6;
        const rot = tSec * (0.28 + ring * 0.12) * (ring % 2 === 0 ? 1 : -1);
        ctx.strokeStyle =
          ring % 2 === 0
            ? `rgba(147, 197, 253, ${(env * 0.46).toFixed(3)})`
            : `rgba(253, 230, 138, ${(env * 0.50).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, rot, rot + Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "fez_astrolabe_water_caustics") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 216;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rr = 30 + i * 26 + Math.sin(tSec * 1.8 + i) * 6;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(45, 212, 191, ${(env * (0.44 - i * 0.07)).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * (0.42 - i * 0.06)).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy + 44, rr, rr * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qarawiyyin_fanous_amber_beams") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 236;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 142 + 66 * env);
      rg.addColorStop(0, `rgba(254, 243, 199, ${(0.48 * env).toFixed(3)})`);
      rg.addColorStop(0.5, `rgba(245, 158, 11, ${(0.24 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(45, 212, 191, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 142 + 66 * env, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI * 0.8 + (i / 5) * Math.PI * 0.6 + Math.sin(tSec * 0.8) * 0.06;
        const len = 68 + (i % 2) * 32 + env * 40;
        ctx.strokeStyle = `rgba(253, 224, 132, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 20, cy + Math.sin(ang) * 20);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "almond_briouat_hospitality_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 166;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.44 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.35 + i * 1.6) * (34 + i * 7.5);
        const my = cy - u * 126;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(94, 234, 212, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "alhambra_muqarnas_gold_dust_beams") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 138 + 64 * env);
      rg.addColorStop(0, `rgba(254, 243, 199, ${(0.48 * env).toFixed(3)})`);
      rg.addColorStop(0.5, `rgba(245, 158, 11, ${(0.24 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 138 + 64 * env, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const ang = -Math.PI * 0.78 + (i / 5) * Math.PI * 0.56 + Math.sin(tSec * 0.85) * 0.05;
        const len = 66 + (i % 2) * 34 + env * 38;
        ctx.strokeStyle = `rgba(253, 224, 132, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "isfahan_saffron_quince_steam_plume") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 172;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.46 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.4 + i * 1.55) * (30 + i * 7.2);
        const my = cy - u * 132;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 71, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(45, 212, 191, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.7 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "granada_quadrant_meridian_caustics") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rr = 32 + i * 26 + Math.sin(tSec * 1.7 + i) * 5.5;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * (0.44 - i * 0.07)).toFixed(3)})`
          : `rgba(245, 158, 11, ${(env * (0.42 - i * 0.06)).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "fez_cedar_octagram_light_beams") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 235;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Rotating 8-fold golden-emerald octagram shimmer beams radiating through carved cedar lattice
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.24;
        const len = 148 + Math.sin(tSec * 1.8 + i * 1.1) * 18;
        const gx = cx + Math.cos(ang) * len;
        const gy = cy + Math.sin(ang) * len;
        const grad = ctx.createLinearGradient(cx, cy, gx, gy);
        grad.addColorStop(0, `rgba(110, 231, 183, ${(env * 0.34).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(253, 224, 132, ${(env * 0.22).toFixed(3)})`);
        grad.addColorStop(1, "rgba(253, 224, 132, 0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(gx, gy);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "fez_mint_saffron_steam_wisp") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 5; i++) {
        const u = (((tSec * 0.42 + i * 0.2) % 1) + 1) % 1;
        const wEnv = Math.sin(u * Math.PI);
        const sx = cx + (i - 2) * 32 + Math.sin(tSec * 2.1 + i * 1.4) * 16;
        const sy = floorY - 82 - u * 238;
        const g = ctx.createRadialGradient(sx, sy, 3, sx, sy, 32 + wEnv * 20);
        g.addColorStop(0, `rgba(167, 243, 208, ${(env * wEnv * wEnv * 0.42).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(251, 191, 36, ${(env * wEnv * wEnv * 0.22).toFixed(3)})`);
        g.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, 32 + wEnv * 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qayrawan_meridian_zenith_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 216;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let ring = 0; ring < 3; ring++) {
        const rad = 54 + ring * 42 + Math.sin(tSec * 1.5 + ring * 1.1) * 5;
        const rot = tSec * (0.26 + ring * 0.11) * (ring % 2 === 0 ? 1 : -1);
        ctx.strokeStyle =
          ring % 2 === 0
            ? `rgba(253, 224, 132, ${(env * 0.48).toFixed(3)})`
            : `rgba(94, 234, 212, ${(env * 0.44).toFixed(3)})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, rot, rot + Math.PI * 1.4);
        ctx.stroke();
      }
      for (let si = 0; si < 4; si++) {
        const su = (((tSec * 0.48 + si * 0.25) % 1) + 1) % 1;
        const sEnv = Math.sin(su * Math.PI);
        const mx = cx + Math.cos(tSec * 1.4 + si * 1.6) * 84;
        const my = cy + 36 - su * 140;
        ctx.fillStyle = `rgba(254, 243, 199, ${(env * sEnv * sEnv * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.6 + sEnv * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "granada_meridian_starlight_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 196;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 42 + i * 24 + Math.sin(tSec * 1.4 + i) * 4;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(147, 197, 253, ${(env * 0.42).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.44).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI * 0.82 + i * 0.12, -Math.PI * 0.18 - i * 0.12);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "alhambra_cobalt_qandil_beams") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 278;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.18;
        const len = 76 + (i % 2) * 28;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(96, 165, 250, ${(env * 0.38).toFixed(3)})`
          : `rgba(254, 240, 138, ${(env * 0.44).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "maqrud_hospitality_amber_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 166;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.44 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.35 + i * 1.6) * (34 + i * 7.5);
        const my = cy - u * 126;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(110, 231, 183, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "samarkand_sextant_meridian_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 255;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 74 + i * 38 + Math.sin(tSec * 1.4 + i) * 8;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(96, 165, 250, ${(env * 0.34).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.65, Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sultan_hassan_qandil_amber_shafts") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 265;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.28;
        const len = 104 + 28 * Math.sin(tSec * 1.8 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(251, 191, 36, ${(env * 0.42).toFixed(3)})`
          : `rgba(56, 189, 248, ${(env * 0.34).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "samarkand_apricot_tea_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 166;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.42 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.3 + i * 1.55) * (32 + i * 7.5);
        const my = cy - u * 128;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(251, 191, 36, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(45, 212, 191, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qayrawan_minbar_cedar_light_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 216;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 142 + 66 * env);
      rg.addColorStop(0, `rgba(254, 243, 199, ${(0.46 * env).toFixed(3)})`);
      rg.addColorStop(0.5, `rgba(217, 155, 43, ${(0.24 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(217, 155, 43, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 142 + 66 * env, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const u = (((tSec * 0.44 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.3 + i * 1.45) * (36 + i * 8);
        const my = cy + 28 - u * 124;
        ctx.fillStyle = `rgba(253, 224, 132, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + (i % 3) * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "damascus_cardamom_rose_steam_veil") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 170;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.45 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.35 + i * 1.5) * (28 + i * 7.0);
        const my = cy - u * 136;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.55).toFixed(3)})`
          : `rgba(251, 182, 206, ${(env * mSin * mSin * 0.46).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.6 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "samarkand_sextant_meridian_beam") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 212;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rr = 34 + i * 26 + Math.sin(tSec * 1.65 + i) * 5.2;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(96, 165, 250, ${(env * (0.44 - i * 0.06)).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * (0.44 - i * 0.06)).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, -Math.PI * 0.86, -Math.PI * 0.14);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qayrawan_equatorial_starlight_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 204;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 44 + i * 24 + Math.sin(tSec * 1.45 + i) * 4;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * 0.44).toFixed(3)})`
          : `rgba(94, 234, 212, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI * 0.84 + i * 0.11, -Math.PI * 0.16 - i * 0.11);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qayrawan_amber_qandil_beams") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 278;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.18;
        const len = 76 + (i % 2) * 28;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(251, 191, 36, ${(env * 0.40).toFixed(3)})`
          : `rgba(45, 212, 191, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "damascus_maamoul_hospitality_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 166;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.44 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.35 + i * 1.6) * (34 + i * 7.5);
        const my = cy - u * 126;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(52, 211, 153, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "konya_turquoise_star_caustic_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 146 + 68 * env);
      rg.addColorStop(0, `rgba(153, 246, 228, ${(0.46 * env).toFixed(3)})`);
      rg.addColorStop(0.5, `rgba(20, 184, 166, ${(0.24 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(20, 184, 166, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 146 + 68 * env, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const u = (((tSec * 0.44 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.3 + i * 1.45) * (36 + i * 8);
        const my = cy + 28 - u * 126;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(94, 234, 212, ${(env * mSin * mSin * 0.54).toFixed(3)})`
          : `rgba(254, 240, 138, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + (i % 3) * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "baghdad_saffron_steam_veil") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 172;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.45 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.35 + i * 1.5) * (28 + i * 7.2);
        const my = cy - u * 138;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.55).toFixed(3)})`
          : `rgba(251, 146, 60, ${(env * mSin * mSin * 0.46).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.6 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "medina_qandil_golden_shafts") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 216;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rr = 34 + i * 26 + Math.sin(tSec * 1.65 + i) * 5.0;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * (0.46 - i * 0.06)).toFixed(3)})`
          : `rgba(45, 212, 191, ${(env * (0.42 - i * 0.06)).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, -Math.PI * 0.86, -Math.PI * 0.14);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "nishapur_torquetum_meridian_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 214;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rr = 34 + i * 26 + Math.sin(tSec * 1.65 + i) * 5.0;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(45, 212, 191, ${(env * (0.46 - i * 0.06)).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * (0.44 - i * 0.06)).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, -Math.PI * 0.86, -Math.PI * 0.14);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "iznik_qandil_turquoise_caustics") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 220;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 144 + 68 * env);
      rg.addColorStop(0, `rgba(254, 249, 195, ${(0.46 * env).toFixed(3)})`);
      rg.addColorStop(0.5, `rgba(45, 212, 191, ${(0.26 * env).toFixed(3)})`);
      rg.addColorStop(1, "rgba(37, 99, 235, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(cx, cy, 144 + 68 * env, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const u = (((tSec * 0.44 + i * 0.125) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.3 + i * 1.45) * (36 + i * 8);
        const my = cy + 28 - u * 124;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(94, 234, 212, ${(env * mSin * mSin * 0.54).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.4 + (i % 3) * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "damascus_maamoul_saffron_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 170;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.45 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.35 + i * 1.5) * (28 + i * 7.0);
        const my = cy - u * 136;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(241, 245, 249, ${(env * mSin * mSin * 0.46).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.6 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "damascus_equatorial_sundial_beams") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 255;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 72 + i * 38 + Math.sin(tSec * 1.4 + i) * 8;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(16, 185, 129, ${(env * 0.36).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.62, Math.PI * 1.38);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "cordoba_mezquita_chandelier_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 265;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.26;
        const len = 104 + 28 * Math.sin(tSec * 1.8 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 158, 11, ${(env * 0.42).toFixed(3)})`
          : `rgba(239, 68, 68, ${(env * 0.32).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "damascus_cardamom_steam_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 166;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.42 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.3 + i * 1.55) * (32 + i * 7.5);
        const my = cy - u * 128;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(52, 211, 153, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "maragheh_quadrant_starlight_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 255;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 74 + i * 38 + Math.sin(tSec * 1.4 + i) * 7;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(129, 140, 248, ${(env * 0.36).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.60, Math.PI * 1.40);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "alquds_olive_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 265;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.25;
        const len = 104 + 28 * Math.sin(tSec * 1.8 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * 0.42).toFixed(3)})`
          : `rgba(132, 204, 22, ${(env * 0.32).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mosul_rosewater_mist_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 166;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.42 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.3 + i * 1.55) * (32 + i * 7.5);
        const my = cy - u * 128;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(226, 232, 240, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(253, 186, 116, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "toledo_astrolabe_celestial_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 255;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 72 + i * 38 + Math.sin(tSec * 1.45 + i) * 7;
        const rot = tSec * 0.28 * (i % 2 === 0 ? 1 : -1);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(56, 189, 248, ${(env * 0.36).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(cx, cy, r, rot, rot + Math.PI * 1.25);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tlemcen_turquoise_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 265;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.25;
        const len = 104 + 28 * Math.sin(tSec * 1.8 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * 0.42).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * 0.34).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sanaa_sidr_amber_vapor_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 166;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.42 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.3 + i * 1.55) * (32 + i * 7.5);
        const my = cy - u * 128;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(245, 158, 11, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "palermo_astrolabe_azimuth_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 68 + i * 36 + Math.sin(tSec * 1.45 + i * 0.9) * 6;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(56, 189, 248, ${(env * 0.36).toFixed(3)})`
          : `rgba(245, 199, 107, ${(env * 0.40).toFixed(3)})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI * 0.15 + tSec * 0.25, Math.PI * 0.95 + tSec * 0.25);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "edirne_tulip_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 268;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.24;
        const len = 108 + 26 * Math.sin(tSec * 1.75 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(45, 212, 191, ${(env * 0.38).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sanaa_qishr_amber_steam_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.35 + i * 1.5) * (30 + i * 7.0);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(251, 191, 36, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(253, 186, 116, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "fustat_astrolabe_starlight_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 68 + i * 36 + Math.sin(tSec * 1.45 + i) * 6;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(56, 189, 248, ${(env * 0.36).toFixed(3)})`
          : `rgba(247, 206, 104, ${(env * 0.40).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.15 + tSec * 0.18, Math.PI * 1.35 + tSec * 0.18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tlemcen_amber_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 268;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.24;
        const len = 108 + 26 * Math.sin(tSec * 1.75 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(251, 191, 36, ${(env * 0.44).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * 0.34).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kashan_lusterware_gold_shimmer") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.28 + i * 1.52) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(96, 165, 250, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(252, 211, 77, ${(env * mSin * mSin * 0.58).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "merv_armillary_celestial_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 68 + i * 36 + Math.sin(tSec * 1.45 + i) * 6;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(20, 184, 166, ${(env * 0.36).toFixed(3)})`
          : `rgba(245, 199, 107, ${(env * 0.40).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI * 0.14 + tSec * 0.18, Math.PI * 1.36 + tSec * 0.18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "marrakech_koutoubia_lantern_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 268;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.24;
        const len = 108 + 26 * Math.sin(tSec * 1.75 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(234, 88, 12, ${(env * 0.42).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "nizwa_saffron_halwa_steam_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.28 + i * 1.52) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(245, 158, 11, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "merv_armillary_celestial_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 255;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const r = 74 + i * 36 + Math.sin(tSec * 1.48 + i) * 7;
        const rot = tSec * 0.30 * (i % 2 === 0 ? 1 : -1);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(37, 99, 235, ${(env * 0.40).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.40).toFixed(3)})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.52, rot, 0, Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tabriz_cobalt_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 265;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + tSec * 0.25;
        const len = 106 + 28 * Math.sin(tSec * 1.85 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * 0.42).toFixed(3)})`
          : `rgba(29, 78, 216, ${(env * 0.40).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "muscat_luban_amber_vapor_ribbons") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 166;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.42 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.32 + i * 1.55) * (32 + i * 7.5);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 243, 199, ${(env * mSin * mSin * 0.56).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "merv_balance_equilibrium_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (54 + i * 32) * (0.88 + 0.12 * Math.sin(tSec * 1.9 + i * 1.2));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(250, 204, 21, ${(env * (0.48 - i * 0.10)).toFixed(3)})`
          : `rgba(59, 130, 246, ${(env * (0.42 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "yazd_turquoise_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 246;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 + tSec * 0.34;
        const len = 112 + 34 * Math.sin(tSec * 2.1 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(20, 184, 166, ${(env * 0.44).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.36).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "chinguetti_sahara_gold_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.26 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(167, 243, 208, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mardin_water_clock_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (54 + i * 32) * (0.88 + 0.12 * Math.sin(tSec * 1.85 + i * 1.25));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.48 - i * 0.10)).toFixed(3)})`
          : `rgba(56, 189, 248, ${(env * (0.42 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "multan_kashigari_cobalt_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 246;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.32;
        const len = 112 + 34 * Math.sin(tSec * 2.0 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(59, 130, 246, ${(env * 0.44).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.36).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "harar_spiced_gold_lantern_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.46) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "khiva_majolica_azimuth_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 228;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (52 + i * 34) * (0.88 + 0.12 * Math.sin(tSec * 1.85 + i * 1.15));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(45, 212, 191, ${(env * (0.48 - i * 0.09)).toFixed(3)})`
          : `rgba(250, 204, 21, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.55;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "seville_giralda_amber_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 + tSec * 0.32;
        const len = 114 + 32 * Math.sin(tSec * 2.05 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 158, 11, ${(env * 0.45).toFixed(3)})`
          : `rgba(254, 240, 138, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tarim_sidr_gold_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 170;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.38 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.44) * (34 + i * 7.0);
        const my = cy - u * 132;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(251, 191, 36, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(110, 231, 183, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "rayy_sextant_meridian_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 228;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (54 + i * 34) * (0.88 + 0.12 * Math.sin(tSec * 1.82 + i * 1.15));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(56, 189, 248, ${(env * (0.48 - i * 0.09)).toFixed(3)})`
          : `rgba(247, 206, 104, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.55;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, -Math.PI * 0.88, -Math.PI * 0.12);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "zanzibar_coral_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 + tSec * 0.30;
        const len = 116 + 32 * Math.sin(tSec * 2.02 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(20, 184, 166, ${(env * 0.46).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.40).toFixed(3)})`;
        ctx.lineWidth = 4.1;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "zabid_spiced_gold_lantern_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 170;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.38 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.44) * (34 + i * 7.0);
        const my = cy - u * 132;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(251, 191, 36, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(234, 88, 12, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sivas_seljuk_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (54 + i * 32) * (0.88 + 0.12 * Math.sin(tSec * 1.85 + i * 1.25));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.48 - i * 0.10)).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sivas_turquoise_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 246;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.32;
        const len = 112 + 34 * Math.sin(tSec * 2.0 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(20, 184, 166, ${(env * 0.46).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "lamu_clove_gold_lantern_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.46) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "samarra_malwiya_azimuth_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 228;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (54 + i * 34) * (0.88 + 0.12 * Math.sin(tSec * 1.84 + i * 1.15));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(56, 189, 248, ${(env * (0.48 - i * 0.09)).toFixed(3)})`
          : `rgba(247, 206, 104, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.55;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, -Math.PI * 0.90 + tSec * 0.18, -Math.PI * 0.10 + tSec * 0.18);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kilwa_coral_emerald_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2 + tSec * 0.30;
        const len = 118 + 32 * Math.sin(tSec * 2.02 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(16, 185, 129, ${(env * 0.44).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kilwa_clove_amber_lantern_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 170;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.38 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.44) * (34 + i * 7.0);
        const my = cy - u * 132;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(16, 185, 129, ${(env * mSin * mSin * 0.50).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "qazvin_celestial_meridian_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 210;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const r = 46 + i * 32 + Math.sin(tSec * 1.45 + i * 0.9) * 8;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(56, 189, 248, ${(env * (0.44 - i * 0.08)).toFixed(3)})`
          : `rgba(247, 206, 104, ${(env * (0.48 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 2.6 - i * 0.4;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI * 0.85 + Math.sin(tSec * 0.9 + i) * 0.14, -Math.PI * 0.15 + Math.sin(tSec * 0.9 + i) * 0.14);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tunis_zaytuna_amber_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 255;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.24;
        const len = 74 + Math.sin(tSec * 1.85 + i) * 18;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * 0.44).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * 0.40).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 18, cy + Math.sin(ang) * 18);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mostar_copper_linden_warmth_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 170;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.38 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.44) * (34 + i * 7.0);
        const my = cy - u * 132;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(234, 88, 12, ${(env * mSin * mSin * 0.48).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "balkh_lapis_astrolabe_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 228;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (52 + i * 34) * (0.88 + 0.12 * Math.sin(tSec * 1.82 + i * 1.28));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * (0.48 - i * 0.10)).toFixed(3)})`
          : `rgba(59, 130, 246, ${(env * (0.46 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "meknes_emerald_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.30;
        const len = 114 + 34 * Math.sin(tSec * 1.98 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(16, 185, 129, ${(env * 0.46).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kano_indigo_gold_lantern_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.22 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(99, 102, 241, ${(env * mSin * mSin * 0.54).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "divrigi_sandstone_solar_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (50 + i * 34) * (0.88 + 0.12 * Math.sin(tSec * 1.78 + i * 1.24));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * (0.48 - i * 0.10)).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, -Math.PI * 0.90, -Math.PI * 0.10);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "nablus_olive_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 112 + 32 * Math.sin(tSec * 1.94 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(132, 204, 22, ${(env * 0.44).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.40).toFixed(3)})`;
        ctx.lineWidth = 4.0;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "shibam_qishr_amber_lantern_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.38 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.20 + i * 1.44) * (34 + i * 7.0);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(234, 88, 12, ${(env * mSin * mSin * 0.50).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ghazni_marble_astrolabe_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 228;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const rad = (52 + i * 34) * (0.88 + 0.12 * Math.sin(tSec * 1.80 + i * 1.26));
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * (0.48 - i * 0.10)).toFixed(3)})`
          : `rgba(56, 189, 248, ${(env * (0.46 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tetouan_turquoise_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 1.96 + i);
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(20, 184, 166, ${(env * 0.46).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sohar_saffron_halwa_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.22 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "erzurum_basalt_quadrant_arcs") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 260;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 3; i++) {
        const r = 56 + i * 38 + Math.sin(tSec * 1.45 + i * 0.9) * 8;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(20, 184, 166, ${(env * (0.48 - i * 0.11)).toFixed(3)})`
          : `rgba(247, 206, 104, ${(env * (0.46 - i * 0.10)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI * 0.88 + tSec * 0.22, -Math.PI * 0.12 + tSec * 0.22);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sfax_aghlabid_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 300;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.18;
        const len = 120 + (i % 2) * 34 + Math.sin(tSec * 2.1 + i) * 14;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * 0.42).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "prizren_filigree_halva_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.22 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(253, 224, 132, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(226, 232, 240, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "bidar_silver_inlay_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.88 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(226, 232, 240, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(56, 189, 248, ${(env * (0.46 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sheki_shebeke_prism_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 1.96 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(20, 184, 166, ${(env * 0.46).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(37, 99, 235, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "srinagar_saffron_kahwa_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.22 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(245, 158, 11, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "diyarbakir_ablaq_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.88 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(226, 232, 240, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "thatta_kashi_cobalt_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 1.96 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(6, 182, 212, ${(env * 0.46).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(29, 78, 216, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "berat_copper_walnut_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.22 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kayseri_tufa_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.86 + i * 1.12) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(45, 212, 191, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(245, 199, 107, ${(env * (0.46 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "bijapur_basalt_dome_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 1.94 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(16, 185, 129, ${(env * 0.46).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(52, 211, 153, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "travnik_walnut_kahwa_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.46) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "turkistan_timurid_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.90 + i * 1.12) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(45, 212, 191, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(245, 199, 107, ${(env * (0.45 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "golconda_deccan_emerald_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 1.98 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(16, 185, 129, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(52, 211, 153, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kazan_silver_honey_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.22 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(226, 232, 240, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "baku_shirvanshah_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.92 + i * 1.14) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(56, 189, 248, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(245, 199, 107, ${(env * (0.45 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mombasa_coral_turquoise_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 2.00 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(13, 148, 136, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(45, 212, 191, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "baku_saffron_honey_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(245, 158, 11, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "nakhchivan_turquoise_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 220;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const rad = 54 + r * 34 + Math.sin(tSec * 1.44 + r) * 6;
        ctx.strokeStyle =
          r === 0
            ? `rgba(20, 184, 166, ${(env * 0.56).toFixed(3)})`
            : r === 1
              ? `rgba(245, 199, 107, ${(env * 0.46).toFixed(3)})`
              : `rgba(14, 165, 233, ${(env * 0.36).toFixed(3)})`;
        ctx.lineWidth = r === 0 ? 2.6 : 1.9;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.38;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
        ctx.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "taza_bronze_qandil_sanctuary_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + tSec * 0.30;
        const len = 112 + (i % 3) * 26;
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(245, 199, 107, ${(env * 0.50).toFixed(3)})`
            : i % 3 === 1
              ? `rgba(20, 184, 166, ${(env * 0.42).toFixed(3)})`
              : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "gaziantep_copper_pistachio_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
            : `rgba(52, 211, 153, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "shakhrisabz_majolica_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.92 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(6, 182, 212, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(245, 199, 107, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "essaouira_atlantic_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 2.0 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(2, 132, 199, ${(env * 0.46).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(56, 189, 248, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "safranbolu_saffron_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(245, 158, 11, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "plovdiv_dzhumaya_solar_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 242;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 50 + i * 32 + Math.sin(tSec * 1.94 + i * 1.16) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(16, 185, 129, ${(env * (0.45 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "malacca_teak_jade_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 116 + 34 * Math.sin(tSec * 2.02 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(16, 185, 129, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(52, 211, 153, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "plovdiv_walnut_honey_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.26 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ardabil_cobalt_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 220;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const rad = 54 + r * 34 + Math.sin(tSec * 1.42 + r) * 6;
        ctx.strokeStyle =
          r === 0
            ? `rgba(59, 130, 246, ${(env * 0.56).toFixed(3)})`
            : r === 1
              ? `rgba(20, 184, 166, ${(env * 0.46).toFixed(3)})`
              : `rgba(245, 199, 107, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = r === 0 ? 2.6 : 1.9;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.36;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
        ctx.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ahmadabad_jali_qandil_sanctuary_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + tSec * 0.30;
        const len = 112 + (i % 3) * 26;
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(245, 199, 107, ${(env * 0.50).toFixed(3)})`
            : i % 3 === 1
              ? `rgba(217, 119, 6, ${(env * 0.42).toFixed(3)})`
              : `rgba(254, 240, 138, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "nain_stucco_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.94 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(217, 119, 6, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "jaunpur_atala_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 2.02 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(15, 118, 110, ${(env * 0.46).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(217, 119, 6, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "bitola_sesame_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.26 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(180, 83, 9, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "zavareh_stucco_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.96 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(217, 152, 54, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mandu_sandstone_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 2.04 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(185, 28, 28, ${(env * 0.46).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(217, 119, 6, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tetovo_floral_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.28 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(13, 148, 136, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "bulgar_limestone_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.98 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(16, 185, 129, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "gulbarga_vault_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.29;
        const len = 114 + 34 * Math.sin(tSec * 2.08 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(15, 118, 110, ${(env * 0.46).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(217, 119, 6, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "samokov_floral_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.30 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(30, 64, 175, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "constantine_limestone_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 2.00 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(56, 189, 248, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "hebron_cobalt_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.30;
        const len = 114 + 34 * Math.sin(tSec * 2.10 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(29, 78, 216, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(245, 158, 11, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kardzhali_rhodope_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.32 + i * 1.50) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(15, 118, 110, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "zaragoza_alabaster_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 2.02 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "alanya_terracotta_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.30;
        const len = 114 + 34 * Math.sin(tSec * 2.12 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(194, 65, 12, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(245, 158, 11, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "haskovo_thracian_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.34 + i * 1.52) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(194, 65, 12, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "basra_limestone_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 2.02 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(16, 185, 129, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "hyderabad_charminar_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.30;
        const len = 114 + 34 * Math.sin(tSec * 2.12 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(15, 118, 110, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(245, 158, 11, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "sliven_balkan_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.34 + i * 1.50) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(4, 120, 87, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "malaga_alcazaba_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 2.04 + i * 1.12) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(16, 185, 129, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "elbasan_walnut_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.30;
        const len = 114 + 34 * Math.sin(tSec * 2.14 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(16, 185, 129, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(245, 158, 11, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "stara_zagora_rose_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.40 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.36 + i * 1.54) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(251, 113, 133, ${(env * mSin * mSin * 0.50).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "alula_sandstone_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 240;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 52 + i * 32 + Math.sin(tSec * 1.92 + i * 1.1) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 158, 11, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(253, 224, 132, ${(env * (0.44 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "turpan_emin_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 114 + 34 * Math.sin(tSec * 2.0 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(13, 148, 136, ${(env * 0.46).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(217, 119, 6, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "skopje_walnut_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(194, 65, 12, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ohrid_saffron_lokum_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
            : `rgba(251, 191, 36, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "razgrad_ibrahim_solar_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 242;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 50 + i * 32 + Math.sin(tSec * 1.94 + i * 1.16) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(56, 189, 248, ${(env * (0.45 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "aceh_camphor_emerald_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 116 + 34 * Math.sin(tSec * 2.02 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(16, 185, 129, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(52, 211, 153, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "razgrad_walnut_halva_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.26 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ganja_turquoise_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const rad = 54 + r * 30 + Math.sin(tSec * 1.48 + r) * 5;
        ctx.strokeStyle =
          r === 0
            ? `rgba(20, 184, 166, ${(env * 0.56).toFixed(3)})`
            : r === 1
              ? `rgba(56, 189, 248, ${(env * 0.46).toFixed(3)})`
              : `rgba(245, 199, 107, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = r === 0 ? 2.6 : 1.9;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.36;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
        ctx.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kutahya_ceramic_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + tSec * 0.30;
        const len = 112 + (i % 3) * 26;
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(56, 189, 248, ${(env * 0.50).toFixed(3)})`
            : i % 3 === 1
              ? `rgba(245, 199, 107, ${(env * 0.44).toFixed(3)})`
              : `rgba(244, 63, 94, ${(env * 0.34).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "shkodra_walnut_kahwa_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
            : `rgba(245, 158, 11, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "shumen_tombul_solar_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 242;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 4; i++) {
        const rad = 50 + i * 32 + Math.sin(tSec * 1.96 + i * 1.18) * 10;
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(245, 199, 107, ${(env * (0.50 - i * 0.08)).toFixed(3)})`
          : `rgba(16, 185, 129, ${(env * (0.45 - i * 0.08)).toFixed(3)})`;
        ctx.lineWidth = 3.2 - i * 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tripoli_mansouri_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 248;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + tSec * 0.28;
        const len = 116 + 34 * Math.sin(tSec * 2.04 + i);
        ctx.strokeStyle = i % 3 === 0
          ? `rgba(16, 185, 129, ${(env * 0.48).toFixed(3)})`
          : i % 3 === 1
            ? `rgba(52, 211, 153, ${(env * 0.42).toFixed(3)})`
            : `rgba(253, 224, 132, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "shumen_walnut_baklava_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.28 + i * 1.50) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(217, 119, 6, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "hama_ablaq_meridian_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const rad = 54 + r * 30 + Math.sin(tSec * 1.46 + r) * 5;
        ctx.strokeStyle =
          r === 0
            ? `rgba(245, 199, 107, ${(env * 0.56).toFixed(3)})`
            : r === 1
              ? `rgba(56, 189, 248, ${(env * 0.46).toFixed(3)})`
              : `rgba(217, 119, 6, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = r === 0 ? 2.6 : 1.9;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.36;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
        ctx.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "xian_celadon_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + tSec * 0.30;
        const len = 112 + (i % 3) * 26;
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(52, 211, 153, ${(env * 0.50).toFixed(3)})`
            : i % 3 === 1
              ? `rgba(245, 199, 107, ${(env * 0.44).toFixed(3)})`
              : `rgba(110, 231, 183, ${(env * 0.34).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "vidin_walnut_kahwa_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.24 + i * 1.48) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
            : `rgba(245, 158, 11, ${(env * mSin * mSin * 0.52).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "silistra_danube_solar_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const rad = 54 + r * 30 + Math.sin(tSec * 1.48 + r) * 5;
        ctx.strokeStyle =
          r === 0
            ? `rgba(245, 199, 107, ${(env * 0.56).toFixed(3)})`
            : r === 1
              ? `rgba(20, 184, 166, ${(env * 0.46).toFixed(3)})`
              : `rgba(56, 189, 248, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = r === 0 ? 2.6 : 1.9;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.36;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
        ctx.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "mahdia_sapphire_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + tSec * 0.30;
        const len = 112 + (i % 3) * 26;
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(56, 189, 248, ${(env * 0.50).toFixed(3)})`
            : i % 3 === 1
              ? `rgba(245, 199, 107, ${(env * 0.44).toFixed(3)})`
              : `rgba(37, 99, 235, ${(env * 0.36).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "silistra_walnut_halva_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.28 + i * 1.50) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(20, 184, 166, ${(env * mSin * mSin * 0.50).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ruse_danube_solar_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const rad = 54 + r * 30 + Math.sin(tSec * 1.50 + r) * 5;
        ctx.strokeStyle =
          r === 0
            ? `rgba(245, 158, 11, ${(env * 0.56).toFixed(3)})`
            : r === 1
              ? `rgba(45, 212, 191, ${(env * 0.46).toFixed(3)})`
              : `rgba(253, 224, 71, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = r === 0 ? 2.6 : 1.9;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.38;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(env * 0.42).toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
        ctx.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "taroudant_ochre_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + tSec * 0.32;
        const len = 112 + (i % 3) * 26;
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(52, 211, 153, ${(env * 0.50).toFixed(3)})`
            : i % 3 === 1
              ? `rgba(245, 158, 11, ${(env * 0.44).toFixed(3)})`
              : `rgba(217, 119, 6, ${(env * 0.36).toFixed(3)})`;
        ctx.lineWidth = 4.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "ruse_hazelnut_baklava_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1;
        const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.30 + i * 1.50) * (34 + i * 7.2);
        const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0
          ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})`
          : `rgba(45, 212, 191, ${(env * mSin * mSin * 0.50).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kyustendil_fatih_solar_rings") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 224;
      ctx.save(); ctx.globalCompositeOperation = "screen";
      for (let r = 0; r < 3; r++) {
        const rad = 54 + r * 30 + Math.sin(tSec * 1.52 + r) * 5;
        ctx.strokeStyle = r === 0 ? `rgba(245, 158, 11, ${(env * 0.56).toFixed(3)})` : r === 1 ? `rgba(16, 185, 129, ${(env * 0.46).toFixed(3)})` : `rgba(253, 224, 71, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = r === 0 ? 2.6 : 1.9; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + tSec * 0.38;
        ctx.strokeStyle = `rgba(254, 240, 138, ${(env * 0.42).toFixed(3)})`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54); ctx.lineTo(cx + Math.cos(a) * 118, cy + Math.sin(a) * 118); ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "tozeur_ochre_qandil_rays") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 252;
      ctx.save(); ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2 + tSec * 0.32; const len = 112 + (i % 3) * 26;
        ctx.strokeStyle = i % 3 === 0 ? `rgba(52, 211, 153, ${(env * 0.50).toFixed(3)})` : i % 3 === 1 ? `rgba(245, 158, 11, ${(env * 0.44).toFixed(3)})` : `rgba(202, 138, 74, ${(env * 0.38).toFixed(3)})`;
        ctx.lineWidth = 4.2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len); ctx.stroke();
      }
      ctx.restore();
    }
  } else if (ev.kind === "kyustendil_walnut_baklava_steam_motes") {
    const bell = Math.sin(clamp01(elapsed / Math.max(1.0, dur)) * Math.PI);
    const env = bell * bell;
    if (env > 0.008) {
      const cx = clamp01(actorFocus.x / 1080) * 440 + 320;
      const cy = floorY - 168;
      ctx.save(); ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 10; i++) {
        const u = (((tSec * 0.39 + i * 0.1) % 1) + 1) % 1; const mSin = Math.sin(u * Math.PI);
        const mx = cx + Math.sin(tSec * 1.32 + i * 1.50) * (34 + i * 7.2); const my = cy - u * 130;
        ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${(env * mSin * mSin * 0.58).toFixed(3)})` : `rgba(52, 211, 153, ${(env * mSin * mSin * 0.50).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(mx, my, 2.8 + (i % 3) * 0.9, 0, Math.PI * 2); ctx.fill();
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
    // Subtle continuous prosody-linked sanctuary light bloom with smoothstep onset (zero slope kink)
    const bloomEase = smoothstep01((bloom01 - 0.42) / 0.48);
    if (bloomEase > 0.005) {
      const bStrength = bloomEase * 0.23;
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
      renderSingleStageEventFg(ctx, ev, tSecGlobal, palette, floorY, focus, wind01);
    }
  }

  ctx.restore();
}
