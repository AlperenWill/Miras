"""Safranbolu çarşısı: Cinci Hanı, Yemeniciler Arastası, Köprülü Mehmet Paşa Camii, Kaymakamlar Evi, eski Hükümet Konağı (tarama).
Yapıların birbirine göre yönü gerçektekine benzer; aralar kısaltılmıştır. Ev içi ve han planı temsilîdir."""
from yer_kit import *
BAS = (2, 0, 47, 0); SINIR = [(-86, -74), (20, -66), (62, -50), (64, 74), (-30, 60), (-86, -10)]; ISIK = {'carsi': (2304, 40), 'sokak': (2304, 40), 'ic': (2048, 40)}; GUNES = ((.48, .74, .46), 3.0, (1, .94, .84)); YASAK = {'koyu'}; ADIM = .18; W_ = (1, .9, .74)
TARAMA = ['konak']; TARAMA_DETAY = []; KX, KZ, KY_ = -64, -44, 9.0
TARAMA_KUR = dict(konak=dict(M=(tr(KX, KY_, KZ) @ ry(2.45) @ tr(-17.65, -289.0, 22.65)).tolist(), ucgen=100000, doku=4096, mesafe=.02, sil=lambda x, y, z, r, g, b: y < KY_ - 1.2))
CIN = (30, -30)   # Cinci Hanı avlusunun ortası
EVY = (34, 40)    # Kaymakamlar Evi
def cz(x, z, X, Z, a, b): return np.hypot(x - X, z - Z) < a
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); kale = KY_ * yumusak((58 - np.hypot(x - KX, (z - KZ) * 1.0)) / 46); hid = 26 * yumusak((np.hypot(x - 0, z + 6) - 62) / 95) * yumusak((x + z * .3) / 60); d = np.hypot(x, z)
    h = kale + hid + 2.0 * yumusak((z - 18) / 34) * yumusak((x + 14) / 20); h = h + (3.2 * fgur(x * .02, z * .02, 0, 3) + 14 * (.35 + fgur(x * .006, z * .006, 0, 5))) * yumusak((d - 75) / 90) + 150 * yumusak((d - 420) / 900) * (.75 + .6 * fgur(x * .002, z * .002, 0, 8)); ic = np.maximum(np.abs(x - CIN[0]) - 21, np.abs(z - CIN[1]) - 22); h = h * yumusak((ic + 2) / 9)
    e = np.maximum(np.abs(x - EVY[0]) - 8, np.abs(z - EVY[1]) - 7); k = yumusak((4 - e) / 4); return h * (1 - k) + EVK * k
EVK = 0.; EVK = float(zemin(np.array(EVY[0] - 9.), np.array(EVY[1] + 0.)))
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
BAS = (2, z1(2, 47), 47, 0)
YOLLAR = [([(2, 60), (1, 40), (0, 22), (-2, 8)], 5.4), ([(-2, 8), (14, 9), (26, 14), (30, 26), (24, 33), (16, 40), (6, 45)], 4.2), ([(-6, 4), (-22, 5), (-36, -4), (-44, -18), (-49, -30)], 4.6), ([(-30, 0), (-36, 14), (-34, 30), (-22, 42), (-6, 46)], 4.0), ([(14, 6), (30, 4), (46, 0), (54, -14)], 4.4), ([(-49, -30), (-47, -48), (-34, -58), (-14, -57)], 3.8)]
def egri(P, n=14):
    P = np.array([P[0]] + list(P) + [P[-1]], float); R = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for t in np.arange(n) / n: R.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(R + [P[-1]])
EG = [(egri(p), w) for p, w in YOLLAR]
def yolu(x, z):   # yol ortasına uzaklık - yarı genişlik
    m = np.full(np.shape(x), 1e9)
    for P, w in EG:
        for a, b in zip(P, P[1:]): d = b - a; t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d @ d), 0, 1); m = np.minimum(m, np.hypot(x - a[0] - d[0] * t, z - a[1] - d[1] * t) - w / 2)
    return m
MEY = [(-13, -5), (15, -5), (16, 15), (-10, 15)]
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .03, z * .03, 0, 1); g = karis(linr('#5f7038'), linr('#87854a'), n); g = karis(g, linr('#a4977d'), yumusak((2.2 - yolu(x, z)) / 2.5) * .9); g = karis(g, linr('#a4977d'), (np.maximum(np.abs(x - 8) - 34, np.abs(z + 4) - 30) < 0) * .75); return karis(g, linr('#a39a86'), yumusak((.8 - ny) / .2) * .7)
ARAZI = dict(cx=0, cz=0, yari=110, R=2600, n=240, mal='cim', isik=110)
def yolser(B, P, w, mat='arnavut', dy=.05):
    s = 0; N = [np.array([-(b - a)[1], (b - a)[0]]) / np.hypot(*(b - a)) for a, b in zip(P, P[1:])]; N = [N[0]] + [(a + b) / 2 for a, b in zip(N, N[1:])] + [N[-1]]; J = 4
    for i in range(len(P) - 1):
        l = float(np.hypot(*(P[i + 1] - P[i])))
        for j in range(J):
            u0, u1 = -w / 2 + w * j / J, -w / 2 + w * (j + 1) / J; q = [P[i] + N[i] * u0, P[i + 1] + N[i + 1] * u0, P[i + 1] + N[i + 1] * u1, P[i] + N[i] * u1]; B.face(mat, [(p[0], z1(*p) + dy, p[1]) for p in q], [(s, u0), (s + l, u0), (s + l, u1), (s, u1)], toward=V(q[0][0], 999, q[0][1]), smooth=True)
        s += l
