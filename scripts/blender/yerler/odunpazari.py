"""Odunpazarı: dar sokak, cumbalı konaklar ve Kurşunlu Külliyesi.
Sokağın eğimi ve genişliği Çürükçühoca Mahallesi'nden (headfinger'ın taraması) ölçüldü; evler Blender'da kuruldu, tek tek gerçek evlerin kopyası değildir. Külliyenin yeri yaklaştırıldı; cami, medrese (Lületaşı Müzesi) ve imaret planı sadeleştirildi."""
from yer_kit import *
from yerler.safranbolu import egri
T = 'kirectasi'; BAS = (-4.6, -1.45, 25, .02); SINIR = [(-44, 14), (-30, -3), (-15, -34), (-34, -46), (-34, -92), (38, -92), (38, -40), (20, -30), (48, -28), (40, 0), (22, 18), (14, 52), (-24, 52)]; ISIK = {'sokak': (2304, 40), 'kulliye': (2304, 40), 'ic': (2048, 72)}; GUNES = ((.52, .72, .46), 3.0, (1, .94, .84)); YASAK = {'koyu'}; ADIM = .18; W_ = (1, .9, .74)
KY = 4.6; KZ = -66   # külliye avlusu kotu ve ortası
def duz(x, z): return -.0063 * x - .0875 * z + .617
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = np.hypot(x, z + 20); h = np.where(z > 24, duz(x, 24.) - .03 * (z - 24), duz(x, z)); h = np.where(z < -34, duz(x, -34.) + .06 * (-34 - z), h)
    k = yumusak((6 - np.maximum(np.abs(x) - 41, np.abs(z - KZ) - 24)) / 6); h = h * (1 - k) + KY * k; u = yumusak((d - 70) / 160); h = h + u * (3 * fgur(x * .012, z * .012, 0, 4) + np.where(z < 0, 26, -6) * yumusak((np.abs(z) - 40) / 160) * (.7 + .5 * fgur(x * .006, z * .006, 0, 8))); h = h + 60 * yumusak((d - 600) / 1200) * (.6 + .7 * fgur(x * .0016, z * .0016, 0, 9))
    return h
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
BAS = (-4.6, z1(-4.6, 26), 26, .02)
YOL = [(egri([(-6.6, -31), (-6.2, -20), (-5.6, -8), (-5.6, 9), (-5.6, 23.6)]), 4.5), (egri([(-5.6, 9.2), (-12, 9.1), (-18.6, 9.2)]), 4.6), (egri([(-5.4, 9.5), (2, 6.6), (8, 1), (16.4, -8.6)]), 4.0), (egri([(-6.4, -31.4), (2, -31.3), (12, -31.5)]), 4.4), (egri([(-5.6, 23.6), (-5.0, 34), (-2, 44), (4, 56)]), 10.0), (egri([(-18.6, 9.2), (-28, 7), (-38, 6)]), 4.6), (egri([(16.4, -8.6), (24, -14), (32, -20), (42, -24)]), 4.6), (egri([(-6.6, -31), (-4, -38), (0, -44)]), 5.6), (egri([(12, -31.5), (22, -33), (30, -34)]), 4.4)]
def yolu(x, z):
    m = np.full(np.shape(x), 1e9)
    for P, w in YOL:
        for a, b in zip(P, P[1:]): d = b - a; t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d @ d), 0, 1); m = np.minimum(m, np.hypot(x - a[0] - d[0] * t, z - a[1] - d[1] * t) - w / 2)
    return m
def renk(x, z, y, ny): n = .5 + .5 * fgur(x * .03, z * .03, 0, 1); g = karis(linr('#71793f'), linr('#918a55'), n); sehir = (np.abs(x) < 60) & (z > -100) & (z < 60); return karis(g, linr('#8d877c'), np.where(sehir, .85, yumusak((3 - yolu(x, z)) / 3) * .8))
ARAZI = dict(cx=0, cz=-15, yari=100, R=2400, n=220, mal='cim', isik=100)
def yolser(B, P, w, mat='arnavut', dy=.05, J=4):
    s = 0; N = [np.array([-(b - a)[1], (b - a)[0]]) / np.hypot(*(b - a)) for a, b in zip(P, P[1:])]; N = [N[0]] + [(a + b) / 2 for a, b in zip(N, N[1:])] + [N[-1]]
    for i in range(len(P) - 1):
        l = float(np.hypot(*(P[i + 1] - P[i])))
        for j in range(J): u0, u1 = -w / 2 + w * j / J, -w / 2 + w * (j + 1) / J; q = [P[i] + N[i] * u0, P[i + 1] + N[i + 1] * u0, P[i + 1] + N[i + 1] * u1, P[i] + N[i] * u1]; B.face(mat, [(p[0], z1(*p) + dy, p[1]) for p in q], [(s, u0), (s + l, u0), (s + l, u1), (s, u1)], toward=V(q[0][0], 999, q[0][1]), smooth=True)
        s += l
