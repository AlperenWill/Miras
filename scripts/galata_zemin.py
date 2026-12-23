"""
Galata Kulesi teras manzarası: gerçek şehir zemini dokuları
  → public/galata-kulesi/galata-zemin.jpg        (9000 m kare, 2048 px ≈ 4,4 m/px; uzak çevre)
  → public/galata-kulesi/galata-zemin-yakin.jpg  (4800 m kare, 4096 px ≈ 1,2 m/px; terastan görülen yakın/orta şehir; düşük kalite için yarı boyu: galata-zemin-yakin-kucuk.jpg)

Kuşbakışı harita: sokaklar (genişlik yol sınıfından), meydan/yaya alanları, park/çimen/mezarlık, ağaç tepeleri, deniz.
3B binaların durduğu yarıçap (OSM_R = 2300 m) içinde çatı boyanmaz: orada bina tabanı yalnız koyu bir
temas gölgesidir (3B bina üstünü örter). Dışında bina tabanları çatı tonlarıyla boyanır.
Kaynak: Overture Maps (buildings/building, base/land_use, base/land, base/water, transportation/segment;
OpenStreetMap + Microsoft ML Buildings, ODbL). https://docs.overturemaps.org/  ·  © OpenStreetMap katkıcıları
İndirme: galata_binalar.py başlığındaki yol (transportation için theme=transportation/type=segment).
Kullanım: python galata_zemin.py building.parquet land_use.parquet land.parquet water.parquet roads.parquet çıktı_klasörü
Dokuların merkezi kule; üst kenar kuzey.
"""
import sys, math, hashlib, random
import pyarrow.parquet as pq, shapely
from PIL import Image, ImageDraw, ImageFilter

G = (28.97413, 41.02562); M = 111320; C = math.cos(math.radians(G[1]))
OSM_R = 2300
BASE = (168, 162, 152)          # sokak arası / avlu (açık taş-asfalt karışımı)
PLAZA = (196, 189, 175)
GREEN = {'grass': (128, 146, 98), 'park': (116, 140, 88), 'garden': (112, 136, 84), 'cemetery': (98, 118, 78), 'grave_yard': (98, 118, 78),
         'meadow': (132, 148, 100), 'flowerbed': (120, 140, 90), 'dog_park': (120, 140, 90), 'pitch': (106, 140, 92), 'playground': (170, 156, 128),
         'pedestrian': PLAZA, 'plaza': PLAZA}
TREE = {'tree': (72, 96, 58), 'forest': (66, 90, 54), 'wood': (66, 90, 54), 'shrub': (92, 112, 72), 'scrub': (92, 112, 72), 'tree_row': (72, 96, 58),
        'grass': (128, 146, 98), 'grassland': (128, 146, 98), 'heath': (120, 132, 92)}
ROOFS = [(168, 96, 74), (181, 113, 79), (154, 90, 70), (192, 122, 90), (143, 138, 132), (163, 157, 149), (185, 178, 168), (156, 106, 88), (205, 196, 182)]
# yol sınıfı → (genişlik m, renk)
ROAD = {'motorway': (16, (88, 88, 90)), 'trunk': (16, (88, 88, 90)), 'primary': (13, (96, 95, 96)), 'secondary': (10, (104, 103, 103)),
        'tertiary': (8, (112, 110, 108)), 'residential': (6, (124, 121, 117)), 'unclassified': (6, (124, 121, 117)), 'living_street': (5, (150, 144, 134)),
        'service': (4, (132, 128, 122)), 'pedestrian': (6, PLAZA), 'footway': (3, (186, 178, 164)), 'steps': (3, (186, 178, 164)), 'path': (2, (170, 160, 140)),
        'cycleway': (2, (150, 120, 110))}

def hsh(s): return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)
def geoms(g): return getattr(g, 'geoms', [g])

