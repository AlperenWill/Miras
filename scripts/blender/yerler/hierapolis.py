"""Hierapolis–Pamukkale (Denizli): platonun batı kenarında traverten havuzlar, arkasında kent: antik havuz, Plutonion, tiyatro, Frontinus Caddesi ve Kapısı, kuzey nekropolü, tepede Aziz Filipus şehitliği.
Yapıların varlığı, sırası ve türü kaynaktan (docs/YENILEME-EGE.md); aralar kısaltılmış, tiyatro ve yamaç küçültülmüştür. Havuzların tek tek biçimi, duvar parçaları, mezarların yeri temsilîdir. Batı -x, kuzey -z."""
from akd_kit import *
TV = boya('#cbbf a6'.replace(' ', ''), 'kirectasi'); T2 = boya('#b9ac93', 'kirectasi'); T3 = boya('#d8cdb6', 'traverten'); TT = boya('#b8ab92', 'tas'); MO = boya('#a89b84', 'moloz'); MR_ = [boya(h, 'mermer') for h in ('#c6beae', '#b3ab9b', '#a9a196')]; DA = boya('#b5a88f', 'doseme'); KIR = boya('#eceef2', 'siva'); SUT = boya('#5fa9b6', 'su')
YASAK = {'koyu'}; TAVAN = 300; GUNES = ((-.5, .52, .42), 3.1, (1, .93, .8)); LAMBA = []; KX, KZ = 146, -66; KY = 24
TIY = Tiyatro(96, 34, -pi / 2, 2.4, 10.4, [13, 14], RS=.66, HS=.42, PO=1.83, asa=.1, diaz=1.8)
ISIK = {'traverten': (4096, 14), 'havuz': (3072, 22), 'tiyatro': (4096, 22), 'kuzey': (4096, 20), 'mezar': (3584, 24), 'sehitlik': (3072, 22)}
YOL = [([(3.4, 40), (3.4, 6), (6, -20), (18, -34), (30, -44)], 4), ([(6, 10), (20, 8), (46, 4), (64, 10), (76, 22)], 4), ([(30, -40), (30, -150)], 8.4), ([(30, -150), (30, -176), (27, -200), (30, -226)], 5), ([(46, 4), (44, -20), (32, -42)], 4), ([(62, 4), (84, -14), (104, -36), (120, -52), (129, -60)], 3.6), ([(20, 8), (24, 24), (30, 30)], 3.6)]; EG, yk_ = yolag(YOL)
BAS = (6, 0, 40, .5); SINIR = [(-50, 34), (-50, -26), (-8, -40), (10, -60), (12, -236), (48, -236), (50, -60), (92, -40), (128, -92), (166, -88), (166, -42), (136, -40), (100, -8), (134, 10), (134, 62), (70, 62), (30, 58), (-6, 48)]
R0_ = random.Random(12); ADV = 5.6; DUS = .62
def dalga(z): return 2.6 * np.sin(z * .11) + 1.6 * np.sin(z * .27 + 1.3)
TOH = []
for i in range(-1, 11):
    for j in range(-8, 10):
        x = -(i * ADV + ADV * .5 + R0_.uniform(-1.3, 1.3)); z = 4 + j * 6.4 + (3.2 if i % 2 else 0) + R0_.uniform(-1.5, 1.5); TOH.append((x + dalga(z), z, 0 if i < 0 else -.1 - DUS * i - R0_.uniform(0, .12), i, j))
TP = np.array([(t[0], t[1]) for t in TOH]); TL = np.array([t[2] for t in TOH])
def havuzh(x, z):
    """Traverten basamaklar: en yakın tohumun havuzu; kenarda dudak, alçak komşuya doğru dökülen duvar"""
    x, z = np.asarray(x, float), np.asarray(z, float); s = x.shape; P = np.stack([x.ravel(), z.ravel()], 1); D = np.hypot(P[:, None, 0] - TP[None, :, 0], P[:, None, 1] - TP[None, :, 1]); k = np.argsort(D, 1)[:, :7]; d = np.take_along_axis(D, k, 1); L = TL[k]; L1 = L[:, :1]
    f = (d[:, 1:] - d[:, :1]) / 2; q = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); ust = L1 - .34 * q((f - .28) / .75); alt = L1 - .34 + (L[:, 1:] - L1 + .34) * q(1 - (f - .12) / 1.25); h = np.where(L[:, 1:] > L1 + .05, alt, ust); return h.max(1).reshape(s)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); s = -(x - dalga(z)); n = .35 * fgur(x * .05, z * .05, 0, 1)
    h = np.interp(x, [-400, 0, 50, 80, 104, 128, 190, 420, 900], [0, 0, .7, 2.4, 10, 21, 30, 80, 150]); yass = np.clip(yk_(x, z) / 6, 0, 1) * np.clip(np.abs(x) / 8, 0, 1); h = h + n * yass
    c = np.interp(s, [0, 60, 74, 150, 250], [0, -6.9, -12, -66, -96]); b = np.floor(c / 3.2) * 3.2; e = (c - b) / 3.2; bas = b + 3.2 * yumusak((e - .55) / .45); c = np.where(s > 66, bas + .5 * fgur(x * .1, z * .1, 0, 5), c); alan = np.clip((np.maximum(np.abs(z - 4) - 38, 0)) / 8, 0, 1); c = c - 1.15 * (1 - alan) * yumusak(s / 1.1) * yumusak((1.3 - x) / .8) * (s < 66)
    h = np.where(s > 0, h * 0 + c + n * (s > 60) * .4, h); T = TIY; h = T.zemin(h, x, z, 5, 26, True); a = np.hypot(x - T.cx, z - T.cz); h = np.where((x < T.cx) & (x > 76) & (np.abs(z - T.cz) < 19) & (a > 6), T.y, h); h = np.where((a < 14) & (x > T.cx - 11), T.y - .25, h)
    k = yumusak((21 - np.maximum(np.abs(x - KX), np.abs(z - KZ))) / 9); h = h * (1 - k) + KY * k; kh = np.hypot((x - 34) / 8.4, (z - 40) / 6.2) - 1; h = np.where(kh < 0, -1.6, h); pl = (np.abs(x - 63) < 7) & (np.abs(z + 12) < 5); h = np.where(pl, h * 0 + .2, h)
    r = np.hypot(x, z); return h + 260 * yumusak((np.abs(x + 200) - 2200) / 1500) * (.5 + .6 * fgur(x * .0012, z * .0012, 0, 8))
