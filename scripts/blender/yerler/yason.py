"""Yason Burnu: Hagios Nikolaos Kilisesi ve deniz kıyısı. Kilisenin dışı ve çevresindeki çim gerçek taramadır (ihafotogrametri, CC BY 4.0).
Doğu (apsis) = -z, kuzey = -x. İçerisi KÜRE Ansiklopedi'deki tanıma göre (üç nef, üç apsis, küçük kubbe), ölçüleri taramanın dış ölçüsüne uyduruldu. Fener ve kıyı temsilîdir."""
from yer_kit import *
W_ = (1, .92, .8); BAS = (15, -.6, 33, .38); SINIR = [(-46, 66), (58, 60), (58, -58), (-46, -60)]; ISIK = {'ic': (2048, 40), 'kiyi': (2048, 24)}; GUNES = ((.5, .66, .56), 3.0, (1, .94, .84)); TAVAN = 90; YASAK = {'koyu', 'deniz', 'su'}; YSU = -5.6
TARAMA = ['kilise']; TARAMA_DETAY = ['kilise']; M_T = ry(1.7284) @ tr(36.86, -15.05, 43.96)
TARAMA_KUR = dict(kilise=dict(M=M_T.tolist(), ucgen=66000, doku=4096, mesafe=.01, sil=lambda x, y, z, r, g, b: ((np.abs(x) < .56) & (y > -.12) & (y < 1.95) & (z < .35) & (z > -2)) | ((np.abs(x) < 4.4) & (z < -1.0) & (z > -14) & (y < 5))))
G_ = [[-.82, -.5, -.45, -.4, -.4, -.15, .0, .05, .15], [-.81, -.53, -.51, -.42, -.4, -.15, -.01, .05, .15], [-.46, -.61, -.61, -.48, -.21, -.03, .1, .05, .19], [-.45, -.64, -.63, -.5, -.3, -.2, -.15, .03, .12], [-.45, -.66, -.6, -.5, -.3, -.25, -.26, -.12, -.01], [-.56, -.73, -.62, -.5, -.3, -.3, -.29, -.22, -.18], [-.63, -.71, -.66, -.5, -.3, -.35, -.37, -.32, -.2], [-.73, -.76, -.69, -.55, -.5, -.4, -.37, -.32, -.25], [-.9, -.89, -.74, -.66, -.61, -.35, -.35, -.31, -.28], [-.99, -1.01, -.9, -.82, -.77, -.44, -.39, -.37, -.3], [-1.0, -1.0, -.95, -.9, -.91, -.6, -.44, -.44, -.35]]; G_ = np.array(G_)   # taramadan okunan çim kotları: x -16..16, z -28..12, 4 m
def _cim(x, z):
    a, b = np.clip((x + 16) / 4, 0, 7.999), np.clip((z + 28) / 4, 0, 9.999); i, j = a.astype(int), b.astype(int); u, v = a - i, b - j; return (G_[j, i] * (1 - u) + G_[j, i + 1] * u) * (1 - v) + (G_[j + 1, i] * (1 - u) + G_[j + 1, i + 1] * u) * v
def kiyi(x, z):
    """Kıyıya uzaklık: kara artı"""
    a = x + 47 + 5 * np.sin(z * .09) + 3 * np.sin(z * .21 + 1); b = 61 + .35 * np.maximum(x, 0) - z + 4 * np.sin(x * .11); c = z + 56 + .4 * np.maximum(x, 0) + 4 * np.sin(x * .1 + 2); return np.minimum(a, np.minimum(b, c))
ICI = np.array([(-23.2, 4.5), (-16.9, -28.5), (16.9, -21.6), (11.6, 14.2)])
def _ici(x, z):
    d = np.full(np.shape(x), 1e9)
    for (a, b), (c, e) in zip(ICI, np.roll(ICI, -1, 0)): n = np.array([-(e - b), c - a]); n = n / np.hypot(*n); d = np.minimum(d, -((x - a) * n[0] + (z - b) * n[1]))
    return np.where(np.ones_like(d, bool), d, d)
_SG = 1 if float(_ici(np.array(0.), np.array(-8.))) > 0 else -1
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = kiyi(x, z); h = _cim(x, z) + .25 * fgur(x * .06, z * .06, 0, 2) * yumusak((np.hypot(x, z + 7) - 26) / 8); h = h - 7.5 * yumusak((7 - d) / 11) ** 1.1 + .7 * fgur(x * .25, z * .25, 0, 4) * yumusak((9 - np.abs(d - 1)) / 6)
    i = _SG * _ici(x, z) if False else np.minimum.reduce([x * 0 + 1e9]); h = np.where(_ice(x, z) > .8, h - .35, h); k = yumusak((x - 90) / 260); return h + 46 * k * (.6 + .5 * fgur(x * .006, z * .006, 0, 5)) * (d > 0)
