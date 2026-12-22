#!/usr/bin/env python3
"""Sümela'nın yeniden modellenen bölümleri: avlu, kaya kilisesi (dış cephe, şapel çıkması, iç mekân), çeşme, hizmet yapıları, avluya bakan duvarlar, kapı, merdivenler, su kemeri.
Plan: src/app/games/sumela/site.ts (dump-sumela.ts). Biçimler fotoğraflara bakılarak kuruldu; ölçüler taramadan kestirildi.
Çalıştırma:
  python scripts/blender/sumela_yapi.py plan.json TARAMA_KLASORU DOKU_KLASORU CIKTI bak [görüntü adları]     → denetim görüntüleri
  python scripts/blender/sumela_yapi.py plan.json TARAMA_KLASORU DOKU_KLASORU CIKTI pisir avlu|yol [boyut] [örnek]   → sumela-<ad>.glb + <ad>-ham.npy (ışık)"""
import bpy, json, math, os, random, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import galata_yapi as gy
from galata_yapi import Builder, V, mesh, rx, ry, rz, tr
gy.TILE.update(moloz=2.5, koyutas=3.0, kesme=2.35, doseme=2.4, ahsap=1.5, kiremit=1.6, siva=3.0, toprak=4.0, kayalik=9.0); gy.MATS.update({'moloz': ('#968b77', .95, 0), 'koyutas': ('#77706a', .95, 0), 'kesme': ('#cdbd9b', .9, 0), 'doseme': ('#9f9a90', .85, 0), 'ahsap': ('#8a5430', .7, 0), 'kiremit': ('#8d4a38', .9, 0), 'siva': ('#e3dccb', .95, 0), 'toprak': ('#7a6a50', 1, 0),
    'kayalik': ('#8d877c', 1, 0), 'koyu': ('#14110f', 1, 0), 'demir': ('#26262a', .6, .4), 'sari': ('#d9a520', .7, 0), 'su': ('#2f4a4c', .1, 0), 'pirinc': ('#b98d3e', .35, .8), 'mum': ('#f3e6c4', .8, 0), 'fresk-dis': ('#6f6358', .9, 0), 'fresk-ic': ('#6b5b52', .9, 0), 'levha': ('#4a1f1c', .6, 0), 'yazi': ('#f1ece2', .6, 0)})
P = json.load(open(sys.argv[1])); SCAN, DOKU, OUT, MOD = sys.argv[2:6]; os.makedirs(OUT, exist_ok=True)
pi, sin, cos = math.pi, math.sin, math.cos; rnd = random.Random(12); C = P['CHURCH']; F0 = C['floor']

def cerceve(a, b, y=0):
    """Yerel eksen: x a'dan b'ye, y yukarı, z = x × y (dışarı)"""
    d = V(b[0] - a[0], 0, b[1] - a[1]); L = np.linalg.norm(d); d /= L; M = np.eye(4); M[:3, 0] = d; M[:3, 1] = 0, 1, 0; M[:3, 2] = -d[2], 0, d[0]; M[:3, 3] = a[0], y, a[1]; return M, L
def ust(o, x):
    """Açıklığın üst kenarı. bicim: duz, kemer (yarım daire), sivri"""
    if o.get('b', 'duz') == 'duz': return o['y1']
    w = (o['x1'] - o['x0']) / 2; t = min(1, abs(x - (o['x0'] + o['x1']) / 2) / w); return o['y1'] + (w * math.sqrt(max(0, 1 - t * t)) if o['b'] == 'kemer' else w * 1.12 * (1 - t ** 1.75) ** .8)
def kenar(o, k=9): return [o['x0'] + (o['x1'] - o['x0']) * (.5 - .5 * cos(pi * i / k)) for i in range(k + 1)] if o.get('b', 'duz') != 'duz' else [o['x0'], o['x1']]
def duvar(B, mat, L, y0, y1, acik=(), x0=0, uv=None, z=0, arka=None, adim=2.5):
    """Açıklıklı düz duvar (z düzleminde, +z'ye bakar). y0, y1 sayı ya da x'in işlevi"""
    f0 = y0 if callable(y0) else (lambda x: y0); f1 = y1 if callable(y1) else (lambda x: y1); X = {round(x0, 4), round(x0 + L, 4)} | {round(x, 4) for o in acik for x in kenar(o)}; n = max(1, int(L / adim)); X |= {round(x0 + L * i / n, 4) for i in range(n + 1)}; X = sorted(x for x in X if x0 - 1e-6 <= x <= x0 + L + 1e-6)
    for a, b in zip(X, X[1:]):
        if b - a < 1e-3: continue
        c = (a + b) / 2; S = sorted((o for o in acik if o['x0'] < c < o['x1']), key=lambda o: o['y0']); la, lb = f0(a), f0(b)
        for o in S + [None]:
            ha, hb = (o['y0'], o['y0']) if o else (f1(a), f1(b))
            if max(ha - la, hb - lb) > 1e-3:
                Q = [(a, la, z), (b, lb, z), (b, max(hb, lb), z), (a, max(ha, la), z)]; B.face(mat, Q, [uv(p[0], p[1]) for p in Q] if uv else [(p[0], p[1]) for p in Q], toward=V(c, (la + ha) / 2, z + (9 if arka is None else -9)))
            if o: la, lb = ust(o, a), ust(o, b)
def soge(B, mat, o, d, z=0, esik=True):
    """Açıklığın iç yüzleri: z'den içeri d kadar"""
    K = kenar(o); m = V((o['x0'] + o['x1']) / 2, (o['y0'] + o['y1']) / 2, z - d / 2); R = [(o['x0'], o['y0'])] + [(x, ust(o, x)) for x in K] + [(o['x1'], o['y0'])]
    if esik: R.append(R[0])
    s = 0
    for (a, ya), (b, yb) in zip(R, R[1:]):
        l = math.hypot(b - a, yb - ya)
        if l < 1e-4: continue
        B.face(mat, [(a, ya, z), (b, yb, z), (b, yb, z - d), (a, ya, z - d)], [(s, 0), (s + l, 0), (s + l, d), (s, d)], toward=m); s += l
def soveler(B, mat, o, w=.16, t=.05, z=0, alt=True):
    """Pencere ya da kapının taş çerçevesi: yüzeyden t kadar taşar"""
    big = dict(o, x0=o['x0'] - w, x1=o['x1'] + w, y0=o['y0'] - (w if alt else 0)); K = kenar(o); big['y1'] = o['y1'] + (w if o.get('b', 'duz') == 'duz' else 0)
    ic = [(o['x0'], o['y0'])] + [(x, ust(o, x)) for x in K] + [(o['x1'], o['y0'])]; KB = kenar(big); dis = [(big['x0'], o['y0'])] + [(x, ust(big, x)) for x in KB] + [(big['x1'], o['y0'])]; m = V((o['x0'] + o['x1']) / 2, (o['y0'] + o['y1']) / 2, z)
    for (a, b), (p, q) in zip(zip(ic, ic[1:]), zip(dis, dis[1:])):
        B.face(mat, [(*a, z + t), (*b, z + t), (*q, z + t), (*p, z + t)], toward=V(m[0], m[1], z + 50)); B.face(mat, [(*p, z), (*q, z), (*q, z + t), (*p, z + t)], out=m)
        B.face(mat, [(*a, z - .02), (*b, z - .02), (*b, z + t), (*a, z + t)], toward=m)
    if alt: B.box(mat, ((o['x0'] + o['x1']) / 2, o['y0'] - w / 2, z + t * .75), (o['x1'] - o['x0'] + 2 * w + .08, w, t * 1.5 + .05))
def pencere(B, o, z=0, d=.32, sove='kesme', kasa='ahsap', w=.15, bol=True, ic='koyu'):
    """Söveli, içi karanlık, ahşap kasalı pencere"""
    if sove: soveler(B, sove, o, w, .05, z)
    soge(B, sove or 'siva', o, d, z); K = kenar(o); pts = [(o['x0'], o['y0'])] + [(x, ust(o, x)) for x in K] + [(o['x1'], o['y0'])]; B.face(ic, [(x, y, z - d) for x, y in pts], toward=V(pts[0][0], pts[0][1], z + 50)); q = z - d + .05; W, H = o['x1'] - o['x0'], o['y1'] - o['y0']; cx = (o['x0'] + o['x1']) / 2
    if kasa:
        for s in (-1, 1): B.box(kasa, (cx + s * (W / 2 - .03), o['y0'] + H / 2, q), (.06, H, .07))
        B.box(kasa, (cx, o['y0'] + .03, q), (W, .06, .07))
        if o.get('b', 'duz') == 'duz': B.box(kasa, (cx, o['y1'] - .03, q), (W, .06, .07))
        else: B.tube(kasa, [(x, ust(o, x) - .02, q) for x in K], .04, 5)
        if bol: B.box(kasa, (cx, o['y0'] + H / 2, q), (.045, H, .05)); B.box(kasa, (cx, o['y0'] + H * .55, q), (W, .045, .05))
