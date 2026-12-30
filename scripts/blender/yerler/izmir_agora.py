"""Smyrna Agorası (İzmir, Konak): geniş avlu, kuzeyde tonozlu bodrumuyla uzun bazilika, batıda sütunları ayakta batı stoası ve altındaki su yollu galeriler, Faustina Kapısı.
Bazilika 165 × 28 m, bodrumda dört paralel galeri, iki gözlü kapı (docs/YENILEME-EGE.md). Bazilika ve avlu yarı boyda verildi; sütunların sayısı ve yeri, galeri içindeki eşyalar, su kanalları ve çevredeki kent temsilîdir. Kuzey -z, batı -x."""
from akd_kit import *
MB = [boya(h, 'mermer') for h in ('#cbc4b6', '#b9b2a4', '#aaa294')]; TK = boya('#c2b59b', 'kirectasi'); T2 = boya('#ab9e86', 'moloz'); TT = boya('#b3a78f', 'tas'); DA = boya('#b0a48b', 'doseme'); AN = boya('#a59a8c', 'andezit'); TG = boya('#b0705a', 'tugla'); BY = boya('#d9cfba', 'siva')
AV, BD = 0.0, -5.2; X0, X1, Z0, Z1 = -36, 46, -58, -30; YASAK = {'koyu', 'su'}; TAVAN = 200; GUNES = ((.55, .5, .55), 3.1, (1, .92, .78))
GZ = [-55.4, -48.6, -41.8, -35.0]; GW = 5.4   # bazilika bodrumunda dört galeri
LAMBA = [(x, BD + 4.1, z, 230, (1, .84, .62), .3) for z in GZ for x in ((-28, -8, 14, 36) if z > -50 else (-18, 4, 26))] + [(-44.6, BD + 3.2, z, 200, (1, .84, .62), .3) for z in (-16, 2, 20)] + [(-51.6, BD + 3.2, z, 190, (1, .84, .62), .3) for z in (-8, 12)]
ISIK = {'bazilika': (4096, 22), 'bodrum': (3584, 26), 'stoa': (4096, 26), 'avlu': (2560, 20), 'cevre': (2560, 12)}
YOL = [([(38, 26), (24, 14), (8, 4), (-4, -14), (-4, -26)], 3.4), ([(8, 4), (-14, 6), (-30, 6)], 3.0), ([(-4, -26), (20, -26), (40, -26)], 3.0), ([(-30, 24), (-34, 34), (-40, 36.6)], 2.6)]; EG, yk_ = yolag(YOL); BAS = (37, 0, 25.4, .85)
SINIR = [(52, 34), (52, -64), (-58, -64), (-58, 42), (30, 42)]
MER = (-10.6, -28.2)   # avludan bodruma inen merdiven
def cukur(x, z):
    baz = np.maximum(np.maximum(X0 - .55 - x, x - X1 - .55), np.maximum(Z0 - .55 - z, z - Z1 - .55)); st = np.maximum(np.maximum(-56 - x, x + 40.05), np.maximum(-26.55 - z, z - 28.55)); mr = np.maximum(np.abs(x - 6) - 2.1, np.abs(z + 25.4) - 5.0); mr2 = np.maximum(np.abs(x + 47) - 1.9, np.abs(z - 32) - 5.0); return np.minimum.reduce([baz, st, mr, mr2])
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = np.maximum(np.maximum(x - 52, -58 - x), np.maximum(-64 - z, z - 42)); h = .12 * fgur(x * .06, z * .06, 0, 1) * np.clip(yk_(x, z) / 3, 0, 1) * np.clip((40 - np.abs(x)) / 6, 0, 1); h = h + 3.6 * yumusak((d + .5) / 1.6)
    h = np.where(cukur(x, z) < 0, BD - .5, h); r = np.hypot(x - 260, z - 620); kad = 165 * yumusak(1.05 - r / 700) * (.85 + .3 * fgur(x * .004, z * .004, 0, 4)); h = h + kad * np.clip((d - 6) / 60, 0, 1); h = h - 14 * yumusak((-z - 160) / 500) - 14 * yumusak((-z - 700) / 260); s = np.hypot(x, z); return h + 330 * yumusak((s - 2600) / 1200) * (.5 + .6 * fgur(x * .0011, z * .0011, 0, 8)) * (z > -4000)
