"""Cennet ve Cehennem obrukları (Mersin, Silifke – Korykos mağaraları): merdivenle inilen Cennet, mağara ağzındaki 5. yüzyıl kilisesi, mağaranın dibi; yanda içine inilemeyen Cehennem ve seyir terası.
Kaynak: docs/YENILEME-AKDENIZ.md. Gerçekte Cennet'in ağzı 250 × 110 m, derinliği 70 m, basamağı 452'dir; burada yaklaşık yarı ölçekte toplandı. Zeus tapınağının yeri ve kalan duvarları temsilîdir. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu'}; KA = boya('#b9ac96', 'kayalik'); TZ = boya('#a89a86', 'kayalik'); KM = boya('#8d8070', 'kayalik'); TS = boya('#cbbd9f', 'kesme'); TB = boya('#a99c84', 'tas'); T3 = boya('#c4b28d', 'moloz')
# yol: (x, z, kot) — kuzey ucundan zikzakla kiliseye, oradan mağaranın dibine
YL = [(-2, -72, 0), (-2, -62, -.6), (-10, -54, -4.6), (9, -45, -10), (-10, -34, -15.6), (9, -23, -21), (-6, -12, -26), (-9.5, 0, -28), (-9, 12, -28.6), (-9, 22, -29.4), (-6, 32, -32), (4, 42, -36), (0, 54, -40), (0, 60, -41)]
_p = egri([q[:2] for q in YL]); _L = np.r_[0, np.cumsum(np.hypot(*np.diff(_p, axis=0).T))]; _k = [float(yakinlik(_p, np.array(q[0]), np.array(q[1]))[1]) for q in YL]; _k[0], _k[-1] = 0, 1; yolkot = lambda t: np.interp(t, _k, [q[2] for q in YL]); YOL = [(YL and [(-2, -110), (-2, -72)], 3.2), ([(-2, -80), (14, -84), (38, -70), (52, -56)], 2.6), ([(-2, -88), (-22, -92), (-34, -82)], 2.4)]; EG, yk_ = yolag(YOL)
KL = (3.5, 14.2, -28.3)   # kilise: merkez ve taban kotu
BAS = (-2, 0, -92, pi); SINIR = [(-46, -100), (74, -100), (74, -38), (46, -38), (30, -62), (27, -40), (27, 10), (20, 24), (14, 40), (10, 66), (-10, 66), (-16, 40), (-22, 24), (-27, 10), (-27, -40), (-24, -66), (-46, -70)]
ISIK = {'duvar': (2560, 22), 'magara': (1536, 26), 'yapi': (2048, 28), 'kaya': (1536, 20)}; GUNES = ((.35, .8, -.45), 3.1, (1, .95, .85)); TAVAN = 300; ADIM = .3
LAMBA = [(-9, -24.5, 30, 260, (1, .72, .42), .3), (9, -28, 42, 300, (1, .66, .36), .3), (-6, -33, 52, 260, (1, .6, .3), .3), (3, -36.5, 63, 420, (1, .52, .22), .3), (-14, -25, 23, 160, (1, .85, .65), .3), (7.5, -24.6, 14.2, 90, (1, .86, .68), .3)]
C1 = [(-7, -66), (-17, -60), (-23, -48), (-25, -30), (-26, -10), (-26, 8), (-24, 22)]; C2 = [(3, -66), (13, -60), (21, -48), (25, -30), (26, -10), (27, 8), (25, 22)]; ZS = 21.0
PIT = C1 + C2[::-1]; CH = (60, -26); cr = lambda a: 15 + 2.4 * math.sin(2 * a + .6) + 1.2 * math.sin(3 * a + 2); CP = [(CH[0] + cr(a) * cos(a), CH[1] + 1.25 * cr(a) * math.sin(a)) for a in np.linspace(0, 2 * pi, 33)[:-1]]
yari_ = lambda z: np.interp(z, [ZS, 30, 44, 56, 68], [17.5, 16, 11.5, 9, 6]); yuk_ = lambda z: np.interp(z, [ZS, 30, 44, 56, 68], [17, 16.5, 13.5, 10, 7]); xo = lambda z: np.interp(z, [ZS, 34, 48, 68], [0, -1.5, 1.5, 0])
def plato(x, z): return .9 * fgur(x * .05, z * .05, 0, 4) + .35 * fgur(x * .2, z * .2, 0, 6) + 3.5 * yumusak((np.hypot(x - 15, z + 20) - 110) / 120) * fgur(x * .009, z * .009, 0, 2) - .055 * np.clip(z - 150, 0, 1400) + yumusak((-z - 350) / 1500) * 260 * (.6 + .6 * fgur(x * .002, z * .002, 0, 9))
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = plato(x, z); kp = yumusak((3 - yk_(x, z)) / 4); h = h * (1 - kp) + kp * 0.0
    d, t = yakinlik(_p, x, z); yy = yolkot(t); tab = np.interp(z, [-72, -62, -50, -30, -10, 4, 20, 34, 48, 62], [0, -1.4, -7.5, -17.5, -26, -28.4, -29.4, -33, -38.5, -41.3]) + 1.1 * fgur(x * .12, z * .12, 0, 3) + .5 * fgur(x * .4, z * .4, 0, 5) + 2.6 * yumusak((np.abs(x) - 12) / 12) * (z < 24)
    k = yumusak((d - 1.5) / 3.0); ic = yy * (1 - k) + tab * k; q = np.maximum(np.maximum(np.abs(x - KL[0]) - 9.6, np.abs(z - KL[1]) - 5.6), 0); kk = 1 - yumusak(q / 3); ic = np.where(d > 1.0, ic * (1 - kk) + (KL[2] - .05) * kk, ic)
    dp = cokuz(x, z, PIT); u = np.abs(x - xo(z)) - yari_(z) - .5; mg = np.where(z > ZS - 2, np.maximum(u, z - 69.6), 99); w = np.minimum(dp - 5.6, mg); wk = yumusak(w / 2.0); wk = np.where((np.abs(x + 2) < 5.5) & (z < -60), yumusak((np.abs(x + 2) - 4.2) / 1.3) * (dp > 0), wk); h2 = ic * (1 - wk) + h * wk; h = np.where(z < -71.5, h, h2)
    c = cokuz(x, z, CP); return np.where(c < 12, -52 * (1 - yumusak((c - 6.2) / 2.0)) + h * yumusak((c - 6.2) / 2.0), h)
z1 = sf(zemin); _pit = lambda x, z: np.minimum(cokuz(x, z, PIT), np.where(z > ZS, np.abs(x) - 20, 99))
def renk(x, z, y, ny):
    n = np.clip(.5 + .6 * fgur(x * .06, z * .06, 0, 1) + .3 * fgur(x * .5, z * .5, 0, 2), 0, 1); g = karis(linr('#7a7d4c'), linr('#a89d6e'), n); g = karis(g, linr('#b3a78f'), yumusak((n - .55) / .2) * .7); ic = yumusak((-y - 1) / 3); g = karis(g, karis(linr('#5b6a34'), linr('#84704e'), n), ic); g = karis(g, linr('#6d5a45'), yumusak((z - 18) / 8) * (y < -20)); d = yakinlik(_p, x, z)[0]; g = karis(g, linr('#a08d6d'), yumusak((1.9 - d) / .8) * .9); g = karis(g, linr('#bfae8c'), yumusak((.9 - yk_(x, z)) / .9) * .85 * (y > -2)); return karis(g, linr('#5f7346'), yumusak((np.hypot(x, z) - 150) / 250) * .7)
ARAZI = dict(cx=14, cz=-14, yari=88, R=2600, n=330, mal='cim', isik=110)
def duvarlar():
    B = Builder(); hz = lambda P: (lambda s: 2.0 + 34 * 1.0)
    def yuz(P, t):   # her noktada tabandan plato kotuna
        Q = np.array(egri(P)); L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; yar(B, KA, [tuple(q) for q in Q], -31.5, lambda s: 29.6 + .5 * float(gur(s * .11, t, 0, 3)), t, amp=1.5, egim=.10, ad=1.75, tepe=9, dip=1)
    yuz(C2[::-1], 3); yuz(C1, 5)
    # ağzın üstündeki yüz: kemerden dikdörtgene
    n, m = 40, 11; A = np.linspace(0, pi, n + 1); fl = lambda x: z1(x, ZS) - 1.0; G = np.empty((m + 1, n + 1, 3)); y0 = z1(0, ZS) - 1.2; W, H = float(yari_(ZS)), float(yuk_(ZS)); T_ = .7
    for i, a in enumerate(A):
        c, s = cos(a), math.sin(a); e = V(W * c, y0 + H * s ** .8, 0); k = min(29 / max(1e-6, abs(c)), (T_ - y0) / max(1e-6, s)); o = V(k * c, y0 + k * s, 0)
        for j in range(m + 1): u = j / m; p = e * (1 - u) + o * u; f = 1.3 * float(fgur(p[0] * .13, p[1] * .13, 0, 8)) + .5 * float(fgur(p[0] * .5, p[1] * .5, 0, 9)); G[j, i] = (p[0], p[1], ZS - .1 * (p[1] - y0) * .4 + f * (u > 0) - 2.2 * (1 - u) ** 2 + .9)
    for j in range(m):
        for i in range(n): B.face(KA, [G[j, i], G[j, i + 1], G[j + 1, i + 1], G[j + 1, i]], [(G[q][0], G[q][1]) for q in ((j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i))], toward=V(G[j, i][0], G[j, i][1], -999), smooth=True)
    global AGIZ; AGIZ = G[0].copy()
    # Cehennem: aşağı doğru genişleyen kapalı kuyu
    Q = CP + CP[:1]; yar(B, KM, [tuple(q) for q in Q[::1]], -50, 48.2, 9, amp=1.3, egim=-.10, ad=2.0, tepe=9, dip=1); return B
def araziKes(x, z): return (np.abs(x - xo(z)) < yari_(z) + 3.4) & (z > ZS + .6) & (z < 72.4)   # mağaranın içinde arazi yok, tabanı magara() çizer
def magara():
    B = Builder(); n, Z_ = 34, np.arange(ZS, 68.1, 1.6); A = np.linspace(-.12, pi + .12, n + 1); G = []
    for k, z in enumerate(Z_):
        W, H, x0 = float(yari_(z)), float(yuk_(z)), float(xo(z)); y0 = z1(x0, min(z, 65)) - 1.2
        G.append([V(x0 + W * cos(a) * f, y0 + H * max(-.2, math.sin(a)) ** .8 * f if math.sin(a) > 0 else y0 - 1.5, z) for a in A for f in [1 + .16 * float(fgur(cos(a) * 2.2, math.sin(a) * 2.2, z * .12, 21)) + .07 * float(fgur(cos(a) * 7, math.sin(a) * 7, z * .4, 22))]])
    for i in range(n + 1): e = AGIZ[int(np.argmin([math.hypot(q[0] - G[0][i][0], q[1] - G[0][i][1]) for q in AGIZ]))] if 1 <= i <= n - 1 else G[0][i]; G[0][i] = V(*e)
    for p, q, z in zip(G, G[1:], Z_):
        for i in range(n): m = (p[i] + q[i + 1]) / 2; B.face(KM, [p[i], p[i + 1], q[i + 1], q[i]], [(i * .9, z), (i * .9 + .9, z), (i * .9 + .9, z + 1.6), (i * .9, z + 1.6)], toward=V(float(xo(z)), m[1] - 30 if A[i] > .6 and A[i] < pi - .6 else z1(float(xo(z)), min(z, 65)) + 4, z), smooth=True)
    c = V(0, z1(0, 64) + 2, 68.6); [B.face(KM, [G[-1][i], G[-1][i + 1], c], toward=V(0, c[1], 0), smooth=True) for i in range(n)]
    X_, Z2 = np.arange(-23, 23.1, 1.0), np.arange(ZS - 1, 74.1, 1.0); XX, ZZ = np.meshgrid(X_, Z2); HH = zemin(XX, ZZ) + .05   # mağaranın toprak-kaya tabanı (çim dokusunu örter)
    for j in range(len(Z2) - 1):
        for i in range(len(X_) - 1):
            if abs(X_[i] + .5 - float(xo(Z2[j]))) < float(yari_(Z2[j])) + 5.2: Q = [(j, i), (j + 1, i), (j + 1, i + 1), (j, i + 1)]; B.face(TZ, [V(X_[b], HH[a, b], Z2[a]) for a, b in Q], [(X_[b] / 2, Z2[a] / 2) for a, b in Q], toward=V(X_[i], 99, Z2[j]), smooth=True)
    r = random.Random(5)
    for i in range(46):   # sarkıtlar
        z = r.uniform(ZS + 8, 64); k = int((z - ZS) / 1.6); j = r.randint(8, n - 8); p = G[k][j]; l = r.uniform(.6, 2.6); R = l * .17; B.lathe(boya('#a8967a', 'kayalik'), [(R * 1.5, .35), (R, -.1), (R * .55, -l * .5), (.02, -l)], (p[0], p[1], p[2]), 8)
    for i in range(70):   # mağara tabanındaki bloklar
        z = r.uniform(ZS + 1, 63); W = float(yari_(z)); x = float(xo(z)) + r.uniform(-W * .92, W * .92); d = float(yakinlik(_p, np.array(x), np.array(z))[0]); q = r.uniform(.5, 1.9)
        if d > 1.7 + q: kayac(B, KM, x, z1(x, z) - .1 * q, z, q, q * r.uniform(.5, .9), i, 9)
    return B
def yapi():
    B = Builder(); r = random.Random(2); n = int(_L[-1] / .62)
    for i in range(n):   # basamaklar: her biri yolun o noktasındaki kotta
        t = (i + .5) / n; s = t * _L[-1]; p = np.array([np.interp(s, _L, _p[:, 0]), np.interp(s, _L, _p[:, 1])]); u = t + .004; q = np.array([np.interp(u * _L[-1], _L, _p[:, 0]), np.interp(u * _L[-1], _L, _p[:, 1])]) - p
        if p[1] > 58 or p[1] < -70 or np.hypot(*q) < 1e-6 or -3 < p[1] < 21: continue
        y = float(yolkot(t)); B.push(yercer(p[0], p[1], math.atan2(q[0], q[1]), y)); B.box(TB if r.random() < .8 else TS, (0, -.22, 0), (2.5 + r.uniform(-.12, .12), .5, .66), (0, r.uniform(-.03, .03), 0)); B.pop()
    # korkuluk: yolun iki kıyısında çelik dikmeler
    for i in range(0, int(_L[-1] / 2.2)):
        s = i * 2.2; p, q = [np.array([np.interp(v, _L, _p[:, 0]), np.interp(v, _L, _p[:, 1])]) for v in (s, s + 2.2)]
        if p[1] < -66 or q[1] > 58 or -4 < p[1] < 22: continue
        d = (q - p) / max(1e-6, np.hypot(*(q - p))); nn = np.array([-d[1], d[0]]) * 1.42; sg = 1 if i * 2.2 % 60 < 200 else -1; a, b = p + nn * sg, q + nn * sg; ya, yb = float(yolkot(s / _L[-1])), float(yolkot(min(1, (s + 2.2) / _L[-1]))); B.box('demir', (a[0], ya + .35, a[1]), (.06, 1.3, .06)); [B.tube('demir', [V(a[0], ya + h, a[1]), V(b[0], yb + h, b[1])], .024, 6) for h in (.55, .98)]
    kilise(B)
    # Zeus tapınağı kalıntısı (temsilî yer)
    y = z1(-36, -88); B.push(yercer(-36, -89, .15, y)); [B.box(TS, (0, -.35 + .28 * k, 0), (13 - .7 * k, .3, 8.4 - .7 * k)) for k in range(3)]
    for a, b, h in (((-5, 3), (5, 3), .9), ((5, 3), (5, -3), 1.6), ((5, -3), (-5, -3), 3.4), ((-5, -3), (-5, 3), 2.2)): M, L = cerceve(b, a); hs = [h * r.uniform(.5, 1.15) for _ in range(12)]; B.push(M @ tr(0, .36, .35)); [duv2(B, TS, (L / 2 - 1.1) if h == .9 else L, 0, lambda q, g=g: float(np.round(np.interp(q + g, np.linspace(0, L, 12), hs) / .45) * .45) + .02, .7, adim=.6) if g == 0 else (B.push(tr(g, 0, 0)), duv2(B, TS, L / 2 - 1.1, 0, lambda q, g=g: float(np.round(np.interp(q + g, np.linspace(0, L, 12), hs) / .45) * .45) + .02, .7, adim=.6), B.pop()) for g in ((0, L / 2 + 1.1) if h == .9 else (0,))]; B.pop()
    B.pop(); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if a < -29 and yk_(np.array(a), np.array(b)) > .8 else None)(q.uniform(-45, -29), q.uniform(-83, -78)), 14, 6, (TS, KT), .3)
    # seyir terası: Cehennem'in üstüne uzanan çelik konsol
    x0, z0, z2 = 52, -58, -39.5; y = .55; B.box('ahsap', (x0, y - .06, (z0 + z2) / 2), (3.6, .1, z2 - z0)); [B.box('demir', (x0 + s * 1.7, y - .28, (z0 + z2) / 2), (.16, .36, z2 - z0)) for s in (-1, 1)]; [B.box('demir', (x0, y - .26, z), (3.4, .2, .12)) for z in np.arange(z0 + .6, z2, 2.2)]
    for s in (-1, 1): [B.box('demir', (x0 + s * 1.74, y + .5, z), (.05, 1.1, .05)) for z in np.arange(z0 + .1, z2 + .1, 1.52)]; B.box('demir', (x0 + s * 1.74, y + 1.06, (z0 + z2) / 2), (.07, .06, z2 - z0)); [B.box('demir', (x0 + s * 1.74, y + h, (z0 + z2) / 2), (.025, .025, z2 - z0)) for h in (.2, .42, .64, .86)]
    B.box('demir', (x0, y + 1.06, z2 - .04), (3.5, .06, .07)); [B.box('demir', (x0, y + h, z2 - .04), (3.5, .025, .025)) for h in (.2, .42, .64, .86)]; [B.box('demir', (x0 + s, y + .5, z2 - .04), (.05, 1.1, .05)) for s in (-.9, 0, .9)]; [B.tube('demir', [V(x0 + s * 1.6, y - .4, z2 - 2), V(x0 + s * 1.6, y - 6.5, -46.5)], .12, 8) for s in (-1, 1)]; B.box(TS, (x0, .1, z0 - .35), (3.6, .55, .9)); levha(B, 48.6, -60, pi, z1(48.6, -60), 'CEHENNEM|128 m derinlik')
    levha(B, 2.2, -76, pi, z1(2.2, -76), 'CENNET|452 basamak'); levha(B, -30.5, -83.4, pi, z1(-30.5, -83.4), 'ZEUS TAPINAĞI|kalıntılar')
    # asansör kulesi (batı duvarında, yalnız görünüş)
    X, Z = -20.5, -2; y0 = z1(X, Z); [B.box('demir', (X + a * 1.3, y0 + 15.2, Z + b * 1.3), (.16, 31, .16)) for a in (-1, 1) for b in (-1, 1)]
    for k in range(13): y = y0 + .2 + k * 2.4; [B.box('demir', (X + a, y, Z + b), (2.7 if a == 0 else .1, .1, 2.7 if b == 0 else .1)) for a, b in ((0, 1.3), (0, -1.3), (1.3, 0), (-1.3, 0))]; k < 12 and [B.tube('demir', [V(X - 1.3 * s, y, Z + b), V(X + 1.3 * s, y + 2.4, Z + b)], .035, 5) for b in (-1.3, 1.3) for s in ((-1) ** k,)]; k < 12 and B.tube('demir', [V(X + 1.3, y, Z - 1.3), V(X + 1.3, y + 2.4, Z + 1.3)], .035, 5)
    B.box('sac', (X, y0 + 6, Z), (2.1, 2.5, 2.1)); B.box('sac', (X - 3.6, y0 + 30.6, Z), (5.4, .14, 1.9)); return B
def kilise(B):
    """5. yüzyıl Meryem Ana Kilisesi: çatısız nef, iki yanda kemerli pencere dizisi, doğuda apsis ve iki yan oda. Yerel: x batıdan doğuya, z güney"""
    cx, cz, y = KL; B.push(tr(cx - 7.6, y, cz)); W, L, t = 8.6, 15.2, .75; H = 5.6; hw = W / 2; Xa = 10.4
    pen_ = [dict(x0=2.3 + i * 1.12 - .36, x1=2.3 + i * 1.12 + .36, y0=2.35, y1=3.95, b='kemer', k=10) for i in range(7)]
    for s in (1, -1):   # güney ve kuzey duvarı
        M, l = cerceve((0, hw), (L, hw)) if s > 0 else cerceve((L, -hw), (0, -hw)); O = [dict(o) if s > 0 else dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in pen_] + ([dict(x0=.55, x1=1.65, y0=0, y1=2.15)] if s > 0 else []); B.push(M); duv2(B, TS, L, -.6, H, t, O, esik=True); profil(B, TS, -.12, L + .12, [(-.06, H), (.12, H), (.26, H + .22), (.26, H + .34), (-t - .12, H + .34), (-t - .12, H)])
        for o in O[:7]:
            c = (o['x0'] + o['x1']) / 2; [kemer(B, TS, o['x0'] + .02, o['x1'] - .02, 2.35, 3.95, .07 if zz > -.1 else -.07, z=zz, b='kemer', et=.14, ic=False) for zz in (0.0,)]
        [B.box(TS, (pen_[i]['x0'] - .2 if s > 0 else L - pen_[i]['x0'] + .2, 3.52, -t / 2), (.46, .14, t + .16)) for i in range(7)]; B.box(TS, ((2.3 + 3.36) if s > 0 else L - 5.66, 2.28, -t / 2), (8.3, .13, t + .18)); B.pop()
    M, l = cerceve((0, -hw + t), (0, hw - t)); B.push(M); O = [dict(x0=l / 2 - .85, x1=l / 2 + .85, y0=0, y1=2.7)]; duv2(B, TS, l, -.6, H - .5, t, O, uclar=False); soveler(B, TS, O[0], .3, .1); B.pop()
    # doğu bloğu: apsis kemeri, yarım kubbe, yan odalar; üstü düz
    HB = 6.9; f = hw - t; ra = 2.05; B.push(cerceve((Xa, -f), (Xa, f))[0] @ tr(0, 0, 0)); LW = 2 * f; O = [dict(x0=LW / 2 - ra, x1=LW / 2 + ra, y0=0, y1=2.9 + ra, b='kemer', k=20), dict(x0=.22, x1=1.12, y0=0, y1=1.95), dict(x0=LW - 1.12, x1=LW - .22, y0=0, y1=1.95)]
    duvar(B, TS, LW, 0, HB, O, adim=.8); kemer(B, TS, O[0]['x0'], O[0]['x1'], 2.9, 2.9 + ra, .1, 0, 'kemer', .3, False); [B.box(TS, (LW / 2 + s * (ra + .12), 2.85, .02), (.5, .24, .2)) for s in (-1, 1)]; [soge(B, TS, o, .8, esik=False) for o in O[1:]]
    N = 18; pt = lambda i, y_, k=1.0: V(LW / 2 + ra * k * cos(pi * i / N), y_, -ra * 1.05 * k * math.sin(pi * i / N) - .3)
    B.face(TS, [(LW / 2 - ra, 0, 0), (LW / 2 - ra, 0, -.3), (LW / 2 - ra, 2.9, -.3), (LW / 2 - ra, 2.9, 0)], toward=V(LW / 2, 1, 0)); B.face(TS, [(LW / 2 + ra, 0, 0), (LW / 2 + ra, 0, -.3), (LW / 2 + ra, 2.9, -.3), (LW / 2 + ra, 2.9, 0)], toward=V(LW / 2, 1, 0))
    for i in range(N):
        if i in (8, 9): B.face(TS, [pt(i, 0), pt(i + 1, 0), pt(i + 1, 1.6), pt(i, 1.6)], toward=V(LW / 2, 1, 0)); B.face('koyu', [pt(i, 1.6), pt(i + 1, 1.6), pt(i + 1, 2.4), pt(i, 2.4)], toward=V(LW / 2, 1, 0)); B.face(TS, [pt(i, 2.4), pt(i + 1, 2.4), pt(i + 1, 2.9), pt(i, 2.9)], toward=V(LW / 2, 1, 0))
        else: B.face(TS, [pt(i, 0), pt(i + 1, 0), pt(i + 1, 2.9), pt(i, 2.9)], toward=V(LW / 2, 1, 0))
        for j in range(7): a, b = j / 7 * pi / 2, (j + 1) / 7 * pi / 2; q = [pt(i, 2.9 + ra * math.sin(a), cos(a)), pt(i + 1, 2.9 + ra * math.sin(a), cos(a)), pt(i + 1, 2.9 + ra * math.sin(b), cos(b)), pt(i, 2.9 + ra * math.sin(b), cos(b))]; q = q[:3] if j == 6 else q; B.face(T3, [V(p[0], p[1], p[2]) for p in q], toward=V(LW / 2, 2.9, 0), smooth=True)
        a = pi * i / N; b = pi * (i + 1) / N; B.face(TS, [(LW / 2 + ra * cos(a), 2.9 + ra * math.sin(a), 0), (LW / 2 + ra * cos(b), 2.9 + ra * math.sin(b), 0), (LW / 2 + ra * cos(b), 2.9 + ra * math.sin(b), -.3), (LW / 2 + ra * cos(a), 2.9 + ra * math.sin(a), -.3)], toward=V(LW / 2, 2.9, -.1))
    for s in (0, 1):   # yan odalar
        a, b = ((.02, 1.5) if s == 0 else (LW - 1.5, LW - .02)); oda(B, a, b, -3.6, -.8, 0, 3.0, TS, DS, TS, {'s': [dict(x0=(.22 if s == 0 else LW - 1.12) - a, x1=(1.12 if s == 0 else LW - .22) - a, y0=0, y1=1.95)]}, False)
    B.pop(); kot = L - Xa + 0
    for a, b in (((L + .0, hw), (L + .0, -hw)),): M, l = cerceve(a, b); B.push(M); duvar(B, TS, l, -.6, HB, [dict(x0=l / 2 - .3, x1=l / 2 + .3, y0=1.7, y1=2.5, b='kemer')], adim=1); B.box('koyu', (l / 2, 2.1, -.25), (.8, 1, .02)); B.pop()
    for s in (1, -1): M, l = cerceve((Xa, hw), (L, hw)) if s > 0 else cerceve((L, -hw), (Xa, -hw)); B.push(M); duvar(B, TS, l, H + .3, HB, [], adim=1); B.pop()
    yatay(B, TS, [(Xa, -hw), (L, -hw), (L, hw), (Xa, hw)], HB); [B.push(cerceve(a, b)[0]) or profil(B, TS, -.1, math.dist(a, b) + .1, [(-.05, HB - .3), (.03, HB - .3), (.18, HB - .1), (.18, HB + .06), (-.05, HB + .06)]) or B.pop() for a, b in (((Xa, hw), (L, hw)), ((L, hw), (L, -hw)), ((L, -hw), (Xa, -hw)), ((Xa, -hw), (Xa, hw)))]
    [B.face(TS, [(Xa, H + .2, s * f), (Xa, HB, s * f), (Xa, HB, s * hw), (Xa, H + .2, s * hw)], toward=V(-99, H, 0)) for s in (-1, 1)]
    yatay(B, DS, [(.1, -hw + .1), (L - .1, -hw + .1), (L - .1, hw - .1), (.1, hw - .1)], .02); B.box(TS, (Xa - 1.2, .09, 0), (2.4, .18, 2 * f)); [B.box(TS, (Xa - 2.4, .5, s * 2.2), (.18, .9, 1.5)) for s in (-1, 1)]; B.box(TS, (Xa + .5, .6, 0), (.8, .95, 1.4)); B.box(TS, (-.55, -.12, 0), (.8, .3, 3)); B.box(TS, (1.1, -.12, hw + .4), (1.8, .3, .8)); B.pop()
def kaya():
    B = Builder(); r = random.Random(11); K = []
    for i in range(210):
        x, z = r.uniform(-26, 26), r.uniform(-62, 20); dp = float(cokuz(np.array(x), np.array(z), PIT)); d = float(yakinlik(_p, np.array(x), np.array(z))[0]); q = r.uniform(.4, 1.9)
        if dp > -1 or d < 1.7 + q or (abs(x - KL[0]) < 9.4 + q and abs(z - KL[1]) < 5.6 + q): continue
        kayac(B, KA if i % 3 else KM, x, z1(x, z) - .12 * q, z, q, q * r.uniform(.5, .85), i, 9)
    for i in range(330):   # platodaki karst kayaları
        x, z = r.uniform(-60, 90), r.uniform(-112, 84); q = r.uniform(.3, 1.3); ust_ = z > 22 and abs(x) < 19
        if float(cokuz(np.array(x), np.array(z), PIT)) < 9 + q and not ust_ or float(cokuz(np.array(x), np.array(z), CP)) < 11 or float(yk_(np.array(x), np.array(z))) < .7 + q or (x > 48 and z < -36) or (x < -26 and z < -80 and x > -46): continue
        kayac(B, KA, x, (float(plato(np.array(x), np.array(z))) + .5 if ust_ else z1(x, z)) - .15 * q, z, q, q * r.uniform(.35, .7), i + 300, 9)
    # mağaranın üstündeki örtü (platoya karışır)
    X = np.linspace(-23, 23, 24); Z = np.linspace(ZS - 1.2, 74, 26); P = lambda x, z: (x, float(plato(np.array(x), np.array(z))) + .35 + .25 * math.sin(x * .9) * math.sin(z * .7), z); O = boya('#8f8b62', 'cim')
    [B.face(O, [P(a, c), P(b, c), P(b, d), P(a, d)], [(a, c), (b, c), (b, d), (a, d)], toward=V(a, 999, c), smooth=True) for a, b in zip(X, X[1:]) for c, d in zip(Z, Z[1:])]; return B
def uzak():
    U = Builder(); kent(U, 40, 4, lambda r: (lambda x, z: (x, z) if z > 330 or z < -260 else None)(r.uniform(-380, 420), r.uniform(-420, 620)), zemin, (1, 3), .8); U.face('deniz', [(-3000, -48, 980), (3000, -48, 980), (3000, -48, 3200), (-3000, -48, 3200)], [(0, 0), (300, 0), (300, 110), (0, 110)], toward=V(0, 9999, 0)); return U
def model(): return {'duvar': duvarlar(), 'magara': magara(), 'yapi': yapi(), 'kaya': kaya(), 'uzak': uzak()}
def serp(r):
    L = []; ust_ = lambda x, z: float(cokuz(np.array(x), np.array(z), PIT)) > 9 and not (z > 18 and abs(x) < 24) and float(cokuz(np.array(x), np.array(z), CP)) > 11.5 and float(yk_(np.array(x), np.array(z))) > 1.6 and not (x > 47 and z < -36) and not (-46 < x < -26 and z < -79)
    ic = lambda x, z, e=2.2: float(cokuz(np.array(x), np.array(z), PIT)) < -3 and float(yakinlik(_p, np.array(x), np.array(z))[0]) > e and not (abs(x - KL[0]) < 10 and abs(z - KL[1]) < 6.4) and z < 18
    for _ in range(330):
        x, z = r.uniform(-23, 23), r.uniform(-60, 17); ic(x, z, 2.6) and L.append((r.choice((11, 12, 7, 7, 5, 11, 7)), x, z, r.uniform(2.2, 7.5), r.uniform(.85, 1.05)))
    for _ in range(1500):
        x, z = r.uniform(-23, 23), r.uniform(-60, 19); ic(x, z, 1.7) and L.append((r.choice(('ot', 'egrelti', 'egrelti', 'cicek')), x, z, r.uniform(.25, .6), 1))
    for _ in range(620): x, z = r.uniform(-90, 120), r.uniform(-140, 110); ust_(x, z) and L.append((r.choice((7, 11, 15, 7, 10, 12)), x, z, r.uniform(1.2, 4.6), .95))
    for _ in range(1300): x, z = r.uniform(-60, 90), r.uniform(-112, 60); ust_(x, z) and L.append((r.choice(('kuruot', 'ot', 'kuruot')), x, z, r.uniform(.2, .5), 1))
    for _ in range(700): a, R = r.uniform(0, 6.28), 130 + 900 * r.random() ** 1.6; x, z = R * cos(a), R * math.sin(a); z < 940 and L.append((r.choice((10, 11, 7, 12)), x, z, r.uniform(4, 9), .9))
    return L
DURAK = [('agiz', -2, 0, -78), ('zeus', -33, 0, -83.5), ('cehennem', 52, .55, -42), ('merdiven', -1, float(z1(-1, -40)), -40), ('kilise', -9, -28.6, 12), ('apsis', 6, -28.2, 14.2), ('magara', 3.6, z1(3.6, 41.5), 41.5), ('dip', 0, z1(0, 57), 57)]
