#!/usr/bin/env python3
"""
Nur Islamic Reels — Blender 4.2 LTS Pixar-Style Articulated 3D Character Engine v2 (100% Salafi Halal)

Builds continuous, Catmull-Clark subdivided (`SUBSURF`), cloth-pleated `bmesh` 3D robed Muslim
characters rigged to a genuine 23-bone Mixamo-compatible Blender Armature (`mixamorig:*`), with:
  - Heroic Pixar / Bilal-style anatomical silhouette: distinct head, recessed neck, broad draped
    shoulder mantle/shawl, cinched multi-wrap waist sash (`Hizam`) with hanging sash tails,
    and deeply pleated flowing lower robe
  - ZERO facial features (no eyes, no nose, no mouth, no ears — strictly Salafi Halal)
  - ZERO separated fingers (anatomically graceful stylized cupped Pixar hands)
  - Automatic Mixamo `.fbx` / `.glb` skeletal animation retargeter (drops into
    `~/.islamicreels_jobs/mixamo_3d_animations/` or `assets/3d/mixamo/` at $0 forever!)
  - 4 authentic headwear silhouettes: `imamah_turban` (multi-wrap turban + tail),
    `desert_hood` (deep contoured Pixar traveler cowl), `ghutrah_agal` (contoured flowing drape),
    `kufi_seeker` (embroidered dome kufi + diagonal shoulder shawl)
  - 10 physically-weighted multi-keyframe Armature animation actions:
    `dua`, `salah`, `sit_read`, `walk_lantern`, `walk_staff`, `open_gate`,
    `give_sadaqah`, `greet`, `gaze_horizon`, `perform_wudu`
  - Fast 2-sample AO crease shading + Pixar velvet rim sheen + woven fabric micro-bump PBR shaders
"""

import bpy
import bmesh
import math
import os
from mathutils import Vector, Euler


# ---------------------------------------------------------------------------
# Pixar / Bilal Hero 3.0 Fabric & Stylized Material Shaders (2K PBR + Deep AO)
# ---------------------------------------------------------------------------
def _make_pixar_cloth_mat(
    name,
    base_rgb,
    roughness=0.68,
    sheen=0.88,
    sheen_tint=(1.0, 0.94, 0.82),
    weave_scale=46.0,
    bump_strength=0.26,
    coat=0.0,
    ao_darken=0.38,
    macro_fold_bump=0.22,
    pbr_tex_spec=None,
    pbr_box_scale=4.5,
):
    """
    Creates a studio-grade Pixar/Bilal woven cloth shader:
      - Uses genuine Poly Haven 2K photoscanned fabric Normal + Roughness maps when available
      - Calibrates procedural weave scale to 36..58 (razor-sharp at 1080p instead of sub-pixel mud!)
      - Layers Geometry Pointiness + macro drape bump + fuzzy velvet rim sheen for deep 3D sculptural folds.
    """
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    is_gpu = bool(bpy.context.scene.get("nur_is_gpu", False)) if bpy.context.scene else False

    tc = nt.nodes.new("ShaderNodeTexCoord")

    # Macro cloth mottling & organic drape folds
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 6.2
    noise.inputs["Detail"].default_value = 5.0 if is_gpu else 3.0
    noise.inputs["Roughness"].default_value = 0.64
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])

    # Real Poly Haven 2K photoscanned fabric Micro-Relief (100% UV-free BOX projection -> single ShaderNodeBump,
    # ZERO double-bump chaining and ZERO tangent-space UV artifacts on procedural bmesh drapes!)
    has_pbr_disp = isinstance(pbr_tex_spec, dict) and bool(pbr_tex_spec.get("disp") and os.path.isfile(pbr_tex_spec["disp"]))
    has_pbr_rough = isinstance(pbr_tex_spec, dict) and bool(pbr_tex_spec.get("rough") and os.path.isfile(pbr_tex_spec["rough"]))

    used_direct_pbr_normal = False
    if has_pbr_disp or has_pbr_rough:
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = (pbr_box_scale, pbr_box_scale, pbr_box_scale)
        nt.links.new(tc.outputs["Object"], mapping.inputs["Vector"])

        height_path = pbr_tex_spec.get("disp") if has_pbr_disp else pbr_tex_spec.get("rough")
        if height_path and os.path.isfile(height_path):
            try:
                h_img = bpy.data.images.load(height_path, check_existing=True)
                h_img.colorspace_settings.name = "Non-Color"
                h_node = nt.nodes.new("ShaderNodeTexImage")
                h_node.image = h_img
                h_node.projection = "BOX"
                h_node.projection_blend = 0.25 if is_gpu else 0.12
                nt.links.new(mapping.outputs["Vector"], h_node.inputs["Vector"])

                pbr_bump = nt.nodes.new("ShaderNodeBump")
                pbr_bump.inputs["Strength"].default_value = min(0.36, max(0.24, bump_strength))
                pbr_bump.inputs["Distance"].default_value = 0.010
                nt.links.new(h_node.outputs["Color"], pbr_bump.inputs["Height"])
                nt.links.new(pbr_bump.outputs["Normal"], bsdf.inputs["Normal"])
                used_direct_pbr_normal = True
            except Exception:
                pass

        if has_pbr_rough:
            try:
                r_img = bpy.data.images.load(pbr_tex_spec["rough"], check_existing=True)
                r_img.colorspace_settings.name = "Non-Color"
                r_node = nt.nodes.new("ShaderNodeTexImage")
                r_node.image = r_img
                r_node.projection = "BOX"
                r_node.projection_blend = 0.25 if is_gpu else 0.12
                nt.links.new(mapping.outputs["Vector"], r_node.inputs["Vector"])

                r_map = nt.nodes.new("ShaderNodeMapRange")
                r_map.inputs["From Min"].default_value = 0.0
                r_map.inputs["From Max"].default_value = 1.0
                r_map.inputs["To Min"].default_value = max(0.38, roughness - 0.14)
                r_map.inputs["To Max"].default_value = min(0.95, roughness + 0.16)
                r_map.clamp = True
                nt.links.new(r_node.outputs["Color"], r_map.inputs["Value"])
                nt.links.new(r_map.outputs["Result"], bsdf.inputs["Roughness"])
            except Exception:
                bsdf.inputs["Roughness"].default_value = roughness
        else:
            bsdf.inputs["Roughness"].default_value = roughness
    else:
        bsdf.inputs["Roughness"].default_value = roughness

    # Procedural cross-hatch weave fallback when no Poly Haven fabric normal/height map is attached
    if not used_direct_pbr_normal:
        eff_weave = max(24.0, min(72.0, float(weave_scale) * 0.36 if weave_scale > 80.0 else float(weave_scale)))
        wave_x = nt.nodes.new("ShaderNodeTexWave")
        wave_x.wave_type = "BANDS"
        wave_x.bands_direction = "X"
        wave_x.inputs["Scale"].default_value = eff_weave
        wave_x.inputs["Distortion"].default_value = 1.4 if is_gpu else 0.0
        nt.links.new(tc.outputs["Object"], wave_x.inputs["Vector"])

        wave_y = nt.nodes.new("ShaderNodeTexWave")
        wave_y.wave_type = "BANDS"
        wave_y.bands_direction = "Y"
        wave_y.inputs["Scale"].default_value = eff_weave
        wave_y.inputs["Distortion"].default_value = 1.4 if is_gpu else 0.0
        nt.links.new(tc.outputs["Object"], wave_y.inputs["Vector"])

        weave_mix = nt.nodes.new("ShaderNodeMath")
        weave_mix.operation = "MULTIPLY_ADD"
        weave_mix.inputs[1].default_value = 0.5
        nt.links.new(wave_x.outputs["Fac"], weave_mix.inputs[0])
        nt.links.new(wave_y.outputs["Fac"], weave_mix.inputs[2])

        bump_sum = nt.nodes.new("ShaderNodeMath")
        bump_sum.operation = "MULTIPLY_ADD"
        bump_sum.inputs[1].default_value = macro_fold_bump
        nt.links.new(noise.outputs["Fac"], bump_sum.inputs[0])
        nt.links.new(weave_mix.outputs["Value"], bump_sum.inputs[2])

        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.022
        nt.links.new(bump_sum.outputs["Value"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    # Rich deeper cinema base color ramp (strong tonal variation across cloth threads)
    col_light = tuple(min(1.0, c * 1.22 + 0.012) for c in base_rgb)
    col_dark = tuple(max(0.0, c * 0.72) for c in base_rgb)
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.22
    ramp.color_ramp.elements[0].color = (*col_dark, 1.0)
    ramp.color_ramp.elements[1].position = 0.80
    ramp.color_ramp.elements[1].color = (*col_light, 1.0)
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])

    # Crisp pleat crevice depth via zero-ray-cost Geometry Pointiness (+ Ambient Occlusion on GPU only!)
    geom = nt.nodes.new("ShaderNodeNewGeometry")
    pt_remap = nt.nodes.new("ShaderNodeMapRange")
    pt_remap.inputs["From Min"].default_value = 0.43
    pt_remap.inputs["From Max"].default_value = 0.56
    pt_remap.inputs["To Min"].default_value = ao_darken
    pt_remap.inputs["To Max"].default_value = 1.08
    pt_remap.clamp = True
    nt.links.new(geom.outputs["Pointiness"], pt_remap.inputs["Value"])

    ao_mul = nt.nodes.new("ShaderNodeMix")
    ao_mul.data_type = "RGBA"
    ao_mul.blend_type = "MULTIPLY"
    ao_mul.inputs[0].default_value = 0.88
    if is_gpu:
        ao_node = nt.nodes.new("ShaderNodeAmbientOcclusion")
        ao_node.samples = 2
        ao_node.inputs["Distance"].default_value = 0.24
        nt.links.new(ramp.outputs["Color"], ao_node.inputs["Color"])
        nt.links.new(ao_node.outputs["Color"], ao_mul.inputs[6])
    else:
        nt.links.new(ramp.outputs["Color"], ao_mul.inputs[6])
    nt.links.new(pt_remap.outputs["Result"], ao_mul.inputs[7])
    nt.links.new(ao_mul.outputs[2], bsdf.inputs["Base Color"])

    bsdf.inputs["Metallic"].default_value = 0.0
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = sheen
    if "Sheen Roughness" in bsdf.inputs:
        bsdf.inputs["Sheen Roughness"].default_value = 0.36
    if "Sheen Tint" in bsdf.inputs:
        try:
            bsdf.inputs["Sheen Tint"].default_value = (*sheen_tint, 1.0)
        except Exception:
            pass
    if "Coat Weight" in bsdf.inputs and coat > 0.0:
        bsdf.inputs["Coat Weight"].default_value = coat
    return m


def _make_stylized_halal_skin_mat(name, base_rgb=(0.36, 0.22, 0.14)):
    """Warm tanned olive-bronze stylized matte Pixar clay shader with subtle micro-grain (never waxy plastic!)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    is_gpu = bool(bpy.context.scene.get("nur_is_gpu", False)) if bpy.context.scene else False
    bsdf.inputs["Base Color"].default_value = (*base_rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.58
    if "Subsurface Weight" in bsdf.inputs:
        # Random-Walk SSS adds heavy internal ray walks on CPU; keep matte satin clay on CPU and full SSS on GPU!
        bsdf.inputs["Subsurface Weight"].default_value = 0.16 if is_gpu else 0.0
    if "Subsurface Scale" in bsdf.inputs:
        bsdf.inputs["Subsurface Scale"].default_value = 0.012
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.16 if is_gpu else 0.24
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 48.0
    noise.inputs["Detail"].default_value = 3.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.05
    bump.inputs["Distance"].default_value = 0.005
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def _make_beard_hair_mat(name, base_rgb=(0.065, 0.055, 0.048), silver_flecks=True):
    """Sculpted Sunnah beard shader with vertical hair-strand bump & subtle elder silver sheen (never a smooth ball!)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (22.0, 22.0, 3.2)  # Vertical hair-strand anisotropy!
    nt.links.new(tc.outputs["Object"], mapping.inputs["Vector"])

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 5.5
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.72
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[0].color = (*base_rgb, 1.0)
    tip_col = (0.28, 0.27, 0.26, 1.0) if silver_flecks else tuple(min(1.0, c * 1.65) for c in base_rgb) + (1.0,)
    ramp.color_ramp.elements[1].position = 0.84
    ramp.color_ramp.elements[1].color = tip_col
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.34
    bump.inputs["Distance"].default_value = 0.015
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    bsdf.inputs["Roughness"].default_value = 0.62
    if "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 0.45
    return m