def arka(B, x0, x1, z0, z1_, y0, y1, h, mat='siva', sac=.12):   # taranan cephelerin arkasındaki gövde ve çatı
    B.box(mat, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1_) / 2), (x1 - x0, y1 - y0, z1_ - z0), skip='tb'); kirma(B, x0, x1, z0, z1_, y1, h, sac)
def cami(B, x, z):   # Kurşunlu Camii: kare harim, tek kubbe, beş gözlü son cemaat yeri; kapı +z'de
    B.push(tr(x, KY, z)); a, H = 7.6, 9.4
    for k in range(4):
        B.push(ry(k * pi / 2) @ tr(0, 0, a)); O = [dict(x0=-.95, x1=.95, y0=.02, y1=2.3, b='sivri')] if k == 0 else []; O += [dict(x0=q - .65, x1=q + .65, y0=1.0, y1=3.0) for q in (-4.4, 4.4)] + ([dict(x0=-.65, x1=.65, y0=1.0, y1=3.0)] if k % 2 else []) + [dict(x0=q - .5, x1=q + .5, y0=5.2, y1=6.7, b='sivri') for q in (-4.4, 0, 4.4)]
        duvar(B, T, 2 * a, -1.4, H, O, x0=-a, adim=2); [kapi(B, o, d=.5) if o['y0'] < .1 else pencere(B, o, d=.35, sove='kesme') for o in O]; B.box('kesme', (0, H - .1, .08), (2 * a + .3, .24, .3)); B.pop()
    yatay(B, 'kursun', [(-a, -a), (a, -a), (a, a), (-a, a)], H + .02); B.lathe(T, [(7.1, H), (7.1, H + 2.2), (7.35, H + 2.3), (7.35, H + 2.5)], (0, 0, 0), 16, (0, pi / 16, 0)); B.lathe('kursun', [(7.4 * cos(t), H + 2.5 + 6.4 * math.sin(t)) for t in np.linspace(0, pi / 2, 14)], (0, 0, 0), 44); B.lathe('pirinc', [(0, 0), (.18, .1), (.06, .35), (.24, .65), (.06, .95), (.14, 1.15), (0, 1.8)], (0, H + 8.8, 0), 10)
    for i in range(16): B.push(ry(i * pi / 8 + pi / 16 * 0) @ tr(0, 0, 7.0)); pencere(B, dict(x0=-.36, x1=.36, y0=H + .5, y1=H + 1.5, b='sivri'), d=.12, sove=None) if i % 2 == 0 else None; B.pop()
    n, g = 5, 2 * a / 5; [B.push(tr(-a + (i + .5) * g, 0, a + 2.0)) or B.lathe('kursun', [(1.52 * cos(t), 5.5 + 1.35 * math.sin(t)) for t in np.linspace(0, pi / 2, 9)], (0, 0, 0), 22) or B.pop() for i in range(n)]
    B.push(tr(0, 0, a + 3.9)); [kemer(B, T, -a + i * g + .2, -a + (i + 1) * g - .2, 0, 3.4, .5, et=.35, ayak=False) for i in range(n)]; [sutun(B, 'mermer', -a + i * g, 0, 0, 3.5, .21, 'mukarnas') for i in range(n + 1)]; B.pop(); yatay(B, 'kursun', [(-a - .2, a), (a + .2, a), (a + .2, a + 4.2), (-a - .2, a + 4.2)], 5.5); B.face('siva', [(-a, 5.3, a), (a, 5.3, a), (a, 5.3, a + 3.7), (-a, 5.3, a + 3.7)], toward=V(0, -99, a + 2))
    for i in range(n):   # göz tavanlarında kalem işi halka: dokunun tek kuşağı çembere sarılır
        c = -a + (i + .5) * g; P = lambda q, r: (c + r * cos(q), 5.27, a + 1.9 + r * math.sin(q)); w = 2 * pi / 24
        for q in range(24): B.face('kalem-isi', [P(q * w, 1.25), P((q + 1) * w, 1.25), P((q + 1) * w, .68), P(q * w, .68)], [(q / 24, .5), ((q + 1) / 24, .5), ((q + 1) / 24, .26), (q / 24, .26)], toward=V(c, -99, a + 2))
    for i in range(1, n): B.box(T, (-a + i * g, 5.05, a + 1.85), (.4, .5, 3.7))
    [B.face(T, [(s * a, 0, a), (s * a, 0, a + .8), (s * a, 5.5, a + .8), (s * a, 5.5, a)], toward=V(s * 99, 1, a)) for s in (-1, 1)]
    B.box('doseme', (0, .08, a + 2.05), (2 * a + .4, .36, 4.5)); [B.box('hali', (s * 4.4, .28, a + 1.5), (5.4, .02, 2.4)) for s in (-1, 1)]; minare(B, T, a + 1.1, a - 1.6, 0, 25, 1.0, 2.8, 7); B.pop()
