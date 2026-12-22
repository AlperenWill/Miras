"""Diyarbakır suriçi planı: OpenStreetMap (ODbL) + SRTM tabanlı yükseklik (AWS Terrain Tiles) -> src/app/games/diyarbakirsur/plan.json
Girdi klasöründe: m1..m7.json (OSM API 0.6 map.json kareleri), osm2.json (surlar, Overpass out geom), dem_<x>_<y>.png (terrarium z14)
Çalıştırma: python -I scripts/diyarbakir/plan.py <girdi klasörü> <çıktı.json> [önizleme.png]
Eksen: +x doğu, +z güney, metre; başlangıç 37.9110 K, 40.2310 D."""
import json, math, os, sys, base64
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates
from shapely.geometry import LineString, Point, Polygon, MultiPolygon, box
from shapely.ops import unary_union
from shapely import affinity
IN, OUT = sys.argv[1:3]
LA, LO = 37.9110, 40.2310; KX = 111320 * math.cos(math.radians(LA)); KZ = 110950
rd = lambda v: round(float(v), 1)

# ---------- OSM ----------
N, W = {}, {}
for i in range(1, 8):
    for e in json.load(open(f'{IN}/m{i}.json'))['elements']:
        if e['type'] == 'node': N[e['id']] = e
        elif e['type'] == 'way': W[e['id']] = e
REL = [e for i in range(1, 8) for e in json.load(open(f'{IN}/m{i}.json'))['elements'] if e['type'] == 'relation' and e.get('tags', {}).get('building')]
xy = lambda i: ((N[i]['lon'] - LO) * KX, -(N[i]['lat'] - LA) * KZ)
pts = lambda w: [xy(i) for i in w['nodes'] if i in N]
S = {e['id']: [((p['lon'] - LO) * KX, -(p['lat'] - LA) * KZ) for p in e['geometry']] for e in json.load(open(f'{IN}/osm2.json'))['elements'] if e['type'] == 'way'}

# ---------- arazi ----------
X0, X1, Z0, Z1, G = -900, 2120, -900, 2900, 20
big = np.zeros((3 * 256, 4 * 256))
for a in range(4):
    for b in range(3):
        p = np.asarray(Image.open(f'{IN}/dem_{10021 + a}_{6324 + b}.png').convert('RGB'), float); big[b * 256:b * 256 + 256, a * 256:a * 256 + 256] = p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768
def tile(x, z):
    lon = LO + x / KX; lat = LA - z / KZ; n = 2 ** 14
    return ((lon + 180) / 360 * n - 10021) * 256 - .5, ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - 6324) * 256 - .5
gx, gz = np.meshgrid(np.arange(X0, X1 + 1, G), np.arange(Z0, Z1 + 1, G))
sm = gaussian_filter(big, 3.2)                                # yüzey modelindeki bina kabarıklığını yumuşat
tx, tz = tile(gx, gz); H = map_coordinates(sm, [tz, tx], order=1)
def hgt(x, z): return float(map_coordinates(H, [[(z - Z0) / G], [(x - X0) / G]], order=1, mode='nearest')[0])
river = [p for p in pts(W[964266728]) if -1000 < p[1] < 4200 and p[0] > -1000]
RL = LineString(river)

# ---------- surlar ----------
def chain(P, a, b):
    n = len(P) - 1; o = []; k = a
    while True:
        o.append(P[k % n])
        if k % n == b % n: return o
        k += 1
