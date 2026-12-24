"""Mevlâna Müzesi (Mevlâna Dergâhı). Batı = +z (Dervişan Kapısı), doğu = -z, kuzey = -x, güney = +x.
Semahane 17,5 × 17,5 m (docs/YENILEME-KARADENIZ-IC-ANADOLU.md); bölümlerin sırası TDV İslâm Ansiklopedisi'ne göredir. Öteki ölçüler kestirimdir."""
from yer_kit import *
gy.TILE['img:nakis'] = 2.4
KS = 'kesme'; BAS = (0, 0, 16, 0); SINIR = [(-22, 26), (22, 26), (22, .6), (30, .6), (30, -40), (24, -40), (24, -33), (20, -33), (20, -68), (-15, -68), (-15, -44), (-32, -44), (-32, .6), (-22, .6)]
ISIK = {'dis': (3072, 40), 'ic': (3072, 48), 'hucre': (2048, 40)}; GUNES = ((.3, .74, .6), 3.0, (1, .94, .84)); TAVAN = 400; YASAK = {'su', 'koyu'}
P_ = 6.5; NX, SX = 8.25, 14.75; ZS = [-42.75, -49.25, -55.75, -62.25]; W_ = (1, .95, .87)
LAMBA = [(8.25, 5, -36.25, 260, W_, .4)] + [(NX, 5.2, z, 250, W_, .4) for z in ZS[:3]] + [(SX, 5.2, z, 240, W_, .4) for z in ZS] + [(-3.75, 9, -55.75, 1200, W_, .9), (-1.6, 7, -40.4, 680, W_, .7), (15.5, 4, -4.6, 200, (1, .86, .66), .4)] + [(-28.2, 2.4, z, 40, (1, .88, .7), .25) for z in (-14.4, -18.4, -22.4)]
A = 2.9; YB = 4.2
def ic():
    NK = 'img:nakis'; B = Builder(); kp = lambda c, w=1.4, h=2.3, b='kemer': dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=h, b=b); al = ('cini', 1.1)
    G = lambda x, z, yan, pan='img:nakis', kub='img:nakis', **k: goz(B, x, z, A, YB, 'siva', kub, yan, .35, yari=(P_ / 2, P_ / 2), pan=pan, kalip='img:nakis', kal=.2, **k)
    pen = lambda c, y=1.0, w=1.2, h=1.5: dict(x0=c - w / 2, x1=c + w / 2, y0=y, y1=y + h)
    G(NX, -36.25, {'s': [kp(A)], 'n': [kp(A, 1.5)], 'e': [pen(A)]}, kub='siva')                                        # tilavet odası
    G(NX, ZS[0], {'s': [kp(A, 1.5)], 'n': 'acik', 'e': 'acik', 'w': [kp(A - .4, 1.2, 2.1)]}); G(NX, ZS[1], {'s': 'acik', 'n': 'acik', 'e': 'acik'}); G(NX, ZS[2], {'s': 'acik', 'e': 'acik', 'w': 'acik', 'n': [pen(A)]})
    G(SX, ZS[0], {'w': 'acik', 'n': 'acik', 'e': [pen(A)], 's': [pen(A)]}); G(SX, ZS[1], {'w': 'acik', 'n': 'acik', 's': 'acik', 'e': [pen(A)]}); G(SX, ZS[3], {'s': 'acik', 'n': [pen(A)], 'e': [pen(A)]})
    # Kubbe-i Hadra: kalın ayaklar, yıldız tonoz; güneyi duvarla kapalı
    for k, p, q in (('n', (SX - A, ZS[2] - A), (SX + A, ZS[2] - A)), ('s', (SX + A, ZS[2] + A), (SX - A, ZS[2] + A)), ('w', (SX - A, ZS[2] + A), (SX - A, ZS[2] - A)), ('e', (SX + A, ZS[2] - A), (SX + A, ZS[2] + A))):
        M, L = cerceve(p, q); B.push(M); o = dict(x0=.5, x1=L - .5, y0=0, y1=4.0, b='sivri'); O = [o] if k != 'e' else [dict(x0=A - .6, x1=A + .6, y0=5.2, y1=6.6)]; duvar(B, NK, L, 0, lambda x: 7.4 + A * 1.12 * (1 - (abs(x - A) / A) ** 1.75) ** .8, O, adim=.4); [soge(B, NK, q_, .35, esik=False) for q_ in O]; [aydinlik(B, q_) for q_ in O if q_['y0'] > 1]; B.box('kufi', (L / 2, 7.2, .03), (L, .42, .06)); B.pop()
    capraz(B, NK, SX - A, SX + A, ZS[2] - A, ZS[2] + A, 7.4, 14, 'altin', desen=1)
    # semahane: köşe ayakları, büyük kubbe
    X, Z, a = -3.75, -55.75, 7.0; goz(B, X, Z, a, 5.6, 'siva', NK, {k: 'acik' for k in 'nswe'}, 1.75, yari=(9.6, 9.6), pan=NK, seg=56, kasnak=1.6, kmat=KS, kalip=NK)
    h = 12.55; W4 = {'e': [dict(x0=8.75 - 2.4, x1=8.75 + 2.4, y0=0, y1=3.0, b='kemer')], 's': [kp(4.4, 1.6, 2.2)], 'n': [pen(q, 1.2, 1.4, 1.9) for q in (4, 8.75, 13.5)] + [pen(q, 6.2, 1.2, 2.2) for q in (5.6, 8.75, 11.9)], 'w': [pen(q, 1.2, 1.4, 1.9) for q in (4, 8.75, 13.5)] + [pen(q, 6.2, 1.2, 2.2) for q in (5.6, 8.75, 11.9)]}
    oda(B, X - 8.75, X + 8.75, Z - 8.75, Z + 8.75, 0, h, 'siva', 'parke', 'siva', W4); [(B.push(cerceve(p, q)[0]), [aydinlik(B, o) for o in W4[k] if o['y0'] > .1], B.pop()) for k, p, q in (('n', (X - 8.75, Z - 8.75), (X + 8.75, Z - 8.75)), ('w', (X - 8.75, Z + 8.75), (X - 8.75, Z - 8.75)))]
    for zz, k in ((-1, 'n'), (1, 's')): pass
    B.lathe('eski-ahsap', [(5.6, .015), (5.5, .02)], (X, 0, Z), 48)
    for s in (-1, 1): [(B.box('cini-mozaik', (X + s * 7.87, 3.2, Z + t * 6.985), (1.72, .5, .05)), B.box('cini-mozaik', (X + s * 6.985, 3.2, Z + t * 7.87), (.05, .5, 1.72))) for t in (-1, 1)]                 # ayak kuşakları
    for (cx, cz, L, yaw) in ((X, Z - 7.9, 14, 0), (X - 7.9, Z, 14, pi / 2)):                                                                 # ahşap mahfiller
        B.push(yercer(cx, cz, yaw)); B.box('ahsap', (0, 3.0, 0), (L, .16, 1.6)); [B.box('eski-ahsap', (q, 1.5, .7), (.16, 3, .16)) for q in np.linspace(-L / 2 + .2, L / 2 - .2, 6)]; B.box('kalem-isi', (0, 2.8, .74), (L, .28, .06)); [B.box('ahsap', (q, 3.55, .74), (.05, .95, .05)) for q in np.arange(-L / 2, L / 2 + .1, .28)]; B.box('ahsap', (0, 4.05, .74), (L, .08, .1)); B.pop()
    B.box('ahsap', (X + 7.6, .55, Z + 4.4), (1.2, 1.1, 1.2)); B.box('ahsap', (X + 7.05, 1.5, Z + 4.4), (.08, .8, 1.2)); merdiven(B, 'ahsap', X + 7.1, X + 8.1, Z + 6.2, Z + 5.0, 0, 1.1)          # na't kürsüsü
    kandillik(B, X, Z, 5.2, 2.2, 20, 12); [vitrin(B, X + q, Z + 6.6, 0, 0, 2.2, .9, .8, m, t, i) for i, (q, m, t) in enumerate(((-5, ['ahsap', 'eski-ahsap'], 'kup'), (-1.6, ['krem', 'kufi'], 'levha'), (1.8, ['bronz', 'bakir'], 'kase')))]
    # post: kırmızı post, iki yanında hırka-sikke
    B.box('kirmizi', (NX - .4, .03, ZS[2] - .2), (1.3, .05, 1.7)); [B.box('beyaz', (NX - .4 + s * 1.5, .025, ZS[2]), (.9, .04, 1.2)) for s in (-1, 1)]
    # mescid
    MX, MZ, m = -1.6, -40.4, 5.4; goz(B, MX, MZ, m, 4.4, 'siva', NK, {'s': [kp(m, 1.6, 2.4)] + [pen(q, 1.1) for q in (1.8, 9)], 'n': [kp(2 * m - .0 - 3.25, 1.6, 2.2)], 'e': [kp(m + .5 - .0, .01, .01)], 'w': [pen(q, 1.1) for q in (2.5, 5.4, 8.3)]}, .6, yari=(6.2, 6.2), pan=NK, seg=48, kasnak=1.2, kmat=KS)
    yatay(B, 'hali', [(MX - m, MZ - m), (MX + m, MZ - m), (MX + m, MZ + m), (MX - m, MZ + m)], .012); kandillik(B, MX, MZ, 4.6, 1.5, 14, 8)
    B.push(tr(MX + m - .3, 0, MZ) @ ry(-pi / 2)); tackapi(B, 'mermer', 2.6, 4.2, .3, 1.3, .9, .28, .28, 2, kapiw=.002, sira=5); B.pop(); [vitrin(B, MX + q, MZ + 1.4, 0, .012, 2.0, .9, .8, ['krem', 'kufi', 'yesil'], 'levha', 7 + i) for i, q in enumerate((-3.2,))]
    # zeminler, eşikler
    yatay(B, 'mermer-doseme', [(5, -32.5), (11.5, -32.5), (11.5, -39.5), (5, -39.5)], 0); yatay(B, 'hali', [(4.6, -39.5), (12, -39.5), (12, -59), (4.6, -59)], 0); [yatay(B, 'mermer', q, .006) for q in ([(NX - .75, -40), (NX + .75, -40), (NX + .75, -39), (NX - .75, -39)], [(4.0, ZS[2] - 2.9), (5.6, ZS[2] - 2.9), (5.6, ZS[2] + 2.9), (4.0, ZS[2] + 2.9)], [(-.25, -47.2), (1.4, -47.2), (1.4, -45.6), (-.25, -45.6)], [(-2.6, -35.5), (-.6, -35.5), (-.6, -33.6), (-2.6, -33.6)])]
    for M, o, d in ((tr(NX, 0, -39.15), dict(x0=-.75, x1=.75, y0=0, y1=2.3, b='kemer'), .7),): B.push(M); soge(B, 'mermer', o, d, esik=False); soveler(B, 'mermer', o, .24, .06, .0, alt=False); B.push(tr(-.75, 0, -.35) @ ry(1.35)); B.box('gri', (.37, 1.15, 0), (.74, 2.3, .06)); [rozet(B, 'altin', .37, y, .03, .22, 8, .05) for y in (.6, 1.2, 1.8)]; B.pop(); B.push(tr(.75, 0, -.35) @ ry(pi - 1.35)); B.box('gri', (.37, 1.15, 0), (.74, 2.3, .06)); B.pop(); B.pop()
    B.push(tr(NX, 0, -33.35) @ ry(0)); o = dict(x0=-.7, x1=.7, y0=0, y1=2.3, b='kemer'); soge(B, 'mermer', o, .4, z=.75, esik=False); soge(B, 'mermer', o, .4, z=.38, esik=False); B.pop()
    # semahane kapıları: post kubbesine kemer, mescide kapı
    B.push(tr(5.35, 0, ZS[2]) @ ry(pi / 2)); soge(B, 'mermer', dict(x0=-2.4, x1=2.4, y0=0, y1=3.0, b='kemer'), .36, esik=False); [B.box('eski-ahsap', (q, .45, -.15), (.06, .9, .06)) for q in np.arange(-2.3, 2.4, .2) if abs(q) > .8]; [B.box('eski-ahsap', (s * 1.6, .92, -.15), (1.6, .07, .1)) for s in (-1, 1)]; B.pop()
    B.push(tr(.57, 0, -45.8)); soge(B, 'mermer', dict(x0=-.8, x1=.8, y0=0, y1=2.2, b='kemer'), 1.2, esik=False); B.pop()
    # seki ve sandukalar (güney sıra) + gümüş kafes
    for z in (ZS[0], ZS[1], ZS[3]):
        B.box('mermer', (SX + .0, .25, z), (5.8, .5, 5.8)); B.box('hali', (SX, .505, z), (5.7, .02, 5.7)); [sanduka(B, SX - 2.0 + i * 1.35, z + (.2 if i % 2 else -.2), 0, .51, 1.9, .7, .75, 'ahsap', ('yesil', 'kirmizi', 'mavi', 'yesil')[(i + int(-z)) % 4]) for i in range(4)]
        if z != ZS[3]: [B.box('ahsap', (SX - 2.95, .95, z + q), (.05, .9, .05)) for q in np.arange(-2.8, 2.9, .2)]; B.box('ahsap', (SX - 2.95, 1.42, z), (.09, .08, 5.7))
    B.box('mermer', (SX, .35, ZS[2]), (5.6, .7, 5.6)); B.box('hali', (SX, .71, ZS[2]), (5.4, .02, 5.4)); sanduka(B, SX - .75, ZS[2], 0, .72, 2.7, 1.1, 1.35, 'mermer', 'altin'); sanduka(B, SX + 1.2, ZS[2] - .3, 0, .72, 2.5, 1.0, 2.0, 'ahsap', 'eski-ahsap'); B.box('siyah', (SX - .75, 1.55, ZS[2] + .2), (1.16, .5, 1.8))
    for q in np.arange(-2.3, 2.35, .16): B.box('gri', (SX - 2.95, 1.35, ZS[2] + q), (.04, 1.3, .04))
    for y in (.72, 1.35, 2.0): B.box('gri', (SX - 2.95, y, ZS[2]), (.08, .07, 4.7))
    [B.lathe('altin', [(0, 0), (.06, .06), (0, .16)], (SX - 2.95, 2.02, ZS[2] + q), 8) for q in np.arange(-2.2, 2.3, .55)]
    B.box('mermer', (NX - 2.3, .25, (ZS[0] + ZS[1]) / 2 - 2.0), (1.2, .5, 6.0)); [sanduka(B, NX - 2.3, z, 0, .5, 1.7, .6, .65, 'ahsap', 'kirmizi') for z in (-45.6, -48, -50.0)]
    for z in ZS[:3] + [-36.25]: kandillik(B, NX, z, 4.6, .8, 8, 4)
    [kandillik(B, SX, z, 4.4, .7, 8, 4) for z in ZS]; [B.box('kufi', (NX + 2.86, 3.6, -36.25 + q), (.05, .8, 1.3)) for q in (-2, 2)]
    return B
