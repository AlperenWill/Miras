"""Kültepe – Kaniş/Karum: tüccar mahallesinin taş temelleri, canlandırılmış bir tüccar evi, kazı çukuru ve höyükteki Warşama Sarayı.
Saray gerçekte yaklaşık 100 × 110 m; burada 62 × 56 m'ye küçültüldü. Ev ve oda planları temsilîdir, höyük ile aşağı kentin arası kısaltıldı."""
from yer_kit import *
gy.TILE['img:tablet'] = 1.0; gy.MATS['img:tablet'] = ('#a5805c', .95, 0); gy.MATS['saz'] = ('#94804f', 1, 0); W_ = (1, .8, .56)
SINIR = [(-46, 52), (46, 52), (46, -30), (42, -132), (-42, -132), (-46, -30)]; ISIK = {'karum': (2560, 40), 'ev': (2048, 40), 'saray': (2304, 40)}; GUNES = ((.55, .62, .5), 3.2, (1, .92, .8)); YASAK = {'koyu'}; TAVAN = 260
HY = (0, -92); PY_ = 11.0; CUK = (-34, 6, -21, 20, 1.7)   # höyük merkezi, üst düzlük kotu; kazı çukuru x0 z0 x1 z1 derinlik
_yk = lambda x, z: np.hypot((x - HY[0]) / 1.12, z - HY[1])
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = _yk(x, z); h = PY_ * yumusak((70 - d) / 30) + .35 * fgur(x * .05, z * .05, 0, 3) * yumusak((d - 40) / 6) * yumusak((np.maximum(np.abs(x) - 26, np.abs(z - 12) - 26)) / 5)
    x0, z0, x1, z1_, dr = CUK; e = np.minimum(np.minimum(x - x0, x1 - x), np.minimum(z - z0, z1_ - z)); h = h - dr * yumusak((e + .25) / .5) * np.where(x > x1 - 5.2, np.clip((x1 - .2 - x) / 4.8, 0, 1) * ((z > 11) & (z < 13.6)) + ((z <= 11) | (z >= 13.6)), 1); uz = np.hypot(x, z)
    er = np.hypot(x + 1500, (z + 1650) * .95); h = h + 430 * np.exp(-(er / 330) ** 1.25) + 60 * np.exp(-((np.hypot(x + 1050, z + 1750)) / 190) ** 2); return h + 26 * yumusak((uz - 700) / 900) * (.5 + .5 * fgur(x * .003, z * .003, 0, 4))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
YOL = [([(3, 48), (2.4, 40), (0, 32), (0, 20), (0, 4), (0, -14)], 2.6), ([(0, -14), (6, -22), (9, -32), (3, -40), (-6, -46), (-4, -54), (0, -60), (0, -64)], 2.0)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .03, z * .03, 0, 1); g = karis(linr('#8d8a4b'), linr('#aaa06c'), n); ic = (np.abs(x) < 27) & (z > -15) & (z < 29); g = karis(g, linr('#a3937a'), np.where(ic, .9, 0)); g = karis(g, linr('#a3937a'), yumusak((38 - np.maximum(np.abs(x), np.abs(z - HY[1]) * 1.1)) / 5) * .85 * (z < -50)); x0, z0, x1, z1_, _ = CUK; g = karis(g, linr('#8d7a62'), ((x > x0) & (x < x1) & (z > z0) & (z < z1_)) * .9)
    t = yumusak(.5 + 3 * gur(np.floor(x / 34) * 3.7, np.floor(z / 22) * 5.1, 0, 2)) * (np.hypot(x, z + 40) > 130) * (np.hypot(x, z) < 700); g = karis(g, linr('#bcab6c'), t * .7); g = karis(g, linr('#9a8f7c'), yumusak((y - 60) / 60) * .7); return karis(g, linr('#f2f4f6'), yumusak((y - 215 + 40 * n) / 40))
