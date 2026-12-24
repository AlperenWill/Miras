"""Zilkale: Fırtına Vadisi üstünde kayalık burun, dış sur, orta sur, şapel ve dört katlı ana kule. Kuzey = -z, vadi batıda (-x).
Kale dereden çok daha yüksektedir; burada vadi 96 m. Kısımlar (dış sur, orta sur, iç kale) KTÜ makalesine göre; ölçüler ve kat düzeni tahminî. Köprü ve serender bölgeden örnek tiplerdir."""
from yer_kit import *
T = 'moloz'; TY = boya('#7d8a62', 'moloz'); W_ = (1, .88, .7); BAS = (0, 0, 62, 0); ISIK = {'sur': (2560, 40), 'kule': (2304, 40), 'dis': (1536, 40)}; GUNES = ((-.38, .72, .5), 2.7, (1, .95, .87)); TAVAN = 320; YASAK = {'koyu'}
YOL_ = egri([(0, 70), (0, 47), (0, 33), (2.5, 24), (3.3, 12)], 10); KX, KZ, KY = -4.0, -28.0, 13.6; KW, KD, KT_ = 10.0, 12.0, 1.4
SINIR = [(-13.6, 68), (16, 68), (16, 46), (6, 40), (14.8, 28), (15, -40), (-13.8, -42.5), (-13.8, 14), (-6, 40), (-13.6, 46)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .06, z * .06, 0, 2); pl = np.interp(-z, [-62, -47, -33, -14, -2, 9, 12, 21, 40], [0, 0, .6, 7.4, 8.4, 9.4, 11.0, 13.4, 13.7])
    en = np.where(z > 16, 12 - 0 * z, 13.6); dw = np.hypot(np.maximum(0, -x - en), np.maximum(0, -z - 42.5)); drop = 104 * (1 - np.exp(-np.maximum(0, dw) / 46)) + 3 * g * yumusak(dw / 9)
    d = x - np.where(z > 16, 15, 15.2); dog = -4.5 * yumusak(d / 6) * (z < 40) + .85 * np.maximum(0, d - 12) * (1 + .25 * fgur(x * .012, z * .012, 0, 5)); dog = np.minimum(dog, 240 + 40 * fgur(x * .004, z * .004, 0, 6))
    h = pl + .25 * g * yumusak((np.abs(x - 2) - 3) / 4) - drop + dog; h = np.where(z < -60, h + yumusak((-z - 60) / 200) * 0, h)
    ak = 40 + 2.5 * np.sin(x * .07); h = h - (5.2 * yumusak((5.6 - np.abs(z - ak)) / 3.0)) * yumusak((60 - x) / 30) * yumusak((x + 60) / 30)
    kr = -128 + 14 * np.sin(z * .016); b = np.maximum(0, kr - 14 - x); h = np.where(x < kr - 6, np.maximum(h, -97 + .95 * b * (1 + .22 * fgur(x * .01, z * .01, 0, 8))), h); h = np.minimum(h, 230 + 50 * fgur(x * .003, z * .003, 0, 9) + 0 * x); h = h - 3.4 * yumusak((9 - np.abs(x - kr)) / 5)
    return h + 55 * (1 - np.exp(-np.maximum(0, z - 80) / 110)) * yumusak((x + 60) / 100)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); g = karis(linr('#3f5f2a'), linr('#6f8040'), n); g = karis(g, linr('#6d6a60'), yumusak((.72 - ny) / .16) * .8); d, _ = yakinlik(YOL_, x, z); ic = (np.abs(x) < 14) & (z < 13) & (z > -42); g = karis(g, linr('#87785c'), yumusak((2.2 + n - d) / 1.2) * .85); return karis(g, linr('#7d7a62'), np.where(ic, .35 + .25 * n, 0))
