"""Santa Harabeleri (Gümüşhane, Dumanlı): sisli ladin vadisi, çatısız tek katlı taş evler, üç gezilen ve dört uzaktan görünen kilise, çeşme, kaçak kazı çukuru.
Kaynak: docs/SANTA.md. Yerleşim düzeni, kiliselerin planı ve ölçüleri, evlerin yeri temsilîdir; kaynaklarda yalnız yedi mahalle, her mahallede kilise, tek katlı taş ev bilgisi var. Kuzey = -z."""
from yer_kit import *
T = boya('#a39c8d', 'moloz'); T2 = boya('#b1a48f', 'moloz'); KS = boya('#c3b79f', 'kesme'); HR = boya('#8d8578', 'eski-ahsap'); PS = boya('#9c6a4d', 'pas'); W_ = (1, .8, .56); YASAK = {'koyu', 'su'}; YOLM = boya('#8f8064', 'toprak')
YOL = [([(26, 92), (20, 74), (10, 58), (6, 42), (8, 26), (4, 10), (-6, -4), (-14, -18), (-12, -34), (-22, -48), (-38, -58), (-46, -74), (-42, -92)], 2.6), ([(7, 34), (-6, 34), (-15, 36)], 1.8), ([(7, 22), (17, 19), (27.2, 17)], 2.0), ([(-13, -22), (-2, -26), (8.4, -31)], 2.0), ([(-14, -14), (-26, -11), (-35, -15)], 1.7), ([(-22, -48), (-14, -57), (-3, -61.5)], 1.8)]; EG, icy = yolag(YOL)
# (x, z, yön, yarım en, yarım boy)
EVLER = [(-15, 24, -pi / 2 + .1, 4.2, 3.4), (18, 44, pi / 2 - .15, 4.4, 3.3), (-19, 36.5, pi / 2, 4.0, 3.6), (-13, 9, pi / 2 + .1, 4.2, 3.3), (17, 6, -pi / 2, 4.6, 3.4), (3.5, -15, -pi / 2 + .2, 4.0, 3.2), (-27, 1, .1, 4.2, 3.2), (-41, -18, pi / 2, 4.2, 3.4), (-30, -27, pi - .1, 4.6, 3.4), (-3, -45, -pi / 2, 4.4, 3.4), (-34, -44, 0.0, 4.0, 3.2), (-57, -66, pi / 2, 4.2, 3.4), (28, 62, -pi / 2 - .2, 4.0, 3.2), (-6, 52, pi / 2, 4.2, 3.4)]
KIL = [(33.5, 16, -pi / 2, 3.9, 6.6, 5.2, .52, 1), (14.5, -33, -pi / 2 - .1, 3.4, 5.6, 4.6, 1, 2), (-41, -101, 0.0, 4.4, 7.4, 5.4, 0, 3)]   # (x, z, yön, yarım en, yarım boy, duvar, tonozun kalan kısmı, tohum)
CS = (-4.6, -64.5, .15); CK = (20.5, -2 + 28, 0)
def ham(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .012, z * .012, 0, 6); d = 58 + 5 * np.sin(z * .035) + 3 * np.sin(z * .09); h = 6 + .15 * np.minimum(d - x, 100) + .045 * (80 - z) + 1.6 * g * yumusak((d - 8 - x) / 20); h = h - 6.5 * (1 - yumusak((np.abs(x - d) - 2.2) / 11))
    do = np.maximum(0, x - d - 6); ba = np.maximum(0, -50 - x - 8 * np.sin(z * .05)); gu = np.maximum(0, z - 118); ku = np.maximum(0, -122 - z)
    h = h + yumusak(do / 330) * (215 + 90 * g) + do * .05 + yumusak(ba / 380) * (250 + 110 * g) + ba * .1 + yumusak(ku / 460) * (240 + 120 * fgur(x * .006, z * .006, 0, 8)) - yumusak(gu / 600) * 46
    return h + .16 * fgur(x * .11, z * .11, 0, 3)
