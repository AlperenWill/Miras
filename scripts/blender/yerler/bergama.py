"""Bergama Akropolü (Pergamon, İzmir): kale kapısı, Büyük Sunak'ın temeli, Athena kutsal alanı ve kütüphane, Traianus Tapınağı, cephanelik ve gülleler, 78 sıralı dik tiyatro, tiyatro terası ve Dionysos Tapınağı.
Yapı ölçüleri kaynaktan (docs/YENILEME-EGE.md); yapıların birbirine göre yönü gerçektekine benzer, aralıklar ve kotlar yaklaşıktır. Tiyatro batıya bakar. Kuzey -z, doğu +x."""
from akd_kit import *
AN = [boya(h, 'andezit') for h in ('#d9cfbd', '#c8bfae', '#e6dcc9')]; A0, A1, A2 = AN; AM = boya('#978c7a', 'moloz'); MM = [boya(h, 'mermer') for h in ('#c8c1b2', '#bab2a2', '#c1b8a5')]; M0, M1, M2 = MM; AS = boya('#a39a8a', 'kirectasi'); DA = boya('#a69c8a', 'doseme'); TP = boya('#c3b48f', 'toprak')
YASAK = {'koyu', 'su'}; TAVAN = 500; GUNES = ((-.5, .6, .55), 3.1, (1, .93, .82)); LAMBA = []; GECIR = {'yesil'}
ISIK = {'tiyatro': (3584, 22), 'traian': (4096, 26), 'athena': (3584, 26), 'sunak': (2560, 24), 'kuzey': (3072, 24), 'teras': (3072, 24)}
T = Tiyatro(0, 0, -pi / 2, 0, 9.0, [26, 26, 26], RS=.58, HS=.44, PO=1.0, asa=-.36, diaz=1.7, dh=.5)
YT = T.y + T.H; YA = round(YT, 2); YR = YA + 6.5; YS = 13.0; YK = YA + 2.0   # tiyatro üstü = Athena terası; Traianus, sunak, saray kotları
XT = T.R1   # tiyatronun üst kenarı
BAS = (121, 15, 128, .12); SINIR = [(112, 134), (130, 134), (134, 96), (127, 66), (168, 58), (168, -152), (112, -154), (112, -103), (45, -103), (45, -46), (T.R1 - 6, -46), (2, -62), (1, -112), (-1, -139), (-17, -139), (-17, 116), (6, 116), (38, 113.5), (84, 113.5), (86, 104), (110, 100)]
YOL = [([(122, 140), (120, 120), (116, 100), (112, 84), (113, 66), (116, 52), (114, 40)], 4.5), ([(116, 104), (100, 98), (84, 94), (70, 109), (52, 110)], 3.4), ([(38, 108), (24, 112), (8, 112), (-6, 108)], 3.6), ([(-9, 112), (-9, -112)], 6), ([(114, 30), (118, 6), (116, -30), (116, -60), (118, -96), (124, -112), (140, -128)], 3.6)]; EG, yk_ = yolag(YOL)
ARD = 23.0   # Traianus terasının batı istinat duvarı
def kut(x, z, x0, x1, z0, z1_): return np.maximum(np.maximum(x0 - x, x - x1), np.maximum(z0 - z, z - z1_))
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .03, z * .03, 0, 3); i = fgur(x * .3, z * .3, 0, 5)
    # ana biçim: dar sırt; batıda uçurum, güneye basamak basamak iniş
    ust_ = np.interp(z, [-170, -150, -100, 40, 62, 70, 110, 135, 260, 900], [20, YK, YK, YK, YA - 3, YA - 6, 15, 13, -30, -235]); bat = np.interp(x, [-700, -260, -60, -19, -17.6, 0, 60, 100], [-250, -140, -34, -9, 0, 0, YA - 2, YA + 4]) + 1.5 * g * (x < -20); h = np.minimum(ust_, bat); dog = np.interp(x, [150, 172, 420, 800], [YK + 2, YK - 6, -110, -235]); h = np.minimum(h, dog); kz = np.interp(-z, [140, 165, 420, 800], [YK, YK - 14, -130, -235]); h = np.minimum(h, kz) + (1.1 * g + .35 * i) * yumusak((yk_(x, z) + 0.) / 5)
    def duz(h, a, y, k): return np.where(a < k, h * yumusak(a / k) + y * (1 - yumusak(a / k)), h)
    h = duz(h, kut(x, z, 60, 113, -46, 46), YA - .04, 4); h = duz(h, kut(x, z, 113, 164, -102, 56), YK - .04, 5); h = duz(h, kut(x, z, 40, 86, 74, 112), YS - .04, 7)
    u, v = T.yerel(x, z); R = np.hypot(u, v); a = np.arctan2(-v, u); da = np.minimum(np.abs(a - .36), np.abs(a - pi + .36)); yan_ = np.interp(R, [10, T.R1], [0, YA - 3.4]) - 1.1 - .75 * R * np.sin(np.minimum(da, 1.5)); h = np.where((x > .3) & ((a < .36) | (a > pi - .36)) & (R < T.R1 + 6), np.maximum(h, np.minimum(yan_, 5.6 + x * 1.3)), h); h0 = h; h = T.zemin(h, x, z, 9, 17.4, 2); h = np.where((x > .6) & ((a < .36) | (a > pi - .36)) & (R > T.R0 + .4), h0, h); sar = kut(x, z, 45.8, 112, -103, -45); h = np.where((sar < 0), YR - 1.0, h); bati = (x < 45.8) & (x > 0) & (z < -45) & (z > -112); h = np.where(bati, np.minimum(h, np.interp(x, [0, 45.8], [0, YR - ARD])), h); h = np.where((np.abs(z + 125) < 15) & (x > -17.5) & (x < .5), 0, h); h = np.where((x > -17.5) & (x < 0) & (np.abs(z - 2) < 118), -.03, h)
    yd = yk_(x, z); yo = np.where(z > 60, np.interp(z, [66, 84, 100, 128, 140], [YA + .5, 27, 20, 14, 13]), 0); k = yumusak((4.0 - yd) / 14) * yumusak((x - 86) / 12) * (z > 62); h = h * (1 - k) + yo * k; k2 = yumusak((2.2 - yd) / 4) * (x > -7) * (x < 42) * (z > 98); h = h * (1 - k2) + np.interp(x, [-4, 40], [0, YS]) * k2; k3 = yumusak((1.8 - yd) / 4) * (x > 84) * (x < 108) * (z > 88); h = h * (1 - k3) + np.interp(x, [86, 106], [YS, 18.4]) * k3
    ov = -238 + 6 * fgur(x * .004, z * .004, 0, 7); r = np.hypot(x, z); h = np.maximum(h, ov); return h + yumusak((r - 1500) / 1800) * 430 * np.clip(.45 + .9 * fgur(x * .0013, z * .0013, 0, 8), .1, 2) * np.where(x < -900, .25, 1)
