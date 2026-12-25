"""Aydıntepe Yeraltı Şehri (Bayburt): yüzeyin 2–2,5 m altında, tüfe oyulmuş tonozlu galeriler ve odalar.
Kaynak: docs/AYDINTEPE.md. Kaynaklı: ~1 m genişlik, 2–2,5 m yükseklik, 3–8 m²'lik odalar, iki yanda simetrik odalı salon, konik havalandırma delikleri, kandil oyukları, su havuzu.
Galerilerin çizimi, giriş yapısı, şapel ve göçük temsilîdir; gezilen bölüm gerçeğin küçük bir parçasıdır. Gerçekte galeriler daha dardır (oyunda geçiş için 1,3 m)."""
from yer_kit import *
T = boya('#d6cdbb', 'tuf-oda'); T2 = boya('#c9bfab', 'tuf-oda'); F = -4.5; BAS = (4, 0, 27, .1); SINIR = [(-22, 34), (22, 34), (22, -30), (17, -40), (-19, -40), (-22, -30)]
ISIK = {'ust': (1536, 28), 'alt': (2816, 40)}; GUNES = ((.45, .72, .5), 3.0, (1, .94, .84)); TAVAN = 200; ADIM = .2; YASAK = {'koyu', 'su'}; W_ = (1, .87, .7)
# mekânlar: (x0, x1, z0, z1, tonoz ekseni, duvar yüksekliği, tepe payı)
M_ = {'g1': (-.68, .68, -10.6, 3.6, 'z', 1.95, .36), 'nobet': (-4.0, -1.35, -4.6, -2.0, 'x', 2.35, 0), 'kiler': (1.35, 4.2, -8.6, -6.0, 'x', 1.75, .5), 'salon': (-1.55, 1.55, -23.2, -11.3, 'z', 1.95, .55),
      'g2': (-11.6, 9.2, -25.6, -24.2, 'x', 1.95, .36), 'havuz': (-17.4, -12.4, -27.4, -22.6, 'z', 1.95, .75), 'sapel': (10.0, 15.6, -26.7, -23.1, 'x', 1.95, .85), 'g3': (-6.0, -4.6, -35.5, -26.3, 'z', 1.95, .36), 'g4': (5.0, 6.36, -23.4, -15.2, 'z', 1.95, .36), 'uc': (4.2, 7.2, -14.4, -11.6, 'z', 1.95, .5)}