PAD = [(x, z, a, w, d, float(ham(x, z))) for x, z, a, w, d in EVLER] + [(x, z, a, w, d, float(ham(x, z))) for x, z, a, w, d, *_ in KIL] + [(CS[0], CS[1] + 1.6, CS[2], 2.6, 2.6, float(ham(CS[0], CS[1] + 1.6)))]
def zemin(x, z):
    h = ham(x, z)
    for px, pz, a, w, d, y in PAD: dx, dz = x - px, z - pz; u, v = dx * cos(a) - dz * math.sin(a), dx * math.sin(a) + dz * cos(a); q = np.maximum(np.abs(u) - w, np.abs(v) - d); k = 1 - yumusak((q - .8) / 3.6); h = h * (1 - k) + y * k
    return h
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); DER = lambda t: (58 + 5 * math.sin(t * .035) + 3 * math.sin(t * .09), t)
BAS = (25, z1(25, 88), 88, .35); SINIR = [(14, 99), (38, 99), (46, 60), (50, 20), (46, -30), (24, -50), (10, -76), (-14, -80), (-24, -116), (-58, -116), (-68, -76), (-62, -40), (-52, 0), (-34, 20), (-34, 48), (-18, 64), (4, 72)]
ISIK = {'kilise': (2816, 34), 'koy': (3072, 32), 'yol': (1536, 26)}; GUNES = ((.55, .6, .58), 2.7, (1, .95, .87)); TAVAN = 300; ADIM = .22
ARAZI = dict(cx=0, cz=-10, yari=118, R=1700, n=340, mal='cim', isik=118)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .045, z * .045, 0, 1); g = karis(linr('#4c7434'), linr('#7a9549'), n); g = karis(g, linr('#8c9a55'), yumusak((fgur(x * .02, z * .02, 0, 4) - .25) / .4) * .5); g = karis(g, linr('#6d6a5f'), yumusak((.72 - ny) / .16) * .9); r = np.hypot(x + 5, z + 10); g = karis(g, linr('#2f4a2b'), yumusak((r - 105) / 60) * .75); g = karis(g, linr('#86838a'), yumusak((y - 235) / 60) * .6)
    d = 58 + 5 * np.sin(z * .035) + 3 * np.sin(z * .09); g = karis(g, linr('#777266'), yumusak((6.5 - np.abs(x - d)) / 3) * .9); k = np.zeros_like(r)
    for px, pz, a, w, d_, _ in PAD: dx, dz = x - px, z - pz; u, v = dx * cos(a) - dz * math.sin(a), dx * math.sin(a) + dz * cos(a); k = np.maximum(k, 1 - yumusak((np.maximum(np.abs(u) - w, np.abs(v) - d_) + .3 + .5 * n) / 1.4))
    g = karis(g, linr('#7c725b'), k * .5); return karis(g, linr('#83745a'), yumusak((1 + .6 * n - icy(x, z)) / .9) * .8)
def dok(x, z, a): return lambda p: (x + p[0] * cos(a) + p[1] * math.sin(a), z - p[0] * math.sin(a) + p[1] * cos(a))
def kalkan(B, a, b, y, h, g, t, O, m, ustm):
    """Üçgen alınlıklı duvar: iki yüz, üst yüz, söveler"""
    M, L = cerceve(a, b); yk = lambda x: y + h + g * (1 - abs(x - L / 2) / (L / 2)); B.push(M); duvar(B, m, L, y - 1.5, yk, O, adim=L / 8); B.push(tr(L, 0, -t) @ ry(pi)); duvar(B, m, L, y - 1.5, yk, [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O], adim=L / 8); B.pop(); [soge(B, KS, o, t, esik=False) for o in O]
    for p, q in ((0, L / 2), (L / 2, L)): B.face(ustm, [(p, yk(p), 0), (q, yk(q), 0), (q, yk(q), -t), (p, yk(p), -t)], toward=V(p, 9999, 0))
    for o in O:
        soveler(B, KS, o, .24, .07, alt=False)
    for x, s in ((0, -1), (L, 1)): B.face(m, [(x, y - 1.5, 0), (x, y - 1.5, -t), (x, yk(x), -t), (x, yk(x), 0)], toward=V(x + s * 99, 0, 0))
    B.pop()
