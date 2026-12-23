"""Prusias ad Hypium (Düzce, Konuralp) Roma tiyatrosu: yamaca yaslanan yarım daire cavea, yedi merdiven, aslan pençeli oturma sıraları, tonozlu galeriler, yıkık sahne binası.
Kaynak: docs/KONURALP.md. Ölçüler, sıra sayısı, galerilerin yeri, buluntuların yeri ve biçimi, şapel ve çevre temsilîdir. Yamaç = -z, sahne = +z."""
from yer_kit import *
gy.TILE['img:mozaik'] = 1.0; gy.MATS['img:mozaik'] = ('#a8936c', .9, 0); KS = boya('#c4baa6', 'kirectasi'); MD = boya('#cbc3b3', 'mermer-doseme')
R0, RS, HS, N1, N2 = 11.2, .74, .415, 15, 15; PO = 1.25; RD = R0 + 1.3 + N1 * RS; HD = PO + N1 * HS; R2 = RD + 2.2; HE = HD + 1.5 + N2 * HS; RE = R2 + N2 * RS; GX = 28.6; BAS = (3, 0, 40, .05)
SINIR = [(-45, 47), (45, 47), (50, -4), (40, -34), (16, -52), (-16, -52), (-40, -34), (-50, -4)]
ISIK = {'cavea': (3072, 30), 'sahne': (2560, 40), 'cevre': (2048, 24)}; GUNES = ((.45, .72, .5), 3.0, (1, .94, .84)); TAVAN = 200; ADIM = .22
LAMBA = [(s * GX, 2.9, z, 60, (1, .88, .7), .3) for s in (-1, 1) for z in (-3.5, -9.5)]
def yuk(R):
    """Caveanın yüksekliği (yarıçapa göre)"""
    return np.where(R < R0, 0, np.where(R < R0 + 1.3, PO, np.where(R < RD, PO + (R - R0 - 1.3) / RS * HS, np.where(R < R2, HD, np.where(R < RE, HD + 1.5 + (R - R2) / RS * HS, HE + .1)))))
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); R = np.hypot(x, z); ic = np.where(z < 0, yuk(np.where(R < R0 + 1.25, 0, R)) - .55 + .1 * fgur(x * .3, z * .3, 0, 2) * (R > R2), 0); dis = 1 - yumusak((R - RE - 3) / 26); k = yumusak(-z / .9); yan = 1 - yumusak((np.abs(x) - 38) / 26); tepe = HE - .2 + .9 * fgur(x * .05, z * .05, 0, 2)
    h = np.where(R < RE + 1.5, ic, np.where(z < 0, tepe * (1 - .35 * yumusak((R - RE - 6) / 90)), 0)); on = yumusak((z - 14) / 40); h = np.where(z < 0, h * np.where(np.abs(x) < 38.5, 1, 1), h); s = np.where((np.abs(x) > RE + 1.0) & (z > -30) & (z < 22), yumusak((-z + 16) / 34) * tepe * .98, 0); h = np.where((np.abs(x) > RE + 1.0), np.where(z < 0, np.minimum(h, np.maximum(s, 0) + yumusak((-z - 2) / 26) * 9), s * yumusak((np.abs(x) - RE - 1) / 9)), h)
    return h - on * 1.0 * (z > 14) - .012 * np.maximum(0, z - 50) + yumusak((np.hypot(x, z) - 420) / 900) * (120 + 90 * fgur(x * .0022, z * .0022, 0, 5)) + .02 * np.maximum(0, -z - 60) * 1.0 + yumusak((R - 70) / 60) * 1.5 * fgur(x * .02, z * .02, 0, 3)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: (np.abs(np.abs(x) - GX) < 2.3) & (z < .9) & (z > -2.2)
