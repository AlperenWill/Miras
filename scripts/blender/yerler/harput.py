"""Harput Kalesi ve Ulu Cami (Elazığ): kireçtaşı kayalık üstünde surlu düzlük, bayraklı yuvarlak kule ve büyük burç, rampalı giriş, kazı alanları, kayaya oyulmuş sarnıç-zindan; kuzeyde eğik tuğla minareli cami.
Kaynak: docs/KAYNAKCA.md. Kale surunun ve caminin dış çizgisi OpenStreetMap'ten 1:1, caminin ayak düzeni TDV planından. Cami kaleye yaklaştırıldı (gerçekte ~270 m, burada ~110 m); kot farkları, sarnıcın yeri ve derinliği, saray ile mahalle duvarları temsilîdir. Kuzey = -z."""
from akd_kit import *
from oyma_kit import galeri, odac, yumin, izgara, yuzey
YASAK = {'koyu', 'su', 'cam'}; T1 = boya('#cdbea2', 'kesme'); T2 = boya('#c4b497', 'moloz'); T3 = boya('#dcd1ba', 'kesme'); BD = boya('#b99f7c', 'moloz'); KX = boya('#c4b7a0', 'kayalik'); KI = boya('#c9b08c', 'kayalik'); TG = boya('#d8b295', 'tugla'); TL = boya('#cbb79b', 'moloz'); TK = boya('#ddd2bd', 'kesme'); SG = boya('#7d8287', 'sac'); SK_ = boya('#8f3a35', 'sac'); SM = boya('#9aa3aa', 'sac'); AH = boya('#8a6040', 'ahsap'); DK = boya('#d5cbb8', 'doseme')
gy.TILE[KI] = 1.0; _yuz = yuzey
def yuzey(B, *a, **k):
    """oyma_kit.yuzey + izdüşüm ekseni çevredeki yüzlerin ortalamasından (titus.py)"""
    n0 = len(B.f); r_ = _yuz(B, *a, **k); G = {}; L = []
    for i in range(n0, len(B.f)): P = np.array([B.v[q] for q in B.f[i]], float); n = np.abs(sum(np.cross(p - P[0], q - P[0]) for p, q in zip(P[1:], P[2:]))); h = tuple(np.floor(P.mean(0) / .8).astype(int)); L.append((i, P, n / max(n.max(), 1e-9), h)); G[h] = G.get(h, 0) + n
    O = {h: sum(G.get((h[0] + x, h[1] + y, h[2] + z), 0) * (1 if x == y == z == 0 else .6) for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1)) for h in G}
    for i, P, n, h in L: e = int(np.argmax(O[h])); e = e if n[e] > .3 else int(np.argmax(n)); u, w = [(2, 1), (0, 2), (0, 1)][e]; B.uv[i] = [(p[u], p[w]) for p in P]
    return r_
# ---- plan: OSM sur çizgisi (dışı a→b yönünün sağında), yerel metre
KB = [(-24, -64), (-32, -46), (-37, -36), (-42, -28), (-38, -23), (-39, -10), (-45.5, 7), (-41, 21), (-21, 25)]
GD = [(-24, 42), (-28, 49), (-24, 69), (-25, 96), (-28, 110), (-5, 124), (10, 127), (18, 124), (46, 115), (62, 118), (95, 119), (108, 108), (135, 96), (143, 81), (130, 73), (108, 76), (92, 63), (79, 51), (75, 37), (67, 17), (57, 2), (46, -18), (15, -37), (19, -46), (-6, -63), (-16, -69)]
PL = KB + GD; OW = [(-42, -28), (-53, -27), (-53, -22), (-58, -15), (-55, -12), (-66, -4), (-63, 13), (-67, 25), (-60, 48), (-56, 57), (-43, 78), (-39, 95), (-42, 105), (-28, 110)]; PO = OW + GD[5:] + KB[:4]
PF = [(-128, -210), (-34, -210), (-24, -150), (-10, -96), (10, -78), (-20, -72), (-34, -44), (-40, -30), (-56, -30), (-62, -60), (-90, -90), (-128, -120)]
MX, MZ = -76, -165; H0 = 17.0; ZX, ZZ, ZD = 66.0, 92.0, 9.0   # sarnıcın girişi ve derinliği
KU = [(-42, 128), (-24, 151), (-15, 165), (-7, 185), (1, 207)]   # güneybatıya inen kuyruk sur
def HP(x, z): return H0 + 2.6 * np.exp(-(((x - 28) / 46) ** 2 + ((z - 34) / 44) ** 2)) - 1.2 * yumusak((x - 96) / 40)
def yolk(x, z):
    D, H = np.full(x.shape, 1e9), np.zeros(x.shape)
    for P, w in YK:
        for (a, b, c), (d, e, f) in zip(P, P[1:]): t = np.clip(((x - a) * (d - a) + (z - b) * (e - b)) / ((d - a) ** 2 + (e - b) ** 2), 0, 1); q = np.hypot(x - a - t * (d - a), z - b - t * (e - b)) - w / 2; m = q < D; D = np.where(m, q, D); H = np.where(m, c + (f - c) * t, H)
    return D, H
