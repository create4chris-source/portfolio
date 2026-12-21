"""3D pictures for the Studio and Kinetic templates, rendered with Blender.

Only needed when you change a scene. With Python 3.13:
  pip install bpy
  python scripts/samples/scenes.py OUT_FOLDER [WIDTH] [SAMPLES] [scene ...]
Then convert the PNG files to WebP and put them in public/samples.
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector

out = Path(sys.argv[1])
width = int(sys.argv[2]) if len(sys.argv) > 2 else 640
samples = int(sys.argv[3]) if len(sys.argv) > 3 else 24
only = sys.argv[4:]
FONT = Path(__file__).resolve().parents[2] / "src/assets/mona-sans-700.ttf"


def rgb(h):
    """Hex to linear colour."""
    c = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1)


def mat(color, rough=0.45, metal=0.0, coat=0.0, glass=0.0, sheen=0.0):
    m = bpy.data.materials.new("m")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = rgb(color)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Transmission Weight"].default_value = glass
    b.inputs["Sheen Weight"].default_value = sheen
    return m


def give(o, m, smooth=True):
    o.data.materials.append(m)
    if smooth and hasattr(o.data, "polygons"):
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def ball(loc, r, m, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, location=loc, radius=r, rotation=rot)
    o = bpy.context.object
    o.scale = scale
    return give(o, m)


def box(loc, size, m, bevel=0.04, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = bevel, 5
    return give(o, m, False)


def tube(loc, r, h, m, bevel=0.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.object
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments, b.limit_method = bevel, 5, "ANGLE"
    give(o, m)
    o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o


def ring(loc, big, small, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=160, minor_segments=64, major_radius=big, minor_radius=small, location=loc, rotation=rot)
    return give(bpy.context.object, m)


def backdrop(color, y=6):
    """A floor that curves up into a wall, like studio paper."""
    prof = [(-14, 0)] + [(y - 3 + 3 * math.sin(a), 3 - 3 * math.cos(a)) for a in [i * math.pi / 2 / 24 for i in range(25)]] + [(y, 30)]
    verts = [(x, py, pz) for x in (-40, 40) for py, pz in prof]
    n = len(prof)
    me = bpy.data.meshes.new("bg")
    me.from_pydata(verts, [], [(i, i + n, i + n + 1, i + 1) for i in range(n - 1)])
    o = bpy.data.objects.new("bg", me)
    bpy.context.collection.objects.link(o)
    return give(o, mat(color, 0.9))


def area(loc, target, size, power, color="#ffffff"):
    bpy.ops.object.light_add(type="AREA", location=loc)
    l = bpy.context.object
    l.data.size, l.data.energy, l.data.color = size, power, rgb(color)[:3]
    l.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def sun(rot, power, angle=0.02, color="#fff1dc"):
    bpy.ops.object.light_add(type="SUN", rotation=rot)
    l = bpy.context.object.data
    l.energy, l.angle, l.color = power, angle, rgb(color)[:3]


def world(color, power):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value, bg.inputs[1].default_value = rgb(color), power


def camera(loc, target, lens=60, fstop=0, focus=None):
    bpy.ops.object.camera_add(location=loc)
    c = bpy.context.object
    c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    c.data.lens = lens
    if fstop:
        c.data.dof.use_dof, c.data.dof.aperture_fstop = True, fstop
        c.data.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    bpy.context.scene.camera = c


def stones():
    backdrop("#1f6f6b")
    spec = [(0, 0.42, 1.25, "#e4572e", 0.42), (0.12, 1.1, 0.95, "#f3e3c3", 0.38), (-0.08, 1.68, 0.78, "#f2a541", 0.36), (0.1, 2.2, 0.55, "#17324d", 0.42), (0.0, 2.62, 0.36, "#f3b7c0", 0.5)]
    for i, (x, z, r, c, s) in enumerate(spec):
        ball((x, 0, z), r, mat(c, 0.55, sheen=0.2), (1, 0.9, s / r * 0.92 if r > 1 else s), (0.05 * (-1) ** i, 0.06 * (-1) ** i, i))
    ball((2.5, -0.6, 0.3), 0.55, mat("#f3e3c3", 0.55), (1, 0.9, 0.55))
    ball((-2.6, 0.7, 0.42), 0.75, mat("#17324d", 0.5), (1, 0.85, 0.56), (0, 0, 0.5))
    world("#cfe6e2", 0.35)
    area((-5, -4, 7), (0, 0, 1), 3, 900, "#fff0dd")
    area((6, -2, 3), (0, 0, 1), 4, 160, "#bfe8ff")
    camera((0, -10, 2.3), (0, 0, 1.35), 62)


def arches():
    m = mat("#3559e0", 0.8)
    dark = mat("#2745bd", 0.85)
    box((0, 4, 3.5), (30, 0.6, 14), m, 0)
    box((0, 0, -0.5), (30, 14, 1), m, 0)
    for k, (x, y, h, w) in enumerate([(-3.4, 1.6, 3.6, 1.5), (0, 2.4, 4.8, 1.9), (3.5, 1.2, 2.8, 1.3)]):
        body = box((x, y, h / 2 + w * 0.6), (w * 2.2, 0.9, h + w * 1.2), m, 0.03)
        cut = tube((x, y, h - 0.2), w * 0.72, 3, m, 0, (math.pi / 2, 0, 0))
        slot = box((x, y, (h - 0.2) / 2 - 0.01), (w * 1.44, 3, h - 0.2), m, 0)
        for c in (cut, slot):
            c.modifiers.clear()
            b = body.modifiers.new("c", "BOOLEAN")
            b.operation, b.object = "DIFFERENCE", c
            c.hide_render = True
    for i in range(6):
        box((0.1, -0.6 + i * 0.42, 0.13 + i * 0.13), (3.0, 0.44, 0.26 * (i + 1) if i else 0.26), dark, 0.015)
    ball((-2.0, -1.4, 0.62), 0.62, mat("#ffb52e", 0.35, coat=0.4))
    ball((3.2, -1.6, 0.3), 0.3, mat("#f6f0e4", 0.4))
    tube((-4.6, -0.6, 0.5), 0.55, 1.0, mat("#f26b4a", 0.6))
    world("#aebdff", 0.55)
    sun((math.radians(48), math.radians(8), math.radians(-42)), 4.6)
    camera((0.6, -13, 3.3), (0, 0, 2.2), 52)


def rings():
    backdrop("#c9b6ef")
    red = mat("#e0261b", 0.14, coat=1)
    ring((-1.25, 0, 1.55), 1.05, 0.5, red, (math.radians(82), 0, math.radians(18)))
    ring((0.15, 0.1, 1.5), 1.0, 0.48, mat("#f7a8c4", 0.14, coat=1), (math.radians(20), math.radians(58), 0))
    ring((1.6, 0, 1.55), 1.05, 0.5, mat("#ff7a1a", 0.14, coat=1), (math.radians(85), 0, math.radians(-22)))
    ball((3.35, -0.9, 0.42), 0.42, red)
    ball((-3.3, -0.7, 0.3), 0.3, mat("#ff7a1a", 0.14, coat=1))
    world("#ffffff", 0.45)
    area((-4, -5, 7), (0, 0, 1.3), 2.2, 700)
    area((5, -4, 4), (0, 0, 1.3), 1.2, 260)
    area((0, 3, 8), (0, 0, 1), 5, 350, "#ffd9ec")
    camera((0, -10.5, 2.4), (0.05, 0, 1.45), 62)


def glass():
    backdrop("#f0b429")
    g = mat("#ffffff", 0.0, glass=1)
    for i, c in enumerate(["#0b3d36", "#d1361f", "#f8efe0", "#1b3fae", "#0b3d36", "#d1361f", "#f8efe0"]):
        tube((-3 + i, 1.6, 1.6 + 0.35 * math.sin(i * 1.7)), 0.36, 3.2 + 0.7 * math.sin(i * 1.7), mat(c, 0.5), 0.05)
    ball((-1.1, -0.9, 1.05), 1.05, g)
    ball((1.35, -1.1, 0.8), 0.8, g)
    ball((0.35, -1.9, 0.36), 0.36, g)
    world("#fff4d8", 0.6)
    area((-5, -5, 8), (0, 0, 1), 2.5, 900)
    area((6, -3, 4), (0, 0, 1), 2, 220)
    camera((0, -10, 2.2), (0.1, 0, 1.35), 62)


def tide():
    """Many wavy sheets, one behind the other."""
    cols = ["#0d2a4a", "#12466b", "#1a6a86", "#3d9298", "#83bda6", "#d9dcae", "#f6d183", "#f2a65a", "#e8734a", "#c9434a", "#8c2b52"]
    n = 34
    for k in range(n):
        verts, faces, w = [], [], 180
        for i in range(w + 1):
            x = -9 + 18 * i / w
            t = k / n
            z = 0.5 + k * 0.115 + 0.75 * math.sin(x * 0.55 + t * 3.4) * (0.55 + 0.6 * t) + 0.28 * math.sin(x * 1.3 - t * 6)
            verts += [(x, k * 0.17, z), (x, k * 0.17, -3)]
            if i < w:
                a = i * 2
                faces.append((a, a + 2, a + 3, a + 1))
        me = bpy.data.meshes.new("s")
        me.from_pydata(verts, [], faces)
        o = bpy.data.objects.new("s", me)
        bpy.context.collection.objects.link(o)
        give(o, mat(cols[int(t * len(cols))], 0.75))
        s = o.modifiers.new("t", "SOLIDIFY")
        s.thickness = 0.05
    world("#f7e8c8", 0.75)
    sun((math.radians(38), math.radians(-30), 0), 3.4, 0.05)
    camera((0, -11, 6.6), (0, 2.2, 2.05), 50)


def helix():
    backdrop("#0e4a35")
    for i in range(44):
        a = i * 0.29
        c = "#d8f36a" if i % 11 else "#ff6b3d"
        tube((-4.6 + i * 0.215, 0.0, 1.95), 1.25 + 0.3 * math.sin(i * 0.3), 0.075, mat(c, 0.25, coat=0.6), 0.03, (0, math.radians(90) + 0.55 * math.sin(a), 0.5 * math.cos(a)))
    world("#dfffe9", 0.4)
    area((-4, -5, 7), (0, 0, 1.5), 2.5, 800)
    area((5, -4, 3), (0, 0, 1.5), 2, 240, "#d8f36a")
    camera((0, -11, 3.0), (0, 0, 1.75), 60)


def swarm():
    backdrop("#f4d9c6", 9)
    cols = ["#1a1f5c", "#e8442c", "#f7f1e8", "#f3a81c"]
    random.seed(4)
    ms = [mat(c, 0.35, coat=0.3) for c in cols]
    for i in range(230):
        a = i * 2.399963
        r = 0.27 * math.sqrt(i)
        s = 0.16 + 0.13 * math.sin(r * 2.6)
        ball((r * math.cos(a) * 1.35, r * math.sin(a), s + 0.55 * (1 + math.sin(r * 1.9 - 0.6))), s, ms[(i * 7 // 5) % 4 if i % 3 else 0])
    world("#fff0e2", 0.6)
    area((-6, -5, 8), (0, 0, 0), 2.5, 1000)
    camera((0, -9.5, 6.4), (0, 0.1, 0.6), 50)


def letters():
    backdrop("#ff5a36")
    f = bpy.data.fonts.load(str(FONT))
    for ch, x, z, c, r in [("G", -2.15, 0.02, "#eef7c9", 8), ("o", 0.55, 0.02, "#123d2c", -6), ("!", 2.75, 0.02, "#eef7c9", 5)]:
        bpy.ops.object.text_add(location=(x, 0, z), rotation=(math.radians(90), 0, math.radians(r)))
        t = bpy.context.object
        t.data.body, t.data.font, t.data.size = ch, f, 3.7
        t.data.extrude, t.data.bevel_depth, t.data.bevel_resolution, t.data.resolution_u = 0.42, 0.06, 5, 24
        t.data.align_x = "CENTER"
        t.data.materials.append(mat(c, 0.22, coat=0.7))
    ball((-4.2, -1.2, 0.35), 0.35, mat("#123d2c", 0.2, coat=1))
    world("#ffe6dc", 0.5)
    area((-5, -6, 8), (0, 0, 1.2), 2, 900)
    area((6, -4, 3), (0, 0, 1.2), 2, 200)
    camera((0.3, -14, 2.8), (0.2, 0, 1.45), 60)


def city():
    n = 26
    a, b = mat("#f6f3ea", 0.6), mat("#4b2ad6", 0.5)
    for i in range(n):
        for j in range(n):
            x, y = (i - n / 2) * 0.42, (j - n / 2) * 0.42
            d = math.hypot(x, y)
            h = 0.5 + 0.95 * (1 + math.sin(d * 1.75 - 1.2)) * math.exp(-d * 0.12)
            box((x, y, h / 2), (0.36, 0.36, h), b if h > 1.75 else a, 0.02)
    box((0, 0, -0.55), (60, 60, 1), mat("#e9e4d6", 0.9), 0)
    world("#cfc8ff", 0.4)
    sun((math.radians(56), 0, math.radians(38)), 2.3, 0.03)
    camera((7.4, -9.2, 7.8), (0, 0.1, 0.35), 58)


SCENES = [stones, arches, rings, glass, tide, helix, swarm, letters, city]
for scene in SCENES:
    if only and scene.__name__ not in only:
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene()
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces = samples, True, 10
    s.render.resolution_x, s.render.resolution_y = width, width * 9 // 16
    s.view_settings.view_transform = "Standard"
    s.render.filepath = str(out / f"{scene.__name__}.png")
    bpy.ops.render.render(write_still=True)
    print("done", scene.__name__, flush=True)
