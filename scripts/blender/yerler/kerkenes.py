"""Kerkenes Dağı (Yozgat): MÖ 7.–6. yüzyıl kenti. Kapadokya Kapısı (eğimli taş kaplama, kuleler), Saray Yapı Grubu'nun anıtsal girişi, kabul salonu, yanık ev temelleri, su havuzu, manyetik tarama alanı.
Kaynak: docs/KERKENES.md, https://kerkenesarchive.metu.edu.tr/kerk1/12propub/kerknews/2010/Turkce/kn12s1011.html. Uzaklıklar kısaltılmıştır; ölçüler, duvar yükseklikleri, idollerin biçimi ve manyetik harita çizimi temsilîdir. Kentin dışı = +z."""
from yer_kit import *
gy.TILE['img:manyetik'] = 1.0; gy.MATS['img:manyetik'] = ('#808080', .8, 0); T = boya('#a59c8e', 'moloz'); G_ = boya('#b3a996', 'kesme'); YK, YZ = boya('#5c5046', 'toprak'), boya('#9a8468', 'toprak'); BAS = (3, 0, 62, .08)
SINIR = [(-22, 66), (24, 66), (34, 30), (9, 19), (9, 4), (62, 2), (66, -52), (48, -112), (-40, -114), (-104, -84), (-104, -40), (-52, 0), (-9, 4), (-9, 19), (-26, 30)]
ISIK = {'kapi': (2560, 36), 'saray': (2560, 30), 'kent': (2048, 22)}; GUNES = ((.48, .6, .62), 3.0, (1, .92, .8)); TAVAN = 160; ADIM = .22
GOL = (46, -34); GY = -1.5
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z + 40); k = np.hypot((x + 88) / 1.15, z + 62); h = .5 * fgur(x * .03, z * .03, 0, 3) + .12 * fgur(x * .14, z * .14, 0, 4) + 19 * np.exp(-(k / 27) ** 2) + 1.5 * np.exp(-(k / 7) ** 2) * fgur(x * .3, z * .3, 0, 2); d = np.hypot(x, np.maximum(0, np.abs(z - 16) - 14)); h = h * (.25 + .75 * yumusak((d - 9) / 14)); dis = yumusak((z - 24) / 60); h = h - 9 * dis - .05 * np.clip(z - 80, 0, 200); q = np.hypot(x - GOL[0], (z - GOL[1]) * 1.2); h = h - 3.1 * yumusak((15 - q) / 8)
    s = yumusak((-z - 22) / 14) * yumusak((34 - np.abs(x)) / 10) * yumusak((z + 116) / 12); h = h * (1 - .8 * s) + 1.5 * s * yumusak((-z - 30) / 16); dag = yumusak((r - 130) / 380); return h + dag * (20 * fgur(x * .006, z * .006, 0, 5) - 14) + yumusak((r - 480) / 900) * (-60 + 70 * fgur(x * .002, z * .002, 0, 6))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
YOL = [([(10, 84), (3, 62), (0, 40), (0, 26), (0, 6), (1, -8), (0, -26), (0, -32)], 3.2), ([(0, -32), (0, -46), (0, -58)], 3.0), ([(0, -58), (-2, -66), (0, -74)], 2.4), ([(1, -8), (18, -10), (30, -14), (34, -20)], 1.6), ([(1, -8), (-18, -12), (-32, -22), (-46, -34), (-60, -44), (-74, -54), (-85, -60)], 1.6), ([(-18, -12), (-21.5, -16), (-21.5, -21)], 1.4), ([(0, -58), (16, -60), (24, -66)], 1.4)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny): n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); m = .5 + .5 * fgur(x * .3, z * .3, 0, 8); g = karis(linr('#a6954f'), linr('#7f8a48'), n); g = karis(g, linr('#9b8d74'), yumusak((.9 - ny) / .16) * .85 + .15 * (m > .8)); g = karis(g, linr('#6f7f42'), yumusak((20 - np.hypot(x - GOL[0], z - GOL[1])) / 7) * .7); return karis(g, linr('#b6a27c'), yumusak((1 + .6 * n - yolu(x, z)) / .9) * .85)
ARAZI = dict(cx=0, cz=-20, yari=104, R=2400, n=300, mal='cim', isik=100)
def glacis(B, a, b, h=2.4, uz=1.7, yf=None, mat=None):
    """Duvar dibinde eğimli taş kaplama: a→b duvar çizgisi, dışa (+z yerel) uz kadar iner"""
    M, L = cerceve(a, b); n = max(1, int(L / 1.6)); B.push(M); yf = yf or z1; y = lambda q, d: yf(*(M @ V(q, 0, d, 1))[[0, 2]])
    for i in range(n): p, q = L * i / n, L * (i + 1) / n; B.face(mat or G_, [(p, y(p, uz) - .1, uz), (q, y(q, uz) - .1, uz), (q, y(q, 0) + h, .02), (p, y(p, 0) + h, .02)], [(p, 0), (q, 0), (q, h * 1.25), (p, h * 1.25)], toward=V((p + q) / 2, y(p, 0) + 9, 99))
    for q, s in ((0, -1), (L, 1)): B.face(mat or G_, [(q, y(q, uz) - .1, uz), (q, y(q, 0) - .4, 0), (q, y(q, 0) + h, .02)], toward=V(q + s * 99, 0, 0))
    B.pop()
