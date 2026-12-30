"""Alaçatı (Çeşme): taş evli, cumbalı çarşı sokağı, eski Ayios Konstantinos kilisesi olan Pazaryeri Camii (içi) ve tepedeki taş yel değirmenleri (birinin içi).
Üç nefli moloz taş kilise, ikonostasis, çakıl mozaik avlu, sonradan eklenen tek şerefeli minare kaynaklara göredir (docs/YENILEME-EGE.md). Yapıların birbirine uzaklığı, ev cepheleri, kafeler, değirmen makinesi ve ikonların çizimi temsilîdir. Kuzey -z."""
from akd_kit import *
T1 = [boya(h, 'kirectasi') for h in ('#d9ccb2', '#cfc0a2', '#ded3bd', '#c8b797')]; T2 = boya('#c4b28f', 'moloz'); SV = boya('#eee6d6', 'siva'); PN = boya('#e9dfca', 'siva'); MM = boya('#cfc7b8', 'mermer')
RK = [boya(h, 'ahsap') for h in ('#3f7fa6', '#5e9aa0', '#6d8f5a', '#a34a3c', '#4a6f8f', '#e2ddcf', '#8fb0b5', '#7a5a86')]; BG = [boya(h, 'yaprak') for h in ('#c2307e', '#d0468f', '#a8246a')]; YP = boya('#4c6b34', 'yaprak')
YASAK = {'koyu'}; TAVAN = 60; ADIM = .18; GUNES = ((.5, .62, .6), 3.2, (1, .93, .8))
KX, KZ = 47.0, -7.0; KW, KD = 14.6, 21.0   # kilise-cami: kapı batıda, apsis doğuda
DG = [(-10.5, -86.0, .5), (3.5, -91.0, .2), (17.5, -88.5, -.15), (30.5, -83, -.4)]   # değirmenler
YOL = [([(-52, 13), (-36, 10), (-20, 11), (-4, 7), (12, 7), (27, 2)], 5.0), ([(-6, 7.4), (-9, -8), (-5, -24), (-8, -40), (-2, -56), (4, -70), (3, -83)], 4.0), ([(-28, 10.4), (-30, 24), (-26, 38), (-14, 45), (2, 43), (14, 34), (19, 20), (20, 6)], 3.8), ([(3, -82), (-6, -81), (-10, -80)], 3.0), ([(3, -82.5), (16, -83), (27, -79)], 3.0)]
EG, yk_ = yolag(YOL); MEY = [(20, -20), (35.4, -20), (35.4, 13), (20, 13)]
SINIR = [(-54, 22), (-54, -2), (-22, -30), (-22, -96), (42, -98), (44, -62), (60, -24), (60, 18), (34, 56), (-36, 56)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); tepe = 15.5 * yumusak((-z - 26) / 46) * yumusak((78 - np.abs(x - 6)) / 46) * yumusak((z + 168) / 58); s = np.hypot(x, z); h = tepe + .5 * fgur(x * .03, z * .03, 0, 1) * np.clip(yk_(x, z) / 5, 0, 1) * (z < -20)
    h = h + 26 * (.35 + fgur(x * .0035, z * .0035, 0, 4)) * yumusak((s - 170) / 260); h = h - 26 * yumusak((z - 620 + .12 * x) / 240); h = h + 260 * yumusak((s - 2300) / 1300) * (.45 + .6 * fgur(x * .001, z * .001, 0, 8)) * (z < 2600); return h
z1 = sf(zemin); BAS = (-46, z1(-46, 12), 12, -1.62); renk = akrenk(yk_, .3, .45, tas='#bfae8e', kumr='#d8cba8', dokut=CIMTON, yol_='#cbbb98', ot=('#7d8a48', '#b0a265'), uz=('#7f8d5a', 240, 300)); ARAZI = dict(cx=0, cz=-18, yari=112, R=4200, n=330, mal='cim', isik=110)
ISIK = {'carsi': (4096, 30), 'sokak': (4096, 26), 'cami': (3584, 32), 'tepe': (3072, 34)}
LAMBA = [(KX + d, 5.2, KZ + e, 150, (1, .88, .7), .4) for d in (-6.5, -1, 4.2) for e in (0,)] + [(KX + 8.0, 3.6, KZ, 60, (1, .85, .62), .3), (DG[1][0], z1(*DG[1][:2]) + 4.0, DG[1][1], 55, (1, .9, .74), .3)] + [(x, 2.6, z, 30, (1, .8, .55), .2) for x, z in ((-13, 3.6), (4, 11.8))]
def begonvil(B, P, w=1.0, n=150, r=None, tohum=0):
    """Duvara tırmanan begonvil: gövde, yaprak ve pembe çiçek kümeleri"""
    r = random.Random(tohum); B.tube('eski-ahsap', P, .045, 6); L = np.array(P, float)
    for i in range(n):
        t = (r.random() ** .6) * (len(L) - 1); k = min(int(t), len(L) - 2); c = L[k] + (L[k + 1] - L[k]) * (t - k); g = w * (.25 + .75 * t / (len(L) - 1)); p = c + V(r.gauss(0, g * .5), r.gauss(0, .3), abs(r.gauss(0, .16)) + .03); s = r.uniform(.07, .14); a = V(r.uniform(-1, 1), r.uniform(-.4, .9), r.uniform(.3, 1)); a /= np.linalg.norm(a); u = np.cross(a, V(0, 1, .1)); u /= np.linalg.norm(u); v = np.cross(a, u)
        B.face(YP if i % 4 == 0 else BG[i % 3], [p + u * s, p + v * s, p - u * s, p - v * s], [(0, 0), (.1, 0), (.1, .1), (0, .1)], toward=p + a * 9)
