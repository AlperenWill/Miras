"""Gümüşler Manastırı: kaya içine oyulmuş 15 × 15 m, 14 m derin açık avlu; kuzeyde dört destekli kilise, batıda depo ve yer altı şehri, doğuda keşiş odaları.
Avlu ölçüsü ve odaların yönü: Anadolu Ajansı, 7.8.2024. Oda ölçüleri tahmini. Kuzey = -z."""
from yer_kit import *
A_, HY, ZG = 7.5, 14.0, 25.0; BAS = (3.5, 0, 41, .12); SINIR = [(-24, -27), (24, -27), (24, 26), (30, 50), (-30, 50), (-24, 26)]
ISIK = {'avlu': (2304, 40), 'kilise': (2048, 40), 'oda': (2048, 40)}; GUNES = ((.42, .8, .42), 3.0, (1, .93, .82)); YASAK = {'koyu'}; ADIM = .18; TAVAN = 200; W_ = (1, .95, .88)
KZ = -A_ - 1.0 - 3.2 - .8 - 3.75
LAMBA = [(0, 2.6, KZ, 95, W_, .25), (0, 2.6, -10.1, 55, W_, .2), (0, 2.4, KZ - 2.9, 26, W_, .2)] + [(sx * 2.75, 1.7, KZ + sz * 2.75, 16, W_, .2) for sx in (-1, 1) for sz in (-1, 1)] + [(0, 2.6, 21.5, 26, W_, .2), (0, 2.6, 16, 40, W_, .2), (0, 2.6, 10.5, 26, W_, .2), (-12, 2.4, -2.4, 60, W_, .2), (-11.5, 2.2, 3.4, 55, W_, .2), (-17.2, 1.5, -4.6, 26, W_, .2), (-17.6, -.85, -12.0, 60, W_, .2), (12.2, 2.4, -3.4, 60, W_, .2), (12.2, 2.4, 3.6, 50, W_, .2), (18.2, 2.2, -3.4, 40, W_, .2)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = z - (ZG - 3.2 + 3 * np.sin(x * .06)); t = HY + 2.5 * fgur(x * .05, z * .05, 0, 3) + .03 * np.maximum(0, -z) + .8 * fgur(x * .2, z * .2, 0, 5); k = yumusak(-d / 2.5) * yumusak((95 - np.abs(x)) / 45) * yumusak((110 + z) / 50)
    uz = np.hypot(x, z); o = .5 * fgur(x * .05, z * .05, 0, 8) * yumusak((z - 30) / 12) - .012 * np.maximum(0, z - 30) + 7 * yumusak((uz - 90) / 200) * (1 + fgur(x * .01, z * .01, 0, 6)) + 160 * yumusak((uz - 600) / 1400) * (.6 + .7 * fgur(x * .0014, z * .0014, 0, 2)); return o * (1 - k) + np.maximum(o, t) * k
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: (np.maximum(np.abs(x), np.abs(z)) < A_ + 1.6) | ((np.abs(x) < 3.2) & (z > 17) & (z < ZG + .4) & (zemin(x, z) > .03))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .03, z * .03, 0, 1); g = karis(linr('#6b7a3c'), linr('#93904f'), n); g = karis(g, linr('#b9a583'), yumusak((y - 5) / 5) * .85); g = karis(g, linr('#c2ab84'), yumusak((.87 - ny) / .2) * .9); yol = np.abs(x - 3.2 * np.sin((z - ZG) * .09) * yumusak((z - ZG) / 10)); return karis(g, linr('#ab9878'), yumusak((2.1 + .5 * n - yol) / .9) * (z > ZG - 3) * (y < 4))
ARAZI = dict(cx=0, cz=10, yari=75, R=2200, n=220, mal='cim', isik=80)
YU = {'n': cerceve((-A_, -A_), (A_, -A_))[0], 'e': cerceve((A_, -A_), (A_, A_))[0], 's': cerceve((A_, A_), (-A_, A_))[0], 'w': cerceve((-A_, A_), (-A_, -A_))[0]}
def girinti(B, x, w, L, h, x0=None, d=1.0, dw=1.1, dh=2.05, ek={}, tav='tuf-oda'):
    """Avlu duvarının yerelinde (x sağa, z içe -) kapılı kaya odası; x0: odanın sol kenarı"""
    x0 = x - w / 2 if x0 is None else x0; o = dict(x0=x - dw / 2, x1=x + dw / 2, y0=0, y1=dh - dw / 2, b='kemer'); soge(B, 'tuf-oda', o, d); oda(B, x0, x0 + w, -d - L, -d, 0, h, 'tuf-oda', 'tuf-oda', tav, {'s': [dict(o, x0=x0 + w - o['x1'], x1=x0 + w - o['x0'])], **ek}); B.face('tuf-oda', [(o['x0'], .003, 0), (o['x1'], .003, 0), (o['x1'], .003, -d), (o['x0'], .003, -d)], toward=V(0, 99, 0)); return o
