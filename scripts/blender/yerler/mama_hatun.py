"""Mama Hatun Külliyesi (Tercan, Erzincan): dilimli kümbet, onu saran nişli halka duvar ve taç kapı, mezar katı, kuru hendek ve çevre yolu, güneybatıdaki kervansaray.
Ölçüler: S. K. Yetkin 1957 (iç çap 13.15 m, duvar 4.60 m ve 17 basamak, 11 niş × 2.45 m, taç kapı 7 m, kümbet 10.5 m, mezar tonozu 2.45 m, 7 ve 4 basamak); yönler ve niş açıları R. H. Ünal'ın planından; kervansaray 51 × 51 m (TDV).
Kapının yeri plandaki gibi güneybatıda. Merdivenin duvar içindeki yolu, hendek, yamaç eğimi, oda yükseklikleri ve çevre yaklaşıktır. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su', 'sac'}; TS = boya('#dcc295', 'kesme'); TK = boya('#cfb387', 'kesme'); TD = boya('#e2cba3', 'siva'); TP = boya('#d3b98f', 'tas'); TM = boya('#bfa47c', 'moloz'); DS = boya('#c9b796', 'doseme'); HN = boya('#ddc08c', 'kesme'); HI = boya('#d5c19a', 'kesme'); HT = boya('#d2bf9b', 'moloz'); CT = boya('#8b9398', 'sac'); TY = boya('#e8d8b8', 'kirectasi'); SK = boya('#cdbd9f', 'tas'); TR = boya('#8d7a58', 'toprak')
DT = 'img:d-tac'; gy.TILE[DT] = 1.0; gy.MATS[DT] = ('#cfb081', .95, 0)
RI, RO, KA, HD = 6.575, 8.95, math.radians(133), 4.6; YA = lambda a: math.radians(180 + a); pol = lambda r, t, y=0: (r * cos(t), y, r * math.sin(t)); GX, GZ = cos(KA), math.sin(KA)
NIS = (6.6, 33, 58, 84, 108, 136, 161, 187, 212, 238, 264); MZ = (84, 108, 136, 161, 238, 264); CES, MER = -16, 286; KC, KY = (-62.0, 58.0), -3.2   # kervansaray merkezi, kotu
yp = lambda t: 1.6 * (1 - np.cos(t - KA)); YOLN = [(13.2 * GX, 13.2 * GZ), (-14.5, 21), (-16.5, 34), (-20, 48), (-27, 57.5)]; YOL = [(YOLN, 2.6)]; EG, yk_ = yolag(YOL)
HAN = [(-87.5, 32.5), (-36.5, 32.5), (-36.5, 83.5), (-87.5, 83.5)]; BAS = (-14.2, 0, 21.4, -.72)
SINIR = [(-16, -3), (-16, -15), (0, -18), (16, -15), (18, 0), (15, 16), (2, 18), (-9, 26), (-13, 44), (-13, 72), (-36, 72), (-36, 84), (-88, 84), (-88, 32), (-36, 32), (-28, 44), (-22, 34), (-19, 20)]
ISIK = {'halka': (4096, 34), 'kumbet': (4096, 40), 'han': (4096, 26), 'hanic': (4096, 36)}; GUNES = ((-.45, .66, .58), 3.1, (1, .95, .85)); TAVAN = 300; ADIM = .2; W_ = (1, .87, .68)
hy = lambda x, z: (KC[0] + z, KC[1] - x)   # kervansaray yereli → dünya
LAMBA = [(0, 5.2, 0, 60, W_, .15), (0, .7, 0, 26, W_, .12), pol(8.0, YA(284), 3.4) + (26, W_, .1), (7.5 * GX, 2.7, 7.5 * GZ, 18, W_, .1)] + [(hy(0, z)[0], KY + 4.2, hy(0, z)[1], 90, W_, .25) for z in (21, 15.5)] + [(hy(x, 9.8)[0], KY + 5.6, hy(x, 9.8)[1], 110, W_, .3) for x in (-11, 0, 11)] + [(hy(-20.2, z)[0], KY + 5.0, hy(-20.2, z)[1], 170, W_, .35) for z in (-19, -9.5, 0, 9.5, 19)]
def yamac(x, z): return np.interp(.682 * x - .731 * z, [-60, -44, -12.4, 12.4, 40, 90, 200, 420], [KY, -3.0, 0, 3.2, 6.4, 11, 20, 30])
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z); h = yamac(x, z) + .25 * yumusak((r - 16) / 10) * fgur(x * .12, z * .12, 0, 3)
    w = yumusak((18 - r) / 4.2); h = h * (1 - w) + (yp(np.arctan2(z, x)) - .1) * w; w = yumusak(1 - cokuz(x, z, [(-95, 26), (-18, 38), (-18, 74), (-95, 90)]) / 9); h = h * (1 - w) + KY * w
    a = yk_(x, z); w = yumusak((3 - a) / 2.6) * (r > 14); h = h * (1 - w) + (yamac(x, z) - .02) * w; R = np.hypot(x + 30, z - 30); h = h + yumusak((R - 300) / 1500) * 330 * np.maximum(.35 + fgur(x * .0016, z * .0016, 0, 13), 0)
    for px, pz, H, s in ((-720, 520, 235, 235), (-810, 260, 245, 230), (-900, 640, 120, 330)): d = np.hypot(x - px, z - pz) / s; h = h + H * np.maximum(0, 1 - d) ** 1.25 * (1 + .16 * fgur(x * .012, z * .012, 0, 5)) * (d < 1)
    return h
z1 = sf(zemin); renk = akrenk(yk_, None, .4, ot=('#7f8a4a', '#b09c62'), tas='#8f8577', uz=('#a08f60', 170, 420), kayak=(.86, .16)); ARAZI = dict(cx=-26, cz=26, yari=92, R=2600, n=400, mal='cim', isik=110)
araziKes = lambda x, z: (np.hypot(x, z) < 11.2) | ((np.abs(x - KC[0]) < 24.9) & (np.abs(z - KC[1]) < 24.9))
def bük(B, T, f):
    """Düz kurulan parçayı eğriye sarar: f(x, y, z) → dünya"""
    for q, uv, m, s in zip(T.f, T.uv, T.m, T.sm): i = len(B.v); B.v += [(B.T[-1] @ np.append(f(*T.v[k]), 1))[:3] for k in q]; B.f.append(list(range(i, i + len(q)))); B.uv.append(uv); B.m.append(m); B.sm.append(s)
def hal(B, m, r0, r1, y0, y1, A, up=1, uvk=1.0):
    """Kutupsal yatay ya da eğik halka: y sayı ya da açı → kot"""
    g0, g1 = [q if callable(q) else (lambda t, q=q: q) for q in (y0, y1)]; h0, h1 = [q if callable(q) else (lambda t, q=q: q) for q in (r0, r1)]
    for a, b in zip(A, A[1:]): P = [pol(h0(a), a, g0(a)), pol(h0(b), b, g0(b)), pol(h1(b), b, g1(b)), pol(h1(a), a, g1(a))]; rr = (h0(a) + h1(a)) / 2; B.face(m, P, [(a * rr, h0(a)), (b * rr, h0(b)), (b * rr, h1(b)), (a * rr, h1(a))], toward=V(P[0][0], up * 999, P[0][2]))
def dik(B, m, r, y0, y1, A, dis=1):
    g0, g1 = [q if callable(q) else (lambda t, q=q: q) for q in (y0, y1)]
    for a, b in zip(A, A[1:]): P = [pol(r, a, g0(a)), pol(r, b, g0(b)), pol(r, b, g1(b)), pol(r, a, g1(a))]; c = (a + b) / 2; B.face(m, P, [(a * r, g0(a)), (b * r, g0(b)), (b * r, g1(b)), (a * r, g1(a))], toward=V(*pol(r + dis * 5, c, g0(a))))
def aci(a, b, adim=.045, ek=()): n = max(1, math.ceil((b - a) / adim)); return sorted({round(a + (b - a) * i / n, 6) for i in range(n + 1)} | {round(e, 6) for e in ek if a < e < b})
def serit4(B, k, x, w, y0, y1, z, yat=False):
    """Taç kapı bordürü: k. şerit; yat: yatay"""
    P = [(x - w / 2, y0), (x + w / 2, y0), (x + w / 2, y1), (x - w / 2, y1)]; u = [(k / 4, y0 / 1.6), ((k + 1) / 4, y0 / 1.6), ((k + 1) / 4, y1 / 1.6), (k / 4, y1 / 1.6)] if not yat else [(k / 4, P[0][0] / 1.6), (k / 4, P[1][0] / 1.6), ((k + 1) / 4, P[1][0] / 1.6), ((k + 1) / 4, P[0][0] / 1.6)]
    B.face(DT, [(*p, z) for p in P], u, toward=V(x, y0, z + 99))
def boru(B, m, o, r, z=0, k=16, alt=None, ac=0):
    K = kenar(o, k); w = o['x1'] - o['x0']; c = (o['x0'] + o['x1']) / 2; P = [(c + (x - c) * (1 + 2 * ac / w), ust(o, x) + ac * (1 - (2 * (x - c) / w) ** 2), z) for x in K]; P = P if alt is None else [(P[0][0], alt, z)] + P + [(P[-1][0], alt, z)]; B.tube(m, P, r, 6)
def tac(B):
    """Taç kapı; yerel: ön yüz z=0, x genişlik"""
    W, H, w, kd = 7.6, 7.0, 2.9, 1.4; nh, kh = 3.45, 2.75; o = dict(x0=-w / 2, x1=w / 2, y0=0, y1=nh + kh - w / 2 * 1.12, b='sivri', k=22); yn = [dict(x0=s * 2.93 - .26, x1=s * 2.93 + .26, y0=.75, y1=5.55, b='sivri', kor=.2, k=10) for s in (-1, 1)]
    duvar(B, TS, W, 0, H, [o] + yn, x0=-W / 2, adim=1.4); B.face(TM, [(-W / 2, -1.5, 0), (W / 2, -1.5, 0), (W / 2, 0, 0), (-W / 2, 0, 0)], toward=V(0, 0, 99))
    for q in yn: soge(B, TK, q, .2); K = kenar(q); [B.face(TK, [(a, q['y0'], -.2), (b, q['y0'], -.2), (b, ust(q, b), -.2), (a, ust(q, a), -.2)], toward=V(0, 3, 99)) for a, b in zip(K, K[1:])]; boru(B, TP, q, .045, .02, 10, .75, .07); boru(B, TP, q, .035, .0, 10, .75, .0)
    for s in (-1, 1): B.face(TS, [(s * W / 2, -1.5, 0), (s * W / 2, -1.5, -1.45), (s * W / 2, H, -1.45), (s * W / 2, H, 0)], toward=V(s * 99, 1, 0)); B.face(TS, [(s * w / 2, 0, 0), (s * w / 2, 0, -kd), (s * w / 2, nh, -kd), (s * w / 2, nh, 0)], toward=V(0, 1, -.7))
    B.face(DS, [(-W / 2, H, 0), (W / 2, H, 0), (W / 2, H, -1.45), (-W / 2, H, -1.45)], toward=V(0, 999, 0)); B.face(TS, [(-W / 2, HD - .1, -1.45), (W / 2, HD - .1, -1.45), (W / 2, H, -1.45), (-W / 2, H, -1.45)], toward=V(0, 5, -99))
    soge(B, TS, dict(o, y0=nh), kd + .02, esik=False); B.push(tr(0, nh, 0)); mukarnas(B, TD, w, kd, kh, 7); B.pop(); k = dict(x0=-.65, x1=.65, y0=0, y1=1.95, b='kemer'); k['b'] = 'duz'; k['y1'] = 2.2
    B.push(tr(0, 0, -kd)); duvar(B, TS, w, 0, nh, [k], x0=-w / 2); soge(B, TS, k, .36, esik=False); boru(B, TP, k, .05, .02, 4, 0, .1); B.tube(TP, [(-.9, 2.32, .03), (-.5, 2.5, .03), (0, 2.56, .03), (.5, 2.5, .03), (.9, 2.32, .03)], .045, 6)
    serit4(B, 3, 0, 2.86, 2.62, 2.96, .012, True); serit4(B, 0, 0, 2.86, 3.02, 3.38, .012, True); [serit4(B, 1, s * 1.13, .4, .5, 2.55, .012) for s in (-1, 1)]; B.pop()
    for s in (-1, 1):   # hücrenin yan yüzleri: dört şerit, küçük niş
        B.push(tr(s * (w / 2), 0, -kd / 2) @ ry(-s * pi / 2)); [serit4(B, j, 0, 1.24, y, y + h, .012, True) for j, y, h in ((0, 3.02, .36), (3, 2.62, .34), (2, 2.2, .32), (1, 1.85, .28))]; [B.box(TP, (0, y, .02), (1.3, .05, .05)) for y in (1.8, 2.16, 2.57, 2.99, 3.42)]; q = dict(x0=-.26, x1=.26, y0=.55, y1=1.35, b='sivri'); boru(B, TP, q, .04, .02, 10, .5); boru(B, TP, q, .03, .02, 10, .5, -.08); B.pop()
        for z, x in ((.0, .07), (-.16, .02)): B.lathe(TP, [(.13, 0), (.13, .16), (.08, .24), (.08, 2.9), (.12, 3.0), (.09, 3.06), (.16, 3.3), (.17, 3.42), (0, 3.42)], (s * (w / 2 + x), 0, z + .03), 14)
        serit4(B, 0, s * 1.93, .5, .0, 6.35, .014); serit4(B, 1, s * 2.41, .3, .0, 6.35, .014); serit4(B, 2, s * 3.42, .3, .0, 6.35, .014); [B.box(TP, (s * x, 3.2, .03), (.055, 6.4, .06)) for x in (1.65, 2.21, 2.59, 3.24, 3.6)]; B.lathe(TP, [(.12, 0), (.12, H - .02)], (s * (W / 2 - .02), 0, -.02), 12)
        rozet(B, TP, s * 1.12, 5.95, .0, .24, 8, .07); rozet(B, TP, s * (w / 2 + .03), 3.62, .02, .15, 5, .05)
        for x, y, h, g in ((1.93, 1.0, .62, .52), (2.41, 3.1, .58, .32), (1.93, 4.4, .6, .52), (3.42, 2.2, .7, .32), (3.42, 4.9, .5, .32)): (s > 0 or y < 4.5) and B.box(TY, (s * x, y, .012), (g, h, .03))   # onarımda konan düz taşlar
    serit4(B, 0, 0, 6.9, 6.42, 6.78, .014, True); [B.box(TP, (0, y, .03), (7.2, .055, .06)) for y in (6.39, 6.81)]; B.box(TP, (0, H - .06, .05), (W + .1, .13, .14)); K = kenar(o); S = 0; big = lambda x, g: (x * (1 + 2 * g / w), ust(o, x) + g * (1.25 - .25 * (2 * x / w) ** 2))
    for a, b in zip(K, K[1:]):
        P = [big(a, .06), big(b, .06), big(b, .36), big(a, .36)]; l = math.dist(P[0], P[1]); B.face(DT, [(*p, .02) for p in P], [(.75, S / 1.6), (.75, (S + l) / 1.6), (1, (S + l) / 1.6), (1, S / 1.6)], toward=V(0, 3, 99)); S += l
    for g in (.03, .39): B.tube(TP, [(*big(x, g), .03) for x in K], .035, 6)
    yatay(B, DS, [(-w / 2, .1), (w / 2, .1), (w / 2, -kd), (-w / 2, -kd)], .012); yatay(B, DS, [(-.65, -kd), (.65, -kd), (.65, -1.8), (-.65, -1.8)], .012); B.push(tr(0, 0, -kd - .3) @ rx(0)); [(B.push(tr(s * .63, 0, -.06) @ ry(s * 1.45)), [B.box('demir', (-s * (.06 + .13 * i), 1.08, 0), (.025, 2.1, .025)) for i in range(5)], [B.box('demir', (-s * .32, y, 0), (.6, .04, .03)) for y in (.12, 1.1, 2.08)], B.pop()) for s in (-1, 1)]; B.pop()
def halka():
    B = Builder(); T = Builder(); r = random.Random(5); a0 = 199.5; sx = lambda a: math.radians((a - a0) % 360) * RI; O = []
    for a in NIS: c = sx(a); O.append(dict(x0=c - 1.2, x1=c + 1.2, y0=.14, y1=1.95, b='sivri', kor=.72 if a == 264 else 1.25, k=16))
    c = sx(CES); ce = dict(x0=c - .6, x1=c + .6, y0=.55, y1=1.73, b='sivri', kor=.5, k=12); c = sx(MER); me = dict(x0=c - .56, x1=c + .56, y0=0, y1=2.05); c = sx(313); ge = dict(x0=c - .95, x1=c + .95, y0=0, y1=2.05, b='kemer', k=14); L = 2 * pi * RI
    duvar(T, TS, L, 0, HD, O + [ce, me, ge], adim=.3)
    for o in O + [ce]:
        soge(T, TS, o, o['kor']); K = kenar(o); [T.face(TK, [(p, o['y0'], -o['kor']), (q, o['y0'], -o['kor']), (q, ust(o, q), -o['kor']), (p, ust(o, p), -o['kor'])], toward=V(p, 1, 99)) for p, q in zip(K, K[1:])]
    for o in O: boru(T, TP, o, .055, .03, 16, None, .07); boru(T, TP, o, .045, .015, 16, None, .19); [T.box(TP, (x, 1.9, .03), (.3, .12, .08)) for x in (o['x0'] - .1, o['x1'] + .1)]
    soge(T, TS, me, 7.4 - RI + .005, esik=False); soge(T, TS, ge, 1.15, esik=False); boru(T, TP, ge, .05, .02, 12, 0, .08); boru(T, TP, ce, .05, .02, 12, .5, .06)
    n = 120; [T.box(TP, (L * (i + .5) / n, y, z), (L / n + .01, h, d)) for i in range(n) for y, z, h, d in ((HD - .09, .06, .18, .14), (HD - .3, .02, .08, .07))]
    bük(B, T, lambda x, y, z: pol(RI - z, YA(a0) + x / RI, y))
    # çeşme: üç dilimli mukarnaslı niş, üzüm salkımları, tekne
    B.push(gy.wall(YA(CES), RI + .02)); B.push(tr(0, 1.5, 0)); mukarnas(B, TD, 1.2, .5, .9, 4); B.pop(); B.box(TP, (0, .5, .12), (1.3, .5, .34)); B.box('koyu', (0, .752, .12), (1.1, .01, .2)); B.lathe('bronz', [(.03, 0), (.03, .16), (.015, .2)], (0, 1.05, -.48), 8, (pi / 2, 0, 0))
    for s in (-1, 1):
        B.tube(TP, [(s * .74, 1.3, .02), (s * .8, 1.6, .03), (s * .74, 1.9, .03), (s * .82, 2.25, .03)], .025, 6)
        for y in (1.42, 1.98): [B.lathe(TP, [(0, -.035), (.035, 0), (0, .035)], (s * .84 + .042 * (i - (3 - j) / 2), y - .06 * j, .035), 7) for j in range(4) for i in range(4 - j)]
    B.pop()
    for a in MZ:   # niş mezarları
        B.push(gy.wall(YA(a), RI + (.36 if a == 264 else .66), .14)); B.box(SK, (0, .13, 0), (2.0, .26, .6)); B.box(SK, (0, .38, 0), (1.75, .26, .42)); [B.face(SK, [(-.875, .51, s * .21), (.875, .51, s * .21), (.875, .66, 0), (-.875, .66, 0)], toward=V(0, 9, s * 9)) for s in (-1, 1)]; [B.face(SK, [(s * .875, .51, -.21), (s * .875, .51, .21), (s * .875, .66, 0)], toward=V(s * 99, .5, 0)) for s in (-1, 1)]; B.pop()
    # duvar içindeki 17 basamak
    r0, r1, dh = 7.4, RO - .45, HD / 17; da = .3 / 7.95; t0 = YA(MER - 4.9); t9 = t0 - 17 * da; tk = t0 - 8 * da; me0, me1 = YA(MER) - .56 / RI, YA(MER) + .56 / RI; A = aci(t0, me1); hal(B, DS, r0, r1, .0, .0, A); hal(B, DS, RI, r0, .0, .0, aci(me0, me1)); dik(B, TS, r1, 0, 4.3, A, -1); dik(B, TS, r0, 2.05, 4.3, aci(me0, me1), 1); dik(B, TS, r0, 0, 4.3, aci(t0, me0), 1); hal(B, TS, r0, r1, 4.3, 4.3, aci(tk, me1), -1); P = [pol(r0, me1, 0), pol(r1, me1, 0), pol(r1, me1, 4.3), pol(r0, me1, 4.3)]; B.face(TS, P, toward=V(*pol(8, me1 - .5, 2)))
    for i in range(17):
        a, b, y = t0 - i * da, t0 - (i + 1) * da, (i + 1) * dh; hal(B, DS, r0, r1, y, y, [b, a]); P = [pol(r0, a, y - dh), pol(r1, a, y - dh), pol(r1, a, y), pol(r0, a, y)]; B.face(TK, P, [(0, y - dh), (1.1, y - dh), (1.1, y), (0, y)], toward=V(*pol(8, a + .5, y))); yt = 4.3 if i < 8 else HD; yt - y > .01 and (dik(B, TS, r0, y - .02, yt, [b, a], 1), dik(B, TS, r1, y - .02, yt, [b, a], -1))
    P = [pol(r0, tk, 4.3), pol(r1, tk, 4.3), pol(r1, tk, HD), pol(r0, tk, HD)]; B.face(TS, P, toward=V(*pol(8, tk - .5, 4.4)))
    # üst gezinti, dış yüz, siper
    kp = math.radians(24.6); tam = aci(KA + kp, KA + 2 * pi - kp, .045, [q + k for q in (t9, tk) for k in (0, 2 * pi)]); on_ = aci(KA - kp, KA + kp); ic_ = lambda a: any(t9 - 1e-6 < a + k < tk + 1e-6 for k in (0, 2 * pi, -2 * pi)); hal(B, DS, RI, r0, HD, HD, tam); hal(B, DS, r1, RO, HD, HD, tam); hal(B, DS, RI, lambda t: 7.92 / cos(t - KA), HD, HD, on_)
    for a, b in zip(tam, tam[1:]): ic_((a + b) / 2) or hal(B, DS, r0, r1, HD, HD, [a, b])
    dik(B, TS, RO, -1.5, HD + .5, tam, 1); dik(B, TS, r1 + .05, HD, HD + .5, tam, -1); hal(B, TP, r1 + .03, RO + .06, HD + .5, HD + .5, tam); dik(B, TP, RO + .06, HD + .36, HD + .5, tam, 1); hal(B, TP, RO, RO + .06, HD + .36, HD + .36, tam, -1)
    B.push(tr(0, 0, 0) @ ry(math.atan2(GX, GZ))); B.push(tr(0, 0, 9.35)); tac(B); B.pop(); k = dict(x0=-.65, x1=.65, y0=0, y1=2.2); B.push(tr(0, 0, 7.6) @ ry(pi)); duvar(B, TS, 2.6, 0, 3.2, [k], x0=-1.3); B.pop()
    yatay(B, DS, [(-1.1, 7.62), (1.1, 7.62), (.98, 6.5), (-.98, 6.5)], .006)   # geçit
    B.box(TK, (0, -.66, 10.3), (2.5, 1.3, 2.1)); yatay(B, DS, [(-1.25, 9.33), (1.25, 9.33), (1.25, 11.42), (-1.25, 11.42)], .014); [(B.box(TK, (s * 1.36, -.4, 10.25), (.26, 1.9, 1.9)), B.box(TY, (s * 1.36, .58, 10.25), (.36, .1, 2.0))) for s in (-1, 1)]; B.pop()
    # kuru hendek, istinat duvarı, çevre yolu
    A = aci(KA - pi, KA + pi, .05); hal(B, TR, RO - .05, 11.02, -1.2, -1.2, A); g = .125; AP = aci(KA + g, KA + 2 * pi - g, .05); dik(B, TM, 11.0, -1.25, lambda t: yp(t) + .02, A, -1); dik(B, TK, 11.0, yp, lambda t: yp(t) + .5, AP, -1); dik(B, TK, 11.32, yp, lambda t: yp(t) + .5, AP, 1); hal(B, TY, 10.95, 11.37, lambda t: yp(t) + .5, lambda t: yp(t) + .5, AP); dik(B, TY, 10.95, lambda t: yp(t) + .4, lambda t: yp(t) + .5, AP, -1); dik(B, TY, 11.37, lambda t: yp(t) + .4, lambda t: yp(t) + .5, AP, 1)
    for t, s in ((KA + g, -1), (KA - g, 1)): P = [pol(11.0, t, 0), pol(11.32, t, 0), pol(11.32, t, .52), pol(11.0, t, .52)]; B.face(TK, P, toward=V(*pol(11.1, t + s, .3)))
    for q, w in zip((11.0, 11.8, 12.6), (11.8, 12.6, 13.5)): hal(B, DS, q, w, lambda t: yp(t) + .012, lambda t: yp(t) + .012, A)
    dik(B, TK, 13.5, lambda t: yp(t) - .4, lambda t: yp(t) + .012, A, 1); yolser(B, z1, [q for q in EG[0][0] if q[0] > -22.6], 2.4, DS, .034); levha(B, -17.4, 17.6, -.95, z1(-17.4, 17.6), 'MAMA HATUN KÜMBETİ|Tercan')
    for x, z, a in ((-12.6, 28, 1.7), (-14.6, 40.6, 1.75)): bank(B, x + .9, z, a - pi, z1(x + .9, z))
    return B
def lob(rc, rm):
    """Sekiz dışbükey dilim: rc köşe, rm orta yarıçapı → R(açı)"""
    h, ap = rc * math.sin(pi / 8), rc * cos(pi / 8); g = rm - ap; q = (h * h + g * g) / (2 * g); d = rm - q
    return lambda t: (lambda f: d * cos(f) + math.sqrt(max(0, q * q - (d * math.sin(f)) ** 2)))((t + pi / 8) % (pi / 4) - pi / 8)
RD, RC = lob(2.13, 2.34), lob(1.42, 1.64); FL, YS = 1.6, 6.05
def lobprof(B, m, R, prof, dis=1, A=None, kir=1.0):
    A = A or aci(0, 2 * pi, pi / 48)
    for (d0, y0), (d1, y1) in zip(prof, prof[1:]):
        nr, ny = y1 - y0, -(d1 - d0)
        for a, b in zip(A, A[1:]): P = [pol(R(a) + d0, a, y0), pol(R(b) + d0, b, y0), pol(R(b) + d1, b, y1), pol(R(a) + d1, a, y1)]; c = (a + b) / 2; n = V(nr * cos(c), ny, nr * math.sin(c)) * dis; B.face(m, P, [(a * 2.3, y0 + d0), (b * 2.3, y0 + d0), (b * 2.3, y1 + d1), (a * 2.3, y1 + d1)], toward=sum(V(*p) for p in P) / 4 + n, smooth=True)
def kumbet():
    B = Builder(); q = 2.375; e = q * math.tan(pi / 8); KP = [dict(t=pi / 2, w=.56, wi=.5, y0=FL, y1=FL + 1.95)] + [dict(t=t, w=.15, wi=.24, y0=4.15, y1=4.95) for t in (0, pi, 1.5 * pi)]
    # kare kaide, pahlı köşeler, sekizgen
    for i in range(4):
        B.push(ry(i * pi / 2)); B.push(tr(0, 0, q)); O = [dict(x0=-.56, x1=.56, y0=-1.15, y1=.76)] if i == 0 else []; duvar(B, TM, 2 * q, 0, .8, O, x0=-q, adim=1.2); B.face(TS, [(-q, .8, 0), (q, .8, 0), (e, FL - .05, 0), (-e, FL - .05, 0)], toward=V(0, 1, 99)); B.pop(); B.face(TS, [(q, .8, q), (q, FL - .05, e), (e, FL - .05, q)], toward=V(9, 9, 9)); B.pop()
    B.lathe(TP, [(q / cos(pi / 8) + .03, FL - .14), (q / cos(pi / 8) + .03, FL - .02), (0, FL - .02)], (0, 0, 0), 8, (0, pi / 8, 0))
    # gövde: dış ve iç yüz, açıklıklar
    for R, kal, k, m, yy in ((RD, 1, 'w', TS, [FL - .02, 2.6, FL + 1.95, 4.15, 4.95, YS]), (RC, -1, 'wi', TD, [FL - .02, 2.6, FL + 1.95, 4.15, 4.95, 5.2])):
        A = set(aci(0, 2 * pi, pi / 48))
        for o in KP: f = math.asin(o[k] / R(o['t'])); A = {a for a in A if not min(abs(a - o['t'] - j) for j in (-2 * pi, 0, 2 * pi)) < f + .012}; o['a' + k] = [o['t'] - f + 2 * f * i / 4 for i in range(5)]; A |= {round(a % (2 * pi), 6) for a in o['a' + k]}
        A = sorted(A | {0.0, round(2 * pi, 6)})
        for a, b in zip(A, A[1:]):
            c = (a + b) / 2
            for y0, y1 in zip(yy, yy[1:]):
                if any(o['y0'] - .03 < (y0 + y1) / 2 < o['y1'] and min(abs(c - o['t'] - j) for j in (-2 * pi, 0, 2 * pi)) < math.asin(o[k] / R(o['t'])) for o in KP): continue
                P = [pol(R(a), a, y0), pol(R(b), b, y0), pol(R(b), b, y1), pol(R(a), a, y1)]; B.face(m, P, [(a * 2.3, y0), (b * 2.3, y0), (b * 2.3, y1), (a * 2.3, y1)], toward=V(*pol(R(c) + kal, c, y0)), smooth=True)
    for o in KP:
        D, I = o['aw'], o['awi']; mt = V(*pol(2, o['t'], (o['y0'] + o['y1']) / 2)); y0, y1 = o['y0'], o['y1']
        for y, up in ((y0, 1), (y1, -1)): [B.face(TS, [pol(RD(a), a, y), pol(RD(b), b, y), pol(RC(d), d, y), pol(RC(c), c, y)], toward=mt) for a, b, c, d in zip(D, D[1:], I, I[1:])]
        for j in (0, 4): B.face(TS, [pol(RD(D[j]), D[j], y0), pol(RC(I[j]), I[j], y0), pol(RC(I[j]), I[j], y1), pol(RD(D[j]), D[j], y1)], [(0, y0), (.7, y0), (.7, y1), (0, y1)], toward=mt)
        if o['w'] < .3:   # mazgal pencere: ince dikdörtgen çerçeve ve demir
            B.push(gy.wall(o['t'], 0) @ ry(pi)); z = 2.33; [B.box(TP, (s * .295, 4.565, z - .008), (.08, 1.18, .1)) for s in (-1, 1)]; [B.box(TP, (0, y, z), (.69, .09, .1)) for y in (3.93, 5.2)]; [serit4(B, 3, s * .205, .1, 4.1, 5.12, z + .03) for s in (-1, 1)]; B.tube(TP, [(-.13, 4.86, z + .02), (0, 5.03, z + .03), (.13, 4.86, z + .02)], .025, 5); B.box('demir', (0, 4.55, 2.2), (.02, .8, .02)); B.pop()
    B.push(tr(0, 0, 0)); z = 2.33; [B.box(TP, (s * .66, 2.6, z - .06), (.16, 1.98, .24)) for s in (-1, 1)]; B.box(TS, (0, 3.75, z - .08), (1.5, .36, .28)); boru(B, TP, dict(x0=-.6, x1=.6, y0=0, y1=3.5, b='kemer'), .001, z, 4); B.tube(TP, [(-.62, 3.56, z + .07), (-.3, 3.72, z + .08), (0, 3.78, z + .08), (.3, 3.72, z + .08), (.62, 3.56, z + .07)], .04, 6); serit4(B, 3, 0, 1.44, 3.96, 4.14, z + .062, True); B.box(TS, (0, 4.05, z - .06), (1.5, .24, .24)); B.box(TY, (0, 4.42, z - .06), (1.2, .4, .22)); [B.box(TP, (0, y, z - .02), (1.44, .07, .24)) for y in (4.2, 4.66)]; [B.box(TP, (s * .67, 4.43, z - .03), (.08, .392, .24)) for s in (-1, 1)]; B.pop()
    for i in range(8):   # dilim aralarındaki çubuklar (dışta ikili, içte kaburga)
        t = (i + .5) * pi / 4; [B.tube(TP, [pol(2.165, t + s * .037, FL), pol(2.165, t + s * .037, YS + .02)], .07, 8) for s in (-1, 1)]; kb = lambda v: (1 - v ** 1.9) ** .72; B.tube(TP, [pol(1.415, t, FL), pol(1.415, t, 5.2)] + [pol(max(.02, 1.415 * kb(v)), t, 5.2 + 2.0 * v) for v in np.linspace(.06, 1, 14)], .055, 7)
    lobprof(B, TP, RC, [(.02, 5.12), (-.07, 5.16), (-.07, 5.26), (.02, 5.3)], -1); V_ = np.linspace(0, 1, 13); A = aci(0, 2 * pi, pi / 40)
    for u, v in zip(V_, V_[1:]):
        for a, b in zip(A, A[1:]): P = [pol(RC(a) * kb(u), a, 5.2 + 2 * u), pol(RC(b) * kb(u), b, 5.2 + 2 * u)] + ([pol(RC(b) * kb(v), b, 5.2 + 2 * v), pol(RC(a) * kb(v), a, 5.2 + 2 * v)] if v < 1 else [(0, 7.2, 0)]); B.face(TD, P, toward=V(0, 5, 0), smooth=True)
    B.lathe(TP, [(0, 7.0), (.12, 7.04), (.16, 7.16)], (0, 0, 0), 12); B.face(DS, [pol(RC(a) + .01, a, FL) for a in aci(0, 2 * pi, pi / 24)[:-1]], toward=V(0, 999, 0)); [B.lathe(TP, [(0, .1), (.09, .08), (.1, 0)], (0, 0, 0), 4) for _ in ()]
    # silmeler, dişli şerit, saçak, dilimli külah
    lobprof(B, TP, RD, [(0, YS - .1), (.09, YS - .04), (.12, YS + .04), (.09, YS + .12), (.03, YS + .16), (.03, YS + .32), (.12, YS + .38), (.14, YS + .46), (.1, YS + .53), (.06, YS + .56), (.06, YS + .7), (.3, YS + .84), (.34, YS + .86), (.34, YS + .95), (.3, YS + .97)]); n = 72
    for i in range(n): t = (i + .5) / n * 2 * pi; B.push(gy.wall(t, RD(t) + .09, YS + .63) @ ry(pi)); B.box(TP, (0, 0, 0), (.1, .11, .08)); B.pop()
    yb, H = YS + .96, 3.45; f = lambda v: 1 - v; V_ = (0, .12, .25, .4, .55, .7, .85, 1)
    for u, v in zip(V_, V_[1:]):
        for a, b in zip(A, A[1:]): P = [pol((RD(a) + .32) * f(u), a, yb + H * u), pol((RD(b) + .32) * f(u), b, yb + H * u)] + ([pol((RD(b) + .32) * f(v), b, yb + H * v), pol((RD(a) + .32) * f(v), a, yb + H * v)] if v < 1 else [(0, yb + H, 0)]); B.face(boya('#c9b38c', 'tas'), P, [(a * 2.6, u * 4.3), (b * 2.6, u * 4.3), (b * 2.6, v * 4.3), (a * 2.6, v * 4.3)][:len(P)], toward=V(P[0][0] * 4, 60, P[0][2] * 4), smooth=True)
    for i in range(16):
        t = (i + .5 if i % 2 == 0 else i + .5) * pi / 8 - pi / 16; g = lambda v, a: pol((RD(a) + .34) * f(v), a, yb + H * v + .03); B.tube(TP, [g(v, t) for v in (0, .25, .5, .75, .97)], .05, 6); a, b = t + .03, t + pi / 8 - .03; B.tube(TP, [g(.04, a), g(.17, a), g(.25, a + .08), g(.3, (a + b) / 2), g(.25, b - .08), g(.17, b), g(.04, b)], .03, 5)
    B.lathe(TP, [(.16, 0), (.12, .1), (.07, .16), (.14, .28), (.12, .4), (.03, .48), (0, .56)], (0, yb + H - .16, 0), 12)
    # sahanlık, yedi basamak, mezar katına inen dört basamak
    B.box(TS, (0, FL - .13, 3.0), (1.95, .25, 1.28)); [(B.face(TS, [(s * .56, -1.15, 2.375), (s * .56, -1.15, 3.64), (s * .56, FL - .24, 3.64), (s * .56, FL - .24, 2.375)], toward=V(0, 0, 3)), B.box(TS, (s * .775, .68, 3.02), (.4, 1.4, 1.24)), B.face(TM, [(s * .56, -1.15, 3.6), (s * .56, -1.15, 4.95), (s * .56, .0, 4.95), (s * .56, .0, 3.6)], toward=V(0, 0, 4))) for s in (-1, 1)]
    for i in range(7): y = FL * (i + 1) / 7; x = -3.05 + .3 * i; B.box(TY, (x + .15, y - .07, 3.0), (.34, .14, 1.16)); B.box(TM, (x + .17, (y - .14) / 2 - .02, 3.0), (.28, max(.05, y - .1), 1.06))
    for i in range(4): y = -.2875 * (i + 1); z = 4.95 - .3 * i; B.box(TY, (0, y - .1, z - .15 if i < 3 else z - .15), (1.12, .2, .3)); B.face(TK, [(-.56, y, z), (.56, y, z), (.56, y + .2875, z), (-.56, y + .2875, z)], toward=V(0, y, 0))
    yatay(B, DS, [(-.56, 1.3), (.56, 1.3), (.56, 3.78), (-.56, 3.78)], -1.148); [B.box(TY, (s * .66, .05, 4.3), (.2, .1, 1.3)) for s in (-1, 1)]
    # mezar katı: çapraz tonozlu kare oda
    a = 1.3; ys = -.16; o = dict(x0=0, x1=2 * a, y0=-1.15, y1=ys, b='sivri'); k = dict(x0=a - .56, x1=a + .56, y0=-1.15, y1=.76)
    for (p, s), op in (((( -a, -a), (a, -a)), []), (((a, a), (-a, a)), [k]), (((-a, a), (-a, -a)), []), (((a, -a), (a, a)), [])): M, L = cerceve(p, s); B.push(M); duvar(B, TK, L, -1.15, lambda x: ust(o, x), op, adim=.12); op and soge(B, TK, k, q - a, esik=False); B.pop()
    capraz(B, TK, -a, a, -a, a, ys, 14); yatay(B, DS, [(-a, -a), (a, -a), (a, a), (-a, a)], -1.15); B.box(SK, (0, -1.06, -.35), (1.9, .18, .8)); B.box(SK, (0, -.94, -.35), (1.7, .08, .6))
    # avlu döşemesi: merkez çevresinde eğri sıralar
    PX = .56; L_ = [math.atan2(4.95, s * PX) for s in (1, -1)] + [math.atan2(q, s * PX) for s in (1, -1)] + [pi / 4 + i * pi / 2 for i in range(4)]
    def ic_(t):
        c, s = cos(t), math.sin(t); d = q / max(abs(c), abs(s)) - .02
        if s > 0 and abs(c) / s < PX / q - 1e-9: d = min(4.95 / s, PX / abs(c) if abs(c) > 1e-9 else 99)
        return d
    A = sorted(set(aci(-pi, pi, .06)) | {round(x + j, 6) for t in L_ for j in (0, -2 * pi) for x in (t - 1e-4, t + 1e-4) if -pi < x + j < pi}); R_ = (2.0, 5.2, 5.66, 6.12, RI + .03)
    for a, b in zip(A, A[1:]):
        c = (a + b) / 2; P = [(ic_(a) if abs(b - a) > 3e-4 else ic_(c)), (ic_(b) if abs(b - a) > 3e-4 else ic_(c))]; B.face(DS, [pol(P[0], a), pol(P[1], b), pol(5.2, b), pol(5.2, a)], [(p[0], p[2]) for p in (pol(P[0], a), pol(P[1], b), pol(5.2, b), pol(5.2, a))], toward=V(0, 999, 0))
        for u, v in zip(R_[1:], R_[2:]): B.face(DS, [pol(u, a), pol(u, b), pol(v, b), pol(v, a)], [(a * 6, u), (b * 6, u), (b * 6, v), (a * 6, v)], toward=V(0, 999, 0))
    for t, r_ in ((YA(20), .3), (YA(200), .34), (YA(230), .26)): B.box(TM, pol(5.0, t, .1), (r_ * 1.6, .22, r_), (0, -t, 0))   # yok olmuş bir revaka ait sayılan ayak izleri
    return B
def tz(B, m, x0, x1, z0, z1, y, h, k=16):
    """Sivri beşik tonoz (yükselişi h)"""
    c, w = (x0 + x1) / 2, (x1 - x0) / 2; F = lambda t: y + h * (1 - abs(t) ** 1.8) ** .72; K = [-cos(pi * i / k) for i in range(k + 1)]; s = 0
    for a, b in zip(K, K[1:]): P = (c + a * w, F(a)), (c + b * w, F(b)); l = math.dist(*P); B.face(m, [(*P[0], z0), (*P[1], z0), (*P[1], z1), (*P[0], z1)], [(z0, s), (z0, s + l), (z1, s + l), (z1, s)], toward=V(c, y - 1, (z0 + z1) / 2), smooth=True); s += l
    return lambda x: F((x - c) / w)
def rot90(z0): return tr(0, 0, z0) @ ry(pi / 2)
KOSE = ((-25.2, 25.2), (25.2, 25.2), (25.2, -25.2), (-25.2, -25.2)); X = 25.5
def han():
    B = Builder(); B.push(yercer(KC[0], KC[1], pi / 2, KY)); H = 7.2; r = random.Random(9); pn = lambda c, y=3.6: dict(x0=c - .3, x1=c + .3, y0=y, y1=y + .8)
    for i, O in enumerate(([pn(6.5), pn(13), pn(38), pn(45, 4.2), dict(x0=X - 4.4, x1=X + 4.4, y0=-.0, y1=6.9)], [pn(z, 4.4) for z in (6, 16, 27, 36, 46)], [pn(z, 4.4) for z in (10, 19, 32, 42)], [pn(z, 4.4) for z in (6, 16, 27, 36, 46)])):
        c = ((-X, X), (X, X), (X, -X), (-X, -X)); M, L = cerceve(c[i], c[(i + 1) % 4]); B.push(M); duvar(B, HN, L, -1.0, H, O, adim=3); [pencere(B, o, d=.4, sove=TY, kasa='demir', w=.12) for o in O if o['y0'] > 1]; B.box(TY, (L / 2, H - .1, .06), (L, .2, .16)); B.pop()
    kule = [(x, z, 1.0, 8.4) for x, z in KOSE] + [(-X, z, .72, 7.0) for z in (14.8, 1.0, -12.2)] + [(X, z, .72, 7.0) for z in (12.6,)] + [(x, -X, .72, 7.0) for x in (-12.9, 0, 13.8)] + [(x, X, .8, 7.6) for x in (-9.6, 11.0, 18.6)]
    for x, z, R, h in kule: B.lathe(HN, [(R + .16, -1.0), (R + .16, .35), (R, .5), (R, h)], (x, 0, z), 22); B.lathe(TY, [(R + .08, h), (R + .1, h + .12), (R * .55, h + 1.0), (.1, h + 1.7), (0, h + 1.75)], (x, 0, z), 22)
    [B.box(HN, (X + .35, 2.9, z), (.9, 7.8, 1.3)) for z in (0, -13)]
    # taç kapı: düz, derin eyvan
    B.push(tr(0, 0, 28.1)); W, hh, w, d = 8.8, 8.3, 5.2, 3.2; o = dict(x0=-w / 2, x1=w / 2, y0=0, y1=3.5, b='sivri', k=22); duvar(B, HN, W, 0, hh, [o], x0=-W / 2, adim=1.4); soge(B, HN, o, d, esik=False); [B.face(HN, [(s * W / 2, -1, 0), (s * W / 2, -1, -2.7), (s * W / 2, hh, -2.7), (s * W / 2, hh, 0)], toward=V(s * 99, 1, 0)) for s in (-1, 1)]; B.face(HN, [(-W / 2, H - .3, -2.7), (W / 2, H - .3, -2.7), (W / 2, hh, -2.7), (-W / 2, hh, -2.7)], toward=V(0, 5, -99)); B.face(HN, [(-W / 2, -1, 0), (W / 2, -1, 0), (W / 2, 0, 0), (-W / 2, 0, 0)], toward=V(0, 0, 99))
    boru(B, TY, o, .09, .03, 20, 0, .14); boru(B, TY, o, .07, .02, 20, None, .42); B.box(TY, (0, hh - .1, .04), (W + .1, .22, .16)); k = dict(x0=-1.15, x1=1.15, y0=0, y1=2.55); ls = tz(Builder(), HN, -w / 2, w / 2, 0, 1, 3.5, 2.9)
    B.push(tr(0, 0, -d)); duvar(B, HN, w, 0, lambda x: ust(o, x), [k], x0=-w / 2, adim=.35); soge(B, HN, k, .5, esik=False); B.box(TY, (0, 2.85, .04), (3.0, .5, .1)); B.tube(TY, [(-1.2, 2.55, .1), (-.6, 2.78, .1), (0, 2.85, .1), (.6, 2.78, .1), (1.2, 2.55, .1)], .05, 6); B.box(TY, (0, 3.75, .04), (2.2, .8, .08)); [(B.push(tr(s * 1.13, 0, -.2) @ ry(s * 1.42)), [B.box('demir', (-s * (.08 + .17 * i), 1.25, 0), (.03, 2.4, .03)) for i in range(7)], [B.box('demir', (-s * .58, y, 0), (1.1, .05, .04)) for y in (.1, 1.25, 2.4)], B.pop()) for s in (-1, 1)]; B.pop()
    for s in (-1, 1):
        B.lathe(TY, [(.24, 0), (.24, .3), (.15, .42), (.15, 3.0), (.24, 3.25), (.24, 3.45), (0, 3.45)], (s * (w / 2 - .02), 0, -.1), 14); B.push(tr(s * w / 2, 0, -d / 2) @ ry(-s * pi / 2)); q = dict(x0=-.55, x1=.55, y0=.9, y1=2.0, b='sivri'); soveler(B, TY, q, .16, .07, alt=False); B.push(tr(0, 0, .015)); K = kenar(q); [B.face('koyutas', [(a, .9, 0), (b, .9, 0), (b, ust(q, b), 0), (a, ust(q, a), 0)], toward=V(0, 1, 99)) for a, b in zip(K, K[1:])]; B.pop(); B.box(TY, (0, .45, .22), (2.2, .45, .44)); B.pop()
    yatay(B, DS, [(-w / 2, .0), (w / 2, .0), (w / 2, -d), (-w / 2, -d)], .02); yatay(B, DS, [(-1.15, -d), (1.15, -d), (1.15, -d - .52), (-1.15, -d - .52)], .02); B.pop()
    # çinko örtü: dış saçak → mahya → avlu saçağı
    D = 25.95; Q = lambda a, y: [(a[0], y, a[3]), (a[1], y, a[3]), (a[1], y, a[2]), (a[0], y, a[2])]; o_, m_, i_ = Q((-D, D, -D, D), 7.32), Q((-17.4, 17.4, -20, 16.4), 9.2), Q((-9.35, 9.35, -15.25, 6.85), 6.95)
    for P, S in ((o_, m_), (m_, i_)):
        for j in range(4): a, b, c, d_ = P[j], P[(j + 1) % 4], S[(j + 1) % 4], S[j]; ax = 0 if j % 2 == 0 else 2; B.face(CT, [a, b, c, d_], [(p[ax], abs(p[2 - ax]) * 1.03) for p in (a, b, c, d_)], toward=V((a[0] + c[0]) / 2, 999, (a[2] + c[2]) / 2))
    for j in range(4): a, b = o_[j], o_[(j + 1) % 4]; B.face(CT, [a, b, (b[0], 7.18, b[2]), (a[0], 7.18, a[2])], out=V(0, 7, 0)); B.face('koyuahsap', [(a[0], 7.19, a[2]), (b[0], 7.19, b[2]), (b[0] * .982, 7.19, b[2] * .982), (a[0] * .982, 7.19, a[2] * .982)], toward=V(a[0], -99, a[2]))
    [B.face(CT, [(s * 4.7, 8.32, 28.4), (s * 4.7, 8.32, 23), (0, 9.7, 23), (0, 9.7, 26.8)], toward=V(s * 9, 99, 25)) for s in (-1, 1)]; B.face(CT, [(-4.7, 8.32, 28.4), (4.7, 8.32, 28.4), (0, 9.7, 26.8)], toward=V(0, 99, 60))
    cat = lambda x, z: float(np.interp(max(abs(x) - 17.4 if abs(x) > 17.4 else 0, z - 16.4, -20 - z, 0), (0, 8.5), (9.2, 7.32)))
    for x, z in [(s * 21.5, z) for s in (-1, 1) for z in (-19, -9.5, 0, 9.5, 19)] + [(s * 13.6, z) for s in (-1, 1) for z in (-13, -8.2, -3.4, 1.4)] + [(x, 20.5) for x in (-16, -10, -6, 6, 10, 16)] + [(x, -20.4) for x in (-12, -5.8, 0, 5.8, 12)]:
        y = min(cat(x, z), 8.0 if abs(x) < 15 and -15 < z < 6 else 99); B.box(TM, (x, y + .55, z), (.62, 2.3, .62)); [B.box('koyu', (x + a * .3, y + 1.45, z + b * .3), (.05 + .25 * abs(b), .3, .05 + .25 * abs(a))) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; B.lathe(TY, [(.5, 1.7), (.5, 1.78), (0, 2.6)], (x, y, z), 4, (0, pi / 4, 0))
    # meydan
    yatay(B, DS, [(-7, 28.05), (12, 28.05), (12, 40), (-7, 40)], .03); yatay(B, DS, [(-24, 25.6), (-7, 25.6), (-7, 29.5), (-24, 29.5)], .03); yatay(B, DS, [(12, 25.6), (20, 25.6), (20, 29.5), (12, 29.5)], .03); [yatay(B, DS, [(a, 25.6), (b, 25.6), (b, 28.05), (a, 28.05)], .03) for a, b in ((-7, -4.4), (4.4, 12))]; [bank(B, x, 34.5, 0 if x < 0 else pi, .03, 2.0) for x in (-6, 9)]; levha(B, 6.6, 31, .2, .03, 'KERVANSARAY|13. yüzyıl'); B.pop()
    # hamam (yalnız dıştan)
    B.push(yercer(-24.5, 37.5, pi / 2, KY)); [(B.box(HT, (x, h / 2 - .4, z), (w, h + .8, d)), B.box(TY, (x, h + .06, z), (w + .24, .16, d + .24))) for x, z, w, d, h in ((0, 0, 7.4, 6.4, 3.6), (5.6, -.6, 4.4, 5.2, 3.0))]; kubbe(B, CT, 0, 0, 3.7, 1.9, kasnak=.3, alem=False, seg=24, kal=.2); kubbe(B, CT, 5.6, -.6, 3.1, 1.3, kasnak=.2, alem=False, seg=20, kal=.2); B.box(TM, (2.7, 4.6, -2.2), (.7, 2.2, .7)); B.push(tr(0, 0, 3.2)); o = dict(x0=-.6, x1=.6, y0=0, y1=2.0); soveler(B, TY, o, .2, .06, alt=False); B.box('koyuahsap', (0, 1, .02), (1.2, 2, .04)); B.pop(); B.pop()
    # cami (yalnız dıştan)
    B.push(yercer(-62, 12, pi / 2, z1(-62, 12))); B.box(HN, (0, 2.4, 0), (15, 6.8, 13)); kirma(B, -7.5, 7.5, -6.5, 6.5, 5.8, 2.6, .5, .14, 'ahsap', CT); [B.box('koyu', (x, 2.7, 6.51), (.9, 1.6, .03)) for x in (-5.4, -2.7, 2.7, 5.4)]; [B.box(TY, (x, 2.7, 6.5), (1.2, 1.9, .03)) for x in (-5.4, -2.7, 2.7, 5.4)]; B.box('koyuahsap', (0, 1.2, 6.51), (1.6, 2.5, .05)); minare(B, HN, -8.9, 4.2, -.3, 19, .95, 2.6, 5, kul=TY, serefe=(.62,)); B.pop(); return B
def hanic():
    B = Builder(); B.push(yercer(KC[0], KC[1], pi / 2, KY)); K_, KV = 5.2, 1.8; ac = lambda c, w, h, b='duz', k=9: dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=h, b=b, k=k)
    def yuz(a, b, h, O, m=HI, kd=.7, adim=1.6):
        M, L = cerceve(a, b); B.push(M); duvar(B, m, L, 0, h, O, adim=adim)
        for o in O:
            if o.get('kpl'): soge(B, TY, o, .35, esik=False); soveler(B, TY, o, .16, .05, alt=False); B.face('koyuahsap', [(o['x0'], 0, -.35), (o['x1'], 0, -.35), (o['x1'], o['y1'], -.35), (o['x0'], o['y1'], -.35)], toward=V(0, 1, 99)); [B.box('demir', ((o['x0'] + o['x1']) / 2, y, -.33), (o['x1'] - o['x0'], .06, .03)) for y in (.4, 1.4)]
            elif not o.get('bos'): soge(B, m, o, kd, esik=False)
        B.pop(); return L
    kp = lambda c, w=1.0, h=1.9: dict(ac(c, w, h), kpl=1)
    # giriş geçidi
    zk, zs = 24.4, 11.6; yuz((-1.95, zk), (-1.95, zs), 3.0, [kp(3), kp(8.4)]); yuz((1.95, zs), (1.95, zk), 3.0, [kp(4.4), kp(9.8)]); g = ac(1.95, 3.9, 3.0, 'kemer', 16); tonoz(B, HI, -1.95, 1.95, zs, zk, 3.0, 'kemer', 16); M, L = cerceve((1.95, zk), (-1.95, zk)); B.push(M); duvar(B, HI, L, 0, lambda x: ust(g, x), [ac(1.95, 2.3, 2.55)], adim=.3); B.pop()
    # kuzey-güney koridoru
    xa, xb, zc = -15.0, 15.0, 8.0; w = xb - xa; yuz((xb, zs), (xa, zs), K_, [dict(ac(15, 3.9, 3.0, 'kemer', 16), bos=1), kp(4.5), kp(11), kp(19), kp(25.5)]); KM = [15 + c for c in (-7.4, -3.7, 0, 3.7, 7.4)]; yuz((xa, zc), (xb, zc), K_, [ac(c, 2.6, 2.75, 'sivri', 14) for c in KM], kd=.9); yuz((xa, zs), (xa, zc), K_, [ac(1.8, 1.7, 2.5, 'sivri', 10)], kd=1.2); yuz((xb, zc), (xb, zs), K_, [dict(kp(1.8, 1.7, 2.5))])
    B.push(tr(0, 0, (zs + zc) / 2) @ ry(pi / 2)); h = tz(B, HI, -1.8, 1.8, xa, xb, K_, KV); [(B.push(tr(0, 0, s * 15.0) @ (ry(pi) if s > 0 else np.eye(4))), duvar(B, HI, 3.6, K_, h, [], x0=-1.8, adim=.25), B.pop()) for s in (-1, 1)]; B.pop()
    # güney ahırı: enine kemerli uzun tonoz, tavanda ışık delikleri
    x0, x1, zz = -24.3, -16.2, 24.3; ys, hs = 2.7, 3.8; yuz((x0, zz), (x0, -zz), ys, [], HT, adim=2.4); yuz((x1, -zz), (x1, zz), ys, [dict(ac(zz + 9.8, 1.7, 2.5, 'duz'), bos=1)], HT, adim=2.4); h = tz(B, HT, x0, x1, -zz, zz, ys, hs, 20); [(B.push((tr(0, 0, s * zz) @ (ry(pi) if s > 0 else np.eye(4)))), duvar(B, HT, x1 - x0, 0, (lambda x: h(-x)) if s > 0 else h, [], x0=-x1 if s > 0 else x0, adim=.5), B.pop()) for s in (-1, 1)]
    for i in range(1, 10):
        z = -zz + i * 4.86; e = .32; K = [-cos(pi * j / 20) for j in range(21)]; c, wv = (x0 + x1) / 2, (x1 - x0) / 2; F = lambda t, e: (c + t * (wv - e), ys + (hs - e) * (1 - abs(t) ** 1.8) ** .72)
        for a, b in zip(K, K[1:]):
            P, Q = F(a, e), F(b, e); P0, Q0 = F(a, -.02), F(b, -.02); B.face(HI, [(*P, z - .3), (*Q, z - .3), (*Q, z + .3), (*P, z + .3)], [(math.atan2(a, 1) * 4, 0), (math.atan2(b, 1) * 4, 0), (math.atan2(b, 1) * 4, .6), (math.atan2(a, 1) * 4, .6)], toward=V(c, 1, z), smooth=True); [B.face(HI, [(*P, z + s * .3), (*Q, z + s * .3), (*Q0, z + s * .3), (*P0, z + s * .3)], toward=V(c, 3, z + s * 99)) for s in (-1, 1)]
        for s in (-1, 1): xx = x0 if s < 0 else x1; not (s > 0 and i == 7) and B.box(HI, (xx - s * .16, ys / 2, z), (.34, ys, .6))
    for i in range(10): z = -zz + (i + .5) * 4.86; B.box('isik-gun', (c, ys + hs - .06, z), (.5, .04, .5)); [B.box(HI, (c + a * .32, ys + hs - .06, z + b * .32), (.14 + .62 * abs(b), .16, .14 + .5 * abs(a))) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    B.box(HT, (x0 + .75, .3, 0), (.9, .6, 2 * zz - 1.2)); B.box(TY, (x0 + .75, .63, 0), (1.0, .08, 2 * zz - 1.2))
    # avlu: beş kapılı iki yan, birer yan eyvan, batıda üç eyvan
    ax, zd, zb, HA = 9.6, 7.1, -15.5, 6.8; yuz((ax, zd), (-ax, zd), HA, [dict(ac(ax + c, 2.6, 2.75, 'sivri', 14), bos=1) for c in (-7.4, -3.7, 0, 3.7, 7.4)]); pz = [zb + 2.3 + 3.72 * i for i in range(6)]
    for s in (-1, 1):
        A = ((-ax, zd), (-ax, zb)) if s < 0 else ((ax, zb), (ax, zd)); q = (lambda z: zd - z) if s < 0 else (lambda z: z - zb); yuz(*A, HA, [kp(q(z)) for z in pz[1:]] + [dict(ac(q(pz[0]), 2.9, 2.5, 'sivri', 14), bos=1)]); M, L = cerceve(*A); B.push(M); [pencere(B, dict(x0=q(z) - .25, x1=q(z) + .25, y0=2.7, y1=3.3), d=.35, sove=TY, kasa='demir', w=.1) for z in ()]; B.pop()
        z0, z1_, xo = pz[0] - 1.45, pz[0] + 1.45, s * 15.0; o = dict(x0=0, x1=2.9, y0=0, y1=2.5, b='sivri', k=14)   # yan eyvan
        B.push(tr(s * ax, 0, pz[0]) @ ry(-s * pi / 2)); tonoz(B, HI, -1.45, 1.45, -5.4, 0, 2.5, 'sivri', 14); [B.face(HI, [(q_ * 1.45, 0, 0), (q_ * 1.45, 0, -5.4), (q_ * 1.45, 2.5, -5.4), (q_ * 1.45, 2.5, 0)], toward=V(0, 1, -2)) for q_ in (-1, 1)]; B.push(tr(-1.45, 0, -5.4)); duvar(B, HI, 2.9, 0, lambda x: ust(o, x), [], adim=.25); B.pop(); yatay(B, DS, [(-1.45, 0), (1.45, 0), (1.45, -5.4), (-1.45, -5.4)], .03); boru(B, TY, dict(o, x0=-1.45, x1=1.45), .05, .03, 14, 0, .08); B.pop()
    EV = ((0, 6.4, 2.7), (-6.25, 3.4, 2.7), (6.25, 3.4, 2.7)); yuz((-ax, zb), (ax, zb), HA, [dict(ac(ax + c, w_, h_, 'sivri', 18), bos=1) for c, w_, h_ in EV])
    for c, w_, h_ in EV: o = dict(x0=c - w_ / 2, x1=c + w_ / 2, y0=0, y1=h_, b='sivri', k=18); tonoz(B, HI, o['x0'], o['x1'], -24.3, zb, h_, 'sivri', 18); [B.face(HI, [(x, 0, zb), (x, 0, -24.3), (x, h_, -24.3), (x, h_, zb)], toward=V(c, 1, -20)) for x in (o['x0'], o['x1'])]; B.push(tr(0, 0, -24.3)); duvar(B, HI, w_, 0, lambda x: ust(o, x), [], x0=o['x0'], adim=.35); B.pop(); B.push(tr(0, 0, zb)); boru(B, TY, o, .07, .03, 18, 0, .1); B.pop(); B.box(DS, (c, .1, -19.95), (w_, .2, 8.6))
    [B.box(TY, p, s_) for p, s_ in (((0, HA - .08, zd - .05), (19.2, .2, .2)), ((0, HA - .08, zb + .05), (19.2, .2, .2)), ((-ax + .05, HA - .08, -4.2), (.2, .2, 22.6)), ((ax - .05, HA - .08, -4.2), (.2, .2, 22.6)))]
    yatay(B, 'arnavut', [(-ax, zb), (ax, zb), (ax, zd), (-ax, zd)], .0); [yatay(B, DS, p, .0) for p in ([(xa, zc), (xb, zc), (xb, zs), (xa, zs)], [(-1.95, zs), (1.95, zs), (1.95, zk + .5), (-1.95, zk + .5)], [(-16.2, 8.9), (xa, 8.9), (xa, 10.7), (-16.2, 10.7)])]; [yatay(B, DS, [(c - 1.3, zd), (c + 1.3, zd), (c + 1.3, zc), (c - 1.3, zc)], .0) for c in (-7.4, -3.7, 0, 3.7, 7.4)]; yatay(B, boya('#a8977a', 'doseme'), [(x0, -zz), (x1, -zz), (x1, zz), (x0, zz)], .0)
    B.pop(); return B
def uzak():
    U = Builder(); r = random.Random(4); n = 0
    def bos(x, z): return not (-104 < x < -8 and -2 < z < 98) and math.hypot(x, z) > 46
    for i in range(60):
        a = r.uniform(0, 2 * pi); q = r.uniform(62, 210); x, z = -40 + q * cos(a), 35 + q * math.sin(a)
        if bos(x, z) and (.682 * x - .731 * z) < 40: evuzak(U, x, z, r.choice((0, pi / 2, .2, 1.4)), r.uniform(9, 14), r.uniform(8, 11), r.choice((1, 2, 2, 3)), 2.8, z1(x, z), 'kesme', r.choice(('siva', 'krem', 'gri', 'kerpic')), i, 3, 1.5, False); n += 1
    f = lambda q: (lambda a, R: (-60 + R * cos(a), 50 + R * math.sin(a)))(q.uniform(1.2, 4.6), 170 * (430 / 170) ** q.random()); kent(U, 170, 9, f, zemin, (1, 4), .35); return U
def model(): return {'halka': halka(), 'kumbet': kumbet(), 'han': han(), 'hanic': hanic(), 'uzak-kent': uzak()}
def serp(r):
    L = [(k, x, z, h, .95) for k, x, z, h in ((8, 20, -14, 13), (9, 23, -9, 12), (8, 24, -3, 13), (5, 17, 15, 6), (11, 8, 21, 7), (4, -20, 6, 6), (5, -24, -2, 7), (12, 3, -23, 7), (10, 14, -22, 8), (7, -6, -17.6, 1.8), (7, 9, -17.6, 1.6), (7, 17.5, -6, 1.9), (7, -17.5, -4, 1.5), (10, -20, 72, 5), (5, -16, 66, 5.5), (10, -24, 44, 4), (7, -15.5, 53, 1.3), (4, -12, 48, 6))]
    ok = lambda x, z, d=1.0: math.hypot(x, z) > 14.4 and float(yk_(np.array(x), np.array(z))) > d and not (-92 < x < -20 and 27 < z < 88) and not (-72 < x < -50 and 0 < z < 23) and not (-30 < x < -20 and 28 < z < 46)
    for _ in range(9000):
        q = 14.4 + 46 * r.random() ** 1.6; a = r.uniform(0, 2 * pi); x, z = q * cos(a), q * math.sin(a)
        if ok(x, z, .4): L.append((r.choice(('kuruot', 'ot', 'ot', 'ot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.9, 1.1)))
    for _ in range(160):
        a = r.uniform(0, 2 * pi); q = r.uniform(30, 420); x, z = -30 + q * cos(a), 30 + q * math.sin(a)
        if ok(x, z, 5) and math.hypot(x, z) > 24: L.append((r.choice((8, 8, 9, 5, 4, 13, 11)), x, z, r.uniform(6, 13), .92))
    return L
_g = lambda r, a, y=0: pol(r, YA(a), y); _h = lambda x, z, y=0: (hy(x, z)[0], KY + y, hy(x, z)[1])
DURAK = [('tackapi', *_g(12.2, 313, .02)), ('halka', *_g(5.7, 8, 0)), ('duvarustu', *_g(7.0, 205, HD)), ('govde', *_g(5.8, 292, 0)), ('kumbetici', 0, FL, .2), ('mezar', 0, -1.15, .75), ('hankapi', *_h(0, 33, .03)), ('avlu', *_h(0, 1.5, 0))]