z1 = sf(zemin); renk = akrenk(yk_, .3, .4, tas='#b5a98f', kumr='#bfb294', dokut=CIMTON, yol_='#c6b998', ot=('#74843f', '#a3975a'), uz=('#7d8a5c', 260, 300)); ARAZI = dict(cx=-3, cz=-12, yari=95, R=4200, n=380, mal='cim', isik=110)
def delik_kemer(B, mat, x, z, w, y0, h, d): pass
def bazilika():
    B = Builder(); y = AV; L = X1 - X0; cx = (X0 + X1) / 2
    # zemin döşemesi (bodrumun üstü): merdiven ağzı ve iki ışık boşluğu açık
    BO = [(3, 9, -37.6, -32.4), (-24, -19, -51, -46.2), (24, 29, -51, -46.2)]; XS = sorted({X0, X1} | {b[i] for b in BO for i in (0, 1)}); ZS = sorted({Z0, Z1} | {b[i] for b in BO for i in (2, 3)})
    for a, b in zip(XS, XS[1:]):
        for c, d in zip(ZS, ZS[1:]):
            if any(q[0] <= a and b <= q[1] and q[2] <= c and d <= q[3] for q in BO): continue
            yatay(B, DA, [(a, c), (b, c), (b, d), (a, d)], y + .02)
    for i, (a, b, c, d) in enumerate(BO):
        for (p, q) in (((a, d), (b, d)), ((b, d), (b, c)), ((b, c), (a, c)), ((a, c), (a, d))): M, l = cerceve(p, q, y); B.push(M); [B.box(TT, (l / 2, -.28, .0), (l + .3, .62, .3))]; B.pop(); parapet(B, p, q, y, y, .3, .02, TK) if not (i == 0 and p[1] == q[1] == d) else None
    # duvarlar: kuzeyde ana sokağa bakan cephe, iki kısa uç, güneyde basamaklı kenar
    yduv(B, (X1, Z0), (X0, Z0), 4.6, 1.2, [(q, 2.2, 3.2, 0, 0, 'kemer') for q in (12, 41, 70)] + [(q, 1.4, 2.4, 0, .9, 'kemer') for q in (22, 31, 51, 60)], TK, None, y, 4, 2.4, MB[1], TT); yduv(B, (X0, Z0), (X0, Z1), 3.8, 1.2, [(14, 2.4, 3.0, 0, 0, 'duz')], TK, None, y, 5, 2.2, MB[1], TT); yduv(B, (X1, Z1), (X1, Z0), 5.0, 1.2, [(14, 2.4, 3.0, 0, 0, 'duz')], TK, None, y, 6, 2.6, MB[1], TT)
    # üç sıra sütun: orta nefin iki yanı ve avlu cephesi
    for z, h, r_, D in ((-51.4, 6.2, .36, 'k.dkt.d.ktt.k.dkd.t.k'), (-37.2, 6.2, .36, 'tk.ddkt..ktsk.tt.dk.d'), (-30.6, 5.0, .33, 'ttk.sttt.kdttt.stk.tt')):
        n = 21; [(lambda c: c == '.' or kolon(B, MB[i % 3], X0 + 1.8 + i * (L - 3.6) / (n - 1), z, y + .02, h, r_, 'korint' if z > -31 else 'ion', True, False, kir=None if c == 't' else {'k': .5 + .4 * (i % 4), 's': 3.4, 'd': 1.8}[c], kab=c == 't'))(c) for i, c in enumerate(D[:n]) if not any(q[0] - .5 < X0 + 1.8 + i * (L - 3.6) / (n - 1) < q[1] + .5 and q[2] - .5 < z < q[3] + .5 for q in BO)]
    s = (L - 3.6) / 20; [(B.push(tr(0, 0, -30.6)), sacak(B, MB[1], X0 + 1.8 + a * s - .5, X0 + 1.8 + b * s + .5, y + 5.0, .33), B.pop()) for a, b in ((0, 1), (6, 8), (12, 14))]
    [B.box(DA, c, d) for c, d in (((cx, y - .13, Z0 - .65), (L + 2.6, .3, 1.3)), ((X0 - .65, y - .13, (Z0 + Z1) / 2), (1.3, .3, Z1 - Z0)), ((X1 + .65, y - .13, (Z0 + Z1) / 2), (1.3, .3, Z1 - Z0)), (((X0 + 4.4) / 2 - .65, y - .13, Z1 + .65), (4.4 - X0 + 1.3, .3, 1.3)), (((X1 + 7.6) / 2 + .65, y - .13, Z1 + .65), (X1 - 7.6 + 1.3, .3, 1.3)), ((3.7, y - .13, -25.0), (1.5, .3, 8.8)), ((8.3, y - .13, -25.0), (1.5, .3, 8.8)))]; levha(B, -14, -27.6, .1, z1(-14, -27.6), 'BAZİLİKA|165 × 28 m'); levha(B, 9.6, -26, -.5, z1(9.6, -26), 'BODRUM|galerilere iniş')
    # avludan bodruma merdiven
    B.box(DA, (6, y - .185, -20.5), (3.1, .4, 1.2)); basamak(B, (6, -21, y), (6, -30.2, BD), 2.6, DA, .19, .4, True, TT); [parapet(B, *(((q, -20.8), (q, -29.9)) if q > 6 else ((q, -29.9), (q, -20.8))), y, y, .4, 5.5, TK) for q in (4.45, 7.55)]
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if all(not (k[0] - 1 < a < k[1] + 1 and k[2] - 1 < b < k[3] + 1) for k in BO) else None)(q.uniform(X0 + 2, X1 - 2), q.uniform(-56, -32)), 0, 5, MB, .45); r = random.Random(4)
    for i in range(40):
        a, b = r.uniform(X0 + 3, X1 - 3), r.choice((r.uniform(-56, -52.6), r.uniform(-46, -39), r.uniform(-35.6, -32)))
        if any(k[0] - 1.2 < a < k[1] + 1.2 and k[2] - 1.2 < b < k[3] + 1.2 for k in BO) or abs(a - 4) < 2.2: continue
        B.box(MB[i % 3], (a, y + .26, b), (r.uniform(.5, 1.3), .52, r.uniform(.4, .8)), (0, r.uniform(0, 3), 0))
    return B