def davlumbaz(B, x, z):
    """Kutunun üstüne oturan, tavana daralan ocak davlumbazı"""
    A = [(x - 1.7, 3.6, z), (x - 1.7, 3.6, z - 1.2), (x + 1.7, 3.6, z - 1.2), (x + 1.7, 3.6, z)]; U = [(x - .8, 4.6, z), (x - .8, 4.6, z - .7), (x + .8, 4.6, z - .7), (x + .8, 4.6, z)]
    for i, t in enumerate((V(x - 99, 9, z), V(x, 9, z - 99), V(x + 99, 9, z))): B.face('siva', [A[i], A[i + 1], U[i + 1], U[i]], toward=t)
def hucre():
    """Üç derviş hücresi ve mutfak: içleri"""
    B = Builder()
    for i, z in enumerate((-14.4, -18.4, -22.4)):
        x = -28.2; goz(B, x, z, 1.75, 2.0, 'siva', 'siva', {'e': [dict(x0=1.75 - .5, x1=1.75 + .5, y0=0, y1=1.9), dict(x0=2.55, x1=3.25, y0=.9, y1=1.9)], 'w': [dict(x0=1.3, x1=2.2, y0=1, y1=2.1)]}, .3, yari=(2.25, 2.0), seg=28, kasnak=.3); yatay(B, 'parke', [(x - 1.75, z - 1.75), (x + 2.4, z - 1.75), (x + 2.4, z + 1.75), (x - 1.75, z + 1.75)], 0); B.box('kilim', (x, .012, z), (2.2, .02, 1.9))
        B.push(tr(x + 1.75, 0, z) @ ry(pi / 2)); soge(B, 'mermer', dict(x0=-.5, x1=.5, y0=0, y1=1.9), .6, z=.6, esik=False); soge(B, 'mermer', dict(x0=-1.5, x1=-.8, y0=.9, y1=1.9), .6, z=.6); B.pop()
        B.push(tr(x, 0, z - 1.74)); [B.box('mermer', (s * .44, .43, .2), (.16, .86, .36)) for s in (-1, 1)]; B.box('mermer', (0, .9, .24), (1.12, .1, .52)); B.lathe('siva', [(.48, .95), (.44, 1.15), (.3, 1.7), (.14, 2.3), (.1, 2.9)], (0, 0, .03), 24); B.face('siyah', [(-.35, .05, .06), (.35, .05, .06), (.35, .8, .06), (-.35, .8, .06)], toward=V(0, 0, 9)); B.box('mermer', (0, .03, .3), (1.1, .06, .6)); B.pop()
        B.box('ahsap', (x - 1.35, .2, z + .3), (.75, .4, 2.4)); B.box(('kirmizi', 'yesil', 'mavi')[i], (x - 1.35, .44, z + .3), (.72, .1, 2.3)); B.box('ahsap', (x + .4, .3, z + 1.1), (.8, .06, .45)); [B.box('ahsap', (x + .4 + s * .32, .15, z + 1.1), (.05, .3, .4)) for s in (-1, 1)]; B.box('krem', (x + .4, .36, z + 1.1), (.5, .05, .34)); [B.lathe('krem', [(.12, 0), (.14, .16), (.1, .34), (0, .36)], (x - 1.55, 1.45 + 0, z - 1.2 + k * .5), 12) for k in range(2)]; B.box('ahsap', (x - 1.6, 1.42, z - .95), (.3, .04, 1.2))
    # matbah-ı şerif: iki ocaklı mutfak
    x0, x1, z0, z1 = 9.05, 22, -8.6, -1; oda(B, x0, x1, z0, z1, 0, 4.6, 'siva', 'doseme', 'ahsap', {'n': [dict(x0=2.15, x1=3.55, y0=0, y1=2.1, b='kemer')] + [dict(x0=q - .05, x1=q + .95, y0=1.1, y1=2.5) for q in (5.4, 8, 10.6)]}); [B.box('eski-ahsap', (x, 4.45, (z0 + z1) / 2), (.22, .28, z1 - z0)) for x in np.arange(x0 + .8, x1, 1.3)]
    for x in (13, 18): B.box('siva', (x, 3.1, z1 - .6), (3.4, 1.0, 1.2)); davlumbaz(B, x, z1); [B.box('kesme', (x + s * 1.55, 1.3, z1 - .5), (.3, 2.6, 1.0)) for s in (-1, 1)]; B.box('kesme', (x, .2, z1 - .55), (2.8, .4, 1.1)); B.face('siyah', [(x - 1.4, .4, z1 - .03), (x + 1.4, .4, z1 - .03), (x + 1.4, 2.6, z1 - .03), (x - 1.4, 2.6, z1 - .03)], toward=V(x, 1, -99)); [B.lathe('bakir', [(0, 0), (.3, .02), (.42, .2), (.4, .5), (.46, .54), (.36, .5), (.3, .12), (0, .1)], (x + q, .42, z1 - .6), 18) for q in (-.65, .55)]
    B.box('ahsap', (11, .06, -5.2), (1.6, .12, 1.6)); B.cyl('demir', (11, .16, -5.2), .02, .1); B.box('kirmizi', (19.8, .05, -6.8), (1.1, .08, 1.4)); [B.lathe('eski-ahsap', [(.55, 0), (.6, .3), (.55, .34), (0, .34)], (x, 0, -6.2), 20) for x in (15, 17.4)]; [[B.lathe('bakir', [(0, .34), (.1, .35), (.16, .42), (.14, .42), (.08, .37), (0, .37)], (x + cos(a) * .36, 0, -6.2 + sin(a) * .36), 10) for a in (0, 1.6, 3.1, 4.7)] for x in (15, 17.4)]
    B.push(tr(11.9 + 0, 0, z0) @ ry(pi)); o = dict(x0=-.7, x1=.7, y0=0, y1=2.1, b='kemer'); soge(B, 'mermer', o, .6, z=.6, esik=False); B.pop(); return B
