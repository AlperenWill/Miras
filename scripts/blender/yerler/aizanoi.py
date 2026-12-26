"""Aizanoi (Kütahya, Çavdarhisar): podyum üstünde Zeus Tapınağı ve altındaki tonozlu mekân, bitişik tiyatro ve stadyum, Penkalas (Kocaçay) köprüsü, yuvarlak macellum, sütunlu cadde, kapı biçimli mezar taşları.
Kaynak: docs/AIZANOI.md. Kaynaklı: 8 × 15 İyon sütunu, 35 × 53 m podyum, sella altındaki tonozlu mekân, bitişik tiyatro–stadyum, macellum tholosunun 13,27 m çapı, caddenin yivsiz sütunları ile İyon başlıkları.
Yapılar arasındaki uzaklıklar ve stadyumun boyu kısaltıldı; ayakta duran sütunların yeri, yükseklikler, köprünün göz sayısı ve bezemeler temsilîdir."""
from yer_kit import *
MR = boya('#dfd8ca', 'mermer'); KS = boya('#e9dfcc', 'kirectasi'); KT = boya('#e2dbcd', 'kirectasi'); MD = boya('#dcd5c8', 'mermer-doseme'); ML = boya('#e6dcc8', 'moloz')
for _a in ('cavdar', 'ferman', 'mozaik'): gy.TILE['img:' + _a] = 1.0; gy.MATS['img:' + _a] = ('#cfc6b4', .9, 0)
P, S = 3.0, 3.9; PX, PZ = 17.5, 26.5; SX, SZ = 11.5, 19.3; CXA, CZ0, CZ1 = 5.6, -12.4, 10.4; DX, DZ = 2.95, 2.6; W_ = (1, .88, .7); BY, HB = -2.3, -1.75
BAS = (9, 0, 60, .12); SINIR = [(-63, 66), (28, 66), (72, 48), (72, -42), (30, -56), (-63, -56)]; TX, TZ, TR, TN = -44, -27, 8.6, 15; ST0, ST1, SW = -8, 58, 7.6; NX = lambda z: 40 + 1.2 * np.sin(np.asarray(z, float) * .04)
ISIK = {'tapinak': (3072, 32), 'tiyatro': (2560, 28), 'kent': (2560, 28)}; GUNES = ((.5, .62, .55), 3.1, (1, .94, .84)); TAVAN = 200; ADIM = .22; YASAK = {'koyu', 'su'}
MZX, MZZ = 13, -42; MAC = (60, 22)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z); n = fgur(x * .04, z * .04, 0, 3); h = .16 * n * yumusak((np.maximum(np.abs(x) - 19, np.abs(z) - 28)) / 10)
    c, R, v = caveah(x, z, TX, TZ, 0, TR, TN); ic = (v < 0) & (R < TR + 1 + TN * .74 + 5); sirt = (.9 + TN * .41 - .1) * (1 - yumusak((R - TR - 1 - TN * .74 - 2) / 11)) * yumusak(-v / 1.2); h = np.where(v < 0, np.where(R < TR + 1 + TN * .74 + 1.2, c - .5, np.maximum(h, sirt)), h)
    dx = np.abs(x - TX) - SW; bo = yumusak((z - ST0 + 3) / 6) * yumusak((ST1 + 4 - z) / 10); h = h + bo * np.where(dx > 0, np.minimum(dx / .72 * .4, 3.2) - .3 * (dx < 6.4), 0) * (1 - yumusak((dx - 8.5) / 8))
    u = np.abs(x - NX(z)); h = h - 3.0 * (1 - yumusak((u - 6.6) / .7)) + 1.2 * yumusak((r - 90) / 90) * n; uz = yumusak((r - 420) / 1000); return h + uz * (90 + 95 * fgur(x * .0019, z * .0019, 0, 8))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: (np.abs(x) < 5.6) & (z > -20.6) & (z < 9)
