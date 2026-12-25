#!/usr/bin/env python3
"""
Islamic Reels Studio — Meshy + Blender 4.2 LTS Cycles True 3D Animated Story Engine

Generates REAL multi-frame raytraced 3D animated storytelling clips for Quran Ayahs,
Hadith parables, and Islamic stories:
  - Auto-imports user-generated Meshy (.glb) 3D PBR hero models whenever cached in
    ~/.islamicreels_jobs/meshy_3d_assets/ (normalizing height & grounding at Z=0)
  - Falls back seamlessly to sculpted procedural PBR Blender 4.2 Cycles 3D hero geometry
    with procedural Bump/Noise/Voronoi sandstone, veined marble, ocean waves, cedar wood,
    forged iron, and hammered 24K gold shaders
  - Keyframes REAL 3D camera fly-throughs (dolly, crane, orbit, DoF) + REAL 3D object
    animation (swinging double mosque doors, rolling cave boulder, parting 3D ocean waves,
    pitching ark, tipping Mizan balance beam, swaying lanterns, growing olive tree,
    shattering 3D iron chains, draining hourglass, rippling marble fountain)
  - 100% Salafi Halal: ZERO 3D humans, ZERO faces, ZERO animals, ZERO musical instruments,
    ZERO occult objects.

Usage:
  blender --background --factory-startup --python scripts/blender_3d_story_animator.py -- <manifest_in.json>
"""

import bpy
import bmesh
import json
import math
import os
import sys
import time
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

_SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
if _SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, _SCRIPTS_DIR)
try:
    import blender_3d_pixar_character as pixar_char
except Exception as _pixar_imp_err:
    print(f"[blender-story] Note: blender_3d_pixar_character import fallback: {_pixar_imp_err}", flush=True)
    pixar_char = None


def report_progress(pct, label=""):
    print(f"BLENDER_STORY_PROGRESS:{int(pct)}:{label}", flush=True)


# ---------------------------------------------------------------------------
# Deterministic Per-Shot Live Seed PRNG Helpers
# ---------------------------------------------------------------------------
ALL_LIVE_FLOOR_PATTERNS = (
    "perspective_gold_grid",
    "octagonal_star_inlay",
    "concentric_sanctuary_rings",
    "wide_travertine_slabs",
    "herringbone_courtyard",
    "minimalist_mirror_seam",
)

ALL_LIVE_ARCH_STYLES = (
    "pointed_andalusian",
    "horseshoe_cordoba",
    "multifoil_moroccan",
    "twin_arcade",
    "open_colonnade",
    "minimalist_monolith",
    "domed_pavilion",
    "none",
)

ALL_LIVE_COLUMN_LAYOUTS = (
    "flanking_pair",
    "deep_hypostyle",
    "wide_courtyard",
    "octagonal_pillars",
    "none",
)

ALL_LIVE_HORIZON_BACKDROPS = (
    "distant_minaret_skyline",
    "misty_mountain_silhouettes",
    "rolling_far_dunes",
    "cypress_garden_wall",
    "starry_open_infinity",
    "moonlit_sea_horizon",
)

ALL_LIVE_CELESTIAL_BODIES = (
    "crescent_left",
    "crescent_right",
    "full_moon_halo",
    "low_dawn_glow",
    "starfield_only",
    "divine_zenith_shaft",
)

ALL_LIVE_HANGING_ELEMENTS = (
    "swaying_brass_lanterns",
    "suspended_noor_orbs",
    "draped_arch_lamps",
    "none",
)


def _seed_u32(seed_val, salt=0):
    x = (int(seed_val or 0) ^ ((int(salt) + 1) * 2654435761)) & 0xFFFFFFFF
    x = ((x ^ (x >> 16)) * 0x45D9F3B) & 0xFFFFFFFF
    x = ((x ^ (x >> 16)) * 0x45D9F3B) & 0xFFFFFFFF
    return (x ^ (x >> 16)) & 0xFFFFFFFF


def _seed_01(seed_val, salt=0):
    return _seed_u32(seed_val, salt) / 4294967295.0


def _seed_range(seed_val, salt, lo, hi):
    return float(lo) + (float(hi) - float(lo)) * _seed_01(seed_val, salt)


# ---------------------------------------------------------------------------
# Palette Lighting Presets (Dark-Luxury OLED Studio Cycles AgX Linear RGB)
# ---------------------------------------------------------------------------
PALETTE_PRESETS = {
    "midnight_sapphire": {
        "sky_low": (0.024, 0.052, 0.135),
        "sky_mid": (0.052, 0.115, 0.260),
        "sky_high": (0.014, 0.032, 0.086),
        "floor": (0.028, 0.046, 0.076),
        "stone": (0.195, 0.238, 0.335),
        "sand": (0.150, 0.122, 0.092),
        "gold": (0.98, 0.76, 0.24),
        "glow": (1.0, 0.80, 0.34),
        "key_color": (0.74, 0.88, 1.0),
        "key_energy": 640.0,
    },
    "emerald_royal": {
        "sky_low": (0.020, 0.068, 0.055),
        "sky_mid": (0.042, 0.142, 0.110),
        "sky_high": (0.010, 0.036, 0.028),
        "floor": (0.022, 0.068, 0.054),
        "stone": (0.165, 0.255, 0.212),
        "sand": (0.150, 0.125, 0.088),
        "gold": (0.98, 0.78, 0.24),
        "glow": (1.0, 0.82, 0.36),
        "key_color": (0.76, 1.0, 0.90),
        "key_energy": 620.0,
    },
    "desert_amber": {
        "sky_low": (0.072, 0.038, 0.018),
        "sky_mid": (0.155, 0.080, 0.034),
        "sky_high": (0.036, 0.018, 0.010),
        "floor": (0.074, 0.048, 0.028),
        "stone": (0.265, 0.188, 0.120),
        "sand": (0.235, 0.152, 0.078),
        "gold": (1.0, 0.77, 0.22),
        "glow": (1.0, 0.78, 0.30),
        "key_color": (1.0, 0.86, 0.60),
        "key_energy": 660.0,
    },
    "parchment_scholar": {
        "sky_low": (0.078, 0.060, 0.040),
        "sky_mid": (0.165, 0.125, 0.082),
        "sky_high": (0.038, 0.030, 0.020),
        "floor": (0.076, 0.058, 0.040),
        "stone": (0.255, 0.210, 0.155),
        "sand": (0.255, 0.200, 0.135),
        "gold": (0.98, 0.76, 0.22),
        "glow": (1.0, 0.84, 0.42),
        "key_color": (1.0, 0.92, 0.76),
        "key_energy": 640.0,
    },
    "obsidian_glow": {
        "sky_low": (0.020, 0.028, 0.052),
        "sky_mid": (0.048, 0.066, 0.118),
        "sky_high": (0.012, 0.016, 0.032),
        "floor": (0.028, 0.036, 0.056),
        "stone": (0.175, 0.195, 0.248),
        "sand": (0.142, 0.118, 0.090),
        "gold": (1.0, 0.76, 0.22),
        "glow": (1.0, 0.80, 0.34),
        "key_color": (0.88, 0.94, 1.0),
        "key_energy": 640.0,
    },
}


# ---------------------------------------------------------------------------
# Cycles 4.2 Ultra 3.0 Setup (Auto GPU OPTIX/CUDA + CPU OpenPGL + Depth Bokeh)
# ---------------------------------------------------------------------------
def _configure_cycles_compute_device(scene):
    """Auto-detects NVIDIA OPTIX/CUDA or AMD HIP GPUs when available, falling back cleanly to CPU."""
    pref_mode = (os.environ.get("CYCLES_DEVICE") or "auto").strip().lower()
    if pref_mode == "cpu":
        scene.cycles.device = "CPU"
        return "CPU"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for dev_type in ("OPTIX", "CUDA", "HIP", "METAL"):
            try:
                prefs.compute_device_type = dev_type
                prefs.get_devices()
                gpu_devs = [d for d in prefs.devices if d.type == dev_type]
                if gpu_devs:
                    for d in prefs.devices:
                        d.use = (d.type == dev_type)
                    scene.cycles.device = "GPU"
                    print(f"[blender-story] GPU Cycles enabled: {dev_type} ({len(gpu_devs)} device(s))", flush=True)
                    return "GPU"
            except Exception:
                continue
    except Exception:
        pass
    scene.cycles.device = "CPU"
    return "CPU"


def _setup_cinema_compositor(scene, focus_dist=3.4, enable_depth_bokeh=True, bokeh_size=5):
    """
    Pin-sharp foreground + subtle depth-masked background bokeh + highlight-only Fog Glow glare!
    Runs strictly in Blender 4.2 Compositor so Cycles converges 4x faster without noisy raytraced DoF,
    keeping the 3D hero, raised hands, turban, lantern, and midground arches 100.0% razor-sharp!
    """
    try:
        vl = scene.view_layers[0]
        vl.use_pass_mist = True
    except Exception:
        pass
    try:
        if scene.world is not None:
            scene.world.mist_settings.use_mist = True
            # Start Mist well behind the hero & close flanking arches so background never looks low-res/blurry
            scene.world.mist_settings.start = max(2.8, float(focus_dist) + 2.8)
            scene.world.mist_settings.depth = 14.0
            scene.world.mist_settings.falloff = "QUADRATIC"
    except Exception:
        pass

    scene.use_nodes = True
    nt = scene.node_tree
    nt.nodes.clear()

    rl = nt.nodes.new("CompositorNodeRLayers")
    comp = nt.nodes.new("CompositorNodeComposite")

    # Subtle highlight-only optical Fog Glow strictly on lantern flames (zero white cloth halo!)
    glare = nt.nodes.new("CompositorNodeGlare")
    glare.glare_type = "FOG_GLOW"
    glare.quality = "HIGH"
    glare.threshold = 2.20
    glare.mix = -0.80
    glare.size = 6

    if enable_depth_bokeh and "Mist" in rl.outputs:
        blur = nt.nodes.new("CompositorNodeBlur")
        blur.filter_type = "FAST_GAUSS"
        blur.use_relative = False
        blur.size_x = int(bokeh_size)
        blur.size_y = int(bokeh_size)

        mist_map = nt.nodes.new("CompositorNodeMapRange")
        mist_map.use_clamp = True
        mist_map.inputs["From Min"].default_value = 0.25
        mist_map.inputs["From Max"].default_value = 0.90
        mist_map.inputs["To Min"].default_value = 0.0
        mist_map.inputs["To Max"].default_value = 0.35

        mix_bokeh = nt.nodes.new("CompositorNodeMixRGB")
        mix_bokeh.blend_type = "MIX"

        nt.links.new(rl.outputs["Image"], blur.inputs["Image"])
        nt.links.new(rl.outputs["Mist"], mist_map.inputs["Value"])
        nt.links.new(mist_map.outputs["Value"], mix_bokeh.inputs["Fac"])
        nt.links.new(rl.outputs["Image"], mix_bokeh.inputs[1])
        nt.links.new(blur.outputs["Image"], mix_bokeh.inputs[2])
        nt.links.new(mix_bokeh.outputs["Image"], glare.inputs["Image"])
    else:
        nt.links.new(rl.outputs["Image"], glare.inputs["Image"])

    nt.links.new(glare.outputs["Image"], comp.inputs["Image"])


def configure_cycles_animation(scene, res_x, res_y, samples, frame_count):
    scene.render.engine = "CYCLES"
    device_mode = _configure_cycles_compute_device(scene)
    is_gpu = (device_mode == "GPU")
    allow_fast_test = os.environ.get("BLENDER_ALLOW_FAST_TEST_SAMPLES") == "1"
    eff_samples = int(samples) if allow_fast_test else (max(64, int(samples)) if is_gpu else max(24, int(samples)))

    scene.cycles.samples = eff_samples
    scene.cycles.use_adaptive_sampling = True
    # CPU adaptive threshold 0.06 pairs with OpenImageDenoise RGB_ALBEDO_NORMAL for crisp noise-free 1080p
    scene.cycles.adaptive_threshold = 0.012 if is_gpu else 0.06
    try:
        scene.cycles.adaptive_min_samples = min(eff_samples, 16 if is_gpu else 8)
    except Exception:
        pass
    try:
        scene.cycles.use_denoising = True
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
        scene.cycles.denoising_prefilter = "ACCURATE" if is_gpu else "FAST"
    except Exception:
        scene.cycles.use_denoising = False
        scene.cycles.samples = max(eff_samples, 32)
    # Note: OpenPGL path guiding (`use_guiding`) adds ~3.5x CPU training overhead at 24-36 samples;
    # keep disabled on CPU so GitHub Actions shards finish 1080p renders 3-4x faster!
    try:
        scene.cycles.use_guiding = False
    except Exception:
        pass
    scene.cycles.max_bounces = 6 if is_gpu else 2
    scene.cycles.diffuse_bounces = 3 if is_gpu else 1
    scene.cycles.glossy_bounces = 3 if is_gpu else 1
    scene.cycles.transmission_bounces = 2 if is_gpu else 0
    scene.cycles.volume_bounces = 1 if is_gpu else 0
    scene.cycles.transparent_max_bounces = 6 if is_gpu else 3
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    try:
        scene.cycles.sample_clamp_indirect = 6.0 if is_gpu else 4.0
    except Exception:
        pass
    if not is_gpu:
        try:
            scene.cycles.light_sampling_threshold = 0.02
            scene.cycles.scrambling_distance = 0.5
            scene.cycles.auto_scrambling_distance = True
        except Exception:
            pass
    scene.render.use_persistent_data = True
    scene.render.resolution_x = int(res_x)
    scene.render.resolution_y = int(res_y)
    scene.render.resolution_percentage = 100
    # Lossless 1080p PNG native cinema frames -> ZERO JPEG compression & ZERO minterpolate ghosting!
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.compression = 15
    scene.frame_start = 1
    scene.frame_end = max(1, int(frame_count))
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - High Contrast"
    except Exception:
        try:
            scene.view_settings.look = "AgX - Punchy"
        except Exception:
            pass
    try:
        scene.view_settings.exposure = 0.02
    except Exception:
        pass

    scene["nur_is_gpu"] = is_gpu
    return is_gpu


