"""Çeşnigir Köprüsü (Kırıkkale, Köprüköy): Kızılırmak üstünde Selçuklu köprüsü.
Ölçü: ~110 m uzun, 6 m geniş, 12 göz (3'ü üstte tahliye gözü), ana açıklık 18,60 m: https://kureansiklopedi.com/tr/detay/cesnigir-koprusu-7f5c9
Öteki gözlerin açıklığı, yol eğimi, kıyı ve çevre düzeni temsilîdir. Köprü x boyunca, akış z boyunca."""
from yer_kit import *
SINIR = [(-88, 44), (74, 44), (84, -40), (-88, -40)]; ISIK = {'kopru': (2560, 40), 'kiyi': (2304, 32)}; GUNES = ((-.5, .6, .62), 3.1, (1, .92, .8)); YASAK = {'koyu', 'su'}; TAVAN = 300; LK = 110.0; X0 = -55.0
W_ = (1, .9, .74); OX = lambda z: 3.5 * np.sin(np.asarray(z) * .013) + 10 * np.sin(np.asarray(z) * .0045)
yolk = lambda x: 4.7 + .5 * x / LK + 7.0 * math.exp(-((x - 67.3) / 27.0) ** 2) * min(1, x / 12, (LK - x) / 12) + 0
GOZ = [(a, b, y, 'sivri') for a, b, y in ((5.4, 10.2, 1.5), (13.2, 18.6, 1.2), (21.6, 27.6, .9), (30.6, 37.2, .9), (40.4, 47.4, 2.0), (50.4, 54.2, 3.0), (58.0, 76.6, .4), (80.6, 87.0, 2.2), (90.2, 95.8, 1.4))]; UST = [(48.1, 49.9, 6.4, 7.5, 'sivri'), (55.2, 57.0, 7.6, 8.9, 'sivri'), (77.6, 79.6, 7.6, 8.8, 'sivri')]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); u = x - OX(z) + 0; g = fgur(x * .05, z * .05, 0, 3); ks = 5.0 * np.sin(z * .05 + 1); kd = 3.0 * np.sin(z * .07)
    bat = np.where(np.abs(z) < 9, 0, 1) * 0; w = -4.2 + 8.75 * yumusak((-u - 40 + ks * yumusak((np.abs(z) - 6) / 10)) / 13); e = -4.2 + 9.35 * yumusak((u - 42 + kd * yumusak((np.abs(z) - 6) / 10)) / 11); h = np.where(u < 0, w, e); r = np.hypot(x - 8, z)
    s = 1.4 * yumusak((-u - 44) / 3) * yumusak((56.5 + u) / 3) * yumusak((9 - np.abs(z - 3)) / 4); h = np.where((u < -40) & (u > -57), np.maximum(h - 0 * s, 0) * 0 + h, h)
    yk = yumusak((np.abs(z) - 4) / 9); dg = yumusak((u - 57) / 34) * (13 + 8 * fgur(x * .02, z * .02, 0, 4)) * (1 - .9 * (1 - yumusak((np.abs(z - 2) - 3) / 10)) * yumusak((95 - u) / 30)); h = h + dg * (u > 0)
    h = h + yumusak((-u - 90) / 120) * (9 + 6 * fgur(x * .012, z * .012, 0, 4)) * (u < 0) + .35 * g * yumusak((np.abs(u) - 44) / 5) * yk; uz = yumusak((r - 260) / 900); return h + uz * (150 * (.45 + .55 * fgur(x * .0022, z * .0022, 0, 5))) * yumusak((np.abs(u) - 60) / 200)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
YOL = [([(-86, 17), (-78, 12), (-68, 4), (-61, .4), (-56.5, 0)], 4.2), ([(56.5, 0), (62, .2), (70, 3), (80, 8), (90, 10)], 4.2), ([(-72, 7), (-66, 16), (-61, 23), (-57, 24)], 2.0), ([(-60, 22.4), (-54.5, 15), (-50.4, 9.5), (-47.4, 5), (-47.2, -4)], 1.8), ([(66, 1.4), (69, -7), (67, -14), (62.5, -18)], 1.6)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); g = karis(linr('#7f8446'), linr('#b09f62'), n); g = karis(g, linr('#8f8372'), yumusak((.86 - ny) / .2) * .8); g = karis(g, linr('#8d8166'), yumusak((1.5 - y) / 1.4) * (y < 2)); return karis(g, linr('#a99a7c'), yumusak((.5 + .5 * n - yolu(x, z)) / .5) * .8)
ARAZI = dict(cx=0, cz=0, yari=96, R=2300, n=280, mal='cim', isik=90)
def kano(B, x, y, z, yaw, c):
    B.push(yercer(x, z, yaw, y)); n = 14; U_ = np.linspace(-1, 1, n + 1); f = lambda u, v, s: (2.1 * u, .02 + .42 * v ** 1.6 + .16 * abs(u) ** 3, s * .42 * max(0, 1 - abs(u) ** 2.4) * v ** .5); V_ = (0, .1, .4, 1)
    for a, b in zip(U_, U_[1:]):
        for s in (-1, 1): [(B.face(c, [f(a, p, s), f(b, p, s), f(b, q, s), f(a, q, s)], toward=V(0, -.3, s * 99), smooth=True)) for p, q in zip(V_, V_[1:])]
        B.face('koyuahsap', [f(a, .45, -1), f(b, .45, -1), f(b, .45, 1), f(a, .45, 1)], toward=V(0, 99, 0))
    for s in (-1, 1): B.tube('ahsap', [f(u, 1, s) for u in U_], .03, 5)
    [B.box('ahsap', (q, .36, 0), (.24, .04, .6)) for q in (-.8, .7)]; B.tube('ahsap', [(-.9, .47, .1), (.9, .47, -.05)], .02, 5); B.box('ahsap', (1.05, .47, -.06), (.4, .02, .16)); B.pop()
