"""Divriği Ulu Camii ve Darüşşifası (1228-29). Kuzey = +z, batı = +x (güneye bakarken sağ). Cami tabanı y = 0.
Ölçüler: dış 64 × 32 m, cephe ~12 m, duvar 1,40 m, 16 sütun, 25 göz, tonoz ~9,5 m, mihrap kubbesi içten 18 m, külah tepesi 25 m (kaynaklar docs/yerler/divrigi.md).
Göz aralıkları, darüşşifa odaları ve batı kapılarının oymaları temsilîdir. Kuzey kapı gerçek taramadır (rmark, CC BY 4.0)."""
from yer_kit import *
KT = 'kumtasi'; gy.TILE.update({'img:d-dokuma': 1.0, 'img:d-kundekari': 1.2}); gy.MATS.update({'img:d-dokuma': ('#bfa97f', .95, 0), 'img:d-kundekari': ('#6d4527', .7, 0)}); Z1 = -1.4; ZM = -38.6; XI = 14.6
SX = [-14.6, -9.3, -3.9, 3.9, 9.3, 14.6]; SZ = [-1.4, -8.6, -15.8, -23.0, -30.2, -38.6]
TARAMA = ['kapi']
TARAMA_KUR = dict(kapi=dict(M=[[1, 0, 0, .35], [0, 1, 0, 6.98], [0, 0, 1, .73], [0, 0, 0, 1]], ucgen=110000, doku=4096, sil=lambda x, y, z, r, g, b: ((np.abs(x) < .95) & (y > .04) & (y < 2.95) & (z < -1.08)) | (z < -2.0) | ((np.abs(x + .3) > 7.15) & (y > .1)) | (y < -1.0) | ((y < -.3) & (z > 4.2))))
BAS = (-1.5, -.9, 26, 0); SINIR = [(-22, 34), (40, 34), (40, -72), (15.5, -72), (15.5, -70), (-22, -70)]
ISIK = {'dis': (2048, 40), 'cami': (3072, 40), 'sifa': (2048, 40)}
LAMBA = [(0, 6, -19.4, 714, (1, .94, .84), .8), (0, 6.5, -34, 408, (1, .94, .84), .5), (-11.8, 4.5, -27, 153, (1, .94, .84), .3), (11.8, 4.5, -27, 153, (1, .94, .84), .3), (11.8, 4.5, -7, 153, (1, .94, .84), .3), (-11.8, 4.5, -7, 153, (1, .94, .84), .3), (0, 6, -8, 204, (1, .94, .84), .3), (1, 6.5, -52, 646, (1, .94, .84), .8), (-10, 4.5, -52, 221, (1, .94, .84), .3), (12, 4, -52, 119, (1, .94, .84), .3), (1, 3.5, -44, 102, (1, .94, .84), .3), (1, 3.5, -60, 102, (1, .94, .84), .3)]
LAMBA += [(x, 3.2, z, 60, (1, .94, .84), .25) for x in (-10, 9.5) for z in (-43.8, -60.4)]
LAMBA += [(9.6, 3.6, -34.2, 110, (1, .94, .84), .3), (0, 3.2, -35.2, 60, (1, .94, .84), .25)]   # minber ve mihrap
def dis():
    B = Builder(); H = 11.6; T = -1.6
    def cep(a, b, O=(), xo=0):
        M, L = cerceve(a, b); B.push(M); duvar(B, KT, L, T, H, O); B.box(KT, (L / 2, T + .9, .1), (L, 1.0, .2)); B.box(KT, (L / 2, H - .25, .1), (L, .28, .24)); B.box(KT, (L / 2, H + .3, -.35), (L, .6, .7)); return M, L
    # kuzey: taramanın iki yanı
    cep((-16, 0), (16, 0), [dict(x0=8.55, x1=22.95, y0=-1.6, y1=14.5)]); B.pop(); B.box(KT, (-.3, 14.75, .6), (14.5, .5, 4.4)); B.box(KT, (-.3, 13, -1.6), (14, 3.4, .3)); [B.box(KT, (-.3 + s * 7.05, 6.5, .55), (.4, 16.2, 3.6)) for s in (-1, 1)]
    # batı (x = 16): cami kapısı ve darüşşifa kapısı
    pen = lambda q, y, w=.5, h=1.5: dict(x0=q - w / 2, x1=q + w / 2, y0=y, y1=y + h, b='sivri'); P = [pen(5, 6.5), pen(12, 6.5), pen(27, 6.5), pen(34.5, 6.5), pen(43.5, 6.2), pen(61, 6.2)]
    cep((16, 0), (16, -64), [dict(x0=18.55, x1=20.25, y0=0, y1=2.9), dict(x0=51.1, x1=52.9, y0=0, y1=2.9)] + P); [pencere(B, o, d=.5, sove=KT, kasa=None) for o in P]
    B.push(tr(19.4, 0, 1.5)); B.push(tr(0, 0, 0)); tackapi(B, KT, 9.6, 12.6, 1.6, 4.3, 2.9, kd=1.45, bordur=3, sira=8); B.pop()
    for s in (-1, 1):                                                                  # dokuma gibi örülü yan yüzler
        for a, w, h, u in ((2.97, .5, 10.9, 0), (3.75, .5, 11.6, .5)): B.face('img:d-dokuma', [(s * a - w / 2, .3, .035), (s * a + w / 2, .3, .035), (s * a + w / 2, h, .035), (s * a - w / 2, h, .035)], [(u, .3 / 4.16), (u + .5, .3 / 4.16), (u + .5, h / 4.16), (u, h / 4.16)], toward=V(0, 5, 99))
        rozet(B, KT, s * 3.3, 9.9, .02, .62, 8, .16); B.lathe(KT, [(.2, 0), (.2, .4), (.13, .5), (.13, 5.2), (.2, 5.4), (.26, 5.9), (.2, 6)], (s * 2.02, 0, .12), 10)
    B.pop()
    B.push(tr(52, 0, 1.9)); o, z = kademe(B, KT, 13.6, 14.6, 1.95, 9.2, 5.2, 5.6, 5, 1.55, boru=.13)
    for s in (-1, 1):
        for i, (yy, R) in enumerate(((2.4, .62), (4.6, .85), (7.1, .7), (9.4, .95), (11.8, .75))): rozet(B, KT, s * 5.7, yy, .03, R, 8 if i % 2 else 6, .2)
        for i in range(4): B.lathe(KT, [(.13, 0), (.13, 5.2), (.2, 5.5), (.25, 5.75)], (s * (4.75 - i * .4), 0, -.1 - i * .31 + .12), 8)
        rozet(B, KT, s * 1.7, 4.3, z + .03, .5, 10, .16)
    B.box(KT, (0, 3.55, z + .1), (3.2, .5, .3)); rozet(B, KT, 0, 7.9, z + .04, .8, 12, .2); B.box(KT, (0, 4.05, z + .16), (3.8, .22, .45)); w = dict(x0=-.8, x1=.8, y0=4.7, y1=6.3); B.push(tr(0, 0, z)); soveler(B, KT, w, .22, .12); B.face('koyu', [(-.8, 4.7, .02), (.8, 4.7, .02), (.8, 6.3, .02), (-.8, 6.3, .02)], toward=V(0, 5, 9)); B.lathe(KT, [(.12, 0), (.08, .2), (.08, 1.2), (.15, 1.6)], (0, 4.7, .06), 10); B.pop()
    k = dict(x0=-.9, x1=.9, y0=0, y1=2.9); duvar(B, KT, 5.4, 0, 3.3, [k], x0=-2.7, z=z + .03); soveler(B, KT, k, .2, .1, z + .03, alt=False); soge(B, KT, k, .5, z + .03, esik=False); B.box(KT, (0, 14.75, -.9), (14, .4, 2.3)); B.pop(); B.pop()
    # güney ve doğu
    cep((16, -64), (-16, -64)); B.pop(); O = [pen(q, 5.5) for q in (5, 14, 26, 38, 47, 58)]; cep((-16, -64), (-16, 0), O + [dict(x0=30, x1=31.4, y0=3.4, y1=6, b='sivri')]); [pencere(B, o, d=.5, sove=KT, kasa=None) for o in O]; k = dict(x0=30, x1=31.4, y0=3.4, y1=6, b='sivri'); pencere(B, k, d=.5, sove=KT, w=.25); B.push(tr(30.7, 2.6, .0)); kademe(B, KT, 4.2, 6.6, .4, 2.6, 1.8, 3.6, 2, .3, y0=0, boru=.08); B.pop(); B.pop()
    # çatı: düz dam, fenerlik, mihrap külahı, darüşşifa külahı, minare
    dam(B); B.lathe(KT, [(5.2, 0), (5.2, 6.2), (5.45, 6.3), (5.45, 6.7)], (0, 11.3, -34.4), 12); kulah(B, KT, 0, -34.4, 18, 5.2, 7, 12)
    for i in range(12): a = (i + .5) / 12 * 2 * pi; B.push(tr(sin(a) * 5.04, 14.6, -34.4 + cos(a) * 5.04) @ ry(a)); soveler(B, KT, dict(x0=-.45, x1=.45, y0=-1, y1=1, b='sivri'), .12, .1); B.face('koyu', [(-.45, -1, .02), (.45, -1, .02), (.45, 1, .02), (0, 1.5, .02), (-.45, 1, .02)], toward=V(0, 0, 9)); B.pop()
    B.lathe('kursun', [(4, 0), (4, 1.6), (3.6, 1.9), (1.3, 3.1), (1.3, 3.5)], (0, 11.3, -19.4), 8, (0, pi / 8, 0)); B.lathe('kursun', [(3.6, 0), (3.6, 1.3), (3.2, 1.6), (1.2, 2.6), (1.2, 3)], (1.2, 11.3, -52), 8, (0, pi / 8, 0)); B.lathe(KT, [(3.4, 0), (3.4, 2.4)], (-10.5, 11.3, -44), 8); kulah(B, KT, -10.5, -44, 13.7, 3.4, 4.6, 8)
    B.lathe(KT, [(2.5, -1.6), (2.5, 12.2), (2.1, 13.6), (1.75, 13.8), (1.75, 26), (2.0, 26.2), (2.3, 26.8), (2.75, 27.4), (2.75, 28.4), (2.62, 28.4), (2.62, 27.5), (1.4, 27.5), (1.4, 31.4), (1.6, 31.6)], (16.2, 0, .2), 20); kulah(B, 'kursun', 16.2, .2, 31.6, 1.5, 5, 20, .15)
    # sahanlıklar ve taş avlu
    for z, w in ((-19.4, 6), (-52, 9)): B.box('doseme', (18.4, -.55, z), (4.6, 1.1, w)); [B.box('doseme', (20.7 + .34 * (i + .5), (-.18 * (i + 1) - 1.2) / 2, z), (.36, 1.2 - .18 * (i + 1), w)) for i in range(4)]
    B.box('doseme', (-.3, -.62, 3.4), (12, 1.2, 4)); [B.box('doseme', (-.3, (-.2 * (i + 1) - 1.3) / 2, 5.4 + .36 * (i + .5)), (12, 1.3 - .2 * (i + 1), .37)) for i in range(4)]; B.box('doseme', (-.3, -.35, 1.6), (13.8, .62, 2.6))
    yatay(B, 'doseme', [(-21, 0), (40, 0), (40, 33), (-21, 33)], -.88); yatay(B, 'doseme', [(16, -71), (39, -71), (39, 0), (16, 0)], -.88)
    M, L = cerceve((-21, 33), (-21, -70)); [B.box('moloz', (-21.4, y, z), (.8, h, l)) for y, h, z, l in ((.4, 3.6, -18, 103),)]; B.box('moloz', (39.6, -.5, -19), (.6, 1.6, 104)); B.box('moloz', (9.5, -.5, 33.4), (61, 1.6, .6)); [bank(B, x, z, a, -.88) for x, z, a in ((30, -10, pi / 2), (30, -32, pi / 2), (30, -50, pi / 2), (-12, 14, 0), (12, 14, 0))]; levha(B, 6.5, 20, .3, -.88, 'Divriği Ulu Camii|ve Darüşşifası · 1228'); levha(B, 25, -44, pi / 2 - .3, -.88, 'Darüşşifa')
    return B
