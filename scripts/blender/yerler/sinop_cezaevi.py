"""Sinop Tarihî Cezaevi: iç kale surları, avlular, iki katlı koğuş binası, hücreler, hamam, çocuk koğuşu, sur üstü. Kuzey = -z, deniz batıda (-x) ve kuzeyde.
Alan 13.000 m² (NTV); bina planı, koğuş ve hücre sayısı ile sur ölçüleri temsilîdir."""
from yer_kit import *
T = 'moloz'; TY = boya('#8f8f78', 'moloz'); SV = boya('#e2d6bb', 'siva'); W_ = (1, .9, .74); BAS = (1.5, 0, 30, .04); X0, X1, Z0, Z1 = -37.0, 37.0, -70.0, 8.0; HS = 10.4; KT_ = 3.0
SINIR = [(-20, 36), (20, 36), (20, 9), (38, 9), (38, -71), (-38, -71), (-38, 9), (-20, 9)]; ISIK = {'sur': (2304, 40), 'bina': (1536, 40), 'ic': (2560, 40)}; GUNES = ((-.5, .66, .56), 3.0, (1, .94, .84)); TAVAN = 260; YASAK = {'koyu', 'deniz'}
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = fgur(x * .05, z * .05, 0, 2); a = -8.5 * yumusak((-x - 43) / 9); b = -8.5 * yumusak((-z - 76) / 9); h = np.minimum(a, b) + .12 * g * yumusak((np.abs(x) - 40) / 6) - .07 * ((np.abs(x) < 21.4) & (np.abs(z + 34.7) < 8.1))   # bina tabanı: arazi döşemenin altında kalsın
    return h + 34 * yumusak((x - 160) / 500) * yumusak((z + 120) / 200) + 20 * yumusak((z - 200) / 500) * yumusak((x + 30) / 60)
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); g = karis(linr('#6d7f45'), linr('#8f8c58'), n); ic = (np.abs(x) < 37) & (z < 8) & (z > -70); g = karis(g, linr('#a2967c'), np.where(ic, .75 + .2 * n, 0)); return karis(g, linr('#8e8a80'), yumusak((-y - 1) / 3) * .9)
ARAZI = dict(cx=0, cz=-20, yari=80, R=2400, n=210, mal='cim', isik=90)
mz = lambda q, y, w=.3, h=1.1: dict(x0=q - w / 2, x1=q + w / 2, y0=y, y1=y + h)
def sur(B, a, b, h=HS, t=KT_, O=(), dip=-10, ic_mat=T):
    """Üstünde yürünen sur: dış +z; yürüme yolu h - 1.1, dış mazgallar, iç alçak korkuluk"""
    M, L = cerceve(a, b); y = h - 1.1; B.push(M); duvar(B, T, L, dip, h, [o for o in O], adim=3); [soge(B, T, o, t, esik=False) for o in O if o['y0'] < .2]; B.push(tr(L, 0, -t) @ ry(pi)); duvar(B, ic_mat, L, -.6, y, [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O if o['y0'] < .2], adim=3); B.pop()
    B.face('kesme', [(0, y, -.7), (L, y, -.7), (L, y, -t), (0, y, -t)], [(0, 0), (L, 0), (L, t), (0, t)], toward=V(0, 999, 0)); B.face(T, [(0, y, -.7), (L, y, -.7), (L, h, -.7), (0, h, -.7)], toward=V(0, y, -99)); B.face(TY, [(0, h, 0), (L, h, 0), (L, h, -.7), (0, h, -.7)], toward=V(0, 999, 0))
    n = max(2, int(L / 2.1)); [B.box(T, ((i + .5) * L / n, h + .4, -.35), (L / n * .58, .85, .7)) for i in range(n)]; [B.box(TY, ((i + .5) * L / n, h + .86, -.35), (L / n * .62, .1, .76)) for i in range(n)]; B.pop()
