"""Akdeniz kentlerinin ortak parçaları: kesit uzatma, iki yüzlü duvar, sütun ve başlık, saçaklık, sütunlu cadde, büyük tiyatro, tapınak, dağınık mimari taşlar, arazi rengi."""
from yer_kit import *
KT = boya('#d2c8b3', 'kirectasi'); KS = boya('#cdc2aa', 'kesme'); MR = boya('#e0d9cb', 'mermer'); ML = boya('#c4b699', 'moloz'); TG = boya('#c08a6c', 'tugla'); DS = boya('#c9c0ae', 'doseme'); GR = boya('#a9a39a', 'mermer'); YL = boya('#c9b58f', 'kum')

def profil(B, mat, x0, x1, P, uc=True, adim=5.0):
    """Kapalı (z, y) kesiti x0→x1 boyunca uzatır"""
    n = len(P); al = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)); k = max(1, int(abs(x1 - x0) / adim)); X = np.linspace(x0, x1, k + 1); s = 0
    for a, b in zip(P, P[1:] + P[:1]):
        l = math.dist(a, b)
        if l < 1e-5: continue
        nz, ny = (b[1] - a[1]) / l, -(b[0] - a[0]) / l
        if al < 0: nz, ny = -nz, -ny
        for u, v in zip(X, X[1:]): c = V((u + v) / 2, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2); B.face(mat, [(u, a[1], a[0]), (v, a[1], a[0]), (v, b[1], b[0]), (u, b[1], b[0])], [(u, s), (v, s), (v, s + l), (u, s + l)], toward=c + V(0, ny, nz))
        s += l
    if uc:
        for x, t in ((x0, -1), (x1, 1)): B.face(mat, [(x, y, z) for z, y in P], toward=V(x + t * 999, P[0][1], P[0][0]))
def duv2(B, mat, L, y0, y1, d, acik=(), ustm=None, icm=None, som=None, uclar=True, adim=2.5, esik=True):
    """İki yüzlü, kalınlığı d olan duvar: ön yüzü z=0 (+z'ye bakar), x: 0..L. y1 sayı ya da x'in işlevi"""
    f1 = y1 if callable(y1) else (lambda x: y1); f0 = y0 if callable(y0) else (lambda x: y0); duvar(B, mat, L, y0, y1, acik, adim=adim); B.push(tr(L, 0, -d) @ ry(pi)); duvar(B, icm or mat, L, (lambda x: f0(L - x)) if callable(y0) else y0, (lambda x: f1(L - x)) if callable(y1) else y1, [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in acik], adim=adim); B.pop()
    [soge(B, som or mat, o, d, esik=esik and o['y0'] > (f0(o['x0']) + .02)) for o in acik]; n = max(1, int(L / adim)) if callable(y1) else 1; X = np.linspace(0, L, n + 1)
    for a, b in zip(X, X[1:]): B.face(ustm or mat, [(a, f1(a), 0), (b, f1(b), 0), (b, f1(b), -d), (a, f1(a), -d)], toward=V(a, 9999, 0))
    if uclar: [B.face(mat, [(x, f0(x), 0), (x, f0(x), -d), (x, f1(x), -d), (x, f1(x), 0)], toward=V(x + s * 99, 0, 0)) for x, s in ((0, -1), (L, 1))]
def baslik(B, mat, x, z, y, r, bh, tur='korint', inc=.86, n=32, m=8):
    """Sütun başlığı: y'den yukarı bh kadar"""
    if tur == 'dor': B.lathe(mat, [(r * inc, y), (r * 1.3, y + bh * .55), (r * 1.34, y + bh * .6)], (x, 0, z), 20); B.box(mat, (x, y + bh * .8, z), (r * 2.8, bh * .4, r * 2.8)); return
    if tur == 'ion':
        B.lathe(mat, [(r * inc, y), (r * 1.12, y + bh * .4), (r * 1.12, y + bh * .5)], (x, 0, z), 20); B.box(mat, (x, y + bh * .62, z), (r * 2.5, bh * .34, r * 1.95)); B.box(mat, (x, y + bh * .9, z), (r * 2.5, bh * .2, r * 2.3))
        for s in (-1, 1): B.cyl(mat, (x + s * r * 1.12, y + bh * .4, z), bh * .42, r * 2.1, 16, (pi / 2, 0, 0)); [B.cyl(mat, (x + s * r * 1.12, y + bh * .4, z + q * r * 1.06), bh * .16, r * .1, 10, (pi / 2, 0, 0)) for q in (-1, 1)]
        return
    can = lambda v: r * (inc + (1.36 - inc) * v ** 2.4)
    def kab(a, v): return r * max(0, *[(.09 + .3 * t ** 3) * math.sqrt(max(0, 1 - (2 * abs((a * 8 / (2 * pi) + f) % 1 - .5) / (.95 - .35 * t * t)) ** 2)) if 0 <= t <= 1 else 0 for f, t in ((0, v / .45), (.5, (v - .3) / .6))])
    P = [[(lambda R_: (x + R_ * cos(a), y + bh * .88 * v, z + R_ * sin(a)))(can(v) + kab(a, v)) for a in [i / n * 2 * pi for i in range(n + 1)]] for v in [j / m for j in range(m + 1)]]
    for j in range(m):
        for i in range(n): B.face(mat, [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], [(q / n * 2 * pi * r, g / m * bh) for q, g in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))], out=V(x, P[j][i][1], z), smooth=True)
    B.box(mat, (x, y + bh * .94, z), (r * 2.75, bh * .12, r * 2.75))
def kolon(B, mat, x, z, y0, h, r, tur='korint', kaide=True, yiv=False, seg=18, gov=None, kir=None, kab=True, kai=0., kmat=None):
    """Roma sütunu. h: kaide altından başlık üstüne; kir: bu yükseklikte kırık; kai: altındaki yüksek kaide (postament); kab: başlık var"""
    g = gov or mat; y = y0
    if kai: B.box(kmat or mat, (x, y + kai / 2, z), (r * 2.9, kai, r * 2.9)); B.box(kmat or mat, (x, y + kai - .06, z), (r * 3.2, .12, r * 3.2)); y += kai; h -= kai; kir = kir - kai if kir else kir
    t0 = 0
    if kaide: B.box(mat, (x, y + r * .15, z), (r * 2.75, r * .3, r * 2.75)); B.lathe(mat, [(r * 1.34, r * .3), (r * 1.4, r * .42), (r * 1.34, r * .54), (r * 1.14, r * .62), (r * 1.14, r * .72), (r * 1.24, r * .8), (r * 1.2, r * .92), (r * 1.02, r * .98)], (x, y, z), seg); t0 = r * .98
    bh = r * {'korint': 2.3, 'ion': 1.1, 'dor': .9}[tur]; ust_ = kir or (h - (bh if kab else 0)); R = lambda t: r * (1 - .14 * max(0, t - .3) ** 1.5 / .7 ** 1.5); H = h - bh; q = [t0 + (ust_ - t0) * i / 4 for i in range(5)]
    if yiv:
        n = 40; rr = lambda i: 1.0 if i % 2 else .93
        for a, b in zip(q, q[1:]):
            for i in range(n): u, w = i / n * 2 * pi, (i + 1) / n * 2 * pi; B.face(g, [(x + R(a / H) * rr(i) * cos(u), y + a, z + R(a / H) * rr(i) * sin(u)), (x + R(a / H) * rr(i + 1) * cos(w), y + a, z + R(a / H) * rr(i + 1) * sin(w)), (x + R(b / H) * rr(i + 1) * cos(w), y + b, z + R(b / H) * rr(i + 1) * sin(w)), (x + R(b / H) * rr(i) * cos(u), y + b, z + R(b / H) * rr(i) * sin(u))], [(u * r, a), (w * r, a), (w * r, b), (u * r, b)], out=V(x, y + a, z))
    else: B.lathe(g, [(R(a / H), a) for a in q], (x, y, z), seg)
    if kir: e = R(kir / H); B.lathe(g, [(e, kir), (e * .8, kir + r * .16), (e * .3, kir + r * .05), (0, kir + r * .2)], (x, y, z), seg)
    elif kab: baslik(B, mat, x, z, y + h - bh, r, bh, tur)
    else: B.lathe(g, [(R(ust_ / H), ust_), (0, ust_ + .01)], (x, y, z), seg)
