"""Giresun Adası (Aretias): iskele, sur ve kule kalıntıları, Bizans katolikonu ve altındaki Helenistik temeller, şapel, mezarlar, sarnıç, doğu kıyısında Hamza Taşı.
Kaynak: docs/GIRESUN.md; alan yaklaşık 40.000 m², kıyıdan 1,6 km (Milliyet). Kalıntıların yeri, planı, yüksekliği ve kıyıya uzaklık temsilîdir. Doğu = +x, güney (kent) = +z."""
from yer_kit import *
T = boya('#a49a8a', 'moloz'); KS = boya('#b9ac96', 'kesme'); K2 = boya('#cfc3ab', 'kirectasi'); BAS = (4, .92, 82, .1); YASAK = {'koyu', 'deniz', 'su'}; W_ = (1, .88, .7); HT = boya('#4a4744', 'kayalik'); SR = (-27, -12)
ISIK = {'kilise': (2560, 40), 'ada': (2560, 26), 'yol': (1024, 26)}; GUNES = ((.5, .66, .56), 3.0, (1, .94, .84)); TAVAN = 200; ADIM = .22; LAMBA = [(SR[0], 7.0, SR[1], 90, W_, .25), (SR[0], 7.0, SR[1] + 3, 50, W_, .25)]
KI = [(-104, 6), (-92, -28), (-60, -50), (-18, -58), (28, -54), (66, -40), (92, -12), (94, 18), (70, 44), (34, 58), (2, 62), (-36, 54), (-76, 40)]; KIY = egri(KI + KI[:3])[: len(egri(KI + KI[:3])) * 13 // 15]
def kiyi(x, z):
    """Kıyıya uzaklık (karada artı)"""
    x, z = np.asarray(x, float), np.asarray(z, float); d, _ = yakinlik(np.vstack([KIY, KIY[:1]]), x, z); a = np.arctan2(z, x); A = np.arctan2(KIY[:, 1], KIY[:, 0]); R = np.hypot(KIY[:, 0], KIY[:, 1]); o = np.argsort(A); r = np.interp(a, np.r_[A[o][-1] - 2 * pi, A[o], A[o][0] + 2 * pi], np.r_[R[o][-1], R[o], R[o][0]]); return np.where(np.hypot(x, z) < r, d, -d)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = kiyi(x, z); g = fgur(x * .05, z * .05, 0, 3); h = -3.6 + 5.0 * yumusak((d + 9) / 14) + 8.2 * yumusak((d - 4) / 38) + .9 * g * yumusak((d - 5) / 10) + .7 * fgur(x * .2, z * .2, 0, 5) * yumusak((8 - np.abs(d - 2)) / 5) * (np.abs(x - 3) > 7)
    p = np.maximum(np.abs(x) / 17, np.abs(z + 2) / 13); k = yumusak((1.5 - p) / .5); h = h * (1 - k) + 9.6 * k; p2 = np.hypot((x - SR[0]) / 8, (z - SR[1] - 3) / 12); k = yumusak((1.5 - p2) / .5); h = h * (1 - k) + 9.5 * k
    k = (1 - yumusak((np.abs(x - 4) - 2.6) / 3)) * yumusak((z - 49) / 6) * (z < 62); h = np.where(k > 0, h * (1 - k) + np.minimum(h, .86) * k, h)
    kar = yumusak((z - 560) / 90); u = 7 + yumusak((z - 620) / 700) * (330 + 160 * fgur(x * .002, z * .002, 0, 5)) + 46 * np.exp(-((x + 60) ** 2 + (z - 700) ** 2) / 9000); return np.where(z > 420, h * (1 - kar) + u * kar, h)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: mahzenkes(x, z, *SR)
YOL = [([(4, 55.6), (4, 48), (-2, 36), (-2, 24), (-6, 14), (-14, 2), (-12, -1)], 2.2), ([(-14, 2), (-20, 2), (SR[0] + .4, 2.2), (SR[0], 1.4)], 1.6), ([(-2, 24), (16, 24), (34, 18), (54, 14), (72, 12), (82, 14)], 1.8), ([(34, 18), (32, 2), (20, -14), (4, -22), (-12, -30), (-30, -34), (-46, -30)], 1.6), ([(-20, 2), (-40, 4), (-60, -2), (-74, -6)], 1.6), ([(-46, -30), (-58, -18), (-60, -2)], 1.6)]; EG, yolu = yolag(YOL)
SINIR = [(6.2, 86), (1.8, 86), (1.8, 58)] + [(q[0] * .93, q[1] * .93) for q in KIY[::4][::1] if q[1] > 40 and q[0] < 0] if False else None
def _sinir():
    P = [(q[0] * .955, q[1] * .945) for q in KIY[::5]]; A = [math.atan2(b, a) for a, b in P]; i = min(range(len(P)), key=lambda k: abs(P[k][0] - 4) + (P[k][1] < 0) * 999); s = 1 if P[(i + 1) % len(P)][0] > P[i][0] else -1; Q = [P[(i + k * s) % len(P)] for k in range(1, len(P))]; return [(1.9, 86), (6.1, 86), (6.1, 56)] + Q + [(1.9, 56)]
SINIR = _sinir()
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .06, z * .06, 0, 1); d = kiyi(x, z); g = karis(linr('#4f7434'), linr('#7f9448'), n); g = karis(g, linr('#5a574f'), yumusak((9 - d + 3 * n) / 5) * .95); g = karis(g, linr('#6a655a'), yumusak((.84 - ny) / .16) * .9); g = karis(g, linr('#c4b287'), yumusak((7 - np.abs(x - 6)) / 4) * yumusak((8 - d) / 4) * (z > 40) * (z < 90)); g = np.where(z > 400, karis(linr('#3f6330'), linr('#5f7f42'), n), g); return karis(g, linr('#a99777'), yumusak((.9 + .6 * n - yolu(x, z)) / .8) * .85 * (d > 4))
ARAZI = dict(cx=0, cz=0, yari=112, R=2600, n=330, mal='cim', isik=112)
def kilise():
    B = Builder(); Y = 9.72; f = lambda *_: Y; x0, x1, za, zb = -9, 8, -8.5, 4.5; yatay(B, 'tas', [(x0, za), (x1, za), (x1, zb), (x0, zb)], Y); yatay(B, 'tas', [(x1 + 3.4 * math.sin(t), -2 + 3.4 * cos(t)) for t in np.linspace(0, pi, 15)], Y); w = .95; F = -.02
    D = [((x0, zb), (x1, zb), (1.7, 3.1), [dict(x0=11.4, x1=12.1, y0=Y + .9, y1=Y + 1.5, b='kemer')]), ((x1, za), (x0, za), (4.4, 2.0), [dict(x0=4.2, x1=5.0, y0=Y + 1.2, y1=Y + 2.4, b='kemer')]), ((x0 - .03, za - .03), (x0 - .03, -3.1), (2.2, 1.6), []), ((x0 - .03, -.9), (x0 - .03, zb + .03), (1.5, 1.3), []), ((x1 + .03, zb + .03), (x1 + .03, 1.4), (3.0, 3.4), []), ((x1 + .03, -5.4), (x1 + .03, za - .03), (3.6, 4.2), [])]
    for i, (a, b, h, O) in enumerate(D): surd(B, f, a, b, w, h, O, False, i, KS, T, 1.6, .4)
    Q = np.linspace(-.02, pi + .02, 15)
    for i, (a, b) in enumerate(zip(Q, Q[1:])): e = lambda t: (x1 + .2 + 4.2 * math.sin(t), -2 + 4.2 * cos(t)); g = lambda t: 2.6 + 1.5 * math.sin(t * 1.4 + .3); surd(B, f, e(a), e(b), .85, (g(a), g(b)), [dict(x0=.2, x1=.72, y0=Y + 1.0, y1=Y + 2.1, b='kemer')] if i == 7 and False else [], False, 30 + i, KS, T, 1.6, .06)
    for i, (x, z) in enumerate(((-3.6, -4.6), (-3.6, .6), (3.2, -4.6), (3.2, .6))): h = (1.6, .9, 2.8, 1.2)[i]; B.box(KS, (x, Y + h / 2, z), (1.05, h, 1.05)); B.box(KS, (x + .05, Y + h + .12, z), (.9, .28, .85), (.03, .2, .02))
    B.box('mermer', (x1 + .2, Y + .5, -2), (.9, 1.0, 1.3)); B.box('mermer', (x1 + .2, Y + 1.05, -2), (1.1, .12, 1.5)); [B.lathe('mermer', [(.2, 0), (.19, .9 + .3 * i), (0, .9 + .3 * i)], (x1 - 1.4, Y, -2 + s * 2.2), 16) for i, s in enumerate((-1, 1))]; yatay(B, 'cini-mozaik', [(-1.6, -3.6), (1.4, -3.6), (1.4, -.6), (-1.6, -.6)], Y + .02) if False else yatay(B, 'mermer-doseme', [(-2.4, -4.2), (2.2, -4.2), (2.2, .2), (-2.4, .2)], Y + .02)
    [B.box(m, (x, Y + .22, z), (.62, .44, .3), (0, a, 0)) for x, z, a, m in ((-7, -7, .4, KS), (-6.2, -7.4, 1.1, KS), (5.8, 3.4, .2, KS), (-7.7, 3.2, .7, KS), (.4, 3.3, -.3, KS))]
    # Helenistik temel taşları: kilisenin güneyinde açığa çıkarılmış iri bloklar
    X0, X1, ZB = -12.2, 5.6, 8.6; r = random.Random(4)
    for k in range(2):
        a = X0
        while a < X1: l = r.uniform(1.1, 1.7); B.box(K2, (a + l / 2, 9.72 + .02 + .24 * (1 - k) - .1 * 0 + (k == 0) * .22, ZB - .75 * k), (l - .03, .46 + .0 * k, .74), (0, r.uniform(-.015, .015), 0)) if r.random() < (.8 if k == 0 else .97) else None; a += l
    for i in range(6): B.box(K2, (X0 - .1, 9.86, ZB - 1.6 - i * 1.32 - .1), (.8, .5, 1.26), (0, r.uniform(-.02, .02), 0)) if i != 4 else None
    [B.lathe(K2, [(.46, 0), (.44, .75), (0, .75)], (x, z1(x, z) + .38, z), 20, (pi / 2, a, 0)) for x, z, a in ((8.4, 8.4, .5), (10.4, 7.2, 1.2))]; sutun(B, K2, 12.6, 9.6, z1(12.6, 9.6), z1(12.6, 9.6) + 1.5, .42, 'sade'); return B
