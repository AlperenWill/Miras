"""Varda Köprüsü (Adana, Karaisalı, Hacıkırı): 11 gözlü taş demiryolu viyadüğü, seyir terası, vadiye inen patika, geçici köprünün ayakları.
Kaynak: docs/YENILEME-AKDENIZ.md. Uzunluk 172 m, yükseklik 98-99 m, gözler 6 + 3x12 + 3x30 + 4x10 m, kurp yarıçapı 1200 m (yayınlardan). Vadi biçimi, patika ve teras yaklaşıktır. Köprü x boyunca, vadi z boyunca; y=0 dere yatağı."""
from akd_kit import *
YASAK = {'koyu', 'su', 'cam'}; TS = boya('#cfc2a4', 'kesme'); TK = boya('#ddd2b8', 'kesme'); KX = boya('#d8c9b0', 'kayalik'); KY = boya('#efe6d6', 'kaya'); RAY = boya('#6b5a4c', 'demir'); YSL = boya('#3f5a4a', 'demir'); BL = boya('#a59c8e', 'cakil'); BTN = boya('#cfcabf', 'siva')
RK = 98.0; W = 5.6   # ray altı kotu, tabliye genişliği
AY = [-86, -80, -68, -56, -44, -14, 16, 46, 56, 66, 76, 86]   # ayak eksenleri: 6, 3x12, 3x30, 4x10
AC, ACY = [1.6, 2.2, 2.2, 2.2, 6.0, 4.6, 4.6, 6.0, 2.0, 2.0, 2.0, 2.0], []
BAS = (57, 86.1, 116, 0)
SINIR = [(66, 126), (46, 126), (28, 72), (0, 70), (-14, 40), (-14, 8), (-8, -14), (14, -20), (16, -76), (68, -76), (72, -20), (71, 60)]
ISIK = {'kopru': (4096, 10), 'raylar': (3072, 18), 'yar': (3072, 10), 'patika': (3072, 24), 'teras': (3072, 34), 'gecici': (2048, 20)}; GUNES = ((.28, .62, .74), 3.1, (1, .955, .86)); LAMBA = []; TAVAN = 320; ADIM = .24
def yolk(x, z):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
def dere(z): return -4 + 7 * np.sin((z - 20) / 95) - 4 * np.sin((z - 20) / 41)
PR = ([0, 5, 12, 22, 34, 46, 60, 86, 130, 220, 420], [-.6, .4, 5, 24, 48, 69, 80, 95, 104, 128, 190])   # vadi yarı kesiti: dereden uzaklık → kot
def dogal(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); u = x - dere(z); r = np.hypot(x, z); g = fgur(x * .02, z * .02, 0, 1); a = np.abs(u) * (1 + .16 * g * np.clip(np.abs(u) / 20, 0, 1)) * np.where(u < 0, 1.02, 1)
    h = np.interp(a, *PR); h = h * (1 + .1 * fgur(x * .009, z * .009, 0, 3) * np.clip(np.abs(z) / 120, 0, 1)) + (1.5 * fgur(x * .06, z * .06, 0, 4) + .5 * fgur(x * .2, z * .2, 0, 5)) * np.clip(np.abs(u) / 14 - .4, 0, 1)
    h = h + yumusak((r - 150) / 500) * 60 * fgur(x * .006, z * .006, 0, 8) + yumusak((r - 500) / 1400) * 420 * (.6 + 1.0 * fgur(x * .0012, z * .0012, 0, 21))
    # demiryolu yarması ve dolgusu: iki yakada hat düz gider
    e = np.abs(z - (np.minimum(np.abs(x), 200) ** 2) / 2400); w = yumusak(1 - (e - 4) / 14) * yumusak((np.abs(x) - 82) / 8) * (np.abs(x) < 420); h = h * (1 - w) + (RK - .1) * w
    s = yumusak((86 - np.abs(x)) / 4) * yumusak(1 - (e - 5) / 10); h = np.where(s > 0, np.minimum(h, h * (1 - s) + np.minimum(h, RK - 3) * s), h)
    return h
