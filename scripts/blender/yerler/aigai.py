"""Aigai (Manisa, Yuntdağı Köseler): dağ yamacında üç katlı agora binası, yuvarlak et pazarı, meclis binası, tiyatro ve Athena terası.
Agora binası 80 m uzun ve yaklaşık 11 m yüksek, meclis binası 24 × 14 m ve 12 basamaklı (docs/YENILEME-EGE.md). Yapıların arası, teras kotları, kapı ve pencerelerin yeri, tapınağın plan ayrıntısı temsilîdir. Yamaç doğuya (+x) iner."""
from akd_kit import *
AN = [boya(h, 'andezit') for h in ('#e2d6c2', '#cfc3b0', '#efe4d0')]; A0, A1, A2 = AN; TA = [boya(h, 'tas') for h in ('#a3988a', '#8f8578', '#b3a899')]; M0 = boya('#c4bcae', 'mermer'); AM = boya('#a09482', 'moloz'); DA = boya('#a89e8e', 'doseme')
YA, YB, YU, YT_ = 0.0, -7.4, 14.0, -8.6; YASAK = {'koyu'}; TAVAN = 300; GUNES = ((.62, .56, .5), 3.1, (1, .94, .83)); LAMBA = []
ISIK = {'agora': (4096, 28), 'meclis': (3072, 26), 'tiyatro': (3072, 24), 'athena': (3072, 24), 'yol': (2560, 26)}
TIY = Tiyatro(-4, 104, pi / 2, YT_, 8.4, [18], RS=.7, HS=.42, PO=1.0, asa=.12); MEC = Tiyatro(-46.5, -14, pi / 2, .3, 3.0, [12], RS=.62, HS=.36, PO=.45, asa=-.28)
BAS = (62, 0, 66, .62); SINIR = [(70, 86), (76, 40), (52, -52), (16, -58), (-24, -56), (-60, -62), (-116, -40), (-118, 34), (-70, 52), (-38, 74), (-38, 134), (28, 136), (44, 98)]
YOL = [([(70, 78), (58, 60), (46, 44), (36, 24), (28, 6), (24, -14), (22, -34)], 4.0), ([(22, -34), (14, -50), (-8, -52), (-20, -40), (-18, -12)], 3.6), ([(-18, -12), (-16, 20), (-22, 44)], 4), ([(-22, 44), (-44, 46), (-62, 40), (-76, 28)], 3.4), ([(46, 44), (34, 70), (18, 92), (10, 104)], 3.4), ([(-22, 44), (-26, 60), (-34, 78), (-36, 100)], 2.6)]; EG, yk_ = yolag(YOL)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); n = .5 * fgur(x * .05, z * .05, 0, 1) + .22 * np.abs(fgur(x * .28, z * .28, 0, 2)); kuz = np.clip((-z - 42) / 9, 0, 1); gun = np.clip((z - 41) / 22, 0, 1)
    ust = np.interp(x, [-190, -120, -62, -59, -42, -.7, .8, 40, 70, 160, 320], [2, YU, YU, YU - 1, 1.2, YA, YB, YB, -11.5, -44, -120]); duz_ = np.interp(x, [-190, -120, -66, -40, -14, 22, 40, 70, 160, 320], [2, YU, YU - 1, 2, -1.5, -6.6, YB, -11.5, -44, -120]); k = np.maximum(kuz, gun); h = ust * (1 - k) + duz_ * k
    yass = np.minimum.reduce([np.clip((np.maximum(np.abs(x + 20) - 20, np.abs(z) - 40) + 1) / 5, 0, 1), np.clip((np.maximum(np.abs(x - 22) - 20, np.abs(z) - 42) + 1) / 6, 0, 1), np.clip((np.maximum(np.abs(x + 90) - 27, np.abs(z) - 28) + 1) / 5, 0, 1)]); h = h + n * yass * yumusak((yk_(x, z) + .8) / 3)
    y0 = h; h = TIY.zemin(h, x, z, 4, 26, 2); a = np.hypot(x - TIY.cx, z - TIY.cz); on_ = (x > TIY.cx) & (x < 24) & (np.abs(z - 104) < 25) & (a > 9); h = np.where(on_, np.where(np.abs(z - 104) < 16, YT_, h), h); h = np.where((a < 11.6) & (x < 10), YT_ - .1, h)
    mec = np.maximum(np.abs(x + 48) - 9.4, np.abs(z + 14) - 13.4); h = np.where(mec < 0, .15, h); s = np.hypot(x, z); dag = 160 * fgur(x * .0011, z * .0011, 0, 7) + 60 * fgur(x * .004, z * .004, 0, 9); u = yumusak((s - 190) / 700); return h * (1 - u) + (-190 + dag + 260 * yumusak((s - 1500) / 1700)) * u