def ada():
    B = Builder(); r = random.Random(7)
    for i, (P, h, m) in enumerate((([(30, 46), (12, 51)], 3.2, 0), ([(-4, 51.4), (-24, 49), (-44, 43)], (3.6, 2.4), 0), ([(-44, 43), (-66, 34), (-80, 22)], (2.4, 1.6), 0), ([(76, -14), (62, -31), (40, -42)], 2.8, 0), ([(40, -42), (18, -46.5)], (2.8, 1.4), 0), ([(-60, -39), (-78, -26)], 2.0, 0))):
        for j, (b, a) in enumerate(zip(P, P[1:])): (surd(B, z1, a, b, 1.7, h, [], False, i * 5 + j, T, T, 4, .55) if a[0] < b[0] and b[1] > 0 or a[0] > b[0] and b[1] < 0 else surd(B, z1, b, a, 1.7, h, [], False, i * 5 + j, T, T, 4, .55))
    M, L = cerceve((-4, 51.4), (12, 51)); y = z1(4, 50.6); o = dict(x0=L / 2 - 1.5, x1=L / 2 + 1.5, y0=y - .5, y1=y + 2.5, b='kemer', k=16); surd(B, z1, (-4, 51.4), (12, 51), 1.9, 4.4, [o], False, 50, KS, T, 4, .5, (y, y)); B.push(M); soveler(B, 'kesme', o, .4, .08, alt=False); B.pop()
    burcd(B, z1, 13.5, 51, 3.0, 5.6, 'kare', .1, KS, T, 6, False, 4); burcd(B, z1, -45, 42.6, 3.0, 4.6, 'yuvarlak', 0, T, T, 6, False, 5); burcd(B, z1, 40, -42, 3.2, 6.6, 'kare', .3, KS, T, 7, False, 6); burcd(B, z1, -77, 24, 2.8, 2.6, 'yuvarlak', 0, T, T, 6, False, 7)
    # şapel ve mezarlar
    x, z = 26, -7; y = max(z1(x + a, z + b) for a in (-4, 0, 4) for b in (-3, 0, 3)) + .06; f = lambda *_: y; yatay(B, 'tas', [(x - 3.6, z - 2.4), (x + 3.6, z - 2.4), (x + 3.6, z + 2.4), (x - 3.6, z + 2.4)], y); yatay(B, 'tas', [(x + 3.6 + 1.7 * math.sin(t), z + 1.7 * cos(t)) for t in np.linspace(0, pi, 11)], y)
    for i, (a, b, h, O) in enumerate((((-4, 2.9), (4, 2.9), (1.0, 2.0), []), ((4, -2.9), (-4, -2.9), (2.8, 1.6), []), ((-4.03, -2.93), (-4.03, -.65), 1.4, []), ((-4.03, .65), (-4.03, 2.93), 1.1, []))): surd(B, f, (x + a[0], z + a[1]), (x + b[0], z + b[1]), .7, h, O, False, 60 + i, KS, T, 1.4, .3)
    Q = np.linspace(0, pi, 10); [surd(B, f, (x + 3.7 + 2.35 * math.sin(a), z + 2.35 * cos(a)), (x + 3.7 + 2.35 * math.sin(b), z + 2.35 * cos(b)), .65, 1.5 + .7 * math.sin(a), [], False, 70 + i, KS, T, 1.4, .06) for i, (a, b) in enumerate(zip(Q, Q[1:]))]
    for i, (a, b) in enumerate(((16, -11.4), (18.4, -11.8), (13.4, -14.4), (17.4, -18.4), (20.4, -8.6))): y = z1(a, b); B.push(yercer(a, b, pi / 2 + .1 * (i % 3), y)); B.box('koyu', (0, .02, 0), (.6, .1, 1.7)); [B.box(T, (s * .42, .12, 0), (.2, .36, 2.1)) for s in (-1, 1)]; [B.box(T, (0, .12, s * .98), (.64, .36, .18)) for s in (-1, 1)]; (i % 2 == 0) and B.box(K2, (.3, .36, .1), (.9, .13, 1.9), (0, .12, .06)); B.pop()
    mahzen(B, SR[0], SR[1], 5.0, z1, ustm=T); [kup(B, x, z, z1(x, z) - .25 * k, 1.1, .42) for x, z, k in ((-14.6, -7, 1), (-15.8, -6.2, 1), (-15.4, -8.2, 1))]
    # Hamza Taşı
    x, z = 90, 15; [kayac(B, HT, x + a, z1(x + a, z + b) + c, z + b, q, h, i, 14) for i, (a, b, c, q, h) in enumerate(((0, 0, 1.0, 2.7, 2.3), (1.6, 1.8, .2, 1.5, 1.1), (-.8, 2.6, .1, 1.1, .7), (1.4, -2.4, .1, 1.3, .9)))]; [kayac(B, 'cakil', x - 2.2 + .4 * i, z1(x - 2.2 + .4 * i, z - 3.4) + .1, z - 3.4 + .2 * (i % 2), .16, .1, i, 6) for i in range(7)]
    for i in range(210):
        q = KIY[r.randrange(len(KIY))]; k = r.uniform(.93, 1.05); x, z = q[0] * k + r.uniform(-2, 2), q[1] * k + r.uniform(-2, 2); (abs(x - 4) > 9 or z < 0) and math.hypot(x - 90, z - 15) > 6 and float(yolu(np.array(x), np.array(z))) > 1.8 and kayac(B, 'kayalik' if i % 3 else HT, x, z1(x, z) + .1, z, r.uniform(.5, 1.9), None, i, 8)
    return B