MX, MZ = 25, -64   # medrese (Lületaşı Müzesi) avlu ortası; kapısı batıda
def medrese(B, I):
    B.push(tr(MX, KY, MZ)); X, Z, H = 11, 13, 4.0; XE = X + 2.2; ax, az = 5.2, 7.2; xo, zo = 7.9, 9.9
    for k, (a, b) in enumerate((((-X, Z), (XE, Z)), ((XE, Z), (XE, -Z)), ((XE, -Z), (-X, -Z)), ((-X, -Z), (-X, Z)))):
        M, L = cerceve(a, b); B.push(M); O = dizi(0, L, 6, .6, 1.4, .8) if k != 3 else [dict(x0=L / 2 - 1.1, x1=L / 2 + 1.1, y0=0, y1=2.4, b='sivri')]; duvar(B, 'almasik', L, -1.4, H, O, adim=2.4); [pencere(B, o, d=.4, sove='kesme') for o in O if o['y0'] > .1]; B.box('kesme', (L / 2, H - .08, .06), (L + .2, .18, .24))
        if k == 3: o = O[0]; soge(B, 'kesme', o, X - ax); kemer(B, 'kesme', o['x0'], o['x1'], 0, 2.4, .3, .1, et=.5); B.face('doseme', [(o['x0'], .02, .6), (o['x1'], .02, .6), (o['x1'], .02, ax - X), (o['x0'], .02, ax - X)], toward=V(0, 99, 0)); levha(B, L / 2 + 2.6, .7, 0, 0, 'LÜLETAŞI|MÜZESİ')
        B.pop()
    for k, (a, b) in enumerate((((ax, az), (-ax, az)), ((ax, -az), (ax, az)), ((-ax, -az), (ax, -az)), ((-ax, az), (-ax, -az)))):
        M, L = cerceve(a, b); n = 4 if k % 2 == 0 else 5; s = L / n; B.push(M); [kemer(B, 'almasik', i * s + .2, (i + 1) * s - .2, 0, 2.0, .7, et=.5, ayak=False) for i in range(n)]; [sutun(B, 'mermer', i * s, 0, 0, 2.1, .17, 'mukarnas') for i in range(n)]; duvar(B, 'almasik', L, 3.4, H, []); B.box('kesme', (L / 2, H - .08, .04), (L, .16, .5)); B.pop()
    for k, (a, b) in enumerate((((xo, zo), (-xo, zo)), ((xo, -zo), (xo, zo)), ((-xo, -zo), (xo, -zo)), ((-xo, zo), (-xo, -zo)))):   # oda önleri; doğudaki geniş oda (sergi) açık
        M, L = cerceve(a, b); B.push(M); n = 5 if k % 2 == 0 else 6; O = [dict(x0=L * (q + .5) / n - .45, x1=L * (q + .5) / n + .45, y0=.02, y1=1.8, b='kemer') for q in range(n)] if k != 1 else [dict(x0=L / 2 - .8, x1=L / 2 + .8, y0=0, y1=2.1, b='sivri')]
        if k == 3: O = [o for o in O if abs((o['x0'] + o['x1']) / 2 - L / 2) > 2.0] + [dict(x0=L / 2 - 1.1, x1=L / 2 + 1.1, y0=0, y1=2.4, b='sivri')]
        duvar(B, 'siva', L, 0, H - .3, O, adim=2.2); [kapi(B, o, d=.3) for o in O if o['y0'] > .001]; k == 1 and soge(B, 'kesme', O[0], .5); B.pop()
    for p in ((-xo, xo, az, zo), (-xo, xo, -zo, -az), (-xo, -ax, -az, az), (ax, xo, -az, az)): yatay(B, 'doseme', [(p[0], p[2]), (p[1], p[2]), (p[1], p[3]), (p[0], p[3])], .05); B.face('siva', [(p[0], H - .3, p[2]), (p[1], H - .3, p[2]), (p[1], H - .3, p[3]), (p[0], H - .3, p[3])], toward=V(0, -99, 0))
    yatay(B, 'doseme', [(-ax, -az), (ax, -az), (ax, az), (-ax, az)], .045); sadirvan(B, 'mermer', 0, 0, 0, 1.6, 8, 2.4, .8) if False else B.lathe('mermer', [(1.5, 0), (1.5, .6), (1.65, .66), (1.65, .76), (1.3, .76), (1.25, .3), (0, .3)], (0, 0, 0), 8); B.lathe('su', [(1.28, .6), (0, .6)], (0, 0, 0), 8)
    for z in np.linspace(-Z + 2, Z - 2, 6): [B.lathe('kursun', [(1.75, H), (1.75, H + .5)] + [(1.8 * cos(t), H + .5 + 1.5 * math.sin(t)) for t in np.linspace(0, pi / 2, 8)], (s * (X - 1.9), 0, z), 20) for s in (-1, 1)]
    for x in (-5, 0, 5): [B.lathe('kursun', [(1.75, H), (1.75, H + .5)] + [(1.8 * cos(t), H + .5 + 1.5 * math.sin(t)) for t in np.linspace(0, pi / 2, 8)], (x, 0, s * (Z - 1.9)), 20) for s in (-1, 1)]
    for p in ((-X, XE, az, Z), (-X, XE, -Z, -az), (-X, -ax, -az, az), (ax, XE, -az, az)): yatay(B, 'kursun', [(p[0], p[2]), (p[1], p[2]), (p[1], p[3]), (p[0], p[3])], H + .01)
    # sergi odası: lületaşı atölyesi ve vitrinler
    I.push(tr(MX, KY + .06, MZ)); x0, x1, zz = xo + .5, X - .35 + 2.0, 6.0; oda(I, x0, x1, -zz, zz, 0, 3.4, 'siva', 'parke', 'ahsap', {'w': [dict(x0=zz - .8, x1=zz + .8, y0=0, y1=2.1, b='sivri')]})
    for z in (-4.6, -2.6, 2.6, 4.6):
        x = x1 - .45; I.box('ahsap', (x, .45, z), (.8, .9, 1.7)); I.box('bez', (x, .915, z), (.72, .03, 1.6)); [I.box('demir', (x + a * .38, 1.2, z + b * .82), (.03, .6, .03)) for a in (-1, 1) for b in (-1, 1)]; I.box('demir', (x, 1.51, z), (.8, .03, 1.7))
        for j in range(4): zz_ = z - .6 + j * .4; I.lathe('beyaz', [(0, .93), (.05, .93), (.075, 1.0), (.085, 1.1), (.06, 1.12), (.05, 1.02), (0, 1.0)], (x - .1, 0, zz_), 12); I.tube('ahsap', [(x - .06, .97, zz_), (x + .12, 1.0, zz_), (x + .26, 1.12, zz_)], .014, 6)
    I.box('eski-ahsap', (x0 + 1.4, .42, -3.4), (.9, .08, 2.0)); [I.box('eski-ahsap', (x0 + 1.4 + a * .38, .2, -3.4 + b * .9), (.08, .42, .08)) for a in (-1, 1) for b in (-1, 1)]; r = random.Random(5); [I.lathe('beyaz', [(0, 0), (r.uniform(.05, .11), .02), (r.uniform(.06, .12), .1), (.04, .17), (0, .18)], (x0 + 1.4 + r.uniform(-.3, .3), .46, -3.4 + r.uniform(-.8, .8)), 7) for _ in range(12)]; [I.box('demir', (x0 + 1.3 + q * .12, .475, -2.8), (.02, .02, .22)) for q in range(4)]; bank(I, x0 + .5, -3.4, pi / 2, 0, 1.2, 'ahsap'); I.pop(); B.pop()