YOL = [(egri([(10, 68), (8, 56), (3, 46), (0, 37.2)]), 3.0), (egri([(3, 46), (-14, 42), (-26, 30), (-33, 6), (-39, -4), (-44, -9)]), 2.4), (egri([(8, 56), (16, 45), (24, 30), (29, 22.5), (31.4, 22)]), 2.4), (egri([(24, 30), (22, 8), (22, -20), (18, -34), (15, -37.6)]), 2.0), (egri([(-26, 30), (-22, 2), (-20, -20), (-6, -31), (8, -36), (15, -37.6)]), 1.8), (egri([(48.6, 22), (51.4, 20), (53.6, 15.4), (58, 13.6)]), 2.4)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); g = karis(linr('#8f9350'), linr('#bfa964'), n); g = karis(g, linr('#a99872'), yumusak((.86 - ny) / .2) * .7); g = karis(g, linr('#6f8a42'), np.exp(-((x - NX(z)) / 13) ** 2) * .6); g = karis(g, linr('#c4b28c'), yumusak((SW + .5 - np.abs(x - TX)) / 1) * ((z > ST0) & (z < ST1 + 3)) * .8); return karis(g, linr('#c2ae88'), yumusak((.6 + .5 * n - yolu(x, z)) / .6) * .85)
ARAZI = dict(cx=2, cz=4, yari=84, R=2400, n=310, mal='cim', isik=86)
_rz = random.Random(1)
def govde(B, x, z, y0, y1, r, r1, yarik=20, kir=0.):
    """Yivli sütun gövdesi; kir > 0 ise üstü kırık"""
    n = yarik * 4; Y_ = [(0, r * 1.06), (.04, r), (.4, r * .985), (1, r1)]; H = y1 - y0; A = [i / n * 2 * pi for i in range(n + 1)]; f = lambda a, q, t: (x + q * (1 - .075 * abs(math.sin(a * yarik / 2)) ** .7) * cos(a), y0 + H * t + (kir * math.sin(a * 2 + x) * (t == 1)), z + q * (1 - .075 * abs(math.sin(a * yarik / 2)) ** .7) * math.sin(a))
    for (t0, q0), (t1, q1) in zip(Y_, Y_[1:]):
        for a, b in zip(A, A[1:]): B.face(MR, [f(a, q0, t0), f(b, q0, t0), f(b, q1, t1), f(a, q1, t1)], [(a * r, H * t0), (b * r, H * t0), (b * r, H * t1), (a * r, H * t1)], out=V(x, y0 + H * (t0 + t1) / 2, z), smooth=True)
    if kir: B.face(MR, [f(a, r1, 1) for a in A[:-1:4]], toward=V(x, 999, z))
def kaide(B, x, z, y, r): B.box(MR, (x, y + .1, z), (r * 2.9, .2, r * 2.9)); B.lathe(MR, [(r * 1.42, .2), (r * 1.45, .27), (r * 1.4, .33), (r * 1.18, .37), (r * 1.15, .43), (r * 1.3, .48), (r * 1.28, .55), (r * 1.06, .58)], (x, y, z), 28); return y + .58
def baslik(B, x, z, y1, r, yaw=0):
    """İki yanı kıvrımlı İyon başlığı; y1: üst kotu"""
    yb = y1 - r * 1.05; r1 = r * .87; B.push(yercer(x, z, yaw, yb)); B.lathe(MR, [(r1, -.3 * r), (r1, 0), (r1 * 1.08, .04), (r1 * 1.32, r * .42)], (0, 0, 0), 28); B.box(MR, (0, r * .66, 0), (r * 2.5, r * .4, r * 2.0)); B.box(MR, (0, r * .96, 0), (r * 2.55, r * .18, r * 2.3))
    for s in (-1, 1):
        B.cyl(MR, (s * r * 1.22, r * .42, 0), r * .46, r * 2.0, 20, (pi / 2, 0, 0))
        for t in (-1, 1): B.tube(MR, [(s * r * 1.22 + s * r * .44 * (1 - k / 26) * cos(k * .55), r * .42 + r * .44 * (1 - k / 26) * math.sin(k * .55), t * r) for k in range(24)], r * .05, 4)
    B.pop()
def iyon(B, x, z, y0, y1, r=.5, yaw=0): y = kaide(B, x, z, y0, r); govde(B, x, z, y, y1 - r * 1.05, r, r * .87); baslik(B, x, z, y1, r, yaw)
def saclik(B, a, b, y, w=1.1):
    """Baştaban, friz ve diş sırası"""
    M, L = cerceve(a, b, y); B.push(M); [B.box(MR, (L / 2, .16 + .3 * i, 0), (L, .3, w + .06 * i)) for i in range(3)]; B.box(MR, (L / 2, 1.24, 0), (L, .6, w - .02)); [B.box(MR, (q, 1.24, s * (w / 2 + .0)), (.34, .44, .1), (0, 0, pi / 4 * (i % 2))) for s in (-1, 1) for i, q in enumerate(np.arange(.5, L, .72))]; [B.box(MR, (q, 1.64, s * (w / 2 + .1)), (.15, .18, .2)) for s in (-1, 1) for q in np.arange(.15, L, .3)]; B.box(MR, (L / 2, 1.64, 0), (L, .2, w)); B.box(MR, (L / 2, 1.85, 0), (L + .3, .24, w + .8)); B.pop()
def delikli(B, mat, x0, x1, z0, z1, d, y):
    """Ortasında dikdörtgen delik olan döşeme; d: (x0, x1, z0, z1)"""
    a, b, c, e = d; c, e = max(c, z0), min(e, z1); [yatay(B, mat, q, y) for q in ([(x0, z0), (a, z0), (a, z1), (x0, z1)], [(b, z0), (x1, z0), (x1, z1), (b, z1)]) ]; c > z0 + .01 and yatay(B, mat, [(a, z0), (b, z0), (b, c), (a, c)], y); e < z1 - .01 and yatay(B, mat, [(a, e), (b, e), (b, z1), (a, z1)], y)