def kilise(B, x, z, a, w, l, h, ton, tohum):
    """Tek nefli taş kilise: kesme taş köşeli moloz duvar, yarım yuvarlak apsis (yerel -z), beşik tonozun ayakta kalan kısmı"""
    y = z1(x, z); f = lambda *_: y; W = dok(x, z, a); t = .85; r = random.Random(tohum); R = w * .56; sy = h - 1.5; rk = max(1.36, w - t - 1.15); P = lambda L, qs: [dict(x0=L * q - .32, x1=L * q + .32, y0=y + 1.9, y1=y + (min(3.1, sy - .36) if ton else 3.1), b='kemer', k=8) for q in qs]
    kp = dict(x0=w - .75, x1=w + .75, y0=y - .1, y1=y + 2.25, b='kemer', k=14); on = [kp, dict(x0=w - .3, x1=w + .3, y0=y + 3.55, y1=y + 4.3, b='kemer', k=8)]
    if ton > 0: kalkan(B, W((-w, l)), W((w, l)), y, h, rk - .11, t, on, T2, T)
    else: surd(B, f, W((-w, l)), W((w, l)), t, h - .8, on[:1], False, tohum, T2, T, 1.5, .55); M, L = cerceve(W((-w, l)), W((w, l))); B.push(M); soveler(B, KS, kp, .24, .07, alt=False); B.pop()
    for p, q, hh in (((w - .03, l - .03), (w - .03, -l + .03), (h, h) if ton == 1 else (h - 1.9, h) if ton else (h - 1.2, h - 2.4)), ((-w + .03, -l + .03), (-w + .03, l - .03), (h, h) if ton == 1 else (h, h - 1.3) if ton else (h - .4, h - 1.8))):
        O = P(2 * l, (.22, .5, .78)); surd(B, f, W(p), W(q), t, hh, O, False, tohum + 3 + int(p[0] > 0), T2, T, 1.5, .06 if ton == 1 else .4, (y, y)); M, L = cerceve(W(p), W(q)); B.push(M); [soveler(B, KS, o, .16, .05) for o in O]; B.pop()
    for s in (-1, 1): p, q = ((w, -l), (R, -l)) if s > 0 else ((-R, -l), (-w, -l)); surd(B, f, W(p), W(q), t, sy + .2 if ton else h - 1.6, [], False, tohum + 8, T2, T, 1.5, .1, (y, y))
    Q = np.linspace(0, pi, 11); ha = sy + .2 if ton else 2.6; [surd(B, f, W(((R + .62) * cos(p), -l - (R + .62) * math.sin(p))), W(((R + .62) * cos(q), -l - (R + .62) * math.sin(q))), .62, ha, [dict(x0=.08, x1=.42, y0=y + 1.3, y1=y + 2.1)] if i == 4 and False else [], False, 0, T2, T, 1.5, 0 if ton else .3, (y, y)) for i, (p, q) in enumerate(zip(Q, Q[1:]))]
    B.push(yercer(x, z, a, y)); yatay(B, 'tas', [(-w + .4, -l), (w - .4, -l), (w - .4, l), (-w + .4, l)], .05); B.face('tas', [(R * 1.06 * cos(q), .05, -l - R * 1.06 * math.sin(q)) for q in Q], toward=V(0, 99, -l)); B.box('tas', (0, .1, -l + .5), (2 * R, .22, 1.2)); B.box(KS, (0, .62, -l - R * .35), (1.1, .85, .7)); B.box(KS, (0, 1.08, -l - R * .35), (1.35, .12, .9))
    B.box('tas', (0, -.12, l + .35), (2.2, .3, 1.1)); [(lambda bx, bz: B.box(KS, (s * (w + .05 - bx / 2), k * .52 + .22, z_ + math.copysign(.17 - bz / 2, z_)), (bx, .48, bz)))(.5 if k % 2 else .8, .8 if k % 2 else .5) for s in (-1, 1) for z_ in (-l + .12, l - .12) for k in range(int((h - (1.4 if z_ > 0 and ton < 1 and s > 0 else .3 if ton else 2.8)) / .52))]
    if ton:   # yarım kubbe, apsis kemeri, tonoz
        th = [pi / 2 * i / 7 for i in range(8)]
        for rr, m, ic in ((R, 'fresk-kucuk' if False else 'siva', 1), (R + .62, T, 0)):
            p = lambda q, e: (rr * cos(e) * cos(q), ha + rr * math.sin(e) * (1 if ic else .92), -l - rr * cos(e) * math.sin(q))
            for i, (q0, q1) in enumerate(zip(Q, Q[1:])):
                for e0, e1 in zip(th, th[1:]): B.face(m, [p(q0, e0), p(q1, e0), p(q1, e1), p(q0, e1)], [(q0 * rr, e0 * rr), (q1 * rr, e0 * rr), (q1 * rr, e1 * rr), (q0 * rr, e1 * rr)], smooth=True, **({'toward': V(0, ha, -l)} if ic else {'out': V(0, ha, -l)}))
        iw = w - t; ze = -l + 2 * l * ton - (t if ton == 1 else 0); o = dict(x0=-iw, x1=iw, y0=sy, y1=sy, b='kemer'); og = dict(x0=-w - .1, x1=w + .1, y0=h - .05, y1=h - .05)
        kk = dict(x0=w - R, x1=w + R, y0=0, y1=ha, b='kemer', k=14)   # yarım kubbenin kenarıyla aynı kirişler
        ust_ = lambda q: h + (rk - .11) * (1 - abs(q - w) / w)
        for z_, s in ((-l + .02, 0), (-l - .8, 1)): B.push(tr(-w, 0, z_)) if s == 0 else B.push(tr(w, 0, z_) @ ry(pi)); duvar(B, 'siva' if s == 0 else T2, 2 * w, ha - .02, (lambda q: max(ust_(q), sy + math.sqrt(max(0, iw * iw - (q - w) ** 2)) + .06)) if s == 0 else ust_, [kk], adim=w / 6); B.pop()   # alın tonozun üstüne kadar çıkar
        B.push(tr(-w, 0, -l + .02)); soge(B, 'siva', dict(kk, y0=ha - .02), .03, esik=False); B.pop()
        n = 6; ZB = np.linspace(-l + .02, ze, n + 1)
        for i, (za, zb) in enumerate(zip(ZB, ZB[1:])): tonoz(B, 'siva' if ton == 1 else ('siva', T)[i > 3], -iw, iw, za, zb, sy, 'kemer', 16)
        [B.face(T2, [(s * iw, sy - .02, -l), (s * iw, sy - .02, ze), (s * (iw + .02), sy - .02, ze), (s * (iw + .02), sy - .02, -l)], toward=V(0, -99, 0)) for s in (-1, 1)]
        for s in (-1, 1): B.face('levha' if False else HR if ton == 1 else boya('#6f7f4a', 'cim'), [(s * (w + .3), h - .02, -l - .3), (s * (w + .3), h - .02, ze), (0, h + rk, ze), (0, h + rk, -l - .3)], [(0, 0), (l * 2, 0), (l * 2, w), (0, w)], toward=V(s * 9, 999, 0)); B.box(KS, (s * (w + .12), h - .1, (ze - l) / 2), (.3, .16, ze + l)) if ton == 1 else None
        if ton < 1:   # kırık tonozun kesiti
            K = np.linspace(-1, 1, 15)
            for u, v in zip(K, K[1:]): B.face(T, [(iw * u, sy + iw * math.sqrt(max(0, 1 - u * u)), ze), (iw * v, sy + iw * math.sqrt(max(0, 1 - v * v)), ze), (w * v, h + (rk - .06) * (1 - abs(v)), ze), (w * u, h + (rk - .06) * (1 - abs(u)), ze)], toward=V(0, 3, 99))
    ka = [(r.uniform(-w + 1.1, w - 1.1), r.uniform(-l + 2, l - 2.4)) for _ in range(26 if ton < 1 else 5)]; [abs(p) > 1.25 and B.box(KS if i % 3 == 0 else T, (p, .16 + (i % 2) * .1, q), (r.uniform(.3, .75), r.uniform(.22, .42), r.uniform(.28, .5)), (r.uniform(-.3, .3), r.uniform(0, 3), r.uniform(-.3, .3))) for i, (p, q) in enumerate(ka)]
    K = [(0, .5, 0, .06, .05, .05, .05), (-.16, .36, .16, .36, .045, .045, .05)] + [(.23 * cos(q), .3 + .23 * math.sin(q), .23 * cos(q + .4), .3 + .23 * math.sin(q + .4), .028, .028, .04) for q in np.linspace(0, 5.9, 16)]
    B.box(KS, (0, 3.0, l + .02), (.78, .7, .16)); B.push(tr(0, 2.7, l + .105)); kabart(B, KS, .7, .6, 30, 26, K); B.pop(); B.pop()