def yol():
    B = Builder(); [yolser(B, z1, p, w, boya('#b3a07d', 'kum'), .055 - .006 * i, 4) for i, (p, w) in enumerate(EG)]; Y = .9
    B.box('koyuahsap', (4, Y - .09, 71.7), (3.4, .05, 29.4)); [B.box('ahsap', (4, Y - .05, 57.2 + .3 * i), (3.6, .09, .27)) for i in range(97)]; [B.box('koyuahsap', (4 + s * 1.5, Y - .2, 71.7), (.2, .22, 29)) for s in (-1, 1)]; [B.lathe('koyuahsap', [(.15, -4), (.14, 1.4 if i % 2 == 0 else .6), (0, 1.45 if i % 2 == 0 else .6)], (4 + s * 1.72, .4, 59 + 3.4 * i), 10) for i in range(9) for s in (-1, 1)]; [B.tube('bez', [(4 + s * 1.72, 1.7, 59 + 6.8 * i), (4 + s * 1.72, 1.45, 62.4 + 6.8 * i), (4 + s * 1.72, 1.7, 65.8 + 6.8 * i)], .03, 5) for i in range(4) for s in (-1, 1)]
    basamak(B, (4, 55.6, z1(4, 55.6)), (4, 57.3, .9), 3.0, 'tas', .17, 1, False) if z1(4, 55.6) > .95 else None; B.box('tas', (4, .4, 56.6), (3.6, 1.0, 1.6)); tekne(B, 8.2, 76, .1 + pi / 2, .08, 8.5, '#2f6f8f', False, True); tekne(B, -.2, 70, -pi / 2, .06, 5.2, '#a63a2f'); tekne(B, 11.5, 66, .4, .06, 5, '#d9b23a')
    levha(B, 6.6, 47, .2, z1(6.6, 47), 'GİRESUN ADASI|Aretias'); bank(B, -72, -10, pi / 2 + pi, z1(-72, -10)); bank(B, -44, -33, pi, z1(-44, -33)); return B
