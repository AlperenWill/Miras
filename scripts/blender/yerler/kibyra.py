"""Kibyra (Burdur, Gölhisar): anıtsal kapıdan girilen stadyum, idare bazilikası, yeniden dikilen bezemeli kapı, sütunlu agora caddesi, üç teras, yuvarlak çeşme, tiyatro, Medusa döşemeli odeon ve geç hamam.
Kaynak: docs/YENILEME-AKDENIZ.md. Stadyumun pisti gerçekte yaklaşık 200 m'dir, burada 78 m'lik bölümü yapıldı; yapıların arası kısaltıldı. Hangi sıranın yıkık olduğu, dükkân duvarları ve teras basamaklarının sayısı temsilîdir. Kuzey = -z."""
from akd_kit import *
YASAK = {'koyu', 'su'}; TS = boya('#cbc6bb', 'kesme'); TK = boya('#b1aba0', 'kesme'); OT = boya('#d6cfc0', 'kirectasi'); M1 = boya('#dcd6ca', 'mermer'); MO = boya('#bfb5a3', 'moloz'); PM = boya('#c7a99c', 'mermer')
Y1, Y2, Y3 = 10.2, 13.0, 15.6; SX, SR = 40, 12; T = Tiyatro(-130, -34, pi / 2, Y3, 9.0, [11, 11, 9], RS=.70, HS=.40, PO=1.1, asa=.1, diaz=1.9, dh=1.0, on=1.1); O_ = Tiyatro(-126, 38, pi / 2, Y3 - .9, 5.2, [16, 15], RS=.62, HS=.38, PO=.5, asa=.1, diaz=1.6, dh=.7, on=.7); SV = 8.4
BAS = (40, 0, -98, pi); SINIR = [(24, -106), (56, -106), (58, -60), (58, 30), (30, 34), (4, 40), (-60, 48), (-90, 74), (-162, 74), (-180, 20), (-180, -80), (-120, -84), (-60, -60), (0, -100)]
YOL = [([(40, -106), (40, -60), (40, 10)], 6), ([(36, -92), (14, -88), (0, -62), (-6, -30), (-4, -8)], 3.6), ([(4, -5), (-38, -5), (-50, -5)], 5), ([(-51, -46), (-51, 38)], 4), ([(-84, -5), (-98, -6), (-106, -32), (-112, -34)], 3.6), ([(-90, 2), (-98, 20), (-106, 37)], 3.4), ([(-6, -8), (-8, 8), (-30, 12), (-32, 22)], 2.6)]; EG, yk_ = yolag(YOL)
ISIK = {'stadyum': (4096, 28), 'agora': (4096, 28), 'tiyatro': (3072, 26), 'odeon': (4096, 30)}; GUNES = ((.55, .62, .42), 3.1, (1, .95, .85)); LAMBA = []; TAVAN = 300
def tepe_(x, z):
    h = np.interp(x, [-400, -230, -168, -120, -81.4, -80.6, -63.0, -62.4, 8, 13, 24, 58, 62, 150, 420], [-30, 10, 27, Y3 + 1, Y3, Y2, Y2, Y1, Y1, Y1, 0, 0, -.2, -30, -46]); k = yumusak((np.maximum(-z - 74, z - 66) - 0) / 130); return h * (1 - k) + np.minimum(h, -30 + 0 * h) * k
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); g = .5 * fgur(x * .05, z * .05, 0, 1) + .16 * fgur(x * .2, z * .2, 0, 2); h = tepe_(x, z)
    q, s = yakinlik(np.array(EG[1][0], float), x, z); k = yumusak((7 - q) / 5) * (x > -3) * (z < -8); h = h * (1 - k) + k * (Y1 + .2) * yumusak((s - .1) / .74)
    duz_ = np.minimum(yumusak((yk_(x, z) + .5) / 4), np.clip(np.maximum(np.abs(x + 60) - 44, np.abs(z + 4) - 48) / 8, 0, 1)); duz_ = duz_ * np.clip(np.maximum(np.abs(x + 13) - 24, np.abs(z - 22) - 12) / 5, 0, 1); h = h + g * duz_
    a = np.maximum(np.abs(x - SX) - 22, np.maximum(-z - 104, z - 32)); h = np.where((x > 18) & (x < 62), np.where(a < 0, np.where(x < SX - SR - 1, np.interp(x, [18, SX - SR - 1], [np.nan_to_num(Y1), .3]), 0.0) * (z > -66) * 1.0, h), h); h = np.where((a < 0) & (z <= -66) & (x < SX - 8), np.minimum(tepe_(x, z), 9) * yumusak((SX - 8 - x) / 14) * (1 - k) + k * (Y1 + .2) * yumusak((s - .1) / .74), h)
    h = T.zemin(h, x, z, dolgu=9, on_=16, tepe=2); u, v = O_.yerel(x, z); ko = np.hypot(u, v) < O_.R1 + 9; h2 = O_.zemin(h, x, z, dolgu=7, on_=4.0, tepe=2); h = np.where(ko | ((v < 4.0) & (v > -40) & (np.abs(u) < 30)), h2, h); h = np.where((v >= 4.0) & (v < 26) & (np.abs(u) < 31), Y3 - .03, h)
    r = np.hypot(x + 50, z); return h + yumusak((r - 1500) / 1700) * 620 * (.55 + .9 * fgur(x * .0011, z * .0011, 0, 6)) + 5 * yumusak((r - 220) / 300) * fgur(x * .008, z * .008, 0, 3)
