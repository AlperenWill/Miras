"""Perge (Antalya, Aksu): stadyum, Roma kapısı, Septimius Severus meydanı ve çeşmesi, Helenistik kuleler ve oval avlu, agora, su kanallı sütunlu cadde, Kestros çeşmesi.
Kaynak: docs/YENILEME-AKDENIZ.md. Stadyum gerçekte 234 m; burada 120 m'lik bölümü var. Cadde ve yapılar arası uzaklıklar kısaltıldı, cadde düz çizildi. Tiyatro alanı oyuna katılmadı. Sütunların hangisinin kırık olduğu temsilîdir. Kuzey -z."""
from akd_kit import *
YASAK = {'koyu', 'deniz', 'su'}; TR = boya('#c2bfba', 'kesme'); TK = boya('#a9a5a0', 'kesme'); M1 = boya('#d8d2c6', 'mermer'); M2 = boya('#c2bcb2', 'mermer'); MO = boya('#b9a78a', 'moloz')
SX = -95; BAS = (0, 0, 104, 0); SINIR = [(-126, 124), (26, 124), (26, 72), (86, 72), (86, -20), (36, -30), (36, -170), (-40, -170), (-40, -14), (-126, -46)]
YOL = [([(0, 120), (0, 84), (0, 60), (0, 30), (0, 6), (0, -14)], 6), ([(-4, 100), (-40, 112), (-90, 118)], 4), ([(6, -14), (6.4, -70), (6, -134)], 7), ([(-6, -14), (-6.4, -70), (-6, -134)], 7), ([(8, 36), (24, 34), (50, 30)], 4), ([(11, -138), (17, -150), (10, -162)], 2.4)]; EG, yk_ = yolag(YOL)
ISIK = {'stadyum': (3072, 22), 'kapi': (4096, 28), 'cadde': (4096, 28), 'agora': (3072, 24)}; GUNES = ((.5, .62, .55), 3.1, (1, .94, .82)); LAMBA = []; TAVAN = 300; AG = (53, 12)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = (.14 * fgur(x * .1, z * .1, 0, 1) + .05 * fgur(x * .6, z * .6, 0, 2) + .1) * yumusak((yk_(x, z) + 1) / 3); k = np.hypot(x / 1.7, z + 235); h = h + 50 * yumusak((98 - k) / 64) * (1 + .12 * fgur(x * .03, z * .03, 0, 4))
    icd = np.maximum(np.abs(x - AG[0]) - 32, np.abs(z - AG[1]) - 32); h = h * yumusak(icd / 3); h = np.where((np.abs(x) < 17) & (z < 72) & (z > -160), h * .12, h); u = np.hypot(np.maximum(np.abs(x - SX) - 29, 0), np.maximum(-8 - z - 18, 0)); h = np.where(z > -40, h * np.clip(yumusak((np.abs(x - SX) - 28) / 6) + yumusak((-40 - z) / 6), 0, 1), h)
    kc = np.hypot(x + 240, z - 190); h = h + 34 * yumusak((120 - kc) / 90); r = np.hypot(x, z); return h + yumusak((-z - 900) / 2200) * 520 * (.55 + .8 * fgur(x * .0014, z * .0014, 0, 8)) + yumusak((-x - 900) / 2200) * 420 * (.55 + .8 * fgur(x * .0014, z * .0014, 0, 3))
z1 = sf(zemin); renk = akrenk(yk_, None, .45, ot=('#7f8a48', '#b8a566'), uz=('#6f8147', 230, 360)); ARAZI = dict(cx=-20, cz=-24, yari=160, R=3000, n=330, mal='cim', isik=150)
def stadyum_():
    B = Builder(); stadyum(B, SX, 0, 0, 0, R=17, L=112, N=11, yik=.3, tohum=2, sm=boya('#c9bca4', 'kirectasi'), wm=TR); yatay(B, YL, [(SX - 17, 112), (SX + 17, 112)] + [(SX + 17 * cos(a), -17 * math.sin(a)) for a in np.linspace(0, pi, 25)], .012)
    levha(B, SX + 13, 116, .3, z1(SX + 13, 116), 'PERGE|STADYUMU'); bloklar(B, z1, lambda q: (SX + q.uniform(-26, 26), q.uniform(114, 122)), 16, 3, (TR, M1), .4); return B
