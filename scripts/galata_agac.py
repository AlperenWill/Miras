"""
Galata Kulesi teras manzarası: gerçek ağaç konumları → public/galata-kulesi/galata-agaclar.bin

Overture base/land 'tree' noktaları ve 'tree_row' çizgileri olduğu gibi; ağaçlık (tree/forest/wood) alanlar sık,
park/bahçe/mezarlık alanları seyrek ve rastgele (tohumlu) doldurulur. Bina tabanına düşen noktalar atılır.
Mezarlıklardakiler servidir (İstanbul mezarlıklarının bilinen görünümü).
Kaynak: Overture Maps (base/land, base/land_use, buildings/building; OpenStreetMap, ODbL). https://docs.overturemaps.org/
Kullanım: python galata_agac.py land.parquet land_use.parquet building.parquet çıktı.bin
Biçim: uint32 sayı; her ağaç için int16 x·10, int16 z·10 (m, kuleye göre; x doğu, z güney), uint8 tür (0 yaprak, 1 servi), uint8 boy·10
"""
import sys, math, random, struct
import pyarrow.parquet as pq, shapely
from shapely.strtree import STRtree

G = (28.97413, 41.02562); M = 111320; C = math.cos(math.radians(G[1]))
R_MIN, R_MAX = 262, 2300
def L(lon, lat): return ((lon - G[0]) * M * C, -(lat - G[1]) * M)
def geoms(g): return getattr(g, 'geoms', [g])

land, lu, bld, out = sys.argv[1:5]
rnd = random.Random(5)
trees = []   # (x, z, kind, size)
def add(lon, lat, kind, size):
    x, z = L(lon, lat); r = math.hypot(x, z)
    if R_MIN < r < R_MAX: trees.append((x, z, kind, size, lon, lat))
def scatter(g, per_m2, kind, smin, smax):
    for p in geoms(g):
        if p.geom_type != 'Polygon': continue
        x0, y0, x1, y1 = p.bounds; A = p.area * M * M * C; n = min(3000, int(A * per_m2 + rnd.random()))
        for _ in range(n * 3):
            if n <= 0: break
            lon, lat = x0 + rnd.random() * (x1 - x0), y0 + rnd.random() * (y1 - y0)
            if p.contains(shapely.Point(lon, lat)): add(lon, lat, kind, smin + rnd.random() * (smax - smin)); n -= 1

for r in pq.read_table(land).to_pylist():
    g = shapely.from_wkb(r['geometry']); c = r['class']
    if c == 'tree' and g.geom_type == 'Point': add(g.x, g.y, 0, 7 + rnd.random() * 5)
    elif c == 'tree_row':
        for l in geoms(g):
            if l.geom_type != 'LineString': continue
            n = max(2, int(l.length * M / 9))
            for k in range(n + 1): q = l.interpolate(k / n, normalized=True); add(q.x, q.y, 0, 7 + rnd.random() * 3)
    elif c in ('forest', 'wood', 'tree'): scatter(g, 1 / 45, 0, 8, 14)
    elif c in ('shrub', 'scrub'): scatter(g, 1 / 120, 0, 4, 6)
for r in pq.read_table(lu).to_pylist():
    c = r['class']; g = shapely.from_wkb(r['geometry'])
    if c in ('cemetery', 'grave_yard'): scatter(g, 1 / 70, 1, 12, 18)
    elif c in ('park', 'garden'): scatter(g, 1 / 160, 0, 7, 12)
    elif c in ('grass', 'meadow'): scatter(g, 1 / 500, 0, 6, 10)

blds = [shapely.from_wkb(r['geometry']) for r in pq.read_table(bld, columns=['geometry']).to_pylist()]
tree = STRtree(blds)
keep = []
for t in trees:
    pt = shapely.Point(t[4], t[5])
    if len(tree.query(pt, predicate='intersects')) == 0: keep.append(t)
keep.sort(key=lambda t: math.hypot(t[0], t[1]))   # yakından uzağa (düşük cihazda ilk N)
with open(out, 'wb') as f:
    f.write(struct.pack('<I', len(keep)))
    for x, z, kind, size, *_ in keep: f.write(struct.pack('<hhBB', round(x * 10), round(z * 10), kind, min(255, round(size * 10))))
print(len(trees), '→', len(keep))
