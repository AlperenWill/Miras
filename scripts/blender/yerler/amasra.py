"""Amasra: iki liman, çarşı, Zindan Kalesi (kaleiçi evleri, Fatih Camii, armalı surlar), Kemere Köprüsü ve Boztepe seyir yeri.
Kaynak: docs/AMASRA.md; Kemere Köprüsü'nün ölçüsü (26,69 × 5,89 m) bir gezi paylaşımından. Yarımadanın ölçüsü, sur çizgisi, evler, caminin planı, armaların yeri ve biçimi temsilîdir. Kuzey (Boztepe, açık deniz) = -z."""
from yer_kit import *
T = boya('#b3a48b', 'moloz'); KS = boya('#c6b89c', 'kesme'); BM = 'mermer'; W_ = (1, .88, .7); YASAK = {'koyu', 'deniz', 'su'}; CX, CZ = -22, 10
PY = [(0, -45, 7.0), (12, -55, 10), (33, -60, 15), (43, -73, 20), (30, -87, 25), (8, -88, 28), (0, -80, 28.6)]; YP = egri([p[:2] for p in PY]); YT = np.r_[0, np.cumsum(np.hypot(*np.diff(YP, axis=0).T))]; YT /= YT[-1]; YY = egri([(i, p[2]) for i, p in enumerate(PY)])[:, 1]
IC = [([(0, 104), (0, 84), (0, 62), (0, 48), (0, 40), (-1, 28), (2, 14), (1, 0), (0, -10), (0, -18)], 3.6), ([(-1, 26), (-12, 24), (-26, 24), (-34, 16), (-33, 4), (-24, -4), (-10, -6), (0, -7)], 2.4), ([(1, 18), (14, 20), (28, 18), (33, 8), (26, -4), (12, -8), (0, -8)], 2.4)]; EG, icy = yolag(IC)
BAS = (1, 0, 86, .0); SINIR = [(-15, 103), (15, 103), (16.5, 50), (40, 32), (45, 8), (36, -12), (12, -19), (3, -21), (3, -44), (14, -50), (50, -56), (56, -78), (36, -96), (-6, -98), (-14, -80), (-10, -58), (-3, -44), (-3, -21), (-12, -19), (-36, -12), (-45, 8), (-40, 32), (-16.5, 50)]
ISIK = {'sur': (2816, 30), 'ev': (3072, 34), 'ic': (1536, 44), 'kiyi': (1536, 26), 'yol': (1536, 24)}; GUNES = ((-.5, .66, .56), 3.0, (1, .94, .84)); TAVAN = 260; ADIM = .22
LAMBA = [(CX, 11.6, CZ + q, 90, W_, .3) for q in (-3.4, 0, 3.4)] + [(s * 8.6, 3.6, 91 - 5.2 * i, 20, W_, .2) for i in range(6) for s in (-1, 1)]
dk = lambda x, z: (1 - np.hypot(x / 47, (z - 13) / 35)) * 38; db = lambda x, z: (1 - np.hypot((x - 10) / 76, (z + 92) / 50)) * 52
def kiyi(x, z): return np.maximum.reduce([z - (100 - 62 * yumusak((np.abs(x) - 95) / 90)) + 2 * np.sin(x * .09), np.minimum(18.5 - np.abs(x), z - 38), dk(x, z), db(x, z)])
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = kiyi(x, z); g = fgur(x * .05, z * .05, 0, 4); h = -4.4 + 5.75 * yumusak((d + 7) / 9); ky = np.interp(z, [-24, -18, -8, 4, 20, 38, 46, 60], [7.0, 7.0, 7.8, 8.6, 7.4, 3.2, 1.9, 1.35]); k = yumusak((dk(x, z) + .5) / 5.5); h = np.where(dk(x, z) > -1, np.maximum(h, h * (1 - k) + (ky + .25 * g) * k), h)
    b = db(x, z); by = np.interp(np.hypot((x - 10) / 1.5, z + 88), [0, 14, 30, 50], [30.5, 27, 17, 6]) + 1.6 * g; k = np.clip((b + 1) / 13, 0, 1); k = k ** .7; h = np.where(b > -2, np.maximum(h, h * (1 - k) + by * k) + 1.1 * np.abs(fgur(x * .2, z * .2, 0, 3)) * np.sin(pi * k), h)
    ka = z - 100; ic = yumusak((ka - 26) / 330) * (120 + 120 * fgur(x * .004, z * .004, 0, 6)) + yumusak((np.abs(x) - 110) / 60) * yumusak((d - 2) / 26) * (22 + 14 * g); h = np.where(z > 30, h + ic * (d > 0), h); kn = (1 - yumusak((np.abs(x) - 4.4) / 1.6)) * (z > -45.5) * (z < -17.5); h = h * (1 - kn * (z < -18.5)) + np.minimum(h, 1.0 - 5 * (z > -42) * (z < -21)) * kn * (z < -18.5)
    q, t = yakinlik(YP, x, z); w = yumusak((4.2 - q) / 2.2) * (z < -45); return h * (1 - w) + np.interp(t, YT, YY) * w
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def yolu(x, z): return np.minimum(yakinlik(YP, x, z)[0] - 1.5, icy(x, z))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); d = kiyi(x, z); g = karis(linr('#557a38'), linr('#849a50'), n); g = karis(g, linr('#7d7666'), yumusak((.8 - ny) / .16) * .95); g = karis(g, linr('#625d52'), yumusak((4 - d) / 4) * (z < 45)); g = karis(g, linr('#d4c090'), yumusak((9 - d) / 5) * (z > 75) * (np.abs(x) > 19)); g = karis(g, linr('#a59c8c'), yumusak((20 - np.abs(x)) / 1.5) * (z > 46) * (z < 125)); g = karis(g, linr('#47682f'), yumusak((z - 190) / 160) * .8); return karis(g, linr('#ab9a7c'), yumusak((1 + .6 * n - yolu(x, z)) / .9) * .85)
ARAZI = dict(cx=0, cz=-8, yari=116, R=2600, n=350, mal='cim', isik=116); araziKes = lambda x, z: (np.abs(x - CX) < 5.0) & (np.abs(z - CZ) < 7.4)
def arma(B, tur, x, y, z, yaw, W=1.1):
    """Kabartmalı taş: cenova (haç), aile (çapraz bant), kartal, okuz"""
    B.push(yercer(x, z, yaw, y)); H = W * 1.15; B.box(BM, (0, H / 2, -.06), (W + .16, H + .16, .2)); B.push(tr(0, 0, .045)); w = W / 2; K = [(-w * .78, H * .93, w * .78, H * .93, .05, .05, .05), (-w * .78, H * .93, -w * .74, H * .42, .05, .05, .05), (w * .78, H * .93, w * .74, H * .42, .05, .05, .05), (-w * .74, H * .42, 0, H * .07, .05, .05, .05), (w * .74, H * .42, 0, H * .07, .05, .05, .05)]
    if tur == 'cenova': K += [(0, H * .88, 0, H * .14, .1, .1, .07), (-w * .68, H * .58, w * .68, H * .58, .1, .1, .07)]
    if tur == 'aile': K += [(-w * .62 + i * .11, H * .82 - i * .1 + s * .07, -w * .55 + i * .11, H * .77 - i * .1 + s * .07, .036, .036, .08) for i in range(7) for s in (-1, 1) if (i + s) % 2 or True]
    if tur == 'kartal': K = [(0, H * .3, 0, H * .66, .15, .13, .11), (0, H * .7, .03, H * .84, .1, .085, .12), (.08, H * .84, .17, H * .8, .04, .02, .1), (-.06, H * .22, -.16, H * .08, .06, .04, .06), (.06, H * .22, .16, H * .08, .06, .04, .06), (0, H * .26, 0, H * .07, .09, .13, .06)] + [(s * .12, H * .62, s * w * .55, H * .86, .11, .08, .08) for s in (-1, 1)] + [(s * (.2 + .085 * i), H * (.7 + .035 * i), s * (.2 + .1 * i), H * (.3 + .045 * i), .045, .03, .07) for s in (-1, 1) for i in range(4)]
    if tur == 'okuz': K = [(0, H * .3, 0, H * .66, .1, .2, .13), (0, H * .24, 0, H * .3, .11, .11, .12)] + [(s * .16, H * .7, s * .34, H * .76, .07, .055, .1) for s in (-1, 1)] + [(s * .34, H * .76, s * .42, H * .92, .055, .03, .09) for s in (-1, 1)] + [(s * .2, H * .58, s * .34, H * .52, .06, .03, .07) for s in (-1, 1)] + [(s * .09, H * .55, s * .09, H * .55, .035, .035, -.03) for s in (-1, 1)] + [(s * (w * .8 - .1 * i), H * (.42 - .1 * math.sin(i * .55)), s * (w * .8 - .1 * (i + 1)), H * (.42 - .1 * math.sin((i + 1) * .55)), .05, .05, .06) for s in (-1, 1) for i in range(5)]
    kabart(B, BM, W, H, 44, 50, K); B.pop(); B.pop()
