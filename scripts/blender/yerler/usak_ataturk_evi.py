"""Uşak Atatürk ve Etnografya Müzesi: iki katlı ahşap Kaftancızade konağı, bahçesi ve sokağı; içi gezilir.
1890'larda yapılan konak, 2-3 Eylül 1922, zemin katta etnografya (giysi, silah, Uşak halısı, Eşme kilimi), üst katta Atatürk'ün odası ve kabul odası kaynaklara göredir (docs/YENILEME-EGE.md). Oda planı, eşyaların biçimi ve yeri, bahçe ve sokak temsilîdir; kişilerin balmumu heykelleri oyunda gösterilmez. Kuzey -z."""
from konak_kit import *
SR = [boya(h, 'siva') for h in ('#e9e1cf', '#d9c89c', '#cfd8d2', '#d8b8a0', '#efe9dc', '#c4cfd6')]; IS = [boya(h, 'siva') for h in ('#e8e2d2', '#dde2dc', '#e6dac0')]; KON = boya('#e8ddbf', 'siva'); AH = boya('#f0ebdf', 'ahsap')
YOL = [([(-56, 25), (-36, 22), (-14, 20), (8, 20), (30, 22), (54, 26)], 6.0), ([(-34, 22), (-38, 4), (-35, -16), (-40, -36)], 4.2), ([(28, 22), (32, 38), (28, 54)], 4.2)]
EG, yk_ = yolag(YOL); MX, MZ, MW, MD = 0.0, -2.0, 15.0, 13.0; MY = .75; KK, HH = [3.5], 3.0
YASAK = {'koyu', 'su'}; TAVAN = 50; ADIM = .18; GUNES = ((.55, .6, .58), 3.0, (1, .94, .84)); SINIR = [(-52, 34), (-52, 14), (-46, -34), (-30, -34), (-22, -22), (22, -22), (30, 10), (52, 14), (52, 36), (40, 52), (20, 52), (14, 34)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); s = np.hypot(x, z); h = .3 * fgur(x * .03, z * .03, 0, 1) * np.clip((yk_(x, z) - 4) / 6, 0, 1) * np.clip((np.maximum(np.abs(x) - 22, np.abs(z + 3) - 19)) / 5, 0, 1); h = h + 45 * (.45 + fgur(x * .003, z * .003, 0, 4)) * yumusak((s - 240) / 380) + 480 * yumusak((s - 1700) / 1500) * (.5 + .6 * fgur(x * .0009, z * .0009, 0, 8)); m = np.maximum(np.abs(x - MX) - MW / 2 + .5, np.abs(z - MZ) - MD / 2 + .5); return h - .45 * (m < 0)
z1 = sf(zemin); BAS = (-27, z1(-27, 21.2), 21.2, -1.45); renk = akrenk(yk_, .3, .6, tas='#a89c86', kumr='#cbbd9e', yol_='#b9ab90', ot=('#668142', '#8f9356'), uz=('#7d8a55', 260, 300)); ARAZI = dict(cx=0, cz=6, yari=84, R=4200, n=280, mal='cim', isik=110)
ISIK = {'konak': (3584, 34), 'bahce': (3072, 26), 'ic': (4096, 40), 'sokak': (4096, 22)}
LAMBA = ic_lamba(MX, MZ, 0, 0, [MY, MY + KK[0]], w=MW)
EV = []
def diz(B, P, w, tohum, kisim=(0, 1), yan=(-1, 1)):
    r = random.Random(tohum); D = np.diff(P, axis=0); L = np.r_[0, np.cumsum(np.hypot(*D.T))]; n = tohum * 3
    for s in yan:
        t = L[-1] * kisim[0] + 1
        while t < L[-1] * kisim[1] - 4:
            g = r.uniform(7.6, 10.4); c = t + g / 2; i = min(int(np.searchsorted(L, c)) - 1, len(D) - 1); q = P[i] + D[i] * (c - L[i]) / (L[i + 1] - L[i]); u = D[i] / np.hypot(*D[i]); nn = np.array([-u[1], u[0]]) * s; d = r.uniform(8, 9.4); m = q + nn * (w / 2 + d / 2 + .3); K = [m + u * a * g / 2 + nn * b * d / 2 for a in (-1, 0, 1) for b in (-1, 0, 1)]
            if all(float(yk_(np.array(k[0]), np.array(k[1]))) > .05 for k in K) and all(math.hypot(m[0] - a, m[1] - b) > g * .46 + c_ for a, b, c_ in EV) and not any((abs(k[0]) < 23.5 and -23 < k[1] < 18) for k in K):
                EV.append((m[0], m[1], g * .5)); k = n % 5; C = [[(-g * .3, g * .3, .9)], [(-g * .22, g * .22, 1.1)], [(-g * .47, -g * .08, .7), (g * .08, g * .47, .7)], [], [(-g * .47, g * .1, .8)]][k]; konak(B, m[0], m[1], math.atan2(-nn[0], -nn[1]), g - .05, d, 2 + (n % 5 == 2), 2.95, z1(*(m - nn * d / 2)), ('moloz', 'kirectasi', 'tugla')[n % 3], SR[(n * 5 + tohum) % 6], C, (), ('ahsap', 'koyuahsap', 'eski-ahsap')[n % 3], n + 9 * tohum, 1.2, 1.5, .7, True, n % 3 == 1, kapix=(-1.4, 0, 1.6)[n % 3], sagir='n', kh0=3.2); n += 1; t += g + (0 if r.random() < .5 else 2.0)
            else: t += 1.2
