"""Manazan Mağaraları (Karaman, Taşkale): killi kireçtaşı yamaca elle oyulmuş beş katlı yerleşim. Kat adları: kum kale, at meydanı, ölüler meydanı.
Kaynak: https://kureansiklopedi.com/tr/detay/manazan-magaralari-2eed8 · Plan yayını bulunamadı: oda ölçüleri, merdivenler ve cephe temsilîdir. Üstteki iki kata yalnız dışarıdan bakılır."""
from yer_kit import *
G_ = 2.2; SUT = (-8.4, -2.8, 2.8, 8.4); KAT = 4.6; BAS = (6.5, 0, 34, .22); SINIR = [(-46, 44), (46, 44), (46, 3), (17, 3), (17, -15), (-14, -15), (-14, 3), (-46, 3)]
ISIK = {'yar': (2304, 32), 'ic': (2560, 40)}; GUNES = ((.45, .72, .55), 3.1, (1, .93, .82)); YASAK = {'koyu', 'su'}; ADIM = .2; TAVAN = 200; W_ = (1, .91, .78); T, O_ = 'tuf', 'tuf-oda'
LAMBA = [(x, 2.2, -3.6, 34, W_, .2) for x in (-9, -3, 3.4, 9.5)] + [(x, 2.1, -8.4, 42, W_, .2) for x in (-8.5, -2, 5)] + [(14.8, 2.3, -3.4, 14, W_, .15), (14.8, 6.9, -9, 26, W_, .15)] + [(x, 7.9, z, 60, W_, .25) for x in (-3.5, 3, 9.5) for z in (-10.4, -5)] + [(-9.8, 7.0, -12.4, 14, W_, .15), (-9.8, 11.3, -7.4, 22, W_, .15)] + [(x, 11.3, -3.6, 30, W_, .2) for x in (-9, -3, 3, 9)] + [(x, 11.6, -9.6, 46, W_, .22) for x in (1.8, 8)]
LAMBA = [(x, y, z, e * 1.9, c, r) for x, y, z, e, c, r in LAMBA]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); n = fgur(x * .05, z * .05, 0, 3); ax = np.abs(x); r = np.hypot(x, z); o = .4 * n * yumusak((np.hypot(x * .5, z - 14) - 6) / 10) - .05 * np.maximum(0, z - 16) * yumusak((z - 16) / 20) - .9 * np.exp(-((z - 58 - 5 * np.sin(x * .03)) / 5) ** 2) + .05 * np.maximum(0, z - 70) + 1.1 * yumusak((5 - z) / 5) * yumusak((ax - 4) / 8) * (1 + n)
    o = o * (1 - yumusak((6 - np.maximum(ax - 3, z - 3)) / 5) * (z < 9)); ic = (z < .6) & (ax < 78); o = np.where(ic & (ax < 20), -1.4, o); pl = 27 + 5 * fgur(x * .012, z * .012, 0, 4) + 1.4 * fgur(x * .05, z * .05, 0, 6); k = yumusak((-z - 15) / 3.5); yan = yumusak((ax - 58) / 60) * yumusak((30 - z) / 62)
    uz = yumusak((r - 240) / 900) * (85 + 70 * fgur(x * .0022, z * .0022, 0, 5)); return np.maximum(o * (1 - k) + pl * k, pl * yan * (ax > 58)) + uz * yumusak((np.abs(z - 40) - 60) / 200)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: (np.abs(x) < 17.5) & (z < .4) & (z > -18.6)
