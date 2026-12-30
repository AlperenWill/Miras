"""Dara (Mardin, Oğuz): taş ocağından bozma nekropol, üç katlı Büyük Galerili Mezar, agora caddesi, üç kemerli köprü, sur kapısı ve yer altı sarnıcı.
Kaynak: docs/DARA.md. Kaynaklı ölçüler: galerili mezarın orta katı 8,60 × 11,17 m, galeri kotu +3,30 m; cadde ~5,5 m; dükkânlar ~5 × 5 m; giriş avlusu ~14 × 9 m.
Yapılar arasındaki uzaklıklar kısaltıldı; sarnıcın ölçüleri, mezar cephelerinin sırası, sur ve kapı temsilîdir."""
from yer_kit import *
K_ = boya('#ffeccc', 'tuf'); I_ = boya('#fff0d6', 'tuf-oda'); KS = boya('#fff0d4', 'kesme'); KT = boya('#fbe8ca', 'kirectasi'); ML = boya('#ffebcc', 'moloz'); DS = boya('#f0e2c8', 'doseme')
gy.TILE['img:ezekiel'] = 1.0; gy.MATS['img:ezekiel'] = ('#c9a472', .92, 0); W_ = (1, .87, .68)
BAS = (4, 0, 38, .06); SINIR = [(-40, 42), (72, 42), (74, -20), (60, -49), (42, -49), (40, -24), (34, 2), (22, -4), (12, -24), (-22, -24), (-34, 0)]
TABAN = ('tuf', '#ffeccc'); ISIK = {'yar': (2816, 28), 'mezar': (2560, 40), 'kent': (2560, 28), 'sarnic': (2304, 32)}; GUNES = ((.42, .7, .58), 3.1, (1, .93, .8)); TAVAN = 200; ADIM = .22; YASAK = {'koyu', 'su'}
CZ = [(-60, 6), (-48, -4), (-40, -10), (-33, -13.1), (-30, -11), (-24, -8.3), (-18, -7.3), (-13.5, -5.9), (-9, -3.5), (-7.6, -2.6), (-6.4, -5.5), (0, -5.3), (9, -5.9), (21, -5), (27, -1), (31, 6), (34, 14), (37, 24)]; cl = lambda x: np.interp(x, [p[0] for p in CZ], [p[1] for p in CZ])
yk = lambda x: 8.0 * yumusak((34.5 - np.asarray(x, float)) / 9) * (1 - .55 * yumusak((-np.asarray(x, float) - 38) / 22)) + .9 * fgur(np.asarray(x, float) * .06, 0, 0, 3) * yumusak((33 - np.asarray(x, float)) / 8)
# tarama (Sidar Alışık, CC BY 4.0): cephe z ≈ -5.5'te, kabartmalı kemer elle yapılan üst kapının (x = -4.6) üstünde. Birim × 4 tahminîdir (taramada ölçek yok).
def _mat():
    u = V(math.tan(math.radians(-2.35)), math.tan(math.radians(-.65)), 1); u /= np.linalg.norm(u); x = V(1, 0, 0) - u[0] * u; x /= np.linalg.norm(x); y = np.cross(u, x); k = 4.0; f = math.radians(13); X_, Y_ = cos(f) * x - math.sin(f) * y, math.sin(f) * x + cos(f) * y; X0, Y0 = 9.3 * cos(f) - 6 * math.sin(f), 9.3 * math.sin(f) + 6 * cos(f)
    g = lambda a: V(a[0], -a[2], a[1]); M = np.eye(4)
    for i, e in enumerate(np.eye(3)): M[:3, i] = k * (X_ @ g(e)), k * (u @ g(e)), -k * (Y_ @ g(e))
    M[:3, 3] = -X0 * k - 2.9, .65 * k, Y0 * k - 7; return M
TX = (-31.6, 21.6); ON = [(-32, -1), (-28, .3), (-22, -.5), (-16, -2.2), (-10, -1.9), (-8.8, -.4), (-7.4, -.4), (-6, -3.0), (22, -3.2)]; on = lambda x: np.interp(x, [p[0] for p in ON], [p[1] for p in ON])   # taramanın ön kesim çizgisi
arka = lambda x: np.where(np.asarray(x) < -21, cl(x) - 4.5, -15.6)
def _sil(x, y, z, r, g, b):
    s = (x < TX[0]) | (x > TX[1]) | (z > on(x)) | (z < arka(x)) | ((b > r * .97) & (r + g + b > 1.5) & (y > 5)) | (y > 13.5)
    for X, Y, w, h, W, H in MZ: s = s | ((np.abs(x - X) < W / 2 + .02) & (y > Y + .1) & (y < Y + H + .05) & (z < cl(X) + 1.9) & (z > -9.4))
    return s
def _it(x, y, z):
    """Kapının arkasındaki açık çukur mezarın içine taşmasın; ön kesim kenarı arazinin altına kıvrılsın"""
    z = np.where((np.abs(x) < 8.4) & (y < 7) & (y > 2) & (z < -8.62), -8.62, z); w = yumusak((z - on(x) + .85) / .7) * (y < 4) * (x > TX[0] - 1) * (x < TX[1] + 1); return x, y * (1 - w) + np.minimum(y, tabl(x, z) - .35) * w, z
def _boya(x, y, z, c):
    """Taramaya işlenmiş sert gölgeyi açar, gökyüzü bulaşmış kenarları ot rengine çeker"""
    l = c.mean(1); k = np.clip((.62 - l) / .1, 0, 1) * ((y < 3.7) & (x > 6.5) | (y < 1.2)); c = c * (1 - k[:, None]) + k[:, None] * np.array([.93, .81, .61]) * np.clip(.62 + l * .95, .72, 1.05)[:, None]; m = np.clip((c[:, 2] - c[:, 0] * .84) / .12, 0, 1)[:, None] * (y > 6)[:, None]; return c * (1 - m) + m * np.array([.70, .66, .44]) * np.clip(l / .62, .8, 1.1)[:, None]
