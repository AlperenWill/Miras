"""Edirne Selimiye Camii. Güney = +z (mihrap), kuzey = -z (avlu); kubbenin ortası (0, 0), avlu döşemesi y = 0.
Ölçüler: harim ve avlu dıştan yaklaşık 60 × 44 m, kubbe çapı 31,30 m, tepesi 42,25 m, minareler 70,89 m (kaynaklar docs/SELIMIYE.md). Öteki ölçüler kestirimdir."""
from yer_kit import *
gy.TILE.update({'img:nakis': 3.4, 'img:d-hali': 4.2, 'img:d-iznik': 1.6, 'img:d-kusak': 1.0, 'img:kubbe': 1.0, 'img:lale': 1.0}); gy.MATS.update({'img:kubbe': ('#8f88a0', .9, 0), 'img:nakis': ('#cdb99a', .9, 0), 'img:d-hali': ('#7c2d30', 1, 0), 'img:d-iznik': ('#b9c3cc', .3, 0), 'img:d-kusak': ('#4b66a0', .3, 0), 'img:lale': ('#c9c4b6', .6, 0)})
gy.TILE.update({'img:d-tas': 2.4, 'img:d-kirmizi': 1.0, 'img:d-beyaz': 1.0}); gy.MATS.update({'img:d-tas': ('#d8ccb2', .95, 0), 'img:d-kirmizi': ('#a4503f', .95, 0), 'img:d-beyaz': ('#e0d8c6', .95, 0)}); KT = KD = 'img:d-tas'; RE, KR = 'img:d-kirmizi', 'img:d-beyaz'; MER = boya('#f2ece0', 'mermer'); MK = boya('#dcd5c6', 'mermer'); NK, IZ, KU = 'img:nakis', 'img:d-iznik', 'img:d-kusak'; AH = boya('#d9c2a4', 'eski-ahsap'); AK = boya('#a88a6c', 'eski-ahsap')
A, S8, PR, YS, YT, RK = 15.9, 6.586, 1.7, 18.6, 26.2, 15.65; Z0 = .35; YG = 6.4; DY = -1.05
ISIK = {'ic': (4096, 40), 'esya': (2560, 40), 'dis': (3584, 32), 'avlu': (3584, 40), 'minare': (2048, 24), 'cevre': (2048, 24)}; GUNES = ((-.55, .62, .5), 3.0, (1, .95, .86)); TAVAN = 400; ADIM = .26; YASAK = {'koyu', 'su'}
W_ = (1, .96, .9); LAMBA = [(0, 23, 0, 2600, W_, 5)] + [(x, 9, z, 450, W_, 1.6) for x, z in ((-9, -9), (9, -9), (-9, 9), (9, 9), (0, 9), (0, -10))] + [(0, 10, 22, 450, W_, 1.4)] + [(s * 19.4, y, z, p, W_, .5) for s in (-1, 1) for y, p in ((3.6, 110), (11.5, 220)) for z in (-11.2, 0, 11.2)] + [(12, 11, 14, 160, W_, .6)]
kem = lambda c, r, y0, ys: dict(x0=c - r, x1=c + r, y0=y0, y1=ys, b='kemer', k=16)
def halka(B, c, r, ys, et, z, n=25, kay=None, M=(RE, KR), t=.0):
    """Almaşık renkli kemer taşları: düzlemin önünde ince bir halka"""
    kay = kay or (lambda x, y: 0.); P = lambda q, a: (lambda x, y: (x, y, z + kay(x, y)))(c - q * cos(a), ys + q * math.sin(a))
    for i in range(n):
        a, b = pi * i / n, pi * (i + 1) / n; m = (a + b) / 2; Q = [P(r, a), P(r, b), P(r + et, b), P(r + et, m), P(r + et, a)]; B.face(M[i % 2], Q, toward=V(c, ys, z + 99))
        if t: B.face(M[i % 2], [P(r + et, a), P(r + et, b), (*P(r + et, b)[:2], z - t), (*P(r + et, a)[:2], z - t)], out=V(c, ys, z))
def sivrihalka(B, o, et, z, n=15):
    """Sivri kemerin almaşık renkli taşları"""
    c = (o['x0'] + o['x1']) / 2; X = [c - (c - o['x0']) * cos(pi * i / n) for i in range(n + 1)]; P = [np.array([x, ust(o, x), z]) for x in X]; Q = []
    for i, p in enumerate(P): a, b = P[max(0, i - 1)], P[min(n, i + 1)]; t = (b - a) / np.linalg.norm(b - a); Q.append(p + et * np.array([-t[1], t[0], 0]))
    [B.face((RE, KR)[i % 2], [P[i], P[i + 1], Q[i + 1], Q[i]], toward=V(c, o['y1'], z + 99)) for i in range(n)]
def karin(B, c, r, ys, z, d, n=25, M=(RE, KR)):
    """Kemerin alt yüzü, almaşık renkli"""
    for i in range(n):
        a, b = pi * i / n, pi * (i + 1) / n; p, q = (c - r * cos(a), ys + r * math.sin(a)), (c - r * cos(b), ys + r * math.sin(b)); s = r * a; l = r * (b - a); B.face(M[i % 2], [(*p, z), (*q, z), (*q, z - d), (*p, z - d)], [(s, 0), (s + l, 0), (s + l, d), (s, d)], toward=V(c, ys, z - d / 2))
def cam(B, o, d=.4, sut=0, cer=KT, fil=True):
    """İçeriden görünen alçı pencere: ışıklı yüz, ince kayıtlar"""
    soge(B, cer, o, d); K = kenar(o); B.face('isik-beyaz', [(o['x0'], o['y0'], -d)] + [(x, ust(o, x), -d) for x in K] + [(o['x1'], o['y0'], -d)], toward=V((o['x0'] + o['x1']) / 2, o['y0'], 99))
    if not fil: return
    w, c = o['x1'] - o['x0'], (o['x0'] + o['x1']) / 2; n = max(2, round(w / .42)); h = ust(o, c) - o['y0']; [B.box(MK, (o['x0'] + w * i / n, (o['y0'] + ust(o, o['x0'] + w * i / n)) / 2, -d + .05), (.05, ust(o, o['x0'] + w * i / n) - o['y0'], .06), skip='tbk') for i in range(1, n)]
    m = max(2, round(h / .5)); [B.box(MK, (c, o['y0'] + h * j / m, -d + .05), ((w if o['y0'] + h * j / m < o['y1'] else 2 * math.sqrt(max(.01, (w / 2) ** 2 - (o['y0'] + h * j / m - o['y1']) ** 2))) - .02, .05, .06), skip='lrk') for j in range(1, m)]
