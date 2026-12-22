"""Amasya: Yeşilırmak kıyısı, Yalıboyu evleri, Hazeranlar Konağı ve Harşena Dağı'ndaki Pontus kral mezarları. Kuzey = -z.
Gerçekte mezarlar nehirden yaklaşık 100 m yukarıdadır; burada teras 20 m yüksekte. Büyük mezar 15 m yüksek, 8 m geniş, 6 m derin (kaynak: docs/YENILEME-KARADENIZ-IC-ANADOLU.md). Öteki ölçüler tahminî."""
from yer_kit import *
KT = 'kirectasi'; YT = 20.0; ZK = -62.0; SOK = 1.0; HX = 12.0; BAS = (-8, 0, 26, .12); SINIR = [(-62, 11.2), (62, 11.2), (62, 40), (-62, 40)]
SINIR = [(-64, 40), (64, 40), (64, -78), (-64, -78)]; ISIK = {'kiyi': (2304, 40), 'evler': (2304, 40), 'mezar': (2560, 40), 'ic': (1536, 40)}; GUNES = ((.42, .72, .58), 3.1, (1, .93, .82)); YASAK = {'koyu'}; TAVAN = 400; W_ = (1, .9, .74)
PATIKA = np.array([(-27, -26.5), (-26, -31), (-23, -34.4), (-10, -37.2), (4, -40.2), (13, -42.6), (15.4, -44.4), (13, -46), (4, -47.2), (-10, -49.8), (-21, -53), (-25, -57)], float); PE = egri(PATIKA, 8); PK = [1, 1.2, 1.8, 5.0, 8.4, 10.4, 11.0, 11.6, 13.7, 17.0, 19.6, 20]; PY = np.interp(np.arange(len(PE)) / 8, np.arange(len(PK)), PK)
MZ = [(-23.5, 6.4, 9.0, 'duz'), (-12, 6.6, 10.4, 'besik'), (-.5, 6.0, 9.4, 'ucgen'), (29, 8.0, 15.0, 'kemer')]; GAL, DER = 1.35, 6.0
def _patika(x, z):
    d, t = yakinlik(PE, x, z); L = np.r_[0, np.cumsum(np.hypot(*np.diff(PE, axis=0).T))]; return d, np.interp(t, L / L[-1], PY)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .06, z * .06, 0, 2)
    h = np.where(z > 0, -3.4 + 3.4 * yumusak((z - 11.7) / .8), -3.4 + 4.4 * yumusak((-z - 12.3) / .8)); h = h + 14 * yumusak((z - 120) / 260) + 130 * yumusak((z - 500) / 1300) * (.6 + .4 * fgur(x * .002, z * .002, 0, 5))
    e = np.clip(-z - 33, 0, 999); yam = 1 + np.minimum(e, YT - 1) + .9 * g * yumusak(e / 3) * yumusak((YT - 1 - e) / 3); h = np.where(z < -30, yam, h); d, py = _patika(x, z); k = yumusak((d - 1.7) / 1.5); h = np.where((z < -26) & (z > -56), h * k + (py - .03) * (1 - k), h)
    b = (-z + ZK - 5.5) / 4.0; ust_ = YT + 30 + 6 * fgur(x * .03, z * .03, 0, 4) + .62 * np.clip(-z - 70, 0, 150) * (.8 + .25 * fgur(x * .008, 0, 0, 3)) + 40 * yumusak((-z - 220) / 500) - 90 * yumusak((np.abs(x) - 190) / 360) * yumusak((-z - 66) / 40); kk = yumusak(b); h = h * (1 - kk) + ust_ * kk
    return h - (h - 1) * yumusak((np.abs(x) - 110) / 120) * (z < -28) * (z > -90) * 0
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .03, z * .03, 0, 1); g = karis(linr('#6c7a3e'), linr('#958c58'), n); kaya_ = karis(linr('#a39a88'), linr('#8a8272'), n); g = karis(g, kaya_, yumusak((.9 - ny) / .2) * .9); g = karis(g, kaya_, yumusak((y - 24) / 12) * .55); sehir = (np.abs(x) < 130) & (z > -32) & (z < 110); return karis(g, linr('#9a9284'), np.where(sehir, .85, 0))
ARAZI = dict(cx=0, cz=-14, yari=105, R=2400, n=260, mal='cim', isik=110)
def mezar(B, w, h, tip, kapiy=None, oda_=False, yol=False):
    """Ana kayadan ters U galeriyle ayrılmış mezar bloğu. Yerel: ön yüz z=0, blok z = -.8 .. -.8-DER"""
    a = w / 2 + GAL; D = DER + .8 + GAL; H = h + 1.5; hw = w / 2
    [B.face(KT, p, toward=V(0, 1, 5)) for p in ([(-a, 0, .6), (-a, 0, -D), (-a, H, -D), (-a, H, .6)], [(a, 0, .6), (a, 0, -D), (a, H, -D), (a, H, .6)], [(-a, 0, -D), (a, 0, -D), (a, H, -D), (-a, H, -D)])]; B.face(KT, [(-a, H, .6), (a, H, .6), (a, H, -D), (-a, H, -D)], toward=V(0, -99, 0)); yatay(B, KT, [(-a, -D), (a, -D), (a, .9), (-a, .9)], .02)
    f = {'duz': lambda x: h, 'besik': lambda x: h - 1.6 + 1.6 * math.sqrt(max(0, 1 - (x / hw) ** 2)), 'ucgen': lambda x: h - 1.7 * abs(x) / hw, 'kemer': lambda x: h}[tip]; z0, z9 = -.8, -.8 - DER; ky = 2.6 if kapiy is None else kapiy; k = dict(x0=-.6, x1=.6, y0=ky, y1=ky + 1.95); adm = w / 14
    if tip == 'kemer':                                                                  # büyük mezar: içeri çekilmiş kemerli cephe
        o = dict(x0=-hw + .9, x1=hw - .9, y0=.9, y1=h - 1.0 - (hw - .9), b='kemer', k=22); duvar(B, KT, w, 0, h, [o], x0=-hw, z=z0, adim=1); soge(B, KT, o, .7, z0); duvar(B, KT, w - 1.8, .9, h - 1, [k], x0=-hw + .9, z=z0 - .7); B.box(KT, (0, .45, z0 + .1), (w + .5, .9, .7)); kapi_d = z0 - .7
    else: duvar(B, KT, w, 0, f, [k], x0=-hw, z=z0, adim=adm); kapi_d = z0
    B.push(tr(0, 0, z9) @ ry(pi)); duvar(B, KT, w, 0, f, [], x0=-hw, adim=adm); B.pop(); X = np.linspace(-hw, hw, 15); ysol = f(-hw)
    for p, q in zip(X, X[1:]): B.face(KT, [(p, f(p), z0), (q, f(q), z0), (q, f(q), z9), (p, f(p), z9)], toward=V((p + q) / 2, 999, z0))
    for s in (-1, 1): B.face(KT, [(s * hw, 0, z0), (s * hw, 0, z9), (s * hw, ysol, z9), (s * hw, ysol, z0)], toward=V(s * 99, 1, -3)); tip in ('duz', 'besik') and (B.box(KT, (s * (hw - .28), ysol / 2, z0 + .1), (.55, ysol, .24)), B.box(KT, (s * (hw - .28), ysol - .3, z0 + .14), (.7, .3, .34)))
    if tip == 'duz': [B.box(KT, (0, h + .12 - i * .3, z0 + .2 - i * .1), (w + .5 - i * .2, .24, .55 - i * .1)) for i in range(3)]
    if tip == 'besik': [B.box('koyu', (s * x, y, z0 + .005), (.12, .12, .02)) for s in (-1, 1) for x in (1.5, 2.3) for y in np.arange(.8, h - 2.2, 1.15)]      # kaplama için açılmış kenet delikleri
    if tip == 'ucgen': [B.tube(KT, [(0, h + .05, z0 + .16), (s * hw, ysol + .05, z0 + .16)], .16, 6) for s in (-1, 1)]; B.box(KT, (0, ysol, z0 + .12), (w + .2, .26, .3))
    B.push(tr(0, 0, kapi_d)); soveler(B, KT, k, .22, .08, alt=ky > .1); soge(B, KT, k, 1.0, esik=ky > .1); z = -1.0
    oda(B, -1.6, 1.6, -4.0, z, ky, ky + 2.3, KT, KT, KT, {'s': [dict(x0=1.0, x1=2.2, y0=ky, y1=ky + 1.95)]}); B.box(KT, (0, ky + .3, -3.4), (3.0, .6, 1.0)); B.pop()
    if ky < .1: yatay(B, KT, [(-.6, kapi_d + .1), (.6, kapi_d + .1), (.6, kapi_d - 1.1), (-.6, kapi_d - 1.1)], .03)
    n = 5
    if ky > .1 and tip != 'kemer': [B.box(KT, (0, .2 * (i + .5) * 1, z0 + 1.55 - i * .28), (w + 1.4 - i * .3, .2 * (i + 1) * 0 + .2, 3.1 - i * .56 - .0)) for i in range(0)]; [B.box(KT, (0, ky * (i + .5) / 8, z0 + .3 + (7 - i) * .2), (1.6, ky / 8, .6 + (7 - i) * .4 * 0 + .24)) for i in range(8)]
