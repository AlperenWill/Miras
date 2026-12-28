"""Hattuşa: kerpiç sur, Büyük Tapınak, Aslanlı Kapı, Yerkapı ve tüneli, Kral Kapısı, Yazılıkaya. Güney = -z, batı = +x.
Gerçekte kapıların arası yüzlerce metredir; burada 78 m yarıçaplı bir yay üzerinde toplandı. Kaynak ölçüler: docs/YENILEME-KARADENIZ-IC-ANADOLU.md"""
from yer_kit import *
for _a in ('tanrilar', 'tanricalar', 'ana', 'tuthaliya', 'oniki', 'sarruma', 'kilic'): gy.TILE['img:' + _a] = 1.0; gy.MATS['img:' + _a] = ('#a9a192', .95, 0)
KR = 'kirectasi'; BAS = (3, 0, 44, .05); R0 = 78; SINIR = [(-86, 66), (74, 66), (92, 20), (96, -34), (70, -84), (30, -126), (-30, -126), (-70, -84), (-96, -34), (-92, 20)]
ISIK = {'kapilar': (2560, 40), 'yazili': (2048, 40), 'tapinak': (2048, 40), 'tunel': (1024, 64)}; GUNES = ((.55, .62, .35), 3.1, (1, .92, .8)); TAVAN = 400; YASAK = {'koyu'}
LAMBA = [(0, 7.4, z, 26, (1, .86, .66), .15) for z in range(-100, -64, 9)]; T0, TZ0, TZ1 = 5.2, -58.0, -114.0
def Hr(th): return 14.8 * yumusak((1.02 - np.abs(th)) / .62)
def zemin_(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z); th = np.arctan2(x, -z); d = r - R0; b = 5.2 * yumusak((-z - 14) / 40); p = np.where(d < 0, yumusak((d + 19) / 14.5) * .35 + .65 * np.clip((d + 19) / 14, 0, 1), .35 * yumusak((29 - d) / 24.5) + .65 * np.clip((29 - d) / 24, 0, 1)); h = b + Hr(th) * p
    h = h - 5 * yumusak((d - 24) / 60) * yumusak((1.6 - np.abs(th)) / .5) + .35 * fgur(x * .05, z * .05, 0, 3) * yumusak((np.hypot(x, z - 8) - 30) / 12) ; uz = np.hypot(x, z) - 130
    h = h + yumusak(uz / 260) * (38 * fgur(x * .0042, z * .0042, 0, 9) + 16) ; k = yumusak((3.2 - np.abs(x)) / 1.6); h = np.where((z < TZ0 + 7) & (z > -64) , h * (1 - k) + np.minimum(h, np.where(z > TZ0, T0, h)) * k, h); h = np.where((z < -100) & (z > -128), h * (1 - k) + np.where(z < TZ1 + 1, np.minimum(np.maximum(h, T0 - .2), T0), h) * k, h); return h
