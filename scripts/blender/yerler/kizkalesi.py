"""Kızkalesi (Mersin, Erdemli): kıyıdan yaklaşık 600 m açıkta deniz kalesi; batı duvarı boyunca kemerli galeri, sekiz burç, avluda şapel kalıntısı ve sarnıç; karşı kıyıda Korykos kara kalesi.
Kaynak: docs/YENILEME-AKDENIZ.md. Sur çizgisi hava fotoğraflarına bakılarak ve 192 m çevre uzunluğuna uydurularak çizildi; burç boyları, avludaki temeller ve sarnıcın biçimi temsilîdir. Kuzey (kıyı) = -z."""
from akd_kit import *
YC = 5.2; YASAK = {'koyu', 'deniz', 'su'}; TS = boya('#d6c6a4', 'kesme'); T2 = boya('#cbb994', 'moloz'); IC = boya('#c9b48c', 'moloz')
P = [(-28, -20), (-28, 24), (30, 24), (35, 4), (22, -16), (0, -26)]; YOL = [([(-14.2, -21), (-14.6, -26), (-13, -32), (-12, -37)], 3.2)]; EG, yk_ = yolag(YOL); SR = (-10, -3)
BAS = (-12, 1.2, -44, pi); SINIR = [(-14, -59), (-9.6, -59), (-9, -38), (6, -36), (32, -24), (44, 4), (40, 34), (-34, 34), (-38, -24), (-16, -36)]
ISIK = {'sur': (3072, 28), 'avlu': (2560, 28), 'kaya': (1536, 20)}; GUNES = ((.5, .62, .6), 3.1, (1, .94, .83)); TAVAN = 200
LAMBA = [(SR[0], YC - 2.2, SR[1], 80, (1, .88, .7), .25), (SR[0], YC - 2.2, SR[1] + 3, 50, (1, .88, .7), .25)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); d = cokuz(x, z, P); a = np.arctan2(z, x); w = 11 + 5 * np.exp(-((a - .75) / .5) ** 2) + 3 * fgur(np.cos(a) * 2, np.sin(a) * 2, 0, 4); t = np.clip((d - 1.5) / w, 0, 1.6); kay = 1.5 * np.abs(fgur(x * .16, z * .16, 0, 3)) + .8 * fgur(x * .45, z * .45, 0, 5); h = (YC - .5) * (1 - t) ** 1.0 * (t < 1) - 5 * np.clip(t - 1, 0, .6) + kay * np.clip(d / 4, 0, 1) * (t < 1.35)
    yd = yk_(x, z); k = yumusak((1.6 - yd) / 2.2) * (d > -2); h = h * (1 - k) + np.interp(-z, [21, 25.6, 37, 41], [YC - .03, YC - .08, 1.0, -.6]) * k; h = np.where(d < -.4, YC, np.where(d < 1.4, np.maximum(h, YC - .9), h))
    kk = -z - 575 + 26 * np.sin(x * .006) + 40 * fgur(x * .004, 0, 0, 8); kara = -7 + 9.5 * yumusak(kk / 60) + yumusak((kk - 160) / 1500) * (190 + 110 * fgur(x * .002, z * .002, 0, 9)); return np.maximum(np.maximum(h, -7), kara)
z1 = sf(zemin); araziKes = lambda x, z: mahzenkes(x, z, *SR)
_r = akrenk(yk_, .2, .35, tas='#c3b491', kumr='#a39a80', uz=('#5f7346', 700, 400))
def renk(x, z, y, ny): d = cokuz(x, z, P); return karis(_r(x, z, y, ny), linr('#bcae8c'), yumusak((d + .5) / 1.5) * (np.hypot(x, z) < 90) * .85)
ARAZI = dict(cx=0, cz=-2, yari=62, R=3000, n=300, mal='cim', isik=70)
def pen(L, ara, w=.95, y=1.5, h=1.0, kac=(), b='kemer'): n = max(1, int(L / ara)); return [dict(x0=L * (i + .5) / n - w / 2, x1=L * (i + .5) / n + w / 2, y0=YC + y, y1=YC + y + h, b=b, k=8) for i in range(n) if i not in kac]
def yarik(B, x, z, yaw, y, h=1.1, w=.16):
    """Burçtaki mazgal yarığı: ince söve ve koyu iç"""
    B.push(yercer(x, z, yaw, y)); B.box('koyu', (0, h / 2, .012), (w, h, .02), skip='k'); [B.box(TS, (s * (w / 2 + .1), h / 2, .02), (.2, h + .3, .06)) for s in (-1, 1)]; B.box(TS, (0, h + .1, .02), (w, .2, .06)); B.box(TS, (0, -.1, .02), (w, .2, .06)); B.pop()
