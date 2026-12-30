"""Eshab-ı Kehf Külliyesi (Afşin): meydan, ribat, cami, mağara, Kadınlar Mescidi, Paşa Çardağı, han.
Kaynak: docs/YENILEME-AKDENIZ.md. Ribatın 14 × 19,4 m, hanın 28 × 20 m ölçüsü ve yapıların birbirine göre yeri yayından; iç düzenler, kotlar ve yamaç temsilîdir.
Mağaranın tavanı gerçekte ortalama 1,10 m; burada yürünebilsin diye yükseltildi. x doğu (vadi), batı yamaç, kuzey = -z."""
from akd_kit import *
from oyma_kit import galeri, odac, kure, yumin, izgara, yuzey, taban
YASAK = {'koyu', 'su', 'cam'}; T1 = boya('#f7e6c6', 'kesme'); T2 = boya('#f3e8d0', 'kirectasi'); TH = boya('#f2ead6', 'kesme'); TK = boya('#efdfbd', 'kesme'); TG_ = boya('#dfae98', 'tugla'); AR = boya('#8f8a84', 'arnavut'); BN = boya('#d9d2c4', 'doseme'); KX = boya('#d2c2a4', 'kayalik'); SC = boya('#aab4bb', 'sac'); DM = 'eski-ahsap'; DK = boya('#d8d2c6', 'doseme'); BY = boya('#efeae0', 'siva')
R0, R1, Z0, Z1 = -7, 7, -11.4, 8.0     # ribat
CX0, CX1, CZ0, CZ1 = -13, 8, -30, -17  # cami
HZ = 62                                 # hanın kuzey cephesi
YS = 2.0                                # ribat sahanlığı, cami ve mağara kotu
UST = [(-14.3, 90), (-14.3, 8.5), (-8.4, 8.5), (-8.4, -16.4), (-13.6, -16.4), (-13.6, -32), (0, -35), (12, -60), (12, -400), (-900, -400), (-900, 90)]
BAS = (5, .06, 44, .12); ADIM = .24; TAVAN = 60
CK = [(-14, 10.4, 4), (-18, 10, 4), (-24, 4, 6.4), (-27.5, -7, 9), (-25, -16, 10)]; _c = np.array(CK, float); _t = np.r_[0, np.cumsum(np.hypot(*np.diff(_c[:, :2], axis=0).T))]; _t /= _t[-1]
YOL = [([(x, z) for x, z, _ in CK], 2.8), ([(-18, 10), (-19, 24), (-18, 40)], 2.2), ([(13.5, 90), (13.5, -34)], 10)]; EG, yk_ = yolag(YOL)
SINIR = [(23.4, 61), (23.4, -33), (-30, -33), (-32, -4), (-24, 14), (-24, 46), (-15.2, 46), (-15.2, 84), (15.2, 84), (15.2, 61)]
ISIK = {'ribat': (4096, 26), 'cami': (4096, 34), 'magara': (3072, 40), 'mescit': (2048, 28), 'han': (4096, 24), 'meydan': (4096, 24), 'yamac': (2048, 14)}
GUNES = ((.55, .62, .56), 3.1, (1, .95, .86)); LAMBA = [(-9, 5.6, -23.5, 230, (1, .84, .62), .25), (-1, 5.6, -23.5, 230, (1, .84, .62), .25), (5, 5.6, -20, 170, (1, .84, .62), .25), (-10, 3.9, -14.4, 80, (1, .8, .55), .15), (-12.4, 3.5, -7.6, 80, (1, .76, .5), .15), (-17, 3.5, -5, 90, (1, .76, .5), .15), (-14.6, 3.5, -.6, 80, (1, .76, .5), .15)]
def alcak(x, z): return 2 * yumusak((13 - z) / 24)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .07, z * .07, 0, 4); r = np.hypot(x, z)
    t = np.maximum(-cokuz(x, z, UST), 0); u = 4 + 2.2 * yumusak((5 - z) / 7) + 17 * yumusak((t - 5) / 46) + .16 * np.minimum(t, 420) + .9 * g * yumusak((t - 1.5) / 7)
    d = alcak(x, z) - .02 - 11 * yumusak((x - 25.5) / 36) - .05 * np.clip(x - 60, 0, 500) + .5 * g * yumusak((x - 25) / 9); d = d + 13 * yumusak((x - 260) / 420)
    h = np.where(cokuz(x, z, UST) < 0, u, d); yd, yt = yakinlik(_c[:, :2], x, z); m = yumusak((4.6 - yd) / 3) * (cokuz(x, z, UST) < 0) * yumusak((-14.2 - x) / .2 + .5); h = h * (1 - m) + np.interp(yt, _t, _c[:, 2]) * m
    y2 = 1 - np.abs(fgur(x * .0011, z * .0011, 0, 13)) * 1.4; return h + yumusak((r - 480) / 1300) * (120 + 210 * y2 + 30 * fgur(x * .006, z * .006, 0, 2)) * (.45 + .55 * yumusak((-x + 500) / 1500))
