"""Tios / Tieion (Zonguldak, Filyos): denize bakan akropol, sur ve kule, tapınak terası, kripta, sarnıç, kıyıdaki tiyatro, hamam ve anıtsal çeşme, su kemeri, nekropol, batık liman, Filyos Çayı'nın ağzı.
Kaynak: docs/TIOS.md. Yerleşim, uzaklıklar ve yapıların biçimi temsilîdir; kriptanın bilgisi tek bir habere dayanır. Kuzey (deniz) = -z, doğu (çay) = +x."""
from yer_kit import *
T = boya('#b9a88c', 'moloz'); KS = boya('#c9bfa9', 'kesme'); K2 = boya('#c4baa6', 'kirectasi'); W_ = (1, .88, .7); YS = 21.0; YASAK = {'koyu', 'deniz', 'su'}
HX, HZ = -16, -28; KR = (1, -37); SR = (-32, -30); TY = (47, -10); TYA = (pi / 2, 7.5, 12); BAS = (40, 0, 70, .25)
PY = [(24, 12, 3.4), (10, 13, 6.2), (-10, 12, 10.2), (-32, 7, 14.8), (-45, -3, 17.6), (-49.5, -14, 19.4), (-50, -24, 20.7), (-46.5, -29.4, 21.0), (-41, -29.6, 21.0), (-36.4, -27, 21.0), (-35, -20, 21.0)]; YP = egri([p[:2] for p in PY]); YT = np.r_[0, np.cumsum(np.hypot(*np.diff(YP, axis=0).T))]; YT /= YT[-1]; YY = egri([(i, p[2]) for i, p in enumerate(PY)])[:, 1]
NEH = egri([(132, -160), (130, -60), (126, 0), (134, 60), (160, 130), (240, 240), (420, 420)])
IC = [([(44, 84), (40, 70), (36, 54), (30, 38), (26, 24), (24, 12)], 3.4), ([(24, 12), (36, 12), (50, 10), (61, 3), (63, -5), (60.5, -10), (55.6, -10)], 2.0), ([(-35, -20), (-31, -15.6), (-24, -17), (-14, -21), (-6, -23), (1, -24.4)], 1.8), ([(26, 24), (8, 25), (-20, 26), (-44, 20), (-60, 6), (-66, -14)], 2.0), ([(36, 54), (52, 46), (66, 36), (74, 30)], 2.0), ([(30, 38), (21, 42)], 2.0), ([(-24, -17), (-26, -30), (-24, -41), (-18, -46)], 1.4), ([(63, -5), (67, -18), (80, -30)], 1.8)]; EG, icy = yolag(IC)
SINIR = [(48, 88), (30, 88), (22, 52), (2, 52), (-4, 30), (-40, 32), (-66, 22), (-76, -16), (-66, -26), (-56, -31), (-50, -35), (-41, -35), (-37, -45), (-24, -51), (-4, -51), (8, -42), (9, -18), (24, -2), (32, -26), (52, -30), (86, -36), (92, -20), (78, -4), (66, 12), (88, 26), (84, 44), (60, 52)]
ISIK = {'akropol': (2560, 30), 'kent': (3072, 28), 'kiyi': (1536, 22), 'yol': (1024, 22)}; GUNES = ((.46, .64, .6), 3.0, (1, .94, .84)); TAVAN = 240; ADIM = .22
LAMBA = [(KR[0], 18.9, KR[1], 90, W_, .25), (KR[0], 18.9, KR[1] + 3, 50, W_, .25), (SR[0], 18.9, SR[1], 90, W_, .25), (SR[0], 18.9, SR[1] + 3, 50, W_, .25)]
kiyi = lambda x, z: z - np.interp(x, [-300, -110, -84, -62, -50, -44, 6, 20, 34, 100, 300], [-60, -52, -40, -24, -30, -58, -62, -52, -42, -46, -60]) + 2.2 * np.sin(x * .11)
el = lambda x, z: np.hypot((x - HX) / 27, (z - HZ) / 24)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = kiyi(x, z); g = fgur(x * .06, z * .06, 0, 7); h = -4.5 + 7.3 * yumusak((d + 8) / 20) + .5 * fgur(x * .03, z * .03, 0, 3) * yumusak((d - 10) / 20) + .012 * np.maximum(0, z)
    e = el(x, z); m = (e - 1) * np.where(e > 0, np.hypot(x - HX, z - HZ) / np.maximum(e, 1e-6), 1); k = np.clip(m / (19 + 4 * g), 0, 1); k = k * k * (3 - 2 * k) * .5 + k * .5; tp = YS + .5 * fgur(x * .08, z * .08, 0, 4) * (m < 0); kay = (2.2 * np.abs(fgur(x * .13, z * .13, 0, 3)) + 1.0 * fgur(x * .3, z * .3, 0, 5) - .8) * np.sin(pi * k); h = h * k + tp * (1 - k) + kay
    q, R, v = caveah(x, z, TY[0], TY[1], *TYA); Rn = TYA[1] + 1 + TYA[2] * .74; ic = (v < .3) & (R < Rn + 1); h = np.where(ic, 3.0 + q - .5 * (R > TYA[1] + 1.05), np.where((v >= .3) & (v < 13) & (R < 17), 3.0, h)); a = yumusak((Rn + 9 - R) / 8) * (v < .3) * (R >= Rn + 1); h = np.maximum(h, a * (3.0 + .9 + TYA[2] * .41 - .5) + (1 - a) * h)
    d2, _ = yakinlik(NEH, x, z); r = np.hypot(x, z); dag = yumusak((r - 240) / 600) * yumusak((z + 40) / 200) * (150 + 130 * fgur(x * .003, z * .003, 0, 6)); h = h + dag * yumusak((d2 - 60) / 200); h = h - (h + 4.6) * yumusak((23 - d2) / 9)
    d3, t = yakinlik(YP, x, z); y = np.interp(t, YT, YY); w = yumusak((3.6 - d3) / 2.0) * (m > -3); return h * (1 - w) + y * w
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: mahzenkes(x, z, *KR) | mahzenkes(x, z, *SR)
def yolu(x, z): return np.minimum(yakinlik(YP, x, z)[0] - 1.4, icy(x, z))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); g = karis(linr('#5d7a37'), linr('#8c9850'), n); g = karis(g, linr('#a08c6c'), yumusak((.82 - ny) / .16) * .92); g = karis(g, linr('#d2bd8f'), yumusak((2.3 - y) / 1.1) * (ny > .8)); g = karis(g, linr('#4f7036'), yumusak((np.hypot(x, z) - 180) / 260) * .75); return karis(g, linr('#b5a27e'), yumusak((1 + .6 * n - yolu(x, z)) / .9) * .85)
ARAZI = dict(cx=0, cz=6, yari=100, R=2600, n=320, mal='cim', isik=100)
def akropol():
    B = Builder(); r = random.Random(5); P = [(HX + 27.5 * cos(a), HZ + 23.6 * math.sin(a)) for a in np.radians((168, 146, 122, 98, 74, 50, 26, 2, -24, -50, -78, -106, -134, -160))]
    for i, (a, b) in enumerate(zip(P, P[1:])): deniz = i >= 8; surd(B, z1, b, a, 1.7, (1.0, 1.0) if 9 <= i <= 11 else (4.6 - .3 * (i % 3), 3.6), [], i < 6, i, T, T, 8, .15 if 9 <= i <= 11 else .5)
    G0, G1 = P[-1], P[0]; M, L = cerceve(G0, G1); y = 21.0; o = dict(x0=L / 2 - 1.3, x1=L / 2 + 1.3, y0=y - .5, y1=y + 2.6, b='kemer', k=16); surd(B, z1, G0, G1, 2.4, 5.8, [o], True, 40, KS, T, 7, .15, (y, y)); B.push(M); soveler(B, 'kesme', o, .4, .08, alt=False); B.pop()
    for i, (h, t) in {0: (7.5, 'kare'), 2: (6.2, 'yuvarlak'), 4: (6.2, 'kare'), 6: (6.4, 'yuvarlak'), 8: (5.6, 'kare'), 12: (6.8, 'yuvarlak'), 13: (7.5, 'kare')}.items(): burcd(B, z1, *P[i], 2.7, h, t, math.atan2(P[i][0] - HX, P[i][1] - HZ), KS if t == 'kare' else T, T, 10, True, i, YS)
    # tapınak terası: basamaklı podyum, sütunlar, devrik tamburlar
    x, z = 3 - 9, -29.0; x0, x1, za, zb = -23.0, -4.0, -34.2, -26.4; zz = YS + .1
    for k in range(3): e = .42 * (2 - k); B.box(K2, ((x0 + x1) / 2, zz + .02 + .15 + .3 * k - .2, (za + zb) / 2), (x1 - x0 + 2 * e, .3 + .4 * (k == 0), zb - za + 2 * e))
    yt = zz + .02 + .15 + .6 - .2 + .15; [sutun(B, K2, x0 + 1 + i * 2.43, q, yt, yt + h, .42, 'dor' if h > 4 else 'sade', False, 20) for i, q, h in ((0, zb - .8, 5.2), (1, zb - .8, 5.2), (2, zb - .8, 2.2), (4, zb - .8, 1.1), (7, zb - .8, 3.4), (0, za + .8, 5.2), (3, za + .8, 1.4), (6, za + .8, .8), (7, za + .8, 2.6))]; B.box(K2, (x0 + 2.2, yt + 5.45, zb - .8), (3.5, .55, .8)); [B.lathe(K2, [(.42, 0), (.42, .9), (0, .9)], (a, z1(a, b) + .4, b), 18, (pi / 2, q, 0)) for a, b, q in ((6.0, -33, .4), (6.6, -30.4, .9), (-14.6, -38.6, 1.3))]
    mahzen(B, KR[0], KR[1], 16.55, z1, ustm=KS, su=False, ic=KS, ton=KS); x, z = KR; B.box(K2, (x, 16.95, z - 3.1), (1.5, .8, .7)); [B.lathe('seramik', [(.05, 0), (.13, .05), (.16, .12), (0, .12)], (x + a, 17.35, z - 3.1 + b), 14) for a, b in ((-.5, .1), (-.15, -.1), (.2, .12))]; [B.lathe('seramik', [(.09, 0), (.11, .1), (.05, .3), (.08, .4), (0, .4)], (x + a, 16.55, z + b), 12) for a, b in ((-1.7, -3.2), (-1.4, -3.6), (1.6, -3.4))]
    mahzen(B, SR[0], SR[1], 16.55, z1, ustm=T); [B.box('kesme', (a, z1(a, b) + .15, b), (r.uniform(.5, 1), .5, r.uniform(.4, .7)), (0, r.uniform(0, 3), 0)) for a, b in ((-27, -38), (-20, -41), (-12, -47), (4, -20), (-1, -21), (-36, -19), (-20, -12))]; return B