def yz(y, z):
    """yamaçta y kotunun geçtiği x: patika eş yükseltiyi izler, yamaca gömülmez"""
    X = np.arange(6, 75, .25); return round(float(np.interp(y, np.maximum.accumulate(dogal(dere(z) + X, np.full(X.shape, float(z)))), dere(z) + X)), 2)
def bacak(z0, y0, z1_, y1, gec=None):
    n = max(1, round(abs(z1_ - z0) / 7)); P = []
    for t in np.linspace(0, 1, n + 1): z, y = z0 + (z1_ - z0) * t, y0 + (y1 - y0) * t; x = yz(y, z); k = float(yumusak(1 - (abs(z - 1) - 5) / 12)) if gec else 0; P.append((round(x * (1 - k) + (gec or 0) * k, 2), round(float(z), 2), round(float(y), 2)))
    return P
_a = [(61, -6, 78.6)] + bacak(-16, 75.4, -62, 60); _b = bacak(-66, 58.8, 60, 15.4, 28)
_a = [(round(x + 1.5 * float(yumusak((-48 - z) / 10)), 2), z, y) for x, z, y in _a]; _b = [(round(x - 2.2 * float(yumusak((-42 - z) / 10) * yumusak((z + 68) / 4)), 2), z, y) for x, z, y in _b];   # dönüşte iki kol birbirinden ayrılır
_c = bacak(60, 15.4, 28, 4.2)
YK = [([(57, 124, 86), (57, 98, 86)], 9), ([(57, 98, 86), (63, 60, 82.6), (61, 14, 79.4), (61, -6, 78.6)], 3.0), (_a + _b[:1], 2.8), (_b, 2.8), (_b[-1:] + _c[1:] + [(6, 14, 2.4), (6, 10, 2.2)], 2.8), ([(6, 14, 2.2), (6, -8, 2.2)], 7)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK]; EG, yk_ = yolag(YOL)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = dogal(x, z)
    d, k = yolk(x, z); w = yumusak((4.8 - d) / 3.2); return h * (1 - w) + k * w
def kayak_(x, z, y, ny): return yumusak((.86 - ny) / .12)
z1 = sf(zemin); renk = akrenk(yk_, None, .4, ot=('#66793f', '#8f9553'), tas='#c3b9a4', uz=('#4d6237', 240, 460), kayak=(.86, .12)); ARAZI = dict(cx=22, cz=20, yari=125, R=3200, n=400, mal='cim', isik=125)
def kurp(B):
    """1200 m yarıçaplı kurp: düz kurulan köprü z yönünde eğilir"""
    B.v = [np.array([v[0], v[1], v[2] + v[0] ** 2 / 2400]) for v in B.v]; return B
def ayak(B, mat, x, y0, y1, w1, d1, eg, dip=2):
    """yukarı doğru incelen kesme taş ayak"""
    H = y1 - y0 + dip; w0, d0 = w1 + eg * H, d1 + eg * H; P = lambda y, w, d: [(x - w / 2, y, d / 2), (x + w / 2, y, d / 2), (x + w / 2, y, -d / 2), (x - w / 2, y, -d / 2)]; n = max(1, int(H / 9)); K = [(y0 - dip + H * i / n, w0 + (w1 - w0) * i / n, d0 + (d1 - d0) * i / n) for i in range(n + 1)]
    for a, b in zip(K, K[1:]):
        A, C = P(*a), P(*b)
        for i in range(4): j = (i + 1) % 4; s = a[1 + i % 2] / 2; t = b[1 + i % 2] / 2; B.face(mat, [A[i], A[j], C[j], C[i]], [(-s, a[0]), (s, a[0]), (t, b[0]), (-t, b[0])], out=V(x, (a[0] + b[0]) / 2, 0))
