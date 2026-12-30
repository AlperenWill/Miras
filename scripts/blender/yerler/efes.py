"""Efes (Selçuk, İzmir): yukarı agoradan limana inen cadde, bugünkü ören yeri. Yapıların yeri ve taban izleri OpenStreetMap'ten 1:1 okundu.
Kent ızgarası -z yönüne oturtuldu: haritanın 'yukarısı' gerçek kuzeyin yaklaşık 14° doğusudur. Kaynaklar ve neyin temsilî olduğu: docs/EFES.md"""
from yer_kit import *
from akd_kit import *
from akd_kit import duv2, cokuz, bloklar, devrik, icinde
MA = [boya(h, 'mermer') for h in ('#d8cdb9', '#c6baa5', '#b8ad99', '#cfc4b0', '#aea48f')]; MS = [boya(h, 'mermer') for h in ('#bdb4a3', '#a8a091', '#c8bfae', '#989184', '#b3a997', '#bfb39e')]; MM = MA[0]; KI = boya('#cfc3ac', 'kirectasi'); KB = boya('#c6b99f', 'kesme'); MZ = boya('#c2b496', 'moloz'); TU = boya('#d9f2ee', 'tugla'); TP = boya('#efe2c8', 'toprak'); GRN = boya('#a7a29b', 'mermer'); AHS = boya('#d8cbb8', 'eski-ahsap'); AHD = boya('#c4ac94', 'eski-ahsap'); SV = boya('#e2d6c0', 'siva'); KRM = boya('#a8513c', 'siva')
gy.TILE['img:mozaik'] = gy.TILE['img:aslan'] = gy.TILE['img:iz'] = 1.0; gy.MATS.update({'img:mozaik': ('#cfc6b4', .9, 0), 'img:aslan': ('#cfc6b4', .9, 0), 'img:iz': ('#cfc6b4', .9, 0)})
EGIM = .8; ISIK = {k: (2560, 32) for k in ('ust', 'kuret', 'yamac', 'celsus', 'tiyatro', 'liman')}; ISIK['celsus'] = (2560, 40); ISIK['tiyatro'] = (3584, 32); GUNES = ((.45, .62, .42), 3.1, (1, .94, .84)); TAVAN = 400; ADIM = .28; YASAK = {'koyu', 'su'}; ISIKGECER = {'uzak-cati'}
# ---- yollar: (x, z, y), genişlik. Arazi yolun kotuna uyar
KUR = [(0, 6, 2.5), (5, 13, 2.8), (44, 39, 6.0), (73, 55, 8.6), (93, 66, 10.6), (151, 102, 16.8), (170, 117, 19.2), (200, 142, 22.8), (211, 161, 24.6)]
MRM = [(0, 6, 2.5), (0, -1, 2.4), (0, -178, 2.6), (-2.4, -212, 2.6), (-2, -248, 2.6), (0, -286, 2.6)]; ARK = [(2, -284, 2.6), (-22, -287, 2.4), (-66, -288, 2.0), (-106, -289, 1.6), (-441, -298, .4)]
TYOL = [(0, -174, 2.6), (6, -186, 3.0), (17, -216, 3.6)]; YL = [(KUR, 8.4), (MRM, 8.0), (ARK, 13.0), ([(211, 161, 24.6), (290, 162, 28.4)], 6.0), ([(211, 161, 24.6), (220, 182, 25.0), (231, 198, 25.2)], 6.0), (TYOL, 4.0), ([(44, 39, 6.0), (52, 16, 6.2), (52, 6, 6.0)], 3.4), ([(44, 40, 6.0), (47.4, 44, 6.4)], 5.0)]
O_, CY = (363, 160), 0.
OD = Tiyatro(363, 160, 0, 28.6, 4.8, [13, 10], .66, .38, .9, 0.0, 1.5, .5, .9); TI = Tiyatro(27, -246, -pi / 2, 3.6, 13.5, [22, 22, 22], .78, .42, 1.5, .12, 2.2, 1.0, 1.1)
R4 = lambda x0, x1, z0, z1: [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
AGORA = R4(-157, -17, -166, -27.4); MEYDAN = R4(-58, -20, -27.4, -1.2); YE = [R4(0, 45, 45.4, 57), R4(0, 45, 57.6, 71), R4(0, 45, 71.6, 88)]; YY = (8.0, 11.4, 14.8); MRD = [(46, 6.2, 47.5, 8.0), (54, 8.0, 60.6, 11.4), (68, 11.4, 74.6, 14.8)]
DUZ = [(AGORA, -.2, 1.2), (MEYDAN, 0., 1.0), (R4(-19.4, -4.4, -26, 14), 2.35, .5), (R4(58, 73, 36, 44), 7.9, 5), ([(114, 74), (119, 66), (134, 74), (128, 84)], 13.0, 5), (R4(32, 47, 6, 23), 5.4, 3), (R4(58, 97, -24, 34), 9.0, 7), (R4(6, 47, -57, 0), 3.6, 6), (R4(205, 228, 135, 154), 23.4, 5), (R4(150, 232, 184, 213), 25.0, 7), (R4(150, 226, 215.4, 262), 28.4, 1.4), (R4(243, 420, 165, 282), 28.4, 9), (R4(284, 340, 112, 162), 28.8, 6), (R4(235, 250, 188, 212), 25.6, 4), ([(52, 72), (96, 95), (92, 126), (52, 122)], 15, 9), (R4(-17, -3, -178, -20), 2.6, 1.0), (R4(3, 19, -272, -224), 3.6, 2)] + [(R4(-1.4, 46, p[0][1] + (1.6 if k else .8), p[2][1] + 1.6), y, .8) for k, (p, y) in enumerate(zip(YE, YY))]
_NK = np.array([(-60, 10, 5), (-100, 30, 9), (-150, 60, 22), (-60, 80, 30), (-10, 128, 30), (50, 130, 25), (100, 132, 21), (112, 112, 16), (165, 146, 23), (150, 172, 27), (130, 240, 36), (60, 200, 58), (0, 260, 100), (150, 330, 90), (240, 330, 46), (330, 300, 32), (420, 320, 30), (470, 230, 26), (460, 150, 27), (400, 110, 34), (430, 220, 27), (330, 90, 37), (240, 100, 32), (180, 70, 27), (140, 40, 20), (110, -10, 14), (100, -80, 20), (70, -120, 14), (30, -130, 5), (14, -100, 3.2), (14, -40, 3.4), (150, -60, 34), (150, -160, 56), (108, -205, 33), (112, -246, 35), (106, -288, 28), (40, -160, 9), (72, -164, 18), (170, -250, 66), (240, -120, 84), (240, -20, 74), (320, 0, 62), (230, -300, 78), (120, -360, 30), (60, -340, 8), (10, -330, 3), (-60, -330, 2), (-60, -240, 2), (-160, -200, 0), (-160, -100, 0), (-220, 0, 6), (-300, -100, -1), (-300, -320, -1), (-460, -300, -1), (-300, -500, -1), (0, -500, 1), (200, -480, 24), (-300, 120, 26), (-200, 200, 80), (430, -160, 40), (520, 0, 24), (500, 400, 60)], float)
_K = [None]
def ova(x, z):
    from scipy.interpolate import RBFInterpolator
    if _K[0] is None: _K[0] = RBFInterpolator(_NK[:, :2] / 100, _NK[:, 2], kernel='linear', smoothing=.02)
    q = np.stack([np.clip(np.ravel(x), -480, 540), np.clip(np.ravel(z), -520, 420)], -1) / 100; return np.concatenate([_K[0](q[i:i + 60000]) for i in range(0, len(q), 60000)]).reshape(np.shape(x))
def ybol(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); D, Y = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YL:
        for (ax, az, ay), (bx, bz, by) in zip(P, P[1:]): dx, dz = bx - ax, bz - az; t = np.clip(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); d = np.hypot(x - ax - dx * t, z - az - dz * t) - w / 2; m = d < D; D = np.where(m, d, D); Y = np.where(m, ay + (by - ay) * t, Y)
    return D, Y
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); sk = x.shape; x, z = np.atleast_1d(x), np.atleast_1d(z); h = ova(x, z) + .5 * fgur(x * .05, z * .05, 0, 3); d, y = ybol(x, z); q = 1 - yumusak((d - 4.5) / 11); h = h * (1 - q) + y * q
    for P, Y_, w in DUZ: q = 1 - yumusak(cokuz(x, z, P) / w); h = h * (1 - q) + Y_ * q
    for T, *k in ((OD, 6, 5), (TI, 9, 13)):   # sıraların altındaki toprak dış duvarın dışına taşmasın: doğal zeminden yukarı çıkmaz
        g = T.zemin(h, x, z, *k, 0); R = np.hypot(x - T.cx, z - T.cz); h = np.where((R > T.R0 + 1) & (R < T.R1 + 2.8), np.minimum(g, h), g)
    m = np.ones(x.shape)
    for P in (AGORA, MEYDAN): m = np.minimum(m, yumusak(cokuz(x, z, P) / .8 + .2))
    q = (1 - yumusak(d / 1.6)) * m; h = h * (1 - q) + y * q
    for z0, y0, z2, y2 in MRD: q = yumusak((2.2 - np.abs(x - 47.4)) / .4) * ((z > z0 - .4) & (z < z2 + 7.6)); h = h * (1 - q) + (np.interp(z, [z0, z2], [y0, y2]) - .5 * ((z > z0 - .2) & (z < z2))) * q
    q = yumusak((x + 20.6) / .4) * yumusak((-3.8 - x) / .4) * yumusak((4.6 - np.abs(z + 6)) / .4); h = h * (1 - q) + (np.interp(x, [-20.2, -16.2], [-.2, 2.2]) - .3 * (x < -16.4)) * q   # meydana inen basamak
    r = np.hypot(x - 60, z + 40); uz = yumusak((r - 620) / 900); gn = yumusak((z - .25 * x - 60) / 900); dg = yumusak((x - 250) / 1500) * .35; u = 0 + 330 * gn + 120 * dg + 60 * np.maximum(0, fgur(x * .0016, z * .0016, 0, 8)) * (gn + dg); return ((h * (1 - uz) + u * uz)).reshape(sk)
_G = {}
def izgara(ad, x, z):   # zemin ve yol uzaklığı 40 cm'lik ızgaradan okunur
    if not _G: gx, gz = np.arange(-180, 460, .4), np.arange(-340, 300, .4); X, Z = np.meshgrid(gx, gz); _G.update(z=zemin(X, Z), y=ybol(X, Z)[0])
    u, v = (x + 180) / .4, (z + 340) / .4; H = _G[ad]; i, j = int(u), int(v)
    if not (u >= 0 and v >= 0 and j < H.shape[0] - 1 and i < H.shape[1] - 1): return float(zemin(np.array([float(x)]), np.array([float(z)]))[0]) if ad == 'z' else 99.
    a, b = u - i, v - j; return float(H[j, i] * (1 - a) * (1 - b) + H[j, i + 1] * a * (1 - b) + H[j + 1, i] * (1 - a) * b + H[j + 1, i + 1] * a * b)
