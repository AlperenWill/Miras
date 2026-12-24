"""Mahmut Bey Camii (Kastamonu, Kasaba köyü): 1366, dört ahşap direkli, kirişli tavanlı, kat kat ahşap mahfilli, kalem işi bezemeli moloz taş cami.
Kaynak: https://kureansiklopedi.com/tr/detay/mahmutbey-camii-civisiz-camii-9bfbc · UNESCO 1694. Ölçüler, tavan ayrıntısı, kalem işi desenleri ve köy temsilîdir. Kıble = -z."""
from yer_kit import *
gy.TILE['img:d-kalem'] = 1.0; gy.MATS['img:d-kalem'] = ('#5a4336', .85, 0); W_ = (1, .87, .68); IW, ID, DV = 5.9, 13.6, .95   # iç yarı genişlik, iç derinlik, duvar
H1, H2, GX = 4.9, 6.1, 2.15; BAS = (3.5, 0, 27, .15); SINIR = [(-24, 34), (24, 34), (24, -24), (-24, -24)]
ISIK = {'dis': (2048, 40), 'harim': (2560, 56)}; GUNES = ((.55, .72, .42), 3.0, (1, .93, .82)); YASAK = {'koyu'}; ADIM = .18; TAVAN = 120
LAMBA = [(x, 3.3, z, 60, W_, .35) for x in (-4, 0, 4) for z in (-5.8, -10.6)] + [(0, 4.2, -8.2, 90, W_, .4), (0, 1.9, -1.9, 26, W_, .2), (0, 4.6, -1.9, 30, W_, .2), (0, 2.3, 2.0, 25, W_, .2)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z + 5); d = np.maximum(np.maximum(np.abs(x) - 8.5, z - 5.5), -z - 16.5); k = yumusak((d - .5) / 8); return k * (.5 * fgur(x * .05, z * .05, 0, 3) - .035 * (z - 6) * (z > 6) + .05 * np.maximum(0, -z - 16)) + yumusak((r - 70) / 260) * (26 + 22 * fgur(x * .009, z * .009, 0, 4)) + yumusak((r - 380) / 1100) * (170 + 110 * fgur(x * .002, z * .002, 0, 6))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
YOL = [([(8, 44), (3.5, 27), (.6, 14), (0, 4.2)], 2.6), ([(-40, 24), (-18, 22), (2.4, 22)], 3.0), ([(2.4, 22), (20, 25), (44, 20)], 3.0)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny): n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); g = karis(linr('#5e7a37'), linr('#8d9a4d'), n); g = karis(g, linr('#8a7a5c'), yumusak((.86 - ny) / .2) * .7); g = karis(g, linr('#46602f'), yumusak((np.hypot(x, z) - 160) / 200) * .7); return karis(g, linr('#a2937a'), yumusak((1 + .5 * n - yolu(x, z)) / .8) * .85)
ARAZI = dict(cx=0, cz=0, yari=70, R=2200, n=220, mal='cim', isik=70)
def kalem(B, a, b, w, h, s, ust_=False):
    """Boyalı kiriş: a→b eksen (alt kenar orta), s: kuşak numarası"""
    M, _ = cerceve((a[0], a[2]), (b[0], b[2]), a[1]); L = math.hypot(b[0] - a[0], b[2] - a[2]); v0, v1 = 1 - (s + 1) / 4, 1 - s / 4; o = (a[0] * .37 + a[2] * .53) % 1; B.push(M); u0, u1 = o, o + L / 2; vb = v1 - (v1 - v0) * min(1, w / h)
    for q in (1, -1): B.face('img:d-kalem', [(0, 0, q * w / 2), (L, 0, q * w / 2), (L, h, q * w / 2), (0, h, q * w / 2)], [(u0, v0), (u1, v0), (u1, v1), (u0, v1)], toward=V(L / 2, 0, q * 99))
    B.face('img:d-kalem', [(0, 0, -w / 2), (L, 0, -w / 2), (L, 0, w / 2), (0, 0, w / 2)], [(u0, vb), (u1, vb), (u1, v1), (u0, v1)], toward=V(L / 2, -99, 0)); [B.face('img:d-kalem', [(q, 0, -w / 2), (q, 0, w / 2), (q, h, w / 2), (q, h, -w / 2)], [(u0, v0), (u0 + w / 2, v0), (u0 + w / 2, v1), (u0, v1)], toward=V(q * 99 - 1, 0, 0)) for q in (0, L)]
    if ust_: B.face('ahsap', [(0, h, -w / 2), (L, h, -w / 2), (L, h, w / 2), (0, h, w / 2)], toward=V(0, 99, 0))
    B.pop()
