"""Troya (Hisarlık, Çanakkale): dokuz kentin höyüğü, bugünkü ören yeri. Kuzey = -z, doğu = +x; höyüğün planı 1:1.
Yerleşim, kazı planından okundu (200 piksel = 50 m; `K(px, py)` plan pikselini metreye çevirir). Kaynaklar ve neyin temsilî olduğu: docs/TROYA.md"""
from yer_kit import *
from akd_kit import duv2, cokuz, bloklar, devrik, icinde
K = lambda px, py: ((px - 600) / 4, (py - 500) / 4); KL = lambda *P: [K(*p) for p in P]
TS = [boya(h, 'tas') for h in ('#cfc4b0', '#c0b49e', '#b4aa98', '#d8cdb8', '#aaa08d')]; TT = [boya(h, 'tas') for h in ('#a99c86', '#b9aa8f', '#9a8f7e', '#c4b496')]; MR = boya('#d6cfc0', 'mermer'); MOL = boya('#cfc0a4', 'moloz'); TOP = boya('#b7a27e', 'toprak'); KRP = boya('#d8b48c', 'kerpic'); CK = boya('#d9cbb0', 'cakil')
AHS = boya('#fff0d8', 'eski-ahsap'); AHD = boya('#c4ac94', 'eski-ahsap'); TAH = boya('#d8cbb8', 'eski-ahsap'); DS = boya('#d8cdb8', 'doseme')
EGIM = .8; ISIK = {'at': (1536, 40), 'dogu': (2560, 32), 'merkez': (2560, 32), 'guney': (2560, 32)}; GUNES = ((.62, .62, .5), 3.1, (1, .93, .82)); TAVAN = 400; ADIM = .28; YASAK = {'koyu'}; ISIKGECER = {'uzak-cati'}
PLATO = KL((95, 355), (125, 275), (215, 190), (295, 100), (390, 50), (500, 35), (600, 45), (680, 95), (750, 165), (910, 213), (1015, 228), (1130, 255), (1400, 300), (2300, 100), (9000, -900), (9000, 9000), (-1500, 9000), (-500, 2600), (0, 1250), (60, 900), (40, 780), (45, 560))
HOYUK = KL((1012, 180), (1012, -400), (-500, -400), (-500, 452), (92, 470), (112, 520), (168, 628), (165, 668), (230, 710), (330, 766), (400, 793), (480, 836), (600, 866), (700, 880), (760, 850), (800, 838), (872, 780), (916, 724), (945, 723), (966, 725), (985, 688), (966, 662), (988, 560), (1000, 500), (1022, 480), (1014, 410), (1003, 330), (1045, 335), (1018, 246))
ATHENA = KL((600, 185), (930, 235), (965, 290), (950, 390), (800, 405), (690, 385), (612, 345)); TEM_D = KL((692, 262), (873, 280), (862, 358), (686, 343)); TEM_I = KL((712, 278), (852, 290), (846, 345), (706, 332))
IKI = KL((455, 140), (600, 140), (620, 330), (650, 440), (455, 440)); CUKUR = KL((505, 485), (560, 498), (700, 467), (722, 500), (660, 560), (560, 565), (505, 545)); RCUK = KL((200, 600), (258, 596), (296, 616), (268, 640), (215, 664))
BATI = KL((165, 480), (235, 385), (258, 420), (258, 490), (300, 530), (268, 612), (200, 640), (165, 612), (125, 520)); KUTSAL = KL((40, 672), (175, 676), (235, 765), (180, 850), (40, 850)); DEPO = KL((962, 385), (1000, 385), (1012, 452), (962, 455)); KUYU = KL((980, 280), (1012, 280), (1012, 314), (980, 314)); BASD = KL((965, 262), (1015, 240), (1050, 325), (1005, 340))
OX, OZ, OA, OR, ON = *K(560, 905), -.19, 6.2, 8; BX, BZ, BA, BR, BN = *K(864, 822), -.24, 4.2, 7
# yürüyüş yolları: (x, z, y); arazi yolun kotuna uydurulur
YL = [([(1420, 960, .2), (1300, 905, .2), (1180, 885, .2), (1085, 830, .3), (1075, 700, .5), (1062, 600, .5), (1027, 548, .65), (1019, 505, .95), (1004, 482, 1.3), (992, 479, 1.38)], 2.6),
      ([(948, 468, 5.0), (935, 425, 5.4), (930, 392, 6.0), (880, 402, 6.6), (800, 408, 6.4), (765, 440, 5.6), (738, 500, 3.8), (695, 532, 1.7), (620, 532, 1.25), (569, 515, 1.2), (569, 480, 1.25), (569, 424, 4.0), (545, 446, 4.0), (490, 452, 4.0), (440, 458, 4.2)], 2.2),
      ([(480, 455, 4.0), (440, 478, 4.2), (385, 500, 4.1), (345, 512, 4.0), (322, 535, 3.6), (276, 606, -.35), (256, 628, -.4), (205, 648, -.4), (150, 654, -.7), (110, 668, -1.4), (90, 730, -1.6), (125, 830, -1.5), (230, 880, -.7), (360, 905, 0), (440, 1000, 0), (560, 1000, 0), (690, 975, 0), (735, 945, 0), (850, 935, .1), (960, 905, .2), (1085, 830, .3)], 2.2),
      ([(480, 455, 4.0), (478, 530, 4.0), (440, 600, 3.8), (428, 660, 3.6), (432, 735, 3.4), (330, 738, 3.2), (240, 692, 2.2), (205, 648, -.4)], 1.8),
      ([(735, 945, 0), (741, 880, .1), (740, 755, 3.1), (738, 716, 3.7), (780, 690, 4.2), (785, 610, 4.6), (770, 520, 5.2), (765, 440, 5.6)], 2.4),
      ([(930, 392, 6.0), (950, 352, 6.3), (962, 318, 6.3)], 2.0), ([(1180, 885, .2), (1230, 850, .2), (1262, 838, .2)], 3.0)]
OYUK = [((*K(949, 468.5), 5.02), (*K(991, 479), 1.42), 2.2, .75), ((*K(323, 533), 3.62), (*K(277, 604), -.35), 6.6, .5)]
YL = [([(*K(a, b), y) for a, b, y in P], w) for P, w in YL]
def ybol(x, z):   # en yakın yol parçasına (kenara uzaklık, kot)
    x, z = np.asarray(x, float), np.asarray(z, float); D, Y = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YL:
        for (ax, az, ay), (bx, bz, by) in zip(P, P[1:]): dx, dz = bx - ax, bz - az; t = np.clip(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); d = np.hypot(x - ax - dx * t, z - az - dz * t) - w / 2; m = d < D; D = np.where(m, d, D); Y = np.where(m, ay + (by - ay) * t, Y)
    return D, Y
