"""Göreme Açık Hava Müzesi: vadinin fotogrametri taraması (GeopilotXYZ, CC BY 4.0) + kayaya oyulan kiliseler.
Kiliselerin vadideki yerleri yaklaşıktır, iç planları sadeleştirilmiştir; Meryem Ana Kilisesi'nin içi taramadır (andrea.notarstefano, CC BY 4.0)."""
from yer_kit import *
gy.MATS.update({'b-kirmizi': ('#b5382c', .9, 0), 'b-sari': ('#d9a634', .9, 0), 'b-mavi': ('#2f5f8f', .9, 0), 'b-krem': ('#e6dcc6', .9, 0), 'b-yesil': ('#3f7a5c', .9, 0), 'b-mor': ('#70456f', .9, 0)})
_D = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'veri/goreme.npz')); _F, _I = _D['F'], _D['ic']; _x0, _z0, _s = float(_D['x0']), float(_D['z0']), float(_D['s']); _E = np.maximum(*[np.abs(q) for q in np.gradient(_F, _s)])
KY = [('yemekhane', -54.6, 5.6, .75, 12), ('yilanli', -10.8, -29.2, 6.29, 12), ('barbara', 88.8, -27.6, 19.9, 1), ('elmali', 76.8, -54.8, 18.8, 0), ('karanlik', 42.4, -66.0, 21.5, 12), ('meryem', 13.6, -80.4, 23.3, 0)]
def yeri(x, z, y, k, g=1.0): dx, dz = cos(k * pi / 8), sin(k * pi / 8); return yercer(x + dx * g, z + dz * g, math.atan2(-dx, -dz), y + .06)
YM = {ad: yeri(*q) for ad, *q in KY}
BAS = (-72, .6, 23, -1.5); SINIR = [(i - 120, 130 - j) for i, j in ((26, 100), (50, 84), (95, 98), (108, 76), (122, 70), (150, 92), (185, 104), (205, 108), (226, 120), (242, 150), (238, 190), (215, 232), (150, 242), (112, 225), (85, 205), (60, 185), (52, 160), (38, 145), (16, 140), (16, 115))]
ISIK = {'kiliseA': (2048, 48), 'kiliseB': (2048, 48)}; GUNES = ((.45, .72, .5), 3.0, (1, .93, .82)); TAVAN = 400; YASAK = {'koyu'}; ADIM = .25
W_ = (1, .90, .76); LAMBA = []
def _l(ad, x, y, z, e, r=.25): p = YM[ad] @ V(x, y, z, 1); LAMBA.append((p[0], p[1], p[2], e, W_, r))
G_ = 2.4
for ad in ('elmali', 'karanlik', 'barbara'): _l(ad, 0, 2.5, -G_ - 3.75, 95); [_l(ad, sx * 2.75, 1.6, -G_ - 3.75 + sz * 2.75, 16) for sx in (-1, 1) for sz in (-1, 1)]; _l(ad, 0, 2.4, -G_ - 6.6, 26)
_l('yilanli', 0, 2.4, -G_ - 2, 60); _l('yilanli', 0, 2.4, -G_ - 5.5, 50); _l('yemekhane', -.8, 2.3, -G_ - 2.3, 55); _l('yemekhane', -.8, 2.3, -G_ - 6.7, 55); _l('meryem', 0, 3.2, -G_ - 2.5, 60); _l('meryem', 0, 1.7, -G_ - 6, 30)
TARAMA = ['vadiA', 'vadiB', 'meryem']; TARAMA_DETAY = ['vadiA', 'vadiB']; K_ = .055
def _sil(x, y, z, r, g, b):
    s = np.zeros(len(x), bool); P = np.stack([x, y, z, np.ones_like(x)])
    for ad, *_ in KY: u, v, w, _ = np.linalg.inv(YM[ad]) @ P; s |= (np.abs(u) < 1.62) & (v > -.05) & (v < 3.5) & (w > -1.5) & (w < (2.7 if ad in ('yemekhane', 'yilanli') else 1.0)); g, h = dict(yemekhane=(2.7, 3.2), yilanli=(2.4, 4.4)).get(ad, (4.6, 5.8)); s |= (np.abs(u) < g) & (v > -.4) & (v < h) & (w > -12.2) & (w < -1.4)   # yalnız odanın içi: üstteki kaya kesilmesin
    return s
