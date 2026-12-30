"""Tepebağ (Adana, Seyhan): kıyıdaki sıra konaklar, Taşköprü, kabaltılı dar sokak, avlulu ev, çıkmaz sokak ve höyükteki kazı açmaları.
Kaynak: docs/YENILEME-AKDENIZ.md. Yapıların düzeni temsilîdir: ölçülü plan değil, fotoğraflardaki ve yayınlardaki ev tipleri. x doğu (nehir), kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su', 'cam'}; TS = boya('#dccfb4', 'kesme'); TG_ = boya('#d9b8a4', 'tugla'); KR = boya('#e9d5c4', 'kiremit'); DK = boya('#d6cdbd', 'doseme'); ARN = boya('#c9c4ba', 'arnavut'); BYZ, KRM, MAV, YSL, SAR, PEM = (boya(c) for c in ('#f4efe2', '#efe2c4', '#b9c9d6', '#a9cdb4', '#ecc977', '#e6b7a0'))
SZ, SW = -4.2, 3.8   # kabaltılı sokağın ekseni ve genişliği
HY = 8.6             # höyük düzlüğü
AC_ = [(-44, 33, 7, 7, 3.7), (-33, 40, 6, 6, 2.5), (-22, 32, 6, 6, 1.5)]   # kazı açmaları: x, z, en, boy, derinlik
AV = (-12.6, 1.6, -1.7, 13.0, 2.12)   # avlu: x0, x1, z0, z1, kot
BAS = (24, .1, 44, 0)
SINIR = [(84, 56), (84, 66), (30, 66), (30, 74), (15, 74), (15, 52), (-8, 54), (-56, 54), (-56, 20), (-40, 8), (-40, -56), (-24, -56), (-24, -12), (14, -12), (14, -48), (31, -48), (31, 56)]
YK = [([(16, SZ, .1), (13, SZ, .1), (-29, SZ, 4.1)], SW), ([(-32, SZ, 4.3), (-32, -54, 5.2)], 4.4), ([(-32, SZ, 4.3), (-32, 8, 5.8), (-32, 24, HY)], 3.6)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK]; EG, yk_ = yolag(YOL)
ISIK = {'kiyi': (4096, 26), 'konaklar': (4096, 24), 'sokak': (4096, 28), 'avlu': (4096, 34), 'cikmaz': (4096, 24), 'hoyuk': (3072, 28), 'kopru': (4096, 16), 'uzakkent': (1024, 4)}; GUNES = ((.62, .6, .5), 3.1, (1, .955, .86)); LAMBA = [(-16.5, 5.6, SZ, 60, (1, .78, .5), .25), (-5.5, 4.9, 10, 45, (1, .8, .55), .25)]; TAVAN = 60; ADIM = .2
def yolk(x, z):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
yy = lambda x: float(np.interp(x, [-29, 13], [4.1, .1]))   # sokağın kotu
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = .22 * fgur(x * .08, z * .08, 0, 1)
    t = yumusak((8 - x) / 42); s = yumusak(1 - (np.hypot(np.maximum(np.abs(x + 34) - 24, 0), np.maximum(np.abs(z - 24) - 34, 0))) / 60); h = HY * t * s * (.55 + .45 * yumusak((z + 6) / 26)); h = h + g * yumusak((4 - x) / 10)
    w = yumusak((np.minimum(np.minimum(x + 54, -13 - x), np.minimum(z - 23, 52 - z)) + 4) / 4); h = h * (1 - w) + HY * w
    h = np.where(x > 2.6, np.minimum(h, .02), h); d, k = yolk(x, z); w = yumusak(1 - d / np.where(x > 1, .9, 4)); h = h * (1 - w) + (k - .03) * w
    e = np.maximum(np.maximum(AV[0] - x, x - AV[1]), np.maximum(AV[2] - z, z - AV[3])); w = yumusak(1 - np.maximum(e, 0) / 1.2); h = h * (1 - w) + (AV[4] - .12) * w
    n = yumusak((x - 33.2) / 1.6) * yumusak((222 - x) / 6); h = h * (1 - n) - 7 * n
    return h + yumusak((np.hypot(x, z) - 700) / 1500) * 60 * (.5 + fgur(x * .0012, z * .0012, 0, 21))
z1 = sf(zemin); renk = akrenk(yk_, None, .4, ot=('#7d8f4c', '#a7a564'), tas='#b5a98f', uz=('#8a9a5c', 240, 460), kayak=(.7, .1)); ARAZI = dict(cx=-6, cz=6, yari=100, R=2600, n=380, mal='cim', isik=100)
def araziKes(x, z): return np.any([(np.abs(x - a) < w / 2 + .5) & (np.abs(z - b) < d / 2 + .5) for a, b, w, d, _ in AC_], axis=0)
def lamba_(B, x, z, y=0): B.cyl('demir', (x, y + 1.9, z), .05, 3.8, 8); B.cyl('demir', (x, y + .2, z), .11, .4, 10); B.lathe('isik-sari', [(0, 0), (.12, .04), (.17, .3), (0, .32)], (x, y + 3.8, z), 8); B.lathe('demir', [(.2, .3), (.04, .5), (0, .52)], (x, y + 3.8, z), 8)
def kiyi():
    B = Builder(); r = random.Random(2); yatay(B, ARN, [(14.1, -54), (30.6, -54), (30.6, 78), (14.1, 78)], .08); [B.box(TS, (x, .1, 12), (.3, .2, 132)) for x in (17.4, 25.4)]
    for z0, z1_ in ((-54, 54.9), (65.1, 78)): L = z1_ - z0; m = (z0 + z1_) / 2; B.box(TS, (32.4, -3.4, m), (1.5, 7.6, L)); B.box(DK, (31.4, .1, m), (1.7, .2, L)); n = round(L / 2); [B.box('demir', (32.1, .95, z0 + .1 + (L - .2) * i / n), (.07, 1.1, .07)) for i in range(n + 1)]; [B.box('demir', (32.1, y, m), (.05, .05, L - .1)) for y in (.6, 1.0, 1.48)]
    for z in range(-46, 54, 14): lamba_(B, 30.2, z, .1); bank(B, 29.4, z + 6, -pi / 2, .1)
    for z in range(-39, 50, 14): B.lathe(TS, [(.95, 0), (1, .5), (.85, .52), (.82, .4), (0, .4)], (16.2, .1, z), 14)
    levha(B, 27.6, 46.5, .4, .1); levha(B, 17.6, 33, pi / 2 + .3, .1); B.face('su', [(33, -4, -420), (228, -4, -420), (228, -4, 420), (33, -4, 420)], toward=V(100, 999, 0)); return B
def konaklar():
    """Sıra Konaklar: nehre bakan bitişik cepheler"""
    B = Builder(); W = '#4a3626'
    L = [(-12.55, 11.2, 2, KRM, [(-4.6, -1.2, .9), (1.2, 4.6, .9)], 'moloz'), (-24.0, 11.4, 3, BYZ, [(-2.2, 2.2, 1.0)], TS), (-35.6, 11.4, 2, SAR, [(-4.9, .4, .8)], 'moloz'), (-46.6, 10.2, 2, MAV, [(-1.8, 1.8, .9)], 'moloz'),
         (4.25, 11.4, 3, BYZ, [(-5.0, -1.6, .9), (1.6, 5.0, .9)], TS), (16.0, 11.6, 2, MAV, [(-3.4, 3.4, .8)], 'moloz'), (27.6, 11.2, 3, KRM, [(-2.0, 2.0, 1.1)], TS), (38.9, 11.0, 2, PEM, [(-4.8, -1.0, .8), (1.0, 4.8, .8)], 'moloz')]
    for i, (z, w, k, m, c, a) in enumerate(L): konak(B, 8.4, z, pi / 2, w, 10.8, k, 3.05, .1, a, m, c, (), boya(W, 'ahsap'), i + 1, 1.4, 1.7, .8, sagir='ew' if i not in (0, 4) else ('w' if i == 0 else 'e'), kh0=3.3)
    return B
def sduv(B, xa, xb, z, yon, kapi_x=None, h=3.3, tam=False):
    """Sokak duvarı: altı kesme taş, üstü tuğla, kiremit harpuşta; kemerli kapı. yon: +1 → yüzü +z'ye"""
    y = yy(min(xa, xb)); a, b = ((xa, z), (xb, z)) if yon > 0 else ((xb, z), (xa, z)); M, L = cerceve(a, b, y); B.push(M); c = None if kapi_x is None else (kapi_x - xa if yon > 0 else xb - kapi_x); dy = 0 if c is None else yy(kapi_x) - y; O = [] if c is None else [dict(x0=c - .72, x1=c + .72, y0=dy + .02, y1=dy + 1.75, b='kemer')]
    nisduv(B, TS, L, -1.8, 2.1, .5, [dict(o, y1=min(o['y1'], 1.35)) for o in O], TS, TS, TS, adim=2); B.box(TG_, (L / 2, 2.1 + (h - 2.1) / 2, -.25), (L, h - 2.1, .5)); B.box('eski-ahsap', (L / 2, 2.14, .0), (L, .09, .06)); B.box(KR, (L / 2, h + .06, -.25), (L + .02, .12, .74)); [B.box(TG_, (L / 2, h - .1 - .09 * i, .03 + .025 * (2 - i)), (L, .08, .1)) for i in range(2)]
    if O and not tam: soveler(B, TK_, dict(O[0], y1=min(O[0]['y1'], 1.35)), .24, .06, .0, alt=False); kapi(B, dict(O[0], y1=min(O[0]['y1'], 1.35)), d=.3)
    elif O: soveler(B, TK_, dict(O[0], y1=min(O[0]['y1'], 1.35)), .24, .06, .0, alt=False)
    B.pop()
