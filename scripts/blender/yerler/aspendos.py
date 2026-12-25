"""Aspendos (Antalya, Serik): sahne binası ayakta kalan Roma tiyatrosu, akropolis tepesinde çeşme cephesi ve bazilika kalıntısı, ovada su kemeri.
Kaynak: docs/YENILEME-AKDENIZ.md. Çap yaklaşık 96 m, sahne cephesi yaklaşık 22-24 m yüksek. Oturma sırası sayısı (20 + 21), pencere sayıları, sahne duvarındaki eksiklerin yeri ve tepedeki yapıların uzaklığı yaklaşıktır.
Eksenler: gerçekte doğuya bakan cephe burada +z yönündedir; kuzey +x."""
from akd_kit import *
YASAK = {'koyu', 'deniz', 'su'}; SA = boya('#c6c1b9', 'kesme'); SB = boya('#b3aca2', 'kesme'); OT = boya('#ddd3bf', 'kirectasi'); KG = boya('#b5a68e', 'kesme')
T = Tiyatro(0, 0, 0, 0, 12.0, [20, 21], RS=.72, HS=.40, PO=1.1, asa=.1, diaz=2.0, dh=1.1, on=1.1); RG = T.R1; RD = RG + 3.9; HG = T.H; ZC = 22.5; HC = 23.6
TP = (4, -132); BAS = (0, 0, 64, 0); SINIR = [(-54, 76), (74, 76), (98, 20), (98, -60), (60, -176), (-44, -176), (-60, -100), (-60, 0)]
YOL = [([(0, 74), (0, 50), (0, 24)], 5), ([(6, 48), (52, 40), (76, 4), (78, -44), (58, -88), (30, -112), (8, -122)], 3.2), ([(0, 30), (-36, 28)], 4), ([(0, 30), (36, 28)], 4)]; EG, yk_ = yolag(YOL)
ISIK = {'cavea': (4096, 28), 'sahne': (4096, 30), 'tepe': (2048, 24)}; GUNES = ((.45, .62, .6), 3.1, (1, .95, .85)); TAVAN = 300
LAMBA = [(s * 39, 5, z, 420, (1, .85, .65), .3) for s in (-1, 1) for z in (12, 18.5)] + [(x, 6, 17.7, 260, (1, .88, .7), .3) for x in (-16, 0, 16)] + [(46.2 * cos(a), HG + 3.4, -46.2 * math.sin(a), 90, (1, .88, .7), .3) for a in np.linspace(.15, pi - .15, 9)]
YK = np.array(EG[1][0], float)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = .2 * fgur(x * .06, z * .06, 0, 1); d = np.hypot((x - 2) / 1.15, z + 118); T_ = yumusak((104 - d) / 62) * 27.5 + 1.0 * fgur(x * .05, z * .05, 0, 2) * yumusak((110 - d) / 30); dz = np.hypot((x - TP[0]) / 1.2, z - TP[1]); T_ = T_ * (1 - yumusak((44 - dz) / 14)) + 27.5 * yumusak((44 - dz) / 14); h = h + T_
    q, s = yakinlik(YK, x, z); u = s; yy = 27.5 * yumusak((u - .24) / .7); k = yumusak((6.5 - q) / 4.5); h = h * (1 - k) + yy * k
    a = np.maximum(np.abs(x) - 54, np.abs(z - 40) - 36); h = np.where(z > -4, h * yumusak(a / 14), h); h = T.zemin(h, x, z, dolgu=9.0, on_=60, tepe=2)
    R = np.hypot(x, z); h = np.where((R > RG - .2) & (R < RD - 1.0) & (z < 4.5), HG - .35, h); h = np.where((np.abs(x) < 52) & (z >= 3.6) & (z < 60), np.minimum(h, -.03), h)
    r = np.hypot(x, z); return h + yumusak((r - 420) / 1200) * 90 * (1 + fgur(x * .002, z * .002, 0, 5)) * yumusak((r - 500) / 900) + yumusak((x - 900) / 2200) * 420 * (.6 + .8 * fgur(x * .0014, z * .0014, 0, 8))