def bodrum():
    B = Builder(); y = BD; H = -.35 - BD; r = random.Random(6); yatay(B, DA, [(X0, Z0), (X1, Z0), (X1, Z1 + .4), (X0, Z1 + .4)], y); L = X1 - X0; m = 16; s = L / m
    # galeri ayakları: x boyunca kemerli sıralar
    for j, z in enumerate((-52.0, -45.2, -38.4)):
        B.push(tr(X0, y, z)); [kemer(B, TK, i * s + .65, (i + 1) * s - .65, 0, 1.75, 1.4, 0, 'kemer', .1, ayak=False) for i in range(m)]; [B.box(TK, (i * s, .9, 0), (1.3, 1.8, 1.4)) for i in range(m + 1)]; B.box(TK, (L / 2, (H + 1.75 + (s - 1.3) / 2 + .1) / 2, 0), (L, H - 1.75 - (s - 1.3) / 2 - .1, 1.4)); [B.box(TT, (i * s, 1.72, 0), (1.42, .14, 1.52)) for i in range(m + 1)]; B.pop()
    [(B.push(M), duvar(B, TK, l, 0, H, [dict(x0=X1 - 6 - 0 - 1.3 if 0 else 6 - X0 - 1.3, x1=6 - X0 + 1.3, y0=0, y1=2.4, b='kemer')] if k else [], adim=3), B.pop()) for k, (M, l) in enumerate((cerceve((X0, Z0 + .01), (X1, Z0 + .01), y), (lambda M, l: (M, l))(*cerceve((X0, Z1), (X1, Z1), y)))) ]
    M, l = cerceve((X1, Z1), (X0, Z1), y); B.push(M); duvar(B, TK, l, 0, H, [dict(x0=X1 - 6 - 1.3, x1=X1 - 6 + 1.3, y0=0, y1=2.4, b='kemer')], adim=3); B.pop()
    for x, t in ((X0, 99), (X1, -99)): B.face(TK, [(x, y, Z0), (x, y, Z1), (x, -.35, Z1), (x, -.35, Z0)], toward=V(x + t, y + 1, -44))
    # tonozlar: kısa beşik parçalar (sık kaburgalı), ışık boşlukları açık
    BO = [(3, 9, 3), (-24, -19, 1), (24, 29, 1)]
    for g, z in enumerate(GZ):
        w = GW / 2 + .02; P = [X0]; [P.extend((a, b)) for a, b, q in sorted(BO) if q == g]; P.append(X1)
        for a, b in zip(P[::2], P[1::2]): B.push(tr(0, 0, z) @ ry(pi / 2)); tonoz(B, T2 if g % 2 else TK, -w, w, a, b, y + 2.1, 'kemer', 12); B.pop()
        n = int(L / 5.1); [(B.push(tr(X0 + (i + .5) * s * 1.0, y, z) @ ry(pi / 2)), kemer(B, TT, -w + .05, w - .05, 0, 2.1, .5, 0, 'kemer', -.12 if 0 else .02, ayak=False), B.pop()) for i in range(m) if not any(q == g and a - .4 < X0 + (i + .5) * s < b + .4 for a, b, q in BO)]
    # duvar yazıları (graffito): gemi, kuş, yazı çizgileri — sıva pano üstünde
    for x, zz, yon in ((-12.6, -38.4, 1), (12.9, -45.2, 1), (33.4, -38.4, 1)):
        B.push(tr(x - (x - X0) % s + 0, y + .0, zz + .73)); B.box(BY, (0, 1.05, .0), (1.1, 1.1, .06)); q = lambda P, e=.008, c='#6a3b2a': [B.tube(boya(c, 'siva'), [(a[0], a[1], .034), (b[0], b[1], .034)], e, 5) for a, b in zip(P, P[1:])]
        q([(-.42, 1.0), (-.3, .84), (.2, .84), (.36, 1.04), (-.42, 1.0)]); q([(-.05, .86), (-.05, 1.42)]); q([(-.05, 1.4), (.26, 1.02), (-.05, 1.02)]); q([(-.05, 1.36), (-.34, 1.06), (-.05, 1.04)]); [q([(-.4 + .11 * i, .68), (-.36 + .11 * i, .75 if i % 2 else .62), (-.32 + .11 * i, .7)], .006, '#3d3430') for i in range(7)]; B.pop()
    for i in range(9): amfora(B, -30 + i * .62, -56.9 + .35 * (i % 2), y + .02, .95, 'seramik', .12 * (-1) ** i, i, i)
    for i in range(12): B.box(MB[i % 3], (X0 + 6 + i * 6.4, y + .3, -56.4 if i % 2 else -36.6), (r.uniform(.6, 1.2), .6, .6), (0, r.uniform(-.4, .4), 0))
    for x in (-10, 30): heykelx, hz = x, -48.6; B.push(tr(x, y, hz)); B.box(MB[1], (0, .4, 0), (.9, .8, .9)); B.push(tr(0, .8, 0)); heykel(B, MB[0], ayakta(((.2, .1, .18), (-.05, -.1, .1)), x > 0, x < 0), .05, puruz=.006); B.pop(); B.pop()
    levha(B, 9.6, -33.2, pi / 2 - .3, y, 'GALERİLER|dört sıra tonoz'); levha(B, -4.4, -35.2, .1, y, 'DUVAR YAZILARI|graffito'); return B