def konakic(B):   # Hazeranlar Konağı: sokaktan girilen alt salon, nehre bakan oda. Yerel ön (kapı) +z
    hw, hd = 6.65, 5.15; K = 3.15; W = 'siva'; ok = lambda c, w, y=0., h=2.1: dict(x0=c - w / 2, x1=c + w / 2, y0=y, y1=y + h); P = [ok(q, .85, .85, 1.5) for q in (1.5, 3.4, 5.3)]
    oda(B, -hw, hw, -.6, hd, 0, K, W, 'parke', 'ahsap', {'s': [ok(hw, 1.36, 0, 2.25)], 'n': [ok(hw, 1.7)]}, 'ahsap'); oda(B, -hw, -.2, -hd, -1.0, 0, K, W, 'parke', 'ahsap', {'n': P, 's': [dict(x0=0, x1=.65 + .2, y0=0, y1=2.1)]}, 'ahsap'); oda(B, -.2 + .0, hw, -hd, -1.0, 0, K, W, 'parke', 'ahsap', {'n': P, 's': [dict(x0=hw - .85 + .2 - .0, x1=hw + .2 + .0, y0=0, y1=2.1)]}, 'ahsap')
    return
def hazeran(B, I):
    M = yercer(HX, -17.2, pi, SOK); konak(B, HX, -17.2, pi, 14, 11, 2, 3.0, SOK, 'moloz', 'siva', [(-2.6, 2.6, 1.0)], [(-6.4, -2.4, 1.0), (-1.9, 1.9, 1.35), (2.4, 6.4, 1.0)], 'ahsap', 4, 5, 2.0, .9, 2, kh0=3.45)
    I.push(M); hw, hd, K = 6.65, 5.12, 3.2; ok = lambda c, w, y=0., h=2.1: dict(x0=c - w / 2, x1=c + w / 2, y0=y, y1=y + h)
    oda(I, -hw, hw, -hd, hd, 0, K, 'siva', 'parke', 'ahsap', {'s': [ok(hw, 1.36, 0, 2.25)], 'n': [ok(q, .95, .8, 1.6) for q in (1.4, 3.2, 5.6, 7.7, 10.1, 11.9)]}, 'ahsap'); I.face('parke', [(-.68, .01, hd - .1), (.68, .01, hd - .1), (.68, .01, hd + .5), (-.68, .01, hd + .5)], toward=V(0, 99, 0))
    I.push(tr(-hw, 0, -hd)); [(soveler(I, 'ahsap', o, .1, .04), soge(I, 'ahsap', o, .25), I.face('isik-gun', [(o['x0'], o['y0'], -.25), (o['x1'], o['y0'], -.25), (o['x1'], o['y1'], -.25), (o['x0'], o['y1'], -.25)], toward=V(o['x0'], 1, 9)), I.box('ahsap', ((o['x0'] + o['x1']) / 2, 1.6, -.2), (.05, 1.6, .04)), I.box('ahsap', ((o['x0'] + o['x1']) / 2, 1.7, -.2), (.95, .05, .04))) for o in [ok(q, .95, .8, 1.6) for q in (1.4, 3.2, 5.6, 7.7, 10.1, 11.9)]]; I.pop()
    [I.box('ahsap', (q, K - .1, 0), (.16, .2, 2 * hd)) for q in np.arange(-6, 6.1, 1.2)]; [I.box('ahsap', (x, K / 2, -.2), (.24, K, .24)) for x in (-2.3, 2.3)]; [I.box('ahsap', (s * 4.5, 1.05, -.2), (4.2, .08, .1)) for s in (-1, 1)]; [I.box('ahsap', (s * (2.5 + .32 * i), .52, -.2), (.05, 1.05, .05)) for s in (-1, 1) for i in range(13)]
    for s in (-1, 1): I.box('ahsap', (s * 4.4, .2, -hd + .5), (4.2, .4, .9)); I.box(boya('#8e2f2a', 'bez') if s < 0 else boya('#2f5568', 'bez'), (s * 4.4, .47, -hd + .5), (4.2, .16, .86)); [I.box(boya(('#c9a14a', '#7a2e28')[i % 2], 'bez'), (s * (2.7 + .85 * i), .74, -hd + .18), (.7, .42, .16), (-.12, 0, 0)) for i in range(5)]
    yatay(I, 'hali', [(-5.8, -4), (-2.6, -4), (-2.6, -1), (-5.8, -1)], .02); yatay(I, 'kilim', [(2.6, -4), (5.8, -4), (5.8, -1), (2.6, -1)], .02); yatay(I, 'kilim', [(-1.1, -4.3), (1.1, -4.3), (1.1, 3.6), (-1.1, 3.6)], .02)
    vitrin(I, -hw + .55, 2.6, pi / 2, 0, 2.2, .8, .7, 'krem', 'kase', 3); vitrin(I, hw - .55, 2.6, -pi / 2, 0, 2.2, .8, .7, 'krem', 'kap', 5); [I.box(boya(c, 'bez'), (-hw + .04, 2.15, 1.2 + i * .75), (.03, 1.1, .6)) for i, c in enumerate(('#7c2f2a', '#c59a45', '#2f5d52', '#8a4a6a'))]
    I.lathe('bakir', [(0, .5), (.5, .5), (.53, .56), (.48, .53), (0, .52)], (-4.2, 0, -2.5), 22); I.box('ahsap', (-4.2, .24, -2.5), (.5, .48, .5)); [I.lathe('bakir', [(.06, .53), (.09, .6), (.05, .74), (.07, .8), (0, .82)], (-4.2 + .2 * cos(a), 0, -2.5 + .2 * math.sin(a)), 10) for a in (0, 2.1, 4.2)]
    for x, c in ((4.0, '#7f2b33'), (5.0, '#31506e')):                                       # tezgâhta dokuma
        pass
    I.box('ahsap', (4.4, 1.0, 4.4), (2.0, .1, .12)); I.box('ahsap', (4.4, 2.0, 4.4), (2.0, .1, .12)); [I.box('ahsap', (4.4 + s * 1.0, 1.05, 4.4), (.1, 2.1, .5)) for s in (-1, 1)]; I.box(boya('#a3392f', 'kilim'), (4.4, 1.25, 4.36), (1.8, .5, .02)); [I.tube('krem', [(3.55 + i * .085, 1.0, 4.36), (3.55 + i * .085, 2.0, 4.36)], .008, 3) for i in range(21)]; I.box('ahsap', (4.4, .45, 3.6), (1.5, .07, .35))
    I.pop()