z1 = sf(zemin); renk = akrenk(yk_, None, .4, ot=('#a39a5f', '#bfa96c'), tas='#c9bb9c', uz=('#8d9364', 220, 460), kayak=(.82, .12)); ARAZI = dict(cx=-6, cz=0, yari=74, R=2600, n=420, mal='cim', isik=96)
def araziKes(x, z): return (x > -14.5) & (x < -8.0) & (z > -17.6) & (z < -11.0)
def bina(B, x0, x1, z0, z1_, y0, y1, mat, O={}, dip=1.2, cam=.35):
    """dış duvarları tek yüzlü kütle; O: {'n','s','e','w'} → açıklıklar (kapali: pencere)"""
    for k, a, b in (('s', (x0, z1_), (x1, z1_)), ('e', (x1, z1_), (x1, z0)), ('n', (x1, z0), (x0, z0)), ('w', (x0, z0), (x0, z1_))):
        M, L = cerceve(a, b); B.push(M); duvar(B, mat, L, y0 - dip, y1, O.get(k, []))
        for o in O.get(k, []): (kapi(B, o, d=.35, sove=TK) if o.get('kp') else pencere(B, o, d=cam, sove=TK, w=.12))
        B.pop()
def ribat():
    B = Builder(); k = 8.6; H = 12.2; W = lambda c, y, w=.8, h=1.1: dict(x0=c - w / 2, x1=c + w / 2, y0=y, y1=y + h, b='kemer')
    alt = {'e': [W(3.2, 3.2, .55, .9), W(9.7, 3.4, .55, .9)], 'w': [], 'n': [], 's': []}; ustp = {'s': [W(1.75, 9.3), W(12.25, 9.3)], 'e': [W(5.8, 9.3), W(12.4, 9.3)], 'n': [W(4, 9.3), W(10, 9.3)], 'w': [W(6, 9.3), W(13, 9.3)]}
    for s, a, b in (('s', (R0, Z1), (R1, Z1)), ('e', (R1, Z1), (R1, Z0)), ('n', (R1, Z0), (R0, Z0)), ('w', (R0, Z0), (R0, Z1))):
        M, L = cerceve(a, b); B.push(M); duvar(B, T1, L, -.6, k, alt[s]); duvar(B, TG_, L, k, H, ustp[s]); [pencere(B, o, d=.4, sove=TK, w=.1) for o in alt[s]]; [pencere(B, o, d=.4, sove=TG_, w=.14) for o in ustp[s]]
        for o in ustp[s]: c = (o['x0'] + o['x1']) / 2; [B.box(TG_, (c - .6 + .3 * i, o['y1'] + .74, .04), (.14, .2, .1)) for i in range(5)]; B.box(TG_, (c, o['y1'] + .92, .06), (1.6, .1, .14))
        B.box(TG_, (L / 2, H - .32, .05), (L, .12, .12)); B.box(TG_, (L / 2, H + .06, -.06), (L + .2, .14, .5)); B.pop()
    for z in (3.4, -3.4, -10.2):   # doğu payandaları
        B.box(T1, (7.5, 4.0, z), (1.04, 9.2, 1.9)); B.box(TG_, (7.5, k + 1.65, z), (1.04, 3.3, 1.9)); B.box(TG_, (7.5, k + 3.36, z), (1.2, .12, 2.06))
    yatay(B, 'gri', [(R0, Z0), (R1, Z0), (R1, Z1), (R0, Z1)], H - .1)
    # taç kapı: öne taşar, çatıdan biraz alçak
    B.push(tr(0, YS, Z1 + 1.7)); W_, P, w = 6.8, 9.3, 3.3; tackapi(B, T1, W_, P, 1.72, w, 2.9, 1.5, 0, 3, None, 3.5, 7, 1.7); B.box(DM, (0, 1.45, -1.63), (1.7, 2.9, .05)); [B.box('demir', (s * .42, .5 + j * .6, -1.59), (.8, .05, .04)) for s in (-1, 1) for j in range(5)]; B.box('demir', (0, 1.45, -1.58), (.05, 2.9, .05))
    B.box(BY, (0, 7.72, .03), (3.7, .72, .09)); r = random.Random(3)   # iki satırlık yazı kuşağı (harfler okunmaz, dolgu)
    for j in range(2):
        for i in range(34): B.box(TK, (-1.75 + i * .106, 7.56 + j * .33, .09), (r.choice((.02, .03, .05)), r.uniform(.1, .25), .03)); i % 3 == 0 and B.box(TK, (-1.7 + i * .106, 7.47 + j * .33, .09), (.2, .03, .03))
    B.box(T1, (0, P + .1, -.8), (W_ + .3, .22, 2.0)); [B.box(T1, (-3.2 + i * .4, P - .12, .1), (.2, .2, .16)) for i in range(17)]; B.pop()
    # sahanlık ve geniş merdiven
    B.box(DK, (.3, .9, 10.35), (16.6, 2.2, 4.7)); merdiven(B, DK, -8, 8.6, 17.9, 12.7, 0, 1.83)
    for x in (-4.6, 4.9): B.lathe(BY, [(.55, 0), (.72, .35), (.7, .6), (.58, .6), (.55, .48), (0, .48)], (x, YS, 11.4), 18)
    B.box(T2, (-9.9, 1.1, 13.0), (3.76, 3.4, 9.6)); B.box(TK, (-9.9, 2.86, 13.0), (3.9, .14, 9.76)); B.box(T2, (-10.6, 2.4, 8.6), (7.1, 6.2, .7)); B.box(TK, (-10.6, 5.56, 8.6), (7.1, .14, .84)); return B
