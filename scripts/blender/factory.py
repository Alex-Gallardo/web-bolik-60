"""«Así nace un Bolik»: la fábrica completa en una sola toma de 36 s (BD-084).

blender -b --factory-startup -P scripts/blender/factory.py -- [opciones]
  --formato 16x9|4x5   --calidad borrador|final   --cuadros 0,60,120 | --rango 0-1079[:paso]
  --salida <carpeta>   --blend <archivo.blend>

La toma avanza sobre X: bodega (0) → mezcla e inyectado (76) → molde (105) → decorado (125) →
mina (150) → ensamble (185) → líneas (216) → escritura y caja (250). 1 unidad = 1 cm.

Hecho con Blender 4.5 (EEVEE Next). Lee dos archivos de la carpeta BOLIK_ASSETS (por defecto
C:/Develop/bolik-video, fuera del repo): bolik.svg (el logo en curvas simples) y caja.jpg (el
frente de la caja de 12, de las fotos de producto). Sin --salida, los cuadros van a
<BOLIK_ASSETS>/cuadros/<formato>-<calidad>. Con --rango se saltan los que ya existen, así que un
render interrumpido se retoma.

De cuadros a MP4, en dos pasadas (la primera con «-pass 1 -f null NUL», sin archivo de salida):
  ffmpeg -framerate 30 -i %04d.jpg
    -vf hqdn3d=1:1:2:2,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p
    -c:v libx264 -preset slow -profile:v high -level:v 4.0 -refs 4 -g 60 -an -pass 2
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv
    -b:v 1250k -maxrate 2600k -bufsize 3500k   (4x5: 610k, 1300k y 1800k)
    -movflags +faststart fabricacion-lapicero.mp4   (4x5: fabricacion-lapicero-vertical.mp4)
El póster, fabricacion-lapicero.jpg, es el cuadro 1079 de 16x9. Con los tres en una carpeta:
pnpm media:samples <carpeta>.
"""

import argparse
import math
import os
import random
import sys
import time

import bpy
from mathutils import Euler, Matrix, Vector

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import factory_kit as kit  # noqa: E402
import pen_model as pm  # noqa: E402
from factory_kit import box, cyl, empty, key, linear, pipe, shell, show, spin, upright, visible  # noqa: E402

FPS, LAST = 30, 1079
END = LAST + 2
PI = math.pi

parser = argparse.ArgumentParser()
parser.add_argument("--formato", default="16x9", choices=["16x9", "4x5"])
parser.add_argument("--calidad", default="borrador", choices=["borrador", "final"])
parser.add_argument("--cuadros")
parser.add_argument("--rango")
parser.add_argument("--salida")
parser.add_argument("--blend")
parser.add_argument("--muestras", type=int)
opts = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
if not opts.salida:
    opts.salida = os.path.join(kit.ASSETS, "cuadros", f"{opts.formato}-{opts.calidad}")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rnd = random.Random(66)


# ── Escenario ───────────────────────────────────────────────────────────────


def stage():
    box("Piso", (420, 120, 1), (130, 20, -0.5), pm.solid("Piso", "#2b3f86", 0.32), 0)
    box("Muro", (420, 1, 90), (130, 34, 45), pm.solid("Muro", "#3553b8", 0.6), 0)
    panel = kit.glow("Panel de luz", "#dfe9ff", 0.75)
    for x, w in ((14, 40), (76, 30), (107, 24), (136, 26), (166, 26), (196, 26), (227, 26), (258, 28)):
        box("Marco", (w + 1.6, 0.8, 27.6), (x, 33.4, 17), kit.navy(), 0.3)
        box("Panel", (w, 0.6, 26), (x, 33, 17), panel, 0.2)
    for x in range(-24, 300, 31):
        box("Columna", (2.4, 2.4, 60), (x + 0.5, 30, 30), kit.navy(), 0.3)
        box("Franja", (2.6, 2.6, 1.2), (x + 0.5, 30, 5), kit.yellow(), 0.2)
    for z, r, mat in ((38, 1.1, kit.steel()), (41.5, 0.7, kit.yellow()), (44, 0.9, kit.blue())):
        cyl("Tubería", r, 400, (130, 28, z), mat, "X", 0)
    kit.wordmark(24, (14, 32.4, 23), kit.blue(), depth=0.5)
    kit.wordmark(15, (227, 32.4, 25), kit.blue(), depth=0.4)


def lights():
    world = bpy.data.worlds.new("Fábrica")
    scene.world = world
    world.use_nodes = True
    back = world.node_tree.nodes["Background"]
    back.inputs["Color"].default_value = pm.hex_color("#b9c9f5")
    back.inputs["Strength"].default_value = 0.45

    def area(loc, target, size, power, color, shadow):
        data = bpy.data.lights.new("Luz", "AREA")
        data.shape, data.size, data.size_y = "RECTANGLE", *size
        data.energy, data.color = power, pm.hex_color(color)[:3]
        # Alcance corto y sombra solo en la luz principal: un tercio del tiempo con la misma imagen.
        data.use_custom_distance, data.cutoff_distance = True, 50
        data.use_shadow, data.shadow_maximum_resolution = shadow, 0.03
        obj = bpy.data.objects.new("Luz", data)
        bpy.context.collection.objects.link(obj)
        obj.location = loc
        obj.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    for x in range(0, 280, 34):
        area((x - 5, -20, 34), (x, 0, 9), (24, 7), 6500, "#fff6e6", True)
        area((x + 8, 18, 36), (x, 2, 10), (22, 3), 3800, "#cfdcff", False)


