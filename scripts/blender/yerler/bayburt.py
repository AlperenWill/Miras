"""Bayburt Kalesi: Çoruh'un çevrelediği sarp kayalık tepe, yarım yuvarlak, dörtgen ve üçgen burçlu surlar, iç kale, kilise/cami kalıntısı, sarnıç ve kazı alanları.
Kaynak: docs/BAYBURT.md, http://turkiyeturizmansiklopedisi.com/bayburt-kalesi--11548. Tepenin boyu, sur çizgisi, kapı, burçların yeri ve içerideki yapılar temsilîdir; kale gerçekte çok daha büyüktür."""
from yer_kit import *
T = boya('#c0ab86', 'moloz'); K2 = boya('#cdb890', 'kesme'); YS = 40.0; W_ = (1, .88, .7)
PY = [(4, 60, 7.5), (-12, 52, 11), (-44, 40, 18), (-58, 32, 21.5), (-60, 25.5, 23), (-52, 23.5, 25), (-26, 28.5, 29), (8, 24.5, 34.5), (28, 18, 38.2), (36, 11.5, 39.8), (36, 4, 40.2), (33, -8, 40.6)]; YP = egri([p[:2] for p in PY]); YT = np.r_[0, np.cumsum(np.hypot(*np.diff(YP, axis=0).T))]; YT /= YT[-1]; YY = egri([(i, p[2]) for i, p in enumerate(PY)])[:, 1]
NEH = egri([(230, 150), (120, 92), (30, 82), (-60, 84), (-135, 58), (-168, -20), (-140, -100), (-60, -140), (50, -128), (150, -150), (300, -140)])
IC = [([(33, -8), (18, -20), (-4, -24), (-22, -24), (-34, -26)], 2.4), ([(18, -20), (24, -36), (30, -46)], 1.8), ([(-4, -24), (-2, -42), (2, -56), (4, -62)], 1.8), ([(33, -8), (52, -20), (56, -30)], 1.8)]; EG, icy = yolag(IC)
SINIR = None; BAS = (4, 0, 60, .2); ISIK = {'sur': (3072, 26), 'icyapi': (2560, 34), 'yol': (2048, 24)}; GUNES = ((.35, .68, .62), 3.1, (1, .94, .84)); TAVAN = 260; ADIM = .22; LAMBA = [(-10, 38.9, -46, 110, W_, .3), (-10, 38.9, -41, 60, W_, .3)]
el = lambda x, z: np.hypot(x / 78, (z + 30) / 42)
def tepe(x, z): return YS + 5.4 * yumusak((-x - 26) / 14) + .8 * yumusak((x - 20) / 30) + .35 * fgur(x * .07, z * .07, 0, 2) - .6 * yumusak((z - 2) / 8)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); e = el(x, z); m = (e - 1.02) * np.where(e > 0, np.hypot(x, (z + 30)) / np.maximum(e, 1e-6), 1); g = fgur(x * .06, z * .06, 0, 7); k = np.clip(m / (50 + 8 * g), 0, 1); in_ = k ** .82; in_ = in_ * in_ * (3 - 2 * in_) * .35 + in_ * .65; tb = -.6 + 2.0 * fgur(x * .015, z * .015, 0, 2) * yumusak((np.hypot(x, z) - 90) / 60)
    h = tepe(x, z) * (1 - in_) + tb * in_ + (3.2 * np.abs(fgur(x * .11, z * .11, 0, 3)) + 1.4 * fgur(x * .28, z * .28, 0, 5) - 1.2) * np.sin(pi * np.clip(k, 0, 1)) * (m > 0); r = np.hypot(x, z + 20); dag = yumusak((r - 230) / 500) * (95 + 90 * fgur(x * .0035, z * .0035, 0, 4)) + yumusak((r - 800) / 1200) * 160; d, _ = yakinlik(NEH, x, z); h = h + dag * yumusak((d - 30) / 120); h = h - 4.4 * yumusak((11.5 - d) / 5)
    d, t = yakinlik(YP, x, z); y = np.interp(t, YT, YY); w = yumusak((4.0 - d) / 2.2) * (m > -14); return h * (1 - w) + y * w
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def yolu(x, z): return np.minimum(yakinlik(YP, x, z)[0] - 1.6, icy(x, z))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); g = karis(linr('#7d7f4a'), linr('#b19c66'), n); g = karis(g, linr('#a48d6b'), yumusak((.84 - ny) / .16) * .92); d, _ = yakinlik(NEH, x, z); g = karis(g, linr('#5f7f3c'), yumusak((34 - d) / 20) * .7 * (y < 6)); g = karis(g, linr('#8f8a5c'), yumusak((np.hypot(x, z) - 300) / 300) * .6); return karis(g, linr('#bba685'), yumusak((1 + .6 * n - yolu(x, z)) / .9) * .85)
ARAZI = dict(cx=0, cz=-8, yari=92, R=2600, n=320, mal='cim', isik=92)
# sur köşeleri: kapıdan başlayıp saat yönünde (dış yüz dışarıda)
A_ = [a / 180 * pi for a in (57, 40, 22, 2, -20, -40, -58, -76, -94, -112, -130, -148, -166, -184, -202, -219, -236, -251, -266, -281, -293)]; KS_ = [(76 * cos(a) * (1 + .03 * math.sin(i * 2.3)), -30 + 40.4 * math.sin(a) * (1 + .03 * cos(i * 1.7))) for i, a in enumerate(A_)]; GA, GB = (41.2, 5.4), (30.8, 7.4)
KOSE = [GA] + KS_[1:] + [GB]   # KOSE[-1] → GB; kapı GB→GA arasında
def poligon(): return [(p[0] * .955 + 0, (p[1] + 30) * .94 - 30) for p in KOSE]
SINIR = [(p[0], p[1]) for p in ([(-66, 20), (-62, 38), (-46, 46), (-12, 58), (2, 67), (12, 62), (6, 53), (-10, 45), (-40, 33), (-22, 33), (8, 29.5), (31, 23), (41, 14), (40.6, 3.4)] + [(p[0] * .975, (p[1] + 30) * .965 - 30) for p in KS_[1:]] + [(31.4, 4.6), (31, 9.6), (24, 14), (6, 19.5), (-28, 23), (-54, 18.5)])]
def sur():
    B = Builder(); r = random.Random(4); n = len(KOSE); tur = ('yuvarlak', 'kare', 'yuvarlak', 'ucgen', 'yuvarlak', 'kare', 'yuvarlak')
    for i, (a, b) in enumerate(zip(KOSE, KOSE[1:])):
        gun = a[1] > -30 or b[1] > -30; kz = 7 <= i <= 9; h = (1.15 if kz else (5.6 if gun else 4.2)); surd(B, z1, b, a, 2.0, h, [], not kz, i, T, T, 10, .1 if kz else (.25 if gun else .55))
        if not kz:                                                                            # payanda
            for t in (.33, .67): x, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t; M, L = cerceve(b, a); yaw = math.atan2(-(b[1] - a[1]) * -1, 1) if False else 0
        if 0 < i: q = tur[i % 7]; nx, nz = a[0] / 78, (a[1] + 30) / 42; rr = 3.4 if q == 'yuvarlak' else 3.0; burcd(B, z1, a[0] * 1.0, a[1], rr, h + (3.0 if not kz else .3) if i not in (7, 8, 9, 10) else 1.3, q, math.atan2(a[0], a[1] + 30), T, T, 12, not (6 < i < 11), i)
    # kapı: iki kare burç arasında, iki kemerli geçit
    M, L = cerceve(GB, GA); y = z1(36, 6.4); o = dict(x0=L / 2 - 1.7, x1=L / 2 + 1.7, y0=y - .6, y1=y + 3.0, b='sivri', k=18); surd(B, z1, GB, GA, 3.2, 8.2, [o], True, 77, K2, T, 6, .1, (y, y)); B.push(M); soveler(B, 'kesme', o, .5, .1, alt=False); soveler(B, boya('#9c7b5c', 'kesme'), dict(o, x0=o['x0'] - .5, x1=o['x1'] + .5, y1=o['y1'] + .3), .22, .16, alt=False); B.push(tr(L / 2, y + 6.35, .04)); B.box('mermer', (0, 0, 0), (2.9, .95, .1)); [(B.box(boya('#8c8371', 'mermer'), (-1.3 + q * .2 + .04 * math.sin(q * 5), -.27 + .27 * k + .03 * math.sin(q * 3 + k), .06), (.12 * (1 + .5 * math.sin(q * 7 + k)), .035, .02)), B.box(boya('#8c8371', 'mermer'), (-1.3 + q * .2, -.2 + .27 * k, .06), (.025, .13 + .05 * math.sin(q * 4 + k * 2), .02))) for k in range(3) for q in range(14)]; B.pop()
    B.push(tr(L / 2, y, -3.2)); [(B.push(tr(s * 1.7, 0, 0) @ ry(s * 1.4)), B.box('koyuahsap', (-s * .82, 1.75, 0), (1.62, 3.5, .14)), [B.box('demir', (-s * .82, q, .09), (1.55, .1, .03)) for q in (.5, 1.4, 2.3, 3.1)], B.pop()) for s in (-1, 1)]; B.pop(); B.pop(); ax = (M @ V(L / 2, 0, 0, 1))[[0, 2]]; yn = (M @ V(0, 0, 1, 0))[[0, 2]]
    for p in (GA, GB): burcd(B, z1, p[0] + yn[0] * .8 + (1.6 if p is GA else -1.6), p[1] + yn[1] * .8, 3.2, 10.6, 'kare', math.atan2(yn[0], yn[1]), K2, T, 10, True, 3, y)
    p = KOSE[2]; return B