z1 = sf(zemin); BAS = (67, z1(67, 73.5), 73.5, .59); renk = akrenk(yk_, .35, .45, tas='#a59a88', ot=('#7a8446', '#a3985c'), dokut=CIMTON, yol_='#b8a988', uz=('#66733f', 260, 420)); ARAZI = dict(cx=-20, cz=20, yari=140, R=3400, n=380, mal='cim', isik=140)
def agora():
    B = Builder(); L = 80; H = 11.0; r = random.Random(5); y = YB   # doğu cephesi: a→b dışı +x
    a, b = (12.4, 40), (12.4, -40); O = []
    for i in range(16): c = 2.6 + i * 5.0; g = 2.1 if i % 2 else 1.35; O.append((c, g, 2.7, 0, 0, 'duz')); O.append((c, .8 if i % 2 else .55, 5.9, 0, 4.7, 'duz'))
    prof = lambda x: 11.2 - 1.2 * abs(math.sin(x * .13)) - (5.4 * max(0, (x - 58) / 22) + 2.4 * max(0, (9 - x) / 9))
    M, l = cerceve(a, b, y); B.push(M); o = [dict(x0=q[0] - q[1] / 2, x1=q[0] + q[1] / 2, y0=q[4], y1=q[2], b='duz') for q in O]; duv2(B, A0, l, -1, 6.4, .95, o, A2, A1, A0); tasust(B, (A0, A1, A2), l, 6.4, prof, .95, .56, 1.35, 3)
    [soveler(B, A2, q, .26, .1, alt=q['y0'] > 0) for q in o]; [B.box(A2, (q[0], 3.05, .06), (q[1] + 1.0, .55, .3)) for q in O if q[4] == 0]; B.box(A2, (l / 2, 4.05, .07), (l, .26, .32)); [B.box(TA[i % 3], (1.2 + i * 1.95, 3.8, .3), (.28, .28, .7)) for i in range(40)]; B.pop()
    # arka istinat duvarı ve bölmeler
    yduv(B, (0, -40), (0, 40), 7.0, 1.7, [], A1, None, y, 7, 0, None, A2, dip=1); B.box(DA, (-.0, -.1, 0), (2.0, .24, 80.2))
    for i in range(9): z = -40 + i * 10; e = i in (0, 8); hh = (8.4 - .5 * i if not e else 6.6); yduv(B, *(((12, z), (.9, z)) if i else ((.9, z), (12, z))), hh, .8, [(5.6, 1.5, 2.4, 0, 0, 'duz')] if not e else [], A1, None, y, 20 + i, 2.2, A2, A0)
    [yduv(B, (6.6, z - 9.6), (6.6, z - .4), 3.6 + 1.2 * (i % 2), .7, [(4.6, 1.4, 2.4, 0, 0, 'duz')], AM, None, y, 40 + i, 1.4, A2, A0) for i, z in enumerate(np.arange(-30, 41, 10)) if i % 2 == 0]; yatay(B, DA, [(.8, -40), (12, -40), (12, 40), (.8, 40)], y + .02); yatay(B, DA, [(12, -41), (19.5, -41), (19.5, 41), (12, 41)], y + .02)
    for i in range(7): z = -35 + i * 10; kup(B, 4 + (i % 3), z + 2.6, y, 1.0 + .1 * (i % 2), .42); i % 2 and B.push(yercer(9.6, z - 2, .3, y)); i % 2 and (B.cyl(TA[1], (0, .3, 0), .62, .6, 20), B.lathe(TA[0], [(.2, .6), (.5, .62), (.42, 1.0), (.12, 1.05)], (0, 0, 0), 18), B.pop())
    # agora meydanı: batı ve kuzey revak sütunları
    cadde(B, z1, (-32, -34), (-32, 36), 3.0, 4.6, .3, 'dkdttsbd.kdtkd.ddk.tts', A2, tur='dor', y=.02); cadde(B, z1, (-28, 38), (-4, 38), 3.0, 4.6, .3, 'kdts.dkd', A2, tur='dor', y=.02); yatay(B, DA, [(-38, -36), (-31.4, -36), (-31.4, 38), (-38, 38)], .02); parapet(B, (-.2, -39.6), (-.2, 39.6), .02, .02, .6, .2, A1)
    [B.box(M0, (-6.5 - 1.2 * (i % 2), .45, -26 + i * 9), (.95, .95, .95)) for i in range(6)]
    # yuvarlak et pazarı (macellum)
    X, Z, R = 28, -24, 6.4; silindir(B, A0, X, Z, y, R, lambda a: 1.0 + 2.6 * max(0, math.sin(a * 1.0 + .6)) + .5 * math.sin(5 * a) if abs(math.atan2(math.sin(a - pi), cos(a - pi))) > .3 else .05, .75, 44, dip=.6); yatay(B, DA, [(X + R * cos(q / 30 * 2 * pi), Z + R * math.sin(q / 30 * 2 * pi)) for q in range(30)], y + .03); [kolon(B, A2, X + 3.4 * cos(q / 8 * 2 * pi), Z + 3.4 * math.sin(q / 8 * 2 * pi), y + .02, 3.4, .24, 'dor', False, True, 14, kir=(None, .8, 2.0, .5, None, 1.4, .7, 2.6)[q]) for q in range(8)]; B.cyl(TA[1], (X, y + .4, Z), .8, .84, 20); B.box(M0, (X, y + .88, Z), (1.5, .14, 1.0))
    levha(B, 20.6, 8, pi / 2 - .5, y, 'AGORA BİNASI|üç katlı'); levha(B, X - 8.8, Z + 4, -.9, z1(X - 8.8, Z + 4), 'ET PAZARI|macellum'); levha(B, -4, 30, -2.4, 0, 'AGORA|pazar meydanı')
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > .8 and math.hypot(a - X, b - Z) > 8 else None)(q.uniform(19, 48), q.uniform(-44, 40)), 60, 5, TA, .45); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > .8 and a > -30 else None)(q.uniform(-30, -9), q.uniform(-34, 34)), 26, 8, TA, .4); return B
def meclis():
    B = Builder(); T = MEC; T.ciz(B, A2, DA, A1, 5, 40, 0, 3, 1, True); y = .15; x0, x1, za, zb = -57, -39, -26, -2   # 24 m (z) × 18 m; salonun içi
    x1 = -41.5; yduv(B, (x0, za), (x0, zb), 7.4, 1.0, [], A0, None, y, 4, 2.2, A2, A1); yduv(B, (x0, zb), (x1, zb), 5.0, 1.0, [(12.4, 1.8, 2.6, 0, 0, 'duz')], A0, None, y, 5, 2.0, A2, A1); yduv(B, (x1, za), (x0, za), 6.0, 1.0, [], A0, None, y, 6, 2.2, A2, A1)
    yduv(B, (x1, zb), (x1, za), 3.2, 1.0, [(q, 1.9, 2.7, 0, 0, 'duz') for q in (6, 12, 18)], A0, None, y, 7, .6, A2, A1); yatay(B, DA, [(x0, za), (x1 + 2.6, za), (x1 + 2.6, zb), (x0, zb)], y + .012)
    # Hestia heykeli (başsız)
    B.push(yercer(-43.4, -19.4, pi / 2, y)); B.box(M0, (0, .4, 0), (1.0, .8, .9)); B.push(tr(0, .8, 0)); heykel(B, M0, ayakta(((.16, .06, .16), (-.04, -.1, .12)), True, False), .045, puruz=.006); B.pop(); B.pop()
    cadde(B, z1, (-37.6, -26), (-37.6, -2), 3.0, 4.4, .28, 'tdkdtktd', A2, tur='ion', y=y); levha(B, -34.4, -1.2, 1.2, 0, 'MECLİS BİNASI|bouleuterion'); bloklar(B, z1, lambda q: (q.uniform(-37, -33), q.uniform(-34, 2)), 12, 4, TA, .35); return B
