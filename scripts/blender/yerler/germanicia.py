"""Germanicia Mozaikleri (Kahramanmaraş): mahallenin ortasında, üstü çelik çatıyla örtülü iki kazı alanı ve açık açma.
Kaynak: docs/YENILEME-AKDENIZ.md. Mozaikler fotoğraflardaki sahnelere bakılarak elle çizildi, bire bir kopya değildir; yapıların düzeni temsilîdir. x doğu, kuzey = -z."""
from akd_kit import *
for _a in ('yasam', 'maske', 'senlik'): gy.TILE['img:' + _a] = 1.0; gy.MATS['img:' + _a] = ('#d6ccb8', .8, 0)
gy.TILE['img:d-briket'] = 2.4; gy.MATS['img:d-briket'] = ('#a5a49e', .95, 0)
YASAK = {'koyu', 'cam'}; BK = 'img:d-briket'; BT = boya('#c3c2bd', 'siva'); TP = boya('#c9ab84', 'toprak'); TP2 = boya('#a98a68', 'toprak'); AT = boya('#d3c5a8', 'moloz'); AS = boya('#8d8b88', 'koyutas'); KL = boya('#cfcac0', 'doseme'); CL = '#59636b'; SC = boya('#d5d9db', 'sac'); DC = boya('#b58d62', 'ahsap')
A, C, K = (-11, 11, -10, 7), (15, 27, -4.5, 7), (-27, -15.5, -6, 5.5)   # büyük örtü, küçük örtü, açık açma: x0, x1, z0, z1
ZA, ZK = -1.05, -1.7   # örtülü tabanlar ve açık açmanın dibi
BAS = (-9, .06, 17, 0)
SINIR = [(-36, -7), (-28.2, -7), (-28.2, 6.4), (-14.6, 6.4), (-14.6, -8), (-12, -8), (-12, 7.6), (-10.6, 7.6), (-10.6, -9.6), (10.6, -9.6), (10.6, 7.6), (15.4, 7.6), (15.4, -4), (26.6, -4), (26.6, 7.6), (36, 7.6), (36, 20.6), (-36, 20.6)]
YOL = [([(-60, 16.5), (60, 16.5)], 8.4), ([(-27, 9), (29, 9)], 4)]; EG, yk_ = yolag(YOL)
ISIK = {'yapi': (4096, 30), 'taban': (4096, 40), 'acma': (4096, 30), 'sokak': (4096, 22), 'evler': (4096, 20), 'cati': (2048, 20)}; GUNES = ((.5, .62, .6), 3.1, (1, .955, .87)); ADIM = .2; TAVAN = 40
LAMBA = [(x, 3.3, z, 170, (1, .95, .87), .5) for x, z in ((-4, -4), (-4, 2), (6, -4), (6, 3), (18, 0), (24, 0))]
ic = lambda x, z, R, p=0: (x > R[0] - p) & (x < R[1] + p) & (z > R[2] - p) & (z < R[3] + p)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .06, z * .06, 0, 3); q = yumusak((-z - 13) / 16); h = q * (.07 * np.maximum(-z - 13, 0) + .3 * g) - .045 * np.maximum(z - 24, 0) * yumusak((z - 24) / 14)
    return h - .02 + 150 * yumusak((-z - 420) / 1300) * (.55 + .6 * fgur(x * .0016, z * .0016, 0, 8)) + 50 * yumusak((np.hypot(x, z) - 900) / 1500) * (.4 + fgur(x * .0012, z * .0012, 0, 5))
z1 = sf(zemin); renk = akrenk(yk_, None, .4, ot=('#93995a', '#b3a96c'), tas='#b9ab8c', uz=('#96a067', 240, 460), kayak=(.7, .1)); ARAZI = dict(cx=-2, cz=4, yari=70, R=2600, n=340, mal='cim', isik=90)
def araziKes(x, z): return ic(x, z, A, .2) | ic(x, z, C, .2) | ic(x, z, K, .5)
def cukur(B, R, y, mat, pay=0):
    """açmanın dibi ve düzgün kesilmiş toprak duvarları"""
    a, b, c, d = R; yatay(B, mat, [(a, c), (b, c), (b, d), (a, d)], y)