_satis = lambda x, y, z: (x > -84.4) & (x < -76) & (z > 14.4) & (z < 20) | (x > -81) & (x < -72) & (z > 17) & (z < 35.5) | (x > -86) & (x < -73.6) & (z > 2.6 - 1.0625 * (x + 75)) & (z < 14.6)   # taramada erimiş görünen çadır, satış arabası ve duvar dibindeki tezgâhlar: zemine bastırılır
_M = [[1, 0, 0, -64.17], [0, 1, 0, -42], [0, 0, 1, -1184.51], [0, 0, 0, 1]]
TARAMA_KUR = dict(vadiA=dict(M=_M, ucgen=110000, doku=4096, mesafe=.3, sil=lambda x, y, z, r, g, b: _sil(x, y, z, r, g, b) | (x > 0), yassi=_satis), vadiB=dict(M=_M, ucgen=110000, doku=4096, mesafe=.3, sil=lambda x, y, z, r, g, b: _sil(x, y, z, r, g, b) | (x <= 0)),
    meryem=dict(M=(YM['meryem'] @ tr(.85, -.14, -G_ - 2.45) @ np.diag([K_, K_, K_, 1])).tolist(), ucgen=90000, doku=4096, mesafe=.05, kirinti=200, sil=lambda x, y, z, r, g, b: (lambda u, v, w: ((np.abs(u) < .62) & (v < 2.0) & (v > -.05) & (w > -G_ - .9)) | (w > -G_ + .15) | (v < -.6))(*(np.linalg.inv(YM['meryem']) @ np.stack([x, y, z, np.ones_like(x)]))[:3])))
def egim(x, z):   # taramanın dik yüzleri: arazi oralarda aşağıda kalır, oyuklardan taşmaz
    i, j = np.clip(((x - _x0) / _s).astype(int), 2, _F.shape[1] - 3), np.clip(((z - _z0) / _s).astype(int), 2, _F.shape[0] - 3); return _E[j, i]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); a, b = (x - _x0) / _s, (z - _z0) / _s; i, j = np.clip(np.floor(a).astype(int), 0, _F.shape[1] - 2), np.clip(np.floor(b).astype(int), 0, _F.shape[0] - 2); u, v = np.clip(a - i, 0, 1), np.clip(b - j, 0, 1); q = lambda F: F[j, i] * (1 - u) * (1 - v) + F[j, i + 1] * u * (1 - v) + F[j + 1, i] * (1 - u) * v + F[j + 1, i + 1] * u * v
    d = np.maximum(np.abs(x - 17) - 150, np.abs(z - 5) - 140); k = yumusak(d / 45); uz = np.hypot(x, z); tepe = 6 + 26 * fgur(x * .0052, z * .0052, 0, 3) + 9 * np.abs(fgur(x * .017, z * .017, 0, 5)) + 90 * yumusak((uz - 700) / 1200) * (.6 + .6 * fgur(x * .0015, z * .0015, 0, 8))
    h = q(_F) - .35 - 2.6 * q(_I.astype(float)); m = yumusak((np.maximum(np.abs(x - 17) - 128, np.abs(z - 5) - 118)) / 25); ic = yumusak(-d / 12); h = h - 1.6 * ic * yumusak((egim(x, z) - .5) / .6); return h * (1 - k) + tepe * k + m * (1 - k) * 2.2 * fgur(x * .05, z * .05, 0, 5)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def araziKes(x, z):   # kaya kiliselerin içinden geçen arazi hücreleri
    s = np.zeros(np.shape(x), bool); h = zemin(x, z)
    for ad, *_ in KY: M = YM[ad]; dx, dz = x - M[0, 3], z - M[2, 3]; u, w = dx * M[0, 0] + dz * M[2, 0], dx * M[0, 2] + dz * M[2, 2]; s |= (np.abs(u) < 5.6) & (w > -14) & (w < 2.2) & (h > M[1, 3] - 2.2)
    return s