def tiyatro_():
    B = Builder(); T = TIY; T.ciz(B, A2, DA, A1, 6, 56, .45, 5, 2, True); B.push(yercer(T.cx, T.cz, T.yaw, T.y)); yatay(B, DA, [(-13, -.2), (13, -.2), (13, 11), (-13, 11)], .02); f = lambda q: 1.2 + 1.7 * abs(math.sin(q * .37))
    yduv(B, (11.4, 10.4), (-11.4, 10.4), 3.2, 1.0, [(q, 1.3, 2.2, 0, 0, 'duz') for q in (4.2, 11.4, 18.6)], A0, None, 0, 9, 1.6, A2, A1); yduv(B, (-11.4, 16), (11.4, 16), 2.0, 1.0, [], A1, None, 0, 10, 1.4, A2, A1); [yduv(B, (s * 11.4, 16) if s > 0 else (s * 11.4, 10.4), (s * 11.4, 10.4) if s > 0 else (s * 11.4, 16), 2.2, .9, [], A1, None, 0, 12 + s, 1.0, A2, A1) for s in (-1, 1)]
    # üst sıralara çıkan basamaklı kemer geçitler
    for i, a in enumerate((-.62, 0, .62)):
        B.push(ry(a) @ tr(0, T.H, -T.R1 - .3)); W, D = 2.2, 4.4
        for k in range(4): z = -.55 - k * 1.05; kemer(B, (A0, A1, A2)[k % 3], -W / 2, W / 2, .0, 1.9 + .32 * k, 1.04, z, 'kemer', .55, ayak=False); [B.box(A1, (s * (W / 2 + .45), (2.4 + .32 * k) / 2 - 1.4, z), (.9, 2.4 + .32 * k + 2.8, 1.04)) for s in (-1, 1)]
        B.box(DA, (0, -.6, -2.2), (W + .2, 1.24, 4.6)); B.pop()
    B.pop(); levha(B, 12.4, 93, .9, z1(12.4, 93), 'TİYATRO|kemerli girişler'); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > .8 else None)(q.uniform(15, 36), q.uniform(84, 128)), 30, 7, TA, .42); return B
