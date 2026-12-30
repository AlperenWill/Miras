"""Adada (Isparta, Sütçüler): taş yol, forum ve sarnıç, basamaklı toplantı yeri, akropol kulesi, bazilika, yönetici binası, üç imparator tapınağı, tiyatro ve mezar anıtı.
Kaynak: docs/YENILEME-AKDENIZ.md. Forum 32 x 45 m, Traianus Tapınağı 19,5 x 11 m, küçük tapınak 15 x 7 m, toplantı yeri 20 basamak (yayınlardan). Yapılar arası uzaklık kısaltıldı, yerleri yaklaşıktır. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su'}; TS = boya('#c6c1b6', 'kesme'); TK = boya('#aaa59a', 'kesme'); OT = boya('#cfcabf', 'kirectasi'); M1 = boya('#d2cdc2', 'mermer'); MO = boya('#bdb6a8', 'moloz'); KY = boya('#f2efe6', 'kaya'); DK = boya('#d2cdc2', 'doseme'); PAS = boya('#d8b892', 'kesme'); PA2 = boya('#dcc3a2', 'kirectasi')
X0, X1, ZA, ZB = -12, 20, -6, 39   # forum
SM = (20.0, 3.5, 30.5, 20, .42, .36)   # toplantı yeri: x, z0, z1, basamak, derinlik, yükseklik
SX, SH = SM[0] + SM[3] * SM[4], SM[3] * SM[5]
TT = Tiyatro(-46, -104, pi / 2, 3.4, 4.6, [9], RS=.66, HS=.4, PO=.6, asa=.0, diaz=0, dh=0, on=.8)
TR, TI, TZ = (20, -78, 0), (-12, -88, .32), (8, -122, 0)   # Traianus, İmparatorlar, Zeus-Serapis: x, z, yön
BAS = (-15.4, -3.0, 66, 0)
SINIR = [(-24, 76), (-34, 40), (-54, -10), (-60, -50), (-62, -84), (-66, -124), (-20, -138), (30, -138), (40, -100), (40, -56), (32, -14), (50, 0), (54, 32), (40, 46), (12, 50), (-4, 76)]
YK = [([(-15.4, 74, -4.2), (-15.4, 52, -1.0), (-15.4, 40, 0), (-15.4, -8, 0), (-14, -24, .3), (-6, -44, .9), (2, -62, 1.4), (3, -84, 2.0), (6, -104, 2.7)], 4.2), ([(1, -96, 2.4), (-14, -103, 3.0), (-34, -104, 3.4)], 3), ([(-14, -26, .4), (-30, -30, 1.6), (-40, -33, 2.4)], 2.4)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK]; EG, yk_ = yolag(YOL)
ISIK = {'forum': (4096, 28), 'akropol': (4096, 28), 'carsi': (4096, 28), 'tapinak': (4096, 30), 'tiyatro': (3072, 26)}; GUNES = ((-.5, .62, .52), 3.1, (1, .96, .87)); LAMBA = []; TAVAN = 300; ADIM = .2
def yolk(x, z):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
FP = [(X0 - 6, -21), (X1 + .3, -21), (X1 + .3, ZB + 1), (X0 - 6, ZB + 1)]; CP = [(6, -53), (25, -53), (25, -33), (6, -33)]
DZ = [(TR[0], TR[1], 11, 1.7), (TI[0], TI[1], 9.5, 1.7), (TZ[0], TZ[1], 13, 3.0)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = .5 * fgur(x * .05, z * .05, 0, 1) + .18 * fgur(x * .22, z * .22, 0, 2); r = np.hypot(x, z + 30)
    h = .026 * np.maximum(-z - 20, 0) - .15 * np.maximum(z - 42, 0) * np.exp(-np.maximum(z - 42, 0) / 260); h = h + 24 * yumusak((-34 - x) / 90) + 70 * yumusak((x - 46) / 120) * yumusak((-z - 20) / 60) + 30 * yumusak((x - 62) / 90)
    a = 9.0 * yumusak((27 - np.hypot((x - 47) * .95, (z - 17) * .82)) / 14); h = np.maximum(h, a)
    d, k = yolk(x, z); s = np.clip(d / 5, 0, 1); h = h + g * s; w = yumusak(1 - d / 5); h = h * (1 - w) + k * w
    for P, y, f in ((FP, 0, 3), (CP, .7, 3)): w = yumusak(1 - cokuz(x, z, P) / f); h = h * (1 - w) + y * w
    for a, b, R, y in DZ: w = yumusak((R + 5 - np.hypot(x - a, z - b)) / 5); h = h * (1 - w) + y * w
    # toplantı yerinin altı ve üstündeki düzlük
    e = np.maximum(np.maximum(SM[1] - z, z - SM[2]), 0); t = np.clip((x - SM[0] - .2) / (SX - SM[0]), 0, 1); w = yumusak(1 - e / 2.5) * (x > SM[0] + .1) * yumusak(1 - (x - SX - 1) / 7); h = h * (1 - w) + (SH * t - .55 * (x < SX + .1)) * w
    h = TT.zemin(h, x, z, dolgu=6, on_=7, tepe=1.0)
    return h + yumusak((r - 170) / 240) * 10 * fgur(x * .012, z * .012, 0, 8) + yumusak((r - 700) / 1400) * 420 * (.5 + 1.0 * fgur(x * .0012, z * .0012, 0, 21))
z1 = sf(zemin); renk = akrenk(yk_, None, .55, ot=('#6f8442', '#97a052'), tas='#b9b4a8', uz=('#5f7440', 200, 420), kayak=(.88, .1)); ARAZI = dict(cx=-4, cz=-34, yari=130, R=3000, n=380, mal='cim', isik=130)
def kis(a, b, e=.015):
    L = math.dist(a, b); u, v = (b[0] - a[0]) / L * e, (b[1] - a[1]) / L * e; return (a[0] + u, a[1] + v), (b[0] - u, b[1] - v)
def yd(B, a, b, h, t, O=(), mat=None, y=0, s=1, am=.8, dip=.7, ust=TK, adim=1.2):
    M, L = cerceve(*kis(a, b), y); B.push(M); g = yikik(h, am, .45, s) if am else (lambda x: h); f = lambda x: max(.4, g(x), max([q['y1'] + (q['x1'] - q['x0']) / 2 * (q['b'] != 'duz') + .6 for q in O if q['x0'] - .5 < x < q['x1'] + .5], default=0)); nisduv(B, mat or TS, L, -dip, f, t, list(O), mat or TS, ust, MO, adim=adim); B.pop()
def silme(B, c, w, d, y, m=OT): B.box(m, (c[0], y, c[1]), (w, .16, d)); B.box(m, (c[0], y + .14, c[1]), (w - .14, .13, d - .14))
def ac(c, w, h, b='duz', **q): return dict(x0=c - w / 2, x1=c + w / 2, y0=q.get('y0', 0), y1=h, b=b)
def dag(B, r, n, yer_, mats, a=(.5, 1.3), y=z1):
    """devrilmiş bloklar"""
    for _ in range(n):
        x, z = yer_(r); s = (r.uniform(*a), r.uniform(.35, .7), r.uniform(.45, .85)); B.push(tr(x, y(x, z) + s[1] * .34, z) @ ry(r.uniform(0, 3.1)) @ rx(r.uniform(-.2, .2)) @ rz(r.uniform(-.2, .2))); B.box(r.choice(mats), (0, 0, 0), s); B.pop()
def forum_():
    B = Builder(); r = random.Random(4); yatay(B, boya('#a39c7c', 'toprak'), [(X0 - 5.6, ZA), (X1 - .1, ZA), (X1 - .1, ZB), (X0 - 5.6, ZB)], .03)
    # iri dikdörtgen levhalar: sıra sıra, araları açılmış
    z = ZA + .3
    while z < ZB - .6:
        q = r.uniform(.72, .98); x = X0 - 5.4 + r.uniform(0, .5)
        while x < X1 - 1.4: w = r.uniform(.95, 1.75); (r.random() < .035 or (1.4 < x + w / 2 < 6.6 and 11.6 < z + q / 2 < 20.4)) or B.box(DK if r.random() < .5 else OT if r.random() < .6 else TS, (x + w / 2, .05 + r.uniform(-.012, .018), z + q / 2), (w - .06, .1, q - .06), rot=(0, r.uniform(-.012, .012), 0)); x += w
        z += q
    # ortadaki sarnıç: ağzı taş levhalarla yarı örtülü
    for a, b, w, d in ((4, 11.8, 5.4, .55), (4, 20.2, 5.4, .55), (1.55, 16, .55, 8.9), (6.45, 16, .55, 8.9)): B.box(OT, (a, .3, b), (w, .56, d))
    B.box('koyu', (4, .07, 16), (4.4, .02, 7.9)); [B.box(TS, (4, .5, 12.6 + i * .86), (4.9, .26, .8)) for i in (0, 1, 2, 5, 7)]; B.push(tr(4.4, .34, 16.7) @ rz(.13)); B.box(TS, (0, 0, 0), (4.6, .26, .78)); B.pop()
    # kuzey ve güney revağı
    cadde(B, z1, (X0 + 1, ZA + 3.6), (X1 - 1, ZA + 3.6), 3.0, 4.2, .27, 'tts.kdt.sb', M1, tur='dor', y=.05); cadde(B, z1, (X1 - 1, ZB - 3.8), (X0 + 1, ZB - 3.8), 3.0, 4.2, .27, 'k.dst.kbs.', M1, tur='dor', y=.05)
    yd(B, (X0, ZB + .5), (9, ZB + .5), 1.7, .9, s=5, am=.7); iritas(B, TS, (-18.2, ZB), (-18.2, -5), 1.0, .8, 6, y=z1); iritas(B, TS, (X0 - .4, 26), (X0 - .4, ZB), 1.3, .7, 7, y=z1); iritas(B, TS, (X0 - .4, ZA), (X0 - .4, 8), 1.1, .7, 8, y=z1)
    # güneydoğuda anıtsal çeşme: yarım daire nişli küçük cephe ve yalak
    B.push(tr(14.6, 0, ZB - .4) @ ry(pi)); O = [dict(ac(4.4, 2.1, 2.5, 'kemer', y0=.95), kor=.85)]; M, L = cerceve((-4.4, 0), (4.4, 0), 0); B.push(M); nisduv(B, TS, L, -.4, yikik(4.4, .9, .4, 12), 1.5, O, OT, TK, MO, adim=1); B.pop()
    for s in (-1, 1): B.box(OT, (s * 2.4, 1.0, .5), (.95, 2.0, .9)); silme(B, (s * 2.4, .5), 1.1, 1.05, 2.0); kolon(B, M1, s * 2.4, .5, 2.28, 2.2, .2, 'korint', True, False, 16, kab=s < 0, kir=None if s < 0 else 1.1)
    B.box(OT, (0, .45, 1.9), (6.4, .9, .3)); [B.box(OT, (s * 3.05, .45, 1.1), (.3, .9, 1.5)) for s in (-1, 1)]; B.box('koyu', (0, .1, 1.0), (5.8, .03, 1.6)); B.pop()
    # bazilika: forumun kuzeyinde, doğuda apsis
    a, b, c, d = -12, 19, -20, -8.4; yatay(B, DS, [(a, c), (b, c), (b, d), (a, d)], .04)
    yd(B, (a, d), (b, d), 2.8, .8, [ac(5, 1.4, 2.0), ac(16, 1.8, 2.2), ac(26, 1.4, 2.0)], s=21, am=.9); yd(B, (b, c), (a, c), 4.2, .85, [ac(8, 1.1, 1.9, 'kemer', y0=1.0), ac(15, 1.1, 1.9, 'kemer', y0=1.0)], s=22, am=1.1); yd(B, (a, c), (a, d), 3.4, .85, [ac(5.8, 1.7, 2.3)], s=23, am=.8)
    yd(B, (b, d), (b, -11.4), 2.0, .85, s=24); yd(B, (b, -17), (b, c), 2.6, .85, s=25); A = np.linspace(-pi / 2, pi / 2, 9); K = [(b + 2.8 * cos(q), -14.2 + 2.8 * math.sin(q)) for q in A]
    for i, (p, q) in enumerate(zip(K[::-1], K[::-1][1:])): yd(B, p, q, 1.9 + .3 * (i % 3), .7, s=30 + i, am=0, dip=2)
    yatay(B, DS, [(b, -17)] + K + [(b, -11.4)], .1)
    for i in range(7):
        for z in (-11.8, -16.6): h = (2.9, .7, 1.8, 2.9, .5, 1.3)[(i * 2 + (z < -14)) % 6]; kolon(B, M1, -8.4 + i * 3.9, z, .05, 2.9, .24, 'dor', False, False, 14, kab=h > 2.5, kir=None if h > 2.5 else h)
    dag(B, r, 26, lambda q: (q.uniform(-10, 17), q.choice((q.uniform(-19, -17.4), q.uniform(-10.9, -9.4)))), (OT, TS, MO), y=lambda x, z: .04); dag(B, r, 30, lambda q: (q.uniform(17, 19.4), q.uniform(ZA, 34)), (OT, TS, TK), y=lambda x, z: .04)
    # güneyden gelen taş yol
    for i in range(44): z = 40.4 + i * .8; B.push(tr(-15.4 + r.uniform(-.1, .1), z1(-15.4, z) - .05, z) @ ry(r.uniform(-.04, .04))); [B.box(OT if r.random() < .6 else TS, (q + r.uniform(-.06, .06), 0, 0), (r.uniform(1.0, 1.24), .16, .74)) for q in (-1.3, 0, 1.3)]; B.pop()
    for s in (-1, 1): iritas(B, TS, (-15.4 + s * 2.7, 41), (-15.4 + s * 2.8, 74), .75, .7, 70 + s, y=z1, sira=2)
    levha(B, -12.2, 57, -.3, z1(-12.2, 57), 'ADADA'); levha(B, 8.6, 12.6, .3, .04, 'SARNIÇ'); levha(B, -9.4, -7, .2, .04, 'BAZİLİKA'); bank(B, -8, 30, pi / 2, .04); levha(B, 16.8, 4.6, .8, .04, 'TOPLANTI YERİ')
    return B
def akropol():
    B = Builder(); r = random.Random(9); xs, za, zb, n, dx, dy = SM; L = zb - za
    for i in range(n):
        z = za + (0 if i < 13 else .25 * (i - 12)); son = zb - max(0, i - 8) * .34
        while z < son - .4:
            w = min(r.uniform(1.5, 3.4), son - z); eks = r.random() < (.02 if 5 < z - za < 20 else .12) and i > 1; j = r.uniform(-.02, .02)
            B.box(TS if r.random() < .6 else OT, (xs + (i + .5) * dx + dx * .4, ((i + 1) * dy / 2 if i < 2 else i * dy) - (.2 if eks else 0) + j, z + w / 2), (dx * 1.8, (i + 1) * dy if i < 2 else dy * 2, w - .02)); z += w
    for s, z in ((-1, za - .35), (1, zb + .05)):
        for i in range(0, n, 2): h = (i + 2) * dy + r.uniform(0, .3); z_ = z if s < 0 else zb - max(0, i - 8) * .34 + .4; B.box(TK, (xs + (i + 1) * dx, h / 2 - .2, z_), (dx * 2 + .03, h + .2, .75))
    # en üstte iri taşlı teras duvarı
    for i in range(6): B.box(TS, (SX + 3.6, SH + 1.0, 9.6 + i * 1.7), (.9, 2.4 + (.5 if 1 < i < 5 else 0), 1.66))
    iritas(B, TS, (SX + 3.6, 21), (SX + 4.4, 26), 1.0, .9, 40, y=z1)
    # güneyde kayanın üstünde duran kule
    for a, b, R, H, s in ((27.4, 37.6, 4.6, 7.4, 1), (31.4, 38.4, 4.8, 8.2, 2), (25, 36.4, 2.6, 4.4, 3), (29, 42, 3.6, 4.6, 4)): kayac(B, KY, a, z1(a, b) - 1.6, b, R, H, s)
    Y = 7.4; yd(B, (26.4, 41.2), (26.4, 35.6), 6.8, 1.1, y=Y, s=0, am=2.2, dip=3.5, ust=TS)
    yd(B, (33.2, 35.6), (26.4, 35.6), 3.2, 1.1, [ac(3.6, 1.1, 1.8)], y=Y, s=7, am=1.2, dip=3.5); yd(B, (26.4, 41.2), (33.2, 41.2), 3.4, 1.1, y=Y, s=8, am=1.4, dip=3.5); yd(B, (33.2, 41.2), (33.2, 35.6), 2.2, 1.1, y=Y, s=9, am=1, dip=3.5)
    for i, h in enumerate((9.4, 8.6, 7.4, 6.0)): B.box(TS, (26.95 + i * .9, Y + h / 2, 35.05), (.92, h, 1.1)); B.box(TS, (26.95, Y + h / 2 - i * .3, 36.0 + i * .9), (1.1, h - i * .4, .92))
    B.box(TS, (32.8, Y + 3.2, 41.0), (1.2, 6.4, 1.2)); B.box(TK, (32.9, Y + 6.7, 41.0), (.9, .7, .9))
    # akropol suru
    for a, b, h, s in (((38, 40), (52, 34), 1.8, 1), ((52, 34), (54, 14), 1.5, 2), ((54, 14), (46, -2), 1.9, 3), ((46, -2), (33.6, -3), 1.6, 4)): iritas(B, TS, a, b, h, 1.1, 60 + s, y=z1)
    dag(B, r, 60, lambda q: (q.uniform(33.4, 50), q.uniform(2, 32)), (TS, OT, TK, MO)); [kayac(B, KY, x, z1(x, z) - .5, z, R, H, i) for i, (x, z, R, H) in enumerate(((44, 27, 2.0, 1.7), (49, 8, 2.4, 2.0), (37, 1.6, 1.8, 1.8), (23.6, -.6, 2.2, 2.6), (27.6, -3.4, 2.6, 3.4)))]
    levha(B, 33.6, 25.8, -1.2, z1(33.6, 25.8), 'AKROPOL'); bank(B, 34.6, 14, -pi / 2, z1(34.6, 14)); return B
def carsi():
    """Yönetici binası ya da çarşı: çatı hizasına kadar duran üç katlı duvarlar; ve batıdaki mezar anıtı"""
    B = Builder(); r = random.Random(14); y = .72; a, b, c, d = 8, 23, -50, -36
    K = [ac(q, 1.5, 6.1, 'kemer', y0=4.4) for q in (5.2, 8.4)]; yd(B, (a, c), (a, d), 8.0, .9, [ac(2.4, 1.6, 2.4), ac(6.8, 1.6, 2.4), ac(11.2, 1.6, 2.4)] + K, TS, y, 3, 1.4); yd(B, (b, c), (a, c), 8.6, .9, [ac(4, 1.3, 5.8, 'kemer', y0=4.4), ac(8, 1.3, 5.8, 'kemer', y0=4.4), ac(11.6, 1.3, 5.8, 'kemer', y0=4.4)], MO, y, 5, 1.6)
    yd(B, (a, d), (b, d), 4.6, .9, [ac(4, 1.6, 2.4), ac(10.4, 1.6, 2.4)], TS, y, 6, 1.6); yd(B, (b, d), (b, c), 6.0, .9, [ac(4, 1.2, 5.0, 'kemer', y0=3.8)], MO, y, 7, 2.0); yd(B, (15.6, c), (15.6, d), 3.4, .8, [ac(4, 1.5, 2.3), ac(10, 1.5, 2.3)], MO, y, 8, 1.2)
    yatay(B, DS, [(a, c), (b, c), (b, d), (a, d)], y + .03)
    for z in (-47.4, -43.8, -40.2): B.box(TK, (a + .95, y + 3.5, z), (.5, .4, .4))
    dag(B, r, 26, lambda q: (q.choice((q.uniform(17, 21.6), q.uniform(10, 14.6))), q.choice((q.uniform(-49, -46.4), q.uniform(-39, -37.4)))), (OT, TS, MO), y=lambda x, z: y); dag(B, r, 30, lambda q: (q.uniform(7, 24), q.uniform(-33.6, -31)), (OT, TS, MO))
    levha(B, 5.4, -36, -pi / 2 + 3.1, z1(5.4, -36), 'YÖNETİCİ|BİNASI')
    # mezar anıtı: podyumlu, küçük tapınak görünüşlü
    x, z = -45, -35; Y = z1(x + 3, z) - .1; B.push(yercer(x, z, pi / 2, Y)); B.box(TS, (0, .7, 0), (5.2, 2.4, 6.4)); silme(B, (0, 0), 5.5, 6.7, 1.86); y2 = 2.14
    for p, q, h, O, s in (((-2.2, 1.4), (2.2, 1.4), 3.1, [ac(2.2, 1.1, 1.9)], 1), ((2.2, 1.4), (2.2, -2.8), 3.3, [], 2), ((2.2, -2.8), (-2.2, -2.8), 3.6, [], 3), ((-2.2, -2.8), (-2.2, 1.4), 2.6, [], 4)): yd(B, p, q, h, .55, O, OT, y2, s, .5, .2)
    for s in (-1, 1): kolon(B, M1, s * 1.8, 2.7, y2, 3.0, .22, 'dor', True, False, 14, kab=s > 0, kir=None if s > 0 else 1.0)
    basamak(B, (0, 5.4, 0), (0, 3.2, y2), 1.8, OT, .26, .6); B.pop(); [lahit_(B, a_, b_, q) for a_, b_, q in ((-38, -27.6, .3), (-41.4, -41, 1.9), (-33.4, -36.4, .1))]; return B
def lahit_(B, x, z, yaw): B.push(yercer(x, z, yaw, z1(x, z))); B.box(TS, (0, .2, 0), (2.6, .5, 1.4)); B.box(OT, (0, .95, 0), (2.2, 1.0, 1.05)); (B.push(tr(.25, 1.5, .1) @ ry(.16) @ rz(.04)), B.box(OT, (0, 0, 0), (2.5, .22, 1.3)), B.box(OT, (0, .2, 0), (2.3, .2, .75)), B.pop()); B.pop()
def tap(B, x, z, yaw, W, D, ph, hw, pr, yuk, mat, tas, bosaj=False, dor='korint', kir=(None, 1.6, .9, 2.6), dw=2.2, dh=4.0, seed=1, alt=True):
    """Podyumlu, önü sütunlu tapınak. yuk: (arka, batı, doğu, ön) duvarların kalan yüksekliği; hw tam yükseklik"""
    y = z1(x, z); yz = lambda a, b: z1(x + a * cos(yaw) + b * math.sin(yaw), z - a * math.sin(yaw) + b * cos(yaw)) - y - .04; r = random.Random(seed); B.push(yercer(x, z, yaw, y)); w, d = W / 2, D / 2; zf = d - pr; t = .8
    B.box(mat, (0, ph / 2 - .5, 0), (W, ph + 1, D)); silme(B, (0, 0), W + .34, D + .34, ph - .24, tas); B.box(tas, (0, .14, 0), (W + .36, .34, D + .36)); B.box(tas, (0, .38, 0), (W + .2, .16, D + .2)); yatay(B, DS, [(-w + .2, -d + .2), (w - .2, -d + .2), (w - .2, d - .1), (-w + .2, d - .1)], ph + .07)
    e = .28; w -= e; d_ = d - e; U = [((w, -d_), (-w, -d_), yuk[0]), ((-w, -d_), (-w, zf + 1.1), yuk[1]), ((w, zf + 1.1), (w, -d_), yuk[2]), ((-w + t, zf), (w - t, zf), yuk[3])]
    for i, (p, q, h) in enumerate(U):
        M, L = cerceve(*kis(p, q), ph + .05); tam = h >= hw; O = [ac(L / 2, dw, dh)] if i == 3 else []; B.push(M)
        g = (lambda u: hw) if tam else yikik(h, h * .22, .5, seed * 5 + i); f = (lambda u: max(g(u), dh + .7) if abs(u - L / 2) < dw / 2 + .7 else max(.5, g(u))) if i == 3 else g
        nisduv(B, mat, L, 0, f, t, O, mat, TK, MO, adim=1.0)
        if i < 3 and h > 2:
            B.box(tas, (L / 2, .16, .05), (L + .1, .34, .12)); B.box(tas, (L / 2, .42, .03), (L + .04, .14, .08))
            for u in ((.4, L - .4) if tam else (L - .4,) if i == 1 else (.4,)): B.box(tas, (u, hw / 2 if tam else h * .4, .05), (.78, (hw if tam else h * .8) - .02, .12)); tam and B.box(tas, (u, hw - .22, .08), (.92, .44, .2))
        if tam and i < 3: B.push(tr(0, 0, .1)); sacak(B, tas, 0, L, hw, .3, .95); B.pop(); B.box(tas, (L / 2, hw + .47, -t / 2), (L, .94, t))
        if bosaj and i < 3 and h > 2:
            n = int((hw - 1.2) / .62)
            for k in range(n):
                yy = .86 + k * .62; u = 1.0 + (k % 2) * .62
                while u < L - 1.6: (yy + .3 < (hw if tam else g(u + .5) - .4)) and B.box(mat, (u + .5, yy, .035), (1.06, .47, .1)); u += 1.27
        if i == 3:
            for s in (-1, 1): B.box(tas, (L / 2 + s * (dw / 2 + .22), dh / 2, .06), (.44, dh, .2)); B.box(tas, (L / 2 + s * (dw / 2 + .1), dh / 2, .1), (.16, dh, .2))
            B.box(tas, (L / 2, dh + .25, .06), (dw + 1.0, .5, .22)); B.box(tas, (L / 2, dh + .58, .12), (dw + 1.4, .2, .42))
        B.pop()
    if alt and yuk[0] >= hw:   # arkada alınlığın kalan yarısı
        M, L = cerceve((w, -d_), (-w, -d_), ph + .05); B.push(M); y3 = hw + .95; kesit(B, mat, [(L * .3, y3), (L, y3), (L, y3 + .1), (L * .5, y3 + L * .19), (L * .3, y3 + L * .14)], -.7, 0); B.push(tr(L * .5, y3 + L * .19 + .3, -.3)); B.box(tas, (0, 0, 0), (.9, .6, .7)); B.pop()
        for k in range(5): u = L * (.55 + .1 * k); B.box(tas, (u, y3 + L * .19 * (L - u) / (L / 2) + .1, .06), (L * .102, .26, 1.0), rot=(0, 0, -.36))
        B.pop()
    for i, k in enumerate(kir): u = (-1.5 + i) * (W - 1.6) / 3; B.box(tas, (u, ph + .12, d - .8), (1.0, .16, 1.0)); kolon(B, M1, u, d - .8, ph + .18, hw - .15, .36, dor, True, False, 18, kab=k is None, kir=k) if k != 0 else None
    basamak(B, (0, d + ph * 1.5 + .2, 0), (0, d - .05, ph + .06), W * .62, tas, .25, .5)
    for s in (-1, 1): B.box(mat, (s * W * .38, ph / 2 - .2, d + ph * .7), (W * .1, ph + .4, ph * 1.4))
    for _ in range(9): u, v = r.uniform(-w - 1.5, w + 1.5), d + ph * 1.5 + r.uniform(1, 4.6); abs(u) > 1.8 and devrik(B, M1, u, v, yz(u, v), .35, r.uniform(1, 2.4), r.uniform(0, 3))
    dag(B, r, 26, lambda q: (lambda s: (s * q.uniform(w + 1.0, w + 2.8), q.uniform(-d, d + 3)))(q.choice((-1, 1))), (mat, tas, TK), y=yz); dag(B, r, 7, lambda q: (q.uniform(-w + 1.4, -w + 2.0), q.uniform(-d + 1.6, zf - 2)), (mat, tas), y=lambda a, b: ph); B.pop()
def tapinak_():
    B = Builder(); r = random.Random(2)
    tap(B, *TR, 11, 19.5, 1.2, 7.6, 5.2, (7.6, 1.8, 3.2, 3.0), TS, OT, kir=(1.2, 0, 2.2, .8), dw=2.4, dh=2.5, seed=3, alt=False)
    tap(B, *TI, 7, 13, 1.0, 6.4, 3.2, (6.4, 6.4, 4.4, 2.6), PAS, PA2, True, 'ion', (.9, 2.4, 0, 1.4), 1.9, 3.9, 6)
    tap(B, *TZ, 9.4, 15, 1.9, 7.4, 4.0, (5.6, 7.4, 7.4, 2.2), TS, OT, False, 'korint', (1.0, 0, 1.8, .7), 2.2, 2.6, 8)
    # Zeus-Serapis'in çevresindeki revak ve sunak
    cadde(B, z1, (-5, -134), (-5, -112), 3.0, 3.6, .24, 'k.sd.kbs', M1, tur='ion'); cadde(B, z1, (21, -112), (21, -134), 3.0, 3.6, .24, 's.kd.sbk', M1, tur='ion')
    for x, z in ((1.4, -106.6), (13.6, -88 + 24)): Y = z1(x, z); B.box(OT, (x, Y + .12, z), (1.5, .3, 1.5)); B.box(M1, (x, Y + .75, z), (.95, 1.0, .95)); silme(B, (x, z), 1.2, 1.2, Y + 1.28)
    levha(B, 14.4, -62.6, -.2, z1(14.4, -62.6), 'TRAIANUS|TAPINAĞI'); levha(B, -5.4, -78, .4, z1(-5.4, -78), 'İMPARATORLAR|TAPINAĞI'); levha(B, 13.4, -107.6, -.2, z1(13.4, -107.6), 'ZEUS SERAPİS|TAPINAĞI'); bank(B, 7.2, -92, -pi / 2, z1(7.2, -92))
    # taş yolun tapınaklara giden parçaları
    for P, w in YK[:1]:
        for (a, b, _), (c, d, _) in zip(P[3:], P[4:]):
            n = int(math.dist((a, b), (c, d)) / .85); yw = math.atan2(c - a, d - b)
            for i in range(n): u = i / n; x, z = a + (c - a) * u, b + (d - b) * u; r.random() < .75 and (B.push(tr(x, z1(x, z) - .055, z) @ ry(yw + r.uniform(-.05, .05))), [B.box(OT if r.random() < .5 else TS, (q + r.uniform(-.08, .08), 0, 0), (r.uniform(.8, 1.2), .16, .72)) for q in (-1.3, 0, 1.3) if r.random() < .85], B.pop())
    return B
def tiyatro():
    B = Builder(); r = random.Random(17); TT.ciz(B, OT, DS, TS, merd=4, n=50, yik=.2, tohum=5, giris=0, kanat=True); B.push(yercer(TT.cx, TT.cz, TT.yaw, TT.y)); iritas(B, TS, (-8, 7.4), (-2, 7.4), 1.45, .8, 3, y=lambda x, z: -.42); iritas(B, TS, (2.4, 7.4), (8, 7.4), 1.25, .8, 4, y=lambda x, z: -.42); B.pop()
    levha(B, -35.4, -98.6, pi / 2, z1(-35.4, -98.6), 'TİYATRO'); return B
def model(): return {'forum': forum_(), 'akropol': akropol(), 'carsi': carsi(), 'tapinak': tapinak_(), 'tiyatro': tiyatro()}
def serp(r):
    P = [(FP, .3), (CP, .6), ([(SM[0], SM[1]), (SX + 5, SM[1]), (SX + 5, 44), (SM[0], 44)], .5)]; L = []
    bos = lambda x, z: float(yk_(np.array(x), np.array(z))) > .5 and all(float(cokuz(np.array(x), np.array(z), p)) > q for p, q in P) and all(np.hypot(x - a, z - b) > R + 1 for a, b, R, y in DZ) and np.hypot(x - TT.cx, z - TT.cz) > TT.R1 + 1 and np.hypot(x + 45, z + 35) > 5
    for _ in range(9500): x, z = r.uniform(-66, 58), r.uniform(-140, 78); bos(x, z) and L.append((r.choice(('kuruot', 'ot', 'ot', 'cicek')), x, z, r.uniform(.16, .42), r.uniform(.9, 1.1)))
    for _ in range(420): x, z = r.uniform(-120, 120), r.uniform(-190, 120); bos(x, z) and float(yk_(np.array(x), np.array(z))) > 2.6 and L.append((r.choice((7, 7, 15, 11, 11, 10)), x, z, r.uniform(.7, 1.7) if r.random() < .6 else r.uniform(3.4, 7), 1))
    for x, z, k in ((-8.6, 4.4, 11), (-22, 18, 11), (-21, -14, 11), (15.4, 9.2, 11), (31, 9, 15), (-4, -70, 5), (12.4, -98, 5), (-24, -80, 10), (30, -60, 10)): L.append((k, x, z, r.uniform(4.6, 6.6), 1))
    for _ in range(2600): a, q = r.uniform(0, 2 * pi), r.uniform(110, 620); x, z = q * cos(a), -30 + q * math.sin(a); L.append((r.choice((6, 7, 11, 10, 7, 10, 2)), x, z, r.uniform(3, 8), .88))
    return L
DURAK = [('yol', -15.4, None, 50), ('sarnic', 8.6, .05, 18), ('toplanti', 15.6, .05, 15), ('kule', 31.6, None, 27.4), ('bazilika', 3.6, .06, -14.2), ('carsi', 4.2, None, -43), ('trajan', 15.4, None, -61.6), ('imparator', -6.4, None, -75), ('serapis', 4, None, -106.8), ('tiyatro', -38.4, None, -104)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