for i, z in enumerate((-13.3, -17.2, -21.1)): M_[f'b{i}'] = (-4.95, -2.2, z - 1.3, z + 1.3, 'x', 1.75, .5); M_[f'd{i}'] = (2.2, 4.4 if i else 3.9, z - 1.3, z + 1.3, 'x', 1.75, .5)
GC = [('g1', 'nobet', -3.3, 1.1, 1.85), ('g1', 'kiler', -7.3, 1.1, 1.85), ('g1', 'salon', 0, 1.2, 1.95), ('salon', 'g2', 0, 1.2, 1.95), ('g2', 'havuz', -24.9, 1.2, 1.95), ('g2', 'sapel', -24.9, 1.2, 1.95), ('g2', 'g3', -5.3, 1.2, 1.95), ('g2', 'g4', 5.68, 1.2, 1.95), ('g4', 'uc', 5.68, 1.2, 1.95)] + [('salon', f'{k}{i}', z, 1.1, 1.85) for k in 'bd' for i, z in enumerate((-13.3, -17.2, -21.1))]
KD = [('g1', 'w', 1.4), ('g1', 'e', -.6), ('g1', 'w', -6.4), ('g1', 'e', -9.6), ('salon', 'w', -15.25), ('salon', 'e', -15.25), ('salon', 'w', -19.15), ('salon', 'e', -19.15), ('g2', 's', -9.0), ('g2', 'n', -8.2), ('g2', 's', 3.2), ('g2', 'n', 3.2), ('g2', 'n', 8.0), ('g3', 'w', -29), ('g3', 'e', -31.6), ('g4', 'w', -20), ('g4', 'e', -17.4), ('kiler', 'e', -7.3), ('nobet', 'w', -3.3), ('havuz', 'w', -24), ('havuz', 'n', -14), ('havuz', 's', -15.8), ('sapel', 'n', 11.5), ('sapel', 's', 14), ('uc', 'e', -13)] + [(f'{k}{i}', 'we'[k == 'd'], z) for k in 'bd' for i, z in enumerate((-13.3, -17.2, -21.1))]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z + 4); return .12 * fgur(x * .08, z * .08, 0, 3) * yumusak((r - 8) / 10) * (1 - yumusak((14 - np.abs(z - 10)) / 6) * (np.abs(x) < 4)) + 2.5 * fgur(x * .01, z * .01, 0, 4) * yumusak((r - 60) / 90) + yumusak((r - 380) / 900) * (150 + 130 * fgur(x * .0021, z * .0021, 0, 7))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: (np.abs(x) < 1.0) & (z > 4.2) & (z < 15.4)
YOL = [(egri([(5, 40), (3.6, 27), (.8, 19), (0, 15.3)]), 2.6), (egri([(.8, 19), (-6, 14), (-7, 4), (-4.5, -3.3)]), 1.6), ([(-60, 33), (-20, 36), (5, 37), (60, 34)], 5)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny): n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); g = karis(linr('#7d8a45'), linr('#a89a5c'), n); g = karis(g, linr('#9a8a68'), yumusak((.86 - ny) / .2) * .8); g = karis(g, linr('#8f8d6a'), yumusak((np.hypot(x, z) - 300) / 400) * .6); return karis(g, linr('#b5a27c'), yumusak((.6 + .5 * n - yolu(x, z)) / .6) * .85)
ARAZI = dict(cx=0, cz=4, yari=60, R=2200, n=230, mal='cim', isik=60)
def kem(w, h, y=0): return dict(x0=-w / 2, x1=w / 2, y0=y, y1=y + h - w / 2, b='kemer')
def kay(o, c): return dict(o, x0=o['x0'] + c, x1=o['x1'] + c)
AY = dict(n=(lambda s, c: c - s[0]), s=(lambda s, c: s[1] - c), w=(lambda s, c: s[3] - c), e=(lambda s, c: c - s[2]))
KEN = dict(n=lambda s: ((s[0], s[2]), (s[1], s[2])), s=lambda s: ((s[1], s[3]), (s[0], s[3])), w=lambda s: ((s[0], s[3]), (s[0], s[2])), e=lambda s: ((s[1], s[2]), (s[1], s[3])))
def alt():
    B = Builder(); r = random.Random(6); AC = {k: {} for k in M_}
    for a, b, c, w, h in GC:                                                                 # iki mekân arasındaki geçit
        P, Q = M_[a], M_[b]; o = kem(w, h)
        if P[1] <= Q[0]: AC[a].setdefault('e', []).append((o, c)); AC[b].setdefault('w', []).append((o, c)); B.push(yercer(Q[0], c, pi / 2, F + .004)); soge(B, T2, o, Q[0] - P[1]); B.pop()
        elif Q[1] <= P[0]: AC[a].setdefault('w', []).append((o, c)); AC[b].setdefault('e', []).append((o, c)); B.push(yercer(P[0], c, pi / 2, F + .004)); soge(B, T2, o, P[0] - Q[1]); B.pop()
        elif Q[3] <= P[2]: AC[a].setdefault('n', []).append((o, c)); AC[b].setdefault('s', []).append((o, c)); B.push(tr(c, F + .004, P[2])); soge(B, T2, o, P[2] - Q[3]); B.pop()
        else: AC[a].setdefault('s', []).append((o, c)); AC[b].setdefault('n', []).append((o, c)); B.push(tr(c, F + .004, Q[2])); soge(B, T2, o, Q[2] - P[3]); B.pop()
    AC['g1'].setdefault('s', []).append((kem(1.2, 2.0), 0)); B.push(tr(0, F + .004, 4.3)); soge(B, T2, kem(1.2, 2.0), .7); B.pop()
    for k, d, c in KD:                                                                       # kandil oyukları
        s = M_[k]; o = dict(x0=-.17, x1=.17, y0=1.22, y1=1.4, b='kemer'); AC[k].setdefault(d, []).append((o, c)); p, q = KEN[d](s); M, L = cerceve(p, q, F); B.push(M @ tr(AY[d](s, c), 0, 0)); soge(B, T2, o, .24); K = kenar(o); B.face(T2, [(o['x0'], o['y0'], -.24)] + [(x, ust(o, x), -.24) for x in K] + [(o['x1'], o['y0'], -.24)], toward=V(0, 1, 99)); B.lathe('seramik', [(0, 0), (.05, 0), (.075, .035), (.05, .05), (0, .04)], (0, 1.225, -.12), 12); B.lathe('isik-sari', [(.012, 0), (.02, .03), (0, .08)], (.0, 1.265, -.09), 8); B.pop()
    for k, (x0, x1, z0, z1_, ek, h, c) in M_.items():
        s = M_[k]; W = (x1 - x0) if ek == 'z' else (z1_ - z0); n = 14 if c else 1; kav = lambda t, W=W, h=h, c=c: h + (c * math.sqrt(max(0, 1 - (2 * t / W - 1) ** 2)) if c else 0)
        for d in 'nswe':
            p, q = KEN[d](s); M, L = cerceve(p, q, F); B.push(M); aln = (d in 'ns') == (ek == 'z'); duvar(B, T, L, 0, kav if aln and c else h, [kay(o, AY[d](s, a)) for o, a in AC[k].get(d, [])], adim=.35 if aln else 1.2); B.pop()
        if c:
            for i in range(n):
                a, b = (W * (.5 - .5 * cos(pi * j / n)) for j in (i, i + 1)); ya, yb = F + kav(a), F + kav(b)
                Q = [(x0 + a, ya, z0), (x0 + b, yb, z0), (x0 + b, yb, z1_), (x0 + a, ya, z1_)] if ek == 'z' else [(x0, ya, z0 + a), (x0, yb, z0 + b), (x1, yb, z0 + b), (x1, ya, z0 + a)]; B.face(T, Q, toward=V((x0 + x1) / 2, F + .6, (z0 + z1_) / 2), smooth=True)
        yatay(B, T2, [(x0, z0), (x1, z0), (x1, z1_), (x0, z1_)], F)
    # gözetleme odası: düz tavanda konik havalandırma deliği
    x0, x1, z0, z1_, *_ = M_['nobet']; cx, cz, y = (x0 + x1) / 2, (z0 + z1_) / 2, F + 2.35; damgoz(B, T, cx, cz, (x1 - x0) / 2, (z1_ - z0) / 2, .62, y, alt=True); B.lathe(T, [(.62, 0), (.2, -y + .02)], (cx, y, cz), 32, inward=True); B.face('isik-gun', [(cx + .24 * cos(k * pi / 10), -.08, cz + .24 * math.sin(k * pi / 10)) for k in range(20)], toward=V(cx, -999, cz)); B.box(T2, (x0 + .32, F + .22, cz), (.6, .44, 2.4))
    # kiler: küpler
    [kup(B, x, z, F, h, h * .38) for x, z, h in ((3.8, -8.1, 1.05), (3.75, -6.5, .9), (3.1, -8.2, .75), (2.4, -8.25, .6))]
    for i, z in enumerate((-13.3, -17.2, -21.1)):                                            # odalarda sekiler
        B.box(T2, (-4.6, F + .22, z), (.66, .44, 2.56)); B.box(T2, ((4.05 if i else 3.55), F + .22, z), (.66, .44, 2.56))
        if i != 1: B.box(T2, (-3.5, F + .2, z - 1.02), (1.5, .4, .52))
    kup(B, -2.6, -14.3, F, .7, .27); kup(B, 2.7, -18.1, F, .8, .3); B.lathe('seramik', [(0, .0), (.16, 0), (.24, .07), (.2, .08), (.14, .03), (0, .03)], (-4.55, F + .44, -17.0), 18)
    # havuz: kaya içi tekne, taşma oluğu
    px, pz = -15.4, -25.2; a, b = 1.25, .95
    for x, z, w, d in ((px, pz - b - .16, 2 * a + .64, .32), (px, pz + b + .16, 2 * a + .64, .32), (px - a - .16, pz, .32, 2 * b), (px + a + .16, pz, .32, 2 * b)): B.box(T2, (x, F + .26, z), (w, .52, d))
    B.face('su', [(px - a, F + .36, pz - b), (px + a, F + .36, pz - b), (px + a, F + .36, pz + b), (px - a, F + .36, pz + b)], toward=V(px, 99, pz)); [B.box('koyutas', (x, F + .014, z), (w, .012, d)) for x, z, w, d in ((px + a + .32 + .6, pz, 1.3, .16), (-12.75, -24.9, .16, .75))]; B.box(T2, (px + a + .4, F + .3, pz), (.34, .1, .26))
    # şapel olabilecek salon: doğu nişi, haç, seki
    B.push(yercer(15.6, -24.9, -pi / 2, F)); o = dict(x0=-.62, x1=.62, y0=.75, y1=1.45, b='kemer'); [B.box(T2, (s * .78, 1.1, .05), (.2, .7, .1)) for s in (-1, 1)]; kemer(B, T2, -.68, .68, .75, 1.45, .12, .06, b='kemer', et=.2, ayak=False); K = kenar(o, 12); B.face(T2, [(o['x0'], .75, .012)] + [(x, ust(o, x), .012) for x in K] + [(o['x1'], .75, .012)], toward=V(0, 1, 99)); [B.box(T, (0, 1.42, .04), (p, q, .05)) for p, q in ((.09, .62),)]; B.box(T, (0, 1.52, .042), (.42, .09, .05)); B.box(T2, (0, .36, .3), (1.7, .72, .56)); [(B.lathe('mum', [(.03, 0), (.03, .16), (0, .165)], (s * .6, .72, .3), 8), B.lathe('isik-sari', [(.01, 0), (.018, .03), (0, .07)], (s * .6, .885, .3), 8)) for s in (-1, 1)]; B.pop()
    for s in (-1, 1): B.box(T2, (12.9, F + .21, -24.9 + s * 1.55), (3.8, .42, .46))
    # göçük: moloz yığını ve onarım dikmeleri
    for i in range(120): z = r.uniform(-35.6, -31.9); d = (-31.6 - z) / 3.9; kayac(B, T if i % 3 else T2, r.uniform(-5.95, -4.65), F + max(0, d * 2.1 * r.uniform(.2, 1)), z, r.uniform(.16, .42), None, i, 7)
    for z in (-27.6, -29.8): [B.box(boya('#a3a29c', 'siva'), (x, F + 1.02, z), (.16, 2.04, .2)) for x in (-5.9, -4.7)]; B.box(boya('#a3a29c', 'siva'), (-5.3, F + 2.13, z), (1.36, .18, .2))
    [B.box('sari', (-5.3, F + .5 + q, -31.3), (1.36, .07, .03)) for q in (0, .4)]
    return B
