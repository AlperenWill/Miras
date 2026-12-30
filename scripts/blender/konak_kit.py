"""İçine girilen ahşap konak: ortada sofa, iki yanında odalar, düz merdiven; eşyalar. Germiyan Sokağı ve Uşak Atatürk Evi kullanır."""
from akd_kit import *
KOYU = boya('#6b4a32', 'ahsap'); BEZ = boya('#ece6da', 'bez')
def konak_ic(B, w, d, K, h, renk, oda_, taban=0.0, sofa=2.2, t=.28, kapi_g=1.36, son=None):
    """K: kat yükseklikleri; h: son katın iç yüksekliği. oda_: {(kat, yan -1/1, ön 1 / arka -1): işlev(B, genişlik, derinlik, yan)}; işlev oda ortasını sıfır alır, kapı sofa yönündedir (-yan · x)"""
    X, Z = w / 2 - t, d / 2 - t; n = len(K) + 1; Y = [taban]; [Y.append(Y[-1] + k) for k in K]; ws = .16; mx0, mx1 = sofa - 1.45, sofa - .02; z0, z1_ = .9, .9 - 5.4
    for f in range(n):
        y, H = Y[f], (K[f] - .25 if f < n - 1 else h); duv = renk[f % len(renk)]; zem = 'doseme' if f == 0 else 'parke'; kz = {1: 2.9, -1: -4.55}; uz = 2 * Z
        dr = lambda yan: [dict(x0=(Z - kz[o] if yan < 0 else kz[o] + Z) - .5, x1=(Z - kz[o] if yan < 0 else kz[o] + Z) + .5, y0=y, y1=y + 2.1) for o in (1, -1) if (f, yan, o) in oda_]
        on = [dict(x0=sofa - .68, x1=sofa + .68, y0=y, y1=y + 2.25)] if f == 0 else [dict(x0=sofa + q - .45, x1=sofa + q + .45, y0=y + .75, y1=y + 2.2) for q in (-1.3, 0, 1.3)]; ar = [dict(x0=sofa + q - .4, x1=sofa + q + .4, y0=y + .9, y1=y + 2.2) for q in (-1.1, .1)]
        A = {'e': dr(1), 'w': dr(-1), 's': on, 'n': ar}; oda(B, -sofa, sofa, -Z, Z, y, y + H, duv, zem if f == 0 else None, 'ahsap' if f == n - 1 else None, A)
        for yan, a, b in ((-1, (-sofa, Z), (-sofa, -Z)), (1, (sofa, -Z), (sofa, Z))):
            M, L = cerceve(a, b); B.push(M); [(soge(B, 'ahsap', o, ws, esik=False), soveler(B, 'ahsap', o, .11, .04, alt=False), yatay(B, 'ahsap', [(o['x0'], .02), (o['x1'], .02), (o['x1'], -ws - .02), (o['x0'], -ws - .02)], y + .012)) for o in dr(yan)]; B.pop()
        for (a, b), O in ((((sofa, Z), (-sofa, Z)), on if f else []), (((-sofa, -Z), (sofa, -Z)), ar)): M, L = cerceve(a, b); B.push(M); [icpen(B, o, .15) for o in O]; B.pop()
        if f:   # döşeme: merdiven boşluğu açık
            for a, b, c, e in ((-sofa, mx0, -Z, Z), (mx0, sofa, z0, Z), (mx0, sofa, -Z, z1_)): yatay(B, zem, [(a, c), (b, c), (b, e), (a, e)], y); B.face('ahsap', [(a, y - .25, c), (b, y - .25, c), (b, y - .25, e), (a, y - .25, e)], toward=V(0, -999, 0))
            for p, q in (((mx0, z0), (sofa, z0)), ((mx0, z1_), (sofa, z1_)), ((mx0, z0), (mx0, z1_)), ((sofa, z0), (sofa, z1_))): B.face('ahsap', [(p[0], y - .25, p[1]), (q[0], y - .25, q[1]), (q[0], y, q[1]), (p[0], y, p[1])], toward=V((mx0 + sofa) / 2, y - .1, (z0 + z1_) / 2))
            korkuluk(B, [(mx0 - .04, y, z0 + .05 if f == n - 1 else z0 - .3), (mx0 - .04, y, z1_)], .95); f == n - 1 and korkuluk(B, [(mx0 - .04, y, z0 + .05), (sofa - .05, y, z0 + .05)], .95)
        if f < n - 1:
            m = round(K[f] / .172); s = (z0 - z1_) / m
            for i in range(m): B.box('ahsap', ((mx0 + mx1) / 2, y + K[f] * (i + 1) / m - .03, z0 - s * (i + .5)), (mx1 - mx0, .06, s + .05)); B.face('eski-ahsap', [(mx0, y + K[f] * i / m, z0 - s * i), (mx1, y + K[f] * i / m, z0 - s * i), (mx1, y + K[f] * (i + 1) / m - .05, z0 - s * i), (mx0, y + K[f] * (i + 1) / m - .05, z0 - s * i)], toward=V(0, y, 99))
            for x, s_ in ((mx0, -1), (mx0 + .02, 1)): B.face('ahsap', [(x, y, z0), (x, y + .0, z0 - .6), (x, y + K[f] - .42, z1_), (x, y + K[f], z1_), (x, y + .2, z0)], toward=V(x + s_ * 9, y, 0))
            B.face('eski-ahsap', [(mx0, y, z0 - .6), (mx1, y, z0 - .6), (mx1, y + K[f] - .42, z1_), (mx0, y + K[f] - .42, z1_)], toward=V(0, -99, -99)); korkuluk(B, [(mx0 + .05, y + .1, z0 - .1), (mx0 + .05, y + K[f], z1_)], .9)
        [B.box('ahsap', (-.35 if f < n - 1 else 0, y + H - .09, q), ((2 * sofa - 1.7) if f < n - 1 else 2 * sofa, .16, .16)) for q in np.arange(-Z + .6, Z, 1.3)]
        for (k, yan, o), fn in oda_.items():
            if k != f: continue
            a, b = (sofa + ws, X) if yan > 0 else (-X, -sofa - ws); zm = -.8; c, e = (zm + ws / 2, Z) if o > 0 else (-Z, zm - ws / 2); W, D = b - a, e - c; kp = kz[o]; P = {'e' if yan > 0 else 'w': [dict(x0=D * q - .43, x1=D * q + .43, y0=y + .8, y1=y + 2.25) for q in (.28, .72)], 's' if o > 0 else 'n': [dict(x0=W * q - .43, x1=W * q + .43, y0=y + .8, y1=y + 2.25) for q in (.2, .5, .8)]}
            G = dict(P); G['w' if yan > 0 else 'e'] = [dict(x0=(e - kp if yan > 0 else kp - c) - .5, x1=(e - kp if yan > 0 else kp - c) + .5, y0=y, y1=y + 2.1)]; oda(B, a, b, c, e, y, y + H, duv if (k + o) % 2 else renk[(f + 1) % len(renk)], 'parke' if f else 'doseme', 'ahsap', G)
            for yon, O in P.items():
                u, v = {'n': ((a, c), (b, c)), 's': ((b, e), (a, e)), 'w': ((a, e), (a, c)), 'e': ((b, c), (b, e))}[yon]; M, L = cerceve(u, v); B.push(M); [(icpen(B, q, .15), B.box(BEZ, (q['x0'] - .1, y + 1.55, .09), (.24, 1.6, .06)), B.box(BEZ, (q['x1'] + .1, y + 1.55, .09), (.24, 1.6, .06)), B.box('ahsap', ((q['x0'] + q['x1']) / 2, y + 2.38, .09), (1.3, .06, .06))) for q in O]; B.pop()
            [B.box('ahsap', ((a + b) / 2, y + H - .02, c + D * q), (W * .96, .04, .07)) for q in (.02, .25, .5, .75, .98)]; B.lathe('kalem-isi', [(.5, H - .001), (.5, H - .05), (.3, H - .08), (.1, H - .14), (0, H - .16)], ((a + b) / 2, y, (c + e) / 2), 12); B.push(tr((a + b) / 2, y, (c + e) / 2)); fn(B, W, D, yan); B.pop()
    return Y
