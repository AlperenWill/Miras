"""Çankırı Yer Altı Tuz Şehri (Balıbağı): oda-topuk biçiminde kazılmış kaya tuzu galerileri, sergi heykelleri, at arabası, tuzda korunmuş eşek, Tuz Kafe.
Kaynak: https://tr.wikipedia.org/wiki/Tuz_Ma%C4%9Faras%C4%B1 · Milliyet/AA 6.11.2024 (150 m derin, 18.000 m², 13–15 °C, kafe, at arabaları). Galeri planı, ölçüler ve heykellerin biçimi temsilîdir; gezilen alan gerçeğin küçük bir bölümüdür."""
from yer_kit import *
gy.TILE['img:d-bant'] = 8.0; gy.MATS['img:d-bant'] = ('#cdc8bd', .85, 0); TZ, KB, ZM = 'img:d-bant', boya('#f4f0e6', 'tuz'), boya('#b3ada1', 'tuz')
GR = [(-4, 4, -46, 0), (-34, 34, -56, -46), (-34, -24, -100, -56), (24, 34, -100, -56), (-5, 5, -100, -56), (-24, 24, -82, -72), (-34, 34, -112, -100)]
BAS = (4, 0, 24, .16); SINIR = [(-22, 34), (22, 34), (22, -1), (5, -1), (5, -45), (35, -45), (35, -113), (-35, -113), (-35, -45), (-5, -45), (-5, -1), (-22, -1)]
ISIK = {'giris': (1792, 32), 'tunel': (2560, 32), 'sehir': (2560, 32), 'esya': (2304, 40)}; GUNES = ((.4, .75, .5), 3.0, (1, .94, .84)); YASAK = {'koyu', 'su'}; ADIM = .24; TAVAN = 60
AK, SR, MV, MR, TR = (1, .9, .76), (1, .74, .46), (.62, .76, 1), (.95, .68, .84), (.62, .92, .88)
LAMBA = [(0, 5.3, z, 130, AK, .4) for z in (-9, -19, -29, -39)] + [(x, 6.2, -51, 300, c, .6) for x, c in ((-29, SR), (-14, AK), (0, AK), (14, AK), (29, MV))] + [(x, 6.2, z, 290, c, .6) for x, z, c in ((-29, -66, SR), (-29, -88, AK), (0, -64, MV), (0, -90, TR), (29, -66, AK), (29, -88, MR))] + [(x, 6.4, -77, 320, c, .6) for x, c in ((-16, AK), (0, SR), (16, AK), (-29, MV), (29, AK))] + [(x, 6.2, -106, 320, c, .6) for x, c in ((-29, AK), (-14, SR), (0, AK), (14, SR), (29, MV))]
LAMBA = [(x, y, z, e * (1.75 if z < -45 else 1.2), c, r) for x, y, z, e, c, r in LAMBA]
def acikmi(x, z): return any(a < x < b and c < z < d for a, b, c, d in GR)
tav = lambda x, z: 6.0 + .5 * yumusak((-z - 4) / 40) + 1.1 * float(gur(x * .09, z * .09, 0, 5)) * float(yumusak((-z - 6) / 20))
def P_(x, t, z):
    h = tav(x, z); y = t * h; a = .42 * float(yumusak(y / 1.6)) * float(yumusak((-z) / 5)); q = lambda s: a * (float(fgur(x * .28, y * .5, z * .28, s, 3)) + .45 * float(np.sign(gur(0, y * 1.3, 0, s + 9)) * abs(gur(0, y * 1.3, 0, s + 9)) ** .5)); return (x + q(1), y + (.5 * a * float(fgur(x * .3, 0, z * .3, 3, 3)) if t == 1 else 0), z + (q(2) if z < -.01 else 0))
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); n = fgur(x * .045, z * .045, 0, 3); ax = np.abs(x); r = np.hypot(x, z); o = .35 * n * yumusak((r - 26) / 10) + 1.6 * yumusak((ax - 24 + .3 * z) / 22) * (z < 40)
    t = 13 + .16 * np.clip(-z, 0, 130) + 5 * fgur(x * .018, z * .018, 0, 4) + 1.2 * fgur(x * .09, z * .09, 0, 6); k = np.where(ax < 15.5, yumusak((-z - .7) / 5), yumusak((-z + 3 - (ax - 15.5) * .22) / 16)); k = k * yumusak((230 - ax) / 120); uz = yumusak((r - 260) / 900) * (90 + 60 * fgur(x * .0024, z * .0024, 0, 5)); return o * (1 - k) + t * k + uz
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z)))); araziKes = lambda x, z: (np.abs(x) < 5.4) & (z < .7) & (z > -9)
YOL = [(egri([(9, 52), (5, 34), (1.5, 18), (0, .2)]), 6.0)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .04, z * .04, 0, 1); g = karis(linr('#94905c'), linr('#bda878'), n); g = karis(g, linr('#c9bda2'), yumusak((.86 - ny) / .2) * .8); b = .5 + .5 * np.sin(y * 1.6 + 3 * n); g = karis(g, linr('#a88a72'), yumusak((.9 - ny) / .2) * b * .5); return karis(g, linr('#a79c88'), yumusak((2.6 + .6 * n - yolu(x, z)) / .8) * .9 * (z > 0))
ARAZI = dict(cx=0, cz=10, yari=80, R=2200, n=230, mal='cim', isik=80)
def teker(B, x, y, z, r, yaw=0):
    B.push(yercer(x, z, yaw, y)); Z = lambda q, t: (r * q * cos(t), r * q * math.sin(t), 0); T = np.linspace(0, 2 * pi, 25); B.tube('eski-ahsap', [Z(.92, t) for t in T], .055, 6); B.tube('demir', [Z(1.0, t) for t in T], .022, 5); [B.tube('ahsap', [Z(.1, t), Z(.92, t)], .024, 5) for t in T[:-1:2]]; B.tube('koyuahsap', [(0, 0, -.12), (0, 0, .12)], .085, 10); B.pop()
