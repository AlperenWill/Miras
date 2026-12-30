"""Yer modelleri için ortak Blender kiti: açıklıklı duvar, söve, pencere, çatı, kubbe, kemer, sütun, merdiven, korkuluk; malzeme listesi.
Eksenler: x sağa, y yukarı, z güneye/oyuncuya (three.js ile aynı). Builder: galata_yapi.py"""
import math, os, random, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import galata_yapi as gy
from galata_yapi import Builder, V, mesh, rx, ry, rz, tr
pi, sin, cos = math.pi, math.sin, math.cos
gy.TILE.update(moloz=2.5, koyutas=3.0, kesme=2.35, doseme=2.4, ahsap=1.5, kiremit=1.6, siva=3.0, toprak=4.0, kayalik=9.0); gy.MATS.update({'moloz': ('#968b77', .95, 0), 'koyutas': ('#77706a', .95, 0), 'kesme': ('#cdbd9b', .9, 0), 'doseme': ('#9f9a90', .85, 0), 'ahsap': ('#8a5430', .7, 0), 'kiremit': ('#8d4a38', .9, 0), 'siva': ('#e3dccb', .95, 0), 'toprak': ('#7a6a50', 1, 0),
    'kayalik': ('#8d877c', 1, 0), 'koyu': ('#14110f', 1, 0), 'demir': ('#26262a', .6, .4), 'sari': ('#d9a520', .7, 0), 'su': ('#2f4a4c', .1, 0), 'pirinc': ('#b98d3e', .35, .8), 'mum': ('#f3e6c4', .8, 0), 'fresk-dis': ('#6f6358', .9, 0), 'fresk-ic': ('#6b5b52', .9, 0), 'levha': ('#4a1f1c', .6, 0), 'yazi': ('#f1ece2', .6, 0)})

def cerceve(a, b, y=0):
    """Yerel eksen: x a'dan b'ye, y yukarı, z = x × y (dışarı)"""
    d = V(b[0] - a[0], 0, b[1] - a[1]); L = np.linalg.norm(d); d /= L; M = np.eye(4); M[:3, 0] = d; M[:3, 1] = 0, 1, 0; M[:3, 2] = -d[2], 0, d[0]; M[:3, 3] = a[0], y, a[1]; return M, L
def ust(o, x):
    """Açıklığın üst kenarı. bicim: duz, kemer (yarım daire), sivri"""
    if o.get('b', 'duz') == 'duz': return o['y1']
    w = (o['x1'] - o['x0']) / 2; t = min(1, abs(x - (o['x0'] + o['x1']) / 2) / w); return o['y1'] + (w * math.sqrt(max(0, 1 - t * t)) if o['b'] == 'kemer' else w * 1.12 * (1 - t ** 1.75) ** .8)
def kenar(o, k=9): k = o.get('k', k); return [o['x0'] + (o['x1'] - o['x0']) * (.5 - .5 * cos(pi * i / k)) for i in range(k + 1)] if o.get('b', 'duz') != 'duz' else [o['x0'], o['x1']]
def duvar(B, mat, L, y0, y1, acik=(), x0=0, uv=None, z=0, arka=None, adim=2.5):
    """Açıklıklı düz duvar (z düzleminde, +z'ye bakar). y0, y1 sayı ya da x'in işlevi"""
    f0 = y0 if callable(y0) else (lambda x: y0); f1 = y1 if callable(y1) else (lambda x: y1); X = {round(x0, 4), round(x0 + L, 4)} | {round(x, 4) for o in acik for x in kenar(o)}; n = max(1, int(L / adim)); X |= {round(x0 + L * i / n, 4) for i in range(n + 1)}
    if callable(y1) and min(f1(x0 + L * 1e-4) - f1(x0), f1(x0 + L * (1 - 1e-4)) - f1(x0 + L)) > 6e-4 * L: X |= {round(x0 + L * (.5 - .5 * cos(pi * i / 28)), 4) for i in range(29)}   # tonoz altı alın: kavis tonozdan sık bölünür, arada yarık kalmaz
    for o in acik:   # kemer, duvar kuşağının alt ya da üst çizgisini kestiği yerde de bölünür
        if o.get('b', 'duz') != 'duz': K = kenar(o); U = [ust(o, x) for x in K]; X |= {round(a + (c - a) * (y - u) / (v - u), 4) for a, c, u, v in zip(K, K[1:], U, U[1:]) for y in (y0, y1) if not callable(y) and min(u, v) < y < max(u, v)}
    X = sorted(x for x in X if x0 - 1e-3 <= x <= x0 + L + 1e-3); T = {round(x0, 4), round(x0 + L, 4)} | {round(x, 4) for o in acik for x in kenar(o)}
    X = [x for x in X if x in T or all(abs(x - t) >= 1e-3 for t in T)]; X = [x for i, x in enumerate(X) if not i or i == len(X) - 1 or x - X[i - 1] >= 1e-3]   # 1 mm'den dar dilim çizilmez, komşusuna katılır: duvarda kıl yarık kalmaz
    for a, b in zip(X, X[1:]):
        c = (a + b) / 2; S = sorted((o for o in acik if o['x0'] < c < o['x1']), key=lambda o: o['y0']); la, lb = f0(a), f0(b)
        for o in S + [None]:
            ha, hb = (min(o['y0'], f1(a)), min(o['y0'], f1(b))) if o else (f1(a), f1(b))   # kuşağın üstündeki açıklık bu kuşağı uzatmaz (üst üste iki yüz olmasın)
            if max(ha - la, hb - lb) > 1e-3:
                Q = [(a, la, z), (b, lb, z), (b, max(hb, lb), z), (a, max(ha, la), z)]; B.face(mat, Q, [uv(p[0], p[1]) for p in Q] if uv else [(p[0], p[1]) for p in Q], toward=V(c, (la + ha) / 2, z + (9 if arka is None else -9)))
            if o: K = kenar(o); U = [ust(o, x) for x in K]; ua, ub = (o['y1'], o['y1']) if o.get('b', 'duz') == 'duz' else (float(np.interp(a, K, U)), float(np.interp(b, K, U))); la, lb = max(la, ua), max(lb, ub)   # söveyle aynı kiriş: arada kıl yarık kalmaz
def soge(B, mat, o, d, z=0, esik=True):
    """Açıklığın iç yüzleri: z'den içeri d kadar"""
    K = kenar(o); m = V((o['x0'] + o['x1']) / 2, (o['y0'] + o['y1']) / 2, z - d / 2); R = [(o['x0'], o['y0'])] + [(x, ust(o, x)) for x in K] + [(o['x1'], o['y0'])]
    if esik: e = o['y0'] - .005; R[0] = (o['x0'], e); R[-1] = (o['x1'], e); R += [(o['x0'], e)]   # eşik hafif aşağıda: üstüne serilen döşemeyle çakışmasın
    s = 0
    for (a, ya), (b, yb) in zip(R, R[1:]):
        l = math.hypot(b - a, yb - ya)
        if l < 1e-4: continue
        B.face(mat, [(a, ya, z), (b, yb, z), (b, yb, z - d), (a, ya, z - d)], [(s, 0), (s + l, 0), (s + l, d), (s, d)], toward=m); s += l
    if esik: [B.face(mat, [(o['x0'], e, q), (o['x1'], e, q), (o['x1'], o['y0'], q), (o['x0'], o['y0'], q)], toward=m) for q in (z, z - d)]   # eşikle duvar arasındaki 5 mm'lik basamak: arkadan gök görünmesin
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
def basamak(B, a, b, w, mat='doseme', yuk=.175, dip=1.2, yan=True, on='kesme'):
    """a, b: (x, z, y) uç noktalar; yüksekten alçağa"""
    if a[2] < b[2]: a, b = b, a
    M, L = cerceve(a[:2], b[:2]); n = max(1, round((a[2] - b[2]) / yuk)); r = (a[2] - b[2]) / n; t = L / n; B.push(M)
    for i in range(n):
        y = a[2] - r * i; x = t * i; B.face(mat, [(x, y, -w / 2), (x + t, y, -w / 2), (x + t, y, w / 2), (x, y, w / 2)], [(x * 1.0, -w / 2), (x + t, -w / 2), (x + t, w / 2), (x, w / 2)], toward=V(x, 99, 0)); j = i * .37; B.face(on, [(x + t, y - r, -w / 2), (x + t, y - r, w / 2), (x + t, y, w / 2), (x + t, y, -w / 2)], [(j, 0), (j + w, 0), (j + w, r), (j, r)], toward=V(x + 99, y, 0))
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

# ============================================================ öteki yerlerin malzemeleri
gy.TILE.update({'kumtasi': 3.4, 'kirectasi': 3.0, 'andezit': 3.0, 'bazalt': 2.8, 'traverten': 3.2, 'tugla': 1.05, 'kerpic': 1.4, 'arnavut': 2.6, 'cakil': 2.0, 'mermer': 2.6, 'mermer-doseme': 3.2, 'tuf': 5.0, 'tuf-oda': 2.2, 'parke': 1.5, 'eski-ahsap': 1.5, 'cim': 3.0, 'kum': 3.5, 'tuz': 3.6, 'kursun': 3.0, 'sac': 5.0,
    'cini': 1.5, 'cini-mozaik': 1.7, 'hali': 1.9, 'kilim': 1.6, 'kalem-isi': 1.1, 'kufi': 1.2, 'kaya': 9.0})
gy.MATS.update({'kumtasi': ('#d2be97', .9, 0), 'kirectasi': ('#d0c9b9', .9, 0), 'andezit': ('#8f8682', .9, 0), 'bazalt': ('#4d4b4c', .9, 0), 'traverten': ('#d9c193', .9, 0), 'tugla': ('#a35d45', .9, 0), 'kerpic': ('#b0906a', 1, 0), 'arnavut': ('#7e7974', .9, 0), 'cakil': ('#a0958a', 1, 0), 'mermer': ('#e3e0d9', .5, 0), 'mermer-doseme': ('#d9d5cb', .5, 0),
    'tuf': ('#d0bc9a', 1, 0), 'tuf-oda': ('#c4b69e', 1, 0), 'parke': ('#a27d53', .7, 0), 'eski-ahsap': ('#5c4636', .85, 0), 'cim': ('#5a6a3a', 1, 0), 'kum': ('#cbb58d', 1, 0), 'tuz': ('#d6d0c5', .8, 0), 'kursun': ('#8d949a', .6, 0), 'sac': ('#dcdcda', .6, 0), 'cini': ('#248a92', .3, 0), 'cini-mozaik': ('#27566a', .3, 0), 'hali': ('#7c2a28', 1, 0), 'kilim': ('#8a4a38', 1, 0),
    'kalem-isi': ('#7c4030', .8, 0), 'kufi': ('#3a4a66', .4, 0), 'kaya': ('#8d877c', 1, 0), 'beyaz': ('#ece8df', .9, 0), 'siyah': ('#141416', .8, 0), 'altin': ('#c79a3b', .35, .6), 'bakir': ('#a8623c', .4, .6), 'bronz': ('#6d5636', .5, .6), 'cam': ('#9fb6bf', .1, 0), 'kirmizi': ('#a3322b', .8, 0), 'yesil': ('#3f6b4f', .8, 0), 'mavi': ('#355f83', .8, 0), 'krem': ('#e6d9bd', .9, 0),
    'deniz': ('#2c5a66', .1, 0), 'isik-sari': ('#ffd58a', 1, 0), 'isik-beyaz': ('#fff4dc', 1, 0), 'bez': ('#d9cdb4', 1, 0), 'pas': ('#8a5638', .9, 0), 'gri': ('#8b8b88', .9, 0), 'toprak-koyu': ('#5b4a37', 1, 0)})

gy.TILE.update({'almasik': 2.0, 'tas': 2.6, 'seramik': 1.4, 'fresk-aziz': 5.4, 'fresk-tonoz': 6.0, 'fresk-asi': 2.0, 'fresk-kubbe': 1.0}); gy.MATS.update({'almasik': ('#b59a84', .9, 0), 'tas': ('#b9b1a0', .95, 0), 'seramik': ('#a5683f', .85, 0), 'fresk-aziz': ('#6d5a4a', .95, 0), 'fresk-tonoz': ('#6d5a4a', .95, 0), 'fresk-asi': ('#c9b08f', .95, 0), 'fresk-kubbe': ('#6d5a4a', .95, 0)})

# ---- yapı parçaları
def yercer(x, z, yaw=0, y=0): return tr(x, y, z) @ ry(yaw)
def oda(B, x0, x1, z0, z1, y0, y1, ic='siva', zem='parke', tav='siva', acik={}, sup=None):
    """Kutu oda (içe bakan yüzler). acik: {'n','s','e','w'} → duvar(…) biçiminde açıklıklar; n: z0 duvarı, s: z1, w: x0, e: x1. Yerel x hep soldan sağa (içeriden bakınca)"""
    for k, a, b in (('n', (x0, z0), (x1, z0)), ('s', (x1, z1), (x0, z1)), ('w', (x0, z1), (x0, z0)), ('e', (x1, z0), (x1, z1))):
        M, L = cerceve(a, b); B.push(M)
        if sup: duvar(B, sup, L, y0, y0 + .12, [dict(o, y1=min(o['y1'], y0 + .12), b='duz') for o in acik.get(k, []) if o['y0'] < y0 + .12], z=.015)
        duvar(B, ic, L, y0, y1, acik.get(k, [])); B.pop()
    if zem: yatay(B, zem, [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0)
    if tav: B.face(tav, [(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], toward=V(0, -999, 0))
def kapi(B, o, z=0, d=.35, sove='kesme', w=.2, kanat='ahsap', acik=0, t=.06):
    """Söveli kapı; kanat: ahşap (acik: 0 kapalı, 1 iki kanat içeri açık), None: boş geçit"""
    if sove: soveler(B, sove, o, w, t, z, alt=False)
    soge(B, sove or 'siva', o, d, z, esik=False); W = o['x1'] - o['x0']; H = o['y1'] - o['y0'] + (W / 2 if o.get('b', 'duz') != 'duz' else 0)
    if not kanat: return
    if not acik:
        K = kenar(o); B.face(kanat, [(x, y, z - d + .08) for x, y in [(o['x0'], o['y0'])] + [(x, ust(o, x)) for x in K] + [(o['x1'], o['y0'])]], toward=V((o['x0'] + o['x1']) / 2, o['y0'], z + 99)); B.box(kanat, ((o['x0'] + o['x1']) / 2, o['y0'] + H * .45, z - d + .1), (.07, H * .9, .05))
        for y in (.18, .5, .82): B.box('demir', ((o['x0'] + o['x1']) / 2, o['y0'] + (o['y1'] - o['y0']) * y, z - d + .1), (W * .92, .06, .03))
    else:
        for s, x in ((1, o['x0']), (-1, o['x1'])): B.push(tr(x, o['y0'], z - d) @ ry(s * 1.25 * acik)); B.box(kanat, (s * W / 4, (o['y1'] - o['y0']) / 2, 0), (W / 2, o['y1'] - o['y0'], .07)); [B.box('demir', (s * W / 4, (o['y1'] - o['y0']) * q, .04), (W / 2 * .9, .05, .02)) for q in (.2, .8)]; B.pop()
def sutun(B, mat, x, z, y0, y1, r=.2, bas='sade', kaide=True, seg=16, incel=.88):
    """Sütun: kaide, gövde, başlık (sade, mukarnas, korint, dor)"""
    h = y1 - y0; yb = y0
    if kaide: B.box(mat, (x, y0 + .09, z), (r * 2.9, .18, r * 2.9)); B.lathe(mat, [(r * 1.4, .18), (r * 1.4, .24), (r * 1.15, .3), (r, .36)], (x, y0, z), seg); yb = y0 + .36
    bh = {'sade': r * 1.6, 'mukarnas': r * 2.6, 'korint': r * 2.6, 'dor': r * 1.1}[bas]; B.lathe(mat, [(r, yb - y0), (r * 1.015, (yb - y0) + (h - bh) * .33), (r * incel, h - bh)], (x, y0, z), seg)
    if bas == 'dor': B.lathe(mat, [(r * incel, h - bh), (r * 1.35, h - bh * .4), (r * 1.4, h - bh * .4)], (x, y0, z), seg); B.box(mat, (x, y1 - bh * .2, z), (r * 2.9, bh * .4, r * 2.9))
    elif bas == 'sade': B.lathe(mat, [(r * incel, h - bh), (r * 1.05, h - bh * .9), (r * 1.4, h - bh * .25)], (x, y0, z), 8, (0, pi / 8, 0)); B.box(mat, (x, y1 - bh * .12, z), (r * 2.7, bh * .24, r * 2.7))
    else:   # başlık tek parça yüzeydir: yapraklar ya da nişler çanın üstünde kabarır, boşlukta parça kalmaz
        n, m = 48, 16; can = lambda v: r * (incel + (1.42 - incel) * v ** 2.2)
        def kabar(a, v):
            if bas == 'korint': return r * max(.1 * (v < .06), *[(.1 + .3 * t ** 3) * math.sqrt(max(0, 1 - (2 * abs((a * 8 / (2 * pi) + f) % 1 - .5) / (.95 - .35 * t * t)) ** 2)) if 0 <= t <= 1 else 0 for f, t in ((0, (v - .04) / .5), (.5, (v - .28) / .6))])
            t = v * 2 % 1; f = int(v * 2) * .5; return 0 if v > .99 else r * .2 * (1 - math.sqrt(max(0, 1 - (2 * abs((a * 8 / (2 * pi) + f) % 1 - .5)) ** 2 - .9 * t ** 2)))
        P = [[(lambda R_: (x + R_ * cos(a), y1 - bh * (1 - .88 * v), z + R_ * sin(a)))(can(v) + kabar(a, v)) for a in [i / n * 2 * pi for i in range(n + 1)]] for v in [j / m for j in range(m + 1)]]
        for j in range(m):
            for i in range(n): B.face(mat, [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], [(q / n * 2 * pi * r, g / m * bh) for q, g in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))], out=V(x, P[j][i][1], z), smooth=True)
        B.box(mat, (x, y1 - bh * .06, z), (r * 3.0, bh * .13, r * 3.0))
def kubbe(B, mat, x, z, y, r, ic=None, yuk=None, seg=40, kasnak=0, kmat=None, alem=True, kal=.35, acik=0):
    """Dış kubbe + iç yüz. y: kubbenin oturduğu kot; kasnak: alttaki silindir yüksekliği; acik: tepe açıklığının yarıçapı"""
    h = yuk or r; T = [i / 12 * pi / 2 for i in range(13)]; p = [((r + kal) * cos(t), kasnak + (h + kal) * sin(t)) for t in T if (r + kal) * cos(t) >= acik or t == 0]; p.append((max(acik, 0), kasnak + (h + kal) * math.sqrt(max(0, 1 - (acik / (r + kal)) ** 2))))
    if mat: B.lathe(mat, p, (x, y, z), seg)
    if ic and ic.startswith('fresk-kubbe'): kubbeic(B, ic, x, z, y + kasnak, r, h, seg); kasnak and B.lathe('fresk-aziz', [(r, 0), (r, kasnak)], (x, y, z), seg, inward=True); ic = None
    if kasnak and mat: B.lathe(kmat or mat, [(r + kal + .12, 0), (r + kal + .12, kasnak), (r + kal, kasnak + .001)], (x, y, z), min(seg, 16) if seg < 40 else seg)
    if ic: B.lathe(ic, [(r, 0), (r, kasnak)] * bool(kasnak) + [(r * cos(t), kasnak + h * sin(t)) for t in T if r * cos(t) >= acik], (x, y, z), seg, inward=True)
    if acik: B.lathe(kmat or mat or ic or "siva", [(acik, kasnak + h * .9), (acik, kasnak + h + kal + .2), (acik + .25, kasnak + h + kal + .2), (acik + .25, kasnak + h * .9)], (x, y, z), 24)
    elif alem: Y = kasnak + h + kal; B.lathe('altin', [(.05, Y), (.16, Y + .25), (.05, Y + .45), (.12, Y + .6), (.04, Y + .8), (.0, Y + 1.3)], (x, y, z), 10)