ISIK_AGACI = False
LAMBA = [(9.5 + 3.3 * i, z1(9.5 + 3.3 * i, -34) + 2.2, -36.4, 22, W_, .2) for i in range(4)] + [(MX + 10.3, KY + 2.8, MZ + q, 45, W_, .25) for q in (-4, 0, 4)] + [(MX + 5.9, KY + 2.6, MZ + q, 14, W_, .2) for q in (-8.5, 8.5)]
def imaret(B):   # aşevi: iki kubbe, iri baca
    B.push(tr(-24, KY, -62)); w, d, H = 10, 16, 4.6
    for k in range(4):
        L = d if k % 2 else w; B.push(ry(k * pi / 2) @ tr(0, 0, (w if k % 2 else d) / 2)); O = dizi(-L / 2, L / 2, 3 if k % 2 == 0 else 5, .8, 1.3, .9); O = O + [dict(x0=-.8, x1=.8, y0=.02, y1=2.0, b='sivri')] if k == 1 and not O.pop(2) is None else O; duvar(B, 'almasik', L, -1.4, H, O, x0=-L / 2, adim=2.4); [kapi(B, o, d=.4) if o['y0'] < .1 else pencere(B, o, d=.4, sove='kesme') for o in O]; B.box('kesme', (0, H - .08, .06), (L + .2, .18, .24)); B.pop()
    yatay(B, 'kursun', [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], H + .01); [B.lathe('kursun', [(3.4, H), (3.4, H + .9)] + [(3.5 * cos(t), H + .9 + 2.9 * math.sin(t)) for t in np.linspace(0, pi / 2, 10)], (0, 0, s * 3.9), 28) for s in (-1, 1)]; B.lathe('almasik', [(1.3, H), (1.2, H + 5.5), (1.35, H + 5.6), (1.35, H + 5.9), (.9, H + 6.6), (0, H + 7.2)], (-3.2, 0, -6.4), 8); B.pop()
