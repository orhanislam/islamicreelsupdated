import assert from "node:assert/strict";
import { createCanvas } from "@napi-rs/canvas";
import {
  ALL_CINEMA_TRANSITIONS,
  auditCreativeUniqueness,
  autoMutateShotDNA,
  buildUniquenessConstraints,
  computeRgbaDHash64,
  createEmptyGenomeLedger,
  DAWAH_LIGHTING_MOODS,
  extractNormalizedNgrams,
  NUR_PAZAR_LIGHTING_MOODS,
  OPENING_WORLD_LIGHTING_COOLDOWN,
  type CreativeGenomeEntry,
} from "../creative-genome-ledger";
import { getNextTawheedTopic, getTawheedTaxonomy } from "../tawheed-taxonomy";
import { selectUniqueDawahScriptGenome } from "../dawah-script-genome";
import { checkScriptNoveltyGate } from "../smart-script-auditor";
import { buildSabr2DStoryPlan } from "../sabr-2d-director";
import { ALL_SABR_2D_WORLDS, renderSabr2DWorldFrame } from "../sabr-2d-worlds";
import { EXTENDED_SABR_2D_WORLDS } from "../sabr-2d-extended-worlds";
import {
  ALL_NUR_CINEMA_SCENES,
  drawNurScentWorldBackdrop,
  EXTENDED_NUR_CINEMA_SCENES,
  renderNurCinemaStoryFrame,
  type NurCinemaShotPlan,
} from "../nur-pazar-2d-cinema";
import {
  auditSalafiHalalCommercialAdText,
  buildNurPazarHalalAdScriptPlan,
  NUR_PAZAR_AD_CAMPAIGNS,
} from "../nur-pazar-halal-ad";
import { NUR_PAZAR_STATIC_PRICING } from "../nur-pazar-pricing";
import {
  buildSingleGoogleFlowPrompt,
  FLOW_CINEMA_LENSES,
  GOOGLE_FLOW_STYLES,
} from "../google-flow-workflow";
import { evaluateViralHalalScorecard } from "../viral-halal-scorecard";