def sacak(B, mat, x0, x1, y, r, H=None, w=None, dis=True, uc=True, yon=2):
    """Saçaklık (arşitrav, friz, korniş): ekseni z=0, altı y. r: sütun yarıçapı. Dönen: üst kot. yon: 2 iki yüzü işli, 1 yalnız +z yüzü"""
    H = H or r * 4.2; w = w or r * .92; k = H / 4.2; o = [(0, 0), (0, .5), (.06, .5), (.06, 1.05), (.12, 1.05), (.12, 1.6), (.24, 1.66), (.24, 1.85), (.04, 1.9), (.04, 2.75), (.16, 2.85), (.16, 3.15), (.3, 3.2), (.9, 3.3), (.94, 3.6), (1.12, 3.9), (1.16, 4.2)]
    S = [(w + a * k, y + b * k) for a, b in o]; T = [(-z, q) for z, q in S] if yon == 2 else [(-w, y), (-w, y + H)]; profil(B, mat, x0, x1, S + T[::-1], uc)
    if dis: n = max(1, int((x1 - x0) / (k * .62))); [B.box(mat, (x0 + (x1 - x0) * (i + .5) / n, y + 3.02 * k, s * (w + .3 * k)), ((x1 - x0) / n * .58, .26 * k, .3 * k), skip='tk' if s > 0 else 'tf') for i in range(n) for s in ((1, -1) if yon == 2 else (1,))]
    return y + H
def alinlik(B, mat, L, y, h, d, r=.4, z=0):
    """Üçgen alınlık: x: 0..L, ön yüzü z, derinlik d"""
    e = r * .5; kesit(B, mat, [(0, y), (L, y), (L / 2, y + h)], z - d, z - e)
    for s in (1, -1):
        a = math.atan2(h, L / 2) * s; l = math.hypot(h, L / 2) + e; B.push(tr(0 if s > 0 else L, y, z - d / 2) @ rz(a)); x0, x1 = (-e, l) if s > 0 else (-l, e); profil(B, mat, x0, x1, [(d / 2 - e, -.02), (d / 2 + e * .4, .0), (d / 2 + e * .5, r * .3), (d / 2 + e * 1.3, r * .7), (-d / 2 - e * .3, r * .7), (-d / 2, 0)]); B.pop()
def tapinak(B, x, z, yaw, y, nf, ns, ara, h, r, mat=None, pod=1.6, basm=7, tur='korint', yiv=False, durum=None, cella=True, ch=None, alin=True, celmat=None, prostil=0, saga=()):
    """Podyumlu tapınak; önü yerel +z, merkezi (x, z). durum(i, j): 't' tam, 'k' kırık, 'y' yok. Saçaklık yalnız iki tam sütun arasında. prostil: yalnız öndeki n sıra sütun"""
    mat = mat or MR; durum = durum or (lambda i, j: 't'); celmat = celmat or KS; W, D = (nf - 1) * ara, (ns - 1) * ara; B.push(yercer(x, z, yaw, y)); e = r * 1.9; ph = pod
    if pod:
        X, Z = W / 2 + e, D / 2 + e; P = lambda o, a, b: (o, a, b)
        for M, L in ((tr(0, 0, Z), 2 * X), (tr(0, 0, -Z) @ ry(pi), 2 * X), (tr(X, 0, 0) @ ry(pi / 2), 2 * Z), (tr(-X, 0, 0) @ ry(-pi / 2), 2 * Z)): B.push(M); profil(B, mat, -L / 2 - .12, L / 2 + .12, [(-.5, -1.5), (.12, -1.5), (.12, .2), (.02, .32), (0, .36), (0, pod - .3), (.1, pod - .2), (.14, pod - .02), (.14, pod), (-.5, pod)], True); B.pop()
        yatay(B, DS, [(-X + .4, -Z + .4), (X - .4, -Z + .4), (X - .4, Z - .4), (-X + .4, Z - .4)], pod); n = basm; sw = W + 2 * e - 1.4; [B.box(mat, (0, pod * (n - k) / (n + 1) / 2 - .4, Z + .14 + .32 * k + .16), (sw, pod * (n - k) / (n + 1) + .8, .32)) for k in range(n)]; [B.box(mat, (s * (sw / 2 + .35), pod / 2 - .4, Z + .14 + .16 * n), (.7, pod + .8, .32 * n)) for s in (-1, 1)]
    S = {}
    for j in range(ns):
        for i in range(nf):
            if (0 < i < nf - 1 and 0 < j < ns - 1) if not prostil else (j >= prostil or (0 < j and 0 < i < nf - 1)): continue
            t = durum(i, j); S[i, j] = t; px, pz = -W / 2 + i * ara, D / 2 - j * ara
            if t != 'y': kolon(B, mat, px, pz, ph, h, r, tur, True, yiv, kir=None if t == 't' else h * (.15 + .5 * ((i * 7 + j * 5) % 10) / 10))
    def kiris(p, q, M, a, b): B.push(M); sacak(B, mat, a, b, ph + h, r, dis=True); B.pop()
    for j in range(ns):   # yan cepheler
        for i in (0, nf - 1):
            if S.get((i, j)) == 't' and S.get((i, j + 1)) == 't': a, b = D / 2 - j * ara, D / 2 - (j + 1) * ara; B.push(tr(-W / 2 + i * ara, 0, 0) @ ry(pi / 2)); sacak(B, mat, -a, -b, ph + h, r); B.pop()
    for j in (0, ns - 1):
        for i in range(nf - 1):
            if S.get((i, j)) == 't' and S.get((i + 1, j)) == 't': B.push(tr(0, 0, D / 2 - j * ara)); sacak(B, mat, -W / 2 + i * ara - (r * .92 if i == 0 else 0), -W / 2 + (i + 1) * ara + (r * .92 if i == nf - 2 else 0), ph + h, r); B.pop()
        if alin and all(S.get((i, j)) == 't' for i in range(nf)): B.push(tr(-W / 2 - e * .6, 0, (D / 2 - j * ara)) @ (np.eye(4) if j == 0 else tr(W + e * 1.2, 0, 0) @ ry(pi))); alinlik(B, mat, W + e * 1.2, ph + h + r * 4.2, (W + 2 * e) * .2, r * 2.2, r, r * .9); B.pop()
    if cella:
        cw = W - 2 * ara * (nf > 4) if not prostil else W + r; z0 = -D / 2 + (ara if not prostil else 0); z1_ = D / 2 - ara * (1.6 if not prostil else prostil - .3); H = ch or h; L = z1_ - z0; hh = (lambda q: ph + H) if not callable(H) else H; o = dict(x0=cw / 2 - 1.3, x1=cw / 2 + 1.3, y0=ph, y1=ph + min(4.6, h * .7)); F = lambda s: (lambda q: hh(q + s))
        B.push(tr(-cw / 2, 0, z1_))
        if hh(cw / 2) > o['y1'] + .3: duv2(B, celmat, cw, ph - .02, F(0), .8, [o], adim=.8); soveler(B, mat, o, .35, .08, alt=False)
        else: [(B.push(tr(a, 0, 0)), duv2(B, celmat, cw / 2 - 1.3, ph - .02, F(a), .8, adim=.8), B.pop()) for a in (0, cw / 2 + 1.3)]
        B.pop(); B.push(tr(cw / 2, 0, z0) @ ry(pi)); duv2(B, celmat, cw, ph - .02, F(3), .8, adim=.8); B.pop(); [(B.push(tr(s * cw / 2, 0, (z0 + .8) if s < 0 else (z1_ - .8)) @ ry(s * pi / 2)), duv2(B, celmat, L - 1.6, ph - .02, F(7 + s * 5), .8, adim=.8), B.pop()) for s in (-1, 1)]
    B.pop(); return ph + h