def _ice(x, z):
    d = np.full(np.shape(x), 1e9)
    for (a, b), (c, e) in zip(ICI, np.roll(ICI, -1, 0)): n = np.array([-(e - b), c - a]); n = n / np.hypot(*n); s = np.sign((0 - a) * n[0] + (-8 - b) * n[1]); d = np.minimum(d, s * ((x - a) * n[0] + (z - b) * n[1]))
    return d
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
YOLLAR = [([(60, 40), (38, 38), (20, 36), (12, 26), (5, 15), (1, 9)], 2.4), ([(12, 26), (-6, 26), (-20, 28), (-32, 30)], 1.8), ([(-23, 27.6), (-29, 14), (-33, 0), (-35, -10)], 1.6)]; EG, yolu = yolag(YOLLAR)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); d = kiyi(x, z); g = karis(linr('#5f7f38'), linr('#86954a'), n); g = karis(g, linr('#5c5a55'), yumusak((6 - d + 2 * n) / 4)); return karis(g, linr('#8a7455'), yumusak((.5 + .5 * n - yolu(x, z)) / .5) * .8 * (d > 5))
ARAZI = dict(cx=2, cz=2, yari=66, R=2000, n=250, mal='cim', isik=90)
def ton(B, mat, x0, x1, z0, z1_, y, n=14, yon='z'):
    c, r = (x0 + x1) / 2, (x1 - x0) / 2; A = np.linspace(0, pi, n + 1); f = (lambda a, z: (c + r * cos(a), y + r * math.sin(a), z)) if yon == 'z' else (lambda a, z: (z, y + r * math.sin(a), c + r * cos(a)))
    for a, b in zip(A, A[1:]): m = V(*f(pi / 2, (z0 + z1_) / 2)); m[1] = y; B.face(mat, [f(a, z0), f(b, z0), f(b, z1_), f(a, z1_)], [(r * a, z0), (r * b, z0), (r * b, z1_), (r * a, z1_)], toward=m, smooth=True)