KAPI_Y = [(A, float(zemin_(np.array(R0 * sin(A)), np.array(-R0 * cos(A))))) for A in (1.15, -1.15)]
def zemin(x, z):   # Aslanlı Kapı ile Kral Kapısı düz sahanlıkta durur; söve heykelleri toprağa gömülmez
    x, z = np.asarray(x, float), np.asarray(z, float); h = zemin_(x, z)
    for A, y in KAPI_Y: d, l = np.abs(x * sin(A) - z * cos(A) - R0), np.abs(x * cos(A) + z * sin(A)); k = yumusak((13 - d) / 5) * yumusak((9 - l) / 5); h = h * (1 - k) + (y - .02) * k
    return h
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
kt = lambda th, d=0: ((R0 + d) * sin(th), -(R0 + d) * cos(th))
SAVASCI = [(0, 1.78, .02, 1.80, .17, .15, .13), (-.01, 1.92, -.02, 2.22, .165, .03, .12), (-.1, 1.95, -.3, 1.35, .07, .04, .06), (.13, 1.76, .2, 1.74, .05, .03, .14), (.0, 1.15, .0, 1.5, .19, .27, .14), (0, .86, 0, 1.12, .25, .19, .13), (.06, .8, .2, .1, .11, .07, .12), (-.06, .8, -.22, .1, .11, .07, .10), (.18, .07, .36, .05, .06, .04, .11), (-.24, .07, -.08, .05, .06, .04, .09), (.2, 1.46, .42, 1.28, .075, .06, .14), (.42, 1.28, .42, 1.62, .055, .06, .14), (-.2, 1.46, -.36, 1.12, .075, .055, .12), (-.36, 1.12, -.12, 1.02, .05, .05, .15), (-.12, 1.02, -.02, 1.58, .022, .022, .17), (-.08, 1.6, .1, 1.52, .05, .09, .17), (-.3, .95, .34, 1.06, .035, .03, .16), (.24, 1.1, .3, .72, .03, .012, .15), (0, 1.02, 0, 1.06, .2, .2, .15), (.08, 1.81, .09, 1.81, .022, .02, -.03)]
def aslan(B, mat, s=1):   # yüzü +z'ye bakan aslan ön yarısı; 2,3 m
    K = [(-.42, .05, -.42, .95, .19, .22, .42), (.42, .05, .42, .95, .19, .22, .42), (-.42, .07, -.42, .1, .23, .23, .62), (.42, .07, .42, .1, .23, .23, .62), (0, .75, 0, 1.15, .5, .62, .40), (0, 1.55, 0, 1.62, .62, .6, .5), (0, 1.62, 0, 1.75, .40, .38, .66), (-.42, 2.02, -.4, 2.05, .13, .1, .5), (.42, 2.02, .4, 2.05, .13, .1, .5), (0, 1.42, 0, 1.5, .24, .22, .86), (0, 1.62, 0, 1.72, .1, .08, .88), (-.18, 1.74, -.15, 1.74, .075, .07, -.12), (.18, 1.74, .15, 1.74, .075, .07, -.12), (-.13, 1.33, .13, 1.33, .06, .06, -.26), (-.3, .06, -.3, .16, .02, .02, -.08), (-.42, .06, -.42, .18, .02, .02, -.08), (.3, .06, .3, .16, .02, .02, -.08), (.42, .06, .42, .18, .02, .02, -.08)] + [(cos(a) * .56, 1.58 + sin(a) * .56, cos(a) * .4, 1.58 + sin(a) * .42, .035, .02, -.05) for a in np.linspace(-.6, pi + .6, 15)]
    kabart(B, mat, 1.5 * s, 2.35, 54, 84, K, uv=1)
def sfenks(B, mat):
    K = [(-.36, .05, -.36, .9, .17, .2, .4), (.36, .05, .36, .9, .17, .2, .4), (-.36, .07, -.36, .1, .2, .2, .58), (.36, .07, .36, .1, .2, .2, .58), (0, .7, 0, 1.2, .5, .5, .36), (0, 1.62, 0, 1.76, .3, .29, .6), (0, 1.6, 0, 1.95, .42, .36, .36), (-.4, 1.2, -.36, 1.7, .1, .13, .42), (.4, 1.2, .36, 1.7, .1, .13, .42), (0, 2.0, 0, 2.2, .3, .24, .42), (0, 1.56, 0, 1.68, .05, .045, .7), (-.12, 1.72, -.1, 1.72, .05, .05, -.05), (.12, 1.72, .1, 1.72, .05, .05, -.05), (-.08, 1.48, .08, 1.48, .03, .03, -.04), (-.4, 1.12, -.4, 1.14, .11, .11, .46), (.4, 1.12, .4, 1.14, .11, .11, .46)]
    kabart(B, mat, 1.4, 2.4, 44, 72, K, uv=1)
