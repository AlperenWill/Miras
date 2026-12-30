"""Karatepe-Aslantaş (Osmaniye): Geç Hitit kalesinin Güney ve Kuzey kapıları, kabartmalı taşlar, iki dilli yazıt, Fırtına Tanrısı heykeli, brüt beton saçaklar, müze binası, Aslantaş baraj gölü.
Kaynak: docs/YENILEME-AKDENIZ.md. T biçimli kapı planı, iç odalar, bazalt altlık ve saçaklar yayınlardan; kabartmalar sadeleştirilmiş temsilî, uzaklıklar kısaltılmıştır. Kuzey = -z, göl doğuda."""
from akd_kit import *
for q in ('d-fenike', 'd-luvi'): gy.TILE['img:' + q] = 1.0; gy.MATS['img:' + q] = ('#9c8f82', .92, 0)
YASAK = {'koyu', 'cam', 'deniz'}; BZ = boya('#cdbba9', 'andezit'); BA = boya('#a99c92', 'andezit'); BT = boya('#c9c7c1', 'siva'); BT2 = boya('#aeaca6', 'siva'); MO = boya('#bfae98', 'moloz'); MO2 = boya('#cbb99d', 'moloz'); KP = boya('#d8bd98', 'kerpic'); DS = boya('#b9ad9d', 'doseme'); KX = boya('#c4b5a2', 'kayalik'); AH = boya('#b98a5c', 'ahsap'); MV = '#2f5f8f'
GG, KG = (-20, 24, 4.6), (30, -52, 4.2)   # güney ve kuzey kapısının ortası, taban yüksekliği
BAS = (-6, 0, 66, .32); SINIR = [(-30, 74), (-52, 40), (-60, 0), (-52, -40), (-20, -62), (14, -84), (46, -84), (64, -60), (62, -20), (54, 14), (40, 44), (40, 74)]
YOL = [([(-6, 68), (-8, 56), (-17, 44), (-20, 36)], 3.4), ([(-20, 18), (-16, 6), (-2, -6), (10, -16), (24, -32), (30, -44)], 2.8), ([(-2, -6), (18, -2), (34, -8), (49, -14)], 2.4), ([(30, -61), (34, -70), (46, -72), (54, -64)], 2.6), ([(-8, 56), (4, 58), (12, 60)], 3.0)]; EG, yk_ = yolag(YOL)
ISIK = {'guney': (4096, 28), 'kuzey': (4096, 28), 'sur': (2048, 20), 'muze': (2048, 26)}; GUNES = ((-.5, .62, .58), 3.0, (1, .95, .85)); LAMBA = [(X + s * a, Y + 3.5, Z + d * b, 120, (1, .96, .88), .9) for (X, Z, Y), d in ((GG, 1), (KG, -1)) for s in (-1, 1) for a, b in ((5.2, -.2),)] + [(X, Y + 4.6, Z + d * 6.5, 80, (1, .96, .88), .9) for (X, Z, Y), d in ((GG, 1), (KG, -1))]; TAVAN = 300; ADIM = .22
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x, z + 14); g = .4 * fgur(x * .05, z * .05, 0, 1) + .14 * fgur(x * .2, z * .2, 0, 2); h = 7.2 * np.exp(-(r / 74) ** 2) + g
    h = h - 38 * yumusak((x - 60 + .25 * z + 8 * fgur(x * .02, z * .02, 0, 3)) / 48) - 12 * yumusak((-z - 84) / 90) * yumusak((x + 60) / 90)
    for (X, Z, Y), s in ((GG, 1), (KG, -1)):
        a, b = np.abs(x - X), s * (z - Z); w = yumusak((13.5 - a) / 4) * yumusak((15.5 - b) / 4.5) * yumusak((b + 9.5) / 4); h = h * (1 - w) + (Y - .08) * w
    for X, Z, Y, a, b in ((20, 56, 1.9, 17, 10), (52, -14, 3.6, 6, 5), (55, -63, 2.0, 5, 5)): w = yumusak((a - np.abs(x - X)) / 5 + 1) * yumusak((b - np.abs(z - Z)) / 5 + 1); h = h * (1 - w) + Y * w
    u = yumusak((r - 170) / 420); q = np.arctan2(z + 14, x); h = h + u * (70 * (fgur(x * .0052, z * .0052, 0, 8) + .42)) + yumusak((r - 900) / 2200) * 420 * np.maximum(.3 + 1.0 * fgur(x * .0012, z * .0012, 0, 21), 0)
    gol = np.exp(-(((x - 215 - 40 * np.sin(z * .006)) / 105) ** 2)); return h - gol * u * 90
