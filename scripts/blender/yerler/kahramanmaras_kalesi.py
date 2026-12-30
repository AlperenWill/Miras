"""Kahramanmaraş Kalesi: kentin ortasındaki höyük, çarpık dörtgen sur, güneydoğudaki haç planlı kapı burcu, park, Maraş Aslanı'nın temsili.
Kaynak: docs/YENILEME-AKDENIZ.md. Sur kenarları 130 / 146 / 96 / 70 m ve duvar kalınlığı 1,70 m yayından; höyük yüksekliği, burçların kesin yeri, park yolları ve kent temsilîdir. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su', 'cam'}; T1 = boya('#f1ead9', 'kirectasi'); T2 = boya('#ece2cd', 'moloz'); TK = boya('#efe7d6', 'kesme'); BZ = boya('#d6d0c8', 'andezit'); KX = boya('#cbb394', 'kayalik'); DM = boya('#5d4a38', 'eski-ahsap'); YS = boya('#4a5148', 'demir'); GR_ = boya('#b9b6b0', 'tas')
H0 = 28.0; PL = [(-36, 60), (24.5, 62), (35.5, 62), (48, -70), (-48, -66)]
PC = [(-43, 67), (0, 69.5), (20, 70), (22, 76), (38, 76), (43, 66), (55, -72), (30, -77), (-52, -73)]   # düzlüğün kenarı
GX, GZ = 30, 62   # kapı burcunun ortası
BAS = (92, 9.8, 26, 2.6); TAVAN = 200; ADIM = .24
CK = [(110, -40, 1), (96, 14, 8.4), (86, 42, 13.4), (68, 72, 19.4), (48, 85, 24), (30, 80, 27.2), (30, 72, 28), (30, 50, 28)]
YOL = [([(x, z) for x, z, _ in CK], 4.4), ([(30, 50), (18, 40), (-10, 46), (-24, 34), (-30, 0), (-32, -40), (-14, -56), (18, -58), (34, -40), (32, 6), (30, 50)], 3.0), ([(-30, 0), (0, -6), (33, -10)], 2.6), ([(0, -6), (4, -58)], 2.6), ([(-10, 46), (-8, 55)], 6)]; EG, yk_ = yolag(YOL)
SINIR = [(100, 0), (104, 24), (92, 54), (70, 82), (48, 92), (24, 86), (25.2, 66), (24, 60), (-34.4, 58), (-45.6, -63.6), (45.6, -67.6), (37, 40), (36, 72), (46, 76), (60, 66), (78, 38), (87, 8), (92, -4)]
ISIK = {'sur': (4096, 20), 'kapi': (2560, 46), 'bahce': (3072, 26), 'yamac': (2048, 9)}; GUNES = ((.42, .66, .5), 3.1, (1, .955, .87)); LAMBA = [(30, 32.4, 62, 60, (1, .82, .6), .3)]
_c = np.array(CK, float); _t = np.r_[0, np.cumsum(np.hypot(*np.diff(_c[:, :2], axis=0).T))]; _t /= _t[-1]
def taban(x, z): return np.clip(-z - 90, 0, 1500) * .055 - np.clip(z - 130, 0, 900) * .02
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z); d = cokuz(x, z, PC); w = np.where(z > 40, 46, 52); g = taban(x, z); k = yumusak(1 - np.clip(d, 0, 1e9) / w)
    h = g + (H0 - g) * k + .8 * fgur(x * .09, z * .09, 0, 3) * np.sin(np.clip(k, 0, 1) * pi)
    s = np.exp(-(((x + 4) / 60) ** 2)) * yumusak((z - 68) / 6) * yumusak((112 - z) / 20); h = h - 1.6 * s * np.sin(np.clip((h - g) / 28, 0, 1) * 9) * .8
    dg = yumusak((-z - 900) / 1500); y = 1 - np.abs(fgur(x * .0009, z * .0009, 0, 13)) * 1.4; h = h + dg * (330 + 300 * y + 60 * fgur(x * .006, z * .006, 0, 14)) + yumusak((r - 1500) / 1500) * (z > -900) * 90 * (.5 + fgur(x * .001, z * .001, 0, 9))
    yd, yt = yakinlik(_c[:, :2], x, z); m = yumusak((7.0 - yd) / 4.2); q = np.interp(yt, _t, _c[:, 2]); h = h * (1 - m) + q * m
    return np.where(cokuz(x, z, PL) < .6, H0, h)
z1 = sf(zemin); _r = akrenk(yk_, None, .34, ot=('#7f8a48', '#a99c5e'), tas='#c2b498', uz=('#5f7048', 200, 520), kayak=(.84, .14))
def renk(x, z, y, ny):
    c = _r(x, z, y, ny); r = np.hypot(x, z); c = karis(c, linr('#aaa59b'), yumusak((r - 120) / 60) * yumusak((900 - r) / 300) * .72); return karis(c, linr('#cbc4b4'), yumusak((y - 420) / 260) * .7)
ARAZI = dict(cx=0, cz=10, yari=118, R=3100, n=400, mal='cim', isik=118)
def sur():
    B = Builder(); SW, S1, S2, NE, NW = PL; a = lambda p, q, t: (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)
    f = lambda A, C, n, hs, t0, yik=.3, maz=False, **k: [surd(B, z1, a(A, C, i / n), a(A, C, (i + 1) / n), 1.7, (hs[i], hs[i + 1]), [], maz, t0 + i, T1, T2, 9, yik, (H0, H0), **k) for i in range(n)]
    f(SW, S1, 4, [4.4, 3.0, .95, .95, 4.6], 1, .1); f(S2, NE, 9, [4.4, 2.8, 1.5, 1.2, 1.4, 2.2, 3.4, 4.0, 4.4, 4.6], 11)
    # kuzey sur: ortasında kapı
    A, C = NE, NW; L = math.dist(A, C); surd(B, z1, A, a(A, C, .4), 1.7, (4.6, 4.8), [], True, 31, T1, T2, 9, .2, (H0, H0)); surd(B, z1, a(A, C, .6), C, 1.7, (4.8, 4.6), [], True, 32, T1, T2, 9, .2, (H0, H0))
    M, l = cerceve(a(A, C, .4), a(A, C, .6)); m = l / 2; o = dict(x0=m - 1.6, x1=m + 1.6, y0=H0, y1=H0 + 3.7, b='sivri', k=16); B.push(M); B.push(tr(0, 0, .5)); nisduv(B, TK, l, H0 - 9, H0 + 6.4, 2.7, [o], som=T1, ustm=T2, esik=False)
    B.box(DM, (m, H0 + 1.7, -1.1), (3.4, 3.9, .16)); [B.box(YS, (m, H0 + .5 + i * .8, -1.24), (3.2, .12, .06)) for i in range(4)]; B.box(YS, (m, H0 + 1.7, -1.24), (.07, 3.4, .06)); [B.box(TK, (.6 + i * 1.5, H0 + 6.75, -.3), (.85, .75, .55)) for i in range(int(l / 1.5))]; B.pop(); B.pop()
    f(NW, SW, 8, [4.6, 4.6, 4.8, 4.4, 4.6, 4.2, 4.4, 4.6, 4.4], 41, .2, True)
    for x, z, r, h, y in ((-45.6, -8, 4.6, 6.2, .1), (-46.6, -63.6, 5.2, 6.8, .1)): burcd(B, z1, x, z, r, h, 'kare', y, T1, T2, 14, True, int(-x), H0)
    B.box(T1, (-35.2, H0 - 1.7, 59.3), (4.4, 13.6, 4.4)); B.box(TK, (-35.2, H0 + 5.2, 59.3), (4.8, .3, 4.8))
    return B
def kapi_():
    """İçi haç planlı kapı burcu: kare kütle, güneyde sac kaplı çift kanat, kuzeyde iç kapı"""
    B = Builder(); y = H0; h = 7.6; k = 5.5; e = 1.75; g = 3.3; B.push(tr(GX, y, GZ))
    o = dict(x0=k - 1.2, x1=k + 1.2, y0=.0, y1=3.5, b='sivri', k=16)
    for a, b in (((-k, k), (k, k)), ((k, -k), (-k, -k))): M, L = cerceve(a, b); B.push(M); nisduv(B, T1, L, -12, h, k - g, [o], icm=TK, som=TK, ustm=T2, uclar=True, esik=False); kemer(B, TK, o['x0'], o['x1'], 2.0, 3.5, .16, .03, 'sivri', .42); B.box(TK, (k, 4.5, .03), (1.5, .55, .12)); B.pop()
    for a, b in (((-e, g), (-e, -g)), ((e, -g), (e, g))):
        M, L = cerceve(a, b); B.push(M); nisduv(B, TK, L, -.4, h, k - e, [dict(x0=L / 2 - 1.75, x1=L / 2 + 1.75, y0=.02, y1=3.9, b='sivri', k=16, kor=2.2), ], icm=T1, som=TK, ustm=T2, uclar=False, esik=True); B.pop()
        s = -1 if a[0] < 0 else 1; B.box(T1, (s * (k - .35), -6.2, 0), (.72, 11.7, 2 * g)); B.box('koyu', (s * (e + 2.18), 1.9, 0), (.06, 1.0, .16)); B.box('koyu', (s * (k + .01), 1.9, 0), (.05, 1.0, .16)); [B.box('koyu', (s * (k + .01), 5.0, q), (.05, 1.0, .16)) for q in (-3.4, 0, 3.4)]
    tonoz(B, TK, -e, e, -g, g, 4.2, 'sivri', 14, T2); yatay(B, 'doseme', [(-k, -k), (k, -k), (k, k), (-k, k)], .03); yatay(B, T2, [(-e, -g), (e, -g), (e, g), (-e, g)], h)
    for s in (-1, 1):   # sac kaplı, iri çivili kanatlar içeri açık
        B.box('sac', (s * 1.12, 1.4, 4.4), (.09, 2.7, 1.15)); [B.box(YS, (s * 1.06, .4 + i * .42, 4.0 + j * .27), (.06, .06, .06)) for i in range(6) for j in range(4)]
    for i in range(6):   # mazgal dişleri
        q = -k + .55 + i * 1.98; [B.box(T1, (q, h + .45, s * (k - .3)), (1.05, .9, .6)) for s in (-1, 1)]; 0 < i < 5 and [B.box(T1, (s * (k - .3), h + .45, q), (.6, .9, 1.05)) for s in (-1, 1)]
    B.lathe(YS, [(.0, .5), (.16, .46), (.2, .1), (.16, 0)], (0, 4.2, 0), 10); B.cyl(YS, (0, 5.4, 0), .02, 1.6, 5); B.lathe('isik-sari', [(0, .02), (.13, .08), (.13, .4), (0, .44)], (0, 4.17, 0), 10)
    B.pop(); levha(B, 25.6, 70.4, .5, z1(25.6, 70.4), 'KAHRAMANMARAŞ KALESİ|Kapı burcu'); return B
def aslan(B, x, z, yaw, y):
    """Kapı aslanı (Maraş Aslanı'nın temsili): ayakta, başı öne dönük, gövdesi kabartma gibi bloktan çıkar"""
    B.push(yercer(x, z, yaw, y)); B.box(TK, (0, .45, 0), (2.5, .9, 1.3)); B.box(T1, (0, .94, 0), (2.7, .1, 1.5)); B.push(tr(0, .99, 0)); B.box(BZ, (-.08, .5, -.16), (1.5, 1.0, .3)); B.box(BZ, (0, .06, .06), (1.9, .12, .62))
    K = [((-.58, .72, .04), (.4, .76, .04), .235, .27), ((.4, .8, .05), (.66, .98, .08), .27, .27), ((.7, 1.02, .1), (.84, 1.0, .13), .25, .22), ((.86, .97, .14), (1.02, .92, .16), .16, .12), ((.9, .84, .14), (1.0, .82, .15), .1, .07)]
    K += [((.44, .62, .16 + d), (.5 + q, .16, .2 + d), .12, .085) for d, q in ((0, .06), (-.2, .0))] + [((.5 + q, .16, .2 + d), (.62 + q, .15, .2 + d), .09, .08) for d, q in ((0, .06), (-.2, .0))] + [((-.56, .6, .14 + d), (-.66 + q, .36, .16 + d), .15, .09) for d, q in ((0, .0), (-.2, .16))] + [((-.66 + q, .36, .16 + d), (-.6 + q, .16, .18 + d), .09, .08) for d, q in ((0, 0), (-.2, .16))] + [((-.6 + q, .15, .18 + d), (-.46 + q, .14, .18 + d), .085, .075) for d, q in ((0, 0), (-.2, .16))]
    K += [((.52 + .2 * cos(t) * .2, .98 + .27 * cos(t), .1 + .24 * math.sin(t)), (.62 + .04 * cos(t), 1.0 + .25 * cos(t), .12 + .23 * math.sin(t)), .1, .07) for t in np.arange(9) * 2 * pi / 9]   # yele
    K += [((-.78, .78, .04), (-.86, .5, .06), .05, .045), ((-.86, .5, .06), (-.84, .24, .08), .045, .06)] + [((.74, 1.22, .02 + s * .15 + .06), (.72, 1.3, .02 + s * .17 + .06), .07, .05) for s in (-1, 1)]
    heykel(B, BZ, K, .034, .05, .004, 3); [B.lathe('koyu', [(0, 0), (.022, .012), (0, .024)], (.99, 1.05, .14 + s * .08), 6) for s in (-1, 1)]
    r = random.Random(4)   # gövdedeki hiyeroglif şeritleri (harfler okunmaz, temsilî)
    for j in range(3):
        B.box(T1, (-.12, .93 - j * .13 + .055, .288 - .02 * abs(j - 1) + .004), (.78, .008, .02)); [B.box(boya('#f4efe6', 'andezit'), (-.48 + i * .082, .93 - j * .13, .29 - .02 * abs(j - 1)), (r.uniform(.02, .05), r.uniform(.03, .08), .018), rot=(0, 0, r.uniform(-.5, .5))) for i in range(10)]
    B.pop(); B.pop()
def bahce():
    B = Builder(); y = H0; r = random.Random(8); yk = np.array([(20, 41.2), (-10, 46), (-22, 36)], float)
    # güney seyir düzlüğü ve bayrak
    D = boya('#ded5c4', 'doseme'); yatay(B, D, [(-32, 45), (14, 45), (14, 59.4), (-32, 58)], y + .05); [B.box(TK, c, s) for c, s in (((-9, y + .02, 44.9), (46.2, .16, .3)), ((14.1, y + .02, 52), (.3, .16, 14.6)), ((-32.1, y + .02, 51.5), (.3, .16, 13)))]
    bayrak(B, -26, y, 55, 24, 9, .3); B.box(TK, (-26, y + .4, 55), (2.2, .8, 2.2)); aslan(B, 6, 47.6, 0, y); levha(B, 9.4, 48.6, 0, y, 'MARAŞ ASLANI|temsilî kopya')
    for x in (-18, -10, -2, 10): bank(B, x, 55.6, 0, y)
    for x in (-14, 2): B.box(TK, (x, y + 1.1, 57.4), (.24, 2.2, .24)) if False else (B.cyl('demir', (x, y + .6, 57.4), .07, 1.2, 10), B.cyl('demir', (x, y + 1.3, 57.4), .1, .5, 12, rot=(pi / 2 - .2, 0, 0)))
    # ziyaretçi karşılama yapısı: alçak, taş ve ahşap, geniş saçaklı
    B.push(yercer(10, 22, 0, y)); w, d = 7.5, 4.2
    for a, b, O in (((-w, d), (w, d), [(2, 5.6), (6.6, 8.6), (9.6, 13.2)]), ((w, d), (w, -d), [(2.4, 6)]), ((w, -d), (-w, -d), []), ((-w, -d), (-w, d), [(2.4, 6)])):
        M, L = cerceve(a, b); B.push(M); O = [dict(x0=p, x1=q, y0=.05 if (p, q) == (6.6, 8.6) else .7, y1=2.6, b='duz') for p, q in O]; duvar(B, T1, L, -.4, 3.2, O); [soge(B, TK, o, .3) for o in O]; [B.box('cam', ((o['x0'] + o['x1']) / 2, (o['y0'] + o['y1']) / 2, -.26), (o['x1'] - o['x0'], o['y1'] - o['y0'], .04)) for o in O]
        for o in O: [B.box(DM, (o['x0'] + i * (o['x1'] - o['x0']) / 3, (o['y0'] + o['y1']) / 2, -.2), (.09, o['y1'] - o['y0'], .1)) for i in range(4)]
        B.pop()
    kirma(B, -w, w, -d, d, 3.2, 1.7, 1.5); [B.box(DM, (x, 1.6, d + 1.3), (.16, 3.2, .16)) for x in (-7.4, -3.7, 0, 3.7, 7.4)]; B.box(DM, (0, 3.12, d + 1.3), (15, .18, .18)); yatay(B, D, [(-w - 1, d), (w + 1, d), (w + 1, d + 3.4), (-w - 1, d + 3.4)], .05); B.pop(); levha(B, 1.2, 28.8, 0, y, 'ZİYARETÇİ MERKEZİ')
    # çay bahçesi masaları, gölgelik
    for i, (x, z) in enumerate(((-16, 24), (-11, 20), (-17, 16), (-10, 13), (-5, 18))):
        B.lathe('ahsap', [(.5, .72), (.5, .76), (0, .76)], (x, y, z), 18); B.cyl('demir', (x, y + .37, z), .04, .74, 8); [B.box('ahsap', (x + .85 * cos(a), y + .42, z + .85 * math.sin(a)), (.4, .06, .4)) or [B.cyl('demir', (x + .85 * cos(a) + p, y + .2, z + .85 * math.sin(a) + q), .02, .42, 5) for p in (-.16, .16) for q in (-.16, .16)] for a in (i, i + 2.1, i + 4.2)]
    cardak(B, 20, -24, .4, y, dip=.1); cardak(B, -18, -26, -.5, y, dip=.1)
    for x, z in ((26, 44), (14, 34), (-22, 38), (-28, 8), (-30, -24), (-20, -50), (10, -52), (31, -30), (30, 14), (2, -28), (-8, -4), (18, -8)):
        q = (x + 1.6, z + 1.2); B.lathe('demir', [(.13, 0), (.09, .25), (.05, .35), (.045, 3.3), (.1, 3.4), (0, 3.45)], (q[0], y, q[1]), 9); B.lathe('beyaz', [(.08, 3.4), (.19, 3.58), (.15, 3.8), (0, 3.86)], (q[0], y, q[1]), 10)
    for x, z, w in ((-27, 14, pi / 2), (-28.6, -12, pi / 2), (-10, -53.6, 0), (12, -55.4, 0), (29, -20, -pi / 2), (-4, -9, pi), (12, -11, pi)): bank(B, x, z, w, y)
    # sur dibinde duran, çıkma kesme taşlar
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > .8 and abs(b + 40) < 24 else None)(q.uniform(-42, -34), q.uniform(-62, -18)), 26, 5, (T1, T2), .05); levha(B, -33.6, -30, pi / 2, y, 'KUZEYBATI BURCU')
    return B