YK = [([(-47.6, -46, .4), (-47.6, -34, 1.4), (-47.6, -27, 2.0), (-47.4, -18, 3.4), (-49, -6, 5.4), (-53.4, 9, 7.4), (-53.6, 16, 8.2), (-49, 25, 9.8), (-38, 32, 12.2), (-24, 33.4, 15.2), (-14, 36, 17.6)], 3.4)]
YOL = [([(x, z) for x, z, y in YK[0][0]], 3.4), ([(MX - 21, MZ - 30), (MX - 21, MZ + 26), (MX - 8, MZ + 34), (-62, -112), (-50, -84), (-47.6, -46)], 4.4), ([(MX - 21, MZ + 26), (MX + 21, MZ + 26), (MX + 21, MZ - 10)], 3.6), ([(-50, -84), (-34, -88), (-14, -84)], 4), ([(-14, 36), (-9, 8), (-6, -14), (4, -28)], 3), ([(-14, 36), (2, 44.6), (58, 44.6), (61, 60), (61, 88), (62, 106)], 3), ([(62, 106), (42, 103), (22, 100), (-8, 84), (-14, 60), (-14, 36)], 2.6)]; EG, yk_ = yolag(YOL)
BAS = (-99, .1, -148, -2.0); TAVAN = 300; ADIM = .24; EGIM = .6
SINIR = [(-112, -204), (-48, -204), (-44, -140), (-26, -98), (-6, -86), (-14, -76), (-30, -72), (-36, -58), (-43, -34), (-44.6, -27), (-42, -20), (-43, -8), (-48.4, 8), (-43, 23.4), (-20, 27.4), (-18, 22), (-38, 18.4), (-43, 7), (-36, -10), (-35.4, -22), (-39, -27), (-34, -34), (-29, -45), (-21.4, -61), (-15.6, -66), (-7, -60.6), (16, -45), (12.4, -36), (44, -15.6), (55, 4), (65, 18), (73, 38), (77, 52.4), (91, 65.4), (107, 78.4), (129, 75.4), (140, 81.4), (133, 94), (107, 105.6), (94, 116.6), (62, 115.6), (46, 112.6), (18, 121.6), (10, 124.6), (-5, 121.6), (-25.4, 108), (-22.6, 96), (-21.6, 69), (-25.4, 49), (-22, 40), (-28, 38.4), (-46, 34), (-58, 20), (-59.4, 12), (-60, -2), (-52.6, -11), (-52.4, -20), (-50.6, -27), (-52, -42), (-62, -84), (-84, -108), (-112, -122)]
CK = [(ZX - .4, ZZ - 1.55), (ZX + 5.2, ZZ - 1.55), (ZX + 5.2, ZZ - 1.9), (ZX + 17, ZZ - 2.6), (ZX + 17, ZZ - 5), (ZX + 29.5, ZZ - 5), (ZX + 29.5, ZZ + 5), (ZX + 17, ZZ + 5), (ZX + 17, ZZ + 2.6), (ZX + 5.2, ZZ + 1.9), (ZX + 5.2, ZZ + 1.55), (ZX - .4, ZZ + 1.55)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = cokuz(x, z, PF); u = np.clip(d, 0, 1e9); gn = yumusak((z + 235) / 150)
    g = -(24 * yumusak(u / 60) + 40 * yumusak((u - 30) / 190)) * gn + (1 - gn) * yumusak(u / 420) * 46 + yumusak((u - 4) / 30) * (2.4 * fgur(x * .035, z * .035, 0, 1) + .7 * fgur(x * .16, z * .16, 0, 2))
    g = g - 130 * yumusak((z - 190) / 720) * gn; r = np.hypot(x, z); sr = 1 - np.abs(fgur(x * .012, z * .012, 0, 31)) * 1.5; yan = yumusak((np.abs(x - 40) - 170) / 110) * yumusak((420 - z) / 200) * yumusak((z + 170) / 120) * yumusak((560 - np.abs(x - 40)) / 200); g = g + yan * (44 + 26 * sr)   # iki yandaki vadinin karşı kayalıkları
    kd = yakinlik(np.array(KU, float), x, z)[0]; g = np.maximum(g, 5 - .165 * (z - 128) - .035 * kd ** 2 - .4 * kd)
    do = cokuz(x, z, PO); HT = np.interp(z, [-28, -6, 12, 50, 110], [2, 5, 7.4, 8.6, 11]); h = g + (HT - g) * (1 - yumusak(do / 15))
    dp = cokuz(x, z, PL); h = h + (HP(x, z) - h) * (1 - yumusak((dp - .1) / 2.4)); kir = yumusak((dp - 1) / 4) * yumusak((40 - dp) / 25) * (d > 1); h = h + kir * (1.3 * fgur(x * .13, z * .13, 0, 5) + .7 * np.abs(fgur(x * .33, z * .33, 0, 6)))
    a, k = yolk(x, z); w = yumusak((3.6 - a) / 2.9); h = h * (1 - w) + k * w; w = yumusak(1 - cokuz(x, z, CK) / .45); h = h - (ZD + 1.6) * w
    return h + yumusak((r - 2600) / 2600) * 620 * np.maximum(.25 + fgur(x * .0009, z * .0009, 0, 21), 0) + yumusak((-z - 420) / 900) * 120 * np.maximum(.4 + fgur(x * .002, z * .002, 0, 8), 0)
z1 = sf(zemin); _r = akrenk(yk_, None, .22, ot=('#8f9152', '#bfa96b'), tas='#c4b9a4', yol_='#cbbb9b', uz=('#a3a068', 420, 1000), kayak=(.86, .16))
def renk(x, z, y, ny):
    c = _r(x, z, y, ny); d = cokuz(x, z, PF); pk = yumusak((3 - d) / 8) * yumusak((-z - 74) / 14) * yumusak((yk_(x, z) - .1) / 1.2); c = karis(c, linr('#7f9150'), pk * .65); return c
ARAZI = dict(cx=0, cz=-40, yari=185, R=6200, n=500, duz=.8, mal='cim', isik=165)
ISIK = {'sur': (4096, 22), 'cami': (4096, 34), 'kazi': (4096, 26), 'zindan': (2048, 44)}; GUNES = ((-.55, .66, .36), 3.1, (1, .95, .86)); W_ = (1, .86, .66)
LAMBA = [(MX + x, 3.4, MZ + z, p, W_, .25) for x, z, p in ((-9, 7.6, 70), (0, 7.6, 70), (9, 7.6, 70), (-8, 13, 60), (0, 13, 60), (8, 13, 60), (-8, 18, 60), (.2, 18, 70), (8, 18, 60), (12, -3, 60), (12, -14, 60), (-12.4, -2, 60), (0, -13.6, 70), (0, -18.6, 60), (6.5, -4, 40), (-7.3, -4, 40))]
# ---- yardımcılar
def kis(a, b, e=.015): L = math.dist(a, b); u, v = (b[0] - a[0]) / L * e, (b[1] - a[1]) / L * e; return (a[0] + u, a[1] + v), (b[0] - u, b[1] - v)
def ac(c, w, h, b='duz', **q): return dict(x0=c - w / 2, x1=c + w / 2, y0=q.get('y0', 0), y1=h, b=b, **({'kor': q['kor']} if 'kor' in q else {}))
def dag(B, r, n, yer_, mats, a=(.3, .8), y=z1):
    for _ in range(n): x, z = yer_(r); s = (r.uniform(*a), r.uniform(.25, .5), r.uniform(.3, .6)); B.push(tr(x, y(x, z) + s[1] * .3, z) @ ry(r.uniform(0, 3.1)) @ rx(r.uniform(-.2, .2)) @ rz(r.uniform(-.2, .2))); B.box(r.choice(mats), (0, 0, 0), s); B.pop()
def enust(a, b, c, d): return max(z1(x, z) for x in np.linspace(a, b, 9) for z in np.linspace(c, d, 9))
def arsi(B, m, c, y, w_, n=15, w=.4, b='sivri', z=.05):
    """açıklığın çevresine tuğla ya da taş kemer kuşağı"""
    o = dict(x0=c - w_, x1=c + w_, y0=y, y1=y, b=b); K = np.linspace(o['x0'], o['x1'], n + 1); P = [(k, y + (w_ * 1.12 * (1 - (abs(k - c) / w_) ** 1.75) ** .8 if abs(k - c) < w_ else 0)) for k in c - w_ * np.cos(np.linspace(0, pi, n + 1))]
    for i_, ((a, p), (e, q)) in enumerate(zip(P, P[1:])): l = math.hypot(e - a, q - p); u, v = -(q - p) / l, (e - a) / l; B.push(tr((a + e) / 2 + u * w / 2, (p + q) / 2 + v * w / 2, z) @ rz(math.atan2(q - p, e - a))); B.box(m, (0, 0, .012 * (i_ % 2)), (l * (1 + .9 * w / w_) + .02, w, .1)); B.pop()
def cati(B, x0, x1, z0, z1_, h, mat, eg=.5, ara=5.):
    """kazı alanı koruma çatısı: çelik dikmeler, makaslar, oluklu sac"""
    xs, zs = np.linspace(x0, x1, max(2, round((x1 - x0) / ara) + 1)), np.linspace(z0, z1_, max(2, round((z1_ - z0) / 8) + 1)); Y = max(z1(x, z) for x in xs for z in zs) + h; zm = (z0 + z1_) / 2; f = lambda z: Y + eg * (1 - abs(z - zm) / ((z1_ - z0) / 2))
    for x in xs:
        for z in zs: b = z1(x, z) - .4; B.cyl('celik', (x, (b + f(z)) / 2, z), .07, f(z) - b, 8)
        for a, c in zip(zs, zs[1:]): B.tube('celik', [(x, f(a) - .06, a), (x, f(c) - .06, c)], .055, 6)
    for z in zs: B.tube('celik', [(x0, f(z) - .06, z), (x1, f(z) - .06, z)], .05, 6)
    for a, c in ((z0 - .7, zm), (zm, z1_ + .7)):
        ya, yc = (f(zm) if abs(q - zm) < .1 else Y - .7 * eg / ((z1_ - z0) / 2) for q in (a, c)); L = math.hypot(c - a, yc - ya); Q = [(x0 - .5, ya, a), (x1 + .5, ya, a), (x1 + .5, yc, c), (x0 - .5, yc, c)]; U = [(0, 0), (x1 - x0 + 1, 0), (x1 - x0 + 1, L), (0, L)]
        B.face(mat, [(p[0], p[1] + .05, p[2]) for p in Q], U, toward=V(x0, 9999, zm)); B.face(SM, Q, U, toward=V(x0, -9999, zm))
def sur():
    B = Builder(); r = random.Random(4); sd = lambda a, b, h, s, t=1.5, dip=9, m=T1, yik=.12, maz=False, O=(), **k: surd(B, z1, a, b, t, h, O, maz, s, m, T2, dip, yik, **k)
    # büyük burç kütlesi (batı/kuzeybatı yüzü): bayraklı yuvarlak kule, koyu moloz burç, ince yarım kule
    n = (KB[1][0] - KB[0][0], KB[1][1] - KB[0][1]); e = lambda t, o=0: (KB[0][0] + n[0] * t - o * n[1] / math.hypot(*n), KB[0][1] + n[1] * t + o * n[0] / math.hypot(*n))
    surd(B, z1, e(.10, 1.8), e(.78, 1.8), 7.4, (10.2, 11.0), [], False, 3, BD, BD, 20, .95, (H0, H0)); surd(B, z1, e(.24, 2.5), e(.62, 2.5), 2.4, (7.6, 7.2), [], False, 5, BD, BD, 20, .6, (H0, H0))
    for t, s in ((.2, .7), (.36, 1.0), (.5, .8), (.66, .6)): kayac(B, BD, e(t, -1.5)[0], H0 + 10.0, e(t, -1.5)[1], 2.0, .9 + s, int(t * 90))
    burcd(B, z1, -25.6, -68.2, 3.5, 7.6, 'yuvarlak', 0, T3, T3, 20, False, 1, H0); burcd(B, z1, *e(.95, 1.2), 2.3, 6.4, 'yuvarlak', 0, T1, T1, 19, False, 2, H0); bayrak(B, -25.6, H0 + 6.8, -68.2, 11, 5.2, .5)
    B.lathe(T2, [(3.4, -1.5), (3.3, 1.5), (2.5, 3.2), (.9, 4.2), (0, 4.4)], (*e(.62, 2.6)[:1], .4, e(.62, 2.6)[1]), 18)   # dibindeki kubbemsi örgü çıkıntı
    sd(e(1.0), KB[2], (3.4, 2.6), 6, 1.3, 5); sd(KB[2], KB[3], (2.6, 1.7), 7, 1.3, 5)
    for i, (a, b) in enumerate(zip([GD[-1], *GD[-2:-1]], [KB[0], GD[-1]])): sd(a, b, 4.2, 10 + i, 1.8, 14)
    # doğu suru: kademeli onarım duvarları ve köşeli burçlar
    E = GD[5:]; hs = [1.7, 1.5, 1.2, 1.1, 1.1, 1.2, 1.7, 2.1, 2.3, 2.5, 2.6, 2.6, 2.9, 2.4, 2.0, 2.2, 3.0, 3.6, 3.2, 3.6, 4.0]
    for i, (a, b) in enumerate(zip(E, E[1:])):
        m = max(1, round(math.dist(a, b) / 13)); q = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
        if i < len(E) - 2:
            for j in range(m): h = hs[min(i, len(hs) - 1)] + (.35 if j % 2 else 0); sd(q(j / m), q((j + 1) / m), h, 20 + i * 5 + j, 1.5, 10, T1 if (i + j) % 3 else T2)
    for i, (x, z, R, h, t) in enumerate(((17.5, -41, 3.6, 4.4, 'kare'), (48, -19, 3.4, 5.0, 'yuvarlak'), (57.5, 1, 3.4, 4.4, 'kare'), (67.6, 17, 3.2, 4.2, 'kare'), (76, 35, 3.6, 5.0, 'kare'), (80, 51, 3.0, 4.0, 'yuvarlak'), (109, 75, 3.4, 4.2, 'kare'), (141, 82, 4.0, 5.0, 'kare'), (108, 109, 3.2, 3.6, 'kare'), (15, 126.6, 3.4, 2.8, 'kare'))): burcd(B, z1, x, z, R, h, t, .3 * i, T1 if i % 2 else T3, T2, 12, False, i, float(HP(np.array(x), np.array(z))))
    # güneydoğu ve batı: iç sur kalıntısı
    for i, (a, b) in enumerate(zip(GD[:5], GD[1:5])): sd(a, b, (1.3, 1.6), 60 + i, 1.3, 6, T2)
    sd(KB[3], KB[4], (1.6, 2.4), 64, 1.3, 6); sd(KB[4], KB[5], (2.4, 2.6), 65, 1.3, 7); sd(KB[5], KB[6], (2.6, 3.4), 66, 1.4, 7); sd(KB[6], KB[7], (3.2, 2.4), 67, 1.3, 7); sd(KB[7], KB[8], (2.4, 1.6), 68, 1.3, 7)
    burcd(B, z1, -44.4, 7.6, 3.0, 4.6, 'kare', .25, T1, T2, 11, False, 9, H0)
    # dış sur ve giriş yapısı
    for i, (a, b) in enumerate(zip(OW[1:], OW[2:])): y = lambda p: float(np.interp(p[1], [-28, -6, 12, 50, 110], [2, 5, 7.4, 8.6, 11])); sd(a, b, (3.4, 3.4) if i < 5 else (2.4, 2.2), 80 + i, 1.4, 8, T1 if i % 2 else T3, yz=(y(a), y(b)))
    for i, (x, z, R, h, yb) in enumerate(((-54.2, -25.8, 2.7, 6.0, 2), (-41.6, -27.2, 2.4, 7.6, 2), (-65.4, -4, 2.6, 5.4, 5), (-65, 20, 3.0, 4.8, 7.4), (-58, 52, 2.8, 4.4, 8.6), (-40.6, 86, 2.8, 4.0, 10))): burcd(B, z1, x, z, R, h, 'kare', .1 * i, (T3, T1)[i % 2], T2, 10, i < 2, 40 + i, yb)
    def kapi(a, b, y, c, H, w=3.0, t=2.4):
        M, L = cerceve(*kis(a, b), y); B.push(M); nisduv(B, T3, L, -4, H, t, [dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=2.7, b='sivri', k=16)], som=T1, ustm=T2, esik=False); arsi(B, T1, c, 2.7, w / 2, 13, .42); m = max(3, int(L / 1.7)); [B.box(T1, ((i + .5) * L / m, H + .36, -.3), (.95, .8, .56)) for i in range(m)]; B.box(AH, (c - w / 2 + .12, 1.45, -t - .9), (.12, 2.8, 1.5)); B.box(AH, (c + w / 2 - .12, 1.45, -t - .9), (.12, 2.8, 1.5)); B.pop()
    kapi((-43.6, -26.6), (-51.8, -26.6), 1.95, 4.0, 6.4); kapi((-47.2, 9.2), (-62.6, 13.4), 7.5, 6.1, 6.0)
    sd((-60.6, 19), (-46, 41), (1.2, 1.3), 90, 1.1, 6, T2, yz=(8.6, 11.6)); sd((-46, 41), (-25, 46), (1.3, 1.6), 91, 1.1, 6, T2, yz=(11.6, 16.0))
    for i, (a, b) in enumerate(zip(KU, KU[1:])): sd(b, a, (2.2, 2.0), 95 + i, 1.3, 7, T2, .4)
    # kayalık yüzler: sur ile dip arası
    def kaya(P, o, y0, ust, s, amp=1.2, ad=1.25, eg=.10, tp=1.6):
        Q = []
        for i, p in enumerate(P): a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; l = math.dist(a, b); Q.append((p[0] - (b[1] - a[1]) / l * o, p[1] + (b[0] - a[0]) / l * o))
        yar(B, KX, Q, y0, ust - y0, s, amp=amp, egim=eg, ad=ad, tepe=tp, dip=3, sutun=.45)
    kaya([(-14, -70), (-25.6, -70.4), e(.1), e(.5), e(.9)], 3.6, -.6, 8.0, 1, .9, 1.2, .16); kaya([e(.9), KB[2], KB[3], KB[4]], 3.6, -.4, H0 + .3, 2, .9, 1.05, .06)
    kaya([KB[4], KB[5], (-43.6, 3)], 3.2, 3.4, H0, 3, .8, 1.1, .06); kaya([(-41, 22), (-31, 23.6), (-21, 25.6)], 2.9, 9, H0 + .2, 4, .6, 1.0, .05)
    kaya(GD[17:26] + [(-26, -69.4)], 5.4, -12, H0 - .6, 5, 1.2, 1.8, .03, 5.2); kaya(GD[5:18], 5.4, -11, H0 - 1.4, 6, 1.2, 2.0, .03, 5.2); kaya(OW[3:12], 4.4, -9, 5.4, 7, 1.0, 1.8, .06, 4)
    dag(B, r, 60, lambda q: (q.uniform(-39, -31) , q.uniform(-60, -33)), (T2, BD, KX), (.4, 1.2)); [kayac(B, KX, x, z1(x, z) - .3, z, R, R * .7, 200 + i) for i, (x, z, R) in enumerate(((-31, -74, 2.2), (-36, -66, 1.6), (-18, -76, 2.6), (-6, -72, 2.0), (-39.6, -46, 1.7), (-43.6, -34.6, 1.2), (28, -40, 3), (36, -34, 2.4), (-40, 40, 1.6), (-58, 34, 1.8)))]
    # park: yıkık kubbeli yapı, sınır taşları
    B.push(yercer(-64, -86, .3, z1(-64, -86))); B.lathe(TG, [(5.0, -1), (4.9, .9), (4.4, 1.8), (3.4, 2.7), (2.0, 3.2), (.9, 3.3), (0, 3.0)], (0, 0, 0), 22); B.box(T2, (0, .2, 0), (10.6, 1.0, 9.6)); B.pop(); dag(B, r, 26, lambda q: (-64 + q.uniform(-7, 7), -86 + q.choice((-1, 1)) * q.uniform(5, 6.6)), (T2, TG))
    levha(B, -41.6, -80, .5, z1(-41.6, -80), 'HARPUT|KALESİ'); levha(B, -51.0, -33, .5, z1(-51, -33), 'GİRİŞ'); [bank(B, x, z, y, z1(x, z)) for x, z, y in ((-30, -91.6, 0), (-20, -90, .1), (-56.6, -100, 1.1))]
    return B