z1 = sf(zemin); BAS = (-6, z1(-6, 66), 66, .32); renk = akrenk(yk_, None, .4, ot=('#8a8a4a', '#a8935a'), tas='#b3a48e', uz=('#5d7343', 130, 260), kayak=(.9, .12)); ARAZI = dict(cx=2, cz=-6, yari=100, R=3400, n=420, mal='cim', isik=140)
def kis(a, b, e=.015): L = math.dist(a, b); u, v = (b[0] - a[0]) / L * e, (b[1] - a[1]) / L * e; return (a[0] + u, a[1] + v), (b[0] - u, b[1] - v)
def yd(B, a, b, h, t, mat=None, y=0, s=1, am=.35, dip=.6, ust=None):
    M, L = cerceve(*kis(a, b), y); B.push(M); g = yikik(h, am, .5, s); nisduv(B, mat or MO, L, -dip, lambda x: max(.5, g(x)), t, [], mat or MO, ust or MO, ust or MO, adim=.9); B.pop()
# ---- kabartma sözlüğü: 1,15 m boyunda taşa göre parçalar (x1, y1, x2, y2, r1, r2, h)
def adam(x, y, s, d=1, tur='yuru', h=.055):
    S = lambda *q: [(x + d * a * s, y + b * s, x + d * c * s, y + e * s, r * s, t * s, h * k) for a, b, c, e, r, t, k in q]
    L = S((0, .89, .02, .9, .085, .075, 1.2), (.08, .88, .1, .87, .03, .02, 1.1), (-.05, .93, -.09, .84, .07, .05, 1.0), (0, .62, 0, .76, .1, .125, 1), (0, .6, 0, .2, .1, .135, .85), (-.07, .06, .04, .045, .035, .028, .9), (.06, .06, .17, .045, .035, .028, .9), (-.1, .46, .1, .46, .03, .03, 1.15), (.04, .8, .07, .76, .05, .03, 1.2))
    K = dict(yuru=((.08, .74, .2, .58, .04, .033, 1.2), (-.08, .74, -.14, .52, .04, .033, .9)), kaval=((.08, .74, .16, .66, .04, .033, 1.2), (.16, .66, .12, .82, .033, .028, 1.3), (.1, .86, .28, .76, .018, .022, 1.35), (.1, .86, .26, .68, .018, .02, 1.3)), lir=((.08, .74, .2, .64, .04, .033, 1.2), (.17, .55, .17, .85, .02, .02, 1.2), (.33, .55, .35, .88, .02, .02, 1.2), (.15, .85, .38, .87, .02, .02, 1.2), (.16, .53, .34, .53, .045, .045, 1.2), (.23, .56, .23, .84, .009, .009, .9), (.28, .56, .29, .84, .009, .009, .9)),
             def_=((.08, .74, .2, .68, .04, .033, 1.2), (.23, .7, .24, .71, .11, .11, 1.0)), yay=((.08, .75, .34, .76, .04, .03, 1.2), (-.08, .75, -.2, .78, .04, .03, 1.1), (.34, .76, .3, .98, .018, .012, 1.2), (.34, .76, .3, .54, .018, .012, 1.2), (.3, .98, .06, .77, .007, .007, .9), (.3, .54, .06, .77, .007, .007, .9)), mizrak=((.08, .74, .2, .72, .04, .033, 1.2), (.21, .1, .21, 1.02, .016, .016, 1.1), (.21, 1.0, .21, 1.08, .035, .006, 1.2)), sun=((.08, .74, .26, .76, .04, .033, 1.2), (.24, .8, .34, .8, .05, .05, 1.2), (.08, .7, .24, .7, .035, .03, 1.1)), yelpaze=((.08, .74, .24, .86, .04, .03, 1.2), (.24, .86, .36, .98, .014, .014, 1.1), (.37, .99, .44, 1.04, .06, .07, 1.0)))
    return L + S(*K[tur])
def hayvan(x, y, s, d=1, tur='boga', h=.06):
    S = lambda *q: [(x + d * a * s, y + b * s, x + d * c * s, y + e * s, r * s, t * s, h * k) for a, b, c, e, r, t, k in q]
    L = S((-.36, .56, .3, .58, .15, .17, 1.1), (.3, .42, .34, .08, .065, .042, .9), (.2, .42, .16, .08, .06, .04, .75), (-.38, .46, -.42, .28, .1, .055, .95), (-.42, .28, -.36, .08, .05, .038, .9), (-.28, .44, -.26, .08, .075, .038, .75), (.34, .05, .41, .05, .035, .03, .9), (.16, .05, .23, .05, .035, .03, .75), (-.36, .05, -.29, .05, .035, .03, .9), (-.5, .6, -.56, .28, .025, .03, .9))
    K = dict(boga=((.34, .66, .5, .74, .15, .1, 1.2), (.5, .74, .64, .62, .09, .06, 1.25), (.5, .84, .62, .93, .03, .012, 1.2), (.44, .84, .4, .86, .03, .02, 1.0)), aslan=((.32, .68, .48, .76, .19, .17, 1.2), (.5, .78, .66, .74, .13, .08, 1.35), (.6, .67, .68, .66, .04, .035, 1.2), (.46, .92, .48, .95, .04, .03, 1.2), (.55, .82, .56, .82, .02, .02, -.4), (-.56, .3, -.66, .5, .03, .035, .9)), geyik=((.34, .68, .46, .88, .1, .07, 1.1), (.46, .9, .6, .86, .065, .04, 1.15), (.44, .96, .36, 1.12, .018, .012, 1.0), (.4, 1.04, .5, 1.12, .013, .009, 1.0), (.48, .96, .56, 1.12, .016, .011, 1.0), (.53, 1.05, .64, 1.1, .012, .008, 1.0)),
             sfenks=((.34, .68, .44, .8, .13, .1, 1.1), (.47, .9, .5, .9, .1, .09, 1.3), (.4, .92, .36, .76, .07, .06, 1.1), (.58, .88, .6, .86, .025, .02, 1.2), (.1, .74, -.12, 1.05, .1, .05, .9), (.0, .74, -.24, .98, .08, .045, .8), (-.1, .72, -.34, .9, .07, .04, .7), (.46, .99, .47, 1.06, .07, .03, 1.1)))
    return L + S(*K[tur])
