"""
Galata terası: gerçek yol çizgileri → public/galata-kulesi/galata-yollar.bin (oyunda şerit ağ ve araçlar bunlardan kurulur)
Kaynak: Overture Maps "transportation/segment" (OpenStreetMap, ODbL). https://docs.overturemaps.org/  ·  © OpenStreetMap katkıcıları
Kullanım: python galata_yol.py roads.parquet çıktı.bin
Biçim (küçük uçlu): uint32 çizgi sayısı; her çizgi: uint8 sınıf (0 ana yol, 1 cadde, 2 sokak, 3 yaya), uint8 köşe sayısı n, int16 x,z × n (0,1 m; kuleye göre).
Yakından uzağa sıralı."""
import math, struct, sys
import pyarrow.parquet as pq, shapely
G = (28.97413, 41.02562); M = 111320; C = math.cos(math.radians(G[1])); R_MIN, R_MAX = 255, 3000
CLS = {'motorway': 0, 'trunk': 0, 'primary': 0, 'secondary': 0, 'tertiary': 1, 'residential': 2, 'unclassified': 2, 'living_street': 2, 'service': 2, 'pedestrian': 3}
ring = shapely.Point(0, 0).buffer(R_MAX, 64).difference(shapely.Point(0, 0).buffer(R_MIN, 64)); out = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in CLS: continue
    g = shapely.from_wkb(r['geometry'])
    if g.geom_type != 'LineString': continue
    l = shapely.LineString([((x - G[0]) * M * C, -(y - G[1]) * M) for x, y in g.coords]).simplify(0.6).intersection(ring)
    for p in getattr(l, 'geoms', [l]):
        if p.geom_type != 'LineString' or p.length < 4: continue
        c = list(p.coords)
        for i in range(0, len(c) - 1, 250): out.append((p.distance(shapely.Point(0, 0)), CLS[r['class']], c[i:i + 251]))
out.sort(key=lambda t: t[0])
with open(sys.argv[2], 'wb') as f:
    f.write(struct.pack('<I', len(out)))
    for _, k, c in out:
        f.write(struct.pack('<BB', k, len(c)))
        for x, z in c: f.write(struct.pack('<hh', round(x * 10), round(z * 10)))
print(len(out), 'yol', sum(len(c) for *_, c in out), 'köşe', round(sum(math.dist(a, b) for *_, c in out for a, b in zip(c, c[1:])) / 1000), 'km')