z1 = sf(zemin); renk = akrenk(yk_, None, .5, ot=('#76833f', '#b3a35c'), uz=('#6a8044', 200, 340)); ARAZI = dict(cx=8, cz=-45, yari=150, R=3000, n=330, mal='cim', isik=150)
def cavea_():
    B = Builder(); T.ciz(B, OT, OT, SA, merd=11, n=96, yik=0, giris=5, kanat=True); n = 52; A = np.linspace(-.02, pi + .02, n + 1); P = lambda R, a, h: (R * cos(a), h, -R * math.sin(a))
    for a, b in zip(A, A[1:]):   # üst galeri: içte kemer dizisi, arkada duvar, üstte tonoz
        c = (a + b) / 2; w = (b - a) * RG; B.face(OT, [P(RG, a, HG), P(RG, b, HG), P(RD, b, HG), P(RD, a, HG)], [(a * RG, 0), (b * RG, 0), (b * RD, 3.9), (a * RD, 3.9)], toward=V(0, 999, 0))
        B.push(tr(*P(RG + .75, c, 0)) @ ry(c - pi / 2)); x = w / 2 * 1.014; kemer(B, SA, -x + .42, x - .42, HG, HG + 2.6, .75, .75, 'kemer', .55, ayak=True); [B.box(OT, (s * (x - .22), HG + 2.62, .38), (.5, .2, .86)) for s in (-1, 1)]; B.box(SA, (x, HG + 3.4, .15), (.8, 1.36, .6)); B.pop()
        B.face(SA, [P(RD, a, HG - .4), P(RD, b, HG - .4), P(RD, b, HG + 4.1), P(RD, a, HG + 4.1)], [(a * RD, 0), (b * RD, 0), (b * RD, 4.5), (a * RD, 4.5)], toward=V(0, HG, 0)); B.face(SB, [P(RD + .8, a, -1), P(RD + .8, b, -1), P(RD + .8, b, HG + 4.6), P(RD + .8, a, HG + 4.6)], [(a * RD, 0), (b * RD, 0), (b * RD, HG + 5.6), (a * RD, HG + 5.6)], toward=V(*P(RD * 9, c, HG)))
        r0, r1 = RG + .72, RD; m = 8; Q = [((r0 + r1) / 2 + (r1 - r0) / 2 * cos(t), HG + 2.7 + 1.35 * math.sin(t)) for t in np.linspace(0, pi, m + 1)]; [B.face(KG, [P(u[0], a, u[1]), P(u[0], b, u[1]), P(v[0], b, v[1]), P(v[0], a, v[1])], [(a * RD, i * .6), (b * RD, i * .6), (b * RD, i * .6 + .6), (a * RD, i * .6 + .6)], toward=V(*P((r0 + r1) / 2, c, HG + 2))) for i, (u, v) in enumerate(zip(Q, Q[1:]))]
        B.face(KG, [P(RG, a, HG + 4.6), P(RG, b, HG + 4.6), P(RD + .8, b, HG + 4.6), P(RD + .8, a, HG + 4.6)], [(a * RG, 0), (b * RG, 0), (b * RD, 4.7), (a * RD, 4.7)], toward=V(0, 999, 0)); B.face(SA, [P(RG, a, HG + 4.0), P(RG, b, HG + 4.0), P(RG, b, HG + 4.6), P(RG, a, HG + 4.6)], toward=V(0, HG + 4, 0))
    for a, s in ((A[0], 1), (A[-1], -1)): B.push(tr(*P(RG, a, 0)) @ ry(a)); B.box(SA, ((RD - RG + .8) / 2, HG / 2 + 2, s * .0 + (.25 if s > 0 else -.25)), (RD - RG + .8, HG + 5.2, .5)); B.pop()
    return B