z1 = sf(zemin); _r = akrenk(yk_, None, .5, ot=('#73803f', '#b0a062'), tas='#9a9182', dokut=CIMTON, yol_='#bcab88', uz=('#6a7c45', 260, 500)); 
def renk(x, z, y, ny):
    a, b = x * .94 + z * .34, z * .94 - x * .34; q = np.sin(np.floor(a / 85) * 12.9898 + np.floor(b / 60) * 78.233) * 43758.5; q = q - np.floor(q); c = [q * 0 + p for p in linr('#6d8242')]; ova = (y < -205) * .85
    for t, h in ((.3, '#9aa05a'), (.5, '#c2ae72'), (.68, '#4f6b3a'), (.85, '#a88b5e')): c = [np.where(q > t, p, k) for k, p in zip(c, linr(h))]
    return karis(_r(x, z, y, ny), c, ova)
ARAZI = dict(cx=60, cz=0, yari=165, R=4200, n=340, mal='cim', isik=165)
def istinat(B, a, b, y0, y1, t=1.6, mat=None, s=1, am=.8, pay=True, ay=5.2):
    """Payandalı istinat duvarı (dış yüz cerceve kuralıyla)"""
    M, L = cerceve(a, b); B.push(M); duv2(B, mat or A0, L, y0, y1 if not am else (lambda x: y1 - am * .5 + am * .6 * float(gur(x * .3, s))), t, (), A2, adim=2.2); pay and [B.box(A1, (x, (y0 + y1 - 1.8) / 2, .35), (1.3, y1 - 1.8 - y0, .9)) for x in np.arange(ay / 2, L, ay)]; B.pop()