def kapi_(B, mat, der, tepe, ustx, ust_ok, kemerli=True, yuks=2.1):
    """Hitit kapısı: iki kule temeli ve iki uçta iki dev söveli geçit. Yerel: dışı +z, ortası 0"""
    e = lambda y: 1.62 * math.sqrt(max(0, 1 - (y / 5.4) ** 2))
    for s in (-1, 1):
        for z in (der / 2, -der / 2):
            Y_ = [0, .8, 1.6, 2.4, 3.0, tepe]; P = [(s * (e(y) + (.5 if y == 0 and 0 else 0)), y - .3 if y == 0 else y) for y in Y_] + [(s * 2.9, tepe * .96), (s * 3.0, -.3)]; kesit(B, mat, P, z - .55, z + .55)
        x0, x1 = s * 2.9, s * 9.5; iri = lambda a, b, h, t: iritas(B, mat, a, b, h, 1.3, t, 0, 3, 1.6, .5, 1.6); iri((x0, der / 2 + .2), (x1, der / 2 + .2), yuks, 3 + s); iri((x0, -der / 2 - .2), (x1, -der / 2 - .2), yuks, 5 + s); iri((s * 9.2, -der / 2), (s * 9.2, der / 2), yuks * .8, 7 + s); iri((s * 3.2, -der / 2 + .6), (s * 3.2, der / 2 - .6), yuks, 9 + s)
        B.box('tas', (s * 5.6, -1.52, 0), (8.0, 3.0, der + 1.4))   # temel: yamaçta duvar havada kalmasın
        B.box('toprak', (s * 6.2, yuks * .25, 0), (5.6, yuks * .6, der - .4))
    B.box('doseme', (0, -.48, 0), (3.4, 1.0, der + 1.6))
def koy(B, th, d=0): x, z = kt(th, d); B.push(tr(x, z1(x, z) + .05, z) @ ry(pi - th))                     # yerel +z = dışarı
A1, A2 = 1.15, -1.15
def kapilar():
    B = Builder(); koy(B, A1); kapi_(B, 'tas', 9, 3.5, 0, True); [(B.push(tr(s * 2.32, 0, 5.08)), aslan(B, 'tas'), B.pop()) for s in (-1, 1)]; B.pop()
    koy(B, A2); kapi_(B, 'tas', 9, 4.2, 0, True, yuks=2.4); B.push(tr(-2.45, .25, -3.93 - 1.13) @ ry(pi)); B.pop(); B.push(tr(1.55, .35, -3.0) @ ry(-pi / 2)); B.pop()
    # tanrı kabartması iç geçidin kente bakan yüzünde
    B.push(tr(2.5, .25, -5.08) @ ry(pi)); B.box('tas', (0, 1.35, -.06), (1.25, 2.9, .1)); kabart(B, 'tas', 1.2, 2.45, 60, 118, SAVASCI, uv=1); B.pop(); B.pop()
    koy(B, 0); kapi_(B, 'tas', 8, 3.0, 0, True, yuks=1.5); [(B.push(tr(s * 2.3, 0, -4.58) @ ry(pi)), sfenks(B, 'tas'), B.box('tas', (0, -1.5, .22), (1.44, 3.0, 1.06)), B.pop()) for s in (-1, 1)]; B.pop()
    # sur kalıntısı: yay boyunca çift sıra taş, kule çıkmaları
    n = 60; TH = [-1.95 + 3.9 * i / n for i in range(n + 1)]
    for i, (a, b) in enumerate(zip(TH, TH[1:])):
        m = (a + b) / 2
        if min(abs(m - A1), abs(m - A2), abs(m)) < .135: continue
        iritas(B, 'tas', kt(a, .9), kt(b, .9), 1.1, .8, i, z1, 2, 1.4, .55); iritas(B, 'tas', kt(b, -1.6), kt(a, -1.6), .8, .8, i + 99, z1, 1, 1.4, .3)
        if i % 5 == 2: p, q, u, v = kt(a, .9), kt(a, 4.4), kt(b, 4.4), kt(b, .9); iritas(B, 'tas', p, q, 1.0, .8, i + 200, z1, 2, 1.2, .6); iritas(B, 'tas', q, u, 1.0, .8, i + 300, z1, 2, 1.2, .5); iritas(B, 'tas', u, v, 1.0, .8, i + 400, z1, 2, 1.2, .6)
    # Yerkapı'nın taş kaplı dış yüzü ve iki merdiven
    for i in range(36):
        for j in range(12):
            a, b = -.5 + i / 36, -.5 + (i + 1) / 36; d0, d1 = 6 + j * 1.95, 6 + (j + 1) * 1.95; Q = [kt(a, d1), kt(b, d1), kt(b, d0), kt(a, d0)]
            if any(abs(p[0]) < 1.9 and p[1] < -99 for p in Q): continue
            B.face('moloz', [(p[0], z1(*p) + .07, p[1]) for p in Q], [(p[0], p[1] * 1.15) for p in Q], toward=V(0, 999, -200), smooth=True)
    for s in (-1, 1):
        for i in range(56): d = 28.6 - i * .42; p = kt(s * .44, d); B.push(tr(p[0], z1(*p) + .08, p[1]) @ ry(pi - s * .44)); B.box('tas', (0, 0, 0), (1.9, .3, .5)); B.pop()
    return B
