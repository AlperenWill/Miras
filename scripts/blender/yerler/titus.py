"""Titus Tüneli ve Beşikli Mağara (Seleukeia Pieria, Çevlik): kayaya kesilmiş açık kanal, Roma köprüsü, tünel, baraj izi ve kaya mezarları.
Kaynak: docs/YENILEME-AKDENIZ.md. Tünel kesiti 7 × 6 m (yayınlardan); 1380 m'lik kanal yaklaşık 110 m'ye, tünelin kapalı bölümü 34 m'ye kısaltıldı. Köprünün yeri, baraj, yazıtın yeri ve mezar odalarının düzeni temsilîdir. Kuzey burada -z'dir."""
from akd_kit import *
from oyma_kit import galeri, odac, yumin, izgara, yuzey, taban
YASAK = {'koyu', 'su', 'cam', 'deniz'}; KX = boya('#dccbb0', 'kayalik'); KI = boya('#d2b48e', 'kayalik'); KM = boya('#d8bd94', 'kayalik'); TK = boya('#dccfb2', 'kirectasi'); TS = boya('#d6c6a6', 'kesme'); TZ = boya('#cdb998', 'tas'); AH = boya('#dccdb4', 'eski-ahsap'); BL = boya('#c4ad86', 'kirectasi')
OT = boya('#8a9a58', 'kayalik')
for m_ in (KX, KI, KM, OT): gy.TILE[m_] = 1.0  # oyun kaya UV'sini metre bekler
gy.TILE['img:yazit'] = 1.0; gy.MATS['img:yazit'] = ('#cdb894', .9, 0)
_yuz = yuzey
def yuzey(B, *a, **k):
    """oyma_kit.yuzey + kaya dokusunun izdüşüm eksenini çevredeki yüzlerin ortalamasından seçer; doku parça parça kırılmaz"""
    n0 = len(B.f); r_ = _yuz(B, *a, **k); G = {}; L = []
    for i in range(n0, len(B.f)):
        if B.m[i] not in (KX, KI, KM, OT): continue
        P = np.array([B.v[q] for q in B.f[i]], float); n = np.abs(sum(np.cross(p - P[0], q - P[0]) for p, q in zip(P[1:], P[2:]))); h = tuple(np.floor(P.mean(0) / .8).astype(int)); L.append((i, P, n / max(n.max(), 1e-9), h)); G[h] = G.get(h, 0) + n
    O = {h: sum(G.get((h[0] + x, h[1] + y, h[2] + z), 0) * (1 if x == y == z == 0 else .6) for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1)) for h in G}
    for i, P, n, h in L:
        e = int(np.argmax(O[h])); e = e if n[e] > .3 else int(np.argmax(n)); u, w = [(2, 1), (0, 2), (0, 1)][e]; B.uv[i] = [(p[u], p[w]) for p in P]
    return r_
_kork = korkuluk
def korkuluk(B, *a, **k):
    n = len(B.m); _kork(B, *a, **k); B.m[n:] = [AH if q == 'ahsap' else q for q in B.m[n:]]