def icyapi():
    B = Builder(); r = random.Random(7)
    # iç kale: batıda yüksekte dikdörtgene yakın plan, kapısı doğuda, büyük burç ve bayrak
    q = [(-37, -14), (-37, -40), (-60, -43), (-63, -28), (-58, -12)]; y = z1(-37, -27); g = [dict(x0=11.8, x1=14.2, y0=y - .5, y1=y + 2.4, b='sivri', k=14)]
    surd(B, z1, q[0], q[1], 1.8, 4.6, [], True, 11, T, T, 5) if False else None
    for i, (a, b) in enumerate(((q[1], q[0]), (q[0], q[4]), (q[2], q[1]))): surd(B, z1, a, b, 1.6, 4.8, g if i == 0 else [], True, 20 + i, T, T, 5, .3)
    M, _ = cerceve(q[1], q[0]); B.push(M); soveler(B, 'kesme', g[0], .34, .08, alt=False); B.pop()
    for p, h, rr, tr_ in ((q[0], 7.4, 3.0, 'yuvarlak'), (q[1], 7.4, 3.0, 'yuvarlak'), ((-53, -36), 11.5, 4.6, 'kare')): burcd(B, z1, *p, rr, h, tr_, 0, T, T, 4, True, 5)
    bayrak(B, -53, z1(-53, -36) + 10.7, -36, 11, 6.6, .3); temel(B, z1, -46, -18.4, .1, 7, 5, .9, 1, T, 3); temel(B, z1, -55, -20, .05, 6, 5, .7, 0, T, 4)
    # kitabe: iç kale burcunun dış yüzünde yazı kuşağı
    B.push(tr(q[0][0] + 3.03, z1(*q[0]) + 2.3, q[0][1]) @ ry(pi / 2)); B.box('mermer', (0, 0, 0), (2.4, 1.0, .3)); [(B.box(boya('#7e745f', 'mermer'), (-1.05 + e * .17, -.28 + .28 * k, .16), (.1 * (1 + .5 * math.sin(e * 7 + k)), .035, .02)), B.box(boya('#7e745f', 'mermer'), (-1.05 + e * .17, -.2 + .28 * k, .16), (.025, .14 + .05 * math.sin(e * 4 + k * 2), .02))) for k in range(3) for e in range(13)]; B.pop()
    # kilise / cami kalıntısı: tek nefli, doğuda yarım daire apsis
    cx, cz = 30, -50; y = max(z1(cx + a, cz + b) for a in (-6, 0, 7) for b in (-4, 0, 4)) + .05; yatay(B, 'tas', [(cx - 6, cz - 3.6), (cx + 6, cz - 3.6), (cx + 6, cz + 3.6), (cx - 6, cz + 3.6)], y); yatay(B, 'tas', [(cx + 6 + 2.6 * math.sin(t), cz + 2.6 * cos(t)) for t in np.linspace(0, pi, 13)], y); f = lambda x, z: y
    for i, (a, b, h, O) in enumerate((((-6.6, 4.2), (6.6, 4.2), (4.8, 2.4), [dict(x0=3.0, x1=4.4, y0=y, y1=y + 2.0, b='kemer'), dict(x0=8, x1=8.7, y0=y + 1.2, y1=y + 2.0, b='kemer')]), ((6.6, -4.2), (-6.6, -4.2), (3.2, 5.6), [dict(x0=5, x1=5.7, y0=y + 1.4, y1=y + 2.3, b='kemer'), dict(x0=9, x1=9.7, y0=y + 1.4, y1=y + 2.3, b='kemer')]), ((-6.63, -4.23), (-6.63, 4.23), (6.4, 4.4), [dict(x0=3.3, x1=5.1, y0=y, y1=y + 2.3, b='kemer')]))): surd(B, f, (cx + a[0], cz + a[1]), (cx + b[0], cz + b[1]), .9, h, O, False, 50 + i, K2, T, 1.5, .5)
    Q = np.linspace(-.05, pi + .05, 13); [surd(B, f, (cx + 6 + 3.4 * math.sin(a), cz + 3.4 * cos(a)), (cx + 6 + 3.4 * math.sin(b), cz + 3.4 * cos(b)), .85, 3.6 + 1.2 * math.sin(a), [], False, 60 + i, K2, T, 1.5, .25) for i, (a, b) in enumerate(zip(Q, Q[1:]))]; [B.box('kesme', (cx + a, y + .3 * k, cz + b), (.9, .6, .8), (0, a, 0)) for a, b, k in ((-2, 2.4, 1), (1.5, -2.5, 1), (3.6, 1.8, 1), (-4.4, -2.3, 1))]
    # sarnıç: basamakla inilen tonozlu su deposu
    sx, sz, sy = -10, -45, 35.9; x0, x1, a, b = sx - 2.2, sx + 2.2, sz - 4.2, sz + 4.2; o = dict(x0=1.6, x1=2.8, y0=sy + 1.0, y1=sy + 2.9); [duvar_(B, 'horasan' if False else boya('#b98f76', 'siva'), p, q, sy, sy + 2.0, O) for p, q, O in (((x0, a), (x1, a), []), ((x1, b), (x0, b), [dict(o, y1=sy + 2.0)]), ((x0, b), (x0, a), []), ((x1, a), (x1, b), []))]; tonoz(B, 'tugla', x0, x1, a, b, sy + 2.0, 'kemer', 14); w_ = dict(x0=-2.2, x1=2.2, y0=0, y1=sy + 2.0, b='kemer')
    for z_, s in ((a, 0), (b, pi)): B.push(tr(sx, 0, z_) @ ry(s)); duvar(B, T, 4.4, sy + 2.0, lambda x: max(sy + 2.0, ust(w_, x)), [dict(x0=-.6, x1=.6, y0=sy + 2.0, y1=sy + 3.0)] if s else [], x0=-2.2, adim=.36); B.pop()
    yatay(B, 'tas', [(x0, a), (x1, a), (x1, b), (x0, b)], sy); [B.box('tas', (sx, sy + .165 * k, b - .3 - .5 * (3 - k)), (1.3, .33 * k, .62)) for k in (1, 2, 3)]; yatay(B, 'su', [(x0, a), (x1, a), (x1, b - 2.6), (x0, b - 2.6)], sy + .16); B.box('tas', (sx, sy + .1, b - 2.6), (4.4, .3, .3)); yt = z1(sx, b + 8.2); basamak(B, (sx, b + .05, sy + 1.0), (sx, b + 7.4, yt), 1.2, 'tas', .22, .3, False)
    for s in (-1, 1): p, q_ = ((sx + s * .6, b), (sx + s * .6, b + 7.6)); B.face(T, [(p[0], sy + .9, p[1]), (q_[0], sy + .9, q_[1]), (q_[0], yt + .1, q_[1]), (p[0], yt + .5, p[1])], toward=V(sx, 38, b + 4)); B.box(T, (sx + s * .85, yt + .22, b + 3.8), (.5, .5, 7.8))
    B.face(T, [(sx - .6, sy + 3.0, b), (sx + .6, sy + 3.0, b), (sx + .6, yt + .5, b), (sx - .6, yt + .5, b)], toward=V(sx, 38, b + 9)); B.box(T, (sx, yt + .22, b - .2), (2.2, .5, .5))
    # kazı alanı: 300 hanelik yerleşimin temelleri, açma ipleri, sergi masası
    for i, (x, z, a_, w, d, bl) in enumerate(((10, -34, .1, 8, 6, 1), (0, -34, -.05, 7, 5.6, 1), (12, -10, .2, 7, 5, 1), (2, -8, 0, 6.6, 5, 0), (-10, -10, -.1, 8, 5.6, 1), (-22, -11, .1, 6.6, 5, 1), (46, -34, .3, 7, 5.6, 1), (52, -12, -.3, 6, 5, 0), (18, -56, 0, 6, 5, 0), (-20, -36, .1, 7, 6, 1), (-23, -50, .2, 7, 5.6, 1), (58, -24, .2, 5, 5, 0), (-13, -58, -.1, 7, 4.4, 1))): temel(B, z1, x, z, a_, w, d, .75, bl, T, i)
    x, z = 24.5, -26; y = z1(x, z); [B.box('ahsap', (x + a * 4, y + .4, z + b * 3), (.06, .9, .06)) for a in (-1, 1) for b in (-1, 1)]; [B.tube('beyaz', [(x + a * 4, y + .75, z + b * 3), (x + c * 4, y + .75, z + d * 3)], .012, 4) for a, b, c, d in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1))]; temel(B, z1, x + .4, z, .05, 5.6, 3.8, .5, 1, T, 77, None); yatay(B, boya('#a58c6c', 'toprak'), [(x - 3.8, z - 2.8), (x + 3.8, z - 2.8), (x + 3.8, z + 2.8), (x - 3.8, z + 2.8)], max(z1(x + a, z + b) for a in (-4, 0, 4) for b in (-3, 0, 3)) + .03); [kup(B, x + a, z + b, z1(x, z) - .05, .5, .22) for a, b in ((-2, .5), (1.4, -1.2), (2.6, 1.3))]
    x, z = 19, -30.4; y = z1(x, z); B.box('ahsap', (x, y + .8, z), (2.6, .06, .9)); [B.box('ahsap', (x + a * 1.2, y + .4, z + b * .38), (.07, .8, .07)) for a in (-1, 1) for b in (-1, 1)]; [B.box(('cini', 'cini-mozaik', 'turkuaz', 'cini')[i % 4], (x - 1.1 + .24 * i, y + .85, z + .16 * math.sin(i * 2.4)), (.17, .03, .15), (0, i * .8, 0)) for i in range(10)]
    return B
