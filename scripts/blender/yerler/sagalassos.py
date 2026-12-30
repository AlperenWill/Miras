"""Sagalassos (Burdur, Ağlasun): Yukarı Agora, Antoninler Çeşmesi, onur sütunları, Claudius Kapısı, Tykhe tapınakçığı, Bouleuterion, Kuzeybatı Heroonu, Dor Çeşmesi, Neon Kütüphanesi ve tiyatro.
Kaynak: docs/YENILEME-AKDENIZ.md. Kent bugünkü (kısmen ayağa kaldırılmış) hâliyledir; agora ile çeşme evi ve tiyatro arası kısaltıldı. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su'}; TS = boya('#dcd0bd', 'kesme'); TK = boya('#c4b8a6', 'kesme'); OT = boya('#ece2d2', 'kirectasi'); M1 = boya('#eee8dc', 'mermer'); M2 = boya('#d9cfc0', 'mermer'); MO = boya('#cfc3ae', 'moloz'); KY = boya('#fffaf0', 'kaya'); DK = boya('#e2dbcd', 'doseme'); MOR = boya('#94707c', 'mermer'); GRI = boya('#a3a5ab', 'mermer')
YH, YB, YT, YF, YL_ = 6.0, 2.4, 17.0, 12.0, 14.6; HX, HZ = -32, -32
T = Tiyatro(138, -62, 0, YT, 12.0, [14, 14], RS=.75, HS=.41, PO=1.1, asa=.1, diaz=2.0, dh=1.0, on=1.1); O_ = Tiyatro(-37, 4, pi / 2, YB, 3.0, [6], RS=.66, HS=.4, PO=.45, asa=.0, diaz=0, dh=0, on=.6)
BAS = (-16, -3.1, 41, 0)
SINIR = [(-22, 58), (-52, 22), (-50, -14), (-44, -46), (-14, -50), (20, -52), (48, -72), (92, -74), (98, -104), (180, -104), (184, -44), (120, -34), (84, -32), (52, -18), (30, -6), (32, 26), (16, 56)]
AG = [(-28, -27.6), (24.6, -27.6), (24.6, 26.4), (-20.6, 26.4), (-28, 20)]; HP = [(-42, -42), (-20, -42), (-20, -21), (-42, -21)]; BP = [(-49, -7), (-28, -7), (-28, 15), (-49, 15)]; FP = [(57, -60), (78, -60), (78, -41), (57, -41)]; LP = [(56, -76), (79, -76), (79, -61.5), (56, -61.5)]; TP = [(-24, -40), (24, -40), (24, -27), (-24, -27)]
# yollar: (x, z, kot)
YK = [([(-16, 26, 0), (-16, 31, -.9), (-16, 42, -3.2), (-19, 56, -7)], 4.4), ([(23, -18, 0), (29, -18.6, .9), (44, -27, 5.6), (58, -41, 11.6), (62, -44, YF)], 3.4), ([(-24, -34, YH), (-18, -36, 7.4), (-10, -37, 8), (6, -39, 9), (26, -44, 10.8), (46, -46, 11.8), (62, -45, YF)], 3.4), ([(74, -44, YF), (92, -44, 14), (112, -45, YT - .3), (126, -46, YT), (138, -48, YT)], 3.4), ([(54, -46, 11.9), (52, -56, 13), (53, -66, YL_), (62, -68, YL_)], 2.6), ([(-24.5, -21, YH), (-24.5, -26, YH)], 4)]
YOL = [([(x, z) for x, z, y in P], w) for P, w in YK]; EG, yk_ = yolag(YOL)
ISIK = {'cesme': (4096, 28), 'agora': (4096, 28), 'heroon': (4096, 28), 'dor': (4096, 28), 'tiyatro': (3072, 26)}; GUNES = ((-.42, .66, .5), 3.1, (1, .96, .88)); LAMBA = [(66, YL_ + 4.2, -69, 160, (1, .95, .85), .5)]; TAVAN = 300; ADIM = .2
def yolk(x, z):
    """en yakın yolun (kenar uzaklığı, kotu)"""
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]):
            t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
def merd(x, z): return (x > -27.2) & (x < -21.8) & (z < -5.4) & (z > -21.4)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = .7 * fgur(x * .05, z * .05, 0, 1) + .2 * fgur(x * .22, z * .22, 0, 2); r = np.hypot(x, z)
    h = 8 + .25 * (-z - 31) + .025 * x + np.maximum(-z - 95, 0) * .22; h = np.where(z > 60, -14.7 + .025 * x - .24 * (z - 60) * np.exp(-np.maximum(z - 60, 0) / 520), h)
    d, k = yolk(x, z); s = np.clip(d / 4, 0, 1); h = h + g * s; w = yumusak(1 - d / 5); h = h * (1 - w) + k * w
    for P, y, f in ((AG, 0, 1.3), (BP, YB, 1.3), (HP, YH, 1.3), (FP, YF, 3), (LP, YL_, 2.5)): c = cokuz(x, z, P); w = yumusak(1 - c / f); w = np.where((d < .6) & (c > .3), w * 0, w) if y == YF else w; h = h * (1 - w) + y * w
    h = np.where(merd(x, z), np.minimum(h, -.4 + YH * np.clip((-z - 6.5) / 14, 0, 1)), h); h = np.where((x > -23.6) & (x < 24) & (z < -26.6) & (z > -31) & (h < 9), np.minimum(h, 7.6 - 2.2 * (x < -17) - 6 * (z > -28.4)), h)
    h = T.zemin(h, x, z, dolgu=8, on_=17, tepe=2); u, v = O_.yerel(x, z); q = np.hypot(u, v); h = np.where((q < O_.R1 + .4) & (v < .2), np.minimum(h, YB + np.interp(q, [3.6, O_.R1], [0, O_.H]) - .8 * (q > 3)), h)
    dag = yumusak((-z - 130) / 420); return h + dag * (130 + 90 * fgur(x * .004, z * .004, 0, 5) + 26 * fgur(x * .018, z * .018, 0, 6)) + yumusak((r - 190) / 260) * 9 * fgur(x * .011, z * .011, 0, 8) + yumusak((r - 900) / 1500) * 620 * (.55 + .9 * fgur(x * .0012, z * .0012, 0, 17))
z1 = sf(zemin); renk = akrenk(yk_, None, .34, ot=('#7f8250', '#b0a272'), tas='#c9c1b0', uz=('#737a55', 260, 480), kayak=(.9, .12)); ARAZI = dict(cx=40, cz=-22, yari=150, R=3200, n=390, mal='cim', isik=150)
def yd(B, a, b, h, t, O=(), mat=None, y=0, s=1, am=.8, dip=.7, ust=TK):
    M, L = cerceve(a, b, y); B.push(M); g = yikik(h, am, .45, s) if am else (lambda x: h); f = lambda x: max(.4, g(x), max([q['y1'] + (q['x1'] - q['x0']) / 2 + .6 for q in O if q['x0'] - .5 < x < q['x1'] + .5], default=0)); nisduv(B, mat or TS, L, -dip, f, t, list(O), mat or TS, ust, MO, adim=1.2); B.pop()
def silme(B, c, w, d, y, m=OT): B.box(m, (c[0], y, c[1]), (w, .16, d)); B.box(m, (c[0], y + .14, c[1]), (w - .14, .13, d - .14))
_H = {}
def heyk(B, mat, x, y, z, yaw=0, tip=0, boy=1.0):
    kol = (((-.02, .1, .1), (.1, -.05, .05)), ((-.05, -.05, .08), (-.02, .16, .12)), ((-.1, -.02, .06), (.02, -.05, .1)))[tip % 3]; B.push(yercer(x, z, yaw, y) @ sc(boy)); heykel(B, mat, ayakta(kol, tip % 2 == 0), .045, .06); B.pop()
def sc(s): M = np.eye(4); M[0, 0] = M[1, 1] = M[2, 2] = s; return M
def aed(B, x, y, w, h, r, z, gov, tac, kai=.95):
    """Çeşmenin iki sütunlu bölmesi. tac: 'u' üçgen, 'y' yay, 'v' ortası açık kıvrımlı alınlık"""
    for s in (-1, 1): kolon(B, M1, x + s * w / 2, z, y, h, r, 'korint', True, False, 18, gov=gov, kai=kai); B.box(M2, (x + s * w / 2, y + h / 2 + .4, .06), (r * 2, h - .8, .14))
    H = r * 3.5; B.push(tr(0, 0, z)); sacak(B, M1, x - w / 2 - r, x + w / 2 + r, y + h, r, H); B.pop()
    for s in (-1, 1): B.push(tr(x + s * w / 2, 0, 0) @ ry(-pi / 2)); sacak(B, M1, 0, z - r, y + h, r, H, dis=False, uc=False); B.pop()
    B.box(M2, (x, y + h + .08, z / 2), (w, .12, z)); t = y + h + H; W = w + r * 4.2; z9 = z + r * 1.7
    if tac == 'u': B.push(tr(x - W / 2, 0, z + r * .9)); alinlik(B, M1, W, t, W * .25, z + r * .8, r * .9); B.pop()
    elif tac == 'y':
        A = np.linspace(.62, pi - .62, 15); R = W / 2 / cos(.62); c0 = R * math.sin(.62); P = [(x + R * cos(a), t + R * math.sin(a) - c0) for a in A]; kesit(B, M1, [(x + W / 2, t - .01)] + P[1:-1] + [(x - W / 2, t - .01)], 0, z9 - .2)
        for p, q in zip(P, P[1:]): m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); B.push(tr(m[0], m[1], z9 / 2) @ rz(math.atan2(q[1] - p[1], q[0] - p[0]))); B.box(M1, (0, .02, 0), (math.dist(p, q) + .05, .2, z9)); B.pop()
    else:
        for s in (-1, 1):
            P = [(x + s * W / 2, t), (x + s * W / 2, t + .12), (x + s * W * .36, t + .34), (x + s * W * .24, t + .66), (x + s * W * .13, t + .92), (x + s * W * .13, t)]; kesit(B, M1, P if s < 0 else P[::-1], 0, z9 - .25); [B.cyl(M1, (x + s * W * .15, t + .78, z9 / 2 + (.02 * i)), .26 - i * .07, z9 - .2, 18, (pi / 2, 0, 0)) for i in range(3)]
        B.cyl(M1, (x, t + .3, z9 * .6), .3, .3, 18, (pi / 2, 0, 0))
    if tac in 'uy': B.push(tr(x, t + W * .09, z9 - .25)); heykel(B, M1, [((0, 0, 0), (0, .06, 0), .15, .16), ((0, -.02, .12), (0, .05, .15), .035, .03)] + [((.13 * cos(a), .04 + .13 * math.sin(a), .02), (.27 * cos(a + .3), .04 + .25 * math.sin(a + .3), .04), .045, .025) for a in np.arange(.2, 2 * pi, .7)], .035, .03); B.pop()
def cesme_():
    B = Builder(); r = random.Random(3); L = 28; y0, h, rs = 1.9, 5.1, .27
    X = [2.3, 6.7, 10.7, 17.3, 21.3, 25.7]; B.push(tr(-14, 0, -25)); N = [dict(x0=11.9, x1=16.1, y0=1.95, y1=5.3, b='kemer', kor=.95)] + [dict(x0=x - .62, x1=x + .62, y0=2.9, y1=5.2, b='kemer', kor=.6) for x in X] + [dict(x0=x - .42, x1=x + .42, y0=3.1, y1=4.7, b='kemer', kor=.45) for x in (4.5, 8.75, 19.25, 23.5)]
    nisduv(B, OT, L, -.5, 8.35, 1.5, N, M2, M2, OT, adim=2); B.push(tr(0, 0, .06)); sacak(B, M1, 0, L, y0 + h, rs, rs * 3.5, yon=1); B.pop(); B.box(M1, (L / 2, 8.45, -.6), (L + .3, .2, 1.9))
    B.box(OT, (L / 2, y0 / 2 - .1, 1.0), (L, y0 + .2, 2.0)); B.box(M1, (L / 2, y0 - .02, 1.06), (L + .1, .2, 2.16)); B.box(M1, (L / 2, .2, 1.05), (L + .06, .4, 2.16))
    for i in range(14): B.box(M2, (1 + i * 2, .98, 2.02), (1.7, 1.1, .06))
    for x, g, t in zip(X, (GRI, MOR, M1, M1, MOR, GRI), 'vyuuyv'): aed(B, x, y0 + .06, 2.35, h - .06, rs, 1.55 if t != 'v' else 1.75, g, t); B.box(M1, (x, y0 + .45, .75), (1.0, .8, .8))
    for i, x in enumerate(X):   # köşelerde Dionysos ile satir, aralarda Nemesis, Asklepios, Koronis
        heyk(B, M1, x - (.2 if i in (0, 5) else 0), y0 + .86, .72, 0, i, 1.15); i in (0, 5) and heyk(B, M1, x + .45, y0 + .86, .62, -.5, 1, .8)
    # şelale: orta nişten havuza
    for a, b, c, d in ((4.3, -.55, 2.05, .4), (2.05, .4, 2.02, 2.2), (2.02, 2.2, 1.0, 2.62)): B.face('su', [(12.7, c, d), (15.3, c, d), (15.3, a, b), (12.7, a, b)], [(0, 0), (2.6, 0), (2.6, 2.4), (0, 2.4)], toward=V(14, 9, 30))
    B.box(OT, (14, 4.2, -.62), (3.2, .3, .5)); z9 = 5.6
    B.box(OT, (L / 2, .5, z9), (L, 1.1, .42)); B.box(M1, (L / 2, 1.1, z9), (L + .1, .16, .58)); B.box(M1, (L / 2, .12, z9 + .1), (L + .1, .26, .5)); [B.box(OT, (x, .5, 3.8), (.42, 1.1, 3.6)) or B.box(M1, (x, 1.1, 3.8), (.58, .16, 3.9)) for x in (.21, L - .21)]
    for i in range(11): B.box(M2, (1.6 + i * 2.48, .6, z9 + .22), (2.0, .62, .05))
    B.face('su', [(.4, .93, 5.4), (L - .4, .93, 5.4), (L - .4, .93, 2.05), (.4, .93, 2.05)], [(0, 0), (27, 0), (27, 3.4), (0, 3.4)], toward=V(14, 99, 3)); yatay(B, TK, [(.3, 2), (L - .3, 2), (L - .3, 5.5), (.3, 5.5)], .1); B.pop()
    # kuzey teras duvarı; doğu parçasında tünel ağzı
    yd(B, (-22, -25), (-14, -25), 7.3, 1.6, y=0, s=2, am=.5); M, W = cerceve((14, -25), (24.6, -25), 0); B.push(M); O = dict(x0=3.2, x1=4.4, y0=0, y1=1.75, b='kemer', kor=4.2); nisduv(B, TS, W, -.6, yikik(6.9, .4, .4, 5), 1.6, [O], TK, TK, MO, adim=1.2); B.box(OT, (W / 2, 4.9, .05), (W, .22, .3)); [B.box(TK, (3.8, .1 + i * .19, -1.7 - i * .42), (1.2, .2 + i * .38, .42)) for i in range(5)]; B.pop()
    yatay(B, boya('#ddd4c4', 'cakil'), [(-14.2, -31.6), (24.4, -31.6), (24.4, -26.3), (-14.2, -26.3)], 7.92); B.box(OT, (5, 7.95, -26.45), (38, .3, .4)); levha(B, 15.6, -17.8, -.3, .03, 'ANTONİNLER|ÇEŞMESİ'); levha(B, 20.4, -22.6, -.2, .03, 'TÜNEL')
    bank(B, 1, -14.6, pi, .03); return B
def onur(B, x, z, dik=True, s=0):
    for i in range(3): B.box(OT, (x, .13 + i * .26, z), (3.0 - i * .5, .28, 3.0 - i * .5))
    B.box(M1, (x, 1.6, z), (1.45, 1.7, 1.45)); silme(B, (x, z), 1.7, 1.7, .86); silme(B, (x, z), 1.75, 1.75, 2.4); kolon(B, M1, x, z, 2.62, 8.4, .5, 'korint', True, dik, 26, kir=None if dik else 1.5 + s, kab=dik)
    if dik: B.box(M1, (x, 11.2, z), (1.35, .4, 1.35)); B.box(M1, (x, 11.45, z), (1.1, .14, 1.1))
def tak(B, x, z):
    """Tek kemerli onur kapısı: geçiş kuzey-güney"""
    B.push(tr(x, 0, z)); w, t = 1.85, 1.5
    for s in (-1, 1):
        c = s * (w + .72); B.box(OT, (c, .3, 0), (1.75, .7, t + .34)); B.box(OT, (c, 2.2, 0), (1.44, 3.4, t)); silme(B, (c, 0), 1.75, t + .3, 3.72); [B.box(M1, (c + q * .56, 2.1, 0), (.26, 3.0, t + .1)) for q in (-1, 1)]
    kemer(B, OT, -w, w, 4.0, 4.0, t, 0, 'kemer', .5, OT, False); [B.box(OT, (s * (w + .72), 5.18, 0), (1.44, 2.36, t)) for s in (-1, 1)]
    A = np.linspace(0, pi, 14)
    for a, b in zip(A, A[1:]): m = (a + b) / 2; B.push(tr((w + .24) * cos(m), 4.0 + (w + .24) * math.sin(m), 0) @ rz(m)); B.box(M1, (0, 0, 0), (.44, (w + .24) * pi / 13 - .02, t + .14)); B.pop()
    sacak(B, M1, -w - 1.44, w + 1.44, 6.34, .3, 1.15); B.box(OT, (0, 7.72, 0), (w * 2 + 2.7, .5, t - .1)); [B.box(M1, (0, 6.62, s * (t / 2 - .24)), (3.6, .34, .1)) for s in (-1, 1)]
    for s in (-1, 1):   # dış yüzde silah kabartmaları
        B.push(tr(s * (w + .72), 4.9, t / 2)); heykel(B, M1, [((0, .1, .02), (0, .3, .03), .17, .14), ((0, .42, .02), (.0, .5, .0), .05, .03), ((-.3, -.35, 0), (-.3, .45, 0), .035, .06), ((.3, -.35, 0), (.3, .1, 0), .07, .05)], .035); B.pop()
    B.pop()
def agora():
    B = Builder(); r = random.Random(7); yatay(B, DK, [(-22.4, -19.2), (24, -19.2), (24, 26.2), (-20.6, 26.2), (-22.4, 23)], .03); yatay(B, DK, [(-28, -24.9), (-14, -24.9), (-14, -19.2), (-22.4, -19.2), (-22.4, 5.5), (-28, 5.5)], .03); yatay(B, DK, [(14, -24.9), (24, -24.9), (24, -19.2), (14, -19.2)], .03)
    onur(B, -18.5, -16.8); onur(B, 20.4, -13.6); onur(B, -18.5, 20.6, False, .6); onur(B, 20.4, 20.6, False, 2.0)
    for x, z, l, y_ in ((-14.6, 17.4, 2.1, .5), (-13.2, 14.2, 1.8, 1.2), (15.6, 15.6, 2.3, 2.2)): devrik(B, M1, x, z, .04, .48, l, y_)
    # güneybatı sütununun çevresindeki sıra: üstüne oyun tahtası kazınmış
    for a, b, w, d in ((-18.5, 23.0, 4.6, .5), (-16.0, 20.6, .5, 4.3), (-18.5, 18.2, 4.6, .5)): B.box(OT, (a, .24, b), (w, .46, d))
    for i in range(6): [B.box('koyu', (-19.6 + i * .3, .474, 18.2 + q), (.09, .006, .09)) for q in (-.12, .12)]
    tak(B, -16, 25.6); tak(B, 17, 25.6)
    # güney teras duvarı
    for a, b, s in ((-20.4, -19.4, 1), (-12.6, 13.6, 2), (20.4, 24.6, 3)): yd(B, (a, 26.9), (b, 26.9), .75, 1.2, y=0, s=s, am=.3 if b - a > 4 else 0, dip=9)
    yd(B, (-28, 19.6), (-20.4, 26.9), .8, 1.1, s=6, am=.3, dip=8); yd(B, (24.6, 26.9), (24.6, -14.6), 1.3, 1.1, s=7, am=.7, dip=8); yd(B, (24.6, -21.8), (24.6, -25), 4.2, 1.1, s=8, am=.5, dip=1); yd(B, (-28, 14.9), (-28, 19.6), 1.0, 1.1, s=9, am=.4, dip=3)
    for x in (-19, -13): B.box(TS, (x, -1.6, 30), (.7, 3.4, 5.6)) and None
    # Tykhe tapınakçığı: dört kaide, yerde çatı taşı
    for x, z in ((.4, 15.4), (3.6, 15.4), (.4, 18.6), (3.6, 18.6)): B.box(OT, (x, .16, z), (1.15, .3, 1.15)); B.box(M1, (x, .85, z), (.86, 1.1, .86)); silme(B, (x, z), 1.06, 1.06, 1.42); r.random() < .5 and kolon(B, M1, x, z, 1.6, 3, .24, 'korint', True, False, 14, kir=r.uniform(.4, 1.1), kab=False)
    B.box(OT, (2, .1, 17), (4.6, .2, 4.6)); B.box(M1, (2, .5, 17), (1.2, .7, 1.2)); B.push(yercer(6.8, 18.4, .5, .04)); P = [(-1.5, 0), (1.5, 0), (1.35, .25), (.7, .5), (.3, 1.0), (0, 1.25), (-.3, 1.0), (-.7, .5), (-1.35, .25)]; kesit(B, M1, P, -.6, .6); B.box(M1, (0, .08, 0), (3.2, .2, 1.4)); B.pop()
    # batı revağı ve dükkânlar
    for i in range(6): z = 7.6 + i * 2.6; kolon(B, M1, -22.8, z, .04, 4.2, .27, 'dor', False, False, 16, kir=(.7, 2.1, 1.2, None, .5, 1.6)[i] or 3.2, kab=False)
    B.box(OT, (-22.8, .06, 14), (.8, .16, 17)); yd(B, (-27.8, 7), (-27.8, 14.9), 2.2, .7, s=11, dip=.5)
    # doğu yapısı (gymnasium) kalıntısı ve Kuzeydoğu Kapısı
    B.push(tr(24.6, 0, -18.2) @ ry(-pi / 2)); M = [B.box(OT, (s * 2.45, 2.0, 0), (1.5, 4.1, 1.8)) for s in (-1, 1)]; kemer(B, OT, -1.7, 1.7, 2.9, 2.9, 1.8, 0, 'kemer', .55, OT, False); [B.box(OT, (s * 2.45, 4.6, 0), (1.5, 1.15, 1.8)) for s in (-1, 1)]; B.box(M1, (0, 5.28, 0), (6.6, .24, 2.1)); [silme(B, (s * 2.45, 0), 1.7, 2.0, 2.7) for s in (-1, 1)]; B.pop()
    for i, x in enumerate((28, 33.5, 39, 44.5)):
        for j, z in enumerate((-8, -1.5, 5, 11.5)): iritas(B, MO, (x, z), (x + 4.4, z), r.uniform(.6, 2.0), .7, i * 9 + j, y=z1); iritas(B, TS, (x, z + 1), (x, z + 5.6), r.uniform(.5, 1.8), .7, 60 + i * 9 + j, y=z1)
    for x, z in ((-8, 4), (-3, -7), (9, 2), (13, 8), (-11, -4), (6, -11), (-7, 22), (10, 22)): B.box(OT, (x, .14, z), (1.3, .28, 1.3)); B.box(M1, (x, .75, z), (.92, r.uniform(.9, 1.15), .92)); silme(B, (x, z), 1.08, 1.08, 1.26) if r.random() < .7 else None
    # Bouleuterion
    basamak(B, (-28.6, 4, YB), (-23.2, 4, 0), 3.4, OT, .17, .8); yd(B, (-28, 15), (-28, 5.9), 1.4 + YB, .9, s=13, dip=.5, am=.8); yd(B, (-28, 2.1), (-28, -7), .9 + YB, .9, s=14, dip=.5, am=.6)
    O_.ciz(B, OT, DS, TS, merd=3, n=40, yik=.1, tohum=3, giris=0, kanat=True); e = O_.R1
    for a, b, h, s in (((-48, 15), (-48, -7), 4.6, 15), ((-28.9, 15), (-48, 15), 3.0, 16), ((-48, -7), (-28.9, -7), 3.6, 17)): yd(B, a, b, h, 1.0, y=YB, s=s, dip=1.5, am=1.0)
    yatay(B, DS, [(-47, -6), (-28.6, -6), (-28.6, 14), (-47, 14)], YB + .02); [B.box(MO, (-46, YB + 1.3, z), (3.4, 2.7, 3.4)) for z in (-4.6, 12.6)]
    levha(B, -31, 7.6, pi / 2, YB + .03, 'BOULEUTERION'); levha(B, -12.6, 30, .0, z1(-12.6, 30), 'YUKARI|AGORA'); levha(B, -1.2, 21, .1, .03, 'TYKHAION'); levha(B, -15.2, -14, .3, .03, 'ONUR|SÜTUNU')
    # aşağıdan gelen cadde
    for i in range(22): z = 27.4 + i * .82; B.push(tr(-16 + r.uniform(-.1, .1), z1(-16, z) - .06, z) @ ry(r.uniform(-.03, .03))); [B.box(OT, (q + r.uniform(-.05, .05), 0, 0), (r.uniform(1.1, 1.28), .16, .78)) for q in (-1.3, 0, 1.3)]; B.pop()
    for s in (-1, 1): iritas(B, TS, (-16 + s * 3.0, 28), (-16 + s * 3.2, 44), 1.5, .8, 70 + s, y=z1, sira=3)
    bloklar(B, lambda x, z: 0, lambda q: (lambda a, b: (a, b) if min(abs(a + 16), abs(a - 17)) > 3 and (b > 21 or a > 21.5) and b > -12 else None)(q.uniform(-13, 23.4), q.uniform(-10, 25)), 34, 4, (OT, M1, TS), .4)
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if yk_(np.array(a), np.array(b)) > 1.6 and z1(a, b) < -1 else None)(q.uniform(-40, 40), q.uniform(29, 56)), 90, 5, (OT, TS, MO), .5); return B
def heroon():
    B = Builder(); r = random.Random(11); basamak(B, (-24.5, -20.9, YH), (-24.5, -6.4, 0), 3.6, OT, .172, 1.0)
    yatay(B, DK, [(-41.6, -41.6), (-20.4, -41.6), (-20.4, -21), (-41.6, -21)], YH + .03); yd(B, (-41, -21), (-26.6, -21), 6.7, 1.1, s=21, dip=.6, am=.3); yd(B, (-22.4, -21), (-20, -21), 6.6, 1.1, s=22, dip=.6, am=.1); yd(B, (-20.6, -21), (-20.6, -31.5), .7, .8, y=YH, s=23, dip=6, am=.2)
    for a, b in (((-22.5, -6.2), (-22.5, -21)), ((-26.5, -21), (-26.5, -6.2))): M, L = cerceve(a, b, 0); B.push(M); f = (lambda x: .6 + YH * x / L) if a[0] > -24 else (lambda x: .6 + YH * (1 - x / L)); nisduv(B, TS, L, -.6, f, .5, [], TS, TK, TK, adim=1); B.pop()
    yd(B, (-41.6, -41.6), (-41.6, -21), 2.4, 1.0, y=YH, s=24, dip=3, am=.8); yd(B, (-20.4, -41.6), (-41.6, -41.6), 3.2, 1.0, y=YH, s=25, dip=1, am=.8)
    # anıt: basamak, yüksek taban, dans eden kızlar kuşağı, üstte tapınakçık; toplam ~14 m
    B.push(tr(HX, YH, HZ)); w, d = 7.6, 7.0
    for i in range(4): B.box(OT, (0, .16 + i * .3, 0), (w + 2.4 - i * .6, .32, d + 2.4 - i * .6))
    y = 1.2; B.box(TS, (0, y + 1.7, 0), (w, 3.4, d)); silme(B, (0, 0), w + .4, d + .4, y + .1); silme(B, (0, 0), w + .5, d + .5, y + 3.4); y += 3.62
    B.box(OT, (0, y + .75, 0), (w - .5, 1.5, d - .5)); hw, hd = (w - .5) / 2, (d - .5) / 2
    def kiz(k):   # uçuşan etekli, el ele, bir ayağı önde
        s = 1 if k % 2 else -1; return [((0, .56, 0), (0, .74, .02), .085, .1), ((0, .74, .02), (0, .86, .02), .1, .09), ((s * .02, .94, .03), (s * .02, .99, .03), .058, .06), ((0, .5, 0), (-s * .1, .06, 0), .11, .15), ((-s * .06, .34, .0), (-s * .3, .1, 0), .08, .06), ((s * .04, .4, .02), (s * .12, .06, .04), .08, .06), ((.08, .84, .01), (.24, .74 + .1 * (k % 3), .02), .038, .03), ((.24, .74 + .1 * (k % 3), .02), (.39, .8, .0), .03, .028), ((-.08, .84, .01), (-.24, .68 + .1 * ((k + 1) % 3), .02), .038, .03), ((-.24, .68 + .1 * ((k + 1) % 3), .02), (-.39, .8, .0), .03, .028), ((-s * .2, .5, 0), (-s * .34, .3, 0), .03, .05)]
    k = 0
    for M, L, n in ((tr(0, 0, hd), 2 * hw, 6), (tr(hw, 0, 0) @ ry(pi / 2), 2 * hd, 4), (tr(-hw, 0, 0) @ ry(-pi / 2), 2 * hd, 4)):
        B.push(M); B.box(M1, (0, y + .72, 0), (L - .1, 1.24, .08))
        for i in range(n): B.push(tr((i - (n - 1) / 2) * L / n, y + .14, .06) @ sc(1.12)); heykel(B, M1, kiz(k), .028, .035); B.pop(); k += 1
        B.pop()
    y += 1.5; silme(B, (0, 0), w, d, y + .08); y += .3; B.box(TS, (0, y + .55, 0), (w - .8, 1.1, d - .8)); silme(B, (0, 0), w - .3, d - .3, y + 1.1); y += 1.38
    ww, dd, hh = 5.2, 5.6, 4.5; B.push(tr(0, y, 0)); duv = lambda a, b, O=(): (lambda M, L: (B.push(M), nisduv(B, OT, L, -.05, hh, .55, list(O), OT, M1, OT, adim=1.3), B.pop()))(*cerceve(a, b, 0)); q0, q1 = ww / 2, dd / 2
    duv((q0, q1 - 1.4), (q0, -q1)); duv((q0, -q1), (-q0, -q1)); duv((-q0, -q1), (-q0, q1 - 1.4)); M, L = cerceve((-q0, q1 - 1.4), (q0, q1 - 1.4), 0); B.push(M); nisduv(B, OT, L, -.05, hh, .5, [dict(x0=1.6, x1=L - 1.6, y0=0, y1=3.3, b='duz')], OT, M1, OT, adim=1.3); B.pop()
    B.box(OT, (0, .05, 0), (ww, .2, dd)); [B.box(OT, (s * (q0 - .28), hh / 2, q1 - .75), (.56, hh, 1.4)) for s in (-1, 1)]; [baslik(B, M1, s * (q0 - .28), q1 - .3, hh - .6, .27, .6, 'korint') for s in (-1, 1)]
    B.push(tr(0, 0, q1 - .3)); sacak(B, M1, -q0, q0, hh, .26, .95); B.pop(); [(B.push(tr(s * (q0 - .27), 0, 0) @ ry(pi / 2)), sacak(B, M1, -q1 + .3, q1 - .3, hh, .26, .95), B.pop()) for s in (-1, 1)]; B.push(tr(0, 0, -q1 + .3)); sacak(B, M1, -q0, q0, hh, .26, .95); B.pop()
    B.box(OT, (-1.5, hh + 1.15, .4), (1.9, .5, 1.3), (0, .1, 0)); B.box(OT, (1.7, hh + 1.12, -1.2), (1.3, .42, 1.5)); B.pop(); B.pop()
    levha(B, -24.8, -28.2, -pi / 2 + .4, YH + .04, 'KUZEYBATI|HEROONU'); bank(B, -23, -39.6, 0, YH + .04); bloklar(B, lambda x, z: YH, lambda q: (lambda a, b: (a, b) if max(abs(a - HX) - 5.6, abs(b - HZ) - 5.4) > 0 and a < -28 else None)(q.uniform(-40, -28), q.uniform(-40.6, -22.4)), 14, 6, (OT, TS), .36)
    for i, (x, z, g) in enumerate(((-52, -20, 2.2), (-14, -46, 1.8), (6, -48, 2.4), (30, -55, 2.6), (40, -36, 1.7), (12, -56, 2.0), (-34, -52, 2.8), (52, -30, 1.4), (90, -66, 2.4), (94, -36, 1.9), (110, -34, 1.6), (34, 30, 1.8), (-40, 26, 2.0), (16, 40, 1.6))): kayac(B, KY, x, z1(x, z) - .3, z, g, g * r.uniform(.6, .95), i + 3, 14)
    return B
def dor():
    B = Builder(); r = random.Random(17); cx, zb, zf = 67, -57.5, -48.5; a0, a1 = cx - 6.4, cx + 6.4; yatay(B, DK, [(57.4, -59.6), (77.6, -59.6), (77.6, -42), (57.4, -42)], YF + .03)
    # Geç Hellenistik çeşme evi: U planlı, avluya bakan Dor sütunları, arkada akan su
    for a, b, h in (((a1, zf), (a1, zb), 4.35), ((a1, zb), (a0, zb), 4.35), ((a0, zb), (a0, zf), 4.35)): yd(B, a, b, h, .75, y=YF, am=0, dip=1.5)
    X = [a0 + 2.9 + i * (a1 - a0 - 5.8) / 4 for i in range(5)]; S = [(x, zb + 3.3) for x in X] + [(x, z) for x in (X[0], X[-1]) for z in (zb + 5.0, zb + 6.7, zf - .4)]
    for x, z in S: kolon(B, M1, x, z, YF + .3, 3.35, .24, 'dor', False, True)
    B.box(OT, (cx, YF + .14, zb + 3.3), (X[-1] - X[0] + .8, .32, .8)); [B.box(OT, (x, YF + .14, (zb + 3.3 + zf) / 2 + .1), (.8, .32, zf - zb - 3.0)) for x in (X[0], X[-1])]
    B.push(tr(0, YF, zb + 3.3)); sacak(B, M1, X[0] - .3, X[-1] + .3, 3.65, .24, .85); B.pop()
    for x in (X[0], X[-1]): B.push(tr(x, YF, 0) @ ry(-pi / 2)); sacak(B, M1, zb + 3.3, zf - .1, 3.65, .24, .85); B.pop()
    n = 9; [B.box(M1, (X[0] + (X[-1] - X[0]) * (i + .5) / n, YF + 4.12, zb + 3.56), (.24, .36, .08)) for i in range(n)]
    B.box(OT, (cx, YF + .5, zb + 2.35), (a1 - a0 - 1.5, 1.0, .3)); B.box(M1, (cx, YF + 1.02, zb + 2.35), (a1 - a0 - 1.5, .12, .44)); B.face('su', [(a0 + .75, YF + .86, zb + 2.2), (a1 - .75, YF + .86, zb + 2.2), (a1 - .75, YF + .86, zb + .75), (a0 + .75, YF + .86, zb + .75)], [(0, 0), (11, 0), (11, 1.5), (0, 1.5)], toward=V(cx, 99, zb))
    for x in (cx - 3, cx, cx + 3): B.box(M1, (x, YF + 1.9, zb + .82), (.5, .34, .22)); B.face('su', [(x - .12, YF + .86, zb + 1.12), (x + .12, YF + .86, zb + 1.12), (x + .1, YF + 1.86, zb + .94), (x - .1, YF + 1.86, zb + .94)], toward=V(x, YF + 1.5, 9))
    for s, x0, x1 in ((-1, a0 + .7, X[0]), (1, X[-1], a1 - .7)): B.box(boya('#d8cdbb', 'tas'), ((x0 + x1) / 2, YF + 4.62, (zb + zf) / 2 + .3), (abs(x1 - x0) + 1.0, .2, zf - zb))
    B.box(boya('#d8cdbb', 'tas'), (cx, YF + 4.62, zb + 1.65), (a1 - a0 - 1, .2, 3.9)); levha(B, 74.6, -46, -.4, YF + .03, 'DOR|ÇEŞMESİ'); bank(B, 67, -43.4, pi, YF + .03)
    # Neon Kütüphanesi: bugün koruma yapısının içinde; nişli arka duvar, mozaik
    x0, x1, z0, z9 = 58, 77, -75, -63; y = YL_; KP = boya('#cfc6b6', 'siva'); O = [dict(x0=1.6, x1=5.6, y0=0, y1=2.6, b='duz')]
    for a, b, Oq, t in (((x0, z9), (x1, z9), [dict(x0=3, x1=6, y0=0, y1=2.7, b='duz'), dict(x0=8, x1=11, y0=1.0, y1=2.7, b='duz'), dict(x0=13, x1=16, y0=1.0, y1=2.7, b='duz')], .35), ((x1, z9), (x1, z0), [], .35), ((x1, z0), (x0, z0), [], .35), ((x0, z0), (x0, z9), [], .35)): M, L = cerceve(a, b, y); B.push(M); nisduv(B, KP, L, -2.2, 4.7, t, Oq, KP, 'ahsap', KP); B.pop()
    for a in (66, 71): B.push(tr(a, y, z9 - .18)); [B.box('demir', (0 + i * .5, 1.85, 0), (.05, 1.8, .05)) for i in range(7)]; B.pop()
    kirma(B, x0, x1, z0, z9, y + 4.7, 2.6, .7, .18, 'ahsap', boya('#a8705a', 'kiremit')); yatay(B, DS, [(x0 + .3, z0 + .3), (x1 - .3, z0 + .3), (x1 - .3, z9 - .1), (x0 + .3, z9 - .1)], y + .02); B.face('img:mozaik', [(61, y + .04, -65), (74, y + .04, -65), (74, y + .04, -71.4), (61, y + .04, -71.4)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(67, 99, -68))
    B.push(tr(x0 + 1, y, z0 + 1.7)); N = [dict(x0=1.4 + i * 2.45, x1=2.7 + i * 2.45, y0=1.75, y1=3.0 if i % 2 else 3.4, b='kemer' if i == 3 else 'duz', kor=.7) for i in range(6)]; nisduv(B, TS, 17, 0, 3.95, 1.2, N, M2, M1, OT, adim=1.5); B.box(OT, (8.5, .55, .3), (17, 1.1, .6)); B.box(M1, (8.5, 1.15, .34), (17.1, .14, .74)); B.box(M1, (8.5, 4.0, .02), (17.1, .16, 1.5)); [B.box(M2, (1.05 + i * 2.45, 2.4, .06), (.3, 2.3, .14)) for i in range(7)]; B.pop()
    levha(B, 73, -65.6, -.5, y + .04, 'NEON|KÜTÜPHANESİ'); return B
def tiyatro():
    B = Builder(); r = random.Random(23); T.ciz(B, OT, DS, TS, merd=9, n=96, yik=.34, tohum=9, giris=3, kanat=True); B.push(yercer(T.cx, T.cz, 0, T.y)); L = 46; O = [dict(x0=L / 2 - w / 2 + c, x1=L / 2 + w / 2 + c, y0=0, y1=1.9, b='duz') for c, w in ((-14, 1.5), (-7, 1.6), (0, 2.2), (7, 1.6), (14, 1.5))]
    M, _ = cerceve((L / 2, 16.4), (-L / 2, 16.4), 0); B.push(M); nisduv(B, TS, L, -1, lambda x: max(2.5 if any(o['x0'] - .5 < x < o['x1'] + .5 for o in O) else 1.0, 3.0 + 1.7 * float(gur(x * .3, 4, 0, 6))), 1.3, O, TS, M1, MO, adim=.9); B.pop()
    for c in (-10.5, -3.5, 3.5, 10.5): B.box(OT, (c, .55, 14.2), (2.4, 1.1, 1.1)); silme(B, (c, 14.2), 2.6, 1.3, 1.1); [kolon(B, M1, c + s * .7, 14.2, 1.35, 4, .24, 'korint', True, False, 14, kir=r.uniform(.4, 2.2), kab=False) for s in (-1, 1)]
    [devrik(B, M1, r.uniform(-18, 18), r.uniform(6, 12.4), .03, .25, r.uniform(1, 2.6), r.uniform(0, 3)) for _ in range(9)]; B.pop()
    bloklar(B, lambda x, z: YT, lambda q: (lambda a, b: (a, b) if abs(a - 138) > 4 and np.hypot(a - T.cx, b - T.cz) > 6 else None)(q.uniform(118, 158), q.uniform(-60, -50)), 46, 8, (OT, M1, TS), .45); levha(B, 129.6, -52.2, .3, YT, 'TİYATRO'); return B
def model(): return {'cesme': cesme_(), 'agora': agora(), 'heroon': heroon(), 'dor': dor(), 'tiyatro': tiyatro()}
def serp(r):
    P = [(AG, 1.4), (HP, 1.4), (BP, 1.6), ([(57, -60), (78, -60), (78, -41), (57, -41)], .6), (LP, 1.2), ([(-24, -32), (25, -32), (25, -24), (-24, -24)], .6), ([(26.5, -10), (50, -10), (50, 18), (26.5, 18)], .2), ([(112, -48), (164, -48), (164, -42), (112, -42)], 0)]; L = []
    bos = lambda x, z: float(yk_(np.array(x), np.array(z))) > .7 and all(float(cokuz(np.array(x), np.array(z), p)) > q for p, q in P) and np.hypot(x - T.cx, z - T.cz) > T.R1 + 1 and not (abs(x - T.cx) < 26 and -62 < z < -42)
    for _ in range(9000): x, z = r.uniform(-56, 186), r.uniform(-108, 62); bos(x, z) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.18, .46), r.uniform(.9, 1.1)))
    for _ in range(520): x, z = r.uniform(-120, 220), r.uniform(-150, 110); bos(x, z) and float(yk_(np.array(x), np.array(z))) > 2.4 and L.append((r.choice((7, 7, 15, 15, 7, 11)), x, z, r.uniform(.6, 1.6) if r.random() < .86 else r.uniform(2.2, 4.2), 1))
    for _ in range(1300): a, q = r.uniform(0, 2 * pi), r.uniform(150, 720); x, z = q * cos(a), q * math.sin(a); (z > 60 or r.random() < .35) and L.append((r.choice((6, 7, 11, 10, 7)), x, z, r.uniform(2.5, 7), .85))
    return L
DURAK = [('kapi', -16, None, 31), ('tykhe', 2, .04, 21.4), ('sutun', -14.6, .04, -15), ('cesme', 0, .04, -16.6), ('tunel', 17.9, .04, -21.6), ('boule', -33, YB + .04, 4), ('heroon', HX + 4.4, YH + .04, HZ + 8.0), ('dor', 67, YF + .04, -46.4), ('neon', 63, YL_ + .05, -67), ('tiyatro', 138, YT + .06, -58)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