z1 = lambda x, z: izgara('z', x, z)
yk = lambda x, z: float(ybol(np.array(float(x)), np.array(float(z)))[1])
# ---- ortak parçalar
def doseli(B, P, w, tohum=0, M=MS, a=(.8, 1.5), b=(.9, 1.9), kal=.24, bos=.03, dy=.05):
    """Yol boyunca enine sıralar halinde mermer levhalar; altında düz bir taban"""
    r = random.Random(tohum)
    for k, (p, q) in enumerate(zip(P, P[1:])):
        L = math.hypot(q[0] - p[0], q[1] - p[1]); d = np.array([q[0] - p[0], q[1] - p[1]]) / L; N = np.array([-d[1], d[0]]); eg = math.atan2(q[2] - p[2], L); yaw = -math.atan2(d[1], d[0]); at = lambda u, v: (p[0] + d[0] * u + N[0] * v, p[2] + (q[2] - p[2]) * u / L, p[1] + d[1] * u + N[1] * v)
        n = max(1, int(L / 6)); [B.face(TP, [(lambda c: (c[0], c[1] + dy - .06, c[2]))(at(u, v)) for u, v in ((L * i / n, -w / 2), (L * (i + 1) / n, -w / 2), (L * (i + 1) / n, w / 2), (L * i / n, w / 2))], toward=V(p[0], 999, p[1])) for i in range(n)]; u = 0
        while u < L - .05:
            l = r.uniform(*a); l = L - u if L - u - l < .5 else l; v = -w / 2
            while v < w / 2 - .05:
                g = r.uniform(*b); g = w / 2 - v if w / 2 - v - g < .5 else g; c = at(u + l / 2, v + g / 2)
                if r.random() > bos: B.push(tr(c[0], c[1] + dy - kal / 2 + r.uniform(-.012, .012), c[2]) @ ry(yaw) @ rz(eg)); B.push(rx(r.uniform(-.006, .006)) @ rz(r.uniform(-.006, .006))); m = r.choice(M); lx, lz, ku, kv, t = l / 2 - .0125, g / 2 - .0125, r.uniform(0, 9), r.uniform(0, 9), r.choice((1, -1)); B.box(m, (0, 0, 0), (2 * lx, kal, 2 * lz), skip='tb'); Q = [(-lx, -lz), (lx, -lz), (lx, lz), (-lx, lz)]; B.face(m, [(i, kal / 2, j) for i, j in Q], [(ku + t * i, kv + j) for i, j in Q], toward=V(0, 9, 0)); B.pop(); B.pop()
                v += g
            u += l
def sac(B, x0, x1, z0, z3, y, H, mat=MM, dis=True, yan=(1, 1)):
    """Üç yüzü işli saçaklık bloğu: z0 arka (duvar), z3 ön"""
    k = H / 1.1; q = y
    for h, o in ((.2, 0), (.22, .04), (.05, .1), (.26, .03), (.05, .09), (.12, .1), (.11, .3), (.09, .36)): h *= k; o *= k; a, b = x0 - o * yan[0], x1 + o * yan[1]; B.box(mat, ((a + b) / 2, q + h / 2, (z0 + z3 + o) / 2), (b - a, h + .002, z3 + o - z0)); q += h
    if dis:
        yy = y + .84 * k; n = max(1, int((x1 - x0) / (.17 * k))); [B.box(mat, (x0 + (x1 - x0) * (i + .5) / n, yy, z3 + .15 * k), (.09 * k, .11 * k, .12 * k), skip='bk') for i in range(n)]
        for s, x, e in ((-1, x0, yan[0]), (1, x1, yan[1])): m = max(1, int((z3 - z0) / (.17 * k))); e and [B.box(mat, (x + s * .15 * k, yy, z0 + (z3 - z0) * (i + .5) / m), (.12 * k, .11 * k, .09 * k), skip='b') for i in range(m)]
    return y + H