def besik(B, x0, x1, z0, z1, y, h, sac=.35, alin='moloz', kal=.12):
    """Beşik çatı: mahya x boyunca; kiremit dalgası dokudan, saçak ucu oluklu"""
    zm = (z0 + z1) / 2; hw = (z1 - z0) / 2; e = h / hw
    for s in (-1, 1):
        a, b = zm, zm + s * (hw + sac); ya, yb = y + h, y - e * sac; l = math.hypot(b - a, ya - yb); Q = [(x0 - sac, ya, a), (x1 + sac, ya, a), (x1 + sac, yb, b), (x0 - sac, yb, b)]; U = [(0, 0), (x1 - x0 + 2 * sac, 0), (x1 - x0 + 2 * sac, -l), (0, -l)]
        B.face('kiremit', [(p[0], p[1] + kal, p[2]) for p in Q], U, toward=V(p0x(Q), 99, b)); B.face('ahsap', Q, toward=V(p0x(Q), -99, b)); B.face('ahsap', [Q[2], Q[3], (Q[3][0], Q[3][1] + kal, Q[3][2]), (Q[2][0], Q[2][1] + kal, Q[2][2])], toward=V(p0x(Q), yb, b + s * 9)); oluk(B, V(Q[3][0], yb + kal, b), V(Q[2][0], yb + kal, b), V(0, ya - yb, a - b) / l)
        for q, r_ in ((x0, -9), (x1, 9)): B.face(alin, [(q, y, zm), (q, y, zm + s * hw), (q, y + h, zm)], [(0, y), (hw, y), (0, y + h)], toward=V(q + r_, y, zm)); B.face('ahsap', [(q + math.copysign(sac, r_), ya, a), (q + math.copysign(sac, r_), yb, b), (q + math.copysign(sac, r_), yb + kal, b), (q + math.copysign(sac, r_), ya + kal, a)], toward=V(q + r_ * 9, y, zm))
    B.tube('kiremit', [(x0 - sac, y + h + kal, zm), (x1 + sac, y + h + kal, zm)], .09, 8)
def p0x(Q): return sum(p[0] for p in Q) / len(Q)
def oluk(B, a, b, yon, r=.1, uz=.42):
    """Saçak ucundaki kiremitler: 20 cm aralıklı yarım silindirler"""
    d = b - a; L = np.linalg.norm(d); d /= L; n = max(1, int(L / .2)); up = np.cross(d, yon); up = up if up[1] > 0 else -up
    for i in range(n):
        c = a + d * ((i + .5) * L / n) - yon * .06
        for k in range(4):
            t0, t1 = pi * k / 4, pi * (k + 1) / 4; p = [c + d * (r * .82 * cos(t)) + up * (r * .8 * sin(t)) for t in (t0, t1)]; q = [p[1] + yon * uz, p[0] + yon * uz]; B.face('kiremit', [*p, *q], [(i * .2 + .1 + .08 * cos(t0), 0), (i * .2 + .1 + .08 * cos(t1), 0), (i * .2 + .1 + .08 * cos(t1), uz), (i * .2 + .1 + .08 * cos(t0), uz)], out=c - up * .1, smooth=True)
def tekcati(B, L, y, h, der, sac=.45, x0=0, kal=.12, taban=None):
    """Avluya eğimli tek yüz çatı: saçak z=+sac, arka yüksek z=-der"""
    e = h / der; Q = [(x0, y + h, -der), (x0 + L, y + h, -der), (x0 + L, y - e * sac, sac), (x0, y - e * sac, sac)]; l = math.hypot(der + sac, h + e * sac); m = V(x0 + L / 2, 0, 0)
    B.face('kiremit', [(p[0], p[1] + kal, p[2]) for p in Q], [(0, 0), (L, 0), (L, -l), (0, -l)], toward=m + V(0, 99, 0)); B.face('ahsap', Q, toward=m - V(0, 99, 0)); B.face('ahsap', [Q[2], Q[3], (Q[3][0], Q[3][1] + kal, sac), (Q[2][0], Q[2][1] + kal, sac)], toward=m + V(0, y, 99))
    for x, s in ((x0, -9), (x0 + L, 9)): B.face('ahsap', [(x, y + h, -der), (x, y - e * sac, sac), (x, y - e * sac + kal, sac), (x, y + h + kal, -der)], toward=V(x + s, y, 0)); B.face('siva', [(x, y - .02, 0), (x, y + h, -der), (x, y - .02, -der)], toward=V(x + s, y, 0)); taban is None or B.face('moloz', [(x, taban, 0), (x, taban, -der), (x, y, -der), (x, y, 0)], toward=V(x + s, y, 0))
    oluk(B, V(x0, y - e * sac + kal, sac), V(x0 + L, y - e * sac + kal, sac), V(0, h + e * sac, -(der + sac)) / l); n = int(L / .6)
    for i in range(n + 1): B.box('ahsap', (x0 + .05 + (L - .1) * i / max(1, n), y - e * sac * .5 - .07, sac * .5 - .02), (.09, .1, sac), (math.atan(e), 0, 0))
def korkuluk(B, pts, h=1.0, ara=1.6):
    """Ahşap korkuluk: köşe ve ara dikmeler, iki kayıt, sık çubuk"""
    for a, b in zip(pts, pts[1:]):
        a, b = V(*a), V(*b); L = np.linalg.norm(b - a); n = max(1, round(L / ara)); M, l = cerceve((a[0], a[2]), (b[0], b[2])); yaw = -math.atan2(b[2] - a[2], b[0] - a[0]); eg = math.atan2(b[1] - a[1], l)
        for i in range(n + 1): p = a + (b - a) * i / n; B.box('ahsap', (p[0], p[1] + h * .53, p[2]), (.1, h * 1.06, .1), (0, yaw, 0)); 
        for y in (h, h * .16): m = (a + b) / 2; B.push(tr(m[0], m[1] + y, m[2]) @ ry(yaw) @ rz(eg)); B.box('ahsap', (0, 0, 0), (L, .07, .085)); B.pop()
        k = max(1, int(L / .19))
        for i in range(k): p = a + (b - a) * (i + .5) / k; B.box('ahsap', (p[0], p[1] + h * .57, p[2]), (.035, h * .8, .035), (0, yaw, 0), skip='tb')
def basamak(B, a, b, w, mat='doseme', yuk=.175, dip=1.2, yan=True):
    """a, b: (x, z, y) uç noktalar; yüksekten alçağa"""
    if a[2] < b[2]: a, b = b, a
    M, L = cerceve(a[:2], b[:2]); n = max(1, round((a[2] - b[2]) / yuk)); r = (a[2] - b[2]) / n; t = L / n; B.push(M)
    for i in range(n):
        y = a[2] - r * i; x = t * i; B.face(mat, [(x, y, -w / 2), (x + t, y, -w / 2), (x + t, y, w / 2), (x, y, w / 2)], [(x * 1.0, -w / 2), (x + t, -w / 2), (x + t, w / 2), (x, w / 2)], toward=V(x, 99, 0)); j = i * .37; B.face('kesme', [(x + t, y - r, -w / 2), (x + t, y - r, w / 2), (x + t, y, w / 2), (x + t, y, -w / 2)], [(j, 0), (j + w, 0), (j + w, r), (j, r)], toward=V(x + 99, y, 0))
        if yan:
            for s in (-1, 1): B.face('koyutas', [(x, y - dip, s * w / 2), (x + t, y - dip, s * w / 2), (x + t, y, s * w / 2), (x, y, s * w / 2)], [(x, y - dip), (x + t, y - dip), (x + t, y), (x, y)], toward=V(x, y, s * 99))
    B.pop()
def yatay(B, mat, poly, y): B.face(mat, [(p[0], y, p[1]) for p in poly], toward=V(poly[0][0], 999, poly[0][1]))
def parapet(B, a, b, y0, y1, w=.42, dip=0, mat='moloz'):
    """a→b taş korkuluk duvarı; y0,y1 iki uçtaki zemin; üstte açık renk harpuşta"""
    M, L = cerceve(a, b); h = .92; B.push(M); f = lambda x: y0 + (y1 - y0) * x / L
    for s in (-1, 1): Q = [(0, y0 - dip, s * w / 2), (L, y1 - dip, s * w / 2), (L, y1 + h, s * w / 2), (0, y0 + h, s * w / 2)]; B.face(mat, Q, [(p[0], p[1]) for p in Q], toward=V(L / 2, y0, s * 99))
    for x, y in ((0, y0), (L, y1)): B.face(mat, [(x, y - dip, -w / 2), (x, y - dip, w / 2), (x, y + h, w / 2), (x, y + h, -w / 2)], out=V(L / 2, y, 0))
    e = math.atan2(y1 - y0, L); B.push(tr(L / 2, (y0 + y1) / 2 + h + .045, 0) @ rz(e)); B.box('kesme', (0, 0, 0), (math.hypot(L, y1 - y0) + .06, .11, w + .12)); B.pop(); B.pop()
dizi = lambda x0, x1, n, w, y0, h, **k: [dict(x0=x0 + (x1 - x0) * (i + .5) / n - w / 2, x1=x0 + (x1 - x0) * (i + .5) / n + w / 2, y0=y0, y1=y0 + h, **k) for i in range(n)]

