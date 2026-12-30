"""Hatay Arkeoloji Müzesi (Antakya): giriş, Tayinat avlusu, mozaik galerisi, çukur tabanlı Daphne evleri salonu ve Antakya Lahdi'nin karanlık odası.
Kaynak: docs/YENILEME-AKDENIZ.md. Salonların havası, sütunlar, korkuluklar ve eserlerin sergilenişi 2023 öncesi fotoğraflardan; plan, uzaklıklar ve cephe temsilîdir. Mozaikler ve kabartmalar elle yapılmış sadeleştirmelerdir. Kuzey = -z varsayılmıştır."""
from akd_kit import *
IMG = {'iskelet': 2.3 / 1.55, 'dionysos': 1.9 / 2.2, 'deniz': 3.6 / 2.1, 'soteria': 1, 'kemgoz': 1.8 / 1.45, 'geo1': 1152 / 1408, 'geo2': 1408 / 1024, 'geo3': 1, 'stelyazi': .4}
for _a in IMG: gy.TILE['img:' + _a] = 1.0; gy.MATS['img:' + _a] = ('#d6ccb8', .8, 0)
gy.MATS['img:stelyazi'] = ('#6f7472', .92, 0); gy.TILE['img:d-cakiltas'] = 2.0; gy.MATS['img:d-cakiltas'] = ('#8a7a62', .85, 0); CK = 'img:d-cakiltas'
YASAK = {'koyu', 'cam'}; BY = boya('#e9e6df', 'siva'); LC = boya('#4a5a70', 'siva'); ZY = boya('#626a58', 'siva'); KR = boya('#a48a7c', 'siva'); KY = boya('#1f2024', 'siva'); TV = boya('#d9d8d3', 'siva'); TK = boya('#3b3d42', 'siva')
SI = boya('#26262a', 'siva'); BZ = boya('#7f8384', 'tas'); BK = boya('#8b8b88', 'tas'); MR = boya('#d8cdb8', 'mermer'); MG = boya('#c4c4c2', 'mermer'); CB = boya('#dcd7cc', 'siva'); CK2 = boya('#8c8a86', 'siva'); AH = boya('#94704e', 'siva'); KT = boya('#f2d2ae', 'eski-ahsap'); GV = boya('#ffe0ba', 'eski-ahsap'); HR = boya('#cdb79a', 'siva'); HT = boya('#d2c3a4', 'tas'); CL = '#7d868c'; CLK = '#30353b'; KL = boya('#cbc7be', 'doseme'); AS = boya('#8d8b88', 'koyutas')
L, T, M, D, X = (-9, 9, 7, 14, 4.2), (-9, 9, -7, 7, 5.6), (-9, 30, -14, -7, 5.0), (9, 30, -7, 9, 7.4), (9, 21, 9, 17, 4.4); CUK = (11.6, 27.4, -4.6, 6.6, -1.4)
KAPI = [('z', 14, -1.5, 1.5, 2.7), ('z', 7, -1.7, 1.7, 3.0), ('z', -7, -7.6, -5.2, 3.0), ('z', -7, 9.55, 11.25, 3.0), ('z', -7, 27.7, 29.4, 3.0), ('z', 9, 14.2, 16.2, 2.8), ('x', 9, 10.7, 12.7, 2.8)]
PEN = [('z', 14, -7.4, -2.2, 3.1), ('z', 14, 2.2, 7.4, 3.1)]
DIS = [(-9.2, 14.2), (8.8, 14.2), (8.8, 17.2), (21.2, 17.2), (21.2, 9.2), (30.2, 9.2), (30.2, -14.2), (-9.2, -14.2)]
BAS = (0, .02, 24.5, 0); SINIR = [(-15, 28), (-15, 14.6), (-8.9, 14.6), (-8.9, -13.9), (29.9, -13.9), (29.9, 8.9), (20.9, 8.9), (20.9, 16.9), (9.1, 16.9), (9.1, 14.6), (8.6, 17.6), (24, 17.6), (24, 28)]
SINIR = [(-15, 28), (-15, 14.4), (-8.9, 14.4), (-8.9, -13.9), (29.9, -13.9), (29.9, 8.9), (20.9, 8.9), (20.9, 16.9), (9.1, 16.9), (9.1, 13.9), (8.6, 13.9), (8.6, 28)]
YOL = [([(-60, 31), (70, 31)], 7.5), ([(0, 27), (0, 15)], 9)]; EG, yk_ = yolag(YOL); KROKI = (-13, 33, -17, 28); TAVAN = 3.05; ADIM = .2
ISIK = {'salon': (4096, 30), 'daphne': (4096, 30), 'eser': (4096, 34), 'dis': (4096, 20)}; GUNES = ((-.35, .7, .62), 3.0, (1, .955, .87))
SC, NT = (1, .86, .66), (1, .95, .87)
LAMBA = [(x, 3.6, 10.5, 150, NT, .6) for x in (-5.5, 0, 5.5)] + [(x, 4.9, z, 150, SC, .6) for x in (-5, 0, 5) for z in (-3.6, 3.4)] + [(x, 4.3, -10.6, 125, NT, .6) for x in (-6, -.5, 5, 10.5, 16, 21.5, 27)] + [(x, 5.6, z, 230, SC, .7) for x in (13.5, 19.5, 25.5) for z in (-2.8, 4.6)] + [(13.2, 2.9, 10.3, 70, SC, .25), (17.2, 2.9, 10.3, 70, SC, .25), (15.2, 3.7, 16.2, 62, SC, .3), (-3.5, 3.6, 3.7, 40, SC, .1), (3.5, 3.6, 3.7, 40, SC, .1), (4.1, 2.9, .6, 26, SC, .2), (-4.4, 2.6, 1.5, 22, SC, .2), (10.2, 3.9, 11.7, 14, NT, .3)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); r = np.hypot(x - 8, z); u = yumusak((r - 60) / 260); d = np.maximum(x * .75 + z * .66 - 500, 0)   # Habib-i Neccar yamacı güneydoğuda
    return -.03 + .5 * u * fgur(x * .02, z * .02, 0, 3) + yumusak(d / 900) * 330 * (.55 + .7 * fgur(x * .0021, z * .0021, 0, 8)) + 40 * yumusak((r - 1300) / 1500) * (.5 + fgur(x * .0012, z * .0012, 0, 5))
