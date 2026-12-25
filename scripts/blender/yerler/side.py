"""Side (Antalya, Manavgat): anıtsal çeşme, ana kapı, sütunlu cadde, agora ve yuvarlak Tykhe tapınağı, hamam-müze, tonozlar üstünde tiyatro, kemerli kapı ve Vespasianus anıtı, Selimiye evleri, Apollon ve Athena tapınakları, bazilika, liman.
Kaynak: docs/YENILEME-AKDENIZ.md. Gerçekte kapıdan tapınaklara yaklaşık 1 km vardır; burada kısaltıldı ve yol düz çizildi. Deniz burada -z yönündedir (gerçekte güneybatı). Hangi sütunun kırık olduğu, köy evleri ve yıkık duvarların kenarı temsilîdir."""
from akd_kit import *
YASAK = {'koyu', 'deniz', 'su'}; TR = boya('#c4c0b8', 'kesme'); TK = boya('#a9a49b', 'kesme'); M1 = boya('#dedad1', 'mermer'); M2 = boya('#c9c4ba', 'mermer'); MO = boya('#bfb29c', 'moloz'); G1 = boya('#d9d1c0', 'kirectasi')
T = Tiyatro(48, 0, 0, 0, 10.0, [13, 13], RS=.74, HS=.42, PO=1.1, asa=.08, diaz=2.2, dh=1.1, on=1.1); RT = T.R1 + 2.6; AG = (50, 64); Q = 19.0
BAS = (0, 0, 142, 0); SINIR = [(-30, 150), (24, 150), (24, 96), (82, 92), (90, 20), (84, -34), (62, -60), (54, -138), (-48, -138), (-58, -60), (-54, 100), (-30, 104)]
YOL = [([(0, 150), (0, 112), (0, 60), (0, 18), (0, -30), (-2, -70), (-4, -92)], 5), ([(0, 27), (22, 25), (48, 23)], 4), ([(-2, -70), (-26, -84), (-46, -92)], 3.4), ([(-4, -92), (4, -104), (4, -134)], 3), ([(4, -92), (24, -96), (44, -104)], 2.6)]; EG, yk_ = yolag(YOL)
ISIK = {'kapi': (4096, 28), 'agora': (4096, 28), 'tiyatro': (3072, 26), 'tapinak': (4096, 28), 'koy': (3072, 24)}; GUNES = ((-.55, .62, -.35), 3.1, (1, .94, .82)); LAMBA = []; TAVAN = 300
KIYI = [(-64, -50), (-58, -104), (-40, -136), (-14, -146), (36, -146), (60, -132), (76, -80), (110, -30), (260, 60), (3400, 900), (3400, 3400), (-3400, 3400), (-3400, 900), (-240, 70), (-100, 10)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = (.16 * fgur(x * .1, z * .1, 0, 1) + .05 * fgur(x * .6, z * .6, 0, 2) + .1) * yumusak((yk_(x, z) + 1) / 3)
    for cx, cz, a, b in ((AG[0], AG[1], Q + 7, Q + 7), (-31, 66, 21, 17), (-15, -108, 13, 20), (17, -110, 13, 22), (-20, -76, 14, 10), (-23, 128, 6, 16)): d = np.maximum(np.abs(x - cx) - a, np.abs(z - cz) - b); h = h * yumusak(d / 3)
    h = np.where((np.abs(x) < 15) & (z < 116) & (z > 12), h * .12, h); R = np.hypot(x - 48, z); h = h * yumusak((R - RT - 2) / 4); h = T.zemin(h, x, z, dolgu=2, on_=24, tepe=False); h = np.where((R > T.R1 + .4) & (R < RT + 1.2), -.3, h)
    k = cokuz(x, z, KIYI); den = yumusak((k + 3) / 13); h = h * (1 - den) - 3.6 * den; r = np.hypot(x, z); return h + yumusak((z - 1100) / 2200) * 560 * (.55 + .8 * fgur(x * .0013, z * .0013, 0, 6))
z1 = sf(zemin); renk = akrenk(yk_, -.2, .5, ot=('#78854a', '#b3a566'), uz=('#6c8247', 230, 360)); ARAZI = dict(cx=0, cz=0, yari=170, R=3200, n=340, mal='cim', isik=150)
def dv(B, a, b, h, t, O=(), mat=None, ic=None, y=0, s=1, am=1.0):
    """a→b yıkık duvar; O: (orta, genişlik, yükseklik[, niş derinliği, taban])"""
    M, L = cerceve(a, b, y); B.push(M); o = [dict(dict(x0=q[0] - q[1] / 2, x1=q[0] + q[1] / 2, y0=q[4] if len(q) > 4 else 0, y1=q[2], b='kemer'), **({'kor': q[3]} if len(q) > 3 else {})) for q in O]; g = yikik(h, am, .4, s) if am else h
    f = (lambda x: max(g(x), max([q['y1'] + .7 for q in o if q['x0'] - .5 < x < q['x1'] + .5], default=0))) if am else h
    nisduv(B, mat or TR, L, -1, f, t, o, ic or TK, TK, MO, adim=1.2); B.pop()
def kapi_():
    B = Builder()
    # anıtsal çeşme: batıda, yolcuya bakar
    B.push(cerceve((-28, 143), (-28, 113))[0]); L = 30; O = [dict(x0=c - 3.4, x1=c + 3.4, y0=1.6, y1=7.4, b='kemer', kor=2.4) for c in (5.6, 15, 24.4)]; nisduv(B, TR, L, -1, lambda q: 9.6 + 1.6 * math.sin(q * .35 + 1) + .5 * float(gur(q * .8, 4)), 4.0, O, TK, TK, MO, adim=1.2)
    profil(B, M1, 0, L, [(-.1, 8.0), (.1, 8.0), (.45, 8.35), (.45, 8.7), (-.1, 8.7)]); [kolon(B, M2, x, 1.2, 1.5, 6.3, .34, 'korint', True, False, 16, kab=i % 3 != 1, kir=2.2 if i % 3 == 1 else None) for i, x in enumerate((1.2, 10.3, 19.7, 28.8))]; B.box(M2, (15, .75, 1.0), (29.6, 1.5, 2.0))
    [B.box(M1, *c) for c in (((15, .5, 7.0), (29.6, 1.0, .4)), ((.4, .5, 4.6), (.4, 1.0, 4.9)), ((29.6, .5, 4.6), (.4, 1.0, 4.9)))]; B.face('su', [(.6, .6, 2), (29.4, .6, 2), (29.4, .6, 6.8), (.6, .6, 6.8)], [(0, 0), (9, 0), (9, 2), (0, 2)], toward=V(15, 99, 4)); B.pop()
    # ana kapı: iki kule ve avlu
    for s in (-1, 1):
        X = sorted((s * 3.6, s * 11.5)); dv(B, (X[0], 114), (X[1], 114), 6.4 if s < 0 else 5.0, 1.8, [(4, 1.6, 3.4, .8, 1.2)], s=3 + s); dv(B, (X[1], 104), (X[0], 104), 4.2, 1.6, [], s=8 + s); a, b = ((s * 11.5, 112.2), (s * 11.5, 105.6)); dv(B, *((a, b) if s > 0 else (b, a)), 5.2, 1.6, [], s=5 + s)
        surd(B, z1, (-29, 110) if s < 0 else (11.6, 110), (-11.6, 110) if s < 0 else (23, 110), 2.0, 5.2, (), False, 5 + s, TR, MO, 3, .6)
    yatay(B, DS, [(-10.2, 12), (10.2, 12), (10.2, 103), (3.4, 104), (3.4, 116), (-3.4, 116), (-3.4, 104), (-10.2, 103)], .02)
    cadde(B, z1, (-9.2, 30), (-9.2, 101), 3.3, 5.8, .36, 'tttsk.dbttskd.tttsbdk.', M2, tur='korint', kai=.35, y=.03); cadde(B, z1, (9.2, 101), (9.2, 90), 3.3, 5.8, .36, 'kdst', M2, tur='korint', kai=.35, y=.03); cadde(B, z1, (9.2, 40), (9.2, 30), 3.3, 5.8, .36, 'skd.', M2, tur='korint', kai=.35, y=.03)
    # kemerli kapı: sonradan örülmüş kemer içinde küçük geçit
    B.push(tr(-7, 0, 20.5)); f = lambda q: 11.2 + .9 * math.sin(q * .8) + .4 * float(gur(q, 3)); nisduv(B, TR, 14, -1, f, 4.3, [dict(x0=4, x1=10, y0=0, y1=8.6, b='kemer')], TR, TK, MO, adim=.9); B.push(tr(4, 0, -1.6)); nisduv(B, MO, 6, -.2, 5.4, 1.2, [dict(x0=1.7, x1=4.3, y0=0, y1=3.3, b='kemer')], MO, TR, MO); B.pop()
    profil(B, M1, 0, 3.9, [(-.1, 5.4), (.08, 5.4), (.3, 5.7), (.3, 5.95), (-.1, 5.95)]); profil(B, M1, 10.1, 14, [(-.1, 5.4), (.08, 5.4), (.3, 5.7), (.3, 5.95), (-.1, 5.95)]); [B.box(TK, (x, 7.2, .02), (1.1, 1.9, .1)) for x in (2, 12)]; B.pop()
    dv(B, (7.2, 19.5), (13.6, 19.5), 5.5, 2.2, s=4)
    # Vespasianus anıtı (U planlı küçük çeşme)
    B.push(tr(-14.6, 0, 20.6)); B.box(M2, (3.2, .55, -.4), (7.6, 1.1, 3.4)); nisduv(B, TR, 6.4, 0, 6.6, 1.2, [dict(x0=1.9, x1=4.5, y0=1.3, y1=4.6, b='kemer', kor=.9)], TR, M1, M1); aedikula(B, M1, 3.2, 1.1, 3.3, 3.7, .22, .9, True, 'korint', 0, 'tt')
    for x in (.55, 5.85): B.box(TR, (x, 2.9, .62), (1.05, 3.6, 1.25)); B.box(M1, (x, 4.85, .66), (1.3, .34, 1.5)); B.box(M1, (x, 1.25, .66), (1.25, .3, 1.45))
    B.box(M1, (3.2, .4, 2.7), (6.8, .8, .3)); [B.box(M1, (x, .4, 1.95), (.3, .8, 1.3)) for x in (-.05, 6.45)]; B.face('su', [(.1, .5, 1.3), (6.3, .5, 1.3), (6.3, .5, 2.55), (.1, .5, 2.55)], [(0, 0), (2, 0), (2, .4), (0, .4)], toward=V(3, 99, 2)); B.pop()
    levha(B, 6.6, 128, 0, z1(6.6, 128), 'SİDE'); levha(B, -6.2, 25.6, 0, .03, 'VESPASİANUS|ANITI'); bank(B, 7.6, 122, -pi / 2, z1(7.6, 122)); bank(B, -6.6, 60, pi / 2, .03)
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if 11 < abs(a) < 22 and not (a > 9 and b < 92) and not (a < -10 and 47 < b < 85) else None)(q.uniform(-22, 22), q.uniform(28, 108)), 46, 5, (M1, M2, G1), .38); return B
def agora_():
    B = Builder(); x0, z0 = AG; q, g = Q, Q + 5.4; yatay(B, DS, [(x0 - q, z0 - q), (x0 + q, z0 - q), (x0 + q, z0 + q), (x0 - q, z0 + q)], .02); K = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for i, (a, b) in enumerate(zip(K, K[1:] + K[:1])):
        P = lambda c, k: (x0 + c[0] * k, z0 + c[1] * k); cadde(B, z1, P(a, q), P(b, q), 2 * q / 11, 5.0, .3, ('ttsbk.dstktt', 'sk.dttsbdk.t', 'tsttkd.bstst', 'st.kd.b.kttt')[i], (GR, M2)[i % 2], tur='korint', kai=.2, y=.05); yatay(B, DS, [P(a, g), P(b, g), P(b, q + .15), P(a, q + .15)], .03); L = 2 * g
        O = [(c, 2.0, 2.7) for c in np.arange(4.6, L - 3, 6.1)]
        if i == 3: O = [o for o in O if abs(o[0] - L / 2) > 4.6] + [(L / 2, 4.2, 4.4)]
        if i == 0: O = [o for o in O if abs(o[0] - L / 2) > 3.4] + [(L / 2, 2.6, 3.4)]
        dv(B, P(a, g), P(b, g), 3.6, .9, sorted(O), s=11 + i, am=.9)
    # yuvarlak Tykhe tapınağı: dokuz basamak, on iki sütun
    for k in range(9): r = 8.6 - .33 * k; B.cyl(M1, (x0, .1 + .22 * k, z0), r, .222, 44)
    Y = 1.98 + .01; silindir(B, G1, x0, z0, Y, 3.6, lambda a: 3.4 + 1.2 * float(gur(cos(a) * 2, math.sin(a) * 2, 0, 7)) - 3.4 * max(0, 1 - abs(((a - pi + pi) % (2 * pi)) - pi) / .32), .7, 40, dip=.1)
    for i in range(12): a = (i + .5) / 12 * 2 * pi; k = 'ttttkdkdktkd'[i]; kolon(B, M1, x0 + 4.9 * cos(a), z0 + 4.9 * math.sin(a), Y, 6.2, .34, 'korint', True, True, 16, kab=k == 't', kir=None if k == 't' else .8 if k == 'd' else 3.0)
    for i in range(3): a, b = ((j + .5) / 12 * 2 * pi for j in (i, i + 1)); p, w = (x0 + 4.9 * cos(b), z0 + 4.9 * math.sin(b)), (x0 + 4.9 * cos(a), z0 + 4.9 * math.sin(a)); B.push(cerceve(p, w)[0]); sacak(B, M1, -.2, math.dist(p, w) + .2, Y + 6.2, .34); B.pop()
    levha(B, x0 - 15, z0 + 9, pi / 2, .03, 'AGORA|TYKHE TAPINAĞI'); bank(B, x0 + 8, z0 + 12.6, 0, .02); bloklar(B, z1, lambda r_: (lambda a, b: (a, b) if math.hypot(a - x0, b - z0) > 10 and abs(b - z0) > 3 and abs(a - x0) > 3 else None)(x0 + r_.uniform(-17, 17), z0 + r_.uniform(-17, 17)), 26, 12, (M1, M2, GR), .32)
    # agora hamamı = müze: kemerli salonlar, avluda heykel ve lahitler
    dv(B, (-50, 82), (-14, 82), 7.4, 1.4, [(6, 3, 4.6, .7, .6), (18, 3, 4.6, .7, .6), (30, 3, 4.6, .7, .6)], s=21); dv(B, (-14, 82), (-14, 50), 7.0, 1.4, [(8, 3.2, 4.8), (24, 3.2, 4.8)], s=22); dv(B, (-14, 50), (-50, 50), 6.4, 1.4, [(6, 3, 4.6, .7, .6), (18, 3, 4.6, .7, .6), (30, 3, 4.6, .7, .6)], s=23); dv(B, (-50, 50), (-50, 82), 8.2, 1.4, [(16, 5, 6.2, 1.0, .6)], s=24); dv(B, (-32, 80.6), (-32, 51.4), 6.2, 1.3, [(6, 2.6, 4.2), (14.6, 4.2, 5.2), (23, 2.6, 4.2)], s=25)
    yatay(B, 'mermer-doseme', [(-48.6, 51.4), (-15.4, 51.4), (-15.4, 80.6), (-48.6, 80.6)], .025); F = [((0, 0, 0), (0, .75, 0), .2, .17), ((0, .75, 0), (0, 1.2, .02), .18, .23), ((0, 1.38, .02), (0, 1.52, .03), .1, .11), ((.24, 1.15, 0), (.34, .75, .05), .08, .06), ((-.24, 1.15, 0), (-.36, .8, .16), .08, .06), ((-.36, .8, .16), (-.3, .95, .4), .06, .05), ((.05, .0, .08), (.1, .7, .1), .14, .1)]
    for i, (x, z, w) in enumerate(((-20, 79.2, pi), (-27, 79.2, pi), (-20, 52.8, 0), (-27, 52.8, 0), (-36, 79.2, pi), (-46, 79.2, pi), (-36, 52.8, 0), (-46, 52.8, 0))): B.box(M2, (x, .5, z), (.9, 1.0, .9)); B.push(yercer(x, z, w, 1.0)); heykel(B, M1, F if i % 3 else F[:2] + F[3:], .05); B.pop()
    lahit(B, -41, 66, pi / 2, .03, 2.4, M1); lahit(B, -45.6, 62, 0, .03, 2.2, M2); levha(B, -11.6, 62, pi / 2, .03, 'HAMAM|SİDE MÜZESİ'); return B