def tiyatro_():
    B = Builder(); T.ciz(B, AS, DA, A0, 7, 72, .16, 5, 3, True, mz=.8)
    A = np.linspace(.36, pi - .36, 49); P = lambda R, a, y: (R * math.sin(a), y, -R * cos(a))   # üst kenarın arkasındaki yürüme yolu
    for a, b in zip(A, A[1:]):
        B.face(DA, [P(XT - .02, a, YT), P(XT - .02, b, YT), P(XT + 6.4, b, YT), P(XT + 6.4, a, YT)], toward=V(0, 999, 0)); B.face(A0, [P(XT + 6.4, a, YT - 2), P(XT + 6.4, b, YT - 2), P(XT + 6.4, b, YT), P(XT + 6.4, a, YT)], toward=V(*P(999, (a + b) / 2, YT)))
    # ortadaki kral locası ve tepe duvarı
    B.box(M1, (T.R0 + 14.2 * .58 + 2.6, T.PO + 13 * .44 + .95, 0), (1.5, .16, 5.6)); [B.box(M0, (T.R0 + 14.2 * .58 + 2.6, T.PO + 13 * .44 + 1.2, s * 2.7), (1.5, .7, .24)) for s in (-1, 1)]
    levha(B, XT + 3.4, -9, -pi / 2, YA, 'TİYATRO|78 sıra'); return B
def teras_():
    B = Builder(); yatay(B, DA, [(-17.4, -112), (-4.2, -112), (-4.2, 116), (-17.4, 116)], .012)
    istinat(B, (-17.4, 116.5), (-17.4, -139), -13, .0, 1.2, A0, 3, 0, True, 6.5)
    M, L = cerceve((-17.0, 116), (-17.0, -112)); B.push(M); [B.box(A2, (x, .38, -.3), (2.9, .76, .5)) for x in np.arange(1.5, L, 3.05)]; B.pop()
    cadde(B, z1, (-13.6, 112), (-13.6, 24), 3.4, 4.6, .3, 'kddb.dkd.dsdkd.', M1, tur='dor', y=0, dis=False); cadde(B, z1, (-13.6, -24), (-13.6, -108), 3.4, 4.6, .3, 'dkdd.bdk.dsd', M1, tur='dor', y=0, dis=False)
    # ahşap sahnenin dikildiği delikli taşlar
    [[B.box(M2, (-15.4 + i * 2.2, .05, -11.4 + j * 3.25), (.95, .12, .95)), B.box('koyu', (-15.4 + i * 2.2, .115, -11.4 + j * 3.25), (.38, .012, .38))] for i in range(3) for j in range(8)]
    # terasın doğu duvarı: tiyatronun iki yanı
    for a, b, s in (((-.2, -34), (-.2, -111), 1), ((-.2, 106), (-.2, 34), 2)): M, L = cerceve(b, a) if False else cerceve(a, b); istinat(B, b, a, -1, 6.2, 1.6, A0, s, 1.4, True, 5.6) if False else istinat(B, a, b, -1, 6.2, 1.6, A0, s, 1.4, True, 5.6)
    # Dionysos Tapınağı: 4,5 m podyum, 25 basamak
    tapinak(B, -8.7, -126.5, 0, 0, 4, 6, 2.75, 8.4, .5, M0, 4.5, 25, 'ion', True, lambda i, j: {(0, 0): 'k', (1, 0): 'k', (2, 0): 'y', (3, 0): 't'}.get((i, j), 'k' if (i + j) % 2 else 'y'), True, lambda q: 4.5 + 1.6 + 1.3 * math.sin(q * .7) ** 2, False, M1, 2)
    B.box(M1, (-8.7, .6, -100.5), (4.4, 1.2, 2.2)); B.box(M0, (-8.7, 1.28, -100.5), (4.7, .16, 2.5))
    levha(B, -13.6, -98, .3, 0, 'DİONYSOS|TAPINAĞI'); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if not (-7 < a < -5) and abs(b) > 18 else None)(q.uniform(-16.4, -1.8), q.uniform(-96, 100)), 60, 4, (A0, M1, A2, M0), .38); return B