# ---- Ulu Cami: planın piksel değerleri (TDV) 18 px = 1 m; üst = güney
PX, PZ = (lambda p: (336 - p) / 18), (lambda p: (456 - p) / 18)
def cami():
    B = Builder(); r = random.Random(12); HD, HU, HA = 6.2, 6.35, 1.7; B.push(tr(MX, 0, MZ)); x0, x1, z0, z1_ = -15.5, 15.5, -21.7, 21.7; t = 1.45
    pen = [dict(x0=c - .22, x1=c + .22, y0=4.3, y1=5.1, b='kemer') for c in (13.8, 18.0)]
    # dış duvarlar (a→b, dışı sağda)
    def dd(a, b, O): M, L = cerceve(a, b); B.push(M); nisduv(B, TL, L, -1.2, HD, t, O, icm=TL, som=TK, ustm=TL, uclar=False); B.pop()
    s = lambda z: z - z0; W = [dict(x0=s(-7.05) - 1.05, x1=s(-7.05) + 1.05, y0=0, y1=2.2, b='sivri', k=16), dict(x0=s(-13.1) - 1.8, x1=s(-13.1) + 1.8, y0=.0, y1=2.9, b='sivri', k=18, kor=1.3)] + [dict(x0=s(z) - .2, x1=s(z) + .2, y0=4.3, y1=5.1, b='kemer') for z in (7.6, 13, 18.1)]
    dd((x0, z0), (x0, z1_), W); dd((x0, z1_), (x1, z1_), [dict(x0=12.4 - x0 - .75, x1=12.4 - x0 + .75, y0=0, y1=2.3)]); dd((x1, z1_), (x1, z0), [dict(x0=z1_ - z - .2, x1=z1_ - z + .2, y0=4.3, y1=5.1, b='kemer') for z in (18.1, 13, 7.6)] + [dict(x0=z1_ + 14.8 - .95, x1=z1_ + 14.8 + .95, y0=0, y1=2.2, b='sivri', k=14)]); dd((x1, z0), (x0, z0), [dict(x0=c - .2, x1=c + .2, y0=4.2, y1=5.0, b='kemer') for c in (8, 15, 21)])
    M, _ = cerceve((x0, z0), (x0, z1_)); B.push(M); arsi(B, TG, s(-13.1), 2.9, 1.8, 21, .5); arsi(B, TK, s(-7.05), 2.2, 1.05, 13, .35)   # batı cephesi: minare kaidesini gösteren açıklık ve kapı
    for i in range(9): q = s(-13.1) - 1.6 + i * .4; B.box(T1, (q, 2.0 + .13 * (i % 2), -1.26), (.36, .1, .07)); B.box(T1, (q + .16, 2.06, -1.26), (.08, .24, .07)); B.box(T1, (q, 3.0 + .13 * (i % 2), -1.26), (.36, .1, .07))
    B.box(TK, (s(-13.1), 1.0, -1.24), (3.5, 2.0, .1)); B.pop()
    for x, z in ((x0, z0), (x0, z1_), (x1, z0), (x1, z1_)):
        for k in range(14): a, b = ((.95, .55), (.55, .95))[k % 2]; B.box(TK, (x - math.copysign(a / 2 - .04, x), .2 + k * .44, z - math.copysign(b / 2 - .04, z)), (a, .42, b))
    B.lathe(TL, [(1.75, -1), (1.75, 4.6), (1.2, 5.2), (0, 5.5)], (.2, 0, z1_), 16)   # mihrabın dışa taşan yarım yuvarlağı
    for z, w in ((-7.05, 2.1), (-14.8, 1.9)):
        X_ = -14.4 if z > -10 else 14.4; [B.box(AH, (X_ - math.copysign(.05, X_) * 9, 1.25, z + q * (w / 2 + .42)), (.08, 2.4, .84)) for q in (-1, 1)]
    B.box(AH, (12.4, 1.15, z1_ - .75), (1.5, 2.3, .1))
    # ayaklar ve kemerli duvarlar
    def sira(dz, P, x_, H, ust=TG, kes=()):
        """x boyunca sıra: P = ayakların (x0, x1) aralıkları; kes: duvarı yukarı uzatan aralık"""
        z_, zz = dz; P = sorted(P); D = zz - z_; B.push(tr(0, 0, zz)); [B.box(TK, ((a + b) / 2, HA / 2 - .05, -D / 2), (b - a, HA + .1, D)) for a, b in P]; O = [dict(x0=b - x_[0], x1=c - x_[0], y0=HA, y1=HA, b='sivri', k=16) for (a, b), (c, d) in zip(P, P[1:])]; L = x_[1] - x_[0]; B.push(tr(x_[0], 0, 0)); nisduv(B, ust, L, HA, H, D, O, som=TG, ustm=TL, uclar=True, esik=False); [arsi(B, TG, (o['x0'] + o['x1']) / 2, HA, (o['x1'] - o['x0']) / 2, 15, .3, z=.0) for o in O]; B.pop(); B.pop()
    def sirz(dx, P, z_, H, ust=TG):
        X0, X1 = dx; P = sorted(P, reverse=True); D = X1 - X0; [B.box(TK, ((X0 + X1) / 2, HA / 2 - .05, (a + b) / 2), (D, HA + .1, b - a)) for a, b in P]; M, L = cerceve((X1, z_[1]), (X1, z_[0])); B.push(M); O = [dict(x0=z_[1] - a, x1=z_[1] - d, y0=HA, y1=HA, b='sivri', k=16) for (a, b), (c, d) in zip(P, P[1:])]; nisduv(B, ust, L, HA, H, D, O, som=TG, ustm=TL, uclar=True, esik=False); [arsi(B, TG, (o['x0'] + o['x1']) / 2, HA, (o['x1'] - o['x0']) / 2, 15, .3, z=.0) for o in O]; B.pop()
    px = lambda *L: [(PX(b), PX(a)) for a, b in L]; I0, I1 = -14.03, 14.03; uc = [(I0, I0 + .35), (I1 - .35, I1)]; AV = 7.7
    sira((PZ(189), PZ(168)), px((124, 152), (195, 225), (267, 305), (361, 400), (436, 468), (513, 546)) + uc, (I0, I1), HU); sira((PZ(276), PZ(254)), px((135, 215), (236, 340), (361, 445), (467, 543)) + uc, (I0, I1), HU)
    sira((PZ(387), PZ(363)), px((163, 185), (245, 275), (334, 364), (413, 439), (499, 526)) + uc, (I0, I1), HU)
    zc = [(PZ(387) + .02, PZ(363)), (PZ(484), PZ(452)), (PZ(578), PZ(547)), (PZ(664), PZ(641) - .02)]; ZA, ZB = PZ(641) + .015, PZ(387) - .015
    for a, b in ((251, 275), (413, 432)): sirz((PX(b), PX(a)), [(ZA, ZA + .3)] + zc[1:3] + [(ZB - .3, ZB)], (ZA, ZB), AV, TL)
    sirz((PX(526), PX(504)), [(ZA, ZA + .3)] + zc[1:3] + [(ZB - .3, ZB)], (ZA, ZB), HU); Zn = -20.23
    sirz((PX(185), PX(163)), [(Zn, Zn + .4), (PZ(764), PZ(741)), (PZ(664), PZ(641))] + zc[1:3] + [(ZB - .3, ZB)], (Zn, ZB), HU)
    Xd = (PX(500), PX(185) - .015); sira((PZ(664), PZ(641)), px((244, 277), (334, 366), (413, 439)) + [(Xd[0], Xd[0] + .35), (Xd[1] - .35, Xd[1])], Xd, HU); sira((PZ(764), PZ(741)), px((244, 276), (334, 366), (416, 447)) + [(PX(515), PX(515) + .35), (Xd[1] - .35, Xd[1])], (PX(515), Xd[1]), HU)
    XA, XB = PX(413) + .02, PX(275) - .02   # avlu: iki dar yüzün üst duvarı
    for a, b in (((XA, PZ(387)), (XB, PZ(387))), ((XB, PZ(641)), (XA, PZ(641)))):
        yn = -1 if a[1] > 0 else 1; B.box(TL, ((XA + XB) / 2, (HU + AV) / 2, a[1] - yn * .4), (XB - XA, AV - HU, .8))
    # tonozlar
    k = boya('#ece6da', 'siva'); yt = 3.9
    def tx(z_, zz, a, b, mat=k): B.push(ry(pi / 2)); tonoz(B, mat, -zz, -z_, a, b, yt, 'sivri', 14); B.pop()
    tx(PZ(168), 20.25, I0, -2.05); tx(PZ(168), 20.25, 2.45, I1); tx(PZ(254), PZ(189), I0, I1); tx(PZ(363), PZ(276), I0, I1)
    tonoz(B, TG, PX(163), I1, -20.25, PZ(387), yt, 'sivri', 14); tonoz(B, TG, PX(251), PX(185), PZ(641), PZ(387), yt, 'sivri', 14); tonoz(B, TG, PX(504), PX(432), PZ(641), PZ(387), yt, 'sivri', 14); tonoz(B, TG, I0, PX(526), PZ(641), PZ(387), yt, 'sivri', 14)
    tx(PZ(741), PZ(664), Xd[0], Xd[1], TG); tx(-20.25, PZ(764), I0, Xd[1], TG)
    # mihrap önü: iki kemer, kubbe
    for c in (-1.75, 2.15): B.push(tr(c - .3, 0, 0)); M, L = cerceve((.6, 20.23), (.6, PZ(168) + .015)); B.push(M); nisduv(B, TG, L, 0, 6.6, .6, [dict(x0=.35, x1=L - .35, y0=0, y1=2.6, b='sivri', k=18)], som=TK, ustm=TL, uclar=False, esik=False); B.pop(); B.pop()
    cz = (PZ(168) + 20.25) / 2; damgoz(B, TG, .2, cz, 1.67, 2.13, 1.66, 5.5, 32, True); B.push(tr(.2, 0, cz)); kubbe(B, None, 0, 0, 5.5, 1.66, TG, 1.9, 32, .3); B.pop(); [B.box(TG, (.2, 6.2, cz + q), (3.3, 1.4, .1)) for q in (-2.1, 2.1)]
    for x, w in ((.2, 1.9),):
        B.push(tr(x, 0, 20.22) @ ry(pi)); B.box(TG, (-1.25, 1.7, .1), (.7, 3.4, .22)); B.box(TG, (1.25, 1.7, .1), (.7, 3.4, .22)); B.box(TG, (0, 3.6, .1), (3.2, .5, .22)); arsi(B, TG, 0, 2.0, .85, 13, .3, z=.16); B.box(k, (0, 1.6, .02), (1.8, 3.2, .06)); [B.box(boya('#2f8f9a', 'cini'), (0, q, .215), (3.0, .07, .02)) for q in (3.42, 3.8)]; B.box('koyu', (0, 1.0, .06), (.02, .02, .02)); B.pop()
    B.push(tr(-3.4, 0, 19.7)); [B.box(AH, (0, .11 + i * .11, -2.4 + i * .3), (.8, .22 + i * .22, .3)) for i in range(8)]; [B.box(AH, (q, 1.35, -1.2), (.05, .9, 2.8), (-.62, 0, 0)) for q in (-.42, .42)]; B.pop()   # sade minber (temsilî)
    # döşeme
    H_ = 'hali'; yatay(B, H_, [(I0, PZ(387)), (I1, PZ(387)), (I1, 20.24), (I0, 20.24)], .05)
    for a, b, c, d, m in ((I0, PX(432) , PZ(664), PZ(387), H_), (PX(251), I1, PZ(664), PZ(387), H_), (I0, I1, -20.24, PZ(664), H_), (PX(432), PX(251), PZ(664), PZ(387), DK)): yatay(B, m, [(a, c), (b, c), (b, d), (a, d)], .05)
    for x in (-15.0, 15.0): yatay(B, DK, [(x - .75, (-7.05 if x < 0 else -14.8) - 1.05), (x + .75, (-7.05 if x < 0 else -14.8) - 1.05), (x + .75, (-7.05 if x < 0 else -14.8) + 1.05), (x - .75, (-7.05 if x < 0 else -14.8) + 1.05)], .045)
    B.lathe(TK, [(1.05, 0), (1.05, .5), (.95, .56), (.75, .56), (.75, .3), (0, .3)], (0, .05, PZ(478)), 8); yatay(B, 'su', [(.74 * cos(q * pi / 4), PZ(478) + .74 * math.sin(q * pi / 4)) for q in range(8)], .5)
    # ahşap perdeler: kuzey sırasının iki açıklığı
    for a, b in ((334, 277), (413, 366)): c, w = PX((a + b) / 2), (a - b) / 18; B.box(AH, (c, 1.0, PZ(652)), (w - .06, 1.9, .07)); [B.box(boya('#6d4528', 'ahsap'), (c - w / 2 + (i + .5) * w / 6, 1.0, PZ(652) + .045), (.05, 1.8, .03)) for i in range(6)]
    # avizeler
    for x, z in ((0, 7.6), (-8, 7.6), (8, 7.6), (0, 13), (0, -13.6), (12, -8)): B.cyl('celik', (x, 4.6, z), .012, 2.4, 5); B.lathe('altin', [(.5, 3.3), (.54, 3.36), (.5, 3.42)], (x, 0, z), 18); [B.lathe('isik-sari', [(0, 0), (.05, .04), (.05, .12), (0, .17)], (x + .52 * cos(q * pi / 4), 3.4, z + .52 * math.sin(q * pi / 4)), 6) for q in range(8)]
    # çatı: kurşuni sac, avluda cam örtü
    X0, X1, Z0, Z1 = x0 - .75, x1 + .75, z0 - .75, z1_ + .75; a0, a1, b0, b1 = XA - 1.3, XB + 1.3, PZ(641) - .5, PZ(387) + .8; Y, T = HD + .12, 7.85; O_ = [(X0, Z0), (X1, Z0), (X1, Z1), (X0, Z1)]; I_ = [(a0, b0), (a1, b0), (a1, b1), (a0, b1)]
    for i in range(4):
        p, q, u, v = O_[i], O_[(i + 1) % 4], I_[(i + 1) % 4], I_[i]; d = V(q[0] - p[0], 0, q[1] - p[1]); L = np.linalg.norm(d); d /= L; n = V(-d[2], 0, d[0]); g = lambda c, y: ((V(c[0] - p[0], 0, c[1] - p[1]) @ d), abs(V(c[0] - p[0], 0, c[1] - p[1]) @ n)); P = [(p[0], Y, p[1]), (q[0], Y, q[1]), (u[0], T, u[1]), (v[0], T, v[1])]; B.face(SG, P, [g((c[0], c[2]), 0) for c in P], toward=V(0, 9999, 0))
        B.face(SG, [(p[0], Y - .16, p[1]), (q[0], Y - .16, q[1]), (q[0], Y, q[1]), (p[0], Y, p[1])], out=V(0, Y, 0)); m = max(2, int(L / 1.1)); [B.tube(SG, [(p[0] + (q[0] - p[0]) * i_ / m, Y + .03, p[1] + (q[1] - p[1]) * i_ / m), (v[0] + (u[0] - v[0]) * i_ / m, T + .03, v[1] + (u[1] - v[1]) * i_ / m)], .025, 4) for i_ in range(1, m)]
    B.face(AH, [(X0, Y - .16, Z0), (X1, Y - .16, Z0), (X1, Y - .16, z0 + .0), (X0, Y - .16, z0 + .0)], toward=V(0, -999, 0)); B.face(AH, [(X0, Y - .16, z1_), (X1, Y - .16, z1_), (X1, Y - .16, Z1), (X0, Y - .16, Z1)], toward=V(0, -999, 0)); B.face(AH, [(X0, Y - .16, z0), (x0, Y - .16, z0), (x0, Y - .16, z1_), (X0, Y - .16, z1_)], toward=V(0, -999, 0)); B.face(AH, [(x1, Y - .16, z0), (X1, Y - .16, z0), (X1, Y - .16, z1_), (x1, Y - .16, z1_)], toward=V(0, -999, 0))
    zz = np.linspace(b0, b1, 9); xm = (a0 + a1) / 2
    for z in zz: B.tube('beyaz', [(a0, T, z), (xm, T + 1.0, z), (a1, T, z)], .045, 6); B.tube('beyaz', [(a0, T, z), (a1, T, z)], .035, 6); [B.tube('beyaz', [(xm + q * 1.4, T, z), (xm + q * 1.4, T + 1.0 - 1.4 / ((a1 - a0) / 2), z)], .025, 5) for q in (-1, 1)]
    for x, y in ((a0, T), (xm, T + 1.0), (a1, T), ((a0 + xm) / 2, T + .5), ((a1 + xm) / 2, T + .5)): B.tube('beyaz', [(x, y, b0), (x, y, b1)], .04, 6)
    [B.box(SG, (x, T - .05, (b0 + b1) / 2), (.16, .5, b1 - b0)) for x in (a0, a1)]; [B.box(SG, (xm, T - .05, z), (a1 - a0, .5, .16)) for z in (b0, b1)]
    B.lathe(SG, [(2.3, 7.0), (2.3, 7.9), (1.6, 8.9), (.7, 9.5), (0, 9.8)], (.2, 0, cz), 12)   # mihrap kubbesinin külahı
    # minare: kare kaide içeride; tuğla gövde doğuya ~6,5° eğik
    B.box(TK, (-12.05, 3.1, PZ(708)), (PX(515) - PX(592), 6.2, PZ(642) - PZ(775))); B.push(tr(-12.0, 0, -13.4) @ rz(-math.radians(6.5))); R = lambda y: 2.05 - .042 * (y - 5)
    B.lathe(TL, [(2.35, 5.2), (2.3, 7.2), (R(7.2) + .06, 7.5)], (0, 0, 0), 28); B.lathe(TG, [(R(y), y) for y in np.linspace(7.4, 15.4, 9)], (0, 0, 0), 32)
    for y, tip in ((9.3, 0), (11.6, 1), (13.9, 2)):
        n = 22; w = 2 * pi * R(y) / n; [B.lathe(TG, [(R(y + q) + .05, y + q - .05), (R(y + q) + .05, y + q + .05)], (0, 0, 0), 32) for q in (-.62, .62)]
        for i in range(n):
            B.push(ry(i / n * 2 * pi) @ tr(0, y, R(y) + .02)); g = boya('#e3c3a6', 'tugla')
            if tip == 0: B.box(g, (0, .3 if i % 2 else -.3, 0), (w * 1.02, .09, .07)); B.box(g, (w / 2, 0, 0), (.09, .68, .07)); B.box(g, (0, 0, 0), (w * .45, .09, .07))
            elif tip == 1: [B.box(g, (.2 * cos(q * pi / 4), .2 * math.sin(q * pi / 4), 0), (.17, .07, .07), (0, 0, q * pi / 4 + pi / 2)) for q in range(8)]
            else: [B.box(g, (0, 0, 0), (.44, .07, .07), (0, 0, q * pi / 3)) for q in range(3)]
            B.pop()
    Rk = R(15.4); B.lathe(T3, [(Rk, 15.2), (Rk + .25, 15.5), (Rk + .5, 15.9), (Rk + .5, 17.0), (Rk + .32, 17.0), (Rk + .32, 16.0), (1.2, 16.0)], (0, 0, 0), 28); B.lathe(TG, [(1.25, 16.0), (1.18, 18.9), (1.32, 19.05), (1.32, 19.2)], (0, 0, 0), 24); B.lathe(T3, [(1.36, 19.2), (0, 20.9)], (0, 0, 0), 8); B.lathe('altin', [(.03, 20.8), (.08, 21.0), (.02, 21.2), (0, 21.5)], (0, 0, 0), 8)
    B.box('koyu', (0, 17.1, 1.2), (.6, 1.6, .1)); B.pop(); B.pop()
    # çevredeki taş döşeme, levha, banklar, parmaklık
    for a, b, c, d in ((-19.6, -15.52, -25, 25), (15.52, 19.6, -25, 25), (-15.52, 15.52, -25, -21.72), (-15.52, 15.52, 21.72, 25)): yatay(B, DK, [(MX + a, MZ + c), (MX + b, MZ + c), (MX + b, MZ + d), (MX + a, MZ + d)], .035)
    levha(B, MX - 20.6, MZ - 16.4, -1.2, 0, 'HARPUT|ULU CAMİİ'); levha(B, MX + 21, MZ + 8, .8, 0, 'KALE|→'); [bank(B, MX - 24.6, MZ + q, pi / 2, 0) for q in (-20, 6, 14)]
    B.push(yercer(MX - 26, MZ - 6, pi / 2, 0)); B.box(TK, (0, 1.0, 0), (2.6, 2.0, .9)); [B.box('koyu', (q, 1.0, .46), (.7, 1.1, .03)) for q in (-.7, .7)]; B.box(TK, (0, .2, .75), (2.6, .4, .7)); [B.tube('celik', [(q, .95, .46), (q, .95, .64), (q, .88, .66)], .025, 6) for q in (-.7, .7)]; B.pop()
    return B