TARAMA = ['yamac']; TARAMA_DETAY = TARAMA; TARAMA_RENK = dict(yamac=('#e0c08a', .75, .96)); TARAMA_KUR = {}                                # MZ aşağıda tanımlanınca doldurulur
TAB = np.array([[10.4,10.4,10.4,9.7,9.1,9.3,10.3,10.9,11.3,11.6,11.8,12.1,12.1,12.3,12.3,12.4,12.5,12.4,12.6,12.4,12.5,12.1,12.1,12.1,12.0,11.6,11.4,11.3],[9.5,9.5,10.4,9.0,9.1,9.0,9.2,10.1,10.6,10.8,10.2,10.8,11.4,11.4,11.6,11.6,11.6,11.7,11.5,11.5,11.4,11.5,11.5,11.5,11.7,10.8,10.8,10.8],[5.9,2.9,6.3,8.5,8.6,9.2,8.9,9.1,9.7,9.5,9.3,10.1,10.5,10.5,10.6,10.7,10.6,10.7,10.6,10.4,10.4,10.4,10.3,10.5,10.5,11.2,11.2,11.2],[1.8,2.5,3.6,6.2,7.1,8.4,8.4,8.6,8.9,9.0,9.3,9.6,9.5,9.6,9.7,9.7,9.9,9.9,10.0,10.0,9.8,9.7,9.7,9.8,9.9,10.3,10.3,10.3],[2.0,1.7,1.7,4.0,6.1,7.0,7.4,8.0,8.5,8.4,8.8,9.2,9.2,5.7,5.6,4.9,4.9,9.2,9.2,9.3,9.0,8.9,9.0,9.0,9.0,9.0,8.6,8.3],[1.0,1.2,1.3,0.7,1.1,2.1,2.7,3.0,7.3,8.1,8.1,8.6,8.7,7.3,5.9,4.7,5.6,6.9,8.2,8.2,7.9,7.1,8.0,8.5,8.5,8.4,7.7,7.6],[0.8,0.9,0.7,0.5,0.7,0.7,0.2,0.3,1.6,2.9,4.1,4.0,6.9,3.0,3.0,3.4,3.0,0.4,0.4,1.2,0.6,0.6,1.0,0.8,1.0,1.0,1.0,1.0],[1.2,1.2,0.8,0.7,0.6,0.3,0.1,-0.4,-0.5,-0.3,0.1,2.7,3.7,0.9,0.1,-0.2,-0.2,-0.1,0.0,0.1,0.1,0.1,0.1,-0.3,0.1,0.1,0.1,0.1],[1.6,1.5,0.9,0.6,0.2,0.1,-0.3,-0.7,-0.7,-0.6,-0.6,-0.5,0.2,0.2,0.2,0.0,-0.0,-0.0,0.2,0.1,0.1,0.0,-0.4,-0.4,0.1,0.1,0.1,0.1],[1.4,1.2,1.0,0.2,0.1,0.0,-0.3,-0.8,-0.9,-0.8,-0.5,-0.4,-0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.2,-0.2,-0.4,-0.4,-0.4,-0.2,0.1,0.1,0.1],[1.3,0.8,0.3,0.1,-0.2,-0.2,-0.8,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,0.2,0.2,0.2,0.2,0.2,-0.1,-0.1,-0.4,-0.4,-0.4,-0.3,0.1,0.1,0.1]])
def tabl(x, z): i, j = np.clip((np.asarray(x, float) + 32) / 2, 0, TAB.shape[1] - 1.001), np.clip((np.asarray(z, float) + 18) / 2, 0, TAB.shape[0] - 1.001); u, v = i.astype(int), j.astype(int); f, e = i - u, j - v; return (TAB[v, u] * (1 - f) + TAB[v, u + 1] * f) * (1 - e) + (TAB[v + 1, u] * (1 - f) + TAB[v + 1, u + 1] * f) * e
OXX = lambda z: 67.5 + 1.6 * np.sin(np.asarray(z, float) * .05); CX0, CX1, CY, CZ0, CZ1 = 43, 57, -11, -48, -27
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); n = fgur(x * .05, z * .05, 0, 3); d = cl(x) - z; pl = yk(x) + .9 + .3 * np.clip(d - 5.6, 0, 10) + .018 * np.maximum(0, d - 10); h = pl * yumusak((d - 1.6) / 2.6) * (x < 38)
    h = h + .22 * n * yumusak((-d - 4) / 8) * (x < 38) * yumusak((36 - x) / 6); u = np.abs(x - OXX(z)); h = h - 3.1 * (1 - yumusak((u - 3.4) / 2.6)); h = h + 9 * yumusak((x - 82) / 60) * (1 + .4 * fgur(x * .02, z * .02, 0, 2)); r = np.hypot(x - 10, z)
    w = yumusak((x + 35) / 4) * yumusak((25 - x) / 4) * yumusak((z + 22) / 6) * yumusak((6 - z) / 5); h = h * (1 - w) + (np.minimum(np.minimum(tabl(x, z), tabl(x, z + .9)), tabl(x, z + 1.7)) - .05) * w     # z + …: dik yüzün dibinde arazi sivri uç yapmasın
    kz = yumusak((-z - 60) / 90) * yumusak((x - 30) / 12); h = h + 7 * kz * (u > 5); uz = yumusak((r - 280) / 900); return h * (1 - .4 * yumusak((r - 200) / 400)) + uz * yumusak((-z + 150) / 500) * (110 + 100 * fgur(x * .002, z * .002, 0, 4)) - 9 * yumusak((z - 60) / 260)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def araziKes(x, z): d = cl(x) - z; return ((d > np.where((x > -31.2) & (x < 21.2), cl(x) - on(x) + 1.25, .9)) & (d < 5.6) & (x < 33) & (x > -58)) | ((x > CX0 - .4) & (x < CX1 + .4) & (z > CZ0 - .4) & (z < CZ1 + .4))