LAMBA = [(x, y, z, e * 1.9, c, q) for x, y, z, e, c, q in [(0, F + 2.1, z, 7, W_, .08) for z in (1.8, -1.4, -5, -9)] + [(0, F + 2.25, z, 16, W_, .1) for z in (-13.2, -17.2, -21.2)] + [(x, F + 2.05, -24.9, 8, W_, .08) for x in (-10, -6.6, -3, .6, 4, 7.6)] + [(-14.9, F + 2.35, -25, 40, W_, .12), (12.6, F + 2.45, -24.9, 40, W_, .12), (2.9, F + 1.95, -7.3, 10, W_, .1), (-2.2, F + 1.9, -3.3, 5, W_, .08), (-2.68, F + 2.9, -3.3, 26, (1, .97, .92), .15), (5.68, F + 2.05, -21, 7, W_, .08), (5.68, F + 2.05, -17, 7, W_, .08), (5.7, F + 2.1, -13, 14, W_, .1), (-5.3, F + 2.0, -28.6, 9, W_, .08), (-5.3, F + 2.0, -31, 10, W_, .08)] + [(s * 3.1, F + 1.95, z, 9, W_, .1) for s in (-1, 1) for z in (-13.3, -17.2, -21.1)]]
def ust_():
    B = Builder(); r = random.Random(2); basamak(B, (0, 15.2, .02), (0, 5.4, F), 1.7, 'kirectasi', .2, .5, yan=False); yatay(B, 'kirectasi', [(-.85, 5.42), (.85, 5.42), (.85, 4.28), (-.85, 4.28)], F)
    for s in (-1, 1):
        a, b = ((-.85, 15.3), (-.85, 4.3)) if s < 0 else ((.85, 4.3), (.85, 15.3)); M, L = cerceve(a, b, 0); B.push(M); duvar(B, 'moloz', L, F - .1, .55, [], adim=1.2); B.box('kesme', (L / 2, .6, -.22), (L + .1, .12, .5)); B.face('moloz', [(0, -.4, -.42), (L, -.4, -.42), (L, .55, -.42), (0, .55, -.42)], toward=V(L / 2, 0, -99)); B.pop(); B.box('moloz', (s * 1.06, .1, 15.3), (.42, .95, .02)); B.tube('demir', [(s * .74, .95, 15.1), (s * .74, F + .95, 5.5)], .025, 6); [B.tube('demir', [(s * .74, y - .95, z), (s * .74, y, z)], .02, 5) for z, y in ((15.1, .95), (11.9, -.52), (8.7, -1.98), (5.5, F + .95))]
    B.push(tr(0, 0, 4.3)); duvar(B, 'moloz', 2.54, F - .05, .55, [dict(x0=-.6, x1=.6, y0=F, y1=F + 1.4, b='kemer')], x0=-1.27, adim=.6); soveler(B, 'kesme', dict(x0=-.6, x1=.6, y0=F, y1=F + 1.4, b='kemer'), .2, .05, alt=False); B.box('kesme', (0, .6, -.2), (2.6, .12, .5)); B.face('moloz', [(-1.27, -.4, -.42), (1.27, -.4, -.42), (1.27, .55, -.42), (-1.27, .55, -.42)], toward=V(0, 0, -99)); B.pop()
    for z in (4.4, 8.0, 11.6, 15.2): [B.box('ahsap', (s * 1.1, 1.75, z), (.16, 2.3, .16)) for s in (-1, 1)]; B.box('ahsap', (0, 2.92, z), (2.7, .14, .14))
    for s in (-1, 1): B.box('ahsap', (s * 1.1, 2.92, 9.8), (.14, .16, 11.6))
    B.push(tr(0, 2.98, 9.8) @ ry(pi / 2)); besik(B, -6.1, 6.1, -1.5, 1.5, 0, .75, .25, 'ahsap'); B.pop()
    # havalandırma bacasının yüzeydeki ağzı
    x, z = -2.68, -3.3; B.lathe('moloz', [(.62, -.4), (.6, .42), (.28, .46), (.28, .05), (0, .05)], (x, z1(x, z), z), 22); [B.tube('demir', [(x - .3 * cos(a), z1(x, z) + .48, z - .3 * math.sin(a)), (x + .3 * cos(a), z1(x, z) + .48, z + .3 * math.sin(a))], .012, 5) for a in (0, .8, 1.6, 2.4)]
    for i, (P, w) in enumerate(EG): yolser(B, z1, P, w, ('arnavut', boya('#eadcc0', 'kum'), 'arnavut')[i], .06 - .012 * i, 3)
    levha(B, 2.8, 17.5, .3, z1(2.8, 17.5), 'AYDINTEPE|YERALTI ŞEHRİ'); bank(B, -3.4, 18.6, .6, z1(-3.4, 18.6)); bank(B, 6.4, 22, -.9, z1(6.4, 22)); B.tube('demir', [(-4.6, 0, 20.6), (-4.6, 3.6, 20.6)], .05, 7); B.lathe('isik-beyaz', [(0, 0), (.16, .1), (.13, .28), (0, .34)], (-4.6, 3.6, 20.6), 12)
    for i, (x, z, a, w, d) in enumerate(((-17, 21, .4, 9, 7), (16.5, 19, -.5, 8, 7), (19, 4, -1.4, 9, 7), (-19, 2, 1.5, 9, 8), (-17, -16, 1.8, 8, 7), (17, -13, -1.7, 9, 7), (3, -36, 3.1, 10, 7), (-10, -37, 2.9, 8, 7))): ev(B, x, z, a, w, d, 2 if i % 3 else 1, 2.8, z1(x, z), tohum=i + 3)
    for i, (a, b) in enumerate((((-12, 25), (-12, 15)), ((12, 14), (12, 25)), ((13.5, -6), (13.5, 0)), ((-13, -10), (-13, -3)))): iritas(B, 'moloz', a, b, .9, .45, i, lambda x, z: z1(x, z), 2, .6, .1)
    return B