def araba(B, x, z, yaw):   # at arabası
    B.push(yercer(x, z, yaw)); [teker(B, a, b, s * .78, b) for a, b in ((-1.1, .62), (1.15, .48)) for s in (-1, 1)]; [B.tube('demir', [(a, b, -.8), (a, b, .8)], .035, 6) for a, b in ((-1.1, .62), (1.15, .48))]; B.box('eski-ahsap', (0, .86, 0), (3.4, .1, 1.2)); [B.box('ahsap', (0, 1.0 + .2 * k, s * .66), (3.5, .16, .05), (s * .16, 0, 0)) for k in range(3) for s in (-1, 1)]; [B.box('ahsap', (e * 1.7, 1.1, 0), (.05, .5, 1.24)) for e in (-1, 1)]; [B.box('eski-ahsap', (a, 1.15, s * .72), (.08, .75, .06), (s * .16, 0, 0)) for a in (-1.2, 0, 1.2) for s in (-1, 1)]
    B.tube('ahsap', [(1.6, .7, 0), (4.3, .95, 0)], .05, 6); r = random.Random(3); [B.box(KB, (-1.2 + .62 * i, 1.14 + .28 * k, -.3 + .58 * j), (.55, .4, .5), (0, r.uniform(-.2, .2), r.uniform(-.1, .1))) for i in range(5) for j in range(2) for k in range(2) if r.random() < .82]; B.pop()