def ic_lamba(x, z, yaw, y0, Y, h=2.4, guc=70, sofa=2.2, w=14.4):
    M = yercer(x, z, yaw, y0); L = []
    for y in Y:
        for a, b in ((-.7, 3.2), (-.7, -3.0), (sofa + 2.3, 2.4), (sofa + 2.3, -3.3), (-sofa - 2.3, 2.4), (-sofa - 2.3, -3.3)): p = M @ V(a, y + h, b, 1); L.append((float(p[0]), float(p[1]), float(p[2]), guc, (1, .9, .76), .25))
    return L
# eşyalar: hepsi yerel (0, 0) çevresinde
def sedir(B, x, z, yaw, L, mat='kirmizi', y=0, tohum=0): B.push(yercer(x, z, yaw, y)); B.box('ahsap', (0, .2, 0), (L, .4, .72)); B.box(mat, (0, .46, 0), (L - .03, .12, .74)); [B.box(boya(('#8a2f34', '#2f5d73', '#8a6a35', '#5d3a55')[(i + tohum) % 4], 'bez'), (-L / 2 + .4 + (L - .8) * i / max(1, int(L / .8) - 1), .7, -.24), (.6, .38, .15), (-.18, 0, 0)) for i in range(max(2, int(L / .8)))]; B.pop()
def manken(B, x, z, yaw, us='#7a4a34', alt='#3d3a44', bas='fes', y=0, kol=.5, otur=False):
    """Balmumu manken: çalışır durumda usta"""
    B.push(yercer(x, z, yaw, y - (.38 if otur else 0))); U, A, T_ = boya(us, 'bez'), boya(alt, 'bez'), boya('#d3a585', 'siva')
    if otur: [B.tube(A, [(s * .12, .92, 0), (s * .14, .9, .42), (s * .14, .45, .46)], .095, 9) for s in (-1, 1)]; [B.box('siyah', (s * .14, .43, .52), (.1, .09, .26)) for s in (-1, 1)]
    else: [B.lathe(A, [(.075, .05), (.1, .45), (.125, .9)], (s * .11, 0, 0), 10) for s in (-1, 1)]; [B.box('siyah', (s * .11, .045, .05), (.11, .09, .28)) for s in (-1, 1)]
    B.push(np.diag([1, 1, .68, 1.])); B.lathe(U, [(.22, .82), (.2, 1.02), (.23, 1.3), (.19, 1.46), (.07, 1.53), (.06, 1.6)], (0, 0, 0), 14); B.lathe(boya('#b5483a', 'bez'), [(.215, .98), (.215, 1.08), (.2, 1.09)], (0, 0, 0), 14); B.pop(); B.lathe(T_, [(0, 1.55), (.07, 1.58), (.095, 1.66), (.1, 1.73), (.08, 1.81), (0, 1.85)], (0, 0, .015), 14); B.lathe(T_, [(0, 0), (.018, .012), (.012, .04)], (0, 1.68, .1), 6)
    [B.tube(U, [(s * .2, 1.42, 0), (s * .27, 1.2, .08), (s * .16, 1.1 + kol * .1, .3)], .055, 8) for s in (-1, 1)]; [B.lathe(T_, [(0, -.05), (.045, 0), (0, .06)], (s * .14, 1.1 + kol * .1, .34), 8) for s in (-1, 1)]
    if bas == 'fes': B.lathe('kirmizi', [(.1, 1.77), (.085, 1.92), (0, 1.92)], (0, 0, .01), 14)
    elif bas == 'tulbent': B.lathe(BEZ, [(.13, 1.52), (.125, 1.7), (.115, 1.82), (0, 1.88)], (0, 0, -.025), 14)
    else: B.lathe(boya('#3a2c22', 'siva'), [(.104, 1.74), (.098, 1.82), (.06, 1.87), (0, 1.88)], (0, 0, -.005), 14)
    B.pop()
