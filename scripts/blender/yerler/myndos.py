"""Myndos (Gümüşlük, Bodrum): koy, Tavşan Adası'na giden batık duvar ("Kral Yolu"), adadaki kutsal alan ve kilise kalıntısı, su altındaki liman yapıları, kıyıdaki hamam, mandalina bahçesi ve Kocadağ sırtındaki eski sur.
Yapıların varlığı ve türü kaynaktan (docs/YENILEME-EGE.md); ölçüler, aralar, duvar parçaları ve köyün düzeni temsilîdir. Batık duvar gerçekte su altındadır; oyunda yürünebilsin diye su yüzüne çıkarılmıştır. Deniz batıda (-x)."""
from akd_kit import *
IX, IZ, IA, IB = -86, 8, 36, 27; YASAK = {'koyu', 'deniz', 'su'}; TAVAN = 200; GUNES = ((-.62, .42, .5), 3.0, (1, .87, .7)); YK = .1
TS = boya('#bfb39c', 'tas'); T2 = boya('#a99b82', 'moloz'); T3 = boya('#c4b99f', 'kirectasi'); TL = [boya(h, 'tas') for h in ('#8d857a', '#7d766c', '#9d958a')]; MM = [boya(h, 'mermer') for h in ('#cbc4b6', '#b9b2a4')]; BY = 'beyaz'; ZE = boya('#b5a88f', 'doseme'); MD = boya('#c3bcad', 'mermer-doseme')
YOL = [([(24, 34), (10, 26), (4, 14), (0, 6), (-8, 5)], 3.6), ([(4, 14), (8, -12), (6, -40), (14, -58)], 3.2), ([(8, -12), (28, -16), (50, -20), (66, -10), (60, 14), (40, 30), (24, 34)], 3.2), ([(14, -58), (30, -74), (52, -84), (74, -92), (96, -88)], 2.6), ([(-52, 6), (-62, 10), (-74, 16), (-86, 12), (-98, 2), (-104, -4)], 2.4), ([(-86, 12), (-84, -2), (-78, -10)], 2.0)]; EG, yk_ = yolag(YOL)
ISIK = {'koy': (3584, 24), 'ada': (3072, 26), 'yolu': (2048, 24), 'kara': (3584, 22)}; LAMBA = []
BAS = (16, 0, 30, 1.0); SINIR = [(30, 46), (-3, 40), (-7, 12), (-50, 10), (-60, 30), (-100, 38), (-124, 8), (-100, -20), (-66, -18), (-50, 1), (-7, 1), (-5, -46), (10, -68), (60, -98), (100, -98), (104, -78), (74, -40), (80, 4), (62, 30)]
def kiyi(z): return -4 + 5 * np.sin(z * .045 + 1) + 2.0 * np.sin(z * .13) - 26 * yumusak((np.abs(z - 4) - 62) / 90) - 60 * yumusak((np.abs(z) - 130) / 200)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); s = x - kiyi(z); h = np.interp(s, [-60, -14, 0, 6, 20, 60], [-6, -2.6, -.05, .8, 1.3, 1.9]) + .15 * fgur(x * .06, z * .06, 0, 1) * np.clip(s / 10, 0, 1)
    da = yumusak((s - 74) / 420) * (150 + 90 * fgur(x * .004, z * .004, 0, 5)); koca = 30 * np.exp(-(((x - 88) / 46) ** 2 + ((z + 108) / 34) ** 2)) + 95 * yumusak((np.hypot(x + 40, (z + 380) * 1.0) - 0 < 0) * 1.0); h = h + da + koca * np.clip(s / 16, 0, 1)
    bz = 210 * np.exp(-(((x + 150) / 190) ** 2 + ((z + 430) / 170) ** 2)) * (.75 + .5 * fgur(x * .008, z * .008, 0, 6)); h = np.maximum(h, -6 + bz)
    e = np.hypot((x - IX) / IA, (z - IZ) / IB) * (1 + .12 * fgur(np.arctan2(z - IZ, x - IX) * 1.2, 0, 0, 7)); ada_ = 11.5 * (1 - np.clip(e, 0, 1) ** 1.7) ** .9 + .1 - 7 * np.clip(e - 1, 0, 1) * 2.2; ada_ = np.maximum(ada_, -6) + (np.abs(fgur(x * .2, z * .2, 0, 3)) * 1.1) * np.clip((e - .55) * 4, 0, 1) * (e < 1.25)
    k = yumusak((14 - np.maximum(np.abs(x - IX), np.abs(z - IZ + 1) * 1.15)) / 6); ada_ = ada_ * (1 - k) + 9.6 * k; h = np.maximum(h, ada_)
    d = yk_(x, z); k = yumusak((1.2 - d) / 2.2); h = h * (1 - k * .0); kum = (np.abs(z - 6) < 8) & (x > -12) & (x < 2); h = np.where((x > -60) & (x < -48) & (d < .4), np.maximum(h, .15), h); return h