etekDip = lambda x, z: -99 if z > cl(x) - 4 else 6.5 if abs(x) < 9 else 2.45 if min(abs(x + 17), abs(x - 17.4)) < 1.95 else -99      # gezilen mezarların tavanı
YOL = [(egri([(5, 46), (4, 37), (2, 24), (0, 10), (-1.2, -2.6)]), 2.6), (egri([(1.2, 14), (-8, 7), (-16.6, -2.0)]), 1.7), (egri([(2, 24), (18, 20), (30, 15), (39, 13), (51, 13)]), 2.6), (egri([(-8, 7), (-18, 9), (-25, 13.5)]), 1.5), (egri([(1, 12), (9, 4), (16.6, -2.9)]), 1.6)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); m = .5 + .5 * fgur(x * .3, z * .3, 0, 2); g = karis(linr('#a59153'), linr('#83894a'), n); g = karis(g, linr('#cfa974'), yumusak((.88 - ny) / .2) * .85); g = karis(g, linr('#cdb083'), yumusak((m - .55) / .25) * .45 * (np.abs(x) < 80)); g = karis(g, linr('#6f7f3c'), np.exp(-((x - OXX(z)) / 7) ** 2) * .6)
    return karis(g, linr('#d1b485'), yumusak((.5 + .5 * n - yolu(x, z)) / .5) * .85)
ARAZI = dict(cx=16, cz=-2, yari=76, R=2400, n=300, mal='cim', isik=78)
def kem(w, h, y=0): return dict(x0=-w / 2, x1=w / 2, y0=y, y1=y + h - w / 2, b='kemer')
def kay(o, c): return dict(o, x0=o['x0'] + c, x1=o['x1'] + c)
def nis(B, o, d=1.05, tekne=True):
    """Duvardaki açıklığın arkasındaki mezar nişi (arkosolyum); yerel: duvar düzlemi z=0"""
    soge(B, I_, o, d); K = kenar(o, 12); B.face(I_, [(o['x0'], o['y0'], -d)] + [(x, ust(o, x), -d) for x in kenar(o)] + [(o['x1'], o['y0'], -d)], toward=V((o['x0'] + o['x1']) / 2, 0, 99))
    if tekne: a, b = o['x0'] + .14, o['x1'] - .14; B.face('koyu', [(a, o['y0'] + .012, -d + .14), (b, o['y0'] + .012, -d + .14), (b, o['y0'] + .012, -.2), (a, o['y0'] + .012, -.2)], toward=V(0, 99, 0))
def cephe(B, x, y=0, w=1.1, h=2.0, W=1.9, H=2.6, acik_=0, yaw=0, z=None, sus=0):
    """Kaya yüzündeki mezar kapısı; acik_: arkasındaki geçidin uzunluğu (0: kapalı)"""
    W += .5; H += .5; B.push(yercer(x, cl(x) if z is None else z, yaw, y)); o = kem(w, h); B.push(tr(-W / 2, 0, 0)); duvar(B, K_, W, -.5, H, [kay(o, W / 2)]); B.pop(); soge(B, I_, o, acik_ or 1.0)
    if not acik_: B.box('koyu', (0, h / 2, -1.02), (w + .4, h + .5, .02))
    if sus: [B.box(K_, (s * (w / 2 + .16), h * .4, .05), (.18, h * .8, .1)) for s in (-1, 1)]; kemer(B, K_, -w / 2 - .02, w / 2 + .02, 0, h - w / 2, .1, .05, b='kemer', et=.24, ayak=False)
    B.pop()
