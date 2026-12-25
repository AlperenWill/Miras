"""Göbeklitepe (Şanlıurfa): D yapısı (oval taş duvar, seki, 11 halka dikilitaşı, ortada iki büyük T dikilitaş), komşu yapılar, aslanlı dikilitaş yapısı, taş ocağı.
Kaynak: docs/GOBEKLITEPE.md. Kaynaklı ölçüler: D yapısı ~14 m, orta taşlar ~5,4 ve ~5,3 m, 20 cm'lik yuva, ~7 m'lik yarım taş.
Duvar yükseklikleri, halka taşlarının sırası, komşu yapılar, yürüyüş yolu ve çatının biçimi temsilîdir. Güney = +z."""
from yer_kit import *
TAS = boya('#fff8ea', 'tuf'); MOL = boya('#fff0d8', 'moloz'); TOP = boya('#e6d2b4', 'toprak')
for _a, _h in (('d18', 5.4), ('d18on', 5.4), ('d31', 5.3), ('d31on', 5.3), ('d43', 3.7), ('d33', 3.7), ('d20', 3.6), ('d38', 3.6), ('aslan', 1.9)): gy.TILE['img:' + _a] = 1.0; gy.MATS['img:' + _a] = ('#c6b594', .92, 0)
YY = 3.4; EA, EB = 1.08, .95; BAS = (3.5, 0, 39, .12); SINIR = [(-50, 44), (26, 44), (30, 26), (8, 11), (12, -4), (12, -26), (-12, -26), (-50, -16)]
ISIK = {'d': (3072, 40), 'cevre': (2560, 28)}; GUNES = ((.5, .62, .62), 3.1, (1, .93, .82)); TAVAN = 200; ADIM = .2; YASAK = {'koyu', 'su'}; ISIKGECER = {'uzak-cati'}
E_ = lambda t, R: (R * EA * cos(t), R * EB * math.sin(t)); RE_ = lambda x, z: np.hypot(np.asarray(x) / EA, np.asarray(z) / EB)
YAPI = [('c', 22.5, -6, 6.4), ('b', 21, 12, 4.6)]                                       # komşu yapılar (yalnız kenardan görülür): x, z, iç yarıçap
OCAK = (-39, -1); OW, OH = 13.0, 8.0; OY = 1.75; ASL = (-4.5, -17.5); AW, AH = 6.4, 5.2
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); n = fgur(x * .04, z * .04, 0, 3); r = np.hypot((x - 6) / 1.25, z + 2); tepe = YY - 3.1 * yumusak((r - 21) / 26) - 7 * yumusak((r - 48) / 80) + .28 * n * yumusak((r - 17) / 8)
    q = np.maximum(np.abs(x - OCAK[0]) / (OW / 2 + 1), np.abs(z - OCAK[1]) / (OH / 2 + 1)); k = 1 - yumusak((q - 1) / .7); tepe = tepe * (1 - k) + (OY - .05) * k; h = tepe
    bol = 18 * fgur(x * .005, z * .005, 0, 4) * yumusak((r - 110) / 200); gun = yumusak((z - 60) / 500); uz = yumusak((r - 300) / 900) * (1 - gun) * (60 + 70 * fgur(x * .0021, z * .0021, 0, 6)); return h + bol * (1 - .8 * gun) + uz - 26 * gun
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def araziKes(x, z):
    m = (RE_(x, z) < 9.7) | ((np.abs(x) < 1.0) & (z > 6) & (z < 12.4)) | ((np.abs(x - OCAK[0]) < OW / 2 - .1) & (np.abs(z - OCAK[1]) < OH / 2 - .1)) | ((np.abs(x - ASL[0]) < AW / 2 + .1) & (np.abs(z - ASL[1]) < AH / 2 + .1))
    for _, a, b, R in YAPI: m = m | (np.hypot(x - a, z - b) < R + 2.5)
    return m
