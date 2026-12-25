"""Aydıntepe Yeraltı Şehri (Bayburt): tüfe oyulmuş galeriler, odalar, havuz, havalandırma bacaları.
Kaynak: aydintepe.bel.tr, tr.wikipedia.org/wiki/Aydıntepe_Yeraltı_Şehri. Galeri eni 1-1,5 m, yüksekliği 2-2,5 m, yüzeyden 2-2,5 m derinde. Galeri planı, oda sayısı ve dışarıdaki tepe temsilîdir. Kuzey = -z."""
from oyma_kit import *
YG, YU_ = -2.6, 4.72; KY, ZM = boya('#c6b78d', 'tuf'), boya('#a89a7c', 'toprak'); MD = boya('#cdbb93', 'moloz')
P_G = [((0, 1.0), (0, -8)), ((0, -8), (3, -16), (1, -26), (-4, -34), (-4, -46)), ((3, -16), (9, -17.5), (15, -18), (19, -23)), ((19, -35), (15, -40), (7, -40), (-4, -38)), ((1, -26), (-6, -24.5), (-12, -24), (-17, -29)), ((-17, -40), (-14, -45), (-4, -44))]
OD = [(-3.4, -12.2, 2.8, 2.6), (5.9, -21.6, 2.8, 3), (-2.4, -20.4, 2.6, 2.8), (10, -14.2, 2.6, 2.8), (10.2, -36.6, 2.8, 2.6), (-9, -27.8, 2.8, 2.8), (-9.4, -20.8, 2.6, 2.6), (-9, -48.4, 2.8, 2.8)]
KP = [((0, -8), (-3.4, -12.2)), ((2, -21.4), (5.9, -21.6)), ((2, -20.6), (-2.4, -20.4)), ((10, -17.6), (10, -14.2)), ((10.2, -40), (10.2, -36.6)), ((-9, -24.2), (-9, -27.8)), ((-9.4, -24.2), (-9.4, -20.8)), ((-9, -44.4), (-9, -48.4))]
HL = (19, -29.2, 4.6, 12.5); HO = [(19 + s * 4.4, z, 2.8, 2.7) for s in (-1, 1) for z in (-25.4, -29.2, -33.0)]; HV = (-17.5, -34.5, 6.0, 11); HW = (-20.2, -16.6, -37.5, -32); SP = (-4, -49.4, 4.0, 7)
BC = [(0, -5.2), (3.2, -17.4), (1, -27), (-4, -40.5), (19, -29.2), (13, -40.2), (-13, -24.4), (-17.2, -30)]
NIS = [(.95, 1.35, -10.5), (3.3, 1.35, -13), (.2, 1.4, -23), (-1.2, 1.35, -31.6), (-3.1, 1.35, -36.2), (-4.9, 1.35, -42), (12, 1.35, -18.8), (16.75, 1.35, -27.3), (16.75, 1.35, -31.1), (21.25, 1.35, -27.3), (21.25, 1.35, -31.1), (-14.6, 1.35, -32), (-14.6, 1.35, -35), (-5.9, 1.4, -48.5), (-2.1, 1.4, -48.5), (-4, 1.7, -53.4)]
BAS = (14.5, YG, 13, 1.0); SINIR = [(-15, -.2), (-1.6, -.2), (-1.6, -4), (-26, -14), (-26, -56), (27, -56), (27, -10), (1.6, -4), (1.6, -.2), (24, -.2), (24, 21), (-15, 21)]; ISIK = {'dis': (2304, 32), 'galeri': (3584, 40), 'esya': (1536, 32)}; GUNES = ((.35, .8, .5), 3.1, (1, .94, .84)); YASAK = {'su', 'koyu'}; ADIM = .2; TAVAN = 60; W_ = (1, .93, .8)
IP = [[(0, -1), (0, -8), (3, -16), (1, -26), (-4, -34), (-4, -46), (-4, -52)], [(3, -16), (9, -17.5), (15, -18), (19, -23), (19, -35), (15, -40), (7, -40), (-4, -38)], [(1, -26), (-6, -24.5), (-12, -24), (-17, -29), (-17, -40), (-14, -45), (-4, -44)]]
def _nok(P, ara):
    P = np.array(P, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; return [(float(np.interp(s, L, P[:, 0])), float(np.interp(s, L, P[:, 1]))) for s in np.arange(ara / 2, L[-1], ara)]
LAMBA = [(x, 1.95, z, 16, W_, .12) for P in IP for x, z in _nok(P, 4.4)] + [(a, 1.8, b, 11, (1, .84, .6), .12) for a, b, _, _ in OD + HO] + [(x, 4.4, z, 9, (.85, .93, 1), .25) for x, z in BC] + [(HV[0] + 1.6, 2.0, -36, 26, W_, .15), (SP[0], 2.1, -50, 26, W_, .15)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); u = YU_ + .25 * fgur(x * .06, z * .06, 0, 3) * yumusak((np.abs(x) - 26) / 10) + 21 * yumusak((-z - 62) / 48) * yumusak((85 - np.abs(x + 12)) / 60) + 2.5 * fgur(x * .05, z * .05, 0, 6) * yumusak((-z - 62) / 20); d = YG - .02 * np.maximum(0, z - 24) + .4 * fgur(x * .04, z * .04, 0, 2) * yumusak((z - 24) / 12); k = yumusak((-z - .35) / .5); h = d * (1 - k) + u * k
    r = np.hypot(x, z); return h * (1 - yumusak((r - 140) / 200)) + yumusak((r - 140) / 200) * (-5 + 6 * fgur(x * .006, z * .006, 0, 4)) + yumusak((r - 700) / 1500) * 330 * (.55 + .9 * fgur(x * .0014, z * .0014, 0, 8))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: ((np.abs(x) < 1.7) & (z < .6) & (z > -3.2)) | (np.min([np.hypot(x - a, z - b) for a, b in BC], 0) < .75)
def renk(x, z, y, ny): n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); g = karis(linr('#7f8a4c'), linr('#a79a62'), n); g = karis(g, linr('#b9a888'), yumusak((.84 - ny) / .2) * .9); return karis(g, linr('#8c8a86'), yumusak((4.6 - np.abs(z - 12)) / .8) * (np.abs(x) < 400) * .9)
ARAZI = dict(cx=0, cz=-15, yari=75, R=2400, n=250, mal='cim', isik=80)
def alan(X, Y, Z):
    L = [galeri(X, Y, Z, P, 1.35 if i else 1.5, 2.3) for i, P in enumerate(P_G)] + [galeri(X, Y, Z, P, 1.15, 1.98, bel=.03) for P in KP] + [odac(X, Y, Z, *q, 2.15, .55) for q in OD + HO] + [galeri(X, Y, Z, [(HL[0], z), (HL[0] + s * 4.4, z)], 1.15, 1.98, bel=.03) for s in (-1, 1) for z in (-25.4, -29.2, -33.0)]
    L += [odac(X, Y, Z, *HL, 2.6, .8), odac(X, Y, Z, *HV, 2.6, .9), odac(X, Y, Z, *SP, 2.7, 1.1), odac(X, Y, Z, 1.0, -5.9, 3.4, .9, 1.95, .2)]; F = yumin(L, .22); F = F + .075 * fgur(X * .9, Y * .9, Z * .9, 3, 2) + .035 * gur(X * 3.6, Y * 3.6, Z * 3.6, 8)
    F = np.minimum(F, np.min([kure(X, Y, Z, p, .27) for p in NIS], 0)); F = np.minimum(F, np.min([koni(X, Y, Z, a, b, 1.9, YU_ + .1, .72, .4) for a, b in BC], 0)); return F