LAMBA = [(HX + s * 4, SOK + 2.6, -17.2 + z, 70, W_, .25) for s in (-1, 1) for z in (-2.5, 2.5)] + [(HX, SOK + 2.7, -17.2, 60, W_, .25)] + [(x, YT + 2.2, ZK - 6.5 + 0, 12, W_, .2) for x in (-.5,)] + [(13, YT + 1.9, -58.3, 35, W_, .2)]
def kopru(B):
    M, L = cerceve((-26, 15.5), (-26, -17.5)); B.push(M); yk = lambda x: .12 + (SOK - .1) * x / L + 1.5 * math.sin(pi * x / L); taskopru(B, 'kesme', L, 5.0, yk, [(x, x + 5.2, -1.2 + .5 * math.sin(pi * (x + 2.6) / L), 'kemer') for x in (4.6, 11.3, 18.0, 24.7 - .4)], -4.2, 'arnavut', .75, 1.5); B.pop()
def model():
    A, E, T, I, U = Builder(), Builder(), Builder(), Builder(), Builder(); r = random.Random(5)
    # güney kıyı: gezinti, korkuluk, banklar, fenerler
    for a, b, y in (((-140, 11.55), (-28.5, 11.55), 0), ((-23.5, 11.55), (140, 11.55), 0), ((140, -12.0), (-23.5, -12.0), SOK), ((-28.5, -12.0), (-140, -12.0), SOK)): M, L = cerceve(a, b); B_ = A; B_.push(M @ ry(pi) @ tr(-L, 0, 0)); duvar(B_, 'kesme', L, -4.4, y + .1, [], adim=4); B_.pop(); B_.push(M); B_.box('kesme', (L / 2, y + .12, .22), (L, .24, .5)); B_.pop()
    yatay(A, 'doseme', [(-140, 11.5), (140, 11.5), (140, 22), (-140, 22)], .04); yatay(A, 'arnavut', [(-140, 22), (140, 22), (140, 34), (-140, 34)], .02); yatay(A, 'arnavut', [(-140, -31.5), (140, -31.5), (140, -21.6), (-140, -21.6)], SOK + .03); yatay(A, 'arnavut', [(-31, -21.6), (-20.5, -21.6), (-20.5, -12.2), (-31, -12.2)], SOK + .03)
    for x0, x1, z, y in ((-62, -29, 11.8, 0), (-23, 62, 11.8, 0), (-31, -28.8, -12.3, SOK), (-23.2, -20.5, -12.3, SOK)):
        n = max(1, int((x1 - x0) / 2.2)); [A.box('demir', (x0 + (x1 - x0) * i / n, y + .72, z), (.07, 1.0, .07)) for i in range(n + 1)]; [A.box('demir', ((x0 + x1) / 2, y + q, z), (x1 - x0, .05, .05)) for q in (.5, .85, 1.2)]
    for i, x in enumerate(range(-54, 60, 12)): bank(A, x, 17.6, 0 if i % 2 else pi, .04); A.tube('demir', [(x + 5, .04, 13), (x + 5, 3.4, 13)], .06, 8); A.lathe('isik-sari', [(0, 3.4), (.16, 3.5), (.2, 3.75), (.1, 3.9), (0, 3.95)], (x + 5, 0, 13), 10)
    levha(A, -12.5, 15, .2, .04, 'YALIBOYU EVLERİ|Yeşilırmak kıyısı'); kopru(A); serit(U, 'su', lambda x: (x, 0), 420, -420, 90, 23.6, -2.5); A.box('su', (0, -2.55, 0), (124, .1, 23.6)) if False else None
    # Yalıboyu: nehre taşan evler
    REN = ['siva', boya('#f0e7d3'), boya('#e9d9b8'), 'siva', boya('#dfe5df'), boya('#efe0cf')]; x = -20; k = 0
    def yali(x, w, k): d = 9.0; c = [[(-w * .42, w * .42, .9)], [(-w * .45, -w * .05, .8), (w * .05, w * .45, .8)], [(-w * .28, w * .28, 1.1)], [(-w * .46, w * .46, .7), (-w * .22, w * .22, 1.25, 2)]][k % 4]; konak(E, x, -12.35 - .1 - d / 2, pi, w, d, 3 if k % 4 == 3 else 2 + (k % 5 == 2), 2.75, SOK, 'moloz', REN[k % 6], [(-w * .3, w * .3, .7)] if k % 2 else (), c, ('ahsap', 'eski-ahsap')[k % 3 == 1], 40 + k, 5, 1.6 + .2 * (k % 3), .75, True, k % 4 == 1, kapix=(-1.3, 0, 1.4)[k % 3])
    for lim, x, s in ((3.6, -20.4, 1), (62, 20.2, 1), (-64, -31.2, -1)):
        while (x < lim - 5) if s > 0 else (x > lim + 5): w = min(r.uniform(7.2, 9.8), abs(lim - x) - .1); yali(x + s * w / 2, w, k); x += s * (w + r.choice((.06, .06, .5))); k += 1
    hazeran(E, I); levha(E, HX - 3.4, -23.3, pi, SOK, 'HAZERANLAR KONAĞI|Etnografya Müzesi')
    # sokağın kuzeyindeki evler ve gişe kapısı
    for i, x in enumerate(np.arange(23, 62, 9.4)): konak(E, float(x), -31.0, 0, 8.6, 7.4, 2 + (i == 2), 2.7, SOK, 'moloz', REN[(i + 2) % 6], [(-3.4, 3.4, .8)] if i % 2 else [(-3.6, 0, .8)], (), 'ahsap', 80 + i, 3, 1.6, .75, True, i % 2 == 0, sagir='n')
    for i, x in enumerate(np.arange(-41, -63, -9.6)): konak(E, float(x), -31.0, 0, 8.6, 7.4, 2, 2.7, SOK, 'moloz', REN[(i + 4) % 6], [(-3.4, 3.4, .8)], (), 'ahsap', 90 + i, 3, 1.6, .75, True, i % 2 == 0, sagir='n')
    for s in (-1, 1): A.box('kesme', (-27 + s * 2.2, SOK + 1.5, -27), (.8, 3.2, .8)); A.box('kesme', (-27 + s * 2.2, SOK + 3.2, -27), (1.0, .2, 1.0))
    A.box('ahsap', (-27, SOK + 3.0, -27), (4.0, .5, .2)); A.face('yazi:KRAL KAYA MEZARLARI', [(-28.7, SOK + 2.78, -26.88), (-25.3, SOK + 2.78, -26.88), (-25.3, SOK + 3.22, -26.88), (-28.7, SOK + 3.22, -26.88)], [(0, .3), (1, .3), (1, .7), (0, .7)], toward=V(-27, 3, 99))
    # patika: taş döşeli, alçak korkuluklu
    yolser(T, z1, PE, 2.5, 'doseme', .06, 3, lambda i: float(PY[i])); N = lambda i: (lambda d: np.array([-d[1], d[0]]) / np.hypot(*d))(PE[min(len(PE) - 1, i + 1)] - PE[max(0, i - 1)])
    for i in range(6, len(PE) - 9, 1): p = PE[i]; n = N(i); n = n * (1 if n[1] > 0 else -1); q = PE[i + 1]; m = N(i + 1); m = m * (1 if m[1] > 0 else -1); a, b = p + n * 1.45, q + m * 1.45; (not 44 <= i <= 53) and parapet(T, tuple(a), tuple(b), float(PY[i]) - .25, float(PY[i + 1]) - .25, .4, 1.2)
    for i in range(10, len(PE) - 8): p = (PE[i] + PE[i + 1]) / 2; d = PE[i + 1] - PE[i]; [T.push(yercer(*(PE[i] + d * u), math.atan2(d[0], d[1]), float(PY[i] + (PY[i + 1] - PY[i]) * u))) or (T.box('kesme', (0, .04, 0), (2.4, .16, .3)), T.pop()) for u in (.25, .75)]
    # teras ve kaya cephesi
    yatay(T, KT, [(-31, -64), (38, -64), (38, -54.2), (-31, -54.2)], YT + .03) if False else None; parapet(T, (-22.5, -53.0), (7, -52.6), YT - .15, YT - .15, .45, 1.6); parapet(T, (20, -52.6), (38, -53.0), YT - .15, YT - .15, .45, 1.6); [parapet(T, a, b, YT - .15, YT - .15, .45, 2.5) for a, b in (((38, -53), (39.5, -62.5)), ((-31.5, -62), (-29, -54.5)))]
    Q = [(x, ZK - 1.2 * math.sin(x * .05) * (abs(x) > 42)) for x in np.arange(-150, 8.1, 2.)] + [(8.02, -54.6), (18, -54.6), (18.02, ZK)] + [(x, ZK) for x in np.arange(20, 151, 2.)]; dl = [(yercer(x, ZK, 0, YT), w + 2 * GAL, h + 1.5) for x, w, h, _ in MZ] + [(yercer(8.0, -58.3, -pi / 2, YT), 2.0, 2.4), (yercer(18.0, -58.3, pi / 2, YT), 2.0, 2.4)]
    yar(T, 'kayalik', Q, YT, lambda s: 33 + 6 * float(fgur(s * .03, 0, 0, 4)) - 9 * float(yumusak((abs(s - 158) - 70) / 60)), 7, 1.5, .1, dl, 1.35, 16, .4, .7)
    for x, w, h, t in MZ: T.push(yercer(x, ZK, 0, YT)); mezar(T, w, h, t, 0. if t == 'ucgen' else 1.3 if t == 'kemer' else None); T.pop()
    for x, yw in ((8.0, -pi / 2), (18.0, pi / 2)): T.push(yercer(x, -58.3, yw, YT + .04)); o = dict(x0=-.8, x1=.8, y0=0, y1=1.4, b='kemer'); duvar(T, 'kayalik', 2.0, -.6, 2.4, [o], x0=-1.0, z=.02); soge(T, 'kayalik', o, 5.06); T.face(KT, [(-.8, 0, .2), (.8, 0, .2), (.8, 0, -5.06), (-.8, 0, -5.06)], toward=V(0, 99, 0)); T.pop()
    levha(T, -18, -56.4, .3, YT, 'PONTUS KRAL|KAYA MEZARLARI'); levha(T, 23.4, -56.2, -.2, YT, 'BÜYÜK MEZAR'); bank(T, 3.5, -54.4, 0, YT); bank(T, 34, -55, 0, YT)
    for i in range(60): x = r.uniform(-60, 60); z = r.uniform(-61, -33); q = r.choice((.4, .6, .9, 1.3)); (float(_patika(np.array(x), np.array(z))[0]) > 3 and not (z < -51.5 and -33 < x < 41)) and kayac(T, 'kayalik', x, z1(x, z) + q * .2, z, q, None, i, 9)
    # Harşena Kalesi: sırt boyunca surlar ve burçlar
    KS = [(x, -150 - 18 * math.sin(x * .02)) for x in range(-120, 121, 12)]
    for a, b in zip(KS, KS[1:]): M, L = cerceve(a, b); ya, yb = z1(*a), z1(*b); [(U.push(M @ (tr(0, 0, 0) if s > 0 else tr(L, 0, -1.4) @ ry(pi))), duvar(U, 'moloz', L, min(ya, yb) - 6, (lambda x, s=s: (ya + (yb - ya) * (x if s > 0 else L - x) / L) + 5), [], adim=3), U.pop()) for s in (-1, 1)]; [U.box('moloz', ((i + .5) * L / 7, ya + (yb - ya) * (i + .5) / 7 + 5.4, -.4), (L / 13, 1.2, .8)) for i in range(7)]
    for i, (x, z) in enumerate(KS[::3]): U.lathe('moloz', [(3.6, -8), (3.3, 8 + i % 3), (3.6, 8.2 + i % 3), (3.6, 9.4 + i % 3), (3.0, 9.4 + i % 3), (3.0, 8.6 + i % 3), (0, 8.6 + i % 3)], (x, z1(x, z), z), 16)
    # karşı yaka ve arkadaki kent
    k = 0
    for z in (44, 60, 78, 98):
        x = -150
        while x < 150: w = r.uniform(10, 16); evuzak(U, x, z + r.uniform(-2, 2), pi, w, 10, r.choice((2, 3, 3, 4)), 2.9, z1(x, z), tohum=k); x += w + r.uniform(1, 5); k += 1
    for s in (-1, 1):
        x = 70
        while x < 260: w = r.uniform(8, 11); evuzak(U, s * x, -17, pi, w, 9, r.choice((2, 2, 3)), 2.8, SOK, tohum=k); evuzak(U, s * x, 24 + 20, pi, w, 9, 3, 2.8, 0, tohum=k + 1) if False else None; x += w + .4; k += 1
    return {'kiyi': A, 'evler': E, 'mezar': T, 'ic': I, 'uzak-kent': U}
