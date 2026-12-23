"""İşhan Kilisesi (Artvin, Yusufeli): dört serbest payeli haç planlı kubbeli kilise, sekiz sütunlu apsis kemerleri ve çevre koridoru, 1006 tarihli küçük şapel, köy.
Kaynak: https://en.wikipedia.org/wiki/Ishkhani — dıştan 35,00 × 20,70 m; payeler ~2 m; batı kolu ötekilerin üç katı; apsiste 8 yekpare sütun; kasnakta 8 pencere ve 8 figür; şapel 10,30 × 5,70 m.
Yükseklikler, pencerelerin yeri, kör kemer sayısı, giriş yapıları, yan bölmeler, resimler ve köy temsilîdir. Doğu = +x, güney = +z."""
from yer_kit import *
for q in ('ishan-kubbe', 'ishan-kasnak', 'ishan-yazit'): gy.TILE['img:' + q] = 1.0; gy.MATS['img:' + q] = ('#a89a78', .9, 0)
T = boya('#dcc6a0', 'kesme'); KS = boya('#cdb48a', 'kesme'); SV = boya('#cfc6b2', 'siva'); KI = boya('#a99f8c', 'kesme'); W_ = (1, .9, .74); YASAK = {'koyu', 'su'}; YOLM = boya('#a5977c', 'toprak')
CX, A, SY, NY, AY, AX, H, GB = 3.0, 3.75, 8.0, 7.55, 5.7, 10.4, 12.4, 3.5; DY = 17.6
P = [(-17.5, 6.85), (-3.85, 6.85), (-3.85, 10.35), (9.85, 10.35), (9.85, 6.85), (17.5, 6.85), (17.5, -6.85), (9.85, -6.85), (9.85, -10.35), (-3.85, -10.35), (-3.85, -6.85), (-17.5, -6.85)]
Q = [(-16.5, 5.9), (-2.9, 5.9), (-2.9, 9.35), (8.9, 9.35), (8.9, 5.9), (16.5, 5.9), (16.5, -5.9), (8.9, -5.9), (8.9, -9.35), (-2.9, -9.35), (-2.9, -5.9), (-16.5, -5.9)]
UC = (2, 5, 8, 11); NB = {0: 6, 10: 6, 1: 2, 3: 2, 7: 2, 9: 2, 4: 3, 6: 3, 2: 5, 5: 5, 8: 5, 11: 5}; SC, SW, SL = (-27.35, 16), 2.85, 5.15   # şapel
_p = lambda c, w=.35, y0=3.3, y1=5.0: dict(x0=c - w, x1=c + w, y0=y0, y1=y1, b='kemer', k=10)
ASLAN = [(.42, .46, 0, .5, .13, .16, .11), (.42, .42, .43, .39, .16, .15, .12), (-.07, .56, -.09, .6, .19, .18, .13), (-.2, .63, -.26, .6, .105, .09, .17), (-.29, .57, -.35, .55, .055, .045, .17), (-.15, .74, -.14, .775, .035, .028, .17), (-.25, .72, -.255, .745, .03, .022, .17), (-.262, .64, -.255, .64, .015, .015, -.07), (-.39, .525, -.29, .535, .009, .009, -.07), (.46, .36, .53, .2, .08, .05, .11), (.53, .2, .47, .08, .045, .04, .11), (.47, .07, .38, .06, .035, .035, .11), (.32, .36, .3, .2, .07, .045, .07), (.3, .2, .26, .07, .04, .035, .07), (.26, .06, .19, .055, .03, .03, .07), (0, .4, .02, .2, .07, .045, .11), (.02, .2, 0, .07, .042, .035, .11), (0, .06, -.07, .055, .033, .03, .11), (-.1, .42, -.25, .33, .06, .045, .13), (-.25, .33, -.38, .37, .042, .045, .13), (.55, .48, .68, .55, .03, .025, .07), (.68, .55, .67, .7, .025, .022, .07), (.67, .7, .57, .75, .022, .02, .07), (.57, .75, .53, .71, .03, .038, .08), (-.56, .755, -.47, .71, .055, .03, .12), (-.545, .765, -.54, .765, .012, .012, -.06), (-.47, .69, -.42, .67, .01, .007, .05), (-.16, .1, -.3, .06, .022, .025, .09), (-.3, .06, -.46, .09, .025, .027, .09), (-.46, .09, -.58, .17, .027, .03, .09), (-.58, .17, -.57, .28, .03, .033, .09), (-.57, .28, -.47, .35, .033, .036, .09), (-.47, .35, -.45, .43, .036, .038, .09), (-.45, .43, -.52, .5, .038, .041, .09), (-.52, .5, -.63, .54, .041, .044, .09), (-.63, .54, -.7, .64, .044, .046, .09), (-.7, .64, -.65, .74, .046, .049, .09), (-.65, .74, -.55, .75, .049, .052, .09)]   # (scripts/yer_ozel_doku.py içindeki gölgeli dokuyla aynı liste)
gy.TILE['img:ishan-aslan'] = 1.0; gy.MATS['img:ishan-aslan'] = ('#b89a6c', .9, 0)
def acik(k):
    d = lambda c, w, h: dict(x0=c - w, x1=c + w, y0=0, y1=h, b='kemer', k=16)
    if k == 0: return [_p(3.41), d(7.96, .85, 2.7), _p(12.4)]
    if k == 10: return [_p(1.25), d(5.69, .85, 2.7), _p(10.24)]
    if k in (4, 6): return [_p(3.82, .32, 2.7, 4.3)]
    if k == 5: return [_p(c, .32, 2.7, 4.3) for c in (4.11, 6.85, 9.59)]
    if k in (2, 8): return [_p(1.45), _p(6.85, .55, 8.5, 10.2), _p(12.25)]
    if k == 11: return [d(6.85, .95, 3.0), _p(6.85, .55, 8.5, 10.2)]
    return []