YOL = [(egri([(4, 45), (3.2, 36), (1.5, 27), (0, 19), (0, 14.2)]), 2.4), (egri([(1.5, 27), (-10, 21), (-22, 11), (-30.5, 5.2)]), 1.8), (egri([(-13.6, -5), (-12.5, -11), (-8.8, -16.4)]), 1.8)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .06, z * .06, 0, 1); m = .5 + .5 * fgur(x * .3, z * .3, 0, 2); r = np.hypot((x - 6) / 1.25, z + 2); g = karis(linr('#a08a55'), linr('#8c8a4c'), n); g = karis(g, linr('#c9a97e'), yumusak((26 - r) / 9) * (.65 + .3 * m)); g = karis(g, linr('#cbbd9f'), yumusak((m - .62) / .2) * .5 * (r < 140)); g = karis(g, linr('#a5794f'), yumusak((r - 170) / 200) * n * .7)
    return karis(g, linr('#d2b88e'), yumusak((.5 + .5 * n - yolu(x, z)) / .5) * .8)
ARAZI = dict(cx=-6, cz=4, yari=62, R=2400, n=290, mal='cim', isik=64)
def tdiki(B, L, Lh, th, H, hh, yan='', on='', taban=0., p=.05):
    """T biçimli dikilitaş. Yerel: geniş yüz ±x'e, ön (karın) yüzü +z'ye bakar. L: gövdenin genişliği (z), Lh: başın genişliği, th: kalınlık, hh: başın yüksekliği"""
    a, b = L / 2, Lh / 2; y = H - hh; O_ = [(-a, taban), (a, taban), (a * .98, y - .1), (b, y + .12), (b * 1.0, H - .1), (b * .55, H), (-b * .7, H - .03), (-b, H - .16), (-b, y + .14), (-a * .98, y - .1)]; c = (0, H * .6)
    ic_ = [(max(-1, min(1, 1)) and (q - p * (1 if q > 0 else -1), max(taban, w - (p if w > H - .3 else 0)))) for q, w in O_]; uv = lambda q, w, s: ((s * q / Lh + .5) * .996 + .002, w / H * .996 + .002)
    for s in (-1, 1):
        m = 'img:' + yan if yan else TAS; X = s * th / 2
        for K in ([0, 1, 2, 9], [9, 2, 3, 4, 5, 6, 7, 8]): P = [ic_[k] for k in K]; B.face(m, [(X, w, q) for q, w in P], [uv(q, w, 1) for q, w in P] if yan else [(q + s, w) for q, w in P], toward=V(s * 99, y, 0))
        for i in range(1, 10):
            j = (i + 1) % 10; A_, C_, D_, F_ = O_[i], O_[j], ic_[j], ic_[i]; mm = V(0, (A_[1] + C_[1]) / 2, (A_[0] + C_[0]) / 2); d = V(0, -(C_[0] - A_[0]), C_[1] - A_[1]); B.face(TAS, [(s * (th / 2 - p), A_[1], A_[0]), (s * (th / 2 - p), C_[1], C_[0]), (X, D_[1], D_[0]), (X, F_[1], F_[0])], toward=mm + d * 9 + V(s * 99, 0, 0), smooth=True)
    for i in range(1, 10):
        j = (i + 1) % 10; A_, C_ = O_[i], O_[j]; mm = V(0, (A_[1] + C_[1]) / 2, (A_[0] + C_[0]) / 2); d = V(0, -(C_[0] - A_[0]), C_[1] - A_[1]); w = th / 2 - p; Q = [(-w, A_[1], A_[0]), (w, A_[1], A_[0]), (w, C_[1], C_[0]), (-w, C_[1], C_[0])]
        if on and i == 1: B.face('img:' + on, Q, [((q[0] / (2 * w) + .5) * .99 + .005, q[1] / H) for q in Q], toward=mm + d * 99)
        else: B.face(TAS, Q, toward=mm + d * 99)