TK_ = boya('#e9dfc8', 'kesme')
def sokak():
    B = Builder(); zn, zs = SZ - SW / 2, SZ + SW / 2; yolser(B, z1, np.array([(15, SZ), (13, SZ), (-29, SZ), (-31.4, SZ)], float), SW - .1, ARN, .06, 4)
    # kapı kotu, duvar parçasının alçak ucuna göre değişir: parçalar kısa tutulur
    for a, b, k in ((-5.0, 2.9, -1.0), (-12.9, -5.0, -9)): sduv(B, a, b, zn, 1, k)
    for a, b, k in ((-6.4, 2.9, None), (-12.9, -6.4, -9.6)): sduv(B, a, b, zs, -1, k, tam=k is not None)
    for a, b, k in ((-29.4, -20.1, -24.5),): sduv(B, a, b, zn, 1, k); sduv(B, a, b, zs, -1, -26)
    # kabaltı: sokağın üstünden geçen ev
    xa, xb, y = -20, -13, yy(-20); t = y + 3.95; B.push(tr(0, 0, SZ))
    for s in (-1, 1): B.box(TS, ((xa + xb) / 2, y + .4, s * (SW / 2 + .35)), (7, 3.6, .7)); B.box(TG_, ((xa + xb) / 2, (y + 2.2 + t) / 2, s * (SW / 2 + .35)), (7, t - y - 2.2, .7))
    for x, q in ((xb, 1), (xa, -1)):
        B.push(tr(x, y, 0) @ ry(q * pi / 2)); o = dict(x0=-SW / 2 + .02, x1=SW / 2 - .02, y0=1.7, y1=1.75, b='kemer'); duvar(B, TG_, SW + 1.4, 1.7, 3.95, [o], x0=-SW / 2 - .7, z=.02, adim=1); soge(B, TK_, o, .6, .02, esik=False); soveler(B, TK_, dict(o), .34, .07, .02, alt=False); duvar(B, TG_, SW + 1.4, 1.7, 3.95, [o], x0=-SW / 2 - .7, z=-.58, arka=True, adim=1) if False else None; B.pop()
    B.push(tr(0, y, 0) @ tr((xa + xb) / 2, 0, 0) @ ry(pi / 2)); tonoz(B, TG_, -SW / 2 + .02, SW / 2 - .02, -2.9, 2.9, 1.75, 'kemer', 14); B.pop()
    B.push(tr((xa + xb) / 2, t, 0)); hx, hz, hh = 3.8, SW / 2 + .75, 2.9; Q = [((-hx, hz), (hx, hz)), ((hx, hz), (hx, -hz)), ((hx, -hz), (-hx, -hz)), ((-hx, -hz), (-hx, hz))]; CR = boya('#6d3a2c', 'ahsap'); B.face('ahsap', [(-hx, 0, -hz), (hx, 0, -hz), (hx, 0, hz), (-hx, 0, hz)], toward=V(0, -99, 0))
    for a, b in Q:
        M, L = cerceve(a, b); B.push(M); O = dizi(.4, L - .4, max(2, int(L / 1.9)), .95, .75, 1.6); duvar(B, YSL, L, 0, hh, O, adim=9); [pencere(B, o, d=.12, sove=CR, kasa=CR, w=.1) for o in O]; [B.box(CR, (L / 2, q, .03), (L + .06, .18, .1)) for q in (.02, hh - .06)]; [B.box(CR, (q, hh / 2, .03), (.17, hh, .1)) for q in (.07, L - .07)]; B.pop()
    kirma(B, -hx, hx, -hz, hz, hh, 1.2, .75); B.pop(); B.pop()
    B.box('demir', (-16.5, t - .5, SZ), (.03, .5, .03)); B.lathe('isik-sari', [(0, 0), (.1, .04), (.14, .26), (0, .3)], (-16.5, t - 1.0, SZ), 8)
    # duvarların arkasındaki evler
    konak(B, -4.6, -13.4, 0, 9.6, 8.2, 2, 2.9, yy(-9) - .1, 'moloz', KRM, [(-3.6, 3.6, .8)], (), boya('#4a3626', 'ahsap'), 21, 2.6, 1.6, .7, kapi_=False); konak(B, -25, -12.6, 0, 8.4, 7, 2, 2.9, yy(-25), 'moloz', MAV, [(-1.6, 1.6, .8)], (), boya('#4a3626', 'ahsap'), 24, 2.6, 1.6, .7, kapi_=False)
    konak(B, -23.6, 3.2, pi, 9.8, 8, 2, 2.9, yy(-25), TS, SAR, [(-3.8, -.6, .8), (.6, 3.8, .8)], (), boya('#4a3626', 'ahsap'), 23, 2.6, 1.6, .7, kapi_=False); [lamba_(B, x, z, yy(x)) for x, z in ((-22.6, zn + .3), (-3, zn + .3))]
    levha(B, 14.6, -1.6, pi / 2, .1); return B
