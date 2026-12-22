#!/usr/bin/env python3
"""Altındere ormanı: doğu ladini, kayın ve eğrelti. Blender'da modellenir, saydam görsele çevrilir.
Çıktı: orman-atlas.png (4 × 2 kare: üst sıra 4 ladin, alt sıra 2 kayın, 1 genç ladin, 1 çalı), dal.png (ladin dalı kartı), egrelti.png, ladin.glb (yakın ladin: gövde + dal kartları)
Çalıştırma: python scripts/blender/sumela_agac_model.py CIKTI [kare=512] [örnek=24]"""
import bpy, math, os, random, sys
import numpy as np
from mathutils import Matrix, Vector
OUT = sys.argv[1]; SIZE = int(sys.argv[2]) if len(sys.argv) > 2 else 512; SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 24; os.makedirs(OUT, exist_ok=True); pi, sin, cos = math.pi, math.sin, math.cos
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = SPP; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 4; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.color_mode = 'RGBA'
def mat(ad, renk, saydam=.3):
    m = bpy.data.materials.new(ad); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; c = [(int(renk[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)]; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .75
    if saydam: t, x = nt.nodes.new('ShaderNodeBsdfTranslucent'), nt.nodes.new('ShaderNodeMixShader'); t.inputs[0].default_value = [q * 1.5 for q in c] + [1]; x.inputs[0].default_value = saydam; nt.links.new(b.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m
class Ag:
    def __init__(s): s.V, s.F, s.M = [], [], []
    def cubuk(s, a, b, r0, r1, m=0, k=6):
        a, b = Vector(a), Vector(b); q = (b - a).to_track_quat('Z', 'Y'); i = len(s.V); s.V += [p + q @ Vector((R * cos(j / k * 2 * pi), R * sin(j / k * 2 * pi), 0)) for p, R in ((a, r0), (b, r1)) for j in range(k)]; s.F += [(i + j, i + (j + 1) % k, i + k + (j + 1) % k, i + k + j) for j in range(k)]; s.M += [m] * k
    def yaprak(s, p, yon, en, boy, m, r):
        n = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(.6, .8))).normalized(); t = yon.cross(n); t = t.normalized() if t.length > 1e-4 else yon.orthogonal().normalized(); i = len(s.V); s.V += [p, p + yon * boy * .45 + t * en, p + yon * boy, p + yon * boy * .45 - t * en]; s.F.append((i, i + 1, i + 2, i + 3)); s.M.append(m)
    def nesne(s, ad, mats):
        me = bpy.data.meshes.new(ad); me.from_pydata([tuple(v) for v in s.V], [], s.F); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', s.M); me.update(); o = bpy.data.objects.new(ad, me); sc.collection.objects.link(o); return o
def dal(A, a, yon, L, r, ince, igne, m0=1, sik=3):
    """Ladin dalı: ana eksen, yan sürgünler, iki yana ve aşağı bakan iğneler"""
    a, yon = Vector(a), Vector(yon).normalized(); yanal = yon.cross(Vector((0, 0, 1))).normalized(); A.cubuk(a, a + yon * L, ince, ince * .3, 0, 4); n = max(4, int(L / igne / 2.1))
    for i in range(n):
        t = (i + .5) / n; p = a + yon * L * t + Vector((0, 0, -.10 * L * t * t)); u = L * .42 * (1 - t) ** .8 + igne * 1.2
        for s in (-1, 1):
            d = (yon * .75 + yanal * s * r.uniform(.7, 1.05) + Vector((0, 0, r.uniform(-.38, -.02)))).normalized(); k = max(2, int(u / igne / .8))
            for j in range(k):
                q = p + d * u * (j + .3) / k + Vector((0, 0, -.18 * u * (j / k) ** 2))
                for _ in range(sik): e = (d * .9 + Vector((r.gauss(0, .5), r.gauss(0, .5), r.gauss(-.05, .38)))).normalized(); A.yaprak(q, e, igne * .17, igne * r.uniform(.8, 1.35), m0 + min(2, int(r.random() * 2.2 + (1.0 if j > k * .75 else 0))), r)
def ladin(seed, gen=.225, bas=.09, seyrek=1.0, igne=.0105):
    r = random.Random(seed); A = Ag(); A.cubuk((0, 0, 0), (0, 0, .97), .013, .002); z = bas; k = 0
    while z < .985:
        R = gen * (1 - z) ** .95 * (1 + .16 * sin(z * 23 + seed)) * r.uniform(.72, 1.15) + .002; n = max(3, int((12 if z < .6 else 9 if z < .85 else 5) * seyrek))
        for i in range(n): a = k * 2.4 + i / n * 2 * pi + r.uniform(-.25, .25); L = R * r.uniform(.5, 1.2); dal(A, (0, 0, z + r.uniform(-.014, .014)), (cos(a), sin(a), .55 * z - .26 + r.uniform(-.12, .12)), L, r, .0016, igne)
        z += .020 + .010 * (1 - z); k += 1
    for _ in range(90): q = r.uniform(.93, 1); A.yaprak(Vector((0, 0, q)), Vector((r.gauss(0, 1), r.gauss(0, 1), 1.2)).normalized(), igne * .15, igne * (1.6 - (q - .93) * 12), 2, r)
    return A
def kayin(seed, en=.34, bas=.2):
    r = random.Random(seed); A = Ag(); top = Vector((r.uniform(-.02, .02), 0, bas + .2)); A.cubuk((0, 0, 0), top, .022, .014); B = [(Vector((0, 0, .74)), en * .55)]
    for k in range(30): a = k * 2.4 + r.random(); u = r.uniform(.25, 1) ** .7; e = Vector((en * .9 * u * cos(a), en * .9 * u * sin(a), bas + .1 + (k / 30) * .56 * (1.25 - u * .5) + r.uniform(-.03, .03))); A.cubuk(top * r.uniform(.5, 1) + Vector((0, 0, .2 * k / 30)), e, .006, .002); B.append((e, en * r.uniform(.26, .42)))
    for c, R in B:
        for _ in range(int(1500 * (R / .09) ** 2)):
            v = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * R * r.uniform(.3, 1.2); v.z *= .85; e = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(-.2, .5))).normalized(); A.yaprak(c + v, e, .0048, .0125 * r.uniform(.8, 1.3), 1 + r.randrange(3), r)
    return A