z1 = sf(zemin); renk = akrenk(yk_, None, .45, ot=('#76804a', '#b0a06a'), uz=('#6d7c4c', 240, 420)); ARAZI = dict(cx=-54, cz=-10, yari=135, R=3300, n=360, mal='cim', isik=140)
def yd(B, a, b, h, t, O=(), mat=None, y=0, s=1, am=.8, ic=None):
    M, L = cerceve(a, b, y); B.push(M); g = yikik(h, am, .45, s); f = lambda x: max(.4, g(x), max([q['y1'] + .6 for q in O if q['x0'] - .5 < x < q['x1'] + .5], default=0)); nisduv(B, mat or TS, L, -.6, f, t, list(O), ic or TK, TK, MO, adim=1.2); B.pop()
def stadyum_():
    B = Builder(); N, RS, HS, PO = 21, .70, .43, 1.1; L = 74
    # doğu ve güney: 8 sıra
    stadyum(B, SX, 4, pi, 0, R=SR, L=62, N=8, RS=RS, HS=HS, PO=PO, gez=2.2, merd=7.5, sm=OT, wm=TS, yik=.18, tohum=3, dis=False)
    B.push(yercer(SX, 4, pi, 0)); r = random.Random(6); P0 = SR + 1.0; n = 24   # batı yamacı: üst 13 sıra (yerel +x)
    PT = [(SR, 62 - i * 62 / n) for i in range(n + 1)] + [(SR * cos(a), -SR * math.sin(a)) for a in np.linspace(0, 1.1, 8)[1:]]; NR = [(1, 0)] * (n + 1) + [(cos(a), -math.sin(a)) for a in np.linspace(0, 1.1, 8)[1:]]
    for i in range(len(PT) - 1):
        u = 1.0 if i < n else 1 - (i - n) / 9; k = N if u == 1 else int(8 + 13 * u); k = k if r.random() > .2 else k - r.randint(1, 4); prof = [(1.0 + 8 * RS + 2.0, PO + 8 * HS - .02)] + [q for j in range(8, k) for q in ((1.0 + 2.0 + j * RS, PO + (j + 1) * HS), (1.0 + 2.0 + (j + 1) * RS, PO + (j + 1) * HS))]; e = prof[-1]; prof += [(e[0] + .02, e[1] - 1.2)]
        supur(B, OT, prof, [PT[i], PT[i + 1]], [NR[i], NR[i + 1]]); [B.face(OT, [(PT[q][0] + NR[q][0] * o, h, PT[q][1] + NR[q][1] * o) for o, h in prof + [(prof[-1][0], .4), (prof[0][0], .4)]], toward=V(PT[q][0], 2, PT[q][1] + (999 if (q == i) else -999))) for q in (i, i + 1)]
    for z in (57, 42, 31, 20, 6):
        for j in range(8, N - 1): B.box(OT, (SR + 3.0 + j * RS - .16, PO + j * HS + HS / 4, z), (.33, HS / 2, .9))
    for j in range(5): B.box(OT, (SR + 3.0 + 8 * RS - .3 - j * .0, PO + 8 * HS + .1, 57 - 12.75 * j), (.4, .22, 1.0))
    # ortadaki onur locası ve pistten podyuma çıkan basamaklar
    B.box(OT, (SR + 3.0, PO + .55, 31), (3.2, 1.1, 4.4)); [B.box(OT, (SR + 4.4, PO + 1.75, 31 + s * 2.05), (.4, 1.3, .3)) for s in (-1, 1)]; B.pop()
    for z in (-54, -38, -16, 0):
        for s in (-1, 1): [B.box(OT, (SX + s * (SR - .16 - .32 * j), PO * (3 - j) / 4 / 2, z), (.32, PO * (3 - j) / 4, 1.6)) for j in range(3)]
    # batı üst galerinin arkasındaki alçak duvar ve gezinti döşemesi
    x = SX - SR - 3.0 - N * RS; yatay(B, OT, [(x - 3.4, -57), (x + .1, -57), (x + .1, 4), (x - 3.4, 4)], Y1 + .06); [iritas(B, TK, (x - 3.6, a), (x - 3.6, b), .9, .7, 3 + i, y=z1) for i, (a, b) in enumerate(((-56, -40), (-34, -14), (-1, 4)))]
    # anıtsal kapı (propylon): dört ayak, sütunlar, alınlık parçası
    for i, q in enumerate((-9.4, -3.6, 3.6, 9.4)): B.box(TS, (SX + q, 2.6, -70), (1.9, 5.8, 2.2)); B.box(OT, (SX + q, 5.6, -70), (2.2, .4, 2.5)); [kolon(B, M1, SX + q, -70 + s * 2.2, 0, 5.6, .36, 'ion', True, False, 16, kab=(i + s) % 3 != 0, kir=None if (i + s) % 3 else 2.4) for s in (-1, 1)]
    B.box(OT, (SX, 6.15, -70), (21.4, .7, 2.3)); B.push(tr(SX - 4.7, 0, -71.3)); alinlik(B, OT, 9.4, 6.5, 2.0, 1.0, .4); B.pop()
    levha(B, SX + 7, -88, pi, z1(SX + 7, -88), 'KİBYRA|STADYUM'); bank(B, SX - 8, -84, 0, z1(SX - 8, -84)); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if abs(a - SX) > 4.5 and not (abs(b + 70) < 4) and yk_(np.array(a), np.array(b)) > .6 else None)(q.uniform(26, 55), q.uniform(-96, -62)), 30, 4, (OT, M1, TS), .4); return B