def tunel():
    B = Builder(); w, h1, h = 1.05, 1.1, 3.2; ZA, ZB = TZ0 - 5.6, TZ1 + 11.5; n = 26; Z = sorted([TZ0 + (TZ1 - TZ0) * i / n for i in range(n + 1)] + [ZA, ZB], reverse=True)
    yatay(B, 'toprak', [(-w - .1, TZ0 + 1.5), (w + .1, TZ0 + 1.5), (w + .1, TZ1 - 1.5), (-w - .1, TZ1 - 1.5)], T0 + .03)
    for s in (-1, 1):
        prof = [(w, 0), (w, h1), (w * .86, h1 + .02), (w * .74, h1 + .6), (w * .62, h1 + .62), (w * .5, h1 + 1.2), (w * .36, h1 + 1.22), (w * .2, h1 + 1.8), (0, h1 + 2.0)]
        for a, b in zip(Z, Z[1:]):
            m = (a + b) / 2; acik = m > ZA or m < ZB
            for (x0, y0), (x1, y1) in zip(prof, prof[1:]) if not acik else (((w, 0), (w, 1)),):
                if acik: ya, yb = (max(T0 + .4, z1(s * 3.4, q) + .35) for q in (a, b)); B.face('moloz', [(s * w, T0, a), (s * w, T0, b), (s * w, yb, b), (s * w, ya, a)], [(a, 0), (b, 0), (b, yb - T0), (a, ya - T0)], toward=V(0, T0, m)); B.face('moloz', [(s * w, ya, a), (s * w, yb, b), (s * (w + 1.0), yb, b), (s * (w + 1.0), ya, a)], toward=V(s * w, 999, m)); B.face('moloz', [(s * (w + 1), ya - 2, a), (s * (w + 1), yb - 2, b), (s * (w + 1), yb, b), (s * (w + 1), ya, a)], toward=V(s * 99, ya, m))
                else: B.face('moloz', [(s * x0, T0 + y0, a), (s * x0, T0 + y0, b), (s * x1, T0 + y1, b), (s * x1, T0 + y1, a)], [(a, y0), (b, y0), (b, y1), (a, y1)], toward=V(0, T0 + 1, m))
        for z in range(-100, -64, 9): B.box('isik-sari', (s * (w - .05), T0 + 1.0, z), (.05, .1, .3))
    for z in (TZ0, TZ1):   # yarmanın iki ucunda yanak duvarlarının alnı
        yy = max(T0 + .4, z1(3.4, z) + .35); [B.face('moloz', [(s * w, T0 - 2, z), (s * (w + 1), T0 - 2, z), (s * (w + 1), yy, z), (s * w, yy, z)], toward=V(0, T0, z + (99 if z == TZ0 else -99))) for s in (-1, 1)]
    for z, yon in ((ZA, 1), (ZB, -1)):   # ağızların alın taşları
        o = [(-w, 0), (-w, h1), (-w * .5, h1 + 1.2), (0, h1 + 2.0), (w * .5, h1 + 1.2), (w, h1), (w, 0)]; t = max(z1(0, z), z1(2.5, z)) + .5 - T0
        for s in (-1, 1): L = [(s * abs(x), y) for x, y in o[:4]]; P = L + [(0, max(t, 3.6)), (s * 3.3, max(t, 3.6)), (s * 3.3, 0)]; B.face(KR, [(x, T0 + y, z) for x, y in P[:2] + [(s * 3.3, h1), (s * 3.3, 0)]], toward=V(0, T0 + 1, z + yon * 99)); B.face(KR, [(x, T0 + y, z) for x, y in [P[1], P[2], (s * 3.3, h1 + 1.2), (s * 3.3, h1)]], toward=V(0, T0 + 1, z + yon * 99)); B.face(KR, [(x, T0 + y, z) for x, y in [P[2], P[3], P[4], P[5], (s * 3.3, h1 + 1.2)]], toward=V(0, T0 + 1, z + yon * 99))
    return B