def cami(B, x, z, yaw):   # tek kubbeli Köprülü Mehmet Paşa Camii: kare harim, üç gözlü son cemaat yeri
    B.push(yercer(x, z, yaw, z1(x, z))); a, H = 6.4, 8.2; D = -6.4
    for k in range(4):
        B.push(ry(k * pi / 2) @ tr(0, 0, a)); O = [dict(x0=-.9, x1=.9, y0=.02, y1=2.1, b='sivri')] if k == 0 else []; O += [dict(x0=q - .6, x1=q + .6, y0=1.0, y1=2.8) for q in (-3.6, 3.6)] + ([dict(x0=-.6, x1=.6, y0=1.0, y1=2.8)] if k % 2 else []) + [dict(x0=q - .5, x1=q + .5, y0=4.8, y1=6.0, b='sivri') for q in (-3.6, 0, 3.6)]
        duvar(B, 'kirectasi', 2 * a, -1.2, H, O, x0=-a, adim=2); [kapi(B, o, d=.5) if o['y0'] < .1 else pencere(B, o, d=.35, sove='kesme') for o in O]; B.box('kesme', (0, H - .1, .08), (2 * a + .3, .24, .3)); B.pop()
    B.lathe('kirectasi', [(5.9, H), (5.9, H + 1.9), (6.15, H + 2.0), (6.15, H + 2.2)], (0, 0, 0), 16, (0, pi / 16, 0)); [B.face('kursun', [(p * a, H, q * a), (p * a * .2, H + .75, q * a), (p * a * .2, H + .75, q * a * .55), (p * a, H, q * a * .2)], toward=V(0, 99, 0)) for p in (-1, 1) for q in (-1, 1)]; yatay(B, 'kursun', [(-a, -a), (a, -a), (a, a), (-a, a)], H + .02); B.lathe('kursun', [(6.3 * cos(t), H + 2.2 + 5.2 * math.sin(t)) for t in np.linspace(0, pi / 2, 14)], (0, 0, 0), 40); B.lathe('pirinc', [(0, 0), (.16, .1), (.05, .3), (.2, .55), (.05, .8), (.12, .98), (0, 1.5)], (0, H + 7.3, 0), 10)
    [pencere(B, dict(x0=-.35, x1=.35, y0=H + .45, y1=H + 1.35, b='sivri'), d=.2, sove=None) for i in range(16) if not B.push(ry(i * pi / 8 + pi / 16) @ tr(0, 0, 5.86)) and i % 2 == 0 or B.pop()] if False else None
    for i in range(3): B.push(tr(-4.27 + i * 4.27, 0, a + 2.1)); B.lathe('kursun', [(2.0 * cos(t), 5.0 + 1.6 * math.sin(t)) for t in np.linspace(0, pi / 2, 9)], (0, 0, 0), 24); B.pop()
    B.push(tr(0, 0, a + 4.1)); [kemer(B, 'kirectasi', -6.4 + i * 4.27 + .22, -6.4 + (i + 1) * 4.27 - .22, 0, 2.9, .5, et=.35, ayak=False) for i in range(3)]; [sutun(B, 'mermer', -6.4 + i * 4.27, 0, 0, 3.0, .2, 'mukarnas') for i in range(4)]; B.pop(); yatay(B, 'kursun', [(-6.6, a), (6.6, a), (6.6, a + 4.4), (-6.6, a + 4.4)], 5.0); [B.face('kirectasi', [(s * 6.4, 0, a), (s * 6.4, 0, a + .8), (s * 6.4, 5, a + .8), (s * 6.4, 5, a)], toward=V(s * 99, 1, a)) for s in (-1, 1)]
    B.box('doseme', (0, .06, a + 2.2), (13.2, .32, 4.6)); B.box('hali', (-3.8, .23, a + 1.4), (4.2, .02, 2.2)); B.box('hali', (3.8, .23, a + 1.4), (4.2, .02, 2.2)); minare(B, 'kirectasi', a + .9, a - 1.4, 0, 22, .95, 2.6, 6.5); B.pop()