def duvar_(B, mat, a, b, y0, y1, O): M, L = cerceve(a, b); B.push(M); duvar(B, mat, L, y0, y1, O); B.pop()
SYT = z1(5, -69) + 2.0
def yol():
    B = Builder(); yolser(B, z1, egri([p[:2] for p in PY][:-1]), 3.0, boya('#a7967a', 'arnavut'), .06, 8)
    for i, (p, w) in enumerate(EG): yolser(B, z1, p, w, boya('#b7a88b', 'kum'), .05 - .008 * i, 5)
    for i in range(6, len(YP) - 50, 6): p, q = YP[i], YP[i + 6]; d = q - p; n = np.array([d[1], -d[0]]) / np.hypot(*d); s = 1 if zemin(np.array(p[0] + n[0] * 6), np.array(p[1] + n[1] * 6)) < zemin(np.array(p[0] - n[0] * 6), np.array(p[1] - n[1] * 6)) else -1; a, b = p + n * s * 2.1, q + n * s * 2.1; ya, yb = z1(*(p + n * s * 1.4)), z1(*(q + n * s * 1.4)); parapet(B, tuple(a), tuple(b), ya - .35, yb - .35, .4, 1.6, T)
    r = random.Random(31)
    for i in range(260):                                                                      # yamaçtaki kaya çıkıntıları
        a = r.uniform(0, 6.283); f = r.choice((1.12, 1.2, 1.35, 1.5, 1.7)) + r.uniform(-.05, .05); x, z = 78 * f * cos(a), -30 + 42 * f * math.sin(a)
        if float(yolu(np.array(x), np.array(z))) < 3.4 or z1(x, z) < 5: continue
        q = r.uniform(1.0, 3.0); kayac(B, 'kayalik', x, z1(x, z) - q * .3, z, q, q * r.uniform(.7, 1.3), i, 8)
    levha(B, 9, 55, .3, z1(9, 55), 'BAYBURT KALESİ'); bank(B, 27, -4, .3, z1(27, -4)); bank(B, 8, -62, pi, z1(8, -62))
    # seyir terası: 2 m kalın surun üstünden aşağıdaki Çoruh'u gösterir
    y = SYT; B.box('ahsap', (5, y - .06, -69.0), (4.2, .12, 2.8)); [B.box('eski-ahsap', (5 + sx * 1.95, y - 1.05, -69.0 + sz * 1.25), (.18, 2.0, .18)) for sx in (-1, 0, 1) for sz in (-1, 1)]; merdiven(B, 'ahsap', 4.2, 5.8, -64.0, -67.6, y - 1.95, y)
    [korkuluk(B, [(a, y, c), (b, y, d)], .5 if c == d == -70.35 else .9) for a, c, b, d in ((2.95, -70.35, 7.05, -70.35), (2.95, -67.65, 2.95, -70.35), (7.05, -70.35, 7.05, -67.65), (4.1, -67.65, 2.95, -67.65), (7.05, -67.65, 5.9, -67.65))]; return B
