"""Piezas de construcción de la fábrica del video (BD-084): cajas, cilindros, granulado, letreros."""

import math
import os
import random

import addon_utils
import bmesh
import bpy
import pen_model as pm
from mathutils import Matrix, Vector

ASSETS = os.environ.get("BOLIK_ASSETS", "C:/Develop/bolik-video")


# ── Materiales ──────────────────────────────────────────────────────────────


def glow(name, color, strength=1.0):
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = pm.hex_color(color)
    bsdf.inputs["Emission Color"].default_value = pm.hex_color(color)
    bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def steel():
    return pm.solid("Acero", "#aab6cb", 0.3, 0.85)


def navy():
    return pm.solid("Pintura navy", "#13235c", 0.35, coat=0.3)


def blue():
    return pm.solid("Pintura azul", "#1d3fce", 0.35, coat=0.3)


def yellow():
    return pm.solid("Pintura amarilla", "#ffc72c", 0.35, coat=0.3)


def rubber():
    return pm.solid("Hule", "#1a2036", 0.7)


def white():
    return pm.solid("Blanco", "#f2f5fc", 0.45)


def glass():
    return pm.tinted("Vidrio", "#f3f8ff", "#dbe8ff", density=0.02, roughness=0.05, edge=0.18)


# ── Formas ──────────────────────────────────────────────────────────────────


def _finish(name, bm, material, bevel=0.0, smooth=35):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.shade_smooth()
    mesh.set_sharp_from_angle(angle=math.radians(smooth))
    if bevel:
        mod = obj.modifiers.new("Bordes", "BEVEL")
        mod.width, mod.segments = bevel, 2
        mod.limit_method = "ANGLE"
    return obj


def empty(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    return obj


def box(name, size, loc, material, bevel=0.12):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*size, 1)))
    obj = _finish(name, bm, material, bevel)
    obj.location = loc
    return obj


def cyl(name, radius, height, loc, material, axis="Z", bevel=0.08, radius2=None):
    bm = bmesh.new()
    turn = {"Z": Matrix(), "X": Matrix.Rotation(math.pi / 2, 4, "Y"), "Y": Matrix.Rotation(math.pi / 2, 4, "X")}[axis]
    bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=radius,
                          radius2=radius if radius2 is None else radius2, depth=height, matrix=turn)
    obj = _finish(name, bm, material, bevel)
    obj.location = loc
    return obj


def upright(obj, loc):
    """Pone de pie una pieza torneada: su eje X pasa a ser Z."""
    obj.rotation_euler = (0, -math.pi / 2, 0)
    obj.location = loc
    return obj


def shell(name, radius, height, loc, material, radius2=None):
    """Pared de cilindro o cono sin tapas (tolvas, tanques, tubos de vidrio), sobre Z."""
    top = radius if radius2 is None else radius2
    return upright(pm.lathe(name, [(0, radius), (height, top)], material, segments=64), loc)


def pipe(name, points, radius, material, smooth=True):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = "3D", radius, 6
    curve.resolution_u = 12
    spline = curve.splines.new("BEZIER" if smooth else "POLY")
    pts = spline.bezier_points if smooth else spline.points
    pts.add(len(points) - 1)
    for p, co in zip(pts, points):
        if smooth:
            p.co, p.handle_left_type, p.handle_right_type = co, "AUTO", "AUTO"
        else:
            p.co = (*co, 1)
    curve.materials.append(material)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    return obj


def sample_path(points, count):
    """La misma curva de `pipe`, en `count` puntos a distancias iguales."""
    probe = pipe("sonda", points, 0, steel())
    probe.data.resolution_u = 48
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(probe.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    raw = [v.co.copy() for v in mesh.vertices]
    bpy.data.objects.remove(probe)
    marks = [0.0]
    for a, b in zip(raw, raw[1:]):
        marks.append(marks[-1] + (b - a).length)
    out, k = [], 0
    for i in range(count):
        want = marks[-1] * i / (count - 1)
        while k < len(marks) - 2 and marks[k + 1] < want:
            k += 1
        span = marks[k + 1] - marks[k] or 1
        out.append(raw[k].lerp(raw[k + 1], (want - marks[k]) / span))
    return out


def beads(name, positions, radius, material, seed=1):
    """Muchos granos en una sola malla: rápido de dibujar."""
    rnd = random.Random(seed)
    bm = bmesh.new()
    for p in positions:
        flat = Matrix.Diagonal((1, 1, rnd.uniform(0.65, 0.9), 1))
        turn = Matrix.Rotation(rnd.uniform(0, 3), 4, "X") @ Matrix.Rotation(rnd.uniform(0, 3), 4, "Y")
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=radius * rnd.uniform(0.85, 1.1),
                                   matrix=Matrix.Translation(p) @ turn @ flat)
    return _finish(name, bm, material, smooth=180)


def heap(radius, height, bead, seed=1, density=1.0):
    """Posiciones de la superficie de un montón de granos (domo)."""
    rnd = random.Random(seed)
    count = int(density * 1.7 * (radius / bead) ** 2)
    spots = []
    for i in range(count):
        r, a = radius * math.sqrt((i + 0.5) / count), i * 2.399963
        z = height * (1 - (r / radius) ** 2) + rnd.uniform(-0.3, 0.3) * bead
        spots.append((r * math.cos(a), r * math.sin(a), z))
    return spots