def han(B):   # iki katlı, revaklı avlulu Cinci Hanı
    cx, czz = CIN; B.push(tr(cx, 0, czz)); X, Z, K, H = 18, 19, 4.4, 8.6; ax, az = 9.6, 10.6
    for k, (a, b) in enumerate((((-X, Z), (X, Z)), ((X, Z), (X, -Z)), ((X, -Z), (-X, -Z)), ((-X, -Z), (-X, Z)))):   # dış duvarlar; kapı batıda
        M, L = cerceve(a, b); B.push(M); O = dizi(0, L, 9, .7, 5.8, 1.1) + [o for o in dizi(0, L, 6, .5, 2.0, .7) if k != 3 or abs((o['x0'] + o['x1']) / 2 - L / 2) > 3]; O += [dict(x0=L / 2 - 1.5, x1=L / 2 + 1.5, y0=0, y1=2.6, b='sivri')] if k == 3 else []; duvar(B, 'moloz', L, -1.5, H, O, adim=2.4); [pencere(B, o, d=.4, sove='kesme') for o in O if o['y0'] > .1]; B.box('kesme', (L / 2, H - .1, .06), (L + .2, .22, .24)); B.box('kesme', (L / 2, K + .2, .04), (L, .16, .12))
        if k == 3: o = O[-1]; soge(B, 'kesme', o, 3.4); kemer(B, 'kesme', L / 2 - 1.5, L / 2 + 1.5, 0, 2.6, .3, .12, et=.55); B.face('doseme', [(o['x0'], .02, .6), (o['x1'], .02, .6), (o['x1'], .02, -3.4), (o['x0'], .02, -3.4)], toward=V(0, 99, 0)); [(B.push(tr(L / 2 + s * 1.45, 0, -.5) @ ry(s * 1.35)), B.box('eski-ahsap', (-s * .7, 1.55, 0), (1.4, 3.1, .12)), [B.box('demir', (-s * .7, q, .07), (1.36, .07, .02)) for q in (.4, 1.0, 1.6, 2.2, 2.8)], B.pop()) for s in (-1, 1)]; levha(B, L / 2 + 3.2, .8, 0, 0, 'CİNCİ HANI')
        B.pop()
    ic_ = ((-X + 3.4 + 2.6, Z - 5.4), (X - 6.0, -Z + 5.4)); xo, zo = X - 5.4, Z - 5.4   # oda önü duvar hattı
    for lv in (0, K):
        for k, (a, b) in enumerate((((xo, zo), (-xo, zo)), ((xo, -zo), (xo, zo)), ((-xo, -zo), (xo, -zo)), ((-xo, zo), (-xo, -zo)))):
            M, L = cerceve(a, b, lv); B.push(M); n = 8; O = [o for q in range(n) for o in (dict(x0=L * (q + .3) / n - .45, x1=L * (q + .3) / n + .45, y0=.02, y1=1.75, b='kemer'), dict(x0=L * (q + .78) / n - .3, x1=L * (q + .78) / n + .3, y0=.9, y1=1.9)) if not (k == 3 and lv == 0 and abs((o['x0'] + o['x1']) / 2 - L / 2) < 2.3)]
            if k == 3 and lv == 0: O.append(dict(x0=L / 2 - 1.5, x1=L / 2 + 1.5, y0=0, y1=2.6, b='sivri'))
            duvar(B, 'siva', L, 0, K, O, adim=2.2); [(kapi(B, o, d=.3) if o['y0'] > .01 and o['y0'] < .1 else pencere(B, o, d=.3, sove='kesme')) for o in O if o['y0'] > .001]; B.pop()
        for k, (a, b) in enumerate((((ax, az), (-ax, az)), ((ax, -az), (ax, az)), ((-ax, -az), (ax, -az)), ((-ax, az), (-ax, -az)))):   # avlu kemerleri
            M, L = cerceve(a, b, lv); n = 5 if k % 2 == 0 else 6; s = L / n; B.push(M); [kemer(B, 'kesme', i * s + .3, (i + 1) * s - .3, 0 if lv == 0 else .0, 2.0, .6, et=.7, ayak=False, b='kemer') for i in range(n)]; [B.box('kesme', (i * s, 1.0 if lv == 0 else 1.0, 0), (.62, 2.0, .62)) for i in range(n)]; B.box('kesme', (L / 2, K - .16, 0), (L + .6, .34, .72)); lv and [korkuluk(B, [(i * s + .32, 0, 0), ((i + 1) * s - .32, 0, 0)], .95) for i in range(n)]; B.pop()
        for p in ((-xo, xo, az, zo), (-xo, xo, -zo, -az), (-xo, -ax, -az, az), (ax, xo, -az, az)): yatay(B, 'doseme' if lv == 0 else 'parke', [(p[0], p[2]), (p[1], p[2]), (p[1], p[3]), (p[0], p[3])], lv + .02); B.face('ahsap', [(p[0], lv + K - .02, p[2]), (p[1], lv + K - .02, p[2]), (p[1], lv + K - .02, p[3]), (p[0], lv + K - .02, p[3])], toward=V(0, -99, 0))
    yatay(B, 'arnavut', [(-ax, -az), (ax, -az), (ax, az), (-ax, az)], .02)
    for (x0, x1, zz0, zz1) in ((-X, X, Z - 9, Z), (-X, X, -Z, -Z + 9)): besik(B, x0, x1, zz0 + .2, zz1, H, 2.0, .4)
    for s in (-1, 1): B.push(ry(pi / 2)); besik(B, -Z + 9, Z - 9, s * (X - 4.2) - 4.2, s * (X - 4.2) + 4.2, H, 1.9, .4); B.pop()
    B.lathe('mermer', [(2.4, 0), (2.4, .75), (2.55, .8), (2.55, .92), (2.15, .92), (2.1, .3), (0, .3)], (0, 0, 0), 8); B.lathe('su', [(2.12, .72), (0, .72)], (0, 0, 0), 8); B.lathe('mermer', [(.3, .3), (.22, 1.1), (.7, 1.35), (.75, 1.5), (.15, 1.45), (.1, 1.9), (0, 1.95)], (0, 0, 0), 12)
    for x, z, yw in ((-5.5, 5, .4), (5.6, 4.6, -.5), (-5.6, -5.4, 1.2), (5.4, -5.6, 2)): B.lathe('ahsap', [(0, .74), (.55, .74), (.55, .7), (.06, .7), (.06, .05), (.3, 0), (0, 0)], (x, 0, z), 14); [bank(B, x + 1.05 * cos(yw + q), z + 1.05 * sin(yw + q), -(yw + q) - pi / 2, 0, 1.1, 'ahsap') for q in (0, pi)]
    [B.lathe('seramik', [(.2, 0), (.32, .4), (.36, .5), (.3, .5), (.26, .2)], (x, 0, z), 12) for x in (-8.6, 8.6) for z in (-9.6, 9.6)]; merdiven(B, 'kesme', xo - 2.9, xo - 1.2, az - 1, -2.5, 0, K) if False else None; B.pop()