z1 = sf(zemin); renk = akrenk(yk_, None, .5, ot=('#8a9a55', '#a9a565'), tas='#b5a78c', uz=('#7f8f5c', 200, 460), kayak=(.8, .12)); ARAZI = dict(cx=8, cz=4, yari=70, R=2800, n=320, mal='cim', isik=90)
def araziKes(x, z): return ((x > -9.1) & (x < 30.1) & (z > -14.1) & (z < 9.1)) | ((x > -9.1) & (x < 8.9) & (z < 14.1) & (z > 0)) | ((x > 8.7) & (x < 21.1) & (z < 17.1) & (z > 0))
def ic_(R): x0, x1, z0, z1_, h = R; return x0 + .2, x1 - .2, z0 + .2, z1_ - .2, h
def delik(R, pay=0):
    """odanın dört duvarındaki kapı ve pencereler, yerel duvar ölçüsüyle"""
    x0, x1, z0, z1_, h = ic_(R); A = {k: [] for k in 'nsew'}
    for (e, c, a, b, H), y0 in [(k, 0) for k in KAPI] + [(k, .35) for k in PEN]:
        f = lambda p, q: dict(x0=p, x1=q, y0=y0, y1=H, b='duz')
        if e == 'z' and x0 < a and b < x1: abs(c - R[2]) < .01 and A['n'].append(f(a - x0, b - x0)); abs(c - R[3]) < .01 and A['s'].append(f(x1 - b, x1 - a))
        if e == 'x' and z0 < a and b < z1_: abs(c - R[0]) < .01 and A['w'].append(f(z1_ - b, z1_ - a)); abs(c - R[1]) < .01 and A['e'].append(f(a - z0, b - z0))
    return A
def serit(B, R, xs, zs, w, l, tav=.0):
    """tavandaki beyaz ışık şeritleri"""
    for x in xs:
        for z in zs: B.box('isik-beyaz', (x, R[4] - .02, z), (w, .06, l)); [B.box(CLK, (x + s * (w / 2 + .03), R[4] - .035, z), (.05, .1, l + .1)) for s in (-1, 1)]
def cita(B, P, y=0, h=1.05, ust=AH, cam=True):
    """çelik dikmeli, ahşap küpeşteli korkuluk"""
    for a, b in zip(P, P[1:]):
        l = math.hypot(b[0] - a[0], b[1] - a[1]); n = max(1, round(l / 1.35)); yaw = math.atan2(-(b[1] - a[1]), b[0] - a[0]); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); B.box(ust, (m[0], y + h, m[1]), (l + .06, .05, .09), (0, yaw, 0)); [B.tube(CL, [(a[0], y + q, a[1]), (b[0], y + q, b[1])], .012, 5) for q in ((.2, .42, .64, .86) if cam else (.5,))]
        for i in range(n + 1): B.box(CL, (a[0] + (b[0] - a[0]) * i / n, y + h / 2, a[1] + (b[1] - a[1]) * i / n), (.05, h, .03), (0, yaw, 0))
def pano(B, ad, x, z, yaw, y, w, kal=.07, kenar=.09, zem=HR):
    """duvara asılı mozaik: harç yatağı ve dar kenar; alt kenar y'de"""
    h = w / IMG[ad]; B.push(yercer(x, z, yaw)); B.box(zem, (0, y + h / 2, kal / 2), (w + 2 * kenar, h + 2 * kenar, kal)); B.face('img:' + ad, [(-w / 2, y, kal + .012), (w / 2, y, kal + .012), (w / 2, y + h, kal + .012), (-w / 2, y + h, kal + .012)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, y, 99)); B.pop()
def etiket(B, x, z, yaw, y=1.1, w=.42, h=.3): B.push(yercer(x, z, yaw)); B.box(BY, (0, y, .012), (w, h, .022)); [B.box(TK, (-.03 * (i == 2), y + .07 - i * .05, .026), (w * (.7 - .15 * (i == 2)), .014, .005)) for i in range(3)]; B.pop()
def yerde(B, ad, x0, x1, z0, z1_, y, don=0):
    u = [(0, 0), (1, 0), (1, 1), (0, 1)]; u = u[don:] + u[:don]; B.face('img:' + ad, [(x0, y, z1_), (x1, y, z1_), (x1, y, z0), (x0, y, z0)], u, toward=V(x0, 99, z0))