z1 = sf(zemin); BAS = (6, z1(6, 40), 40, 1.0); _r = akrenk(yk_, .3, .5, tas='#b9ab90', kumr='#cbbf a6'.replace(' ', ''), yol_='#c4b594', ot=('#7d8748', '#a89a5c'), uz=('#7a8a55', 300, 300), dokut=(.85, .85, .85))
def renk(x, z, y, ny): s = -(x - dalga(z)); k = yumusak((s + 5) / 4) * yumusak((300 - s) / 120) * yumusak((330 + 60 * fgur(z * .02, x * .01, 0, 3) - np.abs(z)) / 60); cz = .5 + .5 * fgur(z * .16, x * .03, 0, 4); return np.clip(karis(_r(x, z, y, ny), karis(linr('#f4f1e8'), linr('#d3cbb9'), np.clip(cz * 1.3 - .75, 0, 1) * (s > 62)), k) / np.array([[[1.41]], [[1.04]], [[0.56]]]), 0, 1)   # toprak dokusunun kendi rengi bölünür
ARAZI = dict(cx=40, cz=-70, yari=175, R=3600, n=400, mal='toprak', isik=180)
def karsi(P, a, b):
    """Çokgeni a'ya b'den yakın yarıya kırp"""
    n = np.array(b) - np.array(a); c = float(n @ (np.array(a) + np.array(b)) / 2); C = []
    for p, q in zip(P, P[1:] + P[:1]):
        u, v = float(n @ np.array(p)) - c, float(n @ np.array(q)) - c
        if u <= 0: C.append(p)
        if u * v < 0: t = u / (u - v); C.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
    return C
def traverten():
    B = Builder(); a = .42; X = np.arange(-62, 6.2, a); Z = np.arange(-41, 48, a); G = np.meshgrid(X, Z, indexing='ij'); s = -(G[0] - dalga(G[1])); H = havuzh(*G); H = np.where(s < 0, np.maximum(H, .03 - .34 * yumusak(s * 0)), H); H = np.where(s < -1.2, .035, H); ic_ = np.minimum(np.abs(G[1] - 4 - 0) * -1 + 41, 58.5 - s); ic_ = np.minimum(ic_, G[0] + 61.5); H = H - 2.2 * yumusak(1 - ic_ / 2.6)
    for i in range(len(X) - 1):
        for j in range(len(Z) - 1):
            if X[i] > 1.2 or ic_[i, j] < .2: continue
            B.face(KIR, [(X[i], H[i, j], Z[j]), (X[i], H[i, j + 1], Z[j + 1]), (X[i + 1], H[i + 1, j + 1], Z[j + 1]), (X[i + 1], H[i + 1, j], Z[j])], out=V(X[i], -999, Z[j]), smooth=True)
    for q, (x, z, L, i, j) in enumerate(TOH):   # su
        if i < 0 or i > 9 or not -30 < z < 39 or (i * 5 + j * 3) % 7 in (3,): continue
        P = [(x - 9, z - 9), (x + 9, z - 9), (x + 9, z + 9), (x - 9, z + 9)]
        for k in np.argsort(np.hypot(TP[:, 0] - x, TP[:, 1] - z))[1:11]: P = karsi(P, (x, z), tuple(TP[k])) or P
        c = np.mean(P, 0); P = [tuple(c + (np.array(p) - c) * .9) for p in P]; yatay(B, SUT, P, L - .1)
    # sıcak su kanalı
    for z in np.arange(-24, 40, 4): x0, x1 = 1.5, 2.3; [B.box(TT, (x, .16, z + 2), (.22, .3, 4.0)) for x in (x0, x1)]; yatay(B, SUT, [(x0, z), (x1, z), (x1, z + 4), (x0, z + 4)], .2); 
    for z in (-10, 8, 26): B.box(TT, (1.0, .12, z), (1.0, .16, .7))
    levha(B, 5.6, 33.4, .9, z1(5.6, 33.4), 'PAMUKKALE|travertenler'); [bank(B, 8.6, z, -pi / 2, z1(8.6, z)) for z in (30, 18, -4)]; [B.box(boya(c, 'siva'), (7.4 + .16 * k, z1(7.4, 24.6) + .05, 24.6 + .5 * i), (.1, .08, .28)) for i, c in enumerate(('#5a4636', '#2f4a6a', '#a63a2f', '#3a3a3a')) for k in (0, 1)]; return B