YOL = [(egri([(10, 46), (6.5, 34), (3, 20), (.6, 9), (0, 1.2)]), 2.4), (egri([(3, 20), (-9, 14), (-21, 11)]), 1.7)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .035, z * .035, 0, 1); g = karis(linr('#7d7f48'), linr('#b3a06c'), n); g = karis(g, linr('#c0ac84'), yumusak((.88 - ny) / .2) * .85); g = karis(g, linr('#5f7a35'), np.exp(-((z - 58 - 5 * np.sin(x * .03)) / 11) ** 2) * .8); return karis(g, linr('#b9a27a'), yumusak((.6 + .5 * n - yolu(x, z)) / .6) * .9)
ARAZI = dict(cx=0, cz=12, yari=84, R=2200, n=250, mal='cim', isik=80)
def kem(w, h, y=0): return dict(x0=-w / 2, x1=w / 2, y0=y, y1=y + h - w / 2, b='kemer')
def ac(o, c): return dict(o, x0=o['x0'] + c, x1=o['x1'] + c)
def gz(B, x, za, zb, y, w=1.1, h=2.05): B.push(tr(x, y + .004, zb)); soge(B, O_, kem(w, h), zb - za); B.pop()
def gx(B, xa, xb, z, y, w=1.1, h=2.05): B.push(yercer(xb, z, pi / 2, y + .004)); soge(B, O_, kem(w, h), xb - xa); B.pop()
def odaw(B, x0, x1, z0, z1, y, h, D, zem=O_):
    """D: [(duvar, X ya da Z, w, h, taban payı)] dünya ölçüsünde açıklıklar"""
    f = dict(n=lambda c: c - x0, s=lambda c: x1 - c, w=lambda c: z1 - c, e=lambda c: c - z0); A = {}
    for k, c, w, hh, dy in D: A.setdefault(k, []).append(ac(kem(w, hh, y + dy), f[k](c)))
    oda(B, x0, x1, z0, z1, y, y + h, O_, zem, O_, A)
def arkosol(B, x, z, yaw, y, w=1.9, d=.95):
    B.push(yercer(x, z, yaw, y)); o = dict(x0=-w / 2, x1=w / 2, y0=.5, y1=.62, b='kemer'); [kemer(B, O_, -w / 2, w / 2, .5, .62, .1, .05, b='kemer', et=.14, ayak=False)]; K = kenar(o); P = [(o['x0'], .5)] + [(q, ust(o, q)) for q in K] + [(o['x1'], .5)]; B.face('koyu', [(a, b, .012) for a, b in P], toward=V(0, 1, 99)); B.box(O_, (0, .27, .22), (w, .46, .42)); B.box('tuf', (0, .52, .22), (w + .08, .07, .5)); B.pop()
def yemlik(B, x, z, yaw, y, L):
    B.push(yercer(x, z, yaw, y)); n = max(2, round(L / 1.3)); B.box(O_, (0, .32, .3), (L, .64, .58)); B.box('koyu', (0, .643, .3), (L - .2, .012, .34)); [B.box(O_, (-L / 2 + L * i / n, .72, .3), (.16, .26, .6)) for i in range(n + 1)]; [B.tube('demir', [(-L / 2 + L * (i + .5) / n + .07 * cos(t), 1.2 + .07 * math.sin(t), .03) for t in np.linspace(0, 2 * pi, 9)], .012, 5) for i in range(n)]; B.pop()
