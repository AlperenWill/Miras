"""Güvercinada (Aydın, Kuşadası): mendirekle karaya bağlı ada kalesi; çevre duvarı, iki kuleli kapı, sarnıçlı taban üstünde iç kule ve kıyıda Öküz Mehmed Paşa Kervansarayı.
İç kule 15,70 × 17,35 m, çevre duvarı yaklaşık 3 m (docs/YENILEME-EGE.md). Adanın boyu ve mendireğin uzunluğu kısaltılmıştır; kule yüksekliği, sarnıcın içi, sergiler ve kıyıdaki kent temsilîdir. Ada batıda, kent doğuda (+x)."""
from akd_kit import *
YT, EA, EB = 14.0, 62, 104; YQ = 1.7; YASAK = {'koyu', 'deniz', 'su'}; TAVAN = 200; GUNES = ((-.5, .5, .58), 3.1, (1, .9, .74))
TS = boya('#c9b99a', 'kesme'); T2 = boya('#b3a284', 'moloz'); T3 = boya('#cdc0a5', 'kirectasi'); ZE = boya('#b5a88f', 'doseme'); BY = boya('#e6dcc8', 'siva')
YOL = [([(178, 97.5), (158, 92), (120, 81), (75, 68), (43, 58.5), (24, 56), (6, 44), (0, 26), (0, 16)], 4.4), ([(6, 44), (-22, 40), (-34, 10), (-26, -30), (4, -44), (28, -20), (26, 20), (6, 44)], 2.6)]; EG, yk_ = yolag(YOL)
TH = math.atan2(58.5 / EB, 43 / EA); EW = .87; NP = 16; P = [(EA * EW * cos(TH + (.5 - k) * 2 * pi / NP), EB * EW * math.sin(TH + (.5 - k) * 2 * pi / NP)) for k in range(NP)]
ISIK = {'ada': (3584, 22), 'kule': (3584, 28), 'han': (3072, 28), 'kiyi': (2048, 18)}; KRV = (194, 74)
BAS = (163, YQ, 93.4, pi / 2 - .28); SINIR = [(150, 80), (176, 58), (222, 58), (222, 96), (176, 108), (150, 102), (72, 76), (46, 96), (0, 116), (-50, 88), (-72, 0), (-50, -90), (0, -116), (52, -86), (72, 0), (66, 44), (72, 60)]
LAMBA = [(-3.9, YT + 7.0, 3, 130, (1, .86, .66), .3), (3.9, YT + 7.0, 3, 130, (1, .86, .66), .3), (-3.9, YT + 7.0, -4, 130, (1, .86, .66), .3), (3.9, YT + 7.0, -4, 130, (1, .86, .66), .3), (-5, YT + 1.9, 4, 60, (1, .82, .58), .2), (5, YT + 1.9, 4, 60, (1, .82, .58), .2), (0, YT + 1.9, -6, 70, (1, .82, .58), .2)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); e = np.hypot(x / EA, z / EB); kay = 1.3 * np.abs(fgur(x * .16, z * .16, 0, 3)) + .7 * fgur(x * .45, z * .45, 0, 5)
    ic_ = 4.6 + (YT - 4.6) * np.clip((EW - e) / .6, 0, 1) + .35 * fgur(x * .06, z * .06, 0, 2) * np.clip((EW - e) * 8, 0, 1); k = yumusak((22 - np.maximum(np.abs(x) * 1.05, np.abs(z - 2))) / 7); ic_ = ic_ * (1 - k) + YT * k; h = np.where(e < EW, ic_, np.interp(e, [EW, .93, 1.06, 1.24], [4.6, 2.6, -.4, -5]) + kay * np.clip((e - EW) * 14, 0, 1) * (e < 1.2))
    s = x - 166 - 9 * np.sin(z * .02) * (np.abs(z - 85) > 45); kara = -5 + (YQ + 5) * yumusak(s / 6) + yumusak((s - 110) / 900) * (150 + 110 * fgur(x * .002, z * .002, 0, 9)); d = yk_(x, z); men = (x > 40) & (x < 180); k = yumusak((1.6 - d) / 2.6) * men; my = np.interp(x, [43, 47, 72], [4.6, 4.4, YQ]); h = np.maximum(np.maximum(h, -5), kara); h = h * (1 - k) + my * k
    for ax, az, ar, ah in ((-2600, 900, 900, 420), (-1900, -2400, 900, 260)): q = np.hypot(x - ax, z - az) / ar; h = np.maximum(h, -5 + (ah + 5) * yumusak(1.1 - q) * (.7 + .7 * fgur(x * .002, z * .002, 0, 11)))
    return h
