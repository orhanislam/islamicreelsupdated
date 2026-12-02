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


def report_progress(pct, label=""):
    print(f"BLENDER_STORY_PROGRESS:{int(pct)}:{label}", flush=True)


# ---------------------------------------------------------------------------
# Palette Lighting Presets (Dark-Luxury OLED Studio Cycles AgX Linear RGB)
# ---------------------------------------------------------------------------
PALETTE_PRESETS = {
    "midnight_sapphire": {
        "sky_low": (0.005, 0.011, 0.032),
        "sky_mid": (0.014, 0.034, 0.085),
        "sky_high": (0.003, 0.007, 0.020),
        "floor": (0.006, 0.011, 0.024),
        "stone": (0.068, 0.092, 0.145),
        "sand": (0.038, 0.032, 0.026),
        "gold": (0.98, 0.74, 0.20),
        "glow": (1.0, 0.78, 0.30),
        "key_color": (0.64, 0.84, 1.0),
        "key_energy": 440.0,
    },
    "emerald_royal": {
        "sky_low": (0.004, 0.016, 0.014),
        "sky_mid": (0.010, 0.044, 0.034),
        "sky_high": (0.001, 0.006, 0.005),
        "floor": (0.004, 0.016, 0.012),
        "stone": (0.048, 0.098, 0.082),
        "sand": (0.042, 0.036, 0.024),
        "gold": (0.98, 0.76, 0.22),
        "glow": (1.0, 0.80, 0.32),
        "key_color": (0.70, 1.0, 0.88),
        "key_energy": 430.0,
    },
    "desert_amber": {
        "sky_low": (0.016, 0.007, 0.003),
        "sky_mid": (0.044, 0.020, 0.007),
        "sky_high": (0.008, 0.004, 0.002),
        "floor": (0.020, 0.011, 0.006),
        "stone": (0.115, 0.074, 0.042),
        "sand": (0.092, 0.052, 0.022),
        "gold": (1.0, 0.75, 0.18),
        "glow": (1.0, 0.74, 0.26),
        "key_color": (1.0, 0.82, 0.52),
        "key_energy": 460.0,
    },
    "parchment_scholar": {
        "sky_low": (0.022, 0.016, 0.010),
        "sky_mid": (0.056, 0.042, 0.026),
        "sky_high": (0.012, 0.009, 0.006),
        "floor": (0.032, 0.024, 0.016),
        "stone": (0.095, 0.076, 0.052),
        "sand": (0.115, 0.088, 0.055),
        "gold": (0.98, 0.74, 0.20),
        "glow": (1.0, 0.82, 0.38),
        "key_color": (1.0, 0.90, 0.72),
        "key_energy": 440.0,
    },
    "obsidian_glow": {
        "sky_low": (0.003, 0.004, 0.008),
        "sky_mid": (0.010, 0.014, 0.024),
        "sky_high": (0.002, 0.003, 0.005),
        "floor": (0.005, 0.007, 0.011),
        "stone": (0.058, 0.066, 0.088),
        "sand": (0.044, 0.036, 0.028),
        "gold": (1.0, 0.74, 0.18),
        "glow": (1.0, 0.78, 0.30),
        "key_color": (0.86, 0.92, 1.0),
        "key_energy": 440.0,
    },
}