def cami():
    B = Builder(); oda(B, -XI, XI, ZM, Z1, 0, 9.85, KT, 'doseme', None, {'n': [dict(x0=XI - .95, x1=XI + .95, y0=0, y1=3.0, b='kemer')], 's': [dict(x0=XI - .95, x1=XI + .95, y0=0, y1=2.95)], 'e': [dict(x0=18.05 - 0, x1=19.75, y0=0, y1=2.9)] , 'w': [dict(x0=6.6, x1=8, y0=3.4, y1=5.6, b='sivri')]})
    # duvar kalınlığı içindeki geçitler ve kanatlar
    for M, w, h, d in ((tr(0, 0, Z1), 1.9, 2.95, 1.9), (tr(XI, 0, -19.45) @ ry(-pi / 2), 1.7, 2.9, 1.5)):
        B.push(M @ ry(pi)); k = dict(x0=-w / 2, x1=w / 2, y0=0, y1=h); soge(B, KT, k, d, 0); soveler(B, KT, k, .28, .1, 0, alt=False); B.pop()
    B.push(tr(0, 0, Z1 - .02)); [(B.push(tr(s * .93, 0, -.02) @ ry(s * -.12)), B.box('eski-ahsap', (0, 1.45, -.45), (.08, 2.9, .92)), B.pop()) for s in (-1, 1)]; B.pop()
    yatay(B, 'doseme', [(-.95, Z1), (.95, Z1), (.95, .5), (-.95, .5)], 0); yatay(B, 'doseme', [(XI, -20.3), (XI + 1.55, -20.3), (XI + 1.55, -18.6), (XI, -18.6)], 0)   # geçitlerin döşemesi
    # sütunlar, kemerler, tonozlar
    for i, x in enumerate(SX[1:-1]):
        for j, z in enumerate(SZ[1:-1]): kalin = i in (1, 2) and j in (0, 1, 2, 3) and x > 0; r = .62 if kalin else .48; sutun(B, KT, x, z, 0, 4.9, r, 'mukarnas' if (i + j) % 2 else 'korint', seg=8 if (i + j) % 3 else 12); [B.lathe(KT, [(r * 1.08, y), (r * 1.2, y + .05), (r * 1.08, y + .1)], (x, 0, z), 12) for y in (.7, 3.35)]
    for j, z in enumerate(SZ[1:-1]):
        for a, b in zip(SX, SX[1:]): kemer(B, KT, a, b, 4.9, 4.9, .8, z, et=1.6 if b - a > 6 else 2.6, ayak=False)
    for x in SX[1:-1]:
        for a, b in zip(SZ[1:], SZ): B.push(tr(x, 0, 0) @ ry(pi / 2)); kemer(B, KT, -b, -a, 4.9, 4.9, .8, 0, et=1.4 if b - a > 8 else 2.0, ayak=False); B.pop()
    for i, (a, b) in enumerate(zip(SX, SX[1:])):
        for j, (c, d) in enumerate(zip(SZ[1:], SZ)):
            if (i, j) in ((2, 4), (2, 2)): continue
            capraz(B, KT, a, b, c, d, 6.6, 10, KT, desen=(i * 2 + j) % 4)
    for x in (-XI + .1, XI - .1):
        for z in SZ[1:-1]: B.box(KT, (x, 2.45, z), (.5, 4.9, .9)); B.box(KT, (x, 4.75, z), (.75, .35, 1.15))
    for p in ((-XI, -3.9, ZM, Z1, 9.8), (3.9, XI, ZM, Z1, 9.8), (-3.9, 3.9, -30.2, -23.0, 10.9), (-3.9, 3.9, -15.8, Z1, 10.9)): B.face(KT, [(p[0], p[4], p[2]), (p[1], p[4], p[2]), (p[1], p[4], p[3]), (p[0], p[4], p[3])], [(p[0], p[2]), (p[1], p[2]), (p[1], p[3]), (p[0], p[3])], toward=V(0, -99, 0))   # tonoz sırtlarını kapatan örtü
    # mihrap önü kubbesi: on iki dilimli, içten 18 m
    cz = -34.4
    for a, b in (((-3.9, -30.2), (3.9, -30.2)), ((3.9, ZM), (-3.9, ZM)), ((-3.9, ZM), (-3.9, -30.2)), ((3.9, -30.2), (3.9, ZM))): M, L = cerceve(a, b); B.push(M); duvar(B, KT, L, 9.4 if a[1] == b[1] else 9.65, 12.8, arka=True); B.pop()
    pandantif(B, KT, 0, cz, 8.9, 3.9); B.lathe(KT, [(3.9, 0), (3.9, .5)], (0, 12.8, cz), 36, inward=True); B.lathe(KT, [(4.05, 0), (3.72, .12), (3.72, .3), (4.05, .42)], (0, 12.75, cz), 36, inward=True); B.lathe(KT, [(3.9 * cos(t), 4.6 * sin(t)) for t in [i / 10 * pi / 2 for i in range(11)]], (0, 13.3, cz), 24, inward=True)
    for i in range(12): a = i / 12 * 2 * pi; B.tube(KT, [(3.86 * cos(t) * cos(a), 13.3 + 4.55 * sin(t), cz + 3.86 * cos(t) * sin(a)) for t in [q / 9 * pi / 2 * .97 for q in range(10)]], .13, 6)
    for i in range(12): a = (i + .5) / 12 * 2 * pi; B.push(tr(sin(a) * 3.62, 14.3, cz + cos(a) * 3.62) @ ry(a + pi)); [B.face('isik-beyaz', [(.0, .3 * 1.0, 0), (.09, .09, 0), (.3, 0, 0), (.09, -.09, 0), (0, -.3, 0), (-.09, -.09, 0), (-.3, 0, 0), (-.09, .09, 0)], toward=V(0, 0, 9))]; B.pop()
    B.lathe(KT, [(0, -.5), (.35, -.3), (.6, 0)], (0, 17.7, cz), 16)
    [silme_(B, *q) for q in ((0, cz, 13.27, 3.72, 5.1), (0, -19.4, 11.6, 3.24, 4.6), (1.3, -52, 10.34, 2.66, 3.7))]
    # aydınlık (fenerlik) gözü
    cz = -19.4; pandantif(B, KT, 0, cz, 8.0, 3.6); [B.face(KT, [(s * 3.55, 11.55, cz - 3.7), (s * 3.55, 11.55, cz + 3.7), (s * 4, 11.5, cz + 3.7), (s * 4, 11.5, cz - 3.7)], toward=V(0, 0, cz)) for s in (-1, 1)]; [(B.push(cerceve(a, b)[0]), duvar(B, KT, 7.8 if a[1] == b[1] else 7.2, 9.0, 11.7, arka=True), B.pop()) for a, b in (((-3.9, -15.8), (3.9, -15.8)), ((3.9, -23), (-3.9, -23)), ((-3.9, -23), (-3.9, -15.8)), ((3.9, -15.8), (3.9, -23)))]
    B.lathe(KT, [(3.6, 0), (3.6, 1.2), (1.3, 2.6), (1.3, 3.1)], (0, 11.6, cz), 8, (0, pi / 8, 0), inward=True); B.lathe('isik-beyaz', [(1.3, 0), (0, .02)], (0, 14.6, cz), 8, (0, pi / 8, 0), inward=True)
    B.lathe('doseme', [(1.9, 0), (1.9, .16), (1.6, .16), (1.6, .02), (0, .02)], (0, 0, cz), 8, (0, pi / 8, 0))
    # mihrap: dev palmetler, iç içe nişler
    B.push(tr(0, 0, ZM + .7)); o, z = kademe(B, KT, 7.0, 9.4, .7, 4.6, 2.2, 3.3, 4, 1.2, boru=.12); apsis(B, KT, 0, .95, 3.0, z=-.7, seg=18); yatay(B, 'doseme', [(.95, -.5), (-.95, -.5)] + [(-.95 * cos(q), -.7 - .95 * sin(q)) for q in np.linspace(0, pi, 14)], .004)
    for s in (-1, 1):
        for y in (1.4, 3.4, 5.6, 7.7):
            for q in range(5): a = -1.1 + q * .55; B.push(tr(s * 2.95 + sin(a) * .42, y + cos(a) * .5 - .15, .1) @ rz(-a)); B.lathe(KT, [(0, -.4), (.13, -.15), (.16, .1), (0, .42)], (0, 0, 0), 8); B.pop()
            B.lathe(KT, [(0, -.55), (.17, -.35), (.12, .1)], (s * 2.95, y - .1, .1), 8)
    rozet(B, KT, 0, 8.3, .02, .55, 12, .2); B.pop()
    # abanoz minber
    B.push(tr(5.6, 0, ZM + .15)); W = 'ahsap'; n = 11
    for i in range(n): B.box(W, (0, .26 * (i + .5), 3.9 - .27 * i - .14), (1.0, .26 * (i + 1) * 0 + .26, .29))
    for s in (-1, 1):
        B.face('img:d-kundekari', [(s * .52, 0, .1), (s * .52, 0, 4.0), (s * .52, 2.86, .95), (s * .52, 2.86, .1)], [(.1 / 1.2, 0), (4.0 / 1.2, 0), (.95 / 1.2, 2.86 / 1.2), (.1 / 1.2, 2.86 / 1.2)], toward=V(s * 99, 1, 2)); B.tube(W, [(s * .53, .04, .1), (s * .53, .04, 4.0), (s * .53, 2.86, .95), (s * .53, 2.86, .1)], .05, 6); B.tube(W, [(s * .52, 1.0, 4.0), (s * .52, 3.85, .95), (s * .52, 3.85, .1)], .05, 6)
        for i in range(12): zz = 3.8 - i * .27; y0 = (4 - zz) * .94; B.box(W, (s * .52, y0 + .5, zz), (.04, .95, .04))
        B.box(W, (s * .5, 4.6, .5), (.08, 3.4, .08)); B.box(W, (s * .5, 1.35, 4.05), (.12, 2.7, .12))
    B.box(W, (0, 2.75, 4.05), (1.2, .25, .16)); B.box(W, (0, 2.8, .5), (1.05, .1, .9)); kulah(B, W, 0, .5, 6.3, .55, 1.4, 8, .1); B.pop()
    # şah mahfili (güneydoğu köşesi)
    B.box('ahsap', (-12, 2.9, -34.6), (5.1, .18, 7.8)); [B.box('ahsap', (x, 1.45, z), (.18, 2.9, .18)) for x in (-9.6, -14.3) for z in (-30.9, -34.6, -38.3)]; [B.box('ahsap', (-9.5, 3.25 + .35 * q, -34.6), (.07, .07, 7.8)) for q in (0, 1, 2)]; [B.box('ahsap', (-9.5, 3.4, -30.8 - i * .4), (.05, .9, .05)) for i in range(20)]; merdiven(B, 'ahsap', -14.5, -13.4, -25.9, -30.75, 0, 2.99); yatay(B, 'hali', [(-14.4, -38.4), (-9.7, -38.4), (-9.7, -30.9), (-14.4, -30.9)], 3.0)
    # halılar ve kandiller
    for a, b in zip(SX, SX[1:]):
        for c, d in zip(SZ[1:], SZ):
            if (a, d) in ((-3.9, -1.4), (-3.9, -15.8)): continue
            yatay(B, 'hali', [(a + .75, c + .75 + (1.6 if c < -38 else 0)), (b - .75, c + .75 + (1.6 if c < -38 else 0)), (b - .75, d - .75), (a + .75, d - .75)], .03)
    for x in (-11.95, 11.95, -6.6, 6.6): [kandil(B, x, z) for z in (-12.2, -26.6)]
    return B