def halkaduvar(B, f, t0, t1, R, y0, tepe, kal, tohum, ic=True, mat=MOL, adim=.42):
    """Kuru örgü eğri duvar: f(t, R) → (x, z); tepe(t): üst kot. Yüzü hafif girintili çıkıntılı, üstü iri taşlı"""
    r = random.Random(tohum); n = max(3, round((t1 - t0) * R / adim)); T_ = np.linspace(t0, t1, n + 1); H = max(tepe(t) for t in T_) - y0; m = max(2, round(H / .4)); g = lambda t, k, RR, s: (lambda q: V(q[0], y0 + (tepe(t) - y0) * k / m, q[1]))(f(t, RR + s * .05 * float(fgur(cos(t) * 9, math.sin(t) * 9, k * .9, tohum, 2)) + s * .03 * k / m * 2))
    for RR, s in ((R, 1), (R + kal, -1)):
        for i in range(n):
            a, b = T_[i], T_[i + 1]; cx, cz = f((a + b) / 2, RR + (-9 if s > 0 else 9))
            for k in range(m): B.face(mat, [g(a, k, RR, s), g(b, k, RR, s), g(b, k + 1, RR, s), g(a, k + 1, RR, s)], [(a * RR, k * H / m), (b * RR, k * H / m), (b * RR, (k + 1) * H / m), (a * RR, (k + 1) * H / m)], toward=V(cx, y0 + H * k / m, cz), smooth=True)
    for i in range(n): a, b = T_[i], T_[i + 1]; B.face(mat, [g(a, m, R, 1), g(b, m, R, 1), g(b, m, R + kal, -1), g(a, m, R + kal, -1)], toward=V(0, 999, 0))
    for t, s in ((t0, -1), (t1, 1)):
        q = f(t + s * .5, R + kal / 2)
        for k in range(m): B.face(mat, [g(t, k, R, 1), g(t, k + 1, R, 1), g(t, k + 1, R + kal, -1), g(t, k, R + kal, -1)], [(0, k * .4), (0, k * .4 + .4), (kal, k * .4 + .4), (kal, k * .4)], toward=V(q[0], y0, q[1]))
    t = t0
    while t < t1 - .02:                                                                     # üst sıra: tek tek taşlar
        w = r.uniform(.28, .62); dt = w / R; h = r.uniform(.14, .3); tt = t + dt / 2
        if tt < t1 and r.random() < .86: e = r.uniform(.2, kal - .2); q = f(tt, R + e); d = f(tt + .01, R + e); B.box(TAS, (q[0], tepe(tt) + h / 2 - .05, q[1]), (w * .94, h, r.uniform(.3, .5)), (r.uniform(-.06, .06), -math.atan2(d[1] - q[1], d[0] - q[0]) + r.uniform(-.2, .2), r.uniform(-.06, .06)))
        t += dt * r.uniform(1, 1.25)
def seki(B, f, t0, t1, R, d, h, mat=TAS, tohum=0):
    r = random.Random(tohum); t = t0
    while t < t1 - .03:
        a, b = t, min(t1, t + r.uniform(.55, 1.05) / R); y = h + r.uniform(-.025, .025); P = [f(a + .004, R - d), f(b - .004, R - d), f(b - .004, R + .06), f(a + .004, R + .06)]; m_ = f((a + b) / 2, 0.0); B.face(mat, [(p[0], y, p[1]) for p in P], toward=V(0, 999, 0)); B.face(mat, [(P[0][0], y - .11, P[0][1]), (P[1][0], y - .11, P[1][1]), (P[1][0], y, P[1][1]), (P[0][0], y, P[0][1])], toward=V(m_[0], y, m_[1]))
        Q = [f(a, R - d + .07), f(b, R - d + .07)]; B.face(MOL, [(Q[0][0], 0, Q[0][1]), (Q[1][0], 0, Q[1][1]), (Q[1][0], y - .02, Q[1][1]), (Q[0][0], y - .02, Q[0][1])], [(a * R, 0), (b * R, 0), (b * R, h), (a * R, h)], toward=V(m_[0], 0, m_[1])); t = b