def make_pbr_procedural_mat(
    name,
    color_a,
    color_b,
    metallic=0.0,
    roughness_low=0.25,
    roughness_high=0.65,
    bump_strength=0.22,
    noise_scale=6.0,
    coat=0.0,
    emit_rgb=None,
    emit_strength=0.0,
    emission_sampling=None,
):
    """Creates a realistic multi-node procedural PBR material with Noise + Bump + Roughness variation."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")

    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = noise_scale
    noise.inputs["Detail"].default_value = 3.0
    noise.inputs["Roughness"].default_value = 0.58

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (*color_a, 1.0)
    ramp.color_ramp.elements[1].position = 0.78
    ramp.color_ramp.elements[1].color = (*color_b, 1.0)

    r_map = nt.nodes.new("ShaderNodeMapRange")
    r_map.inputs["From Min"].default_value = 0.2
    r_map.inputs["From Max"].default_value = 0.8
    r_map.inputs["To Min"].default_value = roughness_low
    r_map.inputs["To Max"].default_value = roughness_high

    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], r_map.inputs["Value"])
    nt.links.new(r_map.outputs["Result"], bsdf.inputs["Roughness"])
    if float(bump_strength or 0.0) > 0.001:
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.08
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emit_rgb is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emit_rgb, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    if emission_sampling is not None:
        try:
            m.cycles.emission_sampling = emission_sampling
        except Exception:
            pass
    return m


def make_pbr_polyhaven_or_procedural_mat(
    name,
    tex_spec,
    fallback_args,
    box_scale=0.35,
    coat=0.0,
    normal_strength=0.85,
    tint_rgb=None,
    tint_fac=0.22,
    roughness_range=None,
):
    """
    Loads genuine 2K/4K photoscanned Poly Haven CC0 PBR image maps (Diffuse + Normal + Roughness)
    using Box-projected Object coordinates (zero UV distortion on procedural arches/dunes/rocks!).
    Falls back seamlessly to multi-node procedural PBR if offline or map missing.
    """
    if not isinstance(tex_spec, dict):
        return make_pbr_procedural_mat(name, **fallback_args)

    diff_path = tex_spec.get("diff")
    nor_path = tex_spec.get("nor_gl")
    rough_path = tex_spec.get("rough")
    has_diff = bool(diff_path and os.path.isfile(diff_path))
    has_nor = bool(nor_path and os.path.isfile(nor_path))
    has_rough = bool(rough_path and os.path.isfile(rough_path))
    if not (has_diff or has_nor):
        return make_pbr_procedural_mat(name, **fallback_args)

    try:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes.get("Principled BSDF")

        tc = nt.nodes.new("ShaderNodeTexCoord")
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = (box_scale, box_scale, box_scale)
        nt.links.new(tc.outputs["Object"], mapping.inputs["Vector"])

        def load_img_node(filepath, non_color=False):
            img_node = nt.nodes.new("ShaderNodeTexImage")
            img = bpy.data.images.load(filepath, check_existing=True)
            if non_color:
                try:
                    img.colorspace_settings.name = "Non-Color"
                except Exception:
                    pass
            img_node.image = img
            img_node.projection = "BOX"
            img_node.projection_blend = 0.12
            nt.links.new(mapping.outputs["Vector"], img_node.inputs["Vector"])
            return img_node

        if has_diff:
            diff_node = load_img_node(diff_path, non_color=False)
            if tint_rgb is not None and tint_fac > 0.0:
                try:
                    mix_node = nt.nodes.new("ShaderNodeMix")
                    mix_node.data_type = "RGBA"
                    mix_node.blend_type = "MULTIPLY"
                    mix_node.inputs[0].default_value = tint_fac
                    mix_node.inputs[7].default_value = (*tint_rgb, 1.0)
                    nt.links.new(diff_node.outputs["Color"], mix_node.inputs[6])
                    nt.links.new(mix_node.outputs[2], bsdf.inputs["Base Color"])
                except Exception:
                    nt.links.new(diff_node.outputs["Color"], bsdf.inputs["Base Color"])
            else:
                nt.links.new(diff_node.outputs["Color"], bsdf.inputs["Base Color"])
        elif tint_rgb is not None:
            bsdf.inputs["Base Color"].default_value = (*tint_rgb, 1.0)

        if has_rough:
            rough_node = load_img_node(rough_path, non_color=True)
            if isinstance(roughness_range, (list, tuple)) and len(roughness_range) == 2:
                r_clamp = nt.nodes.new("ShaderNodeMapRange")
                r_clamp.inputs["From Min"].default_value = 0.0
                r_clamp.inputs["From Max"].default_value = 1.0
                r_clamp.inputs["To Min"].default_value = float(roughness_range[0])
                r_clamp.inputs["To Max"].default_value = float(roughness_range[1])
                r_clamp.clamp = True
                nt.links.new(rough_node.outputs["Color"], r_clamp.inputs["Value"])
                nt.links.new(r_clamp.outputs["Result"], bsdf.inputs["Roughness"])
            else:
                nt.links.new(rough_node.outputs["Color"], bsdf.inputs["Roughness"])
        else:
            bsdf.inputs["Roughness"].default_value = float(fallback_args.get("roughness_low", 0.4))

        if has_nor:
            nor_node = load_img_node(nor_path, non_color=True)
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nmap.inputs["Strength"].default_value = normal_strength
            nt.links.new(nor_node.outputs["Color"], nmap.inputs["Color"])
            nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
        return m
    except Exception as exc:
        print(f"[blender-story] Poly Haven PBR fallback ({name}): {exc}", flush=True)
        return make_pbr_procedural_mat(name, **fallback_args)


def make_water_mat(name, deep_rgb=(0.004, 0.015, 0.038)):
    """Controlled midnight ocean shader: dark navy sheen with zero grazing white-snow mirror blowout."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*deep_rgb, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.04
    bsdf.inputs["Roughness"].default_value = 0.22
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.25
    if "Coat Roughness" in bsdf.inputs:
        bsdf.inputs["Coat Roughness"].default_value = 0.24
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.22
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = 1.24

    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3.6
    noise.inputs["Detail"].default_value = 4.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.14
    bump.inputs["Distance"].default_value = 0.08
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def make_volumetric_beam_mat(name, glow_rgb=(1.0, 0.82, 0.40), strength=0.52):
    """Soft cinema atmospheric haze beam (power-feathered radial falloff + vertical bell fade, zero hard cone edges!)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    try:
        m.cycles.emission_sampling = "NONE"
    except Exception:
        pass
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    trans = nt.nodes.new("ShaderNodeBsdfTransparent")
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = (*glow_rgb, 1.0)
    emit.inputs["Strength"].default_value = min(0.65, max(0.32, float(strength)))

    # Radial edge silhouette fade: LayerWeight Facing ^ 3.2 so grazing cone edges dissolve completely!
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.45
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    pow_rad = nt.nodes.new("ShaderNodeMath")
    pow_rad.operation = "POWER"
    pow_rad.inputs[1].default_value = 3.2
    pow_rad.use_clamp = True

    # Soft vertical fade so top/bottom ends of cone never leave hard horizontal edges
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    z_ramp = nt.nodes.new("ShaderNodeValToRGB")
    z_ramp.color_ramp.elements[0].position = 0.0
    z_ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    z_ramp.color_ramp.elements[1].position = 1.0
    z_ramp.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)
    e_mid = z_ramp.color_ramp.elements.new(0.45)
    e_mid.color = (1.0, 1.0, 1.0, 1.0)

    mul_z = nt.nodes.new("ShaderNodeMath")
    mul_z.operation = "MULTIPLY"
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = 0.042
    mul.use_clamp = True

    nt.links.new(lw.outputs["Facing"], inv.inputs[1])
    nt.links.new(inv.outputs["Value"], pow_rad.inputs[0])
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], z_ramp.inputs["Fac"])
    nt.links.new(pow_rad.outputs["Value"], mul_z.inputs[0])
    nt.links.new(z_ramp.outputs["Color"], mul_z.inputs[1])
    nt.links.new(mul_z.outputs["Value"], mul.inputs[0])
    nt.links.new(mul.outputs["Value"], mix.inputs["Fac"])
    nt.links.new(trans.outputs["BSDF"], mix.inputs[1])
    nt.links.new(emit.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return m


def _build_dark_velvet_sky_tree(nt, pal, hdri_env_bg=None, strength=1.0):
    """
    Dark-Luxury OLED sky node graph with procedural pinpoint night stars high above horizon.
    When an HDRI Background node is passed, routes Cycles `Light Path -> Is Camera Ray` so
    HDRI lights metallic gold & marble glossy reflections cleanly while Camera Rays ALWAYS
    see our deep velvety dark studio sky (ZERO muddy brown HDRI hillsides behind titles!).
    """
    out = nt.nodes.new("ShaderNodeOutputWorld")
    cam_bg = nt.nodes.new("ShaderNodeBackground")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    tc = nt.nodes.new("ShaderNodeTexCoord")

    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*pal["sky_low"], 1.0)
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = (*pal["sky_high"], 1.0)
    e_mid = ramp.color_ramp.elements.new(0.16)
    e_mid.color = (*pal["sky_mid"], 1.0)

    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])

    # Subtle pinpoint starry night field strictly in upper sky (Z > 0.25)
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 95.0
    star_ramp = nt.nodes.new("ShaderNodeValToRGB")
    star_ramp.color_ramp.elements[0].position = 0.0
    star_ramp.color_ramp.elements[0].color = (0.35, 0.42, 0.55, 1.0)
    star_ramp.color_ramp.elements[1].position = 0.055
    star_ramp.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)

    z_mask = nt.nodes.new("ShaderNodeMapRange")
    z_mask.inputs["From Min"].default_value = 0.20
    z_mask.inputs["From Max"].default_value = 0.45
    z_mask.inputs["To Min"].default_value = 0.0
    z_mask.inputs["To Max"].default_value = 1.0
    z_mask.clamp = True

    star_mix = nt.nodes.new("ShaderNodeMix")
    star_mix.data_type = "RGBA"
    star_mix.blend_type = "ADD"
    nt.links.new(tc.outputs["Generated"], vor.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], star_ramp.inputs["Fac"])
    nt.links.new(sep.outputs["Z"], z_mask.inputs["Value"])
    nt.links.new(z_mask.outputs["Result"], star_mix.inputs[0])
    nt.links.new(ramp.outputs["Color"], star_mix.inputs[6])
    nt.links.new(star_ramp.outputs["Color"], star_mix.inputs[7])

    nt.links.new(star_mix.outputs[2], cam_bg.inputs["Color"])
    cam_bg.inputs["Strength"].default_value = 0.85 * strength

    if hdri_env_bg is not None:
        lp = nt.nodes.new("ShaderNodeLightPath")
        mix_world = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(lp.outputs["Is Camera Ray"], mix_world.inputs["Fac"])
        nt.links.new(hdri_env_bg.outputs["Background"], mix_world.inputs[1])
        nt.links.new(cam_bg.outputs["Background"], mix_world.inputs[2])
        nt.links.new(mix_world.outputs["Shader"], out.inputs["Surface"])
    else:
        nt.links.new(cam_bg.outputs["Background"], out.inputs["Surface"])


def _pick_story_polyhaven_hdri(story_id, palette_id, fallback_hdri_path, all_hdris=None):
    """Picks the most authentic 360-degree Poly Haven HDRI + cinema exposure for each story world."""
    hdris = all_hdris if isinstance(all_hdris, dict) else {}

    def first_valid(*keys):
        for k in keys:
            p = hdris.get(k)
            if p and os.path.isfile(p):
                return p
        if fallback_hdri_path and os.path.isfile(fallback_hdri_path):
            return fallback_hdri_path
        for p in hdris.values():
            if p and os.path.isfile(p):
                return p
        return None

    sid = str(story_id or "").lower()
    if sid in ("story_desert_well_oasis", "story_desert_caravan_path", "story_mountain_fajr_summit"):
        return first_valid("desert_amber", "dawn", "parchment_scholar"), 0.36, 0.34, 228.0
    if sid in (
        "story_medina_courtyard_arch",
        "story_andalusian_courtyard",
        "story_wudu_courtyard_water",
        "story_date_palm_stream",
        "story_growing_olive_barakah",
        "story_sanctuary_gate_opening",
        "story_sundial_stone_pavilion",
        "story_mosque_dawn",
    ):
        return first_valid("dawn", "parchment_scholar", "desert_amber"), 0.30, 0.48, 118.0
    if sid in ("story_quran_revelation_light", "story_cedar_scholar_library", "story_mihrab_light_sanctuary", "story_lantern_stone_corridor"):
        return first_valid("parchment_scholar", "dawn", "desert_amber"), 0.22, 0.36, 62.0
    if sid in (
        "story_cave_boulder_opening",
        "story_parting_sea_storm",
        "story_ark_waves_tawakkul",
        "story_mizan_scales_judgment",
        "story_starlit_observatory",
        "story_breaking_chains_freedom",
        "story_hourglass_asr_time",
    ):
        return first_valid("midnight_sapphire", "obsidian_glow", "emerald_royal", "dawn"), 0.32, 0.68, 42.0
    return first_valid(palette_id, "dawn", "midnight_sapphire"), 0.32, 0.48, 85.0


def setup_world_sky(
    scene,
    pal,
    palette_id="midnight_sapphire",
    hdri_path=None,
    frame_end=16,
    strength=1.0,
    story_id="",
    all_hdris=None,
    visible_hdri_sky=False,
):
    """
    Loads a REAL 360-degree Poly Haven CC0 HDRI for physical lighting & reflections.
    - When `visible_hdri_sky=True` (Pixar Blender 4.2 Engine 2.0), routes Cycles `Light Path -> Is Camera Ray`
      so Camera Rays see the genuine 360° Poly Haven sunset/dawn/starry HDRI sky at controlled cinema exposure
      (with subtle upper-zenith darkening so sunset clouds stay vivid & titles remain crisp!), while environment
      rays receive balanced fill lighting.
    - Otherwise routes `Is Camera Ray` to our velvety Dark-Luxury OLED gradient sky.
    """
    chosen_hdri = hdri_path
    env_str = 0.55
    cam_str = 0.48
    rot_z_deg = 0.0
    if visible_hdri_sky:
        chosen_hdri, env_str, cam_str, rot_z_deg = _pick_story_polyhaven_hdri(
            story_id, palette_id, hdri_path, all_hdris
        )

    if chosen_hdri and os.path.isfile(chosen_hdri):
        try:
            world = bpy.data.worlds.new("PolyHavenHDRISky")
            world.use_nodes = True
            nt = world.node_tree
            nt.nodes.clear()

            bg = nt.nodes.new("ShaderNodeBackground")
            env = nt.nodes.new("ShaderNodeTexEnvironment")
            mapping = nt.nodes.new("ShaderNodeMapping")
            tc = nt.nodes.new("ShaderNodeTexCoord")

            img = bpy.data.images.load(chosen_hdri, check_existing=True)
            env.image = img

            if visible_hdri_sky:
                bg.inputs["Strength"].default_value = env_str * strength
            else:
                if palette_id in ("midnight_sapphire", "obsidian_glow"):
                    hdri_strength = 0.55 * strength
                elif palette_id == "emerald_royal":
                    hdri_strength = 0.52 * strength
                else:
                    hdri_strength = 0.60 * strength
                bg.inputs["Strength"].default_value = hdri_strength

            # Subtle animated sky rotation on GPU; static on CPU to keep persistent HDRI MIS map & shard determinism
            r0 = math.radians(rot_z_deg)
            mapping.inputs["Rotation"].default_value = (0.0, 0.0, r0)
            if bool(scene.get("nur_is_gpu", False)):
                mapping.inputs["Rotation"].keyframe_insert("default_value", frame=1)
                mapping.inputs["Rotation"].default_value = (0.0, 0.0, r0 + math.radians(8.0))
                mapping.inputs["Rotation"].keyframe_insert("default_value", frame=max(2, int(frame_end)))
            else:
                try:
                    world.cycles.sampling_method = "MANUAL"
                    world.cycles.sample_map_resolution = 512
                except Exception:
                    pass

            nt.links.new(tc.outputs["Generated"], mapping.inputs["Vector"])
            nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
            nt.links.new(env.outputs["Color"], bg.inputs["Color"])

            if visible_hdri_sky:
                # Cinema-graded visible Poly Haven 360° HDRI sky with gentle zenith vignette (zero white blowout!)
                out = nt.nodes.new("ShaderNodeOutputWorld")
                cam_bg = nt.nodes.new("ShaderNodeBackground")
                sep = nt.nodes.new("ShaderNodeSeparateXYZ")
                z_vignette = nt.nodes.new("ShaderNodeValToRGB")
                z_vignette.color_ramp.elements[0].position = 0.02
                z_vignette.color_ramp.elements[0].color = (1.0, 0.96, 0.90, 1.0)
                z_vignette.color_ramp.elements[1].position = 0.58
                z_vignette.color_ramp.elements[1].color = (0.52, 0.56, 0.68, 1.0)

                mul_col = nt.nodes.new("ShaderNodeMix")
                mul_col.data_type = "RGBA"
                mul_col.blend_type = "MULTIPLY"
                mul_col.inputs[0].default_value = 0.85

                nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
                nt.links.new(sep.outputs["Z"], z_vignette.inputs["Fac"])
                nt.links.new(env.outputs["Color"], mul_col.inputs[6])
                nt.links.new(z_vignette.outputs["Color"], mul_col.inputs[7])
                nt.links.new(mul_col.outputs[2], cam_bg.inputs["Color"])
                cam_bg.inputs["Strength"].default_value = cam_str * strength

                lp = nt.nodes.new("ShaderNodeLightPath")
                mix_world = nt.nodes.new("ShaderNodeMixShader")
                nt.links.new(lp.outputs["Is Camera Ray"], mix_world.inputs["Fac"])
                nt.links.new(bg.outputs["Background"], mix_world.inputs[1])
                nt.links.new(cam_bg.outputs["Background"], mix_world.inputs[2])
                nt.links.new(mix_world.outputs["Shader"], out.inputs["Surface"])
            else:
                _build_dark_velvet_sky_tree(nt, pal, hdri_env_bg=bg, strength=strength)

            scene.world = world
            return True
        except Exception as exc:
            print(f"[blender-story] HDRI load warning ({chosen_hdri}), falling back to gradient sky: {exc}", flush=True)

    setup_gradient_sky(scene, pal, strength=strength)
    return False


def setup_gradient_sky(scene, pal, strength=1.0):
    world = bpy.data.worlds.new("StorySky")
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    _build_dark_velvet_sky_tree(nt, pal, hdri_env_bg=None, strength=strength)
    scene.world = world


def add_area_light(scene, name, loc, rot_deg, energy, sx, sy=None, color=(1, 1, 1), visible_glossy=False):
    ld = bpy.data.lights.new(name, type="AREA")
    ld.energy = energy
    ld.color = color
    ld.shape = "RECTANGLE" if sy else "SQUARE"
    ld.size = sx
    if sy:
        ld.size_y = sy
    lo = bpy.data.objects.new(name, ld)
    lo.location = loc
    lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    lo.visible_glossy = visible_glossy
    scene.collection.objects.link(lo)
    return lo


def add_point_light(scene, name, loc, energy, radius=0.6, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, type="POINT")
    ld.energy = energy
    ld.shadow_soft_size = radius
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    lo.location = loc
    try:
        lo.visible_glossy = False
    except Exception:
        pass
    scene.collection.objects.link(lo)
    return lo


def add_god_ray_cone(scene, name, loc, rot_deg, r_top, r_bot, depth, mat_beam):
    bpy.ops.mesh.primitive_cone_add(
        vertices=24,
        radius1=r_bot,
        radius2=r_top,
        depth=depth,
        end_fill_type="NOTHING",
        location=loc,
    )
    cone = bpy.context.active_object
    cone.name = name
    cone.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.ops.object.shade_smooth()
    cone.data.materials.append(mat_beam)
    # God-ray cones are pure optical light shafts — NEVER cast solid shadow rings onto robes or carpets!
    for attr in ("visible_shadow", "visible_diffuse", "visible_glossy", "visible_transmission"):
        try:
            setattr(cone, attr, False)
        except Exception:
            pass
    return cone


# ---------------------------------------------------------------------------
# Meshy GLB Importer (Auto-Normalize Height & Ground to Z=0)
# ---------------------------------------------------------------------------
def import_meshy_glb(scene, glb_path, name, target_height=2.4, location=(0.0, 3.0, 0.0), rot_z_deg=0.0, add_flame=None):
    """Imports a Meshy/Poly Haven .glb/.gltf PBR model, auto-decimates massive foliage, normalizes height, and grounds at Z=0."""
    if not glb_path or not os.path.isfile(glb_path):
        return None
    before = set(bpy.data.objects)
    try:
        bpy.ops.import_scene.gltf(filepath=glb_path)
    except Exception as exc:
        print(f"[blender-story] GLB import warning ({glb_path}): {exc}", flush=True)
        return None

    imported = [obj for obj in bpy.data.objects if obj not in before]
    meshes = [obj for obj in imported if obj.type == "MESH"]
    if not meshes:
        return None

    # Auto-decimate ultra-dense photoscanned foliage (>80k polys) so CPU Cycles RAM stays <500MB & BVH builds fast!
    for obj in meshes:
        try:
            poly_count = len(obj.data.polygons)
            if poly_count > 80000:
                dec = obj.modifiers.new(name="AutoDecimate", type="DECIMATE")
                dec.ratio = max(0.16, min(0.28, 32000.0 / float(poly_count)))
        except Exception:
            pass

    bpy.context.view_layer.update()
    root = bpy.data.objects.new(f"Meshy_{name}", None)
    scene.collection.objects.link(root)

    # Compute combined world bounding box across all imported meshes
    min_v = Vector((1e9, 1e9, 1e9))
    max_v = Vector((-1e9, -1e9, -1e9))
    for obj in meshes:
        for corner in obj.bound_box:
            wc = obj.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, wc.x)
            min_v.y = min(min_v.y, wc.y)
            min_v.z = min(min_v.z, wc.z)
            max_v.x = max(max_v.x, wc.x)
            max_v.y = max(max_v.y, wc.y)
            max_v.z = max(max_v.z, wc.z)

    size = max_v - min_v
    cur_h = max(0.001, size.z)
    scale_f = float(target_height) / cur_h
    cx = (min_v.x + max_v.x) * 0.5
    cy = (min_v.y + max_v.y) * 0.5
    base_z = min_v.z

    # Parent top-level imported roots to controller empty and center/ground cleanly
    top_roots = [obj for obj in imported if obj.parent is None]
    for obj in top_roots:
        obj.parent = root
        obj.location.x -= cx
        obj.location.y -= cy
        obj.location.z -= base_z

    root.scale = (scale_f, scale_f, scale_f)
    root.location = location
    root.rotation_euler = (0.0, 0.0, math.radians(rot_z_deg))

    wants_flame = bool(add_flame) if add_flame is not None else ("lantern" in str(name).lower() or "lantern" in os.path.basename(glb_path).lower())
    if wants_flame:
        for obj in meshes:
            oname = obj.name.lower()
            if "glass" in oname or "flame" in oname or "bulb" in oname:
                for mat in obj.data.materials:
                    if mat and mat.use_nodes:
                        bsdf = mat.node_tree.nodes.get("Principled BSDF")
                        if bsdf and "Emission Color" in bsdf.inputs:
                            bsdf.inputs["Emission Color"].default_value = (1.0, 0.68, 0.22, 1.0)
                            bsdf.inputs["Emission Strength"].default_value = 9.0
                        # Explicit LanternFlame point light handles direct lighting; avoid noisy glass mesh-light MIS
                        try:
                            mat.cycles.emission_sampling = "NONE"
                        except Exception:
                            pass
        ld = bpy.data.lights.new(f"LanternFlame_{name}", type="POINT")
        ld.energy = 135.0
        ld.shadow_soft_size = 0.22
        ld.color = (1.0, 0.68, 0.26)
        lo = bpy.data.objects.new(f"LanternFlame_{name}", ld)
        lo.location = (location[0], location[1], location[2] + float(target_height) * 0.38)
        scene.collection.objects.link(lo)

    return root


def add_floating_gold_motes(scene, mat_gold, frame_end, count=24, spread_x=4.5, y_center=3.0, z_min=0.4, z_max=5.4):
    """Animated 3D rising delicate golden dust sparkles for genuine cinema depth."""
    for i in range(min(count, 14)):
        x0 = ((i * 1.73) % (spread_x * 2)) - spread_x
        y0 = max(3.6, y_center + (((i * 2.11) % 5.0) - 2.0))
        z0 = z_min + ((i * 0.87) % (z_max - z_min))
        r = 0.008 + (i % 3) * 0.003
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x0, y0, z0))
        pt = bpy.context.active_object
        pt.data.materials.append(mat_gold)
        pt.keyframe_insert("location", frame=1)
        pt.location = (x0 + math.sin(i) * 0.35, y0, z0 + 1.15)
        pt.keyframe_insert("location", frame=frame_end)


def build_pointed_arch_3d(scene, name, loc, mat_stone, mat_gold, mat_glow=None, width=3.4, height=4.8, depth=0.8):
    curve = bpy.data.curves.new(name + "_c", type="CURVE")
    curve.dimensions = "3D"
    curve.extrude = depth * 0.45
    curve.bevel_depth = 0.06
    curve.bevel_resolution = 2
    sp = curve.splines.new("POLY")
    pts = []
    hw = width * 0.5
    sz = height * 0.56
    pts.append((-hw, 0.0, 0.0))
    pts.append((-hw, 0.0, sz))
    for i in range(1, 13):
        t = i / 12.0
        pts.append((-hw * (1.0 - t), 0.0, sz + (height - sz) * (math.sin(t * math.pi * 0.5) ** 0.78)))
    for i in range(1, 13):
        t = i / 12.0
        pts.append((hw * t, 0.0, sz + (height - sz) * (math.cos(t * math.pi * 0.5) ** 0.78)))
    pts.append((hw, 0.0, 0.0))
    sp.points.add(len(pts) - 1)
    for i, (px, py, pz) in enumerate(pts):
        sp.points[i].co = (px, py, pz, 1.0)

    o_gold = bpy.data.objects.new(name + "_gold", curve)
    o_gold.location = loc
    o_gold.data.materials.append(mat_gold)
    scene.collection.objects.link(o_gold)

    c_outer = curve.copy()
    c_outer.extrude = depth * 0.72
    c_outer.bevel_depth = 0.14
    o_stone = bpy.data.objects.new(name + "_stone", c_outer)
    o_stone.location = (loc[0], loc[1] + 0.12, loc[2] + 0.14)
    o_stone.scale = (1.14, 1.0, 1.05)
    o_stone.data.materials.append(mat_stone)
    scene.collection.objects.link(o_stone)

    # Open architectural arch by default (mat_glow=None shows starry dark sky cleanly through the arch!).
    # When subtle backdrop fill is provided, keep it soft obsidian/radial with ZERO blinding white rectangle!
    if mat_glow is not None:
        bm = bmesh.new()
        bm.faces.new([bm.verts.new((px * 0.96, 0.25, pz * 0.98)) for (px, py, pz) in pts])
        m = bpy.data.meshes.new(name + "_glow_m")
        bm.to_mesh(m)
        bm.free()
        o_glow = bpy.data.objects.new(name + "_glow", m)
        o_glow.location = loc
        o_glow.data.materials.append(mat_glow)
        scene.collection.objects.link(o_glow)


def build_column_3d(scene, x, y, mat_stone, mat_gold, h=5.8, r=0.34):
    # Tiered carved octagonal base plinth
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=r * 1.65, depth=0.22, location=(x, y, 0.11))
    pl1 = bpy.context.active_object
    pl1.rotation_euler.z = math.radians(22.5)
    pl1.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=r * 1.38, depth=0.22, location=(x, y, 0.31))
    pl2 = bpy.context.active_object
    pl2.rotation_euler.z = math.radians(22.5)
    pl2.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=12, major_radius=r * 1.10, minor_radius=0.045, location=(x, y, 0.43))
    bpy.context.active_object.data.materials.append(mat_gold)

    # Fluted octagonal/faceted stone shaft (catches crisp directional rim highlights!)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r, depth=h, location=(x, y, 0.42 + h * 0.5))
    c = bpy.context.active_object
    c.data.materials.append(mat_stone)

    # Mid-shaft decorative brass astragal band
    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=12, major_radius=r * 1.06, minor_radius=0.032, location=(x, y, 0.42 + h * 0.88))
    bpy.context.active_object.data.materials.append(mat_gold)

    # Stepped Muqarnas-inspired 3-tier carved capital + abacus
    bpy.ops.mesh.primitive_torus_add(major_segments=32, minor_segments=12, major_radius=r * 1.14, minor_radius=0.055, location=(x, y, 0.42 + h))
    bpy.context.active_object.data.materials.append(mat_gold)

    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=r * 1.12, radius2=r * 1.52, depth=0.24, location=(x, y, 0.54 + h))
    cap1 = bpy.context.active_object
    cap1.rotation_euler.z = math.radians(22.5)
    cap1.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, 0.72 + h))
    cap2 = bpy.context.active_object
    cap2.scale = (r * 3.1, r * 3.1, 0.16)
    cap2.data.materials.append(mat_stone)


def _set_bezier_auto_clamped(objs):
    """Apply smooth C2 BEZIER AUTO_CLAMPED handles to all animation F-curves on given Blender objects."""
    for obj in objs:
        try:
            ad = getattr(obj, "animation_data", None)
            action = getattr(ad, "action", None) if ad is not None else None
            if action is None:
                continue
            for fc in action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "BEZIER"
                    kp.handle_left_type = "AUTO_CLAMPED"
                    kp.handle_right_type = "AUTO_CLAMPED"
                fc.update()
        except Exception:
            pass


def _smooth_fcurves(obj):
    """Enforce C2-smooth BEZIER AUTO_CLAMPED handles on every F-Curve of a Blender object/data-block."""
    _set_bezier_auto_clamped((obj,))


def animate_camera_move(cam, start_loc, end_loc, target_start, target_end, frame_end, lens=None, proc_seed=None):
    """
    Calibrated 3D cinema camera trajectory with Track-To target + live per-shot lens (28..40mm)
    and seed micro-framing offsets.
    Uses explicit VERTICAL 36mm sensor fit and forward-dolly motion (minimal lateral swing)
    so the 3D floor plane aligns mathematically with the 2D character stage (horizonY≈825px,
    walkable foreground floor y=1066..1152px, rear landmarks y<=1028px) — zero floating or prop overlap!
    """
    scn = bpy.context.scene
    eff_lens = float(lens if lens is not None else scn.get("live_camera_lens_mm", 32.0) or 32.0)
    eff_lens = max(28.0, min(40.0, eff_lens))
    eff_seed = int(proc_seed if proc_seed is not None else scn.get("live_proc_seed", 0) or 0)

    if eff_seed != 0:
        dx = _seed_range(eff_seed, 101, -0.24, 0.24)
        dy = _seed_range(eff_seed, 102, -0.32, 0.32)
        dz = _seed_range(eff_seed, 103, -0.07, 0.08)
        tx = _seed_range(eff_seed, 104, -0.16, 0.16)
        tz = _seed_range(eff_seed, 105, -0.04, 0.05)
    else:
        dx = dy = dz = tx = tz = 0.0

    s_loc = (float(start_loc[0]) + dx, float(start_loc[1]) + dy, float(start_loc[2]) + dz)
    e_loc = (float(end_loc[0]) + dx * 0.85, float(end_loc[1]) + dy * 0.85, float(end_loc[2]) + dz)
    t_start = (float(target_start[0]) + tx, float(target_start[1]), float(target_start[2]) + tz)
    t_end = (float(target_end[0]) + tx * 0.85, float(target_end[1]), float(target_end[2]) + tz)

    cam.data.lens = eff_lens
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
    cam.data.dof.use_dof = False

    f_end = max(2, int(frame_end))
    target = bpy.data.objects.new("CamTarget", None)
    scn.collection.objects.link(target)
    target.location = t_start
    target.keyframe_insert("location", frame=1)
    target.location = t_end
    target.keyframe_insert("location", frame=f_end)

    cam.data.dof.focus_object = target
    track = cam.constraints.new(type="TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    cam.location = s_loc
    cam.keyframe_insert("location", frame=1)
    if f_end >= 4:
        mid_f = max(2, f_end // 2)
        cam.location = (
            (s_loc[0] + e_loc[0]) * 0.5,
            (s_loc[1] + e_loc[1]) * 0.5,
            (s_loc[2] + e_loc[2]) * 0.5 + 0.016,
        )
        cam.keyframe_insert("location", frame=mid_f)
    cam.location = e_loc
    cam.keyframe_insert("location", frame=f_end)
    _set_bezier_auto_clamped((cam, target))


def _add_flat_inlay_segment(scene, name, x0, y0, x1, y1, mat_inlay, width=0.012, z_pos=0.002):
    dx = float(x1) - float(x0)
    dy = float(y1) - float(y0)
    seg_len = math.hypot(dx, dy)
    if seg_len < 0.02:
        return None
    cx = (float(x0) + float(x1)) * 0.5
    cy = (float(y0) + float(y1)) * 0.5
    ang = math.atan2(dy, dx)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, z_pos), rotation=(0.0, 0.0, ang))
    ln = bpy.context.active_object
    ln.name = name
    ln.scale = (seg_len, width, 0.002)
    ln.data.materials.append(mat_inlay)
    return ln


def add_foreground_stage_floor(
    scene,
    mat_floor,
    mat_gold=None,
    with_tile_inlays=True,
    y_end=None,
    floor_pattern=None,
    proc_seed=None,
):
    """
    Open, unobstructed satin architectural foreground stage plane (z=0.0) for grounded 2D characters.
    When y_end is provided (e.g. y_end=7.6m for coastal promenade scenes), builds a 1:1 unscaled
    bmesh terrace from y=-14.0..y_end so Object-space PBR coordinates stay unstretched and characters
    (y=2.0..3.8m) stand 100% on smooth tiled stone with zero seam across their ankles!
    Supports 6 distinct smooth recessed architectural floor inlay patterns at z=0.002m!
    """
    if y_end is None:
        bpy.ops.mesh.primitive_plane_add(size=64.0, location=(0.0, 10.0, 0.0))
        bpy.context.active_object.data.materials.append(mat_floor)
    else:
        y0, y1 = -14.0, float(y_end)
        bm = bmesh.new()
        v0 = bm.verts.new((-32.0, y0, 0.0))
        v1 = bm.verts.new((32.0, y0, 0.0))
        v2 = bm.verts.new((32.0, y1, 0.0))
        v3 = bm.verts.new((-32.0, y1, 0.0))
        bm.faces.new((v0, v1, v2, v3))
        fm = bpy.data.meshes.new("StagePromenadeFloor_Mesh")
        bm.to_mesh(fm)
        bm.free()
        fo = bpy.data.objects.new("StagePromenadeFloor", fm)
        fo.data.materials.append(mat_floor)
        scene.collection.objects.link(fo)

    if with_tile_inlays and mat_gold is not None:
        p_seed = int(proc_seed if proc_seed is not None else scene.get("live_proc_seed", 0) or 0)
        raw_pat = str(floor_pattern if floor_pattern is not None else scene.get("live_floor_pattern", "") or "").strip().lower()
        if raw_pat not in ALL_LIVE_FLOOR_PATTERNS:
            raw_pat = ALL_LIVE_FLOOR_PATTERNS[_seed_u32(p_seed, 11) % len(ALL_LIVE_FLOOR_PATTERNS)] if p_seed != 0 else "perspective_gold_grid"

        gold_tint = scene.get("live_inlay_rgb")
        if isinstance(gold_tint, (list, tuple)) and len(gold_tint) == 3:
            inlay_a = tuple(max(0.08, min(0.75, float(c) * 0.44)) for c in gold_tint)
            inlay_b = tuple(max(0.12, min(0.92, float(c) * 0.66)) for c in gold_tint)
        else:
            inlay_a = (0.42, 0.30, 0.10)
            inlay_b = (0.62, 0.46, 0.17)

        # Subtle restrained antique gold/bronze inlay shader sitting recessed at z=0.002m (never thick distracting bars)
        mat_inlay = bpy.data.materials.get("PBRFloorTileInlay")
        if mat_inlay is None:
            mat_inlay = make_pbr_procedural_mat(
                "PBRFloorTileInlay",
                inlay_a,
                inlay_b,
                metallic=0.88,
                roughness_low=0.24,
                roughness_high=0.36,
                bump_strength=0.02,
                noise_scale=12.0,
                coat=0.40,
            )

        iy0 = -10.0
        iy1 = (float(y_end) - 0.12) if y_end is not None else 16.5
        gx_cy = (iy0 + iy1) * 0.5
        gx_len = max(1.0, iy1 - iy0)
        max_safe_y = iy1 - 0.25

        if raw_pat == "octagonal_star_inlay":
            # 2) Smooth recessed 8-point Islamic Khatam courtyard star + octagon border + outer promenade rails
            cy_star = min(3.15 + _seed_range(p_seed, 21, -0.35, 0.45), max_safe_y - 2.1)
            r_star = _seed_range(p_seed, 22, 1.85, 2.38)
            for rot_deg in (0.0, 45.0):
                pts = []
                for k in range(4):
                    ang = math.radians(rot_deg + k * 90.0)
                    pts.append((r_star * math.cos(ang), cy_star + r_star * math.sin(ang)))
                for k in range(4):
                    x0, y0_s = pts[k]
                    x1, y1_s = pts[(k + 1) % 4]
                    if y0_s <= max_safe_y and y1_s <= max_safe_y:
                        _add_flat_inlay_segment(scene, f"StarSq_{int(rot_deg)}_{k}", x0, y0_s, x1, y1_s, mat_inlay, width=0.011)
            r_oct = r_star * 1.18
            oct_pts = [
                (r_oct * math.cos(math.radians(22.5 + k * 45.0)), cy_star + r_oct * math.sin(math.radians(22.5 + k * 45.0)))
                for k in range(8)
            ]
            for k in range(8):
                x0, y0_s = oct_pts[k]
                x1, y1_s = oct_pts[(k + 1) % 8]
                if y0_s <= max_safe_y and y1_s <= max_safe_y:
                    _add_flat_inlay_segment(scene, f"OctRim_{k}", x0, y0_s, x1, y1_s, mat_inlay, width=0.012)
            rail_x = _seed_range(p_seed, 23, 3.25, 3.75)
            for sx in (-rail_x, rail_x):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, gx_cy, 0.002))
                ln = bpy.context.active_object
                ln.scale = (0.012, gx_len, 0.002)
                ln.data.materials.append(mat_inlay)

        elif raw_pat == "concentric_sanctuary_rings":
            # 3) Nested recessed golden sanctuary arcs/circles + subtle central compass axis
            cy_ring = min(3.35 + _seed_range(p_seed, 24, -0.30, 0.55), max_safe_y - 2.3)
            r_base = _seed_range(p_seed, 25, 1.05, 1.38)
            for r_idx, mult in enumerate((1.0, 1.48, 1.98, 2.48)):
                rad = r_base * mult
                if cy_ring + rad > max_safe_y + 0.15:
                    continue
                bpy.ops.mesh.primitive_torus_add(
                    major_segments=64,
                    minor_segments=10,
                    major_radius=rad,
                    minor_radius=0.011,
                    location=(0.0, cy_ring, 0.002),
                )
                rg = bpy.context.active_object
                rg.name = f"SanctuaryFloorRing_{r_idx}"
                rg.scale = (1.0, 1.0, 0.18)
                rg.data.materials.append(mat_inlay)
            _add_flat_inlay_segment(scene, "RingAxisY", 0.0, -6.5, 0.0, min(8.2, max_safe_y), mat_inlay, width=0.009)
            _add_flat_inlay_segment(scene, "RingAxisX", -3.8, cy_ring, 3.8, cy_ring, mat_inlay, width=0.009)

        elif raw_pat == "wide_travertine_slabs":
            # 4) Sleek wide horizontal & staggered diagonal/offset architectural stone joints
            slab_step = _seed_range(p_seed, 26, 2.65, 3.35)
            y_cur = -4.5 + _seed_range(p_seed, 27, -0.4, 0.4)
            row_idx = 0
            while y_cur <= max_safe_y:
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, y_cur, 0.002))
                ln = bpy.context.active_object
                ln.scale = (13.0, 0.011, 0.002)
                ln.data.materials.append(mat_inlay)
                y_next = min(max_safe_y, y_cur + slab_step)
                if y_next - y_cur > 0.45:
                    x_offsets = (-3.6, 0.0, 3.6) if (row_idx % 2 == 0) else (-1.85, 1.85)
                    diag_slant = _seed_range(p_seed, 28 + row_idx, -0.38, 0.38)
                    for j_i, jx in enumerate(x_offsets):
                        _add_flat_inlay_segment(
                            scene,
                            f"TravJoint_{row_idx}_{j_i}",
                            jx,
                            y_cur,
                            jx + diag_slant,
                            y_next,
                            mat_inlay,
                            width=0.010,
                        )
                y_cur += slab_step
                row_idx += 1

        elif raw_pat == "herringbone_courtyard":
            # 5) Chevron / angled hairline bronze inlays framed by central spine & courtyard borders
            border_x = _seed_range(p_seed, 31, 3.2, 3.7)
            for sx in (-border_x, 0.0, border_x):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, gx_cy, 0.002))
                ln = bpy.context.active_object
                ln.scale = (0.011, gx_len, 0.002)
                ln.data.materials.append(mat_inlay)
            chev_step = _seed_range(p_seed, 32, 1.55, 2.05)
            chev_rise = _seed_range(p_seed, 33, 1.05, 1.48)
            y_cur = -4.2
            c_idx = 0
            while y_cur + chev_rise <= max_safe_y:
                _add_flat_inlay_segment(scene, f"ChevL_{c_idx}", 0.0, y_cur + chev_rise, -border_x, y_cur, mat_inlay, width=0.010)
                _add_flat_inlay_segment(scene, f"ChevR_{c_idx}", 0.0, y_cur + chev_rise, border_x, y_cur, mat_inlay, width=0.010)
                y_cur += chev_step
                c_idx += 1

        elif raw_pat == "minimalist_mirror_seam":
            # 6) Sleek dual central promenade pin-stripe rails + single transverse sanctuary threshold
            rail_in = _seed_range(p_seed, 35, 1.48, 2.05)
            rail_out = rail_in + 0.11
            for sx in (-rail_out, -rail_in, rail_in, rail_out):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, gx_cy, 0.002))
                ln = bpy.context.active_object
                ln.scale = (0.009, gx_len, 0.002)
                ln.data.materials.append(mat_inlay)
            thresh_y = min(5.35 + _seed_range(p_seed, 36, -0.55, 0.65), max_safe_y)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, thresh_y, 0.002))
            t_ln = bpy.context.active_object
            t_ln.scale = (11.5, 0.013, 0.002)
            t_ln.data.materials.append(mat_inlay)

        else:
            # 1) perspective_gold_grid (varied perspective aisle spacing & transverse rhythm from proc_seed)
            if p_seed != 0:
                x_in = _seed_range(p_seed, 41, 1.38, 1.92)
                x_out = _seed_range(p_seed, 42, 2.95, 3.68)
                gx_list = (-x_out, -x_in, x_in, x_out)
                y_step = _seed_range(p_seed, 43, 2.15, 2.85)
                y_start = -2.2 + _seed_range(p_seed, 44, -0.35, 0.45)
                gy_list = []
                yv = y_start
                while yv <= (8.4 if y_end is None else max_safe_y):
                    if yv <= max_safe_y:
                        gy_list.append(yv)
                    yv += y_step
            else:
                gx_list = (-3.2, -1.6, 1.6, 3.2)
                gy_list = [gy for gy in (-2.0, 0.5, 3.0, 5.5, 8.0) if gy <= max_safe_y]

            for gx in gx_list:
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(gx, gx_cy, 0.002))
                ln = bpy.context.active_object
                ln.scale = (0.012, gx_len, 0.002)
                ln.data.materials.append(mat_inlay)
            for gy in gy_list:
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, gy, 0.002))
                ln = bpy.context.active_object
                ln.scale = (12.0, 0.012, 0.002)
                ln.data.materials.append(mat_inlay)


# ---------------------------------------------------------------------------
# Modular Live Parametric 3D Stage Layers (Synthesized Fresh Per Shot & Video!)
# ---------------------------------------------------------------------------
def _make_arch_curve_pts(style_kind, width, height, proc_seed=0):
    hw = float(width) * 0.5
    h = float(height)
    pts = []
    if style_kind == "horseshoe_cordoba":
        # Authentic Cordoba horseshoe: narrows at springline, then swells into >220-deg rounded horseshoe arc
        sz = h * 0.44
        waist = hw * 0.80
        rx = hw * 1.04
        rz = h - sz * 0.88
        cz = h - rz
        pts.append((-waist, 0.0, 0.0))
        pts.append((-waist, 0.0, sz * 0.78))
        steps = 26
        a_start = math.radians(206.0)
        a_end = math.radians(-26.0)
        for i in range(steps + 1):
            t = i / float(steps)
            ang = a_start + (a_end - a_start) * t
            px = rx * math.cos(ang)
            pz = max(sz * 0.72, cz + rz * math.sin(ang))
            pts.append((px, 0.0, pz))
        pts.append((waist, 0.0, sz * 0.78))
        pts.append((waist, 0.0, 0.0))
    elif style_kind == "multifoil_moroccan":
        # Scalloped Maghrebi/Moroccan polylobed arch (7 or 9 cusped foils along pointed trajectory)
        sz = h * 0.50
        lobes = 7 if (_seed_u32(proc_seed, 51) % 2 == 0) else 9
        pts.append((-hw, 0.0, 0.0))
        pts.append((-hw, 0.0, sz))
        steps = 36
        for i in range(steps + 1):
            t = i / float(steps)
            ang = math.pi * (1.0 - t)
            base_x = hw * math.cos(ang)
            base_z = sz + (h - sz) * (math.sin(ang) ** 0.76)
            cusp = 0.095 * hw * abs(math.sin(lobes * math.pi * t))
            nx = math.cos(ang)
            nz = math.sin(ang)
            pts.append((base_x + nx * cusp * 0.45, 0.0, base_z + nz * cusp))
        pts.append((hw, 0.0, sz))
        pts.append((hw, 0.0, 0.0))
    else:
        # Pointed Andalusian / Lancet / Arcade arch with seed-varied spring ratio
        spring_ratio = _seed_range(proc_seed, 52, 0.52, 0.60) if proc_seed else 0.56
        sz = h * spring_ratio
        pts.append((-hw, 0.0, 0.0))
        pts.append((-hw, 0.0, sz))
        for i in range(1, 13):
            t = i / 12.0
            pts.append((-hw * (1.0 - t), 0.0, sz + (h - sz) * (math.sin(t * math.pi * 0.5) ** 0.78)))
        for i in range(1, 13):
            t = i / 12.0
            pts.append((hw * t, 0.0, sz + (h - sz) * (math.cos(t * math.pi * 0.5) ** 0.78)))
        pts.append((hw, 0.0, 0.0))
    return pts


def _spawn_styled_arch_unit(scene, name, loc, style_kind, width, height, depth, proc_seed, mat_stone, mat_gold):
    pts = _make_arch_curve_pts(style_kind, width, height, proc_seed)
    curve = bpy.data.curves.new(name + "_c", type="CURVE")
    curve.dimensions = "3D"
    curve.extrude = depth * 0.42
    curve.bevel_depth = 0.042
    curve.bevel_resolution = 2
    sp = curve.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for i, (px, py, pz) in enumerate(pts):
        sp.points[i].co = (px, py, pz, 1.0)

    o_gold = bpy.data.objects.new(name + "_gold", curve)
    o_gold.location = loc
    o_gold.data.materials.append(mat_gold)
    scene.collection.objects.link(o_gold)

    c_outer = curve.copy()
    c_outer.extrude = depth * 0.72
    c_outer.bevel_depth = 0.11
    o_stone = bpy.data.objects.new(name + "_stone", c_outer)
    o_stone.location = (loc[0], loc[1] + 0.14, loc[2] + 0.14)
    o_stone.scale = (1.12, 1.0, 1.04)
    o_stone.data.materials.append(mat_stone)
    scene.collection.objects.link(o_stone)

    # Individual beveled sandstone voussoir blocks along the arch curve (kills smooth rubbery curve look!)
    arc_pts = pts[1:-1] if len(pts) > 4 else pts
    step = max(1, len(arc_pts) // 13)
    for v_idx, p_i in enumerate(range(0, len(arc_pts) - 1, step)):
        p0 = arc_pts[p_i]
        p1 = arc_pts[min(len(arc_pts) - 1, p_i + step)]
        mx = loc[0] + (p0[0] + p1[0]) * 0.5 * 1.07
        mz = loc[2] + (p0[2] + p1[2]) * 0.5 * 1.02 + 0.08
        dx = p1[0] - p0[0]
        dz = p1[2] - p0[2]
        seg_len = max(0.18, math.hypot(dx, dz))
        tang_ang = math.atan2(dz, dx)
        bpy.ops.mesh.primitive_cube_add(
            size=1.0,
            location=(mx, loc[1] + 0.04, mz),
            rotation=(0.0, -tang_ang, 0.0),
        )
        vb = bpy.context.active_object
        vb.name = f"{name}_Voussoir_{v_idx}"
        vb.scale = (seg_len * 0.90, depth * 0.62, 0.24)
        bev = vb.modifiers.new("Bevel", "BEVEL")
        bev.width = 0.018
        bev.segments = 2
        vb.data.materials.append(mat_gold if (style_kind == "horseshoe_cordoba" and v_idx % 2 == 0) else mat_stone)

    # Carved flanking stone impost moldings at arch springlines + apex keystone
    hw = float(width) * 0.55
    spring_z = float(height) * 0.52
    for side_s in (-1.0, 1.0):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(loc[0] + side_s * hw, loc[1] + 0.06, loc[2] + spring_z))
        imp = bpy.context.active_object
        imp.scale = (0.48, depth * 0.78, 0.16)
        imp.data.materials.append(mat_gold)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(loc[0], loc[1] + 0.02, loc[2] + float(height) * 1.035))
    ks = bpy.context.active_object
    ks.scale = (0.28, depth * 0.70, 0.34)
    ks.data.materials.append(mat_gold)


def build_live_parametric_archway(
    scene,
    arch_style,
    count,
    width,
    height,
    y_pos,
    proc_seed,
    mat_stone,
    mat_gold,
    mat_obsidian,
):
    """
    Synthesizes live parametric Islamic sanctuary architecture at y_pos (>= 8.0m) from `archStyle`,
    `archCount` (1..5), `archWidth` (2.5..4.6m), `archHeight` (4.2..5.9m), and `proceduralSeed`.
    Supports: pointed_andalusian, horseshoe_cordoba, multifoil_moroccan, twin_arcade,
    open_colonnade, domed_pavilion, minimalist_monolith, and none.
    """
    style = str(arch_style or "").strip().lower()
    if style == "none":
        return
    if style not in ALL_LIVE_ARCH_STYLES:
        style = ALL_LIVE_ARCH_STYLES[_seed_u32(proc_seed, 60) % (len(ALL_LIVE_ARCH_STYLES) - 1)]

    n_cnt = max(1, min(5, int(count or 1)))
    w = max(2.5, min(4.6, float(width or 3.4)))
    h = max(4.2, min(5.9, float(height or 5.0)))
    yp = max(7.8, float(y_pos or 8.6)) + _seed_range(proc_seed, 61, -0.25, 0.35)

    if style == "minimalist_monolith":
        pairs = max(1, min(3, (n_cnt + 1) // 2))
        base_span = w * 0.62
        for p_idx in range(pairs):
            px_abs = base_span + p_idx * 1.95
            ph = h * (1.0 - p_idx * 0.10)
            py = yp + p_idx * 0.65
            for side in (-1, 1):
                mx = side * px_abs
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(mx, py, ph * 0.5))
                mon = bpy.context.active_object
                mon.scale = (0.68, 0.92, ph)
                mon.data.materials.append(mat_obsidian if p_idx == 0 else mat_stone)
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(mx - side * 0.35, py - 0.04, ph * 0.5))
                trim = bpy.context.active_object
                trim.scale = (0.035, 0.94, ph * 0.92)
                trim.data.materials.append(mat_gold)
        return

    if style == "open_colonnade":
        # Always use an odd number of bays (3 or 5) so x=0.0 is an OPEN central golden archway,
        # NEVER a solid vertical stone pillar splitting the 9:16 portrait frame!
        bays = 5 if n_cnt >= 5 else 3
        total_span = min(10.2, bays * max(2.4, w * 0.78))
        col_xs = [-total_span * 0.5 + i * (total_span / float(bays)) for i in range(bays + 1)]
        col_h = h * 0.88
        for cx in col_xs:
            build_column_3d(scene, cx, yp, mat_stone, mat_gold, h=col_h, r=0.28)
        # Carved horizontal stone architrave + 24K gold frieze cornice spanning the colonnade
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, yp, col_h + 0.72))
        ent = bpy.context.active_object
        ent.scale = (total_span + 1.1, 0.78, 0.36)
        ent.data.materials.append(mat_stone)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, yp - 0.40, col_h + 0.92))
        frieze = bpy.context.active_object
        frieze.scale = (total_span + 1.2, 0.08, 0.08)
        frieze.data.materials.append(mat_gold)
        return

    if style == "domed_pavilion":
        span_x = max(1.65, w * 0.54)
        span_y = 1.35
        col_h = h * 0.72
        for sx in (-span_x, span_x):
            for sy in (-span_y, span_y):
                build_column_3d(scene, sx, yp + sy, mat_stone, mat_gold, h=col_h, r=0.27)
        _spawn_styled_arch_unit(scene, "PavFrontArch", (0.0, yp - span_y, 0.0), "pointed_andalusian", span_x * 1.92, col_h + 0.55, 0.65, proc_seed, mat_stone, mat_gold)
        _spawn_styled_arch_unit(scene, "PavRearArch", (0.0, yp + span_y, 0.0), "pointed_andalusian", span_x * 1.92, col_h + 0.55, 0.65, proc_seed, mat_stone, mat_gold)
        drum_z = col_h + 0.68
        dome_r = max(1.55, span_x * 0.98)
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=dome_r * 1.02, depth=0.34, location=(0.0, yp, drum_z))
        bpy.context.active_object.data.materials.append(mat_obsidian)
        bpy.ops.mesh.primitive_torus_add(major_segments=48, major_radius=dome_r * 1.03, minor_radius=0.045, location=(0.0, yp, drum_z + 0.17))
        bpy.context.active_object.data.materials.append(mat_gold)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=20, radius=dome_r, location=(0.0, yp, drum_z + 0.22))
        dome = bpy.context.active_object
        for v in dome.data.vertices:
            if v.co.z < -0.05:
                v.co.z = -0.05
            else:
                zn = v.co.z / max(0.01, dome_r)
                v.co.z = v.co.z * (1.12 + 0.22 * (zn ** 2))
        bpy.ops.object.shade_smooth()
        dome.data.materials.append(mat_stone)
        finial_z = drum_z + 0.22 + dome_r * 1.38
        bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.14, radius2=0.015, depth=0.75, location=(0.0, yp, finial_z + 0.32))
        bpy.context.active_object.data.materials.append(mat_gold)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.11, location=(0.0, yp, finial_z + 0.08))
        bpy.context.active_object.data.materials.append(mat_gold)
        return

    if style == "twin_arcade":
        # Grand open central arch + twin flanking arches (NEVER a central Y-pillar blocking 9:16 portrait!)
        sub_w = max(2.20, min(3.10, w * 0.78))
        sub_h = h * 0.96
        sub_style = "horseshoe_cordoba" if (_seed_u32(proc_seed, 63) % 2 == 1) else "pointed_andalusian"
        step_x = sub_w * 1.10
        for idx_s, sx in enumerate((-step_x, 0.0, step_x)):
            h_mul = 1.06 if sx == 0.0 else 0.90
            _spawn_styled_arch_unit(scene, f"TwinArch_{idx_s}", (sx, yp + (0.0 if sx == 0.0 else 0.22), 0.0), sub_style, sub_w * (1.06 if sx == 0.0 else 0.94), sub_h * h_mul, 0.76, proc_seed + idx_s, mat_stone, mat_gold)
        return

    # pointed_andalusian / horseshoe_cordoba / multifoil_moroccan: ALWAYS odd count (1, 3, 5)
    # so x=0.0 is ALWAYS an open heroic arch framing the Pixar character / starry sky (zero dead-center pole!)
    if n_cnt % 2 == 0:
        n_cnt = 3
    if n_cnt == 1:
        _spawn_styled_arch_unit(scene, "LiveHeroArch", (0.0, yp, 0.0), style, w, h, 0.80, proc_seed, mat_stone, mat_gold)
    else:
        unit_w = max(2.05, min(w, 9.8 / float(n_cnt)))
        step_x = unit_w * 1.12
        start_x = -0.5 * (n_cnt - 1) * step_x
        for i in range(n_cnt):
            dist_center = abs(i - 0.5 * (n_cnt - 1))
            scale_h = max(0.82, 1.0 - dist_center * 0.08)
            ax = start_x + i * step_x
            ay = yp + dist_center * 0.22
            _spawn_styled_arch_unit(
                scene,
                f"LiveArcade_{i}",
                (ax, ay, 0.0),
                style,
                unit_w * (0.94 if dist_center > 0 else 1.08),
                h * scale_h,
                0.76,
                proc_seed + i * 7,
                mat_stone,
                mat_gold,
            )


def build_live_column_layout(scene, column_layout, proc_seed, mat_stone, mat_gold, mat_obsidian):
    """
    Synthesizes parametric flanking courtyard columns while keeping central character stage
    (abs(x) < 3.2m, y < 7.6m) 100% open and unobstructed!
    """
    layout = str(column_layout or "").strip().lower()
    if layout == "none":
        return
    if layout not in ALL_LIVE_COLUMN_LAYOUTS:
        layout = ALL_LIVE_COLUMN_LAYOUTS[_seed_u32(proc_seed, 70) % (len(ALL_LIVE_COLUMN_LAYOUTS) - 1)]

    col_h = _seed_range(proc_seed, 71, 5.3, 6.3)
    if layout == "flanking_pair":
        cx = _seed_range(proc_seed, 72, 3.75, 4.35)
        y1 = _seed_range(proc_seed, 73, 2.5, 3.6)
        y2 = _seed_range(proc_seed, 74, 6.0, 7.2)
        for py in (y1, y2):
            build_column_3d(scene, -cx, py, mat_stone, mat_gold, h=col_h, r=0.33)
            build_column_3d(scene, cx, py, mat_stone, mat_gold, h=col_h, r=0.33)
    elif layout == "deep_hypostyle":
        cx_in = _seed_range(proc_seed, 75, 3.65, 4.10)
        cx_out = cx_in + _seed_range(proc_seed, 76, 2.05, 2.55)
        y0 = _seed_range(proc_seed, 77, 2.3, 3.1)
        for r_i in range(4):
            py = y0 + r_i * 2.95
            build_column_3d(scene, -cx_in, py, mat_stone, mat_gold, h=col_h, r=0.31)
            build_column_3d(scene, cx_in, py, mat_stone, mat_gold, h=col_h, r=0.31)
            if r_i >= 1:
                build_column_3d(scene, -cx_out, py + 0.4, mat_stone, mat_gold, h=col_h * 0.96, r=0.29)
                build_column_3d(scene, cx_out, py + 0.4, mat_stone, mat_gold, h=col_h * 0.96, r=0.29)
    elif layout == "wide_courtyard":
        cx = _seed_range(proc_seed, 78, 4.45, 5.15)
        for py in (3.2, 6.8, 10.4):
            build_column_3d(scene, -cx, py + _seed_range(proc_seed, 79, -0.3, 0.3), mat_stone, mat_gold, h=col_h * 1.04, r=0.36)
            build_column_3d(scene, cx, py + _seed_range(proc_seed, 79, -0.3, 0.3), mat_stone, mat_gold, h=col_h * 1.04, r=0.36)
    elif layout == "octagonal_pillars":
        cx = _seed_range(proc_seed, 80, 3.75, 4.35)
        for p_i, py in enumerate((2.9, 6.3, 9.7)):
            py_s = py + _seed_range(proc_seed, 81 + p_i, -0.25, 0.25)
            for side in (-1, 1):
                px = side * cx
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.42, depth=0.38, location=(px, py_s, 0.19))
                bpy.context.active_object.data.materials.append(mat_obsidian)
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.33, depth=col_h, location=(px, py_s, 0.38 + col_h * 0.5))
                pil = bpy.context.active_object
                pil.data.materials.append(mat_stone)
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.39, depth=0.10, location=(px, py_s, 0.38 + col_h))
                bpy.context.active_object.data.materials.append(mat_gold)
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.45, depth=0.26, location=(px, py_s, 0.54 + col_h))
                bpy.context.active_object.data.materials.append(mat_obsidian)


def add_live_horizon_backdrop(scene, backdrop_kind, proc_seed, mat_stone, mat_obsidian, mat_gold, mat_water):
    """
    Synthesizes distant horizon silhouettes strictly at y = 12.5..22.0m behind all midground architecture:
      - distant_minaret_skyline
      - misty_mountain_silhouettes
      - rolling_far_dunes
      - cypress_garden_wall
      - starry_open_infinity
      - moonlit_sea_horizon
    """
    kind = str(backdrop_kind or "").strip().lower()
    if not kind:
        return
    if kind not in ALL_LIVE_HORIZON_BACKDROPS:
        kind = ALL_LIVE_HORIZON_BACKDROPS[_seed_u32(proc_seed, 110) % len(ALL_LIVE_HORIZON_BACKDROPS)]

    if kind == "distant_minaret_skyline":
        yh = _seed_range(proc_seed, 111, 15.6, 18.8)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, yh + 0.5, 0.55))
        wall = bpy.context.active_object
        wall.scale = (26.0, 0.35, 1.1)
        wall.data.materials.append(mat_obsidian)

        # 2..4 asymmetric slender minarets + 1..3 silhouetted domes
        minaret_slots = [-6.2, -3.4, 3.1, 5.9]
        n_min = 2 + (_seed_u32(proc_seed, 112) % 3)
        offset_idx = _seed_u32(proc_seed, 113) % len(minaret_slots)
        for m_i in range(n_min):
            base_x = minaret_slots[(offset_idx + m_i) % len(minaret_slots)] + _seed_range(proc_seed, 114 + m_i, -0.55, 0.55)
            mh = _seed_range(proc_seed, 120 + m_i, 3.9, 6.4)
            my = yh + _seed_range(proc_seed, 125 + m_i, -0.6, 1.4)
            bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.24, depth=mh, location=(base_x, my, mh * 0.5))
            bpy.context.active_object.data.materials.append(mat_obsidian)
            bpy.ops.mesh.primitive_torus_add(major_segments=20, major_radius=0.31, minor_radius=0.045, location=(base_x, my, mh * 0.76))
            bpy.context.active_object.data.materials.append(mat_gold)
            bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=0.26, radius2=0.02, depth=1.05, location=(base_x, my, mh + 0.52))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.07, location=(base_x, my, mh + 1.10))
            bpy.context.active_object.data.materials.append(mat_gold)

        # Architectural Islamic mosque domes strictly off-center (|dx| >= 3.2m) on carved stone drums + gold finials
        # (NEVER a glossy black sphere sitting on the floor in the middle of the arch opening!)
        dome_slots = [-4.6, 4.4, -7.2]
        n_domes = 2
        for d_i in range(n_domes):
            dx = dome_slots[d_i % len(dome_slots)] + _seed_range(proc_seed, 131 + d_i, -0.45, 0.45)
            dr = _seed_range(proc_seed, 135 + d_i, 1.05, 1.45)
            dy = yh + 0.65 + d_i * 0.45
            # Cylindrical stone building drum supporting the dome
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=dr * 1.04, depth=1.9, location=(dx, dy, 0.95))
            drum = bpy.context.active_object
            drum.data.materials.append(mat_stone)
            # Matte sandstone dome crown + gold finial spire
            bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=dr, location=(dx, dy, 1.85))
            dm = bpy.context.active_object
            dm.scale = (1.0, 0.92, 0.88)
            bpy.ops.object.shade_smooth()
            dm.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.07, radius2=0.01, depth=0.65, location=(dx, dy, 1.85 + dr * 0.88 + 0.28))
            bpy.context.active_object.data.materials.append(mat_gold)

    elif kind == "misty_mountain_silhouettes":
        n_peaks = 4 + (_seed_u32(proc_seed, 140) % 3)
        for p_i in range(n_peaks):
            t = p_i / float(max(1, n_peaks - 1))
            px = -8.2 + t * 16.4 + _seed_range(proc_seed, 141 + p_i, -1.1, 1.1)
            py = _seed_range(proc_seed, 150 + p_i, 14.5, 21.2)
            pr = _seed_range(proc_seed, 160 + p_i, 3.2, 5.8)
            ph = _seed_range(proc_seed, 170 + p_i, 3.8, 7.6)
            bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=pr, radius2=0.14, depth=ph, location=(px, py, ph * 0.44))
            pk = bpy.context.active_object
            pk.rotation_euler = (0.0, 0.0, _seed_range(proc_seed, 180 + p_i, -0.6, 0.6))
            pk.scale = (1.25, 0.72, 1.0)
            pk.data.materials.append(mat_obsidian if p_i % 2 == 0 else mat_stone)

    elif kind == "rolling_far_dunes":
        yh = _seed_range(proc_seed, 190, 16.5, 18.5)
        phase_a = _seed_range(proc_seed, 191, 0.0, 6.28)
        phase_b = _seed_range(proc_seed, 192, 0.0, 6.28)
        amp = _seed_range(proc_seed, 193, 0.85, 1.55)
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=20, size=28.0, location=(0.0, yh, 0.0))
        dn = bpy.context.active_object
        dn.scale = (1.15, 0.32, 1.0)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        for v in dn.data.vertices:
            wy = v.co.y + yh
            if wy < 12.6:
                v.co.z = -0.22
            else:
                ramp = min(1.0, (wy - 12.6) / 2.6)
                crest = math.sin(v.co.x * 0.28 + phase_a) * 0.75 + math.cos(wy * 0.35 + phase_b) * 0.55 + 0.95
                v.co.z = -0.22 * (1.0 - ramp) + max(0.05, crest * amp) * ramp
        bpy.ops.object.shade_smooth()
        dn.data.materials.append(mat_stone)

    elif kind == "cypress_garden_wall":
        yw = _seed_range(proc_seed, 200, 13.4, 15.6)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, yw, 0.82))
        gw = bpy.context.active_object
        gw.scale = (24.0, 0.28, 1.64)
        gw.data.materials.append(mat_stone)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, yw, 1.66))
        cop = bpy.context.active_object
        cop.scale = (24.1, 0.34, 0.05)
        cop.data.materials.append(mat_gold)

        n_cyp = 5 + (_seed_u32(proc_seed, 201) % 4)
        for c_i in range(n_cyp):
            t = c_i / float(max(1, n_cyp - 1))
            cx = -6.8 + t * 13.6 + _seed_range(proc_seed, 202 + c_i, -0.55, 0.55)
            if abs(cx) < 1.35:
                cx += 1.65 if cx >= 0 else -1.65
            ch = _seed_range(proc_seed, 212 + c_i, 3.2, 5.2)
            cy = yw + _seed_range(proc_seed, 222 + c_i, 0.45, 1.35)
            bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.44, radius2=0.04, depth=ch, location=(cx, cy, 0.9 + ch * 0.5))
            cyp = bpy.context.active_object
            bpy.ops.object.shade_smooth()
            cyp.data.materials.append(mat_obsidian)

    elif kind == "moonlit_sea_horizon":
        ys = _seed_range(proc_seed, 230, 12.8, 14.2)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, ys, 0.06))
        curb = bpy.context.active_object
        curb.scale = (26.0, 0.20, 0.14)
        curb.data.materials.append(mat_obsidian)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, ys, 0.135))
        trim = bpy.context.active_object
        trim.scale = (26.0, 0.03, 0.012)
        trim.data.materials.append(mat_gold)

        bpy.ops.mesh.primitive_grid_add(x_subdivisions=28, y_subdivisions=18, size=18.0, location=(0.0, ys + 9.2, -0.14))
        sea_h = bpy.context.active_object
        sea_h.scale = (1.6, 1.0, 1.0)
        bpy.ops.object.shade_smooth()
        sea_h.data.materials.append(mat_water)

        for side in (-1, 1):
            hx = side * _seed_range(proc_seed, 231 + (1 if side > 0 else 0), 5.6, 8.2)
            bpy.ops.mesh.primitive_cone_add(vertices=7, radius1=2.8, radius2=0.3, depth=2.2, location=(hx, ys + 6.8, 0.85))
            hd = bpy.context.active_object
            hd.scale = (1.5, 0.8, 1.0)
            hd.data.materials.append(mat_obsidian)

    else:
        # starry_open_infinity: ultra-clean distant horizon threshold leaving deep night sky open
        yi = _seed_range(proc_seed, 240, 16.5, 19.8)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, yi, 0.10))
        pl = bpy.context.active_object
        pl.scale = (28.0, 0.22, 0.20)
        pl.data.materials.append(mat_obsidian)


def _build_crescent_moon_mesh(scene, name, loc, radius, tilt_deg, mat_moon):
    """Builds a crisp bmesh 3D sickle crescent moon in the upper sky (zero boolean artifacts)."""
    bm = bmesh.new()
    segs = 36
    r_out = float(radius)
    r_in = r_out * 0.84
    shift_x = r_out * 0.42
    shift_z = r_out * 0.14
    outer_verts = []
    inner_verts = []
    # Arc from -132 deg to +132 deg centered opposite the cutout
    ang_span = math.radians(132.0)
    for i in range(segs + 1):
        u = -1.0 + 2.0 * (i / float(segs))
        ang = u * ang_span + math.pi
        ox = r_out * math.cos(ang)
        oz = r_out * math.sin(ang)
        # Smoothly pinch tips to meet at u = +-1
        pinch = 1.0 - (u * u)
        ix = ox + shift_x * pinch
        iz = oz + shift_z * pinch
        # Clamp inner arc inside outer radius
        outer_verts.append(bm.verts.new((ox, 0.0, oz)))
        inner_verts.append(bm.verts.new((ix * (r_in / max(0.01, r_out)) + shift_x * 0.36 * pinch, -0.01, iz * (r_in / max(0.01, r_out)) + shift_z * 0.36 * pinch)))

    for i in range(segs):
        bm.faces.new((outer_verts[i], outer_verts[i + 1], inner_verts[i + 1], inner_verts[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    m = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(m)
    bm.free()
    obj = bpy.data.objects.new(name, m)
    obj.location = loc
    obj.rotation_euler = (0.0, math.radians(tilt_deg), 0.0)
    obj.data.materials.append(mat_moon)
    scene.collection.objects.link(obj)
    return obj


def add_live_celestial_feature(scene, celestial_kind, proc_seed, pal, mat_glow, mat_beam):
    """
    Synthesizes live upper-sky celestial lighting & geometry per shot:
      - crescent_left | crescent_right
      - full_moon_halo
      - low_dawn_glow
      - starfield_only
      - divine_zenith_shaft
    """
    kind = str(celestial_kind or "").strip().lower()
    if not kind:
        return
    if kind not in ALL_LIVE_CELESTIAL_BODIES:
        kind = ALL_LIVE_CELESTIAL_BODIES[_seed_u32(proc_seed, 250) % len(ALL_LIVE_CELESTIAL_BODIES)]

    mat_moon = make_pbr_procedural_mat(
        "PBRLiveCelestialMoon",
        pal["glow"],
        (1.0, 0.95, 0.82),
        metallic=0.0,
        roughness_low=0.15,
        roughness_high=0.25,
        bump_strength=0.0,
        noise_scale=3.0,
        emit_rgb=pal["glow"],
        emit_strength=1.45,
    )

    if kind in ("crescent_left", "crescent_right"):
        side = -1.0 if kind == "crescent_left" else 1.0
        mx = side * _seed_range(proc_seed, 251, 1.55, 2.75)
        mz = _seed_range(proc_seed, 252, 6.35, 7.65)
        mr = _seed_range(proc_seed, 253, 0.62, 0.92)
        tilt = side * _seed_range(proc_seed, 254, 14.0, 34.0)
        _build_crescent_moon_mesh(scene, "LiveCrescentMoon", (mx, 21.2, mz), mr, tilt, mat_moon)

    elif kind == "full_moon_halo":
        mx = _seed_range(proc_seed, 255, -2.1, 2.1)
        mz = _seed_range(proc_seed, 256, 6.45, 7.75)
        mr = _seed_range(proc_seed, 257, 0.62, 0.88)
        bpy.ops.mesh.primitive_circle_add(
            vertices=48,
            radius=mr,
            fill_type="NGON",
            location=(mx, 21.5, mz),
            rotation=(math.radians(90.0), 0.0, 0.0),
        )
        bpy.context.active_object.data.materials.append(mat_moon)
        bpy.ops.mesh.primitive_torus_add(
            major_segments=48,
            major_radius=mr * 1.42,
            minor_radius=0.08,
            location=(mx, 21.55, mz),
            rotation=(math.radians(90.0), 0.0, 0.0),
        )
        bpy.context.active_object.data.materials.append(mat_beam)

    elif kind == "low_dawn_glow":
        dx = _seed_range(proc_seed, 258, -1.6, 1.6)
        bpy.ops.mesh.primitive_circle_add(
            vertices=48,
            radius=_seed_range(proc_seed, 259, 1.35, 1.95),
            fill_type="NGON",
            location=(dx, 20.8, _seed_range(proc_seed, 260, 1.65, 2.35)),
            rotation=(math.radians(90.0), 0.0, 0.0),
        )
        bpy.context.active_object.data.materials.append(mat_glow)
        add_god_ray_cone(scene, "LiveDawnRay", (dx, 14.2, 4.8), (-24, 0, 0), 1.1, 4.4, 11.2, mat_beam)

    elif kind == "divine_zenith_shaft":
        n_rays = 2 + (_seed_u32(proc_seed, 261) % 2)
        for r_i in range(n_rays):
            rx = _seed_range(proc_seed, 262 + r_i, -1.8, 1.8)
            ry = _seed_range(proc_seed, 266 + r_i, 8.2, 12.2)
            tilt_y = _seed_range(proc_seed, 270 + r_i, -14.0, 14.0)
            add_god_ray_cone(scene, f"LiveZenithShaft_{r_i}", (rx, ry, 6.2), (-16, tilt_y, 0), 0.65, 2.95, 10.6, mat_beam)

    else:
        # starfield_only: crisp upper-sky 3D star constellation cluster
        n_stars = 10 + (_seed_u32(proc_seed, 275) % 7)
        for s_i in range(n_stars):
            sx = _seed_range(proc_seed, 280 + s_i, -5.6, 5.6)
            sy = _seed_range(proc_seed, 300 + s_i, 19.5, 23.0)
            sz = _seed_range(proc_seed, 320 + s_i, 5.2, 8.6)
            sr = _seed_range(proc_seed, 340 + s_i, 0.028, 0.058)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=sr, location=(sx, sy, sz))
            bpy.context.active_object.data.materials.append(mat_moon)


def _spawn_single_brass_lantern_rig(scene, name, pivot_loc, cord_len, scale_f, mat_gold, mat_lantern_glass, glow_rgb, add_light=False):
    piv = bpy.data.objects.new(name, None)
    piv.location = pivot_loc
    scene.collection.objects.link(piv)

    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.015 * scale_f, depth=cord_len, location=(0.0, 0.0, -cord_len * 0.5))
    rod = bpy.context.active_object
    rod.data.materials.append(mat_gold)
    rod.parent = piv

    body_z = -cord_len - 0.24 * scale_f
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.22 * scale_f, depth=0.48 * scale_f, location=(0.0, 0.0, body_z))
    core = bpy.context.active_object
    core.data.materials.append(mat_lantern_glass)
    core.parent = piv

    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.31 * scale_f, radius2=0.05 * scale_f, depth=0.28 * scale_f, location=(0.0, 0.0, body_z + 0.36 * scale_f))
    cap = bpy.context.active_object
    cap.data.materials.append(mat_gold)
    cap.parent = piv

    bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.24 * scale_f, radius2=0.025 * scale_f, depth=0.22 * scale_f, location=(0.0, 0.0, body_z - 0.34 * scale_f), rotation=(math.pi, 0.0, 0.0))
    fin = bpy.context.active_object
    fin.data.materials.append(mat_gold)
    fin.parent = piv

    if add_light:
        lt = add_point_light(scene, name + "_Glow", (0.0, 0.0, body_z), 185.0 * scale_f, radius=0.45, color=glow_rgb)
        lt.parent = piv
    return piv


def add_live_hanging_elements(scene, hanging_kind, proc_seed, frame_count, mat_gold, mat_lantern_glass, pal):
    """
    Synthesizes keyframed overhead sanctuary elements per shot:
      - swaying_brass_lanterns
      - suspended_noor_orbs
      - draped_arch_lamps
      - none
    """
    kind = str(hanging_kind or "").strip().lower()
    if kind in ("", "none"):
        return
    if kind not in ALL_LIVE_HANGING_ELEMENTS:
        kind = ALL_LIVE_HANGING_ELEMENTS[_seed_u32(proc_seed, 360) % (len(ALL_LIVE_HANGING_ELEMENTS) - 1)]

    end_f = max(2, int(frame_count))
    mid_f = max(2, end_f // 2)

    if kind == "swaying_brass_lanterns":
        pairs = 1 + (_seed_u32(proc_seed, 361) % 2)
        for p_i in range(pairs):
            lx = _seed_range(proc_seed, 362 + p_i, 1.55, 2.75)
            ly = _seed_range(proc_seed, 366 + p_i, 4.2, 7.2) + p_i * 1.65
            cord = _seed_range(proc_seed, 370 + p_i, 1.15, 1.95)
            sc_f = _seed_range(proc_seed, 374 + p_i, 0.78, 1.05)
            for s_idx, side in enumerate((-1, 1)):
                piv = _spawn_single_brass_lantern_rig(
                    scene,
                    f"LiveLantern_{p_i}_{s_idx}",
                    (side * lx, ly, 5.85),
                    cord,
                    sc_f,
                    mat_gold,
                    mat_lantern_glass,
                    pal["glow"],
                    add_light=(p_i == 0),
                )
                sway_deg = _seed_range(proc_seed, 380 + p_i * 2 + s_idx, 4.5, 8.5) * side
                piv.rotation_euler = (0.0, math.radians(-sway_deg), 0.0)
                piv.keyframe_insert("rotation_euler", frame=1)
                piv.rotation_euler = (0.0, math.radians(sway_deg), 0.0)
                piv.keyframe_insert("rotation_euler", frame=mid_f)
                piv.rotation_euler = (0.0, math.radians(-sway_deg * 0.7), 0.0)
                piv.keyframe_insert("rotation_euler", frame=end_f)

    elif kind == "suspended_noor_orbs":
        n_orbs = 3 + (_seed_u32(proc_seed, 390) % 3)
        for o_i in range(n_orbs):
            t = (o_i / float(max(1, n_orbs - 1))) - 0.5
            ox = t * _seed_range(proc_seed, 391, 4.2, 5.8) + _seed_range(proc_seed, 392 + o_i, -0.35, 0.35)
            oy = _seed_range(proc_seed, 400 + o_i, 5.2, 8.2)
            oz = _seed_range(proc_seed, 410 + o_i, 3.35, 4.65)
            rad = _seed_range(proc_seed, 420 + o_i, 0.14, 0.24)

            orb_root = bpy.data.objects.new(f"LiveNoorOrb_{o_i}", None)
            orb_root.location = (ox, oy, oz)
            scene.collection.objects.link(orb_root)

            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rad, location=(0.0, 0.0, 0.0))
            sp = bpy.context.active_object
            bpy.ops.object.shade_smooth()
            sp.data.materials.append(mat_lantern_glass)
            sp.parent = orb_root

            bpy.ops.mesh.primitive_torus_add(
                major_segments=28,
                major_radius=rad * 1.38,
                minor_radius=0.014,
                location=(0.0, 0.0, 0.0),
                rotation=(math.radians(32.0), math.radians(24.0 * (1 if o_i % 2 == 0 else -1)), 0.0),
            )
            rg = bpy.context.active_object
            rg.data.materials.append(mat_gold)
            rg.parent = orb_root

            bob = _seed_range(proc_seed, 430 + o_i, 0.16, 0.28) * (1.0 if o_i % 2 == 0 else -1.0)
            orb_root.location = (ox, oy, oz - bob * 0.5)
            orb_root.keyframe_insert("location", frame=1)
            orb_root.location = (ox, oy, oz + bob * 0.5)
            orb_root.keyframe_insert("location", frame=mid_f)
            orb_root.location = (ox, oy, oz - bob * 0.3)
            orb_root.keyframe_insert("location", frame=end_f)

    elif kind == "draped_arch_lamps":
        span_hw = _seed_range(proc_seed, 440, 2.35, 3.15)
        cy = _seed_range(proc_seed, 441, 5.8, 7.6)
        z_anchor = _seed_range(proc_seed, 442, 4.95, 5.55)
        sag = _seed_range(proc_seed, 443, 0.55, 0.92)

        cc = bpy.data.curves.new("DrapedArchChain_c", type="CURVE")
        cc.dimensions = "3D"
        cc.bevel_depth = 0.014
        cc.bevel_resolution = 1
        sp = cc.splines.new("POLY")
        n_pts = 17
        sp.points.add(n_pts - 1)
        for i in range(n_pts):
            u = -1.0 + 2.0 * (i / float(n_pts - 1))
            px = u * span_hw
            pz = z_anchor - sag * (1.0 - u * u)
            sp.points[i].co = (px, cy, pz, 1.0)
        chain_obj = bpy.data.objects.new("DrapedArchChain", cc)
        chain_obj.data.materials.append(mat_gold)
        scene.collection.objects.link(chain_obj)

        for l_i, u in enumerate((-0.58, 0.0, 0.58)):
            px = u * span_hw
            pz = z_anchor - sag * (1.0 - u * u)
            piv = _spawn_single_brass_lantern_rig(
                scene,
                f"DrapedLamp_{l_i}",
                (px, cy, pz),
                0.38,
                0.68,
                mat_gold,
                mat_lantern_glass,
                pal["glow"],
                add_light=(l_i == 1),
            )
            for k in range(5):
                prog = k / 4.0
                kf = max(1, min(end_f, int(round(1 + prog * max(1, end_f - 1)))))
                ang_deg = 4.6 * math.sin(prog * math.pi * 1.5 + l_i * 0.95)
                pitch_deg = 1.4 * math.cos(prog * math.pi * 1.5 + l_i * 1.2)
                piv.rotation_euler = (math.radians(pitch_deg), math.radians(ang_deg), 0.0)
                piv.keyframe_insert("rotation_euler", frame=kf)
            _set_bezier_auto_clamped((piv,))


def build_sculpted_ark_3d(scene, location, mat_wood, mat_gold, mat_lantern_glass, glow_rgb):
    """
    Graceful curved wooden Ark silhouette (smooth lofted bmesh hull + rising tapered prow/stern +
    gold gunwale sheer rail + arched timber deckhouse + warm sanctuary lantern glow).
    """
    ark = bpy.data.objects.new("ProceduralArk", None)
    ark.location = location
    scene.collection.objects.link(ark)

    # 1. Curved lofted timber ship hull with tapered bow/stern & rising crescent sheer
    bm = bmesh.new()
    stations = 19
    profile_n = 9
    half_len = 2.85
    rings = []
    for si in range(stations):
        u = -1.0 + 2.0 * (si / float(stations - 1))  # -1 stern .. +1 prow
        x = u * half_len
        taper = max(0.035, math.cos(u * math.pi * 0.485)) ** 0.72
        beam_hw = 0.96 * taper
        z_sheer = 0.92 + 0.52 * (u * u) + 0.10 * u
        z_keel = -0.14 + 0.30 * (u ** 4)
        ring = []
        for pi in range(profile_n):
            ang = -math.pi * 0.5 + math.pi * (pi / float(profile_n - 1))  # -pi/2 port .. +pi/2 starboard
            s_ang = math.sin(ang)
            c_ang = math.cos(ang)
            vy = beam_hw * s_ang
            vz = z_sheer - (z_sheer - z_keel) * (c_ang ** 0.78)
            ring.append(bm.verts.new((x, vy, vz)))
        rings.append(ring)

    for si in range(stations - 1):
        r0, r1 = rings[si], rings[si + 1]
        for pi in range(profile_n - 1):
            bm.faces.new((r0[pi], r1[pi], r1[pi + 1], r0[pi + 1]))
        # Deck planks closing port-to-starboard gunwales
        bm.faces.new((r0[-1], r1[-1], r1[0], r0[0]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    hull_mesh = bpy.data.meshes.new("ArkCurvedHull_Mesh")
    bm.to_mesh(hull_mesh)
    bm.free()
    for poly in hull_mesh.polygons:
        poly.use_smooth = True
    hull_obj = bpy.data.objects.new("ArkCurvedHull", hull_mesh)
    hull_obj.data.materials.append(mat_wood)
    hull_obj.parent = ark
    scene.collection.objects.link(hull_obj)

    # 2. Subtle curved 24K gold sheer trim rails along port & starboard gunwales
    for side in (-1, 1):
        rc = bpy.data.curves.new(f"ArkSheerRail_{side}", type="CURVE")
        rc.dimensions = "3D"
        rc.bevel_depth = 0.022
        rc.bevel_resolution = 2
        sp = rc.splines.new("POLY")
        sp.points.add(stations - 1)
        for si in range(stations):
            u = -1.0 + 2.0 * (si / float(stations - 1))
            x = u * half_len
            taper = max(0.035, math.cos(u * math.pi * 0.485)) ** 0.72
            vy = side * 0.97 * taper
            vz = 0.93 + 0.52 * (u * u) + 0.10 * u
            sp.points[si].co = (x, vy, vz, 1.0)
        ro = bpy.data.objects.new(f"ArkSheerRailObj_{side}", rc)
        ro.data.materials.append(mat_gold)
        ro.parent = ark
        scene.collection.objects.link(ro)

    # 3. Graceful arched timber deck cabin + warm amber sanctuary windows & prow lantern
    bm_cab = bmesh.new()
    cab_stations = 9
    cab_prof = 9
    cab_rings = []
    for si in range(cab_stations):
        u = -1.0 + 2.0 * (si / float(cab_stations - 1))
        cx = u * 1.18
        cw = 0.54 * (1.0 - 0.14 * (u * u))
        cz_base = 0.86
        cz_top = 1.62 - 0.06 * (u * u)
        c_ring = [
            bm_cab.verts.new((cx, -cw, cz_base)),
            bm_cab.verts.new((cx, -cw * 0.96, cz_base + 0.52)),
        ]
        for ai in range(cab_prof - 4):
            t = (ai + 1) / float(cab_prof - 3)
            ang = -math.pi * 0.5 + math.pi * t
            c_ring.append(bm_cab.verts.new((cx, cw * 0.96 * math.sin(ang), cz_base + 0.52 + (cz_top - (cz_base + 0.52)) * math.cos(ang))))
        c_ring.append(bm_cab.verts.new((cx, cw * 0.96, cz_base + 0.52)))
        c_ring.append(bm_cab.verts.new((cx, cw, cz_base)))
        cab_rings.append(c_ring)

    for si in range(cab_stations - 1):
        r0, r1 = cab_rings[si], cab_rings[si + 1]
        for pi in range(len(r0) - 1):
            bm_cab.faces.new((r0[pi], r1[pi], r1[pi + 1], r0[pi + 1]))
    bm_cab.faces.new(cab_rings[0][::-1])
    bm_cab.faces.new(cab_rings[-1])
    bmesh.ops.recalc_face_normals(bm_cab, faces=bm_cab.faces)
    cab_mesh = bpy.data.meshes.new("ArkCabin_Mesh")
    bm_cab.to_mesh(cab_mesh)
    bm_cab.free()
    for poly in cab_mesh.polygons:
        poly.use_smooth = True
    cab_obj = bpy.data.objects.new("ArkCabin", cab_mesh)
    cab_obj.data.materials.append(mat_wood)
    cab_obj.parent = ark
    scene.collection.objects.link(cab_obj)

    # Warm amber lantern windows along the cabin side + prow sanctuary lantern
    for wx in (-0.58, 0.0, 0.58):
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.09, depth=1.06, location=(wx, 0.0, 1.22), rotation=(math.radians(90), 0.0, 0.0))
        win = bpy.context.active_object
        win.scale = (0.75, 1.15, 1.0)
        win.data.materials.append(mat_lantern_glass)
        win.parent = ark

    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.11, location=(2.42, 0.0, 1.48))
    prow_lamp = bpy.context.active_object
    prow_lamp.data.materials.append(mat_lantern_glass)
    prow_lamp.parent = ark

    ark_lt = add_point_light(scene, "ArkSanctuaryGlow", (0.8, -0.45, 1.55), 145.0, radius=0.75, color=glow_rgb)
    ark_lt.parent = ark
    return ark


def build_embedded_3d_actor_card(scene, cam, actor_spec, pal, frame_count):
    """
    TRUE 2D-IN-3D RAYTRACED STAGE ACTOR ENGINE (Native Blender 4.2 Cycles Cutout Card):
    Places the per-sentence animated 100% Salafi Halal faceless 2D character/effect PNG sequence
    PHYSICALLY INSIDE the 3D Cycles world at Z=0.000m on the real 3D floor!
      - Casts REAL alpha-masked 3D Cycles shadows onto marble/sand/stone/steps
      - Reflects PHYSICALLY in glossy PBR marble floors with genuine roughness/Fresnel
      - Receives REAL Cycles Area/Point/HDRI lighting + backlit translucency from the 3D sanctuary arch
      - Moves physically through 3D depth (startY -> endY) with LOCKED_TRACK camera parallax + DoF focus
      - Emits real dynamic 3D golden bounce light onto nearby floor tiles & columns via ActorGlowLight
    """
    if not isinstance(actor_spec, dict):
        return None, None, []

    frame_files = [fp for fp in (actor_spec.get("frameFiles") or []) if fp and os.path.isfile(fp)]
    if not frame_files:
        frames_dir = actor_spec.get("framesDir")
        if frames_dir and os.path.isdir(frames_dir):
            frame_files = sorted([
                os.path.join(frames_dir, f)
                for f in os.listdir(frames_dir)
                if f.lower().endswith(".png")
            ])
    if not frame_files:
        return None, None, []

    # Load as native Blender Image Sequence (`actor_0001.png..actor_NNNN.png`) so Cycles keeps
    # `use_persistent_data = True` (3D BVH, 4K HDRI & PBR textures stay compiled ONCE per scene -> 4x faster!)
    seq_img = bpy.data.images.load(frame_files[0], check_existing=False)
    try:
        seq_img.source = "SEQUENCE" if len(frame_files) > 1 else "FILE"
    except Exception:
        pass
    try:
        seq_img.colorspace_settings.name = "sRGB"
    except Exception:
        pass
    try:
        seq_img.alpha_mode = "STRAIGHT"
    except Exception:
        pass
    loaded_imgs = [seq_img]

    w_m = float(actor_spec.get("widthMeters", 5.0))
    h_m = float(actor_spec.get("heightMeters", 3.36))
    hw = w_m * 0.5

    # Upright vertical plane whose origin (0,0,0) rests at EXACT bottom center (Z=0.000m on 3D floor!)
    bm = bmesh.new()
    v0 = bm.verts.new((-hw, 0.0, 0.0))
    v1 = bm.verts.new((hw, 0.0, 0.0))
    v2 = bm.verts.new((hw, 0.0, h_m))
    v3 = bm.verts.new((-hw, 0.0, h_m))
    face = bm.faces.new((v0, v1, v2, v3))
    uv_layer = bm.loops.layers.uv.new("UVMap")
    uvs = [(0.0, 0.0), (1.0, 0.0), (1.0, 1.0), (0.0, 1.0)]
    for loop, uv in zip(face.loops, uvs):
        loop[uv_layer].uv = uv

    mesh = bpy.data.meshes.new("ActorCard3D_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    actor_obj = bpy.data.objects.new("ActorCard_3D", mesh)
    scene.collection.objects.link(actor_obj)

    # Cinema 2D-in-3D Cycles Material:
    # Principled BSDF (receives real 3D key/HDRI lights & casts real alpha-masked silhouette shadows)
    # + 18% Translucent BSDF (catches warm golden sanctuary backlight from behind!)
    # + subtle albedo emission (0.28) so faceless character stays crisp in deep midnight palettes
    # + MixShader(Transparent BSDF, LitBSDF, fac=Alpha) so transparent area is 100% invisible to ALL rays!
    mat = bpy.data.materials.new("ActorCard3D_Mat")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = loaded_imgs[0]
    tex.extension = "CLIP"
    tex.interpolation = "Linear"
    if len(frame_files) > 1:
        try:
            tex.image_user.frame_duration = len(frame_files)
            tex.image_user.frame_start = 1
            tex.image_user.frame_offset = 0
            tex.image_user.use_auto_refresh = True
            tex.image_user.use_cyclic = False
        except Exception:
            pass

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.76
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.14
    if "Emission Strength" in bsdf.inputs:
        bsdf.inputs["Emission Strength"].default_value = 0.28

    translucent = nt.nodes.new("ShaderNodeBsdfTranslucent")
    mix_trans = nt.nodes.new("ShaderNodeMixShader")
    mix_trans.inputs["Fac"].default_value = 0.18

    transparent = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix_alpha = nt.nodes.new("ShaderNodeMixShader")

    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if "Emission Color" in bsdf.inputs:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
    nt.links.new(tex.outputs["Color"], translucent.inputs["Color"])
    nt.links.new(bsdf.outputs["BSDF"], mix_trans.inputs[1])
    nt.links.new(translucent.outputs["BSDF"], mix_trans.inputs[2])
    nt.links.new(tex.outputs["Alpha"], mix_alpha.inputs["Fac"])
    nt.links.new(transparent.outputs["BSDF"], mix_alpha.inputs[1])
    nt.links.new(mix_trans.outputs["Shader"], mix_alpha.inputs[2])
    nt.links.new(mix_alpha.outputs["Shader"], out.inputs["Surface"])

    actor_obj.data.materials.append(mat)

    # Real 3D floor trajectory (Z=0.000m locked strictly to the 3D floor!)
    sx = float(actor_spec.get("startX", 0.0))
    ex = float(actor_spec.get("endX", 0.0))
    sy = float(actor_spec.get("startY", 2.0))
    ey = float(actor_spec.get("endY", 3.6))

    actor_obj.location = (sx, sy, 0.0)
    actor_obj.keyframe_insert("location", frame=1)
    actor_obj.location = (ex, ey, 0.0)
    actor_obj.keyframe_insert("location", frame=max(2, int(frame_count)))

    # Keep card strictly upright (Z locked!) while subtly tracking orbiting 3D camera for genuine 3D parallax!
    track = actor_obj.constraints.new(type="LOCKED_TRACK")
    track.target = cam
    track.track_axis = "TRACK_NEGATIVE_Y"
    track.lock_axis = "LOCK_Z"

    # Dynamic 3D golden interaction bounce light parented to the actor so floor tiles & nearby columns glow live!
    e_start = float(actor_spec.get("lightEnergyStart", 75.0))
    e_peak = float(actor_spec.get("lightEnergyPeak", 280.0))
    actor_light = add_point_light(
        scene,
        "ActorGlowLight",
        (0.0, -0.55, 1.38),
        e_start,
        radius=0.85,
        color=pal["glow"],
    )
    actor_light.parent = actor_obj
    actor_light.data.energy = e_start
    actor_light.data.keyframe_insert("energy", frame=1)
    actor_light.data.energy = e_peak
    actor_light.data.keyframe_insert("energy", frame=max(2, int(frame_count * 0.65)))
    actor_light.data.energy = e_peak * 0.78
    actor_light.data.keyframe_insert("energy", frame=max(2, int(frame_count)))

    # Subtle 3D Floor Contact AO Shadow Disc directly on Z=0.004m beneath the actor's real 3D footprint!
    # Reinforces ultra-crisp shoe-to-floor contact even at 3 Cycles samples + OpenImageDenoise!
    if not bool(actor_spec.get("symbolicOnly", False)):
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, 0.0, 0.004))
        ao_disc = bpy.context.active_object
        ao_disc.name = "ActorContactAO"
        ao_disc.scale = (2.15, 0.95, 1.0)
        ao_disc.parent = actor_obj

        ao_mat = bpy.data.materials.new("ActorContactAO_Mat")
        ao_mat.use_nodes = True
        ant = ao_mat.node_tree
        ant.nodes.clear()
        a_out = ant.nodes.new("ShaderNodeOutputMaterial")
        a_mix = ant.nodes.new("ShaderNodeMixShader")
        a_trans = ant.nodes.new("ShaderNodeBsdfTransparent")
        a_diff = ant.nodes.new("ShaderNodeBsdfDiffuse")
        a_diff.inputs["Color"].default_value = (0.008, 0.010, 0.016, 1.0)
        a_tc = ant.nodes.new("ShaderNodeTexCoord")
        a_grad = ant.nodes.new("ShaderNodeTexGradient")
        a_grad.gradient_type = "QUADRATIC_SPHERE"
        a_map = ant.nodes.new("ShaderNodeMapping")
        a_map.inputs["Location"].default_value = (-1.0, -1.0, 0.0)
        a_map.inputs["Scale"].default_value = (2.0, 2.0, 1.0)
        a_mul = ant.nodes.new("ShaderNodeMath")
        a_mul.operation = "MULTIPLY"
        a_mul.inputs[1].default_value = 0.56
        ant.links.new(a_tc.outputs["Generated"], a_map.inputs["Vector"])
        ant.links.new(a_map.outputs["Vector"], a_grad.inputs["Vector"])
        ant.links.new(a_grad.outputs["Fac"], a_mul.inputs[0])
        ant.links.new(a_mul.outputs["Value"], a_mix.inputs["Fac"])
        ant.links.new(a_trans.outputs["BSDF"], a_mix.inputs[1])
        ant.links.new(a_diff.outputs["BSDF"], a_mix.inputs[2])
        ant.links.new(a_mix.outputs["Shader"], a_out.inputs["Surface"])
        ao_disc.data.materials.append(ao_mat)

    # Keep crisp focus on the 3D actor plane without noisy 2-sample CPU DoF ray jitter
    try:
        cam.data.dof.use_dof = False
    except Exception:
        pass

    # HYBRID VFX SHADOW+REFLECTION CATCHER MODE (Default: True):
    # Blender 4.2 Cycles raytraces 100% REAL 3D floor shadows, REAL glossy marble reflections,
    # REAL floor contact AO (`ActorContactAO`), and REAL golden bounce light (`ActorGlowLight`)
    # directly into the crisp 540x960 Cycles frames, while `visible_camera = False` keeps the
    # 3D background clean so FFmpeg optical-flow has ZERO ghosting and our native 1080x1920 @ 60fps
    # compositor renders the foreground character razor-sharp at exact `world_to_camera_view` coords!
    if bool(actor_spec.get("hybridCrispOverlay", True)):
        try:
            actor_obj.visible_camera = False
            actor_obj.visible_diffuse = True
            actor_obj.visible_glossy = True
            actor_obj.visible_transmission = True
            actor_obj.visible_shadow = True
        except Exception:
            pass

    return actor_obj, tex, loaded_imgs


def compute_actor_screen_rect_telemetry(scene, cam, actor_obj, frame_count):
    """
    Projects all 4 world-space corners of `ActorCard_3D` into 1080x1920 pixel coordinates at
    `start`, `mid`, and `end` frames using official `world_to_camera_view`.
    Guarantees sub-pixel shoe-to-floor lock (`Z=0.000m`) for our razor-sharp 1080p60 hybrid VFX foreground!
    """
    if actor_obj is None or not getattr(actor_obj, "data", None):
        return None
    verts = [v.co.copy() for v in actor_obj.data.vertices]
    if len(verts) < 4:
        return None

    def sample_rect(f_num):
        scene.frame_set(f_num)
        try:
            bpy.context.view_layer.update()
        except Exception:
            pass
        mw = actor_obj.matrix_world
        xs = []
        ys = []
        for lv in verts:
            co = world_to_camera_view(scene, cam, mw @ lv)
            xs.append(float(co.x) * 1080.0)
            ys.append((1.0 - float(co.y)) * 1920.0)
        return {
            "left": round(min(xs), 2),
            "right": round(max(xs), 2),
            "top": round(min(ys), 2),
            "bottom": round(max(ys), 2),
        }

    end_f = max(2, int(frame_count))
    mid_f = max(1, min(end_f, (1 + end_f) // 2))
    return {
        "start": sample_rect(1),
        "mid": sample_rect(mid_f),
        "end": sample_rect(end_f),
    }


def compute_projected_floor_telemetry(scene, cam, frame_count):
    """
    Computes EXACT Blender camera-projected screen Y coordinates (on 1080x1920 vertical portrait space)
    for the real 3D floor plane (Z=0.0m) at start and end frames via official `world_to_camera_view`!
    Eliminates any possibility of a 2D fallback character floating above or below the 3D floor.
    """
    def sample_at_frame(f_num):
        scene.frame_set(f_num)
        try:
            bpy.context.view_layer.update()
        except Exception:
            pass
        def proj_y(world_y):
            co = world_to_camera_view(scene, cam, Vector((0.0, float(world_y), 0.0)))
            # Blender NDC y=0 is bottom, y=1 is top -> convert to Canvas y=0 top .. y=1920 bottom
            return round((1.0 - float(co.y)) * 1920.0, 1)
        return {
            "nearY": proj_y(1.5),
            "midY": proj_y(2.8),
            "farY": proj_y(4.6),
            "rearLandmarkY": proj_y(7.6),
        }

    end_f = max(2, int(frame_count))
    return {
        "start": sample_at_frame(1),
        "end": sample_at_frame(end_f),
    }


# ---------------------------------------------------------------------------
# NATIVE 3D SALAFI HALAL SHAYKH RIG (ZERO facial features, ZERO fingers)
# ---------------------------------------------------------------------------
def _smooth_shade_obj(obj):
    if obj and getattr(obj, "data", None) and hasattr(obj.data, "polygons"):
        for poly in obj.data.polygons:
            poly.use_smooth = True


def _make_shaykh_fabric_mat(name, base_rgb, roughness=0.58, coat=0.08, sheen=0.45):
    col_b = tuple(min(1.0, c * 1.18 + 0.015) for c in base_rgb)
    mat = make_pbr_procedural_mat(
        name,
        base_rgb,
        col_b,
        metallic=0.02,
        roughness_low=max(0.28, roughness - 0.12),
        roughness_high=min(0.92, roughness + 0.12),
        bump_strength=0.08,
        noise_scale=22.0,
        coat=coat,
    )
    try:
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf and "Sheen Weight" in bsdf.inputs:
            bsdf.inputs["Sheen Weight"].default_value = sheen
    except Exception:
        pass
    return mat


def _spawn_single_3d_shaykh_actor(
    scene,
    suffix,
    root_loc,
    rot_z_rad,
    pose_id,
    bisht_theme,
    shawl_style,
    frame_count,
    mat_gold,
    mat_wood,
    mat_page,
    mat_glow,
    mat_lantern_glass,
    pal,
):
    end_f = max(2, int(frame_count))
    mid_f = max(2, end_f // 2)

    bisht_colors = {
        "onyx": (0.055, 0.062, 0.088),
        "navy": (0.058, 0.112, 0.228),
        "mahogany": (0.225, 0.078, 0.058),
        "camel": (0.360, 0.255, 0.145),
    }
    bisht_rgb = bisht_colors.get(str(bisht_theme or "onyx").lower(), bisht_colors["onyx"])
    is_gold_ghutrah = str(shawl_style or "").lower() == "gold_ghutrah"
    ghutrah_rgb = (0.86, 0.82, 0.72) if is_gold_ghutrah else (0.64, 0.16, 0.16)

    mat_thobe = _make_shaykh_fabric_mat(f"PBRThobe_{suffix}", (0.76, 0.73, 0.67), roughness=0.56, sheen=0.55)
    mat_bisht = _make_shaykh_fabric_mat(f"PBRBisht_{suffix}", bisht_rgb, roughness=0.44, coat=0.16, sheen=0.65)
    mat_ghutrah = _make_shaykh_fabric_mat(f"PBRGhutrah_{suffix}", ghutrah_rgb, roughness=0.52, sheen=0.58)
    mat_skin = _make_shaykh_fabric_mat(f"PBRHalalSkin_{suffix}", (0.58, 0.43, 0.34), roughness=0.62, sheen=0.15)
    mat_beard = _make_shaykh_fabric_mat(f"PBRHalalBeard_{suffix}", (0.14, 0.12, 0.11), roughness=0.72, sheen=0.22)
    mat_agal = make_pbr_procedural_mat(f"PBRAgal_{suffix}", (0.025, 0.028, 0.036), (0.065, 0.070, 0.088), 0.15, 0.28, 0.48, 0.14, 24.0, coat=0.25)
    mat_leather = make_pbr_procedural_mat(f"PBRSandal_{suffix}", (0.12, 0.07, 0.04), (0.20, 0.12, 0.07), 0.05, 0.36, 0.54, 0.08, 12.0, coat=0.22)

    rig = bpy.data.objects.new(f"Shaykh3DRig_{suffix}", None)
    scene.collection.objects.link(rig)

    def add_part(kind, name, parent_obj, local_loc, mat, local_scale=(1.0, 1.0, 1.0), local_rot=(0.0, 0.0, 0.0), **kwargs):
        if kind == "sphere":
            bpy.ops.mesh.primitive_uv_sphere_add(segments=kwargs.get("seg", 24), ring_count=kwargs.get("ring", 16), radius=kwargs.get("radius", 0.5), location=(0.0, 0.0, 0.0))
        elif kind == "cyl":
            bpy.ops.mesh.primitive_cylinder_add(vertices=kwargs.get("vert", 24), radius=kwargs.get("radius", 0.5), depth=kwargs.get("depth", 1.0), location=(0.0, 0.0, 0.0))
        elif kind == "cone":
            bpy.ops.mesh.primitive_cone_add(vertices=kwargs.get("vert", 24), radius1=kwargs.get("r1", 0.5), radius2=kwargs.get("r2", 0.3), depth=kwargs.get("depth", 1.0), location=(0.0, 0.0, 0.0))
        elif kind == "torus":
            bpy.ops.mesh.primitive_torus_add(major_segments=kwargs.get("maj_seg", 32), minor_segments=kwargs.get("min_seg", 12), major_radius=kwargs.get("maj_r", 0.14), minor_radius=kwargs.get("min_r", 0.018), location=(0.0, 0.0, 0.0))
        else:
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.0))
        obj = bpy.context.active_object
        obj.name = f"{name}_{suffix}"
        obj.parent = parent_obj
        obj.location = local_loc
        obj.rotation_euler = local_rot
        obj.scale = local_scale
        if mat:
            obj.data.materials.append(mat)
        _smooth_shade_obj(obj)
        return obj

    is_seated = pose_id == "sit_read"

    # Grounded sandals / ankles at Z = 0.000m (or tucked under thobe when seated)
    if not is_seated:
        for s_side in (-1, 1):
            add_part("sphere", f"Sandal_{s_side}", rig, (s_side * 0.115, -0.04, 0.042), mat_leather, local_scale=(0.068, 0.135, 0.042))

    # Torso pivot at pelvis so salah bowing / walking / breathing articulate cleanly!
    torso_piv = bpy.data.objects.new(f"TorsoPivot_{suffix}", None)
    scene.collection.objects.link(torso_piv)
    torso_piv.parent = rig
    torso_piv.location = (0.0, 0.0, 0.42 if is_seated else 0.86)

    if not is_seated:
        # Lower standing Thobe & flared Bisht cape grounded right above ankles (Z=0.05..0.94)
        add_part("cone", "ThobeLower", rig, (0.0, 0.0, 0.49), mat_thobe, r1=0.295, r2=0.195, depth=0.88)
        add_part("cone", "BishtLowerBack", rig, (0.0, 0.045, 0.49), mat_bisht, local_scale=(1.12, 0.86, 1.0), r1=0.335, r2=0.225, depth=0.88)

    # Upper Thobe torso + royal Bisht mantle + twin 24K Zari gold lapels (relative to torso_piv)
    torso_h_off = -0.18 if is_seated else 0.0
    add_part("cone", "ThobeUpper", torso_piv, (0.0, 0.0, 0.27 + torso_h_off), mat_thobe, local_scale=(1.04, 0.78, 1.0), r1=0.225, r2=0.165, depth=0.58)
    add_part("cone", "BishtUpper", torso_piv, (0.0, 0.032, 0.27 + torso_h_off), mat_bisht, local_scale=(1.20, 0.84, 1.0), r1=0.255, r2=0.190, depth=0.58)
    add_part("sphere", "BishtShoulders", torso_piv, (0.0, 0.008, 0.53 + torso_h_off), mat_bisht, local_scale=(0.315, 0.185, 0.125))
    add_part("cyl", "ThobeCollar", torso_piv, (0.0, -0.01, 0.59 + torso_h_off), mat_thobe, radius=0.095, depth=0.085)

    for s_side in (-1, 1):
        add_part(
            "cube",
            f"ZariTrim_{s_side}",
            torso_piv,
            (s_side * 0.112, -0.145, 0.25 + torso_h_off),
            mat_gold,
            local_scale=(0.032, 0.022, 0.56 if is_seated else 1.06),
            local_rot=(math.radians(5.0), s_side * math.radians(3.5), 0.0),
        )
        add_part(
            "cube",
            f"ZariShoulder_{s_side}",
            torso_piv,
            (s_side * 0.18, -0.06, 0.56 + torso_h_off),
            mat_gold,
            local_scale=(0.14, 0.036, 0.024),
            local_rot=(0.0, s_side * math.radians(-14.0), s_side * math.radians(18.0)),
        )

    # Head Pivot (STRICTLY 0 facial features — smooth sculpt + beard + Ghutrah + double Agal)
    head_piv = bpy.data.objects.new(f"HeadPivot_{suffix}", None)
    scene.collection.objects.link(head_piv)
    head_piv.parent = torso_piv
    head_piv.location = (0.0, -0.01, 0.72 + torso_h_off)

    add_part("sphere", "HalalHead", head_piv, (0.0, -0.008, 0.02), mat_skin, local_scale=(0.102, 0.108, 0.124), radius=1.0)
    add_part("sphere", "HalalBeard", head_piv, (0.0, -0.068, -0.078), mat_beard, local_scale=(0.072, 0.078, 0.092), local_rot=(math.radians(12.0), 0.0, 0.0), radius=1.0)
    # Ghutrah crown + rear drape + side drapes
    add_part("sphere", "GhutrahCrown", head_piv, (0.0, 0.010, 0.062), mat_ghutrah, local_scale=(0.126, 0.132, 0.105), radius=1.0)
    add_part("cone", "GhutrahBack", head_piv, (0.0, 0.075, -0.14), mat_ghutrah, local_scale=(1.25, 0.78, 1.0), r1=0.175, r2=0.115, depth=0.38, local_rot=(math.radians(-10.0), 0.0, 0.0))
    for s_side in (-1, 1):
        add_part(
            "cone",
            f"GhutrahDrape_{s_side}",
            head_piv,
            (s_side * 0.108, 0.005, -0.13),
            mat_ghutrah,
            local_scale=(0.55, 0.92, 1.0),
            r1=0.095,
            r2=0.058,
            depth=0.34,
            local_rot=(0.0, s_side * math.radians(-9.0), 0.0),
        )
    # Double black braided Agal rings
    for ag_i, ag_z in enumerate((0.108, 0.136)):
        add_part("torus", f"Agal_{ag_i}", head_piv, (0.0, 0.008, ag_z), mat_agal, maj_r=0.124, min_r=0.015, local_rot=(math.radians(-6.0), 0.0, 0.0))

    # Articulated Arms (Shoulder -> Bisht sleeve -> Forearm -> Featureless Rounded Palm, ZERO fingers)
    def build_arm(side):
        sh_piv = bpy.data.objects.new(f"Shoulder_{side}_{suffix}", None)
        scene.collection.objects.link(sh_piv)
        sh_piv.parent = torso_piv
        sh_piv.location = (side * 0.275, 0.0, 0.50 + torso_h_off)
        add_part("cone", f"UpperArmSleeve_{side}", sh_piv, (0.0, 0.0, -0.145), mat_bisht, r1=0.088, r2=0.068, depth=0.29)

        el_piv = bpy.data.objects.new(f"Elbow_{side}_{suffix}", None)
        scene.collection.objects.link(el_piv)
        el_piv.parent = sh_piv
        el_piv.location = (0.0, 0.0, -0.285)
        add_part("cone", f"ForearmSleeve_{side}", el_piv, (0.0, -0.115, 0.0), mat_thobe, r1=0.052, r2=0.042, depth=0.25, local_rot=(math.radians(90.0), 0.0, 0.0))
        add_part("sphere", f"FeaturelessPalm_{side}", el_piv, (0.0, -0.255, 0.008), mat_skin, local_scale=(0.042, 0.064, 0.024), radius=1.0)
        return sh_piv, el_piv

    sh_l, el_l = build_arm(-1)
    sh_r, el_r = build_arm(1)

    # Place rig & apply authentic C∞ multi-keyframe 3D pose kinematics across 1..frame_count
    rig.location = root_loc
    rig.rotation_euler = (0.0, 0.0, rot_z_rad)
    n_samples = max(5, min(17, max(2, int(end_f))))
    sample_pts = []
    for k in range(n_samples):
        prog = k / float(n_samples - 1) if n_samples > 1 else 0.0
        f = 1 + int(round(prog * max(1, end_f - 1)))
        if not sample_pts or sample_pts[-1][0] != f:
            sample_pts.append((f, prog))

    animated_objs = [rig, torso_piv, head_piv, sh_l, el_l, sh_r, el_r]
    sample_kf = lambda u: max(1, min(end_f, int(round(1 + u * max(1, end_f - 1)))))

    if pose_id == "dua":
        # Arms raised forward & upward with gentle devotion sway, chest breath & phase-lagged forearm lift
        for f, prog in sample_pts:
            wave = math.sin(prog * math.pi)
            breath = math.sin(prog * math.pi * 2.0)
            lag = math.sin(max(0.0, prog - 0.08) * math.pi)
            dz = 0.016 * wave + 0.004 * breath
            rig.location = (root_loc[0], root_loc[1], root_loc[2] + dz)
            rig.keyframe_insert("location", frame=f)
            torso_piv.rotation_euler = (math.radians(-2.5 * wave - 0.8 * breath), 0.0, math.radians(1.2 * breath))
            torso_piv.keyframe_insert("rotation_euler", frame=f)
            head_piv.rotation_euler = (math.radians(-10.0 - 4.5 * lag), 0.0, math.radians(-1.5 * breath))
            head_piv.keyframe_insert("rotation_euler", frame=f)
            sh_x = -38.0 - 7.5 * wave - 1.5 * breath
            el_x = -10.0 - 4.5 * lag - 1.2 * breath
            for side, sh_p, el_p in ((-1, sh_l, el_l), (1, sh_r, el_r)):
                sh_p.rotation_euler = (math.radians(sh_x), 0.0, math.radians(-side * (16.0 - 1.8 * wave)))
                sh_p.keyframe_insert("rotation_euler", frame=f)
                el_p.rotation_euler = (math.radians(el_x), 0.0, math.radians(-side * (18.0 + 1.4 * wave)))
                el_p.keyframe_insert("rotation_euler", frame=f)

    elif pose_id == "salah":
        # Grounded 3D woven Sajjada prayer rug + smooth quintic khushu bowing arc with arm follow-through
        add_part("cube", "PrayerRug", rig, (0.0, -0.35, 0.012), mat_bisht, local_scale=(0.82, 1.32, 0.022))
        add_part("cube", "PrayerRugBorder", rig, (0.0, -0.35, 0.024), mat_gold, local_scale=(0.76, 1.24, 0.005))
        for f, prog in sample_pts:
            bow_u = 0.5 * (1.0 - math.cos(prog * math.pi * 2.0))
            bow_lag = 0.5 * (1.0 - math.cos(max(0.0, prog - 0.06) * math.pi * 2.0))
            t_x = 8.0 + 26.0 * bow_u
            hd_x = 12.0 - 4.5 * bow_lag
            torso_piv.rotation_euler = (math.radians(t_x), 0.0, 0.0)
            torso_piv.keyframe_insert("rotation_euler", frame=f)
            head_piv.rotation_euler = (math.radians(hd_x), 0.0, 0.0)
            head_piv.keyframe_insert("rotation_euler", frame=f)
            for side, sh_p, el_p in ((-1, sh_l, el_l), (1, sh_r, el_r)):
                sh_p.rotation_euler = (math.radians(-24.0 + 8.0 * bow_u), 0.0, math.radians(-side * (14.0 - 3.0 * bow_u)))
                sh_p.keyframe_insert("rotation_euler", frame=f)
                el_p.rotation_euler = (math.radians(14.0 - 6.0 * bow_lag), 0.0, math.radians(-side * (34.0 - 10.0 * bow_u)))
                el_p.keyframe_insert("rotation_euler", frame=f)

    elif pose_id == "sit_read":
        # Seated on quilted velvet cushion before wooden X-frame Rahle holding open Mushaf
        add_part("cyl", "StudyCushion", rig, (0.0, 0.0, 0.085), mat_bisht, radius=0.40, depth=0.17)
        add_part("cone", "SeatedThobeFold", rig, (0.0, -0.08, 0.16), mat_thobe, local_scale=(1.15, 1.18, 0.8), r1=0.42, r2=0.22, depth=0.30)
        # Wooden X-frame Rahle & glowing Mushaf at -0.56m in front of Shaykh
        add_part("cube", "RahleLegA", rig, (0.0, -0.56, 0.22), mat_wood, local_scale=(0.44, 0.04, 0.42), local_rot=(math.radians(48.0), 0.0, 0.0))
        add_part("cube", "RahleLegB", rig, (0.0, -0.56, 0.22), mat_wood, local_scale=(0.44, 0.04, 0.42), local_rot=(math.radians(-48.0), 0.0, 0.0))
        add_part("cube", "MushafCover", rig, (0.0, -0.56, 0.36), mat_gold, local_scale=(0.46, 0.34, 0.025), local_rot=(math.radians(-24.0), 0.0, 0.0))
        add_part("cube", "MushafPagesL", rig, (-0.105, -0.555, 0.385), mat_page, local_scale=(0.20, 0.31, 0.032), local_rot=(math.radians(-24.0), math.radians(10.0), 0.0))
        add_part("cube", "MushafPagesR", rig, (0.105, -0.555, 0.385), mat_page, local_scale=(0.20, 0.31, 0.032), local_rot=(math.radians(-24.0), math.radians(-10.0), 0.0))
        mushaf_glow = add_point_light(scene, f"MushafLight_{suffix}", (0.0, 0.0, 0.0), 95.0, radius=0.35, color=(1.0, 0.86, 0.56))
        mushaf_glow.parent = rig
        mushaf_glow.location = (0.0, -0.50, 0.62)

        for f, prog in sample_pts:
            sway = math.sin(prog * math.pi * 2.0)
            read_nod = math.sin(prog * math.pi * 2.0 - 0.4)
            page_reach = math.sin(max(0.0, min(1.0, (prog - 0.35) / 0.45)) * math.pi)
            torso_piv.rotation_euler = (math.radians(14.0 + 3.8 * sway), 0.0, math.radians(1.5 * sway))
            torso_piv.keyframe_insert("rotation_euler", frame=f)
            head_piv.rotation_euler = (math.radians(20.0 + 3.6 * read_nod), 0.0, math.radians(2.2 * read_nod))
            head_piv.keyframe_insert("rotation_euler", frame=f)
            sh_l.rotation_euler = (math.radians(-24.0 - 1.5 * sway), 0.0, math.radians(10.0))
            sh_l.keyframe_insert("rotation_euler", frame=f)
            el_l.rotation_euler = (math.radians(32.0 + 2.0 * read_nod), 0.0, math.radians(12.0))
            el_l.keyframe_insert("rotation_euler", frame=f)
            sh_r.rotation_euler = (math.radians(-24.0 - 6.5 * page_reach), 0.0, math.radians(-10.0 + 4.5 * page_reach))
            sh_r.keyframe_insert("rotation_euler", frame=f)
            el_r.rotation_euler = (math.radians(32.0 - 8.5 * page_reach), 0.0, math.radians(-12.0 - 5.0 * page_reach))
            el_r.keyframe_insert("rotation_euler", frame=f)

    elif pose_id == "walk":
        # Dignified stride along local -Y facing direction carrying warm glowing 3D brass lantern
        # 9-keyframe C∞ double-frequency gait bounce (fixes degenerate 3-keyframe sin(0)=sin(pi)=sin(2pi)=0 zero-motion bug!)
        lantern = _spawn_single_brass_lantern_rig(
            scene,
            f"ShaykhHandLantern_{suffix}",
            (0.0, 0.0, 0.0),
            0.22,
            0.52,
            mat_gold,
            mat_lantern_glass,
            pal["glow"],
            add_light=True,
        )
        lantern.parent = el_r
        lantern.location = (0.0, -0.25, -0.02)
        animated_objs.append(lantern)

        # 9 dense gait keyframes prevent Nyquist aliasing (3 keyframes at 0, 0.5, 1.0 evaluated sin(2π·prog) to 0 everywhere!)
        for k in range(9):
            prog = k / 8.0
            f = sample_kf(prog)
            phase = prog * math.pi * 2.0
            step_y = (prog - 0.5) * 0.42
            # C∞ smooth double-frequency vertical gait bounce (eliminates abs(sin) V-cusp!)
            bob_z = 0.5 * (1.0 - math.cos(phase * 2.0)) * 0.026
            sway_lat = math.sin(phase) * 0.014
            dx = step_y * math.sin(rot_z_rad) + sway_lat * math.cos(rot_z_rad)
            dy = -step_y * math.cos(rot_z_rad) + sway_lat * math.sin(rot_z_rad)
            rig.location = (root_loc[0] + dx, root_loc[1] + dy, root_loc[2] + bob_z)
            rig.keyframe_insert("location", frame=f)

            # Organic torso forward pitch cadence, lateral weight roll & counter-yaw + head counter-stabilization
            torso_pitch = 3.0 + math.sin(phase * 2.0 - 0.35) * 1.5
            torso_roll = math.sin(phase) * 1.6
            torso_yaw = -math.sin(phase) * 4.2
            torso_piv.rotation_euler = (math.radians(torso_pitch), math.radians(torso_roll), math.radians(torso_yaw))
            torso_piv.keyframe_insert("rotation_euler", frame=f)

            head_piv.rotation_euler = (
                math.radians(-math.sin(phase * 2.0 - 0.35) * 1.1),
                math.radians(-torso_roll * 0.45),
                math.radians(-torso_yaw * 0.6),
            )
            head_piv.keyframe_insert("rotation_euler", frame=f)

            sw = math.sin(phase) * 15.0
            sw_lag = math.sin(phase - 0.45)
            sh_l.rotation_euler = (math.radians(sw), 0.0, 0.0)
            sh_l.keyframe_insert("rotation_euler", frame=f)
            el_l.rotation_euler = (math.radians(22.0 + 7.5 * sw_lag), 0.0, 0.0)
            el_l.keyframe_insert("rotation_euler", frame=f)

            sh_r.rotation_euler = (math.radians(-32.0 + sw * 0.22), 0.0, 0.0)
            sh_r.keyframe_insert("rotation_euler", frame=f)
            el_r.rotation_euler = (math.radians(24.0 + 3.0 * sw_lag), 0.0, 0.0)
            el_r.keyframe_insert("rotation_euler", frame=f)

            # Inertially phase-lagged brass lantern pendulum sway coupled to stride acceleration
            lantern.rotation_euler = (
                math.radians(24.0 + 8.5 * math.sin(phase - 0.60)),
                math.radians(3.4 * math.cos(phase - 0.45)),
                0.0,
            )
            lantern.keyframe_insert("rotation_euler", frame=f)

    else:
        # "greet" / two brothers peaceful salam posture with C2 bell bow, lagged head nod & chest hand gesture
        for f, prog in sample_pts:
            bell = math.sin(prog * math.pi)
            bow = 8.5 * bell * bell
            lag_raw = math.sin(max(0.0, prog - 0.06) * math.pi)
            lag = lag_raw * lag_raw
            torso_piv.rotation_euler = (math.radians(bow), 0.0, 0.0)
            torso_piv.keyframe_insert("rotation_euler", frame=f)
            head_piv.rotation_euler = (math.radians(5.0 * lag), 0.0, 0.0)
            head_piv.keyframe_insert("rotation_euler", frame=f)
            sh_l.rotation_euler = (math.radians(-10.0 - 2.0 * bow * 0.25), 0.0, math.radians(-8.0))
            sh_l.keyframe_insert("rotation_euler", frame=f)
            el_l.rotation_euler = (math.radians(16.0 + 2.5 * lag), 0.0, math.radians(-14.0))
            el_l.keyframe_insert("rotation_euler", frame=f)
            sh_r.rotation_euler = (math.radians(-34.0 - bow), 0.0, math.radians(-14.0 - 4.0 * lag))
            sh_r.keyframe_insert("rotation_euler", frame=f)
            el_r.rotation_euler = (math.radians(-10.0 - 5.0 * lag), 0.0, math.radians(-22.0 - 4.0 * lag))
            el_r.keyframe_insert("rotation_euler", frame=f)

    _set_bezier_auto_clamped(animated_objs)


def build_3d_salafi_halal_shaykh(
    scene,
    pose_id,
    bisht_theme,
    shawl_style,
    has_second_brother,
    proc_seed,
    pal,
    frame_count,
    mat_gold,
    mat_wood,
    mat_page,
    mat_glow,
    mat_lantern_glass=None,
    archetype="elder_scholar",
    mixamo_animations=None,
    story_id="",
    pbr_textures=None,
):
    """
    Constructs articulated Pixar/Bilal Hero 3.0 3D Salafi Halal Muslim characters bound to a 23-bone
    Mixamo-compatible Blender Armature (`mixamorig:*`), grounded cleanly on Z=0.000m,
    with STRICTLY ZERO facial features and ZERO separated fingers.
    Passes real 2K Poly Haven cloth PBR maps (`cloth_linen`, `cloth_velvet`) to fabric shaders.
    """
    if mat_lantern_glass is None:
        mat_lantern_glass = mat_glow
    pose = str(pose_id or "dua").strip().lower()
    valid_poses = (
        "dua",
        "salah",
        "sit_read",
        "walk",
        "walk_lantern",
        "walk_staff",
        "open_gate",
        "give_sadaqah",
        "two_brothers_salam",
        "greet",
        "gaze_horizon",
        "perform_wudu",
    )
    if pose not in valid_poses:
        pose = "dua"

    mixamo_map = mixamo_animations if isinstance(mixamo_animations, dict) else {}
    eff_arch = str(archetype or "elder_scholar").strip().lower()
    is_two_brothers = bool(has_second_brother) or pose in ("two_brothers_salam", "give_sadaqah")
    side_sign = 1.0 if (int(proc_seed or 0) % 2 == 0) else -1.0
    shot_variant = _seed_u32(proc_seed or 1, 77) % 4

    if pixar_char is not None:
        if is_two_brothers:
            lead_pose = "give_sadaqah" if pose == "give_sadaqah" else "greet"
            sec_bisht = "camel" if str(bisht_theme).lower() != "camel" else "navy"
            sec_shawl = "kufi_seeker" if str(shawl_style).lower() != "kufi_seeker" else "imamah_turban"
            sec_arch = "seeker_emerald" if eff_arch != "seeker_emerald" else "elder_scholar"

            pixar_char.spawn_pixar_3d_character(
                scene=scene,
                suffix="Lead",
                root_loc=(-0.54, 2.25, 0.0),
                rot_z_rad=math.radians(82.0),
                pose_id=lead_pose,
                bisht_theme=bisht_theme or "emerald",
                shawl_style=shawl_style or "imamah_turban",
                frame_count=frame_count,
                mat_gold=mat_gold,
                mat_wood=mat_wood,
                mat_page=mat_page,
                mat_glow=mat_glow,
                mat_lantern_glass=mat_lantern_glass,
                pal=pal,
                archetype=eff_arch,
                mixamo_clip_path=mixamo_map.get(lead_pose),
                lantern_builder_fn=_spawn_single_brass_lantern_rig,
                proc_seed=(int(proc_seed or 1) + 7),
                pbr_textures=pbr_textures,
            )
            pixar_char.spawn_pixar_3d_character(
                scene=scene,
                suffix="Brother",
                root_loc=(0.54, 2.35, 0.0),
                rot_z_rad=math.radians(-82.0),
                pose_id="greet",
                bisht_theme=sec_bisht,
                shawl_style=sec_shawl,
                frame_count=frame_count,
                mat_gold=mat_gold,
                mat_wood=mat_wood,
                mat_page=mat_page,
                mat_glow=mat_glow,
                mat_lantern_glass=mat_lantern_glass,
                pal=pal,
                archetype=sec_arch,
                mixamo_clip_path=mixamo_map.get("greet"),
                lantern_builder_fn=_spawn_single_brass_lantern_rig,
                proc_seed=(int(proc_seed or 1) + 19),
                pbr_textures=pbr_textures,
            )
            return {
                "hero_loc": (0.0, 2.30, 0.0),
                "focus_loc": (0.0, 2.30, 1.12),
                "pose": lead_pose,
                "has_second_brother": True,
                "archetype": eff_arch,
                "side_sign": side_sign,
                "shot_variant": 5,
            }
        else:
            if pose == "sit_read":
                hero_loc = (0.0, 2.15, 0.0)
                rot_deg = 56.0 * side_sign
                focus_loc = (-0.10 * side_sign, 2.02, 0.74)
            elif pose in ("gaze_horizon", "walk_staff"):
                hero_loc = (0.14 * side_sign, 2.15, 0.0)
                rot_deg = -126.0 * side_sign
                focus_loc = (-0.04 * side_sign, 2.15, 1.20)
            elif pose in ("salah", "open_gate"):
                hero_loc = (0.14 * side_sign, 2.15, 0.0)
                rot_deg = -114.0 * side_sign
                focus_loc = (0.0, 2.15, 1.08)
            elif pose == "perform_wudu":
                hero_loc = (0.12 * side_sign, 2.15, 0.0)
                rot_deg = -98.0 * side_sign
                focus_loc = (0.0, 2.22, 1.06)
            else:
                # Varied heroic 3/4 profile angles (clearly showing sculpted silhouette, turban, beard, Zari trim & raised dua hands!)
                hero_loc = (0.14 * side_sign, 2.15, 0.0)
                rot_deg = (-78.0 if shot_variant in (0, 2) else -108.0) * side_sign
                focus_loc = (-0.02 * side_sign, 2.15, 1.18)

            pixar_char.spawn_pixar_3d_character(
                scene=scene,
                suffix="Main",
                root_loc=hero_loc,
                rot_z_rad=math.radians(rot_deg),
                pose_id=pose,
                bisht_theme=bisht_theme or "navy",
                shawl_style=shawl_style or "imamah_turban",
                frame_count=frame_count,
                mat_gold=mat_gold,
                mat_wood=mat_wood,
                mat_page=mat_page,
                mat_glow=mat_glow,
                mat_lantern_glass=mat_lantern_glass,
                pal=pal,
                archetype=eff_arch,
                mixamo_clip_path=mixamo_map.get(pose),
                lantern_builder_fn=_spawn_single_brass_lantern_rig,
                proc_seed=int(proc_seed or 1),
                pbr_textures=pbr_textures,
            )
            return {
                "hero_loc": hero_loc,
                "focus_loc": focus_loc,
                "pose": pose,
                "has_second_brother": False,
                "archetype": eff_arch,
                "side_sign": side_sign,
                "shot_variant": shot_variant,
            }

    # Legacy fallback only if blender_3d_pixar_character.py failed to import
    legacy_pose = pose if pose in ("dua", "salah", "sit_read", "walk", "two_brothers_salam") else "dua"
    add_area_light(
        scene,
        "ShaykhHeroRim",
        (1.85, 0.55, 3.35),
        (54, 0, 26),
        270.0,
        2.6,
        2.6,
        (1.0, 0.92, 0.78),
        visible_glossy=True,
    )
    if legacy_pose == "two_brothers_salam" or has_second_brother:
        sec_bisht = "camel" if str(bisht_theme).lower() != "camel" else "navy"
        sec_shawl = "gold_ghutrah" if str(shawl_style).lower() != "gold_ghutrah" else "shimagh_scholar"
        _spawn_single_3d_shaykh_actor(
            scene, "Lead", (-0.58, 2.52, 0.0), math.radians(68.0), "greet",
            bisht_theme, shawl_style, frame_count, mat_gold, mat_wood, mat_page, mat_glow, mat_lantern_glass, pal,
        )
        _spawn_single_3d_shaykh_actor(
            scene, "Brother", (0.58, 2.62, 0.0), math.radians(-68.0), "greet",
            sec_bisht, sec_shawl, frame_count, mat_gold, mat_wood, mat_page, mat_glow, mat_lantern_glass, pal,
        )
        return {"hero_loc": (0.0, 2.55, 0.0), "focus_loc": (0.0, 2.55, 1.12), "pose": "greet", "has_second_brother": True, "archetype": eff_arch, "side_sign": side_sign, "shot_variant": 5}
    _spawn_single_3d_shaykh_actor(
        scene, "Main", (0.0, 2.45, 0.0), math.radians(34.0 * side_sign), legacy_pose,
        bisht_theme, shawl_style, frame_count, mat_gold, mat_wood, mat_page, mat_glow, mat_lantern_glass, pal,
    )
    return {"hero_loc": (0.0, 2.45, 0.0), "focus_loc": (0.0, 2.45, 1.15), "pose": legacy_pose, "has_second_brother": False, "archetype": eff_arch, "side_sign": side_sign, "shot_variant": 0}


def _add_pixar_aimed_area_light(scene, name, loc, target_loc, energy, size, color=(1.0, 0.80, 0.44)):
    ld = bpy.data.lights.new(name, type="AREA")
    ld.energy = energy
    ld.color = color
    ld.size = size
    lo = bpy.data.objects.new(name, ld)
    lo.location = Vector(loc)
    lo.rotation_euler = (Vector(target_loc) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    try:
        lo.visible_glossy = False
    except Exception:
        pass
    scene.collection.objects.link(lo)
    return lo


def _add_pixar_sun_light(scene, name, rot_deg, energy, color=(1.0, 0.64, 0.28), angle_deg=2.8):
    ld = bpy.data.lights.new(name, type="SUN")
    ld.energy = energy
    ld.color = color
    ld.angle = math.radians(angle_deg)
    lo = bpy.data.objects.new(name, ld)
    lo.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    scene.collection.objects.link(lo)
    return lo


def build_ornate_islamic_carpet_3d(
    scene,
    name,
    location,
    width,
    length,
    base_rgb,
    mat_gold,
    pbr_textures=None,
):
    """
    Sculpts a luxury woven Islamic mosque prayer carpet (replaces the former flat untextured green box!)
    with Poly Haven 2K `carpet_woven` PBR pile normal/roughness, double gold woven border frames,
    geometric Mihrab diamond inlays, beveled carpet thickness, and golden silk fringe tassels.
    """
    pbr_map = pbr_textures if isinstance(pbr_textures, dict) else {}
    tex_carpet = pbr_map.get("carpet_woven") or pbr_map.get("cloth_velvet") or pbr_map.get("cloth_linen")

    if pixar_char is not None:
        mat_carpet = pixar_char._make_pixar_cloth_mat(
            f"{name}_WoolMat",
            base_rgb,
            roughness=0.84,
            sheen=0.78,
            weave_scale=36.0,
            bump_strength=0.34,
            ao_darken=0.40,
            pbr_tex_spec=tex_carpet,
            pbr_box_scale=1.6,
        )
    else:
        mat_carpet = make_pbr_procedural_mat(
            f"{name}_WoolMat",
            base_rgb,
            tuple(min(1.0, c * 1.25) for c in base_rgb),
            metallic=0.0,
            roughness_low=0.76,
            roughness_high=0.92,
            bump_strength=0.36,
            noise_scale=24.0,
        )

    cx, cy, cz = location
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, cz + 0.010))
    body = bpy.context.active_object
    body.name = name
    body.scale = (width, length, 0.020)
    bev = body.modifiers.new("CarpetBevel", "BEVEL")
    bev.width = 0.008
    bev.segments = 2
    body.data.materials.append(mat_carpet)

    # Outer & inner woven antique gold border frames flush on top of carpet pile
    for inset, thick in ((0.14, 0.055), (0.28, 0.024)):
        bw = max(0.4, width - inset * 2.0)
        bl = max(0.6, length - inset * 2.0)
        for sx in (-bw * 0.5, bw * 0.5):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx + sx, cy, cz + 0.022))
            ln = bpy.context.active_object
            ln.scale = (thick, bl, 0.005)
            ln.data.materials.append(mat_gold)
        for sy in (-bl * 0.5, bl * 0.5):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy + sy, cz + 0.022))
            ln = bpy.context.active_object
            ln.scale = (bw + thick, thick, 0.005)
            ln.data.materials.append(mat_gold)

    # Repeating central Islamic geometric star-medallion tiles along the prayer runner
    num_med = max(1, min(4, int(round(length / 1.9))))
    step_y = (length - 0.9) / max(1, num_med)
    for m_i in range(num_med):
        my = cy - (length - 0.9) * 0.5 + (m_i + 0.5) * step_y
        for rot_d in (0.0, 45.0):
            bpy.ops.mesh.primitive_torus_add(
                major_segments=4,
                minor_segments=8,
                major_radius=min(0.46, width * 0.22),
                minor_radius=0.014,
                location=(cx, my, cz + 0.022),
                rotation=(0.0, 0.0, math.radians(rot_d)),
            )
            med = bpy.context.active_object
            med.scale = (1.0, 1.0, 0.25)
            med.data.materials.append(mat_gold)

    # Fine golden woven fringes along near & far carpet ends
    fringe_count = max(10, min(22, int(width * 7)))
    for end_s in (-1.0, 1.0):
        fy = cy + end_s * (length * 0.5 + 0.045)
        for f_i in range(fringe_count):
            fx = cx - width * 0.46 + (f_i / max(1, fringe_count - 1)) * (width * 0.92)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(fx, fy, cz + 0.006))
            fr = bpy.context.active_object
            fr.scale = (0.016, 0.085, 0.006)
            fr.data.materials.append(mat_gold)
    return body


def build_mashrabiya_screen_3d(scene, name, location, width, height, mat_wood, mat_gold, rot_z_deg=0.0):
    """Perforated carved Islamic geometric Mashrabiya lattice screen casting real raytraced light patterns!"""
    root = bpy.data.objects.new(name, None)
    root.location = location
    root.rotation_euler = (0.0, 0.0, math.radians(rot_z_deg))
    scene.collection.objects.link(root)

    # Outer carved cedar timber frame
    for sx in (-width * 0.5, width * 0.5):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 0.0, height * 0.5))
        post = bpy.context.active_object
        post.scale = (0.10, 0.10, height)
        post.data.materials.append(mat_wood)
        post.parent = root
    for sz in (0.08, height - 0.06):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, sz))
        bar = bpy.context.active_object
        bar.scale = (width + 0.10, 0.10, 0.10)
        bar.data.materials.append(mat_wood)
        bar.parent = root

    # Crisp diagonal Islamic lattice slats (45 deg cross-hatch)
    slat_count = 7
    diag_len = math.hypot(width, height) * 0.55
    for s_i in range(-slat_count // 2, slat_count // 2 + 1):
        z_mid = height * 0.5 + s_i * (height / (slat_count + 1.2))
        for ang_sign in (-1.0, 1.0):
            bpy.ops.mesh.primitive_cube_add(
                size=1.0,
                location=(0.0, 0.0, z_mid),
                rotation=(0.0, math.radians(42.0 * ang_sign), 0.0),
            )
            sl = bpy.context.active_object
            sl.scale = (min(width * 1.15, diag_len), 0.036, 0.032)
            sl.data.materials.append(mat_gold if (s_i % 2 == 0) else mat_wood)
            sl.parent = root
    return root


def dress_pixar_hero_stage(
    scene,
    story_id,
    hero_info,
    meshy_assets,
    mat_stone,
    mat_sand,
    mat_wood,
    mat_gold,
    mat_beam,
    mat_water,
    pal,
    wide_lights=(),
    pbr_textures=None,
):
    """
    Dresses the close-up Pixar/Bilal Hero 3.0 zone (Y = 1.5m .. 6.2m) with real Poly Haven CC0 3D models,
    ornate sculpted Islamic prayer carpets, perforated Mashrabiya lattice screens, glowing hanging lanterns,
    volumetric god rays, and dramatic 3-point + practical cinema lighting!
    """
    is_gpu = bool(scene.get("nur_is_gpu", False))
    for lt in wide_lights:
        try:
            if lt and lt.data:
                if not is_gpu:
                    # Hide superseded wide lights on CPU (including keyframed HeroGlow) so Cycles only evaluates Pixar stage lights
                    if lt.data.animation_data:
                        lt.data.animation_data_clear()
                    if lt.animation_data:
                        lt.animation_data_clear()
                    lt.data.energy = 0.0
                    lt.hide_render = True
                else:
                    lt.data.energy *= 0.18
        except Exception:
            pass

    sid = str(story_id or "").lower()
    pose = str((hero_info or {}).get("pose") or "dua").lower()
    focus = tuple((hero_info or {}).get("focus_loc") or (0.0, 2.15, 1.15))
    side_sign = float((hero_info or {}).get("side_sign") or 1.0)
    is_two = bool((hero_info or {}).get("has_second_brother", False))

    mod_lantern = meshy_assets.get("brass_islamic_lantern")
    mod_candles = meshy_assets.get("sanctuary_brass")
    mod_tea = meshy_assets.get("hospitality_tea")
    mod_chest = meshy_assets.get("sadaqah_chest")
    mod_boulder = meshy_assets.get("cave_boulder_arch") or meshy_assets.get("mountain_boulder")

    is_outdoor_desert = sid in ("story_desert_well_oasis", "story_desert_caravan_path", "story_mountain_fajr_summit")
    is_study = (pose == "sit_read") or sid in ("story_quran_revelation_light", "story_cedar_scholar_library")
    is_sea = sid in ("story_parting_sea_storm", "story_ark_waves_tawakkul")

    if is_outdoor_desert:
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=64, y_subdivisions=64, size=46.0, location=(0.0, 12.0, 0.004))
        dunes = bpy.context.active_object
        dunes.name = "PixarDesertDunes"
        for v in dunes.data.vertices:
            wx, wy = v.co.x, v.co.y + 12.0
            d_hero = math.hypot(wx, wy - 2.15)
            flat = max(0.0, min(1.0, (d_hero - 1.35) / 3.8))
            z_val = (math.sin(wx * 0.22 + wy * 0.14) * 0.56 + math.cos(wy * 0.16 - wx * 0.10) * 0.42 - 0.08) * flat
            v.co.z = z_val
        bpy.ops.object.shade_smooth()
        dunes.data.materials.append(mat_sand if sid != "story_mountain_fajr_summit" else mat_stone)

        import_meshy_glb(scene, mod_boulder, "PixarDesertRockL", 1.55, (-2.55, 6.2, -0.25), rot_z_deg=35.0)
        import_meshy_glb(scene, mod_boulder, "PixarDesertRockR", 1.35, (2.85, 8.6, -0.20), rot_z_deg=-58.0)

        _add_pixar_sun_light(scene, "PixarDesertSun", (76, 0, -138 * side_sign), 5.8, color=(1.0, 0.66, 0.30), angle_deg=2.2)
        _add_pixar_aimed_area_light(scene, "PixarSandBounce", (1.1 * side_sign, -0.5, 1.35), focus, 88.0, 2.2, color=(0.94, 0.68, 0.42))

    elif is_study:
        # Sculpted crimson-burgundy ornate scholar rug with gold geometric borders & fringe!
        build_ornate_islamic_carpet_3d(
            scene,
            "PixarStudyRug",
            (0.0, 2.15, 0.0),
            width=3.1,
            length=3.6,
            base_rgb=(0.24, 0.055, 0.042),
            mat_gold=mat_gold,
            pbr_textures=pbr_textures,
        )
        build_mashrabiya_screen_3d(scene, "PixarStudyMashrabiya", (-2.25 * side_sign, 3.85, 0.0), 1.75, 3.6, mat_wood, mat_gold, rot_z_deg=24.0 * side_sign)

        import_meshy_glb(scene, mod_candles, "PixarStudyCandles", 0.50, (0.86 * side_sign, 2.38, 0.022), rot_z_deg=-18.0)
        import_meshy_glb(scene, mod_tea, "PixarStudyTea", 0.34, (-0.84 * side_sign, 2.32, 0.022), rot_z_deg=28.0)
        import_meshy_glb(scene, mod_lantern, "PixarStudyLantern", 0.62, (-0.82 * side_sign, 3.35, 1.78), add_flame=True)

        add_point_light(scene, "PixarCandleWarm", (0.82 * side_sign, 2.28, 0.62), 115.0, radius=0.18, color=(1.0, 0.70, 0.28))
        _add_pixar_aimed_area_light(scene, "PixarWindowMoonRim", (-2.2 * side_sign, 2.0, 2.5), focus, 145.0, 1.4, color=(0.60, 0.78, 1.0))
        _add_pixar_aimed_area_light(scene, "PixarStudyKey", (1.6 * side_sign, 0.6, 2.4), focus, 140.0, 1.8, color=(1.0, 0.82, 0.48))

    else:
        # Mosque Sanctuary / Courtyard / Sadaqah / Wudu / Olive / Sea Promenade
        if not is_two and not is_sea and pose in ("dua", "salah", "open_gate"):
            # Sculpted woven Emerald-Gold Mosque Prayer Carpet (replaces flat untextured green rectangle!)
            build_ornate_islamic_carpet_3d(
                scene,
                "PixarPrayerRunner",
                (0.0, 2.8, 0.0),
                width=2.65,
                length=6.8,
                base_rgb=(0.026, 0.125, 0.088),
                mat_gold=mat_gold,
                pbr_textures=pbr_textures,
            )

        # Close flanking carved Muqarnas columns + Islamic Mashrabiya lattice screens for rich layered depth!
        if not is_sea and sid not in ("story_cave_boulder_opening", "story_mizan_scales_judgment", "story_breaking_chains_freedom"):
            for cx in (-2.15, 2.15):
                build_column_3d(scene, cx, 4.65, mat_stone, mat_gold, h=5.2, r=0.28)
            build_mashrabiya_screen_3d(scene, "SanctuaryMashrabiyaL", (-3.15, 5.2, 0.0), 1.65, 3.8, mat_wood, mat_gold, rot_z_deg=26.0)
            build_mashrabiya_screen_3d(scene, "SanctuaryMashrabiyaR", (3.15, 5.2, 0.0), 1.65, 3.8, mat_wood, mat_gold, rot_z_deg=-26.0)

        # Glowing Poly Haven Lantern_01 flanking the hero with warm practical amber light!
        if is_two:
            import_meshy_glb(scene, mod_lantern, "PixarCourtLanternC", 0.66, (0.0, 4.35, 2.32), add_flame=True)
            if mod_chest:
                import_meshy_glb(scene, mod_chest, "PixarSadaqahChest", 0.62, (1.58, 4.25, 0.0), rot_z_deg=-26.0)
        elif not is_sea:
            import_meshy_glb(scene, mod_lantern, "PixarLanternL", 0.68, (-1.22, 3.65, 2.02), add_flame=True)
            import_meshy_glb(scene, mod_lantern, "PixarLanternR", 0.64, (1.32, 4.75, 2.16), add_flame=True)

        if pose == "perform_wudu":
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.58, depth=0.68, location=(-0.48 * side_sign, 2.72, 0.34))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.48, depth=0.06, location=(-0.48 * side_sign, 2.72, 0.68))
            bpy.context.active_object.data.materials.append(mat_water)

        if not is_two:
            add_god_ray_cone(
                scene,
                "PixarHeroGodRay",
                (-0.45 * side_sign, 6.20, 4.10),
                (12, -20 * side_sign, 0),
                0.42,
                1.25,
                4.8,
                mat_beam,
            )

        if is_two:
            _add_pixar_sun_light(scene, "PixarCourtyardSun", (66, 0, -52), 5.4, color=(1.0, 0.78, 0.44), angle_deg=2.5)
            _add_pixar_aimed_area_light(scene, "PixarCourtyardFill", (0.0, -0.9, 2.4), focus, 86.0, 2.6, color=(0.66, 0.80, 1.0))
        else:
            # High-contrast golden sculpting key + crisp rim + cool twilight ambient fill (zero flat mud!)
            _add_pixar_aimed_area_light(
                scene,
                "PixarHeroGoldenKey",
                (-2.15 * side_sign, 2.85, 3.65),
                focus,
                390.0,
                1.1,
                color=(1.0, 0.80, 0.44),
            )
            _add_pixar_aimed_area_light(
                scene,
                "PixarHeroRimBack",
                (-1.25 * side_sign, 4.55, 2.65),
                focus,
                260.0,
                0.9,
                color=(1.0, 0.86, 0.56),
            )
            _add_pixar_aimed_area_light(
                scene,
                "PixarHeroCoolFill",
                (2.25 * side_sign, -0.65, 2.15),
                focus,
                84.0,
                2.4,
                color=(0.56, 0.72, 1.0),
            )


def apply_pixar_closeup_camera(scene, cam, hero_info, story_id, frame_count, proc_seed=0, is_symbolic=False):
    """
    Nur Cinema 10.0 Calibrated 35mm Full-Frame Portrait Optics (`sensor_height = 24.0mm`):
      - 6 varied cinematic 3/4, low-angle, over-the-shoulder, and foreground-parallax camera moves
      - Pin-sharp Cycles camera on CPU (`use_dof = False`) paired with Blender Compositor Mist-Pass
        Depth-Bokeh (> 2.8m behind hero) -> 100.0% razor-sharp hero, hands, turban & lantern!
      - Gentle cinema DoF (`f/5.6`) enabled natively when running on GPU Cycles (64+ spp).
    """
    end_f = max(2, int(frame_count))
    if cam.animation_data:
        cam.animation_data_clear()
    for c in list(cam.constraints):
        cam.constraints.remove(c)

    target = bpy.data.objects.get("CamTarget")
    if target is None:
        target = bpy.data.objects.new("CamTarget", None)
        scene.collection.objects.link(target)
    elif target.animation_data:
        target.animation_data_clear()

    sid = str(story_id or "").lower()
    if is_symbolic or hero_info is None:
        if sid == "story_ark_waves_tawakkul":
            c_start, c_end = (-0.75, 2.2, 2.25), (0.65, 3.8, 2.15)
            t_start, t_end = (0.0, 12.0, 1.65), (0.0, 11.8, 1.72)
            lens = 28.0
        elif sid == "story_quran_revelation_light":
            c_start, c_end = (-0.85, 2.8, 1.85), (-1.25, 3.6, 1.68)
            t_start, t_end = (-2.15, 7.6, 1.15), (-2.15, 7.6, 1.22)
            lens = 30.0
        elif sid == "story_wudu_courtyard_water":
            c_start, c_end = (-0.35, 1.2, 1.85), (0.35, 2.2, 1.72)
            t_start, t_end = (1.15, 6.5, 1.05), (1.15, 6.5, 1.12)
            lens = 29.0
        elif sid == "story_hourglass_asr_time":
            c_start, c_end = (-0.25, 1.1, 1.85), (-0.75, 2.0, 1.75)
            t_start, t_end = (-1.15, 6.4, 1.48), (-1.15, 6.4, 1.54)
            lens = 29.0
        elif sid == "story_mizan_scales_judgment":
            c_start, c_end = (-0.55, -0.95, 2.15), (0.45, 0.15, 2.08)
            t_start, t_end = (0.0, 7.6, 1.98), (0.0, 7.6, 2.04)
            lens = 25.0
        else:
            c_start, c_end = (-0.55, 0.45, 2.05), (0.45, 1.55, 1.98)
            t_start, t_end = (0.0, 7.8, 1.85), (0.0, 7.8, 1.92)
            lens = 27.0
    else:
        pose = str(hero_info.get("pose") or "dua").lower()
        side_sign = float(hero_info.get("side_sign") or 1.0)
        fx, fy, fz = hero_info.get("focus_loc") or (0.0, 2.15, 1.15)
        is_two = bool(hero_info.get("has_second_brother", False))
        shot_variant = int(hero_info.get("shot_variant", 0) or 0)

        if is_two:
            c_start = (0.24 * side_sign, -1.35, 1.48)
            c_end = (-0.18 * side_sign, -1.00, 1.46)
            t_start = (fx, fy, fz + 0.14)
            t_end = (fx, fy, fz + 0.16)
            lens = 28.0
        elif pose == "sit_read":
            c_start = (1.18 * side_sign, -0.28, 1.24)
            c_end = (0.86 * side_sign, 0.04, 1.18)
            t_start = (fx, fy, fz + 0.10)
            t_end = (fx, fy, fz + 0.12)
            lens = 30.0
        elif pose in ("gaze_horizon", "walk_staff"):
            c_start = (0.78 * side_sign, -1.12, 1.46)
            c_end = (0.40 * side_sign, -0.78, 1.54)
            t_start = (fx, fy, fz + 0.14)
            t_end = (fx, fy, fz + 0.18)
            lens = 29.0
        elif shot_variant == 1:
            # Low-Angle Heroic Sanctuary Push (majestic arches & golden dome light overhead)
            c_start = (0.84 * side_sign, -1.18, 1.16)
            c_end = (0.48 * side_sign, -0.82, 1.32)
            t_start = (fx, fy, fz + 0.18)
            t_end = (fx, fy, fz + 0.22)
            lens = 28.0
        elif shot_variant == 2:
            # 3/4 Medium Side-Arc Dolly (showcases sculpted turban, Zari trim & raised cupped palms!)
            c_start = (1.12 * side_sign, -0.78, 1.48)
            c_end = (0.72 * side_sign, -0.52, 1.52)
            t_start = (fx, fy, fz + 0.14)
            t_end = (fx, fy, fz + 0.16)
            lens = 30.0
        elif shot_variant == 3:
            # Elevated Sanctuary Orbit Reveal (captures ornate woven prayer carpet + Mashrabiya shadows!)
            c_start = (-0.54 * side_sign, -1.24, 1.72)
            c_end = (-0.18 * side_sign, -0.88, 1.56)
            t_start = (fx, fy, fz + 0.10)
            t_end = (fx, fy, fz + 0.14)
            lens = 28.5
        else:
            # Classic Over-the-Shoulder Cinema Push
            c_start = (0.64 * side_sign, -1.20, 1.50)
            c_end = (0.28 * side_sign, -0.84, 1.54)
            t_start = (fx, fy, fz + 0.14)
            t_end = (fx, fy, fz + 0.17)
            lens = 29.0

    is_gpu = bool(scene.get("nur_is_gpu", False))
    focus_dist = max(2.2, (Vector(c_start) - Vector(t_start)).length)

    cam.data.lens = lens
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 24.0  # True 35mm full-frame portrait calibration (kills 36mm medium-format blur!)
    cam.data.dof.use_dof = is_gpu
    cam.data.dof.focus_object = target
    cam.data.dof.aperture_fstop = 5.6 if is_gpu else 8.0

    # Configure pin-sharp foreground + subtle depth-masked background bokeh + highlight Fog Glow in Blender Compositor!
    _setup_cinema_compositor(
        scene,
        focus_dist=focus_dist,
        enable_depth_bokeh=(not is_gpu),
        bokeh_size=4 if is_symbolic else 5,
    )

    target.location = t_start
    target.keyframe_insert("location", frame=1)
    target.location = t_end
    target.keyframe_insert("location", frame=end_f)

    track = cam.constraints.new(type="TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    cam.location = c_start
    cam.keyframe_insert("location", frame=1)
    cam.location = c_end
    cam.keyframe_insert("location", frame=end_f)

    for obj in (cam, target):
        if obj.animation_data and obj.animation_data.action:
            for fc in obj.animation_data.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "BEZIER"
                    kp.handle_left_type = "AUTO_CLAMPED"
                    kp.handle_right_type = "AUTO_CLAMPED"


# ---------------------------------------------------------------------------
# 12 TRUE KEYFRAMED 3D BLENDER CYCLES STORY SCENES (WITH MESHY GLB AUTO-IMPORT)
# ---------------------------------------------------------------------------
def build_and_render_story_scene(
    story_id,
    palette_id,
    meshy_assets,
    frames_dir,
    res_x=540,
    res_y=960,
    samples=6,
    frame_count=16,
    polyhaven=None,
    actor_card=None,
    live_3d_spec=None,
    mixamo_animations=None,
    frame_start=None,
    frame_end=None,
):
    base_pal = PALETTE_PRESETS.get(palette_id, PALETTE_PRESETS["midnight_sapphire"])
    pal = dict(base_pal)
    spec = live_3d_spec if isinstance(live_3d_spec, dict) else {}

    def parse_rgb(val, fallback):
        if isinstance(val, (list, tuple)) and len(val) == 3:
            try:
                return tuple(max(0.0, min(1.0, float(c))) for c in val)
            except Exception:
                return fallback
        return fallback

    def _lift_rgb(rgb, min_peak, max_cap=1.0):
        peak = max(rgb[0], rgb[1], rgb[2], 1e-4)
        if peak < min_peak:
            factor = min_peak / peak
            return tuple(min(max_cap, max(0.0, c * factor)) for c in rgb)
        return tuple(min(max_cap, max(0.0, c)) for c in rgb)

    # LIVE PER-SHOT 3D OVERRIDES (hue-preserving lift prevents pitch-black crushed renders!)
    pal["sky_low"] = _lift_rgb(parse_rgb(spec.get("skyLowRgb"), pal["sky_low"]), 0.058, 0.42)
    pal["sky_mid"] = _lift_rgb(parse_rgb(spec.get("skyMidRgb"), pal["sky_mid"]), 0.115, 0.56)
    pal["sky_high"] = _lift_rgb(parse_rgb(spec.get("skyHighRgb"), pal["sky_high"]), 0.034, 0.30)
    pal["glow"] = parse_rgb(spec.get("accentRgb"), pal["glow"])
    pal["key_color"] = parse_rgb(spec.get("keyLightRgb"), pal["key_color"])

    floor_style = str(spec.get("floorStyle") or "").strip().lower()
    floor_rough_lo, floor_rough_hi, floor_coat = 0.12, 0.28, 0.78
    if floor_style == "warm_sandstone":
        pal["floor"] = (0.076, 0.056, 0.036)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.16, 0.34, 0.70
    elif floor_style == "wet_reflective_stone":
        pal["floor"] = (0.034, 0.052, 0.078)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.06, 0.16, 0.92
    elif floor_style == "emerald_zellige_marble":
        pal["floor"] = (0.024, 0.074, 0.058)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.08, 0.22, 0.88
    elif floor_style == "obsidian_mirror":
        pal["floor"] = (0.024, 0.032, 0.052)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.05, 0.14, 0.94
    elif floor_style == "desert_dunes":
        pal["floor"] = (0.078, 0.054, 0.034)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.18, 0.36, 0.68
    elif floor_style == "dark_polished_marble":
        floor_rough_lo, floor_rough_hi, floor_coat = 0.08, 0.20, 0.88

    # Live per-shot RGB overrides with readable linear lift (keeping floor <= 0.078 for honed luxury harmony)
    if isinstance(spec.get("floorRgb"), (list, tuple)) and len(spec.get("floorRgb")) == 3:
        raw_fl = parse_rgb(spec.get("floorRgb"), pal["floor"])
        pal["floor"] = _lift_rgb(raw_fl, 0.058, 0.078)
    if isinstance(spec.get("stoneRgb"), (list, tuple)) and len(spec.get("stoneRgb")) == 3:
        raw_st = parse_rgb(spec.get("stoneRgb"), pal["stone"])
        pal["stone"] = _lift_rgb(raw_st, 0.22, 0.45)
    if isinstance(spec.get("goldRgb"), (list, tuple)) and len(spec.get("goldRgb")) == 3:
        raw_gd = parse_rgb(spec.get("goldRgb"), pal["gold"])
        pal["gold"] = tuple(max(0.45, min(1.0, c)) for c in raw_gd)

    proc_seed = int(spec.get("proceduralSeed", 0) or 0) & 0x7FFFFFFF
    atmo_mood = str(spec.get("atmosphereMood") or "").strip().lower()
    cam_style = str(spec.get("cameraStyle") or "").strip().lower()
    word_peak_01 = max(0.18, min(0.88, float(spec.get("wordActionPeak01", 0.5) or 0.5)))

    floor_pattern = str(spec.get("floorPattern") or "").strip().lower()
    if floor_pattern not in ALL_LIVE_FLOOR_PATTERNS:
        floor_pattern = (
            ALL_LIVE_FLOOR_PATTERNS[_seed_u32(proc_seed, 11) % len(ALL_LIVE_FLOOR_PATTERNS)]
            if proc_seed != 0
            else "perspective_gold_grid"
        )

    has_explicit_arch = bool(spec.get("archStyle"))
    arch_style = str(spec.get("archStyle") or "").strip().lower()
    if arch_style and arch_style not in ALL_LIVE_ARCH_STYLES:
        arch_style = ALL_LIVE_ARCH_STYLES[_seed_u32(proc_seed, 12) % (len(ALL_LIVE_ARCH_STYLES) - 1)]
    arch_count = max(1, min(5, int(spec.get("archCount", 0) or (1 + (_seed_u32(proc_seed, 13) % 3) if proc_seed else 1))))
    arch_width = max(2.5, min(4.6, float(spec.get("archWidth", 0.0) or (_seed_range(proc_seed, 14, 2.85, 4.05) if proc_seed else 3.6))))
    arch_height = max(4.2, min(5.9, float(spec.get("archHeight", 0.0) or (_seed_range(proc_seed, 15, 4.6, 5.55) if proc_seed else 5.1))))

    column_layout = str(spec.get("columnLayout") or "").strip().lower()
    if column_layout and column_layout not in ALL_LIVE_COLUMN_LAYOUTS:
        column_layout = ALL_LIVE_COLUMN_LAYOUTS[_seed_u32(proc_seed, 16) % len(ALL_LIVE_COLUMN_LAYOUTS)]

    horizon_backdrop = str(spec.get("horizonBackdrop") or "").strip().lower()
    if not horizon_backdrop and proc_seed != 0:
        horizon_backdrop = ALL_LIVE_HORIZON_BACKDROPS[_seed_u32(proc_seed, 17) % len(ALL_LIVE_HORIZON_BACKDROPS)]

    celestial_body = str(spec.get("celestialBody") or "").strip().lower()
    if not celestial_body and proc_seed != 0:
        celestial_body = ALL_LIVE_CELESTIAL_BODIES[_seed_u32(proc_seed, 18) % len(ALL_LIVE_CELESTIAL_BODIES)]

    hanging_elements = str(spec.get("hangingElements") or "").strip().lower()
    if not hanging_elements and proc_seed != 0:
        hanging_elements = ALL_LIVE_HANGING_ELEMENTS[_seed_u32(proc_seed, 19) % len(ALL_LIVE_HANGING_ELEMENTS)]

    raw_lens = spec.get("cameraLensMm")
    if raw_lens is not None:
        camera_lens_mm = max(28.0, min(40.0, float(raw_lens)))
    elif proc_seed != 0:
        camera_lens_mm = _seed_range(proc_seed, 20, 29.0, 36.5)
    else:
        camera_lens_mm = 32.0

    ph = polyhaven if isinstance(polyhaven, dict) else {}
    ph_tex = ph.get("textures") if isinstance(ph.get("textures"), dict) else {}
    ph_all_hdris = ph.get("allHdris") if isinstance(ph.get("allHdris"), dict) else {}
    char_mode_early = str(spec.get("characterMode") or "").strip().lower()
    use_pixar_visible_sky = (char_mode_early in ("shaykh_3d_halal", "none") and actor_card is None)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    configure_cycles_animation(scene, res_x, res_y, samples, frame_count)
    use_hdri = ph.get("hdriPath") if use_pixar_visible_sky else (None if spec.get("skyMidRgb") else ph.get("hdriPath"))
    setup_world_sky(
        scene,
        pal,
        palette_id=palette_id,
        hdri_path=use_hdri,
        frame_end=frame_count,
        strength=1.08 if atmo_mood == "warm_dawn_haze" else 1.0,
        story_id=story_id,
        all_hdris=ph_all_hdris,
        visible_hdri_sky=use_pixar_visible_sky,
    )

    # Sleek honed architectural stage floor (smooth satin polish + ultra-low normal/bump -> ZERO blurry rock craters under 2D characters!)
    mat_floor = make_pbr_polyhaven_or_procedural_mat(
        "PBRFloor",
        ph_tex.get("floor"),
        dict(
            color_a=pal["floor"],
            color_b=tuple(min(1.0, c * 1.28) for c in pal["floor"]),
            metallic=0.14,
            roughness_low=floor_rough_lo,
            roughness_high=floor_rough_hi,
            bump_strength=0.03,
            noise_scale=3.2 + (proc_seed % 5) * 0.45,
            coat=floor_coat,
        ),
        box_scale=0.42,
        coat=floor_coat,
        normal_strength=0.10,
        tint_rgb=pal["floor"],
        tint_fac=0.84,
        roughness_range=(floor_rough_lo, floor_rough_hi),
    )
    mat_stone = make_pbr_polyhaven_or_procedural_mat(
        "PBRStone",
        ph_tex.get("stone"),
        dict(color_a=pal["stone"], color_b=tuple(min(1.0, c * 1.38) for c in pal["stone"]), metallic=0.08, roughness_low=0.42, roughness_high=0.72, bump_strength=0.34, noise_scale=8.0),
        box_scale=0.38,
        coat=0.0,
        normal_strength=0.95,
        tint_rgb=pal["stone"],
        tint_fac=0.28,
    )
    mat_rock = make_pbr_polyhaven_or_procedural_mat(
        "PBRRock",
        ph_tex.get("rock") or ph_tex.get("stone"),
        dict(color_a=pal["stone"], color_b=tuple(c * 0.72 for c in pal["stone"]), metallic=0.04, roughness_low=0.58, roughness_high=0.88, bump_strength=0.40, noise_scale=5.5),
        box_scale=0.30,
        coat=0.0,
        normal_strength=1.05,
        tint_rgb=pal["stone"],
        tint_fac=0.32,
    )
    mat_sand = make_pbr_polyhaven_or_procedural_mat(
        "PBRSand",
        ph_tex.get("sand"),
        dict(color_a=pal["sand"], color_b=tuple(min(1.0, c * 1.28) for c in pal["sand"]), metallic=0.02, roughness_low=0.58, roughness_high=0.82, bump_strength=0.22, noise_scale=10.0),
        box_scale=0.18,
        coat=0.0,
        normal_strength=0.85,
        tint_rgb=pal["sand"],
        tint_fac=0.32,
    )
    mat_garden = make_pbr_polyhaven_or_procedural_mat(
        "PBRGarden",
        ph_tex.get("garden") or ph_tex.get("sand"),
        dict(color_a=(0.03, 0.06, 0.03), color_b=(0.07, 0.11, 0.05), metallic=0.0, roughness_low=0.65, roughness_high=0.90, bump_strength=0.28, noise_scale=9.0),
        box_scale=0.24,
        coat=0.0,
        normal_strength=0.90,
        tint_rgb=(0.02, 0.05, 0.03),
        tint_fac=0.55,
    )
    mat_wood = make_pbr_polyhaven_or_procedural_mat(
        "PBRWood",
        ph_tex.get("wood"),
        dict(color_a=(0.18, 0.095, 0.045), color_b=(0.30, 0.165, 0.078), metallic=0.04, roughness_low=0.36, roughness_high=0.62, bump_strength=0.28, noise_scale=12.0, coat=0.28),
        box_scale=0.55,
        coat=0.28,
        normal_strength=0.90,
        tint_rgb=(0.24, 0.125, 0.058),
        tint_fac=0.30,
    )
    mat_gold = make_pbr_procedural_mat("PBRGold", pal["gold"], (1.0, 0.88, 0.48), 0.86, 0.16, 0.32, 0.08, 14.0, emit_rgb=pal["gold"], emit_strength=0.20, coat=0.55, emission_sampling="NONE")
    mat_iron = make_pbr_procedural_mat("PBRIron", (0.04, 0.045, 0.055), (0.12, 0.13, 0.15), 0.88, 0.36, 0.62, 0.30, 14.0)
    mat_foliage = make_pbr_procedural_mat("PBRFoliage", (0.03, 0.10, 0.05), (0.08, 0.20, 0.09), 0.02, 0.45, 0.72, 0.24, 9.0)
    mat_page = make_pbr_procedural_mat("PBRPage", (0.82, 0.75, 0.60), (0.94, 0.90, 0.80), 0.0, 0.52, 0.72, 0.08, 18.0)
    # Restrained cinema glow (emit_strength=1.15 max — ZERO blinding blown-out white doorways!)
    mat_glow = make_pbr_procedural_mat("PBRGlow", pal["glow"], (1.0, 0.88, 0.52), 0.0, 0.12, 0.24, 0.0, 4.0, emit_rgb=pal["glow"], emit_strength=1.15, emission_sampling="NONE")
    mat_slit = make_pbr_procedural_mat("PBRSlitGlow", pal["gold"], (1.0, 0.92, 0.60), 0.0, 0.10, 0.20, 0.0, 4.0, emit_rgb=pal["glow"], emit_strength=2.2, emission_sampling="NONE")
    mat_obsidian = make_pbr_procedural_mat("PBRObsidian", (0.032, 0.040, 0.064), (0.062, 0.078, 0.118), 0.18, 0.12, 0.28, 0.08, 8.0, coat=0.65)
    mat_lantern_glass = make_pbr_procedural_mat("PBRLanternGlass", (1.0, 0.62, 0.16), (1.0, 0.78, 0.34), 0.0, 0.18, 0.25, 0.0, 2.0, emit_rgb=(1.0, 0.58, 0.12), emit_strength=0.90, emission_sampling="NONE")
    mat_water = make_water_mat("PBRWater", deep_rgb=(0.004, 0.015, 0.038))
    beam_strength = 0.62 if atmo_mood == "dramatic_godrays" else (0.50 if atmo_mood == "storm_clearing" else 0.42)
    mat_beam = make_volumetric_beam_mat("GodRayBeam", pal["glow"], strength=beam_strength)

    # Camera
    cam_data = bpy.data.cameras.new("StoryCam")
    cam = bpy.data.objects.new("StoryCam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam

    # Default cinematic 3-point + architectural front fill lighting (modulated live by proceduralSeed & atmosphereMood)
    key_x = -5.5 if (proc_seed % 2 == 0) else 5.5
    key_rot_z = -34 if (proc_seed % 2 == 0) else 34
    key_light = add_area_light(scene, "KeyLight", (key_x, -5.0, 9.5), (48, 0, key_rot_z), pal["key_energy"], 7.5, 7.5, pal["key_color"])
    moon_rim_fill = add_area_light(scene, "MoonRimFill", (-key_x * 0.85, -3.5, 6.2), (58, 0, -key_rot_z), pal["key_energy"] * 0.58, 9.0, 6.5, pal["key_color"], visible_glossy=True)
    arch_front_fill = add_area_light(scene, "ArchFrontFill", (0.0, -6.2, 4.4), (72, 0, 0), pal["key_energy"] * 0.46, 8.5, 5.5, (1.0, 0.93, 0.82), visible_glossy=True)
    hero_bounce = add_point_light(scene, "HeroGlow", (0.0, 3.0, 2.2), 280.0, radius=1.6, color=pal["glow"])

    scene["live_floor_pattern"] = floor_pattern
    scene["live_proc_seed"] = int(proc_seed) & 0x7FFFFFFF
    scene["live_inlay_rgb"] = tuple(pal["gold"])
    scene["live_camera_lens_mm"] = float(camera_lens_mm)

    # Helper: open calibrated foreground marble stage floor (y=-10..+7.4m completely smooth & clear for 2D characters!)
    def add_marble_floor(y_end=None):
        add_foreground_stage_floor(scene, mat_floor, mat_gold, with_tile_inlays=True, y_end=y_end)

    def calm_sea_specular_reflections():
        try:
            key_light.visible_glossy = False
        except Exception:
            pass
        if scene.world and scene.world.use_nodes:
            for wn in scene.world.node_tree.nodes:
                if wn.type == "BACKGROUND" and wn.inputs["Strength"].default_value > 0.24:
                    # Keep camera sky rich while preventing bright HDRI sky domes from turning grazing water white
                    if any(lk.from_node.type == "TEX_ENVIRONMENT" for lk in wn.inputs["Color"].links):
                        wn.inputs["Strength"].default_value = 0.22

    # LIVE PER-SHOT CAMERA CHOREOGRAPHY (calibrated so open foreground floor stays perfectly framed!)
    CAM_START = (-0.65, -10.5, 2.12)
    CAM_END = (0.65, -8.9, 2.02)
    TGT_START = (0.0, 5.8, 0.82)
    TGT_END = (0.0, 6.4, 0.88)
    if cam_style == "slow_dolly_in":
        CAM_START = (0.0, -10.8, 2.12)
        CAM_END = (0.0, -8.7, 2.02)
    elif cam_style == "crane_rise_reveal":
        CAM_START = (0.0, -10.4, 1.72)
        CAM_END = (0.0, -9.2, 2.52)
    elif cam_style == "subtle_orbit_left":
        CAM_START = (1.15, -10.2, 2.10)
        CAM_END = (-1.10, -9.0, 2.04)
    elif cam_style == "subtle_orbit_right":
        CAM_START = (-1.15, -10.2, 2.10)
        CAM_END = (1.10, -9.0, 2.04)
    elif cam_style == "low_hero_push":
        CAM_START = (-0.30, -10.6, 1.62)
        CAM_END = (0.30, -8.6, 1.80)
    elif cam_style == "pull_back_majesty":
        CAM_START = (0.0, -8.7, 2.04)
        CAM_END = (0.0, -10.9, 2.26)

    # =========================================================================
    # 1. STORY: SANCTUARY GATE PARTING WITH NARROW GOLDEN SLIT (Dua / Jannah / Relief)
    # =========================================================================
    if story_id == "story_sanctuary_gate_opening":
        add_marble_floor()
        build_live_column_layout(scene, column_layout or "flanking_pair", proc_seed, mat_stone, mat_gold, mat_obsidian)
        gate_w = arch_width if has_explicit_arch else (3.8 + (_seed_range(proc_seed, 501, -0.22, 0.28) if proc_seed else 0.0))
        gate_h = arch_height if has_explicit_arch else (5.4 + (_seed_range(proc_seed, 502, -0.20, 0.30) if proc_seed else 0.0))
        # Sculpted dark stone arch surrounding dark doors + narrow vertical golden light slit behind (NO white rectangle!)
        build_pointed_arch_3d(scene, "SanctuaryFrame", (0.0, 8.2, 0.0), mat_stone, mat_gold, mat_obsidian, width=gate_w, height=gate_h)
        if has_explicit_arch and arch_count >= 3 and arch_style not in ("", "none"):
            for side in (-1, 1):
                _spawn_styled_arch_unit(
                    scene,
                    f"SanctuaryFlankArch_{side}",
                    (side * (gate_w * 0.92), 8.55, 0.0),
                    arch_style if arch_style in ("pointed_andalusian", "horseshoe_cordoba", "multifoil_moroccan") else "pointed_andalusian",
                    max(2.1, gate_w * 0.64),
                    gate_h * 0.84,
                    0.68,
                    proc_seed + side,
                    mat_stone,
                    mat_gold,
                )
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, 8.42, 2.25), rotation=(math.radians(90), 0, 0))
        slit = bpy.context.active_object
        slit.scale = (0.48, 3.85, 1.0)
        slit.data.materials.append(mat_slit)

        imported = import_meshy_glb(scene, meshy_assets.get("carved_mosque_gate"), "Gate", 5.0, (0.0, 7.9, 0.0))
        if not imported:
            for side in (-1, 1):
                pivot = bpy.data.objects.new(f"DoorPivot_{side}", None)
                pivot.location = (side * 1.82, 8.05, 0.0)
                scene.collection.objects.link(pivot)
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-side * 0.90, 0.0, 2.0))
                leaf = bpy.context.active_object
                leaf.scale = (1.76, 0.18, 4.0)
                leaf.data.materials.append(mat_wood)
                leaf.parent = pivot
                bpy.ops.mesh.primitive_torus_add(major_radius=0.18, minor_radius=0.04, location=(-side * 1.48, -0.11, 1.85), rotation=(math.radians(90), 0, 0))
                ring = bpy.context.active_object
                ring.data.materials.append(mat_gold)
                ring.parent = pivot

                pivot.rotation_euler = (0.0, 0.0, side * math.radians(8.0))
                pivot.keyframe_insert("rotation_euler", frame=1)
                pivot.rotation_euler = (0.0, 0.0, side * math.radians(52.0))
                pivot.keyframe_insert("rotation_euler", frame=frame_count)

        hero_bounce.location = (0.0, 8.2, 2.2)
        hero_bounce.data.energy = 140.0
        hero_bounce.data.keyframe_insert("energy", frame=1)
        hero_bounce.data.energy = 420.0
        hero_bounce.data.keyframe_insert("energy", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=5.5)
        animate_camera_move(cam, (0.0, -10.8, 2.08), (0.0, -9.2, 2.02), TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 2. STORY: SMOOTH DARK BASALT CAVE BOULDER ROLLING OPEN (Surah Al-Kahf)
    # =========================================================================
    elif story_id == "story_cave_boulder_opening":
        add_marble_floor()
        # Smooth high-segment basalt archway in rear background (y=8.2m — ZERO rough rock bumps under foreground character!)
        bpy.ops.mesh.primitive_torus_add(major_segments=64, minor_segments=28, major_radius=3.9, minor_radius=1.55, location=(0.0, 8.2, 2.5), rotation=(math.radians(90), 0, 0))
        cave_ring = bpy.context.active_object
        disp = cave_ring.modifiers.new("CaveRock", "DISPLACE")
        tex = bpy.data.textures.new("CaveTex", type="CLOUDS")
        tex.noise_scale = 1.6
        disp.texture = tex
        disp.strength = 0.28
        bpy.ops.object.shade_smooth()
        cave_ring.data.materials.append(mat_rock)

        # Deep night exterior + warm golden light spilling through cave opening (ZERO flat white circle behind text!)
        if not use_pixar_visible_sky:
            bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1.4, fill_type="NGON", location=(-0.5, 9.8, 2.4), rotation=(math.radians(90), 0, 0))
            bpy.context.active_object.data.materials.append(mat_glow)
        else:
            add_area_light(scene, "CaveDawnSunbeam", (-0.6, 10.6, 2.6), (82, 0, 0), 420.0, 2.6, 2.2, (1.0, 0.78, 0.42), visible_glossy=False)

        boulder = import_meshy_glb(scene, meshy_assets.get("cave_boulder_arch"), "CaveBoulder", 3.9, (0.0, 8.2, 0.0))
        if not boulder:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=2.15, location=(0.0, 8.2, 2.05))
            boulder = bpy.context.active_object
            bd = boulder.modifiers.new("BoulderDisp", "DISPLACE")
            bd.texture = tex
            bd.strength = 0.22
            bpy.ops.object.shade_smooth()
            boulder.data.materials.append(mat_rock)

        boulder.keyframe_insert("location", frame=1)
        boulder.keyframe_insert("rotation_euler", frame=1)
        boulder.location.x += 2.95
        boulder.rotation_euler.y += math.radians(62.0)
        boulder.keyframe_insert("location", frame=frame_count)
        boulder.keyframe_insert("rotation_euler", frame=frame_count)

        hero_bounce.location = (0.0, 9.0, 2.6)
        hero_bounce.data.energy = 120.0
        hero_bounce.data.keyframe_insert("energy", frame=1)
        hero_bounce.data.energy = 380.0
        hero_bounce.data.keyframe_insert("energy", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=5.5)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 3. STORY: SMOOTH MIDNIGHT OCEAN WALLS PARTING (Prophet Musa / Relief)
    # =========================================================================
    elif story_id == "story_parting_sea_storm":
        add_marble_floor()
        calm_sea_specular_reflections()

        wave_tex = bpy.data.textures.new("SeaWaveTex", type="CLOUDS")
        wave_tex.noise_scale = 2.4
        # Smooth high-subdivision dark midnight navy water walls parting cleanly behind y>=7.6m!
        for side in (-1, 1):
            bpy.ops.mesh.primitive_grid_add(x_subdivisions=44, y_subdivisions=44, size=12.4, location=(side * 4.6, 13.8, 2.5))
            wall = bpy.context.active_object
            wall.rotation_euler = (0.0, side * math.radians(72.0), 0.0)
            wd = wall.modifiers.new("WaveDisp", "DISPLACE")
            wd.texture = wave_tex
            wd.strength = 0.22
            bpy.ops.object.shade_smooth()
            wall.data.materials.append(mat_water)

            wall.location.x = side * 3.8
            wall.keyframe_insert("location", frame=1)
            wall.location.x = side * 5.4
            wall.keyframe_insert("location", frame=frame_count)

        add_god_ray_cone(scene, "SeaBeam", (0.0, 9.2, 5.8), (-18, 0, 0), 1.0, 4.0, 11.0, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=6.0)
        animate_camera_move(cam, (0.0, -10.8, 2.08), (0.0, -8.8, 2.04), TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 4. STORY: ANCIENT TIMBER ARK ON ROLLING MIDNIGHT OCEAN (Surah Nuh)
    # =========================================================================
    elif story_id == "story_ark_waves_tawakkul":
        # Continuous smooth honed courtyard promenade from y=-14..+7.6m at z=0.0 (100% behind characters at y=2.0..3.8m — ZERO ankle seam!)
        add_marble_floor(y_end=7.6)
        calm_sea_specular_reflections()

        # Sleek dark architectural parapet curb + restrained gold hairline trim far back at y=7.65m (horizonY band)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 7.65, -0.08))
        parapet_base = bpy.context.active_object
        parapet_base.scale = (28.0, 0.16, 0.34)
        parapet_base.data.materials.append(mat_obsidian)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 7.65, 0.10))
        parapet_cap = bpy.context.active_object
        parapet_cap.scale = (28.0, 0.18, 0.035)
        parapet_cap.data.materials.append(mat_stone)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 7.65, 0.122))
        parapet_trim = bpy.context.active_object
        parapet_trim.scale = (28.0, 0.026, 0.010)
        parapet_trim.data.materials.append(mat_gold)

        # Deep midnight navy ocean starting cleanly at y=7.7m (24.5 - 33.6/2 = 7.7m, z=-0.22) — NEVER bright white snow!
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=48, y_subdivisions=48, size=33.6, location=(0.0, 24.5, -0.22))
        sea = bpy.context.active_object
        w_tex = bpy.data.textures.new("ArkSeaTex", type="CLOUDS")
        w_tex.noise_scale = 2.4
        wd = sea.modifiers.new("Waves", "DISPLACE")
        wd.texture = w_tex
        wd.strength = 0.20
        bpy.ops.object.shade_smooth()
        sea.data.materials.append(mat_water)

        ark = import_meshy_glb(scene, meshy_assets.get("wooden_ark_ship"), "ArkShip", 3.8, (0.0, 12.2, -0.06), rot_z_deg=24.0)
        if not ark:
            ark = build_sculpted_ark_3d(scene, (0.0, 12.2, -0.04), mat_wood, mat_gold, mat_lantern_glass, pal["glow"])

        base_ark_y = float(ark.location.y)
        base_ark_z = float(ark.location.z)
        ark_steps = max(7, min(19, max(2, int(frame_count))))
        ark_seen = set()
        for k in range(ark_steps):
            prog = k / float(ark_steps - 1) if ark_steps > 1 else 0.0
            f = 1 + int(round(prog * max(1, frame_count - 1)))
            if f in ark_seen:
                continue
            ark_seen.add(f)
            pitch_deg = -3.6 * math.cos(prog * math.pi * 2.0) + 1.2 * math.sin(prog * math.pi * 4.0)
            roll_deg = 4.6 * math.cos(prog * math.pi * 2.0 + 0.4)
            yaw_deg = 22.0 + 2.2 * math.sin(prog * math.pi * 2.0)
            heave_z = 0.14 * (1.0 - math.cos(prog * math.pi * 2.0))
            ark.rotation_euler = (math.radians(pitch_deg), math.radians(roll_deg), math.radians(yaw_deg))
            ark.location = (ark.location.x, base_ark_y - 0.55 * prog, base_ark_z + heave_z)
            ark.keyframe_insert("rotation_euler", frame=f)
            ark.keyframe_insert("location", frame=f)
        _smooth_fcurves(ark)

        add_god_ray_cone(scene, "DawnBeam", (1.2, 12.6, 5.8), (-22, 12, 0), 0.9, 3.8, 11.0, mat_beam)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 5. STORY: MOONLIT NIGHT DESERT DUNES & STONE WELL (Prophet Yusuf / Rizq)
    # =========================================================================
    elif story_id == "story_desert_well_oasis":
        # Smooth continuous architectural courtyard stage across foreground character zone (y=-10..+7.4m, z=0.0)
        add_marble_floor()

        # Sweeping desert dunes strictly in the rear background (y >= 7.5m; dune_mask == 0.0 for y < 7.5m and abs(x) < 4.5m!)
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=48, y_subdivisions=48, size=36.0, location=(0.0, 18.5, 0.0))
        dunes = bpy.context.active_object
        for v in dunes.data.vertices:
            wx = v.co.x
            wy = v.co.y + 18.5
            if wy < 7.5 or (abs(wx) < 4.6 and wy < 10.6):
                dune_mask = 0.0
                v.co.z = -0.18
            else:
                rear_ramp = max(0.0, min(1.0, (wy - 7.5) / 3.2))
                flank_ramp = max(0.0, min(1.0, (abs(wx) - 4.6) / 2.4))
                horizon_ramp = max(0.0, min(1.0, (wy - 10.6) / 3.4))
                dune_mask = rear_ramp * max(flank_ramp, horizon_ramp)
                ridge = math.sin(wx * 0.32 + wy * 0.16) * 0.85 + math.cos(wy * 0.22) * 0.65 + 0.95
                v.co.z = -0.18 * (1.0 - dune_mask) + max(0.06, ridge * 1.15) * dune_mask
        bpy.ops.object.shade_smooth()
        dunes.data.materials.append(mat_sand)

        well = import_meshy_glb(scene, meshy_assets.get("desert_stone_well"), "DesertWell", 2.4, (2.2, 8.0, 0.0))
        if not well:
            bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=1.22, depth=1.18, location=(2.2, 8.0, 0.59))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_torus_add(major_radius=1.18, minor_radius=0.14, location=(2.2, 8.0, 1.18))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.95, depth=0.12, location=(2.2, 8.0, 0.98))
            bpy.context.active_object.data.materials.append(mat_water)
            for sx in (1.15, 3.25):
                bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.08, depth=2.1, location=(sx, 8.0, 1.88))
                bpy.context.active_object.data.materials.append(mat_wood)
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.07, depth=2.3, location=(2.2, 8.0, 2.75), rotation=(0, math.radians(90), 0))
            bpy.context.active_object.data.materials.append(mat_wood)

        import_meshy_glb(scene, meshy_assets.get("oasis_palm_cluster"), "OasisPalm", 5.8, (-3.6, 8.8, 0.0))

        key_light.location = (-8.0, 4.0, 5.2)
        key_light.keyframe_insert("location", frame=1)
        key_light.location = (-3.8, -2.5, 9.8)
        key_light.keyframe_insert("location", frame=frame_count)
        _smooth_fcurves(key_light)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=5.5)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 6. STORY: MINIMALIST OBSIDIAN SANCTUM + 24K GOLD MIZAN BALANCE SCALE
    #    (ZERO white arch, ZERO side clutter — pure spotlight on monumental 24K Gold Mizan!)
    # =========================================================================
    elif story_id == "story_mizan_scales_judgment":
        add_marble_floor()
        # Stepped dark obsidian circular dais under starry midnight sky
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=2.15, depth=0.22, location=(0.0, 7.6, 0.11))
        bpy.context.active_object.data.materials.append(mat_obsidian)
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1.55, depth=0.28, location=(0.0, 7.6, 0.34))
        bpy.context.active_object.data.materials.append(mat_stone)
        bpy.ops.mesh.primitive_torus_add(major_segments=48, major_radius=1.56, minor_radius=0.03, location=(0.0, 7.6, 0.48))
        bpy.context.active_object.data.materials.append(mat_gold)

        # Focused museum spotlight grazing ONLY the golden balance scale
        add_area_light(scene, "MizanSpot", (0.0, 6.2, 6.4), (15, 0, 0), 420.0, 2.2, 2.2, pal["glow"])

        imported = import_meshy_glb(scene, meshy_assets.get("mizan_balance_scale"), "MizanScale", 3.2, (0.0, 7.6, 0.48))
        if imported:
            imported.rotation_euler.z = math.radians(-14.0)
            imported.keyframe_insert("rotation_euler", frame=1)
            imported.rotation_euler.z = math.radians(14.0)
            imported.keyframe_insert("rotation_euler", frame=frame_count)
            _smooth_fcurves(imported)
        else:
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.72, depth=0.22, location=(0.0, 7.6, 0.58))
            bpy.context.active_object.data.materials.append(mat_obsidian)
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.10, depth=3.1, location=(0.0, 7.6, 2.12))
            bpy.context.active_object.data.materials.append(mat_gold)

            beam_pivot = bpy.data.objects.new("BeamPivot", None)
            beam_pivot.location = (0.0, 7.6, 3.56)
            scene.collection.objects.link(beam_pivot)
            bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.06, depth=3.4, location=(0.0, 0.0, 0.0), rotation=(0, math.radians(90), 0))
            beam = bpy.context.active_object
            beam.data.materials.append(mat_gold)
            beam.parent = beam_pivot

            for side in (-1, 1):
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.018, depth=1.3, location=(side * 1.6, 0.0, -0.66))
                ch = bpy.context.active_object
                ch.data.materials.append(mat_gold)
                ch.parent = beam_pivot
                bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.56, depth=0.11, location=(side * 1.6, 0.0, -1.32))
                pan = bpy.context.active_object
                pan.data.materials.append(mat_gold if side == 1 else mat_stone)
                pan.parent = beam_pivot
                bpy.ops.mesh.primitive_torus_add(major_radius=0.56, minor_radius=0.032, location=(side * 1.6, 0.0, -1.27))
                rim = bpy.context.active_object
                rim.data.materials.append(mat_gold)
                rim.parent = beam_pivot
                if side == 1:
                    for tx, ty, tz, sx, sy, sz in (
                        (0.0, 0.0, -1.19, 0.48, 0.34, 0.09),
                        (0.03, -0.02, -1.08, 0.42, 0.30, 0.09),
                        (-0.02, 0.01, -0.97, 0.36, 0.26, 0.08),
                    ):
                        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * 1.6 + tx, ty, tz))
                        tablet = bpy.context.active_object
                        tablet.scale = (sx, sy, sz)
                        tablet.data.materials.append(mat_gold)
                        tablet.parent = beam_pivot
                    deeds_lt = add_point_light(scene, "DeedsGlow", (side * 1.6, 0.0, -0.82), 110.0, radius=0.45, color=pal["glow"])
                    deeds_lt.parent = beam_pivot

            beam_pivot.rotation_euler = (0.0, 0.0, 0.0)
            beam_pivot.keyframe_insert("rotation_euler", frame=1)
            beam_pivot.rotation_euler = (0.0, math.radians(20.0), 0.0)
            beam_pivot.keyframe_insert("rotation_euler", frame=max(2, int(frame_count * 0.55)))
            beam_pivot.rotation_euler = (0.0, math.radians(14.0), 0.0)
            beam_pivot.keyframe_insert("rotation_euler", frame=max(3, int(frame_count * 0.78)))
            beam_pivot.rotation_euler = (0.0, math.radians(17.0), 0.0)
            beam_pivot.keyframe_insert("rotation_euler", frame=frame_count)
            _smooth_fcurves(beam_pivot)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=6.0)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 7. STORY: INTIMATE DARK WALNUT SCHOLAR CHAMBER & QURAN REHAL
    #    (NO glowing white arch — subtle fluted dark wall + warm spotlight on Quran!)
    # =========================================================================
    elif story_id == "story_quran_revelation_light":
        add_marble_floor()
        # Intimate fluted obsidian-stone screen behind the rehal with subtle gold cornice trim & architectural grazing light
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 9.8, 3.0))
        wall = bpy.context.active_object
        wall.scale = (11.2, 0.35, 6.0)
        wall.data.materials.append(mat_obsidian)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 9.60, 5.96))
        cornice = bpy.context.active_object
        cornice.scale = (11.3, 0.24, 0.08)
        cornice.data.materials.append(mat_gold)
        for rx in (-4.0, -2.4, -0.8, 0.8, 2.4, 4.0):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(rx, 9.55, 3.0))
            rib = bpy.context.active_object
            rib.scale = (0.14, 0.16, 5.8)
            rib.data.materials.append(mat_stone)

        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=1.15, depth=0.32, location=(-2.15, 7.6, 0.16))
        bpy.context.active_object.data.materials.append(mat_obsidian)
        add_area_light(scene, "QuranSpot", (-2.15, 6.4, 5.2), (18, 0, 0), 360.0, 1.8, 1.8, pal["glow"])
        add_area_light(scene, "WallGraze", (1.6, 8.1, 4.6), (26, 0, -14), 190.0, 3.6, 2.2, pal["key_color"], visible_glossy=False)

        rehal = import_meshy_glb(scene, meshy_assets.get("ornate_quran_rehal"), "QuranRehal", 1.65, (-2.15, 7.6, 0.32), rot_z_deg=20.0)
        if not rehal:
            rehal_root = bpy.data.objects.new("SculptedQuranRehal", None)
            rehal_root.location = (-2.15, 7.6, 0.32)
            rehal_root.rotation_euler = (0.0, 0.0, math.radians(20.0))
            scene.collection.objects.link(rehal_root)
            for ang in (-38.0, 38.0):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.54), rotation=(0.0, math.radians(ang), 0.0))
                leg = bpy.context.active_object
                leg.scale = (1.28, 0.78, 0.065)
                leg.data.materials.append(mat_wood)
                leg.parent = rehal_root
            # Gold-rimmed carved leather binding boards resting cleanly in X-cradle
            for side in (-1, 1):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * 0.44, 0.0, 0.94), rotation=(0.0, side * math.radians(-26.0), 0.0))
                board = bpy.context.active_object
                board.scale = (0.94, 0.88, 0.028)
                board.data.materials.append(mat_gold)
                board.parent = rehal_root
            # Gracefully arched curved open parchment pages (bmesh + SUBSURF — ZERO blocky flat cubes!)
            bm_pg = bmesh.new()
            nx, ny = 24, 10
            p_grid = []
            for iy in range(ny + 1):
                vy = (iy / ny - 0.5) * 0.82
                row = []
                for ix in range(nx + 1):
                    u = (ix / nx) * 2.0 - 1.0  # -1..+1 across spine
                    au = abs(u)
                    vx = u * 0.84
                    # Natural open-book gull-wing arch rising softly from center gutter and sloping down
                    vz = 0.86 + 0.32 * au + 0.095 * math.sin(au * math.pi)
                    row.append(bm_pg.verts.new((vx, vy, vz)))
                p_grid.append(row)
            for iy in range(ny):
                for ix in range(nx):
                    bm_pg.faces.new((p_grid[iy][ix], p_grid[iy][ix + 1], p_grid[iy + 1][ix + 1], p_grid[iy + 1][ix]))
            pm = bpy.data.meshes.new("ArchedMushafPages_M")
            bm_pg.to_mesh(pm)
            bm_pg.free()
            po = bpy.data.objects.new("ArchedMushafPages", pm)
            scene.collection.objects.link(po)
            po.data.materials.append(mat_page)
            for poly in po.data.polygons:
                poly.use_smooth = True
            sol = po.modifiers.new("PageStack", "SOLIDIFY")
            sol.thickness = 0.055
            sol.offset = -1.0
            sub = po.modifiers.new("SmoothPages", "SUBSURF")
            sub.levels = 1
            sub.render_levels = 1
            po.parent = rehal_root
            # Subtle warm lantern light breathing over the open pages
            add_point_light(scene, "RehalWarmGlow", (-2.15, 7.35, 1.85), 145.0, radius=0.45, color=(1.0, 0.80, 0.44))

        import_meshy_glb(scene, meshy_assets.get("scholar_books"), "ScholarBooks", 0.65, (2.35, 7.6, 0.0), rot_z_deg=-22.0)
        import_meshy_glb(scene, meshy_assets.get("sanctuary_brass"), "SanctuaryBrass", 0.90, (2.75, 6.8, 0.0), rot_z_deg=-15.0)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=6.0)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 8. STORY: MOONLIT NIGHT GARDEN & GROWING OLIVE TREE (Barakah)
    #    (NO white arch — serene moonlit courtyard sky behind silhouetted olive tree!)
    # =========================================================================
    elif story_id == "story_growing_olive_barakah":
        # Seamless reflective dark stone courtyard floor (NO abrupt truncated black terrace seam!)
        add_marble_floor()
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=2.35, depth=0.14, location=(-1.9, 7.8, 0.07))
        bpy.context.active_object.data.materials.append(mat_garden)
        bpy.ops.mesh.primitive_torus_add(major_segments=48, major_radius=2.36, minor_radius=0.04, location=(-1.9, 7.8, 0.14))
        bpy.context.active_object.data.materials.append(mat_gold)

        import_meshy_glb(scene, meshy_assets.get("sadaqah_chest"), "SadaqahChest", 0.95, (2.8, 7.2, 0.0), rot_z_deg=-28.0)

        # Ancient olive tree grows heroically in rear courtyard (y=7.8, x=-1.9) under starry midnight sky!
        tree = import_meshy_glb(scene, meshy_assets.get("ancient_olive_tree"), "OliveTree", 5.2, (-1.9, 7.8, 0.12))
        if not tree:
            tree = bpy.data.objects.new("ProceduralOliveTree", None)
            tree.location = (-1.9, 7.8, 0.12)
            scene.collection.objects.link(tree)
            bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.34, radius2=0.19, depth=2.7, location=(0.0, 0.0, 1.35))
            tr = bpy.context.active_object
            bpy.ops.object.shade_smooth()
            tr.data.materials.append(mat_wood)
            tr.parent = tree
            for bx, by, rz, rx in ((-0.55, 0.10, 0.0, 26.0), (0.62, -0.14, 120.0, 28.0), (0.05, 0.48, 240.0, 24.0)):
                bpy.ops.mesh.primitive_cone_add(
                    vertices=12, radius1=0.14, radius2=0.05, depth=1.8,
                    location=(bx * 0.7, by * 0.7, 2.75),
                    rotation=(math.radians(rx), 0.0, math.radians(rz)),
                )
                br = bpy.context.active_object
                bpy.ops.object.shade_smooth()
                br.data.materials.append(mat_wood)
                br.parent = tree
            leaf_clusters = [
                (0.0, 0.0, 4.15, 0.78, 0.56), (-0.95, 0.25, 3.65, 0.72, 0.50), (0.98, -0.22, 3.72, 0.74, 0.52),
                (-0.45, -0.65, 3.85, 0.68, 0.48), (0.52, 0.62, 3.90, 0.66, 0.46), (-1.45, -0.15, 3.25, 0.58, 0.42),
                (1.42, 0.28, 3.30, 0.60, 0.44), (0.12, -0.95, 3.45, 0.56, 0.40), (-0.75, 0.85, 3.40, 0.58, 0.42),
                (0.75, -0.78, 3.35, 0.56, 0.40), (0.0, 0.35, 4.55, 0.62, 0.42), (-0.55, -0.15, 4.35, 0.54, 0.38),
                (0.58, 0.15, 4.30, 0.55, 0.38), (0.0, 0.92, 3.50, 0.52, 0.38),
            ]
            for (cx, cy, cz, rx_s, rz_s) in leaf_clusters:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=(cx, cy, cz))
                lf = bpy.context.active_object
                lf.scale = (rx_s, rx_s * 0.92, rz_s)
                bpy.ops.object.shade_smooth()
                lf.data.materials.append(mat_foliage)
                lf.parent = tree

        add_area_light(scene, "OliveRim", (-1.5, 5.2, 5.2), (32, 0, -8), 360.0, 3.2, 2.6, pal["glow"], visible_glossy=False)

        base_s = tuple(tree.scale)
        tree.scale = tuple(v * 0.78 for v in base_s)
        tree.keyframe_insert("scale", frame=1)
        tree.scale = tuple(v * 1.04 for v in base_s)
        tree.keyframe_insert("scale", frame=frame_count)
        tree.rotation_euler.z = math.radians(-4.0)
        tree.keyframe_insert("rotation_euler", frame=1)
        tree.rotation_euler.z = math.radians(5.0)
        tree.keyframe_insert("rotation_euler", frame=frame_count)

        add_god_ray_cone(scene, "BarakahRays", (-1.5, 7.6, 5.8), (10, -14, 0), 0.8, 3.6, 9.5, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=16, y_center=6.0)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 9. STORY: OBSIDIAN BASALT CHAMBER — SNAPPING IRON CHAINS (Tawbah & Freedom)
    #    (NO white arch — dark minimalist basalt walls + crisp golden spark core!)
    # =========================================================================
    elif story_id == "story_breaking_chains_freedom":
        add_marble_floor()
        # Minimalist framing basalt monolith pillars (dark obsidian, zero distracting arches)
        for mx in (-3.6, 3.6):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(mx, 6.2, 3.2))
            mon = bpy.context.active_object
            mon.scale = (0.75, 1.15, 6.4)
            mon.data.materials.append(mat_obsidian)

        import_meshy_glb(scene, meshy_assets.get("islamic_fortress_shield"), "Shield", 2.0, (0.0, 8.2, 1.6))
        # Grounded carved stone anchor bollards + forged iron chains resting near courtyard floor (ZERO floating sky rings!)
        for side in (-1, 1):
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.34, depth=0.72, location=(side * 2.15, 7.2, 0.36))
            bol = bpy.context.active_object
            bol.data.materials.append(mat_stone)
            chain_grp = bpy.data.objects.new(f"ChainHalf_{side}", None)
            chain_grp.location = (side * 0.28, 7.2, 0.78)
            scene.collection.objects.link(chain_grp)
            for idx in range(3):
                bpy.ops.mesh.primitive_torus_add(
                    major_segments=28,
                    minor_segments=12,
                    major_radius=0.26,
                    minor_radius=0.065,
                    location=(side * idx * 0.38, 0.0, -idx * 0.08),
                    rotation=(math.radians(90 if idx % 2 == 0 else 0), 0, 0),
                )
                lk = bpy.context.active_object
                bpy.ops.object.shade_smooth()
                lk.data.materials.append(mat_iron)
                lk.parent = chain_grp

            chain_grp.keyframe_insert("location", frame=1)
            chain_grp.keyframe_insert("rotation_euler", frame=1)
            snap_f = max(2, min(frame_count - 1, int(round(frame_count * word_peak_01))))
            chain_grp.keyframe_insert("location", frame=snap_f)
            chain_grp.location = (side * 1.45, 7.3, 0.42)
            chain_grp.rotation_euler = (0.0, side * math.radians(28.0), side * math.radians(16.0))
            chain_grp.keyframe_insert("location", frame=frame_count)
            chain_grp.keyframe_insert("rotation_euler", frame=frame_count)

        # Warm golden relief light pulsing softly from floor level (ZERO blinding white circle behind upper headlines!)
        burst_lt = add_point_light(scene, "FreedomWarmLight", (0.0, 6.8, 0.95), 90.0, radius=0.65, color=(1.0, 0.76, 0.34))
        burst_lt.data.keyframe_insert("energy", frame=1)
        burst_lt.data.energy = 320.0
        burst_lt.data.keyframe_insert("energy", frame=max(3, int(frame_count * 0.65)))
        burst_lt.data.energy = 210.0
        burst_lt.data.keyframe_insert("energy", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=16, y_center=6.0)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 10. STORY: OBSIDIAN FLOOR WITH GOLD TIME RINGS & HOURGLASS (Surah Al-Asr)
    #     (NO white arch — pure sculptural 24K brass hourglass & floor rings!)
    # =========================================================================
    elif story_id == "story_hourglass_asr_time":
        add_marble_floor()
        build_live_column_layout(scene, column_layout or "flanking_pair", proc_seed or 7, mat_stone, mat_gold, mat_obsidian)
        build_pointed_arch_3d(scene, "AsrRearArch", (0.0, 10.2, 0.0), mat_stone, mat_gold, None if use_pixar_visible_sky else mat_glow, width=4.2, height=5.4, depth=0.9)
        # Recessed concentric 24K gold time rings on dark obsidian floor
        for rad in (1.8, 2.9, 4.1):
            bpy.ops.mesh.primitive_torus_add(major_segments=64, major_radius=rad, minor_radius=0.022, location=(0.0, 6.4, 0.01))
            bpy.context.active_object.data.materials.append(mat_gold)

        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=1.1, depth=0.32, location=(-1.15, 6.4, 0.16))
        bpy.context.active_object.data.materials.append(mat_obsidian)
        add_area_light(scene, "HourglassRim", (-3.0, 5.0, 4.6), (32, 0, -24), 340.0, 2.2, 2.2, pal["glow"], visible_glossy=True)

        hg = import_meshy_glb(scene, meshy_assets.get("antique_hourglass"), "Hourglass", 2.6, (-1.15, 6.4, 0.32))
        if not hg:
            hg = bpy.data.objects.new("ProceduralHourglass", None)
            hg.location = (-1.15, 6.4, 0.32)
            scene.collection.objects.link(hg)
            for zc in (0.10, 2.55):
                bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.88, depth=0.18, location=(0.0, 0.0, zc))
                cap = bpy.context.active_object
                cap.data.materials.append(mat_gold)
                cap.parent = hg
            for a_i in range(4):
                ang = a_i * math.pi * 0.5 + math.pi * 0.25
                bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.055, depth=2.35, location=(math.cos(ang) * 0.72, math.sin(ang) * 0.72, 1.32))
                rod = bpy.context.active_object
                rod.data.materials.append(mat_gold)
                rod.parent = hg
            bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.60, radius2=0.04, depth=0.88, location=(0.0, 0.0, 1.78), rotation=(math.radians(180), 0, 0))
            top_sand = bpy.context.active_object
            top_sand.data.materials.append(mat_glow)
            top_sand.parent = hg
            top_sand.scale = (1.0, 1.0, 1.0)
            top_sand.keyframe_insert("scale", frame=1)
            top_sand.scale = (0.28, 0.28, 0.28)
            top_sand.keyframe_insert("scale", frame=frame_count)

            bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.62, radius2=0.04, depth=0.88, location=(0.0, 0.0, 0.58))
            bot_sand = bpy.context.active_object
            bot_sand.data.materials.append(mat_glow)
            bot_sand.parent = hg
            bot_sand.scale = (0.35, 0.35, 0.35)
            bot_sand.keyframe_insert("scale", frame=1)
            bot_sand.scale = (1.05, 1.05, 1.05)
            bot_sand.keyframe_insert("scale", frame=frame_count)

        hg.rotation_euler.z = math.radians(-14.0)
        hg.keyframe_insert("rotation_euler", frame=1)
        hg.rotation_euler.z = math.radians(18.0)
        hg.keyframe_insert("rotation_euler", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=5.6)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 11. STORY: TRANQUIL MIDNIGHT REFLECTING POOL COURTYARD (Wudu / Sakina)
    #     (Serene reflecting pool + gold-edged basin + rear Sanctuary arch + ripples!)
    # =========================================================================
    elif story_id == "story_wudu_courtyard_water":
        add_marble_floor()
        build_live_column_layout(scene, column_layout or "wide_courtyard", proc_seed or 11, mat_stone, mat_gold, mat_obsidian)
        build_pointed_arch_3d(scene, "WuduRearArch", (0.0, 10.4, 0.0), mat_stone, mat_gold, None if use_pixar_visible_sky else mat_glow, width=4.4, height=5.4, depth=0.9)
        add_area_light(scene, "WuduRim", (2.4, 4.8, 4.2), (34, 0, 24), 280.0, 2.4, 2.4, pal["glow"], visible_glossy=True)
        # Low dark reflecting pool mirror basin in courtyard under starry sky
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=2.65, depth=0.14, location=(1.15, 6.5, 0.07))
        bpy.context.active_object.data.materials.append(mat_obsidian)
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=2.45, depth=0.06, location=(1.15, 6.5, 0.14))
        bpy.context.active_object.data.materials.append(mat_water)

        fountain = import_meshy_glb(scene, meshy_assets.get("carved_marble_fountain"), "MarbleFountain", 2.1, (1.15, 6.5, 0.14))
        if not fountain:
            bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=1.35, depth=0.48, location=(1.15, 6.5, 0.34))
            bpy.context.active_object.data.materials.append(mat_obsidian)
            bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=1.18, depth=0.10, location=(1.15, 6.5, 0.56))
            bpy.context.active_object.data.materials.append(mat_water)
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.20, depth=1.20, location=(1.15, 6.5, 1.08))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_torus_add(major_radius=0.58, minor_radius=0.07, location=(1.15, 6.5, 1.62))
            bpy.context.active_object.data.materials.append(mat_gold)

        for r_i in range(3):
            bpy.ops.mesh.primitive_torus_add(major_segments=48, major_radius=0.28, minor_radius=0.016, location=(1.15, 6.5, 0.64))
            rip = bpy.context.active_object
            rip.data.materials.append(mat_glow)
            rip.scale = (0.35 + r_i * 0.25, 0.35 + r_i * 0.25, 1.0)
            rip.keyframe_insert("scale", frame=1)
            rip.scale = (2.8 + r_i * 0.4, 2.8 + r_i * 0.4, 1.0)
            rip.keyframe_insert("scale", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=5.6)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 12A. EXPANDED 12 SALAFI CINEMA 4.0 WORLDS (WORLDS 13..24)
    # =========================================================================
    elif story_id in ("story_medina_courtyard_arch", "story_andalusian_courtyard"):
        add_marble_floor()
        eff_arch = arch_style or ("horseshoe_cordoba" if story_id == "story_andalusian_courtyard" else "pointed_andalusian")
        eff_cnt = arch_count if has_explicit_arch else 3
        build_live_parametric_archway(scene, eff_arch, eff_cnt, arch_width, arch_height, 8.8, proc_seed, mat_stone, mat_gold, mat_obsidian)
        build_live_column_layout(scene, column_layout or "deep_hypostyle", proc_seed, mat_stone, mat_gold, mat_obsidian)
        if story_id == "story_andalusian_courtyard":
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 9.2, 0.05))
            ch = bpy.context.active_object
            ch.scale = (1.35, 3.4, 0.06)
            ch.data.materials.append(mat_water)
        add_god_ray_cone(scene, "CourtyardRay", (-1.4, 9.8, 5.8), (-20, 10, 0), 0.85, 3.4, 10.5, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=16, y_center=5.8)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    elif story_id == "story_starlit_observatory":
        add_marble_floor()
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=2.4, depth=0.26, location=(0.0, 8.0, 0.13))
        bpy.context.active_object.data.materials.append(mat_stone)
        bpy.ops.mesh.primitive_torus_add(major_segments=56, major_radius=1.45, minor_radius=0.05, location=(0.0, 8.0, 2.25), rotation=(math.radians(68), 0.0, 0.0))
        ring1 = bpy.context.active_object
        ring1.data.materials.append(mat_gold)
        bpy.ops.mesh.primitive_torus_add(major_segments=56, major_radius=1.12, minor_radius=0.04, location=(0.0, 8.0, 2.25), rotation=(math.radians(35), math.radians(42), 0.0))
        ring2 = bpy.context.active_object
        ring2.data.materials.append(mat_gold)
        ring2.rotation_euler.z = 0.0
        ring2.keyframe_insert("rotation_euler", frame=1)
        ring2.rotation_euler.z = math.radians(48.0)
        ring2.keyframe_insert("rotation_euler", frame=frame_count)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=22, y_center=6.4)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    elif story_id in ("story_mountain_fajr_summit", "story_desert_caravan_path"):
        # Smooth continuous architectural courtyard stage across foreground character zone (y=-10..+7.4m, z=0.0)
        add_marble_floor()
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=48, y_subdivisions=48, size=36.0, location=(0.0, 18.5, 0.0))
        terr = bpy.context.active_object
        amp = 2.35 if story_id == "story_mountain_fajr_summit" else 1.12
        for v in terr.data.vertices:
            wx = v.co.x
            wy = v.co.y + 18.5
            if wy < 7.5 or (abs(wx) < 4.6 and wy < 11.0):
                dune_mask = 0.0
                v.co.z = -0.18
            else:
                rear_ramp = max(0.0, min(1.0, (wy - 7.5) / 3.2))
                flank_ramp = max(0.0, min(1.0, (abs(wx) - 4.6) / 2.4))
                horizon_ramp = max(0.0, min(1.0, (wy - 11.0) / 3.4))
                dune_mask = rear_ramp * max(flank_ramp, horizon_ramp)
                ridge = math.sin(wx * 0.32) * 0.9 + math.cos(wy * 0.22) * 0.8 + 0.85
                v.co.z = -0.18 * (1.0 - dune_mask) + max(0.06, ridge * amp) * dune_mask
        bpy.ops.object.shade_smooth()
        terr.data.materials.append(mat_stone if story_id == "story_mountain_fajr_summit" else mat_sand)
        if story_id == "story_desert_caravan_path" and not use_pixar_visible_sky:
            build_pointed_arch_3d(scene, "HorizonPortal", (0.0, 10.2, 0.0), mat_stone, mat_gold, mat_glow, width=3.2, height=4.6)
        add_god_ray_cone(scene, "FajrHorizonBeam", (0.0, 11.5, 5.6), (-26, 0, 0), 1.1, 4.2, 11.5, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=16, y_center=5.8)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    elif story_id in ("story_cedar_scholar_library", "story_mihrab_light_sanctuary"):
        add_marble_floor()
        eff_arch = arch_style or "multifoil_moroccan"
        build_live_parametric_archway(scene, eff_arch, arch_count if has_explicit_arch else 1, arch_width, arch_height, 8.4, proc_seed, mat_stone, mat_gold, mat_obsidian)
        if column_layout:
            build_live_column_layout(scene, column_layout, proc_seed, mat_stone, mat_gold, mat_obsidian)
        for side_x in (-3.6, 3.6):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side_x, 7.6, 2.2))
            alc = bpy.context.active_object
            alc.scale = (0.55, 2.4, 2.2)
            alc.data.materials.append(mat_wood if story_id == "story_cedar_scholar_library" else mat_stone)
        if story_id == "story_cedar_scholar_library":
            import_meshy_glb(scene, meshy_assets.get("ornate_quran_rehal"), "LibraryRehal", 1.5, (-1.8, 7.2, 0.0))
        add_god_ray_cone(scene, "MihrabShaft", (0.0, 8.8, 5.9), (-16, 0, 0), 0.75, 2.9, 9.8, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=18, y_center=5.6)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    elif story_id in ("story_lantern_stone_corridor", "story_rain_mercy_courtyard"):
        add_marble_floor()
        if has_explicit_arch and arch_style != "none":
            build_live_parametric_archway(scene, arch_style, arch_count, arch_width, arch_height, 9.4, proc_seed, mat_stone, mat_gold, mat_obsidian)
        build_live_column_layout(scene, column_layout or "deep_hypostyle", proc_seed, mat_stone, mat_gold, mat_obsidian)
        if story_id == "story_rain_mercy_courtyard":
            for r_idx, rx in enumerate((-1.4, 1.5, 0.2)):
                bpy.ops.mesh.primitive_torus_add(major_segments=40, major_radius=0.24, minor_radius=0.014, location=(rx, 6.2 + r_idx * 1.1, 0.03))
                rp = bpy.context.active_object
                rp.data.materials.append(mat_glow)
                rp.scale = (0.4, 0.4, 1.0)
                rp.keyframe_insert("scale", frame=1)
                rp.scale = (2.6, 2.6, 1.0)
                rp.keyframe_insert("scale", frame=frame_count)
        else:
            for ly in (4.8, 7.8):
                add_point_light(scene, f"CorridorLamp_{ly}", (0.0, ly, 3.6), 260.0, radius=0.45, color=pal["glow"])
        add_floating_gold_motes(scene, mat_gold, frame_count, count=16, y_center=5.8)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    elif story_id in ("story_sundial_stone_pavilion", "story_fortress_shield_bastion", "story_date_palm_stream"):
        add_marble_floor()
        if story_id == "story_date_palm_stream":
            if has_explicit_arch and arch_style != "none":
                build_live_parametric_archway(scene, arch_style, arch_count, arch_width, arch_height, 9.8, proc_seed, mat_stone, mat_gold, mat_obsidian)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(1.8, 9.6, 0.04))
            st = bpy.context.active_object
            st.scale = (1.4, 4.2, 0.05)
            st.data.materials.append(mat_water)
            import_meshy_glb(scene, meshy_assets.get("oasis_palm_cluster"), "StreamPalm", 5.4, (-2.8, 8.4, 0.0))
        elif story_id == "story_fortress_shield_bastion":
            build_live_parametric_archway(
                scene,
                arch_style or "pointed_andalusian",
                arch_count if has_explicit_arch else 1,
                arch_width if has_explicit_arch else 3.9,
                arch_height if has_explicit_arch else 5.2,
                8.8,
                proc_seed,
                mat_stone,
                mat_gold,
                mat_obsidian,
            )
            sh = import_meshy_glb(scene, meshy_assets.get("islamic_fortress_shield"), "BastionShield", 1.85, (0.0, 7.4, 1.2))
            if not sh:
                bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.95, depth=0.14, location=(0.0, 7.4, 1.85), rotation=(math.radians(90), 0, 0))
                sh = bpy.context.active_object
                sh.data.materials.append(mat_gold)
        else:
            if has_explicit_arch and arch_style != "none":
                build_live_parametric_archway(scene, arch_style, arch_count, arch_width, arch_height, 9.6, proc_seed, mat_stone, mat_gold, mat_obsidian)
            bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1.6, depth=0.32, location=(0.0, 7.5, 0.16))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.18, radius2=0.02, depth=1.15, location=(0.0, 7.5, 0.88))
            gn = bpy.context.active_object
            gn.data.materials.append(mat_gold)
            key_light.location = (-7.5, 3.5, 6.2)
            key_light.keyframe_insert("location", frame=1)
            key_light.location = (6.5, 3.5, 6.8)
            key_light.keyframe_insert("location", frame=frame_count)
        if column_layout:
            build_live_column_layout(scene, column_layout, proc_seed, mat_stone, mat_gold, mat_obsidian)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=15, y_center=5.8)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 12. DEFAULT STORY: LIVE PARAMETRIC STARRY COLONNADE & SWAYING LANTERN
    #     (mat_glow=None -> OPEN starry dark sky inside the arch, zero white wall!)
    # =========================================================================
    else:
        add_marble_floor()
        build_live_parametric_archway(
            scene,
            arch_style or "pointed_andalusian",
            arch_count if has_explicit_arch else 1,
            arch_width if has_explicit_arch else 3.8,
            arch_height if has_explicit_arch else 5.4,
            8.6,
            proc_seed,
            mat_stone,
            mat_gold,
            mat_obsidian,
        )
        build_live_column_layout(scene, column_layout or "flanking_pair", proc_seed, mat_stone, mat_gold, mat_obsidian)

        if not hanging_elements or hanging_elements == "none":
            arch_h_eff = arch_height if has_explicit_arch else 5.4
            lantern_z = max(2.8, arch_h_eff - 1.95)
            lantern = import_meshy_glb(scene, meshy_assets.get("brass_islamic_lantern"), "HeroLantern", 1.15, (0.0, 8.6, lantern_z))
            if lantern:
                # Attach solid brass hanging chain straight up to the arch apex keystone (ZERO floating lantern!)
                chain_top = arch_h_eff + 0.08
                chain_bot = lantern_z + 0.56
                chain_len = max(0.35, chain_top - chain_bot)
                bpy.ops.mesh.primitive_cylinder_add(
                    vertices=10,
                    radius=0.022,
                    depth=chain_len,
                    location=(0.0, 8.6, chain_bot + chain_len * 0.5),
                )
                chain_obj = bpy.context.active_object
                chain_obj.name = "HeroLanternChain"
                chain_obj.data.materials.append(mat_gold)
                bpy.ops.mesh.primitive_torus_add(
                    major_segments=16,
                    minor_segments=8,
                    major_radius=0.065,
                    minor_radius=0.018,
                    location=(0.0, 8.6, chain_top - 0.04),
                    rotation=(math.radians(90.0), 0.0, 0.0),
                )
                ring_obj = bpy.context.active_object
                ring_obj.name = "HeroLanternAnchorRing"
                ring_obj.data.materials.append(mat_gold)
            else:
                lantern = _spawn_single_brass_lantern_rig(
                    scene,
                    "SwingingLanternPivot",
                    (0.0, 8.6, arch_h_eff),
                    1.8,
                    1.08,
                    mat_gold,
                    mat_lantern_glass,
                    pal["glow"],
                    add_light=True,
                )
            lantern_steps = max(5, min(13, max(2, int(frame_count))))
            seen_lf = set()
            for k in range(lantern_steps):
                prog = k / float(lantern_steps - 1) if lantern_steps > 1 else 0.0
                f = 1 + int(round(prog * max(1, frame_count - 1)))
                if f in seen_lf:
                    continue
                seen_lf.add(f)
                sway_y = -5.0 * math.cos(prog * math.pi * 2.0)
                sway_x = 1.4 * math.sin(prog * math.pi * 2.0)
                lantern.rotation_euler = (math.radians(sway_x), math.radians(sway_y), 0.0)
                lantern.keyframe_insert("rotation_euler", frame=f)
            _smooth_fcurves(lantern)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=5.5)
        animate_camera_move(cam, (0.0, -10.8, 2.08), (0.0, -9.2, 2.02), TGT_START, TGT_END, frame_count)

    # =========================================================================
    # LIVE PER-SHOT MODULAR HORIZON, CELESTIAL & HANGING STAGE LAYERS
    # (Synthesized fresh from live_3d_spec + proceduralSeed so NO two shots ever match!)
    # =========================================================================
    enclosed_or_custom_horizon = story_id in (
        "story_cave_boulder_opening",
        "story_parting_sea_storm",
        "story_ark_waves_tawakkul",
        "story_quran_revelation_light",
        "story_desert_well_oasis",
        "story_mountain_fajr_summit",
        "story_desert_caravan_path",
    )
    allow_celestial_layer = story_id not in ("story_cave_boulder_opening", "story_quran_revelation_light")
    allow_hanging_layer = story_id not in ("story_parting_sea_storm", "story_ark_waves_tawakkul")

    # ALWAYS render distant 3D architectural/mountain silhouettes behind open arches so the camera never stares at a bare floor edge!
    eff_horizon = horizon_backdrop or "distant_minaret_skyline"
    if eff_horizon and not enclosed_or_custom_horizon:
        add_live_horizon_backdrop(scene, eff_horizon, proc_seed, mat_stone, mat_obsidian, mat_gold, mat_water)

    if celestial_body and allow_celestial_layer and not use_pixar_visible_sky:
        add_live_celestial_feature(scene, celestial_body, proc_seed, pal, mat_glow, mat_beam)

    if hanging_elements and hanging_elements != "none" and allow_hanging_layer and not use_pixar_visible_sky:
        add_live_hanging_elements(scene, hanging_elements, proc_seed, frame_count, mat_gold, mat_lantern_glass, pal)

    # Apply live camera style + lens + seed micro-framing override AFTER scene build
    cam.data.lens = float(camera_lens_mm)
    if cam_style in ("slow_dolly_in", "crane_rise_reveal", "subtle_orbit_left", "subtle_orbit_right", "low_hero_push", "pull_back_majesty"):
        try:
            dx_c = _seed_range(proc_seed, 101, -0.24, 0.24) if proc_seed else 0.0
            dy_c = _seed_range(proc_seed, 102, -0.32, 0.32) if proc_seed else 0.0
            dz_c = _seed_range(proc_seed, 103, -0.07, 0.08) if proc_seed else 0.0
            cam.location = (CAM_START[0] + dx_c, CAM_START[1] + dy_c, CAM_START[2] + dz_c)
            cam.keyframe_insert("location", frame=1)
            if frame_count >= 4:
                mid_fc = max(2, frame_count // 2)
                cam.location = (
                    (CAM_START[0] + CAM_END[0]) * 0.5 + dx_c * 0.925,
                    (CAM_START[1] + CAM_END[1]) * 0.5 + dy_c * 0.925,
                    (CAM_START[2] + CAM_END[2]) * 0.5 + dz_c + 0.015,
                )
                cam.keyframe_insert("location", frame=mid_fc)
            cam.location = (CAM_END[0] + dx_c * 0.85, CAM_END[1] + dy_c * 0.85, CAM_END[2] + dz_c)
            cam.keyframe_insert("location", frame=frame_count)
            _smooth_fcurves(cam)
        except Exception:
            pass

    # Native 3D Salafi Halal Pixar/Bilal Hero 3.0 characters inside Cycles (0 facial features, 0 fingers)
    char_mode = str(spec.get("characterMode") or "").strip().lower()
    is_symbolic = bool(spec.get("symbolicOnly", False))
    native_3d_character = char_mode in ("shaykh_3d_halal", "none")
    hero_info = None
    if char_mode == "shaykh_3d_halal" and not is_symbolic and actor_card is None:
        hero_info = build_3d_salafi_halal_shaykh(
            scene=scene,
            pose_id=spec.get("shaykhPose") or "dua",
            bisht_theme=spec.get("bishtTheme") or "navy",
            shawl_style=spec.get("shawlStyle") or "imamah_turban",
            has_second_brother=bool(spec.get("hasSecondBrother", False)),
            proc_seed=proc_seed,
            pal=pal,
            frame_count=frame_count,
            mat_gold=mat_gold,
            mat_wood=mat_wood,
            mat_page=mat_page,
            mat_glow=mat_glow,
            mat_lantern_glass=mat_lantern_glass,
            archetype=spec.get("characterArchetype") or "elder_scholar",
            mixamo_animations=mixamo_animations,
            story_id=story_id,
            pbr_textures=ph_tex,
        )
        dress_pixar_hero_stage(
            scene=scene,
            story_id=story_id,
            hero_info=hero_info,
            meshy_assets=meshy_assets,
            mat_stone=mat_stone,
            mat_sand=mat_sand,
            mat_wood=mat_wood,
            mat_gold=mat_gold,
            mat_beam=mat_beam,
            mat_water=mat_water,
            pal=pal,
            wide_lights=(key_light, moon_rim_fill, arch_front_fill, hero_bounce),
            pbr_textures=ph_tex,
        )
        apply_pixar_closeup_camera(
            scene=scene,
            cam=cam,
            hero_info=hero_info,
            story_id=story_id,
            frame_count=frame_count,
            proc_seed=proc_seed,
            is_symbolic=False,
        )
    elif (char_mode in ("shaykh_3d_halal", "none")) and actor_card is None:
        # Symbolic-only shot (Prophets ﷺ, Angels, Sahabah -> 0 humans): close-up monumental 3D prop framing + Compositor depth bokeh!
        apply_pixar_closeup_camera(
            scene=scene,
            cam=cam,
            hero_info=None,
            story_id=story_id,
            frame_count=frame_count,
            proc_seed=proc_seed,
            is_symbolic=True,
        )

    # Optional TRUE 2D-in-3D Raytraced Embedded Actor Cutout Card inside the 3D Cycles world!
    actor_obj, actor_tex_node, actor_imgs = build_embedded_3d_actor_card(
        scene, cam, actor_card, pal, frame_count
    )

    # Export EXACT camera-projected 3D floor Y telemetry & 4-corner Actor Screen Rect via `world_to_camera_view`!
    projected_floor = compute_projected_floor_telemetry(scene, cam, frame_count)
    actor_screen_rect = compute_actor_screen_rect_telemetry(scene, cam, actor_obj, frame_count)

    # Render native lossless 1080p PNG frame sequence (or frame slice for parallel sub-sharding) into frames_dir/frame_XXXX.png
    os.makedirs(frames_dir, exist_ok=True)
    full_end = max(1, int(frame_count))
    eff_start = max(1, min(full_end, int(frame_start))) if frame_start is not None else 1
    eff_end = max(eff_start, min(full_end, int(frame_end))) if frame_end is not None else full_end
    scene.frame_start = eff_start
    scene.frame_end = eff_end
    scene.render.use_persistent_data = True
    scene.render.filepath = os.path.join(frames_dir, "frame_")
    bpy.ops.render.render(animation=True)
    if frame_start is not None or frame_end is not None:
        expected_names = {f"frame_{f:04d}.png" for f in range(eff_start, eff_end + 1)}
        rendered_list = sorted([
            os.path.join(frames_dir, f)
            for f in os.listdir(frames_dir)
            if f in expected_names
        ])
    else:
        rendered_list = sorted([
            os.path.join(frames_dir, f)
            for f in os.listdir(frames_dir)
            if f.lower().endswith((".jpg", ".jpeg", ".png"))
        ])
    return rendered_list, projected_floor, actor_screen_rect, native_3d_character


def main():
    argv = sys.argv
    if "--" not in argv:
        raise RuntimeError(
            "Usage: blender --background --python scripts/blender_3d_story_animator.py -- <manifest_in.json> [--shard-index N] [--frame-start A --frame-end B]"
        )
    user_args = argv[argv.index("--") + 1 :]
    manifest_path = user_args[0]
    cli_shard_index = None
    cli_frame_start = None
    cli_frame_end = None
    for idx_a, tok in enumerate(user_args[1:]):
        if tok == "--shard-index" and (idx_a + 2) < len(user_args):
            cli_shard_index = int(user_args[idx_a + 2])
        elif tok.startswith("--shard-index="):
            cli_shard_index = int(tok.split("=", 1)[1])
        elif tok == "--frame-start" and (idx_a + 2) < len(user_args):
            cli_frame_start = int(user_args[idx_a + 2])
        elif tok.startswith("--frame-start="):
            cli_frame_start = int(tok.split("=", 1)[1])
        elif tok == "--frame-end" and (idx_a + 2) < len(user_args):
            cli_frame_end = int(user_args[idx_a + 2])
        elif tok.startswith("--frame-end="):
            cli_frame_end = int(tok.split("=", 1)[1])

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    out_dir = manifest["outputDir"]
    os.makedirs(out_dir, exist_ok=True)
    palette_id = manifest.get("paletteId", "midnight_sapphire")
    meshy_assets = manifest.get("meshyAssets") or {}
    polyhaven = manifest.get("polyhaven") or {}
    mixamo_animations = manifest.get("mixamoAnimations") or {}
    all_scenes = manifest.get("scenes") or [{"index": 0, "storyScene": "story_mosque_dawn"}]
    manifest_live_seed = int(manifest.get("liveSeed", 0) or 0)
    res_x = int(manifest.get("resX", 1080))
    res_y = int(manifest.get("resY", 1920))
    samples = int(manifest.get("samples", 36))
    frames_per_scene = int(manifest.get("framesPerScene", 48))
    max_total_sec = float(manifest.get("maxTotalSec", 1800.0))

    shard_index = cli_shard_index if cli_shard_index is not None else manifest.get("shardIndex")
    eff_frame_start = cli_frame_start if cli_frame_start is not None else manifest.get("frameStart")
    eff_frame_end = cli_frame_end if cli_frame_end is not None else manifest.get("frameEnd")
    if eff_frame_start is not None:
        eff_frame_start = int(eff_frame_start)
    if eff_frame_end is not None:
        eff_frame_end = int(eff_frame_end)

    if shard_index is not None:
        shard_index = int(shard_index)
        if shard_index < 0 or shard_index >= len(all_scenes):
            raise RuntimeError(f"Invalid --shard-index={shard_index} for {len(all_scenes)} scenes")
        scenes = [all_scenes[shard_index]]
    else:
        scenes = all_scenes

    has_frame_slice = (
        shard_index is not None
        and eff_frame_start is not None
        and eff_frame_end is not None
        and eff_frame_start >= 1
        and eff_frame_end >= eff_frame_start
    )

    t0 = time.time()
    out_scenes = []
    total = max(1, len(scenes))
    if has_frame_slice:
        manifest_out_name = f"shard_{shard_index:02d}_f{eff_frame_start:02d}-{eff_frame_end:02d}_out.json"
    elif shard_index is not None:
        manifest_out_name = f"shard_{shard_index:02d}_out.json"
    else:
        manifest_out_name = "story_manifest_out.json"
    manifest_out_path = os.path.join(out_dir, manifest_out_name)

    def write_manifest_atomic():
        payload = {
            "engine": "polyhaven_blender_4_cycles_ultra_v3",
            "paletteId": palette_id,
            "resX": res_x,
            "resY": res_y,
            "samples": samples,
            "framesPerScene": frames_per_scene,
            "shardIndex": shard_index,
            "frameStart": eff_frame_start if has_frame_slice else None,
            "frameEnd": eff_frame_end if has_frame_slice else None,
            "meshyAssetsUsed": sorted(list(meshy_assets.keys())),
            "polyhavenHdriUsed": polyhaven.get("hdriId") if isinstance(polyhaven, dict) else None,
            "polyhavenTexturesUsed": sorted(list((polyhaven.get("textures") or {}).keys())) if isinstance(polyhaven, dict) else [],
            "mixamoAnimationsUsed": sorted(list(mixamo_animations.keys())) if isinstance(mixamo_animations, dict) else [],
            "scenes": out_scenes,
            "totalSec": round(time.time() - t0, 2),
        }
        tmp_path = f"{manifest_out_path}.{os.getpid()}.tmp"
        with open(tmp_path, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
        os.replace(tmp_path, manifest_out_path)
        if shard_index is not None:
            std_path = os.path.join(out_dir, "story_manifest_out.json")
            std_tmp = f"{std_path}.{os.getpid()}.shard{shard_index}.tmp"
            with open(std_tmp, "w", encoding="utf-8") as f2:
                json.dump(payload, f2, ensure_ascii=False, indent=2)
            os.replace(std_tmp, std_path)
        return payload

    for i, sc in enumerate(scenes):
        elapsed = time.time() - t0
        if i > 0 and max_total_sec > 30.0:
            avg_scene_sec = elapsed / max(1, len(out_scenes))
            if elapsed >= max_total_sec or (elapsed + avg_scene_sec * 0.70) >= max_total_sec:
                report_progress(
                    95,
                    f"Soft budget reached ({round(elapsed)}s / {round(max_total_sec)}s, avg={round(avg_scene_sec)}s/scene) after {len(out_scenes)}/{total} 3D scenes",
                )
                break
        sc_idx = int(sc.get("index", i))
        story_id = str(sc.get("storyScene") or "story_mosque_dawn")
        actor_card = sc.get("actorCard")
        raw_spec = sc.get("live3DSpec")
        live_3d_spec = dict(raw_spec) if isinstance(raw_spec, dict) else {}
        if manifest_live_seed and not live_3d_spec.get("proceduralSeed"):
            live_3d_spec["proceduralSeed"] = (manifest_live_seed ^ ((sc_idx + 1) * 2654435761)) & 0x7FFFFFFF
        has_embedded_actor = isinstance(actor_card, dict) and bool(actor_card.get("frameFiles") or actor_card.get("framesDir"))
        sc_dir = os.path.join(out_dir, f"scene_{sc_idx:02d}")
        sc_frames = int(sc.get("frameCount") or frames_per_scene)
        ts = time.time()
        spec_char_mode = str(live_3d_spec.get("characterMode") or "").strip().lower()
        mode_lbl = (
            "3D+Pixar3.0"
            if (spec_char_mode == "shaykh_3d_halal" and not live_3d_spec.get("symbolicOnly"))
            else ("3D+Actor" if has_embedded_actor else "3D-World")
        )
        slice_lbl = f" [frames {eff_frame_start}..{eff_frame_end}/{sc_frames}]" if has_frame_slice else f" ({sc_frames} native PNG frames)"
        report_progress(
            int((i / total) * 95),
            f"Animating Cycles Ultra {mode_lbl} {i + 1}/{total}: {story_id} ({res_x}x{res_y} @ {samples}spp{slice_lbl})",
        )
        frames, projected_floor, actor_screen_rect, native_3d_character = build_and_render_story_scene(
            story_id=story_id,
            palette_id=palette_id,
            meshy_assets=meshy_assets,
            frames_dir=sc_dir,
            res_x=res_x,
            res_y=res_y,
            samples=samples,
            frame_count=sc_frames,
            polyhaven=polyhaven,
            actor_card=actor_card if has_embedded_actor else None,
            live_3d_spec=live_3d_spec if isinstance(live_3d_spec, dict) else None,
            mixamo_animations=mixamo_animations,
            frame_start=eff_frame_start if has_frame_slice else None,
            frame_end=eff_frame_end if has_frame_slice else None,
        )
        out_scenes.append({
            "index": sc_idx,
            "storyScene": story_id,
            "framesDir": sc_dir,
            "frameCount": len(frames),
            "frameStart": eff_frame_start if has_frame_slice else 1,
            "frameEnd": eff_frame_end if has_frame_slice else sc_frames,
            "nativeWidth": res_x,
            "nativeHeight": res_y,
            "embedded3DActor": has_embedded_actor,
            "native3DCharacter": bool(native_3d_character),
            "hybridCrispOverlay": bool(actor_card.get("hybridCrispOverlay", True)) if has_embedded_actor else False,
            "actorScreenRect": actor_screen_rect,
            "actorCropRect": actor_card.get("cropRect") if has_embedded_actor else None,
            "projectedFloor": projected_floor,
            "renderSec": round(time.time() - ts, 2),
        })
        write_manifest_atomic()

    out_manifest = write_manifest_atomic()

    report_progress(100, f"Animated {len(out_scenes)} 3D Cycles Ultra scenes in {out_manifest['totalSec']}s")
    print(f"BLENDER_STORY_OK scenes={len(out_scenes)} res={res_x}x{res_y} total={out_manifest['totalSec']}s", flush=True)


if __name__ == "__main__":
    main()