def tiyatro_():
    B = Builder(); T.ciz(B, G1, DS, TK, merd=9, n=72, yik=.12, tohum=4, giris=5, kanat=True); B.push(tr(48, 0, 0)); n = 34; A = np.linspace(-.08, pi + .08, n + 1); P = lambda R, a, h: (R * cos(a), h, -R * math.sin(a)); HT = T.H
    for i, (a, b) in enumerate(zip(A, A[1:])):   # dış halka: iki kat kemer
        p, q = P(RT, b, 0), P(RT, a, 0); M, L = cerceve((q[0], q[2]), (p[0], p[2])); M = cerceve((p[0], p[2]), (q[0], q[2]))[0] if (np.array(M)[0, 2] * cos((a + b) / 2) - np.array(M)[2, 2] * math.sin((a + b) / 2)) < 0 else M; B.push(M); h2 = HT + .2 - 2.6 * max(0, math.sin(i * .8)) * (i % 5 != 0)
        nisduv(B, TR, L, -1, 5.6, .9, [dict(x0=L / 2 - 1.1, x1=L / 2 + 1.1, y0=0, y1=4.4, b='kemer', kor=.8)], TK, TK, uclar=False); nisduv(B, TR, L, 5.6, h2, .9, [dict(x0=L / 2 - .9, x1=L / 2 + .9, y0=6.4, y1=9.2, b='kemer', kor=.75)], TK, TK, MO, uclar=True); B.box(G1, (0, 5.6, .06), (L * 2 * .5 + .1, .34, .24)) if False else B.box(G1, (L / 2, 5.6, .06), (L + .1, .34, .24)); B.box(TR, (0, 4.6, .05), (.7, 9.2, .3)); B.pop()
        B.face(DS, [P(T.R1, a, HT), P(T.R1, b, HT), P(RT - .3, b, HT), P(RT - .3, a, HT)], [(a * RT, 0), (b * RT, 0), (b * RT, 2.4), (a * RT, 2.4)], toward=V(0, 999, 0))
    for a, s in ((A[0], 1), (A[-1], -1)): B.push(tr(*P(T.R1, a, 0)) @ ry(a)); B.box(TR, (1.3, HT / 2 - .5, .25 * s), (2.7, HT + 1, .5)); B.pop()
    # sahne binası kalıntısı
    B.push(tr(23, 0, 11.4) @ ry(pi)); B.pop(); B.push(tr(23, 0, 11.4) @ ry(pi)); O = [dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=h, b='duz') for c, w, h in ((7, 1.5, 2.6), (15, 1.7, 3.0), (23, 2.4, 3.6), (31, 1.7, 3.0), (39, 1.5, 2.6))]; nisduv(B, TR, 46, -1, lambda q: 4.3 + .8 * math.sin(q * .33) + .4 * float(gur(q * .8, 2)), 1.6, O + [dict(x0=c - .9, x1=c + .9, y0=1.0, y1=3.0, b='kemer', kor=.7) for c in (11, 19, 27, 35)], TK, TK, MO, adim=1.1); O.sort(key=lambda o: o['x0']); [soveler(B, M1, o, .3, .1, alt=False) for o in O]
    [B.box(M2, (c, .55, .7), (2.6, 1.1, 1.2)) for c in (11, 19, 27, 35)]; [kolon(B, M2, c + s * .9, .8, 1.1, 3.6, .22, 'korint', True, False, 14, kab=(j + s) % 3 != 0, kir=None if (j + s) % 3 else 1.5) for j, c in enumerate((11, 19, 27, 35)) for s in (-1, 1)]; B.pop(); B.pop()
    dv(B, (25, 21), (71, 21), 3.4, 1.4, [(8, 2.2, 2.7), (23, 3, 3.0), (38, 2.2, 2.7)], s=31, am=.8); levha(B, 40, 25, 0, z1(40, 25), 'TİYATRO'); bank(B, 58, 25, 0, z1(58, 25)); return B