def salon():
    B = Builder(); r = random.Random(4)
    for R, duv, zem, tav, sup in ((L, BY, boya('#cfcac1', 'mermer-doseme'), TV, TK), (T, KR, CK, TV, TK), (M, ZY, boya('#c7c0b4', 'mermer-doseme'), TV, SI), (X, KY, boya('#3a3a3e', 'mermer-doseme'), KY, None)):
        x0, x1, z0, z1_, h = ic_(R); oda(B, x0, x1, z0, z1_, 0, h, duv, zem, tav, delik(R), sup)
    for e, c, a, b, H in KAPI:   # geçişlerin kasası ve eşiği
        Y = [((a + b) / 2, H - .03, c, b - a, .06), (a + .03, H / 2, c, .06, H), (b - .03, H / 2, c, .06, H)]; k = .44
        for p, y, q, w, hh in Y: B.box(CLK, (p, y, q) if e == 'z' else (q, y, p), (w, hh, k) if e == 'z' else (k, hh, w))
        yatay(B, boya('#8f8b84', 'mermer-doseme'), [(a, c - .2), (b, c - .2), (b, c + .2), (a, c + .2)] if e == 'z' else [(c - .2, a), (c + .2, a), (c + .2, b), (c - .2, b)], .0)
    serit(B, L, (-5.5, 0, 5.5), (10.5,), .28, 4.6); serit(B, T, (-5, 0, 5), (-3.4, 3.4), .26, 4.4); serit(B, M, (-6, -.5, 5, 10.5, 16, 21.5, 27), (-10.5,), .26, 4.6)
    [B.box(TV, (x, 5.35, 0), (.3, .5, 13.5)) for x in (-7.4, -2.5, 2.5, 7.4)]; [B.box(CLK, (15.2 + s * 1.6, 4.2, 12.6), (.05, .05, 5)) for s in (-1, 1)]; [(B.cyl(CLK, (15.2 + s * 1.6, 4.08, z), .06, .2, 10), B.cyl('isik-sari', (15.2 + s * 1.6, 3.975, z), .045, .012, 10)) for s in (-1, 1) for z in (11, 12.2, 14.4)]
    # giriş: danışma bankosu, harita panosu, oturma, Amuk Ovası vitrinleri
    B.box(KT, (-5.6, .52, 10.2), (3.2, 1.04, .7)); B.box(BY, (-5.6, 1.07, 10.2), (3.4, .06, .86)); B.box(CLK, (-6.2, 1.28, 10.1), (.55, .34, .04), (-.12, 0, 0)); B.box(CLK, (-6.2, 1.12, 10.1), (.2, .05, .16)); B.push(yercer(-8.78, 10.4, pi / 2)); B.box(boya('#d9cfb6', 'siva'), (0, 1.95, .03), (4.4, 1.9, .05))
    U = lambda *p: [(x, 1.95 + y) for x, y in p]; [B.face(boya(c, 'siva'), [(x, y, z) for x, y in q], toward=V(0, 2, 99)) for c, q, z in (('#8fb0bb', U((-2.1, -.85), (-1.1, -.85), (-.8, -.2), (-1.3, .3), (-.9, .85), (-2.1, .85)), .06), ('#b9b07c', U((.2, -.4), (1.1, -.5), (1.5, .1), (1.0, .6), (.3, .4)), .06), ('#8a9f8f', U((.6, -.1), (.9, -.15), (1.0, .15), (.75, .25)), .066))]; B.tube(boya('#6b93a6', 'siva'), [(.75, 2.0, .066), (.3, 1.75, .066), (-.2, 1.55, .066), (-.85, 1.5, .066)], .018, 4); [B.cyl(boya('#9a3b2c', 'siva'), (x, 1.95 + y, .07), .05, .02, 10, (pi / 2, 0, 0)) for x, y in ((.45, .1), (.62, .22), (-.1, -.25), (1.2, .3))]; B.pop()
    for x, z, y in ((4.4, 12.6, pi), (-3.2, 12.6, pi)): bank(B, x, z, y, 0, 2.0, CLK)
    for i, (x, tp, ic, w) in enumerate(((3.6, 'kup', ('seramik', 'tugla', boya('#c8a27a', 'seramik')), 1.8), (6.6, 'kase', (boya('#a97a52', 'seramik'), boya('#d6c3a0', 'seramik')), 1.8))): vitrin(B, x, 7.62, 0, 0, w, 1.15, .7, ic, tp, i + 3); etiket(B, x, 7.2, 0, 2.55, 1.5, .5)
    vitrin(B, 8.35, 9.2, -pi / 2, 0, 1.7, 1.0, .7, boya('#b58a62', 'kerpic'), 'tablet', 8)
    # Tayinat avlusu: kuzeyde basamaklı eyvan, ahşap sütunlar, ateşli duvar panosu
    [B.box(boya('#cdc3b0', 'tas'), (0, .16 * (3 - i) / 2 - .02, -5.7 + .16 * i * 1.6), (7.0 - .02 * i, .16 * (3 - i) + .04, 2.1 + .02 * i)) for i in range(3)]
    for s in (-1, 1):
        B.cyl(BK, (s * 2.2, .62, -5.5), .5, .3, 24); B.lathe(BK, [(.5, 0), (.55, .06), (.5, .12), (.42, .16), (.42, .24), (.36, .3), (0, .3)], (s * 2.2, .76, -5.5), 24); B.lathe(GV, [(.33, 0), (.31, 1.6), (.3, 4.55)], (s * 2.2, 1.05, -5.5), 18)
        B.box(KT, (s * 3.3, 2.85, -6.55), (.5, 4.75, .46))
    B.box(KT, (0, 5.1, -5.55), (7.0, .34, .5)); B.box(SI, (0, 2.45, -6.74), (6.0, 3.9, .06)); [B.box(boya(c, 'siva'), (0, 2.2 + y, -6.69 + .006 * i), (w, h, .03)) for i, (w, h, y, c) in enumerate(((2.4, 3.1, .1, '#3a3330'), (1.7, 2.6, 0, '#57463a'), (1.05, 1.9, -.1, '#7a573c')))]
    kabart_ = [(-.0, .1, .0, .5, .26, .05, .05), (-.16, .1, -.2, .34, .14, .03, .05), (.17, .1, .22, .38, .14, .03, .05)]; B.push(tr(0, 1.35, -6.66)); kabart(B, 'isik-sari', .9, .8, 16, 14, kabart_, bos=True); B.pop()
    for i, (z, tp, ic) in enumerate(((-3.9, 'kup', ('seramik', boya('#6f5a48', 'seramik'))), (-1.3, 'kase', ('bronz', 'seramik')), (1.3, 'tablet', boya('#a98662', 'kerpic')), (3.9, 'levha', BK))): vitrin(B, 8.38, z, -pi / 2, 0, 1.9, 1.1, .72, ic, tp, i + 21)
    B.box(boya('#b59c80', 'siva'), (-8.62, .7, .2), (.36, 1.4, 4.4)); [B.box(BZ, (-8.38, .55, -1.5 + .86 * i), (.18, 1.06, .82)) for i in range(5)]; etiket(B, -8.78, -4.0, pi / 2, 1.7, 1.2, 1.5); etiket(B, -8.78, 4.4, pi / 2, 1.7, 1.2, 1.5)
    # mozaik yolu
    zk = -13.78; [pano(B, a, x, zk, 0, y, w) for a, x, y, w in (('dionysos', -5.6, .95, 2.3), ('deniz', .2, 1.0, 4.2), ('kemgoz', 5.8, 1.1, 2.2), ('soteria', 10.6, .9, 2.6), ('geo2', 16.2, .95, 3.6), ('geo1', 21.6, .9, 2.4), ('geo3', 26.4, .9, 2.7))]; [etiket(B, x, zk, 0, 1.25) for x in (-3.9, 2.9, 7.4, 12.5, 18.6, 23.4, 28.3)]; pano(B, 'geo2', .8, -7.22, pi, .95, 3.6); pano(B, 'geo3', 19.4, -7.22, pi, .9, 2.7); etiket(B, 3.2, -7.22, pi, 1.25); etiket(B, 21.3, -7.22, pi, 1.25)
    # iskelet: alçak, izleyiciye eğik kaide
    B.push(tr(5.2, 0, -10.4)); B.box(SI, (0, .1, 0), (3.1, .2, 2.4)); e = .24; w, h = 2.7, 2.7 / IMG['iskelet']; B.push(tr(0, .5, 0) @ rx(e)); B.box(HR, (0, -.05, 0), (w + .16, .1, h + .16)); B.box(SI, (0, -.18, 0), (w - .1, .2, h - .1)); yerde(B, 'iskelet', -w / 2, w / 2, -h / 2, h / 2, .012); B.pop(); B.box(SI, (0, .26, -.4), (2.4, .4, 1.0)); cita(B, [(-1.75, 1.35), (1.75, 1.35)], 0, .42, CL, False); cita(B, [(-1.75, 1.35), (-1.75, -1.35)], 0, .42, CL, False); cita(B, [(1.75, -1.35), (1.75, 1.35)], 0, .42, CL, False); B.push(tr(1.25, .0, 1.62)); B.pop(); B.pop()
    for x in (-3.0, 13.6, 23.6): bank(B, x, -10.4, 0 if x > 0 else pi / 2, 0, 2.2, CLK)
    return B