def kandil(B, x, z, y=4.3, ust_=9.2): B.tube('demir', [(x, ust_, z), (x, y + .5, z)], .015, 4); B.lathe('pirinc', [(.75, .5), (.8, .54), (.75, .58)], (x, y, z), 20); [B.lathe('isik-sari', [(0, 0), (.06, .05), (.07, .16), (0, .22)], (x + cos(a) * .77, y + .56, z + sin(a) * .77), 8) for a in [i / 8 * 2 * pi for i in range(8)]]
def silme_(B, x, z, y, r0, r1, n=48):   # kubbe eteğindeki taş silme: çember ile sekizgen kasnak arasını kapatır
    P = lambda r, i, h=0: (x + r * cos(i / n * 2 * pi), y + h, z + r * sin(i / n * 2 * pi))
    for i in range(n): B.face(KT, [P(r0, i), P(r0, i + 1), P(r1, i + 1), P(r1, i)], toward=V(x, -999, z)); B.face(KT, [P(r0, i), P(r0, i + 1), P(r0, i + 1, .2), P(r0, i, .2)], toward=V(x, y, z)); B.face(KT, [P(r0, i, .2), P(r0, i + 1, .2), P(r1, i + 1, .2), P(r1, i, .2)], toward=V(x, 999, z))