def masa(B, x, z, y, yaw=0, rk=0, m=2):
    """Kafe masası ve sandalyeler"""
    B.push(yercer(x, z, yaw, y)); m_ = RK[rk % 8]; B.box(m_, (0, .73, 0), (.74, .04, .74)); [B.box(m_, (a * .31, .36, b * .31), (.045, .72, .045)) for a in (-1, 1) for b in (-1, 1)]; B.lathe('beyaz', [(0, 0), (.045, 0), (.04, .1), (.03, .1), (0, .02)], (.12, .75, .1), 9); B.lathe('cam', [(.05, 0), (.04, .16), (.03, .16)], (-.14, .75, -.08), 9)
    for i in range(m): B.push(ry(i * 2 * pi / m) @ tr(0, 0, .72)); B.box('ahsap', (0, .44, 0), (.4, .04, .4)); [B.box(m_, (a * .17, .22, b * .17), (.035, .44, .035)) for a in (-1, 1) for b in (-1, 1)]; [B.box(m_, (0, q, .19), (.4, .06, .03)) for q in (.62, .82)]; [B.box(m_, (a * .18, .66, .19), (.035, .46, .035)) for a in (-1, 1)]; B.pop()
    B.pop()
def tasev(B, x, z, yaw, w, d, y, tohum=0, cumba=None, tur=0, kat=2):
    """Alaçatı taş evi: taş söveli, renkli panjurlu; kiminde ahşap cumba, kiminde sıvalı cephe. tur 1: altı dükkân"""
    r = random.Random(tohum); m = SV if tohum % 5 == 3 else T1[tohum % 4]; rk = RK[(tohum * 3) % 8]; B.push(yercer(x, z, yaw, y)); a, b = w / 2, d / 2; K0, K1 = 3.5, 3.2; H = K0 + (kat - 1) * K1; sv = T1[2] if m is SV else MM; n = 3 if w > 7 else 2
    for i, (p, q) in enumerate((((-a, b), (a, b)), ((a, b), (a, -b)), ((a, -b), (-a, -b)), ((-a, -b), (-a, b)))):
        M, L = cerceve(p, q); B.push(M); O = []
        if i == 0:
            X = [L * (j + .5) / n for j in range(n)]; kp = X[tohum % n]
            O = [dict(x0=c - .62, x1=c + .62, y0=.02, y1=2.35, b='kemer' if tohum % 2 else 'duz') if c == kp else dict(x0=c - (.75 if tur else .46), x1=c + (.75 if tur else .46), y0=.5 if tur else .95, y1=2.35, b='kemer' if tur and tohum % 2 else 'duz') for c in X]
            if kat > 1: O += [dict(x0=c - .46, x1=c + .46, y0=K0 + (.05 if cumba and abs(c - L / 2) < .9 else .75), y1=K0 + 2.35) for c in X]
        else: O = [dict(x0=c - .42, x1=c + .42, y0=K0 * k + (.95 if not k else .75), y1=K0 * k + 2.3) for k in range(kat) for c in ([L * .3, L * .72] if i != 2 else [L * .5])]
        duvar(B, m, L, -1.2, H, O, adim=9)
        for o in O:
            ek = o['y0'] < .1 and i == 0; W = o['x1'] - o['x0']; h = o['y1'] - o['y0']; c = (o['x0'] + o['x1']) / 2
            if ek: kapi(B, o, d=.3, sove=sv, w=.2, kanat=rk); B.box(sv, (c, .06, .3), (W + .6, .14, .6))
            else:
                pencere(B, o, d=.22, sove=sv, kasa=rk, w=.14, ic='isik-sari' if tur and i == 0 and o['y0'] < 1 and tohum % 3 == 0 else 'koyu')
                if not (tur and i == 0 and o['y0'] < 1): [(B.box(rk, (c + s * (W * .76 + .1), o['y0'] + h / 2, .07), (W * .48, h, .04), (0, s * -.1, 0)), [B.box(rk, (c + s * (W * .76 + .1), o['y0'] + h * (j + .5) / 9, .095), (W * .4, .05, .02), (0, s * -.1, 0)) for j in range(9)]) for s in (-1, 1)]
        if i < 2 or i == 3: B.box(sv, (L / 2, K0 + .12, .05), (L + .1, .16, .12)); B.box(sv, (L / 2, H - .1, .1), (L + .2, .22, .24))
        [B.box(sv, (q, -.6 + .42 * j + .21, .02), (.5 if j % 2 else .32, .39, .07)) for q in ((.17, L - .17) if i == 0 else ()) for j in range(int((H + .4) / .42))]; B.pop()
    if cumba and kat > 1:
        cw, cd = 2.3, .95; y0 = K0 + .1; yh = 2.75; B.push(tr(0, y0, b)); [B.box(rk, (s * cw * .4, -.35, .4), (.1, .1, 1.05), (-.72, 0, 0)) for s in (-1, 1)]; B.box(rk, (0, .06, cd / 2), (cw + .1, .16, cd + .06)); B.box(rk, (0, yh - .06, cd / 2), (cw + .2, .16, cd + .12))
        for (p, q) in (((-cw / 2, cd), (cw / 2, cd)), ((cw / 2, cd), (cw / 2, 0)), ((-cw / 2, 0), (-cw / 2, cd))): M, L = cerceve(p, q); B.push(M); k = 3 if L > 1.2 else 1; O = [dict(x0=L * (j + .5) / k - L / k * .38, x1=L * (j + .5) / k + L / k * .38, y0=.95, y1=2.45) for j in range(k)]; duvar(B, rk, L, 0, yh, O, adim=9); [pencere(B, o, d=.08, sove=RK[5], kasa=RK[5], w=.05) for o in O]; [B.box(RK[5], (o['x0'] + (o['x1'] - o['x0']) / 2, .5, .015), (o['x1'] - o['x0'], .55, .03)) for o in O]; B.pop()
        e = 1.2; B.face('kiremit', [(-cw / 2 - .15, yh + .45, 0), (cw / 2 + .15, yh + .45, 0), (cw / 2 + .15, yh, cd + .2), (-cw / 2 - .15, yh, cd + .2)], [(0, 0), (cw, 0), (cw, -1.2), (0, -1.2)], toward=V(0, 99, 5)); [B.face(rk, [(s * (cw / 2 + .1), yh, 0), (s * (cw / 2 + .1), yh, cd + .15), (s * (cw / 2 + .1), yh + .43, 0)], toward=V(s * 99, yh, 0)) for s in (-1, 1)]; B.pop()
    kirma(B, -a, a, -b, b, H, 1.5, .3, alt=sv); B.box(m, (a * .5, H + 1.2, -b * .3), (.6, 1.5, .6)); B.box('kiremit', (a * .5, H + 2.0, -b * .3), (.75, .1, .75))
    if tur: B.push(tr(0, 2.86, b)); q = boya(('#d8d2c2', '#5e8a9a', '#c9a24e', '#a5563f')[tohum % 4], 'bez'); B.face(q, [(-a + .4, .42, .06), (a - .4, .42, .06), (a - .4, 0, 1.35), (-a + .4, 0, 1.35)], toward=V(0, 99, 9)); B.face(q, [(-a + .4, .41, .06), (a - .4, .41, .06), (a - .4, -.01, 1.35), (-a + .4, -.01, 1.35)], toward=V(0, -99, 0)); B.face(q, [(-a + .4, 0, 1.35), (a - .4, 0, 1.35), (a - .4, -.2, 1.36), (-a + .4, -.2, 1.36)], toward=V(0, 0, 99)); [B.tube('demir', [(s * (a - .45), -.1, .04), (s * (a - .45), .0, 1.33)], .018, 5) for s in (-1, 1)]; B.pop() if not cumba or 1 else None
    if tohum % 3 == 1: begonvil(B, [(-a + .25, .0, b + .08), (-a + .3, 2.2, b + .1), (-a + .5, 3.4, b + .12), (-a + 1.7, 4.0, b + .16)], .8, 170, tohum=tohum)
    [B.lathe('seramik', [(.1, 0), (.18, .1), (.2, .34), (.17, .34), (.15, .28), (0, .28)], (s, 0, b + .35), 12) or [B.lathe(YP if j % 2 else BG[(tohum + j) % 3], [(0, -.1), (.1, -.04), (.12, .05), (.06, .13), (0, .15)], (s + .1 * cos(j * 2.1), .42 + .07 * j, b + .35 + .1 * sin(j * 2.1)), 7) for j in range(5)] for s in ((-a + 1.0,) if tohum % 2 else (a - .5, -a + .9))]; B.pop()