def tiy(x, z, h, cx, cz, a, R0, N, y0):
    c, R, v = caveah(x, z, cx, cz, a, R0, N); Rn = R0 + 1 + N * .74; ust_ = .9 + N * .41 - .1; h = np.where((v < .2) & (R < Rn + 1), y0 + c - .55, h); s = (y0 + ust_) * (1 - yumusak((R - Rn - 1.5) / 7)) * (1 - yumusak((v + 2.5) / 4.5)) * (R >= Rn + 1); return np.where((v >= .2) & (R < Rn + 1.5) & (v < 9), h * 0 + y0 - .02, np.maximum(h, np.where(s > 0, s, -99)))
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); s = lambda P, w: yumusak(.5 - cokuz(x, z, P) / w); h = .3 * fgur(x * .03, z * .03, 0, 3) * yumusak((np.hypot(x, z - 20) - 120) / 60)
    dh = cokuz(x, z, HOYUK); etek = 3.5 * yumusak((18 - x) / 14) * yumusak((z - 30) / 14) * (1 - yumusak(dh / 13)); ic = 5.2 - 1.9 * yumusak((z - 14) / 26) + .22 * fgur(x * .11, z * .11, 0, 6); dp = np.maximum(cokuz(x, z, PLATO), 0); k = yumusak(.5 - dh / 2.4) * (1 - yumusak(dp / 26)); h = np.maximum(h, etek) * (1 - k) + ic * k
    for P, y, w in ((ATHENA, 7.5, 9), (IKI, 4.0, 7), (BATI, 1.2, 4), (KUTSAL, -1.6, 12), (CUKUR, 1.2, 3.2), (RCUK, -.4, 4.6), (DEPO, 4.0, 2), (BASD, 5.3, 2.4)): q = s(P, w); h = h * (1 - q) + y * q
    h = h - 1.1 * s(TEM_D, 1.2) * (1 - .55 * s(TEM_I, 1.2))
    dt = cokuz(x, z, YARMA); q = yumusak(1 - dt / 5.2); h = h * (1 - q) + (-2.3 + .035 * np.clip(z + 15, -90, 0)) * q
    h = tiy(x, z, h, OX, OZ, OA, OR, ON, 0.0); h = tiy(x, z, h, BX, BZ, BA, BR, BN, .5)
    d, y = ybol(x, z); q = 1 - yumusak(d / 2.1); h = h * (1 - q) + y * q
    for (ax, az, ay), (bx, bz, by), w, der in OYUK: dx, dz = bx - ax, bz - az; L = math.hypot(dx, dz); t = ((x - ax) * dx + (z - az) * dz) / L; e = np.abs((x - ax) * dz - (z - az) * dx) / L; q = (1 - yumusak((e - w / 2) / 1.3)) * yumusak((t + 1.2) / .9) * yumusak((L - .2 - t) / .9); h = h * (1 - q) + np.minimum(h, ay + (by - ay) * np.clip(t / L, 0, 1) - der) * q
    q = s(KUYU, 1.0); h = h * (1 - q) + 1.4 * q
    ova = -22 + 1.2 * fgur(x * .004, z * .004, 0, 4); e = yumusak(dp / 62); h = h * (1 - e) + ova * e; ky = yumusak((-z - 1250) / 260); h = h - ky * 14; dg = yumusak((np.hypot(x - 60, z + 40) - 420) / 1300) * (1 - ky) * yumusak((z + x * .55 + 260) / 900); return h + dg * (30 + 38 * fgur(x * .0016, z * .0016, 0, 8))
YARMA = KL((380, 60), (440, 60), (447, 300), (450, 432), (386, 432), (378, 250))
_G = {}
def izgara(ad, x, z):   # zemin ve yol uzaklığı 30 cm'lik ızgaradan okunur: tek tek hesap modeli dakikalarca geciktirir
    if not _G: gx, gz = np.arange(-170, 245, .3), np.arange(-125, 215, .3); X, Z = np.meshgrid(gx, gz); _G.update(z=zemin(X, Z), y=ybol(X, Z)[0])
    u, v = (x + 170) / .3, (z + 125) / .3; H = _G[ad]; i, j = int(u), int(v)
    if not (u >= 0 and v >= 0 and j < H.shape[0] - 1 and i < H.shape[1] - 1): return float(zemin(np.array(float(x)), np.array(float(z)))) if ad == 'z' else 99.
    a, b = u - i, v - j; return float(H[j, i] * (1 - a) * (1 - b) + H[j, i + 1] * a * (1 - b) + H[j + 1, i] * (1 - a) * b + H[j + 1, i + 1] * a * b)
z1 = lambda x, z: izgara('z', x, z)

# ---- duvarlar: taşlar tek tek örülür
def orgu(B, a, b, y0, y1, bat=.0, c=.42, boy=.95, M=TS, t=0, kir=.5, der=.42, kes=(0, 0), kb=None, arka=True, aralik=.02):
    """a→b duvar yüzü (dışı cerceve'nin +z'si); sıra sıra taş. y0, y1: sayı ya da x'in işlevi; bat: içe yatıklık; kir: üst kenarın yıkıklığı (m); kes: köşede yatık yüzlerin buluşması için uçların payı (kb: o payın yatıklığı)"""
    r = random.Random(t * 77 + 5); Q, L = cerceve(a, b); f0 = y0 if callable(y0) else (lambda x: y0); f1 = y1 if callable(y1) else (lambda x: y1); B.push(Q); xs = np.linspace(0, L, max(3, int(L / 1.5) + 1)); alt = min(f0(x) for x in xs); y = alt; ks = 0; eg = -math.atan(bat); tep = lambda x: f1(x) + kir * float(gur(x * .55, t * 3.1, 0, t)); ref = lambda q: -(q - alt) * bat; kp = bat if kb is None else kb; cl, cr = (lambda q: kes[0] * kp * (q - alt)), (lambda q: L - kes[1] * kp * (q - alt)); dol = .6 * c + .06
    if arka: [B.face(TOP, [(min(max(u, cl(v)), cr(v)), v, ref(v) - .12) for u, v in ((p, alt), (q, alt), (q, max(alt, tep(q) - dol)), (p, max(alt, tep(p) - dol)))], toward=V(p, alt, 99)) for p, q in zip(xs, xs[1:])]
    while y < max(tep(x) for x in xs):
        h = c * r.uniform(.82, 1.16); x = -r.random() * boy * .6
        while x < L:
            w = boy * r.uniform(.55, 1.4); p, q = max(cl(y), x), min(cr(y), x + w); x += w; m = (p + q) / 2
            if q - p < .16 or y + h * .6 > tep(m) or y + h < f0(m) - .05: continue
            z = ref(y + h / 2) + r.uniform(-.035, .035); B.box(r.choice(M), (m, y + h / 2, z - der / 2), (q - p - aralik, h - aralik * .8, der), (eg + r.uniform(-.015, .015), r.uniform(-.012, .012), r.uniform(-.01, .01)), skip='b' if y + 2.2 * h > tep(m) else 'kb')
        y += h; ks += 1
    B.pop(); return tep
def sur(B, P, y0, y1, w=4.4, bat=.2, t=0, ara=9.0, dis=.14, c=.42, boy=.95, M=TS, ustm=MOL, uc=(1, 1), ic=.7, kir=.5, yon=None):
    """Kalın sur: dış yüzü P çizgisi. Uzun kenar, ~9 m'de bir küçük dişle kırılır (Troya VI'nın testere dişi). y0, y1: (x, z) → kot ya da sayı; ic: iç yüzde görünen yükseklik"""
    f0 = y0 if callable(y0) else (lambda *_: y0); f1 = y1 if callable(y1) else (lambda *_: y1); n = 0
    for sa, (a, b) in enumerate(zip(P, P[1:])):
        a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; N = np.array([-d[1], d[0]]); k = max(1, round(L / ara)); kn = [0, 0]
        for e, (u, v) in enumerate(((None if sa == 0 else P[sa - 1], a), (b, None if sa + 2 >= len(P) else P[sa + 2]))):   # köşe: iki yatık yüz üstte içeri kayar
            if u is None or v is None: continue
            d2 = np.array(v, float) - np.array(u, float); d2 /= np.linalg.norm(d2); N2 = np.array([-d2[1], d2[0]]); kn[e] = float(np.clip((N2 @ d if e else -(N2 @ d)) / (1 + N @ N2), -1.2, 1.2))
        for i in range(k):
            p, q = a + (b - a) * i / k + N * dis * (k > 1), a + (b - a) * (i + 1) / k; l = np.linalg.norm(q - p); n += 1; at = lambda u: p + (q - p) * u / l; g0 = lambda u: f0(*at(u)); tp = orgu(B, p, q, g0, lambda u: f1(*at(u)), bat, c, boy, M, t + n, kir, kes=(kn[0] * (i == 0), kn[1] * (i == k - 1))); Q, _ = cerceve(p, q); B.push(Q); X = np.linspace(0, l, max(3, int(l / 1.3) + 1)); alt = min(g0(x) for x in X); zf = lambda u: -(tp(u) - alt) * bat - .1; V_ = [[(u, tp(u) - .6 * c - .06 + (.0 if j in (0, 3) else (.1 + .1 * float(gur(u * .9, j * 2.2, 3, t)))), zf(u) + (-w - zf(u)) * j / 3) for j in range(4)] for u in X]
            [B.face(ustm, [A[j], C[j], C[j + 1], A[j + 1]], [(v[0], v[2]) for v in (A[j], C[j], C[j + 1], A[j + 1])], toward=V(A[0][0], 999, 0), smooth=True) for A, C in zip(V_, V_[1:]) for j in range(3)]; B.pop(); dp_ = lambda u: min(f1(*q) - ic - .6, z1(*(q - N * (w + .15) + (p - q) * u / l)) - .35, z1(*(q - N * (w + .9) + (p - q) * u / l)) - .35); orgu(B, q - N * w, p - N * w, dp_, lambda u: tp(l - u) - .05, 0, c, boy, M, t + n + 50, .1)
        for e, u, s in ((0, a, 1), (1, b, -1)):
            if (e == 0 and uc[0] and np.allclose(a, P[0])) or (e == 1 and uc[1] and np.allclose(b, P[-1])): pa, pb = (u - N * w, u) if s > 0 else (u, u - N * w); orgu(B, pa, pb, lambda q_: f0(*u), lambda q_: f1(*u) - .1, .02, c, boy, M, t + 90 + e, .2, kes=(0, 1) if s > 0 else (1, 0), kb=bat)