def sur():
    B = Builder(); A = np.radians([72, 52, 32, 12, -8, -28, -48, -68, -80]); Q = [(41.5 * cos(a), 13 + 29.5 * math.sin(a)) for a in A]; D = [(3.2, 46.2)] + [Q[0]] + Q[1:-1] + [(8.5, -16.6), (2.9, -17.2)]; r = random.Random(2)
    for s in (1, -1):
        P = [(s * x, z) for x, z in D]
        for i, (a, b) in enumerate(zip(P, P[1:])):
            a, b = (b, a) if s > 0 else (a, b); alc = i in (3, 4); surd(B, z1, a, b, 1.7, 1.15 if alc else 5.2 - .25 * i, [], not alc, 10 + i + 20 * (s > 0), T, T, 9, .12 if alc else .2)
        for i in (1, 2, 3, 5, 6, 7): x, z = P[i]; burcd(B, z1, x, z, 2.9, (8.2, 7.4, 2.0, 0, 2.0, 7.2, 6.8, 6.4)[i], ('kare', 'yuvarlak', 'kare')[i % 3], math.atan2(x / 47, (z - 13) / 35), KS if i % 3 != 1 else T, T, 11, i not in (3,), i)
    # Zindan Kapısı (güney) ve köprü kapısı (kuzey)
    for (a, b), y, h, W, n in ((((-3.2, 46.2), (3.2, 46.2)), z1(0, 45), 7.2, 3.2, 0), (((2.9, -17.2), (-2.9, -17.2)), 7.0, 6.0, 2.6, 1)):
        M, L = cerceve(a, b); o = dict(x0=L / 2 - 1.45, x1=L / 2 + 1.45, y0=y - .5, y1=y + 2.4, b='kemer', k=18); surd(B, z1, a, b, W, h, [o], True, 70 + n, KS, T, 7, .1, (y, y)); B.push(M); soveler(B, 'kesme', o, .45, .1, alt=False); B.push(tr(L, 0, -W) @ ry(pi)); soveler(B, 'kesme', o, .4, .08, alt=False); B.pop(); B.pop()
    for s in (-1, 1): burcd(B, z1, s * 5.0, 46.8, 2.5, 9.0, 'kare', 0, KS, T, 9, True, 3 + s, z1(0, 45))
    y = z1(0, 45); arma(B, 'cenova', 0, y + 4.4, 46.24, 0, 1.3); arma(B, 'aile', 5.0, y + 2.0, 49.62, 0, 1.1); arma(B, 'kartal', 2.42, 8.9, -14.56, 0, .78); arma(B, 'okuz', -1.9, 10.75, -17.24, pi, 1.0)
    # Kemere Köprüsü
    B.push(tr(0, 0, -16.6) @ ry(pi / 2)); taskopru(B, T, 29.2, 5.89, lambda x: 7.02 + .5 * math.sin(pi * x / 29.2), [(7.4, 21.8, 0.2, 'kemer')], -4, 'arnavut', .85, 0, 0, (), 'kesme'); B.pop(); return B