def devrik(B, mat, x, z, y, r, L, yaw=0, eg=0., seg=16):
    """Yere devrilmiş sütun gövdesi ya da tambur"""
    B.push(yercer(x, z, yaw, y + r * .78) @ rx(pi / 2 + eg)); B.lathe(mat, [(0, -L / 2), (r * 1.0, -L / 2), (r * .97, 0), (r * .93, L / 2), (0, L / 2)], (0, 0, 0), seg); B.pop()
def bloklar(B, z1, yer_, n, tohum=0, mat=(KT, KS, MR), r=.35):
    """Dağınık mimari parçalar: blok, saçaklık parçası, tambur, başlık. yer_(rnd) → (x, z) ya da None"""
    q = random.Random(tohum)
    for i in range(n):
        p = yer_(q)
        if p is None: continue
        x, z = p; y = z1(x, z); m = q.choice(mat); t = q.random(); yaw = q.uniform(0, 6.3)
        if t < .52: a, b, c = q.uniform(.6, 1.5), q.uniform(.4, .75), q.uniform(.5, .9); B.push(yercer(x, z, yaw, y + b * .32)); B.box(m, (0, 0, 0), (a, b, c), (q.uniform(-.12, .12), 0, q.uniform(-.12, .12))); B.pop()
        elif t < .7: k = r * q.uniform(.7, 1.1); B.push(yercer(x, z, yaw, y - .08) @ rz(q.uniform(-.08, .08))); sacak(B, m, -q.uniform(.5, .9), q.uniform(.5, .9), 0, k, k * 2.6, dis=False); B.pop()
        elif t < .92: devrik(B, m, x, z, y, r * q.uniform(.75, 1.1), q.uniform(.7, 2.8), yaw, q.uniform(-.05, .05))
        else: B.push(yercer(x, z, yaw, y - .1) @ rx(q.uniform(-.25, .25))); baslik(B, m, 0, 0, 0, r, r * 2.2); B.pop()