def traian():
    B = Builder(); x0, x1, za, zb = 46, 112, -102, -46; y = YR
    # tonozlu altyapı ve batı duvarı: 23 m
    M, L = cerceve((x0, zb), (x0, za)); B.push(M); O = [dict(x0=L * (i + .5) / 9 - 1.5, x1=L * (i + .5) / 9 + 1.5, y0=y - 9.5, y1=y - 3.6, b='kemer', kor=2.2) for i in range(9)]; nisduv(B, A0, L, y - ARD - 2, y, 2.6, O, A1, A2, DA); [B.box(A1, (L * i / 9, y - 14.5, .6), (1.6, 21, 1.3)) for i in range(10)]; profil(B, M1, 0, L, [(-.2, y - .35), (.25, y - .3), (.3, y), (-.2, y)]); B.pop()
    M, L = cerceve((x1, zb), (x0, zb)); B.push(M); nisduv(B, A0, L, y - 14, y, 2.2, [dict(x0=L * (i + .5) / 11 - 1.2, x1=L * (i + .5) / 11 + 1.2, y0=YA + .02, y1=YA + 4.3, b='kemer', kor=2.0) for i in range(11)], A1, A2, DA); profil(B, M1, 0, L, [(-.2, y - .35), (.25, y - .3), (.3, y), (-.2, y)]); B.pop()
    yatay(B, DA, [(x0 + 1, za - 1), (x1 + 1.5, za - 1), (x1 + 1.5, zb - 1), (x0 + 1, zb - 1)], y + .01); korkuluk(B, [(x0 + .5, y, za + 6), (x0 + .5, y, zb - .8), (x1 - 1, y, zb - .8)], 1.0)
    basamak(B, (113, -74, y), (120.5, -74, YK), 6, M1, .19, 2, True, M2)
    # tapınak: 6 × 9 Korint sütunu, 2,9 m podyum
    def dur(i, j):
        if j == 8 or (i == 0 and j >= 4) or (i == 5 and j >= 6): return 't'
        if (i, j) in ((0, 0), (5, 0), (5, 1)): return 't'
        return 'k' if (i * 3 + j) % 3 == 0 else 'y'
    cx, cz = 79, -73; tapinak(B, cx, cz, 0, y, 6, 9, 3.36, 9.8, .54, M0, 2.9, 13, 'korint', True, dur, True, lambda q: 2.9 + 2.4 + 2.6 * abs(math.sin(q * .35 + 1)), False, M1)
    # köşede yeniden kaldırılan alınlık parçası
    B.push(yercer(cx, cz - 13.4, 0, y)); Y_ = 2.9 + 9.8 + .54 * 4.2; kesit(B, M0, [(-9.4, Y_), (9.4, Y_), (9.4, Y_ + .3), (3.2, Y_ + 2.4), (0, Y_ + 2.2), (-3.4, Y_ + 2.3), (-9.4, Y_ + .3)], -.9, -.1); B.pop()
    # üç yandaki galeriler: arkadaki yüksekte
    cadde(B, z1, (x0 + 5.6, zb - 2), (x0 + 5.6, za + 9), 3.0, 5.4, .33, 'ttttttsbkkdt.dkdb', M1, tur='korint', y=y); cadde(B, z1, (x1 - 5.6, za + 9), (x1 - 5.6, zb - 2), 3.0, 5.4, .33, 'tttsb.dkd.d', M1, tur='korint', y=y)
    M, L = cerceve((x0 + 3, za + 6), (x1 - 3, za + 6), y); B.push(M); nisduv(B, A0, L, -.5, 4.6, 1.2, [dict(x0=L * (i + .5) / 7 - .8, x1=L * (i + .5) / 7 + .8, y0=1.0, y1=3.4, b='kemer', kor=.8) for i in range(7)], A1, M1, DA); profil(B, M1, 0, L, [(-.1, 4.3), (.18, 4.35), (.22, 4.6), (-.1, 4.6)]); B.pop(); yatay(B, DA, [(x0 + 1, za - 1), (x1, za - 1), (x1, za + 5), (x0 + 1, za + 5)], y + 4.6); cadde(B, z1, (x1 - 4, za + 5.4), (x0 + 4, za + 5.4), 3.0, 5.4, .33, 'dkdttts.kdtttttdkd', M0, tur='korint', y=y + 4.6)
    # sırt duvarı ve heykel başları
    yduv(B, (x0 + .8, za), (x1, za), 6, 1.4, [], AM, A0, y + 4, 9, 2.2, A0, AM, dip=6)
    for q, s in ((-6.2, 1.0), (6.2, 1.0)):
        B.push(yercer(cx + q, cz + 23.4, 0, y)); B.box(M1, (0, .5, 0), (1.3, 1.0, 1.3)); heykel(B, M0, [((0, 1.0, 0), (0, 1.5, .02), .42, .3), ((0, 1.55, 0), (0, 1.85, .03), .2, .2), ((0, 2.05, .04), (0, 2.32, .0), .27, .3), ((0, 2.02, .26), (0, 2.12, .3), .06, .05), ((0, 1.9, .16), (0, 1.95, .18), .14, .14)] + [((.3 * cos(a), 2.28 + .1 * math.sin(a * 3), .27 * math.sin(a)), (.28 * cos(a), 2.42, .22 * math.sin(a)), .09, .08) for a in np.linspace(-.3, 3.6, 9)], .045, puruz=.008); B.pop()
    levha(B, cx + 14.5, cz + 22.5, .2, y, 'TRAİANUS|TAPINAĞI'); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if abs(a - cx) > 13 and abs(a - cx) < 24 else None)(q.uniform(x0 + 8, x1 - 8), q.uniform(za + 12, zb - 5)), 0, 3)
    r = random.Random(2)
    for i in range(34):
        a, b = r.uniform(x0 + 8, x1 - 8), r.uniform(za + 9, zb - 5)
        if abs(a - cx) < 12.5 and cz - 17 < b < cz + 24: continue
        B.push(yercer(a, b, r.uniform(0, 6), y)); (B.box(MM[i % 3], (0, .33, 0), (r.uniform(.8, 1.7), .7, .8)) if i % 3 else B.cyl(MM[i % 3], (0, .45, 0), .5, .9, 20)); B.pop()
    return B
