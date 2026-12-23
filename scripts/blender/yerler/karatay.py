"""Karatay Medresesi (1251). Batı = -z (ana eyvan), doğu = +z (cadde). Orta mekân (0, 0) merkezli.
Ölçüler: orta mekân 12 × 12,10 m, giriş bölümü 7,60 × 7,60 m (TDV İslâm Ansiklopedisi). Yükseklikler ve yan odalar kestirimdir."""
from yer_kit import *
KS = 'kirectasi'; BAS = (-5, -.1, 27, 0); SINIR = [(-24, 34), (26, 34), (26, 15.6), (15.5, 15.6), (15.5, -17), (-15.5, -17), (-15.5, 15.6), (-24, 15.6)]
ISIK = {'dis': (2048, 40), 'ic': (3072, 48)}; GX, GZ = -4.8, 11.2
GUNES = ((-.35, .72, .6), 3.0, (1, .94, .84)); TAVAN = 300; GECIR = {'su', 'cam'}
LAMBA = [(0, 6.6, 0, 520, (1, .95, .88), .8), (0, 4.6, -10.5, 210, (1, .92, .8), .4), (-10.2, 3, -10.6, 90, (1, .9, .76), .3), (10.2, 3, -10.6, 90, (1, .9, .76), .3), (-10.5, 3, 0, 150, (1, .92, .8), .4), (10.5, 3, 0, 150, (1, .92, .8), .4), (6, 3, 10.4, 110, (1, .92, .8), .4)]
def ic():
    B = Builder(); R = 6.0; Y0, Y1 = 4.3, 7.3; A = 6.0; yo = lambda c, w, h, b='sivri': dict(x0=c - w / 2, x1=c + w / 2, y0=0, y1=h, b=b)
    # duvarlar: altta firuze altıgen çini, üstte mozaik kuşak ve sıva; köşelerde beş üçgenli geçiş
    D = {'w': [yo(6, 5.6, 2.8)], 's': [yo(1.5, 1.2, 2.0), yo(6, 1.3, 2.1), yo(10.6, 1.0, 2.0)], 'n': [yo(1.5, 1.2, 2.0), yo(6, 1.3, 2.1), yo(10.6, 1.0, 2.0)], 'e': [yo(10.8, 1.2, 2.1)]}
    for k, a, b in (('w', (-A, -A), (A, -A)), ('s', (-A, A), (-A, -A)), ('n', (A, -A), (A, A)), ('e', (A, A), (-A, A))):
        M, L = cerceve(a, b); B.push(M); O = D[k]; k2 = lambda y0, y1: [o for o in O if ust(o, (o['x0'] + o['x1']) / 2) > y0]; alt = 2.5
        duvar(B, 'cini', L, 0, alt, [dict(o, y1=min(o['y1'], alt), b=o['b'] if o['y1'] + .8 < alt else 'duz') for o in O]); duvar(B, 'cini-mozaik', L, alt, alt + .42, [dict(o, y0=alt, y1=max(alt, o['y1'])) for o in O if ust(o, (o['x0'] + o['x1']) / 2) > alt + .05])
        duvar(B, 'siva', L, alt + .42, lambda x: Y0 + 0 * x, [dict(o, y0=alt + .42, y1=max(alt + .42, o['y1'])) for o in O if ust(o, (o['x0'] + o['x1']) / 2) > alt + .5])
        orta = 6 * math.tan(pi / 24); q = [(0, Y0, 0), (L, Y0, 0), (L / 2 + orta, Y1, 0), (L / 2 - orta, Y1, 0)]
        O2 = [o for o in O if ust(o, 6) > Y0]; kx = lambda x: max([Y0] + [ust(dict(o, y1=alt + .42), x) for o in O2 if o['x0'] < x < o['x1']]); duvar(B, 'cini-mozaik' if O2 else 'siva', L, kx, lambda x: Y0 + max(0, min(1, (min(x, L - x)) / (L / 2 - orta))) * (Y1 - Y0), adim=.3)   # alt kenar eyvan kemerini izler
        for o in O: soge(B, 'cini' if o['x1'] - o['x0'] > 3 else KS, o, .9, 0, esik=False); soveler(B, 'cini-mozaik' if o['x1'] - o['x0'] > 3 else 'mermer', o, .34 if o['x1'] - o['x0'] > 3 else .16, .04, alt=False)
        B.pop()
    V24 = [(R / cos(pi / 24) * cos(pi / 24 + i * pi / 12), R / cos(pi / 24) * sin(pi / 24 + i * pi / 12)) for i in range(24)]
    for s, c in enumerate(((A, A), (-A, A), (-A, -A), (A, -A))):
        for j in range(5):
            p, q = V24[(s * 6 + j) % 24], V24[(s * 6 + j + 1) % 24]; P = [(c[0], Y0, c[1]), (p[0], Y1, p[1]), (q[0], Y1, q[1])]; g = lambda f: [tuple((np.array(P[0]) + np.array(P[1]) + np.array(P[2])) / 3 * (1 - f) + np.array(v) * f) for v in P]
            B.face('siva', P, [(0, 0), (-.8, 3), (.8, 3)], toward=V(0, 2, 0)); I = [tuple(np.array(v) - np.array([v[0], 0, v[2]]) * .008) for v in g(.88)]; B.face('cini-mozaik', I, [(0, 0), (-.8, 3), (.8, 3)], toward=V(0, 2, 0)); I = [tuple(np.array(v) - np.array([v[0], 0, v[2]]) * .012) for v in g(.55)]; B.face('kufi', I, [(0, 0), (-.5, 1.7), (.5, 1.7)], toward=V(0, 2, 0))
    B.lathe('kufi', [(R, 0), (R, .62)], (0, Y1, 0), 48, (0, pi / 48, 0), inward=True); B.lathe('beyaz', [(R, -.05), (R - .06, 0), (R, .05)], (0, Y1, 0), 48, inward=True); B.lathe('beyaz', [(R, -.05), (R - .06, 0), (R, .05)], (0, Y1 + .62, 0), 48, inward=True)
    # kubbe: açı korur (Mercator) doku yerleşimi
    ph = [math.radians(76) * i / 16 for i in range(17)]; my = lambda f: math.log(math.tan(pi / 4 + f / 2)); K = my(math.radians(76)); yk = Y1 + .62; n = 64
    for i in range(16):
        for j in range(n):
            a0, a1 = j / n * 2 * pi, (j + 1) / n * 2 * pi; f0, f1 = ph[i], ph[i + 1]; pt = lambda a, f: (R * cos(f) * cos(a), yk + R * .97 * sin(f), R * cos(f) * sin(a)); B.face('img:kubbe', [pt(a0, f0), pt(a1, f0), pt(a1, f1), pt(a0, f1)], [(j / n, my(f0) / K), ((j + 1) / n, my(f0) / K), ((j + 1) / n, my(f1) / K), (j / n, my(f1) / K)], toward=V(0, yk, 0), smooth=True)
    ro = R * cos(math.radians(76)); yo_ = yk + R * .97 * sin(math.radians(76)); B.lathe('kufi', [(ro, 0), (ro - .12, .34)], (0, yo_, 0), 40, inward=True); B.lathe('demir', [(ro - .12, .34), (ro - .12, 1.1)], (0, yo_, 0), 32, inward=True); B.lathe('isik-beyaz', [(ro - .12, 0), (0, .01)], (0, yo_ + 1.05, 0), 32, inward=True); [B.box('demir', (0, yo_ + .9, 0), (2.8, .05, .05), (0, a, 0)) for a in (0, pi / 2)]
    # zemin, havuz, kıvrımlı su yolu
    yatay(B, 'mermer-doseme', [(-6.9, -6.9), (6.9, -6.9), (6.9, 6.9), (-6.9, 6.9)], 0); [B.box('mermer', c, s) for c, s in (((0, .17, 1.45), (3.2, .34, .3)), ((0, .17, -1.45), (3.2, .34, .3)), ((1.45, .17, 0), (.3, .34, 2.6)), ((-1.45, .17, 0), (.3, .34, 2.6)))]; yatay(B, 'cini', [(-1.3, -1.3), (1.3, -1.3), (1.3, 1.3), (-1.3, 1.3)], .06); yatay(B, 'su', [(-1.3, -1.3), (1.3, -1.3), (1.3, 1.3), (-1.3, 1.3)], .24)
    B.lathe('mermer', [(.5, 0), (.55, .06), (.4, .12), (.36, .05), (0, .05)], (0, 0, -2.6), 20); Q = [(sin(i / 50 * 6 * pi) * .42 * (1 - i / 60), .012, -2.05 + i / 50 * .45) for i in range(51)]; B.tube('siyah', Q, .035, 5)
    # ana eyvan
    oda(B, -2.8, 2.8, -13.4, -6.9, 0, 2.8, 'cini', 'mermer-doseme', None, {'s': [dict(x0=0, x1=5.6, y0=0, y1=9)], 'n': [dict(x0=2.0, x1=3.6, y0=1.2, y1=2.8, b='duz')]}); tonoz(B, 'siva', -2.8, 2.8, -13.4, -6.9, 2.8, 'sivri', 16); B.push(tr(0, 0, -13.4)); duvar(B, 'cini-mozaik', 5.6, 2.8, lambda x: ust(dict(x0=-2.8, x1=2.8, y0=0, y1=2.8, b='sivri'), x), [], x0=-2.8, adim=.4)
    o = dict(x0=-.8, x1=.8, y0=1.2, y1=2.8); soveler(B, 'mermer', o, .2, .08); soge(B, 'mermer', o, .8); B.face('isik-beyaz', [(-.8, 1.2, -.8), (.8, 1.2, -.8), (.8, 2.8, -.8), (-.8, 2.8, -.8)], toward=V(0, 2, 9)); [B.box('demir', (x, 2.05, -.4), (.03, 1.7, .03)) for x in (-.4, 0, .4)]; B.pop()
    for z in (-7.4, -12.9): B.push(tr(0, 0, z)); w_ = dict(x0=-2.78, x1=2.78, y0=0, y1=2.8, b='sivri'); K_ = kenar(w_, 16); [B.face('cini-mozaik', [(a, ust(w_, a) - .02, -.3), (c, ust(w_, c) - .02, -.3), (c, ust(w_, c) - .02, .3), (a, ust(w_, a) - .02, .3)], toward=V(0, 2, 0)) for a, c in zip(K_, K_[1:])]; B.pop()
    B.box('kilim', (0, .01, -10.6), (3.2, .02, 4.2)); [vitrin(B, x, -10.4, pi / 2, 0, 2.2, .9, .7, ['cini', 'tugla', 'mermer'], 'kase', 3 + int(x)) for x in (-2.2, 2.2)]
    # türbe (güneybatı) ve karşı oda: kubbeli
    for s in (-1, 1): a, b = sorted((s * 4.3, s * 13.2)); oda(B, a, b, -13.4, -7.7, 0, 4.2, 'siva', 'doseme', 'siva', {'s': [dict(x0=b - s * 10.2 - .6, x1=b - s * 10.2 + .6, y0=0, y1=2.1, b='sivri')]}, 'cini')
    # güney ve kuzey hacimler: müze salonları
    for s in (-1, 1):
        a, b = sorted((s * 6.9, s * 13.2)); k = 'e' if s < 0 else 'w'; tc = (lambda z: z + 6.9 - 0) if s < 0 else (lambda z: 6.9 - z); f = (lambda z: 6.9 + z) if s < 0 else (lambda z: 6.9 - z)
        oda(B, a, b, -6.9, 6.9, 0, 3.6, 'siva', 'doseme', None, {'n': [dict(x0=s * 10.2 - a - .6, x1=s * 10.2 - a + .6, y0=0, y1=2.1, b='sivri')], k: [dict(x0=f(z) - w / 2, x1=f(z) + w / 2, y0=0, y1=h, b='sivri') for z, w, h in (((-4.5, 1.2, 2.0), (0, 1.3, 2.1), (4.6, 1.0, 2.0)) if s > 0 else ((4.5, 1.2, 2.0), (0, 1.3, 2.1), (-4.6, 1.0, 2.0)))]}); tonoz(B, 'tugla', a, b, -6.9, 6.9, 3.6, 'kemer', 14); [(B.push(tr((a + b) / 2, 0, z * 1.0) @ (np.eye(4) if z < 0 else ry(pi))), duvar(B, 'siva', b - a, 3.6, lambda x: ust(dict(x0=-(b - a) / 2, x1=(b - a) / 2, y0=0, y1=3.6, b='kemer'), x), [], x0=-(b - a) / 2, adim=.5), B.pop()) for z in (-6.9, 6.9)]
        x = s * 13.12; B.push(tr(x, 0, 0) @ ry(-s * pi / 2)); [(B.box('ahsap', (q, 1.75, .02), (3.0, 2.3, .06)), B.face('img:kubadabad', [(q - 1.4, .7, .06), (q + 1.4, .7, .06), (q + 1.4, 2.8, .06), (q - 1.4, 2.8, .06)], [(0, 0), (1, 0), (1, .75), (0, .75)], toward=V(q, 1, 9))) for q in (-4.4, 0, 4.4)]; B.pop()
        [vitrin(B, s * 10.2, z, 0, 0, 1.9, .9, .8, ['cini', 'tugla', 'mermer', 'bakir'], 'kase' if (z + s) % 2 else 'kup', int(z * 3 + s)) for z in (-4.4, -1.5, 1.5, 4.4)]
    # türbe ve karşı oda ana mekânın köşe kapılarından değil, yan salonlardan girilir
    for s in (-1, 1):
        a, b = sorted((s * 4.3, s * 13.2)); L = b - a; gx = s * 10.2; o = lambda ters: dict(x0=(b - gx if ters else gx - a) - .6, x1=(b - gx if ters else gx - a) + .6, y0=0, y1=2.1, b='sivri')
        B.push(tr(gx, 0, -6.9)); kk = dict(x0=-.6, x1=.6, y0=0, y1=2.1, b='sivri'); soveler(B, 'mermer', kk, .15, .05, .02, alt=False); soge(B, 'mermer', kk, .8, esik=False); B.pop(); yatay(B, 'doseme', [(gx - .6, -7.8), (gx + .6, -7.8), (gx + .6, -6.8), (gx - .6, -6.8)], .004)
        if s < 0: [(B.box('cini', (x, .45, -10.8), (1.1, .9, 2.6)), B.box('cini-mozaik', (x, 1.05, -10.8), (.7, .34, 2.3)), B.box('beyaz', (x, .06, -10.8), (1.5, .12, 3))) for x in (-10.2, -7.6)]
        else: [vitrin(B, x, -11.6, 0, 0, 2.0, .9, .8, ['cini', 'bakir', 'tugla'], 'kup', int(x)) for x in (7, 11.2)]
    return B
