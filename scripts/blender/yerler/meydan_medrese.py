"""Meydan Medresesi (Hakkâri, Biçer Mahallesi, 1700-1701): iki katlı, açık avlulu, dört yanı revaklı medrese. Cephe (güney) = +z, batı = -x.
Plan: M. Top 1998 (üst kat rölövesi), dış ölçü 23,40 × 18,25 m. Alt katın doğu odaları, merdivenin yeri, kat yükseklikleri, eşya ve meydan temsilîdir (docs/YENILEME-DOGU-ANADOLU.md)."""
from akd_kit import *
from konak_kit import sedir, kiyafet, pano, hali_, duvarhali, masa_
YASAK = {'koyu', 'su', 'cam'}; D, KT, CP, CO = 'img:d-derz', 'img:d-kemertasi', 'img:d-cephe', 'img:d-cepheok'
gy.TILE.update({D: 2.4, KT: 1.0, CP: 3.2, CO: 3.2, 'img:lale': 1.0, 'img:sahide0': 1.0, 'img:sahide1': 1.0, 'img:kitabe': 1.0}); gy.MATS.update({D: ('#5b4038', .9, 0), KT: ('#5b4038', .9, 0), CP: ('#8b7f72', .9, 0), CO: ('#b08d63', .9, 0), 'img:lale': ('#8f8a6a', .8, 0), 'img:sahide0': ('#7f8472', .9, 0), 'img:sahide1': ('#7f8472', .9, 0), 'img:kitabe': ('#cfc4ae', .8, 0)})
GR = boya('#b9bab8', 'andezit'); GK = boya('#8d8c8a', 'andezit'); DZ = boya('#c2c0bb', 'doseme'); PM = boya('#d9b9ad', 'doseme'); AK = boya('#f3efe6', 'siva'); OK = boya('#c9a06a', 'kesme'); BY = boya('#f2f1ec', 'siva'); KM = boya('#7d6a60', 'andezit')
X, Z, DX = 11.7, 9.125, .87; K = 3.6; UST = 7.0; SP = (2.0, K + 1.65); CX = (-2.65, -.56, 2.25, 4.38); CZ = (-5.59, -2.8, -.06, 2.51, 5.23); RX, RZ = (-4.43, 6.07), (-8.0, 8.0)
BATI = [(4.81, 8.0, 7.2), (.61, 3.69, 3.0), (-3.72, -.51, -1.2), (-8.0, -4.84, -5.55)]; WX = (-10.54, -5.54); EX = (7.19, 10.6); MY = -1.05   # oda: z0, z1, kapının ekseni; MY: meydan kotu
MZ0, MZ1 = 3.3, 7.0; HX, HZ = 4.72, 4.35   # merdiven ve üst kattaki boşluğu
BAS = (DX - 3, MY, 29, -.1); SINIR = [(-15, 36), (17, 36), (17, 9.5), (X, 9.5), (X, -9), (-X, -9), (-X, 9.5), (-15, 9.5)]
W_ = (1, .84, .62); ISIK = {'dis': (3072, 30), 'avlu': (4096, 40), 'odalar': (3072, 44), 'meydan': (3072, 24), 'uzakkent': (1024, 4)}; GUNES = ((-.42, .72, .52), 3.1, (1, .95, .86)); TAVAN = 60
LAMBA = [(-8, 2.5, (a + b) / 2, 62, W_, .25) for a, b, _ in BATI] + [(-8, K + 2.5, -2.1, 60, W_, .25)] + [(8.9, y + 2.6, z, 70, W_, .25) for y in (0, K) for z in (-1.4, -5.6)] + [(DX, 2.5, 6.8, 26, W_, .2), (5.3, 2.7, -6.9, 14, W_, .2), (-3.6, 2.7, 6.8, 14, W_, .2)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z - 10); d = yumusak((np.hypot(np.maximum(np.abs(x) - 30, 0), np.maximum(np.abs(z - 14) - 32, 0))) / 60)
    h = MY - .06 + d * (-(z - 10) * .05 + 2.0 * fgur(x * .02, z * .02, 0, 3)); u = yumusak((r - 280) / 1500); s = np.abs(fgur(x * .0016, z * .0016, 0, 7, 5))
    return np.where(r > 40, h - np.clip(-(z - 10) * .05, -14, 14) * yumusak((r - 300) / 300) * d, h) + u * (260 + 560 * (.75 - s) + 60 * fgur(x * .008, z * .008, 0, 9)) + 78 * np.exp(-(((x + 330) / 95) ** 2 + ((z + 190) / 80) ** 2) * 1.0)
z1 = sf(zemin)
def renk(x, z, y, ny):
    n = np.clip(.5 + .6 * fgur(x * .04, z * .04, 0, 1) + .25 * fgur(x * .3, z * .3, 0, 2), 0, 1); g = karis(linr('#8a9558'), linr('#b3a274'), n); g = karis(g, linr('#94877a'), yumusak((.86 - ny) / .2) * .9); return karis(g, linr('#a39a80'), yumusak((np.hypot(x, z) - 300) / 700) * .55)
ARAZI = dict(cx=0, cz=10, yari=110, R=2600, n=300, mal='cim', isik=90)
kem = lambda a, b, y0, y1: dict(x0=a, x1=b, y0=y0, y1=y1, b='kemer', k=14)
def halka(B, o, z, w=.27, d=.6, ad=.24):
    """Beyaz derzli kemer taşları: öndeki halka ve kemer karnı"""
    r = (o['x1'] - o['x0']) / 2; c = (o['x0'] + o['x1']) / 2; n = max(7, round(pi * r / ad)) | 1; k = n * 2; P = lambda q, i: (c - q * cos(pi * i / k), o['y1'] + q * sin(pi * i / k))
    for i in range(k):
        a, b, e, f = P(r, i), P(r, i + 1), P(r + w, i + 1), P(r + w, i); u = [i / 2, (i + 1) / 2]; m = V(c, o['y1'], z)
        for s, zz in ((1, z + .018), (-1, z - d - .018)): B.face(KT, [(*a, zz), (*b, zz), (*e, zz), (*f, zz)], [(u[0], 0), (u[1], 0), (u[1], 1), (u[0], 1)], toward=V(c, o['y1'], zz + s * 99))
        B.face(KT, [(*a, z + .018), (*b, z + .018), (*b, z - d - .018), (*a, z - d - .018)], [(u[0], 0), (u[1], 0), (u[1], 2), (u[0], 2)], toward=m - V(0, 0, d / 2))