def yamac():
    """Güney yamacında açığa çıkan höyük toprağı ve kaya sıraları; yol boyunca korkuluk"""
    B = Builder(); q = 1.7; X = np.arange(-62, 44, q); Z = np.arange(66, 122, q); x, z = np.meshgrid(X, Z, indexing='ij'); h = zemin(x, z); a = yk_(x, z); m = yumusak((h - 5) / 5) * yumusak((25.6 - h) / 3) * yumusak((a - 2.6) / 3) * yumusak((fgur(x * .05, z * .05, 0, 41) + .3) / .3) * yumusak((z - 68) / 3)
    y = h - .45 + m * (.8 + .7 * np.sign(np.sin(h * 1.5 + 1.2 * fgur(x * .06, z * .06, 0, 33))) + .8 * fgur(x * .25, z * .25, 0, 32)); y = np.maximum(y, h - .45); P = lambda i, j: (float(x[i, j]), float(y[i, j]), float(z[i, j])); U = lambda i, j: (float(x[i, j]) * .3, float(y[i, j]) * .5 + float(z[i, j]) * .15)
    for i in range(len(X) - 1):
        for j in range(len(Z) - 1): C = ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)); max(m[c] for c in C) > .08 and B.face(KX, [P(*c) for c in C], [U(*c) for c in C], toward=V(x[i, j], 9999, z[i, j]), smooth=True)
    for (a, b, _), (d, e, _) in zip(CK[:5], CK[1:6]):   # aşağı yandaki demir korkuluk
        L = math.hypot(d - a, e - b); nx, nz = -(e - b) / L, (d - a) / L; s = -1 if nx * a + nz * b < 0 else 1; n = max(1, int(L / 2.2)); f = lambda t: (a + (d - a) * t + s * nx * 2.5, b + (e - b) * t + s * nz * 2.5)
        for i in range(n):
            p, q = f((i + .04) / n), f((i + .96) / n); yp, yq = z1(*p), z1(*q); B.box(YS, (p[0], yp + .45, p[1]), (.07, 1.1, .07)); [B.tube(YS, [(p[0], yp + v, p[1]), (q[0], yq + v, q[1])], .025, 5) for v in (.5, .96)]
    return B