def sahne_():
    B = Builder(); W = 31.0; ic = 13.4; SK = 1.5; kap = [(-18.5, 2.0, 3.6), (-9.6, 2.2, 4.0), (0, 2.9, 5.0), (9.6, 2.2, 4.0), (18.5, 2.0, 3.6)]
    # sahne iç duvarı (seyirciye bakan yüz -z): üç kuşak
    B.push(tr(W, 0, ic) @ ry(pi)); L = 2 * W; O = [dict(x0=W + x - w / 2, x1=W + x + w / 2, y0=SK, y1=SK + h) for x, w, h in kap]; nx = [-25.5, -14, -4.9, 4.9, 14, 25.5]
    nisduv(B, SA, L, -.2, 9.4, 1.5, O + [dict(x0=W + x - .8, x1=W + x + .8, y0=SK + 2.2, y1=SK + 4.4, b='kemer', kor=.7) for x in nx], SB, OT, uclar=False); nisduv(B, SA, L, 9.4, 17.4, 1.5, [dict(x0=W + x - .9, x1=W + x + .9, y0=11.4, y1=13.6, b='kemer' if i % 2 else 'duz', kor=.7) for i, x in enumerate((-25.5, -18.5, -14, -9.6, -4.9, 0, 4.9, 9.6, 14, 18.5, 25.5))], SB, OT, uclar=False); nisduv(B, SB, L, 17.4, HC, 1.5, [dict(x0=W + x - .5, x1=W + x + .5, y0=19.4, y1=20.8) for x in range(-27, 28, 6)], SB, uclar=False)
    for o in O: soveler(B, OT, o, .32, .12, alt=False)
    B.push(tr(0, 0, 0)); [profil(B, OT, a, b, [(-.2, y), (.1, y), (.16, y + .3), (.5, y + .5), (.56, y + .8), (-.2, y + .8)]) for y, S in ((8.6, ((0, 9), (12, 27), (33, 41), (44, 62))), (16.6, ((0, 17), (21, 40), (47, 62)))) for a, b in S]; B.pop()
    for x in nx: B.box(OT, (W + x, SK + 1.0, .45), (3.4, 2.0, .9)); [B.box(OT, (W + x + s * 1.15, SK + 6.6, .3), (.5, .5, .9)) for s in (-1, 1)]
    for i, x in enumerate((-18.5, -9.6, 9.6, 18.5)): B.push(tr(W + x - 1.9, 0, .75)); alinlik(B, OT, 3.8, 14.9, .95, .8, .3); B.pop(); [B.box(OT, (W + x + s * 1.5, 14.7, .4), (.6, .5, .9)) for s in (-1, 1)]
    B.push(tr(W - 5.4, 0, .9)); alinlik(B, OT, 10.8, 15.3, 2.3, 1.0, .45); B.pop(); B.push(tr(W, 16.1, .5)); heykel(B, OT, [((0, 0, 0), (0, .55, .05), .24, .2), ((0, .55, .05), (0, .95, .05), .2, .24), ((0, 1.2, .08), (0, 1.28, .08), .13, .14), ((-.2, .85, .05), (-.7, 1.05, .1), .08, .06), ((.2, .85, .05), (.7, 1.05, .1), .08, .06)], .06); B.pop(); B.pop()
    # sahne döşemesi ve basamakları
    B.box('eski-ahsap', (0, SK - .06, 10.45), (48, .12, 5.9)); B.box(OT, (0, SK / 2 - .1, 7.65), (48, SK - .02 + .2, .3)); [B.box(OT, (s * 23.85, SK / 2 - .1, 10.45), (.3, SK + .18, 5.9)) for s in (-1, 1)]; [B.box(OT, (0, SK * (5 - k) / 6 / 2, 7.35 - .3 * k), (3.6, SK * (5 - k) / 6, .3)) for k in range(5)]
    # sahne binasının içi: iki duvar arasında uzun salon
    yatay(B, DS, [(-W, ic + 1.5), (W, ic + 1.5), (W, ZC - 1.8), (-W, ZC - 1.8)], .02)
    for x, w, h in kap: [B.box(OT, (x, SK * (5 - k) / 5 / 2, ic + 1.66 + .32 * k), (w + .6, SK * (5 - k) / 5, .32)) for k in range(5)]
    # dış cephe
    B.push(tr(-W, 0, ZC)); O = [dict(x0=W + x - w / 2, x1=W + x + w / 2, y0=0, y1=h) for x, w, h in ((0, 2.7, 4.4), (-10.5, 1.6, 3.0), (10.5, 1.6, 3.0), (-21.5, 1.6, 3.0), (21.5, 1.6, 3.0))]
    nisduv(B, SA, L, -1, 6.4, 1.8, O, SB, OT, uclar=False); nisduv(B, SA, L, 6.4, 13.0, 1.8, [dict(x0=W + x - .85, x1=W + x + .85, y0=8.0, y1=10.9, b='kemer') for x in np.linspace(-26, 26, 9)], SB, OT, uclar=False); nisduv(B, SA, L, 13.0, 18.6, 1.8, [dict(x0=W + x - .75, x1=W + x + .75, y0=14.4, y1=16.6) for x in np.linspace(-26, 26, 9)], SB, OT, uclar=False); nisduv(B, SA, L, 18.6, HC + .4, 1.8, [dict(x0=W + x - .42, x1=W + x + .42, y0=20.4, y1=21.5) for x in np.linspace(-28, 28, 17)], SB, OT, uclar=False)
    [soveler(B, OT, o, .26, .1, alt=False) for o in O]; [profil(B, OT, 0, L, [(-.1, y), (.08, y), (.26, y + .22), (.26, y + .36), (-.1, y + .36)], False) for y in (6.3, 12.9, 18.5)]; [B.box(OT, (W + x, y, .3), (.42, .5, .75)) for y in (19.5, 22.6) for x in np.linspace(-29, 29, 18)]
    B.pop()
    # yan kanatlar: kapalı giriş dehlizi
    for s in (-1, 1):
        a, b = s * W, s * (RD + .8); x0, x1 = min(a, b), max(a, b); H = 17.6; kx = s * 36.5
        B.push(tr(x0, 0, ZC)); o = dict(x0=kx - x0 - 1.5, x1=kx - x0 + 1.5, y0=0, y1=3.6, b='kemer'); nisduv(B, SA, x1 - x0, -1, 7, 1.6, [o], SB, OT); soveler(B, OT, o, .3, .1, alt=False); nisduv(B, SA, x1 - x0, 7, H, 1.6, [dict(x0=q, x1=q + 1.3, y0=9.4, y1=11.6, b='kemer') for q in (3.4, 8.2, 13)], SB, OT); profil(B, OT, 0, x1 - x0, [(-.1, H - .3), (.1, H - .3), (.3, H), (.3, H + .2), (-.1, H + .2)]); B.pop()
        z0 = 4.6; xo = s * (RD + .8); M = tr(xo, 0, ZC - 1.6) @ ry(pi / 2) if s > 0 else tr(xo, 0, z0) @ ry(-pi / 2); B.push(M); nisduv(B, SB, ZC - 1.6 - z0, -1, H, 1.2, [], SB, uclar=True); B.pop()   # dış yan duvar
        M = tr(a, 0, z0) @ ry(-pi / 2) if s > 0 else tr(a, 0, ZC - 1.6) @ ry(pi / 2); B.push(M); L2 = ZC - 1.6 - z0; o = dict(x0=.9, x1=4.1, y0=0, y1=3.2, b='kemer') if s > 0 else dict(x0=L2 - 4.1, x1=L2 - .9, y0=0, y1=3.2, b='kemer'); nisduv(B, SA, L2, -1, H, 1.2, [o], SB, OT); soveler(B, OT, o, .28, .1, alt=False); B.pop()
        xa, xb = sorted((s * (W + 1.2), s * (RD - .4))); yatay(B, DS, [(xa, z0), (xb, z0), (xb, ZC - 1.6), (xa, ZC - 1.6)], .02); B.push(tr(0, 0, 0)); tonoz(B, KG, xa, xb, z0, ZC - 1.6, 5.2, 'kemer', 14); B.pop(); [[B.face(SB, [(xa, y_, z), (xb, y_, z), (xb, y_ + 3, z), (xa, y_ + 3, z)], toward=V(0, y_, 12)) for y_ in np.arange(0, 14, 3.0)] for z in (z0 + .02,)]
        B.box(KG, ((x0 + x1) / 2, H - .1, (z0 + ZC) / 2 - .4), (x1 - x0 - .2, .3, ZC - z0 - 1.4)); B.push(tr(x0, 0, z0) @ np.eye(4)); B.pop(); B.push(tr(x1, 0, z0) @ ry(pi)); duvar(B, SB, x1 - x0, -1, H + .2, []); B.pop()
        yatay(B, DS, [(s * 12, 3.6), (s * W, 3.6), (s * W, ic), (s * 12, ic)] if s > 0 else [(-W, 3.6), (-12, 3.6), (-12, ic), (-W, ic)], .015)
        B.push(tr(s * W - (.0 if s > 0 else 0), 0, ic) @ (ry(-pi / 2) if s > 0 else ry(pi / 2))); B.pop()
    yatay(B, DS, [(-12.1, 0), (12.1, 0), (12.1, 7.6), (-12.1, 7.6)], .012)
    levha(B, 7, 32, 0, 0, 'ASPENDOS|TİYATROSU'); bank(B, -12, 36, 0, 0); bank(B, 14, 36, 0, 0)
    return B