def sur():
    B = Builder(); h = [7.2, 6.2, 6.4, 6.6, 6.0, 6.4]; f = lambda *_: YC
    for i in range(6):
        a, b = P[i], P[(i + 1) % 6]; L = math.dist(a, b); O = pen(L, 5.4, y=1.5 if i else 5.3, h=.7 if not i else 1.0)
        if i == 5: O = [dict(x0=13.0, x1=15.6, y0=YC, y1=YC + 2.3, b='kemer', k=16)] + [o for o in pen(L, 5.4) if o['x1'] < 12 or o['x0'] > 17]
        surd(B, z1, a, b, 1.8, h[i], O, i in (0, 1), 11 + i, TS if i in (0, 5) else T2, TS, 5, .3 if i > 1 else .12, (YC, YC))
        if i == 5: M, _ = cerceve(a, b); B.push(M); soveler(B, 'kesme', O[0], .38, .1, alt=False); B.box('mermer', (14.3, YC + 4.35, .06), (1.5, .8, .12)); [B.box(boya('#8f8775', 'mermer'), (14.3 - .02 * (k % 2), YC + 4.62 - .14 * k, .125), (1.2 - .1 * (k % 3), .035, .01)) for k in range(5)]; B.pop()
    for i, (x, z, r, hh, t, yaw) in enumerate(((30.4, 24.4, 4.0, 14.5, 'kare', 0), (-28.6, 24.6, 3.4, 10.4, 'kare', 0), (1, 24.8, 2.6, 9.6, 'kare', 0), (-28.8, 1.5, 2.2, 9.0, 'yuvarlak', 0), (-28.4, -20.4, 4.7, 8.2, 'yuvarlak', 0), (0, -26.4, 3.0, 7.0, 'yuvarlak', 0), (22.4, -16.6, 4.3, 8.4, 'yuvarlak', 0), (35.4, 4, 3.2, 8.0, 'kare', -.35))):
        burcd(B, z1, x, z, r, hh, t, yaw, TS if t == 'kare' else T2, TS, 6, hh > 9, 30 + i, YC)
        if t == 'kare':
            for k in range(4):
                q = yaw + k * pi / 2; c, s = math.sin(q), math.cos(q)
                for y in ([4, 8.5, 11.5] if hh > 12 else [6.8]): (cokuz(np.array(x + c * (r + 1)), np.array(z + s * (r + 1)), P) > 0 or y > 7.4) and yarik(B, x + c * r, z + s * r, q, YC + y)
        else: [yarik(B, x + (r + .02) * math.sin(q), z + (r + .02) * math.cos(q), q, YC + 3.6) for q in [math.atan2(x, z) + e for e in (-.7, 0, .7)]]
    # batı galerisi
    xa, xb, za, zb = -26.2, -22.1, -14.0, 22.2; ue = YC + 5.0; L = zb - za; n = 11; w = L / n; O = [dict(x0=w * (i + .5) - 1.18, x1=w * (i + .5) + 1.18, y0=YC, y1=YC + 2.35, b='kemer', k=14) for i in range(n)]; B.push(cerceve((xb + .75, zb), (xb + .75, za))[0]); duv2(B, TS, L, YC - .3, ue, .75, O, esik=False, uclar=False); [B.box(TS, (w * i, YC + 2.38, -.375), (.95 if 0 < i < n else .5, .16, .95)) for i in range(n + 1)]; B.pop()
    tonoz(B, IC, xa, xb, za, zb, YC + 2.5, 'kemer', 14); yatay(B, DS, [(xa - .1, za), (xb + .75, za), (xb + .75, zb), (xa - .1, zb)], ue); yatay(B, DS, [(xa, za), (xb + .75, za), (xb + .75, zb), (xa, zb)], YC + .03)
    for z, s, OO in ((za, -1, [dict(x0=1.25, x1=2.85, y0=YC, y1=YC + 2.1, b='kemer', k=10)]), ): B.push(cerceve((xb + .75, za), (xa - .1, za))[0]); o = [dict(q, x0=q['x0'] + .75, x1=q['x1'] + .75) for q in OO]; duv2(B, TS, xb - xa + .85, YC - .3, ue, .7, o, esik=False); B.pop()
    [B.box(TS, (xb + .55, ue + .28, z), (.4, .56, 2.9)) for z in np.arange(za + 1.6, zb - 3.2, 3.1)]; basamak(B, (xb + .75, 21.2, ue), (-11.6, 21.2, YC), 1.9, KS, .25, 5, True)
    for i in (3, 7): B.box(TS, (xa + .5, YC + .25, za + w * (i + .5)), (.9, .5, 1.8))
    bayrak(B, 22.4, YC + 7.6, -16.6, 7, 3.0, .3); return B