def kent_():
    B = Builder(); r = random.Random(8); cavea(B, TY[0], TY[1], TYA[0], 3.0, TYA[1], TYA[2], merd=5, tohum=4, sm=K2, zm=boya('#cbc3b3', 'mermer-doseme'), yik=.75); f3 = lambda *_: 3.0
    B.push(yercer(TY[0], TY[1], TYA[0], 3.0)); [iritas(B, KS, a, b, h, 1.0, i, 0, 3, 1.1, .3) for i, (a, b, h) in enumerate((((-9, 6.5), (-3, 6.5), 1.6), ((3, 6.5), (9, 6.5), 1.2), ((-9, 11.5), (-1.4, 11.5), 2.4), ((1.4, 11.5), (9, 11.5), 1.9)))]; [sutun(B, 'mermer', a, 5.2, .0, h, .28, 'korint' if h > 3 else 'sade') for a, h in ((-7.5, 3.8), (-5, 1.2), (4.6, 3.8), (7.2, 2))]
    B.box('mermer', (4.6, .45, 2.0), (.8, .9, .8)); heykel(B, 'mermer', (4.6, .9, 2.0), pi, ayakta(kol=((-.32, .95, .1), (.36, 1.0, .16)), kumas=True, bas=False)) if False else None; B.lathe('mermer', [(.3, .9), (.33, 1.3), (.27, 1.7), (.36, 2.1), (.2, 2.28), (0, 2.3)], (4.6, 0, 2.0), 18); B.pop()
    # hamam: tuğla kuşaklı duvarlar, yarım tonoz, külhan sütuncukları
    x, z = 12, 42; y = max(z1(x + a, z + b) for a in (-8, 0, 8) for b in (-6, 0, 6)) + .06; f = lambda *_: y; yatay(B, 'mermer-doseme', [(x - 8, z - 6), (x + 8, z - 6), (x + 8, z + 6), (x - 8, z + 6)], y); TG = boya('#c08a68', 'tugla')
    for i, (a, b, h, O) in enumerate((((8.6, -6.6), (-8.6, -6.6), (6.4, 4.4), [dict(x0=4, x1=6, y0=y + 1.2, y1=y + 2.6, b='kemer'), dict(x0=11, x1=13, y0=y + 1.2, y1=y + 2.6, b='kemer')]), ((-8.63, -6.63), (-8.63, 6.63), (5, 3), []), ((-8.6, 6.6), (0, 6.6), (3, 1.2), []), ((3, 6.6), (8.6, 6.6), (1.4, 3.8), []), ((8.63, 6.63), (8.63, 1.4), (3.8, 2.6), []), ((8.63, -1.4), (8.63, -6.63), (3.4, 6), []))): surd(B, f, (x + a[0], z + a[1]), (x + b[0], z + b[1]), .9, h, O, False, 80 + i, T, TG, 1.2, .45)
    for i in range(6): a0, a1 = i / 12 * pi, (i + 1) / 12 * pi; q = lambda t, R: (x - 7.6 + 3.4 - R * cos(t), y + 3.2 + R * math.sin(t)); [B.face(TG if R < 3.6 else T, [(*q(a0, R), z - 5.7), (*q(a1, R), z - 5.7), (*q(a1, R), z - 1.6 + .5 * math.sin(i * 2)), (*q(a0, R), z - 1.6 + .5 * math.sin(i * 2 + 1))], toward=V(x - 4.2, y + 3.2 + (0 if R < 3.6 else 99), z - 3), smooth=True) for R in (3.4, 3.8)]
    B.box(T, (x - 7.85, y + 1.6, z - 3.7), (.62, 3.24, 4.2)); B.box(T, (x - 6.3, y + 1.65, z - 5.75), (3.6, 3.3, .3)); B.box(TG, (x - 5.9, y + 3.95, z - 5.75), (4.2, 1.4, .3))   # tonozun oturduğu duvar
    [B.lathe(TG, [(.12, 0), (.12, .7 * k), (0, .7 * k)], (x - 1 + i * .75, y, z - 4.6 + j * .75), 10) for i in range(10) for j in range(4) for k in (1 if r.random() < .7 else .45,)]; [B.box(TG, (x - .6 + i * .75, y + .75, z - 4.2 + j * .75), (.8, .07, .8)) for i, j in ((0, 0), (1, 0), (0, 1), (2, 0), (4, 2), (5, 2), (5, 1))]
    # nymphaeum: nişli çeşme duvarı ve havuzu, sokağa bakar
    B.push(yercer(37.5, 26, -pi / 2 - .12, z1(35, 26) + .02)); L = 12; hh = lambda q: 4.6 + .3 * math.sin(q * 1.3) + 1.1 * math.exp(-((q - 6) / 1.9) ** 4); O = [dict(x0=L * k - .9 - .0, x1=L * k + .9, y0=.9, y1=2.9, b='kemer', k=14) for k in (.2, .5, .8)]; B.push(tr(-L / 2, 0, 0)); duvar(B, KS, L, -1, hh, O, adim=.5); [soveler(B, 'mermer', o, .24, .07) for o in O]; [apsis(B, K2, (o['x0'] + o['x1']) / 2, .9, 2.9, .9) for o in O]; B.push(tr(L, 0, -1.6) @ ry(pi)); duvar(B, T, L, -1, lambda q: hh(L - q), adim=.5); B.pop()
    for i in range(24): a, b = L * i / 24, L * (i + 1) / 24; B.face(T, [(a, hh(a), 0), (b, hh(b), 0), (b, hh(b), -1.6), (a, hh(a), -1.6)], toward=V(a, 99, 0))
    [B.face(KS, [(q, -1, 0), (q, -1, -1.6), (q, 5, -1.6), (q, 5, 0)] if False else [(q, -1, 0), (q, -1, -1.6), (q, hh(q), -1.6), (q, hh(q), 0)], toward=V(q + s * 99, 0, 0)) for q, s in ((0, -1), (L, 1))]; B.pop()
    [sutun(B, 'mermer', a, 1.0, .5, .5 + h, .2, 'korint' if h > 2.5 else 'sade') for a, h in ((-5.4, 3.0), (-1.8, 3.0), (1.8, 1.3), (5.4, 3.0))]; [B.box('kesme', (a, .25, b), (c, .9, d)) for a, b, c, d in ((0, 3.2, 11.6, .4), (-5.6, 1.9, .4, 2.4), (5.6, 1.9, .4, 2.4))]; B.box('kesme', (0, .2, .9), (11.2, .6, .9)); yatay(B, 'su', [(-5.4, 1.35), (5.4, 1.35), (5.4, 3.0), (-5.4, 3.0)], .42); B.pop()
    # taş döşeli sokak ve sütunları
    serit(B, 'doseme', lambda t: EG[0][0][int(t * (len(EG[0][0]) - 1))], .25, 1, 40, 5.4, lambda a, b: z1(a, b) + .04); Q = EG[0][0]
    for i in range(int(len(Q) * .28), len(Q) - 8, 7):
        p, q = Q[i], Q[i + 1]; d = (q - p) / np.hypot(*(q - p)); n = np.array([-d[1], d[0]])
        for s in (-1, 1):
            c = p + n * s * 3.6
            if (s > 0 and 20 < c[1] < 33) or float(icy(np.array(c[0]), np.array(c[1]))) < 1.0 and False or (s < 0 and 36 < c[1] < 43): continue
            h = r.choice((.6, 1.2, 3.4, 3.4, 2.0)); sutun(B, 'mermer', c[0], c[1], z1(*c) - .05, z1(*c) + h, .24, 'korint' if h > 3 else 'sade')
    for i in range(11):                                                                        # su kemeri
        a = np.array([-58.0, 44]) + np.array([7.2, 1.0]) * i; g = z1(*a); B.push(yercer(a[0], a[1], -math.atan2(1.0, 7.2), 0)); H = 11.5
        if i not in (4, 10): kemer(B, T, -2.45, 2.45, g - 1.5, H - 3.4, 1.7, b='kemer', et=.8, ic=TG); [B.box(KS, (s * 2.7, H - 3.45, 0), (.8, .22, 1.9)) for s in (-1, 1)]
        for s in (-1, 1): h = H - 2.6 if i not in (4, 10) else r.uniform(3, 6); B.box(T, (s * 3.05, (g - 1.5 + h) / 2, 0), (1.15, h - g + 1.5, 1.72))
        if i not in (4, 10): B.box(T, (0, H + .15, 0), (7.26, .7, 1.7)); [B.box(KS, (0, H + .75, s * .65), (7.26, .5, .35)) for s in (-1, 1)]
        B.pop()
    # nekropol
    for i, (a, b, w, k, q) in enumerate(((74, 36, .3, 1, .12), (79, 33, -.2, 0, 0), (76, 26, 1.2, 1, 0), (82, 28, .5, 1, .2), (70, 40, .1, 0, 0), (83, 38, 1.4, 1, 0))): lahit(B, a, b, w, z1(a, b) - .1, mat=K2 if i % 2 else 'mermer', kapak=bool(k), kay=q)
    for i, (a, b) in enumerate(((68, 31), (70, 27.5), (78, 41), (85, 33), (73, 43), (80, 23))): h = 1.0 + .12 * (i * 3 % 5); B.push(yercer(a, b, .3 + .5 * (i % 3), z1(a, b)) @ rx(-.05 - .03 * (i % 3))); kesit(B, 'mermer', [(-.34, -.4), (.34, -.4), (.34, h), (0, h + .3), (-.34, h)], -.09, .09); [B.box(boya('#8d8676', 'mermer'), (0, h * .75 - .12 * k, .093), (.44 - .06 * (k % 2), .03, .01)) for k in range(4)]; B.pop()
    return B