def cadde(B, z1, a, b, ara, h, r, durum, mat=None, gov=None, tur='korint', kai=0., yiv=False, y=None, H=None, dis=True, yon=1):
    """a→b sütun dizisi. durum: harf dizisi, her sütun için t (tam ve saçaklıklı), s (tam, saçaksız), b (başlıksız), k (kırık), d (yalnız kaide), . (yok)"""
    mat = mat or MR; M, L = cerceve(a, b); n = int(L / ara) + 1; p = [np.array(a) + (np.array(b) - np.array(a)) * i * ara / L for i in range(n)]; D = [durum[i % len(durum)] for i in range(n)]; Y_ = [z1(*q) if y is None else y for q in p]; yy = lambda i: Y_[i] - .06
    for i, (q, d) in enumerate(zip(p, D)):
        if d == '.': continue
        if d == 'd': B.box(mat, (q[0], yy(i) + r * .15 + kai / 2, q[1]), (r * 2.8, r * .3 + kai, r * 2.8)); B.lathe(mat, [(r * 1.38, r * .3), (r * 1.38, r * .55), (r * 1.1, r * .7), (0, r * .72)], (q[0], yy(i) + kai, q[1]), 16); continue
        kolon(B, mat, q[0], q[1], yy(i), h, r, tur, True, yiv, gov=gov, kai=kai, kab=d in 'ts', kir=(h * (.22 + .5 * ((i * 7) % 11) / 11) + kai) if d == 'k' else None)
    for i in range(n - 1):
        if D[i] == 't' and D[i + 1] == 't': B.push(cerceve(tuple(p[i]), tuple(p[i + 1]))[0] @ tr(0, yy(i) + h, 0)); e = (yy(i + 1) - yy(i)) / ara; B.push(np.array([[1, 0, 0, 0], [e, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])); sacak(B, mat, 0 if i and D[i - 1] == 't' else -r, ara if i + 2 < n and D[i + 2] == 't' else ara + r, 0, r, H, dis=dis); B.pop(); B.pop()
class Tiyatro:
    """Büyük tiyatro. Yerel: oturma yeri -z yanında, sahne +z. aci: yarım daireyi aşan açı (radyan). kat: her kuşaktaki sıra sayısı"""
    def __init__(s, cx, cz, yaw, y, R0, kat, RS=.72, HS=.40, PO=1.1, asa=.12, diaz=2.0, dh=1.0, on=1.1):
        s.cx, s.cz, s.yaw, s.y, s.R0, s.kat, s.RS, s.HS, s.PO, s.asa, s.diaz, s.dh = cx, cz, yaw, y, R0, kat, RS, HS, PO, asa, diaz, dh; s.S = []; R, h = R0 + on, PO; s.D = []; s.on = on
        for q, n in enumerate(kat):
            if q: s.D.append((R, R + diaz, h)); R += diaz; h += dh
            for i in range(n): s.S.append((R, h, q)); R += RS; h += HS
        s.R1, s.H = R, h; s.rr = np.array([0, R0, R0 + .01] + [p[0] + e for p in s.S for e in (0,)] + [R]); 
    def yerel(s, x, z): c, n = math.cos(s.yaw), math.sin(s.yaw); X, Z = x - s.cx, z - s.cz; return X * c - Z * n, X * n + Z * c
    def dunya(s, u, v): c, n = math.cos(s.yaw), math.sin(s.yaw); return s.cx + u * c + v * n, s.cz - u * n + v * c
    def zemin(s, h, x, z, dolgu=6.0, on_=14, tepe=True):
        """h arazisini tiyatroya uydurur: sıraların altında çukur, üst kenarda tepe kotu, sahne önünde düz"""
        u, v = s.yerel(np.asarray(x, float), np.asarray(z, float)); R = np.hypot(u, v); a = np.arctan2(-v, u); ic = ((a > -s.asa) & (a < pi + s.asa) | (a + 2 * pi < pi + s.asa)); K = np.array([p[0] for p in s.S]); Hh = np.array([p[1] for p in s.S]); t = np.where(R < s.R0 + s.on, 0, np.interp(R, K, Hh)) - .9 * (R > s.R0 - .2) * (R < s.R1 + .4) * 1.0
        g = s.y + t; o = np.where(ic & (R < s.R1 + .5), g, h)
        if tepe: k = yumusak((s.R1 + dolgu - R) / dolgu) * ic * (R >= s.R1 + .5); o = np.maximum(o, k * (s.y + s.H - .3) + (1 - k) * h) if tepe == 1 else np.where(ic & (R >= s.R1 + .5), k * (s.y + s.H - .3) + (1 - k) * h, o)
        sah = ~ic & (R < s.R1 + 2) & (v < on_); return np.where(sah | (R <= s.R0 + .3), s.y - .03, o)
    def ciz(s, B, sm=None, zm=None, wm=None, merd=9, n=84, yik=0., tohum=0, giris=3, kanat=True, arkad=0, mz=.9):
        """Oturma yeri. merd: ışınsal merdiven sayısı; yik: üst sıraların yıkıklığı 0..1; kanat: yan destek duvarları"""
        sm, zm, wm = sm or KT, zm or DS, wm or KS; r = random.Random(tohum); a0, a1 = -s.asa, pi + s.asa; A = np.linspace(a0, a1, n + 1); P = lambda R, a, h: (R * cos(a), h, -R * math.sin(a)); MD = np.linspace(a0 + .5 / s.R0 * 1.4, a1 - .5 / s.R0 * 1.4, merd); N = len(s.S); var = lambda i, a: not yik or (i / N) + .55 * float(gur(cos(a) * 2.6, math.sin(a) * 2.6, i * .12, tohum)) * yik < 1.12 - .5 * yik + r.uniform(-.02, .02)
        B.push(yercer(s.cx, s.cz, s.yaw, s.y)); yatay(B, zm, [(s.R0 * cos(t), -s.R0 * math.sin(t)) for t in A[::2]], .02)
        def dik(m, R, h0, h1, a, b, yon=0): B.face(m, [P(R, a, h0), P(R, b, h0), P(R, b, h1), P(R, a, h1)], [(a * R, h0), (b * R, h0), (b * R, h1), (a * R, h1)], toward=V(0, h0, 0) if not yon else V(*P(R * 9, (a + b) / 2, h0)))
        def yat(m, Ra, Rb, h, a, b): B.face(m, [P(Ra, a, h), P(Ra, b, h), P(Rb, b, h), P(Rb, a, h)], [(a * Ra, Ra), (b * Ra, Ra), (b * Ra, Rb), (a * Ra, Rb)], toward=V(0, 999, 0))
        for a, b in zip(A, A[1:]):
            dik(sm, s.R0, -.3, s.PO, a, b); yat(zm, s.R0, s.R0 + s.on, s.PO, a, b)
            for R, Rb, h in s.D: yat(zm, R, Rb, h, a, b); dik(sm, Rb, h, h + s.dh, a, b)
            on = 1
            for i, (R, h, q) in enumerate(s.S):
                if not (on and var(i, (a + b) / 2)): on = 0; continue
                dik(sm, R + .09, h - .02, h + s.HS - .11, a, b); dik(sm, R, h + s.HS - .11, h + s.HS, a, b); yat(sm, R, R + s.RS + .1, h + s.HS, a, b)
                if yik and i > 2: [B.face(sm, [P(R, t, h - .35), P(R + s.RS, t, h - .35), P(R + s.RS, t, h + s.HS), P(R, t, h + s.HS)], toward=V(*P(R, t + w * .5, h))) for t, w in ((a, -1), (b, 1))]; dik(sm, R + s.RS + .1, h - .3, h + s.HS, a, b, 1)
        for t in MD:
            for i, (R, h, q) in enumerate(s.S):
                if var(i, t) and not (q and s.S[i - 1][2] != q): B.push(tr(*P(R - .18, t, h)) @ ry(t - pi / 2)); B.box(sm, (0, s.HS / 4, .0), (mz, s.HS / 2, .37)); B.pop()
            for R, Rb, h in s.D: dH = s.dh + s.HS; k_ = max(2, math.ceil(dH / .36)); [(B.push(tr(*P(Rb - .3 * (k_ - j) + .15, t, h)) @ ry(t - pi / 2)), B.box(sm, (0, dH * j / k_ / 2, 0), (1.1, dH * j / k_, .31)), B.pop()) for j in range(1, k_)]
        if giris and s.PO > .5:
            k_ = max(2, math.ceil(s.PO / .36))
            for t in MD[np.linspace(0, merd - 1, giris + 2).astype(int)[1:-1]]: [(B.push(tr(*P(s.R0 - .3 * (k_ - j) + .15, t, 0)) @ ry(t - pi / 2)), B.box(sm, (0, s.PO * j / k_ / 2, 0), (1.3, s.PO * j / k_, .31)), B.pop()) for j in range(1, k_)]
        if kanat:
            for t, w in ((a0, -1), (a1, 1)):   # yan destek duvarı: sıraların altını kapatır
                e = .55; T_ = V(*P(s.R1 / 2, t + w * 1.2, 0)); Q = [(s.R0, s.PO), (s.R0 + s.on, s.PO)] + [p for (R, h, q) in s.S for p in ((R, h + s.HS), (R + s.RS, h + s.HS))]
                for (Ra, ha), (Rb, hb) in zip(Q, Q[1:]): (Rb - Ra > .01) and B.face(wm, [P(Ra, t, -1.2), P(Rb, t, -1.2), P(Rb, t, hb), P(Ra, t, hb)], [(Ra, -1.2), (Rb, -1.2), (Rb, hb), (Ra, hb)], toward=T_)
        B.pop()
CIMTON = (1.06, 1.18, .76)
def akrenk(yolu, kiyi=2.0, yesil=.5, ot=('#6f7d42', '#a29a5c'), tas='#b3a48a', yol_='#c0ad88', uz=('#5c7440', 160, 300), kumr='#d8c69c', kayak=(.84, .16), dokut=None):
    """Akdeniz arazisi: kuru ot, kireçtaşı yamaç, makilik uzaklar. dokut: zemin dokusunun kendi tonu (CIMTON); verilirse renkten bölünür ki çim fosforlu görünmesin"""
    def renk(x, z, y, ny):
        n = np.clip(.5 + .6 * fgur(x * .05, z * .05, 0, 1) + .25 * fgur(x * .4, z * .4, 0, 2), 0, 1); g = karis(linr(ot[0]), linr(ot[1]), np.clip(n + .5 - yesil, 0, 1)); g = karis(g, linr(tas), yumusak((kayak[0] - ny) / kayak[1]) * .9)
        if kiyi is not None: g = karis(g, linr(kumr), yumusak((kiyi - y) / 1.0) * (ny > .75))
        g = karis(g, linr(uz[0]), yumusak((np.hypot(x, z) - uz[1]) / uz[2]) * .7); g = karis(g, linr(yol_), yumusak((.8 + .6 * n - yolu(x, z)) / .9) * .85) if yolu else g; return g if dokut is None else [np.clip(q * .85 / d, 0, 1) for q, d in zip(g, dokut)]
    return renk
def noktalar(r, n, kutu, uygun):
    """Kutuda rastgele, uygun(x, z) koşulunu sağlayan noktalar"""
    L = []
    for _ in range(n):
        x, z = r.uniform(kutu[0], kutu[1]), r.uniform(kutu[2], kutu[3])
        if uygun(x, z): L.append((x, z))
    return L
sf = lambda f: (lambda x, z: float(f(np.array(float(x)), np.array(float(z)))))
def icinde(x, z, P):
    """Nokta çokgenin içinde mi (numpy)"""
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.zeros(np.broadcast(x, z).shape, bool)
    for (a, b), (c, d) in zip(P, P[1:] + P[:1]): r ^= ((b > z) != (d > z)) & (x < (c - a) * (z - b) / ((d - b) if d != b else 1e-9) + a)
    return r
def cokuz(x, z, P):
    """Çokgene işaretli uzaklık (içeride eksi)"""
    d = yakinlik(np.array(P + P[:1], float), x, z)[0]; return np.where(icinde(x, z, P), -d, d)
def nisduv(B, mat, L, y0, y1, d, acik=(), icm=None, som=None, ustm=None, uclar=True, adim=2.5, esik=True):
    """İki yüzlü duvar; acik öğesinde 'kor': k varsa delik değil, k derinliğinde niş olur"""
    f1 = y1 if callable(y1) else (lambda x: y1); duvar(B, mat, L, y0, y1, acik, adim=adim); B.push(tr(L, 0, -d) @ ry(pi)); duvar(B, icm or mat, L, y0, (lambda x: f1(L - x)) if callable(y1) else y1, [dict({k: v for k, v in o.items() if k != 'kor'}, x0=L - o['x1'], x1=L - o['x0']) for o in acik if not o.get('kor')], adim=adim); B.pop()
    for o in acik:
        k = o.get('kor'); soge(B, som or mat, o, k or d, esik=bool(k) or (esik and o['y0'] > y0 + .02))
        if k: K = kenar(o); [B.face(som or mat, [(a, o['y0'], -k), (b, o['y0'], -k), (b, ust(o, b), -k), (a, ust(o, a), -k)], toward=V((a + b) / 2, o['y0'] + 1, 99)) for a, b in zip(K, K[1:])]
    n = max(1, int(L / adim)); X = sorted({round(L * i / n, 4) for i in range(n + 1)} | {round(x, 4) for o in acik for x in kenar(o)}) if callable(y1) else [0, L]; [B.face(ustm or mat, [(a, f1(a), 0), (b, f1(b), 0), (b, f1(b), -d), (a, f1(a), -d)], toward=V(a, 9999, 0)) for a, b in zip(X, X[1:])]
    if uclar: [B.face(mat, [(x, y0, 0), (x, y0, -d), (x, f1(x), -d), (x, f1(x), 0)], toward=V(x + s * 99, 0, 0)) for x, s in ((0, -1), (L, 1))]
def aedikula(B, mat, x, y, w, h, r=.26, z=1.0, al=True, tur='korint', kai=.8, kol='tt', yay=False):
    """Duvarın önünde iki sütunlu küçük tapınak cephesi; duvar yüzü z=0, sütunlar z'de; al: üçgen alınlık"""
    for s, d in zip((-1, 1), kol): d != '.' and kolon(B, mat, x + s * w / 2, z, y, h, r, tur, True, False, 14, kai=kai, kab=d == 't', kir=None if d == 't' else h * .45)
    if kol == 'tt':
        H = r * 3.4; B.push(tr(0, 0, z)); sacak(B, mat, x - w / 2 - r, x + w / 2 + r, y + h, r, H); B.pop()
        for s in (-1, 1): B.push(tr(x + s * w / 2, 0, 0) @ ry(-pi / 2)); sacak(B, mat, 0, z - r, y + h, r, H, dis=False, uc=False); B.pop()
        if al: B.push(tr(x - w / 2 - r * 1.8, 0, z + r * .7)); alinlik(B, mat, w + r * 3.6, y + h + H, (w + r * 3) * .22, z + r * .6, r * .8); B.pop()
def supur(B, mat, prof, yol, nor, uv=1.0, ic=(0, 9999, 0), yuz=None):
    """Açık (o, y) kesitini yol boyunca süpürür; o, nor yönünde. yuz: her kesit parçası için bakış yönü (do, dy) listesi"""
    s = 0
    for (p, n), (q, m) in zip(zip(yol, nor), list(zip(yol, nor))[1:]):
        l = math.dist(p, q); t = 0; f = lambda P, N, o: (P[0] + N[0] * o, P[1] + N[1] * o)
        for i, (a, b) in enumerate(zip(prof, prof[1:])):
            w = math.dist(a, b)
            if w < 1e-6: continue
            A, B_, C, D = f(p, n, a[0]), f(q, m, a[0]), f(q, m, b[0]), f(p, n, b[0]); do, dy = yuz[i] if yuz else (-(b[1] - a[1]) / w, (b[0] - a[0]) / w); c = V((A[0] + C[0]) / 2, (a[1] + b[1]) / 2, (A[1] + C[1]) / 2)
            B.face(mat if isinstance(mat, str) else mat[i], [(A[0], a[1], A[1]), (B_[0], a[1], B_[1]), (C[0], b[1], C[1]), (D[0], b[1], D[1])], [(s, t), (s + l, t), (s + l, t + w), (s, t + w)], toward=c + V(n[0] * do, dy, n[1] * do) * .5); t += w
        s += l
def stadyum(B, cx, cz, yaw, y, R=17, L=60, N=11, RS=.63, HS=.436, PO=1.1, gez=3.0, merd=6.0, tonoz_=5.7, sm=None, wm=None, yik=.25, tohum=0, dis=True, kapali=True):
    """U biçimli stadyum: kapalı uç yerel -z, açık uç +z; arena x ±R, z 0..L. Dışta kemerli dükkânlar. Dönen: dış yarıçap"""
    sm, wm = sm or KT, wm or KS; r = random.Random(tohum); B.push(yercer(cx, cz, yaw, y)); m = 26; A = np.linspace(pi, 2 * pi, m + 1) if kapali else []; nl = max(4, int(L / 3)); Y = [(-R, L - i * L / nl) for i in range(nl)] + [(R * cos(a), R * math.sin(a)) for a in A] + [(R, (i + 1) * L / nl) for i in range(nl)]; NN = [(-1, 0)] * nl + [(cos(a), math.sin(a)) for a in A] + [(1, 0)] * nl
    if not kapali: Y = Y[:nl] + [(-R, 0), (R, 0)] + Y[nl:]; NN = NN[:nl] + [(-1, 0), (1, 0)] + NN[nl:]
    def pr(N_): P = [(0, -.4), (0, PO), (1.0, PO)] + [q for i in range(N_) for q in ((1.0 + i * RS, PO + i * HS + HS), (1.0 + (i + 1) * RS, PO + i * HS + HS))]; return P
    R1 = 1.0 + N * RS + gez; H = PO + N * HS; Hw = PO + (N - 4) * HS; DR = R1 - 1.0 - (N - 5) * RS; parca = [(i, i + 1) for i in range(len(Y) - 1) if kapali or i != nl]
    for i, j in parca:
        k = N if r.random() > yik else r.randint(N - 4, N - 1); P = pr(k); P += [(R1 - (N - k) * .2, PO + k * HS)]; supur(B, sm, P, [Y[i], Y[j]], [NN[i], NN[j]]); [B.face(sm, [(Y[e][0] + NN[e][0] * o, h, Y[e][1] + NN[e][1] * o) for o, h in [(0, -.4)] + P[1:] + [(P[-1][0], -.4)]], toward=V(Y[f][0] * 1.0 + (Y[e][0] - Y[f][0]) * 50, 1, Y[f][1] + (Y[e][1] - Y[f][1]) * 50)) for e, f in ((i, j), (j, i))]
        duz_ = dis and (j <= nl or i >= nl + (m if kapali else 1)); e = P[-1]; supur(B, wm, [e, (e[0], Hw), (R1, Hw)], [Y[i], Y[j]], [NN[i], NN[j]], yuz=[(1, 0), (0, 1)]) if duz_ else e[0] < R1 - .05 and supur(B, sm, [e, (e[0], -.5)], [Y[i], Y[j]], [NN[i], NN[j]], yuz=[(1, 0)])
    yl = [0]; [yl.append(yl[-1] + math.dist(a, b)) for a, b in zip(Y, Y[1:])]
    for s in np.arange(merd / 2, yl[-1], merd):   # dikey merdivenler
        i = min(len(Y) - 2, int(np.searchsorted(yl, s)) - 1); f = (s - yl[i]) / (yl[i + 1] - yl[i]); p = [Y[i][q] * (1 - f) + Y[i + 1][q] * f for q in (0, 1)]; n = NN[i] if f < .5 else NN[i + 1]; a = math.atan2(-n[1], n[0]) - pi / 2
        for k in range(N - 1): o = 1.0 + k * RS - .16; B.push(tr(p[0] + n[0] * o, PO + k * HS, p[1] + n[1] * o) @ ry(a)); B.box(sm, (0, HS / 4, 0), (.8, HS / 2, .33)); B.pop()
    if dis:   # dış kemerler
        for sx in (-1, 1):
            n = int(L / (tonoz_ + 1.2)); w = L / n; x = sx * (R + R1)
            B.push(cerceve((x, 0), (x, L))[0] if sx < 0 else cerceve((x, L), (x, 0))[0]); hw = min(2.0, w / 2 - .6); O = [dict(x0=(i + .5) * w - hw, x1=(i + .5) * w + hw, y0=0, y1=Hw - .35 - hw, b='kemer', k=10) for i in range(n)]; duvar(B, wm, L, -.5, Hw, O, adim=3)
            for o in O: soge(B, wm, o, DR, esik=False); K = kenar(o); [B.face(wm, [(a, 0, -DR), (b, 0, -DR), (b, ust(o, b), -DR), (a, ust(o, a), -DR)], toward=V(a, 1, 99)) for a, b in zip(K, K[1:])]; yatay(B, 'toprak', [(o['x0'], 0), (o['x1'], 0), (o['x1'], -DR), (o['x0'], -DR)], .02)
            B.pop()
        if kapali: supur(B, wm, [(R1, H), (R1, -.5)], [Y[i] for i in range(nl, nl + m + 1)], [NN[i] for i in range(nl, nl + m + 1)], yuz=[(1, 0)])
    B.pop(); return R + R1
def silindir(B, mat, x, z, y, R, h, d=1.2, n=28, pen=(), tepe=None, dip=1.5, kus=()):
    """Yuvarlak kule/duvar halkası. h: sayı ya da açı → yükseklik; pen: [(dilim, y0, y1, genişlik)]; kus: silme yükseklikleri [(y, çıkma)]"""
    hf = h if callable(h) else (lambda a: h); A = [i / n * 2 * pi for i in range(n + 1)]; p = lambda r, a: (x + r * cos(a), z + r * math.sin(a))
    for i, (a, b) in enumerate(zip(A, A[1:])):
        for r, s in ((R, 1), (R - d, -1)):
            M, L = cerceve(*((p(r, b), p(r, a)) if s > 0 else (p(r, a), p(r, b))), y); ha, hb = (hf(b), hf(a)) if s > 0 else (hf(a), hf(b)); O = [dict(x0=L / 2 - w / 2, x1=L / 2 + w / 2, y0=u, y1=v) for k, u, v, w in pen if k == i]; B.push(M); duvar(B, mat, L, -dip if s > 0 else 0, (lambda q: ha + (hb - ha) * q / L) if ha != hb else ha, O, adim=9, uv=None); s > 0 and [soge(B, mat, o, d) for o in O]; B.pop()
        (u0, w0), (u1, w1), (v0, t0), (v1, t1) = p(R, a), p(R, b), p(R - d, a), p(R - d, b); B.face(mat, [(u0, y + hf(a), w0), (u1, y + hf(b), w1), (v1, y + hf(b), t1), (v0, y + hf(a), t0)], toward=V(x, y + 9999, z))
        for q, c in kus:
            if q < min(hf(a), hf(b)): B.push(np.eye(4)); [B.face(mat, [(*p(ra, a)[:1], y + ya, p(ra, a)[1]), (p(ra, b)[0], y + ya, p(ra, b)[1]), (p(rb, b)[0], y + yb, p(rb, b)[1]), (p(rb, a)[0], y + yb, p(rb, a)[1])], toward=V(p(R * 3, (a + b) / 2)[0], y + ya + t, p(R * 3, (a + b) / 2)[1])) for ra, ya, rb, yb, t in ((R - .05, q - .25, R + c, q, -9), (R + c, q, R + c, q + .25, 0), (R + c, q + .25, R - .05, q + .25, 999))]; B.pop()
def yikik(y, g=1.0, f=.35, t=0, taban=0): return lambda q: max(taban, y + g * float(gur(q * f, t * 3.7, 0, t)))
def yduv(B, a, b, h, t, O=(), mat=None, ic=None, y=0, s=1, am=1.0, som=None, ustm=None, f=.4, dip=1, adim=1.2):
    """a→b duvar, dış yüzü cerceve kuralıyla. h: yükseklik; am: üst kenarın yıkıklığı (0: düz). O: (orta, genişlik, yükseklik[, niş derinliği, taban, biçim])"""
    M, L = cerceve(a, b, y); B.push(M); o = [dict(dict(x0=q[0] - q[1] / 2, x1=q[0] + q[1] / 2, y0=q[4] if len(q) > 4 else 0, y1=q[2], b=q[5] if len(q) > 5 else 'kemer'), **({'kor': q[3]} if len(q) > 3 and q[3] else {})) for q in O]; g = yikik(h, am, f, s)
    ac = max([ust(q, (q['x0'] + q['x1']) / 2) + .4 for q in o], default=.3); hb = max(ac, h - am * .9) if am else h; m = mat or KS; nisduv(B, m, L, -dip, hb, t, o, ic or m, som or m, ustm or ML, adim=adim if t < .3 else 2.5)
    if am: tasust(B, (m, m, boya('#b9ae99', m.split('@')[0])) if 'mermer' not in m else m, L, hb, g, t, *((.5, 1.3) if t > .85 else (.3, .8)), s)
    B.pop()
def tasust(B, mat, L, y0, h, t, sira=.62, boy=1.5, tohum=0, z=0):
    """Yıkık kesme taş duvarın üstü: y0 kotundan h(x)'e kadar tek tek taş sıraları (düzgün eğri yerine basamaklı kırık kenar)"""
    r = random.Random(tohum); n = max(1, round(L / boy)); w = L / n; ren = [boya(''.join('%02x' % int(int(m.split('@')[1][q:q + 2], 16) * (.72 if m.startswith('andezit') else 1)) for q in (0, 2, 4)), 'tas') if '@' in m and m.split('@')[0] in ('kesme', 'kirectasi', 'andezit') else m for m in (mat if isinstance(mat, (list, tuple)) else [mat])]
    alt = [(0, L)]
    for k in range(14):
        yeni = []
        for i in range(-1, n):
            a, b = max(0, w * (i + .5 * (k % 2))), min(L, w * (i + 1 + .5 * (k % 2)))
            if b - a < .1 or y0 + sira * (k + .6) > h((a + b) / 2) or sum(max(0, min(b, q) - max(a, p)) for p, q in alt) < .7 * (b - a): continue
            yeni.append((a, b)); B.box(ren[r.randrange(len(ren))], ((a + b) / 2, y0 + sira * (k + .5), z - t / 2 + r.uniform(-.02, .02)), (b - a - .012, sira - .008, t - .02))
        alt = yeni
def figur(x, s, kol, bac, eg=0, olc=1.0, y=0, etek=False):
    """Kabartma için insan (kabart parçaları). s: yüzünün yönü; kol: (dirsek x, y, el x, y); bac: (ön ayak x, ön diz x, arka ayak x, arka diz x)"""
    K = [(x, 1.02, x + eg, 1.45, .17, .2, .26), (x + eg * 1.3, 1.78, x + eg * 1.3, 1.82, .12, .12, .28), (x + s * bac[0], .08, x + s * bac[1], .5, .07, .09, .2), (x + s * bac[1], .5, x, 1.0, .1, .14, .24), (x - s * bac[2], .08, x - s * bac[3], .5, .07, .09, .2), (x - s * bac[3], .5, x, 1.0, .1, .14, .24), (x + eg + s * .15, 1.52, x + s * kol[0], kol[1], .08, .065, .27), (x + s * kol[0], kol[1], x + s * kol[2], kol[3], .06, .05, .28), (x + eg - s * .16, 1.5, x - s * .3, 1.2, .075, .06, .22)] + ([(x - .22 + .11 * i, .1, x - .13 + .065 * i, 1.0, .055, .05, .2 + .02 * (i % 2)) for i in range(5)] if etek else [])
    return [(x + (a - x) * olc, y + b * olc, x + (c - x) * olc, y + d * olc, e * olc, f * olc, h * olc) for a, b, c, d, e, f, h in K]
def palmiye(B, x, z, y, h=9, tohum=0):
    """Palmiye: halkalı gövde, kemer gibi sarkan yapraklar"""
    r = random.Random(tohum); B.push(yercer(x, z, r.uniform(0, 6), y)); B.lathe(boya('#8a7a62', 'eski-ahsap'), [(.34, -.3), (.27, .5), (.21, h * .5), (.2, h - .2), (.3, h), (0, h + .3)], (0, 0, 0), 10)
    for i in range(26):
        a = i * 2.4; e = .95 - 1.5 * (i / 26); L = r.uniform(2.6, 3.3); P = [(L * t * cos(e * .6) * (1 - .1 * t), h + .1 + L * (math.sin(e) * t - .62 * t * t)) for t in (0, .35, .7, 1)]; ca, sa = cos(a), math.sin(a)
        for j in range(3):
            (ra, ya), (rb, yb) = P[j], P[j + 1]; wa, wb = (.12, .42, .36, .04)[j], (.12, .42, .36, .04)[j + 1]
            for s in (-1, 1): B.face('yesil', [(ra * ca, ya, ra * sa), (rb * ca, yb, rb * sa), (rb * ca - s * sa * wb, yb - wb * .5, rb * sa + s * ca * wb), (ra * ca - s * sa * wa, ya - wa * .5, ra * sa + s * ca * wa)], toward=V(ra * ca, h + 99, ra * sa))
    B.pop()
def burgu(B, mat, x, z, y0, y1, r, tur=.55, yiv=14):
    """Burgu yivli sütun gövdesi"""
    n, m = yiv * 4, 12; rr = lambda i, j: r * (1 - .1 * j / m) * (.9 + .1 * abs(math.sin(pi * i / 4)) ** .6); q = lambda i, j: (lambda a: (x + rr(i, j) * cos(a), y0 + (y1 - y0) * j / m, z + rr(i, j) * math.sin(a)))(2 * pi * (i / n + tur * j / m))
    for j in range(m):
        for i in range(n): B.face(mat, [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], [(a / n * 6.28 * r, b / m * (y1 - y0)) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))], out=V(x, y0 + (y1 - y0) * (j + .5) / m, z), smooth=True)