def kus(x, y, s, d=1, h=.05): return [(x + d * a * s, y + b * s, x + d * c * s, y + e * s, r * s, t * s, h) for a, b, c, e, r, t in ((-.2, .3, .12, .42, .1, .13), (.16, .5, .2, .6, .07, .06), (.24, .6, .33, .56, .03, .012), (-.3, .26, -.5, .12, .07, .05), (0, .28, 0, .06, .03, .025), (.08, .3, .08, .06, .03, .025), (0, .5, -.3, .62, .07, .02))]
MASA = [(-.2, .5, .22, .5, .025, .025, .06), (-.16, .48, .12, .06, .016, .016, .05), (.18, .48, -.1, .06, .016, .016, .05), (-.12, .57, -.02, .57, .05, .04, .06), (.06, .57, .14, .56, .04, .04, .065), (0, .64, .04, .65, .035, .03, .06)]
def kay(L, dx, dy=0): return [(a + dx, b + dy, c + dx, d + dy, r, t, h) for a, b, c, d, r, t, h in L]
TAHT = [(-.12, .42, .1, .42, .03, .03, .05), (-.13, .06, -.14, .86, .022, .022, .05), (.1, .06, .1, .42, .02, .02, .05), (-.13, .2, .1, .2, .014, .014, .04)]
KRAL = [(0, .9, .02, .91, .1, .09, .075), (.09, .88, .12, .87, .035, .02, .07), (-.01, 1.0, .0, 1.03, .09, .06, .06), (-.02, .56, 0, .74, .13, .13, .065), (-.02, .5, .18, .5, .1, .085, .07), (.2, .48, .2, .14, .075, .07, .06), (.2, .08, .31, .07, .035, .03, .05), (.04, .76, .2, .64, .042, .035, .08), (.2, .64, .28, .78, .034, .028, .085), (.29, .82, .3, .84, .045, .045, .08)]
KAB = {'solen': (1.75, kay(TAHT, -.44) + kay(KRAL, -.44) + kay(MASA, .16) + adam(.6, .02, .98, -1, 'sun') + kay([(a, b * .6 - .02, c, d * .6 - .02, r * .7, t * .7, h) for a, b, c, d, r, t, h in hayvan(.14, 0, .34, 1, 'boga')], 0)), 'calgi': (1.75, adam(-.66, .03, 1.0, 1, 'def_') + adam(-.28, .03, .98, 1, 'lir') + adam(.18, .03, .99, 1, 'lir') + adam(.6, .03, 1.0, 1, 'kaval')), 'hizmet': (1.5, adam(-.52, .03, 1.0, 1, 'yelpaze') + adam(-.02, .03, .98, 1, 'sun') + adam(.42, .03, 1.0, 1, 'sun')), 'av': (1.6, adam(-.52, .03, 1.0, 1, 'yay') + hayvan(.26, .02, .92, 1, 'geyik')), 'boga': (1.45, hayvan(-.04, .02, 1.12, 1, 'boga')),
       'aslan': (1.5, hayvan(-.05, .02, 1.12, 1, 'aslan')), 'sfenks': (1.4, hayvan(-.02, .02, 1.0, 1, 'sfenks')), 'savas': (1.35, adam(-.36, .03, 1.02, 1, 'mizrak') + adam(.24, .03, 1.02, 1, 'mizrak')), 'araba': (1.75, [(-.42 + .24 * cos(t), .28 + .24 * math.sin(t), -.42 + .24 * cos(t + .4), .28 + .24 * math.sin(t + .4), .03, .03, .065) for t in np.arange(16) * pi / 8] + [(-.42, .28, -.42 + .2 * cos(t), .28 + .2 * math.sin(t), .016, .014, .05) for t in np.arange(6) * pi / 3] + [(-.62, .5, -.2, .5, .06, .06, .05), (-.2, .52, .3, .6, .018, .018, .05)] + adam(-.5, .5, .56, 1, 'yuru') + adam(-.26, .5, .56, 1, 'yay') + hayvan(.42, .02, .86, 1, 'boga')),
       'kus': (1.2, kus(-.04, .06, 1.05) + [(-.4, .06, .3, .06, .03, .03, .04)]), 'anne': (1.1, adam(-.16, .03, 1.05, 1, 'sun') + adam(.16, .06, .62, -1, 'yuru') + [(.42, .05, .42, .82, .03, .025, .05)] + [(.42, .84, .42 + .22 * cos(t), .9 + .16 * math.sin(t), .03, .012, .05) for t in np.arange(7) * pi / 6]), 'gemi': (1.75, [(-.6, .36, .6, .36, .1, .1, .06), (-.6, .38, -.78, .66, .07, .03, .06), (.6, .38, .76, .62, .07, .03, .06), (0, .46, 0, 1.08, .02, .016, .06), (-.4, .98, .4, .98, .02, .02, .06), (-.36, .9, .36, .9, .06, .06, .04)] + [(x, .3, x - .08, .1, .014, .014, .05) for x in (-.4, -.2, 0, .2, .4)] + adam(-.42, .44, .5, 1, 'yuru') + adam(.36, .44, .5, 1, 'mizrak') + [(-.7, .05, -.5, .05, .04, .02, .05), (.1, .05, .3, .06, .04, .02, .05)]), 'bos': (1.3, [])}