def bay_(B, x0, x1, z0, z1_, y, H=1.2, k=12):
    """Beyaz sıvalı çapraz tonoz gözü"""
    T = [-cos(i / k * pi) for i in range(k + 1)]; cx, cz, w, d = (x0 + x1) / 2, (z0 + z1_) / 2, (x1 - x0) / 2, (z1_ - z0) / 2; h = lambda a, c: H * max(math.sqrt(max(0, 1 - a * a)), math.sqrt(max(0, 1 - c * c)))
    P = [[(cx + a * w, y + h(a, c), cz + c * d) for c in T] for a in T]
    for i in range(k):
        for j in range(k): q = [P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]]; [B.face(AK, t, [(p[0], p[2]) for p in t], toward=V(cx, y - 9, cz)) for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3]))]
def direk(B, x, z, i, h):
    """Her biri ayrı başlıklı yuvarlak sütun"""
    r = .235; B.box(GR, (x, .11, z), (.68, .22, .68)); B.lathe(GR, [(.33, .22), (.345, .27), (.33, .32), (.27, .35), (.29, .39), (.25, .43), (r, .47), (r * .97, h - .5)], (x, 0, z), 18); t = i % 4; b = h - .5
    if t == 0: B.lathe(GR, [(r * .97, b), (.3, b + .03), (.3, b + .08), (.25, b + .1), (.38, b + .34)], (x, 0, z), 8, (0, pi / 8, 0))
    elif t == 1: B.lathe(GR, [(r * .97, b), (.24, b + .02), (.24, b + .14), (.36, b + .34)], (x, 0, z), 8, (0, pi / 8, 0)); n = 22; [B.box(GR, (x + .265 * cos(a), b + .08, z + .265 * sin(a)), (.045, .13, .06), (.5, -a + pi / 2, 0)) for a in [2 * pi * q / n for q in range(n)]]
    elif t == 2: B.lathe(GR, [(r * .97, b), (.29, b + .04), (.24, b + .08), (.31, b + .13), (.25, b + .17), (.37, b + .34)], (x, 0, z), 18)
    else: B.lathe(GR, [(r * .97, b), (.27, b + .03), (.27, b + .07), (.4, b + .34)], (x, 0, z), 4, (0, pi / 4, 0))
    B.box(GR, (x, h - .08, z), (.62, .165, .62))
def demirk(B, a, b, y, h=.95):
    """Dövme demir korkuluk: petek desen"""
    M, L = cerceve(a, b, y); B.push(M); [B.box('demir', (L / 2, q, 0), (L, .035, .035)) for q in (.06, h * .86, h)]; n = max(1, round(L / .2)); s = L / n
    for i in range(n + 1): x = min(L - .012, max(.012, i * s)); B.box('demir', (x, .16, 0), (.016, .2, .016)); B.box('demir', (x, .73, 0), (.016, .2, .016))
    for i in range(n):
        c = (i + .5) * s
        for e in (-1, 1): B.box('demir', (c + e * s * .25, .345, 0), (.014, .2, .014), (0, 0, e * -.44)); B.box('demir', (c + e * s * .25, .545, 0), (.014, .2, .014), (0, 0, e * .44))
    B.pop()
def fener(B, x, y, z): B.box('demir', (x, y + .42, z), (.02, .5, .02)); B.lathe('isik-sari', [(0, 0), (.06, .02), (.075, .2), (0, .22)], (x, y - .06, z), 6); B.lathe('demir', [(.1, .2), (.05, .3), (0, .34)], (x, y - .06, z), 6); B.lathe('demir', [(0, -.08), (.05, -.02), (.085, .01), (0, .012)], (x, y - .06, z), 6)
def halat(B, mat, P, r=.1, tur=4.2, seg=.055, yan=12):
    """Eğri boyunca burmalı silme (cephe düzleminde)"""
    P = np.array(P, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = int(L[-1] / seg); S = np.linspace(0, L[-1], n + 1); Q = np.stack([np.interp(S, L, P[:, 0]), np.interp(S, L, P[:, 1])], -1); T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; G = []
    for s, q, t in zip(S, Q, T):
        R = []
        for i in range(yan + 1): a = 2 * pi * i / yan; k = r * (.82 + .26 * abs(cos(1.5 * a - s * tur * pi))); R.append((q[0] - t[1] * k * cos(a), q[1] + t[0] * k * cos(a), k * sin(a)))
        G.append(R)
    for j in range(n):
        for i in range(yan): m = (Q[j] + Q[j + 1]) / 2; B.face(mat, [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]], out=V(m[0], m[1], 0), smooth=True)