def bina(B, x, z, yaw, w, d, h, y=0, O={}, t=.7, mat=None, ic='siva', zem='doseme', tav=None, cati=1.8, sove=None, dip=1.0, tm='ahsap', alin=None, dis=False, sac=.35):
    """İçine girilen taş yapı. O: {'s' (ön, +z), 'e', 'n', 'w': [(orta, genişlik, y0, yükseklik, biçim)]} orta dışarıdan bakınca soldan ölçülür. tav: iç tavan yüksekliği; cati: beşik çatı yüksekliği (0: düz dam, dis: mazgallı)"""
    mat = mat or KS; tav = tav or h; B.push(yercer(x, z, yaw, y)); a, b = w / 2, d / 2; K = dict(s=((-a, b), (a, b)), n=((a, -b), (-a, -b)), e=((a, b - t), (a, -b + t)), w=((-a, -b + t), (-a, b - t)))
    for k, (p, q) in K.items():
        M, L = cerceve(p, q); B.push(M); of = t if k in 'ew' else 0; o = [dict(x0=c - v / 2 - of, x1=c + v / 2 - of, y0=y0, y1=y0 + hh, b=bi, k=14) for c, v, y0, hh, bi in O.get(k, ())]; duv2(B, mat, L, -dip, h, t, o, mat, ic, sove or mat, esik=True); [soveler(B, sove, q_, .22, .07, alt=q_['y0'] > .3) for q_ in o if sove]; B.pop()
    X, Z = a - t, b - t; yatay(B, zem, [(-X, -Z), (X, -Z), (X, Z), (-X, Z)], .02); B.face(tm, [(-X, tav, -Z), (X, tav, -Z), (X, tav, Z), (-X, tav, Z)], toward=V(0, 0, 0))
    if tm == 'ahsap': [B.box('koyuahsap', (0, tav - .1, q), (2 * X, .2, .18)) for q in np.arange(-Z + .8, Z - .3, 1.5)]
    if cati: besik(B, -a, a, -b, b, h, cati, sac, alin or mat) if w >= d else (B.push(ry(pi / 2)), besik(B, -b, b, -a, a, h, cati, sac, alin or mat), B.pop())
    else: B.box('doseme', (0, h - .1, 0), (2 * X + .1, .2, 2 * Z + .1))
    if dis:
        for p, q in ((( -a, b), (a, b)), ((a, b), (a, -b)), ((a, -b), (-a, -b)), ((-a, -b), (-a, b))): M, L = cerceve(p, q); n = max(2, int(L / 1.9)); B.push(M); B.box(mat, (L / 2, h + .3, -.25), (L - .02, .62, .5)); [B.box(mat, (L * (i + .5) / n, h + 1.0, -.25), (L / n * .58, .8, .5)) for i in range(n)]; B.pop()
    B.pop()