def konakd():
    """Kaftancızade konağı: taş bodrum kuşağı, simetrik cephe, ortada üçgen alınlıklı çıkma, iki kollu merdiven"""
    B = Builder(); a, b = MW / 2, MD / 2; konak(B, MX, MZ, 0, MW, MD, 2, 3.45, MY, KON, KON, [(-2.6, 2.6, 1.5)], (), AH, 4, 1.4, 2.1, .8, 2, True, pw=.95, ph=1.75, sik=1.9, hatil=False, kh0=KK[0], sagir=''); B.push(tr(MX, 0, MZ))
    for p, q in (((-a, b), (-1.4, b)), ((1.4, b), (a, b)), ((a, b), (a, -b)), ((a, -b), (-a, -b)), ((-a, -b), (-a, b))): M, l = cerceve(p, q); B.push(M); B.box('kesme', (l / 2, .1, .05), (l + .1, 1.3, .14)); B.box('kesme', (l / 2, MY + .06, .09), (l + .2, .14, .2)); B.pop()
    B.push(tr(0, MY, b)); B.box('kesme', (0, -.6, .85), (4.2, 1.2, 1.7)); [B.box('kesme', (0, -.17 - .165 * i - .5, 1.7 + .32 * i + .16), (3.4 - 0 * i, 1.0, .33)) for i in range(4)]; [sutun(B, AH, s * 2.2, 1.25, 0, KK[0] - .1, .15, 'sade') for s in (-1, 1)]; [korkuluk(B, [(s * 2.0, 0, .1), (s * 2.0, 0, 1.6)], .9) for s in (-1, 1)]
    y = KK[0] + 3.45; B.push(tr(0, 0, 1.5)); B.face(KON, [(-2.7, y, .02), (2.7, y, .02), (0, y + 1.5, .02)], [(0, 0), (5.4, 0), (2.7, 1.5)], toward=V(0, y, 99)); [B.box(AH, (s * 1.4, y + .78, .12), (3.2, .2, .36), (0, 0, -s * .51)) for s in (-1, 1)]; [B.face('kiremit', [(0, y + 1.68, .5), (s * 3.0, y + .02, .5), (s * 3.0, y + .02, -2.6), (0, y + 1.68, -2.6)], [(0, 0), (0, -3.4), (3.1, -3.4), (3.1, 0)], toward=V(s * 9, 99, 0)) for s in (-1, 1)]; B.pop(); B.pop()
    B.box('ahsap', (0, MY + 2.78, b + .06), (3.6, .5, .06)); B.face('yazi:ATATÜRK EVİ', [(-1.7, MY + 2.56, b + .1), (1.7, MY + 2.56, b + .1), (1.7, MY + 3.0, b + .1), (-1.7, MY + 3.0, b + .1)], [(0, .2), (1, .2), (1, .8), (0, .8)], toward=V(0, 1, 99)); bayr = 5.2; B.tube('demir', [(bayr, 0, b + 5.0), (bayr, 8.5, b + 5.0)], .05, 8); B.pop(); bayrak(B, MX + bayr, z1(bayr, 8) + 8.4, MZ + b + 5.0) if False else None; return B