def avlu():
    B = Builder(); r = random.Random(4); y = YC
    # şapel kalıntısı: apsisi doğuda, taban döşemesi ve alçak duvarlar
    x, z = 11, 1; B.push(yercer(x, z, -pi / 2, y)); f = lambda *_: 0.0   # yerel +z batı (giriş), -z doğu (apsis)
    for a, b, h in (((-3.6, -6), (-3.6, 6), 1.5), ((3.6, 6), (3.6, -6), 2.2), ((-3.6, 6), (-1.0, 6), 1.0), ((1.0, 6), (3.6, 6), .8)): M, L = cerceve(a, b); B.push(M @ tr(0, 0, .3)); hs = [h * r.uniform(.6, 1.25) for _ in range(12)]; duv2(B, T2, L, -.5, lambda q: float(np.interp(q, np.linspace(0, L, 12), hs)), .6, adim=.7); B.pop()
    for i in range(14):
        a, b = pi * i / 14, pi * (i + 1) / 14; H = 2.4 + .8 * math.sin(i * .5); q = lambda t, R: (R * cos(t), -6 - R * math.sin(t))
        for R, s in ((2.3, 0), (2.9, 99)): B.face(T2, [(q(a, R)[0], -.4, q(a, R)[1]), (q(b, R)[0], -.4, q(b, R)[1]), (q(b, R)[0], H, q(b, R)[1]), (q(a, R)[0], H, q(a, R)[1])], toward=V(q(a, s)[0], 0, q(a, s)[1]))
        B.face(TS, [(q(a, 2.3)[0], H, q(a, 2.3)[1]), (q(b, 2.3)[0], H, q(b, 2.3)[1]), (q(b, 2.9)[0], H, q(b, 2.9)[1]), (q(a, 2.9)[0], H, q(a, 2.9)[1])], toward=V(0, 99, 0)); B.face(T2, [(*q(b, 2.3)[:1], 0, q(b, 2.3)[1]), (q(b, 2.9)[0], 0, q(b, 2.9)[1]), (q(b, 2.9)[0], 3.5, q(b, 2.9)[1]), (q(b, 2.3)[0], 3.5, q(b, 2.3)[1])], toward=V(*q(b + 1, 2.6)[:1], 1, q(b + 1, 2.6)[1])) if i == 13 and False else None
    [B.box(T2, (s * 3.25, .6, -6.1), (1.3, 2.4 if s > 0 else 1.8, .6)) for s in (-1, 1)]; B.face('mermer-doseme', [(2.3 * cos(pi * i / 14), .16, -6 - 2.3 * math.sin(pi * i / 14)) for i in range(15)], toward=V(0, 99, -7)); B.box('mermer-doseme', (0, .08, -5.4), (6.6, .16, 1.3)); B.face('img:mozaik', [(-3.3, .035, 5.7), (3.3, .035, 5.7), (3.3, .035, -4.75), (-3.3, .035, -4.75)], [(0, 0), (.99, 0), (.99, .99), (0, .99)], toward=V(0, 99, 0)); B.box('mermer', (0, .55, -6.6), (1.1, .8, .6)); [kolon(B, 'mermer', s * 1.9, q, 0.03, 3, .17, 'korint', True, kir=hh) for s, q, hh in ((-1, 2.4, .9), (1, 2.4, 1.6), (-1, -1.4, .5), (1, -1.4, .7))]; B.pop()
    mahzen(B, SR[0], SR[1], YC - 4.55, z1, ustm=TS, ic=boya('#c9a98c', 'siva')); B.box('tas', (SR[0], YC - .13, SR[1] + 12.0), (2.8, .28, .9))
    for a, b, w, d, k, t in ((20, 14, 9, 7, 2, 3), (6, 15.5, 8, 6, 1, 5), (24, 2, 6, 8, 1, 8), (-6, -14.6, 7, 5, 1, 9)): temel(B, z1, a, b, .1 * (t % 3), w, d, .9, k, T2, t, YL)
    # işlik: ezme teknesi, ağırlık taşı
    B.push(yercer(-2, 13, .3, y)); B.cyl(KS, (0, .25, 0), 1.1, .6, 28); B.lathe(KS, [(1.1, .55), (1.1, .8), (.9, .8), (.85, .6), (0, .58)], (0, 0, 0), 28); B.cyl(KS, (.45, 1.1, 0), .55, .32, 24, (pi / 2, 0, 0)); B.box(KS, (2.3, .4, .3), (1.0, .9, .8)); B.pop()
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if cokuz(np.array(a), np.array(b), P) < -3.4 and math.hypot(a - 11, b - 1) > 9.5 and not (abs(a + 10) < 4.5 and -9 < b < 10) and a > -19 and b < 18.5 and math.hypot(a + 14, b + 19) > 5 else None)(q.uniform(-20, 32), q.uniform(-22, 18)), 46, 5, (TS, KS, 'mermer'), .24)
    levha(B, -9.6, -17.6, pi - .2, YC, 'KIZKALESİ|Korykos deniz kalesi'); bank(B, 16.5, -9.5, .6, YC); return B