BAS = (10, -6.6, 57, .3); ADIM = .22; TAVAN = 300; EGIM = .7
AX = [(0, 14), (0, 4), (-1.5, -10), (1, -26), (0, -42), (3, -54), (1, -66), (-2, -77), (-2, -99)]; T0, T1 = -42, -76   # kanal ekseni, tünelin iki ağzı
YK = [([(11, 62, -7.4), (6, 44, -4.8), (2, 30, -2.2), (-.6, 18, -.2), (-1, 9, 0)], 2.8), ([(-2, -96, 0), (-2, -107, 0), (-8, -113, 0)], 4.0), ([(0, 21, -.6), (14, 20, .4), (30, 14, 1.4), (44, 8, 1.95), (52, 3, 1.95), (61, 2, 1.95)], 3.0), ([(47, .2, 1.93), (64, .2, 1.93)], 4.4)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK]; EG, yk_ = yolag(YOL)
SINIR = [(5, 64), (15, 64), (11, 44), (7, 25), (16, 23), (32, 18), (46, 13), (67, 9), (67, -1), (66, -19), (44, -19), (42, 1), (29, 10), (10, 16), (9, 0), (9, -98), (9, -119), (-12.4, -119), (-12.4, -99), (-9, -98), (-9, 8), (-6, 22), (-3, 32), (0, 44)]
CP = [(24, -22), (31, -11), (38, -4), (44, -2), (66, -2), (78, -4), (92, -10), (112, -26)]; _X, _Z = np.array(CP, float).T; _S = np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(CP, float), axis=0).T))]
ISIK = {'kanal': (4096, 24), 'tunel': (4096, 40), 'magara': (4096, 44), 'yar': (4096, 18), 'yapi': (4096, 24), 'uzak': (512, 8)}
GUNES = ((.42, .70, .58), 3.1, (1, .95, .86)); W_ = (1, .88, .70); LAMBA = [(1.6, 5.4, -50, 80, W_, .25), (1.8, 5.4, -60, 80, W_, .25), (.2, 5.4, -69, 75, W_, .25), (51.7, 5.2, -5.8, 45, W_, .2), (51.7, 5.0, -10.4, 95, W_, .2), (51.7, 5.0, -16.0, 80, W_, .2), (61.2, 4.9, -8.6, 80, W_, .2)]
def eks(z): return np.interp(-np.asarray(z, float), [-p[1] for p in AX], [p[0] for p in AX])
def yolk(x, z):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
def ust(x, z):
    """tepenin doğal yüzeyi (kanal kesilmeden önce)"""
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .05, z * .05, 0, 4); g2 = fgur(x * .19, z * .19, 0, 5); e = yumusak((x - 25) / 9); zc = np.interp(x, _X, _Z)
    on = -.155 * np.clip(z - 13, 0, 95) - .05 * np.clip(z - 108, 0, 400) + .6 * g * yumusak((z - 14) / 10); on = on + e * 2.0 * yumusak((26 - z) / 20) + .10 * np.clip(x - 66, 0, 120)
    s = yumusak((13 - z) / 40) * (1 - e) + e * yumusak((zc - 2.4 - z) / 1.6); a = yumusak((z + 101) / 15); h = on * (1 - s) + (14.8 + 2.4 * g + .8 * g2 + 9 * e * yumusak((zc - 6 - z) / 50)) * s; h = h * a - (1 - a) * 1.2 * yumusak((-12 - x) / 4) * yumusak((x + 60) / 30)
    k = yumusak((-z - 120) / 60); return h + k * (16 + 7 * g) + .42 * np.clip(-z - 150, 0, 620) * (1 + .5 * fgur(x * .004, z * .004, 0, 9)) + .5 * g2 * yumusak((-z - 112) / 10)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = ust(x, z); a, y = yolk(x, z); w = yumusak(1 - a / np.where(x > 20, 2.4, 3.0)) * (a < 3); return h * (1 - w) + (y - .03) * w - .1 * (np.abs(x) < 10) * (z < 9) * (z > -97)