def tepe_():
    B = Builder(); x, z = TP; y = z1(x, z - 20)
    # anıtsal çeşme cephesi: iki kat, onar niş
    B.push(yercer(x - 16, z - 22, 0, z1(x, z - 22) - .1)); L = 32; f = lambda q: 13.4 + .9 * float(gur(q * .5, 1, 0, 3)); O = [dict(x0=2.1 + i * 5.96, x1=5.9 + i * 5.96, y0=1.4, y1=4.6 if i != 2 else 5.4, b='kemer', kor=1.0) if i != 2 else dict(x0=14.4, x1=17.6, y0=0, y1=4.0) for i in range(5)]; nisduv(B, SA, L, -1.5, 7.2, 1.9, O, SB, OT); nisduv(B, SA, L, 7.2, f, 1.9, [dict(x0=2.4 + i * 5.96, x1=5.6 + i * 5.96, y0=8.4, y1=10.4, b='kemer', kor=1.0) for i in range(5)], SB, OT, adim=1.4)
    [profil(B, OT, a, b, [(-.1, q), (.1, q), (.4, q + .3), (.4, q + .6), (-.1, q + .6)]) for q, a, b in ((6.8, 0, 13), (6.8, 17, 32), (12.2, 4, 19))]; [B.box(OT, (1.0 + i * 6, .6, 1.0), (1.3, 1.4, 1.8)) for i in range(6)]; B.pop()
    # bazilika ve pazar yapısı kalıntısı
    B.push(yercer(x + 32, z + 12, pi / 2, z1(x + 32, z))); g = lambda q: 9.5 + 1.2 * float(gur(q * .4, 2, 0, 5)); nisduv(B, SB, 26, -2, g, 1.8, [dict(x0=11.6, x1=14.4, y0=0, y1=5.2, b='kemer'), dict(x0=4, x1=5.8, y0=0, y1=2.8), dict(x0=20.2, x1=22, y0=0, y1=2.8), dict(x0=4.2, x1=5.6, y0=5, y1=6.4, b='kemer'), dict(x0=20.4, x1=21.8, y0=5, y1=6.4, b='kemer')], SB, OT, adim=1.4); B.pop()
    for i in range(5): iritas(B, SB, (x + 14 + i * 3.4, z + 13), (x + 14 + i * 3.4, z + 11.4), 1.0, .9, i, y=z1)
    iritas(B, SB, (x - 34, z + 10), (x - 34, z - 14), 1.6, 1.1, 4, y=z1); [temel(B, z1, x - 30 + 0, z - 10 + i * 7.4, pi / 2, 6.6, 6.2, 1.1, 0, KG, i, 'toprak') for i in range(3)]
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if yk_(np.array(a), np.array(b)) > 1 and abs(a - x + 30) > 5 and b > z - 17 and not (x + 27 < a < x + 34) else None)(q.uniform(x - 38, x + 40), q.uniform(z - 16, z + 24)), 70, 5, (SA, OT, SB), .4); levha(B, x - 6, z - 8, 0, z1(x - 6, z - 8), 'ÇEŞME|NYMPHAEUM'); bank(B, x + 16, z - 24, pi, z1(x + 16, z - 24)); levha(B, x + 20, z - 26, pi, z1(x + 20, z - 26), 'SU KEMERİ')
    return B