YOL = [([(-4, 58), (-8, 42), (-9.6, 28), (-9.6, 12)], 2.6), ([(-9.4, 25), (-20, 25), (-27.3, 23.4), (-27.4, 20.4)], 1.9), ([(-27.4, 22.6), (-37, 18), (-34, 6), (-27, 0), (-21.6, 0)], 1.9), ([(-9.2, 24), (6, 22), (18, 17), (25, 8), (26, -6), (14, -18), (-6, -19), (-24, -14), (-28, -1)], 1.7)]; EG, icy = yolag(YOL)
EVL = [(16, 41, -pi / 2 + .3, 8, 7, 2), (32, 30, -2.2, 8, 7, 2), (40, 10, -pi / 2, 9, 7, 2), (38, -18, -1.2, 8, 7, 1), (20, -33, 0.1, 9, 7, 2), (-4, -36, 0, 8, 7, 2), (-28, -31, .5, 8, 7, 2), (-46, -14, 1.3, 8, 7, 2), (-49, 10, pi / 2, 9, 7, 2), (-44, 33, 2.2, 8, 7, 1), (-22, 40, 2.6, 8, 7, 2), (8, 60, -1.3, 7, 6, 1)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .018, z * .018, 0, 5); d = np.maximum(np.maximum(np.abs(x + 3) - 32, np.abs(z - 2) - 24), 0); r = np.hypot(x, z); a = np.arctan2(x, z); h = 1.9 * g * yumusak(d / 26) + .014 * x * yumusak(d / 40); ka = .55 + .45 * np.cos(a - 2.4) + .25 * fgur(np.cos(a) * 2, np.sin(a) * 2, 0, 3)
    return h + yumusak((r - 130) / 900) * (90 + 330 * np.clip(ka, .1, 1.4)) + yumusak((r - 700) / 900) * 260 * (1 + fgur(x * .003, z * .003, 0, 8)) + yumusak((r - 90) / 200) * 16 * fgur(x * .012, z * .012, 0, 6)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
BAS = (-4, z1(-4, 55), 55, .03); SINIR = [(-46, 36), (-14, 50), (-12, 66), (4, 66), (6, 50), (24, 34), (36, 22), (36, -24), (24, -29), (-30, -26), (-42, -20), (-46, 6)]
ISIK = {'dis': (3072, 34), 'ic': (3072, 46), 'koy': (2048, 28), 'yol': (1024, 24)}; GUNES = ((.42, .62, .66), 3.0, (1, .94, .84)); TAVAN = 700; ADIM = .2
ARAZI = dict(cx=0, cz=4, yari=100, R=2300, n=300, mal='cim', isik=100)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); g = karis(linr('#5f7d3a'), linr('#93994f'), n); r = np.hypot(x, z); g = karis(g, linr('#a99a5e'), yumusak((fgur(x * .015, z * .015, 0, 9) - .1) / .5) * yumusak((r - 70) / 60) * .6); g = karis(g, linr('#4c6236'), yumusak((r - 260) / 260) * .7); g = karis(g, linr('#8b8172'), yumusak((.82 - ny) / .16) * .9); g = karis(g, linr('#8b8378'), yumusak((y - 260) / 130) * .8); g = karis(g, linr('#eef1f4'), yumusak((y - 430 + 40 * n) / 60) * .95)
    d = np.maximum(np.abs(x + 3) - 23, np.abs(z - 2) - 14); g = karis(g, linr('#a99c80'), (1 - yumusak((d + 1.5 * n) / 3)) * .55); return karis(g, linr('#a5977c'), yumusak((1 + .6 * n - icy(x, z)) / .9) * .85)
def yay(o, k=14): K = kenar(dict(o, k=k)); return [(x, ust(o, x)) for x in K]
def kemic(B, m, o, t):   # yalnız kemer karnı
    K = yay(o); c = V((o['x0'] + o['x1']) / 2, o['y1'], -t / 2); [B.face(m, [(a, ya, 0), (b, yb, 0), (b, yb, -t), (a, ya, -t)], [(a, 0), (b, 0), (b, t), (a, t)], toward=c, smooth=True) for (a, ya), (b, yb) in zip(K, K[1:])]
def cift(B, p, q, O, y1, t, m=SV, y0=0, kem=True, jamb=False):
    """İki yüzlü iç duvar: ön yüz cerceve(p, q) +z"""
    M, L = cerceve(p, q); B.push(M); duvar(B, m, L, y0, y1, O); [(kemic if not jamb else soge)(B, KI, o, t) for o in O]; B.push(tr(L, 0, -t) @ ry(pi)); duvar(B, m, L, y0, y1, [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O]); B.pop(); B.pop()