def tapinak():
    B = Builder(); X0, X1, Z0, Z1 = -17, 17, -8, 24
    I = lambda a, b, h=.75, w=.9, t=0: iritas(B, 'tas', a, b, h, w, t, z1, 1, 1.7, .04)
    # dış depolar kuşağı ve orta yapı
    for k, (a, b) in enumerate((((X0, Z1), (-2.2, Z1)), ((2.2, Z1), (X1, Z1)), ((X1, Z1), (X1, Z0)), ((X1, Z0), (X0, Z0)), ((X0, Z0), (X0, Z1)), ((X0 + 5, Z1 - 5), (-2.2, Z1 - 5)), ((2.2, Z1 - 5), (X1 - 5, Z1 - 5)), ((X1 - 5, Z1 - 5), (X1 - 5, Z0 + 5)), ((X1 - 5, Z0 + 5), (X0 + 5, Z0 + 5)), ((X0 + 5, Z0 + 5), (X0 + 5, Z1 - 5)))): I(a, b, .8, 1.1, k)
    for i in range(6): z = Z0 + 5 + i * 4.4; [I((s * 12, z), (s * 17, z), .6, .7, 20 + i + s) for s in (-1, 1)]
    for i in range(5): x = -12 + i * 6; I((x, Z0), (x, Z0 + 5), .6, .7, 40 + i)
    for k, (a, b) in enumerate((((-6.5, 12), (-1.4, 12)), ((1.4, 12), (6.5, 12)), ((6.5, 12), (6.5, -1)), ((6.5, -1), (-6.5, -1)), ((-6.5, -1), (-6.5, 12)), ((-6.5, 4), (-3.4, 4)), ((-1.8, 4), (1.8, 4)), ((3.4, 4), (6.5, 4)), ((0, 4), (0, -1)))): I(a, b, .95, .95, 60 + k)
    r = random.Random(3)
    for s in (-1, 1):
        for i in range(5):
            for j in range(3): x, z = s * (13.2 + (j % 2) * 2.0), Z0 + 6 + i * 4.4 + j * 1.0; B.lathe('seramik', [(.55, -.2), (.72, .1), (.68, .42), (.5, .6), (.56, .7), (.46, .7), (.4, .5), (.3, .05), (0, 0)], (x, z1(x, z), z), 18)
    # yeşil taş: kenarları aşınmış, cilalı küp
    us = lambda q: math.copysign(abs(q) ** .28, q); tas_ = lambda i, j: (9.3 + .36 * us(cos(j * pi / 24)) * us(cos(i * pi / 24)), .39 + .35 * us(math.sin(i * pi / 24)), 15.4 + .36 * us(math.sin(j * pi / 24)) * us(cos(i * pi / 24)))
    [B.face(boya('#5f8f74', 'mermer'), [tas_(i, j), tas_(i, j + 1), tas_(i + 1, j + 1), tas_(i + 1, j)], out=V(9.3, .39, 15.4), smooth=True) for i in range(-12, 12) for j in range(48)]; B.box('doseme', (9.3, .02, 15.4), (1.6, .06, 1.6)); B.box(KR, (0, .1, 27.5), (3.6, .3, 1.7)); [B.box(KR, (0, .3, 27.5 + k * .7), (3.6, .7, .3)) for k in (-1, 1)]; [B.box(KR, (k * 1.62, .3, 27.5), (.36, .7, 1.1)) for k in (-1, 1)]; [(B.push(tr(s * 1.45, 0, 28.36) @ np.diag([.36, .36, .36, 1])), aslan(B, 'tas'), B.pop()) for s in (-1, 1)]
    [B.box('doseme', (0, .0, z), (4.0, .1, 1.45), (0, r.uniform(-.02, .02), 0)) for z in np.arange(Z1 - 6, Z1 + 3, 1.5)]
    # yeniden kurulan kerpiç sur (65 m; burada 44 m)
    B.push(cerceve((26, 44), (68, 30))[0]); L = 44.3; g = z1
    def govde(x0, x1, d0, d1, H):
        P = [(x0, d1), (x1, d1), (x1, d0), (x0, d0)]
        for i in range(4): M, l = cerceve(P[i], P[(i + 1) % 4]); B.push(M); duvar(B, KR, l, -1.5, 1.3); duvar(B, 'kerpic', l, 1.3, H, [dict(x0=l / 2 - .25, x1=l / 2 + .25, y0=H - 2.6, y1=H - 1.7)] if l > 4 and H > 9 else []); B.box('ahsap', (l / 2, H - .15, .02), (l + .1, .16, .16)); [B.cyl('eski-ahsap', (q, H - .42, .1), .07, .35, 7, (pi / 2, 0, 0)) for q in np.arange(.4, l, .7)]; [B.lathe('kerpic', [(.42, 0), (.4, .35), (.28, .7), (.1, .92), (0, .96)], (q, H, -.3), 10) for q in np.arange(.5, l, 1.05)]; B.pop()
        catiduz(B, 'toprak', x0, x1, d0, d1, H)
    govde(0, L, -4, 0, 7.4); [govde(x, x + 7.5, -5.2, 2.2, 12.6) for x in (1.5, 18.4, 35.3)]; B.pop(); levha(B, 7.5, 40, .3, z1(7.5, 40), 'Hattuşa|Hitit başkenti · MÖ 1650–1200')
    return B