def dis():
    B = Builder(); T = -1; H = 7.1; P = [(14.2, 7.9), (14.2, -14.4), (-14.2, -14.4), (-14.2, 7.9)]; W = lambda q, y, w=.8, h=1.3: dict(x0=q - w / 2, x1=q + w / 2, y0=y, y1=y + h)
    for a, b, O in ((P[0], P[1], [W(q, 3) for q in (4, 8, 12, 18)]), (P[1], P[2], [W(4, 3), W(14.2, 1.2, 1.6, 1.7), W(24, 3)]), (P[2], P[3], [W(q, 3) for q in (4, 10, 14, 18)]), (P[3], P[0], [dict(x0=9.0 - .2 - .0, x1=10.0, y0=0, y1=2.1, b='sivri'), dict(x0=18, x1=19.2, y0=2.2, y1=3.6)])):
        M, L = cerceve(a, b); B.push(M); duvar(B, KS, L, T, H, O); [pencere(B, o, d=.5, sove='mermer', w=.14) for o in O if o['y0'] > .1]; B.box(KS, (L / 2, H - .1, .08), (L, .25, .2)); B.pop()
    damgoz(B, 'kursun', 0, 0, 7.9, 7.9, 6.7, H); [catiduz(B, 'kursun', *q, H) for q in ((-14.2, -7.9, -14.4, 7.9), (7.9, 14.2, -14.4, 7.9), (-7.9, 7.9, -14.4, -7.9))]; B.prism(KS, cok(7.1, 8), H, 7.6) if 0 else B.lathe(KS, [(7.3, 0), (7.3, 1.2), (6.9, 1.35)], (0, H, 0), 24, (0, pi / 24, 0)); B.lathe('kursun', [(6.9 * cos(t), 1.3 + 6.4 * sin(t)) for t in [i / 14 * 1.37 for i in range(15)]], (0, H, 0), 48); B.lathe('demir', [(1.5, 0), (1.5, 1.1), (1.7, 1.15), (0, 1.7)], (0, H + 7.35, 0), 16)
    # giriş bölümü: bugün üstü açık 7,60 × 7,60 bahçe
    x0, x1, z0, z1 = GX - 3.8, GX + 3.8, 7.9, 15.5
    for a, b in (((x0, z1), (x0, z0)), ((x1, z0), (x1, z1))): M, L = cerceve(a, b); B.push(M); duvar(B, KS, L, T, lambda x: 4.6 + .8 * sin(x * 1.3), [dict(x0=.3, x1=.3001, y0=9, y1=9.1)]); duvar(B, KS, L, T, lambda x: 4.6 + .8 * sin(x * 1.3), z=-.8, arka=True); duvar(B, KS, L, T, lambda x: 4.6 + .8 * sin(x * 1.3), z=-.8); [B.box(KS, (q, 4.5 + .8 * sin(q * 1.3), -.4), (.5, .3, .82)) for q in [i * .5 + .25 for i in range(15)]]; B.pop()
    [(B.push(tr(sx, 5.2, 8.1) @ rz(sz)), [B.face(KS, [(-1.6 + i * .8, 0, 0), (-.8 + i * .8, 0, 0), (-1.2 + i * .8, 1.1, .35 * (i % 2))], toward=V(0, .3, 9)) for i in range(4)], B.pop()) for sx, sz in ((x0 + 1.6, 0), (x1 - 1.6, 0))]
    yatay(B, 'mermer-doseme', [(x0, z0 - 1.1), (x1, z0 - 1.1), (x1, z1 + 2.2), (x0, z1 + 2.2)], 0); [B.box('mermer', (GX + a * 2.5, .5, GZ + b * 2.4), (.7, 1.0, .7)) for a, b in ((-1, -1), (1, 1))]; [sutun(B, 'mermer', GX + a * 2.6, GZ + b * 2.4, 0, 1.5, .2, 'korint') for a, b in ((1, -1), (-1, 1))]; k = dict(x0=-.6, x1=.6, y0=0, y1=2.1, b='sivri'); B.push(tr(-4.8, 0, 7.9)); soveler(B, 'mermer', k, .3, .08, alt=False); soge(B, 'mermer', k, 1.0, esik=False); B.pop()
    # taç kapı: gri ve beyaz mermer
    M_, G_ = 'mermer', 'gri'; Wt, Ht, w = 8.0, 9.0, 3.3; B.push(tr(GX, 0, 17.6)); nh = 4.1; o = dict(x0=-w / 2, x1=w / 2, y0=0, y1=5.4, b='sivri'); duvar(B, M_, Wt, T, Ht, [dict(o, y0=T)], x0=-Wt / 2, adim=1); [B.face(KS, [(s * Wt / 2, T, 0), (s * Wt / 2, T, -2.1), (s * Wt / 2, Ht, -2.1), (s * Wt / 2, Ht, 0)], toward=V(s * 99, 1, 0)) for s in (-1, 1)]; B.face(M_, [(-Wt / 2, Ht, 0), (Wt / 2, Ht, 0), (Wt / 2, Ht, -2.1), (-Wt / 2, Ht, -2.1)], toward=V(0, 99, 0)); B.push(tr(0, 0, -2.1) @ ry(pi)); duvar(B, KS, Wt, T, Ht, [dict(x0=-.85, x1=.85, y0=T, y1=2.7)], x0=-Wt / 2); B.pop()
    [B.face(M_, [(s * w / 2, 0, 0), (s * w / 2, 0, -1.3), (s * w / 2, 5.6, -1.3), (s * w / 2, 5.6, 0)], toward=V(0, 1, 0)) for s in (-1, 1)]; kp = dict(x0=-.85, x1=.85, y0=0, y1=2.7); B.push(tr(0, 0, -1.3)); duvar(B, M_, w, 0, 7.6, [kp], x0=-w / 2); soveler(B, G_, kp, .22, .07, alt=False); soge(B, M_, kp, .8, esik=False)
    for i in range(7): B.box(G_ if i % 2 else M_, (-.96 + i * .32, 2.98, .05), (.31, .5, .14)) 
    B.box('kufi', (0, 3.6, .05), (w - .3, .42, .1)); B.pop(); B.push(tr(0, nh, 0)); mukarnas(B, M_, w, 1.3, 3.148, 8); B.pop()
    K = kenar(o, 44)                                                                # iki renkli iri düğümlü geçme
    for f, m in ((0, M_), (pi, G_)): B.tube(m, [(-w / 2 - .32 - .13 * sin(i / 80 * 9 * pi + f), 5.4 * i / 80, .1 + .07 * cos(i / 80 * 9 * pi + f)) for i in range(81)] + [(x * 1.2 + 0, ust(o, x) + .32 + .13 * sin(j / 44 * 7 * pi + f), .1 + .07 * cos(j / 44 * 7 * pi + f)) for j, x in enumerate(K)] + [(w / 2 + .32 + .13 * sin(i / 80 * 9 * pi + f), 5.4 * (1 - i / 80), .1 + .07 * cos(i / 80 * 9 * pi + f)) for i in range(81)], .062, 10)
    for s in (-1, 1):
        burma(B, M_, s * (w / 2 + .02), 0, 4.1, .06, .15, 7)
        for i in range(12):
            for j in range(4): B.box(G_ if (i + j) % 2 else M_, (s * (2.45 + j * .36), .5 + i * .36, .03), (.25, .25, .05), (0, 0, pi / 4))
        [B.box(G_, (s * q, 3.1, .03), (.07, 6, .07)) for q in (2.18, 3.8)]
    [rozet(B, G_, x, y, .03, .42, 12, .2) for x, y in ((-2.5, 6.4), (2.5, 6.4), (0, 7.75))]; B.box('kufi', (0, 8.35, .06), (Wt - .5, .62, .12)); [B.box(G_, (0, y, .05), (Wt - .3, .09, .14)) for y in (7.98, 8.72)]; B.box(M_, (0, Ht + .08, -.9), (Wt + .3, .22, 2.4)); B.pop()
    # cadde, kaldırım, çevre
    yatay(B, 'doseme', [(-24, 15.5), (26, 15.5), (26, 34), (-24, 34)], -.1); yatay(B, 'doseme', [(-14.2, 7), (14.2, 7), (14.2, 15.5), (-14.2, 15.5)], -.1); yatay(B, 'doseme', [(-24, -17), (-14.2, -17), (-14.2, 15.5), (-24, 15.5)], -.1); yatay(B, 'doseme', [(14.2, -17), (26, -17), (26, 15.5), (14.2, 15.5)], -.1); B.box('mermer', (GX, -.05, 18.4), (6.5, .1, 1.8))
    for x in (6, 12, 18): bank(B, x, 21, pi, -.1); 
    for x in (3, 15, 24): B.lathe('demir', [(.12, 0), (.06, .3), (.05, 3.8), (.2, 4)], (x, -.1, 25), 8); lale(B, 'isik-beyaz', x, 4.15, 25, .24)
    levha(B, 1.6, 20, -.2, -.1, 'Karatay Medresesi|Çini Eserleri Müzesi'); [B.box('gri', (0, -.02, 34.2), (52, .22, .4))]; return B