def tas_(B, ad, x, ayna=1, r=None, H=1.15):
    """tek dikili taş: arkasında blok, önünde kabartma; yerel +z izleyiciye bakar"""
    B.push(tr(x, .36, 0)); W, K = KAB.get(ad, (1.75, [])); W -= .03; u = (r or random).uniform(-.04, .05); B.box(BZ, (0, (H + u) / 2, -.17), (W, H + u, .30))
    if ad in ('fenike', 'luvi'): B.face('img:d-' + ad, [(-W / 2, 0, .004), (W / 2, 0, .004), (W / 2, H, .004), (-W / 2, H, .004)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 0, 99))
    elif K:
        B.push(tr(0, .01, -.012)); kabart(B, BZ, W - .02, H - .02, int(W * 40), 46, [(a * ayna, b, c * ayna, d, p, q, h * 1.45 + .012) for a, b, c, d, p, q, h in K] + [(-W, -.02, W, -.02, .06, .06, .03)], bos=True, uv=1); B.pop()
    B.pop()
def dizi_(B, p, yaw, adlar, y, tohum, ayna=1):
    """p'den yerel +x boyunca bazalt altlık üstünde dikili taşlar"""
    r = random.Random(tohum); B.push(yercer(p[0], p[1], yaw, y)); x = 0
    for a in adlar: W = KAB.get(a, (1.75,))[0]; B.box(BA, (x + W / 2, .16, -.12), (W - .02, .4, .52)); tas_(B, a, x + W / 2, ayna, r); x += W
    B.pop()
def kapiaslan(B, x, z, y, m):
    """bloktan çıkan kapı aslanı, başı kapının dışına (+z) bakar; m: gövdenin göründüğü yan"""
    B.push(tr(x, y, z)); B.box(BA, (0, .17, -.5), (.86, .42, 2.3)); B.box(BZ, (-m * .2, .92, -.62), (.32, 1.12, 1.9)); F = lambda q: (m * q[2], q[1] + .36, q[0] - .35)
    K = [((-.95, .72, .04), (.4, .78, .06), .25, .29), ((.4, .84, .05), (.62, 1.0, .06), .3, .3), ((.64, 1.05, .06), (.84, 1.03, .06), .27, .22), ((.86, 1.02, .06), (1.04, .97, .06), .17, .13), ((.86, .84, .06), (1.0, .83, .06), .11, .08)] + [((.5, .7, d), (.58, .2, d), .13, .09) for d in (.2, -.1)] + [((.58, .1, d), (.74, .09, d), .095, .085) for d in (.2, -.1)] + [((-.9, .62, .14), (-.84, .36, .18), .19, .1), ((-.84, .36, .18), (-.94, .12, .18), .09, .08), ((-.94, .1, .18), (-.74, .09, .18), .09, .08), ((-.3, .5, .1), (-.2, .3, .1), .06, .05)]
    K += [((.52 + .03 * cos(t), 1.0 + .3 * cos(t), .06 + .28 * math.sin(t)), (.66, 1.04 + .27 * cos(t), .06 + .25 * math.sin(t)), .1, .07) for t in np.arange(10) * 2 * pi / 10] + [((.72, 1.26, .06 + s * .17), (.7, 1.34, .06 + s * .19), .07, .05) for s in (-1, 1)]
    heykel(B, BZ, [(F(a), F(b), p, q) for a, b, p, q in K], .036, .05, .006, 3); [B.push(tr(*F((1.0, 1.08, .06 + s * .1)))) or B.box(boya('#f0e8da', 'mermer'), (0, 0, 0), (.055, .05, .05)) or B.pop() for s in (-1, 1)]; B.pop()