def dis():
    B = Builder()
    for k in range(12):
        a, b = P[k], P[(k + 1) % 12]; M, L = cerceve(a, b); O = acik(k); B.push(M); uc = k in UC; n = NB[k]; g = L / n; N3 = [dict(x0=c - .32, x1=c + .32, y0=1.5, y1=7.4, b='duz') for c in (1.37, 12.33)] if k == 5 else []
        duvar(B, T, L, -1.2, (lambda x: H + GB * (1 - abs(x - L / 2) / (L / 2))) if uc else H, O + N3, adim=L / 10); [pencere(B, o, d=.42, sove=KS, w=.2) for o in O if o['y0'] > .1]
        for o in O:
            if o['y0'] < .1: soge(B, KI, o, 1.0 if uc else .95, esik=False); soveler(B, KS, o, .36, .1, alt=False); soveler(B, T, dict(o, x0=o['x0'] - .36, x1=o['x1'] + .36), .16, .2, alt=False)
        for o in N3: c = (o['x0'] + o['x1']) / 2; [B.face(KI, [(o['x0'] if s < 0 else o['x1'], o['y0'], 0), (c, o['y0'], -.42), (c, o['y1'], -.42), (o['x0'] if s < 0 else o['x1'], o['y1'], 0)], toward=V(c, 4, 9)) for s in (-1, 1)]; [B.face(KS, [(o['x0'], y, 0), (o['x1'], y, 0), (c, y, -.42)], toward=V(c, 4.4, 0)) for y in (o['y0'], o['y1'])]; soveler(B, KS, o, .14, .06)
        for i in range(n + 1):   # çift sütunceler ve kör kemerler
            x = min(max(i * g, .3), L - .3); [B.lathe(KS, [(.17, .62), (.17, .8), (.11, .9), (.11, 8.35), (.17, 8.5), (.17, 8.62)], (x + s * .14, 0, .1), 10) for s in (-1, 1)]; B.box(KS, (x, 8.72, .1), (.66, .22, .38)); B.box(KS, (x, .3, .12), (.7, .64, .44))
        for i in range(n):
            x0, x1 = max(i * g, .3) + .27, min((i + 1) * g, L - .3) - .27; yk = 10.75 if uc and i == n // 2 else 8.8; o = dict(x0=x0, x1=x1, y0=yk, y1=yk, b='kemer', k=16); soveler(B, KS, o, .2, .13, alt=False); B.tube(KS, [(p, q, .16) for p, q in yay(dict(o, x0=x0 - .26, x1=x1 + .26), 16)], .06, 6)
            if yk > 9: [B.lathe(KS, [(.11, 8.8), (.11, yk - .2), (.17, yk)], (x, 0, .1), 10) for x in (x0 - .08, x1 + .08)]
        B.box(KS, (L / 2, .0, .06), (L + .3, .5, .34)); (not uc) and [B.box(KS, (L / 2, H + dy, .12 + dz), (L + .4, .2, .3 + 2 * dz)) for dy, dz in ((-.1, 0), (.08, .1))]
        if uc:
            for s in (-1, 1): B.tube(KS, [(L / 2 - s * (L / 2 + .1), H + .02, .16), (L / 2, H + GB + .06, .16)], .13, 6)
        if k == 0:   # pencere altında aslan ve ejder kabartması
            B.push(tr(12.4, 2.15, .03)); B.box(KS, (0, .42, -.0), (1.75, .98, .1)); B.push(tr(0, 0, .075)); kabart(B, 'img:ishan-aslan', 1.6, .85, 90, 50, ASLAN, uv=True); B.pop(); B.pop()
        B.pop()
    # çatılar: kasnağın altına giren bölüm çıkarılır
    for (ux, uz), l0, l1 in (((-1, 0), -.2, 20.95), ((1, 0), -.2, 14.95), ((0, 1), -.2, 10.8), ((0, -1), -.2, 10.8)):
        W = 7.3; e = GB * W / 6.85; n, m = int((l1 - l0) / .5), 15; X = np.linspace(l0, l1, n + 1); Y = np.linspace(0, W, m + 1); f = lambda a, w: (CX + ux * a - uz * w, H + .12 + GB - e * abs(w) / W, uz * a + ux * w)
        for s in (-1, 1):
            for i in range(n):
                for j in range(m):
                    a, b, c, d = X[i], X[i + 1], Y[j], Y[j + 1]
                    if math.hypot((a + b) / 2, (c + d) / 2) < 4.2 or (a + b) / 2 < (c + d) / 2 - .6: continue
                    B.face('kiremit', [f(a, s * c), f(b, s * c), f(b, s * d), f(a, s * d)], [(a, c * 1.12), (b, c * 1.12), (b, d * 1.12), (a, d * 1.12)], toward=V(CX, 999, 0))
        B.tube('kiremit', [f(4.4, 0), f(l1, 0)], .16, 8)
    # kasnak ve külah
    B.lathe(T, [(4.75, H + .6), (4.75, 18.3)], (CX, 0, 0), 48); [B.lathe(KS, [(4.75, y), (5.0, y + .05), (5.0, y + .24), (4.75, y + .3)], (CX, 0, 0), 48) for y in (13.9, 18.0)]
    for i in range(16):
        a = i * pi / 8; B.push(yercer(CX, 0, pi / 2 - a) @ tr(0, 0, 4.72)); o = dict(x0=-.66, x1=.66, y0=16.9, y1=16.9, b='kemer', k=14); soveler(B, KS, o, .16, .16, alt=False)
        if i % 2 == 0: q = dict(x0=-.38, x1=.38, y0=14.7, y1=16.5, b='kemer', k=12); K = [(-.38, 14.7)] + yay(q) + [(.38, 14.7)]; B.face('koyu', [(x, y, .05) for x, y in K], toward=V(0, 15, 99)); soveler(B, KS, q, .16, .12)
        else: B.lathe('koyu', [(.34, 0), (0, 0)], (0, 16.6, .05), 20, (pi / 2, 0, 0)); B.tube(KS, [(.4 * cos(t), 16.6 + .4 * math.sin(t), .07) for t in np.linspace(0, 2 * pi, 21)], .07, 6)
        B.pop(); B.push(yercer(CX, 0, pi / 2 - a - pi / 16) @ tr(0, 0, 4.82)); [B.lathe(KS, [(.16, 14.2), (.1, 14.4), (.1, 16.7), (.17, 16.9)], (s * .13, 0, 0), 8) for s in (-1, 1)]; B.pop()
    r0, y0, y9 = 5.45, 18.3, 26.6; n = 17; C = (boya('#6b2f27', 'cini'), boya('#6f7067', 'cini'))
    for i in range(n): u, v = i / n, (i + 1) / n; ya, yb = y0 + (y9 - y0) * u, y0 + (y9 - y0) * v; ra, rb = r0 * (1 - u), r0 * (1 - v); B.lathe(C[i % 2], [(ra + .05, ya - .03), (ra + .05, ya + .04), (max(.01, rb), yb + .02)], (CX, 0, 0), 32)
    B.lathe(KS, [(4.75, 18.28), (5.46, 18.3)], (CX, 0, 0), 48); B.lathe('kursun', [(.3, 26.3), (.24, 26.8), (.1, 27)], (CX, 0, 0), 12); B.box('demir', (CX, 27.6, 0), (.08, 1.3, .08)); B.box('demir', (CX, 27.75, 0), (.08, .08, .7))
    # giriş yapıları
    for x, z, yaw, W, D, ap in ((-9.6, 6.85, 0, 3.4, 3.5, 1), (-17.5, 0, -pi / 2, 3.2, 3.4, 1), (-9.6, -6.85, pi, 3.4, 3.2, 0)):
        B.push(yercer(x, z, yaw)); h, t = 3.9, .65; o = dict(x0=W - 1.15, x1=W + 1.15, y0=0, y1=2.3, b='kemer', k=16); kk = dict(o, x0=W - .95, x1=W + .95)
        for (p, q), O, uc in ((((-W, D), (W, D)), [o] if ap else [kk], 1), (((W, D), (W, 0)), [], 0), (((-W, 0), (-W, D)), [], 0)):
            M, L = cerceve(p, q); B.push(M); duvar(B, T, L, -1, (lambda s: h + 1.9 * (1 - abs(s - L / 2) / (L / 2))) if uc else h, O, adim=L / 8)
            if uc and ap: soge(B, KI, o, t, esik=False); soveler(B, KS, o, .3, .1, alt=False); B.tube(KS, [(a, b, .16) for a, b in yay(dict(o, x0=o['x0'] - .36, x1=o['x1'] + .36), 18)], .08, 6)
            if uc and not ap: kapi(B, kk, 0, .4, KS, .3)
            if ap: B.push(tr(L, 0, -t) @ ry(pi)); duvar(B, SV, L, 0, h, [dict(q_, x0=L - q_['x1'], x1=L - q_['x0']) for q_ in O]); B.pop()
            B.pop()
        for s in (-1, 1): B.face('kiremit', [(s * (W + .4), h - .2, 0), (s * (W + .4), h - .2, D + .35), (0, h + 2.05, D + .35), (0, h + 2.05, 0)], [(0, 0), (D, 0), (D, W * 1.15), (0, W * 1.15)], toward=V(s * 9, 99, 1)); B.box(KS, (s * (W + .12), h - .12, D / 2), (.3, .2, D + .3))
        if ap: B.face('ahsap', [(-W, h, 0), (W, h, 0), (W, h, D), (-W, h, D)], toward=V(0, -99, 1)); yatay(B, 'tas', [(-W + .3, 0), (W - .3, 0), (W - .3, D + .9), (-W + .3, D + .9)], .07); [B.box('ahsap', (s * (W - 1.0), .42, D / 2), (.42, .07, D - 1.6)) for s in (-1, 1)]; [B.box(KS, (s * (W - 1.0), .2, D / 2 + q), (.36, .4, .3)) for s in (-1, 1) for q in (-.7, .7)]
        B.pop()
    # şapel
    cx, cz = SC; t = .8; kp = dict(x0=SL - .6, x1=SL + .6, y0=0, y1=1.95, b='kemer', k=14); B.push(tr(cx, 0, cz))
    for i, (p, q) in enumerate((((-SL, SW), (SL, SW)), ((SL, SW), (SL, -SW)), ((SL, -SW), (-SL, -SW)), ((-SL, -SW), (-SL, SW)))):
        M, L = cerceve(p, q); O = [kp] if i == 0 else [dict(x0=L / 2 - .3, x1=L / 2 + .3, y0=2.2, y1=3.2, b='kemer', k=10)] if i % 2 else []; B.push(M); duvar(B, T, L, -1, (lambda s: 4.3 + 1.8 * (1 - abs(s - L / 2) / (L / 2))) if i % 2 else 4.3, O, adim=L / 8); [pencere(B, o, d=.4, sove=KS, w=.2) for o in O if i]
        if i == 0:
            soge(B, KI, kp, t, esik=False); soveler(B, KS, kp, .34, .12, alt=False); B.tube(KS, [(a, b, .18) for a, b in yay(dict(kp, x0=kp['x0'] - .4, x1=kp['x1'] + .4), 18)], .09, 6); B.face('img:ishan-yazit', [(SL - 1.5, 3.12, .1), (SL + 1.5, 3.12, .1), (SL + 1.5, 3.77, .1), (SL - 1.5, 3.77, .1)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(SL, 3, 99)); B.box(KS, (SL, 3.44, .03), (3.2, .82, .12))
            for j in range(15): a = pi * j / 14; B.lathe(KS, [(0, .1), (.09, .06), (.11, 0)], (SL - .78 * cos(a), 1.95 + .78 * math.sin(a), .12), 8, (pi / 2, 0, 0))
        B.box(KS, (L / 2, 4.22, .08), (L + .2, .2, .26)) if i % 2 == 0 else None; B.pop()
    for s in (-1, 1): B.face('kiremit', [(-SL - .35, 4.2, s * (SW + .4)), (SL + .35, 4.2, s * (SW + .4)), (SL + .35, 6.28, 0), (-SL - .35, 6.28, 0)], [(0, 0), (11, 0), (11, 3.5), (0, 3.5)], toward=V(0, 99, s * 30))
    yatay(B, 'tas', [(-.9, SW), (.9, SW), (.9, SW + 1.4), (-.9, SW + 1.4)], .06); B.pop(); return B
def ic():
    I = Builder(); fl = .06; [yatay(I, 'tas', q, fl) for q in ([(-17.6, -5.95), (16.55, -5.95), (16.55, 5.95), (-17.6, 5.95)], [(-2.95, 5.95), (8.95, 5.95), (8.95, 9.4), (-2.95, 9.4)], [(-2.95, -9.4), (8.95, -9.4), (8.95, -5.95), (-2.95, -5.95)])]; yatay(I, 'tas', [(-10.45, 5.9), (-8.75, 5.9), (-8.75, 6.95), (-10.45, 6.95)], fl + .002)
    for k in range(12):   # dış duvarların iç yüzü
        a, b, bi, ai = map(np.array, (P[k], P[(k + 1) % 12], Q[(k + 1) % 12], Q[k])); d = (b - a) / np.hypot(*(b - a)); t = 1.0 if k in UC else .95; M, L = cerceve(tuple(bi), tuple(ai)); I.push(M); O = []
        for o in acik(k):
            if k == 10 and o['y0'] < .1: continue
            c0, c1 = a + d * o['x0'], a + d * o['x1']; O.append(dict(o, x0=float((c1 - bi) @ -d), x1=float((c0 - bi) @ -d)))
        if k in (2, 8, 11):
            m = L / 2; duvar(I, SV, m - A, 0, NY, [o for o in O if o['x1'] < m - A]); duvar(I, SV, m - A, 0, NY, [o for o in O if o['x0'] > m + A], x0=m + A); duvar(I, SV, 2 * A, 0, lambda x: SY + math.sqrt(max(0, A * A - (x - m) ** 2)), [o for o in O if m - A < o['x0'] < m + A], x0=m - A, adim=A / 9)
        else: duvar(I, SV, L, 0, AY if k in (4, 5, 6) else NY, O)
        [icpen(I, o, .4, SV, True) for o in O if o['y0'] > .1]; [soveler(I, KI, o, .22, .05, alt=False) for o in O if o['y0'] < .1]; I.pop()
    # tonozlar, pandantif, kasnak, kubbe
    I.push(ry(pi / 2)); tonoz(I, SV, -A, A, -16.5, CX - A, SY, 'kemer', 22); tonoz(I, SV, -A, A, CX + A, AX, SY, 'kemer', 22); I.pop(); I.push(tr(CX, 0, 0)); tonoz(I, SV, -A, A, A, 9.35, SY, 'kemer', 22); tonoz(I, SV, -A, A, -9.35, -A, SY, 'kemer', 22); I.pop(); pandantif(I, SV, CX, 0, SY, A, k=12)
    th = np.linspace(0, pi, 25); R = A - .04
    for s in (-1, 1): I.tube(KI, [(CX + s * A, SY + R * math.sin(q), R * cos(q)) for q in th], .17, 8); I.tube(KI, [(CX + R * cos(q), SY + R * math.sin(q), s * A) for q in th], .17, 8)
    n = 64; yb = SY + A
    for i in range(n): a, b = i / n * 2 * pi, (i + 1) / n * 2 * pi; I.face('img:ishan-kasnak', [(CX + A * cos(a), yb, A * math.sin(a)), (CX + A * cos(b), yb, A * math.sin(b)), (CX + A * cos(b), DY, A * math.sin(b)), (CX + A * cos(a), DY, A * math.sin(a))], [(i / n, 0), ((i + 1) / n, 0), ((i + 1) / n, 1), (i / n, 1)], toward=V(CX, 14, 0), smooth=True)
    kubbeic(I, 'img:ishan-kubbe', CX, 0, DY, A, 3.2, 48, 10); [I.tube(KI, [(CX + (A - .02) * cos(q), y, (A - .02) * math.sin(q)) for q in np.linspace(0, 2 * pi, 49)], .13, 8) for y in (yb + .02, DY)]
    for i in range(8):
        a = i * pi / 4; I.push(tr(CX, 0, 0) @ ry(-pi / 2 - a) @ tr(0, 0, -A + .1)); q = dict(x0=-.4, x1=.4, y0=13.4, y1=15.9, b='kemer', k=12); I.face('isik-gun', [(x, y, 0) for x, y in [(-.4, 13.4)] + yay(q) + [(.4, 13.4)]], toward=V(0, 14, 99)); soveler(I, SV, q, .13, .05); [I.box('demir', (0, y, .02), (.8, .03, .03)) for y in (14, 14.7, 15.4)]; I.pop()
    # kemer duvarları
    ya = 5.0; ar = lambda a, b: dict(x0=a, x1=b, y0=0, y1=ya, b='kemer', k=16); X0, X1 = -16.5, -2.6
    for s in (-1, 1):
        E = [(-16.35, -12.7), (-11.7, -7.7), (-6.7, X1)]; p, q = ((X1, A), (X0, A)) if s > 0 else ((X0, -A), (X1, -A)); O = [ar(X1 - b, X1 - a) if s > 0 else ar(a - X0, b - X0) for a, b in E]; O = sorted(O, key=lambda o: o['x0']); cift(I, p, q, O, SY, .9)
        for a, b in ((-12.7, -11.7), (-7.7, -6.7)): c = (a + b) / 2; I.box(KI, (c, ya / 2, s * (A + .45)), (1.02, ya, .98)); I.box(KS, (c, ya - .1, s * (A + .45)), (1.24, .24, 1.2)); I.box(KS, (c, .25, s * (A + .45)), (1.2, .5, 1.16)); I.tube(KI, [(c, ya, s * (A - .02)), (c, SY, s * (A - .02))], .14, 8)
        for e in (-1, 1):   # yan kolların kemerleri, payeler, köşe tavanları
            x = CX + e * A; z0, z9 = 5.6, 9.35; p, q = (x, s * z0), (x, s * z9); (p, q) = (p, q) if s * e < 0 else (q, p); M, L = cerceve(p, q); cift(I, p, q, [ar(0, L - .1) if (p[1] == s * z0) else ar(.1, L)], SY, .9)
            px, pz = CX + e * (A + .93), s * (A + .93); I.box(KI, (px, 6.6, pz), (1.92, 2.86, 1.92)); I.box(KS, (px, 5.1, pz), (2.16, .3, 2.16)); I.lathe(KI, [(1.12, .06), (1.12, .5), (1.04, .6), (1.0, .72), (.98, 4.3), (1.04, 4.36), (1.0, 4.5), (1.18, 4.96)], (px, 0, pz), 24); I.lathe(KS, [(1.02, 4.28), (1.1, 4.34), (1.02, 4.42)], (px, 0, pz), 24)
            a, b = sorted((CX + e * A, CX + e * 5.9)); I.face(SV, [(a, NY, s * A), (b, NY, s * A), (b, NY, s * 9.35), (a, NY, s * 9.35)], toward=V(a, -99, 0))
        I.face(SV, [(X0, NY, s * A), (-2.9, NY, s * A), (-2.9, NY, s * 5.9), (X0, NY, s * 5.9)], toward=V(0, -99, 0))
        # apsis önü, koridor kapısı
        p, q = ((AX, A), (8.55, A)) if s > 0 else ((8.55, -A), (AX, -A)); cift(I, p, q, [], SY, .55); p, q = ((8.9, s * 5.9), (8.9, s * (A + .5))) if s > 0 else ((8.9, s * (A + .5)), (8.9, s * 5.9)); M, L = cerceve(q, p); cift(I, q, p, [dict(x0=L / 2 - .52, x1=L / 2 + .52, y0=0, y1=2.2, b='kemer', k=12)], NY, .3, jamb=True)
    # apsis: 8 sütun, 9 kemer
    pt = lambda t, R: (AX + R * cos(t), R * math.sin(t)); TH = np.radians(np.linspace(-90, 90, 10)); y3 = 3.9; I.lathe('tas', [(3.72, .06), (3.72, .3), (0, .3)], (AX, 0, 0), 36) if False else None
    for i, (a, b) in enumerate(zip(TH, TH[1:])):
        M, L = cerceve(pt(a, A), pt(b, A)); o = dict(x0=.17, x1=L - .17, y0=y3, y1=y3, b='kemer', k=12); I.push(M); duvar(I, SV, L, y3, SY, [o], adim=L / 6); kemic(I, KI, o, .55); soveler(I, KS, o, .13, .04, alt=False)
        if i in (1, 4, 7): w = dict(x0=L / 2 - .3, x1=L / 2 + .3, y0=5.7, y1=6.9, b='kemer', k=10); I.face('isik-gun', [(x, y, .02) for x, y in [(w['x0'], 5.7)] + yay(w) + [(w['x1'], 5.7)]], toward=V(L / 2, 6, 99)); soveler(I, KI, w, .1, .05)
        I.pop(); M, L2 = cerceve(pt(b, A + .55), pt(a, A + .55)); I.push(M); duvar(I, SV, L2, y3, AY, [dict(o, x0=(L2 - L) / 2 + .17, x1=L2 - (L2 - L) / 2 - .17)], adim=L / 6); I.pop()
        E = [pi / 2 * j / 8 for j in range(9)]; f = lambda t, e: (AX + A * cos(e) * cos(t), SY + A * math.sin(e), A * cos(e) * math.sin(t))
        for e0, e1 in zip(E, E[1:]): I.face(SV, [f(a, e0), f(b, e0), f(b, e1), f(a, e1)], toward=V(AX, SY, 0), smooth=True)
    for t in TH[1:-1]: x, z = pt(t, A + .27); I.push(yercer(x, z, pi / 2 - t)); I.box(KS, (0, .2, 0), (.5, .3, .56)); I.lathe(KS, [(.24, .35), (.25, .42), (.2, .48), (.185, .56), (.17, 3.28), (.2, 3.32), (.18, 3.38)], (0, 0, 0), 18); I.box(KS, (0, 3.62, 0), (.44, .46, .6)); I.box(KI, (0, 3.86, 0), (.56, .1, .72)); [I.lathe(KI, [(.0, .05), (.12, .04), (.14, 0)], (s * 0, 3.62, s * .3), 10, (s * pi / 2, 0, 0)) for s in (-1, 1)]; I.pop()
    kose = math.atan2(5.9, 16.5 - AX); G = sorted(list(TH) + [kose, -kose]); rd = lambda t: (AX + 6.1, 6.1 * math.tan(t)) if abs(t) <= kose + 1e-6 else (AX + 5.9 / math.tan(abs(t)), 5.9 * (1 if t > 0 else -1))
    for a, b in zip(G, G[1:]): I.face(SV, [(q[0], AY, q[1]) for q in (pt(a, A + .5), pt(b, A + .5), rd(b), rd(a))], toward=V(AX, -99, 0))
    for s in (-1, 1): I.face(SV, [(8.9, AY, s * (A + .5)), (AX, AY, s * (A + .5)), (AX, AY, s * 5.9), (8.9, AY, s * 5.9)], toward=V(AX, -99, 0))
    I.box(KS, (AX + .4, .6, 0), (1.0, 1.05, 1.7)); I.box(KS, (AX + .4, 1.18, 0), (1.24, .14, 1.96)); r = random.Random(6)
    for i in range(16): x = r.uniform(-15.6, -3.6); s = 1 if i % 2 else -1; abs(x + 9.6) < 1.5 and s > 0 or (I.push(yercer(x, s * 5.35, r.uniform(-.3, .3), .06)), I.box(KS, (0, .2, 0), (r.uniform(.5, .9), .4, .42)), I.box(KI, (0, .2, -s * .22), (.3, .22, .05)), I.pop())
    # şapelin içi
    cx, cz = SC; I.push(tr(cx, 0, cz)); w, l0, l1, sy = 2.05, -SL + .8, 2.75, 2.7; yatay(I, 'tas', [(l0, -w), (4.4, -w), (4.4, w), (l0, w)], .05); yatay(I, 'tas', [(-.6, w - .05), (.6, w - .05), (.6, SW + .05), (-.6, SW + .05)], .052); kp = dict(x0=l1 - .6, x1=l1 + .6, y0=0, y1=1.95, b='kemer', k=14); I.push(cerceve((l1, w), (l0, w))[0]); duvar(I, SV, l1 - l0, 0, sy, [kp]); I.pop(); I.push(cerceve((l0, -w), (l1, -w))[0]); duvar(I, SV, l1 - l0, 0, sy); I.pop()
    I.push(ry(pi / 2)); tonoz(I, SV, -w, w, l0, l1, sy, 'kemer', 16); I.pop(); yk = lambda x: sy + math.sqrt(max(0, w * w - (x - w) ** 2)); M, L = cerceve((l0, w), (l0, -w)); I.push(M); o = dict(x0=w - .3, x1=w + .3, y0=2.2, y1=3.2, b='kemer', k=10); duvar(I, SV, 2 * w, 0, yk, [o], adim=.25); icpen(I, o, .4, SV, True); I.pop(); M, L = cerceve((l1, -w), (l1, w)); I.push(M); duvar(I, SV, 2 * w, 0, yk, [dict(x0=w - 1.55, x1=w + 1.55, y0=0, y1=2.4, b='kemer', k=18)], adim=.25); soveler(I, KI, dict(x0=w - 1.55, x1=w + 1.55, y0=0, y1=2.4, b='kemer', k=18), .16, .05, alt=False); apsis(I, 'fresk-aziz', w, 1.55, 2.4, ton='fresk-tonoz'); I.box(KS, (w, .5, -.7), (1.0, .9, .6)); I.pop(); I.pop(); return I
LAMBA = [(-12.6, 6, 0, 260, W_, .3), (-6, 6, 0, 260, W_, .3), (CX, 8.5, 0, 260, W_, .3), (CX, 15, 0, 190, W_, .3), (CX, 6, 7.2, 130, W_, .25), (CX, 6, -7.2, 130, W_, .25), (9.6, 7, 0, 170, W_, .3), (15.2, 4.4, 2.6, 60, W_, .2), (15.2, 4.4, -2.6, 60, W_, .2), (-9.6, 3.2, 8.7, 24, W_, .2), (-19.4, 3.2, 0, 24, W_, .2), (SC[0] - .8, 3.4, SC[1], 50, W_, .2)]
def koy():
    B = Builder(); r = random.Random(3)
    for i, (x, z, a, w, d, k) in enumerate(EVL): y = min(z1(x + p * w / 2, z + q * d / 2) for p in (-1, 1) for q in (-1, 1)) + .3; (konak if i % 3 == 1 else ev)(B, x, z, a, w, d, k, 2.8, y, 'moloz', ('beyaz', 'krem', 'siva')[i % 3], **(dict(tohum=i, dip=3) if i % 3 == 1 else dict(cumba=0, tohum=i, dip=3)))
    for i, (a, b) in enumerate((((-40, 26), (-34, 38)), ((24, 24), (34, 22)), ((30, -8), (31, -22)), ((-16, -26), (4, -27)), ((-40, -4), (-39, 4)), ((2, 38), (4, 52)))): surd(B, z1, a, b, .5, .8, [], False, i, 'moloz', 'moloz', 1, .16)
    x, z, y = -14.5, 30, z1(-14.5, 30); B.push(yercer(x, z, .35, y)); B.box(KS, (0, 1.1, -.3), (2.6, 2.4, .6)); B.box(T, (0, 2.36, -.3), (2.9, .2, .9)); B.box('koyutas', (0, 1.1, .02), (1.3, 1.7, .06)); B.tube('bronz', [(0, 1.05, 0), (0, 1.05, .22), (0, .98, .26)], .035, 8); [B.box(KS, p, s) for p, s in (((0, .25, 1.0), (2.4, .5, .14)), ((1.13, .25, .5), (.14, .5, 1.0)), ((-1.13, .25, .5), (.14, .5, 1.0)))]; yatay(B, 'su', [(-1.1, 0), (1.1, 0), (1.1, .95), (-1.1, .95)], .38); B.pop()
    for i in range(14): x, z = 12 + (i % 7) * 1.5 + r.uniform(-.2, .2), 13.6 + (i // 7) * 1.3; B.push(yercer(x, z, r.uniform(-.2, .2), z1(x, z))); [lambda: B.box(KS, (0, .28, 0), (r.uniform(.6, 1.0), .56, .5)), lambda: B.lathe(KS, [(.26, 0), (.24, .8), (0, .8)], (0, 0, 0), 14), lambda: (B.box(T, (0, .2, 0), (.8, .4, .6)), B.box(KI, (0, .22, .31), (.5, .22, .04)))][i % 3](); B.pop()
    levha(B, -1.4, 50, .1, z1(-1.4, 50), 'İŞHAN KİLİSESİ'); bank(B, 3, 21.4, pi, z1(3, 21.4)); bank(B, -12.6, 34, pi / 2, z1(-12.6, 34)); return B
def yol(): B = Builder(); [yolser(B, z1, p, w, YOLM, .045 - .006 * i, 4) for i, (p, w) in enumerate(EG)]; return B
def uzak():
    U = Builder(); r = random.Random(12)
    for i in range(46):
        a, R = r.uniform(0, 6.28), r.uniform(105, 330); x, z = R * math.sin(a), R * cos(a); y = z1(x, z)
        if abs(z1(x + 8, z) - y) + abs(z1(x, z + 8) - y) < 7: evuzak(U, x, z, r.uniform(0, 6), 8.5, 7.4, r.choice((1, 2, 2)), 2.8, y + .3, 'moloz', ('beyaz', 'krem', 'siva')[i % 3], i, 6)
    return U
def model(): return {'dis': dis(), 'ic': ic(), 'koy': koy(), 'yol': yol(), 'uzak-ev': uzak()}
def serp(r):
    L = [(8, 27, 41, 13, .95), (8, 29.5, 43, 15, .9), (8, -34, 46, 14, .95), (8, -51, 24, 15, .9), (4, -36, 24, 8, .95), (5, 34, 0, 8, .95), (4, 12, 32, 9, .95), (11, -34, -20, 8, .9), (12, 28, -28, 9, .9), (13, -18, 34, 8, .95), (5, -12, -29, 8, .9)]; ac = lambda x, z: float(icy(np.array(x), np.array(z))); ev_ = lambda x, z, m: all(math.hypot(x - e[0], z - e[1]) > m for e in EVL)
    for _ in range(900):
        a, R = r.uniform(0, 6.283), 60 + 420 * r.random() ** 1.1; x, z = R * math.sin(a), R * cos(a); y = z1(x, z)
        if not ev_(x, z, 9) or ac(x, z) < 6 or y > 240: continue
        L.append((r.choice((10, 10, 0, 1, 4, 5, 11, 12) if R > 170 else (4, 5, 11, 12, 8, 7)), x, z, r.uniform(6, 13), r.uniform(.8, 1)))
    for _ in range(5200):
        x, z = r.uniform(-58, 52), r.uniform(-44, 68)
        if (abs(x + 4) < 24 and abs(z) < 12.5) or (abs(x - SC[0]) < 6 and abs(z - SC[1]) < 3.6) or ac(x, z) < .25 or not ev_(x, z, 5.5): continue
        L.append((r.choice(('ot', 'cicek', 'ot', 'kuruot')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.08)))
    return L
DURAK = [('plan', 4, z1(4, 21), 21), ('aslan', -5.1, z1(-5.1, 10.6), 10.6), ('sapel', SC[0], z1(SC[0], 20.8), 20.8), ('ic-sapel', SC[0] - .4, .05, SC[1]), ('tarih', -25, z1(-25, 0), 0), ('payeler', -8, .06, 0), ('kubbe', CX - .6, .06, .6), ('apsis', 8.4, .06, 0), ('koridor', 15.4, .06, 0), ('koruma', 21, z1(21, 8), 8)]