A0 = math.radians(108); A1 = math.radians(432); HALKA = [math.radians(a) for a in np.linspace(123, 417, 11)]
def dyapi():
    B = Builder(); r = random.Random(8)
    for i in range(10):                                                                      # düzleştirilmiş anakaya taban
        for j in range(48): a, b = j / 48 * 2 * pi, (j + 1) / 48 * 2 * pi; R0, R1 = i * .72, (i + 1) * .72; P = [E_(a, R0), E_(b, R0), E_(b, R1), E_(a, R1)]; P = P[1:] if i == 0 else P; B.face(TAS, [(p[0], 0, p[1]) for p in P], toward=V(0, 999, 0))
    ic_t = lambda t: 2.35 + .35 * float(gur(cos(t) * 2.2, math.sin(t) * 2.2, 1, 4)); dis_t = lambda t: 3.42 + .18 * float(gur(cos(t) * 3, math.sin(t) * 3, 2, 7))
    G0, G1 = math.radians(90 + 7.6), math.radians(450 - 7.6); seki(B, E_, G0 + .03, G1 - .03, 7.0, .62, .46, tohum=2); halkaduvar(B, E_, G0, G1, 7.0, 0, ic_t, .85, 3); halkaduvar(B, E_, math.radians(90 + 5.9), math.radians(450 - 5.9), 9.2, 1.9, dis_t, .8, 5)
    n = 72; T_ = np.linspace(math.radians(96.5), math.radians(443.5), n + 1)
    for a, b in zip(T_, T_[1:]):                                                             # iki duvar arasındaki dolgu
        q = lambda t, R: (lambda p: (p[0], ic_t(t) - .12 + .12 * float(gur(p[0] * .8, p[1] * .8, 0, 3)) + (R - 7.8) * .12, p[1]))(E_(t, R)); [B.face(TOP, [q(a, u), q(b, u), q(b, v), q(a, v)], toward=V(0, 999, 0), smooth=True) for u, v in ((7.8, 8.5), (8.5, 9.24))]
    for i in range(60): t = r.uniform(math.radians(100), math.radians(440)); R = r.uniform(8.0, 9.0); p = E_(t, R); kayac(B, TAS, p[0], ic_t(t) + (R - 7.8) * .12 - .06, p[1], r.uniform(.1, .26), None, i, 7)
    # giriş merdiveni (temsilî yer): çevre kotundan tabana
    basamak(B, (0, 12.6, YY), (0, 6.8, 0), 1.66, TAS, .2, .6, yan=False)
    for s in (-1, 1):
        M, L = cerceve((s * .84, 6.5), (s * .84, 12.7)) if s < 0 else cerceve((s * .84, 12.7), (s * .84, 6.5)); B.push(M); f = lambda x: (x if s < 0 else L - x); duvar(B, MOL, L, -.1, lambda x: max(1.4, min(YY + .28, .9 + f(x) * .62)) + .06 * math.sin(x * 7), [], adim=.5); [B.box(TAS, (x, max(1.4, min(YY + .28, .9 + f(x) * .62)) + .02, -.2), (.5, .2, .5), (0, .1 * math.sin(x * 5), 0)) for x in np.arange(.25, L, .52)]; B.pop()
    [B.face(TOP, [(s * .8, YY - .02, 9.3), (s * 1.7, YY - .02, 9.3), (s * 1.7, YY - .02, 12.75), (s * .8, YY - .02, 12.75)], toward=V(0, 999, 0)) for s in (-1, 1)]
    # halka dikilitaşları: ön yüzleri merkeze bakar
    AD = {3: 'd38', 4: 'd43', 7: 'd33', 9: 'd20'}
    for i, t in enumerate(HALKA):
        H = (3.3, 3.5, 3.4, 3.6, 3.7, 3.5, 3.6, 3.7, 3.4, 3.6, 3.3)[i]; p = E_(t, 6.35 if i in AD else 6.6); q = E_(t, 0); B.push(yercer(p[0], p[1], math.atan2(-p[0], -p[1]), 0) @ rz(r.uniform(-.02, .02))); L, Lh = (1.55, 2.2) if i in AD else (1.3, 1.95)
        (i in (6,)) and B.pop() is None and (B.push(yercer(p[0], p[1], math.atan2(-p[0], -p[1]), 0)), None); tdiki(B, L, Lh, .36 if i not in AD else .4, H, .95, AD.get(i, '')); B.box(TAS, (0, .06, 0), (.75, .14, L + .35)); B.pop()
    # ortadaki iki büyük dikilitaş ve anakayadan yontulmuş kaideleri
    for ad, x, H in (('d18', 1.75, 5.4), ('d31', -1.75, 5.3)):
        B.push(tr(x, 0, -.3)); w, l, h = 1.5, 2.7, .32; B.box(TAS, (0, h / 2 - .02, 0), (w, h + .04, l)); B.box(TAS, (0, .02, 0), (w + .5, .08, l + .5)); B.push(tr(0, .12, 0)); tdiki(B, 1.5, 2.7, .55, H, 1.25, ad, ad + 'on'); B.pop()
        [B.box(TAS, (s * .36, h + .05, z), (.16, .13, .4), (0, .2 * s, 0)) for s in (-1, 1) for z in (-.5, .1, .6)]
        if ad == 'd18':                                                                      # kaidenin ön yüzündeki yedi kuş
            B.push(tr(0, 0, l / 2)); K = [q for i in range(7) for q in ((-.6 + i * .2, .13, -.54 + i * .2, .13, .042, .034, .03), (-.55 + i * .2, .15, -.53 + i * .2, .2, .016, .016, .025), (-.53 + i * .2, .205, -.5 + i * .2, .2, .02, .008, .025))]; kabart(B, TAS, w - .02, h - .02, 110, 24, K, bos=True); B.pop()
        B.pop()
    # kırık taş parçaları, kazı kovası
    for i, (x, z) in enumerate(((-4.6, 1.6), (4.8, 2.0), (3.6, -4.2), (-3.9, -4.0))): kayac(B, TAS, x, .02, z, r.uniform(.18, .32), None, 70 + i, 8)
    return B