def agora_():
    B = Builder(); y = Y1; r = random.Random(3)
    # idare bazilikası: üç nef, batıda avlu
    yatay(B, DS, [(-26, 14.6), (2, 14.6), (2, 29.4), (-26, 29.4)], y + .03); k = lambda c, w, h: dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=h)
    yd(B, (3, 14), (-27, 14), 3.2, 1.0, [k(9, 1.8, 2.6), k(21, 1.8, 2.6)], y=y, s=2); yd(B, (-27, 30), (3, 30), 2.4, 1.0, [], y=y, s=3); yd(B, (3, 30), (3, 14), 3.8, 1.0, [], y=y, s=4); yd(B, (-27, 14), (-27, 30), 3.4, 1.0, [k(3.4, 1.6, 2.7), k(8, 2.4, 3.1), k(12.6, 1.6, 2.7)], y=y, s=5)
    [kolon(B, M1, x, z, y + .03, 4.0, .27, 'dor', True, False, 14, kab=(i + j) % 3 == 0, kir=None if (i + j) % 3 == 0 else .7 + .5 * ((i * 3 + j) % 4)) for i, x in enumerate(np.arange(-23.5, 1, 3.9)) for j, z in enumerate((19, 25))]; [kolon(B, OT, x, z, y, 3.4, .25, 'dor', True, False, 12, kab=False, kir=1.0 + .4 * (i % 3)) for i, (x, z) in enumerate(((-35, 17), (-35, 22), (-35, 27), (-31, 15.4), (-31, 28.6)))]; levha(B, -29.6, 11.4, 0, z1(-29.6, 11.4), 'BAZİLİKA|İDARE YAPISI')
    # ana cadde ve bezemeli kapı
    yatay(B, DS, [(-37, -8.2), (4, -8.2), (4, -1.8), (-37, -1.8)], y + .02); [iritas(B, OT, (a, z), (b, z), .5, .6, 7 + i, y=z1, sira=1) for i, (a, b, z) in enumerate(((-34, -20, -8.6), (-14, 2, -8.6), (-35, -24, -1.4), (-18, -8, -1.4)))]
    B.push(cerceve((-38, .4), (-38, -10.4), y)[0]); o = dict(x0=3.5, x1=7.3, y0=0, y1=5.0); nisduv(B, OT, 10.8, -.5, 6.6, 1.3, [o], TS, TK); soveler(B, M1, o, .45, .16, alt=False); profil(B, M1, 0, 10.8, [(-.1, 6.0), (.1, 6.0), (.2, 6.3), (.6, 6.5), (.62, 6.9), (-.1, 6.9)]); B.box(M1, (5.4, 6.98, -.6), (11.4, .5, 2.0)); B.push(tr(0, 0, .1)); alinlik(B, M1, 10.8, 7.2, 2.3, 1.1, .4); B.pop()
    [B.box(M1, (x, .65, .85), (1.1, 1.3, 1.1)) for x in (1.3, 9.5)]; [kolon(B, M1, x, .85, 1.3, 4.7, .3, 'korint', True, True, 18) for x in (1.3, 9.5)]; [B.box(M1, (x, 6.2, .75), (.95, .55, 1.2)) for x in (1.3, 9.5)]; B.pop()
    # I. teras: sütunlu agora caddesi, iki yanda dükkânlar
    yatay(B, DS, [(-55.2, -48), (-46.8, -48), (-46.8, 40), (-55.2, 40)], y + .02); cadde(B, z1, (-56.0, -47), (-56.0, -11), 3.0, 4.6, .29, 'ttsk.dtttsk.d', M1, tur='ion', kai=.0, y=y + .04); cadde(B, z1, (-56.0, 1), (-56.0, 39), 3.0, 4.6, .29, 'k.dsttttskd.sk', M1, tur='ion', y=y + .04); cadde(B, z1, (-46.0, 39), (-46.0, 1), 3.0, 4.6, .29, 'sk.dttsk.dbks.', M1, tur='ion', y=y + .04); cadde(B, z1, (-46.0, -12), (-46.0, -47), 3.0, 4.6, .29, '.kdttskd.sttk', M1, tur='ion', y=y + .04)
    yatay(B, 'toprak', [(-62.2, -48), (-55.2, -48), (-55.2, 40), (-62.2, 40)], y + .015)
    for i, z in enumerate(np.arange(-48, 41, 5.5)):
        if -11 < z < 2: continue
        r1, r2 = r.uniform(.9, 2.2), r.uniform(.6, 1.7); iritas(B, MO, (-61.8, z), (-57.4, z), r1, .6, 20 + i, y=y); iritas(B, MO, (-44.4, z), (-39.6, z), r2, .6, 50 + i, y=z1)
        if i % 3 == 0 and z < 34: kup(B, -60.6, z + 1.2, y + .015, .9, .32); kup(B, -60.4, z + 2.1, y + .015, .75, .28)
        if z < 35: iritas(B, MO, (-39.4, z), (-39.4, z + 5.5), r2 * .9, .6, 80 + i, y=z1); B.box(OT, (-57.2, y + .14, z + 2.8), (.5, .26, 1.5))
    # teras duvarları (geç dönemde sur), ortada basamaklar
    for X, ya, yb, U in ((-62.2, Y1, Y2, ((-52, -9.1), (-.9, 44))), (-80.6, Y2, Y3, ((-52, -9.1), (-.9, 44)))):
        for i, (a, b) in enumerate(U):
            M, L = cerceve((X, b), (X, a), ya); B.push(M); H = yb - ya; g = yikik(H + .5, .35, .3, int(-X) + i); duv2(B, TS, L, -.8, lambda q, g=g, H=H: max(H + .12, g(q)), 1.3, [], TK, MO, adim=1.4); [B.box(M1 if j % 3 else PM, ((j * 3.7 + i) % (L - 2) + 1, .5 + (j * 1.13) % (H - .6), .03), (.9 + .3 * (j % 3), .42, .1)) for j in range(9)]; B.pop()
        basamak(B, (X - .2, -5, yb), (X + 5.2, -5, ya), 7.2, OT, .24, .8); yatay(B, OT, [(X - 2.6, -8.7), (X, -8.7), (X, -1.3), (X - 2.6, -1.3)], yb + .03); [B.box(TS, (X + 2.0, ya + .75, -5 + s * 4.0), (5.0, 2.6, .8)) for s in (-1, 1)]; [B.box(TS, (X - .65, yb - .8, -5 + s * 4.0), (1.3, 3.0, .8)) for s in (-1, 1)]
    for i, (a, b) in enumerate((((-78, -40), (-66, -40)), ((-78, -30), (-78, -16)), ((-66, 12), (-78, 12)), ((-70, 24), (-70, 38)))): iritas(B, TK, a, b, .8, .8, 90 + i, y=z1)
    # III. teras: yuvarlak çeşme (tholos), iç içe iki havuz
    tx, tz, y3 = -92, -5, Y3; yatay(B, DS, cokgen_(tx, tz, 7.4, 30), y3 + .03); [B.lathe(OT, [(a, 0), (a, h), (a - .3, h), (a - .3, .08)], (tx, y3, tz), 36) for a, h in ((5.0, .7), (3.3, 1.0))]; [B.face('su', cok3(tx, tz, a, 30, y3 + h), toward=V(tx, 999, tz)) for a, h in ((3.05, .8),)]; halka(B, 'su', tx, tz, 3.3, 4.75, y3 + .5)
    B.cyl(M1, (tx, y3 + .6, tz), 1.9, 1.2, 28); [kolon(B, M1, tx + 1.5 * cos(a), tz + 1.5 * math.sin(a), y3 + 1.2, 3.0, .17, 'korint', True, False, 14) for a in np.arange(6) / 6 * 2 * pi + .3]; B.lathe(M1, [(1.25, 0), (1.72, 0), (1.72, .3), (1.8, .32), (1.8, .5), (2.1, .62), (2.1, .78), (1.4, 1.05), (.5, 1.2), (.0, 1.24)], (tx, y3 + 4.2, tz), 32); B.lathe(M1, [(1.25, 0), (0, .02)], (tx, y3 + 4.2, tz), 32); B.lathe(M1, [(.0, 1.1), (.22, 1.0), (.16, .5), (.3, 0)], (tx, y3 + 1.2, tz), 14)
    levha(B, -86.4, .6, pi / 2, z1(-86.4, .6), 'YUVARLAK|ÇEŞME'); levha(B, -45.4, -1.0, pi / 2, y, 'AGORA'); bank(B, -98.6, -10.4, pi / 2, z1(-98.6, -10.4)); bank(B, -90, 6, pi, z1(-90, 6))
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if yk_(np.array(a), np.array(b)) > 1.0 and math.hypot(a - tx, b - tz) > 8.6 and not -64 < a < -44 and abs(b + 5) > 5 and abs(a + 80.6) > 2 and not (-37 < a < 5 and 12 < b < 32) else None)(q.uniform(-102, 6), q.uniform(-48, 40)), 90, 14, (M1, OT, TS), .4); return B
cok3 = lambda x, z, R, n, y: [(x + R * cos(a), y, z + R * math.sin(a)) for a in np.linspace(0, 2 * pi, n + 1)[:-1]]
cokgen_ = lambda x, z, R, n: [(x + R * cos(a), z + R * math.sin(a)) for a in np.linspace(0, 2 * pi, n + 1)[:-1]]
def halka(B, m, x, z, r0, r1, y, n=30):
    for a, b in zip(np.linspace(0, 2 * pi, n + 1), np.linspace(0, 2 * pi, n + 1)[1:]): Q = [(r0, a), (r0, b), (r1, b), (r1, a)]; B.face(m, [(x + r * cos(t), y, z + r * math.sin(t)) for r, t in Q], [(r * cos(t) / 2, r * math.sin(t) / 2) for r, t in Q], toward=V(x, 999, z))
