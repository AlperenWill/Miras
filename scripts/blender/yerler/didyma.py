"""Didyma Apollon Tapınağı (Aydın, Didim): kazı çukuru, yuvarlak sunak, yedi basamak, 10 × 21 ve 8 × 19 sütunlu çift sıra, on iki sütunlu ön oda, geçilmeyen büyük kapı, iki tonozlu geçit, üstü açık iç avlu ve naiskos.
Ölçü ve eksen aralıkları kaynaktan (docs/YENILEME-EGE.md). +z = tapınağın önü (gerçekte doğu-kuzeydoğu). Hangi sütunun ne kadar kaldığı, taş yığınları, çukurun kenarı ve köy temsilîdir."""
from akd_kit import *
MA = [boya(h, 'mermer') for h in ('#c6beae', '#b8af9d', '#aaa18f', '#bfb49f')]; M0, M1, M2, M3 = MA; DU = boya('#d3ccbc', 'kirectasi'); DI = boya('#c2b9a6', 'kirectasi'); ZE = boya('#c9c2b4', 'mermer-doseme'); MO = boya('#b9ab92', 'moloz'); TP = boya('#d8c6a2', 'toprak')
gy.TILE['img:cizim'] = 1.0; gy.MATS['img:cizim'] = ('#cbc4b5', .9, 0)
YASAK = {'koyu', 'su'}; TAVAN = 300; ADIM = .28; GUNES = ((.55, .62, .5), 3.1, (1, .94, .83)); LAMBA = [(s * 9.95, y, z, 26, (1, .9, .74), .15) for s in (-1, 1) for z, y in ((23, 5.3), (17.5, 4.4), (12, 3.5), (6.5, 2.6))]
ISIK = {'taban': (3584, 28), 'sutun': (4096, 28), 'avlu': (3584, 32), 'cevre': (3072, 24)}
A = 5.2975; Y0 = 3.5; YK = 5.0; X1, Z1 = 25.57, 54.67   # eksen aralığı, stilobat, kapı eşiği, yarı ölçüler
CK = [(-46, -72), (46, -72), (46, 74), (18, 74), (10, 104), (-10, 104), (-18, 74), (-46, 74)]   # kazı çukuru ve giriş rampası
BAS = (-4, 4.2, 101, -.04); SINIR = [(-45, -71), (45, -71), (45, 73), (17, 73.6), (9, 103.4), (-9, 103.4), (-17, 73.6), (-45, 73)]
YOL = [([(0, 104), (0, 90), (-3, 76), (0, 62)], 4.5), ([(-3, 76), (-24, 72), (-35, 58), (-36, 0), (-34, -64), (0, -66), (34, -64), (36, 0), (35, 58), (22, 71), (0, 76)], 3.4)]; EG, yk_ = yolag(YOL)
KOY = lambda x, z: 4.6 + 1.6 * fgur(x * .012, z * .012, 0, 5)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = cokuz(x, z, CK); ust_ = KOY(x, z); k = yumusak((d - .3) / 5.5); r = np.interp(z, [74, 101], [0, 4.2]); alt = r + .05 * fgur(x * .5, z * .5, 0, 2) * (np.maximum(np.abs(x) - 31, np.abs(z) - 60) > 0); h = alt * (1 - k) + ust_ * k; R = np.hypot(x, z)
    ic = (np.abs(x) < 30.2) & (np.abs(z) < 59.3); h = np.where(ic, -.6, h); den = yumusak((-x * .35 - z - 900) / 700); return h + yumusak((R - 500) / 1600) * 90 * (.6 + .7 * fgur(x * .002, z * .002, 0, 7)) * (1 - den) - 30 * den
z1 = sf(zemin); renk = akrenk(yk_, None, .4, ot=('#7d8450', '#b8aa6c'), dokut=CIMTON, yol_='#cdb88f', uz=('#7f8d55', 200, 380)); ARAZI = dict(cx=0, cz=5, yari=115, R=3000, n=320, mal='cim', isik=120)
def halka(B, mat, X, Z, y0, y1, w):
    """Basamak halkası: dış yarı ölçüler X, Z; genişlik w"""
    for c, s in (((0, (y0 + y1) / 2, Z - w / 2), (2 * X, y1 - y0, w)), ((0, (y0 + y1) / 2, -Z + w / 2), (2 * X, y1 - y0, w)), ((X - w / 2, (y0 + y1) / 2, 0), (w, y1 - y0, 2 * Z - 2 * w)), ((-X + w / 2, (y0 + y1) / 2, 0), (w, y1 - y0, 2 * Z - 2 * w))): B.box(mat, c, s)