EV = []; SER = []
def bos(x, z, R): return all(math.hypot(x - a, z - b) > R + c for a, b, c in EV) and not (18 < x < 58 and -24 < z < 14.5)
def diz(B, P, w, tohum, kisim=(0, 1), yan=(-1, 1), pay=.35, tur=0, kat=2):
    """Yol boyunca bitişik ev sıraları"""
    r = random.Random(tohum); D = np.diff(P, axis=0); L = np.r_[0, np.cumsum(np.hypot(*D.T))]; n = 0
    for s in yan:
        t = L[-1] * kisim[0] + 1
        while t < L[-1] * kisim[1] - 3:
            g = r.uniform(5.8, 8.8); c = t + g / 2; i = min(int(np.searchsorted(L, c)) - 1, len(D) - 1); q = P[i] + D[i] * (c - L[i]) / (L[i + 1] - L[i]); u = D[i] / np.hypot(*D[i]); nn = np.array([-u[1], u[0]]) * s; d = r.uniform(7, 8.6); m = q + nn * (w / 2 + d / 2 + pay * .5); yaw = math.atan2(-nn[0], -nn[1])
            kose = [m + u * a * g / 2 + nn * b * d / 2 for a in (-1, 0, 1) for b in (-1, 0, 1)]
            if all(float(yk_(np.array(k[0]), np.array(k[1]))) > .05 for k in kose) and bos(m[0], m[1], g * .47): EV.append((m[0], m[1], g * .5)); y = min(z1(*k) for k in kose[::2]); ys = z1(*(m - nn * d / 2)); n += 1; tasev(B, m[0], m[1], yaw, g - .06, d, ys, tohum * 31 + n * 7 + int(t), cumba=(n * 7 + tohum) % 3 == 0, tur=tur and (n + tohum) % 4 != 0, kat=1 if r.random() < .12 and not tur else kat); t += g
            else: t += 1.2