def cam3(c, y0, ys, w=1.05, ar=1.6, n=3): return [dict(x0=c + (i - (n - 1) / 2) * ar - w / 2, x1=c + (i - (n - 1) / 2) * ar + w / 2, y0=y0, y1=ys + (.55 if n == 3 and i == 1 else 0), b='kemer') for i in range(n)]
kose = [(k + .5) * pi / 4 for k in range(8)]; AY = [(A / cos(pi / 8) * cos(a), A / cos(pi / 8) * math.sin(a)) for a in kose]
def yon(k): a = k * pi / 4; return tr(A * cos(a), 0, A * math.sin(a)) @ ry(-a - pi / 2)   # k. kenarın düzlemi, +z kubbenin ortasına
# ============================================================ harim
def ic():
    B = Builder(); R8 = lambda f: A / cos(f); w_ = lambda f, y: (R8(f) - RK) * min(1, max(0, (y - YS) / (YT - YS))) ** 1.6
    for k in range(8):   # sekiz büyük kemer ve üstlerindeki geçiş yüzeyi
        B.push(yon(k)); U = sorted({S8 * math.sin(q) for q in np.linspace(-pi / 2, pi / 2, 29)} | {-4.9, 4.9}); alt = lambda u: YS + math.sqrt(max(0, 24.01 - u * u)); n = 7
        def P(u, t): f = math.atan2(u, A); y = alt(u) + (YT - alt(u)) * t; d = w_(f, y) / R8(f); return (u * (1 - d), y, A * d), (u, y)
        for a, b in zip(U, U[1:]):
            for j in range(n): q = [P(a, j / n), P(b, j / n), P(b, (j + 1) / n), P(a, (j + 1) / n)]; B.face(NK, [p for p, _ in q], [t for _, t in q], toward=V(0, 20, 99), smooth=True)
        halka(B, 0, 4.9, YS, .95, .05, 27, lambda x, y: w_(math.atan2(x, A), y) * 1.02); der = (6.6, 1.1, 2.1, 1.1, 6.6, 1.1, 2.1, 1.1)[k]; karin(B, 0, 4.9, YS, 0, min(der, 2.1), 27)
        if der > 3: tonoz(B, NK, -4.9, 4.9, -der, -2.1, YS, k=16)
        if k % 2:   # köşe yarım kubbesi
            v0 = 1.1; h = lambda u, v: YS + math.sqrt(max(0, S8 ** 2 - u * u - v * v)); m, n = 12, 18; row = lambda j: v0 + (S8 - v0) * math.sin(pi / 2 * j / m); Q = lambda i, j: (lambda v: (lambda u: (u, h(u, v), -v))(-(S8 - v) * cos(pi * i / n)))(row(j))
            for j in range(m):
                for i in range(n): q = [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)][:4 if j < m - 1 else 3]; B.face(NK, q, [(p[0], p[2] * 1.4) for p in q], toward=V(0, YS, -2), smooth=True)
            u1 = S8 - v0; U = [-u1 + 2 * u1 * (.5 - .5 * cos(pi * i / 24)) for i in range(25)]; [B.face(NK, [(a, alt(a) if abs(a) < 4.9 else YS, -v0), (b, alt(b) if abs(b) < 4.9 else YS, -v0), (b, h(b, v0), -v0), (a, h(a, v0), -v0)], toward=V(0, YS, -99)) for a, b in zip(U, U[1:])]
            e = .62; c = V(0, YS + S8 * math.sin(e), -S8 * cos(e)); B.push(tr(*(c * 1) + V(0, -.1 * math.sin(e), .1 * cos(e))) @ rx(e)); B.face('img:kubbe', [(1.35 * cos(a), 1.35 * math.sin(a), 0) for a in np.linspace(0, 2 * pi, 33)[:-1]], [(.5 + .42 * cos(a), .5 + .42 * math.sin(a)) for a in np.linspace(0, 2 * pi, 33)[:-1]], toward=V(0, 0, 99)); B.pop()
        B.pop()
    # kubbe: 40 pencereli kuşak ve kalem işi
    B.lathe(MER, [(RK + .02, YT - .05), (RK - .55, YT + .05), (RK - .55, YT + .22), (RK, YT + .3)], seg=80, inward=True); n = 40; g = 2 * pi / n; y1 = 29.0
    for i in range(n):
        a, b = i * g, (i + 1) * g; p, q = (RK * cos(a), RK * math.sin(a)), (RK * cos(b), RK * math.sin(b)); M, L = cerceve(p, q); B.push(M); o = dict(x0=L / 2 - .5, x1=L / 2 + .5, y0=YT + .55, y1=YT + 2.0, b='kemer', k=6); duvar(B, NK, L, YT + .28, y1, [o]); cam(B, o, .4, fil=False); B.box(MK, (L / 2, YT + 1.5, -.34), (.06, 1.9, .06), skip='tbk'); B.pop()
    kubbeic(B, 'img:kubbe', 0, 0, y1, RK, 42.25 - y1, 80, 16)
    # ayaklar: on iki kenarlı, yivli yüzler
    for x, z in AY:
        B.lathe(KT, [(PR + .28, Z0), (PR + .28, Z0 + .5), (PR + .1, Z0 + .75), (PR, Z0 + .8), (PR, YS - 1.1)], (x, 0, z), 12, (0, pi / 12, 0)); B.lathe(MER, [(PR, YS - 1.1), (PR + .12, YS - .95), (PR + .12, YS - .7), (PR + .32, YS - .3), (PR + .32, YS + .02), (0, YS + .02)], (x, 0, z), 12, (0, pi / 12, 0))
        [B.lathe(MER, [(PR + .005, y), (PR + .09, y + .06), (PR + .09, y + .2), (PR + .005, y + .26)], (x, 0, z), 12, (0, pi / 12, 0)) for y in (5.9, 12.2)]
    # duvarın içindeki gözler: (yön matrisi, orta, yarıçap, derinlik)
    r = 3.3
    for sx in (-1, 1):
        for sz in (-1, 1):   # köşe karesinin iki yüzü: yan galeriye ve kıble/giriş duvarına açılan kemerler
            for yan_ in (0, 1):
                M = (tr(sx * A, 0, sz * 11.25) @ ry(-sx * pi / 2)) if yan_ else (tr(sx * 11.25, 0, sz * A) @ ry(pi if sz > 0 else 0)); B.push(M); K = kem(0, r, Z0, YS); der = 6.6 if yan_ else 2.1
                f = lambda u: YS + math.sqrt(max(0, 4.643 ** 2 - u * u)); duvar(B, KT, 9.286, Z0, f, [K], x0=-4.643, adim=.5); halka(B, 0, r, YS, .62, .04, 21); karin(B, 0, r, YS, 0, min(der, 1.2), 21); der > 1.2 and tonoz(B, NK, -r, r, -der, -1.2, YS, k=12)
                if not yan_:
                    [B.face(KT, [(s * r, Z0, 0), (s * r, Z0, -der), (s * r, YS, -der), (s * r, YS, 0)], toward=V(0, 9, -1)) for s in (-1, 1)]; hk = sx > 0 and sz > 0; o = cam3(0, 1.15, 3.3, 1.2, 3.0, 2) + cam3(0, 8.2, 11.4, 1.15, 1.75) + cam3(0, 15.2, 17.7, 1.15, 1.75); B.push(tr(0, 0, -der)); f2 = lambda u: YS + math.sqrt(max(0, r * r - u * u))
                    if sz > 0: duvar(B, IZ, 2 * r, Z0, 4.9 if not hk else 6.38, o, x0=-r); duvar(B, KU, 2 * r, 4.9, 6.0, [], x0=-r, uv=lambda u, y: (u / 4.4, (y - 4.9) / 1.1)) if not hk else None; duvar(B, IZ if hk else KT, 2 * r, 6.0 if not hk else 6.38, 11.9 if hk else f2, o, x0=-r, adim=.5); hk and (duvar(B, KU, 2 * r, 11.9, 13.0, o, x0=-r, uv=lambda u, y: (u / 4.4, (y - 11.9) / 1.1)), duvar(B, KT, 2 * r, 13.0, f2, o, x0=-r, adim=.5))
                    else: duvar(B, KT, 2 * r, Z0, f2, o, x0=-r, adim=.5)
                    [cam(B, q) for q in o]; [soveler(B, MER, q, .16, .05) for q in o[:2]]; B.pop()
                B.pop()
        # yan gözlerin dış duvarı, enine duvarlar, galeri
        for zc, r2, ya in ((-11.25, 3.3, 'k'), (0, 4.9, 'o'), (11.25, 3.3, 'g')):
            B.push(tr(sx * 22.5, 0, zc) @ ry(-sx * pi / 2)); f = lambda u: YS + math.sqrt(max(0, r2 * r2 - u * u)); n = 3 if ya != 'o' else 5; o = cam3(0, 1.15, 3.3, 1.2, 2.9, 2 if ya != 'o' else 3) + cam3(0, YG + 1.2, YG + 3.6, 1.2, 2.9, 2 if ya != 'o' else 3) + cam3(0, 13.4, 16.2, 1.2, 1.75, n) + cam3(0, 18.7, 19.6 if ya != 'o' else 20.4, 1.0, 1.5, 3 if ya == 'o' else 1)
            duvar(B, KT, 2 * r2, Z0, f, o, x0=-r2, adim=.5); [cam(B, q) for q in o]; B.pop()
            for s in (-1, 1):   # enine duvar yüzleri; altta ve galeride geçit
                z = zc + s * r2; ge = abs(z) < 8; M, L = cerceve(*(((sx * 15.9, z), (sx * 22.5, z)) if (s < 0) == (sx > 0) else ((sx * 22.5, z), (sx * 15.9, z)))); B.push(M); u = lambda x: abs(abs(x) - (15.9 if (s < 0) == (sx > 0) else 22.5)); G = [dict(x0=min(u(18.3), u(20.9)), x1=max(u(18.3), u(20.9)), y0=Z0, y1=3.3, b='kemer'), dict(x0=min(u(17.4), u(19.1)), x1=max(u(17.4), u(19.1)), y0=YG, y1=8.7, b='kemer')] if ge else []
                duvar(B, KT, L, Z0, YS, G); [soge(B, KT, g_, 1.525, esik=False) for g_ in G]; [soveler(B, MER, g_, .2, .05, alt=False) for g_ in G]; B.pop()
            merd = ya == 'k'; xa, xb = 16.75, 22.5; xi = 19.35 if merd else xb   # galeri döşemesi; kuzey gözlerinde merdiven boşluğu
            kutu = lambda x0, x1, za, zb, y0, y1, m=MK: B.box(m, (sx * (x0 + x1) / 2, (y0 + y1) / 2, (za + zb) / 2), (x1 - x0, y1 - y0, zb - za)); kutu(xa, xi, zc - r2, zc + r2, YG - .3, YG); ya != 'o' and kutu(17.4, 19.1, *((-7.96, -4.89) if zc < 0 else (4.89, 7.96)), YG - .3, YG); merd and kutu(xi, xb, -14.55, -13.25, YG - .3, YG); hun = ya == 'g' and sx > 0
            m = 3 if ya == 'o' else 2; B.push(tr(sx * 17.0, 0, zc) @ ry(-sx * pi / 2)); g_ = 2 * r2 / m; O = [dict(x0=-r2 + i * g_ + .16, x1=-r2 + (i + 1) * g_ - .16, y0=3.0, y1=3.9, b='sivri', k=12) for i in range(m)]
            for t in (1, -1): B.push(tr(0, 0, t * .2) @ (np.eye(4) if t > 0 else ry(pi))); duvar(B, KT, 2 * r2, 3.0, YG - .3, O, x0=-r2); B.pop()
            B.push(tr(0, 0, .2)); [soge(B, KR, q, .4, esik=False) for q in O]; B.pop(); [B.face(KT, [(q - .16, 3.0, -.2), (q + .16, 3.0, -.2), (q + .16, 3.0, .2), (q - .16, 3.0, .2)], toward=V(q, -99, 0)) for q in [-r2 + i * g_ for i in range(1, m)]]; [sutun(B, MER, -r2 + i * g_, 0, Z0, 3.02, .17, 'mukarnas', seg=16) for i in range(1, m)]
            if not hun: B.box(MER, (0, YG + .08, 0), (2 * r2, .16, .26)); B.box(MER, (0, YG + 1.02, 0), (2 * r2, .12, .24)); q = max(4, int(2 * r2 / .55)); [B.box(MER, (-r2 + 2 * r2 * (i + .5) / q, YG + .56, 0), (.26, .82, .1)) for i in range(q)]
            B.pop()
        # galeriye çıkan iki kollu merdiven
        def kol(x0, x1, za, zb, ya_, yb, dolu=.5): n = round((yb - ya_) / .178); [B.box(MK, (sx * (x0 + x1) / 2, (ya_ + (yb - ya_) * (i + 1) / n + max(Z0, ya_ + (yb - ya_) * i / n - dolu)) / 2, za + (zb - za) * (i + .5) / n), (x1 - x0, ya_ + (yb - ya_) * (i + 1) / n - max(Z0, ya_ + (yb - ya_) * i / n - dolu), abs(zb - za) / n)) for i in range(n)]
        kol(19.5, 20.9, -13.2, -9.45, Z0, 3.45, 9); B.box(MK, (sx * 20.98, 3.25, -8.7), (3.0, .4, 1.5)); kol(21.05, 22.45, -9.45, -13.25, 3.45, YG)
        for a, b in (((19.45, -13.25, YG), (19.45, -8.0, YG)),): L = b[1] - a[1]; B.box(MER, (sx * 19.42, YG + .55, (a[1] + b[1]) / 2), (.12, 1.1, L))
        B.box(MER, (sx * 20.3, YG + .55, -13.2), (1.62, 1.1, .12))
    # giriş gözü (kuzey)
    B.push(tr(0, 0, -18.0)); f = lambda u: YS + math.sqrt(max(0, 24.01 - u * u)); K = dict(x0=-1.25, x1=1.25, y0=Z0, y1=3.5, b='kemer'); o = cam3(0, 8.6, 11.6, 1.2, 1.9, 5) + cam3(0, 14.2, 17.2, 1.2, 1.9, 5) + cam3(0, 19.4, 21.2, 1.1, 1.7); duvar(B, KT, 9.8, Z0, f, [K] + o, x0=-4.9, adim=.5); [cam(B, q) for q in o]; soveler(B, MER, K, .4, .08, alt=False); soge(B, MER, K, 1.12, esik=False); [B.face(KT, [(s * 4.9, Z0, 0), (s * 4.9, Z0, 2.1), (s * 4.9, YS, 2.1), (s * 4.9, YS, 0)], toward=V(0, 9, 1)) for s in (-1, 1)]; B.pop()
    # mihrap çıkıntısı: çinili duvarlar, yarım kubbe
    [B.face(KT, [(s * 4.9, Z0, 15.9), (s * 4.9, Z0, 18), (s * 4.9, YS, 18), (s * 4.9, YS, 15.9)], toward=V(0, 9, 17)) for s in (-1, 1)]; X, Z1, X2, Z2 = 5.8, 23.6, 3.4, 26.2; YV, HV = 17.0, 6.6; PL = [(X, 18), (X, Z1), (X2, Z2), (-X2, Z2), (-X, Z1), (-X, 18)]
    for a, b in zip(PL, PL[1:]):
        M, L = cerceve(a, b); B.push(M); arka = L > 6 and a[1] == b[1]; c = L / 2; al = [] if arka else ([dict(x0=c - 1.7 - .6, x1=c - 1.7 + .6, y0=1.0, y1=3.1), dict(x0=c + 1.7 - .6, x1=c + 1.7 + .6, y0=1.0, y1=3.1)] if L > 5 else [dict(x0=c - .6, x1=c + .6, y0=1.0, y1=3.1)]); us = cam3(c, 8.4, 11.2, 1.1, 1.9, 2 if L < 6 else 3) + cam3(c, 13.0, 15.2, 1.0, 1.9, 2 if L < 6 else 3)
        duvar(B, IZ, L, Z0, 5.3, al); duvar(B, KU, L, 5.3, 6.6, [], uv=lambda u, y: (u / 5.2, (y - 5.3) / 1.3)); duvar(B, KT, L, 6.6, YV, us); [cam(B, o) for o in al + us]; [soveler(B, MER, o, .22, .06) for o in al]; [soveler(B, MER, o, .12, .04) for o in us]; B.box(MER, (c, 6.68, .06), (L, .16, .14)); B.box(MER, (c, YV - .12, .1), (L, .24, .22)); B.pop()
    c = V(0, 0, 18); E_ = [V(a[0] + (b[0] - a[0]) * i / 6, 0, a[1] + (b[1] - a[1]) * i / 6) for a, b in zip(PL, PL[1:]) for i in range(6)] + [V(PL[-1][0], 0, PL[-1][1])]; S_ = [math.sin(pi / 2 * j / 10) for j in range(11)]; Q = lambda e, s: tuple(c + (e - c) * s + V(0, YV + HV * math.sqrt(max(0, 1 - s * s)), 0))
    for a, b in zip(E_, E_[1:]):
        for s, t in zip(S_, S_[1:]): q = [Q(a, t), Q(b, t), Q(b, s), Q(a, s)][:4 if s else 3]; B.face(NK, q, [(p[0], p[2] - p[1]) for p in q], toward=V(0, YV, 19), smooth=True)
    U = [-X + 2 * X * (.5 - .5 * cos(pi * i / 30)) for i in range(31)]; B.push(tr(0, 0, 18.0)); al_ = lambda u: YS + math.sqrt(24.01 - u * u) if abs(u) < 4.9 else Z0; U = sorted(set(U) | {-4.9, 4.9, -4.9001, 4.9001}); [B.face(KT, [(a, al_(a), 0), (b, al_(b), 0), (b, max(al_(b), YV + HV * math.sqrt(max(0, 1 - (b / X) ** 2))), 0), (a, max(al_(a), YV + HV * math.sqrt(max(0, 1 - (a / X) ** 2))), 0)], toward=V(0, 9, 99)) for a, b in zip(U, U[1:])]; B.pop()
    # döşeme: kırmızı halı, girişte mermer
    P = [(-A, -6.5), (-4.9, -18), (4.9, -18), (A, -6.5)]; hz = lambda x0, x1, z0, z1, m='img:d-hali', y=Z0: yatay(B, m, [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y)
    hz(-15.9, 15.9, -15.9, 15.9); [hz(s * 15.9, s * 22.5, a, b) for s in (-1, 1) for a, b in ((-14.55, 14.55),)]; [hz(s * 7.95, s * 14.55, a, b) for s in (-1, 1) for a, b in ((-18, -15.9), (15.9, 18))]; hz(-4.9, 4.9, 15.9, 18); yatay(B, 'img:d-hali', PL, Z0); hz(-4.9, 4.9, -18, -15.9, MK); hz(-1.25, 1.25, -19.2, -18, MK); hz(-1.85, 1.85, -20.3, -19.2, MK); hz(-2.2, 2.2, -15.9, -14.6, MK, Z0 + .012)
    return B
# ============================================================ mihrap, minber, mahfiller, avizeler
def esya():
    B = Builder()
    B.push(tr(0, Z0, 25.2) @ ry(pi)); tackapi(B, MER, 4.8, 7.4, 1.0, 2.3, 2.9, .92, 0, 3, kapiw=.002, sira=7); B.box(MER, (0, 7.5, -.45), (5.1, .22, 1.2)); [B.lathe('altin', [(.0, 0), (.16, .12), (.05, .34), (.11, .46), (0, .9)], (x, 7.6, -.4), 10) for x in (-2.2, 0, 2.2)]; [burma(B, MK, s * 1.32, 0, 3.6, .02, .11, 5) for s in (-1, 1)]; B.pop()
    [(B.lathe('bronz', [(.42, 0), (.42, .08), (.12, .16), (.09, 1.2), (.2, 1.3), (.2, 1.4)], (s * 3.0, Z0, 24.6), 16), B.lathe('mum', [(.13, 0), (.13, 1.5), (0, 1.52)], (s * 3.0, Z0 + 1.4, 24.6), 14)) for s in (-1, 1)]
    # mermer minber: kapısı kuzeyde, köşkü ayağın önünde
    x, h, L, w = -6.6, 5.4, 8.0, 1.3; B.push(tr(x, Z0, 14.1) @ ry(pi)); n = 28; [B.box(MK, (0, h * (i + 1) / n / 2, L - .9 - (L - 2.3) * (i + .5) / n), (w - .16, h * (i + 1) / n, (L - 2.3) / n + .005)) for i in range(n)]; B.box(MK, (0, h / 2, .7), (w - .16, h, 1.4)); eg = (h) / (L - 2.3)
    for s in (-1, 1):
        q = s * w / 2; P = [(0, 0), (L - .9, 0), (L - .9, .6), (1.4, h + .6), (0, h + .6)]; O = [(P[i], P[(i + 1) % 5]) for i in range(5)]; [B.face(MER, [(q + e, y, z) for z, y in P], toward=V(q + e * 9999, 1, 1)) for e in (-.04, .04)]
        for i in range(9):   # yan yüzde ajurlu geometrik bezeme: iç içe yıldızlar
            for j in range(8):
                z, y = .75 + i * .72, .55 + j * .72
                if y > min(h + .1, (L - 1.5 - z) * eg - .15) and z > 1.2 or y > h: continue
                B.push(tr(q + s * .045, y, z) @ ry(s * pi / 2)); rozet(B, MK, 0, 0, 0, .33, 10, .05); B.face('gri', [(.1 * cos(t), .1 * math.sin(t), .055) for t in np.linspace(0, 2 * pi, 11)[:-1]], toward=V(0, 0, 9)); B.pop()
        B.tube(MER, [(q, h + 1.35, 1.4), (q, 1.35, L - .9)], .07, 8); B.tube(MER, [(q, h + 1.35, 0), (q, h + 1.35, 1.4)], .07, 8); [B.box(MER, (q, h * (1 - t) + .6 + .36, 1.4 + (L - 2.3) * t), (.06, .74, .09)) for t in np.linspace(.03, 1, 22)]; [sutun(B, MER, q * .92, z, h + .5, h + 3.0, .08, 'mukarnas', seg=10) for z in (.12, 1.3)]; B.box(MER, (q, 1.75, L - .85), (.2, 3.5, .24))
    B.box(MER, (0, 3.45, L - .85), (w + .2, .7, .24)); B.box(MER, (0, 3.9, L - .85), (w + .4, .2, .34)); [kemer(B, MER, -w / 2 + .1, w / 2 - .1, h + 3.0, h + 3.0, .12, z, 'sivri', .25, ayak=False) for z in (.12, 1.3)]; B.box(MER, (0, h + 3.95, .7), (w + .3, .2, 1.6)); B.lathe(IZ, [(.62, 0), (.6, .3), (.08, 3.0), (0, 3.1)], (0, h + 4.05, .7), 12); B.lathe('altin', [(.05, 0), (.13, .12), (.04, .28), (.09, .4), (0, .8)], (0, h + 7.1, .7), 8); B.face('yesil', [(-.45, .0, L - .84), (.45, 0, L - .84), (.45, 2.6, L - .84), (-.45, 2.6, L - .84)], toward=V(0, 1, 99)); B.pop()
    # müezzin mahfili: on iki mermer sütun, ahşap üst, altında küçük havuz
    h, a = 2.45, 3.0; K = [(-1, -1), (-.36, -1), (.36, -1), (1, -1), (1, -.36), (1, .36), (1, 1), (.36, 1), (-.36, 1), (-1, 1), (-1, .36), (-1, -.36)]; [B.lathe(MER, [(.2, 0), (.2, .1), (.13, .2), (.12, h - .42), (.13, h - .38), (.24, h - .1), (.24, h)], (x * a, Z0, z * a), 8, (0, pi / 8, 0)) for x, z in K]
    for i, (p, q) in enumerate(zip(K, K[1:] + K[:1])):   # sütunların arasında dilimli küçük kemerler
        M, L = cerceve((p[0] * a, p[1] * a), (q[0] * a, q[1] * a)); B.push(M); o = dict(x0=.2, x1=L - .2, y0=Z0 + h - .1, y1=Z0 + h + .02, b='sivri', k=8); o['y1'] = Z0 + h - .02; t_ = Z0 + h + (L / 2 - .2) * 1.12 * .62
        for t in (1, -1): B.push(tr(0 if t > 0 else L, 0, t * .09) @ (np.eye(4) if t > 0 else ry(pi))); X_ = np.linspace(0, L, 19); yy = lambda x: Z0 + h + max(0, 1 - ((x - L / 2) / (L / 2 - .15)) ** 2) ** .6 * .62; [B.face(AH, [(u, yy(u), 0), (v, yy(v), 0), (v, Z0 + h + .85, 0), (u, Z0 + h + .85, 0)], toward=V(L / 2, 3, 99)) for u, v in zip(X_, X_[1:])]; B.pop()
        X_ = np.linspace(0, L, 19); [B.face(AK, [(u, yy(u), -.09), (v, yy(v), -.09), (v, yy(v), .09), (u, yy(u), .09)], toward=V(L / 2, 0, 0)) for u, v in zip(X_, X_[1:])]; B.pop()
    y = Z0 + h + .85; B.box(AH, (0, y + .08, 0), (2 * a + .5, .16, 2 * a + .5)); [B.box('altin', (s * (a + .26) if t else 0, y + .08, 0 if t else s * (a + .26)), (.02 if t else 2 * a + .5, .05, 2 * a + .5 if t else .02)) for s in (-1, 1) for t in (0, 1)]; B.face(NK, [(-a, y - .01, -a), (a, y - .01, -a), (a, y - .01, a), (-a, y - .01, a)], toward=V(0, -99, 0))
    for s in (-1, 1):
        for t in (0, 1):
            B.push(tr(0, y + .16, 0) @ ry(t * pi / 2) @ tr(0, 0, s * (a + .1))); B.box(AH, (0, .92, 0), (2 * a + .3, .1, .12)); B.box(AH, (0, .1, 0), (2 * a + .3, .1, .1)); [B.box(AK, (q, .5, 0), (.05, .78, .05), skip='tb') for q in np.arange(-a, a + .05, .2)]; [B.box(AH, (q, .55, 0), (.14, 1.1, .14)) for q in (-a - .08, 0, a + .08)]; B.pop()
    B.lathe(MER, [(1.05, 0), (1.05, .42), (.9, .5), (.82, .42), (.8, .18), (0, .18)], (0, Z0, 0), 8, (0, pi / 8, 0)); B.lathe('su', [(.81, .34), (0, .34)], (0, Z0, 0), 8, (0, pi / 8, 0)); B.lathe(MER, [(.12, .18), (.09, .7), (.34, .82), (.36, .9), (.05, .84), (0, .9)], (0, Z0, 0), 12)
    B.push(tr(.36 * a, Z0 + 1.25, -a - .175)); B.box(MER, (0, 0, .03), (.36, .4, .05)); B.quad('img:lale', (0, 0, -.001), .34, .34, (0, pi, 0)); B.pop()   # ters lale
    # hünkâr mahfili: güneydoğu köşesinde, galeri kotunda, mermer kemerler üstünde
    x0, x1, z0, z1 = 7.95, 17.2, 9.4, 18; B.box(MK, ((x0 + x1) / 2, YG - .15, (z0 + 15.9) / 2), (x1 - x0, .3, 15.9 - z0)); B.box(MK, (11.25, YG - .15, 16.95), (6.6, .3, 2.1)); yatay(B, 'img:d-hali', [(x0 + .1, z0 + .3), (15.8, z0 + .3), (15.8, 15.9), (14.5, 15.9), (14.5, 17.95), (x0 + .1, 17.95)], YG + .012)
    for (p, q, m) in (((x0 + .1, z0 + .1), (15.8, z0 + .1), 3), ((x0 + .1, 15.8), (x0 + .1, z0 + .1), 2)):
        M, L = cerceve(q, p) if m == 3 else cerceve(q, p); B.push(M); g = L / m; O = [dict(x0=i * g + .17, x1=(i + 1) * g - .17, y0=3.2, y1=4.1, b='sivri', k=12) for i in range(m)]
        for t in (1, -1): B.push(tr(0 if t > 0 else L, 0, t * .17) @ (np.eye(4) if t > 0 else ry(pi))); duvar(B, MER, L, 3.2, YG - .3, O); B.pop()
        B.push(tr(0, 0, .17)); [soge(B, KR, o, .34, esik=False) for o in O]; B.pop(); [sutun(B, MER, i * g, 0, Z0, 3.22, .19, 'mukarnas', seg=16) for i in range(m + (m == 3))]; B.box(MER, (L / 2, YG + .1, 0), (L, .2, .26)); B.box(MER, (L / 2, YG + 1.1, 0), (L, .12, .24)); k = int(L / .5); [B.box(MER, (L * (i + .5) / k, YG + .62, 0), (.24, .86, .1)) for i in range(k)]; B.pop()
    # büyük halka avizeler: kubbeden inen tellerle asılı
    for R, y, n in ((10.2, 5.3, 72), (5.4, 5.9, 36)):
        B.lathe('demir', [(R - .05, 0), (R + .05, 0), (R + .05, .06), (R - .05, .06), (R - .05, 0)], (0, y, 0), 72); [B.tube('demir', [(R * cos(t), y, R * math.sin(t)), (R * .25 * cos(t), y + 16, R * .25 * math.sin(t))], .015, 4) for t in np.arange(8) * pi / 4]
        for i in range(n): t = 2 * pi * i / n; B.lathe('isik-sari', [(0, -.02), (.09, .05), (.12, .2), (.08, .3), (.1, .34)], (R * cos(t), y + .06, R * math.sin(t)), 8)
    for x, z in ((-12.5, -4), (12.5, -4), (-12.5, 5)): B.push(tr(x, Z0, z) @ ry(.6 * x)); B.box(AH, (0, .3, 0), (.62, .06, .42)); [B.box(AK, (s * .26, .15, 0), (.05, .3, .38)) for s in (-1, 1)]; B.box('yesil', (0, .36, 0), (.34, .05, .26)); B.pop()   # rahleler
    return B
# ============================================================ dış
def kursunkubbe(B, x, z, y, r, h, seg=40, kas=.5, m=KT, alem=.5):
    B.lathe(m, [(r + .25, y), (r + .25, y + kas), (r + .4, y + kas + .08), (r + .4, y + kas + .2)], (x, 0, z), seg); B.lathe('kursun', [(r + .4, y + kas + .2)] + [(r * cos(t) + .02, y + kas + .22 + h * math.sin(t)) for t in np.linspace(0, pi / 2, 11)], (x, 0, z), seg); y1 = y + kas + .2 + h
    B.lathe('altin', [(.12 * alem, 0), (.3 * alem, .3 * alem), (.1 * alem, .7 * alem), (.24 * alem, 1.0 * alem), (.06 * alem, 1.5 * alem), (0, 2.6 * alem)], (x, y1 - .04, z), 10)
def pen(B, o, dem=True):
    """Dış pencere: mermer söve, koyu boşluk, demir parmaklık ya da alçı"""
    soveler(B, MER, o, .2, .06); soge(B, KD, o, .45); K = kenar(o); B.face('koyu', [(o['x0'], o['y0'], -.45)] + [(x, ust(o, x), -.45) for x in K] + [(o['x1'], o['y0'], -.45)], toward=V(o['x0'], o['y0'], 99)); w = o['x1'] - o['x0']; c = (o['x0'] + o['x1']) / 2; h = ust(o, c) - o['y0']
    if dem: [B.box('demir', (o['x0'] + w * i / 5, o['y0'] + h / 2, -.12), (.035, h, .035), skip='tbk') for i in range(1, 5)]; [B.box('demir', (c, o['y0'] + h * j / 6, -.12), (w, .035, .035), skip='lrk') for j in range(1, 6)]
    else: [B.box(MK, (o['x0'] + w * i / 4, (o['y0'] + ust(o, o['x0'] + w * i / 4)) / 2, -.3), (.07, ust(o, o['x0'] + w * i / 4) - o['y0'], .08), skip='tbk') for i in range(1, 4)]; m = max(3, round(h / .5)); [B.box(MK, (c, o['y0'] + h * j / m, -.3), ((w if o['y0'] + h * j / m < o['y1'] else 2 * math.sqrt(max(.01, (w / 2) ** 2 - (o['y0'] + h * j / m - o['y1']) ** 2))), .07, .08), skip='lrk') for j in range(1, m)]
def kornis(B, L, y, z=0, x0=0, k=1.): [B.box(MER, (x0 + L / 2, y + a * k, z + b * k / 2), (L + 2 * b * k, c * k, b * k * 1 + .3)) for a, b, c in ((.1, .12, .2), (.29, .26, .18), (.46, .42, .18))]
def yarimcati(B, x, y, z, r, h):
    """Köşe yarım kubbesinin kurşun örtüsü: kasnağın içinde kalan yüzler yok"""
    P = lambda i, j: (x + r * cos(j * pi / 20) * cos(i * pi / 24), y + h * math.sin(j * pi / 20), z + r * cos(j * pi / 20) * math.sin(i * pi / 24))
    for i in range(48):
        for j in range(10):
            q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)][:4 if j < 9 else 3]
            if min(math.hypot(a[0], a[2]) for a in q) > 16.2: B.face('kursun', q, out=V(x, y - 1, z), smooth=True)
