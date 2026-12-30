"""St. Pierre (Aziz Petrus) Kilisesi, Antakya: Haç Dağı eteğinde mağara kilise, 1863 cephesi, iki kemerli ön bölüm, sunak, su, kaçış tüneli ve Haron kabartması.
Kaynak: docs/YENILEME-AKDENIZ.md. Mağara 13 m derin, 9,5 m geniş, 7 m yüksek (yayınlardan). Haron kabartmasının uzaklığı kısaltıldı; teras, yol, kaya biçimi ve kent temsilîdir. Cephe burada +z'ye bakar."""
from akd_kit import *
from oyma_kit import galeri, odac, kure, yumin, izgara, yuzey, taban
YASAK = {'koyu', 'su', 'cam'}; TS = boya('#f0e6d0', 'kesme'); TK = boya('#e2d5b8', 'kirectasi'); KX = boya('#c9a78a', 'kayalik'); KI = boya('#d2b48e', 'kayalik'); DK = boya('#dcd2be', 'doseme'); BY = boya('#efe8d8', 'mermer'); MO = boya('#cbb79a', 'moloz'); FR = boya('#d8bfa4', 'siva')
gy.TILE['img:mozaik'] = 1.0; gy.MATS['img:mozaik'] = ('#bfae98', .9, 0)
BAS = (-30, -9.6, 49, -.62); ADIM = .22; TAVAN = 300; EGIM = .7
YK = [([(-46, 56, -11.6), (-28, 47, -9.0), (-8, 39, -6.4), (12, 32, -3.4), (17, 24, -1.2), (12, 17, 0)], 3.2), ([(13, 9, 0), (26, 8, 1.4), (40, 6, 4.0), (55, 2.5, 6.4)], 2.8)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK]; EG, yk_ = yolag(YOL); TER = [(-16, -3), (16, -3), (17, 18), (-15, 18)]
SINIR = [(-52, 62), (-52, 52), (-20, 36), (-17, 20), (-17, 2), (-14, -16), (14, -16), (16, 1), (48, -3), (62, -5), (62, 8), (40, 13), (24, 14), (24, 30), (14, 40), (-26, 56), (-40, 64)]
CP = [(-70, -16), (-40, -8), (-22, -3.4), (-9, -.95), (9, -.95), (24, -2.4), (38, -5), (50, -7), (58, -7), (72, -9), (96, -20)]   # uçurum çizgisi, dışı +z
ISIK = {'kilise': (4096, 40), 'magara': (4096, 48), 'cephe': (4096, 26), 'yar': (4096, 20), 'teras': (4096, 24), 'uzak': (1024, 8)}
GUNES = ((-.45, .62, .64), 3.1, (1, .95, .86)); LAMBA = [(0, 5.6, -7.4, 210, (1, .82, .58), .3), (-2.8, 4.6, -11.0, 120, (1, .8, .55), .25), (2.9, 4.6, -11.0, 120, (1, .8, .55), .25), (0, 3.6, -2.5, 60, (1, .84, .62), .2), (-6.6, 1.6, -8.9, 26, (1, .74, .46), .1)]
gy.TILE[KI] = 1.0   # oyun kaya UV'sini metre bekler
_yuz = yuzey
def yuzey(B, *a, **k):
    """oyma_kit.yuzey + kaya dokusunun izdüşüm eksenini çevredeki yüzlerin ortalamasından seçer; doku parça parça kırılmaz"""
    n0 = len(B.f); r_ = _yuz(B, *a, **k); G = {}; L = []
    for i in range(n0, len(B.f)):
        if B.m[i] != KI: continue
        P = np.array([B.v[q] for q in B.f[i]], float); n = np.abs(sum(np.cross(p - P[0], q - P[0]) for p, q in zip(P[1:], P[2:]))); h = tuple(np.floor(P.mean(0) / .8).astype(int)); L.append((i, P, n / max(n.max(), 1e-9), h)); G[h] = G.get(h, 0) + n
    O = {h: sum(G.get((h[0] + x, h[1] + y, h[2] + z), 0) * (1 if x == y == z == 0 else .6) for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1)) for h in G}
    for i, P, n, h in L:
        e = int(np.argmax(O[h])); e = e if n[e] > .3 else int(np.argmax(n)); u, w = [(2, 1), (0, 2), (0, 1)][e]; B.uv[i] = [(p[u], p[w]) for p in P]
    return r_