def model():
    U = Builder(); f = lambda q: (lambda x, z: None if abs(x) < 24 and -44 < z < 44 or abs(z - 35) < 9 else (x, z))(q.uniform(-170, 170), q.uniform(-190, 120)); kent(U, 150, 9, f, zemin, (1, 2), .0); return {'ust': ust_(), 'alt': alt(), 'uzak-koy': U}
def serp(r):
    L = []
    for _ in range(170):
        x, z = r.uniform(-200, 200), r.uniform(-200, 150)
        if float(yolu(np.array(x), np.array(z))) < 2.4 or abs(x) < 25 and -44 < z < 32: continue
        L.append((r.choice((13, 13, 8, 9, 4)), x, z, r.uniform(6, 13), r.uniform(.85, 1)))
    for x, z, h in ((-9, 9, 6.5), (8.5, 10, 6), (9, -4, 7), (-10, -9, 6), (6, -27, 7.5), (-8, 24, 7)): L.append((8, x, z, h, .95))
    for _ in range(2600):
        x, z = r.uniform(-30, 30), r.uniform(-40, 33)
        if float(yolu(np.array(x), np.array(z))) < .3 or abs(x) < 1.8 and 3 < z < 16: continue
        L.append((r.choice(('ot', 'ot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.08)))
    return L
BAS = (3.4, z1(3.4, 27), 27, .1)
DURAK = [('giris', 0, z1(0, 17), 17), ('galeri', 0, F, 0), ('nobet', -2.4, F, -3.3), ('salon', 0, F, -15), ('oda', 3, F, -17.2), ('havuz', -13.4, F, -23.6), ('sapel', 11.4, F, -24.9), ('gocuk', -5.3, F, -29)]
