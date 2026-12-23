"""Tokat Yazmacılar Hanı: açık avlulu, iki katlı şehir hanı; altta taş-tuğla kemerler ve beş oda, üstte ahşap direkli revak ve odalar; baskı, kalıp oyma, boya ve kalem odaları.
Kaynak: tokat360.com (Kültür Portalı envanterinden: doğu-batı yönünde dikdörtgen, giriş kuzeyde ortada, iki yanında dükkânlar, altta güneyde 5 oda, üstte 8 + 8 + 4 + 1 oda, üst odalarda taş boya havuzları), docs/TOKAT.md.
Ölçüler, odaların kullanımı ve donanımı, çevre temsilîdir. Kuzey (giriş) = +z."""
from yer_kit import *
for ad in ('elvan', 'bordo', 'lacivert', 'siyah', 'kara', 'yarim', 'kgul', 'knar', 'kelma', 'kdal'): gy.TILE['img:tokat-' + ad] = 1.0; gy.MATS['img:tokat-' + ad] = ({'bordo': '#7a1f2b', 'lacivert': '#2b3f70', 'siyah': '#241f22'}.get(ad, '#8a6238' if ad[0] == 'k' and ad != 'kara' else '#e6dcc6'), .9, 0)
W_ = (1, .88, .7); T = 'moloz'; X, Z = 18.6, 25.0; ZA, ZB = -7.8, -17.2; XA, XB = -13.2, 10.8; K1 = 3.7; H2 = 3.0; YZ = ('elvan', 'bordo', 'lacivert', 'siyah', 'kara'); BAS = (0, 0, 27, .06)
SINIR = [(-34, 12), (-34, 1.5), (-19, .5), (-19, -26), (19, -26), (19, .5), (34, 1.5), (34, 12), (5, 11), (5, 34), (-5, 34), (-5, 11)]
ISIK = {'han': (3072, 40), 'oda': (2560, 48), 'esya': (2048, 40), 'sokak': (2304, 28)}; GUNES = ((.5, .72, .48), 3.0, (1, .93, .82)); TAVAN = 200; ADIM = .18
OA = (-7.92, 2.64); OK = (2.64, 7.92)   # baskı atölyesi, kalıp oyma odası (altta güney)
UB, UK, US = (-4.65, 0), (0, 4.65), (0, 4.65)   # üst kat: boya havuzu, kalem (güney); sergi (kuzey)
LAMBA = [(-5.4, 2.7, -22.2, 70, W_, .25), (-.2, 2.7, -22.2, 70, W_, .25), (5.3, 2.7, -22.2, 62, W_, .25), (-2.3, K1 + 2.5, -22.2, 62, W_, .25), (2.3, K1 + 2.5, -22.2, 70, W_, .25), (2.3, K1 + 2.5, -2.9, 70, W_, .25), (0, 2.8, -3.6, 40, W_, .25), (4.9, 2.6, -2.8, 62, W_, .25), (-4.9, 2.6, -2.8, 62, W_, .25)] + [(x, 2.9, z, 22, W_, .2) for x in (-8, 0, 8) for z in (-6.6, -18.4)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); n = fgur(x * .012, z * .012, 0, 2); d = np.maximum(np.abs(x) - 40, np.maximum(z - 40, -z - 34)); h = 5 * yumusak(d / 90) * n + 26 * yumusak((np.abs(x + 40) - 260) / 500) * (.6 + n) + 40 * yumusak((z - 260) / 500) * (.6 + n)
    R = np.hypot((x + 44) * .8, z + 165); k = fgur(x * .035, z * .035, 0, 7); h = h + 84 * yumusak(1.12 - R / 92 + .16 * k) ** 1.15 * (.86 + .2 * k); return h + 150 * yumusak((np.hypot(x, z) - 700) / 1300) * (.5 + .7 * fgur(x * .0021, z * .0021, 0, 5))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
YOL = [([(0, 40), (0, 24), (0, 8.4)], 5.4), ([(-44, 5.6), (0, 5.6), (44, 5.6)], 7.6)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny): n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); g = karis(linr('#7c8a4a'), linr('#a89c62'), n); g = karis(g, linr('#9c8d74'), yumusak((.86 - ny) / .22)); g = karis(g, linr('#9a917f'), yumusak((95 - np.hypot(x, z)) / 30) * .75); return karis(g, linr('#8d877c'), yumusak((2 - yolu(x, z)) / 2) * .8)
ARAZI = dict(cx=0, cz=-10, yari=60, R=2400, n=260, mal='cim', isik=60)
araziKes = lambda x, z: (np.abs(x) < X - .4) & (z < -.5) & (z > -Z + .4)
def bez(B, ad, p, q, h, dal=.06, f=0., n=8, vt=1.):
    """p-q ipine asılı yazma: iki yüzlü, hafif dalgalı; ad: doku ya da malzeme"""
    m = ad if ':' in ad or '@' in ad else 'img:tokat-' + ad; d = V(q[0] - p[0], 0, q[2] - p[2]); d = d / np.linalg.norm(d); N = V(-d[2], 0, d[0]); P = lambda s, t: tuple(V(*p) + (V(*q) - V(*p)) * s + V(0, -h * t, 0) + N * (dal * math.sin(s * 9 + f) * (.3 + t) + .1 * math.sin(f) * t))
    for i in range(n):
        for j in range(3): a, b, c, e = i / n, (i + 1) / n, j / 3, (j + 1) / 3; Q = [P(a, c), P(b, c), P(b, e), P(a, e)]; U = [(a, 1 - c * vt), (b, 1 - c * vt), (b, 1 - e * vt), (a, 1 - e * vt)]; [B.face(m, [tuple(V(*v) + N * s * .006) for v in Q], U, toward=tuple(V(*Q[0]) + N * s * 99), smooth=True) for s in (-1, 1)]
def kare(B, ad, M, w, h=None, y=0.): h = h or w; B.push(M); B.face('img:tokat-' + ad, [(-w / 2, y, .0), (w / 2, y, .0), (w / 2, y + h, .0), (-w / 2, y + h, .0)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, y, 99)); B.pop()
def kalip(B, x, y, z, s=.16, ad='gul', yaw=0, dik=False):
    """Baskı kalıbı: yatık (motif üstte) ya da dik (motif öne)"""
    B.push(tr(x, y, z) @ ry(yaw) @ (rx(0) if dik else rx(-pi / 2))); B.box('koyuahsap', (0, s / 2, -.03), (s, s, .06)); B.face('img:tokat-k' + ad, [(-s / 2, 0, .002), (s / 2, 0, .002), (s / 2, s, .002), (-s / 2, s, .002)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 0, 99)); B.pop()