# ---- düzlükteki kazı alanları
def kazi():
    B = Builder(); r = random.Random(21); T = lambda x, z, w, a, b, h, s, bol=1, m=T2, zem='toprak': temel(B, z1, x, z, w, a, b, h, bol, m, s, zem, .6)
    # Artuklu sarayı: kuzey ucunda, kırmızı sac çatı altında odalar
    for i, (x, z, a, b, h) in enumerate(((-6, -38, 9, 8, 1.5), (4.5, -37, 8.6, 8.4, 1.2), (-7, -49.5, 9, 9, 1.7), (3.6, -48.6, 8.4, 8.4, 1.4), (-17.6, -42, 7, 9, 1.3), (-17, -30, 8, 8, 1.1))): T(x, z, .0, a, b, h, 100 + i, i % 2)
    cati(B, -21.6, 9.4, -54.4, -25.6, 3.9, SK_, 1.0); cati(B, 14.4, 27, -31, -20, 3.2, SK_, .5); T(20, -25.6, 0, 9, 7, 1.0, 107, 0)
    # saray mutfağı: ocak ve küpler
    y = z1(20, -25.6) + .05; [B.lathe('seramik', [(.12, 0), (.3, .3), (.36, .6), (.22, .92), (.24, 1.0)], (17 + i * .85, y, -23.4), 14) for i in range(4)]; B.box(T2, (22.6, y + .4, -27.6), (1.8, .8, 1.2)); B.box('koyu', (22.6, y + .36, -26.98), (.7, .5, .04))
    # Orta Mahalle: sokak iki yana ev temelleri
    n = 0
    for z, d, X_ in ((23.6, 8.6, (10, 20, 30, 41, 51)), (35.0, 9.4, (9, 19, 30, 41, 51)), (53.6, 9.4, (9, 19, 29)), (65, 8.6, (10, 20, 29.6))):
        for x in X_: n += 1; T(x, z, r.uniform(-.03, .03), r.uniform(7.2, 8.8), d - r.uniform(.4, 1.2), r.uniform(.8, 1.4), 120 + n, n % 3 and 1, T2, 'doseme' if n % 4 == 0 else 'toprak')
    cati(B, 4.4, 35.6, 18.4, 41.4, 3.6, SK_, .9); cati(B, 37, 55.8, 18.4, 41.4, 3.2, SM, .8); cati(B, 4, 34, 48, 70, 3.4, SM, .9)
    # Kale (Fetih) Camii: alçak duvarlar, sütun kaideleri, mihrap nişi
    X, Z = 45.6, 59; y = enust(X - 7.6, X + 7.6, Z - 6.6, Z + 6.6) + .05; yatay(B, DK, [(X - 7.6, Z - 6.6), (X + 7.6, Z - 6.6), (X + 7.6, Z + 6.6), (X - 7.6, Z + 6.6)], y)
    for a, b, h in (((-8, 7), (8, 7), 1.7), ((8, 6.98), (8, -7), 1.2), ((8, -7.0), (1.4, -7), .9), ((-1.4, -7), (-8, -7), .9), ((-8, -6.98), (-8, 6.98), 1.4)):
        A, C = (X + a[0], Z + a[1]), (X + b[0], Z + b[1]); M, L = cerceve(*kis(A, C), y); B.push(M); nisduv(B, T1, L, -1.4, yikik(h, .35, .5, int(L * 7)), .9, [dict(x0=7.2, x1=8.8, y0=0, y1=.7, b='kemer')] if L > 15 and a[1] > 0 else [], ustm=T2); B.pop()
    for i in range(4):
        for j in range(3): x, z = X - 5.1 + i * 3.4, Z - 3.6 + j * 3.6; B.box(T3, (x, y + .16, z), (.95, .36, .95)); B.lathe(T3, [(.4, .34), (.42, .42), (.36, .5), (.33, .5 + (.9 if (i + j) % 3 == 0 else .0)), (0, .5 + (.9 if (i + j) % 3 == 0 else .0))], (x, y, z), 16)
    # kürsübaşı köşesi: sedir, kilim, ocak
    y = enust(-16.4, -9.4, 70.4, 77.4) + .05; yatay(B, 'toprak', [(-16.4, 70.4), (-9.4, 70.4), (-9.4, 77.4), (-16.4, 77.4)], y)
    for a, b, h in (((-16.6, 77.6), (-9.2, 77.6), 2.3), ((-9.2, 77.58), (-9.2, 70.2), 2.3), ((-16.6, 70.2), (-16.6, 77.58), 1.5)): M, L = cerceve(*kis(a, b), y); B.push(M); nisduv(B, T2, L, -1, h, .45, []); B.pop()
    B.box('siva', (-13, y + .2, 76.4), (5.6, .44, 1.2)); B.box('kilim', (-13, y + .45, 76.4), (5.4, .06, 1.16)); [B.box('kirmizi', (q, y + .66, 76.92), (.9, .4, .16), (.2, 0, 0)) for q in (-15, -13.7, -12.4, -11.1)]; B.box(T1, (-9.86, y + .7, 73.8), (.4, 1.4, 1.5)); B.box('koyu', (-10.08, y + .45, 73.8), (.03, .7, .8)); B.box(AH, (-13, y + .3, 74.4), (.9, .06, .9)); B.box(AH, (-13, y + .15, 74.4), (.12, .3, .12)); B.lathe('bakir', [(.3, 0), (.34, .03), (0, .02)], (-13, y + .34, 74.4), 16)
    [B.box(AH, (x, y + 1.35, z), (.14, 2.75, .14)) for x in (-16.2, -9.8) for z in (70.6, 77.2)]; B.face(SM, [(-17, y + 2.75, 70), (-9, y + 2.75, 70), (-9, y + 2.6, 78), (-17, y + 2.6, 78)], toward=V(0, 999, 74)); B.face(AH, [(-17, y + 2.7, 70), (-9, y + 2.7, 70), (-9, y + 2.55, 78), (-17, y + 2.55, 78)], toward=V(0, -999, 74))
    # Urartu açık hava sunağı: ana kayaya oyulmuş basamak, oturma yeri ve kanallar
    X, Z = 24, 91; y = z1(X, Z); kayalik(B, KX, [(X - 9, Z - 5.4), (X - 2, Z - 7), (X + 7, Z - 5.8), (X + 8.4, Z - 2.8), (X - 9, Z - 2.6)], y, 1.7, 7, .4, .5, .1, .6, .6, .3)
    for i in range(5): B.box(KX, (X - 1.4, y + .05 + .15 * i, Z - 1.1 - .5 * i), (4.4 - i * .3, .32 + .3 * i, .52))
    for i, (a, w) in enumerate(((3.4, 1.0), (4.8, 1.0), (6.2, 1.0))): B.box(KX, (X + a, y + .2, Z - 2.2), (w, .5, .9)); B.box(KX, (X + a, y + .7, Z - 2.75), (w, .9, .3))
    B.box(KX, (X - 5.6, y + .3, Z - 1.6), (2.6, .8, 1.9)); B.lathe('koyu', [(0, 0), (.3, .004)], (X - 5.6, y + .71, Z - 1.6), 16); B.box('koyu', (X - 5.6, y + .706, Z - .9), (.1, .012, .9)); [B.box(boya('#8d8069', 'tas'), (X - 3 + i * 2.2, y + .03, Z + .7), (2.2, .07, .16)) for i in range(4)]
    B.push(yercer(X + 10.4, Z + .4, -.5, z1(X + 10.4, Z + .4))); B.box(T1, (0, 1.3, 0), (2.77, 2.42, .28)); B.box(T2, (0, .05, 0), (3.1, .3, .7)); K = [(-.9, .3, -.9, 1.5, .16, .2, .07), (-.9, 1.75, -.9, 1.8, .16, .16, .08), (-.3, .9, .9, .9, .2, .24, .09), (-.2, .3, -.2, .8, .08, .09, .06), (.8, .3, .8, .8, .08, .09, .06), (.9, 1.0, 1.15, 1.35, .13, .15, .08), (-.55, 1.3, .1, 1.2, .07, .07, .06), (.15, 1.3, .2, 2.0, .15, .17, .07), (.22, 2.16, .22, 2.18, .13, .13, .07)]; B.push(tr(0, .1, .145)); kabart(B, T3, 2.6, 2.36, 60, 52, K); B.pop(); B.pop()   # Harput Kabartması'nın sadeleştirilmiş temsili
    # güney seyir terası
    X, Z = 62, 112; y = z1(X, Z); B.box(T1, (X, y + .2, Z + 1.2), (12, 1.2, 5.6)); yatay(B, DK, [(X - 6, Z - 1.6), (X + 6, Z - 1.6), (X + 6, Z + 4), (X - 6, Z + 4)], y + .81); [B.box(T1, (X, y - .1 + .1 * i, Z - 2.62 + .34 * i), (4, .4 + .2 * i - .1 * i, .36)) for i in range(4)]
    P = [(X - 5.9, y + .8, Z - 1.4), (X - 5.9, y + .8, Z + 3.9), (X + 5.9, y + .8, Z + 3.9), (X + 5.9, y + .8, Z - 1.4)]; korkuluk(B, P, 1.0, 1.6); bank(B, X - 4.4, Z + .6, pi / 2, y + .81); levha(B, X + 4.2, Z + 2.6, pi, y + .81, 'ELAZIĞ|OVASI')
    for x, z, yw, s in ((-2.4, -20.6, -.4, 'ARTUKLU|SARAYI'), (0.6, 47.6, 1.2, 'ORTA|MAHALLE'), (38.6, 47.2, .2, 'KALE CAMİİ'), (ZX - 3.4, ZZ - 2.6, -1.4, 'SARNIÇ|ZİNDAN'), (18.6, 95.6, .3, 'URARTU|SUNAĞI'), (-8.0, 69.4, .4, 'KÜRSÜBAŞI')): levha(B, x, z, yw, z1(x, z), s)
    [bank(B, x, z, q, z1(x, z)) for x, z, q in ((-16.8, 52, pi / 2), (57.6, 76, pi / 2), (4, -16, .3))]; dag(B, r, 90, lambda q: q.choice(((q.uniform(-20, 0), q.uniform(-20, 28)), (q.uniform(64, 72), q.uniform(24, 60)), (q.uniform(-20, 40), q.uniform(74, 86)))), (T2, T1, KX)); return B
