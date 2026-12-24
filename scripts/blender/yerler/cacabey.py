"""Cacabey Medresesi (Kırşehir, 1272-73): kapalı avlulu, üç eyvanlı, tek katlı Selçuklu medresesi. Cephe (kuzeybatı) = +z.
Plan: https://www.anadoluselcuklumimarisi.com/360/veri-tabani/caca-bey-medresesi · yaklaşık 27 × 26 m: https://islamdusunceatlasi.org/cacabey-medresesi/3471
Oda ölçüleri, yükseklikler, kuyunun biçimi, eşyalar ve çevre temsilîdir."""
from yer_kit import *
KS = 'kesme'; PB = boya('#a8705c', 'kesme'); BAS = (4, 0, 38, .1); SINIR = [(-27, 44), (30, 44), (30, -26), (-27, -26)]; W_ = (1, .87, .68)
ISIK = {'dis': (2560, 36), 'ic': (3072, 48)}; GUNES = ((.5, .7, .55), 3.0, (1, .94, .84)); TAVAN = 400; GECIR = {'su', 'cam'}
LAMBA = [(sx * 3.4, 4.2, sz * 3.4, 120, W_, .4) for sx in (-1, 1) for sz in (-1, 1)] + [(0, 3.6, 8.6, 110, W_, .3), (0, 3.8, -9, 260, W_, .4), (-8.8, 3.6, 0, 130, W_, .3), (-9.9, 4.6, 8.6, 90, W_, .3), (-9.9, 3.2, 4.0, 25, W_, .15), (7.6, 3.0, 8.7, 130, W_, .3)] + [(8.9, 2.6, z, 60, W_, .25) for z in (-3.15, .1, 3.25)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = np.maximum(np.abs(x) - 40, np.maximum(-z - 38, z - 52)); r = np.hypot(x, z); return -.02 + yumusak(d / 30) * .9 * fgur(x * .02, z * .02, 0, 3) + yumusak((r - 260) / 900) * (60 + 50 * fgur(x * .002, z * .002, 0, 5))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def renk(x, z, y, ny): n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); g = karis(linr('#6d8544'), linr('#a59a62'), n); return karis(g, linr('#a89c78'), yumusak((np.hypot(x, z) - 120) / 300) * .75)
ARAZI = dict(cx=0, cz=6, yari=60, R=2200, n=150, mal='cim', isik=60)
def gec(B, x, z, yaw, w, h, d, b='basik', mat=KS):
    """Duvar kalınlığı içinden geçit: (x,z) yüzünde, +z yerel yönü yaw'a bakar, d derinlik"""
    o = dict(x0=-w / 2, x1=w / 2, y0=0, y1=h, b='duz' if b == 'basik' else b); B.push(tr(x, 0, z) @ ry(yaw)); soge(B, mat, o, d); soveler(B, mat, o, .16, .05, .01, alt=False); B.pop()