def tapinak():
    B = Builder(); r = random.Random(5); sl = (-.8, .8, -20.4, CZ0)
    for a, b in (((-PX, PZ), (PX, PZ)), ((PX, PZ), (PX, -PZ)), ((PX, -PZ), (-PX, -PZ)), ((-PX, -PZ), (-PX, PZ))): M, L = cerceve(a, b); B.push(M); duvar(B, KS, L, -.6, P, []); B.box(MR, (L / 2, P - .12, .08), (L + .3, .24, .3)); B.box(MR, (L / 2, .14, .1), (L + .4, .5, .36)); B.pop()
    delikli(B, MD, -PX, PX, -PZ, PZ, sl, P); basamak(B, (0, PZ, P), (0, PZ + 6.6, 0), 18, MR, .2, .8); [B.box(KS, (s * 9.5, 1.15, PZ + 2.2), (1.0, 3.9, 4.6)) for s in (-1, 1)]
    for i in range(3):                                                                       # üç basamaklı stilobat
        e = .38 * (2 - i); y = P + .3 * (i + 1); x, z = SX + e, SZ + e
        for a, b in (((-x, z), (x, z)), ((x, z), (x, -z)), ((x, -z), (.8, -z)), ((-.8, -z), (-x, -z)), ((-x, -z), (-x, z))): M, L = cerceve(a, b); B.push(M); duvar(B, MR, L, y - .3, y, []); B.pop()
        if i < 2:
            for q in ([(-x, z), (x, z), (x, z - .4), (-x, z - .4)], [(-x, -z), (-.8, -z), (-.8, -z + .4), (-x, -z + .4)], [(.8, -z), (x, -z), (x, -z + .4), (.8, -z + .4)], [(-x, -z), (-x + .4, -z), (-x + .4, z), (-x, z)], [(x, -z), (x - .4, -z), (x - .4, z), (x, z)]): yatay(B, MR, q, y)
    delikli(B, MD, -SX, SX, -SZ, SZ, sl, S)
    # sütunlar: batı ve kuzey sıraları ayakta, doğu ve güneyde çoğu kırık
    H = 9.6; X_ = [-3.5 * DX + i * DX for i in range(8)]; Z_ = [-7 * DZ + i * DZ for i in range(15)]; kir = [2.2, .9, 3.6, 1.4, 0, 5.2, 1.1, 2.8, .8, 4.4, 0, 1.7, 3.1, .9, 2.0]
    tam = lambda i, j: (i == 0 and j <= 13) or (j == 0 and i <= 5) or (i == 7 and j in (3, 4, 5, 6))
    for i, x in enumerate(X_):
        for j, z in enumerate(Z_):
            if not (i in (0, 7) or j in (0, 14)): continue
            if tam(i, j): iyon(B, x, z, S, S + H, .5, 0 if j == 0 and i else pi / 2)
            else:
                y = kaide(B, x, z, S, .5); h = kir[(i * 3 + j) % 15]; h and govde(B, x, z, y, y + h, .5, .5 - .006 * h, 20, .06)
    saclik(B, (X_[0], Z_[0] - .55), (X_[0], Z_[13] + .55), S + H); saclik(B, (X_[0] + .58, Z_[0]), (X_[5] + .55, Z_[0]), S + H); saclik(B, (X_[7], Z_[3] - .55), (X_[7], Z_[6] + .55), S + H)
    # sella: batı duvarı yüksek, doğu duvarı alçak; önünde ve arkasında ikişer sütun
    tw = .95; yks = {'w': lambda q: S + 9.2 - 1.6 * yumusak((q - 17) / 5) - .5 * (int(q / 1.2) % 3 == 0) * (q > 15), 'e': lambda q: S + 3.4 + 3.4 * yumusak((9 - q) / 5) + .8 * (int(q / 1.15) % 2)}
    for s, k in ((-1, 'w'), (1, 'e')):
        for u, dd in ((CXA, 1), (CXA - tw, -1)):
            a, b = ((s * u, CZ0), (s * u, CZ1)) if s * dd < 0 else ((s * u, CZ1), (s * u, CZ0)); M, L = cerceve(a, b); B.push(M); g = (lambda q, k=k: float(yks[k](q))) if s * dd < 0 else (lambda q, k=k, L=L: float(yks[k](L - q))); duvar(B, KS, L, S, g, [], adim=.6); B.box(MR, (L / 2, S + .35, .05), (L, .7, .1)); B.pop()
        for q in np.arange(.3, CZ1 - CZ0, .6): B.box(KS, (s * (CXA - tw / 2), float(yks[k](q)) - .3, CZ0 + q), (tw + .01, .94, .605))
        for z, e in ((CZ1, 1), (CZ0, -1)): q = float(yks[k]((z - CZ0) if e > 0 else 0)); B.box(MR, (s * (CXA - tw / 2), S + q / 2 - S / 2 + .02, z + e * .1), (tw + .14, q - S, .3))
    M, L = cerceve((-CXA + tw, 5.4), (CXA - tw, 5.4)); [(B.push(tr(0, 0, 5.4 + dz) @ (np.eye(4) if dz > 0 else ry(pi))), duvar(B, KS, L, S, lambda q: S + 7.2 - .9 * abs(q) * .5, [dict(x0=-1.5, x1=1.5, y0=S, y1=S + 20)], x0=-L / 2, adim=.6), B.pop()) for dz in (.45, -.45)]; [B.box(MR, (s * 1.62, S + 3.1, 5.4), (.36, 6.2, 1.1)) for s in (-1, 1)]; B.box(MR, (0, S + 6.45, 5.4), (4.2, .5, 1.2))
    B.push(tr(0, 0, -9.9)); duvar(B, KS, L, S, S + 6.6, [], x0=-L / 2, adim=1.2); B.push(ry(pi) @ tr(0, 0, .9)); duvar(B, KS, L, S, S + 6.6, [], x0=-L / 2, adim=1.2); B.pop(); B.box(KS, (0, S + 6.72, -.45), (L, .28, .96)); B.pop(); [iyon(B, s * 1.9, z, S, S + H * .97, .46) for s in (-1, 1) for z in (9.4,)]
    B.push(tr(-CXA - .03, S + 1.0, -4) @ ry(-pi / 2)); B.quad('img:cavdar', (0, .8, 0), 4.2, 1.9); B.pop()                                               # Çavdar atlıları (sellanın batı dış yüzü)
    # arkadan inen merdiven ve tonozlu mekân
    basamak(B, (0, -20.4, P), (0, CZ0, BY), 1.6, MR, .22, .5, yan=False); a0, a1 = -20.4, CZ0 + .75
    yatay(B, KT, [(-.8, CZ0 - .02), (.8, CZ0 - .02), (.8, CZ0 + 1.52), (-.8, CZ0 + 1.52)], BY)
    for s in (-1, 1): B.push(yercer(s * .8, a1 if s < 0 else a0, -s * pi / 2, 0)); L = a1 - a0; duvar(B, KS, L, BY - .1, P, []); B.pop(); B.push(yercer(s * .8, CZ0 + .75 if s < 0 else -SZ, -s * pi / 2, 0)); duvar(B, MR, CZ0 + .75 + SZ, P, S, []); B.pop()
    o = dict(x0=-.8, x1=.8, y0=BY, y1=BY + 1.6, b='kemer'); b = 4.6; z0, z1_ = CZ0 + .75, 8.2; B.push(tr(0, 0, z0)); duvar(B, KS, 1.6, BY, S, [o], x0=-.8); B.pop(); tz = z0 + .75; B.push(tr(0, 0, z0)); soge(B, KS, o, .75); B.pop()
    al_ = lambda q: HB + math.sqrt(max(0, b * b - q * q))
    B.push(tr(0, 0, tz)); duvar(B, KS, 2 * b, BY, al_, [o], x0=-b, adim=.4); B.pop(); B.push(tr(0, 0, z1_) @ ry(pi)); duvar(B, KS, 2 * b, BY, al_, [], x0=-b, adim=.4); B.pop()
    for s in (-1, 1): B.push(yercer(s * b, z1_ if s < 0 else tz, -s * pi / 2, 0)); L = z1_ - tz; duvar(B, KS, L, BY, HB, []); B.pop()
    tonoz(B, KS, -b, b, tz, z1_, HB, 'kemer', 26); yatay(B, KT, [(-b, tz), (b, tz), (b, z1_), (-b, z1_)], BY)
    for i, (x, z, w, h) in enumerate(((-3.6, -7, 1.2, .8), (-3.7, -4.6, .9, 1.1), (3.5, -6.2, 1.4, .7), (3.7, -2.4, 1.0, 1.2), (-3.6, 1.6, 1.3, .9), (3.6, 3.8, 1.1, .8), (-3.5, 5.6, 1.0, 1.1))): B.box(MR, (x, BY + h / 2, z), (w, h, .7), (0, .3 * math.sin(i * 7), 0)); B.box(KT, (x, BY + h + .06, z), (w + .16, .14, .84), (0, .3 * math.sin(i * 7), 0))
    # ön alandaki büyük akroter: akantus yaprakları arasında kadın büstü
    x, z = -9.8, 38.4; g = z1(x, z); B.box(KT, (x, g + .3, z), (3.4, .7, 1.7)); B.push(yercer(x, z, .12, g + .62))
    yp = [(0, 0), (.2, .06), (.3, .2), (.25, .3), (.37, .38), (.42, .54), (.33, .62), (.4, .74), (.38, .9), (.27, .94), (.28, 1.08), (.2, 1.22), (.1, 1.26), (.04, 1.36)]; yp = yp + [(-a, b) for a, b in yp[::-1][:-1]]    # akantus yaprağı
    for k, (a, q, zz) in enumerate(((0, 1.36, -.42), (.42, 1.3, -.3), (-.42, 1.3, -.3), (.86, 1.2, -.16), (-.86, 1.2, -.16), (1.3, 1.05, -.02), (-1.3, 1.05, -.02))):
        B.push(tr(.5 * math.sin(a), .16, zz) @ rz(-a) @ rx(-.14)); kesit(B, MR, [(u * q, v * q) for u, v in yp], -.07, .07); B.tube(MR, [(0, .05, .09), (0, .7 * q, .11), (0, 1.3 * q, .07)], .035, 6); [B.tube(MR, [(0, (v - .22) * q, .09), (e * u * q * .5, (v - .06) * q, .1), (e * u * q * .92, v * q, .07)], .022, 5) for e in (-1, 1) for u, v in ((.3, .24), (.42, .56), (.38, .88), (.2, 1.18))]; B.pop()
    B.box(MR, (0, .1, .12), (1.5, .22, .8)); K = [((-.2, .3, .12), (.2, .3, .12), .24, .22), ((-.3, .62, .1), (.3, .62, .1), .15, .13), ((-.13, .5, .27), (-.12, .47, .29), .1, .08), ((.13, .5, .27), (.12, .47, .29), .1, .08), ((0, .7, .12), (0, .92, .15), .1, .085), ((0, 1.08, .17), (0, 1.0, .2), .145, .115), ((0, 1.07, .32), (0, 1.02, .335), .018, .026), ((0, .95, .28), (0, .95, .29), .045, .04)]
    for s in (-1, 1): K += [((0, 1.24, .15), (s * .14, 1.14, .16), .065, .07), ((s * .15, 1.12, .15), (s * .16, .92, .13), .065, .055), ((s * .16, .92, .13), (s * .2, .7, .2), .05, .03), ((s * .055, 1.09, .285), (s * .06, 1.09, .286), .024, .024)]
    heykel(B, MR, K, .024, .03); [B.tube(MR, [(-.36 + .04 * k, .66 - .07 * k, .22 + .02 * k), (0, .42 - .07 * k, .36), (.36 - .04 * k, .66 - .07 * k, .22 + .02 * k)], .02, 5) for k in range(4)]; B.pop()
    for i in range(34):                                                                      # podyumda ve önünde devrik parçalar
        x, z = r.uniform(-16, 16), r.uniform(21.2, 25.6) if i < 14 else r.uniform(-25.5, -21.6)
        if abs(x) < 3.2: continue
        w, h, d = r.uniform(.6, 1.5), r.uniform(.4, .7), r.uniform(.5, .9); B.box((MR, KT)[i % 2], (x, P + h / 2, z), (w, h, d), (0, r.uniform(0, 3), 0))
    for x, z, a in ((14.6, 6, .1), (14.8, -4, -.15), (14.4, 14, .05)): B.push(yercer(x, z, a, P + .5) @ rx(pi / 2)); B.lathe(MR, [(0, -1.3), (.5, -1.3), (.48, 1.3), (0, 1.3)], (0, 0, 0), 24); B.pop()
    return B