def kaya():
    B = Builder(); r = random.Random(6)
    for i in range(330):
        a = r.uniform(0, 6.283); R = r.uniform(26, 58); x, z = R * cos(a) + 2, R * math.sin(a) * .8 - 1; d = float(cokuz(np.array(x), np.array(z), P))
        if d < 2.6 or d > 18 or float(yk_(np.array(x), np.array(z))) < 1.4 or (abs(x + 12) < 4 and z < -34): continue
        q = r.uniform(.5, 2.0) * (1.25 if d > 7 else .8); y = z1(x, z); (y > -2.2) and kayac(B, 'kayalik' if i % 3 else boya('#cbbd9c', 'kayalik'), x, y - .15 * q, z, q, q * r.uniform(.45, .8), i, 9)
    # iskele (tahta aralarının altında sürekli taban: yürüme ağı aralıklardan düşmesin)
    B.box('koyuahsap', (-12, .955, -47.5), (2.9, .02, 20.5))
    for z in np.arange(-57.6, -37.4, .42): B.box('eski-ahsap', (-12, 1.0, z), (3.0, .07, .37))
    [B.box('eski-ahsap', (-12 + s * 1.2, .88, -47.5), (.16, .18, 20.4)) for s in (-1, 1)]; [B.lathe('eski-ahsap', [(.13, -6), (.12, 1.9 if k % 2 == 0 else .9), (0, 1.95 if k % 2 == 0 else .95)], (-12 + s * 1.55, 0, -57 + k * 3.1), 10) for s in (-1, 1) for k in range(7)]
    [tekne(B, *q) for q in ((-16.4, -50, pi / 2 + .1, .05, 7, '#2f6f8f', False, True), (-8.2, -54, pi / 2 - .06, .05, 6, '#a63a2f'), (18, -62, .5, .05, 6, '#d9b23a'), (-60, -80, 2, .05, 9, '#3f7d53', False, True))]; return B