def sacak_(B, x0, x1, z0, z1_, ya, yb, dir_, t=.16):
    """eğimli brüt beton saçak: ya z0 kenarında, yb z1 kenarında; ince kare dikmeler"""
    e = math.atan2(ya - yb, z1_ - z0); L = math.hypot(z1_ - z0, yb - ya); B.push(tr((x0 + x1) / 2, (ya + yb) / 2, (z0 + z1_) / 2) @ rx(e)); B.box(BT, (0, 0, 0), (x1 - x0, t, L)); B.box(BT2, (0, -t / 2 - .09, -L / 2 + .3), (x1 - x0 - .1, .2, .2)); B.box(BT2, (0, -t / 2 - .09, L / 2 - .3), (x1 - x0 - .1, .2, .2)); B.pop()
    for x, z in dir_: y = ya + (yb - ya) * (z - z0) / (z1_ - z0) - .06; B.box(BT2, (x, y / 2 - .2, z), (.2, y + .4, .2))
def gate(B, G, yaw, S, tohum):
    X, Z, Y = G; r = random.Random(tohum); B.push(yercer(X, Z, yaw, Y)); yatay(B, DS, [(-7.0, 3.0), (7.0, 3.0), (7.0, -3.6), (-7.0, -3.6)], .0)
    yatay(B, DS, [(-2.6, 10.6), (2.6, 10.6), (2.6, 3.0), (-2.6, 3.0)], .0); B.box(DS, (0, -.27, 10.35), (5.18, .5, .46)); yatay(B, DS, [(-2.6, -3.6), (2.6, -3.6), (2.6, -6.4), (-2.6, -6.4)], .0)
    for s in (-1, 1):   # kule gövdeleri ve odaların arkası: altta taş, üstte kerpiç kalıntısı
        for a, b, h, t, q in (((2.95, 10.2), (8.4, 10.2), 2.1, 1.2, 1), ((8.4, 10.2), (8.4, -5.6), 2.5, 1.2, 2), ((2.95, 3.35), (2.95, 10.2), 1.72, .9, 3), ((7.18, 3.35), (2.95, 3.35), 1.72, .9, 4), ((8.4, -5.6), (2.95, -5.6), 1.9, 1.0, 5)):
            a, b = (s * a[0], a[1]), (s * b[0], b[1]); a, b = (a, b) if s > 0 else (b, a); yd(B, a, b, h, t, MO if q % 2 else MO2, 0, tohum * 10 + q + (s > 0) * 5, .3)
        yatay(B, boya('#c2b08d', 'toprak'), [(s * 3.7, 9.2), (s * 7.4, 9.2), (s * 7.4, 4.1), (s * 3.7, 4.1)], 1.35); B.box(KP, (s * 5.6, 1.62, 6.7), (3.0, .7, 4.2)); B.box(KP, (s * 5.3, 2.1, 7.0), (2.0, .5, 2.8))
        k = 'sol' if s < 0 else 'sag'; yw = pi / 2 if s < 0 else -pi / 2   # koridor taşları iç yüze bakar
        dizi_(B, (s * 2.66, 8.05 if s < 0 else 8.05 - sum(KAB.get(a, (1.75,))[0] for a in S[k + '_k'])), yw, S[k + '_k'], 0, tohum + s, S.get('ayna', 1))
        kapiaslan(B, s * 2.55, 9.2, 0, -s)
        # iç oda: ön, yan ve arka duvarın taşları
        n = sum(KAB.get(a, (1.75,))[0] for a in S[k + '_y']); dizi_(B, (s * 7.0, 2.9 - (2.9 + 3.4 - n) / 2 if s < 0 else 2.9 - (6.3 - n) / 2 - n), yw, S[k + '_y'], 0, tohum + 3 * s, -s)
        n = sum(KAB.get(a, (1.75,))[0] for a in S[k + '_a']); dizi_(B, ((-3.0 - n) if s < 0 else 3.0, -3.7), 0, S[k + '_a'], 0, tohum + 5 * s, s)
        n = sum(KAB.get(a, (1.75,))[0] for a in S[k + '_o']); dizi_(B, (-3.0 if s < 0 else 3.0 + n, 3.05), pi, S[k + '_o'], 0, tohum + 7 * s, -s)
        # iç eşikte sfenksler
        dizi_(B, (s * 2.66, -4.0 if s < 0 else -5.4), yw, ['sfenks'], 0, tohum + 9 * s, -s)
        sacak_(B, *sorted((s * 3.1, s * 9.1)), -6.0, 3.3, 4.9, 4.2, [(s * 7.75, -4.9), (s * 7.75, 3.0)]); sacak_(B, *sorted((s * 3.1, s * 9.1)), 3.7, 11.0, 4.5, 3.8, [(s * 7.9, 4.4), (s * 3.5, 9.9), (s * 7.9, 9.9)])
    sacak_(B, -3.75, 3.75, -5.4, 9.4, 6.3, 5.5, [(s * 3.45, z) for s in (-1, 1) for z in (-5.0, 3.85)]); B.pop()