def kitle(B, P, h, yf=None, tohum=0, dip=2, gl=(), ghu=(2.4, 1.7), mat=None):
    """Dolu taş kütle (kule, platform): köşeler dışarısı solda kalacak sırada; gl: eğimli kaplama yapılacak kenarlar"""
    yf = yf or z1; r = random.Random(tohum); n = len(P); H = [yf(*p) + h * r.uniform(.86, 1.08) for p in P]; c = np.mean(P, 0); cy = float(np.mean(H)) + .1
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; M, L = cerceve(a, b); m = max(1, int(L / 1.8)); J = [H[i]] + [H[i] + (H[(i + 1) % n] - H[i]) * k / m + r.uniform(-.3, .3) for k in range(1, m)] + [H[(i + 1) % n]]; X = [L * k / m for k in range(m + 1)]; B.push(M); g0 = min(yf(*a), yf(*b)) - dip; duvar(B, mat or T, L, g0, lambda q: float(np.interp(q, X, J)), [], adim=L / m); B.pop()
        for k in range(m): p, q = [tuple((M @ V(X[e], 0, 0, 1))[[0, 2]]) for e in (k, k + 1)]; B.face(mat or T, [(p[0], J[k], p[1]), (q[0], J[k + 1], q[1]), (c[0], cy, c[1])], toward=V(c[0], 999, c[1]))
        if i in gl: glacis(B, a, b, *ghu, yf)
        if i in gl and (i + 1) % n in gl:   # iki eğik kaplamanın köşesi: aradaki çentiği kapatır
            N1, N2 = [cerceve(p, q)[0][:3, 2] for p, q in ((a, b), (b, P[(i + 2) % n]))]; hh, uz = ghu; O_ = lambda v: (b[0] + v[0] * uz, yf(b[0] + v[0] * uz, b[1] + v[2] * uz) - .1, b[1] + v[2] * uz); orta = O_((N1 + N2) / (1 + float(N1 @ N2))); tepe = (b[0], yf(*b) + hh, b[1])
            for u, N_ in ((O_(N1), N1), (O_(N2), N2)): e = math.dist(u, orta); B.face(mat or G_, [u, orta, tepe], [(0, 0), (e, 0), (0, hh * 1.25)], toward=V(*(np.array(tepe) + N_ * 99)))
def idol(B, x, z, yaw, y, h=1.6):
    """Yarı ikonik taş idol: yuvarlak başlı levha, iki yanda bukle"""
    B.push(yercer(x, z, yaw, y)); M_ = boya('#c4b8a2', 'kumtasi'); B.box(M_, (0, .12, 0), (1.0, .24, .7)); w = .3; K = [(w * cos(a), h - .34 + .34 * math.sin(a)) for a in np.linspace(0, pi, 13)]; kesit(B, M_, [(-w, .2), (w, .2)] + K, -.12, .12)
    for s in (-1, 1): B.tube(M_, [(s * (.3 + (.2 - .012 * i) * cos(i * .42) * 1.0), h - .62 + (.2 - .012 * i) * math.sin(i * .42), .03) for i in range(16)], .045, 6)
    B.lathe(M_, [(.2, 0), (.2, .05), (.13, .07), (.13, .03), (0, .04)], (0, h - .36, .12), 20, (pi / 2, 0, 0)); [B.box(M_, (0, .5 + .16 * i, .135), (.42, .05, .04)) for i in range(4)]; B.pop()