def dis():
    B = Builder(); H = 24.4; X, ZK, ZG = 24.0, -20.3, 19.8; HY = 13.2
    # ana gövde duvarları
    def yuz(p, q, y0, y1, O, dem=lambda o: o['y0'] < 5):
        M, L = cerceve(p, q); B.push(M); duvar(B, KT, L, y0, y1, O); [pen(B, o, dem(o)) for o in O]; kornis(B, L, y1 - .1); B.pop()
    for s in (-1, 1):   # kıble cephesi: mihrap çıkıntısının iki yanı
        a, b = (7.2, X) if s > 0 else (-X, -7.2); c = 11.25 - 7.2 if s > 0 else X - 11.25; e = 19.6 - 7.2 if s > 0 else X - 19.6; O = [dict(x0=c + t - .7, x1=c + t + .7, y0=.9, y1=3.4) for t in (-1.6, 1.6)] + [dict(x0=e - .7, x1=e + .7, y0=.9, y1=3.4)] + cam3(c, 8.0, 11.0, 1.3, 1.9) + cam3(e, 8.0, 11.0, 1.3, 1.9, 1) + cam3(c, 15.2, 18.6, 1.3, 1.9); yuz((a, ZG), (b, ZG), DY - .5, H, O); M, L = cerceve((a, ZG), (b, ZG)); B.push(M); halka(B, c, 3.6, 18.2, .8, .06, 23, t=.06); [B.box(KD, (q, 9, .35), (.9, 2 * 9 + 1, .7)) for q in ((e - 2.6 if s > 0 else e + 2.6,))]; B.pop()
        for zc, n in ((-13.2, 3), (0, 5), (13.2, 3)):   # yan cephenin yan galeri üstünde kalan bölümü
            p, q = ((s * X, zc + 6.6), (s * X, zc - 6.6)) if s > 0 else ((s * X, zc - 6.6), (s * X, zc + 6.6)); yuz(p, q, HY - .3, H, cam3(6.6, 15.4, 18.4, 1.3, 1.9, n), lambda o: False); M, L = cerceve(p, q); B.push(M); halka(B, 6.6, 3.7 if n == 3 else 5.1, 18.0, .8, .06, 25, t=.06); B.pop()
    yuz((X, ZK), (-X, ZK), 15.0, H, cam3(X, 17.0, 19.6, 1.3, 1.9, 5) + cam3(X - 12, 17.0, 19.6, 1.3, 1.9) + cam3(X + 12, 17.0, 19.6, 1.3, 1.9), lambda o: False)
    # çatı: kurşun düzlük, köşe yarım kubbeleri, eksen alınlıkları, kasnak, ağırlık kuleleri, kubbe
    damgoz(B, 'kursun', 0, 0, X + .3, 20.0, 16.0, H + .5, 64); B.lathe(KT, [(17.9, H + .45), (17.9, 27.3), (18.15, 27.4), (18.15, 27.65), (17.5, 27.9)], seg=8, rot=(0, pi / 8, 0)); B.lathe('kursun', [(18.2, 27.66), (17.4, 28.0)], seg=8, rot=(0, pi / 8, 0))
    for sx in (-1, 1):
        for sz in (-1, 1): yarimcati(B, sx * 12.2, H + .5, sz * 12.2, 7.3, 3.4); kursunkubbe(B, sx * 20.9, sz * 16.6, H + .45, 2.2, 1.8, 24, .9, alem=.35)
    for k in range(4):   # eksenlerde pencereli kemer alınlıkları
        B.push(ry(k * pi / 2) @ tr(0, 0, 19.0)); r = 6.0; o = cam3(0, H + 1.0, H + 2.0, .95, 1.4, 5); f = lambda u: H + .5 + 3.9 * math.sqrt(max(0, 1 - (u / r) ** 2)) + .3; duvar(B, KT, 2 * r, H + .4, f, o, x0=-r, adim=.6); [pen(B, q, False) for q in o]; U = np.linspace(-r, r, 25); [B.face('kursun', [(a, f(a) + .02, .15), (b, f(b) + .02, .15), (b, f(b) + .1, -2.7), (a, f(a) + .1, -2.7)], toward=V(a * 1.2, 999, 0), smooth=True) for a, b in zip(U, U[1:])]; [B.face(MER, [(a, f(a) - .25, .15), (b, f(b) - .25, .15), (b, f(b) + .02, .15), (a, f(a) + .02, .15)], toward=V(0, 0, 999)) for a, b in zip(U, U[1:])]; [B.face(KT, [(s * r, H + .4, 0), (s * r, H + .4, -2.7), (s * r, f(r) + .06, -2.7), (s * r, f(r), 0)], toward=V(s * 99, H, 0)) for s in (-1, 1)]; B.pop()
    R = 16.6; n = 40; g = 2 * pi / n
    for i in range(n):
        a, b = i * g, (i + 1) * g; M, L = cerceve((R * cos(b), R * math.sin(b)), (R * cos(a), R * math.sin(a))); B.push(M); o = dict(x0=L / 2 - .5, x1=L / 2 + .5, y0=28.3, y1=29.8, b='kemer', k=6); duvar(B, KT, L, 27.6, 30.9, [o]); pen(B, o, False); B.box(KT, (0, 29.25, .3), (.55, 3.3, .7)); B.box('kursun', (0, 30.95, .3), (.7, .12, .85)); B.pop()
    B.lathe('kursun', [(R + .75, 30.9), (R + .75, 31.1)] + [((R - .1) * cos(t), 31.1 + 12.2 * math.sin(t)) for t in np.linspace(0, pi / 2, 18)], seg=80); [B.tube('kursun', [((R - .06) * cos(t) * cos(a), 31.12 + 12.22 * math.sin(t), (R - .06) * cos(t) * math.sin(a)) for t in np.linspace(.02, 1.5, 14)], .06, 4) for a in np.arange(40) * g]; B.lathe('altin', [(.5, 0), (.7, .5), (.25, 1.1), (.55, 1.8), (.15, 2.5), (.34, 3.1), (.08, 3.6), (0, 5.2)], (0, 43.2, 0), 16)
    for a in kose:   # sekiz ağırlık kulesi
        x, z = 19.3 * cos(a), 19.3 * math.sin(a); B.lathe(KT, [(1.75, H + .3), (1.75, 33.2), (1.95, 33.35), (1.95, 33.65)], (x, 0, z), 8, (0, a, 0)); B.lathe('kursun', [(2.0, 33.66), (1.75, 34.1), (1.45, 35.0), (.8, 36.1), (.12, 36.7)], (x, 0, z), 16); B.lathe('altin', [(.08, 0), (.18, .2), (.05, .5), (.12, .7), (0, 1.4)], (x, 36.65, z), 8); B.push(tr(x, 0, z) @ ry(-a)); B.box(KT, (-1.7, 29.4, 0), (2.6, 3.4, .9)); B.box('kursun', (-1.7, 31.15, 0), (2.7, .14, 1.1)); B.pop()
    # mihrap çıkıntısı
    PL = [(7.2, ZG), (7.2, 24.4), (4.3, 27.8), (-4.3, 27.8), (-7.2, 24.4), (-7.2, ZG)]; HM = 20.2
    for a, b in zip(PL[::-1], PL[::-1][1:]):
        L = math.dist(a, b); O = ([dict(x0=L / 2 + t - .65, x1=L / 2 + t + .65, y0=.9, y1=3.3) for t in ((-1.6, 1.6) if L > 4.5 and L < 8 else (0,) if L < 4.5 else ())]) + cam3(L / 2, 8.4, 11.4, 1.3, 2.3, 2 if L < 6 else 3) + cam3(L / 2, 14.2, 16.6, 1.2, 2.3, 2 if L < 6 else 3); yuz(a, b, DY - .5, HM, O)
    c = V(0, 0, ZG); E_ = [V(a[0] + (b[0] - a[0]) * i / 6, 0, a[1] + (b[1] - a[1]) * i / 6) for a, b in zip(PL, PL[1:]) for i in range(6)] + [V(PL[-1][0], 0, PL[-1][1])]; S_ = [math.sin(pi / 2 * j / 9) for j in range(10)]; Q = lambda e, s: tuple(c + (e - c) * s * 1.02 + V(0, HM + .4 + 4.6 * math.sqrt(max(0, 1 - s * s)), 0))
    for a, b in zip(E_, E_[1:]):
        for s, t in zip(S_, S_[1:]): q = [Q(a, t), Q(b, t), Q(b, s), Q(a, s)][:4 if s else 3]; B.face('kursun', q, out=V(0, HM, ZG), smooth=True)
    # yan galeriler: altta kemerli geçit, üstte küçük kemerler, arada iki payanda
    for s in (-1, 1):
        XO = 30.0; Bk = lambda x0, x1, z0, z1, y0, y1, m=KT, **k: B.box(m, (s * (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (x1 - x0, y1 - y0, z1 - z0), **k); Bk(X, XO, -20, 19.6, DY - .4, -.02, KD); yatay(B, MK, [(s * X, -20), (s * XO, -20), (s * XO, 19.6), (s * X, 19.6)], .0); Bk(X, XO - .6, -20, 19.6, 6.4, 6.8)
        M, L = cerceve(*(((s * X, 19.6), (s * X, -20)) if s > 0 else ((s * X, -20), (s * X, 19.6)))); B.push(M); O = [dict(x0=q - .7, x1=q + .7, y0=.9, y1=3.3) for q in np.linspace(3.2, L - 3.2, 8)]; duvar(B, KT, L, 0, HY, O); [pen(B, o) for o in O]; B.pop()
        for z0, z1, m in ((-17.0, -8.0, 3), (-5.0, 5.0, 3), (8.0, 17.0, 3)):
            M, L = cerceve(*(((s * XO, z1), (s * XO, z0)) if s > 0 else ((s * XO, z0), (s * XO, z1)))); B.push(M); g_ = L / m; O1 = [dict(x0=i * g_ + .3, x1=(i + 1) * g_ - .3, y0=0, y1=3.9, b='sivri', k=12) for i in range(m)]; n2 = m * 2; g2 = L / n2; O2 = [dict(x0=i * g2 + .16, x1=(i + 1) * g2 - .16, y0=7.9, y1=9.6, b='sivri', k=8) for i in range(n2)]
            for t in (1, -1): B.push(tr(0 if t > 0 else L, 0, 0 if t > 0 else -.6) @ (np.eye(4) if t > 0 else ry(pi))); duvar(B, KT, L, 3.0, HY, [dict(o, y0=3.0) for o in O1] + O2); B.pop()
            [soge(B, KR, dict(o, y0=3.0), .6, esik=False) for o in O1]; [soge(B, KR, o, .6) for o in O2]; [sutun(B, MER, i * g_, -.3, 0, 3.02, .21, 'mukarnas') for i in range(0, m + 1)]; [B.face(KT, [(max(0, i * g_ - .3), 3.0, -.6), (min(L, i * g_ + .3), 3.0, -.6), (min(L, i * g_ + .3), 3.0, 0), (max(0, i * g_ - .3), 3.0, 0)], toward=V(i * g_, -99, 0)) for i in range(m + 1)]
            for o in O1: sivrihalka(B, o, .34, .03)
            B.box(MER, (L / 2, 7.0, .05), (L, .3, .18)); kornis(B, L, HY - .1); B.pop()
        for z0, z1 in ((-20, -17), (-8, -5), (5, 8), (17, 19.6)): u = abs(z0) < 10; Bk(XO - .6 if not u else X, XO + (1.0 if u else .05), z0, z1, DY - .4, HY + (3.4 if u else .3)); u and (Bk(X - .2, XO + 1.2, z0 - .2, z1 + .2, HY + 3.4, HY + 3.65, MER), B.face('kursun', [(s * X, HY + 5.4, z0 - .2), (s * X, HY + 5.4, z1 + .2), (s * (XO + 1.2), HY + 3.66, z1 + .2), (s * (XO + 1.2), HY + 3.66, z0 - .2)], toward=V(s * 99, 99, 0)), [B.face(KT, [(s * X, HY + 3.6, z), (s * (XO + 1.2), HY + 3.66, z), (s * X, HY + 5.4, z)], toward=V(s * 26, HY, z * 99)) for z in (z0 - .2, z1 + .2)])
        B.face('kursun', [(s * X, HY + 2.0, -20), (s * X, HY + 2.0, 19.85), (s * (XO + .6), HY + .55, 19.85), (s * (XO + .6), HY + .55, -20)], toward=V(s * 20, 999, 0)); [B.face(KT, [(s * X, HY - .3, z_), (s * (XO + .6), HY + .5, z_), (s * X, HY + 2.0, z_)], toward=V(s * 26, HY, z_ * 99)) for z_ in (-20, 19.78)]; [B.face(KT, [(s * X, DY, z_), (s * XO, DY, z_), (s * XO, HY + .5, z_), (s * X, HY + .5, z_)], toward=V(s * 26, 3, z_ * 99)) for z_ in (-20.01, 19.79)]
    return B
def minare_():
    B = Builder()
    for x in (-32.3, 32.3):
        for z in (-22.4, 21.9):
            b = 2.85; B.lathe(KT, [(b + .3, DY - .5), (b + .3, .6), (b, .9), (b, 15.6), (b + .25, 15.75), (b + .25, 16.1), (2.15, 20.4), (2.3, 20.55), (2.3, 20.95), (1.95, 21.1)], (x, 0, z), 12, (0, pi / 12, 0)); SR = (36.0, 45.6, 54.6); y0 = 21.1; rr = lambda y: 1.92 - .32 * (y - 21) / 40; n = 72
            for y1 in SR + (61.4,):   # yivli gövde: yumuşak dalgalı tek yüzey
                ya, yb = y0, y1; P = [[((lambda q: (x + q * cos(t), y, z + q * math.sin(t)))(rr(y) * (1 - .07 * abs(cos(9 * t)) ** 1.0))) for t in np.linspace(0, 2 * pi, n + 1)] for y in (ya, yb)]
                for i in range(n): s_ = 1.9 * 2 * pi / n; B.face(KT, [P[0][i], P[0][i + 1], P[1][i + 1], P[1][i]], [(i * s_, ya), ((i + 1) * s_, ya), ((i + 1) * s_, yb), (i * s_, yb)], out=V(x, (ya + yb) / 2, z), smooth=True)
                if y1 == 61.4: break
                q = rr(y1); pr = [(q * .98, y1 - 1.9)] + [p for j in range(6) for p in ((q + .16 * (j + 1), y1 - 1.75 + .27 * j), (q + .16 * (j + 1), y1 - 1.6 + .27 * j))] + [(q + 1.12, y1 - .1), (q + 1.12, y1 + .02)]; B.lathe(KT, pr, (x, 0, z), 24); B.lathe(MER, [(q + 1.12, y1), (q + 1.12, y1 + 1.1), (q + .98, y1 + 1.1), (q + .98, y1 + .02), (q * .9, y1 + .02)], (x, 0, z), 24); B.box('koyu', (x + q * .9, y1 + .95, z), (.3, 1.7, .6)); y0 = y1
            B.lathe(MER, [(1.62, 61.2), (1.85, 61.4), (1.85, 61.75)], (x, 0, z), 24); B.lathe('kursun', [(1.9, 61.74), (1.5, 63.0), (.1, 68.6)], (x, 0, z), 24); B.lathe('altin', [(.1, 0), (.26, .3), (.08, .7), (.2, 1.0), (.05, 1.4), (0, 2.35)], (x, 68.55, z), 10)
    return B
# ============================================================ avlu
def goz2(B, cx, cz, a, ys, yan, mat=KT, kr=KR, kub=NK, dis_=True, kas=.5, tepe=None):
    """Pandantifli kubbeli göz. yan[k] = (derinlik, açıklıklar ya da None): kemerin altı derinlik kadar sürer, sonunda duvar ya da boşluk"""
    for k, p, q in (('n', (cx - a, cz - a), (cx + a, cz - a)), ('s', (cx + a, cz + a), (cx - a, cz + a)), ('w', (cx - a, cz + a), (cx - a, cz - a)), ('e', (cx + a, cz - a), (cx + a, cz + a))):
        if k not in yan: continue
        d, O = yan[k][:2]; M, L = cerceve(p, q); B.push(M); d and karin(B, a, a, ys, 0, d, 21, (kr, kr) if len(yan[k]) < 3 else (RE, KR))
        if O is not None: B.push(tr(0, 0, -d)); duvar(B, mat, L, 0, lambda x: ys + math.sqrt(max(0, a * a - (x - a) ** 2)), O, adim=a / 8); [pen(B, o) for o in O if not o.get('bos')]; B.pop(); d and [B.face(mat, [(x, 0, 0), (x, 0, -d), (x, ys, -d), (x, ys, 0)], toward=V(a, 1, -d / 2)) for x in (0, 2 * a)]
        B.pop()
    pandantif(B, kub, cx, cz, ys, a, k=10); y = ys + a; B.lathe(kub, [(a, y), (a, y + .3)] + [(a * cos(t), y + .3 + a * .92 * math.sin(t)) for t in np.linspace(0, pi / 2, 10)], (cx, 0, cz), 32, inward=True)
    if dis_: kursunkubbe(B, cx, cz, tepe, a + .15, a * .95, 32, kas, alem=.35)
def avlu():
    B = Builder(); r = random.Random(7); C, D = 20.8, -55.4; XW, ZW = 29.1, -63.7; ys, a = 5.6, 3.7; YA = 10.4; Zp, YP = -30.4, 15.4; yp, ap = 8.6, 4.6
    # döşeme
    yatay(B, 'mermer-doseme', [(-C, D), (C, D), (C, Zp - .9), (-C, Zp - .9)], 0); [yatay(B, MK, q, 0) for q in ([(-XW, ZW), (XW, ZW), (XW, D), (-XW, D)], [(-XW, D), (-C, D), (-C, Zp - .5), (-XW, Zp - .5)], [(C, D), (XW, D), (XW, Zp - .5), (C, Zp - .5)])]
    B.box(MER, (0, Z0 / 2, (Zp - .5 - 20.3) / 2), (2 * XW, Z0, -20.3 - (Zp - .5))); B.box(MER, (0, Z0 / 4, Zp - .7), (2 * C, Z0 / 2, .4))
    # kuzey ve yan revakların gözleri
    CZ_ = [Zp - (Zp - D) * (i + .5) / 3 for i in range(3)]; g = (Zp - D) / 3; ga = (g - 2 * a) / 2; CX_ = [-C + 2 * C * (i + .5) / 5 for i in range(5)]; gx = (2 * C / 5 - 2 * a) / 2; zk = ZW + a; xk = XW - a; kp = dict(x0=a - 1.4, x1=a + 1.4, y0=0, y1=3.3, b='kemer', bos=1); P2 = [dict(x0=a + t - .65, x1=a + t + .65, y0=.9, y1=2.9) for t in (-1.7, 1.7)]
    for i, x in enumerate(CX_): goz2(B, x, zk, a, ys, {'n': (0, [kp] if i == 2 else P2), 'w': (gx, None), 'e': (gx, None)}, tepe=YA + .4)
    for s in (-1, 1):
        goz2(B, s * xk, zk, a, ys, {'n': (0, P2), ('e' if s > 0 else 'w'): (0, P2), 's': (.9 + ga - 0, None), ('w' if s > 0 else 'e'): (xk - a - C, None) if xk - a - C > .02 else (0, None)}, tepe=YA + .4)
        for i, z in enumerate(CZ_): goz2(B, s * xk, z, a, ys, {('e' if s > 0 else 'w'): (0, P2), 'n': (ga, None), 's': (ga, None)}, tepe=YA + .4)
    # gözler arasındaki duvar payeleri
    dolgu = lambda x0, x1, z0, z1: B.box(KT, ((x0 + x1) / 2, ys / 2, (z0 + z1) / 2), (x1 - x0 + .02, ys + .02, z1 - z0 + .02), skip='b')
    for i in range(1, 5): x = -C + i * 2 * C / 5; dolgu(x - gx, x + gx, ZW - .3, ZW + .12)
    for s in (-1, 1): X0, X1 = sorted((s * (xk - a), s * (CX_[-1] + a))); dolgu(X0, X1, ZW - .3, ZW + .12); U = sorted((s * (XW + .3), s * (XW - .12))); [dolgu(*U, z0, z1) for z0, z1 in ((zk + a, CZ_[2] - a), (CZ_[2] + a, CZ_[1] - a), (CZ_[1] + a, CZ_[0] - a))]
    # avluya bakan kemer duvarları
    def cephe_(p, q, cen, rad, ysx, y1, d, kolon, icz=True, kr_=.42):
        M, L = cerceve(p, q); B.push(M); O = [dict(x0=c - w, x1=c + w, y0=y_, y1=y_, b='kemer', k=18) for c, w, y_ in zip(cen, rad, ysx)]; y0 = min(ysx)
        for t in (1, -1): B.push(tr(0 if t > 0 else L, 0, 0 if t > 0 else -d) @ (np.eye(4) if t > 0 else ry(pi))); duvar(B, KT, L, y0, y1 if t > 0 else y1 - .4, [dict(o, x0=o['x0'] if t > 0 else L - o['x1'], x1=o['x1'] if t > 0 else L - o['x0']) for o in O]); B.pop()
        for o, c, w, y_ in zip(O, cen, rad, ysx): karin(B, c, w, y_, 0, d, 23 if w > 2 else 11); halka(B, c, w, y_, .55 if w > 2 else .4, .035, 23 if w > 2 else 11, t=.035)
        E = [0] + [v for o in O for v in (o['x0'], o['x1'])] + [L]; [B.face(KT, [(u, y0, -d), (v, y0, -d), (v, y0, 0), (u, y0, 0)], toward=V(u, -99, 0)) for u, v in zip(E[::2], E[1::2]) if v - u > .02]
        for c, y_ in kolon: sutun(B, MER, c, -d / 2, y_, y0 + .01, kr_, 'mukarnas', seg=24); B.lathe('bronz', [(kr_ * 1.03, 0), (kr_ * 1.03, .12)], (c, y_ + 1.05 * kr_ + .1, -d / 2), 24)
        [B.tube('demir', [(o['x0'], o['y1'] + .05, -d / 2), (o['x1'], o['y1'] + .05, -d / 2)], .03, 5) for o in O]; kornis(B, L, y1 - .1, k=.8); B.pop()
    cephe_((-C - .0, D), (C, D), [C + x for x in CX_], [a] * 5, [ys] * 5, YA, .9, [(i * 2 * C / 5, 0) for i in range(6)])
    for s in (-1, 1): p, q = (s * C, D), (s * C, Zp); p, q = (p, q) if s > 0 else (q, p); L = Zp - D; cephe_(p, q, sorted(abs(z - p[1]) for z in CZ_), [a] * 3, [ys] * 3, YA, .9, [(abs(D + (i + 1) * g - p[1]), 0) for i in range(2)])
    # son cemaat yeri: orta 9,2 m, iki yanında dar kemerler, sonra geniş gözler
    cz = -20.3 - ap - .0; W = 2 * C; kapi_o = dict(x0=ap - 3.3, x1=ap + 3.3, y0=0, y1=12.0, bos=1); P3 = [dict(x0=ap + t - .75, x1=ap + t + .75, y0=1.2, y1=3.6) for t in (-2.4, 2.4)]
    goz2(B, 0, cz, ap, yp, {'s': (0, [kapi_o]), 'e': (1.2, None), 'w': (1.2, None)}, tepe=YP + 1.6, kas=.9)
    for s in (-1, 1):
        d1, d2 = ('w', 'e') if s > 0 else ('e', 'w'); goz2(B, s * 15.0, cz, ap, yp, {'s': (0, P3), d1: (1.2, None), d2: (1.3, None)}, tepe=YP + .4)
        # dar gözün tonozu: kemer tepesinin altında alçak başlangıç
        t0 = math.asin(1.7 / ap); T = np.linspace(t0, pi, 16); F = lambda t: (cz - ap * cos(t), yp + ap * math.sin(t)); [B.face(KR, [(s * 5.8, F(u)[1], F(u)[0]), (s * 9.2, F(u)[1], F(u)[0]), (s * 9.2, F(v)[1], F(v)[0]), (s * 5.8, F(v)[1], F(v)[0])], toward=V(s * 7.5, yp, cz)) for u, v in zip(T, T[1:])]
        zl = F(t0)[0]; tonoz(B, KR, s * 7.5 - 1.7, s * 7.5 + 1.7, cz - ap, zl, yp, k=10); U = [1.7 * -cos(pi * i / 12) for i in range(13)]; [B.face(KR, [(s * 7.5 + u, yp + math.sqrt(max(0, 2.89 - u * u)), zl), (s * 7.5 + v, yp + math.sqrt(max(0, 2.89 - v * v)), zl), (s * 7.5 + v, yp + 1.7, zl), (s * 7.5 + u, yp + 1.7, zl)], toward=V(s * 7.5, yp, 99)) for u, v in zip(U, U[1:])]
        M, L = cerceve((s * 7.5 + 1.7, -20.3), (s * 7.5 - 1.7, -20.3)); B.push(M); duvar(B, KT, 3.4, 0, yp, [dict(x0=1.1, x1=2.3, y0=1.2, y1=3.6)]); pen(B, dict(x0=1.1, x1=2.3, y0=1.2, y1=3.6)); B.pop(); [(B.push(cerceve((s * u + .6, -20.3), (s * u - .6, -20.3))[0]), duvar(B, KT, 1.2, 0, yp), B.pop()) for u in (5.2, 9.8, 20.2, 20.35)]
        # köşe gözleri
        a4 = 4.1; x4 = XW - a4; goz2(B, s * x4, -20.3 - .5 - a4, a4, yp, {'s': (.5, [dict(x0=a4 + t - .7, x1=a4 + t + .7, y0=1.2, y1=3.6) for t in (-2, 2)]), ('e' if s > 0 else 'w'): (0, [dict(x0=a4 - .7, x1=a4 + .7, y0=1.2, y1=3.6)]), ('w' if s > 0 else 'e'): (.1, None)}, tepe=YP + .4); z4 = -20.3 - .5 - 2 * a4
        M, L = cerceve((s * XW, z4), (s * (XW - 2 * a4), z4)) if s < 0 else cerceve((s * (XW - 2 * a4), z4), (s * XW, z4)); B.push(M); o = dict(x0=a4 - 3.7, x1=a4 + 3.7, y0=0, y1=ys, b='kemer', k=18); duvar(B, KT, 2 * a4, 0, lambda u: yp + math.sqrt(max(0, a4 * a4 - (u - a4) ** 2)), [o], adim=.5); soge(B, KR, o, abs(z4 - Zp) + ga, esik=False); B.pop()
    M = cerceve((C, Zp), (-C, Zp))[0]; cephe_((C, Zp), (-C, Zp), [C - 15, C - 7.5, C, C + 7.5, C + 15], [ap, 1.7, ap, 1.7, ap], [yp] * 5, YP, .9, [(C + q, Z0) for q in (-20.2, -9.8, -5.2, 5.2, 9.8, 20.2)], kr_=.56)
    B.push(M); B.box(KT, (C, YP + .95, -.6), (13.0, 1.6, 1.2)); kornis(B, 13.0, YP + 1.7, x0=C - 6.5, k=.8); [(B.lathe(MER, [(1.05, 0), (1.05, .06), (.95, .08), (0, .08)], (C + q, 13.7, .0), 28, (pi / 2, 0, 0))) for q in (-8.3, 8.3)]; B.pop()
    # taç kapı
    B.push(tr(0, Z0, -20.95) @ ry(pi)); tackapi(B, MER, 7.4, 12.0, .66, 3.6, 3.2, 1.75, 0, 3, kapiw=2.3, sira=9); o = dict(x0=-1.15, x1=1.15, y0=0, y1=3.2); B.push(tr(0, 0, -1.75)); soge(B, MER, o, .06); soveler(B, MK, o, .2, .05, alt=False); B.pop()
    for s in (-1, 1): B.push(tr(s * 1.14, 0, -1.85) @ ry(s * 1.45)); B.box(AK, (-s * .56, 1.58, 0), (1.12, 3.14, .08)); [B.box(AH, (-s * .56, y, 0), (.8, .7, .11)) for y in (.6, 1.6, 2.6)]; B.pop()
    B.pop()
    # çatılar ve dış duvarlar
    def dam(cx, cz, bx, bz, y, r_): damgoz(B, 'kursun', cx, cz, bx, bz, r_, y, 32)
    [dam(x, ZW - .75 + (D - ZW + .75) / 2, C / 5, (D - ZW + .75) / 2, YA + .42, 3.0) for x in CX_]; xo = XW + 1.5
    for s in (-1, 1): [dam(s * (C + xo) / 2, z, (xo - C) / 2, h, YA + .42, 3.0) for z, h in [(ZW - .75 + (D - ZW + .75) / 2, (D - ZW + .75) / 2)] + [(z, g / 2) for z in CZ_]]; dam(s * (C + xo) / 2, (Zp - 20.3) / 2, (xo - C) / 2, (-20.3 - Zp) / 2, YP + .42, 3.4); dam(s * 14.9, (Zp - 20.3) / 2, C - 14.9, (-20.3 - Zp) / 2, YP + .42, 3.4)
    dam(0, (Zp - 20.3) / 2, 9.0, (-20.3 - Zp) / 2, YP + .42, 3.4); zo = ZW - 1.5
    def dis_d(p, q, y1, O, dem=True): M, L = cerceve(p, q); B.push(M); duvar(B, KT, L, DY - .5, y1, O); [pen(B, o) for o in O if not o.get('bos')]; B.box(KD, (L / 2, DY + .3, .1), (L, 1.6, .2)); kornis(B, L, y1 - .1); B.pop()
    P4 = lambda C_: [dict(x0=c - .7, x1=c + .7, y0=.9, y1=3.1) for c in C_] + [dict(x0=c - .55, x1=c + .55, y0=5.6, y1=7.0, b='kemer') for c in C_]
    kpo = lambda c: dict(x0=c - 3.0, x1=c + 3.0, y0=0, y1=8.4, bos=1); xs = [x + xo + t for x in CX_ if abs(x) > 1 for t in (-1.7, 1.7)] + [1.5 + a - 1.7 - 0 + 0, 1.5 + a + 1.7, 2 * xo - 1.5 - a - 1.7, 2 * xo - 1.5 - a + 1.7]; dis_d((xo, zo), (-xo, zo), YA, P4(xs) + [kpo(xo)])
    for s in (-1, 1): p, q = (s * xo, zo), (s * xo, Zp); p, q = (p, q) if s < 0 else (q, p); dis_d(p, q, YA, P4([abs(z + t - p[1]) for z in CZ_ + [zk] for t in (-1.7, 1.7)])); p, q = (s * xo, Zp), (s * xo, -20.3); p, q = (p, q) if s < 0 else (q, p); dis_d(p, q, YP, P4([5.0])); M, L = cerceve((s * xo, Zp), (s * C, Zp)) if s > 0 else cerceve((s * C, Zp), (s * xo, Zp)); B.push(M); duvar(B, KT, L, YA + .4, YP, []); kornis(B, L, YP - .1); B.pop()
    # kuzey kapısı: taç kapı, geçit, basamaklar
    B.push(tr(0, 0, zo - .6) @ ry(pi)); tackapi(B, MER, 7.0, 9.6, .7, 3.4, 3.0, 1.2, 0, 3, kapiw=2.4, sira=7); B.box(KT, (0, 9.75, -.35), (7.3, .3, 1.0)); o = dict(x0=-1.2, x1=1.2, y0=0, y1=3.0); B.push(tr(0, 0, -1.2)); soge(B, MER, o, .3); B.pop(); B.box(KD, (0, DY / 2 - .25, -.35), (7.0, -DY + .5 - .02, .7), skip='t'); B.pop()
    B.push(tr(0, 0, zo + .9)); [B.face(KT, q, toward=V(0, 1, .3)) for s in (-1, 1) for q in ([(s * 1.4, 0, 0), (s * 1.4, 0, .6), (s * 1.4, 3.3, .6), (s * 1.4, 3.3, 0)],)]; B.pop(); yatay(B, MK, [(-1.75, zo - .62), (1.75, zo - .62), (1.75, ZW + .02), (-1.75, ZW + .02)], -.004); o = dict(x0=-1.4, x1=1.4, y0=0, y1=3.3, b='kemer'); B.push(tr(0, 0, ZW)); soge(B, KR, o, .6, esik=False); B.pop(); B.push(tr(0, 0, ZW - .6) ); B.face(KT, [(-1.4, 3.0, 0), (1.4, 3.0, 0)] + [(1.4 * cos(t), 3.3 + 1.4 * math.sin(t), 0) for t in np.linspace(0, pi, 14)], toward=V(0, 3, 99)); B.pop()
    n = 6; [B.box(MK, (0, DY - .2 + (-DY / n * (n - i)) / 2 + .1, zo - .6 - .36 * (i + .5) - .0), (7.4 + .7 * i, -DY / n * (n - i) + .2 - .001, .36 + .002)) for i in range(n)]
    # şadırvan: on altı kenarlı mermer hazne, ajurlu kuşak, ortada çanak
    y = 0; R = 3.0; zc = -43.2; B.lathe(MK, [(R + 1.5, 0), (R + 1.5, .14), (R + .95, .15), (R + .95, .05), (R + .3, .05)], (0, y, zc), 16); B.lathe(MER, [(R + .25, 0), (R + .25, .35), (R, .45), (R, 1.35), (R + .16, 1.45), (R + .16, 1.6), (R + .02, 1.7), (R + .02, 2.25), (R + .22, 2.35), (R + .22, 2.5), (R - .2, 2.5), (R - .2, 1.9), (0, 1.9)], (0, y, zc), 16); B.lathe('su', [(R - .2, 2.2), (0, 2.2)], (0, y, zc), 16); B.lathe(MER, [(.4, 1.9), (.3, 2.7), (1.1, 3.05), (1.2, 3.2), (1.05, 3.2), (.2, 3.0), (0, 3.0)], (0, y, zc), 20)
    for i in range(16):
        t = (i + .5) / 16 * 2 * pi; ap_ = R * cos(pi / 16); B.push(tr(ap_ * cos(t), y, zc + ap_ * math.sin(t)) @ ry(pi / 2 - t)); [B.box('gri', (q, 1.97, .02), (.1, .38, .012)) for q in np.linspace(-.45, .45, 6)]; B.box('bronz', (0, .92, .08), (.05, .05, .16)); B.box('bronz', (0, 1.0, .1), (.12, .03, .03)); B.box(MK, (0, .92, .012), (.8, .62, .02)); B.pop()
        t2 = i / 16 * 2 * pi; B.box(MK, ((R + 1.95) * cos(t2), .19, zc + (R + 1.95) * math.sin(t2)), (.5, .38, .42), (0, -t2, 0)) if i % 2 else None
    return B
# ============================================================ çevre
def medrese(B, cx, cz, w=38, h=5.6, y=DY, der=(1, 0)):
    a = w / 2; k = 5.2; M = tr(cx, y, cz); B.push(M)
    for i, (p, q) in enumerate((((-a, a), (a, a)), ((a, a), (a, -a)), ((a, -a), (-a, -a)), ((-a, -a), (-a, a)))):
        m, L = cerceve(p, q); B.push(m); n = 8; O = [dict(x0=L * (j + .5) / n - .5, x1=L * (j + .5) / n + .5, y0=1.0, y1=2.7) for j in range(n)]; duvar(B, KT, L, -1.5, h, O); [pen(B, o) for o in O]; kornis(B, L, h - .1, k=.7); B.pop(); p2, q2 = [(v[0] * (a - k) / a, v[1] * (a - k) / a) for v in (p, q)]; m, L = cerceve(q2, p2); B.push(m); duvar(B, KD, L, 0, h, []); B.pop()
    yatay(B, 'cim', [(-a + k, -a + k), (a - k, -a + k), (a - k, a - k), (-a + k, a - k)], .02); n = 7; g = w / n
    for i in range(n):
        for j in range(n):
            if i in (0, n - 1) or j in (0, n - 1): x, z = -a + g * (i + .5), -a + g * (j + .5); damgoz(B, 'kursun', x, z, g / 2 + .02, g / 2 + .02, 1.9, h + .32, 16); kursunkubbe(B, x, z, h + .3, 1.95, 1.7, 16, .4, alem=.25); (i + j) % 2 and (B.box(KD, (x + g / 2, h + 1.6, z + g / 2), (.6, 2.8, .6)), B.lathe('kursun', [(.45, 0), (0, .7)], (x + g / 2, h + 3.0, z + g / 2), 8))
    x, z = der[0] * (a + 1.5), der[1] * (a + 1.5); B.box(KT, (x, h / 2 + .8, z), (9.4, h + 4.6, 9.4)); kursunkubbe(B, x, z, h + 3.1, 4.3, 3.8, 32, .9, alem=.4); B.pop()
def cevre():
    B = Builder(); r = random.Random(3); medrese(B, 38, 68, 36, der=(0, -1)); medrese(B, -38, 68, 36, der=(0, -1))
    # avlu çevre duvarı: pencereli alçak duvar, kuzeyde kapı
    X, Z0_, Z1_ = 64, -104, 88
    for p, q in (((-X, Z0_), (-5, Z0_)), ((5, Z0_), (X, Z0_)), ((X, Z0_), (X, Z1_)), ((X, Z1_), (-X, Z1_)), ((-X, Z1_), (-X, Z0_))):
        L = math.dist(p, q); n = max(1, int(L / 12)); O = [dict(x0=L * (i + .5) / n - .7, x1=L * (i + .5) / n + .7, y0=DY + 1.1, y1=DY + 2.4) for i in range(n)]
        for t in (1, -1): M, _ = cerceve(p, q) if t > 0 else cerceve(q, p); B.push(M); B.push(tr(0, 0, .3)); duvar(B, KD, L, DY - 1.5, DY + 3.3, O); t > 0 and [soge(B, KD, o, .6) for o in O]; [B.box('demir', ((o['x0'] + o['x1']) / 2 + q_, (o['y0'] + o['y1']) / 2, -.3), (.04, 1.3, .04), skip='tb') for o in O for q_ in (-.35, 0, .35) if t > 0]; B.pop(); B.pop()
        M, _ = cerceve(p, q); B.push(M); B.box(KT, (L / 2, DY + 3.4, 0), (L + .2, .22, .9)); B.pop()
    B.push(tr(0, DY, Z0_)); [B.box(KT, (s * 4.2, 3.2, 0), (2.4, 6.4, 1.6)) for s in (-1, 1)]; kemer(B, KT, -3.0, 3.0, 0, 3.4, 1.4, 0, 'sivri', .9, KR); B.box('kursun', (0, 8.1, 0), (11.4, .24, 2.0)); B.box(KT, (0, 7.6, 0), (11, .8, 1.6)); B.pop()
    # arasta: batıda uzun kemerli çarşı
    B.push(tr(-74, DY - 2.2, -6)); B.box(KD, (0, 2.6, 0), (15, 5.2, 170)); kesit(B, 'kursun', [(-7.8, 5.2), (7.8, 5.2), (5.4, 7.2), (2.2, 8.4), (-2.2, 8.4), (-5.4, 7.2)], -85.4, 85.4); [B.box('koyu', (7.52, 1.5, z), (.06, 3.0, 3.2)) for z in np.arange(-80, 84, 6.4)]; B.pop()
    # taş yollar
    yol_ = lambda P, w: [(B.push(cerceve(p, q, DY + .03)[0]), yatay(B, 'doseme', [(0, -w / 2), (math.dist(p, q), -w / 2), (math.dist(p, q), w / 2), (0, w / 2)], 0), B.pop()) for p, q in zip(P, P[1:])]
    yol_([(0, -104), (0, -67.5)], 7); yol_([(-34.8, -74), (-3.5, -74)], 4); yol_([(3.5, -74), (34.8, -74)], 4); yol_([(-36.8, -76), (-36.8, 40)], 4); yol_([(36.8, -76), (36.8, 40)], 4); yol_([(-34.8, 38), (34.8, 38)], 4)
    [levha(B, x, z, yaw, DY, 'SELİMİYE CAMİİ', 1.3, .5) for x, z, yaw in ((5.2, -92, 2.6),)]
    [B.box('ahsap', (s * 5.2, DY + .45, z), (.5, .08, 1.8)) for s in (-1, 1) for z in (-86, -80)]; [B.box('demir', (s * 5.2, DY + .22, z + q), (.4, .44, .06)) for s in (-1, 1) for z in (-86, -80) for q in (-.7, .7)]
    return B
def sehir():
    """Tepenin çevresindeki kent: kiremit çatılı, sade kütleler"""
    B = Builder(); r = random.Random(12); RNK = [boya(h, 'siva') for h in ('#e6dcc8', '#d8c7a8', '#cfd3cf', '#d9b89a', '#e9e4d8')]
    for i in range(430):
        a, R = r.uniform(0, 2 * pi), 118 + 330 * r.random() ** 1.1; x, z = R * cos(a), 0 + R * math.sin(a)
        if abs(x) < 86 and -118 < z < 104: continue
        w, d, k = r.uniform(9, 17), r.uniform(8, 12), r.choice((2, 3, 3, 4)); y = float(zemin(np.array(x), np.array(z))) - .8; h = 3 * k + .8; yaw = a + r.choice((0, pi / 2)) + r.uniform(-.1, .1); m = r.choice(RNK); B.push(yercer(x, z, yaw, y)); B.box(m, (0, h / 2, 0), (w, h, d), skip='tb'); e = .5; t = d * .24
        for s in (-1, 1): B.face('kiremit', [(-w / 2 - e, h, s * (d / 2 + e)), (w / 2 + e, h, s * (d / 2 + e)), (w / 2 + e, h + t, 0), (-w / 2 - e, h + t, 0)], toward=V(0, 999, s * 99)); B.face(m, [(s * w / 2, h, -d / 2), (s * w / 2, h, d / 2), (s * w / 2, h + t, 0)], toward=V(s * 99, h, 0)); [B.face('koyu', [(q - .5, 1.7 + 3 * j, s * (d / 2 + .02)), (q + .5, 1.7 + 3 * j, s * (d / 2 + .02)), (q + .5, 3.1 + 3 * j, s * (d / 2 + .02)), (q - .5, 3.1 + 3 * j, s * (d / 2 + .02))], toward=V(q, 2, s * 99)) for j in range(k) for q in np.arange(-w / 2 + 1.6, w / 2 - 1, 2.6)]
        B.pop()
    for x, z, s in ((-190, -150, 1.0), (150, -210, .8), (-120, 230, .9)):   # uzaktaki küçük camiler
        y = float(zemin(np.array(x), np.array(z))); B.push(tr(x, y, z)); B.box(KT, (0, 5, 0), (22, 11, 22)); kursunkubbe(B, 0, 0, 10.4, 9.5, 8, 24, 2); B.pop(); minare(B, KT, x + 14, z, y, 34, 1.2)
    return B
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = np.maximum(np.maximum(np.abs(x) - 82, 0), np.maximum(np.maximum(-108 - z, z - 92), 0)); d = np.hypot(np.maximum(np.abs(x) - 82, 0), np.maximum(np.maximum(-108 - z, z - 92), 0)); R = np.hypot(x, z); q = yumusak(d / 260); uz = yumusak((R - 700) / 1300)
    ic_ = (np.abs(x) < 29.5) & (z > -64.6) & (z < 19.4) | (np.abs(x) < 6.4) & (z > 19) & (z < 26.8); return np.where(ic_, DY - 1.6, DY - 17 * q + 1.2 * fgur(x * .012, z * .012, 0, 4) * yumusak(d / 40) + 34 * uz * (.5 + .5 * fgur(x * .0014, z * .0014, 0, 5)))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .05, z * .05, 0, 1); m = .5 + .5 * fgur(x * .35, z * .35, 0, 2); g = karis(linr('#86914f'), linr('#75854a'), n); g = karis(g, linr('#a99c74'), yumusak((m - .5) / .3) * .5); yol = np.minimum.reduce([np.abs(x) - 3.4 + 99 * ((z > -66) | (z < -106)), np.abs(np.abs(x) - 36.8) - 2 + 99 * ((z > 41) | (z < -77)), np.abs(z + 74) - 2 + 99 * (np.abs(x) > 38), np.abs(z - 38) - 2 + 99 * (np.abs(x) > 38)]); g = karis(g, linr('#b9ab8a'), yumusak((.9 - yol) / 1.0) * .8); return [c * q for c, q in zip(g, (.9, .8, .92))]
ARAZI = dict(cx=0, cz=-8, yari=2300, R=88, n=230, isik=1024)
SINIR = [(-40, -100), (40, -100), (40, 40), (-40, 40)]
BAS = (0, DY, -98, pi)
def model(): return {'ic': ic(), 'esya': esya(), 'dis': dis(), 'avlu': avlu(), 'minare': minare_(), 'cevre': cevre(), 'uzak-sehir': sehir()}
def serp(r):
    A_ = []; dol = lambda x, z: abs(x) < 34 and -72 < z < 32 or abs(x) < 6 and z < -60 or abs(abs(x) - 36.8) < 3.4 or abs(z + 74) < 3.4 and abs(x) < 38 or abs(z - 38) < 3.4 or abs(abs(x) - 38) < 22 and z > 44 or abs(x) > 61
    for i in range(1200):
        x, z = r.uniform(-60, 60), r.uniform(-101, 85)
        if len(A_) < 64 and not dol(x, z) and not any(math.hypot(x - a[1], z - a[2]) < 7.5 for a in A_): s = i % 3 == 0; A_.append((14 if s else r.choice((9, 11, 12)), x, z, r.uniform(8, 12) if s else r.uniform(5, 9), r.uniform(.85, 1.02)))
    for _ in range(500): a, R = r.uniform(0, 2 * pi), r.uniform(125, 900); A_.append((r.choice((9, 10, 11, 12, 14)), R * cos(a), R * math.sin(a), r.uniform(6, 13), r.uniform(.8, 1.0)))
    for _ in range(9000):
        x, z = r.uniform(-60, 60), r.uniform(-101, 85)
        if not dol(x, z): A_.append((r.choice(('ot', 'ot', 'ot', 'cicek')), x, z, r.uniform(.15, .38), r.uniform(.88, 1.05)))
    return A_
DURAK = [('sinan', 0, DY, -86), ('minare', -36.8, DY, -34), ('avlu', 8.5, 0, -46.5), ('kapi', 0, Z0, -24.6), ('mekan', 0, Z0, -11), ('kubbe', -5.4, Z0, 0), ('lale', 1.2, Z0, -5.2), ('mihrap', 0, Z0, 20.2), ('galeri', -18.0, YG, 0), ('cini', 11.2, YG, 13.6)]