def kopru():
    B = Builder(); G, U = [], []; ox = AY[0] - 5; L = AY[-1] + 5 - ox
    for (a, b), (wa, wb) in zip(zip(AY, AY[1:]), zip(AC, AC[1:])):
        x0, x1 = a + wa / 2, b - wb / 2; r = (x1 - x0) / 2; tepe = RK - (1.5 if r > 9 else 1.3); G.append((x0 - ox, x1 - ox, tepe - r, 'kemer'))
    dip = min(g[2] for g in G) - .4
    for x, k in ((-14, 2), (16, 2)):   # büyük ayakların üstündeki boşaltma gözleri
        U += [(x - .85 - ox, x + .85 - ox, dip + 6.4, RK - 3.0, 'kemer')] + [(x + s * 2.75 - .75 - ox, x + s * 2.75 + .75 - ox, RK - 6.4, RK - 3.0, 'kemer') for s in (-1, 1)] + [(x + s * 4.9 - .6 - ox, x + s * 4.9 + .6 - ox, RK - 4.3, RK - 2.9, 'kemer') for s in (-1, 1)]
    for x, s in ((-44, 1), (46, -1)): U += [(x + s * 3.9 - .6 - ox, x + s * 3.9 + .6 - ox, RK - 5.2, RK - 3.0, 'kemer'), (x + s * 5.9 - .55 - ox, x + s * 5.9 + .55 - ox, RK - 3.9, RK - 2.85, 'kemer')]
    B.push(tr(ox, 0, 0)); taskopru(B, TS, L, W, lambda x: RK, G, dip, dos=BL, kork=.5, selyaran=0, ustgoz=U, halka=TK); B.pop()
    for x, w in list(zip(AY, AC))[1:-1]:
        t = max(z1(x, q) for q in (-3, 0, 3)); buyuk = w > 4; e = 5.6 if x in (-14, 16) else w / 2 + 2.2; d = min(z1(x + a, q) for q in (-e - .6, 0, e + .6) for a in (-e, 0, e))
        ayak(B, TS, x, min(d, dip - 1), dip, w - .02, W - .02, .05 if x in (-14, 16) else .035 if buyuk else .02, dip=3)
        if x in (-14, 16):   # iskele konsollarının oturduğu taş kuşak ve kaide
            y = 58; q = .05 * (dip - y); B.box(TK, (x, y, 0), (w + q + .5, .7, W + q + .5)); [B.box(TK, (x + s * ((w + q) / 2 + .32), y - .75, z), (.5, .8, .5)) for s in (-1, 1) for z in (-2, 0, 2)]
            q = .05 * (dip - d); B.box(TK, (x, d + .2, 0), (w + q + 1.6, 3.4, W + q + 1.6)); B.box(TK, (x, d + 2.1, 0), (w + q + .9, .5, W + q + .9))
        if x in (-44, 46): B.box(TK, (x, RK - .55, 0), (w + .5, .5, W + .7)); [B.box(TS, (x, (dip + RK - .8) / 2 - .2, s * (W / 2 + .16)), (w - .6, RK - .6 - dip, .36)) for s in (-1, 1)]
        else: B.box(TK, (x, dip - .02, 0), (w + .3, .34, W + .3))
    for s in (-1, 1): B.box(TK, (0, RK + .56, s * (W / 2 - .02)), (L, .2, .62)); [B.box(TS, (ox + 1 + i * 1.6, RK - .28, s * (W / 2 + .14)), (.34, .3, .28)) for i in range(int((L - 2) / 1.6))]
    # maden kapılar: ayak içi bakım merdiveni
    x = 16; h = z1(x, 7.4) + .3; q = W / 2 + .025 * (dip - h) + .02; B.box(TK, (x, h + 1.15, q), (1.5, 2.4, .3)); B.box(YSL, (x, h + 1.05, q + .14), (1.0, 2.0, .08)); return kurp(B)
