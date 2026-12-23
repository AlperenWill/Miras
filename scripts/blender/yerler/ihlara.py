"""Ihlara Vadisi: kanyon, Melendiz Çayı, kaya kiliseleri. Kanyon 14 km'dir; burada 170 m'lik bir bölümde toplandı, duvarlar 55 m (gerçekte 100–150 m).
Freskli tonozlu kilisenin içi taramadır (JaminWolfe, CC BY 4.0). Ağaçaltı ve Yılanlı haç planı müze broşüründeki tanıma göre, ölçüler tahmini."""
from yer_kit import *
def ek(z): return 26 * sin(z * .012) + (abs(z) > 90) * math.copysign((abs(z) - 90) ** 2 * .006, 1)
def cay(z): return ek(z) + 8 * sin(z * .055) + 2.5 * sin(z * .13 + 1)
def sol(z): return ek(z) - 27 + 4 * sin(z * .045 + 1)
def sag(z): return ek(z) + 28 + 4 * sin(z * .05 + 2)
BY = lambda z: 1.3 * math.exp(-((z - 6) / 5) ** 2)
KY = dict(agacalti=(-1, 34, 2.2), tarama=(-1, -38, 2.8), yilanli=(1, 12, 2.4), sumbullu=(1, -52, 1.8))
def yer_(ad): s, z, y = KY[ad]; f = sol if s < 0 else sag; d = (f(z + 1) - f(z - 1)) / 2; n = np.array([1, -d]) * -s; n /= np.hypot(*n); return yercer(f(z), z, math.atan2(n[0], n[1]), y)
YM = {ad: yer_(ad) for ad in KY}; G_, ON = 2.6, .7; YI = {ad: M @ tr(0, 0, ON) for ad, M in YM.items()}
gy.TILE['img:ihlara-yilan'] = 1.0; gy.MATS['img:ihlara-yilan'] = ('#a08a66', .9, 0)
BOYUT = dict(agacalti=(3.6, 3.9), tarama=(3.6, 3.9), yilanli=(3.6, 3.9), sumbullu=(11, 8.6))
BAS = (cay(72) - 9, .6, 72, .25); SINIR = [(sol(z) - 17, z) for z in range(82, -83, -12)] + [(sag(z) + 17, z) for z in range(-82, 83, 12)]
ISIK = {'yar': (2560, 32), 'kilise': (2048, 40), 'dis': (1024, 40)}; GUNES = ((.35, .86, .36), 3.0, (1, .94, .83)); YASAK = {'koyu'}; ADIM = .22; TAVAN = 300; W_ = (1, .9, .76); LAMBA = []
def _l(ad, x, y, z, e, r=.2): p = YI[ad] @ V(x, y, z, 1); LAMBA.append((p[0], p[1], p[2], e, W_, r))
[_l('tarama', x, 2.2, -G_ - z, 7, .08) for x in (-2.68, 2.68) for z in (1.4, 3.7, 6.2)]   # taramanın açık pencerelerinden görünen dış kabuk karanlık kalmasın
for _a in ('agacalti',): _l(_a, 0, 2.7, -G_ - 4.5, 75); _l(_a, 0, 2.2, -G_ - 1.2, 28); _l(_a, 0, 2.1, -G_ - 7.6, 28); [_l(_a, s * 3, 2.0, -G_ - 4.5, 22) for s in (-1, 1)]
_l('yilanli', 0, 3.0, -G_ - 2.4, 55); _l('yilanli', 0, 3.0, -G_ - 6, 60)
[_l('sumbullu', 0, 2.5, -G_ - z, 50) for z in (1.6, 5.2)]
TARAMA = ['kilise1']; TARAMA_DETAY = []; TARAMA_KUR = dict(kilise1=dict(M=(YI['tarama'] @ tr(0, 2.02, -G_ - 2.35) @ ry(pi / 2)).tolist(), ucgen=90000, doku=4096, mesafe=.012, kirinti=400, sil=lambda x, y, z, r, g, b: (lambda u, v, w: (w > -G_ + .1) | ((np.abs(u) < .6) & (v < 1.95) & (v > .1) & (w > -G_ - .8)))(*(np.linalg.inv(YI['tarama']) @ np.stack([x, y, z, np.ones_like(x)]))[:3])))
_v = lambda f: np.vectorize(f, otypes=[float])
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); a, c, l, r = _v(ek)(z), _v(cay)(z), _v(sol)(z), _v(sag)(z); d = np.abs(x - c); h = .75 * yumusak((d - 3.2) / 3.5) - .95 * (1 - yumusak((d - 2.2) / 2.6)) + .35 * fgur(x * .07, z * .07, 0, 2) * yumusak((d - 5) / 5)
    t = np.minimum(x - l, r - x); h = h + 2.4 * yumusak((13 - t) / 12) * (1 + .5 * fgur(x * .06, z * .06, 0, 7)) + 1.6 * yumusak((4 - t) / 5)
    for ad, (s, zz, y) in KY.items():
        u, _, w, _ = np.linalg.inv(YM[ad]) @ np.stack([x, 0 * x, z, 0 * x + 1]).reshape(4, -1); u, w = u.reshape(x.shape), w.reshape(x.shape); q = np.maximum(np.abs(u) - BOYUT[ad][0] * .5, np.maximum(-w - 14, w - 3.6)); k = 1 - yumusak(q / 6.5); h = h * (1 - k) + (y - .04 - (w < .2) * .8) * k
    b = np.maximum(l - x, x - r) * np.cos(np.arctan(_v(ek)(z + .5) - _v(ek)(z - .5))) - 13.5 - 5 * yumusak((np.abs(z) - 95) / 30); pl = 53 + 7 * fgur(x * .012, z * .012, 0, 4) + 2 * fgur(x * .05, z * .05, 0, 6) + 60 * yumusak((np.hypot(x, z) - 700) / 1500) * (.6 + .6 * fgur(x * .0015, z * .0015, 0, 8)); k = yumusak(b / 3.2); return h * (1 - k) + pl * k
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
YOL = lambda z: cay(z) - 8.2 - 1.6 * sin(z * .1)
def renk(x, z, y, ny):
    c = _v(cay)(z); n = .5 + .5 * fgur(x * .03, z * .03, 0, 1); g = karis(linr('#4f6b2e'), linr('#7c8a45'), n); g = karis(g, linr('#a08b66'), yumusak((.86 - ny) / .2) * .8); yol = np.minimum(np.abs(x - _v(YOL)(z)), 99); g = karis(g, linr('#a99069'), yumusak((1.5 + .4 * n - yol) / .8) * .9 * (y < 8)); g = karis(g, linr('#8b7e68'), yumusak((4.6 - np.abs(x - c)) / 1.6)); u = yumusak((y - 25) / 10); return karis(g, karis(linr('#b8a47a'), linr('#9a9560'), n), u)