# ============================================================ AVLU
def kilise(B):
    M, _ = cerceve(C['w0'], [C['w0'][0] + C['d'][0], C['w0'][1] + C['d'][1]]); L = C['len']; B.push(M); uvd = lambda u, y: (u / L, (y - .2) / 9.0); IC = lambda px, py: (px / 4096, 1 - py / 3240)
    P_ = [(-.6, 7.0), (0, 7.3), (1.2, 8.1), (2.6, 8.7), (4.2, 8.6), (5.6, 8.0), (7.2, 7.1), (8.8, 6.2), (10.2, 5.4), (11.7, 4.7)]
    def tepe(x):
        for (a, ya), (b, yb) in zip(P_, P_[1:]):
            if x <= b: return ya + (yb - ya) * (x - a) / (b - a) + .06 * sin(x * 7)
        return P_[-1][1]
    kapi = dict(x0=C['door'][0], x1=C['door'][1], y0=F0, y1=F0 + 1.75, b='sivri'); w1, w2, w3, w4 = dict(x0=3.4, x1=4.05, y0=4.0, y1=5.0), dict(x0=5.3, x1=6.7, y0=7.0, y1=7.75), dict(x0=8.0, x1=8.75, y0=5.75, y1=6.25), dict(x0=.35, x1=.8, y0=4.3, y1=5.2)
    apsis = dict(x0=6.5, x1=8.9, y0=F0, y1=F0 + 1.9, b='kemer'); duvar(B, 'fresk-dis', L, F0 - .2, tepe, [kapi, w1, w2, w3, w4, apsis], uv=uvd, adim=.6)
    soveler(B, 'kesme', kapi, .2, .06, alt=False); soge(B, 'siva', kapi, C['thick'], esik=False); soge(B, 'siva', w1, C['thick'])
    for w in (w2, w3, w4): pencere(B, w, sove=None, d=.45, bol=w is w2)
    for x in (w1['x0'] + .03, w1['x1'] - .03): B.box('ahsap', (x, 4.5, -.2), (.06, 1, .08))
    for y in (4.03, 4.97): B.box('ahsap', (3.725, y, -.2), (.65, .06, .08))
    # duvarın üstü: sıvalı pervaz, kaya ile buluşma
    X = [i * .65 for i in range(19)]
    for a, b in zip(X, X[1:]): B.face('siva', [(a, tepe(a), 0), (b, tepe(b), 0), (b, tepe(b) + .1, -1.6), (a, tepe(a) + .1, -1.6)], toward=V(a, 99, 0))
    B.face('fresk-ic', [(L, F0, 0), (L, F0, -1.4), (L, 4.8, -1.4), (L, 4.7, 0)], [IC(3040, 2900), IC(3390, 2900), IC(3390, 1890), IC(3040, 1890)], toward=V(99, 3, -1))
    # ---- şapel çıkması: alt kat, sağ ön köşesi yuvarlak
    k = C['chapel']; u0, u1, o, y1 = k['u0'], k['u1'], k['out'], F0 + k['h']; r = 1.6; pv = dict(x0=8.05, x1=8.55, y0=2.55, y1=3.65)
    duvar(B, 'fresk-dis', u1 - r - u0, F0 + .55, y1, [pv], x0=u0, uv=uvd, z=o, adim=.8); pencere(B, pv, z=o, d=.4, w=.14, bol=False, ic='su')
    B.face('fresk-ic', [(u0, F0 + .55, 0), (u0, F0 + .55, o), (u0, y1, o), (u0, y1, 0)], [IC(1990, 2920), IC(2550, 2920), IC(2550, 2030), IC(1990, 2030)], toward=V(-99, 3, 1))
    yay = [(u1 - r + r * sin(t), o - r + r * cos(t)) for t in [i / 10 * pi / 2 for i in range(11)]] + [(u1, 0)]; s = 0
    for (a, za), (b, zb) in zip(yay, yay[1:]):
        l = math.hypot(b - a, zb - za); U = lambda q, y: IC(3040 + q * 256, 1870 + (y1 - y) * 256); B.face('fresk-ic', [(a, F0 + .55, za), (b, F0 + .55, zb), (b, y1, zb), (a, y1, za)], [U(s, F0 + .55), U(s + l, F0 + .55), U(s + l, y1), U(s, y1)], out=V(u1 - r, 3, o - r), smooth=True); s += l
    dis = [(u0, 0), (u0, o)] + yay; m = V(7.6, 3, .8); sis = lambda e: [(u + (-e if u == u0 else e * (.0 if q <= o - r + 1e-6 and u < u1 - .01 else (u - (u1 - r)) / r if u > u1 - r else 0)), q + (e if q >= o - 1e-6 else e * max(0, (q - (o - r)) / r) if u > u1 - r else 0)) for u, q in dis]
    D1 = sis(.07); s = 0
    for (a, za), (b, zb) in zip(D1, D1[1:]): l = math.hypot(b - a, zb - za); B.face('moloz', [(a, F0, za), (b, F0, zb), (b, F0 + .56, zb), (a, F0 + .56, za)], [(s, 0), (s + l, 0), (s + l, .56), (s, .56)], out=m); s += l
    B.face('siva', [(u, F0 + .56, q) for u, q in D1], toward=m + V(0, 99, 0)); D2 = sis(.2); yt = lambda q: y1 + .16 + (o - q) * .16
    for (a, za), (b, zb) in zip(D2, D2[1:]): B.face('kesme', [(a, y1 - .02, za), (b, y1 - .02, zb), (b, yt(zb), zb), (a, yt(za), za)], out=m + V(0, y1 - 3, 0))
    B.face('kesme', [(u, y1 - .02, q) for u, q in D2], toward=m - V(0, 99, 0)); B.face('siva', [(u, yt(q), q) for u, q in D2], toward=m + V(0, 99, 0))
    # üst küçük kademe: iki kemerli pencere
    a0, a1, oz, yb, ye = 5.35, 8.7, .85, y1 + .3, y1 + 1.85; W2 = [dict(x0=x, x1=x + .46, y0=yb + .45, y1=yb + .95, b='kemer') for x in (6.05, 7.15)]; egri = lambda x: ye + .35 * (1 - (abs(x - 6.6) / 2.1) ** 2); duvar(B, 'fresk-dis', a1 - a0, yb - .2, egri, W2, x0=a0, uv=lambda u, y: ((u - 2.6) / L, (y - 3.5) / 9), z=oz, adim=.4)
    for w in W2: pencere(B, w, z=oz, d=.3, sove=None, bol=False); soveler(B, 'siva', w, .08, .035, z=oz)
    for q in (a0, a1): B.face('siva', [(q, yb - .3, 0), (q, yb - .3, oz), (q, egri(q), oz), (q, egri(q) + .25, 0)], toward=V(6.9 + (q - 6.9) * 9, yb, 0))
    X = [a0 - .1 + (a1 - a0 + .2) * i / 10 for i in range(11)]
    for a, b in zip(X, X[1:]): B.face('siva', [(a, egri(a) + .02, oz + .1), (b, egri(b) + .02, oz + .1), (b, egri(b) + .32, -.05), (a, egri(a) + .32, -.05)], toward=V(a, 99, 0)); B.face('siva', [(a, egri(a) - .06, oz + .1), (b, egri(b) - .06, oz + .1), (b, egri(b) + .02, oz + .1), (a, egri(a) + .02, oz + .1)], toward=V(a, ye, 99))
    # şapelin içi: kiliseden görünen apsis
    soge(B, 'siva', apsis, C['thick'], esik=False); A = [(6.0, 0), (6.0, 1.0)] + [(7.7 - 1.7 * cos(t), 1.0 + .78 * sin(t)) for t in [i / 8 * pi for i in range(1, 8)]] + [(9.4, 1.0), (9.4, 0)]; s = 0
    for (a, za), (b, zb) in zip(A, A[1:]): l = math.hypot(b - a, zb - za); B.face('fresk-ic', [(a, F0, za), (b, F0, zb), (b, 4.4, zb), (a, 4.4, za)], [IC(300 + s * 256, 3190 - 1382 - 60), IC(300 + (s + l) * 256, 1748), IC(300 + (s + l) * 256, 930), IC(300 + s * 256, 930)], toward=V(7.7, 2.5, -.5), smooth=True); s += l
    B.face('siva', [(u, 4.4, q) for u, q in A], toward=V(7.7, -9, 0)); B.face('siva', [(6.0, 3.2, 0), (9.4, 3.2, 0), (9.4, 4.4, 0), (6.0, 4.4, 0)], toward=V(7.7, 3.5, 9)); B.face('doseme', [(6.0, F0 + .16, -.9), (9.4, F0 + .16, -.9), (9.4, F0 + .16, 1.8), (6.0, F0 + .16, 1.8)], toward=V(7, 99, 0)); B.box('kesme', (7.7, F0 + .08, -.92), (2.4, .16, .08))
    B.box('kesme', (7.7, F0 + .65, .75), (1.25, .95, .7)); B.box('kesme', (7.7, F0 + 1.17, .75), (1.45, .1, .86))
    # ---- iç mekân
    R = C['room']; a0, a1, z0, z1, h = R['u0'], R['u1'], R['o0'], R['o1'], R['h']; Y = F0 + h; dy = .6; W = a1 - a0; D = z0 - z1; serit = lambda k, s: (lambda q, y: IC((s + q) * 256, k * 922 + (F0 + dy + 3.6 - y) * 256))
    ax = lambda o_: dict(o_)     # açıklıklar aynı eksende
    for mat, ya, yb_ in (('siva', F0, F0 + dy), ('fresk-ic', F0 + dy, Y)):
        kes = [dict(q) for q in (kapi, apsis, w1)]; f = serit(0, 0)
        # ön duvarın iç yüzü (içeri bakar)
        K = [q for q in kes]; g = [dict(q, y0=max(q['y0'], ya)) for q in K if (ust(q, (q['x0'] + q['x1']) / 2) > ya and q['y0'] < yb_)]; clip = []
        for q in g:
            if q.get('b') and q['y1'] > yb_: q = dict(q, y1=yb_, b='duz')
            elif not q.get('b') and q['y1'] > yb_: q = dict(q, y1=yb_)
            clip.append(q)
        duvar(B, mat, W, ya, yb_, clip, x0=a0, z=z0, arka=True, uv=(lambda u, y: f(a1 - u, y)) if mat != 'siva' else None, adim=.8)
        F = lambda P4, U4, t: B.face(mat, P4, U4 if mat != 'siva' else None, toward=t); c = V((a0 + a1) / 2, 2.5, (z0 + z1) / 2)
        F([(a0, ya, z0), (a0, ya, z1), (a0, yb_, z1), (a0, yb_, z0)], [f(W + 0, ya), f(W + D, ya), f(W + D, yb_), f(W + 0, yb_)], c); g2 = serit(1, 0)
        F([(a0, ya, z1), (a1, ya, z1), (a1, yb_, z1), (a0, yb_, z1)], [g2(0, ya), g2(W, ya), g2(W, yb_), g2(0, yb_)], c); F([(a1, ya, z1), (a1, ya, z0), (a1, yb_, z0), (a1, yb_, z1)], [g2(W, ya), g2(W + D, ya), g2(W + D, yb_), g2(W, yb_)], c)
    B.face('doseme', [(a0, F0, z0), (a1, F0, z0), (a1, F0, z1), (a0, F0, z1)], toward=V(5, 99, -4)); B.face('doseme', [(kapi['x0'], F0, .0), (kapi['x1'], F0, .0), (kapi['x1'], F0, z0), (kapi['x0'], F0, z0)], toward=V(2, 99, 0))
    nx, nz = 26, 18; rs = np.random.default_rng(3); G = rs.standard_normal((6, 8))     # kaya tavanı: dalgalı tonoz
    def tav(i, j):
        a, b = i / nx, j / nz; n = sum(G[p % 6, q % 8] * sin((p + 1) * a * 3.1 + q) * cos((q + 1) * b * 2.7 + p) for p, q in ((0, 1), (1, 2), (2, 0), (3, 3), (1, 4))) * .1; e = (1 - (2 * a - 1) ** 4) * (1 - (2 * b - 1) ** 4); return (a0 + W * a, Y + e * (.85 + n), z0 - D * b)
    for i in range(nx):
        for j in range(nz): B.face('fresk-ic', [tav(i, j), tav(i + 1, j), tav(i + 1, j + 1), tav(i, j + 1)], [IC(1960 * (1 - p / nx), 1850 + 1382 * (q / nz)) for p, q in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))], toward=V(5.6, 2, -4), smooth=True)
    # mumluklar, ip bariyer, doğu ucunda taş sunak ve ahşap ikona rafı
    for u, q in ((3.2, -6.3), (8.9, -1.6)):
        B.cyl('pirinc', (u, F0 + .03, q), .2, .06, 16); B.cyl('pirinc', (u, F0 + .5, q), .02, .95, 8); B.cyl('pirinc', (u, F0 + 1.0, q), .24, .05, 18)
        for i in range(9): t = i / 9 * 2 * pi; B.cyl('mum', (u + .17 * cos(t), F0 + 1.1 + .04 * (i % 3), q + .17 * sin(t)), .011, .17, 6)
    B.box('kesme', (9.85, F0 + .5, -4), (.75, 1, 2.1)); B.box('kesme', (9.82, F0 + 1.05, -4), (.9, .12, 2.3))
    pt = [(8.95, -6.6), (8.95, -4.9), (8.95, -3.1), (8.95, -2.2)]
    for u, q in pt: B.cyl('pirinc', (u, F0 + .47, q), .025, .94, 8); B.cyl('pirinc', (u, F0 + .02, q), .14, .04, 14)
    for (a, za), (b, zb) in zip(pt, pt[1:]): B.tube('levha', [(a + (b - a) * t, F0 + .86 - .5 * t * (1 - t), za + (zb - za) * t) for t in [i / 8 for i in range(9)]], .017, 6)
    B.pop(); return M