def evici(B):   # Kaymakamlar Evi içi: taşlık (zemin), sofa ve odalar (üst)
    X, Z = EVY; W, D = 12.4, 11.0; B.push(tr(X, EVK, Z) @ ry(-pi / 2)); hw, hd = W / 2 - .35, D / 2 - .35; K = 3.3; xm = 1.9; zs = -.4; zk = 2.0
    # yerel: ön yüz +z (sokak). zemin kat: taşlık; merdiven sağ arkada
    on = [dict(x0=hw + hw - (W / 2 + .68 - .35) + .0, x1=hw + hw - (W / 2 - .68 - .35), y0=0, y1=2.2)]; kx0, kx1 = -.68, .68
    B.push(cerceve((hw, hd), (-hw, hd))[0]); duvar(B, 'siva', 2 * hw, 0, K - .25, [dict(x0=hw - .68, x1=hw + .68, y0=0, y1=2.25)]); B.pop(); [B.face('siva', p, toward=V(0, 1, 0)) for p in ([(-hw, 0, hd), (-hw, 0, -hd), (-hw, K - .25, -hd), (-hw, K - .25, hd)], [(hw, 0, hd), (hw, 0, -hd), (hw, K - .25, -hd), (hw, K - .25, hd)], [(-hw, 0, -hd), (hw, 0, -hd), (hw, K - .25, -hd), (-hw, K - .25, -hd)])]
    yatay(B, 'doseme', [(-hw, -hd), (hw, -hd), (hw, hd + .4), (-hw, hd + .4)], .02); mx0, mx1, mz0, mz1 = hw - 1.5, hw - .1, .55, -4.15   # merdiven boşluğu (sağ duvar boyunca)
    for (a, b, c, d) in ((-hw, mx0, -hd, hd), (mx0, hw, mz0, hd), (mx0, hw, -hd, mz1 - .0)): B.face('ahsap', [(a, K - .25, c), (b, K - .25, c), (b, K - .25, d), (a, K - .25, d)], toward=V(0, -99, 0)); yatay(B, 'parke', [(a, c), (b, c), (b, d), (a, d)], K)
    [B.face('ahsap', [(p[0], K - .26, p[1]), (q[0], K - .26, q[1]), (q[0], K, q[1]), (p[0], K, p[1])], toward=V((mx0 + hw) / 2, K - .1, (mz0 + mz1) / 2)) for p, q in (((mx0, mz0), (hw, mz0)), ((mx0, mz1), (hw, mz1)), ((mx0, mz0), (mx0, mz1)))]; B.face('siva', [(hw, K - .25, mz1), (hw, K - .25, mz0), (hw, K + .02, mz0), (hw, K + .02, mz1)], toward=V(0, K, -2))   # boşluğun döşeme kalınlığı
    [B.box('ahsap', (q, K - .34, 0), (.16, .2, 2 * hd)) for q in np.arange(-hw + .6, mx0, 1.15)]; n = 19; [B.box('ahsap', ((mx0 + mx1) / 2, K * (i + 1) / n - .03, mz1 + (mz0 - mz1) * (i + .5) / n), (mx1 - mx0, .07, abs(mz1 - mz0) / n + .05)) for i in range(n)]; [B.face('ahsap', [(mx0 + s * .02, 0, mz1), (mx0 + s * .02, K, mz0), (mx0 + s * .02, K - .3, mz0), (mx0 + s * .02, -.2, mz1 + .1)], toward=V(s * 99, 0, 0)) for s in (-1, 1)]; korkuluk(B, [(mx0, K, mz0 - .1), (mx0, K, mz1)], .95); korkuluk(B, [(mx0, K, mz1), (hw, K, mz1)], .95); [B.box('ahsap', (q, K / 2, 0), (.24, K, .24)) for q in (-2.0, 1.6)]
    [kup(B, -hw + .55 + q * .75, -hd + .55, 0, .9 + .2 * (q % 2), .32) for q in range(4)]; B.box('eski-ahsap', (-hw + .9, .45, 1.6), (1.1, .9, 2.0)); B.box('bez', (-hw + .9, .98, 1.4), (.8, .2, .9)); [B.lathe('seramik', [(.12, 0), (.2, .15), (.16, .3), (.1, .34), (0, .34)], (-hw + .5, .9, 2.2 + q * .4 - .3), 10) for q in range(2)]; B.box('eski-ahsap', (0.6, .5, -hd + .4), (1.6, 1.0, .5)); [B.lathe('bakir', [(.1, 0), (.22, .1), (.24, .26), (.16, .34), (0, .34)], (.1 + q * .5, 1.0, -hd + .4), 12) for q in range(3)]
    # üst kat: ortada sofa, önde başoda (sol) ve oda (sağ), arkada iki oda
    B.push(tr(0, K, 0)); h = 2.75; T = 'siva'; S_ = (zs, zk)   # sofa z aralığı: arka odalar z<zs, ön odalar z>zk
    def oda_(x0, x1, z0, z1_, kapi_, tip, pencereler):   # kapi_: (duvar, x) ; pencereler: {duvar: [x…]}
        O = {}
        for yon, xs in pencereler.items(): O[yon] = [dict(x0=q - .42, x1=q + .42, y0=.72, y1=2.25) for q in xs]
        O.setdefault(kapi_[0], []).append(dict(x0=kapi_[1] - .5, x1=kapi_[1] + .5, y0=0, y1=2.05)); oda(B, x0, x1, z0, z1_, 0, h, T, 'parke', 'ahsap', O)
        for yon, xs in pencereler.items():
            a, b = {'n': ((x0, z0), (x1, z0)), 's': ((x1, z1_), (x0, z1_)), 'w': ((x0, z1_), (x0, z0)), 'e': ((x1, z0), (x1, z1_))}[yon]; M, L = cerceve(a, b); B.push(M); [pencere(B, dict(x0=q - .42, x1=q + .42, y0=.72, y1=2.25), d=.18, sove='ahsap', ic='isik-gun', w=.1) for q in xs]; [B.box('bez', (q + s * .34, 1.55, .1), (.26, 1.5, .05)) for q in xs for s in (-1, 1)]
            B.box('ahsap', (L / 2, .2, .36), (L - .1, .4, .72)); B.box(RND[tip % 4], (L / 2, .46, .36), (L - .14, .12, .72)); [B.box(RND[(tip + i) % 4], (.45 + (L - .9) * i / max(1, int(L / .95)), .72, .1), (.62, .4, .16), (-.16, 0, 0)) for i in range(int(L / .95) + 1)]; B.pop()
        cx, czo = (x0 + x1) / 2, (z0 + z1_) / 2; w, d = x1 - x0, z1_ - z0; B.box('hali', (cx, .012, czo), (w * .58, .02, d * .52)); [B.box('ahsap', (cx, h - .03, czo + s * d * .22 * k), (w * .16 * k + .3, .04, .06)) for k in (1, 2) for s in (-1, 1)]; [B.box('ahsap', (cx + s * w * .22 * k, h - .03, czo), (.06, .04, d * .16 * k + .3)) for k in (1, 2) for s in (-1, 1)]
        B.lathe('kalem-isi', [(.62, h - .001), (.62, h - .05), (.44, h - .07), (.4, h - .13), (.16, h - .15), (0, h - .22)], (cx, 0, czo), 12)
    RND = ('kirmizi', boya('#2f5d73'), boya('#8a6a35'), boya('#5d3a55'))
    oda_(-hw, -.12, zk, hd, ('n', hw - 1.0), 0, {'s': [1.1, 2.4, 3.7, 5.0], 'w': [.9, 2.2]}); oda_(.12, hw, zk, hd, ('n', .95), 1, {'s': [.9, 2.2, 3.5, 4.8], 'e': [.9, 2.2]}); oda_(-hw, -1.2, -hd, zs - .0, ('s', 1.1), 2, {'w': [1.2, 2.6, 3.9]}); oda_(-.96, mx0 - .3, -hd, zs, ('s', 1.6), 3, {'n': [1.0, 2.4, 3.8]})
    # sofa yüzleri: odaların dış duvarları
    B.push(cerceve((-hw, zk - .16), (hw, zk - .16))[0] @ np.diag([1, 1, 1, 1])); B.pop()
    for a, b, O in (((hw, zk - .16), (-hw, zk - .16), [2 * hw - (hw - 1.0) , hw - .12 - .95]), ((-hw, zs + .16), (mx0 - .3, zs + .16), [(-1.2 - 1.1) + hw, (mx0 - .3 - 1.6) + hw])): M, L = cerceve(a, b); B.push(M); duvar(B, T, L, 0, h, [dict(x0=q - .5, x1=q + .5, y0=0, y1=2.05) for q in O]); [(soge(B, 'ahsap', dict(x0=q - .5, x1=q + .5, y0=0, y1=2.05), .18), [B.box('ahsap', (q + s * .56, 1.05, .03), (.12, 2.1, .06)) for s in (-1, 1)], B.box('ahsap', (q, 2.12, .03), (1.24, .14, .06))) for q in O]; B.pop()
    [B.face(T, p, toward=V(0, 1, .8)) for p in ([(-hw, 0, zs), (-hw, 0, zk), (-hw, h, zk), (-hw, h, zs)], [(hw, 0, -hd), (hw, 0, zk), (hw, h, zk), (hw, h, -hd)], [(mx0 - .3, 0, -hd), (hw, 0, -hd), (hw, h, -hd), (mx0 - .3, h, -hd)], [(mx0 - .28, 0, -hd), (mx0 - .28, 0, zs), (mx0 - .28, h, zs), (mx0 - .28, h, -hd)])]; B.face('ahsap', [(-hw, h + .03, -hd), (hw, h + .03, -hd), (hw, h + .03, hd), (-hw, h + .03, hd)], toward=V(0, -99, 0))
    B.push(cerceve((-hw, zk), (-hw, zs))[0]); L = zk - zs; pencere(B, dict(x0=L / 2 - .5, x1=L / 2 + .5, y0=.72, y1=2.25), z=.02, d=.02, sove='ahsap', ic='isik-gun', w=.1); B.pop(); B.box('ahsap', (-hw + .36, .2, (zs + zk) / 2), (.72, .4, L - .5)); B.box('kirmizi', (-hw + .36, .46, (zs + zk) / 2), (.72, .12, L - .54)); B.box('kilim', (-1.2, .012, (zs + zk) / 2), (5.5, .02, 1.2))
    # yüklük ve gusülhane (sol arka oda), dönme dolap (iki ön oda arasında), ocak (başoda)
    B.push(tr(-2.4, 0, -hd + .02)); [B.box('ahsap', (-1.4 + i * .92, 1.2, .32), (.88, 2.4, .64)) for i in range(3)]; [(B.box('kalem-isi', (-1.4 + i * .92, 1.6, .65), (.7, 1.3, .03)), B.lathe('pirinc', [(.03, 0), (.03, .03), (0, .04)], (-1.1 + i * .92, 1.0, .66), 8, (pi / 2, 0, 0))) for i in range(3)]; B.pop()
    B.lathe('ahsap', [(.42, .5), (.42, 1.95), (0, 1.95)], (-.0, 0, zk + 1.7), 20); [B.lathe('eski-ahsap', [(.435, q), (.435, q + .06)], (0, 0, zk + 1.7), 20) for q in (.5, .95, 1.4, 1.89)]; [B.box('koyu', (s * .37, 1.2, zk + 1.7), (.14, .34, .42)) for s in (-1, 1)]; [B.lathe('bakir', [(0, 1.04), (.09, 1.04), (.1, 1.09), (0, 1.09)], (s * .36, 0, zk + 1.7), 10) for s in (-1, 1)]
    B.push(tr(-.14, 0, zk + .85) @ ry(-pi / 2)); B.pop(); B.lathe('pirinc', [(0, .44), (.42, .44), (.45, .5), (.4, .47), (0, .46)], (-2.6, 0, zk + 1.5), 18); [B.lathe('beyaz', [(0, .47), (.03, .47), (.045, .53), (.035, .53), (0, .49)], (-2.6 + .2 * cos(t), 0, zk + 1.5 + .2 * sin(t)), 8) for t in (0, 1.6, 3.1, 4.7)]; B.lathe('eski-ahsap', [(.3, 0), (.24, .2), (.3, .44), (0, .44)], (-2.6, 0, zk + 1.5), 8); B.pop(); B.pop()