def cevre():
    B = Builder(); r = random.Random(4)
    for ad, cx, cz, R in YAPI:                                                               # komşu yapılar: içine inilmez, kenardan bakılır
        f = lambda t, q, cx=cx, cz=cz: (cx + q * cos(t), cz + q * math.sin(t)); yatay(B, TAS, [f(t, R + .1) for t in np.linspace(0, 2 * pi, 41)[:-1]], .4); B.push(tr(0, .4, 0)); seki(B, f, 0, 2 * pi, R, .6, .44, tohum=R); B.pop(); halkaduvar(B, f, 0, 2 * pi - .001, R, .4, lambda t: 2.3 + .4 * float(gur(cos(t) * 2, math.sin(t) * 2, R, 2)), .8, 11); halkaduvar(B, f, 0, 2 * pi - .001, R + 1.8, 1.8, lambda t: YY + .1 + .15 * float(gur(cos(t) * 3, math.sin(t) * 3, R, 6)), .75, 13)
        for a, b in zip(np.linspace(0, 2 * pi, 41), np.linspace(0, 2 * pi, 41)[1:]): B.face(TOP, [(*f(a, R + .7),)[:1] + (2.2,) + f(a, R + .7)[1:], f(b, R + .7)[:1] + (2.2,) + f(b, R + .7)[1:], f(b, R + 1.9)[:1] + (2.35,) + f(b, R + 1.9)[1:], f(a, R + 1.9)[:1] + (2.35,) + f(a, R + 1.9)[1:]], toward=V(cx, 999, cz))
        n = 9 if ad == 'c' else 7
        for i in range(n):
            t = (i + .4) / n * 2 * pi; p = f(t, R - .35); B.push(yercer(p[0], p[1], math.atan2(cx - p[0], cz - p[1]), .4)); k = (1, .9, .62, 1, .8, .95, .55, 1, .85)[i]; tdiki(B, 1.1, 1.7 if k > .7 else 1.12, .34, 3.1 * k, .8 if k > .7 else .2); B.pop()
        for s in (-1, 1): B.push(tr(cx + s * 1.25, .4, cz)); k = 1 if s > 0 or ad == 'b' else .5; tdiki(B, 1.2, 2.0 if k == 1 else 1.22, .42, 3.7 * k, .95 if k == 1 else .2); B.box(TAS, (0, .08, 0), (1.0, .2, 1.7)); B.pop()
    # aslanlı dikilitaş yapısı: dikdörtgen oda, parlatılmış kireç taban
    ax, az = ASL; y = YY - .62; B.push(tr(ax, y, az)); yatay(B, boya('#c9a184', 'siva'), [(-AW / 2, -AH / 2), (AW / 2, -AH / 2), (AW / 2, AH / 2), (-AW / 2, AH / 2)], .0)
    ks = [((-AW / 2, -AH / 2), (AW / 2, -AH / 2)), ((AW / 2, -AH / 2), (AW / 2, AH / 2)), ((AW / 2, AH / 2), (-AW / 2, AH / 2)), ((-AW / 2, AH / 2), (-AW / 2, AH / 2 - 1.2)), ((-AW / 2, -AH / 2 + 2.6), (-AW / 2, -AH / 2))]
    for i, (a, b) in enumerate(ks):
        M, L = cerceve(a, b); B.push(M); tp = lambda x: 1.0 + .12 * math.sin(x * 2.3 + i); duvar(B, MOL, L, -.1, tp, [], adim=.5); B.push(tr(0, 0, -.6)); [B.box(TAS, (x, tp(x) - .02, .3), (.5, .2, .64), (0, .08 * math.sin(x * 9), 0)) for x in np.arange(.25, L, .52)]; B.pop(); [B.face(MOL, [(x, -.1, 0), (x, -.1, -.6), (x, 1, -.6), (x, 1, 0)], toward=V(x + (99 if x else -99), 0, 0)) for x in (0, L)]; B.pop()
    [B.box(MOL, (a * (AW / 2 + .3), .42, b * (AH / 2 + .3)), (.6, 1.1, .6)) for a in (-1, 1) for b in (-1, 1)]
    for i in range(3): B.box(TAS, (-AW / 2 - .12 - .36 * i, -.1 + .2 * i, -AH / 2 + 3.3), (.4, .4, 1.3))
    for x, z, s in ((1.3, -.9, 'aslan'), (1.3, 1.0, 'aslan'), (-1.0, -.9, ''), (-1.0, 1.0, '')): B.push(tr(x, 0, z) @ ry(pi / 2)); tdiki(B, .72, 1.12, .3, 1.9 if s else 1.5, .5, s); B.pop()
    B.pop()
    # taş ocağı: çevresi oyularak ayrılmış, kaldırılmadan bırakılmış T taşı
    cx, cz = OCAK; nx, nz = 116, 72; X, Z = np.meshgrid(np.linspace(-OW / 2, OW / 2, nx + 1), np.linspace(-OH / 2, OH / 2, nz + 1)); kut = lambda x0, x1, zz: np.maximum(np.maximum(x0 - X, X - x1), np.abs(Z) - zz); D = np.minimum(kut(-3.5, 1.9, .95), kut(1.7, 3.5, 1.6)); u = fgur(X * .7, Z * .7, 0, 3); H_ = OY + .05 * u + .02 * fgur(X * 3, Z * 3, 0, 5); kn = np.maximum(np.abs(X) / (OW / 2), np.abs(Z) / (OH / 2)); H_ = np.where(kn > .985, OY - .1, H_)
    kan = yumusak(D / .12) * (1 - yumusak((D - .5) / .16)) * (1 - .75 * yumusak((X * .5 + Z * 1.0 - 1.9) / .8)); H_ = H_ - .62 * kan + .1 * yumusak((-D) / .1) + .05 * (np.abs((X * 4.3) % 1 - .5) < .1) * kan; H_ = H_ - .42 * (np.hypot(X + 5.2, Z - 2.7) < .42) - .5 * (np.hypot(X + 5.5, Z + 2.9) < .3)
    for j in range(nz):
        for i in range(nx): B.face(TAS, [(cx + X[a], H_[a], cz + Z[a]) for a in ((j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i))], toward=V(cx, 999, cz), smooth=True)
    for i in range(26): a = r.uniform(0, 6.28); q = r.uniform(1.02, 1.5); x, z = cx + OW / 2 * q * cos(a) * 1.15, cz + OH / 2 * q * math.sin(a) * 1.2; (float(yolu(np.array(x), np.array(z))) > .7) and kayac(B, TAS, x, z1(x, z) + .02, z, r.choice((.2, .3, .5, .7)), None, 90 + i, 9)
    # ahşap yürüyüş yolu: D yapısının güney ve batı kenarı
    T_ = np.linspace(math.radians(90), math.radians(214), 30); W0, W1 = 10.75, 12.7; rot = lambda t, R: (R * 1.04 * cos(t), R * .97 * math.sin(t)); yk = YY + .1
    TT = np.r_[np.linspace(60, 84.3, 6), np.linspace(95.7, 214, 26)] * pi / 180
    for a, b in zip(TT, TT[1:]):
        if b - a > .15: continue                                                             # merdiven ağzı açık kalır
        P = [rot(a, W0 + .35), rot(b, W0 + .35), rot(b, W1), rot(a, W1)]; B.face('parke', [(p[0], yk, p[1]) for p in P], toward=V(0, 999, 0)); B.face('ahsap', [(P[2][0], yk - .5, P[2][1]), (P[3][0], yk - .5, P[3][1]), (P[3][0], yk, P[3][1]), (P[2][0], yk, P[2][1])], toward=V(P[2][0] * 99, yk, P[2][1] * 99))
    for a, b in ((60, 84.3), (95.7, 214)): korkuluk(B, [(lambda p: (p[0], yk - .02, p[1]))(rot(math.radians(t), W0 + .42)) for t in np.linspace(a, b, max(3, round((b - a) / 9)))], 1.05, 2.4)
    korkuluk(B, [(lambda p: (p[0], yk - .02, p[1]))(rot(math.radians(60), R)) for R in (W0 + .42, W1 - .05)], 1.05, 2.4)
    for i, (P, w) in enumerate(EG): yolser(B, z1, P, w, boya('#f2e4c8', 'kum'), .07 - .012 * i, 4)
    levha(B, 6.6, 29, .2, z1(6.6, 29), 'GÖBEKLİTEPE|DÜNYA MİRASI'); bank(B, -14.4, 19.8, .7, z1(-14.4, 19.8)); bank(B, -31, 7.6, .4, z1(-31, 7.6))
    for i in range(150):
        x, z = r.uniform(-60, 50), r.uniform(-45, 46)
        if float(yolu(np.array(x), np.array(z))) < .8 or float(RE_(x, z)) < 13.5 or any(math.hypot(x - a, z - b) < R + 3 for _, a, b, R in YAPI) or abs(x - ASL[0]) < 5.5 and abs(z - ASL[1]) < 4.5 or abs(x - OCAK[0]) < 8 and abs(z - OCAK[1]) < 6: continue
        q = r.choice((.15, .2, .3, .45, .8)); kayac(B, 'kayalik' if i % 3 else TAS, x, z1(x, z) + q * .05, z, q, None, i, 8)
    return B