ARAZI = dict(cx=0, cz=0, yari=120, R=2400, n=250, mal='cim', isik=110)
def cephe(B):   # Sümbüllü: iki katlı oyma manastır cephesi
    W, H = 11, 8.6; o = [dict(x0=W / 2 - .55, x1=W / 2 + .55, y0=0, y1=1.4, b='kemer')] + [dict(x0=x - .5, x1=x + .5, y0=.5, y1=1.5, b='kemer') for x in (1.5, 3.2, 7.8, 9.5)] + [dict(x0=x - .55, x1=x + .55, y0=4.6, y1=6.0, b='kemer') for x in (1.6, 3.55, 5.5, 7.45, 9.4)]; B.push(tr(-W / 2, 0, 0)); duvar(B, 'tuf', W, 0, H, o); duvar(B, 'tuf', W, -1.2, 0, []); soge(B, 'tuf-oda', o[0], G_); [(soge(B, 'tuf-oda', q, .9), B.box('koyu', ((q['x0'] + q['x1']) / 2, q['y0'] + 1.1, -.92), (1.4, 2.6, .02))) for q in o[1:]]
    [kemer(B, 'tuf', x - .85, x + .85, y, y + 1.55, .16, b='kemer', et=.16) for y, L_ in ((.1, (1.5, 3.2, 5.5, 7.8, 9.5)), (4.4, (1.6, 3.55, 5.5, 7.45, 9.4))) for x in L_]; [B.box('tuf', (W / 2, y, .08), (W, .2, .3)) for y in (3.75, 4.1, 7.7, 8.5)]; B.pop(); B.face('tuf-oda', [(-.55, 0, .1), (.55, 0, .1), (.55, 0, -G_), (-.55, 0, -G_)], toward=V(0, 99, 0)); [B.face('tuf', [(s * W / 2, -1.2, 0), (s * W / 2, -1.2, -2), (s * W / 2, H, -2), (s * W / 2, H, 0)], toward=V(s * 99, 0, 0)) for s in (-1, 1)]; B.face('tuf', [(-W / 2, H, 0), (W / 2, H, 0), (W / 2, H, -2), (-W / 2, H, -2)], toward=V(0, 99, 0))