def avlu():
    B = Builder(); M = kilise(B); T = P['TERRACE']; lw = lambda u, o: tuple((M @ V(u, 0, o, 1))[[0, 2]]); In = P['INNER']; L0, L1 = P['LEFT']['a'], P['LEFT']['b']
    # ---- zeminler
    yatay(B, 'doseme', [L0, (-19, 10.0), (-21.2, 14.3), In[1], In[2], In[3], (-6.6, -3), lw(11.9, 0), lw(-.4, 0), L1], 0)
    B.push(M); o = T['out']; st = T['steps']; B.face('doseme', [(-1.0, F0, -.02), (12.1, F0, -.02), (12.1, F0, o), (-1.0, F0, o)], toward=V(5, 99, 2))
    for a, b in ((-1.0, st['u0']), (st['u1'], 12.1)): B.face('moloz', [(a, -.1, o), (b, -.1, o), (b, F0 - .12, o), (a, F0 - .12, o)], toward=V(a, 0, 99)); B.box('kesme', ((a + b) / 2, F0 - .055, o + .02), (b - a, .13, .16))
    n = 5; dz = (st['o1'] - o) / n
    for i in range(n): y = F0 * (1 - (i + 0) / n); B.box('kesme', ((st['u0'] + st['u1']) / 2, y - F0 / n / 2 - .3, o + dz * (i + .5)), (st['u1'] - st['u0'], F0 / n + .6, dz + .02))
    for u in (st['u0'] - .12, st['u1'] + .12): B.box('kesme', (u, .42, (o + st['o1']) / 2), (.24, .95, st['o1'] - o)); 
    # zincirli demir ayaklar
    U = [3.4, 4.7, 6.0, 7.3, 8.6, 9.9, 11.1]
    for u in U:
        B.cyl('demir', (u, F0 + .45, o - .25), .018, .9, 8); B.cyl('demir', (u, F0 + .92, o - .25), .04, .05, 10)
        for t in range(4): a = t * pi / 2 + .4; B.tube('demir', [(u, F0 + .2, o - .25), (u + .1 * cos(a), F0 + .14, o - .25 + .1 * sin(a)), (u + .17 * cos(a), F0 + .01, o - .25 + .17 * sin(a))], .012, 5)
    for a, b in zip(U, U[1:]): B.tube('demir', [(a + (b - a) * t, F0 + .84 - .9 * t * (1 - t), o - .25) for t in [i / 8 for i in range(9)]], .011, 5)
    # setin sağ ucunda ahşap balkon (kayanın altındaki beyaz yapıya geçiş)
    B.box('ahsap', (12.6, F0 + .75, 1.6), (2.4, .1, 2.6)); B.pop(); c = [(11.45, 2.9), (13.75, 2.9), (13.75, .4)]; korkuluk(B, [(*lw(u, q)[:1], F0 + .8, lw(u, q)[1]) for u, q in c], 1.0); korkuluk(B, [(*lw(u, q)[:1], F0 + .8, lw(u, q)[1]) for u, q in ((11.45, .3), (11.45, 2.9))], 1.0)
    B.push(M)
    for u in (11.6, 13.6): B.box('ahsap', (u, F0 + .1, 2.7), (.14, 1.3, .14))
    B.pop()
    # ---- avlu korkuluğu (aşağı hizmet avlusuna bakar)
    parapet(B, (-6.75, 6.4), (-6.95, -2.2), 0, 0, dip=3.5)
    # ---- sol sıra
    ML, LL = cerceve(L0, L1); B.push(ML); D = 4.2; ze = [dict(x0=.55, x1=1.2, y0=1.1, y1=2.1), dict(x0=1.75, x1=2.75, y0=0, y1=1.65, b='sivri'), dict(x0=3.4, x1=3.75, y0=1.55, y1=1.95), dict(x0=4.35, x1=5.15, y0=0, y1=1.75, b='kemer')]; us = [dict(x0=.75, x1=1.5, y0=3.95, y1=5.15), dict(x0=3.2, x1=3.95, y0=3.95, y1=5.15)]
    duvar(B, 'moloz', 4.9, 0, 6.0, ze[:3] + us + [ze[3]]) if False else duvar(B, 'moloz', 5.7, 0, lambda x: 6.0 if x <= 4.9 else 3.1, ze + us, adim=.35)
    for w in (ze[0], ze[2], *us): pencere(B, w, d=.38)
    soveler(B, 'kesme', ze[1], .2, .05, alt=False); soge(B, 'kesme', ze[1], .5); soge(B, 'moloz', ze[3], 1.6)
    B.face('ahsap', [(1.75, 0, -.42), (2.75, 0, -.42), (2.75, 2.7, -.42), (1.75, 2.7, -.42)], toward=V(2, 1, 9)); B.face('koyu', [(4.3, 0, -1.6), (5.2, 0, -1.6), (5.2, 2.4, -1.6), (4.3, 2.4, -1.6)], toward=V(5, 1, 9)); B.box('demir', (2.6, 1.05, -.38), (.04, .22, .06)); [B.box('demir', (2.25, y, -.405), (.95, .06, .02)) for y in (.45, 1.75)]
    yan = [dict(x0=1.3, x1=1.95, y0=1.2, y1=2.2), dict(x0=2.5, x1=3.15, y0=3.9, y1=5.0)]; B.push(tr(0, 0, -D) @ ry(-pi / 2)); duvar(B, 'moloz', D, -1, 6.0, yan); [pencere(B, w, d=.36) for w in yan]; B.pop()
    B.face('moloz', [(4.9, 3.1, 0), (4.9, 3.1, -D), (4.9, 6.0, -D), (4.9, 6.0, 0)], toward=V(99, 4, -2)); B.face('moloz', [(0, 0, -D), (4.9, 0, -D), (4.9, 6, -D), (0, 6, -D)], toward=V(2, 3, -99)); besik(B, 0, 4.9, -D, 0, 6.0, 1.5, .32)
    B.box('moloz', (3.6, 7.6, -2.1), (.95, 2.6, .8)); B.box('kesme', (3.6, 8.95, -2.1), (1.1, .12, .95))
    B.face('doseme', [(4.9, 3.1, 0), (6.1, 3.1, 0), (6.1, 3.1, -D), (4.9, 3.1, -D)], toward=V(5, 99, 0)); B.box('kesme', (5.35, 3.15, -.05), (.9, .12, .5))
    # çeşme: kesme taş, sivri kemerli niş
    f0, f1 = P['LEFT']['fountain']; fz, fh = .6, 3.6; nis = dict(x0=f0 + .42, x1=f1 - .42, y0=.0, y1=1.35, b='sivri'); duvar(B, 'kesme', f1 - f0, 0, fh, [nis, dict(x0=f0 + .5, x1=f0 + .72, y0=2.75, y1=2.97), dict(x0=f1 - .72, x1=f1 - .5, y0=2.75, y1=2.97)], x0=f0, z=fz)
    soveler(B, 'kesme', nis, .16, .07, z=fz, alt=False); soge(B, 'kesme', nis, .55, z=fz, esik=False); cik = [dict(x0=(f0 + f1) / 2 + s * .3 - .1, x1=(f0 + f1) / 2 + s * .3 + .1, y0=1.55, y1=1.75, b='sivri') for s in (-1, 1)]; duvar(B, 'kesme', nis['x1'] - nis['x0'], 0, 2.6, cik, x0=nis['x0'], z=fz - .55)
    for q in cik: soge(B, 'kesme', q, .15, z=fz - .55); B.face('koyu', [(q['x0'], 1.5, fz - .7), (q['x1'], 1.5, fz - .7), (q['x1'], 1.9, fz - .7), (q['x0'], 1.9, fz - .7)], toward=V(6, 1.6, 9))
    for x in (f0 + .5, f1 - .72): B.face('koyutas', [(x, 2.75, fz - .1), (x + .22, 2.75, fz - .1), (x + .22, 2.97, fz - .1), (x, 2.97, fz - .1)], toward=V(6, 2, 9))
    for x, s in ((f0, -9), (f1, 9)): B.face('kesme', [(x, 0, 0), (x, 0, fz), (x, fh, fz), (x, fh, 0)], toward=V(x + s, 1, .3))
    m = (f0 + f1) / 2; B.box('kesme', (m, fh + .06, fz / 2), (f1 - f0 + .16, .14, fz + .22)); B.box('kesme', (m, fh - .28, fz + .02), (f1 - f0 + .06, .09, .1)); [B.box('kesme', (x, 1.3, fz + .03), (.42, .11, .14)) for x in (f0 + .2, f1 - .2)]
    B.box('kesme', (m, .16, fz - .02), (nis['x1'] - nis['x0'], .1, .12)); B.box('su', (m, .06, fz - .28), (nis['x1'] - nis['x0'] - .02, .1, .5)); B.cyl('pirinc', (m, .95, fz - .5), .022, .16, 10, (pi / 2, 0, 0)); B.box('kesme', (m, .07, fz + .3), (1.7, .14, .5))
    # beyaz yapı: altı kesme taş, üstü sıvalı, büyük kemerli pencere, dar yüzü avluya
    a0, a1 = P['LEFT']['white']; hb, hw = 3.1, 6.6; kp = dict(x0=8.12, x1=8.92, y0=F0, y1=F0 + 1.35, b='kemer'); duvar(B, 'kesme', a1 - 5.6, 0, hb, [kp], x0=5.6); soveler(B, 'kesme', kp, .17, .06, alt=False); soge(B, 'kesme', kp, .5); B.face('koyu', [(8.0, F0, -.5), (9.0, F0, -.5), (9.0, 3, -.5), (8.0, 3, -.5)], toward=V(8.5, 2, 9))
    bw = [dict(x0=7.75, x1=8.55, y0=4.1, y1=5.3, b='kemer'), dict(x0=6.5, x1=7.0, y0=4.3, y1=5.1)]; W = a1 - a0; alin = lambda x: hw + 1.0 * (1 - abs(x - (a0 + a1) / 2) / (W / 2)); duvar(B, 'siva', W, hb, alin, bw, x0=a0, z=-.02, adim=.3); [pencere(B, w, z=-.02, d=.4, w=.12, bol=False) for w in bw]
    B.push(tr(a1, 0, 0) @ ry(pi / 2)); sw = [dict(x0=1.6, x1=2.2, y0=2.0, y1=2.9), dict(x0=1.5, x1=2.1, y0=4.3, y1=5.2)]; duvar(B, 'kesme', D, 0, hb, sw[:1]); duvar(B, 'siva', D, hb, hw, sw[1:]); [pencere(B, w, d=.36, w=.12) for w in sw]; B.pop()
    B.face('siva', [(a0, hb, 0), (a0, hb, -D), (a0, hw, -D), (a0, hw, 0)], toward=V(-99, 4, -2))
    B.push(tr(a0, 0, 0) @ ry(pi / 2)); besik(B, 0, D, 0, W, hw, 1.0, .22, 'siva'); B.pop(); B.pop()
    # ---- vadi yapısının avluya bakan yüzleri
    def yuz(a, b, mat, y0, y1, pen, der=3.0, h=1.3, sove='kesme', cati=True):
        Mx, l = cerceve(b, a); B.push(Mx); duvar(B, mat, l, y0, y1, pen(l)); [pencere(B, w, d=.34, sove=sove) for w in pen(l)]
        if cati: tekcati(B, l + .3, y1, h, der, x0=-.15, taban=y0)
        B.pop()
    yuz((-24.8, 20.9), (-21.2, 14.3), 'moloz', 3, 12.6, lambda l: dizi(.4, l - .3, 2, .75, 8.6, 1.25))
    yuz((-21.2, 14.3), In[1], 'moloz', 0, 9.2, lambda l: dizi(.5, l - .2, 3, .75, 6.2, 1.3) + dizi(.5, l - .2, 3, .75, 3.4, 1.2)); yuz(In[1], In[2], 'siva', 0, 8.0, lambda l: dizi(.4, l - .4, 3, .8, 4.9, 1.45) + dizi(.4, l - .4, 3, .7, 1.2, 1.25))
    yuz(In[2], In[3], 'moloz', -3, 6.3, lambda l: dizi(.4, l - .4, 1, .75, 3.6, 1.3) + [dict(x0=1.2, x1=2.2, y0=0, y1=1.7, b='sivri')], der=1.5, h=.9); yuz(In[3], In[4], 'moloz', -4, 4.7, lambda l: dizi(.5, l - .5, 4, .75, 2.2, 1.25) + dizi(.5, l - .5, 4, .75, -1.0, 1.25)); yuz(In[4], In[5], 'moloz', -4, 4.7, lambda l: dizi(.5, l - .5, 5, .7, 2.2, 1.2))
    # ---- kapı, sahanlık, iniş
    Y = P['LANDING_Y']; yatay(B, 'doseme', [(-30.2, 19.6), (-30.2, 29.2), (-26, 29.7), (-24.2, 27.4), (-24.7, 20.9), (-24.9, 19.6)], Y); g = P['GATE']['pts']; gm = g[0][1]
    B.push(cerceve((-30.4, 20.0), (-30.4, 29.2))[0]); z_ = gm - 20.0; kp = dict(x0=z_ - .95, x1=z_ + .95, y0=Y - .3, y1=Y + 2.0, b='kemer')
    for z, ar in ((.0, True), (-.0, None)): pass
    B.pop(); G0, G1 = (-31.0, 29.3), (-31.0, 19.8)
    for (a, b) in ((G0[::1], G1), ):                                           # dış yüz batıya bakar, iç yüz doğuya
        Mx, l = cerceve(b, a); B.push(Mx); x = gm - b[1]; kp = dict(x0=x - .95, x1=x + .95, y0=Y - .3, y1=Y + 2.0, b='kemer'); duvar(B, 'moloz', l, Y - 7, Y + 4.4, [kp], z=0, arka=None); duvar(B, 'moloz', l, Y - 7, Y + 4.4, [kp], z=-.8, arka=True); soveler(B, 'kesme', kp, .28, .06, z=0, alt=False); soge(B, 'kesme', kp, .8, esik=False)
        B.box('kesme', (l / 2, Y + 4.45, -.4), (l, .12, 1.0)); B.push(tr(0, Y + 4.5, -.4)); besik(B, 0, l, -.55, .55, 0, .4, .12, 'moloz'); B.pop()
        for s in (-1, 1): B.box('ahsap', (x + s * .9, Y + 1.25, -1.45), (.07, 2.5, 1.0)); [B.box('demir', (x + s * .86, Y + q, -1.45), (.03, .07, .9)) for q in (.5, 2.0)]
        B.pop()
    parapet(B, (-30.4, 29.0), (-26.0, 29.5), Y, Y, dip=5); parapet(B, (-26.0, 29.5), (-24.1, 27.3), Y, Y, dip=5); Mx, l = cerceve((-24.1, 27.3), (-24.7, 20.8)); 
    B.push(cerceve((-24.6, 20.9), (-24.0, 27.4))[0]); kapi2 = dict(x0=2.3, x1=3.2, y0=Y, y1=Y + 1.8, b='kemer'); pw = dizi(.2, 6.4, 2, .7, Y + 1.0, 1.1); pw = [dict(x0=.7, x1=1.4, y0=Y + 1, y1=Y + 2.1), dict(x0=4.4, x1=5.1, y0=Y + 1, y1=Y + 2.1)]; duvar(B, 'moloz', 6.55, Y - 1, Y + 3.0, [kapi2] + pw)
    B.pop(); B.push(cerceve((-24.6, 20.9), (-24.0, 27.4))[0]); fl = lambda q: q; [pencere(B, fl(q), z=.02, d=.3) for q in pw]; q = fl(kapi2); soveler(B, 'kesme', q, .18, .06, alt=False); B.face('ahsap', [(q['x0'], Y, .01), (q['x1'], Y, .01), (q['x1'], q['y1'] + .45, .01), (q['x0'], q['y1'] + .45, .01)], toward=V(3, Y, 9)); tekcati(B, 6.53, Y + 3.0, 1.0, 2.2, taban=Y - 1); B.pop()
    B.box('demir', (-29.2, Y + .42, 26.9), (.05, .84, .05)); B.box('levha', (-29.2, Y + 1.0, 26.9), (.05, .5, .8)); B.box('ahsap', (-25.6, Y + .42, 25.6), (.45, .08, 1.7)); [B.box('kesme', (-25.6, Y + .19, z), (.4, .38, .25)) for z in (24.95, 26.25)]
    pts = P['DESC']['pts']; w = P['DESC']['w']
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        if abs(a[2] - b[2]) > .05: basamak(B, a, b, w, dip=3.0)
        else: Mx, l = cerceve(a[:2], b[:2]); B.push(Mx); B.face('doseme', [(-.9 if i else -1.2, a[2], -w / 2 - .1), (l + .9, a[2], -w / 2 - .1), (l + .9, a[2] - .004, w / 2 + .1), (-.9 if i else -1.2, a[2] - .004, w / 2 + .1)], toward=V(0, 999, 0)) if i else B.face('doseme', [(-1.2, a[2] + .002, -w / 2), (l, a[2] + .002, -w / 2), (l, a[2] + .002, w / 2), (-1.2, a[2] + .002, w / 2)], toward=V(0, 999, 0)); [B.box('koyutas', (l / 2, a[2] - 1.6, s * (w / 2)), (l + 1.8, 3.2, .1)) for s in (-1, 1)] if i else None; B.pop()
    # iniş merdiveninin iki yanında taş duvar ve ahşap küpeşte
    def yanal(s, e): 
        O = []
        for i, p in enumerate(pts):
            d = V(0, 0); 
            for a, b in ((pts[max(0, i - 1)], pts[max(1, i)]), (pts[min(i, len(pts) - 2)], pts[min(i + 1, len(pts) - 1)])): q = V(b[0] - a[0], b[1] - a[1]); d += q / np.linalg.norm(q)
            d /= np.linalg.norm(d); O.append((p[0] - s * d[1] * e, p[2], p[1] + s * d[0] * e))
        return O
    for s in (-1, 1):
        O = yanal(s, w / 2 + .16)
        for a, b in list(zip(O, O[1:])): parapet(B, (a[0], a[2]), (b[0], b[2]), a[1], b[1], .3, dip=2.6, mat='koyutas')
    K = [(-30.4, 19.7), (-25.9, 11.0), (-22.0, 8.6), (-20.2, 8.2)]                      # kaya dibindeki istinat duvarı
    for a, b, h0, h1 in ((K[0], K[1], 14.6, 10.5), (K[1], K[2], 10.5, 8.0), (K[2], K[3], 8.0, 6.5)): Mx, l = cerceve(a, b); B.push(Mx); duvar(B, 'koyutas', l, 1, lambda x: h0 + (h1 - h0) * x / l + .15 * sin(x * 2.1)); B.pop()
    KA, KB = [(-30.4, 19.7), (-28.2, 15.4), (-25.9, 11.0), (-22.0, 8.6), (-20.2, 8.2)], [(-28.9, 19.7, 11.5), (-26.6, 15.4, 9.0), (-24.2, 11.2, 5.9), (-21.6, 9.9, 5.6), (-17.9, 9.9, 3.0)]      # merdivenle istinat duvarı arası
    for a, b, c, d in zip(KA, KA[1:], KB, KB[1:]): B.face('toprak', [(a[0], c[2] + .4, a[1]), (b[0], d[2] + .4, b[1]), (d[0], d[2], d[1]), (c[0], c[2], c[1])], [(a[0], a[1]), (b[0], b[1]), (d[0], d[1]), (c[0], c[1])], toward=V(-20, 999, 10))
    # teraslardaki ahşap korkuluklar (yapılar taramadan)
    TR = [[(-1.55, 4.95, -4.4), (-1.5, 4.95, -.35), (4.9, 4.95, -.25)], [(5.4, 4.6, .55), (8.6, 4.6, .8)]]
    for r_ in TR: korkuluk(B, r_, 1.0)
    return B