def kubbeic(B, mat, x, z, y, r, h=None, seg=36, n=8):
    """Kubbe içi, doku tepeden düz izdüşümle (yuvarlak resim)"""
    h = h or r; P = lambda i, j: (lambda a, f: ((x + r * cos(f) * cos(a), y + h * sin(f), z + r * cos(f) * sin(a)), (.5 + .485 * (1 - f / (pi / 2)) * cos(a), .5 + .485 * (1 - f / (pi / 2)) * sin(a))))(i / seg * 2 * pi, j / n * pi / 2)
    for i in range(seg):
        for j in range(n): q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)][:4 if j < n - 1 else 3]; B.face(mat, [p for p, _ in q], [u for _, u in q], toward=V(x, y, z), smooth=True)
def pandantif(B, mat, x, z, y, a, r=None, k=12):
    """Kare altyapıdan (yarı kenar a) kubbe çemberine geçiş; y: kemer üzengisi, y + a: çember kotu"""
    R = a * math.sqrt(2)
    for sx, sz in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
        P = {}
        for j in range(k + 1):
            h = a * sin(pi / 2 * j / k); rr = math.sqrt(R * R - h * h); t0 = max(0, math.acos(min(1, a / rr)) - .012)   # sıralar kemeri eşit açıyla izler; kenar kemerin 1-2 cm içine girer: ne yarık kalır ne de kemerin altına sarkar
            for i in range(k + 1): t = t0 + (pi / 2 - 2 * t0) * i / k; P[i, j] = (x + sx * rr * cos(t), y + h, z + sz * rr * sin(t))
        for i in range(k):
            for j in range(k): B.face(mat, [P[i, j], P[i + 1, j], P[i + 1, j + 1], P[i, j + 1]], toward=V(x, y - a * .3, z), smooth=True)
def kemer(B, mat, x0, x1, y0, y1, d, z=0, b='sivri', et=.5, ic=None, ayak=True):
    """Serbest kemer (ayaklar + kemer + alın), kalınlık d; açıklık x0..x1, üzengi y1; üst düz: tepe + et"""
    y0 = y0 if ayak else y1   # ayaksız kemer üzengiden başlar; altına ince duvar inmez
    w = (x1 - x0) / 2; o = dict(x0=x0, x1=x1, y0=y0, y1=y1, b=b); tepe = y1 + w * (1 if b == 'kemer' else 1.12) + et; p = et if ayak else 0
    for s in (1, -1): B.push(tr(0, 0, z + s * d / 2) @ (np.eye(4) if s > 0 else tr(x0 + x1, 0, 0) @ ry(pi))); duvar(B, mat, x1 - x0 + 2 * p, y0, tepe, [o], x0=x0 - p); B.pop()
    B.push(tr(0, 0, z + d / 2)); soge(B, ic or mat, o, d, esik=False); B.pop(); B.face(mat, [(x0 - p, tepe, z - d / 2), (x1 + p, tepe, z - d / 2), (x1 + p, tepe, z + d / 2), (x0 - p, tepe, z + d / 2)], toward=V(0, 999, z))
    for x, s in ((x0 - p, -1), (x1 + p, 1)): B.face(mat, [(x, y0, z - d / 2), (x, y0, z + d / 2), (x, tepe, z + d / 2), (x, tepe, z - d / 2)], toward=V(x + s * 9, y0, z))
    return tepe
def tonoz(B, mat, x0, x1, z0, z1, y, b='kemer', k=14, dis=None):
    """z boyunca beşik tonoz (içten); dis: üst yüzün malzemesi"""
    o = dict(x0=x0, x1=x1, y0=y, y1=y, b=b); K = kenar(o, k); s = 0
    for a, c in zip(K, K[1:]):
        ya, yc = ust(o, a), ust(o, c); l = math.hypot(c - a, yc - ya); B.face(mat, [(a, ya, z0), (c, yc, z0), (c, yc, z1), (a, ya, z1)], [(s, 0), (s + l, 0), (s + l, z1 - z0), (s, z1 - z0)], toward=V((x0 + x1) / 2, y, (z0 + z1) / 2), smooth=True); s += l
def kirma(B, x0, x1, z0, z1, y, h, sac=.5, kal=.14, alt='ahsap', mat='kiremit'):
    """Kırma (dört yüzlü) çatı"""
    X0, X1, Z0, Z1 = x0 - sac, x1 + sac, z0 - sac, z1 + sac; W, D = X1 - X0, Z1 - Z0; zm, xm = (Z0 + Z1) / 2, (X0 + X1) / 2; q = min(W, D) / 2; a, b = ((X0 + q, zm), (X1 - q, zm)) if W >= D else ((xm, Z0 + q), (xm, Z1 - q)); Y = y + kal; T = y + h
    C = [(X0, Z0), (X1, Z0), (X1, Z1), (X0, Z1)]; UST = [(a, a) if W < D else (a, b), (b, b), (b, a), (a, a)] if W >= D else [(a, a), (a, b), (b, b), (b, a)]
    U4 = [(a, b), (b, b), (b, a), (a, a)] if W >= D else [(a, a), (a, b), (b, b), (b, a)]
    for i in range(4):
        p, r = C[i], C[(i + 1) % 4]; u, v = U4[i]; P = [(p[0], Y, p[1]), (r[0], Y, r[1])] + ([(v[0], T, v[1])] if u == v else [(v[0], T, v[1]), (u[0], T, u[1])]); d = V(r[0] - p[0], 0, r[1] - p[1]); L = np.linalg.norm(d); d /= L; n = V(-d[2], 0, d[0]); egim = math.hypot(q, T - Y) / q
        uv = [((V(*c) - V(*P[0])) @ d, abs((V(*c) - V(*P[0])) @ n) * egim) for c in P]; B.face(mat, P, uv, toward=V(xm, 9999, zm)); B.face(alt, [(p[0], y, p[1]), (r[0], y, r[1]), (r[0], Y, r[1]), (p[0], Y, p[1])], out=V(xm, y, zm)); yon = V(*(u[0], T, u[1])) - V(p[0], Y, p[1]); s = V(-n[0], 0, -n[2]); s = s if s @ (V(xm, 0, zm) - V(p[0], 0, p[1])) > 0 else -s; yy = s * q + V(0, T - Y, 0); oluk(B, V(p[0], Y, p[1]), V(r[0], Y, r[1]), yy / np.linalg.norm(yy)); B.tube(mat, [(p[0], Y + .03, p[1]), (u[0], T + .05, u[1])], .09, 6)
    if a != b: B.tube(mat, [(a[0], T + .05, a[1]), (b[0], T + .05, b[1])], .1, 6)
    B.face(alt, [(X0, y, Z0), (X1, y, Z0), (X1, y, Z1), (X0, y, Z1)], toward=V(xm, -999, zm))
def kup(B, x, z, y=0, h=.8, r=.3, mat='seramik'): B.lathe(mat, [(r * .35, 0), (r * .8, h * .25), (r, h * .55), (r * .7, h * .82), (r * .42, h * .9), (r * .5, h), (r * .4, h)], (x, y, z), 14)
def bank(B, x, z, yaw=0, y=0, L=1.8, ayak='kesme'): B.push(yercer(x, z, yaw, y)); B.box('ahsap', (0, .45, 0), (L, .07, .42)); [B.box(ayak, (s * L * .36, .21, 0), (.3, .42, .36)) for s in (-1, 1)]; B.pop()
def levha(B, x, z, yaw=0, y=0, yazi=None, w=1.2, o=.42):      # o: boy / en
    B.push(yercer(x, z, yaw, y)); [B.box('demir', (s * w * .4, .6, 0), (.05, 1.2, .05)) for s in (-1, 1)]; B.box('levha', (0, 1.3, .0), (w, w * o, .05), (-.25, 0, 0))
    if yazi: B.push(tr(0, 1.3, 0) @ rx(-.25)); B.face('yazi:' + yazi, [(-w / 2, -w * o / 2, .03), (w / 2, -w * o / 2, .03), (w / 2, w * o / 2, .03), (-w / 2, w * o / 2, .03)], [(0, 0), (1, 0), (1, 1), (0, 1)], toward=V(0, 0, 99)); B.pop()
    B.pop()