MZ = [(-1.2, 0, 1.4, 2.3, 2.1, 2.45), (-4.6, 3.3, 1.5, 2.1, 2.1, 2.05), (-17, 0, 1.15, 2.05, 2.1, 2.5), (17.4, 0, 1.15, 2.05, 2.1, 2.5)]; ONE = (.15, .15, .95, .5)   # ONE: kapı yüzünün cepheden öne çıkması
DIG = [(-49, .3, 0), (-43.5, 0, 1), (-37, 0, 0), (-33.4, .2, 1), (-28, 0, 1), (-25.2, 2.7, 0), (-20.6, 3.4, 0), (-10.6, 0, 1), (-13.4, 3.6, 0), (4.4, 0, 1), (8, 0, 0), (11.2, .4, 1), (7.4, 3.8, 0), (13, 4.0, 0), (20.6, 3.0, 0), (22.4, 0, 0), (25.6, .2, 1)]
DIG = [q for q in DIG if q[0] < -35 or q[0] > 23]                                        # ortadaki mezar kapıları taramadan gelir
TARAMA_KUR['yamac'] = dict(M=_mat(), ucgen=170000, doku=4096, mesafe=.12, kirinti=3000, sil=_sil, boya=_boya, it=_it)
yawk = lambda x: math.atan2(-(cl(x + .6) - cl(x - .6)), 1.2)
def yarlar():
    B = Builder(); r = random.Random(4); dl = lambda a, b: [(yercer(x, float(cl(x)), yawk(x), y), 1.8, 2.45) for x, y, s in DIG if a < x < b]
    for a, b in ((-60, -27.6), (20.2, 35.1)):
        P = [(x, float(cl(x)) - .8 * (-32.5 < x < 23)) for x in np.arange(a, b, 1.6)]; L_ = np.r_[0, np.cumsum([math.dist(p, q) for p, q in zip(P, P[1:])])]; X_ = [p[0] for p in P]; yar(B, K_, P, -.6, lambda s, L_=L_, X_=X_: float(yk(np.interp(s, L_, X_))) + .5, 6, amp=.62, egim=.02, ad=.95, tepe=8, tabaka=.2, sutun=.75, ak=1.5, delik=dl(a, b))
    for i, (x, y, w, h, W, H) in enumerate(MZ): cephe(B, x, y, w, h, W, H, float(cl(x)) + ONE[i] + 8.8 if i < 2 else 1.4 + ONE[i], z=float(cl(x)) + ONE[i], sus=i > 1)
    for x, y, s in DIG: cephe(B, x, y, 1.0, 1.85, 1.8, 2.45, 0, yawk(x), sus=s)
    # anıtsal üst kapı: kademeli kemer, kabartma, önündeki sahanlık ve basamak
    for X in (-1.2, -17, 17.4): z = float(cl(X)); B.box(K_, (X, -.17, z + 1.1), (2.3, .42, 2.3)); B.box(K_, (X, -.3, z + 2.5), (2.6, .4, .7))
    zk = float(cl(-4.6)) + .15; B.box(K_, (-4.6, 1.55, zk + .9), (2.4, 3.5, 1.8)); basamak(B, (-4.6, zk + 1.8, 3.3), (-4.6, zk + 7.3, z1(-4.6, zk + 7.3)), 1.6, K_, .2, 1.2)
    # serbest duran kaya kütlesi ve kemerli nişler
    q = [(-29.6, 14.6), (-23.4, 15.4), (-22.6, 20.2), (-28.6, 21)]; kayalik(B, K_, q, -.3, lambda x, z: 6.6 + .8 * float(gur(x * .3, z * .3, 0, 3)), 5, amp=.35, ic=.03, duz=3.4, tepe=.5, tabaka=.25)
    M, L = cerceve(q[1], q[0]); M, L = cerceve(q[0], q[1]); n_ = -V(-(q[1][1] - q[0][1]), 0, q[1][0] - q[0][0]) / L
    # avlu: alçak kesme basamaklar, basit sandık mezarlar, lahitler
    for i, (x, z, a, k) in enumerate(((-9, 1.4, .05, 1), (-9.2, 4.6, .1, 0), (7.8, .4, -.05, 1), (11, 3.4, .1, 1), (-13.6, 2.2, 1.5, 1), (22, 5, .7, 0), (-20.4, 3.6, .3, 1), (12.6, 9.6, 1.2, 1))): lahit(B, x, z, a, z1(x, z) - .1, 2.0, KT, bool(k), .12 * (i % 3 == 0))
    for i in range(16):
        x, z = 8 + (i % 4) * 2.1 + r.uniform(-.2, .2), 14 + (i // 4) * 3.0; y = z1(x, z)
        if float(yolu(np.array(x), np.array(z))) < 1.3: continue
        [B.box(KT, (x + s * .42, y + .06, z), (.1, .3, 2.0), (0, r.uniform(-.03, .03), 0)) for s in (-1, 1)]; [B.box(KT, (x, y + .06, z + s * .98), (.84, .3, .1)) for s in (-1, 1)]; (i % 3) and B.box(KT, (x, y + .2, z), (.96, .1, 2.0 if i % 2 else 1.1), (0, .05, .02))
    for i in range(46):
        x = r.uniform(-52, 30); z = float(cl(x)) + r.uniform(1.4, 5); q_ = r.choice((.25, .4, .6, .9))
        if float(yolu(np.array(x), np.array(z))) < 1.0 or -9 < x < 1 and z < 4 or z < float(on(x)) + .4 and -32 < x < 22 or abs(x - 17) < 2 or abs(x + 17) < 2: continue
        kayac(B, K_, x, z1(x, z), z, q_, None, i, 8)
    for i, (p, w) in enumerate(EG): yolser(B, z1, p, w, boya('#f2e2c4', 'kum'), .07 - .008 * i, 4)
    X = np.arange(-32, 23.1, .7); q = np.linspace(0, 1, 7)                                   # taramanın ön kenarının altındaki toprak: aralıktan boşluk görünmesin
    f = lambda x, t: (lambda z: (x, min(float(tabl(x, z)) - .3, float(tabl(x, z + 1.2)) - .3, 1.2 if x < -20 else .1, z1(x, z) - .12), z))(float(on(x)) + .8 + t * (max(float(cl(x)) + .5, float(on(x)) - 3.4) - float(on(x)) - .8))
    [B.face(boya('#d8bd92', 'toprak'), [f(a, s), f(b, s), f(b, t), f(a, t)], toward=V(a, 999, 0), smooth=True) for a, b in zip(X, X[1:]) for s, t in zip(q, q[1:])]
    for i in range(110):                                                                     # taramanın ön kesim çizgisini örten taşlar
        x = -31 + i * .48; z = float(on(x)) + r.uniform(-.25, .2)
        if min(abs(x + 1.2), abs(x + 17), abs(x - 17.4), abs(x + 4.6)) > 1.3: kayac(B, K_, x, z1(x, z) - .02, z, r.choice((.14, .2, .28, .4)), None, 200 + i % 19, 6)
    for i, (x, z, q) in enumerate(((19.7, -4.9, 1.0), (20.5, -4.0, 1.25), (21.6, -3.9, 1.1), (22.6, -4.1, .8), (20.0, -6.0, 1.5), (21.2, -3.0, .5), (19.4, -3.7, .45), (-31.2, -2.2, .8), (-31.4, -3.6, 1.05), (-31.0, -5.0, .9), (-31.5, -6.4, 1.2), (-31.1, -7.9, 1.0), (-31.6, -9.4, 1.4), (-32.4, -4.8, .7), (-30.3, -1.6, .5), (-32.2, -2.8, .5), (-15.4, -4.6, .5), (-15.1, -5.3, .7))):
        kayac(B, K_, x, z1(x, z) - .05, z, q, None, 400 + i, 11)                             # taramanın iki yan kenarındaki aralığı örten kayalar
    levha(B, 7.4, 30, .15, z1(7.4, 30), 'DARA|NEKROPOL'); bank(B, -4.6, 13.5, .5, z1(-4.6, 13.5)); bank(B, 14, 25, .2, z1(14, 25)); return B
HX, HZ0, HZ1, GX, GZ0, HT = 5.585, -17.4, -8.8, 7.8, -19.5, 6.15
def mezarlar():
    """Büyük Galerili Mezar ve gezilebilen iki küçük mezar"""
    B = Builder(); r = random.Random(7); g = 3.3
    # orta kat duvarları: her yanda kemerli mezar nişleri
    for d, a, b in (('n', (-HX, HZ0), (HX, HZ0)), ('w', (-HX, HZ1), (-HX, HZ0)), ('e', (HX, HZ0), (HX, HZ1))):
        M, L = cerceve(a, b); n = 5; O = [dict(x0=L * (i + .5) / n - .66, x1=L * (i + .5) / n + .66, y0=.62, y1=1.35, b='kemer') for i in range(n)]; O = [o for o in O if not (d == 'e' and o['x1'] > L - 1.5)]; B.push(M); duvar(B, I_, L, 0, g, O); [nis(B, o) for o in O]; [B.box(I_, ((o['x0'] + o['x1']) / 2, .64, .03), (1.5, .1, .08)) for o in O]; B.pop()
    M, L = cerceve((GX, HZ1), (-GX, HZ1)); B.push(M); duvar(B, I_, L, 0, HT, [kay(kem(1.4, 2.3), GX + 1.2), kay(kem(1.5, 2.1, g), GX + 4.6)]); B.pop()
    # galeri katı: üç yanı dolaşan balkon
    M, L = cerceve((-GX, HZ1), (-GX, GZ0)); B.push(M); O = [kay(kem(1.5, 1.7, g + .5), L * (i + .5) / 4) for i in range(4)]; duvar(B, I_, L, g, HT, O); [nis(B, o, .5, False) for o in O]; B.pop(); M, L = cerceve((GX, GZ0), (GX, HZ1)); B.push(M); O = [kay(kem(1.5, 1.7, g + .5), L * (i + .5) / 4) for i in range(4)]; duvar(B, I_, L, g, HT, O); [nis(B, o, .5, False) for o in O]; B.pop()
    M, L = cerceve((-GX, GZ0), (GX, GZ0)); B.push(M); O = [kay(kem(1.6, 1.7, g + .5), L * (i + .5) / 5) for i in range(5)]; duvar(B, I_, L, g, HT, O); [nis(B, o, .5, False) for o in O]; B.pop()
    for q in ([(-GX, GZ0), (GX, GZ0), (GX, HZ0), (-GX, HZ0)], [(-GX, HZ0), (-HX, HZ0), (-HX, HZ1), (-GX, HZ1)], [(HX, HZ0), (GX, HZ0), (GX, HZ1), (HX, HZ1)]): yatay(B, I_, q, g)
    B.box(I_, (-4.6, g - .18, -9.75), (1.98, .36, 1.9)); [B.box(KS, (x, (g - .36) / 2, -10.55), (.3, g - .36, .3)) for x in (-5.4, -3.8)]                       # üst kapının iç sahanlığı
    x, z = -5.9, -11.6; bz = (HZ1 - GZ0) / 2; cz = (HZ1 + GZ0) / 2; damgoz(B, I_, x, cz, GX + x, bz, .75, HT, alt=True); B.face(I_, [(2 * x + GX, HT, GZ0), (GX, HT, GZ0), (GX, HT, HZ1), (2 * x + GX, HT, HZ1)], toward=V(0, -999, 0)); B.lathe(I_, [(.75, 0), (.4, 4.6)], (x, HT, cz), 26, inward=True); B.face('isik-gun', [(x + .5 * cos(k * pi / 10), HT + 3.9, cz + .5 * math.sin(k * pi / 10)) for k in range(20)], toward=V(x, -999, cz))
    kork = lambda P: korkuluk(B, P, 1.0, 2.2); kork([(-3.66, g, -8.86), (-3.66, g, -10.62), (-HX - .1, g, -10.62), (-HX - .1, g, HZ0 - .1), (HX + .1, g, HZ0 - .1), (HX + .1, g, -10.32)])
    # taban: kapak taşlı dört kanal; biri camla örtülü, altında alt kat
    ka = [(-3.6, -16.6, -9.8), (-1.2, -16.6, -11.2), (3.6, -16.6, -13.2)]; X_ = [(-HX, HX)]
    kz0, kz1, kx0, kx1 = -16.4, -11.4, .7, 1.7; [yatay(B, I_, q, 0) for q in ([(-HX, HZ0), (HX, HZ0), (HX, kz0), (-HX, kz0)], [(-HX, kz1), (HX, kz1), (HX, HZ1), (-HX, HZ1)], [(-HX, kz0), (kx0, kz0), (kx0, kz1), (-HX, kz1)], [(kx1, kz0), (HX, kz0), (HX, kz1), (kx1, kz1)])]
    for x, a, b in ka:
        z = a
        while z < b - .2: l = min(r.uniform(.6, .95), b - z); B.box(KS, (x, .03, z + l / 2), (.98, .1, l - .03), (0, r.uniform(-.02, .02), 0)); z += l
    M_ = [((kx0, kz1), (kx0, kz0)), ((kx1, kz0), (kx1, kz1)), ((kx0, kz0), (kx1, kz0)), ((kx1, kz1), (kx0, kz1))]
    for a, b in M_: M, L = cerceve(a, b); B.push(M); duvar(B, I_, L, -2.2, 0, []); B.pop()
    yatay(B, 'toprak', [(kx0, kz0), (kx1, kz0), (kx1, kz1), (kx0, kz1)], -2.2); [B.tube(boya('#e6d9bd', 'krem'), [(x := r.uniform(.8, 1.6), y := -2.14 + r.uniform(0, .14), z := r.uniform(kz0 + .1, kz1 - .1)), (x + .3 * cos(a := r.uniform(0, 6.3)), y + .02, z + .3 * math.sin(a))], .022, 5) for _ in range(170)]
    korkuluk(B, [(kx0 - .12, 0, kz0 - .12), (kx1 + .12, 0, kz0 - .12), (kx1 + .12, 0, kz1 + .12), (kx0 - .12, 0, kz1 + .12), (kx0 - .12, 0, kz0 - .12)], .95, 1.6); [B.box('demir', (1.2, -.03, z), (1.0, .05, .05)) for z in np.arange(kz0 + .4, kz1, .45)]
    for x in (-2.4, 2.6): B.box(KS, (x, HT / 2, -13.6), (.72, HT, .72)); B.box(KS, (x, .16, -13.6), (.98, .32, .98)); B.box(KS, (x, HT - .22, -13.6), (1.1, .44, 1.1))
    B.push(ry(pi / 2)); merdiven(B, I_, 8.84, 10.1, .95, 5.62, 0, g); B.pop()
    # küçük mezarlar
    for x in (-17, 17.4):
        zz = float(cl(x)) - 1.4; a, h = 1.75, 2.35; O = {'s': [kay(kem(1.15, 2.05), a)]}; N_ = dict(x0=a - 1.0, x1=a + 1.0, y0=.62, y1=.95, b='kemer'); oda(B, x - a, x + a, zz - 2 * a, zz, 0, h, I_, I_, I_, {**O, 'n': [N_], 'w': [N_], 'e': [N_]})
        for p, q in (((x - a, zz - 2 * a), (x + a, zz - 2 * a)), ((x - a, zz), (x - a, zz - 2 * a)), ((x + a, zz - 2 * a), (x + a, zz))): M, L = cerceve(p, q); B.push(M); nis(B, N_, .95); B.box(I_, (a, 1.72, .03), (.09, .42, .05)); B.box(I_, (a, 1.8, .032), (.3, .08, .05)); B.pop()
        (x < 0) or B.box(KS, (x - .95, .75, zz - .3), (.62, 1.45, .18), (.0, .3, .16))
    return B
LAMBA = [(x, 2.9, z, 26, W_, .15) for x in (-3.9, 0, 4.4) for z in (-11.6, -15.6)] + [(x, 5.4, z, 46, W_, .2) for x, z in ((-6.6, -10.6), (-6.6, -16.4), (0, -18.4), (6.6, -16.4), (6.6, -11), (0, -12))] + [(1.2, -.5, z, 7, W_, .08) for z in (-15.4, -12.4)] + [(-5.9, 9.6, -14.15, 60, (.85, .93, 1), .25), (-17, 2.0, -10.1, 14, W_, .1), (17.4, 2.0, -9.2, 14, W_, .1)] + [(x, y, z, 210, W_, .3) for x in (45.3, 50, 54.7) for z in (-31, -37.5, -44) for y in (-3.5,)] + [(x, -8.6, z, 70, W_, .25) for x in (50, 54.7) for z in (-32, -40, -46)]
def kentf():
    B = Builder(); r = random.Random(9); x0, x1 = 52, 57.6; z = 26.0                          # agora caddesi: iri blok döşeme
    while z > -21:
        d = r.uniform(.8, 1.15); x = x0
        while x < x1 - .1: w = min(r.uniform(.8, 1.5), x1 - x); w = x1 - x if x1 - x - w < .4 else w; y = .1 + r.uniform(-.012, .012); B.box(DS, (x + w / 2, y - .15, z - d / 2), (w - .02, .3, d - .02)); x += w
        z -= d
    yatay(B, ML, [(x0 - 9, 26), (x1 + 1.6, 26), (x1 + 1.6, -21), (x0 - 9, -21)], .03); B.box(KS, (x0 - .2, .15, 2.5), (.5, .5, 47)); B.box(KS, (x1 + .35, .2, 2.5), (.7, .7, 47)); [iritas(B, KS, a, b, 1.0, .6, i, .1, 2, 1.1, .5) for i, (a, b) in enumerate((((x1 + 1.1, 25), (x1 + 1.1, 11.6)), ((x1 + 1.1, 3.4), (x1 + 1.1, -20))))]
    for i, z in enumerate(np.arange(24, -20, -3.6)):                                         # portiko sütunları
        if 10.5 < z < 15.5: continue
        h = (3.8, 1.3, 3.8, .7, 2.4, 3.8, 1.0)[i % 7]; B.box(KT, (x0 - .5, .25, z), (.8, .5, .8)); sutun(B, KT, x0 - .5, z, .45, .45 + h, .25, 'korint') if h > 3 else B.lathe(KT, [(.35, 0), (.35, .1), (.26, .2), (.24, h), (0, h + .02)], (x0 - .5, .45, z), 16)
    for i, z in enumerate((21, 7.5, 2.3, -2.9, -8.1, -13.3, -18.5)):                         # dükkânlar
        a, b = x0 - 8.6, x0 - 3.4; h = lambda q, i=i: .9 + .5 * (i % 3) + .5 * math.sin(q * 1.3 + i * 2) + .25 * math.sin(q * 3.1)
        for p, q, O in (((a, z + 2.5), (a, z - 2.5), []), ((b, z - 2.5), (b, z + 2.5), [dict(x0=1.6, x1=3.4, y0=.05, y1=4)]), ((a, z - 2.5), (b, z - 2.5), []), ((b, z + 2.5), (a, z + 2.5), [])):
            M, L = cerceve(p, q); B.push(M); H = (lambda t, h=h: max(.45, h(t)) + .1); [duvar(B, ML, L, 0, H, O, z=.25, adim=.5), duvar(B, ML, L, 0, H, O, z=-.25, arka=1, adim=.5)]
            for t in np.arange(.25, L, .5): (O and 1.6 < t < 3.4) or B.box(KS, (t, H(t) + .02, 0), (.49, .16, .56), (0, 0, .04 * math.sin(t * 9)))
            [B.face(ML, [(s, 0, -.25), (s, 0, .25), (s, H(s), .25), (s, H(s), -.25)], toward=V(s + e, 0, 0)) for s, e in ((0, -9), (L, 9)) + (((1.6, 9), (3.4, -9)) if O else ())]; B.pop()
        B.box(KS, (b, .12, z), (.6, .16, 1.76)); (i % 2) and kup(B, a + .8, z - 1.7, .04, .9, .34); (i % 3 == 0) and (B.box(KS, (b - 1.2, .5, z + 1.2), (.7, .95, 1.6)))
    # sur ve kapı
    for a, b, o in (((38, -24), (38, 9.4), 1), ((38, 16.6), (38, 40), 2)): surd(B, z1, b, a, 2.2, (6.0, 3.6) if o == 1 else (3.0, 5.6), maz=False, tohum=o, mat=KS, ustm=ML, dip=2, yik=1.1)
    for z, h in ((7.6, 8.2), (18.4, 6.6)): burcd(B, z1, 37.2, z, 2.7, h, 'yuvarlak', 0, KS, ML, 2, False, 3)
    B.push(yercer(38, 13, -pi / 2, 0)); kemer(B, KS, -1.9, 1.9, 0, 3.0, 2.2, 0, b='kemer', et=1.1); B.pop()
    # dere üstünde üç kemerli köprü
    M, L = cerceve((59.2, 7.5), (77, 7.5)); B.push(M); yo = lambda x: .12 + .75 * math.sin(pi * min(1, max(0, x / L))); taskopru(B, KS, L, 4.0, yo, [(1.7, 5.3, -1.9, 'kemer'), (6.7, 10.9, -1.9, 'kemer'), (12.3, 15.9, -1.9, 'kemer')], -3.6, 'arnavut', .7, 1.2, 1.0, (), KT); B.pop(); B.box(DS, (58.6, -.0, 7.5), (1.6, .24, 4))
    return B
def sarnic():
    B = Builder(); x0, x1, z0, z1_, y = CX0, CX1, CZ0, CZ1, CY; us, b = 1.0, 1.9; n = 3; W = (x1 - x0) / n; t = .9
    N_ = [(x0 + i * W + (t / 2 if i else 0), x0 + (i + 1) * W - (t / 2 if i < 2 else 0)) for i in range(3)]; tp = lambda q: max([us + math.sqrt(max(0, 1 - (2 * (q - a) / (c - a) - 1) ** 2)) * (c - a) / 2 for a, c in N_ if a <= q <= c] + [us])
    kp = kay(kem(1.4, 2.5, 0), 2.35)
    for a, c, O, f in (((x0, z0), (x1, z0), [], lambda q: tp(x0 + q)), ((x1, z1_), (x0, z1_), [kay(kem(1.4, 2.5, 0), x1 - x0 - 2.35)], lambda q: tp(x1 - q)), ((x0, z1_), (x0, z0), [], us), ((x1, z0), (x1, z1_), [], us)): M, L = cerceve(a, c); B.push(M); duvar(B, KS, L, y, f, O, adim=.4 if callable(f) else 2.5); B.pop()
    for a, c in N_: tonoz(B, KS, a, c, z0, z1_, us, 'kemer', 18)
    yatay(B, DS, [(x0, z0), (x1, z0), (x1, z1_), (x0, z1_)], y); m = 4; D = (z1_ - z0) / m
    for i in (1, 2):                                                                         # payeler ve kemerli ara duvar
        xx = x0 + i * W
        for s in (-1, 1): B.push(yercer(xx + s * t / 2, z1_ if s > 0 else z0, s * pi / 2, 0)); duvar(B, KS, z1_ - z0, y, us, [dict(x0=D * j + .65, x1=D * (j + 1) - .65, y0=y, y1=-2.6, b='kemer') for j in range(m)]); B.pop()
        for j in range(m): B.push(yercer(xx + t / 2, z1_ - D * (j + .5), pi / 2, 0)); soge(B, KS, dict(x0=-D / 2 + .65, x1=D / 2 - .65, y0=y, y1=-2.6, b='kemer'), t, esik=False); B.pop()
    # basamak: batı duvarı boyunca iniş
    X = x0 + 2.35; B.box(KS, (X, -.3, z1_ - .9), (2.3, .6, 1.8)); [B.box(KS, (X, (y - .6) / 2, z1_ - .9), (1.7, -y - .6, 1.4))]; basamak(B, (X, z1_ - 1.8, 0), (X, z0 + 2.6, y), 1.7, KT, .2, .9)
    for s in (-1, 1): B.tube('demir', [(X + s * .8, 1.0, z1_ - .3), (X + s * .8, 1.0, z1_ - 1.8), (X + s * .8, y + 1.0, z0 + 2.6)], .03, 6); [B.tube('demir', [(X + s * .8, -11 * k / 9, z1_ - 1.8 - 16.6 * k / 9), (X + s * .8, 1.0 - 11 * k / 9, z1_ - 1.8 - 16.6 * k / 9)], .02, 5) for k in range(10)]
    B.face('su', [(x0 + W + 1.2, y + .03, z0 + .4), (x1 - .4, y + .03, z0 + .4), (x1 - .4, y + .03, z0 + 4.4), (x0 + W + 1.2, y + .03, z0 + 4.4)], toward=V(0, 999, 0))
    # üst yapı: kesme taş gövde, üstünde sonradan yapılmış ev
    H = 4.4; a, c = .9, .9; G = [((x0 - a, z1_ + c), (x1 + a, z1_ + c), [kay(kem(1.4, 2.5, 0), 2.35 + a)]), ((x1 + a, z1_ + c), (x1 + a, z0 - c), []), ((x1 + a, z0 - c), (x0 - a, z0 - c), []), ((x0 - a, z0 - c), (x0 - a, z1_ + c), [])]
    for p, q, O in G: M, L = cerceve(p, q); B.push(M); duvar(B, KS, L, -1.5, H, O); [soveler(B, KT, o, .24, .06, alt=False) for o in O]; B.box(KT, (L / 2, H - .1, .04), (L + .1, .2, .2)); B.pop()
    B.push(tr(X, 0, z1_ + c)); soge(B, KS, kem(1.4, 2.5, 0), c); B.pop(); yatay(B, ML, [(x0 - a, z0 - c), (x1 + a, z0 - c), (x1 + a, z1_ + c), (x0 - a, z1_ + c)], H); yatay(B, KT, [(X - 1.2, z1_ + c), (X + 1.2, z1_ + c), (X + 1.2, -21), (X - 1.2, -21)], .05)
    evuzak(B, 51, -36, 0, 9, 7, 1, 3.0, H, KS, KS, 3, .2, 0, True); iritas(B, KS, (x0 - .4, -28), (x0 - .4, -44), 2.6, 1.0, 5, H, 4, 1.2, .4)
    return B
def model():
    U = Builder(); f = lambda q: (lambda x, z: None if x < 80 and z > -52 or x < 45 else (x, z))(q.uniform(45, 190), q.uniform(-150, 90)); kent(U, 130, 5, f, zemin, (1, 2), 1., (KS, KT, KS)); w = []
    Z_ = np.linspace(-300, 260, 71); D_ = Builder()
    for a, b in zip(Z_, Z_[1:]): D_.face('su', [(float(OXX(a)) - 4.4, min(-2.3, z1(OXX(a), a) + .75), a), (float(OXX(a)) + 4.4, min(-2.3, z1(OXX(a), a) + .75), a), (float(OXX(b)) + 4.4, min(-2.3, z1(OXX(b), b) + .75), b), (float(OXX(b)) - 4.4, min(-2.3, z1(OXX(b), b) + .75), b)], [(0, a / 10), (.88, a / 10), (.88, b / 10), (0, b / 10)], toward=V(OXX(a), 999, a))
    return {'yar': yarlar(), 'mezar': mezarlar(), 'kent': kentf(), 'sarnic': sarnic(), 'uzak-koy': U, 'uzak-dere': D_}
def serp(r):
    L = []
    for _ in range(260):
        z = r.uniform(-220, 200); s = r.choice((-1, 1)); x = float(OXX(z)) + s * r.uniform(6.5, 12)
        if s < 0 and -50 < z < 28 or abs(z - 7.5) < 5: continue
        L.append((r.choice((13, 13, 8, 9)), x, z, r.uniform(5, 11), r.uniform(.85, 1)))
    for _ in range(110):
        x, z = r.uniform(-110, 36), r.uniform(-60, 110); d = float(cl(np.array(x))) - z
        if float(yolu(np.array(x), np.array(z))) < 3.5 or -12 < d < 7 or -24 < x < 34 and z < 30: continue
        L.append((r.choice((15, 15, 9, 8)), x, z, r.uniform(1.4, 5), r.uniform(.85, 1)))
    for _ in range(4200):
        x, z = r.uniform(-55, 78), r.uniform(-30, 46); d = float(cl(np.array(x))) - z
        if float(yolu(np.array(x), np.array(z))) < .3 or d > -.8 and x < 37 or 42 < x < 60 and z < 27 or abs(x - float(OXX(z))) < 5 or abs(x - 38) < 1.8: continue
        L.append((r.choice(('ot', 'ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .6), r.uniform(.85, 1.08)))
    return L
BAS = (4, z1(4, 38), 38, .06)
DURAK = [('nekropol', 1.6, z1(1.6, 16), 16), ('mezar', -17, 0, -8.6), ('galeri', -1.2, 0, -10.6), ('ust', 0, 3.3, -18.4), ('kabartma', -7.2, z1(-7.2, 3.4), 3.4), ('cadde', 54.6, .1, 13), ('kopru', 66, .8, 7.5), ('sarnic', 51, CY, -36)]