YOL = [([(5, 60), (3, 40), (0, 24), (0, 17)], 3.0), ([(0, 22), (-16, 19), (-19.5, 12), (-18, 3), (-9, 2)], 2.0), ([(0, 22), (16, 19), (19.5, 12), (18, 3), (9, 2)], 2.0), ([(-19.5, 12), (-26, 9), (-GX, 1.2)], 1.6), ([(19.5, 12), (26, 9), (GX, 1.2)], 1.6), ([(26, 9), (40, 12), (46, 0), (44, -14), (36, -26), (20, -37), (0, -41), (-20, -38)], 2.0)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny): n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); g = karis(linr('#5f7c39'), linr('#8d9a52'), n); g = karis(g, linr('#a18f6c'), yumusak((.84 - ny) / .2) * .8); R = np.hypot(x, z); g = karis(g, linr('#a8977a'), yumusak((RE + 1 - R) / 2) * .55 * (z < 8)); g = karis(g, linr('#54703a'), yumusak((R - 150) / 250) * .6); return karis(g, linr('#b3a283'), yumusak((1 + .6 * n - yolu(x, z)) / .9) * .85)
ARAZI = dict(cx=0, cz=-4, yari=66, R=2400, n=300, mal='cim', isik=66)
MERD = [math.radians(a) for a in np.linspace(6, 174, 7)]
def cavea():
    B = Builder(); r = random.Random(3); P = lambda R, a, y: (R * cos(a), y, -R * math.sin(a)); n = 84; da = pi / n; ACI = [i * da for i in range(n + 1)]
    kal = lambda i, a: 1 if i < N1 else .5 + .5 * float(fgur(np.array(cos(a) * 2.4), np.array(math.sin(a) * 2.4), np.array(i * .16), 5)) + .28 * math.sin(a) ** 2 - .022 * (i - N1)
    def halka(m, Ra, Rb, y, a, b, uvR=1): u = (a + b) / 2 * Ra; B.face(m, [P(Ra, a, y), P(Ra, b, y), P(Rb, b, y), P(Rb, a, y)], [(a * Ra, Ra), (b * Ra, Ra), (b * Ra, Rb), (a * Ra, Rb)], toward=V(0, 999, 0))
    def dik(m, R, y0, y1, a, b, ic=True): B.face(m, [P(R, a, y0), P(R, b, y0), P(R, b, y1), P(R, a, y1)], [(a * R, y0), (b * R, y0), (b * R, y1), (a * R, y1)], toward=V(0, (y0 + y1) / 2, 0) if ic else V(*P(999, (a + b) / 2, y0)))
    for a, b in zip(ACI, ACI[1:]): dik(KS, R0, 0, PO - .14, a, b); dik('mermer', R0 - .1, PO - .16, PO, a, b); halka('mermer', R0 - .1, R0 + .25, PO, a, b); halka(MD, R0 + .25, R0 + 1.3, PO, a, b)
    for i in range(N1 + N2):
        ust_ = i >= N1; R = (R2 + (i - N1) * RS) if ust_ else R0 + 1.3 + i * RS; y = (HD + 1.5 + (i - N1) * HS) if ust_ else PO + i * HS; m = KS
        for q, (a, b) in enumerate(zip(ACI, ACI[1:])):
            if any(a - .001 < t < b for t in MERD): pass
            v = kal(i, (a + b) / 2) + r.uniform(-.06, .06)
            if v < .42: continue
            j = r.uniform(-.02, .02) * (1 if not ust_ else 2.2); dik(m, R + .09, y - .02, y + HS - .13 + j, a, b); dik(m, R, y + HS - .13 + j, y + HS + j, a, b); B.face(m, [P(R, a, y + HS - .13 + j), P(R, b, y + HS - .13 + j), P(R + .09, b, y + HS - .13 + j), P(R + .09, a, y + HS - .13 + j)], toward=V(0, -99, 0)); halka(m, R, R + RS + .1, y + HS + j, a, b)
            if ust_: [B.face(m, [P(R, t, y - .3), P(R + RS, t, y - .3), P(R + RS, t, y + HS + j), P(R, t, y + HS + j)], toward=V(*P(R, t + s * .5, y))) for t, s in ((a, -1), (b, 1))]
            if i < N1 and i % 2 == 0 and any(abs((a if s > 0 else b) - t) < da * 1.2 for t in MERD for s in (1, -1)): t = min(MERD, key=lambda t: abs(t - (a + b) / 2)); s = 1 if (a + b) / 2 > t else -1; c = t + s * (.62 / R + .02); B.push(tr(*P(R + .02, c, y)) @ ry(c - pi / 2)); B.lathe(m, [(.1, 0), (.12, .05), (.07, .12), (.06, .2), (.1, .27), (0, .28)], (0, 0, .02), 8); [B.box(m, (e, .045, .1), (.045, .09, .1)) for e in (-.055, 0, .055)]; B.pop()
    for t in MERD:                                                                             # dikey merdivenler: her sırada iki basamak
        for i in range(N1 + N2):
            u_ = i >= N1; R = (R2 + (i - N1) * RS) if u_ else R0 + 1.3 + i * RS; y = (HD + 1.5 + (i - N1) * HS) if u_ else PO + i * HS
            if kal(i, t) < .42: continue
            B.push(tr(*P(R - .17, t, y)) @ ry(t - pi / 2)); B.box('mermer', (0, HS / 4, 0), (1.0, HS / 2, .36)); B.pop()
        B.push(tr(*P(R0 - .45, t, 0)) @ ry(t - pi / 2)); [B.box(KS, (0, PO / 6 * (k + 1) / 1 - PO / 12, .45 - .3 * k + .0), (1.0, PO / 6 * 1.0 + .0, .34)) if False else B.box(KS, (0, PO * (k + 1) / 10, .55 - .28 * k), (1.0, PO * (k + 1) / 5, .3)) for k in range(4)]; B.pop()
        for k in range(5): R = RD + 2.2 - .28 * (5 - k) - .1; y = HD + 1.5 * (k + 1) / 5; B.push(tr(*P(R + .14, t, HD)) @ ry(t - pi / 2)); B.box(KS, (0, 1.5 * (k + 1) / 10, 0), (1.0, 1.5 * (k + 1) / 5, .3)); B.pop()
    for a, b in zip(ACI, ACI[1:]):
        halka(KS, RD, R2 + .1, HD, a, b)
        if not any(abs((a + b) / 2 - t) < .5 / R2 + da * .3 for t in MERD): dik(KS, R2, HD, HD + 1.5, a, b)
        elif True: dik(KS, R2 + .02, HD, HD + 1.5, a, b)
    # üst portiko: devrik ve ayakta sütunlar
    for k, a in enumerate(np.linspace(.35, pi - .35, 17)):
        h = (3.4, .9, 0, 1.6, 0, 2.4, .6)[(k * 3) % 7]; p = P(RE + 1.9, a, HE - .15); gyy = z1(p[0], p[2]) - .05
        if h: B.box('mermer', (p[0], gyy + .14, p[2]), (.9, .3, .9), (0, a, 0)); (sutun(B, 'mermer', p[0], p[2], gyy + .28, gyy + .28 + h, .28, 'korint', True) if h > 3 else B.lathe('mermer', [(.36, .0), (.36, .1), (.29, .2), (.27, h), (0, h + .02)], (p[0], gyy + .28, p[2]), 16))
        else: B.push(yercer(p[0] * 1.03, p[2] * 1.03, a * 1.7, gyy + .24) @ rz(pi / 2)); B.lathe('mermer', [(0, -1.3), (.27, -1.3), (.25, 1.3), (0, 1.3)], (0, 0, 0), 16); B.pop()
    # analemma (yan duvarlar) ve tonozlu galeriler
    pr = lambda R: float(yuk(np.array(R))) + (.55 if R > R0 + 1.3 else .1)
    for s in (-1, 1):
        a, b = ((R0 + .0, .55), (RE + 1.4, .55)) if s > 0 else ((-RE - 1.4, .55), (-R0, .55)); M, L = cerceve(a, b); B.push(M); g = (lambda x: x + R0) if s > 0 else (lambda x: RE + 1.4 - x); c = GX - R0 if s > 0 else RE + 1.4 - GX; o = dict(x0=c - 1.3, x1=c + 1.3, y0=0, y1=2.2, b='kemer', k=16); tp = lambda x: pr(g(x)) + .25 * math.sin(x * 2.1) * (g(x) > R2) - (1.3 * max(0, math.sin(x * .7)) if g(x) > R2 + 4 else 0); duvar(B, 'kesme', L, -.4, tp, [o], adim=.6); soveler(B, KS, o, .42, .06, alt=False)
        for q in np.arange(.25, L - .3, .5): B.box(KS, (q + .02, tp(q) + .02, -.5), (.52, .26, 1.0))
        B.pop(); W, Z0 = 1.3, -12.5; x0, x1 = s * GX - W, s * GX + W; [B.face('kesme', [(x, 0, .55), (x, 0, Z0), (x, 2.2, Z0), (x, 2.2, .55)], toward=V(s * GX, 1, -5)) for x in (x0, x1)]; tonoz(B, 'kesme', x0, x1, Z0, .55, 2.2, 'kemer', 14); B.push(tr(s * GX, 0, Z0)); duvar(B, 'moloz', 2 * W, 0, lambda x: ust(dict(x0=-W, x1=W, y0=0, y1=2.2, b='kemer'), x), [], x0=-W, adim=.3); B.pop(); yatay(B, 'toprak', [(x0, .9), (x1, .9), (x1, Z0), (x0, Z0)], .02)
        for z in (-3, -6.2, -9.4): B.push(tr(s * GX, 0, z)); kemer(B, KS, -W + .02, W - .02, 0, 2.05, .5, .25, b='kemer', et=.16) if False else [B.box(KS, (e * (W - .06), 1.1, 0), (.16, 2.2, .6)) for e in (-1, 1)]; B.pop()
        r2 = random.Random(8 + s); [B.box(KS, (s * GX + r2.uniform(-.7, .7) * (1 if z < -10 else .0) + (.85 if z > -10 else 0) * (1 if i % 2 else -1), .2, z), (r2.uniform(.4, .8), .4, r2.uniform(.4, .7)), (0, r2.uniform(0, 3), 0)) for i, z in enumerate((-5, -8, -11, -11.6, -11.2))]; [B.lathe('isik-sari', [(.05, 0), (.08, .06), (0, .14)], (s * GX, 3.3, z), 8) for z in (-3.5, -9.5)]
    return B
