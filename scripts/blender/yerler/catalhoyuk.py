"""Çatalhöyük: bitişik kerpiç evler, damdan giriş, höyük. Yerleşimin bir bölümünün canlandırması; kazı planının birebir kopyası değildir.
Ev düzeni (merdiven altında ocak, yatma platformu, yan depo): https://www.catalhoyuk.com/tr/sit/mimari"""
from yer_kit import *
for _a in ('av', 'desen', 'dag'): gy.TILE['img:' + _a] = 1.0; gy.MATS['img:' + _a] = ('#d9cdb6', .95, 0)
gy.MATS.update({'saz': ('#b79a5c', 1, 0), 'asi': ('#8f3a26', .95, 0), 'kemik': ('#d9cfb6', .8, 0), 'obsidyen': ('#17171b', .2, 0)})
R_ = random.Random(12); NX, NZ = 7, 6; XS = [0]; ZS = [0]
for _ in range(NX): XS.append(XS[-1] + R_.uniform(5.8, 7.6))
for _ in range(NZ): ZS.append(ZS[-1] + R_.uniform(5.8, 7.4))
XS = [x - XS[-1] / 2 for x in XS]; ZS = [z - ZS[-1] / 2 - 2 for z in ZS]; BOS = {(5, 1), (1, 3)}; EV = {'ev': (3, 4), 'av': (2, 1), 'dag': (4, 2)}; KAL = .32
def yr(i, j):
    if not (0 <= i < NX and 0 <= j < NZ) or (i, j) in BOS: return -9.
    d = math.hypot((i - 3) / 3.6, (j - 2) / 3.1); return 3.2 + .4 * round((1.9 * (1 - d) + .75 * tane(99, 5)[i * 7 + j]) / .4)
YK = {(i, j): yr(i, j) for i in range(NX) for j in range(NZ)}
BAS = (-4, .3, 33, -.12); SINIR = [(-40, -36), (40, -36), (44, 44), (-44, 44)]; ISIK = {'evler': (2304, 40), 'ic': (2048, 40)}; GUNES = ((.5, .72, .48), 3.1, (1, .92, .8)); YASAK = {'koyu'}; ADIM = .18; W_ = (1, .8, .56); LAMBA = []
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = np.maximum(np.abs(x) - 24, np.abs(z + 2) - 21); h = 1.5 * yumusak((4 - d) / 14) - .6 * yumusak((-d - 1) / 3) + .25 * fgur(x * .06, z * .06, 0, 3) * yumusak(d / 8); q = np.hypot(x + 150, (z + 90) * 1.2); h = h + 9 * np.exp(-(q / 60) ** 2); uz = np.hypot(x, z); c = np.abs(z - 92 - 14 * np.sin(x * .02) - 5 * np.sin(x * .055)); h = h - 1.5 * (1 - yumusak((c - 4) / 7)); return h + .8 * fgur(x * .008, z * .008, 0, 5) * yumusak((uz - 80) / 100) + 260 * yumusak((uz - 1500) / 1500) * np.maximum(0, .2 + fgur(x * .0012, z * .0012, 0, 4))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .02, z * .02, 0, 1); g = karis(linr('#77803f'), linr('#a59a57'), n); d = np.maximum(np.abs(x) - 24, np.abs(z + 2) - 21); g = karis(g, linr('#a38c68'), yumusak((9 - d) / 9) * .85); t = yumusak(.5 + 3 * gur(np.floor(x / 26) * 3.7, np.floor(z / 17) * 5.1, 0, 2)) * (np.hypot(x, z) > 60) * (z < 80); g = karis(g, linr('#c2ab5c'), t * .7); c = np.abs(z - 92 - 14 * np.sin(x * .02) - 5 * np.sin(x * .055)); return karis(g, linr('#4e6a35'), yumusak((16 - c) / 8) * .8)
ARAZI = dict(cx=0, cz=20, yari=120, R=3400, n=220, mal='toprak', isik=90)
def golgelik(B, x, z, y, w, d, h=2.15):
    [B.tube('eski-ahsap', [(x + sx * (w / 2 - .1), y - .1, z + sz * (d / 2 - .1)), (x + sx * (w / 2 - .14), y + h, z + sz * (d / 2 - .12))], .05, 6) for sx in (-1, 1) for sz in (-1, 1)]; r = random.Random(int(x * 10 + z)); [B.tube('eski-ahsap', [(x - w / 2, y + h, z + q), (x + w / 2, y + h + .03, z + q)], .04, 5) for q in (-d / 2 + .12, 0, d / 2 - .12)]
    n = int(w / .16); [B.box('saz', (x - w / 2 + (i + .5) * w / n, y + h + .1 + r.uniform(-.02, .03), z + r.uniform(-.06, .06)), (.15, .09, d + r.uniform(0, .5)), (r.uniform(-.02, .02), r.uniform(-.05, .05), 0)) for i in range(n)]