# ============================================================ YOL
def yol():
    B = Builder(); S = P['STAIR']; a, b = S['pts']; w = S['w']; basamak(B, a, b, w, yuk=.165, dip=1.0); M, L = cerceve(a[:2], b[:2]); e = (b[2] - a[2]) / L; Q = P['AQUEDUCT']; B.push(M)
    y = lambda x: a[2] + e * x
    B.face('toprak', [(-1, y(-1) - .12, -w / 2), (L + .3, y(L) - .12, -w / 2), (L + .3, y(L) - .12, -w / 2 - 1.3), (-1, y(-1) - .12, -w / 2 - 1.3)], [(-1, 0), (L, 0), (L, 1.2), (-1, 1.2)], toward=V(20, 99, 0))
    B.pop(); of = lambda x, o: (a[0] + (b[0] - a[0]) * x / L + M[0, 2] * o, y(x), a[1] + (b[1] - a[1]) * x / L + M[2, 2] * o)
    n = 12
    for i in range(n): p, q = of(L * i / n, w / 2 + .2), of(L * (i + 1) / n, w / 2 + .2); parapet(B, (p[0], p[2]), (q[0], q[2]), p[1] - .45, q[1] - .45, .36, dip=2.6)
    korkuluk(B, [of(L * i / n, w / 2 + .2) for i in range(n + 1)] if False else [tuple(V(*of(L * i / n, w / 2 + .2)) + V(0, .55, 0)) for i in range(n + 1)], .62, 1.8)
    # su kemeri
    qa, qb, N, top = Q['a'], Q['b'], Q['n'], Q['top']; Mq, Lq = cerceve(qa, qb); B.push(Mq); ac = Lq / N; hw = (ac - Q['pier']) / 2; sp = top - 1.35 - hw; yer = lambda x: a[2] + e * (x * L / Lq - 1.0); ac_ = []
    for i in range(N):
        c = ac * (i + .5); taban = max(yer(c + hw) + .15, top - 10.2); ac_.append(dict(x0=c - hw, x1=c + hw, y0=taban, y1=sp, b='kemer'))
    alt = lambda x: max(yer(x) - 1.5, min((o['y0'] for o in ac_ if o['x0'] - Q['pier'] - .1 <= x <= o['x1'] + Q['pier'] + .1), default=yer(x)) - .9)
    duvar(B, 'moloz', Lq + 1.4, alt, top, ac_, x0=-.7, adim=1.2); nx, ny = 88, 12; q_ = np.random.default_rng(5); fz = q_.uniform(0, 6.28, 12)             # kemerin oturduğu kaya seki
    kab = lambda x, y: .42 + .3 * sin(x * .9 + fz[0] + 1.3 * sin(y * .8 + fz[1])) * sin(y * 1.3 + fz[2] + sin(x * .5)) + .16 * sin(x * 2.7 + fz[3] + sin(y * 2.1)) * sin(y * 3.1 + fz[4]) + .07 * sin(x * 6.1 + fz[5]) * sin(y * 5.3 + fz[6])
    def seki(i, j): x = -.7 + (Lq + 1.4) * i / nx; v = j / ny; a_, b_ = yer(x) - 1.6, alt(x) + .5; y_ = a_ + (b_ - a_) * v; return (x, y_, max(.05, kab(x, y_)) if j < ny else -.12)
    for i in range(nx):
        for j in range(ny): Z4 = [seki(i, j), seki(i + 1, j), seki(i + 1, j + 1), seki(i, j + 1)]; B.face('kayalik', Z4, [(p[0], p[1]) for p in Z4], toward=V(Z4[0][0], Z4[0][1] + 20, 99), smooth=True)
    for o in ac_: soge(B, 'moloz', o, Q['depth']); soveler(B, 'tugla', o, .42, .05, alt=False)
    B.face('koyutas', [(-.7, yer(0) - 1.5, -Q['depth']), (Lq + .7, yer(Lq) - 1.5, -Q['depth']), (Lq + .7, top, -Q['depth']), (-.7, top, -Q['depth'])], toward=V(20, 9, 99))
    B.box('kesme', (Lq / 2, top + .06, -Q['depth'] / 2), (Lq + 1.6, .14, Q['depth'] + .3)); B.box('tugla', (Lq / 2, sp - .06, .03), (0.001, .001, .001)); 
    for s in (.12, -Q['depth'] - .1): B.box('kesme', (Lq / 2, top + .3, s - .1), (Lq + 1.4, .42, .28))
    B.box('su', (Lq / 2, top + .2, -Q['depth'] / 2), (Lq + 1.3, .1, Q['depth'] - .3))
    for i in range(N + 1): x = ac * i; B.box('kesme', (x, sp, .05), (Q['pier'] + .16 if 0 < i < N else .9, .14, .2))
    for x, s in ((-.7, -9), (Lq + .7, 9)): B.face('moloz', [(x, yer(x) - 1.5, 0), (x, yer(x) - 1.5, -Q['depth']), (x, top, -Q['depth']), (x, top, 0)], toward=V(x + s, 9, 0))
    B.pop()
    # patika başında yön levhası, seyir yerinde ahşap korkuluk ve bank
    py = -16; B.push(tr(-61.5, py, 86.3) @ ry(.5)); [B.box('demir', (x, .7, 0), (.06, 1.5, .06)) for x in (-.35, .35)]; B.box('levha', (0, 1.55, .03), (1.7, .62, .05)); B.face('yazi:SÜMELA MANASTIRI', [(-.8, 1.28, .062), (.8, 1.28, .062), (.8, 1.82, .062), (-.8, 1.82, .062)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 1, 9)); B.pop()
    korkuluk(B, [(-57.6, py - .1, 89.6), (-53.9, py - .1, 91.6), (-53.6, py - .1, 95)], 1.05)
    return B