def taban():
    B = Builder()
    for k in range(7): e = 4.5 * (6 - k) / 6; halka(B, (M1, M0, M3)[k % 3], X1 + e, Z1 + e, .5 * k - (.6 if k == 0 else .02), .5 * (k + 1), 1.0 if k < 6 else 1.4)
    for k in range(14): B.box(M0 if k % 2 else M1, (0, .25 * (k + 1) / 2 - .1, Z1 + 5.2 - .375 * k - .19 + .4), (31, .25 * (k + 1) + .2, .39))   # ortadaki on dört basamaklı merdiven
    [B.box(M2, (s * 16.3, 1.6, Z1 + 3.0), (1.6, 3.8, 6.4)) for s in (-1, 1)]
    q, w = 11.9, 14.6; yatay(B, ZE, [(-X1 + 1.3, 43.75), (X1 - 1.3, 43.75), (X1 - 1.3, Z1 - 1.3), (-X1 + 1.3, Z1 - 1.3)], Y0); yatay(B, ZE, [(-X1 + 1.3, -Z1 + 1.3), (X1 - 1.3, -Z1 + 1.3), (X1 - 1.3, -43.75), (-X1 + 1.3, -43.75)], Y0); [yatay(B, ZE, [(s * w, -43.75), (s * (X1 - 1.3), -43.75), (s * (X1 - 1.3), 43.75), (s * w, 43.75)], Y0) for s in (-1, 1)]
    yatay(B, ZE, [(-q, 27.85), (q, 27.85), (q, 43.75), (-q, 43.75)], Y0)
    return B
def govde(B, mat, x, z, h, ion=True, yiv=True, sus=0, plinth=True):
    """Tapınak sütunu: 2,69 m kare kaide altlığı, işli kaide; h: ayakta kalan boy"""
    r = 1.01; B.box(mat, (x, Y0 + .2, z), (2.69, .42, 2.69)); y = Y0 + .4
    if sus: B.lathe(mat, [(1.28, 0), (1.28, .52), (1.1, .54)], (x, y, z), 12, (0, pi / 12, 0)); [(B.push(tr(x, y + .26, z) @ ry(i * pi / 6) @ tr(0, 0, 1.225)), B.cyl(mat, (0, 0, 0), .17, .06, 12, (pi / 2, 0, 0)), B.cyl(mat, (0, 0, .03), .08, .05, 10, (pi / 2, 0, 0)), [B.box(mat, (sx * .24, 0, .01), (.05, .36, .04)) for sx in (-1, 1)], B.pop()) for i in range(12)]
    else: B.lathe(mat, [(1.3, 0), (1.34, .1), (1.3, .2), (1.16, .24), (1.16, .32), (1.3, .36), (1.32, .46), (1.2, .54)], (x, y, z), 26)
    B.lathe(mat, [(1.2, .54), (1.3, .66), (1.3, .86), (1.18, 1.0), (1.04, 1.04)], (x, y, z), 26)
    if h > 1.6: kolon(B, mat, x, z, y + 1.0, 18.3, r, 'ion', False, yiv, 26, kir=None if h > 19 else h - 1.4, kab=h > 19)