z1 = sf(zemin); BAS = (16, z1(16, 30), 30, 1.0); _r = akrenk(yk_, .25, .45, tas='#b5a78c', kumr='#d9c69c', dokut=CIMTON, yol_='#cdb98c', ot=('#71843f', '#a89a5c'), uz=('#6d7b4a', 500, 400))
def renk(x, z, y, ny): s = x - kiyi(z); return karis(_r(x, z, y, ny), linr('#dcc9a0'), yumusak((9 - np.abs(s - 2)) / 5) * (np.abs(z) < 90) * (y < 3))
ARAZI = dict(cx=-10, cz=-20, yari=125, R=3400, n=360, mal='cim', isik=130)
KABAK = [boya(h, 'siva') for h in ('#d98a2b', '#c9602b', '#e0b13a', '#b8432f', '#d9a35a')]
def masa(B, x, z, y, yaw, i):
    B.push(yercer(x, z, yaw, y)); B.box('beyaz', (0, .74, 0), (.95, .06, .95)); B.box(boya(('#2f6f8f', '#e9e4d8', '#3a8a9a')[i % 3], 'siva'), (0, .776, 0), (.98, .012, .98)); [B.box('ahsap', (a * .4, .37, b * .4), (.06, .72, .06)) for a in (-1, 1) for b in (-1, 1)]
    for s in (-1, 1): B.push(tr(0, 0, s * .85) @ (ry(pi) if s > 0 else np.eye(4))); B.box(boya('#2f7f9f', 'ahsapkutu'), (0, .44, 0), (.42, .05, .42)); [B.box(boya('#2f7f9f', 'ahsapkutu'), (a * .18, .21 if b > 0 else .44, b * .18), (.04, .42 if b > 0 else .9, .04)) for a in (-1, 1) for b in (-1, 1)]; [B.box(boya('#2f7f9f', 'ahsapkutu'), (0, q, -.18), (.4, .05, .03)) for q in (.62, .74, .86)]; B.pop()
    B.lathe('seramik', [(0, 0), (.05, 0), (.06, .08), (.03, .14)], (.1, .782, 0), 10); [B.lathe('beyaz', [(0, .0), (.1, .005), (.13, .025)], (0, .782, s * .28), 14) for s in (-1, 1)]; B.pop()