def dam(B, y=11.35):   # düz dam; fenerlik ve kubbelerin altı açık kalır
    K_ = [(1.2, -52, 3.4), (0, -34.4, 4.95), (0, -19.4, 4.3)]; z = -64
    for x, c, r in K_:
        a = r + .05; catiduz(B, 'kursun', -16, 16, z, c - a, y); catiduz(B, 'kursun', -16, x - a, c - a, c + a, y); catiduz(B, 'kursun', x + a, 16, c - a, c + a, y); z = c + a; n = 24
        for i in range(n): P = [(x + r * cos(q), c + r * sin(q)) for q in (i / n * 2 * pi, (i + 1) / n * 2 * pi)]; k = lambda p: (lambda u, v: (x + u * a / max(abs(u), abs(v)), c + v * a / max(abs(u), abs(v))))(p[0] - x, p[1] - c); yatay(B, 'kursun', [P[0], P[1], k(P[1]), k(P[0])], y)
    catiduz(B, 'kursun', -16, 16, z, -.2, y)
def sifa():
    B = Builder(); Z0, Z9 = -62.6, -41.4; ZK, ZG = -46.6, -57.4; XA, XB = -5.6, 8.2; H = 8.6; ok = lambda c, w=1.3, h=2.2: dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=h, b='sivri')
    # örtülü avlu
    genis = lambda c, w, h: dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=h, b='sivri')
    for a, b, O in (((XA, ZG), (XB, ZG), [genis(6.9, 4.6, 3.4), ok(2, 1.1), ok(11.9, 1.1)]), ((XB, ZK), (XA, ZK), [genis(6.9, 4.6, 3.4), ok(2, 1.1), ok(11.9, 1.1)]), ((XB, ZG), (XB, ZK), [genis(5.4, 4.2, 3.6)]), ((XA, ZK), (XA, ZG), [genis(5.4, 7.6, 3.6)])):
        M, L = cerceve(a, b); B.push(M); duvar(B, KT, L, 0, 9.4, O); [soge(B, KT, o, .8, esik=False) for o in O]; B.pop()
    yatay(B, 'doseme', [(-XI, Z0), (XI + 1.5, Z0), (XI + 1.5, Z9), (-XI, Z9)], 0)
    xs, zs = [XA, -1.6, 4.2, XB], [ZG, -55.0, -49.0, ZK]
    for x in xs[1:3]:
        for z in zs[1:3]: sutun(B, KT, x, z, 0, 5.0, .46, 'korint' if (x > 0) == (z < -52) else 'mukarnas', seg=8 if x > 0 else 16)
        for a, b in zip(zs, zs[1:]): B.push(tr(x, 0, 0) @ ry(pi / 2)); kemer(B, KT, -b, -a, 5.0, 5.0, .7, 0, et=2.4 if b - a < 4 else 1.4, ayak=False); B.pop()
    for z in zs[1:3]: [kemer(B, KT, a, b, 5.0, 5.0, .7, z, et=1.6, ayak=False) for a, b in zip(xs, xs[1:])]
    for i, (a, b) in enumerate(zip(xs, xs[1:])):
        for j, (c, d) in enumerate(zip(zs, zs[1:])):
            if (i, j) == (1, 1): continue
            capraz(B, KT, a, b, c, d, 6.6, 8, KT, desen=(i + j) % 4)
    pandantif(B, KT, 1.3, -52, 7.4, 2.95); B.lathe(KT, [(2.95, 0), (2.95, 1.2), (1.1, 2.4), (1.1, 3)], (1.3, 10.35, -52), 8, (0, pi / 8, 0), inward=True); B.lathe('isik-beyaz', [(1.1, 0), (0, .02)], (1.3, 13.3, -52), 8, (0, pi / 8, 0), inward=True)
    for p in ((-XI, -1.6, Z0, Z9), (4.2, XI, Z0, Z9), (-1.6, 4.2, Z0, -55.0), (-1.6, 4.2, -49.0, Z9)): B.face(KT, [(p[0], 9.38, p[2]), (p[1], 9.38, p[2]), (p[1], 9.38, p[3]), (p[0], 9.38, p[3])], [(p[0], p[2]), (p[1], p[2]), (p[1], p[3]), (p[0], p[3])], toward=V(0, -99, 0))
    # sekizgen havuz ve helezon gider
    B.lathe('kesme', [(2.0, 0), (2.0, .34), (1.62, .34), (1.62, .06), (0, .06)], (1.3, 0, -52), 8, (0, pi / 8, 0)); B.lathe('su', [(1.62, 0), (0, .001)], (1.3, .22, -52), 8, (0, pi / 8, 0)); n = 60; [B.box('kesme', (4.05 + .55 * (1 - i / n) * cos(i / n * 5 * pi), .02, -52 + .55 * (1 - i / n) * sin(i / n * 5 * pi)), (.07, .06, .07)) for i in range(n)]
    # baş eyvan, giriş holü, yan eyvanlar, köşe odaları; duvarlar tonoz alınlarını da kapatacak kadar yüksek
    oda(B, -XI, XA - .8, -56.0, -48.0, 0, 9.3, KT, None, None, {'e': [dict(x0=.2, x1=7.8, y0=0, y1=9)], 'w': [dict(x0=3.4, x1=4.6, y0=2.4, y1=4.2, b='sivri')]}); capraz(B, KT, -XI, -10.4, -56, -48, 5.2, 10, KT, desen=1); capraz(B, KT, -10.4, XA - .8, -56, -48, 5.2, 10, KT, desen=3); B.box(KT, (-10.6, .16, -52), (7.9, .32, 8)); yatay(B, 'hali', [(-14.2, -55.4), (-7.2, -55.4), (-7.2, -48.6), (-14.2, -48.6)], .34)
    o = dict(x0=-4, x1=4, y0=0, y1=0, b='sivri'); r = (-10.4 - XA + .8) / -2; f = lambda q: 5.2 + ust(o, q) * r / 4; Q = [-4 + .5 * i for i in range(17)]
    [B.face(KT, [(XA - .79, f(a), -52 + a), (XA - .79, f(b), -52 + b), (XA - .79, 9.3, -52 + b), (XA - .79, 9.3, -52 + a)], [(a, f(a)), (b, f(b)), (b, 9.3), (a, 9.3)], toward=V(99, 6, -52)) for a, b in zip(Q, Q[1:])]   # baş eyvan tonozu ile avlu kemeri arasındaki alın
    B.push(tr(-XI, 0, -52) @ ry(pi / 2)); o = dict(x0=-.6, x1=.6, y0=2.4, y1=4.2, b='sivri'); soveler(B, KT, o, .2, .1); soge(B, KT, o, .6); B.face('isik-beyaz', [(-.6, 2.4, -.6), (.6, 2.4, -.6), (.6, 4.2, -.6), (0, 4.95, -.6), (-.6, 4.2, -.6)], toward=V(0, 3, 9)); B.pop()
    oda(B, XB + .8, XI, -55.2, -48.8, 0, 9.3, KT, None, None, {'w': [dict(x0=1.1, x1=5.3, y0=0, y1=9)], 'e': [dict(x0=2.3, x1=4.1, y0=0, y1=2.9)]}); capraz(B, KT, XB + .8, XI, -55.2, -48.8, 4.6, 10, KT, desen=2); B.push(tr(XI, 0, -52) @ ry(-pi / 2) @ ry(pi)); soge(B, KT, dict(x0=-.9, x1=.9, y0=0, y1=2.9), 1.5, 0, esik=False); B.pop(); [(B.push(tr(XI + .1, 0, -52 + s * .88) @ ry(s * .1)), B.box('eski-ahsap', (.5, 1.45, 0), (.9, 2.9, .08)), B.pop()) for s in (-1, 1)]
    for z0, z1, s in ((Z9 - 4.4, Z9, 1), (Z0, Z0 + 4.4, -1)):
        yon = 'n' if s > 0 else 's'; f = lambda a, b, O: oda(B, a, b, z0, z1, 0, 8.6, KT, None, None, {yon: O}); ter = lambda c, a, b: (c - a) if s > 0 else (b - c)
        q = ter(1.3, -2.2, 4.8); f(-2.2, 4.8, [genis(q, 4.6, 3.4)]); capraz(B, KT, -2.2, 4.8, z0, z1, 4.2, 10, KT, desen=1); B.box(KT, (1.3, .14, (z0 + z1) / 2 + s * .2), (6.9, .28, 4))
        for a, b, c in ((-XI, -2.9, -3.6), (5.5, XI, 6.3)): q = ter(c, a, b); f(a, b, [ok(q, 1.1)]); capraz(B, KT, a, (a + b) / 2, z0, z1, 4.2, 8, KT, desen=0); capraz(B, KT, (a + b) / 2, b, z0, z1, 4.2, 8, KT, desen=2)
    # türbe odası: sandukalar; hasta odası sedirleri
    for i in range(5): B.push(tr(-13.6 + i * 1.75, 0, -43.2)); B.box('cini', (0, .3, 0), (.95, .6, 2.3)); B.box('cini', (0, .72, 0), (.6, .26, 2.0)); B.pop()
    for x in (-13.6, -10.6, -7.4, 8.4, 11.2, 13.6): B.box('ahsap', (x, .28, -61.6), (1.0, .14, 1.9)); B.box('bez', (x, .4, -61.6), (.92, .12, 1.8)); B.box('bez', (x, .5, -62.3), (.6, .12, .35)); kup(B, x + .75, -62.2, 0, .55, .2)
    for x, z in ((9, -43), (11.4, -42.2), (13.4, -43)): B.box('ahsap', (x, 1.2, z - .3 + .9), (1.6, 2.2, .35)); [B.box('ahsap', (x, .5 + q * .55, z + .4), (1.6, .04, .3)) for q in range(4)]; [kup(B, x - .6 + q * .24, z + .42, .52 + .55 * (q % 4), .3, .09, ['tugla', 'cini', 'bakir'][q % 3]) for q in range(6)]
    [kandil(B, x, z, 3.6, 7.6) for x, z in ((-10.6, -52), (11.6, -52))]; return B