def demet(B, x, z, y, h=1.3): B.lathe('saz', [(.24, 0), (.14, h * .45), (.16, h * .55), (.34, h), (0, h * .92)], (x, y, z), 9)
def merdiven_(B, x0, z, y1, y0, w=1.0, yon=1):   # damdan içeri inen dik tahta merdiven: x0'da üst uç, yon yönünde iner
    n = int(math.ceil((y1 - y0) / .235)); dy = (y1 - y0) / n
    for i in range(1, n): B.box('eski-ahsap', (x0 + yon * (i - .5) * .185, y1 - i * dy - .07, z), (.21, .14, w))
    for s in (-1, 1): B.tube('eski-ahsap', [(x0 - yon * .18, y1 + .75, z + s * w / 2), (x0 + yon * n * .185, y0, z + s * w / 2)], .055, 6)
    return x0 + yon * n * .185
def dam(B, i, j, delik=None):
    x0, x1, z0, z1_ = XS[i], XS[i + 1], ZS[j], ZS[j + 1]; y = YK[i, j]; P = [(x0, z1_), (x1, z1_), (x1, z0), (x0, z0)]; yan = [(i, j + 1), (i + 1, j), (i, j - 1), (i - 1, j)]
    for k in range(4):
        a, b = P[k], P[(k + 1) % 4]; M, L = cerceve(a, b); kom = max(YK.get(yan[k], -9.), -1.2 if YK.get(yan[k], -9.) < 0 else -9)
        if kom < y - .01:
            B.push(M); duvar(B, 'siva' if (i + j + k) % 3 == 0 else 'kerpic', L, kom - .1, y, [], adim=1.2); y - kom > 1.4 and [B.cyl('eski-ahsap', (q, y - .42, .1), .065, .5, 7, (pi / 2, 0, 0)) for q in np.arange(.5, L - .3, .85)]; B.pop()
        B.push(M); B.box('kerpic', (L / 2, y + .05, -.13), (L, .16, .26)); B.pop()
    if delik: a, b, c, d = delik; [yatay(B, 'toprak', [(p, r), (q, r), (q, s), (p, s)], y) for p, q, r, s in ((x0, x1, z0, c), (x0, x1, d, z1_), (x0, a, c, d), (b, x1, c, d))]; [B.face('kerpic', [(p[0], y - KAL, p[1]), (q[0], y - KAL, q[1]), (q[0], y, q[1]), (p[0], y, p[1])], toward=V((a + b) / 2, y, (c + d) / 2)) for p, q in (((a, c), (b, c)), ((b, c), (b, d)), ((b, d), (a, d)), ((a, d), (a, c)))]; [B.box('kerpic', p, s) for p, s in ((((a + b) / 2, y + .07, c - .1), (b - a + .4, .16, .2)), (((a + b) / 2, y + .07, d + .1), (b - a + .4, .16, .2)), ((b + .1, y + .07, (c + d) / 2), (.2, .16, d - c)))]
    else: yatay(B, 'toprak', P, y)
ODA = {}
def yerlesim():
    for ad, (i, j) in EV.items(): x0, x1, z0, z1_ = XS[i] + .4, XS[i + 1] - .4, ZS[j] + .4, ZS[j + 1] - .4; y = YK[i, j]; ODA[ad] = (x0, x1, z0, z1_, y - KAL - 2.75, y); LAMBA.extend([((x0 + x1) / 2, y - KAL - .55, (z0 + z1_) / 2 - .3, 62, W_, .2), (x0 + 1.0, y - KAL - 1.9, z1_ - 1.0, 14, (1, .55, .25), .15)])