def cami():
    B = Builder(); y = YS; h = 7.0; O = {'e': [dict(x0=5.1, x1=6.9, y0=y + .02, y1=y + 2.3, b='sivri')], 's': [dict(x0=2.1, x1=3.5, y0=y + .02, y1=y + 2.05, b='duz')], 'n': [dict(x0=a, x1=a + 1.0, y0=y + 1.3, y1=y + 2.6, b='kemer', kor=.5) for a in (4, 10, 16)], 'w': []}
    for k, a, b in (('s', (CX0, CZ1), (CX1, CZ1)), ('e', (CX1, CZ1 - .92), (CX1, CZ0 + .92)), ('n', (CX1, CZ0), (CX0, CZ0)), ('w', (CX0, CZ0 + .92), (CX0, CZ1 - .92))):
        M, L = cerceve(a, b); B.push(M); o_ = [dict(o, x0=o['x0'] - .92, x1=o['x1'] - .92) for o in O[k]] if k == 'e' else O[k]; nisduv(B, T2, L, .6, h, .9, o_, icm=BY, som=TK, ustm=T2); [soveler(B, TK, o, .24, .07, 0, alt=False) for o in o_ if k != 'n']; k == 'e' and B.box(BY, (5.08, y + 4.1, .05), (2.4, .5, .1)); B.pop()
    yatay(B, 'hali', [(CX0 + .9, CZ0 + .9), (CX1 - .9, CZ0 + .9), (CX1 - .9, CZ1 - .9), (CX0 + .9, CZ1 - .9)], y); yatay(B, DK, [(6.9, -24.4), (8.6, -24.4), (8.6, -21.6), (6.9, -21.6)], y + .015)
    X = [-8.9, -5.7, -2.5, .7, 3.9]; r = random.Random(7); tv = 6.74   # devşirme sütunlar: her biri başka
    for z in (-25.6, -21.6):
        for i, x in enumerate(X): kolon(B, (MR, GR, ML, MR, TK)[(i + (z > -23)) % 5], x, z, y, 2.72, .25 - .02 * (i % 2), ('korint', 'ion', 'korint', 'dor', 'korint')[(i + 2 * (z > -23)) % 5], seg=18); B.box(TK, (x, y + 2.8, z), (.72, .18, .72))
        E = [CX0 + .9] + X + [CX1 - .9]
        for a, b in zip(E, E[1:]): kemer(B, BY, a + .02, b - .02, y, y + 2.88, .5, z, 'sivri' if b - a < 3.5 else 'kemer', .1, TK, ayak=False)
        B.box(BY, ((CX0 + CX1) / 2, tv - .02, z), (CX1 - CX0 - 1.8, .16, .52))
    B.face('ahsap', [(CX0 + .9, tv, CZ0 + .9), (CX1 - .9, tv, CZ0 + .9), (CX1 - .9, tv, CZ1 - .9), (CX0 + .9, tv, CZ1 - .9)], toward=V(0, -99, -23)); [B.box(DM, (CX0 + 1.4 + i * 1.0, tv - .08, -23.5), (.13, .15, 11.2)) for i in range(19)]
    M, L = cerceve((.4, -18.22), (-2.4, -18.22)); B.push(M); m = dict(x0=.75, x1=2.05, y0=y + .02, y1=y + 1.9, b='sivri', kor=.26); nisduv(B, MR, L, y, y + 3.5, .3, [m], icm=MR, som=MR, ustm=MR); soveler(B, TK, m, .2, .05, 0, alt=False); B.box(MR, (L / 2, y + 3.55, -.1), (L + .2, .16, .6)); B.pop()
    B.box(DM, (-4.6, y + .5, -18.7), (.9, 1.0, 1.5)); B.box(DM, (-4.6, y + 1.5, -18.35), (.9, 1.0, .8)); [B.tube('demir', [(x, tv, -23.5), (x, 5.75, -23.5)], .015, 4) for x in (-9, -1)]; [B.lathe('isik-sari', [(0, 0), (.3, .05), (.36, .14), (0, .16)], (x, 5.6, -23.5), 16) for x in (-9, -1)]
    # sac kaplı çatılar ve küçük kubbeler
    kirma(B, CX0, 0, CZ0, CZ1, h, 1.7, .5, .14, SC, SC); kirma(B, .9, CX1, CZ0, -24, h, 1.3, .5, .14, SC, SC); B.box(SC, (4.4, h + .1, -20.4), (7.4, .2, 7.0))
    for x, z, q in ((4.6, -20.4, 2.3), (-9.6, -19.6, 1.4)): kubbe(B, SC, x, z, h + .2, q, None, q * .8, 24, .7, T2)
    # ön mekân: iki paralel nef, yuvarlak kemer
    a, b, c, d, u = -13.8, -8.8, -17.0, -11.6, 3.55; mx = (a + b) / 2; yatay(B, DK, [(a, c), (b, c), (b, d), (a, d)], y)
    for p, q in (((a, d), (a, c)), ((b, c), (b, d))): M, L = cerceve(p, q); B.push(M); duvar(B, T2, L, y - .2, 5.0, []); B.pop()
    M, L = cerceve((b, d), (a, d)); B.push(M); o = dict(x0=.45, x1=2.05, y0=y + .02, y1=y + 1.3, b='kemer'); duvar(B, T2, L, y - .2, 5.0, [o]); soge(B, TK, o, .5); B.pop()
    M, L = cerceve((mx + .2, d), (mx + .2, c)); B.push(M); nisduv(B, T2, L, y - .2, 4.95, .4, [dict(x0=1.0, x1=4.2, y0=y + .02, y1=y + .9, b='kemer')], icm=T2, som=TK, ustm=T2); B.pop()
    tonoz(B, T2, a, mx - .2, c, d, u); tonoz(B, T2, mx + .2, b, c, d, u); B.box(T2, (-11.35, 5.7, -13.95), (7.0, 1.4, 6.2)); B.box(T2, (-8.55, 3.4, -13.9), (.46, 3.4, 6.2)); B.box('isik-sari', (-10, 4.45, -14.4), (.2, .1, .2)); return B