def cali(seed):
    r = random.Random(seed); A = Ag()
    for _ in range(9000): a = r.random() * 2 * pi; d = .44 * math.sqrt(r.random()); h = .5 * math.sqrt(max(0, 1 - (d / .46) ** 2)) * (1 + .25 * sin(a * 3 + seed)); p = Vector((d * cos(a), d * sin(a), h * r.uniform(.35, 1))); A.yaprak(p, Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(.3, .7))).normalized(), .011, .03, 1 + r.randrange(3), r)
    return A
def egrelti(seed):
    r = random.Random(seed); A = Ag()
    for k in range(15):
        a = k * 2.4 + r.random() * .5; L = r.uniform(.42, .6); d = Vector((cos(a), sin(a), 0)); P = [d * L * .82 * sin(t * 1.35) + Vector((0, 0, L * (1.25 * t - .85 * t * t))) for t in [i / 26 for i in range(27)]]
        for i in range(26):
            p, q = P[i], P[i + 1]; A.cubuk(p, q, .0022, .002, 0, 3); t = i / 26; u = .13 * L / .5 * sin(pi * min(1, t * .92 + .12)) ** .8; f = (q - p).normalized(); y = f.cross(Vector((0, 0, 1))).normalized()
            for s in (-1, 1):
                e = (y * s + f * .35 + Vector((0, 0, -.12))).normalized(); n = 7
                for j in range(n):
                    for ss in (-1, 1): A.yaprak(p + e * u * (j + .4) / n, (e * .55 + f * ss * .8).normalized(), .0045 * (1.2 - j / n), .021 * (1.15 - j / n * .8), 1 + r.randrange(3), r)
    return A
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.66, .79, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .95
sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sun.data.energy = 3.1; sun.data.color = (1, .93, .81); sun.data.angle = .08; sc.collection.objects.link(sun); sun.rotation_euler = (math.radians(48), 0, math.radians(-32))
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; sc.collection.objects.link(cam); sc.camera = cam
def cek(A, mats, ad, boy, olcek=1.04, egim=6, z=.5):
    o = A.nesne(ad, mats); sc.render.resolution_x = sc.render.resolution_y = boy; cam.data.ortho_scale = olcek; cam.location = (0, -4 * cos(math.radians(egim)), z + 4 * sin(math.radians(egim))); cam.rotation_euler = (math.radians(90 - egim), 0, 0); sc.render.filepath = f'{OUT}/{ad}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o); print(ad, len(A.F), flush=True)