def zindan():
    """Kayaya oyulmuş basamaklı sarnıç; sonraki yüzyıllarda zindan"""
    B = Builder(); Y0 = z1(ZX - 2.4, ZZ); zu = lambda x: Y0 - np.clip((x - ZX) / 18.4, 0, 1) * ZD; res = .3; lo = (ZX + 5.02, Y0 - ZD - 1.4, ZZ - 4.9); X, Y, Z = izgara(lo, (ZX + 29.2, Y0 + 1.6, ZZ + 4.9), res)
    F = yumin([galeri(X, Y, Z, [(ZX - 2, ZZ), (ZX + 11, ZZ + .3), (ZX + 20, ZZ)], 2.5, 2.35, zu(X) - .25, .16), odac(X, Y, Z, ZX + 23.4, ZZ, 9.4, 7.6, 4.3, 1.5, Y0 - ZD)], .5) + .10 * fgur(X * .7, Y * .8, Z * .7, 8) * yumusak((Y - zu(X) - .3) / .8)
    yuzey(B, KI, F, lo, res); basamak(B, (ZX, ZZ, Y0), (ZX + 18.4, ZZ, Y0 - ZD), 2.9, boya('#cbb594', 'tas'), .2, 1.6, True, boya('#bda684', 'tas')); yatay(B, boya('#bfa888', 'toprak'), [(ZX + 18.3, ZZ - 3.7), (ZX + 28, ZZ - 3.7), (ZX + 28, ZZ + 3.7), (ZX + 18.3, ZZ + 3.7)], Y0 - ZD + .02)
    # açık giriş çukuru
    for s in (-1, 1): a, b = ((ZX - .4, ZZ + s * 1.46), (ZX + 5.0, ZZ + s * 1.46)); B.box(KI, ((a[0] + b[0]) / 2, Y0 - 1.6, ZZ + s * 1.72), (5.6, 3.8, .52)); B.box(T1, ((a[0] + b[0]) / 2, Y0 + .34, ZZ + s * 1.76), (5.7, .5, .5))
    B.box(KI, (ZX - .9, Y0 - .98, ZZ), (1.9, 2.0, 3.4)); M, L = cerceve((ZX + 4.9, ZZ - 1.46), (ZX + 4.9, ZZ + 1.46)); yk = float(zu(ZX + 4.9)); B.push(M); nisduv(B, KI, L, yk - 1.4, Y0 + .6, .5, [dict(x0=L / 2 - .95, x1=L / 2 + .95, y0=yk - 1.39, y1=Y0 - 1.5, b='kemer')], som=KI, esik=False); B.pop()
    kayalik(B, KX, [(ZX + 4.9, ZZ - 1.6), (ZX + 9, ZZ - 4.6), (ZX + 16, ZZ - 6.6), (ZX + 30.4, ZZ - 6.4), (ZX + 31, ZZ + 6), (ZX + 16, ZZ + 6.6), (ZX + 9, ZZ + 4.6), (ZX + 4.9, ZZ + 1.6)], min(z1(ZX + 9, ZZ - 5), z1(ZX + 31, ZZ + 6)), 1.9, 3, .5, .35, .25, .5, .9, .9)
    # içeride: moloz bölmeler, masa, ip korkuluk, lambalar
    y = Y0 - ZD; B.box(T2, (ZX + 23.6, y + .7, ZZ - 2.4), (.5, 1.5, 2.6)); B.box(T2, (ZX + 26.4, y + .5, ZZ + 2.5), (2.6, 1.1, .5)); B.box(AH, (ZX + 25.2, y + .74, ZZ - 1.4), (1.5, .07, .8)); [B.box(AH, (ZX + 25.2 + a, y + .36, ZZ - 1.4 + b), (.08, .72, .08)) for a in (-.66, .66) for b in (-.32, .32)]; B.lathe('seramik', [(.1, 0), (.2, .2), (.22, .4), (.1, .56), (.13, .62)], (ZX + 25.0, y + .78, ZZ - 1.4), 12)
    for x in np.arange(ZX + 6, ZX + 18.5, 3.1): h = float(zu(x)); B.box('demir', (x, h + 2.0, ZZ - 1.1), (.12, .1, .1)); B.lathe('isik-sari', [(0, 0), (.07, .05), (.07, .14), (0, .2)], (x, h + 1.78, ZZ - 1.05), 8)
    for x, z in ((ZX + 21, ZZ + 3.1), (ZX + 26.6, ZZ - 3.0)): B.lathe('isik-sari', [(0, 0), (.09, .06), (.09, .2), (0, .26)], (x, y + 2.3, z), 8)
    return B
