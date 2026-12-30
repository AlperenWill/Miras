"""Toprakkale (Osmaniye): yol kavşağındaki çamlı tepe, kara taştan dikdörtgen kale, yuvarlak burçlar, güney ve doğudaki dış sur, tonozlu kuzey ve batı salonları, sarnıç.
Kaynak: docs/YENILEME-AKDENIZ.md. Dikdörtgen plan, yuvarlak burçlar, dış surun yönleri, iki tonozlu salon ve iki sarnıç yayınlardan. Tepenin yüksekliği (~75 m) ve yol kısaltılmıştır; duvar ölçüleri, kapıların ve sarnıçların yeri yaklaşıktır. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su'}; BK = boya('#8a8284', 'kesme'); BA = boya('#9d9592', 'kesme'); BM = boya('#8d8686', 'moloz'); BT = boya('#a39a98', 'andezit'); DK = boya('#a59b92', 'doseme'); AT = boya('#d6c8b0', 'kesme'); TP = boya('#b09a78', 'toprak'); KX = boya('#8f8782', 'kayalik')
H0, YD, YC = 0, 30.0, 32.0; AV = [(-35, -81), (45, -81), (45, 13), (-35, 13)]; IC = [(-28.6, -74.6), (28.6, -74.6), (28.6, -5.4), (-28.6, -5.4)]; SK = [(4.3, -32.5), (9.7, -32.5), (9.7, -25.5), (4.3, -25.5)]; ET = 58.0
def yam(q): return YD * (1 - yumusak(np.asarray(q, float) / ET))
def sarmal():
    """batı eteğinden güneybatı köşesini dönüp güney yüzünden dış kapıya çıkan yol"""
    P = [(-1, z, 0) for z in np.linspace(-52, 13, 9)] + [(0, a, 0) for a in np.linspace(.18, pi / 2, 8)] + [(1, x, 0) for x in np.linspace(-28, 2, 5)]; n = len(P); S_ = []
    for i, (k, u, _) in enumerate(P): q = 57 - 53.5 * (i / (n - 1)) ** 1.05; S_.append(((-35 - q, u) if k < 0 else (-35 - q * cos(u), 13 + q * math.sin(u)) if k == 0 else (u, 13 + q)) + (float(yam(q)),))
    return S_
TIR = sarmal(); YK = [([(-122, -70, 0), (-104, -62, 0)] + TIR, 3.0), ([TIR[-1], (2, 11, YD), (3, 5, YD), (13, 4, YD), (14, 0, YD + .3), (14, -12, YC), (14, -20, YC)], 3.0), ([(13, 4, YD), (37, 4, YD), (37.4, -74, YD)], 2.6)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK] + [([(14, -20), (0, -38), (0, -62)], 2.4), ([(0, -38), (-17, -38)], 2.4)]; EG, yk_ = yolag(YOL)
BAS = (-116, 0, -68, -1.35); SINIR = [(-128, -86), (-60, -86), (-60, -84), (52, -84), (52, 60), (-60, 74), (-100, 62), (-128, -20)]
ISIK = {'dis': (4096, 26), 'ic': (4096, 28), 'salon': (4096, 30)}; GUNES = ((-.5, .62, .6), 3.1, (1, .95, .85)); TAVAN = 300; ADIM = .22
LAMBA = [(-23.8, YC + 4.0, z, 210, (1, .86, .66), .3) for z in (-18, -36, -54)] + [(x, YC + 4.0, -69.8, 210, (1, .86, .66), .3) for x in (-20, -4, 20)]
def yolk(x, z):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); dx, dz = np.maximum(np.maximum(-35 - x, x - 45), 0), np.maximum(np.maximum(-81 - z, z - 13), 0); q = np.hypot(dx, dz); h = yam(q); b = yumusak(q / 6) * yumusak((ET + 6 - q) / 14); h = h + b * (1.5 * fgur(x * .05, z * .05, 0, 1) + .5 * fgur(x * .2, z * .2, 0, 2))
    w = yumusak(1 - cokuz(x, z, IC) / 1.7); h = h * (1 - w) + YC * w; w = yumusak(1 - cokuz(x, z, SK) / .5); h = h - 4.2 * w
    a, k = yolk(x, z); w = yumusak((4.2 - a) / 3.4) * (cokuz(x, z, SK) > 1); h = h * (1 - w) + k * w
    r = np.hypot(x - 5, z + 34); return h + yumusak((r - 1300) / 2600) * 560 * np.maximum(.3 + fgur(x * .0011, z * .0011, 0, 21), 0) + yumusak((r - 420) / 700) * 16 * np.maximum(fgur(x * .005, z * .005, 0, 8), 0)
z1 = sf(zemin); renk = akrenk(yk_, None, .45, ot=('#7f8a47', '#a89a58'), tas='#8f8781', uz=('#8a9450', 300, 620), kayak=(1.2, .2)); ARAZI = dict(cx=0, cz=-30, yari=125, R=3600, n=430, mal='cim', isik=150)
def kis(a, b, e=.015):
    L = math.dist(a, b); u, v = (b[0] - a[0]) / L * e, (b[1] - a[1]) / L * e; return (a[0] + u, a[1] + v), (b[0] - u, b[1] - v)
def yd(B, a, b, h, t, O=(), mat=None, y=0, s=1, am=.8, dip=.7, ust=None, adim=1.2, ic=None):
    M, L = cerceve(*kis(a, b), y); B.push(M); g = yikik(h, am, .45, s) if am else (lambda x: h); f = lambda x: max(.4, g(x), max([q['y1'] + (q['x1'] - q['x0']) / 2 * (q['b'] != 'duz') + .5 for q in O if q['x0'] - .5 < x < q['x1'] + .5], default=0)); nisduv(B, mat or BK, L, -dip, f, t, list(O), ic or mat or BK, ust or BM, BM, adim=adim); B.pop()
def ac(c, w, h, b='duz', **q): return dict(x0=c - w / 2, x1=c + w / 2, y0=q.get('y0', 0), y1=h, b=b, **({'kor': q['kor']} if 'kor' in q else {}))
def dag(B, r, n, yer_, mats, a=(.4, 1.0), y=z1):
    for _ in range(n): x, z = yer_(r); s = (r.uniform(*a), r.uniform(.3, .6), r.uniform(.4, .75)); B.push(tr(x, y(x, z) + s[1] * .32, z) @ ry(r.uniform(0, 3.1)) @ rx(r.uniform(-.2, .2)) @ rz(r.uniform(-.2, .2))); B.box(r.choice(mats), (0, 0, 0), s); B.pop()
def arsi(B, m, c, y, R, n=13, w=.45):
    for i in range(n): a = pi * (i + .5) / n; B.push(tr(c + (R + w / 2) * cos(a), y + (R + w / 2) * math.sin(a), 0) @ rz(a - pi / 2)); B.box(m, (0, 0, .06), (pi * (R + .02) / n - .015, w, .14)); B.pop()
def dis():
    B = Builder(); r = random.Random(3); D = 7; W, E_, N, S = -30, 30, -76, -4
    yari = lambda L, k, w=.42: [ac(L * (i + 1) / (k + 1), w, 2.7, y0=1.35) for i in range(k)]   # okçu yarıkları
    # iç kale: dış yüzler (a→b, dış normal dışarı)
    surd(B, z1, (W, S), (12.2, S), 2.2, (7.6, 8.8), [], False, 1, BK, BM, D, .8, yz=(YC, YC)); surd(B, z1, (15.8, S), (E_, S), 2.2, (8.8, 6.4), [], False, 2, BK, BM, D, .8, yz=(YC, YC))
    surd(B, z1, (E_, S), (E_, N), 2.2, (6.2, 9.2), [], False, 3, BK, BM, D, .9, yz=(YC, YC)); surd(B, z1, (E_, N), (W, N), 2.2, (10.2, 10.6), yari(60, 11), False, 4, BK, BM, D, .6, yz=(YC, YC)); surd(B, z1, (W, N), (W, S), 2.2, (10.4, 8.0), yari(72, 13), False, 5, BK, BM, D, .7, yz=(YC, YC))
    for i, (x, z, R, h) in enumerate(((W + .4, S - .4, 4.6, 9.2), (E_ - .4, S - .4, 4.6, 7.6), (E_ - .4, N + .4, 4.8, 10.6), (W + .4, N + .4, 4.8, 11.4), (W + .4, -40, 4.2, 9.6), (E_ - .4, -28, 4.2, 7.0), (E_ - .4, -53, 4.2, 9.0), (0, N + .4, 4.2, 10.8), (8.0, S - .6, 3.6, 9.8), (20.0, S - .6, 3.6, 9.4))): burcd(B, z1, x, z, R, h, 'yuvarlak', 0, BK, BM, D, i in (3, 8), i, YC)
    # iç kapı kemeri
    B.push(cerceve((12.2, S - .5), (15.8, S - .5), YD + .3)[0]); kemer(B, BA, .3, 3.3, 0, 3.4, 1.3, -1.3, 'sivri', 1.3); B.pop()
    # güney ve doğudaki dış sur
    K = [((-30.6, 12), (.1, 12), (4.4, 5.4), 11), ((3.9, 12), (44, 12), (5.6, 4.6), 12), ((44, 12), (44, -80), (4.6, 5.2), 13)]
    for a, b, h, s in K: surd(B, z1, a, b, 1.5, h, [], s == 12, s, BK, BM, 6, .8, yz=(YD, YD))
    for i, (x, z, R, h) in enumerate(((43.4, 11.4, 3.4, 6.6), (43.6, -34, 3.0, 5.8), (43.4, -79.4, 3.2, 6.6), (-14, 11.6, 2.8, 5.6), (24, 11.6, 2.8, 6.0), (-31.4, 9, 3.2, 5.0))): burcd(B, z1, x, z, R, h, 'yuvarlak', 0, BK, BM, 7, False, 30 + i, YD)
    surd(B, z1, (-31.4, -3.8), (-31.4, 9), 1.4, (6, 4), [], False, 14, BK, BM, 6, .8, yz=(YD, YD)); surd(B, z1, (44, -80), (30, -76), 1.4, (5, 7), [], False, 15, BK, BM, 6, .8, yz=(YD, YD))
    B.push(cerceve((.1, 11.6), (3.9, 11.6), YD)[0]); kemer(B, BA, .35, 3.45, 0, 2.9, 1.1, -1.1, 'sivri', 1.0); B.pop()
    dag(B, r, 46, lambda q: (q.uniform(-28, 41), q.choice((q.uniform(7.4, 9.6), q.uniform(-1.6, .6)))), (BK, BM, BT)); dag(B, r, 40, lambda q: (q.choice((q.uniform(33.4, 35), q.uniform(40, 42))), q.uniform(-74, -2)), (BK, BM, BT))
    levha(B, -108, -58.6, .9, z1(-108, -58.6), 'TOPRAKKALE'); bank(B, -112, -64.6, pi, z1(-112, -64.6)); levha(B, 6.6, 7.0, -.2, YD, 'İÇ KAPI'); bank(B, 40.6, -66, -pi / 2, YD)
    # yamaçta yol kenarı: alçak taş dizisi ve ahşap korkuluk
    P = TIR[3:-1]
    for (a, b, c), (d, e, f) in zip(P, P[1:]):
        L = math.dist((a, b), (d, e)); nx, nz = (e - b) / L, -(d - a) / L; nx, nz = (nx, nz) if (nx * (a - 5) + nz * (b + 34)) > 0 else (-nx, -nz); n = max(2, int(L / 2.2))
        for i in range(n):
            u = i / n; x, z, y = a + (d - a) * u + nx * 1.75, b + (e - b) * u + nz * 1.75, c + (f - c) * u; v = (i + 1) / n; X, Z, Y = a + (d - a) * v + nx * 1.75, b + (e - b) * v + nz * 1.75, c + (f - c) * v; B.box('ahsap', (x, y + .42, z), (.11, 1.24, .11)); [B.tube('ahsap', [(x, y + g, z), (X, Y + g, Z)], .035, 6) for g in (.5, .95)]
    return B
def salon():
    B = Builder(); r = random.Random(9); y = YC
    yatay(B, DK, [(-27.9, -73.9), (27.9, -73.9), (27.9, -65.4), (-27.9, -65.4)], y + .04); yatay(B, DK, [(-27.9, -65.4), (-19.4, -65.4), (-19.4, -7.9), (-27.9, -7.9)], y + .04)
    # batı salonu: mazgal nişleri, tonoz, avlu duvarı
    n = 13; L = 72; k = [L * (i + 1) / (n + 1) for i in range(n)]; zz = [-76 + q for q in k]   # okçu yarıklarının z değeri
    Z0, Z1 = -65.6, -9.0; yd(B, (-27.0, Z1), (-27.0, Z0), 2.2, .78, [ac(Z1 - z, 1.7, 1.15, 'kemer') for z in zz if Z0 + 1.3 < z < Z1 - 1.3], BA, y, 21, 0, .3)
    tonoz(B, BM, -27.0, -20.6, Z0, -44.5, y + 2.1, 'kemer', 14, True); tonoz(B, BM, -27.0, -20.6, -41.5, Z1, y + 2.1, 'kemer', 14, True)
    kap = [6, 15, 24, 32, 41, 50]; yd(B, (-19.6, -8), (-19.6, -65.58), 6.0, 1.0, [ac(q, 1.7, 1.9, 'kemer') for q in kap], BK, y, 22, .9, .5)
    B.push(cerceve((-19.6, -8), (-19.6, -65.58), y)[0]); [arsi(B, BA, q, 1.9, .85, 11, .4) for q in kap]; B.pop()
    yd(B, (-27.8, -8), (-20.62, -8), 6.2, 1.0, [ac(3.98, 1.9, 2.2, 'kemer')], BK, y, 23, .5, .5)
    # kuzey salonu: üstte kemerli pencere dizisi olan iki katlı avlu duvarı
    xs = [30 - 60 * (i + 1) / 12 for i in range(11)]; yd(B, (-27.0, -73.0), (27.8, -73.0), 2.2, .78, [ac(x + 27.0, 1.7, 1.15, 'kemer') for x in sorted(xs) if -26 < x < 26.6], BA, y, 24, 0, .3)
    B.push(ry(pi / 2)); tonoz(B, BM, 66.6, 73.0, -27.8, 5.5, y + 2.1, 'kemer', 14, True); tonoz(B, BM, 66.6, 73.0, 9.5, 27.8, y + 2.1, 'kemer', 14, True); B.pop()
    A = [ac(3.9, 1.6, 2.0, 'kemer'), ac(27.8, 1.9, 2.2, 'kemer'), ac(43.8, 1.7, 2.0, 'kemer')] + [ac(q, 1.5, 7.4, 'kemer', y0=5.9) for q in (11.0, 14.6, 18.2, 21.8, 33.6, 37.2, 40.6, 47.6, 51.0)]; a, b = (-27.8, -65.6), (27.8, -65.6); yd(B, a, b, 9.6, 1.0, A, BK, y, 25, .8, .5)
    B.push(cerceve(a, b, y)[0]); arsi(B, BA, 27.8, 2.2, .95, 13, .5); arsi(B, BA, 43.8, 2.0, .85, 11, .4); [arsi(B, BA, (q['x0'] + q['x1']) / 2, 7.4, .75, 9, .32) for q in A[3:]]; B.box(BA, (27.8 + 9, 5.2, .06), (37, .22, .2)); B.pop()
    for P in ([(-27.8, -73.8), (5.5, -73.8), (5.5, -66.6), (-27.8, -66.6)], [(9.5, -73.8), (27.8, -73.8), (27.8, -66.6), (9.5, -66.6)], [(-27.8, -66.6), (-20.6, -66.6), (-20.6, -44.5), (-27.8, -44.5)], [(-27.8, -41.5), (-20.6, -41.5), (-20.6, -9), (-27.8, -9)]): yatay(B, TP, P, y + 5.62)
    for x, q in ((5.5, 1), (9.5, -1)): B.box(BM, (x - q * .2, y + 5.46, -69.8), (.5, .34, 6.4))
    for z, q in ((-44.5, 1), (-41.5, -1)): B.box(BM, (-23.8, y + 5.46, z - q * .2), (6.4, .34, .5))
    dag(B, r, 12, lambda q: (q.uniform(6, 9), q.uniform(-71.5, -69.4)), (BK, BM), (.3, .7), lambda *_: y); dag(B, r, 8, lambda q: (q.uniform(-26, -24.6), q.uniform(-44, -42)), (BK, BM), (.3, .7), lambda *_: y); return B
def ic_():
    B = Builder(); r = random.Random(14); y = YC; a, b, c, d = 4.0, 10.0, -32.8, -25.2
    for p, q in (((a, d), (a, c)), ((a, c), (b, c)), ((b, c), (b, d)), ((b, d), (a, d))): M, L = cerceve(p, q, 0); B.push(M); Q = [(0, y - 4.4, 0), (L, y - 4.4, 0), (L, y + .1, 0), (0, y + .1, 0)]; m = V((a + b) / 2, 0, (c + d) / 2); B.pop(); B.face(BA, [(p[0], y - 4.4, p[1]), (q[0], y - 4.4, q[1]), (q[0], y + .1, q[1]), (p[0], y + .1, p[1])], [(0, 0), (L, 0), (L, 4.5), (0, 4.5)], toward=V(7, y - 2, -29))
    for u, v, w, e in ((7, c - .5, 8, .98), (7, d + .5, 8, .98), (a - .5, -29, .98, 7.58), (b + .5, -29, .98, 7.58)): B.box(BK, (u, y - .2, v), (w, 1.7, e)); B.box(BA, (u, y + .72, v), (w + (.08 if w > 2 else .1), .14, e + (.1 if w > 2 else -.1)))
    yatay(B, 'su', [(a, c), (b, c), (b, d), (a, d)], y - 2.7); [B.box(BK, (7, y - .2, v), (6, .5, .6)) for v in (-31, -27)]   # sarnıcın kırık kemerlerinden kalan kirişler
    B.push(yercer(19, -46, .2, y)); B.lathe(BK, [(1.0, 0), (1.0, .8), (1.06, .84), (1.06, .98), (.62, .98), (.62, .1), (0, .1)], (0, 0, 0), 18); B.box('koyu', (0, .16, 0), (.8, .04, .8)); B.pop()   # ikinci sarnıcın ağzı
    for x, z, w, g, e, h, s in ((-8, -20, .1, 9, 6, 1.0, 1), (20, -60, -.05, 8, 5.4, 1.3, 2), (21, -29, .08, 7, 9, .8, 3)): temel(B, z1, x, z, w, g, e, h, 2, BM, s)
    dag(B, r, 60, lambda q: q.choice(((q.uniform(-14, -3), q.uniform(-15, -9)), (q.uniform(16, 26), q.uniform(-56, -36)), (q.uniform(-16, -4), q.uniform(-60, -50)))), (BK, BM, BT)); [kayac(B, KX, x, y - .3, z, R, .8, 50 + i) for i, (x, z, R) in enumerate(((24, -14, 1.3), (-12, -48, 1.1), (12, -57, 1.2)))]
    # güneydoğu burcunun yanındaki seyir basamağı
    levha(B, 1.6, -22.6, .4, y, 'SARNIÇ'); levha(B, 4.6, -61.4, -.3, y, 'KUZEY|SALONU'); levha(B, -15.6, -34.6, .9, y, 'BATI|SALONU'); bank(B, -4, -43, 0, y); return B
def uzak():
    B = Builder(); r = random.Random(77); U = boya('#8b8a88', 'koyutas')
    for P, w in (([(-1500, 150), (-300, 118), (0, 112), (300, 125), (1500, 210)], 13), ([(-190, -1500), (-176, -300), (-170, 0), (-150, 114)], 10), ([(60, 113), (120, 400), (260, 1500)], 10)):
        for (a, b), (c, d) in zip(P, P[1:]): L = math.dist((a, b), (c, d)); nx, nz = -(d - b) / L * w / 2, (c - a) / L * w / 2; yatay(B, U, [(a + nx, b + nz), (c + nx, d + nz), (c - nx, d - nz), (a - nx, b - nz)], .32)
    T = ['#8fa052', '#c9b46a', '#7d9148', '#b5a35e', '#a08c62', '#96a95a']
    for i in range(-7, 8):
        for j in range(-7, 8):
            x, z = i * 96 + 5, j * 84 - 34; w, e = 88, 76
            if max(abs(x) - 48, 0) ** 2 + max(abs(z + 34) - 42, 0) ** 2 < 116 ** 2 or abs(z - 118) < 56 or abs(x + 176) < 60 or r.random() < .16 or abs(x - 100 - max(0, z - 113) * .13) < 50 and z > 60 or math.hypot(x, z) > 640: continue
            yatay(B, boya(r.choice(T), 'cim'), [(x - w / 2, z - e / 2), (x + w / 2, z - e / 2), (x + w / 2, z + e / 2), (x - w / 2, z + e / 2)], .24)
    for i in range(70): a = r.uniform(.1, 1.2); q = r.uniform(190, 420); x, z = 60 + q * cos(a), 150 + q * math.sin(a) * .7; B.push(yercer(x, z, r.uniform(0, 3), 0)); h = r.uniform(3.4, 9); w = r.uniform(8, 13); B.box(r.choice(('siva', 'krem', boya('#e6d3b8', 'siva'))), (0, h / 2, 0), (w, h, w * .8)); B.box('kiremit', (0, h + .2, 0), (w + .5, .5, w * .8 + .5)); B.pop()
    return B
def model(): return {'dis': dis(), 'salon': salon(), 'ic': ic_(), 'uzak': uzak()}
def serp(r):
    L = []; q_ = lambda x, z: math.hypot(max(-35 - x, x - 45, 0), max(-81 - z, z - 13, 0)); bos = lambda x, z, m=.5: float(yk_(np.array(x), np.array(z))) > m
    n = 0
    while n < 620:
        x, z = r.uniform(-96, 106), r.uniform(-142, 74); q = q_(x, z)
        if 5 < q < 60 and bos(x, z, 2.0) and r.random() < (.35 + .65 * min(1, q / 22)): L.append((r.choice((10, 10, 10, 10, 14, 11, 7)), x, z, r.uniform(4.2, 8.5) if q > 14 else r.uniform(2, 3.8), r.uniform(.9, 1.1))); n += 1
    for _ in range(7000):
        x, z = r.uniform(-112, 60), r.uniform(-86, 60); ic = -27 < x < 28 and -74 < z < -5
        if bos(x, z, .3) and not (-31 < x < -19.3 and -77 < z < -4) and not (z < -65.3 and abs(x) < 31) and not (2.8 < x < 11.2 and -34 < z < -24) and not (28 < x < 30.4 or 42.4 < x < 44.4): L.append((r.choice(('kuruot', 'ot', 'ot', 'cicek')), x, z, r.uniform(.2, .55), r.uniform(.9, 1.1)))
    for x, z, k, h in ((-10, -30, 11, 5), (22, -20, 11, 4.6), (-8, -57, 7, 1.6), (25, -47, 7, 1.8), (40.6, -20, 10, 5), (36, -58, 7, 1.4), (-24, 5, 10, 5)): L.append((k, x, z, h, 1))
    for _ in range(420): a, q = r.uniform(0, 2 * pi), r.uniform(150, 900); x, z = q * cos(a), -34 + q * math.sin(a); (abs(z - 118) > 20 and abs(x + 176) > 20) and L.append((r.choice((5, 4, 8, 9, 11, 13)), x, z, r.uniform(4, 9), .9))
    return L
DURAK = [('tepe', -100, None, -60.4), ('yamac', TIR[11][0], None, TIR[11][1]), ('dissur', 2, None, 14.4), ('ickapi', 13, None, 3.4), ('avlu', 5, None, -40), ('sarnic', 12, None, -23.4), ('kuzey', 0, None, -68.8), ('bati', -23.6, None, -38), ('seyir', 38, None, -70)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