def yolk(x, z, K=None):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in K or YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
_X, _Z = np.array(CP, float).T; _S = np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(CP, float), axis=0).T))]
def ucy(x): return 17 + 4.5 * fgur(x * .05, 0 * x, 0, 3) + 5 * yumusak((x - 20) / 40)      # uçurumun üst kotu
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .06, z * .06, 0, 4); zc = np.interp(x, _X, _Z); d = zc - z; r = np.hypot(x, z)
    on = -.30 * np.clip(z - 16, 0, 88) - .06 * np.clip(z - 104, 0, 120) + .13 * np.clip(x - 14, 0, 90) * yumusak((40 - z) / 30) - .1 * np.clip(-x - 14, 0, 60) + 1.0 * g * yumusak((np.abs(z - 8) - 9) / 10)
    dag = ucy(x) - 1.6 + .62 * np.clip(d - 8, 0, 260) + .25 * np.clip(d - 268, 0, 500) + yumusak((d - 9) / 14) * (4.5 * fgur(x * .035, z * .035, 0, 7) + 2 * fgur(x * .12, z * .12, 0, 8)); k = yumusak((d - 2.6) / 1.4); h = on * (1 - k) + dag * k
    a, y = yolk(x, z); w = yumusak(1 - a / 4) * (d < .4); h = h * (1 - w) + y * w; w = yumusak(1 - cokuz(x, z, TER) / 2.5) * (d < 2.4); h = h * (1 - w) - .02 * w
    return h + yumusak((z - 900) / 1800) * 330 * np.maximum(.25 + fgur(x * .0011, z * .0011, 0, 21), 0)
z1 = sf(zemin); renk = akrenk(yk_, None, .45, ot=('#97955a', '#bda768'), tas='#c2a78c', uz=('#8a9460', 240, 460), kayak=(.86, .12)); ARAZI = dict(cx=4, cz=8, yari=88, R=3400, n=400, mal='cim', isik=110)
def araziKes(x, z): return (np.abs(x) < 8.4) & (z < -1.0) & (z > -15.8)
def alan(X, Y, Z):
    """mağara boşluğu (F < 0): ana oda, sunak nişi, kuzeybatıda kaçış tüneli"""
    F = yumin([odac(X, Y, Z, 0, -8.6, 9.3, 10.0, 6.9, 2.3), galeri(X, Y, Z, [(-3.6, -8.6), (-7.2, -9.0), (-10.4, -11.0), (-12.6, -14.2)], 1.15, 1.95)], .45); F = F + yumusak((Y - .4) / 1.2) * (.34 * fgur(X * .5, Z * .5 + Y * .7, 0, 5) + .10 * fgur(X * 1.9, Z * 1.9 + Y * 1.5, 0, 6)); return np.minimum(F, np.maximum(np.maximum(np.abs(X) - .55, np.abs(Z + 13.4) - .75), np.where(Y > 2.7, np.hypot(X, Y - 2.7) - .55, 1.45 - Y)))