def athena():
    B = Builder(); y = YA; yatay(B, DA, [(64, -24), (110, -24), (110, 40), (64, 40)], y + .01)
    # Athena Tapınağı: 6 × 10 Dor; yalnız temel ve birkaç tambur
    B.push(yercer(75, 21, .12, y)); [B.box((A1, A2, A0)[k], (0, .13 + .26 * k, 0), (13.4 - .7 * k, .28, 22.9 - .7 * k)) for k in range(3)]; B.pop(); c, s = cos(.12), math.sin(.12)
    for i in range(6):
        for j in range(10):
            if 0 < i < 5 and 0 < j < 9: continue
            a, b = -5.6 + i * 2.24, 10.3 - j * 2.29; q = (i * 5 + j * 3) % 7
            if q < 5: kolon(B, AS, 75 + a * c + b * s, 21 - a * s + b * c, y + .8, 5.3, .38, 'dor', False, True, 18, kir=[.3, .9, .35, 2.4, .5][q])
    # iki katlı galerinin kuzey ve doğu kolu
    cadde(B, z1, (108, -17), (66, -17), 2.6, 4.9, .34, 'dktdsdkttdbd.', M1, tur='dor', y=y, yiv=True); cadde(B, z1, (100, 38), (100, -14), 2.6, 4.9, .34, 'dd.kdsdd.bdkd', M1, tur='dor', y=y, yiv=True); yduv(B, (108.6, -23), (108.6, 39), 2.6, 1.1, [], A0, None, y, 4, 1.4, A0, A0)
    # kütüphane: kuzey galerisinin arkasında dört oda; büyük salonda üç yanı dolanan taş seki ve Athena heykelinin kaidesi
    for i, (a, b, h) in enumerate(((66, 77.5, 2.2), (77.5, 88, 2.6), (88, 104.5, 4.4))):
        yduv(B, (a, -41), (b, -41), h, 1.0, [((b - a) / 2 + q, .9, 2.6, .6, 1.2, 'duz') for q in (-4.4, -1.6, 1.6, 4.4)] if i == 2 else [], A0, AS, y, 20 + i, .8 if i < 2 else 1.2, AS, A0); yduv(B, (b, -24.6), (a, -24.6), 1.5 if i < 2 else 2.8, .9, [((b - a) / 2, 1.9, 1.4 if i < 2 else 2.4, 0, 0, 'duz')], A0, None, y, 30 + i, .5, AS, A0)
        yduv(B, (a, -40.4), (a, -24.6), h, .9, [], A0, None, y, 40 + i, .9, AS, A0)
    yduv(B, (104.5, -24.6), (104.5, -40.4), 3.6, .9, [], A0, None, y, 44, 1, AS, A0); X0, X1, Za = 88.9, 103.6, -39.9
    [B.box(AS, c_, s_) for c_, s_ in (((96.3, y + .45, Za + .5 + .55), (X1 - X0, .9, 1.0)), ((X0 + .5, y + .45, -32.8), (1.0, .9, 13.2)), ((X1 - .5, y + .45, -32.8), (1.0, .9, 13.2)), ((96.3, y + .6, Za + 2.4), (2.9, 1.2, 2.0)))]
    B.push(yercer(96.3, Za + 2.4, 0, y + 1.2)); heykel(B, M0, ayakta(((-.25, .1, .2), (.35, .5, .15)), True, True), .05, puruz=.008); B.pop()
    levha(B, 91.4, -22.6, .3, y, 'KÜTÜPHANE'); levha(B, 84.6, 33.5, .4, y, 'ATHENA|TAPINAĞI')
    # Bizans kulesi: tiyatronun üstünde
    for a, b, h, k in (((62.6, 33), (62.6, 41), 8, 1), ((62.6, 41), (70.6, 41), 6.6, 2), ((70.6, 41), (70.6, 33), 5.4, 3), ((70.6, 33), (62.6, 33), 7, 4)): yduv(B, b, a, h, 1.4, [], AM, AM, y, k + 60, 1.6, A0, AM, dip=5)
    istinat(B, (63, 46.4), (113, 46.4), YA - 11, YA, 1.6, A0, 7, .8) if False else None; return B