def masa(B, x, z, w, d, y=0, h=.82, mat='eski-ahsap', ust='ahsap'): B.box(ust, (x, y + h - .04, z), (w, .08, d)); [B.box(mat, (x + sx * (w / 2 - .09), y + h / 2 - .04, z + sz * (d / 2 - .09)), (.11, h - .08, .11)) for sx in (-1, 1) for sz in (-1, 1)]; B.box(mat, (x, y + .2, z), (w - .2, .05, d - .2))
def pk(L, n, kap=(), w=.78, y=.95, h=1.35): return [dict(x0=c - w / 2, x1=c + w / 2, y0=y, y1=y + h) for i in range(n) for c in [L * (i + .5) / n] if not any(abs(c - q) < 1.0 for q in kap)]
def gy_(x0, x1): return dict(x0=x0, x1=x1, y0=.02, y1=2.1)
def han(B):
    # ---- dış duvarlar
    PS = [-15.6, -10.3, -4.95, 4.95, 10.3, 15.6]; O1 = [dict(x0=x - 1.35, x1=x + 1.35, y0=.02, y1=1.55, b='kemer', k=14) for x in PS] + [dict(x0=-1.55, x1=1.55, y0=.02, y1=1.85, b='kemer', k=16)]
    duvar(B, T, 2 * X, -1, K1, O1, x0=-X, adim=2.2); [(soge(B, 'kesme', o, .5), soveler(B, 'kesme', o, .3, .06, alt=False)) for o in O1]; B.box('kesme', (0, K1 - .05, .05), (2 * X + .1, .2, .14))
    PU = pk(2 * X, 16); PU = [dict(o, x0=o['x0'] - X, x1=o['x1'] - X, y0=K1 + .8, y1=K1 + 2.25) for o in PU]; duvar(B, 'siva', 2 * X, K1, K1 + H2, PU, x0=-X, z=.12, adim=3); [pencere(B, o, z=.12, d=.16, sove='ahsap', kasa='ahsap', w=.1) for o in PU]; B.face('ahsap', [(-X, K1 + .06, 0), (X, K1 + .06, 0), (X, K1 + .06, .14), (-X, K1 + .06, .14)], toward=V(0, -99, 0)); [B.box('ahsap', (0, y, .15), (2 * X + .1, .15, .09)) for y in (K1 + .1, K1 + .66, K1 + 2.42, K1 + H2 - .1)]; [B.box('ahsap', (-X + 2 * X * i / 16, K1 + H2 / 2, .15), (.13, H2, .09)) for i in range(17)]
    for a, b, k in (((X, 0), (X, -Z), 1), ((X, -Z), (-X, -Z), 2), ((-X, -Z), (-X, 0), 3)): M, L = cerceve(a, b); B.push(M); duvar(B, T, L, -1, K1, []); o = [dict(q, y0=K1 + .8, y1=K1 + 2.25) for q in pk(L, int(L / 2.6))]; duvar(B, 'siva', L, K1, K1 + H2, o); [pencere(B, q, d=.16, sove='ahsap', kasa='ahsap', w=.1) for q in o]; [B.box('ahsap', (L / 2, y, .03), (L + .1, .15, .09)) for y in (K1 + .1, K1 + H2 - .1)]; B.pop()
    # giriş geçidi (z 0 → -5.4) ve kapı kanatları
    kap = dict(x0=0, x1=3.1, y0=.02, y1=1.85, b='kemer', k=16); B.push(tr(0, 0, 0)); [B.face('moloz', [(s * 1.75, 0, -.5), (s * 1.75, 0, -5.4), (s * 1.75, 3.5, -5.4), (s * 1.75, 3.5, -.5)], toward=V(0, 1, -3)) for s in (-1, 1)]; B.push(tr(0, 0, -.5) @ ry(pi)); duvar(B, 'moloz', 3.5, 0, 3.5, [dict(kap, x0=-1.55, x1=1.55)], x0=-1.75, adim=.6); B.pop(); B.face('ahsap', [(-1.75, 3.5, -.5), (1.75, 3.5, -.5), (1.75, 3.5, -5.4), (-1.75, 3.5, -5.4)], toward=V(0, -99, 0)); [B.box('eski-ahsap', (0, 3.4, z), (3.5, .18, .16)) for z in np.arange(-1, -5.4, -.75)]; B.box('eski-ahsap', (0, 3.42, -5.42), (3.6, .3, .2)); yatay(B, 'doseme', [(-1.75, .4), (1.75, .4), (1.75, -5.4), (-1.75, -5.4)], .03)
    for s in (-1, 1): B.box('ahsap', (s * 1.66, 1.35, -1.35), (.09, 2.65, 1.5)); [B.box('demir', (s * 1.6, y, -1.35), (.04, .08, 1.45)) for y in (.5, 1.35, 2.2)]; [B.lathe('demir', [(0, 0), (.035, 0), (0, .04)], (s * 1.6, y, -1.35 + q), 6, (0, 0, s * pi / 2)) for y in (.8, 1.05, 1.65, 1.9) for q in (-.5, -.17, .17, .5)]
    B.pop(); B.box('kesme', (0, 3.32, .1), (2.4, .5, .08)); B.face('yazi:YAZMACILAR HANI', [(-1.12, 3.1, .145), (1.12, 3.1, .145), (1.12, 3.54, .145), (-1.12, 3.54, .145)], [(0, .25), (1, .25), (1, .75), (0, .75)], toward=V(0, 3, 99))
    # ---- avluya bakan iç cepheler (alt kat)
    n5 = 5.28; OG = []
    for i in range(5): x = XA + n5 * i + (13.2 + 13.2 - 5 * n5) / 2; ac = i in (1, 3); OG += [dict(gy_(x + .5, x + 1.6), acik=ac)] + [dict(x0=x + 2.05 + 1.02 * j, x1=x + 2.75 + 1.02 * j, y0=.95, y1=2.15) for j in range(3)]
    B.push(tr(0, 0, -19.6)); duvar(B, T, 26.4, 0, 3.5, OG, x0=-13.2, adim=2.4)
    for o in OG:
        if o['y0'] > .5: pencere(B, o, d=.3, sove='kesme', kasa='ahsap', w=.12) if not (OA[0] < o['x0'] < OK[1]) else (soge(B, 'kesme', o, .4), soveler(B, 'kesme', o, .12), [B.box('ahsap', (q, 1.55, -.2), (.05, 1.2, .05)) for q in np.linspace(o['x0'], o['x1'], 4)], [B.box('ahsap', ((o['x0'] + o['x1']) / 2, q, -.2), (.7, .05, .05)) for q in (.98, 1.55, 2.12)])
        elif o['acik']: soge(B, 'kesme', o, .4); soveler(B, 'kesme', o, .16, .05, alt=False); B.box('ahsap', (o['x0'] + .05, 1.05, -.42 - .5), (.06, 2.05, 1.0))
        else: kapi(B, o, d=.3)
    B.pop(); B.push(tr(0, 0, -5.4) @ ry(pi)); ON = [dict(x0=-1.75, x1=1.75, y0=0, y1=3.5)]; duvar(B, T, 26.4, 0, 3.5, ON, x0=-13.2, adim=2.4); [B.box('kesme', (x, 1.7, .02), (1.5, 2.2, .06)) and None for x in ()]; B.pop()
    B.push(cerceve((13.2, -5.4 - 14.2), (13.2, -5.4))[0] @ tr(0, 0, 0)); B.pop(); M, L = cerceve((13.2, -5.4), (13.2, -19.6)); B.push(cerceve((13.2, -19.6), (13.2, -5.4))[0] @ tr(L, 0, 0) @ ry(pi)); duvar(B, T, L, 0, 3.5, []); B.pop()
    B.face(T, [(XA, 0, -5.4), (XA, 0, -19.6), (XA, 3.6, -19.6), (XA, 3.6, -5.4)], [(0, 0), (14.2, 0), (14.2, 3.6), (0, 3.6)], toward=V(99, 1, -12)); B.face(T, [(13.2, 0, -5.4), (13.2, 0, -19.6), (13.2, 3.6, -19.6), (13.2, 3.6, -5.4)], [(0, 0), (14.2, 0), (14.2, 3.6), (0, 3.6)], toward=V(-99, 1, -12))
    # avlu ve revak altı döşemesi
    yatay(B, 'arnavut', [(XA, ZA + .15), (XB + .15, ZA + .15), (XB + .15, ZB - .15), (XA, ZB - .15)], .02); yatay(B, 'doseme', [(XA, -5.4), (13.2, -5.4), (13.2, ZA), (XA, ZA)], .03); yatay(B, 'doseme', [(XA, ZB), (13.2, ZB), (13.2, -19.6), (XA, -19.6)], .03); yatay(B, 'doseme', [(XB, ZA), (13.2, ZA), (13.2, ZB), (XB, ZB)], .03)
    # alt kemerler: taş ayak, tuğla kemer
    for (a, b, n) in (((XB, ZA), (XA, ZA), 6), ((XA, ZB), (XB, ZB), 6), ((XB, ZB), (XB, ZA), 2)):
        M, L = cerceve(a, b); s = L / n; O = [dict(x0=s * i + .32, x1=s * (i + 1) - .32, y0=0, y1=2.95 - (s - .64) / 2 + .1, b='kemer', k=14) for i in range(n)]
        for z_, q in ((0, 0), (-.5, 1)): B.push(M @ (tr(L, 0, -.5) @ ry(pi) if q else np.eye(4))); duvar(B, 'tugla', L, 1.0, 3.52, O, adim=1.4); duvar(B, 'kesme', L, 0, 1.0, [dict(o, y1=1.0, b='duz') for o in O]); [soveler(B, 'kesme', dict(o, y0=o['y1']), .16, .035, alt=False) for o in O]; B.pop()
        B.push(M); [soge(B, 'tugla', o, .5, esik=False) for o in O]; [B.box('kesme', (s * i, 1.02, -.25), (.76, .14, .62)) for i in range(n + 1)]; B.pop()
    # ---- üst kat döşemesi, revak direkleri, korkuluk
    for x0, x1, zz0, zz1 in ((XA, 13.2, ZA, -5.4), (XA, 13.2, -19.6, ZB), (XB, 13.2, ZB, ZA)):
        yatay(B, 'parke', [(x0, zz0), (x1, zz0), (x1, zz1), (x0, zz1)], K1); B.face('ahsap', [(x0, 3.5, zz0), (x1, 3.5, zz0), (x1, 3.5, zz1), (x0, 3.5, zz1)], toward=V(0, -99, 0)); n = int((x1 - x0) / .8); [B.box('eski-ahsap', (x0 + (x1 - x0) * i / n, 3.43, (zz0 + zz1) / 2), (.12, .14, zz1 - zz0)) for i in range(n + 1)]
        B.face('ahsap', [(x0, K1 + 2.92, zz0), (x1, K1 + 2.92, zz0), (x1, K1 + 2.92, zz1), (x0, K1 + 2.92, zz1)], toward=V(0, -99, 0))
    for (a, b, n) in (((XB, ZA), (XA, ZA), 6), ((XA, ZB), (XB, ZB), 6), ((XB, ZB), (XB, ZA), 2)):
        M, L = cerceve(a, b); s = L / n; B.push(M); B.box('ahsap', (L / 2, K1 - .1, .02), (L + .1, .24, .12)); B.box('ahsap', (L / 2, K1 + 2.8, -.1), (L + .2, .24, .2)); merdivenli = a == (XB, ZA)
        for i in range(n + 1):
            B.box('ahsap', (s * i, K1 + 1.36, -.1), (.2, 2.72, .2)); B.box('ahsap', (s * i, K1 + 2.62, -.1), (.8, .14, .18))
        for i in range(n):   # sıvalı kemer aynası
            o = dict(x0=s * i + .1, x1=s * (i + 1) - .1, y0=K1 + 1.75, y1=K1 + 1.75, b='kemer', k=16); f = lambda x, o=o: o['y1'] + .82 * math.sqrt(max(0, 1 - ((x - (o['x0'] + o['x1']) / 2) / ((o['x1'] - o['x0']) / 2)) ** 2)); K = kenar(o, 16)
            for p, q in zip(K, K[1:]): [B.face('siva', [(p, f(p), z_), (q, f(q), z_), (q, K1 + 2.7, z_), (p, K1 + 2.7, z_)], toward=V(p, 5, z_ * 999 + 60 * (1 if z_ > -.05 else -1))) for z_ in (-.02, -.18)]; B.face('siva', [(p, f(p), -.02), (q, f(q), -.02), (q, f(q), -.18), (p, f(p), -.18)], toward=V((o['x0'] + o['x1']) / 2, 0, -.1))
            if merdivenli and i == n - 1: P = [(s * i, K1, -.1), (L - 1.42, K1, -.1)]; B.box('ahsap', (L - 1.42, K1 + .5, -.1), (.1, 1.0, .1))
            else: P = [(s * i, K1, -.1), (s * (i + 1), K1, -.1)]
            l = P[1][0] - P[0][0]; m = (P[1][0] + P[0][0]) / 2; [B.box('ahsap', (m, K1 + y, -.1), (l, t, .09)) for y, t in ((.95, .08), (.14, .07))]; k_ = int(l / .17); [B.box('ahsap', (P[0][0] + l * (j + .5) / k_, K1 + .54, -.1), (.035, .76, .035)) for j in range(k_)]
        B.pop()
    # üst iç duvarlar: sıva, ahşap çatkı, kapılar
    N8 = 4.65; KU = {'s': [], 'n': []}
    for yon in 'sn':
        for i in range(8):
            x = -X + N8 * i; x0, x1 = max(x, -13.2), min(x + N8, 13.2)
            if x1 - x0 < 2: continue
            c = (x0 + x1) / 2; ac = (yon, round(x, 2)) in (('s', -4.65), ('s', 0.), ('n', 0.)); KU[yon] += [dict(gy_(c - 1.55, c - .35), y0=K1 + .02, y1=K1 + 2.0, acik=ac), dict(x0=c + .15, x1=c + .95, y0=K1 + .85, y1=K1 + 2.0, acik=ac), dict(x0=c + 1.1, x1=c + 1.9 if x1 - c > 2.1 else c + 1.6, y0=K1 + .85, y1=K1 + 2.0, acik=ac)]
    for yon, M, D_ in (('s', tr(0, 0, -19.6), 1), ('n', tr(0, 0, -5.4) @ ry(pi), -1)):
        O = KU[yon] if D_ > 0 else [dict(o, x0=-o['x1'], x1=-o['x0']) for o in KU[yon]]; B.push(M); duvar(B, 'siva', 26.4, K1, K1 + 2.92, O, x0=-13.2, adim=3); [B.box('ahsap', (0, y, .03), (26.4, .13, .08)) for y in (K1 + 2.25, K1 + 2.84)]
        for o in O:
            q = (o['x0'] + o['x1']) / 2; w = o['x1'] - o['x0']; dr = o['y0'] < K1 + .1
            [B.box('ahsap', (e, K1 + 1.1 if dr else (o['y0'] + o['y1']) / 2, .03), (.12, 2.2 if dr else 1.35, .09)) for e in (o['x0'] - .06, o['x1'] + .06)]; B.box('ahsap', (q, o['y1'] + .06, .03), (w + .24, .12, .09)); dr or B.box('ahsap', (q, o['y0'] - .06, .05), (w + .24, .12, .14))
            if o['acik']: soge(B, 'siva', o, .27, esik=False); dr and yatay(B, 'parke', [(o['x0'], .02), (o['x1'], .02), (o['x1'], -.3), (o['x0'], -.3)], K1 + .005); dr and B.box('ahsap', (o['x0'] + .05, K1 + 1.02, -.75), (.05, 1.95, .9)); dr or [B.box('ahsap', (e, (o['y0'] + o['y1']) / 2, -.1), (.04, 1.15, .04)) for e in np.linspace(o['x0'], o['x1'], 3)]
            elif dr: kapi(B, o, d=.2, sove='ahsap', w=.1)
            else: pencere(B, o, d=.14, sove='ahsap', kasa='ahsap', w=.08)
        B.pop()
    M = cerceve((13.2, -5.4), (13.2, -19.6))[0]
    B.push(tr(13.2, 0, -12.5) @ ry(-pi / 2)); O = [q for i in range(4) for c in [-7.1 + 3.55 * (i + .5)] for q in (dict(x0=c - 1.2, x1=c - .3, y0=K1 + .02, y1=K1 + 2.0), dict(x0=c + .2, x1=c + 1.1, y0=K1 + .85, y1=K1 + 2.0))]; duvar(B, 'siva', 14.2, K1, K1 + 2.92, O, x0=-7.1); [kapi(B, o, d=.2, sove='ahsap', w=.1) if o['y0'] < K1 + .1 else pencere(B, o, d=.14, sove='ahsap', kasa='ahsap', w=.08) for o in O]; [B.box('ahsap', (0, y, .03), (14.2, .13, .08)) for y in (K1 + 2.25, K1 + 2.84)]; B.pop()
    B.push(tr(XA, 0, -12.5) @ ry(pi / 2)); O = [dict(x0=c - .4, x1=c + .4, y0=K1 + .85, y1=K1 + 2.0) for c in (-3, -1.4, .2, 1.8)] + [dict(x0=-6.5, x1=-5.6, y0=K1 + .02, y1=K1 + 2.0)]; duvar(B, 'siva', 14.2, K1 - .2, K1 + 2.92, O, x0=-7.1); [kapi(B, o, d=.2, sove='ahsap', w=.1) if o['y0'] < K1 + .1 else pencere(B, o, d=.14, sove='ahsap', kasa='ahsap', w=.08) for o in O]; [B.box('ahsap', (0, y, .03), (14.2, .13, .08)) for y in (K1, K1 + 2.25, K1 + 2.84)]; B.pop()
    # taş merdiven: avlunun doğu ucunda, kuzey revağına çıkar
    n = 17; za, zb = ZB + .9, ZA - .5
    for i in range(n): zz = za + (zb - za) * (i + .5) / n; B.box('kesme', (XA + .72, K1 * (i + 1) / n / 2, zz), (1.4, K1 * (i + 1) / n, (zb - za) / n + .01))
    B.box('kesme', (XA + .72, K1 - .15, ZA - .24), (1.4, .3, .54)); B.tube('demir', [(XA + 1.38, .95, za), (XA + 1.38, K1 + .95, zb)], .03, 6); [B.box('demir', (XA + 1.38, K1 * t + .5, za + (zb - za) * t), (.03, .95, .03)) for t in np.linspace(0, 1, 12)]
    # çatı: dört kol, dışa ve avluya eğimli
    ye, yr = K1 + H2 + .02, K1 + H2 + 1.75; s = .65; D = [(-X - s, s), (X + s, s), (X + s, -Z - s), (-X - s, -Z - s)]; I_ = [(XA - .5 + .0, ZA - s + .0), (XB - s, ZA - s), (XB - s, ZB + s), (XA - .5, ZB + s)]; I_ = [(XA + .55, ZA - s), (XB - s, ZA - s), (XB - s, ZB + s), (XA + .55, ZB + s)]; R = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(D, I_)]
    for i in range(4):
        j = (i + 1) % 4
        for a, b, c, d, e in ((D[i], D[j], R[j], R[i], 1), (I_[i], I_[j], R[j], R[i], -1)):
            l = math.dist(a, b); u = V(b[0] - a[0], b[1] - a[1], 0) / l; f = lambda p: ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1], abs((p[0] - a[0]) * u[1] - (p[1] - a[1]) * u[0]) * 1.08); B.face('kiremit', [(a[0], ye + .1, a[1]), (b[0], ye + .1, b[1]), (c[0], yr, c[1]), (d[0], yr, d[1])], [f(a), f(b), f(c), f(d)], toward=V(0, 9999, 0)); B.box('ahsap', ((a[0] + b[0]) / 2, ye + .02, (a[1] + b[1]) / 2), (l, .16, .06), (0, -math.atan2(b[1] - a[1], b[0] - a[0]), 0))
        B.tube('kiremit', [(R[i][0], yr + .02, R[i][1]), (R[j][0], yr + .02, R[j][1])], .12, 6)
    [B.face('ahsap', q, toward=V(0, -999, 0)) for q in ([(-X - s, ye - .04, s), (X + s, ye - .04, s), (X + s, ye - .04, 0), (-X - s, ye - .04, 0)], [(-X - s, ye - .04, 0), (-X, ye - .04, 0), (-X, ye - .04, -Z), (-X - s, ye - .04, -Z)], [(X, ye - .04, 0), (X + s, ye - .04, 0), (X + s, ye - .04, -Z), (X, ye - .04, -Z)])]
    for x, z in ((-9, -2.7), (7, -2.7), (-6, -22.4), (6, -22.4), (15.6, -13)): B.box('tugla', (x, yr - .1, z + .9), (.6, 1.9, .6)); B.box('kiremit', (x, yr + .92, z + .9), (.78, .12, .78))
