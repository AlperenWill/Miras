"""Balıklıgöl çevresi: OpenStreetMap (ODbL) yapı ve yol izleri + AWS Terrain Tiles (SRTM) yükseklik -> src/app/games/balikligol/plan.json
Kullanım: python -I plan.py <girdi> <cikti.json>   girdi: o.json, k.json (OSM API 0.6 map.json), dem/<x>-<y>.png (terrarium z14)
Başlangıç 37.1478 K, 38.7842 D; +x doğu, +z güney, metre; yükseklik göl kıyısına (516 m) göre."""
import base64, json, math, sys
import numpy as np
from PIL import Image
IN, OUT = sys.argv[1:3]
LO, LA = 38.7842, 37.1478
f = lambda p: ((p[0] - LO) * 111320 * math.cos(math.radians(LA)), -(p[1] - LA) * 110990)
N, W = {}, {}
for n in ('o', 'k'):
    for e in json.load(open(f'{IN}/{n}.json'))['elements']:
        if e['type'] == 'node': N[e['id']] = f((e['lon'], e['lat']))
        elif e['type'] == 'way': W[e['id']] = e
poly = lambda w: [N[i] for i in w['nodes'] if i in N]
area = lambda p: abs(sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p)))) / 2
R1 = lambda p: [[round(x, 1), round(z, 1)] for x, z in p]
inner = lambda x, z: -78 < x < 131 and -33 < z < 146
bld, paths, roads = [], [], []
for w in W.values():
    t, p = w.get('tags', {}), poly(w)
    if len(p) < 2: continue
    cx, cz = sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p)
    if 'building' in t and len(p) > 3 and not inner(cx, cz) and area(p) > 30 and abs(cx) < 560 and abs(cz) < 560:
        q = p[:-1] if p[0] == p[-1] else p
        bld.append(R1(q))
    h = t.get('highway')
    if h in ('footway', 'path', 'pedestrian', 'steps', 'service') and any(-80 < x < 135 and 14 < z < 150 for x, z in p): paths.append(R1(p))
    elif h and h not in ('footway', 'path', 'steps'): roads.append(dict(w=9 if h in ('primary', 'secondary', 'tertiary', 'trunk') else 5, p=R1([q for q in p if abs(q[0]) < 700 and abs(q[1]) < 700])))
roads = [r for r in roads if len(r['p']) > 1]
# yükseklik ızgarası
X, Y, n = [9955, 9956, 9957, 9958, 9959], [6367, 6368, 6369, 6370], 2 ** 14
big = np.zeros((1024, 1280))
for i, x in enumerate(X):
    for j, y in enumerate(Y):
        q = np.asarray(Image.open(f'{IN}/../dem/{x}-{y}.png').convert('RGB'), float); big[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = q[..., 0] * 256 + q[..., 1] + q[..., 2] / 256 - 32768
k = np.array([1, 2, 1]) / 4
for ax in (0, 1): big = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 1, 'edge'), k, 'valid'), ax, big)
m = 40075016.7 * math.cos(math.radians(LA)) / n / 256
cx, cy = ((LO + 180) / 360 * n - X[0]) * 256, ((1 - math.asinh(math.tan(math.radians(LA))) / math.pi) / 2 * n - Y[0]) * 256
S, X0, Z0, NX, NZ = 20, -1100, -900, 111, 101
g = np.zeros((NZ, NX))
for j in range(NZ):
    for i in range(NX):
        u, v = cx + (X0 + i * S) / m, cy + (Z0 + j * S) / m; a, b = int(u), int(v); du, dv = u - a, v - b
        g[j, i] = (big[b, a] * (1 - du) + big[b, a + 1] * du) * (1 - dv) + (big[b + 1, a] * (1 - du) + big[b + 1, a + 1] * du) * dv - 516
q = np.round((g + 50) * 10).astype('<u2')
castle = R1(poly(W[188882056])[:-1])
json.dump(dict(src='© OpenStreetMap katkıcıları (ODbL 1.0); yükseklik: AWS Terrain Tiles / SRTM', grid=dict(x0=X0, z0=Z0, s=S, nx=NX, nz=NZ, h=base64.b64encode(q.tobytes()).decode()),
    lake=R1(poly(W[188098897])[:-1]), zeliha=R1(poly(W[188110243])[:-1]), castle=castle, buildings=bld, paths=paths, roads=roads), open(OUT, 'w'), separators=(',', ':'), ensure_ascii=False)
print('yapı', len(bld), 'patika', len(paths), 'yol', len(roads), 'min/maks', g.min(), g.max())