def ic(B):
    S_, K = 'siva', 'kesme'; hx, z0, z9 = 4.02, -.95, -14.1; R = 1.75; ZD = -9.6; YT = 4.3; YK = 2.35; wd = 1.02; Z = [-2.9, -5.4, ZD + R, ZD - R]
    pen = lambda Zs, f: [dict(x0=f(q) - .32, x1=f(q) + .32, y0=2.25, y1=3.3, b='kemer', k=8) for q in Zs]; kp = dict(x0=hx - wd / 2, x1=hx + wd / 2, y0=0, y1=1.92); PW = pen((-2.4, -9.6, -13.1), lambda q: z0 - q); PE_ = pen((-2.2, -9.7, -13.1), lambda q: q - z9); ap = [dict(x0=hx + c - r, x1=hx + c + r, y0=0, y1=h, b='kemer', k=14) for c, r, h in ((-2.9, .8, 2.2), (0, 1.45, 3.0), (2.9, .8, 2.2))]
    f1 = lambda q: YT + math.sqrt(max(0, R * R - (q - hx) ** 2)) if abs(q - hx) < R else 3.45 + math.sqrt(max(0, 1.02 ** 2 - (abs(q - hx) - 3.0) ** 2))
    M, L = cerceve((hx, z0), (-hx, z0)); B.push(M); duvar(B, S_, L, 0, 6.2, [kp, dict(x0=hx - .32, x1=hx + .32, y0=4.75, y1=5.35, b='kemer', k=8)]); icpen(B, dict(x0=hx - .32, x1=hx + .32, y0=4.75, y1=5.35, b='kemer', k=8), .4, K); soveler(B, K, kp, .2, .08, alt=False); soge(B, K, kp, 1.0, esik=False); yatay(B, K, [(kp['x0'], .02), (kp['x1'], .02), (kp['x1'], -1.3), (kp['x0'], -1.3)], .01); B.pop()
    M, L = cerceve((-hx, z9), (hx, z9)); B.push(M); duvar(B, S_, L, 0, 6.2, ap); [soveler(B, K, o, .18, .06, alt=False) for o in ap]; B.pop()
    for (a, b), P in ((((-hx, z0), (-hx, z9)), PW), (((hx, z9), (hx, z0)), PE_)): M, L = cerceve(a, b); B.push(M); duvar(B, S_, L, 0, 6.2, P); [icpen(B, o, .5, K, True) for o in P]; B.pop()
    yatay(B, 'doseme', [(-hx, z9), (hx, z9), (hx, z0), (-hx, z0)], 0)
    for c, r, h in ((-2.9, .8, 2.2), (0, 1.45, 3.0), (2.9, .8, 2.2)):
        d = z9; A = np.linspace(0, pi, 15); y0 = .16; B.box(K, (c, y0 / 2, d - r / 2), (2 * r, y0, r)); [B.face(S_, [(c + r * cos(a), 0, d - r * math.sin(a)), (c + r * cos(b), 0, d - r * math.sin(b)), (c + r * cos(b), h, d - r * math.sin(b)), (c + r * cos(a), h, d - r * math.sin(a))], [(r * a, 0), (r * b, 0), (r * b, h), (r * a, h)], toward=V(c, 1, d), smooth=True) for a, b in zip(A, A[1:])]
        E_ = np.linspace(0, pi / 2, 7); [B.face(boya('#a9bcc4', 'siva') if c == 0 else S_, [(c + r * cos(e) * cos(a), h + r * math.sin(e), d - r * cos(e) * math.sin(a)), (c + r * cos(e) * cos(b), h + r * math.sin(e), d - r * cos(e) * math.sin(b)), (c + r * cos(g) * cos(b), h + r * math.sin(g), d - r * cos(g) * math.sin(b)), (c + r * cos(g) * cos(a), h + r * math.sin(g), d - r * cos(g) * math.sin(a))][: 4], [(a, e), (b, e), (b, g), (a, g)], toward=V(c, h, d), smooth=True) for a, b in zip(A, A[1:]) for e, g in zip(E_, E_[1:])]
        w = .2 if c else .3; B.push(tr(c, 0, d - r + .02)); o = dict(x0=-w, x1=w, y0=1.5 if c else 1.8, y1=2.1 if c else 2.8, b='kemer', k=8); soveler(B, K, o, .1, .05); B.face('isik-gun', [(-w, o['y0'], .03)] + [(x, ust(o, x), .03) for x in kenar(o)] + [(w, o['y0'], .03)], toward=V(0, 1, 99)); [B.box('demir', (0, o['y0'] + .2 + .25 * i, .05), (2 * w, .025, .025)) for i in range(4)]; B.pop()
    for s in (-1, 1):
        for i, q in enumerate(Z): sutun(B, K, s * R, q, 0, YK, .25, 'korint' if i > 1 else 'mukarnas' if False else 'sade', seg=16)
        zz = [z0] + Z[:3]
        def ark(za, zb, top):   # kemerli ara duvar (iki yüz), za > zb
            l = za - zb; o = dict(x0=.24, x1=l - .24, y0=YK, y1=YK + .02, b='kemer', k=14); rr = l / 2 - .24
            if rr > 1.1: o['b'] = 'kemer'
            for t in (-1, 1):
                a, b = (((s * R + t * .22, za), (s * R + t * .22, zb)) if t > 0 else ((s * R + t * .22, zb), (s * R + t * .22, za))); M, L = cerceve(a, b); B.push(M); duvar(B, S_, L, YK, top, [o], adim=.5); B.pop()
            M, L = cerceve((s * R + .22, za), (s * R + .22, zb)); B.push(M); soge(B, K, dict(o, y0=YK - .02), .44, esik=False); B.pop()
        for za, zb in zip(zz, zz[1:]): ark(za, zb, YT)
        ark(Z[3], z9, YT); ton(B, S_, *sorted((s * 1.97, s * 4.02)), Z[2] + 0, z0, 3.45, 12); ton(B, S_, *sorted((s * 1.97, s * 4.02)), z9, Z[3], 3.45, 12)
        for zq, yon in ((Z[2], 1), (Z[3], -1)):                                              # kubbe gözünün yan kolları: enine tonoz ve alın duvarları
            c = s * 3.0; [B.face(S_, [(p, 3.45 + math.sqrt(max(0, 1.025 ** 2 - (p - c) ** 2)), zq), (q, 3.45 + math.sqrt(max(0, 1.025 ** 2 - (q - c) ** 2)), zq), (q, YT + 1.8, zq), (p, YT + 1.8, zq)], toward=V(c, 5, ZD)) for p, q in zip(np.linspace(c - 1.02, c + 1.02, 13), np.linspace(c - 1.02, c + 1.02, 13)[1:])]
        ton(B, S_, ZD - R, ZD + R, *sorted((s * 1.75, s * 4.02)), YT, 16, 'x')
    [B.box(K, (s * R, (YK + YT) / 2, q), (.46, YT - YK, .46)) for s in (-1, 1) for q in (Z[2], Z[3])]   # kubbe ayakları: ara duvarların açık uçlarını kapatır
    ton(B, S_, -R, R, Z[2], z0, YT, 18); ton(B, S_, -R, R, z9, Z[3], YT, 18); pandantif(B, S_, 0, ZD, YT, R)
    B.lathe(S_, [(R, 0), (R, 1.1)], (0, YT + R, ZD), 32, inward=True); B.lathe(K, [(R + .02, 0), (R - .1, .05), (R - .1, .16), (R + .02, .2)], (0, YT + R - .02, ZD), 32, inward=True); B.lathe(boya('#9fb4be', 'siva'), [(R * cos(t), 1.1 + 1.6 * math.sin(t)) for t in np.linspace(0, pi / 2, 9)], (0, YT + R, ZD), 32, inward=True)
    for i in range(8): a = (i + .5) / 8 * 2 * pi; B.push(tr(math.sin(a) * (R - .03), YT + R + .3, ZD + cos(a) * (R - .03)) @ ry(a + pi)); o = dict(x0=-.16, x1=.16, y0=0, y1=.5, b='kemer', k=6); B.face('isik-gun', [(-.16, 0, 0)] + [(x, ust(o, x), 0) for x in kenar(o)] + [(.16, 0, 0)], toward=V(0, 0, 9)); soveler(B, K, o, .06, .04); B.pop()
    kandillik(B, 0, ZD, 4.6, .8, 8); [bank(B, s * .85, q, 0, 0, 1.3, 'ahsap') for s in (-1, 1) for q in (-3.6, -4.8, -6.0)]; B.box('mermer', (0, .55, z9 + .1), (1.2, .78, .7)); B.box('ahsap', (-3.3, .6, -5.3), (.5, 1.2, .5)); B.box('levha', (-3.3, 1.35, -5.25), (.8, .5, .05), (-.5, 0, 0)); [B.lathe('krem', [(.03, .5), (.03, .9), (0, .91)], (2.9 + dx, 0, z9 + .6 + dz), 6) for dx, dz in ((0, 0), (.12, .1), (-.12, .08), (.05, -.12))]; B.lathe('pirinc', [(.18, 0), (.05, .06), (.05, .45), (.3, .5), (.3, .54), (0, .52)], (2.9, 0, z9 + .6), 16)
