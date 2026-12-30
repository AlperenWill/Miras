"""Anavarza (Adana, Kozan): Ala Kapı, sütunlu cadde, havuz mozaiği, hamam, Havariler Kilisesi, tiyatro, kaya mezarları, kaya merdiveni, kale avlusu ve şapel.
Kaynak: docs/YENILEME-AKDENIZ.md. Ala Kapı 22,5 x 10,5 x 5,6 m, cadde kuzeyde 34 m (yayınlardan). Yapılar arası uzaklık ve kayalığın yüksekliği (gerçekte 200 m) küçültüldü; yerler yaklaşıktır. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su'}; TS = boya('#e2cfa8', 'kesme'); TK = boya('#c9b48c', 'kesme'); OT = boya('#ead9b6', 'kirectasi'); MO = boya('#cdbb96', 'moloz'); KY = boya('#f0ebe0', 'kaya'); DK = boya('#d8cdb6', 'doseme'); KX = boya('#d2c6b2', 'kayalik'); GRN = boya('#8d9094', 'mermer'); PEM = boya('#cfa593', 'mermer'); BYZ = boya('#e6dfd0', 'mermer'); KG = boya('#ddd3bd', 'kesme'); TGL = boya('#e0c2a4', 'tugla'); MZ = 'img:mozaik'
gy.TILE[MZ] = 1; gy.MATS[MZ] = ('#c8b89a', .8, 0)
TT = Tiyatro(41, 4, -pi / 2, .5, 5.0, [11], RS=.64, HS=.42, PO=.6, asa=.0, diaz=0, dh=0, on=.8)
KP = [(56, 84), (57, 30), (54, 4), (50, -24), (52, -60), (58, -104), (66, -150), (80, -216), (118, -262), (158, -214), (172, -120), (166, -30), (140, 52), (96, 104)]   # kayalığın eteği
AV = [(90, -62), (128, -60), (134, -100), (130, -138), (94, -138), (88, -100)]; AY = 40.0   # kale avlusu
BAS = (3.5, 0, 33, .1)
SINIR = [(-20, 44), (-66, 26), (-70, -124), (-30, -134), (46, -134), (44, -70), (60, -70), (74, -106), (86, -106), (88, -140), (133, -140), (137, -100), (131, -56), (88, -58), (82, -72), (68, -30), (58, -14), (56, 20), (50, 52), (10, 48)]
YK = [([(2, 60, 0), (0, 30, 0), (0, -14, 0)], 6.5), ([(12, -20, 0), (30, -22, .2), (42, -26, 1.0), (55, -31, 6.4), (62, -48, 13.6), (67, -70, 22.6), (76, -88, 30.6), (92, -92, 38.4), (98, -92, 40)], 3.0), ([(0, 24, 0), (22, 24, .1), (36, 30, .3)], 2.6), ([(0, -30, 0), (-24, -30, 0), (-44, -30, 0)], 2.6)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK]; EG, yk_ = yolag(YOL)
ISIK = {'kapi': (4096, 32), 'cadde': (4096, 26), 'bati': (4096, 26), 'etek': (4096, 26), 'kale': (4096, 26), 'yar': (2048, 20)}; GUNES = ((-.52, .58, .56), 3.1, (1, .95, .85)); LAMBA = []; TAVAN = 300; ADIM = .22
def yolk(x, z):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
DUZ = [([(-19, 14), (19, 14), (19, -134), (-19, -134)], 0, 4), ([(-66, -44), (-26, -44), (-26, -78), (-66, -78)], .1, 3), ([(-66, -90), (-22, -90), (-22, -120), (-66, -120)], .1, 3), ([(-52, -8), (-36, -8), (-36, -26), (-52, -26)], .0, 3)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = .35 * fgur(x * .05, z * .05, 0, 1) + .14 * fgur(x * .22, z * .22, 0, 2); r = np.hypot(x - 20, z + 50); h = .9 * g
    d = -cokuz(x, z, KP) + 5 * fgur(x * .05, z * .05, 0, 5) + 1.6 * fgur(x * .19, z * .19, 0, 6); d = np.maximum(d, 0)
    # kayalık: eteği dik, üstü dalgalı sırt; kuzeyde iç kalenin tepesi
    s_ = 31 + 9 * yumusak((-z - 20) / 50) + 15 * np.exp(-(((x - 116) / 26) ** 2 + ((z + 178) / 24) ** 2)) - 10 * yumusak((-z - 200) / 40); bas = 1 - np.exp(-d / 12.5); yar_ = np.abs(fgur(x * .07, z * .07, 0, 9)); kt = s_ * bas * (1 - .22 * yar_ * yumusak(d / 6)) + 2.2 * fgur(x * .13, z * .13, 0, 7) * yumusak(d / 8) + .7 * fgur(x * .5, z * .5, 0, 8) * yumusak(d / 5); h = h + kt
    w = yumusak(1 - cokuz(x, z, AV) / 6); h = h * (1 - w) + (AY + .35 * g) * w
    # avlu ile iç kale arasındaki dar boyun
    a, k = yolk(x, z); w = yumusak(1 - a / np.where(k > 2, 3.2, 5)); h = h * (1 - w) + k * w
    for P, y, f in DUZ: w = yumusak(1 - cokuz(x, z, P) / f); h = h * (1 - w) + y * w
    h = TT.zemin(h, x, z, dolgu=5, on_=8, tepe=1.0)
    return h + yumusak((r - 1300) / 2600) * 520 * np.maximum(.3 + 1.0 * fgur(x * .0011, z * .0011, 0, 21), 0) * yumusak((-z + 900) / 1800) + yumusak((r - 420) / 300) * 1.5 * fgur(x * .01, z * .01, 0, 8)
z1 = sf(zemin); renk = akrenk(yk_, None, .5, ot=('#77893f', '#a59a55'), tas='#bdb2a0', uz=('#6f8743', 220, 420), kayak=(.86, .12)); ARAZI = dict(cx=36, cz=-46, yari=140, R=3400, n=420, mal='cim', isik=140)
def kis(a, b, e=.015):
    L = math.dist(a, b); u, v = (b[0] - a[0]) / L * e, (b[1] - a[1]) / L * e; return (a[0] + u, a[1] + v), (b[0] - u, b[1] - v)
def yd(B, a, b, h, t, O=(), mat=None, y=0, s=1, am=.8, dip=.7, ust=TK, adim=1.2, ic=None):
    M, L = cerceve(*kis(a, b), y); B.push(M); g = yikik(h, am, .45, s) if am else (lambda x: h); f = lambda x: max(.4, g(x), max([q['y1'] + (q['x1'] - q['x0']) / 2 * (q['b'] != 'duz') + .6 for q in O if q['x0'] - .5 < x < q['x1'] + .5], default=0)); nisduv(B, mat or TS, L, -dip, f, t, list(O), ic or mat or TS, ust, MO, adim=adim); B.pop()
def silme(B, c, w, d, y, m=OT): B.box(m, (c[0], y, c[1]), (w, .16, d)); B.box(m, (c[0], y + .14, c[1]), (w - .14, .13, d - .14))
def ac(c, w, h, b='duz', **q): return dict(x0=c - w / 2, x1=c + w / 2, y0=q.get('y0', 0), y1=h, b=b, **({'kor': q['kor']} if 'kor' in q else {}))
def dag(B, r, n, yer_, mats, a=(.5, 1.3), y=z1):
    for _ in range(n):
        x, z = yer_(r); s = (r.uniform(*a), r.uniform(.35, .7), r.uniform(.45, .85)); B.push(tr(x, y(x, z) + s[1] * .34, z) @ ry(r.uniform(0, 3.1)) @ rx(r.uniform(-.2, .2)) @ rz(r.uniform(-.2, .2))); B.box(r.choice(mats), (0, 0, 0), s); B.pop()
def arsi(B, m, c, y, R, z, n=16, w=.5):
    """kemerin çevresinde iki kademeli silme"""
    for i in range(n):
        a = pi * (i + .5) / n
        for R_, w_, d_ in ((R + w * .32, w * .62, .12), (R + w * .82, w * .36, .24)): B.push(tr(c + R_ * cos(a), y + R_ * math.sin(a), z) @ rz(a - pi / 2)); B.box(m, (0, 0, d_ / 2), (pi * (R_ + w_ / 2) / n + .004, w_, d_)); B.pop()
W, D, H = 22.5, 5.6, 10.3; KC = [(4.35, 2.9, 3.5), (11.25, 6.2, 4.95), (18.15, 2.9, 3.5)]   # kemer: eksen, açıklık, üzengi
def kapi_():
    B = Builder(); r = random.Random(3); g = yikik(9.75, .5, .5, 8); ust = lambda x: max(g(x), 9.2) if 7 < x < 15.6 else min(9.0, g(x) - .9) + (.35 if x > 19 else 0)
    for yon in (0, 1):
        p, q = ((-W / 2, D / 2), (W / 2, D / 2)) if not yon else ((W / 2, -D / 2), (-W / 2, -D / 2)); M, L = cerceve(p, q, 0); B.push(M); O = [ac(c, w, y, 'kemer') for c, w, y in KC]; f = ust if not yon else (lambda x: ust(W - x))
        if yon: O += [ac(c, 1.05, 3.7, 'kemer', y0=2.2, kor=.6) for c in (1.35, 7.0, 15.5, 21.15)]
        nisduv(B, TS, L, -.6, f, D / 2, O, OT, MO, MO, adim=.9)
        for c, w, y in KC:
            arsi(B, OT, c, y, w / 2, .0, 20 if w > 4 else 12, .72 if w > 4 else .5)
            for s in (-1, 1): e = .56 if w > 4 else .42; B.box(OT, (c + s * (w / 2 + e / 2), y / 2, .07), (e, y - .02, .15)); B.box(OT, (c + s * (w / 2 + e / 2), y - .02, .12), (e + .16, .3, .3)); B.box(OT, (c + s * (w / 2 + e / 2), .25, .12), (e + .16, .5, .28))
        # köşe payeleri ve saçaklık
        for x in (.4, W - .4): B.box(OT, (x, 3.6, .09), (.76, 7.1, .2)); B.box(OT, (x, 7.15, .15), (.95, .55, .36)); B.box(OT, (x, .3, .15), (.96, .6, .34))
        for a, b in ((0, 7.35), (15.15, W)): B.push(tr(0, 0, .16)); sacak(B, OT, a, b, 7.45, .28, 1.0); B.pop()
        for k in range(4): x = (6.9, 15.6, 1.4, 21.1)[k]; yon and (B.box(OT, (x, 2.05, .14), (1.5, .2, .36)), B.push(tr(x, 4.35, 0)), kesit(B, OT, [(-.85, 0), (.85, 0), (0, .5)], 0, .3), B.pop())
        if not yon:   # güney yüz: ikili ve tekli sütun kaideleri, küçük alınlıklar
            for c, n in ((1.35, 1), (7.02, 2), (15.48, 2), (21.15, 1)):
                w = 2.36 if n == 2 else 1.5; B.box(OT, (c, .15, .95), (w + .3, .5, 1.95)); B.box(TS, (c, .9, .9), (w, 1.4, 1.75)); B.box(OT, (c, 1.68, .92), (w + .26, .2, 1.98)); K = [c - .68, c + .68] if n == 2 else [c]
                for x in K: kir = 2.9 if c > 20 else None; kolon(B, GRN, x, 1.28, 1.76, 4.5, .27, 'korint', True, False, 20, kab=not kir, kir=kir, kmat=BYZ)
                if c < 20: B.box(OT, (c, 6.52, .92), (w - .1, .46, 1.7)); B.box(OT, (c, 6.85, .96), (w + .16, .2, 1.95)); B.box(OT, (c, 7.02, 1.0), (w + .42, .16, 2.2))
                if n == 2: B.push(tr(c, 7.1, 0)); kesit(B, OT, [(-w / 2 - .16, 0), (w / 2 + .16, 0), (0, .85)], .1, 1.95); [(B.push(tr(s * (w / 4 + .06), .5, 1.0) @ rz(-s * .61)), B.box(OT, (0, 0, 0), (w * .64 + .1, .16, 2.25)), B.pop()) for s in (-1, 1)]; B.pop()
        B.pop()
    # kapının altı ve önündeki iri döşeme
    z = -8.8
    while z < 9.6:
        q = r.uniform(.8, 1.15); x = -11.0 + r.uniform(0, .6)
        while x < 10.6:
            w = r.uniform(1.0, 1.9); c = x + w / 2; dis = abs(z + q / 2) > 5.2 or any(abs(c - (k - W / 2)) + w / 2 < o / 2 for k, o, _ in KC); (dis and r.random() < .95) and B.box(r.choice((DK, OT, DK)), (c, .02 + r.uniform(-.012, .012), z + q / 2), (w - .05, .12, q - .05)); x += w
        z += q
    [B.box(DK, (k - W / 2, .02, 0), (o - .02, .1, 10.2)) for k, o, _ in KC]
    # düzenlenmiş blok tarlası: sıra sıra dizilmiş bezemeli parçalar
    for j in range(4):
        for i in range(12): x, z = 15.5 + i * 1.9, 13.5 + j * 2.0; x < 33 and r.random() < .86 and (B.push(tr(x, z1(x, z) + .26, z) @ ry(r.uniform(-.12, .12))), B.box(r.choice((OT, TS, BYZ, TS)), (0, 0, 0), (r.uniform(.8, 1.5), .6, r.uniform(.6, 1.1))), r.random() < .5 and B.box(OT, (0, .34, 0), (.8, .12, .56)), B.pop())
    for i in range(7): devrik(B, r.choice((GRN, PEM)), -14 - i * 1.5, 15 + (i % 2) * .4, z1(-14 - i * 1.5, 15), .3, r.uniform(1.6, 3.2), 1.57 + r.uniform(-.05, .05))
    # sonradan yapılan güney suru
    for a, b, h, s in (((-52, 21), (-32, 19.5), 2.4, 1), ((-32, 19.5), (-10, 19), 3.0, 2)): yd(B, a, b, h, 1.6, [], MO, z1(*a), s, 1.4, 1.5, MO)
    burcd(B, z1, -31, 20.5, 3.0, 3.6, 'kare', 0, MO, MO, 3, False, 5)
    levha(B, 5.4, 15.5, .25, 0, 'ALA KAPI'); levha(B, -4.6, 31, -.35, z1(-4.6, 31), 'ANAVARZA'); bank(B, -7, 26, 1.2, z1(-7, 26)); return B
def cadde_():
    B = Builder(); r = random.Random(7); za, zb = -12, -131
    for s in (-1, 1):   # iki döşeli şerit, ortada toprak bant
        yatay(B, boya('#b3a682', 'toprak'), [(s * 3, za), (s * 11.4, za), (s * 11.4, zb), (s * 3, zb)], .015); z = za - .2
        while z > zb + 1.2:
            q = r.uniform(.85, 1.25); x = 3.1
            while x < 10.4:
                w = r.uniform(1.2, 2.1); r.random() < (.95 if z > -80 else .8) and B.box(r.choice((DK, DK, OT, TK)), (s * min(x + w / 2, 10.9), .035 + r.uniform(-.014, .014), z - q / 2), (w - .06, .1, q - .06)); x += w
            z -= q
        for z in np.arange(za - 1, zb, -2.4): B.box(OT, (s * 11.75, .1, z), (.62, .34, 2.34)); r.random() < .7 and B.box(TK, (s * 2.75, .05, z), (.45, .24, 2.3))
        a, b = ((13.2, za - 2), (13.2, zb)) if s > 0 else ((-13.2, zb), (-13.2, za - 2)); cadde(B, z1, a, b, 4.3, 5.6, .33, 'kskdkk.kdksk.kkd', PEM, tur='korint', kai=.0, H=None); d_ = 2.15; a2, b2 = ((a[0], a[1] - d_), b) if s > 0 else (a[:1] + (a[1] + d_,), b); cadde(B, z1, a2, b2, 4.3, 5.6, .33, 'kkd.kbkkdk.kk', GRN, tur='korint')
        # revak arkasındaki dükkân duvarları
        zz = za - 4; i = 0
        while zz > zb + 8: L = r.uniform(5, 9); h = r.uniform(.5, 1.6); p, q = (s * 18.2, zz), (s * 18.2, zz - L); yd(B, *((p, q) if s < 0 else (q, p)), h, .75, s=100 + i, am=.5, y=0, mat=r.choice((MO, TS))) if not (s < 0 and -36 < zz - L < -20 or s < 0 and -36 < zz < -22) and not (s > 0 and (-28 < zz < -14 or -28 < zz - L < -14)) else None; zz -= L + r.uniform(1.6, 3); i += 1
    dag(B, r, 46, lambda q: (q.choice((-1, 1)) * q.uniform(14.6, 17), q.uniform(zb, za - 6)), (OT, TS, TK, BYZ)); dag(B, r, 14, lambda q: (q.uniform(-1.8, 1.8), q.uniform(zb, za - 20)), (OT, TS))
    for _ in range(26): x, z = r.choice((-1, 1)) * r.uniform(14.6, 16.6), r.uniform(zb, za - 6); devrik(B, r.choice((PEM, GRN)), x, z, z1(x, z), .33, r.uniform(1.2, 3.6), r.uniform(0, 3.1))
    for x, z in ((-12.6, -46.4), (12.6, -61.6)): kolon(B, PEM, x + .9 * (1 if x < 0 else -1), z, 0, .9, .4, 'korint', True, False, 16, kab=False, kir=.8)
    levha(B, 2.0, -21, .2, .0, 'SÜTUNLU|CADDE'); bank(B, -1.4, -58, pi / 2, 0); bank(B, 1.4, -96, -pi / 2, 0); return B
def bati():
    B = Builder(); r = random.Random(12)
    # Thetis mozaiği: havuz tabanı
    x0, x1, z0, z9, y = -50, -38, -24, -10, -.62; B.face(MZ, [(x0 + 1.6, .06, z9 - 1.6), (x1 - 1.6, .06, z9 - 1.6), (x1 - 1.6, .06, z0 + 1.6), (x0 + 1.6, .06, z0 + 1.6)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(-44, 99, -17))
    yatay(B, DK, [(x0, z0), (x1, z0), (x1, z9), (x0, z9)], .03)
    for a, b, w, d in ((-44, z9 - 1.35, 8.78, .5), (-44, z0 + 1.35, 8.78, .5), (x0 + 1.35, -17, .5, 11.8), (x1 - 1.35, -17, .5, 11.8)): B.box(BYZ, (a, .24, b), (w, .46, d))
    for i in range(4):
        for a in (x0 + .5, x1 - .5): z = z0 + 1 + i * 4; h = (2.6, .8, 1.6, .5)[(i + (a > -44) * 2) % 4]; kolon(B, BYZ, a, z, .03, 3.0, .22, 'ion', True, False, 14, kab=h > 2, kir=None if h > 2 else h)
    for p, q, h in (((x0 - .5, z0 - .6), (x0 - .5, z9 + .6), 1.2), ((x1 + .5, z0 - .6), (x0 - .5, z0 - .6), 1.5)): yd(B, *((q, p) if p[0] == q[0] else (p, q)), h, .6, s=4, am=.5)
    levha(B, -40, -8, .3, z1(-40, -8), 'HAVUZ|MOZAİĞİ')
    # hamam: tuğla kemerli yüksek kalıntılar, külhan ayakları
    a, b, c, d, y = -62, -28, -76, -46, .12; yatay(B, boya('#c9b79a', 'toprak'), [(a, c), (b, c), (b, d), (a, d)], y)
    yd(B, (a, d), (b, d), 3.4, 1.5, [ac(8, 2.2, 1.9, 'kemer'), ac(22, 2.4, 2.0, 'kemer')], TGL, y, 11, 1.8, ust=MO); yd(B, (b, d), (b, c), 2.4, 1.5, [ac(15, 2.6, 1.8, 'kemer')], TGL, y, 12, 1.6, ust=MO); yd(B, (b, c), (a, c), 7.2, 1.6, [ac(7, 3.6, 3.6, 'kemer'), ac(17, 5.0, 4.0, 'kemer'), ac(27, 3.6, 3.6, 'kemer')], TGL, y, 13, 2.2, ust=MO); yd(B, (a, c), (a, d), 4.4, 1.5, [ac(9, 2.4, 2.4, 'kemer'), ac(21, 2.4, 2.4, 'kemer')], TGL, y, 14, 2.4, ust=MO)
    yd(B, (-45, -60), (-45, c + 1.7), 5.4, 1.3, [ac(6, 2.6, 2.6, 'kemer')], TGL, y, 15, 2.4, ust=MO); yd(B, (a + 1.6, -61), (-45.2, -61), 3.0, 1.3, [ac(7, 2.2, 1.9, 'kemer')], TGL, y, 16, 1.4, ust=MO)
    for i in range(7):
        for j in range(6): r.random() < .86 and (lambda q: B.box(TGL, (-42.6 + i * 1.15, y + q / 2 - .02, -73.4 + j * 1.15), (.4, q, .4)))(r.uniform(.3, .66))
    dag(B, r, 34, lambda q: (q.uniform(-60, -30), q.choice((q.uniform(-59, -56), q.uniform(-50, -48)))), (TGL, MO, TS), y=lambda *_: y); levha(B, -31, -42.6, .1, z1(-31, -42.6), 'HAMAM')
    # Havariler Kilisesi: üç nefli bazilika, doğuda apsis; sökülmüş Roma bloklarıyla
    a, b, c, d, y = -60, -28, -116, -95, .12; yatay(B, DK, [(a, c), (b, c), (b, d), (a, d)], y)
    yd(B, (a, d), (b, d), 1.7, .9, [ac(8, 1.6, 1.1), ac(24, 1.6, 1.1)], KG, y, 31, .7); yd(B, (b, c), (a, c), 2.2, .9, [ac(16, 1.6, 1.4)], KG, y, 32, .9); yd(B, (a, c), (a, d), 2.6, .9, [ac(4, 1.6, 1.9), ac(10.5, 2.4, 2.1), ac(17, 1.6, 1.9)], KG, y, 33, .6)
    yd(B, (b, d), (b, -101), 2.0, .9, [], KG, y, 34, .6); yd(B, (b, -110), (b, c), 1.8, .9, [], KG, y, 35, .6); K = [(b + 4.5 * cos(q), -105.5 + 4.5 * math.sin(q)) for q in np.linspace(-pi / 2, pi / 2, 8)]
    for i, (p, q) in enumerate(zip(K[::-1], K[::-1][1:])): yd(B, p, q, 1.6 + .35 * (i % 3), .8, s=40 + i, am=0, dip=1.4, y=y, mat=KG)
    yatay(B, DK, [(b - .02, -110)] + K + [(b - .02, -101)], y + .1)
    for i in range(8):
        for z in (-101.2, -109.8): x = -56.4 + i * 3.6; h = (3.6, .6, 1.4, .4, 2.2, .8, 3.6, .5)[(i * 3 + (z < -105)) % 8]; B.box(BYZ, (x, y + .16, z), (.95, .34, .95)); kolon(B, r.choice((GRN, PEM, BYZ)), x, z, y + .32, 3.6, .27, 'korint', True, False, 16, kab=h > 3, kir=None if h > 3 else h, kmat=BYZ)
    dag(B, r, 24, lambda q: (q.uniform(-58, -31), q.choice((q.uniform(-114, -112), q.uniform(-99, -97.4)))), (KG, OT, BYZ), y=lambda *_: y)
    for i in range(6): x, z = -58 + i * 5, -92.6; B.box(OT, (x, z1(x, z) + .4, z), (2.0, .8, .7)); B.box(OT, (x, z1(x, z) + .84, z), (2.1, .14, .82))
    levha(B, -25, -93, .5, z1(-25, -93), 'HAVARİLER|KİLİSESİ'); return B
def etek():
    B = Builder(); r = random.Random(22); TT.ciz(B, OT, DK, TS, merd=4, n=54, yik=.42, tohum=5, giris=0, kanat=True); B.push(yercer(TT.cx, TT.cz, TT.yaw, TT.y)); [iritas(B, TS, a, b, 1.2, .8, k, y=lambda x, z: -.1) for k, (a, b) in enumerate((((-9, 7.4), (-2.6, 7.4)), ((2.6, 7.4), (9, 7.4))))]; B.pop(); dag(B, r, 16, lambda q: (q.uniform(35.6, 39.5), q.choice((-1, 1)) * q.uniform(3, 9) + 4), (OT, TS), y=lambda *_: .42)
    levha(B, 31.4, -3, -pi / 2, z1(31.4, -3), 'TİYATRO')
    # nekropol: lahitler ve kayaya oyulmuş mezar
    for x, z, w in ((37, 33.4, .2), (41, 36.4, -.3), (32.6, 36.6, .5), (45, 33, .1), (39, 41.6, 1.3), (47.4, 38.4, -.2)):
        B.push(yercer(x, z, w, z1(x, z))); B.box(TS, (0, .14, 0), (2.7, .5, 1.5)); B.box(OT, (0, .9, 0), (2.25, 1.05, 1.1)); B.box(OT, (0, .6, 0), (2.32, .1, 1.18)); B.push(tr(r.uniform(-.1, .25), 1.42, 0) @ ry(r.uniform(-.1, .16))); kesit(B, OT, [(-.68, 0), (.68, 0), (.68, .16), (0, .52), (-.68, .16)], -1.25, 1.25) if False else (B.box(OT, (0, .08, 0), (2.45, .18, 1.3)), B.box(OT, (0, .24, 0), (2.4, .16, .86)), B.box(OT, (0, .36, 0), (2.35, .1, .4))); B.pop(); B.pop()
    B.push(yercer(52.4, 34, -pi / 2, z1(50.5, 34))); M, L = cerceve((-4, 0), (4, 0), -.2); B.push(M); nisduv(B, KY, L, -1, yikik(4.6, .9, .4, 6), 2.6, [ac(2, 1.0, 1.7, y0=.6, kor=1.7), ac(5.6, 1.5, 1.3, 'kemer', y0=.5, kor=1.2)], KY, KY, KY, adim=.8); B.pop(); B.pop()
    [kayac(B, KX, x, z1(x, z) - .8, z, R, H, 30 + i) for i, (x, z, R, H) in enumerate(((54, 41, 2.6, 5), (54.4, 27.6, 2.4, 5.4), (55.5, 34, 3.4, 5.4), (50.4, 45.6, 1.7, 2.2)))]; levha(B, 35, 29, .2, z1(35, 29), 'NEKROPOL')
    # kaya merdiveni
    P = YK[1][0]
    for (a, b, c), (d, e, f) in zip(P[2:], P[3:]):
        L = math.dist((a, b), (d, e)); n = int(L / .62); w = math.atan2(d - a, e - b)
        for i in range(n): u = (i + .5) / n; r.random() < .93 and (B.push(tr(a + (d - a) * u, c + (f - c) * u - .1, b + (e - b) * u) @ ry(w)), B.box(r.choice((KY, TS, TK)), (r.uniform(-.12, .12), 0, 0), (r.uniform(2.1, 2.7), .34, .5)), B.pop())
    for i, (x, z, R, H) in enumerate(((50, -24, 1.8, 2.6), (60.6, -36, 2.0, 3.4), (57.4, -50, 1.6, 2.2), (70.6, -62, 2.4, 3.8), (62.6, -73, 1.6, 2.4), (80, -82, 2.4, 4), (75, -95, 2.0, 2.8), (46, -32, 1.4, 1.5))): kayac(B, KX, x, z1(x, z) - .9, z, R, H, 60 + i)
    # yol kenarında kayaya oyulmuş küçük kabartma levhası
    B.push(yercer(65.9, -52.6, -1.88, z1(64.4, -52.6))); kayac(B, KX, 0, -1, -1.9, 2.3, 4.2, 81); B.box(OT, (0, 1.6, .12), (1.3, 1.6, .2)); [B.box(TS, (0, 1.6 + s * .84, .2), (1.5, .12, .3)) for s in (-1, 1)]; [(B.box(OT, (q, 1.45, .25), (.24, .8, .14)), B.lathe(OT, [(0, -.12), (.11, 0), (0, .13)], (q, 2.0, .26), 10)) for q in (-.4, 0, .4)]; B.pop()
    levha(B, 28, -19, .4, z1(28, -19), 'KALE YOLU'); return B
def kale():
    B = Builder(); r = random.Random(31); D_ = 9
    C = [(88.6, -100), (90.6, -62.6), (108, -60.4), (127.4, -60.6), (133.2, -100), (129.4, -137.6)]; Hs = [4.8, 5.6, 6.0, 5.6, 4.6, 5.2]   # avlu suru, dışa bakan yüz dışarıda
    U = [((88.9, -88.2), (90.6, -62.6), (4.6, 5.8), 1), ((90.6, -62.6), (108, -60.4), (5.8, 6), 2), ((108, -60.4), (127.4, -60.6), (6, 5.2), 3), ((127.4, -60.6), (133.2, -100), (5.2, 4.2), 4), ((133.2, -100), (129.4, -137.6), (4.2, 5), 5), ((93.6, -137.6), (88.4, -94.6), (3.2, 4.2), 6)]
    for a, b, h, s in U: surd(B, lambda *_: AY, a, b, 1.7, h, [], s in (2, 3, 4), s, KG, MO, D_, .45)
    for x, z, R, h, t, s in ((90.4, -62.4, 4.0, 7.4, 'yuvarlak', 1), (108, -59.6, 3.8, 7.8, 'yuvarlak', 2), (127.6, -60.4, 4.2, 7.2, 'yuvarlak', 3), (133.4, -100, 3.6, 5.8, 'yuvarlak', 4), (88.2, -80, 3.4, 6.2, 'yuvarlak', 5), (99, -60.6, 3.2, 6.4, 'yuvarlak', 6)): burcd(B, z1, x, z, R, h, t, 0, KG, MO, D_, s != 5, s, AY)
    # girişin iki yanındaki söveler
    for z in (-95.6, -88.6): None
    # I. Toros'un kilisesi: üç nefli küçük yapı, dış duvarda yazıt kuşağı
    y = AY + .12; a, b, c, d = 105, 119, -98, -88; yatay(B, DK, [(a, c), (b, c), (b, d), (a, d)], y + .02)
    yd(B, (a, d), (b, d), 4.4, .9, [ac(5, 1.4, 2.2, 'kemer')], KG, y, 41, 1.2, 1.4); yd(B, (b, c), (a, c), 5.0, .9, [ac(4, .7, 2.6, 'kemer', y0=1.6), ac(9, .7, 2.6, 'kemer', y0=1.6)], KG, y, 42, 1.4, 1.4); yd(B, (a, c), (a, d), 5.6, .9, [ac(5, 1.6, 2.5, 'kemer')], KG, y, 43, 1.0, 1.4)
    for p, q, s in (((b, d), (b, -90.4), 1), ((b, -95.6), (b, c), 2)): yd(B, p, q, 4.0, .9, [], KG, y, 44 + s, .8, 1.4)
    K = [(b + 2.6 * cos(q), -93 + 2.6 * math.sin(q)) for q in np.linspace(-pi / 2, pi / 2, 8)]; [yd(B, p, q, 3.6 + .4 * (i % 2), .7, s=50 + i, am=0, dip=1.4, y=y, mat=KG) for i, (p, q) in enumerate(zip(K[::-1], K[::-1][1:]))]; yatay(B, DK, [(b - .02, -95.6)] + K + [(b - .02, -90.4)], y + .05)
    for M_ in (cerceve((a, d), (b, d), y), cerceve((a, c), (a, d), y)):   # yazıt kuşağı: çift silme arasında harf izleri
        B.push(M_[0]); L = M_[1]
        for s, e in (((0, 3.9), (6.1, L)) if L > 11 else ((0, 3.8), (6.2, L))):
            [B.box(OT, ((s + e) / 2, yy, .05), (e - s - .04, .09, .14)) for yy in (2.62, 3.12)]; u = s + .25
            while u < e - .3: w = r.uniform(.05, .16); B.box(TK, (u, 2.87 + r.uniform(-.03, .03), .012), (w, r.uniform(.2, .32), .05)); u += w + r.uniform(.07, .13)
        B.pop()
    for x in (108.6, 112, 115.4):
        for z in (-91.2, -94.8): h = r.choice((.5, 1.1, 2.0)); B.box(KG, (x, y + h / 2, z), (.75, h, .75))
    # sarnıç, yıkık odalar ve kışla temelleri
    for x, z, w, d_, s in ((99, -76, 9, 7, 1), (116, -74, 12, 7, 2), (102, -116, 10, 8, 3), (122, -114, 8, 11, 4), (110, -126, 11, 7, 5)): temel(B, z1, x, z, .06 * s, w, d_, 1.0 + .2 * s, 2, 'moloz', s)
    B.box('koyu', (124, AY + .1, -90), (3.2, .04, 2.4)); [B.box(TK, (124 + p, AY + .2, -90 + q), (w, .5, e)) for p, q, w, e in ((0, 1.45, 4.2, .5), (0, -1.45, 4.2, .5), (1.85, 0, .5, 2.4), (-1.85, 0, .5, 2.4))]
    dag(B, r, 60, lambda q: (q.uniform(93, 129), q.uniform(-134, -66)), (KG, MO, TK)); [kayac(B, KX, x, z1(x, z) - .5, z, R, H, 90 + i) for i, (x, z, R, H) in enumerate(((97, -106, 1.6, 1.3), (127, -124, 2.2, 1.7), (118, -132, 2.0, 1.6), (103, -134, 2.4, 2.2), (94, -128, 1.8, 1.8)))]
    # iç kale: dar boynun ötesinde kare kule ve surlar (yürünmez)
    Y = z1(114, -160); B.push(yercer(114, -158, .12, Y)); X, Z = 5.2, 5.6
    for p, q, h, O, s in (((-X, Z), (X, Z), 13.5, [ac(5.2, 1.0, 9.2, 'kemer', y0=7.6), ac(3, .5, 4.6, y0=3.4)], 1), ((X, Z), (X, -Z), 14.5, [ac(5.5, .9, 9.4, 'kemer', y0=7.8)], 2), ((X, -Z), (-X, -Z), 12, [], 3), ((-X, -Z), (-X, Z), 14.8, [ac(5.5, .9, 9.4, 'kemer', y0=7.8)], 4)): yd(B, p, q, h, 1.6, O, KG, 0, 60 + s, 1.8, 7, MO)
    B.pop()
    N = [(107, -164), (98, -176), (102, -196), (116, -206), (132, -194), (134, -174), (121, -163)]
    for i, (p, q) in enumerate(zip(N, N[1:])): surd(B, z1, q, p, 1.6, (6.0, 6.6), [], True, 70 + i, KG, MO, 9, .5); i and burcd(B, z1, *p, 3.4, 8.4, 'yuvarlak', 0, KG, MO, 10, True, 80 + i)
    levha(B, 101.4, -88.6, -.9, z1(101.4, -88.6), 'KALE'); levha(B, 109, -85.4, .1, z1(109, -85.4), 'TOROS|KİLİSESİ'); bank(B, 95.4, -72, -pi / 2, z1(95.4, -72)); return B
def yar():
    """Kayalığın çıplak kaya yüzü: arazinin üstüne giydirilen pürüzlü örtü; yol, tiyatro ve düzlüklerde toprağın altına iner"""
    B = Builder(); q = 1.55; X = np.arange(36, 142, q); Z = np.arange(-226, 92, q); x, z = np.meshgrid(X, Z, indexing='ij'); h = zemin(x, z); g = np.hypot(*np.gradient(h, q)); a, k = yolk(x, z)
    m = yumusak((g - .42) / .45) * yumusak((a - 1.7) / 2.6) * yumusak((np.hypot(x - TT.cx, z - TT.cz) - TT.R1 - 1.0) / 3) * yumusak((cokuz(x, z, AV) - .2) / 2.5) * yumusak((h - .8) / 1.6)
    s_ = 1 - np.abs(fgur(x * .11, z * .11, h * .05, 31)) * 1.6; y = h - .3 + m * (.75 + 1.5 * s_ + .9 * fgur(x * .4, z * .4, 0, 32) + .5 * np.sign(np.sin(h * 1.3 + 2 * fgur(x * .07, z * .07, 0, 33)))); y = np.maximum(y, h - .3); P = lambda i, j: V(x[i, j], y[i, j], z[i, j]); U = lambda i, j: (z[i, j] * .9 + x[i, j] * .35, h[i, j] + x[i, j] * .45)
    for i in range(len(X) - 1):
        for j in range(len(Z) - 1):
            C = ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)); max(m[c] for c in C) > .06 and B.face(KX, [P(*c) for c in C], [U(*c) for c in C], toward=V(x[i, j], 9999, z[i, j]), smooth=True)
    return B
def model(): return {'yar': yar(), 'kapi': kapi_(), 'cadde': cadde_(), 'bati': bati(), 'etek': etek(), 'kale': kale()}
def serp(r):
    L = []; KU = [([(-13, 10), (13, 10), (13, -10), (-13, -10)], 0), ([(-11.8, -12), (-2.6, -12), (-2.6, -131), (-11.8, -131)], .2), ([(11.8, -12), (2.6, -12), (2.6, -131), (11.8, -131)], .2), ([(-51, -9), (-37, -9), (-37, -25), (-51, -25)], .5), ([(-63, -45), (-27, -45), (-27, -77), (-63, -77)], .4), ([(-61, -94), (-22.6, -94), (-22.6, -117), (-61, -117)], .4), ([(104, -87), (122.4, -87), (122.4, -99), (104, -99)], .5)]
    bos = lambda x, z, m=.4: float(yk_(np.array(x), np.array(z))) > m and all(float(cokuz(np.array(x), np.array(z), p)) > q for p, q in KU) and np.hypot(x - TT.cx, z - TT.cz) > TT.R1 + 1
    for _ in range(9000): x, z = r.uniform(-68, 56), r.uniform(-134, 60); bos(x, z) and L.append((r.choice(('ot', 'ot', 'kuruot', 'cicek')), x, z, r.uniform(.16, .42), r.uniform(.9, 1.1)))
    for _ in range(1900): x, z = r.uniform(90, 131), r.uniform(-136, -64); bos(x, z) and L.append((r.choice(('kuruot', 'ot', 'kuruot')), x, z, r.uniform(.18, .45), r.uniform(.9, 1.1)))
    for _ in range(420): x, z = r.uniform(52, 165), r.uniform(-230, 80); bos(x, z, 2.4) and float(cokuz(np.array(x), np.array(z), AV)) > 3 and L.append((r.choice((7, 15, 15, 7)), x, z, r.uniform(.6, 1.7), 1))
    for x, z, k in ((-16, 28, 11), (22, 38, 11), (-26, 34, 5), (24, -38, 11), (28, -66, 11), (33, -96, 5), (-30, -84, 11), (-66, -34, 5), (24, -120, 11), (-24, -6, 11), (124, -80, 15), (98, -124, 15)): L.append((k, x, z, r.uniform(3.8, 6.2) if k != 15 else 1.6, 1))
    for _ in range(700): a, q = r.uniform(0, 2 * pi), r.uniform(190, 900); x, z = q * cos(a), -50 + q * math.sin(a); L.append((r.choice((5, 4, 11, 8, 13)), x, z, r.uniform(4, 9), .9))
    return L
DURAK = [('kapi', 1.5, .08, 13.4), ('cadde', 0, None, -34), ('mozaik', -44, None, -6.4), ('hamam', -36, .12, -53), ('kilise', -34, .12, -105.5), ('tiyatro', 34.6, None, 4), ('nekropol', 41, None, 30), ('merdiven', 61.4, None, -47), ('toros', 109, None, -84.6), ('kale', 112, None, -130)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