def kaide(B, x, z, r, h=.5, isikli='isik-sari'): B.lathe(ZM, [(r + .12, 0), (r + .12, .1), (r, .12), (r, h - .06), (r + .06, h - .04), (r + .06, h), (0, h)], (x, 0, z), 28); isikli and B.lathe(isikli, [(r + .2, .035), (r + .24, .05), (r + .2, .065)], (x, 0, z), 28)
def oturan(s=1.0):   # oturan insan
    K = [((0, .62, 0), (0, 1.0, .02), .17, .16), ((0, 1.0, .02), (0, 1.28, 0), .17, .2), ((0, 1.42, 0), (0, 1.52, .01), .07, .07), ((0, 1.62, .02), (0, 1.72, .01), .1, .115), ((0, 1.6, .1), (0, 1.62, .12), .03, .025)]
    for q in (-1, 1): K += [((q * .11, .6, .02), (q * .16, .62, .48), .12, .085), ((q * .16, .6, .5), (q * .15, .14, .46), .075, .05), ((q * .15, .07, .46), (q * .16, .06, .64), .05, .045), ((q * .22, 1.34, 0), (q * .3, 1.06, .06), .075, .055), ((q * .3, 1.06, .06), (q * .14, .8, .4), .052, .04)]
    return [(tuple(s * np.array(a)), tuple(s * np.array(b)), s * c, s * d) for a, b, c, d in K]