def bahce():
    B = Builder(); y = 0; [yatay(B, 'doseme', q, .03 + .004 * i) for i, q in enumerate(([(-1.8, 7.6), (1.8, 7.6), (1.8, 16.6), (-1.8, 16.6)], [(-14, 9.6), (14, 9.6), (14, 11.6), (-14, 11.6)]))]; W0, W1, D0, D1 = -21, 21, -20.5, 16.6
    for p, q in (((W0, D1), (-1.9, D1)), ((1.9, D1), (W1, D1)), ((W1, D1), (W1, D0)), ((W1, D0), (W0, D0)), ((W0, D0), (W0, D1))): M, l = cerceve(p, q); B.push(M); B.box('kesme', (l / 2, .35, -.2), (l + .1, 1.0, .4)); B.box('kesme', (l / 2, .9, -.2), (l + .2, .1, .52)); n = int(l / .17); [B.box('demir', (l * (i + .5) / n, 1.42, -.2), (.022, 1.0, .022)) for i in range(n)]; [B.box('demir', (l / 2, q_, -.2), (l, .04, .04)) for q_ in (1.1, 1.82)]; [B.box('kesme', (l * i / max(1, round(l / 5)), 1.1, -.2), (.4, 2.2, .46)) for i in range(round(l / 5) + 1)]; B.pop()
    [B.box('kesme', (s * 2.1, 1.4, D1 - .2), (.55, 2.9, .6)) for s in (-1, 1)]; [B.box('kesme', (s * 2.1, 2.92, D1 - .2), (.75, .16, .8)) for s in (-1, 1)]
    for s in (-1, 1):   # çiçek tarhları, fıskiyeli havuz
        x = s * 9; B.lathe('mermer', [(2.0, 0), (2.0, .45), (2.1, .5), (2.1, .6), (1.8, .6), (1.78, .2), (0, .2)], (x, 0, 13.9), 28) if s < 0 else None; s < 0 and (B.lathe('su', [(1.79, .48), (0, .48)], (x, 0, 13.9), 28), B.lathe('mermer', [(.2, .2), (.12, .9), (.5, 1.05), (.52, 1.12), (.06, 1.1), (0, 1.3)], (x, 0, 13.9), 16))
    [bank(B, *q) for q in ((-12.6, 12.6, 2.4), (6.5, 12.4, pi), (11, 12.4, pi))]; levha(B, 3.4, 15.4, .2, 0, 'ATATÜRK VE|ETNOGRAFYA MÜZESİ'); levha(B, -11.2, 9.0, .3, 0, 'BAHÇE|2–3 Eylül 1922'); return B
def sokak():
    B = Builder(); [yolser(B, z1, p, w + .5, 'arnavut', .05 - .004 * i) for i, (p, w) in enumerate(EG)]; [diz(B, EG[i][0], EG[i][1], i + 1, k) for i, k in enumerate(((0, 1), (.08, 1), (.08, 1)))]; P = EG[0][0]; L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    for i, t in enumerate(np.arange(6, L[-1] - 4, 11)):
        k = int(np.searchsorted(L, t)) - 1; u = P[k + 1] - P[k]; u = u / np.hypot(*u); nn = np.array([-u[1], u[0]]) * (-1) ** i; a = P[k] + nn * 2.8; yy = z1(*a)
        if min(yakinlik(EG[j][0], np.array(a[0]), np.array(a[1]))[0] for j in (1, 2)) < 3.4: continue
        B.lathe('demir', [(.14, 0), (.1, .3), (.045, .45), (.04, 3.0), (.08, 3.06)], (a[0], yy, a[1]), 10); B.lathe('isik-sari', [(.05, 3.08), (.13, 3.2), (.14, 3.42), (.05, 3.5)], (a[0], yy, a[1]), 8); B.lathe('demir', [(.17, 3.46), (.05, 3.66), (0, 3.74)], (a[0], yy, a[1]), 8)
    return B
