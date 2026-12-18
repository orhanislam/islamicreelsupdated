#!/usr/bin/env python3
"""
Islamic Reels Studio — Production Real 3D Blender 4.2 LTS Cycles Engine
Renders 100% genuine Blender 4.2 Cycles 3D assets in ONE persistent headless process:
  1. High-End 3D Islamic Architectural Worlds (5 worlds x 5 luxury palettes, PBR + OIDN + Fog Glow)
  2. Real 3D Extruded & Beveled Cyrillic Top Title (clean subtle shadow, zero top pill clutter)
  3. Real 3D Extruded & Beveled Scene Headlines Atlas (Pearl/Ink + 24K Metallic Gold + 3D divider)
  4. Real 3D Extruded & Beveled Word-Synced Subtitle Atlases (Pearl White + 24K Gold + Sacred Pearl-Gold)
  5. Optional Real 3D Quran Arabic Intro (if Arabic recitation intro is present)

100% Salafi Halal: zero humans/faces/animals/musical instruments/occult symbols in 3D scenes.

Usage:
  blender --background --python scripts/blender_3d_studio.py -- <manifest_in.json>
"""

import bpy
import bmesh
import json
import math
import os
import shutil
import sys
import time
import numpy as np


# ---------------------------------------------------------------------------
# Color & Palette Helpers (sRGB hex -> linear RGB for Blender Cycles)
# ---------------------------------------------------------------------------
def hex_to_linear(hex_str, fallback=(0.05, 0.08, 0.14)):
    if not isinstance(hex_str, str):
        return fallback
    s = hex_str.strip().lstrip("#")
    if len(s) != 6:
        return fallback
    try:
        r = int(s[0:2], 16) / 255.0
        g = int(s[2:4], 16) / 255.0
        b = int(s[4:6], 16) / 255.0
    except Exception:
        return fallback

    def s2l(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (s2l(r), s2l(g), s2l(b))


PALETTE_3D_PRESETS = {
    "midnight_sapphire": {
        "is_light": False,
        "sky_low": (0.008, 0.018, 0.048),
        "sky_mid": (0.022, 0.054, 0.135),
        "sky_high": (0.006, 0.014, 0.036),
        "world_strength": 0.90,
        "floor": (0.014, 0.026, 0.055),
        "floor_rough": 0.18,
        "stone": (0.048, 0.082, 0.145),
        "peak": (0.020, 0.038, 0.075),
        "sand": (0.055, 0.072, 0.115),
        "foliage": (0.035, 0.140, 0.115),
        "gold": (0.98, 0.74, 0.22),
        "glow": (1.0, 0.78, 0.34),
        "key_color": (0.62, 0.82, 1.0),
        "key_energy": 680.0,
        "arch_energy": 850.0,
    },
    "emerald_royal": {
        "is_light": False,
        "sky_low": (0.005, 0.028, 0.022),
        "sky_mid": (0.014, 0.078, 0.062),
        "sky_high": (0.004, 0.018, 0.015),
        "world_strength": 0.90,
        "floor": (0.009, 0.034, 0.028),
        "floor_rough": 0.18,
        "stone": (0.028, 0.095, 0.078),
        "peak": (0.015, 0.058, 0.048),
        "sand": (0.045, 0.088, 0.072),
        "foliage": (0.045, 0.220, 0.130),
        "gold": (0.98, 0.76, 0.24),
        "glow": (1.0, 0.80, 0.36),
        "key_color": (0.68, 1.0, 0.88),
        "key_energy": 660.0,
        "arch_energy": 860.0,
    },
    "desert_amber": {
        "is_light": False,
        "sky_low": (0.045, 0.020, 0.008),
        "sky_mid": (0.145, 0.068, 0.024),
        "sky_high": (0.025, 0.012, 0.006),
        "world_strength": 0.92,
        "floor": (0.055, 0.028, 0.014),
        "floor_rough": 0.22,
        "stone": (0.145, 0.082, 0.042),
        "peak": (0.085, 0.044, 0.020),
        "sand": (0.280, 0.155, 0.068),
        "foliage": (0.095, 0.145, 0.055),
        "gold": (1.0, 0.75, 0.20),
        "glow": (1.0, 0.74, 0.28),
        "key_color": (1.0, 0.82, 0.55),
        "key_energy": 740.0,
        "arch_energy": 820.0,
    },
    "parchment_scholar": {
        "is_light": True,
        "sky_low": (0.58, 0.49, 0.36),
        "sky_mid": (0.86, 0.79, 0.66),
        "sky_high": (0.72, 0.64, 0.50),
        "world_strength": 1.15,
        "floor": (0.048, 0.035, 0.022),
        "floor_rough": 0.20,
        "stone": (0.62, 0.54, 0.41),
        "peak": (0.32, 0.26, 0.19),
        "sand": (0.66, 0.55, 0.38),
        "foliage": (0.14, 0.28, 0.18),
        "gold": (0.94, 0.68, 0.18),
        "glow": (1.0, 0.82, 0.40),
        "key_color": (1.0, 0.94, 0.82),
        "key_energy": 920.0,
        "arch_energy": 700.0,
    },
    "obsidian_glow": {
        "is_light": False,
        "sky_low": (0.008, 0.010, 0.016),
        "sky_mid": (0.028, 0.036, 0.055),
        "sky_high": (0.005, 0.007, 0.012),
        "world_strength": 0.85,
        "floor": (0.012, 0.015, 0.022),
        "floor_rough": 0.16,
        "stone": (0.048, 0.056, 0.075),
        "peak": (0.022, 0.026, 0.036),
        "sand": (0.052, 0.052, 0.062),
        "foliage": (0.032, 0.125, 0.095),
        "gold": (1.0, 0.74, 0.18),
        "glow": (1.0, 0.78, 0.30),
        "key_color": (0.86, 0.92, 1.0),
        "key_energy": 680.0,
        "arch_energy": 880.0,
    },
}


def report_progress(pct, label=""):
    print(f"BLENDER_PROGRESS:{int(pct)}:{label}", flush=True)


def _studio_seed_u32(seed_val, salt=0):
    x = (int(seed_val or 0) ^ ((int(salt) + 1) * 2654435761)) & 0xFFFFFFFF
    x = ((x ^ (x >> 16)) * 0x45D9F3B) & 0xFFFFFFFF
    x = ((x ^ (x >> 16)) * 0x45D9F3B) & 0xFFFFFFFF
    return (x ^ (x >> 16)) & 0xFFFFFFFF


def _studio_seed_range(seed_val, salt, lo, hi):
    u = _studio_seed_u32(seed_val, salt) / 4294967295.0
    return float(lo) + (float(hi) - float(lo)) * u


def _studio_inlay_seg(x0, y0, x1, y1, mat_inlay, width=0.011):
    dx = float(x1) - float(x0)
    dy = float(y1) - float(y0)
    seg_len = math.hypot(dx, dy)
    if seg_len < 0.02:
        return
    cx = (float(x0) + float(x1)) * 0.5
    cy = (float(y0) + float(y1)) * 0.5
    ang = math.atan2(dy, dx)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, 0.002), rotation=(0.0, 0.0, ang))
    o = bpy.context.active_object
    o.scale = (seg_len, width, 0.002)
    o.data.materials.append(mat_inlay)