def nis_eg(B, a, b, y, h, t, mat=None, th=1.7, nis=None):
    """a→b tek duvar parçası; iç yüz +z'de"""
    M, L = cerceve(a, b, y); B.push(M); nisduv(B, mat or TR, L, -1, h, th, nis if nis is not None else [dict(x0=L / 2 - .75, x1=L / 2 + .75, y0=1.5, y1=3.4, b='kemer', kor=.8)], TK, TK, adim=1.3); B.pop()
def kapi_():
    B = Builder()
    # güney suru ve Roma kapısı
    for a, b, h, s in (((-64, 70), (-12, 70), 6.2, 1), ((12, 70), (24, 70), 6.0, 2)): surd(B, z1, a, b, 2.2, h, (), False, s, TR, MO, 2, .6)
    for x, h in ((-46, 9.5), (-28, 8)): B.push(yercer(x, 71.5, 0, 0)); f = yikik(h, 1.4, .5, int(-x)); nisduv(B, TR, 6.6, -1, f, 6.6, [dict(x0=2.9, x1=3.7, y0=5, y1=6.4, kor=.6)], TR, adim=1.1); B.pop()
    B.push(tr(-12, 0, 71.2)); f = lambda q: 5.6 + 1.6 * math.sin(q * .5 + 1) * (abs(q - 12) > 3.4) + .5 * float(gur(q * .8, 3)); nisduv(B, TR, 24, -1, f, 3.6, [dict(x0=10, x1=14, y0=0, y1=3.4, b='kemer')] + [dict(x0=x - .9, x1=x + .9, y0=1.5, y1=3.5, b='kemer' if i % 2 else 'duz', kor=1) for i, x in enumerate((2.2, 6.2, 17.8, 21.8))], TK, TK, adim=1.2); [B.box(M1, (x, .7, .8), (1.1, 1.4, 1.5)) for x in (.7, 4.2, 8.4, 15.6, 19.8, 23.3)]; [kolon(B, M2, x, .85, 1.4, 4.0, .27, 'korint', True, False, 14, kab=i % 2 == 0, kir=None if i % 2 == 0 else 1.7 + i * .2) for i, x in enumerate((4.2, 8.4, 15.6, 19.8))]; B.pop()
    # Septimius Severus meydanı: doğuda sütunlu galeri, batıda anıtsal çeşme ve hamam girişi
    yatay(B, DS, [(-19.4, 32), (17, 32), (17, 67), (-19.4, 67)], .02); cadde(B, z1, (13, 34), (13, 66), 3.2, 5.6, .32, 'tts.kbt.ds', M2, tur='korint', kai=.3, y=.02); nis_eg(B, (18, 37.4), (18, 66), .0, yikik(2.6, .9, .4, 2), 0, MO, .9, [])
    M, L = cerceve((-19.5, 66), (-19.5, 44)); B.push(M)   # çeşme: iki kat cephe, önünde havuz
    f = lambda q: 7.6 + 1.5 * math.sin(q * .42) + .4 * float(gur(q * .9, 5)); nisduv(B, TK, L, -1, f, 2.2, [dict(x0=x - 1.1, x1=x + 1.1, y0=1.7, y1=4.0, b='kemer' if i % 2 == 0 else 'duz', kor=1.2) for i, x in enumerate((2.6, 6.8, 11, 15.2, 19.4))], TR, M1, adim=1.1); profil(B, M1, .4, 21.6, [(-.1, 5.3), (.1, 5.3), (.4, 5.6), (.4, 5.9), (-.1, 5.9)])
    [aedikula(B, M1, x, 1.0, 2.5, 3.9, .22, 1.15, x != 11, 'korint', .5, k) for x, k in ((4.7, 'tt'), (11, 'tt'), (17.3, 'tk'))]; B.box(M2, (11, .5, .75), (21.6, 1.0, 1.5)); [B.box(M1, (11, .45, 4.6), (21.6, .95, .4)), B.box(M1, (.4, .45, 3.05), (.4, .95, 3.1)), B.box(M1, (21.6, .45, 3.05), (.4, .95, 3.1))]; B.face('su', [(.6, .55, 1.5), (21.4, .55, 1.5), (21.4, .55, 4.4), (.6, .55, 4.4)], [(0, 0), (7, 0), (7, 1), (0, 1)], toward=V(11, 99, 3)); B.pop()
    B.push(cerceve((-17.5, 43), (-17.5, 33))[0]); [kolon(B, M1, 1.2 + i * 2.5, 0, 0, 6.2, .36, 'korint', True, False, 16, kai=.7) for i in range(4)]; sacak(B, M1, .7, 9.2, 6.2, .36); B.push(tr(.4, 0, .4)); alinlik(B, M1, 9.1, 7.7, 1.9, .8, .4); B.pop(); B.pop()
    # güney hamamı: kemerli kalın duvarlar, soğuk havuz
    for a, b, h, s, O in (((-24, 30), (-58, 30), 6.5, 4, [(6, 3.2, 4), (15, 3.2, 4), (24, 3.2, 4)]), ((-58, 48), (-24, 48), 5.5, 5, [(8, 2.4, 3), (24, 2.4, 3)]), ((-58, 31.5), (-58, 46.5), 7.2, 6, [(7.5, 3, 3.6)]), ((-24, 46.5), (-24, 31.5), 5, 7, [(11.5, 2.4, 3.0)]), ((-40, 46.5), (-40, 31.5), 4.6, 8, [(7.5, 2.4, 3)])): M, L = cerceve(a, b); B.push(M); nisduv(B, TR, L, -1, yikik(h, 1.3, .4, s), 1.5, [dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=q, b='kemer') for c, w, q in O], TK, TK, adim=1.3); B.pop()
    yatay(B, 'mermer-doseme', [(-39, 31), (-25, 31), (-25, 47), (-39, 47)], .03); [B.box(M1, (x, .35, z), s) for x, z, s in ((-33, 44.6, (10, .7, .4)), (-33, 37.4, (10, .7, .4)), (-37.8, 41, (.4, .7, 7.6)), (-28.2, 41, (.4, .7, 7.6)))]; B.face('su', [(-37.6, .42, 37.6), (-28.4, .42, 37.6), (-28.4, .42, 44.4), (-37.6, .42, 44.4)], [(0, 0), (3, 0), (3, 2), (0, 2)], toward=V(-33, 99, 41))
    for i in range(7):
        for j in range(5): B.box(TG, (-56 + i * 2.1, .4, 33.4 + j * 2.6), (.42, .9 if (i * j + i) % 4 else .5, .42))   # külhan ayakları
    # Helenistik kapı kuleleri
    for s in (-1, 1): g = (lambda a, s=s: 11.4 + 1.0 * float(gur(cos(a) * 1.8 + s * 5, math.sin(a) * 1.8, 0, 6)) - (2.6 if s > 0 else .6) * max(0, math.sin(a * 1.0 + 2.2 + s * .8)) ** 2); silindir(B, TR, s * 9.6, 21, 0, 5.5, g, 1.4, 32, [(k, 8.2, 9.5, .62) for k in range(1, 32, 4)], kus=((7.3, .22), (10.2, .3)))
    for s in (-1, 1): surd(B, z1, (-24, 22) if s < 0 else (15, 22), (-15, 22) if s < 0 else (20, 22), 2, 5.4, (), False, 8 + s, TR, MO, 2, .7)
    # oval (at nalı) avlu, kurucuların nişleri
    E = lambda t: (12.6 * cos(t), 3.5 + 15.5 * math.sin(t)); T_ = np.linspace(math.radians(52), math.radians(-52), 8)
    for s in (-1, 1):
        for i, (a, b) in enumerate(zip(T_, T_[1:])): p, q = E(a), E(b); p, q = (s * p[0], p[1]), (s * q[0], q[1]); L = math.dist(p, q); h = 5.8 + .9 * math.sin(i * 1.7 + s) ; nis_eg(B, *((p, q) if s < 0 else (q, p)), 0, (lambda x, h=h, i=i, s=s: h + .35 * float(gur(x * .9 + i * 9, s, 0, 4))), 0, TR, 1.9, [dict(x0=L / 2 - .8, x1=L / 2 + .8, y0=1.3, y1=3.1, b='kemer', kor=.9)] + ([dict(x0=L / 2 - .7, x1=L / 2 + .7, y0=4.3, y1=5.0, kor=.8)] if h > 5.9 else [])); B.push(cerceve(*((p, q) if s < 0 else (q, p)))[0]); B.box(M1, (L / 2, .55, .28), (L * .96, 1.1, .56)); B.pop()
    yatay(B, DS, [(12.2 * cos(t), 3.5 + 15 * math.sin(t)) for t in np.linspace(0, 2 * pi, 37)[:-1]], .02); yatay(B, DS, [(-4, 18), (4, 18), (4, 32), (-4, 32)], .015)
    for x, h in ((-6.6, 3.6), (-2.5, 2.2), (2.5, 4.4), (6.6, 1.6)): B.box(M2, (x, .5, -13), (1.9, 1.0, 3.2)); B.box(M1, (x, 1 + h / 2, -13), (1.5, h, 2.7)); B.box(M1, (x, 1 + h + .12, -13), (1.8, .28, 3.0))
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if 12.5 < abs(a) < 15 and b > 48 or abs(a) > 5 and 26 < b < 30 and abs(a) < 15 else None)(q.uniform(-16, 16), q.uniform(24, 66)), 26, 6, (M1, M2, TR), .36)
    levha(B, 5, 82, 0, z1(5, 82), 'PERGE'); levha(B, 6.6, 27.6, 0, z1(6.6, 27.6), 'HELENİSTİK|KAPI'); bank(B, -9, 84, 0, z1(-9, 84)); return B