def model():
    K, A, U = Builder(), Builder(), Builder(); r = random.Random(11); mat = 'kesme'
    M, _ = cerceve((X0, 0), (X0 + LK, 0)); K.push(M); taskopru(K, mat, LK, 6.0, yolk, GOZ, -4.4, 'arnavut', .78, 2.1, 1.7, UST, 'kirectasi'); X = np.linspace(0, LK, 74)
    for s in (-1, 1): [K.face('kirectasi', [(a, yolk(a) - .24, s * 3.12), (b, yolk(b) - .24, s * 3.12), (b, yolk(b) - .02, s * 3.12), (a, yolk(a) - .02, s * 3.12)], toward=V(a, yolk(a), s * 99)) for a, b in zip(X, X[1:])]; [K.face('kirectasi', [(a, yolk(a) + dy, s * 3.0), (b, yolk(b) + dy, s * 3.0), (b, yolk(b) + dy, s * 3.12), (a, yolk(a) + dy, s * 3.12)], toward=V(a, 99 if dy > -.1 else -99, s * 3)) for a, b in zip(X, X[1:]) for dy in (-.24, -.02)]
    K.pop()
    for x in (X0, X0 + LK):                                                               # başlangıç ve bitiş kolları: yola açılan kanat duvarları
        s = -1 if x < 0 else 1; [parapet(K, *((((x, q * 2.85), (x + s * 5.5, q * 4.4)) if s * q < 0 else ((x + s * 5.5, q * 4.4), (x, q * 2.85)))), *((z1(x, q * 2.85) + .0, z1(x + s * 5.5, q * 4.4)) if s * q < 0 else (z1(x + s * 5.5, q * 4.4), z1(x, q * 2.85))), .5, 1.6, mat) for q in (-1, 1)]; yatay(K, 'arnavut', [(x - s * .1, -2.7), (x - s * .1, 2.7), (x + s * 3, 3), (x + s * 3, -3)], yolk(0 if x < 0 else LK) + .012)
    for i, (p, w) in enumerate(EG): yolser(A, z1, p, w, 'arnavut' if i < 2 else boya('#b7a27c', 'kum'), .09 - .012 * i, 4)
    U.face('su', [(-420, 0, -1800), (420, 0, -1800), (420, 0, 1800), (-420, 0, 1800)], [(-42, -180), (42, -180), (42, 180), (-42, 180)], toward=V(0, 999, 0))
    # kıyı: çay bahçesi terası, kanolar, iskele
    tx, tz = -62, 27; ty = z1(-66, 23) + .1; A.box('parke', (tx, ty - .06, tz), (13, .14, 9)); [A.box('ahsap', (tx + a, ty - 1.6, tz + b), (.2, 3.0, .2)) for a in (-6.2, -2, 2, 6.2) for b in (-4.2, 0, 4.2)]; A.box('ahsap', (tx, ty - .22, tz), (13.1, .2, 9.1)); korkuluk(A, [(tx + 6.4, ty, tz - 1.5), (tx + 6.4, ty, tz + 4.4), (tx - 6.4, ty, tz + 4.4)], 1.0)
    A.push(tr(tx, ty, tz)); [A.box('ahsap', (a, 1.4, b), (.16, 2.8, .16)) for a in (-6, -2, 2, 6) for b in (-.6, 4.2)]; [A.box('ahsap', (0, 2.78, b), (12.6, .16, .16)) for b in (-.6, 1.8, 4.2)]; [A.box('eski-ahsap', (-6.2 + i * .31, 2.92, 1.8), (.09, .1, 5.6)) for i in range(41)]
    for i, (a, b) in enumerate(((-4.4, 1), (-.6, 2.6), (3.6, .8), (4.2, 3.2))):
        A.lathe('ahsap', [(.06, 0), (.06, .7), (.48, .72), (.48, .76), (0, .76)], (a, 0, b), 16); [(A.lathe('cam', [(.02, .765), (.03, .78), (.022, .81), (.032, .85)], (a + q * .22, 0, b + .1 * q), 8), A.lathe('kirmizi', [(.055, .765), (.06, .772), (0, .772)], (a + q * .22, 0, b + .1 * q), 10)) for q in (-1, 1)]
        for q in (0, 2.1, 4.2): A.push(tr(a + .85 * cos(q + i), 0, b + .85 * math.sin(q + i)) @ ry(-q - i - pi / 2)); A.box(('eski-ahsap', 'ahsap')[i % 2], (0, .44, 0), (.4, .05, .4)); [A.box('ahsap', (e * .17, .22, f * .17), (.04, .44, .04)) for e in (-1, 1) for f in (-1, 1)]; A.box('ahsap', (0, .72, -.19), (.4, .5, .04)); A.pop()
    A.pop()
    for i, (x, z, y) in enumerate(((-47.4, 18.6, .7), (-48.2, 21.4, .8), (-49.6, 24.4, 1.0))): kano(A, x, max(.05, z1(x, z)) + .02, z, .3 + .2 * i, boya(('#b23a2e', '#d08a2f', '#2f6d7a')[i], 'sac'))
    kano(A, -34, -.12, 26, 1.2, boya('#3f7a4a', 'sac')); A.box('parke', (-44.4, .55, 14.4), (9.5, .1, 1.9)); [A.box('ahsap', (-44.4 + a, -1.2, 14.4 + b), (.16, 3.6, .16)) for a in (-4.4, 0, 4.4) for b in (-.85, .85)]; [A.tube('ahsap', [(-49.4, .6, 14.4 + b), (-39.7, .6, 14.4 + b)], .05, 5) for b in (-.92, .92)]
    levha(A, -75, 15.6, .7, z1(-75, 15.6), 'ÇEŞNİGİR KÖPRÜSÜ|KÖPRÜKÖY'); [bank(A, x, z, q, z1(x, z)) for x, z, q in ((-72, 20, .8), (60, -19.6, 0), (-55.4, 19.6, 1.3))]
    # granit kayalıklar (doğu kıyı) ve su içi kayalar
    for i in range(300):
        u, z = r.uniform(36, 110), r.uniform(-90, 90); x = u + float(OX(z))
        if float(yolu(np.array(x), np.array(z))) < 2.4 or abs(z) < 5 and x < 62 or abs(x - 62) < 6 and abs(z + 18) < 4: continue
        q = r.choice((.5, .8, 1.3, 2.0, 3.2)) * (.8 if u < 48 else 1); kayac(A, 'granit' if False else 'kayalik', x, z1(x, z) + q * .1, z, q, q * r.uniform(.5, .95), i, 9 if q < 1.2 else 15)
    for i in range(70): z = r.uniform(-80, 80); x = -44 + float(OX(z)) + r.uniform(-4, 3); (abs(z) > 6 and not 10 < z < 29) and kayac(A, 'kayalik', x, z1(x, z) + .05, z, r.uniform(.25, .7), None, i, 8)
    f = lambda q: (lambda x, z: None if abs(z) < 30 and x > -150 or abs(x) < 130 else (x, z))(q.uniform(-420, -100), q.uniform(-260, 220)); kent(U, 60, 7, f, zemin, (1, 2), .1); return {'kopru': K, 'kiyi': A, 'uzak-koy': U}