z1 = sf(zemin); renk = akrenk(yk_, None, .45, ot=('#7f9450', '#a3a05c'), tas='#cdbb9c', uz=('#6f8a55', 240, 460), kayak=(.86, .12)); ARAZI = dict(cx=14, cz=-22, yari=92, R=3200, n=420, mal='cim', isik=110)
def araziKes(x, z): return ((np.abs(x - eks(z)) < 7.4) & (z < 10.6) & (z > -96.6)) | ((x > 44.6) & (x < 65.4) & (z < -1.7) & (z > -18.6))
def taban_y(z): return -1.25 * yumusak((9.5 - z) / 3) * yumusak((z + 40.5) / 3)
def kanalF(X, Y, Z):
    ex = eks(Z); D = np.abs(X - ex); s = np.where(X > ex, 1., -1.); ol = .42 * fgur(X * .16 + s * 3, Z * .30, Y * .05, 11) * 1.6 + .30 * fgur(Z * .9, s * 7 + Y * .12, 0, 12) + .10 * fgur(X * 1.7 + Z * 1.6, Y * 1.3, 0, 13)
    ac = D - (3.05 + .07 * np.clip(Y, 0, 9) + .5 * yumusak((Y - 6) / 5)) + ol; kap = (T0 + 1.2 * fgur(X * .3, Y * .3, 0, 14) + .22 * (Y - 5)) - Z; ka2 = Z - (T1 + 1.0 * fgur(X * .3, Y * .3, 0, 15) - .15 * (Y - 5)); ac = np.maximum(ac, np.minimum(kap, ka2))
    tu = galeri(X, Y, Z, AX, 5.8, 6.9, 0, .16) + (ol * .8 + .16 * fgur(Z * .55, Y * .9, X * .1, 18) + .09 * fgur(Z * 2.1, Y * 1.9 + X, 0, 19)) * yumusak((Y + .1) / .9); F = yumin([ac, tu], .5)
    ya = np.maximum.reduce([np.abs(Z + 84) - 1.75, np.abs(Y - 2.5) - .85, np.abs(X - (ex + 3.1)) - .55]); F = np.minimum(F, ya)
    F = np.maximum(F, taban_y(Z) - .16 + .12 * fgur(X * .8, Z * .8, 0, 16) - Y); k = yumusak((8.8 - np.abs(X)) / 2.5); return np.minimum(F, ust(X[:, 0], Z[:, 0])[:, None] + k[:, 0][:, None] * .7 * fgur(X[:, 0] * .5, Z[:, 0] * .5, 0, 17)[:, None] - Y)
def oyuk(z0, z1_, mat, tab):
    B = Builder(); res = .33; lo = (-9.24, -2.0, z0); X, Y, Z = izgara(lo, (9.24, 20.5, z1_), res); F = kanalF(X, Y, Z); ot = OT; yuzey(B, lambda m: ot if abs(m[0] - float(eks(m[2]))) > 4.5 and m[1] > float(ust(m[0], m[2])) - .9 else mat, F, lo, res); j = int(2.4 / res)
    if tab: F2 = np.minimum.reduce(F[:, j:j + 3], axis=1); zz = z0 + res * np.arange(F2.shape[1]); F2 = np.where(zz[None] < -39.4, F2, 9); taban(B, TZ, F2, lo[0], z0, res, 0, .3)
    return B