def nis_(B, x, y, w, h, d=.35, z=0): o = dict(x0=x - w / 2, x1=x + w / 2, y0=y, y1=y + h, b='kemer'); return o
def model():
    A, K, O = Builder(), Builder(), Builder(); F = {'n': 7.5, 's': 7.5, 'w': 5.1, 'e': 4.1}; r = random.Random(3)
    tep = lambda f: (lambda x: HY + .6 + .5 * float(fgur(x * .35, 0, 0, f)))
    pen = {'n': [(2.4, 4.6), (12.6, 4.6), (4.9, 7.6), (10.1, 7.6)], 'e': [(8.6, 5.2), (11.2, 5.2), (12.6, 8.2), (2.6, 6.0)], 'w': [(2.2, 5.4), (8.4, 5.4), (12.4, 5.4), (10.2, 8.4)], 's': [(3.0, 5.0), (12, 5.0), (7.5, 6.4)]}; kap = {'n': [(7.5, 1.5, 2.5)], 'e': [(4.1, 1.1, 2.05), (11.1, 1.1, 2.05)], 'w': [(10, 1.1, 2.05), (4.0, 1.1, 2.05)], 's': [(7.5, 2.2, 3.1)]}
    for j, k in enumerate('nesw'):
        A.push(YU[k]); P = [dict(x0=x - .42, x1=x + .42, y0=y, y1=y + 1.0, b='kemer') for x, y in pen[k]]; D = [dict(x0=x - w / 2, x1=x + w / 2, y0=0, y1=h - w / 2, b='kemer') for x, w, h in kap[k]]; duvar(A, 'tuf', 2 * A_, 0, tep(j), D + P, adim=1.2); [(soge(A, 'tuf-oda', q, .8), A.box('koyu', ((q['x0'] + q['x1']) / 2, q['y0'] + .8, -.82), (1.3, 2, .02))) for q in P]
        n = 5; [(kemer(A, 'tuf', 15 * i / n + .25, 15 * (i + 1) / n - .25, 9.6 + .4 * (i % 2), 12.0, .3, b='kemer', et=.24)) for i in range(n)]; [A.box('tuf', (15 * i / n, 6.4, .14), (.42, 11.6, .28)) for i in range(1, n) if all(abs(15 * i / n - x) > w / 2 + .3 for x, w, _ in kap[k])]; A.box('tuf', (7.5, 3.75, .1), (15, .22, .22)); A.box('tuf', (7.5, 9.35, .1), (15, .2, .26))
        [A.face('tuf', [(x, tep(j)(x), 0), (x + 1, tep(j)(x + 1), 0), (x + 1 + (.27 * (x + 1 - 7.5)), HY + .9, -2.2), (x + .27 * (x - 7.5), HY + .9, -2.2)], toward=V(7.5, 999, -1), smooth=True) for x in range(15)]; A.pop()
    yatay(A, 'tuf-oda', [(-A_, -A_), (A_, -A_), (A_, A_), (-A_, A_)], 0)
    for x, z, w, d in ((-4.6, -4.4, .8, 1.9), (-3.2, -4.4, .8, 1.9), (-1.9, -4.9, .7, 1.3), (4.4, -4.6, .8, 1.9), (5.6, -4.6, .7, 1.7), (-5.2, 4.8, 1.9, .8), (4.8, 4.9, 1.9, .8)): [A.box('tuf', (x + sx * (w / 2 + .06), .06, z), (.12, .14, d + .24)) for sx in (-1, 1)]; [A.box('tuf', (x, .06, z + sz * (d / 2 + .06)), (w, .14, .12)) for sz in (-1, 1)]; A.box('koyu', (x, .02, z), (w, .03, d))
    [kup(A, x, z, 0, h, h * .42) for x, z, h in ((-6.6, 1.2, 1.1), (-6.5, 2.4, .8), (6.6, .4, 1.0), (-6.7, .2, .7))]; bank(A, 5.8, 1.9, -pi / 2, 0)
    # giriş geçidi (güney) ve dış kaya yüzü
    MG = yercer(0, ZG, 0, 0); L = ZG + .6 - A_; A.push(yercer(0, ZG + .6)); kayagiris(A, .8, w=2.2, h=3.1, W=6.4, H=5.4, D=2.2, sus=True); A.pop(); o = dict(x0=1.6 - 1.1, x1=1.6 + 1.1, y0=0, y1=2.0, b='kemer')
    A.push(tr(0, 0, ZG - .2)); oda(A, -1.6, 1.6, -(ZG - .2 - A_ - .8), 0, 0, 3.4, 'tuf-oda', 'tuf-oda', 'tuf-oda', {'s': [o], 'n': [o]}); A.pop(); A.push(YU['s']); q = dict(x0=6.4, x1=8.6, y0=0, y1=2.0, b='kemer'); soge(A, 'tuf-oda', q, .8); A.face('tuf-oda', [(6.4, .003, 0), (8.6, .003, 0), (8.6, .003, -.8), (6.4, .003, -.8)], toward=V(0, 99, 0)); A.pop()
    levha(A, 5.6, ZG + 5, .1, z1(5.6, ZG + 5), 'GÜMÜŞLER|MANASTIRI'); yar(A, 'tuf', [(x, ZG + 3 * math.sin(x * .06) * yumusak((abs(x) - 5) / 8)) for x in np.arange(-72, 73, 3.)], -.6, lambda s: 13.4 + 1.6 * float(fgur(s * .05, 0, 0, 2)), 4, amp=1.3, egim=.16, delik=[(MG, 6.0, 5.1)], tepe=8)
    # kuzey: narteks + kilise
    K.push(YU['n']); q = girinti(K, 7.5, 6.4, 3.2, 3.3, dw=1.5, dh=2.5, ek={'n': [dict(x0=3.2 - .55, x1=3.2 + .55, y0=0, y1=1.4, b='kemer')], 'w': [nis_(K, 1.6, .5, 1.6, .8)], 'e': [nis_(K, 1.6, .5, 1.6, .8)]}); K.pop(); K.push(tr(0, 0, KZ)); E = kilise4(K); K.push(tr(-.55, 0, E)); soge(K, 'tuf-oda', dict(x0=0, x1=1.1, y0=0, y1=1.4, b='kemer'), -.85); K.pop(); K.face('tuf-oda', [(-.55, .003, E), (.55, .003, E), (.55, .003, E + .85), (-.55, .003, E + .85)], toward=V(0, 99, 0)); K.pop()
    for s in (-1, 1): K.push(cerceve((s * 3.2, -8.5 if s < 0 else -11.7), (s * 3.2, -11.7 if s < 0 else -8.5))[0]); q = nis_(K, 1.6, .5, 1.6, .8); soge(K, 'fresk-aziz', q, .5); K.face('fresk-aziz', [(q['x0'], .5, -.5)] + [(x, ust(q, x), -.5) for x in kenar(q)] + [(q['x1'], .5, -.5)], toward=V(0, 0, 99)); K.pop()
    # batı: küplü depo + yer altı şehrine inen merdiven
    O.push(YU['w']); girinti(O, 10, 7, 7, 2.9, x0=6.6, ek={'n': [dict(x0=2.2, x1=3.3, y0=0, y1=1.5, b='kemer')]}); girinti(O, 4.0, 5, 6, 2.8, x0=1.4, ek={}); O.pop()
    [kup(O, x, z, 0, h, h * .4) for x, z, h in ((-9.4, -5.6, 1.3), (-10.6, -5.7, 1.1), (-11.8, -5.6, 1.4), (-13.0, -5.7, 1.0), (-14.2, -5.5, 1.3), (-9.3, .1, 1.0), (-10.5, .0, 1.2), (-13.6, .1, .9))]; O.box('tuf-oda', (-11.6, .25, -5.55), (6.4, .5, 1.2))
    # mutfak: tandır, raf
    O.lathe('seramik', [(.55, 0), (.6, .5), (.42, .55), (.36, .1), (0, .1)], (-12.4, 0, 3.4), 18); O.box('tuf-oda', (-14.3, .4, 4.6), (.8, .8, 2.4)); [kup(O, -14.3, 3.8 + i * .5, .8, .3 + .1 * (i % 2), .14) for i in range(4)]; [O.box('tuf-oda', (-11.6, 1.4, 5.78), (3.2, .08, .5))]; [kup(O, -12.8 + i * .5, 5.75, 1.44, .26 + .06 * (i % 3), .12) for i in range(6)]
    # yer altı: depo arka duvarından batıya kısa geçit, kuzeye inen merdiven, iki alçak oda, değirmen taşı kapı
    xk = -A_ - 1 - 7; zk = 7.5 - 6.6 - 2.75   # geçidin orta z'si (YU['w'] yerelinde x = 6.6 + 2.75)
    x2 = xk - 1.0; h0 = 2.05; o = dict(x0=0, x1=1.1, y0=0, y1=1.5, b='kemer'); O.push(cerceve((xk, zk + .55), (xk, zk - .55))[0]); soge(O, 'tuf-oda', o, 1.0); O.face('tuf-oda', [(0, .003, 0), (1.1, .003, 0), (1.1, .003, -1), (0, .003, -1)], toward=V(0, 99, 0)); O.pop()
    # merdiven kovası: x2-1.4 .. x2, z zk+.7 .. zk-6.6
    X0, X1, Z1_, Z0_ = x2 - 1.4, x2, zk + .7, zk - 6.2; D_ = -2.45; oda(O, X0, X1, Z0_, Z1_, D_, h0 + .1, 'tuf-oda', None, 'tuf-oda', {'e': [dict(x0=(zk - .55) - Z0_, x1=(zk + .55) - Z0_, y0=0, y1=1.5, b='kemer')], 'n': [dict(x0=.15, x1=1.25, y0=D_, y1=D_ + 1.4, b='kemer')]}); yatay(O, 'tuf-oda', [(X0, zk - .7), (X1, zk - .7), (X1, Z1_), (X0, Z1_)], 0); n = 14
    for i in range(n): zz = zk - .7 - i * .32; O.box('tuf-oda', ((X0 + X1) / 2, D_ / n * (i + 1) - .4, zz - .16), (1.4, .8, .325))
    yatay(O, 'tuf-oda', [(X0, Z0_), (X1, Z0_), (X1, zk - .7 - n * .32), (X0, zk - .7 - n * .32)], D_ + .002)
    O.push(tr(0, D_, 0)); oda(O, X0 - 2.4, X1 + 1.6, Z0_ - .9 - 6, Z0_ - .9, 0, 2.05, 'tuf-oda', 'tuf-oda', 'tuf-oda', {'s': [dict(x0=X1 + 1.6 - (X0 + 1.25), x1=X1 + 1.6 - (X0 + .15), y0=0, y1=1.4, b='kemer')], 'w': [nis_(O, 2, .5, 1.0, .5), nis_(O, 4, .5, 1.0, .5)]}); O.push(tr(X0 + .15, 0, Z0_)); soge(O, 'tuf-oda', dict(x0=0, x1=1.1, y0=0, y1=1.4, b='kemer'), .9); O.pop(); O.face('tuf-oda', [(X0 + .15, .003, Z0_), (X0 + 1.25, .003, Z0_), (X0 + 1.25, .003, Z0_ - .9), (X0 + .15, .003, Z0_ - .9)], toward=V(0, 99, 0))
    for zz in (2, 4): O.push(cerceve((X0 - 2.4, Z0_ - .9), (X0 - 2.4, Z0_ - 6.9))[0]); q = nis_(O, zz, .5, 1.0, .5); soge(O, 'tuf-oda', q, .45); O.box('koyu', (zz, 1.0, -.47), (1.1, 1.2, .02)); O.pop()
    O.lathe('bazalt', [(0, 0), (.72, 0), (.75, .05), (.75, .27), (.72, .32), (0, .32)], (X0 + 1.25 + .85, .75, Z0_ - 1.45), 28, (pi / 2, 0, 0)); [kup(O, X0 - 1.9 + i * .7, Z0_ - 6.4, 0, .7 + .15 * (i % 2), .3) for i in range(6)]; O.pop()
    # doğu: keşiş odaları
    O.push(YU['e']); girinti(O, 4.1, 5.6, 6.4, 2.9, x0=1.2, ek={'n': [dict(x0=2.2, x1=3.3, y0=0, y1=1.5, b='kemer')]}); girinti(O, 11.1, 5.2, 6, 2.7, x0=8.4); O.pop(); xe = A_ + 1 + 6.4; ze = -A_ + 1.2 + 2.75; O.push(cerceve((xe, ze - .55), (xe, ze + .55))[0]); soge(O, 'tuf-oda', o, .8); O.face('tuf-oda', [(0, .003, 0), (1.1, .003, 0), (1.1, .003, -.8), (0, .003, -.8)], toward=V(0, 99, 0)); O.pop(); oda(O, xe + .8, xe + 4.6, ze - 1.9, ze + 1.9, 0, 2.5, 'tuf-oda', 'tuf-oda', 'tuf-oda', {'w': [dict(x0=1.9 - .55, x1=1.9 + .55, y0=0, y1=1.5, b='kemer')]})
    O.box('tuf-oda', (xe + 3.9, .25, ze), (1.3, .5, 2.6)); O.box('kilim', (xe + 3.9, .53, ze), (1.2, .06, 2.4)); O.box('tuf-oda', (12.2, .36, -3.4), (3.6, .72, .8)); [O.box('tuf-oda', (12.2, .2, -3.4 + s * .85), (3.6, .4, .4)) for s in (-1, 1)]; [O.lathe('seramik', [(.1, 0), (.17, .07), (.15, .07), (.08, .02), (0, .02)], (10.9 + i * .6, .72, -3.4 + (i % 2 - .5) * .35), 12) for i in range(5)]; O.box('tuf-oda', (13.9, .25, 5.6), (1.1, .5, 1.9)); O.box('kilim', (13.9, .53, 5.6), (1.0, .06, 1.8)); O.box('tuf-oda', (10.6, .25, 5.9), (2.4, .5, .9)); O.box('kilim', (10.6, .53, 5.9), (2.3, .06, .8))
    U = Builder(); f = lambda q: (lambda x, z: None if (abs(x) < 16 and z < 70) or z < 34 else (x, z))(q.uniform(-150, 150), q.uniform(38, 230)); kent(U, 90, 7, f, zemin, (1, 3), .55); return {'avlu': A, 'kilise': K, 'oda': O, 'uzak-koy': U}