yerlesim()
DEL = {ad: (o[0] + .75, o[0] + 2.75, o[3] - 1.12, o[3] - .12) for ad, o in ODA.items()}
def boga(B, y=0, s=1.0):   # sıvalı boğa başı; yüzü +z
    B.lathe('siva', [(0, 0), (.15 * s, .02), (.17 * s, .2 * s), (.12 * s, .42 * s), (0, .47 * s)], (0, y - .2 * s, .05), 12, (-.25, 0, 0)); [B.tube('kemik', [(q * .13 * s, y + .12 * s, .08), (q * .34 * s, y + .17 * s, .12), (q * .50 * s, y + .34 * s, .16), (q * .52 * s, y + .58 * s, .15)], .042 * s, 7) for q in (-1, 1)]; B.box('asi', (0, y - .02, .17 * s), (.1 * s, .16 * s, .02))
def ic(B, ad):
    x0, x1, z0, z1_, y0, y = ODA[ad]; h = y - KAL - y0; B.push(tr(0, y0, 0)); a, b, c, d = DEL[ad]; W, D = x1 - x0, z1_ - z0; acik = {'e': [dict(x0=D * .35 - .45, x1=D * .35 + .45, y0=0, y1=1.35, b='kemer')]} if ad == 'ev' else {}
    oda(B, x0, x1, z0, z1_, 0, h, 'siva', 'siva', None, acik); [B.face('kerpic', [(p, h, r), (q, h, r), (q, h, s), (p, h, s)], toward=V(0, -999, 0)) for p, q, r, s in ((x0, x1, z0, c), (x0, x1, d, z1_), (x0, a, c, d), (b, x1, c, d))]
    for q in np.arange(z0 + .5, z1_ - 1.3, .75): B.tube('eski-ahsap', [(x0, h - .1, q), (x1, h - .1, q)], .085, 7)
    [B.box('ahsap', (x0 + .12 if s < 0 else x1 - .12, h / 2, q), (.22, h, .22)) for s in (-1, 1) for q in (z0 + .8, z1_ - 1.6)]; merdiven_(B, a, (c + d) / 2, h + KAL, 0)
    # merdiven altında kubbeli fırın ve ocak
    B.lathe('kerpic', [(.62, 0), (.62, .3), (.5, .58), (.24, .74), (0, .78)], (x0 + .75, 0, z1_ - 1.75), 20); B.box('koyu', (x0 + 1.32, .2, z1_ - 1.75), (.1, .3, .4)); B.lathe('kerpic', [(.42, 0), (.44, .1), (.34, .1), (.32, .03), (0, .03)], (x0 + 1.95, 0, z1_ - 1.95), 18); B.lathe('isik-sari', [(.12, .04), (.06, .16), (0, .26)], (x0 + 1.95, 0, z1_ - 1.95), 8)
    # yatma platformları (kuzey ve doğu) ve hasırlar
    for px0, px1, pz0, pz1, ph in ((x0, x0 + W * .48, z0, z0 + 1.55, .26), (x0 + W * .52, x1, z0, z0 + 1.75, .34)): B.box('siva', ((px0 + px1) / 2, ph / 2, (pz0 + pz1) / 2), (px1 - px0, ph, pz1 - pz0)); B.box('asi', ((px0 + px1) / 2, ph - .03, pz1 + .004), (px1 - px0, .05, .01)); B.box('saz', ((px0 + px1) / 2, ph + .015, (pz0 + pz1) / 2), (px1 - px0 - .5, .03, pz1 - pz0 - .4))
    pan = lambda ad_, xa, za, xb, zb, w, y_, hh, M=None: (B.push(cerceve((xa, za), (xb, zb))[0]), (lambda L: B.face('img:' + ad_, [((L - w) / 2, y_, .012), ((L + w) / 2, y_, .012), ((L + w) / 2, y_ + hh, .012), ((L - w) / 2, y_ + hh, .012)], [(.002, .002), (.998, .002), (.998, .998), (.002, .998)], toward=V(L / 2, y_, 99)))(cerceve((xa, za), (xb, zb))[1]), B.pop())
    if ad == 'ev':
        pan('desen', x0, z0, x1, z0, 2.9, .75, 1.45); xx = x1 + .4; zc = z0 + D * .35; B.push(cerceve((x1, zc - .45), (x1, zc + .45))[0]); soge(B, 'siva', dict(x0=0, x1=.9, y0=0, y1=1.35 - .45 + .45, b='kemer'), .4); B.pop()
    if ad == 'av':
        pan('av', x0, z0, x1, z0, min(4.4, W - .6), .8, min(4.4, W - .6) / 3); [(B.push(tr(x1 - .02, 1.25, z0 + 2.4 + k * 1.05) @ ry(-pi / 2)), boga(B), B.pop()) for k in range(2)]; B.box('siva', (x0 + .3, .22, z0 + 2.75), (.6, .44, 1.7)); [B.tube('kemik', [(x0 + .3, .42, z0 + 2.1 + k * .32), (x0 + .32, .72, z0 + 2.1 + k * .32 - .02), (x0 + .5, .95, z0 + 2.1 + k * .32)], .04, 6) for k in range(5)]
        [(B.push(tr(x0 + .24, 0, z0 + .8) @ ry(pi / 2)), boga(B, 1.45, .85), B.pop())]
    if ad == 'dag':
        pan('dag', x0, z0, x1, z0, 3.0, .75, 1.5); cx, cz = x0 + W * .25, z0 + 2.55; B.box('toprak', (cx, .01, cz), (1.3, .03, 1.0)); [B.box('kerpic', p, s) for p, s in (((cx, .05, cz - .53), (1.4, .1, .08)), ((cx, .05, cz + .53), (1.4, .1, .08)), ((cx - .68, .05, cz), (.08, .1, 1.1)), ((cx + .68, .05, cz), (.08, .1, 1.1)))]
        # dizleri karnına çekik gömü (temsilî)
        k = lambda *P_: [(cx + p * .9, .06, cz + q * .9) for p, q in P_]; B.lathe('kemik', [(0, 0), (.09, .03), (.1, .1), (.06, .16), (0, .17)], (cx - .42, .02, cz - .18), 10); B.tube('kemik', k((-.34, -.12), (-.15, -.24), (.1, -.22), (.3, -.05)), .035, 6); [B.tube('kemik', k(*L), .025, 5) for L in (((.3, -.05), (-.02, .12), (.34, .26)), ((.3, 0), (.04, .2), (.38, .32)), ((-.28, -.14), (-.1, .06), (-.36, .1)), ((-.12, -.24), (-.14, -.02)), ((-.02, -.24), (-.04, -.04)), ((.08, -.22), (.05, -.06)))]
        B.box('ahsap', (x1 - .5, .3, z0 + 2.9), (.6, .6, 1.3)); [B.lathe(m, p, (x1 - .5, .6, z0 + 2.5 + q * .4), 14) for q, m, p in ((0, 'obsidyen', [(0, 0), (.1, .01), (.11, .05), (0, .05)]), (1, 'seramik', [(.09, 0), (.13, .06), (.12, .13), (.07, .17), (.05, .22), (.06, .27), (0, .31)]), (2, 'kemik', [(.03, 0), (.04, .05), (.01, .2), (0, .22)]))]
    [kup(B, x1 - .4 - q * .5, z1_ - .45, 0, .42 + .12 * (q % 2), .17) for q in range(3)]; B.lathe('saz', [(.2, 0), (.27, .18), (.25, .32), (.22, .32), (.2, .05), (0, .04)], (x1 - 2.1, 0, z1_ - .5), 12); B.lathe('tas', [(.24, 0), (.3, .1), (.1, .13), (0, .1)], (x0 + W * .62, 0, z0 + 2.7), 14); B.pop()
    if ad == 'ev':   # yan depo: kil bölmeler
        X0, X1 = x1 + .4, x1 + 2.6; zc = z0 + D * .35; B.push(tr(0, y0, 0)); oda(B, X0, X1, zc - 1.5, zc + 1.5, 0, 2.1, 'siva', 'siva', 'kerpic', {'w': [dict(x0=1.5 - .45, x1=1.5 + .45, y0=0, y1=1.35, b='kemer')]}); yatay(B, 'siva', [(x1, zc - .45), (X0, zc - .45), (X0, zc + .45), (x1, zc + .45)], .004)
        for k in range(3): zz = zc - 1.05 + k * 1.02; [B.box('siva', p, s) for p, s in (((X1 - .72, .4, zz), (.07, .8, .95)), ((X1 - .36, .4, zz - .47), (.75, .8, .07)), ((X1 - .36, .4, zz + .47), (.75, .8, .07)))]; B.box(('saz', 'toprak', 'kemik')[k], (X1 - .36, .5, zz), (.66, .16, .86))
        B.pop(); LAMBA.append((X0 + .8, y0 + 1.7, zc, 16, W_, .12))
