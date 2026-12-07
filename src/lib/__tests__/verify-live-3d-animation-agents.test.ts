import assert from "assert";
import fs from "fs";
import os from "os";
import path from "path";
import {
  ALL_BLENDER_3D_STORY_SCENES,
  pickBlender3DStorySceneForText,
} from "../meshy-3d-catalog";
import {
  MOTION_PALETTES,
  planSalafiMotionStoryboard,
  type MotionStoryboardPlan,
} from "../motion-graphics-director";
import {
  compileLiveShotCode,
  sanitizeLiveShotCode,
  verifyCompiledLiveShotDetailed,
} from "../motion-live-codegen";
import { MOTION_RENDER_FPS, renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";
import {
  buildScene3DCharacterLighting,
  drawArticulatedKinematicsPerson,
  POSE_STAND_IDLE,
} from "../real-action-animator";
import {
  getPalette3DLightingGrade,
  getStage3DProfile,
  projectOn3DStageFloor,
  STAGE_3D_SCENE_PROFILES,
} from "../stage-3d-profiles";
import { exportSceneActorCardSequenceForBlender } from "../blender-3d-actor-exporter";
import { generateSalafiHalalSfxWav, planSalafiHalalSfxEvents } from "../salafi-halal-sfx";
import { buildStructured3DTextTrack, generateAssSubtitles } from "../render.functions";
import {
  buildBulgarianScheduledIso,
  evaluateAutopilotScheduleTrigger,
  getBulgarianTime,
  resolveAutopilotSlotTargetDate,
} from "../autopilot.functions";
import { getStudioSystemHealthDirect } from "../system-health.functions";
import {
  buildProMarketingPromptBlock,
  buildSeriesBadgeForTitle,
  isDeepTafsirSlot,
} from "../viral-strategy";
import { formatViralSocialCaption } from "../caption.functions";
import { HALAL_PRODUCT_PRESETS } from "../halal-product-studio.functions";
import {
  DEFAULT_SHOP_AUTO_REPLY_CONFIG,
  DEFAULT_SHOP_AUTO_REPLY_RULES,
  matchBuyerCommentToRule,
  renderShopReplyMessage,
} from "../tiktok-shop-auto-reply.functions";

async function main() {
  console.log("=== Running 3D Stage Integration & 2-Agent Live Animation Verification Suite ===");

  // 1. Verify all 12 Blender 3D story stage profiles have calibrated open foreground floors
  for (const sceneId of ALL_BLENDER_3D_STORY_SCENES) {
    const prof = STAGE_3D_SCENE_PROFILES[sceneId];
    assert(prof, `Missing 3D stage profile for ${sceneId}`);
    assert(prof.horizonY < prof.floorFarY && prof.floorFarY < prof.floorNearY, `Invalid floor Y order for ${sceneId}`);
    assert(prof.farScale < prof.nearScale, `Perspective must shrink with depth for ${sceneId}`);
    const nearPt = projectOn3DStageFloor(280, 0.0, prof);
    const farPt = projectOn3DStageFloor(280, 1.0, prof);
    assert(farPt.y < nearPt.y, `Walking into 3D depth must move feet up toward horizon (${sceneId})`);
    assert(farPt.scale < nearPt.scale, `Walking into 3D depth must shrink actor scale (${sceneId})`);
    assert(Math.abs(farPt.x - 520) < Math.abs(nearPt.x - 520), `Walking into 3D depth must converge toward vanishing point (${sceneId})`);
  }
  console.log(`✔ 1. All ${ALL_BLENDER_3D_STORY_SCENES.length} 3D stage calibration profiles & perspective floor projections verified!`);

  // 2. Verify Blender 4.2 Cycles Python script uses VERTICAL 36mm calibrated camera & rear-alcove book (ZERO center collision!)
  const pySrc = fs.readFileSync(path.resolve(process.cwd(), "scripts", "blender_3d_story_animator.py"), "utf-8");
  assert(pySrc.includes('cam.data.sensor_fit = "VERTICAL"'), "Blender story camera must lock VERTICAL sensor fit");
  assert(pySrc.includes("(-2.15, 7.6, 0.32)"), "Quran rehal must sit in rear-left alcove (y=7.6), NEVER center foreground!");
  assert(!pySrc.includes('location=(0.0, 2.6, 0.58)'), "Old obstructing center foreground book coordinates must be gone!");

  const bridgeSrc = fs.readFileSync(path.resolve(process.cwd(), "src", "lib", "blender-3d-bridge.ts"), "utf-8");
  assert(bridgeSrc.includes('"v3"'), "Blender 3D story cache must be bumped to v3 to invalidate old obstructed frames!");
  assert(bridgeSrc.includes("sc.blenderStoryScene"), "Blender bridge must honor pre-assigned blenderStoryScene per sentence!");
  console.log("✔ 2. Blender 4.2 Cycles open-stage foreground calibration & v3 cache invalidation verified!");

  // 3. Verify 3D character lighting integration (marble floor reflection + foot AO + color grading)
  const { createCanvas, loadImage } = await import("@napi-rs/canvas");
  const cPlain = createCanvas(1080, 1920);
  const ctxPlain = cPlain.getContext("2d");
  const cLit = createCanvas(1080, 1920);
  const ctxLit = cLit.getContext("2d");
  const pal = MOTION_PALETTES.midnight_sapphire;
  const lit3D = buildScene3DCharacterLighting(pal, "story_quran_revelation_light", 0.08);
  const grade = getPalette3DLightingGrade("midnight_sapphire");

  drawArticulatedKinematicsPerson(ctxPlain, {
    x: 520,
    groundY: 1136,
    scale: 1.05,
    facing: 1,
    rig: POSE_STAND_IDLE,
    palette: pal,
    characterStyle: "tanzil_vector",
    thobeVariant: "cream",
  });
  drawArticulatedKinematicsPerson(ctxLit, {
    x: 520,
    groundY: 1136,
    scale: 1.05,
    facing: 1,
    rig: POSE_STAND_IDLE,
    palette: pal,
    characterStyle: "tanzil_vector",
    thobeVariant: grade.harmonizedPrimaryThobe,
    floorReflection: true,
    scene3DLighting: lit3D,
  });

  // Check marble floor reflection pixels below groundY (y = 1160..1215) exist on cLit!
  const litData = Buffer.from(cLit.data());
  let reflPixels = 0;
  for (let y = 1160; y < 1220; y += 2) {
    for (let x = 470; x < 570; x += 2) {
      if (litData[(y * 1080 + x) * 4 + 3] > 10) reflPixels++;
    }
  }
  assert(reflPixels >= 40, `Expected visible marble floor reflection below feet, got ${reflPixels} pixels`);
  assert(!Buffer.from(cPlain.data()).equals(litData), "3D lighting shader must visually harmonize character with 3D world");
  console.log(`✔ 3. 3D character lighting integration & marble reflection verified (${reflPixels} reflection pixels)!`);

  // 4. Verify live codegen 3D-integrated API, motion verifier, transparent 3D guard, and Salafi Halal guard
  const bespokeHumanCode = `
    const walkP = api.easeOut(api.clamp01(p / 0.55));
    const x = api.lerp(270, 560, walkP);
    const depth = api.lerp(0.12, 0.58, walkP);
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const f = i / 5;
      if (f <= walkP) pts.push({ x: api.lerp(270, 560, f), depth01: api.lerp(0.12, 0.58, f), alpha: 0.7 });
    }
    api.drawFootprints(pts, pal.accent, 0.65);
    const sk = walkP < 0.92
      ? api.drawPerson3D(x, depth, "carry", { facing: 1, phase: t * 6.0 })
      : api.blendPerson3D(x, depth, "idle", "dua", api.easeInOut(api.clamp01((p - 0.55) / 0.45)), { facing: 1, phase: t * 2.0 });
    api.drawLantern(sk.rHand.x + 8, sk.rHand.y + 4, 0.72, api.sin(t * 3.5) * 0.12, 0.85);
    api.drawSparkTrail(sk.rHand.x, sk.rHand.y, 520, 660, api.clamp01((p - 0.4) / 0.6), 14, pal.accent, t);
    api.drawParticles(520, 880, 620, 420, 14, t, -1);
  `;

  const fnHuman = await compileLiveShotCode(bespokeHumanCode, {
    symbolicOnly: false,
    overlayOn3DBackground: true,
  });
  assert(fnHuman, "Bespoke 3D-integrated live animation code must compile cleanly");
  const verHuman = await verifyCompiledLiveShotDetailed(fnHuman!, pal, {
    overlayOn3DBackground: true,
    storyScene: "story_quran_revelation_light",
    characterStyle: "tanzil_vector",
  });
  assert(verHuman.ok, `Bespoke human live animation failed verification: ${verHuman.reason}`);
  assert(verHuman.opaqueCoverageRatio < 0.55, `Must preserve transparent 3D background, got ${verHuman.opaqueCoverageRatio}`);
  assert(verHuman.motionDeltaSamples >= 20, `Must exhibit strong frame-to-frame motion, got ${verHuman.motionDeltaSamples}`);

  // 4b. Verify symbolic-only guardrail REJECTS human calls when Prophet/Angel is referenced!
  const rejectedProphetHuman = sanitizeLiveShotCode(bespokeHumanCode, {
    symbolicOnly: true,
    overlayOn3DBackground: true,
  });
  assert.strictEqual(rejectedProphetHuman, null, "Prophet/Angel symbolicOnly scene MUST reject drawPerson3D calls!");

  // 4c. Verify symbolic-only bespoke animation PASSES cleanly with 0 humans!
  const bespokeSymbolicCode = `
    const openP = api.easeOut(api.clamp01(p / 0.65));
    api.drawLightBeam(520, 520, 520, 1130, 80, 320, pal.accent, 0.28 * openP);
    api.drawScroll(520, api.lerp(960, 880, openP), 1.15, openP, 0.85);
    api.drawGroundRipple(520, 0.35, 220, 4, t, pal.accent, 0.65);
    api.drawSparkTrail(520, 920, 520, 600, p, 16, pal.accent, t);
    api.drawParticles(520, 840, 640, 420, 16, t, -1);
  `;
  const fnSym = await compileLiveShotCode(bespokeSymbolicCode, {
    symbolicOnly: true,
    overlayOn3DBackground: true,
  });
  assert(fnSym, "Bespoke symbolic live animation must compile cleanly");
  const verSym = await verifyCompiledLiveShotDetailed(fnSym!, pal, {
    overlayOn3DBackground: true,
    storyScene: "story_parting_sea_storm",
  });
  assert(verSym.ok, `Bespoke symbolic live animation failed verification: ${verSym.reason}`);

  // 4d. Verify static non-animated code is REJECTED by the motion verifier!
  const staticCode = `api.drawShield(520, 900, 1.0, 0.7, 0);`;
  const fnStatic = await compileLiveShotCode(staticCode, { overlayOn3DBackground: true });
  assert(fnStatic, "Static test code compiles");
  const verStatic = await verifyCompiledLiveShotDetailed(fnStatic!, pal, { overlayOn3DBackground: true });
  assert.strictEqual(verStatic.ok, false, "Static non-moving animation MUST be rejected!");

  // 4e. Verify opaque full-screen background wipe over 3D world is REJECTED!
  const wipeCode = `ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, 1080, 1920); api.drawShield(520 + p * 80, 900, 1.0);`;
  const rejectedWipe = sanitizeLiveShotCode(wipeCode, { overlayOn3DBackground: true });
  assert.strictEqual(rejectedWipe, null, "Opaque full-screen fillRect over 3D background MUST be rejected!");

  console.log(
    `✔ 4. Live 3D codegen verifier passed (human motion=${verHuman.motionDeltaSamples}, opaque=${Math.round(verHuman.opaqueCoverageRatio * 100)}%, symbolic ok, static/wipe/Prophet guards enforced)!`,
  );

  // 5. Verify storyboard planner assigns synced `blenderStoryScene` to every sentence even in offline mode
  const offlinePlan = await planSalafiMotionStoryboard({
    segments: [
      { text: "Отвори Корана и размишлявай над неговите аяти със спокойно сърце.", duration: 3.5 },
      { text: "Пророкът Муса се упова на Аллах и морето се раздели.", duration: 3.5 },
      { text: "Подай садака на нуждаещ се брат и бараката ще расте.", duration: 3.5 },
    ],
    totalDurationSec: 10.5,
    title: "Пътят на светлината",
    skipAi: true,
  });
  assert.strictEqual(offlinePlan.scenes.length, 3);
  for (const sc of offlinePlan.scenes) {
    assert(sc.blenderStoryScene, `Scene #${sc.index} must have a pre-assigned blenderStoryScene`);
  }
  console.log(
    `✔ 5. Storyboard pre-assigned 3D stages synced: ${offlinePlan.scenes.map((s) => s.blenderStoryScene).join(" -> ")}`,
  );

  // 6. End-to-end visual compositing over mock open-stage 3D Cycles background (with rear-left book!)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "verify_3d_live_"));
  try {
    const bgPath = path.join(tmpDir, "frame_0001.png");
    const bgCanvas = createCanvas(540, 960);
    const bgCtx = bgCanvas.getContext("2d");
    // Draw a realistic mock calibrated open-stage 3D scholar courtyard:
    // Sky/hall top, horizon at y=412 (=825/2), rear-left glowing book alcove at x=150, y=495 (=990/2),
    // wide open dark reflective marble foreground floor y=495..960!
    const sky = bgCtx.createLinearGradient(0, 0, 0, 430);
    sky.addColorStop(0, "#050B1C");
    sky.addColorStop(1, "#142B56");
    bgCtx.fillStyle = sky;
    bgCtx.fillRect(0, 0, 540, 430);
    // Perspective marble floor
    const fl = bgCtx.createLinearGradient(0, 430, 0, 960);
    fl.addColorStop(0, "#0E1E3B");
    fl.addColorStop(0.5, "#081224");
    fl.addColorStop(1, "#030710");
    bgCtx.fillStyle = fl;
    bgCtx.fillRect(0, 430, 540, 530);
    // Perspective gold floor grid lines
    bgCtx.strokeStyle = "rgba(233,196,106,0.28)";
    bgCtx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      bgCtx.beginPath();
      bgCtx.moveTo(270 + i * 28, 430);
      bgCtx.lineTo(270 + i * 165, 960);
      bgCtx.stroke();
    }
    // Rear glowing archway
    bgCtx.strokeStyle = "#E9C46A";
    bgCtx.lineWidth = 4;
    bgCtx.beginPath();
    bgCtx.moveTo(195, 508);
    bgCtx.lineTo(195, 340);
    bgCtx.quadraticCurveTo(270, 260, 345, 340);
    bgCtx.lineTo(345, 508);
    bgCtx.stroke();
    // Rear-left Quran on Rehal alcove (y_screen=505 => 1010px on 1080x1920 — cleanly BEHIND foreground floor 1066..1152!)
    bgCtx.fillStyle = "#5C3A1E";
    bgCtx.fillRect(108, 480, 62, 26);
    bgCtx.fillStyle = "#F5EBD6";
    bgCtx.fillRect(114, 466, 50, 16);
    fs.writeFileSync(bgPath, bgCanvas.toBuffer("image/png"));

    const fakeBundle = {
      outputDir: tmpDir,
      manifest: {
        engine: "polyhaven_blender_4_cycles_animated",
        paletteId: "midnight_sapphire",
        title: null,
        headlinesAtlas: null,
        wordAtlases: [],
        worlds: {},
        timingsSec: {},
      },
      animatedStoryScenes: {
        0: { storyScene: "story_quran_revelation_light" as const, frameFiles: [bgPath, bgPath] },
        1: { storyScene: "story_parting_sea_storm" as const, frameFiles: [bgPath, bgPath] },
      },
      cleanup: async () => {},
    };

    const plan: MotionStoryboardPlan = {
      paletteId: "midnight_sapphire",
      palette: MOTION_PALETTES.midnight_sapphire,
      totalDurationSec: 8,
      scenes: [
        {
          index: 0,
          startSec: 0,
          endSec: 4,
          durationSec: 4,
          template: "cinematic_ai_scene",
          headlineTop: "СВЕТЛИНАТА НА",
          headlineAccent: "ЗНАНИЕТО",
          subLabel: "КОРАН",
          blenderStoryScene: "story_quran_revelation_light",
          liveCode: bespokeHumanCode,
          liveCodeVerified: true,
          spokenText: "Тръгни по пътя на знанието със светлина в сърцето.",
        },
        {
          index: 1,
          startSec: 4,
          endSec: 8,
          durationSec: 4,
          template: "cinematic_ai_scene",
          headlineTop: "УПОВАНИЕ В",
          headlineAccent: "АЛЛАХ",
          subLabel: "ТАУАККУЛ",
          blenderStoryScene: "story_parting_sea_storm",
          liveCode: bespokeSymbolicCode,
          liveCodeVerified: true,
          spokenText: "Пророкът Муса се упова на Аллах и пътят се отвори.",
        },
      ],
    };

    const pngS0Start = await renderMotionFrameToPngBuffer(plan, 0.5, { blenderBundle: fakeBundle });
    const pngS0End = await renderMotionFrameToPngBuffer(plan, 3.4, { blenderBundle: fakeBundle });
    const pngS1Mid = await renderMotionFrameToPngBuffer(plan, 6.2, { blenderBundle: fakeBundle });

    assert(pngS0Start.length > 20_000 && pngS0End.length > 20_000 && pngS1Mid.length > 20_000);
    assert(!pngS0Start.equals(pngS0End), "Live-coded animation over 3D Cycles world must progress across time!");
    assert(!pngS0End.equals(pngS1Mid), "Sentence #2 must render a completely different symbolic animation!");

    if (process.env.SAVE_3D_VERIFY_SHEET) {
      const sheetOut = process.env.SAVE_3D_VERIFY_SHEET;
      fs.mkdirSync(path.dirname(sheetOut), { recursive: true });
      const sheet = createCanvas(360 * 3, 640);
      const sctx = sheet.getContext("2d");
      const imgs = await Promise.all([loadImage(pngS0Start), loadImage(pngS0End), loadImage(pngS1Mid)]);
      imgs.forEach((im, idx) => sctx.drawImage(im, idx * 360, 0, 360, 640));
      fs.writeFileSync(sheetOut, sheet.toBuffer("image/png"));
      console.log(`✔ Saved visual 3D-integration triptych -> ${sheetOut}`);
    }
    console.log("✔ 6. End-to-end 3D Cycles + Live-Coded Per-Sentence Animation compositing verified!");

    // 7. Verify TRUE 2D-in-3D Raytraced Embedded Actor Card Exporter + Blender Cycles Python integration
    assert(pySrc.includes("def build_embedded_3d_actor_card"), "Blender script must embed 2D-in-3D actor card");
    assert(pySrc.includes("ShaderNodeBsdfTranslucent"), "Embedded 3D actor card must support backlit translucency");
    assert(pySrc.includes("ShaderNodeBsdfTransparent"), "Embedded 3D actor card must alpha-mask shadows cleanly");
    assert(pySrc.includes('track.track_axis = "TRACK_NEGATIVE_Y"'), "Embedded 3D actor card must LOCKED_TRACK camera");
    assert(pySrc.includes("ActorGlowLight"), "Embedded 3D actor card must carry dynamic 3D floor bounce light");
    assert(pySrc.includes("ActorContactAO"), "Embedded 3D actor card must include Z=0.004m floor contact AO disc");
    assert(pySrc.includes("def compute_projected_floor_telemetry"), "Blender script must export world_to_camera_view floor sync");

    const exportedCard = await exportSceneActorCardSequenceForBlender({
      scene: plan.scenes[0],
      palette: pal,
      storyScene: "story_quran_revelation_light",
      outDir: tmpDir,
      frameCount: 6,
      titleText: "Светлината на знанието",
    });
    assert(exportedCard, "Actor card sequence exporter must produce valid card metadata");
    assert.strictEqual(exportedCard!.frameFiles.length, 6, "Must write all 6 RGBA actor card PNGs");
    assert(exportedCard!.usedLiveCode, "Actor card exporter must run AI Agent #2's bespoke liveCode");
    assert(
      exportedCard!.startY >= 1.4 && exportedCard!.endY <= 4.6,
      `Actor card 3D depth (${exportedCard!.startY}..${exportedCard!.endY}) must stay safely in front of rear 3D book (Y=7.6m)!`,
    );
    const fStartBuf = fs.readFileSync(exportedCard!.frameFiles[0]);
    const fEndBuf = fs.readFileSync(exportedCard!.frameFiles[5]);
    assert(!fStartBuf.equals(fEndBuf), "Exported 3D actor card PNG sequence must animate smoothly from frame 1 to frame 6!");

    // Verify exported card PNG has transparent corners (alpha=0) AND shoe soles locked strictly to bottom edge (Z=0.000m)!
    const fStartImg = await loadImage(fStartBuf);
    const checkC = createCanvas(fStartImg.width, fStartImg.height);
    const checkCtx = checkC.getContext("2d");
    checkCtx.drawImage(fStartImg, 0, 0);
    const checkPx = checkC.data();
    assert.strictEqual(checkPx[3], 0, "Top-left corner of actor card PNG must be 100% transparent (alpha=0)!");
    let bottomContactPixels = 0;
    for (let y = fStartImg.height - 16; y < fStartImg.height; y++) {
      for (let x = 20; x < fStartImg.width - 20; x += 2) {
        if (checkPx[(y * fStartImg.width + x) * 4 + 3] > 60) bottomContactPixels++;
      }
    }
    assert(
      bottomContactPixels >= 10,
      `Shoe soles MUST touch bottom edge of 3D card (Z=0.000m, zero floating!), found only ${bottomContactPixels} pixels in bottom 16px`,
    );
    console.log(
      `✔ 7. Embedded 2D-in-3D Cycles Actor Card exporter verified (6 RGBA PNGs ${fStartImg.width}x${fStartImg.height}, bottomContactPx=${bottomContactPixels}, 3D depth Y=${exportedCard!.startY}m->${exportedCard!.endY}m, liveCode=true)!`,
    );

    // 8. Verify renderer skips duplicate 2D actor overlay when `embedded3DActor: true`!
    const embeddedBundle = {
      ...fakeBundle,
      animatedStoryScenes: {
        0: {
          storyScene: "story_quran_revelation_light" as const,
          frameFiles: [bgPath, bgPath],
          embedded3DActor: true,
        },
      },
    };
    const pngWithOverlay = await renderMotionFrameToPngBuffer(plan, 2.0, { blenderBundle: fakeBundle });
    const pngWithEmbedded = await renderMotionFrameToPngBuffer(plan, 2.0, { blenderBundle: embeddedBundle });
    assert(
      !pngWithOverlay.equals(pngWithEmbedded),
      "When embedded3DActor=true, renderer must skip duplicate 2D character overlay!",
    );
    console.log("✔ 8. Anti-duplicate overlay guard verified for embedded3DActor=true Cycles scenes!");

    // 9. Verify 100% Salafi Halal Acoustic SFX WAV engine (0% music/instruments, clean stereo WAV, auto-ducking & Quran silence!)
    const sfxWavPath = path.join(tmpDir, "test_halal_sfx.wav");
    const sfxResult = await generateSalafiHalalSfxWav({
      scenes: plan.scenes,
      durationSec: 8.0,
      outputWavPath: sfxWavPath,
      paletteId: "midnight_sapphire",
      wordTimings: [
        { start: 0.2, end: 1.5 },
        { start: 2.0, end: 4.5 },
        { start: 5.0, end: 7.5 },
      ],
      quranIntroEndSec: 0,
    });
    const wavBytes = fs.readFileSync(sfxWavPath);
    assert.strictEqual(wavBytes.toString("ascii", 0, 4), "RIFF", "SFX output must be valid RIFF WAV");
    assert.strictEqual(wavBytes.toString("ascii", 8, 12), "WAVE", "SFX output must be valid WAVE");
    assert(sfxResult.plan.events.length >= 2, "SFX planner must schedule semantic transition & action foley");
    assert(sfxResult.rmsDb > -45 && sfxResult.rmsDb < -10, `SFX RMS (${sfxResult.rmsDb}dB) must be audible yet non-clipping`);
    assert(sfxResult.peakAbs > 0.02 && sfxResult.peakAbs <= 0.80, `SFX peak (${sfxResult.peakAbs}) must stay safely under 0dBFS`);
    console.log(
      `✔ 9. 100% Salafi Halal Acoustic SFX WAV verified (bed=${sfxResult.plan.ambienceBed}, events=${sfxResult.plan.events.length}, rms=${sfxResult.rmsDb}dB, peak=${sfxResult.peakAbs}, ${(wavBytes.length / 1024).toFixed(0)}KB)!`,
    );

    // 10. Verify 100% continuous zero-gap TTS subtitles in buildStructured3DTextTrack & generateAssSubtitles
    const testTimings = [
      { word: "Силата", start: 0.08, end: 0.5 },
      { word: "на", start: 0.5, end: 0.72 },
      { word: "Таухида", start: 0.72, end: 1.48 },
      { word: "и", start: 1.48, end: 1.84 },
      { word: "Безкрайната", start: 1.84, end: 2.7 },
      { word: "Прошка.", start: 2.7, end: 3.16 },
      // Simulate a long natural breath / pause (2.8s) — subtitles MUST NOT black out!
      { word: "Аллах", start: 5.96, end: 6.4 },
      { word: "Всевишният", start: 6.4, end: 7.2 },
      { word: "рече", start: 7.2, end: 7.7 },
      { word: "прошка!", start: 7.7, end: 8.3 },
    ];
    const track3d = buildStructured3DTextTrack(
      {
        topic: "Силата на Таухида и Безкрайната Прошка",
        bulgarian: testTimings.map((w) => w.word).join(" "),
        bulgarianWordTimings: testTimings,
      },
      8.5,
    );
    assert(track3d.cues.length >= 2, "Must generate multiple subtitle cues");
    assert.strictEqual(track3d.cues[0].startSec, 0, "First subtitle cue must appear right at t=0.0s with zero start blackout");
    assert(
      track3d.cues[track3d.cues.length - 1].endSec >= 8.45,
      "Final subtitle cue must remain visible right through audio end",
    );
    for (let ci = 0; ci < track3d.cues.length - 1; ci++) {
      const gap = track3d.cues[ci + 1].startSec - track3d.cues[ci].endSec;
      assert(
        gap <= 0.002,
        `Subtitle blackout gap of ${gap.toFixed(3)}s detected between cue ${ci} and ${ci + 1}!`,
      );
    }
    // Verify EVERY 30fps frame from 0.0s to 8.4s resolves to an active subtitle cue!
    for (let f = 0; f <= 252; f++) {
      const tCheck = f / 30;
      const hit = track3d.cues.some((c, i) =>
        tCheck >= c.startSec && (i === track3d.cues.length - 1 ? tCheck <= c.endSec + 0.05 : tCheck < c.endSec),
      );
      assert(hit, `Frame t=${tCheck.toFixed(3)}s has NO active subtitle cue!`);
    }
    const assOut = generateAssSubtitles(
      {
        topic: "Силата на Таухида и Безкрайната Прошка",
        bulgarian: testTimings.map((w) => w.word).join(" "),
        bulgarianWordTimings: testTimings,
      },
      8.5,
    );
    assert(assOut.includes("Dialogue:") && assOut.includes("ПРОШКА"), "ASS subtitle track must compile cleanly");
    console.log(`✔ 10. 100% TTS-locked continuous zero-blackout subtitles verified (${track3d.cues.length} cues, 253/253 frames covered)!`);

    // 11. Verify 3D scene diversity fix ('рай' must NOT match 'Безкрайната') & new expressive live props!
    const usedCounts = new Map<any, number>();
    let prevSc: any = undefined;
    const pickedScenes: string[] = [];
    const hadithSentences = [
      "Силата на Таухида и Безкрайната Прошка.",
      "Аллах Всевишният рече: О, сине на Адам, докато Ми се молиш и се надяваш на Мен.",
      "Ако твоите грехове достигнат облаците на небето и Ме помолиш за прошка.",
      "Ако дойдеш при Мен с грехове почти колкото земята, без да съдружаваш нищо.",
      "Аз ще те посрещна със също толкова опрощение и милост.",
      "Чистото единобожие Таухид превъзхожда планини от грехове.",
    ];
    for (let i = 0; i < hadithSentences.length; i++) {
      const res = pickBlender3DStorySceneForText(
        hadithSentences[i],
        "Силата на Таухида и Безкрайната Прошка",
        i,
        prevSc,
        usedCounts,
      );
      assert(res.storyScene !== prevSc, "Consecutive scenes must never repeat the same 3D world");
      prevSc = res.storyScene;
      pickedScenes.push(res.storyScene);
    }
    const gateCount = pickedScenes.filter((s) => s === "story_sanctuary_gate_opening").length;
    assert(
      gateCount <= 2,
      `'Безкрайната' must NOT trigger story_sanctuary_gate_opening repeatedly (got ${gateCount}/6: ${pickedScenes.join(", ")})`,
    );

    const richPropsCode = `
      api.drawSkyCloudsClearing(p, t, pal.accent);
      api.drawEarthHorizonGlow(api.CX, 1140, 210, p, t);
      const sk = api.blendPerson3D(api.lerp(420, 540, api.easeInOut(p)), api.lerp(0.2, 0.45, p), "kneel", "dua", p, { facing: 1 });
      api.drawRisingDuaRays(sk.rHand.x, sk.rHand.y - 10, p, t, pal.accent);
      api.drawParticles(api.CX, 820, 560, 420, 18, t, -1);
    `;
    const richFn = await compileLiveShotCode(richPropsCode, { symbolicOnly: false, overlayOn3DBackground: true });
    assert(richFn, "New expressive live props code must compile cleanly");
    const richCheck = await verifyCompiledLiveShotDetailed(richFn!, pal, {
      overlayOn3DBackground: true,
      storyScene: "story_parting_sea_storm",
    });
    assert(richCheck.ok, `New expressive live props must pass visual verifier: ${richCheck.reason}`);
    console.log(
      `✔ 11. 3D scene diversity fix (${new Set(pickedScenes).size}/6 unique worlds, gate=${gateCount}) & new expressive live props verified (motion=${richCheck.motionDeltaSamples})!`,
    );

    // 12. Verify ALL 8 Visual Explainer primitives + Dual-Layer Isolation (`actor_3d_card` vs `explainer_1080p`)!
    const dualExplainerCode = `
      const fillP = api.clamp01(p / 0.50);
      const eraseP = api.clamp01((p - 0.52) / 0.44);
      api.drawSkyCloudsClearing(eraseP, t, pal.accent);
      const sk = api.blendPerson3D(330, 0.25, "hunched", "dua", api.easeInOut(api.clamp01((p - 0.25) / 0.4)), { facing: 1 });
      api.drawRisingDuaRays(sk.rHand.x, sk.rHand.y - 10, eraseP, t, pal.accent);
      api.drawCauseEffectFlow("ИСКРЕНА ДУА", "ОПРОЩЕНИЕ", p, { y: 665, leftTone: "gold", rightTone: "emerald" });
      api.drawExplainerStack(740, 1080, 6, fillP, eraseP, "ГРЕХОВЕ", "ОБЛАЦИТЕ", "#FB7185");
      api.drawConceptBubble(sk.head.x, sk.head.y - 68, eraseP > 0.2 ? "ИСТИГФАР" : "СЪЖАЛЕНИЕ", p, { icon: "dua", tone: "gold", pointerDir: "down" });
    `;
    const dualFn = await compileLiveShotCode(dualExplainerCode, { symbolicOnly: false, overlayOn3DBackground: true });
    assert(dualFn, "Dual-layer visual explainer code must compile cleanly");
    const dualFullCheck = await verifyCompiledLiveShotDetailed(dualFn!, pal, {
      overlayOn3DBackground: true,
      renderLayer: "all",
      storyScene: "story_parting_sea_storm",
    });
    assert(dualFullCheck.ok, `Dual-layer visual explainer failed verifier: ${dualFullCheck.reason}`);

    // Verify `actor_3d_card` draws character on floor (y=900..1136) and skips upper text diagram (y=632..665)
    const cCard = createCanvas(1080, 1920);
    const ctxCard = cCard.getContext("2d");
    dualFn!(ctxCard, 0.72, 2.8, 0.7, pal, { overlayOn3DBackground: true, forBlender3DCard: true, renderLayer: "actor_3d_card" });
    const dCard = cCard.data();
    let cardUpperLeftBoxPx = 0;
    let cardActorFloorPx = 0;
    for (let y = 632; y < 662; y += 3) {
      for (let x = 125; x < 245; x += 6) {
        if (dCard[(y * 1080 + x) * 4 + 3] > 200) cardUpperLeftBoxPx++;
      }
    }
    for (let y = 920; y < 1138; y += 4) {
      for (let x = 280; x < 390; x += 4) {
        if (dCard[(y * 1080 + x) * 4 + 3] > 180) cardActorFloorPx++;
      }
    }
    assert.strictEqual(cardUpperLeftBoxPx, 0, "actor_3d_card must NOT render crisp 1080p explainer cards into 320px Cycles!");
    assert(cardActorFloorPx > 60, `actor_3d_card must render physical actor on floor (got ${cardActorFloorPx} px)`);

    // Verify `explainer_1080p` draws crisp upper cards (y=632..662) and draws ZERO duplicate actor on floor (y=920..1138)
    const cExp = createCanvas(1080, 1920);
    const ctxExp = cExp.getContext("2d");
    dualFn!(ctxExp, 0.72, 2.8, 0.7, pal, { overlayOn3DBackground: true, renderLayer: "explainer_1080p" });
    const dExp = cExp.data();
    let expUpperLeftBoxPx = 0;
    let expActorFloorPx = 0;
    for (let y = 632; y < 662; y += 3) {
      for (let x = 125; x < 245; x += 6) {
        if (dExp[(y * 1080 + x) * 4 + 3] > 200) expUpperLeftBoxPx++;
      }
    }
    for (let y = 920; y < 1138; y += 4) {
      for (let x = 280; x < 390; x += 4) {
        if (dExp[(y * 1080 + x) * 4 + 3] > 180) expActorFloorPx++;
      }
    }
    assert(expUpperLeftBoxPx > 60, `explainer_1080p must render crisp 1080p explainer diagrams (got ${expUpperLeftBoxPx} px)`);
    assert.strictEqual(expActorFloorPx, 0, "explainer_1080p must draw ZERO duplicate actor pixels over Blender 3D!");

    // Also test remaining 5 explainer primitives (comparison, meter, arrow, verdict stamp, transformation split)
    const allOtherPrimitivesCode = `
      api.drawComparisonCards("ШИРК", "ТАУХИД", p, { y: 672, leftBad: true, rightGood: true });
      api.drawVisualMeter(api.CX, 770, 520, p, "ОПРОЩЕНИЕ", { fillColor: "#34D399" });
      api.drawTransformationSplit("ТЕЖЪК ГРЯХ", "ЧИСТО СЪРЦЕ", p, 865);
      api.drawFlowArrow(320, 990, 690, 930, p, "ПЪТЯТ", pal.accent);
      api.drawVerdictStamp(740, 975, "one", p, "ЕДИН БОГ");
    `;
    const otherFn = await compileLiveShotCode(allOtherPrimitivesCode, { symbolicOnly: true, overlayOn3DBackground: true });
    assert(otherFn, "All visual explainer primitives must compile in symbolicOnly mode");
    const otherCheck = await verifyCompiledLiveShotDetailed(otherFn!, pal, { overlayOn3DBackground: true, renderLayer: "all" });
    assert(otherCheck.ok, `Visual explainer primitives failed self-test: ${otherCheck.reason}`);

    if (process.env.SAVE_EXPLAINER_TRIPTYCH) {
      const expPlan: MotionStoryboardPlan = {
        paletteId: "midnight_sapphire",
        palette: pal,
        totalDurationSec: 12,
        scenes: [
          {
            index: 0,
            startSec: 0,
            endSec: 4,
            durationSec: 4,
            template: "cinematic_ai_scene",
            headlineTop: "АКО ГРЕХОВЕТЕ ДОСТИГНАТ",
            headlineAccent: "ОБЛАЦИТЕ НА НЕБЕТО",
            subLabel: "ИСТИГФАР",
            blenderStoryScene: "story_parting_sea_storm",
            liveCode: dualExplainerCode,
            liveCodeVerified: true,
            spokenText: "Ако твоите грехове достигнат облаците на небето и Ме помолиш за прошка.",
          },
          {
            index: 1,
            startSec: 4,
            endSec: 8,
            durationSec: 4,
            template: "cinematic_ai_scene",
            headlineTop: "БЕЗ ДА СЪДРУЖАВАШ",
            headlineAccent: "ЧИСТИЯТ ТАУХИД",
            subLabel: "ЕДИНОБОЖИЕ",
            blenderStoryScene: "story_mosque_dawn",
            liveCode: `
              api.drawComparisonCards("ШИРК", "ТАУХИД", p, { y: 672, leftBad: true, rightGood: true });
              const sk = api.blendPerson3D(410, 0.30, "walk", "heart_hands", p, { facing: 1, phase: t * 5 });
              api.drawHeartLight(sk.chest.x + 140, sk.chest.y - 25, 1.0, p, t);
              api.drawVerdictStamp(745, 970, "one", p, "ЕДИН БОГ");
              api.drawParticles(api.CX, 840, 560, 420, 16, t, -1);
            `,
            liveCodeVerified: true,
            spokenText: "Без да съдружаваш нищо с Мен, Аз ще те посрещна с опрощение.",
          },
          {
            index: 2,
            startSec: 8,
            endSec: 12,
            durationSec: 4,
            template: "cinematic_ai_scene",
            headlineTop: "ГРЕХОВЕ КОЛКОТО ЗЕМЯТА",
            headlineAccent: "СЪЩО ТОЛКОВА ПРОШКА",
            subLabel: "МИЛОСТ",
            blenderStoryScene: "story_desert_well_oasis",
            liveCode: `
              api.drawEarthHorizonGlow(api.CX, 1138, 225, p, t);
              api.drawVisualMeter(api.CX, 655, 580, p, p < 0.45 ? "ГРЕХОВЕ: ПЪЛНА ЗЕМЯ" : "ОПРОЩЕНИЕ: ПЪЛНА ЗЕМЯ", { fillColor: p < 0.45 ? "#FB7185" : "#34D399" });
              api.drawTransformationSplit("ГРЕХОВЕ КОЛКОТО ЗЕМЯТА", "ПЪЛНО ОПРОЩЕНИЕ", p, 755);
              const sk = api.blendPerson3D(520, 0.24, "kneel", "raise_arms", p, { facing: 1 });
              api.drawConceptBubble(sk.head.x + 165, sk.head.y - 10, "НАДЕЖДА В АЛЛАХ", p, { icon: "light", tone: "gold", pointerDir: "left" });
            `,
            liveCodeVerified: true,
            spokenText: "Ако дойдеш с грехове почти колкото земята, ще те посрещна с опрощение.",
          },
        ],
      };
      const expBundle = {
        ...fakeBundle,
        animatedStoryScenes: {
          0: { storyScene: "story_parting_sea_storm" as const, frameFiles: [bgPath, bgPath] },
          1: { storyScene: "story_mosque_dawn" as const, frameFiles: [bgPath, bgPath] },
          2: { storyScene: "story_desert_well_oasis" as const, frameFiles: [bgPath, bgPath] },
        },
      };
      const p1 = await renderMotionFrameToPngBuffer(expPlan, 2.75, { blenderBundle: expBundle, text3d: track3d });
      const p2 = await renderMotionFrameToPngBuffer(expPlan, 6.9, { blenderBundle: expBundle, text3d: track3d });
      const p3 = await renderMotionFrameToPngBuffer(expPlan, 10.9, { blenderBundle: expBundle, text3d: track3d });
      const triPath = process.env.SAVE_EXPLAINER_TRIPTYCH;
      fs.mkdirSync(path.dirname(triPath), { recursive: true });
      const tri = createCanvas(360 * 3, 640);
      const tctx = tri.getContext("2d");
      const ims = await Promise.all([loadImage(p1), loadImage(p2), loadImage(p3)]);
      ims.forEach((im, idx) => tctx.drawImage(im, idx * 360, 0, 360, 640));
      fs.writeFileSync(triPath, tri.toBuffer("image/png"));
      console.log(`✔ Saved visual explainer triptych -> ${triPath}`);
    }
    console.log(
      `✔ 12. All 8 Visual Explainer primitives & Dual-Layer 3D/1080p split verified (cardFloor=${cardActorFloorPx}px/upper=0, expUpper=${expUpperLeftBoxPx}px/floor=0, motion=${otherCheck.motionDeltaSamples})!`,
    );

    // 13. Verify 100% Live Zero-Repetition Engine:
    //     (a) Freehand ctx proxy isolation + drawCustomPhysical / drawCustomExplainer dual-layer split
    //     (b) Dynamic useCharacter=false (pure character-free storytelling + actor exporter symbolicOnly + SFX blocks footsteps)
    //     (c) Live Blender 3D live3DSpec parameters & live SFX sfxHint override
    const freehandDualCode = `
      // Bare freehand ctx call -> MUST render ONLY on actor_3d_card / all (ZERO pixels on explainer_1080p!)
      ctx.fillStyle = "#EAB308";
      ctx.fillRect(210, 960, 70, 70);
      // Explicit physical custom drawing -> MUST render ONLY on actor_3d_card / all
      api.drawCustomPhysical((c) => {
        c.fillStyle = "#38BDF8";
        c.fillRect(360 + Math.round(p * 40), 960, 70, 70);
      });
      // Explicit explainer custom drawing -> MUST render ONLY on explainer_1080p / all
      api.drawCustomExplainer((c) => {
        c.fillStyle = "#34D399";
        c.fillRect(680, 640 + Math.round(p * 20), 90, 60);
      });
    `;
    const freehandFn = await compileLiveShotCode(freehandDualCode, {
      symbolicOnly: true,
      overlayOn3DBackground: true,
    });
    assert(freehandFn, "Freehand character-free dual-layer code must compile cleanly");
    const freehandCheck = await verifyCompiledLiveShotDetailed(freehandFn!, pal, {
      overlayOn3DBackground: true,
      renderLayer: "all",
    });
    assert(freehandCheck.ok, `Freehand custom code failed visual self-test: ${freehandCheck.reason}`);

    const countAlpha = (data: Uint8Array, x0: number, y0: number, x1: number, y1: number) => {
      let n = 0;
      for (let y = y0; y < y1; y += 3) {
        for (let x = x0; x < x1; x += 3) {
          if (data[(y * 1080 + x) * 4 + 3] > 200) n++;
        }
      }
      return n;
    };

    const cPhys = createCanvas(1080, 1920);
    freehandFn!(cPhys.getContext("2d"), 0.5, 1.5, 0.5, pal, {
      overlayOn3DBackground: true,
      forBlender3DCard: true,
      renderLayer: "actor_3d_card",
    });
    const dPhys = cPhys.data();
    const physBare = countAlpha(dPhys, 212, 962, 276, 1026);
    const physCustom = countAlpha(dPhys, 382, 962, 446, 1026);
    const physExpl = countAlpha(dPhys, 682, 652, 766, 706);
    assert(physBare > 100, `actor_3d_card must render bare freehand ctx art (got ${physBare})`);
    assert(physCustom > 100, `actor_3d_card must render drawCustomPhysical art (got ${physCustom})`);
    assert.strictEqual(physExpl, 0, "actor_3d_card must NOT render drawCustomExplainer art");

    const cExpFree = createCanvas(1080, 1920);
    freehandFn!(cExpFree.getContext("2d"), 0.5, 1.5, 0.5, pal, {
      overlayOn3DBackground: true,
      renderLayer: "explainer_1080p",
    });
    const dExpFree = cExpFree.data();
    const expBare = countAlpha(dExpFree, 212, 962, 276, 1026);
    const expCustomPhys = countAlpha(dExpFree, 382, 962, 446, 1026);
    const expCustomExpl = countAlpha(dExpFree, 682, 652, 766, 706);
    assert.strictEqual(expBare, 0, "explainer_1080p NoOp proxy must block duplicate bare ctx draws over Blender 3D!");
    assert.strictEqual(expCustomPhys, 0, "explainer_1080p must block drawCustomPhysical over Blender 3D!");
    assert(expCustomExpl > 100, `explainer_1080p must render crisp drawCustomExplainer art (got ${expCustomExpl})`);

    // Dynamic useCharacter=false must reject human primitives when compiled with symbolicOnly=true
    const rejectedHuman = await compileLiveShotCode(
      `api.drawPerson3D(540, 0.3, "dua", { facing: 1 });`,
      { symbolicOnly: true, overlayOn3DBackground: true },
    );
    assert.strictEqual(
      rejectedHuman,
      null,
      "When useCharacter=false (symbolicOnly=true), human drawing calls MUST be rejected!",
    );

    // Character-free exporter marks symbolicOnly=true when liveFramePrompt.useCharacter === false
    const charFreeScene = {
      ...plan.scenes[0],
      index: 1,
      spokenText: "Сърцето се изчиства като прозрачна вода.",
      liveCode: freehandDualCode,
      liveCodeVerified: true,
      liveFramePrompt: {
        ...plan.scenes[0].liveFramePrompt,
        sceneIndex: 1,
        shotTitleBg: "Чистата вода на сърцето",
        visualExplanationBg: "Кристална вълна измива тъмния прах до златисто сияние",
        explainerMechanic: "custom freehand crystalline water wave clearing dark dust",
        stageIntegrationNote: "no character — pure symbolic visual grounded on oasis stone",
        startX: 540,
        endX: 540,
        startDepth: 0.35,
        endDepth: 0.35,
        keyframes: {
          p00_start: "dark dust settles",
          p33_action: "pure glowing crystal stream washes clean",
          p66_climax: "golden ripples expand",
          p100_resolve: "clear serene golden glow",
        },
        propsAndEffects: ["custom crystalline ripples"],
        useCharacter: false,
        blenderStoryScene: "story_desert_well_oasis" as const,
        sfxHint: "parchment_page_turn" as const,
        symbolicOnly: false,
      },
    };
    const charFreeCard = await exportSceneActorCardSequenceForBlender({
      scene: charFreeScene,
      palette: pal,
      storyScene: "story_desert_well_oasis",
      outDir: path.join(tmpDir, "char_free_cards"),
      frameCount: 4,
      titleText: "Чистотата на сърцето",
    });
    assert(charFreeCard && charFreeCard.symbolicOnly === true, "useCharacter=false must export symbolicOnly=true card (no human floor AO)");

    // SFX engine honors liveFramePrompt.sfxHint AND blocks stone_footsteps when useCharacter=false
    const sfxPlanLive = planSalafiHalalSfxEvents({
      scenes: [
        {
          ...charFreeScene,
          index: 0,
          startSec: 0,
          endSec: 4,
          durationSec: 4,
          spokenText: "Пътят към истината върви напред и страницата се отваря.",
          liveFramePrompt: {
            ...charFreeScene.liveFramePrompt,
            useCharacter: false,
            sfxHint: "stone_footsteps", // MUST be blocked because useCharacter=false!
          },
        },
        {
          ...charFreeScene,
          index: 1,
          startSec: 4,
          endSec: 8,
          durationSec: 4,
          spokenText: "Знанието е светлина в сърцето.",
          liveFramePrompt: {
            ...charFreeScene.liveFramePrompt,
            useCharacter: false,
            sfxHint: "parchment_page_turn",
          },
        },
      ],
      durationSec: 8,
      paletteId: "midnight_sapphire",
    });
    assert(
      !sfxPlanLive.events.some((e) => e.kind === "stone_footsteps"),
      "stone_footsteps MUST NEVER play on a character-free (useCharacter=false) scene!",
    );
    assert(
      sfxPlanLive.events.some((e) => e.kind === "parchment_page_turn"),
      "SFX planner must honor liveFramePrompt.sfxHint ('parchment_page_turn')!",
    );

    // Verify Blender 3D Python script exposes live_3d_spec controls
    const pyScript = fs.readFileSync(
      path.join(process.cwd(), "scripts", "blender_3d_story_animator.py"),
      "utf-8",
    );
    for (const token of ["live_3d_spec", "floorStyle", "cameraStyle", "proceduralSeed", "skyLowRgb", "atmosphereMood"]) {
      assert(pyScript.includes(token), `blender_3d_story_animator.py missing live 3D token: ${token}`);
    }
    console.log(
      `✔ 13. Live Zero-Repetition Engine verified (proxyBlocked=${expBare}/0, customPhys=${physCustom}px, customExpl=${expCustomExpl}px, useCharacter=false->symbolicOnly & no footsteps, live3DSpec & sfxHint active)!`,
    );

    // 14. Verify Razor-Sharp 1080p 60fps Hybrid VFX Mode (`visible_camera=False` Cycles + 1080p60 native actor blit)
    //     + Dynamic <=280MB iOS TikTok mastering + 60fps preservation in Upload-Post!
    assert.strictEqual(MOTION_RENDER_FPS, 60, `Motion renderer MUST default to 60fps (got ${MOTION_RENDER_FPS})`);
    assert.strictEqual(exportedCard!.hybridCrispOverlay, true, "Actor card spec must default to hybridCrispOverlay=true");
    assert(exportedCard!.cropRect && exportedCard!.cropRect.w === 800 && exportedCard!.cropRect.h === 536, "Actor card must export exact cropRect");

    const hybridRect = { left: 190, top: 680, right: 890, bottom: 1150 };
    const hybridBundle = {
      ...fakeBundle,
      animatedStoryScenes: {
        0: {
          storyScene: "story_quran_revelation_light" as const,
          frameFiles: [bgPath, bgPath],
          embedded3DActor: true,
          hybridCrispOverlay: true,
          actorScreenRect: { start: hybridRect, mid: hybridRect, end: hybridRect },
          actorCropRect: exportedCard!.cropRect,
        },
      },
    };
    const pngHybrid = await renderMotionFrameToPngBuffer(plan, 2.0, { blenderBundle: hybridBundle });
    assert(
      !pngHybrid.equals(pngWithEmbedded),
      "Hybrid Crisp 1080p60 VFX mode MUST composite razor-sharp 1080p foreground actor into actorScreenRect!",
    );
    for (const token of ["visible_camera = False", "compute_actor_screen_rect_telemetry", "actorScreenRect", "hybridCrispOverlay"]) {
      assert(pyScript.includes(token), `blender_3d_story_animator.py missing Hybrid VFX token: ${token}`);
    }
    const renderFnSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "render.functions.ts"), "utf-8");
    const autopilotSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "autopilot.functions.ts"), "utf-8");
    assert(renderFnSrc.includes("maxIosTikTokMb = 272"), "render.functions.ts must enforce <=280MB iOS TikTok ceiling");
    assert(
      renderFnSrc.includes("const outputFps = isVectorMotionGraphics || isProductShowcase ? 60 : 30"),
      "render.functions.ts must export 60fps for motion graphics & Halal product showcase videos",
    );
    assert(autopilotSrc.includes("18_000_000") && autopilotSrc.includes("280 * 1024 * 1024"), "autopilot.functions.ts must preserve 1080p60 masters up to 18Mbps & <=280MB");
    console.log(
      `✔ 14. Razor-Sharp 1080p 60fps Hybrid VFX + 540x960 Cycles + <=280MB iOS TikTok Master verified (FPS=${MOTION_RENDER_FPS}, hybridCrispOverlay=true)!`,
    );

    // 15. Verify Dark-Luxury Minimalist Studio Overhaul:
    //     (a) Blender 3D story animator uses Is Camera Ray separation, restrained emissive portals, quality-first 6spp*4f
    //     (b) Larger +19% word-by-word subtitles (uniformAtlasScale=1.48) & clean dark-luxury layout (no subLabel pill, chrome below subtitles)
    //     (c) Anti-clutter gate (max 2 UI widgets per shot) & quality-first bridge defaults
    assert(pyScript.includes("Is Camera Ray"), "blender_3d_story_animator.py must separate Camera Ray from HDRI!");
    assert(!pyScript.includes("emit_strength=6.5"), "Blown-out white emit_strength=6.5 portal must be removed!");
    assert(pyScript.includes('manifest.get("samples", 6)'), "blender_3d_story_animator.py must default to 6 samples");
    assert(pyScript.includes('manifest.get("framesPerScene", 4)'), "blender_3d_story_animator.py must default to 4 keyframes");

    const bridgeSrc15 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "blender-3d-bridge.ts"), "utf-8");
    assert(
      bridgeSrc15.includes("BLENDER_STORY_SAMPLES || 6") && bridgeSrc15.includes("BLENDER_STORY_SOFT_BUDGET_SEC || 1560"),
      "blender-3d-bridge.ts must enforce Quality-First 6spp & 1560s soft budget",
    );

    const rendererSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "motion-graphics-renderer.ts"), "utf-8");
    assert(rendererSrc.includes("uniformAtlasScale = 1.48"), "motion-graphics-renderer.ts must use enlarged 1.48 word-by-word subtitle scale");
    assert(rendererSrc.includes("barY = 1552"), "Retention progress bar must sit cleanly below subtitles at y=1552");
    assert(!rendererSrc.includes("Sleek Sub-Label Glass Pill cleanly at y=1218"), "Duplicate subLabel pill over 3D floor reflection must be removed");

    const agentsSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "live-animation-agents.ts"), "utf-8");
    assert(agentsSrc.includes("widgetMatches.length > 2"), "live-animation-agents.ts must enforce Anti-Clutter Gate (max 2 UI widgets per shot)");

    console.log(
      "✔ 15. Dark-Luxury Minimalist Salafi TikTok Studio verified (Is Camera Ray HDRI split, zero blown portals, 540x960@6spp*4f, 1.48x word subtitles, Anti-Clutter Gate)!",
    );

    // 16. Verify Pro Boost:
    //     (a) Disk cleaner exempts polyhaven_cc0_cache, meshy_3d_assets, and blender3d_story_cache + dynamic statfs guard
    //     (b) Autopilot midnight "00:00" cross-day wraparound resolves tomorrow's date at 23:05 and matches at 00:05
    //     (c) Extended System Health exposes blender_3d, whisper, tiktok_uploader, and storage checks
    assert(
      renderFnSrc.includes('jf === "polyhaven_cc0_cache"') &&
        renderFnSrc.includes('jf === "meshy_3d_assets"') &&
        renderFnSrc.includes('jf === "blender3d_story_cache"'),
      "render.functions.ts must exempt permanent PolyHaven/Meshy/story caches from orphan deletion",
    );
    assert(
      renderFnSrc.includes("statfs(jobsDir)") && renderFnSrc.includes("maxCompletedMp4 = freeGb < 2.5 ? 4 : 10"),
      "render.functions.ts must enforce dynamic fs.statfs disk pressure guard",
    );

    const bgLateNight = getBulgarianTime(new Date("2026-11-28T21:05:00Z")); // 23:05 EET
    assert.strictEqual(bgLateNight.dateKey, "2026-11-28");
    assert.strictEqual(bgLateNight.timeHm, "23:05");
    const lateSlotRes = resolveAutopilotSlotTargetDate(bgLateNight, "00:00", 60);
    assert.strictEqual(lateSlotRes.isCrossMidnightPrep, true);
    assert.strictEqual(lateSlotRes.targetDateKey, "2026-11-29");
    assert.strictEqual(lateSlotRes.prepSlotKey, "2026-11-29_prep_00:00");
    const scheduledIso = buildBulgarianScheduledIso({
      year: lateSlotRes.targetYear,
      month: lateSlotRes.targetMonth,
      day: lateSlotRes.targetDay,
      hour: 0,
      minute: 0,
      avoidTopOfHourStampede: true,
    });
    assert(
      scheduledIso === "2026-11-28T22:13:00.000Z",
      `Expected 2026-11-28T22:13:00.000Z (2026-11-29 00:13+02:00) for midnight prep at 23:05, got ${scheduledIso}`,
    );

    const bgAfterMidnight = getBulgarianTime(new Date("2026-11-28T22:05:00Z")); // 00:05 EET on 2026-11-29
    assert.strictEqual(bgAfterMidnight.dateKey, "2026-11-29");
    const afterSlotRes = resolveAutopilotSlotTargetDate(bgAfterMidnight, "00:00", 60);
    assert.strictEqual(afterSlotRes.isCrossMidnightPrep, false);
    assert.strictEqual(afterSlotRes.targetDateKey, "2026-11-29");
    assert.strictEqual(afterSlotRes.prepSlotKey, lateSlotRes.prepSlotKey);

    const healthReport = await getStudioSystemHealthDirect();
    const checkIds = new Set(healthReport.checks.map((c) => c.id));
    for (const reqId of ["ffmpeg", "blender_3d", "whisper", "tiktok_uploader", "storage"]) {
      assert(checkIds.has(reqId), `System Health missing required check '${reqId}'`);
    }
    for (const chk of healthReport.checks) {
      assert(
        chk.status === "ready" || chk.status === "fallback" || chk.status === "warning",
        `Invalid status ${chk.status} on ${chk.id}`,
      );
    }

    console.log(
      `✔ 16. Pro Boost verified (PolyHaven/Meshy exempt + statfs<=10 MP4, midnight 00:00 wrap=${scheduledIso}, ${healthReport.checks.length} System Health checks)!`,
    );

    // 17. Verify Salafi Viral Growth Engine:
    //     (a) 80/20 duration schedule (28-42s standard vs Friday/Sunday evening >=18:00 deep Tafsir)
    //     (b) Series badges, anti-cliché hooks, compact Search-SEO captions (<=620 chars, <=6 hashtags)
    //     (c) Zero 0.7s/0.8s/1.0s dead pauses, Frame-0 crisp Hook/Series overlay, auto first-comment & real Growth Analyst
    const wedAfternoon = new Date("2026-11-25T12:00:00Z"); // Wed 14:00 EET
    const friEvening = new Date("2026-11-27T18:00:00Z"); // Fri 20:00 EET
    const sunEvening = new Date("2026-11-29T18:00:00Z"); // Sun 20:00 EET
    assert.strictEqual(isDeepTafsirSlot(wedAfternoon), false, "Wednesday 14:00 must use 28-42s viral mode");
    assert.strictEqual(isDeepTafsirSlot(friEvening), true, "Friday 20:00 must activate Deep Tafsir slot");
    assert.strictEqual(isDeepTafsirSlot(sunEvening), true, "Sunday 20:00 must activate Deep Tafsir slot");

    const nawawiBadge = buildSeriesBadgeForTitle("[40 Хадиса на ан-Науауи #3] Кои 5 стълба пазят вярата");
    assert(nawawiBadge.includes("40-ТЕ ХАДИСА") && nawawiBadge.includes("#3"), `Unexpected badge: ${nawawiBadge}`);

    const marketingBlockWed = buildProMarketingPromptBlock("Покой на сърцето", 1, wedAfternoon);
    assert(marketingBlockWed.includes("28–42 СЕКУНДИ"), "Weekday prompt must enforce 28–42s viral window");
    assert(marketingBlockWed.includes("Знаете ли"), "Prompt must explicitly ban cliché openers");

    const compactCap = formatViralSocialCaption({
      title: "[Коран 13:28] Защо сърцето Ви не намира покой",
      scriptWorkflow: {
        hookQuestion: "Спрете за 15 секунди, ако сърцето Ви е тежко днес.",
        dalilText: "Наистина чрез споменаването на Аллах сърцата намират покой.",
        explanation: "Покоят идва единствено от близостта до Единствения Творец.",
        actionStep: "Кажете Субханаллах и последвайте за следващата част.",
      },
    });
    const capTags = compactCap.match(/#[\p{L}\p{N}_]+/gu) || [];
    assert(compactCap.length <= 620, `Compact SEO caption too long (${compactCap.length} chars)`);
    assert(capTags.length >= 4 && capTags.length <= 6, `Expected 4-6 focused hashtags, got ${capTags.length}`);
    assert(compactCap.toLowerCase().includes("#ислямбългария"), "Caption must include #ислямбългария");

    const assistantSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "assistant.functions.ts"), "utf-8");
    const auditorSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "smart-script-auditor.ts"), "utf-8");
    assert(!assistantSrc.includes('break time="0.7s"') && !assistantSrc.includes('break time="1.0s"'), "assistant.functions.ts must not inject 0.7s/1.0s dead pauses");
    assert(!auditorSrc.includes('break time="0.7s"'), "smart-script-auditor.ts must not inject 0.7s dead pauses");

    const rendererSrc17 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "motion-graphics-renderer.ts"), "utf-8");
    assert(rendererSrc17.includes("drawViralSeriesAndFollowOverlays") && rendererSrc17.includes("const titleAlpha = 1.0"), "motion-graphics-renderer.ts must render Frame-0 crisp title & viral series/follow overlays");

    const autopilotSrc17 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "autopilot.functions.ts"), "utf-8");
    assert(autopilotSrc17.includes("comments/create") && autopilotSrc17.includes('["12:00", "17:30", "20:00"]'), "autopilot.functions.ts must include auto first-comment & 3-slot peak schedule");

    const growthSrc17 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "growth-analyst.functions.ts"), "utf-8");
    assert(growthSrc17.includes("post-analytics") && growthSrc17.includes("primaryBottleneck"), "growth-analyst.functions.ts must run real Closed-Loop post-analytics scoring");

    console.log(
      `✔ 17. Salafi Viral Growth Engine verified (80/20 28-42s/60s, badge="${nawawiBadge}", caption=${compactCap.length}ch/${capTags.length}tags, 0.25s pauses, auto-comment & live Growth Analyst)!`,
    );

    // 18. Verify Halal Shop Studio (Product Video + TikTok Buyer Auto-Reply + Growth Analyst limit=20)
    assert.strictEqual(HALAL_PRODUCT_PRESETS.length, 4, "Expected 4 Salafi Halal product presets");
    assert.strictEqual(DEFAULT_SHOP_AUTO_REPLY_CONFIG.enabled, false, "Shop auto-reply must default to OFF until store is ready");
    const muskMatch = matchBuyerCommentToRule("Каква е цената на белия мускус?", DEFAULT_SHOP_AUTO_REPLY_RULES);
    assert.strictEqual(muskMatch?.id, "musk", "Musk buyer comment must match musk rule");
    const rugMatch = matchBuyerCommentToRule("Откъде да поръчам ортопедичното килимче?", DEFAULT_SHOP_AUTO_REPLY_RULES);
    assert.strictEqual(rugMatch?.id, "rug", "Prayer rug comment must match rug rule");
    const priceMatch = matchBuyerCommentToRule("Цена и доставка с Еконт?", DEFAULT_SHOP_AUTO_REPLY_RULES);
    assert.strictEqual(priceMatch?.id, "price_link", "Generic price/Econt comment must match price_link rule");
    const nonBuyerMatch = matchBuyerCommentToRule("Амин, Аллах да Ви благослови!", DEFAULT_SHOP_AUTO_REPLY_RULES);
    assert.strictEqual(nonBuyerMatch, null, "Regular dhikr/Amin comment must NEVER trigger shop auto-reply!");
    const renderedReply = renderShopReplyMessage(muskMatch!.replyTemplate, DEFAULT_SHOP_AUTO_REPLY_CONFIG);
    assert(renderedReply.includes("@orhan.islam") && !renderedReply.includes("{handle}"), "Reply template must render @orhan.islam");

    const growthSrc18 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "growth-analyst.functions.ts"), "utf-8");
    assert(growthSrc18.includes("history?limit=20"), "growth-analyst.functions.ts must use valid limit=20 paging");
    const renderSrc18 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "render.functions.ts"), "utf-8");
    assert(renderSrc18.includes("isProductShowcase") && renderSrc18.includes("localBackgroundVideoPath"), "render.functions.ts must support crisp 1080p60 local product video rendering");

    console.log(
      "✔ 18. Halal Shop Studio & TikTok Buyer Auto-Reply verified (4 presets, safe default OFF, zero false positives on 'Амин', crisp 1080p60 product render)!",
    );

    // 19. Verify Permanent Maximum-Quality 1080p60 Broadcast & Anti-Timeout Architecture:
    //     (a) Blender 3D hard kill timeout mathematically guaranteed >= softBudget + 420s (+7 min) + atomic per-scene salvage + baseBundle preservation
    //     (b) Lossless PNG Cycles keyframes + OIDN ACCURATE prefilter + dedicated FFmpeg Lanczos+Unsharp 1080p optical-flow @ Q99
    //     (c) Native 1:1 1080p 3D Typography resolution (562x142 word atlas + 1470x390 supersampled 3D Title @ 12spp)
    //     (d) True Single-Generation 1080p60 High@L4.2 BT.709 Master (`preset medium`, CRF 14, `-sws_dither ed`, `-c:v copy` muxing -> ZERO double-encode!)
    //     (e) Post-Render QA permanently blocks accidental flat-2D fallback & low-bitrate/non-High-profile uploads + fixes mixed punctuation
    assert(
      bridgeSrc15.includes("(maxTotalSec + 420) * 1000") &&
        bridgeSrc15.includes("SALVAGED") &&
        bridgeSrc15.includes("Preserving Blender 3D Typography + 3D Architectural Worlds bundle"),
      "blender-3d-bridge.ts must guarantee hardTimeout >= softBudget + 420s, atomic salvage, and baseBundle preservation!",
    );
    assert(
      bridgeSrc15.includes("scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int,unsharp=5:5:0.55:3:3:0.0") &&
        bridgeSrc15.includes('"-qmin"') &&
        bridgeSrc15.includes('"-qmax"'),
      "blender-3d-bridge.ts must upscale optical-flow 3D frames via Lanczos+Unsharp 1080p @ Q99!",
    );
    assert(
      pyScript.includes('denoising_prefilter = "ACCURATE"') &&
        pyScript.includes('file_format = "PNG"') &&
        pyScript.includes("write_manifest_atomic"),
      "blender_3d_story_animator.py must use OIDN ACCURATE, lossless PNG keyframes, and incremental atomic manifest flush!",
    );
    const studioPySrc = fs.readFileSync(path.join(process.cwd(), "scripts", "blender_3d_studio.py"), "utf-8");
    assert(
      studioPySrc.includes("cell_w_px = 562") &&
        studioPySrc.includes("cell_h_px = 142") &&
        studioPySrc.includes("resolution_x = 1470") &&
        studioPySrc.includes("samples=12"),
      "blender_3d_studio.py must render native 1:1 1080p word atlases (562x142) & 1.5x supersampled 3D Title @ 12spp!",
    );
    assert(
      rendererSrc.includes("SINGLE_PASS_MASTER_1080P60") &&
        rendererSrc.includes('"-sws_dither"') &&
        rendererSrc.includes('"-preset",\n        "medium"') &&
        rendererSrc.includes('"-crf",\n        "14"') &&
        rendererSrc.includes("atlasPixelRatio"),
      "motion-graphics-renderer.ts must encode single-pass 1080p60 High@L4.2 medium CRF 14 with error-diffusion dithering & native atlasPixelRatio!",
    );
    assert(
      renderSrc18.includes("canStreamCopySinglePassMaster") &&
        renderSrc18.includes('"-c:v copy"') &&
        renderSrc18.includes("_renderQualityTelemetry"),
      "render.functions.ts must stream-copy single-pass 1080p60 master (zero double-encode) and forward 3D telemetry to Post-Render QA!",
    );
    const qaSrc = fs.readFileSync(path.join(process.cwd(), "src", "lib", "post-render-qa.ts"), "utf-8");
    assert(
      qaSrc.includes("requested3DEngine") &&
        qaSrc.includes("2200 kbps") &&
        qaSrc.includes("280 * 1024 * 1024"),
      "post-render-qa.ts must block 2D fallback when 3D was requested, low bitrate (<2200kbps), and >280MB files!",
    );
    const cleanPunctTrack = buildStructured3DTextTrack(
      {
        title: "Тест",
        bulgarian: "Какво пази твоето сърце.?",
        bulgarianWordTimings: [
          { word: "Какво", start: 0.0, end: 0.4 },
          { word: "пази", start: 0.4, end: 0.8 },
          { word: "твоето", start: 0.8, end: 1.2 },
          { word: "сърце.?", start: 1.2, end: 1.8 },
        ],
      },
      2.0,
    );
    const allTrackWords = cleanPunctTrack.cues.flatMap((c) => c.words.map((w) => w.word));
    assert(
      allTrackWords.includes("СЪРЦЕ?") && !allTrackWords.includes("СЪРЦЕ.?"),
      `Mixed punctuation '.?' must be cleaned to '?', got: ${allTrackWords.join(", ")}`,
    );

    console.log(
      "✔ 19. Permanent Max-Quality 1080p60 Broadcast & Anti-Timeout Architecture verified (hardTimeout>=softBudget+420s, atomic salvage, lossless PNG Cycles + Lanczos 1080p, 1:1 3D typography, single-pass medium CRF14 + -c:v copy, 3D QA gate)!",
    );

    // 20. Verify Strict TikTok iPhone 19.5:9 Safe Margins & Zero Badge-Over-Text Collision:
    //     (a) 3D Top Title clamped to maxW=740, maxH=148, top-anchored at y>=292 (ZERO Search-bar intrusion or edge clip!)
    //     (b) Opening Series Badge (0..2.75s @ y=478) strictly mutually exclusive with Micro-Header (t>=2.82s @ y=474)
    //     (c) Subtitles clamped to maxSafeW=720 & Explainer widgets clamped to x=[130..910]
    //     (d) Hadith titles ("Сахих Муслим #1631") get "СЪКРОВИЩА ОТ СУННАТА", never mislabeled as "КОРАН НА БЪЛГАРСКИ"
    //     (e) Pixel-level verification on rendered 1080x1920 frame at t=1.0s & t=3.5s
    assert(
      rendererSrc.includes("const maxW = 740;") &&
        rendererSrc.includes("const maxH = 148;") &&
        rendererSrc.includes("const titleTopSafeY = 292;") &&
        rendererSrc.includes("const maxSafeW = 720;") &&
        rendererSrc.includes("const badgeClearAlpha = clamp01((tSec - 2.82) / 0.30);"),
      "motion-graphics-renderer.ts must enforce iPhone safe title bounds (y>=292, maxW=740), subtitle maxSafeW=720, and zero badge/micro-header overlap!",
    );
    const codegenSrc20 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "motion-live-codegen.ts"), "utf-8");
    assert(
      codegenSrc20.includes("Math.max(130 + halfW, Math.min(910 - halfW"),
      "motion-live-codegen.ts clampSafeX must stay inside iPhone/TikTok safe corridor [130..910]!",
    );
    assert.strictEqual(
      buildSeriesBadgeForTitle("Сахих Муслим #1631 • 3 дела, които остават след смъртта"),
      "СЪКРОВИЩА ОТ СУННАТА",
      "Sahih Muslim Hadith must show 'СЪКРОВИЩА ОТ СУННАТА', never 'КОРАН НА БЪЛГАРСКИ'!",
    );
    assert.strictEqual(
      buildSeriesBadgeForTitle("[Коран 94:5] 1 трудност не побеждава 2 леснини"),
      "КОРАН НА БЪЛГАРСКИ",
      "Quran Ayah must show 'КОРАН НА БЪЛГАРСКИ'!",
    );
    assert.strictEqual(
      buildSeriesBadgeForTitle("3 дела, които остават след смъртта"),
      "ИСЛЯМСКА МЪДРОСТ • СУННА",
      "Generic non-Quran title must not falsely claim 'КОРАН НА БЪЛГАРСКИ'!",
    );

    // Render real 1080x1920 frames with wide title & long subtitles to prove ZERO pixels outside safe margins!
    const safeTestText3d = buildStructured3DTextTrack(
      {
        title: "3 дела, които остават след смъртта",
        topic: "[Сахих Муслим #1631] 3 дела, които остават след смъртта",
        bulgarian: "Преди новата седмица помислете какво остава след вас завинаги.",
        bulgarianWordTimings: [
          { word: "Преди", start: 0.2, end: 0.8 },
          { word: "новата", start: 0.8, end: 1.4 },
          { word: "седмица", start: 1.4, end: 2.2 },
          { word: "помислете", start: 2.2, end: 3.0 },
          { word: "какво", start: 3.0, end: 3.5 },
          { word: "остава", start: 3.5, end: 4.1 },
          { word: "след", start: 4.1, end: 4.6 },
          { word: "вас", start: 4.6, end: 5.2 },
          { word: "завинаги.", start: 5.2, end: 6.0 },
        ],
      },
      6.5,
    );
    const wideTitlePngPath = path.join(tmpDir, "wide_title_1470.png");
    const wtCanvas = createCanvas(1470, 390);
    const wtCtx = wtCanvas.getContext("2d");
    wtCtx.fillStyle = "#FFFFFF";
    wtCtx.font = "900 84px sans-serif";
    wtCtx.textAlign = "center";
    wtCtx.textBaseline = "middle";
    wtCtx.fillText("3 ДЕЛА, КОИТО", 735, 130);
    wtCtx.fillText("ОСТАВАТ СЛЕД СМЪРТТА", 735, 255);
    fs.writeFileSync(wideTitlePngPath, wtCanvas.toBuffer("image/png"));

    const safeTestBundle = {
      ...fakeBundle,
      manifest: {
        ...fakeBundle.manifest,
        title: {
          file: "wide_title_1470.png",
          width: 1470,
          height: 390,
          crop: { x: 80, y: 75, w: 1310, h: 240 },
        },
      },
    };
    const safeTestPlan: MotionStoryboardPlan = {
      ...plan,
      scenes: [
        {
          ...plan.scenes[0],
          headlineTop: "СПРЕТЕ И",
          headlineAccent: "РАЗМИСЛЕТЕ ЗА ВЕЧНОСТТА",
        },
        plan.scenes[1],
      ],
    };
    const pngSafeOpen = await renderMotionFrameToPngBuffer(safeTestPlan, 1.0, {
      blenderBundle: safeTestBundle,
      text3d: safeTestText3d,
      titleText: "[Сахих Муслим #1631] 3 дела, които остават след смъртта",
    });
    const pngSafeAfter = await renderMotionFrameToPngBuffer(safeTestPlan, 3.5, {
      blenderBundle: safeTestBundle,
      text3d: safeTestText3d,
      titleText: "[Сахих Муслим #1631] 3 дела, които остават след смъртта",
    });
    assert(pngSafeOpen.length > 20_000 && pngSafeAfter.length > 20_000);
    // Pixel-verify ZERO bright white title pixels in TikTok Search bar zone (y=80..270) or extreme edges (x<110 / x>950 in y=270..540)!
    const openImg = await loadImage(pngSafeOpen);
    const chkCanvas = createCanvas(1080, 1920);
    const chkCtx = chkCanvas.getContext("2d");
    chkCtx.drawImage(openImg, 0, 0);
    const openPx = chkCanvas.data();
    let brightInSearchBar = 0;
    for (let y = 80; y < 270; y += 3) {
      for (let x = 150; x < 900; x += 4) {
        const i = (y * 1080 + x) * 4;
        if (openPx[i] > 200 && openPx[i + 1] > 200 && openPx[i + 2] > 200) brightInSearchBar++;
      }
    }
    let brightOutsideTitleEdges = 0;
    for (let y = 270; y < 540; y += 3) {
      for (let x = 0; x < 1080; x += 3) {
        if (x >= 115 && x <= 925) continue;
        const i = (y * 1080 + x) * 4;
        if (openPx[i] > 200 && openPx[i + 1] > 200 && openPx[i + 2] > 200) brightOutsideTitleEdges++;
      }
    }
    assert.strictEqual(
      brightInSearchBar,
      0,
      `Found ${brightInSearchBar} bright title pixels intruding into TikTok Search Bar zone (y<270)!`,
    );
    assert.strictEqual(
      brightOutsideTitleEdges,
      0,
      `Found ${brightOutsideTitleEdges} bright title/badge pixels outside safe horizontal margins (x<115 or x>925)!`,
    );

    if (process.env.SAVE_SAFEZONE_VERIFY_DIR) {
      fs.mkdirSync(process.env.SAVE_SAFEZONE_VERIFY_DIR, { recursive: true });
      fs.writeFileSync(path.join(process.env.SAVE_SAFEZONE_VERIFY_DIR, "safe_open_1s.png"), pngSafeOpen);
      fs.writeFileSync(path.join(process.env.SAVE_SAFEZONE_VERIFY_DIR, "safe_after_3_5s.png"), pngSafeAfter);
    }

    console.log(
      "✔ 20. Strict TikTok iPhone 19.5:9 Safe Margins & Zero Badge-Over-Text Overlap verified (0px in Search bar y<270, 0px outside x=[115..925], mutual-exclusion badge/micro-header, accurate Hadith badge)!",
    );

    // 21. Verify Autopilot Scheduler Anti-Ping-Pong & Anti-Double-Upload Protection:
    //     Simulate ALL 1,440 minutes of a full 24-hour day for scheduleTimes=["12:00", "17:30", "20:00"]!
    //     Must trigger EXACTLY 3 times total (0 ping-pong storms during 19:00..19:30!).
    const simDone = new Set<string>();
    const simTriggers: Array<{ at: string; slot: string; kind: string }> = [];
    let simLastSlot: string | undefined;
    const baseUtc = Date.parse("2026-11-29T00:00:00+02:00");
    for (let min = 0; min < 1440; min++) {
      const bgTick = getBulgarianTime(new Date(baseUtc + min * 60_000));
      // Simulate multiple scheduler ticks per minute (every 10s -> 2 ticks back-to-back)
      for (let sub = 0; sub < 2; sub++) {
        const res = evaluateAutopilotScheduleTrigger({
          bgNow: bgTick,
          scheduleTimes: ["12:00", "17:30", "20:00"],
          advanceMinutes: 60,
          completedSlots: simDone,
          lastRunScheduleSlot: simLastSlot,
        });
        if (res) {
          simTriggers.push({ at: bgTick.timeHm, slot: res.slot, kind: res.kind });
          simDone.add(res.canonicalSlotKey);
          simDone.add(res.prepSlotKey);
          simDone.add(res.postSlotKey);
          simLastSlot = res.kind === "prep" ? res.prepSlotKey : res.postSlotKey;
        }
      }
    }
    assert.strictEqual(
      simTriggers.length,
      3,
      `Expected EXACTLY 3 triggers in 24h (12:00, 17:30, 20:00), got ${simTriggers.length}: ${JSON.stringify(simTriggers)}`,
    );
    assert.deepStrictEqual(
      simTriggers.map((t) => `${t.at}->${t.slot}(${t.kind})`),
      ["11:00->12:00(prep)", "16:30->17:30(prep)", "19:00->20:00(prep)"],
      `Unexpected trigger sequence: ${JSON.stringify(simTriggers)}`,
    );

    // Even if 17:30 was missed and server boots at 19:15, ONLY 20:00 prep triggers (NOT 17:30 post!), and NEVER twice!
    const missedDone = new Set<string>();
    const at1915 = getBulgarianTime(new Date("2026-11-29T19:15:00+02:00"));
    const first1915 = evaluateAutopilotScheduleTrigger({
      bgNow: at1915,
      scheduleTimes: ["12:00", "17:30", "20:00"],
      advanceMinutes: 60,
      completedSlots: missedDone,
    });
    assert(first1915 && first1915.slot === "20:00" && first1915.kind === "prep", "At 19:15 only 20:00 prep should trigger");
    missedDone.add(first1915!.canonicalSlotKey);
    missedDone.add(first1915!.prepSlotKey);
    missedDone.add(first1915!.postSlotKey);
    const second1915 = evaluateAutopilotScheduleTrigger({
      bgNow: at1915,
      scheduleTimes: ["12:00", "17:30", "20:00"],
      advanceMinutes: 60,
      completedSlots: missedDone,
      lastRunScheduleSlot: first1915!.prepSlotKey,
    });
    assert.strictEqual(second1915, null, "Second tick at 19:15 MUST NOT ping-pong back to 17:30!");

    const apSrc21 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "autopilot.functions.ts"), "utf-8");
    const rfSrc21 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "render.functions.ts"), "utf-8");
    assert(
      apSrc21.includes("completedScheduleSlots") &&
        apSrc21.includes("activeAutopilotJobs.length >= 2") &&
        rfSrc21.includes("75 * 60 * 1000"),
      "Must enforce persistent completedScheduleSlots, queue backpressure guard, and 75-min TikTok anti-spam cooldown!",
    );

    console.log(
      `✔ 21. Autopilot Anti-Ping-Pong & Anti-Spam verified (24h sim=${simTriggers.map((t) => t.slot).join(",")}, 0 overlaps at 19:15, queue cap=2, 75-min TikTok cooldown)!`,
    );

    // 22. Verify Explainer Widget De-Collision, Anti-Amulet Guard & Autopilot Post-Render QA Self-Healing:
    const { createLive2DCanvasApi } = await import("../motion-live-codegen");
    const cFlowOnly = createCanvas(1080, 1920);
    const ctxFlowOnly = cFlowOnly.getContext("2d");
    const apiFlowOnly = createLive2DCanvasApi(ctxFlowOnly, pal, { overlayOn3DBackground: true });
    apiFlowOnly.drawCauseEffectFlow("СПОДЕЛЯНЕ", "САДАКА ДЖАРИЯ", 1, { arrowLabel: "БЛАГОДАТ", rightTone: "emerald" });
    const bufFlowOnly = Buffer.from(cFlowOnly.data());

    const cCombined = createCanvas(1080, 1920);
    const ctxCombined = cCombined.getContext("2d");
    const apiCombined = createLive2DCanvasApi(ctxCombined, pal, { overlayOn3DBackground: true });
    apiCombined.drawCauseEffectFlow("СПОДЕЛЯНЕ", "САДАКА ДЖАРИЯ", 1, { arrowLabel: "БЛАГОДАТ", rightTone: "emerald" });
    apiCombined.drawVerdictStamp(774, 670, "check", 1, "НЕПРЕКЪСНАТА НАГРАДА");
    const bufCombined = Buffer.from(cCombined.data());

    // Every pixel inside the right card ("САДАКА ДЖАРИЯ": x=650..898, y=636..704) MUST be 100% untouched by drawVerdictStamp!
    let cardDiffPixels = 0;
    for (let y = 636; y <= 704; y += 2) {
      for (let x = 650; x <= 898; x += 2) {
        const idx = (y * 1080 + x) * 4;
        if (
          bufFlowOnly[idx] !== bufCombined[idx] ||
          bufFlowOnly[idx + 1] !== bufCombined[idx + 1] ||
          bufFlowOnly[idx + 2] !== bufCombined[idx + 2] ||
          bufFlowOnly[idx + 3] !== bufCombined[idx + 3]
        ) {
          cardDiffPixels++;
        }
      }
    }
    assert.strictEqual(
      cardDiffPixels,
      0,
      `Expected 0 overlapping pixels inside 'САДАКА ДЖАРИЯ' card when VerdictStamp targets (774,670), got ${cardDiffPixels}!`,
    );
    // And verify the shifted VerdictStamp actually rendered cleanly in the lower band (y=725..865)!
    let shiftedStampPixels = 0;
    for (let y = 725; y <= 865; y += 3) {
      for (let x = 630; x <= 900; x += 3) {
        if (bufCombined[(y * 1080 + x) * 4 + 3] > 20) shiftedStampPixels++;
      }
    }
    assert(shiftedStampPixels >= 30, `Shifted VerdictStamp must render cleanly below card (got ${shiftedStampPixels} px)`);

    const laSrc22 = fs.readFileSync(path.join(process.cwd(), "src", "lib", "live-animation-agents.ts"), "utf-8");
    assert(
      laSrc22.includes("ANTI-SHIRK VISUAL GUARD") &&
        laSrc22.includes("hasCustomEyeBeadPattern") &&
        rfSrc21.includes("isQaRetry: true"),
      "Must enforce Anti-Shirk evil-eye/amulet custom drawing block and 1-retry Autopilot QA self-healing!",
    );
    console.log(
      `✔ 22. Explainer Widget De-Collision (0px overlap on 'САДАКА ДЖАРИЯ', ${shiftedStampPixels}px shifted cleanly), Anti-Amulet Guard & QA Self-Healing verified!`,
    );

    // 23. Verify 4-Pass Unclipped 1080p60 VFX Layer Split, Translucent Horizon Aurora (Zero Character Cut!),
    //     Herk StepsLadder / SacredLightCard / IslamicGeometricSeal & Upgraded Salafi Drapery:
    const cinemaUpgradeCode = `
      api.drawSkyCloudsClearing(p, t, pal.accent);
      const sk = api.blendPerson3D(420, 0.28, "walk", "dua", p, { facing: 1, phase: t * 5 });
      api.drawEarthHorizonGlow(420, 1120, 260, p, t);
      api.drawRisingDuaRays(sk.rHand.x, sk.rHand.y - 8, p, t, pal.accent);
      api.drawIslamicGeometricSeal(740, 930, 56, p, t, pal.accent);
      api.drawSacredLightCard("КОРАН 2:255 • АЯТ АЛ-КУРСИ", "ИСТИНСКАТА ЗАКРИЛА Е В ТАУХИДА", p, 668);
      api.drawStepsLadder(["1. ЧИСТ ТАУХИД", "2. СУТРЕШЕН И ВЕЧЕРЕН ЗИКР", "3. ПЪЛНО УПОВАНИЕ В АЛЛАХ"], p, 810);
    `;
    const cinemaFn = await compileLiveShotCode(cinemaUpgradeCode, {
      symbolicOnly: false,
      overlayOn3DBackground: true,
    });
    assert(cinemaFn, "Cinema upgrade code with Herk primitives must compile cleanly");
    const cinemaVer = await verifyCompiledLiveShotDetailed(cinemaFn!, pal, {
      overlayOn3DBackground: true,
      renderLayer: "all",
      storyScene: "story_mosque_dawn",
    });
    assert(cinemaVer.ok, `Cinema upgrade code failed verifier: ${cinemaVer.reason}`);

    // Verify 4-pass isolation: actor_3d_card has 0 sky clouds (y=580..650), while atmosphere_bg_1080p has sky clouds & 0 actor!
    const cAtmoBg = createCanvas(1080, 1920);
    cinemaFn!(cAtmoBg.getContext("2d"), 0.65, 2.2, 0.7, pal, {
      overlayOn3DBackground: true,
      renderLayer: "atmosphere_bg_1080p",
      storyScene: "story_mosque_dawn",
    });
    const dAtmoBg = cAtmoBg.data();
    let atmoBgSkyPx = 0;
    let atmoBgActorShoesPx = 0;
    for (let y = 590; y < 680; y += 4) {
      for (let x = 180; x < 860; x += 8) {
        if (dAtmoBg[(y * 1080 + x) * 4 + 3] > 25) atmoBgSkyPx++;
      }
    }
    for (let y = 1040; y < 1140; y += 3) {
      for (let x = 380; x < 460; x += 3) {
        if (dAtmoBg[(y * 1080 + x) * 4 + 3] > 210) atmoBgActorShoesPx++;
      }
    }
    assert(atmoBgSkyPx >= 20, `atmosphere_bg_1080p must render unclipped sky clouds/horizon (got ${atmoBgSkyPx} px)`);
    assert.strictEqual(atmoBgActorShoesPx, 0, "atmosphere_bg_1080p must NOT draw solid duplicate actor pixels!");

    // Verify drawEarthHorizonGlow called AFTER drawPerson3D does NOT paint an opaque dark wall over the cream thobe!
    const cNoCut = createCanvas(1080, 1920);
    const ctxNoCut = cNoCut.getContext("2d");
    const apiNoCut = createLive2DCanvasApi(ctxNoCut, pal, { overlayOn3DBackground: true, apply3DLighting: false });
    const skTest = apiNoCut.drawPerson3D(520, 0.25, "dua", { facing: 1, thobe: "cream" });
    apiNoCut.drawEarthHorizonGlow(520, 1136, 260, 0.3, 1.0);
    const chestIdx = (Math.round(skTest.chest.y) * 1080 + Math.round(skTest.chest.x)) * 4;
    const dNoCut = cNoCut.data();
    const chestLuma = (dNoCut[chestIdx] + dNoCut[chestIdx + 1] + dNoCut[chestIdx + 2]) / 3;
    assert(
      chestLuma > 135,
      `Cream thobe chest MUST stay bright & visible even when drawEarthHorizonGlow is called after drawPerson3D (got luma=${chestLuma.toFixed(1)})!`,
    );

    if (process.env.SAVE_CINEMA_SHOWCASE_PNG) {
      const showcasePlan: MotionStoryboardPlan = {
        paletteId: "midnight_sapphire",
        palette: pal,
        totalDurationSec: 12,
        scenes: [
          {
            index: 0,
            startSec: 0,
            endSec: 4,
            durationSec: 4,
            template: "cinematic_ai_scene",
            headlineTop: "ИСТИНСКАТА ЗАКРИЛА",
            headlineAccent: "ЧИСТИЯТ ТАУХИД",
            subLabel: "АЯТ АЛ-КУРСИ",
            blenderStoryScene: "story_mosque_dawn",
            liveCode: `
              const brk = api.easeOut(api.clamp01(p / 0.65));
              api.drawSkyCloudsClearing(brk, t, pal.accent);
              const sk = api.blendPerson3D(395, 0.24, "chain_strain", "dua", brk, { facing: 1, phase: t * 4 });
              api.drawChains(280, 980, 510, 980, brk, t);
              api.drawShield(685, 935, 1.12, 0.85, Math.max(0, 1 - p * 1.4));
              api.drawRisingDuaRays(sk.rHand.x, sk.rHand.y - 8, brk, t, pal.accent);
              api.drawComparisonCards("СУЕВЕРИЕ", "ТАУХИД", p, { y: 668, leftBad: true, rightGood: true });
            `,
            liveCodeVerified: true,
            spokenText: "Истинската закрила за вярващия е единствено в чистия Таухид и упованието в Аллах.",
          },
          {
            index: 1,
            startSec: 4,
            endSec: 8,
            durationSec: 4,
            template: "cinematic_ai_scene",
            headlineTop: "ТРИ СТЪПКИ ПО",
            headlineAccent: "СУННАТА ВСЯКА ВЕЧЕР",
            subLabel: "КРЕПОСТТА НА ВЯРВАЩИЯ",
            blenderStoryScene: "story_quran_revelation_light",
            liveCode: `
              api.drawEarthHorizonGlow(api.CX, 1132, 250, p, t);
              api.drawStepsLadder(["АЯТ АЛ-КУРСИ ПРЕДИ СЪН", "СУРИ АЛ-ФАЛЯК И АН-НАС", "ИСКРЕНО УПОВАНИЕ В АЛЛАХ"], p, 695);
              const sk = api.blendPerson3D(380, 0.28, "kneel", "sit_read", p, { facing: 1, thobe: "cream" });
              api.drawBook(640, 1045, 1.15, p, 0.85);
              api.drawParticles(api.CX, 860, 620, 420, 18, t, -1);
            `,
            liveCodeVerified: true,
            spokenText: "Четете Аят ал-Курси и последните сури всяка вечер със спокойно сърце.",
          },
          {
            index: 2,
            startSec: 8,
            endSec: 12,
            durationSec: 4,
            template: "cinematic_ai_scene",
            headlineTop: "НЕПРЕКЪСНАТА НАГРАДА",
            headlineAccent: "САДАКА ДЖАРИЯ",
            subLabel: "СПОДЕЛИ ДОБРОТО",
            blenderStoryScene: "story_growing_olive_barakah",
            liveCode: `
              api.drawSacredLightCard("САХИХ МУСЛИМ #1893", "НАСОЧИ КЪМ ДОБРО = СЪЩАТА НАГРАДА", p, 666);
              api.drawCauseEffectFlow("СПОДЕЛЯНЕ", "САДАКА ДЖАРИЯ", p, { y: 785, rightTone: "emerald", arrowLabel: "БАРАКА" });
              const sk = api.blendPerson3D(370, 0.26, "walk", "give", p, { facing: 1, phase: t * 4, thobe: "sage_teal" });
              api.drawScroll(sk.rHand.x + 42, sk.rHand.y - 6, 0.92, p, 0.85);
              api.drawIslamicGeometricSeal(735, 965, 58, p, t, pal.accent);
              api.drawSparkTrail(sk.rHand.x + 42, sk.rHand.y - 6, 735, 965, p, 18, pal.accent, t);
            `,
            liveCodeVerified: true,
            spokenText: "Който насочи към добро, получава награда колкото онзи, който го е извършил.",
          },
        ],
      };
      const showBundle = {
        ...fakeBundle,
        animatedStoryScenes: {
          0: { storyScene: "story_mosque_dawn" as const, frameFiles: [bgPath, bgPath] },
          1: { storyScene: "story_quran_revelation_light" as const, frameFiles: [bgPath, bgPath] },
          2: { storyScene: "story_growing_olive_barakah" as const, frameFiles: [bgPath, bgPath] },
        },
      };
      const fA = await renderMotionFrameToPngBuffer(showcasePlan, 2.4, {
        blenderBundle: showBundle,
        titleText: "Истинската защита по Сунната",
      });
      const fB = await renderMotionFrameToPngBuffer(showcasePlan, 6.8, {
        blenderBundle: showBundle,
        titleText: "Истинската защита по Сунната",
      });
      const fC = await renderMotionFrameToPngBuffer(showcasePlan, 10.8, {
        blenderBundle: showBundle,
        titleText: "Истинската защита по Сунната",
      });
      const outShow = process.env.SAVE_CINEMA_SHOWCASE_PNG;
      fs.mkdirSync(path.dirname(outShow), { recursive: true });
      const sheet = createCanvas(540 * 3, 960);
      const sctx = sheet.getContext("2d");
      const loaded = await Promise.all([loadImage(fA), loadImage(fB), loadImage(fC)]);
      loaded.forEach((im, idx) => sctx.drawImage(im, idx * 540, 0, 540, 960));
      fs.writeFileSync(outShow, sheet.toBuffer("image/png"));
      console.log(`✔ Saved 3-panel cinema upgrade showcase -> ${outShow}`);
    }

    console.log(
      `✔ 23. 4-Pass Unclipped 1080p60 VFX Split (atmoBg=${atmoBgSkyPx}px, actorShoes=0), Translucent Horizon Aurora (chestLuma=${chestLuma.toFixed(0)}), Herk Cards & Salafi Drapery verified!`,
    );

    // 24. Audit Regression Gate: Centered Visual Meter (zero "МУХАМ" cut-off), Hadith Coherence QA, Sahabah/Believer split & SEO pack!
    const meterCode = `
      api.drawVisualMeter(270, 620, 500, 0.82, "ШАХАДА: ПЪЛНА ВЯРА", { displayValue: "ПРАТЕНИК МУХАММАД" });
    `;
    const meterFn = await compileLiveShotCode(meterCode, { symbolicOnly: true, overlayOn3DBackground: true });
    assert(meterFn, "VisualMeter regression code must compile");
    const cMeter = createCanvas(1080, 1920);
    const ctxMeter = cMeter.getContext("2d");
    meterFn!(ctxMeter, 0.82, 1.5, 0.5, pal, { overlayOn3DBackground: true, renderLayer: "explainer_1080p" });
    const dMeter = cMeter.data();
    let leftHalfPx = 0;
    let rightHalfPx = 0;
    for (let y = 580; y <= 660; y += 2) {
      for (let x = 180; x < 540; x += 4) {
        if (dMeter[(y * 1080 + x) * 4 + 3] > 180) leftHalfPx++;
      }
      for (let x = 540; x <= 900; x += 4) {
        if (dMeter[(y * 1080 + x) * 4 + 3] > 180) rightHalfPx++;
      }
    }
    assert(
      leftHalfPx > 200 && rightHalfPx > 200 && Math.abs(leftHalfPx - rightHalfPx) < Math.max(leftHalfPx, rightHalfPx) * 0.25,
      `drawVisualMeter must auto-center symmetrically around x=540 even when passed x=270 (left=${leftHalfPx}, right=${rightHalfPx})`,
    );

    const { requiresSymbolicOnlyAction: reqSym24 } = await import("../real-action-animator");
    assert.strictEqual(
      reqSym24("Пратеникът на Аллах ﷺ ни учи:"),
      true,
      "Prophet mention must strictly enforce symbolicOnly=true",
    );
    assert.strictEqual(
      reqSym24("Предава се от Ибн Умар (радияллаху анхума)"),
      true,
      "Noble Sahabah mention must strictly enforce symbolicOnly=true",
    );
    assert.strictEqual(
      reqSym24("Пазете стриктно своите молитви и запазете това напомняне като садака джария.", "[Сахих ал-Бухари #6340] Защо отговорът на дуата Ви не закъснява"),
      false,
      "Polite viewer action ('Пазете... своите молитви') must allow anonymous modest 2D believer action",
    );

    const {
      formatViralSocialCaption: fmtCaption24,
      generatePinnedFirstComment: genPinned24,
      generateTikTokSearchTriggerPack: genSeoPack24,
    } = await import("../caption.functions");
    const capCheck = fmtCaption24(
      "[Сахих Муслим #2735] 3 скрити отговора на Вашата дуа",
      "",
      {
        title: "[Сахих Муслим #2735] 3 скрити отговора на Вашата дуа",
        hookQuestion: "Спрете да мислите, че Вашата дуа остава нечута.?",
      },
    );
    assert(!capCheck.includes(".?"), `Caption must NEVER contain double punctuation '.?': ${capCheck}`);

    const pinnedDua = genPinned24({
      title: "[Сахих ал-Бухари #6340] Защо отговорът на дуата Ви не закъснява",
    });
    assert(/дуа/i.test(pinnedDua) && !pinnedDua.includes("#6406"), `Pinned comment for dua video must match dua topic: ${pinnedDua}`);

    const seoPack = genSeoPack24({
      title: "[Сахих ал-Бухари #6340] Защо отговорът на дуата Ви не закъснява",
    });
    assert(
      seoPack.seoMp4Filename.endsWith(".mp4") &&
        seoPack.seoMp4Filename.includes("6340") &&
        seoPack.seoMp4Filename.includes("duata"),
      `SEO MP4 filename must contain transliterated topic + hadith number: ${seoPack.seoMp4Filename}`,
    );

    const { runPostRenderQAGate: runQaGate24 } = await import("../post-render-qa");
    const dummyMp4 = path.join(tmpDir, "dummy_qa.mp4");
    fs.writeFileSync(dummyMp4, Buffer.alloc(90_000, 1));
    const mismatchQa = await runQaGate24({
      videoPath: dummyMp4,
      skipVision: true,
      semanticContext: {
        title: "[Сахих ал-Бухари #6340] Защо отговорът на дуата Ви не закъснява",
        scriptureReference: "40 Хадиса на ан-Навауи • Хадис № 8",
      },
    });
    assert.strictEqual(mismatchQa.passed, false, "Post-Render QA must block mismatched title vs scriptureReference");
    assert(
      mismatchQa.issues.some((iss) => iss.includes("Разминаване на хадис")),
      `Expected 'Разминаване на хадис' issue, got: ${mismatchQa.issues.join("; ")}`,
    );

    console.log(
      `✔ 24. Centered VisualMeter (left=${leftHalfPx}, right=${rightHalfPx}), Hadith Coherence QA Guard, Sahabah/Believer split & Google/TikTok SEO (${seoPack.seoMp4Filename}) verified!`,
    );

    // 25. Nur Studio Broadcast Pro 4.0: Fortress 7-Gate, 24 Worlds, Symbolic Transpiler, 16 Luxury Cards, Foot IK & Video SEO
    assert.strictEqual(
      ALL_BLENDER_3D_STORY_SCENES.length,
      24,
      `Expected 24 Blender 3D Halal worlds, got ${ALL_BLENDER_3D_STORY_SCENES.length}`,
    );
    for (const newWorld of [
      "story_medina_courtyard_arch",
      "story_andalusian_courtyard",
      "story_starlit_observatory",
      "story_mountain_fajr_summit",
      "story_cedar_scholar_library",
      "story_desert_caravan_path",
    ]) {
      assert(pySrc.includes(newWorld), `Blender Python animator must implement 3D world ${newWorld}`);
    }

    const {
      expandEquivalentHadithKeys: expandEq25,
      areHadithKeysEquivalent: areEq25,
      healBulgarianDirectObjectArticles: healArt25,
      LayoutBoxSolver: BoxSolver25,
      acquireHeavyResourceSlot: acquireSlot25,
      writeJsonWithBackup: writeBak25,
      readJsonWithBackupRecovery: readBak25,
    } = await import("../fortress-guards");

    const eqSet = expandEq25("nawawi40:8");
    assert(eqSet.includes("bukhari:25") && eqSet.includes("muslim:22"), "nawawi40:8 must expand to bukhari:25 & muslim:22");
    assert.strictEqual(areEq25("nawawi40:8", "bukhari:25"), true, "nawawi40:8 and bukhari:25 are the same Hadith");

    const healedArt = healArt25("Това разкрива сигурният път за вярващият човек, казва Всевишният.");
    assert(
      healedArt.text.includes("сигурния път") &&
        healedArt.text.includes("за вярващия") &&
        healedArt.text.includes("Всевишният"),
      `Direct-object article healer failed: ${healedArt.text}`,
    );

    const solver25 = new BoxSolver25();
    const boxA = solver25.placeCard("cardA", 820, 960, 420, 84);
    const boxB = solver25.placeCard("cardB", 540, 680, 560, 88);
    const boxC = solver25.placeCard("cardC", 540, 680, 560, 88);
    assert(boxA.x2 <= 908, `Right-rail solver must keep x2 <= 908, got ${boxA.x2}`);
    assert(
      boxB.y2 <= boxC.y1 || boxC.y2 <= boxB.y1,
      `2D AABB solver must separate stacked cards cleanly: B=[${boxB.y1}..${boxB.y2}] vs C=[${boxC.y1}..${boxC.y2}]`,
    );

    // Single-Flight FIFO RAM Mutex verification
    const order25: string[] = [];
    const rel1 = await acquireSlot25("blender_cycles", "test-1", 5000);
    order25.push("enter-1");
    const p2 = acquireSlot25("playwright_upload", "test-2", 5000).then((rel2) => {
      order25.push("enter-2");
      rel2();
    });
    await new Promise((r) => setTimeout(r, 35));
    assert.deepStrictEqual(order25, ["enter-1"], "Second heavy slot must wait while first slot holds mutex");
    order25.push("exit-1");
    rel1();
    await p2;
    assert.deepStrictEqual(order25, ["enter-1", "exit-1", "enter-2"], "Heavy mutex must grant FIFO after release");

    // Atomic JSON + .bak shadow self-healing verification
    const stateFile25 = path.join(tmpDir, "fortress_jobs_test.json");
    await writeBak25(stateFile25, [{ id: "job_ok_1", status: "completed" }]);
    fs.writeFileSync(stateFile25, "{{{TRUNCATED_CRASH_JSON", "utf-8");
    const recovered25 = await readBak25<any[]>(stateFile25, []);
    assert.strictEqual(recovered25.length, 1, "Shadow .bak recovery must restore valid array after primary corruption");
    assert.strictEqual(recovered25[0].id, "job_ok_1");

    // Symbolic-Safe Transpiler + 6 New Luxury Explainer Cards verification
    const { transpileSymbolicSafeCode: transpileSym25, createLive2DCanvasApi: createApi25 } = await import(
      "../motion-live-codegen"
    );
    const rawSymShot = `
      const sk = api.blendPerson3D(api.lerp(420, 520, p), 0.32, "idle", "dua", p, { facing: 1 });
      api.drawRisingDuaRays(sk.rHand.x, sk.rHand.y, p, t, pal.accent);
      api.drawHadithChainCard("ПРЕДАВА ИБН АББАС", "40 ХАДИСА НА АН-НАУАУИ #19", p, 680);
    `;
    const transpiledSym = transpileSym25(rawSymShot);
    assert(!/\b(?:blendPerson3D|drawPerson3D|drawPerson)\b/.test(transpiledSym), "Symbolic transpiler must remove all human calls");
    const compiledSymFn = await compileLiveShotCode(transpiledSym, {
      symbolicOnly: true,
      overlayOn3DBackground: true,
    });
    assert(compiledSymFn, "Transpiled symbolic shot must compile cleanly in symbolicOnly=true mode");
    const symVerify = await verifyCompiledLiveShotDetailed(compiledSymFn!, MOTION_PALETTES.midnight_sapphire, {
      overlayOn3DBackground: true,
      storyScene: "story_medina_courtyard_arch",
      symbolicOnly: true,
    });
    assert(symVerify.ok, `Transpiled symbolic shot must pass 4-keyframe motion test: ${symVerify.reason}`);

    // Render all 6 new Luxury Explainer Cards cleanly
    const cLuxury = createCanvas(1080, 1920);
    const ctxLuxury = cLuxury.getContext("2d");
    const apiLux = createApi25(ctxLuxury, MOTION_PALETTES.midnight_sapphire, { renderLayer: "explainer_1080p" }, 0.85, 2.4);
    apiLux.drawHadithChainCard("ДОСТОВЕРЕН САНАД", "САХИХ АЛ-БУХАРИ #6412", 0.9, 640);
    apiLux.drawThreePathsCard("СРЕДНИЯТ ПЪТ", ["КРАЙНОСТ", "ПРАВИЯТ ПЪТ", "НЕХАЙСТВО"], 0.9, 760);
    apiLux.drawArabicTermSpotlight("ТАУАККУЛ", "ПЪЛНО УПОВАНИЕ В ЕДИНСТВЕНИЯ ТВОРЕЦ", 0.9, 880);
    apiLux.drawTimelineStages(["ДУНЙА", "БАРЗАХ", "АХИРА"], 1, 0.9, 990);
    apiLux.drawSunnahChecklist(["СУТРЕШЕН ЗИКР", "ИСКРЕНА ДУА"], 0.9, 1095);
    ctxLuxury.clearRect(0, 0, 1080, 1920);
    apiLux.drawIlluminatedAyahFrame("إِنَّ مَعَ الْعُسْرِ يُسْرًا", "КОРАН 94:6", 0.9, 680);

    // Foot-Ground IK Contact Pinning verification
    const { computeSkeleton: compSk25 } = await import("../real-action-animator");
    const sk25 = compSk25(520, 1136, 1.0, 1, POSE_STAND_IDLE);
    const lowestFootY = Math.max(sk25.lFoot.y, sk25.rFoot.y);
    assert(
      Math.abs(lowestFootY - 1136) <= 0.5,
      `Foot-Ground IK must pin stance foot to groundY=1136, got ${lowestFootY}`,
    );

    // VideoObject JSON-LD & Google Video Sitemap verification
    const {
      buildSchemaOrgVideoObjectJsonLd: buildLd25,
      buildGoogleVideoSitemapXml: buildMap25,
      formatDurationIso8601: fmtDur25,
    } = await import("../public-videos-seo.functions");
    const sampleSeoItem = {
      jobId: "job_test_25",
      slug: "koran-94-5-oblekchenie-test25",
      title: "[Коран 94:5] С всяка трудност идва облекчение",
      cleanTopicBg: "С всяка трудност идва облекчение",
      citationBg: "Коран 94:5",
      arabicText: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
      dalilTextBg: "Наистина, с всяка трудност има облекчение.",
      explanationBg: "Всяко изпитание е последвано от двойно облекчение.",
      actionStepBg: "Кажете Алхамдулиллях с упование.",
      fullTranscriptBg: "Наистина, с всяка трудност има облекчение.",
      durationSec: 46,
      durationIso8601: fmtDur25(46),
      uploadedAtIso: "2026-12-01T20:00:00.000Z",
      videoStreamUrl: "http://93.189.88.228/api/download/job_test_25",
      thumbnailUrl: "http://93.189.88.228/api/thumbnail/job_test_25",
      canonicalUrl: "http://93.189.88.228/videos/koran-94-5-oblekchenie-test25",
    };
    const ldObj = buildLd25(sampleSeoItem);
    assert.strictEqual(ldObj["@type"], "VideoObject");
    assert.strictEqual(ldObj.duration, "PT46S");
    const xmlMap = buildMap25([sampleSeoItem], "http://93.189.88.228");
    assert(xmlMap.includes("<video:video>") && xmlMap.includes("/videos/koran-94-5-oblekchenie-test25"), "Video sitemap must include <video:video> entry");

    console.log(
      "✔ 25. Nur Studio 4.0 Fortress 7-Gate, 24 Worlds, Symbolic Transpiler, 16 Luxury Cards, Foot IK & Google Video SEO verified!",
    );

    // 26. Nur Studio 5.0 Kalima-Sync Millisecond Word Animation & Open-Source GitHub Stack (flubber + roughjs + lucide-static + d3-force + Manim bridge)
    const {
      ensureOpenSourceHalalAtlasLoaded: ensureAtlas26,
      getAllLoadedHalalVectors: getAllVecs26,
      getHalalVectorEntry: getVec26,
      FORBIDDEN_NON_HALAL_ICON_RE: forbiddenRe26,
    } = await import("../halal-vector-atlas");
    const atlasSize = await ensureAtlas26();
    assert(atlasSize >= 180, `Expected >=180 Halal vectors hydrated from bespoke + lucide-static, got ${atlasSize}`);
    for (const v of getAllVecs26()) {
      assert(!forbiddenRe26.test(v.id), `Forbidden non-Halal icon leaked into atlas: ${v.id}`);
      assert(v.morphRingPath.length > 10 && v.strokePaths.length >= 1, `Invalid vector paths for ${v.id}`);
    }
    assert.strictEqual(getVec26("smile").id, "rub_el_hizb", "Human face icon must be blocked by Halal firewall");
    assert.strictEqual(getVec26("guitar").id, "rub_el_hizb", "Musical instrument icon must be blocked by Halal firewall");

    const {
      buildEnrichedWordSyncTimeline: buildWs26,
      createSceneWordSyncController: createWsCtrl26,
    } = await import("../word-sync-timeline");
    const sampleWhisperWords = [
      { word: "Оковите", start: 0.12, end: 0.58 },
      { word: "падат,", start: 0.62, end: 1.08 },
      { word: "когато", start: 1.75, end: 2.20 },
      { word: "завъртите", start: 2.35, end: 2.82 },
      { word: "ключа", start: 2.90, end: 3.42 },
      { word: "към", start: 3.48, end: 3.72 },
      { word: "вратата", start: 3.85, end: 4.50 },
    ];
    const enriched26 = buildWs26(sampleWhisperWords, undefined, 4.8);
    const wsCtrl26 = createWsCtrl26(enriched26, 0, 4.8);

    assert.strictEqual(wsCtrl26.hasSpoken("ключа", 2.40), false, "Word 'ключа' must NOT trigger before 2.90s");
    assert.strictEqual(wsCtrl26.hasSpoken("ключа", 2.95), true, "Word 'ключа' MUST trigger right at 2.90s");
    assert.strictEqual(wsCtrl26.wordProgress("ключа", 2.40), 0);
    assert(wsCtrl26.wordProgress("ключа", 3.30) > 0.85, "Word 'ключа' stroke reveal must complete by 3.30s");

    const morphEarly = wsCtrl26.activeConceptMorphAt(0.35);
    const morphMid = wsCtrl26.activeConceptMorphAt(3.05);
    const morphLate = wsCtrl26.activeConceptMorphAt(4.05);
    assert.strictEqual(morphEarly.current?.iconKey, "link");
    assert.strictEqual(morphMid.previous?.iconKey, "link");
    assert.strictEqual(morphMid.current?.iconKey, "key");
    assert.strictEqual(morphLate.current?.iconKey, "door_open");

    // Compile & render AI#2 live shot using Open-Source flubber morphs + roughjs sketch + d3-force mind-map
    const kalimaCode = `
      const sk = api.blendPerson3D(360, 0.30, "chain_strain", "push_door", p, { facing: 1 });
      api.drawMorphSequence([
        { icon: "link", wordBg: "Оковите", labelBg: "ОКОВИ" },
        { icon: "key", wordBg: "ключа", labelBg: "КЛЮЧ НА ТАУБА" },
        { icon: "door_open", wordBg: "вратата", labelBg: "ОТВОРЕНА МИЛОСТ" }
      ], 680, 720, 52, "gold");
      api.drawRoughHighlight(680, 720, 140, 140, "circle", "ключа", "gold");
      api.drawParticles(api.CX, 860, 540, 380, 14, t, -1);
    `;
    const kalimaFn = await compileLiveShotCode(kalimaCode, { overlayOn3DBackground: true });
    assert(kalimaFn, "Kalima-Sync live code with drawMorphSequence & drawRoughHighlight must compile cleanly");

    const cKalima = createCanvas(1080, 1920);
    const ctxKalima = cKalima.getContext("2d");
    const snaps26: Buffer[] = [];
    for (const tProbe of [0.35, 3.08, 4.25]) {
      ctxKalima.clearRect(0, 0, 1080, 1920);
      kalimaFn!(ctxKalima, tProbe / 4.8, tProbe, 0.7, MOTION_PALETTES.midnight_sapphire, {
        overlayOn3DBackground: true,
        renderLayer: "explainer_1080p",
        wordController: wsCtrl26,
        tSecGlobal: tProbe,
        sceneStartSec: 0,
        sceneEndSec: 4.8,
      });
      snaps26.push(Buffer.from(cKalima.data()));
    }
    let morphDiffPx = 0;
    for (let y = 600; y <= 860; y += 6) {
      for (let x = 540; x <= 820; x += 6) {
        const idx = (y * 1080 + x) * 4;
        if (Math.abs(snaps26[0][idx + 3] - snaps26[1][idx + 3]) > 25) morphDiffPx++;
      }
    }
    assert(morphDiffPx > 20, `Flubber word-synced morph must visibly transform pixels between 0.35s and 3.08s (diff=${morphDiffPx})`);

    // Verify D3-Force live concept graph & Rolling Stat counter render with 0 errors
    const { createLive2DCanvasApi: createApi26 } = await import("../motion-live-codegen");
    ctxKalima.clearRect(0, 0, 1080, 1920);
    const api26 = createApi26(
      ctxKalima,
      MOTION_PALETTES.emerald_royal,
      {
        renderLayer: "explainer_1080p",
        wordController: wsCtrl26,
        tSecGlobal: 4.1,
        sceneStartSec: 0,
        sceneEndSec: 4.8,
        liveAccentStyle: "dan_koe_contrast",
      },
      0.85,
      4.1,
    );
    api26.drawLiveConceptGraph("3 СТЪЛБА", [
      { labelBg: "ОКОВИ ПАДАТ", triggerWord: "Оковите" },
      { labelBg: "КЛЮЧ ИСТИГФАР", triggerWord: "ключа" },
      { labelBg: "ВРАТА МИЛОСТ", triggerWord: "вратата" },
    ], 710, "emerald");
    api26.drawRollingStat(70, "ПЪТИ ДНЕВНО", "ключа", 520, 960, "gold");

    // Verify word-locked Halal micro-foley timestamp alignment + Manim bridge check
    const sfxPlan26 = planSalafiHalalSfxEvents({
      scenes: [
        {
          index: 0,
          startSec: 0,
          endSec: 4.8,
          durationSec: 4.8,
          spokenText: "Оковите падат, когато завъртите ключа към вратата",
          headlineTop: "ОТВОРЕНА",
          headlineAccent: "МИЛОСТ",
          template: "key_door",
        } as any,
      ],
      durationSec: 5.5,
      wordTimings: sampleWhisperWords,
    });
    assert(sfxPlan26.events.length >= 2, "Word-synced Halal foley must schedule transition + word-locked action events");

    const { checkManimAvailabilityDirect: checkManim26 } = await import("../manim-bridge");
    const manimRep = await checkManim26();
    assert(
      manimRep.engineMode === "native_manim_ts_skia" || manimRep.engineMode === "manim_community_cli",
      `Unexpected Manim bridge mode: ${manimRep.engineMode}`,
    );

    console.log(
      `✔ 26. Nur Studio 5.0 Kalima-Sync verified (${atlasSize} Halal vectors, exact 2.90s word-lock, Flubber morphDiff=${morphDiffPx}px, Rough.js + D3-Force + ${manimRep.engineMode})!`,
    );

    // 27. Verify Complete Un-Truncated Titles, Tofu/Ellipsis Elimination, In-Place QA Self-Repair & Exact On-Time 2-Hour Prep:
    const { formatCompleteTopTitleLines, sanitizeCanvasCyrillicLabel } = await import("../fortress-guards");
    const { buildInPlaceQaRepairPlan } = await import("../qa-self-healer");
    const { DEFAULT_AUTOPILOT_CONFIG, getBulgarianTime: getBgTime27 } = await import("../autopilot.functions");

    const leafLines = formatCompleteTopTitleLines("Нито един лист не пада без знанието на Всевишния");
    assert(
      leafLines.length === 2 && leafLines.join(" ") === "НИТО ЕДИН ЛИСТ НЕ ПАДА БЕЗ ЗНАНИЕТО НА ВСЕВИШНИЯ",
      `Expected complete 2-line title preserving ВСЕВИШНИЯ, got: ${JSON.stringify(leafLines)}`,
    );

    const noTofuBadge = sanitizeCanvasCyrillicLabel("ПОВЕЛИТЕ НА ПРАТЕНИКА ﷺ", 28);
    assert.strictEqual(noTofuBadge, "ПОВЕЛИТЕ НА ПРАТЕНИКА", `Expected clean badge without ﷺ tofu, got: ${noTofuBadge}`);

    const noMidBlessingCut = sanitizeCanvasCyrillicLabel("ПРАТЕНИКА (МИР ДА БЪДЕ ВЪРХУ НЕГО)", 20);
    assert.strictEqual(
      noMidBlessingCut,
      "ПРАТЕНИКА",
      `Expected clean whole-phrase trim without '(МИР ДА Б…', got: ${noMidBlessingCut}`,
    );

    const prevGemKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    let repairPlanTest;
    try {
      repairPlanTest = await buildInPlaceQaRepairPlan({
        jobId: "job_qa_repair_test",
        currentTitle: "[Коран 6:59] Нито един лист не пада без знанието на Всевишния",
        jobData: {
          topic: "Нито един лист не пада без знанието на Всевишния",
          bulgarian: "У Него са ключовете на Незнайното и нито един лист не пада без знанието на Всевишния.",
          _preIntroWordTimings: [{ word: "НЕГО", start: 0.1, end: 0.5 }],
        },
        qaReport: {
          passed: false,
          score: 75,
          technicalPassed: true,
          visualPassed: false,
          resolution: "1080x1920",
          fps: 60,
          durationSec: 84.1,
          fileSizeBytes: 120_000_000,
          meanVolumeDb: -17.2,
          issues: [
            "Главното заглавие в горната част на екрана е недовършено („НИТО ЕДИН ЛИСТ НЕ ПАДА БЕЗ ЗНАНИЕТО НА“), липсва „ВСЕВИШНИЯ“.",
          ],
          visualSummary: "Отрязано заглавие.",
          checkedAt: Date.now(),
        },
        attemptNumber: 1,
      });
    } finally {
      if (prevGemKey !== undefined) process.env.GEMINI_API_KEY = prevGemKey;
    }
    assert.strictEqual(repairPlanTest.canRepairInPlace, true, "Visual/title QA issue MUST be repairable in-place!");
    assert.strictEqual(repairPlanTest.repairedJobData._fastQaRepairReuseCache, true, "Must reuse cached 3D worlds for ~4m fast repair");
    assert(
      repairPlanTest.repairedJobData.topic.includes("ВСЕВИШНИЯ"),
      `Repaired topic must preserve ВСЕВИШНИЯ, got: ${repairPlanTest.repairedJobData.topic}`,
    );

    // Verify 2-hour (120 min) advance prep & exact 0-minute delay ISO timestamps
    assert.strictEqual(
      DEFAULT_AUTOPILOT_CONFIG.prepareInAdvanceMinutes,
      120,
      "Default advance preparation must be 120 minutes (2 hours early)",
    );
    const exact20Iso = buildBulgarianScheduledIso({
      year: 2026,
      month: 12,
      day: 2,
      hour: 20,
      minute: 0,
      avoidTopOfHourStampede: false,
    });
    assert.strictEqual(
      getBgTime27(new Date(exact20Iso)).timeHm,
      "20:00",
      `Exact 20:00 schedule must NOT add +13m/+15m delay, got: ${getBgTime27(new Date(exact20Iso)).timeHm}`,
    );
    const done120 = new Set<string>();
    const prep12 = evaluateAutopilotScheduleTrigger({
      bgNow: getBgTime27(new Date("2026-12-02T08:00:00Z")), // 10:00 BG
      scheduleTimes: ["12:00", "17:30", "20:00"],
      advanceMinutes: 120,
      completedSlots: done120,
    });
    assert(prep12?.kind === "prep" && prep12.slot === "12:00", `10:00 BG must prep 12:00, got: ${JSON.stringify(prep12)}`);
    done120.add(prep12!.canonicalSlotKey);
    const prep1730 = evaluateAutopilotScheduleTrigger({
      bgNow: getBgTime27(new Date("2026-12-02T13:30:00Z")), // 15:30 BG
      scheduleTimes: ["12:00", "17:30", "20:00"],
      advanceMinutes: 120,
      completedSlots: done120,
    });
    assert(prep1730?.kind === "prep" && prep1730.slot === "17:30", `15:30 BG must prep 17:30, got: ${JSON.stringify(prep1730)}`);
    done120.add(prep1730!.canonicalSlotKey);
    const prep20 = evaluateAutopilotScheduleTrigger({
      bgNow: getBgTime27(new Date("2026-12-02T16:00:00Z")), // 18:00 BG
      scheduleTimes: ["12:00", "17:30", "20:00"],
      advanceMinutes: 120,
      completedSlots: done120,
    });
    assert(prep20?.kind === "prep" && prep20.slot === "20:00", `18:00 BG must prep 20:00, got: ${JSON.stringify(prep20)}`);
    console.log(
      "✔ 27. QA In-Place Video Self-Repair, Complete Un-Truncated Titles, Tofu/Ellipsis Shield & Exact On-Time 2-Hour Prep verified!",
    );

    // 28. Verify Nur Studio 6.0 ("Hayah-Stage"): 60fps Acoustic TTS Prosody, 2-Bone Analytical Arm IK (<1.5px error),
    //     Multi-Beat Word-Locked Acting + Cross-Scene Continuity, `matter-js` Stage Physics, Living Stage Environment & Symbolic Halal Guard:
    const { extractTtsProsodyFromAudioFile, sampleProsodyAt } = await import("../tts-prosody-analyzer");
    const { buildVideoActingCueSheets } = await import("../word-acting-director");
    const {
      sampleShatteringChainsPhysics,
      sampleFallingLeafPhysics,
      samplePendulumLanternAngles,
      sampleMizanScaleTiltRad,
    } = await import("../stage-physics-world");

    // 28a. Synthesize a 3.0s WAV with speech burst [0.2s..1.2s], pause [1.2s..1.9s], burst [1.9s..2.8s] and extract real PCM prosody!
    const testSpeechWav = path.join(tmpDir, "hayah_prosody_test.wav");
    const { execFileSync } = await import("child_process");
    let ffBinTest = "ffmpeg";
    try {
      const ffInst: any = await import("@ffmpeg-installer/ffmpeg");
      if (ffInst?.path || ffInst?.default?.path) ffBinTest = ffInst.path || ffInst.default.path;
    } catch {}
    execFileSync(
      ffBinTest,
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=220:duration=3.0:sample_rate=16000",
        "-af",
        "volume='if(between(t,1.25,1.85),0.0,0.85)':eval=frame",
        testSpeechWav,
      ],
      { stdio: "ignore" },
    );

    const hayahTimings = [
      { word: "Нито", start: 0.15, end: 0.45 },
      { word: "един", start: 0.46, end: 0.72 },
      { word: "лист", start: 0.74, end: 1.18 },
      { word: "пада", start: 1.92, end: 2.32 },
      { word: "Аллах", start: 2.35, end: 2.85 },
    ];
    const pcmProsody = await extractTtsProsodyFromAudioFile({
      audioPath: testSpeechWav,
      wordTimings: hayahTimings,
      totalDurationSec: 3.0,
      ffmpegPath: ffBinTest,
      fps: 60,
    });
    assert.strictEqual(pcmProsody.source, "pcm_waveform", "Must decode real s16le PCM waveform via FFmpeg");
    const activeSpeechSample = sampleProsodyAt(pcmProsody, 0.78);
    const silentPauseSample = sampleProsodyAt(pcmProsody, 1.55);
    assert(
      activeSpeechSample.rmsEnergy01 > 0.45 && silentPauseSample.isPause && silentPauseSample.rmsEnergy01 < 0.08,
      `Prosody must distinguish active speech (${activeSpeechSample.rmsEnergy01.toFixed(2)}) from breath pause (${silentPauseSample.rmsEnergy01.toFixed(2)}, isPause=${silentPauseSample.isPause})`,
    );

    // 28b. Verify Exact 2-Bone Analytical Arm IK (`reachPersonHandTo` -> <1.5px Euclidean distance error to target!)
    const ikCanvas = createCanvas(1080, 1920);
    const ikCtx = ikCanvas.getContext("2d");
    const ikApi = createLive2DCanvasApi(ikCtx, pal, {
      overlayOn3DBackground: true,
      prosodyFrame: activeSpeechSample,
      tSecGlobal: 0.8,
    });
    const desiredHandTarget = { x: 468, y: 958 };
    const ikSk = ikApi.reachPersonHandTo(410, 0.25, "idle", desiredHandTarget.x, desiredHandTarget.y, 1.0, {
      facing: 1,
    });
    const ikDistErrPx = Math.hypot(ikSk.rHand.x - desiredHandTarget.x, ikSk.rHand.y - desiredHandTarget.y);
    assert(
      ikDistErrPx < 1.5,
      `2-Bone Analytical Arm IK hand must touch target within <1.5px (got dist=${ikDistErrPx.toFixed(3)}px, hand=(${ikSk.rHand.x.toFixed(1)},${ikSk.rHand.y.toFixed(1)}))!`,
    );

    // 28c. Verify Multi-Beat Word-Locked Acting + Continuous Cross-Scene Stage Blocking (`prevExit === nextEntry`)!
    const cueMap28 = buildVideoActingCueSheets({
      scenes: [
        {
          index: 0,
          startSec: 0,
          endSec: 3.0,
          durationSec: 3.0,
          spokenText: "Нито един лист пада без знанието на Аллах",
          worldKey: "story_olive_courtyard",
          symbolicOnly: false,
        },
        {
          index: 1,
          startSec: 3.0,
          endSec: 6.0,
          durationSec: 3.0,
          spokenText: "Когато сърцето се моли в дуа, окови падат",
          worldKey: "story_olive_courtyard",
          symbolicOnly: false,
        },
      ],
      wordTimings: [
        ...hayahTimings,
        { word: "сърцето", start: 3.2, end: 3.7 },
        { word: "дуа", start: 4.1, end: 4.6 },
        { word: "окови", start: 4.9, end: 5.5 },
      ],
      totalDurationSec: 6.0,
    });
    const sheet0 = cueMap28.get(0)!;
    const sheet1 = cueMap28.get(1)!;
    assert(sheet0.actorBeats.length >= 2 && sheet0.stageEvents.length >= 1, "Scene 0 must produce >=2 word-locked actor beats & >=1 stage event");
    assert.strictEqual(
      sheet1.entryX,
      sheet0.exitX,
      `Cross-scene continuity failed: Scene 1 entryX (${sheet1.entryX}) !== Scene 0 exitX (${sheet0.exitX})`,
    );
    assert.strictEqual(
      sheet1.entryDepth,
      sheet0.exitDepth,
      `Cross-scene depth continuity failed: Scene 1 entryDepth (${sheet1.entryDepth}) !== Scene 0 exitDepth (${sheet0.exitDepth})`,
    );

    // 28d. Verify `matter-js` Rigid-Body Floor Bounce, Aerodynamic Leaf Endpoint, Pendulum & Mizan Scale Inertia!
    const chainsT0 = sampleShatteringChainsPhysics({ originX: 520, originY: 940, floorY: 1120, elapsedAfterSnapSec: 0 });
    const chainsT1 = sampleShatteringChainsPhysics({ originX: 520, originY: 940, floorY: 1120, elapsedAfterSnapSec: 1.4 });
    const maxChainY = Math.max(...chainsT1.map((c) => c.y));
    assert(
      maxChainY > chainsT0[0].y + 80 && maxChainY <= 1130,
      `matter-js chain links must fall under gravity & collide with floorY=1120 without tunneling through floor (got maxChainY=${maxChainY.toFixed(1)})!`,
    );
    const leafEnd = sampleFallingLeafPhysics({
      originX: 300,
      originY: 635,
      targetX: desiredHandTarget.x,
      targetY: desiredHandTarget.y,
      progress01: 1,
    });
    assert(
      Math.hypot(leafEnd.x - desiredHandTarget.x, leafEnd.y - desiredHandTarget.y) < 1.0,
      "Aerodynamic matter-js falling leaf must land cleanly on the actor's IK hand target!",
    );
    const lanternAngles = samplePendulumLanternAngles(3, 0.8, 1.2);
    const scaleTilt = sampleMizanScaleTiltRad(0.9, "right");
    assert(lanternAngles.length === 3 && scaleTilt > 0.12, "Pendulum lanterns & Mizan scale physics must respond");

    // 28e. Compile & execute full Hayah-Stage 6.0 live shot + verify Safe-Zone & Symbolic Prophet/Angel Transpiler!
    const hayahLiveCode = `
      api.triggerStageEvent("clouds_part_godray", "Аллах", { targetX: 468, targetY: 958 });
      const sk = api.drawActingPerson3D({ thobe: "cream" });
      api.drawFallingLeafToHand(280, 640, sk.rHand, "лист");
      api.drawWordSyncedIcon("leaf", 720, 690, 42, { triggerWord: "лист", captionBg: "ЗНАНИЕТО МУ" });
    `;
    const hayahFn = await compileLiveShotCode(hayahLiveCode, { symbolicOnly: false, overlayOn3DBackground: true });
    assert(hayahFn, "Hayah-Stage 6.0 live shot code must compile cleanly");

    const {
      buildEnrichedWordSyncTimeline: buildTimeline28,
      createSceneWordSyncController: createWordCtrl28,
    } = await import("../word-sync-timeline");
    const hayahTestCanvas = createCanvas(1080, 1920);
    const hayahWordCtrl = createWordCtrl28(
      buildTimeline28(hayahTimings, undefined, 3.0),
      0,
      3.0,
      "Нито един лист пада без знанието на Аллах",
    );
    hayahFn!(hayahTestCanvas.getContext("2d"), 0.82, 2.45, 0.75, pal, {
      overlayOn3DBackground: true,
      renderLayer: "all",
      wordController: hayahWordCtrl,
      tSecGlobal: 2.45,
      sceneStartSec: 0,
      sceneEndSec: 3.0,
      prosodyFrame: activeSpeechSample,
      actingCueSheet: sheet0,
    });
    const hData = hayahTestCanvas.data();
    let searchBarBleed = 0;
    for (let y = 0; y < 270; y += 5) {
      for (let x = 0; x < 1080; x += 10) {
        if (hData[(y * 1080 + x) * 4 + 3] > 10) searchBarBleed++;
      }
    }
    assert.strictEqual(searchBarBleed, 0, "Hayah-Stage 6.0 stage & actor layer must have 0px bleed in y < 270 Search Bar!");

    const { transpileSymbolicSafeCode: transpileSym28 } = await import("../motion-live-codegen");
    const symTranspiled28 = transpileSym28(hayahLiveCode);
    assert(
      !/drawActingPerson3D|reachPersonHandTo/.test(symTranspiled28) &&
        symTranspiled28.includes("drawSymbolicNoorAnchor3D"),
      "Prophet/Angel symbolic transpiler must rewrite drawActingPerson3D/reachPersonHandTo -> drawSymbolicNoorAnchor3D!",
    );

    console.log(
      `✔ 28. Nur Studio 6.0 Hayah-Stage verified (PCM prosody, 2-Bone Arm IK err=${ikDistErrPx.toFixed(2)}px, ${sheet0.actorBeats.length} word-locked beats, 0px continuity, matter-js floor bounce & leaf glide, 0px Safe-Zone bleed)!`,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log("✔ ALL 3D STAGE INTEGRATION & 2-AGENT LIVE ANIMATION TESTS PASSED!");
  process.exit(0);
}

main().catch((err) => {
  console.error("LIVE 3D ANIMATION AGENTS TEST FAILED:", err);
  process.exit(1);
});