kb, kbk = mat('kabuk', '#5d4b3d', 0), mat('kayin-kabuk', '#8b8a82', 0); Y = lambda *c: [mat('y', q) for q in c]
L1, L2, L3 = Y('#2b3d22', '#384f2b', '#4f6a38'), Y('#2f4225', '#3e5530', '#58733f'), Y('#26381f', '#334828', '#486235'); K1, K2, CC = Y('#4d6430', '#5b7538', '#6f8a45'), Y('#455c2c', '#546d35', '#68823f'), Y('#405730', '#4f6838', '#647d45')
for i, (A, m) in enumerate([(ladin(3), [kb] + L1), (ladin(8, .19, .13), [kb] + L2), (ladin(14, .26, .06), [kb] + L3), (ladin(27, .18, .2, .8), [kb] + L1), (kayin(5), [kbk] + K1), (kayin(12, .30, .26), [kbk] + K2), (ladin(33, .32, .03, 1, .017), [kb] + L2), (cali(4), [kb] + CC)]): cek(A, m, f't{i}', SIZE)
A = Ag(); dal(A, (0, 0, 0), (1, 0, 0), .96, random.Random(6), .006, .0135, 1, 5); A.V = [Vector((v.x - .5, v.z, v.y + .5)) for v in A.V]; sun.rotation_euler = (math.radians(68), 0, math.radians(-20)); cek(A, [kb] + L2, 'dal', SIZE * 2, 1, 0)      # dal, üstten: kök solda
sun.rotation_euler = (math.radians(48), 0, math.radians(-32)); cek(egrelti(7), [mat('s', '#6d7a3a')] + Y('#48692f', '#577a38', '#6d9145'), 'egrelti', SIZE, 1.06, 24, .3)
# yakın ladin: gövde + dal kartları (kart kökü gövdede, ucu aşağı eğik)
r = random.Random(41); V, F, UV, MI, N = [], [], [], [], []
for a, b, ra, rb in ((0, .5, .014, .009), (.5, .98, .009, .001)):
    i = len(V)
    for z, R in ((a, ra), (b, rb)):
        for k in range(9): n = Vector((cos(k / 8 * 2 * pi), sin(k / 8 * 2 * pi), 0)); V.append(n * R + Vector((0, 0, z))); N.append(n)
    for k in range(8): F.append((i + k, i + k + 1, i + 10 + k, i + 9 + k)); MI.append(0); UV += [(k / 8, a * 12), ((k + 1) / 8, a * 12), ((k + 1) / 8, b * 12), (k / 8, b * 12)]
z, k = .12, 0
while z < .985:
    R = .185 * (1 - z) ** .8 + .012; n = 7 if z < .7 else 5
    for i in range(n):
        a = k * 2.4 + i / n * 2 * pi + r.uniform(-.2, .2); L = R * r.uniform(.85, 1.2); d = Vector((cos(a), sin(a), .28 * z - .06 + r.uniform(-.07, .07))).normalized(); y = d.cross(Vector((0, 0, 1))).normalized(); y.rotate(Matrix.Rotation(r.uniform(-.55, .55), 3, d)); w_ = L * .5; o = Vector((0, 0, z)); ort = o + d * L * .55; uc = o + d * L + Vector((0, 0, -.2 * L)); q = len(V); up = (Vector((0, 0, 1)) + d * .8).normalized()
        V += [o - y * w_ * .8, o + y * w_ * .8, ort - y * w_, ort + y * w_, uc - y * w_ * .9, uc + y * w_ * .9]; N += [up] * 6; F += [(q, q + 1, q + 3, q + 2), (q + 2, q + 3, q + 5, q + 4)]; MI += [1, 1]; e0, e1 = .02, .98; UV += [(0, e0), (0, e1), (.55, e1), (.55, e0), (.55, e0), (.55, e1), (1, e1), (1, e0)]
    z += .027 + .02 * (1 - z); k += 1
me = bpy.data.meshes.new('ladin'); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(kb); me.materials.append(mat('dal', '#ffffff', 0)); me.polygons.foreach_set('material_index', MI); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.uv_layers.new(name='UVMap').data.foreach_set('uv', [c for p in UV for c in p]); me.normals_split_custom_set_from_vertices([tuple(n) for n in N]); o = bpy.data.objects.new('ladin', me); sc.collection.objects.link(o)
for q in [q for q in sc.objects if q.type != 'MESH']: bpy.data.objects.remove(q)
bpy.ops.export_scene.gltf(filepath=f'{OUT}/ladin.glb', export_format='GLB', export_materials='EXPORT', export_image_format='NONE', export_yup=True); print('ladin üçgen', len(F) * 2)