def serp(r):
    L = []
    for _ in range(260):
        x, z = r.uniform(-170, 170), r.uniform(32, 230)
        if abs(x) < 7 and z < 62: continue
        t = r.choice((11, 11, 12, 4, 8, 9, 7)); L.append((t, x, z, r.uniform(10, 15) if t in (8, 9) else r.uniform(4, 7.5) if t != 7 else r.uniform(1.4, 2.6), r.uniform(.8, 1.05)))
    for _ in range(420):
        x, z = r.uniform(-90, 90), r.uniform(-100, 21)
        if max(abs(x), abs(z)) < 10.5: continue
        L.append((r.choice((15, 7, 15)), x, z, r.uniform(.7, 1.9), r.uniform(.75, 1.0)))
    for _ in range(2600):
        x, z = r.uniform(-38, 38), r.uniform(ZG + 1.5, 62)
        if abs(x - 3.2 * sin((z - ZG) * .09)) < 2.2: continue
        L.append((r.choice(('ot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.78, 1.05)))
    return L
DURAK = [('giris', 0, 0, 33), ('avlu', 0, 0, 1), ('narteks', 0, 0, -10.1), ('kilise', 0, 0, KZ), ('depo', -12, 0, -2.4), ('yeralti', -17.5, -2.45, -12.6), ('mutfak', -11, 0, 2.6), ('kesis', 12.2, 0, -1.6)]