def maske(B, mat, x, y, z, r, tip=0, yaw=0):
    """Tiyatro maskesi: tip 0 tragedya (ağız aşağı), 1 komedya (ağız yukarı)"""
    B.push(tr(x, y, z) @ ry(yaw)); s = 1 if tip else -1; K = [((0, .1, 0), (0, -.12, .02), .2, .15)] + [((e * .1, .1, .17), (e * .04, .13 - .03 * s * 0, .2), .035, .03) for e in (-1, 1)] + [((0, .08, .2), (0, -.01, .23), .025, .04)] + [((.21 * cos(a), .06 + .21 * math.sin(a), .02), (.24 * cos(a), .02 + .24 * math.sin(a) - .06 * (a < .4 or a > 2.7), .02), .05, .045) for a in np.linspace(-.2, pi + .2, 9)] + [((.1 * cos(a), -.11 + s * .05 * (math.sin(a) if s < 0 else -math.sin(a)) * s, .155), (.1 * cos(b), -.11 + s * .05 * (math.sin(b) if s < 0 else -math.sin(b)) * s, .155), .022, .022) for a, b in zip(np.linspace(0, pi, 6)[:-1], np.linspace(0, pi, 6)[1:])]
    heykel(B, mat, [(tuple(np.array(p) * r * 2.4), tuple(np.array(q) * r * 2.4), a * r * 2.4, b * r * 2.4) for p, q, a, b in K], r * .11, r * .12); [B.lathe('koyu', [(.1 * r, 0), (0, .02)], (e * .19 * r, .12 * r, .455 * r), 8, (pi / 2, 0, 0)) for e in (-1, 1)]; B.box('koyu', (0, (-.26 + .05 * s) * r, .43 * r), (.3 * r, .1 * r, .05)); B.pop()