def _make_zari_gold_mat(name, gold_rgb=(0.88, 0.66, 0.22)):
    """Antique brushed 24K woven Zari gold thread embroidery with diamond geometric micro-bump."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*gold_rgb, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.90
    bsdf.inputs["Roughness"].default_value = 0.26
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.36

    tc = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = 58.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.28
    bump.inputs["Distance"].default_value = 0.012
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return m


# ---------------------------------------------------------------------------
# 23-Bone Mixamo-Compatible Blender Armature Builder
# ---------------------------------------------------------------------------
BONE_REST_SPEC = [
    ("mixamorig:Hips", None, (0.0, 0.0, 0.90), (0.0, 0.0, 1.02), False),
    ("mixamorig:Spine", "mixamorig:Hips", (0.0, 0.0, 1.02), (0.0, 0.0, 1.15), True),
    ("mixamorig:Spine1", "mixamorig:Spine", (0.0, 0.0, 1.15), (0.0, 0.0, 1.28), True),
    ("mixamorig:Spine2", "mixamorig:Spine1", (0.0, 0.0, 1.28), (0.0, 0.0, 1.40), True),
    ("mixamorig:Neck", "mixamorig:Spine2", (0.0, 0.0, 1.40), (0.0, 0.0, 1.50), True),
    ("mixamorig:Head", "mixamorig:Neck", (0.0, 0.0, 1.50), (0.0, 0.0, 1.75), True),
    # Left Arm (-X in character space facing -Y)
    ("mixamorig:LeftShoulder", "mixamorig:Spine2", (-0.06, 0.0, 1.35), (-0.21, 0.0, 1.34), False),
    ("mixamorig:LeftArm", "mixamorig:LeftShoulder", (-0.21, 0.0, 1.34), (-0.25, 0.0, 1.06), True),
    ("mixamorig:LeftForeArm", "mixamorig:LeftArm", (-0.25, 0.0, 1.06), (-0.25, -0.02, 0.81), True),
    ("mixamorig:LeftHand", "mixamorig:LeftForeArm", (-0.25, -0.02, 0.81), (-0.25, -0.04, 0.69), True),
    # Right Arm (+X)
    ("mixamorig:RightShoulder", "mixamorig:Spine2", (0.06, 0.0, 1.35), (0.21, 0.0, 1.34), False),
    ("mixamorig:RightArm", "mixamorig:RightShoulder", (0.21, 0.0, 1.34), (0.25, 0.0, 1.06), True),
    ("mixamorig:RightForeArm", "mixamorig:RightArm", (0.25, 0.0, 1.06), (0.25, -0.02, 0.81), True),
    ("mixamorig:RightHand", "mixamorig:RightForeArm", (0.25, -0.02, 0.81), (0.25, -0.04, 0.69), True),
    # Legs
    ("mixamorig:LeftUpLeg", "mixamorig:Hips", (-0.11, 0.0, 0.88), (-0.12, 0.0, 0.46), False),
    ("mixamorig:LeftLeg", "mixamorig:LeftUpLeg", (-0.12, 0.0, 0.46), (-0.12, 0.0, 0.07), True),
    ("mixamorig:LeftFoot", "mixamorig:LeftLeg", (-0.12, 0.0, 0.07), (-0.12, -0.14, 0.02), True),
    ("mixamorig:RightUpLeg", "mixamorig:Hips", (0.11, 0.0, 0.88), (0.12, 0.0, 0.46), False),
    ("mixamorig:RightLeg", "mixamorig:RightUpLeg", (0.12, 0.0, 0.46), (0.12, 0.0, 0.07), True),
    ("mixamorig:RightFoot", "mixamorig:RightLeg", (0.12, 0.0, 0.07), (0.12, -0.14, 0.02), True),
    # Secondary cloth flow bones (anchored to Hips so forward spine bows never yank the skirt hem upward!)
    ("CloakBack", "mixamorig:Hips", (0.0, 0.20, 0.88), (0.0, 0.34, 0.12), False),
    ("CloakLeft", "mixamorig:Hips", (-0.24, 0.06, 0.88), (-0.36, 0.12, 0.12), False),
    ("CloakRight", "mixamorig:Hips", (0.24, 0.06, 0.88), (0.36, 0.12, 0.12), False),
]


def _create_mixamo_armature(scene, name):
    arm_data = bpy.data.armatures.new(name)
    arm_obj = bpy.data.objects.new(name, arm_data)
    scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")

    edit_bones = arm_data.edit_bones
    created = {}
    for b_name, p_name, head, tail, conn in BONE_REST_SPEC:
        eb = edit_bones.new(b_name)
        eb.head = Vector(head)
        eb.tail = Vector(tail)
        if p_name and p_name in created:
            eb.parent = created[p_name]
            eb.use_connect = conn
        created[b_name] = eb

    bpy.ops.object.mode_set(mode="OBJECT")
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"
    return arm_obj


def _bind_mesh_to_armature(obj, arm_obj, weight_fn):
    obj.parent = arm_obj
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True

    vg_map = {b.name: obj.vertex_groups.new(name=b.name) for b in arm_obj.data.bones}
    for v in obj.data.vertices:
        weights = weight_fn(v.co)
        total = sum(w for w in weights.values() if w > 1e-5)
        if total <= 1e-5:
            vg_map["mixamorig:Spine1"].add([v.index], 1.0, "REPLACE")
            continue
        for b_name, w in weights.items():
            if w > 1e-5 and b_name in vg_map:
                vg_map[b_name].add([v.index], w / total, "REPLACE")


def _smooth_and_subsurf(obj, levels=2, solidify=0.0):
    for p in obj.data.polygons:
        p.use_smooth = True
    if solidify > 0.0:
        sol = obj.modifiers.new("Solidify", "SOLIDIFY")
        sol.thickness = solidify
        sol.offset = 0.0
        sol.use_even_offset = True
    if levels > 0:
        sub = obj.modifiers.new("Subsurf", "SUBSURF")
        sub.levels = levels
        sub.render_levels = levels


def _add_armature_mesh_from_bmesh(scene, name, bm, mat, arm_obj, weight_fn, subsurf=2, solidify=0.0):
    mesh = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    if mat:
        obj.data.materials.append(mat)
    _bind_mesh_to_armature(obj, arm_obj, weight_fn)
    _smooth_and_subsurf(obj, levels=subsurf, solidify=solidify)
    return obj


# ---------------------------------------------------------------------------
# Smooth Analytical Skinning Weights (Lockstep Multi-Layer Spine Deformation)
# ---------------------------------------------------------------------------
def _spine_weights_at_z(z):
    """
    Shared monotonic Hips -> Spine -> Spine1 -> Spine2 -> Neck weight curve used identically
    by inner thobe, waist sash, outer bisht cloak, shoulder mantle, and lower headwear drape
    so nested cloth layers ALWAYS deform in exact rigid lockstep with ZERO mesh clipping!
    """
    if z < 0.88:
        return {"mixamorig:Hips": 1.0}
    if z < 1.05:
        t = (z - 0.88) / 0.17
        return {"mixamorig:Hips": 1.0 - t, "mixamorig:Spine": t}
    if z < 1.22:
        t = (z - 1.05) / 0.17
        return {"mixamorig:Spine": 1.0 - t, "mixamorig:Spine1": t}
    if z < 1.38:
        t = (z - 1.22) / 0.16
        return {"mixamorig:Spine1": 1.0 - t, "mixamorig:Spine2": t}
    t = max(0.0, min(1.0, (z - 1.38) / 0.10))
    return {"mixamorig:Spine2": 1.0 - 0.30 * t, "mixamorig:Neck": 0.30 * t}


def _thobe_weights(co):
    z, x, y = co.z, co.x, co.y
    if z < 0.88:
        w = {}
        t_leg = max(0.0, min(1.0, (0.88 - z) / 0.78))
        # Dampen leg influence on rear half (+Y) so backward walk strides never push thobe skirt through bisht!
        back_damp = 1.0 - 0.62 * max(0.0, min(1.0, (y - 0.02) / 0.18))
        eff_leg = t_leg * back_damp
        side_l = max(0.0, min(1.0, (-x + 0.14) / 0.28))
        side_r = 1.0 - side_l
        if z < 0.48:
            w["mixamorig:LeftLeg"] = side_l * 0.48 * eff_leg
            w["mixamorig:RightLeg"] = side_r * 0.48 * eff_leg
            w["mixamorig:LeftUpLeg"] = side_l * 0.32 * eff_leg
            w["mixamorig:RightUpLeg"] = side_r * 0.32 * eff_leg
            w["mixamorig:Hips"] = max(0.24, 1.0 - 0.72 * eff_leg)
        else:
            w["mixamorig:LeftUpLeg"] = side_l * 0.56 * eff_leg
            w["mixamorig:RightUpLeg"] = side_r * 0.56 * eff_leg
            w["mixamorig:Hips"] = max(0.42, 1.0 - 0.50 * eff_leg)
        return w
    return _spine_weights_at_z(z)


def _cloak_weights(co):
    """
    Mirrors `_spine_weights_at_z` identically across Hips -> Spine -> Spine1 -> Spine2 -> Neck
    so the outer bisht cloak ALWAYS bends in mathematical lockstep with the inner thobe,
    blending subtle shoulder follow ONLY on outer lateral shoulders (`abs(x) > 0.16`, front/side)
    and hip-anchored `CloakBack` breeze flare strictly on the lower trailing hem (`z < 0.72`).
    """
    z, x, y = co.z, co.x, co.y
    if z < 0.88:
        w = {}
        t_hem = max(0.0, min(1.0, (0.88 - z) / 0.78))
        back_bias = max(0.0, min(1.0, (y - 0.04) / 0.22))
        cloak_flare = 0.28 * t_hem * back_bias if z < 0.72 else 0.0
        w["mixamorig:Hips"] = max(0.30, 1.0 - cloak_flare)
        if cloak_flare > 0.001:
            w["CloakBack"] = cloak_flare
        if x < -0.12 and z < 0.72:
            w["CloakLeft"] = 0.14 * t_hem * min(1.0, (-x - 0.12) / 0.24)
        elif x > 0.12 and z < 0.72:
            w["CloakRight"] = 0.14 * t_hem * min(1.0, (x - 0.12) / 0.24)
        return w

    w = _spine_weights_at_z(z)
    if z > 1.24 and abs(x) > 0.16:
        # Lateral arm-socket follow only on outer sides (keeps center back 100% locked to spine!)
        side_mask = max(0.0, min(1.0, (abs(x) - 0.16) / 0.16))
        front_mask = max(0.0, min(1.0, (0.14 - y) / 0.16))
        sh_t = side_mask * front_mask * max(0.0, min(1.0, (z - 1.24) / 0.12))
        if sh_t > 0.001:
            scale = 1.0 - 0.26 * sh_t
            w = {k: v * scale for k, v in w.items()}
            if x < 0:
                w["mixamorig:LeftShoulder"] = 0.18 * sh_t
                w["mixamorig:LeftArm"] = 0.08 * sh_t
            else:
                w["mixamorig:RightShoulder"] = 0.18 * sh_t
                w["mixamorig:RightArm"] = 0.08 * sh_t
    return w


def _mantle_weights(co):
    """
    Smooth shoulder capelet / diagonal shawl skinning that bends in exact lockstep with
    `_spine_weights_at_z` along the entire back (so it NEVER detaches or clips in `salah` bows!)
    while smoothly lifting over the lateral arm sockets (`abs(x) > 0.18`, `y < 0.12`).
    """
    z, x, y = co.z, co.x, co.y
    w = _spine_weights_at_z(z)
    # Only apply shoulder/arm follow on lateral sides over the arms — keep rear capelet locked to spine!
    side_mask = max(0.0, min(1.0, (abs(x) - 0.18) / 0.15))
    front_mask = max(0.0, min(1.0, (0.12 - y) / 0.16))
    z_mask = max(0.0, min(1.0, (1.39 - z) / 0.20)) * max(0.0, min(1.0, (z - 1.06) / 0.16))
    arm_inf = side_mask * front_mask * z_mask
    if arm_inf > 0.001:
        scale = max(0.45, 1.0 - arm_inf * 0.45)
        w = {k: v * scale for k, v in w.items()}
        if x < -0.14:
            w["mixamorig:LeftShoulder"] = arm_inf * 0.27
            w["mixamorig:LeftArm"] = arm_inf * 0.18
        elif x > 0.14:
            w["mixamorig:RightShoulder"] = arm_inf * 0.27
            w["mixamorig:RightArm"] = arm_inf * 0.18
    return w


# ---------------------------------------------------------------------------
# Heroic Sculpted Meshes (V-Taper Thobe, Waist Sash, Layered Mantle, Seamless Arms, Turban/Hood)
# ---------------------------------------------------------------------------
def _build_sculpted_thobe(scene, arm_obj, mat_thobe, mat_gold, is_seated=False, seed=1):
    """Heroic Pixar-proportioned tunic/thobe: cinched waist, broad athletic chest, deeply pleated front skirt & recessed rear for zero cloak clipping."""
    bm = bmesh.new()
    n_seg = 48

    if is_seated:
        profile = [
            (0.06, 0.42, 0.39, -0.10, 0.032),
            (0.16, 0.38, 0.35, -0.08, 0.026),
            (0.30, 0.32, 0.29, -0.06, 0.020),
            (0.48, 0.25, 0.21, -0.03, 0.014),
            (0.70, 0.195, 0.155, -0.01, 0.008),
            (0.92, 0.170, 0.132, 0.0, 0.005),   # Cinched waist (ring-aligned with cloak)
            (1.04, 0.192, 0.144, 0.0, 0.003),
            (1.16, 0.218, 0.156, 0.0, 0.002),
            (1.27, 0.236, 0.160, 0.0, 0.001),   # Athletic chest
            (1.35, 0.240, 0.146, 0.0, 0.001),   # Shoulders
            (1.40, 0.166, 0.112, 0.0, 0.0),
            (1.43, 0.086, 0.082, -0.004, 0.0),  # Crisp neck collar base
            (1.465, 0.078, 0.078, -0.004, 0.0),
        ]
    else:
        profile = [
            (0.06, 0.330, 0.255, 0.0, 0.030),
            (0.18, 0.308, 0.238, 0.0, 0.026),
            (0.36, 0.276, 0.214, 0.0, 0.022),
            (0.56, 0.242, 0.188, 0.0, 0.016),
            (0.76, 0.208, 0.160, 0.0, 0.010),
            (0.92, 0.170, 0.132, 0.0, 0.005),   # Distinct cinched heroic waist (ring-aligned with cloak)
            (1.04, 0.194, 0.146, 0.0, 0.004),
            (1.16, 0.220, 0.158, 0.0, 0.002),
            (1.27, 0.238, 0.162, 0.0, 0.001),   # Broad sculpted chest
            (1.35, 0.242, 0.148, 0.0, 0.001),   # Broad shoulders
            (1.40, 0.166, 0.112, 0.0, 0.0),
            (1.43, 0.086, 0.082, -0.004, 0.0),  # Crisp collar
            (1.465, 0.078, 0.078, -0.004, 0.0),
        ]

    phase = (seed % 17) * 0.37
    rings = []
    for z, rx, ry, y_off, f_amp in profile:
        ring = []
        for i in range(n_seg):
            ang = (2.0 * math.pi * i) / n_seg
            s_ang = math.sin(ang)
            back_fac = max(0.0, s_ang)
            # Gently recess the rear half (+Y, hidden under the outer Bisht cloak) & quiet rear pleats
            # so inner white thobe keeps full sculpted front volume while NEVER clipping through the dark back!
            back_shrink_y = 1.0 - 0.18 * back_fac
            back_shrink_x = 1.0 - 0.06 * back_fac
            pleat_scale = 1.0 - 0.78 * back_fac
            pleat = (
                math.sin(ang * 8.0 + phase) * 0.58
                + math.sin(ang * 13.0 - phase * 1.3) * 0.28
                + math.cos(ang * 5.0 + 0.7) * 0.14
            ) * f_amp * pleat_scale
            px = (rx * back_shrink_x + pleat) * math.cos(ang)
            py = (ry * back_shrink_y + pleat * 0.85) * s_ang + y_off
            ring.append(bm.verts.new((px, py, z)))
        rings.append(ring)

    for r_i in range(len(rings) - 1):
        r0, r1 = rings[r_i], rings[r_i + 1]
        for i in range(n_seg):
            ni = (i + 1) % n_seg
            bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))

    c_top = bm.verts.new((0.0, -0.004, profile[-1][0] - 0.015))
    for i in range(n_seg):
        bm.faces.new((rings[-1][i], rings[-1][(i + 1) % n_seg], c_top))

    _add_armature_mesh_from_bmesh(scene, "PixarThobe", bm, mat_thobe, arm_obj, _thobe_weights, subsurf=2)

    # Embroidered subtle gold collar & chest placket (cleanly hugging outer chest curve)
    bm_pl = bmesh.new()
    pl_pts = [
        (1.14, -0.166),
        (1.20, -0.170),
        (1.26, -0.168),
        (1.32, -0.156),
        (1.37, -0.132),
        (1.41, -0.098),
        (1.455, -0.086),
    ]
    prev_l = prev_r = None
    for tz, ty in pl_pts:
        v_l = bm_pl.verts.new((-0.014, ty, tz))
        v_r = bm_pl.verts.new((0.014, ty, tz))
        if prev_l is not None:
            bm_pl.faces.new((prev_l, prev_r, v_r, v_l))
        prev_l, prev_r = v_l, v_r
    _add_armature_mesh_from_bmesh(scene, "PixarThobePlacket", bm_pl, mat_gold, arm_obj, _thobe_weights, subsurf=1, solidify=0.008)


def _build_sculpted_waist_sash(scene, arm_obj, mat_sash, mat_gold, is_seated=False):
    """Multi-wrap woven Arabic cloth waist belt (`Hizam`) with organic overlapping folds & draped hip tails!"""
    if is_seated:
        return
    bm = bmesh.new()
    n_seg = 40
    # 3 layered cloth bands cinching Z = 0.89..1.03m with soft undulating wrap ridges
    sash_profile = [
        (0.895, 0.192, 0.152, 0.004),
        (0.925, 0.196, 0.155, 0.006),
        (0.950, 0.184, 0.145, 0.002),
        (0.975, 0.198, 0.157, 0.006),
        (1.000, 0.188, 0.149, 0.002),
        (1.028, 0.200, 0.159, 0.005),
        (1.045, 0.194, 0.153, 0.0),
    ]
    rings = []
    for z, rx, ry, w_amp in sash_profile:
        ring = []
        for i in range(n_seg):
            ang = (2.0 * math.pi * i) / n_seg
            s_ang = math.sin(ang)
            back_shrink = 1.0 - 0.16 * max(0.0, s_ang)
            ripple = math.sin(ang * 3.0 + z * 24.0) * w_amp * (1.0 - 0.7 * max(0.0, s_ang))
            ring.append(bm.verts.new(((rx + ripple) * math.cos(ang), (ry * back_shrink + ripple) * s_ang, z)))
        rings.append(ring)
    for r_i in range(len(rings) - 1):
        for i in range(n_seg):
            ni = (i + 1) % n_seg
            bm.faces.new((rings[r_i][i], rings[r_i][ni], rings[r_i + 1][ni], rings[r_i + 1][i]))
    _add_armature_mesh_from_bmesh(
        scene,
        "PixarWaistSash",
        bm,
        mat_sash,
        arm_obj,
        lambda co: _spine_weights_at_z(co.z),
        subsurf=2,
        solidify=0.012,
    )

    # Draped knotted cloth tail cascading softly down the left front-hip (iconic movie costume silhouette!)
    bm_t = bmesh.new()
    tail_rows = [
        (-0.180, -0.080, 0.94, 0.052),
        (-0.205, -0.072, 0.80, 0.060),
        (-0.228, -0.058, 0.64, 0.066),
        (-0.248, -0.042, 0.48, 0.070),
        (-0.264, -0.028, 0.36, 0.074),
    ]
    prev_row = None
    for cx, cy, cz, hw in tail_rows:
        row = []
        for k in range(5):
            u = (k / 4.0) - 0.5
            pleat = math.sin(k * 1.9) * 0.008
            row.append(bm_t.verts.new((cx - abs(u) * 0.016 + pleat, cy + u * hw * 2.0, cz)))
        if prev_row is not None:
            for k in range(4):
                bm_t.faces.new((prev_row[k], prev_row[k + 1], row[k + 1], row[k]))
        prev_row = row
    _add_armature_mesh_from_bmesh(
        scene,
        "PixarSashTail",
        bm_t,
        mat_sash,
        arm_obj,
        lambda co: {"mixamorig:Hips": 0.65, "mixamorig:LeftUpLeg": 0.25, "CloakLeft": 0.10},
        subsurf=2,
        solidify=0.009,
    )


def _build_sculpted_bisht_cloak(
    scene, arm_obj, mat_bisht, mat_gold, is_seated=False, has_gold_zari=True, include_mantle=True, seed=1
):
    """Layered open-front flowing outer cloak with deep cascading Bilal/Pixar gravity pleats + shoulder mantle + gold tassels!"""
    bm = bmesh.new()
    n_arc = 48
    ang_start = math.radians(-58.0)
    ang_end = math.radians(238.0)

    if is_seated:
        profile = [
            (0.03, 0.50, 0.50, 0.070, 0.052),
            (0.16, 0.46, 0.44, 0.074, 0.044),
            (0.34, 0.40, 0.37, 0.068, 0.036),
            (0.56, 0.33, 0.29, 0.058, 0.028),
            (0.76, 0.275, 0.230, 0.048, 0.020),
            (0.92, 0.258, 0.214, 0.040, 0.015),
            (1.04, 0.268, 0.218, 0.034, 0.012),
            (1.16, 0.284, 0.222, 0.028, 0.010),
            (1.27, 0.300, 0.218, 0.022, 0.007),
            (1.35, 0.302, 0.200, 0.016, 0.004),
            (1.41, 0.184, 0.144, 0.012, 0.0),
            (1.452, 0.110, 0.106, 0.008, 0.0),
        ]
    else:
        profile = [
            (0.08, 0.474, 0.442, 0.105, 0.044),
            (0.24, 0.436, 0.402, 0.094, 0.038),
            (0.46, 0.388, 0.352, 0.080, 0.032),
            (0.70, 0.334, 0.294, 0.064, 0.024),
            (0.92, 0.278, 0.242, 0.048, 0.018),  # Ring-aligned with thobe + generous rear clearance!
            (1.04, 0.282, 0.236, 0.042, 0.015),
            (1.16, 0.292, 0.228, 0.035, 0.012),
            (1.27, 0.306, 0.222, 0.026, 0.008),
            (1.35, 0.306, 0.204, 0.018, 0.004),
            (1.41, 0.184, 0.144, 0.012, 0.0),
            (1.452, 0.110, 0.106, 0.008, 0.0),
        ]

    phase = (seed % 11) * 0.43
    rings = []
    ring_coords = []
    for z, rx, ry, y_off, f_amp in profile:
        ring = []
        coords = []
        for i in range(n_arc + 1):
            u = i / n_arc
            ang = ang_start + u * (ang_end - ang_start)
            back_fac = 0.60 + 0.40 * max(0.0, math.sin(ang))
            # Multi-harmonic gravity drapery ridges biased strictly OUTWARD so inner thobe never pokes through!
            pleat_raw = (
                math.sin(ang * 7.0 + phase) * 0.50
                + math.cos(ang * 13.0 - phase * 1.2 + z * 1.4) * 0.32
                + math.sin(ang * 19.0 + phase * 0.7) * 0.18
            )
            pleat = (0.5 * (pleat_raw + 1.0)) * f_amp * back_fac
            px = (rx + pleat) * math.cos(ang)
            py = (ry + pleat * 1.05) * math.sin(ang) + y_off
            v = bm.verts.new((px, py, z))
            ring.append(v)
            coords.append((px, py, z, ang))
        rings.append(ring)
        ring_coords.append(coords)

    for r_i in range(len(rings) - 1):
        r0, r1 = rings[r_i], rings[r_i + 1]
        for i in range(n_arc):
            bm.faces.new((r0[i], r0[i + 1], r1[i + 1], r1[i]))

    _add_armature_mesh_from_bmesh(
        scene, "PixarBishtCloak", bm, mat_bisht, arm_obj, _cloak_weights, subsurf=2, solidify=0.016
    )

    # Draped overlapping Shoulder Capelet / Shawl Mantle with crisp sculpted shoulder drape folds!
    # Generously offset strictly OUTSIDE PixarBishtCloak at every Z-ring (outward-biased pleats only!)
    # so zero cloak/mantle z-fighting and zero headwear poke-through occur in any pose.
    if include_mantle:
        bm_m = bmesh.new()
        m_arc = 44
        m_start = math.radians(-68.0)
        m_end = math.radians(248.0)
        mantle_prof = [
            (1.04, 0.386, 0.288, 0.066, 0.032),
            (1.16, 0.370, 0.268, 0.052, 0.024),
            (1.27, 0.352, 0.246, 0.036, 0.016),
            (1.355, 0.332, 0.222, 0.024, 0.010),
            (1.415, 0.206, 0.166, 0.018, 0.004),
            (1.460, 0.124, 0.120, 0.014, 0.0),
        ]
        mrings = []
        for z, rx, ry, y_off, f_amp in mantle_prof:
            ring = []
            for i in range(m_arc + 1):
                u = i / m_arc
                ang = m_start + u * (m_end - m_start)
                drop_z = -0.075 * max(0.0, math.sin(ang)) if z < 1.24 else 0.0
                fold_raw = math.sin(ang * 9.0 + 0.5) * 0.65 + math.cos(ang * 15.0 - 0.3) * 0.35
                # Strictly outward-biased folds so mantle valleys never dip inward into PixarBishtCloak!
                fold = (0.5 * (fold_raw + 1.0)) * f_amp
                px = (rx + fold) * math.cos(ang)
                py = (ry + fold) * math.sin(ang) + y_off
                ring.append(bm_m.verts.new((px, py, z + drop_z)))
            mrings.append(ring)
        for r_i in range(len(mrings) - 1):
            for i in range(m_arc):
                bm_m.faces.new((mrings[r_i][i], mrings[r_i][i + 1], mrings[r_i + 1][i + 1], mrings[r_i + 1][i]))
        _add_armature_mesh_from_bmesh(
            scene, "PixarShoulderMantle", bm_m, mat_bisht, arm_obj, _mantle_weights, subsurf=2, solidify=0.014
        )

    if has_gold_zari:
        # Hugging woven Zari gold lapel trim directly following the open-front arc of PixarBishtCloak
        # (offset radially outward by +0.011m with matched subsurf=2 -> ZERO floating fin at the hem!)
        bm_z = bmesh.new()
        for col_pair in ((0, 2), (n_arc - 2, n_arc)):
            strip = []
            for r_coords in ring_coords:
                row_verts = []
                for idx in col_pair:
                    px, py, pz, ang = r_coords[idx]
                    nx = math.cos(ang)
                    ny = math.sin(ang)
                    row_verts.append(bm_z.verts.new((px + nx * 0.011, py + ny * 0.011, pz)))
                strip.append(row_verts)
            for k in range(len(strip) - 1):
                bm_z.faces.new((strip[k][0], strip[k][1], strip[k + 1][1], strip[k + 1][0]))
        _add_armature_mesh_from_bmesh(
            scene, "PixarBishtZariTrim", bm_z, mat_gold, arm_obj, _cloak_weights, subsurf=2, solidify=0.006
        )

        # Hanging braided gold Zari collar cords & tassels at upper chest (iconic royal Islamic Bisht detail!)
        for side_sign, lbl in ((-1.0, "L"), (1.0, "R")):
            bpy.ops.mesh.primitive_cylinder_add(
                vertices=12,
                radius=0.006,
                depth=0.14,
                location=(side_sign * 0.082, -0.175, 1.29),
                rotation=(math.radians(8.0), side_sign * math.radians(-10.0), 0.0),
            )
            cord = bpy.context.active_object
            cord.name = f"PixarZariCord_{lbl}"
            cord.data.materials.append(mat_gold)
            _bind_mesh_to_armature(cord, arm_obj, lambda _co: {"mixamorig:Spine2": 0.85, "mixamorig:Spine1": 0.15})
            _smooth_and_subsurf(cord, levels=1)

            bpy.ops.mesh.primitive_cone_add(
                vertices=14,
                radius1=0.016,
                radius2=0.007,
                depth=0.048,
                location=(side_sign * 0.094, -0.184, 1.205),
            )
            tassel = bpy.context.active_object
            tassel.name = f"PixarZariTassel_{lbl}"
            tassel.data.materials.append(mat_gold)
            _bind_mesh_to_armature(tassel, arm_obj, lambda _co: {"mixamorig:Spine2": 0.80, "mixamorig:Spine1": 0.20})
            _smooth_and_subsurf(tassel, levels=1)


def _build_sculpted_arms(scene, arm_obj, mat_sleeve, mat_thobe, mat_gold, mat_skin):
    """Tapered seamless sleeves tucked smoothly inside shoulder mantle + graceful stylized Pixar palms."""
    for side_sign, prefix in ((-1.0, "Left"), (1.0, "Right")):
        sh_name = f"mixamorig:{prefix}Shoulder"
        ua_name = f"mixamorig:{prefix}Arm"
        fa_name = f"mixamorig:{prefix}ForeArm"
        hd_name = f"mixamorig:{prefix}Hand"

        # Start tapered deep inside torso shoulder socket so ZERO blunt cap ever pokes out!
        arm_rings = [
            (side_sign * 0.145, 0.006, 1.335, 0.058, 0.064, 0.00),
            (side_sign * 0.205, 0.004, 1.325, 0.076, 0.082, 0.12),
            (side_sign * 0.232, 0.002, 1.255, 0.078, 0.082, 0.26),
            (side_sign * 0.244, 0.000, 1.165, 0.074, 0.078, 0.40),
            (side_sign * 0.250, -0.002, 1.075, 0.072, 0.074, 0.52),
            (side_sign * 0.252, -0.006, 1.020, 0.068, 0.070, 0.60),  # Elbow
            (side_sign * 0.252, -0.012, 0.940, 0.064, 0.066, 0.74),  # Draped forearm sleeve
            (side_sign * 0.252, -0.017, 0.865, 0.056, 0.058, 0.88),
            (side_sign * 0.252, -0.020, 0.818, 0.044, 0.046, 0.96),  # Snug cuff
        ]

        def arm_weight_fn(co, _sh=sh_name, _ua=ua_name, _fa=fa_name, _hd=hd_name):
            z = co.z
            if z > 1.30:
                return {"mixamorig:Spine2": 0.45, _sh: 0.40, _ua: 0.15}
            elif z > 1.11:
                t = (1.30 - z) / 0.19
                return {_sh: max(0.0, 0.35 * (1.0 - t)), _ua: 0.65 + 0.35 * t}
            elif z > 1.00:
                t = (1.11 - z) / 0.11
                return {_ua: 1.0 - t, _fa: t}
            elif z > 0.83:
                return {_fa: 1.0}
            else:
                t = max(0.0, min(1.0, (0.83 - z) / 0.05))
                return {_fa: 1.0 - t, _hd: t}

        bm = bmesh.new()
        n_seg = 22
        verts_rings = []
        for cx, cy, cz, rx, ry, tp in arm_rings:
            ring = []
            for i in range(n_seg):
                ang = (2.0 * math.pi * i) / n_seg
                crease = math.sin(ang * 3.0) * 0.005 if 0.45 < tp < 0.75 else 0.0
                ring.append(bm.verts.new((cx + (rx + crease) * math.cos(ang), cy + (ry + crease) * math.sin(ang), cz)))
            verts_rings.append(ring)

        for r_i in range(len(verts_rings) - 1):
            r0, r1 = verts_rings[r_i], verts_rings[r_i + 1]
            for i in range(n_seg):
                ni = (i + 1) % n_seg
                bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))

        c_wr = bm.verts.new((side_sign * 0.252, -0.020, 0.820))
        for i in range(n_seg):
            bm.faces.new((verts_rings[-1][(i + 1) % n_seg], verts_rings[-1][i], c_wr))

        _add_armature_mesh_from_bmesh(scene, f"PixarSleeve_{prefix}", bm, mat_sleeve, arm_obj, arm_weight_fn, subsurf=2)

        # Refined thin antique gold wrist trim
        bm_cf = bmesh.new()
        for dz_i, (cz, rad) in enumerate(((0.848, 0.051), (0.820, 0.046))):
            ring = [
                bm_cf.verts.new((side_sign * 0.252 + rad * math.cos(2 * math.pi * i / n_seg), -0.019 + rad * math.sin(2 * math.pi * i / n_seg), cz))
                for i in range(n_seg)
            ]
            if dz_i == 1:
                for i in range(n_seg):
                    ni = (i + 1) % n_seg
                    bm_cf.faces.new((prev_ring[i], prev_ring[ni], ring[ni], ring[i]))
            prev_ring = ring
        _add_armature_mesh_from_bmesh(scene, f"PixarCuff_{prefix}", bm_cf, mat_gold, arm_obj, arm_weight_fn, subsurf=1, solidify=0.006)

        # Anatomically graceful cupped stylized Pixar palm + soft thumb silhouette (ZERO separated fingers!)
        bm_h = bmesh.new()
        # Loft flat tapered palm from wrist to smooth rounded fingertips silhouette
        hand_prof = [
            (0.825, 0.026, 0.024, 0.000),  # Wrist
            (0.795, 0.036, 0.020, -0.004), # Heel of palm
            (0.760, 0.042, 0.017, -0.009), # Mid palm (cupped slightly forward!)
            (0.725, 0.038, 0.014, -0.015), # Upper palm
            (0.698, 0.025, 0.011, -0.020), # Tapered smooth fingertips contour
            (0.686, 0.010, 0.007, -0.022),
        ]
        hrings = []
        for hz, rx, ry, hy_off in hand_prof:
            ring = []
            for i in range(18):
                ang = (2.0 * math.pi * i) / 18
                # Subtle thumb swell on inner edge toward body (-side_sign)
                th_extra = 0.012 if (0.745 < hz < 0.795 and (math.cos(ang) * (-side_sign) > 0.45)) else 0.0
                ring.append(bm_h.verts.new((
                    side_sign * 0.252 + (rx + th_extra) * math.cos(ang),
                    -0.020 + hy_off + ry * math.sin(ang),
                    hz,
                )))
            hrings.append(ring)
        for r_i in range(len(hrings) - 1):
            for i in range(18):
                ni = (i + 1) % 18
                bm_h.faces.new((hrings[r_i][i], hrings[r_i][ni], hrings[r_i + 1][ni], hrings[r_i + 1][i]))
        tip_c = bm_h.verts.new((side_sign * 0.252, -0.042, 0.682))
        for i in range(18):
            bm_h.faces.new((hrings[-1][(i + 1) % 18], hrings[-1][i], tip_c))

        _add_armature_mesh_from_bmesh(
            scene, f"PixarHalalHand_{prefix}", bm_h, mat_skin, arm_obj, lambda _co, _h=hd_name: {_h: 1.0}, subsurf=2
        )


def _build_sculpted_head_and_headwear(
    scene,
    arm_obj,
    headwear_style,
    mat_skin,
    mat_beard,
    mat_headwrap,
    mat_agal,
    mat_gold,
    has_beard=True,
):
    """
    Strictly Salafi Halal sculpted Pixar head with clearly defined neck separation (ZERO facial features!)
    paired with `imamah_turban` (multi-wrap turban + tail), `desert_hood` (contoured traveler hood),
    `ghutrah_agal` (neck-contoured drape + Agal), or `kufi_seeker` (embroidered kufi).
    """
    def head_weight_fn(co):
        if co.z < 1.48:
            t = max(0.0, min(1.0, (co.z - 1.38) / 0.10))
            base = _spine_weights_at_z(co.z)
            out = {k: v * (1.0 - t) for k, v in base.items()}
            out["mixamorig:Head"] = out.get("mixamorig:Head", 0.0) + t
            return out
        return {"mixamorig:Head": 1.0}

    # 1. Anatomically sculpted neck & smooth featureless Pixar head (ZERO eyes/nose/mouth!)
    bm_hd = bmesh.new()
    head_profile = [
        (1.39, 0.064, 0.064, 0.0),
        (1.47, 0.058, 0.060, -0.002),  # Crisp sculpted neck indentation!
        (1.52, 0.072, 0.078, -0.008),  # Jawline base
        (1.58, 0.098, 0.108, -0.012),  # Mid-head contour
        (1.65, 0.102, 0.112, -0.006),  # Cranium
        (1.71, 0.092, 0.100, 0.000),
        (1.755, 0.062, 0.068, 0.004),
        (1.775, 0.018, 0.020, 0.005),
    ]
    n_seg = 28
    rings = []
    for z, rx, ry, y_off in head_profile:
        rings.append([
            bm_hd.verts.new((rx * math.cos(2 * math.pi * i / n_seg), ry * math.sin(2 * math.pi * i / n_seg) + y_off, z))
            for i in range(n_seg)
        ])
    for r_i in range(len(rings) - 1):
        for i in range(n_seg):
            ni = (i + 1) % n_seg
            bm_hd.faces.new((rings[r_i][i], rings[r_i][ni], rings[r_i + 1][ni], rings[r_i + 1][i]))
    top_c = bm_hd.verts.new((0.0, 0.005, 1.780))
    for i in range(n_seg):
        bm_hd.faces.new((rings[-1][i], rings[-1][(i + 1) % n_seg], top_c))
    _add_armature_mesh_from_bmesh(scene, "PixarHalalHead", bm_hd, mat_skin, arm_obj, head_weight_fn, subsurf=2)

    if has_beard and headwear_style not in ("kufi_seeker", "desert_hood"):
        bm_bd = bmesh.new()
        bmesh.ops.create_uvsphere(bm_bd, u_segments=20, v_segments=14, radius=1.0)
        for v in bm_bd.verts:
            vx = v.co.x * 0.082
            vy = v.co.y * 0.082
            vz = v.co.z * 0.092
            if vz < 0:
                vx *= max(0.35, 1.0 + vz * 3.0)
            v.co = Vector((vx, -0.056 + vy, 1.525 + vz))
        _add_armature_mesh_from_bmesh(
            scene, "PixarHalalBeard", bm_bd, mat_beard, arm_obj, lambda _co: {"mixamorig:Head": 1.0}, subsurf=2
        )

    # 2. Iconic Authentic Headwear Silhouettes (NEVER stiff lampshade cones, ZERO cloak clipping!)
    if headwear_style == "imamah_turban":
        # Sculpted multi-wrap authentic Islamic scholar turban (`Imamah`) + graceful back drape tail!
        bm_cap = bmesh.new()
        bmesh.ops.create_uvsphere(bm_cap, u_segments=24, v_segments=14, radius=1.0)
        for v in bm_cap.verts:
            v.co = Vector((v.co.x * 0.106, v.co.y * 0.114, 1.695 + v.co.z * 0.120))
        _add_armature_mesh_from_bmesh(
            scene, "PixarImamahCrown", bm_cap, mat_headwrap, arm_obj, lambda _co: {"mixamorig:Head": 1.0}, subsurf=2
        )

        # 5 tight sculpted overlapping cloth bands (ribbon-like, NOT puffy toruses!)
        wrap_specs = [
            (1.662, 0.114, 0.025, (math.radians(-5.0), math.radians(7.0), 0.0)),
            (1.690, 0.120, 0.027, (math.radians(-9.0), math.radians(-8.0), math.radians(10.0))),
            (1.720, 0.122, 0.027, (math.radians(-4.0), math.radians(9.0), math.radians(-8.0))),
            (1.750, 0.116, 0.026, (math.radians(4.0), math.radians(-7.0), math.radians(5.0))),
            (1.778, 0.100, 0.024, (math.radians(8.0), math.radians(5.0), 0.0)),
        ]
        for w_i, (wz, maj_r, min_r, rot_e) in enumerate(wrap_specs):
            bpy.ops.mesh.primitive_torus_add(
                major_segments=36,
                minor_segments=16,
                major_radius=maj_r,
                minor_radius=min_r,
                location=(0.0, 0.002, wz),
                rotation=rot_e,
            )
            wr = bpy.context.active_object
            wr.name = f"PixarTurbanWrap_{w_i}"
            wr.scale = (1.01, 1.10, 0.62)
            wr.data.materials.append(mat_headwrap)
            _bind_mesh_to_armature(wr, arm_obj, lambda _co: {"mixamorig:Head": 1.0})
            _smooth_and_subsurf(wr, levels=1)

        # Graceful pleated Sunnah turban tail (`Azaabah`) draping strictly OUTSIDE the collar & upper shoulder mantle!
        # Lower drape (`z <= 1.44`) uses `_spine_weights_at_z` in lockstep with `PixarShoulderMantle` so upward head
        # pitches (`dua`) or forward bows (`salah`) NEVER plunge the tail into the dark cloak!
        def turban_tail_weight_fn(co):
            if co.z >= 1.54:
                return {"mixamorig:Head": 1.0}
            if co.z <= 1.44:
                return _spine_weights_at_z(co.z)
            t = (co.z - 1.44) / 0.10
            base = _spine_weights_at_z(co.z)
            out = {k: v * (1.0 - t) for k, v in base.items()}
            out["mixamorig:Head"] = out.get("mixamorig:Head", 0.0) + t
            return out

        bm_tl = bmesh.new()
        tl_rows = [
            (0.030, 0.138, 1.66, 0.046),
            (0.036, 0.168, 1.56, 0.054),
            (0.042, 0.216, 1.46, 0.062),
            (0.048, 0.274, 1.38, 0.070),
            (0.054, 0.328, 1.29, 0.076),
            (0.058, 0.356, 1.22, 0.078),
        ]
        prev = None
        for cx, cy, cz, hw in tl_rows:
            row = [
                bm_tl.verts.new((
                    cx + ((k / 4.0) - 0.5) * hw * 2.0,
                    cy + (0.5 * (math.sin(k * 1.8) + 1.0)) * 0.010,
                    cz,
                ))
                for k in range(5)
            ]
            if prev is not None:
                for k in range(4):
                    bm_tl.faces.new((prev[k], prev[k + 1], row[k + 1], row[k]))
            prev = row
        _add_armature_mesh_from_bmesh(
            scene, "PixarTurbanTail", bm_tl, mat_headwrap, arm_obj, turban_tail_weight_fn, subsurf=2, solidify=0.009
        )

    elif headwear_style == "desert_hood":
        # Unified continuous Pixar desert traveler hood + draped shoulder capelet (ZERO horizontal seam, strictly outside cloak!)
        bm_h = bmesh.new()
        n_arc = 38
        ang_s = math.radians(-58.0)
        ang_e = math.radians(238.0)
        hood_prof = [
            (1.04, 0.382, 0.284, 0.066, 0.028),  # Deep flowing shoulder capelet edge (+6.5cm outside cloak!)
            (1.16, 0.366, 0.264, 0.052, 0.022),
            (1.27, 0.348, 0.244, 0.036, 0.015),  # Covers shoulder sockets seamlessly
            (1.355, 0.326, 0.220, 0.024, 0.010),
            (1.415, 0.208, 0.168, 0.018, 0.006),
            (1.460, 0.136, 0.134, 0.016, 0.005), # Crisp neck indentation under cowl (+2.4cm outside cloak collar!)
            (1.545, 0.144, 0.158, 0.008, 0.005), # Curves gracefully out around head
            (1.655, 0.148, 0.170, 0.005, 0.004), # Deep overhanging traveler hood brim
            (1.745, 0.126, 0.160, 0.018, 0.003),
            (1.808, 0.070, 0.128, 0.048, 0.0),   # Sculpted pointed hood crest
            (1.828, 0.024, 0.090, 0.078, 0.0),
        ]
        def hood_cowl_weight(co):
            if co.z <= 1.42:
                return _mantle_weights(co)
            if co.z >= 1.50:
                return head_weight_fn(co)
            t = (co.z - 1.42) / 0.08
            w_m = _mantle_weights(co)
            w_h = head_weight_fn(co)
            out = {}
            for k, v in w_m.items():
                out[k] = out.get(k, 0.0) + v * (1.0 - t)
            for k, v in w_h.items():
                out[k] = out.get(k, 0.0) + v * t
            return out

        hrings = []
        for z, rx, ry, y_off, f_amp in hood_prof:
            ring = []
            for i in range(n_arc + 1):
                u = i / n_arc
                ang = ang_s + u * (ang_e - ang_s)
                drop_z = -0.075 * max(0.0, math.sin(ang)) if z < 1.24 else 0.0
                fold_raw = math.sin(ang * 7.0 + 0.35)
                fold = (0.5 * (fold_raw + 1.0)) * f_amp
                ring.append(bm_h.verts.new(((rx + fold) * math.cos(ang), (ry + fold) * math.sin(ang) + y_off, z + drop_z)))
            hrings.append(ring)
        for r_i in range(len(hrings) - 1):
            for i in range(n_arc):
                bm_h.faces.new((hrings[r_i][i], hrings[r_i][i + 1], hrings[r_i + 1][i + 1], hrings[r_i + 1][i]))
        peak = bm_h.verts.new((0.0, 0.092, 1.830))
        for i in range(n_arc):
            bm_h.faces.new((hrings[-1][i], hrings[-1][i + 1], peak))
        _add_armature_mesh_from_bmesh(
            scene, "PixarDesertHood", bm_h, mat_headwrap, arm_obj, hood_cowl_weight, subsurf=2, solidify=0.014
        )

    elif headwear_style == "kufi_seeker":
        # Sculpted dome-top embroidered Kufi cap (shows clean neck & head proportions!)
        bm_k = bmesh.new()
        kufi_prof = [
            (1.66, 0.106, 0.114, -0.004),
            (1.72, 0.106, 0.114, -0.003),
            (1.77, 0.098, 0.105, 0.0),
            (1.805, 0.064, 0.070, 0.002),
            (1.820, 0.020, 0.022, 0.003),
        ]
        krings = [
            [bm_k.verts.new((rx * math.cos(2 * math.pi * i / 32), ry * math.sin(2 * math.pi * i / 32) + y_off, z)) for i in range(32)]
            for z, rx, ry, y_off in kufi_prof
        ]
        for r_i in range(len(krings) - 1):
            for i in range(32):
                ni = (i + 1) % 32
                bm_k.faces.new((krings[r_i][i], krings[r_i][ni], krings[r_i + 1][ni], krings[r_i + 1][i]))
        kc = bm_k.verts.new((0.0, 0.003, 1.825))
        for i in range(32):
            bm_k.faces.new((krings[-1][i], krings[-1][(i + 1) % 32], kc))
        _add_armature_mesh_from_bmesh(
            scene, "PixarKufiCap", bm_k, mat_headwrap, arm_obj, lambda _co: {"mixamorig:Head": 1.0}, subsurf=2, solidify=0.008
        )
        bm_kb = bmesh.new()
        r0 = [bm_kb.verts.new((0.110 * math.cos(2 * math.pi * i / 32), 0.118 * math.sin(2 * math.pi * i / 32) - 0.004, 1.666)) for i in range(32)]
        r1 = [bm_kb.verts.new((0.110 * math.cos(2 * math.pi * i / 32), 0.118 * math.sin(2 * math.pi * i / 32) - 0.004, 1.688)) for i in range(32)]
        for i in range(32):
            ni = (i + 1) % 32
            bm_kb.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
        _add_armature_mesh_from_bmesh(
            scene, "PixarKufiBand", bm_kb, mat_gold, arm_obj, lambda _co: {"mixamorig:Head": 1.0}, subsurf=1, solidify=0.005
        )

    else:
        # Neck-contoured sculpted Ghutrah + double black Agal tucked cleanly INSIDE the dark Bisht collar!
        # Terminating neatly inside the collar cavity (`z=1.385..1.425`, recessed >7cm inside mantle/bisht)
        # mathematically eliminates ANY white Ghutrah triangle poking through the back of the dark cloak!
        def ghutrah_weight_fn(co):
            if co.z <= 1.43:
                return _spine_weights_at_z(co.z)
            if co.z >= 1.51:
                return {"mixamorig:Head": 1.0}
            t = (co.z - 1.43) / 0.08
            base = _spine_weights_at_z(co.z)
            out = {k: v * (1.0 - t) for k, v in base.items()}
            out["mixamorig:Head"] = out.get("mixamorig:Head", 0.0) + t
            return out

        bm_g = bmesh.new()
        n_arc = 36
        ang_s = math.radians(-42.0)
        ang_e = math.radians(222.0)
        gh_prof = [
            (1.385, 0.088, 0.082, -0.002, 0.000),  # Tucked cleanly deep inside dark collar cavity
            (1.425, 0.102, 0.094, 0.000, 0.002),   # Enters inside mantle/bisht collar (>6cm clearance!)
            (1.468, 0.114, 0.112, 0.004, 0.006),   # Crisp sculpted neck drape immediately above collar
            (1.535, 0.120, 0.124, 0.008, 0.008),   # Soft natural cloth drapery folds around neck & jaw
            (1.635, 0.124, 0.132, 0.006, 0.005),   # Sculpted crown drape beneath Agal
            (1.730, 0.120, 0.128, 0.004, 0.001),
            (1.780, 0.092, 0.098, 0.004, 0.0),
            (1.805, 0.042, 0.046, 0.004, 0.0),
        ]
        grings = []
        for z, rx, ry, y_off, f_amp in gh_prof:
            ring = []
            for i in range(n_arc + 1):
                u = i / n_arc
                ang = ang_s + u * (ang_e - ang_s)
                fold = (math.sin(ang * 5.0 + 0.4) * 0.65 + math.cos(ang * 9.0) * 0.35) * f_amp
                ring.append(bm_g.verts.new(((rx + fold) * math.cos(ang), (ry + fold) * math.sin(ang) + y_off, z)))
            grings.append(ring)
        for r_i in range(len(grings) - 1):
            for i in range(n_arc):
                bm_g.faces.new((grings[r_i][i], grings[r_i][i + 1], grings[r_i + 1][i + 1], grings[r_i + 1][i]))
        gc = bm_g.verts.new((0.0, 0.004, 1.812))
        for i in range(n_arc):
            bm_g.faces.new((grings[-1][i], grings[-1][i + 1], gc))
        _add_armature_mesh_from_bmesh(
            scene, "PixarGhutrahDrape", bm_g, mat_headwrap, arm_obj, ghutrah_weight_fn, subsurf=2, solidify=0.010
        )
        for ag_i, ag_z in enumerate((1.732, 1.762)):
            bpy.ops.mesh.primitive_torus_add(
                major_segments=40,
                minor_segments=14,
                major_radius=0.122 - ag_i * 0.004,
                minor_radius=0.015,
                location=(0.0, 0.005, ag_z),
                rotation=(math.radians(-6.0), 0.0, 0.0),
            )
            ag = bpy.context.active_object
            ag.name = f"PixarAgal_{ag_i}"
            ag.data.materials.append(mat_agal)
            _bind_mesh_to_armature(ag, arm_obj, lambda _co: {"mixamorig:Head": 1.0})
            _smooth_and_subsurf(ag, levels=1)


def _build_sculpted_sandals(scene, arm_obj, mat_leather):
    for side_sign, foot_bone in ((-1.0, "mixamorig:LeftFoot"), (1.0, "mixamorig:RightFoot")):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=12, radius=1.0)
        for v in bm.verts:
            v.co = Vector((
                side_sign * 0.12 + v.co.x * 0.055,
                -0.055 + v.co.y * 0.130,
                max(0.0, (v.co.z + 0.72) * 0.032),
            ))
        _add_armature_mesh_from_bmesh(
            scene, f"PixarSandal_{foot_bone}", bm, mat_leather, arm_obj, lambda _co, _fb=foot_bone: {_fb: 1.0}, subsurf=1
        )


# ---------------------------------------------------------------------------
# Mixamo `.fbx` / `.glb` Skeletal Animation Retargeter Plugin ($0 Forever!)
# ---------------------------------------------------------------------------
def try_apply_mixamo_animation(scene, arm_obj, mixamo_path, frame_count):
    if not mixamo_path or not os.path.isfile(mixamo_path):
        return False
    ext = os.path.splitext(mixamo_path)[1].lower()
    if ext not in (".fbx", ".glb", ".gltf", ".bvh"):
        return False

    before_objs = set(bpy.data.objects)
    try:
        if ext == ".fbx":
            bpy.ops.import_scene.fbx(filepath=mixamo_path, automatic_bone_orientation=True)
        elif ext == ".bvh":
            bpy.ops.import_anim.bvh(filepath=mixamo_path, axis_forward="-Z", axis_up="Y")
        else:
            bpy.ops.import_scene.gltf(filepath=mixamo_path)
    except Exception as exc:
        print(f"[mixamo-plugin] Import warning for {mixamo_path}: {exc}", flush=True)
        return False

    imported = [o for o in bpy.data.objects if o not in before_objs]
    src_arm = next((o for o in imported if o.type == "ARMATURE" and o.animation_data and o.animation_data.action), None)
    if not src_arm:
        for o in imported:
            bpy.data.objects.remove(o, do_unlink=True)
        return False

    src_action = src_arm.animation_data.action
    src_start, src_end = src_action.frame_range
    src_span = max(1.0, float(src_end - src_start))
    end_f = max(2, int(frame_count))

    target_bones = {}
    for pb in arm_obj.pose.bones:
        target_bones[pb.name.lower()] = pb
        target_bones[pb.name.split(":")[-1].lower()] = pb

    applied_bones = 0
    for f in range(1, end_f + 1):
        prog = (f - 1) / max(1, end_f - 1)
        src_f = src_start + prog * src_span
        f_int = int(math.floor(src_f))
        scene.frame_set(f_int, subframe=max(0.0, min(0.9999, src_f - f_int)))
        for spb in src_arm.pose.bones:
            tpb = target_bones.get(spb.name.lower()) or target_bones.get(spb.name.split(":")[-1].lower())
            if not tpb:
                continue
            rot = spb.rotation_quaternion.to_euler("XYZ") if spb.rotation_mode == "QUATERNION" else spb.rotation_euler.copy()
            tpb.rotation_euler = Euler((rot.x * 0.85, rot.y * 0.85, rot.z * 0.85), "XYZ")
            tpb.keyframe_insert("rotation_euler", frame=f)
            applied_bones += 1
        # Layer phase-lagged secondary breeze follow-through onto cloak drapery bones
        # (Strictly POSITIVE rx on downward CloakBack bone billows hem BACKWARD/+Y away from thobe; C∞ wind² avoids C0 zero-crossing snaps!)
        wind = math.sin((prog - 0.14) * math.pi * 2.0)
        wind_mag = wind * wind
        for c_name, rx, rz in (("CloakBack", 4.5 + 2.5 * wind_mag, 3.0 * wind), ("CloakLeft", 2.0 * wind_mag, 2.5), ("CloakRight", 2.0 * wind_mag, -2.5)):
            cpb = arm_obj.pose.bones.get(c_name)
            if cpb:
                cpb.rotation_euler = (math.radians(rx), 0.0, math.radians(rz))
                cpb.keyframe_insert("rotation_euler", frame=f)

    for o in imported:
        bpy.data.objects.remove(o, do_unlink=True)
    scene.frame_set(1)
    if applied_bones > 0:
        _apply_bezier_smooth_curves(arm_obj)
        print(f"[mixamo-plugin] Applied Mixamo/BVH animation '{os.path.basename(mixamo_path)}' ({applied_bones} bone keys)", flush=True)
        return True
    return False


# ---------------------------------------------------------------------------
# 10 Built-In Pixar-Weighted Multi-Keyframe Skeletal Animations
# ---------------------------------------------------------------------------
def _set_bone_rot(arm_obj, bone_name, rx_deg, ry_deg, rz_deg, frame):
    pb = arm_obj.pose.bones.get(bone_name)
    if not pb:
        return
    pb.rotation_euler = (math.radians(rx_deg), math.radians(ry_deg), math.radians(rz_deg))
    pb.keyframe_insert("rotation_euler", frame=frame)


def _set_bone_loc(arm_obj, bone_name, loc_xyz, frame):
    pb = arm_obj.pose.bones.get(bone_name)
    if not pb:
        return
    pb.location = loc_xyz
    pb.keyframe_insert("location", frame=frame)


def _apply_bezier_smooth_curves(arm_obj):
    if not arm_obj.animation_data or not arm_obj.animation_data.action:
        return
    for fc in arm_obj.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


def _animate_pixar_skeleton(
    scene,
    arm_obj,
    root_loc,
    rot_z_rad,
    pose_id,
    frame_count,
    mat_gold,
    mat_wood,
    mat_page,
    mat_bisht,
    mat_lantern_glass,
    pal,
    suffix,
    lantern_builder_fn=None,
):
    end_f = max(2, int(frame_count))
    frames = list(range(1, end_f + 1))

    arm_obj.location = root_loc
    arm_obj.rotation_euler = (0.0, 0.0, rot_z_rad)

    def attach_to_bone(obj, bone_name, local_loc, local_rot=(0.0, 0.0, 0.0)):
        obj.parent = arm_obj
        obj.parent_type = "BONE"
        obj.parent_bone = bone_name
        obj.location = local_loc
        obj.rotation_euler = local_rot

    def build_wooden_staff(name_str):
        """Carved cedar traveler staff with rounded top finial knob & brass ferrule (never a pointy spear!)."""
        root_st = bpy.data.objects.new(name_str, None)
        scene.collection.objects.link(root_st)
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.022, depth=1.64, location=(0.0, 0.0, 0.0))
        shaft = bpy.context.active_object
        shaft.data.materials.append(mat_wood)
        for p in shaft.data.polygons:
            p.use_smooth = True
        shaft.parent = root_st
        # Rounded carved cedar top knob & antique brass collar ring
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.036, location=(0.0, 0.0, 0.84))
        knob = bpy.context.active_object
        knob.data.materials.append(mat_wood)
        for p in knob.data.polygons:
            p.use_smooth = True
        knob.parent = root_st
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.026, depth=0.055, location=(0.0, 0.0, 0.78))
        ring = bpy.context.active_object
        ring.data.materials.append(mat_gold)
        for p in ring.data.polygons:
            p.use_smooth = True
        ring.parent = root_st
        return root_st

    # NOTE ON BLENDER RIGHT-HAND RULE FOR RIGGED BONES (VERIFIED IN BLENDER 4.2):
    # - Upward Spine/Head bones (`head -> tail` along +Z): local +X = world +X, local +Y = world +Z (UP), local +Z = world -Y (FRONT).
    #   POSITIVE rx bows FORWARD, NEGATIVE rx tilts head UP; `ry` is vertical YAW (turn left/right), `rz` is lateral ear-tilt.
    # - Downward Arm/Leg/Cloak bones (`head -> tail` along -Z): local +X = world +X, local +Y = world -Z (DOWN), local +Z = world +Y (BACK).
    #   NEGATIVE rx swings arms/legs FORWARD (-Y); POSITIVE rx swings BACKWARD (+Y).
    #   Therefore `CloakBack` MUST ALWAYS use POSITIVE rx (+deg) so wind flare billows OUTWARD (+Y) away from the inner thobe!
    #   For arms, `-rz` adducts LeftArm inward & abducts RightArm outward; `+rz` adducts RightArm inward & abducts LeftArm outward.

    def _smoother01(u):
        c = max(0.0, min(1.0, float(u)))
        return c * c * c * (c * (c * 6.0 - 15.0) + 10.0)

    if pose_id == "dua":
        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            breath_s = math.sin(t * math.pi)
            breath = breath_s * breath_s
            wind = math.sin(t * math.pi * 2.0)
            wind_mag = wind * wind
            _set_bone_rot(arm_obj, "mixamorig:Spine", -1.0 - 1.5 * breath, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine1", -2.0 - 2.5 * breath, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", -2.5 - 3.0 * breath, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Neck", -3.0 - 2.0 * breath, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", -12.0 - 6.0 * breath, 3.0 * breath, 0.0, f)
            # Natural bent-elbow two-handed supplication (elbows comfortably close to ribs, cupped palms gently rising with breath)
            sh_lift = -(22.0 + 9.0 * breath)
            el_bend = -(82.0 + 10.0 * breath)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", sh_lift, 0.0, -4.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightArm", sh_lift, 0.0, 4.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", el_bend, 0.0, -14.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightForeArm", el_bend, 0.0, 14.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftHand", -(12.0 + 5.0 * breath), 0.0, -3.0 * breath, f)
            _set_bone_rot(arm_obj, "mixamorig:RightHand", -(12.0 + 5.0 * breath), 0.0, 3.0 * breath, f)
            _set_bone_rot(arm_obj, "CloakBack", 3.5 + 2.5 * wind_mag, 0.0, 2.5 * wind, f)
            _set_bone_rot(arm_obj, "CloakLeft", 2.0 * wind_mag, 0.0, 2.5 * breath, f)
            _set_bone_rot(arm_obj, "CloakRight", 2.0 * wind_mag, 0.0, -2.5 * breath, f)

    elif pose_id == "salah":
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.36, 0.012))
        rug = bpy.context.active_object
        rug.name = f"PixarPrayerRug_{suffix}"
        rug.scale = (0.86, 1.38, 0.022)
        rug.data.materials.append(mat_bisht)
        rug.parent = arm_obj
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.36, 0.025))
        rug_b = bpy.context.active_object
        rug_b.name = f"PixarPrayerRugGold_{suffix}"
        rug_b.scale = (0.78, 1.28, 0.005)
        rug_b.data.materials.append(mat_gold)
        rug_b.parent = arm_obj

        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            # C∞ raised-sine bell eliminates start/end C0 velocity jump in Qiyam -> Ruku bow!
            bow_s = math.sin(t * math.pi)
            bow = bow_s * bow_s
            head_bow = _smoother01(bow)
            cloak_lag = 0.5 * (1.0 - math.cos(max(0.0, t - 0.06) * 2.0 * math.pi))
            # Smooth distributed Qiyam -> respectful Ruku bow (hands folded over chest smoothly lowering toward knees!)
            _set_bone_loc(arm_obj, "mixamorig:Hips", (0.0, 0.04 * bow, -0.025 * bow), f)
            _set_bone_rot(arm_obj, "mixamorig:Spine", 6.0 + 16.0 * bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine1", 6.0 + 14.0 * bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", 4.0 + 10.0 * bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Neck", 2.0 + 3.0 * head_bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", 8.0 + 6.0 * head_bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", -(18.0 + 18.0 * bow), 0.0, -6.0 * (1.0 - bow), f)
            _set_bone_rot(arm_obj, "mixamorig:RightArm", -(20.0 + 16.0 * bow), 0.0, 6.0 * (1.0 - bow), f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", -(80.0 - 54.0 * bow), 0.0, -26.0 * (1.0 - bow), f)
            _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -(84.0 - 58.0 * bow), 0.0, 28.0 * (1.0 - bow), f)
            _set_bone_rot(arm_obj, "CloakBack", 3.5 + 3.5 * cloak_lag, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "CloakLeft", 1.5 * cloak_lag, 0.0, 2.0 * cloak_lag, f)
            _set_bone_rot(arm_obj, "CloakRight", 1.5 * cloak_lag, 0.0, -2.0 * cloak_lag, f)

    elif pose_id == "sit_read":
        bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.46, depth=0.14, location=(0.0, -0.02, 0.07))
        cush = bpy.context.active_object
        cush.name = f"PixarCushion_{suffix}"
        cush.data.materials.append(mat_bisht)
        _smooth_and_subsurf(cush, levels=1)
        cush.parent = arm_obj

        for ang, nm in ((46.0, "A"), (-46.0, "B")):
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.58, 0.24), rotation=(math.radians(ang), 0.0, 0.0))
            leg = bpy.context.active_object
            leg.name = f"PixarRahleLeg{nm}_{suffix}"
            leg.scale = (0.48, 0.038, 0.48)
            leg.data.materials.append(mat_wood)
            leg.parent = arm_obj
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, -0.58, 0.40), rotation=(math.radians(-22.0), 0.0, 0.0))
        cov = bpy.context.active_object
        cov.scale = (0.50, 0.36, 0.026)
        cov.data.materials.append(mat_gold)
        cov.parent = arm_obj
        for side_s in (-1, 1):
            bpy.ops.mesh.primitive_cube_add(
                size=1.0,
                location=(side_s * 0.115, -0.575, 0.425),
                rotation=(math.radians(-22.0), side_s * math.radians(-10.0), 0.0),
            )
            pg = bpy.context.active_object
            pg.scale = (0.22, 0.33, 0.034)
            pg.data.materials.append(mat_page)
            pg.parent = arm_obj

        ld = bpy.data.lights.new(f"MushafWarmGlow_{suffix}", type="POINT")
        ld.energy = 75.0
        ld.shadow_soft_size = 0.28
        ld.color = (1.0, 0.78, 0.42)
        lo = bpy.data.objects.new(f"MushafWarmGlow_{suffix}", ld)
        lo.location = (0.0, -0.52, 0.68)
        scene.collection.objects.link(lo)
        lo.parent = arm_obj

        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            # C2 smooth sway, recitation breath & C2 quintic reading scan (zero linear scan velocity snap!)
            sway_s = math.sin(t * math.pi)
            sway = sway_s * sway_s
            scan_e = _smoother01(t)
            breath = math.sin(t * math.pi * 2.0)
            _set_bone_loc(arm_obj, "mixamorig:Hips", (0.0, 0.0, -0.44), f)
            _set_bone_rot(arm_obj, "mixamorig:Spine", 10.0 + 3.0 * sway, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine1", 6.0 + 3.2 * sway, 1.0 * breath, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", 6.0 + 3.0 * sway, -1.5 + 3.0 * scan_e, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", 18.0 + 4.0 * sway, -5.0 + 10.0 * scan_e, 1.0 * breath, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", -(28.0 + 3.0 * sway), 0.0, -6.0 - 1.5 * sway, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", -(54.0 + 3.0 * sway), 0.0, -16.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightArm", -(30.0 + 8.0 * sway), 0.0, 6.0 + 4.0 * sway, f)
            _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -(56.0 + 6.0 * sway), 0.0, 14.0 + 8.0 * sway, f)
            _set_bone_rot(arm_obj, "mixamorig:RightHand", -6.0 - 8.0 * sway, 0.0, 6.0 * sway + 2.0 * breath, f)
            _set_bone_rot(arm_obj, "CloakBack", 2.5 + 1.8 * sway, 0.0, 1.0 * breath, f)

    elif pose_id in ("walk", "walk_lantern", "walk_staff"):
        use_staff = pose_id == "walk_staff"
        if use_staff:
            staff = build_wooden_staff(f"TravelerStaff_{suffix}")
            attach_to_bone(staff, "mixamorig:RightHand", (0.0, 0.04, 0.02), (math.radians(174.0), 0.0, 0.0))
        elif lantern_builder_fn is not None:
            lantern = lantern_builder_fn(
                scene,
                f"PixarHandLantern_{suffix}",
                (0.0, 0.0, 0.0),
                0.22,
                0.46,
                mat_gold,
                mat_lantern_glass,
                pal["glow"],
                add_light=True,
            )
            attach_to_bone(lantern, "mixamorig:RightHand", (0.0, 0.04, 0.02), (math.radians(82.0), 0.0, 0.0))

        stride_dist = 0.68
        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            phase = t * math.pi * 2.0
            step_y = (t - 0.5) * stride_dist
            dx = step_y * math.sin(rot_z_rad)
            dy = -step_y * math.cos(rot_z_rad)
            # C∞ raised-cosine vertical gait bob (zero C0 heel-strike V-kink!)
            bob_z = 0.5 * (1.0 - math.cos(2.0 * phase)) * 0.030
            arm_obj.location = (root_loc[0] + dx, root_loc[1] + dy, root_loc[2] + bob_z)
            arm_obj.keyframe_insert("location", frame=f)

            swing = math.sin(phase)
            cos_p = math.cos(phase)
            wrist_lag = math.sin(phase - 0.55)
            # C∞ smooth positive lobes for knee & elbow flexion (zero C0 lock-snap at swing=0!)
            pos_swing = 0.5 * (swing + math.hypot(swing, 0.24)) - 0.12
            neg_swing = 0.5 * (-swing + math.hypot(swing, 0.24)) - 0.12
            # Phase-lagged secondary cloak & lantern pendulum follow-through (authentic Pixar overlapping action)
            cloak_swing = math.sin(phase - 0.42)
            cloak_mag = cloak_swing * cloak_swing
            lantern_lag = math.sin(phase - 0.58)

            _set_bone_rot(arm_obj, "mixamorig:Hips", 2.0, 4.0 * swing, 1.5 * swing, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine1", 3.0, -4.0 * swing, -1.5 * swing, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", 1.5, -3.5 * swing, -1.0 * swing, f)
            _set_bone_rot(arm_obj, "mixamorig:Neck", -1.5, 3.0 * swing, 0.8 * swing, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", -2.5, 2.5 * swing, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftUpLeg", -20.0 * swing, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightUpLeg", 20.0 * swing, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftLeg", neg_swing * 25.0, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightLeg", pos_swing * 25.0, 0.0, 0.0, f)
            # C∞ smooth ankle heel-strike dorsiflexion & toe-off plantarflexion
            _set_bone_rot(arm_obj, "mixamorig:LeftFoot", -11.0 * cos_p + 6.0 * swing, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightFoot", 11.0 * cos_p - 6.0 * swing, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", 16.0 * swing, 0.0, 3.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", -(22.0 + 12.5 * neg_swing), 0.0, -4.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftHand", 8.0 * wrist_lag, 0.0, 0.0, f)
            if use_staff:
                # Grounded traveler stride: bent elbow holding vertical cedar staff comfortably beside body
                _set_bone_rot(arm_obj, "mixamorig:RightArm", -(18.0 + 8.0 * swing), 0.0, 4.0, f)
                _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -(64.0 - 8.0 * swing), 0.0, 6.0, f)
                _set_bone_rot(arm_obj, "mixamorig:RightHand", 4.0 * swing, 0.0, 0.0, f)
            else:
                # Classic bent-elbow lantern carry with gravity-stabilized pendulum wrist follow-through!
                _set_bone_rot(arm_obj, "mixamorig:RightArm", -(20.0 + 5.0 * swing), 0.0, 4.0, f)
                _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -(76.0 - 5.0 * swing), 0.0, 6.0, f)
                _set_bone_rot(arm_obj, "mixamorig:RightHand", 7.5 * lantern_lag, 0.0, -3.5 * lantern_lag, f)
            _set_bone_rot(arm_obj, "CloakBack", 6.0 + 3.5 * cloak_mag, 0.0, 3.5 * cloak_swing, f)
            _set_bone_rot(arm_obj, "CloakLeft", 3.5 * cloak_mag, 0.0, 3.5, f)
            _set_bone_rot(arm_obj, "CloakRight", 3.5 * cloak_mag, 0.0, -3.5, f)

    elif pose_id == "open_gate":
        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            # C2 quintic smootherstep synchronizes stride weight transfer with portal push (zero linear glide!)
            e = t * t * t * (t * (t * 6.0 - 15.0) + 10.0)
            push = e
            dx = (e * 0.34) * math.sin(rot_z_rad)
            dy = -(e * 0.34) * math.cos(rot_z_rad)
            arm_obj.location = (root_loc[0] + dx, root_loc[1] + dy, root_loc[2])
            arm_obj.keyframe_insert("location", frame=f)
            # Dignified asymmetric gateway opening: torso turns gently toward the portal, right elbow bent
            # gracefully pressing palm on the carved wooden door, left arm relaxed near waist (ZERO T-pose stick!)
            _set_bone_rot(arm_obj, "mixamorig:Spine", 4.0 + 4.0 * push, -5.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine1", 4.0 + 5.0 * push, -7.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", 2.0 + 3.0 * push, -4.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", -6.0 - 6.0 * push, -4.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightArm", -(26.0 + 10.0 * push), 0.0, 6.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -(58.0 - 12.0 * push), 0.0, 14.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightHand", 22.0, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", -(12.0 + 4.0 * push), 0.0, -4.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", -(52.0 + 6.0 * push), 0.0, -18.0, f)
            _set_bone_rot(arm_obj, "CloakBack", 4.5 + 3.5 * push, 0.0, 0.0, f)

    elif pose_id == "gaze_horizon":
        staff = build_wooden_staff(f"HorizonStaff_{suffix}")
        attach_to_bone(staff, "mixamorig:RightHand", (0.0, 0.04, 0.02), (math.radians(176.0), 0.0, 0.0))

        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            e = _smoother01(t)
            breath_s = math.sin(t * math.pi)
            breath = breath_s * breath_s
            wind = math.sin(t * math.pi * 2.0)
            wind_mag = wind * wind
            # Contemplative horizon lookout: C2 eased torso/head yaw across vista, C2 chest breath & C∞ cloak breeze
            _set_bone_rot(arm_obj, "mixamorig:Spine1", -1.5, 8.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", -2.5 + 1.5 * breath, 6.0 + 4.0 * e, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", -7.0 - 4.0 * e, 8.0 + 10.0 * e, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", -14.0, 0.0, -8.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", -68.0, 0.0, -22.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightArm", -20.0, 0.0, 5.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -68.0, 0.0, 8.0, f)
            _set_bone_rot(arm_obj, "CloakBack", 7.0 + 4.0 * wind_mag, 2.5 * wind, 4.5 * wind, f)
            _set_bone_rot(arm_obj, "CloakLeft", 4.0 + 3.0 * wind_mag, 0.0, 5.5 + 2.5 * wind, f)
            _set_bone_rot(arm_obj, "CloakRight", 3.0 + 2.5 * wind_mag, 0.0, -5.0 - 2.5 * wind, f)

    elif pose_id == "give_sadaqah":
        mat_pouch_cloth = _make_pixar_cloth_mat(
            f"SadaqahPouchCloth_{suffix}",
            (0.28, 0.065, 0.045),
            roughness=0.78,
            sheen=0.65,
            weave_scale=180.0,
            ao_darken=0.45,
        )
        bm_p = bmesh.new()
        pouch_prof = [
            (-0.048, 0.014, 0.014),
            (-0.036, 0.044, 0.040),
            (-0.010, 0.056, 0.050),
            (0.016, 0.046, 0.042),
            (0.032, 0.024, 0.022),  # Cinched drawstring neck
            (0.048, 0.032, 0.028),  # Gathered cloth top flare
            (0.058, 0.020, 0.018),
        ]
        prings = []
        for pz, rx, ry in pouch_prof:
            ring = []
            for i in range(18):
                ang = (2.0 * math.pi * i) / 18
                pleat = math.sin(ang * 6.0) * (0.004 if pz > 0.025 else 0.002)
                ring.append(bm_p.verts.new(((rx + pleat) * math.cos(ang), (ry + pleat) * math.sin(ang), pz)))
            prings.append(ring)
        for r_i in range(len(prings) - 1):
            for i in range(18):
                ni = (i + 1) % 18
                bm_p.faces.new((prings[r_i][i], prings[r_i][ni], prings[r_i + 1][ni], prings[r_i + 1][i]))
        b_c = bm_p.verts.new((0.0, 0.0, -0.052))
        t_c = bm_p.verts.new((0.0, 0.0, 0.056))
        for i in range(18):
            ni = (i + 1) % 18
            bm_p.faces.new((prings[0][ni], prings[0][i], b_c))
            bm_p.faces.new((prings[-1][i], prings[-1][ni], t_c))
        m_p = bpy.data.meshes.new(f"SadaqahPouch_{suffix}_M")
        bm_p.to_mesh(m_p)
        bm_p.free()
        pouch = bpy.data.objects.new(f"SadaqahPouch_{suffix}", m_p)
        scene.collection.objects.link(pouch)
        pouch.data.materials.append(mat_pouch_cloth)
        _smooth_and_subsurf(pouch, levels=1)

        bpy.ops.mesh.primitive_torus_add(
            major_segments=24, minor_segments=10, major_radius=0.024, minor_radius=0.0045, location=(0.0, 0.0, 0.032)
        )
        cord = bpy.context.active_object
        cord.name = f"SadaqahDrawstring_{suffix}"
        cord.data.materials.append(mat_gold)
        cord.parent = pouch

        attach_to_bone(pouch, "mixamorig:RightHand", (0.0, 0.015, -0.025), (math.radians(82.0), 0.0, 0.0))

        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            # C2 quintic offering gesture with phase-delayed wrist settle & 3-bone cloak breeze (zero start/end snap!)
            give = _smoother01(t)
            give_lag = _smoother01((t - 0.08) / 0.92)
            wind = math.sin(t * math.pi * 2.0)
            wind_mag = wind * wind
            _set_bone_rot(arm_obj, "mixamorig:Spine", 3.0 + 4.0 * give, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine1", 5.0 + 7.0 * give, -2.0 * give, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", 2.0 + 3.5 * give, -3.0 * give, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", 7.0 + 4.5 * give_lag, -1.5 * give_lag, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightArm", -(24.0 + 16.0 * give), 0.0, 5.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -(60.0 - 12.0 * give), 0.0, 12.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightHand", -8.0 * give_lag, 0.0, 4.0 * give_lag, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", -(18.0 + 6.0 * give), 0.0, -8.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", -(74.0 + 4.0 * give_lag), 0.0, -24.0, f)
            _set_bone_rot(arm_obj, "CloakBack", 3.5 + 2.5 * give_lag + 1.5 * wind_mag, 0.0, 2.0 * wind, f)
            _set_bone_rot(arm_obj, "CloakLeft", 1.5 * wind_mag, 0.0, 2.0 * give_lag, f)
            _set_bone_rot(arm_obj, "CloakRight", 1.5 * wind_mag, 0.0, -2.0 * give_lag, f)

    elif pose_id == "perform_wudu":
        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            wash = math.sin(t * math.pi * 2.0)
            wash_mag = wash * wash
            # Distinct humble forward stoop over water basin with C∞ rhythmic washing (zero C0 V-snaps!)
            _set_bone_rot(arm_obj, "mixamorig:Spine", 10.0 + 3.0 * wash_mag, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine1", 10.0 + 4.0 * wash_mag, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", 6.0 + 2.0 * wash_mag, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", 20.0 + 4.0 * wash_mag, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", -(24.0 + 7.0 * wash), 0.0, -9.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightArm", -(24.0 - 7.0 * wash), 0.0, 9.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", -(58.0 + 10.0 * wash), 0.0, -18.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -(58.0 - 10.0 * wash), 0.0, 18.0, f)
            _set_bone_rot(arm_obj, "CloakBack", 4.0 + 1.5 * wash_mag, 0.0, 0.0, f)

    else:
        for f in frames:
            t = (f - 1) / max(1, end_f - 1)
            # C2 smooth raised-sine bow + spinal cascade & 3-bone cloak breeze
            bow_s = math.sin(t * math.pi)
            bow = bow_s * bow_s
            wind = math.sin(t * math.pi * 2.0)
            wind_mag = wind * wind
            _set_bone_rot(arm_obj, "mixamorig:Spine", 2.0 + 3.0 * bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine1", 4.0 + 8.0 * bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Spine2", 2.0 + 4.0 * bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:Head", 6.0 + 7.0 * bow, 0.0, 0.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftArm", -(10.0 + 2.5 * bow), 0.0, -4.0, f)
            _set_bone_rot(arm_obj, "mixamorig:LeftForeArm", -(28.0 + 3.0 * bow), 0.0, -10.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightArm", -(22.0 + 8.0 * bow), 0.0, 12.0, f)
            _set_bone_rot(arm_obj, "mixamorig:RightForeArm", -(78.0 + 10.0 * bow), 0.0, 28.0, f)
            _set_bone_rot(arm_obj, "CloakBack", 3.0 + 2.5 * bow + 1.5 * wind_mag, 0.0, 2.0 * wind, f)
            _set_bone_rot(arm_obj, "CloakLeft", 1.5 * wind_mag, 0.0, 2.0 * bow, f)
            _set_bone_rot(arm_obj, "CloakRight", 1.5 * wind_mag, 0.0, -2.0 * bow, f)

    _apply_bezier_smooth_curves(arm_obj)


# ---------------------------------------------------------------------------
# Public Entry Point: Spawn Pixar 3D Salafi Halal Character
# ---------------------------------------------------------------------------
def spawn_pixar_3d_character(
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
    archetype="elder_scholar",
    mixamo_clip_path=None,
    lantern_builder_fn=None,
    proc_seed=1,
    pbr_textures=None,
):
    """
    Spawns a continuous, Catmull-Clark subdivided, cloth-pleated Pixar/Bilal Hero 3.0 3D Muslim character
    bound to a 23-bone Mixamo-compatible Armature (`mixamorig:*`), strictly Salafi Halal
    (ZERO facial features, ZERO separated fingers), using real 2K Poly Haven cloth PBR maps when available.
    """
    # Deep jewel-toned Pixar cinema wardrobe palettes (Bisht/Cloak, Inner Thobe, Waist Sash)
    wardrobe_palettes = {
        "onyx": ((0.032, 0.038, 0.056), (0.68, 0.63, 0.54), (0.34, 0.14, 0.06)),
        "navy": ((0.026, 0.068, 0.160), (0.74, 0.69, 0.60), (0.48, 0.30, 0.10)),
        "mahogany": ((0.185, 0.048, 0.032), (0.76, 0.70, 0.58), (0.06, 0.14, 0.12)),
        "camel": ((0.240, 0.135, 0.062), (0.78, 0.72, 0.62), (0.14, 0.06, 0.04)),
        "emerald": ((0.024, 0.132, 0.088), (0.76, 0.72, 0.63), (0.46, 0.28, 0.09)),
        "sandstone": ((0.115, 0.062, 0.036), (0.68, 0.60, 0.48), (0.38, 0.22, 0.08)),
    }
    theme_key = str(bisht_theme or "navy").lower()
    if archetype == "traveler_hooded" and theme_key == "onyx":
        theme_key = "sandstone"
    elif archetype == "seeker_emerald" and theme_key == "onyx":
        theme_key = "emerald"
    bisht_rgb, thobe_rgb, sash_rgb = wardrobe_palettes.get(theme_key, wardrobe_palettes["navy"])

    headwear_style = "imamah_turban"
    if archetype == "traveler_hooded" or str(shawl_style or "").lower() == "desert_hood":
        headwear_style = "desert_hood"
    elif archetype == "seeker_emerald" or str(shawl_style or "").lower() == "kufi_seeker":
        headwear_style = "kufi_seeker"
    elif str(shawl_style or "").lower() == "shimagh_igal":
        headwear_style = "ghutrah_agal"
    else:
        headwear_style = "imamah_turban"

    pbr_map = pbr_textures if isinstance(pbr_textures, dict) else {}
    tex_linen = pbr_map.get("cloth_linen")
    tex_velvet = pbr_map.get("cloth_velvet") or tex_linen

    mat_thobe = _make_pixar_cloth_mat(
        f"PixarThobeMat_{suffix}",
        thobe_rgb,
        roughness=0.72,
        sheen=0.78,
        weave_scale=48.0,
        ao_darken=0.44,
        pbr_tex_spec=tex_linen,
        pbr_box_scale=4.2,
    )
    mat_bisht = _make_pixar_cloth_mat(
        f"PixarBishtMat_{suffix}",
        bisht_rgb,
        roughness=0.62,
        sheen=0.92,
        coat=0.05,
        weave_scale=42.0,
        ao_darken=0.36,
        pbr_tex_spec=tex_velvet,
        pbr_box_scale=3.8,
    )
    mat_sash = _make_pixar_cloth_mat(
        f"PixarSashMat_{suffix}",
        sash_rgb,
        roughness=0.68,
        sheen=0.78,
        weave_scale=52.0,
        ao_darken=0.40,
        pbr_tex_spec=tex_linen,
        pbr_box_scale=5.2,
    )
    if headwear_style == "desert_hood":
        mat_headwrap = mat_bisht
    elif headwear_style == "kufi_seeker":
        mat_headwrap = _make_pixar_cloth_mat(
            f"PixarKufiMat_{suffix}",
            (0.80, 0.76, 0.68),
            roughness=0.64,
            sheen=0.72,
            weave_scale=56.0,
            pbr_tex_spec=tex_linen,
            pbr_box_scale=6.0,
        )
    elif headwear_style == "ghutrah_agal":
        mat_headwrap = _make_pixar_cloth_mat(
            f"PixarGhutrahMat_{suffix}",
            (0.78, 0.73, 0.64),
            roughness=0.66,
            sheen=0.80,
            weave_scale=52.0,
            pbr_tex_spec=tex_linen,
            pbr_box_scale=5.4,
        )
    else:
        mat_headwrap = _make_pixar_cloth_mat(
            f"PixarImamahMat_{suffix}",
            (0.84, 0.79, 0.69),
            roughness=0.66,
            sheen=0.84,
            weave_scale=50.0,
            ao_darken=0.38,
            pbr_tex_spec=tex_linen,
            pbr_box_scale=5.6,
        )

    mat_zari = _make_zari_gold_mat(f"PixarZari_{suffix}", pal.get("gold", (0.88, 0.66, 0.22)))
    mat_skin = _make_stylized_halal_skin_mat(f"PixarHalalSkin_{suffix}", (0.36, 0.22, 0.14))
    mat_beard = _make_beard_hair_mat(
        f"PixarHalalBeard_{suffix}",
        (0.065, 0.055, 0.048),
        silver_flecks=(archetype == "elder_scholar"),
    )
    mat_agal = _make_pixar_cloth_mat(
        f"PixarAgalMat_{suffix}", (0.025, 0.027, 0.035), roughness=0.44, sheen=0.48, coat=0.16, weave_scale=64.0
    )
    mat_leather = _make_pixar_cloth_mat(
        f"PixarLeatherMat_{suffix}", (0.12, 0.065, 0.035), roughness=0.48, sheen=0.22, coat=0.22, weave_scale=36.0
    )

    is_seated = pose_id == "sit_read"
    arm_obj = _create_mixamo_armature(scene, f"PixarCharacterRig_{suffix}")

    _build_sculpted_thobe(scene, arm_obj, mat_thobe, mat_zari, is_seated=is_seated, seed=proc_seed)
    _build_sculpted_waist_sash(scene, arm_obj, mat_sash, mat_zari, is_seated=is_seated)
    _build_sculpted_bisht_cloak(
        scene,
        arm_obj,
        mat_bisht,
        mat_zari,
        is_seated=is_seated,
        has_gold_zari=(archetype != "traveler_hooded"),
        include_mantle=(headwear_style != "desert_hood"),
        seed=proc_seed,
    )
    _build_sculpted_arms(scene, arm_obj, mat_bisht, mat_thobe, mat_zari, mat_skin)
    _build_sculpted_head_and_headwear(
        scene,
        arm_obj,
        headwear_style=headwear_style,
        mat_skin=mat_skin,
        mat_beard=mat_beard,
        mat_headwrap=mat_headwrap,
        mat_agal=mat_agal,
        mat_gold=mat_zari,
        has_beard=(archetype == "elder_scholar"),
    )
    if not is_seated:
        _build_sculpted_sandals(scene, arm_obj, mat_leather)

    used_mixamo = False
    if mixamo_clip_path:
        arm_obj.location = root_loc
        arm_obj.rotation_euler = (0.0, 0.0, rot_z_rad)
        used_mixamo = try_apply_mixamo_animation(scene, arm_obj, mixamo_clip_path, frame_count)

    if not used_mixamo:
        _animate_pixar_skeleton(
            scene=scene,
            arm_obj=arm_obj,
            root_loc=root_loc,
            rot_z_rad=rot_z_rad,
            pose_id=pose_id,
            frame_count=frame_count,
            mat_gold=mat_zari,
            mat_wood=mat_wood,
            mat_page=mat_page,
            mat_bisht=mat_bisht,
            mat_lantern_glass=mat_lantern_glass,
            pal=pal,
            suffix=suffix,
            lantern_builder_fn=lantern_builder_fn,
        )

    return arm_obj
