"""Imágenes de revisión del lapicero (BD-084).

blender -b --factory-startup -P scripts/blender/pen_stills.py -- <carpeta> [armado|despiece|punta]
"""

import math
import os
import sys
import time

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pen_model as pm  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1 :]
out, shots = args[0], args[1:] or ["armado", "despiece", "punta"]


def studio():
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.eevee.taa_render_samples = 64
    scene.eevee.use_raytracing = True
    scene.view_settings.view_transform = "Standard"
    scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
    world = bpy.data.worlds.new("Estudio")
    scene.world = world
    world.use_nodes = True
    # Entorno en franjas claras y oscuras: es lo que dibuja los reflejos del metal y del plástico.
    tree = world.node_tree
    coord = tree.nodes.new("ShaderNodeTexCoord")
    axis = tree.nodes.new("ShaderNodeSeparateXYZ")
    bands = tree.nodes.new("ShaderNodeValToRGB")
    tree.links.new(coord.outputs["Generated"], axis.inputs[0])
    tree.links.new(axis.outputs["Z"], bands.inputs["Fac"])
    tree.links.new(bands.outputs["Color"], tree.nodes["Background"].inputs["Color"])
    stops = bands.color_ramp.elements
    stops[0].position, stops[0].color = 0.0, pm.hex_color("#8fa3d0")
    stops[1].position, stops[1].color = 1.0, pm.hex_color("#ffffff")
    for position, color in ((0.22, "#2c3a66"), (0.42, "#55679c"), (0.5, "#ffffff")):
        stops.new(position).color = pm.hex_color(color)
    # Fondo infinito: el piso sube en curva y no se ve el horizonte.
    curve = [(-60, 0), (14, 0)] + [(14 + 16 * math.sin(a), 16 - 16 * math.cos(a)) for a in (math.pi / 2 * i / 24 for i in range(1, 25))]
    curve.append((30, 70))
    verts = [(x, y, z) for y, z in curve for x in (-90, 90)]
    faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(curve) - 1)]
    floor = pm.mesh_object("Fondo", verts, faces, pm.solid("Fondo", "#eef3fd", 0.6), 0)
    return scene, floor


def area(location, target, size, power, color="#ffffff"):
    light = bpy.data.lights.new("Luz", "AREA")
    light.shape, light.size, light.size_y = "RECTANGLE", size[0], size[1]
    light.energy, light.color = power, pm.hex_color(color)[:3]
    obj = bpy.data.objects.new("Luz", light)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()


def camera(location, target, lens, fstop=None):
    data = bpy.data.cameras.new("Cámara")
    data.lens, data.clip_start = lens, 0.05
    obj = bpy.data.objects.new("Cámara", data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    if fstop:
        data.dof.use_dof = True
        data.dof.focus_distance = (Vector(target) - Vector(location)).length
        data.dof.aperture_fstop = fstop
    bpy.context.scene.camera = obj


for shot in shots:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene, floor = studio()
    parts = pm.build_pen()
    root = bpy.data.objects.new("Lapicero", None)
    bpy.context.collection.objects.link(root)
    for obj in parts.values():
        obj.parent = root
    root.location = (-7.1, 0, 2.2)
    # El clip mira a la cámara, del mismo lado que el logo.
    parts["salvapuntas"].rotation_euler.x = math.pi / 2
    center = (0, 0, 2.2)
    if shot == "armado":
        parts["salvapuntas"].location.x = -6.6
        root.location.x = -3.7
        camera((0, -27, 11), (0, 0, 1.9), 40)
    elif shot == "despiece":
        # Cada pieza en su fila, de arriba abajo en el orden del ensamble.
        rows = {"salvapuntas": 3.6, "tubo": 2.0, "logo": 2.0, "cono": 2.0, "pajilla": 0.4, "tinta": -1.2, "punta": 0.4, "tapon": 2.0}
        shift = {"cono": -1.3, "punta": -1.5, "tapon": 1.5, "salvapuntas": 1.0}
        for key, obj in parts.items():
            obj.location = (shift.get(key, 0), 0, rows[key])
        root.location.z = 2.6
        floor.location.z = -2.5
        center = (0, 0, 3.8)
        camera((0, -30, 7), center, 48)
    else:
        parts["salvapuntas"].hide_render = True
        for child in parts["salvapuntas"].children:
            child.hide_render = True
        root.location.x = 0
        camera((-0.6, -5.2, 3.6), (1.25, 0, 2.15), 60, 4)
    area((-6, -10, 14), center, (14, 3), 700)
    area((8, 9, 10), center, (16, 2), 500)
    area((0, -14, 3), center, (18, 1.2), 160)
    scene.render.filepath = os.path.join(out, f"lapicero-{shot}.png")
    start = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"TIEMPO {shot} {time.time() - start:.1f}s")

# Ritmo real de una animación: tres cuadros seguidos a la calidad prevista (32 muestras).
if "ritmo" in os.environ.get("BOLIK_MEDIR", ""):
    scene.eevee.taa_render_samples = 32
    for frame in range(1, 4):
        scene.frame_set(frame)
        root.rotation_euler.x = frame * 0.05
        scene.render.filepath = os.path.join(bpy.app.tempdir, "ritmo.png")
        start = time.time()
        bpy.ops.render.render(write_still=True)
        print(f"TIEMPO cuadro {frame} {time.time() - start:.1f}s")