def direk(B, x, z, h, r=.21, bas=True):
    B.lathe('kesme', [(r * 1.7, 0), (r * 1.7, .16), (r * 1.25, .26), (0, .26)], (x, 0, z), 8); B.lathe('koyuahsap', [(r, .26), (r * .92, h - .75), (r * 1.02, h - .72), (r * 1.02, h - .66)] + ([] if bas else [(r * 1.02, h)]), (x, 0, z), 12)
    if bas: [B.box(boya(c, 'ahsap'), (x, h - .62 + .16 * i, z), (2 * r * (1.05 + .22 * i),) + (.15,) + (2 * r * (1.05 + .22 * i),)) for i, c in enumerate(('#8e2a20', '#1d2f55', '#c08a36', '#35603f'))]
def model():
    D, I, U = Builder(), Builder(), Builder(); X = IW + DV; Z0, Z1 = -ID - DV, DV; HD = 5.3
    pen = {'e': [(3.2, .75), (6.8, .75), (10.6, .75)], 'w': [(3.2, .75), (6.8, .75), (10.6, .75)], 's': [(2.2, .75), (9.6, .75)]}; alt = lambda c, w=.8: dict(x0=c - w / 2, x1=c + w / 2, y0=.95, y1=2.25); ustp = lambda c: dict(x0=c - .3, x1=c + .3, y0=3.7, y1=4.35, b='kemer')
    KP = dict(x0=IW - .72, x1=IW + .72, y0=0, y1=1.62, b='kemer', k=14)                                        # kuzey (giriş) kapısı
    for k, a, b, L_, ia, ib in (('n', (X, Z0), (-X, Z0), 2 * X, (-IW, -ID), (IW, -ID)), ('e', (X, Z1), (X, Z0), Z1 - Z0, (IW, -ID), (IW, 0)), ('w', (-X, Z0), (-X, Z1), Z1 - Z0, (-IW, 0), (-IW, -ID)), ('s', (-X, Z1), (X, Z1), 2 * X, (IW, 0), (-IW, 0))):
        n = 2 * IW if k in 'ns' else ID; O = [KP] if k == 's' else [f(c) for c, _ in (pen['e'] if k in 'ew' else pen['s']) for f in (alt, ustp)]; O = O if k != 's' else O + [ustp(2.4), ustp(9.4)]; dO = [dict(o, x0=n - o['x1'] + DV, x1=n - o['x0'] + DV) for o in O]
        M, _ = cerceve(a, b); D.push(M); y1 = (lambda x: HD + 2.6 * (1 - abs(x - L_ / 2) / (L_ / 2))) if k in 'ns' else HD; duvar(D, 'moloz', L_, -1.2, y1, dO, adim=1.3); [(D.box('kesme', (e, HD / 2 - .3, -.23), (.5, HD + .6, .5)), D.box('kesme', (L_ - e, HD / 2 - .3, -.23), (.5, HD + .6, .5))) for e in (.23,)]
        for o in dO:
            if o['y0'] < .01: kapi(D, o, d=.4, w=.34, kanat='koyuahsap', acik=1, sove='kesme')
            else: pencere(D, o, d=.42, sove='kesme')
        D.pop(); M, _ = cerceve(ia, ib); I.push(M); duvar(I, 'siva', n, 0, (lambda x: min(H2 + .4, HD + 2.6 * (1 - abs(x - n / 2) / X) - .04)) if k in 'ns' else H1 + .74, O, adim=1.6)
        for o in O:
            if o['y0'] < .01: soge(I, 'siva', o, .56, esik=False); soveler(I, 'ahsap', o, .12, .05, alt=False)
            else: icpen(I, o, .42, 'ahsap', o['y0'] < 1.5)
        I.face(boya('#8e2a20'), [(0, .62, .012), (n, .62, .012), (n, .70, .012), (0, .70, .012)] if k != 's' else [(0, .62, .012), (IW - 1, .62, .012), (IW - 1, .70, .012), (0, .70, .012)], toward=V(1, 1, 99)); I.pop()
    yatay(I, 'kesme', [(-.72, 0), (.72, 0), (.72, .96), (-.72, .96)], .0); yatay(I, 'parke', [(-IW, -ID), (IW, -ID), (IW, 0), (-IW, 0)], .012); yatay(I, 'hali', [(-IW + .1, -ID + .1), (IW - .1, -ID + .1), (IW - .1, -3.7), (-IW + .1, -3.7)], .03)
    # taşıyıcı: dört direk, kıbleye dik iki sıra kiriş
    DZ = (-4.55, -9.1)
    for x in (-GX, GX):
        [direk(I, x, z, H1) for z in DZ]
        for i, s in enumerate((0, 1)): kalem(I, (x, H1 + .28 * i, -ID), (x, H1 + .28 * i, 0), .34 - .04 * i, .27, s)
        for z in (-ID, -9.1, -4.55, 0):                                                                          # üst üste binen konsollar
            for i in range(3): L = .5 + .32 * i; a, b = max(-ID, z - L), min(0, z + L); kalem(I, (x, H1 - .22 * (3 - i), a), (x, H1 - .22 * (3 - i), b), .27, .2, (3, 2, 1)[i])
        [kalem(I, (x - .001 * j, H1 + .56 + .25 * j, -ID), (x - .001 * j, H1 + .56 + .25 * j, 0), .24, .24, (3, 2)[j]) for j in range(2)]
    n = 25
    for i in range(n):
        z = -ID + ID * (i + .5) / n; [kalem(I, (a, H1 + .56, z), (b, H1 + .56, z), .16, .2, i % 4) for a, b in ((-IW, -GX - .12), (GX + .12, IW))]; kalem(I, (-GX + .12, H2 - .02, z), (GX - .12, H2 - .02, z), .17, .22, (i + 2) % 4)
        for s in (-1, 1): I.box(boya(('#8e2a20', '#1d2f55')[i % 2], 'ahsap'), (s * (GX - .3), H2 - .13, z), (.5, .2, .15)); I.box(boya(('#c08a36', '#35603f')[i % 2], 'ahsap'), (s * (IW - .2), H1 + .45, z), (.4, .18, .14)); I.box(boya(('#c08a36', '#35603f')[i % 2], 'ahsap'), (s * (GX + .33), H1 + .45, z), (.4, .18, .14))
    for a, b, y in ((-IW, -GX, H1 + .77), (GX, IW, H1 + .77), (-GX, GX, H2 + .21)): I.face('ahsapkutu' if False else 'koyuahsap', [(a, y, -ID), (b, y, -ID), (b, y, 0), (a, y, 0)], toward=V(0, -999, 0))
    # mahfil: kuzeyde iki kat
    MZ, MY = -3.55, 2.72; [direk(I, x, MZ + .1, MY - .2, .13, False) for x in (-4.0, -1.35, 1.35, 4.0)]; kalem(I, (-IW, MY - .32, MZ + .1), (IW, MY - .32, MZ + .1), .24, .3, 0); ac = (-IW + .15, -IW + 1.25, -3.1, -.55)
    for a, b, c, d in ((-IW, IW, MZ, -3.1), (ac[1], IW, -3.1, 0), (-IW, ac[1], ac[3], 0)): yatay(I, 'parke', [(a, c), (b, c), (b, d), (a, d)], MY + .06); I.face('ahsap', [(a, MY - .03, c), (b, MY - .03, c), (b, MY - .03, d), (a, MY - .03, d)], toward=V(0, -99, 0))
    [kalem(I, (x, MY - .22, MZ + .22), (x, MY - .22, 0), .13, .18, i % 4) for i, x in enumerate(np.arange(-4.3, 5.8, .62))]; I.box('koyuahsap', (0, MY + .015, MZ), (2 * IW, .1, .05)); kalem(I, (-IW, MY + .06, MZ), (IW, MY + .06, MZ), .07, .2, 1); [I.lathe('koyuahsap', [(.03, MY + .26), (.045, MY + .5), (.025, MY + .62), (.045, MY + .78), (.03, MY + .95)], (x, 0, MZ), 8) for x in np.arange(-IW + .1, IW, .2)]; I.box('koyuahsap', (0, MY + .99, MZ), (2 * IW, .08, .1))
    merdiven(I, 'ahsap', ac[0], ac[1], ac[2] + .05, ac[3] - .02, .02, MY + .06); [I.box('ahsap', (ac[1] + .03, MY + .9, (ac[2] + ac[3]) / 2), (.06, .07, ac[3] - ac[2]))]; [I.box('ahsap', (ac[1] + .03, MY + .5, z), (.05, .86, .05)) for z in np.linspace(ac[2] + .05, ac[3], 9)]; I.box('ahsap', ((ac[0] + ac[1]) / 2 - .05, MY + .9, ac[2] + .0), (1.2, .07, .06)); [I.box('ahsap', (x, MY + .5, ac[2]), (.05, .86, .05)) for x in np.linspace(ac[0], ac[1], 5)]
    y2 = MY + 2.05                                                                                                # üst kat: doğuda küçük balkon
    for a, b in ((GX + .3, IW),): yatay(I, 'parke', [(a, -2.4), (b, -2.4), (b, 0), (a, 0)], y2); I.face('ahsap', [(a, y2 - .09, -2.4), (b, y2 - .09, -2.4), (b, y2 - .09, 0), (a, y2 - .09, 0)], toward=V(0, -99, 0)); kalem(I, (a, y2 - .2, -2.4), (b, y2 - .2, -2.4), .1, .24, 0); [I.box('koyuahsap', (x, y2 + .4, -2.4), (.04, .74, .04)) for x in np.arange(a, b, .18)]; I.box('koyuahsap', ((a + b) / 2, y2 + .78, -2.4), (b - a, .06, .08)); direk(I, a + .1, -2.3, y2 - .2, .08, False)
    # mihrap ve minber
    zq = -ID; I.push(tr(0, 0, zq)); o = dict(x0=-.62, x1=.62, y0=.05, y1=1.75, b='sivri', k=16); I.box('siva', (0, 1.75, .09), (3.0, 3.5, .18)); [I.box(boya(c), (s * x, 1.72, .19), (w, 3.4, .03)) for s in (-1, 1) for x, w, c in ((1.42, .1, '#1d2f55'), (1.28, .06, '#c08a36'), (.86, .06, '#8e2a20'))]
    for i in range(7): [I.lathe(boya(('#8e2a20', '#1d2f55', '#35603f')[i % 3]), [(.0, -.01), (.1, 0), (.1, .015), (0, .02)], (0, 0, 0), 8) if False else rozet(I, boya(('#8e2a20', '#1d2f55', '#35603f')[i % 3]), s * 1.07, .5 + .45 * i, .185, .13, 8, .02) for s in (-1, 1)]
    K = kenar(o); I.face('koyu', [(o['x0'], .05, .186)] + [(x, ust(o, x), .186) for x in K] + [(o['x1'], .05, .186)], toward=V(0, 1, 99)) if False else None; mukarnas(I, 'siva', 1.24, .3, .9, 5) if False else None; apsis_n = 10
    for i in range(apsis_n): a, b = pi * i / apsis_n, pi * (i + 1) / apsis_n; P = lambda t, y, r=.6: (-r * cos(t), y, .2 + .38 * math.sin(t) * (r / .6) - .0); I.face(boya('#c9b088'), [P(a, .05), P(b, .05), P(b, 1.7), P(a, 1.7)], toward=V(0, 1, 9)); [I.face(boya(('#d8c6a0', '#8e2a20')[j % 2]), [P(a, 1.7 + .13 * j, .6 - .1 * j), P(b, 1.7 + .13 * j, .6 - .1 * j), P(b, 1.7 + .13 * (j + 1), .6 - .1 * (j + 1)), P(a, 1.7 + .13 * (j + 1), .6 - .1 * (j + 1))], toward=V(0, 0, 9)) for j in range(5)]
    kemer(I, 'siva', -.62, .62, .03, 1.72, .3, .5, b='sivri', et=.14); I.face('hali', [(-.6, .034, .25), (.6, .034, .25), (.6, .034, 1.5), (-.6, .034, 1.5)], toward=V(0, 9, 0)); I.pop()
    I.push(tr(3.15, 0, zq + .1)); merdiven(I, 'ahsap', -.42, .42, 3.5, .85, .02, 1.75); I.box('ahsap', (0, 1.68, .45), (.84, .14, .85)); [I.face('ahsap', [(s * .45, .02, 3.6), (s * .45, .02, .0), (s * .45, 1.75, .0), (s * .45, 1.75, .85), (s * .45, .2, 3.5)], toward=V(s * 99, .5, 1)) for s in (-1, 1)]; [I.face('ahsap', [(s * .43, .2, 3.5), (s * .43, 1.8, .85), (s * .43, 2.4, .85), (s * .43, .85, 3.5)], toward=V(s * 99 * q, .5, 1)) for s in (-1, 1) for q in (-1, 1)]
    [rozet(I, boya(c, 'ahsap'), 0, 0, 0, 0, 8, 0) for c in ()]; [(I.push(tr(-.455, y, z) @ ry(-pi / 2)), rozet(I, boya(c, 'ahsap'), 0, 0, 0, r, 8, .02), I.pop()) for y, z, r, c in ((.9, .5, .3, '#8e2a20'), (.55, 1.5, .28, '#1d2f55'), (.42, 2.4, .2, '#c08a36'), (1.4, .45, .14, '#35603f'))]; [I.box('koyuahsap', (s * .4, 1.3, 3.55), (.09, 2.6, .09)) for s in (-1, 1)]; I.box('koyuahsap', (0, 2.6, 3.55), (.95, .22, .12)); [I.box('koyuahsap', (s * .38, 2.6, z), (.07, 1.8, .07)) for s in (-1, 1) for z in (.05, .82)]; I.lathe('koyuahsap', [(.66, 3.5), (.62, 3.56), (0, 4.4)], (0, 0, .43), 8, (0, pi / 8, 0)); I.pop()
    kandillik(I, 0, -7.0, 3.3, 1.15, 12); I.tube('demir', [(0, 3.6, -7.0), (0, H2, -7.0)], .012, 4); [(I.box('ahsap', (x, .3, z), (.5, .04, .34), (.5, 0, 0)), I.box('ahsap', (x, .15, z), (.44, .3, .04))) for x, z in ((-1.2, -11.2), (1.4, -10.8), (-3.6, -6.2))]
    # çatı ve son cemaat yeri
    y = HD; sac = .75
    for s in (-1, 1): e = X + sac; ey = y - 2.6 * sac / X; D.face('kiremit', [(s * e, ey + .14, Z1 + .6), (s * e, ey + .14, Z0 - .6), (0, y + 2.74, Z0 - .6), (0, y + 2.74, Z1 + .6)], [(0, 0), (Z1 - Z0 + 1.2, 0), (Z1 - Z0 + 1.2, 8), (0, 8)], toward=V(s * 9, 99, 0)); D.face('ahsap', [(s * e, ey, Z1 + .6), (s * e, ey, Z0 - .6), (0, y + 2.6, Z0 - .6), (0, y + 2.6, Z1 + .6)], toward=V(s * 3, -99, 0)); D.box('ahsap', (s * e, ey + .07, (Z0 + Z1) / 2), (.05, .2, Z1 - Z0 + 1.2)); [D.face('ahsap', [(s * e, ey, q), (0, y + 2.6, q), (0, y + 2.76, q), (s * e, ey + .16, q)], toward=V(0, y, q * 99)) for q in (Z1 + .6, Z0 - .6)]
    D.tube('kiremit', [(0, y + 2.76, Z0 - .6), (0, y + 2.76, Z1 + .6)], .13, 8); sz = 4.4; D.box('kesme', (0, -.36, DV + sz / 2 + .1), (2 * X, .78, sz + .2)); [D.box('kesme', (0, -.12 - .16 * i, DV + sz + .3 + .3 * i), (2.6, .3, .34)) for i in range(2)]
    [(D.lathe('kesme', [(.26, .02), (.26, .2), (.17, .26), (0, .26)], (x, 0, DV + sz - .3), 8), D.lathe('ahsap', [(.14, .26), (.125, 2.75)], (x, 0, DV + sz - .3), 12), D.box('ahsap', (x, 2.8, DV + sz - .3), (.9, .16, .2))) for x in np.linspace(-X + .4, X - .4, 6)]; D.box('ahsap', (0, 2.98, DV + sz - .3), (2 * X + .5, .22, .22)); [D.box('ahsap', (x, 3.42 - .0, DV + sz / 2), (.1, .14, sz + .7), (.165, 0, 0)) for x in np.arange(-X, X + .1, .85)]
    ya, yb = 3.95, 3.1; za, zb = DV + .02, DV + sz + .45; D.face('kiremit', [(-X - .4, ya + .14, za), (X + .4, ya + .14, za), (X + .4, yb + .04, zb), (-X - .4, yb + .04, zb)], [(0, 5), (2 * X, 5), (2 * X, 0), (0, 0)], toward=V(0, 99, 9)); D.face('ahsap', [(-X - .4, ya, za), (X + .4, ya, za), (X + .4, yb - .08, zb), (-X - .4, yb - .08, zb)], toward=V(0, -99, 0)); [korkuluk(D, [(a, .03, DV + sz - .3), (b, .03, DV + sz - .3)], .8) for a, b in ((-X + .4, -1.5), (1.5, X - .4))]
    minare(D, 'kesme', -X - 1.6, .6, 0, 19, .95, 2.4, 3.6)
    # köy
    for i, (x, z, yaw, w, d) in enumerate(((-17, 15, .5, 8, 7), (17, 12, -.5, 8.4, 7), (20, 32, -2.4, 7.6, 7), (-21, 33, 2.5, 8, 7.2), (-20, -6, 1.45, 7.6, 7), (21, -10, -1.5, 7, 6.6))): ev(D, x, z, yaw, w, d, 2, 2.7, z1(x, z), 'moloz', ('eski-ahsap', 'siva')[i % 2], 0, i + 3)
    for i, (p, w) in enumerate(EG): yolser(D, z1, p, w, 'arnavut' if i == 0 else boya('#a99a80', 'kum'), .06 - .015 * i, 4)
    levha(D, 3.8, 11.5, .3, z1(3.8, 11.5), 'MAHMUT BEY CAMİİ|1366'); bank(D, -5, 9.4, 0, z1(-5, 9.4)); r = random.Random(5); [iritas(D, 'kesme', (8.6 + 1.7 * (i % 5) + r.uniform(-.3, .3), -4 - 2.2 * (i // 5)), (9.1 + 1.7 * (i % 5), -4 - 2.2 * (i // 5)), r.uniform(.5, 1.1), .16, i, 0, 1, .6) for i in range(20)]
    D.push(yercer(8.2, 16, -.6, z1(8.2, 16))); D.box('kesme', (0, .7, 0), (1.8, 1.9, .7)); D.box('kesme', (0, .2, .75), (1.6, .5, .8)); D.box('su', (0, .455, .75), (1.3, .01, .5)); D.box('kesme', (0, 1.72, 0), (2.1, .16, .9)); D.tube('demir', [(0, 1.0, .35), (0, .98, .55)], .03, 6); D.pop()
    f = lambda q: (lambda a, R: (R * cos(a), R * math.sin(a)))(q.uniform(0, 6.28), q.uniform(48, 170)); kent(U, 46, 6, f, zemin, (1, 2), .0, ('siva', 'eski-ahsap', 'moloz')); return {'dis': D, 'harim': I, 'uzak-koy': U}
def serp(r):
    L = []
    for _ in range(520):
        a, R = r.uniform(0, 6.28), 24 * (420 / 24) ** r.random(); x, z = R * cos(a), R * math.sin(a)
        if float(yolu(np.array(x), np.array(z))) < 3 or (abs(x) < 30 and -20 < z < 42): continue
        L.append((r.choice((0, 1, 2, 3, 6, 10) if R > 110 else (4, 5, 11, 12, 8)), x, z, r.uniform(7, 16), r.uniform(.8, 1)))
    L += [(5, -12, 9.5, 10, .95), (4, 12.5, 24, 9, 1), (11, -11.5, -18, 9, 1), (12, 13, -18, 10, .95)]
    for _ in range(3200):
        x, z = r.uniform(-34, 34), r.uniform(-30, 42)
        if float(yolu(np.array(x), np.array(z))) < .3 or (abs(x) < 8 and -16 < z < 6.6) or any(abs(x - a) < 5 and abs(z - b) < 5 for a, b in ((-17, 15), (17, 12), (20, 32), (-21, 33), (-20, -6), (21, -10))): continue
        L.append((r.choice(('ot', 'ot', 'cicek', 'ot', 'egrelti')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.08)))
    return L
BAS = (3.5, z1(3.5, 27), 27, .13)
DURAK = [('banisi', 1.6, z1(1.6, 9), 9), ('civisiz', 0, .03, 3), ('direk', 0, .03, -5), ('kalem', 0, .03, -9.6), ('mahfil', 1.5, 2.78, -1.6), ('unesco', -3.4, .03, -11), ('onarim', 11, z1(11, -1), -1)]