def havuz():
    B = Builder(); cx, cz = 34, 40; O = [(cx + (8.4 + .8 * math.sin(3 * q)) * cos(q), cz + (6.2 + .5 * math.sin(2 * q + 1)) * math.sin(q)) for q in np.linspace(0, 2 * pi, 41)[:-1]]; r = random.Random(3); w = .32
    for a, b in zip(O, O[1:] + O[:1]): f = lambda p, k: (cx + (p[0] - cx) * k, cz + (p[1] - cz) * k); [B.face(TT, [(*(lambda p: (p[0], y0, p[1]))(f(a, k0)),), (*(lambda p: (p[0], y0, p[1]))(f(b, k0)),), (*(lambda p: (p[0], y1, p[1]))(f(b, k1)),), (*(lambda p: (p[0], y1, p[1]))(f(a, k1)),)], toward=T) for k0, k1, y0, y1, T in ((1.0, 1.0, -1.6, .55, V(cx, 0, cz)), (1.0, 1.24, .55, .55, V(cx, 99, cz)), (1.24, 1.24, .55, -.6, V(cx + (a[0] - cx) * 9, 0, cz + (a[1] - cz) * 9)))]
    yatay(B, SUT, O, .16)
    for i in range(17): x, z = cx + r.uniform(-6, 6), cz + r.uniform(-4, 4); B.cyl(MR_[i % 3], (x, .08 + r.uniform(-.1, .1), z), .34, r.uniform(1.0, 2.8), 18, (pi / 2 + r.uniform(-.12, .12), r.uniform(0, 3), 0))
    for i in range(6): x, z = cx + r.uniform(-6.4, 6.4), cz + r.uniform(-4.2, 4.2); B.box(MR_[i % 3], (x, .1, z), (.9, .7, .8), (r.uniform(-.3, .3), r.uniform(0, 3), r.uniform(-.2, .2)))
    [kolon(B, MR_[0], x, z, z1(x, z) - .05, 3.4, .27, 'dor', True, True, kir=h) for x, z, h in ((26, 33.4, None), (29.4, 31.6, None), (33, 31.0, 2.2), (36.8, 31.4, None), (42.6, 34.2, 1.1))]; B.push(tr(27.7, 0, 32.5) @ ry(.487)); sacak(B, MR_[1], -2.3, 2.3, z1(27.7, 32.5) + 3.33, .24); B.pop(); levha(B, 27, 27.4, -.2, z1(27, 27.4), 'ANTİK HAVUZ|36 °C')
    # Apollon tapınağı kalıntısı ve Plutonion
    tapinak(B, 62, 36 - 4 - 24 + 20 - 0, -pi / 2, z1(60, 28), 6, 8, 2.1, 5.4, .36, MR_[0], 1.4, 7, 'korint', False, lambda i, j: 't' if (i, j) in ((0, 0), (1, 0)) else 'k' if (i * 3 + j) % 4 == 0 and (i in (0, 5) or j in (0, 7)) else 'y', True, lambda q: .8 + .7 * abs(math.sin(q)), False, TV) if False else None
    x, z, y = 63, -12, .2; B.push(yercer(x, z, 0, y)); yduv(B, (-7, 5) if 0 else (-7, -4.6), (7, -4.6), 4.6, 1.2, [(7, 1.5, 2.1, 0, 0, 'kemer'), (3.0, 1.0, 1.9, 0, 1.0, 'kemer'), (11.0, 1.0, 1.9, 0, 1.0, 'kemer')], TV, None, 0, 5, 1.4, TT, MO); B.box('koyu', (0, 1.3, -5.6), (1.7, 2.8, .05)); [yduv(B, a, b, 2.6, .8, [], T2, None, 0, 8, 1.0, TT, MO) for a, b in (((-7.4, 4.6), (-7.4, -4.2)), ((7.4, -4.2), (7.4, 4.6)))]
    [B.box(TT, (0, .2 + .4 * k, 1.6 + .75 * k), (13.4 - .0, .4 + .0, .78)) for k in range(1, 5)] if False else None
    for k in range(4): [B.box(TT, (s * (4.35 + .7 * k), .21 * (k + 1), -.2), (.72, .42 * (k + 1), 7.0)) for s in (-1, 1)]
    yatay(B, DA, [(-4, -4), (4, -4), (4, 5), (-4, 5)], .03); B.box(TT, (0, .22, -2.2), (3.6, .4, .22)); yatay(B, SUT, [(-1.8, -4), (1.8, -4), (1.8, -2.3), (-1.8, -2.3)], .22); [kolon(B, MR_[k % 3], -5.4 + k * 2.7, -3.6, 4.6 if 0 else .02, 3.0, .2, 'ion', True, kir=h) for k, h in ((0, 1.6), (4, None))]
    B.push(tr(2.6, 0, -2.9)); B.box(MR_[1], (0, .4, 0), (.9, .8, .8)); B.push(tr(0, .8, 0)); heykel(B, MR_[0], ayakta(((.2, .3, .16), (-.04, -.1, .12)), True), .045, puruz=.006); B.pop(); B.pop(); B.push(yercer(-2.6, -2.9, -.3 - pi / 2, 0)); B.box(MR_[1], (0, .25, 0), (1.3, .5, .7)); B.push(tr(-.1, .5, 0) @ np.diag([.8, .8, .8, 1])); [heykel(B, MR_[0], P, .035, puruz=.01) for P in (dortayak(.62, (.5, .3), .15, False, .12),)]; heykel(B, MR_[0], [((.3, .85, s * .06), (.62, 1.06 + .0, s * .28), .11, .085) for s in (-1, 1)] + [((.62, 1.06, s * .28), (.82, 1.0, s * .34), .1, .05) for s in (-1, 1)], .03, .04); B.pop(); B.pop(); B.pop()
    levha(B, 56, -4.6, -.5, z1(56, -4.6), 'PLUTONION|yeraltının kapısı')
    # büyük hamam (bugün müze): kalın ayaklar ve tonoz kemerleri
    B.push(yercer(26, -10, 0, z1(26, -10) - .2))
    for i, zz in enumerate((-7, 0, 7)): yduv(B, (-9, zz), (9, zz), 8.6 - i * .7, 1.7, [(4.8, 5.2, 5.4, 0, 0, 'kemer'), (13.2, 5.2, 5.4, 0, 0, 'kemer')], TV, None, 0, 40 + i, 1.6, TT, MO)
    tonoz(B, MO, -9.0 + 2.2, -9 + 7.4, -6.2, -.8, 5.4 - 2.6 + 0, 'kemer', 14) if False else None; B.pop(); levha(B, 19, 1.6, -.4, z1(19, 1.6), 'BÜYÜK HAMAM|bugün müze')
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > 1 and max(abs(a - 34) - 12, abs(b - 40) - 10) > 0 and max(abs(a - 63) - 9, abs(b + 12) - 7) > 0 and max(abs(a - 26) - 11, abs(b + 10) - 9) > 0 else None)(q.uniform(12, 74), q.uniform(-34, 52)), 70, 5, (MR_[0], TT, MR_[1]), .5); return B
def tiyatro():
    B = Builder(); T = TIY; T.ciz(B, MR_[0], DA, TV, 8, 64, .3, 5, 3, True); B.push(yercer(T.cx, T.cz, T.yaw, T.y)); yatay(B, DA, [(-16, -.2), (16, -.2), (16, 6.4), (-16, 6.4)], .015)
    # yüksek sahne, önünde nişler
    M = MR_; O = [dict(x0=15 + c - .6, x1=15 + c + .6, y0=.5, y1=1.9, b='kemer') for c in (-11, -7.4, -3.7, 3.7, 7.4, 11)]; O2 = [dict(x0=14.35, x1=15.65, y0=0, y1=2.2)]; Mt, L = cerceve((15, 6.4), (-15, 6.4)); Mt = Mt; B.push(tr(0, 0, 6.4) @ ry(pi) @ tr(-15, 0, 0)); nisduv(B, M[1], 30, 0, 3.2, .8, O, M[0]) if False else duvar(B, M[1], 30, 0, 3.2, O, adim=2); [B.face(M[2], [(o['x0'] - .1, o['y0'] - .1, -.5), (o['x1'] + .1, o['y0'] - .1, -.5), (o['x1'] + .1, o['y1'] + .8, -.5), (o['x0'] - .1, o['y1'] + .8, -.5)], toward=V(0, 1, 9)) for o in O]
    for o in O:
        K = [(q, float(ust(o, q))) for q in kenar(o, 14)]; [B.face(M[0], [(a[0], a[1], 0), (b[0], b[1], 0), (b[0], b[1], -.5), (a[0], a[1], -.5)], toward=V((o['x0'] + o['x1']) / 2, (o['y0'] + o['y1']) / 2, -.25)) for a, b in zip(K, K[1:])]; B.face(M[0], [(o['x0'], o['y0'], 0), (o['x1'], o['y0'], 0), (o['x1'], o['y0'], -.5), (o['x0'], o['y0'], -.5)], toward=V(0, 99, 0))
    B.box(M[0], (15, 3.2, .05), (30.2, .2, .3)); [B.box(M[0], (q, 1.6, .12), (.3, 3.0, .24)) for q in (1.6, 5.7, 9.3, 13.2, 16.8, 20.7, 24.3, 28.4)]; B.pop(); B.box(DA, (0, 1.6, 9.4), (30, 3.2, 5.9), skip='n' if False else '')
    # beş kapılı, altı nişli sahne cephesi: üç kat sütun
    KP = [(5, 1.5, 3.2), (10, 1.7, 3.4), (15, 2.3, 4.0), (20, 1.7, 3.4), (25, 1.5, 3.2)]; yduv(B, (15, 12.4), (-15, 12.4), 9.4, 1.3, [(c, w, h, 0, 0, 'duz') for c, w, h in KP] + [(c, 1.0, 5.6 if 0 else 2.2, 0, .8, 'kemer') for c in (2.4, 7.5, 12.4, 17.6, 22.5, 27.6)], M[0], None, 3.2, 9, 3.0, M[1], TT, dip=4)
    XS = (-13.6, -11.2, -8.6, -6.3, -3.7, -1.8, 1.8, 3.7, 6.3, 8.6, 11.2, 13.6); D1 = 'tttttttttttt'; D2 = 'ttttk.ttttsk'; D3 = 'tt......tt..'
    for kt, (y0, h, rr, D) in enumerate(((3.2, 4.7, .27, D1), (3.2 + 4.7 + 1.1, 3.7, .22, D2), (3.2 + 4.7 + 1.1 + 3.7 + .9, 2.8, .18, D3))):
        for i, x in enumerate(XS): d = D[i]; d != '.' and kolon(B, M[i % 2], x, 10.9, y0, h, rr, 'korint', True, kt == 0 and i % 2 == 0, kir=None if d == 't' else h * (.75 if d == 's' else .35), kab=d == 't')
        B.push(tr(0, 0, 10.9))
        for i in range(0, 12, 2):
            if D[i] == 't' and D[i + 1] == 't': sacak(B, M[1], XS[i] - .45, XS[i + 1] + .45, y0 + h, rr); B.box(M[0], ((XS[i] + XS[i + 1]) / 2, y0 + h + rr * 2.1, .85), (XS[i + 1] - XS[i] + .9, rr * 4.0, .9))
        B.pop()
    for i, x in enumerate((-12.4, 12.4, -7.45, 7.45)): B.push(tr(x, 9.0, 10.9)); heykel(B, M[0], ayakta(((.2, .1, .18), (-.05, -.1, .1)), i != 1), .05, puruz=.006); B.pop()
    B.pop(); f = lambda x, z: T.dunya(x, z); levha(B, 80.4, 21.6, -1.2, z1(80.4, 21.6), 'TİYATRO|beş kapı, altı niş')
    # yan girişler (parodos) duvarları
    B.push(yercer(T.cx, T.cz, T.yaw, T.y)); [yduv(B, *(((s * 16.6, 13) , (s * 16.6, 5.4)) if s < 0 else ((s * 16.6, 5.4), (s * 16.6, 13))), 5.2, 1.0, [(3.8, 1.8, 2.8, 0, 0, 'kemer')], TV, None, 0, 20 + s, 1.6, TT, MO) for s in (-1, 1)]; B.pop()
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > 1 else None)(q.uniform(70, 81), q.uniform(14, 54)), 26, 7, (MR_[0], TT, MR_[1]), .5); return B
def kuzey():
    B = Builder(); x0 = 30; yolser(B, z1, [np.array(p, float) for p in ((30, -42), (30, -90), (30, -148))], 7.6, DA, .05); B.box(TT, (30, z1(30, -90) + .02, -95), (.5, .16, 104)) if False else None
    for s, D, t in ((-1, 'ttksdt.kddt.tskt.ktt.dks.ttk.kd', 3), (1, 'kttt.sdk.tdtt.k.dttks.d.ttkd.ts', 7)):
        cadde(B, z1, (30 + s * 5.2, -46), (30 + s * 5.2, -146), 3.2, 4.4, .27, D, TV, tur='dor'); r = random.Random(t); z = -48
        while z > -142:   # arkada dükkân ön duvarları
            L = r.uniform(7, 13); x = 30 + s * 9.4; a, b = (x, z - L), (x, z); a, b = (a, b) if s < 0 else (b, a); r.random() < .8 and yduv(B, a, b, r.uniform(1.4, 4.4), .8, [(L / 2, 1.6, 2.5, 0, 0, 'duz')], TV, None, z1(x, z - L / 2), int(-z), 1.4, TT, MO); z -= L + r.uniform(1, 3)
    # Frontinus Kapısı: üç kemer, iki yuvarlak kule
    y = z1(30, -150); B.push(yercer(30, -150, 0, y)); W = [(-4.25, 2.7), (0, 3.1), (4.25, 2.7)]; [kemer(B, TV, c - w / 2, c + w / 2, -.4, 3.4 if c else 3.6, 1.8, 0, 'kemer', 1.2 if c else .8, ayak=False) for c, w in W]; [B.box(TV, (x, 1.825, 0), (w, 4.45, 1.8)) for x, w in ((-2.225, 1.35), (2.225, 1.35), (-6.3, 1.4), (6.3, 1.4))]; B.box(TT, (0, 6.15, 0), (14.0, .5, 2.1)); tasust(B, (TT, T2), 14.0, 0, lambda q: .0, 1, .5) if False else None
    [B.box(TV, (x, 5.0, 0), (w, 1.9, 1.8)) for x, w in ((-2.225, 1.35), (2.225, 1.35), (-6.3, 1.4), (6.3, 1.4))]; [B.box(TT, (-6.2 + 1.55 * i, 6.7, .1 * (i % 2)), (1.5, .6 , 1.6)) for i in range(9) if i not in (3, 7)]; B.pop()
    for s in (-1, 1): silindir(B, TV, 30 + s * 11.2, -150, y, 4.3, lambda a, s=s: 7.6 + .8 * math.sin(a * 1.0 + s) + .25 * math.sin(a * 5), 1.0, 40, dip=1.5); B.box(TT, (30 + s * 11.2, y + 6.4, -150), (.1, .1, .1)) if False else None
    levha(B, 24.8, -139, .4, z1(24.8, -139), 'FRONTINUS KAPISI|MS 84–86')
    # latrina: kapının yanında, sütunlu tuvalet
    lx, lz = 45, -128; ly = z1(lx, lz); B.push(yercer(lx, lz, -pi / 2, ly)); [yduv(B, a, b, h, .8, O, TV, None, 0, 60 + i, 1.8, TT, MO) for i, (a, b, h, O) in enumerate((((-9, 3), (9, 3), 3.4, [(2.4, 1.3, 2.3, 0, 0, 'duz'), (15.6, 1.3, 2.3, 0, 0, 'duz')]), ((9, 2.2), (9, -3), 3.0, []), ((9, -3.6), (-9, -3.6), 3.8, []), ((-9, -3), (-9, 2.2), 2.8, [])))]
    yatay(B, DA, [(-8.4, -3), (8.4, -3), (8.4, 2.4), (-8.4, 2.4)], .02); B.box(MR_[1], (0, .5, -2.5), (16.4, .16, .8)); B.box(TT, (0, .22, -2.15), (16.4, .42, .1)); [(B.cyl('koyu', (-7.6 + i * .8, .585, -2.55), .11, .012, 14), B.box('koyu', (-7.6 + i * .8, .584, -2.25), (.09, .012, .32))) for i in range(20)]; B.box(TT, (0, .07, -1.5), (16.4, .1, .4)); yatay(B, SUT, [(-8.2, -1.62), (8.2, -1.62), (8.2, -1.38), (-8.2, -1.38)], .125); [kolon(B, TV, -7 + 2.8 * i, .4, .02, 3.6, .24, 'dor', False, kir=h) for i, h in enumerate((None, None, 1.4, None, 2.2, .7))]; B.push(tr(-5.6, 0, .4)); B.box(TT, (0, 3.8, 0), (3.4, .36, .56)); B.pop(); B.pop(); levha(B, 40.4, -118.4, -1.2, z1(40.4, -118.4), 'LATRİNA|ortak tuvalet')
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > 6.4 - 4 and abs(a - 45) > 5 else None)(q.choice((q.uniform(14, 25), q.uniform(35.6, 48))), q.uniform(-146, -46)), 80, 5, (TT, MR_[1], TT), .48); return B
def evmezar(B, x, z, yaw, w, d, h, al, s):
    y = z1(x, z); bina(B, x, z, yaw, w, d, h, y, {'s': [(w / 2, .95, .3 if s % 2 else .02, 1.6, 'duz')]}, .6, TV, T2, 'tas', h - .1, 0, TT, 1.2, TT); B.push(yercer(x, z, yaw, y))
    if al:   # taş beşik çatı
        a, b, u, v = w / 2 + .2, d / 2 + .2, h + .07, h + .07 + w * .26; [B.face(TT, [(q * a, u, -b), (q * a, u, b), (0, v, b), (0, v, -b)], toward=V(q * 99, 99, 0)) for q in (-1, 1)]; [B.face(TV, [(-a, u, q * b), (a, u, q * b), (0, v, q * b)], toward=V(0, u, q * 99)) for q in (-1, 1)]
    B.box(TT, (0, h - .05, 0), (w + .3, .24, d + .3)); B.box(TT, (0, .12, 0), (w + .5, .3, d + .5)) if s % 2 else None; lahit(B, 0, 0, pi / 2, h + al * w * .22 + .05 if not al else h + .1, 2.0, MR_[s % 3], True, 0) if not al else None; B.pop()