def magara():
    """Kaya mağara: eğik nef, basık tavan, güneyde sade mihrap nişi, batıda su"""
    B = Builder(); lo, res = (-23.2, 1.5, -11.9), .23; X, Y, Z = izgara(lo, (-8.9, 5.6, 5.2), res)
    F = yumin([galeri(X, Y, Z, [(-10.05, -12.6), (-10.3, -10), (-12, -7.2), (-15, -4)], 1.9, 2.15, YS), odac(X, Y, Z, -15.6, -3.2, 10.4, 7.6, 2.15, 1.0, YS, .32), odac(X, Y, Z, -13.4, .4, 4.6, 4.4, 2.2, 1.0, YS, .1), kure(X, Y, Z, (-20.2, 2.5, -5.0), 1.4)], .5) + .15 * fgur(X * .9, Z * .9 + Y * 1.3, 0, 5) + .05 * fgur(X * 3, Z * 3 + Y * 2.4, 0, 6)
    F = np.minimum(F, np.maximum(np.maximum(np.abs(X + 13.2) - .5, np.abs(Z - 2.9) - .9), np.where(Y > 3.2, np.hypot(X + 13.2, Y - 3.2) - .5, -1))); yuzey(B, KX, F, lo, res); taban(B, boya('#cbb692', 'kumtasi'), np.minimum.reduce(F[:, 2:6], axis=1), lo[0], lo[2], res, YS, .3)
    B.lathe(TK, [(.7, 0), (.72, .34), (.56, .36), (.54, .22), (0, .22)], (-20.1, YS, -5.0), 18); B.cyl('su', (-20.1, YS + .27, -5.0), .54, .03, 18); [B.box('isik-sari', (x, 3.62, z), (.16, .16, .16)) for x, z in ((-12.4, -7.6), (-17, -5), (-14.6, -.6))]
    levha(B, -12.0, .9, pi, YS); return B