LAMBA = [(s * 2.2, 1.6, z, 95, W_, .25) for s in (-1, 1) for z in (-7.5, -1.5, 4.5)]
def tiyatro():
    B = Builder(); r = random.Random(6); cavea(B, TX, TZ, 0, 0, TR, TN, merd=7, tohum=4, sm=KT, zm=MD, yik=.62)
    # sahne binası: tiyatro ile stadyumun ortak duvarı
    z0, z1_ = -19.6, -15.4; hx = 17; pf = lambda x: 2.4 + 2.6 * float(gur(x * .22, 0, 0, 3)) + 3.2 * yumusak((6 - abs(x + 5)) / 4) + .5 * (int(x * 1.3) % 2)
    for z, e in ((z0, -1), (z1_, 1)):
        B.push(tr(TX, 0, z) @ (np.eye(4) if e > 0 else ry(pi))); O = [dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=1.6 + w * .3, b='kemer') for c, w in ((-9, 1.6), (0, 2.4), (9, 1.6))]; H_ = lambda q, e=e: max(1.2, pf(round(q * e * 1.6) / 1.6)); duvar(B, KS, 2 * hx, -.3, H_, O, x0=-hx, adim=.62); [soveler(B, MR, o, .28, .07, alt=False) for o in O]; e > 0 and [soge(B, KS, o, z1_ - z0, esik=False) for o in O]; B.pop()
    [B.box(KS, (TX + x, max(1.2, pf(round(x * 1.6) / 1.6)) + .03, (z0 + z1_) / 2), (.64, .3, z1_ - z0)) for x in np.arange(-hx + .31, hx, .625)]; [B.face(KS, [(TX + s * hx, -.3, z0), (TX + s * hx, -.3, z1_), (TX + s * hx, max(1.2, pf(s * hx)), z1_), (TX + s * hx, max(1.2, pf(s * hx)), z0)], toward=V(TX + s * 999, 1, -17)) for s in (-1, 1)]; yatay(B, MD, [(TX - 10, z0), (TX + 10, z0), (TX + 10, z1_), (TX - 10, z1_)], .035)
    for i, x in enumerate((-13, -11, -6.4, -4.4, 4.4, 6.4, 11, 13)):                          # sahne cephesi sütunları
        y = kaide(B, TX + x, z0 - 1.1, .55, .3); B.box(MR, (TX + x, .28, z0 - 1.1), (1.1, .56, 1.1)); h = (4.6, 1.2, 4.6, 4.6, 2.2, .8, 3.4, 0)[i]; h and govde(B, TX + x, z0 - 1.1, y, y + h, .3, .27, 16, .04); h == 4.6 and B.box(MR, (TX + x, y + h + .16, z0 - 1.1), (.8, .34, .8))
    B.box(MR, (TX - 5.4, .55 + .5 + 4.6 + .6, z0 - 1.0), (3.2, .5, 1.0))
    # stadyum: iki yanda oturma sıraları
    RS, HS, N = .72, .4, 8
    for s in (-1, 1):
        z = ST0
        while z < ST1:
            l = min(r.uniform(1.1, 2.3), ST1 - z); uc = min(1, (z - ST0 + 1) / 8, (ST1 - z + 1) / 12)
            for i in range(N):
                if .62 + .5 * float(gur(z * .16, i * .35, s, 5)) - .055 * i + .2 * uc < .42: continue
                j = r.uniform(-.025, .025); X = TX + s * (SW + RS * (i + .5)); B.box(KT, (X, HS * i + HS / 2 - .12 + j, z + l / 2), (RS + .06, HS + .24, l - .03), (0, 0, r.uniform(-.01, .01)))
            z += l
        B.box(KT, (TX + s * (SW - .1), .3, (ST0 + ST1) / 2), (.22, .9, ST1 - ST0))
    [B.box(MR, (TX + x, .06, z), (1.2, .12, .4)) for z in (ST0 + 4, ST1 - 6) for x in np.arange(-5.6, 5.7, 1.4)]
    for i in range(26): x, z = TX + r.uniform(-15, 15), r.uniform(-14.4, -10.4); abs(x - TX) > 3 and B.box((KT, MR)[i % 2], (x, .25, z), (r.uniform(.6, 1.3), .5, r.uniform(.5, .8)), (0, r.uniform(0, 3), 0))
    return B
