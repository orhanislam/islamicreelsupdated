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


def report_progress(pct, label=""):
    print(f"BLENDER_STORY_PROGRESS:{int(pct)}:{label}", flush=True)


# ---------------------------------------------------------------------------
# Palette Lighting Presets (Cycles AgX Linear RGB)
# ---------------------------------------------------------------------------
PALETTE_PRESETS = {
    "midnight_sapphire": {
        "sky_low": (0.008, 0.018, 0.052),
        "sky_mid": (0.024, 0.062, 0.155),
        "sky_high": (0.005, 0.012, 0.036),
        "floor": (0.014, 0.028, 0.058),
        "stone": (0.11, 0.14, 0.20),
        "sand": (0.18, 0.14, 0.09),
        "gold": (0.98, 0.74, 0.20),
        "glow": (1.0, 0.78, 0.32),
        "key_color": (0.68, 0.86, 1.0),
        "key_energy": 820.0,
    },
    "emerald_royal": {
        "sky_low": (0.005, 0.028, 0.022),
        "sky_mid": (0.016, 0.088, 0.068),
        "sky_high": (0.004, 0.018, 0.015),
        "floor": (0.010, 0.038, 0.030),
        "stone": (0.08, 0.14, 0.12),
        "sand": (0.20, 0.16, 0.10),
        "gold": (0.98, 0.76, 0.22),
        "glow": (1.0, 0.80, 0.34),
        "key_color": (0.72, 1.0, 0.88),
        "key_energy": 800.0,
    },
    "desert_amber": {
        "sky_low": (0.08, 0.035, 0.012),
        "sky_mid": (0.26, 0.12, 0.038),
        "sky_high": (0.04, 0.02, 0.012),
        "floor": (0.12, 0.065, 0.032),
        "stone": (0.34, 0.22, 0.12),
        "sand": (0.48, 0.28, 0.12),
        "gold": (1.0, 0.75, 0.18),
        "glow": (1.0, 0.74, 0.28),
        "key_color": (1.0, 0.84, 0.56),
        "key_energy": 950.0,
    },
    "parchment_scholar": {
        "sky_low": (0.52, 0.43, 0.30),
        "sky_mid": (0.85, 0.76, 0.60),
        "sky_high": (0.66, 0.58, 0.44),
        "floor": (0.38, 0.31, 0.22),
        "stone": (0.60, 0.50, 0.36),
        "sand": (0.68, 0.55, 0.36),
        "gold": (0.95, 0.70, 0.18),
        "glow": (1.0, 0.84, 0.42),
        "key_color": (1.0, 0.94, 0.82),
        "key_energy": 1050.0,
    },
    "obsidian_glow": {
        "sky_low": (0.008, 0.010, 0.016),
        "sky_mid": (0.032, 0.040, 0.062),
        "sky_high": (0.005, 0.007, 0.012),
        "floor": (0.014, 0.018, 0.026),
        "stone": (0.09, 0.10, 0.13),
        "sand": (0.14, 0.11, 0.08),
        "gold": (1.0, 0.74, 0.18),
        "glow": (1.0, 0.78, 0.30),
        "key_color": (0.88, 0.94, 1.0),
        "key_energy": 840.0,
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
    scene.cycles.adaptive_threshold = 0.10
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    except Exception:
        pass
    scene.cycles.max_bounces = 2
    scene.cycles.diffuse_bounces = 1
    scene.cycles.glossy_bounces = 1
    scene.cycles.transmission_bounces = 1
    scene.cycles.volume_bounces = 0
    scene.cycles.transparent_max_bounces = 2
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.render.use_persistent_data = True
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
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

    # Subtle Fog Glow bloom for cinematic volumetric warmth
    scene.use_nodes = True
    nt = scene.node_tree
    nt.nodes.clear()
    rl = nt.nodes.new("CompositorNodeRLayers")
    glare = nt.nodes.new("CompositorNodeGlare")
    glare.glare_type = "FOG_GLOW"
    glare.quality = "MEDIUM"
    glare.threshold = 1.15
    glare.size = 7
    comp = nt.nodes.new("CompositorNodeComposite")
    nt.links.new(rl.outputs["Image"], glare.inputs["Image"])
    nt.links.new(glare.outputs["Image"], comp.inputs["Image"])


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
    noise.inputs["Detail"].default_value = 7.0
    noise.inputs["Roughness"].default_value = 0.62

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


def make_volumetric_beam_mat(name, glow_rgb=(1.0, 0.82, 0.40), strength=1.45):
    """Feathered transparent volumetric god-ray cone material (clean, fast, zero fireflies)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    trans = nt.nodes.new("ShaderNodeBsdfTransparent")
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.inputs["Color"].default_value = (*glow_rgb, 1.0)
    emit.inputs["Strength"].default_value = strength

    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.42
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = 0.16

    nt.links.new(lw.outputs["Facing"], inv.inputs[1])
    nt.links.new(inv.outputs["Value"], mul.inputs[0])
    nt.links.new(mul.outputs["Value"], mix.inputs["Fac"])
    nt.links.new(trans.outputs["BSDF"], mix.inputs[1])
    nt.links.new(emit.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return m


def setup_world_sky(scene, pal, palette_id="midnight_sapphire", hdri_path=None, frame_end=16, strength=1.0):
    """
    Loads a REAL 360-degree Poly Haven CC0 HDRI environment sky when cached on disk (with subtle
    animated Z-rotation so clouds/stars & reflections breathe!), falling back to gradient sky if offline.
    """
    if hdri_path and os.path.isfile(hdri_path):
        try:
            world = bpy.data.worlds.new("PolyHavenHDRISky")
            world.use_nodes = True
            nt = world.node_tree
            nt.nodes.clear()

            out = nt.nodes.new("ShaderNodeOutputWorld")
            bg = nt.nodes.new("ShaderNodeBackground")
            env = nt.nodes.new("ShaderNodeTexEnvironment")
            mapping = nt.nodes.new("ShaderNodeMapping")
            tc = nt.nodes.new("ShaderNodeTexCoord")

            img = bpy.data.images.load(hdri_path, check_existing=True)
            env.image = img

            # Tune HDRI exposure cleanly so night scenes keep deep dramatic contrast + golden bloom
            if palette_id in ("midnight_sapphire", "obsidian_glow"):
                hdri_strength = 0.85 * strength
            elif palette_id == "emerald_royal":
                hdri_strength = 0.72 * strength
            elif palette_id == "desert_amber":
                hdri_strength = 1.05 * strength
            else:
                hdri_strength = 0.88 * strength
            bg.inputs["Strength"].default_value = hdri_strength

            # Subtle animated sky rotation across keyframes for living light reflections!
            mapping.inputs["Rotation"].default_value = (0.0, 0.0, 0.0)
            mapping.inputs["Rotation"].keyframe_insert("default_value", frame=1)
            mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(12.0))
            mapping.inputs["Rotation"].keyframe_insert("default_value", frame=max(2, int(frame_end)))

            nt.links.new(tc.outputs["Generated"], mapping.inputs["Vector"])
            nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
            nt.links.new(env.outputs["Color"], bg.inputs["Color"])
            nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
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
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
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
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    scene.world = world


def add_area_light(scene, name, loc, rot_deg, energy, sx, sy=None, color=(1, 1, 1)):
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
    cap.data.materials.append(mat_gold)


def animate_camera_move(cam, start_loc, end_loc, target_start, target_end, frame_end, lens=32.0):
    """Smooth Bezier 3D cinema camera trajectory with Track-To target + realistic Depth of Field."""
    cam.data.lens = lens
    cam.data.dof.use_dof = True
    cam.data.dof.aperture_fstop = 4.0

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
):
    pal = PALETTE_PRESETS.get(palette_id, PALETTE_PRESETS["midnight_sapphire"])
    ph = polyhaven if isinstance(polyhaven, dict) else {}
    ph_tex = ph.get("textures") if isinstance(ph.get("textures"), dict) else {}

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    configure_cycles_animation(scene, res_x, res_y, samples, frame_count)
    setup_world_sky(
        scene,
        pal,
        palette_id=palette_id,
        hdri_path=ph.get("hdriPath"),
        frame_end=frame_count,
        strength=1.0,
    )

    # Photoscanned Poly Haven CC0 2K PBR Materials (seamless procedural fallback when offline!)
    mat_floor = make_pbr_polyhaven_or_procedural_mat(
        "PBRFloor",
        ph_tex.get("floor"),
        dict(color_a=pal["floor"], color_b=tuple(c * 1.45 for c in pal["floor"]), metallic=0.14, roughness_low=0.12, roughness_high=0.30, bump_strength=0.10, noise_scale=4.0, coat=0.72),
        box_scale=0.22,
        coat=0.78,
        normal_strength=0.45,
        tint_rgb=pal["floor"],
        tint_fac=0.55 if palette_id in ("midnight_sapphire", "emerald_royal", "obsidian_glow") else 0.18,
    )
    mat_stone = make_pbr_polyhaven_or_procedural_mat(
        "PBRStone",
        ph_tex.get("stone"),
        dict(color_a=pal["stone"], color_b=tuple(c * 1.38 for c in pal["stone"]), metallic=0.08, roughness_low=0.42, roughness_high=0.72, bump_strength=0.34, noise_scale=8.0),
        box_scale=0.38,
        coat=0.0,
        normal_strength=0.95,
        tint_rgb=pal["stone"],
        tint_fac=0.32,
    )
    mat_rock = make_pbr_polyhaven_or_procedural_mat(
        "PBRRock",
        ph_tex.get("rock") or ph_tex.get("stone"),
        dict(color_a=pal["stone"], color_b=tuple(c * 0.72 for c in pal["stone"]), metallic=0.04, roughness_low=0.58, roughness_high=0.88, bump_strength=0.45, noise_scale=6.5),
        box_scale=0.30,
        coat=0.0,
        normal_strength=1.15,
        tint_rgb=pal["stone"],
        tint_fac=0.25,
    )
    mat_sand = make_pbr_polyhaven_or_procedural_mat(
        "PBRSand",
        ph_tex.get("sand"),
        dict(color_a=pal["sand"], color_b=tuple(c * 1.28 for c in pal["sand"]), metallic=0.02, roughness_low=0.58, roughness_high=0.82, bump_strength=0.22, noise_scale=10.0),
        box_scale=0.18,
        coat=0.0,
        normal_strength=0.85,
        tint_rgb=pal["sand"],
        tint_fac=0.22,
    )
    mat_garden = make_pbr_polyhaven_or_procedural_mat(
        "PBRGarden",
        ph_tex.get("garden") or ph_tex.get("sand"),
        dict(color_a=(0.08, 0.14, 0.06), color_b=(0.16, 0.24, 0.10), metallic=0.0, roughness_low=0.65, roughness_high=0.90, bump_strength=0.28, noise_scale=9.0),
        box_scale=0.24,
        coat=0.0,
        normal_strength=0.90,
        tint_rgb=None,
    )
    mat_wood = make_pbr_polyhaven_or_procedural_mat(
        "PBRWood",
        ph_tex.get("wood"),
        dict(color_a=(0.14, 0.075, 0.035), color_b=(0.28, 0.15, 0.07), metallic=0.04, roughness_low=0.38, roughness_high=0.65, bump_strength=0.28, noise_scale=12.0, coat=0.25),
        box_scale=0.55,
        coat=0.28,
        normal_strength=0.90,
        tint_rgb=(0.24, 0.13, 0.06),
        tint_fac=0.20,
    )
    mat_gold = make_pbr_procedural_mat("PBRGold", pal["gold"], (1.0, 0.86, 0.42), 0.94, 0.12, 0.26, 0.08, 14.0, coat=0.55)
    mat_iron = make_pbr_procedural_mat("PBRIron", (0.04, 0.045, 0.055), (0.12, 0.13, 0.15), 0.88, 0.36, 0.62, 0.30, 14.0)
    mat_foliage = make_pbr_procedural_mat("PBRFoliage", (0.05, 0.16, 0.08), (0.14, 0.34, 0.15), 0.02, 0.45, 0.72, 0.24, 9.0)
    mat_page = make_pbr_procedural_mat("PBRPage", (0.86, 0.79, 0.64), (0.98, 0.94, 0.84), 0.0, 0.52, 0.72, 0.08, 18.0)
    mat_glow = make_pbr_procedural_mat("PBRGlow", pal["glow"], (1.0, 0.92, 0.65), 0.0, 0.1, 0.2, 0.0, 4.0, emit_rgb=pal["glow"], emit_strength=6.5)
    mat_water = make_water_mat("PBRWater")
    mat_beam = make_volumetric_beam_mat("GodRayBeam", pal["glow"], strength=1.55)

    # Camera
    cam_data = bpy.data.cameras.new("StoryCam")
    cam = bpy.data.objects.new("StoryCam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam

    # Default cinematic 3-point lighting
    key_light = add_area_light(scene, "KeyLight", (-5.5, -5.0, 9.5), (48, 0, -34), pal["key_energy"], 7.5, 7.5, pal["key_color"])
    hero_bounce = add_point_light(scene, "HeroGlow", (0.0, 3.0, 2.2), 680.0, radius=1.4, color=pal["glow"])

    # Helper: reflective marble floor
    def add_marble_floor():
        bpy.ops.mesh.primitive_plane_add(size=60.0, location=(0.0, 10.0, 0.0))
        bpy.context.active_object.data.materials.append(mat_floor)

    # =========================================================================
    # 1. STORY: SANCTUARY GATE SWINGING OPEN IN 3D (Dua / Jannah / Relief)
    # =========================================================================
    if story_id == "story_sanctuary_gate_opening":
        add_marble_floor()
        build_column_3d(scene, -3.4, 1.4, mat_stone, mat_gold)
        build_column_3d(scene, 3.4, 1.4, mat_stone, mat_gold)
        build_pointed_arch_3d(scene, "SanctuaryFrame", (0.0, 4.6, 0.0), mat_stone, mat_gold, mat_glow, width=3.2, height=4.8)

        imported = import_meshy_glb(scene, meshy_assets.get("carved_mosque_gate"), "Gate", 4.5, (0.0, 4.3, 0.0))
        if not imported:
            # Real 3D hinged double cedar doors physically swinging open on Z hinges!
            for side in (-1, 1):
                pivot = bpy.data.objects.new(f"DoorPivot_{side}", None)
                pivot.location = (side * 1.52, 4.45, 0.0)
                scene.collection.objects.link(pivot)
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(-side * 0.75, 0.0, 1.78))
                leaf = bpy.context.active_object
                leaf.scale = (1.46, 0.16, 3.55)
                leaf.data.materials.append(mat_wood)
                leaf.parent = pivot
                bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.035, location=(-side * 1.25, -0.10, 1.65), rotation=(math.radians(90), 0, 0))
                ring = bpy.context.active_object
                ring.data.materials.append(mat_gold)
                ring.parent = pivot

                pivot.rotation_euler = (0.0, 0.0, 0.0)
                pivot.keyframe_insert("rotation_euler", frame=1)
                pivot.rotation_euler = (0.0, 0.0, side * math.radians(78.0))
                pivot.keyframe_insert("rotation_euler", frame=frame_count)

        # Sanctuary light intensifies dynamically as the double doors swing open!
        hero_bounce.location = (0.0, 5.2, 2.3)
        hero_bounce.data.energy = 160.0
        hero_bounce.data.keyframe_insert("energy", frame=1)
        hero_bounce.data.energy = 1850.0
        hero_bounce.data.keyframe_insert("energy", frame=frame_count)

        add_god_ray_cone(scene, "GateBeam", (0.0, 2.2, 2.2), (-72, 0, 0), 0.7, 2.8, 7.5, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=22)
        animate_camera_move(cam, (0.0, -7.8, 2.1), (0.0, -3.2, 2.0), (0.0, 4.5, 2.2), (0.0, 5.0, 2.3), frame_count)

    # =========================================================================
    # 2. STORY: CAVE BOULDER ROLLING OPEN (Three Men in the Cave / Surah Al-Kahf)
    # =========================================================================
    elif story_id == "story_cave_boulder_opening":
        add_marble_floor()
        # Sculpted jagged cave tunnel arch framing camera view
        bpy.ops.mesh.primitive_torus_add(major_radius=3.2, minor_radius=1.45, location=(0.0, 4.4, 2.1), rotation=(math.radians(90), 0, 0))
        cave_ring = bpy.context.active_object
        disp = cave_ring.modifiers.new("CaveRock", "DISPLACE")
        tex = bpy.data.textures.new("CaveTex", type="CLOUDS")
        tex.noise_scale = 0.85
        disp.texture = tex
        disp.strength = 0.72
        cave_ring.data.materials.append(mat_rock)

        # Sunlit glowing exterior portal behind boulder
        bpy.ops.mesh.primitive_circle_add(vertices=32, radius=3.6, fill_type="NGON", location=(0.0, 6.2, 2.2), rotation=(math.radians(90), 0, 0))
        bpy.context.active_object.data.materials.append(mat_glow)

        boulder = import_meshy_glb(scene, meshy_assets.get("cave_boulder_arch"), "CaveBoulder", 3.6, (0.0, 3.6, 0.0))
        if not boulder:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.95, location=(0.0, 3.7, 1.85))
            boulder = bpy.context.active_object
            bd = boulder.modifiers.new("BoulderDisp", "DISPLACE")
            bd.texture = tex
            bd.strength = 0.55
            boulder.data.materials.append(mat_rock)

        # Physically roll the massive 3D boulder aside frame-by-frame!
        boulder.keyframe_insert("location", frame=1)
        boulder.keyframe_insert("rotation_euler", frame=1)
        boulder.location.x += 2.65
        boulder.rotation_euler.y += math.radians(62.0)
        boulder.keyframe_insert("location", frame=frame_count)
        boulder.keyframe_insert("rotation_euler", frame=frame_count)

        hero_bounce.location = (0.0, 5.4, 2.4)
        hero_bounce.data.energy = 120.0
        hero_bounce.data.keyframe_insert("energy", frame=1)
        hero_bounce.data.energy = 2100.0
        hero_bounce.data.keyframe_insert("energy", frame=frame_count)

        add_god_ray_cone(scene, "CaveRay", (-0.5, 1.8, 2.1), (-76, 0, -14), 0.5, 2.9, 8.2, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=24)
        animate_camera_move(cam, (-0.8, -7.2, 1.9), (0.3, -4.4, 2.1), (0.0, 4.0, 2.0), (-0.4, 5.2, 2.2), frame_count)

    # =========================================================================
    # 3. STORY: PARTING 3D OCEAN WAVES & STORM TO SUNLIGHT (Prophet Musa / Hardship->Relief)
    # =========================================================================
    elif story_id == "story_parting_sea_storm":
        # Glowing dry seabed pathway down center
        bpy.ops.mesh.primitive_plane_add(size=40.0, location=(0.0, 8.0, 0.0))
        bpy.context.active_object.data.materials.append(mat_sand)
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, 6.0, 0.02))
        strip = bpy.context.active_object
        strip.scale = (2.4, 22.0, 1.0)
        strip.data.materials.append(mat_gold)

        wave_tex = bpy.data.textures.new("SeaWaveTex", type="MARBLE")
        wave_tex.noise_scale = 0.75
        # Twin monumental 3D water walls parting outward left & right!
        for side in (-1, 1):
            bpy.ops.mesh.primitive_grid_add(x_subdivisions=28, y_subdivisions=28, size=14.0, location=(side * 3.1, 6.5, 2.4))
            wall = bpy.context.active_object
            wall.rotation_euler = (0.0, side * math.radians(68.0), 0.0)
            wd = wall.modifiers.new("WaveDisp", "DISPLACE")
            wd.texture = wave_tex
            wd.strength = 0.72
            bpy.ops.object.shade_smooth()
            wall.data.materials.append(mat_water)

            wall.location.x = side * 1.45
            wall.keyframe_insert("location", frame=1)
            wall.location.x = side * 3.65
            wall.keyframe_insert("location", frame=frame_count)

        add_god_ray_cone(scene, "SeaBeam", (0.0, 6.5, 5.5), (-18, 0, 0), 0.9, 3.8, 10.5, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=26)
        animate_camera_move(cam, (0.0, -7.8, 1.8), (0.0, -1.8, 2.3), (0.0, 8.0, 2.2), (0.0, 10.0, 2.6), frame_count, lens=28.0)

    # =========================================================================
    # 4. STORY: ANCIENT TIMBER ARK ON ROLLING WAVES (Surah Nuh / Tawakkul)
    # =========================================================================
    elif story_id == "story_ark_waves_tawakkul":
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=36, y_subdivisions=36, size=34.0, location=(0.0, 7.0, 0.0))
        sea = bpy.context.active_object
        w_tex = bpy.data.textures.new("ArkSeaTex", type="CLOUDS")
        w_tex.noise_scale = 1.4
        wd = sea.modifiers.new("Waves", "DISPLACE")
        wd.texture = w_tex
        wd.strength = 0.65
        bpy.ops.object.shade_smooth()
        sea.data.materials.append(mat_water)

        ark = import_meshy_glb(scene, meshy_assets.get("wooden_ark_ship"), "ArkShip", 3.4, (0.0, 4.5, 0.25), rot_z_deg=24.0)
        if not ark:
            ark = bpy.data.objects.new("ProceduralArk", None)
            ark.location = (0.0, 4.5, 0.45)
            scene.collection.objects.link(ark)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.55))
            hull = bpy.context.active_object
            hull.scale = (3.8, 1.55, 1.15)
            hull.data.materials.append(mat_wood)
            hull.parent = ark
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 1.55))
            cabin = bpy.context.active_object
            cabin.scale = (2.1, 1.1, 0.95)
            cabin.data.materials.append(mat_wood)
            cabin.parent = ark
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 2.08))
            roof = bpy.context.active_object
            roof.scale = (2.3, 1.25, 0.14)
            roof.data.materials.append(mat_gold)
            roof.parent = ark

        # Gentle realistic sea pitching & forward sailing motion!
        ark.rotation_euler = (math.radians(-4), math.radians(5), math.radians(20))
        ark.keyframe_insert("rotation_euler", frame=1)
        ark.keyframe_insert("location", frame=1)
        mid_f = max(2, frame_count // 2)
        ark.rotation_euler = (math.radians(5), math.radians(-6), math.radians(22))
        ark.location.z += 0.28
        ark.keyframe_insert("rotation_euler", frame=mid_f)
        ark.keyframe_insert("location", frame=mid_f)
        ark.rotation_euler = (math.radians(-3), math.radians(4), math.radians(18))
        ark.location.y -= 0.75
        ark.keyframe_insert("rotation_euler", frame=frame_count)
        ark.keyframe_insert("location", frame=frame_count)

        add_god_ray_cone(scene, "DawnBeam", (1.2, 6.0, 5.4), (-22, 12, 0), 0.8, 3.6, 10.0, mat_beam)
        animate_camera_move(cam, (-3.2, -6.4, 2.6), (2.4, -5.2, 2.2), (0.0, 4.5, 1.5), (0.0, 4.0, 1.6), frame_count)

    # =========================================================================
    # 5. STORY: DESERT STONE WELL & OASIS DUNES (Prophet Yusuf / Tawbah / Rizq)
    # =========================================================================
    elif story_id == "story_desert_well_oasis":
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=36, y_subdivisions=36, size=36.0, location=(0.0, 6.0, 0.0))
        dunes = bpy.context.active_object
        for v in dunes.data.vertices:
            d_center = math.hypot(v.co.x, v.co.y - 3.2)
            flat = min(1.0, max(0.0, (d_center - 1.8) / 3.0))
            v.co.z = max(0.0, (math.sin(v.co.x * 0.35 + v.co.y * 0.18) * 0.9 + math.cos(v.co.y * 0.26) * 0.7) * flat)
        bpy.ops.object.shade_smooth()
        dunes.data.materials.append(mat_sand)

        well = import_meshy_glb(scene, meshy_assets.get("desert_stone_well"), "DesertWell", 2.2, (0.0, 3.4, 0.0))
        if not well:
            # Sculpted circular stone well with water surface & timber canopy
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1.18, depth=1.15, location=(0.0, 3.4, 0.57))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_torus_add(major_radius=1.14, minor_radius=0.14, location=(0.0, 3.4, 1.15))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.92, depth=0.12, location=(0.0, 3.4, 0.95))
            bpy.context.active_object.data.materials.append(mat_water)
            for sx in (-1.05, 1.05):
                bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.08, depth=2.1, location=(sx, 3.4, 1.85))
                bpy.context.active_object.data.materials.append(mat_wood)
            bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.07, depth=2.3, location=(0.0, 3.4, 2.72), rotation=(0, math.radians(90), 0))
            bpy.context.active_object.data.materials.append(mat_wood)

        import_meshy_glb(scene, meshy_assets.get("oasis_palm_cluster"), "OasisPalm", 5.2, (-3.0, 5.2, 0.0))

        # Rising sun / shifting golden desert shadow sweep
        key_light.location = (-8.0, 4.0, 4.5)
        key_light.keyframe_insert("location", frame=1)
        key_light.location = (-3.5, -2.0, 9.5)
        key_light.keyframe_insert("location", frame=frame_count)
        add_god_ray_cone(scene, "SunShaft", (2.4, 6.2, 5.2), (-24, -18, 0), 0.7, 3.4, 10.0, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=20)
        animate_camera_move(cam, (-3.6, -5.8, 2.5), (2.2, -4.2, 2.1), (0.0, 3.4, 1.3), (0.0, 3.4, 1.5), frame_count)

    # =========================================================================
    # 6. STORY: GOLDEN MIZAN BALANCE SCALE TIPPING IN 3D (Day of Judgment / Deeds)
    # =========================================================================
    elif story_id == "story_mizan_scales_judgment":
        add_marble_floor()
        build_pointed_arch_3d(scene, "MizanArch", (0.0, 6.8, 0.0), mat_stone, mat_gold, mat_glow, width=3.8, height=5.4)

        imported = import_meshy_glb(scene, meshy_assets.get("mizan_balance_scale"), "MizanScale", 2.8, (0.0, 3.0, 0.0))
        if imported:
            imported.rotation_euler.z = math.radians(-18.0)
            imported.keyframe_insert("rotation_euler", frame=1)
            imported.rotation_euler.z = math.radians(18.0)
            imported.keyframe_insert("rotation_euler", frame=frame_count)
        else:
            # Real articulated 3D Mizan balance scale with pivoting beam & suspended golden pans!
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.68, depth=0.22, location=(0.0, 3.0, 0.11))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.09, depth=2.8, location=(0.0, 3.0, 1.5))
            bpy.context.active_object.data.materials.append(mat_gold)

            beam_pivot = bpy.data.objects.new("BeamPivot", None)
            beam_pivot.location = (0.0, 3.0, 2.85)
            scene.collection.objects.link(beam_pivot)
            bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.055, depth=3.1, location=(0.0, 0.0, 0.0), rotation=(0, math.radians(90), 0))
            beam = bpy.context.active_object
            beam.data.materials.append(mat_gold)
            beam.parent = beam_pivot

            for side in (-1, 1):
                bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.015, depth=1.2, location=(side * 1.45, 0.0, -0.62))
                ch = bpy.context.active_object
                ch.data.materials.append(mat_gold)
                ch.parent = beam_pivot
                bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.52, depth=0.10, location=(side * 1.45, 0.0, -1.25))
                pan = bpy.context.active_object
                pan.data.materials.append(mat_gold if side == 1 else mat_stone)
                pan.parent = beam_pivot
                if side == 1:
                    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.26, location=(side * 1.45, 0.0, -1.0))
                    orb = bpy.context.active_object
                    orb.data.materials.append(mat_glow)
                    orb.parent = beam_pivot

            # Damped harmonic beam tipping keyframes!
            beam_pivot.rotation_euler = (0.0, 0.0, 0.0)
            beam_pivot.keyframe_insert("rotation_euler", frame=1)
            beam_pivot.rotation_euler = (0.0, math.radians(22.0), 0.0)
            beam_pivot.keyframe_insert("rotation_euler", frame=max(2, int(frame_count * 0.55)))
            beam_pivot.rotation_euler = (0.0, math.radians(15.0), 0.0)
            beam_pivot.keyframe_insert("rotation_euler", frame=max(3, int(frame_count * 0.78)))
            beam_pivot.rotation_euler = (0.0, math.radians(18.0), 0.0)
            beam_pivot.keyframe_insert("rotation_euler", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=24)
        animate_camera_move(cam, (-2.6, -5.4, 2.3), (2.0, -4.4, 2.5), (0.0, 3.0, 1.9), (0.0, 3.0, 2.0), frame_count)

    # =========================================================================
    # 7. STORY: OPEN QURAN ON CARVED REHAL WITH GOLDEN RAYS (Ayahs & Revelation)
    # =========================================================================
    elif story_id == "story_quran_revelation_light":
        add_marble_floor()
        build_pointed_arch_3d(scene, "QuranArch", (0.0, 6.2, 0.0), mat_stone, mat_gold, mat_glow, width=3.6, height=5.0)
        build_column_3d(scene, -3.2, 2.2, mat_stone, mat_gold)
        build_column_3d(scene, 3.2, 2.2, mat_stone, mat_gold)

        rehal = import_meshy_glb(scene, meshy_assets.get("ornate_quran_rehal"), "QuranRehal", 1.7, (0.0, 2.6, 0.0))
        if not rehal:
            # Sculpted X-rehal + open curved gilded book with glowing animated flipping page!
            for ang in (-38.0, 38.0):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 2.6, 0.58), rotation=(0.0, math.radians(ang), 0.0))
                leg = bpy.context.active_object
                leg.scale = (1.35, 0.85, 0.09)
                leg.data.materials.append(mat_wood)
            for side in (-1, 1):
                bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * 0.46, 2.6, 1.05), rotation=(0.0, side * math.radians(-22.0), 0.0))
                pg = bpy.context.active_object
                pg.scale = (0.92, 0.88, 0.09)
                pg.data.materials.append(mat_page)
            # Turning single golden parchment leaf!
            leaf_pivot = bpy.data.objects.new("PagePivot", None)
            leaf_pivot.location = (0.0, 2.6, 1.02)
            scene.collection.objects.link(leaf_pivot)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.44, 0.0, 0.04))
            leaf = bpy.context.active_object
            leaf.scale = (0.88, 0.84, 0.025)
            leaf.data.materials.append(mat_page)
            leaf.parent = leaf_pivot
            leaf_pivot.rotation_euler = (0.0, math.radians(-20), 0.0)
            leaf_pivot.keyframe_insert("rotation_euler", frame=1)
            leaf_pivot.rotation_euler = (0.0, math.radians(-160), 0.0)
            leaf_pivot.keyframe_insert("rotation_euler", frame=frame_count)

        add_god_ray_cone(scene, "QuranRays", (0.0, 2.6, 3.4), (0, 0, 0), 0.5, 2.6, 5.2, mat_beam)
        import_meshy_glb(scene, meshy_assets.get("scholar_books"), "ScholarBooks", 0.55, (-1.85, 3.0, 0.0), rot_z_deg=22.0)
        import_meshy_glb(scene, meshy_assets.get("sanctuary_brass"), "SanctuaryBrass", 0.80, (1.85, 3.1, 0.0), rot_z_deg=-15.0)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=28, y_center=2.6)
        animate_camera_move(cam, (-2.2, -3.6, 2.4), (1.8, -2.6, 2.1), (0.0, 2.6, 1.15), (0.0, 2.6, 1.25), frame_count)

    # =========================================================================
    # 8. STORY: GROWING ANCIENT OLIVE TREE (Sadaqah Jariyah / Barakah)
    # =========================================================================
    elif story_id == "story_growing_olive_barakah":
        bpy.ops.mesh.primitive_plane_add(size=45.0, location=(0.0, 8.0, 0.0))
        bpy.context.active_object.data.materials.append(mat_garden)
        import_meshy_glb(scene, meshy_assets.get("sadaqah_chest"), "SadaqahChest", 0.90, (2.3, 3.4, 0.0), rot_z_deg=-28.0)
        build_pointed_arch_3d(scene, "GardenArch", (0.0, 7.6, 0.0), mat_stone, mat_gold, mat_glow, width=3.5, height=4.8)

        tree = import_meshy_glb(scene, meshy_assets.get("ancient_olive_tree"), "OliveTree", 4.2, (0.0, 3.8, 0.0))
        if not tree:
            tree = bpy.data.objects.new("ProceduralOliveTree", None)
            tree.location = (0.0, 3.8, 0.0)
            scene.collection.objects.link(tree)
            bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.28, depth=2.6, location=(0.0, 0.0, 1.3))
            tr = bpy.context.active_object
            tr.data.materials.append(mat_wood)
            tr.parent = tree
            for (cx, cy, cz, rad) in [(0, 0, 3.1, 1.35), (-1.0, 0.2, 2.6, 0.95), (1.0, -0.2, 2.7, 0.98), (0, -0.5, 3.5, 0.92)]:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rad, location=(cx, cy, cz))
                lf = bpy.context.active_object
                lf.data.materials.append(mat_foliage)
                lf.parent = tree

        # Organic growth & gentle breeze sway!
        base_s = tuple(tree.scale)
        tree.scale = tuple(v * 0.48 for v in base_s)
        tree.keyframe_insert("scale", frame=1)
        tree.scale = base_s
        tree.keyframe_insert("scale", frame=frame_count)
        tree.rotation_euler.z = math.radians(-5.0)
        tree.keyframe_insert("rotation_euler", frame=1)
        tree.rotation_euler.z = math.radians(6.0)
        tree.keyframe_insert("rotation_euler", frame=frame_count)

        add_god_ray_cone(scene, "BarakahRays", (0.0, 3.8, 5.2), (10, -14, 0), 0.7, 3.4, 8.8, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=26, y_center=3.8)
        animate_camera_move(cam, (-2.8, -5.2, 1.6), (2.2, -4.6, 3.1), (0.0, 3.8, 1.9), (0.0, 3.8, 2.4), frame_count)

    # =========================================================================
    # 9. STORY: BREAKING HEAVY IRON CHAINS / GOLDEN SHIELD (Tawbah & Freedom)
    # =========================================================================
    elif story_id == "story_breaking_chains_freedom":
        add_marble_floor()
        build_column_3d(scene, -3.4, 2.0, mat_stone, mat_gold)
        build_column_3d(scene, 3.4, 2.0, mat_stone, mat_gold)

        import_meshy_glb(scene, meshy_assets.get("islamic_fortress_shield"), "Shield", 1.8, (0.0, 5.2, 1.2))
        # Animated 3D forged chain links pulling taut then snapping violently outward!
        for side in (-1, 1):
            chain_grp = bpy.data.objects.new(f"ChainHalf_{side}", None)
            chain_grp.location = (side * 0.35, 2.6, 2.0)
            scene.collection.objects.link(chain_grp)
            for idx in range(3):
                bpy.ops.mesh.primitive_torus_add(
                    major_radius=0.38,
                    minor_radius=0.095,
                    location=(side * idx * 0.56, 0.0, 0.0),
                    rotation=(math.radians(90 if idx % 2 == 0 else 0), 0, 0),
                )
                lk = bpy.context.active_object
                lk.data.materials.append(mat_iron)
                lk.parent = chain_grp

            chain_grp.keyframe_insert("location", frame=1)
            chain_grp.keyframe_insert("rotation_euler", frame=1)
            snap_f = max(2, int(frame_count * 0.38))
            chain_grp.keyframe_insert("location", frame=snap_f)
            chain_grp.location = (side * 2.45, 2.9, 1.65)
            chain_grp.rotation_euler = (0.0, side * math.radians(38.0), side * math.radians(24.0))
            chain_grp.keyframe_insert("location", frame=frame_count)
            chain_grp.keyframe_insert("rotation_euler", frame=frame_count)

        # Explosive golden flash at break center
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.35, location=(0.0, 2.6, 2.0))
        burst = bpy.context.active_object
        burst.data.materials.append(mat_glow)
        burst.scale = (0.05, 0.05, 0.05)
        burst.keyframe_insert("scale", frame=1)
        burst.scale = (1.6, 1.6, 1.6)
        burst.keyframe_insert("scale", frame=max(3, int(frame_count * 0.65)))
        burst.scale = (0.85, 0.85, 0.85)
        burst.keyframe_insert("scale", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=28, y_center=2.6)
        animate_camera_move(cam, (0.0, -5.8, 2.0), (0.0, -4.0, 2.1), (0.0, 2.6, 2.0), (0.0, 2.6, 2.0), frame_count)

    # =========================================================================
    # 10. STORY: ANTIQUE BRASS HOURGLASS (Surah Al-Asr / Short Life)
    # =========================================================================
    elif story_id == "story_hourglass_asr_time":
        add_marble_floor()
        build_pointed_arch_3d(scene, "TimeArch", (0.0, 6.4, 0.0), mat_stone, mat_gold, mat_glow, width=3.5, height=4.8)

        hg = import_meshy_glb(scene, meshy_assets.get("antique_hourglass"), "Hourglass", 2.4, (0.0, 2.8, 0.0))
        if not hg:
            hg = bpy.data.objects.new("ProceduralHourglass", None)
            hg.location = (0.0, 2.8, 0.0)
            scene.collection.objects.link(hg)
            for zc in (0.10, 2.35):
                bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.82, depth=0.18, location=(0.0, 0.0, zc))
                cap = bpy.context.active_object
                cap.data.materials.append(mat_gold)
                cap.parent = hg
            for a_i in range(4):
                ang = a_i * math.pi * 0.5 + math.pi * 0.25
                bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.05, depth=2.15, location=(math.cos(ang) * 0.68, math.sin(ang) * 0.68, 1.22))
                rod = bpy.context.active_object
                rod.data.materials.append(mat_gold)
                rod.parent = hg
            # Top draining sand cone & bottom growing sand mound!
            bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=0.56, radius2=0.04, depth=0.82, location=(0.0, 0.0, 1.65), rotation=(math.radians(180), 0, 0))
            top_sand = bpy.context.active_object
            top_sand.data.materials.append(mat_glow)
            top_sand.parent = hg
            top_sand.scale = (1.0, 1.0, 1.0)
            top_sand.keyframe_insert("scale", frame=1)
            top_sand.scale = (0.28, 0.28, 0.28)
            top_sand.keyframe_insert("scale", frame=frame_count)

            bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=0.58, radius2=0.04, depth=0.82, location=(0.0, 0.0, 0.52))
            bot_sand = bpy.context.active_object
            bot_sand.data.materials.append(mat_glow)
            bot_sand.parent = hg
            bot_sand.scale = (0.35, 0.35, 0.35)
            bot_sand.keyframe_insert("scale", frame=1)
            bot_sand.scale = (1.05, 1.05, 1.05)
            bot_sand.keyframe_insert("scale", frame=frame_count)

        hg.rotation_euler.z = math.radians(-18.0)
        hg.keyframe_insert("rotation_euler", frame=1)
        hg.rotation_euler.z = math.radians(24.0)
        hg.keyframe_insert("rotation_euler", frame=frame_count)

        add_floating_gold_motes(scene, mat_gold, frame_count, count=22, y_center=2.8)
        animate_camera_move(cam, (-2.6, -4.4, 2.0), (2.4, -3.8, 1.8), (0.0, 2.8, 1.3), (0.0, 2.8, 1.3), frame_count)

    # =========================================================================
    # 11. STORY: ANDALUSIAN MARBLE COURTYARD FOUNTAIN (Wudu / Sakina / Jannah Rivers)
    # =========================================================================
    elif story_id == "story_wudu_courtyard_water":
        add_marble_floor()
        build_pointed_arch_3d(scene, "FountainArch", (0.0, 6.4, 0.0), mat_stone, mat_gold, mat_glow, width=3.4, height=4.8)
        build_column_3d(scene, -3.2, 2.4, mat_stone, mat_gold)
        build_column_3d(scene, 3.2, 2.4, mat_stone, mat_gold)

        fountain = import_meshy_glb(scene, meshy_assets.get("carved_marble_fountain"), "MarbleFountain", 1.9, (0.0, 3.0, 0.0))
        if not fountain:
            bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=1.55, depth=0.65, location=(0.0, 3.0, 0.33))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1.32, depth=0.10, location=(0.0, 3.0, 0.62))
            bpy.context.active_object.data.materials.append(mat_water)
            bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.22, depth=1.25, location=(0.0, 3.0, 1.15))
            bpy.context.active_object.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_torus_add(major_radius=0.62, minor_radius=0.09, location=(0.0, 3.0, 1.65))
            bpy.context.active_object.data.materials.append(mat_gold)

        # Animated concentric water ripples expanding on fountain basin!
        for r_i in range(3):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.28, minor_radius=0.018, location=(0.0, 3.0, 0.70))
            rip = bpy.context.active_object
            rip.data.materials.append(mat_glow)
            rip.scale = (0.35 + r_i * 0.25, 0.35 + r_i * 0.25, 1.0)
            rip.keyframe_insert("scale", frame=1)
            rip.scale = (2.8 + r_i * 0.4, 2.8 + r_i * 0.4, 1.0)
            rip.keyframe_insert("scale", frame=frame_count)

        add_god_ray_cone(scene, "FountainBeam", (0.0, 3.0, 4.4), (0, 0, 0), 0.6, 2.8, 7.2, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=24, y_center=3.0)
        animate_camera_move(cam, (-2.6, -4.8, 2.4), (2.2, -3.8, 2.0), (0.0, 3.0, 1.2), (0.0, 3.0, 1.3), frame_count)

    # =========================================================================
    # 12. DEFAULT STORY: MOSQUE COLONNADE DAWN WITH SWAYING 3D LANTERNS
    # =========================================================================
    else:
        add_marble_floor()
        build_pointed_arch_3d(scene, "DawnMainArch", (0.0, 5.2, 0.0), mat_stone, mat_gold, mat_glow, width=3.4, height=4.9)
        for py in (1.2, 4.4, 7.6):
            build_column_3d(scene, -3.3, py, mat_stone, mat_gold)
            build_column_3d(scene, 3.3, py, mat_stone, mat_gold)

        lantern = import_meshy_glb(scene, meshy_assets.get("brass_islamic_lantern"), "HeroLantern", 1.2, (0.0, 2.4, 2.1))
        if not lantern:
            lantern = bpy.data.objects.new("SwingingLanternPivot", None)
            lantern.location = (0.0, 2.4, 4.6)
            scene.collection.objects.link(lantern)
            bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.018, depth=2.0, location=(0.0, 0.0, -1.0))
            rod = bpy.context.active_object
            rod.data.materials.append(mat_gold)
            rod.parent = lantern
            bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.28, depth=0.62, location=(0.0, 0.0, -2.25))
            core = bpy.context.active_object
            core.data.materials.append(mat_glow)
            core.parent = lantern
            bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.40, radius2=0.06, depth=0.35, location=(0.0, 0.0, -1.80))
            cap = bpy.context.active_object
            cap.data.materials.append(mat_gold)
            cap.parent = lantern

        # Real pendulum 3D lantern sway!
        lantern.rotation_euler = (0.0, math.radians(-9.0), 0.0)
        lantern.keyframe_insert("rotation_euler", frame=1)
        lantern.rotation_euler = (0.0, math.radians(9.0), 0.0)
        lantern.keyframe_insert("rotation_euler", frame=max(2, frame_count // 2))
        lantern.rotation_euler = (0.0, math.radians(-7.0), 0.0)
        lantern.keyframe_insert("rotation_euler", frame=frame_count)

        add_god_ray_cone(scene, "DawnArchRay", (0.0, 2.4, 3.0), (-64, 0, 0), 0.8, 3.2, 8.2, mat_beam)
        add_floating_gold_motes(scene, mat_gold, frame_count, count=26, y_center=3.0)
        animate_camera_move(cam, (0.0, -8.2, 2.2), (0.0, -3.6, 2.3), (0.0, 4.8, 2.2), (0.0, 5.2, 2.4), frame_count)

    # Render animated frame sequence cleanly into frames_dir/frame_XXXX.png
    os.makedirs(frames_dir, exist_ok=True)
    scene.render.filepath = os.path.join(frames_dir, "frame_")
    bpy.ops.render.render(animation=True)
    return sorted([os.path.join(frames_dir, f) for f in os.listdir(frames_dir) if f.endswith(".png")])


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
    frames_per_scene = int(manifest.get("framesPerScene", 14))

    t0 = time.time()
    out_scenes = []
    total = max(1, len(scenes))

    for i, sc in enumerate(scenes):
        sc_idx = int(sc.get("index", i))
        story_id = str(sc.get("storyScene") or "story_mosque_dawn")
        sc_dir = os.path.join(out_dir, f"scene_{sc_idx:02d}")
        ts = time.time()
        report_progress(int((i / total) * 95), f"Animating 3D Cycles scene {i + 1}/{total}: {story_id}")
        frames = build_and_render_story_scene(
            story_id=story_id,
            palette_id=palette_id,
            meshy_assets=meshy_assets,
            frames_dir=sc_dir,
            res_x=res_x,
            res_y=res_y,
            samples=samples,
            frame_count=frames_per_scene,
            polyhaven=polyhaven,
        )
        out_scenes.append({
            "index": sc_idx,
            "storyScene": story_id,
            "framesDir": sc_dir,
            "frameCount": len(frames),
            "renderSec": round(time.time() - ts, 2),
        })

    out_manifest = {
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
    with open(os.path.join(out_dir, "story_manifest_out.json"), "w", encoding="utf-8") as f:
        json.dump(out_manifest, f, ensure_ascii=False, indent=2)

    report_progress(100, f"Animated {len(out_scenes)} 3D Cycles story scenes in {out_manifest['totalSec']}s")
    print(f"BLENDER_STORY_OK scenes={len(out_scenes)} total={out_manifest['totalSec']}s", flush=True)


if __name__ == "__main__":
    main()
