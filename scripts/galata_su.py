"""
Galata Kulesi teras manzarası: gerçek kıyı çizgisinden su maskesi → src/app/games/galata/waterMask.ts

Kaynak: Overture Maps "base" teması, type=water, subtype=ocean (OpenStreetMap kıyı çizgisinden; ODbL).
  https://docs.overturemaps.org/guides/base/  ·  © OpenStreetMap katkıcıları
İndirme galata_binalar.py ile aynı yoldan (theme=base/type=water, bbox 28.905–29.045 / 40.980–41.072) → water.parquet
Sonra:  python galata_su.py water.parquet src/app/games/galata/waterMask.ts

Kare ızgara: kuleye göre ±HALF m, CELL m'lik hücre; her satır su/kara koşu uzunlukları (kara ile başlar), base64 varint.
"""
import sys, math, base64
import pyarrow.parquet as pq, shapely
from shapely import prepared

G = (28.97413, 41.02562); M = 111320; C = math.cos(math.radians(G[1]))
HALF, CELL = 4800, 15
N = 2 * HALF // CELL
loc = lambda lon, lat: ((lon - G[0]) * M * C, -(lat - G[1]) * M)
box = shapely.box(-HALF, -HALF, HALF, HALF)
polys = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'ocean': continue
    g = shapely.transform(shapely.from_wkb(r['geometry']), lambda a: [loc(x, y) for x, y in a])
    polys.append(g.intersection(box))
sea = prepared.prep(shapely.union_all(polys))
out = bytearray()
def varint(v):
    while True:
        b = v & 0x7f; v >>= 7
        out.append(b | (0x80 if v else 0))
        if not v: return
water_cells = 0
for j in range(N):
    z = -HALF + (j + 0.5) * CELL
    row = [sea.contains(shapely.Point(-HALF + (i + 0.5) * CELL, z)) for i in range(N)]
    water_cells += sum(row)
    cur, run = False, 0
    for w in row:
        if w == cur: run += 1
        else: varint(run); cur, run = w, 1
    varint(run)
b64 = base64.b64encode(bytes(out)).decode()
with open(sys.argv[2], 'w') as f:
    f.write(f"""/**
 * Gerçek su maskesi (Boğaz, Haliç, Marmara): OpenStreetMap kıyı çizgisi (Overture Maps, ODbL) → scripts/galata_su.py ile üretilir; elle değiştirmeyin.
 * Kuleye göre ±{HALF} m kare, {CELL} m hücre; her satır kara/su koşu uzunlukları (kara ile başlar), base64 varint.
 */
export const WATER_HALF = {HALF}, WATER_CELL = {CELL}, WATER_N = {N};
export const WATER_RLE = '{b64}';
""")
print(N, len(b64), 'b64', water_cells / N / N)