def _ev(x, y, z): p = tr(EVY[0], EVK, EVY[1]) @ ry(-pi / 2) @ V(x, y, z, 1); return float(p[0]), float(p[1]), float(p[2])
LAMBA = [(*_ev(-2, 2.5, 1), 230, W_, .3), (*_ev(2.6, 2.4, 3.4), 80, W_, .2), (*_ev(-3, 5.4, 3.6), 70, W_, .25), (*_ev(3, 5.4, 3.6), 70, W_, .25), (*_ev(-3.6, 5.4, -2.9), 60, W_, .25), (*_ev(1.3, 5.4, -2.9), 60, W_, .25), (*_ev(-1, 5.5, .8), 60, W_, .25), (*_ev(5, 5.5, -2), 30, W_, .2)] + [(-6.7, 1.95, z, 80, W_, .2) for z in (-10.5, -14.5, -18.5, -22.5)]
KONAK = []   # (x, z, yaw, genişlik, derinlik)
def model():
    A, S_, I, U = Builder(), Builder(), Builder(), Builder(); r = random.Random(11)
    for i, (P, w) in enumerate(EG): yolser(A, P, w, dy=.05 + .008 * i)
    yatay(A, 'arnavut', MEY, .035); yatay(A, 'arnavut', [(-34, -28), (12, -28), (12, -4), (-34, -4)], .02)
    # meydan çeşmesi, çınar altı oturma
    A.push(yercer(-7, 11.5, -.5, 0)); A.box('kesme', (0, 1.6, 0), (2.6, 3.2, .9)); o = dict(x0=-.8, x1=.8, y0=.5, y1=1.6, b='sivri'); kemer(A, 'mermer', -.8, .8, .5, 1.6, .2, .52, et=.35); A.box('koyu', (0, 1.2, .46), (1.5, 1.4, .02)); A.box('mermer', (0, .3, .95), (2.2, .6, 1.0)); A.box('su', (0, .62, .95), (1.8, .02, .7)); A.box('kesme', (0, 3.3, 0), (3.0, .25, 1.3)); A.tube('pirinc', [(0, 1.1, .5), (0, 1.12, .75), (0, 1.0, .8)], .035, 6); A.pop()
    for i, (x, z) in enumerate(((8, 11), (11, 7.5), (4.5, 12.5))): A.lathe('ahsap', [(0, .74), (.5, .74), (.5, .7), (.05, .7), (.05, .04), (.28, 0), (0, 0)], (x, 0, z), 14); [bank(A, x + .95 * cos(q), z + .95 * sin(q), -q - pi / 2, 0, 1.0, 'ahsap') for q in (i, i + pi)]
    cami(A, -23, -16, .35)
    # arasta: karşılıklı iki sıra ahşap dükkân, ortada dar geçit
    TUR = ['yemeni', 'lokum', 'bakir', 'yemeni', 'kumas', 'baharat', 'yemeni', 'ahsap']; AD_ = ['YEMENİCİ', 'LOKUM', 'BAKIRCI', 'YEMENİ', 'DOKUMA', 'SAFRAN', 'KÖŞKER', 'TESTİ']
    for s, yw, xb in ((0, pi / 2, -8.6), (1, -pi / 2, -4.8), (2, pi / 2, 3.2), (3, -pi / 2, 7.0)):
        for i in range(7): t = (i * 3 + s * 2) % 8; dukkan(A, xb, -9.2 - i * 2.75, yw, 2.65, TUR[t], .03, 2.5, 2.4, i + s * 10, AD_[t] if (i + s) % 2 == 0 else None)
    for x0, x1 in ((-11.3, -8.4), (-5.0, 3.4), (6.8, 9.7)): A.push(tr(0, 0, 0)); A.push(ry(pi / 2)); besik(A, 7.7, 27.2, x0, x1, 2.62, .9 if x1 - x0 < 4 else 1.7, .45, alin='ahsap'); A.pop(); A.pop()
    # asma gölgeliği
    for q in np.arange(-9, -27, -3.6): A.tube('eski-ahsap', [(-8.5, 2.9, q), (-4.9, 2.9, q)], .05, 5); A.tube('eski-ahsap', [(3.3, 2.9, q), (6.9, 2.9, q)], .05, 5)
    han(A)
    # evler: sokakların iki yanında
    BO = boya; REN = ['siva', BO('#efe6d2'), 'siva', BO('#e6d8bd'), 'siva', BO('#f2ede0')]; dolu = [(-23, -16, 13), (CIN[0], CIN[1], 27), (0, -17, 14.5), (2, 5, 14), (KX, KZ, 18), (EVY[0], EVY[1], 9.5), (14, -14, 6)]; say = 0
    for ci, (P, w) in enumerate(EG):
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
        for yan in (-1, 1):
            q = 3.5 + 2 * (yan > 0)
            while q < s[-1] - 2:
                gw = r.uniform(7.4, 10.2); m = q + gw / 2; x, z = np.interp(m, s, P[:, 0]), np.interp(m, s, P[:, 1]); d = np.array([np.interp(m + .6, s, P[:, 0]) - x, np.interp(m + .6, s, P[:, 1]) - z]); d /= np.hypot(*d) + 1e-9; n_ = np.array([-d[1], d[0]]) * yan; der = r.uniform(7, 9); X, Z = x + n_[0] * (w / 2 + .5 + der / 2), z + n_[1] * (w / 2 + .5 + der / 2); q += gw + r.uniform(.5, 3.2)
                if any(math.hypot(X - a, Z - b) < c + 5.2 for a, b, c in dolu if c > 9) or any(math.hypot(X - a, Z - b) < c + 4.6 for a, b, c in dolu if c <= 9) or min(float(yolu(np.array(X + i * n_[0] * 0 + dx), np.array(Z + dz))) for i in (0,) for dx in (-3.6, 0, 3.6) for dz in (-3.6, 0, 3.6)) < .35: continue
                yaw = math.atan2(-n_[0], -n_[1]); on = V(X - n_[0] * der / 2, 0, Z - n_[1] * der / 2); y = z1(on[0], on[2]); dolu.append((X, Z, 4.4)); t = say % 6; kat = 3 if say % 3 else 2; c = [[(-gw * .34, gw * .34, .9)], [(-gw / 2, gw / 2, .7)], [(-gw * .46, -gw * .06, .8), (gw * .1, gw * .46, .8)], [(-gw / 2, gw / 2, .6), (-gw * .28, gw * .28, 1.2, 2)] if kat > 2 else [(-gw * .2, gw * .45, .9)], [(-gw * .45, gw * .12, .85)], [(-gw * .4, gw * .4, .8)]][t]
                if t == 3 and kat > 2: c = [(-gw * .3, gw * .3, 1.0)]
                konak(S_, X, Z, yaw, gw, der, kat, 2.75, y, 'moloz', REN[say % 6], c, (), ('ahsap', 'eski-ahsap', 'ahsap')[say % 3], say, 3.2, 1.6, .8, True, say % 4 == 1, kapix=(-1.2, 0, 1.5)[say % 3], sagir='n'); say += 1
    # Kaymakamlar Evi: gezilen konak
    konak(S_, EVY[0], EVY[1], -pi / 2, 12.4, 11.0, 2, 3.05, EVK, 'moloz', 'siva', [(-5.4, -.3, .9), (.3, 5.4, .9)], (), 'ahsap', 3, 2.5, 2.0, .9, 2, kh0=3.3, alt_pen=True)
    evici(I); levha(S_, *_ev(2.4, 0, 6.6)[::2], -pi / 2, EVK, 'KAYMAKAMLAR|EVİ')
    # uzak yamaç evleri
    f = lambda q: (lambda a, d: None if min(math.hypot(d * cos(a) - KX, d * sin(a) - KZ) - 30, float(yolu(np.array(d * cos(a)), np.array(d * sin(a)))) - 9) < 0 or abs(d * cos(a)) < 66 and abs(d * sin(a)) < 62 else (d * cos(a), d * sin(a)))(q.random() * 2 * pi, q.uniform(62, 230)); k = 0
    while k < 130:
        p = f(r)
        if p: evuzak(U, p[0], p[1], math.atan2(-p[0], -p[1]) + r.uniform(-.3, .3), r.uniform(8, 12), r.uniform(8, 10), r.choice((2, 3, 3)), 2.8, z1(*p), tohum=k); k += 1
    x, z = 92, 84; evuzak(U, x, z, .7, 6, 6, 1, 3.2, z1(x, z)); return {'carsi': A, 'sokak': S_, 'ic': I, 'uzak-ev': U}