# ---------------------------------------------------------------------------
# Cycles & Material Factories
# ---------------------------------------------------------------------------
def setup_cycles(scene, samples=8, max_bounces=2, transparent=False, view_transform="AgX", use_denoising=True):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.06
    if use_denoising:
        try:
            scene.cycles.use_denoising = True
            scene.cycles.denoiser = "OPENIMAGEDENOISE"
            scene.cycles.denoising_input_passes = "RGB_ALBEDO_NORMAL"
            scene.cycles.denoising_prefilter = "ACCURATE"
        except Exception:
            scene.cycles.use_denoising = False
            scene.cycles.samples = max(int(samples), 12)
    else:
        scene.cycles.use_denoising = False
    scene.cycles.max_bounces = max_bounces
    scene.cycles.diffuse_bounces = 1
    scene.cycles.glossy_bounces = 1
    scene.cycles.transmission_bounces = 0
    scene.cycles.volume_bounces = 0
    scene.cycles.transparent_max_bounces = 2
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    scene.render.use_persistent_data = True
    scene.render.film_transparent = transparent
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    scene.render.image_settings.compression = 15
    scene.view_settings.view_transform = view_transform
    if view_transform == "AgX":
        try:
            scene.view_settings.look = "AgX - Punchy"
        except Exception:
            pass
    else:
        try:
            scene.view_settings.look = "None"
        except Exception:
            pass