ARAZI = dict(cx=0, cz=6, yari=90, R=1500, n=260, mal='cim', isik=95)
def sur(B, a, b, t, h, O=(), mazgal=True, tohum=0, mat=T, h2=None):
    """a→b sur: dış yüz +z. h: iç zeminden yükseklik; üst kenar hafif dalgalı (yıkık)"""
    M, L = cerceve(a, b); r = random.Random(tohum); ya, yb = z1(*a), z1(*b); n = max(3, int(L / 2.2)); X = np.linspace(0, L, n + 1); J = [r.uniform(-.35, .35) for _ in X]; yk = lambda x: ya + (yb - ya) * x / L + h + ((h2 or h) - h) * x / L + float(np.interp(x, X, J)); B.push(M); dip = lambda x: ya + (yb - ya) * x / L - 4.5
    duvar(B, mat, L, dip, yk, O, adim=L / n); B.push(tr(L, 0, -t) @ ry(pi)); duvar(B, mat, L, lambda x: dip(L - x) + 3, lambda x: yk(L - x), [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O], adim=L / n); B.pop(); [soge(B, mat, o, t, esik=o['y0'] > dip(0) + 5.6) for o in O]
    for p, q in zip(X, X[1:]): B.face(TY, [(p, yk(p), 0), (q, yk(q), 0), (q, yk(q), -t), (p, yk(p), -t)], toward=V(p, 9999, 0))
    [B.face(mat, [(x, dip(x), 0), (x, dip(x), -t), (x, yk(x), -t), (x, yk(x), 0)], toward=V(x + s * 99, 0, 0)) for x, s in ((0, -1), (L, 1))]
    if mazgal: [(r.random() < .86) and B.box(mat, ((i + .5) * L / n, yk((i + .5) * L / n) + .4, -.3), (1.15, 1.1, .6)) for i in range(n)]
    B.pop()
mz = lambda q, y, w=.28, h=1.1: dict(x0=q - w / 2, x1=q + w / 2, y0=y, y1=y + h)
def burc(B, x, z, r, h, tohum=0):
    y = z1(x, z); B.lathe(T, [(r * 1.12, -7), (r, 0), (r * .96, h)], (x, y, z), 22); B.lathe(TY, [(r * .96, h), (r - .7, h), (r - .7, h - .9), (0, h - .9)], (x, y, z), 22); [(i * 7 + tohum) % 5 and B.box(T, (x + (r * .96 - .3) * cos(a), y + h + .4, z + (r * .96 - .3) * math.sin(a)), (.6, 1.0, .9), (0, -a, 0)) for i, a in enumerate(np.arange(9) / 9 * 2 * pi)]
def serender(B, x, z, yaw, y):
    A_ = 'eski-ahsap'; B.push(yercer(x, z, yaw, y)); w, d = 5.2, 4.0
    for i in (-1, 0, 1):
        for s in (-1, 1): p, q = i * (w / 2 - .35), s * (d / 2 - .35); B.box('kayalik', (p, .15, q), (.6, .5, .6)); B.lathe(A_, [(.17, .3), (.13, 2.4)], (p, 0, q), 8); B.lathe('kayalik', [(0, 2.36), (.42, 2.38), (.46, 2.46), (.40, 2.54), (0, 2.56)], (p, 0, q), 14)
    [B.box(A_, (0, 2.68, s * (d / 2 - .35)), (w + 1.6, .24, .22)) for s in (-1, 1)]; [B.box(A_, (i * (w / 2 - .35), 2.86, 0), (.22, .2, d + 1.6)) for i in (-1, 0, 1)]; B.box('ahsap', (0, 3.0, 0), (w + 1.7, .1, d + 1.7)); B.box('ahsap', (0, 4.05, 0), (w - .6, 2.1, d - .6))
    for k in range(7): [B.box(A_, (0, 3.2 + k * .28, s * (d / 2 - .29)), (w - .5, .05, .06)) for s in (-1, 1)]; [B.box(A_, (s * (w / 2 - .29), 3.2 + k * .28, 0), (.06, .05, d - .5)) for s in (-1, 1)]
    for s in (-1, 1): B.box(A_, (0, 3.75, s * (d / 2 + .78)), (w + 1.7, .08, .07)); [B.box(A_, (-w / 2 - .7 + (w + 1.4) * i / 16, 3.4, s * (d / 2 + .78)), (.05, .75, .04)) for i in range(17)]; [B.box(A_, (i * (w / 2 + .78), 4.1, s * (d / 2 + .78)), (.12, 2.2, .12)) for i in (-1, 0, 1)]
    besik(B, -w / 2 - .8, w / 2 + .8, -d / 2 - .8, d / 2 + .8, 5.15, 1.5, .5, alin='ahsap'); B.box(A_, (0, 4.0, d / 2 - .26), (.9, 1.8, .08)); B.push(tr(1.6, 0, d / 2 + .9)); [B.box(A_, (0, .3 + i * .36, .55 - i * .075 + .2), (.7, .06, .12)) for i in range(8)]; [B.tube(A_, [(s * .36, 0, .8), (s * .36, 3.05, .12)], .05, 6) for s in (-1, 1)]; B.pop()
    [B.lathe(boya('#d9a92f', 'bez'), [(0, 0), (.035, .05), (.04, .16), (0, .24)], (-1.9 + i * .22, 4.5, d / 2 + .72), 6) for i in range(12)]; B.pop()