def tapinak_():
    B = Builder(); don = lambda i, j: 't' if (i == 5 and j <= 2) or (j == 0 and i >= 3) else 'k' if (i * 7 + j * 3) % 11 == 0 else 'y'
    tapinak(B, -15, -108, 0, 0, 6, 11, 3.0, 9.0, .5, M1, pod=1.05, basm=4, yiv=True, durum=don, cella=False, alin=False)
    # ayakta kalan köşenin yarım alınlığı ve Medusa başlı friz
    zf = -108 + 15; xk = -15 + 7.5; y = 1.05 + 9.0 + 1.75; Pn = [(xk + 1, y), (xk - 6.9, y), (xk - 6.9, y + 1.75), (xk - 6.2, y + 1.95), (xk + 1, y + .25)]; kesit(B, M1, Pn, zf - .55, zf + .45)
    for i in range(6): B.push(tr(xk - .8 - i * 1.15, y - .98, zf + .58)); B.lathe(M1, [(0, .17), (.16, .12), (.24, 0)], (0, 0, 0), 12) if False else heykel(B, M1, [((0, -.1, 0), (0, .1, 0), .17, .2), ((-.2, .12, 0), (.2, .12, 0), .1, .1), ((-.18, -.12, 0), (-.24, .1, 0), .07, .08), ((.18, -.12, 0), (.24, .1, 0), .07, .08)], .05); B.pop()
    tapinak(B, 17, -110, 0, 0, 6, 13, 2.95, 8.4, .5, M2, pod=1.05, basm=4, durum=lambda i, j: 'k' if (i * 5 + j * 7) % 9 in (0, 4) else 'y', cella=False, alin=False)
    for i in range(9): devrik(B, (M1, M2)[i % 2], -15 + (-7 + (i * 5) % 14), -118 + i * 2.6, 1.05, .46, 1.3 + .3 * (i % 4), i * .9)
    for i in range(8): devrik(B, (M2, G1)[i % 2], 17 + (-6 + (i * 5) % 12), -122 + i * 3.0, 1.05, .46, 1.2 + .4 * (i % 3), i * 1.3)
    # bazilika: üç nef, doğuda (+x) yarım daire; içinde küçük kilise
    dv(B, (-34, -68), (-8, -68), 5.2, 1.1, [(6, 1.8, 3.0), (13, 1.8, 3.0), (20, 1.8, 3.0)], G1, s=41); dv(B, (-8, -85), (-34, -85), 4.6, 1.1, [(6, 1.8, 3.0), (13, 1.8, 3.0), (20, 1.8, 3.0)], G1, s=42); dv(B, (-34, -85), (-34, -68), 5.6, 1.1, [(8.5, 2.6, 3.6)], G1, s=43); yatay(B, YL, [(-33, -84), (-9, -84), (-9, -69), (-33, -69)], .02)
    silindir(B, G1, -8.6, -76.5, 0, 3.6, lambda a: (4.4 + .8 * float(gur(cos(a) * 2, 3))) if cos(a) > -.12 else 0.05, .9, 28, dip=.2); [kolon(B, M2, x, z, .02, 4.2, .26, 'dor', True, False, 14, kab=i % 3 == 0, kir=None if i % 3 == 0 else 1.0 + .6 * (i % 4)) for i, (x, z) in enumerate((a, b) for a in (-29, -25, -21, -17, -13) for b in (-73, -80))]
    # Men tapınağı: yarım daire kutsal oda
    B.cyl(G1, (38, .1, -98), 6.6, .24, 36); B.cyl(G1, (38, .34, -98), 6.2, .24, 36); B.cyl(M2, (38, .58, -98), 5.8, .24, 36); silindir(B, TR, 38, -98, .7, 5.0, lambda a: (1.8 + .9 * float(gur(cos(a) * 2, math.sin(a) * 2, 0, 9))) if math.sin(a) < .2 else .03, .9, 32, dip=.1); [kolon(B, M1, 38 + s * 2.2, -93.6, .7, 5.4, .3, 'korint', True, False, 14, kab=s > 0, kir=None if s > 0 else 2.2) for s in (-1, 1)]
    levha(B, -4.4, -90, 0, z1(-4.4, -90), 'APOLLON|TAPINAĞI'); levha(B, 6.6, -91, 0, z1(6.6, -91), 'ATHENA|TAPINAĞI'); bank(B, 4, -131, pi, z1(4, -131)); bank(B, -34, -112, -pi / 2, z1(-34, -112)); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if yk_(np.array(a), np.array(b)) > .8 and abs(a + 15) > 10.5 and abs(a - 17) > 10.5 and math.hypot(a - 38, b + 98) > 8 else None)(q.uniform(-34, 50), q.uniform(-130, -90)), 60, 14, (M1, M2, G1), .42); return B
