import assert from "assert";
import fs from "fs";
import path from "path";
import {
  OPEN_HIGGSFIELD_MODELS,
  TANZIL_HALAL_PRESETS,
  buildSalafiHalalAnimationPrompt,
  detectSacredNonDepictableEntities,
  getOpenHiggsfieldModel,
  getOpenHiggsfieldModelsBySurface,
  groupModelsByVendor,
  parseOpenHiggsfieldSettings,
  toPlatformRequest,
  validateSalafiPromptCompliance,
} from "../open-higgsfield-models";
import {
  clearOpenHiggsfieldConfig,
  createOpenHiggsfieldPlatformClient,
  deleteOpenHiggsfieldItem,
  deleteOpenHiggsfieldItemDirect,
  getOpenHiggsfieldConfigStatus,
  getOpenHiggsfieldConfigStatusDirect,
  getOpenHiggsfieldMediaData,
  isValidPlatformModelPath,
  listOpenHiggsfieldGallery,
  listOpenHiggsfieldGalleryDirect,
  normalizeHiggsfieldKeyPair,
  pollOpenHiggsfieldStatuses,
  pollOpenHiggsfieldStatusesDirect,
  saveOpenHiggsfieldConfig,
  submitOpenHiggsfieldGeneration,
  submitOpenHiggsfieldGenerationDirect,
  testOpenHiggsfieldConnection,
  toHiggsfieldAuthorizationHeader,
  toggleOpenHiggsfieldFavorite,
  toggleOpenHiggsfieldFavoriteDirect,
} from "../open-higgsfield.functions";
import {
  ALL_TANZIL_WORLDS,
  TANZIL_THOBE_PALETTES,
  drawTanzilBold2ColorHeadline,
  drawTanzilConflictBurst,
  drawTanzilDoorwayBarrier,
  drawTanzilFacelessCharacter,
  drawTanzilFlipCounter,
  drawTanzilFloatingShelfProps,
  drawTanzilGenerosityMeterAndCoins,
  drawTanzilVectorWorld,
  pickTanzilWorldForScene,
  type TanzilThobeVariant,
  type TanzilWorldId,
} from "../tanzil-vector-style";
import {
  POSE_STAND_IDLE,
  computeSkeleton,
  isSymbolicAction,
  renderRealActionScene,
  requiresSymbolicOnlyAction,
  resolveRealActionForScene,
  type RealActionId,
} from "../real-action-animator";
import {
  MOTION_PALETTES,
  planSalafiMotionStoryboard,
  type MotionStoryboardPlan,
} from "../motion-graphics-director";
import { renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";

async function main() {
  console.log("=== Running Independent Verifier Suite: Open-Higgsfield + Tanzil Vector Style ===");

  // ==========================================================================
  // PART 1: OPEN-HIGGSFIELD (`wide-trace/open-higgsfield`) CATALOG & MAPPERS
  // ==========================================================================
  const imageModels = getOpenHiggsfieldModelsBySurface("image");
  const videoModels = getOpenHiggsfieldModelsBySurface("video");
  assert(OPEN_HIGGSFIELD_MODELS.length >= 38, `Expected >=38 ported models, got ${OPEN_HIGGSFIELD_MODELS.length}`);
  assert(imageModels.length >= 8, `Expected >=8 image models, got ${imageModels.length}`);
  assert(videoModels.length >= 30, `Expected >=30 video models, got ${videoModels.length}`);

  const requiredModelIds = [
    "nano-banana-2",
    "soul-2",
    "soul-cinema",
    "recraft-4.1",
    "flux-2",
    "ideogram-4",
    "seedance-2.5",
    "seedance-2",
    "kling-3-pro",
    "kling-3-turbo",
    "kling-o3",
    "wan-3",
    "ltx-2.5-fast",
    "minimax-h3",
    "dop",
  ];
  for (const id of requiredModelIds) {
    const m = getOpenHiggsfieldModel(id);
    assert.strictEqual(m.id, id);
    if (m.settings.aspectRatio?.type === "enum") {
      assert.strictEqual(
        m.settings.aspectRatio.default,
        "9:16",
        `Model ${id} must default to 9:16 TikTok Reels aspect ratio`,
      );
    }
    for (const audioKey of ["sound", "generateAudio", "keepOriginalSound"]) {
      const f = m.settings[audioKey];
      if (f?.type === "boolean") {
        assert.strictEqual(f.default, false, `Model ${id} ${audioKey} must default to false (Salafi Halal)`);
      }
    }
  }

  // Verify provider routing presence (`higgsfield`, `fal`, `gemini`)
  const providers = new Set<string>();
  for (const m of OPEN_HIGGSFIELD_MODELS) {
    providers.add(m.provider);
    if (m.fallbackProvider) providers.add(m.fallbackProvider);
  }
  assert(providers.has("higgsfield"), "Catalog must support higgsfield provider");
  assert(providers.has("fal"), "Catalog must support fal fallback provider");
  assert(providers.has("gemini"), "Catalog must support gemini provider");

  const vendorGroups = groupModelsByVendor(OPEN_HIGGSFIELD_MODELS);
  assert(vendorGroups.length >= 5, `Expected grouped vendors, got ${vendorGroups.length}`);

  // Verify exact wide-trace/open-higgsfield platform request mappers
  const soulReq = toPlatformRequest({
    model: "soul-2",
    prompt: { text: "test halal scene" },
    media: {},
    settings: parseOpenHiggsfieldSettings(getOpenHiggsfieldModel("soul-2")),
  });
  assert.strictEqual(soulReq.path, "higgsfield-ai/soul/v2/standard");
  assert.strictEqual(soulReq.body.aspect_ratio, "9:16");

  const klingT2V = toPlatformRequest({
    model: "kling-3-pro",
    prompt: { text: "test halal scene" },
    media: {},
    settings: parseOpenHiggsfieldSettings(getOpenHiggsfieldModel("kling-3-pro")),
  });
  assert.strictEqual(klingT2V.path, "kling-video/v3.0/pro/text-to-video");
  assert.strictEqual(klingT2V.body.sound, "off");
  assert.strictEqual(klingT2V.body.aspect_ratio, "9:16");

  const klingI2V = toPlatformRequest({
    model: "kling-3-pro",
    prompt: { text: "test halal scene" },
    media: { start: [{ id: "1", url: "https://example.com/start.png", role: "start" }] },
    settings: parseOpenHiggsfieldSettings(getOpenHiggsfieldModel("kling-3-pro")),
  });
  assert.strictEqual(klingI2V.path, "kling-video/v3.0/pro/image-to-video");
  assert.strictEqual(klingI2V.body.image_url, "https://example.com/start.png");

  const seedanceReq = toPlatformRequest({
    model: "seedance-2.5",
    prompt: { text: "test halal scene" },
    media: {},
    settings: parseOpenHiggsfieldSettings(getOpenHiggsfieldModel("seedance-2.5")),
  });
  assert.strictEqual(seedanceReq.path, "bytedance/seedance-2.5/text-to-video");
  assert.strictEqual(seedanceReq.body.generate_audio, false);

  const wanReq = toPlatformRequest({
    model: "wan-3",
    prompt: { text: "test halal scene" },
    media: {},
    settings: parseOpenHiggsfieldSettings(getOpenHiggsfieldModel("wan-3")),
  });
  assert.strictEqual(wanReq.path, "alibaba/wan-3.0/text-to-video");

  console.log(
    `✔ 1. Open-Higgsfield catalog (${OPEN_HIGGSFIELD_MODELS.length} models: ${imageModels.length} image + ${videoModels.length} video) & platform mappers verified!`,
  );

  // ==========================================================================
  // PART 2: SALAFI HALAL FACELESS PROMPT GUARD & PROPHET/ANGEL OVERRIDE
  // ==========================================================================
  assert.strictEqual(TANZIL_HALAL_PRESETS.length, 8, "Expected 8 curated @tanzil_quran presets");
  for (const preset of TANZIL_HALAL_PRESETS) {
    const built = buildSalafiHalalAnimationPrompt(preset.prompt, {
      surface: preset.surface,
      thobePalette: preset.thobePalette,
      forceSymbolicOnly: preset.symbolicOnly,
      aspectRatio: "9:16",
    });
    const report = validateSalafiPromptCompliance(built);
    assert(report.compliant, `Preset ${preset.id} failed compliance: ${report.violations.join("; ")}`);
    assert(report.hasFacelessLock, `Preset ${preset.id} missing faceless lock`);
    assert(report.hasFlat2DVectorStyle, `Preset ${preset.id} missing flat 2D vector style`);
    assert(report.hasNegativeGuardrails, `Preset ${preset.id} missing negative guardrails`);
  }

  // Dirty user input sanitization (English + Bulgarian forbidden terms)
  const dirtyBuilt = buildSalafiHalalAnimationPrompt(
    "A woman with smiling eyes, nose and mouth playing a guitar next to a cat and birds, музикална жена с очи и куче",
    { surface: "video", aspectRatio: "9:16" },
  );
  assert(dirtyBuilt.removedForbiddenTerms.length >= 6, "Must strip forbidden terms from dirty prompt");
  const dirtyCompliance = validateSalafiPromptCompliance(dirtyBuilt);
  assert(dirtyCompliance.compliant, `Sanitized dirty prompt must be compliant: ${dirtyCompliance.violations.join("; ")}`);
  assert(!dirtyBuilt.isSymbolicOnly, "Regular sanitized believer scene should stay faceless believer mode");
  assert(/zero eyes/i.test(dirtyBuilt.finalPrompt), "Must inject ZERO eyes");
  assert(/zero nose/i.test(dirtyBuilt.finalPrompt), "Must inject ZERO nose");
  assert(/zero mouth/i.test(dirtyBuilt.finalPrompt), "Must inject ZERO mouth");
  assert(/zero facial features/i.test(dirtyBuilt.finalPrompt), "Must inject ZERO facial features");

  // Raw non-compliant string MUST fail validation
  const rawViolation = validateSalafiPromptCompliance(
    "Photorealistic portrait of a woman with bright eyes playing a guitar next to a dog",
  );
  assert.strictEqual(rawViolation.compliant, false, "Raw non-Halal prompt MUST fail compliance validator");
  assert(rawViolation.violations.length >= 3, "Must report multiple violations on raw non-Halal prompt");

  // Strict Prophet & Angel BG + EN auto-symbolic 0-human override
  const sacredCases = [
    "Пророкът Мухаммед ﷺ дава наставление в джамията",
    "Аюб прояви огромно търпение при изпитанието",
    "Сулейман и знанието на сърцето",
    "Ангелът Джибрил донесе откровението",
    "Меляикета записват добрите дела",
    "Пратеникът с.а.с. каза за милостинята",
    "Prophet Musa walking toward the mountain",
    "Prophet Ayyub and patience in hardship",
    "Ayub trusting Allah",
    "Angel Gabriel descending with light",
  ];
  for (const sc of sacredCases) {
    const det = detectSacredNonDepictableEntities(sc);
    assert(det.triggered, `Sacred detection MUST trigger for: "${sc}"`);
    const built = buildSalafiHalalAnimationPrompt(sc, { surface: "video" });
    assert.strictEqual(built.isSymbolicOnly, true, `MUST switch to 0-human symbolic mode for: "${sc}"`);
    assert(
      !/male character|wearing a crisp white kufi/i.test(built.finalPrompt),
      `Human character clause MUST NOT leak into sacred prompt for: "${sc}"`,
    );
    const comp = validateSalafiPromptCompliance(built);
    assert(comp.compliant && comp.isSymbolicOnly, `Sacred prompt must pass symbolic compliance for "${sc}"`);
  }
  console.log(`✔ 2. Salafi Halal Faceless Lock, dirty-input sanitization & ${sacredCases.length} BG/EN Prophet/Angel 0-human overrides verified!`);

  // ==========================================================================
  // PART 3: PLATFORM AUTH, MOCKED CLIENT, SERVER AUDIO LOCK, GALLERY & ROUTES
  // ==========================================================================
  assert.strictEqual(normalizeHiggsfieldKeyPair("my_id", "my_secret"), "my_id:my_secret");
  assert.strictEqual(normalizeHiggsfieldKeyPair("my_id:my_secret"), "my_id:my_secret");
  assert.strictEqual(toHiggsfieldAuthorizationHeader("my_id:my_secret"), "Key my_id:my_secret");
  assert.throws(() => normalizeHiggsfieldKeyPair("missing_secret_only"));
  assert.strictEqual(isValidPlatformModelPath("kling-video/v3.0/pro/text-to-video"), true);
  assert.strictEqual(isValidPlatformModelPath("../etc/passwd"), false);

  // Verify all TanStack Start server functions are exported
  for (const [name, fn] of Object.entries({
    getOpenHiggsfieldConfigStatus,
    saveOpenHiggsfieldConfig,
    clearOpenHiggsfieldConfig,
    testOpenHiggsfieldConnection,
    listOpenHiggsfieldGallery,
    submitOpenHiggsfieldGeneration,
    pollOpenHiggsfieldStatuses,
    toggleOpenHiggsfieldFavorite,
    deleteOpenHiggsfieldItem,
    getOpenHiggsfieldMediaData,
  })) {
    assert(typeof fn === "function", `Server function ${name} must be exported`);
  }

  // Test mocked wide-trace/open-higgsfield platform client protocol
  const capturedCalls: Array<{ url: string; method: string; auth: string | null; body?: any }> = [];
  const mockFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const urlStr = String(url);
    const method = init?.method ?? "GET";
    const headers = new Headers(init?.headers);
    const body = typeof init?.body === "string" ? JSON.parse(init.body) : undefined;
    capturedCalls.push({ url: urlStr, method, auth: headers.get("Authorization"), body });

    if (method === "POST") {
      return new Response(
        JSON.stringify({
          status: "queued",
          request_id: "hf_verify_req_001",
          status_url: "https://platform.higgsfield.ai/requests/hf_verify_req_001/status",
          cancel_url: "https://platform.higgsfield.ai/requests/hf_verify_req_001/cancel",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }
    return new Response(
      JSON.stringify({
        status: "completed",
        request_id: "hf_verify_req_001",
        video: { url: "https://cdn.example.com/halal_tanzil.mp4" },
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  }) as typeof fetch;

  const client = createOpenHiggsfieldPlatformClient({
    apiKey: "test_key_id:test_key_secret",
    baseUrl: "https://platform.higgsfield.ai",
    fetchImpl: mockFetch,
  });
  const queued = await client.submit("kling-video/v3.0/pro/text-to-video", { prompt: "halal test", sound: "off" });
  assert.strictEqual(queued.requestId, "hf_verify_req_001");
  const polled = await client.status("hf_verify_req_001");
  assert.strictEqual(polled.status, "completed");
  assert.strictEqual(polled.video?.url, "https://cdn.example.com/halal_tanzil.mp4");
  assert.strictEqual(capturedCalls[0]?.auth, "Key test_key_id:test_key_secret");
  assert.strictEqual(capturedCalls[0]?.url, "https://platform.higgsfield.ai/kling-video/v3.0/pro/text-to-video");
  assert.strictEqual(capturedCalls[1]?.url, "https://platform.higgsfield.ai/requests/hf_verify_req_001/status");

  // Test end-to-end submit (with server-side audio-off lock) -> gallery persist -> poll -> favorite -> delete cleanup!
  const originalFetch = globalThis.fetch;
  let createdTestId: string | null = null;
  try {
    globalThis.fetch = mockFetch;
    const submitted = await submitOpenHiggsfieldGenerationDirect({
      modelId: "kling-3-pro",
      prompt: "Two brothers reconciling at sunset in a flat 2D vector city",
      settings: { sound: true, duration: 5, aspectRatio: "9:16" }, // Attempt to turn sound ON — server MUST force OFF!
      transientApiKey: "verify_id",
      transientApiSecret: "verify_secret",
    });
    createdTestId = submitted.id;
    assert.strictEqual(submitted.providerUsed, "higgsfield");
    assert.strictEqual(submitted.settings.sound, false, "Server MUST enforce Halal audio-off lock!");
    assert.strictEqual(capturedCalls[2]?.body?.sound, "off", "Outbound Higgsfield request MUST send sound='off'");

    // Confirm persisted in ~/.islamicreels_jobs/open_higgsfield_gallery.json
    const listBefore = await listOpenHiggsfieldGalleryDirect({ includeDataUrls: false });
    assert(listBefore.some((x) => x.id === submitted.id), "Submitted item must persist in local gallery JSON");

    // Poll status to completion
    const pollRes = await pollOpenHiggsfieldStatusesDirect({
      requestIds: [submitted.requestId],
      transientApiKey: "verify_id",
      transientApiSecret: "verify_secret",
      fetchImpl: mockFetch,
    });
    assert.strictEqual(pollRes[0]?.status, "completed");
    assert.strictEqual(pollRes[0]?.mediaUrls?.[0], "https://cdn.example.com/halal_tanzil.mp4");

    // Toggle favorite
    const favItem = await toggleOpenHiggsfieldFavoriteDirect(submitted.id);
    assert.strictEqual(favItem?.favorite, true, "Favorite toggle must persist");

    // Delete & confirm clean removal
    const del = await deleteOpenHiggsfieldItemDirect(submitted.id);
    assert.strictEqual(del.deleted, true);
    createdTestId = null;

    const listAfter = await listOpenHiggsfieldGalleryDirect({ includeDataUrls: false });
    assert(!listAfter.some((x) => x.id === submitted.id), "Deleted item must be cleanly removed from gallery JSON");
  } finally {
    globalThis.fetch = originalFetch;
    if (createdTestId) {
      await deleteOpenHiggsfieldItemDirect(createdTestId).catch(() => {});
    }
  }

  // Verify config status helper does not throw and never leaks raw secrets
  const cfgStatus = await getOpenHiggsfieldConfigStatusDirect();
  assert(typeof cfgStatus.activeProviderSummary === "string" && cfgStatus.activeProviderSummary.length > 0);

  // Verify UI & TanStack Router route wiring on disk
  const appRouteSrc = fs.readFileSync(path.resolve(process.cwd(), "src/routes/_app/route.tsx"), "utf8");
  const routeTreeSrc = fs.readFileSync(path.resolve(process.cwd(), "src/routeTree.gen.ts"), "utf8");
  assert(appRouteSrc.includes('to="/higgsfield"'), "Sidebar/header nav in src/routes/_app/route.tsx MUST link to /higgsfield");
  assert(fs.existsSync(path.resolve(process.cwd(), "src/routes/_app/higgsfield.tsx")), "src/routes/_app/higgsfield.tsx must exist");
  assert(fs.existsSync(path.resolve(process.cwd(), "src/components/OpenHiggsfieldStudio.tsx")), "OpenHiggsfieldStudio.tsx must exist");
  assert(routeTreeSrc.includes("/_app/higgsfield"), "src/routeTree.gen.ts MUST register /_app/higgsfield");
  console.log("✔ 3. Open-Higgsfield API client, server audio-off lock, gallery persistence, & /higgsfield route wiring verified!");

  // ==========================================================================
  // PART 4: TANZIL (`@tanzil_quran`) 8 VECTOR WORLDS, CHARACTERS & HUD WIDGETS
  // ==========================================================================
  assert.strictEqual(ALL_TANZIL_WORLDS.length, 8, "Must expose all 8 Tanzil worlds");

  const worldSemanticChecks: Array<{ text: string; expected: TanzilWorldId }> = [
    { text: "Не си говорите с брат си? Помири се.", expected: "tanzil_sunset_city" },
    { text: "Мислиш се за щедър? Дай садака и монети.", expected: "tanzil_palm_courtyard" },
    { text: "Умар даде милостиня и наградата за бедни расте с радост.", expected: "tanzil_palm_courtyard" },
    { text: "Съгрешил си твърде много в пустинята до кладенец.", expected: "tanzil_desert_well" },
    { text: "Мислиш ли че огънят на ада е червен?", expected: "tanzil_layered_flames" },
    { text: "Дуа при излизане от дома и вратата.", expected: "tanzil_home_doorway" },
    { text: "Провери ноктите и направи абдест.", expected: "tanzil_teal_counter_room" },
    { text: "Нощен намаз и суджуд в джамията.", expected: "tanzil_night_masjid" },
    { text: "Голяма скала затвори входа на пещерата.", expected: "tanzil_boulder_cave" },
  ];
  for (const tc of worldSemanticChecks) {
    const picked = pickTanzilWorldForScene({ spokenText: tc.text });
    assert.strictEqual(picked, tc.expected, `World mismatch for "${tc.text}": expected ${tc.expected}, got ${picked}`);
  }

  // Render all 8 Tanzil vector worlds on real 1080x1920 Canvas & assert visual richness + animation motion
  const { createCanvas, loadImage } = await import("@napi-rs/canvas");
  const canvas = createCanvas(1080, 1920);
  const ctx = canvas.getContext("2d");

  const animatedBackdropWorlds = new Set<TanzilWorldId>([
    "tanzil_sunset_city",
    "tanzil_palm_courtyard",
    "tanzil_desert_well",
    "tanzil_layered_flames",
    "tanzil_home_doorway",
    "tanzil_night_masjid",
    "tanzil_boulder_cave",
  ]);

  for (const worldId of ALL_TANZIL_WORLDS) {
    ctx.clearRect(0, 0, 1080, 1920);
    drawTanzilVectorWorld(ctx, worldId, 0.25, 0.08);
    const frameA = Buffer.from(canvas.data());

    ctx.clearRect(0, 0, 1080, 1920);
    drawTanzilVectorWorld(ctx, worldId, 3.6, 0.92);
    const frameB = Buffer.from(canvas.data());

    let nonEmpty = 0;
    let changed = 0;
    for (let y = 300; y < 1200; y += 10) {
      for (let x = 80; x < 1000; x += 10) {
        const idx = (y * 1080 + x) * 4;
        if (frameA[idx + 3] > 200) nonEmpty++;
        const diff =
          Math.abs(frameA[idx] - frameB[idx]) +
          Math.abs(frameA[idx + 1] - frameB[idx + 1]) +
          Math.abs(frameA[idx + 2] - frameB[idx + 2]);
        if (diff > 4) changed++;
      }
    }
    assert(nonEmpty > 5000, `World ${worldId} rendered too few opaque pixels (${nonEmpty})`);
    if (animatedBackdropWorlds.has(worldId)) {
      assert(changed >= 15, `World ${worldId} appears static between t=0.25s and t=3.6s (${changed} changed samples)`);
    }
  }

  // Render all 5 Tanzil faceless character thobe variants (side + frontFacing)
  const thobeVariants = Object.keys(TANZIL_THOBE_PALETTES) as TanzilThobeVariant[];
  assert.strictEqual(thobeVariants.length, 5, "Expected 5 Tanzil thobe variants");
  for (const variant of thobeVariants) {
    for (const frontFacing of [false, true]) {
      ctx.clearRect(0, 0, 1080, 1920);
      const sk = computeSkeleton(540, 1134, 1.15, 1, POSE_STAND_IDLE);
      drawTanzilFacelessCharacter(ctx, {
        sk,
        rig: POSE_STAND_IDLE,
        x: 540,
        groundY: 1134,
        scale: 1.15,
        facing: 1,
        thobeVariant: variant,
        frontFacing,
      });
      const raw = Buffer.from(canvas.data());
      let opaque = 0;
      for (let y = 780; y < 1160; y += 8) {
        for (let x = 440; x < 640; x += 8) {
          if (raw[(y * 1080 + x) * 4 + 3] > 180) opaque++;
        }
      }
      assert(opaque >= 80, `Character ${variant} (frontFacing=${frontFacing}) rendered too few pixels (${opaque})`);
    }
  }

  // Smoke-test all 5 Tanzil HUD widgets directly
  ctx.clearRect(0, 0, 1080, 1920);
  drawTanzilConflictBurst(ctx, 540, 820, 0.9, 1.5, 1);
  drawTanzilGenerosityMeterAndCoins(ctx, { cx: 540, groundY: 1134, p: 0.75, localT: 2.0 });
  drawTanzilDoorwayBarrier(ctx, { hingeX: 350, hingeY: 960, liftProgress: 0.35 });
  drawTanzilFlipCounter(ctx, { cx: 540, cy: 620, label: "DAYS", value: 8, flipPhase: 0.4 });
  drawTanzilFloatingShelfProps(ctx, 540, 800, 1);
  drawTanzilBold2ColorHeadline(ctx, {
    headlineTop: "NOT",
    headlineAccent: "TALKING?",
    subLabel: "BROTHERHOOD",
    cx: 540,
    topY: 310,
    worldId: "tanzil_sunset_city",
    localT: 1.2,
    sceneAlpha: 1,
    preferSingleLine: true,
  });

  // Verify Prophet & Angel 0-human symbolic safety in BOTH Bulgarian & English inside Tanzil storyboard & animator
  const prophetBgAction = resolveRealActionForScene({
    spokenText: "Пророкът Аюб търпеше с вяра и Аллах му даде извор.",
    titleText: "Историята на пророка Аюб",
  });
  const prophetEnAction = resolveRealActionForScene({
    spokenText: "Prophet Musa trusted Allah at the sea.",
  });
  const angelEnAction = resolveRealActionForScene({
    spokenText: "Angel Jibril descended with the revelation of the Quran.",
  });
  assert(requiresSymbolicOnlyAction("Prophet Muhammad ﷺ taught mercy"), "EN Prophet must require symbolic-only");
  assert(isSymbolicAction(prophetBgAction), `BG Prophet action must be symbolic, got ${prophetBgAction}`);
  assert(isSymbolicAction(prophetEnAction), `EN Prophet action must be symbolic, got ${prophetEnAction}`);
  assert(isSymbolicAction(angelEnAction), `EN Angel action must be symbolic, got ${angelEnAction}`);

  const symbolicPlan = await planSalafiMotionStoryboard({
    segments: [{ text: "Ангелът Джибрил донесе откровението на Корана.", duration: 4 }],
    totalDurationSec: 4,
    title: "Откровението на Корана",
    skipAi: true,
  });
  assert.strictEqual(symbolicPlan.artEngine, "tanzil_vector", "Default artEngine must be tanzil_vector");
  assert(isSymbolicAction(symbolicPlan.scenes[0]!.realAction!), "Storyboard Prophet/Angel beat must be 0-human symbolic");

  // Verify full motion-graphics-renderer Tanzil pipeline & pixel motion progression
  const motionTestPlan: MotionStoryboardPlan = {
    paletteId: "midnight_sapphire",
    palette: MOTION_PALETTES.midnight_sapphire,
    artEngine: "tanzil_vector",
    totalDurationSec: 4,
    scenes: [
      {
        index: 0,
        startSec: 0,
        endSec: 4,
        durationSec: 4,
        template: "cinematic_ai_scene",
        realAction: "reconcile_two_brothers",
        tanzilWorld: "tanzil_sunset_city",
        headlineTop: "НЕ СИ",
        headlineAccent: "ГОВОРИТЕ?",
        subLabel: "ПОМИРЕНИЕ",
        spokenText: "Помири се с брат си.",
      },
    ],
  };
  const pngStart = await renderMotionFrameToPngBuffer(motionTestPlan, 0.45);
  const pngEnd = await renderMotionFrameToPngBuffer(motionTestPlan, 3.55);
  assert(pngStart.length > 40_000 && pngEnd.length > 40_000, "Rendered Tanzil frames must be high-res PNGs");
  assert(!pngStart.equals(pngEnd), "Tanzil rendered frames must visibly animate across time");

  // Confirm renderRealActionScene directly uses Tanzil mode cleanly
  ctx.clearRect(0, 0, 1080, 1920);
  renderRealActionScene(ctx, {
    action: "give_sadaqah",
    p: 0.65,
    localT: 2.2,
    voiceEnergy: 0.7,
    palette: MOTION_PALETTES.midnight_sapphire,
    sceneAlpha: 1,
    characterStyle: "tanzil_vector",
    tanzilWorld: "tanzil_palm_courtyard",
  });
  console.log("✔ 4. All 8 Tanzil vector worlds, 5 thobe variants (side + front), HUD widgets, pixel motion & Prophet/Angel safety verified!");

  // ==========================================================================
  // PART 5: OPTIONAL FRESH 3x3 VERIFICATION CONTACT SHEET EXPORT
  // ==========================================================================
  if (process.env.VERIFIER_SHEET_OUT) {
    const outPath = process.env.VERIFIER_SHEET_OUT;
    fs.mkdirSync(path.dirname(outPath), { recursive: true });

    const cells: Array<{
      world: TanzilWorldId;
      action: RealActionId;
      top: string;
      accent: string;
      sub: string;
      t: number;
      leftLabel?: string;
      rightLabel?: string;
    }> = [
      {
        world: "tanzil_sunset_city",
        action: "reconcile_two_brothers",
        top: "НЕ СИ",
        accent: "ГОВОРИТЕ?",
        sub: "ПОМИРЕНИЕ И БРАТСТВО",
        t: 0.52,
      },
      {
        world: "tanzil_palm_courtyard",
        action: "give_sadaqah",
        top: "МИСЛИШ СЕ ЗА",
        accent: "ЩЕДЪР?",
        sub: "САДАКА И БАРАКА",
        t: 2.6,
        leftLabel: "ДАРЕНИЕ",
        rightLabel: "БАРАКА",
      },
      {
        world: "tanzil_desert_well",
        action: "carry_burden_to_relief",
        top: "СЪГРЕШИЛ СИ",
        accent: "ТВЪРДЕ МНОГО?",
        sub: "ВРАТАТА НА ТАУБА",
        t: 1.25,
      },
      {
        world: "tanzil_home_doorway",
        action: "unlock_open_door",
        top: "ДУА ПРИ",
        accent: "ИЗЛИЗАНЕ ОТ ДОМА",
        sub: "ЗАЩИТА ОТ АЛЛАХ",
        t: 1.5,
      },
      {
        world: "tanzil_teal_counter_room",
        action: "perform_wudu_wash",
        top: "ПРОВЕРИ",
        accent: "ЧИСТОТАТА СИ",
        sub: "АБДЕСТ И СУННА",
        t: 2.2,
      },
      {
        world: "tanzil_night_masjid",
        action: "pray_salah_sujood",
        top: "ПОКОЙ В",
        accent: "СУДЖУДА",
        sub: "НОЩЕН НАМАЗ",
        t: 2.8,
      },
      {
        world: "tanzil_layered_flames",
        action: "calm_anger_breathe",
        top: "СДЪРЖИ",
        accent: "ГНЕВА СИ",
        sub: "ПРЕДУПРЕЖДЕНИЕ",
        t: 1.1,
      },
      {
        world: "tanzil_boulder_cave",
        action: "break_sin_chains",
        top: "СКАЛАТА СЕ",
        accent: "ОТМЕСТВА",
        sub: "ИСКРЕНО ПОКАЯНИЕ",
        t: 2.4,
      },
      {
        world: "tanzil_desert_well",
        action: "symbolic_storm_to_sunlight",
        top: "ПРОРОКЪТ АЮБ",
        accent: "ТЪРПЕНИЕ (0 ХОРА)",
        sub: "СИМВОЛИЧНА СЦЕНА",
        t: 2.7,
      },
    ];

    const cellW = 360;
    const cellH = 640;
    const cols = 3;
    const rows = 3;
    const sheet = createCanvas(cellW * cols, cellH * rows);
    const sctx = sheet.getContext("2d");
    sctx.fillStyle = "#080A0F";
    sctx.fillRect(0, 0, sheet.width, sheet.height);

    for (let i = 0; i < cells.length; i++) {
      const c = cells[i]!;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const plan: MotionStoryboardPlan = {
        paletteId: "midnight_sapphire",
        palette: MOTION_PALETTES.midnight_sapphire,
        artEngine: "tanzil_vector",
        totalDurationSec: 4,
        scenes: [
          {
            index: 0,
            startSec: 0,
            endSec: 4,
            durationSec: 4,
            template: "cinematic_ai_scene",
            realAction: c.action,
            tanzilWorld: c.world,
            headlineTop: c.top,
            headlineAccent: c.accent,
            subLabel: c.sub,
            leftLabel: c.leftLabel,
            rightLabel: c.rightLabel,
            spokenText: c.top + " " + c.accent,
          },
        ],
      };
      const buf = await renderMotionFrameToPngBuffer(plan, c.t);
      const img = await loadImage(buf);
      sctx.drawImage(img, col * cellW, row * cellH, cellW, cellH);

      // Subtle clean cell divider border
      sctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
      sctx.lineWidth = 2;
      sctx.strokeRect(col * cellW + 1, row * cellH + 1, cellW - 2, cellH - 2);
    }

    fs.writeFileSync(outPath, sheet.toBuffer("image/png"));
    console.log(`✔ 5. Saved independent 3x3 verification contact sheet -> ${outPath}`);
  }

  console.log("✔ ALL OPEN-HIGGSFIELD + TANZIL VECTOR VERIFICATION TESTS PASSED!");
}

main().catch((err) => {
  console.error("VERIFIER SUITE FAILED:", err);
  process.exit(1);
});