SAPY = max(z1(7.2 + a, -.6 + b) for a in (-2.2, 0, 2.2) for b in (-4.2, -2, 0, 2.8)) + .04
def sapel(B, x, z, yaw):   # tonozlu küçük şapel; kapı +z, apsis -z
    y = SAPY; B.push(yercer(x, z, yaw, y)); [B.box('kesme', (0, -.24 * k - .3 + .02, 2.8 + .3 * k), (1.7 + .3 * k, .6, .62)) for k in (1, 2)]; w, d, h = 4.0, 5.6, 2.6; hw = w / 2; t = .8; k = dict(x0=hw - .55, x1=hw + .55, y0=0, y1=1.7, b='kemer'); H = 5.2
    B.push(tr(-hw, 0, d / 2)); k2 = dict(k); duvar(B, T, w, 0, lambda q: h + math.sqrt(max(0, hw ** 2 - (q - hw) ** 2)), [k], z=-t, adim=.25) if False else None; B.pop()
    f = lambda q: h + math.sqrt(max(0, hw ** 2 - q * q)); B.push(tr(0, 0, d / 2)); o = dict(x0=-.55, x1=.55, y0=0, y1=1.7, b='kemer'); duvar(B, T, w + 2 * t, -2, lambda q: H - .55 * abs(q), [o], x0=-hw - t, adim=.4); soge(B, T, o, t, esik=False); B.push(tr(0, 0, -t) @ ry(pi)); duvar(B, 'siva', w, 0, f, [o], x0=-hw, adim=.2); B.pop(); B.pop()
    for s in (-1, 1):
        L = d - t; B.push(cerceve((s * hw, -d / 2) if s < 0 else (s * hw, d / 2 - t), (s * hw, d / 2 - t) if s < 0 else (s * hw, -d / 2))[0] @ tr(0, 0, 0)); o = dict(x0=L / 2 - .2, x1=L / 2 + .2, y0=1.4, y1=2.2, b='kemer'); B.push(tr(L, 0, 0) @ ry(pi)); duvar(B, 'siva', L, 0, h, [o]); soge(B, 'siva', o, t); B.pop(); B.pop(); M, LL = cerceve(*(((s * (hw + t), d / 2), (s * (hw + t), -d / 2)) if s > 0 else ((s * (hw + t), -d / 2), (s * (hw + t), d / 2)))); B.push(M); qq = LL / 2 + (t / 2 if s > 0 else -t / 2); duvar(B, T, LL, -2, H - .55 * (hw + t), [dict(o, x0=qq - .2, x1=qq + .2)]); B.pop()
    A_ = np.linspace(0, pi, 15); [B.face('fresk-tonoz', [(hw * cos(a), h + hw * math.sin(a), -d / 2), (hw * cos(b), h + hw * math.sin(b), -d / 2), (hw * cos(b), h + hw * math.sin(b), d / 2 - t), (hw * cos(a), h + hw * math.sin(a), d / 2 - t)], [(hw * a, 0), (hw * b, 0), (hw * b, 4.8), (hw * a, 4.8)], toward=V(0, h, 0)) for a, b in zip(A_, A_[1:])]
    B.push(tr(0, 0, -d / 2)); o = dict(x0=-1.3, x1=1.3, y0=0, y1=1.9, b='kemer'); duvar(B, 'siva', w, 0, f, [o], x0=-hw, adim=.2); B.pop(); P = [(1.3 * cos(a), -d / 2 - 1.3 * math.sin(a)) for a in np.linspace(0, pi, 13)]
    [B.face('fresk-aziz', [(p[0], 0, p[1]), (q[0], 0, q[1]), (q[0], 1.9, q[1]), (p[0], 1.9, p[1])], [(i * .34, 0), (i * .34 + .34, 0), (i * .34 + .34, 1.9), (i * .34, 1.9)], toward=V(0, 1, -d / 2)) for i, (p, q) in enumerate(zip(P, P[1:]))]; R_ = [(1.3 * cos(e), 1.9 + 1.3 * math.sin(e)) for e in np.linspace(0, pi / 2, 6)]
    for i, (a, b) in enumerate(zip(np.linspace(0, pi, 13), np.linspace(0, pi, 13)[1:])):
        for (u, v), (u2, v2) in zip(R_, R_[1:]): B.face('fresk-asi', [(u * cos(a), v, -d / 2 - u * math.sin(a)), (u * cos(b), v, -d / 2 - u * math.sin(b)), (u2 * cos(b), v2, -d / 2 - u2 * math.sin(b)), (u2 * cos(a), v2, -d / 2 - u2 * math.sin(a))][:4], [(a, v), (b, v), (b, v2), (a, v2)], toward=V(0, 1.9, -d / 2))
    E_ = [(2.15 * cos(a), -d / 2 - 2.0 * math.sin(a)) for a in np.linspace(0, pi, 13)]; [B.face(T, [(p[0], -2, p[1]), (q[0], -2, q[1]), (q[0], 3.2, q[1]), (p[0], 3.2, p[1])], toward=V(p[0] * 9, 0, -99)) for p, q in zip(E_, E_[1:])]; [B.face(TY, [(p[0], 3.2, p[1]), (q[0], 3.2, q[1]), (0, 4.2, -d / 2)], toward=V(0, 99, -9)) for p, q in zip(E_, E_[1:])]; B.push(tr(0, 0, -d / 2 - .3) @ ry(pi)); duvar(B, T, w + 2 * t, -2, lambda q: H - .55 * abs(q), [dict(x0=-2.1, x1=2.1, y0=-2, y1=3.25)], x0=-hw - t, adim=.4); B.pop()
    [B.face(TY, [(0, H, -d / 2 - .45), (0, H, d / 2 + .1), (s * (hw + t + .15), H - .55 * (hw + t + .15), d / 2 + .1), (s * (hw + t + .15), H - .55 * (hw + t + .15), -d / 2 - .45)], toward=V(s * 9, 999, 0)) for s in (-1, 1)]; yatay(B, 'doseme', [(-hw, -d / 2 - 1.3), (hw, -d / 2 - 1.3), (hw, d / 2 + .3), (-hw, d / 2 + .3)], .02); B.box('kesme', (0, .5, -d / 2 - .1), (.9, 1.0, .5)); B.pop()