def magara():
    B = Builder(); res = .23; lo = (-13.4, -.3, -14.9); X, Y, Z = izgara(lo, (5.9, 7.7, -5.0), res); F = alan(X, Y, Z); yuzey(B, KI, F, lo, res); taban(B, boya('#cdbda2', 'tas'), np.minimum.reduce(F[:, 1:4], axis=1), lo[0], lo[2], res, 0, .3)
    # sunak: iki basamak, taş masa, arkada nişte küçük heykel, solda taş koltuk
    B.box(TK, (0, .09, -11.6), (4.4, .18, 3.2)); B.box(TK, (0, .26, -11.9), (3.4, .18, 2.5)); y = .35; B.box(BY, (0, y + .46, -11.7), (1.5, .92, .62)); B.box(BY, (0, y + .97, -11.7), (2.1, .12, .95)); B.box(BY, (0, y + .5, -11.36), (.5, .5, .06)); [B.box(TK, p, s) for p, s in (((0, y + .5, -11.32), (.07, .36, .03)), ((0, y + .56, -11.32), (.24, .07, .03)))]
    B.push(tr(0, 1.45, -13.4)); B.box(TK, (0, .06, .1), (1.0, .12, .7)); heykel(B, BY, [((0, .15, 0), (0, .62, 0), .15, .12), ((0, .62, 0), (0, .82, 0), .13, .09), ((0, .95, .01), (0, 1.02, .01), .068, .065), ((0, .88, .05), (0, .84, .06), .045, .03), ((-.12, .78, 0), (-.17, .6, .07), .045, .038), ((-.17, .6, .07), (-.06, .56, .15), .038, .03), ((.12, .78, 0), (.18, .62, .05), .045, .038), ((.18, .62, .05), (.12, .74, .16), .038, .03)] + [((q, .1, .08), (q * .8, .6, .1), .03, .025) for q in (-.1, -.03, .05, .11)], .022, .03, .004, 3); B.pop()
    B.push(yercer(-1.95, -12.35, .35, .35)); B.box(TK, (0, .22, 0), (.95, .44, .7)); B.box(TK, (0, .82, -.3), (.95, .8, .16)); [B.box(TK, (s * .42, .55, .02), (.14, .3, .6)) for s in (-1, 1)]; B.pop()
    # sağda kayadan sızan suyun toplandığı küçük tekne
    B.box(TK, (3.3, .3, -11.6), (1.3, .6, .9)); B.box('su', (3.3, .605, -11.6), (1.06, .02, .66)); [B.box(TK, p, s) for p, s in (((3.3, .64, -11.21), (1.3, .1, .12)), ((3.3, .64, -11.99), (1.3, .1, .12)), ((2.71, .64, -11.6), (.12, .1, .66)), ((3.89, .64, -11.6), (.12, .1, .66)))]
    # zemin mozaiği parçaları
    r = random.Random(5)
    for cx, cz, R, u0 in ((-2.6, -7.0, 1.25, .1), (.7, -8.2, 1.5, .35), (2.9, -6.9, .9, .6), (-1.2, -9.4, .8, .2)):
        P = [(cx + R * r.uniform(.72, 1.05) * cos(a), cz + R * r.uniform(.6, .85) * math.sin(a)) for a in np.linspace(0, 2 * pi, 17)[:-1]]
        for a, b in zip(P, P[1:] + P[:1]): T = ((cx, cz), a, b); B.face('img:mozaik', [(p, .014, q) for p, q in T], [(u0 + (p - cx) / 5, .5 + (q - cz) / 4) for p, q in T], toward=V(cx, 99, cz))
    # sunağın sağında duvar resmi izi: kaya yüzünü izleyen ince sıva
    N, Rn = 48, 9; tt = np.linspace(0, 2 * pi, N + 1); ks = np.linspace(0, 1, Rn + 1); kn = .8 + .42 * fgur(np.cos(tt) * 1.6, np.sin(tt) * 1.6, 0, 9) + .16 * fgur(np.cos(tt) * 5, np.sin(tt) * 5, 0, 4)
    ZZ, YY = -9.9 + np.outer(ks, kn * np.cos(tt)) * 1.05, 2.3 + np.outer(ks, kn * np.sin(tt)) * .8; xs = np.linspace(2.5, 6.2, 200); A = alan(xs[:, None, None] + 0 * YY[None], YY[None] + 0 * xs[:, None, None], ZZ[None] + 0 * xs[:, None, None]); XX = xs[np.argmax(A > 0, 0)] - .05
    for i in range(Rn):
        for j in range(N):
            C = ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)) if i else ((0, 0), (1, j + 1), (1, j)); B.face('fresk-aziz' if i < Rn - 2 else FR, [(XX[c], YY[c], ZZ[c]) for c in C], [((ZZ[c] + 11) / 2.4, (YY[c] - 1.4) / 1.8) for c in C], toward=V(0, 2, -10), smooth=True)
    # tünel ağzındaki alçak parmaklık (içeri dar bir baş kısmı açık)
    for i in range(7): B.cyl('demir', (-10.9 + .12 * i, .95, -11.0 - .14 * i), .018, 1.9, 6)
    for s in (-1, 1): B.cyl(BY, (s * 1.5, .98, -10.55), .035, 1.6, 10); B.lathe('isik-sari', [(0, 0), (.05, .03), (.04, .12), (0, .16)], (s * 1.5, 1.78, -10.55), 8)
    for k in range(3): bank(B, -1.9, -7.4 + 1.25 * k - .4, 0, 0, 1.9); bank(B, 1.9, -7.4 + 1.25 * k - .4, 0, 0, 1.9)
    return B