def make_mat(name, base_rgb, metallic=0.0, roughness=0.35, coat=0.0, emit_rgb=None, emit_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_rgb, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emit_rgb is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emit_rgb, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emit_strength
    return m


def make_radial_sanctuary_mat(name, inner_rgb, outer_rgb, strength=3.4):
    """Smooth warm golden radial glow inside the Islamic arch (never harsh blown-out white!)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    emit = nt.nodes.new("ShaderNodeEmission")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    grad = nt.nodes.new("ShaderNodeTexGradient")
    grad.gradient_type = "QUADRATIC_SPHERE"
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Location"].default_value = (-0.5, -0.45, 0.0)
    mapping.inputs["Scale"].default_value = (1.6, 1.4, 1.0)
    tc = nt.nodes.new("ShaderNodeTexCoord")

    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (*outer_rgb, 1.0)
    ramp.color_ramp.elements[1].position = 1.0
    ramp.color_ramp.elements[1].color = (*inner_rgb, 1.0)

    emit.inputs["Strength"].default_value = strength
    nt.links.new(tc.outputs["Generated"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], grad.inputs["Vector"])
    nt.links.new(grad.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], emit.inputs["Color"])
    nt.links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return m


def add_area_light(scene, name, loc, rot_deg, energy, sx, sy=None, color=(1, 1, 1), visible_glossy=True):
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
    try:
        lo.visible_glossy = visible_glossy
    except Exception:
        pass
    scene.collection.objects.link(lo)
    return lo


def add_point_light(scene, name, loc, energy, radius=0.45, color=(1, 1, 1), visible_glossy=False):
    ld = bpy.data.lights.new(name, type="POINT")
    ld.energy = energy
    ld.shadow_soft_size = radius
    ld.color = color
    lo = bpy.data.objects.new(name, ld)
    lo.location = loc
    try:
        lo.visible_glossy = visible_glossy
    except Exception:
        pass
    scene.collection.objects.link(lo)
    return lo


# ---------------------------------------------------------------------------
# Text Compositor: Razor-Sharp Dark Outer Rim + Tight Clean Drop Shadow
# ---------------------------------------------------------------------------
def setup_text_compositor(scene, outline_px=3, shadow_alpha=0.22, shadow_y=-3, shadow_blur=5):
    scene.use_nodes = True
    nt = scene.node_tree
    nt.nodes.clear()

    rl = nt.nodes.new("CompositorNodeRLayers")
    comp = nt.nodes.new("CompositorNodeComposite")

    dil = nt.nodes.new("CompositorNodeDilateErode")
    dil.mode = "STEP"
    dil.distance = outline_px
    nt.links.new(rl.outputs["Alpha"], dil.inputs["Mask"])

    bo = nt.nodes.new("CompositorNodeBlur")
    bo.size_x = 1
    bo.size_y = 1
    nt.links.new(dil.outputs["Mask"], bo.inputs["Image"])

    co = nt.nodes.new("CompositorNodeRGB")
    co.outputs["RGBA"].default_value = (0.012, 0.016, 0.028, 1.0)
    sa = nt.nodes.new("CompositorNodeSetAlpha")
    sa.mode = "REPLACE_ALPHA"
    nt.links.new(co.outputs["RGBA"], sa.inputs["Image"])
    nt.links.new(bo.outputs["Image"], sa.inputs["Alpha"])

    tr = nt.nodes.new("CompositorNodeTranslate")
    tr.inputs["X"].default_value = 1.0
    tr.inputs["Y"].default_value = float(shadow_y)
    nt.links.new(dil.outputs["Mask"], tr.inputs["Image"])

    bs = nt.nodes.new("CompositorNodeBlur")
    bs.filter_type = "GAUSS"
    bs.size_x = shadow_blur
    bs.size_y = shadow_blur
    nt.links.new(tr.outputs["Image"], bs.inputs["Image"])

    ms = nt.nodes.new("CompositorNodeMath")
    ms.operation = "MULTIPLY"
    ms.inputs[1].default_value = shadow_alpha
    nt.links.new(bs.outputs["Image"], ms.inputs[0])

    cs = nt.nodes.new("CompositorNodeRGB")
    cs.outputs["RGBA"].default_value = (0.0, 0.0, 0.0, 1.0)
    ss = nt.nodes.new("CompositorNodeSetAlpha")
    ss.mode = "REPLACE_ALPHA"
    nt.links.new(cs.outputs["RGBA"], ss.inputs["Image"])
    nt.links.new(ms.outputs["Value"], ss.inputs["Alpha"])

    a1 = nt.nodes.new("CompositorNodeAlphaOver")
    nt.links.new(ss.outputs["Image"], a1.inputs[1])
    nt.links.new(sa.outputs["Image"], a1.inputs[2])

    a2 = nt.nodes.new("CompositorNodeAlphaOver")
    nt.links.new(a1.outputs["Image"], a2.inputs[1])
    nt.links.new(rl.outputs["Image"], a2.inputs[2])

    nt.links.new(a2.outputs["Image"], comp.inputs["Image"])


def setup_world_compositor_bloom(scene, threshold=1.15, size=7):
    scene.use_nodes = True
    nt = scene.node_tree
    nt.nodes.clear()
    rl = nt.nodes.new("CompositorNodeRLayers")
    glare = nt.nodes.new("CompositorNodeGlare")
    glare.glare_type = "FOG_GLOW"
    glare.quality = "MEDIUM"
    glare.threshold = threshold
    glare.size = size
    comp = nt.nodes.new("CompositorNodeComposite")
    nt.links.new(rl.outputs["Image"], glare.inputs["Image"])
    nt.links.new(glare.outputs["Image"], comp.inputs["Image"])


# ---------------------------------------------------------------------------
# Real 3D Extruded & Beveled Typography Studio
# ---------------------------------------------------------------------------
def init_text_studio(font_path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    # Direct-lit metallic/emissive 3D typography: 12 clean samples with OIDN off -> silky-smooth razor-sharp bevels!
    setup_cycles(scene, samples=12, max_bounces=1, transparent=True, view_transform="Standard", use_denoising=False)
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.sample_clamp_direct = 3.2
    scene.cycles.sample_clamp_indirect = 1.5

    font = bpy.data.fonts.load(font_path)

    cam_data = bpy.data.cameras.new("TextOrthoCam")
    cam_data.type = "ORTHO"
    cam_data.sensor_fit = "HORIZONTAL"
    cam_data.ortho_scale = 12.0
    cam = bpy.data.objects.new("TextOrthoCam", cam_data)
    cam.location = (0.0, -10.0, 0.0)
    cam.rotation_euler = (math.radians(90.0), 0.0, 0.0)
    scene.collection.objects.link(cam)
    scene.camera = cam

    world = bpy.data.worlds.new("TextStudioWorld")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.26, 0.30, 0.38, 1.0)
    bg.inputs["Strength"].default_value = 0.95
    scene.world = world

    add_area_light(scene, "TextKey", (-3.2, -7.2, 6.2), (48, 0, -22), 980.0, 9.5, 5.5, (1.0, 0.99, 0.96))
    add_area_light(scene, "TextRim", (4.0, -5.2, -3.2), (118, 0, 28), 360.0, 8.5, 4.5, (0.95, 0.92, 0.85))

    mats = {
        "white_front": make_mat("PearlFront", (1.0, 1.0, 1.0), 0.04, 0.12, 0.70, (1.0, 1.0, 1.0), 0.85),
        "white_side": make_mat("PearlSide", (0.06, 0.09, 0.14), 0.25, 0.24, 0.25, (0.05, 0.08, 0.12), 0.14),
        "gold_front": make_mat("GoldFront", (1.0, 0.82, 0.14), 0.58, 0.14, 0.88, (1.0, 0.80, 0.12), 0.88),
        "gold_side": make_mat("GoldSide", (0.28, 0.16, 0.02), 0.45, 0.24, 0.35, (0.20, 0.11, 0.02), 0.18),
        "sacred_front": make_mat("SacredFront", (1.0, 0.96, 0.80), 0.22, 0.14, 0.78, (1.0, 0.95, 0.78), 0.85),
        "sacred_side": make_mat("SacredSide", (0.22, 0.15, 0.05), 0.36, 0.24, 0.30, (0.16, 0.11, 0.04), 0.16),
        "ink_front": make_mat("InkFront", (0.04, 0.13, 0.11), 0.10, 0.18, 0.55, (0.05, 0.15, 0.13), 0.32),
        "ink_side": make_mat("InkSide", (0.02, 0.05, 0.04), 0.22, 0.24, 0.20, (0.02, 0.05, 0.04), 0.18),
        "gold_bar": make_mat("GoldBar", (1.0, 0.78, 0.14), 0.75, 0.16, 0.80, (1.0, 0.76, 0.10), 0.62),
    }
    return scene, cam_data, font, mats


def clear_text_objects(scene):
    for obj in list(scene.collection.objects):
        if obj.type not in ("CAMERA", "LIGHT"):
            bpy.data.objects.remove(obj, do_unlink=True)
    for curve in list(bpy.data.curves):
        if curve.users == 0:
            bpy.data.curves.remove(curve)
    for mesh in list(bpy.data.meshes):
        if mesh.users == 0:
            bpy.data.meshes.remove(mesh)


def add_3d_extruded_text(scene, font, name, body, loc, size, front_mat, side_mat, extrude=0.10, bevel=0.011, tilt_x=80.0, align_y="CENTER"):
    p = bpy.data.objects.new(name + "_p", None)
    p.location = loc
    p.rotation_euler = (math.radians(tilt_x), 0.0, 0.0)
    scene.collection.objects.link(p)

    c1 = bpy.data.curves.new(name + "_c1", "FONT")
    c1.body = body
    c1.font = font
    c1.size = size
    c1.resolution_u = 6
    c1.extrude = 0.022
    c1.bevel_depth = bevel
    c1.bevel_resolution = 2
    c1.space_character = 1.05
    c1.space_line = 1.12
    c1.align_x = "CENTER"
    c1.align_y = align_y
    o1 = bpy.data.objects.new(name + "_f", c1)
    o1.data.materials.append(front_mat)
    o1.parent = p
    scene.collection.objects.link(o1)

    c2 = bpy.data.curves.new(name + "_c2", "FONT")
    c2.body = body
    c2.font = font
    c2.size = size
    c2.resolution_u = 4
    c2.extrude = extrude
    c2.bevel_depth = bevel * 0.80
    c2.bevel_resolution = 1
    c2.space_character = 1.05
    c2.space_line = 1.12
    c2.align_x = "CENTER"
    c2.align_y = align_y
    o2 = bpy.data.objects.new(name + "_s", c2)
    o2.location = (0.0, -0.028, -extrude * 0.86)
    o2.data.materials.append(side_mat)
    o2.parent = p
    scene.collection.objects.link(o2)
    return p


def measure_alpha_crop_rects(png_path, cells):
    """
    Loads the rendered RGBA PNG via Blender's image buffer and computes the EXACT
    tight non-transparent pixel bounding box (top-down Canvas coordinates: x, y, w, h)
    plus optional baseline offset for every grid cell so word spacing & alignment are 100% pixel-perfect!
    """
    img = bpy.data.images.load(png_path, check_existing=False)
    w, h = img.size[0], img.size[1]
    px = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))
    alpha_topdown = px[::-1, :, 3]  # Flip Y from Blender bottom-up to Canvas top-down
    bpy.data.images.remove(img)

    results = {}
    for cell in cells:
        key = cell["key"]
        x0 = max(0, int(cell["x0"]))
        y0 = max(0, int(cell["y0"]))
        x1 = min(w, int(cell["x1"]))
        y1 = min(h, int(cell["y1"]))
        sub = alpha_topdown[y0:y1, x0:x1]
        ys, xs = np.where(sub > 0.03)
        if len(xs) == 0 or len(ys) == 0:
            results[key] = {"x": x0, "y": y0, "w": max(1, x1 - x0), "h": max(1, y1 - y0), "empty": True}
        else:
            pad = 2
            bx0 = max(x0, x0 + int(xs.min()) - pad)
            by0 = max(y0, y0 + int(ys.min()) - pad)
            bx1 = min(x1, x0 + int(xs.max()) + 1 + pad)
            by1 = min(y1, y0 + int(ys.max()) + 1 + pad)
            rec = {
                "x": bx0,
                "y": by0,
                "w": max(1, bx1 - bx0),
                "h": max(1, by1 - by0),
                "cellCenterY": (y0 + y1) / 2.0,
                "offsetY": by0 - (y0 + y1) / 2.0,
            }
            if "baselinePx" in cell:
                rec["baselineRelY"] = round(float(cell["baselinePx"]) - float(by0), 2)
            if "renderedSize" in cell:
                rec["renderedSize"] = round(float(cell["renderedSize"]), 4)
            results[key] = rec
    return results


def render_title_3d(scene, cam_data, font, mats, title_lines, out_path):
    clear_text_objects(scene)
    # Clean crisp obsidian outline + tight drop shadow at 1.5x supersampled resolution (1470x390 -> razor-sharp 1080p!)
    setup_text_compositor(scene, outline_px=3, shadow_alpha=0.28, shadow_y=-4, shadow_blur=4)
    used_lines = [str(l).strip() for l in (title_lines or [])[:3] if str(l).strip()]
    body = "\n".join(used_lines)
    longest = max((len(l) for l in used_lines), default=10)
    if len(used_lines) >= 3:
        font_size = min(0.54, max(0.36, 15.2 / max(18, longest)))
    else:
        font_size = 0.82 if longest <= 16 else (0.74 if longest <= 21 else (0.66 if longest <= 26 else max(0.38, 16.4 / longest)))
    tobj = add_3d_extruded_text(
        scene, font, "Title3D", body,
        loc=(0.0, 0.0, 0.04),
        size=font_size,
        front_mat=mats["white_front"],
        side_mat=mats["white_side"],
        extrude=0.05,
        bevel=0.009,
        tilt_x=86.0,
    )
    scene.render.resolution_x = 1470
    scene.render.resolution_y = 390
    cam_data.ortho_scale = 12.2
    # Guarantee 0% horizontal or vertical clipping inside the 12.2 x 3.23 ortho viewport!
    try:
        from mathutils import Vector
        bpy.context.view_layer.update()
        candidates = [
            obj for obj in ([tobj] + list(getattr(tobj, "children_recursive", [])))
            if getattr(obj, "type", None) in ("FONT", "MESH", "CURVE")
        ]
        if candidates:
            xs, ys, zs = [], [], []
            for child in candidates:
                for corner in child.bound_box:
                    wc = child.matrix_world @ Vector(corner)
                    xs.append(float(wc.x))
                    ys.append(float(wc.y))
                    zs.append(float(wc.z))
            dim_x = (max(xs) - min(xs)) if xs else 0.0
            span_y = (max(ys) - min(ys)) if ys else 0.0
            span_z = (max(zs) - min(zs)) if zs else 0.0
            dim_z = max(span_y, span_z)
        else:
            dim_x = float(tobj.dimensions.x)
            dim_z = float(tobj.dimensions.y if tobj.dimensions.y > tobj.dimensions.z else tobj.dimensions.z)
        fit_factor = 1.0
        if dim_x > 11.2:
            fit_factor = min(fit_factor, 11.2 / dim_x)
        if dim_z > 2.85:
            fit_factor = min(fit_factor, 2.85 / dim_z)
        if fit_factor < 0.999:
            tobj.scale = (fit_factor, fit_factor, fit_factor)
            bpy.context.view_layer.update()
    except Exception:
        pass
    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    crops = measure_alpha_crop_rects(out_path, [{"key": "title", "x0": 0, "y0": 0, "x1": 1470, "y1": 390}])
    return crops["title"]


def render_headlines_atlas_3d(scene, cam_data, font, mats, headlines, is_light_palette, out_path):
    """Packs ALL scene beat headlines (2 lines + 3D gold divider bar each) into ONE fast Cycles PNG."""
    if not headlines:
        return None
    clear_text_objects(scene)
    setup_text_compositor(scene, outline_px=2, shadow_alpha=0.20, shadow_y=-2, shadow_blur=4)

    n = len(headlines)
    cols = 1 if n <= 4 else 2
    rows = math.ceil(n / cols)
    cell_w_px = 760
    cell_h_px = 190
    res_x = cols * cell_w_px
    res_y = rows * cell_h_px

    ortho_w = cols * 11.4
    ortho_h = ortho_w * (res_y / res_x)
    cam_data.ortho_scale = ortho_w
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y

    top_front = mats["ink_front"] if is_light_palette else mats["white_front"]
    top_side = mats["ink_side"] if is_light_palette else mats["white_side"]

    cells = []
    for idx, item in enumerate(headlines):
        col = idx % cols
        row = idx // cols
        cx_px = (col + 0.5) * cell_w_px
        cy_px = (row + 0.5) * cell_h_px
        wx = (cx_px / res_x - 0.5) * ortho_w
        wz = (0.5 - cy_px / res_y) * ortho_h

        top_txt = str(item.get("headlineTop") or "").strip().upper()
        acc_txt = str(item.get("headlineAccent") or "").strip().upper()

        if top_txt:
            sz1 = 0.56 if len(top_txt) <= 18 else (0.48 if len(top_txt) <= 24 else 0.42)
            add_3d_extruded_text(
                scene, font, f"HTop_{idx}", top_txt,
                loc=(wx, 0.0, wz + 0.42),
                size=sz1,
                front_mat=top_front,
                side_mat=top_side,
                extrude=0.065,
                bevel=0.008,
                tilt_x=82.0,
            )
        if acc_txt:
            sz2 = 0.70 if len(acc_txt) <= 16 else (0.60 if len(acc_txt) <= 22 else 0.50)
            add_3d_extruded_text(
                scene, font, f"HAcc_{idx}", acc_txt,
                loc=(wx, 0.0, wz - 0.24),
                size=sz2,
                front_mat=mats["gold_front"],
                side_mat=mats["gold_side"],
                extrude=0.085,
                bevel=0.010,
                tilt_x=80.0,
            )
        # Sleek 3D metallic gold divider bar below accent headline
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(wx, 0.02, wz - 0.76))
        bar = bpy.context.active_object
        bar.scale = (2.1, 0.05, 0.045)
        bar.data.materials.append(mats["gold_bar"])

        cells.append({
            "key": str(item.get("sceneIndex", idx)),
            "x0": col * cell_w_px,
            "y0": row * cell_h_px,
            "x1": (col + 1) * cell_w_px,
            "y1": (row + 1) * cell_h_px,
        })

    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    crops = measure_alpha_crop_rects(out_path, cells)
    return {"file": os.path.basename(out_path), "width": res_x, "height": res_y, "crops": crops}


def render_word_atlases_3d(scene, cam_data, font, mats, word_entries, out_dir):
    """
    Packs all unique subtitle words (each in Pearl White 3D + 24K Gold 3D, or Sacred 3D)
    into compact Cycles sprite sheets with exact pixel crop rects.
    """
    # Expand into render items: (key, text, variant)
    items = []
    for entry in word_entries:
        tok = str(entry["text"]).strip()
        if not tok:
            continue
        is_sacred = bool(entry.get("isSacred", False))
        items.append({"key": f"{tok}__white", "text": tok, "variant": "white"})
        items.append({"key": f"{tok}__gold", "text": tok, "variant": "gold"})
        if is_sacred:
            items.append({"key": f"{tok}__sacred", "text": tok, "variant": "sacred"})

    if not items:
        return []

    setup_text_compositor(scene, outline_px=3, shadow_alpha=0.45, shadow_y=-4, shadow_blur=4)

    # Native 1:1 1080p HD baseline-locked 3D word atlas (1.48x native pixel density -> ZERO raster upscaling blur!)
    cols = 4
    rows_per_sheet = 12
    per_sheet = cols * rows_per_sheet
    cell_w_px = 562
    cell_h_px = 142
    atlas_pixel_ratio = round(cell_h_px / 96.0, 4)
    base_word_size = 1.18

    atlases = []
    total_sheets = math.ceil(len(items) / per_sheet)
    for sheet_idx in range(total_sheets):
        batch = items[sheet_idx * per_sheet : (sheet_idx + 1) * per_sheet]
        rows = math.ceil(len(batch) / cols)
        res_x = cols * cell_w_px
        res_y = rows * cell_h_px

        clear_text_objects(scene)
        ortho_w = cols * 8.2
        ortho_h = ortho_w * (res_y / res_x)
        px_per_wu = res_x / ortho_w
        cam_data.ortho_scale = ortho_w
        scene.render.resolution_x = res_x
        scene.render.resolution_y = res_y

        cells = []
        for idx, it in enumerate(batch):
            col = idx % cols
            row = idx // cols
            cx_px = (col + 0.5) * cell_w_px
            cy_px = (row + 0.5) * cell_h_px
            wx = (cx_px / res_x - 0.5) * ortho_w
            wz = (0.5 - cy_px / res_y) * ortho_h

            tok = it["text"]
            var = it["variant"]
            # Uniform font size up to 10 chars; smooth proportional fit for long Cyrillic words inside 7.6wu cell
            w_size = base_word_size if len(tok) <= 10 else max(0.66, base_word_size * (9.5 / len(tok)))
            baseline_drop_wu = 0.34
            wz_base = wz - baseline_drop_wu
            baseline_px = cy_px + baseline_drop_wu * px_per_wu

            if var == "gold":
                fm, sm, ex, bv = mats["gold_front"], mats["gold_side"], 0.07, 0.011
            elif var == "sacred":
                fm, sm, ex, bv = mats["sacred_front"], mats["sacred_side"], 0.06, 0.010
            else:
                fm, sm, ex, bv = mats["white_front"], mats["white_side"], 0.06, 0.010

            add_3d_extruded_text(
                scene, font, f"W_{sheet_idx}_{idx}", tok,
                loc=(wx, 0.0, wz_base),
                size=w_size,
                front_mat=fm,
                side_mat=sm,
                extrude=ex,
                bevel=bv,
                tilt_x=86.0,
                align_y="BOTTOM_BASELINE",
            )
            cells.append({
                "key": it["key"],
                "x0": col * cell_w_px,
                "y0": row * cell_h_px,
                "x1": (col + 1) * cell_w_px,
                "y1": (row + 1) * cell_h_px,
                "baselinePx": baseline_px,
                "renderedSize": w_size,
            })

        out_path = os.path.join(out_dir, f"words_atlas_{sheet_idx}.png")
        scene.render.filepath = out_path
        bpy.ops.render.render(write_still=True)
        crops = measure_alpha_crop_rects(out_path, cells)
        atlases.append({
            "file": os.path.basename(out_path),
            "width": res_x,
            "height": res_y,
            "atlasPixelRatio": atlas_pixel_ratio,
            "crops": crops,
        })
        report_progress(25 + int(20 * (sheet_idx + 1) / max(1, total_sheets)), f"3D Subtitles Atlas {sheet_idx + 1}/{total_sheets}")

    return atlases


# ---------------------------------------------------------------------------
# High-End 3D Islamic Architectural Worlds (5 Distinct Worlds x 5 Palettes)
# ---------------------------------------------------------------------------
def setup_sky_world(scene, pal):
    world = bpy.data.worlds.new("SkyWorld")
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
    bg.inputs["Strength"].default_value = pal["world_strength"]
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    scene.world = world


def build_pointed_arch(scene, name, loc, mat_stone, mat_gold, mat_sanctuary, width=3.2, height=4.5, depth=0.65):
    curve = bpy.data.curves.new(name + "_c", type="CURVE")
    curve.dimensions = "3D"
    curve.extrude = depth * 0.45
    curve.bevel_depth = 0.055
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
    c_outer.extrude = depth * 0.68
    c_outer.bevel_depth = 0.14
    o_stone = bpy.data.objects.new(name + "_stone", c_outer)
    o_stone.location = (loc[0], loc[1] + 0.09, loc[2] + 0.12)
    o_stone.scale = (1.11, 1.0, 1.045)
    o_stone.data.materials.append(mat_stone)
    scene.collection.objects.link(o_stone)

    bm = bmesh.new()
    bm.faces.new([bm.verts.new((px * 0.96, 0.24, pz * 0.98)) for (px, py, pz) in pts])
    m = bpy.data.meshes.new(name + "_glow_m")
    bm.to_mesh(m)
    bm.free()
    o_glow = bpy.data.objects.new(name + "_glow", m)
    o_glow.location = loc
    o_glow.data.materials.append(mat_sanctuary)
    scene.collection.objects.link(o_glow)


def build_column(scene, x, y, mat_stone, mat_gold, h=5.8, r=0.33):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, 0.18))
    o = bpy.context.active_object
    o.scale = (r * 2.7, r * 2.7, 0.36)
    o.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, 0.42))
    o = bpy.context.active_object
    o.scale = (r * 2.35, r * 2.35, 0.12)
    o.data.materials.append(mat_gold)

    bpy.ops.mesh.primitive_cylinder_add(vertices=22, radius=r, depth=h, location=(x, y, 0.48 + h * 0.5))
    o = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(mat_stone)

    bpy.ops.mesh.primitive_torus_add(major_radius=r * 1.12, minor_radius=0.06, location=(x, y, 0.48 + h))
    bpy.context.active_object.data.materials.append(mat_gold)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, y, 0.66 + h))
    o = bpy.context.active_object
    o.scale = (r * 2.9, r * 2.9, 0.28)
    o.data.materials.append(mat_gold)


def build_hanging_lantern(scene, x, y, z, mat_gold, mat_flame):
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.016, depth=5.0, location=(x, y, z + 2.8))
    bpy.context.active_object.data.materials.append(mat_gold)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.33, radius2=0.05, depth=0.30, location=(x, y, z + 0.32))
    bpy.context.active_object.data.materials.append(mat_gold)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.05, radius2=0.29, depth=0.24, location=(x, y, z - 0.30))
    bpy.context.active_object.data.materials.append(mat_gold)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.21, depth=0.44, location=(x, y, z))
    bpy.context.active_object.data.materials.append(mat_flame)
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.25, depth=0.46, location=(x, y, z))
    cage = bpy.context.active_object
    mod = cage.modifiers.new("Cage", "WIREFRAME")
    mod.thickness = 0.020
    cage.data.materials.append(mat_gold)


def build_peak(scene, loc, r, h, rz, mat_peak, mat_gold):
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r, radius2=0.06, depth=h, location=loc)
    p = bpy.context.active_object
    p.rotation_euler = (0.0, 0.0, rz)
    p.data.materials.append(mat_peak)
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=r * 1.006, radius2=0.06, depth=h * 1.004, location=loc)
    w = bpy.context.active_object
    w.rotation_euler = (0.0, 0.0, rz)
    m = w.modifiers.new("Rim", "WIREFRAME")
    m.thickness = 0.026
    w.data.materials.append(mat_gold)


def build_marble_floor_grid(scene, mat_floor, mat_gold, live_seed=0):
    """Smooth continuous honed architectural courtyard stage (y=-22..+42, z=0) with live seed-varied recessed inlays."""
    bpy.ops.mesh.primitive_plane_add(size=64.0, location=(0.0, 10.0, 0.0))
    bpy.context.active_object.data.materials.append(mat_floor)
    mat_inlay = bpy.data.materials.get("StudioFloorTileInlay")
    if mat_inlay is None:
        mat_inlay = make_mat("StudioFloorTileInlay", (0.48, 0.35, 0.12), metallic=0.88, roughness=0.26, coat=0.40)

    if not live_seed:
        for x in (-3.2, -1.6, 1.6, 3.2):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, 4.5, 0.002))
            o = bpy.context.active_object
            o.scale = (0.012, 24.0, 0.002)
            o.data.materials.append(mat_inlay)
        for y in (-2.0, 0.5, 3.0, 5.5, 8.0):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, y, 0.002))
            o = bpy.context.active_object
            o.scale = (12.0, 0.012, 0.002)
            o.data.materials.append(mat_inlay)
        return

    pat_idx = _studio_seed_u32(live_seed, 10) % 6
    if pat_idx == 1:
        # Octagonal star courtyard inlay
        cy_s = _studio_seed_range(live_seed, 11, 2.8, 3.8)
        r_s = _studio_seed_range(live_seed, 12, 1.85, 2.35)
        for rot_deg in (0.0, 45.0):
            pts = [(r_s * math.cos(math.radians(rot_deg + k * 90.0)), cy_s + r_s * math.sin(math.radians(rot_deg + k * 90.0))) for k in range(4)]
            for k in range(4):
                _studio_inlay_seg(pts[k][0], pts[k][1], pts[(k + 1) % 4][0], pts[(k + 1) % 4][1], mat_inlay, width=0.011)
        for sx in (-3.45, 3.45):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 4.5, 0.002))
            o = bpy.context.active_object
            o.scale = (0.012, 24.0, 0.002)
            o.data.materials.append(mat_inlay)
    elif pat_idx == 2:
        # Concentric sanctuary rings
        cy_r = _studio_seed_range(live_seed, 13, 3.0, 3.9)
        r0 = _studio_seed_range(live_seed, 14, 1.05, 1.35)
        for mult in (1.0, 1.5, 2.05):
            bpy.ops.mesh.primitive_torus_add(major_segments=56, minor_segments=10, major_radius=r0 * mult, minor_radius=0.011, location=(0.0, cy_r, 0.002))
            rg = bpy.context.active_object
            rg.scale = (1.0, 1.0, 0.18)
            rg.data.materials.append(mat_inlay)
        _studio_inlay_seg(0.0, -5.0, 0.0, 8.5, mat_inlay, width=0.009)
    elif pat_idx == 3:
        # Wide travertine slabs
        step_y = _studio_seed_range(live_seed, 15, 2.6, 3.3)
        yv = -3.2
        r_i = 0
        while yv <= 8.8:
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, yv, 0.002))
            o = bpy.context.active_object
            o.scale = (12.6, 0.011, 0.002)
            o.data.materials.append(mat_inlay)
            for jx in ((-3.5, 0.0, 3.5) if r_i % 2 == 0 else (-1.8, 1.8)):
                _studio_inlay_seg(jx, yv, jx + 0.25, yv + step_y, mat_inlay, width=0.010)
            yv += step_y
            r_i += 1
    elif pat_idx == 4:
        # Herringbone chevron courtyard
        bx = _studio_seed_range(live_seed, 16, 3.15, 3.65)
        for sx in (-bx, 0.0, bx):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 4.5, 0.002))
            o = bpy.context.active_object
            o.scale = (0.011, 24.0, 0.002)
            o.data.materials.append(mat_inlay)
        yv = -3.4
        while yv <= 8.2:
            _studio_inlay_seg(0.0, yv + 1.25, -bx, yv, mat_inlay, width=0.010)
            _studio_inlay_seg(0.0, yv + 1.25, bx, yv, mat_inlay, width=0.010)
            yv += 1.75
    elif pat_idx == 5:
        # Minimalist dual mirror seam
        rx = _studio_seed_range(live_seed, 17, 1.52, 2.02)
        for sx in (-(rx + 0.10), -rx, rx, rx + 0.10):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(sx, 4.5, 0.002))
            o = bpy.context.active_object
            o.scale = (0.009, 24.0, 0.002)
            o.data.materials.append(mat_inlay)
        ty = _studio_seed_range(live_seed, 18, 4.8, 6.2)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, ty, 0.002))
        o = bpy.context.active_object
        o.scale = (11.5, 0.013, 0.002)
        o.data.materials.append(mat_inlay)
    else:
        # Seeded perspective gold grid
        xi = _studio_seed_range(live_seed, 19, 1.38, 1.92)
        xo = _studio_seed_range(live_seed, 20, 2.95, 3.65)
        for x in (-xo, -xi, xi, xo):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, 4.5, 0.002))
            o = bpy.context.active_object
            o.scale = (0.012, 24.0, 0.002)
            o.data.materials.append(mat_inlay)
        ys = _studio_seed_range(live_seed, 21, 2.15, 2.80)
        yv = -2.1 + _studio_seed_range(live_seed, 22, -0.35, 0.35)
        while yv <= 8.4:
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, yv, 0.002))
            o = bpy.context.active_object
            o.scale = (12.0, 0.012, 0.002)
            o.data.materials.append(mat_inlay)
            yv += ys


def build_live_studio_skyline(scene, live_seed, mat_peak, mat_stone, mat_gold):
    """Synthesizes fresh distant silhouetted minarets, domes, or peaks at y=15.5..20.5m per liveSeed."""
    if not live_seed:
        return
    mode = _studio_seed_u32(live_seed, 30) % 3
    yh = _studio_seed_range(live_seed, 31, 16.0, 19.2)
    if mode == 0:
        for m_i in range(2 + (_studio_seed_u32(live_seed, 32) % 2)):
            mx = (-5.2 if m_i % 2 == 0 else 5.2) + _studio_seed_range(live_seed, 33 + m_i, -1.4, 1.4)
            mh = _studio_seed_range(live_seed, 37 + m_i, 4.2, 6.5)
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.22, depth=mh, location=(mx, yh + m_i * 0.5, mh * 0.5))
            bpy.context.active_object.data.materials.append(mat_peak)
            bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.25, radius2=0.02, depth=0.95, location=(mx, yh + m_i * 0.5, mh + 0.48))
            bpy.context.active_object.data.materials.append(mat_gold)
    elif mode == 1:
        for d_i in range(2):
            dx = (-3.6 if d_i == 0 else 3.8) + _studio_seed_range(live_seed, 41 + d_i, -0.8, 0.8)
            dr = _studio_seed_range(live_seed, 43 + d_i, 1.15, 1.85)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=dr, location=(dx, yh + 0.6, 0.9))
            bpy.ops.object.shade_smooth()
            bpy.context.active_object.data.materials.append(mat_stone)
    else:
        for p_i in range(3):
            px = -6.0 + p_i * 6.0 + _studio_seed_range(live_seed, 46 + p_i, -1.1, 1.1)
            build_peak(scene, (px, yh + 1.4, 2.8), _studio_seed_range(live_seed, 50 + p_i, 3.2, 4.8), _studio_seed_range(live_seed, 54 + p_i, 4.8, 7.2), _studio_seed_range(live_seed, 58 + p_i, -0.4, 0.4), mat_peak, mat_gold)


def render_3d_world(world_id, palette_id, out_path, res_x=576, res_y=1024, samples=8, live_seed=0):
    base_pal = PALETTE_3D_PRESETS.get(palette_id, PALETTE_3D_PRESETS["midnight_sapphire"])
    pal = dict(base_pal)
    if live_seed and not pal["is_light"]:
        t_r = _studio_seed_range(live_seed, 1, 0.86, 1.16)
        t_g = _studio_seed_range(live_seed, 2, 0.88, 1.14)
        t_b = _studio_seed_range(live_seed, 3, 0.86, 1.16)
        pal["sky_mid"] = (pal["sky_mid"][0] * t_r, pal["sky_mid"][1] * t_g, pal["sky_mid"][2] * t_b)
        pal["floor"] = tuple(min(0.075, c * _studio_seed_range(live_seed, 4, 0.88, 1.12)) for c in pal["floor"])

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup_cycles(scene, samples=samples, max_bounces=2, transparent=False, view_transform="AgX")
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    setup_sky_world(scene, pal)
    setup_world_compositor_bloom(scene, threshold=1.25, size=7)

    mat_floor = make_mat("Floor", pal["floor"], metallic=0.18, roughness=pal["floor_rough"], coat=0.72)
    mat_stone = make_mat("Stone", pal["stone"], metallic=0.16, roughness=0.34, coat=0.30)
    mat_gold = make_mat("Gold", pal["gold"], metallic=0.95, roughness=0.18, coat=0.60)
    mat_peak = make_mat("Peak", pal["peak"], metallic=0.22, roughness=0.44)
    mat_sand = make_mat("Sand", pal["sand"], metallic=0.04, roughness=0.65, coat=0.10)
    mat_foliage = make_mat("Foliage", pal["foliage"], metallic=0.05, roughness=0.52)
    mat_wood = make_mat("Wood", (0.14, 0.08, 0.04), metallic=0.05, roughness=0.65)
    mat_flame = make_mat("Flame", (1.0, 0.85, 0.42), 0.0, 0.1, 0.0, emit_rgb=pal["glow"], emit_strength=13.0)
    mat_sanctuary = make_radial_sanctuary_mat(
        "Sanctuary",
        inner_rgb=(1.0, 0.88, 0.56),
        outer_rgb=(pal["glow"][0] * 0.45, pal["glow"][1] * 0.32, pal["glow"][2] * 0.14),
        strength=3.2,
    )

    # Carefully framed portrait camera (live dolly/lens variation when live_seed is active!)
    cam_data = bpy.data.cameras.new("WorldCam")
    cam_data.lens = _studio_seed_range(live_seed, 5, 28.6, 33.8) if live_seed else 30.0
    cam = bpy.data.objects.new("WorldCam", cam_data)
    cam_x = _studio_seed_range(live_seed, 6, -0.38, 0.38) if live_seed else 0.0
    cam_y = _studio_seed_range(live_seed, 7, -12.0, -10.8) if live_seed else -11.4
    cam_z = _studio_seed_range(live_seed, 8, 2.40, 2.70) if live_seed else 2.55
    cam_pitch = _studio_seed_range(live_seed, 9, 86.7, 87.7) if live_seed else 87.2
    cam_yaw = _studio_seed_range(live_seed, 10, -1.4, 1.4) if live_seed else 0.0
    cam.location = (cam_x, cam_y, cam_z)
    cam.rotation_euler = (math.radians(cam_pitch), 0.0, math.radians(cam_yaw))
    scene.collection.objects.link(cam)
    scene.camera = cam

    aw_mod = _studio_seed_range(live_seed, 60, 0.88, 1.14) if live_seed else 1.0
    ah_mod = _studio_seed_range(live_seed, 61, 0.90, 1.12) if live_seed else 1.0
    col_dx = _studio_seed_range(live_seed, 62, -0.35, 0.42) if live_seed else 0.0
    lan_dz = _studio_seed_range(live_seed, 63, -0.25, 0.25) if live_seed else 0.0

    if world_id == "mountain_valley_3d":
        build_marble_floor_grid(scene, mat_floor, mat_gold, live_seed=live_seed)
        build_peak(scene, (-4.8 - col_dx, 12.8, 3.3), 4.4, 6.8 * ah_mod, 0.35, mat_peak, mat_gold)
        build_peak(scene, (5.0 + col_dx, 13.2, 3.7), 4.8, 7.6 * ah_mod, -0.28, mat_peak, mat_gold)
        build_peak(scene, (0.2, 17.5, 4.3), 6.2, 8.8, 0.15, mat_stone, mat_gold)
        # Ascending 3D sanctuary steps placed cleanly in the rear background (y >= 7.6m — ZERO mid-calf step seams!)
        for s_idx in range(4):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 7.9 + s_idx * 0.95, 0.14 + s_idx * 0.24))
            st = bpy.context.active_object
            st.scale = (3.4 - s_idx * 0.26, 0.90, 0.24)
            st.data.materials.append(mat_gold if s_idx == 3 else mat_stone)
        build_pointed_arch(scene, "SummitArch", (0.0, 11.4, 0.96), mat_stone, mat_gold, mat_sanctuary, width=2.9 * aw_mod, height=4.1 * ah_mod)
        build_column(scene, -3.8 - col_dx, 2.6, mat_stone, mat_gold, h=5.8, r=0.32)
        build_column(scene, 3.8 + col_dx, 2.6, mat_stone, mat_gold, h=5.8, r=0.32)
        build_hanging_lantern(scene, -2.0, 0.8, 5.1 + lan_dz, mat_gold, mat_flame)
        build_hanging_lantern(scene, 2.0, 0.8, 5.1 + lan_dz, mat_gold, mat_flame)

    elif world_id == "desert_dunes_3d":
        # Smooth continuous honed architectural courtyard stage across foreground character zone (y=-10..+7.4m, z=0.0)
        build_marble_floor_grid(scene, mat_floor, mat_gold, live_seed=live_seed)
        # Sculpted rolling 3D desert dunes rising cleanly in the rear background (y >= 7.6m, strictly below z=0 in foreground!)
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=44, y_subdivisions=44, size=36.0, location=(0.0, 18.0, 0.0))
        dunes = bpy.context.active_object
        ph_s = _studio_seed_range(live_seed, 64, 0.0, 6.28) if live_seed else 0.0
        for v in dunes.data.vertices:
            wx = v.co.x
            wy = v.co.y + 18.0
            if wy < 7.6 or (abs(wx) < 4.5 and wy < 10.6):
                v.co.z = -0.18
            else:
                rear_ramp = max(0.0, min(1.0, (wy - 7.6) / 3.2))
                flank_ramp = max(0.0, min(1.0, (abs(wx) - 4.5) / 2.4))
                horizon_ramp = max(0.0, min(1.0, (wy - 10.6) / 3.4))
                dune_mask = rear_ramp * max(flank_ramp, horizon_ramp)
                ridge = math.sin(wx * 0.34 + wy * 0.16 + ph_s) * 0.85 + math.cos(wy * 0.24 - wx * 0.18) * 0.65 + 0.90
                v.co.z = -0.18 * (1.0 - dune_mask) + max(0.06, ridge * 1.10) * dune_mask
        bpy.ops.object.shade_smooth()
        dunes.data.materials.append(mat_sand)
        build_pointed_arch(scene, "OasisArch", (0.0, 8.2, 0.0), mat_stone, mat_gold, mat_sanctuary, width=3.2 * aw_mod, height=4.5 * ah_mod)
        build_column(scene, -3.8 - col_dx, 5.4, mat_stone, mat_gold, h=5.4, r=0.31)
        build_column(scene, 3.8 + col_dx, 5.4, mat_stone, mat_gold, h=5.4, r=0.31)
        build_hanging_lantern(scene, -1.9, 1.0, 5.0 + lan_dz, mat_gold, mat_flame)
        build_hanging_lantern(scene, 1.9, 1.0, 5.0 + lan_dz, mat_gold, mat_flame)

    elif world_id == "olive_archway_3d":
        build_marble_floor_grid(scene, mat_floor, mat_gold, live_seed=live_seed)
        # Triple Islamic stone arcade set cleanly behind the character stage (y >= 8.0m)
        build_pointed_arch(scene, "CenterArch", (0.0, 8.0, 0.0), mat_stone, mat_gold, mat_sanctuary, width=3.1 * aw_mod, height=4.4 * ah_mod)
        build_pointed_arch(scene, "LeftArch", (-3.9 - col_dx * 0.5, 8.4, 0.0), mat_stone, mat_gold, mat_sanctuary, width=2.2 * aw_mod, height=3.6 * ah_mod)
        build_pointed_arch(scene, "RightArch", (3.9 + col_dx * 0.5, 8.4, 0.0), mat_stone, mat_gold, mat_sanctuary, width=2.2 * aw_mod, height=3.6 * ah_mod)
        # Stylized 3D olive trees in carved stone planters flanking the outer courtyard
        for tx in (-3.65 - col_dx * 0.4, 3.65 + col_dx * 0.4):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(tx, 5.6, 0.38))
            pl = bpy.context.active_object
            pl.scale = (1.1, 1.1, 0.76)
            pl.data.materials.append(mat_stone)
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(tx, 5.6, 0.78))
            rim = bpy.context.active_object
            rim.scale = (1.18, 1.18, 0.10)
            rim.data.materials.append(mat_gold)
            bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.14, depth=1.9, location=(tx, 5.6, 1.7))
            bpy.context.active_object.data.materials.append(mat_wood)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.95, location=(tx, 5.6, 3.05))
            bpy.ops.object.shade_smooth()
            bpy.context.active_object.data.materials.append(mat_foliage)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.65, location=(tx + (0.45 if tx < 0 else -0.45), 5.5, 2.65))
            bpy.ops.object.shade_smooth()
            bpy.context.active_object.data.materials.append(mat_foliage)
        build_hanging_lantern(scene, -1.75, 0.6, 5.05 + lan_dz, mat_gold, mat_flame)
        build_hanging_lantern(scene, 1.75, 0.6, 5.05 + lan_dz, mat_gold, mat_flame)

    elif world_id == "starlit_pillars_3d":
        build_marble_floor_grid(scene, mat_floor, mat_gold, live_seed=live_seed)
        # Grand 6-pillar celestial colonnade flanking open foreground floor
        for py in (2.2, 5.6, 9.0):
            build_column(scene, -3.7 - col_dx, py, mat_stone, mat_gold, h=6.2 * ah_mod, r=0.33)
            build_column(scene, 3.7 + col_dx, py, mat_stone, mat_gold, h=6.2 * ah_mod, r=0.33)
        # Towering 3D golden torus portal ring + glowing sanctuary disc in rear courtyard (y >= 8.2m)
        r_ring = 2.15 * aw_mod
        bpy.ops.mesh.primitive_torus_add(major_radius=r_ring, minor_radius=0.14, location=(0.0, 8.2, 2.55), rotation=(math.radians(90), 0, 0))
        bpy.context.active_object.data.materials.append(mat_gold)
        bpy.ops.mesh.primitive_torus_add(major_radius=r_ring * 1.15, minor_radius=0.06, location=(0.0, 8.35, 2.55), rotation=(math.radians(90), 0, 0))
        bpy.context.active_object.data.materials.append(mat_stone)
        bpy.ops.mesh.primitive_circle_add(vertices=36, radius=r_ring * 0.95, fill_type="NGON", location=(0.0, 8.5, 2.55), rotation=(math.radians(90), 0, 0))
        bpy.context.active_object.data.materials.append(mat_sanctuary)
        build_hanging_lantern(scene, -1.85, 0.4, 5.1 + lan_dz, mat_gold, mat_flame)
        build_hanging_lantern(scene, 1.85, 0.4, 5.1 + lan_dz, mat_gold, mat_flame)

    else:
        # Default: mosque_courtyard_3d
        build_marble_floor_grid(scene, mat_floor, mat_gold, live_seed=live_seed)
        build_pointed_arch(scene, "MainArch", (0.0, 8.0, 0.0), mat_stone, mat_gold, mat_sanctuary, width=3.2 * aw_mod, height=4.6 * ah_mod)
        build_column(scene, -3.8 - col_dx, 2.4, mat_stone, mat_gold, h=5.8, r=0.33)
        build_column(scene, 3.8 + col_dx, 2.4, mat_stone, mat_gold, h=5.8, r=0.33)
        build_column(scene, -4.1 - col_dx, 6.2, mat_stone, mat_gold, h=6.5, r=0.36)
        build_column(scene, 4.1 + col_dx, 6.2, mat_stone, mat_gold, h=6.5, r=0.36)
        build_peak(scene, (-5.0, 12.2, 3.4), 4.4, 6.8, 0.38, mat_peak, mat_gold)
        build_peak(scene, (5.2, 12.8, 3.8), 4.8, 7.5, -0.32, mat_peak, mat_gold)
        build_hanging_lantern(scene, -1.95, 0.6, 5.05 + lan_dz, mat_gold, mat_flame)
        build_hanging_lantern(scene, 2.05, 0.9, 4.90 + lan_dz, mat_gold, mat_flame)

    if live_seed:
        build_live_studio_skyline(scene, live_seed, mat_peak, mat_stone, mat_gold)

    # Clean, fast 2-light cinema rig (visible_glossy=False on fill point eliminates ugly white floor hotspot disc!)
    add_point_light(scene, "SanctuaryBounce", (0.2, 3.2, 2.2), pal["arch_energy"], radius=1.5, color=pal["glow"], visible_glossy=False)
    add_area_light(scene, "CinemaKey", (-4.8, -5.2, 9.8), (46, 0, -32), pal["key_energy"], 7.5, 7.5, pal["key_color"], visible_glossy=True)

    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)


# ---------------------------------------------------------------------------
# Main Orchestrator
# ---------------------------------------------------------------------------
def main():
    argv = sys.argv
    if "--" not in argv:
        raise RuntimeError("Usage: blender --background --python scripts/blender_3d_studio.py -- <manifest.json>")
    manifest_path = argv[argv.index("--") + 1]
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    out_dir = manifest["outputDir"]
    os.makedirs(out_dir, exist_ok=True)
    font_path = manifest["fontPath"]
    palette_id = manifest.get("paletteId", "midnight_sapphire")
    pal = PALETTE_3D_PRESETS.get(palette_id, PALETTE_3D_PRESETS["midnight_sapphire"])
    is_light = bool(pal["is_light"])

    t0 = time.time()
    result = {
        "engine": "blender_4_cycles",
        "paletteId": palette_id,
        "title": None,
        "headlinesAtlas": None,
        "wordAtlases": [],
        "worlds": {},
        "timingsSec": {},
    }

    report_progress(5, "Init Blender 3D Typography Studio")
    scene, cam_data, font, mats = init_text_studio(font_path)

    # 1. Real Blender 3D Top Title (1.5x supersampled 1470x390)
    title_lines = [str(l).strip() for l in (manifest.get("titleLines") or []) if str(l).strip()]
    if title_lines:
        ts = time.time()
        title_path = os.path.join(out_dir, "title.png")
        crop = render_title_3d(scene, cam_data, font, mats, title_lines, title_path)
        result["title"] = {"file": "title.png", "width": 1470, "height": 390, "crop": crop}
        result["timingsSec"]["title"] = round(time.time() - ts, 2)
    report_progress(14, f"Rendered 3D Title ({result['timingsSec'].get('title', 0)}s)")

    # 2. Real Blender 3D Scene Headlines Atlas (skippable when native 1080p editorial micro-headers are used)
    headlines = manifest.get("headlines") or []
    if headlines and not bool(manifest.get("skipHeadlinesAtlas", False)):
        ts = time.time()
        hl_path = os.path.join(out_dir, "headlines_atlas.png")
        result["headlinesAtlas"] = render_headlines_atlas_3d(scene, cam_data, font, mats, headlines, is_light, hl_path)
        result["timingsSec"]["headlines"] = round(time.time() - ts, 2)
    report_progress(24, f"Rendered 3D Headlines ({result['timingsSec'].get('headlines', 0)}s)")

    # 3. Real Blender 3D Word-Synced Subtitle Atlases
    words = manifest.get("words") or []
    if words:
        ts = time.time()
        result["wordAtlases"] = render_word_atlases_3d(scene, cam_data, font, mats, words, out_dir)
        result["timingsSec"]["words"] = round(time.time() - ts, 2)
    report_progress(48, f"Rendered 3D Word Atlases ({result['timingsSec'].get('words', 0)}s)")

    # 4. Real Blender 3D High-End Islamic Architectural Worlds (with persistent Cycles cache across renders!)
    raw_worlds = [] if bool(manifest.get("skipWorlds", False)) else (manifest.get("worlds") or ["mosque_courtyard_3d"])
    unique_worlds = []
    for w_id in raw_worlds:
        if w_id not in unique_worlds:
            unique_worlds.append(w_id)

    world_res_x = int(manifest.get("worldResX", 576))
    world_res_y = int(manifest.get("worldResY", 1024))
    world_samples = int(manifest.get("worldSamples", 6))
    live_seed = int(manifest.get("liveSeed", 0) or 0)
    disable_world_disk_cache = bool(manifest.get("disableWorldDiskCache", False))
    world_cache_dir = "" if disable_world_disk_cache else (manifest.get("worldCacheDir") or "")
    if world_cache_dir:
        os.makedirs(world_cache_dir, exist_ok=True)

    for idx, w_id in enumerate(unique_worlds):
        ts = time.time()
        w_file = f"world_{w_id}.png"
        w_path = os.path.join(out_dir, w_file)
        w_live_seed = ((live_seed ^ ((idx + 1) * 2654435761)) & 0xFFFFFFFF) if live_seed else 0
        cache_path = (
            os.path.join(world_cache_dir, f"{w_id}__{palette_id}_{world_res_x}x{world_res_y}_v2.png")
            if (world_cache_dir and not disable_world_disk_cache)
            else ""
        )
        if cache_path and os.path.isfile(cache_path) and os.path.getsize(cache_path) > 10000:
            shutil.copyfile(cache_path, w_path)
            elapsed_w = round(time.time() - ts, 2)
            result["timingsSec"][f"world_{w_id}"] = elapsed_w
            report_progress(48 + int(48 * (idx + 1) / max(1, len(unique_worlds))), f"Loaded cached 3D World {w_id} ({elapsed_w}s)")
        else:
            render_3d_world(
                w_id,
                palette_id,
                w_path,
                res_x=world_res_x,
                res_y=world_res_y,
                samples=world_samples,
                live_seed=w_live_seed,
            )
            if cache_path and not disable_world_disk_cache and os.path.isfile(w_path) and os.path.getsize(w_path) > 10000:
                tmp_cache = cache_path + f".tmp.{os.getpid()}"
                try:
                    shutil.copyfile(w_path, tmp_cache)
                    os.replace(tmp_cache, cache_path)
                except Exception:
                    pass
            elapsed_w = round(time.time() - ts, 2)
            result["timingsSec"][f"world_{w_id}"] = elapsed_w
            report_progress(48 + int(48 * (idx + 1) / max(1, len(unique_worlds))), f"Rendered 3D World {w_id} ({elapsed_w}s)")
        result["worlds"][w_id] = {"file": w_file, "width": world_res_x, "height": world_res_y}

    result["timingsSec"]["total"] = round(time.time() - t0, 2)
    out_json_path = os.path.join(out_dir, "manifest_out.json")
    with open(out_json_path, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    report_progress(100, "Blender 3D Studio Complete")
    print(f"BLENDER_STUDIO_OK total={result['timingsSec']['total']}s worlds={len(unique_worlds)} wordAtlases={len(result['wordAtlases'])}", flush=True)


if __name__ == "__main__":
    main()