KH, NK = 4.2, 4; hx, hz = KW / 2 - KT_, KD / 2 - KT_
def kule(B):
    B.push(tr(KX, KY, KZ)); H = NK * KH + 1.0; kem = lambda q, y, w=.9, h=1.5: dict(x0=q - w / 2, x1=q + w / 2, y0=y, y1=y + h, b='kemer', k=6)
    Y = {'s': (KW, [dict(x0=KW / 2 - .65, x1=KW / 2 + .65, y0=0, y1=2.0, b='kemer', k=8), mz(2.6, 5.2), mz(7.4, 5.2), kem(5, 9.4), mz(2.6, 14), mz(7.4, 14)]), 'e': (KD, [mz(3, 1.4), mz(9, 5.6), kem(6, 9.4), mz(3, 14), mz(9, 14)]), 'n': (KW, [mz(5, 1.4), kem(3.2, 5.2), kem(6.8, 5.2), kem(5, 9.4), kem(5, 13.6)]), 'w': (KD, [mz(6, 1.4), mz(9, 5.6), kem(4, 9.4), kem(8, 9.4), kem(6, 13.6)])}
    K = {'s': ((-KW / 2, KD / 2), (KW / 2, KD / 2)), 'e': ((KW / 2, KD / 2), (KW / 2, -KD / 2)), 'n': ((KW / 2, -KD / 2), (-KW / 2, -KD / 2)), 'w': ((-KW / 2, -KD / 2), (-KW / 2, KD / 2))}
    for yon, (a, b) in K.items():
        L, O = Y[yon]; M, _ = cerceve(a, b); B.push(M); duvar(B, T, L, -9 if yon in 'nw' else -3.5, H + .2, O, adim=2.4); [soge(B, T, o, KT_) for o in O]
        [B.box('kesme', (q, y, -.12 + .025 * (yon in 'we')), (.5, .34 - .02 * (yon in 'we'), .3)) for q in (.22 + .02 * (yon in 'we'), L - .22 - .02 * (yon in 'we')) for y in np.arange(.4, H - .2, .72)]; B.push(tr(L, 0, -KT_) @ ry(pi)); duvar(B, T, L - 2 * KT_, 0, H + .2, [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O], x0=KT_, adim=2.4); B.pop()
        [B.box(T, ((i + .5) * L / 6, H + .75, -.35), (L / 6 - .62, 1.1, .7)) for i in range(6)]; B.face(TY, [(0, H + .2, 0), (L, H + .2, 0), (L - KT_, H + .2, -KT_), (KT_, H + .2, -KT_)], toward=V(L / 2, 999, 0))
        for o in O:
            if o['y0'] < .1: soveler(B, 'kesme', o, .3, .1, alt=False)
        B.pop()
    yatay(B, 'doseme', [(-hx, -hz), (hx, -hz), (hx, hz), (-hx, hz)], .02); yatay(B, 'doseme', [(-.65, hz - .1), (.65, hz - .1), (.65, KD / 2 + .1), (-.65, KD / 2 + .1)], .03); zb, zt = hz - 1.0, hz - 7.0
    for k in range(1, NK + 1):                                                             # döşemeler, merdiven boşlukları
        y = k * KH; s = -1 if k % 2 else 1; a, b = (-hx, -hx + 1.25) if s < 0 else (hx - 1.25, hx); m = 'parke' if k < NK else 'doseme'; P = [((b if s < 0 else -hx), (hx if s < 0 else a), -hz, hz), (a, b, zb, hz), (a, b, -hz, zt)]
        for x0, x1, q0, q1 in P: yatay(B, m, [(x0, q0), (x1, q0), (x1, q1), (x0, q1)], y); B.face('ahsap', [(x0, y - .22, q0), (x1, y - .22, q0), (x1, y - .22, q1), (x0, y - .22, q1)], toward=V(0, -999, 0))
        i_ = b if s < 0 else a; B.face('ahsap', [(i_, y - .22, zt), (i_, y - .22, zb), (i_, y, zb), (i_, y, zt)], toward=V(s * 99, y, 0)); [B.face('ahsap', [(a, y - .22, q), (b, y - .22, q), (b, y, q), (a, y, q)], toward=V(0, y, (zb + zt) / 2)) for q in (zb, zt)]
        [B.box('ahsap', (0, y - .32, q), (2 * hx if False else 2 * hx - 1.3, .22, .2)) if False else B.box('ahsap', (-s * .62, y - .33, q), (2 * hx - 1.27, .22, .2)) for q in np.arange(-hz + .7, hz, 1.25)]
        n = 24; [B.box('ahsap', ((a + b) / 2, y - KH + KH * (i + 1) / n - .03, zb + (zt - zb) * (i + .5) / n), (b - a - .06, .06, abs(zt - zb) / n + .05)) for i in range(n)]; [B.face('ahsap', [(q, y - KH - .02, zb), (q, y - .1, zt), (q, y - .42, zt), (q, y - KH - .02, zb - .45)], toward=V(q + e * 99, y, 0)) for q in (a + .03, b - .03) for e in (-1, 1)]
        korkuluk(B, [(i_, y, zb), (i_, y, zt + .0)], .95); korkuluk(B, [(a, y, zb + .02), (b, y, zb + .02)], .95)
    B.box('eski-ahsap', (1.6, .4, -3.2), (1.0, .8, 1.0)); [B.lathe('eski-ahsap', [(.3, 0), (.38, .4), (.3, .85), (0, .85)], (q, 0, -4.0), 14) for q in (2.4, -.6, .2)]; B.box('kesme', (0, KH + .3, -hz + .5), (1.8, .6, .9)); B.box('koyu', (0, KH + .62, -hz + .5), (1.4, .02, .6)); B.pop()
