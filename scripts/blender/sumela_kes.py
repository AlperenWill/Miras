#!/usr/bin/env python3
"""Taramadan, avlunun doğusunda yeniden modellenen yapıları çıkarır (sumela_yapi.py dogu). Bölge avludan 3–20 m uzakta; tarama vadiden çekildiği için yakından erimiş görünüyordu.
Çalıştırma: python scripts/blender/sumela_kes.py GIRDI.glb CIKTI.glb      girdi sıkıştırılmamış olmalı (npx @gltf-transform/cli dequantize)"""
import json, struct, sys
import numpy as np
BOLGE = [(-7.1, 6.3), (4.2, 2.8), (17.3, .8), (17.6, -4.6), (15, -5.7), (11.4, -6.1), (10.7, -8.4), (9.0, -10), (8.8, -13.1), (5.8, -13.3), (1.4, -12.8), (1.0, -10), (-1.7, -9.3), (-7.1, -7.0)]
def oku(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 28 + n
    T = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5122: np.int16, 5121: np.uint8, 5120: np.int8}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}
    def ac(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(T[a['componentType']]); k = N[a['type']]; return np.ndarray((a['count'], k), t, b, o + v.get('byteOffset', 0) + a.get('byteOffset', 0), (v.get('byteStride', t.itemsize * k), t.itemsize)).copy()
    nd = next(q for q in j['nodes'] if 'mesh' in q); P = j['meshes'][nd['mesh']]['primitives'][0]; return ac(P['attributes']['POSITION']) * nd.get('scale', [1, 1, 1]) + nd.get('translation', [0, 0, 0]), ac(P['attributes']['NORMAL']), ac(P['attributes']['TEXCOORD_0']), ac(P['indices']).reshape(-1, 3).astype(np.int64)
def yaz(f, ad, V, N, U, F):
    B = [x.tobytes() for x in (V.astype('<f4'), N.astype('<f4'), U.astype('<f4'), F.astype('<u4'))]; bv, o = [], 0
    for i, x in enumerate(B): bv.append(dict(buffer=0, byteOffset=o, byteLength=len(x), target=34963 if i == 3 else 34962)); o += len(x)
    A = [dict(bufferView=0, componentType=5126, count=len(V), type='VEC3', min=V.min(0).tolist(), max=V.max(0).tolist()), dict(bufferView=1, componentType=5126, count=len(N), type='VEC3'), dict(bufferView=2, componentType=5126, count=len(U), type='VEC2'), dict(bufferView=3, componentType=5125, count=F.size, type='SCALAR')]
    j = json.dumps(dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name=ad)], meshes=[dict(name=ad, primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2), indices=3)])], accessors=A, bufferViews=bv, buffers=[dict(byteLength=o)])).encode(); j += b' ' * (-len(j) % 4); b = b''.join(B)
    open(f, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(b)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(b), b'BIN\0') + b)
V, N, U, F = oku(sys.argv[1]); C = V[F].mean(1); x, y, z = C.T; sil = np.zeros(len(C), bool)
for (x0, z0), (x1, z1) in zip(BOLGE, BOLGE[1:] + BOLGE[:1]): c = (z0 > z) != (z1 > z); sil ^= c & (x < (x1 - x0) * (z - z0) / ((z1 - z0) or 1e-9) + x0)
sil &= (y > -9) & (y < np.where((z < -9) & (x > 1.2), 8.2, 5.6)); F = F[~sil]; k, inv = np.unique(F, return_inverse=True); V = V.astype(np.float32); yaz(sys.argv[2], 'tarama-yakin', V[k], N[k], U[k], inv.reshape(-1, 3)); print('silinen üçgen', int(sil.sum()), 'kalan', len(F))
# arka kenarda kalan taramanın alt sınırı: sumela_yapi.py dogu() kaya yüzeyi buraya kadar çıkar
K = V[F].mean(1)
for (x0, z0), (x1, z1) in zip(BOLGE[3:], BOLGE[4:]):
    for t in (0, .5): p = (x0 + (x1 - x0) * t, z0 + (z1 - z0) * t); m = (np.hypot(K[:, 0] - p[0], K[:, 2] - p[1]) < .8) & (K[:, 1] > -3); print(np.round(p, 1).tolist(), np.round(np.percentile(K[m, 1], [2, 50]), 1).tolist() if m.any() else None)