def model():
    Y_, C, D, U = Builder(), Builder(), Builder(), Builder(); dl = lambda s: [(YM[a], BOYUT[a][0] - .4, BOYUT[a][1] - .3) for a in KY if KY[a][0] == s]; hh = lambda t: (lambda s: 50 + 7 * float(fgur(s * .02, 0, 0, t)))
    A1 = [(sol(z), z) for z in np.arange(100, -101, -3.)]; A2 = [(sag(z), z) for z in np.arange(-100, 101, 3.)]   # dışı vadiye bakar
    yar(Y_, 'tuf', A1, -.5, hh(1), 1, delik=dl(-1), amp=1.9, egim=.13, ad=1.35, tepe=17); yar(Y_, 'tuf', A2, -.5, hh(2), 2, delik=dl(1), amp=1.9, egim=.13, ad=1.35, tepe=17)
    for i, (f, z0, z9) in enumerate(((sol, 330, 90), (sol, -90, -330), (sag, -330, -90), (sag, 90, 330))): yar(U, 'tuf', [(f(z), z) for z in np.arange(z0, z9 + (.1 if z9 > z0 else -.1), 6. if z9 > z0 else -6.)], -1, hh(1 + (i > 1)), 1 + (i > 1), amp=2.4, egim=.13, ad=3.2, tepe=22)
    for ad, M in YI.items():
        C.push(M)
        if ad == 'sumbullu': cephe(C)
        else: kayagiris(C, G_, W=3.6, H=3.9)
        C.push(tr(0, 0, -G_))
        if ad == 'sumbullu': kilise1(C, 3.6, 7, 2.3)
        elif ad == 'yilanli':   # tek nefli; batı (kapı) duvarında yılanlı sahne
            kilise1(C, 4.6, 8, 2.5, ton=boya('#d9c8a6', 'siva')); C.face('img:ihlara-yilan', [(-1.75, 2.12, -.03), (1.75, 2.12, -.03), (1.75, 3.385, -.03), (-1.75, 3.385, -.03)], [(1, 0), (0, 0), (0, 1), (1, 1)], toward=V(0, 2.5, -9)); [C.box(boya('#7d2f22', 'siva'), (0, 4.78, -4), (.5, .02, 7.8)), [C.box(boya('#7d2f22', 'siva'), (s * 2.27, 2.5, -4), (.03, .16, 7.9)) for s in (-1, 1)]]
        elif ad == 'tarama': oda(C, -2.95, 2.95, -7.7, 0, 0, 5.4, 'tuf-oda', 'tuf-oda', 'tuf-oda', {'s': [dict(x0=2.95 - .55, x1=2.95 + .55, y0=0, y1=1.4, b='kemer')]})
        else: C.push(tr(0, 0, -4.5)); kilisehac(C); C.pop()
        C.pop(); C.pop()
    zb = 4; xb = cay(zb); ahsapkopru(D, (xb - 6, zb), (xb + 6, zb - 1), .72); r = random.Random(4)
    cardak(D, cay(48) - 4.4, 48, pi / 2, .35); cardak(D, cay(54) - 4.6, 54.5, pi / 2 + .1, .35); cardak(D, cay(-14) + 4.8, -14, -pi / 2, .35); levha(D, BAS[0] - 2.4, 67, .4, z1(BAS[0] - 2.4, 67), 'IHLARA VADİSİ|Peristremma'); bank(D, YOL(26) - 1.6, 26, pi / 2, z1(YOL(26) - 1.6, 26)); bank(D, YOL(-20) - 1.6, -20, pi / 2, z1(YOL(-20) - 1.6, -20))
    for i in range(70):
        s = r.choice((-1, 1)); z = r.uniform(-95, 95); f = sol if s < 0 else sag; t = abs(r.gauss(0, 5)) + 2; x = f(z) - s * -1 * (t if s < 0 else -t) * (1 if s < 0 else 1); x = f(z) + t if s < 0 else f(z) - t
        if any(math.hypot(x - M[0, 3], z - M[2, 3]) < BOYUT[a][0] * .5 + 5.5 for a, M in YM.items()) or abs(x - YOL(z)) < 3: continue
        q = r.choice((.5, .8, 1.2, 2.0, 2.8)); kayac(D, 'tuf', x, z1(x, z) + q * .25, z, q, None, i)
    for i in range(46): z = r.uniform(-95, 95); x = cay(z) + r.choice((-1, 1)) * r.uniform(1.2, 3.6); q = r.uniform(.2, .55); kayac(D, 'koyutas', x, z1(x, z) + q * .3, z, q, None, 100 + i, 8)
    serit(U, 'su', lambda z: (cay(z), z), 330, -330, 220, 7.4, -.42); U.push(np.eye(4)); U.pop()
    return {'yar': Y_, 'kilise': C, 'dis': D, 'uzak-yar': U}