def beyazev(B, x, z, yaw, w, d, kat, tohum, renk_='#2f6f8f'):
    """Beyaz badanalı köy evi: düz dam, mavi doğrama, begonvil"""
    r = random.Random(tohum); y = z1(x, z); B.push(yercer(x, z, yaw, y)); H = kat * 2.9 + .5; K = boya(renk_, 'ahsapkutu'); A = (((-w / 2, d / 2), (w / 2, d / 2)), ((w / 2, d / 2), (w / 2, -d / 2)), ((w / 2, -d / 2), (-w / 2, -d / 2)), ((-w / 2, -d / 2), (-w / 2, d / 2)))
    for k, (a, b) in enumerate(A):
        M, L = cerceve(a, b); B.push(M); n = max(1, int(L / 2.7)); O = [dict(x0=L * (i + .5) / n - .42, x1=L * (i + .5) / n + .42, y0=q * 2.9 + 1.0, y1=q * 2.9 + 2.15) for q in range(kat) for i in range(n)]
        if k == 0: O = O[1:] + [dict(x0=L * .5 / n - .5, x1=L * .5 / n + .5, y0=.05, y1=2.15)]
        duvar(B, BY, L, -1, H, O, adim=3); [(kapi(B, o, d=.22, sove=None, kanat=K) if o['y0'] < .2 else pencere(B, o, d=.2, sove=None, kasa=K)) for o in O]; [[B.box(K, (o['x0'] - .24 if s < 0 else o['x1'] + .24, (o['y0'] + o['y1']) / 2, .03), (.44, o['y1'] - o['y0'], .05)) for s in (-1, 1)] for o in O if o['y0'] > .2]; B.pop()
    yatay(B, boya('#d9d0bf', 'siva'), [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], H - .3); B.box(BY, (w * .22, H + .5, -d * .2), (.7, 1.5, .7))
    if tohum % 2 == 0:   # begonvil
        m = boya('#b8336a', 'yesil') if tohum % 4 else boya('#c2447a', 'yesil')
        for i in range(90): u = r.random(); B.push(tr(w / 2 - .5 - r.gauss(0, .35) - 1.6 * max(0, u - .6), 2.9 * u + r.uniform(-.1, .5), d / 2 + .16 + r.uniform(0, .25)) @ ry(r.uniform(0, 6)) @ rx(r.uniform(-1, 1))); s = r.uniform(.12, .24); B.face(m if i % 4 else 'yesil', [(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)]); B.pop()
    B.pop()
