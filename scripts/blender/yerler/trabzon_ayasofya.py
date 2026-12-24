"""Trabzon Ayasofyası: dört sütunlu kapalı haç plan, yüksek kasnak, üç sundurma, ayrı çan kulesi. Doğu -z, kuzey (deniz) -x.
İç genişlik ~11,6 m ve uzunluk ~22 m yayımlanmış ölçülerden; kasnak, sundurma ve kule ölçüleri fotoğraflara göre yaklaşıktır."""
from yer_kit import *
for _a, _r in (('zemin', '#8a7a66'), ('friz', '#b5a992'), ('kartal', '#b5a992')): gy.TILE['img:' + _a] = 1.0; gy.MATS['img:' + _a] = (_r, .9, 0)
T = 'kirectasi'; BAS = (7, .02, 47, .16); SINIR = [(-31, -34), (34, -34), (34, 56), (-31, 56)]; ISIK = {'dis': (2304, 40), 'ic': (2304, 40), 'bahce': (2048, 40)}; GUNES = ((.62, .7, .34), 3.0, (1, .94, .84)); YASAK = {'koyu'}; ADIM = .18; W_ = (1, .9, .74); A_, T_, B_, YK, Y1, KAS = 2.6, .6, 1.3, 3.9, 5.3, 2.6; E = A_ + T_ + 2 * B_; F0 = .6   # zemin kotu
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); y = -.0 * x; k = yumusak((-x - 34) / 26); y = y - 22 * k; d = yumusak((np.hypot(x - 20, z) - 90) / 300); y = y + (1 - k) * yumusak((x + 10) / 60) * (8 * yumusak((x - 45) / 120) + 170 * yumusak((x - 260) / 1500) * (.8 + .5 * fgur(x * .0016, z * .0016, 0, 6))) + d * (1 - k) * 5 * fgur(x * .007, z * .007, 0, 2); return np.where(x < -62, np.maximum(-26, -22 - (-x - 62) * .15), y)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); g = karis(linr('#5b7a3a'), linr('#7a8a48'), n); return karis(g, linr('#9b927e'), yumusak((-y - 15) / 5) * .9)
ARAZI = dict(cx=0, cz=8, yari=80, R=2600, n=220, mal='cim', isik=90)
def zeminyama(x, z): return None
def dam(B, x0, x1, z0, z1_, y, h, **k): B.push(ry(pi / 2)); besik(B, -z1_, -z0, x0, x1, y, h, **k); B.pop()   # mahyası z boyunca
def sundurma(B, w=8.8, d=4.9, H=7.0, friz=False):
    """z=0 kilise duvarı, +z dışarı: üç kemerli ön yüz, yanlarda birer kemer, beşik çatı"""
    hw = w / 2; ys = 2.9; X = [(-2.95, -1.02), (-.92, .92), (1.02, 2.95)]; O = [dict(x0=a, x1=b, y0=0, y1=ys, b='kemer') for a, b in X]; ayna = dict(x0=-3.1, x1=3.1, y0=ys + 1.15, y1=ys + 1.2, b='kemer')
    B.push(tr(0, 0, d)); tep = lambda x: H + 2.0 * (1 - abs(x) / hw); duvar(B, T, w, 0, tep, O + [dict(x0=-.42, x1=.42, y0=5.35, y1=5.75, b='kemer')], x0=-hw, adim=.6); [soge(B, T, o, .62) for o in O]
    for q in (-.97, .97, -2.98, 2.98): sutun(B, 'mermer', q, -.31, 0, ys, .15, 'korint', seg=14)
    kemer(B, T, -3.1, 3.1, ys, ys + 1.0, .14, .07, b='kemer', et=.24, ayak=False); [B.lathe('mermer', [(0, 0), (.16, .03), (.24, 0)], (q, 4.95, .02), 16, (pi / 2, 0, 0)) for q in (-1.9, 1.9)]; B.face('koyu', [(-.42, 5.35, -.5), (.42, 5.35, -.5), (.42, 6.2, -.5), (-.42, 6.2, -.5)], toward=V(0, 5, 99))
    if friz: B.face('img:friz', [(-2.95, 4.02, .03), (2.95, 4.02, .03), (2.95, 4.9, .03), (-2.95, 4.9, .03)], [(.002, .002), (.998, .002), (.998, .998), (.002, .998)], toward=V(0, 4, 99)); B.box(T, (0, 3.96, .06), (6.1, .1, .16))
    [B.box(T, (s * (hw - .25), H / 2, .05), (.5, H, .14)) for s in (-1, 1)]; B.pop()
    for s in (-1, 1): M, L = cerceve(*(((hw, d), (hw, 0)) if s > 0 else ((-hw, 0), (-hw, d)))); o = dict(x0=L / 2 - 1.15, x1=L / 2 + 1.15, y0=0, y1=2.9, b='kemer'); B.push(M); duvar(B, T, L, 0, H, [o], adim=.8); soge(B, T, o, .62); B.box('kesme', (L / 2, H - .1, .06), (L, .2, .2)); B.pop(); B.push(M @ tr(0, 0, -.62)); B.push(tr(L, 0, 0) @ ry(pi)); duvar(B, 'siva', L, 0, 5.2, [dict(o)], adim=.8); B.pop(); B.pop()
    B.push(tr(0, 0, d - .62)); B.push(ry(pi)); duvar(B, 'siva', w - 1.24, 0, lambda x: 4.2 + math.sqrt(max(0, 3.2 ** 2 - min(3.2, abs(x)) ** 2)) * .8 + .2, [dict(o, x0=-o['x1'], x1=-o['x0']) for o in O], x0=-hw + .62, adim=.5); B.pop(); B.pop()
    B.push(tr(0, 0, 0)); P = [(3.2 * cos(q) * 1.18, 4.2 + 3.2 * .8 * math.sin(q)) for q in np.linspace(0, pi, 15)]; [B.face('fresk-tonoz', [(a[0], a[1], 0), (b[0], b[1], 0), (b[0], b[1], d - .6), (a[0], a[1], d - .6)], toward=V(0, 3, d / 2), smooth=True) for a, b in zip(P, P[1:])]; B.pop()
    dam(B, -hw, hw, .1, d - .1, H, 2.0, alin=T, sac=.3); yatay(B, 'doseme', [(-hw, 0), (hw, 0), (hw, d), (-hw, d)], .01)
