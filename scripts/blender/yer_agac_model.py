#!/usr/bin/env python3
"""Bozkır, kıyı ve kasaba ağaçları + otlar: kavak, karaçam, yuvarlak ağaç, meşe, söğüt, servi, kuru çalı, geven; ot kartları.
Biçimler sumela_agac_model.py ile aynı araçlardan kurulur. Çıktı: t8…t15.png, ot0…ot2.png
Çalıştırma: python scripts/blender/yer_agac_model.py CIKTI [kare] [örnek]"""
import os, sys
K = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sumela_agac_model.py')).read(); exec(K[:K.index('for i, (A, m) in enumerate(')])
def tac(A, c, R, n, r, en=.0048, boy=.0125, bas=.85, m=1):   # yaprak topağı
    for _ in range(n): v = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * R * r.uniform(.35, 1.15); v.z *= bas; A.yaprak(c + v, Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(-.15, .5))).normalized(), en, boy * r.uniform(.8, 1.3), m + r.randrange(3), r)
def kavak(seed, en=.085):
    r = random.Random(seed); A = Ag(); A.cubuk((0, 0, 0), (0, 0, .93), .011, .002)
    for k in range(120): z = .1 + .87 * k / 120; R = en * (sin(pi * min(1, (z - .04) / .98)) ** .55) * r.uniform(.6, 1.05); a = k * 2.4; p = Vector((R * .6 * cos(a), R * .6 * sin(a), z)); A.cubuk((0, 0, z - .06), p, .002, .001, 0, 3); tac(A, p, R * .55 + .008, 210, r, .0038, .010, 1.5)
    return A
def karacam(seed, en=.24):
    r = random.Random(seed); A = Ag(); A.cubuk((0, 0, 0), (r.uniform(-.02, .02), 0, .9), .019, .006)
    for k in range(38):
        z = .36 + .58 * (k / 38) ** .9; a = k * 2.4; R = en * (1 - (z - .36) / .75) * r.uniform(.6, 1.1); e = Vector((R * cos(a), R * sin(a), z + .04)); A.cubuk((0, 0, z - .04), e, .006, .002, 0, 4)
        for j in range(4): q = e * (.55 + .15 * j) + Vector((r.gauss(0, .02), r.gauss(0, .02), r.gauss(.012, .012) + z * (.45 - .15 * j))); tac(A, q, .035 + .015 * r.random(), 190, r, .0013, .021, .5)
    tac(A, Vector((0, 0, .945)), .04, 320, r, .0013, .021, .7); return A
def yuvarlak(seed, en=.32, bas=.24, n=46, boy=.0125):
    r = random.Random(seed); A = Ag(); top = Vector((r.uniform(-.03, .03), 0, bas + .14)); A.cubuk((0, 0, 0), top, .026, .016)
    for k in range(n): a = k * 2.4; u = ((k + .5) / n) ** .5; h = math.sqrt(max(0, 1 - (u * .94) ** 2)); e = Vector((en * u * cos(a), en * u * sin(a), bas + .30 + h * .33 * (1, .3, -.5)[k % 3] + r.uniform(-.03, .03))); A.cubuk(top, e, .007, .002, 0, 4); tac(A, e, .075 * r.uniform(.8, 1.25), 760, r, .0046, boy)
    tac(A, Vector((0, 0, bas + .36)), en * .55, 2600, r); return A
def sogut(seed):
    r = random.Random(seed); A = Ag(); A.cubuk((0, 0, 0), (.02, 0, .42), .03, .02)
    for k in range(230):
        a = k * 2.4; u = ((k + .5) / 230) ** .5; p = Vector((.30 * u * cos(a), .30 * u * sin(a), .66 + .28 * math.sqrt(1 - (u * .9) ** 2))); L = r.uniform(.18, .52) * (.6 + .5 * u)
        if k % 6 == 0: A.cubuk((.02, 0, .4), p, .008, .002, 0, 4)
        n = int(L / .0085)
        for j in range(n): q = p + Vector((cos(a) * .06 * j / n, sin(a) * .06 * j / n, -L * j / n + .02)); [A.yaprak(q, Vector((r.gauss(0, .7), r.gauss(0, .7), -.8)).normalized(), .0026, .021, 1 + r.randrange(3), r) for _ in range(3)]
    return A
def servi(seed):
    r = random.Random(seed); A = Ag(); A.cubuk((0, 0, 0), (0, 0, .2), .012, .01)
    for k in range(150): z = .04 + .93 * k / 150; R = .075 * sin(pi * min(1, z * .93 + .1)) ** .7 * r.uniform(.8, 1.08); a = k * 2.4; tac(A, Vector((R * .55 * cos(a), R * .55 * sin(a), z)), R * .55 + .006, 190, r, .0016, .013, 1.9)
    return A