z1 = sf(zemin); _r = akrenk(yk_, .2, .4, tas='#b9aa8c', kumr='#a99c80', dokut=CIMTON, yol_='#c9b892', ot=('#71843f', '#a89a5c'), uz=('#6f7f4e', 700, 400))
def renk(x, z, y, ny): return karis(_r(x, z, y, ny), linr('#b3a78d'), (x > 168) * (x < 330) * .8)
ARAZI = dict(cx=60, cz=0, yari=170, R=3400, n=380, mal='cim', isik=175)
def ada():
    B = Builder(); r = random.Random(3)
    for k in range(NP):
        a, b = P[k], P[(k + 1) % NP]; L = math.dist(a, b); O = [dict(x0=L / 2 - 1.6, x1=L / 2 + 1.6, y0=z1(43, 58.5) - .02, y1=z1(43, 58.5) + 3.0, b='kemer', k=16)] if k == 0 else []
        surd(B, z1, a, b, 1.2, 6.2 if not k else 3.0, O, True, 10 + k, T2, TS, 6, .18)
        if not k:
            M, _ = cerceve(a, b); B.push(M); y = z1(43, 58.5); soveler(B, TS, O[0], .5, .14, alt=False); B.box('mermer', (L / 2, y + 5.2, .1), (1.9, .9, .14)); [B.box(boya('#7f7a6c', 'mermer'), (L / 2, y + 5.5 - .16 * i, .175), (1.5 - .12 * (i % 3), .04, .01)) for i in range(5)]
            burcd(B, z1, L / 2 - 6.2, .4, 3.0, 7.2, 'yuvarlak', 0, T2, TS, 7, True, 3, y); n5 = [(3.2 * cos(q), 3.2 * math.sin(q)) for q in np.linspace(0, 2 * pi, 6)[:-1] + pi / 2]
            for (p, q) in zip(n5, n5[1:] + n5[:1]): c = V(L / 2 + 6.2, 0, .4); p, q = [(c[0] + v[0], c[2] + v[1]) for v in (p, q)]; B.face(T2, [(p[0], y - 7, p[1]), (q[0], y - 7, q[1]), (q[0], y + 7.2, q[1]), (p[0], y + 7.2, p[1])], out=V(c[0], y, c[2])); M2, l = cerceve(p, q); 
            B.face(ZE, [(L / 2 + 6.2 + v[0], y + 7.2, .4 + v[1]) for v in n5], toward=V(0, 999, 0))
            for (p, q) in zip(n5, n5[1:] + n5[:1]): p, q = [np.array([L / 2 + 6.2 + v[0] * .92, .4 + v[1] * .92]) for v in (p, q)]; [B.box(TS, (*(lambda c: (c[0], y + 7.5, c[1]))(p + (q - p) * (i + .5) / 3),), (.75, .9, .45), (0, -math.atan2(q[1] - p[1], q[0] - p[0]), 0)) for i in range(3)]
            B.pop()
    for i in range(230):
        t = r.uniform(0, 6.283); q = r.uniform(.95, 1.16); x, z = EA * q * cos(t), EB * q * math.sin(t)
        if float(yk_(np.array(x), np.array(z))) < 2.6: continue
        s = r.uniform(.6, 2.0); y = z1(x, z); y > -2 and kayac(B, 'kayalik' if i % 3 else boya('#b7a98c', 'kayalik'), x, y - .15 * s, z, s, s * r.uniform(.45, .8), i, 8)
    # mendirek
    for s in (-1, 1): Q = [(72, 67.2), (120, 81), (166, 94.4)]; [parapet(B, *[(p[0] - s * .27 * 3.5, p[1] + s * 3.5) for p in (a, b)], YQ, YQ, .5, 4, T3) for a, b in zip(Q, Q[1:])]
    [B.face(DS, [(p[0] - s * .95, YQ + .05, p[1] + s * 3.45) if 0 else (p[0] - s * .27 * 3.45, YQ + .05, p[1] + s * 3.45) for p, s in ((a, -1), (a, 1), (b, 1), (b, -1))], toward=V(a[0], 999, a[1])) for a, b in zip(Q, Q[1:])]
    for i in range(7): x = 78 + i * 13; z = 68.9 + (x - 78) * .289; [(B.lathe('demir', [(.12, 0), (.06, .3), (.045, 3.4), (.0, 3.5)], (x - s * .27 * 2.9, YQ, z + s * 2.9), 10), B.lathe('cam', [(.05, 3.5), (.16, 3.62), (.2, 3.95), (.05, 4.1)], (x - s * .27 * 2.9, YQ, z + s * 2.9), 10)) for s in ((-1, 1)[i % 2],)]
    for i in range(16): x = 80 + i * 5.2; z = 69.4 + (x - 78) * .289; tekne(B, x + 2.4, z - 9.5 - (i % 3) * .5, pi / 2 + .29, .05, 6 + i % 3, ('#2f6f8f', '#a63a2f', '#e9e4d8', '#d9b23a', '#3f7d53')[i % 5], i % 3 == 0, i % 2 == 0)
    [tekne(B, *q) for q in ((96, 118, .4, .05, 9, '#e9e4d8', True, True), (30, 150, 2.2, .05, 8, '#a6623a', True), (120, 20, 1, .05, 10, '#a6623a', True, True))]
    levha(B, 68.5, 62.6, 1.1, z1(68.5, 62.6), 'GÜVERCİNADA|kale'); [bank(B, *(q[0], q[1], q[2]), z1(q[0], q[1])) for q in ((-38, 8, -pi / 2), (30, -24, pi / 2), (-10, 47, .2), (10, -49, pi))]; levha(B, -36.5, 2, -1.2, z1(-36.5, 2), 'SURLAR|çevre duvarı')
    # güvercin evi
    x, z = 25, 34; y = z1(x, z); B.lathe('eski-ahsap', [(.16, -.3), (.13, 3.0), (0, 3.0)], (x, y, z), 10); B.box('ahsap', (x, y + 3.05, z), (1.9, .1, 1.9)); B.box('beyaz', (x, y + 3.65, z), (1.4, 1.1, 1.4)); [B.box('koyu', (x + a * .705 + b * .36 * (i - .5) * 2 * .5 * 1.0, y + 3.45 + .42 * j, z + b2 * .705 + a2 * .36 * (i - .5)), (.02 if a else .2, .24, .02 if b2 else .2)) for a, b2, b, a2 in ((1, 0, 0, 2), (-1, 0, 0, 2), (0, 1, 2, 0), (0, -1, 2, 0)) for i in (0, 1) for j in (0, 1)]; B.lathe('kiremit', [(1.35, 4.15), (.7, 4.7), (0, 5.1)], (x, y, z), 4, (0, pi / 4, 0))
    [heykel(B, boya(c, 'siva'), [((x + a, y + h, z + b), (x + a + .1, y + h + .06, z + b + .02), .07, .06), ((x + a + .13, y + h + .14, z + b + .02), (x + a + .13, y + h + .16, z + b + .02), .035, .035), ((x + a - .05, y + h + .02, z + b), (x + a - .19, y + h, z + b - .01), .045, .02)], .02, .03) for a, b, h, c in ((.8, .3, 3.18, '#8f98a3'), (-.75, .5, 3.18, '#e9e6df'), (.1, .84, 3.18, '#7b8490'), (.3, -.1, 5.0, '#aab1ba'))]; return B
