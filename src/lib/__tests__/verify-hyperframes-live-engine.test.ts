import assert from "node:assert/strict";
import {
  detectCharacterEngineFromText,
  extractHtmlFromLlmOutput,
  hasExplicitCharacterRequest,
  isBeatSacredLocked,
  splitScriptIntoHyperFramesBeats,
  validateHyperFramesHtml,
} from "../hyperframes-live-engine";
import { createCamera, projectActor } from "../diorama-25d-engine";

function run() {
  console.log("=== Verifying HyperFrames Live Engine Validators (Variant A, Variant B & Sacred Lock) ===");

  // 1. Beat splitting + automatic sacred lock on Quran/Prophet beats
  const beats = splitScriptIntoHyperFramesBeats(
    "Търпението е светлина. „След трудността идва лекота.“ — Сура Аш-Шарх 94:5. Уповавай се на Аллах.",
    9,
  );
  assert.equal(beats.length, 3, "Expected 3 timed beats");
  assert.equal(beats[0].allowCharacter, true);
  assert.equal(beats[1].allowCharacter, false, "Quran Surah beat must auto-lock allowCharacter=false");
  assert.equal(isBeatSacredLocked("Пророкът ﷺ каза"), true);
  assert.equal(isBeatSacredLocked("Вдигни ръце в тиха дуа"), false);

  // 2. HTML fence extraction
  const extracted = extractHtmlFromLlmOutput(
    "Here is your video:\n```html\n<!DOCTYPE html><html><body>ok</body></html>\n```",
  );
  assert.ok(extracted.startsWith("<!DOCTYPE html>"));

  // 3. Variant B (sabr_ik_canvas — default) validation
  const variantBHtml = `<!DOCTYPE html>
<html lang="bg">
<head>
  <style>@font-face { font-family: 'ReelDisplay'; src: url('./Montserrat-ExtraBold.ttf'); } .card { backface-visibility: hidden; }</style>
  <script src="./gsap.min.js"></script>
  <script src="./sabr-rig-browser.js"></script>
</head>
<body>
  <div id="stage" data-composition-id="main" data-start="0" data-width="1080" data-height="1920" data-duration="9">
    <section class="clip" id="scene-0" data-start="0" data-duration="9">
      <svg viewBox="0 0 1080 1920"><polygon points="540,200 720,400 540,600 360,400" fill="#F4C96B" /></svg>
      <h1>Търпението е светлина</h1>
    </section>
    <canvas id="sabr-actor-canvas" width="1080" height="1920"></canvas>
  </div>
  <script>
    const ctx = document.getElementById('sabr-actor-canvas').getContext('2d');
    const tl = gsap.timeline({ paused: true, onUpdate: () => { window.SabrRig.drawSabr2DStickman(ctx, { x: 470, floorY: 1380, scale: 1.18, facing: 1, tSec: tl.time(), beatProgress01: tl.progress(), style: 'cel_outlined', action: 'dua_raised' }); } });
    tl.fromTo('#scene-0 svg', { scale: 0.9, opacity: 0 }, { scale: 1.05, opacity: 1, duration: 9 }, 0);
    window.__timelines = { main: tl };
  </script>
</body>
</html>`;
  const resB = validateHyperFramesHtml({
    html: variantBHtml,
    mode: "dawah",
    characterEngine: "sabr_ik_canvas",
    scriptText: "Търпението е светлина",
  });
  assert.equal(resB.salafiViolations.length, 0, "Expected 0 Salafi violations on Variant B HTML");
  assert.equal(resB.structuralErrors.length, 0, `Expected 0 structural errors on Variant B, got: ${resB.structuralErrors.join(", ")}`);

  // 4. Variant A (svg_rig) validation
  const variantAHtml = `<!DOCTYPE html>
<html lang="bg">
<head>
  <style>@font-face { font-family: 'ReelDisplay'; src: url('./Montserrat-ExtraBold.ttf'); }</style>
  <script src="./gsap.min.js"></script>
</head>
<body>
  <div id="stage" data-composition-id="main" data-start="0" data-width="1080" data-height="1920" data-duration="9">
    <section class="clip" id="scene-0" data-start="0" data-duration="9">
      <svg viewBox="0 0 1080 1920"><g data-sabr-svg-rig="true"><circle cx="470" cy="1080" r="32" fill="#F5E6D3" /></g></svg>
      <h1>Търпението е светлина</h1>
    </section>
  </div>
  <script>
    const tl = gsap.timeline({ paused: true });
    tl.fromTo('#scene-0 svg', { scale: 0.95, opacity: 0 }, { scale: 1.02, opacity: 1, duration: 9 }, 0);
    window.__timelines = { main: tl };
  </script>
</body>
</html>`;
  const resA = validateHyperFramesHtml({
    html: variantAHtml,
    mode: "dawah",
    characterEngine: "svg_rig",
    scriptText: "Търпението е светлина",
  });
  assert.equal(resA.salafiViolations.length, 0, "Expected 0 Salafi violations on Variant A HTML");
  assert.equal(resA.structuralErrors.length, 0, `Expected 0 structural errors on Variant A, got: ${resA.structuralErrors.join(", ")}`);

  // 5. Haram motifs (eyes/birds/tasbih) are caught immediately by deterministic firewall
  const haramHtml = variantAHtml.replace(
    "<g data-sabr-svg-rig",
    '<g id="flying_bird"><circle class="eye" /><circle class="tasbih" /></g><g data-sabr-svg-rig',
  );
  const haramRes = validateHyperFramesHtml({
    html: haramHtml,
    mode: "dawah",
    characterEngine: "svg_rig",
    scriptText: "Търпението е светлина",
  });
  assert.ok(haramRes.salafiViolations.length >= 3, "Expected >=3 Salafi violations (eye, bird, tasbih)");

  // 6. Commercial mode blocks religious mixing
  const mixedCommercialHtml = variantAHtml.replace("Търпението е светлина", "Джамия и аят за промоция");
  const commRes = validateHyperFramesHtml({
    html: mixedCommercialHtml,
    mode: "commercial_ad",
    characterEngine: "svg_rig",
    scriptText: "Поръчай парфюм",
  });
  assert.ok(
    commRes.salafiViolations.some((v) => v.haramCategory === "religion_mixed_with_commerce"),
    "Expected commercial mode to block religious mixing",
  );

  // 7. TikTok Safe Zone checks catch captions behind top Search bar & watermarks in bottom overlay
  const unsafeTikTokHtml = variantBHtml
    .replace(".card { backface-visibility: hidden; }", ".caption { position: absolute; top: 140px; } .watermark { position: absolute; top: 1690px; }")
    .replace("floorY: 1380", "floorY: 1460");
  const safeRes = validateHyperFramesHtml({
    html: unsafeTikTokHtml,
    mode: "dawah",
    characterEngine: "sabr_ik_canvas",
    scriptText: "Търпението е светлина",
  });
  assert.ok(
    safeRes.structuralErrors.some((e) => /Top Safe Zone/i.test(e)),
    "Expected Top Safe Zone violation for caption at top:140px",
  );
  assert.ok(
    safeRes.structuralErrors.some((e) => /watermark.*1690/i.test(e)),
    "Expected Bottom Safe Zone violation for watermark at top:1690px",
  );
  assert.ok(
    safeRes.structuralErrors.some((e) => /floorY:1460/i.test(e)),
    "Expected Bottom Safe Zone violation for floorY:1460",
  );

  // 8. Legitimate Bulgarian Da'wah captions (e.g. Sahih hadith on Tawakkul mentioning "птиците")
  // and negative comments (<!-- no birds --> / // no eyes) must NOT false-positive, while drawn SVG/JS
  // animals, faces, and animal emojis remain 100% strictly blocked with detected-token diagnostics.
  const tawakkulScript = "Погледни птиците в небето — излизат сутрин гладни и се връщат сити с упование в Аллах.";
  const tawakkulHtml = variantBHtml
    .replace("<h1>Търпението е светлина</h1>", `<!-- strictly no birds, animals, or eyes --><h1>${tawakkulScript}</h1>`)
    .replace(
      "window.__timelines = { main: tl };",
      `// faceless silhouette, zero birds or animals\nconst CAPTION = "${tawakkulScript}";\nwindow.__timelines = { main: tl };`,
    );
  const tawakkulRes = validateHyperFramesHtml({
    html: tawakkulHtml,
    mode: "dawah",
    characterEngine: "sabr_ik_canvas",
    scriptText: tawakkulScript,
  });
  assert.equal(
    tawakkulRes.salafiViolations.length,
    0,
    `Expected 0 false-positive Salafi violations on legitimate Tawakkul caption/comments, got: ${tawakkulRes.salafiViolations.map((v) => v.fixInstructionEn).join(" | ")}`,
  );

  // Drawn JS animal helper MUST still be blocked with matched token diagnostic
  const jsBirdHtml = variantBHtml.replace("window.__timelines = { main: tl };", "const bird = { x: 100 }; window.__timelines = { main: tl };");
  const jsBirdRes = validateHyperFramesHtml({
    html: jsBirdHtml,
    mode: "dawah",
    characterEngine: "sabr_ik_canvas",
    scriptText: "Търпението е светлина",
  });
  assert.ok(
    jsBirdRes.salafiViolations.some((v) => v.haramCategory === "animate_animal_or_bird"),
    "Expected JS animal code (const bird) to stay strictly blocked",
  );
  assert.ok(
    haramRes.salafiViolations.some((v) => /Detected token:/i.test(v.fixInstructionEn)),
    "Expected Salafi violation fixInstructionEn to include matched token diagnostic",
  );

  // Animal emoji in caption MUST still be blocked
  const emojiBirdHtml = variantBHtml.replace("<h1>Търпението е светлина</h1>", "<h1>Спокойствие 🕊️</h1>");
  const emojiBirdRes = validateHyperFramesHtml({
    html: emojiBirdHtml,
    mode: "dawah",
    characterEngine: "sabr_ik_canvas",
    scriptText: "Спокойствие",
  });
  assert.ok(
    emojiBirdRes.salafiViolations.some((v) => v.haramCategory === "animate_animal_or_bird"),
    "Expected animal/bird emoji to stay strictly blocked",
  );

  // 9. Rendered HTML sanitization eliminates Montserrat tofu box (ﷺ -> (с.а.с.)) and GSAP blank-frame exit fromTo fights
  const rawWithTofuAndExit = extractHtmlFromLlmOutput(
    `<!DOCTYPE html><html><body><h1>Пратеника на Аллах ﷺ каза</h1><script>tl.fromTo(sec, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, 3.2);</script></body></html>`,
  );
  assert.ok(!rawWithTofuAndExit.includes("ﷺ"), "Must replace U+FDFA ﷺ with (с.а.с.) so Montserrat never draws a tofu box");
  assert.ok(rawWithTofuAndExit.includes("(с.а.с.)"), "Expected clean Bulgarian (с.а.с.) salawat rendering");
  assert.ok(
    /immediateRender:\s*false/.test(rawWithTofuAndExit),
    "Must inject immediateRender: false on GSAP autoAlpha:1->0 exit fromTo tweens to prevent blank seek frames",
  );

  // 10. Nur Pazar 2.5D Live commercial_ad HTML passes validation cleanly (0% religion) & 3D boutique primitives render
  const nurPazar25dHtml = `<!DOCTYPE html>
<html lang="bg">
<head>
  <style>@font-face { font-family: 'ReelDisplay'; src: url('./Montserrat-ExtraBold.ttf'); } .watermark { position: absolute; top: 1430px; left: 72px; width: 818px; }</style>
  <script src="./gsap.min.js"></script>
  <script src="./diorama-25d-browser.js"></script>
</head>
<body>
  <div id="stage" data-composition-id="main" data-start="0" data-width="1080" data-height="1920" data-duration="9">
    <canvas id="diorama-25d-canvas" width="1080" height="1920"></canvas>
    <section class="clip" id="scene-0" data-start="0" data-duration="9">
      <h1>Al-Rehab Choco Musk — 9 € в nurpazar.com</h1>
      <img src="./products/choco-musk.jpg" alt="Al-Rehab Choco Musk" />
    </section>
    <div class="watermark">NURPAZAR.COM</div>
  </div>
  <script>
    const ctx = document.getElementById('diorama-25d-canvas').getContext('2d');
    const tl = gsap.timeline({ paused: true, onUpdate: () => {
      const D = window.Diorama25D;
      const cam = D.createCamera({ zoom: 1.12 });
      const sc = D.createScene(cam).pad().perfumeBottle({ tSec: tl.time() }).velvetCarpet().giftBox({ openProgress: 0.5 });
      sc.render(ctx);
    } });
    tl.fromTo({ v: 0 }, { v: 0 }, { v: 1, duration: 9 }, 0);
    window.__timelines = { main: tl };
  </script>
</body>
</html>`;
  const np25dRes = validateHyperFramesHtml({
    html: nurPazar25dHtml,
    mode: "commercial_ad",
    characterEngine: "none",
    cinemaStyle: "cinema_2_5d",
    scriptText: "Al-Rehab Choco Musk — 9 € в nurpazar.com, без алкохол и −2 € за всеки следващ продукт.",
  });
  assert.equal(np25dRes.salafiViolations.length, 0, `Expected 0 violations on secular 2.5D Nur Pazar ad, got: ${np25dRes.salafiViolations.map((v) => v.violationBg).join(", ")}`);
  assert.equal(np25dRes.structuralErrors.length, 0, `Expected 0 structural errors on 2.5D Nur Pazar ad, got: ${np25dRes.structuralErrors.join(", ")}`);

  const npMissingPhotoRes = validateHyperFramesHtml({
    html: nurPazar25dHtml.replace('<img src="./products/choco-musk.jpg" alt="Al-Rehab Choco Musk" />', ""),
    mode: "commercial_ad",
    characterEngine: "none",
    cinemaStyle: "cinema_2_5d",
    scriptText: "Al-Rehab Choco Musk — 9 € в nurpazar.com",
  });
  assert.ok(
    npMissingPhotoRes.structuralErrors.some((e) => /\.\/products\//i.test(e)),
    "Expected structural error when Nur Pazar commercial_ad omits real local product photos",
  );

  // 11. Bulgarian Cyrillic, Shlyokavitsa (Latin-BG), and English character requests MUST override stale "none"
  assert.equal(hasExplicitCharacterRequest("iskam da ima geroi po realistichni kadri"), "sabr_ik_canvas");
  assert.equal(hasExplicitCharacterRequest("сложи герой в кадрите"), "sabr_ik_canvas");
  assert.equal(hasExplicitCharacterRequest("добави човек да прави дуа"), "sabr_ik_canvas");
  assert.equal(hasExplicitCharacterRequest("Превключи на Вариант А"), "svg_rig");
  assert.equal(hasExplicitCharacterRequest("без герой, само архитектура"), "none");
  assert.equal(hasExplicitCharacterRequest("bez geroi, samo simvolika"), "none");
  assert.equal(hasExplicitCharacterRequest("mahni geroq"), "none");
  assert.equal(hasExplicitCharacterRequest("Направи цветовете по-изумрудени"), null);
  assert.equal(
    hasExplicitCharacterRequest("Добави живия Sabr 2D IK герой във всяка несвещена сцена (отворен Мусхаф в свещените сцени без герой)."),
    "sabr_ik_canvas",
    "Sacred-lock qualifier 'в свещените сцени без герой' must NOT override explicit hero addition",
  );
  assert.equal(detectCharacterEngineFromText("iskam da ima geroi", "none"), "sabr_ik_canvas");
  assert.equal(detectCharacterEngineFromText("Уголеми текста с 15%", "sabr_ik_canvas"), "sabr_ik_canvas");

  // 12. Dual-canvas 2.5D World + Sabr 2D IK Hero validation catches missing actor canvas, catches giant scale > 0.78, and passes proportional scale + tall trees
  const dawah25dWithHeroHtml = `<!DOCTYPE html>
<html lang="bg">
<head>
  <style>@font-face { font-family: 'ReelDisplay'; src: url('./Montserrat-ExtraBold.ttf'); } .watermark { position: absolute; top: 1430px; left: 72px; width: 818px; }</style>
  <script src="./gsap.min.js"></script>
  <script src="./diorama-25d-browser.js"></script>
  <script src="./sabr-rig-browser.js"></script>
</head>
<body>
  <div id="stage" data-composition-id="main" data-start="0" data-width="1080" data-height="1920" data-duration="9">
    <canvas id="diorama-25d-canvas" width="1080" height="1920" style="z-index:10"></canvas>
    <canvas id="sabr-actor-canvas" width="1080" height="1920" style="z-index:20"></canvas>
    <section class="clip" id="scene-0" data-start="0" data-duration="9"><h1>Не спирай да правиш дуа</h1></section>
    <div class="watermark">@ORHAN.ISLAM</div>
  </div>
  <script>
    const dCtx = document.getElementById('diorama-25d-canvas').getContext('2d');
    const aCtx = document.getElementById('sabr-actor-canvas').getContext('2d');
    const ACTOR_SCENES = [{ start: 0, end: 9, action: 'dua_raised', x: 470, floorY: 1330, scale: 0.54, facing: 1 }];
    const tl = gsap.timeline({ paused: true, onUpdate: () => {
      const D = window.Diorama25D;
      const cam = D.createCamera({ zoom: 1.35 });
      D.createScene(cam)
        .arch({ cx: 120, y: 0, cz: -100, w: 160, h: 240 })
        .tree({ x: -140, z: -60, scale: 1.65, style: 'pine' })
        .render(dCtx);
      const pt = D.projectActor(-20, 20, 50, cam, { humanHeightUnits: 128 });
      window.SabrRig.drawSabr2DStickman(aCtx, { x: pt.x, floorY: pt.floorY, scale: pt.scale, facing: 1, tSec: tl.time(), beatProgress01: tl.progress(), style: 'cel_outlined', action: 'dua_raised' });
    } });
    tl.fromTo({ v: 0 }, { v: 0 }, { v: 1, duration: 9 }, 0);
    window.__timelines = { main: tl };
  </script>
</body>
</html>`;
  const dualRes = validateHyperFramesHtml({
    html: dawah25dWithHeroHtml,
    mode: "dawah",
    characterEngine: "sabr_ik_canvas",
    cinemaStyle: "cinema_2_5d",
    scriptText: "Не спирай да правиш дуа",
  });
  assert.equal(dualRes.salafiViolations.length, 0, `Expected 0 Salafi violations on 2.5D+Hero HTML, got: ${dualRes.salafiViolations.map((v) => v.violationBg).join(", ")}`);
  assert.equal(dualRes.structuralErrors.length, 0, `Expected 0 structural errors on 2.5D+Hero HTML (including tall tree scale 1.65), got: ${dualRes.structuralErrors.join(", ")}`);

  const missingActorCanvasRes = validateHyperFramesHtml({
    html: dawah25dWithHeroHtml.replace('<canvas id="sabr-actor-canvas" width="1080" height="1920" style="z-index:20"></canvas>', ""),
    mode: "dawah",
    characterEngine: "sabr_ik_canvas",
    cinemaStyle: "cinema_2_5d",
    scriptText: "Не спирай да правиш дуа",
  });
  assert.ok(
    missingActorCanvasRes.structuralErrors.some((e) => /sabr-actor-canvas/i.test(e)),
    "Expected structural error when sabr-actor-canvas is missing in 2.5D + sabr_ik_canvas mode",
  );

  // 13. Giant hero (> 0.78 scale) in 2.5D mode must be rejected by validator, and projectActor must compute architectural proportion
  const giantHero25dRes = validateHyperFramesHtml({
    html: dawah25dWithHeroHtml.replace("scale: 0.54", "scale: 1.18"),
    mode: "dawah",
    characterEngine: "sabr_ik_canvas",
    cinemaStyle: "cinema_2_5d",
    scriptText: "Не спирай да правиш дуа",
  });
  assert.ok(
    giantHero25dRes.structuralErrors.some((e) => /2\.5D World Proportion violation/i.test(e)),
    "Expected 2.5D World Proportion violation for oversized scale: 1.18 hero in cinema_2_5d mode",
  );

  const cam = createCamera({ originX: 495, originY: 1285, zoom: 1.35 });
  const projected = projectActor(0, 20, 40, cam, { humanHeightUnits: 128 });
  assert.ok(projected.scale >= 0.48 && projected.scale <= 0.58, `Expected proportional 2.5D hero scale ~0.51, got ${projected.scale}`);
  assert.ok(projected.floorY <= 1385 && projected.floorY >= 1200, `Expected ground-locked floorY inside safe zone, got ${projected.floorY}`);

  console.log("✅ HyperFrames Live Engine (Da'wah 2.5D + World-Proportional Hero + Shlyokavitsa Detection + Nur Pazar + Safe Zones) verified 100%!");
}

run();