def alcak(B, P, h=.9, w=.9, t=0, c=.3, boy=.6, M=TS, kapali=True, kir=.35, yf=None, ustm=MOL):
    """İki yüzü örülü ev duvarı; zemine oturur"""
    yf = yf or z1; S_ = list(zip(P, P[1:] + (P[:1] if kapali else [])));  S_ = S_ if kapali else S_[:len(P) - 1]
    for i, (a, b) in enumerate(S_):
        a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); d = (b - a) / L; N = np.array([-d[1], d[0]]) * w / 2; a, b = a + d * w / 2 * (1 if kapali else -1), b + d * w / 2; L = np.linalg.norm(b - a); at = lambda u: a + d * u; n = max(2, int(L / 1.2)); X = np.linspace(0, L, n + 1); g = [min(yf(*(at(u) + N)), yf(*(at(u) - N)), yf(*at(u))) for u in X]; gu = [max(yf(*(at(u) + N)), yf(*(at(u) - N))) for u in X]; f0 = lambda u: float(np.interp(u, X, g)) - .35; f1 = lambda u: float(np.interp(u, X, gu)) + h + .1 * math.sin(u * 1.7 + t)
        tp = orgu(B, a + N, b + N, f0, f1, 0, c, boy, M, t + i, kir, .3); orgu(B, b - N, a - N, lambda u: f0(L - u), lambda u: tp(L - u) + .02, 0, c, boy, M, t + i + 40, .02, .3); Q, _ = cerceve(a, b); B.push(Q); [B.face(ustm, [(p, tp(p) - .6 * c - .04, w / 2 - .05), (q, tp(q) - .6 * c - .04, w / 2 - .05), (q, tp(q) - .6 * c - .04, -w / 2 + .05), (p, tp(p) - .6 * c - .04, -w / 2 + .05)], toward=V(p, 999, 0)) for p, q in zip(X, X[1:])]; B.pop(); orgu(B, b + N, b - N, lambda u: f0(L), lambda u: tp(L) + .02, 0, c, boy, M, t + i + 60, .02, .3)
        if not kapali: orgu(B, a - N, a + N, lambda u: f0(0), lambda u: tp(0) + .02, 0, c, boy, M, t + i + 70, .02, .3)
def cit(B, pts, h=1.0, m=AHD, ara=1.8):
    """Ören yerindeki ahşap korkuluk: dikme ve iki kayıt"""
    for a, b in zip(pts, pts[1:]):
        a, b = V(*a), V(*b); L = np.linalg.norm(b - a); n = max(1, round(L / ara)); yaw = -math.atan2(b[2] - a[2], b[0] - a[0]); eg = math.asin((b[1] - a[1]) / L); [B.box(m, (*(a + (b - a) * i / n + V(0, h * .5 - .1, 0)),), (.1, h + .2, .1), (0, yaw, 0)) for i in range(n + 1)]
        for y in (h - .06, h * .5): p = (a + b) / 2; B.push(tr(p[0], p[1] + y, p[2]) @ ry(yaw) @ rz(eg)); B.box(m, (0, 0, .06), (L, .11, .05)); B.pop()
yc = lambda *P, dy=0: [(*(lambda q: (q[0], z1(*q) + dy, q[1]))(K(*p)),) for p in P]
def pano(B, px, py, yaw, yazi, dy=0): x, z = K(px, py); levha(B, x, z, yaw, z1(x, z) + dy, yazi, 1.15, .5)

# ---- tahta at: 1970'lerin kopyası, içine çıkılır
AX, AZ, AA = 172, 84.5, -1.985; AM = yercer(AX, AZ, AA, z1(AX, AZ))
def loft(B, mat, H, seg=20, us=.62):
    """H = [(merkez x, y, yarı boy, yarı en, eğim)]: köşeleri yumuşak dikdörtgen halkalar"""
    e = lambda q: math.copysign(abs(q) ** us, q); R = []
    for x, y, a, b, t in H: R.append([(x + a * e(cos(k)) * cos(t), y + a * e(cos(k)) * math.sin(t), b * e(math.sin(k))) for k in np.linspace(0, 2 * pi, seg + 1)])
    s = 0
    for (A, C), (h0, h1) in zip(zip(R, R[1:]), zip(H, H[1:])):
        l = math.dist(h0[:2], h1[:2]); m = V((h0[0] + h1[0]) / 2, (h0[1] + h1[1]) / 2, 0); u = np.cumsum([0] + [math.dist(p, q) for p, q in zip(A, A[1:])])
        for k in range(seg): B.face(mat, [A[k], A[k + 1], C[k + 1], C[k]], [(u[k], s), (u[k + 1], s), (u[k + 1], s + l), (u[k], s + l)], out=m, smooth=True)
        s += l
    for q, o in ((R[0], R[1]), (R[-1], R[-2])): B.face(mat, q[:-1], out=V(*np.mean(o, 0)))