def dis():
    B = Builder(); t = Z - 8.0; B.push(tr(0, 0, Z)); n = dict(x0=DX - 1.28, x1=DX + 1.28, y0=0, y1=2.95, b='sivri', k=18); kp = dict(x0=DX - .6, x1=DX + .6, y0=0, y1=1.88); P = [dict(x0=c - .31, x1=c + .31, y0=K + .5, y1=K + 1.4) for c in (-1.49, 3.23, 9.0)] + [dict(x0=8.95, x1=9.3, y0=1.6, y1=2.1)]
    duvar(B, CP, 2 * X, MY - .8, UST, [n] + P, x0=-X, adim=2); soge(B, CP, n, .42, esik=False); B.push(tr(0, 0, -.42)); duvar(B, CP, 2.7, 0, 4.6, [kp], x0=DX - 1.35); soge(B, GK, kp, t - .42, esik=False); B.pop()
    r = random.Random(3)   # onarımda yenilenen açık taşlar
    for j in range(5):
        y0, y1 = UST - .32 * (j + 1), UST - .32 * j; a = (-X + .5 + 4.2 * (j / 4) ** 1.2 + r.uniform(-.5, .5), X - .3 - 4.4 * (j / 4) ** 1.1 + r.uniform(-.5, .5))
        cut = sorted([a[0], a[1]] + [v for o in P[:3] if o['y0'] < y1 and o['y1'] > y0 for v in (o['x0'], o['x1'])]); [B.face(CO, [(p, y0, .012), (q, y0, .012), (q, y1, .012), (p, y1, .012)], toward=V(p, y0, 99)) for p, q in zip(cut[::2], cut[1::2]) if q > p]
    B.push(tr(0, 0, .015)); K_ = kenar(n, 40); yol = [(n['x0'], .3)] + [(x, ust(n, x)) for x in K_] + [(n['x1'], .3)]; C = V(DX, 2.4, 0)
    gen = lambda w: [(DX + (x - DX) * (1 + w / 1.28), y if y <= .31 else y + w * max(0, (y - 2.95) / 1.4)) for x, y in yol]; halat(B, OK, gen(.24), .1); halat(B, GK, gen(.42), .055, 0); halat(B, GK, gen(.05), .05, 0); B.pop()
    q = np.array(gen(.0)); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; m = int(s[-1] / .17)   # nişin içindeki küçük mukarnas dizisi
    for i in range(m):
        a = (i + .5) * s[-1] / m; x, y = np.interp(a, s, q[:, 0]), np.interp(a, s, q[:, 1]); x2 = DX + (x - DX) * .93; y2 = y - .09 * max(0, (y - 2.95) / 1.4); B.lathe(OK, [(0, -.075), (.05, -.05), (.08, .02), (.08, .06), (0, .075)], (x2, y2, -.2), 8)
    B.box(OK, (DX, 2.36, -.38), (2.5, .1, .1)); [B.lathe(OK, [(0, -.09), (.06, -.06), (.085, .03), (.085, .09)], (DX - 1.15 + i * .192, 2.24, -.37), 8) for i in range(13)]; soveler(B, GK, kp, .2, .05, -.42, alt=False); B.box(GK, (DX, 2.72, -.41), (1.8, .06, .06))
    B.box(GK, (DX, 3.16, -.4), (1.34, .5, .06)); B.face('img:kitabe', [(DX - .6, 2.96, -.365), (DX + .6, 2.96, -.365), (DX + .6, 3.36, -.365), (DX - .6, 3.36, -.365)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(DX, 3, 99))
    for o in P: soge(B, CP, o, .35); B.face('koyu', [(o['x0'], o['y0'], -.35), (o['x1'], o['y0'], -.35), (o['x1'], o['y1'], -.35), (o['x0'], o['y1'], -.35)], toward=V(0, 5, 99)); [B.box('demir', (o['x0'] + (o['x1'] - o['x0']) * i / 4, (o['y0'] + o['y1']) / 2, -.1), (.022, o['y1'] - o['y0'], .022)) for i in (1, 2, 3)]; [B.box('demir', ((o['x0'] + o['x1']) / 2, o['y0'] + (o['y1'] - o['y0']) * i / 5, -.1), (o['x1'] - o['x0'], .022, .022)) for i in (1, 2, 3, 4)]
    B.pop()
    for a, b, O in (((X, Z), (X, -Z), [(10.0, K), (13.2, K), (10.0, 0), (13.2, 0)]), ((X, -Z), (-X, -Z), []), ((-X, -Z), (-X, Z), [(Z + (p + q) / 2, y) for p, q, _ in BATI for y in (0, K)])):
        M, L = cerceve(a, b); B.push(M); A = [dict(x0=c - .19, x1=c + .19, y0=y + 1.2, y1=y + 2.0) for c, y in O]; duvar(B, CP, L, MY - 5, UST, A, adim=2); [(soge(B, CP, o, .4), B.face('isik-gun', [(o['x0'], o['y0'], -.4), (o['x1'], o['y0'], -.4), (o['x1'], o['y1'], -.4), (o['x0'], o['y1'], -.4)], toward=V(0, 5, 99))) for o in A]; B.pop()
    # çatı: avluya açık, kenarı koyu saç
    x0, x1, z0, z1_ = CX[0] + .3, CX[-1] - .3, CZ[0] + .3, CZ[-1] - .3; Y = UST + .14; e = .22
    for q in ((-X - e, X + e, z1_, Z + e), (-X - e, X + e, -Z - e, z0), (-X - e, x0, z0, z1_), (x1, X + e, z0, z1_)): B.box('sac', ((q[0] + q[1]) / 2, Y, (q[2] + q[3]) / 2), (q[1] - q[0], .14, q[3] - q[2]))
    B.box('demir', (0, Y - .1, Z + .12), (2 * X + .3, .12, .22)); [B.box('demir', (s * (X + .12), Y - .1, 0), (.22, .12, 2 * Z)) for s in (-1, 1)]; B.box(OK, (-8.2, 7.8, 6.6), (.55, 1.3, .55)); B.box(OK, (-8.2, 8.5, 6.6), (.7, .12, .7)); return B
def revak(B, kat):
    y0, sp = (0, SP[0]) if not kat else (K, SP[1]); ust_ = 3.42 if not kat else UST + .07; T = .6
    for a, b, C in (((CX[-1] + .3, CZ[0] + .3), (CX[0] - .3, CZ[0] + .3), [CX[-1] + .3 - c for c in CX[::-1]]), ((CX[0] - .3, CZ[-1] - .3), (CX[-1] + .3, CZ[-1] - .3), [c - CX[0] + .3 for c in CX]), ((CX[0] + .3, CZ[0] + .3), (CX[0] + .3, CZ[-1] - .3), [c - CZ[0] - .3 for c in CZ]), ((CX[-1] - .3, CZ[-1] - .3), (CX[-1] - .3, CZ[0] + .3), [CZ[-1] - .3 - c for c in CZ[::-1]])):
        a, b = (b, a) if b[1] == a[1] or True else (a, b)
        M, L = cerceve(a, b); C = sorted(L - c for c in C); B.push(M)   # +z avluya bakar
        O = [kem(p + .28 if p > .01 else .02, q - .28 if q < L - .01 else L - .02, sp if not kat else y0, sp) for p, q in zip(C, C[1:])]; nisduv(B, D, L, sp if not kat else y0 - .02, ust_, T, O, D, D, D, uclar=False, adim=1.4, esik=False)
        for o in O: halka(B, o, 0, .27, T); B.tube('demir', [(o['x0'] - .1, sp + .1, -T / 2), (o['x1'] + .1, sp + .1, -T / 2)], .022, 6)
        if kat:
            for o in O: demirk(B, (o['x0'], -.3), (o['x1'], -.3), y0)
        yy = 3.5 if not kat else UST - .06; B.box(D, (L / 2, yy, .05), (L + (.12 if L > 7.8 or True else 0), .16, .16)); B.tube(KM, [(-.06, yy + .02, .14), (L + .06, yy + .02, .14)], .055, 8); B.pop()
def tasma(B, kat):
    """Sütundan duvara atılan kemerler ve aralarındaki tonozlar"""
    sp = SP[kat]; top = K - .06 if not kat else UST; q = .5
    def ark(M, L, atla=False): B.push(M); o = kem(.0, L, sp, sp); o['x0'], o['x1'] = .02, L - .02; kemer(B, D, .02, L - .02, sp, sp, q, 0, 'kemer', top - sp - L / 2 + .02, D, False); halka(B, dict(o), q / 2, .24, q); B.pop()
    for z in CZ:
        ark(cerceve((RX[0], z), (CX[0] - .3, z))[0], CX[0] - .3 - RX[0])
        if kat or z != CZ[-1]: ark(cerceve((CX[-1] + .3, z), (RX[1], z))[0], RX[1] - CX[-1] - .3)
    for x in CX:
        for p, r in ((RZ[0], CZ[0] - .3), (CZ[-1] + .3, RZ[1])): ark(cerceve((x, p), (x, r))[0], r - p)
    gx = [RX[0]] + list(CX) + [RX[1]]; gz = [RZ[0]] + list(CZ) + [RZ[1]]; e = .2
    A = [(gx[i] + (e if i else 0), gx[i + 1] - (e if i < 4 else 0), a, b) for i in range(5) for a, b in ((RZ[0], CZ[0] - .28), (CZ[-1] + .28, RZ[1]))] + [(a, b, gz[i] + e, gz[i + 1] - e) for i in range(1, 5) for a, b in ((RX[0], CX[0] - .28), (CX[-1] + .28, RX[1]))]
    for a in A:
        if not kat and a[0] > 4 and a[3] > 3: continue
        bay_(B, *a, sp)
    if not kat:   # merdivenin üstü: düz tavan, boşluk
        x0, x1 = CX[-1] + .28, RX[1]; B.face(AK, [(x0, K - .16, 2.6), (x1, K - .16, 2.6), (x1, K - .16, HZ), (x0, K - .16, HZ)], toward=V(5, -99, 3)); B.face(AK, [(x0, K - .16, MZ1), (x1, K - .16, MZ1), (x1, K - .16, 8), (x0, K - .16, 8)], toward=V(5, -99, 7)); B.box(GK, ((x0 + x1) / 2, K - .09, HZ - .06), (x1 - x0, .19, .12)); B.box(GK, ((x0 + x1) / 2, K - .09, MZ1 + .06), (x1 - x0, .17, .12)); B.box(GK, (HX - .06, K - .09, (HZ + MZ1) / 2), (.12, .17, MZ1 - HZ))
def avlu():
    B = Builder(); x0, x1, z0, z1_ = CX[0] + .3, CX[-1] - .3, CZ[0] + .3, CZ[-1] - .3; yatay(B, DZ, [(x0, z0), (x1, z0), (x1, z1_), (x0, z1_)], -.16)
    for a, b, c, d in ((RX[0], RX[1], z1_, RZ[1]), (RX[0], RX[1], RZ[0], z0), (RX[0], x0, z0, z1_), (x1, RX[1], z0, z1_)): yatay(B, DZ, [(a, c), (b, c), (b, d), (a, d)], 0)
    for a, b in (((x0, z0), (x1, z0)), ((x1, z1_), (x0, z1_)), ((x0, z1_), (x0, z0)), ((x1, z0), (x1, z1_))): M, L = cerceve(a, b); B.push(M); B.face(GK, [(0, -.17, 0), (L, -.17, 0), (L, 0, 0), (0, 0, 0)], toward=V(1, 0, 99)); B.box(GK, (L / 2, -.02, -.16), (L, .05, .34)); B.pop()
    for a, b, c, d in ((RX[0], HX, z1_, RZ[1]), (HX, RX[1], MZ1, RZ[1]), (RX[0], RX[1], RZ[0], z0), (RX[0], x0, z0, z1_), (x1, RX[1], z0, HZ), (x1, HX, HZ, z1_)): yatay(B, DZ, [(a, c), (b, c), (b, d), (a, d)], K)
    [direk(B, x, z, i, SP[0]) for i, (x, z) in enumerate([(x, z) for z in (CZ[0], CZ[-1]) for x in CX] + [(x, z) for x in (CX[0], CX[-1]) for z in CZ[1:-1]])]
    for k in (0, 1): revak(B, k); tasma(B, k)
    # revak duvarları: beyaz sıva, altta koyu taş süpürgelik; kapılar koyu taş söveli
    kp = lambda c, y, w=1.1: dict(x0=c - w / 2, x1=c + w / 2, y0=y, y1=y + 1.86)
    for kat in (0, 1):
        y = kat * K; h = y + (K if not kat else UST - K + .02)
        BD = [(8.0 - c, i) for i, (_, _, c) in enumerate(BATI)]; DD = [(-7.35 + 8, 1, 1.1)] + ([(2.72 + 8, 0, .86), (7.5 + 8, 0, .9)] if not kat else [(3.2 + 8, 0, 1.0)])
        for a, b, O, ac in (((RX[0], RZ[1]), (RX[0], RZ[0]), [kp(c, y) for c, i in BD], [(not kat or i == 2) for c, i in BD]), ((RX[1], RZ[0]), (RX[1], RZ[1]), [kp(c, y, w) for c, _, w in DD], [q[1] for q in DD]), ((RX[0], RZ[0]), (RX[1], RZ[0]), [], []), ((RX[1], RZ[1]), (RX[0], RZ[1]), [kem(RX[1] - DX - .72, RX[1] - DX + .72, 0, 1.55)] if not kat else [dict(x0=RX[1] - c - .45, x1=RX[1] - c + .45, y0=K + .4, y1=K + 1.55) for c in (-1.49, 3.23)], [1, 1])):
            M, L = cerceve(a, b); B.push(M); duvar(B, AK, L, y, h, O, adim=2); m = [(0, L)]
            for o in O: m = [t for p, q in m for t in ((p, min(q, o['x0'] - .16)), (max(p, o['x1'] + .16), q)) if t[1] > t[0] + .02] if o['y0'] < y + .1 else m
            [B.box(GK, ((p + q) / 2, y + .07, .012), (q - p, .14, .03)) for p, q in m]
            for o, a_ in zip(O, ac):
                if o['y0'] > y + .1: soge(B, AK, o, 1.0); B.face('isik-gun', [(o['x0'], o['y0'], -.95), (o['x1'], o['y0'], -.95), (o['x1'], o['y1'], -.95), (o['x0'], o['y1'], -.95)], toward=V(o['x0'], o['y0'], 99)); [B.box('demir', (o['x0'] + .9 * i / 4, o['y0'] + .57, -.8), (.022, 1.15, .022)) for i in (1, 2, 3)]
                elif o.get('b') == 'kemer': soge(B, GK, o, .7, esik=False); soveler(B, GK, o, .26, .05, alt=False)
                elif a_: soge(B, GK, o, 1.115, esik=False); soveler(B, GK, o, .15, .05, alt=False)
                else: kapi(B, o, d=.3, sove=GK, w=.14)
            B.pop()
    c = kem(DX - .72, DX + .72, 0, 1.55); B.push(tr(0, 0, 8.7) @ tr(2 * DX, 0, 0) @ ry(pi)); duvar(B, GK, 1.6, 0, 2.4, [dict(x0=DX - .6, x1=DX + .6, y0=0, y1=1.88)], x0=DX - .8); B.pop(); yatay(B, GK, [(DX - .75, 7.99), (DX + .75, 7.99), (DX + .75, Z + .02), (DX - .75, Z + .02)], .012)
    [yatay(B, GK, [(a, c - .57), (b, c - .57), (b, c + .57), (a, c + .57)], y + .006) for a, b, c, y in [(WX[1] - .02, RX[0] + .03, q[2], 0) for q in BATI] + [(WX[1] - .02, RX[0] + .03, -1.2, K)] + [(RX[1] - .03, EX[0] + .02, -7.35, y) for y in (0, K)]]
    # merdiven
    merdiven(B, GK, 4.8, RX[1] - .005, MZ0, MZ1, 0, K); B.box(AK, (4.76, 1.0, 5.9), (.07, 2.0, .7)); demirk(B, (HX - .06, 5.55), (HX - .06, MZ1), K); demirk(B, (HX, HZ - .06), (RX[1], HZ - .06), K); [B.tube('demir', [(4.86, .9, MZ0), (4.86, .9 + K - 1.7, MZ0 + (MZ1 - MZ0) * (K - 1.7) / K)], .022, 6)]; [B.box('demir', (4.86, (MZ1 - MZ0) * t * 0 + K * t + .46, MZ0 + (MZ1 - MZ0) * t), (.02, .92, .02)) for t in np.linspace(.03, .5, 7)]
    for y in (0, K):
        for x, z in [((CX[i] + CX[i + 1]) / 2, s) for i in range(3) for s in (-6.9, 6.8)] + [(x, (CZ[i] + CZ[i + 1]) / 2) for i in range(4) for x in (-3.65, 5.35)]: (y or x < 5 or z < 2.6) and fener(B, x, y + 2.55, z)
    # mezar taşları: revak duvarlarına dayalı
    r = random.Random(8); T = [boya(c, 'andezit') for c in ('#8f9482', '#a3a596', '#7d8375', '#b98e66', '#9aa08c')]
    def sahide(x, z, yaw, i):
        w, h = r.uniform(.34, .5), r.choice((.7, .95, 1.1, 1.25, 1.45, 1.7)); u = r.uniform(.12, .24); s = r.uniform(.72, .95); P = [(-w / 2 * s, 0), (w / 2 * s, 0), (w / 2, h - u - .12), (w / 2 * .78, h - u), (w * .2, h - u * .45), (0, h), (-w * .2, h - u * .45), (-w / 2 * .78, h - u), (-w / 2, h - u - .12)]
        B.push(yercer(x, z, yaw, 0) @ rx(-.13)); kesit(B, T[i % 5 if i % 7 else 3], P, 0, .11); q = [(a * .86, .05 + b * .92) for a, b in P]; i % 3 != 2 and B.face(f'img:sahide{i % 2}', [(a, b, .114) for a, b in q], [(a / w * 1.1 + .5, b / h) for a, b in q], toward=V(0, 1, 99)); B.pop()
    i = 0
    for a, b, yaw, sabit, ek in ((-4.0, 5.7, 0, -7.75, 'x'), (-6.6, 1.2, -pi / 2, 5.84, 'z'), (-3.95, -1.1, 0, 7.75, 'X')):
        q = a
        while q < b:
            if ek == 'x': sahide(q, sabit, 0, i)
            elif ek == 'X': sahide(q, sabit, pi, i)
            elif not (-7.9 < q < -6.6): sahide(sabit, q, yaw, i)
            i += 1; q += r.uniform(.5, .68)
    levha(B, 3.2, 7.3, pi, 0); return B
def nisli(B, x0, x1, z, yon, y, h, N):
    """Batı odalarının nişli ara duvarı; yon: yüzün baktığı z yönü"""
    a, b = ((x0, z), (x1, z)) if yon > 0 else ((x1, z), (x0, z)); M, L = cerceve(a, b, y); B.push(M); O = [dict(x0=c - w / 2, x1=c + w / 2, y0=q0, y1=q1, b=bb, kor=.34, k=10) for c, w, q0, q1, bb in N]; duvar(B, AK, L, 0, h, O, adim=3)
    for o in O:
        kk = 'kesme' if o['y0'] < .1 else AK; soge(B, GK if o['y0'] < .1 else AK, o, .34); H_ = kenar(o); B.face(GK if o['y0'] < .1 else AK, [(o['x0'], o['y0'], -.34)] + [(x, ust(o, x), -.34) for x in H_] + [(o['x1'], o['y0'], -.34)], toward=V(o['x0'], o['y0'], 99)); soveler(B, GK, o, .09, .03, alt=o['y0'] > .1)
        if o['y0'] < .1: B.box(GK, ((o['x0'] + o['x1']) / 2, .05, .16), (1.1, .1, .4)); [B.tube('eski-ahsap', [((o['x0'] + o['x1']) / 2 + s * .22, .14, -.1), ((o['x0'] + o['x1']) / 2 - s * .16, .2, -.24)], .04, 6) for s in (-1, 1)]
    B.pop()
def oda_bati(B, i, y):
    z0, z1_, kz = BATI[i]; x0, x1 = WX; h = 3.45; sp = 1.7; c = (z0 + z1_) / 2; yatay(B, 'parke', [(x0, z0), (x1, z0), (x1, z1_), (x0, z1_)], y + .004); [B.push(tr(0, y, 0) @ ry(pi / 2)), tonoz(B, AK, -z1_, -z0, x0, x1, sp, 'kemer', 16), B.pop()]
    M, L = cerceve((x0, z1_), (x0, z0), y); B.push(M); o = dict(x0=L / 2 - .34, x1=L / 2 + .34, y0=1.05, y1=2.1); duvar(B, AK, L, 0, h, [o], adim=3); soge(B, AK, o, .75); B.face('isik-gun', [(o['x0'], 1.05, -.74), (o['x1'], 1.05, -.74), (o['x1'], 2.1, -.74), (o['x0'], 2.1, -.74)], toward=V(1, 1, 99)); B.pop()
    M, L = cerceve((x1, z0), (x1, z1_), y); B.push(M); k = dict(x0=kz - z0 - .55, x1=kz - z0 + .55, y0=0, y1=1.86); duvar(B, AK, L, 0, h, [k], adim=3); soveler(B, GK, k, .13, .04, alt=False); B.pop()
    nisli(B, x0, x1, z0, 1, y, h, [(1.2, .5, .75, 1.35, 'duz'), (2.5, .8, 0, .75, 'kemer'), (3.9, .5, .75, 1.35, 'duz')]); nisli(B, x0, x1, z1_, -1, y, h, [(1.7, .5, .75, 1.35, 'duz'), (3.7, .5, .75, 1.35, 'duz')]); fener(B, -7.4, y + 2.55, c)
def tezgahh(B, x, z, yaw, y=0):
    """Dikey halı tezgâhı, yarısı dokunmuş"""
    B.push(yercer(x, z, yaw, y)); [B.box('eski-ahsap', (s * .85, 1.0, 0), (.12, 2.0, .14)) for s in (-1, 1)]; [B.tube('eski-ahsap', [(-.95, q, 0), (.95, q, 0)], .065, 10) for q in (.35, 1.9)]; B.box('kilim', (0, .75, .0), (1.4, .72, .03)); [B.box('krem', (-.69 + 1.38 * i / 45, 1.5, 0), (.008, .8, .008)) for i in range(46)]; B.box('ahsap', (0, .3, .75), (1.5, .06, .3)); [B.box('ahsap', (s * .6, .14, .75), (.08, .28, .26)) for s in (-1, 1)]; [B.ico(boya(c, 'bez'), (-.5 + i * .25, .4, .75), .075) if hasattr(B, 'ico') else B.lathe(boya(c, 'bez'), [(0, -.07), (.06, -.04), (.075, 0), (.06, .04), (0, .07)], (-.5 + i * .25, .4, .75), 10) for i, c in enumerate(('#a8322b', '#27466e', '#d9b13a', '#4d7a52', '#e3d9c4'))]; B.pop()
def ferforje(B, x, z, y): B.lathe('pirinc', [(0, 0), (.09, .01), (.1, .04), (.05, .07), (.08, .13), (.07, .19), (.03, .21)], (x, y, z), 12); B.lathe('cam', [(.03, .2), (.055, .27), (.03, .4), (.025, .42)], (x, y, z), 10)
def mescit(B, y, sergi):
    x0, x1 = EX; z0, z1_ = -8.0, 1.66; h = 3.45; r = (x1 - x0) / 2; yatay(B, 'parke', [(x0, z0), (x1, z0), (x1, z1_), (x0, z1_)], y + .004); B.push(tr(0, y, 0)); tonoz(B, AK, x0, x1, z0, z1_, 1.62, 'kemer', 16); B.pop()
    for a, b, O in (((x0, z0), (x1, z0), []), ((x1, z0), (x1, z1_), [dict(x0=c - .34, x1=c + .34, y0=1.0, y1=1.62) for c in (3.0, 7.4)]), ((x1, z1_), (x0, z1_), [kem(x1 - 8.93 - .42, x1 - 8.93 + .42, 0, 1.55)]), ((x0, z1_), (x0, z0), [dict(x0=z1_ + 7.35 - .55, x1=z1_ + 7.35 + .55, y0=0, y1=1.86)])):
        M, L = cerceve(a, b, y); B.push(M); yuk = h if a[1] == b[1] else (2.35 if O and O[0]['y0'] == 0 else 1.75); duvar(B, AK, L, 0, yuk, O, adim=3)
        for o in O:
            if o.get('b'): B.push(tr((o['x0'] + o['x1']) / 2, 0, 0)); B.lathe(AK, [(.42, 0), (.42, 1.55)] + [(.42 * cos(t), 1.55 + .42 * sin(t)) for t in np.linspace(.1, pi / 2, 9)], (0, 0, 0), 28, inward=True); B.pop(); soveler(B, GK, o, .16, .05, alt=False); B.box(GK, ((o['x0'] + o['x1']) / 2, 2.35, .02), (1.5, .09, .1))
            elif o['y0'] == 0: soveler(B, GK, o, .13, .04, alt=False)
            else: soge(B, AK, o, .7); B.face('isik-gun', [(o['x0'], o['y0'], -.69), (o['x1'], o['y0'], -.69), (o['x1'], o['y1'], -.69), (o['x0'], o['y1'], -.69)], toward=V(1, 1, 99))
        B.pop()
    fener(B, 8.9, y + 2.6, -1.4); fener(B, 8.9, y + 2.6, -5.6)
def odalar():
    B = Builder(); [oda_bati(B, i, 0) for i in range(4)]; oda_bati(B, 2, K); mescit(B, 0, 1); mescit(B, K, 0)
    # 1: dokuma odası, 2: giysiler, 3: kilimler, 4: kent arşivi
    tezgahh(B, -9.6, 6.3, pi / 2); hali_(B, -7.8, 6.2, 1.5, 2.3, 'kilim'); sedir(B, -7.4, 5.2, 0, 1.9, 'kilim')
    for x, z, w, u, a, e in ((-9.7, 3.0, .7, '#7b2f3a', '#c9a24a', True), (-9.8, 1.9, pi / 2, '#2f4a7a', '#8a2f34', True), (-9.3, 1.1, .5, '#5a5046', '#3d3a44', False), (-6.6, 1.1, -.4, '#8f8468', '#6d6250', False)): kiyafet(B, x, z, w, u, a, 0, e)
    hali_(B, -7.9, 2.2, 2.6, 1.5, 'kilim'); duvarhali(B, WX[0] + .02, -2.9, pi / 2, .9, 1.35, 'kilim', .5); hali_(B, -7.9, -2.1, 3.0, 1.7, 'hali'); sedir(B, -8.6, -.9, pi, 2.4, 'kilim'); [B.box('kilim', (-9.6 + .0 * i, .12 + i * .13, -3.1), (.9, .12, .7)) for i in range(5)]
    masa_(B, -8.6, -6.4, 0, 1.9, .9); [B.box(boya(c, 'bez'), (-9.2 + i * .42, .8, -6.4), (.3, .05, .42), (0, .2 * (i % 3 - 1), 0)) for i, c in enumerate(('#6d4a34', '#3b4a5c', '#7a3a34', '#5c5a3a'))]; ferforje(B, -7.8, -6.3, .77); sedir(B, -8.0, -7.55, 0, 2.2, 'kilim'); pano(B, -10.52, -7.3, pi / 2, 'Hakkâri Kent Arşivi', .95, .7, 1.45)
    # üst katta öğrenci hücresi
    hali_(B, -8.2, -2.1, 3.0, 1.8, 'kilim', 0, K); B.push(tr(0, K, 0)); B.box(boya('#7d3f38', 'bez'), (-9.7, .1, -1.1), (1.5, .2, .8)); B.box('bez', (-10.2, .26, -1.1), (.4, .14, .6)); ferforje(B, -6.6, -3.88, .76); ferforje(B, -8.8, -.33, .76); B.pop()
    def rahle(x, z, y, yaw): B.push(yercer(x, z, yaw, y)); [B.box('ahsap', (0, .2, 0), (.5, .03, .46), (s * .75, 0, 0)) for s in (-1, 1)]; [B.box('krem', (s * .12, .4, .02), (.23, .03, .32), (.2, 0, s * .12)) for s in (-1, 1)]; B.pop()
    rahle(-8.0, -2.0, K + .03, pi / 2)
    for i in range(3): hali_(B, 8.9, .3 - i * 1.6, 2.7, 1.35, ('hali', 'kilim')[i % 2], 0, K)
    for z in (-1.4, -2.9, -4.4):
        for x in (8.2, 9.6): rahle(x, z, K + .03, 0); B.box(boya('#7a3a3a', 'bez'), (x, K + .07, z - .55), (.55, .1, .5))
    hali_(B, 8.9, -.4, 2.6, 1.9, 'hali'); hali_(B, 8.9, -4.2, 2.6, 3.4, 'kilim')
    for z, u in ((-1.0, '#5a4636'), (-3.4, '#7b2f3a'), (-5.4, '#3b5468')): kiyafet(B, 10.1, z, -pi / 2, u, '#4a4238', 0, u == '#7b2f3a')
    return B
def lamba_(B, x, z, y): B.cyl('demir', (x, y + 1.8, z), .05, 3.6, 8); B.cyl('demir', (x, y + .2, z), .1, .4, 10); B.lathe('beyaz', [(0, 0), (.13, .05), (.2, .2), (0, .28)], (x, y + 3.55, z), 12); B.lathe('demir', [(.24, .2), (.1, .36), (0, .4)], (x, y + 3.55, z), 12)
def meydan():
    B = Builder(); y = MY; T = 11.7; yatay(B, PM, [(-16, T), (18, T), (18, 37), (-16, 37)], y); yatay(B, DZ, [(-16, Z - .02), (18, Z - .02), (18, T), (-16, T)], -.01)
    a, b = DX - 2.5, DX + 2.5
    for p, q in ((-16, a), (b, 18)): B.box(CP, ((p + q) / 2, (y - .3) / 2, T + .1), (q - p, -y + .3 - .3, .3)); B.box(GK, ((p + q) / 2, .03, T + .08), (q - p, .1, .42))
    for s in (-1, 1): B.box(CP, (-16.1 if s < 0 else 18.1, -.55, 10.4), (.3, 1.1, 2.7))
    basamak(B, (DX, T + 2.05, y), (DX, T - .02, 0), 5.0, GK, .15, .6, True, GK); [B.box(GK, (q, (y + .1) / 2 - .1, T + 1.0), (.3, -y + .2, 2.1)) for q in (a - .15, b + .15)]
    for s in (-1, 1): B.tube('demir', [(DX + s * 1.0, 1.0, T - .1), (DX + s * 1.0, 1.0 + y, T + 2.1)], .025, 8); [B.box('demir', (DX + s * 1.0, .5 + y * t, T - .1 + 2.2 * t), (.03, 1.0, .03)) for t in (0, .5, 1)]
    # yeşil taş kare içinde ters lale
    c, e = (DX, 23.0), 3.6; YS = boya('#8b9d84', 'doseme'); yatay(B, YS, [(c[0] - e - .5, c[1] - e - .5), (c[0] + e + .5, c[1] - e - .5), (c[0] + e + .5, c[1] + e + .5), (c[0] - e - .5, c[1] + e + .5)], y + .012); B.face('img:lale', [(c[0] - e, y + .024, c[1] + e), (c[0] + e, y + .024, c[1] + e), (c[0] + e, y + .024, c[1] - e), (c[0] - e, y + .024, c[1] - e)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 99, 0))
    for x in (-15.6, 17.6): B.box(CP, (x, y + .3, 25), (.6, .7, 22)); B.box(GK, (x, y + .68, 25), (.7, .08, 22.1))
    B.box(CP, (1, y + .3, 36.6), (33, .7, .6)); B.box(GK, (1, y + .68, 36.6), (33.1, .08, .7))
    for x, z, w in ((-14.6, 18, pi / 2), (-14.6, 25, pi / 2), (16.6, 18, -pi / 2), (16.6, 25, -pi / 2), (-6, 35.4, pi), (8, 35.4, pi)): bank(B, x, z, w, y)
    for x, z in ((-5.8, 14.4), (7.6, 14.4), (-13.8, 21.6), (15.8, 21.6), (-10, 34), (12, 34)): lamba_(B, x, z, y)
    for s, x in ((-1, -23.5), (1, 25.5)):   # alçak beyaz yapılar
        for z in (17, 29): B.push(yercer(x, z, -s * pi / 2, y)); O = [dict(x0=q - .8, x1=q + .8, y0=.7, y1=2.3) for q in (1.7, 8.3)] + [dict(x0=4.3, x1=5.7, y0=0, y1=2.4)]; w = 10; B.push(tr(0, 0, 3.5)); duvar(B, BY, w, -1, 3.1, [dict(o, x0=o['x0'] - 5, x1=o['x1'] - 5) for o in O], x0=-5); [pencere(B, dict(o, x0=o['x0'] - 5, x1=o['x1'] - 5), d=.15, sove=None, kasa='demir', ic='isik-gun') if o['y0'] else kapi(B, dict(o, x0=o['x0'] - 5, x1=o['x1'] - 5), d=.15, sove=None, kanat='demir') for o in O]; B.pop(); B.box(BY, (0, 1.05, -.01), (w, 4.1, 6.9)) if False else [B.face(BY, [(q0, -1, r0), (q1, -1, r1), (q1, 3.1, r1), (q0, 3.1, r0)], toward=V(q0 * 9 + q1 * 9, 1, r0 * 9 + r1 * 9)) for q0, r0, q1, r1 in ((-5, 3.5, -5, -3.5), (5, 3.5, 5, -3.5), (-5, -3.5, 5, -3.5))]; kirma(B, -5, 5, -3.5, 3.5, 3.1, 1.5, .5, alt=BY, mat=boya('#b8655a', 'sac')); B.pop()
    levha(B, DX + 4.4, 14.6, .25, y); return B
def uzak():
    U = Builder()
    def yer_(r):
        x, z = r.uniform(-330, 340), r.uniform(-300, 330); q = math.hypot(x, z - 10); return None if q > 360 or (abs(x) < 40 and -30 < z < 60) or q < 34 or math.hypot(x + 330, z + 190) < 110 else (x, z)
    kent(U, 150, 11, yer_, zemin, (2, 6), .35); K_ = [boya(c, 'siva') for c in ('#d79a86', '#8f979c', '#e7e2d6')]
    for i, (x, z, w, d, k) in enumerate(((-24, -4, 11, 14, 5), (-26, -24, 13, 13, 4), (27, 2, 12, 15, 4), (27, -18, 14, 12, 5), (-6, -30, 13, 11, 4), (12, -31, 13, 11, 5), (-14, 50, 14, 11, 3), (6, 52, 14, 11, 4), (24, 49, 12, 12, 3))): evuzak(U, x, z, pi / 2 * (abs(x) > 20 and z < 40), w, d, k, 2.9, float(z1(x, z)) - .1, K_[i % 3], K_[i % 3], i, 3, 1.4, i % 2 == 0)
    x, z = -330, -190; y = z1(x, z); bayrak(U, x, y - .5, z, 22, 13, .7); [U.box('moloz', (x + a, z1(x + a, z + b) + .8, z + b), (w, 3.4, d)) for a, b, w, d in ((-14, 8, 22, 1.4), (12, 10, 18, 1.4), (24, 0, 1.4, 18))]; return U
def model(): return {'dis': dis(), 'avlu': avlu(), 'odalar': odalar(), 'meydan': meydan(), 'uzakkent': uzak()}
def serp(r):
    L = [(10, x, z, r.uniform(2.0, 3.2), 1) for x, z in ((-12.4, 10.6), (-7.6, 10.7), (-4.2, 10.7), (5.6, 10.7), (9, 10.7), (13.4, 10.6))]; L += [(r.choice((4, 5, 0)), x, z, r.uniform(4, 6.5), 1) for x, z in ((-18, 14), (-18, 23), (-18, 34), (20, 13), (20, 23), (20, 35), (-8, 39), (3, 40), (14, 39))]
    for _ in range(420):
        x, z = r.uniform(-330, 330), r.uniform(-300, 330); q = math.hypot(x, z - 10); 62 < q < 360 and L.append((r.choice((4, 5, 10, 11, 12)), x, z, r.uniform(4, 9), 1))
    return L
DURAK = [('meydan', DX, MY, 27.6), ('kapi', DX, 0, 10.8), ('avlu', DX, -.16, 1.5), ('taslar', 1.6, 0, -6.6), ('dokuma', -7.0, 0, 6.6), ('merdiven', 5.4, K, 7.5), ('hucre', -7.4, K, -1.6), ('mescit', 8.9, K, -2.2)]