def avlu():
    """Avlulu Adana evi: taşlık, üstte açık sofa"""
    B = Builder(); x0, x1, z0, z1_, y = AV; yatay(B, DK, [(x0 + .2, z0 - .7), (x1 + .4, z0 - .7), (x1 + .4, z1_), (x0 + .2, z1_)], y + .02); B.push(tr(0, y, 0))
    for a, b in (((x0, z1_), (x0, z0 - .1)), ((x1 + .5, z0 - .1), (x1 + .5, z1_))): M, L = cerceve(*((b, a) if a[0] < 0 else (b, a))); 
    B.box(TS, (x0 - .02, 1.4, (z0 + z1_) / 2), (.5, 3.8, z1_ - z0 + .8)); B.box(TG_, (x0 - .02, 3.6, (z0 + z1_) / 2), (.5, .6, z1_ - z0 + .8)); B.box(BYZ, (x1 + .6, 1.8, (z0 + z1_) / 2), (.4, 4.4, z1_ - z0 + .8))
    # ev: zeminde direkli taşlık, üstte sofa ve oda
    a, b, on, ar, K = x0 + .23, x1 + .4, 7.4, z1_, 3.1; m = 9.9; C = boya('#5a3d2a', 'ahsap'); B.box(BYZ, ((a + b) / 2, 3.0, ar + .15), (b - a, 6.4, .3)); X = np.linspace(a + .3, b - .3, 6)
    for x in X: B.box(TS, (x, .2, on), (.46, .4, .46)); B.box(C, (x, 1.6, on), (.22, 2.5, .22)); B.box(C, (x, 2.8, on), (.9, .16, .2)); B.box(C, (x, K + 1.45, on), (.16, 2.5, .16)); B.box(C, (x, K + 2.62, on), (.7, .13, .15))
    B.box(C, ((a + b) / 2, K - .1, on), (b - a, .24, .24)); B.box('parke', ((a + b) / 2, K + .08, (on + ar) / 2), (b - a, .12, ar - on)); [B.box(C, (x, K - .06, (on + ar) / 2 + .1), (.13, .16, ar - on - .3)) for x in np.arange(a + .5, b, .72)]; B.box(C, ((a + b) / 2, K + 2.78, on), (b - a, .18, .2))
    for h in (.42, .98): B.box(C, ((a + b) / 2, K + h, on), (b - a, .07, .08))
    [B.box(C, (x, K + .7, on), (.04, .54, .04)) for x in np.arange(a + .4, b - .2, .17)]
    M, L = cerceve((a, m), (b, m), K + .14); B.push(M); O = [dict(x0=2.2, x1=3.2, y0=.02, y1=2.1), dict(x0=9.4, x1=10.4, y0=.02, y1=2.1)] + [dict(x0=q, x1=q + .9, y0=.8, y1=2.2) for q in (.7, 4.3, 5.8, 7.5, 11.6, 12.9)]; O = [o for o in O if o['x1'] < L - .2]; duvar(B, BYZ, L, 0, 2.7, O, adim=9); [kapi(B, o, d=.2) if o['y0'] < .1 else pencere(B, o, d=.14, sove=C, kasa=C, w=.09) for o in O]; B.pop()
    B.box('kilim', ((a + b) / 2, K + .36, m - .5), (6, .42, .8)); kirma(B, a, b, on, ar + .3, K + 2.86, 1.5, .8)
    # taşlık eşyası: küpler, sedir, merdiven, kuyu, ocak
    [kup(B, x, z, 0, s) for x, z, s in ((-11.4, 12.2, 1.0), (-10.4, 12.3, .85), (-9.5, 12.4, .7))]; B.box('ahsap', (-5, .22, 12.4), (4.6, .44, .95)); B.box('kilim', (-5, .5, 12.4), (4.6, .13, .95)); [B.box(boya(q), (-7.1 + i * 1.4, .78, 12.72), (1.1, .46, .2), (-.15, 0, 0)) for i, q in enumerate(('#a8322b', '#2f6d86', '#c9762e', '#4d7a52'))]
    B.lathe('bakir', [(0, 0), (.5, .02), (.52, .06), (0, .05)], (-5, .44, 11.1), 20); B.cyl('ahsap', (-5, .22, 11.1), .24, .42, 12)
    for i in range(9): B.box(C, (1.2, .17 + .33 * i, 8.3 + i * .36), (1.2, .07, .4))
    [B.box(C, (1.2 + s * .62, 1.55, 9.85), (.07, .3, 4.5), (-.74, 0, 0)) for s in (-1, 1)]
    B.lathe(TS, [(.62, 0), (.62, .8), (.42, .8), (.42, .1), (0, .1)], (-9.6, 0, 3.6), 18); B.lathe('su', [(.41, .3), (0, .3)], (-9.6, 0, 3.6), 14); [B.box(C, (-9.6 + s * .75, 1.1, 3.6), (.1, 2.2, .1)) for s in (-1, 1)]; B.box(C, (-9.6, 2.15, 3.6), (1.8, .1, .12)); B.cyl(C, (-9.6, 1.8, 3.6), .08, 1.4, 10, rot=(0, 0, pi / 2)); B.lathe('ahsap', [(.12, 0), (.16, .28), (.14, .28), (.1, .03), (0, .03)], (-9.6, .82, 3.0), 10)
    B.lathe(TS, [(1.1, 0), (1.15, .42), (.98, .44), (.95, .3), (0, .3)], (-2.6, 0, 3.0), 16); [B.lathe(boya('#b5653f', 'seramik'), [(.12, 0), (.2, .3), (.22, .34), (.18, .34), (0, .3)], (x, 0, z), 10) for x, z in ((-11.8, .2), (-11.7, 1.0), (1.4, 1.2), (1.4, 5.4), (1.3, 6.2))]; levha(B, .2, .4, -.8, 0)
    B.pop(); return B