def model():
    A, I, U = Builder(), Builder(), Builder(); r = random.Random(6); ev_yer = {v: k for k, v in EV.items()}
    for (i, j), y in YK.items():
        if y < 0: continue
        dam(A, i, j, DEL[ev_yer[i, j]] if (i, j) in ev_yer else None); x0, x1, z0, z1_ = XS[i], XS[i + 1], ZS[j], ZS[j + 1]; q = tane(12, i * 10 + j)
        if (i, j) not in ev_yer:
            if q[0] < .3: golgelik(A, x0 + 1.7, z0 + 1.6, y, 2.6, 2.3)
            if q[1] < .6: a, c = x0 + 1.9 + q[2] * 2, z1_ - 1.2; A.box('kerpic', (a, y + .07, c), (1.0, .14, .8)); A.box('koyu', (a, y + .145, c), (.7, .01, .5)); [A.tube('eski-ahsap', [(a + s * .22, y + .1, c + .2), (a + s * .22, y + .95, c - .1)], .035, 6) for s in (-1, 1)]; A.tube('eski-ahsap', [(a - .22, y + .75, c - .04), (a + .22, y + .75, c - .04)], .03, 5)
        [kup(A, x0 + .6 + q[4 + k] * 1.2, z0 + .6 + q[6 + k] * 1.4, y, .4 + .35 * q[5 + k], .16 + .12 * q[5 + k]) for k in range(2) if q[3] < .6]; q[8] < .4 and demet(A, x1 - .7, z0 + .7, y); q[9] < .35 and [A.box('saz', (x1 - 1.6, y + .02, z1_ - 2.6), (1.7, .04, 1.2)), [kayac(A, 'seramik', x1 - 2.2 + k * .3, y + .06, z1_ - 2.6 + .2 * (k % 3 - 1), .07, .05, k, 6) for k in range(5)]]
        if q[10] < .3: [A.tube('eski-ahsap', [(x1 - 1.0 + s * .8, y, z1_ - .7), (x1 - 1.0 + s * .8, y + 1.5, z1_ - .7)], .035, 6) for s in (-1, 1)]; A.tube('eski-ahsap', [(x1 - 1.9, y + 1.45, z1_ - .7), (x1 - .1, y + 1.45, z1_ - .7)], .03, 5); [A.box(('asi', 'kilim', 'krem')[k], (x1 - 1.55 + k * .5, y + 1.05, z1_ - .69), (.42, .8, .03), (0, 0, r.uniform(-.05, .05))) for k in range(3)]
    # höyüğün eteğinden dama çıkan geniş ahşap merdiven
    i, j = 2, NZ - 1; y = YK[i, j]; xm = (XS[i] + XS[i + 1]) / 2; zz = ZS[NZ]; g = z1(xm, zz + 5) - .05; n = int(math.ceil((y - g) / .2)); [A.box('eski-ahsap', (xm, y - k * (y - g) / n - .09, zz + (k - .5) * .3 + .02), (1.7, .16, .34)) for k in range(1, n + 1)]; [A.tube('eski-ahsap', [(xm + s * .85, y - .2, zz), (xm + s * .85, g - .1, zz + n * .3 + .1)], .09, 7) for s in (-1, 1)]; [A.tube('eski-ahsap', [(xm + s * .85, y + .95, zz + .1), (xm + s * .85, g + .95, zz + n * .3)], .04, 6) for s in (-1, 1)]; [A.tube('eski-ahsap', [(xm + s * .85, y - k * (y - g) / n - .1, zz + k * .3), (xm + s * .85, y - k * (y - g) / n + .95, zz + k * .3)], .035, 5) for s in (-1, 1) for k in range(1, n + 1, 4)]
    # damlar arası kısa basamaklar: 0,4 m'den yüksek farklar
    for (i, j), y in YK.items():
        for di, dj in ((1, 0), (0, 1)):
            q = YK.get((i + di, j + dj), -9.)
            if y < 0 or q < 0 or abs(q - y) < .45: continue
            al = (i, j) if y < q else (i + di, j + dj); d = abs(q - y); m = int(math.ceil(d / .3)); s = 1 if y < q else -1
            for k in range(1, m):
                hh = min(y, q) + d * (1 - k / m); a = k * .34 - .17
                if di: A.box('eski-ahsap', (XS[i + 1] - s * a, hh - .1, (ZS[j] + ZS[j + 1]) / 2), (.36, .2, 1.0))
                else: A.box('eski-ahsap', ((XS[i] + XS[i + 1]) / 2, hh - .1, ZS[j + 1] - s * a), (1.0, .2, .36))
    for ad in EV: ic(I, ad)
    # ağıl, saz yığınları, tarla kenarı
    for k in range(26): a = k / 26 * 5.2; x, z = 27 + 6 * cos(a), 27 + 5 * sin(a); A.tube('eski-ahsap', [(x, z1(x, z) - .2, z), (x + r.uniform(-.05, .05), z1(x, z) + r.uniform(1.0, 1.3), z)], .05, 5)
    [A.tube('eski-ahsap', [(27 + 6 * cos(k / 26 * 5.2), z1(27, 27) + h, 27 + 5 * sin(k / 26 * 5.2)) for k in range(26)], .035, 5) for h in (.45, .9)]; golgelik(A, 26, 26, z1(26, 26), 4, 3, 1.9); [demet(A, -22 + 1.1 * k, 25 + (k % 3), z1(-22 + 1.1 * k, 25), 1.6) for k in range(7)]; golgelik(A, -17, 29, z1(-17, 29), 3.4, 2.6)
    # uzaktaki ikinci küme ve su
    for k in range(60):
        a, d = r.random() * 6.28, 46 * r.random() ** .5; x, z = -150 + d * cos(a) * 1.2, -90 + d * sin(a); w, e = r.uniform(5, 8), r.uniform(5, 8); g = z1(x, z); h = r.uniform(2.6, 3.8); U.box(r.choice(('kerpic', 'siva', 'kerpic')), (x, g + h / 2 - 1, z), (w, h + 2, e)); U.box('toprak', (x, g + h + .03, z), (w - .3, .1, e - .3)); r.random() < .4 and golgelik(U, x, z, g + h, 2.6, 2.4)
    serit(U, 'su', lambda x: (x, 92 + 14 * math.sin(x * .02) + 5 * math.sin(x * .055)), -420, 420, 150, 13, -.75); return {'evler': A, 'ic': I, 'uzak-koy': U}