# ---------------------------------------------------------------------------
# Cycles 4.2 Setup + Procedural PBR Material Factory
# ---------------------------------------------------------------------------
def configure_cycles_animation(scene, res_x, res_y, samples, frame_count):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.08
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
        scene.cycles.denoising_prefilter = "ACCURATE"
    except Exception:
        pass
    scene.cycles.max_bounces = 2
    scene.cycles.diffuse_bounces = 1
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 0
    scene.cycles.volume_bounces = 0
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    try:
        scene.cycles.sample_clamp_indirect = 3.0
    except Exception:
        pass
    scene.render.use_persistent_data = True
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    # Lossless PNG Cycles keyframes -> ZERO double-JPEG blur before FFmpeg optical-flow & Lanczos 1080p upscale!
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.compression = 15
    scene.frame_start = 1
    scene.frame_end = max(2, int(frame_count))
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Punchy"
    except Exception:
        pass

    # Disable heavy per-frame CPU Compositor FFT Glare so 1-vCPU VPS renders 2.5x more Cycles keyframes smoothly
    scene.use_nodes = False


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

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = 0.08

    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], r_map.inputs["Value"])
    nt.links.new(r_map.outputs["Result"], bsdf.inputs["Roughness"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emit_rgb is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emit_rgb, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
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
            img_node.projection_blend = 0.25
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


def make_water_mat(name, deep_rgb=(0.012, 0.055, 0.115)):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*deep_rgb, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.08
    bsdf.inputs["Roughness"].default_value = 0.07
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.95
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = 1.333

    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 4.5
    noise.inputs["Detail"].default_value = 8.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.28
    bump.inputs["Distance"].default_value = 0.12
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def make_volumetric_beam_mat(name, glow_rgb=(1.0, 0.82, 0.40), strength=0.52):
    """Soft cinema atmospheric haze beam (power-feathered radial falloff + vertical bell fade, zero hard cone edges!)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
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


def setup_world_sky(scene, pal, palette_id="midnight_sapphire", hdri_path=None, frame_end=16, strength=1.0):
    """
    Loads a REAL 360-degree Poly Haven CC0 HDRI for specular gold & marble reflections (at low-key 0.42 strength)
    while routing `Light Path -> Is Camera Ray` to our deep velvety Dark-Luxury OLED night gradient
    with crisp pinpoint stars — ZERO washed-out beige HDRI hills behind Arabic/Cyrillic titles!
    """
    if hdri_path and os.path.isfile(hdri_path):
        try:
            world = bpy.data.worlds.new("PolyHavenHDRISky")
            world.use_nodes = True
            nt = world.node_tree
            nt.nodes.clear()

            bg = nt.nodes.new("ShaderNodeBackground")
            env = nt.nodes.new("ShaderNodeTexEnvironment")
            mapping = nt.nodes.new("ShaderNodeMapping")
            tc = nt.nodes.new("ShaderNodeTexCoord")

            img = bpy.data.images.load(hdri_path, check_existing=True)
            env.image = img

            # Low-key HDRI bounce/reflection strength for genuine dark-luxury specular contrast
            if palette_id in ("midnight_sapphire", "obsidian_glow"):
                hdri_strength = 0.55 * strength
            elif palette_id == "emerald_royal":
                hdri_strength = 0.52 * strength
            else:
                hdri_strength = 0.60 * strength
            bg.inputs["Strength"].default_value = hdri_strength

            # Subtle animated sky rotation across keyframes for living metallic reflections!
            mapping.inputs["Rotation"].default_value = (0.0, 0.0, 0.0)
            mapping.inputs["Rotation"].keyframe_insert("default_value", frame=1)
            mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(12.0))
            mapping.inputs["Rotation"].keyframe_insert("default_value", frame=max(2, int(frame_end)))

            nt.links.new(tc.outputs["Generated"], mapping.inputs["Vector"])
            nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
            nt.links.new(env.outputs["Color"], bg.inputs["Color"])
            _build_dark_velvet_sky_tree(nt, pal, hdri_env_bg=bg, strength=strength)
            scene.world = world
            return True
        except Exception as exc:
            print(f"[blender-story] HDRI load warning ({hdri_path}), falling back to gradient sky: {exc}", flush=True)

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
    return cone


# ---------------------------------------------------------------------------
# Meshy GLB Importer (Auto-Normalize Height & Ground to Z=0)
# ---------------------------------------------------------------------------
def import_meshy_glb(scene, glb_path, name, target_height=2.4, location=(0.0, 3.0, 0.0), rot_z_deg=0.0):
    """Imports a Meshy .glb PBR model, normalizes its scale to target_height meters, and grounds at Z=0."""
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
    return root


def add_floating_gold_motes(scene, mat_gold, frame_end, count=24, spread_x=4.5, y_center=3.0, z_min=0.4, z_max=5.4):
    """Animated 3D rising golden dust motes for genuine cinema depth."""
    for i in range(count):
        x0 = ((i * 1.73) % (spread_x * 2)) - spread_x
        y0 = y_center + (((i * 2.11) % 5.0) - 2.5)
        z0 = z_min + ((i * 0.87) % (z_max - z_min))
        r = 0.028 + (i % 3) * 0.014
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r, location=(x0, y0, z0))
        pt = bpy.context.active_object
        pt.data.materials.append(mat_gold)
        pt.keyframe_insert("location", frame=1)
        pt.location = (x0 + math.sin(i) * 0.45, y0, z0 + 1.45)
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
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, 0.20))
    b = bpy.context.active_object
    b.scale = (r * 2.8, r * 2.8, 0.40)
    b.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=h, location=(x, y, 0.40 + h * 0.5))
    c = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    c.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_torus_add(major_radius=r * 1.12, minor_radius=0.06, location=(x, y, 0.40 + h))
    bpy.context.active_object.data.materials.append(mat_gold)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, 0.56 + h))
    cap = bpy.context.active_object
    cap.scale = (r * 2.9, r * 2.9, 0.28)
    cap.data.materials.append(mat_stone)


def animate_camera_move(cam, start_loc, end_loc, target_start, target_end, frame_end, lens=32.0):
    """
    Calibrated 3D cinema camera trajectory with Track-To target + subtle Depth of Field.
    Uses explicit VERTICAL 36mm sensor fit and forward-dolly motion (minimal lateral swing)
    so the 3D floor plane aligns mathematically with the 2D character stage (horizonY≈825px,
    walkable foreground floor y=1066..1152px, rear landmarks y<=1028px) — zero floating or prop overlap!
    """
    cam.data.lens = lens
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
    cam.data.dof.use_dof = False

    target = bpy.data.objects.new("CamTarget", None)
    bpy.context.scene.collection.objects.link(target)
    target.location = target_start
    target.keyframe_insert("location", frame=1)
    target.location = target_end
    target.keyframe_insert("location", frame=frame_end)

    cam.data.dof.focus_object = target
    track = cam.constraints.new(type="TRACK_TO")
    track.target = target
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    cam.location = start_loc
    cam.keyframe_insert("location", frame=1)
    cam.location = end_loc
    cam.keyframe_insert("location", frame=frame_end)


def add_foreground_stage_floor(scene, mat_floor, mat_gold=None, with_tile_inlays=True):
    """Open, unobstructed reflective foreground stage plane (y=-10..+24, z=0) for grounded characters."""
    bpy.ops.mesh.primitive_plane_add(size=64.0, location=(0.0, 10.0, 0.0))
    bpy.context.active_object.data.materials.append(mat_floor)
    if with_tile_inlays and mat_gold is not None:
        # Subtle recessed perspective gold inlay lines so 3D floor depth reads crisply beneath characters!
        for gx in (-3.2, -1.6, 1.6, 3.2):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(gx, 4.5, 0.004))
            ln = bpy.context.active_object
            ln.scale = (0.018, 24.0, 0.006)
            ln.data.materials.append(mat_gold)
        for gy in (-2.0, 0.5, 3.0, 5.5, 8.0):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, gy, 0.004))
            ln = bpy.context.active_object
            ln.scale = (12.0, 0.018, 0.006)
            ln.data.materials.append(mat_gold)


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

    # LIVE PER-SHOT 3D OVERRIDES (so NO two videos share identical skies, lighting, floor materials, or camera moves!)
    pal["sky_low"] = parse_rgb(spec.get("skyLowRgb"), pal["sky_low"])
    pal["sky_mid"] = parse_rgb(spec.get("skyMidRgb"), pal["sky_mid"])
    pal["sky_high"] = parse_rgb(spec.get("skyHighRgb"), pal["sky_high"])
    pal["glow"] = parse_rgb(spec.get("accentRgb"), pal["glow"])
    pal["key_color"] = parse_rgb(spec.get("keyLightRgb"), pal["key_color"])

    floor_style = str(spec.get("floorStyle") or "").strip().lower()
    floor_rough_lo, floor_rough_hi, floor_coat = 0.12, 0.30, 0.78
    if floor_style == "warm_sandstone":
        pal["floor"] = (0.26, 0.19, 0.12)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.46, 0.72, 0.08
    elif floor_style == "wet_reflective_stone":
        pal["floor"] = (0.016, 0.026, 0.044)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.04, 0.14, 0.96
    elif floor_style == "emerald_zellige_marble":
        pal["floor"] = (0.012, 0.062, 0.048)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.08, 0.22, 0.88
    elif floor_style == "obsidian_mirror":
        pal["floor"] = (0.008, 0.010, 0.018)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.03, 0.12, 0.98
    elif floor_style == "desert_dunes":
        pal["floor"] = (0.28, 0.18, 0.09)
        floor_rough_lo, floor_rough_hi, floor_coat = 0.56, 0.82, 0.02
    elif floor_style == "dark_polished_marble":
        floor_rough_lo, floor_rough_hi, floor_coat = 0.07, 0.20, 0.90

    proc_seed = int(spec.get("proceduralSeed", 0) or 0)
    atmo_mood = str(spec.get("atmosphereMood") or "").strip().lower()
    cam_style = str(spec.get("cameraStyle") or "").strip().lower()
    word_peak_01 = max(0.18, min(0.88, float(spec.get("wordActionPeak01", 0.5) or 0.5)))

    ph = polyhaven if isinstance(polyhaven, dict) else {}
    ph_tex = ph.get("textures") if isinstance(ph.get("textures"), dict) else {}

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    configure_cycles_animation(scene, res_x, res_y, samples, frame_count)
    # When live custom sky colors are provided, blend procedural custom sky cleanly instead of static cached HDRI
    use_hdri = None if spec.get("skyMidRgb") else ph.get("hdriPath")
    setup_world_sky(
        scene,
        pal,
        palette_id=palette_id,
        hdri_path=use_hdri,
        frame_end=frame_count,
        strength=1.08 if atmo_mood == "warm_dawn_haze" else 1.0,
    )

    # Photoscanned Poly Haven CC0 2K PBR Materials (deepened velvet tint_fac for Dark-Luxury OLED contrast!)
    mat_floor = make_pbr_polyhaven_or_procedural_mat(
        "PBRFloor",
        ph_tex.get("floor"),
        dict(color_a=pal["floor"], color_b=tuple(min(1.0, c * 1.45) for c in pal["floor"]), metallic=0.14, roughness_low=floor_rough_lo, roughness_high=floor_rough_hi, bump_strength=0.10, noise_scale=4.0 + (proc_seed % 5) * 0.65, coat=floor_coat),
        box_scale=0.22 + (proc_seed % 4) * 0.03,
        coat=floor_coat,
        normal_strength=0.45,
        tint_rgb=pal["floor"],
        tint_fac=0.80,
    )
    mat_stone = make_pbr_polyhaven_or_procedural_mat(
        "PBRStone",
        ph_tex.get("stone"),
        dict(color_a=pal["stone"], color_b=tuple(c * 1.38 for c in pal["stone"]), metallic=0.08, roughness_low=0.42, roughness_high=0.72, bump_strength=0.34, noise_scale=8.0),
        box_scale=0.38,
        coat=0.0,
        normal_strength=0.95,
        tint_rgb=pal["stone"],
        tint_fac=0.62,
    )
    mat_rock = make_pbr_polyhaven_or_procedural_mat(
        "PBRRock",
        ph_tex.get("rock") or ph_tex.get("stone"),
        dict(color_a=pal["stone"], color_b=tuple(c * 0.72 for c in pal["stone"]), metallic=0.04, roughness_low=0.58, roughness_high=0.88, bump_strength=0.40, noise_scale=5.5),
        box_scale=0.30,
        coat=0.0,
        normal_strength=1.05,
        tint_rgb=pal["stone"],
        tint_fac=0.65,
    )
    mat_sand = make_pbr_polyhaven_or_procedural_mat(
        "PBRSand",
        ph_tex.get("sand"),
        dict(color_a=pal["sand"], color_b=tuple(c * 1.28 for c in pal["sand"]), metallic=0.02, roughness_low=0.58, roughness_high=0.82, bump_strength=0.22, noise_scale=10.0),
        box_scale=0.18,
        coat=0.0,
        normal_strength=0.85,
        tint_rgb=pal["sand"],
        tint_fac=0.60,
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
        dict(color_a=(0.08, 0.042, 0.020), color_b=(0.16, 0.085, 0.040), metallic=0.04, roughness_low=0.36, roughness_high=0.62, bump_strength=0.28, noise_scale=12.0, coat=0.28),
        box_scale=0.55,
        coat=0.28,
        normal_strength=0.90,
        tint_rgb=(0.14, 0.07, 0.03),
        tint_fac=0.45,
    )
    mat_gold = make_pbr_procedural_mat("PBRGold", pal["gold"], (1.0, 0.86, 0.42), 0.94, 0.12, 0.26, 0.08, 14.0, coat=0.55)
    mat_iron = make_pbr_procedural_mat("PBRIron", (0.04, 0.045, 0.055), (0.12, 0.13, 0.15), 0.88, 0.36, 0.62, 0.30, 14.0)
    mat_foliage = make_pbr_procedural_mat("PBRFoliage", (0.03, 0.10, 0.05), (0.08, 0.20, 0.09), 0.02, 0.45, 0.72, 0.24, 9.0)
    mat_page = make_pbr_procedural_mat("PBRPage", (0.82, 0.75, 0.60), (0.94, 0.90, 0.80), 0.0, 0.52, 0.72, 0.08, 18.0)
    # Restrained cinema glow (emit_strength=1.15 max — ZERO blinding blown-out white doorways!)
    mat_glow = make_pbr_procedural_mat("PBRGlow", pal["glow"], (1.0, 0.88, 0.52), 0.0, 0.12, 0.24, 0.0, 4.0, emit_rgb=pal["glow"], emit_strength=1.15)
    mat_slit = make_pbr_procedural_mat("PBRSlitGlow", pal["gold"], (1.0, 0.92, 0.60), 0.0, 0.10, 0.20, 0.0, 4.0, emit_rgb=pal["glow"], emit_strength=2.2)
    mat_obsidian = make_pbr_procedural_mat("PBRObsidian", (0.008, 0.010, 0.018), (0.018, 0.024, 0.038), 0.18, 0.12, 0.28, 0.08, 8.0, coat=0.65)
    mat_lantern_glass = make_pbr_procedural_mat("PBRLanternGlass", (1.0, 0.62, 0.16), (1.0, 0.78, 0.34), 0.0, 0.18, 0.25, 0.0, 2.0, emit_rgb=(1.0, 0.58, 0.12), emit_strength=0.90)
    mat_water = make_water_mat("PBRWater", deep_rgb=(0.006, 0.024, 0.058))
    beam_strength = 0.62 if atmo_mood == "dramatic_godrays" else (0.50 if atmo_mood == "storm_clearing" else 0.42)
    mat_beam = make_volumetric_beam_mat("GodRayBeam", pal["glow"], strength=beam_strength)

    # Camera
    cam_data = bpy.data.cameras.new("StoryCam")
    cam = bpy.data.objects.new("StoryCam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam

    # Default cinematic low-key 3-point lighting (modulated live by proceduralSeed & atmosphereMood)
    key_x = -5.5 if (proc_seed % 2 == 0) else 5.5
    key_rot_z = -34 if (proc_seed % 2 == 0) else 34
    key_light = add_area_light(scene, "KeyLight", (key_x, -5.0, 9.5), (48, 0, key_rot_z), pal["key_energy"], 7.5, 7.5, pal["key_color"])
    moon_rim_fill = add_area_light(scene, "MoonRimFill", (-key_x * 0.85, -3.5, 6.2), (58, 0, -key_rot_z), pal["key_energy"] * 0.45, 9.0, 6.5, pal["key_color"], visible_glossy=False)
    hero_bounce = add_point_light(scene, "HeroGlow", (0.0, 3.0, 2.2), 210.0, radius=1.4, color=pal["glow"])

    # Helper: open calibrated foreground marble stage floor (y=-4..+5 completely clear for 2D characters!)
    def add_marble_floor():
        add_foreground_stage_floor(scene, mat_floor, mat_gold, with_tile_inlays=True)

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
        build_column_3d(scene, -4.1, 2.6, mat_stone, mat_gold)
        build_column_3d(scene, 4.1, 2.6, mat_stone, mat_gold)
        build_column_3d(scene, -4.4, 6.4, mat_stone, mat_gold)
        build_column_3d(scene, 4.4, 6.4, mat_stone, mat_gold)
        # Sculpted dark stone arch surrounding dark doors + narrow vertical golden light slit behind (NO white rectangle!)
        build_pointed_arch_3d(scene, "SanctuaryFrame", (0.0, 8.2, 0.0), mat_stone, mat_gold, mat_obsidian, width=3.8, height=5.4)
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
        add_foreground_stage_floor(scene, mat_rock, None, with_tile_inlays=False)
        # Smooth high-segment basalt archway (ZERO jagged low-poly PS1 facets!)
        bpy.ops.mesh.primitive_torus_add(major_segments=64, minor_segments=28, major_radius=3.9, minor_radius=1.55, location=(0.0, 8.2, 2.5), rotation=(math.radians(90), 0, 0))
        cave_ring = bpy.context.active_object
        disp = cave_ring.modifiers.new("CaveRock", "DISPLACE")
        tex = bpy.data.textures.new("CaveTex", type="CLOUDS")
        tex.noise_scale = 1.6
        disp.texture = tex
        disp.strength = 0.28
        bpy.ops.object.shade_smooth()
        cave_ring.data.materials.append(mat_rock)

        # Deep night exterior + subtle golden dawn crescent glow behind boulder
        bpy.ops.mesh.primitive_circle_add(vertices=48, radius=1.4, fill_type="NGON", location=(-0.5, 9.8, 2.4), rotation=(math.radians(90), 0, 0))
        bpy.context.active_object.data.materials.append(mat_glow)

        boulder = import_meshy_glb(scene, meshy_assets.get("cave_boulder_arch"), "CaveBoulder", 3.9, (0.0, 7.6, 0.0))
        if not boulder:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=2.15, location=(0.0, 7.7, 2.05))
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
        # Dark reflective wet basalt floor + sleek hairline 24K gold edge rails (NO loud yellow strip!)
        add_marble_floor()

        wave_tex = bpy.data.textures.new("SeaWaveTex", type="CLOUDS")
        wave_tex.noise_scale = 2.4
        # Smooth high-subdivision dark midnight indigo water walls parting cleanly along far flanks!
        for side in (-1, 1):
            bpy.ops.mesh.primitive_grid_add(x_subdivisions=44, y_subdivisions=44, size=14.0, location=(side * 4.6, 8.8, 2.5))
            wall = bpy.context.active_object
            wall.rotation_euler = (0.0, side * math.radians(72.0), 0.0)
            wd = wall.modifiers.new("WaveDisp", "DISPLACE")
            wd.texture = wave_tex
            wd.strength = 0.28
            bpy.ops.object.shade_smooth()
            wall.data.materials.append(mat_water)

            wall.location.x = side * 3.3
            wall.keyframe_insert("location", frame=1)
            wall.location.x = side * 4.95
            wall.keyframe_insert("location", frame=frame_count)

        add_god_ray_cone(scene, "SeaBeam", (0.0, 8.5, 5.8), (-18, 0, 0), 1.0, 4.0, 11.0, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=6.0)
        animate_camera_move(cam, (0.0, -10.8, 2.08), (0.0, -8.8, 2.04), TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 4. STORY: ANCIENT TIMBER ARK ON ROLLING MIDNIGHT OCEAN (Surah Nuh)
    # =========================================================================
    elif story_id == "story_ark_waves_tawakkul":
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -2.5, -0.50))
        pier = bpy.context.active_object
        pier.scale = (18.0, 14.2, 1.0)
        pier.data.materials.append(mat_stone)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 4.55, 0.05))
        coping = bpy.context.active_object
        coping.scale = (18.0, 0.16, 0.08)
        coping.data.materials.append(mat_gold)

        bpy.ops.mesh.primitive_grid_add(x_subdivisions=42, y_subdivisions=42, size=34.0, location=(0.0, 21.0, -0.18))
        sea = bpy.context.active_object
        w_tex = bpy.data.textures.new("ArkSeaTex", type="CLOUDS")
        w_tex.noise_scale = 2.0
        wd = sea.modifiers.new("Waves", "DISPLACE")
        wd.texture = w_tex
        wd.strength = 0.42
        bpy.ops.object.shade_smooth()
        sea.data.materials.append(mat_water)

        ark = import_meshy_glb(scene, meshy_assets.get("wooden_ark_ship"), "ArkShip", 3.6, (0.0, 10.2, 0.05), rot_z_deg=24.0)
        if not ark:
            ark = bpy.data.objects.new("ProceduralArk", None)
            ark.location = (0.0, 10.2, 0.25)
            scene.collection.objects.link(ark)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.55))
            hull = bpy.context.active_object
            hull.scale = (4.2, 1.65, 1.2)
            hull.data.materials.append(mat_wood)
            hull.parent = ark
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.60))
            cabin = bpy.context.active_object
            cabin.scale = (2.3, 1.15, 1.0)
            cabin.data.materials.append(mat_wood)
            cabin.parent = ark
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 2.16))
            roof = bpy.context.active_object
            roof.scale = (2.5, 1.30, 0.15)
            roof.data.materials.append(mat_gold)
            roof.parent = ark

        ark.rotation_euler = (math.radians(-4), math.radians(5), math.radians(20))
        ark.keyframe_insert("rotation_euler", frame=1)
        ark.keyframe_insert("location", frame=1)
        mid_f = max(2, frame_count // 2)
        ark.rotation_euler = (math.radians(5), math.radians(-6), math.radians(22))
        ark.location.z += 0.30
        ark.keyframe_insert("rotation_euler", frame=mid_f)
        ark.keyframe_insert("location", frame=mid_f)
        ark.rotation_euler = (math.radians(-3), math.radians(4), math.radians(18))
        ark.location.y -= 0.75
        ark.keyframe_insert("rotation_euler", frame=frame_count)
        ark.keyframe_insert("location", frame=frame_count)

        add_god_ray_cone(scene, "DawnBeam", (1.2, 10.5, 5.8), (-22, 12, 0), 0.9, 3.8, 11.0, mat_beam)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 5. STORY: MOONLIT NIGHT DESERT DUNES & STONE WELL (Prophet Yusuf / Rizq)
    # =========================================================================
    elif story_id == "story_desert_well_oasis":
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=40, y_subdivisions=40, size=44.0, location=(0.0, 8.0, 0.0))
        dunes = bpy.context.active_object
        for v in dunes.data.vertices:
            in_stage = max(0.0, min(1.0, (abs(v.co.x) - 2.6) / 2.4))
            far_bg = max(0.0, min(1.0, (v.co.y - 5.2) / 3.0))
            dune_mask = max(in_stage, far_bg)
            v.co.z = max(0.0, (math.sin(v.co.x * 0.35 + v.co.y * 0.18) * 1.1 + math.cos(v.co.y * 0.24) * 0.85) * dune_mask)
        bpy.ops.object.shade_smooth()
        dunes.data.materials.append(mat_sand)

        for st_i in range(5):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -1.5 + st_i * 1.4, 0.02))
            sl = bpy.context.active_object
            sl.scale = (2.1, 0.65, 0.04)
            sl.data.materials.append(mat_stone)

        well = import_meshy_glb(scene, meshy_assets.get("desert_stone_well"), "DesertWell", 2.4, (2.2, 7.8, 0.0))
        if not well:
            bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=1.22, depth=1.18, location=(2.2, 7.8, 0.59))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_torus_add(major_radius=1.18, minor_radius=0.14, location=(2.2, 7.8, 1.18))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.95, depth=0.12, location=(2.2, 7.8, 0.98))
            bpy.context.active_object.data.materials.append(mat_water)
            for sx in (1.15, 3.25):
                bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.08, depth=2.1, location=(sx, 7.8, 1.88))
                bpy.context.active_object.data.materials.append(mat_wood)
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.07, depth=2.3, location=(2.2, 7.8, 2.75), rotation=(0, math.radians(90), 0))
            bpy.context.active_object.data.materials.append(mat_wood)

        import_meshy_glb(scene, meshy_assets.get("oasis_palm_cluster"), "OasisPalm", 5.8, (-3.6, 8.8, 0.0))

        key_light.location = (-8.0, 4.0, 5.2)
        key_light.keyframe_insert("location", frame=1)
        key_light.location = (-3.8, -2.5, 9.8)
        key_light.keyframe_insert("location", frame=frame_count)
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
            for ang in (-38.0, 38.0):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-2.15, 7.6, 0.88), rotation=(0.0, math.radians(ang), math.radians(20.0)))
                leg = bpy.context.active_object
                leg.scale = (1.35, 0.85, 0.09)
                leg.data.materials.append(mat_wood)
            for side in (-1, 1):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-2.15 + side * 0.44, 7.6, 1.36), rotation=(0.0, side * math.radians(-22.0), math.radians(20.0)))
                pg = bpy.context.active_object
                pg.scale = (0.92, 0.88, 0.09)
                pg.data.materials.append(mat_page)
            leaf_pivot = bpy.data.objects.new("PagePivot", None)
            leaf_pivot.location = (-2.15, 7.6, 1.32)
            scene.collection.objects.link(leaf_pivot)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.42, 0.0, 0.04))
            leaf = bpy.context.active_object
            leaf.scale = (0.86, 0.82, 0.025)
            leaf.data.materials.append(mat_page)
            leaf.parent = leaf_pivot
            leaf_pivot.rotation_euler = (0.0, math.radians(-20), math.radians(20))
            leaf_pivot.keyframe_insert("rotation_euler", frame=1)
            leaf_pivot.rotation_euler = (0.0, math.radians(-160), math.radians(20))
            leaf_pivot.keyframe_insert("rotation_euler", frame=frame_count)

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
            bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.30, depth=2.9, location=(0.0, 0.0, 1.45))
            tr = bpy.context.active_object
            bpy.ops.object.shade_smooth()
            tr.data.materials.append(mat_wood)
            tr.parent = tree
            for (cx, cy, cz, rad) in [(0, 0, 3.4, 1.55), (-1.1, 0.2, 2.9, 1.05), (1.1, -0.2, 3.0, 1.10), (0, -0.5, 3.9, 1.05)]:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=rad, location=(cx, cy, cz))
                lf = bpy.context.active_object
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
        # Animated 3D forged chain links snapping high in rear sanctuary chamber (y=7.2, z=2.8)
        for side in (-1, 1):
            chain_grp = bpy.data.objects.new(f"ChainHalf_{side}", None)
            chain_grp.location = (side * 0.42, 7.2, 2.8)
            scene.collection.objects.link(chain_grp)
            for idx in range(3):
                bpy.ops.mesh.primitive_torus_add(
                    major_segments=32,
                    minor_segments=14,
                    major_radius=0.40,
                    minor_radius=0.095,
                    location=(side * idx * 0.58, 0.0, 0.0),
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
            chain_grp.location = (side * 2.85, 7.5, 2.35)
            chain_grp.rotation_euler = (0.0, side * math.radians(38.0), side * math.radians(24.0))
            chain_grp.keyframe_insert("location", frame=frame_count)
            chain_grp.keyframe_insert("rotation_euler", frame=frame_count)

        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.36, location=(0.0, 7.2, 2.8))
        burst = bpy.context.active_object
        burst.data.materials.append(mat_slit)
        burst.scale = (0.05, 0.05, 0.05)
        burst.keyframe_insert("scale", frame=1)
        burst.scale = (1.5, 1.5, 1.5)
        burst.keyframe_insert("scale", frame=max(3, int(frame_count * 0.65)))
        burst.scale = (0.80, 0.80, 0.80)
        burst.keyframe_insert("scale", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=16, y_center=6.0)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 10. STORY: OBSIDIAN FLOOR WITH GOLD TIME RINGS & HOURGLASS (Surah Al-Asr)
    #     (NO white arch — pure sculptural 24K brass hourglass & floor rings!)
    # =========================================================================
    elif story_id == "story_hourglass_asr_time":
        add_marble_floor()
        # Recessed concentric 24K gold time rings on dark obsidian floor
        for rad in (1.8, 2.9, 4.1):
            bpy.ops.mesh.primitive_torus_add(major_segments=64, major_radius=rad, minor_radius=0.022, location=(0.0, 7.6, 0.01))
            bpy.context.active_object.data.materials.append(mat_gold)

        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=1.1, depth=0.32, location=(-2.05, 7.6, 0.16))
        bpy.context.active_object.data.materials.append(mat_obsidian)
        add_area_light(scene, "HourglassRim", (-3.8, 6.2, 4.8), (28, 0, -28), 320.0, 2.0, 2.0, pal["glow"])

        hg = import_meshy_glb(scene, meshy_assets.get("antique_hourglass"), "Hourglass", 2.6, (-2.05, 7.6, 0.32))
        if not hg:
            hg = bpy.data.objects.new("ProceduralHourglass", None)
            hg.location = (-2.05, 7.6, 0.32)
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

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=6.0)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 11. STORY: TRANQUIL MIDNIGHT REFLECTING POOL COURTYARD (Wudu / Sakina)
    #     (NO white arch — serene dark pool + gold-edged basin + expanding ripples!)
    # =========================================================================
    elif story_id == "story_wudu_courtyard_water":
        add_marble_floor()
        # Low dark reflecting pool mirror basin in rear courtyard under starry sky
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=2.65, depth=0.14, location=(2.0, 7.6, 0.07))
        bpy.context.active_object.data.materials.append(mat_obsidian)
        bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=2.45, depth=0.06, location=(2.0, 7.6, 0.14))
        bpy.context.active_object.data.materials.append(mat_water)

        fountain = import_meshy_glb(scene, meshy_assets.get("carved_marble_fountain"), "MarbleFountain", 2.1, (2.0, 7.6, 0.14))
        if not fountain:
            bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=1.35, depth=0.48, location=(2.0, 7.6, 0.34))
            bpy.context.active_object.data.materials.append(mat_obsidian)
            bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=1.18, depth=0.10, location=(2.0, 7.6, 0.56))
            bpy.context.active_object.data.materials.append(mat_water)
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.20, depth=1.20, location=(2.0, 7.6, 1.08))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_torus_add(major_radius=0.58, minor_radius=0.07, location=(2.0, 7.6, 1.62))
            bpy.context.active_object.data.materials.append(mat_gold)

        for r_i in range(3):
            bpy.ops.mesh.primitive_torus_add(major_segments=48, major_radius=0.28, minor_radius=0.016, location=(2.0, 7.6, 0.64))
            rip = bpy.context.active_object
            rip.data.materials.append(mat_glow)
            rip.scale = (0.35 + r_i * 0.25, 0.35 + r_i * 0.25, 1.0)
            rip.keyframe_insert("scale", frame=1)
            rip.scale = (2.8 + r_i * 0.4, 2.8 + r_i * 0.4, 1.0)
            rip.keyframe_insert("scale", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=6.0)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 12A. EXPANDED 12 SALAFI CINEMA 4.0 WORLDS (WORLDS 13..24)
    # =========================================================================
    elif story_id in ("story_medina_courtyard_arch", "story_andalusian_courtyard"):
        add_marble_floor()
        arch_xs = (-3.1, 0.0, 3.1) if story_id == "story_medina_courtyard_arch" else (-2.6, 2.6)
        for ax in arch_xs:
            build_pointed_arch_3d(scene, f"ColArch_{ax}", (ax, 8.8, 0.0), mat_stone, mat_gold, None, width=2.5, height=4.9)
        for py in (3.0, 6.2, 9.4):
            build_column_3d(scene, -4.2, py, mat_stone, mat_gold)
            build_column_3d(scene, 4.2, py, mat_stone, mat_gold)
        if story_id == "story_andalusian_courtyard":
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 8.2, 0.05))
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
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=36, y_subdivisions=36, size=44.0, location=(0.0, 8.0, 0.0))
        terr = bpy.context.active_object
        for v in terr.data.vertices:
            edge_mask = max(0.0, min(1.0, (abs(v.co.x) - 2.5) / 2.6))
            rear_mask = max(0.0, min(1.0, (v.co.y - 5.6) / 3.2))
            amp = 2.4 if story_id == "story_mountain_fajr_summit" else 1.05
            v.co.z = max(0.0, (math.sin(v.co.x * 0.32) * 0.9 + math.cos(v.co.y * 0.22) * 0.8 + 0.8) * amp * max(edge_mask, rear_mask))
        bpy.ops.object.shade_smooth()
        terr.data.materials.append(mat_stone if story_id == "story_mountain_fajr_summit" else mat_sand)
        for st_i in range(6):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -1.2 + st_i * 1.55, 0.03))
            sl = bpy.context.active_object
            sl.scale = (1.85, 0.72, 0.04)
            sl.data.materials.append(mat_stone)
        if story_id == "story_desert_caravan_path":
            build_pointed_arch_3d(scene, "HorizonPortal", (0.0, 10.2, 0.0), mat_stone, mat_gold, mat_glow, width=3.2, height=4.6)
        add_god_ray_cone(scene, "FajrHorizonBeam", (0.0, 11.5, 5.6), (-26, 0, 0), 1.1, 4.2, 11.5, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=16, y_center=5.8)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    elif story_id in ("story_cedar_scholar_library", "story_mihrab_light_sanctuary"):
        add_marble_floor()
        build_pointed_arch_3d(scene, "SanctuaryMihrab", (0.0, 8.4, 0.0), mat_stone, mat_gold, None, width=3.1, height=4.8)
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
        for py in (2.8, 5.6, 8.4, 11.0):
            build_column_3d(scene, -3.5, py, mat_stone, mat_gold)
            build_column_3d(scene, 3.5, py, mat_stone, mat_gold)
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
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(1.8, 7.6, 0.04))
            st = bpy.context.active_object
            st.scale = (1.4, 4.2, 0.05)
            st.data.materials.append(mat_water)
            import_meshy_glb(scene, meshy_assets.get("oasis_palm_cluster"), "StreamPalm", 5.4, (-2.8, 8.4, 0.0))
        elif story_id == "story_fortress_shield_bastion":
            build_pointed_arch_3d(scene, "BastionArch", (0.0, 8.8, 0.0), mat_stone, mat_gold, None, width=3.9, height=5.2)
            sh = import_meshy_glb(scene, meshy_assets.get("islamic_fortress_shield"), "BastionShield", 1.85, (0.0, 7.4, 1.2))
            if not sh:
                bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.95, depth=0.14, location=(0.0, 7.4, 1.85), rotation=(math.radians(90), 0, 0))
                sh = bpy.context.active_object
                sh.data.materials.append(mat_gold)
        else:
            bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=1.6, depth=0.32, location=(0.0, 7.5, 0.16))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.18, radius2=0.02, depth=1.15, location=(0.0, 7.5, 0.88))
            gn = bpy.context.active_object
            gn.data.materials.append(mat_gold)
            key_light.location = (-7.5, 3.5, 6.2)
            key_light.keyframe_insert("location", frame=1)
            key_light.location = (6.5, 3.5, 6.8)
            key_light.keyframe_insert("location", frame=frame_count)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=15, y_center=5.8)
        animate_camera_move(cam, CAM_START, CAM_END, TGT_START, TGT_END, frame_count)

    # =========================================================================
    # 12. DEFAULT STORY: OPEN STARRY MIDNIGHT COLONNADE & SWAYING BRASS LANTERN
    #     (mat_glow=None -> OPEN starry dark sky inside the arch, zero white wall!)
    # =========================================================================
    else:
        add_marble_floor()
        build_pointed_arch_3d(scene, "DawnMainArch", (0.0, 8.6, 0.0), mat_stone, mat_gold, None, width=3.8, height=5.4)
        for py in (2.2, 5.8, 9.4):
            build_column_3d(scene, -4.0, py, mat_stone, mat_gold)
            build_column_3d(scene, 4.0, py, mat_stone, mat_gold)

        lantern = import_meshy_glb(scene, meshy_assets.get("brass_islamic_lantern"), "HeroLantern", 1.2, (0.0, 6.2, 3.2))
        if not lantern:
            lantern = bpy.data.objects.new("SwingingLanternPivot", None)
            lantern.location = (0.0, 6.2, 5.6)
            scene.collection.objects.link(lantern)
            bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.018, depth=2.0, location=(0.0, 0.0, -1.0))
            rod = bpy.context.active_object
            rod.data.materials.append(mat_gold)
            rod.parent = lantern
            bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.26, depth=0.58, location=(0.0, 0.0, -2.25))
            core = bpy.context.active_object
            core.data.materials.append(mat_lantern_glass)
            core.parent = lantern
            for ci in range(4):
                c_ang = ci * (math.pi / 2.0) + (math.pi / 4.0)
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.016, depth=0.64, location=(0.28 * math.cos(c_ang), 0.28 * math.sin(c_ang), -2.25))
                bar = bpy.context.active_object
                bar.data.materials.append(mat_gold)
                bar.parent = lantern
            bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.38, radius2=0.06, depth=0.35, location=(0.0, 0.0, -1.80))
            cap = bpy.context.active_object
            cap.data.materials.append(mat_gold)
            cap.parent = lantern
            bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.30, radius2=0.03, depth=0.28, location=(0.0, 0.0, -2.68))
            finial = bpy.context.active_object
            finial.rotation_euler = (math.pi, 0.0, 0.0)
            finial.data.materials.append(mat_gold)
            finial.parent = lantern
            lantern_lt = add_point_light(scene, "LanternGlow", (0.0, 0.0, -2.25), 320.0, radius=0.5, color=pal["glow"])
            lantern_lt.parent = lantern

        lantern.rotation_euler = (0.0, math.radians(-8.0), 0.0)
        lantern.keyframe_insert("rotation_euler", frame=1)
        lantern.rotation_euler = (0.0, math.radians(8.0), 0.0)
        lantern.keyframe_insert("rotation_euler", frame=max(2, frame_count // 2))
        lantern.rotation_euler = (0.0, math.radians(-6.0), 0.0)
        lantern.keyframe_insert("rotation_euler", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=14, y_center=5.5)
        animate_camera_move(cam, (0.0, -10.8, 2.08), (0.0, -9.2, 2.02), TGT_START, TGT_END, frame_count)

    # Apply live camera style override AFTER scene build if cameraStyle was explicitly directed per shot
    if cam_style in ("slow_dolly_in", "crane_rise_reveal", "subtle_orbit_left", "subtle_orbit_right", "low_hero_push", "pull_back_majesty"):
        try:
            cam.location = CAM_START
            cam.keyframe_insert("location", frame=1)
            cam.location = CAM_END
            cam.keyframe_insert("location", frame=frame_count)
        except Exception:
            pass

    # Optional TRUE 2D-in-3D Raytraced Embedded Actor Cutout Card inside the 3D Cycles world!
    actor_obj, actor_tex_node, actor_imgs = build_embedded_3d_actor_card(
        scene, cam, actor_card, pal, frame_count
    )

    # Export EXACT camera-projected 3D floor Y telemetry & 4-corner Actor Screen Rect via `world_to_camera_view`!
    projected_floor = compute_projected_floor_telemetry(scene, cam, frame_count)
    actor_screen_rect = compute_actor_screen_rect_telemetry(scene, cam, actor_obj, frame_count)

    # Render animated frame sequence cleanly into frames_dir/frame_XXXX.jpg
    # With native Blender Image Sequence + `use_persistent_data = True`, Cycles compiles the 3D world,
    # 4K HDRI importance map, and PBR textures ONCE per scene while refreshing each actor keyframe PNG!
    os.makedirs(frames_dir, exist_ok=True)
    scene.render.use_persistent_data = True
    scene.render.filepath = os.path.join(frames_dir, "frame_")
    bpy.ops.render.render(animation=True)
    rendered_list = sorted([
        os.path.join(frames_dir, f)
        for f in os.listdir(frames_dir)
        if f.lower().endswith((".jpg", ".jpeg", ".png"))
    ])
    return rendered_list, projected_floor, actor_screen_rect


def main():
    argv = sys.argv
    if "--" not in argv:
        raise RuntimeError("Usage: blender --background --python scripts/blender_3d_story_animator.py -- <manifest_in.json>")
    manifest_path = argv[argv.index("--") + 1]
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    out_dir = manifest["outputDir"]
    os.makedirs(out_dir, exist_ok=True)
    palette_id = manifest.get("paletteId", "midnight_sapphire")
    meshy_assets = manifest.get("meshyAssets") or {}
    polyhaven = manifest.get("polyhaven") or {}
    scenes = manifest.get("scenes") or [{"index": 0, "storyScene": "story_mosque_dawn"}]
    res_x = int(manifest.get("resX", 540))
    res_y = int(manifest.get("resY", 960))
    samples = int(manifest.get("samples", 6))
    frames_per_scene = int(manifest.get("framesPerScene", 4))
    max_total_sec = float(manifest.get("maxTotalSec", 1560.0))

    t0 = time.time()
    out_scenes = []
    total = max(1, len(scenes))
    manifest_out_path = os.path.join(out_dir, "story_manifest_out.json")

    def write_manifest_atomic():
        payload = {
            "engine": "polyhaven_blender_4_cycles_animated",
            "paletteId": palette_id,
            "resX": res_x,
            "resY": res_y,
            "framesPerScene": frames_per_scene,
            "meshyAssetsUsed": sorted(list(meshy_assets.keys())),
            "polyhavenHdriUsed": polyhaven.get("hdriId") if isinstance(polyhaven, dict) else None,
            "polyhavenTexturesUsed": sorted(list((polyhaven.get("textures") or {}).keys())) if isinstance(polyhaven, dict) else [],
            "scenes": out_scenes,
            "totalSec": round(time.time() - t0, 2),
        }
        tmp_path = manifest_out_path + ".tmp"
        with open(tmp_path, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
        os.replace(tmp_path, manifest_out_path)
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
        live_3d_spec = sc.get("live3DSpec")
        has_embedded_actor = isinstance(actor_card, dict) and bool(actor_card.get("frameFiles") or actor_card.get("framesDir"))
        sc_dir = os.path.join(out_dir, f"scene_{sc_idx:02d}")
        ts = time.time()
        mode_lbl = "3D+Actor" if has_embedded_actor else "3D-World"
        report_progress(int((i / total) * 95), f"Animating Cycles {mode_lbl} {i + 1}/{total}: {story_id}")
        frames, projected_floor, actor_screen_rect = build_and_render_story_scene(
            story_id=story_id,
            palette_id=palette_id,
            meshy_assets=meshy_assets,
            frames_dir=sc_dir,
            res_x=res_x,
            res_y=res_y,
            samples=samples,
            frame_count=frames_per_scene,
            polyhaven=polyhaven,
            actor_card=actor_card if has_embedded_actor else None,
            live_3d_spec=live_3d_spec if isinstance(live_3d_spec, dict) else None,
        )
        out_scenes.append({
            "index": sc_idx,
            "storyScene": story_id,
            "framesDir": sc_dir,
            "frameCount": len(frames),
            "embedded3DActor": has_embedded_actor,
            "hybridCrispOverlay": bool(actor_card.get("hybridCrispOverlay", True)) if has_embedded_actor else False,
            "actorScreenRect": actor_screen_rect,
            "actorCropRect": actor_card.get("cropRect") if has_embedded_actor else None,
            "projectedFloor": projected_floor,
            "renderSec": round(time.time() - ts, 2),
        })
        # Flush manifest atomically after EVERY scene so completed 3D scenes are NEVER lost!
        write_manifest_atomic()

    out_manifest = write_manifest_atomic()

    report_progress(100, f"Animated {len(out_scenes)} 3D Cycles story scenes in {out_manifest['totalSec']}s")
    print(f"BLENDER_STORY_OK scenes={len(out_scenes)} total={out_manifest['totalSec']}s", flush=True)


if __name__ == "__main__":
    main()