def kiyi_():
    B = Builder(); r = random.Random(6)
    for i in range(46): t = i / 45; a, b = -66 - 34 * t + r.uniform(-1.4, 1.4), -30 - 52 * t + 14 * t * t + r.uniform(-1.4, 1.4); y = 1.1 - 2.0 * t + r.uniform(-.3, .3); B.box(KS, (a, y - .5, b), (r.uniform(1.4, 2.4), 1.7, r.uniform(1.1, 1.8)), (r.uniform(-.12, .12), r.uniform(-.4, .4) + .9, r.uniform(-.12, .12)))
    for i in range(12): a, b = -58 + i * .9, -33 - i * 2.2; B.box(KS, (a, .1 - .13 * i, b), (1.5, 1.4, 2.0), (r.uniform(-.1, .1), .4, r.uniform(-.1, .1)))
    [tekne(B, *q) for q in ((-72, -29, .6, .06, 6, '#2f6f8f', True), (-80, -33, 2.4, .06, 5, '#a63a2f'), (-61, -19.4, 1.9, .95, 4.6, '#d9b23a'), (-110, -90, 1, .06, 8, '#3f7d53', False, True), (40, -92, .2, .06, 7, '#2f6f8f', False, True))]; [B.lathe('ahsap', [(.14, -2), (.13, 1.0), (0, 1.05)], (a, 0, b), 8) for a, b in ((-70, -25), (-74, -26.5))]
    for i in range(130):                                                                       # yar dibi kayaları
        a = r.uniform(-52, 32); b = float(np.interp(a, [-50, -44, 6, 20, 34], [-30, -58, -62, -52, -42])) + r.uniform(-6, 7); q = r.uniform(.6, 2.2); (z1(a, b) < 6) and kayac(B, 'kayalik', a, z1(a, b) + .1, b, q, q * r.uniform(.6, 1.1), i, 8)
    for i in range(90):
        a = r.uniform(0, 6.283); R = r.uniform(1.2, 1.7); x, z = HX + 27 * R * cos(a), HZ + 24 * R * math.sin(a); (float(yolu(np.array(x), np.array(z))) > 3 and z1(x, z) > 4 and math.hypot(x - TY[0], z - TY[1]) > 20) and kayac(B, 'kayalik', x, z1(x, z) - .4, z, r.uniform(.8, 2), None, i, 8)
    return B