LAMBA = [(0, 3.6, -3.4, 60, W_, .3), (0, 4.4, -9.6, 60, W_, .3), (-3, 2.7, -7, 28, W_, .2), (3, 2.7, -7, 28, W_, .2), (0, 2.6, -13.4, 30, W_, .2), (-3, 2.6, -13, 14, W_, .2), (3, 2.6, -13, 14, W_, .2)]
def model():
    I, K, U = Builder(), Builder(), Builder(); r = random.Random(6); ic(I)
    y = z1(0, 1.2); K.box('kesme', (0, -.2, .75), (1.7, .4, 1.5)); K.box('kesme', (0, -.42, 1.75), (2.1, .3, .7))
    for i, (p, w) in enumerate(EG): q = p[_ice(p[:, 0], p[:, 1]) < 0]; len(q) > 2 and yolser(K, z1, q, w, boya('#b09a78', 'kum'), .04 + .01 * i, 3)
    # fener
    x, z = -35.5, 31; y = z1(x, z); K.lathe('beyaz', [(1.9, -1.4), (1.9, .5), (1.6, .6), (1.15, 6.6), (1.5, 6.8), (1.5, 7.1), (0, 7.1)], (x, y, z), 24); K.lathe('kirmizi', [(1.42, 2.4), (1.32, 4.2)], (x, y, z), 24); K.lathe('cam', [(.7, 7.1), (.7, 8.4)], (x, y, z), 12); K.lathe('isik-sari', [(0, 7.4), (.24, 7.6), (.24, 8.0), (0, 8.2)], (x, y, z), 12); K.lathe('kirmizi', [(.95, 8.4), (.8, 8.6), (.1, 9.1), (0, 9.5)], (x, y, z), 16); [K.tube('demir', [(x + 1.4 * cos(a), y + 7.1, z + 1.4 * math.sin(a)), (x + 1.4 * cos(a), y + 8.0, z + 1.4 * math.sin(a))], .03, 5) for a in np.arange(14) / 14 * 2 * pi]; K.lathe('demir', [(1.37, 7.97), (1.43, 7.97), (1.43, 8.03), (1.37, 8.03)], (x, y, z), 28); K.push(yercer(x, z, 1.9, y)); K.box('koyu', (0, 1.55, 1.52), (.8, 1.9, .1)); K.box('ahsap', (0, 1.5, 1.54), (.72, 1.8, .1)); K.pop()
    # seyir yeri: deniz kıyısında ahşap teras
    x, z = -35.6, -11.5; y = z1(x, z) + .25; K.push(yercer(x, z, -pi / 2, y)); K.box('parke', (0, 0, 0), (7, .12, 5)); [K.box('ahsap', (a, -.7, b), (.16, 1.5, .16)) for a in (-3.3, 0, 3.3) for b in (-2.3, 2.3)]; korkuluk(K, [(-3.4, .06, -2.4), (-3.4, .06, 2.4), (3.4, .06, 2.4), (3.4, .06, -2.4)], 1.0); K.pop(); K.push(yercer(x, z, -pi / 2, y)); K.push(tr(-1.8, .06, 1.0)); K.box('ahsap', (0, .45, 0), (1.9, .07, .45)); [K.box('ahsap', (s * .7, .21, 0), (.1, .42, .36)) for s in (-1, 1)]; K.pop(); K.pop()
    levha(K, 8.6, 14.6, .5, z1(8.6, 14.6), 'YASON KİLİSESİ|Hagios Nikolaos'); levha(K, -31.8, 26.2, 1.0, z1(-31.8, 26.2), 'YASON BURNU'); [bank(K, a, b, c, z1(a, b)) for a, b, c in ((-28, 21, 1.2), (21, 32, .3), (19, -24, -1.2))]; cardak(K, 30, 30, -.4, z1(30, 30))
    # kıyı kayaları
    for i in range(520):
        a = r.uniform(-62, 60); b = r.uniform(-74, 78); d = float(kiyi(np.array(a), np.array(b)))
        if not -9 < d < 5.5 or math.hypot(a + 35.6, b + 11.5) < 5: continue
        q = r.choice((.5, .8, 1.2, 1.8, 2.6)) * (1.2 if d < 0 else .8); kayac(K, 'bazalt' if r.random() < .6 else 'kayalik', a, max(z1(a, b), YSU - .8) + q * .12, b, q, q * r.uniform(.5, .9), i, 8)
    for x0, y0_, x9, y9 in ((22, -30, 40, -34), (24, 4, 25, -26)): iritas(K, 'moloz', (x0, y0_), (x9, y9), .9, .7, 4, lambda a, b: z1(a, b), 2, .8, .4)
    U.face('deniz', [(-3200, YSU, -3200), (3200, YSU, -3200), (3200, YSU, 3200), (-3200, YSU, 3200)], [(-160, -160), (160, -160), (160, 160), (-160, 160)], toward=V(0, 999, 0)); return {'ic': I, 'kiyi': K, 'uzak-deniz': U}
def serp(r):
    L = []
    for _ in range(260):
        a, b = r.uniform(24, 420), r.uniform(-260, 260)
        if yolu(np.array(a), np.array(b)) < 5 or kiyi(np.array(a), np.array(b)) < 7 or (a < 44 and r.random() < .7): continue
        L.append((r.choice((4, 5, 10, 11, 12, 7)), a, b, r.uniform(4, 9), r.uniform(.8, 1.02)))
    for _ in range(3400):
        a, b = r.uniform(-46, 60), r.uniform(-60, 64)
        if yolu(np.array(a), np.array(b)) < .3 or kiyi(np.array(a), np.array(b)) < 6 or _ice(np.array(a), np.array(b)) > -.4: continue
        L.append((r.choice(('ot', 'ot', 'kuruot', 'cicek')), a, b, r.uniform(.2, .5), r.uniform(.85, 1.08)))
    return L
DURAK = [('yason', -31, z1(-31, 24.5), 24.5), ('nikolaos', 1.5, -.7, 8), ('nef', 0, 0, -2.4), ('kubbe', 0, 0, -9.2), ('sit', 5.6, 0, -18.5)]