def amfora(B, x, z, y, h=.95, mat='seramik', egim=0, yaw=0, tip=0):
    """Çift kulplu sivri dipli amfora"""
    r = h * (.2, .16, .25)[tip % 3]; B.push(yercer(x, z, yaw, y) @ rz(egim)); B.lathe(mat, [(.02, 0), (r * .3, h * .1), (r * .85, h * .34), (r, h * .55), (r * .85, h * .68), (r * .36, h * .78), (r * .32, h * .93), (r * .46, h * .96), (r * .46, h), (r * .2, h)], (0, 0, 0), 12)
    for s in (-1, 1): B.tube(mat, [(s * r * .36, h * .92, 0), (s * r * .85, h * .93, 0), (s * r * .95, h * .85, 0), (s * r * .8, h * .69, 0)], h * .022, 5)
    B.pop()
def iskele(B, a, b, y=1.0, w=3.0, dip=-5, top=True):
    """Ahşap iskele a→b"""
    M, L = cerceve(a, b, y); B.push(M); B.box('koyuahsap', (L / 2, -.05, 0), (L, .02, w - .1)); n = int(L / .42); [B.box('eski-ahsap', (L * (i + .5) / n, 0, 0), (L / n - .05, .07, w)) for i in range(n)]; [B.box('eski-ahsap', (L / 2, -.13, s * (w / 2 - .3)), (L, .16, .16)) for s in (-1, 1)]; m = max(2, int(L / 3.2)); [B.lathe('eski-ahsap', [(.13, dip - y), (.12, .9 if top and k % 2 == 0 else -.05), (0, .95 if top and k % 2 == 0 else 0)], (L * k / (m - 1) * .98 + .1, 0, s * (w / 2 + .05)), 8) for k in range(m) for s in (-1, 1)]; B.pop()