def uzak():
    U = Builder(); r = random.Random(3); g = lambda a, b: z1(a, b)
    # Ulu Cami (düz çatılı, ahşap şerefeli minare) ve kapalı çarşı
    x, z = -30, 176; y = g(x, z); U.box(TK, (x, y + 3.4, z), (36, 7, 24)); U.box('kursun', (x, y + 7.2, z), (38, .6, 26)); [U.box('koyu', (x - 14 + i * 5.6, y + 3, z - 12.05), (1.6, 3, .1)) for i in range(6)]; minare(U, TK, x + 24, z - 6, y, 21, 1.5)
    for i in range(9): U.box(T2, (34 + i * 9, g(34 + i * 9, 166) + 2, 166), (9, 5, 12)); U.box('kursun', (34 + i * 9, g(34 + i * 9, 166) + 4.7, 166), (9.1, .5, 12.4))
    # höyüğü saran cadde
    AS = boya('#8d8c8a', 'gri'); P = [(118 * cos(a) + 2, 6 + 132 * math.sin(a)) for a in np.arange(41) / 40 * 2 * pi]
    for (a, b), (c, d) in zip(P, P[1:]):
        k = lambda p, q, f: (p * f, max(g(p * f, q * f), float(taban(np.array(p * f), np.array(q * f)))) + .25, q * f); U.face('gri', [k(a, b, .97), k(a, b, 1.09), k(c, d, 1.09), k(c, d, .97)], toward=V(a, 9999, b))
    yer_ = lambda q: (lambda a, k: (lambda x, z: None if math.hypot(x, (z - 6) * .9) < 142 or z > 130 and abs(x + 30) < 64 and z < 205 or 130 < z < 190 and 20 < x < 130 else (x, z))(k * cos(a), k * math.sin(a)))(q.uniform(0, 2 * pi), 140 + 640 * q.random() ** .8)
    kent(U, 720, 7, yer_, zemin, (2, 5), .45); return U