# ============================================================ Blender
def renkle(m, t):
    a, x = m.node_tree.nodes.new('ShaderNodeVertexColor'), m.node_tree.nodes.new('ShaderNodeVectorMath'); a.layer_name = 'Color'; x.operation = 'MULTIPLY'; m.node_tree.links.new(t.outputs[0], x.inputs[0]); m.node_tree.links.new(a.outputs[0], x.inputs[1]); return x
def tarama(kendi=False):
    O = []
    for ad in ('tarama-yakin', 'tarama-uzak', 'kaya'):
        f = f'{SCAN}/{ad}.glb'
        if not os.path.exists(f): continue
        n0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{SCAN}/{ad}.png' if ad != 'kaya' else f'{DOKU}/kaya.webp')
        if ad == 'kaya': t = renkle(m, t)
        m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
        if kendi: e = m.node_tree.nodes.new('ShaderNodeEmission'); m.node_tree.links.new(t.outputs[0], e.inputs[0]); m.node_tree.links.new(e.outputs[0], next(n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
        for o in set(bpy.data.objects) - n0:
            if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(m); O.append(o)
    return O
def dokula(o):
    for m in o.data.materials:
        ad = m.name.split('.')[0]; f = f"{DOKU}/{'kaya' if ad == 'kayalik' else ad}.webp"
        if os.path.exists(f): t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f, check_existing=True); m.node_tree.links.new(t.outputs[0], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
def gok(sc):
    from mathutils import Vector
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.80, .89, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .95
    l = bpy.data.lights.new('g', 'SUN'); l.energy = 3.0; l.color = (1, .93, .82); l.angle = .03; o = bpy.data.objects.new('g', l); sc.collection.objects.link(o); o.rotation_euler = Vector((.3, .65, -.7)).to_track_quat('-Z', 'Y').to_euler()
    R = C['room']; M, _ = cerceve(C['w0'], [C['w0'][0] + C['d'][0], C['w0'][1] + C['d'][1]])
    for u, o_, y, e, r in ((3.4, -3.8, 4.7, 190, .35), (7.4, -4.6, 4.7, 190, .35), (7.7, .3, 3.9, 60, .2), (5.4, -6.4, 1.3, 60, .3), (9.2, -2.2, 1.3, 50, .2)):
        p = M @ V(u, y, o_, 1); d = bpy.data.lights.new('i', 'POINT'); d.energy = e; d.color = (1, .80, .56); d.shadow_soft_size = r; q = bpy.data.objects.new('i', d); q.location = (p[0], -p[2], p[1]); sc.collection.objects.link(q)
def basla():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.cycles.use_adaptive_sampling = False; sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 3; sc.cycles.sample_clamp_indirect = 4; return sc

def kaya():
    """Taramanın bittiği yerden devam eden kayalık + avludan bakınca taramada boş kalan yerler. Renk: taramadan alınıp boşluğa yayılan köşe rengi × kaya dokusu"""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    VS, FS, US, RS, n = [], [], [], [], 0
    for o in tarama():
        me = o.data; v = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', v); f = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', f); u = np.empty(len(me.loops) * 2, np.float32); me.uv_layers[0].data.foreach_get('uv', u); im = next(q.image for q in me.materials[0].node_tree.nodes if q.type == 'TEX_IMAGE'); W, H = im.size; px = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(H, W, 4)[::4, ::4, :3]
        u = u.reshape(-1, 3, 2).mean(1) % 1; RS.append(px[(u[:, 1] * (px.shape[0] - 1)).astype(int), (u[:, 0] * (px.shape[1] - 1)).astype(int)]); VS.append(v.reshape(-1, 3)); FS.append(f.reshape(-1, 3) + n); n += len(VS[-1])
    VS, FS, RS = np.concatenate(VS), np.concatenate(FS), np.concatenate(RS); RS = np.where(RS <= .04045, RS / 12.92, ((RS + .055) / 1.055) ** 2.4); B = BVHTree.FromPolygons(VS.tolist(), FS.tolist()); mo = mesh('m', avlu()).data; M = BVHTree.FromPolygons([tuple(v.co) for v in mo.vertices], [tuple(p.vertices) for p in mo.polygons])
    bl = lambda p: Vector((p[0], -p[2], p[1])); rs = np.random.default_rng(7)
    def yay(A, sabit, tur=600, sar=False):                                # boş hücreleri komşulardan doldur (Laplace); önce kabadan inceye
        A = A.copy(); K = sabit.copy(); F = A * K[..., None]
        while not K.all():
            s = np.zeros_like(F); k = np.zeros(K.shape)
            for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1)):
                a, b = np.roll(F, d, ax), np.roll(K, d, ax).astype(float)
                if ax == 0 or not sar: ix = [slice(None)] * 2; ix[ax] = 0 if d == 1 else -1; b[tuple(ix)] = 0
                s += a * b[..., None]; k += b
            y = (k > 0) & ~K; F[y] = s[y] / k[y][:, None]; K |= y
        for _ in range(tur):
            P_ = np.pad(F, ((1, 1), (1, 1), (0, 0)), mode='edge')
            if sar: P_[1:-1, 0], P_[1:-1, -1] = F[:, -1], F[:, 0]
            Q = (P_[:-2, 1:-1] + P_[2:, 1:-1] + P_[1:-1, :-2] + P_[1:-1, 2:]) / 4; F = np.where(sabit[..., None], A, Q)
        return F
    def gen(m, k):
        for _ in range(k): m = m | np.pad(m, 1)[2:, 1:-1] | np.pad(m, 1)[:-2, 1:-1] | np.pad(m, 1)[1:-1, 2:] | np.pad(m, 1)[1:-1, :-2]
        return m
    P3, Q4, UV, CO = [], [], [], []
    def ekle(X, uv, col, goster):
        ny, nx = goster.shape; o = sum(len(p) for p in P3); P3.append(X.reshape(-1, 3)); UV.append(uv.reshape(-1, 2)); CO.append(col.reshape(-1, 3)); i = np.arange(ny * nx).reshape(ny, nx) + o; g = goster[:-1, :-1] | goster[1:, :-1] | goster[:-1, 1:] | goster[1:, 1:]; Q4.append(np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1)[g])
    # --- kayalığın devamı: x-y ızgarası, z yüksekliği
    h = 2.5; xs, ys = np.arange(-260, 261, h), np.arange(-42, 171, h); X, Y = np.meshgrid(xs, ys); ny, nx = X.shape; Z = np.zeros((ny, nx, 1)); C_ = np.zeros((ny, nx, 3)); K = np.zeros((ny, nx), bool)
    for i in range(ny):
        for j in range(nx):
            if -36 < X[i, j] < 56 and Y[i, j] < 42:
                a = B.ray_cast(bl((X[i, j], Y[i, j], 120)), Vector((0, 1, 0)), 240)
                if a[0] is not None: Z[i, j] = -a[0][1]; C_[i, j] = RS[a[2]]; K[i, j] = True
    bina = (X > -28.5) & (X < 35) & (Y > -9) & (Y < 17); sab = K & ~bina; F = yay(Z, sab | (K & bina), 500)[..., 0]
    def fb(sx, sy, s, o=5, k=.55):                                        # kayaya özgü: düşey uzun pürüz
        q = np.random.default_rng(s); t = 0; a = 1
        for _ in range(o): p, w, u = q.uniform(0, 6.28, 3); t = t + a * (sin_(X / sx + p + 1.7 * sin_(Y / sy * .7 + w)) * sin_(Y / sy + u + 1.3 * sin_(X / sx * .6 + p))); sx /= 1.9; sy /= 1.9; a *= k
        return t
    sin_ = np.sin; tab = lambda T_, x: np.interp(x, [a for a, _ in T_], [b for _, b in T_]); dip = tab([(-260, 14), (-120, 24), (-90, 26.5), (-78, 26.4), (-36, 18.6), (-28, 16), (0, 16), (30, 12), (60, 5), (260, -14)], X); tb = tab([(-260, 0), (-78, -6), (-34, 10), (0, -20), (45, -18), (260, -8)], X)
    uz = dip - .13 * np.clip(Y - tb, 0, None) - 34 * np.clip((Y - 95 - 14 * np.sin(X / 43) - 8 * np.sin(X / 17)) / 60, 0, 1) ** 1.5 + (fb(19, 60, 1) * 2.6 + fb(6.5, 26, 2, 4) * .9) * np.clip((Y - tb) / 12, .25, 1); ky = np.argwhere(sab); d = np.full((ny, nx), 1e9)
    for a, b in ky: d = np.minimum(d, np.hypot(X - xs[b], Y - ys[a]))
    w = np.clip((d - 2) / 30, 0, 1); w = w * w * (3 - 2 * w); Zs = F * (1 - w) + uz * w; Zs = np.where((X < -30) & (Y < 23), np.minimum(Zs, dip), Zs); Zs = np.where((X < -26) & (X > -36) & (Y > 6) & (Y < 18), np.minimum(Zs, 17.5), Zs); Zs = np.where(K, Zs - .9, Zs)
    nrm = np.stack([-np.gradient(Zs, h, axis=1), -np.gradient(Zs, h, axis=0), np.ones_like(Zs)], -1); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True); gun = np.array([-.3, .7, .65]); gun = gun / np.linalg.norm(gun); isik = .62 + .55 * np.clip(nrm @ gun, 0, 1) + .22 * np.clip(nrm[..., 1], -1, 1)
    ort = np.median(RS[(VS[FS].mean(1)[:, 2] > 20)], 0) * 1.25; t = np.clip(.5 + .33 * fb(9, 70, 5), 0, 1)[..., None]; renk = ort * (t * np.array([1.16, 1.08, 1.0]) + (1 - t) * np.array([.62, .64, .66])) * isik[..., None]; ot = np.clip((nrm[..., 1] - .3) * 3 + .8 * fb(14, 11, 6) - .35, 0, 1)[..., None] * .8; renk = renk * (1 - ot) + np.array([.055, .085, .025]) * ot
    Cs = yay(C_, sab, 400) * (1 - w[..., None]) + renk * w[..., None]; ic = ~gen(~K & ~bina, 2); ekle(np.stack([X, Y, Zs], -1), np.stack([X, Y], -1) / 12, Cs, ~ic & ~(bina & (K | (Y > 1))))
    # --- avlunun solunda ve sahanlığın yanında yapıların arkasındaki kaya: alttaki çizgiden taramanın kayasına
    def perde(alt, ust_, ny_=14, k=9, s=.45):
        A_, B_ = np.array(alt, float), np.array(ust_, float); u = np.linspace(0, len(alt) - 1, (len(alt) - 1) * k + 1); f = lambda P: np.stack([np.interp(u, range(len(alt)), P[:, i]) for i in range(3)], -1); a, b = f(A_), f(B_); v = np.linspace(0, 1, ny_)[:, None, None]; X_ = a[None] * (1 - v) + b[None] * v; t_ = np.gradient(a, axis=0); n_ = np.stack([-t_[:, 2], 0 * u, t_[:, 0]], -1); n_ /= np.linalg.norm(n_, axis=-1, keepdims=True)
        g_ = sin_(X_[..., 1] * .9 + 1.4 * sin_(X_[..., 0] * .7)) * sin_(X_[..., 0] * 1.1 + X_[..., 2] * .8 + sin_(X_[..., 1] * .6)) + .4 * sin_(X_[..., 1] * 2.6 + X_[..., 2] * 2.1) * sin_(X_[..., 0] * 2.9 + 1); X_ = X_ + n_[None] * (g_ * s)[..., None]; ekle(X_, np.stack([np.broadcast_to(u * 5, X_.shape[:2]), X_[..., 1]], -1) / 12, ort * (.78 + .22 * g_)[..., None] * np.array([1.05, 1, .95]), np.ones(X_.shape[:2], bool))
    kz = lambda x, y: float(Zs[int(round((y + 42) / h)), int(round((x + 260) / h))])
    perde([(-31.6, 9, 19.0), (-30.6, 9, 18.6), (-28.4, 8, 14.4), (-26.1, 6, 10.2), (-22.6, 4, 7.6)], [(-31.6, 21, 17.2), (-30.4, 22, 16.6), (-27.6, 22, 14.6), (-24.5, 20, 12.5), (-21, 16, 9.5)])
    perde([(-24.5, 3, 8.8), (-22, -1, 6.4), (-20.6, -1, 2), (-19.4, -1, -.8), (-17.4, -1, -1.7), (-15.6, -1, -1.1)], [(-23, 14, 8.6), (-20.8, 13, 6), (-19.4, 13, 2), (-18.2, 13, -.6), (-16.9, 13, -1.4), (-15.4, 13, -.8)])
    ck = lambda u, o, y: (churchx(u, o)[0], y, churchx(u, o)[1]); churchx = lambda u, o: (C['w0'][0] + C['d'][0] * u + C['n'][0] * o, C['w0'][1] + C['d'][1] * u + C['n'][1] * o)
    perde([ck(-1.4, -1.0, 4), ck(1.2, -1.3, 7.6), ck(4.2, -1.3, 8.2), ck(7.2, -1.3, 6.7), ck(10.2, -1.3, 5.0), ck(13.5, -1.3, 2.5)], [ck(-1.4, -.6, 13.5), ck(1.2, -.4, 14), ck(4.2, -.2, 14), ck(7.2, -.4, 13.5), ck(10.2, -.9, 13), ck(13.5, -1.3, 12)], s=.35)
    perde([(-24, 11, -8.5), (-14, 11, -10), (-2, 11, -12)], [(-24, 27, -6), (-14, 27, -7), (-2, 27, -9)])
    P3, Q4, UV, CO = map(np.concatenate, (P3, Q4, UV, CO)); kul, inv = np.unique(Q4, return_inverse=True); Q4 = inv.reshape(-1, 4); P3, UV, CO = P3[kul], UV[kul], CO[kul]
    me = bpy.data.meshes.new('kaya'); me.from_pydata(np.stack([P3[:, 0], -P3[:, 2], P3[:, 1]], 1).tolist(), [], Q4.tolist()); lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv); me.uv_layers.new(name='UVMap').data.foreach_set('uv', UV[lv].astype(np.float32).ravel())
    ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([np.clip(CO / .178, 0, 1), np.ones((len(CO), 1))], 1).astype(np.float32).ravel()); me.color_attributes.active_color = ca; o = bpy.data.objects.new('kaya', me); bpy.context.scene.collection.objects.link(o)      # .178: dokunun ortalaması (0,46 sRGB)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.export_scene.gltf(filepath=f'{SCAN}/kaya.glb', use_selection=True, export_image_format='NONE', export_materials='NONE', export_vertex_color='ACTIVE', export_all_vertex_colors=False); print('kaya', len(Q4) * 2, 'üçgen')