def kurucali(seed):
    r = random.Random(seed); A = Ag()
    for k in range(85):
        a = k * 2.4; e = Vector((cos(a) * r.uniform(.1, .42), sin(a) * r.uniform(.1, .42), r.uniform(.2, .55))); A.cubuk((0, 0, 0), e, .006, .002, 0, 4)
        for j in range(7): q = e * r.uniform(.45, 1); d = (e.normalized() + Vector((r.gauss(0, .6), r.gauss(0, .6), r.gauss(.2, .4)))).normalized(); A.cubuk(q, q + d * .1, .002, .001, 0, 3); tac(A, q + d * .1, .03, 34, r, .003, .010)
    return A
def geven(seed):
    r = random.Random(seed); A = Ag()
    for k in range(5200): a = r.random() * 2 * pi; u = math.sqrt(r.random()); h = .30 * math.sqrt(max(0, 1 - u * u)); p = Vector((.40 * u * cos(a), .40 * u * sin(a), h * r.uniform(.55, 1))); n = Vector((p.x, p.y, p.z + .1)).normalized(); A.yaprak(p, (n + Vector((r.gauss(0, .5), r.gauss(0, .5), r.gauss(.1, .4)))).normalized(), .0035, .055, 1 + r.randrange(3), r)
    return A
def ot(seed, n=170, boy=.6, en=.007, bas=False):
    r = random.Random(seed); A = Ag()
    for k in range(n):
        a = r.random() * 2 * pi; d = .17 * math.sqrt(r.random()); p = Vector((d * cos(a), d * sin(a), 0)); L = boy * r.uniform(.45, 1.1); e = Vector((cos(a) * r.uniform(.05, .6), sin(a) * r.uniform(.05, .6), 1)).normalized(); m = 1 + r.randrange(3); P = [p + e * L * t + Vector((cos(a), sin(a), 0)) * .16 * L * t * t - Vector((0, 0, .18 * L * t ** 3)) for t in (0, .35, .7, 1)]
        for q, s, w0, w1 in zip(P, P[1:], (1, .85, .55), (.85, .55, .08)): y = Vector((-sin(a + .9), cos(a + .9), 0)); i = len(A.V); A.V += [q - y * en * w0, q + y * en * w0, s + y * en * w1, s - y * en * w1]; A.F.append((i, i + 1, i + 2, i + 3)); A.M.append(m)
        if bas and k % 5 == 0: c = P[-1]; [A.yaprak(c, Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(.7, .5))).normalized(), .011, .034, 4 + k // 5 % 2, r) for _ in range(9)]
    return A
P1, C1, M1, M2, S1, V1, KU, GE = Y('#4f6a35', '#617d42', '#7a9552'), Y('#33462c', '#425837', '#566d45'), Y('#4a6431', '#5d7a3c', '#76924d'), Y('#4c5a30', '#5f6e3a', '#79874a'), Y('#66803f', '#7b9450', '#94a966'), Y('#26382a', '#324735', '#445a42'), Y('#7a7048', '#8d8258', '#a0956b'), Y('#7d8456', '#949a69', '#aba97a'); kc = mat('kabuk2', '#6e6558', 0); IS = [(kavak(3), [kc] + P1, 't8'), (kavak(9, .11), [kc] + P1, 't9'), (karacam(4), [kb] + C1, 't10'), (yuvarlak(5), [kb] + M1, 't11'), (yuvarlak(11, .36, .16, 40, .0145), [kb] + M2, 't12'), (sogut(6), [kc] + S1, 't13'), (servi(2), [kb] + V1, 't14'), (kurucali(8), [kb] + KU, 't15')]
SEC = os.environ.get('SEC'); 
for A, m, ad in IS:
    if not SEC or ad in SEC.split(','): cek(A, m, ad, SIZE)
if SEC: sys.exit()
cek(ot(2), [kb] + Y('#4d6a30', '#62803c', '#7d9a4e'), 'ot1', SIZE, 1.06, 10, .46); cek(ot(3, 150, .62, .0055), [kb] + Y('#a39158', '#b7a56a', '#c9b980'), 'ot2', SIZE, 1.06, 10, .46); cek(ot(4, 120, .5, .006, True), [kb] + Y('#4d6a30', '#62803c', '#7d9a4e') + [mat('c', '#e8c84a'), mat('c', '#e9e4ea')], 'ot3', SIZE, 1.06, 10, .46); cek(geven(5), [kb] + GE, 'geven', SIZE, 1.06, 12, .3)