def cati():
    """Koruma çatısı: gergi örtü ve çelik direkler (biçimi temsilî)"""
    B = Builder(); cx, cz, a, b = 11.5, .5, 27, 19; n, m = 40, 9; h = lambda t, q: 7.6 + 4.6 * (1 - q ** 2) ** .9 + .55 * abs(math.sin(t * 5)) * q ** 3 + .8 * math.sin(t * 2 + .6) * q; P = lambda t, q: (cx + a * q * cos(t), h(t, q), cz + b * q * math.sin(t))
    for i in range(n):
        for j in range(m):
            t0, t1, q0, q1 = i / n * 2 * pi, (i + 1) / n * 2 * pi, j / m, (j + 1) / m; Q = [P(t0, q0), P(t1, q0), P(t1, q1), P(t0, q1)]; Q = Q[1:] if j == 0 else Q
            for s in (-1, 1): B.face(boya('#efe9dc' if s > 0 else '#d9cfbb', 'krem'), [(p[0], p[1] + .02 * s, p[2]) for p in Q], toward=V(cx, 999 * s, cz), smooth=True)
    B.tube('demir', [P(i / 80 * 2 * pi, 1) for i in range(80)], .13, 6, closed=True)
    for i in range(10):
        t = i / 10 * 2 * pi; x, y, z = P(t, 1); gx, gz = cx + (a + 1.3) * cos(t), cz + (b + 1.3) * math.sin(t); B.tube('demir', [(gx, z1(gx, gz) - .5, gz), (x, y, z)], .13, 7); B.tube('demir', [P(t, q) for q in np.linspace(.02, 1, 10)], .07, 5)
    return B