def ev(B, x, z, yaw, w, d, kat=2, kh=2.9, y=0, alt='moloz', ustm='siva', cumba=0, tohum=1, dip=1.5, cati=1.5, ahsapli=True, kapili=True):
    """Osmanlı sivil mimarisi: taş zemin kat, cumbalı sıvalı üst kat, sık pencereler, kırma çatı. Yalnız dış"""
    r = random.Random(tohum); B.push(yercer(x, z, yaw, y)); hw, hd = w / 2, d / 2; A = ((-hw, hd), (hw, hd)), ((hw, hd), (hw, -hd)), ((hw, -hd), (-hw, -hd)), ((-hw, -hd), (-hw, hd))
    for k in range(kat):
        y0, y1 = k * kh, (k + 1) * kh; m = alt if k == 0 else ustm; c = cumba if k else 0
        for i, (a, b) in enumerate(A):
            M, L = cerceve(a, b); B.push(M); n = max(1, int(L / 1.75)); O = []
            if k == 0 and i == 0 and kapili: O = [dict(x0=L * .5 - .6, x1=L * .5 + .6, y0=0.02, y1=2.0, b='kemer')]; O += [dict(x0=q - .35, x1=q + .35, y0=1.2, y1=2.1) for q in (L * .18, L * .82)] if L > 5 else []
            elif k == 0: O = [dict(x0=q['x0'] + .1, x1=q['x1'] - .1, y0=1.3, y1=2.1) for q in dizi(0, L, max(1, n // 2), .9, 0, 1)]
            else: O = dizi(.2, L - .2, n, .85, y0 + .8, 1.55)
            duvar(B, m, L, y0 - (dip if k == 0 else 0), y1, O, adim=9)
            for o in O:
                if o['y0'] < .1: kapi(B, o, d=.25)
                else: pencere(B, o, d=.16, sove='ahsap' if k and ahsapli else 'kesme', w=.1)
            if k and ahsapli: B.box('ahsap', (L / 2, y0 + .02, .03), (L, .16, .1)); [B.box('ahsap', (q, (y0 + y1) / 2, .02), (.12, kh, .08)) for q in (.06, L - .06)]
            B.pop()
        if c:
            cw = w * .42; B.push(tr(0, y0, hd)); O = dizi(-cw / 2, cw / 2, max(2, int(cw / 1.1)), .8, .8, 1.55); B.push(tr(0, 0, c)); duvar(B, m, cw, 0, kh, O, x0=-cw / 2, adim=9); [pencere(B, o, d=.12, sove='ahsap', w=.09) for o in O]; B.box('ahsap', (0, .02, .02), (cw, .16, .1)); B.pop()
            for s in (-1, 1): B.face(m, [(s * cw / 2, 0, 0), (s * cw / 2, 0, c), (s * cw / 2, kh, c), (s * cw / 2, kh, 0)], toward=V(s * 99, 1, 0)); B.box('ahsap', (s * cw * .4, -.35, c * .45), (.12, .12, c * 1.35), (-.75, 0, 0))
            B.face('ahsap', [(-cw / 2, 0, 0), (cw / 2, 0, 0), (cw / 2, 0, c), (-cw / 2, 0, c)], toward=V(0, -99, 0)); B.pop()
    kirma(B, -hw, hw, -hd, hd + (cumba if kat > 1 else 0) * .6, kat * kh, cati, .65); B.box('moloz', (hw * .5, kat * kh + cati * .9, -hd * .3), (.6, 1.5, .6)); B.pop()
def boya(hexk, mat='siva'):
    """Boyalı sıva: 'siva@e7d7a8' gibi bir malzeme adı üretir (oyunda sıva dokusu bu renkle çarpılır)"""
    ad = f"{mat}@{hexk.lstrip('#')}"; gy.TILE[ad] = gy.TILE.get(mat, 2.4); gy.MATS[ad] = ('#' + hexk.lstrip('#'), .9, 0); return ad
gy.MATS['isik-gun'] = ('#9fb4c0', 1, 0)
def konak(B, x, z, yaw, w, d, kat=2, kh=2.9, y=0, alt='moloz', ust_='siva', cikma=(), arka=(), cer='ahsap', tohum=1, dip=1.6, cati=1.7, sac=.75, kapi_=True, kepenk=False, pw=.82, ph=1.55, sik=1.25, hatil=True, alt_pen=True, sagir='', kapix=0., kh0=None, baca=True):
    """Ahşap çatkılı Osmanlı evi (dış). cikma/arka: ön ve arka yüzde üst kat çıkmaları [(x0, x1, taşma[, kat])]; sagir: 'nsew' içinde penceresiz yüzler. Ön yüz +z"""
    r = random.Random(tohum); B.push(yercer(x, z, yaw, y)); hw, hd = w / 2, d / 2; K0 = kh0 or kh; mc, ma = max([c[2] for c in cikma] + [0]), max([c[2] for c in arka] + [0])
    for k in range(kat):
        y0, y1 = (0, K0) if k == 0 else (K0 + (k - 1) * kh, K0 + k * kh); C = [c for c in cikma if k >= (c[3] if len(c) > 3 else 1)]; A = [c for c in arka if k >= (c[3] if len(c) > 3 else 1)]
        on = [(-hw, hd)] + [p for a, b, c, *_ in sorted(C) for p in ((a, hd), (a, hd + c), (b, hd + c), (b, hd))] + [(hw, hd)]; ar_ = [(hw, -hd)] + [p for a, b, c, *_ in sorted(A, reverse=True) for p in ((b, -hd), (b, -hd - c), (a, -hd - c), (a, -hd))] + [(-hw, -hd)]; P = on + ar_ + [on[0]]
        for i, (a, b) in enumerate(zip(P, P[1:])):
            if math.dist(a, b) < .05: continue
            yuz = 's' if i < len(on) - 1 else 'e' if i == len(on) - 1 else 'n' if i < len(P) - 2 else 'w'; M, L = cerceve(a, b); B.push(M); O = []
            if k == 0:
                if yuz == 's' and kapi_: kx = hw + kapix; O = [dict(x0=kx - .68, x1=kx + .68, y0=.02, y1=2.25)]; O += [dict(x0=q - .32, x1=q + .32, y0=1.35, y1=2.1) for q in (L * .16, L * .84) if alt_pen and L > 5 and abs(q - kx) > 1.5]
                elif alt_pen and yuz not in sagir: O = [q for q in dizi(0, L, max(1, int(L / 3.4)), .62, 1.4, .75)]
            elif yuz not in sagir and L > .75: n = max(1, int(L / sik)); O = dizi(.12, L - .12, n, min(pw, (L - .24) / n - .18), y0 + .72, ph)
            duvar(B, alt if k == 0 else ust_, L, y0 - (dip if k == 0 else 0), y1, O, adim=9)
            for o in O:
                if o['y0'] < .1: kapi(B, o, d=.28, acik=int(kapi_ == 2)); [B.box('ahsap', ((o['x0'] + o['x1']) / 2 + s * .74, 1.15, .03), (.14, 2.3, .1)) for s in (-1, 1)]; B.box('ahsap', ((o['x0'] + o['x1']) / 2, 2.36, .04), (1.66, .18, .14))
                else:
                    pencere(B, o, d=.14, sove=cer if k else 'kesme', kasa=cer, w=.1)
                    if k and kepenk: W = o['x1'] - o['x0']; H = o['y1'] - o['y0']; [(B.box(cer, (q + s * W * .25, o['y0'] + H / 2, .06), (W * .47, H, .035), (0, s * -.12, 0)), [B.box(cer, (q + s * W * .25, o['y0'] + H * (j + .5) / 6, .082), (W * .38, .05, .02), (0, s * -.12, 0)) for j in range(6)]) for q, s in ((o['x0'] - W * .27, -1), (o['x1'] + W * .27, 1))]
            if k: [B.box(cer, (L / 2, q, .03), (L + .06, .15, .09)) for q in (y0 + .02, y1 - .06)]; [B.box(cer, (q, (y0 + y1) / 2, .025), (.13, kh, .09)) for q in (.05, L - .05)]
            elif hatil: [B.box('eski-ahsap', (L / 2, q, .015), (L, .1, .05)) for q in (.95, 1.3 + kh * .45) if q < K0 - .3 and not any(o['x0'] < L / 2 < o['x1'] and o['y0'] < q < o['y1'] for o in O) and yuz != 's']
            B.pop()
        for Z_, s_, CC in ((hd, 1, C), (-hd, -1, A)):
            for a, b, c, *kk in CC:
                if k != (kk[0] if kk else 1): continue
                zz = Z_ + s_ * c; B.face('ahsap', [(a, y0, Z_), (b, y0, Z_), (b, y0, zz), (a, y0, zz)], toward=V(0, y0 - 99, 0)); n = max(1, int((b - a) / 1.5))
                for i in range(n + 1): q = a + .1 + (b - a - .2) * i / n; B.tube(cer, [(q, y0 - 1.05 * min(1, c), Z_ + s_ * .02), (q, y0 - .72 * min(1, c), Z_ + s_ * c * .3), (q, y0 - .28 * min(1, c), Z_ + s_ * c * .72), (q, y0 - .04, Z_ + s_ * (c - .08))], .065, 6)
    H = K0 + (kat - 1) * kh; kirma(B, -hw, hw, -hd - ma, hd + mc, H, cati, sac); baca and [(B.box('siva', (q[0], H + cati * .75, q[1]), (.55, 1.7, .55)), B.box('kiremit', (q[0], H + cati * .75 + .92, q[1]), (.72, .12, .72))) for q in ((hw * .45, -hd * .35), (-hw * .5, hd * .1))[:1 + tohum % 2]]; B.pop(); return H
RENKLI = ('#a8322b', '#c9762e', '#d9b13a', '#4d7a52', '#2f6d86', '#6a4a7c', '#b5557a', '#e3d9c4', '#7b3f2a')
def dukkan(B, x, z, yaw, w, tur='kumas', y=0, h=2.6, d=2.6, tohum=0, yazi=None, sac=True):
    """Ahşap çarşı dükkânı: açık kepenk, tezgâh ve türüne göre mallar. Ön yüz +z (z=0), arkası -d"""
    r = random.Random(tohum * 7 + 3); B.push(yercer(x, z, yaw, y)); a = w / 2; R = lambda i=None: boya(r.choice(RENKLI) if i is None else RENKLI[i % 9])
    B.face('siva', [(-a, 0, -d), (a, 0, -d), (a, h, -d), (-a, h, -d)], toward=V(0, 1, 9)); [B.face('eski-ahsap', [(s * a, 0, 0), (s * a, 0, -d), (s * a, h, -d), (s * a, h, 0)], toward=V(0, 1, -1)) for s in (-1, 1)]; B.face('parke', [(-a, .02, 0), (a, .02, 0), (a, .02, -d), (-a, .02, -d)], toward=V(0, 99, 0)); B.face('ahsap', [(-a, h, 0), (a, h, 0), (a, h, -d), (-a, h, -d)], toward=V(0, -99, 0))
    [B.face('eski-ahsap', [(s * (a + .012), 0, 0), (s * (a + .012), 0, -d), (s * (a + .012), h, -d), (s * (a + .012), h, 0)], toward=V(s * 99, 1, -1)) for s in (-1, 1)]; B.face('eski-ahsap', [(-a, 0, -d - .012), (a, 0, -d - .012), (a, h, -d - .012), (-a, h, -d - .012)], toward=V(0, 1, -99))   # dışarıdan görünen yan ve arka
    [B.box('ahsap', (s * (a - .06), h / 2, .0), (.13, h, .14)) for s in (-1, 1)]; B.box('ahsap', (0, h - .1, .02), (w, .22, .12)); B.box('ahsap', (0, .4, -.22), (w - .24, .8, .06)); B.box('parke', (0, .82, -.42), (w - .24, .06, .62)); sac and (B.box('eski-ahsap', (0, h + .12, .62), (w - .04, .05, 1.3), (.26, 0, 0)), [B.tube('ahsap', [(s * (a - .1), h - .55, .04), (s * (a - .1), h + .02, 1.1)], .03, 5) for s in (-1, 1)])
    if yazi: B.box('ahsap', (0, h - .1, .1), (min(w - .3, 1.9), .42, .05)); B.face('yazi:' + yazi, [(q * min(w - .3, 1.9) / 2, h - .1 + e, .13) for q, e in ((-1, -.2), (1, -.2), (1, .2), (-1, .2))], [(0, .25), (1, .25), (1, .75), (0, .75)], toward=V(0, 1, 99))
    [B.box('ahsap', (0, q, -d + .17), (w - .1, .04, .32)) for q in (1.15, 1.6, 2.05)]; n = max(3, int((w - .3) / .27)); X = [-a + .24 + (w - .48) * i / (n - 1) for i in range(n)]
    for i, q in enumerate(X):
        for j, yy in enumerate((1.17, 1.62, 2.07)):
            k = i * 3 + j
            if tur == 'kumas': [B.box(R(k + e), (q, yy + .05 + e * .075, -d + .17), (.23, .07, .27)) for e in range(4)]
            elif tur == 'bakir': B.lathe(('bakir', 'pirinc', 'bakir')[k % 3], [(.05, 0), (.1, .05), (.09, .14), (.045, .2), (.06, .25), (0, .27)], (q, yy, -d + .17), 10)
            elif tur == 'lokum': B.box(R(k), (q, yy + .1, -d + .17), (.2, .2, .22))
            elif tur == 'yemeni': [B.box(('kirmizi', 'siyah', 'ahsap')[k % 3], (q + s * .055, yy + .05, -d + .2), (.085, .09, .25)) for s in (-1, 1)]
            elif tur == 'baharat': B.lathe('cam', [(.07, 0), (.075, .16), (.05, .19), (.05, .22), (0, .22)], (q, yy, -d + .17), 9); B.lathe(R(k), [(.066, .01), (.07, .14), (0, .15)], (q, yy, -d + .17), 8)
            else: B.lathe(('seramik', 'cini', 'beyaz')[k % 3], [(.05, 0), (.1, .07), (.085, .16), (.04, .22), (.055, .28), (0, .28)], (q, yy, -d + .17), 10)
        if tur == 'kumas': i % 2 and B.box(R(i), (q, h - .62, -.02), (.3, .8, .02), (0, r.uniform(-.2, .2), 0)); B.box(R(i + 3), (q, .92, -.42), (.22, .13, .4))
        elif tur == 'bakir': B.lathe(('bakir', 'pirinc')[i % 2], [(.03, 0), (.13, .02), (.15, .1), (.14, .1), (.1, .03), (0, .03)], (q, .86, -.42), 12); i % 2 and B.lathe('bakir', [(0, 0), (.02, .16), (.07, .2), (.16, .05), (.17, .04), (.08, .22), (0, .25)], (q, h - .62, .02), 10)
        elif tur == 'lokum': [B.box(('beyaz', 'kirmizi', 'yesil', 'krem', 'altin')[(i + e) % 5], (q + (e % 2) * .09 - .045, .88 + (e // 4) * .06, -.6 + (e % 4) * .1), (.07, .06, .07), (0, e, 0)) for e in range(8)]
        elif tur == 'yemeni': [(B.box(('kirmizi', 'siyah', 'ahsap', 'kirmizi')[(i + e) % 4], (q + s * .05, .9, -.6 + e * .3), (.08, .08, .24)), B.box('krem', (q + s * .05, .945, -.56 + e * .3), (.06, .01, .12))) for e in range(2) for s in (-1, 1)]; i % 2 and B.box('ahsap', (q, h - .5, .03), (.1, .28, .08))
        elif tur == 'baharat': B.lathe('bez', [(.1, 0), (.15, .08), (.16, .2), (.13, .22), (.13, .17)], (q, .86, -.42), 10); B.lathe(R(i), [(.13, .17), (0, .3)], (q, .86, -.42), 10)
        else: B.lathe(('seramik', 'cini')[i % 2], [(.04, 0), (.12, .05), (.13, .08), (0, .04)], (q, .86, -.42), 12)
    if tur == 'baharat': [(B.lathe('bez', [(.17, 0), (.23, .15), (.22, .42), (.2, .46), (.19, .38)], (q, 0, .3), 10), B.lathe(R(i), [(.19, .38), (0, .52)], (q, 0, .3), 10)) for i, q in enumerate((-a + .35, -a + .85, a - .35))]
    if tur == 'bakir': [B.lathe('bakir', [(.12, 0), (.25, .1), (.27, .3), (.18, .42), (.21, .46), (.16, .46), (.1, .1)], (q, 0, .3), 14) for q in (-a + .4, a - .4)]
    B.pop()
def evuzak(B, x, z, yaw, w, d, kat=2, kh=2.8, y=0, alt='moloz', ustm='siva', tohum=1, dip=3, cati=1.4, duz=False):
    """Uzakta duran ev: pencereler düz, çatı oluksuz (yaklaşık 60 yüz). duz: toprak damlı"""
    r = random.Random(tohum); B.push(yercer(x, z, yaw, y)); hw, hd = w / 2, d / 2; H = kat * kh
    for a, b in (((-hw, hd), (hw, hd)), ((hw, hd), (hw, -hd)), ((hw, -hd), (-hw, -hd)), ((-hw, -hd), (-hw, hd))):
        M, L = cerceve(a, b); B.push(M); B.face(alt, [(0, -dip, 0), (L, -dip, 0), (L, kh, 0), (0, kh, 0)], toward=V(L / 2, 1, 9)); B.face(ustm, [(0, kh, 0), (L, kh, 0), (L, H, 0), (0, H, 0)], toward=V(L / 2, kh, 9)); n = max(1, int(L / 2.1))
        for k in range(kat):
            for i in range(n):
                if r.random() < (.35 if k == 0 else .06): continue
                c = L * (i + .5) / n; y0 = k * kh + .9; [B.face(m, [(c - q, y0 - e, z_), (c + q, y0 - e, z_), (c + q, y0 + 1.35 + e, z_), (c - q, y0 + 1.35 + e, z_)], toward=V(c, y0, 9)) for m, q, e, z_ in (('ahsap', .5, .1, .02), ('koyu', .38, 0, .04))]
        B.pop()
    if duz: B.box(ustm, (0, H + .1, 0), (w + .5, .3, d + .5))
    else:
        s = .55; X, Z = hw + s, hd + s; q = min(X, Z); T = H + cati; A, C = ((-X + q, 0), (X - q, 0)) if X >= Z else ((0, -Z + q), (0, Z - q)); K = [(-X, Z), (X, Z), (X, -Z), (-X, -Z)]; U = [(C, A), (C, C), (A, C), (A, A)] if X >= Z else [(C, C), (A, C), (A, A), (C, A)]
        for i in range(4): p, o = K[i], K[(i + 1) % 4]; u, v = U[i]; L = math.hypot(o[0] - p[0], o[1] - p[1]); f = lambda c: ((c[0] - p[0]) * (o[0] - p[0]) / L + (c[1] - p[1]) * (o[1] - p[1]) / L, abs((c[0] - p[0]) * (o[1] - p[1]) - (c[1] - p[1]) * (o[0] - p[0])) / L * 1.15); P = [p, o] + ([u] if u == v else [u, v]); B.face('kiremit', [(c[0], H + .1 if j < 2 else T, c[1]) for j, c in enumerate(P)], [f(c) for c in P], toward=V(0, 999, 0))
        B.face('ahsap', [(-X, H + .08, -Z), (X, H + .08, -Z), (X, H + .08, Z), (-X, H + .08, Z)], toward=V(0, -99, 0)); B.box('moloz', (hw * .5, T, -hd * .3), (.55, 1.4, .55))
    B.pop()
def mukarnas(B, mat, w, d, h, sira=6, k=None):
    """Mukarnaslı kavsara: genişlik w (x: -w/2..w/2), derinlik d (z: 0 → -d), yükseklik h. Her sıra, öne doğru taşan çeyrek kubbe nişlerden oluşur;
    ön kenar 'sivri' kemerin (tepesi h'de) iç yüzünü izler, sıraların köşeleri ortaktır: arada boşluk kalmaz"""
    M, yk = 72, max(0, h - w * .56); o = dict(x0=-w / 2, x1=w / 2, y0=0, y1=yk, b='sivri'); xs = np.linspace(w / 2, 0, 200); ys = np.array([ust(o, x) for x in xs])
    W = lambda y: .985 * (w / 2 if y <= yk else float(np.interp(y, ys, xs))); D = lambda y: d * .8 * (1 - (y / h) ** 1.7)
    def nokta(a, b, i): q = pi * i / M; c, e = -cos(q), sin(q); return a * math.copysign(abs(c) ** .8, c), -b * max(0, e) ** .8
    hx, hd = W(0), D(0); E = [nokta(hx, hd, i) for i in range(M + 1)]; [B.face(mat, [(p[0], 0, p[1]), (q[0], 0, q[1]), (q[0], 0, -d - .01), (p[0], 0, -d - .01)], toward=V(0, -99, 0)) for p, q in zip(E, E[1:])]
    R = (0, .3, .6, .85, 1)
    for s in range(sira):
        y0, y1 = h * s / sira, h * (s + 1) / sira; n = max(4, [9, 9, 8, 6, 6][min(4, int(5 * s / sira))]); kay = .5 * (s % 2); G = []
        for v in R:
            t = v * v; a, b = W(y0) * (1 - t) + W(y1) * t, D(y0) * (1 - t) + D(y1) * t; L = []
            for i in range(M + 1):
                p, u0, u1 = nokta(a, b, i), nokta(a, b, max(0, i - 1)), nokta(a, b, min(M, i + 1)); nx, nz = u1[1] - u0[1], u0[0] - u1[0]; l = math.hypot(nx, nz) + 1e-9; c = i / M * n + kay; q = 2 * (c - math.floor(c)) - 1; q = 1 if i in (0, M) else q
                g = 1.7 * (a + b) / n * math.sqrt(max(0, 1 - q * q - v ** 2.2)); x = p[0] + nx / l * g; L.append((max(-W(y0), min(W(y0), x)), y0 + (y1 - y0) * v, max(.01 - d, p[1] + nz / l * g)))
            G.append(L)
        r0 = [nokta(W(y0), D(y0), i) for i in range(M + 1)]
        for i in range(M):
            s and B.face(mat, [(r0[i][0], y0, r0[i][1]), (r0[i + 1][0], y0, r0[i + 1][1]), G[0][i + 1], G[0][i]], toward=V(0, 999, 0))
            for j in range(len(R) - 1): B.face(mat, [G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]], toward=V(0, y0 - h * .3, d), smooth=True)
def tackapi(B, mat, W, H, D, w, kapih, kd=1.8, z=0, bordur=3, kmat=None, kav=None, sira=7, kapiw=1.7):
    """Selçuklu taç kapısı: W×H gövde, D derinlik; w genişlikte niş, mukarnaslı kavsara; bordürler iç içe kademeli silmeler. Yerel: önü +z, tabanı y=0"""
    nh = kapih + 1.2; kh = kav or min(w * .95, H - nh - .8); o = dict(x0=-w / 2, x1=w / 2, y0=0, y1=nh, b='sivri'); o['y1'] = nh + kh - w / 2 * 1.12; B.push(tr(0, 0, z)); duvar(B, mat, W, 0, H, [o], x0=-W / 2, adim=1.4)
    for s in (-1, 1): B.face(mat, [(s * W / 2, 0, 0), (s * W / 2, 0, -D), (s * W / 2, H, -D), (s * W / 2, H, 0)], toward=V(s * 99, 1, 0)); B.face(mat, [(s * w / 2, 0, 0), (s * w / 2, 0, -kd), (s * w / 2, nh, -kd), (s * w / 2, nh, 0)], toward=V(0, 1, 0))
    B.face(mat, [(-W / 2, H, 0), (W / 2, H, 0), (W / 2, H, -D), (-W / 2, H, -D)], toward=V(0, 999, 0)); k = dict(x0=-kapiw / 2, x1=kapiw / 2, y0=0, y1=kapih); B.push(tr(0, 0, -kd)); duvar(B, mat, w, 0, nh + kh, [k], x0=-w / 2); B.pop()
    soge(B, mat, dict(o, x0=o['x0'] - .03, x1=o['x1'] + .03, y0=nh), kd + .02, esik=False); B.push(tr(0, nh, 0)); mukarnas(B, kmat or mat, w, kd, kh, sira); B.pop(); g = (W - w) / 2
    for i in range(bordur):
        a = w / 2 + g * (i + .55) / (bordur + .4); t = .1 + .05 * (i % 2); b_ = g / (bordur + .4) * .32; top = H - g * (bordur - i - .3) / (bordur + .4) * .9
        for s in (-1, 1): B.box(mat, (s * a, top / 2, t / 2), (b_, top, t)); n = int(top / (b_ * 1.6)); [B.box(mat, (s * a, (j + .5) * top / n, t + .012), (b_ * .62, b_ * .62, .05), (0, 0, pi / 4)) for j in range(n)]
        B.box(mat, (0, top, t / 2), (2 * a + b_, b_, t)); n = int(2 * a / (b_ * 1.6)); [B.box(mat, (-a + (j + .5) * 2 * a / n, top, t + .012), (b_ * .62, b_ * .62, .05), (0, 0, pi / 4)) for j in range(n)]
    B.pop(); return dict(nh=nh, kh=kh)
def capraz(B, mat, x0, x1, z0, z1, y, k=12, kab=None, b='sivri', desen=0):
    """Çapraz tonoz (iki beşik kesişimi) + kaburgalar. desen: 0 düz çapraz, 1 yıldız, 2 çift kare, 3 yelpaze"""
    w, d = (x1 - x0) / 2, (z1 - z0) / 2; r = min(w, d); ox, oz = dict(x0=-w, x1=w, y0=0, y1=0, b=b), dict(x0=-d, x1=d, y0=0, y1=0, b=b); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; h = lambda u, v: max(ust(ox, u * w) * r / w, ust(oz, v * d) * r / d); T = [-math.cos(i / k * pi) for i in range(k + 1)]; P = [[(cx + a * w, y + h(a, c), cz + c * d) for c in T] for a in T]
    for i in range(k):
        for j in range(k): B.face(mat, [P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1]], [(P[p][q][0], P[p][q][2]) for p, q in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))], toward=V(cx, y - 2, cz), smooth=True)
    if not kab: return
    yol = lambda L, t=.07: B.tube(kab, [(cx + a * w * .985, y + h(a, c) - .03, cz + c * d * .985) for a, c in L], t, 6); q = [i / 8 for i in range(-8, 9)]; yol([(s, s) for s in q], .1); yol([(s, -s) for s in q], .1)
    if desen == 1: [yol([(f * .5 * cos(a0 + (a1 - a0) * i / 6) * 1.0, f * .5 * sin(a0 + (a1 - a0) * i / 6)) for i in range(7)]) for f in (1, 1.5) for a0, a1 in [(n * pi / 4, n * pi / 4 + pi / 4) for n in range(8)]]
    if desen == 2: [yol([(p[0] + (r_[0] - p[0]) * i / 6, p[1] + (r_[1] - p[1]) * i / 6) for i in range(7)]) for f in (.42, .8) for p, r_ in (((f, 0), (0, f)), ((0, f), (-f, 0)), ((-f, 0), (0, -f)), ((0, -f), (f, 0)))]
    if desen == 3: [yol([(cos(a) * i / 7 * .96, sin(a) * i / 7 * .96) for i in range(8)], .055) for a in [n * pi / 8 for n in range(16) if n % 4 != 2]]
    B.lathe(kab, [(0, -.34), (.2, -.26), (.42, -.12), (.5, .02)], (cx, y + r * 1.0 + .02, cz), 12)
def kademe(B, mat, W, H, D, w0, w1, y1, n, d, b='sivri', y0=0, tep=None, boru=.09, dis=True):
    """İç içe kademeli sivri kemerli cephe: gövde W×H, ilk açıklık w0'dan w1'e n kademede daralır, toplam d derinlik. Dönüş: en içteki açıklık ve z'si"""
    pw, z = W, 0
    for i in range(n + 1):
        w = w0 + (w1 - w0) * i / n; yk = y1 - (w0 - w) * .28 * 0; o = dict(x0=-w / 2, x1=w / 2, y0=y0, y1=yk, b=b); B.push(tr(0, 0, z)); duvar(B, mat, pw, y0, H if i == 0 else min(H, ust(dict(x0=-pw / 2, x1=pw / 2, y0=y0, y1=y1, b=b), 0) + .1), [o], x0=-pw / 2, adim=1.4)
        if boru: K = kenar(o); B.tube(mat, [(o['x0'] - boru * 1.2, y0, boru * .3)] + [(x * (1 + 2.4 * boru / w), ust(o, x) + boru * 1.2 * (1 - (2 * x / w) ** 2), boru * .3) for x in K] + [(o['x1'] + boru * 1.2, y0, boru * .3)], boru, 7)
        if i < n: soge(B, mat, o, d / n, esik=False)
        B.pop(); pw = w + .3; z -= d / n
    if dis:
        for s in (-1, 1): B.face(mat, [(s * W / 2, y0, 0), (s * W / 2, y0, -D), (s * W / 2, H, -D), (s * W / 2, H, 0)], toward=V(s * 99, 1, 0))
        B.face(mat, [(-W / 2, H, 0), (W / 2, H, 0), (W / 2, H, -D), (-W / 2, H, -D)], toward=V(0, 999, 0))
    return o, z + d / n
def rozet(B, mat, x, y, z, R, n=8, t=.12):
    """Yıldız madalyon: +z yüzünde kabartma disk, yıldız ve göbek"""
    B.push(tr(x, y, z) @ rx(pi / 2)); B.lathe(mat, [(R, 0), (R, t * .7), (R * .9, t), (R * .82, t * .55), (R * .3, t * .5), (R * .22, t * 1.3), (0, t * 1.5)], (0, 0, 0), 32); B.pop()
    for i in range(n): a = i / n * 2 * pi; B.push(tr(x + cos(a) * R * .56, y + sin(a) * R * .56, z + t * .6) @ rz(a)); B.box(mat, (0, 0, 0), (R * .5, R * .15, t * .7)); B.push(rz(pi / 4)); B.box(mat, (0, 0, .01), (R * .2, R * .2, t * .8)); B.pop(); B.pop()
def kulah(B, mat, x, z, y, r, h, n=8, sac=.25): B.lathe(mat, [(r + sac, -.12), (r + sac, 0), (0, h)], (x, y, z), n, (0, pi / n, 0)); B.lathe('altin', [(.05, h - .1), (.15, h + .2), (.05, h + .4), (.1, h + .55), (0, h + 1.1)], (x, y, z), 8)
def catiduz(B, mat, x0, x1, z0, z1, y): B.face(mat, [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], toward=V(0, 9999, 0))
def merdiven(B, mat, x0, x1, z0, z1, y0, y1, yan=True):
    """z0'dan z1'e yükselen basamaklar (x0..x1 genişlik)"""
    n = max(1, round(abs(y1 - y0) / .17)); s = 1 if z1 > z0 else -1; d = abs(z1 - z0) / n; b = min(y0, y1) - .3
    for i in range(n): t = y0 + (y1 - y0) * (i + 1) / n; a = z0 + s * d * i; B.box(mat, ((x0 + x1) / 2, (t + b) / 2, a + s * d / 2), (x1 - x0, t - b, d))
def burma(B, mat, x, y0, y1, z, r=.14, tur=5):
    """Burmalı sütunçe: iki yivli gövde tek yüzeydir"""
    h = y1 - y0; B.lathe(mat, [(r * 1.5, 0), (r * 1.5, .12), (r, .22)], (x, y0, z), 12); B.lathe(mat, [(r, h - .3), (r * 1.6, h - .1), (r * 1.6, h), (0, h)], (x, y0, z), 12); m, n = max(8, int(tur * 18)), 14
    P = [[(lambda q, a: (x + q * cos(a), y0 + .2 + (h - .48) * j / m, z + q * sin(a)))(r * (.84 + .3 * abs(cos(i / n * 2 * pi - j / m * tur * 2 * pi))), i / n * 2 * pi) for i in range(n + 1)] for j in range(m + 1)]
    for j in range(m):
        for i in range(n): B.face(mat, [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], [(a / n * 2 * pi * r, b / m * h) for a, b in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))], out=V(x, P[j][i][1], z), smooth=True)
def vitrin(B, x, z, yaw=0, y=0, w=1.4, h=1.0, d=.7, ic='tugla', tip='kase', tohum=1):
    """Müze vitrini: kaide + cam kapak + eserler"""
    r = random.Random(tohum); B.push(yercer(x, z, yaw, y)); B.box('krem', (0, .45, 0), (w, .9, d)); B.box('demir', (0, .92, 0), (w + .04, .05, d + .04)); n = max(1, int(w / .45))
    for i in range(n):
        q = (i + .5) / n * w - w / 2; m = ic if isinstance(ic, str) else r.choice(ic); k = r.uniform(.8, 1.15)
        if tip == 'kase': B.lathe(m, [(.05, 0), (.06, .03), (.12, .06), (.16 * k, .13), (.15 * k, .13), (.05, .05), (0, .05)], (q, .95, 0), 18)
        elif tip == 'kup': B.lathe(m, [(.06, 0), (.12 * k, .12), (.13 * k, .2), (.06, .32), (.07, .38), (.05, .38)], (q, .95, 0), 16)
        elif tip == 'tablet': B.box(m, (q, .98, 0), (.12, .035, .16), (0, r.uniform(-.4, .4), 0))
        else: B.box(m, (q, 1.08, -.05), (.28, .28, .03), (-.35, 0, 0))
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): B.box('demir', (a * w / 2, .95 + h / 2, b * d / 2), (.02, h, .02))
    [B.box('demir', (0, .95 + h, b * d / 2), (w + .02, .025, .02)) for b in (-1, 1)]; [B.box('demir', (a * w / 2, .95 + h, 0), (.02, .025, d)) for a in (-1, 1)]; B.pop()
