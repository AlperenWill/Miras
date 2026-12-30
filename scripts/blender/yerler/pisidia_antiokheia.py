"""Pisidia Antiokheia (Isparta, Yalvaç): Batı Kapısı, su basamaklı cadde, tiyatro ve altından geçen yol, Tiberius Meydanı, Propylon, kayaya oyulmuş Augustus Tapınağı avlusu, Nymphaeum, su kemerleri ve Büyük Bazilika.
Kaynak: docs/YENILEME-AKDENIZ.md. Kent bugünkü yıkık hâliyledir; yapıların arası ve boyları kısaltıldı. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su'}; TS = boya('#c8bfae', 'kesme'); TK = boya('#a89f90', 'kesme'); OT = boya('#d3cabb', 'kirectasi'); M1 = boya('#dad5cb', 'mermer'); MO = boya('#bfb29c', 'moloz'); KY = boya('#fff5e2', 'kaya'); KZ = boya('#fffaf0', 'kaya'); KR = boya('#cda48c', 'kesme'); DK = boya('#c3c2be', 'doseme')
Y = 3.6; CX, CZ, CR = 86, -20, 25; WX = -90; T = Tiyatro(-44, -8.5, -pi / 2, 0, 6.0, [9, 7], RS=.7, HS=.42, PO=.9, asa=.05, diaz=1.7, dh=.9, on=1.0)
BAS = (-108, 0, 21, -pi / 2); SINIR = [(-114, 4), (-92, -34), (-84, -70), (-30, -74), (-26, -92), (-14, -130), (32, -134), (34, -90), (40, -50), (118, -52), (118, 14), (46, 16), (0, 12), (-2, 42), (-90, 46), (-114, 40)]
YOL = [([(-114, 21), (-90, 20), (-50, 20), (-6, 20)], 7.5), ([(-10, 24), (-10, -30), (-10, -66)], 7), ([(-62, 20), (-60, 4), (-54, -8), (-46, -8.5)], 3), ([(-10, -35.5), (-30, -36), (-44, -36.5), (-45, -42)], 3), ([(-10, -62), (6, -67), (10, -88), (3, -104), (5, -126)], 3)]; EG, yk_ = yolag(YOL)
ISIK = {'kapi': (4096, 28), 'meydan': (4096, 28), 'tapinak': (4096, 28), 'cesme': (4096, 28), 'tiyatro': (3072, 26)}; GUNES = ((-.5, .62, .45), 3.1, (1, .95, .85)); LAMBA = []; TAVAN = 300
KU = [(-6, 41, -43, 3), (-84, -26, -65, -38), (-26, 6, -84, -64)]
def avlu(x, z): return np.where(x < CX, np.maximum(47 - x, np.abs(z - CZ) - CR), np.hypot(x - CX, z - CZ) - CR)
def araziKes(x, z): return avlu(np.asarray(x, float), np.asarray(z, float)) < .55   # avlu tabanı ayrı ağ; ızgara burada seyrek
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = .55 * fgur(x * .05, z * .05, 0, 1) + .16 * fgur(x * .2, z * .2, 0, 2); d = np.clip((yk_(x, z) + .6) / 4, 0, 1)
    for a, b, c, e in KU: d = np.minimum(d, np.clip(np.maximum(np.maximum(a - x, x - b), np.maximum(c - z, z - e)) / 5, 0, 1))
    te = 9.6 * yumusak((x - 38) / 44) * yumusak((78 - np.abs(z - CZ)) / 36) * yumusak((240 - x) / 90); h = te + g * d - 3.6 * yumusak((-z - 90) / 34) - .04 * np.maximum(-x - 112, 0) - .05 * np.maximum(z - 46, 0)
    c = avlu(x, z); k = yumusak((c - 1.15) / 1.2); h = Y * (1 - k) + h * k; h = T.zemin(h, x, z, dolgu=4, on_=12, tepe=1); r = np.hypot(x, z)
    return h - 16 * yumusak((r - 170) / 260) + yumusak((r - 1100) / 1500) * 620 * (.5 + 1.0 * fgur(x * .0012, z * .0012, 0, 17)) + 14 * yumusak((r - 240) / 300) * fgur(x * .006, z * .006, 0, 3)
z1 = sf(zemin); renk = akrenk(yk_, None, .4, ot=('#7d8246', '#b3a066'), uz=('#6b7a4a', 240, 420), kayak=(.84, .1)); ARAZI = dict(cx=2, cz=-30, yari=128, R=3000, n=360, mal='cim', isik=125)
def yd(B, a, b, h, t, O=(), mat=None, y=0, s=1, am=.8, ic=None):
    M, L = cerceve(a, b, y); B.push(M); g = yikik(h, am, .45, s); f = lambda x: max(.4, g(x), max([ust(q, (q['x0'] + q['x1']) / 2) + .6 for q in O if q['x0'] - .5 < x < q['x1'] + .5], default=0)); nisduv(B, mat or TS, L, -.7, f, t, list(O), ic or mat or TS, TK, MO, adim=1.2); B.pop()
def silme(B, c, w, d, y, m=OT): B.box(m, (c[0], y, c[1]), (w, .16, d)); B.box(m, (c[0], y + .14, c[1]), (w - .14, .13, d - .14))
def kapi_():
    B = Builder(); r = random.Random(3)
    for a, b, h in ((7.5, 10.7, 1.7), (14.3, 17.75, 4.3), (22.25, 25.7, 3.4), (29.3, 32.5, 2.3)):   # dört ayak: bugün alçak kalıntı
        c, w = (a + b) / 2, b - a; B.box(TS, (WX, h / 2 - .3, c), (3.0, h + .6, w)); silme(B, (WX, c), 3.4, w + .4, .1); B.box(OT, (WX, .42, c), (3.16, .2, w + .16)); h > 3 and silme(B, (WX, c), 3.36, w + .36, h - .1)
        for s in (-1, 1): kolon(B, M1, WX + s * 1.95, c, .05, 4.6, .3, 'korint', True, False, 16, kir=min(3.4, h * r.uniform(.5, .8)), kab=False)
        for i in range(3): B.push(tr(WX + r.uniform(-.8, .8), h + .34, c + r.uniform(-.9, .9)) @ ry(r.uniform(-.2, .2))); h < 3 and B.box(OT, (0, -.1, 0), (r.uniform(.7, 1.2), .5, r.uniform(.6, 1.0))); B.pop()
    for i, w in enumerate((3.6, 4.5, 3.6)): c = (12.5, 20, 27.5)[i]; yatay(B, DK, [(WX - 1.9, c - w / 2), (WX + 1.9, c - w / 2), (WX + 1.9, c + w / 2), (WX - 1.9, c + w / 2)], .035)
    # yere dizilen kabartmalı kemer taşları: deniz atı, diz çöken esir, çelenk
    def blok(x, z, yaw, w, h, F, res=.03): B.push(yercer(x, z, yaw, z1(x, z))); B.box(OT, (0, .08, 0), (w * .8, .3, .5)); B.box(M1, (0, .2 + h / 2, 0), (w, h, .55)); B.box(M1, (0, .2 + h + .05, .02), (w + .08, .12, .66)); B.push(tr(0, .2, .27)); heykel(B, M1, F, res); B.pop(); B.pop()
    at = [((-.1, .34, 0), (.26, .4, .02), .15, .17), ((.26, .42, .02), (.46, .72, .02), .13, .09), ((.46, .72, .02), (.68, .6, .03), .09, .055), ((.3, .3, .02), (.62, .24, .04), .06, .04), ((.62, .24, .04), (.72, .12, .04), .04, .035), ((-.1, .34, 0), (-.34, .22, 0), .15, .12), ((-.34, .22, 0), (-.5, .36, 0), .11, .09), ((-.5, .36, 0), (-.68, .3, 0), .08, .06), ((-.68, .3, 0), (-.8, .56, 0), .05, .04), ((-.8, .56, 0), (-.66, .66, 0), .035, .06)]
    es = [((0, .5, 0), (0, .82, .02), .14, .16), ((0, 1.0, .04), (0, 1.1, .05), .1, .1), ((0, .46, .02), (.26, .42, .08), .12, .09), ((.26, .42, .08), (.26, .1, .05), .08, .06), ((-.02, .44, 0), (-.16, .1, .05), .12, .08), ((-.16, .1, .05), (-.42, .08, .02), .07, .05), ((.14, .78, .02), (.34, .74, .08), .05, .04), ((.34, .1, .02), (.34, 1.24, .02), .03, .03), ((-.14, .78, 0), (-.2, .5, .06), .055, .04)]
    ce = [((-.7 + i * .14, .52 - .28 * math.sin(pi * i / 10), 0), (-.56 + i * .14, .52 - .28 * math.sin(pi * (i + 1) / 10), 0), .05 + .04 * math.sin(pi * i / 10), .05 + .04 * math.sin(pi * (i + 1) / 10)) for i in range(10)]
    blok(-99, 13.2, .3, 1.9, .86, at); blok(-96.4, 12.4, .3, 1.2, 1.36, es); blok(-101.8, 14.0, .3, 1.8, .74, ce); blok(-98, 28.6, pi - .3, 1.9, .86, at)
    surd(B, z1, (WX, -26), (WX, 6.4), 2.0, 2.6, (), False, 4, TS, MO, 3, .8); surd(B, z1, (WX, 33.6), (WX, 43), 2.0, 2.2, (), False, 6, TS, MO, 3, .8); levha(B, -104, 15.2, -.3, z1(-104, 15.2), 'PISIDIA|ANTIOKHEIA'); bank(B, -103, 27.4, pi, z1(-103, 27.4))
    # cadde (Decumanus) ve ortasındaki su basamakları
    yatay(B, DK, [(-88, 16.2), (-6.2, 16.2), (-6.2, 23.8), (-88, 23.8)], .03)
    for i in range(7):
        x, h = -83 + i * 3.4, .18 + i * .11; [B.box(OT, (x, h / 2, 20 + s * .84), (3.4, h, .22)) for s in (-1, 1)]; B.box(OT, (x - 1.6, h / 2, 20), (.2, h + .04, 1.46)); B.box(TK, (x + .1, h / 2 - .06, 20), (3.2, h - .12, 1.46)); B.face('su', [(x - 1.5, h - .05, 19.27), (x + 1.7, h - .05, 19.27), (x + 1.7, h - .05, 20.73), (x - 1.5, h - .05, 20.73)], toward=V(x, 99, 20))
    B.box(OT, (-60.8, .5, 20), (.4, 1.0, 2.1))
    cadde(B, z1, (-64, 15.6), (-86, 15.6), 3.1, 4.4, .28, 'dkb.dkt', M1, y=.05); cadde(B, z1, (-86, 24.4), (-8, 24.4), 3.1, 4.4, .28, 'kdt.bdk.dsd.kbd', M1, y=.05)
    for i, x in enumerate(np.arange(-86, -10, 5)): iritas(B, MO, (x, 26.4), (x, 31.4), r.uniform(.5, 1.7), .6, 10 + i, y=z1); iritas(B, MO, (x + 1.2, 26.4), (x + 4, 26.4), r.uniform(.4, 1.3), .6, 30 + i, y=z1); iritas(B, MO, (x, 31.6), (x + 5, 31.6), r.uniform(.6, 1.7), .6, 50 + i, y=z1)
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if yk_(np.array(a), np.array(b)) > 1.6 and not 25 < b < 32.5 and abs(a - WX) > 4 else None)(q.uniform(-100, -62), q.uniform(-14, 40)), 46, 12, (OT, TS, M1), .42); return B
def tiyatro():
    B = Builder(); T.ciz(B, OT, DS, TS, merd=7, n=72, yik=.42, tohum=5, giris=3, kanat=True)
    for z in (-18, -12, -5, 1): iritas(B, TS, (-57.6, z + 2), (-57.6, z - 2), .8 + (z + 18) % 5 * .16, 1.0, int(z + 40), y=z1)
    levha(B, -52, 1.5, .3, z1(-52, 1.5), 'TİYATRO')
    # caddenin oturma yerinin altından geçtiği tonozlu bölüm
    B.push(yercer(-28, 20, pi / 2, 0)); kemer(B, TS, -3.75, 3.75, -.2, 2.5, 13, -6.5, 'kemer', .8); [B.box(OT, (s * 3.72, 2.5, -6.5), (.3, .22, 13.06)) for s in (-1, 1)]; B.pop()
    for a in np.linspace(0, pi, 20)[:-1]:
        q = a + pi / 38; [(B.push(tr(e, 2.5 + 4.1 * math.sin(q), 20 + 4.1 * cos(q)) @ rx(-q + pi / 2)), B.box(OT, (0, 0, 0), (.16, .74, .56)), B.pop()) for e in (-27.96, -41.04)]
    return B
HARF = {'T': [((0, 1), (1, 1)), ((.5, 0), (.5, 1))], 'B': [((0, 0), (0, 1)), ((0, 1), (.7, .95)), ((.7, .95), (.7, .55)), ((0, .52), (.8, .5)), ((.8, .5), (.8, .05)), ((0, 0), (.8, .05))], 'A': [((0, 0), (.5, 1)), ((.5, 1), (1, 0)), ((.22, .4), (.78, .4))], 'E': [((0, 0), (0, 1)), ((0, 1), (.7, 1)), ((0, .5), (.6, .5)), ((0, 0), (.7, 0))], 'I': [((.3, 0), (.3, 1))], 'V': [((0, 1), (.5, 0)), ((.5, 0), (1, 1))], 'S': [((.8, .95), (.1, .9)), ((.1, .9), (.1, .58)), ((.1, .58), (.8, .42)), ((.8, .42), (.8, .1)), ((.8, .1), (0, .05))], '·': [((.3, .45), (.3, .58))], 'C': [((.8, .92), (.1, .9)), ((.1, .9), (.1, .1)), ((.1, .1), (.8, .08))]}
def meydan():
    B = Builder(); r = random.Random(6); yatay(B, DK, [(-13.6, 16.2), (-13.6, -66), (-6.2, -66), (-6.2, 16.2)], .03); yatay(B, DK, [(-6.2, -35), (41.6, -35), (41.6, -5), (-6.2, -5)], .03)
    cadde(B, z1, (-14.2, 14), (-14.2, -34), 3.2, 4.4, .28, 'kd.bdtt.dks.dkb', M1, y=.05); cadde(B, z1, (-14.2, -39), (-14.2, -65), 3.2, 4.4, .28, 'dk.dbkd', M1, y=.05); cadde(B, z1, (-5.6, -37), (-5.6, -65), 3.2, 4.4, .28, 'bkd.dks', M1, y=.05); cadde(B, z1, (-5.6, 14), (-5.6, -3), 3.2, 4.4, .28, 'dksd.', M1, y=.05)
    # Tiberius Meydanı: iki yanda revak ve dükkânlar
    for z, s in ((-34.4, -1), (-5.6, 1)):
        B.box(OT, (18, .1, z), (46, .2, .9)); cadde(B, z1, *(((40, z), (-3, z)) if s < 0 else ((-3, z), (40, z))), 2.9, 3.9, .25, 'kdbttd.ksdkb.d', M1, tur='korint', y=.2)
        for i, x in enumerate(np.arange(-3, 38, 4.4)): iritas(B, TS, (x, z + s * 3.2), (x, z + s * 7.2), r.uniform(.7, 2.0), .6, 20 + i, y=z1); iritas(B, TS, (x + 1.4, z + s * 3.2), (x + 3.2, z + s * 3.2), r.uniform(.5, 1.5), .6, 40 + i, y=z1); iritas(B, TS, (x, z + s * 7.4), (x + 4.4, z + s * 7.4), r.uniform(1.0, 2.2), .7, 60 + i, y=z1)
    # döşemedeki tunç harf yuvaları
    B.push(yercer(9, -20, -pi / 2, .045)); x = -4.3
    for c in 'T·BAEBIVS·ASIATICVS':
        for (a, b), (c_, d) in HARF[c]: p, q = V(x + a * .36, 0, -b * .62), V(x + c_ * .36, 0, -d * .62); m = (p + q) / 2; B.push(tr(m[0], 0, m[2]) @ ry(-math.atan2(q[2] - p[2], q[0] - p[0]))); B.box('koyu', (0, 0, 0), (float(np.linalg.norm(q - p)) + .05, .012, .06)); B.pop()
        x += .3 if c in 'I·' else .5
    B.pop(); levha(B, 2, -14, .6, .03, 'TIBERIUS|MEYDANI')
    for i, (x, z) in enumerate(((14, -29), (24, -29), (33, -28), (22, -11), (32, -11))): B.box(M1, (x, .6, z), (1.0, 1.1, 1.0)); silme(B, (x, z), 1.2, 1.2, 1.2); silme(B, (x, z), 1.25, 1.25, .1)
    # Propylon: on iki basamak ve dört ayağın kalıntısı
    n = 12
    for i in range(n): x = 41.6 + i * .38; B.box(OT, ((x + 46.6) / 2, (i + .5) * Y / n, -20), (46.6 - x, Y / n, 16)); 
    for z, h in ((-27, 1.5), (-22.6, 2.6), (-17.4, 1.1), (-13, 2.0)): B.box(TS, (48.6, Y + h / 2, z), (2.4, h + .1, 1.9)); silme(B, (48.6, z), 2.8, 2.3, Y + .1); [kolon(B, M1, 48.6 + s * 1.65, z, Y + .02, 5, .27, 'korint', True, False, 16, kir=r.uniform(.7, 2.4), kab=False) for s in (-1,)]
    for z0, z9 in ((-46, -28), (-12, 6)): B.box(TS, (46, (Y - .6) / 2, (z0 + z9) / 2), (1.2, Y + .7, z9 - z0)); iritas(B, OT, (46, z0), (46, z9), .9, 1.0, int(z9) + 60, y=Y)
    return B
def tapinak_():
    B = Builder(); r = random.Random(9); A = np.linspace(-pi / 2, pi / 2, 25); yatay(B, KZ, [(46.6, CZ - CR - .8), (CX, CZ - CR - .8)] + [(CX + (CR + .8) * cos(a), CZ + (CR + .8) * math.sin(a)) for a in A] + [(CX, CZ + CR + .8), (46.6, CZ + CR + .8)], Y + .03)
    # kayaya oyulmuş yarım daire duvar, kiriş delikleri
    P = [(66, CZ - CR), (76, CZ - CR)] + [(CX + CR * cos(a), CZ + CR * math.sin(a)) for a in A] + [(76, CZ + CR), (66, CZ + CR)]; Q = np.array(P); L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]
    def ko(s): x, z = np.interp(s, L, Q[:, 0]), np.interp(s, L, Q[:, 1]); d = np.array([x - 80, z - CZ]); d /= np.hypot(*d); return max(.8, z1(x + d[0] * 2.4, z + d[1] * 2.4) - Y + .35)
    yar(B, KY, P, Y, ko, 5, amp=.32, egim=.03, ad=.9, tepe=3.2, tabaka=.3, sutun=.2, ak=2.0, dip=.6)
    for a in np.arange(-1.42, 1.43, .075): B.push(tr(CX + (CR + .12) * cos(a), Y + 3.7 + .05 * math.sin(a * 9), CZ + (CR + .12) * math.sin(a)) @ ry(-a)); B.box('koyu', (0, 0, 0), (.62, .34, .3)); B.pop()
    for i, a in enumerate(np.arange(-1.5, 1.51, .145)):   # iki katlı revağın alt sırası
        x, z = CX + 19.6 * cos(a), CZ + 19.6 * math.sin(a); d = r.random(); B.push(tr(x, Y + .12, z) @ ry(-a)); B.box(OT, (0, 0, 0), (.95, .24, 2.7)); B.pop(); d < .75 and kolon(B, M1, x, z, Y + .22, 4.2, .27, 'dor', d < .4, False, 14, kir=r.uniform(.5, 1.9), kab=False)
    for s in (-1, 1): z = CZ + s * 19.6; B.box(OT, (68, Y + .1, z), (36, .2, .9)); cadde(B, z1, *(((86, z), (51, z)) if s < 0 else ((51, z), (86, z))), 3.1, 4.2, .27, 'dk.dbdks.kd', M1, tur='dor', y=Y + .18)
    for s, x0, x9 in ((-1, 47, 66), (1, 47, 66)): z = CZ + s * (CR + .1); B.box(TS, ((x0 + x9) / 2, Y / 2 - .1, z), (x9 - x0, Y + .8, 1.2)); iritas(B, OT, (x0, z), (x9, z), 1.1, 1.0, 5 + s, y=Y + .28)
    # tapınağın kayadan bırakılmış yüksek tabanı; kenarında silmeli taşlar
    kayalik(B, KY, [(62.6, -27.4), (87.4, -27.4), (87.4, -12.6), (62.6, -12.6)], Y - .3, 2.7, 4, .26, .5, ic=.02, dip=.4, ad=.7, tepe=.3)
    for x, z, w, d, k in [(63 + i * 1.75, -12.5, 1.6, 1.0, i) for i in range(14)] + [(63 + i * 1.75, -27.5, 1.6, 1.0, i + 1) for i in range(14)] + [(62.5, -26.4 + i * 1.72, 1.0, 1.6, i + 2) for i in range(8)]:
        k % 5 and B.box(OT, (x, Y + .24, z + (0 if d > 1.2 else .2 * (1 if z > -20 else -1))), (w, .46, d)); k % 4 < 2 and (B.box(OT, (x, Y + 2.52, z), (w, .4, d)), B.box(M1, (x, Y + 2.8, z), (w + .1, .18, d + .16)))
    for i in range(5): B.box(OT, (61.4 - i * .4, Y + (1.5 - i * .3) / 2, -20), (.42, 1.5 - i * .3, 9 - (i % 2) * 1.6))
    kolon(B, M1, 66, -15, Y + 2.35, 6, .42, 'korint', True, False, 20, kir=1.7, kab=False); kolon(B, M1, 66, -24.6, Y + 2.35, 6, .42, 'korint', True, False, 20, kir=.8, kab=False); [B.box(OT, (70 + i * 2.6, Y + 2.65, -20 + (-1) ** i * 2.2), (1.5, .6, .9), (0, .3 * i, 0)) for i in range(5)]
    [devrik(B, M1, x, z, Y + .03, .42, l, y_) for x, z, l, y_ in ((56, -31, 2.6, .7), (72, -32, 3.4, 1.3), (90, -30, 1.4, .3), (58, -5.5, 2.2, 1.9), (92, -9, 2.8, .9))]
    # boğa başlı, çelenkli friz taşları
    bo = [((0, .52, .02), (0, .26, .1), .13, .075), ((-.1, .58, .02), (-.24, .66, .04), .045, .035), ((-.24, .66, .04), (-.23, .8, .04), .032, .012), ((.1, .58, .02), (.24, .66, .04), .045, .035), ((.24, .66, .04), (.23, .8, .04), .032, .012), ((-.12, .5, .02), (-.22, .46, .03), .035, .02), ((.12, .5, .02), (.22, .46, .03), .035, .02)] + [((s * (.24 + i * .11), .56 - .26 * math.sin(pi * i / 10), 0), (s * (.24 + i * .11 + .11), .56 - .26 * math.sin(pi * (i + 1) / 10), 0), .05 + .03 * math.sin(pi * i / 10), .05 + .03 * math.sin(pi * (i + 1) / 10)) for s in (-1, 1) for i in range(5)]
    for i in range(5): B.push(yercer(62 + i * 2.2, -5.2, 0 if i % 2 else .06, Y + .03)); B.box(OT, (0, .1, 0), (1.3, .24, .5)); B.box(M1, (0, .66, 0), (1.72, .9, .6)); B.box(M1, (0, 1.17, .02), (1.8, .13, .74)); B.push(tr(0, .16, .29)); heykel(B, M1, bo, .025); B.pop(); B.pop()
    levha(B, 54, -14, -.9, Y + .03, 'AUGUSTUS|TAPINAĞI'); bank(B, 80, -3.4, pi, Y + .03); bloklar(B, lambda x, z: Y + .03, lambda q: (lambda a, b: (a, b) if 100 < a < 107 and abs(b + 20) < 9 and False or (50 < a < 58 and -38 < b < -29) else None)(q.uniform(50, 108), q.uniform(-40, 0)), 12, 3, (OT, M1), .4); return B
def cesme_():
    B = Builder(); r = random.Random(12); cx = -10; O = [dict(x0=2 + i * 4.0, x1=4.2 + i * 4.0, y0=1.7, y1=3.0, b='kemer', kor=.7) for i in range(6)]
    yd(B, (cx - 13.5, -77), (cx + 13.5, -77), 4.3, 3.0, O, TS, 0, 3, 1.1); yd(B, (cx + 13.5, -77), (cx + 13.5, -69), 2.9, 2.4, [], TS, 0, 5, 1.0); yd(B, (cx - 13.5, -69), (cx - 13.5, -77), 3.3, 2.4, [], TS, 0, 7, 1.0)
    B.box(OT, (cx, .55, -69.4), (27, 1.2, .5)); silme(B, (cx, -69.4), 27, .74, 1.18); B.box(OT, (cx, .1, -68.8), (27, .3, .8)); yatay(B, TK, [(cx - 13.5, -77), (cx + 13.5, -77), (cx + 13.5, -69.6), (cx - 13.5, -69.6)], .12); [B.box(M1, (cx - 11 + i * 4.4, .9, -76.2), (1.2, 1.7, 1.2)) or kolon(B, M1, cx - 11 + i * 4.4, -76.2, 1.75, 4, .24, 'korint', True, False, 14, kir=(1.9, .6, 2.6, 1.1, .5, 2.2)[i], kab=False) for i in range(6)]
    levha(B, -3, -66.4, 0, .03, 'NYMPHAEUM')
    # su kemerleri
    D = np.array((.2, -1.0)); D /= np.hypot(*D); A = np.array((16.0, -92.0)); yw = math.atan2(D[0], D[1]) - pi / 2; H, W, G = 5.4, 4.2, 1.9
    for i in range(15):
        c = A + D * (i * (W + G)); g = min(z1(c[0] + a, c[1] + b) for a in (-1, 0, 1) for b in (-1, 0, 1)) - .5; B.push(yercer(c[0], c[1], yw, 0)); B.box(KR, (0, (g + H - 2.9) / 2, 0), (G, H - 2.9 - g, 1.7)); silme(B, (0, 0), G + .3, 2.0, H - 2.95, KR); B.pop()
        if i < 14 and i not in (5, 11):
            m = A + D * ((i + .5) * (W + G)); B.push(yercer(m[0], m[1], yw, 0)); kemer(B, KR, -W / 2 + .1, W / 2 - .1, H - 2.9, H - 2.65, 1.6, .8, 'kemer', .55, ayak=False); B.pop()
        elif i < 14: pass
        B.push(yercer(c[0], c[1], yw, 0)); e = r.uniform(.2, .8) if i not in (0, 5, 6, 11, 12, 14) else 0; B.box(KR, (0, H - 1.55, 0), (G + (.2 if e else -.2), 2.6, 1.58)); e and B.box(KR, (r.uniform(-.3, .3), H - .25 + e / 2, 0), (1.5, e, 1.3)); B.pop()
    for i in range(26): t = r.uniform(0, 88); c = A + D * t + np.array((r.choice((-1, 1)) * r.uniform(1.6, 4), 0)); yk_(np.array(c[0]), np.array(c[1])) > .5 and (B.push(yercer(c[0], c[1], r.uniform(0, 3), z1(*c) + .16)), B.box(KR, (0, 0, 0), (r.uniform(.5, 1.0), .5, r.uniform(.4, .7))), B.pop())
    # Büyük Bazilika (Aziz Paulus)
    x0, x9, z0, z9 = -78, -34, -62, -41; y = .05; yatay(B, DS, [(x0, z0), (x9, z0), (x9, z9), (x0, z9)], .03); n0, n9 = -56.4, -46.6; B.face('img:mozaik', [(x0 + 6, y, n9), (x9 - 5, y, n9), (x9 - 5, y, n0), (x0 + 6, y, n0)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(-50, 99, -50))
    for a, b, h, s in (((x9, z0), (x0, z0), 2.3, 1), ((x0, z0), (x0, -54), 1.6, 2), ((x0, -49), (x0, z9), 1.9, 3), ((x0, z9), (-47, z9), 1.4, 4), ((-43, z9), (x9, z9), 1.7, 5), ((x9, z9), (x9, -46), 2.1, 6), ((x9, -57), (x9, z0), 2.4, 7), ((x0 + 5.4, z0), (x0 + 5.4, -53.6), 1.0, 8), ((x0 + 5.4, -49.4), (x0 + 5.4, z9), 1.1, 9)): iritas(B, TS, a, b, h, 1.0, s, y=-.05, sira=max(2, round(h / .55)))
    Q = [(x9 + 5.5 * cos(a), -51.5 + 5.5 * math.sin(a)) for a in np.linspace(-pi / 2, pi / 2, 10)]; [iritas(B, TS, p, q, 2.4 - .1 * (i % 3), 1.0, 30 + i, y=-.05, sira=4) for i, (p, q) in enumerate(zip(Q, Q[1:]))]; yatay(B, DS, Q, .06)
    for i in range(13): [kolon(B, M1, -70.5 + i * 2.75, z, .04, 4.6, .29, 'korint', r.random() < .8, False, 14, kir=r.choice((.4, .6, .9, 1.5, 2.3)), kab=False) for z in (-57, -46)]
    B.box(M1, (-37.4, .55, -51.5), (.9, 1.0, 1.7)); B.box(OT, (-37.4, 1.1, -51.5), (1.15, .14, 2.0)); levha(B, -49.6, -37.6, 0, z1(-49.6, -37.6), 'BÜYÜK|BAZİLİKA'); return B
def model(): return {'kapi': kapi_(), 'tiyatro': tiyatro(), 'meydan': meydan(), 'tapinak': tapinak_(), 'cesme': cesme_()}
def serp(r):
    L = []; kap = lambda x, z: (-15 < x < 42 and -36 < z < -4) or float(avlu(np.array(float(x)), np.array(float(z)))) < 2 or (-80 < x < -27 and -64 < z < -39) or (-26 < x < 6 and -81 < z < -66) or abs(x - WX) < 2.4 or (np.hypot(x - T.cx, z - T.cz) < T.R1 + 1) or (-88 < x < -8 and 14.8 < z < 32.4)
    bos = lambda x, z: not kap(x, z) and float(yk_(np.array(x), np.array(z))) > .7
    for _ in range(7000): x, z = r.uniform(-116, 122), r.uniform(-136, 48); bos(x, z) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.22, .55), r.uniform(.9, 1.1)))
    for _ in range(420): x, z = r.uniform(-150, 140), r.uniform(-170, 70); bos(x, z) and float(yk_(np.array(x), np.array(z))) > 2.6 and np.abs((x - 16) + (z + 92) * .2) > 4 and L.append((r.choice((7, 7, 11, 7, 15, 15)), x, z, r.uniform(.8, 1.9) if r.random() < .75 else r.uniform(2.6, 5), 1))
    for _ in range(1000): a, q = r.uniform(0, 2 * pi), r.uniform(150, 640); L.append((r.choice((9, 8, 11, 7, 5)), q * cos(a), q * math.sin(a), r.uniform(3, 9), .9))
    return L
DURAK = [('kapi', -97, None, 20), ('tiyatro', -47, .03, -8.5), ('tunel', -45, .03, 21.5), ('meydan', 5.5, .04, -20), ('propylon', 39, .04, -20), ('tapinak', 56, Y + .04, -11), ('kaya', 101, Y + .04, -20), ('cesme', -10, .04, -63), ('kemer', 5, None, -112), ('bazilika', -48, .05, -51.5)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