def dis():
    B = Builder(); T = -1.2; cor = lambda L, H, m=KS: (B.box(m, (L / 2, H - .1, .12), (L + .2, .22, .3)), B.box(m, (L / 2, H - .32, .06), (L + .1, .14, .16)))
    def yuz(P, H, acik={}, y0=T, mat=KS):
        for i in range(len(P)):
            a, b = P[i], P[(i + 1) % len(P)]; M, L = cerceve(a, b); O = acik.get(i, []); B.push(M); duvar(B, mat, L, y0, H, O); cor(L, H); [pencere(B, o, d=.4, sove='mermer', w=.16) for o in O if o['y0'] > .1]; B.pop()
    w = lambda c, y=1.0, W=1.2, h=1.5: dict(x0=c - W / 2, x1=c + W / 2, y0=y, y1=y + h)
    P = [(4.6, -32.6), (11.9, -32.6), (11.9, -39.1), (18.4, -39.1), (18.4, -65.9), (-13.6, -65.9), (-13.6, -46.3), (-8.0, -46.3), (-8.0, -34.2), (4.6, -34.2)]
    kapi_ = dict(x0=NX - 4.6 - .7, x1=NX - 4.6 + .7, y0=0, y1=2.3, b='kemer'); yuz(P, 7.25, {0: [dict(kapi_, y0=T)], 1: [w(3.65)], 2: [w(3.2)], 3: [w(-39.1 - z) for z in ZS if z != ZS[2]], 4: [w(18.4 - SX), w(18.4 - NX)] + [w(18.4 - q, 1.2, 1.4, 1.9) for q in (1.0, -3.75, -8.5)], 5: [w(65.9 + q, 1.2, 1.4, 1.9) for q in (-60.5, -55.75, -51)], 7: [w(46.3 + q, 1.1) for q in (-43.3, -40.4, -37.5)], 8: [w(8 - 5.2, 1.1), dict(x0=8 - 1.6 - .8, x1=8 - 1.6 + .8, y0=T, y1=2.4, b='kemer'), w(8 + 2.0, 1.1)]})
    # semahane ve mescidin yükselen gövdeleri
    def govde(cx, cz, a, y0, y1, O=()):
        Q = [(cx - a, cz + a), (cx + a, cz + a), (cx + a, cz - a), (cx - a, cz - a)]; yuz(Q, y1, {i: [dict(o) for o in O] for i in range(4)}, y0)
    govde(-3.75, -55.75, 9.6, 7.1, 12.6, [w(9.6 + q, 7.9, 1.2, 2.2) for q in (-3.15, 0, 3.15)]); govde(-1.6, -40.4, 6.2, 7.1, 9.8)
    for x, z in ((-12.6, -47), (-12.6, -64.8), (5.0, -64.8)): B.box(KS, (x, 3, z), (2.2, 8.4, 2.6))
    catiduz(B, 'kursun', 4.4, 18.4, -65.9, -58.8, 7.12) if 0 else catiduz(B, 'kursun', 5.1, 11.5, -65.9, -59, 7.12); catiduz(B, 'kursun', -13.6, -8, -46.95, -46.3, 7.12); catiduz(B, 'kursun', 4.4, 5.0, -46.9, -32.6, 7.11)
    # Yeşil Kubbe
    B.push(tr(SX, 0, ZS[2])); [(B.push(cerceve(*q)[0]), duvar(B, KS, 6.6, 7.0, 11.4), B.pop()) for q in (((-3.3, 3.3), (3.3, 3.3)), ((3.3, 3.3), (3.3, -3.3)), ((3.3, -3.3), (-3.3, -3.3)), ((-3.3, -3.3), (-3.3, 3.3)))]; catiduz(B, 'kursun', -3.4, 3.4, -3.4, 3.4, 11.4); B.lathe(KS, [(3.9, 11.4), (3.3, 12.2)], (0, 0, 0), 16); B.pop(); dilimli(B, 'cini', SX, ZS[2], 11.8, 18.2, 3.15, 6.2, 16, 6, 'kufi')
    # tilavet cephesi: kapı, levha, geniş ahşap saçak
    B.push(tr(NX, 0, -32.6)); k = dict(x0=-.7, x1=.7, y0=0, y1=2.3, b='kemer'); soveler(B, 'mermer', k, .3, .1, alt=False); B.box('kufi', (0, 3.75, .06), (2.6, .55, .1)); [B.box('mermer', (s * 1.7, 2.2, .08), (.4, 4.4, .16)) for s in (-1, 1)]; B.box('mermer', (0, 4.5, .1), (4.0, .3, .3)); B.pop(); [(B.push(tr(NX + s * .7, 0, -33.2) @ ry(0)), B.push(ry(-s * 1.3)), B.box('ahsap', (-s * .35, 1.45, 0), (.7, 2.9, .06)), B.pop(), B.pop()) for s in (-1, 1)]
    merdiven(B, 'mermer', NX - 1.8, NX + 1.8, -30.9, -31.9, -.17, 0) if 0 else B.box('mermer', (NX, -.02, -31.7), (4.4, .06, 1.8))
    # son cemaat yeri: üç kubbeli göz
    for i in range(3):
        cx = -5.6 + i * 4.1; goz(B, cx, -31.95, 1.75, 3.0, KS, 'siva', {'s': 'acik', 'n': 'acik', 'w': 'acik', 'e': 'acik'}, .3, seg=28, kasnak=.3, y0=2.6, yari=(2.05, 2.25))
    for i in range(4): sutun(B, 'mermer', -7.65 + i * 4.1, -30.05, 0, 3.1, .2, 'mukarnas')
    M, L = cerceve((-7.9, -29.7), (4.9, -29.7)); O = [dict(x0=.25 + i * 4.1 + .3, x1=.25 + (i + 1) * 4.1 - .3 + .0, y0=2.6, y1=3.05, b='kemer') for i in range(3)]; B.push(M); duvar(B, KS, L, 3.02, 5.2, [dict(o, y0=3.02) for o in O], adim=.6); [soge(B, KS, dict(o, y0=3.02), .4, esik=False) for o in O]; cor(L, 5.2); B.pop()
    for x, s in ((-7.9, -1), (4.9, 1)): M, L = cerceve((x, -34.2), (x, -29.7)) if s < 0 else cerceve((x, -29.7), (x, -34.2)); B.push(M); o = dict(x0=.5, x1=4.0, y0=3.02, y1=3.05, b='kemer'); duvar(B, KS, L, 3.02, 5.2, [o], adim=.6); soge(B, KS, o, .4, esik=False); cor(L, 5.2); B.pop()
    B.box('mermer', (-1.5, .0, -32), (12.6, .05, 4.4)); kp = dict(x0=-.8, x1=.8, y0=0, y1=2.4, b='kemer'); B.push(tr(-1.6, 0, -34.2)); tackapi(B, 'mermer', 3.4, 4.6, .12, 1.7, 2.35, .06, .12, 2, kapiw=1.6, sira=4) if 0 else (soveler(B, 'mermer', kp, .3, .09, alt=False), soge(B, 'mermer', kp, .8, esik=False)); B.pop()
    minare(B, KS, 6.3 - .2, -41.8 + 0, 7.1, 20, .95, 2.2, 1.2, 'kursun', (.68,), 'cini')
    # semahane–mescid kapısı kuzeyden (iç kapı ic grubunda); türbeler
    def turbe(x, z, r, h, ad=None, rev=False):
        K = cok(r, 8); 
        for i in range(8):
            a, b = K[i], K[(i + 1) % 8]; M, L = cerceve((x + b[0], z + b[1]), (x + a[0], z + a[1])); B.push(M); O = [] if i % 2 else [w(L / 2, .9, 1.0, 1.7), w(L / 2, 3.4, .8, 1.0)]; duvar(B, KS, L, T, h, O); [pencere(B, o, d=.35, sove='mermer', w=.14) for o in O]; cor(L, h); B.pop()
        B.prism('kursun', [(x + p[0], z + p[1]) for p in cok(r + .1, 8)], h - .02, h + .02); B.lathe(KS, [(r * .93, 0), (r * .93, .9), (r * .98, 1)], (x, h, z), 16); B.lathe('kursun', [(r * .93 * cos(t), 1 + r * .85 * sin(t)) for t in [i / 10 * pi / 2 for i in range(11)]], (x, h, z), 32); B.lathe('altin', [(.05, r * .85 + 1), (.16, r * .85 + 1.3), (.04, r * .85 + 1.6), (0, r * .85 + 2.2)], (x, h, z), 8)
    turbe(18.5, -14.6, 3.7, 6.2); turbe(25.5, -20.5, 3.7, 6.2); turbe(18.8, -27.4, 3.9, 6.6); turbe(16.6, -34.6, 3.5, 6.4); [sutun(B, 'mermer', 13.6, -14.6 + q, 0, 3, .17, 'mukarnas') for q in (-1.5, 1.5)]; B.box(KS, (14.0, 3.35, -14.6), (1.6, .7, 4.2)); B.lathe('kursun', [(1.7 * cos(t), 1.2 * sin(t)) for t in [i / 8 * pi / 2 for i in range(9)]], (14.2, 3.7, -14.6), 20)
    # hücre sıraları: revak, kubbeler, uzun bacalar
    for i, z in enumerate([-2.4 - k * 4 for k in range(9)]):
        kx = -28.2; acik = z in (-14.4, -18.4, -22.4) or i in (3, 4, 5)
        if not acik: B.lathe('kursun', [(2.05, 0), (2.05, .3)] + [(1.95 * cos(t), .3 + 1.8 * sin(t)) for t in [k / 8 * pi / 2 for k in range(9)]], (kx, 3.75, z), 24); catiduz(B, 'kursun', -30.6, -25.8, z - 2, z + 2, 3.77)
        else: catiduz(B, 'kursun', -26, -25.8, z - 2, z + 2, 3.77)
        M, L = cerceve((-25.85, z + 2), (-25.85, z - 2)); O = [dict(x0=1.5, x1=2.5, y0=T, y1=1.9), dict(x0=.5, x1=1.2, y0=.9, y1=1.9)]; B.push(M); duvar(B, 'siva', L, T, 3.8, O); soveler(B, 'mermer', dict(O[0], y0=0), .14, .05, alt=False); soveler(B, 'mermer', O[1], .1, .04); (acik or (pencere(B, O[1], d=.25, sove=None), B.face('ahsap', [(1.5, 0, -.2), (2.5, 0, -.2), (2.5, 1.9, -.2), (1.5, 1.9, -.2)], toward=V(2, 1, 99)), soge(B, 'mermer', dict(O[0], y0=0), .2))); B.pop()
        B.box(KS, (-29.6, 4.4, z - 1.5), (.75, 1.4, .75)); B.lathe(KS, [(.36, 5.1), (.3, 6.9), (.42, 7.0), (.42, 7.15), (0, 8.0)], (-29.6, 0, z - 1.5), 8)
        sutun(B, 'mermer', -23.3, z + 2, 0, 2.9, .15, 'mukarnas'); goz(B, -24.6, z, 1.1, 2.75, KS, 'siva', {k: 'acik' for k in 'nswe'}, .2, seg=20, kasnak=.15, y0=2.75, yari=(1.25, 2.0), alem=False)
    M, L = cerceve((-23.1, -.4), (-23.1, -36.4)); B.push(M); O = [dict(x0=k * 4 + .35, x1=k * 4 + 3.65, y0=2.85, y1=2.85, b='sivri') for k in range(9)]; duvar(B, KS, L, 2.85, 5.0, O, adim=.7); [soge(B, KS, o, .35, esik=False) for o in O]; cor(L, 5.0); B.pop(); sutun(B, 'mermer', -23.3, -36.4, 0, 2.9, .15, 'mukarnas'); catiduz(B, 'kursun', -25.9, -23, -36.4, -.4, 3.92); yatay(B, 'mermer-doseme', [(-26, -37), (-23, -37), (-23, 0), (-26, 0)], .02)
    M, L = cerceve((-30.6, -38.4), (-30.6, 0)); B.push(M); O = [w(38.4 + z, 1.0, .9, 1.1) for z in [-2.4 - k * 4 for k in range(9)]]; duvar(B, KS, L, T, 3.9, O); [pencere(B, o, d=.3, sove='mermer', w=.12) for o in O]; cor(L, 3.9); B.pop()
    # batı cephesi: hücreler, Dervişan Kapısı, mutfak
    kg = dict(x0=30.6 - 1.4, x1=30.6 + 1.4, y0=T, y1=2.6, b='sivri'); O = [w(q, 1.0, .9, 1.1) for q in (3, 7, 11, 15, 19, 23, 27, 34.6, 42, 46, 50)]; M, L = cerceve((-30.6, 0), (22.6, 0)); B.push(M); duvar(B, KS, L, T, 4.0, O + [kg]); [pencere(B, o, d=.3, sove='mermer', w=.12) for o in O]; cor(L, 4.0); soveler(B, 'mermer', dict(kg, y0=0), .35, .12, alt=False); B.box('mermer', (30.6, 5.4, .02), (5.4, 1.4, .5)) if 0 else None; B.box('kufi', (30.6, 4.9, .2), (2.6, .6, .1)); B.pop()
    B.box(KS, (0, 5.1, -.3), (5.2, 2.0, .9)); B.box('kursun', (0, 6.15, -.3), (5.6, .14, 1.3)); yatay(B, 'doseme', [(-1.6, 1), (1.6, 1), (1.6, -7), (-1.6, -7)], .01)
    for s in (-1, 1): M, L = (cerceve((-1.6, 0), (-1.6, -4.6)) if s < 0 else cerceve((1.6, -4.6), (1.6, 0))); B.push(M); duvar(B, 'siva', L, 0, 3.0, []); B.pop()
    tonoz(B, 'siva', -1.6, 1.6, -4.6, 0, 2.6, 'sivri', 10); [(B.push(tr(s * 1.4, 0, -.3) @ ry(-s * 1.35)), B.box('ahsap', (-s * .7, 1.9, 0), (1.4, 3.6, .1)), B.pop()) for s in (-1, 1)]
    for s, x0, x1 in ((-1, -25.8, -1.6), (1, 1.6, 9)):
        M, L = cerceve((x1, -4.6), (x0, -4.6)); n = max(1, round(L / 4)); B.push(M); O = []; [O.extend([dict(x0=(i + .5) * L / n - .5, x1=(i + .5) * L / n + .5, y0=T, y1=1.9), dict(x0=(i + .5) * L / n - 1.5, x1=(i + .5) * L / n - .8, y0=.9, y1=1.9)]) for i in range(n)]; duvar(B, 'siva', L, T, 3.8, O)
        for o in O: soveler(B, 'mermer', dict(o, y0=max(0, o['y0'])), .12, .04, alt=False); (pencere(B, o, d=.25, sove=None) if o['y0'] > .1 else (B.face('ahsap', [(o['x0'], 0, -.2), (o['x1'], 0, -.2), (o['x1'], 1.9, -.2), (o['x0'], 1.9, -.2)], toward=V(o['x0'], 1, 99)), soge(B, 'mermer', dict(o, y0=0), .2)))
        B.pop(); [(B.lathe('kursun', [(2.0, 0), (2.0, .3)] + [(1.9 * cos(t), .3 + 1.7 * sin(t)) for t in [k / 8 * pi / 2 for k in range(9)]], (x0 + (i + .5) * L / n, 3.8, -2.3), 24), B.box(KS, (x0 + (i + .15) * L / n, 4.4, -1), (.7, 1.3, .7)), B.lathe(KS, [(.34, 5.0), (.28, 6.8), (.4, 6.9), (.4, 7.05), (0, 7.9)], (x0 + (i + .15) * L / n, 0, -1), 8)) for i in range(n)]
    catiduz(B, 'kursun', -30.6, -1.6, -4.6, 0, 3.82); catiduz(B, 'kursun', -1.6, 1.6, -4.6, 0, 4.4); catiduz(B, 'kursun', 1.6, 9, -4.6, 0, 3.82); B.face('siva', [(-1.6, 2.6, -4.6), (1.6, 2.6, -4.6), (1.6, 4.4, -4.6), (-1.6, 4.4, -4.6)], toward=V(0, 3, -99)) if 0 else (B.push(tr(0, 0, -4.6) @ ry(pi)), duvar(B, 'siva', 3.2, 2.6, 4.4, [dict(x0=-1.6, x1=1.6, y0=2.6, y1=2.6, b='sivri')], x0=-1.6, adim=.4), B.pop())
    M, L = cerceve((22.6, -9.2), (9, -9.2)); O = [dict(x0=22.6 - 11.9 - .7, x1=22.6 - 11.9 + .7, y0=T, y1=2.1, b='kemer')] + [dict(x0=22.6 - 9 - q - 1, x1=22.6 - 9 - q, y0=1.1, y1=2.5) for q in (5.4, 8, 10.6)]; B.push(M); duvar(B, KS, L, T, 5.2, O); [soveler(B, 'mermer', dict(o, y0=max(0, o['y0'])), .16, .05, alt=False) for o in O]; [soge(B, 'mermer', o, .6) for o in O[1:]]; B.pop()
    for a, b in (((9, -9.2), (9, 0)), ((22.6, 0), (22.6, -9.2))): M, L = cerceve(a, b); B.push(M); duvar(B, KS, L, T, 5.2, []); B.pop()
    M, L = cerceve((9, 0), (22.6, 0)); B.push(M); duvar(B, KS, L, 4.0, 5.2, []); B.pop(); kirma(B, 9, 22.6, -9.2, 0, 5.2, 2.4, .5, mat='kursun'); [(B.box(KS, (x, 7.4, -1.4), (1.3, 3.0, 1.3)), B.lathe(KS, [(.6, 8.9), (.5, 10.6), (.66, 10.7), (.66, 10.9), (0, 12)], (x, 0, -1.4), 8)) for x in (13, 18)]
    # avlu: döşeme, şadırvan, havuz, selsebil, bahçeler
    yatay(B, 'doseme', [(-23, -30), (30, -30), (30, -4.6), (-23, -4.6)], -.02); yatay(B, 'doseme', [(-23, -46.3), (-8, -46.3), (-8, -30), (-23, -30)], -.02); yatay(B, 'doseme', [(4.6, -32.6), (4.6, -30), (30, -30), (30, -39.1), (11.9, -39.1), (11.9, -32.6)], -.02); yatay(B, 'doseme', [(-30.6, -46.3), (-23, -46.3), (-23, -37), (-30.6, -37)], -.02)
    sadirvan(B, 'mermer', -3.5, -18, 0, 3.6, 8, 3.1, 1.6); B.lathe('mermer', [(2.6, 0), (2.6, .5), (2.2, .5), (2.2, .1), (0, .1)], (7.5, 0, -14), 8); B.lathe('su', [(2.2, .36), (0, .36)], (7.5, 0, -14), 8)
    B.push(tr(-14, 0, -29.8)); B.box('mermer', (0, 1.5, -.3), (2.4, 3, .5)); [B.box('mermer', (0, .7 + i * .45, .05 + .1 * (3 - i) * .3), (1.6 - i * .25, .08, .5 - i * .06)) for i in range(4)]; B.box('mermer', (0, .25, .5), (2.4, .5, 1.2)); B.box('su', (0, .42, .5), (2.1, .2, 1.0)); B.pop()
    for (cx, cz, a, b) in ((-14, -12, 5, 3.2), (-14, -22, 5, 3.2), (4, -24.5, 3.4, 2.2)): [B.box('mermer', c, s) for c, s in (((cx, .12, cz - b), (2 * a + .3, .28, .3)), ((cx, .12, cz + b), (2 * a + .3, .28, .3)), ((cx - a, .12, cz), (.3, .28, 2 * b)), ((cx + a, .12, cz), (.3, .28, 2 * b)))]; yatay(B, 'cim', [(cx - a, cz - b), (cx + a, cz - b), (cx + a, cz + b), (cx - a, cz + b)], .16)
    # dış meydan
    yatay(B, 'doseme', [(-40, 0), (40, 0), (40, 30), (-40, 30)], -.02); [bank(B, x, 9, pi if 0 else 0, 0) for x in (-12, -8, 8, 12)]; [(B.lathe('demir', [(.12, 0), (.06, .3), (.05, 3.6), (.2, 3.8)], (x, 0, z), 8), lale(B, 'isik-beyaz', x, 4, z, .24)) for x, z in ((-5, 7), (5, 7), (-16, 7), (16, 7), (-8, -8.5), (4, -10), (-17, -17), (9, -27))]; levha(B, 4.2, 3.4, -.25, 0, 'Mevlâna Müzesi|Dervişan Kapısı')
    for a, b in (((22.6, 0), (30, 0)), ((30, 0), (30, -39.5)), ((30, -39.5), (18.4, -39.5)), ((-13.6, -46.3), (-30.6, -46.3)), ((-30.6, -46.3), (-30.6, -38.4))):   # çevre duvarı
        M, L = cerceve(a, b)
        for s in (0, 1): B.push(M @ (tr(L, 0, -.5) @ ry(pi) if s else np.eye(4))); duvar(B, KS, L, T, 2.6, []); B.pop()
        B.push(M); B.box(KS, (L / 2, 2.68, -.25), (L, .18, .8)); B.pop()
    return B