def tiyatro_():
    B = Builder(); T.ciz(B, OT, DS, TS, merd=9, n=80, yik=.18, tohum=7, giris=5, kanat=True); B.push(yercer(T.cx, T.cz, T.yaw, T.y)); L = 40   # sahne: beş kapılı alçak kalıntı
    B.push(tr(-L / 2, 0, 12.2)); O = [dict(x0=L / 2 + c - w / 2, x1=L / 2 + c + w / 2, y0=0, y1=h) for c, w, h in ((-13, 1.5, 2.5), (-6.5, 1.6, 2.7), (0, 2.3, 3.2), (6.5, 1.6, 2.7), (13, 1.5, 2.5))]; g = yikik(3.4, .9, .35, 6); nisduv(B, TS, L, -.6, lambda q: max([o['y1'] + .5 for o in O if o['x0'] - .5 < q < o['x1'] + .5] + [1.4, g(q)]), 1.5, O, TK, TK, MO, adim=1.1); [soveler(B, M1, o, .3, .1, alt=False) for o in O]; B.pop()
    [kolon(B, M1, x, 11.2, 0, 4.2, .27, 'korint', True, False, 14, kab=i % 3 == 1, kir=None if i % 3 == 1 else 1.0 + .5 * (i % 3)) for i, x in enumerate((-16, -9.8, -3.4, 3.4, 9.8, 16))]; B.pop()
    levha(B, -112.6, -26, pi / 2, z1(-112.6, -26), 'TİYATRO'); bank(B, -108, -46, pi / 2, z1(-108, -46)); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if yk_(np.array(a), np.array(b)) > 1.0 else None)(q.uniform(-115, -103), q.uniform(-62, -12)), 40, 24, (M1, OT, TS), .42); return B