def koy_():
    B = Builder(); r = random.Random(4); bz = boya('#f1ece0', 'siva'); kr = boya('#e8dcc4', 'siva')
    for i, z in enumerate((-2, -13.5, -25, -36.5, -48)): ev(B, -11.6, z, pi / 2, 9.6, 7.4, 1 + (i % 2 == 0), 3.0, z1(-11.6, z), MO if i % 3 == 1 else (bz, kr)[i % 2], (bz, kr)[i % 2], .7 if i % 2 == 0 else 0, i, .8, True, i % 2 == 0, True)
    for i, z in enumerate((-44, -55.5)): ev(B, 11.4, z, -pi / 2, 9.4, 7.2, 1 + i % 2, 3.0, z1(11.4, z), (kr, bz)[i % 2], (bz, kr)[i % 2], .7 if i else 0, 9 + i, .8, True, True, True)
    [kup(B, x, z, z1(x, z), .8, .32) for x, z in ((-6.9, -7.6), (-6.9, -19), (6.9, -49.6), (-6.9, -42))]; cardak(B, 14, -66, 0, z1(14, -66), 6, 4, 0)
    # liman: taş rıhtım, sandallar
    B.box(G1, (-56, -.75, -92), (12, 1.6, 7)); [tekne(B, x, z, w, -1.55, 5.2, c, True, i == 1) for i, (x, z, w, c) in enumerate(((-66, -84, .3, '#3f6f8f'), (-67, -96, -.2, '#a8432f'), (-58, -101, 1.4, '#e8e4d8')))]; levha(B, -44, -88.6, -pi / 2, z1(-44, -88.6), 'ANTİK|LİMAN'); return B