def stel(B, x, z, yaw, h=1.9, w=1.1, tip=0):
    """Kapı biçimli Frig mezar taşı: iki kanat, dört pano, üstte alınlık"""
    B.push(yercer(x, z, yaw, z1(x, z) - .1)); B.box(MR, (0, .16, 0), (w + .3, .36, .62)); B.box(MR, (0, h / 2 + .2, 0), (w, h, .36)); [B.box(MR, (s * (w / 2 - .09), h / 2 + .2, .2), (.17, h, .1)) for s in (-1, 1)]; [B.box(MR, (0, y, .2), (w, .12, .1)) for y in (.42, h * .52 + .2, h + .14)]; B.box(MR, (0, h / 2 + .2, .19), (.07, h, .08))
    for a in (-1, 1): [B.box(KT, (a * w * .22, y, .185), (w * .26, h * .3, .05)) for y in (h * .29 + .14, h * .76 + .2)]
    kesit(B, MR, [(-w / 2 - .06, h + .2), (w / 2 + .06, h + .2), (0, h + .2 + w * .42)], -.18, .24); q = h * .76 + .2
    if tip == 0: heykel(B, MR, [((-.12, h + .34, .24), (.12, h + .34, .24), .07, .07), ((.14, h + .4, .25), (.2, h + .42, .26), .05, .035), ((-.08, h + .34, .24), (-.1, h + .24, .24), .025, .02), ((.08, h + .34, .24), (.1, h + .24, .24), .025, .02)], .02, .02)
    elif tip == 1: B.lathe(MR, [(.1, 0), (.13, .1), (.12, .14), (0, .14)], (0, h + .28, .24), 14)
    else: B.lathe(MR, [(.11, -.02), (.11, .02), (0, .03)], (0, h + .38, .25), 20, (pi / 2, 0, 0))
    B.lathe(MR, [(.05, 0), (.05, .03), (0, .04)], (-w * .1, h * .52, .24), 12, (pi / 2, 0, 0)); B.pop()