def tanri(B, x, z, yaw, y):
    """Fırtına Tanrısı heykeli: çift boğalı altlık üstünde, etek boyu yazıtlı uzun giysi"""
    B.push(yercer(x, z, yaw, y)); B.box(BA, (0, .1, 0), (1.9, .3, 1.7)); B.box(BZ, (0, .72, -.05), (.62, .95, 1.1)); K = []
    for s in (-1, 1): K += [((s * (.48 + p[2] * .7), p[1] * .78 + .22, p[0] * .78 - .05), (s * (.48 + q[2] * .7), q[1] * .78 + .22, q[0] * .78 - .05), a * .85, b * .85) for p, q, a, b in dortayak(1.0, (.35, .12), .05, False, .7, ((0, 0), (0, 0), (0, 0), (0, 0)), 1.12)]
    heykel(B, BZ, K, .04, .05, .005, 2); B.box(BZ, (0, 1.27, -.05), (1.3, .2, 1.2)); H = 2.3; B.lathe(BZ, [(.44, 1.37), (.45, 1.44), (.40, 1.5), (.36, 2.2), (.35, 2.44), (.38, 2.7), (.36, 2.86)], (0, 0, 0), 22)
    heykel(B, BZ, [((-.3, 2.88, 0), (.3, 2.88, 0), .17, .17), ((0, 2.9, 0), (0, 3.1, .02), .13, .12), ((0, 3.2, .03), (0, 3.34, .0), .19, .19), ((0, 3.12, .14), (0, 3.0, .17), .12, .08), ((-.42, 2.86, 0), (-.46, 2.44, .08), .12, .1), ((.42, 2.86, 0), (.46, 2.44, .08), .12, .1), ((-.46, 2.44, .08), (-.16, 2.52, .34), .095, .08), ((.46, 2.44, .08), (.16, 2.6, .34), .095, .08), ((0, 3.24, .2), (0, 3.18, .25), .035, .04), ((-.36, 2.2, .06), (.36, 2.2, .06), .1, .1)], .038, .05, .006, 5)
    for i in range(5): B.lathe(BA, [(.392 - i * .006, 1.56 + i * .12), (.405 - i * .006, 1.565 + i * .12), (.392 - i * .006, 1.575 + i * .12)], (0, 0, 0), 22)
    B.pop()
GSOL = dict(sol_k=['luvi', 'aslan', 'kus'], sag_k=['fenike', 'savas', 'boga'], sol_y=['solen', 'calgi', 'hizmet'], sag_y=['araba', 'av', 'boga'], sol_a=['anne', 'savas'], sag_a=['kus', 'savas'], sol_o=['aslan', 'gemi'], sag_o=['gemi', 'sfenks'])
KUZ = dict(sol_k=['fenike', 'fenike', 'savas'], sag_k=['luvi', 'luvi', 'savas'], sol_y=['av', 'boga', 'gemi'], sag_y=['luvi', 'anne', 'araba'], sol_a=['kus', 'aslan'], sag_a=['calgi', 'kus'], sol_o=['savas', 'hizmet'], sag_o=['sfenks', 'aslan'])
def mavi(B, x, z, yaw, n=4):
    for i in range(n): B.push(yercer(x + i * 1.5 * cos(yaw), z - i * 1.5 * math.sin(yaw), yaw, z1(x + i * 1.5 * cos(yaw), z - i * 1.5 * math.sin(yaw)))); [B.box(boya(MV, 'demir'), (s * .55, .75, 0), (.07, 1.9, .07)) for s in (-1, 1)]; B.box(boya(MV, 'demir'), (0, 1.35, 0), (1.17, .8, .05)); B.box(boya('#ece8de', 'siva'), (0, 1.35, .03), (1.03, .68, .03)); B.box(boya('#a08f76', 'andezit'), (-.24, 1.38, .05), (.4, .48, .02)); [B.box(boya('#7d7a72', 'siva'), (.26, 1.58 - k * .09, .05), (.4, .025, .012)) for k in range(6)]; B.pop()