def model():
    D, T, S_, E = Builder(), Builder(), Builder(), Builder(); r = random.Random(8); C = {}
    def p(x, t, z):
        if (x, t, z) not in C: C[x, t, z] = P_(x, t, z if z else -.5)   # tünel kaplaması kapı sövesinin bittiği yerde başlar: iki yüz üst üste binmesin
        return C[x, t, z]
    N = 7
    for i in range(-34, 34):
        for j in range(-112, 0):
            if not acikmi(i + .5, j + .5): continue
            B = T if j >= -58 else S_; Q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; B.face(TZ, [p(a, 1, b) for a, b in Q], [(a, b) for a, b in Q], toward=V(i, -999, j), smooth=True)
            for (a, b), (e, f), (di, dj) in ((Q[0], Q[1], (0, -1)), (Q[1], Q[2], (1, 0)), (Q[2], Q[3], (0, 1)), (Q[3], Q[0], (-1, 0))):
                if j + dj < 0 and not acikmi(i + di + .5, j + dj + .5): [B.face(TZ, [p(a, k / N, b), p(e, k / N, f), p(e, (k + 1) / N, f), p(a, (k + 1) / N, b)], [(a + b, 6.4 * k / N), (e + f, 6.4 * k / N), (e + f, 6.4 * (k + 1) / N), (a + b, 6.4 * (k + 1) / N)], toward=V(a - 999 * di, 3, b - 999 * dj), smooth=True) for k in range(N)]
    for i in range(-35, 35):
        for j in range(-113, 0):
            if any(acikmi(i + .5 + a, j + .5 + b) for a in (-1, 0, 1) for b in (-1, 0, 1)): yatay(T if j >= -58 else S_, ZM, [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)], 0)
    # ray ve vagonet (giriş tüneli)
    [E.box('demir', (-2.6 + s * .38, .06, -24), (.06, .09, 42)) for s in (-1, 1)]; [E.box('eski-ahsap', (-2.6, .02, -3.6 - .75 * i), (1.2, .05, .18)) for i in range(55)]
    for z in (-14, -16.4): E.push(tr(-2.6, 0, z)); E.box('pas', (0, .8, 0), (1.1, .7, 1.8)); E.box('koyu', (0, 1.155, 0), (1.0, .01, 1.7)); [E.push(tr(s * .38, .24, q) @ ry(pi / 2)) or E.lathe('demir', [(0, 0)], (0, 0, 0), 3) if False else E.tube('demir', [(s * .33, .22, q), (s * .43, .22, q)], .2, 14) for s in (-1, 1) for q in (-.55, .55)]; [kayac(E, KB, r.uniform(-.35, .35), 1.2, r.uniform(-.7, .7), r.uniform(.14, .26), None, k, 7) for k in range(14)]; E.pop()
    for z in range(-6, -46, -5): [(E.box('demir', (s * 3.62, 2.6, z), (.1, .3, .14)), E.lathe('isik-sari', [(0, 2.38), (.07, 2.42), (.07, 2.58), (0, 2.6)], (s * 3.5, 0, z), 10)) for s in (-1, 1)]
    # at arabası
    araba(E, -14, -51.6, 0); E.push(yercer(-9.6, -51.6, 0)); heykel(E, KB, dortayak(1.08, yele=True, bas=(.8, .62), ayak=((.05, 0), (.22, .34), (-.05, -.12), (.12, .1))), .042, .05, .006); E.pop(); levha(E, -13, -48.4, pi, 0, 'AT ARABASI|tuz taşımacılığı')
    # tuzda korunmuş eşek
    E.push(tr(13, 0, -51.4)); E.box(ZM, (0, .35, 0), (3.2, .7, 1.7)); E.box(KB, (0, .72, 0), (3.0, .06, 1.5)); L = [((-.55, .3, 0), (.45, .3, .02), .23, .22), ((.42, .33, 0), (.82, .42, .05), .17, .115), ((.82, .42, .06), (1.06, .31, .13), .125, .085), ((1.05, .31, .13), (1.15, .25, .16), .085, .078), ((.8, .52, .02), (.6, .72, -.08), .042, .02), ((.8, .5, .14), (.58, .66, .2), .042, .02), ((-.72, .3, 0), (-1.05, .16, -.15), .05, .025)]
    for x, z, d in ((.4, .2, .5), (.32, .3, .2), (-.5, .2, .35), (-.6, .3, .05)): L += [((x, .24, z * .5), (x + d * .5, .14, z + .28), .12, .06), ((x + d * .5, .14, z + .28), (x + d * .2, .08, z + .55), .055, .04)]
    E.push(tr(0, .68, -.2)); heykel(E, boya('#cbb79c', 'siva'), L, .03, .045, .008, 4); E.pop(); [E.box('camkenar', (x, 1.35, z), (.04, 1.2, .04)) for x in (-1.55, 1.55) for z in (-.8, .8)]; E.box('camkenar', (0, 1.96, 0), (3.16, .04, 1.66)); [E.box('isik-beyaz', (0, 1.93, z), (3.0, .02, .05)) for z in (-.74, .74)]; E.pop(); levha(E, 13, -48.4, pi, 0, 'TUZDA KORUNMUŞ|EŞEK')
    # heykel galerisi
    for i, (x, yaw) in enumerate(((-18, .5), (-9.5, -.4), (9.5, 2.7), (18, -2.8))):
        kaide(E, x, -78.6, 1.7, .55); E.push(yercer(x, -78.6, yaw, .55)); heykel(E, KB, [dortayak(1.15, yele=True), oturan(1.35) + [((0, .0, -.05), (0, .72, -.05), .34, .3)], dortayak(1.0, bas=(.7, .15), kulak=.05, kalin=1.32, kuyruk=.85) + [((1.05, 1.38, s * .08), (1.12, 1.62, s * .3), .05, .02) for s in (-1, 1)] + [((.5, 1.18, 0), (.75, 1.26, 0), .34, .26)], dortayak(.92, bas=(.72, .2), kulak=.02, kalin=1.12, yele=False) + [((.62, 1.16, 0), (.86, 1.34, 0), .28, .25)]][i], .045, .055, .008, i); E.pop()
    # tuz bloklarından duvar ve kazı yüzü
    for i in range(9): [E.box(KB if (i + k) % 3 else ZM, (-33.0 + .1 * r.random() + (k % 2) * .3, .3 + .58 * k, -62 - 1.04 * i), (.8, .56, 1.0)) for k in range(5 if i % 4 else 4)]
    for i in range(26): kayac(E, KB, -29 + r.uniform(-4, 4), .1, -97.2 + r.uniform(-1.8, 1.6), r.uniform(.2, .75), None, 60 + i, 8)
    E.box('ahsap', (-26.2, .5, -92), (1.2, 1.0, 1.0)); [E.box(KB, (-26.4 + .4 * i, 1.12, -92), (.3, .24, .4)) for i in range(2)]; levha(E, -25.2, -88, -pi / 2, 0, 'TUZ OCAĞI')
    # dinlenme köşesi: şezlonglar
    for i in range(4):
        E.push(yercer(31.6, -62 - 3.2 * i, -pi / 2)); E.box('ahsap', (0, .34, .1), (.72, .07, 1.5)); E.box('ahsap', (0, .62, -.86), (.72, .07, .78), (.85, 0, 0)); E.box(boya(('#c96f3c', '#4a7f8c')[i % 2], 'bez'), (0, .4, .1), (.66, .06, 1.46)); [E.box('ahsap', (s * .3, .16, z), (.06, .32, .06)) for s in (-1, 1) for z in (-.5, .7)]; E.pop()
    # Tuz Kafe
    E.push(tr(0, 0, -110.6)); E.box('koyuahsap', (0, .55, 0), (8, 1.1, .8)); E.box('ahsap', (0, 1.12, .04), (8.2, .07, .95)); E.box('eski-ahsap', (0, 1.9, -1.0), (8, 1.8, .1)); [E.box('ahsap', (0, 1.5 + .55 * k, -.85), (7.6, .04, .3)) for k in range(3)]; [E.lathe(r.choice(('seramik', 'cam', 'bakir', 'beyaz')), [(0, 0), (.08, .01), (.1, .12), (.07, .24), (.05, .24)], (-3.6 + .36 * i, 1.52 + .55 * k, -.85), 10) for i in range(21) for k in range(2)]
    E.lathe('bakir', [(.55, 1.16), (.6, 1.18), (.6, 1.3), (.54, 1.3), (.54, 1.26), (0, 1.26)], (-1.6, 0, 0), 28); E.lathe(KB, [(.53, 1.265), (.3, 1.28), (0, 1.285)], (-1.6, 0, 0), 20); [(E.lathe('bakir', [(0, 1.28), (.075, 1.29), (.06, 1.4), (.075, 1.44), (.066, 1.44), (.055, 1.4)], (-1.6 + .3 * cos(a), 0, .3 * math.sin(a)), 12), E.tube('ahsap', [(-1.6 + .37 * cos(a), 1.42, .37 * math.sin(a)), (-1.6 + .62 * cos(a), 1.5, .62 * math.sin(a))], .012, 5)) for a in (.4, 1.5, 2.7, 4.2)]
    E.box('koyuahsap', (0, 3.15, .1), (5.2, .6, .08)); E.face('yazi:TUZ KAFE', [(-1.9, 2.9, .15), (1.9, 2.9, .15), (1.9, 3.4, .15), (-1.9, 3.4, .15)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 3, 99)); [E.box('demir', (s * 2.4, 4.6, .1), (.03, 2.6, .03)) for s in (-1, 1)]; E.pop()
    for i, (x, z) in enumerate(((-7, -104.5), (-3, -105.6), (3.2, -104.6), (7.4, -105.8), (-11, -106.4), (11.4, -104.4))):
        E.lathe('ahsap', [(.28, 0), (.05, .05), (.05, .7), (.46, .72), (.46, .76), (0, .76)], (x, 0, z), 18); E.lathe('beyaz', [(0, .765), (.07, .77), (.02, .775), (.035, .82), (.03, .82), (0, .79)], (x + .16, 0, z), 10); kayac(E, 'isik-sari', x - .1, .84, z - .05, .085, .1, i, 7)
        for q in (0, 2.1, 4.2): E.push(tr(x + .85 * cos(q + i), 0, z + .85 * math.sin(q + i)) @ ry(-q - i - pi / 2)); E.box('koyuahsap', (0, .44, 0), (.4, .05, .4)); [E.box('koyuahsap', (e * .17, .22, f * .17), (.04, .44, .04)) for e in (-1, 1) for f in (-1, 1)]; E.box('koyuahsap', (0, .74, -.19), (.4, .5, .04)); E.pop()
    # duvar dibi tuz lambaları
    for x, z in [(s * 4.4, z) for s in (-1, 1) for z in (-60, -68, -86, -94)] + [(x, z) for x in (-20, -7, 7, 20) for z in (-46.8, -55.2)] + [(s * 24.8, z) for s in (-1, 1) for z in (-60, -68, -86, -96)] + [(x, -72.8) for x in (-20, -12, 12, 20)]: kayac(E, boya('#ff9a4a', 'isik-sari') if False else 'isik-sari', x, .16, z, .17, .24, int(x + z), 8); E.lathe('koyuahsap', [(.2, 0), (.2, .05), (0, .05)], (x, 0, z), 12)
    # giriş cephesi
    D.push(tr(-15.5, 0, .1)); o = dict(x0=11.5, x1=19.5, y0=0, y1=6.0, b='duz'); duvar(D, 'kesme', 31, -.6, lambda x: 9.4 - 4.6 * abs(x - 15.5) / 15.5 * (abs(x - 15.5) > 6), [dict(o, y1=6.0)], adim=1.5); soge(D, 'kesme', o, .6); [D.box('kesme', (15.5 + s * 4.6, 3.9, .15), (1.0, 7.8, .5)) for s in (-1, 1)]; D.box('kesme', (15.5, 7.02, .19), (11, 1.4, .52)); D.box('kirectasi', (15.5, 7.8, .2), (11.6, .22, .7)); D.face('yazi:YER ALTI TUZ ŞEHRİ|ÇANKIRI', [(12.3, 6.45, .42), (18.7, 6.45, .42), (18.7, 7.6, .42), (12.3, 7.6, .42)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(15.5, 7, 99)); D.pop()
    D.face('kesme', [(-15.5, 4.8, .1), (15.5, 4.8, .1), (15.5, 4.8, -.6), (-15.5, 4.8, -.6)], toward=V(0, 99, 0)); X = [-15.5, -6, 6, 15.5]; Y = [4.8, 9.4, 9.4, 4.8]; [D.face('kirectasi', [(a, ya, .25), (b, yb, .25), (b, yb, -1.6), (a, ya, -1.6)], toward=V(a, 999, 0)) for a, b, ya, yb in zip(X, X[1:], (4.8, 9.42, 9.4), (9.4, 9.42, 4.8))]
    yolser(D, z1, YOL[0][0], 6.0, boya('#8f8a82', 'tas'), .03, 5); [D.box('kesme', (s * 5.6, .45, 5 + 4 * i), (.4, .9, .4)) for s in (-1, 1) for i in range(4)]; levha(D, 8.6, 12, .5, z1(8.6, 12), 'YER ALTI TUZ ŞEHRİ|13–15 °C'); bank(D, -9, 9, .9, z1(-9, 9)); [kayac(D, KB, x, z1(x, z) + .2, z, q, None, 7, 11) for x, z, q in ((-8.4, 4.6, 1.1), (-10.2, 5.4, .7), (8.8, 4.4, .9))]
    return {'giris': D, 'tunel': T, 'sehir': S_, 'esya': E}
def serp(r):
    L = []
    for _ in range(170):
        x, z = r.uniform(-150, 150), r.uniform(-90, 120)
        if float(yolu(np.array(x), np.array(z))) < 7 or (abs(x) < 24 and -9 < z < 30): continue
        L.append((r.choice((15, 15, 10, 4, 11)), x, z, r.uniform(1.4, 5), r.uniform(.85, 1)))
    for _ in range(2400):
        x, z = r.uniform(-46, 46), r.uniform(1.5, 48)
        if float(yolu(np.array(x), np.array(z))) > 3.4: L.append((r.choice(('ot', 'kuruot', 'kuruot')), x, z, r.uniform(.2, .55), r.uniform(.85, 1.08)))
    return L
DURAK = [('giris', 0, 0, 5), ('tunel', 0, 0, -20), ('araba', -12, 0, -48.6 - 1.2), ('esek', 13, 0, -49.2), ('ocak', -28, 0, -90), ('heykel', 0, 0, -77), ('kafe', 0, 0, -107.6)]