def conveyor(x0, x1, y, z, width, start, end, speed):
    """Banda transportadora con marcas que avanzan."""
    mid, length, half = (x0 + x1) / 2, x1 - x0, width / 2
    box("Banda", (length, width, 0.5), (mid, y, z - 0.25), kit.rubber(), 0.2)
    for side in (-half - 0.25, half + 0.25):
        box("Riel", (length, 0.4, 1.1), (mid, y + side, z - 0.3), kit.steel(), 0.1)
    for i in range(int(length / 14) + 1):
        box("Pata", (0.9, width - 0.6, z - 1), (x0 + 2 + i * 14, y, (z - 1) / 2), kit.navy(), 0.1)
    travel = speed * (end - start)
    verts, faces = [], []
    # Solo se ven sobre la banda: el ciclo de 5 cm hace que el avance parezca infinito.
    for i in range(int(length / 5) - 1):
        k = len(verts)
        verts += [(5 * i + dx, dy, 0) for dx, dy in ((0, -half), (0.5, -half), (0.5, half), (0, half))]
        faces.append((k, k + 1, k + 2, k + 3))
    marks = pm.mesh_object("Marcas", verts, faces, pm.solid("Marcas", "#33406b", 0.6), 0)
    laps, period = travel / 5, 5 / speed
    for lap in range(math.ceil(laps)):
        f = start + lap * period
        key(marks, f, loc=(x0 + 0.2, y, z + 0.012))
        key(marks, f + period - 0.01, loc=(x0 + 5.2, y, z + 0.012))
    linear(marks)


def suction(target, x_local, start, attach, release, gone, z_top):
    """Ventosa que baja, toma la pieza, la acompaña y se retira."""
    arm = empty("Ventosa")
    for part in (cyl("Copa", 0.55, 0.5, (0, 0, 0.25), kit.rubber(), radius2=0.25),
                 cyl("Vástago", 0.2, 26, (0, 0, 13.4), kit.steel(), bevel=0),
                 cyl("Cuerpo", 0.6, 3, (0, 0, 4), kit.yellow())):
        part.parent = arm

    def at(frame, extra=0.0):
        scene.frame_set(frame)
        p = target.matrix_world.translation
        return (p.x + x_local, p.y, p.z + z_top + extra)

    track = [(start, at(attach, 9))] + [(f, at(f)) for f in range(attach, release + 1, 3)] + [(gone, at(release, 9))]
    for f, loc in track:
        key(arm, f, loc=loc)
    show(arm, start, gone)


# ── 1. Bodega (0–180) ───────────────────────────────────────────────────────

SACK_TOP = Vector((38, 0, 11.4))
DROP = Vector((76, 0, 33))


def sack(x, y, material, seed):
    def folds(h, a, r):
        return r * (1 + 0.03 * math.sin(5 * a + h) + 0.02 * math.sin(11 * a))

    outline = [(0, 0), (0, 4.0), (0.5, 4.7), (3, 5.1), (6, 4.9), (8.6, 4.5), (9.4, 4.75), (9.4, 4.4), (8.4, 4.2)]
    upright(pm.lathe("Saco", outline, pm.solid("Saco", "#e9edf6", 0.75), folds, smooth_angle=60), (x, y, 1.2))
    upright(pm.lathe("Franja del saco", [(3.0, 5.16), (6.0, 4.97)], kit.blue(), folds), (x, y, 1.2))
    kit.wordmark(5.2, (x, y - 5.45, 5.8), kit.white())
    pile = kit.beads("Granulado", kit.heap(4.25, 1.5, 0.34, seed, 1.5), 0.34, material, seed)
    pile.location = (x, y, 9.4)