def yok():
    B = Builder(); B.box('koyu', (0, .6, -19.4), (3.6, 1.2, 3.6)); return B
def model():
    U = Builder(); r = random.Random(4)
    for i in range(64):
        a = r.uniform(-.2, 2.5); d = r.uniform(60, 210); x, z = 16 + d * cos(a - .55), -20 + d * sin(a - .55)
        if x < 50 and -90 < z < 48: continue
        evuzak(U, x, z, r.choice((0, pi / 2, pi, -pi / 2)) + r.uniform(-.2, .2), r.uniform(8, 12), r.uniform(7, 10), r.choice((2, 2, 3)), y=float(zemin(np.array(x), np.array(z))) - .1, ustm=r.choice(('siva', 'siva', 'kerpic', 'krem')), tohum=i)
    K = Builder()                                                                       # Divriği Kalesi, doğudaki sarp tepede
    P = [(-150, 30), (-140, -20), (-158, -62), (-196, -78), (-232, -40), (-226, 14), (-188, 44)]
    for a, b in zip(P, P[1:] + P[:1]):
        M, L = cerceve(b, a); B = K; B.push(M); g = lambda t: float(zemin(np.array(b[0] + (a[0] - b[0]) * t / L), np.array(b[1] + (a[1] - b[1]) * t / L))); duvar(B, 'kesme', L, lambda x: g(x) - 4, lambda x: g(x) + 7 + 1.5 * sin(x * .9), adim=3); duvar(B, 'kesme', L, lambda x: g(x) - 4, lambda x: g(x) + 7 + 1.5 * sin(x * .9), z=-2, arka=True, adim=3); B.pop(); y = float(zemin(np.array(a[0]), np.array(a[1]))); K.lathe('kesme', [(5, -5), (4.4, 10), (4.8, 10.2), (4.8, 11), (0, 11)], (a[0], y, a[1]), 14)
    return {'dis': dis(), 'cami': cami(), 'sifa': sifa(), 'yok': yok(), 'uzak-kasaba': U, 'uzak-kale': K}