def model(): return {'sur': sur(), 'kapi': kapi_(), 'bahce': bahce(), 'yamac': yamac(), 'uzak-kent': uzak()}
def serp(r):
    L = []; bos = lambda x, z, m: float(yk_(np.array(x), np.array(z))) > m
    ic = lambda x, z: float(cokuz(np.array(x), np.array(z), PL))
    for _ in range(170):   # kale içindeki park ağaçları
        x, z = r.uniform(-42, 42), r.uniform(-62, 44)
        if ic(x, z) > -4.5 or not bos(x, z, 1.4) or (-1 < x < 21 and 14 < z < 36) or (-20 < x < -2 and 10 < z < 27) or abs(x + 40) < 8 and abs(z + 8) < 7: continue
        k = r.choice((10, 10, 14, 14, 5, 4, 12, 3)); L.append((k, x, z, r.uniform(6, 9) if k == 14 else r.uniform(7, 12), r.uniform(.85, 1.05)))
    for _ in range(620):   # yamaçlar: çam ve servi; güney yüzü seyrek
        a = r.uniform(0, 2 * pi); k = r.uniform(50, 125); x, z = k * cos(a), k * math.sin(a) * 1.1; d = float(cokuz(np.array(x), np.array(z), PC))
        if d < 3 or d > 46 or not bos(x, z, 3.4) or (abs(x) < 50 and z > 60 and r.random() < .86) or (z > 60 and d < 16): continue
        q = r.choice((10, 10, 14, 10, 7, 11)); L.append((q, x, z, r.uniform(1, 2) if q == 7 else r.uniform(6, 11), r.uniform(.82, 1.02)))
    for _ in range(6000):
        x, z = r.uniform(-60, 104), r.uniform(-70, 96); d = ic(x, z)
        if d > -2 and z < 60 and x < 40 or not bos(x, z, .3) or (-1 < x < 20 and 16 < z < 32) or (-33 < x < 15 and 44 < z < 60): continue
        L.append((r.choice(('ot', 'ot', 'kuruot', 'cicek') if d < 0 else ('ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .45), r.uniform(.85, 1.1)))
    for _ in range(900):
        a, q = r.uniform(0, 2 * pi), 150 + 700 * r.random(); L.append((r.choice((4, 5, 10, 14, 12)), q * cos(a), q * math.sin(a), r.uniform(5, 10), .85))
    return L
DURAK = [('hoyuk', 66, None, 74), ('kapi', 30, H0, 74.5), ('hac', 30, H0, 61.4), ('aslan', 6, H0, 51), ('seyir', -9, H0, 53), ('bati', -30, H0, -9), ('kuzey', 9, H0, -58)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