def model():
    A, K, I, U = Builder(), Builder(), Builder(), Builder(); r = random.Random(7); BO = boya; REN = [BO('#e9d9a0'), 'siva', BO('#a9c3cf'), BO('#d9a7a0'), BO('#e8c877'), BO('#b9cdb0'), 'siva', BO('#cdb6cf')]
    # sokağın iki yanı: cepheleri aynı hizada konaklar, aralarda bahçe duvarı
    for i, (x, z, yw, w, d, kat, c) in enumerate(((-13.4, 1.15, pi / 2, 9.1, 11.1, 2, [(-3.9, 1.0, .8)]), (-13.15, 17.15, pi / 2, 10.4, 10.5, 2, [(-4.8, -.4, .7), (.6, 4.8, .7)]), (-12.6, -9.2, pi / 2, 9.4, 9.4, 2, [(-3.0, 3.0, .75)]), (-.8, -2.9, -pi / 2, 11.0, 5.4, 2, [(-5.0, -.6, .7), (.8, 5.0, .7)]), (3.55, -23.05, -pi / 2, 9.6, 14.5, 3, [(-3.4, 3.4, .8)]), (1.0, -13.4, -pi / 2, 8.4, 9.0, 2, [(-.6, 3.9, .75)]), (1.0, 16, -pi / 2, 8.6, 8.4, 2, [(-3.8, 3.8, .7)]), (1.4, 24, -pi / 2, 6.4, 8.4, 2, [(-2.6, .6, .7)]))):
        on = x + math.sin(yw) * d / 2; konak(A, x, z, yw, w, d, kat, 2.8, z1(on, z), 'moloz', REN[(0, 7, 2, 1, 4, 5, 3, 6)[i]], c, (), ('ahsap', 'eski-ahsap')[i in (1, 3, 6)], 40 + i, 2.2, 1.7, .7, True, i in (0, 3, 5), kapix=(1.9, 0, -3.4, 0, 0, -2.4, 0, 1.8)[i])
    for x, a, b in ((-8.0, -20, -13.9), (-8.0, -4.6, -3.3), (-8.0, 5.6, 6.5), (-3.6, -18.4, -17.5), (-3.6, -9.3, -8.3), (-3.4, 20.2, 20.9)): ym = z1(x, (a + b) / 2); A.box('moloz', (x, ym + .5, (a + b) / 2), (.4, 3.2, b - a)); A.box('kiremit', (x, ym + 2.16, (a + b) / 2), (.6, .12, b - a))
    for x, z in ((-7.6, 12.8), (-3.8, -8.8), (-3.8, 20.5), (-7.6, -5.0), (-7.4, 6.2)): kup(A, x, z, z1(x, z) + .03, .5, .22); kup(A, x + .1, z - .55, z1(x, z) + .03, .36, .16)
    for x, z in ((-7.7, 11.6), (-3.75, -17.9), (-7.7, -14.2)): yk = z1(x, z); A.lathe('demir', [(.11, 0), (.11, .25), (.05, .35), (.04, 2.9), (.14, 2.95), (0, 2.96)], (x, yk, z), 10); A.lathe('isik-sari', [(.09, 2.97), (.13, 3.3), (0, 3.31)], (x, yk, z), 6); A.lathe('demir', [(.2, 3.3), (.03, 3.5), (0, 3.6)], (x, yk, z), 6)
    for i, (p, w) in enumerate(YOL): yolser(A, p, w, dy=.05 + .008 * i)
    # külliyeye çıkış: basamaklı yol
    for a, b in (((-17.5, -31), (-9.6, -31)),): pass
    # sokağın uçları ve yan sokaklar
    L = [(-13.8, 30, pi / 2, 8, 9, 2), (-13.6, 39.5, pi / 2, 8.6, 8.6, 2), (3.4, 32.5, -pi / 2, 9.6, 8.4, 2), (7.2, 42.5, -pi / 2 - .3, 8.6, 8.4, 3), (-8.5, 51.5, pi / 2 + .5, 8, 8, 2), (15.5, 52, -2.0, 8, 8, 2), (-4, 60, 2.7, 9, 8, 2),
         (-24, 1.2, 0, 8.6, 7.6, 2), (-33.5, .2, 0, 8.4, 7.4, 3), (-25.4, 14.6, pi, 8.6, 8.4, 2), (-35, 12.8, pi, 8.4, 8, 2), (-43.5, 5.6, pi / 2, 7.6, 8, 2),
         (20.6, -5.6, -2.5, 8.4, 7.6, 2), (28.8, -11.6, -2.5, 8.6, 7.6, 3), (38.5, -16.8, -2.8, 8.4, 7.6, 2), (48.5, -25.6, -pi / 2, 8, 8, 2), (17.6, -17.8, .62, 8.2, 7.4, 2), (26.6, -24.0, .62, 7.6, 7, 2),
         (-14, -24, pi / 2, 9, 9, 2), (-15.5, -34.2, pi / 2 - .2, 8.6, 8.6, 2), (-26, -36, pi / 2, 9, 9, 2), (12.5, 12, -pi / 2 - .6, 8.4, 8, 2)]
    for i, (x, z, yw, w, d, kat) in enumerate(L):
        c = [[(-w / 2, w / 2, .7)], [(-w * .34, w * .34, .9)], [(-w * .46, -w * .05, .8), (w * .1, w * .46, .8)], [(-w * .45, w * .12, .9)]][i % 4]; on = (x + math.sin(yw) * d / 2, z + cos(yw) * d / 2); konak(A, x, z, yw, w, d, kat, 2.75, z1(*on), 'siva', REN[(i * 3 + 1) % 8], c, (), ('ahsap', 'eski-ahsap')[i % 2], i, 3, 1.6, .75, True, i % 3 == 0, kapix=(-1.2, 1.4, 0)[i % 3], sagir='n')
    # el sanatları dükkânları: külliye yolunun sağında
    for i, (tur, ad) in enumerate((('testi', 'LÜLETAŞI'), ('kumas', 'KEÇE'), ('bakir', 'CAM'), ('lokum', 'MET HELVA'))): x = 9.5 + i * 3.3; dukkan(A, x, -35.6 - .06 * i, 0, 3.1, tur, z1(x, -34) + .02, 2.6, 2.6, i, ad)
    besik(A, 7.8, 21.2, -38.4, -35.2, z1(14, -35) + 2.8, 1.0, .4, alin='ahsap')
    for i, (x, z) in enumerate(((3.6, -39.6), (6.4, -40.4), (-10, -41))): yk = z1(x, z); A.lathe('ahsap', [(0, .74), (.45, .74), (.45, .7), (.05, .7), (.05, .04), (.28, 0), (0, 0)], (x, yk, z), 14); [bank(A, x + .9 * cos(q), z + .9 * math.sin(q), -q - pi / 2, yk, .9, 'ahsap') for q in (i, i + pi)]
    # külliye
    yatay(K, 'doseme', [(-19, -89), (13.8, -89), (13.8, -45.5), (-19, -45.5)], KY + .02); cami(K, -2, -74); medrese(K, I); imaret(K); K.push(tr(-2, KY, -55)); sadirvan(K, 'mermer', 0, 0); K.pop()
    ba = [(-6, -45), (-19, -45), (-19, -89), (14, -89), (14, -78)]; [parapet(K, a, b, KY, KY, .5, 1.3, T) for a, b in zip(ba, ba[1:])]; parapet(K, (3.4, -45), (14, -45), KY, KY, .5, 1.3, T); parapet(K, (14, -45), (14, -51), KY, KY, .5, 1.3, T); kemer(K, T, -3.0, .4, KY, KY + 2.8, .5, -45, et=.7); K.box(T, (-4.6, KY + 1.9, -45), (2.6, 3.8, .7)); K.box(T, (1.95, KY + 1.9, -45), (2.6, 3.8, .7)); [bank(K, x, z, q, KY + .02) for x, z, q in ((-9, -52, .8), (6, -52, -.8), (-12, -60, pi / 2), (10, -70, -pi / 2))]; levha(K, 5.5, -43.8, 0, z1(5.5, -43.8), 'KURŞUNLU|KÜLLİYESİ')
    # uzak evler ve kent
    k = 0
    while k < 120:
        a = r.random() * 2 * pi; d = r.uniform(66, 200); x, z = d * cos(a), -18 + d * math.sin(a)
        if z > 62 and r.random() < .6 or -96 < z < 60 and abs(x) < 52: continue
        evuzak(U, x, z, math.atan2(-x, -18 - z) + r.uniform(-.3, .3), r.uniform(8, 12), r.uniform(8, 10), r.choice((2, 2, 3)), 2.8, z1(x, z), tohum=k); k += 1
    N = Builder(); kent(N, 190, 5, lambda q: (q.uniform(-420, 420), q.uniform(150, 640)), zemin, (4, 11), .9); return {'sokak': A, 'kulliye': K, 'ic': I, 'uzak-ev': U, 'uzak-kent': N}
def serp(r):
    L = [(11, -12, -52, 13, .95), (12, 8.5, -60, 12, 1), (14, -15, -80, 9, .95), (14, 10, -84, 9, 1), (13, MX + 3.2, MZ - 4, 5, 1), (11, 3, 50, 10, 1), (4, -21, 10.5, 6, 1)]
    for _ in range(420):
        x, z = r.uniform(-260, 260), r.uniform(-300, 220)
        if abs(x) < 50 and -96 < z < 62: continue
        L.append((r.choice((4, 5, 11, 12, 7, 10, 8)), x, z, r.uniform(4.5, 10), r.uniform(.8, 1.05)))
    return L
DURAK = [('sokak', -4.6, z1(-4.6, 17), 17), ('cumba', -3.2, z1(-3, 9), 9), ('hatil', -5.4, z1(-5.4, -10), -10), ('konak', -6, z1(-6, -24), -24), ('dukkan', 12, z1(12, -33.2), -33.2), ('cami', -2, KY, -60.5), ('medrese', MX, KY, MZ + 4), ('luletasi', MX + 9.6, KY, MZ), ('imaret', -17, KY, -62)]