R_ = .33; Z_ORT = -99 + R_ * round((T0 - 1.5 + 99) / R_)
def kanal(): return oyuk(Z_ORT, 11.4, KX, True)
def tunel(): return oyuk(-99, Z_ORT + .01, KM, True)
BY0 = 1.95; AR = (48.6, 51.7, 54.8)
def mezarF(X, Y, Z):
    y = Y - BY0; kut = lambda a, b, c, d, e, f: np.maximum.reduce([a - X, X - b, c - y, y - d, e - Z, Z - f])
    def ark(c, w, y0, h, e, f, yan=False):   # kemerli oyuk
        U, a = (Z, X) if yan else (X, Z); r = w / 2; return np.maximum.reduce([np.hypot(np.abs(U - c) * 1.0, np.maximum(0, y - (h - r))) - r, y0 - y, e - a, a - f])
    on = -2.0 + .22 * fgur(X * .4, Y * .4, 0, 21) + .08 * fgur(X * 1.7, Y * 1.7, 0, 22) + .55 * yumusak((y - 7.3 + .12 * (X - 55)) / .35) + 1.0 * yumusak(np.maximum(np.abs(X - 55) - 9.2, y - 8.6) / 1.1) + .10 * np.sign(np.sin(y * 3.1 + fgur(X * .3, Y * .3, 0, 24) * 2)); F = [on - Z, odac(X, Y, Z, 51.7, -5.7, 9.2, 5.2, 4.35, .3, BY0), odac(X, Y, Z, 51.7, -13.2, 10.2, 8.0, 3.7, .3, BY0), odac(X, Y, Z, 61.4, -8.8, 6.2, 8.4, 3.4, .3, BY0), kut(50.95, 52.45, 0, 2.3, -9.6, -7.9), kut(56.4, 58.6, 0, 2.2, -12.2, -10.9), ark(61.4, 1.5, 0, 2.5, -5, -1)]
    ac = kut(47.15, 56.25, 0, 2.62, -3.4, -1.0)
    for c in AR: ac = np.minimum(ac, ark(c, 2.86, 0, 4.0, -3.4, -1.0))
    for c in (47.0, 50.15, 53.25, 56.4): ac = np.maximum(ac, np.minimum(.43 + .26 * yumusak((y - 2.15) / .45) + .16 * yumusak((.35 - y) / .3) - np.hypot(X - c, Z + 2.6), 2.72 - y))
    F.append(ac)
    for c, w in ((-5.2, 2.0),): F += [ark(c, w, .75, 2.5, 45.9, 48, True), ark(c, w, .75, 2.5, 55, 57.3, True)]
    F += [ark(c, 2.1, .75, 2.5, -18.3, -16.5) for c in (48.6, 51.7, 54.8)] + [ark(c, 2.1, .75, 2.5, 45.5, 47.5, True) for c in (-11.4, -14.6)] + [ark(-15.0, 2.1, .75, 2.5, 56, 57.7, True)] + [ark(c, 2.1, .75, 2.4, 64, 64.95, True) for c in (-7, -10.4)] + [ark(61.4, 2.1, .75, 2.4, -14, -12.5)]
    F += [ark(c, w, a, h, -2 - d, -.5) for c, w, a, h, d in ((48.0, 1.5, 5.3, 6.9, .8), (50.6, 1.7, 5.3, 7.0, .9), (53.6, 1.3, 5.5, 6.8, .7), (58.5, 1.8, 3.7, 5.3, .9), (58.6, 1.2, .9, 2.3, .8), (61.6, 1.9, 3.9, 5.7, 1.0), (64.1, 1.3, 1.0, 2.7, .8), (64.2, 1.3, 4.2, 5.6, .9), (57.2, 1.6, 6.6, 8.2, 1.4), (61.0, 2.2, 6.9, 8.7, 1.6))]
    G = yumin(F[1:4], .05); 
    for f in F[4:]: G = np.minimum(G, f)
    return np.maximum(np.minimum(G + .10 * fgur(X * 1.4, Z * 1.4 + Y * 1.1, 0, 23) + .05 * fgur(X * 3.1, Z * 3.1 + Y * 2.7, 0, 25), F[0]), BY0 - .75 - Y)
def delikli(B, x0, x1, z0, z1_, C, y=BY0, d=.62):
    """zemine oyulmuş mezar tekneleri: C = [(x0, x1, z0, z1)]"""
    X = sorted({x0, x1, *[q for c in C for q in c[:2]]}); Z = sorted({z0, z1_, *[q for c in C for q in c[2:]]}); ic = lambda x, z: any(a < x < b and e < z < f for a, b, e, f in C)
    for a, b in zip(X, X[1:]):
        for e, f in zip(Z, Z[1:]): ic((a + b) / 2, (e + f) / 2) or yatay(B, TZ, [(a, e), (b, e), (b, f), (a, f)], y)
    for a, b, e, f in C:
        yatay(B, TZ, [(a, e), (b, e), (b, f), (a, f)], y - d); m = V((a + b) / 2, y - .3, (e + f) / 2)
        for p, q in (((a, e), (b, e)), ((b, e), (b, f)), ((b, f), (a, f)), ((a, f), (a, e))): L = math.dist(p, q); B.face(KI, [(p[0], y - d, p[1]), (q[0], y - d, q[1]), (q[0], y, q[1]), (p[0], y, p[1])], [(0, 0), (L, 0), (L, d), (0, d)], toward=m)