def yildiz(B, cx, cy, R, z, t=.14):
    """Delikli yıldız pencere: ortada yuvarlak, çevresinde halka halka küçük delikler"""
    q = .036; n = int(2 * R / q); f = lambda x, y: (math.hypot(x, y) < R * .15 or any(math.hypot(x - R * rr * cos(a), y - R * rr * math.sin(a)) < d for rr, d, k, o in ((.42, R * .105, 8, 0), (.72, R * .125, 8, pi / 8), (.80, R * .07, 8, 0)) for a in [2 * pi * i / k + o for i in range(k)]))
    for j in range(n):
        y = cy - R + j * q; x0 = None; D = [f(-R + (i + .5) * q, -R + (j + .5) * q) for i in range(n)] + [True]
        for i, d in enumerate(D):
            if not d and x0 is None: x0 = i
            if d and x0 is not None: a, b = cx - R + x0 * q, cx - R + i * q; B.box(TK, ((a + b) / 2, y + q / 2, z), (b - a, q, t)); x0 = None
def kilise():
    """1863 cephesinin arkası: üç gözlü ön bölüm, iki ayak, mağaraya açılan kemerler"""
    B = Builder(); W = 4.75; zc = -4.75; h = 7.7
    for s in (-1, 1): M, L = cerceve(*(((-W, -.9), (-W, zc - .3)) if s < 0 else ((W, zc - .3), (W, -.9)))); B.push(M); duvar(B, TS, L, -.2, 3.42, []); B.pop()
    for x0, x1 in ((-W, -1.9), (-1.2, 1.2), (1.9, W)):
        tonoz(B, TS, x0, x1, zc + .34, -.9, 3.4, 'kemer', 16); w = (x1 - x0) / 2; c = (x0 + x1) / 2
        o = dict(x0=x0 + .02, x1=x1 - .02, y0=0, y1=3.38, b='kemer'); B.push(tr(0, 0, zc + .35)); duvar(B, TS, x1 - x0, 3.3, 5.6, [o], x0=x0, z=0); soge(B, TK, o, .7, esik=False); B.pop()
        B.push(tr(0, 0, zc - .35) @ ry(pi)); duvar(B, TS, x1 - x0, 3.3, h, [dict(o, x0=-o['x1'], x1=-o['x0'])], x0=-x1); B.pop()
    for s in (-1, 1):
        B.box(TS, (s * 1.55, 1.7, zc), (.7, 3.4, .7)); B.box(TK, (s * 1.55, .12, zc), (.84, .24, .84)); B.box(TK, (s * 1.55, 3.34, zc), (.86, .14, .86)); B.box(TS, (s * 1.55, 5.5, zc - .33), (.7, h - 3.4, .04)); B.box(TS, (s * 1.55, 3.92, -2.66), (.68, 1.0, 3.5))
        B.box(TS, (s * 1.55, 1.7, -1.05), (.62, 3.4, .3)); B.box(TS, (s * (W + .35), 5.5, zc - .33), (.8, h + 1, .06))
    yatay(B, boya('#cdbda2', 'tas'), [(-W, zc - .6), (W, zc - .6), (W, .02), (-W, .02)], .006); B.lathe('isik-sari', [(0, 0), (.13, .05), (.15, .16), (0, .2)], (0, 3.9, -2.5), 10); B.tube('demir', [(0, 4.1, -2.5), (0, 4.6, -2.5)], .012, 4); levha(B, 4.1, -1.7, -1.2, 0); return B