def ev1(B, i, x, z, a, w, d, cati):
    """Tek katlı taş ev: cati 0 yıkık, 1 ahşap hartama, 2 paslı sac"""
    y = z1(x, z); f = lambda *_: y; W = dok(x, z, a); r = random.Random(40 + i); t = .62; h = 2.5 if cati else r.uniform(1.7, 2.7); kp = lambda L: dict(x0=L * .5 - .5, x1=L * .5 + .5, y0=y - .1, y1=y + 2.0); pn = lambda L, q: dict(x0=L * q - .34, x1=L * q + .34, y0=y + .95, y1=y + 1.75)
    hs = [(2.6, 2.6)] * 4 if cati else [(2.75, r.uniform(2.2, 2.8)), (r.uniform(1.4, 2.6), r.uniform(1.6, 2.7)), (r.uniform(1.9, 2.8), r.uniform(1.2, 2.6)), (r.uniform(.7, 2.2), 2.5)]
    for k, (p, q) in enumerate((((-w, d), (w, d)), ((w - .03, d - .03), (w - .03, -d + .03)), ((w, -d), (-w, -d)), ((-w + .03, -d + .03), (-w + .03, d - .03)))):
        L = 2 * w if k % 2 == 0 else 2 * d; O = [kp(L), pn(L, .2), pn(L, .8)] if k == 0 else [pn(L, .5)] if k == 1 and min(hs[1]) > 2.1 else []; surd(B, f, W(p), W(q), t, hs[k], O, False, i * 7 + k, T if i % 2 else T2, T, 1.5, .04 if cati else .22, (y, y)); M, _ = cerceve(W(p), W(q)); B.push(M)
        for o in O: B.box(KS if i % 2 else 'eski-ahsap', ((o['x0'] + o['x1']) / 2, o['y1'] + .13, -.24), (o['x1'] - o['x0'] + .6, .24, .62))
        B.pop()
    B.push(yercer(x, z, a, y)); yatay(B, 'toprak' if not cati else 'eski-ahsap', [(-w + .3, -d + .3), (w - .3, -d + .3), (w - .3, d - .3), (-w + .3, d - .3)], .04); B.box('tas', (0, -.06, d + .1), (1.4, .22, .9))
    # ocak
    B.push(tr(0, 0, -d + t)); [B.box(KS, (s * .75, .6, .18), (.32, 1.2, .5)) for s in (-1, 1)]; B.box(KS, (0, 1.32, .2), (2.0, .26, .56)); B.box('koyu', (0, .6, .02), (1.2, 1.2, .05)); B.box('koyutas', (0, .08, .3), (1.2, .1, .7)); cati and B.lathe(T, [(.5, 1.4), (.34, 3.9), (.34, 4.6)], (0, 0, .1), 4, (0, pi / 4, 0)); B.pop()
    if cati:
        m = HR if cati == 1 else PS; H = 2.62; [B.face(m, [(-w - .5, H - .2, s * (d + .55)), (w + .5, H - .2, s * (d + .55)), (w + .5, H + 1.6, 0), (-w - .5, H + 1.6, 0)], [(0, 0), (2 * w, 0), (2 * w, d), (0, d)], toward=V(0, 99, s * 60)) for s in (-1, 1)]; [B.face('eski-ahsap', [(-w - .5, H - .26, s * (d + .55)), (w + .5, H - .26, s * (d + .55)), (w + .5, H + 1.54, 0), (-w - .5, H + 1.54, 0)], [(0, 0), (2 * w, 0), (2 * w, d), (0, d)], toward=V(0, -99, 0)) for s in (-1, 1)]
        [B.face('eski-ahsap', [(e * w, H - .1, -d), (e * w, H - .1, d), (e * w, H + 1.5, 0)], toward=V(e * 99, 3, 0)) for e in (-1, 1)]; [B.face('eski-ahsap', [(e * (w - .03), H - .1, -d), (e * (w - .03), H - .1, d), (e * (w - .03), H + 1.5, 0)], toward=V(0, 3, 0)) for e in (-1, 1)]; [B.box('koyuahsap', (q, H + .02, 0), (.16, .18, 2 * d - .1)) for q in np.linspace(-w + .8, w - .8, 5)]
        if cati == 1: B.box('ahsap', (-w + 1.5, .42, -.4), (1.2, .1, 2.2)); [B.box('koyuahsap', (-w + 1.5 + p * .5, .2, -.4 + q), (.08, .4, .08)) for p in (-1, 1) for q in (-1, 1)]; B.box('kilim', (-w + 1.5, .48, -.4), (1.1, .03, 2.0)); B.box('ahsap', (w - .95, 1.5, -.2), (.3, .06, 2.4)); [B.lathe('bakir', [(.02, 0), (.12, .02), (.13, .2), (.09, .24)], (w - .95, 1.53, -1.2 + .5 * k), 14) for k in range(5)]; B.box('ahsap', (.9, .74, .4), (1.3, .06, .8)); [B.box('ahsap', (.9 + p * .55, .36, .4 + q * .3), (.07, .72, .07)) for p in (-1, 1) for q in (-1, 1)]; [B.lathe('ahsap', [(.17, .4), (.17, .44), (0, .44)], (.9 + p, 0, 1.2), 12) or [B.box('ahsap', (.9 + p + .1 * cos(k * 2.1), .2, 1.2 + .1 * math.sin(k * 2.1)), (.04, .4, .04)) for k in range(3)] for p in (-.4, .4)]; B.lathe('demir', [(.05, 0), (.2, .06), (.22, .2), (.17, .28)], (0, .16, -d + t + .34), 16)
    else:
        for k in range(16): B.box(T if k % 3 else KS, (r.uniform(-w + .9, w - .9), .14, r.uniform(-d + 1.0, -.2) if k % 2 else r.uniform(-.2, d - 1.2)), (r.uniform(.25, .6), r.uniform(.2, .36), r.uniform(.25, .45)), (r.uniform(-.3, .3), r.uniform(0, 3), r.uniform(-.3, .3))) if k < 9 else B.box(T, (r.uniform(-w - 1.2, w + 1.2), .08, (d + r.uniform(.7, 1.5)) * r.choice((-1, 1))), (r.uniform(.25, .6), .3, .4), (.1, r.uniform(0, 3), .1))
        if i % 3 == 0: B.box('eski-ahsap', (-.6, 1.2, -.3), (.18, .2, 2 * d + .4), (.36, .1, 0))
    B.pop()