def zemin(x, z):
    s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); d = np.maximum(np.maximum(-21.8 - x, x - 40), np.maximum(-71.5 - z, z - 34)); d = np.maximum(d, 0); gur = np.sin(x * .021 + 1.3) * np.cos(z * .017 + .4) * 6 + np.sin(x * .063 + z * .05) * 1.6 + np.sin(x * .19) * np.sin(z * .23) * .35
    e = s((-x - 24) / 120) * 58 + s((-x - 260) / 300) * 40; w = -s((x - 55) / 160) * 26; n = -s((z - 40) / 150) * 14 + s((-z - 80) / 220) * 22; k = np.exp(-(((x + 190) / 62) ** 2 + ((z + 16) / 78) ** 2) ** 1.6) * 34
    return -1.05 + 3.2 * s((-21.4 - x) / 3) + s(d / 40) * (gur + e + w + n + k)
def renk(x, z, y, ny):
    n = .5 + .25 * np.sin(x * .11 + np.sin(z * .07) * 2) + .25 * np.sin(z * .13 + x * .03); k = np.clip((.93 - ny) / .14, 0, 1); g = lin_(('#958c62', '#737a4c', '#9a8468')); a = [g[0][i] * n + g[1][i] * (1 - n) for i in range(3)]; return tuple(a[i] * (1 - k) + g[2][i] * k for i in range(3))