def guney(): B = Builder(); gate(B, GG, 0, GSOL, 3); tanri(B, -24.6, 14.6, .55, z1(-24.6, 14.6) - .06); sacak_g(B); levha(B, -15.2, 38, -.5, z1(-15.2, 38), 'GÜNEY|KAPISI'); levha(B, -21.6, 15.6, .6, z1(-21.6, 15.6), 'FIRTINA|TANRISI'); return B
def sacak_g(B): B.push(yercer(-24.6, 14.6, .55, z1(-24.6, 14.6))); sacak_(B, -2.3, 2.3, -1.9, 2.1, 4.5, 4.1, [(-1.9, -1.5), (1.9, -1.5), (-1.9, 1.7), (1.9, 1.7)]); B.pop()
def kuzey(): B = Builder(); gate(B, KG, pi, KUZ, 7); levha(B, 25.6, -42.2, .5, z1(25.6, -42.2), 'KUZEY|KAPISI'); mavi(B, 36.4, -40.6, -.5, 3); return B
RING = [(-10.6, 22), (4, 25), (20, 20), (38, 5)], [(44.6, -6), (45, -24), (39.6, -46)], [(20.4, -50), (4, -53), (-14, -49), (-40, -33), (-51, -6), (-44, 16), (-29.4, 23)]
def sur():
    B = Builder(); s = 40; r = random.Random(5)
    for R in RING:
        for (a, b) in zip(R[:-1], R[1:]): s += 1; surd(B, z1, a, b, 3.0, 1.5 + .5 * (s % 3) * .6, [], False, s, MO, MO2, 1.6, .8)
        for a in R[1:-1]: burcd(B, z1, *a, 2.9, 2.3 + (s % 2) * .5, 'kare', math.atan2(a[0], a[1] + 14), MO, MO2, 1.8, False, s)
    for x, z, w, d in ((2, -22, 11, 8), (-14, -20, 8, 7), (-24, -6, 9, 6)): temel(B, z1, x, z, .3, w, d, .8, 2, 'moloz', int(w))
    for i in range(34): x, z = r.uniform(-46, 40), r.uniform(-44, 16); (abs(x + 20) > 13 or z < 6) and float(yk_(np.array(x), np.array(z))) > 1.6 and kayac(B, KX, x, z1(x, z) - .35, z, r.uniform(.5, 1.5), r.uniform(.5, 1.1), i)
    # göl seyirliği
    y = 3.6; B.box(DS, (52, y - .1, -14), (7, .34, 8)); [B.box(boya('#8a6a48', 'eski-ahsap'), (55.3, y + .55, -17.6 + i * 1.8), (.12, 1.1, .12)) for i in range(5)]; [B.box(boya('#8a6a48', 'eski-ahsap'), (55.3, y + q, -14), (.07, .1, 7.4)) for q in (.55, 1.02)]; bank(B, 51, -11.2, pi / 2 + pi, y + .07); levha(B, 53.6, -9.4, -.9, y + .07, 'ASLANTAŞ|BARAJ GÖLÜ')
    bank(B, -11.6, -3.4, .6, z1(-11.6, -3.4)); return B
def muze():
    """ayaklar üstünde brüt beton müze: ahşap ızgaralı pencereler, dış merdiven; altında kilim sergisi (temsilî)"""
    B = Builder(); X, Z, Y = 20, 54, 1.9; B.push(tr(X, Y, Z)); B.box(BT2, (0, -.12, 0), (24, .3, 13)); w, d, a, b = 22, 11, 3.0, 6.6
    [B.box(BT, (x, a / 2, z), (.42, a, .42)) for x in (-10.4, -5.2, 0, 5.2, 10.4) for z in (-5, 5)]; B.box(BT, (0, a + .16, 0), (w + .6, .36, d + .6)); B.box(BT, (0, b + .3, 0), (w + 1.6, .3, d + 1.6)); B.box(BT2, (0, b + .62, 0), (w - 4, .4, d - 3))
    for yw, L, D in ((0, w, d), (pi, w, d), (pi / 2, d, w), (-pi / 2, d, w)):
        B.push(ry(yw) @ tr(0, 0, D / 2)); n = 4 if L > 15 else 2; q = L / n
        for i in range(n):
            x = -L / 2 + (i + .5) * q; B.box(BT, (x - q / 2 + .45, (a + b) / 2 + .24, -.12), (.9, b - a - .2, .24)); B.box(BT, (x, a + .74, -.13), (q - .02, .8, .22)); B.box('cam', (x + .45, (a + b) / 2 + .5, -.16), (q - .92, 2.0, .04)); [B.box(AH, (x + .45 - (q - .92) / 2 + (q - .92) * k / 6, (a + b) / 2 + .55, -.06), (.07, 2.4, .12)) for k in range(7)]; [B.box(AH, (x + .45, a + 1.2 + k * .6, -.05), (q - .92, .06, .1)) for k in range(5)]
        B.pop()
    B.push(tr(-11.9, 0, 0)); [B.box(BT, (-.75, .09 + i * .18, 5.0 - i * .3), (1.5, .16, .34)) for i in range(17)]; B.box(BT, (-.35, 3.06, -.9), (2.3, .2, 1.6)); [B.box(boya('#4a4a46', 'demir'), (-1.44, .6 + i * .18, 5.0 - i * .3), (.04, 1.0, .04)) for i in range(0, 17, 2)]; B.tube(boya('#4a4a46', 'demir'), [(-1.44, 1.12, 5.0), (-1.44, 1.12 + 16 * .18, .2)], .035, 6); B.pop()
    # kilim sergisi
    for i, k in enumerate(('kilim', 'hali', 'kilim')): x = -6 + i * 5.2; B.box(BT, (x, 1.4, -4.4), (3.4, 2.5, .2)); B.face(k, [(x - 1.35, .45, -4.28), (x + 1.35, .45, -4.28), (x + 1.35, 2.5, -4.28), (x - 1.35, 2.5, -4.28)], [(0, 0), (1.35, 0), (1.35, 1.02), (0, 1.02)], toward=V(x, 1, 99)); B.box(AH, (x, 2.54, -4.24), (3.0, .07, .07))
    B.box(AH, (7.6, .5, -1.4), (1.5, 1.0, .1)); [B.box(AH, (7.6 + s * .7, .9, -1.4), (.1, 1.9, .1)) for s in (-1, 1)]; [B.box(AH, (7.6, h, -1.4), (1.6, .1, .1)) for h in (.2, 1.8)]; B.face('kilim', [(7.0, .3, -1.33), (8.2, .3, -1.33), (8.2, 1.2, -1.33), (7.0, 1.2, -1.33)], [(0, 0), (.6, 0), (.6, .45), (0, .45)], toward=V(7.6, .7, 99)); B.pop()
    levha(B, 3.2, 63.4, .5, z1(3.2, 63.4), 'KARATEPE|ASLANTAŞ'); mavi(B, -14.6, 53, -.95, 3); bank(B, 9.6, 63.4, 0, z1(9.6, 63.4)); return B