def model():
    Y_, I, U = Builder(), Builder(), Builder(); r = random.Random(4); dl = [(yercer(0, 0, 0, 0), 2.0, 3.25)] + [(yercer(x, 0, 0, k * KAT + (.55 if k else .75)), 1.8, 2.5) for k in range(5) for x in SUT if k or abs(x) > 4]
    yar(Y_, T, [(x, 6 * yumusak((abs(x) - 30) / 40) * -1 + 1.2 * math.sin(x * .1) * yumusak((abs(x) - 13) / 10)) for x in np.arange(-78, 79, 3.)], -.6, lambda s: 28 + 3 * float(fgur(s * .035, 0, 0, 2)) - 9 * yumusak((abs(s - 78) - 40) / 38), 5, delik=dl, amp=1.25, egim=.05, ad=1.25, tepe=19, ak=1.9, tabaka=.6)
    for i, (M, W, H) in enumerate(dl):                                                    # oyulmuş kapı ve pencereler
        Y_.push(M); o = kem(1.24, 2.15) if i == 0 else kem(1.0, 1.55, .3); Y_.push(tr(-W / 2, 0, 0)); duvar(Y_, T, W, -.7 if i == 0 else 0, H, [ac(o, W / 2)]); Y_.pop(); y = M[1, 3]; x = M[0, 3]; k = round(y / KAT); acik_ = i == 0 or k in (0, 2) or (k == 1 and x > -4)
        soge(Y_, O_, o, G_ if acik_ else 1.1); acik_ or Y_.box('koyu', (0, 1.2, -1.12), (1.5, 2.6, .02)); i and Y_.box(T, (0, .22, .04), (1.5, .12, .2)); Y_.pop()
    for i, x in enumerate((-19, -23.5, -28, 19.5, 25, 31)): kayac(Y_, T, x, z1(x, 5) + .2, 5 + r.uniform(-1.5, 2), r.uniform(1.0, 2.4), None, i, 12)
    [kayac(Y_, T, x, z1(x, z) + .05, z, q, None, 40 + i, 8) for i, (x, z, q) in enumerate((r.choice((-1, 1)) * r.uniform(4, 44), r.uniform(2.5, 14), r.choice((.25, .4, .7))) for _ in range(46))]
    for i, (p, w) in enumerate(YOL): yolser(Y_, z1, p, w, boya('#bfa981', 'kum'), .07 - .02 * i, 4)
    Y_.box(T, (0, -.1, .75), (2.6, .24, 1.7)); levha(Y_, 8.4, 28, .3, z1(8.4, 28), 'MANAZAN|MAĞARALARI'); bank(Y_, -21, 9.6, 0, z1(-21, 9.6)); bank(Y_, 2, 25, 1.9, z1(2, 25))
    # 1. kat · kum kale
    odaw(I, -12, 12, -5, -G_, 0, 2.5, [('s', 0, 1.24, 2.15, 0), ('s', -8.4, 1.0, 1.55, 1.05), ('s', 8.4, 1.0, 1.55, 1.05), ('n', -8.4, 1.1, 2.0, 0), ('n', -2, 1.1, 2.0, 0), ('n', 5, 1.1, 2.0, 0), ('e', -3.4, 1.1, 2.05, 0)], 'kum')
    for x, a, b, d in ((-8.4, -11.2, -5.4, 6), (-2, -4.6, 1.2, 5.4), (5, 2, 10.4, 6.4)): gz(I, x, -5.6, -5, 0, 1.1, 2.0); odaw(I, a, b, -5.6 - d, -5.6, 0, 2.4, [('s', x, 1.1, 2.0, 0)], 'kum' if x < 4 else O_)
    I.lathe('kum', [(1.9, 0), (1.3, .34), (.6, .72), (0, .86)], (-9.4, 0, -9.6), 22, (0, 0, 0)); [kup(I, x, z, 0, h, h * .4) for x, z, h in ((3, -11, 1.2), (4.1, -11.2, 1.0), (5.2, -11.1, 1.25), (9.4, -10.6, .9), (9.5, -9.4, 1.1))]; [(I.lathe('koyu', [(.42, .012), (0, .012)], (x, 0, z), 18), I.lathe(O_, [(.42, 0), (.44, .1), (.6, .08), (.66, 0)], (x, 0, z), 18)) for x, z in ((7.2, -8), (8.4, -7.4), (6.2, -9.4))]
    I.box(O_, (-1.6, .24, -10.55), (5.6, .48, .9)); [I.lathe('seramik', [(.0, .5), (.09, .5), (.15, .62), (.08, .78), (.1, .84), (0, .82)], (x, 0, -10.6), 14) for x in (-3.2, -2.5, .3)]
    # 1 → 2 merdiven kuyusu (doğu)
    gx(I, 12, 14, -3.4, 0); odaw(I, 14, 15.6, -13, -2.3, 0, 7.4, [('w', -3.4, 1.1, 2.05, 0), ('w', -12.2, 1.1, 2.05, KAT)]); merdiven(I, O_, 14, 15.6, -4.2, -11.5, 0, KAT); I.box(O_, (14.8, KAT - .5, -12.25), (1.6, 1.0, 1.5)); gx(I, 13, 14, -12.2, KAT)
    # 2. kat · at meydanı
    odaw(I, -7, 13, -13, -G_, KAT, 3.8, [('s', x, 1.0, 1.55, .85) for x in SUT[1:]] + [('e', -12.2, 1.1, 2.05, 0), ('w', -12.3, 1.1, 2.05, 0)], 'toprak'); [(I.box(O_, (x, KAT + 1.9, -7.6), (1.15, 3.8, 1.15)), I.box(O_, (x, KAT + .2, -7.6), (1.4, .4, 1.4)), I.box(O_, (x, KAT + 3.6, -7.6), (1.55, .4, 1.55))) for x in (-2, 3, 8)]; [I.box(O_, (3, KAT + 3.68, z), (20, .24, .5)) for z in (-7.6,)]
    yemlik(I, 3, -13, 0, KAT, 14); yemlik(I, 13, -6.6, -pi / 2, KAT, 6.5); [I.lathe('kuruot' if False else boya('#c2a45a', 'kum'), [(.8, 0), (.62, .3), (.3, .5), (0, .56)], (x, KAT, z), 14) for x, z in ((-5.6, -4), (-4.6, -3.3))]; I.lathe(O_, [(.7, 0), (.7, .55), (.52, .55), (.48, .25), (0, .25)], (11.4, KAT, -10.4), 20)
    # 2 → 3 merdiven kuyusu (batı)
    gx(I, -9, -7, -12.3, KAT); odaw(I, -10.6, -9, -13.2, -5.4, KAT, 7.0, [('e', -12.3, 1.1, 2.05, 0), ('s', -9.8, 1.1, 2.0, KAT)]); merdiven(I, O_, -10.6, -9, -11.6, -6.2, KAT, 2 * KAT); I.box(O_, (-9.8, 2 * KAT - .5, -5.8), (1.6, 1.0, .8)); gz(I, -9.8, -5.4, -5, 2 * KAT, 1.1, 2.0)
    # 3. kat · ölüler meydanı
    y = 2 * KAT; odaw(I, -12, 12, -5, -G_, y, 2.5, [('s', x, 1.0, 1.55, .85) for x in SUT] + [('n', -9.8, 1.1, 2.0, 0), ('n', 5, 1.3, 2.05, 0)]); gz(I, 5, -5.8, -5, y, 1.3, 2.05); odaw(I, -1, 11, -13.4, -5.8, y, 2.9, [('s', 5, 1.3, 2.05, 0)])
    [arkosol(I, x, -13.4, 0, y) for x in (.6, 3.4, 6.6, 9.4)]; [arkosol(I, -1, z, pi / 2, y) for z in (-11.4, -8.4)]; [arkosol(I, 11, z, -pi / 2, y) for z in (-11.4, -8.4)]; [arkosol(I, x, -5, 0, y, 1.7) for x in (-5.8, -2.6, 1.6)]
    for x, z in ((2.6, -9.4), (4.2, -9.4), (6.6, -9.4), (8.2, -9.4)): [I.box(T, (x + s * .43, y + .05, z), (.12, .12, 2.1)) for s in (-1, 1)]; [I.box(T, (x, y + .05, z + s * 1.0), (.74, .12, .12)) for s in (-1, 1)]; I.box(O_, (x, y + .02, z), (.74, .04, 1.9))
    I.push(tr(5, y, -13.35)); [I.box(T, (0, 1.95, .03), (a, b, .05)) for a, b in ((.12, .74), (.5, .12))]; I.pop()
    for i, (a, b) in enumerate(((-78, 1), (78, -1))): yar(U, T, [(a - b * q, -14 - q * .55 * 1) for q in (np.arange(150, -1, -6.) if b > 0 else np.arange(0, 151, 6.))], -2, lambda s: 22 + 4 * float(fgur(s * .03, 0, 0, 9)), 8 + i, amp=2.2, egim=.16, ad=3.2, tepe=26)
    f = lambda q: (lambda x, z: None if abs(z - 60) < 22 else (x, z))(q.uniform(-330, -120), q.uniform(-30, 200)); kent(U, 90, 5, f, zemin, (1, 2), .0); return {'yar': Y_, 'ic': I, 'uzak-koy': U}
