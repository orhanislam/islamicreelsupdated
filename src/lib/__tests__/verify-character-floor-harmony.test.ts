import assert from "assert";
import { execFileSync, spawnSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import {
  ALL_BLENDER_3D_STORY_SCENES,
  ARCHITECTURAL_COURTYARD_STORY_SCENES,
  isExplicitArkSceneText,
  isExplicitCaveSceneText,
  isExplicitPartingSeaSceneText,
  pickBlender3DStorySceneForText,
  sanitizeBlender3DStorySceneChoice,
  type Blender3DStorySceneId,
} from "../meshy-3d-catalog";
import {
  buildDeterministicFallbackPrompt,
  type LiveSentenceInput,
} from "../live-animation-agents";
import {
  BLENDER_STORY_CACHE_SALT,
  BLENDER_WORLD_CACHE_SUBDIR,
  checkBlender4AvailabilityDirect,
  type Blender3DAssetBundle,
} from "../blender-3d-bridge";
import {
  MOTION_PALETTES,
  planSalafiMotionStoryboard,
  type MotionStoryboardPlan,
} from "../motion-graphics-director";
import { renderMotionFrameToPngBuffer } from "../motion-graphics-renderer";

function resolvePythonCommand(): string | null {
  for (const cmd of ["python", "python3", "py"]) {
    try {
      const res = spawnSync(cmd, ["--version"], { encoding: "utf-8", timeout: 5000 });
      if (res.status === 0) return cmd;
    } catch {
      // try next
    }
  }
  return null;
}

async function main() {
  console.log("=== Running 3D Stage Floor & 2D Character Harmony Verification Suite ===");

  const repoRoot = process.cwd();
  const storyPyPath = path.resolve(repoRoot, "scripts", "blender_3d_story_animator.py");
  const studioPyPath = path.resolve(repoRoot, "scripts", "blender_3d_studio.py");
  const bridgeTsPath = path.resolve(repoRoot, "src", "lib", "blender-3d-bridge.ts");
  const rendererTsPath = path.resolve(repoRoot, "src", "lib", "motion-graphics-renderer.ts");

  assert(fs.existsSync(storyPyPath), "scripts/blender_3d_story_animator.py must exist");
  assert(fs.existsSync(studioPyPath), "scripts/blender_3d_studio.py must exist");

  const storyPySrc = fs.readFileSync(storyPyPath, "utf-8");
  const studioPySrc = fs.readFileSync(studioPyPath, "utf-8");
  const bridgeTsSrc = fs.readFileSync(bridgeTsPath, "utf-8");
  const rendererTsSrc = fs.readFileSync(rendererTsPath, "utf-8");

  // =========================================================================
  // 1. PYTHON SYNTAX & AST/SOURCE AUDIT
  // =========================================================================
  const pyCmd = resolvePythonCommand();
  assert(pyCmd, "Python interpreter (python / py) must be available for py_compile & AST audit");

  execFileSync(pyCmd, ["-m", "py_compile", storyPyPath, studioPyPath], {
    stdio: "pipe",
    timeout: 15000,
  });
  console.log(`✔ 1a. Python syntax check (py_compile via '${pyCmd}') passed on both Blender scripts!`);

  // Deep Python AST audit of PBRFloor, story_ark_waves_tawakkul, make_water_mat, and all 24 story scenes
  const pyAstAuditScript = `
import ast, json, sys

story_path, studio_path = sys.argv[1], sys.argv[2]
with open(story_path, "r", encoding="utf-8") as f:
    story_tree = ast.parse(f.read(), filename=story_path)
with open(studio_path, "r", encoding="utf-8") as f:
    studio_tree = ast.parse(f.read(), filename=studio_path)

report = {
    "paletteFloorsMax": 0.0,
    "studioPaletteFloorsMax": 0.0,
    "pbrFloorNormalStrength": None,
    "pbrFloorBumpStrength": None,
    "pbrFloorBoxScale": None,
    "pbrFloorTintFac": None,
    "warmSandstoneMax": None,
    "desertDunesMax": None,
    "storyBranchesChecked": 0,
    "storyBranchesMissingMarbleFloor": [],
    "studioWorldsChecked": 0,
    "studioWorldsMissingFloorGrid": [],
    "arkMarbleFloorYEnd": None,
}

# 1. Inspect PALETTE_PRESETS in blender_3d_story_animator.py
for node in story_tree.body:
    if isinstance(node, ast.Assign):
        for t in node.targets:
            if isinstance(t, ast.Name) and t.id == "PALETTE_PRESETS":
                pal_dict = ast.literal_eval(node.value)
                for p_name, p_vals in pal_dict.items():
                    fl = p_vals.get("floor", (0, 0, 0))
                    report["paletteFloorsMax"] = max(report["paletteFloorsMax"], max(fl))

# 2. Inspect PALETTE_3D_PRESETS in blender_3d_studio.py
for node in studio_tree.body:
    if isinstance(node, ast.Assign):
        for t in node.targets:
            if isinstance(t, ast.Name) and t.id == "PALETTE_3D_PRESETS":
                pal_dict = ast.literal_eval(node.value)
                for p_name, p_vals in pal_dict.items():
                    fl = p_vals.get("floor", (0, 0, 0))
                    report["studioPaletteFloorsMax"] = max(report["studioPaletteFloorsMax"], max(fl))

# 3. Inspect build_and_render_story_scene in blender_3d_story_animator.py
for node in story_tree.body:
    if isinstance(node, ast.FunctionDef) and node.name == "build_and_render_story_scene":
        for sub in ast.walk(node):
            # PBRFloor call
            if isinstance(sub, ast.Call) and isinstance(sub.func, ast.Name) and sub.func.id == "make_pbr_polyhaven_or_procedural_mat":
                if sub.args and isinstance(sub.args[0], ast.Constant) and sub.args[0].value == "PBRFloor":
                    for kw in sub.keywords:
                        if kw.arg == "normal_strength":
                            report["pbrFloorNormalStrength"] = ast.literal_eval(kw.value)
                        elif kw.arg == "box_scale":
                            report["pbrFloorBoxScale"] = ast.literal_eval(kw.value)
                        elif kw.arg == "tint_fac":
                            report["pbrFloorTintFac"] = ast.literal_eval(kw.value)
                    if len(sub.args) >= 3 and isinstance(sub.args[2], ast.Call):
                        for kw2 in sub.args[2].keywords:
                            if kw2.arg == "bump_strength":
                                report["pbrFloorBumpStrength"] = ast.literal_eval(kw2.value)
            # floor_style overrides
            if isinstance(sub, ast.If) and isinstance(sub.test, ast.Compare):
                if isinstance(sub.test.left, ast.Name) and sub.test.left.id == "floor_style":
                    if sub.test.comparators and isinstance(sub.test.comparators[0], ast.Constant):
                        fs_name = sub.test.comparators[0].value
                        for stmt in sub.body:
                            if isinstance(stmt, ast.Assign) and isinstance(stmt.value, ast.Tuple):
                                for tgt in stmt.targets:
                                    if isinstance(tgt, ast.Subscript):
                                        vals = ast.literal_eval(stmt.value)
                                        if fs_name == "warm_sandstone":
                                            report["warmSandstoneMax"] = max(vals)
                                        elif fs_name == "desert_dunes":
                                            report["desertDunesMax"] = max(vals)

        # Find the main story_id if/elif/else chain
        for stmt in node.body:
            if isinstance(stmt, ast.If):
                # Check if condition mentions story_id
                src_seg = ast.dump(stmt.test)
                if "story_id" in src_seg:
                    cur = stmt
                    while True:
                        report["storyBranchesChecked"] += 1
                        calls = [
                            c.func.id for c in ast.walk(ast.Module(body=cur.body, type_ignores=[]))
                            if isinstance(c, ast.Call) and isinstance(c.func, ast.Name)
                        ]
                        branch_label = ast.unparse(cur.test) if hasattr(ast, "unparse") else f"branch_{report['storyBranchesChecked']}"
                        if "add_marble_floor" not in calls and "add_foreground_stage_floor" not in calls:
                            report["storyBranchesMissingMarbleFloor"].append(branch_label)
                        if "story_ark_waves_tawakkul" in branch_label:
                            for c in ast.walk(ast.Module(body=cur.body, type_ignores=[])):
                                if isinstance(c, ast.Call) and isinstance(c.func, ast.Name) and c.func.id == "add_marble_floor":
                                    for kw in c.keywords:
                                        if kw.arg == "y_end":
                                            report["arkMarbleFloorYEnd"] = ast.literal_eval(kw.value)
                        if len(cur.orelse) == 1 and isinstance(cur.orelse[0], ast.If):
                            cur = cur.orelse[0]
                        else:
                            if cur.orelse:
                                report["storyBranchesChecked"] += 1
                                else_calls = [
                                    c.func.id for c in ast.walk(ast.Module(body=cur.orelse, type_ignores=[]))
                                    if isinstance(c, ast.Call) and isinstance(c.func, ast.Name)
                                ]
                                if "add_marble_floor" not in else_calls and "add_foreground_stage_floor" not in else_calls:
                                    report["storyBranchesMissingMarbleFloor"].append("else_default")
                            break

# 4. Inspect render_3d_world in blender_3d_studio.py
for node in studio_tree.body:
    if isinstance(node, ast.FunctionDef) and node.name == "render_3d_world":
        for stmt in node.body:
            if isinstance(stmt, ast.If) and "world_id" in ast.dump(stmt.test):
                cur = stmt
                while True:
                    report["studioWorldsChecked"] += 1
                    calls = [
                        c.func.id for c in ast.walk(ast.Module(body=cur.body, type_ignores=[]))
                        if isinstance(c, ast.Call) and isinstance(c.func, ast.Name)
                    ]
                    if "build_marble_floor_grid" not in calls:
                        report["studioWorldsMissingFloorGrid"].append(f"world_branch_{report['studioWorldsChecked']}")
                    if len(cur.orelse) == 1 and isinstance(cur.orelse[0], ast.If):
                        cur = cur.orelse[0]
                    else:
                        if cur.orelse:
                            report["studioWorldsChecked"] += 1
                            else_calls = [
                                c.func.id for c in ast.walk(ast.Module(body=cur.orelse, type_ignores=[]))
                                if isinstance(c, ast.Call) and isinstance(c.func, ast.Name)
                            ]
                            if "build_marble_floor_grid" not in else_calls:
                                report["studioWorldsMissingFloorGrid"].append("else_mosque_courtyard_3d")
                        break

print(json.dumps(report))
`;

  const astRaw = execFileSync(pyCmd, ["-c", pyAstAuditScript, storyPyPath, studioPyPath], {
    encoding: "utf-8",
    timeout: 15000,
  });
  const astReport = JSON.parse(astRaw.trim());

  // 1a-i: PBRFloor smoothness & dark-luxury honed values
  assert(
    typeof astReport.pbrFloorNormalStrength === "number" && astReport.pbrFloorNormalStrength <= 0.15,
    `PBRFloor normal_strength must be <= 0.15, got ${astReport.pbrFloorNormalStrength}`,
  );
  assert(
    typeof astReport.pbrFloorBumpStrength === "number" && astReport.pbrFloorBumpStrength <= 0.05,
    `PBRFloor procedural bump_strength must be <= 0.05, got ${astReport.pbrFloorBumpStrength}`,
  );
  assert(
    typeof astReport.pbrFloorTintFac === "number" && astReport.pbrFloorTintFac >= 0.8,
    `PBRFloor tint_fac must be >= 0.80 to prevent washed-out rocky textures, got ${astReport.pbrFloorTintFac}`,
  );
  assert(
    astReport.paletteFloorsMax <= 0.08,
    `All PALETTE_PRESETS floor RGB channels must stay dark honed (<= 0.08), got ${astReport.paletteFloorsMax}`,
  );
  assert(
    astReport.studioPaletteFloorsMax <= 0.08,
    `All PALETTE_3D_PRESETS floor RGB channels in studio must stay dark honed (<= 0.08), got ${astReport.studioPaletteFloorsMax}`,
  );
  assert(
    typeof astReport.warmSandstoneMax === "number" && astReport.warmSandstoneMax <= 0.08,
    `warm_sandstone floor must be dark-luxury honed travertine (<= 0.08, no 0.28 beige), got ${astReport.warmSandstoneMax}`,
  );
  assert(
    typeof astReport.desertDunesMax === "number" && astReport.desertDunesMax <= 0.08,
    `desert_dunes floor must be dark-luxury honed limestone (<= 0.08, no 0.28 beige), got ${astReport.desertDunesMax}`,
  );
  assert(
    !storyPySrc.includes('pal["floor"] = (0.28') && !storyPySrc.includes("0.28, 0.22"),
    "Washed-out 0.28 beige sandstone floor override must not exist in blender_3d_story_animator.py",
  );

  // 1a-ii: All story scene branches + all 5 static studio worlds use smooth continuous perspective-inlaid stage floor
  assert(
    astReport.storyBranchesChecked >= 17,
    `Expected >= 17 story_id branches covering all 24 scenes, inspected ${astReport.storyBranchesChecked}`,
  );
  assert.deepStrictEqual(
    astReport.storyBranchesMissingMarbleFloor,
    [],
    `Every story scene branch MUST call add_marble_floor / add_foreground_stage_floor! Missing: ${astReport.storyBranchesMissingMarbleFloor.join(", ")}`,
  );
  assert.strictEqual(
    astReport.studioWorldsChecked,
    5,
    `Expected 5 static fallback 3D world branches in blender_3d_studio.py, got ${astReport.studioWorldsChecked}`,
  );
  assert.deepStrictEqual(
    astReport.studioWorldsMissingFloorGrid,
    [],
    `Every static 3D world must call build_marble_floor_grid! Missing: ${astReport.studioWorldsMissingFloorGrid.join(", ")}`,
  );
  assert(
    storyPySrc.includes("def add_marble_floor(y_end=None):") &&
      storyPySrc.includes("add_foreground_stage_floor(scene, mat_floor, mat_gold, with_tile_inlays=True, y_end=y_end)"),
    "add_marble_floor must delegate to add_foreground_stage_floor(..., with_tile_inlays=True)",
  );

  // 1a-iii: story_ark_waves_tawakkul specific geometry & dark ocean water checks
  const arkBlockStart = storyPySrc.indexOf('elif story_id == "story_ark_waves_tawakkul":');
  const arkBlockEnd = storyPySrc.indexOf('elif story_id == "story_desert_well_oasis":');
  assert(arkBlockStart > 0 && arkBlockEnd > arkBlockStart, "Must locate story_ark_waves_tawakkul block");
  const arkBlock = storyPySrc.slice(arkBlockStart, arkBlockEnd);

  assert(
    typeof astReport.arkMarbleFloorYEnd === "number" && astReport.arkMarbleFloorYEnd >= 7.4,
    `story_ark_waves_tawakkul promenade y_end must extend >= 7.4m behind characters, got ${astReport.arkMarbleFloorYEnd}`,
  );
  assert(
    !arkBlock.includes("4.55"),
    "story_ark_waves_tawakkul must NOT contain the old ankle-slicing y=4.55m pier/coping seam!",
  );
  assert(
    arkBlock.includes("7.65") && arkBlock.includes("size=33.6, location=(0.0, 24.5, -0.22)"),
    "story_ark_waves_tawakkul must place parapet at y=7.65m and sea grid starting at y=7.7m (24.5 - 33.6/2)",
  );
  assert(
    arkBlock.includes("calm_sea_specular_reflections()") && arkBlock.includes("build_sculpted_ark_3d"),
    "story_ark_waves_tawakkul must calm glossy sea reflections and use sculpted curved ark at y=12.2m",
  );
  assert(
    storyPySrc.includes('bsdf.inputs["Roughness"].default_value = 0.22') &&
      storyPySrc.includes('bsdf.inputs["Coat Weight"].default_value = 0.25') &&
      storyPySrc.includes("deep_rgb=(0.004, 0.015, 0.038)") &&
      storyPySrc.includes("key_light.visible_glossy = False"),
    "make_water_mat & calm_sea_specular_reflections must enforce dark midnight navy water without white mirror blowout",
  );

  // 1a-iv: Cave, desert well, mountain fajr, and desert caravan foreground floor clearance (y < 7.4m smooth, dunes >= 7.5m)
  const caveStart = storyPySrc.indexOf('elif story_id == "story_cave_boulder_opening":');
  const caveEnd = storyPySrc.indexOf('elif story_id == "story_parting_sea_storm":');
  const caveBlock = storyPySrc.slice(caveStart, caveEnd);
  assert(caveBlock.includes("add_marble_floor()"), "story_cave_boulder_opening must call add_marble_floor()");
  assert(
    !caveBlock.includes("with_tile_inlays=False"),
    "story_cave_boulder_opening must NOT disable perspective tile inlays or use rough mat_rock floor",
  );

  const wellEnd = storyPySrc.indexOf('elif story_id == "story_mizan_scales_judgment":');
  const wellBlock = storyPySrc.slice(arkBlockEnd, wellEnd);
  assert(wellBlock.includes("add_marble_floor()"), "story_desert_well_oasis must call add_marble_floor()");
  assert(
    wellBlock.includes("if wy < 7.5") && !wellBlock.includes("sl.scale"),
    "story_desert_well_oasis must keep dunes >= 7.5m (z=-0.18 in foreground) and remove floating stepping slabs",
  );

  const mtnStart = storyPySrc.indexOf('elif story_id in ("story_mountain_fajr_summit", "story_desert_caravan_path"):');
  const mtnEnd = storyPySrc.indexOf('elif story_id in ("story_cedar_scholar_library", "story_mihrab_light_sanctuary"):');
  const mtnBlock = storyPySrc.slice(mtnStart, mtnEnd);
  assert(
    mtnBlock.includes("add_marble_floor()") && mtnBlock.includes("if wy < 7.5") && !mtnBlock.includes("sl.scale"),
    "story_mountain_fajr_summit & story_desert_caravan_path must call add_marble_floor() with ridges pushed >= 7.5m",
  );

  console.log(
    `✔ 1b. Python AST audit passed: PBRFloor normal=${astReport.pbrFloorNormalStrength}/bump=${astReport.pbrFloorBumpStrength}, ${astReport.storyBranchesChecked} story branches + ${astReport.studioWorldsChecked} studio worlds verified!`,
  );

  // =========================================================================
  // 2. SEMANTIC ROUTING (pickBlender3DStorySceneForText & live-animation-agents.ts)
  // =========================================================================
  const FORBIDDEN_MIRACLE_TERRAIN_SCENES = new Set<Blender3DStorySceneId>([
    "story_ark_waves_tawakkul",
    "story_parting_sea_storm",
    "story_cave_boulder_opening",
  ]);
  const ALLOWED_COURTYARD_FAMILY = new Set<Blender3DStorySceneId>([
    ...ARCHITECTURAL_COURTYARD_STORY_SCENES,
    "story_wudu_courtyard_water",
    "story_cedar_scholar_library",
    "story_quran_revelation_light",
  ]);

  const hayaTitle = "Срамът (Хая) • щитът на праведника";
  const sabrSpoken = "Сабр упование в Единствения Творец. Сърце лекота и изход дори в трудност";

  assert.strictEqual(isExplicitArkSceneText(`${hayaTitle} ${sabrSpoken}`), false);
  assert.strictEqual(isExplicitPartingSeaSceneText(`${hayaTitle} ${sabrSpoken}`), false);
  assert.strictEqual(isExplicitCaveSceneText(`${hayaTitle} ${sabrSpoken}`), false);

  // Stateless sweep across all beat indices 0..8
  for (let beatIdx = 0; beatIdx <= 8; beatIdx++) {
    const res = pickBlender3DStorySceneForText(sabrSpoken, hayaTitle, beatIdx);
    assert(
      !FORBIDDEN_MIRACLE_TERRAIN_SCENES.has(res.storyScene),
      `Beat ${beatIdx} selected forbidden miracle/terrain scene ${res.storyScene} for Haya/Sabr/Tawakkul!`,
    );
    assert(
      ALLOWED_COURTYARD_FAMILY.has(res.storyScene),
      `Beat ${beatIdx} must select an architectural courtyard/sanctuary scene, got ${res.storyScene}`,
    );

    const resSwapped = pickBlender3DStorySceneForText(hayaTitle, sabrSpoken, beatIdx);
    assert(
      !FORBIDDEN_MIRACLE_TERRAIN_SCENES.has(resSwapped.storyScene),
      `Swapped beat ${beatIdx} selected forbidden scene ${resSwapped.storyScene}`,
    );
    assert(
      ALLOWED_COURTYARD_FAMILY.has(resSwapped.storyScene),
      `Swapped beat ${beatIdx} must select architectural courtyard/sanctuary scene, got ${resSwapped.storyScene}`,
    );
  }

  // Stateful multi-beat video sweep across beats 0..8 with prevScene + usedCounts anti-repeat tracking
  const usedCounts = new Map<Blender3DStorySceneId, number>();
  let prevScene: Blender3DStorySceneId | undefined;
  const statefulChoices: Blender3DStorySceneId[] = [];
  for (let beatIdx = 0; beatIdx <= 8; beatIdx++) {
    const res = pickBlender3DStorySceneForText(sabrSpoken, hayaTitle, beatIdx, prevScene, usedCounts);
    assert(
      !FORBIDDEN_MIRACLE_TERRAIN_SCENES.has(res.storyScene),
      `Stateful beat ${beatIdx} selected forbidden scene ${res.storyScene}!`,
    );
    assert(
      ALLOWED_COURTYARD_FAMILY.has(res.storyScene),
      `Stateful beat ${beatIdx} must stay in courtyard/sanctuary family, got ${res.storyScene}`,
    );
    prevScene = res.storyScene;
    statefulChoices.push(res.storyScene);
  }

  // Explicit Nuh/Ark, Musa/Sea, and Cave/Boulder texts MUST still route accurately!
  const arkPick = pickBlender3DStorySceneForText(
    "Пророк Нух построи ковчега преди големия потоп и вълните",
    "Историята на Нух",
    0,
  );
  assert.strictEqual(
    arkPick.storyScene,
    "story_ark_waves_tawakkul",
    `Explicit Nuh/Ark text must select story_ark_waves_tawakkul, got ${arkPick.storyScene}`,
  );

  const seaPick = pickBlender3DStorySceneForText(
    "Морето се разцепи пред Муса срещу Фараона",
    "Спасението на Муса",
    0,
  );
  assert.strictEqual(
    seaPick.storyScene,
    "story_parting_sea_storm",
    `Explicit Musa/Sea text must select story_parting_sea_storm, got ${seaPick.storyScene}`,
  );

  const cavePick = pickBlender3DStorySceneForText(
    "Тримата влязоха в пещерата и огромна скала затвори входа",
    "Хадис за пещерата",
    0,
  );
  assert.strictEqual(
    cavePick.storyScene,
    "story_cave_boulder_opening",
    `Explicit Cave/Boulder text must select story_cave_boulder_opening, got ${cavePick.storyScene}`,
  );

  // Verify live-animation-agents deterministic fallback & sanitizer override wrong miracle/rough-dune assignments
  for (const wrongScene of [
    "story_ark_waves_tawakkul",
    "story_parting_sea_storm",
    "story_cave_boulder_opening",
  ] as Blender3DStorySceneId[]) {
    const sanitized = sanitizeBlender3DStorySceneChoice(wrongScene, sabrSpoken, hayaTitle, 1);
    assert(!FORBIDDEN_MIRACLE_TERRAIN_SCENES.has(sanitized), `Sanitizer must replace ${wrongScene} on Haya/Sabr text`);
    assert(ALLOWED_COURTYARD_FAMILY.has(sanitized), `Sanitizer replacement must be courtyard scene, got ${sanitized}`);

    const sampleInput: LiveSentenceInput = {
      index: 0,
      startSec: 0,
      endSec: 4,
      durationSec: 4,
      spokenText: sabrSpoken,
      headlineTop: "САБР И УПОВАНИЕ",
      headlineAccent: "ЕДИНСТВЕНИЯ ТВОРЕЦ",
      blenderStoryScene: wrongScene,
    };
    const fbPrompt = buildDeterministicFallbackPrompt(sampleInput, false, 42, hayaTitle);
    assert(
      !FORBIDDEN_MIRACLE_TERRAIN_SCENES.has(fbPrompt.blenderStoryScene),
      `Fallback prompt must sanitize ${wrongScene}, got ${fbPrompt.blenderStoryScene}`,
    );
    assert.notStrictEqual(
      fbPrompt.live3DSpec?.floorStyle,
      "desert_dunes",
      "2D character courtyard shot must NEVER use desert_dunes floorStyle",
    );
  }

  console.log(
    `✔ 2. Semantic routing verified: Haya/Sabr beats 0..8 -> [${Array.from(new Set(statefulChoices)).join(", ")}]; explicit Nuh/Musa/Cave preserved!`,
  );

  // =========================================================================
  // 3. CACHE INVALIDATION (blender-3d-bridge.ts & blender_3d_studio.py)
  // =========================================================================
  assert.strictEqual(
    BLENDER_WORLD_CACHE_SUBDIR,
    "blender3d_world_cache/v2",
    "BLENDER_WORLD_CACHE_SUBDIR must be bumped to blender3d_world_cache/v2",
  );
  assert.strictEqual(
    BLENDER_STORY_CACHE_SALT,
    "true_3d_shaykh_v4",
    "BLENDER_STORY_CACHE_SALT must be bumped to true_3d_shaykh_v4",
  );
  assert(
    bridgeTsSrc.includes("BLENDER_WORLD_CACHE_SUBDIR") &&
      bridgeTsSrc.includes("BLENDER_STORY_CACHE_SALT") &&
      bridgeTsSrc.includes("_${BLENDER_STORY_CACHE_SALT}_${assetsHash}"),
    "blender-3d-bridge.ts must wire BLENDER_WORLD_CACHE_SUBDIR and BLENDER_STORY_CACHE_SALT into cache paths & hashes",
  );
  assert(
    studioPySrc.includes("_v2.png"),
    "blender_3d_studio.py internal world cache filename must include _v2.png suffix",
  );
  console.log(
    `✔ 3. Cache invalidation verified: ${BLENDER_WORLD_CACHE_SUBDIR} + story salt '${BLENDER_STORY_CACHE_SALT}' + studio '_v2.png'!`,
  );

  // =========================================================================
  // 4. 2D/COMPOSITOR FLOOR HARMONY & BLENDER AVAILABILITY CHECK
  // =========================================================================
  assert(
    rendererTsSrc.includes("featherOffscreenActorStageEdges") &&
      rendererTsSrc.includes("drawFeathered3DFootGrounding") &&
      rendererTsSrc.includes("renderFeatheredLivingStageLayer"),
    "motion-graphics-renderer.ts must wire feathered stage edges, radial foot grounding, and unclipped living-stage bloom",
  );

  const blenderInfo = await checkBlender4AvailabilityDirect();
  console.log(
    `ℹ Blender local status: installed=${blenderInfo.installed}${blenderInfo.binaryPath ? ` (${blenderInfo.binaryPath} — ${blenderInfo.versionLine})` : " (Linux VPS headless engine; running 1080p60 Hybrid VFX compositor pixel audit)"}`,
  );

  const { createCanvas, loadImage } = await import("@napi-rs/canvas");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "verify_floor_harmony_"));
  try {
    // Build a clean uniform dark-luxury 540x960 3D stage plate so any harsh horizontal yellow ruler line
    // or hard rectangular crop/spotlight edge introduced by the 2D compositor is immediately measurable!
    const bgPath = path.join(tmpDir, "smooth_stage_0001.png");
    const bgCanvas = createCanvas(540, 960);
    const bgCtx = bgCanvas.getContext("2d");
    bgCtx.fillStyle = "#081428"; // R=8, G=20, B=40 uniform dark sapphire stage
    bgCtx.fillRect(0, 0, 540, 960);
    fs.writeFileSync(bgPath, bgCanvas.toBuffer("image/png"));

    const hybridBundle: Blender3DAssetBundle = {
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
        0: {
          storyScene: "story_sanctuary_gate_opening",
          frameFiles: [bgPath, bgPath, bgPath, bgPath],
          embedded3DActor: true,
          hybridCrispOverlay: true,
          actorCropRect: { x: 160, y: 540, w: 760, h: 620 },
          actorScreenRect: {
            start: { left: 170, top: 548, right: 910, bottom: 1156 },
            mid: { left: 175, top: 546, right: 905, bottom: 1154 },
            end: { left: 180, top: 544, right: 900, bottom: 1152 },
          },
          projectedFloor: {
            start: { nearY: 1164, midY: 1126, farY: 1068, rearLandmarkY: 965 },
            end: { nearY: 1160, midY: 1122, farY: 1064, rearLandmarkY: 962 },
          },
        },
      },
      cleanup: async () => {},
    };

    const basePlan = await planSalafiMotionStoryboard({
      segments: [{ text: sabrSpoken, duration: 4.0 }],
      totalDurationSec: 4.0,
      title: hayaTitle,
      skipAi: true,
    });
    const testScene = {
      ...basePlan.scenes[0],
      index: 0,
      startSec: 0,
      endSec: 4.0,
      durationSec: 4.0,
      paletteId: "midnight_sapphire",
      blenderStoryScene: "story_sanctuary_gate_opening" as const,
      spokenText: sabrSpoken,
      headlineTop: "САБР И УПОВАНИЕ",
      headlineAccent: "ЕДИНСТВЕНИЯ ТВОРЕЦ",
      liveCode: undefined,
      liveCodeVerified: false,
    };
    const testPlan: MotionStoryboardPlan = {
      ...basePlan,
      paletteId: "midnight_sapphire",
      palette: MOTION_PALETTES.midnight_sapphire,
      artEngine: "cinema_3d",
      totalDurationSec: 4.0,
      scenes: [testScene],
    };

    const pngBuf = await renderMotionFrameToPngBuffer(testPlan, 2.0, {
      blenderBundle: hybridBundle,
      titleText: hayaTitle,
      wordTimings: [
        { word: "Сабр", start: 0.1, end: 0.6 },
        { word: "упование", start: 0.6, end: 1.3 },
        { word: "сърце", start: 1.8, end: 2.3 },
        { word: "лекота", start: 2.3, end: 3.1 },
      ],
    });
    assert(pngBuf.length > 15_000, `Rendered PNG must be non-trivial, got ${pngBuf.length} bytes`);

    const decoded = await loadImage(pngBuf);
    assert.strictEqual(decoded.width, 1080);
    assert.strictEqual(decoded.height, 1920);

    const inspectCanvas = createCanvas(1080, 1920);
    const inspectCtx = inspectCanvas.getContext("2d");
    inspectCtx.drawImage(decoded, 0, 0);
    const px = Buffer.from(inspectCanvas.data());

    const pixelAt = (x: number, y: number) => {
      const o = (y * 1080 + x) * 4;
      return { r: px[o], g: px[o + 1], b: px[o + 2], a: px[o + 3] };
    };

    // Verify NO harsh yellow horizontal Canvas floor ruler line spans the outer courtyard margins (x=70..150, y=1110..1180)
    let maxOuterYellowExcess = 0;
    for (let y = 1110; y <= 1180; y++) {
      for (const x of [80, 110, 140, 940, 970, 1000]) {
        const p = pixelAt(x, y);
        // Yellow/gold ruler lines have high R & G greatly exceeding B; dark sapphire has B > R
        const yellowExcess = (p.r + p.g) * 0.5 - p.b;
        if (yellowExcess > maxOuterYellowExcess) {
          maxOuterYellowExcess = yellowExcess;
        }
      }
    }
    assert(
      maxOuterYellowExcess < 25,
      `Outer floor margin must NOT have a duplicate yellow horizontal Canvas ruler line! maxYellowExcess=${maxOuterYellowExcess.toFixed(1)}`,
    );

    // Verify NO abrupt rectangular spotlight/crop cliff at x=128 or x=912 across mid-stage y=720..1080
    let maxBoundaryStep = 0;
    for (let y = 720; y <= 1080; y += 12) {
      for (const edgeX of [128, 175, 905, 912]) {
        const pL = pixelAt(edgeX - 2, y);
        const pR = pixelAt(edgeX + 2, y);
        const step = Math.max(Math.abs(pL.r - pR.r), Math.abs(pL.g - pR.g), Math.abs(pL.b - pR.b));
        if (step > maxBoundaryStep) maxBoundaryStep = step;
      }
    }
    assert(
      maxBoundaryStep < 32,
      `Composited 2D character stage must feather smoothly with zero hard rectangular box edge! maxBoundaryStep=${maxBoundaryStep}`,
    );

    // Verify ALL 24 scenes are accounted for in ALL_BLENDER_3D_STORY_SCENES
    assert.strictEqual(ALL_BLENDER_3D_STORY_SCENES.length, 24);

    // Optional: if Blender 4.x IS installed locally and preview dir is provided via BLENDER_PREVIEW_OUT_DIR, render 1-frame 540x960 previews
    const previewOutDir = process.env.BLENDER_PREVIEW_OUT_DIR;
    if (blenderInfo.installed && blenderInfo.binaryPath && previewOutDir) {
      fs.mkdirSync(previewOutDir, { recursive: true });
      const manifestPath = path.join(tmpDir, "preview_manifest.json");
      fs.writeFileSync(
        manifestPath,
        JSON.stringify(
          {
            outputDir: tmpDir,
            paletteId: "midnight_sapphire",
            meshyAssets: {},
            polyhaven: {},
            resX: 540,
            resY: 960,
            samples: 4,
            framesPerScene: 2,
            scenes: [
              { index: 0, storyScene: "story_ark_waves_tawakkul" },
              { index: 1, storyScene: "story_sanctuary_gate_opening" },
            ],
          },
          null,
          2,
        ),
        "utf-8",
      );
      execFileSync(
        blenderInfo.binaryPath,
        ["--background", "--factory-startup", "--python-exit-code", "1", "--python", storyPyPath, "--", manifestPath],
        { stdio: "pipe", timeout: 180_000 },
      );
      const arkFrame = path.join(tmpDir, "scene_00", "frame_0001.png");
      const gateFrame = path.join(tmpDir, "scene_01", "frame_0001.png");
      if (fs.existsSync(arkFrame)) {
        fs.copyFileSync(arkFrame, path.join(previewOutDir, "preview_story_ark_waves_tawakkul.png"));
      }
      if (fs.existsSync(gateFrame)) {
        fs.copyFileSync(gateFrame, path.join(previewOutDir, "preview_story_sanctuary_gate_opening.png"));
      }
    }

    console.log(
      `✔ 4. 1080x1920 Hybrid VFX 2D/3D floor harmony verified (maxOuterYellowExcess=${maxOuterYellowExcess.toFixed(1)}, maxBoundaryStep=${maxBoundaryStep})!`,
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log("✔ ALL 3D STAGE FLOOR & 2D CHARACTER HARMONY VERIFICATION CHECKS PASSED 100%!");
}

main().catch((err) => {
  console.error("CHARACTER-FLOOR HARMONY VERIFICATION FAILED:", err);
  process.exit(1);
});