_y = z1(ZX - 2.4, ZZ); LAMBA += [(x, _y - (x - ZX) / 18.4 * ZD + 1.75, ZZ - .55, 26, (1, .74, .46), .12) for x in (ZX + 7, ZX + 11, ZX + 15)] + [(ZX + 21, _y - ZD + 2.6, ZZ + 2, 60, (1, .74, .46), .2), (ZX + 26, _y - ZD + 2.8, ZZ - 1.6, 70, (1, .74, .46), .2)]
def uzak():
    B = Builder(); U = boya('#8b8a88', 'koyutas'); r = random.Random(5)
    kent(B, 330, 8, lambda q: (lambda x, z: (x, z) if abs(x - 80 - 60 * math.sin(z * .004)) > 26 else None)(q.uniform(-1000, 1150), 760 + 1100 * q.random() ** 1.3), zemin, (3, 9), .7)
    kent(B, 34, 9, lambda q: (lambda x, z: (x, z) if cokuz(np.array(x), np.array(z), PF) > 30 else None)(q.uniform(-420, -130), q.uniform(-330, -90)), zemin, (1, 3), .2)
    for P, w in (([(-34, -210), (-26, -150), (-12, -98), (30, -84), (64, -50), (96, -10), (112, 40)], 6), ([(-128, -214), (-34, -214)], 6)):
        for (a, b), (c, d) in zip(P, P[1:]):
            L = math.dist((a, b), (c, d)); m = max(1, int(L / 5)); nx, nz = -(d - b) / L * w / 2, (c - a) / L * w / 2; f = lambda t: (a + (c - a) * t, b + (d - b) * t)
            for i in range(m): p, q = f(i / m), f((i + 1) / m); R = [(p[0] + nx, p[1] + nz), (q[0] + nx, q[1] + nz), (q[0] - nx, q[1] - nz), (p[0] - nx, p[1] - nz)]; B.face(U, [(x, z1(x, z) + .14, z) for x, z in R], toward=V(a, 9999, b))
    for i, (x, z, s, h) in enumerate(((-250, 30, 30, 16), (-270, 120, 36, 20), (-240, 210, 30, 15), (300, 60, 34, 20), (320, 170, 40, 24), (270, -40, 28, 14))): kayalik(B, KX, [(x + s * (1 + .3 * math.sin(i + k * 2.2)) * cos(k * pi / 4), z + 1.5 * s * math.sin(k * pi / 4)) for k in range(8)], z1(x, z) - 9, h, 60 + i, 5.0, .05, .8, 8, 3.4, 4)
    return B