def uzak():
    U = Builder(); m = boya('#b79f7c', 'kesme'); r = random.Random(4)   # su kemeri: tepeden kuzeydeki dağlara; iki basınç kulesi
    P = [(66, -196), (150, -300), (560, -640), (900, -1060)]; KU = [(150, -300), (560, -640)]
    for (a, b), hy in zip(zip(P, P[1:]), (15, 13, 15)):
        M, L = cerceve(a, b); n = int(L / 6.6); ya, yb = max(z1(*a), 0) * 0 + 16, 16; B0 = 0; U.push(M)
        for i in range(n):
            if hy == 13 and r.random() < .3: continue
            x = (i + .5) * L / n; w = L / n; o = dict(x0=x - w / 2 + 1.1, x1=x + w / 2 - 1.1, y0=-6, y1=11.2, b='kemer', k=6); [(U.push(tr(0, 0, 1.4) if s > 0 else tr(2 * x, 0, -1.4) @ ry(pi)), duvar(U, m, w, -6, 16, [o], x0=x - w / 2, adim=9), U.pop()) for s in (1, -1)]; soge(U, m, o, 2.8, 1.4, esik=False); U.box(m, (x, 16.1, 0), (w, .3, 3.0))
        U.pop()
    for i, (x, z) in enumerate(KU):
        U.push(yercer(x, z, -.7, 0))
        for k, (w, h) in enumerate(((9, 12), (8, 22), (6.4, 31))): U.box(m, (0, h - 5.5 if k else 3, 0), (w, 11 if k else 18, w * .8))
        [U.box(m, (s * (9 + 4 * k), 12.5 - 1 + (2 - k) * 5.2, 0), (4, (2 - k) * 10 + 6, 3.4)) for s in (-1, 1) for k in range(3)]; U.pop()
    return U