def gemi(U, x, z, yaw):
    """Argonotlar anlatısı için uzakta duran kürekli yelkenli (temsilî)"""
    U.push(yercer(x, z, yaw, 1.0) @ np.diag([1, 3.4, 1, 1])); tekne(U, 0, 0, 0, 0, 26, '#5a3b22'); U.pop(); U.push(yercer(x, z, yaw, 1.6)); U.lathe('koyuahsap', [(.22, 0), (.14, 12)], (0, 0, 0), 10); U.tube('koyuahsap', [(0, 10.6, -6), (0, 10.6, 6)], .12, 8)
    for i in range(10):
        for j in range(6): P = lambda a, b: (1.6 * math.sin(pi * a) * (1 - .45 * b) + .1, 10.4 - 7 * (1 - b), -5.6 + 11.2 * a); a, b = i / 10, j / 6; [U.face(boya('#c9573f', 'bez') if i % 2 else 'bez', [P(a, b), P(a + .1, b), P(a + .1, b + 1 / 6), P(a, b + 1 / 6)], toward=V(s * 99, 6, 0)) for s in (-1, 1)]
    [U.tube('ahsap', [(-7 + 1.5 * k, .6, s * 3.0), (-7.8 + 1.5 * k, -.3, s * 7.4)], .06, 5) for k in range(9) for s in (-1, 1)]; U.pop()