def mescit():
    """Kadınlar Mescidi (yamaçta, tek kubbeli) ve Paşa Çardağı (iki katlı)"""
    B = Builder(); y = 10.0; bina(B, -25.6, -18.6, -25.4, -18.4, y, y + 4.0, T1, {'s': [dict(x0=1.1, x1=1.85, y0=y + .5, y1=y + 2.1, b='kemer', kp=1), dict(x0=4.4, x1=5.1, y0=y + 1.2, y1=y + 2.1, b='kemer')], 'e': [dict(x0=3.1, x1=3.8, y0=y + 1.2, y1=y + 2.1, b='kemer')], 'w': [dict(x0=3.1, x1=3.8, y0=y + 1.2, y1=y + 2.1, b='kemer')]}, 5)
    B.box(SC, (-22.1, y + 4.08, -21.9), (7.5, .16, 7.5)); kubbe(B, SC, -22.1, -21.9, y + 4.1, 2.8, None, 2.4, 28, .7, T1); [B.box(TK, (-24.1, y - .6 + .12 * (3 - i), -17.95 + .34 * i), (1.7, 1.5, .34)) for i in range(3)]
    y = 2.0; P = lambda c, q: dict(x0=c - .45, x1=c + .45, y0=q, y1=q + 1.2, b='kemer'); bina(B, 25.0, 33.0, -28, -17, y, y + 7.2, T2, {'w': [dict(x0=c - .6, x1=c + .6, y0=y + .02, y1=y + 1.9, b='kemer', kp=1) for c in (2.0, 5.5, 9.0)] + [P(c, y + 4.6) for c in (2.0, 5.5, 9.0)], 's': [P(2.4, y + 4.6), P(5.6, y + 4.6)], 'n': [P(4, y + 4.6)], 'e': [P(5.5, y + 4.6)]}, 12); B.box(TK, (29, y + 3.7, -22.5), (8.24, .18, 11.24)); kirma(B, 25, 33, -28, -17, y + 7.2, 1.7, .5, .14, SC, SC); return B