def sutunlar():
    B = Builder(); r = random.Random(7); tam = {(18.54, 15.89): 1, (18.54, 21.19): 1, (-23.84, -26.49): 2}
    def boy(x, z):
        for (a, b), t in tam.items():
            if abs(a - x) < .1 and abs(b - z) < .1: return 20, t
        on = z > 47; k = r.random(); return ((3.2 + 3.4 * r.random()) if on and k < .35 else (1.7 + 2.2 * r.random()) if k < (.8 if on else .3) else (0 if k > .62 and not on else 1.0)), 0
    P = [((i - 4.5) * A, (10 - j) * A, 0) for j in range(21) for i in range(10) if i in (0, 9) or j in (0, 20)] + [((i - 3.5) * A, (9 - j) * A, 1) for j in range(19) for i in range(8) if i in (0, 7) or j in (0, 18)]
    for n, (x, z, ic) in enumerate(P):
        h, t = boy(x, z); onde = z > 52
        if not h and not onde: (r.random() < .5) and B.box(MA[n % 4], (x, Y0 + .2, z), (2.69, .42, 2.69)); continue
        govde(B, MA[n % 4] if t != 2 else M2, x, z, max(h, 1.7 if onde else h), True, t != 2, onde)
    B.push(tr(18.54, 0, 0) @ ry(pi / 2)); y = Y0 + 1.4 + 18.3; [B.box(M0, (-18.54, y + .5 + d, 0), (6.9, h_, w)) for d, h_, w in ((0, 1.0, 1.7), (.86, .72, 1.9))]; B.pop()
    for x in (-1.5, -.5, .5, 1.5):   # ön odanın on iki sütunu
        for j in (8, 7, 6): govde(B, MA[(j + int(x * 2)) % 4], x * A, j * A, 1.9 + 3.2 * r.random(), True, True, 0)
    # devrilmiş sütun: gövde tamburları sıra sıra yatıyor
    for i in range(11): B.push(yercer(-30 - i * 1.42, -30 - .5 * i, .32 + pi / 2, .84) @ rx(pi / 2 + .24)); B.cyl(MA[i % 4], (0, 0, 0), 1.0 - .008 * i, 1.0, 26); B.pop()
    return B
def medusa(B, mat, W=2.0, sac=9):
    """Friz bloğundaki Medusa başı: gür kıvırcık saç, çatık kaş, küt burun"""
    K = [(0, .98, 0, 1.32, .52, .54, .36), (0, .66, 0, .95, .34, .46, .38), (0, 1.36, 0, 1.4, .4, .4, .4), (0, 1.26, 0, 1.0, .07, .115, .56), (-.085, .99, .085, .99, .075, .075, .49), (-.27, .93, -.25, .9, .2, .2, .46), (.27, .93, .25, .9, .2, .2, .46), (-.13, .79, .13, .79, .045, .045, .46), (-.1, .72, .1, .72, .06, .06, .45), (0, .56, 0, .58, .16, .16, .44)] + [z for s in (-1, 1) for z in ((s * .4, 1.36, s * .24, 1.4, .06, .065, .45), (s * .24, 1.4, s * .07, 1.29, .065, .07, .47), (s * .31, 1.2, s * .17, 1.19, .06, .06, .43), (s * .24, 1.195, s * .24, 1.2, .028, .028, -.07))]
    for i in range(sac * 2 + 1):
        a = -.55 + (pi + 1.1) * i / (sac * 2)
        for R, w, h in ((.6, .13, .36), (.76, .14, .3), (.9, .12, .2)): c = a + .1 * (R > .7); K += [(R * cos(c), 1.08 + R * .92 * math.sin(c), (R + .08) * cos(c + .16), 1.08 + (R + .08) * .92 * math.sin(c + .16), w, w * .7, h * (1 + .12 * (i % 2)))]
    kabart(B, mat, W, 2.05, 74, 76, K)