def lale(B, mat, x, y, z, r=.4):   # duvar kandili / küre
    B.lathe(mat, [(0, -r), (r * .7, -r * .7), (r, 0), (r * .7, r * .7), (0, r)], (x, y, z), 12)
def kent(U, sayi, tohum, yer_, zemin, kat=(3, 6), duz=.8, mat=('krem', 'siva', 'siva', 'gri', 'kerpic')):
    """Uzakta kent dokusu: yer_(r) → (x, z) ya da None"""
    r = random.Random(tohum); K = []
    for _ in range(sayi * 5):
        p = yer_(r)
        if p is None or any(abs(p[0] - a) < 15 and abs(p[1] - b) < 15 for a, b in K): continue
        K.append(p); evuzak(U, p[0], p[1], r.choice((0, pi / 2)) + r.uniform(-.06, .06), r.uniform(10, 15), r.uniform(9, 13), r.randint(*kat), y=float(zemin(np.array(p[0]), np.array(p[1]))) - .1, alt=r.choice(mat), ustm=r.choice(mat), tohum=len(K), duz=r.random() < duz)
        if len(K) >= sayi: break
def yumusak(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def linr(h): return [(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)]
def karis(a, b, k): return tuple(p * (1 - k) + q * k for p, q in zip(a, b))
def damgoz(B, mat, cx, cz, bx, bz, r, y, n=32, alt=False):
    """Ortası yuvarlak delikli dikdörtgen dam (kubbe için); alt: aşağı bakan tavan"""
    P = []; ty = y - 999 if alt else y + 999
    for i in range(n): a = (i + .5) / n * 2 * pi; c, s = cos(a), sin(a); m = min(bx / max(1e-6, abs(c)), bz / max(1e-6, abs(s))); P.append(((cx + r * c, y, cz + r * s), (cx + m * c, y, cz + m * s), a))
    for i in range(n):
        (p, q, a), (p2, q2, a2) = P[i], P[(i + 1) % n]; B.face(mat, [p, p2, q2, q], toward=V(cx, ty, cz))
        if abs(q[0] - q2[0]) > 1e-4 and abs(q[2] - q2[2]) > 1e-4: k = (cx + math.copysign(bx, q[0] + q2[0] - 2 * cx), y, cz + math.copysign(bz, q[2] + q2[2] - 2 * cz)); B.face(mat, [q, q2, k], toward=V(cx, ty, cz))
def aydinlik(B, o, d=.34, bol=2, kasa='ahsap'):
    """İçeriden bakılan pencere: pervaz, gün ışığı, kayıtlar"""
    soge(B, 'siva', o, d); K = kenar(o); B.face('isik-beyaz', [(o['x0'], o['y0'], -d)] + [(x, ust(o, x), -d) for x in K] + [(o['x1'], o['y0'], -d)], toward=V((o['x0'] + o['x1']) / 2, o['y0'], 99)); w, h = o['x1'] - o['x0'], o['y1'] - o['y0']
    [B.box(kasa, (o['x0'] + w * i / bol, o['y0'] + h / 2, -d + .04), (.05, h, .05)) for i in range(bol + 1)]; n = max(2, round(h / .6)); [B.box(kasa, ((o['x0'] + o['x1']) / 2, o['y0'] + h * i / n, -d + .04), (w, .05, .05)) for i in range(n + 1)]
def goz(B, cx, cz, a, y, ic='siva', kub='siva', yan={}, d=.35, dis='kursun', kasnak=.6, y0=0, yari=None, seg=40, pan=None, kmat=None, alem=True, kalip='siva', alt=None, kal=.35):
    """Pandantifli kubbeyle örtülü kare göz (yarı kenar a, kemer üzengisi y; kubbe eteği y + a). yan[n|s|w|e]: 'acik' = komşu göze kemerle açık, liste = açıklıklı duvar, yok = sağır duvar.
    alt: (malzeme, yükseklik) duvar eteği kaplaması"""
    for k, p, q in (('n', (cx - a, cz - a), (cx + a, cz - a)), ('s', (cx + a, cz + a), (cx - a, cz + a)), ('w', (cx - a, cz + a), (cx - a, cz - a)), ('e', (cx + a, cz - a), (cx + a, cz + a))):
        M, L = cerceve(p, q); B.push(M); O = yan.get(k, [])
        if O == 'acik': soge(B, kalip, dict(x0=0, x1=2 * a, y0=y0, y1=y, b='kemer'), d, esik=False)
        else:
            f = lambda x: y + math.sqrt(max(0, a * a - (x - a) ** 2))
            if alt: h = alt[1]; duvar(B, alt[0], L, y0, y0 + h, O); duvar(B, ic, L, y0 + h, f, O, adim=a / 7)
            else: duvar(B, ic, L, y0, f, O, adim=a / 7)
            [aydinlik(B, o) for o in O if o['y0'] > y0 + .1]
        B.pop()
    pandantif(B, pan or ic, cx, cz, y, a); kubbe(B, dis, cx, cz, y + a, a, ic=kub, kasnak=kasnak, kmat=kmat, seg=seg, alem=alem, kal=kal)
    if yari: damgoz(B, dis, cx, cz, yari[0], yari[1], a + .3, y + a + .02)
def dilimli(B, mat, x, z, y0, y1, R, h, n=16, k=6, kusak=None):
    """Dilimli yüksek kasnak ve dilimli külah"""
    m = n * k; r = lambda i, f=1: (R + .1 * R * math.sqrt(max(0, 1 - (2 * ((i % k) / k) - 1) ** 2))) * f; pt = lambda i, f, y: (x + r(i, f) * cos(i / m * 2 * pi), y, z + r(i, f) * sin(i / m * 2 * pi)); s = 2 * pi * R / m; H = y1 - y0
    for i in range(m):
        for a, b, mm in ((0, H * .8, mat), (H * .8, H, kusak or mat)): B.face(mm, [pt(i, 1, y0 + a), pt(i + 1, 1, y0 + a), pt(i + 1, 1, y0 + b), pt(i, 1, y0 + b)], [(i * s, a), ((i + 1) * s, a), ((i + 1) * s, b), (i * s, b)], out=V(x, y0 + a, z), smooth=True)
        B.face(mat, [pt(i, 1.0, y1), pt(i + 1, 1.0, y1), pt(i + 1, 1.12, y1 + .25), pt(i, 1.12, y1 + .25)], out=V(x, y1 + 5, z))
        for j in range(5): f0, f1 = 1.12 * (1 - j / 5), 1.12 * (1 - (j + 1) / 5); B.face(mat, [pt(i, f0, y1 + .25 + h * j / 5), pt(i + 1, f0, y1 + .25 + h * j / 5)] + ([pt(i + 1, f1, y1 + .25 + h * (j + 1) / 5), pt(i, f1, y1 + .25 + h * (j + 1) / 5)] if j < 4 else [(x, y1 + .25 + h, z)]), [(i * s, h * j / 5), ((i + 1) * s, h * j / 5)] + ([((i + 1) * s * 1, h * (j + 1) / 5), (i * s, h * (j + 1) / 5)] if j < 4 else [(i * s, h)]), out=V(x, y1 - h, z), smooth=True)
    t = y1 + .25 + h; B.lathe('altin', [(.1, t - .3), (.35, t + .15), (.12, t + .5), (.28, t + .8), (.08, t + 1.1), (.18, t + 1.35), (0, t + 2.2)], (x, 0, z), 14)
def minare(B, mat, x, z, y0, h, r=1.1, kaide=3.2, kh=6, kul='kursun', serefe=(.72,), kus=None, seg=16):
    """Minare: kare kaide, pabuç, gövde, mukarnaslı şerefe, petek, külah. h: külah dibine kadar"""
    B.box(mat, (x, y0 + kh / 2, z), (kaide, kh, kaide), skip='b'); B.lathe(mat, [(kaide / 2 * 1.05, kh), (r * 1.05, kh + 1.8), (r * 1.12, kh + 1.9), (r * 1.12, kh + 2.15), (r, kh + 2.2), (r * .96, h)], (x, y0, z), seg, (0, pi / seg, 0))
    for f in serefe:
        s = kh + (h - kh) * f; B.lathe(mat, [(r, s - 1.5), (r * 1.12, s - 1.35), (r * 1.12, s - 1.05), (r * 1.32, s - .95), (r * 1.32, s - .62), (r * 1.55, s - .5), (r * 1.55, s - .16), (r * 1.72, s - .1), (r * 1.72, s + 1.0), (r * 1.62, s + 1.0), (r * 1.62, s), (r * .9, s)], (x, y0, z), seg, (0, pi / seg, 0))
        if kus: B.lathe(kus, [(r * 1.01, s - 2.3), (r * 1.03, s - 1.6)], (x, y0, z), seg, (0, pi / seg, 0))
        B.box('koyu', (x + r * .93, y0 + s + .95, z), (.1, 1.8, .6))
    B.lathe(kul, [(r * 1.18, h - .05), (r * 1.18, h + .12), (0, h + r * 4.6)], (x, y0, z), seg, (0, pi / seg, 0)); B.lathe('altin', [(.04, h + r * 4.5), (.16, h + r * 4.6 + .3), (.05, h + r * 4.6 + .55), (.1, h + r * 4.6 + .75), (0, h + r * 4.6 + 1.5)], (x, y0, z), 8)
def sanduka(B, x, z, yaw=0, y=0, L=2.3, w=.85, h=.95, mat='mermer', ort='yesil', bas=True, sikke='krem'):
    """Kapaklı sanduka (uzun kenar yerel z); bas: baş ucunda sikke"""
    B.push(yercer(x, z, yaw, y)); B.box(mat, (0, .14, 0), (w + .24, .28, L + .24)); P = [(-w / 2, 0), (w / 2, 0), (w / 2 * .92, h * .62), (0, h), (-w / 2 * .92, h * .62)]
    for i in range(5): a, b = P[i], P[(i + 1) % 5]; B.face(ort, [(a[0], .28 + a[1], -L / 2), (b[0], .28 + b[1], -L / 2), (b[0], .28 + b[1], L / 2), (a[0], .28 + a[1], L / 2)], out=V(0, .28 + h * .4, 0))
    for s in (-1, 1): B.face(ort, [(p[0], .28 + p[1], s * L / 2) for p in P], toward=V(0, .5, s * 99))
    B.box('altin', (0, .28 + h * .62, 0), (w * .96, .035, L + .03)); 
    if bas: B.cyl('ahsap', (0, .28 + h * .8, -L / 2 + .15), .05, .5); B.lathe(sikke, [(.13, 0), (.15, .16), (.12, .34), (.1, .38), (0, .4)], (0, .28 + h + .16, -L / 2 + .15), 14); B.lathe('beyaz', [(.14, 0), (.2, .05), (.2, .12), (.15, .16)], (0, .28 + h + .14, -L / 2 + .15), 14)
    B.pop()
def kandillik(B, x, z, y, R=1.0, n=10, ip=3, mat='bronz'):
    """Halka avize"""
    B.lathe(mat, [(R - .04, 0), (R + .04, 0), (R + .04, .07), (R - .04, .07), (R - .04, 0)], (x, y, z), 32); [B.tube('demir', [(x + cos(a) * R, y, z + sin(a) * R), (x, y + 1.1, z)], .012, 4) for a in (0, pi / 2, pi, 3 * pi / 2)]; B.tube('demir', [(x, y + 1.1, z), (x, y + 1.1 + ip, z)], .015, 4)
    for i in range(n): a = i / n * 2 * pi; B.lathe('isik-sari', [(0, 0), (.06, .04), (.08, .14), (.05, .2), (0, .22)], (x + cos(a) * R, y + .07, z + sin(a) * R), 8)
def sadirvan(B, mat, x, z, y=0, R=3.4, n=8, h=3, r=1.5, ort='kursun'):
    """Sütunlu, kubbeli şadırvan"""
    a_ = [(i + .5) / n * 2 * pi for i in range(n)]; [sutun(B, mat, x + cos(a) * R, z + sin(a) * R, y, y + h, .13, 'mukarnas') for a in a_]; B.lathe(mat, [(R - .25, h + .0), (R + .3, h), (R + .3, h + .55), (R - .25, h + .55), (R - .25, h)], (x, y, z), n, (0, pi / n, 0)); B.lathe('ahsap', [(R + 1.1, h + .5), (R + .2, h + .75)], (x, y, z), n, (0, pi / n, 0)); B.lathe(ort, [(R + 1.15, h + .5), (R + 1.15, h + .6), (R * .82, h + 1.05), (R * .8, h + 1.4)] + [(R * .8 * cos(t), h + 1.4 + R * .62 * sin(t)) for t in [i / 8 * pi / 2 for i in range(9)]], (x, y, z), 32); B.lathe('ahsap', [(R - .2, h + .5)] + [(R * .8 * cos(t), h + 1.0 + R * .6 * sin(t)) for t in [i / 8 * pi / 2 for i in range(9)]], (x, y, z), 32, inward=True)
    B.lathe(mat, [(r + .55, 0), (r + .55, .18), (r + .1, .2), (r, .3), (r, 1.05), (r + .1, 1.12), (r - .12, 1.12), (r - .15, .7), (0, .7)], (x, y, z), 16); B.lathe('su', [(r - .13, .98), (0, .98)], (x, y, z), 16); B.lathe(mat, [(.18, .7), (.12, 1.3), (.5, 1.5), (.55, 1.6), (.1, 1.5), (0, 1.55)], (x, y, z), 16)
    for i in range(16): a = i / 16 * 2 * pi; B.push(tr(x + cos(a) * (r + .02), y + .72, z + sin(a) * (r + .02)) @ ry(-a)); B.box('bronz', (.07, 0, 0), (.14, .035, .035)); B.box('bronz', (.05, .06, 0), (.03, .1, .06)); B.pop()
# ---- kaya, kabartma, iri taş
def gur(x, y, z=0, t=0):
    """3B değer gürültüsü, -1..1 (numpy ya da sayı)"""
    x, y, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float)); xi, yi, zi = np.floor(x), np.floor(y), np.floor(z); f = lambda q: q * q * (3 - 2 * q); u, v, w = f(x - xi), f(y - yi), f(z - zi)
    def h(a, b, c): q = np.sin(a * 127.1 + b * 311.7 + c * 74.7 + t * 19.19) * 43758.5453; return q - np.floor(q)
    L = lambda a, b, k: a + (b - a) * k; return 2 * L(L(L(h(xi, yi, zi), h(xi + 1, yi, zi), u), L(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v), L(L(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), L(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w) - 1
def fgur(x, y, z=0, t=0, n=4): return sum(gur(np.asarray(x) * 2 ** i, np.asarray(y) * 2 ** i, np.asarray(z) * 2 ** i, t + i) * .5 ** i for i in range(n)) / 1.6
def kayalik(B, mat, poly, y0, h, tohum=0, amp=.6, olcek=.35, ic=.12, dip=0, ad=.9, tepe=.8, duz=None, tabaka=.5):
    """Kapalı çokgenden kaya kütlesi. h: sayı ya da (x, z) → yükseklik; ic: yukarı doğru içe çekilme; duz: bu yüksekliğe kadar yüzey düz kalır (kabartma, kapı); tabaka: yatay katman izleri"""
    P = []; n = len(poly)
    for i in range(n):
        a, b = np.array(poly[i], float), np.array(poly[(i + 1) % n], float); m = max(1, int(np.linalg.norm(b - a) / ad)); P += [a + (b - a) * k / m for k in range(m)]
    P = np.array(P); alan = sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))); T = np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([T[:, 1], -T[:, 0]], 1) * (1 if alan > 0 else -1); c = P.mean(0); hf = h if callable(h) else (lambda x, z: h)
    HH = np.array([float(hf(p[0], p[1])) for p in P]) * (1 + .18 * fgur(P[:, 0] * .3, P[:, 1] * .3, 7, tohum)); R = max(4, int(HH.max() / (ad * .8))); V_ = []
    for k in range(R + 1):
        t = k / R; y = y0 - dip + (HH + dip) * t; yy = y - y0; g = fgur(P[:, 0] * olcek, y * olcek * 1.3, P[:, 1] * olcek, tohum) * amp + tabaka * amp * .5 * np.sign(gur(y * 1.1 + 3, P[:, 0] * .06, P[:, 1] * .06, tohum)) * np.abs(gur(y * 1.1 + 3, P[:, 0] * .06, P[:, 1] * .06, tohum)) ** .5
        if duz: g = g * yumusak((yy - duz) / 1.2)
        q = P + N * (g - ic * np.maximum(0, yy - (duz or 0)) - (.6 * max(0, t - .85) / .15) * tepe)[:, None]; V_.append(np.stack([q[:, 0], y, q[:, 1]], 1))
    m = len(P)
    for k in range(R):
        for i in range(m): j = (i + 1) % m; B.face(mat, [V_[k][i], V_[k][j], V_[k + 1][j], V_[k + 1][i]], out=V(c[0], V_[k][i][1], c[1]) if ic < 0 else None, toward=V(*(V_[k][i] + np.array([N[i][0], 0, N[i][1]]) * 9)), smooth=True)
    U = V_[-1]; hal = [U]
    kr = [(poly[(i + 1) % n][0] - poly[i][0]) * (poly[(i + 2) % n][1] - poly[(i + 1) % n][1]) - (poly[(i + 1) % n][1] - poly[i][1]) * (poly[(i + 2) % n][0] - poly[(i + 1) % n][0]) for i in range(n)]
    if min(kr) < 0 < max(kr):   # içbükey taban: yelpaze üst örtü katlanır, siyah görünür; onun yerine üçgenleme
        from mathutils import Vector; from mathutils.geometry import delaunay_2d_cdt
        lo, hi = U.min(0), U.max(0); G_ = [(a, b) for a in np.arange(lo[0] + ad, hi[0], ad * 1.2) for b in np.arange(lo[2] + ad, hi[2], ad * 1.2)]; G_ = [q for q in G_ if np.hypot(U[:, 0] - q[0], U[:, 2] - q[1]).min() > ad * .7]
        vs, _, fs, og, _, _ = delaunay_2d_cdt([Vector((q[0], q[2])) for q in U] + [Vector(q) for q in G_], [], [list(range(m))], 1, 1e-4)
        def yk(k):
            a, b = vs[k]
            if any(q < m for q in og[k]): return V(a, U[min(q for q in og[k] if q < m)][1], b)
            u = min(1, np.hypot(U[:, 0] - a, U[:, 2] - b).min() / 2.5); y_ = U[np.hypot(U[:, 0] - a, U[:, 2] - b).argmin()][1]; return V(a, y_ * (1 - u) + u * (float(hf(a, b)) + y0 + tepe * .6 + .5 * amp * float(fgur(np.array(a * .5), np.array(b * .5), 0, tohum))), b)
        W_ = [yk(k) for k in range(len(vs))]; [B.face(mat, [W_[k] for k in f], toward=V(W_[f[0]][0], 9999, W_[f[0]][2]), smooth=True) for f in fs]; return
    for f in (.72, .42, .15): q = np.stack([c[0] + (U[:, 0] - c[0]) * f, U[:, 1], c[1] + (U[:, 2] - c[1]) * f], 1); q[:, 1] = np.array([float(hf(a, b)) for a, b in q[:, [0, 2]]]) + y0 + tepe * (1 - f) + .5 * amp * fgur(q[:, 0] * .5, q[:, 2] * .5, 0, tohum); hal.append(q)
    for A, Q in zip(hal, hal[1:]):
        for i in range(m): j = (i + 1) % m; B.face(mat, [A[i], A[j], Q[j], Q[i]], toward=V(A[i][0], 9999, A[i][2]), smooth=True)
    o = hal[-1].mean(0); [B.face(mat, [hal[-1][i], hal[-1][(i + 1) % m], o], toward=V(o[0], 9999, o[2]), smooth=True) for i in range(m)]