def tezgah_dokuma(B, x, z, yaw, mat='hali'):
    B.push(yercer(x, z, yaw)); [B.box('eski-ahsap', (s * 1.05, 1.1, 0), (.16, 2.2, .2)) for s in (-1, 1)]; [B.box('eski-ahsap', (s * 1.05, .06, .1), (.2, .12, .8)) for s in (-1, 1)]; [B.cyl('eski-ahsap', (0, q, 0), .09, 2.1, 10, (0, 0, pi / 2)) for q in (.35, 2.05)]; B.box(mat, (0, .72, .03), (1.7, .72, .03)); [B.box(BEZ, (-.84 + 1.68 * i / 40, 1.55, .03), (.008, .96, .008)) for i in range(41)]; B.box('ahsap', (0, .34, .75), (1.6, .08, .3)); [B.box('ahsap', (s * .7, .16, .75), (.08, .32, .26)) for s in (-1, 1)]; B.pop()
def hali_oda(B, W, D, yan): tezgah_dokuma(B, 0, -D / 2 + .5, 0); manken(B, 0, -D / 2 + 1.3, pi, '#8a4a5a', '#4a4a5a', 'tulbent', otur=True, kol=2); duvarhali(B, -yan * (W / 2 - .02), -D * .2, yan * pi / 2, 1.7, 2.3, 'hali', .4); hali_(B, .1 * yan, D * .2, W * .62, D * .4); [B.cyl(('hali', 'kilim')[i % 2], (-yan * (W / 2 - .4 - .34 * i), .17, D / 2 - .5), .16, 1.0, 14, (pi / 2, 0, 0)) for i in range(0)]
def kilim_oda(B, W, D, yan): [duvarhali(B, q * W * .27, -D / 2 + .02, 0, 1.3, 2.2, 'kilim', .4) for q in (-1, 1)]; hali_(B, 0, .3, W * .5, D * .4, 'kilim'); [(B.push(tr(0, 0, 0)), [B.box('kilim' if (i + j) % 2 else 'hali', (yan * (W / 2 - .6), .06 + .11 * i, .5 + j * 1.0 - .4), (.8, .1, .85)) for i in range(6)], B.pop()) for j in range(2)]
def giysi_oda(B, W, D, yan): [kiyafet(B, q * W * .3, D / 2 - .7, pi, u, a, etek=e) for q, u, a, e in ((-1, '#7a2f3f', '#9a4a5a', True), (0, '#2f4a6a', '#3a3a44', False), (1, '#5a3a6a', '#7a5a86', True))]; vitrin(B, 0, -.5, 0, 0, 2.0, 1.0, .8, ['altin', 'pirinc', 'bakir'], 'kase', 4); dolap(B, 0, -D / 2 + .32 if 0 else -D / 2 + .32, 0, 1.8, 2.1) if False else None
def silah_oda(B, W, D, yan):
    z = -D / 2 + .05; yx = -yan * (W / 2 - .04); B.push(yercer(yx, -D * .16, yan * pi / 2, 0)); B.box(boya('#5a2f2f', 'bez'), (0, 1.6, .01), (2.4, 1.7, .03))
    for i in range(4): y = 1.0 + .36 * i; B.box(KOYU, (-.55, y - .03, .07), (.62, .11, .05), (0, 0, .06)); B.tube('demir', [(-.3, y, .08), (.95, y + .06, .08)], .017, 8); B.box('demir', (-.22, y + .02, .09), (.16, .05, .04))
    B.pop(); vitrin(B, .2 * yan, .2, 0, 0, 2.2, 1.0, .8, ['demir', 'pirinc'], 'tablet', 6)
    for i, s in enumerate((-1, 1)): B.tube('demir', [(.2 * yan - .5, 1.0 + 0, .2 + s * .18), (.2 * yan, 1.02, .2 + s * .1), (.2 * yan + .5, 1.0, .2 + s * .22)], .014, 6)
