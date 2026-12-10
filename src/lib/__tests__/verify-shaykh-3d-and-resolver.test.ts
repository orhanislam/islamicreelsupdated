import assert from "node:assert/strict";
import { createCanvas } from "@napi-rs/canvas";
import {
  extractModelVersionScore,
  rankDiscoveredModels,
  resolveLatestGeminiModels,
} from "../model-resolver";
import {
  requiresSymbolicNoHumanShot,
  resolveShaykhStoryDirection,
} from "../story-literal-director";
import { renderShaykh3DStoryLayer } from "../shaykh-3d-rig";
import { DEFAULT_KIDS_CINEMA_SELECTION } from "../../components/kids-cinema-selection";
import { DEFAULT_AUTOPILOT_CONFIG } from "../autopilot.functions";

async function main() {
  console.log("1) Verifying Evergreen Auto-Latest Free Model Resolver...");
  assert.ok(extractModelVersionScore("gemini-5.2-flash") > extractModelVersionScore("gemini-4-hydrogen"));

  const sampleCatalog = [
    "models/gemini-2.5-flash",
    "models/gemini-3.8-flash",
    "models/gemini-5.2-flash",
    "models/gemini-5.2-pro",
    "models/gemini-5.0-neon",
    "models/gemini-4.5-flash-tts",
    "models/gemini-4.5-pro-tts",
    "models/gemini-4.2-flash-image",
    "models/text-embedding-004",
  ];

  const freeChat = rankDiscoveredModels(sampleCatalog, "chat", "MAX_FREE_NO_EXTRA");
  assert.equal(freeChat[0], "gemini-5.2-flash", "Should auto-pick highest-version free-friendly Flash model");
  assert.ok(!freeChat.includes("gemini-5.2-pro"), "MAX_FREE_NO_EXTRA must exclude paid Pro models");
  assert.ok(!freeChat.includes("gemini-5.0-neon"), "MAX_FREE_NO_EXTRA must exclude paid Neon models");

  const paidProChat = rankDiscoveredModels(sampleCatalog, "chat", "ULTRA_PAID_PRO");
  assert.equal(paidProChat[0], "gemini-5.2-pro", "ULTRA_PAID_PRO should pick highest-version Pro model");

  const freeTts = rankDiscoveredModels(sampleCatalog, "tts", "MAX_FREE_NO_EXTRA");
  assert.equal(freeTts[0], "gemini-4.5-flash-tts", "TTS should prefer newest Flash TTS first");

  const freeImg = rankDiscoveredModels(sampleCatalog, "image", "MAX_FREE_NO_EXTRA");
  assert.equal(freeImg[0], "gemini-4.2-flash-image", "Image resolver should pick newest Flash Image model");

  process.env.NODE_ENV = "test";
  const resolvedSafe = await resolveLatestGeminiModels("test-key-12345678", {
    surface: "chat",
    requestedModel: "gemini-3.1-pro",
    tier: "MAX_FREE_NO_EXTRA",
  });
  assert.ok(
    !resolvedSafe[0].includes("pro"),
    "Legacy hardcoded Pro request must downgrade to newest free Flash in MAX_FREE_NO_EXTRA tier",
  );

  console.log("2) Verifying Story-Literal Director (Bulgarian sentences -> 3D location, action & props)...");
  const sadaqahDir = resolveShaykhStoryDirection({
    text: "Когато дадеш скрита садака на беден човек на улицата, Аллах умножава наградата.",
    videoSeed: 0,
  });
  assert.equal(sadaqahDir.location, "historic_street_market");
  assert.equal(sadaqahDir.action, "walk_and_give_sadaqah");
  assert.equal(sadaqahDir.hasSecondBrother, true);
  assert.ok(sadaqahDir.props.includes("sadaqah_gold_pouch"));

  const quranDir = resolveShaykhStoryDirection({
    text: "Той отваря свещения Коран у дома през нощта и чете аятите със смирение.",
    videoSeed: 1,
  });
  assert.equal(quranDir.location, "scholar_home_study");
  assert.equal(quranDir.action, "sit_read_mushaf");
  assert.ok(quranDir.props.includes("rahle_open_mushaf"));
  assert.ok(quranDir.props.includes("dallah_coffee_tray"));

  const salahDir = resolveShaykhStoryDirection({
    text: "В суджуд по време на намаз в джамията рабът е най-близо до своя Господ.",
    videoSeed: 2,
  });
  assert.equal(salahDir.location, "masjid_sanctuary");
  assert.equal(salahDir.action, "salah_ruku_sujood");
  assert.ok(salahDir.props.includes("minbar_and_mabkhara"));

  const wuduDir = resolveShaykhStoryDirection({
    text: "Когато мюсюлманинът взима абдест с чиста вода, греховете падат с капките.",
    videoSeed: 3,
  });
  assert.equal(wuduDir.location, "wudu_marble_fountain");
  assert.equal(wuduDir.action, "perform_wudu");

  // Strict Salafi Halal Guardrail: Prophets (ﷺ) & Angels -> ZERO human figures!
  assert.equal(requiresSymbolicNoHumanShot("Пратеникът Мухаммед ﷺ ни научи на милост."), true);
  const prophetDir = resolveShaykhStoryDirection({
    text: "Пратеникът Мухаммед ﷺ каза: Усмивката пред брата ти е садака.",
    videoSeed: 1,
  });
  assert.equal(prophetDir.symbolicOnly, true);
  assert.equal(prophetDir.action, "symbolic_no_human");
  assert.equal(prophetDir.hasSecondBrother, false);

  console.log("3) Verifying Studio & Autopilot defaults use Pure 2D Sabr Cinema (sabr_stories_2d) + Nano Banana 3 ranking...");
  assert.ok(
    extractModelVersionScore("gemini-nano-banana-3") > extractModelVersionScore("gemini-nano-banana-2.1"),
    "gemini-nano-banana-3 must rank above nano-banana-2.1",
  );
  assert.equal(DEFAULT_KIDS_CINEMA_SELECTION.styleMode, "flat_vector_safideen");
  assert.equal(DEFAULT_KIDS_CINEMA_SELECTION.characterMode, "faceless_silhouettes");
  assert.equal(DEFAULT_AUTOPILOT_CONFIG.visualMode, "sabr_stories_2d");
  assert.equal(DEFAULT_AUTOPILOT_CONFIG.kidsCinemaStyle, "flat_vector_safideen");
  assert.equal(DEFAULT_AUTOPILOT_CONFIG.kidsCinemaCharacters, "faceless_silhouettes");
  assert.equal(DEFAULT_AUTOPILOT_CONFIG.pure2dSabrEngineMigrated, true);

  console.log("4) Verifying 1080x1920 3D Salafi Halal Shaykh & Realistic 3D Props Renderer...");
  const scenarios = [
    "Когато вдигнеш ръце за дуа в джамията с искрено сърце.",
    "Дай садака на нуждаещ се брат на улицата.",
    "Четене на Коран пред дървено рахле у дома.",
    "Взимане на абдест пред мраморната чешма.",
    "Пратеникът Мухаммед ﷺ и ангелите — само символична светлина и предмети без хора.",
  ];

  for (let i = 0; i < scenarios.length; i++) {
    const canvas = createCanvas(1080, 1920);
    const ctx = canvas.getContext("2d");
    renderShaykh3DStoryLayer({
      ctx,
      canvasW: 1080,
      canvasH: 1920,
      horizonY01: 0.58,
      spokenText: scenarios[i],
      shotIndex: i,
      videoSeed: i,
      localSec: 1.35,
      alpha: 1,
    });

    // Sample lower-half studio region to ensure 3D geometry & props rendered non-transparent pixels
    const img = ctx.getImageData(240, 820, 600, 820).data;
    let nonEmptyPixels = 0;
    for (let p = 3; p < img.length; p += 16) {
      if (img[p] > 10) nonEmptyPixels++;
    }
    assert.ok(
      nonEmptyPixels > 400,
      `Scenario #${i} should render substantial 3D geometry pixels (got ${nonEmptyPixels})`,
    );
  }

  console.log("ALL SHAYKH 3D HALAL & EVERGREEN MODEL RESOLVER CHECKS PASSED!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