def kapi_():
    B = Builder(); r = random.Random(3); yatay(B, G_, [(-3.2, 4), (3.2, 4), (3.2, 27), (-3.2, 27)], z1(0, 15) + .02) if False else serit(B, G_, lambda t: (0, 28 - 25 * t), 0, 1, 24, 6.6, lambda x, z: z1(x, z) + .035)
    for s in (-1, 1):
        f = lambda P: P if s > 0 else [(-x, z) for x, z in reversed(P)]; e = lambda k, n: k if s > 0 else (n - 2 - k) % n
        kitle(B, f([(3.3, 20), (3.3, 29), (12.5, 30), (13.5, 20)]), 6.2, None, 4 + s, 2, [e(0, 4), e(1, 4), e(2, 4)], (2.6, 1.6) if False else (2.6, .9)); kitle(B, f([(3.3, 4.5), (3.3, 12.5), (10.5, 12.5), (11, 4.5)]), 4.6, None, 8 + s, 2, [e(0, 4)], (1.8, .6)); kitle(B, f([(7.6, 12.4), (7.6, 20.1), (13, 20.1), (13, 12.4)]), 5.0, None, 12 + s, 2, [e(0, 4)], (2.0, .8))
        Q = [(13.2, 24.5), (30, 27.5), (48, 25), (66, 30), (84, 27)]
        for i, (a, b) in enumerate(zip(Q, Q[1:])):
            a, b = (a, b) if s > 0 else ((-b[0], b[1]), (-a[0], a[1])); surd(B, z1, a, b, 5.0, (4.4, 3.8) if i < 2 else 3.0, [], False, 20 + i + 5 * s, T, T, 3, .55); glacis(B, a, b, 2.0, 1.6); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if i < 3: kitle(B, [(m[0] - 3.4, m[1]), (m[0] - 3, m[1] + 4.4), (m[0] + 3, m[1] + 4.4), (m[0] + 3.4, m[1])], 4.6, None, 40 + i, 3, [0, 1, 2], (2.0, 1.2))
        x, z = s * 6.0, 17.6; B.box(YK, (s * 3.7, z1(3, 12) + .3, 12.1), (.5, .7, .5)); B.lathe(YK, [(.24, 0), (.2, 1.1), (0, 1.15)], (s * 3.75, z1(3, 12.6) - .1, 12.8), 10)
        for i in range(34): a = s * r.uniform(8, 80); b = r.uniform(30, 40) + (4 if abs(a) < 14 else 0); q = r.uniform(.25, .75); kayac(B, T, a, z1(a, b) - .15, b, q, q * 1.1, i + 60 * (s > 0), 6)
    idol(B, -5.9, 14.2, .75, z1(-5.9, 14.2) - .02, 1.7); y = z1(5.9, 14.2); B.box(boya('#a7a19a', 'andezit'), (5.9, y + 1.0, 14.4), (.8, 2.1, .45), (0, -.7, .03)); B.box(G_, (5.9, y + .1, 14.4), (1.3, .24, .9), (0, -.7, 0)); return B