def kule(B, x, z, w=8, h=13.4): y = h; B.box(T, (x, (h - 10) / 2, z), (w, h + 10, w)); [B.box(T, (x + (i - 1.5) * w / 4, h + .45, z + s * (w / 2 - .3)), (w / 6.5, .95, .6)) for i in range(4) for s in (-1, 1)]; [B.box(T, (x + s * (w / 2 - .3), h + .45, z + (i - 1.5) * w / 4), (.6, .95, w / 6.5)) for i in range(4) for s in (-1, 1)]; [B.box('kesme', (x + sx * (w / 2 - .12), q, z + sz * (w / 2 - .12)), (.4, .42, .4)) for sx in (-1, 1) for sz in (-1, 1) for q in np.arange(.4, h - .3, .95)]
BX, B0, B1, KH = 21.0, -42.4, -27.0, 4.0; G0, G1 = -36.2, -33.6   # bina; koridor G0..G1
def bina(B):
    pn = lambda L, n, y, w=1.0, h=1.5: dizi(.8, L - .8, n, w, y, h); H = 2 * KH + .8; L = 2 * BX
    for yon, (a, b), n in (('s', ((-BX, B1), (BX, B1)), 11), ('e', ((BX, B1), (BX, B0)), 3), ('n', ((BX, B0), (-BX, B0)), 12), ('w', ((-BX, B0), (-BX, B1)), 3)):
        M, l = cerceve(a, b); B.push(M); O = []
        for k in range(2): O += [o for o in pn(l, n, 1.55 + k * KH, 1.0, 1.45) if not (yon == 's' and k == 0 and abs((o['x0'] + o['x1']) / 2 - l / 2) < 2.2)]
        kp = [dict(x0=l / 2 - .95, x1=l / 2 + .95, y0=0, y1=2.3, b='kemer', k=12)] if yon == 's' else []; duvar(B, SV, l, -1, H, O + kp, adim=5); [(pencere(B, o, d=.3, sove='kesme', kasa='ahsap', w=.16), [B.box('demir', (o['x0'] + .5 * (i + .5) / 2 + 0, (o['y0'] + o['y1']) / 2, -.06), (.025, 1.45, .025)) for i in range(4)]) for o in O]; [(soveler(B, 'kesme', o, .3, .1, alt=False), soge(B, 'kesme', o, .8, esik=False)) for o in kp]
        B.box('kesme', (l / 2, .35, .05), (l + .1, .9, .12), ) if yon != 's' else [B.box('kesme', (q, .35, .05), (l / 2 - 1.25, .9, .12)) for q in (l / 4 - .63, 3 * l / 4 + .63)]; B.box('kesme', (l / 2, KH + .5, .05), (l, .22, .14)); B.box('kesme', (l / 2, H - .15, .1), (l, .3, .26)); [B.box('kesme', (q, H / 2, .04), (.5, H, .1)) for q in (.25, l - .25)]; B.pop()
    kirma(B, -BX, BX, B0, B1, H, 3.0, .6); yatay(B, 'kesme', [(-1.6, B1), (1.6, B1), (1.6, B1 + 1.1), (-1.6, B1 + 1.1)], .06); B.box('levha', (0, 3.75, B1 + .12), (3.4, .6, .06)); B.face('yazi:CEZAEVİ 1887', [(-1.6, 3.5, B1 + .16), (1.6, 3.5, B1 + .16), (1.6, 4.0, B1 + .16), (-1.6, 4.0, B1 + .16)], [(0, .28), (1, .28), (1, .72), (0, .72)], toward=V(0, 3, 99))
def ranza(B, x, z, yaw, y, c=0):
    B.push(yercer(x, z, yaw, y)); [B.box('demir', (sx * .42, .95, sz * .95), (.05, 1.9, .05)) for sx in (-1, 1) for sz in (-1, 1)]
    for q in (.45, 1.35): B.box('demir', (0, q, 0), (.86, .05, 1.92)); B.box('bez', (0, q + .1, 0), (.82, .14, 1.86)); B.box(boya(('#6d7a58', '#5b6878', '#7d5f4a')[(c + int(q)) % 3], 'bez'), (0, q + .19, .28), (.84, .05, 1.28)); B.box('beyaz', (0, q + .22, -.72), (.56, .1, .32))
    B.pop()