def odeon_():
    B = Builder(); O_.ciz(B, OT, OT, TS, merd=7, n=72, yik=.12, tohum=9, giris=3, kanat=True); W = 23.5; B.push(yercer(O_.cx, O_.cz, O_.yaw, O_.y)); q = .9; R = O_.R0; y0 = .035
    # Medusa döşemesi: orkestranın tamamı tek resim
    n = 40; A = np.linspace(-.1, pi + .1, n + 1); C = [(R * cos(a), -R * math.sin(a)) for a in A]; C = [(R, 3.2)] + C + [(-R, 3.2)]; uv = lambda x, z: (.5 + x / (2 * R * 1.03), .5 - z / (2 * R * 1.03)); [B.face('img:medusa', [(0, y0, 0), (a[0], y0, a[1]), (b[0], y0, b[1])], [uv(0, 0), uv(*a), uv(*b)], toward=V(0, 999, 0)) for a, b in zip(C, C[1:] + C[:1])]
    # sahne: 90 cm yüksek, önü kakma levhalı
    B.box(OT, (0, q / 2 - .2, 3.45), (2 * R + 3.4, q + .4, .5)); B.box(PM, (0, q * .5, 3.18), (2 * R - .6, .5, .06)); [B.box(M1, (x, q * .5, 3.16), (.16, .62, .08)) for x in np.linspace(-R + .4, R - .4, 9)]; B.box(OT, (0, q - .035, 3.4), (2 * R + 3.4, .14, .66)); yatay(B, OT, [(-W, 3.6), (W, 3.6), (W, SV), (-W, SV)], q + .02); [B.box(TS, (s * (W + R + 1.7) / 2, q / 2 - .3, 3.75), (W - R - 1.7, q + .56, .3)) for s in (-1, 1)]
    [[B.box(OT, (s * (R - .75), q * (3 - j) / 4 / 2, 3.03 - .3 * j), (1.3, q * (3 - j) / 4, .3)) for j in range(3)] for s in (-1, 1)]
    # sahne duvarı: beş kapı, üstlerinde kemerli pencere, tepede ayaklar
    B.push(tr(W, q, SV) @ ry(pi)); L = 2 * W; K = [(-12, 1.4, 2.4), (-6, 1.4, 2.4), (0, 1.9, 2.9), (6, 1.4, 2.4), (12, 1.4, 2.4)]; O = [dict(x0=W + c - w / 2, x1=W + c + w / 2, y0=0, y1=h) for c, w, h in K]; nisduv(B, TS, L, -.9, 3.35, 1.4, O, TK, TK, uclar=True); P = [dict(x0=W + c - (w + .5) / 2, x1=W + c + (w + .5) / 2, y0=3.36, y1=5.0 if w < 1.8 else 5.5, b='kemer') for c, w, h in K]; g = yikik(6.6, .5, .5, 4); nisduv(B, TS, L, 3.35, lambda x: max(6.1, g(x)), 1.4, P, TK, TK, MO, adim=1.0); [soveler(B, OT, o, .26, .12, alt=False) for o in O]
    [B.box(boya('#968f84', 'kesme'), (W + c, 7.5 + h / 2 - .9, -.7), (w, h + 1.8, 1.36)) for c, w, h in ((-14.6, 1.8, 1.2), (-9, 1.9, 1.9), (-3, 1.8, 2.0), (3.2, 1.8, 1.8), (15, 2.1, 1.3))]; [B.box('koyu', (W + c, 5.9, .005), (.34, .42, .03)) for c in np.arange(-21, 22, 2.9)]; [B.box(OT, (W + c, .55, .45), (3.0, 1.1, .9)) for c in (-9, -3.1, 3.1, 9)]; [B.box(OT, (W + c, 1.16, .5), (3.2, .16, 1.0)) for c in (-9, -3.1, 3.1, 9)]; B.pop()
    # öndeki mozaik döşemeli stoa: dokuz sütun, dört kare altlık
    zs = SV + 1.4; [B.face('img:mozaik', [(-22.4 + i * 6.4, q + .04, zs + .5), (-16.4 + i * 6.4, q + .04, zs + .5), (-16.4 + i * 6.4, q + .04, zs + 5.3), (-22.4 + i * 6.4, q + .04, zs + 5.3)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 999, 0)) for i in range(7)]; yatay(B, OT, [(-W, zs), (W, zs), (W, zs + 7.0), (-W, zs + 7.0)], q + .025)
    [kolon(B, M1, x, zs + 6.2, q + .03, 4.4, .29, 'ion', True, False, 16, kab=i % 2 == 0, kir=None if i % 2 == 0 else 1.2 + .5 * (i % 4)) for i, x in enumerate(np.linspace(-19.5, 19.5, 9)) if i != 4]; [B.box(M1, (x, q + .5, zs + 6.2), (.9, 1.0, .9)) for x in (-22.6, -2.1, 2.1, 22.6)]; B.pop()
    levha(B, O_.cx + zs + 9, 44, pi / 2, z1(O_.cx + zs + 9, 44), 'ODEİON|MECLİS')
    # geç dönem hamamı: ılıklık ve sıcaklıkta döşeme altı ayakları, yarım daire havuz
    y = Y3; x0, zz = -106, 53; [yd(B, a, b, h, .8, O, MO, y, 60 + i, .5, MO) for i, (a, b, h, O) in enumerate((((x0, zz + 14), (x0 + 13, zz + 14), 1.9, []), ((x0 + 13, zz + 14), (x0 + 13, zz), 1.6, []), ((x0 + 13, zz), (x0, zz), 1.8, [dict(x0=8.6, x1=10.2, y0=0, y1=1.3)]), ((x0, zz), (x0, zz + 14), 2.4, [])))]; yatay(B, DS, [(x0 + .4, zz + .4), (x0 + 12.6, zz + .4), (x0 + 12.6, zz + 13.6), (x0 + .4, zz + 13.6)], y + .02)
    [B.cyl(boya('#b98468', 'tugla'), (x0 + 1.6 + i * .95, y + .4, zz + 6.6 + j * .95), .16, .74, 10) for i in range(11) for j in range(7) if (i * 5 + j * 3) % 13 != 0]; iritas(B, MO, (x0 + .8, zz + 5.4), (x0 + 5, zz + 5.4), .9, .6, 71, y=y); B.box(MO, (x0 + 10.6, y + .3, zz + 3.6), (3.2, .6, 2.6)); B.face('su', [(x0 + 9.3, y + .62, zz + 2.6), (x0 + 11.9, y + .62, zz + 2.6), (x0 + 11.9, y + .62, zz + 4.6), (x0 + 9.3, y + .62, zz + 4.6)], toward=V(x0, 999, zz)); return B