def athena():
    B = Builder(); y = YU; yduv(B, (-62, 30), (-62, -30), 1.0, 1.6, [], A0, None, y - .4, 3, .5, A2, A1, dip=14); yatay(B, DA, [(-114, -24), (-63.4, -24), (-63.4, 24), (-114, 24)], y + .02) if False else None
    tapinak(B, -90, 0, pi / 2, y, 6, 11, 2.4, 5.6, .42, A2, 0, 3, 'dor', True, lambda i, j: 't' if (i, j) in ((0, 0), (1, 0), (0, 1), (0, 2)) else 'k' if (i + 2 * j) % 3 == 0 and (i in (0, 5) or j in (0, 10)) else 'y', True, lambda q: 1.0 + .8 * abs(math.sin(q)), False, A0, 1)
    cadde(B, z1, (-112, 25), (-68, 25), 2.9, 4.2, .27, 'dkdtt.skd.dkd', A2, tur='dor', y=y + .02); cadde(B, z1, (-68, -25), (-112, -25), 2.9, 4.2, .27, 'dd.kdstt.dk', A2, tur='dor', y=y + .02); B.box(A1, (-69.5, y + .5, 0), (2.4, 1.0, 5.4)); B.box(M0, (-69.5, y + 1.08, 0), (2.7, .18, 5.7)); levha(B, -71, 9.4, 1.0, y, 'ATHENA|kutsal alanı')
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if max(abs(a + 90) - 16, abs(b) - 10) > 0 and float(yk_(np.array(a), np.array(b))) > .8 else None)(q.uniform(-114, -65), q.uniform(-22, 22)), 50, 6, TA, .42); return B
KECI = ('#4b4038', '#8a7a68', '#2f2a27', '#c9bda8')
def keci(B, x, z, yaw, k, i):
    y = z1(x, z); B.push(yercer(x, z, yaw, y - .01) @ (sc_ := np.diag([k, k, k, 1]))); m = boya(KECI[i % 4], 'siva'); heykel(B, m, dortayak(.62, (.5, .52 if i % 3 else -.1), .15, False, .12), .035, puruz=.012); h = .62 * 1.4; e = .52 if i % 3 else -.1; [B.tube(boya('#5a5046', 'siva'), [(.62 * .95 + .02, h + e * .62 + .05, s * .05), (.62 * .82, h + e * .62 + .22, s * .08), (.62 * .6, h + e * .62 + .2, s * .11)], .018, 6) for s in (-1, 1)]; B.pop()