def cikmaz():
    B = Builder(); yolser(B, z1, np.array([(-32, SZ + 1.6), (-32, -54)], float), 4.5, ARN, .07, 4); yolser(B, z1, np.array([(-32, SZ + 1.6), (-32, 8), (-32, 24)], float), 3.4, DK, .06, 4); W = boya('#4a3626', 'ahsap'); R = [BYZ, SAR, KRM, PEM, BYZ, YSL]
    for i, (z, w) in enumerate(((-14.6, 9.6), (-24.4, 9.2), (-34.2, 9.8), (-44.6, 10))): konak(B, -39.2, z, pi / 2, w, 9.6, 2 + (i == 2), 2.9, z1(-32, z + 3) + .02, 'moloz' if i % 2 else TS, R[i], [[(-3.8, .2, .8)], [(-1.8, 1.8, .9)], [(-4.2, -.8, .8), (.8, 4.2, .8)], [(-4, 4, .7)]][i], (), W, 31 + i, 1.8, 1.6, .75, sagir='ew' if i else 'w')
    for i, (z, w) in enumerate(((-21.4, 9.4), (-31.2, 9.6), (-41.4, 10))): konak(B, -25.0, z, -pi / 2, w, 9.2, 2, 2.9, z1(-32, z + 3) + .02, TS if i % 2 else 'moloz', R[i + 3], [[(-1.8, 1.8, .9)], [(-4.2, 0, .8)], [(-3.8, -.6, .8), (.6, 3.8, .8)]][i], (), W, 41 + i, 1.8, 1.6, .75, sagir='ew')
    konak(B, -32, -57.2, 0, 11, 7, 2, 2.9, 5.24, 'moloz', MAV, [(-2, 2, 1.0)], (), W, 47, 1.8, 1.6, .75); [lamba_(B, x, z, z1(x, z)) for x, z in ((-34, -19.4), (-30, -36.4), (-34, -50))]; [B.lathe(boya('#b5653f', 'seramik'), [(.14, 0), (.24, .36), (.26, .4), (.2, .4), (0, .34)], (x, z1(x, z) + .06, z), 10) for x, z in ((-33.8, -10.4), (-30.2, -27), (-33.9, -29.6), (-30.2, -47.4))]
    # höyüğe çıkan yolun yanındaki istinat duvarları
    for x, s in ((-34.3, 1), (-29.7, -1)):
        for a in range(-1, 22, 3): y = max(z1(x, a), z1(x, a + 3)); B.box(TS, (x, y - .3, a + 1.5), (.45, 1.9, 3.0)); B.box(TK_, (x, y + .7, a + 1.5), (.6, .14, 3.04))
    levha(B, -30.0, -8.4, -pi / 2, z1(-30, -8.4)); return B