def serp(r):
    L = [(13, x, 14.2, r.uniform(7, 9.5), 1) for x in (-46, -34, 22, 41, 56)] + [(11, x, 20.5, r.uniform(7, 10), 1) for x in range(-58, 60, 13)] + [(14, x, -34.5, r.uniform(5, 7.5), .95) for x in (-18, -14, 18, 24)]
    for _ in range(420):
        x, z = r.uniform(-150, 150), r.uniform(-62, -33)
        if float(_patika(np.array(x), np.array(z))[0]) < 3.4 or (z < -50 and -36 < x < 44): continue
        L.append((r.choice((7, 15, 15, 5, 14, 10)), x, z, r.uniform(1.4, 4.6), r.uniform(.8, 1)))
    for _ in range(700): a = r.uniform(-900, 900); z = r.uniform(-700, -75); L.append((r.choice((10, 15, 7, 5)), a, z, r.uniform(3, 8), r.uniform(.8, 1)))
    for _ in range(500): a = r.uniform(-700, 700); z = r.uniform(105, 600); L.append((r.choice((4, 5, 11, 12, 8)), a, z, r.uniform(6, 11), r.uniform(.8, 1)))
    for _ in range(1500):
        x, z = r.uniform(-62, 62), r.uniform(-61, -32)
        if float(_patika(np.array(x), np.array(z))[0]) < 1.7 or (z < -57 and -32 < x < 40): continue
        L.append((r.choice(('ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.25, .55), r.uniform(.85, 1.05)))
    return L
DURAK = [('yaliboyu', -8, .04, 15), ('kopru', -26, 1.6, 2), ('hazeranlar', HX, SOK, -16.5), ('harsena', 14, 11.3, -44.3), ('pontus', -18, YT, -57), ('galeri', -12, YT, ZK - DER - .8 - .65), ('oda', -.5, YT, ZK - 1.9), ('tunel', 13, YT, -58.3), ('buyuk', 27, YT, -56.5)]