def sunak():
    B = Builder(); y = YS; X, Z = 62, 92.5; r = random.Random(8)
    # Büyük Sunak'ın basamaklı temeli: 36,4 × 34,2 m; içte ızgara duvarlar
    for k in range(5): e = .42 * (4 - k); halka_(B, (A0, A2, A1)[k % 3], X, Z, 17.1 - 1.7 + e, 18.2 - 1.7 + e, y + .24 * k - .3 * (k == 0), y + .24 * (k + 1), 1.2)
    B.box(TP, (X, y + .45, Z), (30, .9, 32)); [B.box(A1, (X - 12 + i * 4, y + .8 + .1 * (i % 3), Z), (.9, .9, 31)) for i in range(7)]; [B.box(A2, (X, y + .78, Z - 13 + i * 5.2), (29, .84, .8)) for i in range(6)]
    # bir köşede kabartmalı kaide duvarının örneği
    B.push(tr(X + 15.2, y + 1.2, Z + 16.2) @ ry(0)); B.box(M1, (-3.2, .35, -.7), (6.4, .7, 1.4)); B.box(M0, (-3.2, 1.75, -.8), (6.2, 2.3, .9)); B.box(M1, (-3.2, 3.02, -.7), (6.7, .28, 1.5)); B.push(tr(-3.2, .7, -.325)); savas(B, M0); B.pop(); B.pop()
    levha(B, X + 6, Z + 20.2, .1, y, 'BÜYÜK|SUNAK'); bank(B, X - 10, Z + 19.6, pi, y)
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if max(abs(a - X) - 18.6, abs(b - Z) - 19) > 0 and float(yk_(np.array(a), np.array(b))) > 1 else None)(q.uniform(40, 86), q.uniform(74, 112)), 40, 6, (A0, M1, A2), .42)
    istinat(B, (39.2, 73), (39.2, 104), -12, YS + .1, 1.5, A0, 5, .6)
    # kale kapısı ve sur
    f = lambda a, b: z1(a, b)
    for a, b, h in (((86, 62), (106, 62), 8.5), ((119, 62), (150, 62), 8)): surd(B, f, a, b, 2.4, h, (), False, int(a[0]), A0, A2, 12, .9, (YA - 2, YA - 2) if a[0] < 100 else (YK - 3, YK - 3))
    for x in (107.2, 118.6): burcd(B, f, x, 62, 3.0, 9.5, 'kare', 0, A0, A2, 12, False, int(x), YA - 1.5)
    surd(B, f, (150, 62), (166, 34), 2.4, 6.5, (), False, 5, A0, A2, 14, .9, (YK - 3, YK - 1)); surd(B, f, (166, 34), (167, -60), 2.4, 4.4, (), False, 6, A0, A2, 16, .9, (YK - 1, YK - 1)); surd(B, f, (167, -60), (160, -146), 2.4, 4, (), False, 7, A0, A2, 16, .9, (YK - 1, YK - 3)); surd(B, f, (160, -146), (120, -152), 2.4, 3.6, (), False, 8, A0, A2, 16, .8, (YK - 3, YK - 3)); surd(B, f, (120, -152), (112.5, -103), 2.4, 3.4, (), False, 9, A0, A2, 20, .8, (YK - 3, YK - 1))
    levha(B, 123.6, 118, -.4, z1(123.6, 118), 'BERGAMA|AKROPOLÜ'); return B
def halka_(B, mat, cx, cz, X, Z, y0, y1, w):
    for c, s in (((cx, (y0 + y1) / 2, cz + Z - w / 2), (2 * X, y1 - y0, w)), ((cx, (y0 + y1) / 2, cz - Z + w / 2), (2 * X, y1 - y0, w)), ((cx + X - w / 2, (y0 + y1) / 2, cz), (w, y1 - y0, 2 * Z - 2 * w)), ((cx - X + w / 2, (y0 + y1) / 2, cz), (w, y1 - y0, 2 * Z - 2 * w))): B.box(mat, c, s)