YZ = (-62, 34, -.75)
KAYA_ = boya('#fffaf0', 'kaya')   # Yazılıkaya: doğal kireçtaşı kayalık, örme duvar değil
def yazili():
    B = Builder(); M = yercer(YZ[0], YZ[1], YZ[2], z1(YZ[0], YZ[1])); B.push(M); K = lambda p, h, t, **k: kayalik(B, KAYA_, p, 0, h, t, dip=2.5, duz=3.0, **k)
    K([(-5, 9), (-5, -10.5), (-13, -14), (-16, -2), (-13, 11), (-8, 12)], lambda x, z: 8 - .02 * (z + 2) ** 2, 1); K([(-5, -10.5), (5.4, -11), (6, -19), (-4, -21), (-13, -14)], 9, 2); K([(5, 7), (8.6, 6), (8.6, -9), (5.2, -11), (5, -4)][::1], 7.6, 3, amp=.4); K([(11.2, 5), (11.2, -11), (5.9, -11.2), (4.6, -12.6), (4.6, -18.5), (15, -20), (22, -8), (20, 6), (14, 8)], lambda x, z: 8.4 - .03 * abs(z + 4) ** 1.6, 4)
    yatay(B, 'toprak', [(-5.4, 12), (5.4, 12), (5.4, -11.5), (-5.4, -11.5)], .04); yatay(B, 'toprak', [(8, 9), (11.6, 9), (11.6, -11.6), (8, -11.6)], .04)
    def pano(ad, x, z, yaw, w, h, y=.35, set_=True):
        B.push(tr(x, 0, z) @ ry(yaw)); B.face('img:' + ad, [(-w / 2, y, .12), (w / 2, y, .12), (w / 2, y + h, .12), (-w / 2, y + h, .12)], [(.001, .001), (.999, .001), (.999, .999), (.001, .999)], toward=V(0, y, 99)); B.box(KAYA_, (0, y + h / 2, -.3), (w + .1, h + .1, .8)); set_ and B.box(KAYA_, (0, y / 2, .25), (w, y, .8)); B.pop()
    [pano('tanrilar', -4.9, -1.2 + s * 4.1, pi / 2, 8.2, 1.9) for s in (-1, 1)]; [pano('tanricalar', 4.92, -3.6 + s * 3.1, -pi / 2, 6.2, 1.9) for s in (-1, 1)]; pano('ana', 0, -10.6, 0, 9.6, 3.0); pano('tuthaliya', 4.9, 4.6, -pi / 2, 2.6, 3.2, .2)
    pano('oniki', 11.0, -3.4, -pi / 2, 6.2, 1.55, .6); pano('sarruma', 8.8, -2.2, pi / 2, 1.8, 2.7, .3, False); pano('kilic', 8.8, -6.4, pi / 2, 1.8, 3.2, .1, False)
    for i, (x, z) in enumerate(((-7, 13), (3, 12.5), (7, 10.5), (13.5, 9.6), (-11, 13.5), (-2, 15))): kayac(B, KAYA_, x, .2, z, .6 + (i % 3) * .35, None, i)
    B.pop(); return B