def uzak():
    U = Builder(); suduzlem(U, -1.6); r = random.Random(2); K = 0
    while K < 230:
        x, z = r.uniform(-1000, 1000), r.uniform(170, 1100)
        if abs(x) < 80 and z < 240: continue
        K += 1; k = r.choice((2, 3, 3, 4, 5)); evuzak(U, x, z, r.uniform(-.3, .3), r.uniform(12, 24), 12, k, 3, z1(x, z) - .3, boya('#f0ebe0'), boya('#e9dfcc'), K, duz=True)
    return U
def model(): return {'kapi': kapi_(), 'agora': agora_(), 'tiyatro': tiyatro_(), 'tapinak': tapinak_(), 'koy': koy_(), 'uzak-koy': uzak()}
def serp(r):
    L = []; kap = lambda x, z: (abs(x) < 15 and 12 < z < 116) or (abs(x - AG[0]) < 26 and abs(z - AG[1]) < 26) or math.hypot(x - 48, z) < RT + 1.5 or (21 < x < 75 and 0 < z < 24) or (-52 < x < -12 and 48 < z < 84) or (abs(x + 15) < 11 and -126 < z < -90) or (abs(x - 17) < 11 and -131 < z < -89) or (-36 < x < -4 and -87 < z < -66) or (abs(abs(x) - 11.5) < 6 and -62 < z < 5) or math.hypot(x - 38, z + 98) < 7.4 or (-34 < x < -19 and 110 < z < 146) or (108 < z < 116 and abs(x) < 30)
    bos = lambda x, z: not kap(x, z) and float(yk_(np.array(x), np.array(z))) > .7 and z1(x, z) > -.4
    for _ in range(6400): x, z = r.uniform(-70, 96), r.uniform(-142, 152); bos(x, z) and L.append((r.choice(('kuruot', 'ot', 'ot', 'cicek')), x, z, r.uniform(.22, .6), r.uniform(.9, 1.1)))
    for _ in range(260): x, z = r.uniform(-120, 130), r.uniform(-136, 165); bos(x, z) and float(yk_(np.array(x), np.array(z))) > 3 and L.append((r.choice((7, 7, 11, 14, 10, 7)), x, z, r.uniform(1.0, 2.2) if r.random() < .55 else r.uniform(4, 7.5), 1))
    for _ in range(700): x, z = r.uniform(-520, 520), r.uniform(60, 560); (abs(x) > 100 or z > 165) and z1(x, z) > -.3 and L.append((r.choice((11, 5, 12, 10, 14)), x, z, r.uniform(4, 9), .92))
    return L
DURAK = [('cesme', -14, 0, 128), ('ana-kapi', 0, 0, 119), ('cadde', 0, 0, 74), ('muze', -23, 0, 66), ('agora', AG[0] - 12, 0, AG[1]), ('tiyatro', 48, 0, 1), ('kemer', -4, 0, 27), ('apollon', -5, 0, -88), ('liman', -48, 0, -92)]
