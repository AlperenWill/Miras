"""Soli Pompeiopolis (Mersin, Mezitli): limana inen sütunlu cadde, figürlü başlıklar ve konsollar, dükkân temelleri, liman mendireği, höyük.
Kaynak: docs/YENILEME-AKDENIZ.md. Cadde gerçekte yaklaşık 450 m uzunluğunda ve 14,5 m genişliğindedir; burada 135 m'lik bölümü var. Hangi sütunun başlıklı, yivli ya da kırık olduğu fotoğraflara bakılarak yaklaşık verildi; dükkân temelleri ve liman kalıntısının ayrıntısı temsilîdir. Cadde z ekseninde: deniz +z."""
from akd_kit import *
YASAK = {'koyu', 'deniz', 'su'}; TS = boya('#d3c6ab', 'kesme'); MO = boya('#c6b795', 'moloz'); G1 = boya('#ded5c3', 'kirectasi'); G2 = boya('#cbbd9e', 'kirectasi'); BY = boya('#efece4', 'kirectasi')
W2 = 7.25; Z0, Z1_ = -78, 57; ARA = 3.3; HK = 1.0; H, R = 7.4, .47; KZ = (-12.5, -8)
BAS = (0, 0, 84, 0); SINIR = [(-30, 99), (30, 99), (30, -92), (-30, -92)]; YOL = [([(0, 98), (0, 60), (1, 20), (-1, -30), (0, -84)], 4.5), ([(10.5, 56), (13.4, 20), (13.4, -40), (10, -80)], 1.8), ([(0, 80), (22, 78), (26, 60), (25, 10)], 2)]; EG, yk_ = yolag(YOL)
ISIK = {'sutun': (3072, 26), 'temel': (2048, 24)}; GUNES = ((.6, .6, .45), 3.1, (1, .94, .82)); LAMBA = []; TAVAN = 300
CUK = [(-22, -60, -12, 48)]   # kazı açması: x0, z0, x1, z1
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = .16 * fgur(x * .12, z * .12, 0, 1) + .05 * fgur(x * .6, z * .6, 0, 2); h = h * yumusak((yk_(x, z) + 1) / 3)
    a, b, c, d = CUK[0]; q = np.maximum(np.maximum(a - x, x - c), np.maximum(b - z, z - d)); h = h - 1.2 * yumusak(-q / 1.1)
    k = np.hypot((x + 175) / 1.0, (z + 40) / 1.35); h = h + 21 * yumusak((92 - k) / 62) + 1.5 * yumusak((np.abs(x) - 40) / 80) * (1 + fgur(x * .012, z * .012, 0, 3)); den = yumusak((z - 93 - 9 * np.cos(x * .03) * (np.abs(x) < 110)) / 10); h = h * (1 - den) - 3.4 * den
    return h + yumusak((-z - 700) / 2600) * 420 * (.6 + .7 * fgur(x * .0013, z * .0013, 0, 8))
z1 = sf(zemin); renk = akrenk(yk_, -.3, .55, ot=('#6f8142', '#a79c5c'), uz=('#58733c', 140, 260))
ARAZI = dict(cx=0, cz=5, yari=112, R=3000, n=300, mal='cim', isik=110)
def figur(B, x, z, y, r, k):
    """Başlığın ön yüzündeki kabartma: baş ya da çiçek (yalın)"""
    for s, yaw in ((1, 0), (-1, pi)):
        B.push(yercer(x, z, yaw + (pi / 2 if k % 2 else 0), y)); B.lathe(G1, [(0, -.19), (.11, -.13), (.15, 0), (.13, .12), (0, .19)], (0, 0, r * 1.18), 10); k % 3 == 0 and [B.box(G1, (q * .13, .12, r * 1.18), (.07, .2, .08), (0, 0, -q * .4)) for q in (-1, 1)]; k % 3 == 1 and [B.cyl(G1, (q * .17, .02, r * 1.1), .07, .1, 8, (pi / 2, 0, 0)) for q in (-1, 1)]; B.pop()