def uzak(): U = Builder(); suduzlem(U, -27, 'deniz', 2600); return U
def model(): return {'guney': guney(), 'kuzey': kuzey(), 'sur': sur(), 'muze': muze(), 'uzak': uzak()}
def serp(r):
    L = []
    def bos(x, z, m=.5):
        if float(yk_(np.array(x), np.array(z))) < m or (abs(x - 20) < 13.5 + m and abs(z - 54) < 8 + m) or (abs(x - 52) < 4.4 + m and abs(z + 14) < 5 + m) or (abs(x + 24.6) < 3 + m and abs(z - 14.6) < 3 + m): return False
        return all(not (abs(x - X) < 9.8 + m and -7 - m < s * (z - Z) < 11.6 + m) for (X, Z, Y), s in ((GG, 1), (KG, -1)))
    R = [p for q in RING for p in q]
    def surda(x, z, m): return any(abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / math.dist(a, b) < 2 + m and -1 < ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / math.dist(a, b) < math.dist(a, b) + 1 for q in RING for a, b in zip(q, q[1:]))
    for _ in range(9000): x, z = r.uniform(-62, 64), r.uniform(-86, 76); bos(x, z, .3) and not surda(x, z, 0) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'egrelti', 'cicek')), x, z, r.uniform(.18, .5), r.uniform(.85, 1.05)))
    T = []
    for _ in range(1500):
        x, z = r.uniform(-75, 72), r.uniform(-100, 88); ic = abs(x) < 50 and -50 < z < 22
        if bos(x, z, 2.4) and not surda(x, z, 1.2) and all(math.dist((x, z), q) > (6.5 if ic else 4.4) for q in T) and not (38 < x < 75 and -30 < z < 6) and not (44 < x < 78 and -80 < z < -48): T.append((x, z)); L.append((r.choice((10, 10, 10, 10, 11)), x, z, r.uniform(8, 14), r.uniform(.88, 1.02)))
    for _ in range(260): x, z = r.uniform(-62, 62), r.uniform(-86, 74); bos(x, z, 1.4) and not surda(x, z, .6) and L.append((r.choice((7, 15, 7)), x, z, r.uniform(.7, 1.7), .95))
    for _ in range(1500):
        a, q = r.uniform(0, 2 * pi), r.uniform(84, 760); x, z = q * cos(a), -14 + q * math.sin(a); z1(x, z) > -25.5 and L.append((r.choice((10, 10, 10, 11, 12)), x, z, r.uniform(8, 13), .9))
    return L
DURAK = [('muze', 4, None, 61), ('guney', -20, 4.6, 36.4), ('solen', -23.6, 4.6, 23.8), ('tanri', -21.8, None, 12.2), ('sacak', -20, 4.6, 27), ('gol', 51, 3.67, -14), ('kuzey', 30, 4.2, -47.4), ('yazit', 30, 4.2, -57.6), ('kilim', 19, 1.93, 53)]
DURAK = [(i, x, z1(x, z) if y is None else y, z) for i, x, y, z in DURAK]