def serp(r):
    L = [(11, 5.5, 9.2, 13, .95), (12, -11.5, 9, 9, 1), (13, CIN[0] - 6.5, CIN[1] + 1, 6, 1)]
    k = 0
    while k < 900:
        a = r.random() * 2 * pi; d = r.uniform(24, 520); x, z = d * cos(a), d * sin(a); k += 1
        if float(yolu(np.array(x), np.array(z))) < 11 or max(abs(x - CIN[0]) - 22, abs(z - CIN[1]) - 23) < 0 or max(abs(x + 10) - 34, abs(z + 6) - 26) < 0 or math.hypot(x - KX, z - KZ) < 16 or math.hypot(x - EVY[0], z - EVY[1]) < 11: continue
        L.append((r.choice((4, 5, 11, 12, 11, 7, 8, 10)), x, z, r.uniform(4.5, 11), r.uniform(.78, 1.05)))
    for _ in range(2600):
        x, z = r.uniform(-85, 62), r.uniform(-70, 72)
        if float(yolu(np.array(x), np.array(z))) < .6 or max(abs(x - 8) - 34, abs(z + 4) - 30) < 0 or math.hypot(x - EVY[0], z - EVY[1]) < 9 or max(abs(x - CIN[0]) - 20, abs(z - CIN[1]) - 21) < 0: continue
        L.append((r.choice(('ot', 'kuruot', 'cicek')), x, z, r.uniform(.25, .55), r.uniform(.8, 1.05)))
    return L
DURAK = [('meydan', 3, 0, 5), ('arasta', -6.7, 0, -14), ('cinci', CIN[0] - 4, 0, CIN[1] + 4), ('kopru', -19.6, 0, -6), ('kaymakamlar', *_ev(0, 0, 7.2)), ('taslik', *_ev(-1, 0, 1)), ('basoda', *_ev(-3, 3.3, 3.2)), ('gusul', *_ev(-3.2, 3.3, -2.4)), ('konak', -52, z1(-52, -34), -34)]