def magara():
    B = Builder(); res = .165; lo = (44.4, BY0 - .9, -18.8); X, Y, Z = izgara(lo, (65.7, BY0 + 9.6, -.7), res); yuzey(B, KI, mezarF(X, Y, Z), lo, res)
    delikli(B, 46.6, 57.2, -8.75, -1.5, [(a, a + 2.0, z, z + .66) for a in (47.9, 53.5) for z in (-7.6, -6.55, -5.5, -4.45)])
    delikli(B, 46.0, 57.45, -17.8, -8.75, [(47.1, 49.1, z, z + .66) for z in (-16.4, -15.3, -14.2, -13.1, -12.0, -10.9)] + [(54.3, 56.3, z, z + .66) for z in (-16.4, -15.3, -14.2, -13.1)])
    delikli(B, 57.45, 65.2, -14.0, -1.5, [(62.3, 64.2, z, z + .62) for z in (-12.2, -11.1, -10.0, -8.9, -7.8, -6.7, -5.6)])
    # ortadaki kayadan sayvanlı lahit
    x, z, y = 51.7, -13.4, BY0; B.box(KI, (x, y + .62, z), (1.5, 1.24, 3.4)); B.box(TK, (x, y + 1.27, z), (1.64, .1, 3.62)); B.box(TK, (x, y + 2.42, z), (1.64, .22, 3.62)); [B.cyl(TK, (x + a, y + 1.81, z + b), .13, 1.02, 10) for a in (-.62, .62) for b in (-1.6, 0, 1.6)]
    # istiridye kabuğu biçimli süsler: giriş odasının tavan altında
    for c in (50.15, 53.25):
        M = tr(c, BY0 + 3.42, -3.12) @ ry(pi); B.push(M); [B.tube(BL, [(0, 0, .03), (.40 * cos(a), .40 * math.sin(a), .07), (.52 * cos(a), .52 * math.sin(a), .02)], .05, 6) for a in np.linspace(.12, pi - .12, 9)]; B.box(BL, (0, -.07, .03), (.9, .1, .1)); B.pop()
    return B
def yar_():
    B = Builder(); hs = lambda s: float(max(ust(np.interp(s, _S, _X), np.interp(s, _S, _Z) - 5), 6)) + .5; yar(B, KX, CP, 0, hs, 7, amp=.9, egim=.06, ad=1.05, tepe=13, tabaka=.6, sutun=.45, ak=2.2, dip=1.5, delik=[(yercer(55, -2, 0, .4), 20.6, 10.9)])
    r = random.Random(4)
    for i in range(150):
        x, z = r.uniform(-34, 84), r.uniform(-112, 44); s = r.uniform(.3, 1.3)
        if float(yk_(np.array(x), np.array(z))) < 1.2 or (abs(x) < 10.5 and -99 < z < 13) or (43 < x < 67 and -19 < z < 6): continue
        kayac(B, KX, x, z1(x, z) - s * .3, z, s * 1.2, s, i, 9)
    # kanal dibindeki moloz
    for i in range(80):
        z = r.uniform(-36, 6); s = r.uniform(.16, .62); x = float(eks(z)) + r.uniform(.2, 2.6); kayac(B, KX, x, float(taban_y(z)) - .1, z, s, s * .8, i + 200, 8)
    for i in range(26): z = r.uniform(-97, -79); s = r.uniform(.14, .4); kayac(B, KX, float(eks(z)) + r.choice((-1, 1)) * r.uniform(2.1, 2.7), -.05, z, s, s * .8, i + 300, 8)
    return B