def guverte(B, x0, x1, z0, z1, y=.1, dip=ZA):
    B.box(DC, ((x0 + x1) / 2, y - .04, (z0 + z1) / 2), (x1 - x0, .08, z1 - z0)); nx, nz = max(1, round((x1 - x0) / 2.6)), max(1, round((z1 - z0) / 2.6))
    for i in range(nx + 1):
        X = x0 + .12 + (x1 - x0 - .24) * i / nx; B.box(CL, (X, y - .16, (z0 + z1) / 2), (.1, .16, z1 - z0 - .04))
        for j in range(nz + 1): Z = z0 + .14 + (z1 - z0 - .28) * j / nz; B.box(CL, (X, (y - .24 + dip) / 2, Z), (.08, y - .24 - dip, .08))
def tirabzan(B, P, y=.1):
    """çelik küpeşte ve gergi telleri"""
    for a, b in zip(P, P[1:]):
        L = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(L / 1.4)); [B.tube(CL, [(a[0], y + h, a[1]), (b[0], y + h, b[1])], .028 if h > 1 else .011, 6 if h > 1 else 4) for h in (.35, .68, 1.02)]
        for i in range(n + 1): B.box(CL, (a[0] + (b[0] - a[0]) * i / n, y + .5, a[1] + (b[1] - a[1]) * i / n), (.045, 1.0, .045))
def ortu(B, T, R, kx, yan=2.3, sac=3.5, mah=5.6):
    """briket duvar, çelik direk ve makas, sac çatı. kx: kapının ekseni"""
    a, b, c, d = R; zm = (c + d) / 2; y0 = ZA - .1; O = [dict(x0=kx - a - 1.1, x1=kx - a + 1.1, y0=.1, y1=yan - .02, b='duz')]
    for p, q, o in (((a, d), (b, d), O), ((b, d - .415), (b, c + .415), []), ((b, c), (a, c), []), ((a, c + .415), (a, d - .415), [])):
        M, L = cerceve(p, q); B.push(M); nisduv(B, BK, L, y0, yan, .4, o, BK, BT, BT, adim=2); B.box(BT, (L / 2 if not o else (kx - a - 1.1) / 2, yan + .05, -.2), (L if not o else kx - a - 1.1, .1, .46)); o and B.box(BT, ((L + kx - a + 1.1) / 2, yan + .05, -.2), (L - (kx - a + 1.1), .1, .46)); B.pop()
    B.box(CL, (kx, yan + .1, d - .2), (2.5, .2, .3)); n = round((b - a) / 3.7); eg = math.atan2(mah - sac, (d - c) / 2 + .7); uz = math.hypot(mah - sac, (d - c) / 2 + .7)
    for i in range(n + 1):
        x = a + .2 + (b - a - .4) * i / n
        for z in (c + .2, d - .2): (abs(x - kx) > 1.3 or z < zm) and B.box(CL, (x, (yan + .1 + sac) / 2, z), (.16, sac - yan - .1, .16))
        T.box(CL, (x, sac - .02, zm), (.1, .12, d - c - .1)); m = round((d - c) / 2 / 1.4); up = lambda z: mah - .16 - (mah - sac) * abs(z - zm) / ((d - c) / 2 + .7)
        for s in (-1, 1):
            T.box(CL, (x, (up(zm) + up(d)) / 2, zm + s * (d - c) / 4), (.1, .1, math.hypot(up(zm) - up(d), (d - c) / 2)), (s * math.atan2(up(zm) - up(d), (d - c) / 2), 0, 0))
            for j in range(m): z, w = zm + s * (d - c) / 2 * j / m, zm + s * (d - c) / 2 * (j + 1) / m; T.box(CL, (x, (sac + up(z)) / 2, z + s * .001 * j), (.05, up(z) - sac, .05)) if j or s > 0 else None; T.tube(CL, [(x, sac, z), (x, up(w), w)], .022, 5)
    for s in (-1, 1):
        T.box(SC, ((a + b) / 2, (mah + sac) / 2 + .02 - .35 * (mah - sac) / uz, zm + s * ((d - c) / 4 + .35)), (b - a + 1.2, .05, uz), (s * eg, 0, 0))
        for j in range(5): z = zm + s * (d - c) / 2 * (j + .5) / 5; T.box(CL, ((a + b) / 2, mah - .09 - (mah - sac) * abs(z - zm) / ((d - c) / 2 + .7), z), (b - a + .6, .07, .06), (s * eg, 0, 0))