def savas(B, mat):
    """Tanrılar ve devler savaşından temsilî bir kabartma parçası: kalkanlı tanrıça, yılan bacaklı dev, atılan savaşçı"""
    G = lambda P, k=1: [(a * 1.0, b, c, d, e * k, f * k, h) for a, b, c, d, e, f, h in P]; K = []
    def insan(x, s, kol, bac, eg=0): return [(x, 1.02, x + eg, 1.45, .17, .2, .26), (x + eg * 1.3, 1.78, x + eg * 1.3, 1.82, .12, .12, .28), (x + s * bac[0], .08, x + s * bac[1], .5, .07, .09, .2), (x + s * bac[1], .5, x, 1.0, .1, .14, .24), (x - s * bac[2], .08, x - s * bac[3], .5, .07, .09, .2), (x - s * bac[3], .5, x, 1.0, .1, .14, .24), (x + eg + s * .15, 1.52, x + s * kol[0], kol[1], .08, .065, .27), (x + s * kol[0], kol[1], x + s * kol[2], kol[3], .06, .05, .28)]
    K += insan(-1.9, 1, (.45, 1.75, .75, 1.95), (.45, .35, .4, .2), .1) + insan(.1, 1, (.5, 1.5, .85, 1.7), (.55, .4, .5, .3), .15) + insan(2.0, -1, (.5, 1.7, .8, 1.5), (.5, .35, .35, .2), -.1)
    K += [(-2.35, 1.35, -2.35, 1.38, .34, .34, .16), (-.45, 1.35, -.45, 1.38, .32, .32, .15), (1.0, .55, 1.2, .95, .2, .17, .25), (1.3, 1.2, 1.32, 1.24, .12, .12, .27)]; a = np.linspace(0, 1, 9)
    for s, o in ((1, .9), (-1, 1.05)): P = [(o + s * .9 * t, .32 + .22 * math.sin(t * 8 + s) * (1 - .4 * t)) for t in a]; K += [(*p, *q, .13 * (1 - .06 * i), .12 * (1 - .06 * i), .22) for i, (p, q) in enumerate(zip(P, P[1:]))]
    K += [(-1.9 + .12 * i - .3, .12, -1.9 + .09 * i - .28, .9, .045, .04, .17) for i in range(6)]; kabart(B, mat, 6.0, 2.2, 230, 86, K)
def kuzey():
    B = Builder(); y = YK; r = random.Random(4)
    # saray temelleri: sütunlu avlular
    for cx, cz, w, d, s in ((139, 30, 32, 34, 1), (140, -14, 34, 36, 2), (139, -62, 30, 34, 3)):
        temel(B, z1, cx, cz, 0, w, d, 1.2, 0, A0, s, TP); [kolon(B, AS, cx - 7 + i * 2.8, cz + q, y + .05, 3.6, .26, 'dor', True, False, 14, kir=(.25, .8, 1.6, .3)[(i + s) % 4]) for i in range(6) for q in (-7, 7) if (i * 3 + s) % 5]; [yduv(B, (cx - w / 2 + 5, cz - d / 2 + a), (cx + w / 2 - 1, cz - d / 2 + a), .9, .6, [(w * .3, 1.6, .5, 0, 0, 'duz')], A0, None, y, s * 7 + a, .5, A0, A0) for a in (6, d - 6)]
    silindir(B, AM, 125, 6, y, 2.2, .7, .5, 24); B.cyl('su', (125, y + .1, 6), 1.7, .1, 22); kolon(B, M1, 125, 6, y - .3, 5.0, .3, 'ion', True, False, 16)
    # cephanelik: beş uzun, dar depo; ızgara temeller. Taş gülleler
    for i in range(4): x0 = 126 + i * 8.2; temel(B, z1, x0 + 1.5, -126, .06, 6.2, 34 - i * 2, 1.0, 0, A0, 20 + i, TP); [B.box(A1, (x0 + 1.5 + q, z1(x0 + 1.5, -126) + .22, -126), (.4, .5, 28)) for q in (-1.2, 0, 1.2)] if False else None
    n = 0
    for k, (cx, cz) in enumerate(((122.6, -103.5), (127.4, -102.6), (132.6, -103.8))):
        R = (.17, .24, .33)[k]; yb = z1(cx, cz)
        for lv in range(4):
            m = 5 - lv
            for i in range(m):
                for j in range(m): a = cx + (i - (m - 1) / 2) * 2 * R; b = cz + (j - (m - 1) / 2) * 2 * R; B.lathe((A0, A2, A1)[(i + j + lv) % 3], [(R * math.sin(t), -R * cos(t)) for t in np.linspace(0, pi, 8)], (a, yb + R + lv * R * 1.42, b), 12)
    levha(B, 118.6, -101.2, .8, z1(118.6, -101.2), 'CEPHANELİK'); levha(B, 120.4, 14, 1.2, y, 'KRAL|SARAYLARI'); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > 1.4 and not (min(math.hypot(a - x, b + 103.4) for x in (122.6, 127.4, 132.6)) < 2.6) else None)(q.uniform(116, 162), q.uniform(-140, 50)), 70, 9, (A0, A2, M1), .4); return B