if MOD == 'kaya':
    if os.path.exists(f'{SCAN}/kaya.glb'): os.remove(f'{SCAN}/kaya.glb')
    basla(); kaya()
elif MOD == 'bak':
    from mathutils import Vector
    sc = basla(); T = tarama(True); o1, o2 = mesh('avlu', avlu()), mesh('yol', yol()); dokula(o1); dokula(o2); gok(sc); sc.cycles.samples = 12; sc.view_settings.view_transform = 'Standard'; sc.render.resolution_x, sc.render.resolution_y = 800, 520; sc.render.use_persistent_data = True
    print('üçgen', [sum(len(p.vertices) - 2 for p in o.data.polygons) for o in (o1, o2)])
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera = c; c.data.lens = 21; c.data.clip_start = .05
    G = dict(genel=((-57.5, -14.4, 92), (4, 2, 12)), uzak=((-30, 30, 190), (0, 25, 0)), avlu=((-8.4, 1.6, 8.6), (-14.5, 3, -.5)), kilise=((-10.2, 1.6, 5.2), (-10.6, 3.6, -4.5)), sol=((-8.0, 1.6, 5), (-16, 2.6, 6)), inis=((-26.3, 11.9, 17.8), (-12, 2, 5)), geri=((-9, 1.6, 1), (-15, 4, 13)), ic=((-15.2, 2.5, -3.4), (-11.3, 2.9, -9.9)), saglar=((-13, 1.6, 7), (2, 2.4, 0)), kapi=((-36, 11.9, 24.4), (-29, 13.2, 23.4)), kemer=((-66, -.4, 29.6), (-40, 11, 23)), sahan=((-28.6, 13.2, 21.5), (-26, 12.6, 30)), merdiven=((-80, -5, 33), (-60, 8, 27)))
    for ad in (sys.argv[6].split(',') if len(sys.argv) > 6 else G):
        p, h = G[ad]; c.location = (p[0], -p[2], p[1]); h = Vector((h[0], -h[2], h[1])); c.rotation_euler = (h - c.location).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = f'{OUT}/bak-{ad}.png'; bpy.ops.render.render(write_still=True); print(ad, flush=True)