ARAZI = dict(cx=0, cz=-30, yari=110, R=3200, n=280, mal='toprak', isik=90)
def temel(B, x0, z0, x1, z1_, h=.55, w=.62, tohum=0, kerpic=.35, yf=None):
    """Kazıda açılmış taş temel; üstünde yer yer kerpiç duvar kalıntısı"""
    r = random.Random(tohum); L = math.hypot(x1 - x0, z1_ - z0)
    if L < .3: return
    n = max(1, round(L / 1.15)); a = math.atan2(-(z1_ - z0), x1 - x0); yf = yf or z1
    for i in range(n):
        t = (i + .5) / n; x, z = x0 + (x1 - x0) * t, z0 + (z1_ - z0) * t; H = h * r.uniform(.72, 1.18); y = yf(x, z); B.box('moloz', (x, y + H / 2 - .2, z), (L / n + .012, H + .4, w * r.uniform(.92, 1.08)), (0, a + r.uniform(-.02, .02), 0))
        if r.random() < kerpic: k = r.uniform(.18, .62); B.box('kerpic', (x, y + H + k / 2 - .02, z), (L / n + .01, k, w * .8), (0, a, 0))
def cizgi(B, a, b, kapi, **k):
    """a→b duvar; kapi: [(başlangıçtan uzaklık, genişlik)]"""
    L = math.dist(a, b); q = 0; P = lambda s: (a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L); th = k.pop('tohum', 0)
    for i, (s, w) in enumerate(sorted(kapi) + [(L + 1, 2)]): e = min(L, s - w / 2); e - q > .3 and temel(B, *P(q), *P(e), tohum=th * 31 + i, **k); q = s + w / 2