def kule():
    B = Builder(); y = YT; bx, bz = 21.4, 23.4; hb = 2.7
    # sarnıçlı taban
    bina(B, 0, 0, 0, bx, bz, hb, y, {'s': [(5.0, 1.3, 0, 1.45, 'kemer')]}, 1.5, T3, boya('#a89a80', 'moloz'), 'tas', 2.45, 0, TS, 4, 'moloz'); B.push(tr(0, y, 0))
    for x in (-4.6, 0, 4.6): [B.box(TS, (x, 1.2, z), (.8, 2.5, .8)) for z in (-6.8, -2.3, 2.3, 6.8)]; B.push(tr(x, 0, 0) @ ry(pi / 2)); [kemer(B, TS, a + .4, b - .4, 0, .9, .7, 0, 'kemer', .1, ayak=False) if b - a - .8 < 3 else kemer(B, TS, a + .4, b - .4, 0, .62, .7, 0, 'kemer', .1, ayak=False) for a, b in ((-6.8, -2.3), (-2.3, 2.3), (2.3, 6.8))]; B.pop()
    yatay(B, 'su', [(-9, -10), (9, -10), (9, -4), (-9, -4)], .06); B.box(TS, (0, .1, -3.9), (18.2, .24, .35)); B.pop()
    # iç kule
    y += hb; w, d, h, t = 15.7, 17.35, 8.6, 1.7; bina(B, 0, 0, 0, w, d, h, y, {'s': [(w / 2 - 2.9, 1.6, 0, 2.5, 'kemer')] + [(q, .5, 5.2, 1.3, 'kemer') for q in (3.6, w - 3.6)], 'e': [(q, .6, 1.8, 1.6, 'kemer') for q in (5.2, 12)], 'n': [(q, .6, 1.8, 1.6, 'kemer') for q in (4, w - 4)]}, t, T3, BY, ZE, 8.3, 0, TS, .5, 'siva'); B.push(tr(0, y, 0)); X, Z = w / 2 - t, d / 2 - t
    for a, b in ((-X, -.45), (.45, X)): tonoz(B, BY, a, b, -Z, Z, 3.6, 'kemer', 18)
    B.push(ry(pi / 2)); [kemer(B, TS, a + .45, b - .45, 0, 2.0, .9, 0, 'kemer', .5, ayak=False) for a, b in ((-Z, -2.4), (-2.4, 2.4), (2.4, Z))]; B.box(TS, (0, 5.7, 0), (2 * Z, 1.9 - .1, .9)); [B.box(TS, (q, 2.4, 0), (.9, 4.8, .9)) for q in (-2.4, 2.4)]; [B.box(TS, (s * (Z - .2), 2.4, 0), (.5, 4.8, .9)) for s in (-1, 1)]; B.pop()
    B.box('koyuahsap', (-3.6, .45, -3.2), (3.4, .9, 1.2)); B.push(tr(-3.6, 1.32, -3.2)); tekne(B, 0, 0, 0, 0, 2.4, '#7a4a2c', True); B.pop()   # kadırga maketi
    for q in range(4): B.push(tr(3.6, 0, -5.4 + q * .0) @ tr(0, .16 + .3 * (q > 2), 0)); [B.lathe('koyu' if False else boya('#6d675c', 'tas'), [(0, -.16), (.11, -.11), (.16, 0), (.11, .11), (0, .16)], (-.5 + i * .34 + .17 * (q > 2), 0, (q % 3) * .34 - .3 if q < 3 else -.13), 10) for i in range(4 - (q > 2))]; B.pop()
    B.push(yercer(3.6, 2.6, -pi / 2, 0)); B.lathe(boya('#4a4b48', 'demir'), [(0, -1.0), (.22, -.95), (.23, -.6), (.18, 1.1), (.22, 1.15), (.22, 1.3), (.1, 1.32), (.09, .8)], (0, .8, 0), 14, (pi / 2, 0, 0)); [B.box('eski-ahsap', (s * .32, .4, -.3), (.15, .55, 1.7)) for s in (-1, 1)]; [B.cyl('eski-ahsap', (s * .5, .25, q), .25, .12, 14, (0, 0, pi / 2)) for s in (-1, 1) for q in (-.9, .3)]; B.pop()
    [amfora(B, -5.4 + i * .5, 5.5, .02, .85, 'seramik', 0, i, i) for i in range(4)]
    # çatıya çıkan dış merdiven (batı) ve mazgallar
    basamak(B, (-w / 2 - .78, -6.4, h), (-w / 2 - .78, 7.2, 0), 1.5, ZE, .2, .2, True, TS); B.box(ZE, (-w / 2 - .78, h / 2 - .02, -7.35), (1.5, h - .0, 1.9)); parapet(B, (-w / 2 - 1.42, 7.2), (-w / 2 - 1.42, -6.4), 0, h, .25, .2, TS); parapet(B, (-w / 2 - 1.42, -6.4), (-w / 2 - 1.42, -8.3), h, h, .25, .3, TS); parapet(B, (-w / 2 - 1.5, -8.2), (-w / 2, -8.2), h, h, .25, .3, TS)
    for (p, q) in (((-w / 2, d / 2), (w / 2, d / 2)), ((w / 2, d / 2), (w / 2, -d / 2)), ((w / 2, -d / 2), (-w / 2, -d / 2)), ((-w / 2, -6.3), (-w / 2, d / 2))): M, L = cerceve(p, q); n = int(L / 1.75); B.push(M); B.box(TS, (L / 2, h + .3, -.25), (L - .02, .62, .5)); [B.box(TS, (L * (i + .5) / n, h + 1.0, -.25), (L / n * .56, .8, .5)) for i in range(n)]; B.pop()
    bayrak(B, 4.6, h, -5.6, 8, 3.6, .4); B.pop()
    for (p, q) in (((bx / 2 - .2, bz / 2 - .2), (bx / 2 - .2, -bz / 2 + .2)), ((bx / 2 - .2, -bz / 2 + .2), (-bx / 2 + .2, -bz / 2 + .2)), ((-bx / 2 + .2, -bz / 2 + .2), (-bx / 2 + .2, bz / 2 - .2)), ((-bx / 2 + .2, bz / 2 - .2), (.6, bz / 2 - .2)), ((3.6, bz / 2 - .2), (bx / 2 - .2, bz / 2 - .2))): parapet(B, p, q, YT + hb, YT + hb, .35, .1, TS)
    basamak(B, (2.1, bz / 2 - .06, YT + hb), (2.1, bz / 2 + 4.9, YT), 2.9, ZE, .18, .4, True, TS); levha(B, 6.4, 15.4, .2, YT, 'İÇ KULE|15,70 × 17,35 m'); levha(B, -8.4, 13.6, -.3, YT, 'SARNIÇ'); return B