def sahne():
    B = Builder(); r = random.Random(5); n = 60                                                 # orkestra döşemesi
    yatay(B, MD, [((R0 - .12) * cos(a), -(R0 - .12) * math.sin(a)) for a in np.linspace(0, pi, 41)], .012); yatay(B, MD, [(-R0, .02), (R0, .02), (R0, 4.4), (-R0, 4.4)], .012)
    # sahne önü (proskenion) ve sahne binası
    B.box('kesme', (0, .3, 6.7), (30, 1.4, 4.4)); yatay(B, 'eski-ahsap', [(-14.9, 4.6), (14.9, 4.6), (14.9, 8.8), (-14.9, 8.8)], 1.012); [(B.box('mermer', (x, .5, 4.42), (.34, 1.0, .14)), B.box('koyutas', (x + .85, .48, 4.44), (1.1, .8, .06))) for x in np.arange(-14.4, 14.5, 1.7)]; B.box('mermer', (0, 1.0, 4.4), (30, .1, .3))
    [basamak(B, (s * 15, 6.7, 1.0), (s * 16.8, 6.7, 0), 2.2, 'kirectasi', .2, 1.0) for s in (-1, 1)]
    K = [(-9.5, 1.8, 2.9), (0, 2.4, 3.5), (9.5, 1.8, 2.9)]; prof = lambda x: 1.0 + (3.2 + 1.5 * math.sin(x * .55 + 1) + 1.2 * float(fgur(np.array(x * .4), np.array(3.), 0, 2)) + (2.2 if abs(x) < 3 else 0)); L = 30
    for z, out in ((8.9, -1), (10.3, 1)):
        M, _ = cerceve((-15, z), (15, z)) if out > 0 else cerceve((15, z), (-15, z)); B.push(M); g = (lambda q: q - 15) if out > 0 else (lambda q: 15 - q); O = [dict(x0=(c if out > 0 else -c) + 15 - w / 2, x1=(c if out > 0 else -c) + 15 + w / 2, y0=1.0, y1=1.0 + h - w / 2, b='kemer') for c, w, h in K]; O = sorted(O, key=lambda o: o['x0']); duvar(B, 'kesme', L, -.3, lambda q: prof(round(g(q) * 1.6) / 1.6), O, adim=.62); [soveler(B, 'mermer', o, .26, .06, alt=False) for o in O]; [soge(B, KS, o, 1.4, esik=False) for o in O if out > 0]; B.pop()
    [B.box('kesme', (x + .31, prof(round((x + .31) * 1.6) / 1.6) + .02, 9.6), (.64, .3, 1.5)) for x in np.arange(-15, 15, .625)]; yatay(B, KS, [(-15, 8.8), (15, 8.8), (15, 10.3), (-15, 10.3)], 1.006); basamak(B, (0, 10.3, 1.0), (0, 12.0, z1(0, 12.0)), 3.0, 'kirectasi', .2, .6); [B.face('kesme', [(s * 15, -.3, 8.9), (s * 15, -.3, 10.3), (s * 15, prof(s * 15), 10.3), (s * 15, prof(s * 15), 8.9)], toward=V(s * 99, 1, 9)) for s in (-1, 1)]
    for i, (x, h) in enumerate(((-13, 2.6), (-12, .0), (-7, 4.6), (-5.4, 4.6), (-3, 1.2), (3, 4.6), (4.6, 1.8), (7, .8), (12, 3.4), (13.4, .5))):   # sahne cephesinin sütunları
        B.box('mermer', (x, 1.45, 8.15), (.95, .9, .95)); B.box('mermer', (x, 1.93, 8.15), (1.08, .1, 1.08))
        if h: (sutun(B, 'mermer', x, 8.15, 1.96, 1.96 + h, .27, 'korint') if h > 4 else B.lathe('mermer', [(.36, 0), (.36, .1), (.28, .22), (.265, h), (0, h + .02)], (x, 1.96, 8.15), 16))
    B.box('mermer', (-6.2, 6.8, 8.2), (2.7, .46, .8)); [B.box('mermer', (-7.3 + .24 * i, 7.08, 8.62), (.12, .1, .12)) for i in range(10)]
    # devrik bloklar
    for i in range(46):
        a = r.uniform(0, 6.28); R = r.uniform(12.5, 20); x = r.uniform(-22, 22); z = r.uniform(12.2, 18.5)
        if abs(x) < 2.6 or (abs(x) > 14 and abs(x) < 21.5 and z < 17): continue
        g = z1(x, z); w, h, d = r.uniform(.6, 1.4), r.uniform(.35, .6), r.uniform(.5, .8); B.push(yercer(x, z, r.uniform(0, 6), g + h / 2 - .06) @ rx(r.uniform(-.12, .12))); B.box((KS, 'mermer', 'kesme')[i % 3], (0, 0, 0), (w, h, d)); (i % 3 == 1) and [B.box('mermer', (-w / 2 + .1 + q * .18, h * .34, d / 2 + .03), (.09, .1, .08)) for q in range(int(w / .18))]; B.pop()
    # buluntular
    x, z = -5.6, 2.2; B.box('ahsap', (x, .78, z), (1.7, .06, .8)); [B.box('ahsap', (x + a * .76, .39, z + b * .32), (.07, .78, .07)) for a in (-1, 1) for b in (-1, 1)]; B.box('krem', (x, .815, z), (1.4, .012, .62)); B.lathe('seramik', [(0, 0), (.09, 0), (.09, .022), (.075, .026), (.07, .018), (0, .018)], (x - .4, .82, z), 20); [B.box('seramik', (x - .4, .845, z + q), (.07, .01, .012)) for q in (-.025, 0, .025)]
    B.lathe('mermer', [(.03, 0), (.035, .06), (.09, .12), (.12, .2), (.1, .3), (.04, .38), (0, .4)], (x + .1, .82, z), 12); [B.lathe('mermer', [(0, -.02), (.028, 0), (0, .03)], (x + .1 + .105 * cos(a + k * .5), .82 + .14 + .055 * k, z + .105 * math.sin(a + k * .5)), 5) for k in range(4) for a in np.arange(7) * 2 * pi / 7]; [B.box('siyah' if i % 2 else 'beyaz', (x - .3 + i * .05, .826, z + .24), (.05, .008, .03)) for i in range(10)]; kup(B, x + .55, z, .82, .24, .1)
    # Apollon: kaidesinde mermer heykel (başı ve bir kolu eksik)
    x, z = 6.4, 1.9; B.box('mermer', (x, .3, z), (1.0, .6, .9)); B.box('mermer', (x, .64, z), (.86, .1, .76)); B.push(yercer(x, z, pi * .92, .68)); heykel(B, boya('#c9bda6', 'mermer'), [k for i, k in enumerate(ayakta(((-.02, -.04, .02), (.1, .1, .12)), True, True)) if i != 6 + 1], .026, .022); B.lathe(boya('#c9bda6', 'mermer'), [(.13, 0), (.11, .4), (.12, .75), (0, .8)], (.36, 0, -.12), 10); B.pop()
    x, z = -12.6, 2.6; B.push(yercer(x, z, pi, 0)); B.box('mermer', (0, .42, 0), (2.5, .85, .7)); B.box('mermer', (0, .88, .02), (2.7, .12, .82)); B.box('mermer', (0, .04, .02), (2.6, .1, .78)); [maske(B, 'mermer', q, .46, .34, .27, k % 2) for k, q in enumerate((-.8, 0, .8))]; B.pop()
    return B