def avlu():
    B = Builder(); r = random.Random(3); q, w = 11.9, 14.6; zb, zk = -42.4, 14.6
    U = lambda t, h=9.6, a=1.6: (lambda x: h + a * math.sin(x * .21 + t) + .9 * float(gur(x * .5, t)))   # yıkık üst kenar (kot)
    # dış kabuk: kuzey, güney, batı duvarı; iç yüz: 5,2 m düz kaide, üstünde 3,49 m geniş yassı sütun ayakları
    def yan(a, b, h, t, y0=-.6, ay=True):
        M, L = cerceve(a, b); B.push(M); nisduv(B, DU, L, y0, 6.4, 2.7, (), DU, DI, DI, adim=6); tasust(B, (DU, DU, DI, boya('#ccc4b2', 'kirectasi')), L, 6.4, h, 2.7, .62, 1.7, int(L * 7)); B.pop()
        if not ay: return
        B.push(M @ tr(L, 0, -2.7) @ ry(pi)); n = 11; f = lambda x: h(L - x); profil(B, M1, .4, L - .4, [(-.1, 4.9), (.86, 4.9), (.98, 5.1), (.98, 5.3), (.8, 5.45), (-.1, 5.45)]); B.box(M3, (L / 2, 2.2, .4), (L - .8, 5.6, .84)); profil(B, M1, .4, L - .4, [(-.1, -.6), (1.05, -.6), (1.05, .35), (.9, .55), (-.1, .55)])
        for i in range(n):
            x = L * (i + .5) / n; t_ = max(6.38, 6.4 + .62 * math.floor((min(f(x - 1.6), f(x), f(x + 1.6)) - 6.4 - .2) / .62)); B.box(M0, (x, (5.4 + t_) / 2, .22), (2.05, t_ - 5.4, .46)); profil(B, M1, x - 1.14, x + 1.14, [(-.02, 5.4), (.62, 5.4), (.62, 5.62), (.52, 5.76), (.56, 5.9), (.46, 6.0), (-.02, 6.0)])
        B.pop()
    yan((w, zk - .2), (w, zb - 1.35), U(1), 1); yan((-w, zb - 1.35), (-w, zk - .2), U(4), 2); yan((w - .01, zb - 1.35), (-w + .01, zb - 1.35), U(7, 8.8), 3)
    yan((w, 43.75), (w, zk - .2), U(2, 9.4, 2.2), 4, ay=False); yan((-w, zk - .2), (-w, 43.75), U(5, 8.6, 2.0), 5, ay=False)
    # ön oda ile kâhin odası arasındaki duvar: eşiği 1,5 m yüksekte büyük kapı; iki yanında geçit ağızları
    M, L = cerceve((-q, 27.85), (q, 27.85)); B.push(M); c = L / 2; O = [dict(x0=c - 10.6, x1=c - 9.3, y0=Y0, y1=Y0 + 2.25), dict(x0=c - 2.81, x1=c + 2.81, y0=YK, y1=13.4), dict(x0=c + 9.3, x1=c + 10.6, y0=Y0, y1=Y0 + 2.25)]; h = lambda x: 7.8 + .8 * math.sin(x) if abs(x - c) > 5.2 else 12.0 + .7 * math.sin(x * 2); o2 = dict(O[1], y1=99)
    for a, b, oo in ((0, c - 2.81, O[:1]), (c + 2.81, L, O[2:])): B.push(tr(a, 0, 0)); tasust(B, (DU, DU, DI), b - a, 6.6, (lambda x, a=a: h(x + a)), 2.7, .62, 1.7, int(a) + 5); nisduv(B, DU, b - a, Y0 - .5, 6.6, 2.7, [dict(e, x0=e['x0'] - a, x1=e['x1'] - a) for e in oo], DU, M1, DI, adim=1.1); B.pop()
    [soveler(B, M1, O[i], .26, .08, alt=False) for i in (0, 2)]; [B.box(M0, (c + s * 3.2, (YK + 11.4) / 2, .08), (.8, 11.4 - YK, .5)) for s in (-1, 1)]; B.box(M0, (c, (Y0 + YK) / 2, -.6), (7.6, YK - Y0 + .02, 1.7)); profil(B, M1, c - 3.8, c + 3.8, [(.2, YK - .3), (.32, YK - .22), (.32, YK), (.2, YK)]); B.pop()
    # kâhin odası (yer kotu 5,0) ve avluya bakan üç kapı
    cx = 7.02; yatay(B, ZE, [(-cx - 1.2, zk - 1.2), (cx + 1.2, zk - 1.2), (cx + 1.2, 25.2), (-cx - 1.2, 25.2)], YK + .01); yatay(B, ZE, [(-2.81, 25.1), (2.81, 25.1), (2.81, 27.05), (-2.81, 27.05)], YK + .012)
    [yduv(B, a, b, 3.4, 1.6, [], DU, y=YK, s=20 + i, am=.9, dip=.05) for i, (a, b) in enumerate((((-cx, 25.2), (-cx, 16.3)), ((cx, 16.3), (cx, 25.2))))]
    M, L = cerceve((cx + 1.6, zk - .1), (-cx - 1.6, zk - .1), YK); B.push(M); tasust(B, (DU, DI, DU), L, 4.0, lambda x: 4.9 + .9 * math.sin(x * .6), 1.7, .55, 1.5, 9); nisduv(B, DU, L, -.05, 4.0, 1.7, [dict(x0=L / 2 + d - .95, x1=L / 2 + d + .95, y0=0, y1=3.4) for d in (-4.7, 0, 4.7)], DU, M1, DI, adim=1.1); [B.cyl(M0, (L / 2 + s * 2.35, 1.5, .1), .62, 3.0 + s * .8, 24) for s in (-1, 1)]; [B.lathe(M1, [(.86, 0), (.9, .12), (.8, .24), (.84, .36), (.66, .42)], (L / 2 + s * 2.35, 0, .1), 24) for s in (-1, 1)]; B.pop()
    [kolon(B, M1, s * 2.65, 20.8, YK, 7, .52, 'ion', True, False, 20, kir=1.4 + .5 * s) for s in (-1, 1)]
    # avluya inen 24 basamak, iki yanında geçitlerin çıktığı küçük kapı yapıları
    basamak(B, (0, zk - 1.25, YK), (0, 3.65, 0), 15.25, M0, .209, .4, False, M1); [B.box(DU, (s * 7.95, 2.3, 8.35), (.66, 5.8, 10.7)) for s in (-1, 1)]
    for s in (-1, 1):
        x0, x1 = sorted((s * 8.28, s * 10.95)); a, b = sorted((s * 9.3, s * 10.6)); M, L = cerceve((x1, 3.0), (x0, 3.0)); B.push(M); m = L - ((a + b) / 2 - x0); nisduv(B, DU, L, -.5, 5.6, .9, [dict(x0=m - .65, x1=m + .65, y0=0, y1=2.25)], DU, M1, DI); soveler(B, M1, dict(x0=m - .65, x1=m + .65, y0=0, y1=2.25), .24, .07, alt=False); B.pop(); yatay(B, DI, [(x0 - .3, 3.0), (x1 + 1.0, 3.0), (x1 + 1.0, zk - .1), (x0 - .3, zk - .1)], 5.6); yatay(B, ZE, [(a - .02, 27.9), (b + .02, 27.9), (b + .02, 25.15), (a - .02, 25.15)], Y0 + .012); yatay(B, ZE, [(a - .02, 3.9), (b + .02, 3.9), (b + .02, 2.9), (a - .02, 2.9)], .012); yatay(B, DI, [(x0 - .3, zk - .2), (x1 + 1.0, zk - .2), (x1 + 1.0, 25.3), (x0 - .3, 25.3)], 6.58)
        # tonozlu geçit: ön odadan avluya 3,5 m iner
        n = 24; Z_ = np.linspace(25.2, 3.88, n + 1); yz = lambda z: float(np.interp(z, [4.2, 25.2], [0, Y0])); W_ = boya('#cdc5b5', 'kirectasi')
        for za, zb_ in zip(Z_, Z_[1:]):
            ya, yb = yz(za), yz(zb_); u, v = 25.2 - za, 25.2 - zb_; B.face(ZE, [(a - .02, ya + .01, za), (b + .02, ya + .01, za), (b + .02, yb + .01, zb_), (a - .02, yb + .01, zb_)], [(0, u), (1.3, u), (1.3, v), (0, v)], toward=V(0, 99, za))
            for x, t in ((a, 1), (b, -1)): B.face(W_, [(x, ya, za), (x, yb, zb_), (x, yb + 2.25, zb_), (x, ya + 2.25, za)], [(u, 0), (v, 0), (v, 2.25), (u, 2.25)], toward=V(x + t * 9, ya, za))
            for i in range(8): t0, t1 = pi * i / 8, pi * (i + 1) / 8; m = (a + b) / 2; e = lambda t, y, z: (m + .65 * cos(t), y + 2.25 + .65 * math.sin(t), z); B.face(W_, [e(t0, ya, za), e(t1, ya, za), e(t1, yb, zb_), e(t0, yb, zb_)], [(t0, u), (t1, u), (t1, v), (t0, v)], toward=V(m, ya + 1.5, (za + zb_) / 2), smooth=True)
    yatay(B, TP, [(-11.2, -41.5), (11.2, -41.5), (11.2, 4.2), (-11.2, 4.2)], .0)
    # naiskos temeli ve kutsal kaynak
    nz = -29.5; [B.box((M1, M0, M3)[k], (0, .12 + .28 * k, nz), (8.59 - .7 * k, .3, 14.54 - .7 * k)) for k in range(3)]
    for a, b, h, s in (((-3.4, nz + 3.6), (-3.4, nz - 6.3), 1.3, 1), ((3.4, nz - 6.3), (3.4, nz + 3.6), 1.7, 2), ((3.4, nz - 6.3), (-3.4, nz - 6.3), 1.1, 3), ((-3.4, nz + 3.6), (-1.1, nz + 3.6), .9, 4), ((1.1, nz + 3.6), (3.4, nz + 3.6), 1.0, 5)): yduv(B, *((b, a) if s in (1, 2, 3) and False else (a, b)), h, .8, [], M1, y=.84, s=s, am=.5, dip=.05)
    [B.lathe(M0, [(.5, 0), (.54, .1), (.48, .2), (.5, .3), (.4, .34), (.38, .34 + h), (0, .36 + h)], (x, .84, nz + 6.1), 20) for x, h in ((-3.2, .5), (-1.07, .1), (1.07, .9), (3.2, .2))]
    B.push(tr(-6.8, 0, -14)); B.lathe(MO, [(1.25, 0), (1.25, .55), (.85, .55), (.85, .1), (0, .1)], (0, 0, 0), 22); B.lathe('su', [(.86, .22), (0, .22)], (0, 0, 0), 22); B.pop()
    # duvara kazınmış yapı çizimleri: kuzey duvarın alt kaidesi
    B.face('img:cizim', [(11.06, .9, -9.5), (11.06, .9, -17.5), (11.06, 4.1, -17.5), (11.06, 4.1, -9.5)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(-99, 2, -13))
    for i in range(26):
        x, z = r.uniform(-9, 9), r.uniform(-39, 0)
        if abs(x) < 5.6 and -38 < z < -20 or math.hypot(x + 6.8, z + 14) < 2.4 or abs(x) < 2.2 or (x > 5 and -20 < z < -7): continue
        B.push(yercer(x, z, r.uniform(0, 6), .3)); B.box(r.choice(MA), (0, 0, 0), (r.uniform(.8, 1.7), .75, r.uniform(.6, 1.0))); B.pop()
    return B
def cevre():
    B = Builder(); r = random.Random(5)
    for i, (x, z, w) in enumerate(((-9.5, 80, .35), (-13.2, 77.4, .5), (13, 78.5, -.4))):   # friz blokları
        y = z1(x, z); B.push(yercer(x, z, w, y)); B.box(M1, (0, .3, -.4), (3.0, .9, 1.4)); B.box(M0, (0, 1.75, -.45), (2.9 if i else 2.4, 2.1, 1.0)); B.push(tr(0, .72, .06)); medusa(B, M0, 2.3); B.pop(); B.box(M1, (0, 2.95, -.35), (3.1, .34, 1.35)); B.pop()
    # yuvarlak sunak ve kuyu
    B.push(tr(0, 0, 68.6)); silindir(B, DI, 0, 0, 0, 4.0, lambda a: .85 + .25 * float(gur(cos(a) * 3, math.sin(a) * 3, 0, 4)) if abs(((a - pi / 2 + pi) % (2 * pi)) - pi) > .28 else .05, .8, 36); B.cyl(TP, (0, .06, 0), 3.2, .12, 30); B.pop(); silindir(B, MO, 10.5, 66.8, 0, 1.35, .8, .4, 22); B.cyl('su', (10.5, .1, 66.8), .96, .1, 22)
    # çukurun istinat duvarı
    for a, b in ((CK[0], CK[7]), (CK[1], CK[0]), (CK[2], CK[1]), (CK[7], CK[6]), (CK[3], CK[2])):
        M, L = cerceve(a, b); B.push(M @ tr(0, 0, -.9)); duvar(B, MO, L, -.6, lambda x: 4.2 + .7 * float(gur(x * .2, a[0])), (), adim=3); n = int(L / 3); [B.face(MO, [(L * i / n, 4.2 + .7 * float(gur(L * i / n * .2, a[0])), 0), (L * (i + 1) / n, 4.2 + .7 * float(gur(L * (i + 1) / n * .2, a[0])), 0), (L * (i + 1) / n, 4.0, -5), (L * i / n, 4.0, -5)], toward=V(L / 2, 99, 0)) for i in range(n)]; B.pop()
    # taş tarlası: kazıdan çıkan bloklar sıralı
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if (abs(a) > 31.5 or abs(b) > 62) and float(yk_(np.array(a), np.array(b))) > 1 and math.hypot(a, b - 68.6) > 5.5 and math.hypot(a - 10.5, b - 66.8) > 2.6 and not (abs(abs(a) - 11.5) < 4.5 and 74 < b < 83) and not (a < -28 and -42 < b < -26) and abs(a) < 43 and b > -69 else None)(q.uniform(-43, 43), q.uniform(-69, 73)), 250, 8, MA, .62)
    for i in range(16): x = -40 + (i % 2) * 2.6; z = -20 + i * 4.4; devrik(B, MA[i % 4], x, z, z1(x, z), .98, .9 + .2 * (i % 3), .1 * (i % 5), 0, 24) if float(yk_(np.array(x), np.array(z))) > 1.4 else None
    # basamaklardaki oturma yeri olarak kullanım ve aslan
    y = z1(24, 66); B.push(yercer(24, 66, -.9, y)); B.box(M1, (0, .3, 0), (2.4, .7, 1.1)); heykel(B, M0, [((-.7, 1.0, 0), (.6, 1.05, 0), .34, .36), ((.75, 1.3, .05), (.95, 1.42, .1), .33, .27), ((1.1, 1.28, .12), (1.22, 1.25, .13), .15, .12), ((.6, .85, .25), (1.15, .75, .28), .12, .11), ((.6, .85, -.25), (1.15, .75, -.22), .12, .11), ((-.7, .85, .3), (-.1, .76, .34), .16, .11), ((-.7, .85, -.3), (-.1, .76, -.34), .16, .11), ((-1.0, 1.0, 0), (-.7, .75, .42), .06, .05)], .06, puruz=.01); B.pop()
    levha(B, 3.6, 88, -.25, z1(3.6, 88), 'DİDYMA|Apollon Tapınağı'); levha(B, -17.6, 60.8, -.3, z1(-17.6, 60.8), 'YEDİ BASAMAK'); levha(B, 6.6, 1.0, pi, .0, 'İÇ AVLU|adyton'); [bank(B, x, z, w, z1(x, z)) for x, z, w in ((-38, 30, pi / 2), (39, -10, -pi / 2), (6.6, 84, -1.2))]; return B