def uzak():
    U = Builder(); suduzlem(U, 0.0); KX = 190; g = lambda a, b: max(1.0, z1(a, b))
    for a, b, h in (((KX - 45, -590), (KX + 45, -590), 9), ((KX + 45, -590), (KX + 45, -668), 9), ((KX + 45, -668), (KX - 45, -668), 10), ((KX - 45, -668), (KX - 45, -590), 9), ((KX - 30, -604), (KX + 30, -604), 13), ((KX + 30, -604), (KX + 30, -654), 13), ((KX - 30, -654), (KX - 30, -604), 13)): surd(U, g, b, a, 2.5, h, [], True, 3, TS, TS, 6, .5)
    for x, z in ((KX - 45, -590), (KX + 45, -590), (KX, -590), (KX + 45, -630), (KX - 45, -630), (KX - 30, -604), (KX + 30, -604), (KX, -604)): burcd(U, g, x, z, 5, 15, 'kare', 0, TS, TS, 7, True, 2)
    r = random.Random(3)
    for i in range(150):   # kıyıdaki oteller ve evler
        x = r.uniform(-640, 110) if i % 4 else r.uniform(260, 700); z = -640 - abs(r.gauss(0, 1)) * 130; y = z1(x, z)
        if y < 1.2 or abs(x - KX) < 70: continue
        k = r.choice((2, 3, 4, 5, 6, 8)); w, d = r.uniform(11, 22), r.uniform(10, 15); U.push(yercer(x, z, r.uniform(-.25, .25), y)); m = r.choice(('beyaz', 'krem', 'siva', 'beyaz')); U.box(m, (0, k * 1.5 - 1, 0), (w, k * 3 + 2, d)); [U.box(boya('#7f97a3', 'gri'), (0, 1.7 + 3 * j, d / 2 + .02), (w * .86, 1.3, .05), skip='k') for j in range(k)]; [U.box('beyaz', (0, 3 * j, d / 2 + .5), (w * .9, .16, 1.0)) for j in range(1, k)]; U.box('gri', (w * .2, k * 3 + .8, 0), (3, 1.6, 3)); U.pop()
    return U
def model(): return {'sur': sur(), 'avlu': avlu(), 'kaya': kaya(), 'uzak-kiyi': uzak()}
def serp(r):
    L = [(k, x, z, h, .95) for k, x, z, h in ((12, 26, 9, 5.5), (12, -5, 18, 4.6), (12, 14, -8.6, 5), (7, 22, 19.5, 2.2), (7, -17.6, -15, 2), (7, 3, 6.5, 1.6), (7, 28, -4, 2.2), (15, 13, 19.4, 1.8), (12, -17, 12, 4.4))]
    for _ in range(900):
        x, z = r.uniform(-22, 33), r.uniform(-24, 23); (float(cokuz(np.array(x), np.array(z), P)) < -2.4 and x > -20.6 and math.hypot(x - 11, z - 1) > 8 and not (abs(x + 10) < 3.4 and -8 < z < 10) and z < 20) and L.append((r.choice(('kuruot', 'ot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .48), r.uniform(.85, 1.05)))
    for _ in range(520):
        x, z = r.uniform(-700, 750), -625 - abs(r.gauss(0, 1)) * 220; y = z1(x, z); (y > 1.5 and abs(x - 190) > 60) and L.append((r.choice((10, 14, 12, 5, 11, 10)), x, z, r.uniform(7, 13), .9))
    return L
DURAK = [('kiyi', -12, 1.05, -44), ('kapi', -13.2, z1(-13.2, -29), -29), ('sarnic', -10, YC - 3.5, 1.6), ('sapel', 2.6, YC, 1), ('avlu', 14, YC, 10.5), ('galeri', -24, YC, 4), ('surustu', -24, YC + 5, 10), ('kule', 25, YC, 18.6)]