def han():
    B = Builder(); x, z = KRV; kervansaray(B, x, z, -pi / 2, YQ, 11.5, 13, 5.4, 6.2, 3.8, T2); levha(B, x - 15, z + 6, -pi / 2 - .2, YQ, 'KERVANSARAY|1618'); r = random.Random(4); B.push(tr(x, YQ, z))
    for a, b in ((-3.6, -3.4), (3.4, -3.0), (3.2, 3.4), (-3.6, 3.2)): B.lathe('ahsap', [(0, .72), (.5, .72), (.5, .68), (.06, .68), (.06, .05), (.28, 0), (0, 0)], (a, .02, b), 14); [bank(B, a + 1.0 * cos(q), b + 1.0 * math.sin(q), -q - pi / 2, .02, 1.1, 'ahsap') for q in (0, pi)]
    [kup(B, a, b, .02, .8, .32) for a, b in ((-5.2, -4.4), (5.2, 4.4), (4.6, -4.8))]; B.pop()
    # kıyı kahvesi ve halı dükkânları
    for i, (a, b, yw, tur) in enumerate(((180, 97, -.3, 'kumas'), (187, 99.6, -.3, 'baharat'), (194, 101.8, -.3, 'hali'))): dukkan(B, a, b, yw, 5.4, tur if tur in ('kumas',) else 'kumas', YQ, 2.7, 3.2, i + 2, ('HALI', 'BAHARAT', 'SEDEF')[i])
    return B