def soba(B, x, z, y, h): B.lathe('demir', [(.24, .12), (.27, .16), (.25, .5), (.27, .54), (.25, .85), (.12, .95), (.08, .95), (.08, h - .5)], (x, y, z), 14); [B.box('demir', (x + s * .16, y + .06, z), (.04, .14, .04)) for s in (-1, 1)]
def masa(B, x, z, yaw, y, w=1.6, d=.75, sand=2, mat='eski-ahsap'):
    B.push(yercer(x, z, yaw, y)); B.box(mat, (0, .74, 0), (w, .05, d)); [B.box(mat, (sx * (w / 2 - .06), .36, sz * (d / 2 - .06)), (.07, .72, .07)) for sx in (-1, 1) for sz in (-1, 1)]
    for i in range(sand): s = 1 if i % 2 else -1; X = (i // 2 - (sand - 1) // 2 / 2) * .8; B.push(tr(X, 0, s * (d / 2 + .3)) @ ry(0 if s < 0 else pi)); B.box(mat, (0, .44, 0), (.4, .04, .4)); [B.box(mat, (a * .17, .22, b * .17), (.04, .44, .04)) for a in (-1, 1) for b in (-1, 1)]; B.box(mat, (0, .78, -.18), (.4, .3, .03)); [B.box(mat, (a * .17, .68, -.18), (.04, .5, .04)) for a in (-1, 1)]; B.pop()
    B.pop()
def ic(B):
    D = 5.0; DV = boya('#cfc6ae', 'siva'); LT = boya('#6f7f73', 'siva'); h = 3.6; pn = lambda *X: [(q, .95, 1.55, 1.4) for q in X]; dem = dict(d=D, parmak=True, duv=DV, zem='tas')
    # zemin kat: kuzeyde dört koğuş, güneyde giriş, nöbetçi, görüş yeri, çamaşırlık
    KU = [dict(dem, x0=-20.2 + i * 9.1, x1=-20.2 + i * 9.1 + 8.75, kapi=(-20.2 + i * 9.1 + 1.6, 1.0, 2.15), pen=pn(-20.2 + i * 9.1 + 2.6, -20.2 + i * 9.1 + 6.2), acik=1.9) for i in range(4)]
    GU = [dict(dem, x0=-20.2, x1=-11.6, kapi=(-13.0, 1.0, 2.15), pen=pn(-17.8, -14), acik=1.9), dict(dem, x0=-11.25, x1=-3.2, kapi=(-5, 1.0, 2.15), pen=pn(-9, -5.4), acik=1.9), dict(dem, x0=-2.85, x1=2.85, kapi=(0, 3.2, 2.5), dis=[(0, 1.9, 2.3)]), dict(dem, x0=3.2, x1=11.25, kapi=(5, 1.0, 2.15), pen=pn(5.4, 9), acik=1.9)]
    koridorlu(B, -20.2, 20.2, G0, G1, 0, h, KU, GU, DV, 'tas', DV, 'gri', .35, ekg=[(12.9, 1.6, 2.2)])
    # üst kat: kuzeyde hücreler, güneyde koğuş, Sabahattin Ali odası, revir
    HU = [dict(dem, d=3.4, x0=-20.2 + i * 2.6, x1=-20.2 + i * 2.6 + 2.25, kapi=(-20.2 + i * 2.6 + 1.12, .78, 1.95), pen=[(-20.2 + i * 2.6 + 1.12, .55, 2.1, .6)], acik=(1.9 if i in (2, 5, 6, 9, 13) else 0.0)) for i in range(15)]
    GH = [dict(dem, x0=-20.2, x1=-9.0, kapi=(-10.4, 1.0, 2.15), pen=pn(-18, -14.6, -11.2), acik=1.9), dict(dem, x0=-8.65, x1=-2.6, kapi=(-4, 1.0, 2.15), pen=pn(-7, -4.2), acik=1.9), dict(dem, x0=-2.25, x1=4.4, kapi=(-1, 1.0, 2.15), pen=pn(-.6, 2.8), acik=1.9), dict(dem, x0=4.75, x1=11.25, kapi=(6.2, 1.0, 2.15), pen=pn(6.6, 9.6), acik=1.9)]
    koridorlu(B, -20.2, 20.2, G0, G1, KH, h - .1, HU, GH, DV, 'tas', DV, 'gri', .35, ekg=[(19.0, 1.6, 2.2)])
def oturt(B):
    y = KH
    for i in range(4):                                                                     # zemin kat koğuşları
        a = -20.2 + i * 9.1; [ranza(B, a + 3.4 + k * 1.75, G0 - 5.35 + 1.15, 0, 0, i + k) for k in range(3)]; ranza(B, a + .62, G0 - 3.6, 0, 0, i); masa(B, a + 5.6, G0 - 1.75, 0, 0, 1.8, .75, 4); soba(B, a + 8.2, G0 - 2.6, 0, 3.6); [B.box('demir', (a + 8.71, 1.6, G0 - 1.2 - k * .3), (.03, .06, .05)) for k in range(3)]
    masa(B, -8.0, G1 + 2.7, pi / 2, 0, 1.6, .8, 2); B.box('demir', (-10.9, 1.0, G1 + 3.6), (.5, 2.0, 1.0)); [B.box('lake', (-10.62, 1.0, G1 + 3.6 + s * .25), (.02, 1.8, .44)) for s in (-1, 1)]; B.box('eski-ahsap', (-3.35, 1.7, G1 + 2.6), (.06, .7, 1.1)); [B.box('pirinc', (-3.41, 1.9 - .22 * (k // 5), G1 + 2.2 + .2 * (k % 5)), (.02, .1, .04)) for k in range(15)]
    # görüş yeri: çift tel örgü
    for q in (G1 + 2.4, G1 + 3.2): [B.box('demir', (3.3 + i * .14, 1.5, q), (.015, 2.2, .015)) for i in range(57)]; [B.box('demir', (7.2, .5 + k * .22, q), (7.9, .012, .012)) for k in range(10)]; [B.box('ahsap', (7.2, yy, q), (8.0, .1, .08)) for yy in (.42, 2.6)]
    bank(B, 6.6, G1 + 1.6, 0, 0, 2.2, 'ahsap')
    B.box('kesme', (-19.6, .45, G1 + 3.0), (.9, .9, 3.4)); B.box('su', (-19.6, .84, G1 + 3.0), (.6, .02, 3.0)); [B.tube('pirinc', [(-20.1, 1.25, G1 + 1.8 + k * .8), (-19.8, 1.25, G1 + 1.8 + k * .8), (-19.75, 1.12, G1 + 1.8 + k * .8)], .025, 6) for k in range(4)]; [B.lathe('bakir', [(.18, 0), (.26, .06), (.28, .22), (.25, .22), (.2, .05), (0, .05)], (-16 + k * 1.1, 0, G1 + 4.4), 14) for k in range(3)]
    for i in range(15):                                                                    # hücreler
        a = -20.2 + i * 2.6; B.box('eski-ahsap', (a + .5, y + .32, G0 - 2.55), (.8, .1, 2.0)); B.box('bez', (a + .5, y + .42, G0 - 2.55), (.74, .1, 1.9)); B.box(boya('#6b6f5e', 'bez'), (a + .5, y + .49, G0 - 2.3), (.76, .04, 1.3)); B.lathe('sac', [(.13, 0), (.15, .28), (.13, .28), (.11, .03), (0, .03)], (a + 1.95, y, G0 - 3.4), 12)
        [B.box('koyu', (a + .02, y + 1.35 - .16 * (k // 7), G0 - 1.2 - .05 * (k % 7) - (.1 if k % 7 > 4 else 0)), (.006, .1, .01)) for k in range(21)]
    [ranza(B, -19.3 + k * 1.9, G1 + 4.2, pi, y, k) for k in range(5)]; masa(B, -14, G1 + 1.8, 0, y, 1.8, .75, 4); soba(B, -9.6, G1 + 3.4, y, 3.5)
    B.box('demir', (-8.0, y + .42, G1 + 4.0), (.9, .06, 1.95)); B.box('bez', (-8.0, y + .54, G1 + 4.0), (.86, .16, 1.9)); B.box(boya('#7a4038', 'bez'), (-8.0, y + .64, G1 + 4.3), (.88, .05, 1.3)); masa(B, -4.3, G1 + 4.2, 0, y, 1.3, .7, 1); [B.box(boya(c, 'bez'), (-4.7 + i * .05, y + .87, G1 + 4.4), (.04, .2, .15)) for i, c in enumerate(('#7a2f2a', '#2f4a5f', '#6a6a3a', '#8a6a3a', '#3f3f46'))]; B.box('krem', (-4.2, y + .775, G1 + 4.1), (.21, .01, .3), (0, .2, 0)); B.lathe('pirinc', [(.07, 0), (.08, .02), (.03, .05), (.05, .1), (.06, .14), (.03, .3), (.02, .3)], (-3.8, y + .765, G1 + 4.3), 12); B.lathe('isik-sari', [(0, .0), (.012, .02), (0, .06)], (-3.8, y + .92, G1 + 4.3), 6)
    [(B.box('beyaz', (-1.4 + k * 2.1, y + .5, G1 + 4.2), (.9, .1, 1.95)), B.box('beyaz', (-1.4 + k * 2.1, y + .6, G1 + 4.2), (.84, .14, 1.86)), [B.box('demir', (-1.4 + k * 2.1 + s * .43, y + .45, G1 + 4.2 + q * .95), (.04, .9, .04)) for s in (-1, 1) for q in (-1, 1)]) for k in range(3)]
    [vitrin(B, 7.0 + k * 2.6, G1 + 3.4, 0, y, 1.6, .7, .8, 'krem', 'kap', k) for k in range(2)]
    for k, (x, z, w) in enumerate(((-15, G1 - .04, 1.5), (-1, G0 + .04, 1.5))): pass
def merd(B):   # koridorun doğu ucunda üst kata çıkan merdiven evi (x 11.6 .. 20.2, güney oda sırası)
    a, b, z0, z9 = 11.6, 20.2, G1 + .35, G1 + 5.35; DV = boya('#cfc6ae', 'siva'); k0 = dict(x0=0, x1=0, y0=0, y1=0)
    oda(B, a, b, z0, z9, 0, 7.5, DV, 'tas', DV, {'n': [dict(x0=.5, x1=2.1, y0=0, y1=2.2), dict(x0=6.6, x1=8.2, y0=KH, y1=KH + 2.2)], 's': [dict(x0=3.2, x1=4.4, y0=5.2, y1=6.8)]}); B.push(cerceve((b, z9), (a, z9))[0]); icpen(B, dict(x0=3.2, x1=4.4, y0=5.2, y1=6.8), .35, 'ahsap', True); B.pop()
    M = tr(a + .4, 0, z9 - 1.9) @ ry(pi / 2); B.push(M); merdiven(B, 'kesme', -.0 - .1, 1.6 + .0, .2, 6.2, 0, KH); B.pop(); B.box('kesme', ((a + 6.6 + b) / 2, KH / 2, (z0 + z9) / 2), (b - a - 6.6, KH, z9 - z0)); korkuluk(B, [(a + 6.6, KH, z0 + .1), (a + 6.6, KH, z9 - 2.1)], .95)
    for (c, w, y, z) in ((a + 1.3, 1.6, 0, G1), (a + 7.4, 1.6, KH, G1)): B.push(tr(c, y, z)); B.face('tas', [(-w / 2, .004, 0), (w / 2, .004, 0), (w / 2, .004, .35), (-w / 2, .004, .35)], toward=V(0, 99, 0)); [B.face(DV, [(s * w / 2, 0, 0), (s * w / 2, 0, .35), (s * w / 2, 2.2, .35), (s * w / 2, 2.2, 0)], toward=V(0, 1, .2)) for s in (-1, 1)]; B.face(DV, [(-w / 2, 2.2, 0), (w / 2, 2.2, 0), (w / 2, 2.2, .35), (-w / 2, 2.2, .35)], toward=V(0, 0, .2)); B.pop()
LAMBA = [(x, KH * k + 3.0, (G0 + G1) / 2, 70, W_, .2) for k in (0, 1) for x in (-17, -10, -3, 4, 11, 17)] + [(-20.2 + i * 9.1 + 4.4, 3.0, G0 - 2.6, 85, W_, .25) for i in range(4)] + [(x, y, G1 + 2.6, e, W_, .25) for x, y, e in ((-16, 3, 80), (-7, 3, 80), (0, 3, 70), (7, 3, 80), (16, 6.8, 90), (-15, KH + 3, 85), (-5.6, KH + 3, 70), (1, KH + 3, 80), (8, KH + 3, 80), (13, 3, 40))] + [(-20.2 + i * 2.6 + 1.12, KH + 2.9, G0 - 1.5, 16, W_, .15) for i in range(15)]
def kucuk(B, x, z, yaw, w, d, h, n, ad=None, cati=1.9):   # tek katlı yan yapı
    B.push(yercer(x, z, yaw, 0)); B.push(tr(0, 0, 0))
    for a, b, l, m in (((-w / 2, d / 2), (w / 2, d / 2), w, n), ((w / 2, d / 2), (w / 2, -d / 2), d, 2), ((w / 2, -d / 2), (-w / 2, -d / 2), w, n), ((-w / 2, -d / 2), (-w / 2, d / 2), d, 2)):
        B.push(cerceve(a, b)[0]); O = dizi(.7, l - .7, m, .95, 1.2, 1.4); on = a[1] > 0 and b[1] > 0; k = [dict(x0=l / 2 - .7, x1=l / 2 + .7, y0=0, y1=2.3)] if on else []; O = [o for o in O if not on or abs((o['x0'] + o['x1']) / 2 - l / 2) > 1.6]; duvar(B, SV, l, -1, h, O + k, adim=5); [pencere(B, o) for o in O]; [kapi(B, o, d=.3) for o in k]; B.box('kesme', (l / 2, h - .12, .08), (l, .24, .2)); [B.box('kesme', (q, h / 2, .04), (.4, h, .1)) for q in (.2, l - .2)]; B.pop()
    kirma(B, -w / 2, w / 2, -d / 2, d / 2, h, cati, .5); ad and (B.box('levha', (0, 2.85, d / 2 + .08), (2.4, .46, .05)), B.face('yazi:' + ad, [(-1.15, 2.65, d / 2 + .12), (1.15, 2.65, d / 2 + .12), (1.15, 3.05, d / 2 + .12), (-1.15, 3.05, d / 2 + .12)], [(0, .28), (1, .28), (1, .72), (0, .72)], toward=V(0, 2, 99))); B.pop(); B.pop()
def hamam(B, x, z):
    B.push(tr(x, 0, z)); B.box(T, (0, 1.9, 0), (9, 3.8, 7)); [B.box('kesme', (0, 3.75, 0), (9.3, .2, 7.3))]; [(B.lathe('kursun', [(r + .1, 3.85), (r + .1, 4.3), (r, 4.35)] + [(r * cos(t), 4.35 + r * .75 * math.sin(t)) for t in np.linspace(0, pi / 2, 9)], (a, 0, b), 20), [B.lathe('cam', [(.12, 4.35 + r * .62), (.12, 4.42 + r * .66), (0, 4.5 + r * .68)], (a + cos(q) * r * .5, 0, b + math.sin(q) * r * .5), 8) for q in (0, 1.6, 3.1, 4.7)]) for a, b, r in ((-2.2, 0, 2.1), (2.3, -1.5, 1.4), (2.3, 1.7, 1.4))]; B.push(tr(0, 0, 3.5)); kapi(B, dict(x0=-.6, x1=.6, y0=0, y1=2.0), .02, .02); B.pop(); B.pop()
def model():
    A, D, I, U = Builder(), Builder(), Builder(), Builder(); r = random.Random(3)
    sur(A, (X0, Z1), (X1, Z1), O=[dict(x0=35.4, x1=38.6, y0=0, y1=3.4, b='sivri', k=14)] + [mz(q, 5.5) for q in (8, 22, 52, 66)]); sur(A, (X1, Z1), (X1, Z0)); sur(A, (X1, Z0), (X0, Z0)); sur(A, (X0, Z0), (X0, Z1))
    [kule(A, x, z, w, h) for x, z, w, h in ((X0, Z1, 9, 13), (X1, Z1, 9, 14.5), (X1, Z0, 9, 13), (X0 - 1, Z0 - 1, 8.5, 15.5), (-7.5, Z1 + 1.8, 6.4, 13.6), (7.5, Z1 + 1.8, 6.4, 13.6), (X1 + 1.6, -30, 7, 13), (X0 - 1.8, -46, 7, 13.4), (0, Z0 - 1.6, 7, 14))]
    B = A; B.push(tr(0, 0, Z1)); soveler(B, 'kesme', dict(x0=-1.6, x1=1.6, y0=0, y1=3.4, b='sivri', k=14), .4, .12, 0, alt=False); B.box('levha', (0, 6.4, .1), (6.2, 1.0, .1)); B.face('yazi:SİNOP TARİHÎ CEZAEVİ', [(-3, 6.0, .17), (3, 6.0, .17), (3, 6.8, .17), (-3, 6.8, .17)], [(0, .2), (1, .2), (1, .8), (0, .8)], toward=V(0, 6, 99)); [(B.push(tr(s * 1.6, 0, -2.6) @ ry(s * 1.35 if s < 0 else pi - 1.35)), B.box('demir', (.8, 1.6, 0), (1.55, 3.2, .08)), [B.box('demir', (.8, q, .06), (1.5, .1, .05)) for q in (.4, 1.6, 2.8)], B.pop()) for s in (-1, 1)]; B.pop()
    yatay(A, 'tas', [(-1.6, Z1 - 3.4), (1.6, Z1 - 3.4), (1.6, 40), (-1.6, 40)], .03); yatay(A, 'arnavut', [(-26, 11.6), (26, 11.6), (26, 40), (-26, 40)], .02)
    # sur üstüne çıkan taş merdiven (batı iç yüzü) ve üst geçit
    merdiven(A, 'kesme', X0 + KT_, X0 + KT_ + 1.6, -22, -38.4, 0, HS - 1.1); A.box('kesme', (X0 + KT_ + .8, (HS - 1.1) / 2, -39.2), (1.6, HS - 1.1, 1.6)); [B.box('demir', (X0 + KT_ + 1.55, 1.0 + (HS - 1.1) * (i + .5) / 20 - .1, -22 - 16.4 * (i + .5) / 20), (.05, 1.0, .05)) for i in range(20)]; B.tube('demir', [(X0 + KT_ + 1.55, 1.45, -22), (X0 + KT_ + 1.55, HS + .35, -38.4), (X0 + KT_ + 1.55, HS + .0, -39.9)], .035, 6)
    M, L = cerceve((X0 + KT_ - .15, Z1 - KT_), (X0 + KT_ - .15, -38.4)); [A.tube('demir', [(X0 + KT_ - .12, HS - 1.1 + q, za), (X0 + KT_ - .12, HS - 1.1 + q, zb)], .03, 5) for q in (.5, 1.0) for za, zb in ((Z1 - KT_, -38.4), (-40, Z0 + KT_))]; [A.box('demir', (X0 + KT_ - .12, HS - .6, q), (.05, 1.0, .05)) for q in np.arange(Z0 + KT_, Z1 - KT_, 2.4) if not -40 < q < -38.4]
    # avlu bölmesi, yan yapılar, hamam, volta avlusu
    M, L = cerceve((-34, -14), (34, -14)); A.push(M); O = [dict(x0=L / 2 - 1.1, x1=L / 2 + 1.1, y0=0, y1=2.2, b='kemer', k=12)]; duvar(A, T, L, -1, 4.6, O, adim=4); A.push(tr(L, 0, -.8) @ ry(pi)); duvar(A, T, L, -1, 4.6, O, adim=4); A.pop(); soge(A, 'kesme', O[0], .8, esik=False); soveler(A, 'kesme', O[0], .26, .08, alt=False); A.box(TY, (L / 2, 4.66, -.4), (L, .14, .95)); A.pop()
    kucuk(D, 22, -4, -pi / 2, 14, 8, 4.0, 4, 'ATÖLYELER'); kucuk(D, -21, -3.2, pi / 2, 12, 7.5, 3.8, 3, 'NÖBETÇİ'); kucuk(D, 24.5, -57, 0, 17, 9.5, 4.4, 5, 'ÇOCUK KOĞUŞU'); hamam(D, -25.5, -58.5); bina(D)
    yatay(D, 'tas', [(-1.6, B1 + 1), (1.6, B1 + 1), (1.6, Z1 - 3.4), (-1.6, Z1 - 3.4)], .03); [bank(D, x, z, yw, 0) for x, z, yw in ((-8, -11.6, 0), (9, -11.6, 0), (-12, -24.6, 0), (12, -24.6, 0), (0, -62, 0), (-10, 17, pi / 2))]; D.lathe('kesme', [(1.3, 0), (1.3, .7), (1.05, .72), (1.0, .2), (0, .15)], (-9, 0, -19), 12); D.lathe('su', [(1.0, .5), (0, .501)], (-9, 0, -19), 12); D.box('kesme', (-9, .9, -19), (.45, 1.8, .45)); levha(D, 4.6, 14.6, -.3, 0, 'TARİHÎ CEZAEVİ|MÜZESİ'); levha(D, -31.2, -20.4, 1.1, 0, 'SUR ÜSTÜ')
    for z in (14, 22, 30): [(D.tube('demir', [(s * 9, 0, z), (s * 9, 3.6, z)], .06, 8), D.lathe('isik-sari', [(0, 3.6), (.17, 3.7), (.2, 3.95), (0, 4.1)], (s * 9, 0, z), 10)) for s in (-1, 1)]
    ic(I); merd(I); oturt(I)
    k = 0; f = lambda q: (lambda x, z: None if (abs(x) < 50 and z < 42 and z > -80) or x < 44 and z < 46 or (x < -20 and z < 70) else (x, z))(q.uniform(-60, 420), q.uniform(-60, 420)); kent(U, 190, 9, f, zemin, (2, 6), .85); U.face('deniz', [(-3200, -7, -3200), (3200, -7, -3200), (3200, -7, -79), (-3200, -7, -79)], [(-160, -160), (160, -160), (160, 0), (-160, 0)], toward=V(0, 999, 0)); U.face('deniz', [(-3200, -7, -79), (-46, -7, -79), (-46, -7, 3200), (-3200, -7, 3200)], [(-160, 0), (0, 0), (0, 160), (-160, 160)], toward=V(0, 999, 0))
    return {'sur': A, 'bina': D, 'ic': I, 'uzak-kent': U}
def serp(r):
    L = [(11, -12, -20, 8.5, 1), (12, 13, -19, 8, 1), (11, -24, -48, 8, 1), (4, 8, -52, 9, 1), (12, -8, -55, 8, 1), (11, -15, 26, 9, 1), (4, 16, 24, 9, 1), (11, 16, 13.5, 7, 1), (14, -30, -30, 6, 1), (14, 31, -44, 6.5, 1)]
    for _ in range(320): x, z = r.uniform(44, 420), r.uniform(-60, 420); L.append((r.choice((4, 5, 11, 12, 10)), x, z, r.uniform(6, 11), r.uniform(.8, 1)))
    for _ in range(900):
        x, z = r.uniform(-36, 36), r.uniform(-66, 4)
        if (abs(x) < 23 and -44 < z < -25) or abs(x) < 2.4 or abs(z + 14) < 1.6 or (abs(x - 24.5) < 9.4 and abs(z + 57) < 5.6) or (abs(x - 22) < 5 and abs(z + 4) < 8) or (abs(x + 21) < 5 and abs(z + 3) < 7) or (abs(x + 25.5) < 5.4 and abs(z + 58.5) < 4.6): continue
        L.append((r.choice(('ot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.18, .4), r.uniform(.85, 1.05)))
    return L
DURAK = [('kale', 0, 0, 16), ('cezaevi', 0, 0, -21), ('kogus', -7.5, 0, G0 - 2.4), ('gorus', 9, 0, G1 + 1.2), ('hucre', -13.8, KH, G0 - 1.6), ('sabahattin', -5.4, KH, G1 + 2.6), ('muze', 8.2, KH, G1 + 2.2), ('alkatraz', X0 + 1.6, HS - 1.1, -36)]