def kiliseler():
    B = Builder(); [kilise(B, *k) for k in KIL]; r = random.Random(5); y = z1(33.5, 16)
    for i in range(9): x, z = 24 + 2.2 * (i % 3) + r.uniform(-.3, .3), 4.6 + 2.1 * (i // 3); B.push(yercer(x, z, pi / 2 + r.uniform(-.15, .15), z1(x, z))); B.box(T, (0, .1, 0), (.8, .3, 1.7)); B.box(KS, (0, .45, -.8), (.55, 1.0, .14), (r.uniform(-.14, .14), 0, r.uniform(-.1, .1))); B.pop()
    return B
def koy():
    B = Builder(); [ev1(B, i, *e, {2: 1, 6: 2, 9: 2, 12: 2}.get(i, 0)) for i, e in enumerate(EVLER)]; r = random.Random(8)
    # çeşme
    x, z, a = CS; y = z1(x, z + 1.6); B.push(yercer(x, z, a, y)); o = dict(x0=.7, x1=2.5, y0=.0, y1=1.5, b='kemer', k=14); duvar(B, T2, 3.2, -1, 2.6, [o], x0=-1.6 + 1.6 - 0, z=0) if False else None; B.push(tr(-1.6, 0, 0)); duvar(B, T2, 3.2, -1, 2.5, [o], adim=.8); soge(B, KS, o, .5, esik=False); soveler(B, KS, o, .24, .06, alt=False); B.face(T, [(.7, 0, -.5), (2.5, 0, -.5), (2.5, 2.5, -.5), (.7, 2.5, -.5)], toward=V(1.6, 1, 9)); B.pop(); [B.box(T2, (s * 1.2, .75, -.7), (.8, 3.5, 1.36)) for s in (-1, 1)]; B.box(T2, (0, 2.1, -.9), (2.4, .8, .8)); B.box(KS, (0, 2.6, -.66), (3.5, .2, 1.6)); B.lathe('demir', [(.05, 0), (.05, .3)], (0, .95, -.5), 8, (pi / 2, 0, 0)); B.tube('su', [(0, .95, -.2), (0, .8, -.05), (0, .42, .02)], .025, 6)
    [B.box(KS, p, s) for p, s in (((0, .2, .75), (2.6, .5, .16)), ((0, .2, -.05), (2.6, .5, .1)), ((1.24, .2, .35), (.14, .5, .8)), ((-1.24, .2, .35), (.14, .5, .8)))]; yatay(B, 'su', [(-1.2, 0), (1.2, 0), (1.2, .7), (-1.2, .7)], .36); yatay(B, 'tas', [(-2, .8), (2, .8), (2, 2.6), (-2, 2.6)], .035); B.pop()
    # kaçak kazı çukuru
    x, z = 21.6, 27.4; y = z1(x, z); [kayac(B, 'toprak-koyu', x + 1.7 * cos(q), y + .02, z + 1.3 * math.sin(q), .62, .4, i, 9) for i, q in enumerate(np.linspace(0, 5.6, 10))]; B.push(yercer(x, z, 0, y)); B.lathe('koyu', [(0, .06), (1.15, .06)], (0, 0, 0), 18); [B.box(KS, (p, .3, q), (.6, .35, .45), (.3, a, .2)) for p, q, a in ((-1.9, .8, .4), (1.6, 1.3, 1.1), (.3, -1.8, 2))]; B.pop(); [(B.box('ahsap', (x - 2.8 + 1.4 * i, y + .55, z + 2.7), (.07, 1.2, .07))) for i in range(5)]; [B.box('kirmizi', (x, y + h, z + 2.7), (5.6, .06, .02)) for h in (.6, 1.0)]
    # kuru duvarlar
    for i, (a, b) in enumerate((((22, 66), (16, 54)), ((13.6, 38), (13.6, 31)), ((0, 19), (-3, 12)), ((-20, -20), (-18.6, -30)), ((-8, -36), (-16, -45)), ((-30, -60), (-38, -68)), ((33, 40), (35, 28)))): surd(B, z1, a, b, .55, .9, [], False, 60 + i, T, T, 1.0, .22)
    for i in range(80):
        x, z = r.uniform(-60, 46), r.uniform(-106, 86)
        if float(icy(np.array(x), np.array(z))) > 1.2 and all(math.hypot(x - p[0], z - p[1]) > max(p[3], p[4]) + 2.4 for p in PAD): q = r.uniform(.25, .9); kayac(B, 'kayalik', x, z1(x, z), z, q, q * .7, i, 7)
    levha(B, 22, 84, .3, z1(22, 84), 'SANTA HARABELERİ'); [bank(B, *q, z1(*q[:2])) for q in ((-38.6, -88, 1.2), (9.6, 61, -2.6))]; return B
def yol():
    B = Builder(); [yolser(B, z1, p, w, YOLM, .1 - .008 * i, 5) for i, (p, w) in enumerate(EG)]; r = random.Random(4)
    for i in range(170): t = r.uniform(-150, 120); s = r.choice((-1, 1)); x, z = DER(t)[0] + s * r.uniform(1.6, 5.5), t; q = r.uniform(.3, 1.1); kayac(B, 'kayalik', x, z1(x, z), z, q, q * .75, i, 7)
    return B
def uzak():
    U = Builder(); serit(U, 'su', DER, -260, 190, 150, 6.4, lambda x, z: z1(58 + 5 * math.sin(z * .035) + 3 * math.sin(z * .09), z) + .42)
    for j, (cx, cz) in enumerate(((118, 40), (126, -46), (-104, 26), (-60, -168))):   # öteki dört mahalle
        r = random.Random(j); y = z1(cx, cz); U.push(yercer(cx, cz, -pi / 2, y)); U.box(T2, (0, 1.6, 0), (7.6, 7, 13)); [U.face(HR if j % 2 else T, [(s * 4, 5, -6.8), (s * 4, 5, 6.8), (0, 6.8, 6.8), (0, 6.8, -6.8)], toward=V(s * 9, 99, 0)) for s in (-1, 1)]; [U.face(T2, [(-3.8, 5, s * 6.5), (3.8, 5, s * 6.5), (0, 6.75, s * 6.5)], toward=V(0, 5, s * 99)) for s in (-1, 1)]; [U.box('koyu', (s * 3.8, 3, q), (.1, 1.4, .7)) for s in (-1, 1) for q in (-4, 0, 4)]; U.box('koyu', (0, 1.2, 6.5), (1.4, 2.6, .1)); U.lathe(T2, [(2.6, -2), (2.6, 4), (0, 5.6)], (0, 0, -6.5), 14); U.pop()
        for k in range(12):
            x, z = cx + r.uniform(-26, 26), cz + r.uniform(-30, 30)
            if math.hypot(x - cx, z - cz) < 10: continue
            y = z1(x, z); U.push(yercer(x, z, r.uniform(0, 3), y)); h = r.uniform(1.6, 2.8); ct = k % 3 == 0
            [U.box(T, p, s) for p, s in (((0, h / 2 - 1, 3), (8, h + 2, .6)), ((0, h / 2 - 1, -3), (8, h + 2, .6)), ((4, h / 2 - 1.2, 0), (.6, h + 1.6, 6)), ((-4, h / 2 - 1.2, 0), (.6, h + 1.6, 6)))]
            if ct: [U.face(PS, [(-4.6, h - .1, s * 3.7), (4.6, h - .1, s * 3.7), (4.6, h + 1.6, 0), (-4.6, h + 1.6, 0)], toward=V(0, 99, s * 50)) for s in (-1, 1)]
            U.pop()
    return U
def model(): return {'kilise': kiliseler(), 'koy': koy(), 'yol': yol(), 'uzak-koy': uzak()}
LAMBA = [(-19, z1(-19, 36.5) + 1.9, 36.5, 240, W_, .2), (33.5, z1(33.5, 16) + 3.2, 16, 110, (1, .93, .84), .3), (14.5, z1(14.5, -33) + 2.8, -33, 125, (1, .9, .78), .3)]
def serp(r):
    L = []; ac = lambda x, z: float(icy(np.array(x), np.array(z))); bos = lambda x, z, m: all(math.hypot(x - p[0], z - p[1]) > max(p[3], p[4]) + m for p in PAD); UZ = ((118, 40), (126, -46), (-104, 26), (-60, -168))
    for _ in range(3400):
        q = r.uniform(0, 6.283); R = 72 + 330 * r.random() ** 1.25; x, z = -4 + R * cos(q) * .95, -12 + R * math.sin(q); dd = x - DER(z)[0]
        if abs(dd) < 9 or (z > 60 and -34 < x < 52) or any(math.hypot(x - a, z - b) < 30 * r.uniform(.8, 1.1) for a, b in UZ) or not bos(x, z, 7) or ac(x, z) < 6: continue
        y = z1(x, z); y < 225 and L.append((r.choice((0, 1, 2, 3, 6)), x, z, r.uniform(10, 19), r.uniform(.8, 1)))
    for _ in range(150):
        x, z = r.uniform(-60, 50), r.uniform(-112, 88); ac(x, z) > 4 and bos(x, z, 4.5) and abs(x - DER(z)[0]) > 7 and L.append((r.choice((0, 1, 2, 7, 7, 4)), x, z, r.uniform(2, 11), r.uniform(.85, 1)))
    for _ in range(5200):
        x, z = r.uniform(-66, 52), r.uniform(-114, 98)
        if ac(x, z) < .2 or math.hypot(x + 19, z - 36.5) < 6.5 or not bos(x, z, .5 if r.random() < .5 else -1.4) or abs(x - DER(z)[0]) < 5: continue
        L.append((r.choice(('ot', 'cicek', 'ot', 'egrelti', 'egrelti', 'ot')), x, z, r.uniform(.25, .62), r.uniform(.85, 1.08)))
    return L
_k = lambda x, z, a, p: dok(x, z, a)(p); _s = lambda p, dy=.05, ref=None: (p[0], (z1(*ref) if ref else z1(*p)) + dy, p[1])
DURAK = [('kurulus', 20.6, z1(20.6, 76), 76), ('ev', *_s(_k(-19, 36.5, pi / 2, (0, 1.4)), .05, (-19, 36.5))), ('kilise', *_s(_k(*KIL[0][:3], (0, 1)), .05, KIL[0][:2])), ('koruma', 19.8, z1(19.8, 23), 23), ('mezar', *_s(_k(*KIL[1][:3], (0, 1)), .05, KIL[1][:2])), ('yedi', -36, z1(-36, -15), -15), ('cesme', -4.2, z1(-4.2, -61.6), -61.6), ('sis', *_s(_k(*KIL[2][:3], (0, 10)), 0))]