def stoa():
    B = Builder(); y = AV; za, zb = -26.0, 28.0; r = random.Random(7)
    # döşeme: üstte iki sıra sütun, altta su yollu galeri; ortada boydan boya açıklık
    for a, b in ((-56, -48.8), (-46.0, -40.0)): yatay(B, DA, [(a, za), (b, za), (b, zb), (a, zb)], y + .02); 
    [yatay(B, DA, [(-48.8, a), (-46.0, a), (-46.0, b), (-48.8, b)], y + .02) for a, b in ((za, -20), (-4, -1), (15, zb))]
    for a, b in ((-20, -4), (-1, 15)):
        for p, q in (((-48.8, b), (-46.0, b)), ((-46.0, b), (-46.0, a)), ((-46.0, a), (-48.8, a)), ((-48.8, a), (-48.8, b))): parapet(B, p, q, y, y, .3, .5, TK)
    for x, h, D, t in ((-40.7, 5.2, 'tttktttt.tttkttt', 1), (-46.0 + .9 - .1 + .4, 5.6, 'tkttdtt..kttdktt', 2), (-52.2, 5.6, 'dktk.dktdkt.kdtk', 3)): cadde(B, z1, (x, za + 1.2), (x, zb - 1.2), 3.35, h, .33, D, MB[t % 3], tur='korint', y=y + .02)
    yduv(B, (-56, za), (-56, zb), 3.0, 1.0, [(q, 1.6, 2.4, 0, 0, 'duz') for q in (9, 27, 45)], TK, None, y, 8, 1.8, MB[1], TT); yduv(B, (-40, za - .9), (-56, za - .9), 3.4, .9, [(8, 2.0, 2.8, 0, 0, 'duz')], TK, None, y, 9, 1.8, MB[1], TT); [B.box(DA, c, d) for c, d in (((-39.35, y - .13, 1), (1.3, .3, 56.6)), ((-56.6, y - .13, 1), (1.3, .3, 56.6)), ((-48, y - .13, za - .65), (16, .3, 1.3)), ((-52.3, y - .13, zb + .65), (7.8, .3, 1.3)), ((-42.7, y - .13, zb + .65), (5.4, .3, 1.3)), ((-49.3, y - .13, 33.2), (1.5, .3, 8.0)), ((-44.7, y - .13, 33.2), (1.5, .3, 8.0)))]
    # galeri: iki göz, kemerler ve kanal
    b = BD; yatay(B, DA, [(-55.4, za), (-40.6, za), (-40.6, zb), (-55.4, zb)], b); H = -.35 - b; n = 12; s = (zb - za) / n
    for x in (-49.6, -45.8 - .6 + .8 - .2 + 0): pass
    for x, d in ((-48.0, 1.2),): B.push(tr(x, b, zb) @ ry(pi / 2)); [kemer(B, TK, i * s + .6, (i + 1) * s - .6, 0, 1.7, d, 0, 'kemer', .1, ayak=False) for i in range(n)]; [B.box(TK, (i * s, .87, 0), (1.2, 1.74, d)) for i in range(n + 1)]; q = 1.7 + (s - 1.2) / 2 + .1; B.box(TK, ((zb - za) / 2, (q + H) / 2, 0), (zb - za, H - q, d)); B.pop()
    for (p, q_, O) in (((-55.4, zb), (-55.4, za), []), ((-40.6, za), (-40.6, zb), []), ((-55.4, za), (-40.6, za), [])): M, l = cerceve(p, q_, b); B.push(M); duvar(B, TK, l, 0, H + .37, O, adim=3); B.pop()
    M, l = cerceve((-40.6, zb), (-55.4, zb), b); B.push(M); duvar(B, TK, l, 0, H + .37, [dict(x0=5.6, x1=8.0, y0=0, y1=2.3, b='kemer')], adim=3); B.pop()
    for x0, x1, C in ((-55.4, -48.6, ((za, zb),)), (-47.4, -40.6, ((za, zb),))):   # her gözün üstü: kirişli taş tavan
        X = [x0, x1]; [B.box(TT, ((x0 + x1) / 2, b + H - .2 + .1, za + (i + .5) * s), (x1 - x0, .5, .55)) for i in range(n)]
    for a0, b0 in ((-55.4, -48.8), (-46.0, -40.6)): B.face(TK, [(a0, -.33, za), (b0, -.33, za), (b0, -.33, zb), (a0, -.33, zb)], toward=V(a0, -99, 0))
    for a0, b0 in ((za, -20), (-4, -1), (15, zb)): B.face(TK, [(-48.8, -.33, a0), (-46.0, -.33, a0), (-46.0, -.33, b0), (-48.8, -.33, b0)], toward=V(-47, -99, 0))
    B.box(TT, (-41.6, b + .12, 1), (.25, .3, 53)); B.box(TT, (-42.8, b + .12, 1), (.25, .3, 53)); yatay(B, 'su', [(-42.7, za), (-41.7, za), (-41.7, zb), (-42.7, zb)], b + .16); [B.box(DA, (-42.2, b + .27, q), (1.5, .1, 1.3)) for q in (-14, 3, 19)]
    for z in (-21, 25): B.box(TT, (-41.0, b + 1.1, z), (.7, .3, .5)); B.box('su', (-41.55, b + .62, z), (.05, .8, .22))
    B.box(DA, (-47, y - .185, 37.1), (2.9, .4, 1.2)); basamak(B, (-47.0, 36.6, y), (-47.0, 27.6, b), 2.2, DA, .19, .4, True, TT); [parapet(B, *(((q, 36.4), (q, 28.3)) if q > -47 else ((q, 28.3), (q, 36.4))), y, y, .4, 5.5, TK) for q in (-48.4, -45.6)]
    levha(B, -43.4, 37.6, .3, z1(-43.4, 37.6), 'BATI STOASI|alt galeri'); levha(B, -38.2, 12, pi / 2 + .3, z1(-38.2, 12), 'BATI STOASI|sütunlu gölgelik')
    # Faustina Kapısı: iki gözlü, batı stoasının ortasında dışa açılan sokakta
    B.push(yercer(-36.6, 38.6 - 6.0 + 0, 0, z1(-36.6, 32.6))) if False else None; return B