def render(ext, out, ss, path, layers):
    S = out * ss; px = S / ext
    def P(lon, lat): return (((lon - G[0]) * M * C + ext / 2) * px, (-(lat - G[1]) * M + ext / 2) * px)
    def dist(lon, lat): return math.hypot((lon - G[0]) * M * C, (lat - G[1]) * M)
    im = Image.new('RGB', (S, S), BASE); d = ImageDraw.Draw(im)
    def fill(geom, col):
        for g in geoms(geom):
            if g.geom_type != 'Polygon' or g.area <= 0: continue
            d.polygon([P(x, y) for x, y in g.exterior.coords], fill=col)
            for h in g.interiors: d.polygon([P(x, y) for x, y in h.coords], fill=BASE)
    lu, land, bld, water, roads = layers
    for r in lu:
        c = GREEN.get(r['class'])
        if c: fill(shapely.from_wkb(r['geometry']), c)
    # yollar: önce kenar (kaldırım çizgisi), sonra asfalt; geniş yollar üstte
    segs = [(ROAD[r['class']], shapely.from_wkb(r['geometry'])) for r in roads if r['subtype'] == 'road' and r['class'] in ROAD]
    rails = [shapely.from_wkb(r['geometry']) for r in roads if r['subtype'] == 'rail']
    segs.sort(key=lambda s: s[0][0])
    for (w, c), g in segs:
        for l in geoms(g):
            if l.geom_type != 'LineString': continue
            pts = [P(x, y) for x, y in l.coords]
            if w >= 5: d.line(pts, fill=(182, 176, 166), width=max(1, round((w + 2.4) * px)), joint='curve')
    for (w, c), g in segs:
        for l in geoms(g):
            if l.geom_type != 'LineString': continue
            d.line([P(x, y) for x, y in l.coords], fill=c, width=max(1, round(w * px)), joint='curve')
            if w >= 13 and px > 0.6:   # şerit çizgisi
                d.line([P(x, y) for x, y in l.coords], fill=(170, 168, 160), width=max(1, round(0.25 * px)))
    for g in rails:
        for l in geoms(g):
            if l.geom_type == 'LineString': d.line([P(x, y) for x, y in l.coords], fill=(110, 100, 92), width=max(1, round(3 * px)))
    # ağaç tepeleri: gölgeli yuvarlak (güneybatı ışığı → kuzeydoğu yarısı koyu)
    rnd = random.Random(3)
    def crown(x, y, rr, c):
        d.ellipse([x - rr + 0.35 * rr, y - rr + 0.35 * rr, x + rr + 0.35 * rr, y + rr + 0.35 * rr], fill=(60, 66, 52))
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=c)
        hl = tuple(min(255, v + 22) for v in c); d.ellipse([x - rr * 0.75, y - rr * 0.1, x + rr * 0.2, y + rr * 0.75], fill=hl)
    for r in land:
        c = TREE.get(r['class']); g = shapely.from_wkb(r['geometry'])
        if not c: continue
        if g.geom_type == 'Point': x, y = P(g.x, g.y); crown(x, y, (3 + rnd.random() * 2) * px, c); continue
        if g.geom_type in ('LineString', 'MultiLineString'):
            for l in geoms(g):
                L = l.length * M; n = max(2, int(L / 8))
                for k in range(n + 1): q = l.interpolate(k / n, normalized=True); x, y = P(q.x, q.y); crown(x, y, 3.2 * px, c)
            continue
        if r['class'] in ('tree', 'forest', 'wood', 'shrub', 'scrub'):
            fill(g, tuple(int(v * 0.85) for v in c))
            # alanı ağaç tepeleriyle doldur
            for p in geoms(g):
                if p.geom_type != 'Polygon': continue
                x0, y0, x1, y1 = p.bounds; A = p.area * M * M * C
                for _ in range(min(4000, int(A / 30))):
                    lon, lat = x0 + rnd.random() * (x1 - x0), y0 + rnd.random() * (y1 - y0)
                    if p.contains(shapely.Point(lon, lat)): x, y = P(lon, lat); crown(x, y, (2.6 + rnd.random() * 2.4) * px, c)
        else: fill(g, c)
    # binalar: yakın halkada koyu temas gölgesi, dışında çatı
    for r in bld:
        g = shapely.from_wkb(r['geometry'])
        for p in geoms(g):
            if p.geom_type != 'Polygon': continue
            ct = p.centroid; pts = [P(x, y) for x, y in p.exterior.coords]
            if dist(ct.x, ct.y) < OSM_R - 40:
                d.polygon(pts, fill=(84, 80, 76), outline=(104, 100, 95), width=max(1, round(1.5 * px)))
            else:
                d.polygon([(x + 1.2 * px, y + 1.2 * px) for x, y in pts], fill=(96, 90, 84))
                d.polygon(pts, fill=ROOFS[hsh(r['id']) % len(ROOFS)])
    for r in water:
        if r['subtype'] == 'ocean' or r['class'] in ('river', 'canal'): fill(shapely.from_wkb(r['geometry']), (63, 111, 136))
    im = im.resize((out, out), Image.LANCZOS)
    # ince taneli doku: düz alanlar bulanık leke gibi durmasın (±6 parlaklık gürültüsü)
    noise = Image.effect_noise((out, out), 18).filter(ImageFilter.GaussianBlur(0.6)).point(lambda v: 128 + (v - 128) * 0.35)
    im = Image.composite(im.point(lambda v: min(255, v + 6)), im.point(lambda v: max(0, v - 6)), noise)
    im.save(path, quality=84, optimize=True, progressive=True)
    print(path, out)

def bbox(rows, ext):
    h = ext / 2 + 100; lon = h / (M * C); lat = h / M
    out = []
    for r in rows:
        g = shapely.from_wkb(r['geometry']); x0, y0, x1, y1 = g.bounds
        if x1 < G[0] - lon or x0 > G[0] + lon or y1 < G[1] - lat or y0 > G[1] + lat: continue
        out.append(r)
    return out

if __name__ == '__main__':
    b, lu, ld, w, rd, odir = sys.argv[1:7]
    tabs = [pq.read_table(f).to_pylist() for f in (lu, ld, b, w, rd)]
    lu_, ld_, b_, w_, rd_ = tabs
    render(4800, 4096, 2, f'{odir}/galata-zemin-yakin.jpg', [bbox(x, 4800) for x in (lu_, ld_, b_, w_, rd_)])
    Image.open(f'{odir}/galata-zemin-yakin.jpg').resize((2048, 2048), Image.LANCZOS).save(f'{odir}/galata-zemin-yakin-kucuk.jpg', quality=82, optimize=True)
    render(9000, 2048, 2, f'{odir}/galata-zemin.jpg', [lu_, ld_, b_, w_, rd_])