def model(): return {'cavea': cavea_(), 'sahne': sahne_(), 'tepe': tepe_(), 'uzak-kemer': uzak()}
def serp(r):
    L = []; bos = lambda x, z: float(yk_(np.array(x), np.array(z))) > .8 and math.hypot(x, z) > RD + 2.5 and not (abs(x) < 51 and -2 < z < 24) and not (abs(x - TP[0]) < 40 and abs(z - TP[1]) < 27 and z < TP[1] - 18)
    for _ in range(5200): x, z = r.uniform(-62, 104), r.uniform(-180, 80); bos(x, z) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.25, .6), r.uniform(.9, 1.1)))
    for _ in range(190): x, z = r.uniform(-90, 130), r.uniform(-190, 90); bos(x, z) and float(yk_(np.array(x), np.array(z))) > 3 and not (abs(x - TP[0]) < 42 and abs(z - TP[1]) < 28) and not (abs(x) < 34 and z > 0) and L.append((r.choice((11, 11, 10, 7, 15, 7)), x, z, r.uniform(1.2, 2.2) if r.random() < .5 else r.uniform(4, 7), 1))
    for _ in range(700): a, k = r.uniform(0, 6.3), r.uniform(150, 420); L.append((r.choice((11, 5, 12, 10, 14)), k * cos(a), k * math.sin(a) - 40, r.uniform(4, 8), .92))
    return L
DURAK = [('cephe', 0, 0, 40), ('dehliz', 38, 0, 13), ('orkestra', 0, 0, 3), ('sahne', 0, 1.5, 10.4), ('oturma', 0, 9.4, -29.5), ('galeri', -46.3 * .72, HG, -46.3 * .69), ('cesme', 2, 27.4, -146), ('kemer', 24, 27.4, -160)]