def yapi():
    B = Builder(); Z = np.r_[np.arange(12.2, -39.8, -1.3), -39.8]; P = [(float(eks(z)) - 1.45, 0.0, float(z)) for z in Z]; w = 1.15
    for a, b in zip(P, P[1:]):
        n = 6; L = math.dist(a, b); t = math.atan2(-(b[0] - a[0]), -(b[2] - a[2]))
        for i in range(n): q = (i + .5) / n; B.push(tr(a[0] + (b[0] - a[0]) * q, 0, a[2] + (b[2] - a[2]) * q) @ ry(t)); B.box(AH, (0, -.03, 0), (2 * w, .06, L / n - .012)); B.pop()
        for s in (-.8, .8): B.tube(AH, [(a[0] + s, -.12, a[2]), (b[0] + s, -.12, b[2])], .07, 4)
        B.box(AH, (a[0] + .8, -.7, a[2]), (.14, 1.1, .14)); B.box(AH, (a[0] - .8, -.7, a[2]), (.14, 1.1, .14))
    korkuluk(B, [(x + w - .04, 0, z) for x, y, z in P[1:]], 1.0, 1.3)
    # Roma köprüsü: tek kemer
    zk = -9.0; B.push(tr(float(eks(zk)), 0, zk)); o = dict(x0=-3.0, x1=3.0, y0=3.5, y1=4.3, b='kemer'); hb = 8.5
    for s in (0, pi): B.push(ry(s) @ tr(0, 0, 1.5)); duvar(B, TS, 9.6, 3.5, hb, [o], x0=-4.8, z=0); [B.box(TK, ((3.0 + .24) * cos(a), 4.3 + 3.24 * math.sin(a), .04), (.46, .40, .10), rot=(0, 0, a)) for a in np.linspace(.06, pi - .06, 23)]; s == 0 and soge(B, TK, o, 3.0, esik=False); B.pop()
    yatay(B, TZ, [(-4.8, -1.5), (4.8, -1.5), (4.8, 1.5), (-4.8, 1.5)], hb); [B.box(TS, (x, hb + .16 + .1 * (i % 3), s * 1.32), (.9, .34 + .2 * (i % 3), .34)) for s in (-1, 1) for i, x in enumerate((-4.2, -3.2, -2.2, 1.6, 2.7, 3.9))]; B.pop()
    # kayadaki yazıt
    x = float(eks(-84)) + 3.42; B.face('img:yazit', [(x, 1.75, -85.6), (x, 1.75, -82.4), (x, 3.25, -82.4), (x, 3.25, -85.6)][::-1], [(0, 1), (1, 1), (1, 0), (0, 0)][::1], toward=V(-9, 2.5, -84))
    # baraj izi: vadiyi kapatan kalın duvar
    r = random.Random(9); x = -14.6
    for j in range(9):
        for i in range(13):
            z = -117.6 + 1.4 * i + .7 * (j % 2); y = -1.6 + .62 * j
            if y > 2.9 - 1.7 * abs(math.sin(i * .9)) and j > 5: continue
            for k in (0, 1): B.box(TS, (x - k * 1.0 + r.uniform(-.03, .03), y, z), (.98, .60, 1.38))
    # Beşikli Mağara önündeki ahşap teras
    y = BY0 + .02
    for i in range(int(18.4 / .2)): B.box(AH, (46.6 + .2 * i, y - .03, .25), (.188, .06, 3.7))
    korkuluk(B, [(q, y, 2.05) for q in (56, 58, 60, 62, 64.8)], 1.0, 2.0); korkuluk(B, [(q, z1(q, 10 - (q - 30) * .30 + 5.6) , 10 - (q - 30) * .30 + 5.6) for q in (24, 28, 32, 36, 40)], 1.0, 2.0)
    for p, q in (([(11, 62), (6, 44), (2, 30), (-.6, 18), (-1, 10.6)], 2.2), ([(0, 21), (14, 20), (30, 14), (43.5, 8), (49, 3.6)], 2.2)): yolser(B, z1, np.array([(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(p, p[1:]) for t in np.linspace(0, 1, 9)[:-1]] + [p[-1]], float), q, boya('#cfc0a0', 'doseme'), .05, 2)
    levha(B, 9.6, 45, -.5, z1(9.6, 45)); levha(B, 41, 12.6, .3, z1(41, 12.6), 'B'); bank(B, 3.6, 25.6, -1.2, z1(3.6, 25.6)); bank(B, 5.0, -108, -1.4, z1(5.0, -108)); return B
def uzak(): U = Builder(); suduzlem(U, -14.0); kent(U, 60, 5, lambda r: (r.uniform(150, 420), r.uniform(20, 80)), zemin, (1, 3), .5); return U
def model(): return {'kanal': kanal(), 'tunel': tunel(), 'magara': magara(), 'yar': yar_(), 'yapi': yapi(), 'uzak': uzak()}
def serp(r):
    L = []; bos = lambda x, z, m=.4: float(yk_(np.array(x), np.array(z))) > m and not (abs(x) < 9.4 and -98 < z < 12) and not (43.5 < x < 66.4 and -19 < z < 2.6) and not (-17 < x < -12.6 and z < -98) and (x < 25 or float(np.interp(x, _X, _Z)) - z < -1.2)
    for _ in range(9500): x, z = r.uniform(-24, 80), r.uniform(-6, 66); bos(x, z) and L.append((r.choice(('ot', 'ot', 'egrelti', 'cicek', 'ot')), x, z, r.uniform(.25, .65), r.uniform(.85, 1.1)))
    for _ in range(1300): x, z = r.uniform(-13, 14), r.uniform(-124, -98); bos(x, z, .2) and L.append((r.choice(('ot', 'egrelti', 'ot')), x, z, r.uniform(.25, .6), 1))
    for _ in range(300): x, z = r.uniform(-30, 84), r.uniform(0, 74); bos(x, z, 1.9) and L.append((r.choice((7, 7, 12, 11, 15)), x, z, r.uniform(1, 2.6), 1))
    for _ in range(170): x, z = r.uniform(-8.6, 8.6), r.uniform(-96, 8); d = abs(x - float(eks(z))); (T1 - 3 > z or z > T0 + 3) and d > 5.2 and L.append((r.choice((7, 12, 7, 11)), x, z, r.uniform(1, 2.4), 1))
    for x, z, k, h in ((-7, 26, 11, 6), (13, 38, 5, 8), (-3, 44, 11, 6.5), (16, 28, 12, 6), (26, 25, 5, 8), (22, 11, 11, 6), (38, 22, 12, 7), (54, 16, 5, 7), (66, 13, 11, 6), (41.4, 2, 12, 4.4), (68.6, 3, 11, 5), (-8, 13.4, 11, 5), (10.6, 12, 5, 6), (9, -104, 12, 6), (7, -116, 5, 8), (-10, -121, 4, 9), (-3, -123, 12, 7), (17, 58, 14, 8), (4, 60, 11, 5), (30, 5, 5, 7)): L.append((k, x, z, h, 1))
    for _ in range(620): x, z = r.uniform(-140, 170), r.uniform(-230, 10); (abs(x) > 11 or z < -126) and bos(x, z, 3) and (x < 24 or z < float(np.interp(x, _X, _Z)) - 12) and L.append((r.choice((7, 11, 10, 12, 10, 5)), x, z, r.uniform(2, 6.5), .95))
    for _ in range(300): x, z = r.uniform(-260, 340), r.uniform(20, 88); not (-26 < x < 82 and z < 70) and L.append((r.choice((5, 11, 14, 11, 9)), x, z, r.uniform(3, 8), .9))
    return L
DURAK = [('cevlik', 3.0, None, 33), ('kanal', -1.3, 0, 3), ('kopru', -2.3, 0, -20), ('agiz', -1.3, 0, -37.6), ('tunel', 1.8, 0, -58), ('yazit', -1.4, 0, -84), ('baraj', -7, None, -111), ('cephe', 50.5, BY0 + .02, 1.2), ('mezar', 51.7, BY0, -6), ('lahit', 53.2, BY0, -11)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