def yol():
    B = Builder(); P, w = EG[0]; [yolser(B, z1, P_, w_ - 1.0, DA, .05) for P_, w_ in (EG[0], EG[1])]
    # güney kapı kulesi ve sur
    for a, b, h, o in (((62, 92), (74, 70), 4.2, [(6.6, 2.8, 3.4, 0, 0, 'duz')]),): pass
    for s, (x, z) in enumerate(((67.4, 62.4), (56.6, 69.6))): B.push(yercer(x, z, .59, z1(x, z))); [yduv(B, p, q, 4.6 - s, 1.0, [], A0, None, 0, 30 + i + 5 * s, 1.6, A2, A1, dip=2) for i, (p, q) in enumerate((((-2.6, 2.6), (2.6, 2.6)), ((2.6, 1.6), (2.6, -1.6)), ((2.6, -2.6), (-2.6, -2.6)), ((-2.6, -1.6), (-2.6, 1.6))))]; B.pop()
    for i, (a, b) in enumerate((((70, 60.6), (80, 42)), ((54.5, 71.4), (47, 92)))): iritas(B, A1, a, b, 1.8, 1.3, 3 + i, z1)
    for i, q in enumerate(((40, 58, .4, 1.0), (43, 60.5, 1.6, .85), (37.5, 61, 2.6, .95), (30, 14, 3.4, 1.0), (38, -6, .2, .9), (-24, 12, 1.2, 1), (-21, 15, 2.8, .8), (-74, -17, .4, 1), (-46, 64, 2, .95), (-42, 67, 4, .8), (17, 78, 5, 1))): keci(B, *q, i)
    for i, (x, z) in enumerate(((52, 49), (49, 53.5), (56, 47.5))): lahit(B, x, z, .5 + .2 * i, z1(x, z), 2.1, TA[i], i != 1, .25 * (i == 0))
    levha(B, 52.5, 58.5, .5, z1(52.5, 58.5), 'AİGAİ|dağdaki kent'); [bank(B, *q[:3], z1(*q[:2])) for q in ((-66.5, 14, pi / 2), (20.6, 30, pi / 2))]; return B
def uzak():
    U = Builder(); r = random.Random(5); [(lambda x, z: evuzak(U, x, z, r.uniform(0, 3), r.uniform(8, 12), r.uniform(7, 9), r.choice((1, 2)), 2.8, z1(x, z), 'moloz', boya(r.choice(('#efe7d6', '#e6d9c0', '#d9c6a4'))), i, duz=i % 2 == 0))(560 + r.gauss(0, 60), 240 + r.gauss(0, 60)) for i in range(46)]; return U
def model(): return {'agora': agora(), 'meclis': meclis(), 'tiyatro': tiyatro_(), 'athena': athena(), 'yol': yol(), 'uzak-koy': uzak()}
def serp(r):
    L = []
    def ok(x, z): return float(yk_(np.array(x), np.array(z))) > .7 and not (-1.5 < x < 19.8 and abs(z) < 41.5) and not (-58 < x < -36 and -28 < z < 0) and not (max(abs(x + 90) - 16, abs(z) - 9.4) < 0) and not (math.hypot(x + 4, z - 104) < TIY.R1 + 4 or (-4 < x < 14 and abs(z - 104) < 14)) and math.hypot(x - 28, z + 24) > 7.4
    for _ in range(7000): x, z = r.uniform(-120, 80), r.uniform(-64, 138); ok(x, z) and L.append((r.choice(('ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .55), r.uniform(.85, 1.05)))
    for _ in range(1500):
        x, z = r.uniform(-330, 330), r.uniform(-320, 340); ic_ = -122 < x < 80 and -66 < z < 140
        if not ok(x, z) or (ic_ and r.random() < .86) or (-34 < x < -8 and abs(z) < 36): continue
        L.append((r.choice((12, 8, 12, 7, 11, 9)), x, z, r.uniform(3.4, 8.5), .95))
    return L
DURAK = [('kapi', 60, z1(60, 62), 62), ('cephe', 17, YB, 20), ('pazar', 20.4, z1(20.4, -24), -24), ('agora', -12, 0, 8), ('meclis', -36, .1, -14), ('athena', -72.5, YU, 6), ('tiyatro', 0, YT_, 104), ('kemer', -28.5, z1(-28.5, 104), 104)]
