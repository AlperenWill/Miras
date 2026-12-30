"""Bodrum Kalesi: iki liman arasındaki kayalık yarımadada şövalye kalesi; dış ve iç avlu, kuleler, şapel/cami, batık ve amfora salonları.
Kale yaklaşık 180 × 185 m, Fransız Kulesi'nin tepesi deniz düzeyinden 47,5 m (docs/YENILEME-EGE.md). Sur çizgisi, avlu kotları, salonların yeri ve içindekiler temsilîdir. Kuzey (kent) = -z."""
from akd_kit import *
Y1, Y2, YL_ = 9.0, 21.0, 1.9; YASAK = {'koyu', 'deniz', 'su'}; TAVAN = 200; GUNES = ((.55, .66, .5), 3.2, (1, .95, .85))
TS = boya('#cfc3ab', 'kirectasi'); T2 = boya('#b3a78e', 'moloz'); T3 = boya('#c2b498', 'kesme'); YS = boya('#a6ab98', 'kirectasi'); MM = [boya(h, 'mermer') for h in ('#cfc9bc', '#bfb8aa')]; M0, M1 = MM; IC = boya('#e4dccb', 'siva'); ZE = boya('#b5a88f', 'doseme'); BAK = boya('#6f8f7c', 'gri')
P = [(-70, -62), (-78, 10), (-58, 72), (10, 86), (72, 74), (84, 10), (74, -60), (10, -78)]; I = [(-22, -38), (-22, 24), (20, 34), (56, 30), (60, -20), (30, -44)]
YOL = [([(-14, -152), (-30, -124), (-35.5, -96), (-35.3, -60)], 5), ([(-35.3, -60), (-42, -38), (-40, -10), (-30, 24)], 4), ([(-30, 24), (-26, 40), (6, 50), (40, 52), (52, 60)], 4)]; EG, yk_ = yolag(YOL)
ISIK = {'sur': (4096, 20), 'ic': (3072, 26), 'yapi': (3072, 30), 'liman': (2560, 20)}
BAS = (-26, YL_, -132, pi + .16); SINIR = [(-55, -150), (34, -150), (34, -96), (12, -84), (80, -66), (92, 10), (80, 82), (10, 95), (-66, 80), (-86, 10), (-76, -66), (-55, -92)]
LAMBA = [(-56, Y1 + 3.6, -2, 160, (1, .9, .74), .3), (-51, Y1 + 3.6, -2, 90, (1, .9, .74), .3), (0, Y1 + 3.7, 59, 170, (1, .93, .8), .3), (9, Y1 + 3.7, 59, 170, (1, .93, .8), .3), (18, Y1 + 3.7, 59, 150, (1, .93, .8), .3), (62, Y1 + 4.4, 60, 200, (1, .86, .66), .3), (8, Y2 + 4.2, -6, 170, (1, .88, .7), .3)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = cokuz(x, z, P); a = np.arctan2(z, x); kay = 1.6 * np.abs(fgur(x * .15, z * .15, 0, 3)) + .8 * fgur(x * .42, z * .42, 0, 5); w = 13 + 5 * fgur(np.cos(a) * 2, np.sin(a) * 2, 0, 4); t = np.clip((d - 1.2) / w, 0, 1.7); h = (Y1 - 2.2) * (1 - t) - 3 * np.clip(t - 1, 0, 1) + kay * np.clip(d / 4, 0, 1)
    ada = 1.0 * fgur(x * .004, z * .004, 0, 8); m = np.maximum(yumusak((-76 - z) / 9) * yumusak((47 - np.abs(x + 8)) / 5), yumusak((-188 - z - .16 * np.abs(x) - 30 * ada) / 12)); kara = -6 + (YL_ + 6) * m + yumusak((-z - 230 - .1 * np.abs(x)) / 900) * (165 + 110 * fgur(x * .0022, z * .0022, 0, 9)) * m
    for ax, az, ar, ah in ((-1500, 900, 700, 130), (1900, 700, 800, 160), (300, 3100, 1400, 330)): q = np.hypot(x - ax, (z - az) * 1.3) / ar; kara = np.maximum(kara, -6 + (ah + 6) * yumusak(1.15 - q) * (.7 + .7 * fgur(x * .003, z * .003, 0, 11)))
    h = np.maximum(np.maximum(h, -6), kara); yd = yk_(x, z); k = yumusak((1.4 - yd) / 3.5) * (z < -66) * (d > -3); h = h * (1 - k) + np.interp(-z, [64, 71, 116, 118], [Y1 - .03, Y1 - .1, YL_, YL_]) * k
    h = np.where(d < -.5, Y1, np.where(d < 1.5, np.maximum(h, Y1 - 2.4) if False else h, h)); di = cokuz(x, z, I); return np.where(di < -.9, Y2, h)
z1 = sf(zemin); _r = akrenk(yk_, .2, .4, tas='#bdb094', kumr='#a99c80', dokut=CIMTON, yol_='#c4b594', ot=('#7c8a4b', '#ab9f63'), uz=('#7d8a5c', 700, 400))
def renk(x, z, y, ny): d = cokuz(x, z, P); return karis(_r(x, z, y, ny), linr('#b9ad93'), yumusak((d + .5) / 1.5) * (np.hypot(x, z) < 110) * (z > -86) * .85)
ARAZI = dict(cx=0, cz=-26, yari=136, R=3600, n=360, mal='cim', isik=140)
def arma(B, x, y, z=.05, s=1.0, t=0):
    """Kale duvarındaki mermer şövalye arması (deseni temsilî)"""
    B.push(tr(x, y, z)); B.box(M1, (0, .62 * s, -.035), (1.24 * s, 1.24 * s, .12)); K = [(0, .75 * s, 0, .55 * s, .34 * s, .2 * s, .07 * s)] + ([(0, .3 * s, 0, .98 * s, .06 * s, .06 * s, .12 * s), (-.28 * s, .72 * s, .28 * s, .72 * s, .06 * s, .06 * s, .12 * s)] if t % 2 == 0 else [(-.26 * s, .4 * s, .26 * s, .96 * s, .06 * s, .06 * s, .12 * s), (.0, .3 * s, .0, .34 * s, .08 * s, .08 * s, .11 * s)]); B.push(tr(0, 0, .04)); kabart(B, M0, 1.1 * s, 1.24 * s, 34, 38, K); B.pop(); B.pop()
def sur():
    B = Builder(); h = [4.6, 1.5, 1.5, 1.5, 1.5, 2.4, 5.4, 6.4]
    for i in range(8):
        a, b = P[i], P[(i + 1) % 8]; L = math.dist(a, b); g = 45.4; O = [dict(x0=g - 1.7, x1=g + 1.7, y0=Y1, y1=Y1 + 3.4, b='sivri', k=16)] if i == 7 else []
        surd(B, z1, a, b, 2.2, h[i], O, True, 11 + i, (T2, TS, T2)[i % 3], TS, 9.5, .15, (Y1, Y1))
        if i == 7:
            M, _ = cerceve(a, b); B.push(M); soveler(B, TS, O[0], .5, .14, alt=False); [arma(B, g + q * 1.7, Y1 + 4.35, .06, 1.0, q + 1) for q in (-1, 0, 1)]; [B.box(TS, (g + s * 4.6, Y1 + 1.0, .7), (2.0, 11, 1.7)) for s in (-1, 1)]; B.pop()
    # ikinci kapı: batı avluyu bölen duvar, Mausoleion kabartmaları
    a, b = (-22.6, -30), (-73.2, -30); L = math.dist(a, b); O = [dict(x0=18.2, x1=21.2, y0=Y1, y1=Y1 + 3.2, b='kemer', k=16)]; surd(B, z1, a, b, 1.8, 6.0, O, True, 31, T3, TS, 2, .12, (Y1, Y1)); M, _ = cerceve(a, b); B.push(M); soveler(B, YS, O[0], .45, .12, alt=False); arma(B, 19.7, Y1 + 4.1, .06, 1.1, 1); arma(B, 16.2, Y1 + 3.4, .06, .8, 0)
    fr = [f for j in range(5) for f in figur(-2.7 + j * 1.35, (-1) ** j, ((.45, 1.7, .7, 1.95), (.35, 1.2, .6, 1.25), (.4, 1.6, .75, 1.45))[j % 3], ((.45, .35, .4, .2), (.3, .2, .45, .3), (.5, .3, .25, .1))[j % 3], (.12, -.1, .06)[j % 3] * (-1) ** j, 1.0, .08, j % 2 == 1)]; B.push(tr(26.8, Y1 + 1.1, .08)); B.box(M1, (0, 1.05, -.075), (7.0, 2.3, .12)); kabart(B, M0, 6.8, 2.1, 170, 56, fr); B.box(M1, (0, 2.18, .1), (7.1, .16, .4)); B.box(M1, (0, -.05, .1), (7.1, .16, .4)); B.pop(); B.pop()
    # kuleler
    for i, (x, z, r, hh, t, yaw) in enumerate(((-61, 65, 5.6, 13, 'kare', .3), (76, -34, 6.2, 17, 'kare', -.12), (10, -76, 5.4, 11.5, 'yuvarlak', 0), (-71, -58, 5.0, 10.5, 'yuvarlak', 0), (10, 84, 5.4, 8.5, 'yuvarlak', 0), (83, 12, 4.4, 8, 'yuvarlak', 0))):
        burcd(B, z1, x, z, r, hh, t, yaw, TS if t == 'kare' else T2, TS, 10, True, 40 + i, Y1)
        if t == 'kare':
            for k in range(4):
                B.push(yercer(x, z, yaw + k * pi / 2, Y1)); [(B.box('koyu', (q, y_, r + .012), (.2, 1.2, .02), skip='k'), [B.box(TS, (q + s * .24, y_, r + .02), (.26, 1.5, .06)) for s in (-1, 1)]) for q in (-2, 2) for y_ in (7.5, 11.5) if y_ < hh - 1]; arma(B, 0, 8.6, r + .06, 1.0, k); B.pop()
    # Yılanlı Kule: kapı üstündeki yılan kabartması
    B.push(yercer(-61, 65, .3 + pi / 2, Y1)); r = 5.6; B.box('koyuahsap', (0, 1.15, r + .02), (1.5, 2.3, .1)); [B.box(TS, (s * .95, 1.2, r + .06), (.4, 2.4, .24)) for s in (-1, 1)]; B.box(TS, (0, 2.55, r + .06), (2.6, .4, .3)); B.push(tr(0, 2.85, r + .1)); B.box(M1, (0, .65, -.08), (2.0, 1.4, .14)); q = lambda t: (-.75 + 1.45 * t, .55 + .24 * math.sin(t * 9.5)); kabart(B, M0, 1.8, 1.25, 80, 56, [(*q(i / 22), *q((i + 1) / 22), .035 + .04 * i / 22, .035 + .04 * (i + 1) / 22, .1) for i in range(22)] + [(q(1)[0], q(1)[1], q(1)[0] + .1, q(1)[1] + .14, .09, .06, .13)] + [(-.35 + .0, .2, .35, .2, .05, .05, .06)]); B.pop(); B.pop()
    [B.box(boya('#4b4a46', 'demir'), (x, Y1 + .95, z), (.01, .01, .01)) for x, z in ()]
    for x, z, yw in ((-73.5, 30, -pi / 2 + .2), (-30, 76.0, -.2), (40, 78.0, .2), (77.5, 40, pi / 2 - .2)):   # toplar
        B.push(yercer(x, z, yw, Y1)); B.lathe(boya('#4a4b48', 'demir'), [(0, -.9), (.2, -.85), (.21, -.6), (.17, .9), (.2, .95), (.2, 1.1), (.09, 1.12), (.08, .6)], (0, .78, 0), 14, (pi / 2, 0, 0)); [B.box('eski-ahsap', (s * .3, .38, -.3), (.14, .5, 1.5)) for s in (-1, 1)]; [B.cyl('eski-ahsap', (s * .46, .24, q), .24, .12, 12, (0, 0, pi / 2)) for s in (-1, 1) for q in (-.8, .25)]; B.pop()
    return B
def ic():
    B = Builder(); H = [4.4, 1.0, 1.0, 1.0, 1.0, 1.0]
    for i in range(6):
        a, b = I[i], I[(i + 1) % 6]; O = [dict(x0=36.2, x1=39.0, y0=Y2, y1=Y2 + 2.9, b='sivri', k=16)] if i == 0 else []; surd(B, z1, a, b, 1.6, H[i], O, True, 51 + i, (TS, T2, T3)[i % 3], TS, 13, .1, (Y2, Y2))
        if not i: M, _ = cerceve(a, b); B.push(M); soveler(B, TS, O[0], .4, .12, alt=False); arma(B, 37.6, Y2 + 3.45, .05, .8, 0); B.pop()
    B.box(ZE, (-21.1, Y2 - .4, -.4), (2.4, .8, 3.0))   # iç kale kapısının eşiği
    basamak(B, (-23.8, 2.0, Y2), (-23.8, 27.6, Y1), 3.3, ZE, .175, 14, True, TS); B.box(ZE, (-23.8, Y2 - 7, -.6), (3.3, 14, 5.2)); parapet(B, (-25.6, -3.2), (-25.6, 2.2), Y2 - .02, Y2 - .02, .4, 2, TS); parapet(B, (-22.2, -3.0), (-25.8, -3.0), Y2 - .02, Y2 - .02, .4, 2, TS); parapet(B, (-25.6, 2.2), (-25.6, 27.6), Y2, Y1, .4, 2, TS)
    # Fransız Kulesi (içine girilir) ve İtalyan Kulesi
    bina(B, 8, -6, 0, 13, 13, 26.5, Y2, {'s': [(6.5, 1.7, 0, 2.7, 'sivri')], 'w': [(6.5, 1.0, 2.0, 1.6, 'kemer')], 'e': [(9.6, 1.0, 2.0, 1.6, 'kemer')], 'n': [(6.5, 1.0, 2.0, 1.6, 'kemer')]}, 1.9, TS, IC, ZE, 6.0, 0, TS, 2, 'ahsap', None, True)
    B.push(tr(8, Y2, .5)); [arma(B, q, 5.2 + 3.4 * (q == 0), .06, 1.1, int(q)) for q in (-3, 0, 3)]; [(B.box('koyu', (q, y_, .012), (.3, 1.5, .02), skip='k'), [B.box(TS, (q + s * .3, y_, .03), (.3, 1.8, .08)) for s in (-1, 1)]) for q in (-3.4, 3.4) for y_ in (13, 19)]; B.pop()
    x, z, r = 24.5, -12.5, 5.4; burcd(B, z1, x, z, r, 21.5, 'kare', 0, T3, TS, 3, True, 60, Y2)
    for k in range(4): B.push(yercer(x, z, k * pi / 2, Y2)); arma(B, 0, 10, r + .06, 1.3, k); [(B.box('koyu', (q, y_, r + .012), (.7, 1.3, .02), skip='k'), [B.box(TS, (q + s * .45, y_, r + .03), (.22, 1.7, .1)) for s in (-1, 1)], B.box(TS, (q, y_ + .75, r + .03), (1.1, .2, .1))) for q in (-2.4, 2.4) for y_ in (6.5, 14)]; B.pop()
    bayrak(B, 10, Y2 + 26.4, -8, 8, 4.2, .5)
    # kule odası: deniz halkının hazinesi
    B.push(tr(8, Y2, -6)); vitrin(B, -2.6, 1.2, pi / 2, .02, 2.0, 1.0, .8, boya('#d8cdb8', 'siva'), 'kase', 2); vitrin(B, 2.8, -.6, -pi / 2, .02, 2.2, 1.0, .8, boya('#d8cdb8', 'siva'), 'sikke', 3); [amfora(B, -1.9 + i * .75, -3.9, .02, .95 + .1 * (i % 2), ('seramik', boya('#b98a62', 'siva'))[i % 2], 0, i, i) for i in range(6)]; B.box(T3, (0, .1, -4.1), (4.6, .2, .7)); B.pop()
    r_ = random.Random(3); sadirvan_ = (40, 6); B.cyl(TS, (40, Y2 + .3, 6), 1.3, .9, 24); B.cyl('koyu', (40, Y2 + .752, 6), .95, .01, 24); [B.box('koyuahsap', (40 + s * 1.25, Y2 + 1.4, 6), (.14, 1.6, .14)) for s in (-1, 1)]; B.cyl('koyuahsap', (40, Y2 + 2.1, 6), .11, 2.6, 10, (0, 0, pi / 2))
    [amfora(B, -13 + .62 * i + r_.uniform(-.1, .1), 14 + .3 * math.sin(i), Y2, r_.uniform(.8, 1.1), 'seramik', r_.uniform(-.2, .2), r_.uniform(0, 6), i) for i in range(11)]; [bank(B, *q, Y2) for q in ((-17.5, -30, .6), (28, 26, 0), (50, -12, -pi / 2))]; levha(B, -17.6, 5.6, pi / 2, Y2, 'İÇ KALE|kuleler'); levha(B, 1.2, 2.6, .2, Y2, 'FRANSIZ KULESİ|47,5 metre'); levha(B, -15, -33, -.6, Y2, 'İKİ LİMAN|bir kale')
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if cokuz(np.array(a), np.array(b), I) < -3 and max(abs(a - 8) - 9, abs(b + 6) - 9) > 0 and max(abs(a - 24) - 7, abs(b + 12) - 7) > 0 and a > -14 else None)(q.uniform(-20, 56), q.uniform(-40, 30)), 20, 5, (TS, M1), .3); return B
def yapi():
    B = Builder()
    # şapel, sonra Süleymaniye Camii: giriş doğuda (yerel +z)
    bina(B, -56, -2, pi / 2, 9.4, 17, 6.4, Y1, {'s': [(4.7, 2.0, 0, 3.0, 'sivri'), (1.7, .8, 1.6, 2.2, 'sivri'), (7.7, .8, 1.6, 2.2, 'sivri')], 'e': [(q, 1.0, 2.0, 2.6, 'sivri') for q in (4, 8.5, 13)], 'w': [(q, 1.0, 2.0, 2.6, 'sivri') for q in (4, 8.5, 13)]}, .9, YS, IC, ZE, 6.2, 2.4, TS, 1, 'ahsap', YS)
    minare(B, TS, -49.4, -9.4, Y1, 15, 1.0, 2.6, 5.4); B.push(yercer(-56, -2, pi / 2, Y1)); n = 11   # içeride gerçek boy gemi kıçı (temsilî)
    st = lambda i: (-6.4 + i * .82, 2.3 * min(1, .25 + .17 * i) if i < 5 else 2.3); prof = lambda i, t: (lambda Z, W: (W * math.sin(t * pi / 2) ** .7, .35 + 1.75 * (1 - cos(t * pi / 2)) + (.9 - .18 * i if i < 5 else 0) * t, Z))(*st(i)); TA = np.linspace(0, 1, 9); A_ = 'ahsap'
    for i in range(n - 1):
        for a, b in zip(TA, TA[1:]):
            for s in (-1, 1):
                q = [prof(i, a), prof(i + 1, a), prof(i + 1, b), prof(i, b)]; q = [(s * p[0], p[1], p[2]) for p in q]; c = np.mean(q, 0); (i < 7 or a < .6) and B.face(A_, q, [(p[2], p[1] + abs(p[0])) for p in q], out=V(0, 2.2, c[2])); (i < 7 or a < .6) and B.face('eski-ahsap', q, [(p[2], p[1] + abs(p[0])) for p in q], toward=V(0, 2.2, c[2]))
    for i in range(n): [B.tube('koyuahsap', [(s * (prof(i, t)[0] - .06), prof(i, t)[1] + .04, prof(i, t)[2]) for t in TA], .06, 5) for s in (-1, 1)]
    B.box('koyuahsap', (0, .27, -2.4), (.24, .3, 8.6)); r = random.Random(4); [B.box('koyuahsap', (s * 1.6, .35, z), (.16, .75, .16)) for s in (-1, 1) for z in (-4.4, -2, .4)]; [amfora(B, r.uniform(-1.0, 1.0), r.uniform(-1.6, 1.2), .72, .85, 'seramik', r.uniform(-.7, .7), r.uniform(0, 6), i) for i in range(16)]; vitrin(B, 3.1, 4.6, -pi / 2, .02, 2.0, 1.0, .7, boya('#d8cdb8', 'siva'), 'kase', 6); B.pop(); levha(B, -45.4, 2.6, pi / 2 - .3, Y1, 'ŞAPEL|Süleymaniye Camii')
    # amfora sergisi: ahşap sundurma altında üç basamak
    B.push(yercer(-66.2, 32, pi / 2 + .15, Y1)); mt = ('seramik', boya('#b98a62', 'siva'), boya('#c9a67c', 'siva'), boya('#9d5f42', 'siva')); r = random.Random(7)
    for k in range(3): B.box(T3, (0, .22 * (k + 1) - .3, -.8 * k), (17, .6 + .44 * k - .22 * k, .8)); [amfora(B, -8 + i * .74 + r.uniform(-.06, .06), -.8 * k, .22 * (k + 1), r.uniform(.72, 1.12), mt[(i // 4 + k) % 4], r.uniform(-.05, .05), r.uniform(-.4, .4), i // 4 + k) for i in range(22)]
    [B.box('ahsap', (x, 1.5, z), (.16, 3.2, .16)) for x in (-8.6, -4.3, 0, 4.3, 8.6) for z in (.8, -2.3)]; besik(B, -8.8, 8.8, -2.5, 1.0, 3.1, 1.0, .4, 'ahsap'); B.pop(); levha(B, -60.8, 21.2, pi / 2, Y1, 'AMFORALAR|denizin kapları')
    # batık salonu
    bina(B, 9, 59, 0, 30, 11, 5.6, Y1, {'n': [(26, 1.9, 0, 2.8, 'kemer')] + [(q, 1.0, 1.9, 1.7, 'kemer') for q in (5, 10, 15, 20)], 's': [(q, 1.0, 1.9, 1.7, 'kemer') for q in (5, 10, 15, 20, 25)], 'e': [(5.5, 1.9, 0, 2.8, 'kemer')]}, .8, T3, IC, 'parke', 5.2, 2.4, TS); B.push(tr(9, Y1, 59)); r = random.Random(9)
    B.box('koyuahsap', (2, .28, -.6), (16, .55, 5.2)); X, Z = 40, 14; g = lambda i, j: (-5.9 + i * 15.8 / X, .56 + .28 * (.5 + .5 * float(fgur(np.array(i * .18), np.array(j * .3), 0, 3))) * (0 < i < X and 0 < j < Z), -3.1 + j * 5.0 / Z)
    for i in range(X):
        for j in range(Z): B.face('kum', [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)], toward=V(0, 99, 0), smooth=True)
    for i in range(12):   # kaburgalar
        x = -4.6 + i * 1.15; [B.tube('eski-ahsap', [(x, .72 + 1.45 * abs(math.sin(t)) ** 2.4, -.6 + 2.1 * math.sin(t)) for t in np.linspace(-1.35 + .5 * (i % 3 == 1), 1.35 - .6 * (i % 4 == 2), 12)], .075, 5)]
    B.box('eski-ahsap', (1.7, .78, -.6), (13.6, .2, .3)); [B.box('eski-ahsap', (1.7, .84 + .1 * k, -.6 + s * (.45 + .4 * k)), (12.6 - k, .06, .36), (s * -.12 * k, 0, 0)) for k in range(3) for s in (-1, 1)]
    for i in range(34):   # öküz gönü biçimli bakır külçeler
        x, z, yy = -3.6 + (i % 9) * .8, -1.05 + .42 * ((i // 9) % 3), .98 + .07 * (i // 9); B.push(tr(x, yy + .03 * (i % 2), z) @ ry(r.uniform(-.3, .3)) @ rz(.14)); pt = [(-.36, -.24), (-.24, -.13), (0, -.11), (.24, -.13), (.36, -.24), (.34, 0), (.36, .24), (.24, .13), (0, .11), (-.24, .13), (-.36, .24), (-.34, 0)]; B.face(BAK, [(a, .05, b) for a, b in pt], toward=V(0, 9, 0)); [B.face(BAK, [(a[0], 0, a[1]), (b[0], 0, b[1]), (b[0], .05, b[1]), (a[0], .05, a[1])], out=V(0, 0, 0)) for a, b in zip(pt, pt[1:] + pt[:1])]; B.pop()
    [amfora(B, 4.2 + .55 * (i % 7) + r.uniform(-.1, .1), -1.5 + .62 * (i // 7) + r.uniform(-.1, .1), .86, .7, 'seramik', r.uniform(.5, 1.4), r.uniform(0, 6), 2) for i in range(26)]; [B.lathe('seramik', [(.12, 0), (.34, .3), (.36, .6), (.22, .9), (.26, 1.0), (.2, 1.0)], (8.2 + .8 * i, .74, .8 - i * .5), 16) for i in range(2)]
    for i, x in enumerate((-12.4, -9.4)): vitrin(B, x, -3.6 + .0, 0, .02, 2.0, 1.0, .8, boya('#d8cdb8', 'siva'), 'kase', 11 + i)
    [vitrin(B, x, 3.9, pi, .02, 2.2, 1.0, .8, boya('#cfe0df', 'siva'), 'kase', 21 + int(x)) for x in (-9, -4, 1, 6)]; levha(B, -7.6, 1.8, -pi / 2 + .5, .02, 'ULUBURUN|batık canlandırması', 1.1); B.pop(); levha(B, 18.6, 49.8, pi, Y1, 'BATIK SALONU')
    # İngiliz Kulesi
    bina(B, 62, 60, 0, 13, 13, 16.5, Y1, {'w': [(6.5, 1.8, 0, 2.8, 'sivri')], 's': [(6.5, 1.0, 2.0, 1.8, 'kemer')], 'e': [(6.5, 1.0, 2.0, 1.8, 'kemer')], 'n': [(4, 1.0, 2.0, 1.8, 'kemer'), (9, 1.0, 2.0, 1.8, 'kemer')]}, 1.6, TS, IC, 'parke', 5.6, 0, TS, 4, 'ahsap', None, True); B.push(tr(62, Y1, 60))
    B.push(tr(-6.5, 0, 0) @ ry(-pi / 2)); arma(B, 0, 6.0, .06, 1.3, 0); [arma(B, q, 9.6, .06, 1.0, 1) for q in (-3, 3)]; B.pop()
    B.box('ahsap', (.6, .78, 0), (1.3, .1, 6.2)); [B.box('koyuahsap', (.6, .38, q), (1.0, .74, .14)) for q in (-2.6, 0, 2.6)]; [(B.box('ahsap', (.6 + s * 1.25, .45, 0), (.42, .08, 5.6)), [B.box('koyuahsap', (.6 + s * 1.25, .22, q), (.34, .42, .1)) for q in (-2.3, 2.3)]) for s in (-1, 1)]; [B.lathe('pirinc', [(.05, 0), (.03, .1), (.09, .2), (.1, .32), (.08, .32)], (.6 + .25 * (-1) ** i, .84, -2.4 + i * .8), 10) for i in range(7)]; [B.lathe('gri', [(0, .0), (.16, .01), (.2, .04), (.18, .04)], (.6 + .3 * (-1) ** (i + 1), .83, -2.4 + i * .8), 14) for i in range(7)]
    for x, z, yw in ((3.9, 3.9, pi + .75), (3.9, -3.9, -.75), (-3.9, 3.9, pi - .75)):   # zırhlar
        B.push(yercer(x, z, yw, .02)); B.box('koyuahsap', (0, .12, 0), (.8, .24, .8)); B.push(tr(0, .24, 0)); heykel(B, 'gri', ayakta(((.02, -.1, .12), (.0, .0, .2)), False, True), .05); B.lathe('gri', [(.13, 1.54), (.15, 1.66), (.13, 1.8), (.0, 1.9)], (0, 0, 0), 14); B.box('koyu', (0, 1.7, .135), (.2, .025, .04)); B.pop(); B.pop()
    for i, (z, c) in enumerate(((-2.2, '#a8322b'), (2.2, '#e8e2d2'))): B.box(boya(c, 'siva'), (4.86, 3.6, z), (.05, 2.2, 1.3)); B.box(boya('#e8e2d2' if i == 0 else '#a8322b', 'siva'), (4.83, 3.6, z), (.05, 2.2, .3)); B.box(boya('#e8e2d2' if i == 0 else '#a8322b', 'siva'), (4.82, 3.7, z), (.05, .3, 1.3))
    B.pop(); levha(B, 52.4, 55.8, -pi / 2 - .3, Y1, 'İNGİLİZ KULESİ'); return B
def liman():
    B = Builder(); r = random.Random(8)
    for i in range(210):   # kıyı kayaları
        a = r.uniform(0, 6.283); R = r.uniform(70, 112); x, z = R * cos(a), R * math.sin(a); d = float(cokuz(np.array(x), np.array(z), P))
        if d < 3 or d > 17 or z < -84 or float(yk_(np.array(x), np.array(z))) < 2: continue
        q = r.uniform(.7, 2.4); y = z1(x, z); (y > -2.0) and kayac(B, 'kayalik' if i % 3 else boya('#b9ad93', 'kayalik'), x, y - .15 * q, z, q, q * r.uniform(.45, .8), i, 8)
    for x in (-56, 40): B.box(T3, (x, .4, -140), (2.6, 3.0, 96)); B.box(TS, (x, 1.93, -140), (2.9, .16, 96)); [B.lathe('demir', [(.2, 0), (.14, .1), (.13, .35), (.2, .42), (0, .5)], (x + .8 * (1 if x > 0 else -1), 2.0, -184 + i * 12), 10) for i in range(8)]
    for i in range(17): tekne(B, -64 - .4 * (i % 3), -98 - i * 5.4, pi + .02 * (i % 3), .05, 7.5 + 2 * (i % 3), ('#e9e4d8', '#2f6f8f', '#a6623a', '#e9e4d8')[i % 4], True, i % 2 == 0)
    for i in range(12): tekne(B, 49, -100 - i * 7, .03, .05, 6.5 + i % 3, ('#a6623a', '#e9e4d8', '#3f7d53')[i % 3], i % 2 == 0, i % 2 == 1)
    [tekne(B, *q) for q in ((-120, -60, .7, .05, 11, '#a6623a', True, True), (-150, 60, 2.1, .05, 9, '#e9e4d8', True), (140, 40, 1.2, .05, 11, '#a6623a', True, True), (60, 170, 2.6, .05, 10, '#e9e4d8', True, True))]
    levha(B, -32.0, -119, pi - .5 + pi, z1(-32, -119), 'BODRUM KALESİ|St. Petrus'); [bank(B, *q, YL_) for q in ((-46, -120, pi / 2), (-46, -134, pi / 2), (20, -124, -pi / 2))]; return B
def uzak():
    U = Builder(); suduzlem(U, 0.0); r = random.Random(3); K = []
    for i in range(1500):
        if len(K) > 330: break
        x = r.gauss(0, 260) if i % 3 else r.gauss(0, 520); z = -200 - abs(r.gauss(0, 1)) * 250 - .16 * abs(x); y = z1(x, z)
        if y < 1.6 or any(math.hypot(x - a, z - b) < 15 for a, b in K): continue
        K.append((x, z)); kupev(U, x, z, r.uniform(-.25, .25), y, r.uniform(8, 15), r.uniform(8, 11), r.choice((1, 2, 2, 2, 3)), r, 'beyaz')
    for i in range(14): x = -46 + i * 6.6; K.append((x, -178)); kupev(U, x, -176 - 4 * (i % 2), 0, YL_, 6.2, 9, 2, r, 'beyaz')
    for x, z in ((-90, -262), (150, -300)): minare(U, 'beyaz', x, z, z1(x, z), 20, 1.0, 3, 5, seg=12); U.box('beyaz', (x - 9, z1(x, z) + 3, z), (13, 9, 13)); U.lathe('kursun', [(6, 0), (5.2, 2.6), (3, 4.6), (0, 5.4)], (x - 9, z1(x, z) + 7.5, z), 20)
    return U
def model(): return {'sur': sur(), 'ic': ic(), 'yapi': yapi(), 'liman': liman(), 'uzak-kent': uzak()}
def serp(r):
    L = []
    def bos(x, z): return not (max(abs(x + 56) - 10.5, abs(z + 2) - 6.5) < 0 or max(abs(x - 9) - 17, abs(z - 59) - 7.5) < 0 or max(abs(x - 62) - 8.5, abs(z - 60) - 8.5) < 0 or max(abs(x - 8) - 8.5, abs(z + 6) - 8.5) < 0 or max(abs(x - 24.5) - 7, abs(z + 12.5) - 7) < 0 or math.hypot(x + 66, z - 32) < 12 or math.hypot(x + 61, z - 65) < 9 or math.hypot(x - 76, z + 34) < 9 or math.hypot(x + 49, z + 9) < 3 or float(yk_(np.array(x), np.array(z))) < .8 or (abs(z + 30) < 2.5 and x < -21) or (-28 < x < -20 and -6 < z < 30))
    for x, z, k, h in ((-32, -50, 12, 6), (-60, -48, 8, 7), (-48, -44, 10, 8), (-34, 6, 14, 6), (-44, 26, 8, 6.5), (-40, 52, 12, 6), (-20, 66, 10, 8), (34, 70, 12, 6), (46, 44, 11, 6), (70, 20, 10, 9), (68, -6, 12, 6), (50, -56, 14, 6), (28, -60, 8, 7), (-14, 30, 12, 5), (44, -8, 12, 6), (46, 20, 8, 6), (-10, -28, 8, 7), (0, 22, 14, 5), (34, 14, 12, 5.5), (16, -32, 10, 9), (-40, -128, 8, 7), (0, -120, 12, 7), (20, -110, 8, 6), (-4, -140, 14, 7)): bos(x, z) and L.append((k, x, z, h, .95))
    for _ in range(3600):
        x, z = r.uniform(-82, 84), r.uniform(-76, 86); a, b = np.array(x), np.array(z); (float(cokuz(a, b, P)) < -3.4 and abs(float(cokuz(a, b, I))) > 2.6 and bos(x, z)) and L.append((r.choice(('ot', 'kuruot', 'ot', 'cicek', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    for _ in range(900):
        x, z = r.gauss(0, 460), -205 - abs(r.gauss(0, 1)) * 420; y = z1(x, z); y > 1.6 and L.append((r.choice((10, 14, 12, 5, 11, 10)), x, z, r.uniform(6, 12), .9))
    return L
DURAK = [('kapi', -35.5, z1(-35.5, -78), -78), ('mausoleion', -48, Y1, -34.5), ('sapel', -45, Y1, -2), ('amfora', -62.5, Y1, 32), ('batik', 1, Y1, 56), ('ingiliz', 58.4, Y1, 60), ('yilan', -52, Y1, 62), ('fransiz', 8, Y2, 3.6), ('liman', -18, Y2, -33)]