def saray():
    B = Builder(); r = random.Random(9); serit(B, G_, lambda t: (0, -27 - 27 * t), 0, 1, 26, 9.0, lambda x, z: z1(x, z) + .035)
    for s in (-1, 1):
        f = lambda P: P if s > 0 else [(-x, z) for x, z in reversed(P)]; e = lambda k, n: k if s > 0 else (n - 2 - k) % n
        kitle(B, f([(5.2, -46), (5.2, -29), (17, -28), (17.5, -46)]), 3.6, None, 60 + s, 2, [e(0, 4), e(1, 4)], (2.3, 1.1)); [B.lathe(boya('#b9b1a2', 'kumtasi'), [(.62, -.2), (.62, .22), (.5, .3), (0, .3)], (s * 3.4, z1(s * 3.4, z), z), 20) for z in (-47.5, -51.5)]; B.lathe(YK, [(.32, .3), (.27, 1.5), (0, 1.6)], (s * 3.4, z1(s * 3.4, -47.5), -47.5), 12)
        surd(B, z1, (17, -30), (34, -32), 1.6, 1.7, [], False, 70, T, T, 1, .5) if s > 0 else surd(B, z1, (-34, -32), (-17, -30), 1.6, 1.7, [], False, 71, T, T, 1, .5); surd(B, z1, (34, -32), (36, -108), 1.6, 1.5, [], False, 72, T, T, 1, .5) if s > 0 else surd(B, z1, (-36, -108), (-34, -32), 1.6, 1.5, [], False, 73, T, T, 1, .5)
    surd(B, z1, (36, -108), (-36, -108), 1.6, 1.5, [], False, 74, T, T, 1, .5); idol(B, 4.0, -26.6, -.1, z1(4, -26.6), 1.5); B.box(boya('#a7a19a', 'andezit'), (-4, z1(-4, -26.6) + .75, -26.6), (.7, 1.6, .4), (0, .1, -.04))
    # kesme taş yapı (Ashlar Building)
    x, z = -17, -64; y = max(z1(x + a, z + b) for a in (-8, 0, 8) for b in (-6, 0, 6)) + .06; yatay(B, G_, [(x - 8, z - 6), (x + 8, z - 6), (x + 8, z + 6), (x - 8, z + 6)], y); f = lambda *_: y
    for a, b, h in (((-8, 6), (-1.4, 6), 1.3), ((1.4, 6), (8, 6), .9), ((8, 6), (8, -6), 1.5), ((8, -6), (-8, -6), 1.9), ((-8, -6), (-8, 6), 1.2), ((-7.6, 0), (-2, 0), .8), ((2, 0), (7.6, 0), .7)): iritas(B, G_, (x + a[0], z + a[1]), (x + b[0], z + b[1]), h, .9, int(h * 90 + a[0]), y, 3, 1.2, .3)
    # kabul salonu: iki sıra taş kaide, yanmış ahşap direk dipleri; bir bölümü ahşapla canlandırılmış
    x, z = 0, -90; W, D = 17, 25; y = max(z1(x + a, z + b) for a in (-8, 0, 8) for b in (-12, 0, 12)) + .06; f = lambda *_: y; B.box('toprak', (x, y - .6, z), (W + .4, 1.18, D + .4)); yatay(B, YZ, [(x - W / 2, z - D / 2), (x + W / 2, z - D / 2), (x + W / 2, z + D / 2), (x - W / 2, z + D / 2)], y + .02)
    for a, b, h in (((-W / 2, D / 2), (-1.8, D / 2), 1.0), ((1.8, D / 2), (W / 2, D / 2), .8), ((W / 2, D / 2), (W / 2, -D / 2), 1.1), ((W / 2, -D / 2), (-W / 2, -D / 2), 1.4), ((-W / 2, -D / 2), (-W / 2, D / 2), 1.0)): surd(B, f, (x + a[0], z + a[1]), (x + b[0], z + b[1]), .9, h, [], False, int(h * 70), T, T, .8, .3)
    for i in range(6):
        for s in (-1, 1):
            zz = z - 10 + i * 4; B.lathe(boya('#b9b1a2', 'kumtasi'), [(.72, 0), (.72, .2), (.6, .32), (.45, .36), (0, .36)], (x + s * 3.4, y, zz), 24)
            if i < 3: B.lathe('eski-ahsap', [(.33, .36), (.29, 5.4)], (x + s * 3.4, y, zz), 14); B.box('eski-ahsap', (x + s * 3.4, y + 5.55, zz), (1.4, .3, .4))
            elif (i + s) % 3: B.lathe(YK, [(.32, .36), (.26, .36 + .5 * i / 2), (0, .4 + .5 * i / 2)], (x + s * 3.4, y, zz), 12)
    [B.box('eski-ahsap', (x + s * 3.4, y + 5.86, z - 6), (.36, .34, 10.4)) for s in (-1, 1)]; [B.box('eski-ahsap', (x, y + 6.14, z - 10 + i * 1.35), (9.0, .22, .2)) for i in range(7)]
    for i in range(26): a = r.uniform(-32, 32); b = r.uniform(-104, -56); (abs(a) > 10 and abs(a + 17) > 10) and kayac(B, T, a, z1(a, b) - .12, b, r.uniform(.2, .5), None, i, 6)
    MYS.append(y); return B