def serp(r):
    L = []
    for _ in range(260):
        x = r.uniform(-240, 240); z = 58 + 5 * math.sin(x * .03) + r.gauss(0, 8)
        if float(yolu(np.array(x), np.array(z))) < 3 or z < 44 and abs(x) < 30: continue
        L.append((r.choice((8, 9, 13, 4, 5)), x, z, r.uniform(6, 14), r.uniform(.85, 1)))
    for _ in range(90):
        x, z = r.uniform(-120, 120), r.uniform(5, 48)
        if float(yolu(np.array(x), np.array(z))) > 4 and (abs(x) > 14 or z > 26): L.append((r.choice((15, 15, 10, 4)), x, z, r.uniform(1.4, 4.2), r.uniform(.85, 1)))
    for _ in range(3000):
        x, z = r.uniform(-48, 48), r.uniform(2.5, 48)
        if float(yolu(np.array(x), np.array(z))) > .3: L.append((r.choice(('ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.22, .6), r.uniform(.85, 1.08)))
    return L
BAS = (6.5, z1(6.5, 34), 34, .22)
DURAK = [('yamac', 3, z1(3, 20), 20), ('giris', 0, 0, -3.4), ('kumkale', -8.4, 0, -8), ('kuyu', 14.8, 0, -3.4), ('meydan', 0, KAT, -10), ('oluler', 5, 2 * KAT, -7.2), ('pencere', -2.8, 2 * KAT, -3.2)]