def kabul(B, W, D, yan):
    """3 Eylül 1922 odası: masa, sandalyeler, masada kılıç ve harita"""
    hali_(B, 0, 0, W * .66, D * .6); masa_(B, 0, 0, 0, 1.9, .95, ort=boya('#3f5a45', 'bez')); [sandalye(B, x, z, w) for x, z, w in ((0, -.95, 0), (-.6, .95, pi), (.6, .95, pi), (-1.45, 0, pi / 2), (1.45, 0, -pi / 2))]; B.box(boya('#e6d8b0', 'bez'), (-.25, .79, .05), (.8, .008, .55), (0, .1, 0)); [B.tube(boya('#8a3a34', 'siva'), [(-.55 + .1 * i, .797, -.1 + .1 * i), (-.4 + .12 * i, .797, .1 + .05 * i), (-.2 + .1 * i, .797, .02 + .1 * i)], .006, 4) for i in range(3)]
    B.tube('demir', [(.2, .8, .3), (.55, .8, .12), (.86, .8, -.2)], .016, 6); B.tube('altin', [(.2, .8, .3), (.1, .8, .37)], .024, 6); B.tube('altin', [(.12, .81, .28), (.26, .81, .38)], .014, 6); B.lathe('pirinc', [(.09, .78), (.03, .82), (.03, 1.0), (.07, 1.04), (.05, 1.08), (.05, 1.22), (.02, 1.26)], (-.8, 0, -.3), 12); B.lathe('isik-sari', [(.03, 1.08), (.045, 1.15), (.02, 1.24)], (-.8, 0, -.3), 8); dolap(B, -W * .1, -D / 2 + .3, 0, 1.7, 1.9)
def yatak_oda(B, W, D, yan): yatak(B, yan * (W / 2 - 1.15), D / 2 - 1.35, pi, 1.3, ort='#4a5f7a'); hali_(B, -.35 * yan, -.1, W * .45, D * .5); masa_(B, -yan * .9, -D / 2 + .5, 0, 1.2, .6); sandalye(B, -yan * .9, -D / 2 + 1.15, pi); B.lathe('pirinc', [(.08, .77), (.025, .82), (.03, .98), (.07, 1.04), (.045, 1.1), (.045, 1.24), (.02, 1.3)], (-yan * 1.3, 0, -D / 2 + .45), 12); [B.box(boya(c, 'bez'), (-yan * .8, .79 + .035 * i, -D / 2 + .45), (.24, .034, .17), (0, .1 * i, 0)) for i, c in enumerate(('#7a2f2a', '#2f4a3a', '#3a3a5a'))]; B.lathe(BEZ, [(.12, .74), (.16, .82), (.15, .82), (0, .76)], (yan * .7, 0, -D / 2 + .45), 14); B.box(KOYU, (yan * .7, .37, -D / 2 + .45), (.5, .74, .45))
def ayna_oda(B, W, D, yan):
    B.push(tr(0, 0, -D / 2 + .1)); B.box('altin', (0, 1.55, 0), (1.1, 2.0, .06)); B.box(boya('#c4d3d8', 'cam'), (0, 1.55, .035), (.94, 1.82, .01)); B.lathe('altin', [(.3, 0), (.2, .03), (0, .05)], (0, 2.6, 0), 16, (pi / 2, 0, 0)); B.box(KOYU, (0, .27, .2), (1.3, .54, .4)); B.pop(); kiyafet(B, -yan * 1.35, -D * .2, yan * .5, '#4a4f3f', '#4a4f3f'); hali_(B, 0, .2, W * .5, D * .5); sedir(B, yan * (W / 2 - .42), .1, -yan * pi / 2, D - 1.4, boya('#8a6a35', 'bez')); masa_(B, 0, .4, 0, .7, .7)