def kayac(B, mat, x, y, z, r, h=None, tohum=0, k=10):
    """Tek kaya parçası: üst yarısı gürültülü küre, alt yarısı toprağa inen etek (küre olsaydı altı boşta görünürdü)"""
    h = h or r * .8; n = k; P = {}; kok = max(h, 1.1 * r) if r >= .4 else h
    for i in range(n // 2 + 1):
        for j in range(n): a, b = i / (n // 2) * pi, j / n * 2 * pi; d = V(sin(a) * cos(b), cos(a), sin(a) * sin(b)); f = 1 + .28 * float(gur(d[0] * 1.7 + x, max(d[1], 0) * 1.7 + y, d[2] * 1.7 + z, tohum)); e = 1 if d[1] >= -.01 or sin(a) < .01 or mat == 'yesil' else (1 + .05 * -d[1]) / sin(a); P[i, j] = (x + d[0] * e * r * f, y + (d[1] * h * f if d[1] >= 0 else d[1] * kok), z + d[2] * e * r * f)
    for i in range(n // 2):
        for j in range(n): q = [P[i, j], P[i, (j + 1) % n], P[i + 1, (j + 1) % n], P[i + 1, j]]; q = q[:1] + q[2:] if i == 0 else q[:3] if i == n // 2 - 1 else q; B.face(mat, q, out=V(x, y, z), smooth=True)
def kabart(B, mat, W, H, nx, ny, K, bos=False, uv=None):
    """Alçak ya da yüksek kabartma (yerel z=0 düzleminden +z'ye): K = [(x1, y1, x2, y2, r1, r2, h)] yuvarlak uçlu parçalar; h < 0 oyuk. bos: boş zemin yüzleri atlanır; uv: doku bütün yüzeye bir kez yayılır"""
    X, Y = np.meshgrid(np.linspace(-W / 2, W / 2, nx + 1), np.linspace(0, H, ny + 1)); Z = np.zeros_like(X); E = np.zeros_like(X)
    for x1, y1, x2, y2, r1, r2, h in K:
        dx, dy = x2 - x1, y2 - y1; L = dx * dx + dy * dy; t = np.clip(((X - x1) * dx + (Y - y1) * dy) / L, 0, 1) if L > 1e-9 else np.zeros_like(X); d = np.hypot(X - x1 - t * dx, Y - y1 - t * dy) / (r1 + (r2 - r1) * t); q = np.sqrt(np.maximum(0, 1 - d ** 2.6)) * abs(h); 
        if h > 0: Z = np.maximum(Z, q)
        else: E = np.maximum(E, q)
    Z = Z - E
    for j in range(ny):
        for i in range(nx):
            q = [(j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)]; z = [Z[a] for a in q]
            if bos and max(z) < .002 and min(z) > -.002: continue
            P = [(X[a], Y[a], Z[a]) for a in q]; B.face(mat, P, [((p[0] / W + .5) * .996 + .002, p[1] / H * .996 + .002) if uv else (p[0], p[1]) for p in P], toward=V(X[q[0]], Y[q[0]], 99), smooth=True)
def kesit(B, mat, poly, z0, z1, arka=True):
    """(x, y) çokgenini z0..z1 arasında kalınlaştırır (dışbükey ya da hafif içbükey parça)"""
    c = V(*np.mean(poly, 0), 0); B.face(mat, [(x, y, z1) for x, y in poly], toward=V(c[0], c[1], 999)); arka and B.face(mat, [(x, y, z0) for x, y in poly], toward=V(c[0], c[1], -999))
    for a, b in zip(poly, poly[1:] + poly[:1]): d = V(b[0] - a[0], b[1] - a[1], 0); n = V(d[1], -d[0], 0); m = V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); al = sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly))); n = n if al > 0 else -n; B.face(mat, [(a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)], toward=V(*(m + n * 99)) + V(0, 0, (z0 + z1) / 2))
def iritas(B, mat, a, b, h, w=1.2, tohum=0, y=0, sira=2, boy=1.3, kir=.35, kok=0.):
    """İri taşlardan duvar kalıntısı (a→b, zemini y: sayı ya da (x, z) işlevi); kir: üst sıradaki eksilme; en alt sıra eğimde boşta kalmasın diye taşın köşelerindeki en alçak zemine (sayı verilirse kok kadar aşağı) iner"""
    r = random.Random(tohum); M, L = cerceve(a, b); yf = y if callable(y) else (lambda x, z: y); hh = h / sira
    for k in range(sira):
        s = -r.random() * boy * .5
        while s < L:
            g = r.uniform(.6, 1.35) * boy; x0, x1 = max(0, s), min(L, s + g); s += g
            if x1 - x0 < .25 or (k == sira - 1 and r.random() < kir): continue
            c = (x0 + x1) / 2; p = M @ V(c, 0, 0, 1); yy = yf(p[0], p[2]) - .15; q = hh * r.uniform(.86, 1.1); in_ = 0 if k else max(kok, .3 + max(yy + .1 - yf(*(M @ V(u, 0, v, 1))[[0, 2]]) for u in (x0, x1) for v in (-w / 2, w / 2))) if callable(y) else kok; B.push(tr(p[0], yy + k * hh + q / 2, p[2]) @ np.block([[M[:3, :3], np.zeros((3, 1))], [np.zeros((1, 3)), np.ones((1, 1))]])); B.box(mat, (0, -in_ / 2, r.uniform(-.05, .05)), (x1 - x0 - .03, q + .1 + in_, w * r.uniform(.9, 1.06)), (r.uniform(-.02, .02), r.uniform(-.02, .02), r.uniform(-.015, .015))); B.pop()
# ---- kayaya oyulmuş mekânlar (yerel: kapı +z'de, apsis -z'de)
def apsis(B, mat, x, r, y, y0=0, z=0, seg=14, ton=None, zem=None):
    """Duvar düzleminden (yerel z) içeri yarım daire niş; duvarda aynı ölçüde 'kemer' açıklık bırakılır. zem: niş tabanının malzemesi"""
    if zem: B.face(zem, [(x - r * cos(pi * i / seg), y0, z - r * sin(pi * i / seg)) for i in range(seg + 1)], toward=V(x, 99, z))
    for i in range(seg):
        a, b = pi * i / seg, pi * (i + 1) / seg; p = lambda t, f=1: (x - r * cos(t) * f, z - r * sin(t) * f); (ax, az), (bx, bz) = p(a), p(b); B.face(mat, [(ax, y0, az), (bx, y0, bz), (bx, y, bz), (ax, y, az)], [(r * a, y0), (r * b, y0), (r * b, y), (r * a, y)], toward=V(x, y, z + .01), smooth=True)
        for j in range(9): c, d = pi / 2 * j / 9, pi / 2 * (j + 1) / 9; Q = [(p(a, cos(c)), y + r * sin(c), (r * a, y + r * c)), (p(b, cos(c)), y + r * sin(c), (r * b, y + r * c)), (p(b, cos(d)), y + r * sin(d), (r * b, y + r * d)), (p(a, cos(d)), y + r * sin(d), (r * a, y + r * d))][:4 if j < 8 else 3]; B.face(ton or mat, [(q[0], h, q[1]) for q, h, _ in Q], [u for _, _, u in Q], toward=V(x, y, z + .01), smooth=True)
def kayagiris(B, L, w=1.1, h=1.95, W=3.4, H=3.6, D=1.6, dis='tuf', ic='tuf-oda', sus=True):
    """Yontulmuş kaya cephesi (z=0, dışı +z) ve içeri giden L uzunluğunda tünel; içerideki mekân z=-L'de başlar"""
    o = dict(x0=W / 2 - w / 2, x1=W / 2 + w / 2, y0=0, y1=h - w / 2, b='kemer'); B.push(tr(-W / 2, 0, 0)); duvar(B, dis, W, -1.2, 0, []); duvar(B, dis, W, 0, H, [o]); soge(B, ic, o, L); B.pop()
    B.face(ic, [(-w / 2, 0, .1), (w / 2, 0, .1), (w / 2, 0, -L), (-w / 2, 0, -L)], toward=V(0, 99, 0)); [B.face(dis, [(s * W / 2, -1.2, 0), (s * W / 2, -1.2, -D), (s * W / 2, H, -D), (s * W / 2, H, 0)], toward=V(s * 99, 0, 0)) for s in (-1, 1)]; B.face(dis, [(-W / 2, H, 0), (W / 2, H, 0), (W / 2, H, -D), (-W / 2, H, -D)], toward=V(0, 99, 0))
    if sus:   # kapı üstünde sağır kemerli yalancı cephe
        n = max(3, int(W / .7)); [kemer(B, dis, -W / 2 + W * i / n + .06, -W / 2 + W * (i + 1) / n - .06, h + .35, h + .95, .1, z=.0, b='kemer', et=.07) for i in range(n)]; B.box(dis, (0, h + .25, .04), (W, .09, .16)); B.box(dis, (0, H - .08, .06), (W + .1, .16, .22))
def egri(P, n=14):
    """Noktalardan geçen yumuşak çizgi (Catmull-Rom)"""
    P = np.array([P[0]] + list(P) + [P[-1]], float); R = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for t in np.arange(n) / n: R.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(R + [P[-1]])
def yakinlik(P, x, z):
    """(uzaklık, yol boyunca 0..1 konum): x, z dizilerinin P çizgisine en yakın noktası"""
    x, z = np.asarray(x, float), np.asarray(z, float); D = np.full(x.shape, 1e9); T = np.zeros(x.shape); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    for i, (a, b) in enumerate(zip(P, P[1:])):
        d = b - a; l = float(d @ d) + 1e-12; t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / l, 0, 1); q = np.hypot(x - a[0] - t * d[0], z - a[1] - t * d[1]); k = q < D; D = np.where(k, q, D); T = np.where(k, (L[i] + t * math.sqrt(l)) / L[-1], T)
    return D, T
def yolag(YOL):
    """[(noktalar, genişlik)] → ([(eğri, genişlik)], f(x, z) = yol kenarına uzaklık)"""
    E = [(egri(p), w) for p, w in YOL]
    def f(x, z):
        x = np.asarray(x, float); r = np.full(x.shape, 1e9)
        for p, w in E: r = np.minimum(r, yakinlik(p, x, z)[0] - w / 2)
        return r
    return E, f
def yolser(B, z1, P, w, mat='arnavut', dy=.05, J=4, yf=None):
    """Araziye oturan yol; yf(i): i. noktanın kotu (verilirse araziden okunmaz)"""
    s = 0; N = [np.array([-(b - a)[1], (b - a)[0]]) / np.hypot(*(b - a)) for a, b in zip(P, P[1:])]; N = [N[0]] + [(a + b) / 2 for a, b in zip(N, N[1:])] + [N[-1]]; kot = {}
    def zq(p):   # çukurda arazi ağı yolun üstüne çıkmasın; her köşe dört dilimde ortak, bir kez hesaplanır
        q = (round(p[0], 4), round(p[1], 4))
        if q not in kot: kot[q] = max(z1(*p), (z1(p[0] - .8, p[1]) + z1(p[0] + .8, p[1])) / 2, (z1(p[0], p[1] - .8) + z1(p[0], p[1] + .8)) / 2)
        return kot[q]
    for i in range(len(P) - 1):
        l = float(np.hypot(*(P[i + 1] - P[i]))); y = lambda p, k: (yf(k) if yf else zq(p)) + dy
        for j in range(J): u0, u1 = -w / 2 + w * j / J, -w / 2 + w * (j + 1) / J; q = [(P[i] + N[i] * u0, i), (P[i + 1] + N[i + 1] * u0, i + 1), (P[i + 1] + N[i + 1] * u1, i + 1), (P[i] + N[i] * u1, i)]; B.face(mat, [(p[0], y(p, k), p[1]) for p, k in q], [(s, u0), (s + l, u0), (s + l, u1), (s, u1)], toward=V(q[0][0][0], 9999, q[0][0][1]), smooth=True)
        s += l
def icpen(B, o, d=.3, sove='ahsap', parmak=False, bol=True, isik='isik-gun'):
    """İçeriden görünen pencere (duvar düzleminde z=0): söve, derinlik, ışıklı cam; parmak: demir parmaklık"""
    x0, x1, y0, y1 = o['x0'], o['x1'], o['y0'], o['y1']; sove and soveler(B, sove, o, .1, .04); soge(B, sove or 'siva', o, d); K = kenar(o)
    B.face(isik, [(x0, y0, -d + .04)] + [(x, ust(o, x), -d + .04) for x in K] + [(x1, y0, -d + .04)], toward=V((x0 + x1) / 2, y0, 99)); w, h = x1 - x0, y1 - y0
    if parmak: [B.box('demir', (x0 + w * (i + 1) / (int(w / .13) + 1), y0 + h / 2, -d * .45), (.022, h, .022)) for i in range(int(w / .13))]; [B.box('demir', ((x0 + x1) / 2, y0 + h * q, -d * .45), (w, .03, .03)) for q in (.25, .75)]
    elif bol: B.box(sove or 'ahsap', ((x0 + x1) / 2, y0 + h / 2, -d + .08), (.05, h, .04)); B.box(sove or 'ahsap', ((x0 + x1) / 2, y0 + h * .62, -d + .08), (w, .05, .04))
def koridorlu(B, x0, x1, z0, z1, y, h, kuzey=(), guney=(), duv='siva', zem='seramik', tav='siva', sup=None, t=.35, uc={}, kor_zem=None, kanat='demir', pd=.35, ekg=(), ekk=(), dt=.8):
    """x boyunca koridor (z0..z1) ve iki yanında odalar. Oda: dict(x0, x1, d derinlik, kapi=(X, w, h), pen=[(X, w, y0, h)], parmak, zem, duv, acik (kapı kanadı), dis: dışarı açılan kapılar [(X, w, h)] (dt kalınlığında)). ekg/ekk: koridorun güney/kuzey duvarında ek açıklıklar [(X, w, h)]"""
    kn = [dict(x0=o['kapi'][0] - x0 - o['kapi'][1] / 2, x1=o['kapi'][0] - x0 + o['kapi'][1] / 2, y0=y, y1=y + o['kapi'][2], b=o.get('b', 'duz')) for o in kuzey]; kg = [dict(x0=x1 - o['kapi'][0] - o['kapi'][1] / 2, x1=x1 - o['kapi'][0] + o['kapi'][1] / 2, y0=y, y1=y + o['kapi'][2], b=o.get('b', 'duz')) for o in guney]
    oda(B, x0, x1, z0, z1, y, y + h, duv, kor_zem or zem, tav, {'n': kn + [dict(x0=X - x0 - w / 2, x1=X - x0 + w / 2, y0=y, y1=y + q) for X, w, q in ekk], 's': kg + [dict(x0=x1 - X - w / 2, x1=x1 - X + w / 2, y0=y, y1=y + q) for X, w, q in ekg], **uc}, sup)
    for yon, L_ in (('n', kuzey), ('s', guney)):
        for o in L_:
            c, w, kh = o['kapi']; a, b = o['x0'], o['x1']; q0, q1 = (z0 - t - o['d'], z0 - t) if yon == 'n' else (z1 + t, z1 + t + o['d']); f = (lambda X: X - a) if yon == 'n' else (lambda X: b - X); g = (lambda X: b - X) if yon == 'n' else (lambda X: X - a); bb = o.get('b', 'duz')
            P = [dict(x0=f(X) - pw / 2, x1=f(X) + pw / 2, y0=y + py, y1=y + py + ph, b=o.get('pb', 'duz')) for X, pw, py, ph in o.get('pen', ())]; k = dict(x0=g(c) - w / 2, x1=g(c) + w / 2, y0=y, y1=y + kh, b=bb); dv = o.get('duv', duv); oda(B, a, b, q0, q1, y, y + h, dv, o.get('zem', zem), o.get('tav', tav), {yon: P + (DK := [dict(x0=f(X) - pw / 2, x1=f(X) + pw / 2, y0=y, y1=y + ph) for X, pw, ph in o.get('dis', ())]), 'sn'[yon == 's']: [k]}, o.get('sup', sup))
            M, L = cerceve((a, q0), (b, q0)) if yon == 'n' else cerceve((b, q1), (a, q1)); B.push(M); [icpen(B, p, pd, o.get('sove', 'ahsap'), o.get('parmak', False)) for p in P]; [(soge(B, dv, p, dt, esik=False), B.face(o.get('zem', zem), [(p['x0'], y + .004, 0), (p['x1'], y + .004, 0), (p['x1'], y + .004, -dt), (p['x0'], y + .004, -dt)], toward=V(0, 999, 0))) for p in DK]; B.pop()
            M, L = cerceve((x0, z0), (x1, z0)) if yon == 'n' else cerceve((x1, z1), (x0, z1)); B.push(M); m = (kn if yon == 'n' else kg)[L_.index(o)]; soveler(B, o.get('ksove', 'ahsap'), m, .1, .04, alt=False); soge(B, dv, m, t, esik=False); B.face(o.get('zem', zem), [(m['x0'], y + .004, 0), (m['x1'], y + .004, 0), (m['x1'], y + .004, -t), (m['x0'], y + .004, -t)], toward=V(0, 999, 0))
            if o.get('acik'): B.push(tr(m['x0'], y, -t) @ ry(o['acik'])); B.box(kanat, (w / 2, kh / 2, 0), (w - .02, kh - .02, .06)); kanat == 'demir' and ([B.box('demir', (w / 2, kh * q, .04), (w * .92, .07, .03)) for q in (.2, .5, .8)], B.box('koyu', (w / 2, kh * .72, .035), (.26, .2, .01)), B.box('demir', (w * .88, kh * .48, .07), (.16, .05, .05))); B.pop()
            B.pop()
def taskopru(B, mat, L, w, yol, gozler, dip, dos='arnavut', kork=.7, selyaran=1.6, sy=1.5, ustgoz=(), halka='kesme'):
    """Taş kemer köprü: yerel x 0..L, eksen z=0. yol(x): yol kotu; gozler: [(x0, x1, üzengi, b)] b: kemer|sivri; dip: ayakların indiği kot"""
    O = [dict(x0=a, x1=b, y0=dip, y1=y, b=k, k=max(12, int((b - a) * 1.6))) for a, b, y, k in gozler] + [dict(x0=a, x1=b, y0=y, y1=y1_, b=k, k=12) for a, b, y, y1_, k in ustgoz]; f = lambda x: yol(min(L, max(0, x))) + kork; n = max(8, int(L / 1.2)); X = np.linspace(0, L, n + 1)
    duvar(B, mat, L, dip, f, O, z=w / 2, adim=1.2); B.push(tr(L, 0, 0) @ ry(pi)); duvar(B, mat, L, dip, lambda x: f(L - x), [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O], z=w / 2, adim=1.2); B.pop()
    for o in O: soge(B, mat, o, w, w / 2, esik=False)
    for s in (-1, 1): B.push(np.eye(4) if s > 0 else tr(L, 0, 0) @ ry(pi)); [soveler(B, halka, dict(q, y0=q['y1']), min(.6, .25 + .03 * (q['x1'] - q['x0'])), .07, w / 2, alt=False) for q in (O if s > 0 else [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O])]; B.pop()
    s = 0
    for a, b in zip(X, X[1:]):
        ya, yb = yol(a), yol(b); h = w / 2 - .32; l = math.hypot(b - a, yb - ya); B.face(dos, [(a, ya, -h), (b, yb, -h), (b, yb, h), (a, ya, h)], [(s, -h), (s + l, -h), (s + l, h), (s, h)], toward=V(a, 9999, 0)); s += l
        for q in (-1, 1): B.face(mat, [(a, ya, q * h), (b, yb, q * h), (b, yb + kork, q * h), (a, ya + kork, q * h)], [(a, ya), (b, yb), (b, yb + kork), (a, ya + kork)], toward=V(a, ya, 0)); B.face('kesme', [(a, ya + kork, q * h), (b, yb + kork, q * h), (b, yb + kork, q * w / 2), (a, ya + kork, q * w / 2)], toward=V(a, 9999, 0))
    if selyaran:
        for (a, b, y, _), (c, d, y2, _) in zip(gozler, gozler[1:]):
            m, t = (b + c) / 2, max(.6, (c - b) / 2); h = min(y, y2) + sy
            for q in (-1, 1): z = q * w / 2; P = (m, z + q * selyaran); [B.face(mat, [(m + e * t, dip, z), (P[0], dip, P[1]), (P[0], h, P[1]), (m + e * t, h, z)], toward=V(m + e * 99, 0, z + q * 60)) for e in (-1, 1)]; [B.face('kesme', [(m + e * t, h, z), (P[0], h, P[1]), (m, h + 1.3, z)], toward=V(m + e * 9, 99, z + q * 9)) for e in (-1, 1)]