def yol(x, z):
    d = np.minimum(np.abs(x - 3 * np.sin(z * .05)) + (z < -52) * 99, np.abs(np.hypot(x, z) - 63) + (z > 12) * 99 + (np.abs(x) < 3) * 0); d = np.minimum(d, np.abs((x + 0) * .55 + (z - 40) * -.9 + 0) / 1.05 + (x > 0) * 99 + (x < -56) * 99); return yumusak((1.7 - d) / .8) * (np.hypot(x, z) < 100)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .06, z * .06, 0, 1); c = karis(linr('#7c7745'), linr('#5b683a'), n); c = karis(c, linr('#a08f5e'), .5 + .5 * fgur(x * .3, z * .3, 0, 5)); c = karis(c, linr('#9b8f7c'), yumusak((.86 - ny) / .16) * .8); c = karis(c, linr('#c4b18a'), yol(x, z) * .9); ic = (np.abs(x) < 17) & (z > -8) & (z < 24); return karis(c, linr('#b3a27c'), ic * .7)
def araziKes(x, z): return (np.abs(x) < 1.5) & (((z < TZ0) & (z > TZ0 - 6.2)) | ((z < TZ1 + 12.2) & (z > TZ1 + .4)))
ARAZI = dict(cx=0, cz=-24, yari=112, R=1500, n=260)
def model():
    U = Builder(); [evuzak(U, x, z, y_, 9, 8, 2, y=z1(x, z), alt='moloz', ustm='siva', tohum=i) for i, (x, z, y_) in enumerate(((60, 190, .2), (84, 205, .5), (30, 212, 0), (110, 188, 1), (4, 196, .1), (46, 236, .4), (90, 240, .2), (-30, 214, .3)))]
    return {'kapilar': kapilar(), 'tunel': tunel(), 'tapinak': tapinak(), 'yazili': yazili(), 'uzak-koy': U}
def serp(r):
    L = []
    for _ in range(6000): a = r.random() * 2 * pi; d = 112 * r.random() ** .55; x, z = d * cos(a), -20 + d * sin(a); (yol(np.array(x), np.array(z)) < .1 and not (abs(x) < 18 and -9 < z < 26) and not (abs(x) < 3 and z < -50)) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.22, .5), r.uniform(.8, 1.05)))
    for _ in range(170): a = r.random() * 2 * pi; d = r.uniform(115, 420); L.append((r.choice((10, 11, 12, 15, 15, 7)), d * cos(a), -20 + d * sin(a), r.uniform(3.5, 8), r.uniform(.85, 1.1)))
    for x, z in ((-30, 52), (-38, 20), (22, 34), (-24, 34), (40, 12), (52, -8), (-40, -12), (30, -36), (-26, -38), (-84, 58), (-50, 60)): L.append((r.choice((11, 12, 15)), x, z, r.uniform(4, 6.5), 1))
    return L
_g = lambda th, d: (lambda p: (p[0], z1(*p), p[1]))(kt(th, d)); _y = lambda x, z: (lambda p: (p[0], p[1], p[2]))(yercer(YZ[0], YZ[1], YZ[2], z1(YZ[0], YZ[1])) @ V(x, 0, z, 1))
DURAK = [('sur', 30, z1(30, 48), 48), ('tapinak', 0, 0, 20), ('yesiltas', 9.3, 0, 13.2), ('aslan', *_g(A1, 10)), ('yerkapi', *_g(0, -8)), ('tunel', 0, T0, -84), ('merdiven', *_g(.3, 30)), ('kral', *_g(A2, -9)), ('odaA', *_y(0, -4)), ('odaB', *_y(9.9, -3))]
if __name__ == '__main__': [print(d) for d in DURAK]