def ic_(x, z): return yumusak(-np.maximum(np.abs(x - 17) - 150, np.abs(z - 5) - 140) / 12)   # taramanın içi: gri tüf
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .02, z * .02, 0, 1); c = karis(linr('#c3ab84'), linr('#b9927a'), n); c = karis(c, linr('#8d8a5c'), yumusak((.5 * fgur(x * .05, z * .05, 0, 4) + .25) * 2) * yumusak((ny - .9) / .08) * .75); return karis(karis(c, linr('#d6c5a6'), yumusak((.86 - ny) / .2) * .8), linr('#857f7c'), .85 * ic_(x, z))
ARAZI = dict(cx=10, cz=5, yari=190, R=2200, n=240, mal='tuf', isik=150)
def balon(U, x, y, z, r, a, b):
    n = 24; P = lambda i, t: (lambda f, q: (x + q * cos(f), y + r * (1.15 * math.sin(t) if t > 0 else 1.45 * math.sin(t)), z + q * sin(f)))(i / n * 2 * pi, r * max(.16, math.cos(t) ** (1 if t > 0 else 1.15)) if t < 1.55 else 0)
    T_ = np.linspace(-1.32, pi / 2, 13)
    for i in range(n):
        for s, t in zip(T_, T_[1:]): U.face(a if (i // 2) % 2 else b, [P(i, s), P(i + 1, s), P(i + 1, t), P(i, t)], out=V(x, y, z), smooth=True)
    U.box('eski-ahsap', (x, y - r * 1.95, z), (1.6, 1.2, 1.6)); [U.tube('koyu', [(x + sx * .75, y - r * 1.95 + .6, z + sz * .75), (x + sx * r * .16, y - r * 1.4, z + sz * r * .16)], .04, 4) for sx in (-1, 1) for sz in (-1, 1)]
KAYA = boya('#b3aca6', 'siva')   # yontulmuş cepheler taramadaki gri tüfün renginde
ACIK = boya('#cfc4b4', 'siva')   # Meryem Ana taramasının sıva rengi: kesik kenarın arkası sırıtmasın
KOYU = boya('#85807d', 'siva')   # yemekhanenin çevresindeki kaya daha koyu
def model():
    A, B, U, P = Builder(), Builder(), Builder(), Builder()
    for ad, *_ in KY:
        KY_ = KOYU if ad == 'yemekhane' else KAYA; C = A if ad in ('elmali', 'karanlik') else B; C.push(YM[ad]); kayagiris(C, G_, W=3.2, H=3.45, dis=KY_); C.box(KY_, (0, -.4, 1.0), (3.2, .8, 2.2)); [C.box(KY_, (0, -1.0 - .2 * k, 1.9 + (.28 if ad == 'barbara' else .42) * k), (2.6, 2.0, .44)) for k in range(1, 16 if ad == 'barbara' else 5)]; [kayac(C, KY_, q * 2.15, .55, -.75, 1.0, 1.5, 3 + q, 12) for q in (-1, 1)]; [kayac(C, KY_, q * 1.3, 3.75, -.95, 1.25, .75, 9 + q, 12) for q in (-1, 0, 1)]   # kapı önü taşlığı; kesik kenarını örten kayalar
        if ad in ('yemekhane', 'yilanli'):   # girinti: kesik kayanın iki yanı, üstü ve tabanı
            [C.box(KY_, (q * 1.98, 1.1, .55), (.78, 4.8, 1.3)) for q in (-1, 1)]; C.box(KY_, (0, 3.72, .5), (4.7, .7, 1.2)); C.box(KY_, (0, -.42, 1.4), (4.6, .8, 3.0)); [kayac(C, KY_, q * 2.15, .5 + 1.35 * k, 1.15 - .25 * k, .72, .95, 20 + 5 * k + q, 12) for q in (-1, 1) for k in range(3)]; [kayac(C, KY_, q * 1.1, 3.95, .75, .85, .55, 40 + q, 12) for q in (-1, 0, 1)]
        C.push(tr(0, 0, -G_))
        if ad == 'yemekhane': yemekhane(C)
        elif ad == 'yilanli': kilise1(C, 3.4, 7.4, 2.3)
        elif ad == 'meryem': oda(C, -2.7, 4.7, -9.5, 0, 0, 5.4, ACIK, ACIK, ACIK, {'s': [dict(x0=4.7 - .55, x1=4.7 + .55, y0=0, y1=1.4, b='kemer')]})
        else: C.push(tr(0, 0, -3.75)); kilise4(C, *(('fresk-asi',) * 3 if ad == 'barbara' else ())); C.pop()
        C.pop(); C.pop()
    r = random.Random(8); R_ = ['b-kirmizi', 'b-sari', 'b-mavi', 'b-krem', 'b-yesil', 'b-mor']
    for i in range(16): a = -.5 + i * .47 + r.uniform(-.1, .1); d = r.uniform(170, 620); c = r.sample(R_, 2); balon(U, 20 + d * sin(a), r.uniform(60, 150), -d * cos(a), 11, *c)
    k = 0
    while k < 46:
        a = r.random() * 2 * pi; d = r.uniform(165, 420); x, z = 17 + d * cos(a), 5 + d * sin(a)
        for _ in range(r.randint(1, 3)): x += r.uniform(-14, 14); z += r.uniform(-14, 14); h = r.uniform(9, 24); peribaca(P, 'tuf', x, z, z1(x, z), h, h * r.uniform(.24, .34), r.random() < .6, k); k += 1
    f = lambda q: (lambda x, z: None if math.hypot(x + 300, z - 330) > 150 else (x, z))(-300 + q.uniform(-150, 150), 330 + q.uniform(-150, 150)); kent(P, 46, 4, f, zemin, (2, 3), .6)
    return {'kiliseA': A, 'kiliseB': B, 'uzak-balon': U, 'uzak-peri': P}
def serp(r):
    L = []
    while len(L) < 620:
        a = r.random() * 2 * pi; d = r.uniform(120, 520); x, z = 17 + d * cos(a), 5 + d * sin(a)
        if abs(x - 17) < 146 and abs(z - 5) < 132: continue
        L.append((r.choice((15, 15, 7, 15, 11, 8)), x, z, r.uniform(1.6, 5.5), r.uniform(.8, 1.05)))
    return L
_n = lambda ad, z, x=0: (lambda p: (float(p[0]), float(p[1]), float(p[2])))(YM[ad] @ V(x, 0, z, 1))
DURAK = [('giris', -40, 0, 22)] + [(ad, *_n(ad, -G_ - (4.6 if ad == 'yemekhane' else 3.4), -.9 if ad == 'yemekhane' else 0)) for ad, *_ in KY] + [('vadi', 62, 12, -30)]
if __name__ == '__main__': [print(d) for d in DURAK]