def cevre():
    B = Builder(); D = lambda R, a: (R * cos(a), -R * math.sin(a))
    # kazı alanı: üst kotta aslanlı mozaik, çatı örtüsüyle
    mx, mz = 0, -44.5; y = max(z1(mx + a, mz + b) for a in (-4, 0, 4) for b in (-3.5, 0, 3.5)) + .06; B.box('toprak', (mx, y - .7, mz), (10, 1.38, 8.4)); yatay(B, 'img:mozaik', [], 0) if False else B.face('img:mozaik', [(mx - 2.6, y + .02, mz + 2.6), (mx + 2.6, y + .02, mz + 2.6), (mx + 2.6, y + .02, mz - 2.6), (mx - 2.6, y + .02, mz - 2.6)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 99, mz)); r = random.Random(2)
    for a, b, k in (((mx - 3.3, mz - 3.2), (mx + 3.3, mz - 3.2), 1), ((mx + 3.3, mz - 3.2), (mx + 3.3, mz + 1.2), 2), ((mx - 3.3, mz + 1.2), (mx - 3.3, mz - 3.2), 3)): iritas(B, 'kesme', a, b, .75, .6, k, y, 2, .8, .3)
    [B.box('demir', (mx + a * 4.7, y + 1.75, mz + b * 3.9), (.14, 3.6, .14)) for a in (-1, 0, 1) for b in (-1, 1) if a or b < 0]; B.push(tr(mx, y + 3.6, mz) @ rx(.08)); B.box('sac', (0, 0, 0), (10.6, .08, 9.2)); [B.box('demir', (0, -.1, q), (10.4, .14, .1)) for q in (-3.8, -1.3, 1.3, 3.8)]; B.pop()
    [(B.tube('demir', [(mx - 2.9, y + h, mz + 2.95), (mx + 2.9, y + h, mz + 2.95)], .025, 6)) for h in (.5, .95)]; [B.box('demir', (mx + q, y + .48, mz + 2.95), (.05, .96, .05)) for q in (-2.9, -1, 1, 2.9)]; YM.append(y)
    # şapel: doğuya bakan apsisli küçük yapı kalıntısı
    cx, cz = -25, -37; y = max(z1(cx + a, cz + b) for a in (-3, 0, 4) for b in (-2.2, 0, 2.2)) + .05; B.box('toprak', (cx, y - .6, cz), (9.4, 1.18, 6.8)); yatay(B, 'tas', [(cx - 3.2, cz - 2), (cx + 3, cz - 2), (cx + 3, cz + 2), (cx - 3.2, cz + 2)], y + .02); yatay(B, 'tas', [(cx + 3 + 1.6 * math.sin(t), cz + 1.6 * cos(t)) for t in np.linspace(0, pi, 11)], y + .02)
    for i, (a, b) in enumerate((((-3.4, -2.3), (3.2, -2.3)), ((3.2, 2.3), (-.6, 2.3)), ((-2.2, 2.3), (-3.4, 2.3)), ((-3.4, 2.3), (-3.4, -2.3)))): iritas(B, 'moloz', (cx + a[0], cz + a[1]), (cx + b[0], cz + b[1]), 1.5 - .25 * i, .55, 20 + i, y, 4, .7, .4)
    T = np.linspace(-.1, pi + .1, 9); [iritas(B, 'moloz', (cx + 3.1 + 1.95 * math.sin(a), cz + 1.95 * cos(a)), (cx + 3.1 + 1.95 * math.sin(b), cz + 1.95 * cos(b)), 1.7, .55, 40 + i, y, 4, .7, .35) for i, (a, b) in enumerate(zip(T, T[1:]))]; B.box('mermer', (cx + 2.6, y + .45, cz), (.6, .9, .9)); YS.append(y)
    for i, (p, w) in enumerate(EG): yolser(B, z1, p, w, boya('#b7a88b', 'kum'), .07 - .008 * i, 5)
    levha(B, 6.5, 27, .3, z1(6.5, 27), 'PRUSIAS AD HYPIUM|KONURALP'); levha(B, -9.6, 21, -.2, z1(-9.6, 21)); [bank(B, x, z, a, z1(x, z), 1.9) for x, z, a in ((-7, 30, .4), (9.5, 33, -.4), (38, 14, -.8))]
    # kazı araçları: çadır, el arabası, elek
    x, z = 25, 17; g = z1(x, z); [B.box('demir', (x + a * 2, g + 1.1, z + b * 1.5), (.07, 2.2, .07)) for a in (-1, 1) for b in (-1, 1)]; [B.face('bez', [(x - 2.3, g + 2.2, z + s * 1.8), (x + 2.3, g + 2.2, z + s * 1.8), (x + 2.3, g + 3.1, z), (x - 2.3, g + 3.1, z)], toward=V(x, 99 * q, z + s * 99 * q)) for s in (-1, 1) for q in (-1, 1)]; B.box('ahsap', (x, g + .75, z), (2.4, .06, .9)); [B.box('ahsap', (x + a * 1.1, g + .37, z + b * .38), (.06, .74, .06)) for a in (-1, 1) for b in (-1, 1)]; [kup(B, x - .8 + .5 * i, z, g + .78, .3, .12) for i in range(4)]; [B.box(c, (x + 3.4 + .62 * (i % 2), g + .16 + .32 * (i // 2), z), (.58, .3, .42)) for i, c in enumerate(('mavi', 'mavi', 'kirmizi', 'mavi'))]
    for i, (x, z, yaw, w, d) in enumerate(((-24, 40, 2.6, 9, 8), (-37, 32, 2.0, 8, 8), (24, 42, -2.7, 9, 8), (38, 33, -2.1, 8.4, 8), (-12, 53, 3.0, 9, 8), (15, 55, -3.0, 9, 8))): konak(B, x, z, yaw, w, d, 2, 2.8, z1(x, z), ust_=('siva', boya('#d9b98a'), boya('#c9d2c4'))[i % 3], tohum=i)
    return B
YM, YS = [], []
def model():
    U = Builder(); f = lambda q: (lambda a, R: (R * cos(a), 40 + R * math.sin(a)))(q.uniform(.15, 3.0), 45 * (520 / 45) ** q.random()); kent(U, 210, 5, f, zemin, (1, 4), .25); M = {'cavea': cavea(), 'sahne': sahne(), 'cevre': cevre(), 'uzak-kent': U}; DURAK[4] = ('mozaik', 0, YM[0] + .02, -40.6); DURAK[8] = ('sapel', -26, YS[0] + .04, -36.6); return M
def serp(r):
    L = []
    for _ in range(620):
        a, R = r.uniform(0, 6.28), 48 * (460 / 48) ** r.random(); x, z = R * cos(a), R * math.sin(a)
        if float(yolu(np.array(x), np.array(z))) < 3 or (z > 0 and abs(x) < 45 and z < 62 and r.random() < .8) or (abs(x) < 9 and -52 < z < 0): continue
        if z > 25 and r.random() < .5: continue
        L.append((r.choice((4, 5, 11, 12, 10, 8)), x, z, r.uniform(7, 14), r.uniform(.82, 1)))
    for _ in range(3000):
        x, z = r.uniform(-48, 48), r.uniform(-50, 44); R = math.hypot(x, z)
        if (z < .8 and R < R2) or (abs(x) < 17 and -.5 < z < 13) or float(yolu(np.array(x), np.array(z))) < .2 or (abs(x) < 6 and z < -39) or (abs(x + 25) < 6 and abs(z + 37) < 5) or (z < 1.5 and R < RE + 1.5 and r.random() < .72) or (abs(abs(x) - GX) < 2.4 and -2 < z < 4): continue
        L.append((r.choice(('ot', 'kuruot', 'cicek', 'ot')), x, z, r.uniform(.18, .42), r.uniform(.85, 1.08)))
    return L
BAS = (3, z1(3, 40), 40, .05)
DURAK = [('bilet', -5.6, .02, .6), ('thyrsus', -3.6, .02, 1.4), ('apollon', 5.4, .02, .2), ('maske', -9.6, .02, 2.0), ('mozaik', 0, 0, -40.6), ('ad', 3.6, z1(3.6, 25), 25), ('tiyatro', 0, .02, -3), ('galeri', GX, .03, -4), ('sapel', 0, 0, 0), ('sahne', 0, 1.02, 7.2)]