def carsi():
    B = Builder(); yolser(B, z1, EG[0][0], 5.7, 'arnavut', .05); yolser(B, z1, EG[2][0], 4.5, 'arnavut', .042); yatay(B, 'doseme', MEY, z1(27, 0) + .06); diz(B, EG[0][0], 5.0, 1, (0, 1), tur=1); r = random.Random(4)
    P = EG[0][0]; L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    for i, t in enumerate(np.arange(7, L[-1] - 6, 5.2)):   # sokağın iki kenarında masalar
        k = int(np.searchsorted(L, t)) - 1; u = P[k + 1] - P[k]; u = u / np.hypot(*u); nn = np.array([-u[1], u[0]]) * (-1) ** i; q = P[k] + nn * 1.95; float(min(yakinlik(EG[j][0], np.array(q[0]), np.array(q[1]))[0] for j in (1, 2))) > 3.2 and masa(B, q[0], q[1], z1(*q) + .07, math.atan2(u[0], u[1]), i, 2)
    # lambalı ipler: sokağın üstünde
    for i, t in enumerate(np.arange(9, L[-1] - 3, 9)): k = int(np.searchsorted(L, t)) - 1; u = P[k + 1] - P[k]; u = u / np.hypot(*u); nn = np.array([-u[1], u[0]]); Q = [(P[k][0] + nn[0] * s * 3.1, z1(*P[k]) + 4.3 - .5 * (1 - s * s), P[k][1] + nn[1] * s * 3.1) for s in np.linspace(-1, 1, 9)]; B.tube('demir', Q, .012, 4); [B.lathe('isik-sari', [(0, -.13), (.05, -.08), (.03, 0), (0, 0)], q, 7) for q in Q[1:-1]]
    # meydan: çınar altı kahve, ot pazarı tezgâhları, kuyu
    y = z1(27, 0) + .06; [masa(B, x, z, y, .3 * i, i + 2, 4) for i, (x, z) in enumerate(((23.5, 9.5), (27.5, 10.4), (31.5, 9.6), (24.8, 6.6)))]
    for i in range(4):
        x, z = 23.0 + 3.1 * i, -17.6; B.push(yercer(x, z, 0, y)); B.box('ahsap', (0, .78, 0), (2.5, .06, 1.1)); [B.box('ahsap', (a * 1.15, 1.15, b * .5), (.07, 2.3, .07)) for a in (-1, 1) for b in (-1, 1)]; q = boya(('#e8dcc0', '#6f9a7a', '#d3965a', '#7ea3b8')[i], 'bez'); [B.face(q, [(-1.4, 2.6, 0), (1.4, 2.6, 0), (1.4, 2.25, s * .85), (-1.4, 2.25, s * .85)], toward=V(0, t * 99, 0)) for s in (-1, 1) for t in (-1, 1)]
        for j in range(12): a, b = -1.05 + .42 * (j % 6), -.28 + .55 * (j // 6); B.lathe('eski-ahsap', [(.13, 0), (.18, .16), (.16, .16), (0, .06)], (a, .81, b), 10); [B.lathe(boya(('#4f7a35', '#7d9a3a', '#b9402f', '#d8a52e', '#6a4a86', '#8fae52')[(i + j) % 6], 'yaprak' if (i + j) % 2 else 'siva'), [(0, -.05), (.06, 0), (0, .06)], (a + .07 * cos(k * 1.6), .96 + .02 * (k % 2), b + .07 * sin(k * 1.6)), 7) for k in range(5)]
        B.pop()
    B.lathe('kirectasi', [(.95, 0), (.95, .8), (1.05, .82), (1.05, .95), (.7, .95), (.7, .1), (0, .1)], (23, y, -8.5), 20); [B.box('demir', (23 + s * .9, y + 1.6, -8.5), (.06, 1.4, .06)) for s in (-1, 1)]; B.box('demir', (23, y + 2.28, -8.5), (1.9, .06, .06)); B.lathe('demir', [(.16, -.04), (.16, .04), (0, .04)], (23, y + 2.05, -8.5), 12, (pi / 2, 0, 0)); B.tube('eski-ahsap', [(23, y + 2.0, -8.5), (23, y + 1.0, -8.5)], .015, 5)
    levha(B, -44.6, 8.4, .5, z1(-44.6, 8.4), 'KEMALPAŞA CADDESİ|çarşı'); levha(B, 22.2, -13.2, .5, y, 'PAZAR YERİ|ot pazarı'); levha(B, -7.4, 3.4, .4 - pi / 2 + 1.2, z1(-7.4, 3.4), 'YEL DEĞİRMENLERİ|tepeye yol'); return B
def sokak():
    B = Builder(); yolser(B, z1, EG[1][0], 4.7, 'arnavut', .046); diz(B, EG[1][0], 4.0, 2, (.03, .5)); diz(B, EG[2][0], 3.8, 3, (.03, .97)); diz(B, egri([(-60, 30), (-46, 27), (-42, 40)]), 3, 5, yan=(1,), pay=0) if False else None
    [yolser(B, z1, EG[i][0], 3.0, 'doseme', .05) for i in (3, 4)]
    for i, (a, b) in enumerate(((-27.4, 34.4), (17.6, 27.0), (-8.0, -30.6))): begonvil(B, [(a, z1(a, b), b), (a + .1, z1(a, b) + 1.6, b), (a + .6, z1(a, b) + 2.4, b + .3)], .7, 90, tohum=i + 40)
    return B
def cami():
    """Pazaryeri Camii: üç nefli moloz taş bazilika; doğuda perdeyle ayrılan ikonostasis"""
    B = Builder(); y = z1(27, 0) + .06; w, d, h, t = KW, KD, 7.2, .8; ym = -pi / 2; Pn = [(2.6 + 4.0 * i, 1.0, 3.2, 1.9, 'kemer') for i in range(5)]
    bina(B, KX, KZ, ym, w, d, h, y, {'s': [(w / 2, 1.7, .02, 2.6, 'kemer'), (2.7, 1.0, .02, 2.2, 'kemer'), (w - 2.7, 1.0, .02, 2.2, 'kemer')] + [(w / 2 + s * 1.7, .8, 4.6, 1.2, 'kemer') for s in (-1, 1)], 'e': Pn, 'w': Pn}, t, T2, SV, 'hali', 6.9, 2.9, T1[2], 1, boya('#d9e2e6', 'ahsap'), T1[0]); B.push(yercer(KX, KZ, ym, y)); X, Z = w / 2 - t, d / 2 - t
    [B.box(T1[2], (0, q, 0), (w + e, .26, d + e)) if False else [B.box(T1[2], c, s) for c, s in (((0, q, d / 2 + .06), (w + .3, .24, .22)), ((0, q, -d / 2 - .06), (w + .3, .24, .22)), ((w / 2 + .06, q, 0), (.22, .24, d + .3)), ((-w / 2 - .06, q, 0), (.22, .24, d + .3)))] for q, e in ((7.05, .3),)]
    [B.box(T1[2], (a * (w / 2 - .3), 3.2, b * (d / 2 - .3)), (.75, 7.6, .75)) for a in (-1, 1) for b in (-1, 1)]; B.lathe(T2, [(2.7, -1), (2.7, 5.6), (2.9, 5.7), (2.9, 5.9), (0, 7.0)], (0, 0, -d / 2 + .4), 24)
    n = 5; s = (2 * Z - 4.2) / n   # nefleri ayıran sütunlar ve kemerler
    for a in (-2.9, 2.9):
        B.push(tr(a, 0, Z) @ ry(pi / 2)); [kemer(B, SV, i * s + .22, (i + 1) * s - .22, 0, 3.6, .5, 0, 'kemer', .16, ayak=False) for i in range(n)]; [B.box(SV, (i * s, 5.4, 0), (.44, 3.0, .5)) for i in range(n + 1)]; B.box(SV, (n * s / 2, 5.95, 0), (n * s, 1.9, .5)); B.pop()
        for i in range(n + 1): zz = Z - i * s; i and sutun(B, boya('#b9c4c0', 'mermer'), a, zz, .02, 3.92, .23, 'korint') ; [B.box('altin', (a, 5.75, zz + q * .22), (.52, .06, .06)) for q in (-1, 1)]
    for i in range(3): B.push(tr(0, 0, Z - 3.0 - 5.0 * i)); kandillik(B, 0, 0, 3.6, .9, 10, 3.2); B.pop()
    # ikonostasis: üç kapılı, oymalı yüksek ahşap perde
    zi = -Z + 4.0; KA = boya('#5b3a26', 'ahsap'); YA = boya('#b88a3c', 'altin'); B.push(tr(0, 0, zi)); O = [dict(x0=X - .75, x1=X + .75, y0=.02, y1=2.3, b='kemer'), dict(x0=X - 4.6, x1=X - 3.6, y0=.02, y1=2.1, b='kemer'), dict(x0=X + 3.6, x1=X + 4.6, y0=.02, y1=2.1, b='kemer')]; H = 5.4; B.push(tr(-X, 0, 0)); duvar(B, KA, 2 * X, 0, H, O, adim=9); [(soge(B, KA, o, .24), soveler(B, YA, o, .12, .05, alt=False)) for o in O]; B.pop(); B.push(ry(pi) @ tr(-X, 0, .24)); duvar(B, KA, 2 * X, 0, H, [dict(o, x0=2 * X - o['x1'], x1=2 * X - o['x0']) for o in O], adim=9); B.pop(); B.box(KA, (0, H + .05, -.12), (2 * X, .2, .5))
    for q, e in ((.78, .1), (3.45, .14), (4.95, .16)): B.box(YA, (0, q + (0 if q > 1 else -.0), .03) if q > 1 else (0, 5.32, .04), (2 * X, .12, e))
    def ikon(cx, y0, gw, gh, k):
        R_ = [boya(h, 'siva') for h in ('#7a2f2a', '#2f4f7a', '#3f6a4a', '#8a6a2f', '#5a3a6a', '#a8553a')]; B.box(YA, (cx, y0 + gh / 2, .05), (gw, gh, .05)); B.box(boya('#d6ae58', 'siva'), (cx, y0 + gh / 2, .078), (gw * .84, gh * .88, .012)); g = gh * .88; b0 = y0 + gh * .06; B.box(R_[k % 6], (cx, b0 + g * .3, .09), (gw * .42, g * .6, .016)); B.box(R_[(k + 2) % 6], (cx + gw * .09, b0 + g * .27, .1), (gw * .16, g * .54, .012)); B.lathe(boya('#f0d48a', 'siva'), [(g * .16, 0), (g * .16, .012), (0, .012)], (cx, b0 + g * .74, .084), 18, (pi / 2, 0, 0)); B.lathe(boya('#c49a78', 'siva'), [(g * .09, 0), (g * .085, .014), (0, .018)], (cx, b0 + g * .72, .097), 14, (pi / 2, 0, 0)); B.lathe(boya('#4a3526', 'siva'), [(g * .1, 0), (g * .1, .008), (0, .008)], (cx, b0 + g * .765, .093), 14, (pi / 2, 0, 0))
    [ikon(c, .8, 1.0, 2.2, i) for i, c in enumerate((-5.6, -2.7, -1.6, 1.6, 2.7, 5.6))]; [ikon(-X + 2 * X * (i + .5) / 14, 3.6, .74, 1.25, i + 1) for i in range(14)]; [B.lathe(YA, [(.05, 0), (.04, .5), (.07, .55), (.05, 2.6), (.09, 2.7)], (c, .75, .1), 9) for c in (-3.25, -2.15, -1.05, 1.05, 2.15, 3.25)]
    [B.box(boya('#7d8f86', 'bez'), (s * (X - .55), 2.3, 1.1 + 0 * i), (1.0, 4.4, .08)) for s in (-1, 1) for i in (0,)]; B.box('demir', (0, 4.5, 1.1), (2 * X, .05, .05)); [B.box(boya('#74867d', 'bez'), (s * (X - .55) + (j - 2) * .2, 2.3, 1.14), (.09, 4.4, .06)) for s in (-1, 1) for j in range(5)]; B.pop()
    # mihrap güney duvarında, minber ve kürsü
    B.push(tr(X - .02, 0, 1.4) @ ry(-pi / 2)); o = dict(x0=-.55, x1=.55, y0=.02, y1=2.1, b='kemer'); B.box(MM, (0, 1.65, .06), (2.1, 3.3, .14)); soveler(B, boya('#2f6f7a', 'cini'), o, .2, .16, alt=False); B.face(boya('#3f7f86', 'cini'), [(-.55, .02, .14), (.55, .02, .14)] + [(x, ust(o, x), .14) for x in kenar(o)[::-1]], toward=V(0, 1, 99)); B.box(MM, (0, 3.42, .1), (2.4, .2, .3)); B.pop()
    B.push(tr(X - .55, 0, -1.6)); merdiven(B, 'ahsap', -.45, .45, 3.0 - 1.2, -.2, .02, 1.7); B.box('ahsap', (0, 1.0, -.7), (.9, 2.0, 1.0)); [B.box('ahsap', (a * .42, 2.9, -.7 + b * .45), (.07, 1.9, .07)) for a in (-1, 1) for b in (-1, 1)]; B.lathe('ahsap', [(.72, 3.85), (.5, 4.2), (0, 5.2)], (0, 0, -.7), 4, (0, pi / 4, 0)); B.pop()
    B.pop()
    # minare (kapısı dışarıda), çakıl mozaik avlu, avlu duvarı
    minare(B, T1[1], KX - 5.5, KZ + KW / 2 + 1.9, y, 17.5, .95, 2.6, 4.6, kus=T1[2]); avx = KX - KD / 2; yatay(B, boya('#cfc8b8', 'cakil'), [(35.4, -16), (avx, -16), (avx, 3.5), (35.4, 3.5)], y + .015) if False else None
    ca = [boya('#e6e0d2', 'cakil'), boya('#4b4a48', 'cakil')]; x0, x1, zz0, zz1 = 32.4, avx, KZ - 6, KZ + 6; yatay(B, ca[0], [(x0, zz0), (x1, zz0), (x1, zz1), (x0, zz1)], y + .012); N = 28
    for R0, R1, m in ((1.7, 1.5, 1), (1.15, 1.0, 1), (.45, 0, 1)): [B.face(ca[m], [((x0 + x1) / 2 + R_ * cos(q * 2 * pi / N), y + .02, KZ + R_ * sin(q * 2 * pi / N)) for R_, q in ((R0, i), (R0, i + 1), (R1, i + 1), (R1, i))][:4 if R1 else 3], toward=V((x0 + x1) / 2, 99, KZ)) for i in range(N)]
    [yatay(B, ca[1], [(a, b), (a + .2, b), (a + .2, c), (a, c)], y + .02) for a, b, c in ((x0 + .2, zz0 + .2, zz1 - .2), (x1 - .4, zz0 + .2, zz1 - .2))]; [yatay(B, ca[1], [(x0 + .2, b), (x1 - .2, b), (x1 - .2, b + .2), (x0 + .2, b + .2)], y + .021) for b in (zz0 + .2, zz1 - .4)]
    for i in range(8): a = i * pi / 4; c, s_ = cos(a), sin(a); P = [(1.75, -.16), (2.35, 0), (1.75, .16)]; B.face(ca[1], [((x0 + x1) / 2 + p * c - q * s_, y + .022, KZ + p * s_ + q * c) for p, q in P], toward=V((x0 + x1) / 2, 99, KZ))
    levha(B, 33.4, KZ + 7.4, -pi / 2 + .7, y, 'PAZARYERİ CAMİİ|1874'); return B
def degirmen(B, x, z, yaw, ic=False):
    """Taş gövdeli, konik damlı, yelkenli değirmen; ic: kapısı açık, taşları içinde"""
    y = z1(x, z); B.push(yercer(x, z, yaw, y)); R, H, t = 3.3, 7.2, .75; n = 32; kp = 2   # kapı yerel +z
    P = lambda r_, i: (r_ * math.sin(i * 2 * pi / n), r_ * cos(i * 2 * pi / n)); yat = [-1.6, 0, 2.0, 3.4, H]; q0 = 2 * pi * R / n
    for i in range(n):
        for a, b in zip(yat, yat[1:]):
            k = i in (n - 2, n - 1, 0, 1) and ((a, b) == (0, 2.0)); pn = i in (8, 24, 15) and (a, b) == (3.4, H) and False
            if k and ic: continue
            f = lambda yy: 1 - .012 * max(yy, 0)
            for r_, m, s in ((R, T2, 1), (R - t, SV, -1)):
                if s < 0 and not ic: continue
                p, q = P(r_, i), P(r_, i + 1); B.face(m, [(p[0] * f(a), a, p[1] * f(a)), (q[0] * f(a), a, q[1] * f(a)), (q[0] * f(b), b, q[1] * f(b)), (p[0] * f(b), b, p[1] * f(b))], [(i * q0, a), (i * q0 + q0, a), (i * q0 + q0, b), (i * q0, b)], toward=V(p[0] * 99, a, p[1] * 99) if s > 0 else V(0, a, 0), smooth=True)
    if ic:   # kapı pervazı: iki yan, üst; içeride döşeme, asma kat, taşlar
        for i in (n - 2, 2): p, q = P(R, i), P(R - t, i); B.face(T1[2], [(p[0], 0, p[1]), (q[0], 0, q[1]), (q[0] * .976, 2.0, q[1] * .976), (p[0] * .976, 2.0, p[1] * .976)], toward=V(0, 1, 3))
        for i in (n - 2, n - 1, 0, 1): p, q, r_, s = P(R * .976, i), P(R * .976, i + 1), P((R - t) * .976, i + 1), P((R - t) * .976, i); B.face(T1[2], [(p[0], 2.0, p[1]), (q[0], 2.0, q[1]), (r_[0], 2.0, r_[1]), (s[0], 2.0, s[1])], toward=V(0, -9, 3)); B.face('tas', [(p[0] / .976, .02, p[1] / .976), (q[0] / .976, .02, q[1] / .976), (r_[0] / .976, .02, r_[1] / .976), (s[0] / .976, .02, s[1] / .976)], toward=V(0, 99, 0))
        B.lathe('parke', [(R - t + .02, .02), (0, .02)], (0, 0, 0), n); B.lathe(boya('#b9ae98', 'tas'), [(1.05, .0), (1.05, .62), (.95, .66), (.95, .9), (.12, .9), (.12, .66)], (0, 0, -.5), 28); B.lathe(boya('#a59a84', 'tas'), [(.93, .92), (.93, 1.2), (.16, 1.22), (.16, .92)], (0, 0, -.5), 28); B.lathe('eski-ahsap', [(.09, 1.0), (.09, 6.0)], (0, 0, -.5), 10); B.box('eski-ahsap', (0, 1.95, -.5), (.6, .5, .6)); B.lathe('eski-ahsap', [(.2, 1.35), (.42, 1.95), (.38, 1.95), (.15, 1.35)], (0, 0, -.5), 4, (0, pi / 4, 0)); [B.box('eski-ahsap', (0, 5.2, q), (2 * math.sqrt(max(.1, 2.4 ** 2 - q * q)), .2, .2)) for q in (-1.6, .6, 1.6)]
        [B.lathe('eski-ahsap', [(1.15, 5.55), (1.15, 5.75), (.95, 5.75), (.95, 5.55), (1.15, 5.55)], (0, 0, -.5), 24)]; [B.box('eski-ahsap', (0, 5.65, -.5), (2.1, .1, .12), (0, q, 0)) for q in (0, pi / 2)]; [B.cyl('eski-ahsap', (1.05 * cos(q), 5.45, -.5 + 1.05 * sin(q)), .035, .3, 6) for q in np.arange(0, 2 * pi, pi / 8)]
        [B.lathe('bez', [(.2, 0), (.27, .12), (.26, .5), (.14, .62), (.17, .7), (0, .68)], (a, .02, b), 12) for a, b in ((-1.7, -.9), (-1.55, -.2), (-1.85, -1.5 + .1))]; B.lathe('eski-ahsap', [(.3, 0), (.34, .5), (.3, .5), (0, .1)], (1.6, .02, .1), 12)
    else: B.box(RK[4], (0, 1.0, R - .02), (1.15, 2.05, .12)); B.box(T1[2], (0, 2.16, R), (1.6, .26, .24)); [B.box(T1[2], (s * .7, 1.0, R - .03), (.2, 2.1, .2)) for s in (-1, 1)]
    B.lathe(T1[2], [(R * .93, H - .05), (R * .98, H), (R * .98, H + .18), (R * .8, H + .18)], (0, 0, 0), n); B.lathe('eski-ahsap', [(R * 1.06, H + .12), (R * 1.06, H + .2), (R * .5, H + 1.75), (.1, H + 3.1), (0, H + 3.15)], (0, 0, 0), 24); B.lathe('eski-ahsap', [(R * 1.05, H + .13), (0, H + .15)], (0, 0, 0), 24)
    # rüzgâr çarkı: on iki kol, üçgen yelkenler; gövdenin arkasında (-z)
    B.push(tr(0, H + 1.0, 0) @ rx(-.0)); B.cyl('eski-ahsap', (0, 0, -2.6), .14, 3.8, 10, (pi / 2, 0, 0)); zz = -4.3; B.push(tr(0, 0, zz)); RR = 4.4; A = [i * pi / 6 + .12 for i in range(12)]; [B.tube('eski-ahsap', [(0, 0, 0), (RR * cos(a), RR * sin(a), 0)], .045, 6) for a in A]; [B.tube('demir', [(RR * cos(a), RR * sin(a), 0), (RR * cos(b), RR * sin(b), 0)], .014, 4) for a, b in zip(A, A[1:] + A[:1])]; [B.tube('demir', [(RR * cos(a), RR * sin(a), 0), (0, 0, -1.7)], .01, 4) for a in A[::2]]; B.tube('eski-ahsap', [(0, 0, .2), (0, 0, -1.75)], .06, 7)
    for i, a in enumerate(A):
        if i % 2: continue
        b = a + pi / 6 * .8; Q = [(.6 * cos(a), .6 * sin(a), .02), (RR * .97 * cos(a), RR * .97 * sin(a), .02), (RR * .86 * cos(b), RR * .86 * sin(b), -.28)]; [B.face(boya('#efe9dc', 'bez'), Q, toward=V(0, 0, s * 99)) for s in (-1, 1)]
    B.pop(); B.pop(); B.pop()
def tepe():
    B = Builder(); [degirmen(B, x, z, w, i == 1) for i, (x, z, w) in enumerate(DG)]; [bank(B, x, z, w, z1(x, z)) for x, z, w in ((10.5, -77.4, 0), (-4, -76.6, .2), (23, -77.6, -.2))]; levha(B, 7.6, -82.0, .1, z1(7.6, -82.0), 'YEL DEĞİRMENLERİ|1850’ler')
    P = [(-20, -78), (-12, -71), (-3, -69.8)], [(9.5, -69.6), (20, -70), (33, -73)]
    for L in P:
        for a, b in zip(L, L[1:]): parapet(B, a, b, z1(*a), z1(*b), .45, 1.0, T2)
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > 1.5 and all(math.hypot(a - c[0], b - c[1]) > 5 for c in DG) else None)(q.uniform(-20, 40), q.uniform(-94, -72)), 26, 6, T1, .4); return B
def uzak():
    U = Builder(); r = random.Random(6); K = []
    for i in range(5000):
        if len(K) > 420: break
        a = r.uniform(0, 2 * pi); R_ = 62 + abs(r.gauss(0, 120)); x, z = R_ * cos(a) * 1.25, R_ * sin(a) + 24; y = z1(x, z)
        if z < -34 and abs(x) < 95 or (-62 < x < 64 and -30 < z < 60) or z > 560 or any(abs(x - p) < 12 and abs(z - q) < 11 for p, q in K): continue
        K.append((x, z)); evuzak(U, x, z, r.choice((0, pi / 2)) + r.uniform(-.2, .2), r.uniform(8, 13), r.uniform(7, 10), r.choice((1, 2, 2)), 3.0, y, r.choice(T1), r.choice(T1 + [SV]), i)
    [(U.lathe('gri', [(1.6, 0), (.9, 62), (0, 62.5)], (x, z1(x, z), z), 8), [U.box('beyaz', (x + 14 * cos(q), z1(x, z) + 62 + 14 * sin(q), z + 1.6), (28, 1.0, .3), (0, 0, q)) for q in (k, k + 2.09, k + 4.19)]) for k, (x, z) in enumerate(((-420, -560), (-240, -640), (-60, -700), (150, -690), (330, -620)))]; suduzlem(U, -7.0); return U