def deve(B, x, z, yaw, s=1.):
    B.push(yercer(x, z, yaw, .1)); K = [((-.7, 1.35, 0), (.7, 1.4, 0), .38, .4), ((-.1, 1.7, 0), (.1, 1.95, 0), .34, .16), ((.9, 1.4, 0), (1.45, 1.35, 0), .24, .15), ((1.45, 1.35, 0), (1.7, 2.1, 0), .15, .11), ((1.7, 2.2, 0), (2.08, 2.12, 0), .14, .08), ((-1.05, 1.45, 0), (-1.2, .95, 0), .05, .035)] + [((a, 1.2, q), (a + .05, .65, q * 1.05), .16, .08) for a in (-.68, .68) for q in (-.2, .2)] + [((a + .05, .65, q * 1.05), (a, .06, q * 1.05), .085, .07) for a in (-.68, .68) for q in (-.2, .2)] + [((1.62, 2.3, q), (1.56, 2.42, q * 1.3), .04, .02) for q in (-.09, .09)]
    heykel(B, BY, [(tuple(v * s for v in p), tuple(v * s for v in q), a * s, b * s) for p, q, a, b in K], .055, .07); B.box(TK, (.1, -.02, 0), (2.6, .16, 1.0)); B.pop()
def han():
    """Han: açık dikdörtgen avlu, güneyde sivri kemerli eyvan, kuzeyde küçük kapı"""
    B = Builder(); h = 5.6; z0, z1_ = HZ, HZ + 20; a, b, c, d = -5.2, 5.2, HZ + 5.6, HZ + 14.6; g = 1.25
    for x0, x1, p, q in ((-14, a, z0, z1_), (b, 14, z0, z1_), (a, -g, z0, c), (g, b, z0, c)): B.box(TH, ((x0 + x1) / 2, h / 2 - .5, (p + q) / 2), (x1 - x0, h + 1, q - p))
    B.push(tr(0, 0, z0) @ ry(pi)); o = dict(x0=-g + .06, x1=g - .06, y0=.0, y1=2.4, b='sivri'); B.push(tr(0, 0, .14)); duvar(B, TH, 4.4, -.4, h + .5, [o], x0=-2.2); soge(B, TK, o, .5); soveler(B, TK, o, .3, .07, 0, alt=False); B.box(TH, (0, h + .56, -.2), (4.6, .14, .7)); [B.box(TH, (s * 2.19, h / 2, -.06), (.03, h + 1, .13)) for s in (-1, 1)]; B.pop(); B.pop()
    B.box(TH, (0, 4.75, (z0 + c) / 2 + .02), (2 * g + .02, 1.7, c - z0 - .06)); B.push(tr(0, 0, c)); o = dict(x0=-g + .02, x1=g - .02, y0=0, y1=2.4, b='kemer'); duvar(B, TH, 2 * g, 2.0, 5.0, [o], x0=-g, z=.02); B.pop()
    B.push(tr(0, 0, d) @ ry(pi)); o = dict(x0=-2.6, x1=2.6, y0=0, y1=2.4, b='sivri', k=18); duvar(B, TH, b - a, -.2, h, [o], x0=a); soge(B, TK, o, 4.4); duvar(B, TH, 5.2, 0, h - .4, [dict(x0=-.7, x1=.7, y0=.9, y1=2.0, b='sivri')], x0=-2.6, z=-4.4); B.box('koyu', (0, 1.8, -4.7), (1.6, 2.2, .1)); B.pop(); B.box(TH, (0, h / 2, z1_ - .4), (b - a, h + .4, .8)); B.box(TH, (0, h - .1, (d + z1_) / 2), (b - a, .2, z1_ - d - .04))
    yatay(B, DK, [(a, c), (b, c), (b, d), (a, d)], .05); yatay(B, DK, [(-g, z0 - .2), (g, z0 - .2), (g, c), (-g, c)], .05); yatay(B, DK, [(-2.6, d), (2.6, d), (2.6, d + 4.4), (-2.6, d + 4.4)], .05)
    for x0, x1, p, q in ((-14, 14, z0, z0 + .5), (-14, 14, z1_ - .5, z1_), (-14, -13.5, z0 + .5, z1_ - .5), (13.5, 14, z0 + .5, z1_ - .5), (a - .4, a, c, d), (b, b + .4, c, d)): B.box(TH, ((x0 + x1) / 2, h + .26, (p + q) / 2), (x1 - x0, .56, q - p))
    for s in (-1, 1):
        for z in (c + 2.4, c + 6.4):
            M, L = cerceve(*(((a + .02, z + .9), (a + .02, z - .9)) if s < 0 else ((b - .02, z - .9), (b - .02, z + .9)))); B.push(M); B.push(tr(0, 0, .04)); o = dict(x0=.35, x1=1.45, y0=.06, y1=1.8, b='sivri'); B.face(DM, [(.35, .06, 0), (1.45, .06, 0), (1.45, 1.8, 0), (.9, 2.4, 0), (.35, 1.8, 0)], toward=V(.9, 1, 99)); soveler(B, TK, o, .2, .05, 0, alt=False); B.pop(); B.pop()
    deve(B, 8.0, HZ - 2.6, .2); deve(B, 11.6, HZ - 3.6, -.5, .8); deve(B, 4.9, HZ - 2.2, .5, .9); return B