def hoyuk():
    """Kazı açmaları: kesitte üst üste tabakalar"""
    B = Builder(); r = random.Random(9); KAT = [('#8d7a5c', .5), ('#b59a72', .45), ('#7a6148', .55), ('#c0a785', .5), ('#93714f', .6), ('#6d5a48', .5), ('#a88762', 1.2)]
    for q, (x, z, w, d, H) in enumerate(AC_):
        X0_, X1_, Z0_, Z1_ = x - w / 2, x + w / 2, z - d / 2, z + d / 2; e = 1.1; T = boya('#b39a74', 'toprak')
        for P in ([(X0_ - e, Z0_ - e), (X1_ + e, Z0_ - e), (X1_ + e, Z0_), (X0_ - e, Z0_)], [(X0_ - e, Z1_), (X1_ + e, Z1_), (X1_ + e, Z1_ + e), (X0_ - e, Z1_ + e)], [(X0_ - e, Z0_), (X0_, Z0_), (X0_, Z1_), (X0_ - e, Z1_)], [(X1_, Z0_), (X1_ + e, Z0_), (X1_ + e, Z1_), (X1_, Z1_)]): yatay(B, T, P, HY + .05)
        A = [(X0_, Z0_), (X1_, Z0_), (X1_, Z1_), (X0_, Z1_)]; y = HY + .05
        for i, (c, k) in enumerate(KAT):   # dalgalı tabaka sınırları
            yb = max(HY - H, y - k); f = lambda p, yy_, i=i: yy_ + (0 if i == 0 or yy_ <= HY - H + .01 or yy_ > HY else .07 * math.sin(p[0] * 1.7 + p[1] * 1.3 + i))
            if yb >= y - .02: break
            for a, b in zip(A, A[1:] + A[:1]):
                for j in range(6): p, o = [(a[0] + (b[0] - a[0]) * s / 6, a[1] + (b[1] - a[1]) * s / 6) for s in (j, j + 1)]; B.face(boya(c, 'toprak'), [(p[0], f(p, yb, i + 1), p[1]), (o[0], f(o, yb, i + 1), o[1]), (o[0], f(o, y, i), o[1]), (p[0], f(p, y, i), p[1])], [(p[0] + p[1], yb), (o[0] + o[1], yb), (o[0] + o[1], y), (p[0] + p[1], y)], toward=V(x, y, z))
            y = yb
        yatay(B, boya('#a58e6c', 'toprak'), A, HY - H); B.push(tr(x, HY - H, z)); mt = ('moloz', boya('#c9ad84', 'kerpic'), TG_)[q]
        for a, b, c, g, h in ((-.6, -1.2, 4.2, .6, .9), (1.3, .6, .6, 3.2, .7), (-1.6, 1.6, 2.6, .55, .5)): iritas(B, mt, (a - c / 2, b), (a + c / 2, b), h, g, q * 5 + 1) if c > g else iritas(B, mt, (a, b - g / 2), (a, b + g / 2), h, c, q * 5 + 2)
        kup(B, -w * .33, -d * .3, 0, .7); [B.lathe(boya('#b5653f', 'seramik'), [(.06, 0), (.12, .1), (.06, .2), (.08, .24), (0, .24)], (r.uniform(-w * .35, w * .35), 0, r.uniform(-d * .35, d * .35)), 8) for _ in range(5)]
        if H > 2: B.push(tr(w / 2 - .5, 0, d / 2 - .25) @ rx(.12)); [B.box('ahsap', (s * .25, H / 2 + .3, 0), (.07, H + .9, .07)) for s in (-1, 1)]; [B.box('ahsap', (0, .3 + i * .34, 0), (.5, .05, .05)) for i in range(int(H / .34))]; B.pop()
        for i in range(4): B.box('beyaz' if i % 2 else 'kirmizi', (w * .1 + i * .25, .04, -d * .4), (.25, .05, .06))
        B.pop(); K = [(X0_ - e, Z0_ - e), (X1_ + e, Z0_ - e), (X1_ + e, Z1_ + e), (X0_ - e, Z1_ + e), (X0_ - e, Z0_ - e)]   # tel çit
        for a, b in zip(K, K[1:]): L = math.dist(a, b); n = round(L / 1.7); [B.box('demir', (a[0] + (b[0] - a[0]) * i / n, HY + .55, a[1] + (b[1] - a[1]) * i / n), (.05, 1.1, .05)) for i in range(n)]; [B.box('demir', ((a[0] + b[0]) / 2, HY + g, (a[1] + b[1]) / 2), (L if a[1] == b[1] else .025, .025, L if a[0] == b[0] else .025)) for g in (.4, .75, 1.08)]
    levha(B, -33, 34.6, 0, HY); levha(B, -38.6, 30, pi / 2, HY); bank(B, -26, 46.5, pi, HY); B.box('bez', (-48, HY + 2.5, 45), (5, .06, 4)); [B.box('ahsap', (-48 + a * 2.4, HY + 1.25, 45 + b * 1.9), (.09, 2.5, .09)) for a in (-1, 1) for b in (-1, 1)]; B.box('ahsap', (-48, HY + .78, 45), (2.6, .08, 1.1)); [B.box('ahsap', (-48 + s * 1.1, HY + .38, 45), (.08, .74, .9)) for s in (-1, 1)]; [B.lathe(boya('#b5653f', 'seramik'), [(.05, 0), (.1, .08), (.05, .17), (.07, .2), (0, .2)], (-48.9 + i * .35, HY + .82, 45 + .2 * (-1) ** i), 8) for i in range(6)]
    return B
