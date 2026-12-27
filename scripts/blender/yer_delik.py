#!/usr/bin/env python3
"""Yürünebilir noktalardan her yöne ışın atar; aşağı bakarken hiçbir yüzeye değmeyen ışın modeldeki deliktir (oyunda gökyüzü rengi görünür).
Çalıştırma: python scripts/blender/yer_delik.py YER CALISMA [adım m] → delik yönlerini ve kümelerini yazar. Tavanlı noktalarda yukarı bakış da denetlenir."""
import bpy, gzip, json, math, struct, sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
YER, CAL = sys.argv[1:3]; ADIM = float(sys.argv[3]) if len(sys.argv) > 3 else 1.6; D = f'{CAL}/{YER}'; J = json.load(open(f'{D}/yer.json')); V, F = [], []; n = 0; SAH = []
for ad in J['isikli'] + J['tarama'] + J['uzak'] + (['arazi'] if J['arazi'] else []):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{D}/{ad}.glb')
    for o in bpy.context.scene.objects:
        if o.type != 'MESH': continue
        m = o.data; m.calc_loop_triangles(); v = np.empty(len(m.vertices) * 3, np.float32); m.vertices.foreach_get('co', v); M = np.array(o.matrix_world); v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; t = np.empty(len(m.loop_triangles) * 3, np.int32); m.loop_triangles.foreach_get('vertices', t)
        V.append(np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)); F.append(t.reshape(-1, 3) + n); n += len(v)
T = BVHTree.FromPolygons(np.concatenate(V).tolist(), np.concatenate(F).tolist(), all_triangles=True, epsilon=1e-4)
b = gzip.open(f'{D}/nav.bin').read(); q = struct.unpack('<I', b[:4])[0]; B = json.loads(b[4:4 + q]); A = np.frombuffer(b[4 + q:], np.int16).reshape(B['k'], B['h'], B['w']); s = max(1, round(ADIM / B['s'])); K = [(B['x0'] + (i + .5) * B['s'], A[k, j, i] / 100, B['z0'] + (j + .5) * B['s']) for k in range(B['k']) for j in range(0, B['h'], s) for i in range(0, B['w'], s) if A[k, j, i] != -32768]
yon = [(math.cos(p) * math.sin(a), math.sin(p), math.cos(p) * math.cos(a)) for p in np.radians([-75, -62, -52, -44, -37, -31, -26, -22, -18, -15, -12, -9, -7, -5]) for a in np.arange(60) * math.pi / 30]; ust = [(math.cos(p) * math.sin(a), math.sin(p), math.cos(p) * math.cos(a)) for p in np.radians([5, 15, 28, 42, 58, 75]) for a in np.arange(30) * math.pi / 15]
L, U = [], []
for x, y, z in K:
    e = Vector((x, y + 1.6, z)); ofs = (.0013, 0, .0017)
    for d in yon:
        if T.ray_cast(e, Vector(d) + Vector(ofs))[0] is None: L.append((x, y, z, *d))
    if T.ray_cast(e, Vector((.01, 1, .02)), 6)[0] is not None and all(T.ray_cast(e, Vector((math.sin(a), .1, math.cos(a))), 60)[0] is not None for a in np.arange(12) * math.pi / 6):
        for d in ust:
            if T.ray_cast(e, Vector(d) + Vector(ofs))[0] is None: U.append((x, y, z, *d))
print(f'== {YER}: {len(K)} nokta, {len(K) * len(yon)} ışın, aşağıda delik {len(L)}, kapalı yerde yukarıda delik {len(U)}')
def kume(L, ad):
    G = {}
    for x, y, z, *d in L: G.setdefault((round(x / 4), round(y / 3), round(z / 4)), []).append((x, y, z, *d))
    for g in sorted(G.values(), key=len, reverse=True)[:14]: c = g[len(g) // 2]; h = np.array(c[:3]) + V_(1.6) + np.array(c[3:]) * 5; print(ad, len(g), 'nokta', np.round(c[:3], 1).tolist(), 'yön', np.round(c[3:], 2).tolist(), '| bak4: "%.1f,%.1f,%.1f,%.1f,%.1f,%.1f"' % (c[0], c[2], c[1], *h))
V_ = lambda h: np.array([0, h, 0.])
kume(L, 'aşağı'); kume(U, 'yukarı'); np.save(f'{D}/delik.npy', np.array(L))