def pano(B, x, z, yaw, yazi, w=1.5, h=1.0, y=1.55, renk='#e9dfca'): B.push(yercer(x, z, yaw, y)); B.box('ahsap', (0, 0, .02), (w + .1, h + .1, .04)); B.box(boya(renk, 'siva'), (0, 0, .045), (w, h, .012)); B.face('yazi:' + yazi, [(-w * .45, h * .02, .056), (w * .45, h * .02, .056), (w * .45, h * .44, .056), (-w * .45, h * .44, .056)], [(0, .15), (1, .15), (1, .85), (0, .85)], toward=V(0, 0, 99)); [B.box(boya('#6b6257', 'siva'), (0, -h * .06 - h * .075 * i, .054), (w * (.8 - .12 * (i % 3)), .014, .004)) for i in range(5)]; B.pop()
def masa_(B, x, z, yaw, w=1.6, d=.8, y=0, ort=None): B.push(yercer(x, z, yaw, y)); B.box('ahsap', (0, .74, 0), (w, .06, d)); [B.box('ahsap', (a * (w / 2 - .08), .36, b * (d / 2 - .08)), (.08, .72, .08)) for a in (-1, 1) for b in (-1, 1)]; ort and B.box(ort, (0, .775, 0), (w * .96, .012, d * .96)); B.pop()
def sandalye(B, x, z, yaw, y=0, mat='ahsap', dos='kirmizi'): B.push(yercer(x, z, yaw, y)); B.box(mat, (0, .43, 0), (.46, .06, .46)); B.box(dos, (0, .475, 0), (.42, .05, .42)); [B.box(mat, (a * .2, .21, b * .2), (.045, .42, .045)) for a in (-1, 1) for b in (-1, 1)]; [B.box(mat, (a * .2, .78, -.21), (.045, .68, .04)) for a in (-1, 1)]; [B.box(mat, (0, q, -.21), (.4, .07, .03)) for q in (.7, .88, 1.06)]; B.pop()
def yatak(B, x, z, yaw, w=1.4, y=0, ort='#a8433f', basl='pirinc'): B.push(yercer(x, z, yaw, y)); B.box(KOYU, (0, .3, 0), (w, .14, 2.0)); B.box(BEZ, (0, .48, 0), (w - .04, .24, 1.96)); B.box(boya(ort, 'bez'), (0, .58, .32), (w + .06, .1, 1.36)); [B.box(BEZ, (s * w * .24, .68, -.74), (w * .4, .16, .38), (-.2, 0, 0)) for s in (-1, 1)]; [(B.tube(basl, [(s * w / 2, 0, q), (s * w / 2, hh, q)], .03, 8), B.lathe(basl, [(0, 0), (.05, .04), (0, .1)], (s * w / 2, hh, q), 8)) for s in (-1, 1) for q, hh in ((-1.0, 1.35), (1.0, .95))]; [B.tube(basl, [(-w / 2, q, zz), (w / 2, q, zz)], .02, 6) for zz, Q in ((-1.0, (.7, 1.25)), (1.0, (.5, .88))) for q in Q]; [B.tube(basl, [(-w / 2 + w * i / 7, a, zz), (-w / 2 + w * i / 7, b, zz)], .012, 5) for zz, a, b in ((-1.0, .7, 1.25), (1.0, .5, .88)) for i in range(1, 7)]; B.pop()
def hali_(B, x, z, w, d, mat='hali', yaw=0, y=0): B.push(yercer(x, z, yaw, y)); B.box(mat, (0, .012, 0), (w, .018, d)); [B.box(BEZ, (0, .01, s * (d / 2 + .05)), (w * .98, .01, .1)) for s in (-1, 1)]; B.pop()
def duvarhali(B, x, z, yaw, w, h, mat='hali', y=.5): B.push(yercer(x, z, yaw, y)); B.box('ahsap', (0, h + .03, .03), (w + .16, .05, .05)); B.box(mat, (0, h / 2, .03), (w, h, .025)); [B.box(BEZ, (0, q, .03), (w * .98, .08, .012)) for q in (-.03,)]; B.pop()
def dolap(B, x, z, yaw, w=1.6, h=2.0, y=0): B.push(yercer(x, z, yaw, y)); B.box(KOYU, (0, h / 2, 0), (w, h, .5)); [B.box('ahsap', (s * w * .25, h * .52, .26), (w * .44, h * .84, .03)) for s in (-1, 1)]; [B.box(KOYU, (s * w * .25, h * q, .28), (w * .32, h * .3, .02)) for s in (-1, 1) for q in (.3, .74)]; B.box(KOYU, (0, h + .05, .02), (w + .12, .1, .6)); [B.lathe('pirinc', [(.02, 0), (.025, .03), (0, .04)], (s * .06, h * .5, .27), 8, (pi / 2, 0, 0)) for s in (-1, 1)]; B.pop()
def kiyafet(B, x, z, yaw, us, alt, y=0, etek=False): 
    """Ayaklı giysi mankeni (başsız)"""
    B.push(yercer(x, z, yaw, y)); B.lathe('ahsap', [(.22, 0), (.2, .05), (.03, .08), (.03, .9)], (0, 0, 0), 12); U, A = boya(us, 'bez'), boya(alt, 'bez'); B.push(np.diag([1, 1, .7, 1.])); B.lathe(A, [(.36 if etek else .24, .22), (.3 if etek else .23, .6), (.19, 1.02)], (0, 0, 0), 18); B.lathe(U, [(.24, .84), (.2, 1.05), (.23, 1.3), (.2, 1.45), (.07, 1.52), (.05, 1.6), (0, 1.62)], (0, 0, 0), 16); B.pop(); [B.tube(U, [(s * .2, 1.42, 0), (s * .3, 1.15, .02), (s * .3, .85, .06)], .06, 8) for s in (-1, 1)]; [B.box('altin', (0, 1.0 + .09 * i, .165), (.1, .015, .02)) for i in range(5)]; B.pop()