def lin_(L): return [[(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)] for h in L]
def araziKes(x, z): return (x > -15.5) & (x < 15.5) & (z > -63.5) & (z < -.5)
ARAZI = dict(cx=5, cz=-20, yari=75, R=1100, n=210)
def serp(r):
    L = []; dis_ = lambda x, z: not (-23 < x < 41 and -73 < z < 36)
    for _ in range(900):
        x, z = 5 + r.gauss(0, 1) * 130, -20 + r.gauss(0, 1) * 130
        if dis_(x, z) and (x > 40 or r.random() < .25): t = r.choice((8, 9, 9, 11, 11, 12, 13)); L.append((t, x, z, {8: 13, 9: 12, 13: 8}.get(t, 7) * r.uniform(.7, 1.25), r.uniform(.8, 1.1)))
    for _ in range(420):
        x, z = 5 + r.uniform(-1, 1) * 170, -20 + r.uniform(-1, 1) * 170
        if dis_(x, z): L.append((15, x, z, r.uniform(1, 2.2), r.uniform(.8, 1.1)))
    for _ in range(3800):
        x, z = 5 + r.uniform(-1, 1) * 70, -20 + r.uniform(-1, 1) * 78
        if dis_(x, z): L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.3, .75), r.uniform(.8, 1.15)))
    return L
GUNES = ((.62, .62, .52), 3.0, (1, .93, .82)); GECIR = {'su'}; TAVAN = 400
TARAMA_RENK = dict(kapi=('#c9b18a', .8, 1.25))
DURAK = [('kuzey', -.3, 0, 5.5), ('icgir', 0, 0, -5), ('fener', 3, 0, -19.4), ('mihrap', 0, 0, -34.5), ('mahfil', -9, 0, -27), ('bati', 22, -.9, -19.4), ('sifa', 23, -.9, -52), ('havuz', 4.2, 0, -52), ('eyvan', -9, .3, -52), ('turbe', -9, 0, -44)]
