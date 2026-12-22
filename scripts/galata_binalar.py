"""
Galata Kulesi teras manzarası: gerçek bina tabanları → public/galata-kulesi/galata-binalar.bin

Kaynak: Overture Maps "buildings" teması (çoğu OpenStreetMap, kalanı Microsoft ML Buildings; lisans ODbL).
  https://docs.overturemaps.org/guides/buildings/  ·  © OpenStreetMap katkıcıları
Önce sınır kutusunu indir (anonim S3, pyarrow):
  ds.dataset('overturemaps-us-west-2/release/<sürüm>/theme=buildings/type=building/', filesystem=S3FileSystem(anonymous=True, region='us-west-2'))
  filtre: bbox 28.920–29.028 boylam, 40.985–41.066 enlem → ov.parquet
Sonra:  python galata_binalar.py ov.parquet public/galata-kulesi/galata-binalar.bin

Biçim (küçük-uçlu): uint32 bina sayısı; her bina: uint8 köşe sayısı n, uint8 yükseklik (0,5 m birim),
int16 x,z × n (0,2 m; kuleye göre yerel: x doğu, z güney). Binalar kuleye uzaklığa göre sıralı (yakından uzağa):
oyun cihaz gücüne göre baştan bir kısmını alır. Kat sayısı verisi olmayan binaya kimliğinden türetilen 3–7 kat verilir (temsilî).
"""
import sys, math, struct, hashlib
import pyarrow.parquet as pq, shapely

G = (28.97413, 41.02562); M = 111320; C = math.cos(math.radians(G[1]))
R_MIN, R_MAX = 262, 4300            # meydan sahnesi (MEYDAN_CITY_R) içi atılır; uzaktakiler (FAR ötesi) sadeleştirilir
FAR = 1500
loc = lambda lon, lat: ((lon - G[0]) * M * C, -(lat - G[1]) * M)

def height(r, area):
    if r['height']: return r['height']
    f = r['num_floors']
    if not f:
        hsh = int(hashlib.md5(r['id'].encode()).hexdigest()[:8], 16) / 0xffffffff
        if area < 40: f = 1 + int(hsh * 2)
        else: f = [3, 4, 4, 5, 5, 5, 6, 6, 7][int(hsh * 9) % 9]
    return 3.2 * f + 1.0

out = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    g = shapely.from_wkb(r['geometry'])
    if g.geom_type == 'MultiPolygon': g = max(g.geoms, key=lambda p: p.area)
    if g.geom_type != 'Polygon': continue
    ring = shapely.Polygon([loc(*p) for p in g.exterior.coords]).simplify(0.8, preserve_topology=True)
    if ring.is_empty or ring.geom_type != 'Polygon' or ring.area < 12: continue
    c = ring.centroid; d = math.hypot(c.x, c.y)
    if not (R_MIN < d < R_MAX): continue
    if d > FAR:                      # uzakta 1–2 m'lik girinti görünmez: köşe azalt, kulübeleri at
        if ring.area < 35: continue
        s = ring.simplify(1.2 + (d - FAR) / 1100, preserve_topology=True)
        if s.geom_type == 'Polygon' and not s.is_empty and len(s.exterior.coords) > 3: ring = s
    pts = list(ring.exterior.coords)[:-1]
    if len(pts) > 40: pts = list(ring.simplify(2.0).exterior.coords)[:-1]
    if len(pts) < 3 or len(pts) > 255: continue
    if shapely.Polygon(pts).exterior.is_ccw: pts = pts[::-1]          # tek yön (x doğu, z güney düzleminde saat yönü)
    h = min(127, max(3.0, height(r, ring.area)))
    out.append((d, pts, h))
out.sort(key=lambda t: t[0])
with open(sys.argv[2], 'wb') as f:
    f.write(struct.pack('<I', len(out)))
    for d, pts, h in out:
        f.write(struct.pack('<BB', len(pts), round(h * 2)))
        for x, z in pts: f.write(struct.pack('<hh', round(x * 5), round(z * 5)))
print(len(out), 'bina'); print('uzaklık (n → m):', {n: round(out[n - 1][0]) for n in (18000, 40000, len(out))})