def model():
    G = Builder(); r = random.Random(3)                                                      # merdiven ağzı ve yapı kenarı dışında düşmeyi önleyen görünmez şerit
    for a, b in zip(np.linspace(95.5, 443.5, 60), np.linspace(95.5, 443.5, 60)[1:]): p, q = E_(math.radians(a), 10.15), E_(math.radians(b), 10.15); G.face('koyu', [(p[0], YY - .4, p[1]), (q[0], YY - .4, q[1]), (q[0], YY + 1.3, q[1]), (p[0], YY + 1.3, p[1])], toward=V(p[0] * 99, YY, p[1] * 99))
    return {'d': dyapi(), 'cevre': cevre(), 'uzak-cati': cati(), 'yok-kenar': G}
def serp(r):
    L = []
    for x, z, h in ((-13, 31, 5.4), (-31, 17, 4.2), (17, 34, 4.6), (-47, 24, 3.8)): L.append((8, x, z, h, .95))
    for _ in range(150):
        a, R = r.uniform(0, 6.28), r.uniform(60, 420); x, z = R * cos(a), R * math.sin(a); L.append((r.choice((15, 15, 9)), x, z, r.uniform(1.2, 4), r.uniform(.85, 1)))
    for _ in range(4200):
        x, z = r.uniform(-60, 44), r.uniform(-40, 50); R = math.hypot((x - 6) / 1.25, z + 2)
        if R < 18 or float(yolu(np.array(x), np.array(z))) < .35 or abs(x - OCAK[0]) < 6.8 and abs(z - OCAK[1]) < 4.4 or abs(x - ASL[0]) < 4 and abs(z - ASL[1]) < 3.4 or any(math.hypot(x - a, z - b) < q + 3 for _, a, b, q in YAPI) or r.random() < .25 * (R < 26): continue
        L.append((r.choice(('ot', 'kuruot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.18, .5), r.uniform(.88, 1.08)))
    return L
BAS = (3.5, z1(3.5, 39), 39, .12)
DURAK = [('hoyuk', 2.2, z1(2.2, 30), 30), ('seyir', -8, YY + .1, 8.6), ('d18', 0, 0, 2.2), ('p43', -2.2, 0, -3.2), ('ocak', -31.6, z1(-31.6, 4.4), 4.4), ('aslan', -7.2, YY - .6, -16.6)]