def uzak():
    U = Builder(); r = random.Random(12); K = 0
    while K < 210:
        x, z = r.uniform(-420, 420), r.uniform(-360, 420)
        if float(cokuz(np.array(x), np.array(z), CK)) < 14: continue
        K += 1; d = math.hypot(x, z); evuzak(U, x, z, r.choice((0, pi / 2)) + r.uniform(-.1, .1), r.uniform(9, 14), r.uniform(8, 11), 2 if d < 170 else r.choice((2, 3, 4)), 2.9, z1(x, z), boya(r.choice(('#f1ede2', '#ece2cc', '#e8dcc6'))), boya(r.choice(('#f4f0e6', '#efe4d0', '#e9d9c0'))), K, duz=d > 170 and K % 3 > 0)
    return U
def model(): return {'taban': taban(), 'sutun': sutunlar(), 'avlu': avlu(), 'cevre': cevre(), 'uzak-koy': uzak()}
def serp(r):
    L = []; ok = lambda x, z: float(cokuz(np.array(x), np.array(z), CK)) < -1.6 and (abs(x) > 31 or abs(z) > 60.6) and float(yk_(np.array(x), np.array(z))) > .5 and math.hypot(x, z - 68.6) > 4.4
    for _ in range(4200): x, z = r.uniform(-46, 46), r.uniform(-72, 104); ok(x, z) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    for _ in range(380): x, z = r.uniform(-150, 150), r.uniform(-160, 190); float(cokuz(np.array(x), np.array(z), CK)) > 6.5 and L.append((r.choice((10, 14, 11, 12, 5, 7)), x, z, r.uniform(4, 9), .95))
    L += [(12, -6.4, -10.6, 4.6, 1)]; return L   # kaynağın yanındaki defne
DURAK = [('medusa', -7.2, z1(-7.2, 83.2), 83.2), ('sunak', 0, 0, 74), ('basamak', -19, 0, 61.6), ('kaide', -5.3, Y0, 50.4), ('dev', 21.2, Y0, 18.5), ('esik', 0, Y0, 30), ('gecit', -9.95, 2, 16), ('kaynak', -4.4, 0, -14), ('cizim', 8.2, 0, -13.5), ('kahin', 0, YK, 18)]