def koy():
    B = Builder(); r = random.Random(3)
    for i, (x, z, yw, w, d, k) in enumerate(((17, 42, -pi / 2 - .1, 9, 7, 1), (24, 18, -pi / 2 + .15, 8, 7, 2), (18, 3, -pi / 2, 9, 6.5, 1), (17, -27, -pi / 2 - .1, 8, 7, 2), (18, -40, -pi / 2 - .3, 8, 6.5, 1), (36, 44, -pi, 9, 7, 2), (34, 6, -pi / 2, 8, 7, 1))): beyazev(B, x, z, yw, w, d, k, i + 2, ('#2f6f8f', '#3a7f6a', '#2f7f9f')[i % 3])
    # su kabağı lambalı balıkçı sofraları
    for i in range(12): x, z = -.8 + 3.0 * (i % 2) + .3 * math.sin(i), 18.5 + 2.7 * (i // 2) + (8 if i > 5 else 0) * 0; z1(x, z) > .15 and masa(B, x, z, z1(x, z), .2 * math.sin(i * 2), i)
    for i in range(6): x, z = 3.4 + (i % 2) * 2.6, -24 - 3 * (i // 2); z1(x, z) > .15 and masa(B, x, z, z1(x, z), .3 * math.sin(i), i + 1)
    Q = [(-2.8, 16.5), (-2.4, 26), (-2.2, 35.5), (5.2, 35.5), (5.0, 26), (5.0, 17.6)]; Q2 = [(1.4, -21), (1.8, -33), (8.6, -33), (8.4, -21)]
    for q in (Q, Q2):
        for x, z in q: B.lathe('ahsap', [(.07, -3), (.06, 2.9), (0, 2.95)], (x, max(-1.2, z1(x, z)), z), 8)
        for a, b in zip(q, q[1:] + q[:1]):
            ya, yb = max(-1.2, z1(*a)) + 2.85, max(-1.2, z1(*b)) + 2.85; L = math.dist(a, b); T = np.linspace(0, 1, 11); P = [(a[0] + (b[0] - a[0]) * t, ya + (yb - ya) * t - .45 * 4 * t * (1 - t), a[1] + (b[1] - a[1]) * t) for t in T]; B.tube('siyah', P, .012, 4)
            for j, p in enumerate(P[1:-1]): s = .1 + .05 * (j % 3); m = KABAK[(j + len(q)) % 5]; B.lathe(m, [(0, -3.2 * s), (.8 * s, -2.9 * s), (s, -2.1 * s), (.75 * s, -1.4 * s), (.4 * s, -1.0 * s), (.42 * s, -.6 * s), (.12 * s, -.1 * s), (0, 0)], p, 10)
    iskele(B, (-1.5, -9), (-19, -10.5), .75, 2.4, -4); [tekne(B, *q) for q in ((-12, -13.2, pi - .05, .05, 6.5, '#2f6f8f', False, True), (-18, -7.6, .05, .05, 6, '#e9e4d8'), (-24, -24, 1.0, .05, 7, '#a63a2f', True, True), (-14, 30, 2.0, .05, 6, '#3f7d53'), (-30, 36, .6, .05, 9, '#e9e4d8', True), (-40, -30, .3, .05, 8, '#a6623a', True, True), (3.2, -46, .8, .62, 5, '#d9b23a'), (-60, 60, .5, .05, 10, '#e9e4d8', True, True))]
    levha(B, 11.5, 29.6, 1.2, z1(11.5, 29.6), 'MYNDOS|Gümüşlük'); [bank(B, *q, z1(*q[:2])) for q in ((7.5, 7, -pi / 2), (10.5, -48, -pi / 2))]
    # ağlar, sandıklar
    for i in range(7): B.box('eski-ahsap', (4.6 + .62 * (i % 3), z1(5, -14) + .2 + .36 * (i // 3), -13.6 + .1 * (i % 2)), (.56, .34, .4))
    return B
def yolu():
    """Batık duvarın üstü: iki sıra iri taş, içi dolgu"""
    B = Builder(); r = random.Random(4); a, b = np.array([3.4, 4.9]), np.array([-55, 6]); L = np.hypot(*(b - a)); u = (b - a) / L; n = np.array([-u[1], u[0]]); x = 0; yaw = -math.atan2(u[1], u[0])
    m = a + u * L / 2; B.box(TS, (m[0], (.03 - 3.4) / 2, m[1]), (L, 3.43, 3.4), (0, yaw, 0))   # taşların arasını dolduran çekirdek
    for s in range(4):
        x = 0
        while x < L:
            l = r.uniform(1.0, 1.7); c = a + u * (x + l / 2) + n * ((s - 1.5) * .92 + 1.1 * math.sin(x * .07) * 0); h = YK + r.uniform(-.05, .05); g = -3.4; B.box(TL[r.randrange(3)] if s in (0, 3) else TS, (c[0], (h + g) / 2, c[1]), (l - .05, h - g, .9), (0, yaw + r.uniform(-.02, .02), 0)); x += l
    for i in range(120):   # iki yana dökülen taşlar
        t = r.uniform(3, L - 2); s = r.choice((-1, 1)); c = a + u * t + n * s * r.uniform(2.3, 4.2); kayac(B, TL[i % 3], c[0], z1(c[0], c[1]) + .1, c[1], r.uniform(.45, .9), .7, i, 7)
    B.push(yercer(-2.0, 9.0, 1.3, z1(-2.0, 9.0))); B.pop(); levha(B, 2.6, 8.6, 1.4, z1(2.6, 8.6), 'KRAL YOLU|batık duvar'); return B
def ada():
    B = Builder(); y = 9.6; r = random.Random(6)
    # kutsal alan: teras duvarı, küçük tapınak temeli, mermer parçalar
    X, Z = IX, IZ; yduv(B, (X - 13, Z + 11.4), (X + 12, Z + 11.4), 1.1, 1.3, [(12, 2.4, 1.6, 0, 0, 'duz')] if 0 else [], T3, None, y - .4, 3, .8, T3, T2, dip=4); yduv(B, (X + 12, Z - 12), (X - 13, Z - 12), 1.4, 1.3, [], T3, None, y - .4, 4, .9, T3, T2, dip=5)
    tapinak(B, X - 6, Z - 2, 0, y, 4, 6, 1.9, 4.6, .3, MM[0], 0, 2, 'ion', True, lambda i, j: 't' if (i, j) in ((0, 0), (0, 1)) else 'k' if (i + j) % 3 == 0 and (i in (0, 3) or j in (0, 5)) else 'y', True, lambda q: .7 + .5 * abs(math.sin(q)), False, T3, 1)
    # Bizans kilisesi: tek nefli, apsisi doğuda, mozaik taban
    cx, cz = X + 6.4, Z - 2; B.push(yercer(cx, cz, -pi / 2, y)); f = 3.2   # yerel -z doğu
    for a, b, h, s in (((-f, -5), (-f, 5), 1.5, 3), ((f, 5), (f, -5), 2.3, 4), ((-f, 5.6), (-.8, 5.6), 1.3, 5), ((.8, 5.6), (f, 5.6), 1.0, 6)): yduv(B, *(((b, a)) if a[1] == b[1] and False else (a, b)), h, .6, [], T2, None, 0, s, .8, T3, T2)
    for i in range(12):
        a, b = pi * i / 12, pi * (i + 1) / 12; q = lambda t: (2.3 * cos(t), -5 - 2.3 * math.sin(t)); M, L = cerceve(q(b), q(a)); H = 1.4 + .4 * round(2 * math.sin(i * .7) ** 2); B.push(M); B.box(T2, (L / 2, H / 2 - .3, .3), (L + .16, H + .6, .6)); B.pop()
    yatay(B, 'cini-mozaik' if False else MD, [(-f, -5), (f, -5), (f, 5.5), (-f, 5.5)], .03); yatay(B, boya('#c9a27a', 'cini-mozaik'), [(-2.2, -4), (2.2, -4), (2.2, 3.4), (-2.2, 3.4)], .045); [kolon(B, MM[0], s * 2.5, q, .03, 2.8, .16, 'korint', True, kir=hh) for s, q, hh in ((-1, 2, .8), (1, 2, 1.7), (-1, -1.6, 1.2), (1, -1.6, .5))]; B.box(MM[1], (0, .5, -5.4), (1.1, .9, .6)); B.pop()
    levha(B, X - 2, Z + 9.0, .2, y, 'TAVŞAN ADASI|kutsal alan ve kilise'); bank(B, -100, .5, -1.2, z1(-100, .5)); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > .5 and max(abs(a - X + 6) - 5.5, abs(b - Z + 2) - 7) > 0 and max(abs(a - cx) - 8, abs(b - cz) - 4.6) > 0 else None)(X + q.uniform(-20, 20), Z + q.uniform(-14, 16)), 40, 5, (T3, MM[0], TS), .32)
    for i in range(150):
        t = r.uniform(0, 6.283); q = r.uniform(.9, 1.14); x, z = IX + IA * q * cos(t), IZ + IB * q * math.sin(t)
        if float(yk_(np.array(x), np.array(z))) < 2.0: continue
        s = r.uniform(.6, 2.2); yy = z1(x, z); yy > -2 and kayac(B, 'kayalik' if i % 3 else boya('#b9ab8e', 'kayalik'), x, yy - .15 * s, z, s, s * r.uniform(.45, .8), i, 8)
    # tavşanlar
    for i, (dx, dz) in enumerate(((3, 12.6), (4.6, 13.4), (-15, 3), (-13.6, 4.8), (12.4, 6), (0, 6.6))): x, z = X + dx, Z + dz; yy = z1(x, z); m = boya(('#8f7a62', '#a8937a', '#6f6156')[i % 3], 'siva'); B.push(yercer(x, z, i * 1.7, yy - .035)); heykel(B, m, [((-.12, .13, 0), (.04, .13, 0), .11, .085), ((.12, .23, 0), (.17, .23, 0), .06, .04), ((.1, .28, .025), (.05, .42, .04), .022, .014), ((.1, .28, -.025), (.05, .42, -.04), .022, .014), ((.1, .1, .04), (.12, .02, .04), .03, .025), ((.1, .1, -.04), (.12, .02, -.04), .03, .025), ((-.1, .06, .06), (-.02, .03, .07), .05, .03), ((-.1, .06, -.06), (-.02, .03, -.07), .05, .03), ((-.24, .15, 0), (-.25, .16, 0), .035, .03)], .018, .03); B.pop()
    # batık liman: kule temeli, duvarlar, sütunlar (su altında ve yüzeyde)
    for a, b, h, s in (((-118, -30), (-96, -34), .3, 1), ((-96, -34), (-70, -36), -.2, 2), ((-62, -34), (-44, -30), .1, 3)): iritas(B, TL[s % 3], a, b, 2.0 + h, 1.8, s, -1.9, 2, 1.8)
    B.push(yercer(-122, -29, .2, 0)); [B.box(TL[(i + k) % 3], (-2.6 + 1.75 * i, -1.6 + .9 * k, s * 2.6), (1.7, .88, 1.2)) for k in range(3 if True else 0) for i in range(4) for s in (-1, 1) if (i + k + s) % 5]; [B.box(TL[(i + k + 1) % 3], (s * 2.9, -1.6 + .9 * k, -1.2 + 1.7 * i), (1.2, .88, 1.6)) for k in range(3) for i in range(2) for s in (-1, 1)]; B.pop(); return B
def kara():
    B = Builder(); r = random.Random(8)
    # Roma hamamı kalıntısı
    cx, cz = 38, -32; B.push(yercer(cx, cz, .15, z1(cx, cz) - .1)); [yduv(B, a, b, h, 1.0, O, boya('#b0705a', 'tugla') if i % 3 == 1 else T2, None, 0, i + 3, 1.9, T3, T2, dip=2) for i, (a, b, h, O) in enumerate((((-9, 6), (9, 6), 4.2, [(5, 1.8, 2.8, 0, 0, 'kemer'), (13, 1.8, 2.8, 0, 0, 'kemer')]), ((9, 5), (9, -5), 5.6, [(5, 2.2, 3.4, 0, 0, 'kemer')]), ((9, -6), (-9, -6), 5.0, [(4.5, 1.6, 3.2, 0, 1.4, 'kemer'), (13.5, 1.6, 3.2, 0, 1.4, 'kemer')]), ((-9, -5), (-9, 5), 3.4, []), ((0, -5), (0, 5), 3.8, [(5, 1.6, 2.6, 0, 0, 'kemer')])))]
    yatay(B, MD, [(.2, -5), (8.6, -5), (8.6, 5), (.2, 5)], .16); [B.cyl(boya('#b0705a', 'tugla'), (-8 + .95 * i, .34, -4.4 + .95 * j), .13, .7, 10) for i in range(8) for j in range(10) if (i * 7 + j * 3) % 5]; [B.box(TS, (-8 + 1.9 * i, .73, -4.0 + .95 * j), (1.86, .1, 1.86)) for i, j in ((0, 0), (1, 0), (0, 2), (3, 7), (3, 5))]; B.pop(); levha(B, 27, -25, -1.3, z1(27, -25), 'HAMAM|Roma dönemi')
    # mandalina bahçesi: taş duvar, kuyu, çardak (ağaçlar serp'te; meyveler burada)
    G = [(44, -10), (64, -2), (58, 22), (40, 18)]; [parapet(B, a, b, z1(*a), z1(*b), .5, .6, T2) for a, b in ((G[1], G[0]), (G[2], (62.6, 3.8)), (G[0], (42.6, .8)), ((41.4, 8.6), G[3]))]
    for q in range(46): i, j = divmod(q, 6)
    B.cyl(T2, (51, z1(51, 4) + .3, 4), .95, 1.0, 20); B.cyl('koyu', (51, z1(51, 4) + .805, 4), .68, .01, 20); [B.box('ahsap', (51 + s * .9, z1(51, 4) + 1.2, 4), (.12, 2.2, .12)) for s in (-1, 1)]; B.cyl('ahsap', (51, z1(51, 4) + 2.2, 4), .09, 2.0, 10, (0, 0, pi / 2)); cardak(B, 47.5, 13.6, .6, z1(47.5, 13.6) + .3); [(B.push(yercer(54 + .7 * i, 8.8 + .5 * (i % 2), .3 * i, z1(54, 9))), [B.box('eski-ahsap', c, s) for c, s in (((0, .04, 0), (.6, .06, .4)), ((0, .17, .2), (.6, .24, .03)), ((0, .17, -.2), (.6, .24, .03)), ((.3, .17, 0), (.03, .24, .4)), ((-.3, .17, 0), (.03, .24, .4)))], [B.lathe(boya('#e0801f', 'siva'), [(0, -.05), (.04, -.035), (.055, 0), (.04, .035), (0, .045)], (-.22 + .11 * (k % 5), .2 + .06 * (k // 15), -.13 + .13 * (k % 15 // 5)), 8) for k in range(24)], B.pop()) for i in range(4)]
    # Kocadağ sırtı: eski sur ("Leleg duvarı") ve klasik dönem kulesi
    P_ = [(40, -88), (56, -94), (72, -99), (88, -99), (102, -95)]; [iritas(B, TL[i % 3], a, b, 2.3 - .2 * i, 2.0, 11 + i, z1, 3, 1.7, .5) for i, (a, b) in enumerate(zip(P_, P_[1:]))]; tx, tz = 84, -97; B.push(yercer(tx, tz, .1, z1(tx, tz) - .3)); [yduv(B, a, b, h, 1.0, O, T3, None, 0, 60 + i, 1.7, T3, T2, dip=6) for i, (a, b, h, O) in enumerate((((-3.4, 3.4), (3.4, 3.4), 3.6, [(3.4, 1.2, 2.3, 0, 0, 'duz')]), ((3.4, 2.4), (3.4, -2.4), 4.6, []), ((3.4, -3.4), (-3.4, -3.4), 5.0, []), ((-3.4, -2.4), (-3.4, 2.4), 4.0, [])))]; B.pop(); levha(B, 74.5, -88.6, -.3, z1(74.5, -88.6), 'KOCADAĞ|eski sur'); bank(B, 92, -85, 2.6, z1(92, -85))
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > .8 and math.hypot(a - cx, b - cz) > 12 else None)(q.uniform(24, 66), q.uniform(-60, -20)), 46, 5, (T3, MM[0], TS), .38); return B
def uzak():
    U = Builder(); suduzlem(U, 0.0); r = random.Random(3); K = []
    for i in range(900):
        if len(K) > 110: break
        x, z = 84 + abs(r.gauss(0, 1)) * 170, r.uniform(-60, 300); y = z1(x, z)
        if any(math.hypot(x - a, z - b) < 17 for a, b in K) or y < 1.5: continue
        K.append((x, z)); kupev(U, x, z, -pi / 2 + r.uniform(-.3, .3), y, r.uniform(8, 13), r.uniform(7, 10), r.choice((1, 1, 2, 2)), r, 'beyaz')
    for x, z, a, h in ((-1900, 700, 620, 210), (-2300, -900, 760, 260), (-1500, 1900, 500, 150)):   # açıktaki adalar
        for i in range(24):
            for j in range(4):
                q = lambda i, j: (x + a * (1 - j / 4) * cos(i / 24 * 2 * pi) * (1 + .16 * math.sin(i / 24 * 6 * pi)), -1 + h * (j / 4) ** .8 * (1 + .12 * math.sin(i / 24 * 4 * pi + 1)) if j < 4 else h, z + a * .5 * (1 - j / 4) * math.sin(i / 24 * 2 * pi)); U.face(boya('#8a9a86', 'siva'), [q(i, j), q((i + 1) % 24, j), q((i + 1) % 24, j + 1), q(i, j + 1)], out=V(x, -200, z), smooth=True)
    return U
def model(): return {'koy': koy(), 'ada': ada(), 'yolu': yolu(), 'kara': kara(), 'uzak-koy': uzak()}
def serp(r):
    L = []; EV = ((17, 42), (24, 18), (18, 3), (17, -27), (18, -40), (36, 44), (34, 6))
    def ok(x, z): return float(yk_(np.array(x), np.array(z))) > .7 and x - float(kiyi(np.array(z))) > 9 and all(math.hypot(x - a, z - b) > 6.6 for a, b in EV) and max(abs(x - 38) - 11, abs(z + 32) - 8) > 0 and math.hypot(x - 84, z + 97) > 6
    for i in range(5):
        for j in range(5): u, v = (i + .5) / 5, (j + .5) / 5; x = 44 + 19 * u - 5 * v + .4 * (j % 2); z = -9 + 8 * u + 26 * v; (math.hypot(x - 51, z - 4) > 2.4 and math.hypot(x - 47.5, z - 13.6) > 2.6 and math.hypot(x - 55, z - 9) > 2 and float(yk_(np.array(x), np.array(z))) > .4) and L.append((12, x, z, r.uniform(2.9, 3.6), 1.1))
    for _ in range(3600): x, z = r.uniform(4, 108), r.uniform(-104, 48); ok(x, z) and L.append((r.choice(('ot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    for _ in range(1100):
        x, z = IX + r.uniform(-32, 32), IZ + r.uniform(-24, 24); e = math.hypot((x - IX) / IA, (z - IZ) / IB); (e < .9 and float(yk_(np.array(x), np.array(z))) > .5 and max(abs(x - IX + 6) - 5, abs(z - IZ + 2) - 6.6) > 0 and max(abs(x - IX - 6.4) - 7.6, abs(z - IZ + 2) - 4) > 0) and L.append((r.choice(('kuruot', 'ot', 'cicek', 'kuruot')), x, z, r.uniform(.2, .5), .95))
    for x, z, k, h in ((-104, 14, 12, 3.4), (-70, 20, 7, 2), (-96, -8, 12, 3), (-72, -6, 7, 2.2), (9, 22, 14, 6), (10, -20, 14, 5.5), (12, 11, 12, 5), (30, 28, 10, 7), (26, -8, 12, 6), (11, -32, 9, 5)): L.append((k, x, z, h, .95))
    for _ in range(1300):
        x, z = r.uniform(20, 420), r.uniform(-330, 330)
        if not ok(x, z) or (40 < x < 66 and -12 < z < 24) or (x < 70 and r.random() < .6): continue
        L.append((r.choice((12, 8, 12, 7, 11, 10, 12)), x, z, r.uniform(3.4, 8.5), .95))
    return L
DURAK = [('koy', 6.4, z1(6.4, 21), 21), ('kralyolu', -14, YK, 5.4), ('kutsal', -84, 9.6, 14.6), ('kilise', -84.5, 9.6, 6), ('batik', -102, z1(-102, -2.5), -2.5), ('hamam', 28.4, z1(28.4, -20), -20), ('bahce', 60.5, z1(60.5, 6), 6), ('sur', 80, z1(80, -90), -90)]