def evler():
    B = Builder(); E = [(8.6, 37, -pi / 2, 7, 7, 2), (-8.8, 34, pi / 2, 7, 6.6, 2), (10, 27.6, -pi / 2 + .1, 7, 7, 3), (-9.4, 17, pi / 2, 6.4, 7, 2), (10.4, 12.4, -pi / 2, 7, 7.6, 2), (9.4, 2.6, -pi / 2 - .05, 7, 7, 2), (-8, 1.6, pi / 2, 8, 6.6, 2), (-20, 31, pi, 8, 6, 2), (-29.6, 29.6, pi + .4, 6.6, 6, 2), (22, 27.6, pi - .1, 8, 6.4, 2), (32, 24, pi + .9 - 1.8, 6.6, 6, 2), (21.6, 10.6, 0.0, 7, 6.4, 2), (20.4, 2.6, pi + .2, 7, 5.6, 2), (-31.6, -4.6, .7, 6, 5.4, 1), (-15, -12.4, 0.1, 7, 5, 2), (15, -14, 0, 6, 4.6, 1), (-14.4, 9, pi / 2, 5, 5, 1) if False else (30.6, -6.4, -.7, 6, 5.4, 1)]
    for i, (x, z, a, w, d, k) in enumerate(E):
        c, s = abs(cos(a)), abs(math.sin(a)); Y = [z1(x + p * (w / 2 * c + d / 2 * s), z + q * (w / 2 * s + d / 2 * c)) for p in (-1, 1) for q in (-1, 1)]; y = float(np.median(Y)); u = ('krem', 'siva', boya('#e7d3a4'), boya('#dfe5e2'), boya('#e8c9b4'))[i % 5]
        if i % 3 == 2: ev(B, x, z, a, w, d, k, 2.8, y, 'moloz', u, .7, i, 3)
        else: konak(B, x, z, a, w, d, k, 2.8, y, 'moloz', u, cikma=[(-w * .3, w * .3, .8)] if k > 1 else (), tohum=i, dip=3)
    TU = ('oyuncak', 'testi', 'lokum', 'kumas', 'bakir', 'baharat'); AD = ('ÇEKİCİLER', 'AHŞAP', 'LOKUM', 'YAZMA', 'BAKIR', 'BALIK EKMEK')
    for i in range(6):
        for s in (-1, 1): z = 91 - 5.2 * i; k = (i + (s > 0) * 3) % 6; dukkan(B, s * 7.6, z, -s * pi / 2, 4.6, TU[k], z1(s * 8, z) + .03, 2.7, 2.6, i + (s > 0) * 6, AD[k])
    # Fatih Camii (kiliseden çevrilme): dış
    y = CY; B.push(tr(CX, y, CZ)); a, d, H = 5.4, 7.8, 5.6; AL = 'almasik'
    for k, (p, q) in enumerate((((-a, d), (a, d)), ((a, d), (a, -d)), ((a, -d), (-a, -d)), ((-a, -d), (-a, d)))):
        M, L = cerceve(p, q); B.push(M); O = PEN(k, L); duvar(B, AL, L, -2.5, (lambda x: H + 2.0 * (1 - abs(x - a) / a)) if k in (0, 2) else H, O, adim=1.35); [pencere(B, o, d=.3, sove='kesme') for o in O if o['y0'] > .1]; [soveler(B, 'kesme', o, .3, .08, alt=False) for o in O if o['y0'] < .1]; B.box('kesme', (L / 2, H - .1, .06), (L + .1, .2, .2)) if k in (1, 3) else None; B.pop()
    B.push(ry(pi / 2)); besik(B, -d - .3, d + .3, -a - .3, a + .3, H, 2.05) if False else None; B.pop()
    for s in (-1, 1): B.face('kiremit', [(s * (a + .45), H - .12, d + .35), (s * (a + .45), H - .12, -d - .35), (0, H + 2.12, -d - .35), (0, H + 2.12, d + .35)], [(0, 0), (2 * d + .7, 0), (2 * d + .7, a * 1.1), (0, a * 1.1)], toward=V(s * 9, 99, 0)); B.face('ahsap', [(s * (a + .45), H - .16, d + .35), (s * (a + .45), H - .16, -d - .35), (s * a * .9, H + .06, -d - .35), (s * a * .9, H + .06, d + .35)], toward=V(s * 9, -99, 0))
    W_a = np.linspace(pi, 2 * pi, 13); P = lambda q, r, y: (r * cos(q), y, -d + r * math.sin(q))   # apsis: yarım silindir, içeri taşmaz
    for q, u in zip(W_a, W_a[1:]): m = V(9 * cos((q + u) / 2), 1, -d + 9 * math.sin((q + u) / 2)); B.face(AL, [P(q, 1.9, -2.5), P(u, 1.9, -2.5), P(u, 1.9, 4.2), P(q, 1.9, 4.2)], [(q * 1.9, 0), (u * 1.9, 0), (u * 1.9, 6.7), (q * 1.9, 6.7)], toward=m); B.face('kiremit', [P(q, 2.2, 4.15), P(u, 2.2, 4.15), (0, 5.5, -d)], [(q * 2.2, 0), (u * 2.2, 0), ((q + u) * 1.1, 2.5)], toward=V(m[0], 99, m[2]))
    minare(B, 'kesme', a + 1.3, d - 1.2, -1.5, 19, .95, 2.3, 4.6); basamak(B, (0, d + .1, .03), (0, d + 1.6, z1(CX, CZ + d + 1.7) - y), 3, 'tas', .17, 1, False) if z1(CX, CZ + d + 1.7) < y - .15 else None; B.pop()
    return B