def rahle(B, x, z, yaw=0, y=0): B.push(yercer(x, z, yaw, y)); [B.box('koyuahsap', (0, .22, 0), (.6, .03, .5), (s * .75, 0, 0)) for s in (-1, 1)]; [B.box('krem', (s * .13, .42, .02), (.25, .03, .34), (.2, 0, s * .12)) for s in (-1, 1)]; B.pop()
def ic():
    B = Builder(); A, Y = 4.6, 4.0; f = lambda x: Y + math.sqrt(max(0, A * A - (x - A) ** 2)); ey = dict(x0=.9, x1=8.3, y0=0, y1=2.95, b='sivri'); odk = (-3.15, .1, 3.25)
    D = {'n': [ey], 's': [dict(x0=2.7, x1=6.5, y0=0, y1=3.2, b='sivri')], 'w': [dict(x0=2.6, x1=6.6, y0=0, y1=2.9, b='sivri')], 'e': [dict(x0=z + A - .45, x1=z + A + .45, y0=0, y1=1.85) for z in odk]}
    for k, a, b in (('n', (-A, -A), (A, -A)), ('s', (A, A), (-A, A)), ('w', (-A, A), (-A, -A)), ('e', (A, -A), (A, A))):
        M, L = cerceve(a, b); B.push(M); duvar(B, KS, L, 0, f, D[k], adim=.7)
        for o in D[k]: soge(B, KS, o, .9, esik=False); soveler(B, PB if o['x1'] - o['x0'] > 2 else KS, o, .3 if o['x1'] - o['x0'] > 2 else .16, .05, alt=False)
        if k == 'e': [B.box(PB, (z + A, 2.25, .02), (1.5, .12, .06)) for z in odk]
        B.pop()
    pandantif(B, 'siva', 0, 0, Y, A, k=10); B.lathe(KS, [(A - .02, -.12), (A - .16, -.06), (A - .16, .1), (A - .02, .16)], (0, Y + A, 0), 48, inward=True); kubbe(B, None, 0, 0, Y + A, A, ic='siva', kasnak=.5, seg=56, alem=False, acik=1.15)
    yt = Y + A + .5 + A * .968; B.lathe(KS, [(1.15, -.02), (1.15, .5)], (0, yt, 0), 32, inward=True); B.lathe('cerceve', [(1.15, .5), (1.15, .6)], (0, yt, 0), 32, inward=True); [B.box('cerceve', (1.15 * cos(a), yt + 1.1, 1.15 * math.sin(a)), (.06, 1.1, .06)) for a in np.arange(8) * pi / 4]; B.lathe('isik-gun', [(1.2, .6), (1.2, 1.6), (0, 1.9)], (0, yt, 0), 32, inward=True)
    # kuyu: kubbe açıklığının tam altında, camlı bilezik
    ring = lambda m, r0, r1, y: [B.face(m, [(r0 * cos(a), y, r0 * math.sin(a)), (r1 * cos(a), y, r1 * math.sin(a)), (r1 * cos(b), y, r1 * math.sin(b)), (r0 * cos(b), y, r0 * math.sin(b))], toward=V(0, 99, 0)) for a, b in ((2 * pi * i / 32, 2 * pi * (i + 1) / 32) for i in range(32))]
    B.lathe('mermer', [(1.15, .0), (1.15, .5), (1.2, .54), (1.2, .62), (.84, .62), (.84, .58)], (0, 0, 0), 32); B.lathe(KS, [(.85, .6), (.85, -2.4)], (0, 0, 0), 32, inward=True); B.lathe('su', [(.85, 0), (0, .001)], (0, -1.2, 0), 32); B.lathe('koyu', [(.85, 0), (0, .001)], (0, -2.4, 0), 32); B.lathe('cam', [(.84, .59), (0, .6)], (0, 0, 0), 32)
    ring('hali', 1.15, 1.6, .012); [yatay(B, 'hali', p, .012) for p in ([(-4.6, -4.6), (4.6, -4.6), (4.6, -1.6), (-4.6, -1.6)], [(-4.6, 1.6), (4.6, 1.6), (4.6, 4.6), (-4.6, 4.6)], [(-4.6, -1.6), (-1.6, -1.6), (-1.6, 1.6), (-4.6, 1.6)], [(1.6, -1.6), (4.6, -1.6), (4.6, 1.6), (1.6, 1.6)])]
    for sx in (-1, 1):
        for sz in (-1, 1): P = [(1.6 * cos(t) if False else 1.15 * cos(t), 1.15 * math.sin(t)) for t in np.linspace(0, pi / 2, 9)]; yatay(B, KS, [(sx * 1.6, sz * 1.6), (sx * 1.6, 0)] + [(sx * p, sz * q) for p, q in P] + [(0, sz * 1.6)], .004)
    # ana eyvan: mihrap, küre ve külah dizili sütunlar
    e = .24; oda(B, -3.7, 3.7, -12.2, -5.5, 0, 2.95, KS, None, None, {'s': [dict(x0=0, x1=7.4, y0=0, y1=9)], 'n': [dict(x0=1.1, x1=1.9, y0=1.5, y1=2.9), dict(x0=5.5, x1=6.3, y0=1.5, y1=2.9)]}); tonoz(B, KS, -3.7, 3.7, -12.2, -5.5, 2.95, 'sivri', 16); w_ = dict(x0=-3.7, x1=3.7, y0=0, y1=2.95, b='sivri'); B.push(tr(0, 0, -12.2)); duvar(B, KS, 7.4, 2.95, lambda x: ust(w_, x), [], x0=-3.7, adim=.5); [icpen(B, dict(x0=x - .4, x1=x + .4, y0=1.5, y1=2.9), .5, KS) for x in (-2.2, 2.2)]
    o = dict(x0=-.6, x1=.6, y0=e, y1=2.3, b='sivri'); [B.box((PB, KS)[i % 2], (0, 1.95, .05 + .03 * i), (3.0 - .44 * i, 3.9 - .3 * i, .1)) for i in range(3)]
    for i in range(10): a, b = pi * i / 10, pi * (i + 1) / 10; P = lambda t, r, y: (-r * cos(t), y, .165 + .001 + .34 * math.sin(t) * r / .6 - 0); B.face('cini', [P(a, .6, e), P(b, .6, e), P(b, .6, 2.2), P(a, .6, 2.2)], toward=V(0, 1, 9)); B.face('cini-mozaik', [P(a, .6, 2.2), P(b, .6, 2.2), (0, 2.95, .17)], toward=V(0, 1, 9))
    kemer(B, 'mermer', -.6, .6, e, 2.2, .3, .5, b='sivri', et=.13); B.pop()
    [yatay(B, KS, p, .006) for p in ([(-4.85, -4.6), (-4.6, -4.6), (-4.6, 4.6), (-4.85, 4.6)], [(-4.85, -4.85), (4.6, -4.85), (4.6, -4.6), (-4.85, -4.6)])]   # halıyla eyvan basamağı arasındaki eşik
    B.box(KS, (0, e / 2, -8.65), (7.4, e, 7.1)); B.box('kesme', (0, .06, -4.95), (7.4, .12, .34)); yatay(B, 'hali', [(-3.6, -12.0), (3.6, -12.0), (3.6, -5.3), (-3.6, -5.3)], e + .012)
    for s in (-1, 1):
        x, z, y = s * 3.36, -5.0, .12; B.box(KS, (x, y + .2, z), (.62, .4, .62)); y += .4
        for i in range(3): B.lathe(KS, [(.12, 0), (.27, .1), (.31, .3), (.27, .5), (.13, .6)], (x, y, z), 20); B.lathe(KS, [(.13, .6), (.29, .62), (.2, .85), (.1, 1.0)], (x, y, z), 20); y += .98
    I_ = dict(x0=-3.7, x1=3.7, y0=0, y1=2.95, b='sivri'); B.push(tr(2.75, e, -10.6)); merdiven(B, 'ahsap', -.4, .4, 2.6, .6, 0, 1.4); B.box('ahsap', (0, 1.34, .2), (.8, .12, .8)); [B.face('ahsap', [(s * .42, 0, 2.7), (s * .42, 0, -.2), (s * .42, 1.4, -.2), (s * .42, 1.4, .6), (s * .42, .2, 2.6)], toward=V(s * 99, .5, 1)) for s in (-1, 1)]; [B.face('ahsap', [(s * .4, .2, 2.6), (s * .4, 1.4, .6), (s * .4, 2.1, .6), (s * .4, .9, 2.6)], toward=V(s * 99 * q, .5, 1)) for s in (-1, 1) for q in (-1, 1)]; [B.box('koyuahsap', (s * .36, 2.4, z), (.06, 2.0, .06)) for s in (-1, 1) for z in (-.15, .56)]; B.lathe('koyuahsap', [(.6, 3.3), (0, 4.1)], (0, 0, .2), 8, (0, pi / 8, 0)); B.pop()
    # giriş eyvanı
    oda(B, -1.9, 1.9, 5.5, 12.0, 0, 3.2, KS, KS, None, {'n': [dict(x0=0, x1=3.8, y0=0, y1=9)], 's': [dict(x0=1.05, x1=2.75, y0=0, y1=2.7)], 'e': [dict(x0=2.7, x1=3.7, y0=0, y1=1.95)]}); tonoz(B, KS, -1.9, 1.9, 5.5, 12.0, 3.2, 'sivri', 14); w_ = dict(x0=-1.9, x1=1.9, y0=0, y1=3.2, b='sivri'); B.push(tr(0, 0, 12.0) @ ry(pi)); duvar(B, KS, 3.8, 3.2, lambda x: ust(w_, x), [], x0=-1.9, adim=.4); B.pop(); yatay(B, KS, [(-1.9, 4.6), (1.9, 4.6), (1.9, 5.5), (-1.9, 5.5)], 0); B.box('kilim', (0, .012, 8.6), (2.0, .02, 5)); [B.box('ahsap', (-1.55, .25 + .4 * i, 8.6), (.5, .04, 3)) for i in range(4)]
    gec(B, 1.9, 8.7, -pi / 2, 1.0, 1.95, .8)
    # sağ ön oda: gökbilim sergisi (temsilî)
    oda(B, 2.7, 12.2, 5.5, 12.0, 0, 3.6, KS, 'hali', None, {'w': [dict(x0=2.8, x1=3.8, y0=0, y1=1.95)], 's': [dict(x0=4.2, x1=5.1, y0=1.4, y1=2.7)]}); tonoz_x(B, KS, 2.7, 12.2, 5.5, 12.0, 3.6, 'basik'); B.push(tr(0, 0, 12.0) @ ry(pi)); icpen(B, dict(x0=-8.0, x1=-7.1, y0=1.4, y1=2.7), .7, KS); B.pop()
    for i, x in enumerate((5.2, 8.4)): vitrin(B, x, 8.7, 0, 0, 1.9, .9, .9, ['bakir', 'krem', 'altin'], 'levha', 4 + i)
    B.push(tr(11.0, 0, 8.7)); B.lathe('koyuahsap', [(.35, 0), (.35, .06), (.08, .12), (.06, .9), (.14, 1.0)], (0, 0, 0), 16); [B.torus('altin', (0, 1.55, 0), .52, .02, (a, b, 0)) if hasattr(B, 'torus') else B.tube('altin', [tuple(np.array((0, 1.55, 0)) + .52 * (np.array((cos(t), 0, math.sin(t))) @ (np.array([[1, 0, 0], [0, cos(a), -math.sin(a)], [0, math.sin(a), cos(a)]])) @ np.array([[cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, cos(b)]]))) for t in np.linspace(0, 2 * pi, 33)], .018, 6) for a, b in ((0, 0), (pi / 2, 0), (pi / 2, pi / 2), (.41, .3))]; B.lathe('mavi', [(0, -.16), (.11, -.11), (.16, 0), (.11, .11), (0, .16)], (0, 1.55, 0), 16); B.pop()
    B.push(tr(12.14, 0, 8.7) @ ry(-pi / 2)); [(B.box('koyuahsap', (x, 1.7, .03), (1.5, 1.5, .06)), B.lathe('altin', [(.58, 0), (.58, .03), (.5, .04), (.5, .02), (0, .03)], (x, 1.7, .06), 32, (pi / 2, 0, 0)), [B.box('altin', (x, 1.7, .1), (.9, .03, .02), (0, 0, q)) for q in (.4, 2.0)]) for x in (-1.9, 0, 1.9)]; B.pop()
    # öğrenci odaları
    for i, z in enumerate(odk):
        a, b = z - 1.4, z + 1.4; oda(B, 5.5, 12.2, a, b, 0, 2.3, 'siva', 'hali', None, {'w': [dict(x0=b - z - .45, x1=b - z + .45, y0=0, y1=1.85)], 'e': [dict(x0=1.05, x1=1.75, y0=1.2, y1=2.1)]}); tonoz_x(B, 'siva', 5.5, 12.2, a, b, 2.3, 'kemer'); yatay(B, KS, [(4.6, z - .45), (5.5, z - .45), (5.5, z + .45), (4.6, z + .45)], .002)
        M, _ = cerceve((12.2, a), (12.2, b)); B.push(M); icpen(B, dict(x0=1.05, x1=1.75, y0=1.2, y1=2.1), .6, KS); B.pop(); s = 1 if i % 2 else -1; B.box('ahsap', (11.2, .2, z + s * .75), (1.8, .4, 1.1)); B.box(('kilim', 'kirmizi', 'kilim')[i], (11.2, .45, z + s * .75), (1.84, .12, 1.14)); B.box('beyaz', (11.85, .56, z + s * .75), (.35, .14, .7)); rahle(B, 9.6, z - s * .7, .3 * s, .01); B.box('ahsap', (7.4, .55, z + s * 1.2), (1.3, 1.1, .34)); [B.box((boya('#6e3a26'), boya('#2f4a5c'), boya('#8a6a34'), 'krem')[j % 4], (6.9 + j * .13, 1.24, z + s * 1.2), (.09, .26 + .04 * (j % 3), .22)) for j in range(8)]; kup(B, 8.6, z + s * 1.05, 0, .45, .18, 'bakir')
    # sol eyvan ve türbe
    oda(B, -12.2, -5.5, -2, 2, 0, 2.9, KS, None, None, {'e': [dict(x0=0, x1=4, y0=0, y1=9)], 's': [dict(x0=3.7, x1=5.1, y0=.24, y1=2.3)], 'w': [dict(x0=1.6, x1=2.4, y0=1.4, y1=2.6)]}); tonoz_x(B, KS, -12.2, -5.5, -2, 2, 2.9, 'sivri'); M, _ = cerceve((-12.2, 2), (-12.2, -2)); B.push(M); icpen(B, dict(x0=1.6, x1=2.4, y0=1.4, y1=2.6), .6, KS); B.pop(); B.box(KS, (-8.65, .12, 0), (7.1, .24, 4)); yatay(B, 'hali', [(-12.1, -1.9), (-5.3, -1.9), (-5.3, 1.9), (-12.1, 1.9)], .252); [rahle(B, x, z, a, .26) for x, z, a in ((-11, -1.1, .4), (-8.6, -1.2, -.2))]; B.box(KS, (-4.95, .06, 0), (.34, .12, 4))
    oda(B, -10.6, -9.2, 2.0, 6.2, .24, 3.7, KS, None, None, {'n': [dict(x0=0, x1=1.4, y0=.24, y1=3.7)], 's': [dict(x0=.1, x1=1.3, y0=1.5, y1=3.4)]}); B.face(KS, [(-10.6, 2.3, 2.0), (-9.2, 2.3, 2.0), (-9.2, 3.7, 4.6), (-10.6, 3.7, 4.6)], toward=V(-9.9, -9, 3)); B.face(KS, [(-10.6, 3.7, 4.6), (-9.2, 3.7, 4.6), (-9.2, 3.7, 6.2), (-10.6, 3.7, 6.2)], toward=V(-9.9, -99, 5)); merdiven(B, 'mermer', -10.6, -9.2, 2.3, 4.5, .24, 1.5); yatay(B, 'mermer', [(-10.6, 4.4), (-9.2, 4.4), (-9.2, 6.4), (-10.6, 6.4)], 1.5); yatay(B, KS, [(-10.6, 1.9), (-9.2, 1.9), (-9.2, 2.35), (-10.6, 2.35)], .235)
    B.push(tr(-9.9, 0, 2.0) @ ry(pi)); o = dict(x0=-.7, x1=.7, y0=.26, y1=2.3); soveler(B, 'cini-mozaik', o, .3, .04, alt=False); B.pop()
    a = 2.4; cz = 8.7; goz(B, -9.9, cz, a, 3.9, KS, 'siva', {'n': [dict(x0=a - .6, x1=a + .6, y0=1.5, y1=3.4)], 's': [dict(x0=a - .4, x1=a + .4, y0=2.3, y1=3.7)]}, .4, dis=None, kasnak=.3, y0=1.5, seg=36, pan='cini-mozaik', alem=False, alt=('cini', 1.3)); yatay(B, 'kilim', [(-12.3, 6.3), (-7.5, 6.3), (-7.5, 11.1), (-12.3, 11.1)], 1.51); sanduka(B, -9.9, 9.3, 0, 1.52, 2.2, .85, .8, 'cini', 'yesil')
    kandillik(B, 0, -8.6, 3.4, .9, 10); B.tube('demir', [(0, 3.6, -8.6), (0, 7.3, -8.6)], .012, 4); return B