def evplan(B, x0, z0, x1, z1_, yon, tohum):
    """Karum evi temeli: dikdörtgen, içi iki üç odaya bölünmüş; yon: kapı duvarı ('w'/'e')"""
    r = random.Random(tohum); zm = z0 + (z1_ - z0) * r.uniform(.42, .58); xm = x0 + (x1 - x0) * r.uniform(.42, .6); kz = r.uniform(.25, .75) * (zm - z0); W, D = x1 - x0, z1_ - z0
    cizgi(B, (x0, z0), (x1, z0), [], tohum=tohum); cizgi(B, (x0, z1_), (x1, z1_), [], tohum=tohum + 1); cizgi(B, (x0, z0), (x0, z1_), [(kz, 1.15)] if yon == 'w' else [], tohum=tohum + 2); cizgi(B, (x1, z0), (x1, z1_), [(kz, 1.15)] if yon == 'e' else [], tohum=tohum + 3)
    cizgi(B, (x0, zm), (x1, zm), [(W * r.uniform(.2, .4), 1.05), (W * r.uniform(.65, .82), 1.0)], tohum=tohum + 4, w=.5); cizgi(B, (xm, zm), (xm, z1_), [(D * .24, .95)] if r.random() < .6 else [], tohum=tohum + 5, w=.5)
    ic = [(x0 + .9, z0 + .9), (x1 - .9, z0 + .9), (x0 + .9, z1_ - .9), (x1 - .9, z1_ - .9)]; r.shuffle(ic); y = lambda p: z1(*p) - .05
    p = ic[0]; [kup(B, p[0] + .55 * (i % 2), p[1] + .5 * (i // 2), y(p), r.uniform(.5, .85), .25) for i in range(r.choice((2, 3)))]; p = ic[1]; B.lathe('tugla', [(.55, 0), (.55, .22), (.42, .24), (.36, .06), (0, .06)], (p[0], y(p), p[1]), 16); p = ic[2]; B.box('kesme', (p[0], y(p) + .2, p[1]), (.7, .4, .5), (0, r.random(), 0))
# ------------------------------------------------------------ canlandırılmış tüccar evi: x 9..18, z -2..10; kapı batıda, sokağa
EX0, EX1, EZ0, EZ1, EH = 4.2, 15.0, -3.0, 9.0, 2.75; ED = .55
def tablet(B, x, y, z, w=.07, h=.09, d=.025, rot=(0, 0, 0), zarf=False): B.box('seramik' if zarf else 'krem' if False else boya('#b08a63', 'seramik'), (x, y, z), (w, h, d), rot)
def evyap(B, I):
    K = 'kerpic'; ym = 3.4; xm = 10.2; o = lambda c, w=1.0, y=0., h=2.0: dict(x0=c - w / 2, x1=c + w / 2, y0=y, y1=y + h); H = EH + .3; W, D = EX1 - EX0, EZ1 - EZ0; kz = 6.2                                     # ym: ara duvar z; kz: sokak kapısı z
    dis = {'s': ((EX0, EZ1), (EX1, EZ1), [o(2.2, .5, 1.75, .4), o(8.6, .5, 1.75, .4)]), 'e': ((EX1, EZ1), (EX1, EZ0), [o(3.0, .5, 1.75, .4)]), 'n': ((EX1, EZ0), (EX0, EZ0), [o(2.4, .4, 1.8, .35)]), 'w': ((EX0, EZ0), (EX0, EZ1), [o(kz - EZ0, 1.15, 0, 2.05), o(2.4, .4, 1.8, .35)])}
    for yon, (a, b, O) in dis.items():
        M, L = cerceve(a, b); B.push(M); T_ = [p for p in O if p['y0'] < .1]; duvar(B, 'moloz', L, -.6, .75, [dict(p, y1=.75) for p in T_]); duvar(B, 'kerpic', L, .75, H + .75, [dict(p, y0=max(.75, p['y0'])) for p in O], z=-.03); [soge(B, 'kerpic', p, ED) for p in O if p['y0'] > .1]
        for p in O:
            if p['y0'] > .1: B.box('eski-ahsap', ((p['x0'] + p['x1']) / 2, p['y1'] + .05, -.1), (.8, .1, .3)); [B.box('eski-ahsap', (p['x0'] + .12 + i * .13, (p['y0'] + p['y1']) / 2, -.2), (.035, .4, .035)) for i in range(3)]
        for p in T_: soge(B, 'kerpic', p, ED, esik=False); B.box('eski-ahsap', ((p['x0'] + p['x1']) / 2, 2.12, -.1), (1.7, .16, .5)); B.box('kesme', ((p['x0'] + p['x1']) / 2, .02, -.2), (1.3, .1, .7)); B.push(tr(p['x1'], 0, -.5) @ ry(1.35)); B.box('eski-ahsap', (-.55, 1.0, 0), (1.08, 1.98, .06)); [B.box('eski-ahsap', (-.55, q, .05), (1.0, .12, .05)) for q in (.35, 1.0, 1.7)]; B.pop()
        [B.tube('eski-ahsap', [(q, H - .12, -.3), (q, H - .12, .42)], .07, 7) for q in np.arange(.7, L, 1.05)]; B.box(K, (L / 2, H + .8, -ED / 2), (L + .06, .1, ED + .06)); B.push(tr(0, 0, -ED)); B.face(K, [(ED, H, 0), (L - ED, H, 0), (L - ED, H + .76, 0), (ED, H + .76, 0)], [(0, 0), (L, 0), (L, .76), (0, .76)], toward=V(L / 2, H, -99)); B.pop(); B.pop()
    ix0, ix1, iz0, iz1 = EX0 + ED, EX1 - ED, EZ0 + ED, EZ1 - ED; mx = ix1 - 1.25                                                                     # doğu duvarı boyunca dama çıkan merdiven
    # A: ön oda (ocak, tezgâh) z>ym+; B: depo (kuzeybatı); C: arşiv (kuzeydoğu)
    s_ = .4; za, zb = ym + s_ / 2, ym - s_ / 2; ka, kb = 7.0, 13.1; w0 = lambda x0: (lambda c: c - x0)
    oda(I, ix0, ix1, za, iz1, .02, EH, 'siva', 'toprak', None, {'w': [o(iz1 - kz, 1.15, 0, 2.05)], 'n': [o(ka - ix0, 1.0, 0, 1.95), o(kb - .45 - ix0, .95, 0, 1.9)], 's': [o(ix1 - (EX0 + 2.2), .5, 1.75, .4), o(ix1 - (EX0 + 8.6), .5, 1.75, .4)]})
    oda(I, ix0, xm - .2, iz0, zb, .02, EH, 'siva', 'toprak', 'eski-ahsap', {'s': [o(xm - .2 - ka, 1.0, 0, 1.95)], 'w': [o(zb - (EZ0 + 2.4), .4, 1.8, .35)]}); oda(I, xm + .2, ix1, iz0, zb, .02, EH, 'siva', 'toprak', 'eski-ahsap', {'s': [o(ix1 - (kb - .45), .95, 0, 1.9)], 'n': [o(EX1 - 2.4 - xm - .2, .4, 1.8, .35)]})
    for c, w, h in ((ka, 1.0, 1.95), (kb - .45, .95, 1.9)): [I.face('kerpic', [(c + s * w / 2, 0, za), (c + s * w / 2, 0, zb), (c + s * w / 2, h, zb), (c + s * w / 2, h, za)], toward=V(c, 1, ym)) for s in (-1, 1)]; I.box('eski-ahsap', (c, h + .05, ym), (w + .5, .1, s_ + .04)); yatay(I, 'toprak', [(c - w / 2, zb - .05), (c + w / 2, zb - .05), (c + w / 2, za + .05), (c - w / 2, za + .05)], .03)
    sz0, sz1 = iz1 - .9, za + .7                                                                                                       # merdiven boşluğu: z sz1..sz0
    for a, b, c, d in ((ix0, mx, za, iz1), (mx, ix1, sz0, iz1), (mx, ix1, za, sz1)): I.face('eski-ahsap', [(a, EH, c), (b, EH, c), (b, EH, d), (a, EH, d)], toward=V(8, 0, 6))
    [I.tube('eski-ahsap', [(ix0, EH - .1, q), (mx if q > za else ix1, EH - .1, q)], .085, 8) for q in np.arange(iz0 + .4, iz1, .62) if abs(q - ym) > .3]; [I.lathe('eski-ahsap', [(.11, 0), (.1, EH - .15)], (q, 0, 6.2), 10) for q in (8.6,)]; I.tube('eski-ahsap', [(8.6, EH - .28, za), (8.6, EH - .28, iz1)], .11, 8)
    y9 = EH + .3; n = 17; [I.box('kerpic', ((mx + ix1) / 2, y9 * (i + 1) / n / 2, sz0 + (sz1 - sz0) * (i + .5) / n), (ix1 - mx, y9 * (i + 1) / n, abs(sz1 - sz0) / n)) for i in range(n)]
    for a, b, c, d in ((ix0, mx, iz0, iz1), (mx, ix1, sz0 + .0, iz1), (mx, ix1, iz0, sz1)): yatay(I, 'toprak', [(a, c), (b, c), (b, d), (a, d)], y9)
    I.face('kerpic', [(mx, EH, sz1), (mx, EH, sz0), (mx, y9, sz0), (mx, y9, sz1)], toward=V(99, y9, 6)); I.face('kerpic', [(mx, EH, sz0), (ix1, EH, sz0), (ix1, y9, sz0), (mx, y9, sz0)], toward=V(mx, y9, 0)); [I.box('eski-ahsap', (mx - .02, y9 + .45, q), (.07, .9, .07)) for q in np.linspace(sz1, sz0, 5)]; I.tube('eski-ahsap', [(mx - .02, y9 + .88, sz1), (mx - .02, y9 + .88, sz0)], .035, 6); I.tube('eski-ahsap', [(mx - .02, y9 + .88, sz0), (ix1, y9 + .88, sz0)], .035, 6)
    # ön oda eşyası: at nalı ocak, terazili tezgâh, dokuma balyaları
    I.lathe('tugla', [(.62, 0), (.62, .3), (.48, .32), (.42, .05), (0, .05)], (6.0, .02, 7.6), 20); I.lathe('koyu', [(.4, .06), (0, .12)], (6.0, .02, 7.6), 12); I.lathe('seramik', [(.1, .3), (.26, .42), (.28, .58), (.18, .72), (.22, .78)], (6.0, .02, 7.6), 16); [I.tube('eski-ahsap', [(6 + .3 * cos(a), .1, 7.6 + .3 * math.sin(a)), (6 - .1 * cos(a), .2, 7.6 - .1 * math.sin(a))], .035, 5) for a in (0, 2, 4)]
    I.box('eski-ahsap', (10.9, .74, 5.1), (1.9, .07, .75)); [I.box('eski-ahsap', (10.9 + a * .82, .37, 5.1 + b * .28), (.08, .74, .08)) for a in (-1, 1) for b in (-1, 1)]; I.tube('bronz', [(10.5, .78, 5.1), (10.5, 1.4, 5.1)], .018, 6); I.tube('bronz', [(10.15, 1.36, 5.1), (10.85, 1.36, 5.1)], .014, 6)
    for s, d in ((-1, .04), (1, -.02)): I.lathe('bronz', [(0, 0), (.1, .02), (.13, .05), (.1, .035), (0, .02)], (10.5 + s * .34, 1.0 + d, 5.1), 14); [I.tube('bronz', [(10.5 + s * .34 + .11 * cos(a), 1.04 + d, 5.1 + .11 * math.sin(a)), (10.5 + s * .34, 1.36, 5.1)], .004, 3) for a in (0, 2.1, 4.2)]
    [I.lathe('koyutas', [(.02, 0), (.04 + .01 * i, .02), (.03, .05), (0, .06)], (11.2 + .13 * i, .775, 5.0), 8) for i in range(4)]; [I.box('bakir', (11.35, .79 + .03 * i, 5.3), (.3, .028, .12), (0, .2 * i, 0)) for i in range(3)]
    RB = ('#8c3b2c', '#a57b34', '#4b5a48', '#d2c19a', '#6e2f3a'); [I.box(boya(RB[(i * 3 + j) % 5], 'bez'), (5.4 + i * .78, .2 + j * .36, 4.25), (.72, .34, .6), (0, .05 * (i - j), 0)) for i in range(2) for j in range(3 - i)]; [I.tube('krem', [(5.4 + i * .78, .02, 4.57), (5.4 + i * .78, .38, 4.56)], .012, 4) for i in range(2)]
    # depo: iri küpler
    r = random.Random(4); [kup(I, ix0 + .55 + .95 * i, iz0 + .55, .02, 1.25 + .15 * (i % 2), .44) for i in range(5)]; [kup(I, ix0 + .5, iz0 + 1.6 + .85 * i, .02, 1.05, .36) for i in range(3)]; [kup(I, xm - .75, iz0 + 1.7 + .7 * i, .02, .7, .26, boya('#8d4a30', 'seramik')) for i in range(3)]
    # arşiv: tablet rafları, zarflar, sandık, büyük tablet kopyası
    ax0, ax1 = xm + .2, ix1
    for j in range(4):
        y = .35 + j * .48; I.box('eski-ahsap', ((ax0 + ax1) / 2, y, iz0 + .17), (ax1 - ax0 - .1, .05, .32)); x = ax0 + .16
        while x < ax1 - .15: w = r.uniform(.05, .1); h = w * r.uniform(1.1, 1.5); tablet(I, x, y + .025 + h / 2, iz0 + .15 + r.uniform(-.04, .05), w, h, .025, (-.22, r.uniform(-.2, .2), 0)) if r.random() < .8 else I.lathe('seramik', [(.04, 0), (.08, .06), (.07, .14), (.04, .17), (0, .17)], (x, y + .025, iz0 + .16), 8); x += w + r.uniform(.02, .07)
    [I.box('eski-ahsap', (q, .95, iz0 + .3), (.07, 1.9, .06)) for q in (ax0 + .05, (ax0 + ax1) / 2, ax1 - .05)]; I.box('eski-ahsap', (ax0 + .5, .24, .0), (.6, .46, .9)); [tablet(I, ax0 + .34 + .13 * (i % 3), .5 + .015 * (i // 3), -.3 + .15 * (i // 3), .1, .025, .12, (0, r.uniform(-.4, .4), 0)) for i in range(12)]
    I.push(tr(ax1 - .07, 1.35, .9) @ ry(-pi / 2)); I.box(boya('#a37d5a', 'seramik'), (0, 0, 0), (.86, 1.08, .1)); I.face('img:tablet', [(-.4, -.5, .055), (.4, -.5, .055), (.4, .5, .055), (-.4, .5, .055)], [(.001, .001), (.999, .001), (.999, .999), (.001, .999)], toward=V(0, 0, 9)); I.pop(); I.box('kesme', (ax1 - .16, .4, .9), (.3, .8, 1.0))
    I.box('eski-ahsap', (ax1 - 2.0, .45, 1.6), (1.0, .06, .55)); [I.box('eski-ahsap', (ax1 - 2.0 + s * .42, .22, 1.6), (.07, .44, .45)) for s in (-1, 1)]; I.box(boya('#a37d5a', 'seramik'), (ax1 - 2.1, .5, 1.6), (.13, .035, .17), (0, .3, 0)); I.tube('saz', [(ax1 - 1.9, .49, 1.5), (ax1 - 1.72, .5, 1.66)], .008, 4); [I.lathe('seramik', [(.05, 0), (.07, .03), (.03, .05), (0, .03)], (q, .02, z), 8) for q, z in ()]
    # dam: hasır, testi, kurutulan tahıl
    yd = y9 + .01; yatay(I, 'kilim', [(5.6, 5.0), (8.0, 5.0), (8.0, 7.2), (5.6, 7.2)], yd); [kup(I, 5.3 + .6 * i, -1.9, y9, .6, .24) for i in range(3)]; I.lathe('sari', [(.7, 0), (.5, .12), (0, .2)], (9.2, y9, .4), 14); [I.tube('eski-ahsap', [(a, y9, b), (a, y9 + 2.0, b)], .05, 6) for a in (5.4, 8.6) for b in (4.8, 7.8)]; [I.box('saz', (5.3 + i * .17, y9 + 2.05 + .02 * (i % 2), 6.3), (.17, .05, 3.5)) for i in range(20)]
LAMBA = [(8.4, 2.1, 6.4, 95, W_, .15), (7.0, 2.0, .6, 70, W_, .15), (12.4, 2.0, .6, 85, W_, .15)]
def cukur(B):
    x0, z0, x1, z1_, dr = CUK; R = [('#7a5b3e', 0, .45), ('#57402e', .45, .62), ('#9a7a55', .62, 1.05), ('#3d322a', 1.05, 1.14), ('#8a6a48', 1.14, 1.75)]
    for a, b in (((x1, z0), (x0, z0)), ((x0, z0), (x0, z1_)), ((x0, z1_), (x1, z1_)), ((x1, z1_), (x1, 13.6)), ((x1, 11), (x1, z0))):
        M, L = cerceve(b, a); B.push(M); n = max(2, int(L / 1.2)); r = random.Random(int(L * 7))
        for i in range(n):
            for c, p, q in R: f = lambda x, t: .05 * math.sin(x * 1.3 + t * 9) * (t > 0) * (t < dr); u, v = L * i / n, L * (i + 1) / n; B.face(boya(c, 'toprak'), [(u, .06 - q - f(u, q), .02), (v, .06 - q - f(v, q), .02), (v, .06 - p - f(v, p), .02), (u, .06 - p - f(u, p), .02)], [(u, -q), (v, -q), (v, -p), (u, -p)], toward=V((u + v) / 2, -1, 99))
        for _ in range(int(L * 3)): u, v = r.uniform(.2, L - .2), -r.uniform(.25, 1.6); B.box(r.choice(('kesme', 'seramik', 'koyutas')), (u, v, .03), (r.uniform(.05, .18), r.uniform(.03, .09), .05), (0, 0, r.uniform(-.3, .3)))
        B.pop()
    yt = -dr + .0; yy = lambda a, b: z1(a, b); [cizgi(B, a, b, k, tohum=70 + i, yf=lambda *_: -dr) for i, (a, b, k) in enumerate((((-33, 9), (-27.5, 9), [(3, 1)]), ((-30, 9.3), (-30, 15), [(3.6, 1)]), ((-33, 15), (-27, 15), [])))]; [kup(B, -32 + .6 * i, 10.2, -dr, .7, .25) for i in range(2)]; B.lathe('seramik', [(.2, 0), (.3, .15), (.22, .3)], (-28.6, -dr - .06, 12.6), 14, (1.1, .4, 0))
    [B.lathe('bez', [(0, 0), (.3, .02), (.34, .12), (.26, .24), (0, .26)], (-33.4 + .62 * i, .02, 20.7 + .1 * (i % 2)), 8) for i in range(8)]; B.box('demir', (-20.3, .3, 16.4), (.9, .4, .6)); B.lathe('koyu', [(.2, 0), (.2, .08), (0, .08)], (-20.3, .2, 15.7), 12, (0, 0, pi / 2)); [B.tube('eski-ahsap', [(-20.3 + s * .3, .3, 16.6), (-20.3 + s * .3, .45, 17.7)], .025, 5) for s in (-1, 1)]
    for a, b in (((x0 - .8, z0 - .8), (x1 + .8, z0 - .8)), ((x0 - .8, z0 - .8), (x0 - .8, z1_ + .8)), ((x1 + .8, z0 - .8), (x1 + .8, 10.6)), ((x1 + .8, 14.0), (x1 + .8, z1_ + 1.4)), ((x0 - .8, z1_ + 1.6), (x1 + .8, z1_ + 1.6))):
        L = math.dist(a, b); n = max(1, int(L / 2.2)); P = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]; [B.tube('eski-ahsap', [(x, z1(x, z) - .1, z), (x, z1(x, z) + .95, z)], .035, 6) for x, z in P]; [B.tube('krem', [(p[0], z1(*p) + q, p[1]), ((p[0] + s[0]) / 2, z1(*p) + q - .06, (p[1] + s[1]) / 2), (s[0], z1(*s) + q, s[1])], .012, 4) for p, s in zip(P, P[1:]) for q in (.5, .88)]
def saray(B):
    cx, cz = HY; W, D = 31, 28; e = 7.2; y = PY_; yf = lambda *_: y; k = dict(yf=yf, w=1.0, h=.85, kerpic=.55); [cizgi(B, (cx - W, cz + s * D), (cx + W, cz + s * D), [(W, 3.0)] if s > 0 else [], tohum=200 + s, **k) for s in (-1, 1)]; [cizgi(B, (cx + s * W, cz - D), (cx + s * W, cz + D), [], tohum=204 + s, **k) for s in (-1, 1)]
    k = dict(yf=yf, w=.8, h=.7, kerpic=.45)                                                       # avlu çevresinde iki sıra oda
    for s in (-1, 1): cizgi(B, (cx - W + e, cz + s * (D - e)), (cx + W - e, cz + s * (D - e)), [(W - e, 3.0)] if s > 0 else [(5, 1.3), (17, 1.3), (30, 1.3), (42, 1.3)], tohum=210 + s, **k); cizgi(B, (cx + s * (W - e), cz - D + e), (cx + s * (W - e), cz + D - e), [(4, 1.3), (13, 1.3), (24, 1.3), (36, 1.3)], tohum=214 + s, **k)
    k = dict(yf=yf, w=.62, h=.6, kerpic=.35)
    for s in (-1, 1):
        for i, x in enumerate(np.linspace(-W + e, W - e, 9)):
            if s > 0 and abs(x) < 1: continue
            cizgi(B, (cx + x, cz + s * (D - e)), (cx + x, cz + s * D), [(3.0 + (i % 2), 1.2)] if i % 3 or s > 0 and abs(x) < 7 else [], tohum=220 + i + 20 * s, **k)
        for i, z in enumerate(np.linspace(-D + e, D - e, 7)): cizgi(B, (cx + s * (W - e), cz + z), (cx + s * W, cz + z), [(3.0 + (i % 2), 1.2)] if i % 3 else [], tohum=260 + i + 20 * s, **k)
    r = random.Random(9); [B.box('kesme', (cx + a, y + .05, cz + b), (.9, .3, .9), (0, r.random(), 0)) for a in (-8, 0, 8) for b in (-9, 9)]; yatay(B, 'arnavut', [(cx - 2, cz + 4), (cx + 2, cz + 4), (cx + 2, cz + D + 2), (cx - 2, cz + D + 2)], y + .02)
    for _ in range(26): a, b = r.uniform(-W + 1.4, W - 1.4), r.choice((-1, 1)) * r.uniform(D - e + 1.2, D - 1.2); kup(B, cx + a, cz + b, y - .1, r.uniform(.5, .9), .28)
    B.box('eski-ahsap', (cx + 12, y + .5, cz + 3), (2.0, .1, .9)); [B.box('eski-ahsap', (cx + 12 + s * .85, y + .2, cz + 3), (.12, .52, .8)) for s in (-1, 1)]; levha(B, cx + 3.4, cz + D + 3.4, .1, z1(cx + 3.4, cz + D + 3.4), 'WARŞAMA SARAYI|M.Ö. 19.–18. yüzyıl'); yb = z1(cx - 33.6, cz + 6); bank(B, cx - 5, cz + D + 4, 0, z1(cx - 5, cz + D + 4))
def model():
    A, I, C, U = Builder(), Builder(), Builder(), Builder(); r = random.Random(3); evyap(I, I); cukur(A); saray(C)
    for i, (p, w) in enumerate(EG): yolser(A if i == 0 else C, z1, p, w, 'arnavut' if i == 0 else boya('#b59a74', 'kum'), .04 + .012 * i, 3)
    sk = -12.6                                                                                                  # sokaklar: x=0 (ana), x=-12.6, z=12
    for i, P in enumerate((((-13.7, 29), (-11.5, 29), (-11.5, -14), (-13.7, -14)), ((-11.5, 10.6), (-1.3, 10.6), (-1.3, 12.8), (-11.5, 12.8)), ((1.3, 10.6), (26, 10.6), (26, 12.8), (1.3, 12.8)), ((16.4, 10.6), (18.4, 10.6), (18.4, -14), (16.4, -14)))): yatay(A, 'arnavut', P, .034 + .006 * i)
    EVL = [(-10.6, -13.4, -2.2, -4.2, 'e'), (-10.6, -3.4, -2.2, 9.8, 'e'), (-10.6, 13.6, -2.2, 20.6, 'e'), (-10.6, 21.4, -2.2, 28, 'w'), (2.2, 13.6, 12.6, 20.8, 'w'), (2.2, 21.6, 10.4, 28, 'w'), (13.4, 13.6, 25, 22, 'e'), (11.4, 22.8, 25, 28.4, 'e'), (2.2, -13.6, 15.2, -5.2, 'w'), (19.4, -13.4, 26, -3.4, 'w'), (19.4, -2.6, 26, 9.6, 'w'), (-19.8, -13, -14.6, 4, 'e'), (-19.0, 22.6, -14.6, 28.4, 'e')]
    [evplan(A, *q, 11 * i + 5) for i, q in enumerate(EVL)]; [A.box('kesme', (x + r.uniform(-.1, .1), .02, z), (.5, .09, .34), (0, r.random(), 0)) for x in (-1.45, 1.45) for z in np.arange(-13, 30, .62)]
    levha(A, 3.4, 33.4, -.2, z1(3.4, 33.4), 'KÜLTEPE|KANİŞ – KARUM'); levha(A, -19.2, 9.4, -pi / 2 + .3, z1(-19.2, 9.4), 'KAZI KATLARI'); [bank(A, x, z, q, z1(x, z)) for x, z, q in ((-5, 34, .2), (8, -18.5, 0), (24, 32, .6))]
    # kervan yükü: balya ve küfeler
    for i in range(5): A.box(boya(('#8c3b2c', '#a57b34', '#4b5a48', '#d2c19a')[i % 4], 'bez'), (2.6 + .8 * (i % 3), .24 + .42 * (i // 3), 10.0), (.74, .42, .5), (0, .1 * i, 0))
    f = lambda q: (lambda x, z: None if math.hypot(x, z + 40) < 190 else (x, z))(q.uniform(120, 620), q.uniform(-260, 380)); kent(U, 70, 6, f, zemin, (1, 2), 0); return {'karum': A, 'ev': I, 'saray': C, 'uzak-koy': U}
def serp(r):
    L = []
    for i in range(46): x = -190 + i * 7.5; L.append((r.choice((8, 9, 9)), x, 120 + 12 * math.sin(x * .02) + r.uniform(-2, 2), r.uniform(9, 14), 1))
    for _ in range(140):
        x, z = r.uniform(-500, 600), r.uniform(-420, 420)
        if math.hypot(x, z + 40) < 130: continue
        L.append((r.choice((4, 5, 8, 9, 11, 12, 15)), x, z, r.uniform(4, 9), r.uniform(.85, 1)))
    for _ in range(3600):
        x, z = r.uniform(-60, 60), r.uniform(-132, 54); d = float(_yk(np.array(x), np.array(z)))
        if yolu(np.array(x), np.array(z)) < .4 or (abs(x) < 27 and -14 < z < 29 and r.random() < .93) or (abs(x) < 33 and abs(z - HY[1]) < 30 and r.random() < .85) or (CUK[0] - 1 < x < CUK[2] + 1 and CUK[1] - 1 < z < CUK[3] + 1): continue
        L.append((r.choice(('ot', 'kuruot', 'kuruot', 'cicek', 'egrelti' if False else 'kuruot')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.08)))
    for _ in range(50): x, z = r.uniform(-60, 60), r.uniform(-130, 54); (abs(x) > 34) and L.append((15, x, z, r.uniform(.7, 1.6), 1))
    return L
BAS = (3, 0, 46, .06); BAS = (3, z1(3, 46), 46, .06)
DURAK = [('karum', 0, z1(0, 24), 24), ('ev', 6.4, .02, 6.2), ('arsiv', 12.3, .02, .9), ('dam', 7, EH + .3, 3), ('kazi', -24, z1(-24, 12.4), 12.4), ('hoyuk', 0, z1(0, -58.5), -58.5), ('saray', -15, PY_, -74)]