def yok():
    B = Builder(); B.box('koyu', (0, .5, 0), (3.2, 1, 3.2)); B.box('koyu', (0, .5, -2.6), (1.0, 1, 1.0)); return B
def zemin(x, z):
    k = np.clip(1 - (np.hypot(x + 20, (z - 150) * .95) - 20) / 85, 0, 1); return -.16 + 19 * k * k * (3 - 2 * k)
def yol(x, z): return np.maximum(yumusak((5.5 - np.abs(z - 41)) / .6), yumusak((5.5 - np.abs(x - 36)) / .6))
def renk(x, z, y, ny):
    n = .5 + .3 * np.sin(x * .23) * np.sin(z * .19 + 1) + .2 * np.sin(x * .7 + z * .5); c = karis(linr('#6f7f47'), linr('#8a9159'), n); k = np.clip((-y + .6) / .6, 0, 1); c = karis(c, linr('#a8a49a'), k); return karis(c, linr('#5b5c5e'), yol(x, z) * k)
def araziKes(x, z): return (x > -23.5) & (x < 25.5) & (z > -16.5) & (z < 33.5)
ARAZI = dict(cx=0, cz=10, yari=70, R=900, n=190)
def model():
    U = Builder(); f = lambda r: (lambda x, z: None if (abs(x) < 34 and -30 < z < 50) or math.hypot(x + 20, z - 150) < 112 or abs(z - 41) < 15 or abs(x - 36) < 15 else (x, z))(r.uniform(-1, 1) * 300, r.uniform(-300, 330)); kent(U, 150, 3, f, zemin, (3, 6), .9)
    return {'ic': ic(), 'dis': dis(), 'yok': yok(), 'uzak-kent': U}
def serp(r):
    L = []
    for _ in range(150): a = r.random() * 2 * pi; d = r.uniform(5, 100); L.append((r.choice((10, 11, 11, 12, 14)), -20 + d * cos(a), 150 + d * sin(a), r.uniform(6, 11), r.uniform(.85, 1.1)))
    for i in range(22): L.append((11 if i % 3 else 12, -60 + i * 6, 48.5, r.uniform(5.5, 7), 1)); L.append((11, -40 + i * 7, -34 - r.random() * 4, r.uniform(6, 8), 1))
    L += [(14, GX - 3, 9.4, 4.2, 1, 0), (11, 10, 27, 5.2, 1, -.1), (11, 20, 27, 5.6, 1, -.1), (11, -18, 26, 5.4, 1, -.1)]; return L
DURAK = [('kapi', GX, 0, 20.5), ('giris', GX, 0, 11), ('kubbe', 2.4, 0, 1), ('eyvan', 0, 0, -9), ('turbe', -10, 0, -8.6), ('cini', 11.6, 0, 3), ('guney', -11.6, 0, 3)]
