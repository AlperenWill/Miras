"""
Galata Kulesi teras manzarası: gerçek şehir zemini dokusu → public/galata-kulesi/galata-zemin.jpg

Kuşbakışı harita: bina tabanları (çatı tonları), park/çimen/mezarlık/ağaçlık alanlar, aradaki sokaklar ve deniz.
Kaynak: Overture Maps (buildings/building, base/land_use, base/land, base/water; OpenStreetMap + Microsoft ML Buildings, ODbL).
  https://docs.overturemaps.org/  ·  © OpenStreetMap katkıcıları
Sınır kutusu 28.915–29.034 boylam, 40.985–41.067 enlem (indirme: galata_binalar.py başlığındaki yol).
Kullanım: python galata_zemin.py building_big.parquet land_use_big.parquet land.parquet water.parquet çıktı.jpg
Doku kuleyi merkez alan 9000 m'lik kareyi kaplar (TerracePanorama EXTENT); üst kenar kuzey.
"""
import sys, math, hashlib
import pyarrow.parquet as pq, shapely
from PIL import Image, ImageDraw

G = (28.97413, 41.02562); M = 111320; C = math.cos(math.radians(G[1]))
EXT, OUT, SS = 9000, 2048, 2          # metre, piksel, süper örnekleme
S = OUT * SS; px = S / EXT
def P(lon, lat): return (((lon - G[0]) * M * C + EXT / 2) * px, (-(lat - G[1]) * M + EXT / 2) * px)

im = Image.new('RGB', (S, S), (150, 145, 138)); d = ImageDraw.Draw(im)   # sokak / zemin tonu
def fill(geom, col):
    for g in getattr(geom, 'geoms', [geom]):
        if g.geom_type != 'Polygon' or g.area <= 0: continue
        d.polygon([P(x, y) for x, y in g.exterior.coords], fill=col)
        for h in g.interiors: d.polygon([P(x, y) for x, y in h.coords], fill=(150, 145, 138))
def hsh(s): return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)

GREEN = {'grass': (128, 146, 98), 'park': (116, 140, 88), 'garden': (112, 136, 84), 'cemetery': (104, 124, 82), 'grave_yard': (104, 124, 82),
         'meadow': (132, 148, 100), 'flowerbed': (120, 140, 90), 'dog_park': (120, 140, 90), 'pitch': (110, 138, 92), 'playground': (150, 142, 120)}
for r in pq.read_table(sys.argv[2]).to_pylist():
    c = GREEN.get(r['class'])
    if c: fill(shapely.from_wkb(r['geometry']), c)
TREE = {'tree': (88, 110, 70), 'forest': (80, 102, 64), 'wood': (80, 102, 64), 'shrub': (100, 118, 78), 'scrub': (100, 118, 78), 'grass': (128, 146, 98)}
for r in pq.read_table(sys.argv[3]).to_pylist():
    c = TREE.get(r['class'])
    g = shapely.from_wkb(r['geometry'])
    if not c: continue
    if g.geom_type == 'Point': x, y = P(g.x, g.y); rr = 4 * px; d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=c); continue
    if g.geom_type in ('LineString', 'MultiLineString'):
        for l in getattr(g, 'geoms', [g]): d.line([P(x, y) for x, y in l.coords], fill=c, width=max(1, int(6 * px)))
        continue
    fill(g, c)
# çatılar: çoğu kiremit, bir kısmı gri/krem düz dam (uzaktan İstanbul'un karışık çatı dokusu)
ROOFS = [(168, 96, 74), (181, 113, 79), (154, 90, 70), (192, 122, 90), (143, 138, 132), (163, 157, 149), (185, 178, 168), (156, 106, 88), (205, 196, 182)]
for r in pq.read_table(sys.argv[1]).to_pylist():
    g = shapely.from_wkb(r['geometry']); c = ROOFS[hsh(r['id']) % len(ROOFS)]
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon': continue
        pts = [P(x, y) for x, y in p.exterior.coords]
        d.polygon([(x + 1.2 * px, y + 1.2 * px) for x, y in pts], fill=(96, 90, 84))   # gölge (güneybatıdan ışık değil; yalnız ayrım için)
        d.polygon(pts, fill=c)
# deniz: kıyı çizgisi (okyanus çokgenleri)
for r in pq.read_table(sys.argv[4]).to_pylist():
    if r['subtype'] == 'ocean' or r['class'] in ('river', 'canal'): fill(shapely.from_wkb(r['geometry']), (63, 111, 136))
im.resize((OUT, OUT), Image.LANCZOS).save(sys.argv[5], quality=82, optimize=True, progressive=True)
print('ok')
