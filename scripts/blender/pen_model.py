"""Bolik Ultra azul en 3D (BD-084): piezas medidas sobre las fotos de producto.

Unidades: 1 = 1 cm. El lapicero va sobre X, con la punta en x = 0 y el tapón en x = 14.3.
Cada función crea una pieza y la devuelve como objeto, para poder animarlas por separado.
"""

import math
import os

import bpy

SEGMENTS = 96
FONTS = ("ARLRDBD.TTF", "VAGRounded.ttf", "segoeuib.ttf", "arialbd.ttf")


def hex_color(value):
    """Color sRGB «#rrggbb» en el espacio lineal de Blender."""
    channels = [int(value[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels) + (1,)


# ── Materiales ──────────────────────────────────────────────────────────────


def solid(name, color, roughness=0.3, metallic=0.0, coat=0.0):
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = hex_color(color)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Coat Weight"].default_value = coat
    return mat


def tinted(name, tint, body, density=0.3, roughness=0.12, edge=0.5):
    """Plástico translúcido: filtro de color + algo de cuerpo + brillo de Fresnel."""
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    # Mezcla ordenada: el modo tramado deja grano, que además engorda el video.
    mat.surface_render_method = "BLENDED"
    tree = mat.node_tree
    tree.nodes.clear()
    new, link = tree.nodes.new, tree.links.new
    out = new("ShaderNodeOutputMaterial")
    clear = new("ShaderNodeBsdfTransparent")
    clear.inputs["Color"].default_value = hex_color(tint)
    # Emisión suave en vez de difuso: imita la luz que viaja dentro del plástico (sin sombra propia).
    plastic = new("ShaderNodeEmission")
    plastic.inputs["Strength"].default_value = 1.0
    plastic.inputs["Color"].default_value = hex_color(body)
    facing = new("ShaderNodeLayerWeight")
    facing.inputs["Blend"].default_value = 0.35
    # Más material atravesado en los bordes = color más denso, como en la foto.
    amount = new("ShaderNodeMapRange")
    amount.inputs["To Min"].default_value = density
    amount.inputs["To Max"].default_value = min(1, density + edge)
    link(facing.outputs["Facing"], amount.inputs["Value"])
    inner = new("ShaderNodeMixShader")
    link(amount.outputs["Result"], inner.inputs["Fac"])
    link(clear.outputs[0], inner.inputs[1])
    link(plastic.outputs[0], inner.inputs[2])
    gloss = new("ShaderNodeBsdfGlossy")
    gloss.inputs["Roughness"].default_value = roughness
    fresnel = new("ShaderNodeFresnel")
    fresnel.inputs["IOR"].default_value = 1.33
    # Sin brillo en las caras vistas desde dentro: ahí el Fresnel refleja todo y agrisa el color.
    side = new("ShaderNodeNewGeometry")
    front = new("ShaderNodeMath")
    front.operation, front.inputs[0].default_value = "SUBTRACT", 1
    link(side.outputs["Backfacing"], front.inputs[1])
    shine = new("ShaderNodeMath")
    shine.operation = "MULTIPLY"
    link(fresnel.outputs[0], shine.inputs[0])
    link(front.outputs[0], shine.inputs[1])
    outer = new("ShaderNodeMixShader")
    link(shine.outputs[0], outer.inputs["Fac"])
    link(inner.outputs[0], outer.inputs[1])
    link(gloss.outputs[0], outer.inputs[2])
    link(outer.outputs[0], out.inputs["Surface"])
    return mat


def barrel_material():
    return tinted("Tubo azul", "#6fd0ff", "#0070ee", density=0.12, roughness=0.08)


def cone_material():
    return tinted("Cono azul", "#7fd6f7", "#129ae0", density=0.2, roughness=0.15)


def cap_material():
    return solid("Plástico azul", "#0a68d6", roughness=0.24, coat=0.3)


def brass_material():
    return solid("Latón", "#f3c163", roughness=0.27, metallic=0.75)


def ink_material():
    return solid("Tinta", "#060d3a", roughness=0.25, coat=0.5)


def silver_material():
    return solid("Plata", "#e6ebf2", roughness=0.28, metallic=0.75)


# ── Geometría ───────────────────────────────────────────────────────────────


def mesh_object(name, verts, faces, material, smooth_angle=35):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.validate()
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    mesh.shade_smooth()
    if smooth_angle:
        mesh.set_sharp_from_angle(angle=math.radians(smooth_angle))
    return obj


def lathe(name, profile, material, shape=None, segments=SEGMENTS, smooth_angle=35):
    """Revoluciona [(x, radio)…] sobre X. `shape(x, ángulo, radio)` deforma la sección."""
    verts, faces = [], []
    for x, r in profile:
        for s in range(segments):
            a = 2 * math.pi * s / segments
            radius = shape(x, a, r) if shape and r > 0 else r
            verts.append((x, radius * math.cos(a), radius * math.sin(a)))
    for i in range(len(profile) - 1):
        for s in range(segments):
            t = (s + 1) % segments
            a, b = i * segments, (i + 1) * segments
            faces.append((a + s, a + t, b + t, b + s))
    obj = mesh_object(name, verts, faces, material, smooth_angle)
    # Los polos (radio 0) son vértices repetidos: se funden.
    import bmesh

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()
    return obj


def ramp(value, start, end):
    t = max(0.0, min(1.0, (value - start) / (end - start)))
    return t * t * (3 - 2 * t)


def make_barrel():
    """Tubo inyectado: agarre con anillos y estrías a lo largo del resto."""
    grip_start, grip_end, end = 1.9, 4.4, 12.55
    profile = [(1.53, 0.30), (1.53, 0.375), (1.6, 0.395), (1.88, 0.405)]
    rings, steps = 24, 8
    for i in range(rings * steps + 1):
        x = grip_start + (grip_end - grip_start) * i / (rings * steps)
        profile.append((x, 0.403 + 0.013 * abs(math.sin(math.pi * i / steps)) ** 0.6))
    profile += [(4.4 + (end - 4.4) * i / 40, 0.41) for i in range(1, 41)]
    # Pared interior: da los reflejos paralelos que se ven en la foto.
    profile += [(end, 0.33)] + [(end - (end - 1.53) * i / 40, 0.31) for i in range(1, 41)]

    def flutes(x, a, r):
        depth = 0.02 * ramp(x, 4.45, 5.3) * (1 - ramp(x, 12.0, 12.45))
        return r - depth * (0.5 + 0.5 * math.cos(8 * a)) ** 3

    return lathe("Tubo", profile, barrel_material(), flutes)


def make_cone():
    """Cono translúcido con sus tres escalones."""
    profile = [(0.44, 0.10), (0.44, 0.152), (0.47, 0.165), (0.86, 0.225), (0.88, 0.232),
               (1.05, 0.262), (1.07, 0.282), (1.12, 0.296)]
    for i in range(1, 6):
        x = 1.12 + 0.07 * i
        profile += [(x - 0.012, 0.296 + 0.012 * i), (x, 0.301 + 0.012 * i)]
    profile += [(1.53, 0.368), (1.56, 0.372), (1.56, 0.30), (1.9, 0.29), (1.9, 0.14), (0.6, 0.12), (0.44, 0.10)]
    return lathe("Cono", profile, cone_material(), smooth_angle=25)


def make_tip():
    """Punta de latón: portabola, cono, cuello y espiga que entra a la pajilla."""
    profile = [(0.022, 0.030), (0.03, 0.040), (0.05, 0.043), (0.13, 0.047), (0.145, 0.058),
               (0.32, 0.112), (0.33, 0.118), (0.46, 0.12), (0.47, 0.098), (1.0, 0.098), (1.0, 0.0)]
    body = lathe("Punta", profile, brass_material(), smooth_angle=20)
    ball_profile = [(0.036 - 0.036 * math.cos(math.pi * i / 16), 0.036 * math.sin(math.pi * i / 16)) for i in range(17)]
    ball = lathe("Bolita", ball_profile, solid("Tungsteno", "#c9ccd2", 0.08, 1), segments=48)
    ball.parent = body
    return body


def make_refill():
    """Pajilla translúcida y, aparte, la columna de tinta (para llenarla en la animación)."""
    straw = lathe(
        "Pajilla",
        [(0.6, 0.11), (0.6, 0.145), (11.8, 0.145), (11.8, 0.11), (0.6, 0.11)],
        tinted("Pajilla clara", "#eef4fb", "#dfe8f3", density=0.02, edge=0.12),
    )
    ink = lathe("Columna de tinta", [(0.98, 0), (0.98, 0.128), (11.6, 0.128), (11.6, 0)], ink_material())
    return straw, ink


def make_plug():
    """Tapón trasero opaco, con la espiga que entra al tubo."""
    profile = [(11.95, 0), (11.95, 0.285), (12.0, 0.3), (12.55, 0.305), (12.55, 0.398), (12.58, 0.408),
               (13.2, 0.39), (14.2, 0.35), (14.26, 0.338), (14.3, 0.31), (14.3, 0.0)]
    return lathe("Tapón", profile, cap_material(), smooth_angle=30)


def make_cap():
    """Salvapuntas en su posición puesta: cierra en x = −0.35 y la boca queda en x = 3.85."""
    x0, length = -0.35, 4.2
    outer = [(0.0, 0.0), (0.0, 0.36), (0.03, 0.40), (0.09, 0.425)]
    outer += [(0.09 + (3.93 - 0.09) * i / 30, 0.425 + 0.075 * (i / 30) ** 0.8) for i in range(1, 31)]
    outer += [(3.95, 0.52), (3.98, 0.53), (4.17, 0.533), (length, 0.525)]
    inner = [(length, 0.45), (2.0, 0.425), (0.3, 0.36), (0.3, 0.0)]

    def grooves(x, a, r):
        local = x - x0
        if r < 0.4 or local > 3.93:
            return r
        depth = 0.035 * (1 - ramp(local, 3.5, 3.85))
        return r - depth * (0.5 + 0.5 * math.cos(6 * a + math.pi)) ** 4

    cap = lathe("Salvapuntas", [(x + x0, r) for x, r in outer + inner], cap_material(), grooves)
    clip = make_clip(x0)
    clip.parent = cap
    return cap


def make_clip(x0):
    """Clip plano que nace en la tapa y sale 1.9 cm de la boca."""
    stations = 24
    verts, faces = [], []
    for i in range(stations + 1):
        t = i / stations
        x = x0 + 0.05 + 6.05 * t
        half = 0.21 - 0.03 * t
        low = 0.40 + 0.075 * min(1, t * 1.6) + 0.02 * t
        top = low + 0.13 - 0.03 * t
        verts += [(x, -half, low), (x, half, low), (x, half, top), (x, -half, top)]
    for i in range(stations):
        a, b = 4 * i, 4 * (i + 1)
        faces += [(a + k, a + (k + 1) % 4, b + (k + 1) % 4, b + k) for k in range(4)]
    faces += [(3, 2, 1, 0), tuple(4 * stations + k for k in range(4))]
    clip = mesh_object("Clip", verts, faces, cap_material())
    bevel = clip.modifiers.new("Bordes", "BEVEL")
    bevel.width, bevel.segments = 0.03, 4
    return clip


def make_logo(radius=0.4125, start=8.45):
    """«ultra» y su marca, en plata, curvados sobre el tubo (van mirando a −Y)."""
    folder = os.path.join(os.environ.get("WINDIR", "C:/Windows"), "Fonts")
    font = next((os.path.join(folder, f) for f in FONTS if os.path.exists(os.path.join(folder, f))), None)
    curve = bpy.data.curves.new("ultra", "FONT")
    curve.body = "ultra"
    if font:
        curve.font = bpy.data.fonts.load(font, check_existing=True)
    curve.size, curve.shear, curve.resolution_u = 0.44, 0.12, 6
    text = bpy.data.objects.new("ultra", curve)
    bpy.context.collection.objects.link(text)
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(text.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    width = max(v.co.x for v in mesh.vertices)
    verts = [(v.co.x, v.co.y) for v in mesh.vertices]
    faces = [tuple(p.vertices) for p in mesh.polygons]
    bpy.data.objects.remove(text)
    # Marca de verificación: dos trazos que se afinan.
    n = len(verts)
    g = width + 0.07
    verts += [(g, 0.15), (g + 0.06, 0.16), (g + 0.11, 0.06), (g + 0.34, 0.36), (g + 0.36, 0.35), (g + 0.13, -0.02), (g + 0.08, -0.02)]
    faces += [(n, n + 6, n + 2, n + 1), (n + 6, n + 5, n + 2), (n + 2, n + 5, n + 4, n + 3)]

    def wrap(u, v):
        a = (v - 0.14) / radius
        return (start + u, -radius * math.cos(a), radius * math.sin(a))

    logo = mesh_object("Logo ultra", [(u, v, 0) for u, v in verts], faces, silver_material(), 0)
    # Cortes horizontales antes de curvar: una cara alta y plana se hundiría en el tubo («l» → «!»).
    import bmesh

    bm = bmesh.new()
    bm.from_mesh(logo.data)
    for k in range(-8, 28):
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, k * 0.02 + 0.001, 0), plane_no=(0, 1, 0))
    for vert in bm.verts:
        vert.co = wrap(vert.co.x, vert.co.y)
    bm.to_mesh(logo.data)
    bm.free()
    return logo


def build_pen():
    """Todas las piezas en su lugar. Devuelve un diccionario con cada una."""
    straw, ink = make_refill()
    return {
        "tubo": make_barrel(),
        "cono": make_cone(),
        "punta": make_tip(),
        "pajilla": straw,
        "tinta": ink,
        "tapon": make_plug(),
        "salvapuntas": make_cap(),
        "logo": make_logo(),
    }