def cok(r, n): return [(r / cos(pi / n) * cos(pi / n + i * 2 * pi / n), r / cos(pi / n) * sin(pi / n + i * 2 * pi / n)) for i in range(n)]
def zemin(x, z): return -.08 - .25 * yumusak((np.maximum(np.abs(x) - 38, np.maximum(z - 29, -70 - z))) / 12) + 0 * x
def yol(x, z): return np.maximum(yumusak((6 - np.abs(z - 125)) / .6), yumusak((6 - np.abs(x - 62)) / .6)) * (z > -300)
def renk(x, z, y, ny):
    n = .5 + .3 * np.sin(x * .23) * np.sin(z * .19 + 1) + .2 * np.sin(x * .7 + z * .5); c = karis(linr('#66763f'), linr('#838a52'), n); m = yumusak((40 - np.abs(x)) / 1.5) * yumusak((112 - z) / 1.5) * (z > 28); c = karis(c, linr('#a9a498'), m); k = yumusak((np.maximum(np.abs(x) - 60, np.maximum(z - 130, -110 - z))) / 10); c = karis(c, linr('#a8a49a'), k * .8); return karis(c, linr('#5b5c5e'), yol(x, z))
def araziKes(x, z): return ((x > -30.4) & (x < 29.8) & (z > -46) & (z < 29.5)) | ((x > -13.4) & (x < 18.2) & (z > -65.7) & (z < -40))
ARAZI = dict(cx=0, cz=0, yari=80, R=1000, n=180)
def model():
    U = Builder(); f = lambda r: (lambda x, z: None if (abs(x) < 72 and -115 < z < 140) else (x, z))(r.uniform(-1, 1) * 380, r.uniform(-380, 400)); kent(U, 170, 5, f, zemin, (3, 6), .85)
    S = Builder(); S.push(tr(0, -.45, 0)); mm = 'kesme'                                                                      # Selimiye Camii (16. yüzyıl), sadeleştirilmiş
    S.box(mm, (0, 5.5, 88), (26, 13, 24)); S.box(mm, (0, 13, 88), (18, 4, 18)); kubbe(S, 'kursun', 0, 88, 15, 7.6, kasnak=2.4, kmat=mm); [kubbe(S, 'kursun', x, 71.5, 7.4, 2.0, kasnak=.4, seg=20) for x in (-10.5, -6.3, -2.1, 2.1, 6.3, 10.5)]; S.box(mm, (0, 6.8, 71.5), (26, 1.2, 5)); [sutun(S, 'mermer', x, 69.4, 0, 6.2, .3, 'mukarnas') for x in np.linspace(-12.4, 12.4, 7)]; [minare(S, mm, x, 76, 0, 32, 1.15, 3.6, 13, serefe=(.7,)) for x in (-15, 15)]
    [[S.box('koyu', (x, y, 75.95), (1.4, 2.4, .1)) for x in (-9, -5.4, 5.4, 9)] for y in (3, 9)]; S.box('koyu', (0, 2.2, 75.95), (2.2, 4.4, .1))
    return {'ic': ic(), 'hucre': hucre(), 'dis': dis(), 'uzak-kent': U, 'uzak-selimiye': S}