def at():
    B = Builder(); B.push(AM); m = AHS; Y0, YF, YT = .42, 5.75, 7.85; w = 1.75
    B.box(TAH, (0, .14, 0), (14, .56, 6.6)); [B.box(TAH, (s * 7.3, 0, 0), (.7, .42, 3.0)) for s in (-1, 1)]; [B.box(TAH, (3, 0, s * 3.6), (3.0, .42, .7)) for s in (-1, 1)]
    for s in (-1, 1):
        a, b = sorted((s * .8, s * 1.62))
        for P in ([(-4.9, Y0), (-2.9, Y0), (-3.15, 1.0), (-3.5, 2.6), (-1.7, 5.7), (-5.3, 5.7), (-5.0, 3.0), (-4.5, 1.2)], [(2.5, Y0), (4.5, Y0), (4.2, 1.2), (4.35, 3.0), (4.8, 5.7), (1.7, 5.7), (2.6, 2.9), (2.75, 1.0)]):
            B.face(m, [(x, y, b) for x, y in P], [(y, x) for x, y in P], toward=V(0, 3, 999)); B.face(m, [(x, y, a) for x, y in P], [(y, x) for x, y in P], toward=V(0, 3, -999)); c = np.mean(P, 0)
            for p, q in zip(P, P[1:] + P[:1]): d = V(q[1] - p[1], p[0] - q[0], 0); B.face(m, [(*p, a), (*q, a), (*q, b), (*p, b)], [(a, 0), (a, 1.5), (b, 1.5), (b, 0)], toward=V((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (a + b) / 2) + d * 9)
    # gövde: pencereli iki yan, uçlar, taban (merdiven boşluğu), tavan
    X0, X1 = -5.4, 4.9; L = X1 - X0; pen = [dict(x0=x - X0 - .3, x1=x - X0 + .3, y0=6.75, y1=7.4) for x in (-4.4, -2.9, -1.3, .3, 1.9, 3.5)]; ters = [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in pen]
    B.push(tr(X0, 0, w)); duv2(B, m, L, 5.3, 8.05, .14, pen, adim=99); B.pop(); B.push(tr(X1, 0, -w) @ ry(pi)); duv2(B, m, L, 5.3, 8.05, .14, ters, adim=99); B.pop(); [(B.push(M_), duv2(B, m, 2 * w - .28, 5.3, 8.05, .14, adim=99), B.pop()) for M_ in (tr(X1, 0, w - .14) @ ry(pi / 2), tr(X0, 0, -w + .14) @ ry(-pi / 2))]
    HX0, HX1, HZ = -1.45, .75, .68
    for x0, x1, z0, z3 in ((X0 + .1, HX0, -w + .1, w - .1), (HX1, X1 - .1, -w + .1, w - .1), (HX0, HX1, -w + .1, -HZ), (HX0, HX1, HZ, w - .1)): B.box(TAH, ((x0 + x1) / 2, YF - .08, (z0 + z3) / 2), (x1 - x0, .16, z3 - z0))
    B.box(m, ((X0 + X1) / 2, YT + .1, 0), (L - .2, .16, 2 * w - .2)); basamak(B, (HX0 + .02, 0, YF), (4.0, 0, Y0), 1.3, TAH, .19, .1, yan=False, on=TAH); 
    for s in (-1, 1): z = s * .7; B.face(AHD, [(HX0, YF - .32, z), (4.0, Y0 - .02, z), (4.0, Y0 + .3, z), (HX0, YF + .05, z)], toward=V(1, 3, z * 999)); B.face(AHD, [(HX0, YF - .32, z - s * .04), (4.0, Y0 - .02, z - s * .04), (4.0, Y0 + .3, z - s * .04), (HX0, YF + .05, z - s * .04)], toward=V(1, 3, -z * 999)); cit(B, [(4.0, Y0, z), (.95, YF - 2.35, z)], .95); cit(B, [(HX0, YF, s * (HZ + .06)), (HX1, YF, s * (HZ + .06))], .95, ara=1.1)
    cit(B, [(HX1 + .05, YF, -HZ), (HX1 + .05, YF, HZ)], .95, ara=.7); [B.box(AHD, (x, YF + .32, s * (w - .38)), (1.6, .07, .4)) for x in (-3.9, 3.0) for s in (-1, 1)]
    for s in (-1, 1): B.box(AHD, ((X0 + X1) / 2, 8.02, s * (w + .02)), (L + .16, .2, .16)); B.box(AHD, ((X0 + X1) / 2, 5.42, s * (w + .02)), (L + .16, .2, .12)); [B.box(AHD, (o['x0'] + X0 + .3, 7.45, s * (w + .03)), (.82, .1, .08)) for o in pen]
    for i in range(12): B.box(AHD, (X1 + .06, 7.72, -1.6 + i * .29), (.1, .3, .16))
    # sırttaki kulübe
    B.box(m, (-.9, 9.25, 0), (3.7, 2.4, 2.7)); kesit(B, AHD, [(-2.95, 10.4), (1.15, 10.4), (1.15, 10.52), (-2.95, 10.52)], -1.55, 1.55); [B.box('koyu', (x, 9.45, s * 1.352), (.55, .6, .02)) for x in (-1.75, 0) for s in (-1, 1)]; [B.box(AHD, (x, 9.8, s * 1.37), (.75, .1, .08)) for x in (-1.75, 0) for s in (-1, 1)]; [B.box(AHD, (x, 9.25, s * 1.37), (.14, 2.4, .06)) for x in (-2.7, -.9, .9) for s in (-1, 1)]
    # boyun, baş, yele, kulak, göz
    loft(B, m, [(3.35, 7.9, 1.55, 1.35, 0), (3.6, 8.9, 1.5, 1.2, .1), (4.0, 10.0, 1.38, 1.02, .2), (4.45, 11.0, 1.25, .86, .3), (4.9, 11.8, 1.12, .74, .15), (5.35, 12.3, .9, .62, -.25)]); loft(B, m, [(4.75, 12.25, .75, .6, -.9), (5.35, 12.05, .95, .62, -.6), (5.95, 11.35, .85, .56, -.42), (6.35, 10.45, .66, .47, -.3), (6.6, 9.65, .55, .42, -.2), (6.68, 9.2, .5, .38, -.15)])
    for i, (x, y, t) in enumerate(((2.1, 8.7, .25), (2.35, 9.5, .3), (2.65, 10.3, .38), (3.05, 11.05, .5), (3.55, 11.8, .7), (4.12, 12.4, .95))): B.box(AHD, (x, y, 0), (.74, .5, .36), (0, 0, -t + pi / 2 - 1.2))
    for s in (-1, 1): B.box(AHD, (4.9, 13.0, s * .34), (.2, .62, .24), (0, 0, .3)); B.push(tr(5.95, 11.45, s * .575)); B.cyl('koyu', (0, 0, 0), .15, .06, 14, (pi / 2, 0, 0)); B.box(AHD, (0, .2, 0), (.5, .08, .12), (0, 0, -.5)); B.pop(); B.cyl('koyu', (6.72, 9.62, s * .41), .1, .06, 10, (pi / 2, 0, 0)); B.box(AHD, (6.62, 9.3, s * .4), (.6, .05, .06), (0, 0, -.25))
    P = [(-5.35, 7.9), (-6.6, 7.5), (-7.25, 6.6), (-7.35, 2.9), (-5.95, 2.9), (-5.95, 6.0), (-5.35, 6.4)]; [B.face(m, [(x, y, s * .6) for x, y in P], [(y, x) for x, y in P], toward=V(-6, 5, s * 99)) for s in (-1, 1)]; [B.face(m, [(*p, -.6), (*q, -.6), (*q, .6), (*p, .6)], [(-.6, 0), (-.6, 1.5), (.6, 1.5), (.6, 0)], toward=V((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0) + V(p[1] - q[1], q[0] - p[0], 0) * -9) for p, q in zip(P, P[1:] + P[:1])]
    B.pop(); g = lambda x, z: (x, z1(x, z), z)
    levha(B, 160.5, 85.5, .5, z1(160.5, 85.5), 'Tahta At|Modern kopya', 1.15, .5); [bank(B, x, z, a, z1(x, z)) for x, z, a in ((186, 78, -.6), (156, 76, .9), (180, 99.5, 3.6))]
    # girişteki küp (pithos) bahçesi
    r = random.Random(3)
    for i in range(9): x, z = 143 + (i % 3) * 2.6 + r.uniform(-.3, .3), 103 + (i // 3) * 2.5 + r.uniform(-.3, .3); s = r.uniform(.8, 1.1); B.lathe(boya(r.choice(('#d9a583', '#c99070', '#e0b592')), 'seramik'), [(.16 * s, -.15), (.5 * s, .35 * s), (.72 * s, .95 * s), (.62 * s, 1.4 * s), (.36 * s, 1.65 * s), (.44 * s, 1.78 * s), (.36 * s, 1.78 * s), (.28 * s, 1.55 * s), (0, 1.3 * s)], g(x, z), 22)
    levha(B, 150.5, 99.8, .1, z1(150.5, 99.8), 'Küp Bahçesi|Erzak küpleri', 1.15, .5); return B
# ---- doğu: Troya VI suru, kapı, kule, burç, evler
def dogu():
    B = Builder(); y5 = lambda x, z: 5.15; g = z1; f = lambda dy=.5: (lambda x, z: z1(x, z) - dy)
    dis_ = lambda n: (lambda x, z: min(z1(x + a, z + b) for a, b in ((0, 0), (n, 0), (0, n), (n, n))) - .5)
    sur(B, KL((1052, 534), (1046, 480), (1031, 410), (1022, 345)), dis_(2.5), lambda x, z: 5.0 - .045 * max(0, z), 5.0, .2, 1); sur(B, KL((896, 770), (928, 716)), dis_(2), 5.0, 4.6, .2, 20, uc=(1, 0)); sur(B, KL((962, 656), (992, 588), (1011, 540), (1012, 502)), dis_(2.5), 5.05, 4.6, .2, 30, uc=(0, 1))
    sur(B, KL((928, 730), (968, 737), (1000, 684), (962, 656)), dis_(2), 5.3, 3.4, .1, 40, c=.46, boy=1.1)   # kule VIh
    sur(B, KL((1036, 352), (1062, 324), (1021, 238), (978, 262)), lambda x, z: min(z1(x + 3, z - 2), z1(x, z - 4)) - .6, 6.3, 3.0, .12, 60, c=.5, boy=1.25, ic=1.2)   # kuzeydoğu burcu
    for i, (a, b) in enumerate(zip(q := KL((976, 276), (976, 318), (1016, 318), (1016, 276)), q[1:] + q[:1])): orgu(B, b, a, 1.0, 5.25, .0, .42, .9, TS, 300 + i, .15)   # sarnıç kuyunun içe bakan duvarları
    q = KL((976, 276), (1016, 276), (1016, 318), (976, 318)); [B.box(TS[i % 5], (x, 5.3, z), (1.15, .3, 1.0) if i % 2 else (.9, .34, 1.1)) for i, (x, z) in enumerate([(q[0][0] + (q[1][0] - q[0][0]) * k / 8, z_) for k in range(9) for z_ in (q[0][1] - .3, q[2][1] + .3)] + [(x_, q[0][1] + (q[2][1] - q[0][1]) * k / 8) for k in range(1, 8) for x_ in (q[0][0] - .3, q[1][0] + .3)])]
    # kapıdan yukarı çıkan modern ahşap merdiven
    a, b = K(949, 468.5), K(991, 479); basamak(B, (*a, 5.02), (*b, 1.42), 1.9, TAH, .18, .3, yan=False, on=AHD); d = np.array([b[0] - a[0], b[1] - a[1]]); d /= np.linalg.norm(d); N = np.array([-d[1], d[0]]); [cit(B, [(a[0] + N[0] * s, 5.02, a[1] + N[1] * s), (b[0] + N[0] * s, 1.42, b[1] + N[1] * s)], 1.0) for s in (-1.0, 1.0)]
    for s in (-1, 1): p, q = np.array(a) + N * s * .97, np.array(b) + N * s * .97; [B.face(AHD, [(p[0], 4.0, p[1]), (q[0], .6, q[1]), (q[0], 1.42, q[1]), (p[0], 5.0, p[1])], toward=V(p[0] + k * N[0] * 999, 3, p[1] + k * N[1] * 999)) for k in (-1, 1)]
    # evler: VI C, VI E, VI F, VII depoları
    alcak(B, KL((818, 424), (898, 470), (870, 518), (793, 472)), 1.1, 1.2, 1); alcak(B, KL((910, 472), (946, 492), (915, 543), (878, 520)), 1.5, 1.2, 5, c=.36); alcak(B, KL((882, 532), (926, 557), (890, 625), (842, 590)), 1.7, 1.3, 9, c=.36, boy=.8)
    for px, py in ((873, 550), (893, 552), (905, 566), (868, 566), (885, 568), (900, 583), (862, 583), (877, 585), (893, 601), (876, 603)): x, z = K(px, py); B.lathe(TS[0], [(.62, -.2), (.62, .1), (.52, .22), (0, .22)], (x, z1(x, z), z), 16)
    r = random.Random(5)
    for k, P in enumerate((((966, 398), (1000, 389)), ((970, 418), (1006, 412)), ((974, 440), (1010, 432)), ((968, 398), (976, 455)), ((950, 545), (984, 556)), ((965, 520), (990, 528)))): alcak(B, KL(*P), .8, .6, 70 + k, .24, .45, TT, False)
    alcak(B, KL((930, 570), (976, 590), (966, 616), (918, 598)), .8, .7, 80, .25, .45, TT)
    for i in range(8): px, py = 936 + (i % 4) * 9, 582 + (i // 4) * 14 + (i % 4) * 3; x, z = K(px, py); s = r.uniform(.8, 1); B.lathe(boya('#c99474', 'seramik'), [(.5 * s, -.2), (.62 * s, .25), (.48 * s, .55), (.3 * s, .7), (.38 * s, .8), (.3 * s, .8), (.22 * s, .6), (0, .3)], (x, z1(x, z), z), 18)
    # Roma dönemi su yapısı ve dış avlu temelleri
    alcak(B, KL((1048, 362), (1108, 374), (1096, 446), (1034, 438)), .5, .9, 90, .4, 1.1, TS); [B.lathe(MR, [(.5, -.2), (.5, .25), (.36, .32), (.34, .6 + .3 * (i % 2)), (0, .6 + .3 * (i % 2))], (*(lambda q: (q[0], z1(*q), q[1]))(K(1062 - i * 3.4, 378 + i * 13)),), 18) for i in range(5)]; alcak(B, KL((1090, 450), (1062, 640)), .35, 1.1, 95, .4, 1.2, TS, False)
    cit(B, yc((948, 338), (962, 304), (972, 318))); cit(B, yc((972, 330), (958, 356))); cit(B, yc((955, 456), (960, 418), (952, 385)))
    pano(B, 1056, 596, .5, 'Doğu Suru|Troya VI'); pano(B, 963, 338, -1.0, 'Kuzeydoğu Burcu|Troya VI'); pano(B, 916, 440, 2.0, 'Evler|Troya VI–VII'); x, z = K(918, 415); bank(B, x, z, 1.2, z1(x, z)); return B
# ---- merkez: Athena Tapınağı, Troya I kapısı, megaronlar, yarma, rampa
MGA = [KL((458, 408), (490, 451)), KL((436, 272), (541, 416)), KL((466, 398), (509, 371))]; CM = K(505, 350); CA = -math.atan2(150, 110)
def merkez():
    B = Builder(); r = random.Random(7)
    for i, P in enumerate((TEM_D, TEM_I)): alcak(B, P, .15 if i else .3, 1.0, 100 + i * 9, .42, 1.3, TS, kir=.6)
    ad = lambda q: (lambda p: p if izgara('y', *p) > .9 else None)(K(q.uniform(850, 975), q.uniform(285, 385))); bloklar(B, z1, ad, 46, 3, (MR, MR, TS[0]), .38); bloklar(B, z1, lambda q: K(q.uniform(695, 850), q.uniform(362, 392)), 16, 8, (MR, MR, TS[3]), .36); bloklar(B, z1, lambda q: K(q.uniform(715, 845), q.uniform(292, 332)), 12, 9, (MR, TS[1]), .34)
    x, z = K(931, 332); y = z1(x, z); B.box(MR, (x, y + .2, z), (3.2, .4, 2.6)); B.box(MR, (x, y + .55, z), (2.4, .32, 1.8)); [B.box(MR, (x + s * .95, y + .85, z), (.36, .3, 1.7)) for s in (-1, 1)]
    for i in range(9): x, z = K(850 + i * 11, 390 - i * 1.5); B.box((MR, TS[0], TS[3])[i % 3], (x, z1(x, z) + .1, z), (1.3 + .5 * (i % 3), .42, .7), (0, .12 * math.sin(i * 3), .03 * (i % 2)))
    # Troya I suru ve kuleli kapısı (kapı geçidi 2,6 m)
    al = lambda x, z: min(z1(x, z + 1.6), z1(x, z + .4)) - .5; tp = lambda x, z: 4.25
    sur(B, KL((388, 446), (505, 479)), lambda x, z: 2.6, tp, 2.5, .2, 120, 99, 0, .24, .42, TT, uc=(1, 0)); sur(B, KL((505, 479), (541, 489)), al, tp, 2.5, .34, 130, 99, 0, .24, .42, TT, uc=(0, 0)); sur(B, KL((541, 501), (563.5, 503)), al, tp, 5.6, .16, 140, 99, 0, .24, .42, TT); sur(B, KL((574.5, 503), (604, 498)), al, tp, 5.6, .16, 145, 99, 0, .24, .42, TT); sur(B, KL((604, 487), (700, 468), (718, 450)), al, lambda x, z: 4.4, 2.5, .34, 150, 99, 0, .24, .42, TT, uc=(0, 1))
    for i in range(13): t = i / 13; x, z = K(569, 477 - 51 * t); B.box(AHD, (x, z1(x, z) + .02, z), (2.4, .16, .14))
    # Troya II suru (IIc) ve kapıları
    w2 = lambda P, t, top, uc=(1, 1), bat=.16: sur(B, P, lambda x, z: min(z1(x, z), z1(x - 1.5, z + 1), z1(x, z + 2)) - .5, top, 3.6, bat, t, 99, 0, .26, .46, TT, uc=uc, ic=.5)
    w2(KL((240, 366), (262, 412), (262, 484), (298, 524)), 160, 4.5); w2(KL((345, 578), (400, 600), (470, 628), (522, 646)), 170, 4.3); w2(KL((522, 664), (560, 676)), 180, 4.6); w2(KL((580, 668), (616, 655)), 185, 4.7); w2(KL((620, 634), (700, 600), (745, 550), (800, 485)), 190, 5.6)
    x, z = K(569, 655); B.box(TS[2], (x, z1(x, z) + .05, z), (3.0, .3, 1.1))
    # taş döşeli rampa (FM kapısı)
    T, A_ = np.array(K(323, 533)), np.array(K(277, 604)); d = (A_ - T) / np.linalg.norm(A_ - T); N = np.array([-d[1], d[0]]); L = np.linalg.norm(A_ - T); ny = 26; q0 = random.Random(11)
    for i in range(ny):
        u0, u1 = L * i / ny, L * (i + 1) / ny; e = -2.9
        while e < 2.85: w = q0.uniform(.6, 1.35); e1 = min(2.9, e + w); e1 = 2.9 if 2.9 - e1 < .3 else e1; c = T + d * (u0 + u1) / 2 + N * (e + e1) / 2; y = 3.62 - 3.97 * ((u0 + u1) / 2 / L); B.push(yercer(c[0], c[1], -math.atan2(d[1], d[0]), y) @ rz(-math.atan2(3.97, L))); B.box(q0.choice(TS), (0, .0, 0), (u1 - u0 - .03, .3, e1 - e - .03), (0, 0, q0.uniform(-.012, .012)), skip='b'); B.pop(); e = e1
    for s in (-1, 1): p, q = T + N * s * 3.3 - d * 1.0, A_ + N * s * 3.3; ys = lambda u: 4.3 - 4.1 * u / np.linalg.norm(q - p); (sur(B, [q, p], lambda x, z: min(z1(x, z), z1(x - 2, z - 1)) - .6, lambda x, z: 4.5 - 3.9 * np.dot(np.array([x, z]) - p, d) / L, .75, .06, 200, 99, 0, .24, .42, TT, kir=.12) if s < 0 else sur(B, [p, q], lambda x, z: min(z1(x, z), z1(x + 2, z + 1)) - .6, lambda x, z: 4.5 - 3.9 * np.dot(np.array([x, z]) - p, d) / L, .75, .06, 210, 99, 0, .24, .42, TT, kir=.12)) if 0 else alcak(B, [tuple(p + N * s * .35), tuple(q + N * s * .35)], .75, .8, 200 + s, .24, .42, TT, False, .1, yf=lambda x, z: 3.62 - 3.97 * float(np.clip(np.dot(np.array([x, z]) - T, d) / L, 0, 1)))
    # megaron IIA ve IIB
    for i, P in enumerate(MGA): alcak(B, P, .55, 1.5, 220 + i, .24, .45, TT, False, .12); (lambda M, l: (B.push(M), duv2(B, KRP, l, z1(*P[0]), z1(*P[0]) + 1.15, 1.1, ustm=boya('#d6b996', 'toprak'), adim=3), B.pop()))(*cerceve(np.array(P[0]) + .55 * (lambda v: np.array([-v[1], v[0]]) / np.linalg.norm(v))(np.array(P[1]) - np.array(P[0])), np.array(P[1]) + .55 * (lambda v: np.array([-v[1], v[0]]) / np.linalg.norm(v))(np.array(P[1]) - np.array(P[0]))))
    for i, P in enumerate((KL((478, 262), (548, 362)), KL((455, 284), (516, 366)), KL((455, 284), (478, 262)), KL((474, 308), (496, 292)), KL((497, 341), (519, 322)))): alcak(B, P, .6, .9, 230 + i, .22, .4, TT, False, .15)
    x, z = K(478, 356); y = z1(x, z); B.lathe(boya('#c9a27e', 'siva'), [(2.0, -.1), (2.0, .1), (1.85, .13), (1.75, .07), (0, .07)], (x, y, z), 40)
    # yarmanın dibinde Troya I evleri: balık sırtı taş örgü
    def balik(a, b, h=.62, w=.65, t=0):
        M, L = cerceve(a, b); q = random.Random(t); y0 = min(z1(*a), z1(*b), z1((a[0] + b[0]) / 2, a[1])) - .2; B.push(M)
        for k in range(int(h / .17) + 1):
            u = 0
            while u < L - .1: g = q.uniform(.24, .36); B.box(q.choice(TT), (u + g / 2, y0 + .2 + k * .17, q.uniform(-.02, .02)), (g, .13, w), (0, 0, (.55 if k % 2 else -.55)), skip=''); u += g * .92
            B.box(TOP, (L / 2, y0 + .2 + k * .17 - .06, 0), (L, .2, w - .12))
        B.pop()
    for i, P in enumerate((((386, 398), (442, 400)), ((386, 374), (446, 377)), ((386, 344), (440, 346)), ((384, 314), (438, 314)), ((384, 279), (438, 279)), ((390, 224), (444, 206)), ((402, 245), (452, 229)), ((390, 224), (402, 245)), ((386, 374), (388, 398)))): balik(*KL(*P), t=i)
    # kesitteki katman levhaları (batı yamaç)
    for t, y, py in (('I', -1.6, 392), ('II', -.2, 372), ('III–V', 1.2, 392), ('VI', 2.6, 370), ('VII', 3.7, 392), ('VIII–IX', 4.6, 366)):
        x, z = K(386, py)
        while z1(x, z) < y and x > -80: x -= .1
        levha(B, x, z, .75, z1(x, z) - .35, 'TROYA|' + t, .72, .62)
    # yarmanın güney ucundaki seyir sahanlığı
    x0, z0 = K(404, 434); x2, z2 = K(450, 452); B.box(TAH, ((x0 + x2) / 2, 4.22, (z0 + z2) / 2), (x2 - x0, .1, z2 - z0)); [B.box(AHD, (x, 1.6, z0 + .2), (.16, 5.4, .16)) for x in np.linspace(x0 + .2, x2 - .2, 5)]; B.box(AHD, ((x0 + x2) / 2, 4.06, z0 + .1), (x2 - x0, .22, .1)); cit(B, [(x0 + .1, 4.25, z2), (x0 + .1, 4.25, z0 + .1), (x2 - .1, 4.25, z0 + .1), (x2 - .1, 4.25, z2 - 1.2)])
    # Roma: propylon, tapınak avlusunun duvarı
    alcak(B, KL((716, 626), (764, 634), (754, 696), (704, 686)), .6, 1.0, 240, .42, 1.2, TS); alcak(B, KL((612, 345), (590, 432)), .5, 1.0, 245, .42, 1.2, TS, False); alcak(B, KL((612, 196), (740, 226), (930, 262)), .5, 1.0, 247, .42, 1.2, TS, False)
    cit(B, yc((722, 470), (712, 478), (640, 480))); cit(B, yc((556, 428), (520, 438), (500, 440))); cit(B, yc((372, 480), (340, 498)))
    pano(B, 850, 413, 3.0, 'Athena Tapınağı|Troya VIII–IX'); pano(B, 640, 545, 2.6, 'Troya I Suru|En eski kent'); pano(B, 557, 424, .5, 'Megaron|Troya II'); pano(B, 455, 449, .5, 'Yarma|Schliemann 1871–73'); pano(B, 262, 641, -2.8, 'Taş Rampa|Troya II'); x, z = K(520, 455); bank(B, x, z, pi, z1(x, z)); return B
def cati():
    """Megaronların üstündeki koruma çatısı: dalgalı beyaz örtü, çelik ayaklar (ayrıntısı temsilî)"""
    U = Builder(); U.push(yercer(CM[0], CM[1], CA, z1(*CM))); LX, WZ = 22.5, 12.5; n, m = 42, 12; h = lambda u, v: 6.0 + 1.5 * abs(math.sin((u + 1) * 1.5 * pi)) ** .8 * (1 - .35 * v * v) - .7 * v * v
    for i in range(n):
        for j in range(m):
            Q = [(-1 + 2 * a / n, -1 + 2 * b / m) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
            for s in (-1, 1): U.face(boya('#f4f1ea' if s > 0 else '#ded8cb', 'krem'), [(u * LX, h(u, v) + .02 * s, v * WZ) for u, v in Q], toward=V(0, 999 * s, 0), smooth=True)
    for u in (-1, -1 / 3, 1 / 3, 1):
        U.tube('gri', [(u * LX, h(u, v) - .12, v * WZ) for v in np.linspace(-1, 1, 13)], .11, 6)
        for s in (-1, 1): p = U.T[-1] @ V(u * LX, 0, s * WZ, 1); a = z1(p[0], p[2]) - p[1]; U.tube('gri', [(u * LX, a - .4, s * WZ), (u * LX, h(u, s) - .1, s * WZ)], .13, 8); U.tube('gri', [(u * LX, h(u, s) - 1.9, s * WZ), (u * LX, h(u, .8) - .15, s * WZ * .8)], .07, 6)
    for v in (-1, 1): U.tube('gri', [(u * LX, h(u, v) - .06, v * WZ) for u in np.linspace(-1, 1, 43)], .08, 6)
    U.pop(); return U
# ---- güney ve batı: VI M, güney kapısı, odeon, meclis, kutsal alan
def guney():
    B = Builder(); r = random.Random(9)
    # Troya VI'nın toprağa gömülü güney ve batı suru: üst yüzü ve dışarıda bir iki sıra taşı görünür
    alt = lambda x, z: min(z1(x, z), z1(x, z + 1.5), z1(x - 1.2, z + .8)) - .5; ust_ = lambda x, z: max(z1(x + .3, z - 4.2), z1(x + .2, z - 2)) + .6
    sur(B, KL((160, 676), (226, 716), (328, 774), (398, 801), (478, 845), (505, 851)), alt, ust_, 4.2, .12, 1, ic=.3); sur(B, KL((622, 875), (702, 890)), alt, ust_, 4.2, .12, 20, ic=.3); sur(B, KL((82, 468), (104, 522), (156, 630)), lambda x, z: z1(x - 1.5, z) - .5, lambda x, z: z1(x + 4, z - 1) + .9, 4.2, .12, 30, ic=.4)
    # güney kapısı: kule, dikili taşlar, taş yol ve oluğu
    f0 = lambda x, z: min(z1(x, z + 1), z1(x + 1, z)) - .5; sur(B, KL((702, 868), (707, 912), (754, 900), (741, 842)), f0, 2.1, 1.2, .06, 40, 99, 0, .46, 1.1, TS, uc=(0, 0), ic=.3); B.prism(MOL, KL((702, 866), (709, 909), (752, 898), (739, 845)), -.4, 1.72); sur(B, KL((762, 868), (806, 842)), f0, 2.6, 4, .12, 50, 99, 0, TS and .44, 1.0, TS)
    for i, (px, h) in enumerate(((708, 1.5), (720, 1.9), (732, 1.7), (744, 1.35))): x, z = K(px, 921 - i * 2.6); B.box(TS[i % 5], (x, z1(x, z) + h / 2 - .2, z), (.8, h + .4, .32), (.02 * i, -.2, .015 * (i - 1)))
    P = [K(742, 915 - 5.2 * i) for i in range(32)]
    for i, (x, z) in enumerate(P):
        for s in (-1, 1): B.box(r.choice(TS), (x + s * .98, (z1(x - .3, z) + z1(x + .3, z)) / 2 + .02, z), (1.66, .2, 1.26), (math.atan((z1(x, z - 1) - z1(x, z + 1)) / 2), 0, 0), skip='b')
        B.box('koyutas', (x, z1(x, z) + .0, z), (.32, .06, 1.3), (math.atan((z1(x, z - 1) - z1(x, z + 1)) / 2), 0, 0), skip='b'); i % 5 == 2 or B.box(r.choice(TS), (x, z1(x, z) + .07, z), (.62, .14, 1.0), (math.atan((z1(x, z - 1) - z1(x, z + 1)) / 2), 0, 0), skip='b')
    # Payeli Ev
    alcak(B, KL((590, 745), (712, 774), (695, 836), (574, 808)), .8, 1.3, 60, .36, .85); alcak(B, KL((608, 752), (594, 808)), .6, 1.0, 66, .32, .7, TS, False); alcak(B, KL((680, 770), (665, 826)), .6, 1.0, 68, .32, .7, TS, False)
    for px, py, h in ((620, 785, 2.3), (656, 793, 1.0)): x, z = K(px, py); y = z1(x, z) - .1; [B.box(TS[k % 5], (x, y + k * .46 + .23, z), (1.35 - .02 * k, .44, 1.35 - .03 * k), (0, -.24 + .02 * (k % 3), 0)) for k in range(int(h / .46))]
    alcak(B, KL((676, 692), (706, 688), (716, 738), (684, 744)), .5, .6, 75, .25, .5, TT); alcak(B, KL((680, 716), (710, 712)), .4, .5, 78, .25, .5, TT, False)
    # saray evi VI M
    Q = KL((278, 640), (260, 673), (374, 726), (406, 654), (370, 638), (348, 682)); alcak(B, Q, 1.6, 1.3, 80, .4, .95, kir=.5); alcak(B, KL((318, 655), (306, 692)), .9, .9, 88, .3, .7, TS, False); alcak(B, KL((350, 682), (386, 700)), .9, .9, 89, .3, .7, TS, False)
    [(lambda x, z, s: B.lathe(boya('#c99474', 'seramik'), [(.5 * s, -.2), (.62 * s, .3), (.45 * s, .7), (.28 * s, .85), (.36 * s, .95), (.2 * s, .9), (0, .5)], (x, z1(x, z), z), 18))(*K(px, py), s) for px, py, s in ((285, 655, 1), (293, 659, .8), (300, 664, .9))]; alcak(B, KL((222, 684), (268, 706), (330, 735)), .4, .6, 92, .24, .45, TT, False)
    alcak(B, KL((120, 512), (170, 492), (203, 575), (153, 592)), 1.1, 1.2, 95, .36, .8)
    # odeon
    y = 0.; cavea(B, OX, OZ, OA, y, OR, ON, merd=5, tohum=4, sm=TS[0], zm=boya('#d6cab4', 'doseme'), yik=.55); B.push(yercer(OX, OZ, OA, y)); B.box(TAH, (0, 1.12, 4.9), (16.4, .12, 3.6)); [B.box(AHD, (0, .96, zz), (16.4, .22, .12)) for zz in (3.15, 6.65)]; [B.box(AHD, (x, .5, zz), (.16, 1.0, .16)) for x in np.linspace(-8, 8, 7) for zz in (3.2, 4.9, 6.6)]; B.box(TT[1], (0, .42, 6.2), (15.6, .9, .8)); [basamak(B, (s * 3.6, 3.12, 1.18), (s * 3.6, 1.55, .04), 1.3, TAH, .19, .1, yan=False, on=AHD) for s in (-1, 1)]; [cit(B, [(s * 3.6 + k * .7, 1.18, 3.1), (s * 3.6 + k * .7, .05, 1.55)], .95, ara=1.3) for s in (-1, 1) for k in (-1, 1)]; basamak(B, (0, 6.7, 1.18), (0, 8.2, .03), 2.0, TAH, .19, .1, yan=False, on=AHD); B.pop()
    M = yercer(OX, OZ, OA); O = lambda a, R: (M @ V(R * cos(a), 0, -R * math.sin(a), 1))[[0, 2]]; [iritas(B, TS[i % 5], tuple(O(a, 15.6)), tuple(O(b, 15.6)), .9, .8, i, z1, 2, 1.1, .45) for i, (a, b) in enumerate(zip(np.linspace(.05, pi - .05, 17), np.linspace(.05, pi - .05, 17)[1:]))]
    bloklar(B, z1, lambda q: (lambda p: p if izgara('y', *p) > 1.2 else None)(K(q.uniform(470, 700), q.uniform(1015, 1055))), 34, 12, (MR, TS[0], TS[3]), .4)
    # meclis binası
    cavea(B, BX, BZ, BA, .5, BR, BN, merd=3, tohum=7, sm=TS[3], zm=boya('#d6cab4', 'doseme'), yik=.8); alcak(B, KL((904, 762), (942, 772), (911, 900), (853, 886)), 1.0, 1.0, 110, .44, 1.1, TS, False); alcak(B, KL((822, 878), (777, 866), (796, 790)), 1.0, 1.0, 115, .44, 1.1, TS, False)
    # kutsal alan: sunaklar, kuyu, avlu duvarı, törenler için basamaklar
    alcak(B, KL((104, 712), (143, 688), (188, 748)), 1.3, .9, 120, .42, 1.1, TS, False, .3); a = K(148, 738); y = z1(*a); B.box(TS[0], (a[0], y + .1, a[1]), (6.0, .5, 5.6), (0, -.05, 0)); B.box(TS[3], (a[0], y + .5, a[1]), (5.0, .45, 4.6), (0, -.05, 0)); B.box(MR, (a[0], y + 1.0, a[1]), (3.6, .7, 2.2), (0, -.05, 0)); a = K(114, 765); B.lathe(TS[1], [(1.15, -.3), (1.15, .6), (.75, .6), (.75, -.2)], (a[0], z1(*a), a[1]), 22); B.cyl('koyu', (a[0], z1(*a) + .1, a[1]), .76, .02, 22); a = K(110, 790); y = z1(*a); B.box(TS[2], (a[0], y + .3, a[1]), (3.0, .9, 3.0), (0, .7, 0)); [B.box(TS[k], (K(180, 0)[0] + k * .8, -1.4 + k * .36, K(0, 800)[1]), (.85, .4, 9), (0, .25, 0)) for k in range(4)]
    # Roma hamamının temelleri
    for i, P in enumerate((((235, 990), (332, 1016), (300, 1130), (202, 1104)), ((230, 1012), (322, 1037)), ((225, 1034), (316, 1059)), ((218, 1058), (252, 1068)), ((284, 1076), (312, 1084)))): alcak(B, KL(*P), .5, .9, 130 + i * 5, .3, .6, TT, len(P) == 4)
    cit(B, yc((318, 742), (262, 716))); cit(B, yc((448, 640), (446, 720))); pano(B, 345, 746, -2.9, 'VI M Evi|Troya VI sarayları'); pano(B, 101, 727, -.35, 'Kutsal Alan|Troya VIII–IX'); pano(B, 640, 985, -.3, 'Odeon|Roma dönemi'); pano(B, 768, 922, -1.1, 'Güney Kapısı|Troya VI'); [bank(B, *K(px, py), a, z1(*K(px, py))) for px, py, a in ((470, 1014, .1), (870, 950, .1), (250, 900, .4))]; return B
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); m = .5 + .5 * fgur(x * .35, z * .35, 0, 2); g = karis(linr('#978a5c'), linr('#74764a'), n); g = karis(g, linr('#b8a26c'), yumusak((m - .45) / .35) * .75); g = karis(g, linr('#a8926a'), yumusak((.84 - ny) / .2) * .8)
    kt_ = np.floor((np.asarray(y) + .35 * fgur(x * .3, z * .3, 0, 9)) / .62).astype(int) % 6; ban = np.stack([np.stack(linr(h)) for h in ('#b9a27c', '#8e7a60', '#c4ad86', '#a5765a', '#a89a84', '#7f6e58')])[kt_]; dt = cokuz(x, z, YARMA); q = yumusak((.9 - ny) / .15) * (dt < 6.5) * .72; g = karis(g, tuple(np.moveaxis(ban, -1, 0)), q)
    for P in (CUKUR, RCUK, IKI, DEPO): g = karis(g, linr('#b59d74'), yumusak(.5 - cokuz(x, z, P) / 3) * .55)
    g = karis(g, linr('#ab9871'), yumusak(.5 - dt / 3) * .5); d, _ = ybol(x, z); g = karis(g, linr('#c9b58f'), yumusak((.35 + .4 * m - d) / .5) * .92); g = karis(g, linr('#cdbd9b'), yumusak((9.5 - np.hypot(x - AX, z - AZ)) / 2) * .9)
    # ova: tarlalar
    a, b = x * .93 + z * .37, z * .93 - x * .37; i, j = np.floor(a / 74 + .3 * np.sin(b / 300)), np.floor(b / 46); t = np.abs(np.sin(i * 12.9 + j * 78.2) * 43758.5) % 1; TR_ = np.stack([np.stack(linr(h)) for h in ('#c2ac6c', '#7d8b46', '#a4915f', '#5f7a3c', '#d0bd80', '#8d7a58')])[(t * 6).astype(int) % 6]; g = karis(g, tuple(np.moveaxis(TR_, -1, 0)), yumusak((-12 - y) / 6) * .85); return tuple(np.asarray(c) * f for c, f in zip(g, (.9, .74, .92)))   # çim dokusu yeşile çalar: kuru ot tonuna çekilir
ARAZI = dict(cx=0, cz=14, yari=132, R=2300, n=350, duz=.84, mal='cim', isik=132)
def model():
    U = Builder(); suduzlem(U, -27.5); r = random.Random(2)
    for i in range(16): x, z = 330 + r.uniform(0, 190), -20 + r.uniform(0, 230); evuzak(U, x, z, r.uniform(0, 3), r.uniform(8, 11), r.uniform(7, 9), r.choice((1, 2, 2)), y=z1(x, z), alt='siva', ustm='siva', tohum=i)
    return {'at': at(), 'dogu': dogu(), 'merkez': merkez(), 'guney': guney(), 'uzak-cati': cati(), 'uzak-su': U}
def serp(r):
    L = []; yer_ = lambda x, z: izgara('y', x, z); bos = lambda x, z, P, e: float(cokuz(np.array(x), np.array(z), P)) > e
    AG = [(300, 508, 7, 3.6), (690, 560, 12, 4.6), (765, 365, 11, 5), (905, 175, 12, 5.5), (640, 175, 12, 5), (470, 95, 11, 5.5), (330, 215, 12, 4.8), (270, 270, 7, 2.6), (842, 545, 12, 4), (820, 700, 11, 5), (870, 670, 12, 4.4), (1130, 480, 12, 6), (1150, 640, 11, 6.5), (1120, 760, 12, 6), (1110, 330, 7, 2.6), (560, 790, 12, 4.6), (500, 740, 11, 5), (470, 1060, 11, 7), (620, 1090, 12, 7.5), (380, 980, 12, 6.5), (760, 1010, 11, 7), (900, 990, 12, 7), (1000, 960, 11, 7.5), (60, 640, 15, 2.4), (120, 930, 11, 6), (1190, 760, 14, 8), (1330, 760, 14, 8.5), (1200, 990, 10, 10), (1330, 1010, 10, 11), (1420, 850, 12, 8), (1390, 740, 10, 10), (1120, 960, 12, 7), (1450, 1050, 11, 7.5), (1290, 720, 14, 8)]
    L += [(t, *K(a, b), h, r.uniform(.88, 1.05)) for a, b, t, h in AG]
    for _ in range(520):
        x, z = K(r.uniform(-60, 1500), r.uniform(60, 1300))
        if yer_(x, z) < 3 or not bos(x, z, YARMA, 3) or not bos(x, z, IKI, 2) or not bos(x, z, CUKUR, 2) or not bos(x, z, RCUK, 2) or math.hypot(x - OX, z - OZ) < 17 or math.hypot(x - BX, z - BZ) < 14 or math.hypot(x - AX, z - AZ) < 14 or icinde(np.array(x), np.array(z), HOYUK): continue
        a = r.random() < .5
        if not a and (yer_(x, z) < 6 or not bos(x, z, HOYUK, 15) or not bos(x, z, KUTSAL, 5)): continue
        L.append((r.choice((7, 7, 15)) if a else r.choice((11, 12, 12, 14)), x, z, r.uniform(1.0, 2.2) if a else r.uniform(4.5, 8), r.uniform(.85, 1.05)))
    for _ in range(260): a, R = r.uniform(0, 2 * pi), r.uniform(230, 1000); x, z = R * cos(a), R * math.sin(a); L.append((r.choice((11, 12, 9, 7, 10)), x, z, r.uniform(4, 9), r.uniform(.85, 1)))
    for _ in range(26000):
        x, z = K(r.uniform(30, 1420), r.uniform(60, 1120)); d = yer_(x, z)
        if d < .25 or d > 34 * r.random() or math.hypot(x - OX, z - OZ) < 15 or math.hypot(x - BX, z - BZ) < 11 or math.hypot(x - AX, z - AZ) < 9: continue
        L.append((r.choice(('ot', 'kuruot', 'kuruot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.25, .7), r.uniform(.88, 1.08)))
    return L
SINIR = KL((60, 420), (300, 110), (600, 60), (930, 225), (1140, 270), (1150, 700), (1290, 760), (1480, 800), (1500, 1010), (1200, 1010), (960, 960), (780, 990), (560, 1075), (340, 1160), (180, 1130), (200, 940), (60, 860))
BAS = (195, z1(195, 104), 104, 1.0); _d = lambda px, py: (lambda q: (q[0], z1(*q), q[1]))(K(px, py))
DURAK = [('at', 161, z1(161, 93), 93), ('sur', *_d(1066, 612)), ('burc', *_d(955, 340)), ('tapinak', *_d(860, 404)), ('kapi1', *_d(615, 532)), ('megaron', *_d(548, 444)), ('yarma', *K(430, 446)[:1], 4.27, K(430, 446)[1]), ('rampa', *_d(256, 626)), ('saray', *_d(340, 738)), ('kutsal', *_d(98, 755)), ('odeon', *_d(600, 992)), ('guney', *_d(741, 930))]
if __name__ == '__main__': [print(d) for d in DURAK]