def sutun_():
    B = Builder(); n = int((Z1_ - Z0) / ARA) + 1; bati = 'tsykstttskdtststdksttstsdktsktdsktstttdskt'; dogu = 'd.d.kd..d.k.dd.t.kd...d.d.k.d..d.sd..k.d.'
    for sx, D in ((-1, bati), (1, dogu)):
        x = sx * W2; a, b = ((x, Z1_ + 1), (x, Z0 - 1)) if sx < 0 else ((x, Z0 - 1), (x, Z1_ + 1)); L = Z1_ - Z0 + 2; y0 = -.4; HK_ = HK if sx < 0 else .62
        for zz, u in ((.72, 1), (-.72, -1)): B.push(cerceve((x, Z1_ + 1), (x, Z0 - 1))[0] @ tr(0, 0, 0)); B.push(tr(0, 0, zz) if u > 0 else tr(L, 0, zz) @ ry(pi)); duvar(B, MO, L, -1.9, HK_ - .34, [], adim=3); B.pop(); B.pop()
        B.box(TS, (x, HK_ - .17, (Z0 + Z1_) / 2), (1.62, .34, Z1_ - Z0 + 2.1)); [B.face(MO, [(x - .72, -1.9, z), (x + .72, -1.9, z), (x + .72, HK_ - .3, z), (x - .72, HK_ - .3, z)], toward=V(x, 0, z * 99)) for z in (Z0 - 1, Z1_ + 1)]
        for i in range(n):
            z = Z1_ - i * ARA; d = D[i % len(D)]; yiv = (i * 5 + (sx > 0)) % 7 in (0, 2, 3); m = (G1, G2, G1, BY)[(i * 3) % 4] if yiv else (G2, G1)[i % 2]
            if d in '.y': continue
            if d == 'd': B.box(G1, (x, HK_ + .2, z), (1.36, .4, 1.36)); B.lathe(G1, [(.64, .4), (.66, .5), (.6, .62), (.52, .68), (0, .7)], (x, HK_, z), 18); continue
            kolon(B, G1, x, z, HK_, H, R, 'korint', True, yiv, 18, gov=m, kai=.42, kab=d in 'ts', kir=None if d in 'ts' else 1.6 + 3.4 * ((i * 7) % 5) / 5)
            if d in 'ts': i % 3 != 1 and figur(B, x, z, HK_ + H - .5, R, i); (i % 4 == 1) and (B.box(G2, (x, HK_ + H + .22, z), (.95, .45, .95)), B.box(G2, (x, HK_ + H + .55, z + .1), (.6, .3, .7)))
            if d in 'ts' and i % 2 == 0: B.box(G1, (x - sx * (R + .22), HK_ + H * .48, z), (.62, .26, .42)); B.box(G1, (x - sx * (R + .16), HK_ + H * .48 - .2, z), (.4, .2, .3))   # yazıtlı konsol
    return B
def temel_():
    B = Builder(); r = random.Random(3)
    for i, z in enumerate(np.arange(-56, 44, 7.2)): temel(B, z1, -17, z + 3.4, pi / 2, 6.6, 8.2, 1.0, 1 if i % 3 == 0 else 0, MO, i, YL)
    yatay(B, DS, [(-9.2, -60), (-8.0, -60), (-8.0, 48), (-9.2, 48)], z1(-6.3, 0) - .2)
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if (abs(a - W2) > 1.7 and abs(a + W2) > 1.7 and yk_(np.array(a), np.array(b)) > .7 and not (-22.5 < a < -7)) else None)(q.uniform(-6, 28), q.uniform(-84, 66)), 130, 7, (G1, G2, TS), .47)
    for i in range(16): z = -70 + i * 8.1; devrik(B, (G1, G2)[i % 2], 17.5 + (i % 3) * 2.2, z, z1(17.5, z), .45, 2.6 + (i % 4) * .7, .2 * (i % 5) - .3)   # taş tarlası: sıraya dizilmiş gövdeler
    for i in range(12): z = -66 + i * 9.3; x = 23.4; B.box(TS, (x, z1(x, z) + .08, z), (1.4, .3, 1.4)); B.push(tr(x, z1(x, z) + .22, z)); baslik(B, G1, 0, 0, 0, .47, 1.05); B.pop(); figur(B, x, z, z1(x, z) + .8, .47, i)
    # kent kapısı kalıntısı (kuzey uç)
    for s in (-1, 1): B.box(TS, (s * 5.2, .9, -87), (2.4, 2.6 + .8 * (s > 0), 2.0)); B.box(TS, (s * 5.2, 2.3 + .4 * (s > 0), -87), (2.7, .25, 2.3))
    [B.box(TS, (s * 9.5, .5, -87), (5.6, 1.6, 1.5)) for s in (-1, 1)]
    levha(B, 4.6, 70, 0, z1(4.6, 70), 'SOLİ|POMPEİOPOLİS'); levha(B, 15.6, 6, pi / 2, z1(15.6, 6), 'KAZI|1999’dan beri'); bank(B, 11.8, 66, -pi / 2, z1(11.8, 66)); bank(B, 27.6, 20, -pi / 2, z1(27.6, 20))
    q = random.Random(9)   # mendirek taşları
    for i in range(620): a = q.uniform(.05, pi - .05); u = q.uniform(-1, 1); k = 92 + 4.5 * u; x, z = k * cos(a), 128 + 1.35 * k * math.sin(a); y = .1 - 1.3 * u * u - .7 * math.sin(a) + q.uniform(-.2, .2); B.box((TS, G2)[i % 2], (x, y - .5, z), (q.uniform(1.2, 2.6), q.uniform(2.1, 2.8), q.uniform(1, 2)), (q.uniform(-.15, .15), q.uniform(0, 3), q.uniform(-.15, .15)))
    return B