CY = 8.75; PEN = lambda k, L: [dict(x0=L / 2 - .75, x1=L / 2 + .75, y0=0, y1=2.2, b='kemer')] if k == 0 else [dict(x0=L * q - .35, x1=L * q + .35, y0=1.7, y1=3.1, b='kemer') for q in (.18, .5, .82)] if k in (1, 3) else [dict(x0=L / 2 + q - .35, x1=L / 2 + q + .35, y0=1.7, y1=3.1, b='kemer') for q in (-3.3, 3.3)]
def ic():
    I = Builder(); I.push(tr(CX, CY, CZ)); a, d, H, t = 4.7, 7.1, 5.0, .7; ters = {0: 's', 1: 'e', 2: 'n', 3: 'w'}; ac = {}
    for k in range(4): L = 2 * (a + t) if k % 2 == 0 else 2 * (d + t); ac[ters[k]] = [dict(o, x0=L - o['x1'] - t, x1=L - o['x0'] - t) for o in PEN(k, L)]
    oda(I, -a, a, -d, d, .03, H, 'siva', 'hali', 'ahsap', ac); [I.box('koyuahsap', (q, H - .12, 0), (.2, .24, 2 * d)) for q in (-3.2, -1.6, 0, 1.6, 3.2)]; B = I
    for k, (p, q) in enumerate((((a, d), (-a, d)), ((a, -d), (a, d)), ((-a, -d), (a, -d)), ((-a, d), (-a, -d)))):
        M, L = cerceve(p, q); B.push(M); O = ac[ters[k]]; [icpen(B, o, .35, 'siva', True) for o in O if o['y0'] > .1]; [(soge(B, 'kesme', o, t + .02), B.face('kesme', [(o['x0'], .02, 0), (o['x1'], .02, 0), (o['x1'], .02, -t - .1), (o['x0'], .02, -t - .1)], toward=V(0, 99, 0))) for o in O if o['y0'] < .1]; B.pop()
    B.push(tr(0, 0, -d)); [B.box(m, (0, h / 2, z), (w, h, .12)) for w, h, z, m in ((2.6, 3.7, .04, 'cini'), (2.0, 3.2, .1, BM), (1.24, 2.5, .13, 'turkuaz'))]; B.box('altin', (0, 2.78, .17), (1.6, .3, .03)); B.pop(); B.push(tr(2.9, 0, -d + 1.9)); merdiven(B, 'ahsap', -.4, .4, 1.6, -.6, .03, 1.5); B.box('ahsap', (0, 1.44, -1.0), (.8, .12, .8)); [B.box('koyuahsap', (s * .38, 2.4, z), (.06, 1.9, .06)) for s in (-1, 1) for z in (-1.36, -.64)]; B.lathe('koyuahsap', [(.6, 3.3), (0, 4.2)], (0, 0, -1), 8, (0, pi / 8, 0)); B.pop()
    B.box('ahsap', (0, 2.72, d - 1.1), (2 * a, .14, 2.2)); [B.lathe('ahsap', [(.11, 0), (.11, 2.65)], (q, 0, d - 2.1), 10) for q in (-3, 3)]; korkuluk(B, (-a, d - 2.15), (a, d - 2.15), 2.79) if False else [B.box('ahsap', (-a + .3 + .42 * i, 3.15, d - 2.15), (.05, .75, .05)) for i in range(23)]; B.box('ahsap', (0, 3.55, d - 2.15), (2 * a, .07, .09)); kandillik(B, 0, 0, 2.75, .9, 10); B.tube('demir', [(0, 2.95, 0), (0, H, 0)], .012, 4); I.pop(); return I