def tonoz_x(B, mat, x0, x1, z0, z1, y, b='kemer'):
    """x ekseni boyunca beşik tonoz ve iki alın"""
    w = z1 - z0; o = dict(x0=-w / 2, x1=w / 2, y0=0, y1=y, b='kemer' if b == 'basik' else b); k = .42 if b == 'basik' else 1; u = lambda x: y + (ust(o, x) - y) * k; K = kenar(o, 14); c = (z0 + z1) / 2
    for p, q in zip(K, K[1:]): B.face(mat, [(x0, u(p), c + p), (x1, u(p), c + p), (x1, u(q), c + q), (x0, u(q), c + q)], toward=V((x0 + x1) / 2, y - 1, c), smooth=True)
    for x, s in ((x0, 1), (x1, -1)): B.face(mat, [(x, u(p), c + p) for p in K], toward=V(x + s * 99, y, c))
def dis():
    B = Builder(); T, H = -.6, 7.2; X, Z = 13.5, 13.0; W = lambda q, y, w=.8, h=1.3: dict(x0=q - w / 2, x1=q + w / 2, y0=y, y1=y + h)
    yan = [W(Z - z, 1.2, .7, .9) for z in (-3.15, .1, 3.25)]
    for a, b, O in (((-X, Z), (X, Z), [W(X - 9.9, 2.3, .8, 1.4), W(X + 7.55, 1.4, .9, 1.3), dict(x0=X - 2, x1=X + 2, y0=0, y1=5)]), ((X, Z), (X, -Z), yan), ((X, -Z), (-X, -Z), [W(X + x, 1.5, .8, 1.4) for x in (-2.2, 2.2)]), ((-X, -Z), (-X, Z), [W(Z, 1.4, .8, 1.2)])):
        M, L = cerceve(a, b); B.push(M); duvar(B, KS, L, T, H, O, adim=2); B.box(KS, (L / 2, H - .1, .08), (L, .3, .22))
        for o in O:
            if o['y0'] > .1: pencere(B, o, d=.5, sove='mermer', w=.14)
        if L > 26.5 and O and O[-1]['y1'] == 5: [B.box(PB, (q, .3 + .9 * i, .015), (8.9, .4, .03)) for q in (5.0, 22.0) for i in range(8) if not (1 <= i <= 4)]
        B.pop()
    B.push(tr(-9.9, 0, Z)); [B.box(m, (0, y, .06 + .02 * i), (w, h, .1)) for i, (m, y, w, h) in enumerate(((PB, 4.05, 2.0, .3), ('mermer', 4.4, 2.3, .24)))]; [burma(B, 'mermer', s * .72, 2.0, 3.95, .1, .09, 5) for s in (-1, 1)]; B.pop()
    # taçkapı: bezemesiz, iki renkli taş; mukarnaslı kavsara
    PW, PH, w = 8.4, 10.0, 4.0; B.push(tr(0, 0, 14.3)); r = tackapi(B, KS, PW, PH, 1.4, w, 2.7, kd=1.6, bordur=0, kmat='mermer', kapiw=1.7, sira=8); o = dict(x0=-w / 2, x1=w / 2, y0=0, y1=r['nh'] + r['kh'] - w / 2 * 1.12, b='sivri'); K = kenar(o, 40)
    for i in range(12):
        y0 = .2 + i * .82; y = y0 + .2; hw = max([abs(x) for x in K if ust(o, x) >= y0] or [0]) if y0 < r['nh'] + r['kh'] else 0
        for s in (-1, 1): a, b = hw + .02, PW / 2; B.box(PB, (s * (a + b) / 2, y, .012), (b - a, .41, .03))
        if y0 < 3.6: [B.box(PB, (s * (w / 2 - .012), y, -.8), (.03, .41, 1.6)) for s in (-1, 1)]; [B.box(PB, (s * (w / 2 + .85) / 2 - 0, y, -1.588), (w / 2 - .87, .41, .03)) for s in (-1, 1)] if y0 < 2.4 else None
    [B.box(('mermer', PB)[i % 2], (-.98 + .28 * i, 2.98, -1.56), (.27, .5, .1)) for i in range(8)]; B.box('mermer', (0, 3.62, -1.55), (3.4, .5, .1)); [B.box('siyah', (0, 3.47 + .15 * i, -1.49), (3.1, .025, .02)) for i in range(3)]
    for s in (-1, 1):
        burma(B, 'mermer', s * (PW / 2 - .02), 0, PH - .5, .05, .2, 8); burma(B, 'mermer', s * (w / 2 + .02), 0, r['nh'], .04, .13, 7); B.push(tr(s * (w / 2 - .02), 0, -.8) @ ry(-s * pi / 2)); q = dict(x0=-.42, x1=.42, y0=.9, y1=2.0, b='sivri'); [soveler(B, m, dict(q, x0=-.42 - g, x1=.42 + g, y1=2.0 + g * .6), .12, .05 + .03 * j) for j, (g, m) in enumerate(((.14, 'mermer'), (0, PB)))]; B.pop()
    B.box(KS, (0, PH + .12, -.7), (PW + .3, .3, 1.7)); soge(B, 'mermer', dict(x0=-.85, x1=.85, y0=0, y1=2.7), .75, -1.6, esik=False); [(B.push(tr(s * .85, 0, -2.3) @ ry(s * 1.2)), B.box('koyuahsap', (-s * .42, 1.35, 0), (.84, 2.7, .08)), [B.box('demir', (-s * .42, y, .05), (.8, .06, .02)) for y in (.5, 1.35, 2.2)], B.pop()) for s in (-1, 1)]; B.pop()
    yatay(B, 'mermer', [(-2, 11.95), (2, 11.95), (2, 14.4), (-2, 14.4)], .003)
    # köşe kuleleri ve yan payandalar
    for x, yiv in ((-X, False), (X, True)):
        B.lathe(KS, [(1.25, T), (1.25, .5), (1.05, .7), (1.05, 6.6), (1.2, 6.8), (1.2, 7.4), (0, 8.6)], (x, 0, Z), 28)
        if yiv: [B.tube(KS, [(x + 1.06 * cos(a), .7, Z + 1.06 * math.sin(a)), (x + 1.06 * cos(a), 3.2, Z + 1.06 * math.sin(a))], .1, 6) for a in np.arange(18) * pi / 9]
        else: [B.tube(KS, [(x + (1.15 + .04 * (j % 2)) * cos(a + .16 * cos(t)), 1.1 + .62 * j + .3 * math.sin(t), Z + (1.15 + .04 * (j % 2)) * math.sin(a + .16 * cos(t))) for t in np.linspace(0, 2 * pi, 17)], .06, 6) for a in np.arange(12) * pi / 6 for j in range(4)]
        B.lathe(PB, [(1.12, 3.3), (1.14, 3.36), (1.14, 3.6), (1.12, 3.66)], (x, 0, Z), 28)
    for z in (8.5, 5.0, -5.6, -9): B.lathe(KS, [(.75, T), (.75, 5.0), (.5, 5.7), (0, 6.2)], (X, 0, z), 20)
    [B.box(KS, (X + .12, 6.6, z), (.3, .5, .5)) for z in np.arange(-12, 12.5, 1.05)]
    # örtü
    damgoz(B, 'kursun', 0, 0, 6.2, 6.2, 5.8, H - .02); [catiduz(B, 'kursun', *q, H - .02) for q in ((-X, X, -Z, -6.2), (-X, X, 6.2, Z), (-X, -6.2, -6.2, 6.2), (6.2, X, -6.2, 6.2))]; B.lathe(KS, [(6.05, H - .1), (6.05, 9.6), (6.2, 9.7), (6.2, 9.95), (5.0, 9.96)], (0, 0, 0), 12, (0, pi / 12, 0)); A = 4.6; kubbe(B, 'kursun', 0, 0, 9.1, A, kasnak=0, seg=56, alem=False, acik=1.2, kal=.45); y = 9.1 + 4.75; B.lathe('cam', [(1.35, 0), (1.35, 1.1)], (0, y, 0), 16); B.lathe('kursun', [(1.55, 1.1), (1.55, 1.2), (0, 2.1)], (0, y, 0), 16); [B.box('cerceve', (1.36 * cos(a), y + .55, 1.36 * math.sin(a)), (.08, 1.1, .08)) for a in np.arange(8) * pi / 4]
    B.lathe(KS, [(3.2, H - .1), (3.2, 9.2), (3.4, 9.35), (3.4, 9.6)], (-9.9, 0, 8.7), 8, (0, pi / 8, 0)); kulah(B, KS, -9.9, 8.7, 9.6, 3.2, 4.4, 8)
    for x0, x1, zc0, zc1, hh in ((-3.9, 3.9, -12.6, -5.9, 1.5), (-2.2, 2.2, 5.9, 12.6, 1.0)): B.push(tr(0, H - .05, 0)); [B.face('kursun', [(s * x1, 0, zc0), (s * x1, 0, zc1), (0, hh, zc1), (0, hh, zc0)], toward=V(s * 9, 99, 0)) for s in (-1, 1)]; [B.face(KS, [(x0, 0, q), (x1, 0, q), (0, hh, q)], toward=V(0, 0, q * 99)) for q in (zc0, zc1)]; B.pop()
    minare(B, 'tugla', X + 1.9, -Z + 1.4, 0, 19.5, 1.55, 3.9, 5.2, kul='kursun', serefe=(.7,), kus='turkuaz'); [B.lathe('turkuaz', [(1.565, y), (1.575, y + .05), (1.575, y + .28), (1.565, y + .33)], (X + 1.9, 0, -Z + 1.4), 24) for y in (8.2, 9.8, 11.4)]
    # meydan
    yatay(B, 'doseme', [(-24, -22), (28, -22), (28, 42), (-24, 42)], .0) if False else [yatay(B, 'doseme', p, .0) for p in ([(-24, 13), (28, 13), (28, 42), (-24, 42)], [(-24, -20), (-13.5, -20), (-13.5, 13), (-24, 13)], [(13.5, -20), (28, -20), (28, 13), (13.5, 13)], [(-13.5, -20), (13.5, -20), (13.5, -13), (-13.5, -13)])]
    for x, z, w_, d in ((-15, 30, 7, 5), (17, 29, 7, 5), (-19, 0, 4, 9), (22.5, 4, 4, 9)): [B.box('mermer', (x + a * w_ / 2, .22, z + b * d / 2), s) for a, b, s in ((0, 1, (w_ + .3, .46, .3)), (0, -1, (w_ + .3, .46, .3)), (1, 0, (.3, .46, d - .3)), (-1, 0, (.3, .46, d - .3)))]; yatay(B, 'cim', [(x - w_ / 2, z - d / 2), (x + w_ / 2, z - d / 2), (x + w_ / 2, z + d / 2), (x - w_ / 2, z + d / 2)], .36)
    [bank(B, x, z, a, 0, 2.0) for x, z, a in ((-9, 28, .0), (10.8, 27, 0), (-9, 33, pi), (10.8, 32, pi), (-21.6, 14, pi / 2))]; levha(B, 5.6, 21, .3, 0, 'CACABEY MEDRESESİ|1272'); sadirvan(B, 'mermer', -17.5, 19.5, 0, 2.2, 8, 2.8, 1.0)
    for x, z in ((-7, 24), (7.4, 24), (-7, 38), (7.4, 38)): B.lathe('demir', [(.16, 0), (.16, .12), (.06, .3), (.045, 3.4)], (x, 0, z), 10); B.lathe('isik-beyaz', [(.1, 3.4), (.2, 3.55), (.16, 3.85), (0, 3.95)], (x, 0, z), 10)
    for i, (x, z, yaw, w, tur) in enumerate(((-25.5, 10, pi / 2, 5, 'kumas'), (-25.5, 16.5, pi / 2, 5, 'bakir'), (-25.5, 23, pi / 2, 5, 'kitap'))): dukkan(B, x, z, yaw, w, tur, tohum=i)
    return B