def uzak():
    U = Builder(); suduzlem(U, -1.7); r = random.Random(8); K = []
    for i in range(900):
        x, z = r.uniform(-900, 900), -170 - abs(r.gauss(0, 1)) * 420
        if abs(x + 175) < 110 and z > -190 or any(abs(x - a) < 34 and abs(z - b) < 30 for a, b in K): continue
        K.append((x, z)); k = r.randint(9, 16) if z < -300 or abs(x) > 180 else r.randint(4, 9); w, d = r.uniform(18, 26), r.uniform(15, 20); U.push(yercer(x, z, r.uniform(-.2, .2), z1(x, z))); m = r.choice(('beyaz', 'krem', 'beyaz', boya('#d9b9a0', 'siva'), boya('#b9c4c0', 'siva'))); U.box(m, (0, k * 1.5 - 1, 0), (w, k * 3 + 2, d)); [U.box(boya('#8aa0ab', 'gri'), (0, 1.8 + 3 * j, d / 2 + .02), (w * .84, 1.2, .05), skip='k') for j in range(k)]; [U.box('beyaz', (q * w * .28, k * 1.5, d / 2 + .7), (w * .26, k * 3 - 1, 1.3)) for q in (-1, 1)]; U.box('gri', (0, k * 3 + 1, 0), (4, 2, 4)); U.pop()
        if len(K) > 190: break
    return U
def model(): return {'sutun': sutun_(), 'temel': temel_(), 'uzak-kent': uzak()}
def serp(r):
    L = []; bos = lambda x, z: float(yk_(np.array(x), np.array(z))) > .5 and abs(abs(x) - W2) > 1.3 and not (-22 < x < -7 and -62 < z < 49)
    for _ in range(3600): x, z = r.uniform(-34, 34), r.uniform(-95, 98); bos(x, z) and L.append((r.choice(('kuruot', 'ot', 'ot', 'cicek', 'cicek')), x, z, r.uniform(.2, .55), r.uniform(.9, 1.1)))
    for i in range(24): z = -92 + i * 8; L += [(12, 36 + r.uniform(-1, 2), z, r.uniform(4, 6), .95), (11, -35 + r.uniform(-2, 1), z, r.uniform(4, 6), .95)]
    for _ in range(420): x, z = r.uniform(-260, 260), r.uniform(-170, 92); (abs(x) > 40 or z < -100) and L.append((r.choice((12, 12, 11, 14, 5)), x, z, r.uniform(4, 8), .92))
    for _ in range(40): L.append((7, r.uniform(24, 33), r.uniform(-85, 90), r.uniform(.8, 1.6), 1))
    return L
DURAK = [('liman', 0, 0, 92), ('cadde', 0, 0, 40), ('konsol', -4.6, 0, 27), ('dukkan', -10.6, 0, 6), ('taslik', 21, 0, 18), ('baslik', 21.4, 0, -20), ('hoyuk', -2, 0, -46), ('kapi', 0, 0, -78)]