def model(): return {'sur': sur(), 'cami': cami(), 'kazi': kazi(), 'zindan': zindan(), 'uzak': uzak()}
def serp(r):
    L = []; yf = lambda x, z: float(yk_(np.array(x), np.array(z))); ck = lambda x, z, P: float(cokuz(np.array(x), np.array(z), P)); n = 0; K = []
    while n < 150:   # cami ve kale önü parkı
        x, z = r.uniform(-126, -8), r.uniform(-208, -76); cm = max(abs(x - MX) - 20.5, abs(z - MZ) - 26)
        if ck(x, z, PF) < -1 and yf(x, z) > 1.6 and cm > 1.5 and math.hypot(x + 64, z + 86) > 8 and not (-60 < x < -14 and z > -104) and all(math.dist((x, z), k) > 4.2 for k in K): K.append((x, z)); L.append((r.choice((0, 1, 2, 10, 10, 11, 8, 13)), x, z, r.uniform(5, 10), r.uniform(.9, 1.1))); n += 1
    for x, z, k, h in ((-56, -72, 1, 8), (-60, -66, 2, 7), (-66, -76, 0, 9), (-58, -94, 7, 2), (-72, -82, 11, 5), (-28, -96, 10, 8), (-20, -95, 1, 7), (-12, -91, 2, 8), (-38, -97, 13, 6), (MX + 4, MZ + 29, 5, 6)): L.append((k, x, z, h, 1))
    for _ in range(240):
        x, z = r.uniform(-150, 200), r.uniform(-80, 220); d = ck(x, z, PO)
        if d > 14 and ck(x, z, PF) > 6: L.append((r.choice((15, 7, 15, 7, 11, 10)), x, z, r.uniform(1.2, 4.5), .95))
    ic = lambda x, z: ck(x, z, PL) < -2.4 and not (-22.4 < x < 10 and -55 < z < -25) and not (13.6 < x < 28 and -31.6 < z < -19) and not (3 < x < 57 and 17.4 < z < 71) and not (-18 < x < -8 and 69 < z < 79) and not (ZX - 1 < x < ZX + 32 and abs(z - ZZ) < 7.6) and not (14 < x < 37 and 83 < z < 93) and not (54 < x < 70 and 108 < z < 117)
    for _ in range(5200):
        x, z = r.uniform(-45, 145), r.uniform(-68, 127)
        if ic(x, z) and yf(x, z) > .2: L.append((r.choice(('kuruot', 'kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.9, 1.1)))
    for _ in range(2600):
        x, z = r.uniform(-126, 0), r.uniform(-208, -40)
        if ck(x, z, PF) < 3 and yf(x, z) > .2 and max(abs(x - MX) - 19.8, abs(z - MZ) - 25.2) > .3 and math.hypot(x + 64, z + 86) > 6: L.append((r.choice(('ot', 'ot', 'cicek', 'kuruot')), x, z, r.uniform(.2, .45), r.uniform(.9, 1.1)))
    for x, z, k, h in ((-14, 12, 7, 1.5), (34, 2, 11, 4), (62, 70, 7, 1.6), (104, 92, 15, 1.4), (10, 106, 11, 3.6), (-10, 100, 7, 1.5)): L.append((k, x, z, h, 1))
    for _ in range(420): a, q = r.uniform(0, 2 * pi), r.uniform(230, 900); x, z = q * cos(a), -40 + q * math.sin(a); L.append((r.choice((5, 4, 8, 11, 13, 10)), x, z, r.uniform(3, 7), .9))
    return L
DURAK = [('minare', MX - 22.6, None, MZ - 13), ('avlu', MX + 0, .05, MZ - 7.6), ('burc', -47.4, None, -72), ('kapi', -47.6, None, -36), ('saray', -4, None, -21.6), ('mahalle', 30, None, 44.6), ('zindan', ZX + 21.4, _y - ZD + .02, ZZ + .4), ('sunak', 23, None, 95.4), ('seyir', 62, z1(62, 112) + .81, 114)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