def kopru():
    """Taşköprü: 14 göz; gerçeği 21 gözlü ve yaklaşık 310 m"""
    B = Builder(); G = []; s = 5; gen = [8.4, 9, 9.6, 10.2, 10.8, 11.6, 12.4, 12.4, 11.6, 10.8, 10.2, 9.6, 9, 8.4]; L = 5 + sum(gen) + 13 * 3 + 5; yol = lambda x: .16 + 3.4 * math.sin(pi * min(1, max(0, x / L)))
    for w in gen: G.append((s, s + w, yol(s + w / 2) - 1.25 - w / 2, 'kemer')); s += w + 3
    B.push(tr(31.2, 0, 60)); taskopru(B, TS, L, 9.6, yol, G, -8, dos=ARN, kork=.95, selyaran=1.7, sy=1.2, ustgoz=[(a[1] + .75, b[0] - .75, min(a[2], b[2]) + 1.3, min(a[2], b[2]) + 2.3, 'kemer') for a, b in zip(G, G[1:])], halka=TK_); B.pop(); [B.box(TS, (31.2 - 0, .9, 60 + s * 4.9), (1.3, 1.9, 1.3)) for s in (-1, 1)]; [B.box(TK_, (31.2, 1.95, 60 + s * 4.9), (1.5, .2, 1.5)) for s in (-1, 1)]; return B