def haclikilise(B, a=2.6, t=.6, b=1.3, yk=3.9, y1=5.3, kas=2.6, duv='fresk-aziz', ton='fresk-tonoz', kub='fresk-kubbe', etek='siva', sut='mermer', zem='mermer-doseme', kapilar='wns', pen=1, apsis_=True, ka=1.5, kh=2.3, seg=36, r=.27):
    """Dört sütunlu kapalı haç planlı kilisenin içi. Merkez (0,0), apsisler z=-E'de, batı kapısı z=+E'de. İç yarı kenar E = a+t+2b döner.
    yk: köşe gözlerin üzengisi (sütun başlığı üstü), y1: haç kollarının üzengisi, kas: kubbe kasnağı yüksekliği"""
    c, E = a + t + b, a + t + 2 * b; yatay(B, zem, [(-E, -E), (E, -E), (E, E), (-E, E)], 0); pandantif(B, duv, 0, 0, y1, a); yb = y1 + a
    B.lathe(duv, [(a, yb), (a, yb + kas)], (0, 0, 0), seg, inward=True); kubbe(B, None, 0, 0, yb + kas, a, ic=kub, seg=seg)
    for i in range(12):   # kasnak pencereleri
        q = (i + .5) / 12 * 2 * pi; B.push(ry(q) @ tr(0, 0, -a)); o = dict(x0=-.27, x1=.27, y0=yb + kas * .2, y1=yb + kas * .68, b='kemer'); B.face('isik-beyaz', [(x, y, .05) for x, y in [(o['x0'], o['y0'])] + [(x, ust(o, x)) for x in kenar(o)] + [(o['x1'], o['y0'])]], toward=V(0, yb, 99)); B.box('eski-ahsap', (0, yb + kas * .45, .06), (.03, kas * .6, .03)); [B.box('eski-ahsap', (0, yb + kas * h, .06), (.54, .03, .03)) for h in (.3, .45, .6)]; B.pop()
    for sx in (-1, 1):
        for sz in (-1, 1):
            m = a + t / 2; B.lathe(sut, [(r * 1.5, 0), (r * 1.5, .12), (r * 1.15, .2), (r * 1.05, .3), (r, .4), (r * .93, yk - .75), (r * 1.05, yk - .72), (r * 1.02, yk - .66), (t * .62, yk - .3), (t * .68, yk - .28), (t * .68, yk - .16)], (sx * m, 0, sz * m), 20); B.box(sut, (sx * m, yk - .08, sz * m), (t * 1.12, .17, t * 1.12)); B.box(duv, (sx * m, (yk + y1) / 2, sz * m), (t, y1 - yk, t), skip='tb')
            goz(B, sx * c, sz * c, b, yk, ic=duv, kub=ton, yan={('w' if sx > 0 else 'e'): 'acik', ('n' if sz > 0 else 's'): 'acik'}, d=t, dis=None, kasnak=0, y0=yk, seg=20, pan=ton, kalip=duv, alem=False)
    AC = {'s': 'w' in kapilar, 'w': 'n' in kapilar, 'e': 's' in kapilar, 'n': False}
    for k, yon in enumerate('senw'):   # her kol: beşik tonoz, yan kemer aynaları, dış duvar
        B.push(ry(k * pi / 2)); tonoz(B, ton, -a, a, a, E, y1)
        for s in (-1, 1): p, q = ((-a, E), (-a, a + t)) if s < 0 else ((a, a + t), (a, E)); B.push(cerceve(p, q)[0]); duvar(B, duv, 2 * b, yk, y1, [dict(x0=0, x1=2 * b, y0=yk, y1=yk, b='kemer')], adim=9); B.pop()
        B.push(cerceve((E, E), (-E, E))[0]); O = []; ap = yon == 'n' and apsis_
        if AC[yon]: O.append(dict(x0=E - ka / 2, x1=E + ka / 2, y0=0, y1=kh))
        if ap: O += [dict(x0=E - a * .74, x1=E + a * .74, y0=0, y1=yk + .7, b='kemer')] + [dict(x0=q - b * .72, x1=q + b * .72, y0=0, y1=yk - 1.3, b='kemer') for q in (b, 2 * E - b)]
        P1 = [dict(x0=q - .33, x1=q + .33, y0=yk - 1.6, y1=yk - .5, b='kemer') for q in (b, 2 * E - b)] if pen and not ap else []; h = 1.9; ust_f = lambda x: yk if abs(x - E) > a + .01 else y1 + math.sqrt(max(0, a * a - (x - E) ** 2))
        for x0, x1 in ((0, E - a), (E - a, E + a), (E + a, 2 * E)):
            orta = x0 > 0 and x1 < 2 * E; Q = [o for o in O + P1 if x0 - .01 <= (o['x0'] + o['x1']) / 2 <= x1 + .01]; W3 = [dict(x0=E + q - .32, x1=E + q + .32, y0=y1 + .1, y1=y1 + 1.2, b='kemer') for q in (-.85, 0, .85)] if orta and not ap and pen else []; Q += W3
            duvar(B, etek, x1 - x0, 0, h, Q, x0=x0, adim=1.2); duvar(B, duv, x1 - x0, h, (lambda x: y1 + math.sqrt(max(0, a * a - (x - E) ** 2))) if orta else yk, Q, x0=x0, adim=a / 7 if orta else 9)
            [aydinlik(B, o, d=.3, kasa='eski-ahsap') for o in P1 + W3 if o in Q]
        if AC[yon]: soge(B, 'kesme', O[0], .9); B.face('kesme', [(O[0]['x0'], .002, 0), (O[0]['x1'], .002, 0), (O[0]['x1'], .002, -.9), (O[0]['x0'], .002, -.9)], toward=V(E, 99, 0))
        if ap: apsis(B, duv, E, a * .74, yk + .7, ton=ton, y0=0, seg=18); [apsis(B, duv, q, b * .72, yk - 1.3, ton=ton) for q in (b, 2 * E - b)]; yatay(B, zem, [(E - a * .74 * cos(q), -a * .74 * math.sin(q)) for q in np.linspace(0, pi, 14)], .004); [yatay(B, zem, [(m - b * .72 * cos(q), -b * .72 * math.sin(q)) for q in np.linspace(0, pi, 10)], .004) for m in (b, 2 * E - b)]
        B.pop(); B.pop()
    return E
def zarf(B, x0, x1, z0, z1, h, kapi=1.1, ky=1.4, mat='tuf-oda'):
    """Kaya oyma odanın arkasındaki kaya: kemer ve tonoz birleşimlerindeki kıl aralıklardan gökyüzü görünmez. Kapı z1 yüzünde, x=0'da"""
    oda(B, x0, x1, z0, z1, -.3, h, mat, None, mat, {'s': [dict(x0=x1 - kapi / 2 - .12, x1=x1 + kapi / 2 + .12, y0=-.3, y1=ky + .12, b='kemer')]})
def kilise4(B, duv='fresk-aziz', ton='fresk-tonoz', kub='fresk-kubbe', zem='tuf-oda', kapi=1.1, ky=1.4, a=1.25, t=.5, b=1.0, isik=True):
    """Dört destekli kapalı haç planlı kaya kilisesi. İç kare yarı kenarı E = a + t + 2b (z=+E kapı duvarı); E döner"""
    c, E, y1, y2 = a + t + b, a + t + 2 * b, 3.1, 2.1; yatay(B, zem, [(-E, -E), (E, -E), (E, E), (-E, E)], 0); goz(B, 0, 0, a, y1, ic=duv, kub=kub, yan={k: 'acik' for k in 'nswe'}, d=t, dis=None, kasnak=0, seg=36, pan=ton, kalip=duv, alem=False)
    for sx in (-1, 1):
        for sz in (-1, 1): Y_ = {('w' if sx > 0 else 'e'): 'acik', ('n' if sz > 0 else 's'): 'acik'}; Y_.update({'n': [dict(x0=b - .55, x1=b + .55, y0=0, y1=1.35, b='kemer')]} if sz < 0 else {}); goz(B, sx * c, sz * c, b, y2, ic=duv, kub=ton, yan=Y_, d=t, dis=None, kasnak=0, seg=24, pan=ton, kalip=duv, alem=False); sz < 0 and apsis(B, duv, sx * c, .55, 1.35, z=-E, ton=ton, zem=zem)
    for k in range(4):
        B.push(ry(k * pi / 2)); tonoz(B, ton, -a, a, a + t, E, y1); [(B.push(cerceve(p, q)[0]), duvar(B, duv, 2 * b, 0, y1, [dict(x0=0, x1=2 * b, y0=0, y1=y2, b='kemer')]), B.pop()) for p, q in (((-a, E), (-a, a + t)), ((a, a + t), (a, E)))]
        O = [dict(x0=a - kapi / 2, x1=a + kapi / 2, y0=0, y1=ky, b='kemer')] if k == 0 else [dict(x0=a - .95, x1=a + .95, y0=0, y1=1.95, b='kemer')] if k == 2 else []; B.push(cerceve((a, E), (-a, E))[0]); duvar(B, duv, 2 * a, 0, lambda x: y1 + math.sqrt(max(0, a * a - (x - a) ** 2)), O, adim=.2); k == 2 and apsis(B, duv, a, .95, 1.95, ton=ton, zem=zem); B.pop(); B.pop()
    [B.box(zem, (s * .78, .45, -E + .05), (.75, .9, .14)) for s in (-1, 1)]; B.box(zem, (0, .45, -E - .55), (.7, .9, .5)); [B.box(zem, (s * (E - .16), .21, .9), (.32, .42, 2 * E - 1.9)) for s in (-1, 1)]
    if isik: [B.box('isik-sari', (sx * (E - .07), .07, sz * (E - .07)), (.12, .12, .12)) for sx in (-1, 1) for sz in (-1, 1)]
    zarf(B, -E - .5, E + .5, -E - 1.6, E + .12, y1 + 2 * a + .6, kapi, ky); return E
def kilise1(B, W=3.4, L=7, y=2.3, duv='fresk-aziz', ton='fresk-tonoz', zem='tuf-oda', kapi=1.1, ky=1.4, nis=3):
    """Tek nefli, beşik tonozlu kaya kilisesi: z=0 kapı duvarı, apsis z=-L"""
    a = W / 2; f = lambda x: y + math.sqrt(max(0, a * a - (x - a) ** 2)); yatay(B, zem, [(-a, 0), (a, 0), (a, -L), (-a, -L)], 0); tonoz(B, ton, -a, a, -L, 0, y); r = min(a - .35, 1.15)
    N_ = [dict(x0=(i + .5) * L / nis - .55, x1=(i + .5) * L / nis + .55, y0=.45, y1=1.45, b='kemer') for i in range(nis)]
    for p, q, w, O, g in (((a, 0), (-a, 0), W, [dict(x0=a - kapi / 2, x1=a + kapi / 2, y0=0, y1=ky, b='kemer')], f), ((-a, -L), (a, -L), W, [dict(x0=a - r, x1=a + r, y0=0, y1=1.7, b='kemer')], f), ((-a, 0), (-a, -L), L, N_, y), ((a, -L), (a, 0), L, N_, y)):
        B.push(cerceve(p, q)[0]); duvar(B, duv, w, 0, g, O, adim=.25); O is N_ and [(soge(B, duv, o, .35), B.face(duv, [(o['x0'], o['y0'] - .01, -.35)] + [(x, ust(o, x), -.35) for x in kenar(o)] + [(o['x1'], o['y0'] - .01, -.35)], toward=V(0, 0, 99))) for o in O]; B.pop()
    B.push(tr(0, 0, -L)); apsis(B, duv, 0, r, 1.7, ton=ton); B.face(zem, [(-r * cos(q), 0, -r * sin(q)) for q in np.linspace(0, pi, 15)], toward=V(0, 99, 0)); B.box(zem, (0, .45, -r * .45), (.8, .9, .55)); B.pop(); [B.box('isik-sari', (s * (a - .07), .07, z), (.12, .12, .12)) for s in (-1, 1) for z in (-.3, -L + .3)]; zarf(B, -a - .5, a + .5, -L - 1.7, .12, y + a + .5, kapi, ky)
def yemekhane(B, W=4.4, L=9, h=2.8, mat='tuf-oda'):
    """Kayadan yontulmuş masa ve sıralar"""
    oda(B, -W / 2, W / 2, -L, 0, 0, h, mat, mat, mat, {'s': [dict(x0=W / 2 - .55, x1=W / 2 + .55, y0=0, y1=1.4, b='kemer')], 'n': [dict(x0=W / 2 - .7, x1=W / 2 + .7, y0=0, y1=1.5, b='kemer')], 'w': [dict(x0=1 + 1.5 * i, x1=1.9 + 1.5 * i, y0=1.1, y1=1.5, b='kemer') for i in range(5)]}); apsis(B, mat, 0, .7, 1.5, z=-L, zem=mat)
    B.push(cerceve((-W / 2, 0), (-W / 2, -L))[0]); [(soge(B, mat, o, .3), B.box('koyu', ((o['x0'] + o['x1']) / 2, 1.5, -.32), (.9, 1.0, .02))) for o in [dict(x0=1 + 1.5 * i, x1=1.9 + 1.5 * i, y0=1.1, y1=1.5, b='kemer') for i in range(5)]]; B.pop()
    B.box(mat, (.35, .36, -L / 2 - .3), (.8, .72, L - 2.6)); [B.box(mat, (.35 + s * .82, .2, -L / 2 - .3), (.38, .4, L - 2.6)) for s in (-1, 1)]; [B.lathe('seramik', [(.1, 0), (.17, .07), (.15, .07), (.08, .02), (0, .02)], (.35 + (i % 2 - .5) * .4, .72, -2 - i * .8), 12) for i in range(int((L - 3.4) / .8))]; [B.box('isik-sari', (s * (W / 2 - .07), .07, z), (.12, .12, .12)) for s in (-1, 1) for z in (-.3, -L + .3)]
def peribaca(B, mat, x, z, y, h, r, sapka=True, tohum=0, seg=14):
    """Peribacası: konik gövde, koyu bazalt şapka"""
    R = random.Random(tohum); f = R.random() * 6; n = 9; P = lambda i, j: (lambda a, t: (lambda q: (x + q * cos(a), y - 2 + (h + 2) * t, z + q * sin(a)))(r * (1 - .62 * t ** .8) * (1 + .12 * sin(3 * a + f + 3 * t) + .07 * sin(7 * a - f + 9 * t))))(i / seg * 2 * pi, j / n)
    for i in range(seg):
        for j in range(n): B.face(mat, [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], out=V(x, P(i, j)[1], z), smooth=True)
    if sapka: B.lathe('bazalt', [(r * .3, 0), (r * .62, r * .12), (r * .55, r * .5), (r * .25, r * .95), (0, r * 1.1)], (x, y + h - .05, z), 11, (R.uniform(-.1, .1), f, R.uniform(-.1, .1)))
    else: B.lathe(mat, [(r * .42, 0), (r * .2, r * .3), (0, r * .4)], (x, y + h - .05, z), seg)
