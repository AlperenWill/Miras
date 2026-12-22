#!/usr/bin/env python3
"""Galata ağaçları: Blender'da modellenir, terastan bakış için saydam görsele (sprite) çevrilir.
Çıktı: agac-atlas.webp (4 sütun × 2 satır, 512 px kare; üst sıra 4 yapraklı ağaç, alt sıra 2 servi, 1 çam, 1 çınar)
       agac.glb (meydan için yaprak kartlı tek ağaç) + yaprak.webp (yaprak kümesi dokusu)
Çalıştırma: python scripts/blender/galata_agac_model.py CIKTI [boyut=512]   (bpy, numpy)"""
import bpy, math, os, random, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Matrix, Vector
OUT = sys.argv[1]; SIZE = int(sys.argv[2]) if len(sys.argv) > 2 else 512; os.makedirs(OUT, exist_ok=True); pi = math.pi


def mat(name, color, rough=.8, trans=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*[(int(color[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)], 1); b.inputs['Roughness'].default_value = rough
    if trans:                                                          # yaprağın arkasından geçen ışık
        nt = m.node_tree; t = nt.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = [c * 1.5 for c in b.inputs['Base Color'].default_value[:3]] + [1]; mix = nt.nodes.new('ShaderNodeMixShader'); mix.inputs[0].default_value = .35
        nt.links.new(b.outputs[0], mix.inputs[1]); nt.links.new(t.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m


def tree_shape(kind, r):
    """Dallar (çizgi, yarıçap) ve yaprak kümesi merkezleri. Ağaç 1 birim boyunda, z yukarı."""
    limbs, clumps = [], []
    if kind == 'servi':
        limbs.append(((0, 0, 0), (0, 0, .9), .016, .004))
        for k in range(1700):
            z = .05 + .93 * r.random() ** .85; R = .105 * math.sin(pi * min(1, (z + .10) / 1.12)) ** .65 * (1.02 - .25 * z); a = r.random() * 2 * pi; d = R * math.sqrt(r.uniform(.5, 1)); clumps.append(((d * math.cos(a), d * math.sin(a), z), .02))
        return limbs, clumps
    if kind == 'cam':
        limbs.append(((0, 0, 0), (.03, .01, .86), .022, .006))
        for k in range(7):
            a = k * 2.4; z = .5 + k * .06; L = .30 - .02 * k; e = (L * math.cos(a), L * math.sin(a), z + .10); limbs.append(((.02, 0, z), e, .009, .003))
            for _ in range(120): clumps.append(((e[0] * r.uniform(.45, 1.1) + r.gauss(0, .035), e[1] * r.uniform(.45, 1.1) + r.gauss(0, .035), e[2] + r.gauss(.02, .018)), .045))
        return limbs, clumps
    wide, low = {'a': (.38, .17), 'b': (.33, .15), 'c': (.42, .18), 'd': (.36, .12), 'cinar': (.48, .17)}[kind]
    top = (r.uniform(-.03, .03), r.uniform(-.03, .03), low + .14); limbs.append(((0, 0, 0), top, .026, .018)); blobs = []
    for k in range(9):
        a = k * 2.399 + r.random() * .5; u = r.uniform(.25, 1); e = Vector((wide * .66 * u * math.cos(a), wide * .66 * u * math.sin(a), low + .20 + .46 * (1 - u * .62) * r.uniform(.75, 1.1))); limbs.append((top, tuple(e), .012, .004)); blobs.append((e, wide * r.uniform(.30, .44)))
    blobs.append((Vector((0, 0, .72)), wide * .5))
    for c, R in blobs:
        for _ in range(int(900 * R * R / .02)):
            v = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * R * r.uniform(.72, 1.05); v.z *= .72; clumps.append((tuple(c + v), .03))
    return limbs, clumps


def build(kind, seed, leaf, bark, per=5):
    r = random.Random(seed); limbs, clumps = tree_shape(kind, r); V, F, MI = [], [], []
    for a, b, r0, r1 in limbs:
        a, b = Vector(a), Vector(b); q = (b - a).to_track_quat('Z', 'Y'); i = len(V)
        for p, R in ((a, r0), (b, r1)): V += [p + q @ Vector((R * math.cos(k / 7 * 2 * pi), R * math.sin(k / 7 * 2 * pi), 0)) for k in range(7)]
        F += [(i + k, i + (k + 1) % 7, i + 7 + (k + 1) % 7, i + 7 + k) for k in range(7)]; MI += [0] * 7
    leaf_s = {'servi': .0085, 'cam': .010}.get(kind, .0125)
    for c, s in clumps:
        for _ in range(per):
            p = Vector(c) + Vector((r.gauss(0, s * .5), r.gauss(0, s * .5), r.gauss(0, s * (.8 if kind == 'servi' else .4)))); n = (Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(.5, 1)))).normalized(); t = n.orthogonal().normalized(); t.rotate(Matrix.Rotation(r.random() * 6.3, 3, n)); b = n.cross(t); w, h = leaf_s * r.uniform(.7, 1.2), leaf_s * r.uniform(1.1, 1.8) * (1.6 if kind in ('servi', 'cam') else 1); i = len(V)
            V += [p - b * h, p + t * w, p + b * h, p - t * w]; F.append((i, i + 1, i + 2, i + 3)); MI.append(1 + r.randrange(3))
    me = bpy.data.meshes.new(kind); me.from_pydata([tuple(v) for v in V], [], F); [me.materials.append(m) for m in [bark] + leaf]; me.polygons.foreach_set('material_index', MI); me.update(); o = bpy.data.objects.new(kind, me); bpy.context.scene.collection.objects.link(o); return o


bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_adaptive_sampling = True; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x = sc.render.resolution_y = SIZE; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .76, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
sun = bpy.data.lights.new('s', 'SUN'); sun.energy = 3.4; sun.color = (1, .93, .80); sun.angle = .05; so = bpy.data.objects.new('s', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(48), 0, math.radians(-38))
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 1.08; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; co.location = (0, -4, .5 + 4 * math.tan(math.radians(9))); co.rotation_euler = (math.radians(81), 0, 0)      # terastan hafif yukarıdan bakış
bark, bark2 = mat('kabuk', '#6b5644'), mat('kabuk2', '#8d8272'); G = lambda *c: [mat('y', k, .6, True) for k in c]
KINDS = [('a', 3, G('#5c7a34', '#6f8c3e', '#4d6a2e'), bark), ('b', 8, G('#4f7034', '#5f8040', '#43602c'), bark), ('c', 21, G('#6d8438', '#7f9445', '#5a7030'), bark), ('d', 34, G('#54743a', '#668645', '#466232'), bark),
         ('servi', 5, G('#2e4426', '#38502c', '#25381f'), bark), ('servi', 9, G('#33492a', '#3d5530', '#293d22'), bark), ('cam', 13, G('#46602f', '#54703a', '#3a5228'), bark), ('cinar', 55, G('#7a8f42', '#8a9c4c', '#667c38'), bark2)]
tiles = []
for i, (k, seed, leaf, bk) in enumerate(KINDS):
    o = build(k, seed, leaf, bk); sc.render.filepath = f'{OUT}/t{i}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o); print('ağaç', i, k, flush=True)
# yaprak kümesi kartı (yakın ağaç için): düzlemde dağılmış yapraklar
r = random.Random(2); V, F, MI = [], [], []
for _ in range(210):
    a, d = r.random() * 2 * pi, .44 * math.sqrt(r.random()); p = Vector((d * math.cos(a), r.uniform(-.05, .05), .5 + d * math.sin(a))); an = r.random() * 6.3; t = Vector((math.cos(an), r.uniform(-.3, .3), math.sin(an))); b = Vector((-math.sin(an), r.uniform(-.3, .3), math.cos(an))); w_, h = r.uniform(.022, .032), r.uniform(.04, .06); i = len(V); V += [p - b * h, p - b * h * .2 + t * w_, p + b * h, p - b * h * .2 - t * w_]; F.append((i, i + 1, i + 2, i + 3)); MI.append(r.randrange(3))
me = bpy.data.meshes.new('kart'); me.from_pydata([tuple(v) for v in V], [], F); [me.materials.append(m) for m in G('#6f8b41', '#829c4e', '#5c7735')]; me.polygons.foreach_set('material_index', MI); o = bpy.data.objects.new('kart', me); sc.collection.objects.link(o); cam.ortho_scale = 1; co.location = (0, -4, .5); co.rotation_euler = (pi / 2, 0, 0); so.rotation_euler = (math.radians(70), 0, math.radians(-20)); sc.render.filepath = f'{OUT}/yaprak.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
# yakın ağaç: gövde + yaprak kartları (küme başına bir kare)
rr = random.Random(11); limbs, _ = tree_shape('c', rr); V, F, UV, MI, N = [], [], [], [], []
for a, b, r0, r1 in limbs:
    a, b = Vector(a), Vector(b); q = (b - a).to_track_quat('Z', 'Y'); i = len(V)
    for p, R in ((a, r0), (b, r1)):
        for k in range(7): n = q @ Vector((math.cos(k / 7 * 2 * pi), math.sin(k / 7 * 2 * pi), 0)); V.append(p + n * R); N.append(n)
    for k in range(7): F.append((i + k, i + (k + 1) % 7, i + 7 + (k + 1) % 7, i + 7 + k)); MI.append(0); UV += [(k / 7, 0), ((k + 1) / 7, 0), ((k + 1) / 7, 2), (k / 7, 2)]
for a, b, r0, r1 in limbs[1:] + [((0, 0, 0), (0, 0, .74), 0, 0)]:
    for _ in range(30):
        d = Vector((rr.gauss(0, 1), rr.gauss(0, 1), rr.gauss(0, 1))).normalized(); p = Vector(b) + Vector((d.x, d.y, d.z * .75)) * .15 * rr.uniform(.35, 1.1); s = rr.uniform(.075, .11); n = (d + Vector((rr.gauss(0, .5), rr.gauss(0, .5), rr.gauss(0, .5)))).normalized(); t = n.orthogonal().normalized(); t.rotate(Matrix.Rotation(rr.random() * 6.3, 3, n)); bb = n.cross(t); i = len(V)
        out = (p - Vector((0, 0, .55))).normalized(); V += [p - t * s - bb * s, p + t * s - bb * s, p + t * s + bb * s, p - t * s + bb * s]; N += [out] * 4; F.append((i, i + 1, i + 2, i + 3)); MI.append(1); UV += [(0, 0), (1, 0), (1, 1), (0, 1)]
me = bpy.data.meshes.new('agac'); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(bark); me.materials.append(mat('yaprak', '#ffffff')); me.polygons.foreach_set('material_index', MI); me.polygons.foreach_set('use_smooth', [True] * len(F)); uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', [c for p in UV for c in p]); me.normals_split_custom_set_from_vertices([tuple(n) for n in N]); o = bpy.data.objects.new('agac', me); sc.collection.objects.link(o)
for x in [q for q in sc.objects if q.type != 'MESH']: bpy.data.objects.remove(x)
bpy.ops.export_scene.gltf(filepath=f'{OUT}/agac.glb', export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_yup=True); print('üçgen', len(F) * 2)