def sehir():
    U = Builder(); d = lambda x, z: float(yakinlik(NEH, np.array(x), np.array(z))[0]); r = random.Random(2)
    def yr(q):
        for _ in range(60):
            a, R = q.uniform(-.7, 3.6), 96 * (430 / 96) ** q.random(); x, z = R * cos(a), -10 + R * math.sin(a)
            if d(x, z) > 18 and z1(x, z) < 14 and el(x, z) > 2.05: return x, z
        return 300, 160
    kent(U, 520, 3, yr, zemin, (1, 5), .35, ('krem', 'siva', boya('#d8c39a'), 'gri', 'kerpic', 'kesme')); serit(U, 'su', lambda t: NEH[round(t * (len(NEH) - 1))], 0, 1, len(NEH) - 1, 19, -2.3)
    for x, z in ((70, 118), (-70, 116), (140, 40)): y = z1(x, z); U.box('kesme', (x, y + 4, z), (15, 10, 15)); U.lathe('kursun', [(7, 0), (6.4, 3), (4.4, 5.4), (0, 7)], (x, y + 9, z), 20); minare(U, 'kesme', x + 9, z + 6, y - 1, 26, 1.2, 3, 6)
    for x in (18, -96): c = min(NEH, key=lambda p: abs(p[0] - x) + (p[1] < 0) * 999); U.push(yercer(c[0], c[1], pi / 2 + .05)); U.box('kesme', (0, 1.2, 0), (34, .7, 6)); [U.box('kesme', (0, 1.9, s * 2.8), (34, .8, .3)) for s in (-1, 1)]; [U.box('kesme', (q, -1.5, 0), (1.6, 5, 6)) for q in (-6, 6)]; U.pop()
    return U