def al3(B, x0, x1, z0, z3, y, h, mat=MM, yay=False):
    """Alınlık: üçgen ya da yay biçimli"""
    c0 = c = (x0 + x1) / 2; w = (x1 - x0) / 2
    if yay: R = (w * w + h * h) / (2 * h); t = math.asin(min(1, w / R)); P = [(c + R * math.sin(a), y + h - R + R * cos(a)) for a in np.linspace(-t, t, 15)]
    else: P = [(x0, y), (c, y + h), (x1, y)]
    kesit(B, mat, P[::-1], z0, z3 - .22)
    N = [(0, 1)] * len(P)
    if yay: N = [(math.sin(a), cos(a)) for a in np.linspace(-t, t, 15)]
    else: k = w / math.hypot(w, h); N = [(-.18, .9), (0, 1 / k), (.18, .9)]
    for o0, o1, e in ((-.06, .14, 0), (.14, .27, .25)):
        X = [[(p[0] + n[0] * o, p[1] + n[1] * o) for p, n in zip(P, N)] for o in (o0, o1)]
        for i in range(len(P) - 1):
            a, b, d, c = X[0][i], X[0][i + 1], X[1][i], X[1][i + 1]; r0, r1 = z0, z3 + e; m = V((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (r0 + r1) / 2)
            for q, y_ in (([(*a, r1), (*b, r1), (*c, r1), (*d, r1)], V(0, 0, 9)), ([(*a, r0), (*b, r0), (*c, r0), (*d, r0)], V(0, 0, -9)), ([(*d, r0), (*c, r0), (*c, r1), (*d, r1)], V(0, 9, 0)), ([(*a, r0), (*b, r0), (*b, r1), (*a, r1)], V(0, -9, 0))): B.face(mat, q, toward=m + y_ * 99)
        for i, y_ in ((0, -99), (-1, 99)): B.face(mat, [(*X[0][i], z0), (*X[0][i], z3 + e), (*X[1][i], z3 + e), (*X[1][i], z0)], toward=V(c0 + y_, P[i][1], z0))
_H = {}
def heyk(B, x, y, z, yaw=0, boy=1.0, tip=0, mat=MA[3]):
    """Örtülü mermer heykel; tip: 0–3 duruş, bas=False başsız"""
    if tip not in _H: b = Builder(); kol = (((-.02, .1, .1), (.1, -.05, .05)), ((-.05, -.05, .08), (-.02, .16, .12)), ((-.1, -.02, .06), (.02, -.05, .1)), ((0, .2, .1), (.05, -.05, .02)))[tip % 4]; heykel(b, mat, ayakta(kol, True, tip < 4), .05, .05); _H[tip] = [(np.array(f, float)) for f in yuzler(b)]
    B.push(yercer(x, z, yaw, y) @ np.diag([boy, boy, boy, 1.0])); [B.face(mat, [tuple(p) for p in f], out=V(0, f[:, 1].mean(), 0), smooth=True) for f in _H[tip]]; B.pop()
def yuzler(b):
    P = b.v; return [[P[i] for i in f] for f in b.f]
def kduv(B, a, b, y0, h, d=.8, mat=None, t=0, g=1.0, f=.4, acik=(), ustm=MZ, taban=0, icm=None):
    """a→b harabe duvarı: iki yüzlü, üstü yıkık"""
    M, L = cerceve(a, b); B.push(M); duv2(B, mat or MZ, L, y0, yikik(y0 + h if not callable(y0) else h, g, f, t, taban), d, acik, ustm=ustm, icm=icm, adim=.9); B.pop()
def yduv(B, P, h, d=.7, mat=None, t=0, g=.5, dip=.6, kapali=False):
    """Araziye oturan alçak duvar dizisi (temel kalıntısı)"""
    Q = P + (P[:1] if kapali else [])
    for i, (a, b) in enumerate(zip(Q, Q[1:])):
        M, L = cerceve(a, b); at = lambda u: z1(a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L); B.push(M); duv2(B, mat or MZ, L, lambda u: at(u) - dip, lambda u: at(u) + max(.15, h + g * float(gur(u * .5, t + i * 3.1, 0, t)) - g / 2), d, ustm=mat or MZ, adim=1.0); B.pop()
def cit(B, pts, h=1.0, m=AHD, ara=1.8):
    for a, b in zip(pts, pts[1:]):
        a, b = V(*a), V(*b); L = np.linalg.norm(b - a); n = max(1, round(L / ara)); yaw = -math.atan2(b[2] - a[2], b[0] - a[0]); eg = math.asin((b[1] - a[1]) / L); [B.box(m, (*(a + (b - a) * i / n + V(0, h * .5 - .1, 0)),), (.09, h + .2, .09), (0, yaw, 0)) for i in range(n + 1)]
        for y in (h - .05, h * .5): p = (a + b) / 2; B.push(tr(p[0], p[1] + y, p[2]) @ ry(yaw) @ rz(eg)); B.box(m, (0, 0, 0), (L, .09, .06)); B.pop()
def kusak(B, T, w=2.4, n=56, t=0, mat=MZ):
    """Tiyatronun arkasındaki dış duvar: en üst sıradan bugünkü zemine iner"""
    A = np.linspace(-T.asa, pi + T.asa, n + 1); P = lambda R, a: T.dunya(R * cos(a), -R * math.sin(a)); f = lambda a: T.y + T.H + .5 + .9 * float(gur(cos(a) * 4, math.sin(a) * 4, t, 2)); R0, R1 = T.R1 - .1, T.R1 + w; O = V(T.cx, T.y, T.cz)
    for a, b in zip(A, A[1:]):
        p, q, u, v = P(R1, a), P(R1, b), P(R0, a), P(R0, b); ha, hb = f(a), f(b); da, db = min(z1(*p), ha) - 1.2, min(z1(*q), hb) - 1.2
        B.face(mat, [(p[0], da, p[1]), (q[0], db, q[1]), (q[0], hb, q[1]), (p[0], ha, p[1])], [(a * R1, da), (b * R1, db), (b * R1, hb), (a * R1, ha)], out=O); B.face(mat, [(u[0], ha, u[1]), (v[0], hb, v[1]), (q[0], hb, q[1]), (p[0], ha, p[1])], toward=V(p[0], 9999, p[1])); B.face(mat, [(u[0], T.y + T.H - .4, u[1]), (v[0], T.y + T.H - .4, v[1]), (v[0], hb, v[1]), (u[0], ha, u[1])], [(a * R0, 0), (b * R0, 0), (b * R0, hb - T.y - T.H), (a * R0, ha - T.y - T.H)], toward=O)
    for a, e in ((A[0], -.2), (A[-1], .2)): p, u, c = P(R1, a), P(R0, a), P(R0, a + e); d = min(z1(*p), T.y + T.H) - 1.2; B.face(mat, [(p[0], d, p[1]), (u[0], T.y - 1, u[1]), (u[0], f(a), u[1]), (p[0], f(a), p[1])], [(0, d), (w, T.y - 1), (w, f(a)), (0, f(a))], toward=V(c[0], T.y, c[1]))
def pano(B, x, z, yaw, yazi, y=None): levha(B, x, z, yaw, z1(x, z) if y is None else y, yazi, 1.15, .5)
yol2 = lambda P, u: (lambda s: (lambda i: tuple(np.array(P[i][:2]) + (np.array(P[i + 1][:2]) - np.array(P[i][:2])) * (u - s[i]) / (s[i + 1] - s[i])))(min(len(P) - 2, max(0, int(np.searchsorted(s, u)) - 1))))(np.cumsum([0] + [math.dist(p[:2], q[:2]) for p, q in zip(P, P[1:])]))
def yan(P, u, v):   # yol boyunca u, yana v (sağ artı): nokta ve yön açısı (yüzü yola)
    a, b = np.array(yol2(P, u)), np.array(yol2(P, u + .5)); d = (b - a) / np.linalg.norm(b - a); n = np.array([-d[1], d[0]]); p = a + n * v; return float(p[0]), float(p[1]), math.atan2(-n[0] * v, -n[1] * v)
# ---- yukarı kent: Odeon, bazilika, Prytaneion, Domitianus, Pollio, Memmius, Herkül Kapısı
def ust_():
    B = Builder(); r = random.Random(1); y = 28.6; OD.ciz(B, MA[1], MS[2], KB, 6, 60, .35, 3, 1); kusak(B, OD, 2.2, 40, 3)
    B.push(tr(363 - 22, y, 163.4)); L = 44; O = [dict(x0=22 + k * 4.6 - w / 2, x1=22 + k * 4.6 + w / 2, y0=0, y1=h) for k, w, h in ((-2, 1.3, 2.5), (-1, 1.3, 2.6), (0, 1.8, 2.9), (1, 1.3, 2.6), (2, 1.3, 2.5))] + [dict(x0=.9, x1=2.9, y0=0, y1=2.8, b='duz'), dict(x0=41.1, x1=43.1, y0=0, y1=2.8)]; duv2(B, KI, L, -.4, lambda u: 3.3 + .9 * float(gur(u * .35, 0, 0, 4)) + 1.0 * (abs(u - 22) < 3) - .5 * (int(u / 1.1) % 2), .9, O, ustm=KI, adim=.55); [soveler(B, MM, o, .24, .08, alt=False) for o in O[:5]]; B.pop()
    for k in (-1.5, -.5, .5, 1.5, 2.5, -2.5): x = 363 + k * 4.6; kolon(B, MM, x, 164.5, y - .25, 3.0, .24, 'korint', kai=.6, kab=abs(k) < 1, kir=None if abs(k) < 1 else 1.6 + .4 * k)
    # bazilika: üç nefli, İyon başlıklı uzun yapı
    for j, z in enumerate((166.6, 174.8)):
        for i in range(34): x = 252 + i * 4.45; h = (4.6, 1.3, 4.6, 0, .9, 2.3, 4.6, 1.5, 0, 3.1, .7)[(i * 3 + j * 5) % 11]; kolon(B, MA[i % 3], x, z, 28.36, 4.6, .33, 'ion', kir=None if h > 4 else max(.5, h), kab=h > 4)
    B.box(MA[2], (326, 28.32, 176.4), (152, .5, .9)); B.box(MA[1], (326, 28.18, 177.2), (152, .4, .8)); [B.box(r.choice(MS), (252 + i * 1.6, 28.33, 165.3 + (j + .5) * 1.8), (1.56, .2, 1.76), (r.uniform(-.01, .01), 0, r.uniform(-.01, .01)), skip='b') for i in range(94) for j in range(6) if r.random() > .1 + .2 * (j in (2, 3))]
    bloklar(B, z1, lambda q: (q.uniform(262, 398), q.uniform(180, 196)), 60, 5, (MA[0], MA[1], KI), .36); bloklar(B, z1, lambda q: (q.uniform(262, 395), q.uniform(205, 268)), 40, 6, (MA[0], MA[2], KI), .36); yduv(B, R4(277, 299, 206, 222), .4, 1.1, KI, 5, .3, kapali=True)
    # Prytaneion: iki kalın Dor sütunu, avlu temelleri
    for x, h in ((317, None), (321.4, None), (312.6, 2.2), (325.8, 1.2)): kolon(B, MA[1], x, 153, 28.75, 7.2, .52, 'korint', yiv=True, kir=h)
    B.push(tr(0, 0, 153)); sac(B, 316.4, 322, -.5, .5, 28.75 + 7.2, .95); B.pop(); yduv(B, R4(309, 338, 124, 150), .9, .9, MZ, 7, .8, kapali=True); yduv(B, [(312, 140), (335, 140)], .6, .7, MZ, 8); yduv(B, R4(287, 306, 130, 158), .7, .9, MZ, 9, .7, kapali=True); [B.box(MM, (316 + k * 2, 28.95, 156.5), (1.7, .5, .8)) for k in range(5)]
    # kutsal yolun iki yanı: kaideler ve kırık sütunlar
    for i in range(13): x = 220 + i * 5.2; yy = z1(x, 158) - .1; kolon(B, MA[i % 4], x, 157.6, yy, 3.6, .27, 'korint', kir=(None if i in (3, 4, 8) else .6 + (i * 7 % 5) * .5), kai=.5, kab=i in (3, 4, 8))
    doseli(B, [(290, 162, 28.4), (211, 161, 24.6)], 4.6, 4, bos=.08); doseli(B, [(211, 161, 24.6), (220, 182, 25.0), (231, 198, 25.2)], 5, 6, bos=.1); yduv(B, [(284, 158.4), (240, 158)], 1.2, .8, MZ, 12, .9)
    # Memmius Anıtı: basamaklı kaide, kemerli gövde, kabartmalı bloklar
    x, z, y = 217.5, 145, 23.4; [B.box(KI, (x, y - .3 + .32 * i, z), (12.6 - i * .9, .66, 12.6 - i * .9)) for i in range(4)]; y += .98
    for k in range(4):
        B.push(yercer(x, z, k * pi / 2, y)); n = (1, .62, .8, .35)[k]; B.box(KB, (-3.6, 2.6 * n, 3.6), (1.7, 5.2 * n, 1.7)); 
        if n > .6: o = dict(x0=-1.7, x1=1.7, y0=0, y1=2.7 * n, b='kemer'); B.push(tr(0, 0, 3.9)); duvar(B, KB, 5.6, 0, 5.2 * n, [o], x0=-2.8); soge(B, KB, o, 1.0); B.pop(); apsis(B, KB, 0, 1.7, 2.7 * n, 0, 2.9, 12); B.box(MM, (0, 5.2 * n + .3, 3.4), (6.6, .6, 1.6))
        B.pop()
    yatay(B, KI, R4(x - 3, x + 3, z - 3, z + 3), y + .02); [(B.box(MM, (x + a, y + 6.85 + b, z + 3.4), (1.2, 2.1, .7)), heyk(B, x + a, y + 5.85 + b, z + 3.84, 0, 1.0, t)) for a, b, t in ((-1.6, 0, 0), (0, 0, 3), (1.6, 0, 1))]
    # Hydreion ve Pollio Çeşmesi
    yduv(B, R4(206, 210.6, 138, 149), 1.6, .8, KB, 14, .7, kapali=True); [kolon(B, GRN, 205.4, 139 + i * 3, z1(205.4, 139 + i * 3) - .1, 4.0, .28, 'korint', kir=(None, 2.2, None, 1.1)[i], kab=i in (0, 2)) for i in range(4)]
    B.push(yercer(238, 201, -pi / 2, 25.5)); kemer(B, KB, -4.2, 4.2, 0, 3.6, 1.3, 0, 'kemer', 1.5); B.box(MM, (0, 9.45, .1), (11.6, .35, 1.7)); o = dict(x0=-4.2, x1=4.2, y0=0, y1=3.6, b='kemer'); apsis(B, MZ, 0, 4.2, 3.6, 0, -.65, 14); B.box(MM, (0, .45, 2.4), (9.4, 1.1, .35)); [B.box(MM, (s * 4.6, .45, 1.2), (.35, 1.1, 2.6)) for s in (-1, 1)]; [heyk(B, a, .1, -2.2 + .3 * abs(a), 0, 1.0, i) for i, a in enumerate((-2.2, 0, 2.2))]; B.pop()
    # Domitianus Tapınağı'nın terası: iki katlı cephede ayakta kalan sütunlar ve atlaslar
    B.push(tr(150, 0, 214)); duv2(B, KB, 74, 24, lambda u: 28.6 + 1.0 * float(gur(u * .3, 0, 0, 9)) + 2.6 * yumusak((9 - abs(u - 52)) / 3), 1.6, [dict(x0=4 + i * 7, x1=7.4 + i * 7, y0=25, y1=27.0, b='kemer') for i in range(10)], ustm=MZ, adim=.9); [B.box('koyu', (5.7 + i * 7, 26.6, -1.5), (3.3, 3.4, .1)) for i in range(10)]; B.pop()
    for a in (199.4, 203.6): kolon(B, MA[1], a, 211.6, 24.9, 5.0, .36, 'korint', kai=.5); B.box(MM, (a, 31.2, 211.6), (.9, .5, .9)); heyk(B, a, 31.4, 211.7, pi, 1.45, 2 if a < 200 else 1); B.box(MM, (a, 34.25, 211.6), (.9, .5, .9))
    B.push(tr(0, 0, 211.6) @ np.eye(4)); sac(B, 198.8, 204.2, -.45, .45, 29.9, .9); sac(B, 198.8, 204.2, -.45, .45, 34.45, .7); B.pop(); [kolon(B, MA[2], a, 211.6, 24.9, 5.0, .36, 'korint', kir=h, kai=.5) for a, h in ((191, 2.6), (195.2, 1.4), (208, 3.2), (212.4, 1.2))]; bloklar(B, z1, lambda q: (q.uniform(160, 214), q.uniform(199, 209)), 46, 8, (MM, MA[1], KI), .36)
    # Herkül Kapısı: aslan postlu iki kabartma
    yaw = math.atan2(-(151 - 200), -(102 - 142)); hx, hz, hy = 170, 117, 19.2; B.push(yercer(hx, hz, yaw, hy))
    for s in (-1, 1):
        B.box(MM, (s * 1.95, 1.45, 0), (1.05, 3.0, 1.2)); B.box(MA[1], (s * 1.95, 3.05, 0), (1.2, .22, 1.35)); B.box(MA[2], (s * 3.3, .9, -.1), (1.6, 2.0, 1.4)); B.box(MA[1], (s * 4.6, .6, 0), (1.0, 1.4, 1.2))
        for f in (1, -1): B.push(ry(0 if f > 0 else pi) @ tr(s * f * 1.95, .1, .62)); heyk(B, 0, .15, 0, 0, 1.38, 3 if s * f > 0 else 1, MM); B.lathe(MA[1], [(.05, .1), (.09, 1.0), (.14, 1.25), (0, 1.35)], (s * f * .34, .1, .06), 8); B.pop()
        kolon(B, MA[1], s * 3.3, .4, 1.9, 2.9, .24, 'korint', kir=None if s < 0 else 1.5, kab=s < 0)
    B.pop(); pano(B, 352, 180.4, 2.7, 'Odeon|MS 2. yüzyıl'); pano(B, 220.5, 188.5, -.6, 'Domitianus|Tapınak terası'); pano(B, 175.5, 116.6, .9, 'Herkül Kapısı'); pano(B, 312, 178.6, 2.8, 'Bazilika|Devlet Agorası'); bank(B, 340, 181, pi, z1(340, 181)); bank(B, 300, 181, pi, z1(300, 181)); return B
# ---- Kuretler Caddesi
def kuret():
    B = Builder(); r = random.Random(2); doseli(B, KUR, 7.0, 1); LT = sum(math.dist(p[:2], q[:2]) for p, q in zip(KUR, KUR[1:])); atla = lambda u, v: (v < 0 and (38 < u < 54 or 60 < u < 78 or 128 < u < 146)) or 191 < u < 203 or (v > 0 and 43 < u < 54)   # yapıların önü boş
    for v in (-4.2, 4.2):
        u = 12
        while u < LT - 6:
            if not atla(u, v):
                x, z, a = yan(KUR, u, v); i = int(u * 1.7 + v); t = (i * 7) % 10; y = yk(x, z)
                if t < 7: h = (3.9, 1.1, 2.4, .7, 3.9, 1.6, 2.9)[t]; kolon(B, MA[i % 5] if i % 4 else GRN, x, z, y - .06, 3.9, .26, 'korint', kir=None if h > 3.8 else h, kab=h > 3.8, kai=.0 if i % 3 else .45, seg=16)
                elif t < 9: B.box(MM, (x, y + .5, z), (.85, 1.2, .85), (0, a, 0)); B.box(MA[1], (x, y + 1.15, z), (1.0, .16, 1.0), (0, a, 0)); t == 8 and heyk(B, x, y + 1.22, z, a, 1.05, 4 + i % 3)
                else: B.box(MA[2], (x, y + .3, z), (1.4, .7, .8), (0, a + .2, 0))
            u += 3.3
    for v, s in ((-3.75, 1), (3.75, 1)):   # yolun iki yanında kaldırım basamağı
        u = 9.0
        while u < LT - 4: x, z, a = yan(KUR, u, v); B.box(MA[int(u) % 5], (x, yk(x, z) + .1, z), (1.44, .34, .42), (0, a, 0)); u += 1.5
    # caddenin iki yanında dükkân duvarları
    for v, u0, u1 in ((-10, 82, 124), (-9, 150, 188), (9, 112, 186), (9, 206, 226), (-9, 206, 226)):
        (a, b, _), (c, d, _) = yan(KUR, u0, v), yan(KUR, u1, v); n = round((u1 - u0) / 5.5); P = [(a + (c - a) * i / n, b + (d - b) * i / n) for i in range(n + 1)]
        for i, (p, q) in enumerate(zip(P, P[1:])):
            if v < 0: p, q = q, p
            m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); yy = yk(*m); L = math.dist(p, q); M, _ = cerceve(q, p); B.push(M); O = [dict(x0=L / 2 - 1.2, x1=L / 2 + 1.2, y0=yy + .05, y1=yy + 2.3)] if i % 4 != 2 else []; duv2(B, MZ if i % 3 else TU, L, yy - 1.4, lambda u: yy + 2.7 + 1.4 * float(gur(u * .5, i * 2.3, v, 3)), .8, O, ustm=MZ, adim=.8); O and soveler(B, MM, O[0], .22, .05, alt=False)
            if O: [B.face(MZ if q_ else TP, Q, toward=T_) for Q, T_, q_ in (([(L / 2 - 2.2, yy + .04, -.8), (L / 2 + 2.2, yy + .04, -.8), (L / 2 + 2.2, yy + .04, -4), (L / 2 - 2.2, yy + .04, -4)], V(0, 999, 0), 0), ([(L / 2 - 2.2, yy - .5, -4), (L / 2 + 2.2, yy - .5, -4), (L / 2 + 2.2, yy + 3, -4), (L / 2 - 2.2, yy + 3, -4)], V(L / 2, yy, 99), 1), ([(L / 2 - 2.2, yy - .5, -.8), (L / 2 - 2.2, yy - .5, -4), (L / 2 - 2.2, yy + 3, -4), (L / 2 - 2.2, yy + 3, -.8)], V(99, yy, -2), 1), ([(L / 2 + 2.2, yy - .5, -.8), (L / 2 + 2.2, yy - .5, -4), (L / 2 + 2.2, yy + 3, -4), (L / 2 + 2.2, yy + 3, -.8)], V(-99, yy, -2), 1))]
            B.pop()
    # Traianus Çeşmesi: önde havuz, arkada iki katlı cephenin kalan orta bölümü
    X, Z, A = yan(KUR, 137, -8.6); y = 13.0; B.push(yercer(X, Z, A, y)); o = .55
    B.box(KI, (0, .05, -1), (15, .5, 10)); [B.box(MA[1], (0, .5, 3.4), (12.4, .7, .5)), B.box(MA[0], (0, .9, 3.4), (12.6, .16, .66))]; [B.box(MA[1], (s * 6.1, .5, .6), (.5, .7, 6)) for s in (-1, 1)]; yatay(B, 'su', [(-5.8, -2.2), (5.8, -2.2), (5.8, 3.2), (-5.8, 3.2)], .52)
    B.push(tr(-6.6, 0, -3)); nisduv(B, boya('#b08a74', 'moloz'), 13.2, 0, lambda u: 4.4 + .7 * float(gur(u * .6, 0, 0, 6)) + .8 * (abs(u - 6.6) < 2.6), 1.1, [dict(x0=c - .6, x1=c + .6, y0=1.4, y1=3.3, kor=.5) for c in (1.6, 4.0, 9.2, 11.6)] + [dict(x0=5.5, x1=7.7, y0=1.6, y1=4.6, kor=.6)], ustm=MZ, adim=.6); B.pop()
    for x, h in ((-5.4, 1), (-3.4, 1), (-1.75, 2), (1.75, 2), (3.4, 1), (5.4, 1)):
        B.box(MA[1], (x, 1.0, -2.2), (.95, 1.9, 1.0)); kolon(B, MM, x, -2.2, 1.95, 2.7, .23, 'korint', seg=16); B.box(MM, (x, 4.9, -2.3), (.95, .5, 1.3))
        if h > 1: B.box(MA[1], (x, 5.6, -2.2), (.75, .95, .75)); B.box(MM, (x, 7.1, -2.2), (.5, 2.1, .5)); B.box(MA[1], (x, 8.22, -2.2), (.72, .24, .72))
    [sac(B, a - .4, b + .4, -3, -1.75, 4.95, .62) for a, b in ((-5.4, -3.4), (3.4, 5.4))]; sac(B, -2.2, 2.2, -2.6, -1.8, 8.34, .5); al3(B, -2.45, 2.45, -2.6, -1.6, 8.84, 1.15); B.box(MM, (0, 1.6, -2.6), (1.5, 1.6, .8)); B.lathe(MA[1], [(.3, 0), (.34, .2), (0, .3)], (-.2, 2.4, -2.5), 14); [B.box(MA[1], (.2 + s * .22, 2.5, -2.4), (.17, .2, .42)) for s in (-1, 1)]
    for s in (-1, 1): B.push(tr(s * 6.6, 0, 0)); B.box(MA[1], (0, 1.5, -.6), (.9, 3.2, 5.2)); B.box(MM, (0, 3.25, -.6), (1.3, .4, 5.6)); B.pop()
    [devrik(B, MA[i % 4], -4.4 + i * 1.5, 4.9, .25, .24, 1.6 + .3 * (i % 3), .1 * i, 0) for i in range(6)]; B.pop()
    # Hadrianus Tapınağı: dört destek, ortada Suriye alınlığı kemeri; arkada kabartmalı kapı duvarı
    X, Z, A = yan(KUR, 69, -8.4); y = 7.9; HA = (X, Z, A, y); B.push(yercer(X, Z, A, y)); [B.box(MA[1], (0, -.55 + .24 * i, 1.0 - i * .34), (9.4, .9, 7.6)) for i in range(3)]; g = .38
    for x in (-3.85, 3.85): B.box(MM, (x, g + 2.15, 2.6), (.72, 4.3, .72)); B.box(MA[1], (x, g + .2, 2.6), (.95, .4, .95)); [B.box(MA[1], (x + s * .2, g + 2.2, 2.6 + .37), (.1, 3.1, .03)) for s in (-1, 1)]; B.lathe(MM, [(.5, 0), (.56, .3), (.74, .62)], (x, g + 4.3 - .1, 2.6), 4, (0, pi / 4, 0)); B.box(MM, (x, g + 4.86, 2.6), (1.1, .14, 1.1))
    for x in (-1.55, 1.55): kolon(B, MM, x, 2.6, g, 4.92, .34, 'korint', yiv=False)
    for s in (-1, 1): sac(B, min(s * 1.5, s * 4.25), max(s * 1.5, s * 4.25), 2.2, 3.0, g + 4.93, .85, yan=(s < 0, s > 0)); B.push(tr(s * 3.85, 0, 0) @ ry(s * pi / 2)); sac(B, *((-2.2, 1.7) if s > 0 else (-1.7, 2.2)), -.35, .35, g + 4.93, .85, yan=(0, 0)); B.pop()
    for k in range(18):   # kemer: iç içe silmeli taşlar
        a, b = pi * k / 18, pi * (k + 1) / 18; c = (a + b) / 2
        for R, t, zz, m in ((1.62, .36, .84, MM), (1.98, .2, .98, MA[1]), (2.18, .16, 1.24, MM)): B.push(tr((R + t / 2) * cos(c) * .98, g + 4.95 + (R + t / 2) * math.sin(c), 2.6) @ rz(c)); B.box(m, (0, 0, 0), (t, (R + t) * pi / 18 * 1.06, zz)); B.pop()
    heyk(B, 0, g + 6.2, 3.0, 0, .32, 0); B.push(tr(-4.7, 0, -1.7)); W = 9.4; o = dict(x0=3.35, x1=6.05, y0=g, y1=g + 4.1); duv2(B, MA[1], W, -.3, lambda u: g + 5.2 + .25 * (int(u) % 2), .9, [o], ustm=MA[2], adim=.6); soveler(B, MM, o, .42, .16, alt=False); soveler(B, MA[2], dict(o, x0=o['x0'] - .42, x1=o['x1'] + .42, y1=o['y1'] + .42), .16, .22, alt=False); B.pop()
    q = [(1.95 * cos(a), g + 4.75 + 1.6 * math.sin(a)) for a in np.linspace(0, pi, 15)]; kesit(B, MM, q, -2.0, -1.62); K = [(0, .5, 0, 1.0, .16, .16, .2), (0, 1.12, 0, 1.16, .16, .15, .24)] + [(0, .5, s * .5, .35, .09, .1, .12) for s in (-1, 1)] + [(s * (.5 + .22 * i), .35 + .16 * math.sin(i * 1.9), s * (.72 + .22 * i), .4 + .12 * math.sin(i * 1.9 + 2), .07, .05, .1) for s in (-1, 1) for i in range(5)] + [(s * .5, .9, s * 1.0, .75, .06, .04, .08) for s in (-1, 1)]; B.push(tr(0, g + 4.8, -1.62)); kabart(B, MM, 3.4, 1.5, 60, 26, K, True); B.pop()   # alınlıktaki kadın figürü
    for s in (-1, 1):   # yan duvarlar ve üst frizdeki alçak kabartma
        B.push(tr(s * 3.05, g + 4.25, -1.68)); q = random.Random(s + 5); kabart(B, MA[0], 2.6, .85, 70, 26, [z for i in range(6) for x in (-1.05 + i * .42,) for z in ((x, .3, x, .55, .08, .085, .1), (x, .68, x, .7, .062, .06, .1), (x, .3, x - .06, .05, .05, .035, .08), (x, .3, x + .08, .05, .05, .035, .08), (x, .55, x + q.uniform(-.2, .2), .4 + q.uniform(-.1, .2), .035, .03, .07))], True); B.pop()
    B.push(tr(-4.7, 0, -7.6) @ np.eye(4)); duv2(B, MZ, 9.4, -.3, lambda u: g + 4.3 + .8 * float(gur(u * .6, 0, 0, 3)), .8, ustm=MZ, adim=.7); B.pop()
    for s in (-1, 1): a, b = ((-4.7, -7.6), (-4.7, -2.6)) if s < 0 else ((4.7, -2.6), (4.7, -7.6)); kduv(B, b, a, -.3, g + 4.4, .75, MZ, 20 + s, .9)
    yatay(B, MS[1], [(-4, -7.6), (4, -7.6), (4, -1.6), (-4, -1.6)], g + .02); B.box(MM, (0, g + .45, -6.2), (2.0, .9, 1.4)); [(B.box(MM, (x, .55, 4.4), (.78, 1.1, .78)), B.box(MA[1], (x, 1.16, 4.4), (.98, .16, .98)), B.box(MA[1], (x, .1, 4.4), (.98, .2, .98))) for x in (-3.85, -1.55, 1.55, 3.85)]; B.pop()
    # Varius Hamamı: tuğla kemerli duvarlar
    for i, (a, b, h) in enumerate((((60, 24), (96, 24), 4.6), ((60, 2), (96, 2), 5.6), ((60, -22), (96, -16), 4.2), ((96, 26), (96, -16), 5.0), ((60, -22), (60, 24), 4.0), ((78, 24), (78, 2), 5.2))): M, L = cerceve(a, b, 9); B.push(M); O = [dict(x0=c - 1.5, x1=c + 1.5, y0=0, y1=2.0, b='kemer') for c in np.arange(4.5, L - 3, 7.5)]; duv2(B, TU if i % 2 else MZ, L, -1.2, lambda u, i=i, h=h: h + 1.9 * float(gur(u * .28, i * 3, 0, 5)), 1.3, O, ustm=MZ, adim=.9); B.pop()
    # Umumi tuvalet: üç duvar boyunca delikli mermer sıra, önünde oluk, ortada havuz ve sütunlar
    x0, x1_, z0, z3, y = 32.6, 46.0, 7.4, 20.5, 5.4
    for a, b, k in (((x0, z3), (x0, z0), 0), ((x0, z0), (x1_, z0), 1), ((x1_, z0), (x1_, z3 - 5), 2)):
        kduv(B, a, b, y - .5, 3.1, .6, TU if k == 1 else MZ, 30 + k, .7); M, L = cerceve(a, b, y); B.push(M); n = int((L - 1.4) / .62); B.box(KI, (L / 2, .2, .74), (L - .5, .42, .1)); d = .62
        for i in range(n):   # oturak: ortası delik taş
            u = .75 + i * d; [B.box(MM, q, s) for q, s in (((u + d / 2 - .1, .46, .38), (.2 - .012, .12, .78)), ((u - d / 2 + .1, .46, .38), (.2 - .012, .12, .78)), ((u, .46, .1), (.22, .12, .22)), ((u, .46, .72), (.22, .12, .1)))]; B.box('koyu', (u, .1, .4), (.2, .02, .5))
        B.box(MA[2], (L / 2, .03, 1.12), (L - 1.2, .1, .5)); B.box('koyutas', (L / 2, .085, 1.12), (L - 1.2, .01, .18)); B.pop()
    yatay(B, MS[1], R4(x0 - .3, x1_ + .3, z0 - .3, z3), y + .04); B.face('img:mozaik', [(34.4, y + .06, 18.6), (44.2, y + .06, 18.6), (44.2, y + .06, 9.2), (34.4, y + .06, 9.2)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(39, 999, 14)); B.box(MA[1], (39.3, y + .12, 14), (4.6, .3, 4.2)); B.box('su', (39.3, y + .25, 14), (4.0, .06, 3.6)); [B.box(MM, (39.3 + a, y + .3, 14 + b), s) for a, b, s in ((2.15, 0, (.3, .3, 3.6)), (-2.15, 0, (.3, .3, 3.6)), (0, 1.95, (4.6, .3, .3)), (0, -1.95, (4.6, .3, .3)))]; [kolon(B, GRN, 39.3 + a * 2.15, 14 + b * 1.95, y + .4, 3.4, .2, 'korint', kir=None if (a, b) in ((-1, -1), (1, -1)) else (1.1 if a > 0 else 2.0), kab=b < 0, seg=14) for a in (-1, 1) for b in (-1, 1)]
    # Sekizgen (Arsinoe IV'e ait olduğu düşünülen mezar) ve güneydeki mozaikli stoa
    x, z = 21.5, 31.5; y = z1(x, z); [B.lathe(MA[i % 3], [(3.6 - .35 * i, -2.0 + .34 * i), (3.6 - .35 * i, .0 + .34 * i), (0, .0 + .34 * i)], (x, y, z), 8, (0, pi / 8, 0)) for i in range(4)]; B.lathe(MM, [(2.0, 1.0), (2.0, 2.7), (2.3, 2.85), (2.3, 3.05), (0, 3.05)], (x, y, z), 8, (0, pi / 8, 0)); [kolon(B, MM, x + 2.1 * cos(a), z + 2.1 * math.sin(a), y + 3.0, 2.3, .16, 'korint', kir=None if k in (5, 6) else .4 + .3 * (k % 3), seg=12, kab=k in (5, 6)) for k, a in enumerate(np.arange(8) * pi / 4 + pi / 8)]
    for i in range(8):
        u0 = 70 + i * 5.4; (px, pz, pa), (qx, qz, _) = yan(KUR, u0, 7.0), yan(KUR, u0 + 5.4, 7.0); y0, y2 = yk(px, pz) + .35, yk(qx, qz) + .35; yy = (y0 + y2) / 2; M, L = cerceve((px, pz), (qx, qz), yy); B.push(M); B.box(MA[2], (L / 2, -.25, 0), (L, .5, 5.0)); B.face('img:mozaik', [(.05, .012, 1.9), (L - .05, .012, 1.9), (L - .05, .012, -1.9), (.05, .012, -1.9)], [(0, 0), (1, 0), (1, .72), (0, .72)], toward=V(0, 99, 0)); kolon(B, MA[i % 3], .2, -2.3, 0, 3.6, .24, 'korint', kir=None if i in (2, 3, 6) else 1 + (i * 3 % 4) * .4, kab=i in (2, 3, 6), seg=16); B.push(tr(0, 0, 3.2)); B.push(tr(L, 0, 0) @ ry(pi)); duv2(B, MZ if i % 2 else TU, L, -.6, lambda u, i=i: 3.0 + 1.0 * float(gur(u * .6, i, 0, 8)), .8, [dict(x0=1.6, x1=3.4, y0=0, y1=2.1)], ustm=MZ, adim=.7); B.box('koyu', (2.5, 1.05, -.75), (1.8, 2.1, .05)); B.pop(); B.pop(); B.pop()
    # Hadrianus Kapısı: caddenin dibinde, güneye çıkan sokağın başında üç açıklıklı ince kapı
    B.push(yercer(-5.2, 13.6, -.35, z1(-5.2, 13.6))); [(B.box(MM, (x, 2.3, 0), (.66, 4.8, .9)), B.box(MA[1], (x, .35, 0), (.9, .9, 1.15)), B.box(MA[1], (x, 4.75, 0), (.86, .24, 1.1))) for x in (-3.4, -1.35, 1.35, 3.4)]; [sac(B, a, b, -.45, .45, 4.86, .7, yan=(s < 0, s > 0)) for a, b, s in ((-3.7, -1.05, -1), (1.05, 3.7, 1))]
    for k in range(12): a, b = pi * k / 12, pi * (k + 1) / 12; c = (a + b) / 2; B.push(tr(1.42 * cos(c), 4.95 + 1.42 * math.sin(c), 0) @ rz(c)); B.box(MM, (0, 0, 0), (.44, 1.64 * pi / 12 * 1.05, .84)); B.pop()
    [kolon(B, MM, x, 0, 5.56, 2.5, .19, 'korint', seg=14, kir=None if x < 0 else 1.2, kab=x < 0) for x in (-3.3, -1.45, 3.3)]; sac(B, -3.6, -1.15, -.3, .3, 8.06, .45); B.pop()
    bloklar(B, z1, lambda q: yan(KUR, q.uniform(82, 222), q.choice((-1, 1)) * q.uniform(5.2, 7.6))[:2], 46, 4, (MM, MA[1], KI), .3); [pano(B, *yan(KUR, u, v)[:2], yan(KUR, u, v)[2], t, yk(*yan(KUR, u, v)[:2])) for u, v, t in ((60.5, -5.3, 'Hadrianus Tapınağı|MS 2. yüzyıl'), (147, -5.3, 'Traianus Çeşmesi|MS 2. yüzyıl başı'))]; pano(B, 49.6, 23.5, -1.2, 'Umumi Tuvalet|Latrina'); return B
# ---- Yamaç Evler: koruma çatısı altında üç teras
def freskduv(B, L, y0, h, z=0, t=0, tab='#e9dfcb'):
    """Panolu duvar resmi: açık zemin, kızıl çerçeveler, koyu etek"""
    e = z + .012; B.box(boya('#b98a5c', 'siva'), (L / 2, y0 + .3, z + .01), (L, .6, .03)); n = max(1, round(L / 1.7)); w = L / n; [B.box(KRM, (L / 2, y0 + q, e), (L, .07, .03)) for q in (.66, h - .2)]
    for i in range(n):
        c = (i + .5) * w; [B.box(KRM, (c + s * (w / 2 - .12), y0 + (h + .4) / 2, e), (.05, h - .95, .03)) for s in (-1, 1)]; m = boya(('#c9803e', '#8d3f33', '#6f7f5a', '#4c6473')[(i + t) % 4], 'siva'); B.box(m, (c, y0 + h * .56, e), (.2, .34, .03)) if (i + t) % 2 else B.box(boya('#d9b46a', 'siva'), (c, y0 + h * .55, e), (w * .42, h * .3, .025)); B.box(m, (c, y0 + h * .56 + .24, e), (.12, .13, .03))
def yamac():
    B = Builder(); r = random.Random(3); X0, X1 = 0, 45
    for k, (P, y) in enumerate(zip(YE, YY)):
        z0, z3 = P[0][1], P[2][1]; yatay(B, boya('#cbb48e', 'toprak'), P, y + .03); D = z3 - z0; zd = z0 + (3.2 if k == 0 else 4.6)   # zd: gezi yolunun ekseni
        # arka istinat duvarı
        B.push(tr(X0, 0, z3 + .3)); B.push(tr(X1 - X0, 0, 0) @ ry(pi)); duvar(B, MZ, X1 - X0, y - .5, y + 3.7 if k < 2 else y + 6.5, [], adim=3); B.pop(); B.pop(); B.box(MZ, ((X0 + X1) / 2, y + (3.72 if k < 2 else 6.5), z3 + .55), (X1 - X0, .3, .8)); 
        # odalar: enine duvarlar, sıvalı ve resimli
        for i, x in enumerate((0.4, 9, 18, 27, 36, 44.4)):
            za, zb = zd + 1.6, z3; h = (3.2, 2.5, 3.0, 2.3, 2.9, 3.1)[(i + k) % 6]; f = lambda u, i=i, h=h: h + .5 * float(gur(u * .7, i * 3 + k, 0, 4)); B.push(cerceve((x, za), (x, zb), y)[0]); duv2(B, SV, zb - za, -.1, f, .5, [dict(x0=1.0, x1=2.2, y0=0, y1=2.05)] if i in (2, 4) else [], ustm=TU, adim=.8); B.pop()
            L = zb - za - 2.6
            for s in (1, -1):
                if (i == 0 and s > 0) or (i == 5 and s < 0): continue
                M = cerceve((x, za + 2.5), (x, zb), y)[0] if s > 0 else cerceve((x + .5, zb), (x + .5, za + 2.5), y)[0]; B.push(M); freskduv(B, L, .02, min(2.2, h - .3), .0, i + k); B.pop()
        for i in range(5):
            x0, x1 = (0.9, 9.5, 18.5, 27.5, 36.5)[i], (9, 18, 27, 36, 44.4)[i]; B.push(cerceve((x1, z3 - .05), (x0, z3 - .05), y)[0]); freskduv(B, x1 - x0, .02, 2.3, .35, i * 2 + k); B.pop(); c, m = (x0 + x1) / 2, z3 - 3.7
            if i == 2 or (i + k) % 3 == 0:   # sütunlu avlu ve havuz
                yatay(B, MS[1], R4(x0 + .3, x1 - .3, zd + 1.7, z3 - .4), y + .05); B.box(MA[1], (c, y + .14, m), (3.4, .26, 2.6)); B.box('koyutas', (c, y + .28, m), (2.8, .02, 2.0)); [kolon(B, MA[1], c + a * 2.3, m + b * 1.9, y + .04, 3.0, .19, 'korint', kir=None if (a + b + i) % 4 else 1.2, kab=bool((a + b + i) % 4), seg=14) for a in (-1, 1) for b in (-1, 1)]
            else: t = 'img:aslan' if (i, k) in ((1, 1), (3, 0)) else 'img:mozaik'; w, d = (x1 - x0) / 2 - .5, min(2.5, (z3 - zd - 2.4) / 2); mz = z3 - .6 - d; B.face(t, [(c - w, y + .05, mz + d), (c + w, y + .05, mz + d), (c + w, y + .05, mz - d), (c - w, y + .05, mz - d)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(c, 999, mz))
            q = random.Random(i * 7 + k); [kup(B, x0 + .7 + j * .55, z3 - .75, y + .05, q.uniform(.5, .8), .2) for j in range(2 + i % 2)]
        # gezi yolu: ahşap döşeme ve korkuluk
        x0 = 5.0; B.box(AHS, ((x0 + 46.6) / 2, y + .1, zd), (46.6 - x0, .14, 2.0)); cit(B, [(45.0, y + .17, zd + 1.0), (x0 + .05, y + .17, zd + 1.0), (x0 + .05, y + .17, zd - 1.0), (45.0, y + .17, zd - 1.0)], 1.0)
    B.push(tr(45, 0, 45.3) @ ry(pi)); duv2(B, MZ, 45, 3.0, lambda u: 8.6 + .8 * float(gur(u * .4, 0, 0, 9)), .7, ustm=MZ, adim=.9); B.pop()
    for z0, y0, z2, y2 in MRD: basamak(B, (47.4, z2, y2 + .05), (47.4, z0, y0 + .05), 3.2, MS[1], .17, 1.2, yan=True, on=MA[2])
    for (za, y), zb in zip(((47.5, 8.0), (60.6, 11.4), (74.6, 14.8)), (54, 68, 84)): B.box(MS[2], (47.4, y - .1, (za + zb) / 2), (3.2, .32, zb - za)); cit(B, [(49.1, y + .05, za), (49.1, y + .05, zb)]); 
    [cit(B, [(49.1, y0 + .05, z0), (49.1, y2 + .05, z2)]) for z0, y0, z2, y2 in MRD]; cit(B, [(45.8, 14.85, 84), (49.1, 14.85, 84)])
    # Yamaç Ev 1: üstü otlu temeller
    for i, P in enumerate((R4(56, 74, 84, 100), R4(74, 90, 88, 104), R4(56, 70, 104, 120), R4(72, 88, 108, 122))): yduv(B, P, .9, .7, MZ, 40 + i, .8, .9, kapali=True)
    pano(B, 45.4, 43.2, -.6, 'Yamaç Evler|MÖ 1. – MS 7. yüzyıl', z1(45.4, 43.2)); return B
def cati():
    """Yamaç evlerin koruma çatısı: çelik makas, yarı saydam örtü (ayrıntısı temsilî)"""
    U = Builder(); yt = lambda z: 13.6 + (z - 44) * .235; Z_ = np.linspace(44, 90, 8); XX = np.linspace(-1.5, 50.5, 7)
    for i, (a, b) in enumerate(zip(Z_, Z_[1:])):
        for u, v in zip(XX, XX[1:]):
            for s in (-1, 1): U.face(boya('#f3f0e8' if s > 0 else '#e6e1d5', 'krem'), [(u, yt(a) + .9 + .02 * s, a), (v, yt(a) + .9 + .02 * s, a), (v, yt(b) + .55 + .02 * s, b), (u, yt(b) + .55 + .02 * s, b)], toward=V(0, 9999 * s, 0))
        U.face(boya('#ddd8cc', 'krem'), [(-1.5, yt(b) + .55, b), (50.5, yt(b) + .55, b), (50.5, yt(b) + .9, b), (-1.5, yt(b) + .9, b)], toward=V(20, 0, -999))
    for x in XX: [U.tube('gri', [(x, yt(z) + d, z) for z in (44, 90)], .09, 6) for d in (.4, -.7)]; [U.tube('gri', [(x, yt(a) + (.4 if i % 2 else -.7), a), (x, yt(b) + (-.7 if i % 2 else .4), b)], .05, 5) for i, (a, b) in enumerate(zip(Z_, Z_[1:]))]
    for x in (-1.5, 24.5, 50.5):
        for z in (44.0, 58, 71.4, 90): U.tube('gri', [(x, z1(x, z) - .5, z), (x, yt(z) + .4, z)], .16, 8)
    [U.tube('gri', [(-1.5, yt(z) + .4, z), (50.5, yt(z) + .4, z)], .07, 6) for z in Z_]; return U
# ---- Celsus Kütüphanesi ve meydanı
def celsus():
    B = Builder(); r = random.Random(4); doseli(B, [(-19.6, -13, 0), (-39, -13, 0)], 22.6, 7, dy=.04, bos=.01)
    # caddeden meydana inen basamaklar ve istinat duvarları
    basamak(B, (-16.2, -6, 2.52), (-20.2, -6, .05), 8.6, MS[2], .2, 1.2, yan=False, on=MA[1]); B.box(TP, (-10.0, 2.3, -6), (12.4, .3, 8.6)); doseli(B, [(-3.9, -6, 2.5), (-16.2, -6, 2.5)], 8.6, 9, dy=.02, bos=0); [B.box(MA[1], (-18.2, 1.0, z), (4.4, 3.6, .5)) for z in (-1.4, -10.6)]
    B.push(cerceve((-20.0, -10.8), (-20.0, -23.6))[0]); duv2(B, KB, 12.8, -.5, lambda u: 3.1 + .3 * (int(u / 1.2) % 2), .7, ustm=KB, adim=.6); B.pop()
    kduv(B, (-39.4, -1.6), (-20.4, -1.6), -.5, 4.2, .9, MZ, 3, 1.0); [kolon(B, GRN, -36 + i * 4.4, -3.2, .04, 4.2, .28, 'korint', kir=(None, 1.6, 2.8, 1.0)[i], kab=i == 0) for i in range(4)]
    B.push(yercer(-39, -13, pi / 2, .04)); P = 1.9; W = 10.5   # yerel +z doğuya, meydana bakar
    n = 9; [B.box(MA[(i * 2) % 3], (0, P * (n - i) / n / 2 - .1, 2.55 + .36 * i + .18), (17.6, P * (n - i) / n + .2, .36)) for i in range(n)]; B.box(MA[1], (0, P / 2 - .1, 1.0), (21.4, P + .2, 3.1)); [(B.box(MM, (s * 9.75, P / 2 + .1, 4.0), (1.7, P + .4, 3.0)), B.box(MA[1], (s * 9.75, P + .36, 4.0), (1.95, .16, 3.2)), B.box(MA[1], (s * 9.75, .12, 4.0), (1.95, .3, 3.2)), B.box(MA[2], (s * 9.75, P + .7, 4.4), (.9, .55, 1.4))) for s in (-1, 1)]
    SX = (-9.45, -7.15, -4.05, -1.75, 1.75, 4.05, 7.15, 9.45); KAP = [(-5.6, 1.9, 4.3), (0, 2.3, 5.1), (5.6, 1.9, 4.3)]; NIS = [-8.3, -2.9, 2.9, 8.3]; zc = 1.55; y1_ = P + 6.9
    O = [dict(x0=W + x - w / 2, x1=W + x + w / 2, y0=P, y1=P + h) for x, w, h in KAP]; N_ = [dict(x0=W + x - .72, x1=W + x + .72, y0=P + 1.15, y1=P + 4.6, kor=.6) for x in NIS]
    U_ = [dict(x0=W + x - .85, x1=W + x + .85, y0=y1_ + 1.9, y1=y1_ + 4.7) for x, _, _ in KAP]; UN = [dict(x0=W + x - .6, x1=W + x + .6, y0=y1_ + 1.95, y1=y1_ + 4.4, kor=.5) for x in (-2.9, 2.9, -8.3, 8.3)]; tepe = lambda u: y1_ + 6.0 + .35 * (int(u * 1.3) % 2) - .5 * (abs(u - W) > 9)
    B.push(tr(-W, 0, 0)); nisduv(B, MA[1], 2 * W, 0, tepe, .95, O + N_ + U_ + UN, icm=KB, som=MM, ustm=KB, adim=1.0); [soveler(B, MM, o, .3, .14, alt=False) for o in O]; [soveler(B, MA[2], dict(o, x0=o['x0'] - .3, x1=o['x1'] + .3, y1=o['y1'] + .3), .14, .2, alt=False) for o in O]; [soveler(B, MM, o, .16, .08) for o in N_ + U_ + UN]; B.pop()
    for x, w, h in KAP: sac(B, x - w / 2 - .5, x + w / 2 + .5, -.1, .22, P + h + .46, .5); B.box(MA[2], (x, P + h + 1.35, .02), (w + .9, .7, .06))
    for i, x in enumerate(NIS):
        heyk(B, x, P + 1.3, -.12, 0, 1.42, i); B.box(MM, (x, P + 1.22, -.1), (1.2, .18, .9)); a, b = SX[2 * i], SX[2 * i + 1]
        for c in (a, b): kolon(B, MA[(i + (c == a)) % 3], c, zc, P, 5.75, .34, 'korint', kai=.72, seg=22); B.box(MM, (c, P + 3.0, .05), (.62, 5.0, .16)); B.box(MM, (c, P + 5.55, .1), (.8, .42, .26))
        sac(B, a - .36, b + .36, -.05, zc + .36, P + 5.75, 1.15)
        for q in range(5): B.push(tr(a + (b - a) * (q + .5) / 5, P + 5.72, .85)); B.box(MA[2], (0, 0, 0), (.3, .06, 1.0)); B.pop()
    for a, b in ((-7.15, -4.05), (-1.75, 1.75), (4.05, 7.15)): sac(B, a + .3, b - .3, -.05, .36, P + 5.75, 1.15, yan=(0, 0))
    # üst kat: sütunlar alttaki aralıkların üstünde çift olur
    for k, (a, b) in enumerate(((-7.15, -4.05), (-1.75, 1.75), (4.05, 7.15))):
        for c in (a, b): kolon(B, MA[(k + 1) % 3], c, zc, y1_, 5.0, .27, 'korint', kai=1.0, seg=20); B.box(MM, (c, y1_ + 2.9, .05), (.5, 3.8, .14))
        sac(B, a - .3, b + .3, -.05, zc + .3, y1_ + 5.0, .85); al3(B, a - .55, b + .55, .1, zc + .5, y1_ + 5.86, 1.25 if k == 1 else 1.0, yay=k != 1)
    for s in (-1, 1): c = s * 9.45; kolon(B, MA[1], c, zc, y1_, 5.0, .27, 'korint', kai=1.0, seg=20); sac(B, c - .34, c + .34, -.05, zc + .3, y1_ + 5.0, .85)
    for x in (-2.9, 2.9): sac(B, x - .85, x + .85, -.05, .3, y1_ + 5.0, .85, yan=(0, 0))
    for x in SX: B.box(MA[2], (x, y1_ + .5, zc), (.86, .7, .86))
    # salon: kitap dolabı nişleri, önünde seki, ortada yarım yuvarlak niş (16,72 × 10,92 m)
    A_, D_, zb = 8.36, 10.92, -.95; yatay(B, MS[1], [(-A_, zb), (A_, zb), (A_, zb - D_), (-A_, zb - D_)], P + .02); h = lambda t: (lambda u: P + 6.2 + 1.4 * float(gur(u * .45, t, 0, 7)))
    ns = lambda C, w: [dict(x0=c - q / 2, x1=c + q / 2, y0=P + .94, y1=P + 3.49, kor=.58) for c, q in zip(C, w)]; ap = dict(x0=A_ - 2.1, x1=A_ + 2.1, y0=P + .94, y1=P + 3.9, b='kemer')
    B.push(tr(-A_, 0, zb - D_)); duvar(B, TU, 2 * A_, P, h(1), ns((1.6, 3.9, 12.8, 15.1), (1.07,) * 4) + [ap], adim=.8); [(soge(B, TU, o, .58), B.face(TU, [(o['x0'], o['y0'], -.58), (o['x1'], o['y0'], -.58), (o['x1'], o['y1'], -.58), (o['x0'], o['y1'], -.58)], toward=V(o['x0'], P + 2, 99))) for o in ns((1.6, 3.9, 12.8, 15.1), (1.07,) * 4)]; apsis(B, TU, A_, 2.1, P + 3.9, P + .94, 0, 14, zem=MS[1]); B.push(tr(2 * A_, 0, -2.6) @ ry(pi)); duvar(B, MZ, 2 * A_, 0, h(1), [], adim=.8); B.pop(); [B.face(MZ, [(a, h(1)(a), 0), (b, h(1)(b), 0), (b, h(1)(2 * A_ - b), -2.6), (a, h(1)(2 * A_ - a), -2.6)], toward=V(a, 999, 0)) for a, b in zip(np.linspace(0, 2 * A_, 21), np.linspace(0, 2 * A_, 21)[1:])]; B.pop()
    for s in (-1, 1):
        L = D_; M = tr(s * A_, 0, zb if s < 0 else zb - D_) @ ry(-s * pi / 2); B.push(M); C = ns((2.2, 5.46, 8.7), (1.15, 1.2, 1.15)); nisduv(B, TU, D_, P, h(2 + s), 1.6, C, icm=MZ, ustm=MZ, adim=.8); B.box(MA[1], (L / 2, P + .47, .51), (L, .94, 1.02)); [kolon(B, MA[2], u, .8, P + .94, 4.0, .19, 'korint', kir=.5 + .6 * (i % 3 == 1), seg=14) for i, u in enumerate((.9, 3.8, 7.1, 10))]; B.pop()
        c = s * (2.1 + (A_ - 2.1) / 2); B.box(MA[1], (c, P + .47, zb - D_ + .51), (A_ - 2.1, .94, 1.02))
    B.box(MM, (0, P + 1.35, zb - D_ - .9), (1.5, .8, 1.0)); B.pop()
    # Mazaios ve Mithridates Kapısı: üç kemer, ortası geride
    B.push(tr(-30.4, .04, -24.4)); H = 7.6
    for s in (-1, 1):
        B.push(tr(s * 5.6 - 3.7, 0, 1.0)); L = 5.4; o = dict(x0=L / 2 - 1.35, x1=L / 2 + 1.35, y0=0, y1=3.9, b='kemer'); B.push(tr(.95 if s < 0 else 1.05, 0, 0)); duv2(B, MA[0], L, -.3, H - 1.1, 3.6, [o], adim=3); soveler(B, MA[2], o, .3, .07, alt=False); [B.box(MM, (u, 3.2, .06), (.72, 6.6, .16)) for u in (.4, L - .4)]; [B.box(MA[1], (u, 6.2, .1), (.86, .5, .26)) for u in (.4, L - .4)]; sac(B, 0, L, -3.6, .05, H - 1.1, 1.1); B.box(MA[1], (L / 2, H + .95, -1.7), (L - .5, 1.9, 2.9)); B.box(MM, (L / 2, H + 2.0, -1.7), (L - .1, .28, 3.3)); B.box(MA[2], (L / 2, H + .95, -.23), (L - 1.4, 1.2, .06)); B.pop(); B.pop()
    B.push(tr(-2.98, 0, -.8)); o = dict(x0=1.08, x1=4.88, y0=0, y1=3.6, b='kemer'); duv2(B, MA[1], 5.96, -.3, H - 1.1, 1.8, [o], adim=3, uclar=False); soveler(B, MM, o, .32, .08, alt=False); sac(B, 0, 5.96, -1.8, .05, H - 1.1, 1.1, yan=(0, 0)); B.pop(); B.pop()
    B.box(MA[2], (-30.4, -.12, -25.6), (15.6, .3, 4.6))
    bloklar(B, z1, lambda q: (q.uniform(-37, -22), -4.6 + q.uniform(-.6, .4)), 5, 9, (MM, MA[1]), .3); pano(B, -23.2, -11.6, -1.1, 'Celsus Kütüphanesi|MS 2. yüzyıl', .04); pano(B, -22.0, -21.6, -.9, 'Mazaios ve Mithridates|Kapısı', .04); return B
# ---- Büyük Tiyatro
def tiyatro():
    B = Builder(); r = random.Random(5); TI.ciz(B, MA[1], MS[1], KB, 13, 84, .55, 7, 3); kusak(B, TI, 2.6, 72, 5, KB); y = 3.6
    for i in range(20):   # orkestra döşemesi
        for j in range(20):
            u, v = -12.6 + i * 1.3, -12.6 + j * 1.3
            if math.hypot(u, v) < 12.6 and u > -7.2: B.box(MS[(i * 7 + j * 3) % 6], (27 + u, y + .03 + r.uniform(-.01, .01), -246 + v), (1.27, .14, 1.27), (r.uniform(-.006, .006), 0, r.uniform(-.006, .006)), skip='b')
    # sahne binası: alt katın odaları ve kapıları, önünde sütunlu cephe ve sahnenin ayakları
    zz = lambda u: -246 + u; X0, X1 = 6.5, 15.2; O = [dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=h) for c, w, h in ((4, 1.4, 2.6), (10.5, 1.5, 2.8), (17, 1.7, 3.0), (22, 2.1, 3.3), (27, 1.7, 3.0), (33.5, 1.5, 2.8), (40, 1.4, 2.6))]
    B.push(tr(X1, y, -224) @ ry(pi / 2)); duv2(B, MA[1], 44, -.6, lambda u: 4.4 + 1.6 * float(gur(u * .3, 0, 0, 3)) + .3 * (int(u) % 2) + 1.2 * (abs(u - 22) < 6), 1.1, O, ustm=KB, icm=MZ, adim=.6); [soveler(B, MM, o, .26, .1, alt=False) for o in O]; B.pop()
    B.push(tr(X0, y, -268) @ ry(-pi / 2)); duv2(B, KB, 44, -1.4, lambda u: 3.4 + 1.6 * float(gur(u * .3, 0, 0, 13)), 1.1, [dict(x0=u, x1=u + 2, y0=0, y1=2.6) for u in (6, 21, 36)], ustm=MZ, adim=.8); B.pop()
    for z in (-268, -258, -234, -224): kduv(B, (X1 - 1.0, z - (0 if z > -260 else -.8)), (X0 + 1.0, z - (0 if z > -260 else -.8)), y - .8, 3.6, .8, MZ, int(z), 1.2)
    for i, u in enumerate((-19.5, -16, -13, -9.6, -6.4, -3.4, 3.4, 6.4, 9.6, 13, 16, 19.5)): h = (3.6, 1.2, 3.6, 3.6, 2.4, 3.6, 3.6, 3.6, 1.0, 3.6, 2.0, .8)[i]; kolon(B, (MA[0], GRN)[i % 2], X1 + 1.5, zz(u), y - .05, 4.6, .27, 'korint', kai=1.0, kir=None if h > 3.5 else h + 1, kab=h > 3.5)
    for a, b in ((-13, -9.6), (3.4, 6.4), (6.4, 9.6)): B.push(tr(X1 + 1.5, 0, zz(0)) @ ry(pi / 2)); sac(B, -b - .3, -a + .3, -.4, .36, y + 4.55, .8); B.pop()
    for i in range(3):   # sahnenin taşıyıcı ayakları
        for j in range(13):
            u = -18 + j * 3
            if abs(u) > 1.6: B.box(MA[(i + j) % 5], (X1 + 3.4 + i * 1.5, y + (.75 if (i * 5 + j) % 4 else .4), zz(u)), (.48, 1.6 if (i * 5 + j) % 4 else .9, .48))
    kduv(B, (X1 + 7.4, zz(-19)), (X1 + 7.4, zz(-2)), y - .4, 1.3, .5, KB, 3, .4); kduv(B, (X1 + 7.4, zz(2)), (X1 + 7.4, zz(19)), y - .4, 1.3, .5, KB, 4, .4)
    doseli(B, TYOL, 3.4, 11, bos=.06); bloklar(B, z1, lambda q: (q.uniform(5, 15), q.uniform(-222, -205)) if q.random() < .5 else (q.uniform(6, 20), q.uniform(-282, -271)), 34, 11, (MM, MA[1], KI), .34); pano(B, 13.4, -207.6, .7, 'Büyük Tiyatro|Yaklaşık 25.000 kişi'); return B
# ---- Mermer Cadde, Ticaret Agorası, Arkadiane
def liman():
    B = Builder(); r = random.Random(6); doseli(B, MRM, 6.6, 21, a=(1.0, 1.9), b=(1.0, 2.2)); doseli(B, ARK[:4], 11.0, 22, a=(1.0, 1.7), b=(1.0, 2.2), bos=.02); yolser(B, z1, [np.array(p[:2]) for p in (ARK[3], (-200, -291.6), (-300, -294.2), ARK[4])], 11, MS[1], .06, 2, yf=lambda i: (1.6, 1.24, .87, .4)[i])
    # cadde boyunca doğuda istinat duvarı ve sütunlar, batıda Neron Stoası'nın sekisi
    for i in range(27):
        z = -10 - i * 6.2; h = (4.0, 1.2, 0, 2.2, 4.0, .8, 3.0)[i * 3 % 7]
        if z > -168: h and kolon(B, MA[i % 5], 3.9, z, 2.42, 4.0, .27, 'korint', kir=None if h == 4 else h, kab=h == 4, seg=16)
        z > -160 and kduv(B, (6.4, z), (6.4, z - 6.2), 1.8, 2.6 + min(1.6, i * .08), .9, MZ if i % 3 else KB, 60 + i, .8)
    for i in range(16): z = -23 - i * 8.6; B.push(cerceve((-3.6, z - 8.6), (-3.6, z))[0]); B.box(MA[i % 3], (4.3, 3.0, -.4), (8.56, 1.5, .8)); B.box(MM, (4.3, 3.8, -.36), (8.56, .16, 1.0)); B.pop(); kolon(B, MA[(i + 1) % 4], -4.2, z - 4, 3.86, 4.2, .3, 'ion', kir=(None, 1.0, 2.6, .8, 1.7)[i % 5], kab=i % 5 == 0, seg=16)
    # taştaki ayak izi: kaldırıma kazınmış resim
    x, z = 2.0, -62; y = yk(x, z) + .1; B.box(MS[2], (x, y - .06, z), (1.9, .2, 1.3)); B.face('img:iz', [(x - .9, y + .046, z + .6), (x + .9, y + .046, z + .6), (x + .9, y + .046, z - .6), (x - .9, y + .046, z - .6)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(x, 999, z)); cit(B, [(x - 1.05, y, z - .8), (x + 1.05, y, z - .8), (x + 1.05, y, z + .8)], .7, 'demir', 1.1)
    # Ticaret Agorası: caddeye bakan yüksek duvar, dört yanda sütun sıraları
    B.push(tr(-17.0, 0, -164) @ ry(-pi / 2)); O = [dict(x0=4 + i * 6.4, x1=6.6 + i * 6.4, y0=-.2, y1=2.1, b='duz') for i in range(20)]; duvar(B, KB, 135, -1, lambda u: 3.1 + .5 * float(gur(u * .3, 0, 0, 2)), O, adim=1.4); [(soge(B, KB, o, 2.4, esik=False), B.face(MZ, [(o['x0'], -.6, -2.4), (o['x1'], -.6, -2.4), (o['x1'], 2.1, -2.4), (o['x0'], 2.1, -2.4)], toward=V(o['x0'], 0, 99))) for o in O]; B.box(KB, (67.5, 3.0, -.6), (135, .5, 1.1)); B.pop()
    for i in range(30): z = -34 - i * 4.4; h = (5.2, 1.2, 0, 5.2, 2.8, .8, 0, 5.2, 1.8)[i * 4 % 9]; h and kolon(B, GRN if i % 3 else MA[1], -26, z, -.25, 5.2, .32, 'korint', kir=None if h > 5 else h, kab=h > 5); h2 = (0, 1.4, 5.2, .9, 0, 2.6)[i * 5 % 6]; h2 and kolon(B, GRN, -31.5, z, -.25, 5.2, .32, 'korint', kir=None if h2 > 5 else h2, kab=h2 > 5)
    for i in range(18): x = -40 - i * 4.6; h = (5.2, .9, 2.2, 0, 1.3, 5.2, 0)[i * 3 % 7]; h and kolon(B, GRN, x, -36, -.25, 5.2, .32, 'korint', kir=None if h > 5 else h, kab=h > 5)
    kduv(B, (-56, -30), (-156, -30), -.8, 2.6, 1.0, MZ, 90, 1.6); kduv(B, (-24, -167), (-156, -167), -.8, 2.2, 1.0, MZ, 91, 1.6); bloklar(B, z1, lambda q: (q.uniform(-92, -34), q.uniform(-112, -42)), 70, 13, (MM, MA[1], KI, GRN), .36); cit(B, [(-94, -.1, -40), (-94, -.1, -112), (-36, -.1, -112)], .8, ara=4)
    # Arkadiane sütunları
    for s in (-1, 1):
        for i in range(62):
            x = -8 - i * 5.2; z = float(np.interp(-x, [-2, 22, 66, 106, 441], [-284, -287, -288, -289, -298])) + s * 6.9; y = float(np.interp(-x, [-2, 22, 66, 106, 441], [2.6, 2.4, 2.0, 1.6, .4])); t = (i * 5 + (s > 0) * 3) % 8; h = (4.6, 1.0, 2.4, 0, 4.6, 1.6, .7, 3.2)[t]
            if h: kolon(B, MA[i % 5] if t % 3 else GRN, x, z, y - .05, 4.6, .3, 'korint', kir=None if h > 4.5 else h, kab=h > 4.5, seg=16 if i < 26 else 8)
        for i in range(20): x = -4 - i * 6; z = float(np.interp(-x, [-2, 22, 66, 106, 441], [-284, -287, -288, -289, -298])) + s * 11.4; a, b = ((x - 6, z), (x, z)) if s < 0 else ((x, z), (x - 6, z)); (i < 4 and s > 0) or kduv(B, a, b, z1(x - 3, z) - .7, 2.4, .8, MZ if i % 3 else KB, 120 + i + 40 * (s > 0), 1.4)
        bloklar(B, z1, lambda q, s=s: (lambda x: (x, -288.6 + s * q.uniform(7.8, 10)))(q.uniform(-112, -16)), 34, 14 + s, (MM, MA[1], KI), .32)
    # Tiyatro Gymnasiumu'nun duvarları (uzakta)
    for i, (a, b, h) in enumerate((((-84, -304), (-14, -304), 4), ((-14, -304), (-12, -360), 5), ((-60, -330), (-20, -330), 6.5))): M, L = cerceve(a, b, z1(*a)); B.push(M); duv2(B, TU if i == 2 else MZ, L, -1.5, yikik(h, 3, .16, i), 1.4, [dict(x0=c - 1.6, x1=c + 1.6, y0=0, y1=2.4, b='kemer') for c in np.arange(6, L - 5, 9)], ustm=MZ, adim=1.1); B.pop()
    pano(B, 3.7, -56.6, -1.4, 'Taştaki ayak izi', yk(3.7, -56.6) + .05); pano(B, -15, -279.3, .2, 'Arkadiane|Liman Caddesi', 2.5); pano(B, -28.6, -33.4, .5, 'Ticaret Agorası', -.15); [bank(B, 3.0, z, -pi / 2, 2.6) for z in (-120, -196)]; return B
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); m = .5 + .5 * fgur(x * .3, z * .3, 0, 2); g = karis(linr('#a59a72'), linr('#7b7c58'), n); g = karis(g, linr('#bba974'), yumusak((m - .45) / .35) * .6); g = karis(g, linr('#a99a7c'), yumusak((.86 - ny) / .2) * .6)
    for P in (YE[0], YE[1], YE[2]): g = karis(g, linr('#b9a27c'), yumusak(.5 - cokuz(x, z, P) / 2))
    g = karis(g, linr('#b8ab8b'), yumusak(.5 - cokuz(x, z, DUZ[3][0]) / 3) * .5); d, _ = ybol(x, z); g = karis(g, linr('#c3b492'), yumusak((1.2 + .8 * m - d) / 1.4) * .9); uz = yumusak((np.hypot(x - 60, z + 40) - 330) / 300); g = karis(g, linr('#5d6b45'), uz * yumusak((y - 14) / 20) * .75)
    a, b = x * .97 + z * .24, z * .97 - x * .24; i, j = np.floor(a / 90 + .3 * np.sin(b / 300)), np.floor(b / 60); t = np.abs(np.sin(i * 12.9 + j * 78.2) * 43758.5) % 1; TR_ = np.stack([np.stack(linr(h)) for h in ('#b5a566', '#7d8b46', '#94894f', '#5f7a3c', '#c0b074', '#6d7d48')])[(t * 6).astype(int) % 6]; g = karis(g, tuple(np.moveaxis(TR_, -1, 0)), uz * yumusak((9 - y) / 6) * .85); return tuple(np.asarray(c) * f for c, f in zip(g, (.9, .74, .92)))
ARAZI = dict(cx=140, cz=-45, yari=262, R=3000, n=470, duz=.84, mal='cim', isik=270)
def model():
    U = Builder(); U.face('su', [(-470, .1, -390), (-470, .1, -210), (-760, .1, -230), (-800, .1, -400)], [(0, 0), (12, 0), (12, 20), (0, 20)], toward=V(-600, 999, -300))
    return {'ust': ust_(), 'kuret': kuret(), 'yamac': yamac(), 'celsus': celsus(), 'tiyatro': tiyatro(), 'liman': liman(), 'uzak-cati': cati(), 'uzak-su': U}
YASA = [R4(-60, -2, -30, 0), R4(-4, 52, 40, 94), R4(30, 48, 4, 24), R4(3, 20, -272, -222), R4(56, 98, -26, 27), R4(204, 226, 134, 156), R4(150, 226, 208, 240), R4(234, 250, 186, 214), R4(306, 340, 122, 162)]
def serp(r):
    L = []; yer_ = lambda x, z: izgara('y', x, z)
    def bos(x, z, e=1.0): return all(float(cokuz(np.array(x), np.array(z), P)) > e for P in YASA) and math.hypot(x - 363, z - 160) > 26 and math.hypot(x - 27, z + 246) > 82 and not (-19 < x < -2 and -172 < z < -18) and yer_(x, z) > 1.0 + e
    for x, z, t, h in ((-44, 8, 12, 6), (-54, 12, 14, 9), (-60, 6, 14, 10), (-32, 9, 11, 5), (12, 26, 12, 4.4), (30, 34, 7, 2.2), (104, 60, 12, 5), (108, 92, 11, 5.5), (138, 60, 12, 6), (152, 116, 11, 5), (160, 92, 12, 6), (186, 112, 14, 8), (190, 150, 12, 5.4), (12, -30, 12, 5), (14, -76, 11, 5), (13, -120, 12, 6), (-52, -60, 12, 6), (-74, -84, 11, 6.5), (-60, -104, 12, 5), (-44, -276, 14, 9), (-20, -304, 12, 6)): bos(x, z, .5) and L.append((t, x, z, h, r.uniform(.9, 1.05)))
    for _ in range(1500):   # Panayır ve Bülbül yamaçlarında çam, servi ve maki; ovada tek tük
        x, z = r.uniform(-170, 440), r.uniform(-400, 320); y = z1(x, z)
        if not bos(x, z, 5) or icinde(np.array(x), np.array(z), R4(-160, -16, -166, -28)) or icinde(np.array(x), np.array(z), R4(226, 410, 164, 284)): continue
        dik = y > 12
        if not dik and r.random() < .75: continue
        a = r.random(); L.append((r.choice((7, 7, 15, 15)) if a < .62 else r.choice((9, 9, 10, 12, 14)) if dik else r.choice((11, 12, 14)), x, z, r.uniform(1.0, 2.6) if a < .62 else r.uniform(5, 10), r.uniform(.82, 1.02)))
    for _ in range(420): a, R = r.uniform(0, 2 * pi), r.uniform(360, 1300); x, z = 60 + R * cos(a), -40 + R * math.sin(a); L.append((r.choice((9, 10, 12, 7, 7, 14)), x, z, r.uniform(4, 10), r.uniform(.8, .98)))
    for _ in range(42000):
        x, z = r.uniform(-112, 410), r.uniform(-312, 215); d = yer_(x, z)
        if d < .4 or d > 26 * r.random() ** 1.2 or not bos(x, z, .3): continue
        L.append((r.choice(('ot', 'kuruot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.25, .7), r.uniform(.88, 1.08)))
    return L
SINIR = [(412, 160), (412, 200), (226, 206), (208, 206), (200, 160), (150, 116), (100, 82), (51.2, 58), (51.2, 88), (4, 88), (4, 44), (20, 27), (-3, 20), (-14, 16), (-14, -.6), (-41, -.6), (-60, -3), (-60, -30), (-95, -31), (-95, -113), (-24, -113), (-15.5, -150), (-10, -262), (-34, -276), (-118, -279), (-118, -300), (8, -296), (96, -300), (108, -246), (96, -186), (60, -168), (6, -166), (6, -6), (34, 2), (54, 4), (56, 24), (76, 32), (100, 58), (134, 66), (180, 106), (216, 132), (292, 150), (340, 132), (392, 132)]
KROKI = (-125, 420, -315, 215)
BAS = (352, 28.45, 187, -.28)
_d = lambda x, z: (x, z1(x, z), z); _u = lambda u, v=0: _d(*yan(KUR, u, v or .01)[:2])
DURAK = [('odeon', 363, 28.6, 161.5), ('domitian', *_d(222, 190)), ('herkul', *_d(174.5, 120.8)), ('trajan', *_u(137, -1.5)), ('hadrian', *_u(69, -1.5)), ('tuvalet', 39.3, 5.45, 17.6), ('yamac', 24, YY[1] + .17, YE[1][0][1] + 4.6), ('celsus', -28.5, .05, -13), ('agora', -30.4, -.15, -34), ('iz', *_d(.2, -62)), ('tiyatro', 27, 3.65, -246), ('arkadiane', *_d(-14, -286.4))]