def lamba_(B, x, z, y=0): B.cyl('demir', (x, y + 1.9, z), .05, 3.8, 8); B.cyl('demir', (x, y + .2, z), .1, .4, 10); [(B.tube('demir', [(x, y + 3.5, z), (x + s * .42, y + 3.7, z)], .025, 5), B.lathe('isik-sari', [(0, 0), (.1, .04), (.15, .26), (0, .3)], (x + s * .42, y + 3.7, z), 8)) for s in (-1, 1)]
def meydan():
    B = Builder(); yatay(B, AR, [(-13.9, 17.8), (23.2, 17.8), (23.2, HZ + 24), (15, HZ + 24), (15, HZ), (-13.9, HZ)], .04)
    yolser(B, z1, np.array([(16.0, 17.8), (16.0, 4), (16.0, -12), (16.0, -36)], float), 14.4, AR, .06, 4)
    for i in range(6):   # yelpaze desenli açık taş şeritler
        for j in range(6):
            x, z = -9.6 + i * 6.4 + 3.2 * (j % 2), 22.5 + j * 6.6
            for R in (1.7, 3.2):
                A_ = [q for q in np.linspace(0, pi, 15)]
                for q, w in zip(A_, A_[1:]):
                    P = [(x + s * cos(t), .055 + .002 * (R > 2), z - s * sin(t)) for s, t in ((R, q), (R, w), (R + .17, w), (R + .17, q))]; all(-13.7 < p[0] < 23 and 18 < p[2] < HZ - .4 for p in P) and B.face(BN, P, toward=V(x, 999, z))
    # istinat duvarı ve yandaki merdiven
    for p, q in ((11.4, 48), ): B.box(T2, (-14.25, 2.1, (p + q) / 2), (.7, 5.8, q - p)); B.box(TK, (-14.25, 5.06, (p + q) / 2), (.86, .14, q - p + .1))
    B.box(T2, (-14.25, 1.6, 10.15), (.7, 4.8, 2.5)); B.box(DK, (-12.87, 1.8, 10.15), (2.06, 4.4, 2.5)); merdiven(B, DK, -13.88, -11.84, 22.4, 11.42, 0, 3.83); [B.tube('demir', [(-11.94, .95, 22.3), (-11.94, 4.9, 11.4), (-11.94, 4.9, 9)], .03, 6)]
    for i in range(9): t = i / 8; B.tube('demir', [(-11.94, 3.83 * t - .1, 22.3 - 10.9 * t), (-11.94, .95 + 3.95 * t, 22.3 - 10.9 * t)], .018, 5)
    B.box(T2, (-14.25, 1.0, 55), (.7, 3.4, 14)); B.box(TK, (-14.25, 2.76, 55), (.86, .14, 14))
    for z0, z1_ in ((-36, 88),):   # vadi tarafında alçak beyaz yol duvarı
        n = 31; Q = np.linspace(z0, z1_, n + 1); [B.box(BY, (23.7, z1(16, (p + q) / 2) + .1, (p + q) / 2), (.4, 1.9, q - p)) for p, q in zip(Q, Q[1:])]
    for x, z, w in ((-11.4, 30, pi / 2), (-11.4, 38, pi / 2), (21.6, 26, -pi / 2), (21.6, 40, -pi / 2), (21.6, 52, -pi / 2)): bank(B, x, z, w, .04)
    for x, z in ((-10.6, 25), (-10.6, 44), (22.2, 20), (22.2, 34), (22.2, 48), (-7, 59.6)): lamba_(B, x, z, .04)
    lamba_(B, 10.4, 6, z1(10.4, 6)); lamba_(B, 10.4, -14, z1(10.4, -14))
    for x, z in ((-4, 34), (14, 30)): B.lathe(BY, [(1.5, 0), (1.65, .3), (1.55, .75), (1.35, .75), (1.3, .6), (0, .6)], (x, .04, z), 24)
    levha(B, 9.6, 19.6, .3, .04); levha(B, 10.2, -19.4, pi / 2, z1(10.2, -19.4) + .03); return B