def _duv(B, a, b, y0, y1, O, **k): M, L = cerceve(a, b); B.push(M); duvar(B, T, L, y0, y1, O, **k); [pencere(B, o, d=.3, sove='kesme', w=.12) for o in O if o['y0'] > .2]; B.box('kesme', (L / 2, (y1(L / 2) if callable(y1) else y1) - .09, .05), (L + .1, .18, .2)) if not callable(y1) else None; B.pop()
def disyapi():
    B = Builder(); B.push(tr(0, F0, 0)); D = .9; X = E + D; Z0, Z1 = -E - D, E + D; H = 6.3; ZN = Z1 + 3.4   # narteksin batı yüzü
    w1 = lambda c: dict(x0=c - .35, x1=c + .35, y0=3.0, y1=4.1, b='kemer'); w3 = lambda c: [dict(x0=c + q - .33, x1=c + q + .33, y0=Y1 + 1.2, y1=Y1 + 2.2, b='kemer') for q in (-.95, 0, .95)]
    for s in (-1, 1):   # kuzey ve güney yüzleri + haç kolları
        p, q = ((X, ZN), (X, Z0)) if s > 0 else ((-X, Z0), (-X, ZN)); L = ZN - Z0; c = ZN if s > 0 else -Z0; f = (lambda z: ZN - z) if s > 0 else (lambda z: z - Z0); _duv(B, p, q, -1.5, H, [w1(f(q_)) for q_ in (-4.5, 4.5)] + [dict(x0=f(0) - .8, x1=f(0) + .8, y0=0, y1=2.45)] + [w1(f(8.4))], adim=2)
        M, l = cerceve(*(((X, 3.5), (X, -3.5)) if s > 0 else ((-X, -3.5), (-X, 3.5)))); B.push(M); O = w3(3.5); duvar(B, T, 7, H - .1, 8.7, O); [pencere(B, o, d=.3, sove='kesme') for o in O]; B.pop()
        for z in (-3.5, 3.5): B.face(T, [(s * X, H, z), (0, H, z), (0, 8.7, z), (s * X, 8.7, z)], toward=V(s * 5, 7, z * 9))
        for za, zb in ((Z0, -3.5), (3.5, ZN)): B.face('kiremit', [(s * (X + .3), H - .1, za), (s * (X + .3), H - .1, zb), (s * 3.4, H + 1.3, zb), (s * 3.4, H + 1.3, za)], [(za, 0), (zb, 0), (zb, 3.4), (za, 3.4)], toward=V(0, 999, 0)); B.face('ahsap', [(s * (X + .3), H - .14, za), (s * (X + .3), H - .14, zb), (s * X, H - .1, zb), (s * X, H - .1, za)], toward=V(0, -99, 0)); [B.face(T, [(s * X, H - .1, q), (s * 3.4, H - .1, q), (s * 3.4, H + 1.3, q)], toward=V(s * 5, 6, q + o * 9)) for q, o in ((za, -1), (zb, 1)) if abs(q) > 3.6]
    [B.box(T, (s * 3.3, 6.0, Z0 + .2), (1.3, 5.2, .36)) for s in (-1, 1)]
    besik(B, -X, X, -3.5, 3.5, 8.7, 1.9, alin=T, sac=.28); dam(B, -3.5, 3.5, Z0, ZN, 8.7, 1.9, alin=T, sac=.28)
    for z, s in ((ZN, 1), (Z0, -1)):   # batı ve doğu alınları
        p, q = ((-X, z), (X, z)) if s > 0 else ((X, z), (-X, z)); O = [dict(x0=X - .85, x1=X + .85, y0=0, y1=2.5)] + [w1(q_) for q_ in (1.7, 2 * X - 1.7)]; _duv(B, p, q, -1.5, H, O, adim=2) if s > 0 else [_duv(B, (a, z), (b, z), c, H, []) for a, b, c in ((X, 5.88, -1.5), (5.9, 2.7, 4.7), (3.12, 2.7, -1.5), (-2.7, -3.12, -1.5), (-2.7, -5.9, 4.7), (-5.88, -X, -1.5))]; B.push(cerceve((-3.5, z) if s > 0 else (3.5, z), (3.5, z) if s > 0 else (-3.5, z))[0]); O = w3(3.5) if s > 0 else []; duvar(B, T, 7, H - .1 if s > 0 else 7.0, 8.7, O); [pencere(B, o, d=.3, sove='kesme') for o in O]; B.pop(); [B.face(T, [(x, H, z), (x, H, 0), (x, 8.7, 0), (x, 8.7, z)], toward=V(x * 9, 7, z)) for x in (-3.5, 3.5)]
    # apsisler: ortada beşgen, yanlarda yarım yuvarlak
    P = [(2.75 * cos(q), Z0 - 2.55 * math.sin(q)) for q in np.linspace(0, pi, 6)]
    for i, (p, q) in enumerate(zip(P, P[1:])):
        M, L = cerceve(p, q); B.push(M); O = [dict(x0=L / 2 - .4, x1=L / 2 + .4, y0=2.2, y1=4.4, b='kemer')] if i in (1, 2, 3) else []; duvar(B, T, L, -1.5, 7.2, O, adim=2); [pencere(B, o, d=.3, sove='kesme') for o in O]; B.box('kesme', (L / 2, 7.1, .05), (L + .1, .2, .2)); B.box('kesme', (L / 2, 5.6, .04), (L, .12, .12)); [B.cyl('mermer', (x, 3.2, .05), .09, 6.4, 8) for x in (.04, L - .04)]; i == 2 and B.face('img:kartal', [(L / 2 - .6, 5.72, .06), (L / 2 + .6, 5.72, .06), (L / 2 + .6, 6.92, .06), (L / 2 - .6, 6.92, .06)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(L / 2, 6, 99)); B.pop()
        m = V(0, 8.9, Z0 + .3); B.face('kiremit', [(p[0] * 1.08, 7.2, Z0 + (p[1] - Z0) * 1.08), (q[0] * 1.08, 7.2, Z0 + (q[1] - Z0) * 1.08), tuple(m)], toward=V(0, 99, -9))
    for s in (-1, 1): B.lathe(T, [(1.35, -1.5), (1.35, 4.6), (1.48, 4.7), (1.48, 4.85)], (s * 4.5, 0, Z0), 18, a0=0, a1=pi) if False else [B.face(T, [(s * 4.5 + 1.4 * cos(a), -1.5, Z0 - 1.4 * math.sin(a)), (s * 4.5 + 1.4 * cos(b), -1.5, Z0 - 1.4 * math.sin(b)), (s * 4.5 + 1.4 * cos(b), 4.8, Z0 - 1.4 * math.sin(b)), (s * 4.5 + 1.4 * cos(a), 4.8, Z0 - 1.4 * math.sin(a))], [(1.4 * a, -1.5), (1.4 * b, -1.5), (1.4 * b, 4.8), (1.4 * a, 4.8)], toward=V(s * 4.5, 0, Z0 - 99), smooth=True) for a, b in zip(np.linspace(0, pi, 11), np.linspace(0, pi, 11)[1:])]; [B.face('kiremit', [(s * 4.5 + 1.55 * cos(a), 4.8, Z0 - 1.55 * math.sin(a)), (s * 4.5 + 1.55 * cos(b), 4.8, Z0 - 1.55 * math.sin(b)), (s * 4.5, 6.0, Z0)], toward=V(s * 4.5, 99, Z0 - 9)) for a, b in zip(np.linspace(0, pi, 11), np.linspace(0, pi, 11)[1:])]
    # on iki kenarlı kasnak ve külah
    R = 3.35; yb = 8.9; yt = yb + 4.0; [(B.push(ry(k * pi / 2) @ tr(0, 0, 3.42)), duvar(B, T, 6.84, 8.6, 10.0, [], x0=-3.42), B.pop()) for k in range(4)]; damgoz(B, 'kiremit', 0, 0, 3.42, 3.42, 3.1, 10.0)
    for i in range(12):
        a, b = (i - .5) * pi / 6, (i + .5) * pi / 6; p, q = (R * math.sin(a), R * cos(a)), (R * math.sin(b), R * cos(b)); M, L = cerceve(p, q); B.push(M); o = dict(x0=L / 2 - .32, x1=L / 2 + .32, y0=yb + 1.5, y1=yb + 2.9, b='kemer'); duvar(B, T, L, yb, yt, [o], adim=9); pencere(B, o, d=.3, sove='kesme', w=.1); kemer(B, T, .16, L - .16, yb + 1.3, yb + 2.95, .1, .05, b='kemer', et=.12, ayak=False); B.cyl('mermer', (.0, yb + 2.4, .04), .1, 3.1, 8); B.box('kesme', (L / 2, yt - .08, .08), (L + .12, .2, .24)); B.pop()
        B.face('kiremit', [(p[0] * 1.13, yt, p[1] * 1.13), (q[0] * 1.13, yt, q[1] * 1.13), (0, yt + 2.5, 0)], [(-L / 2, 0), (L / 2, 0), (0, 4.4)], toward=V(0, 99, 0)); B.tube('kiremit', [(p[0] * 1.13, yt + .03, p[1] * 1.13), (0, yt + 2.52, 0)], .07, 5); B.face('ahsap', [(p[0] * 1.13, yt - .02, p[1] * 1.13), (q[0] * 1.13, yt - .02, q[1] * 1.13), (q[0], yt - .02, q[1]), (p[0], yt - .02, p[1])], toward=V(0, -99, 0))
    B.lathe('pirinc', [(.12, yt + 2.4), (.2, yt + 2.7), (.05, yt + 3), (.12, yt + 3.2), (0, yt + 3.8)], (0, 0, 0), 10)
    for M, fr in ((tr(0, 0, ZN), 0), (tr(X, 0, 0) @ ry(pi / 2), 1), (tr(-X, 0, 0) @ ry(-pi / 2), 0)): B.push(M); sundurma(B, friz=bool(fr)); soveler(B, 'kesme', dict(x0=-.75, x1=.75, y0=0, y1=2.3), .16, .03, alt=False); B.pop()   # söve, dış kapı boşluğuyla iç kapının arasındaki açıklığı kapatır
    # taş set: yapı bir yükseltinin üstünde
    W = X + 6.6; ZA, ZB = Z0 - 4.6, ZN + 6.6; B.pop(); P = [(-W, ZB), (W, ZB), (W, ZA), (-W, ZA)]
    for i in range(4): M, L = cerceve(P[i], P[(i + 1) % 4]); B.push(M); duvar(B, T, L, -1, F0, [], adim=3); B.box('kesme', (L / 2, F0 - .05, -.05), (L + .1, .12, .34)); B.pop()
    d = lambda x0, x1, zz0, zz1: yatay(B, 'doseme', [(x0, zz0), (x1, zz0), (x1, zz1), (x0, zz1)], F0); d(-W, W, ZN, ZB); d(-W, -X, ZA, ZN); d(X, W, ZA, ZN); d(-X, X, ZA, Z0)
    [[B.box('kesme', p, s) for p, s in (((x, F0 / 2 - .1, ZB + .2), (5, F0 - .0, .5)), ((x, F0 / 4 - .1, ZB + .55), (5, F0 / 2 + .0, .5)))] for x in (0,)]; [[B.box('kesme', p, s) for p, s in (((sx * (W + .2), F0 / 2 - .1, 0), (.5, F0, 5)), ((sx * (W + .55), F0 / 4 - .1, 0), (.5, F0 / 2, 5)))] for sx in (-1, 1)]; return B
def icyapi():
    B = Builder(); B.push(tr(0, F0, 0)); haclikilise(B, A_, T_, B_, YK, Y1, KAS); B.face('img:zemin', [(-2.3, .012, 2.3), (2.3, .012, 2.3), (2.3, .012, -2.3), (-2.3, .012, -2.3)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 99, 0)); kandillik(B, 0, 0, 3.6, 1.5, 14, 7.5); D = .9
    # narteks: üç bölüm, ortada pandantifli küçük kubbe
    z0, z1_ = E + D, E + D + 2.8; oda(B, -E, E, z0, z1_, 0, 3.1, 'fresk-aziz', 'mermer-doseme', None, {'n': [dict(x0=E - .75, x1=E + .75, y0=0, y1=2.3)], 's': [dict(x0=E - .85, x1=E + .85, y0=0, y1=2.5)]}); zm = (z0 + z1_) / 2; a = 1.4
    [(goz(B, x, zm, a, 3.1, ic='fresk-aziz', kub='fresk-tonoz', yan={'e': 'acik', 'w': 'acik'} if abs(x) < 1 else {('w' if x > 0 else 'e'): 'acik'}, d=.4 if abs(x) < 1 else .1, dis=None, kasnak=0, y0=3.1, seg=24, pan='fresk-aziz', kalip='fresk-aziz', alem=False)) for x in (-3.0, 0, 3.0)]; [B.face('fresk-aziz', [(s * p, 3.1, z0), (s * E, 3.1, z0), (s * E, 3.1, z1_), (s * p, 3.1, z1_)], toward=V(0, -9, 0)) for s, p in ((-1, 4.4), (1, 4.4))]
    B.push(tr(0, 0, z1_)); o = dict(x0=-.85, x1=.85, y0=0, y1=2.5); soge(B, 'kesme', o, -.62 if False else .0001); [B.face('kesme', [(s * .85, 0, 0), (s * .85, 0, .6), (s * .85, 2.5, .6), (s * .85, 2.5, 0)], toward=V(0, 1, .3)) for s in (-1, 1)]; B.face('kesme', [(-.85, 2.5, 0), (.85, 2.5, 0), (.85, 2.5, .6), (-.85, 2.5, .6)], toward=V(0, 0, 0)); yatay(B, 'kesme', [(-.85, 0), (.85, 0), (.85, .62), (-.85, .62)], .004); B.pop()
    B.pop(); return B
LAMBA = [(0, F0 + 9.6, 0, 210, W_, .5), (0, F0 + 5.6, 0, 120, W_, .5), (0, F0 + 5.6, 4.2, 40, W_, .3), (0, F0 + 5.6, -4.2, 60, W_, .3), (4.2, F0 + 5.6, 0, 40, W_, .3), (-4.2, F0 + 5.6, 0, 40, W_, .3), (0, F0 + 3.4, -7.0, 40, W_, .3)] + [(sx * 4.5, F0 + 3.6, sz * 4.5, 26, W_, .2) for sx in (-1, 1) for sz in (-1, 1)] + [(x, F0 + 2.4, 8.1, 26, W_, .2) for x in (-3, 0, 3)]
def bahce():
    B = Builder(); B.push(tr(-5, 0, 34)); w, H = 4.8, 26.0; hw = w / 2   # çan kulesi
    for k in range(4):
        B.push(ry(k * pi / 2) @ tr(0, 0, hw)); O = [dict(x0=-.45, x1=.45, y0=3.2, y1=5.0, b='kemer')] if k == 0 else []; O += [dict(x0=-.32, x1=.32, y0=q, y1=q + 1.2, b='kemer') for q in (9.0, 14.0)]; O += [dict(x0=q - .62, x1=q + .62, y0=19.6, y1=22.6, b='kemer') for q in (-1.0, 1.0)]; duvar(B, T, w, -1, H, O, x0=-hw, adim=2); [(kapi if o['y0'] == 3.2 else pencere)(B, o, d=.4) for o in O]; [B.box('kesme', (0, q, .05), (w + .15, .2, .2)) for q in (7.6, 18.4, H - .1)]; B.pop()
    kirma(B, -hw, hw, -hw, hw, H, 2.0, .35); merdiven(B, 'kesme', -.7, .7, hw + 4.6, hw + 1.0, 0, 3.0); B.box('kesme', (0, 1.4, hw + .5), (1.4, 3.0, 1.1)); B.pop()
    # bahçe duvarı, deniz tarafı korkuluğu, giriş kapısı, yollar
    P = [(33.5, 55), (33.5, -33.5), (-30.5, -33.5), (-30.5, 55)]
    for i in range(3): a, b = P[i], P[i + 1]; [parapet(B, a if j == 0 else (a[0] + (b[0] - a[0]) * j / 6, a[1] + (b[1] - a[1]) * j / 6), (a[0] + (b[0] - a[0]) * (j + 1) / 6, a[1] + (b[1] - a[1]) * (j + 1) / 6), 0, 0, .5, 1.5, T) for j in range(6)]
    for a, b in (((-30.5, 55), (3.5, 55)), ((10.5, 55), (33.5, 55))): parapet(B, a, b, 0, 0, .5, 1.5, T)
    kemer(B, T, 5.2, 8.8, 0, 2.6, 1.0, 55, et=.7); yol = lambda f, t0, t1, n, w, _k=[0]: (_k.__setitem__(0, _k[0] + 1), serit(B, 'doseme', f, t0, t1, n, w, .02 + .012 * _k[0])); yol(lambda t: (7 - 7 * yumusak((52 - t) / 26), t), 58, 16, 18, 3.4); yol(lambda t: (16.5 + 1.5 * math.sin(t / 9), t), 30, -24, 14, 2.4); yol(lambda t: (t, 26 + 1.5 * math.sin(t / 7)), -26, 18, 12, 2.6); yol(lambda t: (t, -21), -24, 17, 6, 2.4); yol(lambda t: (-20 - 2 * math.sin(t / 11), t), 27, -22, 14, 2.4)
    for k, (a, b, q) in enumerate(guller()):   # güller: küçük çekirdek; yaprakları serp() verir, çiçekler üstünde
            r = random.Random(k); kayac(B, 'yesil', a, .16 * q, b, .19 * q, .19 * q, k, 9)
            for n in range(4): t = n * 1.57 + r.random(); B.lathe(('kirmizi', 'kirmizi', 'krem', boya('#d58aa0'))[k % 4], [(0, -.05), (.06, -.01), (.065, .04), (0, .07)], (a + .17 * q * cos(t), .36 * q + r.uniform(-.03, .06), b + .17 * q * math.sin(t)), 6)
    for x, z, y in ((20.5, 18, -pi / 2), (20.5, -4, -pi / 2), (-23.5, 12, pi / 2), (-23.5, -10, pi / 2), (3, 22.6, pi), (-9, 23, pi), (12, 41, -.6)): bank(B, x, z, y, 0)
    for x, z in ((26, 24), (28.5, 28), (25, 31), (29, 33.5)): B.lathe('beyaz', [(0, .74), (.45, .74), (.45, .7), (.04, .7), (.04, .04), (.25, 0), (0, 0)], (x, 0, z), 14); [bank(B, x + .9 * cos(q), z + .9 * sin(q), -q - pi / 2, 0, .9, 'ahsap') for q in (.3, .3 + pi)]; B.tube('demir', [(x, .7, z), (x, 2.5, z)], .03, 5); B.lathe(boya('#e9e2d2', 'bez'), [(1.5, 2.25), (0, 2.75)], (x, 0, z), 8)
    [(sutun(B, 'mermer', x, z, 0, h, .22, b), None) for x, z, h, b in ((13.5, -20, 1.6, 'korint'), (14.8, -20.4, .8, 'korint'), (12, -20.6, .6, 'dor'))]; [B.box('mermer', (x, .3, z), (1.9, .6, .8), (0, q, 0)) for x, z, q in ((-15, -21, .1), (-12, -21.6, -.2))]; levha(B, 12, 50, -.35, 0, 'AYASOFYA|TRABZON'); return B
def model():
    U = Builder(); f = lambda q: (lambda x, z: None if (abs(x - 2) < 52 and abs(z - 10) < 66) or x < -30 else (x, z))(q.uniform(-28, 330), q.uniform(-330, 330)); kent(U, 170, 7, f, zemin, (3, 9), .85); U.face('deniz', [(-3000, -24.5, -3000), (-52, -24.5, -3000), (-52, -24.5, 3000), (-3000, -24.5, 3000)], toward=V(0, 99, 0)); serit(U, 'koyutas', lambda t: (-50, t), -900, 900, 30, 14, lambda x, z: z1(x, z) + .25); return {'dis': disyapi(), 'ic': icyapi(), 'bahce': bahce(), 'uzak-kent': U}
def araziKes(x, z): return (np.abs(x) < 6.2) & (z > -8.5) & (z < 9.4) & False
def guller():
    r = random.Random(4); return [(x + r.uniform(-w, w) / 2, z + r.uniform(-d, d) / 2, r.uniform(.8, 1.25)) for x, z, w, d in ((8, 30, 7, 5), (24, 10, 5, 12), (-26, 2, 4, 14), (24, 40, 8, 6), (-16, 44, 9, 5)) for _ in range(int(w * d * .7))]
def serp(r):
    L = [(14, x, z, 8.5, .95) for x, z in ((20, -28), (26, -24), (30, -12), (30, 2), (-27, -27), (-28, 18), (30, 48), (-27, 47))] + [(t, x, z, h, .95) for t, x, z, h in ((11, 22, 26, 11), (12, -22, 34, 10), (11, 27, -20, 9), (5, 12, -27, 9), (4, 14, 36, 8), (12, -14, 50, 9), (8, 31, 14, 12), (8, 31.5, 18, 12))] + [(7, a, b, .82 * q, 1) for a, b, q in guller()]
    for _ in range(240):
        x, z = r.uniform(-46, 330), r.uniform(-300, 300)
        if abs(x - 1.5) < 36 and abs(z - 10) < 48: continue
        L.append((r.choice((4, 5, 11, 12, 7, 14)), x, z, r.uniform(4, 9), r.uniform(.8, 1.05)))
    for _ in range(3200):
        x, z = r.uniform(-30, 33), r.uniform(-33, 54)
        if abs(x) < 14 and -13 < z < 18: continue
        L.append((r.choice(('ot', 'ot', 'cicek')), x, z, r.uniform(.12, .3), r.uniform(.8, 1.05)))
    return L
DURAK = [('komnenos', 4, 0, 25), ('kule', -5, 0, 44), ('friz', 14.5, F0, 0), ('narteks', 0, F0, 8.2), ('fresk', 0, F0, 1.5), ('apsis', 0, F0, -4.2), ('kartal', 0, 0, -15.6), ('deniz', -21, 0, -4)]