def daphne():
    B = Builder(); x0, x1, z0, z1_, h = ic_(D); a, b, c, d, Y = CUK; A = delik(D); oda(B, x0, x1, z0, z1_, 0, h, LC, None, TK, A, SI)
    dz = boya('#b9b3a8', 'mermer-doseme'); [yatay(B, dz, [(p, r_), (q, r_), (q, s), (p, s)], 0) for p, q, r_, s in ((x0, x1, z0, c), (x0, x1, d, z1_), (x0, a, c, d), (b, x1, c, d))]
    yatay(B, boya('#d6c3a2', 'toprak'), [(a, c), (b, c), (b, d), (a, d)], Y)
    for p, q in (((b, c), (a, c)), ((a, d), (b, d)), ((a, c), (a, d)), ((b, d), (b, c))): Mx, l = cerceve(p, q); B.push(Mx @ tr(0, 0, 0)); duvar(B, HT, l, Y, 0, [], arka=1); B.pop()
    cita(B, [(a - .12, c - .12), (b + .12, c - .12), (b + .12, d + .12), (a - .12, d + .12), (a - .12, c - .12)]); [B.box(CLK, ((a + b) / 2, .04, z), (b - a + .3, .08, .1)) for z in (c - .12, d + .12)]; [B.box(CLK, (x, .04, (c + d) / 2), (.1, .08, d - c + .14)) for x in (a - .12, b + .12)]
    y = Y + .03   # yeniden kurulan evin tabanları: ortada sütunlu avlu, iki yanda odalar
    yerde(B, 'soteria', 17.2, 21.4, -.9, 3.3, y); yerde(B, 'geo1', 12.2, 15.2, -3.9, -.24, y + .002); yerde(B, 'geo3', 12.2, 15.2, 1.6, 4.6, y); yerde(B, 'geo2', 23.6, 27.0, -3.6, -1.1, y); yerde(B, 'deniz', 23.4, 27.1, 1.8, 3.96, y)
    r = random.Random(7)
    for p, q, hh in (((15.75, -4.4), (15.75, -1.2), .55), ((15.75, .9), (15.75, 6.4), .6), ((22.8, -4.4), (22.8, -.6), .5), ((22.8, 1.0), (22.8, 5.6), .62), ((11.8, .7), (15.4, .7), .5), ((23.2, .6), (27.2, .6), .5), ((17.0, 5.6), (21.6, 5.6), .45)): iritas(B, HT, p, q, hh, .5, r.randint(1, 99), y=Y, sira=2, boy=.9)
    for x, z, k in ((16.7, -1.5, 5.0), (21.9, -1.5, 5.0), (16.7, 3.9, 5.0), (21.9, 3.9, 5.0), (12.6, 5.8, 1.5), (26.4, 5.4, 2.1)): kolon(B, MG, x, z, Y, 5.0, .25, 'korint', True, False, 20, kir=None if k > 4 else k, kai=.3)
    for x, z in ((14.4, 5.4), (25.0, 5.6)): B.lathe(HT, [(.2, 0), (.24, .1), (.2, .55), (.26, .62), (0, .62)], (x, Y, z), 16)
    kup(B, 18.0, 5.0, Y, .8, .26); kup(B, 20.2, -4.0, Y, .6, .2)
    # tavandan sarkan çelik makas ve ışıklar
    for x in (14.9, 23.7):
        [B.box(CLK, (x, yy, 1.0), (.16, .16, 15.4)) for yy in (5.5, 6.7)]; n = 10
        for i in range(n): za, zb = -6.7 + 15.4 * i / n, -6.7 + 15.4 * (i + 1) / n; B.tube(CLK, [(x, 5.5 if i % 2 else 6.7, za), (x, 6.7 if i % 2 else 5.5, zb)], .045, 5); B.box(CLK, (x, 6.1, zb), (.07, 1.2, .07)); i % 3 == 1 and B.box(CLK, (x, 7.05, zb), (.06, .7, .06))
        for z in (-4.4, -1.4, 1.6, 4.6, 7.0): B.cyl(CLK, (x, 5.3, z), .09, .26, 12); B.cyl('isik-sari', (x, 5.165, z), .07, .012, 12)
    # arkadan aydınlatılmış duvar mozaikleri
    for ad, x, z, yaw, w in (('geo1', 29.78, -2.6, -pi / 2, 2.6), ('geo3', 29.78, 2.4, -pi / 2, 3.0), ('geo2', 12.0, 8.78, pi, 3.2), ('geo3', 19.4, 8.78, pi, 2.6), ('kemgoz', 25.0, 8.78, pi, 2.6), ('geo1', 9.22, 3.4, pi / 2, 2.4), ('geo2', 9.22, -1.6, pi / 2, 3.4), ('soteria', 15.4, -6.78, 0, 2.4), ('geo2', 21.0, -6.78, 0, 3.6)): pano(B, ad, x, z, yaw, 1.25, w)
    return B
# ---- eserler
def kisi(x, y, s, d=1, el=((.08, .74, .2, .6), (-.08, .74, -.14, .54)), h=.05, sap=True):
    S = lambda *q: [(x + d * a * s, y + b * s, x + d * c * s, y + e * s, r * s, t * s, h * k) for a, b, c, e, r, t, k in q]
    return S((0, .89, .02, .9, .08, .07, 1.25), (.08, .87, .1, .86, .03, .02, 1.1), (.05, .82, .06, .78, .05, .03, 1.2), (-.05, .93, -.1, .82, .07, .05, 1.0), (0, .62, 0, .76, .1, .12, 1), (0, .6, 0, .2, .1, .13, .85), (-.07, .06, .04, .045, .035, .028, .9), (.06, .06, .17, .045, .035, .028, .9), (-.1, .46, .1, .46, .03, .03, 1.15)) + ([] if not sap else S((0, .97, .0, 1.12, .075, .015, 1.1))) + S(*[(a, b, c, e, .038, .03, 1.25) for a, b, c, e in el])