def uzakkent():
    U = Builder(); r = random.Random(6); n = 0; RN = [boya(c) for c in ('#e9e2d2', '#dccbb0', '#cfd4d6', '#e3c7a4', '#d8d8d0')]
    while n < 150:
        x, z = r.choice(((r.uniform(-190, -62), r.uniform(-170, 190)), (r.uniform(-60, 12), r.choice((r.uniform(-190, -72), r.uniform(72, 200)))), (r.uniform(236, 380), r.uniform(-260, 260))))
        k = r.choice((2, 3, 4, 5, 7)) if x > 200 or x < -90 else r.choice((2, 2, 3)); evuzak(U, x, z, r.choice((0, pi / 2)) + r.uniform(-.1, .1), r.uniform(9, 15), r.uniform(8, 12), k, 2.9, z1(x, z), RN[n % 5], RN[(n + 1) % 5], n, 4, 1.3, k > 3); n += 1
    return U
def model(): return {'kiyi': kiyi(), 'konaklar': konaklar(), 'sokak': sokak(), 'avlu': avlu(), 'cikmaz': cikmaz(), 'hoyuk': hoyuk(), 'kopru': kopru(), 'uzakkent': uzakkent()}
def serp(r):
    L = []; bos = lambda x, z, m: float(yk_(np.array(x), np.array(z))) > m
    for _ in range(4200):
        x, z = r.uniform(-58, -12), r.uniform(18, 60); bos(x, z, .3) and not any(abs(x - a) < w / 2 + 1.2 and abs(z - b) < d / 2 + 1.2 for a, b, w, d, _ in AC_) and L.append((r.choice(('ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.15, .4), 1))
    for z in range(-39, 50, 14): L.append((5, 16.2, z, r.uniform(3.6, 4.4), 1))
    L += [(5, -2.6, 3.0, 3.6, 1.05), (11, -52, 27, 5.4, 1), (5, -15, 47, 5.6, 1), (11, -52, 50, 6, 1), (14, -18, 22, 7, 1)]
    for _ in range(420):
        x, z = r.uniform(-240, 420), r.uniform(-320, 320); (x < -60 or x > 232 or abs(z) > 80 and x < 12) and L.append((r.choice((5, 4, 8, 12, 14, 11)), x, z, r.uniform(5, 10), .95))
    return L
DURAK = [('kopru', 29.6, .1, 46), ('sira', 22, .1, 20), ('kabalti', -8.6, None, SZ), ('avlu', -6, AV[4] + .02, 5.2), ('cikmaz', -32, None, -28), ('hoyuk', -38, None, 27.5), ('tabaka', -33, None, 45.4)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