def raylar():
    B = Builder(); n = 440
    for i in range(int(268 / .68)): B.box(BTN, (-134 + i * .68, RK + .13, 0), (.24, .18, 2.5))
    for s in (-1, 1): [B.box(RAY, (-134 + 4 * i + 2, RK + .3, s * .7175), (4, .16, .075)) for i in range(67)]
    B.face(BL, [(-134, RK + .1, -1.8), (134, RK + .1, -1.8), (134, RK + .1, 1.8), (-134, RK + .1, 1.8)], toward=V(0, 999, 0))
    for s in (-1, 1):   # demir korkuluk
        z = s * (W / 2 + .1); [B.box(YSL, (x, RK + 1.2, z), (.07, 1.2, .07)) for x in np.arange(-90, 90.1, 2)]; [B.box(YSL, (-90 + 6 * i + 3, RK + y, z), (6, .05, .05)) for i in range(30) for y in (1.25, 1.75)]
    for x in np.arange(-120, 121, 24):   # elektrik hattı
        z = -W / 2 - .35 if abs(x) < 92 else -3.2; B.cyl('demir', (x, RK + 3.6, z), .1, 7.4, 8); B.box('demir', (x, RK + 6.5, z / 2 + .1), (.07, .07, abs(z) + .4)); B.box('demir', (x, RK + 7.1, z / 2), (.05, .05, abs(z)), rot=(-.18, 0, 0))
    [B.box('demir', (-108 + 24 * i, RK + 5.9 + q, .0), (24, .03, .03)) for i in range(10) for q in (0, .8)]
    # yolcu treni: lokomotif ve dört vagon
    BY, KR, LC = boya('#e9e8e4', 'demir'), boya('#b8272b', 'demir'), boya('#27457a', 'demir'); x = -34
    def kasa(x0, L, lok):
        c = x0 + L / 2; y = RK + 1.0; B.box('demir', (c, y - .06, 0), (L - 1, .3, 2.3)); B.box(KR if lok else BY, (c, y + 1.35, 0), (L - .4, 2.6, 2.84)); B.box(KR, (c, y + .32, 0), (L - .36, .3, 2.9)) if not lok else B.box(BY, (c, y + .5, 0), (L - .36, .28, 2.9)); B.box(boya('#9a9c9e', 'demir'), (c, y + 2.78, 0), (L - .6, .3, 2.4))
        for t in (x0 + 2.8, x0 + L - 2.8): B.box('demir', (t, RK + .72, 0), (3.2, .36, 1.9)); [B.cyl('demir', (t + q, RK + .82, s * .74), .44, .12, 14, rot=(pi / 2, 0, 0)) for q in (-1.1, 1.1) for s in (-1, 1)]
        for s in (-1, 1):
            if lok: B.box('cam', (x0 + .9, y + 1.95, s * 1.42), (1.0, .8, .04)); B.box('cam', (x0 + L - .9, y + 1.95, s * 1.42), (1.0, .8, .04)); [B.box('demir', (c - 4 + i * 2, y + 1.6, s * 1.43), (1.4, .9, .04)) for i in range(5)]
            else: [B.box('cam', (x0 + 3 + i * 1.95, y + 1.72, s * 1.42), (1.35, .85, .04)) for i in range(int((L - 5) / 1.95))]; [B.box(LC, (q, y + 1.2, s * 1.425), (.85, 2.1, .04)) for q in (x0 + 1.2, x0 + L - 1.2)]
        if lok: B.box('cam', (x0 + L - .19, y + 1.95, 0), (.04, .8, 2.2)); B.box('demir', (c, y + 3.3, 0), (1.6, .05, 1.5)); B.box('demir', (c, y + 3.1, 0), (.06, .5, .06))
    for i in range(4): kasa(x - 26.4 * i - 24.5, 25.9, False)
    kasa(x + 1.9, 19, True); return kurp(B)
def yar():
    """Vadinin kireçtaşı yarları: araziye giydirilen pürüzlü kaya örtüsü; patikada, ayak diplerinde toprağın altına iner"""
    B = Builder(); q = 1.9; X = np.arange(-88, 92, q); Z = np.arange(-150, 128, q); x, z = np.meshgrid(X, Z, indexing='ij'); h = zemin(x, z); g = np.hypot(*np.gradient(h, q)); a, k = yolk(x, z)
    m = yumusak((g - .95) / .7) * yumusak((a - .7) / 2.8) * yumusak((h - 1.5) / 3) * yumusak((fgur(x * .035, z * .035, 0, 41) + .62) / .3) * yumusak((np.hypot(x - 16, z) - 7) / 4) * yumusak((np.hypot(x + 14, z) - 7) / 4)
    s_ = 1 - np.abs(fgur(x * .08, z * .08, h * .05, 31)) * 1.6; y = h - .5 + m * (1.0 + 2.2 * s_ + 1.3 * fgur(x * .3, z * .3, 0, 32) + .9 * np.sign(np.sin(h * .7 + 2 * fgur(x * .05, z * .05, 0, 33)))); y = np.maximum(y, h - .5); P = lambda i, j: V(x[i, j], y[i, j], z[i, j]); U = lambda i, j: (z[i, j] * .9 + x[i, j] * .35, h[i, j] + x[i, j] * .4)
    for i in range(len(X) - 1):
        for j in range(len(Z) - 1):
            C = ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)); max(m[c] for c in C) > .08 and B.face(KX, [P(*c) for c in C], [U(*c) for c in C], toward=V(x[i, j], 9999, z[i, j]), smooth=True)
    return B