MYS = []
def kent_():
    B = Builder(); [temel(B, z1, x, z, a, w, d, .9, bl, T, i, YZ if i % 2 else 'toprak', .8) for i, (x, z, a, w, d, bl) in enumerate(((-13, -14, .1, 9, 7, 1), (-15, 0, -.1, 8, 7, 1), (13, 0, .1, 9, 7, 1), (24, -4, .2, 8, 6, 1), (-26, -4, .15, 8, 7, 1), (14, -19, -.05, 8, 6, 1), (-38, -14, .3, 8, 7, 1), (-40, -46, .1, 9, 7, 1), (-58, -30, .4, 8, 7, 1), (-52, -62, 0, 9, 7, 2), (36, 0, -.2, 8, 7, 1), (52, -60, .1, 9, 7, 1), (56, -14, .2, 8, 7, 1), (44, -84, -.1, 9, 7, 1), (-66, -76, .2, 8, 7, 1)))]
    # kazı açması
    x, z = -27, -24.5; y = z1(x, z); yatay(B, YZ, [(x - 4, z - 3), (x + 4, z - 3), (x + 4, z + 3), (x - 4, z + 3)], max(z1(x + a, z + b) for a in (-4, 0, 4) for b in (-3, 0, 3)) + .03); [B.box('ahsap', (x + a * 4, z1(x + a * 4, z + b * 3) + .4, z + b * 3), (.06, .9, .06)) for a in (-1, 1) for b in (-1, 1)]; [B.tube('beyaz', [(x + a * 4, z1(x + a * 4, z + b * 3) + .75, z + b * 3), (x + c * 4, z1(x + c * 4, z + d * 3) + .75, z + d * 3)], .012, 4) for a, b, c, d in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1))]; iritas(B, T, (x - 3, z - 1.5), (x + 2, z - 1), .5, .6, 5, y, 1, .7, .2); [kup(B, x + a, z + b, y + .02, h, h * .45) for a, b, h in ((-2, 1, .5), (.4, .9, .35), (2.4, 1.6, .6))]; B.box('ahsap', (x + 5.6, y + .16, z + 1), (.7, .3, .5)); B.tube('ahsap', [(x + 5.2, y + .05, z - 1), (x + 6.4, y + 1.0, z - 1.4)], .022, 6)
    # manyetik tarama: ip ızgara, ölçüm çerçevesi, harita panosu
    x, z = 34, -21; [B.box('ahsap', (x - 8 + 4 * i, z1(x - 8 + 4 * i, z + s * 6 - 2) + .25, z - 2 + s * 6), (.05, .6, .05)) for i in range(5) for s in (-1, 1)]; [B.tube(boya('#d9c23a', 'bez'), [(x - 8 + 4 * i, z1(x - 8 + 4 * i, z + s * 6 - 2) + .1, z - 2 + s * 6) for s in np.linspace(-1, 1, 5)], .012, 4) for i in range(5)] if False else None
    y = z1(27.6, -13.6); B.push(yercer(27.6, -17.4, .0, z1(27.6, -17.4))); [B.box('demir', (s * 1.25, .95, 0), (.08, 1.9, .08)) for s in (-1, 1)]; B.box('ahsap', (0, 1.65, .02), (2.9, 2.06, .08)); B.face('img:manyetik', [(-1.4, .68, .07), (1.4, .68, .07), (1.4, 2.62, .07), (-1.4, 2.62, .07)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 1, 9)); B.pop()
    B.push(yercer(31.4, -17.0, .6, z1(31.4, -17))); [B.lathe('beyaz', [(0, .2), (.035, .2), (.035, 1.25), (0, 1.25)], (s * .5, 0, 0), 10) for s in (-1, 1)]; B.tube('demir', [(-.5, 1.0, 0), (.5, 1.0, 0)], .02, 6); B.box('sari', (0, 1.06, .02), (.26, .2, .12)); [B.tube('demir', [(s * .5, .22, 0), (s * .5, .0, .0)], .012, 5) for s in (-1, 1)]; B.pop()
    n = 40; yatay(B, 'su', [(GOL[0] + 13.5 * cos(a), GOL[1] + 11.2 * math.sin(a)) for a in np.linspace(0, 2 * pi, n + 1)[:-1]], GY)
    for i, (p, w) in enumerate(EG): i not in (1,) and [yolser(B, z1, q, w, boya('#b9a684', 'kum'), .055 - .007 * i, 5) for q in ((p,) if i else ([n for n in p if n[1] > 27], [n for n in p if -27 < n[1] < 4]))]   # taş döşeli geçitlerin üstünden toprak yol geçmez
    r = random.Random(12); [kayac(B, 'kayalik', -88 + q * cos(a), z1(-88 + q * cos(a), -62 + q * math.sin(a)) - .5, -62 + q * math.sin(a), r.uniform(.8, 2.4), None, i, 8) for i, (q, a) in enumerate([(r.uniform(7, 22), r.uniform(0, 6.28)) for _ in range(26)]) if yolu(np.array(-88 + q * cos(a)), np.array(-62 + q * math.sin(a))) > 2.6]
    levha(B, 5.6, 46, .2, z1(5.6, 46), 'KERKENES|MÖ 7.–6. yüzyıl'); bank(B, -88, -57.6, 0, z1(-88, -57.6)); return B