def model():
    D, G, E = Builder(), Builder(), Builder(); lo, res = (-25.6, -.5, -55.2), .235; X, Y, Z = izgara(lo, (25.6, YU_ + .5, -.55), res); F = alan(X, Y, Z); F = np.where((Z > -.75), np.maximum(F, 0) * 0 + np.minimum(F, 9), F)
    havuz = np.maximum(np.maximum(HW[0] - X, X - HW[1]), np.maximum(HW[2] - Z, Z - HW[3])); yuzey(G, KY, F, lo, res)
    x, z = np.meshgrid(np.arange(-25.6, 25.8, .4), np.arange(-55.2, .3, .4), indexing='ij'); f = alan(x, np.full_like(x, .9), z)
    H = np.maximum(np.maximum(HW[0] - x, x - HW[1]), np.maximum(HW[2] - z, z - HW[3])); f = np.where(H < -.35, 9, f); taban(G, ZM, f, -25.6, -55.2, .4, 0, .45)
    # havuz: taş kenar, dip, su, üstünde kalas
    a, b, c, d = HW; [G.box(boya('#b9aa85', 'tuf-oda'), p, s) for p, s in ((((a + b) / 2, -.33, d + .02), (b - a + .5, 1.06, .3)), (((a + b) / 2, -.33, c - .02), (b - a + .5, 1.06, .3)), ((b + .02, -.33, (c + d) / 2), (.3, 1.06, d - c)), ((a - .02, -.33, (c + d) / 2), (.3, 1.06, d - c)))]; yatay(G, KY, [(a, c), (b, c), (b, d), (a, d)], -.8); G.face('su', [(a, -.12, c), (b, -.12, c), (b, -.12, d), (a, -.12, d)], toward=V(a, 99, c)); E.box('eski-ahsap', ((a + b) / 2, .24, c + 1.5), (b - a + .5, .07, .32), (0, .12, 0)); E.tube('demir', [(b - .1, .3, d - .3), (b - .4, .1, d - .5), (b - .5, -.3, d - .6)], .045, 7)
    # yuvarlak kapı taşı: girişten sonra, yan yuvada
    E.lathe(boya('#a59b84', 'andezit'), [(0, 0), (.16, 0), (.17, .02), (.72, .03), (.75, .06), (.75, .27), (.72, .3), (0, .3)], (1.72, .74, -6.06), 34, (pi / 2, 0, 0)); [kayac(E, KY, 1.1 + .5 * i, .0, -5.72, .12, .1, i, 7) for i in range(3)]
    # ışık hortumu ve kandiller
    for P in IP: E.tube('isik-beyaz', [(q[0] + .25 * sin(i * .7), 2.13 - .1 * abs(sin(i * 1.3)), q[1]) for i, q in enumerate(_nok(P, .8))], .018, 5)
    for i, (x, y, z) in enumerate(NIS): E.lathe('seramik', [(0, 0), (.07, .005), (.09, .04), (.05, .055), (0, .05)], (x, y - .2, z), 12); E.lathe('isik-sari', [(.0, .05), (.018, .08), (0, .14)], (x, y - .2, z), 6)
    # odalar: kap, taş seki, değirmen
    r = random.Random(4)
    for i, (a, b, w, d) in enumerate(OD + HO):
        t = i % 4; s = 1 if i % 2 else -1
        if t == 0: [kup(E, a - .75 + .55 * k, b - d / 2 + .45, -.04, .75 + .12 * (k % 2), .27) for k in range(4)]
        elif t == 1: E.box(boya('#b9aa85', 'tuf-oda'), (a, .2, b - d / 2 + .38), (w - .5, .42, .8)); E.box('kilim', (a, .43, b - d / 2 + .4), (w - .9, .04, .66))
        elif t == 2: E.lathe('bazalt', [(.38, 0), (.38, .2), (.1, .22), (0, .2)], (a, 0, b - .5), 22); E.lathe('bazalt', [(.34, .22), (.34, .4), (.08, .42), (.07, .3), (0, .3)], (a, 0, b - .5), 22); E.tube('ahsap', [(a + .25, .4, b - .5), (a + .25, .62, b - .5)], .025, 6); kup(E, a + .8, b - .8, -.04, .5, .2)
        else: [kup(E, a + s * .85, b - .7 + .5 * k, -.04, .4 + .1 * (k % 2), .18) for k in range(3)]; E.box('eski-ahsap', (a - s * .6, .16, b - .7), (.7, .32, .5))
    # tapınma yeri olabilecek salon: taş masa, duvarda haç
    E.box(boya('#b9aa85', 'tuf-oda'), (SP[0], .42, -51.7), (1.1, .84, .7)); [E.box(boya('#b9aa85', 'tuf-oda'), (SP[0] + s * 1.55, .2, -49), (.5, .42, 3.6)) for s in (-1, 1)]
    # bacaların ağzı
    for a, b in BC: D.lathe(MD, [(.4, -.35), (.4, .42), (.75, .46), (1.15, .4), (1.3, -.3)], (a, YU_, b), 22); [D.tube('demir', [(a + s, YU_ + .43, b - (.42 ** 2 - s * s) ** .5), (a + s, YU_ + .43, b + (.42 ** 2 - s * s) ** .5)], .014, 5) for s in (-.27, -.09, .09, .27)]
    # giriş: istinat duvarı, seki, merdiven, dendanlı kapı
    o = dict(x0=39.25, x1=40.75, y0=0, y1=1.5, b='kemer'); D.push(tr(-40, 0, 0)); duvar(D, MD, 80, YG - 1, 5.0, [o], adim=2); soge(D, KY, o, 1.0); D.pop(); D.box('kesme', (0, 5.06, -.5), (80, .16, 1.3)); yatay(D, 'cim', [(-2.4, -3.8), (2.4, -3.8), (2.4, -1), (-2.4, -1)], YU_ + .03); yatay(D, ZM, [(-.76, -1.4), (.76, -1.4), (.76, .2), (-.76, .2)], .006)
    KS = boya('#c2a877', 'kesme'); [D.box(KS, (s * 1.75, 1.75, .3), (1.7, 3.5, .6)) for s in (-1, 1)]; kemer(D, KS, -.9, .9, 0, 1.45, .6, .3, b='kemer', et=.3, ayak=False); D.box(KS, (0, 3.12, .3), (1.84, .78, .56)); D.box(KS, (0, 3.6, .34), (5.5, .22, .8)); [D.box(KS, (-2.4 + .8 * i, 3.95, .34), (.48, .5, .6)) for i in range(7)]
    D.box(MD, (-3.5, YG / 2 - .5, 2.6), (17, -YG + .98, 5.2)); yatay(D, 'doseme', [(-12, 0), (5, 0), (5, 5.2), (-12, 5.2)], .0); basamak(D, (5, 3.7, 0), (10.2, 3.7, YG), 2.6, 'kesme', .17, .8); D.box(MD, (7.6, YG / 2 - .6, 1.2), (5.2, -YG + 1.1, 2.36)); korkuluk(D, [(-12, 0, 5.05), (4.9, 0, 5.05)], 1.0, 1.7); korkuluk(D, [(5.05, 0, 5.1), (10.2, YG, 5.1)], 1.0, 1.3); D.box(MD, (7.6, YG - .45, 5.1), (5.2, .9, .3))
    levha(D, 3.6, 4.2, -.4, 0, 'AYDINTEPE|YERALTI ŞEHRİ'); bank(D, -7, .8, 0, 0); bank(D, -10, .8, 0, 0)
    for s in (7.4, 16.6): [D.box(boya(('#e6b93c', '#e9e6df')[i % 2], 'siva'), (-59 + 2 * i, YG + .06, s), (1.98, .2, .28)) for i in range(60)]
    [(D.tube('demir', [(x, YG, 7.0), (x, YG + 4.6, 7.0), (x, YG + 4.9, 7.6)], .05, 7), D.lathe('isik-beyaz', [(0, 0), (.12, .06), (.0, .14)], (x, YG + 4.8, 7.65), 10)) for x in (-14, 17)]
    # tepedeki surlu teras (fotoğraftan, uzak manzara)
    U = Builder(); K = [(-46, -96), (-30, -90), (-14, -93), (2, -89), (18, -95), (26, -101)]
    for p, q in zip(K, K[1:]):
        M, L = cerceve(p, q); g = min(z1(*p), z1(*q)); U.push(M); U.box(MD, (L / 2, g + 1.2, 0), (L + .8, 9, 1.4)); [U.box(MD, (.8 + 1.7 * i, g + 6.1, 0), (.9, .9, 1.2)) for i in range(int(L / 1.7))]; U.pop()
    rr = random.Random(9)
    for i in range(70):
        x, z = rr.uniform(-190, 190), rr.choice((rr.uniform(26, 130), rr.uniform(26, 60)))
        evuzak(U, x, z, rr.uniform(-.2, .2), rr.uniform(8, 12), rr.uniform(8, 10), rr.choice((1, 2, 2, 3)), 2.9, z1(x, z) - .1, 'moloz', rr.choice(('siva', 'krem', boya('#dcc9a8', 'siva'))), i)
    return {'dis': D, 'galeri': G, 'esya': E, 'uzak-koy': U}
def serp(r):
    L = []
    for _ in range(150): x, z = r.uniform(-180, 180), r.uniform(20, 170); L.append((r.choice((8, 9, 8, 13, 5, 12)), x, z, r.uniform(5, 13), r.uniform(.85, 1.05)))
    for _ in range(90): x, z = r.uniform(-70, 60), r.uniform(-120, -60); L.append((r.choice((10, 7, 7, 15)), x, z, r.uniform(1.4, 4), .95))
    for _ in range(26): x = r.uniform(-60, 60); L.append((r.choice((10, 7, 12)), x, r.uniform(-9, -3), r.uniform(2, 4.6), 1)) if min(abs(x - a) for a, _ in BC) > 2 else None
    for _ in range(1500): x, z = r.uniform(-40, 40), r.uniform(17.4, 34); L.append((r.choice(('ot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    return L
DURAK = [('giris', -.5, 0, 3), ('kapitasi', .2, 0, -6), ('galeri', 1.7, 0, -20), ('salon', 19, 0, -29), ('baca', 13, 0, -40), ('havuz', -15.6, 0, -34), ('tapinak', -4, 0, -48.6)]