def patika():
    B = Builder(); r = random.Random(5)
    for P, w in YK[1:6]:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):   # vadi yanında ahşap korkuluk, eğimde taş basamak
            L = math.hypot(d - a, e - b); nx, nz = -(e - b) / L, (d - a) / L; s = 1 if z1((a + d) / 2 + nx * 6, (b + e) / 2 + nz * 6) < z1((a + d) / 2 - nx * 6, (b + e) / 2 - nz * 6) else -1; q = s * (w / 2 + .1)
            if L > 4 and c > 6 and abs(b - 1) > 9 and min(b, e) > -65.5: korkuluk(B, [(a + (d - a) * t + nx * q, z1(a + (d - a) * t + nx * q, b + (e - b) * t + nz * q) - .05, b + (e - b) * t + nz * q) for t in np.linspace(0, 1, int(L / 3.4) + 1)], 1.0, 1.7)
            if (c - f) / L > .2:
                for i in range(int(L / 1.5)): t = (i + .5) * 1.5 / L; x, z = a + (d - a) * t, b + (e - b) * t; B.push(yercer(x, z, math.atan2(d - a, e - b), z1(x, z))); B.box('eski-ahsap', (0, .03, 0), (w * .82, .16, .15)); B.pop()
    for i in range(60):   # dere yatağında çakıl ve iri taşlar
        z = r.uniform(-70, 90); x = float(dere(z)) + r.uniform(-6, 6); yk_(np.array(x), np.array(z)) > 1.2 and kayac(B, KY, x, z1(x, z) - .1, z, r.uniform(.3, 1.3), r.uniform(.3, 1.0), i)
    P = [(float(dere(z)), z) for z in range(-130, 131, 5)]
    for (a, b), (c, d) in zip(P, P[1:]): B.face('su', [(a - 2.4, .02, b), (a + 2.4, .02, b), (c + 2.4, .02, d), (c - 2.4, .02, d)], toward=V(a, 999, b))
    return B
def gecici():
    """Asıl köprü yapılırken malzeme taşıyan geçici köprünün taş ayakları"""
    B = Builder()
    for x, z, h, s in ((36, -31, 11, 1), (24, -33, 15, 2), (12, -34, 17, 3), (-24, -34, 11, 4), (-38, -33, 6.5, 5)):
        y = min(z1(x + a, z + b) for a in (-1.5, 1.5) for b in (-1.5, 1.5)); B.push(tr(0, 0, z)); ayak(B, boya('#bfb196', 'moloz'), x, y, y + h, 2.2, 3.0, .05, dip=1.5); B.box(TK, (x, y + h + .1, 0), (2.7, .4, 3.5)); r = random.Random(s); [B.box(boya('#bfb196', 'moloz'), (x + r.uniform(-.7, .7), y + h + .5 + i * .3, r.uniform(-1, 1)), (r.uniform(.6, 1.2), .5, r.uniform(.6, 1.2)), rot=(0, r.uniform(0, 1), 0)) for i in range(3)]; B.pop()
    return B