def warehouse():
    box("Tarima", (62, 16, 1.2), (18, 1, 0.6), pm.solid("Madera", "#c99a5b", 0.6), 0.15)
    # Puntas de latón en su bandeja.
    box("Bandeja", (11, 8, 0.6), (-6, -1, 5.6), kit.steel(), 0.2)
    box("Base", (9, 6, 4.2), (-6, -1, 3.2), kit.navy(), 0.3)
    tip = pm.make_tip()
    ball = tip.children[0]
    for i in range(9):
        for j in range(6):
            for src in (tip, ball):
                copy = bpy.data.objects.new("Punta en bandeja", src.data)
                bpy.context.collection.objects.link(copy)
                copy.location = (-10 + i, -3.6 + j, 7.0)
                copy.rotation_euler, copy.scale = (0, PI / 2, 0), (1.5, 1.5, 1.5)
    bpy.data.objects.remove(ball)
    bpy.data.objects.remove(tip)
    # Tambor de tinta abierto.
    shell("Tambor", 4.4, 9.5, (7, 1, 1.2), kit.blue())
    for z in (1.5, 4.4, 7.4, 10.5):
        upright(pm.lathe("Aro", [(0, 4.4), (0.2, 4.65), (0.4, 4.4)], kit.steel()), (7, 1, z))
    ink = pm.solid("Tinta líquida", "#0a1a8c", 0.04, coat=1)
    cyl("Tinta del tambor", 4.35, 0.2, (7, 1, 9.9), ink, bevel=0)
    kit.wordmark(4.6, (7, -3.75, 6.1), kit.white())
    # Pigmentos en frascos de vidrio.
    for i, color in enumerate(("#1d3fce", "#d42a22", "#ffc72c", "#0e7c52")):
        x, y, step = 15.5 + (i % 2) * 5.2, -2.6 + (i // 2) * 5.4, (i // 2) * 2.6
        h = 1.2 + step
        if step:
            box("Grada", (5, 5, step), (x, y, 2.5), kit.white(), 0.2)
        shell("Frasco", 2.1, 5.2, (x, y, h), kit.glass())
        cyl("Pigmento", 1.95, 3.6, (x, y, h + 1.85), pm.solid(f"Pigmento {i}", color, 0.95), bevel=0.3)
        cyl("Tapa", 2.2, 0.8, (x, y, h + 5.5), kit.navy())
    # Resina y granulado.
    clear = pm.solid("Granulado claro", "#f4f8ff", 0.18, coat=0.6)
    sack(28, 2.5, pm.solid("Resina", "#ffdf96", 0.2, coat=0.6), 3)
    sack(38, 0, clear, 4)
    # Aspiración: el tubo lleva el grano del saco a la mezcladora.
    path = [SACK_TOP + Vector((0, 0, 0.2)), Vector((38.5, 0, 20)), Vector((46, 0, 30)), Vector((60, 0, 34)),
            Vector((72, 0, 35)), DROP]
    pipe("Tubo de aspiración", path, 1.05, kit.glass())
    cyl("Brida", 1.35, 0.7, path[1], kit.yellow()).rotation_euler.y = 0.3
    cyl("Brida", 1.35, 0.7, path[3], kit.yellow(), "X").rotation_euler.y = -0.18
    dense = kit.sample_path(path, 260)
    grain = kit.beads("Grano", [(0, 0, 0)], 0.36, clear)
    for i in range(46):
        copy = bpy.data.objects.new("Grano en tubo", grain.data)
        bpy.context.collection.objects.link(copy)
        start = int(60 + i * 3.1)
        ride(copy, dense, start, 78, 0.45, i)
        show(copy, start, start + 78)
    bpy.data.objects.remove(grain)
    # El grano azul: el hilo conductor.
    hero = kit.beads("Grano azul", [(0, 0, 0)], 0.62, kit.glow("Grano azul", "#0b6df0", 0.9))
    key(hero, 0, loc=SACK_TOP + Vector((0, -2.2, -0.9)))
    key(hero, 84, loc=SACK_TOP + Vector((0, -2.2, -0.9)))
    key(hero, 95, loc=SACK_TOP + Vector((0, -1.2, 1.8)))
    ride(hero, dense, 104, 84, 0, 0)
    key(hero, 204, loc=(76, 0, 27))


def ride(obj, path, start, duration, wobble, seed):
    """Recorre la curva a velocidad constante, con un vaivén propio de cada grano."""
    phase, steps = random.Random(seed).uniform(0, 6), 26
    for i in range(steps + 1):
        t = i / steps
        sway = Vector((0, wobble * math.sin(phase + 9 * t), wobble * math.cos(phase + 7 * t)))
        key(obj, start + duration * t, loc=path[int(t * (len(path) - 1))] + sway)
    linear(obj, since=start)


# ── 2. Mezcla (180–280) ─────────────────────────────────────────────────────


def mixer():
    shell("Mezcladora", 6, 9.5, (76, 0, 23), kit.glass())
    shell("Embudo", 1.5, 5, (76, 0, 18), kit.glass(), radius2=6)
    for z in (23, 32.5):
        rim = [(-0.4, 5.9), (-0.4, 6.4), (0.4, 6.4), (0.4, 5.9), (-0.4, 5.9)]
        upright(pm.lathe("Aro mezcladora", rim, kit.yellow()), (76, 0, z))
    for a in (0.7, 2.4):
        box("Soporte", (0.7, 0.7, 25), (76 + 6.6 * math.cos(a), 6.6 * math.sin(a) + 1, 20), kit.navy(), 0.1)
    shaft = cyl("Eje", 0.35, 14, (76, 0, 28), kit.steel())
    for k in range(3):
        blade = box("Paleta", (9.5, 0.3, 1.1), (0, 0, -4 + 2.6 * k), kit.steel(), 0.08)
        blade.parent = shaft
        blade.rotation_euler = (0.5, 0, k * 1.05)
    spin(shaft, 100, 380, 9, index=2)
    # Capas de granos: los claros se tiñen de azul mientras giran.
    tinting = bpy.data.materials.new("Granulado que se tiñe")
    tinting.use_nodes = True
    bsdf = tinting.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.2
    color = bsdf.inputs["Base Color"]
    for f, c in ((0, "#f4f8ff"), (190, "#f4f8ff"), (225, "#7db2f7"), (262, "#0b62da")):
        color.default_value = pm.hex_color(c)
        color.keyframe_insert("default_value", frame=f)
    pigment = pm.solid("Pigmento azul en grano", "#0b55d8", 0.2, coat=0.5)
    for layer in range(5):
        for mat, seed, count in ((tinting, 10 + layer, 160), (pigment, 40 + layer, 50)):
            r = random.Random(seed)
            spots = []
            for _ in range(count):
                rad, a = 5.5 * math.sqrt(r.uniform(0.01, 1)), r.uniform(0, 2 * PI)
                spots.append((rad * math.cos(a), rad * math.sin(a), r.uniform(-0.8, 0.8)))
            swirl = kit.beads("Mezcla", spots, 0.42, mat, seed)
            swirl.location = (76, 0, 23.6 + layer * 1.35)
            spin(swirl, 100, 380, 5.5 - layer * 0.7 + count / 400, index=2)
    # Caída por el embudo hacia el tornillo.
    fall = []
    for i in range(170):
        r0 = rnd.uniform(0, 0.95)
        fall.append((r0 * math.cos(i * 2.4), r0 * math.sin(i * 2.4), i * 0.17))
    drop = kit.beads("Caída", fall, 0.4, dyed(), 5)
    between(drop, 2, 13, 23)
    key(drop, 205, loc=(76, 0, 23))
    key(drop, 440, loc=(76, 0, -14))
    linear(drop)
    show(drop, 205, 440)


def dyed():
    return kit.glow("Grano teñido", "#0b62da", 0.2)


def between(obj, axis, low, high):
    """Recorta el objeto a una franja del mundo (granos que entran o salen de una máquina)."""
    mat = obj.active_material.copy()
    obj.data.materials[0] = mat
    tree = mat.node_tree
    new, link = tree.nodes.new, tree.links.new
    out = next(n for n in tree.nodes if n.type == "OUTPUT_MATERIAL")
    surface = out.inputs["Surface"].links[0].from_socket
    split, over, under, either = new("ShaderNodeSeparateXYZ"), new("ShaderNodeMath"), new("ShaderNodeMath"), new("ShaderNodeMath")
    over.operation, over.inputs[1].default_value = "GREATER_THAN", high
    under.operation, under.inputs[1].default_value = "LESS_THAN", low
    either.operation = "MAXIMUM"
    link(new("ShaderNodeNewGeometry").outputs["Position"], split.inputs[0])
    for test, slot in ((over, 0), (under, 1)):
        link(split.outputs[axis], test.inputs[0])
        link(test.outputs[0], either.inputs[slot])
    mix = new("ShaderNodeMixShader")
    link(either.outputs[0], mix.inputs["Fac"])
    link(surface, mix.inputs[1])
    link(new("ShaderNodeBsdfTransparent").outputs[0], mix.inputs[2])
    link(mix.outputs[0], out.inputs["Surface"])


# ── 3. Inyectado (270–510) ──────────────────────────────────────────────────

PLATE_X, PLATE_Z = 106, 13.4
#: Altura de cada cavidad del molde y borde izquierdo de la pieza en ella.
CAVITIES = {"salvapuntas": (17.5, 100.6), "tubo": (15.1, 100.6), "cono": (12.4, 100.6), "tapon": (12.4, 105.4),
            "pajilla": (10.2, 100.6)}
LOCAL_LEFT = {"salvapuntas": -0.35, "tubo": 1.53, "cono": 0.44, "tapon": 11.95, "pajilla": 0.6}


def injection():
    # Cañón en corte: se ve girar el tornillo.
    axis = (0, 0, 12)
    kit.half_shell("Cañón", 71, 94, 2.05, 2.9, axis, kit.steel())
    for x in (80, 84, 88, 92):
        kit.half_shell("Banda térmica", x - 1, x + 1, 2.95, 3.35, axis, kit.glow("Calor", "#ff7a1f", 1.6))
    shell("Garganta", 1.45, 4.6, (76, 0, 14), kit.glass())
    worm = kit.screw(1.95, 1.05, 21, 2.6, kit.steel())
    worm.location = (72, 0, 12)
    spin(worm, 150, 460, -16)
    box("Motor", (9, 8, 8), (66, 0, 12), kit.blue(), 0.5)
    box("Franja motor", (1, 8.2, 8.2), (69, 0, 12), kit.yellow(), 0.3)
    kit.wordmark(6.5, (65.2, -4.1, 12), kit.white())
    box("Bancada", (44, 9, 7.5), (88, 1.5, 3.8), kit.navy(), 0.4)
    # Granos que avanzan y se vuelven fluido.
    spots = []
    for _ in range(330):
        a = rnd.uniform(0, 2 * PI)
        spots.append((rnd.uniform(-22, 11), 1.5 * math.cos(a), 1.5 * math.sin(a)))
    feed = kit.beads("Granos en el cañón", spots, 0.33, dyed(), 8)
    between(feed, 0, 72.2, 86)
    key(feed, 250, loc=(74, 0, 12))
    key(feed, 460, loc=(94, 0, 12))
    linear(feed)
    melt = kit.glow("Plástico fundido", "#1186ff", 1.1)
    pool = [(83.5, 1.06), (85, 1.5), (87, 1.85), (94, 1.9), (94.6, 1.2), (96.2, 0.5), (96.2, 0)]
    pm.lathe("Fundido", pool, pm.tinted("Fundido translúcido", "#7cc4ff", "#1186ff", density=0.42)).location = axis
    nozzle = [(94, 2.9), (95, 2.6), (97.2, 0.9), (97.2, 0.45), (94, 1.9)]
    pm.lathe("Boquilla", nozzle, pm.brass_material()).location = axis

    # Molde familiar: placa de acero atrás y placa de vidrio que baja al frente.
    box("Placa del molde", (18, 3, 13.5), (PLATE_X, 1.55, PLATE_Z), pm.solid("Placa", "#c4cee0", 0.35, 0.55), 0.3)
    box("Bandeja del molde", (19, 4, 0.4), (PLATE_X, -4, 7.2), kit.steel(), 0.1)
    box("Borde de bandeja", (19.4, 0.4, 1), (PLATE_X, -6, 7.3), kit.yellow(), 0.1)
    box("Respaldo", (20, 2, 15.5), (PLATE_X, 4.1, PLATE_Z), kit.blue(), 0.4)
    for side in (-9.4, 9.4):
        cyl("Guía", 0.5, 27, (PLATE_X + side, 0.8, 20), kit.steel())
    gate = empty("Placa frontal")
    for size, loc, mat in (((18, 0.25, 13), (0, 0, 0), kit.glass()), ((20.6, 1, 0.9), (0, 0, 6.9), kit.yellow()),
                           ((20.6, 1, 0.9), (0, 0, -6.9), kit.yellow()), ((0.8, 1, 14), (-9.8, 0, 0), kit.navy()),
                           ((0.8, 1, 14), (9.8, 0, 0), kit.navy())):
        box("Molde frontal", size, loc, mat, 0.1).parent = gate
    up, down = (PLATE_X, -1.3, PLATE_Z + 17), (PLATE_X, -1.3, PLATE_Z)
    for f, loc in ((330, up), (358, down), (440, down), (464, up)):
        key(gate, f, loc=loc)

    # Colada: canal vertical y una entrada por pieza.
    def channel(size, loc, start, end, axis_index, origin):
        obj = box("Colada", size, loc, melt, 0.06)
        thin, begin = [1, 1, 1], list(loc)
        thin[axis_index], begin[axis_index] = 0.001, origin
        key(obj, start, loc=begin, scale=thin)
        key(obj, end, loc=loc, scale=(1, 1, 1))
        linear(obj)
        show(obj, start, 446)

    channel((2.0, 0.4, 0.4), (98, -0.1, 12), 358, 364, 0, 97)
    channel((0.4, 0.4, 7.7), (99, -0.1, 13.85), 364, 374, 2, 12)
    for z, left in CAVITIES.values():
        channel((left - 99, 0.26, 0.26), ((left + 99) / 2, -0.1, z), 372, 378, 0, 99)
    return melt


# ── El lapicero, de pieza en pieza ──────────────────────────────────────────

WORK_Z = 10.2
#: Línea que escribe el lapicero sobre el papel.
STROKE = [(239.5 + 13 * t, -4.6 + math.sin(t * 5.2) + 2.0 * t * t, 8.13) for t in (i / 40 for i in range(41))]


def mold_part(obj, name, melt):
    """Llena la cavidad con plástico fundido y lo releva por la pieza ya fría."""
    (z, left), edge = CAVITIES[name], LOCAL_LEFT[name]
    end = {"cono": 390, "tapon": 398, "salvapuntas": 412}.get(name, 420)

    def molten(source):
        twin = bpy.data.objects.new("Pieza fundida", source.data.copy())
        twin.data.materials[0] = melt
        bpy.context.collection.objects.link(twin)
        return twin

    hot = molten(obj)
    hot.rotation_euler = obj.rotation_euler
    clips = [c for c in obj.children if c.name.startswith("Clip")]
    for clip in clips:
        molten(clip).parent = hot
    for f, s in ((378, 0.002), (end, 1.0)):
        key(hot, f, loc=(left - edge * s, -0.15, z), scale=(s, 1, 1))
    linear(hot)
    show(hot, 378, 430)
    visible([obj, *clips], 0, False)
    visible([obj, *clips], 430, True)
    for f, y in ((430, -0.15), (462, -0.15), (473, -3.2)):
        key(obj, f, loc=(left - edge, y, z))


def hero_pen(melt):
    pen = pm.build_pen()
    tube, cone, plug, cap = pen["tubo"], pen["cono"], pen["tapon"], pen["salvapuntas"]
    straw, ink, tip, logo = pen["pajilla"], pen["tinta"], pen["punta"], pen["logo"]
    logo.parent = tube
    cap.rotation_euler.x = PI / 2
    # La tinta crece desde la punta: su origen pasa al extremo izquierdo de la columna.
    ink.data.transform(Matrix.Translation((-0.98, 0, 0)))
    ink.parent = straw
    for name in CAVITIES:
        mold_part(pen[name], name, melt)

    # 4. Decorado: el tubo rueda bajo el sello con el lugar del logo hacia arriba.
    for f, turns in ((430, 0), (474, 0), (504, 0.75), (530, 1.75), (562, 1.75), (592, 3)):
        key(tube, f, rot=(turns * 2 * PI, 0, 0))
    ride_z = 7.85
    for f, loc in ((504, (118, 0, WORK_Z)), (604, (118, 0, WORK_Z)), (640, (128, 9.5, ride_z)), (730, (172, 9.5, ride_z)),
                   (762, (178, 0, WORK_Z))):
        key(tube, f, loc=loc)
    show(logo, 554, END)

    # Las demás se adelantan a su estación.
    # Las chicas caen a la bandeja del molde; el salto a la estación ocurre fuera de cuadro.
    def jump(obj, spot):
        key(obj, 540, loc=obj.location)
        key(obj, 541, loc=spot)

    for obj, y, z in ((straw, -4.4, 7.55), (cone, -3.4, 7.95), (plug, -3.4, 7.95)):
        x = obj.location.x
        key(obj, 477, loc=(x, y, obj.location.z))
        key(obj, 487, loc=(x, y, z))
    key(cap, 496, loc=(112, -2, 26))
    jump(straw, (144, 0, WORK_Z))
    for obj, spot in ((cone, (166, 0, 15)), (plug, (181.5, 0, WORK_Z)), (cap, (170, 0, 15.5))):
        jump(obj, spot)

    # 5. Mina: tinta y punta.
    key(ink, 628, loc=(0.98, 0, 0), scale=(0.0001, 1, 1))
    key(ink, 676, scale=(1, 1, 1))
    linear(ink)
    show(ink, 628, END)
    for f, loc in ((652, (136, 0, 17)), (678, (140.5, 0, WORK_Z)), (700, (144, 0, WORK_Z))):
        key(tip, f, loc=loc)
    show(tip, 640, END)
    for obj in (straw, tip):
        key(obj, 734, loc=(144, 0, WORK_Z))
        key(obj, 768, loc=(164.5, 0, WORK_Z))

    # 6. Ensamble: cono → mina → tubo → tapón → salvapuntas.
    key(cone, 735, loc=(166, 0, 15))
    for f, x in ((764, 161), (772, 161), (794, 164.5)):
        key(cone, f, loc=(x, 0, WORK_Z))
    for obj in (straw, tip, cone):
        key(obj, 798, loc=(164.5, 0, WORK_Z))
        key(obj, 836, loc=(178, 0, WORK_Z))
    key(plug, 836, loc=(181.5, 0, WORK_Z))
    key(plug, 856, loc=(178, 0, WORK_Z))
    key(cap, 846, loc=(170, 0, 15.5))
    key(cap, 866, loc=(170, 0, WORK_Z))
    key(cap, 886, loc=(178, 0, WORK_Z))

    # Ya armado se mueve como un solo cuerpo, alrededor de su centro.
    pivot = Vector((185, 0, WORK_Z))
    group = empty("Lapicero")
    for obj in (tube, cone, plug, straw, tip, cap):
        obj.parent = group
        obj.matrix_parent_inverse = Matrix.Translation(-pivot)
    key(group, 888, loc=pivot, rot=(0, 0, 0))
    key(group, 928, loc=pivot + Vector((3, 0, 4)), rot=(2 * PI, 0, 0))
    key(group, 970, loc=(217, -1, 18), rot=(2 * PI, -0.25, 0.12))

    # 8. Escribe y descansa: la punta (7 cm antes del centro) sigue la línea de tinta.
    turn = (2 * PI, -0.95, 0.35)
    back = Vector((1, 0, 0))
    back.rotate(Euler(turn))
    key(group, 1003, loc=Vector(STROKE[0]) + back * 7 + Vector((0, 0, 1.6)), rot=turn)
    for i, p in enumerate(STROKE):
        key(group, 1012 + 30 * i / (len(STROKE) - 1), loc=Vector(p) + back * 7, rot=turn)
    for f in (1062, LAST):
        key(group, f, loc=(252.5, -6.6, 8.5), rot=(2 * PI, 0, 0.16))

    # El salvapuntas se quita en el aire y espera junto a la caja.
    key(cap, 968, loc=(178, 0, WORK_Z))
    key(cap, 988, loc=(166, 0, WORK_Z))
    cap_items = [cap, *cap.children]
    twins = []
    for src in cap_items:
        twin = src.copy()
        twin.animation_data_clear()
        bpy.context.collection.objects.link(twin)
        twin.parent = twins[0] if twins else None
        twins.append(twin)
    twins[0].matrix_parent_inverse = Matrix()
    # Sale volando desde donde se soltó y aterriza en el papel.
    scene.frame_set(988)
    lid, (start, turned, _) = twins[0], cap.matrix_world.decompose()
    lid.rotation_mode = "QUATERNION"
    rest = Euler((PI / 2, 0, 0.3)).to_quaternion()
    if rest.dot(turned) < 0:
        rest.negate()
    goal = Vector((243.5, 1.4, 8.62))
    for f, spot, quat in ((988, start, turned), (1006, (start + goal) / 2 + Vector((0, 0, 2.5)), turned.slerp(rest, 0.6)),
                          (1024, goal, rest)):
        lid.location, lid.rotation_quaternion = spot, quat
        lid.keyframe_insert("location", frame=f)
        lid.keyframe_insert("rotation_quaternion", frame=f)
    visible(cap_items, 988, False)
    show(lid, 988, END)
    return pen


# ── 4. Decorado (510–600) ───────────────────────────────────────────────────


def stamping():
    box("Mesa", (22, 8, 6.4), (125, 0.5, 3.2), kit.navy(), 0.4)
    box("Cubierta", (23, 9, 0.6), (125, 0.5, 6.6), kit.steel(), 0.15)
    for x in (121, 129):
        box("Cuna", (1, 4, 1.6), (x, 0, 7.6), kit.blue(), 0.15)
        for y in (-0.72, 0.72):
            roller = cyl("Rodillo", 0.72, 1.3, (x, y, 9.3), kit.rubber(), "X")
            box("Marca", (1.32, 0.12, 1.3), (0, 0, 0), kit.yellow(), 0).parent = roller
            for f, turns in ((474, 0), (530, -1.1), (562, -1.1), (592, -1.8)):
                key(roller, f, rot=(turns * 2 * PI, 0, 0))
    box("Torre", (7, 2.4, 20), (127.6, 4.9, 15), kit.blue(), 0.4)
    box("Cabezal", (7.6, 8, 3.4), (127.6, 2, 21.6), kit.blue(), 0.4)
    box("Franja cabezal", (7.8, 8.2, 0.7), (127.6, 2, 20.2), kit.yellow(), 0.15)
    kit.wordmark(5, (127.6, -2.06, 22), kit.white())
    ram = cyl("Émbolo", 0.9, 8, (127.6, 0, 19), kit.steel())
    box("Sello", (3.4, 1.0, 1.4), (0, 0, -4.4), pm.brass_material(), 0.1).parent = ram
    box("Calor del sello", (3.6, 1.3, 0.5), (0, 0, -3.5), kit.glow("Calor", "#ff7a1f"), 0.1).parent = ram
    for f, z in ((530, 19), (548, 15.95), (558, 15.95), (572, 19)):
        key(ram, f, loc=(127.6, 0, z))
    # Cinta de foil plateado entre dos carretes.
    foil = pm.solid("Foil", "#eef2f8", 0.12, 0.9)
    for x in (122.6, 132.6):
        reel = cyl("Carrete", 1.2, 1.4, (x, 0, 15.4), foil, "Y")
        box("Eje carrete", (0.3, 1.5, 2.0), (0, 0, 0), kit.navy(), 0).parent = reel
        spin(reel, 500, 600, 1.2, index=1)
    tape = box("Cinta", (10, 1.1, 0.04), (127.6, 0, 14.2), foil, 0)
    for f, z in ((540, 14.2), (548, 10.72), (558, 10.72), (566, 14.2)):
        key(tape, f, loc=(127.6, 0, z))


# ── 5. Mina (600–750) ───────────────────────────────────────────────────────


def ink_station():
    box("Mesa de tinta", (24, 8, 6.4), (150, 0.5, 3.2), kit.navy(), 0.4)
    box("Cubierta tinta", (25, 9, 0.6), (150, 0.5, 6.6), kit.steel(), 0.15)
    for x in (146.5, 154):
        box("Prisma", (0.9, 2, 3.1), (x, 0, 8.4), kit.yellow(), 0.15)
    x = 160.5
    shell("Tanque", 3.2, 9, (x, 3, 13), kit.glass())
    for z in (12.8, 22.2):
        cyl("Tapa del tanque", 3.5, 0.8, (x, 3, z), kit.navy())
    level = cyl("Tinta del tanque", 3.05, 8, (0, 0, 0), pm.solid("Tinta líquida", "#0a1a8c"), bevel=0)
    key(level, 628, loc=(x, 3, 17.3), scale=(1, 1, 1))
    key(level, 676, loc=(x, 3, 16.1), scale=(1, 1, 0.7))
    box("Pie del tanque", (3, 3, 13), (x, 3, 6.5), kit.white(), 0.3)
    head = empty("Inyector")
    cyl("Aguja", 0.075, 12.4, (6.2, 0, 0), kit.steel(), "X", 0).parent = head
    cyl("Cuerpo inyector", 0.7, 2.6, (13.4, 0, 0), kit.yellow(), "X").parent = head
    cyl("Boca inyector", 0.6, 0.8, (12.2, 0, 0), kit.steel(), "X", 0).parent = head
    hose = [(14.6, 0, 0), (16.5, 0, 0.6), (16, 1, 3), (13, 2.5, 3.4)]
    pipe("Manguera", hose, 0.3, pm.solid("Manguera", "#0a1a8c", 0.25)).parent = head
    # La punta de la aguja retrocede con el frente de la tinta.
    for f, px in ((604, 158), (624, 145.1), (628, 145.1), (676, 155.7), (694, 166)):
        key(head, f, loc=(px, 0, WORK_Z))
    for curve in head.animation_data.action.fcurves:
        for point in curve.keyframe_points:
            if round(point.co.x) == 628:
                point.interpolation = "LINEAR"
    show(head, 590, 726)


# ── 6. Ensamble y 7. líneas (750–990) ───────────────────────────────────────


def assembly():
    box("Mesa de ensamble", (38, 8, 6.4), (183, 0.5, 3.2), kit.navy(), 0.4)
    box("Cubierta ensamble", (39, 9, 0.6), (183, 0.5, 6.6), kit.steel(), 0.15)
    box("Zócalo", (39.2, 0.3, 1), (183, -4.1, 5.6), kit.yellow(), 0.1)
    for x in (166, 170, 181, 188):
        box("Prisma ensamble", (0.9, 1.8, 2.75), (x, 0, 8.25), kit.yellow(), 0.15)


def make_marker():
    """Marcador permanente azul: cuerpo negro, franjas celestes y tapa azul con anillos."""
    black = pm.solid("Cuerpo marcador", "#1b1416", 0.3, coat=0.4)
    cap_blue = pm.solid("Tapa marcador", "#2747e0", 0.28, coat=0.4)
    rings = [(0, 0), (0, 0.35), (0.15, 0.6), (0.5, 0.8)]
    for x in (0.9, 1.4, 2.5, 3.0):
        rings += [(x - 0.1, 0.86), (x - 0.08, 0.96), (x + 0.08, 0.96), (x + 0.1, 0.86)]
    rings += [(4.3, 0.86), (4.3, 0)]
    parts = [
        pm.lathe("Marcador", [(3.9, 0), (3.9, 0.78), (12.6, 0.78), (12.6, 0)], black, segments=48),
        pm.lathe("Tapa marcador", rings, cap_blue, segments=48),
        pm.lathe("Fondo marcador", [(12.6, 0), (12.6, 0.8), (13.3, 0.8), (13.4, 0.7), (13.4, 0)], cap_blue, segments=48),
        kit.wordmark(5.6, (8.4, 0, 0.81), kit.white(), rot=(0, 0, 0)),
    ]
    for x in (4.7, 11.9):
        parts.append(pm.lathe("Franja marcador", [(x, 0.79), (x + 0.3, 0.79)], pm.solid("Celeste", "#22b4ee", 0.4), segments=48))
    return parts


LINE_X = (203, 229)


def lines():
    """Dos bandas en paralelo: lapiceros adelante, marcadores atrás. Entran y salen por túneles."""
    start, end, speed = 880, 1010, 0.12
    x0, x1 = LINE_X
    source = pm.build_pen()
    source["salvapuntas"].rotation_euler.x = PI / 2
    pen_parts = [o for p in source.values() for o in (p, *p.children)]
    flat = (-PI / 2, 0, PI / 2)
    for parts, rot, y, belt, lift, gap in ((pen_parts, flat, -1, 8, 0.56, 1.9), (make_marker(), (0, 0, PI / 2), 15.5, 10, 0.97, 2.6)):
        conveyor(x0, x1, y, belt, 12, start, end, speed)
        for x in LINE_X:
            box("Túnel", (4, 16.5, 4.4), (x, y, belt + 2), kit.blue(), 0.4)
            box("Franja túnel", (4.2, 16.7, 0.8), (x, y, belt + 3.2), kit.yellow(), 0.2)
        for i in range(-int(speed * (end - start) / gap) - 1, int((x1 - x0) / gap) + 1):
            begin = x0 + i * gap
            finish = begin + speed * (end - start)
            root = empty("Producto en línea")
            for src in parts:
                twin = bpy.data.objects.new(src.name, src.data)
                bpy.context.collection.objects.link(twin)
                if src.parent in parts:
                    twin.matrix_parent_inverse = src.parent.matrix_basis.copy()
                twin.parent = root
                twin.location, twin.rotation_euler, twin.scale = src.location, src.rotation_euler, src.scale
            root.rotation_euler = rot
            for f, x in ((start, begin), (end, finish)):
                key(root, f, loc=(x, y - 7, belt + lift))
            linear(root)
            first = max(start, start + math.ceil((x0 - begin) / speed))
            last = min(end + 2, start + int((x1 - begin) / speed))
            show(root, first, last)
        for o in parts:
            bpy.data.objects.remove(o)


# ── 8. Escritura y caja (990–1079) ──────────────────────────────────────────


def finale():
    box("Escritorio", (42, 24, 1), (254, 0, 7.4), pm.solid("Escritorio", "#e3b36f", 0.45, coat=0.2), 0.3)
    for x in (236, 272):
        box("Pata escritorio", (1.4, 20, 7), (x, 0, 3.5), kit.navy(), 0.2)
    box("Papel", (24, 15, 0.16), (248, -2.5, 8.0), kit.white(), 0.03)
    line = pipe("Trazo", STROKE, 0.09, pm.solid("Trazo de tinta", "#0b2fd0", 0.3), smooth=False)
    line.data.bevel_factor_mapping_end = "SPLINE"
    for f, v in ((1012, 0.0), (1042, 1.0)):
        line.data.bevel_factor_end = v
        line.data.keyframe_insert("bevel_factor_end", frame=f)
    linear(line.data)
    show(line, 1012, END)
    # Caja de 12 con el arte real de la foto.
    photo = bpy.data.materials.new("Caja Ultra")
    photo.use_nodes = True
    tree = photo.node_tree
    image = tree.nodes.new("ShaderNodeTexImage")
    image.image = bpy.data.images.load(os.path.join(kit.ASSETS, "caja.jpg"))
    bsdf = tree.nodes["Principled BSDF"]
    tree.links.new(image.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.4
    w, d, h = 7.2, 2.2, 15.6

    def uv(*points):
        return [(x / 800, y / 1350) for x, y in points]

    root = empty("Caja")
    for part in (
        kit.photo_face("Frente", [(0, 0, h), (w, 0, h), (w, 0, 0), (0, 0, 0)],
                       uv((159, 92), (682, 72), (594, 1190), (155, 1268)), photo),
        kit.photo_face("Costado", [(0, d, h), (0, 0, h), (0, 0, 0), (0, d, 0)],
                       uv((94, 62), (155, 90), (150, 1268), (98, 1203)), photo),
        box("Cartón", (w - 0.04, d - 0.04, h - 0.04), (w / 2, d / 2, h / 2), pm.solid("Cartón", "#1a45b4", 0.4), 0),
    ):
        part.parent = root
    root.location, root.rotation_euler = (253, 4.5, 7.92), (0, 0, 0.3)


# ── Cámara ──────────────────────────────────────────────────────────────────

#: cuadro, objetivo (x, y, z), distancia, giro (°, + = desde la derecha), elevación (°)
SHOTS = [
    (0, (-6, -1, 7.5), 17, -22, 24),
    (34, (6, 0, 8), 24, -10, 18),
    (68, (20, 0, 8), 26, 2, 15),
    (96, (37, -1, 11.5), 19, 8, 24),
    (124, (41, 0, 21), 22, 10, 8),
    (160, (62, 0, 32), 27, 0, 4),
    (196, (76, 0, 28.5), 25, -8, 14),
    (240, (76, 0, 25), 24, 8, 16),
    (284, (80, 0, 14.5), 22, 14, 12),
    (328, (89, 0, 12.5), 20, 4, 10),
    (368, (104, 0, 13.6), 27, -8, 6),
    (424, (106, 0, 13.8), 24, 4, 6),
    (466, (107.5, 0, 13.6), 26, 14, 9),
    (506, (124, 0, 12), 24, 4, 12),
    (550, (127, 0, 11.6), 16, -12, 14),
    (590, (125.5, 0, 10.8), 17, 6, 14),
    (622, (149, 0, 11.4), 24, 6, 7),
    (664, (151, 0, 11.2), 20, -4, 6),
    (704, (145.4, 0, 10.4), 7.5, -14, 7),
    (728, (146.5, 0, 10.4), 9.5, -4, 6),
    (770, (180, 0, 11.6), 33, -4, 6),
    (820, (182, 0, 11.4), 29, 6, 6),
    (862, (184, 0, 11.4), 26, -6, 7),
    (900, (187, 0, 12), 23, 8, 9),
    (936, (194, 0, 13), 33, 12, 22),
    (966, (216, 2, 12), 42, 6, 34),
    (1004, (243, -2, 11.5), 32, -6, 26),
    (1040, (248, -2.5, 10.5), 26, 2, 22),
    (1064, (252, -1, 15.8), 42, 2, 14),
    (1079, (252, -1, 15.8), 41.4, 3, 14),
]


def smooth_track(frames, values):
    """Hermite monótona (Fritsch–Carlson): pasa por cada clave sin rebasarla ni frenar en seco."""
    n = len(frames)
    step = [frames[i + 1] - frames[i] for i in range(n - 1)]
    slope = [(values[i + 1] - values[i]) / step[i] for i in range(n - 1)]
    tangent = [0.0] * n
    for i in range(1, n - 1):
        a, b = slope[i - 1], slope[i]
        if a * b > 0:
            w1, w2 = 2 * step[i] + step[i - 1], step[i] + 2 * step[i - 1]
            tangent[i] = (w1 + w2) / (w1 / a + w2 / b)

    def at(f):
        i = next((k for k in range(n - 1) if f <= frames[k + 1]), n - 2)
        h, t = step[i], (f - frames[i]) / step[i]
        return ((2 * t**3 - 3 * t**2 + 1) * values[i] + (t**3 - 2 * t**2 + t) * h * tangent[i]
                + (3 * t**2 - 2 * t**3) * values[i + 1] + (t**3 - t**2) * h * tangent[i + 1])

    return at


def camera():
    data = bpy.data.cameras.new("Cámara")
    cam = bpy.data.objects.new("Cámara", data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam
    wide = opts.formato == "16x9"
    data.sensor_fit, data.sensor_width = "HORIZONTAL", 36
    data.lens, data.clip_start, data.clip_end = (36 if wide else 32), 0.3, 500
    # El texto del sitio va abajo a la izquierda: la acción se corre arriba (y a la derecha en 16:9).
    data.shift_x, data.shift_y = (-0.13, -0.05) if wide else (0.0, -0.24)
    zoom = 1.0 if wide else 1.12
    data.dof.use_dof = opts.calidad == "final"
    data.dof.aperture_fstop = 1.4
    frames = [s[0] for s in SHOTS]
    rows = [[*s[1], *s[2:]] for s in SHOTS]
    tracks = [smooth_track(frames, [row[k] for row in rows]) for k in range(6)]
    cam.rotation_mode = "QUATERNION"
    for f in range(LAST + 1):
        x, y, z, dist, pan, tilt = (track(f) for track in tracks)
        dist, pan, tilt = dist * zoom, math.radians(pan), math.radians(tilt)
        target = Vector((x, y, z))
        away = Vector((math.sin(pan) * math.cos(tilt), -math.cos(pan) * math.cos(tilt), math.sin(tilt)))
        cam.location = target + dist * away
        cam.rotation_quaternion = away.to_track_quat("Z", "Y")
        data.dof.focus_distance = dist
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_quaternion", frame=f)
        data.dof.keyframe_insert("focus_distance", frame=f)


# ── Montaje ─────────────────────────────────────────────────────────────────


def build():
    stage()
    lights()
    warehouse()
    mixer()
    pen = hero_pen(injection())
    stamping()
    ink_station()
    assembly()
    conveyor(118, 200, 9.5, 7.4, 5, 470, 780, 0.5)
    lines()
    finale()
    suction(pen["punta"], 0.75, 644, 654, 700, 718, 0.1)
    suction(pen["tapon"], 13.4, 820, 836, 858, 874, 0.38)
    suction(pen["salvapuntas"], 1.6, 830, 846, 887, 902, 0.5)
    camera()


def render_setup():
    final = opts.calidad == "final"
    render = scene.render
    render.engine, render.fps = "BLENDER_EEVEE_NEXT", FPS
    scene.frame_start, scene.frame_end = 0, LAST
    scene.view_settings.view_transform = "Standard"
    render.use_persistent_data = True
    render.resolution_x, render.resolution_y = (1920, 1080) if opts.formato == "16x9" else (1080, 1350)
    render.resolution_percentage = 100 if final else 50
    scene.eevee.taa_render_samples = opts.muestras or (16 if final else 10)
    scene.eevee.use_raytracing = final
    scene.eevee.shadow_step_count = 2
    render.image_settings.file_format = "JPEG"
    render.image_settings.quality = 97 if final else 92


def frames_to_render():
    if opts.cuadros:
        return [int(f) for f in opts.cuadros.split(",")]
    if opts.rango:
        span, _, step = opts.rango.partition(":")
        a, b = span.split("-")
        return range(int(a), int(b) + 1, int(step or 1))
    return []


started = time.time()
build()
render_setup()
print(f"MONTAJE {time.time() - started:.1f}s, {len(bpy.data.objects)} objetos", flush=True)
if opts.blend:
    bpy.ops.wm.save_as_mainfile(filepath=opts.blend)
os.makedirs(opts.salida, exist_ok=True)
for number in frames_to_render():
    target_file = os.path.join(opts.salida, f"{number:04d}.jpg")
    # Un rango interrumpido se retoma donde quedó.
    if opts.rango and os.path.exists(target_file):
        continue
    scene.frame_set(number)
    scene.render.filepath = target_file
    clock = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"CUADRO {number} {time.time() - clock:.1f}s", flush=True)