def serp(r):
    L = []
    for _ in range(420): x = r.uniform(-320, 320); z = 92 + 14 * sin(x * .02) + 5 * sin(x * .055) + r.choice((-1, 1)) * r.uniform(7, 15); t = r.choice((13, 7, 7, 15, 5)); L.append((t, x, z, r.uniform(6, 10) if t in (13, 5) else r.uniform(1.2, 2.6), r.uniform(.8, 1.05)))
    for _ in range(90): a = r.random() * 6.28; d = r.uniform(75, 420); L.append((r.choice((11, 12, 15, 15, 7)), d * cos(a), d * sin(a), r.uniform(1.5, 7), r.uniform(.8, 1)))
    for _ in range(4200):
        x, z = r.uniform(-75, 75), r.uniform(-60, 84); d = max(abs(x) - 24, abs(z + 2) - 21)
        if d < 2.5 or r.random() > .25 + d / 20: continue
        L.append((r.choice(('ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.25, .6), r.uniform(.8, 1.05)))
    for _ in range(700): x = r.uniform(-90, 90); L.append(('ot', x, 92 + 14 * sin(x * .02) + 5 * sin(x * .055) + r.choice((-1, 1)) * r.uniform(5, 9), r.uniform(.9, 1.7), r.uniform(.8, 1.05)))
    return L
_c = lambda i, j: ((XS[i] + XS[i + 1]) / 2, (ZS[j] + ZS[j + 1]) / 2); _o = lambda ad: ((ODA[ad][0] + ODA[ad][1]) / 2 + .3, ODA[ad][4], (ODA[ad][2] + ODA[ad][3]) / 2)
DURAK = [('hoyuk', -2, z1(-2, 27), 27), ('dam', _c(3, 3)[0], YK[3, 3], _c(3, 3)[1]), ('ev', *_o('ev')), ('depo', ODA['ev'][1] + 1.1, ODA['ev'][4], ODA['ev'][2] + (ODA['ev'][3] - ODA['ev'][2]) * .35), ('av', *_o('av')), ('gomu', *_o('dag')), ('ova', _c(3, 0)[0], YK[3, 0], _c(3, 0)[1])]
