"""Fotogrametri taramasının yükseklik ızgarası: her noktada taramanın en alçak ve en yüksek yüzü ile üst yüzün fotoğraftaki parlaklığı.
Kullanım: python scripts/blender/yer_kazi_kot.py YER ÇALIŞMA x0 x1 z0 z1 [adım]
Çıktı: scripts/blender/yerler/veri/YER-kot.npz (alt, ust, isik: satır z, sütun x; tarama yoksa nan). Tarama yenilenirse yeniden çalıştırılır."""
import sys, os, importlib; import numpy as np, bpy
from mathutils import Vector; from mathutils.bvhtree import BVHTree
K = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, K)
ad, OUT = sys.argv[1:3]; x0, x1, z0, z1 = map(float, sys.argv[3:7]); d = float(sys.argv[7]) if len(sys.argv) > 7 else .2; Y = importlib.import_module('yerler.' + ad.replace('-', '_'))
bpy.ops.wm.read_factory_settings(use_empty=True); V, F, L = [], [], []
for t in Y.TARAMA:
    n0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{OUT}/{ad}/{t}.glb'); im = bpy.data.images.load(f'{OUT}/{ad}/{t}.png'); w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(h, w, 4)[..., :3].mean(-1)
    o = next(q for q in set(bpy.data.objects) - n0 if q.type == 'MESH'); o.data.calc_loop_triangles(); n = len(V); uv = o.data.uv_layers[0].data
    for q in o.data.loop_triangles: u = sum((uv[i].uv for i in q.loops), Vector((0, 0))) / 3; L.append(px[int(u.y * h) % h, int(u.x * w) % w])
    V += [tuple((lambda p: (p.x, p.z, -p.y))(o.matrix_world @ v.co)) for v in o.data.vertices]; F += [tuple(n + i for i in t.vertices) for t in o.data.loop_triangles]
B = BVHTree.FromPolygons(V, F, all_triangles=True); X, Z = np.arange(x0, x1 + d / 2, d), np.arange(z0, z1 + d / 2, d); alt = np.full((len(Z), len(X)), np.nan, np.float32); ust = alt.copy(); isik = alt.copy()
for j, z in enumerate(Z):
    for i, x in enumerate(X):
        a = B.ray_cast(Vector((x + .003, -50, z + .003)), Vector((0, 1, 0)))[0]
        if a is not None: alt[j, i] = a.y; b = B.ray_cast(Vector((x + .003, 80, z + .003)), Vector((0, -1, 0))); ust[j, i] = b[0].y; isik[j, i] = L[b[2]]
f = f'{K}/yerler/veri/{ad}-kot.npz'; np.savez_compressed(f, x0=x0, z0=z0, d=d, alt=np.round(alt, 2).astype(np.float16), ust=np.round(ust, 2).astype(np.float16), isik=np.round(isik, 2).astype(np.float16)); print(alt.shape, 'dolu', np.isfinite(alt).mean(), os.path.getsize(f))