def kupev(U, x, z, yaw, y, w, d, kat, r, m='beyaz', cam=True, dip=3):
    """Uzakta beyaz kıyı evi: düz damlı, pencereli (pencereler sıkıştırmanın ~12 cm adımında kaybolmasın diye öne taşar)"""
    U.push(yercer(x, z, yaw, y)); H = kat * 3; U.box(m, (0, (H - dip) / 2, 0), (w, H + dip, d)); U.box(m, (0, H + .3, 0), (w * .98, .6, d * .98)); k = max(2, int(w / 2.6))
    for j in range(kat): [U.box(CAMK, (w * ((i + .5) / k - .5), 1.6 + 3 * j, d / 2 + .1), (1.0, 1.3, .3), skip='k') for i in range(k) if not (i == 0 and j == 0)]
    if r.random() < .4: U.box(m, (w * r.uniform(-.2, .2), H + 1.6, -d * .15), (w * .5, 2.6, d * .5))
    U.pop()
CAMK = boya('#5d7c8c', 'gri')
def kervansaray(B, x, z, yaw, y, X, Z, ax, az, K=3.9, mat=None, ad=None):
    """İki katlı, revaklı avlulu han. Yarı ölçüler X, Z (dış), ax, az (avlu); kapı yerel +z yüzünde"""
    mat = mat or KS; B.push(yercer(x, z, yaw, y)); H = 2 * K + .5; t = .9
    for k, (a, b) in enumerate((((-X, Z), (X, Z)), ((X, Z - t), (X, -Z + t)), ((X, -Z), (-X, -Z)), ((-X, -Z + t), (-X, Z - t)))):
        M, L = cerceve(a, b); B.push(M); n = int(L / 3.6); O = [dict(x0=L * (i + .5) / n - .35, x1=L * (i + .5) / n + .35, y0=K + 1.2, y1=K + 2.2) for i in range(n)]; O += [dict(x0=L / 2 - 1.6, x1=L / 2 + 1.6, y0=0, y1=3.0, b='kemer', k=16)] if not k else []
        if not k: O = [o for o in O if abs((o['x0'] + o['x1']) / 2 - L / 2) > 2.4 or o['y0'] < 1]
        duv2(B, mat, L, -1.5, H, t, O, KS, IC_, KS, uclar=not k % 2); [pencere(B, o, d=.4) for o in O if o['y0'] > 1]; B.box(KS, (L / 2, H - .7, .05), (L, .2, .2)); m = int(L / 1.5); [B.box(mat, (L * (i + .5) / m, H + .35, -.25), (L / m * .6, .7, .5)) for i in range(m)]
        if not k: soveler(B, KS, O[-1], .5, .14, alt=False); B.box('mermer', (L / 2, 5.8, .08), (2.0, .8, .12)); [B.box(boya('#8f8775', 'mermer'), (L / 2, 6.05 - .15 * i, .145), (1.6 - .15 * (i % 3), .035, .01)) for i in range(4)]
        B.pop()
    xo, zo = ax + 2.6, az + 2.6
    for lv in (0, K):
        for k, (a, b) in enumerate((((xo, zo), (-xo, zo)), ((xo, -zo), (xo, zo)), ((-xo, -zo), (xo, -zo)), ((-xo, zo), (-xo, -zo)))):
            M, L = cerceve(a, b, lv); B.push(M); n = max(3, int(L / 3)); O = [o for q in range(n) for o in (dict(x0=L * (q + .3) / n - .45, x1=L * (q + .3) / n + .45, y0=.02, y1=1.8, b='kemer'), dict(x0=L * (q + .74) / n - .3, x1=L * (q + .74) / n + .3, y0=.9, y1=1.9)) if not (k == 0 and lv == 0 and abs((o['x0'] + o['x1']) / 2 - L / 2) < 2.4)]
            if k == 0 and lv == 0: O.append(dict(x0=L / 2 - 1.6, x1=L / 2 + 1.6, y0=0, y1=3.0, b='kemer', k=16))
            duvar(B, IC_, L, 0, K, O, adim=2.2); [(kapi(B, o, d=.3) if o['y0'] < .1 else pencere(B, o, d=.3)) for o in O if o['y0'] > .001]; B.pop()
        for k, (a, b) in enumerate((((ax, az), (-ax, az)), ((ax, -az), (ax, az)), ((-ax, -az), (ax, -az)), ((-ax, az), (-ax, -az)))):
            M, L = cerceve(a, b, lv); n = max(3, round(L / 3.3)); s = L / n; B.push(M); [kemer(B, KS, i * s + .28, (i + 1) * s - .28, 0, 1.75, .56, et=.55, ayak=False, b='kemer') for i in range(n)]; [B.box(KS, (i * s, (K - .3) / 2, 0), (.58, K - .3, .58)) for i in range(n)]; B.box(KS, (L / 2, K - .16, 0), (L + .56, .34, .66)); lv and [korkuluk(B, [(i * s + .3, 0, 0), ((i + 1) * s - .3, 0, 0)], .95) for i in range(n)]; B.pop()
        for p in ((-xo, xo, az, zo), (-xo, xo, -zo, -az), (-xo, -ax, -az, az), (ax, xo, -az, az)): yatay(B, 'doseme' if not lv else 'parke', [(p[0], p[2]), (p[1], p[2]), (p[1], p[3]), (p[0], p[3])], lv + .02); B.face('ahsap', [(p[0], lv + K - .02, p[2]), (p[1], lv + K - .02, p[2]), (p[1], lv + K - .02, p[3]), (p[0], lv + K - .02, p[3])], toward=V(0, -99, 0))
    [B.face(IC_, [(s * 1.6, 0, zo), (s * 1.6, 0, Z - .8), (s * 1.6, 3.0, Z - .8), (s * 1.6, 3.0, zo)], toward=V(0, 1, zo + 1)) for s in (-1, 1)]; tonoz(B, IC_, -1.6, 1.6, zo - .05, Z - .8, 3.0, 'kemer', 16); yatay(B, 'doseme', [(-1.6, zo), (1.6, zo), (1.6, Z + .4), (-1.6, Z + .4)], .02)
    yatay(B, 'arnavut', [(-ax, -az), (ax, -az), (ax, az), (-ax, az)], .02); [yatay(B, 'doseme', [(p[0], p[2]), (p[1], p[2]), (p[1], p[3]), (p[0], p[3])], H - .6) for p in ((-X + .5, X - .5, az, Z - .5), (-X + .5, X - .5, -Z + .5, -az), (-X + .5, -ax, -az, az), (ax, X - .5, -az, az))]; [B.box(KS, c, s) for c, s in (((0, 2 * K + .05, az - .02), (2 * ax, .5, .3)), ((0, 2 * K + .05, -az + .02), (2 * ax, .5, .3)), ((ax - .02, 2 * K + .05, 0), (.3, .5, 2 * az)), ((-ax + .02, 2 * K + .05, 0), (.3, .5, 2 * az)))]
    B.lathe('mermer', [(1.5, 0), (1.5, .6), (1.62, .65), (1.62, .76), (1.3, .76), (1.28, .3), (0, .3)], (0, 0, 0), 8); B.lathe('su', [(1.29, .6), (0, .6)], (0, 0, 0), 8); B.pop()
IC_ = boya('#e2d8c4', 'siva')