def serp(r):
    L = []
    for cx, cz, a, b in ((-14, -12, 5, 3.2), (-14, -22, 5, 3.2), (4, -24.5, 3.4, 2.2)): L += [('cicek', cx + r.uniform(-a, a) * .9, cz + r.uniform(-b, b) * .85, r.uniform(.4, .65), 1, .16) for _ in range(int(a * b * 7))]
    L += [(14, x, z, h, 1, 0) for x, z, h in ((-18, -12, 8), (-10, -23, 7.5), (27, -10, 9), (27.5, -28, 9.5), (24, -35, 8), (-27, -42, 9), (-20, -43, 8.5), (-16, -40, 7))]
    for i in range(60): a = r.random() * 2 * pi; d = r.uniform(46, 62); x, z = d * cos(a), 10 + d * 1.2 * sin(a); (abs(x) > 34 and z < 60 or z < -72) and L.append((r.choice((11, 11, 12, 14)), x, z, r.uniform(6, 10), 1))
    for s in (-1, 1): L += [(11, s * 34, z, r.uniform(5.5, 7), 1) for z in range(8, 110, 9)]
    for i in range(90): L.append((14, 34 + r.random() * 25, -15 - r.random() * 90, r.uniform(6, 11), 1))
    return L
DURAK = [('meydan', 0, 0, 8), ('sadirvan', -3.5, 0, -12.6), ('hucre', -27.6, 0, -18), ('matbah', 14, 0, -5.4), ('tilavet', NX, 0, -36), ('ussak', NX, 0, -46), ('yesil', NX + 1.6, 0, -55.8), ('sema', -3.75, 0, -55.75), ('mescid', -1.6, 0, -39)]
