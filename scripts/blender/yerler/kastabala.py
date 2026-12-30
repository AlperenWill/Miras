"""Kastabala - Hierapolis (Osmaniye): sütunlu cadde, propylon, dükkânlar, tiyatro, hamam, iki kilise, Bodrum Kalesi ve kayaya kesilmiş geçit.
Kaynak: docs/YENILEME-AKDENIZ.md. Cadde 11 m genişlikte (yayınlardan). Caddenin boyu, yapılar arası uzaklık, kiliselerin ve hamamın yeri küçültülmüş ve yaklaşıktır. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su'}; TS = boya('#e2d3b4', 'kesme'); TK = boya('#cbb894', 'kesme'); OT = boya('#ece0c6', 'kirectasi'); MO = boya('#cdbf9f', 'moloz'); KY = boya('#efe9de', 'kaya'); DK = boya('#d9cfba', 'doseme'); KX = boya('#cfb99e', 'kayalik'); PUD = boya('#d3b9ad', 'mermer'); GRN = boya('#a99fa3', 'mermer'); BYZ = boya('#e9e2d3', 'mermer'); TGL = boya('#e0c2a4', 'tugla'); KG = boya('#d9ccb2', 'kesme')
TT = Tiyatro(-22, 52, 0, .3, 8.0, [11, 8], RS=.70, HS=.40, PO=1.1, asa=.10, diaz=1.9, dh=.9, on=1.0)
KP = [(-6, -34), (22, -32), (42, -42), (48, -62), (43, -90), (20, -100), (-6, -94), (-15, -64)]; AV = [(5, -56), (30, -54), (34, -72), (25, -83), (6, -80)]; AY = 28.0   # kale tepesi ve üst avlu
SR = [(58, -44), (92, -34), (140, -56), (150, -110), (104, -150), (40, -146), (40, -108), (57, -92)]   # geçidin doğusundaki sırt
BAS = (-79, 0, 3, -1.25)
SINIR = [(-88, 14), (-88, -46), (-30, -46), (-28, -70), (-12, -100), (30, -100), (44, -104), (62, -104), (64, -40), (92, -22), (92, 24), (76, 52), (30, 56), (14, 78), (-60, 78), (-76, 52)]
GEC = [(60, -4, 0), (57, -24, .8), (53, -46, 2.4), (52.5, -74, 4.2), (49, -100, 5.0)]
YK = [([(-86, 0, 0), (78, 0, 0)], 10.4), (GEC, 4.6), ([(-22, -4, 0), (-21, -36, 2.2), (-15.6, -60, 7.4), (-9.6, -82, 12.4), (8, -92, 17.4), (27, -89, 22.6), (37.4, -78, 26.6), (35.4, -69, 28), (28, -68, 28)], 2.8),
      ([(8, 4, 0), (9, 30, .2), (6, 62, .3), (-22, 66, .3)], 2.8), ([(6, 62, .3), (36, 48, .3), (46, 38, .4)], 2.4), ([(-62, 4, 0), (-60, 22, .2)], 2.6), ([(-54, -4, 0), (-54, -20, .4)], 2.6)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK]; EG, yk_ = yolag(YOL)
ISIK = {'cadde': (4096, 24), 'dukkan': (4096, 24), 'tiyatro': (4096, 24), 'yapilar': (4096, 26), 'kale': (4096, 26), 'yar': (2048, 18)}; GUNES = ((-.42, .6, .62), 3.1, (1, .95, .85)); LAMBA = []; TAVAN = 300; ADIM = .22
def yolk(x, z, K=None):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in K or YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
HM = [(-80, 24), (-50, 24), (-50, 50), (-80, 50)]; KK = [(-74, -40), (-40, -40), (-40, -20), (-74, -20)]; GK = [(36, 24), (70, 24), (70, 42), (36, 42)]
DUZ = [([(-86, 15), (82, 15), (82, -14), (-86, -14)], 0, 5), (HM, .2, 4), (KK, .4, 4), (GK, .4, 4)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = .35 * fgur(x * .05, z * .05, 0, 1) + .12 * fgur(x * .22, z * .22, 0, 2); r = np.hypot(x, z + 20); h = .8 * g + 3.2 * yumusak((-z - 16) / 60)
    e = 4 * fgur(x * .06, z * .06, 0, 5) + 1.4 * fgur(x * .19, z * .19, 0, 6); d = np.maximum(-cokuz(x, z, KP) + e * .6, 0); yar_ = np.abs(fgur(x * .08, z * .08, 0, 9))
    h = h + 33 * (1 - np.exp(-d / 12.5)) * (1 - .16 * yar_ * yumusak(d / 5)) + 1.6 * fgur(x * .16, z * .16, 0, 7) * yumusak(d / 6)
    d = np.maximum(-cokuz(x, z, SR) + e, 0); h = np.maximum(h, 3 + (15 + 7 * yumusak((x - 80) / 50)) * (1 - np.exp(-d / 8)) + 1.6 * fgur(x * .13, z * .13, 0, 17) * yumusak(d / 6))
    # geçidin iki dik yüzü
    a, k = yolk(x, z, [(GEC, 5.0)]); b = yumusak((-z - 42) / 6) * yumusak((z + 98) / 8); h = np.maximum(h, k + (11 + 2.5 * fgur(x * .2, z * .2, 0, 12)) * yumusak(a / 1.7) * yumusak((9 - a) / 5) * b)
    w = yumusak(1 - cokuz(x, z, AV) / 7); h = h * (1 - w) + (AY + .25 * g) * w
    a, k = yolk(x, z); w = yumusak((np.where(k > 3, 3.6, 5) - a) / np.where(k > 3, 2.8, 5)); w = np.where((k < 6) & (z < -40) & (x > 40), yumusak(1 - a / 1.7), w); h = h * (1 - w) + k * w
    for P, y, f in DUZ: w = yumusak(1 - cokuz(x, z, P) / f); h = h * (1 - w) + y * w
    h = TT.zemin(h, x, z, dolgu=6, on_=14, tepe=1)
    # ova, Ceyhan ve uzak Toroslar
    return h + yumusak((r - 1100) / 2400) * 520 * np.maximum(.3 + 1.0 * fgur(x * .0011, z * .0011, 0, 21), 0) * yumusak((-z + 900) / 1800) + yumusak((r - 240) / 500) * 14 * np.maximum(fgur(x * .006, z * .006, 0, 8), 0) * yumusak((-z + 100) / 300)
z1 = sf(zemin); renk = akrenk(yk_, None, .5, ot=('#8f9048', '#b8a05c'), tas='#c4b6a2', uz=('#7f8c4c', 220, 420), kayak=(.86, .12)); ARAZI = dict(cx=6, cz=-20, yari=125, R=3400, n=420, mal='cim', isik=140)
def kis(a, b, e=.015):
    L = math.dist(a, b); u, v = (b[0] - a[0]) / L * e, (b[1] - a[1]) / L * e; return (a[0] + u, a[1] + v), (b[0] - u, b[1] - v)
def yd(B, a, b, h, t, O=(), mat=None, y=0, s=1, am=.8, dip=.7, ust=TK, adim=1.2, ic=None):
    M, L = cerceve(*kis(a, b), y); B.push(M); g = yikik(h, am, .45, s) if am else (lambda x: h); f = lambda x: max(.4, g(x), max([q['y1'] + (q['x1'] - q['x0']) / 2 * (q['b'] != 'duz') + .6 for q in O if q['x0'] - .5 < x < q['x1'] + .5], default=0)); nisduv(B, mat or TS, L, -dip, f, t, list(O), ic or mat or TS, ust, MO, adim=adim); B.pop()
def ac(c, w, h, b='duz', **q): return dict(x0=c - w / 2, x1=c + w / 2, y0=q.get('y0', 0), y1=h, b=b, **({'kor': q['kor']} if 'kor' in q else {}))
def dag(B, r, n, yer_, mats, a=(.5, 1.3), y=z1):
    for _ in range(n):
        x, z = yer_(r); s = (r.uniform(*a), r.uniform(.35, .7), r.uniform(.45, .85)); B.push(tr(x, y(x, z) + s[1] * .34, z) @ ry(r.uniform(0, 3.1)) @ rx(r.uniform(-.2, .2)) @ rz(r.uniform(-.2, .2))); B.box(r.choice(mats), (0, 0, 0), s); B.pop()
def arsi(B, m, c, y, R, z, n=12, w=.45):
    for i in range(n):
        a = pi * (i + .5) / n
        for R_, w_, d_ in ((R + w * .32, w * .62, .1), (R + w * .82, w * .36, .2)): B.push(tr(c + R_ * cos(a), y + R_ * math.sin(a), z) @ rz(a - pi / 2)); B.box(m, (0, 0, d_ / 2), (pi * (R_ + w_ / 2) / n + .004, w_, d_)); B.pop()
def cadde_():
    B = Builder(); r = random.Random(7); xa, xb = -78, 66
    yatay(B, boya('#b3a27c', 'toprak'), [(xa, 5.0), (xb + 10, 5.0), (xb + 10, -5.0), (xa, -5.0)], .012); x = xa   # iri, düzensiz döşeme
    while x < xb + 8:
        w = r.uniform(1.0, 1.6); z = -4.7 + r.uniform(0, .5)
        while z < 4.4:
            q = min(r.uniform(.8, 1.7), 4.9 - z); (r.random() < (.95 if x > -50 else .7) and q > .4) and (B.push(tr(x + w / 2, .03 + r.uniform(-.014, .014), z + q / 2) @ ry(r.uniform(-.03, .03))), B.box(r.choice((DK, OT, DK, TK)), (0, 0, 0), (w - .07, .1, q - .07)), B.pop()); z += q
        x += w
    H, R = 6.8, .43
    for s, D in ((-1, 'kd.kkdskd.kskdkbskssskksbdkk.dkskd.kdkkd'), (1, 'd.kkd.kdk.dkkdsk.kbdksk.dkkskd.kd.kkdkd.')):   # -1: kuzey sırası, kale tarafı
        z = s * 5.75; n = len(D)
        for x in np.arange(xa + 2, xb + 2, 2.4): r.random() < .93 and B.box(r.choice((OT, TK)), (x, .1, s * 5.35), (2.32, .34, .62)); r.random() < .9 and B.box(OT, (x, .12, z + s * .5), (2.34, .4, .9))
        for i, d in enumerate(D):
            x = xa + 3 + i * 3.45; m = r.choice((PUD, OT, PUD, GRN)); y = .3
            if d == '.': continue
            B.box(OT, (x, y + .16, z), (1.24, .36, 1.24))
            if d == 'd': B.lathe(OT, [(R * 1.38, .34), (R * 1.38, .5), (R * 1.1, .62), (0, .64)], (x, y, z), 16); continue
            kir = {'k': H * (.16 + .55 * ((i * 7 + s) % 11) / 11), 'b': 5.2}.get(d); kolon(B, OT, x, z, y + .3, H, R, 'korint', True, False, 18, gov=m, kab=d == 's', kir=kir)
            if d in 'sb': B.box(OT, (x, 3.4, z - s * .5), (.52, .34, .62)); B.box(OT, (x, 3.62, z - s * .52), (.62, .12, .72))   # caddeye bakan heykel konsolu
        # ayakta kalan bir saçaklık parçası
    x = xa + 3 + 18 * 3.45; B.push(tr(x, .3 + .3 + H, -5.75)); sacak(B, OT, -.55, 2 * 3.45 + .55, 0, .4, 1.35); B.pop()
    for _ in range(24): x, s = r.uniform(xa, xb), r.choice((-1, 1)); devrik(B, r.choice((PUD, OT, GRN)), x, s * r.uniform(6.9, 8.6), .02, .42, r.uniform(1.2, 3.4), r.uniform(1.2, 1.9), r.uniform(-.03, .03))
    bloklar(B, z1, lambda q: (q.uniform(xa, xb), q.choice((-1, 1)) * q.uniform(6.8, 9.2)), 54, 5, (OT, TK, BYZ), .4)
    devrik(B, PUD, -34, 3.6, .08, .42, 4.6, 1.2); B.push(yercer(-31, 3.2, .4, .3)); B.push(rx(1.3)); baslik(B, OT, 0, 0, 0, .43, 1.0, 'korint'); B.pop(); B.pop()   # 2023 depreminde düşen sütunun temsili
    # propylon: caddenin doğu ucundaki anıtsal kapı
    X = 70.6
    for z, h in ((-5.4, 7.6), (-1.95, 7.6), (1.95, 7.6), (5.4, 4.0)): B.box(OT, (X, .75, z), (1.7, 1.5, 1.5)); B.box(OT, (X, 1.52, z), (1.9, .18, 1.7)); kolon(B, OT, X, z, 1.6, h if h > 5 else 7.6, .5, 'korint', True, False, 20, gov=GRN, kab=h > 5, kir=None if h > 5 else h)
    B.push(cerceve((X, 1.95), (X, -5.4), 9.2)[0]); sacak(B, OT, -.6, 7.95, 0, .5, 1.7); B.pop()
    yd(B, (74.6, 8.6), (74.6, -8.6), 6.4, 1.2, [ac(3.3, 1.9, 3.1), ac(8.6, 3.2, 3.7, 'kemer'), ac(13.9, 1.9, 3.1)], TS, 0, 9, 1.6, ust=OT)
    for y, s in ((0, 1),): B.push(cerceve((74.6, 8.6), (74.6, -8.6), 0)[0]); arsi(B, OT, 8.6, 3.7, 1.6, 0, 14, .55); [soge(B, OT, ac(c, 1.9, 3.1), .16, 0) for c in (3.3, 13.9)]; B.pop(); B.push(cerceve((73.4, -8.6), (73.4, 8.6), 0)[0]); arsi(B, OT, 8.6, 3.7, 1.6, 0, 14, .55); [soge(B, OT, ac(c, 1.9, 3.1), .16, 0) for c in (3.3, 13.9)]; B.pop()
    dag(B, r, 16, lambda q: (q.uniform(67, 73), q.choice((-1, 1)) * q.uniform(6.6, 9)), (OT, TS, TK))
    levha(B, -75.6, 3.6, -.9, .02, 'KASTABALA'); levha(B, 64.4, -3.4, -.8, .02, 'PROPYLON'); levha(B, -8, 4.0, .3, .02, 'SÜTUNLU|CADDE'); bank(B, -66, -4, 0, .02); bank(B, 26, 4.2, pi, .02); return B
def dukkan_():
    B = Builder(); r = random.Random(17)
    for s in (-1, 1):   # revakın ardındaki dükkân sıraları: ortak arka duvar, aralarda bölmeler
        kes = [(-24.6, -19.4), (-57, -51), (55, 62.4)] if s < 0 else [(5.6, 11), (-65, -59)]; x = -74
        while x < 62:
            w = r.uniform(4.2, 5.6); dolu = not any(a - .4 < x + w and x < b + .4 for a, b in kes)
            if dolu:
                h = r.uniform(.7, 2.6); a, b = (x, s * 9.6), (x + w - 1.0, s * 9.6); g = 14.2; yd(B, *((a, b) if s < 0 else (b, a)), h, .7, [ac((w - 1) / 2, 1.5, 9)] if False else [], r.choice((TS, MO, TK)), 0, int(x) + 99, .6) if r.random() < .55 else None
                p, q = (x + w - .5, s * 10.4), (x + w - .5, s * g); yd(B, *((p, q) if s < 0 else (q, p)), h * r.uniform(.6, 1.2), .6, [], r.choice((TS, MO)), 0, int(x) + 7, .5); p, q = (x, s * (g + .4)), (x + w - .02, s * (g + .4)); yd(B, *((p, q) if s < 0 else (q, p)), h + .5, .7, [], TS, 0, int(x) + 3, .6)
            x += w
    dag(B, r, 40, lambda q: (q.uniform(-72, 50), q.choice((-1, 1)) * q.uniform(10.6, 13)), (OT, TS, MO)); return B
def tiyatro_():
    B = Builder(); r = random.Random(22); TT.ciz(B, OT, DK, TS, merd=6, n=64, yik=.34, tohum=5, giris=0, kanat=True); X = TT.cx; y = TT.y; Z = TT.cz + 7.4
    # sahne binası: dikdörtgen, tek katlı; ön yüzünde nişler ve sütunlar
    yd(B, (X + 11, Z), (X - 11, Z), 3.6, 1.1, [ac(5, 1.5, 2.4), ac(11, 1.9, 2.7, 'kemer'), ac(17, 1.5, 2.4)], TS, y, 5, 1.5, 1.2, OT); yd(B, (X - 11, Z + 1.1 + 4.8), (X + 11, Z + 5.9), 2.0, 1.0, [ac(11, 2.4, 1.4)], TS, y, 6, .9, 1.2, OT)
    for s, x in ((1, X + 11), (-1, X - 11)): p, q = (x, Z + .02), (x, Z + 4.8); yd(B, *((q, p) if s > 0 else (p, q)), 2.4, .9, [ac(2.4, 1.3, 1.5)], TS, y, 8 + s, .8, 1.2, OT)
    for i, h in enumerate((3.4, 1.2, 3.4, 3.4, .8, 2.2)): x = X - 9.2 + i * 3.68; B.box(OT, (x, y + .35, Z - 1.1), (.9, .7, .9)); kolon(B, OT, x, Z - 1.1, y + .7, 3.4, .27, 'korint', True, False, 16, gov=r.choice((PUD, GRN)), kab=h > 3, kir=None if h > 3 else h)
    dag(B, r, 26, lambda q: (X + q.uniform(-11, 11), Z - q.uniform(2, 3.4)), (OT, TS, BYZ), y=lambda *_: y); bloklar(B, z1, lambda q: (X + q.uniform(-16, 22), q.uniform(68.6, 75)), 26, 9, (OT, TS), .3); levha(B, 2.6, 60, .5, z1(2.6, 60), 'TİYATRO'); bank(B, 3.2, 46, pi / 2, z1(3.2, 46)); return B
def bazilika(B, a, b, c, d, y, s, yk, kap):
    """üç nefli kilise; apsis +x yönünde. kap: güney/kuzey duvar kapı tarafı"""
    m = (c + d) / 2; yatay(B, DK, [(a, c), (b, c), (b, d), (a, d)], y + .1); y += .1; L = b - a; R = 3.1
    yd(B, (a, d), (b, d), yk[0], .9, [ac(L * .3, 1.5, 1.8), ac(L * .72, 1.5, 1.8)] if kap > 0 else [ac(L * (i + .5) / 5, 1.0, 2.5, 'kemer', y0=1.3) for i in range(5)], TS, y, s, 1.1, ust=OT); yd(B, (b, c), (a, c), yk[1], .9, [ac(L * .3, 1.5, 1.8), ac(L * .72, 1.5, 1.8)] if kap < 0 else [ac(L * (i + .5) / 5, 1.0, 2.5, 'kemer', y0=1.3) for i in range(5)], TS, y, s + 1, 1.0, ust=OT)
    W = d - c; yd(B, (a, c), (a, d), yk[2], .9, [ac(W * .2, 1.3, 2.0), ac(W * .5, 1.9, 2.4, 'kemer'), ac(W * .8, 1.3, 2.0)], TS, y, s + 2, .9, ust=OT); yd(B, (b, d), (b, m + R + .7), 2.8, .9, [], TS, y, s + 3, .8, ust=OT); yd(B, (b, m - R - .7), (b, c), 3.2, .9, [], TS, y, s + 4, .8, ust=OT)
    K = [(b - .4 + (R + .7) * cos(q), m + (R + .7) * math.sin(q)) for q in np.linspace(-pi / 2, pi / 2, 9)]; yatay(B, DK, [(b - .4, m - R - .6)] + K + [(b - .4, m + R + .6)], y + .02)
    for i, (p, q) in enumerate(zip(K[::-1], K[::-1][1:])): yd(B, p, q, yk[3] - .3 * abs(i - 3.5), .75, [ac(math.dist(p, q) / 2, .6, 2.6, 'kemer', y0=1.4)] if i in (2, 5) else [], TS, y, s + 40 + i, 0, 1.4, ust=OT)
    n = int((L - 5) / 2.9)
    for i in range(n):
        for z in (m - W * .19, m + W * .19): x = a + 3 + i * 2.9; h = (3.4, .7, 1.6, .5, 2.4, 3.4, .9)[(i * 3 + (z > m) * 2 + s) % 7]; B.box(BYZ, (x, y + .14, z), (.9, .3, .9)); kolon(B, r_(s + i).choice((GRN, PUD, BYZ)), x, z, y + .28, 3.4, .25, 'korint', True, False, 14, kab=h > 3, kir=None if h > 3 else h, kmat=BYZ)
r_ = random.Random
def yapilar():
    B = Builder(); r = random.Random(12)
    a, b, c, d, y = -78, -52, 26, 48, .22; yatay(B, boya('#c4b394', 'toprak'), [(a, c), (b, c), (b, d), (a, d)], y)   # hamam: tonozlu mekânlar
    yd(B, (a, d), (b, d), 6.6, 1.6, [ac(6.5, 4.2, 3.4, 'kemer'), ac(18.5, 4.8, 3.6, 'kemer')], TS, y, 11, 2.0, ust=MO); yd(B, (b, d), (b, c), 4.2, 1.5, [ac(5, 2.2, 2.4, 'kemer'), ac(15, 2.6, 2.6, 'kemer')], TS, y, 12, 1.8, ust=MO); yd(B, (b, c), (a, c), 5.0, 1.6, [ac(8, 2.6, 2.6, 'kemer'), ac(20, 3.0, 2.8, 'kemer')], TS, y, 13, 2.0, ust=MO); yd(B, (a, c), (a, d), 7.2, 1.6, [ac(6, 2.4, 2.6, 'kemer'), ac(16, 3.4, 3.2, 'kemer')], TS, y, 14, 2.0, ust=MO)
    yd(B, (-65, c + 1.6), (-65, d - 1.6), 5.6, 1.4, [ac(5, 2.2, 2.4, 'kemer'), ac(13.6, 2.8, 2.8, 'kemer')], TS, y, 15, 2.4, ust=MO); tonoz(B, MO, a + 1.7, -66.5, 40, 46.2, y + 4.2, 'kemer', 12, True)
    for i in range(6):
        for j in range(5): r.random() < .86 and (lambda q: B.box(TGL, (-62.4 + i * 1.1, y + q / 2 - .02, 41 + j * 1.1), (.4, q, .4)))(r.uniform(.3, .66))
    dag(B, r, 26, lambda q: (q.uniform(-62, -54), q.uniform(28.6, 33)), (TGL, MO, TS), y=lambda *_: y); levha(B, -57.4, 23, .2, z1(-57.4, 23), 'HAMAM')
    bazilika(B, -72, -46, -38, -22, .4, 31, (2.6, 3.8, 3.4, 4.6), 1); levha(B, -51.4, -18.4, -.2, z1(-51.4, -18.4), 'KUZEY|KİLİSESİ')
    bazilika(B, 40, 63, 26, 40, .4, 61, (1.6, 2.2, 2.6, 3.4), 1); levha(B, 37.2, 43.4, .4, z1(37.2, 43.4), 'GÜNEY|KİLİSESİ')
    dag(B, r, 30, lambda q: q.choice(((q.uniform(-70, -48), q.uniform(-36.6, -34.6)), (q.uniform(42, 60), q.uniform(27.4, 29)))), (OT, TS, BYZ), y=lambda *_: .5)
    for i, (x, z, w) in enumerate(((-34, -22, .3), (-31, -27, -.2), (26, 30, .5), (29, 35, 1.2))): B.push(yercer(x, z, w, z1(x, z))); B.box(TS, (0, .1, 0), (2.6, .5, 1.4)); B.box(OT, (0, .85, 0), (2.2, 1.0, 1.05)); B.box(OT, (0, .55, 0), (2.28, .1, 1.13)); B.push(tr(.12, 1.38, 0) @ ry(.1)); B.box(OT, (0, .08, 0), (2.4, .18, 1.25)); B.box(OT, (0, .24, 0), (2.35, .16, .84)); B.box(OT, (0, .36, 0), (2.3, .1, .4)); B.pop(); B.pop()   # lahitler
    levha(B, 57.6, -37, -.5, z1(57.6, -37), 'KAYA|GEÇİDİ'); levha(B, -24.4, -30, .4, z1(-24.4, -30), 'BODRUM|KALESİ'); return B
def kale():
    B = Builder(); r = random.Random(31); D_ = 8; Y = lambda *_: AY
    U = [((25, -83), (34, -72.6), (5.2, 6.4), 1), ((33.4, -65.4), (30, -54), (6.2, 6.8), 2), ((30, -54), (5, -56), (6.4, 5.4), 3), ((5, -56), (6, -80), (5.0, 7.0), 4), ((6, -80), (25, -83), (7.2, 5.4), 5)]
    for a, b, h, s in U: surd(B, Y, b, a, 1.6, h, [], s == 3, s, KG, MO, D_, .6)
    for x, z, R, h, t, s in ((30.4, -53.8, 3.6, 8.6, 'yuvarlak', 2), (4.6, -55.6, 3.8, 9.6, 'yuvarlak', 3), (5.6, -80.6, 3.6, 8.2, 'yuvarlak', 4), (25.4, -83.6, 3.4, 8.8, 'yuvarlak', 5), (18, -53.6, 3.0, 7.6, 'yuvarlak', 6)): burcd(B, z1, x, z, R, h, t, 0, KG, MO, D_, s == 3, s, AY)
    for z in (-72.9, -65.1): B.box(KG, (34 if z < -70 else 33.4, AY + 2.4, z), (2.4, 5.6, 1.2))   # giriş söveleri
    y = AY + .1; yd(B, (10, -72), (22, -72), 6.0, 1.1, [ac(3, 1.5, 2.3, 'kemer'), ac(8.6, 1.0, 3.6, 'kemer', y0=2.0)], KG, y, 41, 2.2, 1.2, MO); yd(B, (22, -72), (22, -78.6), 4.6, 1.1, [ac(3.3, 1.2, 2.9, 'kemer', y0=1.4)], KG, y, 42, 1.8, 1.2, MO); yd(B, (10, -78.6), (10, -72), 5.4, 1.1, [], KG, y, 43, 1.8, 1.2, MO)
    for x, z, w, d, s in ((14, -62, 8, 6, 1), (26, -62, 5, 6, 2)): temel(B, z1, x, z, .06 * s, w, d, .9 + .2 * s, 2, 'moloz', s)
    B.box('koyu', (12, AY + .1, -68), (2.6, .04, 1.8)); [B.box(TK, (12 + p, AY + .2, -68 + q), (w, .5, e)) for p, q, w, e in ((0, 1.1, 3.5, .45), (0, -1.1, 3.5, .45), (1.5, 0, .45, 1.8), (-1.5, 0, .45, 1.8))]
    dag(B, r, 40, lambda q: (q.uniform(8, 30), q.uniform(-79, -57)), (KG, MO, TK)); [kayac(B, KX, x, z1(x, z) - .5, z, R, H, 90 + i) for i, (x, z, R, H) in enumerate(((20, -66, 1.6, 1.1), (28, -76, 1.8, 1.4), (9, -60, 1.5, 1.2)))]; levha(B, 25, -70.6, -.6, z1(25, -70.6), 'BODRUM|KALESİ'); bank(B, 22, -58, pi, z1(22, -58))
    # tırmanış yolunda kaya basamakları
    P = YK[2][0]
    for (a, b, c), (d, e, f) in zip(P[1:], P[2:-1]):
        L = math.dist((a, b), (d, e)); n = int(L / 1.15); w = math.atan2(d - a, e - b)
        for i in range(n): u = (i + .5) / n; r.random() < .9 and (B.push(tr(a + (d - a) * u, c + (f - c) * u - .1, b + (e - b) * u) @ ry(w)), B.box(r.choice((KY, TS, TK)), (r.uniform(-.12, .12), 0, 0), (r.uniform(1.9, 2.4), .34, .55)), B.pop())
    # geçidin kaya yüzünde oyulmuş mezar odaları ve nişler
    for x, z, w, yy in ((49.6, -60, pi / 2, 3.3), (55.6, -70, -pi / 2, 3.95), (49.7, -78, pi / 2, 4.3)): B.push(yercer(x, z, w, yy)); M, L = cerceve((-2.6, 0), (2.6, 0), -.2); B.push(M); nisduv(B, KY, L, -1, yikik(4.4, .8, .4, 6), 1.8, [ac(1.5, .95, 1.6, y0=.6, kor=1.4), ac(3.7, 1.1, 1.3, 'kemer', y0=.6, kor=.9)], KY, KY, KY, adim=.8); B.pop(); B.pop()
    return B
def gecit(B):
    """kayaya kesilmiş geçidin iki yüzü: keski izli, hafif içe yatık"""
    P = GEC[1:]; L = [0]; [L.append(L[-1] + math.dist(a[:2], b[:2])) for a, b in zip(P, P[1:])]; n = int(L[-1] / .9)
    def yer(s): return [float(np.interp(s, L, [p[i] for p in P])) for i in range(3)]
    for y_ in (-1, 1):
        G = []
        for i in range(n + 1):
            s = L[-1] * i / n; a, b, c = yer(max(0, s - .4)); d, e, f = yer(min(L[-1], s + .4)); q = math.hypot(d - a, e - b); nx, nz = -(e - b) / q * y_, (d - a) / q * y_; x, z, y = yer(s); H = max(.3, float(z1(x + nx * 5.6, z + nz * 5.6)) - y + .5); R = []
            for j in range(10): v = j / 9; o = 2.3 + .9 * v + .28 * float(fgur(np.array(s * .35), np.array(v * H * .5), 3 * y_, 41)) + .1 * float(fgur(np.array(s * 1.3), np.array(v * H * 1.4), 0, 42)); R.append((V(x + nx * o, y - .35 + v * (H + .35), z + nz * o), (s, v * H)))
            R.append((V(x + nx * 6.2, y + H - .5, z + nz * 6.2), (s, H + 3))); G.append(R)
        for i, (A, C) in enumerate(zip(G, G[1:])):
            t_ = yer(L[-1] * (i + .5) / n)
            for j in range(10): B.face(KX, [A[j][0], C[j][0], C[j + 1][0], A[j + 1][0]], [A[j][1], C[j][1], C[j + 1][1], A[j + 1][1]], toward=V(t_[0], A[j][0][1] + 1.5, t_[1]), smooth=True)
def yar():
    B = Builder(); gecit(B); q = 1.4; X = np.arange(-30, 112, q); Z = np.arange(-150, -22, q); x, z = np.meshgrid(X, Z, indexing='ij'); h = zemin(x, z); g = np.hypot(*np.gradient(h, q)); a, k = yolk(x, z)
    m = yumusak((g - .5) / .45) * yumusak((a - .3) / np.where((x > 40) & (z < -40), 1.0, 2.4)) * yumusak((cokuz(x, z, AV) - .2) / 2.5) * yumusak((h - .8) / 1.6)
    s_ = 1 - np.abs(fgur(x * .11, z * .11, h * .05, 31)) * 1.6; y = h - .3 + m * (.7 + 1.3 * s_ + .8 * fgur(x * .4, z * .4, 0, 32) + .45 * np.sign(np.sin(h * 1.3 + 2 * fgur(x * .07, z * .07, 0, 33)))); y = np.maximum(y, h - .3); P = lambda i, j: V(x[i, j], y[i, j], z[i, j]); U = lambda i, j: (z[i, j] * .9 + x[i, j] * .35, h[i, j] + x[i, j] * .45)
    for i in range(len(X) - 1):
        for j in range(len(Z) - 1):
            C = ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)); max(m[c] for c in C) > .06 and B.face(KX, [P(*c) for c in C], [U(*c) for c in C], toward=V(x[i, j], 9999, z[i, j]), smooth=True)
    return B
def model(): return {'yar': yar(), 'cadde': cadde_(), 'dukkan': dukkan_(), 'tiyatro': tiyatro_(), 'yapilar': yapilar(), 'kale': kale()}
def serp(r):
    L = []; KU = [([(-79, 5.2), (76, 5.2), (76, -5.2), (-79, -5.2)], .1), (HM, -1.4), (KK, -1.4), (GK, -1.4), (AV, -99)]
    bos = lambda x, z, m=.4: float(yk_(np.array(x), np.array(z))) > m and all(float(cokuz(np.array(x), np.array(z), p)) > q for p, q in KU) and np.hypot(x - TT.cx, z - TT.cz) > TT.R1 + .6 and not (TT.cz + 1 < z < TT.cz + 14 and abs(x - TT.cx) < 13)
    for _ in range(9500): x, z = r.uniform(-90, 94), r.uniform(-46, 82); bos(x, z) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.2, .55), r.uniform(.9, 1.1)))
    for _ in range(900): x, z = r.uniform(6, 32), r.uniform(-81, -56); bos(x, z) and L.append((r.choice(('kuruot', 'ot')), x, z, r.uniform(.18, .45), r.uniform(.9, 1.1)))
    for _ in range(420): x, z = r.uniform(-30, 130), r.uniform(-150, -20); bos(x, z, 2.2) and float(cokuz(np.array(x), np.array(z), AV)) > 3 and L.append((r.choice((7, 15, 15, 7, 11)), x, z, r.uniform(.8, 2.4), 1))
    for x, z, k, h in ((-30, -12, 11, 7), (12, -20, 11, 8.5), (30, -24, 11, 6), (-40, -11.6, 5, 5), (22, 20, 11, 7), (30, 16, 5, 6), (-46, 18, 11, 6), (14, 40, 11, 7.5), (76, 16, 11, 7), (70, -20, 11, 6.5), (-84, -20, 11, 7), (-84, 22, 5, 6), (20, 66, 11, 7), (-40, 20.4, 11, 5.4), (-56, 60, 11, 7)): L.append((k, x, z, h, 1))
    for _ in range(800): a, q = r.uniform(0, 2 * pi), r.uniform(120, 900); x, z = q * cos(a), -20 + q * math.sin(a); L.append((r.choice((5, 4, 11, 11, 8, 13)), x, z, r.uniform(4, 9), .9))
    return L
DURAK = [('cadde', -8, None, 0), ('konsol', -2.4, None, -3.2), ('propylon', 65, None, 0), ('gecit', 52.8, None, -56), ('kale', 27, None, -67.6), ('kuzey', -54, None, -19), ('hamam', -60, None, 23.4), ('tiyatro', -14, None, 65.6), ('guney', 42, None, 42.8)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