def uzak():
    U = Builder(); r = random.Random(12); K = 0
    def y_(q): d = q.uniform(560, 900); a = q.gauss(-.62, .24); return d * math.sin(a), d * cos(a)
    while K < 170:
        x, z = y_(r); y = z1(x, z)
        if y > -205 or math.hypot(x + 400, z - 600) < 60: continue
        K += 1; d = math.hypot(x, z); evuzak(U, x, z, r.choice((0, pi / 2)) + .3 + r.uniform(-.1, .1), r.uniform(9, 15), r.uniform(8, 12), r.choice((1, 2, 2, 3) if d < 900 else (2, 3, 4, 5)), 2.9, y, boya(r.choice(('#efe9dc', '#e6d8bf', '#dfcdb0'))), boya(r.choice(('#f1ebdf', '#ecdcc2', '#e2c9a8', '#dfe0d8'))), K, duz=True)
    kent(U, 480, 5, lambda q: (lambda p: p if math.hypot(*p) > 780 and math.hypot(p[0] + 400, p[1] - 600) > 60 else None)((lambda d, a: (d * math.sin(a), d * cos(a)))(q.uniform(700, 1250), q.gauss(-.62, .24))), zemin, (2, 5), .8)
    # Kızıl Avlu: tuğla salon ve iki yuvarlak yapı
    y = z1(-400, 600); T_ = boya('#a4593c', 'tugla'); U.push(yercer(-400, 600, .3, y)); [U.box(T_, c, s) for c, s in (((-12.5, 9.5, 0), (2, 19, 54)), ((12.5, 9.5, 0), (2, 19, 54)), ((0, 9.5, -26), (26, 19, 2)), ((-8.5, 7, 26), (9, 14, 2)), ((8.5, 7, 26), (9, 14, 2)))]; [(U.cyl(T_, (s * 26, 6, -12), 8, 12, 24), U.lathe('kiremit', [(8.4, 12), (0, 16)], (s * 26, 0, -12), 24)) for s in (-1, 1)]; U.pop()
    # vadi tabanında baraj gölü
    U.face('su', [(620, -237.4, -900), (1500, -237.4, -900), (1700, -237.4, 100), (760, -237.4, -80)], toward=V(1000, 999, 0)); return U
def model(): return {'tiyatro': tiyatro_(), 'teras': teras_(), 'traian': traian(), 'athena': athena(), 'sunak': sunak(), 'kuzey': kuzey(), 'uzak-kent': uzak()}
def serp(r):
    L = [(10, 52, 104, 11, 1), (10, 70, 84, 12.5, 1), (10, 58, 80, 10, .95)]; bos = lambda x, z: float(yk_(np.array(x), np.array(z))) > 1.2 and not (45 < x < 113.5 and -104 < z < -45) and not (63 < x < 109.5 and -42 < z < 41) and not (T.yerel(x, z)[0] ** 2 + T.yerel(x, z)[1] ** 2 < (T.R1 + 1) ** 2 and x > -1) and not (-18 < x < .5 and -140 < z < 118) and max(abs(x - 62) - 19, abs(z - 92.5) - 20) > 0
    for _ in range(6200):
        x, z = r.uniform(-40, 168), r.uniform(-152, 140); bos(x, z) and max(abs(x - 139) - 18, 0) + 1 > 0 and L.append((r.choice(('kuruot', 'ot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .5), r.uniform(.85, 1.05)))
    for _ in range(900):
        a, d = r.uniform(0, 2 * pi), r.uniform(60, 520); x, z = 60 + d * cos(a), d * math.sin(a); y = z1(x, z)
        if not bos(x, z) or (112 < x < 168 and -152 < z < 64) or y > YK - 5 and x > 100: continue
        L.append((r.choice((12, 5, 7, 7, 10, 12, 11)), x, z, r.uniform(2.5, 7), .9))
    return L
DURAK = [('kapi', 113, z1(113, 76), 76), ('sunak', 72, YS, 111), ('athena', 86, YA, 26), ('kutuphane', 96.3, YA, -27.6), ('traian', 79, YR, -49.5), ('gulle', 127, z1(127, -99.5), -99.5), ('tiyatro', XT + 2.4, YA, 0), ('sahne', -7, 0, 6), ('dionysos', -8.7, 0, -103.6)]