def mezar():
    B = Builder(); r = random.Random(9); K = []
    def bos(x, z, q): return all(math.hypot(x - a, z - b) > q + c for a, b, c in K) and float(yk_(np.array(x), np.array(z))) > q * .75 + .9
    for x, z, R in ((41, -172, 4.6), (17.5, -190, 5.2), (43, -205, 3.8)):   # tümülüsler
        y = z1(x, z); K.append((x, z, R)); silindir(B, TV, x, z, y, R, lambda a: 1.5, .7, 40, dip=1); B.lathe('cim', [(R - .1, 1.45), (R * .8, 2.5), (R * .45, 3.4), (0, 3.8)], (x, y, z), 32); B.box(TT, (x, y + 1.6, z + R - .2), (1.5, .25, 1.0)); q = -1 if x > 30 else 1; B.push(yercer(x, z, q * pi / 2, y)); B.box(TT, (0, .8, R + .02), (1.5, 1.7, .5)); B.box('koyu', (0, .68, R + .28), (.8, 1.2, .02)); B.lathe(MR_[0], [(.22, 0), (.26, .3), (.12, .5), (.2, .75), (0, .9)], (0, 3.75, 0), 14); B.pop()
    for i, (x, z, yw, w, d, h, al) in enumerate(((19.4, -168, pi / 2, 4.2, 4.6, 3.2, 1), (20, -178.6, pi / 2, 3.6, 4.0, 2.8, 0), (38.6, -186, -pi / 2, 4.6, 5.2, 3.4, 1), (19.4, -207, pi / 2, 4.4, 5, 3.3, 1), (39, -218, -pi / 2, 3.8, 4.2, 3.0, 0), (20.6, -219, pi / 2, 3.8, 4.4, 3.0, 1), (40, -194.6, -pi / 2, 3.4, 3.8, 2.7, 0))): K.append((x, z, 3.6)); evmezar(B, x, z, yw, w, d, h, al, i)
    n = 0
    for _ in range(900):
        x, z = r.uniform(12, 48), r.uniform(-236, -160)
        if n > 46 or not bos(x, z, 1.5): continue
        K.append((x, z, 1.2)); y = z1(x, z); n += 1; yw = r.choice((0, pi / 2)) + r.uniform(-.25, .25); m = (TT, MR_[1], T2, MR_[0])[n % 4]
        if n % 3 == 0: B.box(TV, (x, y + .3, z), (2.7, 1.5, 1.7), (0, yw, 0)); y += 1.05
        lahit(B, x, z, yw, y, r.uniform(1.9, 2.3), m, n % 5 != 1, r.uniform(0, .35) if n % 4 == 0 else 0)
    # Ammianos'un lahdi: su çarkıyla çalışan taş testere kabartması
    x, z = 25.4, -184; y = z1(x, z); B.push(yercer(x, z, pi / 2, y)); B.box(TV, (0, .3, 0), (3.0, .9, 1.7)); lahit(B, 0, 0, 0, .75, 2.3, MR_[0], True, 0); q = lambda a, b, c, d, e: B.tube(MR_[2], [(a, b, .47), (c, d, .47)], e, 8); P = [(-.62 + .2 * cos(t), 1.18 + .2 * math.sin(t)) for t in np.linspace(0, 2 * pi, 17)]; [q(*a, *b, .02) for a, b in zip(P, P[1:])]; [q(-.62, 1.18, -.62 + .2 * cos(t), 1.18 + .2 * math.sin(t), .012) for t in np.linspace(0, pi, 5)[:-1]]; [q(-.62 + .2 * cos(t), 1.18 + .2 * math.sin(t), -.62 + .2 * cos(t + pi), 1.18 + .2 * math.sin(t + pi), .012) for t in np.linspace(0, pi, 5)[:-1]]; q(-.42, 1.18, .1, 1.18, .016); q(.1, 1.18, .35, 1.3, .016); q(.1, 1.18, .35, 1.04, .016); [B.box(MR_[2], (.62, y_, .46), (.34, .16, .06)) for y_ in (1.3, 1.04)]; [q(.3, y_ + .05, .85, y_ + .05, .012) for y_ in (1.33, 1.07)]; B.pop(); levha(B, 27, -180.6, .9, z1(27, -180.6), 'AMMİANOS’UN LAHDİ|taş testere')
    levha(B, 26, -161, .5, z1(26, -161), 'KUZEY NEKROPOLÜ|1.200’den çok mezar'); return B