def model(): return {'sur': sur(), 'icyapi': icyapi(), 'yol': yol(), 'uzak-sehir': sehir()}
def araziKes(x, z): return ((np.abs(x + 10) < 2.7) & (z > -49.6) & (z < -40.4)) | ((np.abs(x + 10) < .9) & (z > -41) & (z < -33.4))
def serp(r):
    L = []; f = lambda x, z: float(yakinlik(NEH, np.array(x), np.array(z))[0])
    for i in range(0, len(NEH) - 1, 1):
        for s in (-1, 1): p = NEH[i]; q = NEH[i + 1] - p; n = np.array([q[1], -q[0]]) / max(1e-6, np.hypot(*q)); a = p + n * s * r.uniform(14, 21) + q * r.random(); L.append((r.choice((8, 9, 8, 13, 11, 4)), a[0], a[1], r.uniform(9, 17), r.uniform(.85, 1)))
    for _ in range(170):
        a, R = r.uniform(0, 6.28), r.uniform(100, 420); x, z = R * cos(a), R * math.sin(a) - 10
        if f(x, z) > 16: L.append((r.choice((8, 9, 4, 5, 11, 12)), x, z, r.uniform(7, 14), r.uniform(.85, 1)))
    for _ in range(3600):
        x, z = r.uniform(-80, 80), r.uniform(-74, 66); e = float(el(x, z))
        if e > 1.9 or .93 < e < 1.1 or (e < 1 and r.random() < .45) or float(yolu(np.array(x), np.array(z))) < .3 or (abs(x + 10) < 3 and -50 < z < -33) or (abs(x - 31) < 10 and abs(z + 50) < 5): continue
        L.append((r.choice(('kuruot', 'ot', 'kuruot', 'cicek')) if r.random() < .93 else 15, x, z, r.uniform(.2, .5), r.uniform(.85, 1.08)))
    return [(k, x, z, r.uniform(.8, 1.5) if k == 15 else h, t) for k, x, z, h, t in L]
BAS = (4, z1(4, 60), 60, .2)
DURAK = [('kapi', 34, z1(34, 13.6), 13.6), ('burc', 26, z1(26, -14), -14), ('kitabe', -30, z1(-30, -14), -14), ('coruh', 5, SYT, -69.2), ('kazi', 19.5, z1(19.5, -28.4), -28.4), ('ipekyolu', -34, z1(-34, -5), -5), ('sarnic', -10, 36.92, -40.4), ('kilise', 27, z1(27, -44), -44), ('ickale', -41, z1(-41, -27), -27)]