def avlu():
    B = Builder(); kx, kz = 20, 36.4; B.push(yercer(kx, kz, pi, z1(kx, kz) - .05)); W = 3.4   # Faustina Kapısı
    for c in (-2.6, 2.6): kemer(B, MB[0], c - W / 2, c + W / 2, 0, 3.3, 1.5, 0, 'kemer', .55, ayak=False); [B.box(MB[1], (c + s * (W / 2 + .02), 3.3, 0), (.5, .26, 1.7)) for s in (-1, 1)]
    [B.box(MB[0], (x, 1.65, 0), (w, 3.4, 1.5)) for x, w in ((-5.1, 1.6), (0, 1.8), (5.1, 1.6))]; [B.box(MB[0], (x, 4.475, 0), (w, 2.25, 1.5)) for x, w in ((-5.1, 1.6), (0, 1.8), (5.1, 1.6))]; B.push(tr(0, 0, 0)); sacak(B, MB[1], -6.1, 6.1, 5.6, .36); B.pop()
    B.push(tr(2.6, 5.2, .78) @ np.diag([.68, .68, .68, 1])); B.box(MB[1], (0, .1, -.05), (.72, .86, .14)); heykel(B, MB[0], [((0, .1, .08), (0, .24, .09), .17, .15), ((0, -.14, .05), (0, .0, .06), .09, .08), ((0, .3, .02), (0, .34, 0), .14, .12), ((.0, .1, .22), (.0, .05, .23), .03, .02)], .02, .06); B.pop(); B.pop(); [kolon(B, MB[1], kx + s * 7.6, kz, z1(kx, kz), 4.6, .3, 'korint', kir=h) for s, h in ((-1, None), (1, 2.2))]; levha(B, 11.8, 32.6, pi + .4 - pi, z1(11.8, 32.6), 'FAUSTINA KAPISI|iki gözlü')
    # avlu: altar kalıntısı, sıra sıra sergilenen mezar taşları (Osmanlı namazgâh mezarlığından) ve parçalar
    y = AV; B.box(MB[1], (14, .2, -6), (7, .5, 5)); B.box(MB[0], (14, .62, -6), (5.8, .4, 3.8)); iritas(B, MB[2], (11.4, -7.6), (16.6, -7.6), 1.1, .5, 3, .7, 2, 1.0); levha(B, 9.2, -2.2, .4, z1(9.2, -2.2), 'AVLU|sunak yeri')
    r = random.Random(5)
    for i in range(26):   # kavuklu/başlıklı mezar taşları
        x, z = 28 + (i % 9) * 1.35, 2.4 + (i // 9) * 2.2; yy = z1(x, z); h = r.uniform(.9, 1.5); e = r.uniform(-.09, .09); B.push(tr(x, yy, z) @ rz(e)); m = MB[i % 3]
        if i % 3 == 0: B.lathe(m, [(.13, -.3), (.11, h), (.07, h + .06), (.19, h + .1), (.23, h + .24), (.16, h + .42), (.0, h + .46)], (0, 0, 0), 14)
        elif i % 3 == 1: B.box(m, (0, h / 2 - .1, 0), (.4, h + .2, .11)); B.lathe(m, [(0, -.075), (.2, -.075), (.2, .075), (0, .075)], (0, h, 0), 16, (pi / 2, 0, 0)); B.box(boya('#7f796c', 'mermer'), (0, h * .55, .058), (.26, h * .5, .008))
        else: B.lathe(m, [(.12, -.3), (.1, h), (.13, h + .05), (.15, h + .22), (.12, h + .32), (0, h + .34)], (0, 0, 0), 12)
        B.pop()
    levha(B, 26.0, 4.6, -pi / 2 + .4, z1(26.0, 4.6), 'NAMAZGÂH|Osmanlı mezar taşları')
    for k in range(5): x = -26 + k * 3.4; devrik(B, MB[k % 3], x, 18 + 1.2 * (k % 2), .3 * k, z1(x, 18), 2.6, .3) if False else B.cyl(MB[k % 3], (x, z1(x, 18) + .3, 18 + 1.2 * (k % 2)), .31, 2.4, 18, (pi / 2, .5 * k, 0))
    [(kolon(B, MB[i % 3], -28 + 2.5 * (i % 6), 22 + 2.2 * (i // 6), z1(-28, 22), .9, .34, 'korint', False, kir=None)) for i in range(0)]; bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > .7 and math.hypot(a - 14, b + 6) > 5.4 and not (26 < a < 41 and 0 < b < 9) and not (a < -12 and b > 15) and cukur(a, b) > 1.6 else None)(q.uniform(-36, 48), q.uniform(-24, 32)), 60, 5, MB, .42); [bank(B, *q[:3], z1(*q[:2])) for q in ((-8, 9, .3), (34, -16, .6), (30, 18, 2.6))]; return B
def cevre():
    """Kazı alanının çevresi: istinat duvarı ve bugünün mahalle evleri"""
    B = Builder(); P = [(52, 42), (52, -64), (-58, -64), (-58, 42), (52, 42)]
    for a, b in zip(P, P[1:]): M, l = cerceve(b, a) if 0 else cerceve(a, b); B.push(M); B.box(T2, (l / 2, 1.5, .3), (l + .6, 4.4, .6)); B.box(TT, (l / 2, 3.76, .3), (l + .8, .14, .8)); [B.box('demir', (q, 4.35, .3), (.05, 1.1, .05)) for q in np.arange(.5, l, 2.2)]; [B.box('demir', (l / 2, yy, .3), (l, .04, .04)) for yy in (4.35, 4.88)]; B.pop()
    r = random.Random(8); R_ = ('#ecdfc4', '#e3c9a8', '#d8b9a0', '#cfd4c4', '#e8d49a', '#c9b7a6')
    for i, x in enumerate(np.arange(-52, 52, 9.4)): [ev(B, x + r.uniform(-.6, .6), z, yw, r.uniform(7.6, 9), 8, r.choice((2, 3, 3, 4)), 3.0, z1(x, z), 'siva', boya(R_[(i + k) % 6]), tohum=i + 20 * k) if False else konak(B, x, z, yw, r.uniform(7.4, 8.8), 7.6, 2 + (i + k) % 2, 2.9, z1(x, z), 'siva', boya(R_[(i + k) % 6]), cikma=[(-2, 2, .8)] if (i + k) % 3 == 0 else (), tohum=i + 20 * k) for k, (z, yw) in enumerate(((52, pi), (-74, 0)))]
    for i, z in enumerate(np.arange(-60, 42, 10.4)): [konak(B, x, z, yw, r.uniform(7.6, 9), 7.6, 2 + (i + k + 1) % 2, 2.9, z1(x, z), 'siva', boya(R_[(i + k + 2) % 6]), tohum=i + 50 + 20 * k) for k, (x, yw) in enumerate(((62, -pi / 2), (-68, pi / 2)))]
    minare(B, 'krem', -70, 58, z1(-70, 58), 22, 1.1, 3, 5); B.box('krem', (-80, z1(-80, 60) + 3, 60), (12, 8, 12)); B.lathe('kursun', [(5.6, 0), (4.9, 2.4), (2.8, 4.3), (0, 5.0)], (-80, z1(-80, 60) + 7, 60), 20); return B
def uzak():
    U = Builder(); r = random.Random(3); K = []
    for i in range(6000):
        if len(K) > 560: break
        x, z = r.gauss(0, 520), r.gauss(60, 420); y = z1(x, z)
        if (-78 < x < 72 and -84 < z < 62) or z < -640 or any(abs(x - a) < 13 and abs(z - b) < 12 for a, b in K): continue
        K.append((x, z)); (kupev(U, x, z, r.choice((0, pi / 2)) + r.uniform(-.1, .1), y, r.uniform(10, 17), r.uniform(9, 12), r.choice((3, 4, 5, 5, 6, 7)), r, boya(r.choice(('#e9dfcb', '#dcc9ac', '#d3c0b0', '#e6e2d8', '#cdb8a2')))) if i % 3 else evuzak(U, x, z, r.choice((0, pi / 2)), r.uniform(9, 14), r.uniform(8, 11), r.choice((2, 2, 3)), 2.9, y, 'siva', boya(r.choice(('#efe7d6', '#e6d9c0', '#d9c6a4'))), i))
    y = z1(260, 560); [U.box('moloz', (260 + 90 * cos(q), z1(260 + 90 * cos(q), 560 + 60 * math.sin(q)) + 4, 560 + 60 * math.sin(q)), (26, 14, 5), (0, -math.atan2(60 * cos(q), -90 * math.sin(q)), 0)) for q in np.linspace(2.4, 7.0, 15)]   # Kadifekale suru
    suduzlem(U, -24.0); return U
def model(): return {'bazilika': bazilika(), 'bodrum': bodrum(), 'stoa': stoa(), 'avlu': avlu(), 'cevre': cevre(), 'uzak-kent': uzak()}
def serp(r):
    L = []
    for _ in range(3000):
        x, z = r.uniform(-38, 51), r.uniform(-28, 41); (float(yk_(np.array(x), np.array(z))) > .5 and cukur(np.array(x), np.array(z)) > 1.2 and not (10 < x < 18 and -9 < z < -3) and not (12 < x < 28 and 35 < z < 38)) and L.append((r.choice(('ot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.16, .4), r.uniform(.85, 1.05)))
    for k, x, z, h in ((12, 47, 8, 6), (10, 48, -14, 9), (14, 42, 36, 5.5), (10, 32, 38, 9), (7, 4, 37, 7), (12, -8, 36, 5), (10, -20, 38, 9), (8, 46, 24, 7), (12, 40, -24, 5)): L.append((k, x, z, h, .95))
    for _ in range(240):
        x, z = r.gauss(0, 420), r.gauss(80, 380)
        if (-82 < x < 78 and -88 < z < 66) or z < -600: continue
        L.append((r.choice((10, 7, 9, 5, 11)), x, z, r.uniform(6, 11), .9))
    return L
DURAK = [('avlu', 10, z1(10, 1), 1), ('kapi', 20, z1(20, 31), 31), ('taslar', 27.0, z1(27, 7), 7), ('bazilika', -4, .02, -34.4), ('galeri', 6, BD, -35), ('yazi', -10.5, BD, -35.4), ('stoa', -43.4, .02, 6), ('suyolu', -44.6, BD, 10)]