def sehitlik():
    B = Builder(); B.push(tr(KX, KY, KZ)); R = 9.6; Q = [(R * cos(k * pi / 4 + pi / 8), R * math.sin(k * pi / 4 + pi / 8)) for k in range(8)]
    for k in range(8):
        b, a = Q[k], Q[(k + 1) % 8]; M, L = cerceve(a, b); B.push(M); w = 3.9; e = (L - w) / 2; B.box(TV, (e / 2 - .2, 2.0, -.55), (e + .4, 5.0, 1.3)); B.box(TV, (L - e / 2 + .2, 2.0, -.55), (e + .4, 5.0, 1.3)); k not in (2, 5) and (kemer(B, TV, e, L - e, 4.4, 4.45, 1.3, -.55, 'kemer', .7, ayak=False), B.box(TT, (L / 2, 7.2, -.55), (w + .4, .3, 1.5)), [B.box(TV, (x, 5.7, -.55), (e + .4, 2.6, 1.3)) for x in (e / 2 - .2, L - e / 2 + .2)]); B.pop()
    yatay(B, DA, [(q[0] * .97, q[1] * .97) for q in Q], .03); B.box(MR_[1], (4.6, .5, 0), (1.0, .95, 1.6)); [B.box(TT, (5.2, .1, s * 3.1), (3.4, .2, .3)) for s in (-1, 1)]
    # çevresinde kare planlı odalar
    H = 15.4
    for k in range(4):
        B.push(ry(k * pi / 2)); O = [(H + (0 if q == 0 else 0), 2.6, 3.0, 0, 0, 'kemer') for q in (0,)] + [(q, 1.1, 2.2, 0, 0, 'duz') for q in (4, 9, 22, 27)]; yduv(B, (-H, H), (H, H), 2.6, .9, O, TV, None, 0, 5 + k, 1.3, TT, MO); yduv(B, (-H + 5.4, H - 5), (H - 5.4, H - 5), 1.5, .7, [(q, 1.1, 2.0, 0, 0, 'duz') for q in (2.6, 10, 17.6)], T2, None, 0, 9 + k, .8, TT, MO); [yduv(B, (x, H - 5), (x, H - .9), 1.7, .6, [], T2, None, 0, 14 + k + i, .9, TT, MO) for i, x in enumerate((-9.6, -3.6, 3.6, 9.6))]; B.pop()
    [kolon(B, MR_[0], 3.6 * cos(q), 3.6 * math.sin(q), .03, 3.6, .22, 'korint', kir=h) for q, h in ((.8, 1.1), (2.3, None), (4.0, .6), (5.5, 2.4))]; B.pop(); levha(B, KX - 17.6, KZ + 6, -pi / 2 + .4, z1(KX - 17.6, KZ + 6), 'AZİZ FİLİPUS|sekizgen şehitlik')
    a, b = (118, -50), (129.6, -60); bloklar(B, z1, lambda q: (lambda u, v: (u, v) if float(yk_(np.array(u), np.array(v))) > 1 and max(abs(u - KX), abs(v - KZ)) > 16.5 else None)(q.uniform(126, 166), q.uniform(-88, -44)), 26, 7, (TT, MR_[1]), .5); return B