LAMBA = [(KX + dx, KY + k * KH + 2.6, KZ + dz, 42, W_, .2) for k in range(NK) for dx, dz in ((.4, -2.2), (0, 2.4))] + [(6.5, z1(6.5, -1) + 2.6, -1.4, 40, W_, .2)]
def model():
    A, K, D, U = Builder(), Builder(), Builder(), Builder(); r = random.Random(8)
    kapi_o = lambda y: dict(x0=1.6, x1=3.8, y0=y, y1=y + 2.0, b='kemer', k=10); g = z1(3.2, 13.6); sur(A, (.2, 14.2), (6.0, 14.0), 2.4, 7.2, [dict(x0=1.9, x1=4.1, y0=g - .4, y1=g + 1.9, b='kemer', k=10)], tohum=1); [burc(A, x, 13.6, 2.1, 8.4, i) for i, x in enumerate((-1.2, 7.4))]
    P = [(-10.8, 13.4), (-2.8, 14.0)]; sur(A, *P, 1.5, 5.4, [mz(3, z1(-8, 13) + 2.2)], tohum=2); sur(A, (9, 13.4), (13, 11.2), 1.5, 5.6, tohum=3); D_ = [(13, 11.2), (14, -1), (13.6, -12), (12.6, -25), (9, -38), (-2, -41.4), (-11.6, -38), (-13, -22), (-12.6, -6), (-10.8, 13.4)]
    for i, (a, b) in enumerate(zip(D_, D_[1:])): L = math.dist(a, b); y = (z1(*a) + z1(*b)) / 2; sur(A, a, b, 1.5, [5.6, 5.0, 5.8, 3.4, 4.2, 4.6, 5.2, 4.4, 5.4][i], [mz(L * q, y + 1.6 if False else max(z1(*a), z1(*b)) + 1.3) for q in (.3, .7)] if L > 7 else (), i != 3, 10 + i, h2=[5.0, 5.8, 3.4, 4.2, 4.6, 5.2, 4.4, 5.4, 5.4][i])
    for i, (x, z, h) in enumerate(((13.4, 11, 7.4), (13.6, -12, 7), (9, -38, 6), (-11.6, -38, 6.8), (-12.8, -14, 6.6))): burc(A, x, z, 2.4, h, i)
    y = z1(3.4, -10); sur(A, (-12, -9.6), (1.2, -10.2), 1.4, 4.6, [mz(5, y + .8)], tohum=31); sur(A, (1.2, -10.2), (5.8, -10.2), 1.4, 5.6, [dict(x0=1.3, x1=3.3, y0=y - .9, y1=y + 1.7, b='kemer', k=10)], tohum=32); sur(A, (5.8, -10.2), (13.4, -10.6), 1.4, 4.4, [mz(3, y + .8)], tohum=33)
    sapel(A, 7.2, -.6, 0.); [sur(A, a, b, .8, h, (), False, 40 + i, h2=q) for i, (a, b, h, q) in enumerate((((-9.4, 6.5), (-4.6, 6.5), 2.2, 1.0), ((-4.6, 5.7), (-4.6, -2.03), 1.0, 1.9), ((-4.6, -2), (-10.4, -2), 1.9, 2.8), ((5, -17), (11.2, -17), 1.5, 2.6), ((11.2, -17.8), (10.4, -27), 2.6, 1.2)))]
    A.lathe('kesme', [(1.5, -.4), (1.5, .7), (1.15, .75), (1.1, .2), (0, .15)], (-.5, z1(-.5, 2), 2), 20); A.lathe('su', [(1.1, .4), (0, .401)], (-.5, z1(-.5, 2), 2), 20)
    kule(K); yk = z1(KX, KZ + KD / 2 + .8); merdiven(K, 'kesme', KX - 1.0, KX + 1.0, KZ + KD / 2 + 2.6, KZ + KD / 2 + .05, z1(KX, KZ + 8.7), KY + .02)
    # patika, köprü, serender, tabelalar
    Q = YOL_; q1 = Q[(Q[:, 1] > 46.6)]; q2 = Q[(Q[:, 1] < 33.4)]; yolser(D, z1, q1, 2.8, 'arnavut', .04, 3); yolser(D, z1, q2, 2.4, 'arnavut', .05, 3); [D.push(yercer(*p, 0, z1(*p))) or (D.box('kesme', (0, .03, 0), (2.4, .2, .3)), D.pop()) for p in [tuple(np.array([np.interp(-z, -q2[:, 1], q2[:, 0]), z])) for z in np.arange(31.5, 15, -.62)]]
    M, L = cerceve((0, 46.8), (0, 33.2)); D.push(M); taskopru(D, T, L, 3.2, lambda x: .1 + (z1(0, 33.2) - .1) * x / L + 1.7 * math.sin(pi * x / L) ** 1.0, [(2.7, L - 2.7, -2.6, 'kemer')], -6, 'arnavut', .6, None); D.pop()
    serender(D, 9.5, 55, -.5, z1(9.5, 55) - .02); levha(D, -3.2, 57, .4, z1(-3.2, 57), 'ZİLKALE|Fırtına Vadisi'); levha(D, 6.2, 18.4, -.3, z1(6.2, 18.4), 'DIŞ SUR'); bank(D, -4.5, 51.5, pi / 2, z1(-4.5, 51.5)); bank(D, 3.0, -21, 0, z1(3, -21)); cardak(D, -9.2, 60, pi / 2, z1(-9.2, 60))
    for i in range(90): x = r.uniform(-30, 34); z = r.uniform(-60, 66); q = r.choice((.4, .7, 1.1, 1.8, 2.6)); (yakinlik(YOL_, np.array(x), np.array(z))[0] > 3 + q and not (-14.5 < x < 15.5 and -43 < z < 16) and math.hypot(x - 9.5, z - 55) > 6 and math.hypot(x + 9.2, z - 60) > 5) and kayac(D, 'kayalik', x, z1(x, z) + q * .15, z, q, None, i, 9)
    for i in range(60): x = r.uniform(-24, 26); z = 40 + 2.5 * math.sin(x * .07) + r.uniform(-2, 2); q = r.uniform(.25, .7); kayac(D, 'koyutas', x, z1(x, z) + q * .3, z, q, None, 200 + i, 8)
    serit(D, 'su', lambda t: (t, 40 + 2.5 * math.sin(t * .07)), 58, -56, 90, lambda t: .2 + 4.2 * min(1, max(0, (58 - t) / 24), max(0, (t + 56) / 24)), lambda x, z: z1(x, 40 + 2.5 * math.sin(x * .07)) + .35)
    yar(U, 'kayalik', [(-16.5, z) for z in np.arange(-52, 12, 3.)][::1], -34, lambda s: 38 + 3 * float(fgur(s * .06, 0, 0, 3)) + .1 * s * 0, 5, 1.6, .22, (), 2.2, 2) if False else None
    serit(U, 'su', lambda t: (-128 + 14 * math.sin(t * .016), t), 520, -620, 160, 13, -98.6); return {'sur': A, 'kule': K, 'dis': D, 'uzak-su': U}