def wordmark(width, loc, material, rot=(math.pi / 2, 0, 0), depth=0.0):
    """Logotipo oficial BOLIK® (el de components/brand/logo.tsx), centrado en `loc`."""
    source = bpy.data.meshes.get("BOLIK")
    if not source:
        addon_utils.enable("io_curve_svg")
        before = set(bpy.data.objects)
        bpy.ops.import_curve.svg(filepath=os.path.join(ASSETS, "bolik.svg"))
        curves = [o for o in bpy.data.objects if o not in before]
        for c in curves:
            c.data.dimensions, c.data.fill_mode = "2D", "BOTH"
        bpy.context.view_layer.update()
        graph = bpy.context.evaluated_depsgraph_get()
        bm = bmesh.new()
        for c in curves:
            part = bpy.data.meshes.new_from_object(c.evaluated_get(graph))
            part.transform(c.matrix_world)
            bm.from_mesh(part)
            bpy.data.objects.remove(c)
        xs, ys = [v.co.x for v in bm.verts], [v.co.y for v in bm.verts]
        size = max(xs) - min(xs)
        mid = Vector(((max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2, 0))
        for v in bm.verts:
            v.co = (v.co - mid) / size
        source = bpy.data.meshes.new("BOLIK")
        bm.to_mesh(source)
        bm.free()
        source.use_fake_user = True
    mesh = source.copy()
    mesh.materials.clear()
    mesh.materials.append(material)
    for poly in mesh.polygons:
        poly.material_index = 0
    obj = bpy.data.objects.new("Logo BOLIK", mesh)
    bpy.context.collection.objects.link(obj)
    obj.location, obj.rotation_euler, obj.scale = loc, rot, (width, width, width)
    if depth:
        obj.modifiers.new("Relieve", "SOLIDIFY").thickness = depth / width
    return obj


def photo_face(name, corners, uvs, material, cuts=16):
    """Cara plana con la foto enderezada: `uvs` son las esquinas en la foto (0–1, y hacia abajo)."""

    def mix(quad, s, t):
        a, b, c, d = (Vector(p) for p in quad)  # sup-izq, sup-der, inf-der, inf-izq
        return a.lerp(b, s).lerp(d.lerp(c, s), t)

    n = cuts + 1
    verts = [mix(corners, i / cuts, j / cuts) for j in range(n) for i in range(n)]
    coords = [mix(uvs, i / cuts, j / cuts) for j in range(n) for i in range(n)]
    faces = [(j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1) for j in range(cuts) for i in range(cuts)]
    obj = pm.mesh_object(name, verts, faces, material, 0)
    layer = obj.data.uv_layers.new()
    for loop in obj.data.loops:
        u, v = coords[loop.vertex_index]
        layer.data[loop.index].uv = (u, 1 - v)
    return obj


def screw(radius, core, length, pitch, material):
    """Tornillo de inyección sobre X, desde x = 0."""
    body = pm.lathe("Tornillo", [(0, 0), (0, core), (length, core), (length + 1.2, 0)], material, segments=40)
    steps = int(length / pitch * 32)
    verts, faces = [], []
    for i in range(steps + 1):
        a, x = 2 * math.pi * i / 32, length * i / steps
        for r, dx in ((core * 0.95, -0.16), (radius, -0.09), (radius, 0.09), (core * 0.95, 0.16)):
            verts.append((x + dx, r * math.cos(a), r * math.sin(a)))
    for i in range(steps):
        faces += [(4 * i + k, 4 * i + k + 1, 4 * i + k + 5, 4 * i + k + 4) for k in range(3)]
    pm.mesh_object("Rosca", verts, faces, material, 50).parent = body
    return body


def half_shell(name, x0, x1, inner, outer, loc, material):
    """Media camisa (corte transversal): solo la mitad del fondo, para ver el interior."""
    verts, faces, n = [], [], 32
    for x in (x0, x1):
        for r in (inner, outer):
            verts += [(x, r * math.sin(math.pi * k / n), r * math.cos(math.pi * k / n)) for k in range(n + 1)]
    m = n + 1
    for k in range(n):
        faces += [(k, k + 1, 2 * m + k + 1, 2 * m + k), (m + k + 1, m + k, 3 * m + k, 3 * m + k + 1),
                  (k + 1, k, m + k, m + k + 1), (2 * m + k, 2 * m + k + 1, 3 * m + k + 1, 3 * m + k)]
    faces += [(k, m + k, 3 * m + k, 2 * m + k) for k in (0, n)]
    obj = pm.mesh_object(name, verts, faces, material, 35)
    obj.location = loc
    return obj


# ── Animación ───────────────────────────────────────────────────────────────


def key(obj, frame, loc=None, rot=None, scale=None):
    for path, value in (("location", loc), ("rotation_euler", rot), ("scale", scale)):
        if value is not None:
            setattr(obj, path, value)
            obj.keyframe_insert(path, frame=frame)
    return obj


def visible(items, frame, state):
    for item in items:
        item.hide_render = not state
        item.keyframe_insert("hide_render", frame=frame)


def show(obj, start, end):
    """El objeto (y sus hijos) solo se ve en [inicio, fin)."""
    items = [obj, *obj.children_recursive]
    visible(items, -1, False)
    visible(items, start, True)
    visible(items, end, False)


def linear(obj, path=None, since=None):
    for curve in obj.animation_data.action.fcurves:
        if path is None or curve.data_path == path:
            for point in curve.keyframe_points:
                if since is None or point.co.x >= since:
                    point.interpolation = "LINEAR"
    return obj


def spin(obj, start, end, turns, index=0):
    """Giro continuo a velocidad constante."""
    base = obj.rotation_euler[index]
    for frame, value in ((start, base), (end, base + turns * 2 * math.pi)):
        obj.rotation_euler[index] = value
        obj.keyframe_insert("rotation_euler", index=index, frame=frame)
    linear(obj, "rotation_euler")