def kiyi():
    B = Builder()
    for a, b in (((169.5, 56), (166.6, 87.5)), ((165.2, 100.5), (166, 140))): parapet(B, a, b, YQ - .8, YQ - .8, 1.6, 4, T3) if False else None
    B.box(T3, (167.2, YQ - 1.6, 66), (2.2, 3.3, 42)); B.box(T3, (166.6, YQ - 1.6, 124), (2.2, 3.3, 44)); [bank(B, 177, q, -pi / 2, z1(177, q)) for q in (62, 72, 112, 122)]; [palmiye(B, 180, 50 + i * 9.4, z1(180, 50 + i * 9.4), 6.5 + (i * 7 % 5) * .5, i) for i in range(10) if not 82 < 50 + i * 9.4 < 104]; return B
def uzak():
    U = Builder(); suduzlem(U, 0.0); r = random.Random(3); K = []
    for i in range(2600):
        if len(K) > 380: break
        z = r.gauss(20, 330); x = 232 + abs(r.gauss(0, 1)) * 210 + (0 if 40 < z < 110 else -30); y = z1(x, z)
        if y < 1.5 or any(math.hypot(x - a, z - b) < 15.5 for a, b in K) or (x < 224 and 50 < z < 112): continue
        K.append((x, z)); (kupev(U, x, z, -pi / 2 + r.uniform(-.2, .2), y, r.uniform(9, 16), r.uniform(8, 11), r.choice((2, 2, 3, 3, 4, 5)), r, r.choice(('beyaz', 'krem', 'beyaz', boya('#ecd9bd')))) if i % 3 else evuzak(U, x, z, -pi / 2 + r.uniform(-.2, .2), r.uniform(9, 14), r.uniform(8, 11), r.choice((2, 2, 3)), 2.9, y, 'siva', boya(r.choice(('#f1ede2', '#ecd9bd', '#e7c9a4'))), i))
    minare(U, 'krem', 262, 128, z1(262, 128), 21, 1.0, 3, 5, seg=12); U.box('krem', (253, z1(253, 128) + 3, 128), (13, 9, 13)); U.lathe('kursun', [(6, 0), (5.2, 2.6), (3, 4.6), (0, 5.4)], (253, z1(253, 128) + 7.5, 128), 20)
    U.push(yercer(150, -170, 1.4, 0)); U.box('beyaz', (0, 6, 0), (120, 11, 18)); U.box('beyaz', (-6, 15, 0), (96, 8, 15)); [U.box(CAMK, (-6, 13.0 + 3 * j, s * 7.55), (94, 1.1, .1)) for j in range(2) for s in (-1, 1)]; U.box(boya('#2f5f86', 'gri'), (0, 2.2, 0), (118, 2.4, 18.2)); U.box(boya('#b13a30', 'gri'), (-30, 22, 0), (9, 7, 6)); U.pop(); return U