def serp(r):
    L = []; n = 0
    while n < 3300:
        x, z = (r.uniform(-75, 90), r.uniform(-110, 110)) if n < 900 else (r.uniform(-520, 420), r.uniform(-560, 420)); h = z1(x, z)
        if yakinlik(YOL_, np.array(x), np.array(z))[0] < 4 or (-19 < x < 18 and -47 < z < 17) or (abs(z - 40) < 7 and -30 < x < 40) or math.hypot(x - 9.5, z - 55) < 6.5 or math.hypot(x + 9.2, z - 60) < 5.5 or (abs(x + 128) < 24 and h < -88) or (-60 < x < -12 and -30 < z < 66 and r.random() < .55): continue
        n += 1; L.append((r.choice((0, 1, 2, 3, 6, 0, 1, 4, 5, 11, 12)), x, z, r.uniform(8, 19) if n < 900 else r.uniform(11, 24), r.uniform(.72, 1.02)))
    for _ in range(3000):
        x, z = r.uniform(-18, 26), r.uniform(-42, 68); d = yakinlik(YOL_, np.array(x), np.array(z))[0]
        if d < 1.6 or abs(z - 40) < 4.5: continue
        L.append((r.choice(('ot', 'egrelti', 'ot', 'cicek')) if z > 15 else r.choice(('ot', 'ot', 'cicek')), x, z, r.uniform(.25, .7) if z > 15 else r.uniform(.15, .35), r.uniform(.85, 1.08)))
    return L
DURAK = [('serender', 5.4, z1(5.4, 51.6), 51.6), ('kopru', 0, 1.9, 40), ('sur', 3.2, z1(3.2, 18), 18), ('sapel', 7.2, SAPY, -.4), ('orta', 3.4, z1(3.4, -7.6), -7.6), ('burc', KX, z1(KX, -18.6), -18.6), ('oda', KX + .4, KY + KH, KZ), ('tepe', KX, KY + NK * KH, KZ - 2)]