def uzak():
    U = Builder(); r = random.Random(4)
    for i in range(9): x = -48 + i * 12.5; evuzak(U, x, 60, pi, 11, 10, 3 + i % 3, 3, 0, 'kesme', ('krem', 'siva', 'gri', 'kerpic')[i % 4], i, 1, 1, True); evuzak(U, x, -42, 0, 11, 10, 3 + (i * 2) % 3, 3, 0, 'kesme', ('siva', 'krem', 'siva')[i % 3], i + 20, 1, 1, i % 2 == 0)
    for i in range(7): z = -28 + i * 12.5; evuzak(U, -38, z, pi / 2, 11, 10, 2 + i % 3, 3, 0, 'kesme', ('siva', 'krem', 'kerpic')[i % 3], i + 40, 1, 1, i % 2 == 1); evuzak(U, 44, z, -pi / 2, 11, 10, 3 + i % 2, 3, 0, 'kesme', ('krem', 'gri', 'siva')[i % 3], i + 60, 1, 1, True)
    f = lambda q: (lambda a, R: (R * cos(a), R * math.sin(a)))(q.uniform(0, 6.28), 85 * (420 / 85) ** q.random()); kent(U, 230, 9, f, zemin); return U
def model(): return {'dis': dis(), 'ic': ic(), 'uzak-kent': uzak()}
def serp(r):
    L = [(k, x, z, h, .95) for k, x, z, h in ((4, -16.5, 30, 8), (5, -13.6, 30.4, 7), (11, 15.6, 29, 8), (12, 18.6, 29.4, 7), (4, -19, -2, 8), (11, -19, 2.4, 7.5), (5, 22.5, 2, 8), (12, 22.5, 6.4, 7), (10, -21, -16, 11), (10, 23, -17, 11), (14, -17, -18, 9), (14, 20, -18.5, 9))]
    for i in range(70): a = i / 70 * 6.28; R = r.uniform(50, 330); L.append((r.choice((4, 5, 11, 12, 8, 10)), R * cos(a) * 1.1, R * math.sin(a) + 6, r.uniform(7, 12), r.uniform(.85, 1)))
    for x, z, w, d in ((-15, 30, 7, 5), (17, 29, 7, 5), (-19, 0, 4, 9), (22.5, 4, 4, 9)): L += [(r.choice(('cicek', 'ot', 'cicek')), x + r.uniform(-w / 2, w / 2) * .9, z + r.uniform(-d / 2, d / 2) * .9, r.uniform(.2, .4), 1) for _ in range(60)]
    return L
DURAK = [('tackapi', 0, 0, 20), ('vakfiye', 7.6, 0, 7.2), ('kubbe', 0, .012, 3.2), ('kuyu', -1.9, .012, 0), ('eyvan', 0, .25, -8), ('oda', 7.8, 0, .1), ('turbe', -9.9, 1.51, 7.2), ('minare', 18, 0, -5), ('sonra', -16, 0, 14)]