def moz(B, ad, x0, x1, z0, z1, y, uv=(0, 0, 1, 1)):
    u0, v0, u1, v1 = uv; B.face('img:' + ad, [(x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0)], [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], toward=V(x0, 99, z0)); B.box(BT, ((x0 + x1) / 2, y - .08, (z0 + z1) / 2), (x1 - x0 + .24, .12, z1 - z0 + .24))
def yapi():
    B, T = Builder(), Builder(); ortu(B, T, A, 2.25); ortu(B, T, C, 21, sac=3.4, mah=5.0)
    guverte(B, .95, 3.55, -8.9, 7.1); guverte(B, -9.9, .95, 2.7, 5.2); tirabzan(B, [(1.02, 2.76), (1.02, -8.8), (3.48, -8.8), (3.48, 6.5)]); tirabzan(B, [(.9, 2.78), (-9.8, 2.78), (-9.8, 5.12), (.9, 5.12), (1.02, 6.5)])
    guverte(B, 15.9, 26.1, 2.3, 5.4); guverte(B, 19.9, 22.1, 5.4, 7.1); tirabzan(B, [(19.95, 6.5), (19.95, 5.34), (15.98, 5.34), (15.98, 2.38), (26.02, 2.38), (26.02, 5.34), (22.05, 5.34), (22.05, 6.5)])
    levha(B, 3.0, -8.2, pi, .1); levha(B, 25.2, 4.6, -pi / 2, .1); levha(B, -9.2, 4.4, pi / 2, .1); return B, T
def taban():
    """örtü altındaki kazı: toprak taban, ev duvarlarının alt sıraları ve mozaikler"""
    B = Builder(); r = random.Random(4); [cukur(B, R, ZA, TP) for R in (A, C)]
    moz(B, 'yasam', -7.75, -.75, -7.2, 1.55, ZA + .09); moz(B, 'maske', 5.2, 8.0, -6.2, -3.4, ZA + .09); moz(B, 'senlik', 17.2, 24.8, -2.6, .78, ZA + .09)
    for a, b, h, w, t in (((-8.45, 1.4), (-8.45, -7.6), (.3, .85), .62, 1), ((-8.1, -8.0), (.6, -8.0), (.35, .8), .62, 2), ((4.4, -7.0), (8.9, -7.0), (.4, .75), .6, 3), ((4.35, -2.6), (4.35, -6.6), (.25, .7), .6, 4), ((8.85, -6.6), (8.85, .8), (.3, .85), .6, 5), ((4.6, -2.45), (7.0, -2.45), (.25, .55), .55, 6), ((4.4, 1.2), (8.6, 1.2), (.3, .6), .6, 7), ((16.5, -3.4), (25.4, -3.4), (.35, .8), .6, 8), ((16.45, 1.6), (16.45, -3.0), (.3, .7), .6, 9), ((25.5, -3.0), (25.5, 1.3), (.3, .65), .6, 10)):
        iritas(B, AT, a, b, h[1], w, t, y=ZA)
    kup(B, 6.6, -.9, ZA - .12, .8, .3, boya('#b9764f', 'toprak')); kup(B, 7.7, -.2, ZA - .1, .6, .24, boya('#a96a48', 'toprak')); [B.box(AT, (r.uniform(4.9, 8.2), ZA + .08, r.uniform(-2, .7)), (r.uniform(.15, .4), .2, r.uniform(.15, .35)), (0, r.uniform(0, 3), 0)) for _ in range(9)]; return B