def cephe():
    B = Builder(); W, H = 12.6, 8.5; x0 = -W / 2; KP_ = dict(x0=-.8, x1=.8, y0=0, y1=2.3, b='kemer'); O = [KP_] + [dict(x0=c - .5, x1=c + .5, y0=3.45, y1=4.45) for c in (-3.3, 0, 3.3)]; NS = [dict(x0=c - .8, x1=c + .8, y0=.5, y1=2.2, b='kemer', kor=.22) for c in (-3.3, 3.3)]
    f = lambda x: H - .9 + .9 * (1 - abs(2 * (x + 0) / W)) if False else H; B.push(tr(x0, 0, 0)); K = lambda o: dict(o, x0=o['x0'] - x0, x1=o['x1'] - x0); nisduv(B, TS, W, -1, H, .9, [K(o) for o in O + NS], icm=TS, som=TK, ustm=TK); B.pop()
    for c in (-3.3, 0, 3.3): yildiz(B, c, 3.95, .5, -.42); [B.box(TK, (c + a, 3.95 + b, .04), s) for a, b, s in ((0, .6, (1.4, .16, .12)), (0, -.6, (1.4, .16, .12)), (-.6, 0, (.16, 1.04, .12)), (.6, 0, (.16, 1.04, .12)))]
    [soveler(B, TK, o, .26, .08, 0, alt=False) for o in [KP_] + NS]; B.box(TK, (0, 3.42 - .28, .05), (.5, .3, .2))
    for x in (-6.0, -1.66, 1.66, 6.0): B.box(TS, (x, 3.5, .14), (.5, 7.6, .28)); B.box(TK, (x, .3, .17), (.62, .6, .36)); B.box(TK, (x, 7.2, .17), (.62, .2, .36))
    B.box(TK, (0, 5.5, .08), (W, .2, .2)); B.box(TK, (0, 7.5, .16), (W + .2, .3, .4)); B.box(TK, (0, 8.55, -.4), (W + .3, .22, 1.3)); [B.box(TK, (-6.1 + i * .61, 7.27, .12), (.24, .2, .26)) for i in range(21)]
    B.box(TK, (0, 8.95, -.4), (1.1, .6, .7)); B.box(TK, (0, 9.8, -.4), (.18, 1.2, .18)); B.box(TK, (0, 9.98, -.4), (.72, .18, .18)); B.box(DK, (0, -.09, .9), (3.4, .2, 1.8))
    # açık kapı kanatları
    for s in (-1, 1): B.push(tr(s * .8, 0, -.86) @ ry(s * -1.45)); B.box('koyuahsap', (-s * .38, 1.15, 0), (.74, 2.24, .06)); B.pop()
    # girişin solunda revaktan kalanlar
    for z in (1.6, 4.4): B.box(MO, (-8.2, 1.2, z), (.8, 2.8, .8)); B.box(TK, (-8.2, 2.66, z), (.94, .16, .94))
    B.push(tr(-8.2, 0, 0) @ ry(pi / 2)); kemer(B, TS, -4.0, -2.0, 2.7, 2.72, .7, 0, 'kemer', .35, TK, ayak=False); B.pop(); B.box(MO, (-8.2, .8, 7.2), (.8, 2.0, .8)); [B.cyl(TK, (x, .32, z), .3, .7, 16) for x, z in ((-10.6, 2.2), (-10.6, 5.0))]
    return B