def kiyi_():
    B = Builder(); r = random.Random(3)
    for s in (-1, 1):
        B.box('kesme', (s * 18.2, -1.4, 76), (1.6, 5.6, 58)); [B.lathe('demir', [(.16, 0), (.12, .32), (.2, .36), (.2, .46), (0, .48)], (s * 18.2, 1.4, 52 + 6 * i), 10) for i in range(9)]
        for i in range(24): B.push(tr(s * 18.2, 1.4, 52)); B.pop()
    C = ('#2f6f8f', '#a63a2f', '#d9b23a', '#3f7d53', '#e6e2d6', '#31507a')
    for i in range(16): s = 1 if i % 2 else -1; tekne(B, s * (21.4 + (i % 3) * .3), 56 + 5.2 * (i // 2), s * pi / 2 + pi / 2 * 0 + r.uniform(-.06, .06) + (0 if s > 0 else pi) * 0, .08, 5.4 + (i % 4) * .6, C[i % 6], i % 5 == 0, i % 3 == 0) if False else tekne(B, s * 21.2, 55 + 6.0 * (i // 2), pi / 2 + r.uniform(-.05, .05), .08, 4.8 + (i % 3) * .4, C[i % 6], i % 5 == 0, i % 3 == 0)
    for s in (-1, 1): [B.box('kaya', (s * (96 - 3.0 * i) + r.uniform(-1, 1), .1 + r.uniform(-.4, .4), 46 - 1.2 * i * (1 if s > 0 else .7) + r.uniform(-1.4, 1.4)), (r.uniform(1.8, 3), 2.6, r.uniform(1.8, 3)), (r.uniform(0, 1), r.uniform(0, 3), r.uniform(0, 1))) for i in range(13) for _ in range(2)]
    for i in range(330):
        a = r.uniform(0, 6.283); bz = i % 3 > 0; k = r.uniform(.9, 1.06); x, z = (10 + 76 * k * cos(a), -92 + 50 * k * math.sin(a)) if bz else (47 * (k + .03) * cos(a), 13 + 35 * (k + .03) * math.sin(a))
        if (abs(x) < 21 and z > 30) or (abs(x) < 6 and -48 < z < -14) or float(yolu(np.array(x), np.array(z))) < 3 or (not bz and k < 1.0): continue
        q = r.uniform(.7, 2.4); kayac(B, 'kayalik', x, z1(x, z) - .1, z, q, q * r.uniform(.6, 1.2), i, 8)
    return B
def yol():
    B = Builder(); yolser(B, z1, egri([p[:2] for p in PY]), 2.8, boya('#ab9d85', 'arnavut'), .06, 5); [yolser(B, z1, p, w, 'arnavut', .055 - .007 * i, 4) for i, (p, w) in enumerate(EG)]; yatay(B, 'doseme', [(-17.4, 49.6), (17.4, 49.6), (17.4, 104), (-17.4, 104)], 1.352) if False else serit(B, 'doseme', lambda t: (0, 104 - 53 * t), 0, 1, 40, 34.6, lambda x, z: z1(x, z) + .03)
    y = z1(0, -80); B.push(yercer(0, -76.4, 0, y)); [B.box('demir', (-4 + .8 * i, .55, 0), (.05, 1.1, .05)) for i in range(11)]; [B.box('demir', (0, h, 0), (8.2, .05, .05)) for h in (.35, .75, 1.1)]; B.pop(); bank(B, -3, -80.4, 0, z1(-3, -80.4)); bank(B, 3.4, -80.6, 0, z1(3.4, -80.6)); levha(B, 4.4, 72, 0, z1(4.4, 72), 'AMASRA KALESİ'); levha(B, 3.6, -47, pi * 0, z1(3.6, -47), 'BOZTEPE'); [(B.lathe('demir', [(.07, 0), (.05, 3.4), (0, 3.45)], (s * 12.6, z1(12, z), z), 8), B.box('isik-sari', (s * 12.6, z1(12, z) + 3.6, z), (.26, .34, .26))) for z in (58, 74, 98) for s in (-1, 1)]; [bank(B, s * 15.4, z, -s * pi / 2, z1(15, z) + .02) for s in (-1, 1) for z in (56, 66)]; bayrak(B, -28.6, z1(-28.6, 36.4) + 7.0, 36.6, 8, 4.2) if False else None; return B
def uzak():
    U = Builder(); suduzlem(U, 0.0)
    def yr(q):
        for _ in range(60):
            x, z = q.uniform(-300, 300), 108 + 230 * q.random() ** 1.4
            if z1(x, z) < 90 and float(kiyi(np.array(x), np.array(z))) > 9: return x, z
        return 0, 240
    kent(U, 420, 6, yr, zemin, (2, 6), .3, ('krem', 'siva', boya('#e6cda0'), boya('#dfe5e2'), boya('#e2b9a0'), 'gri')); [tekne(U, *q, .15, 9, c, False, True) for q, c in (((-70, 60, 2.2), '#2f6f8f'), ((66, 66, .4), '#a63a2f'), ((-110, -10, 1), '#e6e2d6'), ((130, -30, 2.6), '#3f7d53'))]; bayrak(U, 24, z1(24, -104) - .3, -104, 14, 7.5); return U
def model(): return {'sur': sur(), 'ev': evler(), 'ic': ic(), 'kiyi': kiyi_(), 'yol': yol(), 'uzak-kent': uzak()}
def serp(r):
    L = []; ac = lambda x, z: float(yolu(np.array(x), np.array(z))); L += [(11, -4.6, 9, 8, .9), (12, 5.6, 20, 7, .9), (14, -36, 12, 8, .9), (14, 36, 2, 7, .9), (4, -5.4, -11, 6, 1), (11, 13, -47, 7, .9)]
    for _ in range(620):
        x, z = r.uniform(-60, 82), r.uniform(-138, -46); b = float(db(x, z)); (b > 6 and ac(x, z) > 2.4 and not (abs(x) < 9 and -80 < z < -46)) and L.append((r.choice((10, 4, 5, 11, 12, 14, 7)), x, z, r.uniform(4.5, 9), r.uniform(.8, 1)))
    for _ in range(260): x, z = r.uniform(-300, 300), r.uniform(112, 420); float(kiyi(np.array(x), np.array(z))) > 12 and L.append((r.choice((4, 5, 11, 10)), x, z, r.uniform(6, 12), r.uniform(.75, .95)))
    for _ in range(3000):
        bz = r.random() < .62; x, z = (r.uniform(-50, 74), r.uniform(-130, -46)) if bz else (r.uniform(-42, 42), r.uniform(-18, 42))
        if ac(x, z) < .25 or (db(x, z) < 3 if bz else dk(x, z) < 6) or (abs(x - CX) < 7 and abs(z - CZ) < 9.5): continue
        L.append((r.choice(('ot', 'cicek', 'ot', 'kuruot', 'egrelti')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    return L
BAS = (1, z1(1, 86), 86, .0)
DURAK = [('iki-liman', 0, z1(0, 67), 67), ('cenova', 0, z1(0, 51.6), 51.6), ('aile', 5, z1(5, 52.4), 52.4), ('fatih', CX, CY, CZ + 4.6), ('iki-kale', 33, z1(33, 9), 9), ('kartal', 1.8, z1(1.8, -11.6), -11.6), ('kemere', 0, 7.5, -31), ('okuz', -1.2, 7.1, -21), ('boztepe', 0, z1(0, -78.4), -78.4)]