def yamac():
    """Ribatın arkasındaki kuru kayalık tepe, çevre duvarı"""
    B = Builder(); r = random.Random(11); yk = lambda x, z: float(yakinlik(_c[:, :2], np.array(x), np.array(z))[0]); n = 0
    while n < 95:
        x, z = r.uniform(-64, -16), r.uniform(-46, 12)
        if yk(x, z) < 2.6 or (-28 < x < -16 and -28 < z < -16): continue
        s = r.uniform(.5, 2.2); kayac(B, KX, x, z1(x, z) - s * .3, z, s, s * r.uniform(.6, 1.1), n, 9); n += 1
    P = [(-8.0, 8.4), (-8.0, -11)]; B.box(T2, (-8.05, 4.1, -1.3), (.62, 5.6, 19.2)); B.box(TK, (-8.05, 6.96, -1.3), (.76, .14, 19.3))
    Q = [(-29.6, 8), (-30.6, -4), (-30, -14), (-27.6, -22)]; [surd(B, z1, a, b, .5, 1.0, [], False, i, T2, TK, 1.5, .06) for i, (a, b) in enumerate(zip(Q, Q[1:]))]; bank(B, -19.6, 11.6, .4, z1(-19.6, 11.6)); levha(B, -21.4, -16.6, .2, z1(-21.4, -16.6)); return B
def uzak():
    U = Builder(); r = random.Random(4)
    def yer_(r): x, z = r.uniform(80, 420), r.uniform(-260, 330); return (x, z)
    kent(U, 70, 5, yer_, zemin, (1, 2), .3); return U
def model(): return {'ribat': ribat(), 'cami': cami(), 'magara': magara(), 'mescit': mescit(), 'han': han(), 'meydan': meydan(), 'yamac': yamac(), 'uzakkoy': uzak()}
def serp(r):
    L = []; yk = lambda x, z: float(yakinlik(_c[:, :2], np.array(x), np.array(z))[0])
    for _ in range(3200):
        x, z = r.uniform(-60, -15), r.uniform(-46, 48); yk(x, z) > 1.5 and not (-26.5 < x < -17.6 and -26 < z < -17) and L.append((r.choice(('kuruot', 'kuruot', 'kuruot', 'ot')), x, z, r.uniform(.2, .5), 1))
    for _ in range(420):   # meydanın üstündeki çamlık
        x, z = r.uniform(-74, -17.5), r.uniform(15, 96); (abs(x + 18.5) > 2 or z > 44) and sum(math.hypot(x - a, z - b) < 3.4 for _, a, b, _, _ in L[-120:] if _ == 1 or True and not isinstance(_, str)) == 0 and L.append((r.choice((10, 10, 0, 1, 2, 6)), x, z, r.uniform(7, 12), 1))
    for _ in range(120): x, z = r.uniform(28, 74), r.uniform(-10, 110); L.append((r.choice((4, 5, 10, 0, 8, 12)), x, z, r.uniform(5, 9), 1))
    for _ in range(520):
        a, q = r.uniform(0, 2 * pi), r.uniform(90, 480); x, z = q * cos(a), q * sin(a); (x > 34 or x < -74 or abs(z) > 100) and L.append((r.choice((4, 5, 10, 11, 12, 0, 15)), x, z, r.uniform(4, 9), 1))
    return L
DURAK = [('meydan', 3, .04, 30), ('tackapi', 0, YS, 11.6), ('cami', 4.6, YS, -23.4), ('magara', -13.8, YS, -3.4), ('mescit', -23.6, 10, -14.6), ('cardak', 21.2, 2.02, -22.5), ('han', 0, .05, HZ + 9.4)]