def acma():
    """açık açma: evin beton zemininin altından çıkan taban"""
    B = Builder(); r = random.Random(9); a, b, c, d = K; cukur(B, K, ZK, TP); KA = (('#8e8576', -.25), ('#b4966f', -.75), ('#93765a', -1.0), ('#c4a67c', ZK))
    for p, q in (((a, c), (b, c)), ((b, c), (b, d)), ((b, d), (a, d)), ((a, d), (a, c))):
        M, L = cerceve(p, q); B.push(M); n = round(L / .6); y = [.0] * (n + 1)
        for ren, t in KA: s = [t + (r.uniform(-.06, .06) if t != ZK else 0) for _ in y]; [B.face(boya(ren, 'toprak'), [(L * i / n, s[i], 0), (L * (i + 1) / n, s[i + 1], 0), (L * (i + 1) / n, y[i + 1], 0), (L * i / n, y[i], 0)], [(L * i / n, s[i]), (L * (i + 1) / n, s[i + 1]), (L * (i + 1) / n, y[i + 1]), (L * i / n, y[i])], toward=V(L / 2, -.8, 99)) for i in range(n)]; y = s
        B.pop()
    moz(B, 'yasam', -24.9, -20.6, .3, 2.05, -1.1, (.0, .0, .6, .195)); B.box(TP2, (-22.75, -1.46, 1.17), (4.9, .46, 2.3)); B.box(BT, (-24.6, -.2, 4.2), (4.6, .16, 2.55), (.02, 0, 0)); [B.box(BT, (x, -.96, z), (.32, 1.5, .32)) for x, z in ((-26.4, 3.3), (-22.7, 3.3))]; [B.tube('demir', [(x, -.2, 2.95), (x + r.uniform(-.1, .1), -.2 + r.uniform(-.15, .1), 2.45 + r.uniform(-.15, .15))], .012, 4) for x in np.linspace(-26.7, -22.5, 13)]
    for p, q, h, t in (((-26.2, -.4), (-16.4, -.4), (.4, 1.1), 1), ((-19.6, -.9), (-19.6, -5.4), (.4, 1.0), 2), ((-23.6, -.9), (-23.6, -5.4), (.3, .8), 3), ((-26.2, -5.2), (-16.4, -5.2), (.5, 1.15), 4), ((-17.0, .1), (-17.0, 4.8), (.4, .9), 5)): iritas(B, AT, p, q, h[1], .6, t, y=ZK)
    [B.box(AT, (x, ZK + .1, z), (r.uniform(.2, .5), .25, r.uniform(.2, .4)), (0, r.uniform(0, 3), 0)) for x, z in ((r.uniform(-19, -17.6), r.uniform(.4, 4.6)) for _ in range(12))]
    P = [(a - .5, c - .5), (b + .5, c - .5), (b + .5, d + .5), (a - .5, d + .5), (a - .5, c - .5)]; tirabzan(B, P, 0)
    for x0, x1, z0, z1_ in ((a - 1.3, a, c - 1, d + 1), (b, b + 1.3, c - 1, d + 1), (a, b, d, d + 1), (a, b, c - 1, c)): yatay(B, KL, [(x0, z0), (x1, z0), (x1, z1_), (x0, z1_)], .02)
    levha(B, -21, 6.7, 0, .02); return B