def teras():
    B = Builder(); y = 86.1; x0, x1, z0, z1_ = 50.5, 63.5, 99, 123.5; yatay(B, 'doseme', [(x0, z0), (x1, z0), (x1, z1_), (x0, z1_)], y - .02)
    duv2(B, TS, x0, z0, x1, z0, y - 7, y - .03) if False else [B.box(TS, c, s) for c, s in (((57, y - 4.04, z0 - .2), (13.8, 8, .4)), ((x0 - .2, y - 4.04, 111.1), (.4, 8, 24.8)))]
    B.box(TK, (x0 - .1, y + .1, 111.1), (.6, .28, 24.9)); [B.box(TK, (x, y + .1, z0 - .1), (w, .28, .6)) for x, w in ((54, 6.6), (62.2, 3.4))]
    for a, b in (((x0 - .1, z1_), (x0 - .1, z0 - .1)), ((x0 + .1, z0 - .1), (57.2, z0 - .1)), ((60.6, z0 - .1), (x1, z0 - .1))):
        L = math.dist(a, b); n = max(1, round(L / 1.6)); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); [B.box(YSL, (a[0] + u[0] * L * i / n, y + .72, a[1] + u[1] * L * i / n), (.07, 1.0, .07)) for i in range(n + 1)]; [B.box(YSL, ((a[0] + b[0]) / 2, y + q, (a[1] + b[1]) / 2), (L if u[1] == 0 else .05, .05, L if u[0] == 0 else .05)) for q in (.5, .85, 1.22)]
    bank(B, 53, 103.2, 0, y); bank(B, 53, 109, 0, y); bank(B, 61.4, 104, 0, y); levha(B, 51.4, 113.6, pi / 2, y); levha(B, 62.3, 100.6, -.3, y)
    B.cyl('demir', (52.2, y + .55, 100.6), .06, 1.1, 10); B.box(YSL, (52.2, y + 1.2, 100.6), (.24, .24, .5)); cardak(B, 60.6, 113, -.4, y, dip=.2)
    ev(B, 59.6, 121.6, pi, 5.4, 3.2, 1, 2.7, y, alt='moloz', cumba=0, tohum=4, cati=1.1); return B
def model(): return {'kopru': kopru(), 'raylar': raylar(), 'yar': yar(), 'patika': patika(), 'teras': teras(), 'gecici': gecici()}
def serp(r):
    L = []; bos = lambda x, z, m: float(yk_(np.array(x), np.array(z))) > m
    for _ in range(9000):   # patika kenarı
        P, w = r.choice(YK); i = r.randrange(len(P) - 1); t = r.random(); x = P[i][0] + (P[i + 1][0] - P[i][0]) * t + r.uniform(-9, 9); z = P[i][1] + (P[i + 1][1] - P[i][1]) * t + r.uniform(-9, 9); bos(x, z, .3) and not (50 < x < 64 and 98 < z < 124) and L.append((r.choice(('ot', 'ot', 'kuruot', 'egrelti', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.1)))
    kon = lambda x, z: 99 > z > 8 and abs((x - 57) - (z - 110) * .36) < 7 + (110 - z) * .42   # terastan köprüye bakış açısı
    for _ in range(1500):
        x, z = r.uniform(-120, 125), r.uniform(-170, 160); h = z1(x, z); e = abs(z - x * x / 2400)
        if e < 11 and h > 40 or e < 7 or not bos(x, z, 3.2) or (50 < x < 72 and 94 < z < 130) or abs(x - float(dere(z))) < 5: continue
        k = r.choice((10, 10, 10, 7, 15, 7, 11)); b = r.uniform(5, 11) if k in (10, 11) else r.uniform(.8, 2.2)
        if kon(x, z) and h + b > 70: b = min(b, 1.6); k = 7
        L.append((k, x, z, b, r.uniform(.85, 1.05)))
    for _ in range(3600):
        a, q = r.uniform(0, 2 * pi), 125 + 700 * r.random() ** 1.5; x, z = 10 + q * cos(a), q * math.sin(a); abs(z - min(abs(x), 200) ** 2 / 2400) > 14 and L.append((r.choice((10, 10, 10, 11, 7)), x, z, r.uniform(6, 12), r.uniform(.8, 1)))
    return L
DURAK = [('teras', 55.4, 86.1, 103), ('tren', 62.4, None, 66), ('kemer', 61, None, 6), ('gecici', _a[-1][0], None, -60), ('buyuk', 28, None, 12), ('ayak', 7, None, 5), ('dere', 9, None, 27)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