def uzak():
    U = Builder(); r = random.Random(5)   # ovadaki Pamukkale köyü
    for i in range(170): x, z = -330 - abs(r.gauss(0, 1)) * 190, r.gauss(40, 230); evuzak(U, x, z, r.uniform(0, 3), r.uniform(9, 16), r.uniform(8, 11), r.choice((1, 2, 2, 3)), 2.9, z1(x, z), 'siva', boya(r.choice(('#efe7d6', '#e6d9c0', '#d9c6a4', '#f1ede2'))), i)
    return U
def model(): return {'traverten': traverten(), 'havuz': havuz(), 'tiyatro': tiyatro(), 'kuzey': kuzey(), 'mezar': mezar(), 'sehitlik': sehitlik(), 'uzak-koy': uzak()}
def serp(r):
    L = []
    def ok(x, z):
        a = math.hypot(x - TIY.cx, z - TIY.cz); return x > 9 and float(yk_(np.array(x), np.array(z))) > .8 and max(abs(x - 34) - 12, abs(z - 40) - 9.6) > 0 and max(abs(x - 63) - 9, abs(z + 12) - 7) > 0 and max(abs(x - 26) - 10, abs(z + 10) - 8.4) > 0 and not (a < TIY.R1 + 2 and x > 76) and not (76 < x < 98 and abs(z - 34) < 20) and max(abs(x - KX), abs(z - KZ)) > 16.6 and not (18 < x < 50 and -156 < z < -145) and max(abs(x - 45) - 4.6, abs(z + 128) - 10) > 0 and not (abs(x - 30) < 10 and -150 < z < -44)
    for _ in range(8200): x, z = r.uniform(9, 168), r.uniform(-238, 64); ok(x, z) and L.append((r.choice(('kuruot', 'ot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    for x, z, k, h in ((23, 33, 14, 5), (24, 46, 14, 5.5), (45, 47, 14, 5), (46, 33, 14, 5), (34, 51, 10, 8), (28, 51.6, 10, 9), (41, 51, 10, 8), (13, 44, 8, 6), (12, 24, 10, 8), (12, -2, 10, 9), (13, 34, 12, 4)): L.append((k, x, z, h, .95))
    for _ in range(1400):
        x, z = r.uniform(9, 420), r.uniform(-420, 300)
        if not ok(x, z) or (x < 170 and -240 < z < 66 and r.random() < .84) or (12 < x < 50 and z < -158 and z > -240): continue
        L.append((r.choice((10, 8, 12, 7, 10, 11)), x, z, r.uniform(4, 9), .92))
    for _ in range(420): x, z = -300 - abs(r.gauss(0, 1)) * 260, r.gauss(0, 330); L.append((r.choice((7, 11, 5, 8)), x, z, r.uniform(6, 11), .9))
    return L
DURAK = [('traverten', 4.4, z1(4.4, 20), 20), ('kanal', 4.2, 0, -8), ('antikhavuz', 28, z1(28, 29), 29), ('plutonion', 63, .23, -8.4), ('tiyatro', 93, 2.4, 34), ('cadde', 30, z1(30, -78), -78), ('latrina', 45.4, z1(45, -128), -124), ('kapi', 30, z1(30, -146), -146), ('nekropol', 28.6, z1(28.6, -184), -184), ('sehitlik', KX, KY, KZ)]