def yar(B, mat, pts, y0, h, tohum=0, amp=1.4, egim=.12, delik=(), ad=1.3, tepe=10, tabaka=.45, sutun=.5, ak=3.0, dip=1.5):
    """Uçurum yüzü: pts boyunca, dışı cerceve kuralıyla (-dz, dx) yönünde. h: sayı ya da s → yükseklik. delik: [(M, W, H)] düz bırakılan ve W × H'si boş olan yerler (M: yercer, +z dışarı)"""
    Q = np.array(pts, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; al_ = lambda s: np.array([np.interp(s, L, Q[:, 0]), np.interp(s, L, Q[:, 1])]); S_ = list(np.arange(0, L[-1], ad)) + [L[-1]]; D_ = []
    for M, W, H in delik:
        o = np.array([M[0, 3], M[2, 3]]); ss = np.linspace(0, L[-1], 4000); s0 = float(ss[np.argmin([np.hypot(*(al_(s) - o)) for s in ss])]); D_.append((s0, o, np.array([M[0, 0], M[2, 0]]), M[1, 3], W, H)); S_ = [s for s in S_ if min(abs(s - s0 - W / 2), abs(s - s0 + W / 2)) > ad * .35] + [s0 - W / 2, s0 + W / 2]
    S_ = np.array(sorted(S_)); hf = h if callable(h) else (lambda s: h); HM = max(float(hf(s)) for s in S_); Y_ = [-dip] + list(np.arange(0, HM, ad * 1.05)) + [HM]
    for s0, o, x, y, W, H in D_: Y_ = [q for q in Y_ if min(abs(q + y0 - y), abs(q + y0 - y - H)) > ad * .35] + [y - y0, y + H - y0]
    Y_ = np.array(sorted(Y_)); G = np.empty((len(S_), len(Y_), 3)); bos = np.zeros((len(S_), len(Y_)), bool)
    for i, s in enumerate(S_):
        p, q = al_(max(0, s - 1)), al_(min(L[-1], s + 1)); d = (q - p) / max(1e-6, np.hypot(*(q - p))); N = np.array([-d[1], d[0]]); c = al_(s); hh = float(hf(s)); y = Y_ * hh / HM if not D_ else np.minimum(Y_, hh)
        n = amp * fgur(c[0] * .09, y * .11, c[1] * .09, tohum) * 1.6 + amp * .45 * fgur(c[0] * .4, y * .35, c[1] * .4, tohum + 3) + tabaka * amp * np.sign(gur(y * .42, s * .02, 0, tohum + 5)) * np.abs(gur(y * .42, s * .02, 0, tohum + 5)) ** .4 + sutun * amp * (np.abs(gur(s * .55, y * .03, 0, tohum + 7)) * 2 - .6); o_ = n - egim * np.maximum(0, y)
        g = np.zeros(len(Y_))
        for s0, o, x, yb, W, H in D_:
            ds, dy = max(0, abs(s - s0) - W / 2), np.maximum(0, np.maximum(yb - y0 - y, y - (yb - y0 + H))); k = 1 - yumusak(np.hypot(ds, dy) / ak); g = np.maximum(g, k); kc = 1 - yumusak(ds / (ak * 1.6)); c = c * (1 - kc) + (o + x * (s - s0)) * kc
        G[i, :, 0], G[i, :, 1], G[i, :, 2] = c[0] + N[0] * o_ * (1 - g), y0 + y, c[1] + N[1] * o_ * (1 - g)
        for s0, o, x, yb, W, H in D_: kk = np.isclose(g, 1) & (abs(s - s0) <= W / 2 + .01); G[i, kk, 0], G[i, kk, 2] = (o + x * (s - s0))[0], (o + x * (s - s0))[1]
    for i in range(len(S_) - 1):
        sm = (S_[i] + S_[i + 1]) / 2; c = al_(sm); d = al_(min(L[-1], sm + .5)) - al_(max(0, sm - .5)); T_ = V(c[0] - d[1] * 999, 0, c[1] + d[0] * 999)
        for j in range(len(Y_) - 1):
            ym = (Y_[j] + Y_[j + 1]) / 2 + y0
            if any(abs(sm - s0) < W / 2 and yb < ym < yb + H for s0, o, x, yb, W, H in D_) or G[i, j + 1, 1] - G[i, j, 1] < .01 and G[i + 1, j + 1, 1] - G[i + 1, j, 1] < .01: continue
            B.face(mat, [G[i, j], G[i + 1, j], G[i + 1, j + 1], G[i, j + 1]], [(S_[i], Y_[j]), (S_[i + 1], Y_[j]), (S_[i + 1], Y_[j + 1]), (S_[i], Y_[j + 1])], toward=T_ + V(0, ym, 0), smooth=True)
        if tepe:
            n = V(-d[1], 0, d[0]); n /= max(1e-6, np.linalg.norm(n)); A_, C_ = G[i, -1], G[i + 1, -1]
            for k in range(3): u, v = tepe * k / 3, tepe * (k + 1) / 3; f = lambda P_, w, s: P_ - n * w + V(0, (.5 * w ** .5 + 1.2 * float(fgur(s * .2, w * .3, 0, tohum))) * (w > 0), 0); B.face(mat, [f(A_, u, S_[i]), f(C_, u, S_[i + 1]), f(C_, v, S_[i + 1]), f(A_, v, S_[i])], [(S_[i], u), (S_[i + 1], u), (S_[i + 1], v), (S_[i], v)], toward=V(A_[0], 9999, A_[2]), smooth=True)
def kilisehac(B, a=1.5, t=.4, kol=(2.6, 1.7, 2.2, 1.7), y1=2.6, duv='fresk-aziz', ton='fresk-tonoz', kub='fresk-kubbe', zem='tuf-oda', kapi=1.1, ky=1.4, r=1.0):
    """Serbest haç planlı kaya kilisesi: ortada kubbe, dört beşik tonozlu kol. kol: güney (kapı, +z), batı/doğu, kuzey (apsis), öteki; döner: +z kolunun ucu"""
    goz(B, 0, 0, a, y1, ic=duv, kub=kub, yan={k: 'acik' for k in 'nswe'}, d=t, dis=None, kasnak=.5, seg=36, pan=ton, kalip=duv, alem=False); yatay(B, zem, [(-a - t, -a - t), (a + t, -a - t), (a + t, a + t), (-a - t, a + t)], 0)
    for k in range(4):
        E = a + t + kol[k]; B.push(ry(k * pi / 2)); tonoz(B, ton, -a, a, a + t, E, y1); yatay(B, zem, [(-a, a + t), (a, a + t), (a, E), (-a, E)], .004); [(B.push(cerceve(p, q)[0]), duvar(B, duv, kol[k], 0, y1, []), B.pop()) for p, q in (((-a, E), (-a, a + t)), ((a, a + t), (a, E)))]
        O = [dict(x0=a - kapi / 2, x1=a + kapi / 2, y0=0, y1=ky, b='kemer')] if k == 0 else [dict(x0=a - r, x1=a + r, y0=0, y1=1.75, b='kemer')] if k == 2 else []; B.push(cerceve((a, E), (-a, E))[0]); duvar(B, duv, 2 * a, 0, lambda x: y1 + math.sqrt(max(0, a * a - (x - a) ** 2)), O, adim=.2); k == 2 and apsis(B, duv, a, r, 1.75, ton=ton); B.pop()
        if k == 2: B.box(zem, (0, .45, E + r * .45), (.75, .9, .5))
        if k % 2: B.box(zem, (0, .21, E - .18), (2 * a - .1, .42, .36))
        B.pop()
    return a + t + kol[0]
def serit(B, mat, f, t0, t1, n, w, y, uv=True):
    """Yol ya da su şeridi: f(t) → (x, z) eksen, w genişlik (sayı ya da t → sayı), y (sayı ya da (x, z) → sayı)"""
    T_ = np.linspace(t0, t1, n + 1); P = [np.array(f(q), float) for q in T_]; wf = w if callable(w) else (lambda q: w); yf = y if callable(y) else (lambda x, z: y); E = []; s = 0
    for i, p in enumerate(P): d = P[min(n, i + 1)] - P[max(0, i - 1)]; d /= np.hypot(*d); q = np.array([-d[1], d[0]]) * wf(T_[i]) / 2; s += np.hypot(*(p - P[i - 1])) if i else 0; a, b = p - q, p + q; E.append(((a[0], yf(*a), a[1]), (b[0], yf(*b), b[1]), s, wf(T_[i])))
    for (a, b, s, u), (c, d, v, q) in zip(E, E[1:]): B.face(mat, [a, b, d, c], [(0, s), (u, s), (q, v), (0, v)], toward=V(a[0], 9999, a[2]), smooth=True)
def ahsapkopru(B, a, b, y, w=1.6, bel=.35):
    """Ahşap yaya köprüsü: a → b, hafif kemerli tabla ve korkuluk"""
    M, L = cerceve(a, b); B.push(tr(0, y, 0) @ M); n = max(6, int(L / .32)); Y_ = lambda x: bel * sin(pi * min(1, max(0, x / L))) if bel else 0
    for i in range(n): x = (i + .5) * L / n; B.box('eski-ahsap', (x, Y_(x), 0), (L / n - .025, .07, w), (0, 0, math.atan((Y_(x + .1) - Y_(x - .1)) / .2)))
    for s in (-1, 1): z = s * (w / 2 - .06); K = [(x, Y_(x) - .18, z) for x in np.linspace(0, L, 9)]; B.tube('ahsap', K, .11, 6); B.tube('ahsap', [(x, q + 1.13, z) for x, q, _ in K], .05, 6); B.tube('ahsap', [(x, q + .7, z) for x, q, _ in K], .035, 5); [B.box('ahsap', (x, q + .62, z), (.09, 1.05, .09)) for x, q, _ in K]
    B.pop()
def cardak(B, x, z, yaw=0, y=0, w=3.4, d=3.0, dip=1.0):
    """Çay kenarında oturulan ahşap çardak: sedir, minder, tepsi, hasır çatı"""
    B.push(yercer(x, z, yaw, y)); B.box('eski-ahsap', (0, .06, 0), (w, .12, d)); [B.box('ahsap', (sx * (w / 2 - .1), 1.1 - dip / 2, sz * (d / 2 - .1)), (.13, 2.3 + dip, .13)) for sx in (-1, 1) for sz in (-1, 1)]; B.box('kilim', (0, .13, 0), (w - 1.4, .02, d - .9))
    for s in (-1, 1): B.box('ahsap', (s * (w / 2 - .45), .3, 0), (.66, .35, d - .3)); B.box('kilim', (s * (w / 2 - .45), .52, 0), (.64, .12, d - .34)); B.box('kilim', (s * (w / 2 - .17), .78, 0), (.12, .42, d - .4))
    B.box('ahsap', (0, .3, -.1), (.7, .05, .7)); B.box('ahsap', (0, .2, -.1), (.42, .16, .42)); B.lathe('bakir', [(0, .34), (.3, .34), (.32, .37)], (0, 0, -.1), 18); [B.lathe('cam', [(.02, .35), (.03, .36), (.022, .4), (.03, .44)], (q, 0, -.1 + p), 8) for q, p in ((.12, .1), (-.14, .05), (.02, -.15))]; kup(B, .02, -.05, .36, .2, .09, 'bakir'); tk = 2.25; [B.box('eski-ahsap', (sx * (w * .27), tk + .28, 0), (w * .62, .07, d + .5), (0, 0, -sx * .24)) for sx in (-1, 1)]; B.pop()
def tane(n, tohum=0): r = random.Random(tohum); return [r.random() for _ in range(n)]
# ---- yuvarlak hatlı heykel: konik kapsüllerin yumuşak birleşimi, yüzey ağıyla örülür
def heykel(B, mat, K, res=.05, yum=.06, puruz=0, tohum=0):
    """K: [(p, q, r1, r2)] konik kapsüller (yerel). res: ağ aralığı; yum: birleşme yumuşaklığı; puruz: yüzey gürültüsü (m)"""
    P0, P1 = np.array([k[0] for k in K], float), np.array([k[1] for k in K], float); R0, R1 = np.array([k[2] for k in K], float), np.array([k[3] for k in K], float); m = max(R0.max(), R1.max()) + yum + 2 * res; lo, hi = np.minimum(P0, P1).min(0) - m, np.maximum(P0, P1).max(0) + m; n = np.ceil((hi - lo) / res).astype(int) + 1
    X = np.stack(np.meshgrid(*[lo[i] + res * np.arange(n[i]) for i in range(3)], indexing='ij'), -1); D = np.zeros(X.shape[:3])
    for a, b, r, s in zip(P0, P1, R0, R1): d = b - a; t = np.clip(((X - a) @ d) / max(1e-9, d @ d), 0, 1); D += np.exp(-(np.linalg.norm(X - a - t[..., None] * d, axis=-1) - (r + (s - r) * t)) / (yum * .5))
    F = -yum * .5 * np.log(np.maximum(D, 1e-300))
    if puruz: F = F + puruz * fgur(X[..., 0] * 3, X[..., 1] * 3, X[..., 2] * 3, tohum)
    C = np.stack([F[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k] for i in (0, 1) for j in (0, 1) for k in (0, 1)], -1); ic = C < 0; ak = ic.any(-1) & ~ic.all(-1); kose = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]; top, say = np.zeros(ak.shape + (3,)), np.zeros(ak.shape)
    for u in range(8):
        for v in range(u + 1, 8):
            if sum(abs(p - q) for p, q in zip(kose[u], kose[v])) != 1: continue
            g = ic[..., u] != ic[..., v]; t = np.where(g, C[..., u] / np.where(g, C[..., u] - C[..., v], 1), 0); top += (np.array(kose[u]) + t[..., None] * (np.array(kose[v]) - np.array(kose[u]))) * g[..., None]; say += g
    V_ = lo + res * (np.stack(np.indices(ak.shape), -1) + top / np.maximum(say, 1)[..., None])
    for e in range(3):
        a, b = [q for q in range(3) if q != e]; f0 = F[tuple(slice(0, -1) if q == e else slice(1, -1) for q in range(3))]; f1 = F[tuple(slice(1, None) if q == e else slice(1, -1) for q in range(3))]
        for idx in np.argwhere((f0 < 0) != (f1 < 0)):
            c = np.zeros(3, int); c[e] = idx[0 if e == 0 else e]; c[a], c[b] = idx[a] + 1, idx[b] + 1; Q = []
            for da, db in ((-1, -1), (0, -1), (0, 0), (-1, 0)): q = c.copy(); q[a] += da; q[b] += db; Q.append(tuple(V_[tuple(q)]))
            yon = np.zeros(3); yon[e] = 1 if F[tuple(c)] < 0 else -1; B.face(mat, Q, toward=V(*(np.mean(Q, 0) + yon * 9)), smooth=True)
def dortayak(boy=1.0, bas=(.95, .55), kulak=.16, yele=False, kuyruk=.7, ayak=((.06, 0), (-.08, .1), (.1, -.05), (-.05, .05)), kalin=1.0):
    """At/eşek iskeleti (kapsüller): baş +x yönünde, sırt yüksekliği ~1.4·boy. bas: başın (ileri, yukarı) uzanımı"""
    k = kalin; g = [((-.62, 1.08, 0), (.45, 1.06, 0), .27 * k, .26 * k), ((-.66, 1.12, 0), (-.5, .98, 0), .25 * k, .24 * k), ((.42, 1.0, 0), (.6, 1.06, 0), .24 * k, .2 * k), ((.55, 1.12, 0), (.62 + bas[0] * .42, 1.25 + bas[1] * .8, 0), .19 * k, .115 * k)]; hx, hy = .62 + bas[0] * .42, 1.27 + bas[1] * .8
    g += [((hx, hy, 0), (hx + .2, hy - .08, 0), .12 * k, .1 * k), ((hx + .2, hy - .08, 0), (hx + .42, hy - .24, 0), .095 * k, .07 * k)] + [((hx - .02, hy + .08, s * .06), (hx - .05, hy + .1 + kulak, s * .09), .035, .015) for s in (-1, 1)]; g += [((-.84, 1.18, 0), (-.95, 1.0, 0), .06, .05), ((-.95, 1.0, 0), (-1.0, 1.0 - kuyruk * .75, 0), .06, .035)]
    if yele: g += [((.55 + (hx - .55) * t, 1.32 + (hy - 1.27) * t + .05, 0), (.5 + (hx - .55) * t, 1.27 + (hy - 1.27) * t, 0), .05, .05) for t in np.linspace(0, 1, 7)]
    for (x, s, on), (d1, d2) in zip(((.48, 1, 1), (.48, -1, 1), (-.66, 1, 0), (-.66, -1, 0)), ayak):
        z = s * .15 * k; dz = x + d1 + (.0 if on else -.06); ay = x + d2; g += [((x, .95, z), (x + d1 + (0 if on else .06), .58, z), .15 * k if not on else .12 * k, .07 * k), ((x + d1 + (0 if on else .06), .58, z), (dz, .5, z), .068 * k, .06 * k), ((dz, .5, z), (ay, .1, z), .055 * k, .042 * k), ((ay, .1, z), (ay + .04, .045, z), .055, .062)]
    return [(tuple(boy * np.array(p)), tuple(boy * np.array(q)), boy * a, boy * b) for p, q, a, b in g]
def ayakta(kol=((-.1, -.02, .06), (.02, -.05, .1)), kumas=False, bas=True, bacak=.1):
    """Ayakta insan heykeli (kapsüller): boy 1,8 m, yüzü +z; kol: (sol, sağ) elin dirsekten farkı; kumas: belden aşağı dökümlü örtü"""
    k = [((0, .92, 0), (0, 1.14, .01), .15, .14), ((0, 1.14, .01), (0, 1.36, 0), .15, .17), ((-.14, 1.42, 0), (.14, 1.42, 0), .1, .1), ((0, 1.44, 0), (0, 1.56, .01), .062, .06)] + ([((0, 1.64, .02), (0, 1.71, .0), .095, .105), ((0, 1.6, .07), (0, 1.62, .1), .035, .02)] if bas else [])
    for s, d in zip((-1, 1), kol): e = (s * .27, 1.14, -.02); k += [((s * .19, 1.42, 0), e, .068, .055), (e, (e[0] + d[0], e[1] + d[1] * 1 - .2 * (d[1] <= 0), e[2] + d[2] * 2), .052, .038)]
    k += [((-.09, .92, 0), (-.1, .5, .02), .105, .072), ((-.1, .5, .02), (-.1, .08, -.01), .068, .045), ((-.1, .05, 0), (-.1, .04, .13), .045, .035), ((.09, .92, 0), (.12, .52, bacak), .105, .07), ((.12, .52, bacak), (.13, .08, -.02), .066, .045), ((.13, .05, -.01), (.16, .04, .12), .045, .035)]
    if kumas: k += [((-.2 + .4 * i / 6, 1.0 - .03 * abs(i - 3), .08 - .02 * abs(i - 3)), (-.25 + .5 * i / 6, .12, .06 - .02 * abs(i - 3)), .055, .07) for i in range(7)] + [((-.22 + .44 * i / 5, .98, -.06), (-.24 + .48 * i / 5, .12, -.08), .07, .08) for i in range(6)] + [((-.2, .98, .06), (.2, 1.06, .08), .07, .06), ((.2, 1.06, .06), (-.14, 1.46, .02), .05, .05)]
    return k
# ---- kale parçaları (z1: arazi yüksekliği işlevi)
def surd(B, z1, a, b, t=1.8, h=5, O=(), maz=True, tohum=0, mat='moloz', ustm='moloz', dip=6, yik=.35, yz=None):
    """a→b sur: dış yüz +z; h: iç zeminden yükseklik (sayı ya da (h0, h1)); yik: üst kenarın düzensizliği; maz: mazgal dişleri"""
    M, L = cerceve(a, b); r = random.Random(tohum); ya, yb = (z1(*a), z1(*b)) if yz is None else yz; h0, h1 = h if isinstance(h, tuple) else (h, h); n = max(3, int(L / 2.0)); X = np.linspace(0, L, n + 1); J = [r.uniform(-yik, yik) for _ in X]; yk = lambda x: ya + (yb - ya) * x / L + h0 + (h1 - h0) * x / L + float(np.interp(x, X, J)); dp = lambda x: ya + (yb - ya) * x / L - dip; B.push(M)
    duvar(B, mat, L, dp, yk, O, adim=L / n); B.push(tr(L, 0, -t) @ ry(pi)); duvar(B, mat, L, lambda x: dp(L - x) + dip - 1.6, lambda x: yk(L - x), [dict(o, x0=L - o['x1'], x1=L - o['x0']) for o in O], adim=L / n); B.pop(); [soge(B, mat, o, t, esik=False) for o in O]
    for p, q in zip(X, X[1:]): B.face(ustm, [(p, yk(p), 0), (q, yk(q), 0), (q, yk(q), -t), (p, yk(p), -t)], toward=V(p, 9999, 0))
    [B.face(mat, [(x, dp(x), 0), (x, dp(x), -t), (x, yk(x), -t), (x, yk(x), 0)], toward=V(x + s * 99, 0, 0)) for x, s in ((0, -1), (L, 1))]
    if maz: m = max(2, int(L / 1.9)); [(r.random() < .93) and B.box(mat, ((i + .5) * L / m, yk((i + .5) * L / m) + .38, -.3), (1.0, 1.0, .58)) for i in range(m)]
    B.pop()