HR = boya('#bda88b', 'siva'); HO = boya('#d8c4a8', 'kaya')
def haron(B):
    """Haron (Kharonion): kayaya oyulmuş, yarım kalmış örtülü dev büst; omzunda küçük bir figür"""
    s = 1.0; heykel(B, HR, [((0, 2.5, -.15), (0, 3.15, -.05), .66, .62), ((0, 3.3, -.2), (0, 3.55, -.25), .72, .6), ((0, 1.5, -.35), (0, 2.1, -.25), .5, .44), ((-1.35, .75, -.5), (-.35, 1.55, -.45), .6, .55), ((1.35, .75, -.5), (.35, 1.55, -.45), .6, .55), ((-1.75, .25, -.62), (1.75, .25, -.62), 1.0, 1.0), ((-1.5, 1.0, -.6), (1.5, 1.0, -.6), .72, .72), ((-.68, 3.1, -.3), (-.95, 1.5, -.45), .3, .36), ((.68, 3.1, -.3), (.95, 1.5, -.45), .3, .36), ((0, 3.06, .56), (0, 2.68, .78), .09, .16), ((-.42, 3.16, .5), (.42, 3.16, .5), .12, .12), ((-.2, 2.42, .56), (.2, 2.42, .56), .085, .085), ((0, 2.12, .3), (0, 2.18, .32), .2, .2), ((1.32, 1.3, .0), (1.32, 1.85, .02), .19, .15), ((1.32, 2.06, .03), (1.32, 2.12, .03), .13, .12)], .06, .08, .03, 6)
def yar_():
    B = Builder(); hs = lambda s: float(ucy(np.interp(s, _S, _X))) + .4; M2 = yercer(54, -7.0, 0, 6.6)
    yar(B, KX, CP, 0, hs, 7, amp=.85, egim=.075, ad=1.05, tepe=15, tabaka=.4, sutun=.55, ak=2.2, dip=1.5, delik=[(yercer(0, -.95, 0, -1), 11.8, 9.2), (M2, 5.2, 4.8)])
    B.push(M2); n = 14; gx = lambda x, y: -.5 + .16 * float(gur(x * .8, y * .8, 0, 4)); E = lambda i, j: (-2.6 + 5.2 * i / n, 4.8 * j / n)
    for i in range(n):
        for j in range(n): P = [E(*c) for c in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]; B.face(HO, [(x, y, gx(x, y) * min(1, 3.2 * min(x + 2.6, 2.6 - x, 4.8 - y) / 2.6 + (0 if y < 4.79 else 0)) if y > 0 or True else 0) for x, y in P], P, toward=V(0, 2, 99), smooth=True)
    haron(B); B.pop()
    r = random.Random(3)
    for i in range(46):
        x = r.uniform(-60, 90); zc = float(np.interp(x, _X, _Z)); z = zc + r.uniform(.6, 3.4); s = r.uniform(.3, 1.2)
        if abs(x) < 15 or abs(x - 54) < 5 or float(yk_(np.array(x), np.array(z))) < 1.3: continue
        kayac(B, KX, x, z1(x, z) - s * .3, z, s, s * .8, i, 9)
    # kayadaki küçük mezar oyukları
    return B
def teras():
    B = Builder(); yatay(B, DK, [(-7, 0.0), (7, 0.0), (7, 9.5), (-7, 9.5)], .012); yatay(B, boya('#cfc3ab', 'arnavut'), [(-7, 9.5), (13.6, 9.5), (13.6, 17.4), (-7, 17.4)], .012)
    P = [(-15, 17.9), (9.8, 17.9)]; [B.box(TS, ((a + b) / 2, .1, 17.9), (b - a, 1.7, .5)) for a, b in ((-15.2, -5), (-5, 3), (3, 9.6))]; B.box(TK, (-2.8, .99, 17.9), (25, .12, .64)); B.box(TS, (-15.2, .1, 8.6), (.5, 1.7, 18.6)); B.box(TK, (-15.2, .99, 8.6), (.64, .12, 18.7))
    for x, z, w in ((-12.2, 5.4, .15), (-12.4, 9.0, -.1), (-9.4, 12.6, 1.4), (9.6, 4.2, 1.5)): lahit(B, x, z, w, z1(x, z), 1.9, TK, True)
    for x, z, w in ((-4.6, 16.4, pi), (3.4, 16.4, pi), (8.6, 12.6, -pi / 2)): bank(B, x, z, w, .01)
    levha(B, 4.4, 5.2, -.35, .01); levha(B, 58.6, 3.4, -.5, z1(58.6, 3.4)); levha(B, -31.5, 45.6, .1, z1(-31.5, 45.6))
    for P, w in YK: yolser(B, z1, np.array(egri([(x, z) for x, z, y in P], 6), float), w - .5, boya('#cfc3ab', 'arnavut'), .05, 2)
    Q = [(-45.4, 59), (-27, 49.6), (-7, 41.6), (13.6, 34.4), (19.6, 24.6)]
    for a, b in zip(Q, Q[1:]): korkuluk(B, [(p[0], z1(*p) - .05, p[1]) for p in [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 5)]], 1.0, 2.0)
    Q = [(15.6, 11.2), (26.4, 10.4), (40.6, 8.6), (56, 5.6)]
    for a, b in zip(Q, Q[1:]): korkuluk(B, [(p[0], z1(*p) - .05, p[1]) for p in [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 4)]], 1.0, 2.0)
    return B