def tezgah(B, tur, W, D, yan):
    """Unutulan meslekler: ustası ve aletleriyle bir köşe"""
    s = -yan; z = -D * .18
    hali_(B, 0, D * .28, 1.6, 1.0, 'kilim')
    if tur == 'bakir':
        B.lathe('eski-ahsap', [(.24, 0), (.2, .5), (0, .5)], (0, 0, z + .2), 12); B.lathe('demir', [(.05, .5), (.06, .7), (.02, .72), (0, .72)], (0, 0, z + .2), 8); B.lathe('bakir', [(0, .7), (.2, .72), (.26, .84), (.24, .84), (0, .74)], (.05, 0, z + .2), 16); manken(B, 0, z - .35, 0, '#5d6b4a', '#3a3a3a', 'fes', otur=True, kol=-1.5); B.box('eski-ahsap', (0, .26, z - .4), (.4, .5, .4))
        [B.lathe(('bakir', 'pirinc')[i % 2], [(.05, 0), (.13, .05), (.12, .2), (.055, .27), (.07, .33), (0, .35)], (-W / 2 + .5 + i * .42, .95 + .0 * i, -D / 2 + .3), 14) for i in range(int((W - .8) / .42))]; B.box('ahsap', (0, .92, -D / 2 + .3), (W - .5, .05, .4)); B.box('eski-ahsap', (0, .45, -D / 2 + .3), (W - .6, .9, .36))
    elif tur == 'demir':
        B.box('tugla', (s * -.0 - yan * 0 + W * .28, .45, z - .3), (1.1, .9, .9)); B.box('isik-sari', (W * .28, .91, z - .3), (.6, .04, .5)); B.box('tugla', (W * .28, 1.9, z - .55), (1.1, .9, .4)); B.lathe('eski-ahsap', [(.26, 0), (.24, .5), (0, .5)], (-.4, 0, z + .1), 12); B.box('demir', (-.4, .56, z + .1), (.2, .12, .16)); B.box('demir', (-.4, .68, z + .1), (.5, .12, .18)); B.lathe('demir', [(.07, 0), (0, .26)], (-.66, .68, z + .1), 10, (0, 0, pi / 2)); manken(B, -.4, z - .6, 0, '#7a5a44', '#4a4038', 'yok', kol=1.4); B.tube('eski-ahsap', [(-.26, 1.22, z - .24), (-.2, 1.24, z + .1)], .018, 6); B.box('demir', (-.2, 1.24, z + .1), (.07, .09, .17))
        [B.tube('demir', [(-W / 2 + .5 + i * .3, 1.3, -D / 2 + .06), (-W / 2 + .5 + i * .3, 1.9, -D / 2 + .06)], .015, 6) or B.box('demir', (-W / 2 + .5 + i * .3, 1.3 - .06 * (i % 2), -D / 2 + .06), (.13, .1, .04)) for i in range(5)]; B.box('ahsap', (-W / 2 + 1.1, 1.92, -D / 2 + .05), (1.6, .08, .06))
    elif tur == 'semer':
        for i, x in enumerate((-.8, .9)): B.box('eski-ahsap', (x, .35, z), (.7, .7, .4)); [B.face(boya(('#8a5a34', '#a5563f')[i], 'bez'), [(x - .5, 1.1, z), (x + .5, 1.1, z), (x + .5, .7, z + q * .42), (x - .5, .7, z + q * .42)], toward=V(x, 99, z + q * 9)) for q in (-1, 1)]; [B.tube('ahsap', [(x + e, .72, z - .4), (x + e, 1.2, z), (x + e, .72, z + .4)], .05, 7) for e in (-.42, .42)]
        manken(B, .05, z - .3, 0, '#4a5f73', '#5a4a3a', 'fes', kol=0); [B.lathe('bez', [(.3, 0), (.36, .2), (.3, .42), (0, .44)], (-W / 2 + .5 + .7 * i, 0, -D / 2 + .5), 12) for i in range(3)]
    else:   # kunduracı
        masa_(B, 0, z + .15, 0, 1.5, .6); manken(B, 0, z - .45, 0, '#6b3f3a', '#3a3a44', 'fes', otur=True, kol=1.4); B.box('eski-ahsap', (0, .26, z - .5), (.4, .5, .4)); [B.box(('siyah', 'kirmizi', 'ahsap')[i % 3], (-.6 + .2 * i, .83, z + .2), (.09, .1, .26)) for i in range(7)]; [B.box('ahsap', (0, q, -D / 2 + .18), (W - .6, .04, .3)) for q in (.8, 1.25, 1.7)]; [B.box('eski-ahsap', (e * (W / 2 - .32), .95, -D / 2 + .18), (.05, 1.9, .3)) for e in (-1, 1)]; [B.box(('siyah', 'ahsap', 'kirmizi')[(i + j) % 3], (-W / 2 + .5 + i * .22, .87 + .45 * j, -D / 2 + .2), (.09, .1, .25)) for i in range(int((W - 1) / .22)) for j in range(3)]
