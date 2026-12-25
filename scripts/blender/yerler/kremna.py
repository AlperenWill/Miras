"""Kremna (Burdur, Bucak): kuşatma tepesi, batı suru ve kapısı, sütunlu cadde, kemerli geçit, fal taşlı forum, bazilika, heykelli Q yapısı (kütüphane-hamam) ve uçurum.
Kaynak: docs/YENILEME-AKDENIZ.md. Q yapısının iki salonunun ölçüsü (19,25 x 29,05 m ve 9,20 x 17,40 m) kazı yayınından alındı; öteki yapıların ölçüsü ve aralıkları temsilîdir. Kuşatma tepesi gerçekte surdan daha uzaktadır, yaklaştırıldı. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su'}; TS = boya('#c9c2b4', 'kesme'); TK = boya('#b0a99b', 'kesme'); OT = boya('#d6cebf', 'kirectasi'); M1 = boya('#dcd6ca', 'mermer'); MO = boya('#c2b7a3', 'moloz'); KY = boya('#a8a294', 'kaya')
WX = -66; SINIR = [(-124, -34), (-70, -46), (-20, -50), (20, -52), (62, -52), (84, -30), (88, 0), (84, 34), (60, 62), (10, 68), (-20, 60), (-64, 46), (-124, 32)]
YOL = [([(-120, 12), (-92, 11), (-66, 4), (-50, 0)], 3.6), ([(-52, 0), (-14, 0)], 6), ([(-104, 10), (-104, -6), (-98, -17), (-82, -18)], 2.8), ([(46, 4), (62, 4), (80, 2)], 3), ([(26, 24), (41, 30), (44, 46)], 3)]; EG, yk_ = yolag(YOL)
ISIK = {'sur': (4096, 28), 'forum': (4096, 28), 'kutuphane': (4096, 30)}; GUNES = ((-.55, .6, .5), 3.1, (1, .95, .85)); LAMBA = []; TAVAN = 300; Q0, Q1, QZ0, QZ1 = 20.0, 39.25, 32.0, 61.05
def tepe_(x, z):
    r = np.maximum(np.hypot((x + 2) / 1.08, z * 1.32) - 78, 0) * (x > -20) + np.maximum(np.abs(z) - 58, 0) * (x <= -20); return -np.where(r < 14, r * .16, 2.2 + 118 * yumusak((r - 14) / 46) + (r - 14) * .22)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = np.maximum(tepe_(x, z), -330); g = .55 * fgur(x * .05, z * .05, 0, 1) + .2 * fgur(x * .2, z * .2, 0, 2)
    bati = -2.4 * yumusak((WX + 1.4 - x) / 5) - .035 * np.maximum(WX - 30 - x, 0); h = h + bati
    d = np.minimum(yumusak((yk_(x, z) + .5) / 4), np.clip(np.maximum(np.abs(x - 21) - 26, np.maximum(-z - 42, z - 24)) / 6, 0, 1)); d = d * np.clip(np.maximum(np.abs(x - 24) - 18, np.abs(z - 46.5) - 17) / 5, 0, 1) * np.clip((np.abs(x - WX) - 1) / 5, 0, 1); h = h + g * d
    # kuşatma tepesi: batıdan rampa, sura doğru yüksek burun
    u = np.clip((x + 104) / 24, 0, 1); en = np.abs(z + 18); t = 5.2 * yumusak(u) * yumusak((11.5 - en) / 8.5) * yumusak((-74.2 - x) / 4.5); h = h + t
    # kütüphanenin arkasındaki kayalık tepe
    h = h + 8.5 * yumusak((17 - np.hypot((x + 8) * .9, (z - 45) * 1.05)) / 13); r = np.hypot(x, z)
    return h + yumusak((r - 1100) / 1500) * 780 * (.5 + 1.0 * fgur(x * .0012, z * .0012, 0, 7)) + 22 * yumusak((r - 260) / 300) * fgur(x * .006, z * .006, 0, 3)
z1 = sf(zemin); BAS = (-112, z1(-112, 12), 12, -pi / 2); renk = akrenk(yk_, None, .5, ot=('#6f7d45', '#a89a62'), uz=('#647648', 240, 420), kayak=(.86, .1)); ARAZI = dict(cx=-14, cz=4, yari=125, R=3000, n=360, mal='cim', isik=125)
F = [((0, 0, 0), (0, .8, 0), .2, .17), ((0, .8, 0), (0, 1.28, .02), .18, .23), ((0, 1.47, .02), (0, 1.62, .03), .11, .12), ((.24, 1.22, 0), (.35, .8, .05), .08, .06), ((-.24, 1.22, 0), (-.36, .85, .16), .08, .06), ((-.36, .85, .16), (-.3, 1.0, .4), .06, .05), ((.05, 0, .08), (.1, .75, .1), .14, .1), ((-.12, .1, .05), (.2, 1.2, .1), .1, .08)]
k_ = lambda c, w, h, **q: dict(x0=c - w / 2, x1=c + w / 2, y0=q.pop('y0', 0), y1=h, **q)
def yd(B, a, b, h, t, O=(), mat=None, y=0, s=1, am=.8, ic=None):
    M, L = cerceve(a, b, y); B.push(M); g = yikik(h, am, .45, s); f = lambda x: max(.4, g(x), max([ust(q, (q['x0'] + q['x1']) / 2) + .6 for q in O if q['x0'] - .5 < x < q['x1'] + .5], default=0)); nisduv(B, mat or TS, L, -.7, f, t, list(O), ic or mat or TS, TK, MO, adim=1.2); B.pop()
def sur_():
    B = Builder(); r = random.Random(4)
    for (a, b, h, s) in ((-50, -30.5, 5.6, 1), (-25.5, -1.8, 4.4, 2), (5.8, 24.5, 5.8, 3), (29.5, 50, 5.0, 4)): surd(B, z1, (WX, a), (WX, b), 2.0, h, (), False, s, TS, MO, 3, .7)
    for z, h, s in ((-28, 7.6, 1), (27, 8.4, 2)): burcd(B, z1, WX - .6, z, 3.4, h, 'kare', 0, TS, MO, 6, False, s, y=0)
    for z in (-2.6, 6.6): B.box(TS, (WX + 1.0, 1.4, z), (3.4, 6.4, 1.9)); B.box(OT, (WX + 1.0, 4.75, z), (3.7, .35, 2.2))
    # kuşatmanın izleri: devrilmiş sur taşları, taş gülleler
    for i in range(46): z = r.gauss(-14, 7); x = WX + r.choice((-1, 1)) * r.uniform(2.6, 7.5); yk_(np.array(x), np.array(z)) > .6 and (B.push(tr(x, z1(x, z) + .22, z) @ ry(r.uniform(0, 3)) @ rx(r.uniform(-.25, .25))), B.box(r.choice((TS, OT, TK)), (0, 0, 0), (r.uniform(.6, 1.3), r.uniform(.45, .8), r.uniform(.5, .9))), B.pop())
    for i in range(16): a, b = -79 + r.uniform(-4, 3), -14 + r.uniform(-9, 3); q = r.uniform(.17, .27); B.lathe(TK, [(0, -q)] + [(q * cos(t), q * math.sin(t)) for t in (-1, -.5, 0, .5, 1)] + [(0, q)], (a, z1(a, b) + q * .85, b), 12)
    levha(B, -100, -10.5, pi / 2 + pi, z1(-100, -10.5), 'KUŞATMA|TEPESİ'); levha(B, -108, 6.4, pi, z1(-108, 6.4), 'KREMNA'); bank(B, -90, 15.6, pi, z1(-90, 15.6))
    # sütunlu cadde
    yatay(B, DS, [(-52, -3.4), (-10.5, -3.4), (-10.5, 3.4), (-52, 3.4)], .03); [B.box(OT, (-31.2, .02 + .09 * j, s * (3.9 + .4 * j)), (41.4, .18 + .18 * j, .4)) for s in (-1, 1) for j in (0, 1)]
    for s in (-1, 1): yatay(B, OT, [(-52, s * 4.45), (-10.5, s * 4.45), (-10.5, s * 7.7), (-52, s * 7.7)], .23)
    cadde(B, z1, (-51, -4.9), (-11, -4.9), 2.9, 4.4, .28, 'kttsd.kdstbk.d', M1, tur='korint', y=.24); cadde(B, z1, (-11, 4.9), (-51, 4.9), 2.9, 4.4, .28, 'ttk.dskd.bttkd', M1, tur='korint', y=.24)
    for s in (-1, 1):
        for i, x in enumerate(np.arange(-51, -12, 5)): iritas(B, MO, (x, s * 7.9), (x, s * 12.2), r.uniform(.7, 1.9), .6, 10 + i, y=z1); iritas(B, MO, (x + .9, s * 7.9), (x + 3.1, s * 7.9), r.uniform(.6, 1.6), .6, 40 + i, y=z1); iritas(B, MO, (x, s * 12.4), (x + 5, s * 12.4), r.uniform(.6, 1.6), .6, 70 + i, y=z1)
    levha(B, -49, 3.0, 0, .03, 'SÜTUNLU|CADDE'); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if yk_(np.array(a), np.array(b)) > .9 and abs(b) > 13.4 else None)(q.uniform(-60, -14), q.uniform(-36, 34)), 60, 14, (OT, TS, M1), .42); return B
def forum_():
    B = Builder(); r = random.Random(8)
    # geçit: yivli silmeli kemer (caddenin sonunda)
    B.push(yercer(-8.6, 0, -pi / 2, 0)); [B.box(TS, (s * 3.0, 1.9, -.75), (2.1, 4.4, 1.5)) for s in (-1, 1)]; [B.box(OT, (s * 3.0, 4.0, -.75), (2.35, .3, 1.75)) for s in (-1, 1)]; B.push(tr(0, .15, 0)); kemer(B, OT, -1.95, 1.95, 0, 4.0, 1.5, 0, 'kemer', .75, ayak=False); B.pop()
    for a in np.linspace(.0, pi, 17)[:-1]: q = a + pi / 32; B.push(tr(2.32 * cos(q), 4.15 + 2.32 * math.sin(q), .05) @ rz(q)); B.box(M1, (0, 0, 0), (.42, .44, .12)); B.pop()
    B.box(TS, (0, 7.15, -.75), (3.6, .55, 1.4)); B.box(TS, (.5, 7.7, -.8), (2.0, .58, 1.1)); [kolon(B, M1, s * 3.0, .75, 0, 5.2 if s < 0 else 2.6, .3, 'korint', True, False, 16, kab=s < 0, kir=None if s < 0 else 2.6) for s in (-1, 1)]; [B.box(TS, (s * 5.6, h / 2, -.7), (1.1, h, 1.1)) for s, h in ((-1, 4.6), (1, 1.5))]; B.pop()
    # forum meydanı
    X0, X1, Z = -4, 44, 21; yatay(B, DS, [(X0, -Z), (X1, -Z), (X1, Z), (X0, Z)], .04); yatay(B, DS, [(-10.5, -2.2), (X0, -2.2), (X0, 2.2), (-10.5, 2.2)], .035)
    cadde(B, z1, (X0 + 1, 17), (X0 + 1, 3.4), 3.2, 4.4, .29, 'tts.k', M1, tur='dor', y=.05); cadde(B, z1, (X0 + 1, -3.4), (X0 + 1, -17), 3.2, 4.4, .29, 'k.sdk', M1, tur='dor', y=.05); cadde(B, z1, (X1 - 1, 17), (X0 + 4, 17), 3.4, 4.4, .29, 'kd.sttk.bd.kss', M1, tur='dor', y=.05); cadde(B, z1, (X1 - 1, -17), (X1 - 1, 0), 3.4, 4.4, .29, 'sk.dtt', M1, tur='dor', y=.05)
    for a, b, h, s in (((X0, Z + .6), (17, Z + .6), 2.2, 1), ((X0 - .6, 3.4), (X0 - .6, Z), 2.6, 2), ((X0 - .6, -Z), (X0 - .6, -3.4), 1.7, 3), ((X1 + .6, Z), (X1 + .6, 7.4), 1.8, 4), ((X1 + .6, .8), (X1 + .6, -Z), 2.4, 5)): iritas(B, TS, a, b, h, .8, s, y=z1)
    # fal taşı: dört yüzü yazılı dikme
    B.box(OT, (20, .2, 0), (2.4, .34, 2.4)); B.box(OT, (20, .5, 0), (1.6, .3, 1.6)); B.box(M1, (20, 1.55, 0), (.92, 1.8, .92)); B.box(OT, (20, 2.55, 0), (1.12, .2, 1.12))
    for q in range(4):
        B.push(tr(20, .8, 0) @ ry(q * pi / 2) @ tr(0, 0, .462)); [B.box('koyu', (-.34 + j * .076, .1 + i * .098, 0), (r.choice((.03, .04, .05)), .045, .006)) for i in range(15) for j in range(10) if r.random() > .14]; B.pop()
    for i, (x, z) in enumerate(((8, -12), (14, -12), (32, -12), (38, -12), (8, 11), (31, 12), (38, 11))): B.box(M1, (x, .62, z), (1.0, 1.16, 1.0)); B.box(OT, (x, 1.25, z), (1.2, .14, 1.2)); B.box(OT, (x, .12, z), (1.25, .2, 1.25)); i in (1, 5) and (B.push(yercer(x, z, 0 if z < 0 else pi, 1.32)), heykel(B, M1, F[:2] + F[3:5] + F[6:], .05), B.pop())
    # bazilika: forumun kuzeyinde, iki sıra ayak ve apsis
    bz, by = -40, .04; yatay(B, DS, [(X0, bz), (X1, bz), (X1, -Z - 1.4), (X0, -Z - 1.4)], by)
    yd(B, (X0, -Z - .5), (X1, -Z - .5), 3.2, .9, [k_(9, 2.0, 2.9), k_(24, 3.0, 2.9, b='kemer'), k_(39, 2.0, 2.9)], s=21, am=1.0); yd(B, (X1, bz), (X0, bz), 3.8, 1.0, [], s=22, am=1.2); yd(B, (X0, bz), (X0, -Z - 1.4), 2.4, 1.0, [], s=23); yd(B, (X1, -Z - 1.4), (X1, bz), 4.6, 1.0, [], s=24)
    for i, x in enumerate(np.arange(1, 43, 4.6)):
        for j, z in enumerate((-27, -34.8)): h = (4.2, 1.2, 2.4, 4.2, .8, 3.2, 1.6)[(i * 2 + j * 3) % 7]; B.box(TS, (x, h / 2 + .03, z), (.95, h, .95)); h > 4 and B.box(OT, (x, h + .14, z), (1.2, .28, 1.2))
    levha(B, 15.4, 3.4, 0, .04, 'FAL TAŞI'); levha(B, 14, -19.4, 0, .04, 'BAZİLİKA'); bank(B, 27, 15, pi, .04)
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if yk_(np.array(a), np.array(b)) > .9 and (b < -41.5 or a > 46.4 or b > 23) and not (Q0 - 12 < a < Q1 + 8 and b > 29) else None)(q.uniform(-10, 74), q.uniform(-50, 34)), 70, 24, (OT, TS, M1), .42)
    # uçurum kenarı: alçak sur ve seyir yeri
    for a, b, h, s in (((64, -42), (77, -26), 1.5, 61), ((79.5, -20), (82, -5), 1.0, 62), ((82, 9), (78, 26), 1.4, 63)): iritas(B, TS, a, b, h, 1.0, s, y=z1)
    levha(B, 77, 5.4, pi / 2, z1(77, 5.4), 'UÇURUM|AKSU VADİSİ'); bank(B, 74, -2.6, 0, z1(74, -2.6)); return B
def kutuphane_():
    B = Builder(); a, b, c, d = Q0, Q1, QZ0, QZ1; y = .04; r = random.Random(3); L = d - c
    yatay(B, OT, [(a, c), (b, c), (b, d), (a, d)], y); B.face('img:mozaik', [(a + 5, y + .012, c + 7), (b - 5, y + .012, c + 7), (b - 5, y + .012, d - 7), (a + 5, y + .012, d - 7)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(a, 99, c))
    # batı duvarı: beş niş, ortada ikinci salona geçiş; iki yüksek kemerli niş ayakta
    N = [(3.2, 2.9), (8.4, 2.9), (14.5, 2.2), (20.6, 2.9), (25.8, 2.9)]; O = [k_(q, w, 3.6 if i < 2 else 2.6, b='kemer', kor=1.0) if i != 2 else k_(q, w, 2.6) for i, (q, w) in enumerate(N)]; M, _ = cerceve((a, d), (a, c), 0); B.push(M); g = yikik(3.1, .5, .4, 3); f = lambda x: max(6.3 + .5 * math.sin(x * 2.1) if x < 10.9 else 0, 4.7 if 18.6 < x < 27.8 else 0, 3.4, g(x)); nisduv(B, TS, L, -.7, f, 1.9, O, TS, TK, MO, adim=.9); soveler(B, OT, O[2], .3, .12, alt=False); B.pop()
    kd = lambda x, z, w, i: (B.push(yercer(x, z, w, y)), B.box(M1, (0, .1, 0), (.95, .2, .8)), B.box(M1, (0, .62, 0), (.74, .86, .6)), B.box(M1, (0, 1.12, 0), (.95, .16, .8)), [B.box('koyu', (-.24 + q * .08, .85 - p * .13, .303), (.045, .05, .004)) for p in range(4) for q in range(7) if (p * 7 + q * 3 + i) % 6], B.push(tr(0, 1.2, 0)), heykel(B, M1, [K for j, K in enumerate(F) if not (j == 2 and i in (3, 6)) and not (j == 5 and i % 3 == 0)], .045), B.pop(), B.pop())
    [kd(a + .75, d - q, pi / 2, i) for i, q in enumerate((.9, 5.8, 11.2, 17.8, 23.2, 28.1))]
    # doğu duvarı: ortada apsis biçimli bölüm, girişte üç basamak
    O = [k_(3.4, 2.4, 1.5, b='kemer', kor=.9), k_(8.6, 2.4, 1.5, b='kemer', kor=.9), k_(14.5, 3.0, 2.7, b='kemer'), k_(23.0, 2.4, 1.5, b='kemer', kor=.9)]; O2 = [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O]
    g = yikik(2.6, .7, .4, 5); f = lambda x: max(g(x), 1.0, max([ust(o, (o['x0'] + o['x1']) / 2) + .5 for o in O2 if o['x0'] - .5 < x < o['x1'] + .5], default=0))
    B.push(cerceve((b + 1.5, d), (b + 1.5, c), 0)[0]); nisduv(B, TS, L, -.7, f, 1.5, [o for o in O2 if 'kor' not in o], TS, TK, MO, adim=.9); B.pop()
    for o in O2:
        if 'kor' in o: q = d - (o['x0'] + o['x1']) / 2; B.box(OT, (b - .3, .5, q), (.5, 1.0, 2.0)); B.box(OT, (b - .36, 1.06, q), (.7, .14, 2.2))
    [kd(b - .8, q, -pi / 2, i + 6) for i, q in enumerate((c + 1.2, c + 11.4, d - 10.9))]
    yd(B, (a, c), (b, c), 2.4, 1.2, [], s=31); yd(B, (b, d), (a, d), 3.0, 1.2, [], s=32)
    # ikinci salon (batıda): kuzeyde bir, batıda üç apsis; duvarda pişmiş toprak borular
    e, z0, z9 = a - 1.9 - 9.2, c + 14.55 - 8.7, c + 14.55 + 8.7; yatay(B, OT, [(e - 1.75, z0 - 1.6), (a - 1.9, z0 - 1.6), (a - 1.9, z9), (e - 1.75, z9)], y + .005); O = [k_(q, 2.8, 1.7, b='kemer') for q in (3.2, 8.7, 14.2)]; B.push(cerceve((e, z9), (e, z0), 0)[0]); g = yikik(3.9, .5, .4, 9); nisduv(B, TS, 17.4, -.7, lambda x: max(3.9, g(x)), 2.2, [dict(o, kor=1.4) for o in O], TS, TK, MO, adim=.9); [B.cyl(boya('#b9785a', 'tugla'), (x, 1.5, .1), .08, 2.9, 8) for x in (.5, .75, 1.0, 1.25, 5.6, 5.85, 6.1, 11.1, 11.35, 11.6)]; B.pop()
    B.push(cerceve((e, z0), (a - 1.9, z0), 0)[0]); nisduv(B, TS, 9.2, -.7, yikik(3.7, .5, .4, 12), 2.0, [k_(4.6, 3.0, 1.7, b='kemer', kor=1.3)], TS, TK, MO, adim=.9); B.pop(); yd(B, (a - 1.9, z9), (e, z9), 2.6, 1.2, [], s=33)
    # girişin yanındaki tek ayakta kemer
    B.push(yercer(b + 5.5, c + 5, .5, z1(b + 5.5, c + 5) - .1)); kemer(B, OT, -1.7, 1.7, 0, 1.2, 1.3, 0, 'kemer', .8); B.pop()
    levha(B, b + 5, c + 18.6, pi / 2, z1(b + 5, c + 18.6), 'KÜTÜPHANE|Q YAPISI'); kayalik(B, KY, [(-14, 40), (-6, 36), (2, 39), (4, 47), (-2, 53), (-12, 52)], 3.6, lambda x, z: z1(x, z) - 1.2, 5, 1.3); yd(B, (-10, 42), (-3, 40), 3.4, 1.4, [], y=z1(-6, 42) + .4, s=41); return B
def model(): return {'sur': sur_(), 'forum': forum_(), 'kutuphane': kutuphane_()}
def serp(r):
    L = []; kap = lambda x, z: (-5.6 < x < 46 and -42 < z < 22.4) or (Q0 - 14 < x < Q1 + 3 and QZ0 - 2.4 < z < QZ1 + 2) or abs(x - WX) < 2.8 or (-53 < x < -10 and abs(z) < 12.6)
    bos = lambda x, z: not kap(x, z) and float(yk_(np.array(x), np.array(z))) > .7
    for _ in range(6000): x, z = r.uniform(-126, 90), r.uniform(-54, 70); bos(x, z) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.22, .55), r.uniform(.9, 1.1)))
    for _ in range(560): x, z = r.uniform(-150, 96), r.uniform(-72, 80); bos(x, z) and float(yk_(np.array(x), np.array(z))) > 2.6 and not (x > 68 and abs(z) < 22) and L.append((r.choice((7, 7, 11, 7, 15, 10)), x, z, r.uniform(.9, 2.2) if r.random() < .68 else r.uniform(3.2, 6), 1))
    for _ in range(1000): a, q = r.uniform(0, 2 * pi), r.uniform(130, 620); L.append((r.choice((10, 10, 11, 7, 2)), q * cos(a), q * math.sin(a), r.uniform(3, 8), .9))
    return L
DURAK = [('kusatma', -82, None, -18), ('sur', -59, 0, 3), ('cadde', -32, .03, 0), ('gecit', -13, .03, 0), ('fal', 20, .04, 3.2), ('bazilika', 20, .04, -31), ('kutuphane', 30, .04, 46), ('hamam', 13.5, .04, 46), ('ucurum', 79, None, 2)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