def serp(r):
    L = []; bos = lambda x, z, m: all(math.hypot(x - M[0, 3], z - M[2, 3]) > BOYUT[a][0] * .5 + m for a, M in YM.items())
    for z in np.arange(-240, 240, 2.1):
        for s in (-1, 1):
            z_ = z + r.uniform(-1, 1); x = cay(z_) + s * r.uniform(4.2, 7.5)
            if abs(x - YOL(z_)) < 1.7 or abs(z_ - 4) < 4 or (s < 0 and 43 < z_ < 60) or not bos(x, z_, 3.5): continue
            t = r.choice((13, 13, 8, 9, 5, 4, 7)); L.append((t, x, z_, r.uniform(11, 19) if t in (8, 9) else r.uniform(6, 10) if t != 7 else r.uniform(1.5, 3), r.uniform(.8, 1.1)))
    for _ in range(260):
        z = r.uniform(-230, 230); s = r.choice((-1, 1)); f = sol if s < 0 else sag; x = f(z) - s * r.uniform(2.5, 14)
        if abs(x - YOL(z)) < 2.2 or not bos(x, z, 4.5) or abs(x - cay(z)) < 4: continue
        t = r.choice((7, 7, 11, 12, 4, 15, 9)); L.append((t, x, z, r.uniform(1.4, 3) if t in (7, 15) else r.uniform(5, 9) if t != 9 else r.uniform(9, 14), r.uniform(.78, 1.05)))
    for _ in range(5200):
        z = r.uniform(-92, 92); x = r.uniform(sol(z) + .5, sag(z) - .5); d = abs(x - cay(z))
        if d < 3.6 or abs(x - YOL(z)) < 1.3 or not bos(x, z, 1.2): continue
        L.append((r.choice(('ot', 'ot', 'ot', 'kuruot', 'cicek')) if d > 6 else r.choice(('ot', 'egrelti', 'ot')), x, z, r.uniform(.25, .6), r.uniform(.75, 1.05)))
    return L
_n = lambda ad, z, x=0: (lambda p: (float(p[0]), float(p[1]), float(p[2])))(YI[ad] @ V(x, 0, z, 1))
DURAK = [('giris', BAS[0], .6, 66), ('cay', YOL(50) + 1.2, .6, 50), ('agacalti', *_n('agacalti', -G_ - 4.5)), ('kopru', cay(4), 1.05, 3.5), ('yilanli', *_n('yilanli', -G_ - 4.5)), ('tarama', *_n('tarama', -G_ - 3.4)), ('sumbullu', *_n('sumbullu', -G_ - 3.6))]
if __name__ == '__main__': [print((d[0], *[round(q, 2) for q in d[1:]])) for d in DURAK]; print(BAS)