def oturma(B, W, D, yan): sedir(B, yan * (W / 2 - .42), 0, -yan * pi / 2, D - 1.2, 'kirmizi'); [sandalye(B, x, z, w, dos=boya('#5a6f4a', 'bez')) for x, z, w in ((-1.0, -.9, .5), (.4, -1.2, -.3))]; masa_(B, -.1, .1, 0, 1.0, .7, ort=BEZ); hali_(B, 0, 0, W * .6, D * .6); [B.lathe('cam', [(.025, .78), (.035, .8), (.025, .84), (.04, .88), (.034, .88), (0, .8)], (-.1 + .25 * i, 0, .1), 10) for i in (-1, 0, 1)]; vitrin(B, -yan * 1.2, D * .3, yan * .2, 0, 1.2, .9, .6, ['altin', 'demir'], 'tablet', 8)
def ic():
    B = Builder(); OD = {(0, -1, 1): hali_oda, (0, 1, 1): giysi_oda, (0, -1, -1): kilim_oda, (0, 1, -1): silah_oda, (1, -1, 1): kabul, (1, 1, 1): yatak_oda, (1, -1, -1): oturma, (1, 1, -1): ayna_oda}
    B.push(tr(MX, 0, MZ)); Y = konak_ic(B, MW, MD, KK, HH, IS, OD, MY); hali_(B, -.6, 3.6, 2.0, 3.2, 'hali', y=MY + .02); [pano(B, -2.18, .4, pi / 2, t, 1.3, .9, Y[f] + 1.6) for f, t in enumerate(('ETNOGRAFYA', '3 EYLÜL 1922'))]; sedir(B, 0, MD / 2 - .28 - .4, pi, 4.0, 'kirmizi', y=Y[1]); hali_(B, -.7, 3.4, 2.2, 1.7, 'hali', y=Y[1]); B.pop(); return B
def uzak():
    U = Builder(); r = random.Random(15); K = []
    for i in range(6000):
        if len(K) > 420: break
        a = r.uniform(0, 2 * pi); R_ = 56 + abs(r.gauss(0, 130)); x, z = R_ * cos(a) * 1.2, R_ * sin(a); y = z1(x, z)
        if (-62 < x < 62 and -42 < z < 58) or any(abs(x - p) < 12.5 and abs(z - q) < 11.5 for p, q in K): continue
        K.append((x, z)); evuzak(U, x, z, r.choice((0, pi / 2)) + r.uniform(-.2, .2), r.uniform(8.5, 13), r.uniform(8, 10), r.choice((2, 2, 3)), 2.9, y, 'moloz', r.choice(SR), i)
    minare(U, 'kesme', -84, -70, z1(-84, -70), 25, 1.2, 3.4, 6); U.box('kesme', (-98, z1(-98, -72) + 5, -72), (18, 12, 18)); U.lathe('kursun', [(8.2, 0), (7.2, 3.4), (4.2, 6.2), (0, 7.4)], (-98, z1(-98, -72) + 11, -72), 24); return U
def model():
    EV.clear(); return {'konak': konakd(), 'bahce': bahce(), 'sokak': sokak(), 'ic': ic(), 'uzak-kent': uzak()}
def serp(r):
    L = [(10, -15, 6, 8, .95), (10, 15.5, 5, 9, 1), (7, -16, -12, 10, .9), (12, 16, -10, 6, 1), (9, 0, -16, 9, .95), (12, -17, 13.4, 4.5, 1.05), (11, 17.6, 14, 6, .95)]
    for _ in range(3000):
        x, z = r.uniform(-20, 20), r.uniform(-19.5, 15.6); ((abs(x) > 8.6 or z < -9.6 or z > 6.4) and abs(x) > 2.4 and not (9 < z < 12.2 and abs(x) < 14.6) and math.hypot(x + 9, z - 13.9) > 2.6) and len(L) < 900 and L.append((r.choice(('ot', 'cicek', 'ot', 'cicek')), x, z, r.uniform(.18, .4), r.uniform(.9, 1.1)))
    for _ in range(420):
        x, z = r.uniform(-240, 240), r.uniform(-220, 220); (abs(x) > 64 or z < -44 or z > 58) and L.append((r.choice((11, 10, 12, 7, 5)), x, z, r.uniform(5, 10), .92))
    return L
DURAK = [('sokak', -14, z1(-14, 20.4), 20.4), ('konak', 0, .03, 10.6), ('hali', -4.0, MY, 1.4), ('giysi', 4.0, MY, 1.4), ('silah', 3.6, MY, -5.6), ('kabul', -3.4, MY + KK[0], .8), ('oda', 3.6, MY + KK[0], .6), ('oturma', -3.6, MY + KK[0], -5.8)]
