"""Eğirdir Kalesi (Isparta, Eğirdir): Hükümet Meydanı'nın doğusunda ayakta kalan sur dizisi; etek duvarı, beşgen burç, silindir burç, kemerli kapı, kaya üstündeki çokgen burç, tepeye tırmanan duvar.
Kaynak: docs/YENILEME-AKDENIZ.md. Yerleşim OpenStreetMap sur çizgisine (© OpenStreetMap katkıcıları, ODbL), burç sırası ve oranlar Bilici 2012 cephe çizimine bakılarak kuruldu; metre karşılıkları kapı genişliğinden tahmindir. Mahalle evleri, tepe düzlüğü ve dağ biçimleri temsilîdir. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'deniz', 'su'}; TS = boya('#cfc6b4', 'kesme'); T2 = boya('#cfc6b8', 'moloz'); T3 = boya('#bdb4a6', 'moloz'); AL = 'img:d-hat'; gy.TILE['img:d-hat'] = 2.4; gy.MATS['img:d-hat'] = ('#b9a78f', .95, 0); TU = boya('#c2d8dc', 'tugla'); KY = 'kayalik'; KX = boya('#f1e2c8', 'kaya')
U_ = np.array([-.78, -.62]); N_ = np.array([-.62, .78])   # surun güneyden kuzeye yönü, dışa bakan yön
A0 = np.array([14.0, -8.0]); q_ = lambda s, n=0: tuple(map(float, A0 + U_ * s + N_ * n))   # s: duvar boyunca, n: dışa
KAPI = q_(11.0); CK = (-4.4, -23.8)
BAS = (-21, 0, 17, -.75); TAVAN = 400; ADIM = .24
KIYI = [(-2600, -260), (-900, -170), (-422, -20), (-232, 2), (-122, -58), (-12, -148), (78, -198), (188, -243), (278, -278), (378, -333), (468, -443), (538, -473), (658, -513), (663, -483), (508, -408), (378, -303), (278, -218), (218, -153), (158, -88), (123, -23), (68, 92), (-22, 157), (-92, 227), (-152, 272), (-212, 272), (-312, 397), (-332, 467), (-300, 900), (-260, 1700), (-100, 3200), (-3200, 3200), (-3200, -400)]
T = [(-9, -29), (-15, -31), (-21, -42), (-20, -50), (-10, -66), (-1, -84), (3, -99), (14, -101), (26, -90), (33, -74), (32, -56), (22, -42), (10, -34), (0, -27)]
TY = np.array([(5.4, -14.7), (9.2, -19.6), (13, -25), (22, -31), (34, -38), (43, -52), (42, -66), (33, -72), (22, -68), (12, -58), (2, -50), (-5, -42), (-7, -35.5)], float); TH = [.0, .25, .5, 1.2, 2.6, 5.4, 8.0, 10.0, 11.4, 12.4, 13.0, 13.2, 13.0]
YOL = [([tuple(p) for p in TY], 2.6), ([(-60, 40), (-20, 12), (-3, -4), (5.4, -14.7)], 4.5), ([(13, -25), (40, -22), (70, -50), (90, -110), (180, -190)], 4.0)]; EG, yk_ = yolag(YOL)
_t = np.r_[0, np.cumsum(np.hypot(*np.diff(TY, axis=0).T))]; _t = _t / _t[-1]
MEYDAN = [(-59, 38), (-15, 11), (14, 50), (-7, 84), (-38, 84)]
ONYOL = [(-62, 33), (-58, 22), (-30, 0), (-17, -13), (-12, -15.5), (0, -12.5), q_(12.9, -.6), q_(9.1, -.6), q_(6, 3), q_(-5, 1), q_(-20, 1), (37, 14), (44, 24), (30, 44), (15, 51), (-15, 11), (-59, 38)]
SINIR = [(-52, 8), (-16, -8), (-9, -17), (-1, -18), (-8, -30), (-25, -40), (-24, -52), (-6, -84), (0, -103), (20, -104), (40, -86), (52, -66), (52, -40), (62, -24), (36, -12), (42, 14), (38, 30), (16, 52), (-6, 80), (-36, 80), (-58, 40)]
ISIK = {'sur': (4096, 28), 'ic': (2560, 28), 'kaya': (2048, 20), 'tepe': (2048, 24), 'meydan': (1536, 16)}; GUNES = ((-.55, .62, .42), 3.1, (1, .94, .84)); LAMBA = []
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); k = cokuz(x, z, KIYI); g = np.interp(k, [-30, -8, 0, 6, 40], [0, -.15, -1.3, -3, -9])
    kara = yumusak((np.hypot(x, z) - 330) / 300) * (k < 0); g = g + kara * np.minimum(-k, 900) * .05
    r = np.hypot((x + 1750) / 1150, (z - 1150) / 1350); sv = np.clip(1.15 - r, 0, 1.1); yiv = 1 - np.abs(fgur(x * .0021, z * .0021, 0, 11)) * 1.5; g = g + (k < 0) * yumusak(-k / 260) * sv ** 1.25 * (560 + 330 * yiv + 60 * fgur(x * .009, z * .009, 0, 12))
    d = cokuz(x, z, T); w = np.where(x < 2, 3.4, 13.0); w = np.where(z > -36, np.minimum(w, 7.0), w); ust_ = 12.6 + 1.5 * np.exp(-(((x + 4) / 13) ** 2 + ((z + 52) / 20) ** 2)) + .35 * fgur(x * .13, z * .13, 0, 3)
    kr = yumusak(1 - (d + .4) / w); h = g + (ust_ - g) * kr + .55 * fgur(x * .35, z * .35, 0, 4) * np.sin(np.clip(kr, 0, 1) * pi)
    yd, yt = yakinlik(TY, x, z); m = yumusak((4.6 - yd) / 3.0); h = h * (1 - m) + np.interp(yt, _t, TH) * m
    ic_ = (x - A0[0]) * N_[0] + (z - A0[1]) * N_[1]; s = (x - A0[0]) * U_[0] + (z - A0[1]) * U_[1]
    dol = yumusak((-ic_ - 1.2) / 1.0) * yumusak((9 + ic_) / 5.0) * yumusak((6.6 - s) / 1.6) * yumusak((s + 24) / 4); h = np.where(dol > .01, np.maximum(h, dol * 3.6), h)   # sur arkasındaki dolgu
    return np.where(cokuz(x, z, ONYOL) < -.5, np.minimum(h, -.12), h)
z1 = sf(zemin); _r = akrenk(yk_, None, .3, ot=('#8f8a52', '#b8a670'), tas='#b3a68f', uz=('#6d7a55', 300, 500), kayak=(.86, .2))
def renk(x, z, y, ny):
    c = _r(x, z, y, ny); c = karis(c, linr('#a8a294'), (cokuz(x, z, ONYOL) < .8) * 1.0); u = np.hypot(x, z); c = karis(c, linr('#b5afa4'), yumusak((y - 170 - 60 * fgur(x * .006, z * .006, 0, 5)) / 160) * .85); return karis(c, linr('#b9b2a4'), (cokuz(x, z, MEYDAN) < 1) * 1.0)
ARAZI = dict(cx=0, cz=-26, yari=95, R=3100, n=380, mal='cim', isik=80)
def prizma(B, P, x, z, kat, d=1.0, taban=None, nis=None, tohum=1):
    """Çokgen burç: P dıştan bakınca duvarların a→b köşeleri; kat [(y0, y1, malzeme)]; en üst kenar yıkık"""
    n = len(P); r = random.Random(tohum); K = [r.uniform(-.55, .35) for _ in range(n)]
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; a, b = (a[0] + x, a[1] + z), (b[0] + x, b[1] + z); M, L = cerceve(a, b); J = [K[i]] + [r.uniform(-.7, .4) for _ in range(3)] + [K[(i + 1) % n]]; X = np.linspace(0, L, 5); B.push(M)
        for j, (y0, y1, mt) in enumerate(kat):
            son = j == len(kat) - 1; f1 = (lambda q: y1 + float(np.interp(q, X, J))) if son else y1; O = [dict(o) for o in (nis or {}).get(i, [])] if son else []
            for o in O: o['x0'] += L / 2; o['x1'] += L / 2
            duvar(B, mt, L, y0, f1, O, adim=L / 4)
            for o in O: soge(B, TU, o, .22, esik=True); Kk = kenar(o); [B.face(T3, [(p, o['y0'], -.22), (q, o['y0'], -.22), (q, ust(o, q), -.22), (p, ust(o, p), -.22)], toward=V((p + q) / 2, o['y0'], 99)) for p, q in zip(Kk, Kk[1:])]; B.push(tr((o['x0'] + o['x1']) / 2, 0, 0)); B.pop()
            if son:
                ic = lambda q: (1 - q / L) * ia + q / L * ib; Mi = np.linalg.inv(M); ia, ib = [(Mi @ np.array([x + (c[0] - x) * (1 - d / math.hypot(c[0] - x, c[1] - z)), 0, z + (c[1] - z) * (1 - d / math.hypot(c[0] - x, c[1] - z)), 1]))[[0, 2]] for c in (a, b)]
                for p, q in zip(X, X[1:]): e, g = ic(p), ic(q); B.face(T2, [(p, f1(p), 0), (q, f1(q), 0), (e2 := (g[0], f1(q), g[1])), (e1 := (e[0], f1(p), e[1]))], toward=V(p, 999, 0)); B.face(mt, [(e[0], y1 - 1.3, e[1]), (g[0], y1 - 1.3, g[1]), e2, e1], toward=V(e[0], y1, -99))
        B.pop()
    B.face(T3, [(p[0] + x, kat[-1][1] - 1.2, p[1] + z) for p in P], toward=V(x, 999, z))
def kirpi(B, x, z, y, R, n, a0, a1, mt=TU):
    """Testere dişi tuğla kuşak"""
    for i in range(n): a = a0 + (a1 - a0) * i / n; B.box(mt, (x + R * cos(a), y, z + R * math.sin(a)), (.17, .13, .17), (0, pi / 4 - a, 0))
def disler(B, pts, mt, tohum, r=.3):
    q = random.Random(tohum)
    for x, y, z in pts: a, b, c = q.uniform(.6, 1.5) * r, q.uniform(.5, 1.1) * r, q.uniform(.6, 1.3) * r; B.box(mt, (x, y + b * .15, z), (a * 1.8, b * 1.8, c * 1.8), (q.uniform(-.2, .2), q.uniform(0, 3), q.uniform(-.2, .2)))
def sur():
    B = Builder(); f0 = lambda *_: 0.0; r = random.Random(7)
    # etek duvarı (gömlek): alçak, güney ucu yuvarlanır
    G = [q_(-5.6, 2.3), q_(-13, 2.9), q_(-19, 2.7), q_(-24.5, 1.3), q_(-27.5, -1.8), q_(-27.0, -5.6), q_(-23.0, -8.2)]; H = [6.0, 5.4, 4.6, 3.6, 2.9, 2.5, 1.8]
    for i in range(6): surd(B, z1, G[i + 1], G[i], 1.6, (H[i + 1], H[i]), [], False, 40 + i, T2, T3, 3, .28, (0, 0))
    # etek duvarının önündeki kesme taş yüz (kapıya kadar)
    M, L = cerceve(q_(-5.4, 2.35), q_(-20, 2.95)) if False else cerceve(q_(-19, 2.78), q_(-5.4, 2.4)); B.push(M @ tr(0, 0, .16)); duvar(B, TS, L, -2, lambda p: 1.4 + 1.5 * p / L, adim=2.2); [B.face(TS, [(p, 1.4 + 1.5 * p / L, 0), (p + L / 6, 1.4 + 1.5 * (p + L / 6) / L, 0), (p + L / 6, 1.4 + 1.5 * (p + L / 6) / L, -.4), (p, 1.4 + 1.5 * p / L, -.4)], toward=V(p, 999, 0)) for p in np.arange(6) * L / 6]; B.pop()
    # güneydeki üst duvar ve köşe burcu kalıntısı
    surd(B, z1, q_(-20.5), q_(-8.6), 1.8, (8.4, 10.6), [], False, 3, T2, T3, 3, .5, (0, 0)); surd(B, z1, q_(-20.3, -4.5), q_(-20.5, .02), 1.6, (5.2, 8.2), [], False, 9, T2, T3, 3, .5, (0, 0))
    # beşgen burç
    P5 = [q_(-4.5, -1.2), q_(-4.5, 1.2), q_(-6.7, 3.5), q_(-8.9, 1.2), q_(-8.9, -1.2)]; c = q_(-6.7); w = lambda s: dict(x0=s - .36, x1=s + .36, y0=8.2, y1=9.9, b='sivri', k=8)
    prizma(B, [(p[0] - c[0], p[1] - c[1]) for p in P5], *c, [(-3, 5.4, TS), (5.4, 13.0, AL)], .8, None, {1: [w(-.1)], 2: [w(-.1)], 3: [w(0)]}, 5)
    # ara duvar
    surd(B, z1, q_(-4.7), q_(1.6), 2.0, 11.2, [], False, 21, AL, T3, 3, .4, (0, 0)); M, L = cerceve(q_(1.6, .3), q_(-4.7, .3)) if False else cerceve(q_(.8, .3), q_(-4.4, .3)); B.push(M); duvar(B, TS, L, -2, 4.7, adim=2.2); B.face(TS, [(0, 4.7, 0), (L, 4.7, 0), (L, 4.7, -.4), (0, 4.7, -.4)], toward=V(1, 99, 0)); B.pop()
    # silindir burç
    x, z = q_(4.6, .7); R = 4.25; B.push(tr(x, 0, z)); B.lathe(TS, [(R + .35, -3), (R + .16, 4.9), (R, 4.98)], seg=56); B.lathe(AL, [(R, 4.98), (R - .06, 11.15)], seg=56); B.lathe(TU, [(R + .04, 11.15), (R + .04, 11.24), (R - .1, 11.24)], seg=56); B.lathe(TU, [(R - .1, 11.24), (R - .1, 11.44)], seg=56); B.lathe(TU, [(R - .1, 11.44), (R + .05, 11.44), (R + .05, 11.54), (R - .04, 11.54)], seg=56); B.lathe(AL, [(R - .04, 11.54), (R - .06, 12.4)], seg=56); B.lathe(T3, [(R - .06, 12.4), (R - 1.0, 12.4), (R - 1.0, 11.5), (0, 11.5)], seg=56); B.pop()
    kirpi(B, x, z, 11.34, R - .07, 116, 0, 2 * pi); disler(B, [(x + (R - .5) * cos(a), 12.4, z + (R - .5) * math.sin(a)) for a in [r.uniform(0, 6.28) for _ in range(46)]], T2, 4, .3)
    for a in (.55, 1.5, 2.35, 3.1): B.push(tr(x, 0, z) @ ry(-(a + math.atan2(N_[1], N_[0]) - 1.8) + pi / 2)); B.box('koyu', (0, 7.4, R - .1), (.14, .95, .2), skip='k'); B.box(TS, (0, 7.95, R - .03), (.7, .16, .16)); B.pop()
    # kapı duvarı: bugünkü tuğla kemerli geçit ve kuzeyindeki kör bölüm
    a, b = q_(17.4), q_(7.6); L = math.dist(a, b); m = L - 3.4; o = dict(x0=m - 1.55, x1=m + 1.55, y0=-.3, y1=4.1, b='sivri', k=16); M, _ = cerceve(a, b); J = [r.uniform(-.4, .3) for _ in range(9)]; f = lambda p: 10.1 + float(np.interp(p, np.linspace(0, L, 9), J))
    B.push(M); nisduv(B, T2, L, -3, f, 2.6, [o], som=TU, ustm=T3, uclar=True, adim=1.2, esik=False); B.push(tr(m, 0, 0)); kemer(B, TU, -1.55, 1.55, 2.35, 4.1, .5, -.1, 'sivri', .42); [B.box(TS, (s * 1.78, 1.0, -.1), (.46, 2.7, .5)) for s in (-1, 1)]; B.pop()
    B.box(T2, (m - 3.15, 1.55, .12), (2.6, 3.4, .5)); B.pop()
    levha(B, *q_(8.4, 6.2), math.atan2(*N_) if False else -.67, z1(*q_(8.4, 6.2)), 'EĞİRDİR KALESİ|Hükümet Meydanı'); return B
CP = [(-5.0, -2.2), (-5.4, 1.6), (-3.0, 5.0), (1.2, 5.5), (4.3, 2.6), (4.6, -1.8), (.6, -4.6), (-3.0, -4.4)]
def kaya():
    """Kuzeydeki çokgen burç, oturduğu ana kaya ve batı yamacının kaya yüzü"""
    B = Builder(); prizma(B, CP, *CK, [(1.5, 9.4, TS), (9.4, 17.0, T2)], 1.1, None, None, 12); r = random.Random(3)
    kayalik(B, KY, [(3.0, -17.4), (.4, -14.6), (-4.6, -13.4), (-10.2, -15.0), (-14.6, -20.6), (-15.6, -28.0), (-11, -34), (-3, -31), (3.2, -26)], -2, lambda x, z: 4.0 + 3.6 * float(yumusak(np.array((-z - 13.5) / 8))), 5, 1.3, .5, .16, 2, tabaka=.9)
    x, z = CK; B.push(tr(x - 1, 16.0, z)); [B.cyl('demir', (s * 2.2, .9, .4), .05, 2.4, 8) for s in (-1, 1)]; B.pop(); bayrak(B, x + .5, 15.8, z - 1.2, 7.5, 3.0, .6)
    # batı yamacının kaya yüzü: tepenin kenarını izleyen, girintili çıkıntılı örtü
    E = [(-9, -31.0), (-15.2, -31.6), (-21.2, -42), (-20.2, -50), (-10.2, -66), (-1.2, -84), (2.9, -99), (9, -101.5)]; Q = []
    for (a, b), (c, e) in zip(E, E[1:]):
        n = max(2, int(math.hypot(c - a, e - b) / 1.1)); Q += [(a + (c - a) * i / n, b + (e - b) * i / n, (e - b), -(c - a)) for i in range(n)]
    P = np.array(Q); N2 = P[:, 2:] / np.hypot(P[:, 2], P[:, 3])[:, None]; N2 = np.array([N2[max(0, i - 4):i + 5].mean(0) for i in range(len(N2))]); K_ = 13; G_ = {}
    for i, (x, z, _, _) in enumerate(P):
        for k in range(K_):
            t = k / (K_ - 1); w_ = 5.2 * (1 - t) ** 1.1 + .75; o = w_ + (1.9 * float(fgur(np.array(i * .22), np.array(t * 3.4), 0, 21)) + 1.1 * float(fgur(np.array(i * .7), np.array(t * 9), 0, 22))) * min(1, 5 * (1 - t) + .2); o = o if k < K_ - 1 else -.8; q = (x + N2[i][0] * o, z + N2[i][1] * o)
            G_[i, k] = V(q[0], z1(x - N2[i][0] * 1.2, z - N2[i][1] * 1.2) * t ** .8 + .3 * t - .7 * (1 - t) if k < K_ - 1 else z1(x - N2[i][0] * .8, z - N2[i][1] * .8) - .15, q[1])
    for i in range(len(P) - 1):
        for k in range(K_ - 1): A4 = [G_[i, k], G_[i + 1, k], G_[i + 1, k + 1], G_[i, k + 1]]; m4 = sum(A4) / 4; B.face(KX, A4, [((i + a) * .32, (k + b) * .31) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))], toward=V(m4[0] + N2[i][0] * 9, m4[1] + 6, m4[2] + N2[i][1] * 9))
    for i in range(130):   # batı ve kuzey yamacında çıkan kayalar
        p, q = r.uniform(-32, 40), r.uniform(-112, -22); d = float(cokuz(np.array(p), np.array(q), T))
        if not -1.0 < d < (4.5 if p < 6 else 11) or float(yk_(np.array(p), np.array(q))) < 2.6 or (p > -9 and q > -30): continue
        e = r.uniform(.7, 2.1); yt = min(z1(p + e * cos(t), q + e * math.sin(t)) for t in np.arange(8) * pi / 4) - .1; kayac(B, KY, p, yt, q, e, z1(p, q) - yt + e * r.uniform(.45, .8), i, 9)
    return B
def ic():
    """Surun arkasındaki ikinci kalın duvar: üst üste tuğla kemerler, kiriş delikleri, merdiven; türbe"""
    B = Builder(); a, b = q_(-16.5, -8.8), q_(6.6, -8.8); L = math.dist(a, b); r = random.Random(8); J = [r.uniform(-1.4, .9) for _ in range(12)]; f = lambda p: 7.6 + float(np.interp(p, np.linspace(0, L, 12), J)) + 1.2 * p / L
    O = [dict(x0=c - 1.25, x1=c + 1.25, y0=.0, y1=3.0, b='sivri', k=12, kor=1.1) for c in (4.0, 8.2, 12.4, 16.6, 20.8)] + [dict(x0=c - .8, x1=c + .8, y0=4.1, y1=5.9, b='sivri', k=10, kor=.7) for c in (8.2, 12.4, 16.6, 20.8)]
    M, _ = cerceve(a, b); B.push(M); nisduv(B, T2, L, -2, f, 2.4, O, som=TU, ustm=T3, adim=1.0); [kemer(B, TU, o['x0'], o['x1'], o['y1'] - (1.35 if o['y0'] < 1 else .9), o['y1'], .14, .02, 'sivri', .3) for o in O]; [B.box('koyu', (p, 3.65, .02), (.2, .2, .03), skip='k') for p in np.arange(1.2, L - .5, 1.05)]; B.pop()
    for k in range(17): p = q_(-16.6 - .0, -9.9); B.push(M); B.box(T2, (-.2 - .32 * k, (4.9 - .29 * k) / 2 - .5, -1.2), (.34, 4.9 - .29 * k + 1, 2.0)); B.pop()
    # sekizgen türbe
    x, z = 22.5, -36.0 + 0; x, z = 27.0, -24.0; y = z1(x, z); B.push(tr(x, y, z) @ ry(.4)); R = 2.5; g = [(R * cos(pi / 8 + i * pi / 4), R * math.sin(pi / 8 + i * pi / 4)) for i in range(8)][::-1]
    for i in range(8):
        M, L = cerceve(g[i], g[(i + 1) % 8]); B.push(M); o = dict(x0=L / 2 - .32, x1=L / 2 + .32, y0=1.1, y1=2.2, b='sivri', k=8) if i % 2 else dict(x0=L / 2 - .5, x1=L / 2 + .5, y0=.1, y1=2.1, b='kemer', k=10) if i == 2 else None
        duvar(B, TS, L, -1.5, 3.3, [o] if o else [], adim=9)
        if o: soge(B, TS, o, .3, esik=True); B.box('koyuahsap', (L / 2, (o['y0'] + o['y1']) / 2, -.3), (o['x1'] - o['x0'] + .1, o['y1'] - o['y0'] + .1, .05))
        B.box(TS, (L / 2, 3.36, .04), (L + .14, .16, .3)); B.pop()
    B.lathe('kursun', [(2.72, 3.42), (0, 5.5)], seg=8, a0=pi / 8, a1=2 * pi + pi / 8); B.lathe('altin', [(.07, 5.45), (.09, 5.7), (.03, 5.8), (0, 6.1)], seg=10); B.pop()
    return B
def tepe():
    """Tepeye tırmanan batı duvarı, üst surun kalıntıları, düzlük"""
    B = Builder(); W = [(-8.6, -29.0), (-14.2, -31.4), (-17.6, -37), (-20.4, -44), (-18.6, -51.5), (-12.6, -61), (-7.4, -69.6), (-2.2, -78), (1.4, -88), (3.4, -98)]; H = [3.6, 2.6, 2.0, 2.4, 1.6, 2.2, 3.4, 3.8, 3.0, 1.6]; r = random.Random(2)
    yw = lambda x, z: z1(x + 1.4, z)
    for i in range(9): surd(B, yw, W[i + 1], W[i], 1.7, (H[i + 1], H[i]), [], False, 60 + i, T2, T3, 7, .55)
    for i in range(1, 9): burcd(B, yw, *W[i], 1.05, min(H[i], 2.4), 'yuvarlak', 0, T2, T3, 7, False, i)
    for a, b, h in (((21.5, -61.5), (28.6, -72.6), (3.4, 2.2)), ((14, -98), (4.5, -98.6), (1.2, 2.2)), ((29.8, -79), (24, -89), (1.0, 1.4))): surd(B, z1, a, b, 1.8, h, [], False, int(a[0]), T2, T3, 2.5, .5)
    for k in range(9): B.push(cerceve((21.5, -61.5), (28.6, -72.6), z1(24, -66))[0]); B.box(T2, (3 + .36 * k, .1 * k - .4, .55), (.38, .2 * k + 1.2, 1.05)); B.pop()
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if cokuz(np.array(a), np.array(b), T) < -3 and float(yk_(np.array(a), np.array(b))) > .8 else None)(q.uniform(-20, 32), q.uniform(-98, -30)), 60, 5, (T2, TS), .2)
    bank(B, 2.4, -46.6, 2.3, z1(2.4, -46.6)); bank(B, 27.5, -80, -1.9, z1(27.5, -80)); return B
def meydan():
    B = Builder(); D = boya('#c3bdb0', 'doseme'); y = .05; yatay(B, D, MEYDAN, y); yatay(B, boya('#e8dfd2', 'cakil'), ONYOL, .02); n = len(MEYDAN)
    for i in range(n): a, b = MEYDAN[i], MEYDAN[(i + 1) % n]; M, L = cerceve(a, b); B.push(M); B.box('kesme', (L / 2, .02, 0), (L + .2, .14, .24)); B.pop()
    for x, z, w in ((-30, 34, -.9), (-24, 44, -.9), (-6, 38, 2.2), (-36, 58, .7), (-12, 66, 2.4)): bank(B, x, z, w, y)
    for x, z in ((-40, 32), (-22, 22), (-4, 30), (6, 50), (-10, 74), (-36, 70), (-26, 52)): B.lathe('demir', [(.16, 0), (.12, .3), (.06, .4), (.05, 4.4), (.12, 4.5), (0, 4.55)], (x, y, z), 10); B.lathe('beyaz', [(.1, 4.5), (.2, 4.7), (.17, 4.95), (0, 5.0)], (x, y, z), 12)
    for x, z in ((-18, 34), (-30, 48), (-14, 56), (-26, 66)): B.box('kesme', (x, .3, z), (2.6, .5, 2.6)); B.box('toprak', (x, .5, z), (2.2, .16, 2.2))
    return B
BINA = [(-85.6,-15.2,.53,38,13,4),(69.5,-130.5,.75,20,16,0),(-98.2,32.7,2.13,31,15,4),(-57.6,-47.8,.51,28,16,3),(-34.6,-76.1,-.55,24,18,3),(-24.5,-97.7,-2.14,13,12,3),(-8.3,-112,.31,16,11,3),(106.6,-55.7,-2.12,18,10,2),(91.6,-17.2,-2.13,40,14,2),(71.2,21.2,2.58,15,10,2),(88.5,-170.7,-2.72,16,13,2),(103.2,-179.8,.24,13,8,2),(72.7,-150,.74,15,10,2),(47.5,-141.3,.39,10,8,2),(34.6,-133.8,-2.96,13,8,2),(16.7,-133.4,-3.04,8,8,2),(145,-143,.37,11,9,2),(132.8,-137.5,-1.15,11,9,2),(123.2,-134,2.01,13,11,2),(93.9,-92.7,.83,15,8,2),(104.2,-100.2,-.73,10,5,2),(126.8,-116.8,2.05,11,8,2),(146,-127.4,-2.6,11,9,2),(43.1,-47,-2.1,11,8,-1),(66,-38,-.6,14,8,2),(75.6,-60.1,-.6,14,9,2),(-117.9,-3.7,-1.05,12,10,3),(-126,1.2,-1.04,12,10,3),(-134.2,6.2,-1.03,12,9,4),(-142.2,11.1,-1.03,12,9,3),(-150.3,16.1,-1.02,12,10,3),(-111.8,6.9,-1.02,12,10,3),(-120,11.8,2.1,12,9,4),(-128,16.6,-1.04,12,9,3),(-136,21.5,2.11,12,9,3),(-129.4,46.9,-2.59,12,11,4),(-111.8,42.8,-2.6,12,5,2),(-122.4,61.5,2.13,12,9,3),(-115.2,57.1,2.13,12,8,4),(-106.3,51.9,.53,13,12,3),(-122.9,84.8,2.12,12,11,3),(-114,79.3,-1.02,12,10,3),(-108,89.1,2.12,11,10,4),(-116.8,94.6,2.12,11,10,3),(-102.4,72.3,-1.02,12,10,3),(-96.3,84.2,-2.59,8,8,2),(-98.3,103.5,2.13,16,11,3),(-107.6,109.2,2.13,16,11,4),(-79.9,94.2,-1.02,13,10,3),(-88.7,99.5,2.12,13,10,3),(-49.4,68,.55,12,12,3),(-55.4,86,-1.03,13,10,4),(-64.5,91,-1.02,14,10,3),(-71.5,77.8,-1.02,12,10,3),(-76.1,62.6,.54,18,11,4),(-62,50,.53,17,11,3),(-139.5,126.3,-2.6,40,26,2),(-166,111,.56,15,11,3),(-178,90.6,2.06,23,8,3),(-162,85.6,-2.58,13,13,4),(-152.3,79.6,2.14,13,9,3),(-144,74.5,2.14,13,10,3),(-135.3,69,2.14,13,10,4)]
def uzak():
    U = Builder(); suduzlem(U, -1.0); r = random.Random(5); g = lambda a, b: z1(a, b); KM = ('siva', 'krem', 'beyaz', boya('#d9c7a6', 'siva'), boya('#cfd3cf', 'siva'))
    for i, (x, z, w, a, b, k) in enumerate(BINA):
        if k == -1: continue
        if k == 0:   # Kale Camii (küçük, kiremit çatılı, tek minareli)
            evuzak(U, x, z, w, a, b, 2, 3.4, g(x, z), 'moloz', 'moloz', 3); minare(U, 'kesme', x + 9, z + 9, g(x + 9, z + 9), 22, 1.1); continue
        evuzak(U, x, z, w, a, b, k, 2.9, g(x, z), r.choice(('moloz', 'siva', 'krem')), r.choice(KM), i, cati=1.7)
    K = [(q[0], q[1]) for q in BINA]
    for i in range(900):   # yarımadanın kalan evleri ve ana karadaki kent (temsilî)
        if i % 3 == 0: t = r.uniform(.2, 1); x, z = 95 + 480 * t + r.gauss(0, 18), -110 - 340 * t + r.gauss(0, 34)
        else: x, z = -190 - abs(r.gauss(0, 260)), r.uniform(-10, 700)
        d = float(cokuz(np.array(x), np.array(z), KIYI)); y = g(x, z)
        if d > -11 or y > 95 or any(abs(x - p) < 14 and abs(z - q) < 14 for p, q in K) or float(yk_(np.array(x), np.array(z))) < 6: continue
        K.append((x, z)); evuzak(U, x, z, r.choice((.6, 2.1)) + r.uniform(-.1, .1), r.uniform(9, 13), r.uniform(8, 11), r.choice((2, 2, 3)) if i % 3 == 0 else r.choice((3, 3, 4, 5)), 2.9, y, r.choice(('moloz', 'siva')), r.choice(KM), i, cati=1.7)
    [tekne(U, *q) for q in ((150, -40, .6, -1.0, 7, '#2f6f8f', False, True), (170, -20, 1.4, -1.0, 6, '#a63a2f'), (240, 60, 2.2, -1.0, 7, '#3f7d53', False, True), (-90, -140, .2, -1.0, 6, '#d9b23a'))]
    return U
def model(): return {'sur': sur(), 'kaya': kaya(), 'ic': ic(), 'tepe': tepe(), 'meydan': meydan(), 'uzak-kent': uzak()}
def serp(r):
    L = [(k, x, z, h, .95) for k, x, z, h in ((10, 4, -74, 9), (10, 12, -84, 10), (3, 18, -78, 9), (14, 22, -52, 7), (10, 26, -58, 9), (3, 6, -66, 8), (7, 20, -48, 2.2), (7, -1, -60, 1.7), (12, 44, 24, 9), (5, 36, 30, 8.5), (12, 31, 38, 8), (7, 9, 5.5, 1.8), (7, -9, -9.6, 1.6), (12, -18, 34, 6.5), (12, -30, 48, 6), (5, -14, 56, 6.5), (12, -26, 66, 6), (12, 44, -14, 7), (5, 50, -34, 7.5))]
    for _ in range(1500):
        x, z = r.uniform(-30, 55), r.uniform(-108, 12); d = float(yk_(np.array(x), np.array(z)))
        if d < .3 or icinde(x, z, MEYDAN) or (-24 < (s := (x - A0[0]) * U_[0] + (z - A0[1]) * U_[1]) < 24 and -12 < (x - A0[0]) * N_[0] + (z - A0[1]) * N_[1] < 4) or math.hypot(x - 27, z + 24) < 3.6 or math.hypot(x - CK[0], z - CK[1]) < 11 or abs(float(cokuz(np.array(x), np.array(z), T)) + .5) < 1.8: continue
        L.append((r.choice(('kuruot', 'ot', 'ot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    for _ in range(1500):
        x, z = r.uniform(-1700, 560), r.uniform(-460, 1900); y = z1(x, z); d = float(cokuz(np.array(x), np.array(z), KIYI))
        if d > -9 or (-60 < x < 60 and -115 < z < 95) or y > 420 or any(abs(x - q[0]) < q[3] * .5 + 5 and abs(z - q[1]) < q[3] * .5 + 5 for q in BINA): continue
        L.append((r.choice((12, 5, 8, 10)) if y < 40 else r.choice((10, 1, 11, 10)), x, z, r.uniform(6, 11), .88))
    return L
DURAK = [('meydan', -21, 0, 17), ('gomlek', 16.5, 0, 14), ('besgen', 9.5, 0, 6.5), ('silindir', 2.5, 0, -1.5), ('kapi', 2.6, 0, -11.2), ('ic', 14.5, z1(14.5, -21.5), -21.5), ('turbe', 24.4, z1(24.4, -28.2), -28.2), ('duvar', 20.5, z1(20.5, -66.5), -66.5), ('tepe', 1.5, z1(1.5, -49.5), -49.5), ('burc', -7, z1(-7, -35.5), -35.5)]