def model():
    EV.clear(); return {'carsi': carsi(), 'sokak': sokak(), 'cami': cami(), 'tepe': tepe(), 'uzak-kent': uzak()}
def serp(r):
    L = []; model.__name__
    for _ in range(4200):
        x, z = r.uniform(-60, 62), r.uniform(-100, 58); (float(yk_(np.array(x), np.array(z))) > .5 and not (19 < x < 60 and -22 < z < 14) and (z < -30 or r.random() < .35) and all(math.hypot(x - c[0], z - c[1]) > 4 for c in DG) and all(math.hypot(x - a, z - b) > c * 1.45 for a, b, c in EV)) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    L.append((10, 28.6, 5.2, 8.5, 1.0)); L.append((14, 33.4, -17.4, 5, .95))
    for _ in range(400):
        x, z = r.uniform(-130, 140), r.uniform(-150, 130); (float(yk_(np.array(x), np.array(z))) > 3 and (abs(x) > 62 or z < -34 or z > 62) and not (-24 < x < 44 and -100 < z < -62)) and L.append((r.choice((14, 14, 11, 12, 10)), x, z, r.uniform(3.5, 6.5), .92))
    return L
DURAK = [('sokak', -38, z1(-38, 10.5), 10.5), ('cumba', -14, z1(-14, 10), 10), ('pazar', 26, z1(27, 0) + .06, -13), ('cakil', 34.4, z1(27, 0) + .06, KZ), ('ikon', KX + 2, z1(27, 0) + .08, KZ), ('manzara', 3.2, z1(3.2, -73), -73), ('degirmen', 3.4, z1(3.4, -84.5), -84.5), ('tas', 3.8, z1(3.5, -89.6) + .02, -89.7)]