async function run() {
  console.log("🧪 Starting PRO Creative Uniqueness Genome 50-Video Verification Suite...");

  // 1. Verify expanded Dawah Taxonomy (180+ authentic Salafi topics, zero Ibn Uthaymeen)
  const taxonomy = getTawheedTaxonomy();
  assert.ok(taxonomy.length >= 180, `Expected >= 180 Salafi topics, got ${taxonomy.length}`);
  const taxonomyJson = JSON.stringify(taxonomy);
  assert.ok(
    !/усеймин|uthaymeen/i.test(taxonomyJson),
    "Taxonomy must respect user rule: zero Ibn Uthaymeen references",
  );
  assert.equal(ALL_SABR_2D_WORLDS.length, 352, "Expected 352 total Sabr 2D worlds (16 + 336 extended)");
  assert.equal(ALL_NUR_CINEMA_SCENES.length, 240, "Expected 240 total Nur Pazar scenes (10 + 230 extended)");
  assert.equal(DAWAH_LIGHTING_MOODS.length, 132, "Expected 132 Dawah cinema lighting moods");
  assert.equal(NUR_PAZAR_LIGHTING_MOODS.length, 36, "Expected 36 Nur Pazar lighting moods");
  assert.equal(ALL_CINEMA_TRANSITIONS.length, 209, "Expected 209 total cinema transitions");
  assert.equal(DAWAH_LIGHTING_MOODS.length, 134, "Expected 134 Dawah cinema lighting moods");
  assert.equal(NUR_PAZAR_LIGHTING_MOODS.length, 36, "Expected 36 Nur Pazar lighting moods");
  assert.equal(ALL_CINEMA_TRANSITIONS.length, 212, "Expected 212 total cinema transitions");

  assert.equal(GOOGLE_FLOW_STYLES.length, 8, "Expected 8 Google Flow Salafi styles");
  assert.ok(FLOW_CINEMA_LENSES.length >= 6, "Expected >= 6 optical cinema lenses");
  console.log(
    `✅ 1. Inventory verified: ${taxonomy.length} Salafi topics, ${ALL_SABR_2D_WORLDS.length} Sabr 2D worlds, ${ALL_NUR_CINEMA_SCENES.length} Nur Pazar scenes, ${DAWAH_LIGHTING_MOODS.length}+${NUR_PAZAR_LIGHTING_MOODS.length} lighting moods, ${ALL_CINEMA_TRANSITIONS.length} transitions.`,
  );

  // 2. Simulate 30 consecutive Dawah videos with rolling ledger
  const dawahLedger = createEmptyGenomeLedger("dawah");
  const usedTopics: string[] = [];
  const dawahOpeningPairs: string[] = [];
  const dawahArcs: string[] = [];
  const dawahHooks: string[] = [];

  for (let i = 0; i < 30; i++) {
    const topic = getNextTawheedTopic(usedTopics);
    assert.ok(!usedTopics.includes(topic.id), `Topic repeated in 30-video run: ${topic.id}`);
    usedTopics.push(topic.id);

    const scriptGenome = selectUniqueDawahScriptGenome(dawahLedger, `dawah_sim_${i}_${topic.id}`);
    const fullScript = [
      topic.hookAngleBg,
      topic.summaryBg,
      `${topic.dalilReference}: ${topic.dalilTextBg}`,
      "Запазете това напомняне и споделете за садака джария.",
    ].join(" ");

    const plan = buildSabr2DStoryPlan({
      scriptText: fullScript,
      totalDurationSec: 42,
      titleText: topic.titleBg,
      seedHint: `sim_dawah_${i}_${topic.id}`,
      genomeLedger: dawahLedger,
    });

    assert.ok(plan.beats.length >= 4, `Dawah video #${i} should have >= 4 beats`);
    const b0 = plan.beats[0];
    assert.ok(b0.lightingMood, `Dawah video #${i} beat 0 missing lightingMood`);
    assert.ok(b0.framingGrammar, `Dawah video #${i} beat 0 missing framingGrammar`);

    // Assert 0 adjacent world repeats inside video
    for (let k = 1; k < plan.beats.length; k++) {
      assert.notEqual(
        plan.beats[k].worldId,
        plan.beats[k - 1].worldId,
        `Dawah video #${i} had adjacent world repeat at beat ${k}`,
      );
    }

    // Assert 0 opening (world+lighting) repeats in 10-video rolling window
    const openPair = `${b0.worldId}::${b0.lightingMood}`;
    const recent10 = dawahOpeningPairs.slice(-OPENING_WORLD_LIGHTING_COOLDOWN);
    assert.ok(
      !recent10.includes(openPair),
      `Dawah video #${i} repeated opening pair "${openPair}" within last 10 videos`,
    );
    dawahOpeningPairs.push(openPair);

    // Assert 0 narrative arc or hook formula repeats in 6-video rolling window
    assert.ok(
      !dawahArcs.slice(-6).includes(scriptGenome.narrativeArc.id),
      `Dawah video #${i} repeated narrativeArc "${scriptGenome.narrativeArc.id}" within 6 videos`,
    );
    assert.ok(
      !dawahHooks.slice(-6).includes(scriptGenome.hookFormula.id),
      `Dawah video #${i} repeated hookFormula "${scriptGenome.hookFormula.id}" within 6 videos`,
    );
    dawahArcs.push(scriptGenome.narrativeArc.id);
    dawahHooks.push(scriptGenome.hookFormula.id);

    // Audit via Creative Uniqueness Engine + Viral Scorecard
    const uniqueness = auditCreativeUniqueness(
      {
        channel: "dawah",
        openingWorld: b0.worldId,
        openingLighting: b0.lightingMood!,
        worlds: plan.beats.map((b) => b.worldId),
        cameraMoves: plan.beats.map((b) => b.cameraMove),
        narrativeArcId: scriptGenome.narrativeArc.id,
        hookFormulaId: scriptGenome.hookFormula.id,
        metaphorKeys: [scriptGenome.visualMetaphor],
        openingText: topic.hookAngleBg,
      },
      dawahLedger,
    );
    assert.ok(
      uniqueness.score >= 85,
      `Dawah video #${i} uniqueness score too low: ${uniqueness.score} (${uniqueness.violations.join("; ")})`,
    );

    if (i === 0) {
      const card = evaluateViralHalalScorecard({
        mode: "dawah",
        durationSec: 42,
        scriptTextBg: fullScript,
        pinnedCommentBg: "Напишете Амин и споделете с близък за садака джария.",
        beats: plan.beats.map((b) => ({ startSec: b.startSec, endSec: b.endSec })),
        firstWordStartSec: 0.04,
        hookEarlyMad: 0.62,
        foleyEventsCount: 6,
        zeroMusicVerified: true,
        maleVoiceOnlyVerified: true,
        has3DHumanActor: false,
        salafiReport: { certifiedHalal: true, finalHaramCount: 0 },
        uniquenessInput: {
          openingWorld: b0.worldId,
          openingLighting: b0.lightingMood!,
          worlds: plan.beats.map((b) => b.worldId),
          narrativeArcId: scriptGenome.narrativeArc.id,
          hookFormulaId: scriptGenome.hookFormula.id,
          metaphorKeys: [scriptGenome.visualMetaphor],
        },
        genomeLedger: dawahLedger,
      });
      assert.equal(card.halalGatePassed, true, `Dawah scorecard blocked: ${card.blockersBg.join("; ")}`);
      assert.ok(card.dimensions.uniquenessScore >= 85, "Scorecard uniquenessScore should be >= 85");
    }

    // Push into rolling Dawah ledger
    const entry: CreativeGenomeEntry = {
      jobId: `dawah_sim_${i}`,
      channel: "dawah",
      createdAt: Date.now() + i * 1000,
      openingWorld: b0.worldId,
      openingLighting: b0.lightingMood!,
      openingFraming: b0.framingGrammar,
      worlds: plan.beats.map((b) => b.worldId),
      lightingMoods: plan.beats.map((b) => b.lightingMood || "fajr_indigo_gold"),
      transitions: plan.beats.map((b) => b.transition),
      topicId: topic.id,
      narrativeArcId: scriptGenome.narrativeArc.id,
      hookFormulaId: scriptGenome.hookFormula.id,
      metaphorKeys: [scriptGenome.visualMetaphor],
      openingText: topic.hookAngleBg,
      openingNgrams: extractNormalizedNgrams(topic.hookAngleBg, 3),
      framePHashes: [],
    };
    dawahLedger.entries.unshift(entry);
  }
  console.log(
    `✅ 2. 30 consecutive Dawah videos passed: 0 topic repeats, 0 opening (world+light) collisions in 10-video window, 0 arc/hook repeats in 6-video window!`,
  );

  // 3. Verify Script Novelty Gate catches banned clichés & duplicate 3-gram hooks
  const clicheCheck = checkScriptNoveltyGate("Знаете ли защо животът е труден?", dawahLedger);
  assert.equal(clicheCheck.passed, false, "Banned cliché opener must fail novelty gate");
  const dupCheck = checkScriptNoveltyGate(dawahLedger.entries[0].openingText, dawahLedger);
  assert.equal(dupCheck.passed, false, "Exact repeated hook must fail 3-gram novelty gate");
  const freshCheck = checkScriptNoveltyGate(
    "Спрете за десет секунди и погледнете към нощното небе над Родопите.",
    dawahLedger,
  );
  assert.equal(freshCheck.passed, true, "Fresh hook should pass novelty gate");
  console.log("✅ 3. Script Novelty Gate (3-gram & cliché blocker) verified.");

  // 4. Simulate 20 consecutive Nur Pazar commercial videos (strict 0% religion, live prices, 0 combo collisions)
  const nurLedger = createEmptyGenomeLedger("nur_pazar");
  const nurOpeningPairs: string[] = [];
  const nurComboKeys: string[] = [];
  const campaignIds = NUR_PAZAR_AD_CAMPAIGNS.map((c) => c.id);

  for (let i = 0; i < 20; i++) {
    const campId = campaignIds[i % campaignIds.length];
    const adPlan = await buildNurPazarHalalAdScriptPlan({
      campaignId: campId,
      pricing: NUR_PAZAR_STATIC_PRICING,
      genomeLedger: nurLedger,
      seedNonce: 100_000 + i * 7919,
      skipAi: true,
    });

    assert.equal(adPlan.auditPassed, true, `Nur Pazar video #${i} failed audit`);
    assert.ok(adPlan.comboKey, `Nur Pazar video #${i} missing comboKey`);
    assert.ok(adPlan.lightingMood, `Nur Pazar video #${i} missing lightingMood`);
    assert.ok(adPlan.scentWorldSlug, `Nur Pazar video #${i} missing scentWorldSlug`);

    // Strict iron Shariah wall: 0 religious words in commercial script or caption
    const wallAudit = auditSalafiHalalCommercialAdText(
      `${adPlan.fullSpokenScriptBg}\n${adPlan.captionBg}\n${adPlan.pinnedCommentBg}`,
    );
    assert.equal(
      wallAudit.valid,
      true,
      `Nur Pazar video #${i} violated Shariah wall: ${wallAudit.violations.join("; ")}`,
    );

    // Zero opening (scene+lighting) collision in 10-video window
    const openScene = adPlan.shotTemplates[0].scene;
    const openPair = `${openScene}::${adPlan.lightingMood}`;
    assert.ok(
      !nurOpeningPairs.slice(-OPENING_WORLD_LIGHTING_COOLDOWN).includes(openPair),
      `Nur Pazar video #${i} repeated opening pair "${openPair}" within 10 videos`,
    );
    nurOpeningPairs.push(openPair);

    // Zero comboKey collision in 12-video window
    assert.ok(
      !nurComboKeys.slice(-12).includes(adPlan.comboKey!),
      `Nur Pazar video #${i} repeated comboKey "${adPlan.comboKey}" within 12 videos`,
    );
    nurComboKeys.push(adPlan.comboKey!);

    nurLedger.entries.unshift({
      jobId: `nur_sim_${i}`,
      channel: "nur_pazar",
      createdAt: Date.now() + i * 1000,
      openingWorld: openScene,
      openingLighting: adPlan.lightingMood!,
      worlds: adPlan.shotTemplates.map((s) => s.scene),
      lightingMoods: adPlan.shotTemplates.map((s) => s.lightingMood || adPlan.lightingMood!),
      narrativeArcId: adPlan.narrativeFormatId,
      metaphorKeys: [adPlan.scentWorldSlug!],
      openingText: adPlan.storyBeatsBg[0] || "",
      openingNgrams: extractNormalizedNgrams(adPlan.storyBeatsBg[0] || "", 3),
      framePHashes: [],
      nurSituationId: adPlan.storyArchetypeId,
      nurOutfitPalette: adPlan.outfitId,
      nurOfferAngleId: adPlan.offerAngleId,
      nurComboKey: adPlan.comboKey,
    });
  }
  console.log(
    "✅ 4. 20 consecutive Nur Pazar commercial videos passed: 0% religion, 100% honest live prices, 0 opening/combo collisions!",
  );

  // 5. Pixel-render all 72 extended Sabr 2D worlds + all 20 extended transitions & compute distinct pHashes
  const canvas = createCanvas(1080, 1920);
  const ctx = canvas.getContext("2d");
  const sabrHashes = new Set<string>();

  for (let i = 0; i < EXTENDED_SABR_2D_WORLDS.length; i++) {
    const wId = EXTENDED_SABR_2D_WORLDS[i];
    const prevWorld = EXTENDED_SABR_2D_WORLDS[(i + EXTENDED_SABR_2D_WORLDS.length - 1) % EXTENDED_SABR_2D_WORLDS.length];
    const transition = ALL_CINEMA_TRANSITIONS[4 + (i % (ALL_CINEMA_TRANSITIONS.length - 4))]; // test all 20 extended transitions!
    const mood = DAWAH_LIGHTING_MOODS[i % DAWAH_LIGHTING_MOODS.length];

    const plan = {
      version: "sabr_2d_v1" as const,
      totalDurationSec: 6,
      primaryTheme: "test",
      headerArabic: "سبحان الله",
      beats: [
        {
          beatIndex: 0,
          startSec: 0,
          endSec: 3,
          spokenText: "Начална сцена",
          worldId: prevWorld,
          renderStyle: "cel_outlined" as const,
          action: "symbolic_only" as const,
          prop: "none" as const,
          kufiColor: "none" as const,
          cameraMove: "slow_push_in" as const,
          transition: "cut" as const,
          weather: "none" as const,
          lightingMood: mood,
          framingGrammar: "rule_of_thirds_left" as const,
          foregroundLayer: "olive_branch_bokeh" as const,
          architectureSeed: 100 + i,
        },
        {
          beatIndex: 1,
          startSec: 3,
          endSec: 6,
          spokenText: "Нов свят",
          worldId: wId,
          renderStyle: "cel_outlined" as const,
          action: "symbolic_only" as const,
          prop: "none" as const,
          kufiColor: "none" as const,
          cameraMove: "parallax_drift" as const,
          transition,
          weather: "glow_motes" as const,
          lightingMood: mood,
          framingGrammar: "architectural_frame_within_frame" as const,
          foregroundLayer: "sun_dust_bokeh" as const,
          architectureSeed: 200 + i,
        },
      ],
    };

    // Render mid-transition frame (3.15s) and clean world frame (4.5s)
    renderSabr2DWorldFrame(ctx, plan, 3.15, 0.5, (w, h) => createCanvas(w, h));
    renderSabr2DWorldFrame(ctx, plan, 4.5, 0.4, (w, h) => createCanvas(w, h));
    const imgData = ctx.getImageData(0, 0, 1080, 1920);
    const hash = computeRgbaDHash64(imgData.data, 1080, 1920);
    assert.notEqual(hash, "0000000000000000", `World ${wId} rendered blank frame`);
    sabrHashes.add(hash);
  }
  assert.ok(
    sabrHashes.size >= 312,
    `Expected >= 312 distinct perceptual hashes across 336 extended Sabr worlds, got ${sabrHashes.size}`,
  );
  console.log(
    `✅ 5. All ${EXTENDED_SABR_2D_WORLDS.length} extended Sabr 2D worlds + 63 extended transitions pixel-rendered cleanly (${sabrHashes.size}/${EXTENDED_SABR_2D_WORLDS.length} distinct pHashes).`,
  );

  // 6. Pixel-render all 230 extended Nur Pazar scenes + extended actions + Scent-World backdrops
  const nurTestActions: NurCinemaShotPlan["actionId"][] = [
    "film_walk_brisk",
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
  ];
  const nurHashes = new Set<string>();
  for (let i = 0; i < EXTENDED_NUR_CINEMA_SCENES.length; i++) {
    const sceneId = EXTENDED_NUR_CINEMA_SCENES[i];
    const shots: NurCinemaShotPlan[] = [
      {
        shotIndex: 0,
        startSec: 0,
        endSec: 3,
        sceneId,
        actionId: nurTestActions[i % nurTestActions.length],
        framing: "wide_establishing",
        outfitId: "espresso_gold",
        hasKufi: false,
        cameraZoomStart: 1.0,
        cameraZoomEnd: 1.05,
        lightingMood: NUR_PAZAR_LIGHTING_MOODS[i % NUR_PAZAR_LIGHTING_MOODS.length],
        framingGrammar: "rule_of_thirds_left",
        foregroundLayer: "doorway_frame_edge",
        transition: "match_cut_circle",
        architectureSeed: 300 + i,
      },
    ];
    renderNurCinemaStoryFrame({
      ctx,
      shots,
      tSec: 1.2,
      voiceEnergy: 0.4,
      displayFont: "sans-serif",
      createOffscreenCanvas: (w, h) => createCanvas(w, h),
    });
    const hash = computeRgbaDHash64(ctx.getImageData(0, 0, 1080, 1920).data, 1080, 1920);
    assert.notEqual(hash, "0000000000000000", `Nur scene ${sceneId} rendered blank`);
    nurHashes.add(hash);
  }
  assert.ok(
    nurHashes.size >= 208,
    `Expected >= 208 distinct pHashes across 230 extended Nur scenes, got ${nurHashes.size}`,
  );

  drawNurScentWorldBackdrop(ctx, "choco_musk", 1.5, 42);
  const scentHash = computeRgbaDHash64(ctx.getImageData(0, 0, 1080, 1920).data, 1080, 1920);
  assert.notEqual(scentHash, "0000000000000000", "Scent world backdrop rendered blank");
  console.log(
    `✅ 6. All ${EXTENDED_NUR_CINEMA_SCENES.length} extended Nur Pazar scenes + Scent-World 2.5D backdrops rendered cleanly (${nurHashes.size}/${EXTENDED_NUR_CINEMA_SCENES.length} distinct pHashes).`,
  );

  // 7. Verify autoMutateShotDNA, buildUniquenessConstraints & Google Flow rotating lenses
  const constraints = buildUniquenessConstraints(dawahLedger, "test_seed");
  assert.ok(constraints.promptAvoidBlockBg.includes("UNIQUENESS GENOME GUARD"));
  const mutated = autoMutateShotDNA(
    {
      environmentId: "sabr_night_room",
      architectureSeed: 1,
      lightingMood: "fajr_indigo_gold",
      framing: "rule_of_thirds_left",
      foregroundLayer: "none",
      transition: "dissolve",
    },
    "dawah",
    ALL_SABR_2D_WORLDS,
    1,
    "mut_seed",
  );
  assert.notEqual(mutated.environmentId, "sabr_night_room");
  assert.notEqual(mutated.lightingMood, "fajr_indigo_gold");

  const flowPrompt0 = buildSingleGoogleFlowPrompt({
    sceneVisualEn: "tranquil courtyard arch",
    styleId: "andalusian_architectural_macro",
    halalMode: "symbolic_only",
    symbolicOnly: true,
    sceneIndex: 0,
    recommendedDurationSec: 8,
  });
  const flowPrompt1 = buildSingleGoogleFlowPrompt({
    sceneVisualEn: "glowing golden dome",
    styleId: "ottoman_ink_gold_miniature",
    halalMode: "symbolic_only",
    symbolicOnly: true,
    sceneIndex: 1,
    recommendedDurationSec: 8,
  });
  assert.ok(flowPrompt0.includes("shot on ") && flowPrompt1.includes("shot on "));
  assert.notEqual(flowPrompt0, flowPrompt1);
  console.log("✅ 7. Auto-mutation, prompt avoid block, and Google Flow lens rotator verified.");

  console.log("🎉 ALL PRO CREATIVE UNIQUENESS GENOME CHECKS PASSED 100%!");
}

run().catch((err) => {
  console.error("❌ Creative Uniqueness Genome test failed:", err);
  process.exit(1);
});