else:
    ad = sys.argv[6]; SIZE = int(sys.argv[7]) if len(sys.argv) > 7 else 2048; SPP = int(sys.argv[8]) if len(sys.argv) > 8 else 64; sc = basla(); T = tarama(); digeri = mesh('diger', (yol if ad == 'avlu' else avlu)()); o = mesh(ad, (avlu if ad == 'avlu' else yol)()); gok(sc)
    o.data.uv_layers.new(name='isik'); o.data.uv_layers['isik'].active = True; bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=1.5 / SIZE, area_weight=0, correct_aspect=False, scale_to_bounds=False, rotate_method='AXIS_ALIGNED'); bpy.ops.object.mode_set(mode='OBJECT')
    img = bpy.data.images.new('isik', SIZE, SIZE, float_buffer=True, alpha=False); img.colorspace_settings.name = 'Non-Color'
    for m in o.data.materials: t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.nodes.active = t; t.select = True
    sc.cycles.samples = SPP; sc.render.bake.margin = 4; sc.render.bake.use_pass_color = False
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True); px = np.empty(SIZE * SIZE * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(SIZE, SIZE, 4)[::-1, :, :3]; np.save(f'{OUT}/{ad}-ham.npy', px.astype(np.float16)); print('ışık ort', px[px.sum(-1) > 0].mean(0), 'p99', np.percentile(px, 99), 'dolu', (px.sum(-1) > 0).mean())
    for m in o.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes.active)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.export_scene.gltf(filepath=f'{OUT}/sumela-{ad}.glb', use_selection=True, export_format='GLB', export_yup=True, export_materials='EXPORT', export_normals=True, export_texcoords=True, export_image_format='NONE'); print('üçgen', sum(len(p.vertices) - 2 for p in o.data.polygons))