def stel(B, x, z, yaw, tohum=0, d=1):
    """Arsuz steli: 2,2 m bazalt; önde kanatlı güneş altında Fırtına Tanrısı ve kralın eli, yanlarda yazı satırları"""
    B.push(yercer(x, z, yaw)); B.box(SI, (0, .14, 0), (1.15, .28, 1.0)); W, H, D_ = .62, 2.1, .4; g = Builder; dy = .28; n = 26
    P = [(.5 * W * (1 if t < .78 else math.sqrt(max(.0, 1 - ((t - .78) / .235) ** 2)) * .72 + .28), dy + H * t) for t in np.linspace(0, 1, n)]
    for (w0, y0), (w1, y1) in zip(P, P[1:]):
        for s in (-1, 1): B.face(BZ, [(s * w0, y0, D_ / 2), (s * w0, y0, -D_ / 2), (s * w1, y1, -D_ / 2), (s * w1, y1, D_ / 2)], toward=V(s * 99, y0, 0), smooth=True)
        B.face(BZ, [(-w0, y0, -D_ / 2), (w0, y0, -D_ / 2), (w1, y1, -D_ / 2), (-w1, y1, -D_ / 2)], toward=V(0, y0, -99)); B.face(BZ, [(-w0, y0, D_ / 2), (w0, y0, D_ / 2), (w1, y1, D_ / 2), (-w1, y1, D_ / 2)], toward=V(0, y0, 99))
    w1, y1 = P[-1]; B.face(BZ, [(-w1, y1, D_ / 2), (w1, y1, D_ / 2), (w1, y1, -D_ / 2), (-w1, y1, -D_ / 2)], toward=V(0, 99, 0))
    for s in (-1, 1): B.face('img:stelyazi', [(s * (W / 2 + .004), dy + .15, s * .17), (s * (W / 2 + .004), dy + .15, -s * .17), (s * (W / 2 + .004), dy + 1.62, -s * .17), (s * (W / 2 + .004), dy + 1.62, s * .17)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(s * 99, 1, 0))
    K = [(0, 1.88, 0, 1.885, .06, .06, .05), (0, 1.88, 0, 1.885, .025, .025, .075)] + [(s * .07, 1.88 - .02 * i, s * (.24 - .03 * i), 1.90 - .035 * i, .018, .01, .045) for s in (-1, 1) for i in range(4)] + [(.0, 1.88, .052 * cos(t), 1.88 + .052 * sin(t), .012, .012, .065) for t in np.arange(8) * pi / 4]
    K += kisi(-.12 * d, .27, 1.26, d, ((.07, .75, .15, .6), (-.06, .75, -.11, .96)), .085) + kisi(.165 * d, .27, 1.1, -d, ((.07, .75, .11, .70), (-.07, .75, -.09, .52)), .08, False) + [(-.27 * d, 1.42, -.23 * d, 1.5, .014, .03, .06), (-.29, .28, .29, .28, .025, .025, .05)] + [(-.24 + .08 * i, .06, -.24 + .08 * i, .2, .014, .014, .035) for i in range(7)]
    B.push(tr(0, dy, D_ / 2 - .004)); kabart(B, BZ, .60, 2.0, 84, 280, K, bos=True); B.pop(); B.pop()
def kralheykel(B, x, z, yaw):
    """Şuppiluliuma: gür kıvırcık saçlı dev büst; bir elinde mızrak sapı, ötekinde başak"""
    B.push(yercer(x, z, yaw)); B.box(SI, (0, .04, 0), (2.0, .08, 1.7)); B.box(SI, (0, .5, 0), (1.25, .86, .95)); B.box(BY, (0, .72, .55), (.9, .03, .3), (.7, 0, 0)); B.push(tr(0, .92, 0))
    K = [((0, .1, 0), (0, .45, 0), .34, .36), ((-.12, .1, 0), (.12, .1, 0), .30, .30), ((-.26, .52, -.02), (.26, .52, -.02), .2, .2), ((0, .5, .06), (0, .62, .06), .27, .2), ((0, .7, .02), (0, .8, .04), .16, .17), ((0, .84, .08), (0, 1.02, .09), .175, .215), ((0, .81, .13), (0, .85, .14), .11, .12)]
    for s in (-1, 1): K += [((s * .42, .5, -.02), (s * .47, .2, .06), .13, .115), ((s * .47, .2, .06), (s * .3, .24, .33), .105, .085), ((s * .27, .24, .36), (s * .235, .3, .37), .085, .08), ((s * .21, .96, .08), (s * .22, .90, .08), .045, .035), ((s * .09, .93, .17), (s * .09, .9, .17), .075, .07), ((s * .27, .06, .36), (s * .27, .62, .36) if s < 0 else (s * .27, .52, .38), .035, .03 if s < 0 else .05)]
    K += [((.30 * cos(t), 1.10 + .075 * max(0, sin(t)), .02 + (.30 if sin(t) < 0 else .255) * sin(t)), (.24 * cos(t), 1.24, .02 + .24 * sin(t)), .085, .10) for t in np.linspace(0, 2 * pi, 15)[:-1]] + [((0, 1.2, .02), (0, 1.27, .02), .27, .22)] + [((.15 * cos(t), .79 + .0 * t, .13 + .12 * sin(t)), (.15 * cos(t + .3), .79, .13 + .12 * sin(t + .3)), .05, .05) for t in np.linspace(.15, pi - .45, 8)]
    heykel(B, BK, K, .024, .035, .002, 3)
    def alan(p): return -.0175 * math.log(sum(math.exp(-(np.linalg.norm(p - V(*a) - (V(*b) - V(*a)) * (u := min(1, max(0, float((p - V(*a)) @ (V(*b) - V(*a))) / max(1e-9, float((V(*b) - V(*a)) @ (V(*b) - V(*a))))))) ) - (r1 + (r2 - r1) * u)) / .0175) for a, b, r1, r2 in K))
    def yuzey(aci, y):   # başın ekseninden dışa doğru gerçek yüzey
        d = V(sin(aci), 0, cos(aci)); lo, hi = .02, .5
        for _ in range(16): m = (lo + hi) / 2; lo, hi = (m, hi) if alan(V(0, y, .08) + d * m) < 0 else (lo, m)
        return lo
    def fz(x, y): R = yuzey(0, y); return .08 + math.sqrt(max(0, R * R - x * x))
    Y = [((0, 1.0, fz(0, 1.0) + .008), (0, .925, fz(0, .92) + .034), .018, .03), ((-.022, .915, fz(0, .915) + .012), (.022, .915, fz(0, .915) + .012), .017, .017), ((-.045, .872, fz(.045, .87) + .004), (.045, .872, fz(.045, .87) + .004), .013, .013), ((-.036, .846, fz(.036, .846) + .004), (.036, .846, fz(.036, .846) + .004), .014, .014)] + [((s * .03, 1.05, fz(.03, 1.05) + .006), (s * .13, 1.052, fz(.13, 1.052) + .006), .015, .012) for s in (-1, 1)]
    heykel(B, BK, Y, .0095, .012, .001, 8)
    for q in range(3):   # sakal bukleleri
        n = (13, 12, 9)[q]
        for i in range(n):
            t = (i - (n - 1) / 2) / n * (2.5 - .35 * q); y = .865 - .043 * q + .055 * abs(t) ** 2 * .5; R = yuzey(t, y) + .004; c = V(R * sin(t), y, .08 + R * cos(t)); nn = V(sin(t), -.25 * q, cos(t)); e1 = V(cos(t), 0, -sin(t)); e2 = np.cross(nn, e1)
            if q or abs(t) > .42: B.tube(BK, [tuple(c + (e1 * cos(k) + e2 * sin(k)) * (.022 - .0036 * k)) for k in np.linspace(0, 5, 8)], .0085, 4)
    for j, (yy, R, n) in enumerate(((1.10, .392, 17), (1.20, .378, 15), (1.30, .325, 12), (1.385, .235, 8), (1.445, .12, 4))):   # saç bukleleri
        for i in range(n):
            t = 2 * pi * (i + .5 * (j % 2)) / n; on = max(0, sin(t)) * (j == 0); yy_, R_ = yy + .075 * on, R - .045 * on; nn = V(cos(t), (0, .12, .55, 1.1, 2.2)[j], sin(t)); nn = nn / np.linalg.norm(nn); e1 = V(-sin(t), 0, cos(t)); e2 = np.cross(nn, e1); c = V(R_ * cos(t), yy_, .02 + R_ * sin(t)) + nn * .008; B.tube(BK, [tuple(c + (e1 * cos(q) + e2 * sin(q)) * (.043 - .0062 * q)) for q in np.linspace(0, 5.6, 11)], .0115, 4)
    for s in (-1, 1):
        B.push(tr(s * .085, .995, fz(.085, .995) - .024) @ ry(s * .28)); B.push(sc_(1.15, .8, .5)); B.lathe(boya('#f3efe4', 'mermer'), [(0, -.045), (.032, -.032), (.045, 0), (.032, .032), (0, .045)], (0, 0, .02), 14); B.pop(); B.cyl('koyu', (0, 0, .0325), .017, .012, 14, (pi / 2, 0, 0)); B.tube(BK, [(.055 * cos(q), .039 * sin(q), .022) for q in np.linspace(0, 2 * pi, 15)], .008, 4); B.pop()
    B.tube(BK, [(.30 * cos(t), .655 - .12 * sin(t), .10 + .235 * sin(t)) for t in np.linspace(.0, pi, 13)], .018, 6)
    [B.push(tr(.27 + .025 * q, .50 + .035 * i, .395)) or B.lathe(BK, [(0, -.03), (.016, 0), (0, .035)], (0, 0, 0), 6) or B.pop() for i in range(6) for q in (-1, 1)]; B.pop(); B.pop()
def sc_(a, b, c): m = np.eye(4); m[0, 0], m[1, 1], m[2, 2] = a, b, c; return m
def ciftaslan(B, x, z, yaw):
    """Tayinat'ın çift aslanlı sütun kaidesi ve üstündeki ahşap sütun"""
    B.push(yercer(x, z, yaw)); B.box(boya('#c9bfae', 'mermer-doseme'), (0, .12, .1), (2.7, .24, 3.0)); B.push(tr(0, .24, 0)); B.box(BK, (0, .06, -.08), (1.4, .13, 1.7))
    for s in (-1, 1):
        o = .33; F = lambda q, w=0: (s * (o + q[2]), q[1] + .1, q[0])
        K = [((-.55, .36, 0), (.35, .44, 0), .27, .29), ((-.62, .26, .08), (-.4, .2, .16), .24, .16), ((-.4, .1, .2), (-.12, .07, .2), .1, .085), ((.35, .5, 0), (.62, .62, 0), .28, .25), ((.62, .66, 0), (.82, .64, 0), .215, .175), ((.82, .69, 0), (.985, .665, 0), .125, .105), ((.78, .47, 0), (.945, .435, 0), .09, .075)] + [((.42, .34, q), (.55, .12, q), .15, .105) for q in (-.15, .15)] + [((.55, .08, q), (.92, .07, q), .1, .095) for q in (-.15, .15)] + [((.90, .07, q + e), (1.0, .06, q + e), .035, .03) for q in (-.15, .15) for e in (-.055, 0, .055)] + [((.70, .84, q), (.68, .90, q * 1.05), .06, .045) for q in (-.15, .15)] + [((.94, .71, 0), (1.05, .665, 0), .035, .05)]
        K += [((.58 + .02 * cos(t), .62 + .25 * cos(t), .25 * sin(t)), (.70, .63 + .225 * cos(t), .225 * sin(t)), .06, .045) for t in np.arange(12) * pi / 6]
        heykel(B, BK, [(F(p), F(q), a, b) for p, q, a, b in K], .03, .035, .004, 5 + s)
        heykel(B, BK, [(F((.60 - .035 * k + .01, .63 + (.255 + .02 * k) * cos(t), (.255 + .02 * k) * sin(t))), F((.655 - .05 * k, .61 + (.335 + .02 * k) * cos(t), (.325 + .02 * k) * sin(t))), .044, .02) for k in range(3) for t in (np.arange(16) + .5 * (k % 2)) * pi / 8 if not (k and s * sin(t) * -1 > .75)], .017, .008, .002, 9)
        B.box('koyu', F((.885, .555, 0)), (.13, .085, .17)); [B.push(tr(*F((x, y, q * w))) @ (rx(pi) if ust else rx(0))) or B.lathe(boya('#cfcabd', 'mermer'), [(.013, 0), (.009, .03), (0, .055)], (0, 0, 0), 7) or B.pop() for q in (-1, 1) for x, y, w, ust in ((1.02, .585, .052, 1), (.985, .495, .045, 0), (.96, .585, .078, 1), (.93, .505, .066, 0))]
        for q in (-1, 1): B.push(tr(*F((.945, .765, q * .088)))); B.lathe('koyu', [(0, -.022), (.022, 0), (0, .022)], (0, 0, 0), 8); B.pop(); [B.tube(BK, [F((.99 - .03 * i, .56 + .03 * i, q * (.09 + .012 * i))), F((.86 - .02 * i, .60 + .035 * i, q * (.165 + .01 * i)))], .009, 4) for i in range(3)]
    B.box(BK, (0, .46, -.12), (.5, .8, 1.1)); B.lathe(BK, [(.52, .78), (.58, .84), (.58, .92), (.5, .98), (0, .98)], (0, 0, -.1), 28); B.lathe(GV, [(.40, .97), (.385, 2.2), (.36, 5.34)], (0, 0, -.1), 20); B.pop()
    cita(B, [(-1.25, 1.52), (1.25, 1.52)], .24, .34, CL, False); [cita(B, [(q * 1.25, 1.52), (q * 1.25, -1.3)], .24, .34, CL, False) for q in (-1, 1)]; B.pop()
def lahitA(B, x, z, yaw):
    """Antakya Lahdi: 2,47 x 1,22 m sütunlu gövde, bir uzun yüzde av, ötekinde sütunlar arasında giyimli figürler, kapakta uzanan çift (erkeğin başı eksik)"""
    B.push(yercer(x, z, yaw)); B.box(SI, (0, .2, 0), (3.3, .4, 2.05)); B.push(tr(0, .4, 0)); W, D_ = 2.47, 1.22
    for y, h, e in ((.05, .1, .10), (.125, .05, .05)): B.box(MR, (0, y, 0), (W + 2 * e, h, D_ + 2 * e))
    B.box(MR, (0, .60, 0), (W - .12, .92, D_ - .12)); y0 = .15; H = .82
    for y, h, e in ((1.01, .08, .0), (1.07, .05, .045), (1.115, .045, .085), (1.16, .05, .06)): B.box(MR, (0, y, 0), (W + 2 * e, h, D_ + 2 * e))
    F = lambda q, s, k, b, eg=0, o=.44, et=False, y=.02: figur(q, s, k, b, eg, o, y, et)
    def at(q, d, s=.5, y=.03):
        S = lambda *k: [(q + d * a * s, y + b * s, q + d * c * s, y + e * s, r * s, t * s, .2 * m) for a, b, c, e, r, t, m in k]
        return S((-.42, .92, .3, .94, .2, .2, .7), (.3, 1.0, .52, 1.34, .16, .1, .72), (.52, 1.38, .72, 1.2, .1, .07, .75), (.28, .82, .52, .56, .08, .05, .8), (.52, .56, .44, .32, .05, .045, .8), (.2, .8, .22, .42, .08, .05, .5), (.22, .42, .2, .05, .05, .05, .5), (-.44, .84, -.36, .46, .12, .06, .75), (-.36, .46, -.5, .06, .055, .05, .75), (-.3, .8, -.2, .42, .1, .05, .5), (-.2, .42, -.28, .06, .05, .05, .5), (-.6, .98, -.74, .5, .05, .06, .6), (.5, 1.46, .5, 1.52, .035, .02, .7))
    asl = [(-.2, .3, .16, .3, .1, .11, .15), (.18, .34, .26, .36, .11, .1, .18), (.3, .33, .36, .31, .055, .045, .19), (.14, .22, .3, .07, .045, .035, .15), (.05, .2, .06, .05, .04, .035, .1), (-.2, .22, -.14, .05, .055, .035, .15), (-.26, .24, -.34, .06, .05, .035, .12), (-.3, .34, -.42, .22, .02, .018, .1), (-.42, .22, -.48, .34, .018, .025, .1)]
    av = at(-.82, 1) + F(-.98, 1, (.26, 1.35, .5, 1.5), (.2, .16, .16, .08)) + F(-.36, 1, (.3, 1.75, .02, 2.0), (.3, .22, .24, .12), .06) + [(-.62, .98 * .82, -.02, .36, .012, .012, .16)] + [(a - .12 + .2, b, c - .12 + .2, d, r, t, h) for a, b, c, d, r, t, h in asl] + F(.42, -1, (.3, 1.7, .5, 1.9), (.3, .22, .24, .12), -.05) + [(.16, .80, .44, .36, .012, .012, .16)] + at(.86, -1) + F(1.0, -1, (.26, 1.35, .46, 1.3), (.2, .16, .16, .08)) + [(-1.12, .02, 1.12, .02, .02, .02, .08)]
    B.push(tr(0, y0, -(D_ / 2 - .055)) @ ry(pi)); kabart(B, MR, W - .14, H, 150, 56, av, bos=True); B.pop(); st = []
    for i in range(5): q = -.92 + .46 * i; st += F(q, 1 if i % 2 else -1, ((.24, 1.3, .1, 1.45), (.26, 1.25, .36, 1.5))[i % 2], (.1, .08, .08, .06), 0, .43, True)
    B.push(tr(0, y0, D_ / 2 - .055)); kabart(B, MR, W - .14, H, 150, 56, st, bos=True); B.pop()
    for s in (-1, 1):
        B.push(tr(s * (W / 2 - .055), y0, 0) @ ry(s * pi / 2)); kabart(B, MR, D_ - .14, H, 76, 56, ([(-.18 + .36 * (e % 2), .02, -.18 + .36 * (e % 2), .62, .018, .018, .05) for e in range(2)] + [(-.18, .63, .18, .63, .018, .018, .05), (0, .1, 0, .3, .008, .008, .03)] if s > 0 else []) + F(-.36, 1, (.24, 1.3, .1, 1.45), (.1, .08, .08, .06), 0, .43, True) + F(.36, -1, (.24, 1.3, .1, 1.45), (.1, .08, .08, .06), 0, .43, True) + ([] if s > 0 else F(0, 1, (.26, 1.25, .36, 1.5), (.1, .08, .08, .06), 0, .43, True)), bos=True); B.pop()
    for q in np.linspace(-1.15, 1.15, 6):
        for s, on in ((1, 1), (-1, abs(q) > 1)): on and (B.lathe(MR, [(.05, 0), (.052, .03), (.036, .05), (.034, .66), (.05, .70), (.055, .76), (0, .76)], (q, y0, s * (D_ / 2 - .015)), 12), B.box(MR, (q, y0 + .79, s * (D_ / 2 - .015)), (.13, .06, .13)))
    B.box(MR, (0, 1.24, 0), (W - .04, .12, D_ - .06)); B.box(MR, (0, 1.36, 0), (W - .1, .14, D_ - .12)); [B.box(MR, (s * (W / 2 - .1), 1.5, 0), (.12, .24, D_ - .16)) for s in (-1, 1)]; [B.tube(MR, [(-W / 2 + .06, 1.3 + .12 * i, s * (D_ / 2 - .06)), (W / 2 - .06, 1.3 + .12 * i, s * (D_ / 2 - .06))], .03, 6) for i in range(2) for s in (-1, 1)]
    def yatan(ox, oz, bas): G = lambda *k: [((ox + a, 1.43 + b, oz + c), (ox + d, 1.43 + e, oz + f), r, t) for a, b, c, d, e, f, r, t in k]; return G((-.1, .12, 0, -.42, .42, 0, .15, .17), (-.08, .12, 0, .45, .13, .02, .16, .12), (.45, .13, .02, .95, .08, .0, .115, .07), (.2, .16, .12, .5, .24, .14, .1, .085), (.5, .24, .14, .82, .06, .16, .085, .06), (-.42, .48, -.12, -.42, .48, .12, .09, .09), (-.44, .46, .14, -.62, .2, .16, .062, .05), (-.62, .2, .16, -.42, .16, .24, .05, .04), (-.42, .46, -.12, -.12, .3, -.14, .058, .045), (-.42, .56, 0, -.42, .62, 0, .06, .055)) + (G((-.42, .72, .01, -.42, .77, 0, .095, .105), (-.42, .76, -.04, -.42, .80, -.06, .09, .07)) if bas else [])
    heykel(B, MR, yatan(-.35, .16, False) + [(tuple(p), tuple(q), a, b) for p, q, a, b in yatan(.22, -.2, True)], .026, .04, .003, 4); B.box(MR, (-1.0, 1.52, .1), (.3, .2, .6), (0, 0, .15)); B.pop()
    cita(B, [(-2.1, -1.5), (2.1, -1.5), (2.1, 1.5), (-2.1, 1.5), (-2.1, -1.5)], 0, .5, CL, False); B.pop()
def eser(): B = Builder(); stel(B, -2.7, 2.6, .18, 1, 1); stel(B, 2.7, 2.6, -.18, 2, -1); kralheykel(B, 5.2, -1.6, -.35); ciftaslan(B, -5.4, -1.2, .35); lahitA(B, 15.2, 13.2, 0); return B
def dis():
    B = Builder(); H = 7.9
    for p, q in zip(DIS, DIS[1:] + DIS[:1]):
        Mx, l = cerceve(p, q); B.push(Mx); O = [dict(x0=a + 9.2, x1=b + 9.2, y0=y, y1=h, b='duz') for (e, c, a, b, h), y in [(KAPI[0], 0)] + [(k, .35) for k in PEN]] if p == DIS[0] else []; duvar(B, CB, l, -.6, H, O, adim=3.0)
        [B.box(CK2, (l / 2, y, .015), (l - .02, .05, .03)) for y in (4.4, 6.1)]; B.box(CK2, (l / 2, H + .06, -.1), (l + .1, .22, .5))
        if not O and l > 5: [B.box(TK, (x, 5.25, .02), (.35, 1.3, .05)) for x in np.arange(1.5, l - 1, 2.2)]
        B.pop()
    B.face(boya('#9a9a98', 'siva'), [(x, H + .02, z) for x, z in [(-9.2, 14.2), (8.8, 14.2), (8.8, -14.2), (-9.2, -14.2)]], toward=V(0, 999, 0)); B.face(boya('#9a9a98', 'siva'), [(x, H + .02, z) for x, z in [(8.8, 9.2), (30.2, 9.2), (30.2, -14.2), (8.8, -14.2)]], toward=V(9, 999, 0)); B.face(boya('#9a9a98', 'siva'), [(x, H + .02, z) for x, z in [(8.8, 17.2), (21.2, 17.2), (21.2, 9.2), (8.8, 9.2)]], toward=V(9, 999, 10))
    for e, c, a, b, h in PEN:   # cam cephe kasaları
        n = 5; [B.box(CLK, (a + (b - a) * i / n, (.35 + h) / 2, 14.05), (.07, h - .35, .1)) for i in range(n + 1)]; [B.box(CLK, ((a + b) / 2, y, 14.05), (b - a, .07, .1)) for y in (.38, 2.35, h - .03)]; [B.box(CB, ((a + b) / 2, y, 14.0), (b - a, .03, .38)) for y in (.36,)]; B.face('cam', [(a, .4, 14.03), (b, .4, 14.03), (b, h - .05, 14.03), (a, h - .05, 14.03)], toward=V((a + b) / 2, 1, 99))
        [B.box(CB, (x, (.35 + h) / 2, 14.0), (.02, h - .35, .4)) for x in (a, b)]; B.box(TV, ((a + b) / 2, h + .0, 14.0), (b - a, .02, .4))
    B.box(CLK, (0, 3.55, 15.6), (17.4, .32, 3.4)); B.box(TV, (0, 3.375, 15.6), (17.2, .03, 3.2)); [B.cyl(CK2, (x, 1.7, 16.9), .13, 3.4, 16) for x in (-8, -3.2, 3.2, 8)]; B.box(CLK, (0, 5.25, 14.27), (9.4, .95, .1)); B.face('yazi:HATAY ARKEOLOJİ MÜZESİ', [(-4.3, 4.85, 14.33), (4.3, 4.85, 14.33), (4.3, 5.65, 14.33), (-4.3, 5.65, 14.33)], [(0, .3), (1, .3), (1, .7), (0, .7)], toward=V(0, 5, 99))
    yatay(B, KL, [(-9.2, 14.2), (8.8, 14.2), (8.8, 28), (-9.2, 28)], .0); yatay(B, KL, [(-15, 14.2), (-9.2, 14.2), (-9.2, 28), (-15, 28)], .0); yatay(B, AS, [(-70, 28), (80, 28), (80, 34), (-70, 34)], -.0)
    for x in (-10.8, 7.2):
        B.box(CB, (x, .22, 21), (2.4, .48, 6.4)); B.box('toprak', (x, .47, 21), (2.1, .03, 6.1)); [B.cyl('yesil', (x + .5 * (-1) ** i, .62, 18.6 + i * .95), .32, .34, 9) for i in range(6)]
    levha(B, -3.4, 20.6, .3, .0); bank(B, 4.6, 19.6, 0, 0, 2.2); bank(B, -6.8, 24.4, pi / 2, 0, 2.2)
    amfora(B, 7.2, 23.5, .48, 1.1); lahit(B, -12.6, 17.2, 0, 0, 2.1, boya('#cfc6b2', 'kirectasi')); [B.lathe(MG, [(.3, 0), (.3, .12), (.24, .2), (.22, h), (0, h)], (x, 0, 17.0), 18) for x, h in ((-14.3, 1.5),)]
    return B
def yok(): B = Builder(); B.box('koyu', (CUK[0] - .1, .6, 1), (.1, 1.2, 11.6)); B.box('koyu', (CUK[1] + .1, .6, 1), (.1, 1.2, 11.6)); [B.box('koyu', (19.5, .6, z), (16.0, 1.2, .1)) for z in (CUK[2] - .1, CUK[3] + .1)]; return B
def uzak():
    U = Builder()
    def yer_(r):
        a, q = r.uniform(0, 2 * pi), 62 + 420 * r.random() ** .7; x, z = 8 + q * cos(a), q * sin(a); return None if abs(z - 31) < 12 else (x, z)
    kent(U, 170, 9, yer_, zemin, (1, 4), .8); return U
def model(): return {'salon': salon(), 'daphne': daphne(), 'eser': eser(), 'dis': dis(), 'uzakkent': uzak(), 'yok': yok()}
def serp(r):
    O = [(k, x, z, h, 1) for k, x, z, h in ((5, -18, 18, 5), (4, -19, 25, 5), (11, 13, 21.5, 6), (4, 17, 24.5, 5), (5, 25, 22, 5.5), (12, 27, 14, 6), (14, -14, 2, 6), (11, -14, -8, 6.5), (5, 34, 0, 6), (4, 35, -10, 5.5))]
    for _ in range(150):
        a, q = r.uniform(0, 2 * pi), r.uniform(45, 420); x, z = 8 + q * cos(a), q * sin(a)
        if abs(z - 31) > 7: O.append((r.choice((4, 5, 11, 12, 14)), x, z, r.uniform(4, 9), 1))
    return O
DURAK = [('muze', 0, 0, 22.6), ('tayinat', 0, 0, 1.6), ('steller', 2.2, 0, 5.2), ('kral', 4.6, 0, .6), ('aslan', -4.4, 0, 1.6), ('deniz', .2, 0, -11.0), ('iskelet', 5.2, 0, -8.5), ('daphne', 19.5, 0, -5.8), ('lahit', 15.2, 0, 10.4)]