def odalar(B, E):
    r = random.Random(3); XP = [OA[0] + .5, OA[0] + 1.6]; zk = -20.0
    ic = lambda x0, x1, O, y: [dict(o, x0=x1 - o['x1'], x1=x1 - o['x0'], y0=o['y0'] - y, y1=o['y1'] - y) for o in O]
    OG = [o for i in (1, 2, 3) for x in [XA + 5.28 * i] for o in [gy_(x + .5, x + 1.6)] * (i != 2) + [gy_(x + .5, x + 1.6)] * 0 + [dict(x0=x + 2.05 + 1.02 * j, x1=x + 2.75 + 1.02 * j, y0=.95, y1=2.15) for j in range(3)]]
    aa = lambda L, xs: [dict(x0=q - .42, x1=q + .42, y0=1.5, y1=2.5) for q in xs]
    def od(x0, x1, z0, z1_, y, h, yon, O, xs, ic_='siva', zm='doseme'):
        L = x1 - x0; arka_ = aa(L, xs); B.push(tr(0, y, 0)); oda(B, x0, x1, z0, z1_, 0, h, ic_, zm, 'ahsap', {'s' if yon == 's' else 'n': O, 'n' if yon == 's' else 's': arka_}); [B.box('eski-ahsap', (q, h - .1, (z0 + z1_) / 2), (.16, .2, z1_ - z0)) for q in np.arange(x0 + .5, x1, .95)]
        B.push(cerceve((x0, z0), (x1, z0))[0] if yon == 's' else cerceve((x1, z1_), (x0, z1_))[0]); [aydinlik(B, o, d=.18) for o in arka_]; B.pop(); B.pop()
    od(OA[0] + .02, OA[1] - .1, -24.5, zk, .03, 3.4, 's', [o for o in ic(0, OA[1] - .1, OG, .03) if 0 < o['x0'] < OA[1] - OA[0]], (2.6, 5.2, 7.9)); od(OK[0] + .1, OK[1] - .02, -24.5, zk, .03, 3.4, 's', [o for o in ic(0, OK[1] - .02, OG, .03) if 0 < o['x0'] < OK[1] - OK[0]], (1.5, 3.7))
    ku = lambda c: [dict(gy_(c - 1.55, c - .35), y0=.02, y1=2.0), dict(x0=c + .15, x1=c + .95, y0=.85, y1=2.0), dict(x0=c + 1.1, x1=c + 1.9, y0=.85, y1=2.0)]
    for (x0, x1), zz0, zz1, yon in ((UB, -24.6, -19.85, 's'), (UK, -24.6, -19.85, 's'), (US, -5.15, -.35, 'n')):
        a, b = x0 + .06, x1 - .06; O = ku((x0 + x1) / 2); O = [dict(o, x0=b - o['x1'], x1=b - o['x0']) if yon == 's' else dict(o, x0=o['x0'] - a, x1=o['x1'] - a) for o in O]; od(a, b, zz0, zz1, K1 + .0, 2.9, yon, O, (1.4, 3.1), 'siva', 'parke')
    for x0 in (3.0, -6.9): od(x0 if x0 > 0 else -6.9, x0 + 3.9, -5.2, -.5, .03, 3.4, 'n', [], (), 'siva', 'doseme') if False else None
    for s in (-1, 1):   # girişin iki yanındaki dükkânlar: sokağa açık
        a, b = (2.0, 7.6) if s > 0 else (-7.6, -2.0); o = dict(x0=b - (4.95 * s + 1.35), x1=b - (4.95 * s - 1.35), y0=0, y1=1.55, b='kemer', k=14); oda(B, a, b, -5.2, -.5, .03, 3.4, 'siva', 'doseme', 'ahsap', {'s': [dict(o, y0=.03)]}); [B.box('eski-ahsap', (q, 3.3, -2.85), (.16, .2, 4.7)) for q in np.arange(a + .5, b, .95)]
    # ---- baskı atölyesi
    E.push(tr(0, .03, 0)); masa(E, -3.4, -22.3, 3.6, 1.5); E.box('bez', (-3.4, .84, -22.3), (3.4, .05, 1.36)); q = (-3.4, .87, -22.3); E.face('img:tokat-yarim', [(q[0] - .62, .868, q[2] + .62), (q[0] + .62, .868, q[2] + .62), (q[0] + .62, .868, q[2] - .62), (q[0] - .62, .868, q[2] - .62)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 99, 0))
    [kalip(E, -4.55 + .22 * i, .93, -22.0 - .25 * (i % 2), .17, ad, .3 * i) for i, ad in enumerate(('gul', 'nar'))]; [kalip(E, -2.35 + .25 * i, .93, -22.6 + .28 * i, .19, ad, -.4 * i) for i, ad in enumerate(('dal', 'elma', 'gul'))]; E.box('ahsap', (-2.2, .92, -21.85), (.42, .1, .34)); E.box('siyah', (-2.2, .965, -21.85), (.36, .02, .28)); masa(E, -6.9, -22.2, .9, 3.2, 0, .85); [E.lathe('bakir', [(.08, 0), (.2, .04), (.22, .16), (.2, .16), (.18, .06), (0, .05)], (-6.9, .85, -23.3 + .55 * i), 16) or E.lathe(boya(c, 'su') if False else c_, [(.195, .12), (0, .12)], (-6.9, .85, -23.3 + .55 * i), 14) for i, (c, c_) in enumerate((('#000', 'siyah'), ('#a22', boya('#b2322b', 'bez')), ('#383', boya('#3f7a43', 'bez')), ('#db3', boya('#dba63c', 'bez')), ('#247', boya('#2b3f70', 'bez'))))]
    [E.box('ahsap', (-1.6 + 1.05, y, -24.35), (3.4, .05, .28)) for y in (.55, .95)]; [kalip(E, -2.1 + .24 * i, .58 + .4 * j, -24.3, .2 - .02 * (i % 3), ('gul', 'nar', 'elma', 'dal')[(i * 3 + j) % 4], 0, True) for i in range(13) for j in range(2)]; [bez(E, YZ[(i * 2 + 4) % 5], (-7.6 + .02, 2.75, -20.7 - 1.2 * i), (-7.6 + .021, 2.75, -21.7 - 1.2 * i), 1.0, .015, i) for i in range(0)]; E.tube('kil', [(-7.7, 2.7, -21.0), (2.4, 2.7, -21.0)], .012, 4); [bez(E, YZ[(i * 3 + 4) % 5], (-7.3 + 1.5 * i, 2.7, -21.0), (-6.2 + 1.5 * i, 2.7, -21.0), 1.05, .05, i * 1.7) for i in (0, 4, 5)]; bank(E, -3.4, -23.6, 0, 0, 1.6, 'ahsap')
    E.box('ahsap', (1.4, .45, -22.6), (1.5, .9, .7)); [E.box(boya(c, 'bez'), (1.0 + .4 * (i % 3), .95 + .09 * (i // 3), -22.6), (.36, .09, .5)) for i, c in enumerate(('#efe6d2', '#e6d9bd', '#efe6d2', '#b2322b', '#2b3f70', '#efe6d2'))]
    # ---- kalıp oyma odası
    masa(E, 5.2, -22.2, 2.6, 1.1, 0, .75); [kalip(E, 4.3 + .42 * i, .81, -22.35 + .22 * (i % 2), .24, ad, .25 * i) for i, ad in enumerate(('elma', 'gul', 'dal'))]; E.box('ahsap', (5.95, .84, -22.1), (.3, .12, .3)); [(E.lathe('ahsap', [(.018, 0), (.024, .06), (.014, .1), (0, .1)], (4.2 + .13 * i, .765, -21.85), 7, (0, 0, -pi / 2)), E.box('celik', (4.2 + .13 * i, .77, -21.72), (.012, .008, .14))) for i in range(7)]; rr = random.Random(8); [E.box('ahsap', (rr.uniform(4.0, 6.4), .756, rr.uniform(-22.65, -21.8)), (.05, .008, .015), (0, rr.random() * 3, 0)) for _ in range(40)]; [E.box('ahsap', (rr.uniform(4.0, 6.4), .008, rr.uniform(-21.6, -21.0)), (.07, .01, .02), (0, rr.random() * 3, 0)) for _ in range(30)]; bank(E, 5.2, -23.3, 0, 0, 1.2, 'ahsap')
    [E.lathe('ahsap', [(.17 - .02 * (i % 3), 0), (.17 - .02 * (i % 3), 1.0), (0, 1.0)], (7.5 - .02, .18 + .34 * (i // 4), -24.1 + .36 * (i % 4) + .17 * (i // 4 % 2)), 12, (0, 0, pi / 2)) for i in range(10)]; [E.box('ahsap', (4.5, y, -24.35), (3.0, .05, .28)) for y in (1.2,)]; [kalip(E, 3.2 + .25 * i, 1.225, -24.3, .2 + .02 * (i % 2), ('nar', 'dal', 'gul', 'elma')[i % 4], 0, True) for i in range(11)]; [E.box('ahsap', (3.05 + .5 * (i % 3), .15 + .22 * (i // 3), -24.2), (.44, .18, .4)) for i in range(7)]; E.pop()
    # ---- boya odası (üst): taş havuzlar
    E.push(tr(0, K1, 0)); f = [('#8f2a26', 'bez'), ('#2b3f70', 'bez'), ('#c9982f', 'bez')]
    for i, (c, m) in enumerate(f): x = -3.95 + 1.2 * i; zz = -23.95; E.box('kesme', (x, .33, zz + .5), (1.16, .66, .12)); E.box('kesme', (x, .33, zz - .5), (1.16, .66, .12)); [E.box('kesme', (x + s * .53, .33, zz), (.1, .66, .92)) for s in (-1, 1)]; E.face(boya(c, m), [(x - .5, .5, zz - .46), (x + .5, .5, zz - .46), (x + .5, .5, zz + .46), (x - .5, .5, zz + .46)], toward=V(0, 99, 0)); bez(E, boya(c, m), (x - .3, .78, zz + .57), (x + .3, .78, zz + .57), .5, .008, i)
    E.lathe('bakir', [(.3, 0), (.42, .2), (.44, .55), (.47, .6), (.4, .6), (.36, .1), (0, .08)], (-.75, .2, -21.2), 22); E.lathe(boya('#3f7a43', 'bez'), [(.4, .5), (0, .5)], (-.75, .2, -21.2), 18); [E.box('kesme', (-.75 + .3 * cos(q), .1, -21.2 + .3 * math.sin(q)), (.16, .2, .16)) for q in (0, 2.1, 4.2)]; E.tube('ahsap', [(-.9, .3, -21.3), (-.45, 1.4, -20.95)], .025, 6); E.tube('kil', [(-4.55, 2.35, -21.9), (-.1, 2.35, -21.9)], .012, 4); [bez(E, ('bordo', boya('#2b3f70', 'bez'), 'elvan')[i], (-4.35 + 1.45 * i, 2.35, -21.9), (-3.3 + 1.45 * i, 2.35, -21.9), 1.0, .05, 2 + i) for i in (0, 1)]
    # ---- kalem odası (üst): kara kalıp üstüne fırçayla boya
    for i, (x, ad) in enumerate(((1.2, 'kara'), (3.3, 'elvan'))): masa(E, x, -22.9, 1.45, 1.3, 0, .6); E.face('img:tokat-' + ad, [(x - .55, .612, -22.35), (x + .55, .612, -22.35), (x + .55, .612, -23.45), (x - .55, .612, -23.45)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 99, 0)); [(E.lathe('seramik', [(.04, 0), (.06, .06), (.05, .06), (0, .02)], (x - .63, .61, -23.3 + .16 * j), 10), E.lathe(boya(c, 'bez'), [(.05, .05), (0, .05)], (x - .63, .61, -23.3 + .16 * j), 9)) for j, c in enumerate(('#b2322b', '#3f7a43', '#dba63c', '#2b3f70'))]; [E.tube('ahsap', [(x + .62, .62, -23.2 + .1 * j), (x + .66, .625, -23.0 + .1 * j)], .008, 5) for j in range(3)]; bank(E, x, -24.0, 0, 0, 1.0, 'ahsap')
    kare(E, 'lacivert', tr(1.0, .0, -24.53) if False else tr(.13, 1.0, -22.3) @ ry(pi / 2), 1.15); kare(E, 'bordo', tr(4.52, 1.0, -22.3) @ ry(-pi / 2), 1.15)
    # ---- sergi odası (üst kuzey)
    for i, ad in enumerate(('elvan', 'siyah')): kare(E, ad, tr(.12, .75, -3.9 + 1.75 * i) @ ry(pi / 2), 1.5); [E.box('ahsap', (.1, .75 + 1.55 * s - .02, -3.9 + 1.75 * i), (.05, .06, 1.62)) for s in (0, 1)]
    for i, ad in enumerate(('bordo', 'lacivert')): kare(E, ad, tr(4.53, .75, -3.9 + 1.75 * i) @ ry(-pi / 2), 1.5); [E.box('ahsap', (4.55, .75 + 1.55 * s - .02, -3.9 + 1.75 * i), (.05, .06, 1.62)) for s in (0, 1)]
    masa(E, 2.35, -1.5, 1.9, .8, 0, .85); [kalip(E, 1.65 + .35 * i, .9, -1.45, .26, ad, .1) for i, ad in enumerate(('gul', 'nar', 'elma', 'dal'))]; E.pop()
    # ---- dükkânlar
    E.push(tr(0, .03, 0)); [E.box('ahsap', (4.8, y, -4.98), (5.0, .05, .4)) for y in (.6, 1.1, 1.6, 2.1)]; [E.box(boya(r.choice(('#b2322b', '#2b3f70', '#efe6d2', '#dba63c', '#3f7a43', '#7a1f2b', '#241f22')), 'bez'), (2.6 + .4 * i, .62 + .5 * j + .05 + .09 * k, -4.98), (.34, .085, .34)) for i in range(12) for j in range(4) for k in range(3)]; masa(E, 5.9, -2.2, 2.4, .8, 0, .9); [E.box(boya(c, 'bez'), (5.1 + .5 * i, .95, -2.2), (.4, .1, .5)) for i, c in enumerate(('#b2322b', '#efe6d2', '#2b3f70', '#dba63c'))]; kare(E, 'elvan', tr(2.02, 1.0, -2.6) @ ry(pi / 2), 1.3); kare(E, 'siyah', tr(7.58, 1.2, -4.0) @ ry(-pi / 2), 1.2)
    masa(E, -4.8, -4.6, 4.6, .7, 0, .85); [(E.lathe('bez', [(.17, 0), (.23, .15), (.22, .42), (.2, .46), (.19, .38)], (-6.8 + .52 * i, 0, -3.9), 11), E.lathe(boya(c, 'toprak'), [(.19, .38), (0, .52)], (-6.8 + .52 * i, 0, -3.9), 11)) for i, c in enumerate(('#8f2a26', '#c9982f', '#5b4a2e', '#2b3f70', '#6f7a3a', '#3a2a22', '#b4663a', '#d9c9a0'))]; [(E.lathe('cam', [(.07, 0), (.075, .16), (.05, .19), (.05, .22), (0, .22)], (-6.8 + .3 * i, .85, -4.65), 9), E.lathe(boya(('#8f2a26', '#c9982f', '#2b3f70', '#3f7a43', '#5b4a2e')[i % 5], 'toprak'), [(.066, .01), (.07, .14), (0, .15)], (-6.8 + .3 * i, .85, -4.65), 8)) for i in range(14)]; E.box('ahsap', (-3.0, .45, -1.9), (1.4, .9, .6)); E.lathe('pirinc', [(.12, 0), (.03, .05), (.03, .4), (0, .4)], (-3.0, .9, -1.9), 12); E.box('pirinc', (-3.0, 1.3, -1.9), (.6, .02, .02)); [E.lathe('pirinc', [(.12, 0), (.1, -.03), (0, -.03)], (-3.0 + s * .28, 1.1, -1.9), 12) for s in (-1, 1)]; E.pop()
    # ---- avlu: iplerde yazmalar, kuyu
    for i, z in enumerate((-9.6, -12.0, -14.4)):
        a, b = (XA + 1.6, K1 + 2.1, z), (XB + .1, K1 + 2.1, z); P = [(a[0] + (b[0] - a[0]) * t, a[1] - 1.0 * 4 * t * (1 - t) * .55, z) for t in np.linspace(0, 1, 25)]; E.tube('kil', P, .014, 4); [E.tube('ahsap', [(q, K1 + .9, z), (q, K1 + 2.2, z)], .04, 6) for q in (b[0],)]
        for j in range(7):
            t0 = .07 + j * .128 + .02 * (i % 2); t1 = t0 + .092; y = lambda t: a[1] - 2.2 * t * (1 - t); ad = YZ[(j * 2 + i * 3) % 5]; bez(E, ad if (i + j) % 4 else boya(('#b2322b', '#2b3f70', '#dba63c')[(i + j) // 4 % 3], 'bez'), (a[0] + (b[0] - a[0]) * t0, y(t0), z), (a[0] + (b[0] - a[0]) * t1, y(t1), z), 1.7, .09, i * 2 + j * 1.3)
    E.lathe('kesme', [(1.0, 0), (1.0, .8), (1.08, .84), (1.08, .95), (.72, .95), (.7, .1)], (6.6, .02, -15.0), 20); E.lathe('koyu', [(.72, .3), (0, .3)], (6.6, .02, -15.0), 16); [E.box('eski-ahsap', (6.6 + s * .95, 1.3, -15.0), (.12, 2.3, .12)) for s in (-1, 1)]; E.tube('eski-ahsap', [(5.5, 2.35, -15), (7.7, 2.35, -15)], .06, 8); E.tube('kil', [(6.6, 2.3, -15), (6.6, 1.3, -15)], .015, 4); E.lathe('ahsap', [(.12, 0), (.16, .28), (.13, .28), (0, .04)], (6.6, 1.02, -15), 12); [E.lathe('bakir', [(.35, 0), (.5, .2), (.52, .45), (.46, .45), (.42, .12), (0, .1)], (x, .02, z), 22) for x, z in ((3.6, -15.9), (2.2, -16.1))]; [E.lathe(boya(c, 'bez'), [(.47, .36), (0, .36)], (x, .02, z), 18) for x, z, c in ((3.6, -15.9, '#8f2a26'), (2.2, -16.1, '#2b3f70'))]; bank(E, -8, -9.0, 0, .02, 1.8, 'ahsap'); bank(E, 8.6, -9.2, 0, .02, 1.8, 'ahsap')
def sokak(B, U):
    [yolser(B, z1, p, q, 'arnavut', .045 - .02 * i, 6) for i, (p, q) in enumerate(EG)]; REN = ['siva', boya('#e2cfa6'), boya('#c9a27a'), boya('#d8c2a8'), 'siva', boya('#b8c0b0')]
    L = [(-8.6, 14.6, pi, 9.4, 9, 2), (8.8, 14.8, pi, 9.6, 9, 3), (19, 14.6, pi, 9, 8.6, 2), (29.6, 14.6, pi, 9.4, 9, 3), (-19, 14.6, pi, 9, 8.6, 3), (-29.6, 14.6, pi, 9.4, 9, 2), (-8.4, 25.4, pi / 2, 8.6, 9.4, 3), (8.4, 25.6, -pi / 2, 8.6, 9, 2), (-8.4, 35.4, pi / 2, 9, 9.4, 2), (8.6, 35.8, -pi / 2, 9, 9, 3), (24.4, -4.4, 0, 9.4, 8.6, 2), (35, -4.4, 0, 9.4, 8.6, 3), (-24.4, -4.4, 0, 9.4, 8.6, 3), (-35, -4.4, 0, 9.4, 8.6, 2), (0, 48, pi, 12, 9, 3)]
    for i, (x, z, yw, w, d, kat) in enumerate(L): c = [[(-w * .34, w * .34, .8)], [(-w * .47, -w * .05, .7), (w * .08, w * .47, .7)], [(-w / 2, w / 2, .6)], [(-w * .45, w * .12, .8)]][i % 4]; konak(B, x, z, yw, w, d, kat, 2.8, 0, T, REN[(i * 5 + 1) % 6], c, (), ('ahsap', 'eski-ahsap')[i % 2], i, 1.5, 1.7, .8, True, i % 3 == 0, kapix=(-1.2, 1.4, 0)[i % 3], sagir='n')
    levha(B, 3.4, 9.8, 0, .05, 'YAZMACILAR|HANI'); r = random.Random(6); k = 0
    while k < 150:
        a, d = r.random() * 2 * pi, r.uniform(46, 210); x, z = d * cos(a), -8 + d * math.sin(a)
        if (abs(x) < 42 and -34 < z < 46) or z1(x, z) > 16: continue
        evuzak(U, x, z, r.choice((0, pi / 2, pi, -pi / 2)) + r.uniform(-.3, .3), r.uniform(8, 13), r.uniform(8, 11), r.choice((2, 2, 3)), 2.8, z1(x, z), T, REN[k % 6], k, 5); k += 1
    # kale: kayalığın tepesinde yıkık surlar
    P = [(-78, -150), (-62, -140), (-44, -138), (-28, -146), (-18, -160), (-22, -176), (-40, -188), (-62, -186)]; [surd(U, z1, a, b, 2.4, 7.5, mat='kirectasi', ustm='kirectasi', dip=14, tohum=i, yik=.55, maz=i % 3 == 0) for i, (a, b) in enumerate(zip(P, P[1:]))]; [burcd(U, z1, x, z, 4, 11, 'yuvarlak' if i % 2 else 'kare', .4 * i, 'kirectasi', 'kirectasi', 14, i % 2 == 0, i) for i, (x, z) in enumerate(P[::2])]
def model():
    H, O, E, S, U, N = Builder(), Builder(), Builder(), Builder(), Builder(), Builder(); han(H); odalar(O, E); sokak(S, U); kent(N, 200, 9, lambda q: (lambda x, z: None if np.hypot(x + 40, z + 160) < 130 else (x, z))(q.uniform(-420, 420), q.uniform(-330, 520)) if False else (q.uniform(-460, 460), q.uniform(215, 620)), zemin, (3, 9), .75); return {'han': H, 'oda': O, 'esya': E, 'sokak': S, 'uzak-ev': U, 'uzak-kent': N}
def serp(r):
    L = [(11, -14.6, 9.6, 6, .95), (4, 14.4, 9.4, 6.5, 1), (12, 24, 9.4, 6, .95), (7, -25.6, 1.6, 1.6, 1), (13, -3.9, 19.6, 6, 1)]
    for _ in range(700):
        x, z = r.uniform(-300, 300), r.uniform(-320, 260)
        if (abs(x) < 40 and -33 < z < 46) or (np.hypot((x + 44) * .8, z + 165) < 74): continue
        L.append((r.choice((4, 5, 11, 12, 8, 9, 10, 7)), x, z, r.uniform(5, 10), r.uniform(.8, 1.05)))
    return L
DURAK = [('han', 0, .05, 12), ('avlu', -1, .02, -9.4), ('dukkan', 4.95, .03, -1.6), ('boyalar', -4.95, .03, -2.2), ('baski', -3.4, .03, -20.9), ('ihlamur', 5.2, .03, -20.9), ('boya', -2.4, K1, -22.6), ('kalem', 2.3, K1, -21.4), ('motif', 2.3, K1, -3.4), ('kale', 0, .05, 27)]