def kentf():
    B = Builder(); r = random.Random(8)
    # Penkalas köprüsü ve taşkın duvarları
    Y_ = lambda q: .1 + .42 * math.sin(pi * min(1, max(0, q / 18))); M, L = cerceve((31, 22), (49, 22)); B.push(M); taskopru(B, KS, L, 4.4, Y_, [(1.7, 6.1, -1.75, 'kemer'), (6.9, 11.1, -1.75, 'kemer'), (11.9, 16.3, -1.75, 'kemer')], -3.4, 'arnavut', .8, 1.2, 1.0, (), MR); B.pop()
    for s in (-1, 1):
        for z0, z1_ in ((-52, 19.6), (24.4, 62)):
            Z = np.arange(z0, z1_ + .1, 2.0); Z = list(Z[:-1]) + [z1_]
            for i, (a, b) in enumerate(zip(Z, Z[1:])): p, q = (float(NX(a)) + s * 6.55, a), (float(NX(b)) + s * 6.55, b); M, L = cerceve(*((p, q) if s < 0 else (q, p))); B.push(M); duvar(B, KS, L, -3.4, .16 + .14 * math.sin(i * 1.7), []); B.box(KT, (L / 2, .2 + .14 * math.sin(i * 1.7), -.4), (L - .02, .34, .9)); B.pop()
    [B.box(KS, (40 + s * 7.0, -1.62, 22 + t * 2.3), (1.3, 3.56, .55)) for s in (-1, 1) for t in (-1, 1)]
    # macellum: 13,27 m çaplı tholosun podyumu; dışındaki dik levhalarda (orthostat) fiyat fermanı
    cx, cz = MAC; n = 48; hp = 1.95; f = lambda a, R, y: (cx + R * cos(a), y, cz + R * math.sin(a)); B.lathe(MD, [(9.2, -.4), (9.2, .1), (0, .1)], (cx, 0, cz), 56); B.lathe(MR, [(7.0, .1), (7.0, .34), (6.75, .4), (6.63, .5)], (cx, 0, cz), 64); B.lathe(KS, [(6.45, .4), (6.45, hp - .1), (0, hp - .1)], (cx, 0, cz), 48)
    for i in range(16):                                                                      # 16 levhanın yarısı duruyor
        if i in (0, 1, 4, 5, 11, 14, 15): continue
        a0, a1 = (i - .485) / 16 * 2 * pi, (i + .485) / 16 * 2 * pi; A = [a0 + (a1 - a0) * k / 4 for k in range(5)]; e = f((a0 + a1) / 2, 99, 1)
        for k in range(4): B.face('img:ferman', [f(A[k], 6.63, .48), f(A[k + 1], 6.63, .48), f(A[k + 1], 6.63, hp), f(A[k], 6.63, hp)], [(1 - k / 4, .02), (1 - (k + 1) / 4, .02), (1 - (k + 1) / 4, .98), (1 - k / 4, .98)], toward=V(*e)); B.face(MR, [f(A[k], 6.85, hp + .02), f(A[k + 1], 6.85, hp + .02), f(A[k + 1], 6.85, hp + .24), f(A[k], 6.85, hp + .24)], toward=V(*e)); B.face(MR, [f(A[k], 6.85, hp + .24), f(A[k + 1], 6.85, hp + .24), f(A[k + 1], 5.9, hp + .24), f(A[k], 5.9, hp + .24)], toward=V(cx, 999, cz)); B.face(MR, [f(A[k], 6.85, hp + .02), f(A[k + 1], 6.85, hp + .02), f(A[k + 1], 6.5, hp + .02), f(A[k], 6.5, hp + .02)], toward=V(cx, -999, cz))
        for a in (a0, a1): B.face(MR, [f(a, 6.44, .48), f(a, 6.63, .48), f(a, 6.63, hp), f(a, 6.44, hp)], toward=V(*f(a + (a - (a0 + a1) / 2), 6.5, 1))); B.face(MR, [f(a, 5.9, hp - .1), f(a, 6.85, hp + .02), f(a, 6.85, hp + .24), f(a, 5.9, hp + .24)], toward=V(*f(a + (a - (a0 + a1) / 2), 6.5, 1)))
    for i in range(8): a = i / 8 * 2 * pi + .39; x, _, z = f(a, 5.2, 0); h = (2.6, .7, 3.4, 1.4, 3.4, .5, 1.9, 3.4)[i]; y = kaide(B, x, z, hp - .1, .24); govde(B, x, z, y, y + h, .24, .215, 14, 0 if h == 3.4 else .03); h == 3.4 and (B.lathe(MR, [(.215, 0), (.36, .3)], (x, y + h, z), 18), B.box(MR, (x, y + h + .36, z), (.74, .14, .74)))
    # sütunlu cadde (MS ~400; devşirme sütunlar)
    x0, x1 = 57.6, 62.6; z = 13.4
    while z > -36:
        d = r.uniform(.8, 1.2); x = x0
        while x < x1 - .1: w = min(r.uniform(.8, 1.5), x1 - x); w = x1 - x if x1 - x - w < .4 else w; B.box(MD, (x + w / 2, .0 + r.uniform(-.012, .012), z - d / 2), (w - .02, .3, d - .02)); x += w
        z -= d
    B.box(MD, (60, .02, 13.9), (5, .3, 1.4))
    for s, X in ((-1, x0 - 1.0), (1, x1 + 1.0)):
        for i, z in enumerate(np.arange(11.5, -35, -3.1)):
            h = (4.2, 4.2, 1.1, 4.2, 2.3, .7, 4.2, 4.2, 3.0, 1.6)[(i * 3 + (s > 0) * 4) % 10]; g = z1(X, z); B.box(MR, (X, g + .16, z), (.95, .5, .95)); y = g + .41; B.lathe(MR, [(.31, 0), (.28, .08), (.25, h), (0, h + .01)], (X, y, z), 22); h == 4.2 and baslik(B, X, z, y + h + .5, .28, pi / 2)
        for a in (1.2, -10, -24): B.box(MR, (X, z1(X, a) + .3, a + .4), (.5, .5, 2.0), (0, .2, 0))
    # mozaikli hamam: koruma çatısı altında taban mozaiği
    x, z = MZX, MZZ; g = z1(x, z); B.box(ML, (x, g - .1, z), (9.4, .5, 7.8)); B.face('img:mozaik', [(x - 3, g + .17, z + 2.4), (x + 3, g + .17, z + 2.4), (x + 3, g + .17, z - 2.4), (x - 3, g + .17, z - 2.4)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(x, 999, z))
    for a, b in (((x - 4.4, z + 3.6), (x - 4.4, z - 3.6)), ((x - 4.4, z - 3.6), (x + 4.4, z - 3.6)), ((x + 4.4, z - 3.6), (x + 4.4, z + 3.6))): iritas(B, KS, a, b, 1.3, .6, int(a[0]), g + .2, 3, .9, .4, .2)
    [B.box('demir', (x + s * 4.9, g + 1.7, z + t * 4.1), (.12, 3.6, .12)) for s in (-1, 1) for t in (-1, 1)]; besik(B, x - 5.4, x + 5.4, z - 4.6, z + 4.6, g + 3.5, .9, .1, 'ahsap'); korkuluk(B, [(x - 3.2, g + .15, z + 2.6), (x + 3.2, g + .15, z + 2.6)], .9, 1.6)
    # kapı biçimli mezar taşları
    for i, (x, z, a) in enumerate(((14.6, 53.4, -.9), (17.6, 50.4, -.8), (20.4, 47.2, -.95), (23.2, 43.6, -1.0), (26, 39.6, -1.05))): stel(B, x, z, a, (1.9, 1.6, 2.1, 1.75, 1.9)[i], (1.1, .95, 1.2, 1.0, 1.1)[i], i % 3)
    for i, (p, w) in enumerate(EG): yolser(B, z1, p, w, boya('#f0e4cc', 'kum'), .075 - .009 * i, 4)
    levha(B, 5.4, 52, .2, z1(5.4, 52), 'AIZANOI|ZEUS TAPINAĞI'); bank(B, -6, 47.6, .2, z1(-6, 47.6)); bank(B, 27.6, 26, -1.2, z1(27.6, 26)); bank(B, -20, 26, .8, z1(-20, 26))
    for i in range(60):
        x, z = r.uniform(-30, 32), r.uniform(-50, 60)
        if float(yolu(np.array(x), np.array(z))) < 1 or abs(x) < 19.5 and -29 < z < 36 or abs(x - MZX) < 6 and abs(z - MZZ) < 6 or x < TX + 26 and z < -4: continue
        w, h, d = r.uniform(.5, 1.4), r.uniform(.35, .65), r.uniform(.45, .8); B.push(yercer(x, z, r.uniform(0, 6), z1(x, z) + h / 2 - .08) @ rx(r.uniform(-.1, .1))); B.box((KT, MR, KS)[i % 3], (0, 0, 0), (w, h, d)); B.pop()
    for i, (x, z, a) in enumerate(((76, 40, -1.6), (78, 26, -1.5), (77, 6, -1.7), (78, -12, -1.55), (76, -28, -1.6), (51, 40, 1.4), (66, 48, 3.0), (-70, 30, 1.6), (-72, 8, 1.5))): evuzak(B, x, z, a, 9, 7, 1 + i % 2, 2.8, z1(x, z), 'moloz', ('siva', 'krem', 'kerpic')[i % 3], i, 1.2, 1.5)
    return B
def model():
    U, D_ = Builder(), Builder(); f = lambda q: (lambda x, z: None if x < 82 and -80 < z < 90 or x < 60 else (x, z))(q.uniform(60, 260), q.uniform(-190, 210)); kent(U, 150, 5, f, zemin, (1, 2), .1); Z_ = np.linspace(-400, 400, 81)
    for a, b in zip(Z_, Z_[1:]): D_.face('su', [(float(NX(a)) - 7.2, -2.35, a), (float(NX(a)) + 7.2, -2.35, a), (float(NX(b)) + 7.2, -2.35, b), (float(NX(b)) - 7.2, -2.35, b)], [(0, a / 10), (1.44, a / 10), (1.44, b / 10), (0, b / 10)], toward=V(40, 999, a))
    return {'tapinak': tapinak(), 'tiyatro': tiyatro(), 'kent': kentf(), 'uzak-koy': U, 'uzak-dere': D_}
def serp(r):
    L = []
    for _ in range(150):
        z = r.uniform(-300, 300); s = r.choice((-1, 1)); x = float(NX(z)) + s * r.uniform(8.5, 13)
        if s > 0 and -40 < z < 45 or abs(z - 22) < 6 or -56 < z < 60 and r.random() < .7: continue
        L.append((r.choice((13, 13, 13, 8)), x, z, r.uniform(7, 14), r.uniform(.85, 1)))
    for x, z, h in ((-24, 52, 6), (24, -46, 6.5), (69, 34, 7), (70, 14, 6), (52, 32, 6), (-24, -44, 6)): L.append((8, x, z, h, .95))
    for _ in range(4600):
        x, z = r.uniform(-66, 74), r.uniform(-56, 66); R = math.hypot(x - TX, z - TZ)
        if float(yolu(np.array(x), np.array(z))) < .3 or abs(x) < 18.4 and -27.5 < z < 34 or abs(x - float(NX(z))) < 7.8 or R < 25 and z < -12 or abs(x - TX) < SW + 6.4 and -14 < z < ST1 + 1 and (abs(x - TX) > SW - .4 or r.random() < .6) or math.hypot(x - 60, z - 22) < 9.4 or 55 < x < 65 and z < 15 or abs(x - MZX) < 5.4 and abs(z - MZZ) < 4.8: continue
        L.append((r.choice(('ot', 'ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .6), r.uniform(.85, 1.08)))
    return L
BAS = (9, z1(9, 60), 60, .12)
DURAK = [('meydan', 1, z1(1, 44), 44), ('akroter', -8.6, z1(-8.6, 41), 41), ('sella', 0, S, 0), ('cavdar', -7.4, S, -4), ('alt', 0, BY, -5), ('sahne', TX, 0, -23), ('stadyum', TX, 0, 10), ('kopru', 40, .5, 22), ('ferman', 52.2, .1, 21), ('cadde', 60, .15, 0), ('stel', 18, z1(18, 46), 46), ('mozaik', 13, .1, -37.6)]