def split(outer, IL, th=2.0):
    """dış hattı düz duvar + dışa taşan burçlar olarak ayırır"""
    d = [IL.distance(Point(p)) for p in outer]; n = len(outer); base = []
    for i in range(n):
        w = sorted(d[max(0, i - 9):i + 10]); base.append(float(np.median(w[:max(3, len(w) // 3)])))
    line, T, g = [], [], []
    for i in range(n):
        if d[i] > base[i] + th: g.append(i); continue
        if g:
            A, B = np.array(outer[g[0] - 1]), np.array(outer[i]) ; w = float(np.hypot(*(A - B))); dep = max(d[k] for k in g) - base[g[0]]
            if g[0] > 0 and w < 30 and dep > 2.4 and len(g) > 1: T.append([tuple(A)] + [outer[k] for k in g] + [tuple(B)])
            elif len(g) > 1 and w >= 30: line += [outer[k] for k in g]
            g = []
        line.append(outer[i])
    return line, T
def stations(line, IL, step=8.0, tmin=2.6, tmax=5.2):
    L = LineString(line); n = max(2, int(L.length / step)); o = []; last = -1
    for k in range(n + 1):
        p = L.interpolate(k / n, normalized=True); a, b = L.interpolate(max(0, k / n - .5 / n), normalized=True), L.interpolate(min(1, k / n + .5 / n), normalized=True)
        q = IL.interpolate(max(last, IL.project(p))); last = max(last, IL.project(p))
        dx, dz = q.x - p.x, q.y - p.y; t = math.hypot(dx, dz)
        if t < .3: nx, nz = -(b.y - a.y), b.x - a.x; l = math.hypot(nx, nz) or 1; dx, dz, t = nx / l, nz / l, 1
        c = min(tmax, max(tmin, t)); o.append([p.x, p.y, p.x + dx / t * c, p.y + dz / t * c])
    return o
def offset_inner(line, th, inside):
    L = LineString(line); A = L.parallel_offset(th, 'left'); B = L.parallel_offset(th, 'right'); C = A if A.distance(Point(inside)) < B.distance(Point(inside)) else B
    if C.geom_type != 'LineString': C = max(C.geoms, key=lambda g: g.length)
    c = list(C.coords); return LineString(c if Point(c[0]).distance(Point(line[0])) < Point(c[-1]).distance(Point(line[0])) else c[::-1])
WALLS, TOW = [], []
def add(wid, outer, inner):
    line, T = split(outer, inner); st = stations(line, inner); WALLS.append({'id': wid, 'st': [[rd(v) for v in s] for s in st]})
    for t in T: TOW.append((wid, t))
A = S[653544616]; add('bati', chain(A, 304, 209), LineString(chain(A, 210, 288)[::-1]))
B = S[93313014]; add('kuzey', chain(B, 22, 94)[1:], LineString(chain(B, 98, 103) + chain(B, 14, 21)).reverse()); add('ickale', chain(B, 122, 189), LineString(chain(B, 105, 121)[::-1]))
C = S[129614342]; add('guneydogu', chain(C, 9, 30), LineString(chain(C, 33, 45)[::-1]))
E = S[699975113]; k = next(i for i, p in enumerate(E) if math.hypot(p[0] - 1006, p[1] - 505) < 3)
el = E[:k + 1]
def cut(line, lim=26):    # yalnız çizgi olarak verilen doğu hattında burç çıkıntılarını köşelerden ayıkla
    o, T, i = [line[0]], [], 1
    while i < len(line) - 1:
        hit = None
        for j in range(min(len(line) - 1, i + 7), i + 1, -1):
            a, b = np.array(line[i]), np.array(line[j]); w = np.hypot(*(b - a))
            if 4 < w < lim:
                m = LineString([line[i], line[j]]); d = max(m.distance(Point(p)) for p in line[i + 1:j]) if j > i + 1 else 0
                q = LineString(line[i:j + 1]).length
                if d > 4 and q > 1.55 * w: hit = j; break
        if hit: T.append(line[i:hit + 1]); o += [line[i], line[hit]]; i = hit + 1
        else: o.append(line[i]); i += 1
    return o + [line[-1]], T
ln, T = cut(el); WALLS.append({'id': 'dogu', 'st': [[rd(v) for v in s] for s in stations(ln, offset_inner(ln, 3.6, (700, 0)))]}); TOW += [('dogu', t) for t in T]

def circle(P):
    P = np.array(P); M = np.c_[2 * P, np.ones(len(P))]; c = np.linalg.lstsq(M, (P ** 2).sum(1), rcond=None)[0]; return c[0], c[1], math.sqrt(c[2] + c[0] ** 2 + c[1] ** 2)
towers = []
for wid, t in TOW:
    a, b = np.array(t[0]), np.array(t[-1]); m = (a + b) / 2; far = np.array(max(t[1:-1], key=lambda p: LineString([t[0], t[-1]]).distance(Point(p)))); u = (b - a) / np.hypot(*(b - a)); n = np.array([-u[1], u[0]])
    if (far - m) @ n < 0: n = -n
    loc = [((np.array(p) - m) @ u, (np.array(p) - m) @ n) for p in t[1:-1]]
    w = max(p[0] for p in loc) - min(p[0] for p in loc); cx = (max(p[0] for p in loc) + min(p[0] for p in loc)) / 2; dep = max(p[1] for p in loc); m2 = m + u * cx
    towers.append(dict(w=wid, x=rd(m2[0]), z=rd(m2[1]), nx=round(float(n[0]), 4), nz=round(float(n[1]), 4), hw=rd(w / 2), d=rd(dep), k='yuvarlak' if len(t) - 2 >= 4 else 'kare'))
big_t = {}
for nm, (a, b) in dict(yedikardes=(343, 351), ulubeden=(1, 13)).items():
    P = [A[i] for i in range(a, b + 1)]; c = circle(P); big_t[nm] = c; print(nm, [rd(v) for v in c])
towers = [t for t in towers if all(math.hypot(t['x'] - c[0], t['z'] - c[1]) > 22 for c in big_t.values())]

# ---------- kapı ve tek burçlar (Dağ Kapı) ----------
D = S[93312961]; dag = []
for a, b in ((4, 10), (14, 18)):
    c = circle([D[i] for i in range(a, b + 1)]); dag.append([rd(v) for v in c])
print('dagkapi', dag, 'keci', [[rd(v) for v in C[i]] for i in list(range(0, 10)) + [45, 46]])

# ---------- bina ve sokaklar ----------
def simp(P, tol=.5): return P.simplify(tol)
wall_poly = unary_union([Polygon([(s[0], s[1]) for s in w['st']] + [(s[2], s[3]) for s in w['st'][::-1]]).buffer(0) for w in WALLS] + [Point(c[0], c[1]).buffer(c[2]) for c in big_t.values()])
twp = unary_union([Polygon([(t['x'] + -t['nz'] * s * t['hw'] + t['nx'] * q, t['z'] + t['nx'] * s * t['hw'] + t['nz'] * q) for s, q in ((-1, 0), (1, 0), (1, t['d']), (-1, t['d']))]) for t in towers])
solid = unary_union([wall_poly, twp]).buffer(1.5)
SKIP = {'cami'}
bl = []
def lev(t, area):
    try: return max(1, float(t.get('building:levels', 0) or 0))
    except ValueError: return 0
NAMED = {}
def addb(P, t, wid):
    P = simp(P.buffer(0))
    if P.is_empty or P.geom_type != 'Polygon' or P.area < 12: return
    if P.intersection(solid).area > .15 * P.area: return
    P = P.difference(solid)
    if P.geom_type != 'Polygon': return
    c = P.centroid
    if not (X0 + 60 < c.x < 1500 and -760 < c.y < 900): return
    nm = t.get('name', ''); wor = t.get('amenity') == 'place_of_worship' or t.get('building') == 'mosque'
    if nm: NAMED[nm] = (rd(c.x), rd(c.y), rd(P.area), wid)
    l = lev(t, P.area); h = l * 3.1 + .8 if l else (7.5 if wor else 6.4 if P.area < 700 else 8.5)
    bl.append((P, h, 2 if wor else 0))
for w in W.values():
    t = w.get('tags', {})
    if 'building' in t and w['id'] not in (653544616, 93313014, 129614342, 93312961, 356583344) and len(w['nodes']) > 3 and len(pts(w)) > 3: addb(Polygon(pts(w)), t, w['id'])
def rings(ms):
    segs = [pts(W[m['ref']]) for m in ms if m['type'] == 'way' and m['role'] != 'inner' and m['ref'] in W]; o = []
    while segs:
        r = segs.pop(0)
        while r and math.dist(r[0], r[-1]) > .1:
            j = next((j for j, s in enumerate(segs) if math.dist(s[0], r[-1]) < .1 or math.dist(s[-1], r[-1]) < .1), None)
            if j is None: break
            s = segs.pop(j); r += s[1:] if math.dist(s[0], r[-1]) < .1 else s[::-1][1:]
        if len(r) > 3: o.append(r)
    return o
seen = set()
for r in REL:
    if r['id'] in seen or r['id'] == 1356759: continue
    seen.add(r['id'])
    for q in rings(r['members']):
        inn = [pts(W[m['ref']]) for m in r['members'] if m['role'] == 'inner' and m['ref'] in W]; P = Polygon(q).buffer(0)
        for i in inn:
            if len(i) > 3:
                g = Polygon(i).buffer(0); c = g.centroid; e = P.exterior.interpolate(P.exterior.project(c)); P = P.difference(unary_union([g, LineString([c, (e.x + (e.x - c.x) * .1, e.y + (e.y - c.y) * .1)]).buffer(1.6, cap_style=2)]))   # avlu, dar bir geçitle sokağa açılır
        for g in (P.geoms if P.geom_type == 'MultiPolygon' else [P]): addb(g, r['tags'], r['id'])
roads = []; RW = dict(primary=9, trunk=9, secondary=8, tertiary=7, residential=3.6, living_street=3.2, pedestrian=5, service=3.4, footway=2.2, unclassified=4, track=3, path=1.8, steps=2, secondary_link=5, tertiary_link=5)
for w in W.values():
    t = w.get('tags', {})
    if 'highway' in t and t['highway'] in RW and len(pts(w)) > 1:
        L = LineString(pts(w))
        if L.intersects(box(-880, -880, 1700, 2880)): roads.append((L.intersection(box(-880, -880, 1700, 2880)), RW[t['highway']], t['highway']))
city = Polygon([(s[2], s[3]) for w in ('bati',) for s in WALLS[0]['st']] + [(s[2], s[3]) for s in WALLS[1]['st']][:22] + [(800, -560), (806, -470), (822, -415)] + [(s[2], s[3]) for s in WALLS[4]['st']] + [(s[2], s[3]) for s in WALLS[3]['st']][::-1]).buffer(0)
print('kent alanı km2', city.area / 1e6, city.geom_type)
green = unary_union([Polygon(pts(w)).buffer(0) for w in W.values() if (w.get('tags', {}).get('landuse') in ('grass', 'cemetery', 'forest', 'flowerbed') or w.get('tags', {}).get('leisure') in ('park', 'garden', 'pitch')) and len(pts(w)) > 3])
rbuf = unary_union([L.buffer(max(1.5, r / 2), cap_style=2) for L, r, _ in roads])
# 2016 sonrası boşaltılan doğu yarısı (OSM'de sokak ağı da kalmamış) doldurulmaz
east = Polygon([(560, -330), (840, -330), (980, -300), (1250, -200), (1260, 200), (1100, 450), (520, 520), (470, 300), (560, 60)])
free = city.buffer(-9).difference(unary_union([rbuf, green.buffer(1), solid.buffer(5), unary_union([p for p, _, _ in bl]).buffer(1.2)]))
rnd = np.random.default_rng(21); lots = []
for g in (free.geoms if free.geom_type == 'MultiPolygon' else [free]):
    if g.area < 60: continue
    c = g.centroid; sparse = east.contains(c) or (c.x > 520 and c.y > -330)
    r = g.minimum_rotated_rectangle; q = np.array(r.exterior.coords)[:4]; e = max((q[1] - q[0], q[2] - q[1]), key=lambda v: np.hypot(*v)); a = math.degrees(math.atan2(e[1], e[0]))
    R = affinity.rotate(g, -a, origin=(0, 0)); x0, y0, x1, y1 = R.bounds; y = y0
    while y < y1 - 4:
        hgtw = rnd.uniform(9, 13); x = x0 + rnd.uniform(0, 3)
        while x < x1 - 4:
            w = rnd.uniform(9, 15); cell = box(x + .05, y + .05, x + w, y + hgtw).intersection(R)
            if cell.geom_type == 'MultiPolygon': cell = max(cell.geoms, key=lambda k: k.area)
            if cell.area > 34 and rnd.random() < (.1 if sparse else .93):
                cell = simp(cell, .7)
                if cell.geom_type == 'Polygon' and len(cell.exterior.coords) <= 9 and cell.buffer(-1.4).area > 6: lots.append((affinity.rotate(cell, a, origin=(0, 0)), float(rnd.choice([3.9, 6.8, 7.2, 7.6, 10.2], p=[.2, .33, .2, .17, .1])), 1))
            x += w
        y += hgtw
print('OSM bina', len(bl), 'dolgu ev', len(lots))
def poly(P): c = list(P.exterior.coords)[:-1]; c = c if Polygon(c).exterior.is_ccw else c[::-1]; return [int(round(v * 2)) for p in c for v in p]
B2 = [[int(round(h * 10)), k] + poly(P) for P, h, k in bl + lots]
RO = []
for L, r, k in roads:
    for g in (L.geoms if hasattr(L, 'geoms') else [L]):
        if g.geom_type == 'LineString' and g.length > 3: RO.append([int(r * 10)] + [int(round(v * 2)) for p in g.simplify(.6).coords for v in p])
fields = []
for w in W.values():
    t = w.get('tags', {}); k = {'farmland': 1, 'orchard': 2, 'forest': 3, 'grass': 0, 'cemetery': 0}.get(t.get('landuse')); k = 0 if t.get('leisure') in ('park', 'garden') else k
    if k is None or len(pts(w)) < 4: continue
    P = simp(Polygon(pts(w)).buffer(0), 1)
    if P.geom_type == 'Polygon' and P.area > 150: fields.append([k] + poly(P))
rv = [[rd(x), rd(z)] for x, z in LineString(river).simplify(4).coords]
qh = np.round(H * 10).astype(int); mn = int(qh.min())
plan = dict(src='© OpenStreetMap katkıcıları (ODbL 1.0); yükseklik: AWS Terrain Tiles / SRTM', grid=dict(x0=X0, z0=Z0, s=G, nx=H.shape[1], nz=H.shape[0], min=mn, h=base64.b64encode((qh - mn).astype('<u2').tobytes()).decode()),
    walls=WALLS, towers=towers, big={k: [rd(v) for v in c] for k, c in big_t.items()}, dag=dag, keci=[[rd(v) for v in C[i]] for i in (46, 0, 1, 2, 3, 4, 5, 6, 7, 8)], buildings=B2, roads=RO, fields=fields, river=rv)
json.dump(plan, open(OUT, 'w'), separators=(',', ':'), ensure_ascii=False); print('boyut KB', os.path.getsize(OUT) // 1024, 'yükselti', H.min(), H.max(), 'burç', len(towers))

for nm, p in dict(mardin=(411, 529), yk=(-45, 716), ub=(-396, 480), urfa=(-320, 12), dag=(523, -575), keci=(505, 625), hevsel=(1400, 700), kopru=(-185, 2645)).items(): print(nm, round(hgt(*p), 1), end=' ')
if len(sys.argv) > 3:
    s = .9; im = Image.new('RGB', (1900, 1500), '#eee'); dr = ImageDraw.Draw(im); T = lambda p: ((p[0] + 480) * s + 10, (p[1] + 720) * s + 10)
    for f in fields: dr.polygon([T((f[i] / 2, f[i + 1] / 2)) for i in range(1, len(f), 2)], fill=['#cfe8bf', '#e5e0a8', '#a5cf88', '#7fb56a'][f[0]])
    for r in RO: dr.line([T((r[i] / 2, r[i + 1] / 2)) for i in range(1, len(r), 2)], fill='#fff', width=max(1, r[0] // 10))
    for b in B2: dr.polygon([T((b[i] / 2, b[i + 1] / 2)) for i in range(2, len(b), 2)], fill=['#777', '#b9a98f', '#4058a0'][b[1]])
    for w in WALLS: dr.polygon([T(q[:2]) for q in w['st']] + [T(q[2:]) for q in w['st'][::-1]], fill='red')
    for t in towers: dr.polygon([T((t['x'] - t['nz'] * a * t['hw'] + t['nx'] * q, t['z'] + t['nx'] * a * t['hw'] + t['nz'] * q)) for a, q in ((-1, 0), (1, 0), (1, t['d']), (-1, t['d']))], fill='#a00' if t['k'] == 'kare' else '#e0f')
    for c in list(big_t.values()) + dag: x, y = T(c); dr.ellipse([x - c[2] * s, y - c[2] * s, x + c[2] * s, y + c[2] * s], outline='blue', width=3)
    im.save(sys.argv[3])