def uzak():
    U = Builder()
    def yer_(r):
        while 1:
            x, z = r.uniform(-620, 620), r.uniform(118, 760)
            if abs(z - 330 - 40 * math.sin(x / 160)) > 26: return x, z
    kent(U, 260, 8, yer_, zemin, (1, 4), .55); X = np.linspace(-1500, 1500, 61)
    for a, b in zip(X, X[1:]):
        f = lambda x: 330 + 40 * math.sin(x / 160); P = [(a, f(a) + 13), (b, f(b) + 13), (b, f(b) - 13), (a, f(a) - 13)]; y = max(z1(*p) for p in P); U.face('su', [(p, max(z1(p, q), y - .5) + .5, q) for p, q in P], toward=V(a, 9999, f(a)))
    return U
def model(): return {'magara': magara(), 'kilise': kilise(), 'cephe': cephe(), 'yar': yar_(), 'teras': teras(), 'uzak': uzak()}
def serp(r):
    L = []; bos = lambda x, z, m=.5: float(yk_(np.array(x), np.array(z))) > m and float(np.interp(x, _X, _Z)) - z < -1.2 and not (-7.4 < x < 14 and -1 < z < 18.4)
    for _ in range(7000): x, z = r.uniform(-60, 74), r.uniform(-8, 66); bos(x, z) and L.append((r.choice(('ot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.18, .5), r.uniform(.9, 1.1)))
    for _ in range(190): x, z = r.uniform(-60, 80), r.uniform(0, 78); bos(x, z, 2.4) and not (-16 < x < 16 and z < 19) and L.append((r.choice((7, 15, 7, 11)), x, z, r.uniform(.8, 2.2), 1))
    for x, z, k, h in ((-12.6, 14.6, 14, 8), (-13.4, 2.6, 14, 7), (11.6, 2.6, 11, 4.6), (-10, 15.6, 11, 4.4), (22, 14.6, 10, 8), (-22, 24, 14, 9), (-36, 38, 10, 9), (0, 44, 10, 10), (26, 36, 10, 9), (32, 13, 11, 5), (44, 14, 10, 8), (-52, 44, 10, 9), (66, 6, 11, 5), (-28, 12, 11, 5), (-24, 58, 10, 10)): L.append((k, x, z, h, 1))
    for _ in range(420): x, z = r.uniform(-150, 170), r.uniform(-170, -26); L.append((r.choice((7, 15, 10, 11, 7, 10)), x, z, r.uniform(1.5, 5), .95))
    for _ in range(420): x, z = r.uniform(-600, 600), r.uniform(84, 760); abs(z - 330 - 40 * math.sin(x / 160)) > 18 and L.append((r.choice((5, 4, 8, 9, 14, 13)), x, z, r.uniform(5, 11), .9))
    return L
DURAK = [('yol', -8, None, 39), ('teras', 2, None, 12), ('cephe', 0, None, 4.6), ('kemer', 0, 0, -2.6), ('mozaik', .2, 0, -9.6), ('sunak', 2.2, .1, -10.4), ('tunel', -4.2, 0, -8.5), ('haron', 53, None, 3)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