def uzaksur():
    U = Builder(); P = [(84, 27), (150, 10), (230, -60), (270, -170), (230, -290), (120, -370), (-30, -390), (-170, -340), (-250, -230), (-250, -100), (-180, -10), (-84, 27)]; P = egri(P, 4); [surd(U, z1, tuple(b), tuple(a), 5, 3.4, [], False, i, T, T, 3, .6) for i, (a, b) in enumerate(zip(P, P[1:])) if i % 9 != 4]; r = random.Random(5)
    for i in range(90): a, R = r.uniform(0, 6.28), r.uniform(70, 230); x, z = R * cos(a), -140 + R * math.sin(a); (z < -122) and temel(U, z1, x, z, r.uniform(0, 3), r.uniform(7, 11), r.uniform(6, 8), .9, 1, T, i, None, .9)
    return U
def model(): return {'kapi': kapi_(), 'saray': saray(), 'kent': kent_(), 'uzak-sur': uzaksur()}
def serp(r):
    L = [(k, x, z, h, .92) for k, x, z, h in ((9, 62, -30, 9), (13, 33, -46, 7), (13, 60, -44, 8), (4, 40, -50, 6.5))]
    for _ in range(4200):
        x, z = r.uniform(-100, 78), r.uniform(-112, 70)
        if float(yolu(np.array(x), np.array(z))) < .25 or (abs(x) < 13 and 4 < z < 31) or (abs(x) < 17.5 and -47 < z < -27) or math.hypot(x - GOL[0], z - GOL[1]) < 14 or (abs(x) < 9 and -103 < z < -77) or (abs(x + 17) < 8 and abs(z + 64) < 6): continue
        t = r.random(); L.append((15 if t < .025 else r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.7, 1.3) if t < .025 else r.uniform(.2, .55), r.uniform(.85, 1.08)))
    for _ in range(60): a, R = r.uniform(0, 6.28), r.uniform(130, 420); L.append((r.choice((15, 15, 4, 10)), R * cos(a), R * math.sin(a), r.uniform(1.5, 5), .9))
    return L
BAS = (3, z1(3, 62), 62, .08)
DURAK = [('kapilar', 0, z1(0, 33), 33), ('idol', -3.6, z1(-3.6, 15.6), 15.6), ('kent', 0, z1(0, -4), -4), ('tarama', 27.6, z1(27.6, -14.2), -14.2), ('saray', 0, z1(0, -25), -25), ('salon', 0, z1(0, -88) + .1, -83), ('kazi', -21.6, z1(-21.6, -21), -21), ('yikim', -85.6, z1(-85.6, -60), -60)]