def sokak():
    B = Builder(); yatay(B, AS, [(-60, 13.4), (60, 13.4), (60, 19.4), (-60, 19.4)], .0); r = random.Random(3)
    for z0, z1_ in ((12.2, 13.4), (19.4, 20.8)): B.box(KL, (0, -.02, (z0 + z1_) / 2), (120, .22, z1_ - z0))
    for x0, x1, z0, z1_ in ((-14.2, 14.9, 7, 12.2), (14.9, 29, 7, 12.2), (-28.3, -14.2, 6.5, 12.2), (-14.2, -11, -11, 7), (11, 15, -11, 7), (27, 29, -6, 7), (-11, 11, -11.4, -10), (15, 27, -6, -4.5)): yatay(B, KL, [(x0, z0), (x1, z0), (x1, z1_), (x0, z1_)], .02 + .0005 * (x0 % 3))
    for x in range(-52, 60, 18): B.cyl(CL, (x, 2.8, 20.4), .06, 5.6, 8); B.tube(CL, [(x, 5.5, 20.4), (x, 5.75, 19.4)], .035, 6); B.box('isik-sari', (x, 5.72, 19.2), (.22, .07, .5))
    bank(B, -4, 10.6, pi, .02); bank(B, 9, 10.6, pi, .02); levha(B, -8.6, 10.2, .3, .02); levha(B, 24.4, 9.6, .0, .02)
    for x in (-13.0, 13.0): B.lathe(BT, [(.62, 0), (.7, .5), (.58, .52), (.54, .4), (0, .4)], (x, .02, 11), 14)
    return B
def evler():
    B = Builder(); R_ = [boya(c) for c in ('#efe6d2', '#e4cfae', '#dfe3dc', '#e9c9b0', '#d8dde0', '#f1ead9')]
    for i, (x, w, k) in enumerate(((-45, 10, 2), (-33, 9.6, 3), (-21.5, 10.4, 2), (-9, 11, 2), (3.4, 10, 3), (15.2, 10.6, 2), (27.6, 10.6, 3), (40.5, 11, 2))): ev(B, x, 26.6, pi, w, 9.4, k, 2.9, .05, 'siva', R_[i % 6], 0, i + 3, 2.2, 1.2, i % 3 == 0)
    for i, (x, w, k, z) in enumerate(((-38, 10, 2, 3), (-37, 9.5, 2, -10), (36, 11, 2, 4), (37, 10, 3, -9))): ev(B, x, z, 0, w, 9.6, k, 2.9, 0, 'siva', R_[(i + 2) % 6], 0, i + 20, 2, 1.2, False)
    for i, (x, w, k) in enumerate(((-24, 10, 2), (-11, 10.6, 3), (2, 10, 2), (14.6, 10.4, 2), (26, 9.6, 3))): z = -18.5 - (i % 2) * 1.5; ev(B, x, z, 0, w, 9, k, 2.9, z1(x, z + 4.5), 'siva', R_[(i + 4) % 6], 0, i + 40, 2.4, 1.2, i % 2 == 0)
    return B
def uzak():
    U = Builder(); r = random.Random(6)
    def yer_(r):
        a, q = r.uniform(0, 2 * pi), 48 + 330 * r.random() ** .7; x, z = q * cos(a), q * sin(a); return None if abs(z - 16.5) < 13 and abs(x) < 120 else (x, z)
    kent(U, 230, 5, yer_, zemin, (2, 4), .8); return U
def model():
    Y, T = yapi(); return {'yapi': Y, 'cati': T, 'taban': taban(), 'acma': acma(), 'sokak': sokak(), 'evler': evler(), 'uzakkent': uzak()}
def serp(r):
    L = [(k, x, z, h, 1) for k, x, z, h in ((5, -13, 11, 3.2), (4, 13, 11, 3.4), (14, 31, 11, 6), (4, -31, 11, 5), (12, -13.2, -13, 6), (5, 13, -13, 5.5), (11, 31, -2, 5), (15, -30, -8, 1.4))]
    for _ in range(170):
        a, q = r.uniform(0, 2 * pi), r.uniform(50, 420); x, z = q * cos(a), q * sin(a)
        if abs(z - 16.5) > 9: L.append((r.choice((4, 5, 11, 12, 14, 8)), x, z, r.uniform(4, 9), 1))
    return L
DURAK = [('mahalle', -5, .02, 11.4), ('acma', -18.6, .02, 8), ('av', -4.2, .1, 3.9), ('coban', 2.2, .1, -2.4), ('kir', 1.8, .1, -6.2), ('maske', 2.9, .1, -4.6), ('senlik', 21, .1, 3.8)]