def uzak():
    U = Builder(); r = random.Random(2); K = 0
    while K < 260:
        x, z = r.gauss(760, 260), r.gauss(120, 260)
        if x < 420: continue
        K += 1; evuzak(U, x, z, r.uniform(0, 3), r.uniform(9, 15), 9, r.choice((1, 2, 2, 3, 4)), 3, z1(x, z) - .3, boya('#efe8db'), boya('#e3d8c4'), K)
    return U
def model(): return {'stadyum': stadyum_(), 'agora': agora_(), 'tiyatro': tiyatro_(), 'odeon': odeon_(), 'uzak-koy': uzak()}
def serp(r):
    L = []; kap = lambda x, z: (18 < x < 60 and -74 < z < 30) or (-38 < x < 5 and 12.6 < z < 31.4) or (-64 < x < -38 and -50 < z < 42) or abs(x + 81) < 1.6 or (-80 < x < 5 and abs(z + 5) < 4.6) or math.hypot(x + 92, z + 5) < 8 or math.hypot(x - T.cx, z - T.cz) < T.R1 + 1 or math.hypot(x - O_.cx, z - O_.cz) < O_.R1 + 1 or (-130 < x < -100 and 10 < z < 68) or (-120 < x < -115 and -56 < z < -12)
    bos = lambda x, z: not kap(x, z) and float(yk_(np.array(x), np.array(z))) > .7
    for _ in range(6600): x, z = r.uniform(-186, 66), r.uniform(-108, 78); bos(x, z) and L.append((r.choice(('kuruot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.22, .6), r.uniform(.9, 1.1)))
    for _ in range(420): x, z = r.uniform(-230, 110), r.uniform(-160, 130); bos(x, z) and float(yk_(np.array(x), np.array(z))) > 3 and L.append((r.choice((7, 7, 11, 10, 15, 11)), x, z, r.uniform(1.0, 2.4) if r.random() < .6 else r.uniform(3.5, 6.5), 1))
    for _ in range(900): x, z = r.uniform(-620, 620), r.uniform(-560, 560); max(abs(x + 60) - 170, abs(z) - 140) > 0 and L.append((r.choice((11, 7, 10, 10, 8)), x, z, r.uniform(3, 8), .92))
    return L
DURAK = [('stadyum', 40, 0, -40), ('loca', 23.5, 5.0, -27), ('bazilika', -12, Y1, 22), ('kapi', -30, Y1, -5), ('agora', -51, Y1, 14), ('cesme', -84.5, Y3, -8), ('tiyatro', -122, Y3, -34), ('odeon', -119.6, Y3, 32), ('medusa', -123.4, Y3 - .9, 38)]