def uzak():
    U = Builder(); suduzlem(U, 0.0); kent(U, 300, 8, lambda q: (lambda x, z: (x, z) if z1(x, z) < 120 else None)(q.uniform(-620, 640), 600 + 330 * q.random() ** 1.5), zemin, (2, 8), .8); f = lambda x, z: z1(x, z)
    for i in range(9): a0, a1 = i / 9 * 6.28, (i + 1) / 9 * 6.28; surd(U, f, (-60 + 44 * cos(a1), 700 + 34 * math.sin(a1)), (-60 + 44 * cos(a0), 700 + 34 * math.sin(a0)), 3, 7, [], True, i, 'moloz', 'moloz', 8)
    gemi(U, 178, -64, 2.5); [tekne(U, *q, .2, 9, c, False, True) for q, c in (((-140, 160, .4), '#2f6f8f'), ((120, 240, 2), '#a63a2f'))]; return U
def model(): return {'kilise': kilise(), 'ada': ada(), 'yol': yol(), 'uzak-kent': uzak()}
def bos(x, z): return (abs(x) < 15 and -13 < z < 11) or (abs(x - 26) < 6.5 and abs(z + 7) < 4.4) or (12 < x < 22 and -20 < z < -7) or (abs(x - SR[0]) < 3.4 and -18 < z < 1) or math.hypot(x - 90, z - 15) < 8
def serp(r):
    L = []; ac = lambda x, z: float(yolu(np.array(x), np.array(z))); q = 0
    while q < 230:
        x, z = r.uniform(-100, 92), r.uniform(-56, 60); d = float(kiyi(x, z)); q += 1
        if d < 12 or bos(x, z) or ac(x, z) < 2.0: continue
        L.append((r.choice((4, 5, 11, 12, 11, 5)), x, z, r.uniform(5.5, 10.5), r.uniform(.8, 1)))
    for _ in range(4200):
        x, z = r.uniform(-104, 94), r.uniform(-58, 62); d = float(kiyi(x, z))
        if d < 8 or (bos(x, z) and not (11 < abs(x) < 15)) or ac(x, z) < .2: continue
        t = r.random(); L.append((7 if t < .04 else r.choice(('ot', 'egrelti', 'cicek', 'ot', 'egrelti')), x, z, r.uniform(.8, 1.7) if t < .04 else r.uniform(.25, .65), r.uniform(.82, 1.05)))
    return L
DURAK = [('ada', 1, z1(1, 44), 44), ('temel', -5, z1(-5, 11.4), 11.4), ('kilise', -5.6, 9.72, -1.6), ('sarnic', SR[0], 6.05, SR[1] + 4.6), ('sapel', 21, z1(21, -4.4), -4.4), ('hamza', 83, z1(83, 14), 14), ('argonot', 35, z1(35, 5), 5), ('amazon', -42, z1(-42, -30), -30)]