def serp(r):
    L = []
    for _ in range(330):
        z = r.uniform(-420, 420); s = r.choice((-1, -1, 1)); u = s * r.uniform(47, 78 if r.random() < .6 else 300); x = u + float(OX(z))
        if float(yolu(np.array(x), np.array(z))) < 3.4 or abs(z) < 8 and abs(x) < 64 or (-71 < x < -50 and 8 < z < 33) or (u > 0 and r.random() < .6) or (52 < x < 80 and -26 < z < 10): continue
        L.append((r.choice((13, 13, 8, 9, 4, 5)) if s < 0 else r.choice((15, 10, 4, 15)), x, z, r.uniform(5, 12) if s < 0 else r.uniform(1.4, 5), r.uniform(.85, 1)))
    for _ in range(3400):
        x, z = r.uniform(-92, 92), r.uniform(-48, 50); u = x - float(OX(z))
        if abs(u) < 45 or float(yolu(np.array(x), np.array(z))) < .3 or (abs(z) < 4 and abs(x) < 62) or (-52 < x < -42 and -8 < z < 14) or (-69 < x < -55 and 22 < z < 32): continue
        L.append((r.choice(('ot', 'ot', 'kuruot', 'cicek', 'egrelti') if x < 0 else ('kuruot', 'kuruot', 'ot')), x, z, r.uniform(.25, .7), r.uniform(.85, 1.08)))
    return L
BAS = (-78, z1(-78, 14.5), 14.5, -1.15)
DURAK = [('ad', -73.4, z1(-73.4, 13.6), 13.6), ('gozler', -57, z1(-57, 17), 17), ('alt', -47.2, z1(-47.2, 1), 1), ('ana', X0 + 67.3, yolk(67.3), 0), ('yol', X0 + 30, yolk(30), 0), ('kaya', 63, z1(63, -17), -17)]