def yol():
    B = Builder(); yolser(B, z1, egri([p[:2] for p in PY]), 2.6, boya('#a99a80', 'arnavut'), .06, 6); TS = EG[0][0][len(EG[0][0]) // 4:]
    for i, (p, w) in enumerate(EG):   # toprak yollar taş sokağın kenarında biter, üstüne binmez
        if not i: continue
        k = yakinlik(TS, p[:, 0], p[:, 1])[0] > 2.45; b = [j for j in range(len(p)) if k[j] and not (j and k[j - 1])]
        for j in b: e = next((q for q in range(j, len(p)) if not k[q]), len(p)); e - j > 1 and yolser(B, z1, p[j:e], w, boya('#b9a987', 'kum'), .05 - .005 * i, 4)
    for i in range(4, len(YP) - 62, 6): p, q = YP[i], YP[i + 6]; d = q - p; n = np.array([d[1], -d[0]]) / np.hypot(*d); s = 1 if np.dot(n, p - np.array([HX, HZ])) > 0 else -1; a, b = p + n * s * 1.9, q + n * s * 1.9; parapet(B, tuple(a), tuple(b), z1(*(p + n * s * 1.2)) - .3, z1(*(q + n * s * 1.2)) - .3, .35, 1.3, T)
    levha(B, 45, 66, -.2, z1(45, 66), 'TİOS|Filyos'); bank(B, -12, -48.4, pi, z1(-12, -48.4)); bank(B, 80, -32, pi, z1(80, -32)); return B
def uzak():
    U = Builder(); suduzlem(U, 0.0); dn = lambda x, z: float(yakinlik(NEH, np.array(x), np.array(z))[0])
    def yr(q):
        for _ in range(60):
            x, z = q.uniform(-260, 320), q.uniform(100, 380)
            if dn(x, z) > 40 and z1(x, z) < 26: return x, z
        return 0, 300
    kent(U, 260, 6, yr, zemin, (1, 5), .3); serit(U, 'su', lambda t: NEH[int(t * (len(NEH) - 1))], .1, 1, 60, 40, .05); return U
def model(): return {'akropol': akropol(), 'kent': kent_(), 'kiyi': kiyi_(), 'yol': yol(), 'uzak-kent': uzak()}
def serp(r):
    L = []; ac = lambda x, z: float(yolu(np.array(x), np.array(z))); TYu = lambda x, z: math.hypot(x - TY[0], z - TY[1]) < 19 or (abs(x - 12) < 10 and abs(z - 42) < 8) or (abs(x - 37) < 4 and abs(z - 26) < 7.5) or el(x, z) < 1.02 and (abs(x + 11) < 14 and -46 < z < -25 or abs(x + 32) < 3 and -36 < z < -17)
    for _ in range(420):
        x, z = r.uniform(-120, 118), r.uniform(-20, 125); e = float(el(x, z))
        if ac(x, z) > 3.4 and z1(x, z) > 2.3 and not TYu(x, z) and e > 1.75 and not (abs(z - 47) < 6 and x < 30) and math.hypot(x - 77, z - 33) > 13 and float(yakinlik(NEH, np.array(x), np.array(z))[0]) > 26: L.append((r.choice((4, 5, 11, 12, 10, 14, 7)), x, z, r.uniform(5, 11), r.uniform(.82, 1)))
    for _ in range(3600):
        x, z = r.uniform(-90, 96), r.uniform(-52, 90)
        if ac(x, z) < .3 or z1(x, z) < 2.4 or TYu(x, z): continue
        e = float(el(x, z)); (1.0 < e < 1.06) or L.append((r.choice(('ot', 'cicek', 'kuruot', 'ot', 'egrelti')) if r.random() < .94 else 7, x, z, r.uniform(.25, .6), r.uniform(.85, 1.08)))
    return [(k, x, z, r.uniform(.8, 1.6) if k == 7 and h < 1 else h, t) for k, x, z, h, t in L]
BAS = (40, z1(40, 70), 70, .25)
DURAK = [('koloni', 30, z1(30, 46), 46), ('hamam', 22.4, z1(22.4, 42), 42), ('nymph', 30, z1(30, 26.4), 26.4), ('tiyatro', 56, z1(56, -10), -10), ('sur', -47.5, z1(-47.5, -28.2), -28.2), ('sarnic', -32, 17.6, -25.4), ('kripta', 1, 17.6, -32.4), ('liman', -65, z1(-65, -13), -13), ('nehir', 79, z1(79, -29), -29), ('nekropol', 73, z1(73, 31), 31), ('kemer', -25, z1(-25, 31), 31)]