def burcd(B, z1, x, z, r, h, tur='yuvarlak', yaw=0, mat='moloz', ustm='moloz', dip=9, maz=True, tohum=0, y=None):
    """Burç: yuvarlak, kare ya da üçgen (ucu +z yerel); üstü çukur döşemeli, mazgallı"""
    y = z1(x, z) if y is None else y; g = 22 if tur == 'yuvarlak' else 0; P = [(r * cos(i / g * 2 * pi), r * math.sin(i / g * 2 * pi)) for i in range(g)] if g else [(-r, -r), (r, -r), (r, r), (-r, r)] if tur == 'kare' else [(-r * 1.1, -r), (r * 1.1, -r), (0, r * 1.5)]
    B.push(yercer(x, z, yaw, y)); n = len(P); k = lambda p, f: (p[0] * f, p[1] * f); u = 0
    for i in range(n):
        p, q = P[i], P[(i + 1) % n]; l = math.hypot(q[0] - p[0], q[1] - p[1]); m = V((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2); kt = max(1, int((h + dip) / 3)); s = max(1, int(l / 2.4)); f = lambda e: 1.1 - .1 * min(1, (e + dip) / dip)
        for j in range(kt):
            e0, e1 = -dip + (h + dip) * j / kt, -dip + (h + dip) * (j + 1) / kt
            for c in range(s): a_, b_ = [tuple(np.array(p) + (np.array(q) - np.array(p)) * w / s) for w in (c, c + 1)]; B.face(mat, [(*k(a_, f(e0))[:1], e0, k(a_, f(e0))[1]), (k(b_, f(e0))[0], e0, k(b_, f(e0))[1]), (k(b_, f(e1))[0], e1, k(b_, f(e1))[1]), (k(a_, f(e1))[0], e1, k(a_, f(e1))[1])], [(u + l * c / s, e0), (u + l * (c + 1) / s, e0), (u + l * (c + 1) / s, e1), (u + l * c / s, e1)], toward=V(m[0] * 9, 0, m[2] * 9), smooth=bool(g))
        i0 = 1 - .55 / r; B.face(ustm, [(*p[:1], h, p[1]), (q[0], h, q[1]), (q[0] * i0, h, q[1] * i0), (p[0] * i0, h, p[1] * i0)], toward=V(0, 999, 0)); B.face(mat, [(p[0] * i0, h - .8, p[1] * i0), (q[0] * i0, h - .8, q[1] * i0), (q[0] * i0, h, q[1] * i0), (p[0] * i0, h, p[1] * i0)], toward=V(0, h, 0))
        if maz and (not g or i % 2 == 0):
            v = max(1, int(l / 1.7)); [B.box(mat, (p[0] * .5 * (1 + i0) + (q[0] - p[0]) * (c + .5) / v * .5 * (1 + i0), h + .4, p[1] * .5 * (1 + i0) + (q[1] - p[1]) * (c + .5) / v * .5 * (1 + i0)), (min(.95, l / v * .6), .95, .5), (0, -math.atan2(q[1] - p[1], q[0] - p[0]), 0)) for c in range(v) if (i * 5 + c + tohum) % 7]
    i0 = 1 - .55 / r; B.face(ustm, [(p[0] * i0, h - .8, p[1] * i0) for p in P], toward=V(0, 999, 0)); B.pop()
def bayrak(B, x, y, z, h=8, w=3.6, yaw=0, direk=True):
    """Türk bayrağı ve direği; ölçüler bayrak kanunundaki oranlara göre (G = eni)"""
    B.push(yercer(x, z, yaw, y)); direk and (B.lathe('celik', [(.09, 0), (.05, h)], (0, 0, 0), 10), B.lathe('altin', [(0, h - .02), (.1, h + .08), (0, h + .2)], (0, 0, 0), 10)); G = w / 1.5; yb = h - .15 - G; n = 12; dz = lambda u: .14 * math.sin(u / w * 7) * (u / w)
    for s in (1, -1):
        for i in range(n): a, b = w * i / n, w * (i + 1) / n; B.face('kirmizi', [(.06 + a, yb, dz(a) + s * .004), (.06 + b, yb, dz(b) + s * .004), (.06 + b, yb + G, dz(b) + s * .004), (.06 + a, yb + G, dz(a) + s * .004)], toward=V(w / 2, yb, s * 99))
        c = G * .5; cy = yb + G / 2; D = lambda q: (q[0], q[1], dz(q[0] - .06) + s * .02); T = np.linspace(.42, 2 * pi - .42, 25); d = [(c + .25 * G * cos(t), cy + .25 * G * math.sin(t)) for t in T]; T2 = np.linspace(.6, 2 * pi - .6, 25); ic = [(c + .0625 * G + .2 * G * cos(t), cy + .2 * G * math.sin(t)) for t in T2]
        for k in range(24): B.face('beyaz', [D(d[k]), D(d[k + 1]), D(ic[k + 1]), D(ic[k])], toward=V(w / 2, yb, s * 99))
        yc = c + .0625 * G + .2 * G * cos(.6) + .125 * G * .55; Y = [(yc + (.125 if j % 2 == 0 else .0478) * G * cos(pi + j * pi / 5), cy + (.125 if j % 2 == 0 else .0478) * G * math.sin(pi + j * pi / 5)) for j in range(10)]; [B.face('beyaz', [D((yc, cy)), D(Y[j]), D(Y[(j + 1) % 10])], toward=V(w / 2, yb, s * 99)) for j in range(10)]
    B.pop()
def temel(B, z1, x, z, yaw, w, d, h=.8, bol=1, mat='moloz', tohum=0, zem='toprak', kal=.55):
    """Kazılmış ev temeli: taş duvar kalıntıları, kapı boşluğu, bölme"""
    r = random.Random(tohum); M = yercer(x, z, yaw); f = lambda a, b: tuple((M @ V(a, 0, b, 1))[[0, 2]]); Z_ = [z1(*f(a, b)) for a in (-w / 2, 0, w / 2) for b in (-d / 2, 0, d / 2)]; y = max(Z_) + .03; dp = max(Z_) - min(Z_) + 1; zem and yatay(B, zem, [f(a, b) for a, b in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))], y)
    g = r.uniform(-w * .25, w * .25); D = [((-w / 2, -d / 2), (w / 2, -d / 2)), ((w / 2, -d / 2), (w / 2, d / 2)), ((w / 2, d / 2), (g + .6, d / 2)), ((g - .6, d / 2), (-w / 2, d / 2)), ((-w / 2, d / 2), (-w / 2, -d / 2))] + [((-w / 2 + w * (i + 1) / (bol + 1), -d / 2 + .3), (-w / 2 + w * (i + 1) / (bol + 1), d / 2 - 1.5)) for i in range(bol)]
    for i, (a, b) in enumerate(D):
        a, b = f(*a), f(*b); L = math.hypot(b[0] - a[0], b[1] - a[1]); M_, _ = cerceve(a, b); n = max(2, int(L / .7)); H = [h * r.uniform(.45, 1.15) for _ in range(n + 1)]; yk = lambda q: y + float(np.interp(q, np.linspace(0, L, n + 1), H)); B.push(M_)
        for s in (1, -1): B.push(tr(0, 0, 0) if s > 0 else tr(L, 0, 0) @ ry(pi)); duvar(B, mat, L, y - dp, yk if s > 0 else (lambda q: yk(L - q)), z=kal / 2, adim=L / n); B.pop()
        for q in range(n): p0, p1 = L * q / n, L * (q + 1) / n; B.face(mat, [(p0, yk(p0), kal / 2), (p1, yk(p1), kal / 2), (p1, yk(p1), -kal / 2), (p0, yk(p0), -kal / 2)], toward=V(p0, 999, 0))
        [B.face(mat, [(q, y - dp, -kal / 2), (q, y - dp, kal / 2), (q, yk(q), kal / 2), (q, yk(q), -kal / 2)], toward=V(q * 99 - 1, y, 0)) for q in (0, L)]; B.pop()
    return y
# ---- kıyı, tiyatro, yer altı
def tekne(B, x, z, yaw, y, L=6, renk='#2f6f8f', dir=False, kab=False):
    """Ahşap balıkçı teknesi: gövde (yerel +x baş), oturaklar; dir: direk ve toplanmış yelken, kab: küçük kabin"""
    B.push(yercer(x, z, yaw, y)); W, n = L * .17, 12; G, K = boya(renk, 'ahsapkutu'), boya('#e9e2d2', 'ahsapkutu'); w = lambda u: W * max(0, 1 - abs(u) ** (2.6 if u > 0 else 5)) ** .8 + .02; s = lambda u: .42 + .32 * max(0, u) ** 2 + .1 * u * u; k = lambda u: -.38 + .5 * max(0, abs(u) - .7) ** 1.5
    U = np.linspace(-1, 1, n + 1); X = lambda u: u * L / 2
    for a, b in zip(U, U[1:]):
        for q in (-1, 1):
            P = lambda u, t: (X(u), k(u) + (s(u) - k(u)) * t, q * w(u) * (.25 + .75 * t ** .6 if t else .06)); [B.face(m, [P(a, t0), P(b, t0), P(b, t1), P(a, t1)], toward=V(X(a), 0, q * 99), smooth=True) for t0, t1, m in ((0, .35, boya('#7c2f2a', 'ahsapkutu')), (.35, .8, G), (.8, 1, K))]
            R = lambda u, t: (X(u) * .97, k(u) + (s(u) - k(u)) * t, q * w(u) * (.18 + .74 * t)); B.face(boya('#a98a5e', 'ahsap'), [R(a, .15), R(b, .15), R(b, 1), R(a, 1)], toward=V(X(a), 1, -q * 9)); B.face(K, [P(a, 1), P(b, 1), R(b, 1), R(a, 1)], toward=V(0, 99, 0))
        B.face(boya('#a98a5e', 'ahsap'), [(X(a) * .97, -.2, -w(a) * .32), (X(b) * .97, -.2, -w(b) * .32), (X(b) * .97, -.2, w(b) * .32), (X(a) * .97, -.2, w(a) * .32)], toward=V(0, 99, 0))
    [B.box('ahsap', (X(u), .16, 0), (.26, .05, w(u) * 1.7)) for u in (-.55, -.05, .42)]
    if dir: B.lathe('ahsap', [(.07, 0), (.04, L * .95)], (L * .12, 0, 0), 8); B.tube('bez', [(L * .12, .95, 0), (-L * .32, 1.05, 0)], .11, 8); B.tube('ahsap', [(L * .12, .8, 0), (-L * .36, .9, 0)], .035, 6); [B.tube('siyah', [(L * .12, L * .9, 0), (X(u), .45, 0)], .008, 4) for u in (.96, -.96)]
    if kab: B.box(K, (-L * .12, .75, 0), (L * .24, 1.15, W * 1.3)); B.box(G, (-L * .12, 1.36, 0), (L * .3, .07, W * 1.6)); [B.box('camkenar', (-L * .12 + L * .121, .95, q * W * .33), (.02, .45, W * .5)) for q in (-1, 1)]; [B.box('camkenar', (-L * .12, .95, q * W * .651), (L * .15, .42, .02)) for q in (-1, 1)]
    B.pop()
def mahzen(B, sx, sz, sy, z1, w=2.2, l=4.2, ic=None, zem='tas', ustm='moloz', su=True, ton='tugla'):
    """Basamakla inilen tonozlu oda (sarnıç, kripta). Merdiven +z yönünden; oda tepesi sy + 2 + w. Araziyi mahzenkes ile kes"""
    x0, x1, a, b = sx - w, sx + w, sz - l, sz + l; ic = ic or boya('#b98f76', 'siva'); o = dict(x0=w - .6, x1=w + .6, y0=sy + 1.0, y1=sy + 2.0)
    for p, q, O in (((x0, a), (x1, a), []), ((x1, b), (x0, b), [o]), ((x0, b), (x0, a), []), ((x1, a), (x1, b), [])): M, L = cerceve(p, q); B.push(M); duvar(B, ic, L, sy, sy + 2.0, O); B.pop()
    tonoz(B, ton, x0, x1, a, b, sy + 2.0, 'kemer', 14); w_ = dict(x0=-w, x1=w, y0=0, y1=sy + 2.0, b='kemer')
    for z_, s in ((a, 0), (b, pi)): B.push(tr(sx, 0, z_) @ ry(s)); duvar(B, ustm, 2 * w, sy + 2.0, lambda x: sy + 2.0 + min(w, ust(w_, x) - sy - 2.0 + .25), [dict(x0=-.6, x1=.6, y0=sy + 2.0, y1=sy + 3.7)] if s else [], x0=-w, adim=w / 6); B.pop()
    yatay(B, zem, [(x0, a), (x1, a), (x1, b), (x0, b)], sy); [B.box(zem, (sx, sy + .165 * k, b - .3 - .5 * (3 - k)), (1.3, .33 * k, .62)) for k in (1, 2, 3)]
    if su: yatay(B, 'su', [(x0, a), (x1, a), (x1, b - 2.6), (x0, b - 2.6)], sy + .16); B.box(zem, (sx, sy + .1, b - 2.6), (2 * w, .3, .3))
    yt = z1(sx, b + 8.2); basamak(B, (sx, b + .05, sy + 1.0), (sx, b + 7.4, yt), 1.2, zem, .22, .3, False)
    for s in (-1, 1): p, q_ = ((sx + s * .6, b), (sx + s * .6, b + 7.6)); B.face(ustm, [(p[0], sy + .9, p[1]), (q_[0], sy + .9, q_[1]), (q_[0], yt, q_[1]), (p[0], yt, p[1])], toward=V(sx, sy + 3, b + 4)); B.box(ustm, (sx + s * 1.0, yt + .22, b + 3.8), (.84, .5, 7.8))
    yk = max(yt + .04, sy + 2.0 + w + .14); B.box(zem, (sx, yk - .06, (a + b) / 2 - .3), (2 * w + 1.6, .12, b - a + 1.4)); [B.face(ustm, [(u[0], yk - .02, u[1]), (v[0], yk - .02, v[1]), (v[0], yk - 1.2, v[1]), (u[0], yk - 1.2, u[1])], toward=V(*m)) for u, v, m in (((x0 - .75, a - .95), (x1 + .75, a - .95), (sx, yk, -999)), ((x0 - .75, a - .95), (x0 - .75, b), (-999, yk, sz)), ((x1 + .75, a - .95), (x1 + .75, b), (999, yk, sz)), ((x0 - .75, b - .02), (sx - 1.1, b - .02), (sx, yk, 999)), ((sx + 1.1, b - .02), (x1 + .75, b - .02), (sx, yk, 999)))]   # tonozun üstünü örten taş döşeme
    B.face(ustm, [(sx - .6, sy + 3.7, b), (sx + .6, sy + 3.7, b), (sx + .6, yt + .5, b), (sx - .6, yt + .5, b)], toward=V(sx, sy + 3, b + 9)); B.box(ustm, (sx, yt + .22, b - .2), (2.84, .5, .5))
mahzenkes = lambda x, z, sx, sz, w=2.2, l=4.2: ((np.abs(x - sx) < w + .5) & (z > sz - l - .4) & (z < sz + l + .4)) | ((np.abs(x - sx) < 1.15) & (z > sz + l - .2) & (z < sz + l + 7.4))
def caveah(x, z, cx, cz, yaw, R0, N, RS=.74, HS=.41, PO=.9):
    """Küçük tiyatronun arazi yüksekliği: (yükseklik, R, içeride mi). Seyir yeri yerel -z yanında yarım daire"""
    c, s = math.cos(yaw), math.sin(yaw); X, Z = x - cx, z - cz; u, v = X * c - Z * s, X * s + Z * c; R = np.hypot(u, v); return np.where(R < R0 + 1.0, 0, PO + np.clip((R - R0 - 1.0) / RS, 0, N) * HS), R, v
def cavea(B, cx, cz, yaw, y, R0, N, RS=.74, HS=.41, PO=.9, merd=5, tohum=0, sm='kirectasi', zm='mermer-doseme', yik=.5):
    """Küçük Roma tiyatrosu: podyum, oturma sıraları (üst sıralar yıkık), dikey merdivenler, orkestra döşemesi"""
    r = random.Random(tohum); B.push(yercer(cx, cz, yaw, y)); P = lambda R, a, h: (R * cos(a), h, -R * math.sin(a)); n = 60; A = np.linspace(0, pi, n + 1); MD = np.linspace(.1, pi - .1, merd); kal = lambda i, a: 1.2 - yik * (i / N) * (1.1 + 1.1 * float(gur(cos(a) * 2.2, math.sin(a) * 2.2, i * .15, tohum)))
    yatay(B, zm, [(R0 * cos(t), -R0 * math.sin(t)) for t in A] + [(-R0, 3), (R0, 3)], .03)
    def dik(m, R, h0, h1, a, b): B.face(m, [P(R, a, h0), P(R, b, h0), P(R, b, h1), P(R, a, h1)], [(a * R, h0), (b * R, h0), (b * R, h1), (a * R, h1)], toward=V(0, h0, 0))
    def yat(m, Ra, Rb, h, a, b): B.face(m, [P(Ra, a, h), P(Ra, b, h), P(Rb, b, h), P(Rb, a, h)], [(a * Ra, Ra), (b * Ra, Ra), (b * Ra, Rb), (a * Ra, Rb)], toward=V(0, 999, 0))
    for a, b in zip(A, A[1:]):
        dik(sm, R0, -.3, PO, a, b); yat(zm, R0, R0 + 1.0, PO, a, b)
        for i in range(N):
            if kal(i, (a + b) / 2) + r.uniform(-.06, .06) < .62: continue
            R = R0 + 1.0 + i * RS; h = PO + i * HS; j = r.uniform(-.02, .02); dik(sm, R + .08, h - .02, h + HS - .12 + j, a, b); dik(sm, R, h + HS - .12 + j, h + HS + j, a, b); yat(sm, R, R + RS + .08, h + HS + j, a, b)
            if i > 2: [B.face(sm, [P(R, t, h - .3), P(R + RS, t, h - .3), P(R + RS, t, h + HS + j), P(R, t, h + HS + j)], toward=V(*P(R, t + s * .5, h))) for t, s in ((a, -1), (b, 1))]
    for t in MD:
        for i in range(N):
            if kal(i, t) < .62: continue
            B.push(tr(*P(R0 + 1.0 + i * RS - .17, t, PO + i * HS)) @ ry(t - pi / 2)); B.box(sm, (0, HS / 4, 0), (.9, HS / 2, .36)); B.pop()
    a = MD[merd // 2]; B.push(tr(*P(R0 - .3, a, 0)) @ ry(a - pi / 2)); [B.box(sm, (0, PO * (k + .5) / 3 / 1 - .0, .3 - .3 * k + .15), (1.2, PO / 3, .3 + .0 * k)) for k in range(3)]; B.pop(); B.pop()
def lahit(B, x, z, yaw, y, L=2.1, mat='kirectasi', kapak=True, kay=0.):
    """Taş lahit: gövde, semerdam kapak, köşe akroterleri"""
    B.push(yercer(x, z, yaw, y)); B.box(mat, (0, .06, 0), (L + .24, .3, 1.24)); B.box(mat, (0, .6, 0), (L, .8, 1.0)); B.box(mat, (0, .98, 0), (L + .12, .1, 1.12))
    if not kapak: B.box('koyu', (0, 1.0, 0), (L - .3, .08, .7))
    B.push(tr(kay, 1.03 if kapak else .0, 0 if kapak else 1.25) @ ry(0 if kapak else .3)); kesit(B, mat, [(-.6, 0), (.6, 0), (.6, .1), (0, .45), (-.6, .1)], -L / 2 - .08, L / 2 + .08) if False else None; K = [(-.6, 0), (.6, 0), (.6, .12), (0, .46), (-.6, .12)]; B.push(ry(pi / 2)); kesit(B, mat, K, -L / 2 - .08, L / 2 + .08); B.pop(); [B.box(mat, (a * L * .5, .2, b * .54), (.18, .22, .16)) for a in (-1, 1) for b in (-1, 1)]; B.pop(); B.pop()
def suduzlem(U, y, mat='deniz', R=3200): U.face(mat, [(-R, y, -R), (R, y, -R), (R, y, R), (-R, y, R)], [(-R / 20, -R / 20), (R / 20, -R / 20), (R / 20, R / 20), (-R / 20, R / 20)], toward=V(0, 9999, 0))
_SIRA = dict(moloz=0, kerpic=0, toprak=0, arnavut=0, kaya=0, siva=1, beyaz=1, krem=1, tuf=1, kirectasi=2, tugla=2, kesme=3, koyu=4, ahsap=6, koyuahsap=6, img=7, cini=5, fresk=5, pirinc=7)
def _ust(m): k = m.split('@')[0]; return next((_SIRA[q] for q in (k, k.split(':')[0], k.split('-')[0]) if q in _SIRA), 6 if 'ahsap' in k else 4)
def ayir(P, kaldir=.004):
    """model() çıktısında aynı düzlemde üst üste binen, aynı yöne bakan yüzleri ayırır: süs/kaplama yüzü tabandan 4 mm öne çıkar (ekranda titreme, ışık haritasında kara leke olmasın)"""
    F, H = [], {}
    for ad, b in P.items():
        if ad.startswith(('uzak', 'yok')): continue
        W = np.array(b.v) if b.v else None
        for i, f in enumerate(b.f):
            q = W[f]; n = np.cross(q - q[0], np.roll(q, -1, 0) - q[0]).sum(0); a = np.linalg.norm(n) / 2
            if a < 2e-3: continue
            n = n / (2 * a); d = float(n @ q[0])
            if np.abs(q @ n - d).max() > 1e-3: continue
            k = len(F); F.append((b, f, q, n, a, _ust(b.m[i]), b.m[i], q.min(0), q.max(0)))
            for e in {math.floor(d / .004), math.floor(d / .004 + .5) + .5}: [H.setdefault((g, *np.floor(n * 50 + g).astype(int).tolist(), e), []).append(k) for g in (.23, .73)]
    def kesis(p, q, n):   # dışbükey iki çokgenin ortak alanı
        for a, c in zip(q, np.roll(q, -1, 0)):
            s = (p - a) @ np.cross(n, c - a); o = []
            for i in range(len(p)):
                j = (i + 1) % len(p)
                if s[i] >= 0: o.append(p[i])
                if s[i] * s[j] < 0: o.append(p[i] + (p[j] - p[i]) * s[i] / (s[i] - s[j]))
            if len(o) < 3: return 0
            p = np.array(o)
        return float(np.linalg.norm(np.cross(p - p[0], np.roll(p, -1, 0) - p[0]).sum(0))) / 2
    alt = {}; gor = set()
    for L in H.values():
        if len(L) < 2: continue
        A, C = np.array([F[k][7] for k in L]), np.array([F[k][8] for k in L])
        for i, k in enumerate(L):
            for j in np.where(((A[i] < C - 2e-3) | (C[i] - A[i] < 3e-3)).all(1) & ((A < C[i] - 2e-3) | (C - A < 3e-3)).all(1) & (np.abs(A - A[i]) + np.abs(C - C[i]) < 1e9).all(1))[0]:
                l = L[j]
                if l <= k or (k, l) in gor: continue
                gor.add((k, l)); p, q = F[k], F[l]
                if p[6] == q[6] or abs(float(p[3] @ (q[2][0] - p[2][0]))) > .0015 or kesis(p[2], q[2], p[3]) < 1.5e-3: continue
                u, t = (l, k) if (q[5], l) > (p[5], k) else (k, l); alt.setdefault(u, []).append(t)
    kat = {}
    for u in sorted(alt, key=lambda k: (F[k][5], k)): kat[u] = 1 + max(kat.get(t, 0) for t in alt[u])
    for k, c in kat.items():
        b, f, _, n = F[k][:4]
        for i in f: b.v[i] = b.v[i] + n * kaldir * min(c, 4)
    print('ayrılan yüz', len(kat), flush=True); return P