def cadde_():
    B = Builder(); Z0, Z1_ = -17, -134; W = 9.4
    for s in (-1, 1): yatay(B, DS, [(s * 1.7, Z0), (s * W, Z0), (s * W, -138.9), (s * 1.7, -138.9)], .02)
    for s in (-1, 1): B.box(M2, (s * 1.45, .22, (Z0 + Z1_) / 2), (.4, .58, Z0 - Z1_))
    yatay(B, 'tas', [(-1.3, Z0), (1.3, Z0), (1.3, Z1_), (-1.3, Z1_)], .03); [B.face('su', [(-1.26, .2, a), (1.26, .2, a), (1.26, .2, b), (-1.26, .2, b)], [(0, 0), (1, 0), (1, 4), (0, 4)], toward=V(0, 99, a)) for a, b in ((-16.9, -48), (-51, -90), (-93, -134))]
    for i, z in enumerate(np.arange(Z0 - 3, Z1_ + 2, -5.6)): B.box(M1, (0, .3, z), (2.6, .5, .42))
    for z in (-49.5, -91.5): B.box(DS, (0, .3, z), (3.5, .56, 3)); [B.box(M2, (s * 1.95, .14, z), (.45, .28, 3)) for s in (-1, 1)]
    for a, b, D in (((-W - .9, Z1_), (-W - .9, Z0), 'tttsbk.ts.dkbttttssk.dtb'), ((W + .9, Z0), (W + .9, Z1_), 'ststtttbsk.dssttt.ksbttsdt')): cadde(B, z1, a, b, 3.35, 6.1, .37, D, M2, tur='korint', kai=.45, y=.05)
    # galeriler: mozaik tabanlar, dükkân duvarları
    for s in (-1, 1):
        yatay(B, 'mermer-doseme' if s < 0 else DS, [(s * W, Z0), (s * (W + 6.2), Z0), (s * (W + 6.2), Z1_), (s * W, Z1_)], .03); X = s * (W + 6.4); n = 19; w = (Z0 - Z1_) / n
        for i in range(n):
            z = Z0 - i * w; a, b = ((X, z), (X, z - w)) if s < 0 else ((X, z - w), (X, z)); O = [dict(x0=w / 2 - .95, x1=w / 2 + .95, y0=0, y1=9)] if i % 5 == 2 else [dict(x0=w / 2 - .95, x1=w / 2 + .95, y0=0, y1=2.6)]; h = (3.7, 3.5, 3.3, 4.2, 3.6)[(i * 3 + s) % 5]
            if i % 5 == 2: iritas(B, TR, (X, z), (X, z - 1.9), 1.9, .8, i, y=z1); iritas(B, TR, (X, z - w + 1.9), (X, z - w), 1.5, .8, i + 5, y=z1)
            else: nis_eg(B, a, b, 0, (lambda q, h=h, i=i: h + .45 * float(gur(q * .8 + i * 7, s, 0, 2))), 0, TR if i % 3 else TK, .8, O)
            iritas(B, MO, (X + s * .5, z), (X + s * 6, z), 1.9 - .5 * (i % 3), .7, 40 + i, y=z1); i % 4 == 0 and B.face('img:mozaik', [(s * (W + 1.6), .045, z - .6), (s * (W + 5.4), .045, z - .6), (s * (W + 5.4), .045, z - w + .5), (s * (W + 1.6), .045, z - w + .5)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(s * W, 99, z))
    # Kestros çeşmesi: U planlı, iki katlı; ortada nehir tanrısı
    zk = -141.5; B.push(tr(-11, 0, zk)); O = [dict(x0=1.9, x1=3.9, y0=0, y1=3.0, b='kemer'), dict(x0=18.1, x1=20.1, y0=0, y1=3.0, b='kemer'), dict(x0=9.6, x1=12.4, y0=2.3, y1=4.0, b='kemer', kor=1.3), dict(x0=5.6, x1=7.6, y0=2.3, y1=4.2, kor=.9), dict(x0=14.4, x1=16.4, y0=2.3, y1=4.2, kor=.9)]
    nisduv(B, TR, 22, -1, 6.3, 2.4, O, TK, M1, uclar=True); nisduv(B, TR, 22, 6.3, lambda q: 9.6 + 1.0 * math.sin(q * .45 + .4) + .4 * float(gur(q, 8)), 2.2, [dict(x0=x - 1, x1=x + 1, y0=7.0, y1=8.0, b='kemer', kor=.9) for x in (6.6, 11, 15.4)], TK, M1, adim=1.1); profil(B, M1, 0, 22, [(-.1, 5.9), (.1, 5.9), (.42, 6.2), (.42, 6.5), (-.1, 6.5)])
    [soveler(B, M1, o, .3, .1, alt=False) for o in O[:2]]; [B.push(tr(0, 0, 0)) or aedikula(B, M1, x, 2.0, 3.0, 3.9, .24, 1.2, True, 'korint', .3, 'tt') or B.pop() for x in (6.6, 15.4)]
    B.box(M2, (11, 1.0, .75), (12.8, 2.0, 1.5)); [B.box(M2, (x, 1.0, 2.6), (1.0, 2.0, 2.4)) for x in (4.9, 17.1)]; B.box(M1, (11, .5, 3.7), (12.0, 1.0, .4)); B.face('su', [(5.4, .72, 1.5), (16.6, .72, 1.5), (16.6, .72, 3.5), (5.4, .72, 3.5)], [(0, 0), (4, 0), (4, 1), (0, 1)], toward=V(11, 99, 2)); B.box('su', (11, .62, 3.95), (.9, .12, .3)); B.box(M1, (11, .3, 4.6), (1.6, .6, 1.4))
    B.push(tr(11, 2.0, .7)); heykel(B, M1, [((-.95, .22, 0), (-.2, .26, 0), .2, .27), ((-.2, .26, 0), (.55, .75, 0), .27, .25), ((.72, 1.12, 0), (.74, 1.2, 0), .15, .14), ((.55, .72, 0), (.68, 1.0, 0), .13, .09), ((-.9, .2, .1), (-1.35, .5, .12), .14, .11), ((-1.35, .5, .12), (-1.9, .12, .14), .11, .07), ((-.9, .2, -.1), (-1.9, .12, -.06), .14, .07), ((.5, .85, .2), (.95, .4, .28), .09, .07), ((.95, .4, .28), (1.3, .25, .2), .07, .06), ((.5, .85, -.1), (-.1, .8, .2), .09, .06), ((1.0, .12, 0), (1.5, .2, 0), .16, .2)], .05); B.box(M1, (-.2, .05, 0), (4.0, .16, 1.1)); B.pop(); B.pop()
    levha(B, 9, -136, 0, .03, 'KESTROS|ÇEŞMESİ'); levha(B, 7.6, -19, 0, .03, 'SÜTUNLU|CADDE'); bank(B, -7.6, -60, pi / 2, .02); bank(B, 7.8, -104, -pi / 2, .02)
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if 23 < abs(a) < 33 and float(yk_(np.array(a), np.array(b))) > 1 else None)(q.uniform(-33, 33), q.uniform(-158, -24)), 70, 9, (M1, M2, TR), .38); return B
def agora_():
    B = Builder(); x0, z0 = AG; q = 25.5; yatay(B, DS, [(x0 - q, z0 - q), (x0 + q, z0 - q), (x0 + q, z0 + q), (x0 - q, z0 + q)], .02); K = [(-1, -1), (1, -1), (1, 1), (-1, 1)]; g = 31.2
    for i, (a, b) in enumerate(zip(K, K[1:] + K[:1])):
        a_, b_ = (x0 + a[0] * q, z0 + a[1] * q), (x0 + b[0] * q, z0 + b[1] * q); cadde(B, z1, a_, b_, 3.64, 5.4, .3, ('ttsbk.dstkttt', 'sk.dttsbdk.ts', 'tsttkd.bststt', 'st.kdtsb.ktts')[i], (M2, GR)[i % 2], tur='korint', kai=.25, y=.05); A_, B_ = (x0 + a[0] * g, z0 + a[1] * g), (x0 + b[0] * g, z0 + b[1] * g); M, L = cerceve(A_, B_); B.push(M); O = [dict(x0=c - 1.0, x1=c + 1.0, y0=0, y1=2.5) for c in np.arange(5.2, L - 3, 6.5)]
        if i == 3: O = [o for o in O if abs(o['x0'] - 9.7) > 4] + [dict(x0=7.6, x1=11.0, y0=0, y1=3.1, b='kemer')]; O.sort(key=lambda o: o['x0'])
        O = [o for k, o in enumerate(O) if k == 0 or o['x0'] - O[k - 1]['x1'] > .6]; nisduv(B, (TR, TK)[i % 2], L, -1, (lambda x, i=i, O=O: max(3.4 + .9 * float(gur(x * .3, i * 5, 0, 3)), max([o['y1'] + (2.2 if o.get('b') else .4) for o in O if o['x0'] - .6 < x < o['x1'] + .6], default=0))), .9, O, TR, MO, adim=1.3)
        yatay(B, 'mermer-doseme' if i % 2 else DS, [(.9, 0), (L - .9, 0), (L - 6, 5.3), (6, 5.3)], .03) if False else None; B.pop()
        c0, c1 = K[i], K[(i + 1) % 4]; yatay(B, ('mermer-doseme', DS)[i % 2], [(x0 + c0[0] * g, z0 + c0[1] * g), (x0 + c1[0] * g, z0 + c1[1] * g), (x0 + c1[0] * (q + .2), z0 + c1[1] * (q + .2)), (x0 + c0[0] * (q + .2), z0 + c0[1] * (q + .2))], .03)
    B.face('img:mozaik', [(x0 - 9, .045, z0 - 30.4), (x0 - 4.6, .045, z0 - 30.4), (x0 - 4.6, .045, z0 - 26.6), (x0 - 9, .045, z0 - 26.6)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(x0, 99, z0)); B.box(M1, (x0 + 10, .5, z0 - 28), (1.1, 1.0, .9)); B.box(M1, (x0 + 10, 1.08, z0 - 28), (1.4, .16, 1.2))   # oyun tablası taşı
    for r, y in ((6.7, .28), (6.3, .56), (5.9, .84)): B.cyl(M1, (x0, y - .14 - (.0), z0), r, .28 if r < 6.7 else .3, 40)
    silindir(B, TR, x0, z0, .84, 3.6, lambda a: 1.5 + .8 * float(gur(cos(a) * 2, math.sin(a) * 2, 0, 7)), .7, 26, dip=.1)
    for i in range(16): a = (i + .5) / 16 * 2 * pi; k = 'tkdbdkdtddkdbdkd'[i]; kolon(B, M2, x0 + 5.3 * cos(a), z0 + 5.3 * math.sin(a), .84, 5, .28, 'korint', True, False, 14, kab=k == 't', kir=None if k in 'tb' else .7 if k == 'd' else 2.1)
    bloklar(B, z1, lambda r_: (lambda a, b: (a, b) if math.hypot(a - x0, b - z0) > 9 and abs(b - 34) > 3 else None)(x0 + r_.uniform(-22, 22), z0 + r_.uniform(-22, 22)), 34, 12, (M1, M2, GR), .32); levha(B, x0 - 21, z0 + 17, pi / 2, .03, 'AGORA'); bank(B, x0 + 8, z0 + 12, 0, .02); return B
def uzak():
    U = Builder(); r = random.Random(2)   # tepedeki tiyatro ve akropol kalıntıları (yalın), ovadaki köyler
    for i in range(26): a = r.uniform(0, 6.3); k = r.uniform(420, 1300); x, z = k * cos(a), k * math.sin(a); evuzak(U, x, z, r.uniform(0, 3), 9, 8, r.choice((1, 2)), 3, z1(x, z) - .3, boya('#eee7da'), boya('#eee7da'), i)
    for x, z, w, h in ((-22, -222, 9, 6), (14, -232, 14, 4), (40, -214, 5, 7)): U.box(TR, (x, z1(x, z) + h / 2 - 1, z), (w, h + 2, 1.6))
    return U
def model(): return {'stadyum': stadyum_(), 'kapi': kapi_(), 'cadde': cadde_(), 'agora': agora_(), 'uzak-koy': uzak()}
def serp(r):
    L = []; kap = lambda x, z: (abs(x) < 17 and -150 < z < 74) or (abs(x - AG[0]) < 34 and abs(z - AG[1]) < 34) or (abs(x - SX) < 30 and z > -30) or (-60 < x < -16 and 28 < z < 73) or (abs(x) < 25 and 66 < z < 74); bos = lambda x, z: not kap(x, z) and float(yk_(np.array(x), np.array(z))) > .7
    for _ in range(6800): x, z = r.uniform(-128, 90), r.uniform(-172, 126); bos(x, z) and L.append((r.choice(('kuruot', 'ot', 'kuruot', 'cicek')), x, z, r.uniform(.25, .65), r.uniform(.9, 1.1)))
    for _ in range(330): x, z = r.uniform(-150, 125), r.uniform(-215, 150); bos(x, z) and float(yk_(np.array(x), np.array(z))) > 3 and L.append((r.choice((7, 15, 11, 7, 10, 14)), x, z, r.uniform(1.0, 2.2) if r.random() < .6 else r.uniform(4, 7.5), 1))
    for _ in range(800): a, k = r.uniform(0, 6.3), r.uniform(190, 520); L.append((r.choice((11, 5, 12, 10, 14, 9)), k * cos(a), k * math.sin(a) - 10, r.uniform(4, 9), .92))
    return L
DURAK = [('stadyum', SX + 4, 0, 60), ('roma-kapisi', 0, 0, 78), ('meydan', -9, 0, 56), ('hamam', -33, 0, 33), ('kuleler', 0, 0, 24), ('oval-avlu', 0, 0, 3), ('agora', AG[0] - 12, 0, AG[1] + 8), ('cadde', 5.5, 0, -60), ('kestros', 6, 0, -134)]