def model(): return {'ada': ada(), 'kule': kule(), 'han': han(), 'kiyi': kiyi(), 'uzak-kent': uzak()}
def serp(r):
    L = []
    for _ in range(3400):
        x, z = r.uniform(-60, 60), r.uniform(-100, 100); e = math.hypot(x / EA, z / EB)
        if e > .82 or float(yk_(np.array(x), np.array(z))) < .5 or (abs(x) < 14 and -14 < z < 18.5) or math.hypot(x - 25, z - 34) < 1.5: continue
        L.append((r.choice(('ot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    n = 0
    while n < 74:
        x, z = r.uniform(-56, 56), r.uniform(-92, 92); e = math.hypot(x / EA, z / EB)
        if e > .77 or float(yk_(np.array(x), np.array(z))) < 2 or (abs(x) < 17 and -17 < z < 30) or math.hypot(x - 25, z - 34) < 6: continue
        n += 1; L.append((r.choice((10, 10, 10, 8, 12, 14)), x, z, r.uniform(5, 10), .95))
    for _ in range(620):
        x, z = 235 + abs(r.gauss(0, 1)) * 380, r.gauss(0, 500); y = z1(x, z); y > 1.5 and L.append((r.choice((10, 14, 12, 5, 11, 10)), x, z, r.uniform(6, 12), .9))
    return L
DURAK = [('kervansaray', KRV[0], YQ, KRV[1] + 3.4), ('mendirek', 118, YQ, 80.4), ('kapi', 50, z1(50, 60.6), 60.6), ('guvercin', 21.8, z1(21.8, 36.5), 36.5), ('sarnic', -5.7, YT, 7.6), ('kule', -3.6, YT + 2.7, .8), ('cati', 0, YT + 11.3, 3), ('sur', -39, z1(-39, 4), 4)]
