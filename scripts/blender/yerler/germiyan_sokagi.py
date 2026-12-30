"""Germiyan Sokağı (Kütahya): taş zemin katlı, eliböğründeli, renkli sıvalı konaklar; içine girilen üç katlı Kent Tarihi Müzesi (Şapçızade ve Karaca konakları), bahçesinde çini aşamaları, çini müzesi odası.
Müzenin kat düzeni (kent tarihi, unutulan meslekler, konak yaşamı), bahçedeki çini bölümü ve cephe renkleri kaynaklara göredir (docs/YENILEME-EGE.md). Konakların sırası, oda planı, eşyalar, çeşme ve tepedeki kalenin biçimi temsilîdir. Kuzey -z."""
from konak_kit import *
RN = [boya(h, 'siva') for h in ('#eee8dc', '#5d79a3', '#e0cfa0', '#a8584a', '#f2ede2', '#6f88ad', '#d8c08a', '#b56a56')]; IS = [boya(h, 'siva') for h in ('#ebe4d5', '#dfe4e2', '#e9dcc0')]; CN = [boya(h, 'cini') for h in ('#2f6fa8', '#3f9aa0', '#d8e4ea')]
YOL = [([(-58, 14), (-42, 8), (-26, 6), (-10, 3), (6, 3), (22, 6), (38, 5), (54, -2)], 5.4), ([(-27, 6), (-30, -8), (-27, -22), (-32, -38)], 4.2), ([(23, 6), (27, 20), (24, 34), (30, 48)], 4.2)]
EG, yk_ = yolag(YOL); MX, MZ, MW, MD = 1.0, -7.7, 14.4, 13.0; MY = .1; KK, KH, HH = [3.45, 3.2], 3.2, 2.75   # müze konağı
BX, BZ = 15.4, -9.4   # müzenin bahçesi
YASAK = {'koyu', 'su'}; TAVAN = 60; ADIM = .18; GUNES = ((.52, .62, .58), 3.0, (1, .94, .84)); SINIR = [(-55, 24), (-55, -4), (-40, -36), (-22, -36), (-14, -22), (44, -20), (52, -10), (52, 14), (38, 46), (18, 46), (10, 20), (-40, 24)]
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); s = np.hypot(x, z); h = .35 * fgur(x * .03, z * .03, 0, 1) * np.clip((yk_(x, z) - 5) / 6, 0, 1); ka = np.hypot(x + 210, z + 190); h = h + 95 * yumusak(1.12 - ka / 175) * (.9 + .25 * fgur(x * .02, z * .02, 0, 3)); h = h + 60 * (.4 + fgur(x * .003, z * .003, 0, 4)) * yumusak((s - 260) / 380) + 420 * yumusak((s - 1500) / 1500) * (.5 + .6 * fgur(x * .0009, z * .0009, 0, 8)); m = np.maximum(np.abs(x - MX) - MW / 2 + .5, np.abs(z - MZ) - MD / 2 + .5); a = np.maximum(np.maximum(8 - x, x - 43), np.maximum(-21 - z, z + .8)); return h * np.clip((np.minimum(m, a) + 1) / 5, 0, 1) - .45 * (m < 0)
z1 = sf(zemin); BAS = (-48, z1(-48, 10.2), 10.2, -1.72); renk = akrenk(yk_, .35, .55, tas='#a89c86', kumr='#cbbd9e', dokut=CIMTON, yol_='#b9ab90', ot=('#6d8344', '#96955a'), uz=('#6f8450', 260, 300)); ARAZI = dict(cx=0, cz=0, yari=90, R=4000, n=300, mal='cim', isik=110)
ISIK = {'sokak': (4096, 28), 'yan': (4096, 24), 'muze': (3584, 30), 'ic': (4096, 34)}
Y_KAT = [MY, MY + KK[0], MY + KK[0] + KK[1]]; LAMBA = ic_lamba(MX, MZ, 0, 0, Y_KAT) + [(38.4, 2.7, -4.0, 60, (1, .92, .8), .3)]
EV = []
def diz(B, P, w, tohum, kisim=(0, 1), yan=(-1, 1)):
    """Yol boyunca konaklar: taş zemin, üstte sokağa taşan katlar"""
    r = random.Random(tohum); D = np.diff(P, axis=0); L = np.r_[0, np.cumsum(np.hypot(*D.T))]; n = tohum * 3
    for s in yan:
        t = L[-1] * kisim[0] + 1
        while t < L[-1] * kisim[1] - 4:
            g = r.uniform(7.4, 10.4); c = t + g / 2; i = min(int(np.searchsorted(L, c)) - 1, len(D) - 1); q = P[i] + D[i] * (c - L[i]) / (L[i + 1] - L[i]); u = D[i] / np.hypot(*D[i]); nn = np.array([-u[1], u[0]]) * s; d = r.uniform(8, 9.4); m = q + nn * (w / 2 + d / 2 + .12); K = [m + u * a * g / 2 + nn * b * d / 2 for a in (-1, 0, 1) for b in (-1, 0, 1)]
            if all(float(yk_(np.array(k[0]), np.array(k[1]))) > .02 for k in K) and all(math.hypot(m[0] - a, m[1] - b) > g * .46 + c_ for a, b, c_ in EV) and not any((MX - MW / 2 - .8 < k[0] < 44.5 and -24 < k[1] < 3) for k in K):
                EV.append((m[0], m[1], g * .5)); y = z1(*(m - nn * d / 2)); k = n % 6; kat = 3 if n % 3 == 0 else 2; C = [[(-g * .3, g * .3, .9)], [(-g / 2, g / 2, .6)], [(-g * .47, -g * .08, .85), (g * .08, g * .47, .85)], [(-g / 2, g / 2, .5), (-g * .24, g * .24, 1.05, 2)] if kat > 2 else [(-g * .25, g * .47, .9)], [(-g * .47, g * .1, .9)], [(-g * .22, g * .22, 1.0)]][k]
                konak(B, m[0], m[1], math.atan2(-nn[0], -nn[1]), g - .05, d, kat, 2.85, y, ('moloz', 'kirectasi')[n % 2], RN[(n * 3 + tohum) % 8], C, (), ('ahsap', 'koyuahsap', 'eski-ahsap')[n % 3], n + 7 * tohum, 1.2, 1.5, .95, True, n % 4 == 1, kapix=(-1.4, 0, 1.6)[n % 3], sagir='n', kh0=3.1); n += 1; t += g + (0 if r.random() < .7 else 1.6)
            else: t += 1.2
def sokak():
    B = Builder(); yolser(B, z1, EG[0][0], 5.7, 'arnavut', .05); diz(B, EG[0][0], 5.4, 1); y = z1(-19, 7)
    r = random.Random(3); P = EG[0][0]; L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    for i, t in enumerate(np.arange(6, L[-1] - 4, 9)):   # sokak lambaları ve saksılar
        k = int(np.searchsorted(L, t)) - 1; u = P[k + 1] - P[k]; u = u / np.hypot(*u); nn = np.array([-u[1], u[0]]) * (-1) ** i; a = P[k] + nn * 2.45
        if min(yakinlik(EG[j][0], np.array(a[0]), np.array(a[1]))[0] for j in (1, 2)) < 3.4: continue
        yy = z1(*a); B.lathe('demir', [(.14, 0), (.1, .3), (.045, .45), (.04, 3.0), (.08, 3.06)], (a[0], yy, a[1]), 10); B.lathe('isik-sari', [(.05, 3.08), (.13, 3.2), (.14, 3.42), (.05, 3.5)], (a[0], yy, a[1]), 8); B.lathe('demir', [(.17, 3.46), (.05, 3.66), (0, 3.74)], (a[0], yy, a[1]), 8); q = a + u * 1.1; B.lathe('seramik', [(.12, 0), (.2, .1), (.22, .36), (.19, .36), (.17, .3), (0, .3)], (q[0], yy, q[1]), 12); [B.lathe(boya(('#b8434a', '#d86a8a', '#5a7a3a')[j % 3], 'yaprak'), [(0, -.08), (.09, 0), (0, .1)], (q[0] + .1 * cos(j * 1.3), yy + .42 + .05 * (j % 3), q[1] + .1 * sin(j * 1.3)), 7) for j in range(8)]
    levha(B, -45.2, 5.8, .4, z1(-45.2, 5.8), 'GERMİYAN SOKAĞI|Kütahya'); return B
def yan():
    B = Builder(); [yolser(B, z1, EG[i][0], 4.5, 'arnavut', .044) for i in (1, 2)]; diz(B, EG[1][0], 4.2, 2, (.08, 1)); diz(B, EG[2][0], 4.2, 3, (.08, 1))
    # yan sokağın sonunda çinili çeşme
    x, z = -30.6, -33.4; B.push(yercer(x + 0, z - 1.8, .1, z1(x, z))); B.box('kirectasi', (0, 1.7, 0), (3.2, 3.4, .8)); o = dict(x0=-.85, x1=.85, y0=.5, y1=1.7, b='sivri'); soveler(B, 'mermer', o, .2, .46, alt=False); B.face(CN[0], [(-.85, .5, .42), (.85, .5, .42)] + [(q, ust(o, q), .42) for q in kenar(o)[::-1]], toward=V(0, 1, 99)); B.box(CN[1], (0, 3.0, .42), (2.6, .34, .04)); B.box('mermer', (0, .28, .85), (2.4, .56, .9)); B.box('su', (0, .57, .85), (2.0, .02, .6)); B.tube('pirinc', [(0, 1.15, .42), (0, 1.17, .68), (0, 1.05, .72)], .03, 7); besik(B, -1.7, 1.7, -.5, .6, 3.4, .5, .25); B.pop(); return B
def muze():
    """Kent Tarihi Müzesi dışı, bahçesindeki çini bölümü ve çini müzesi odası"""
    B = Builder(); a = MW / 2; konak(B, MX, MZ, 0, MW, MD, 3, KH, MY, 'kirectasi', RN[4], [(-a, -2.6, .9), (2.6, a, .9), (-2.3, 2.3, 1.3, 2)], (), 'ahsap', 5, .9, 2.0, 1.0, 2, False, kh0=KK[0], sagir=''); B.push(tr(MX, MY, MZ + MD / 2)); B.box('kesme', (0, -.12, .5), (2.4, .24, 1.0)); B.box('ahsap', (0, 2.72, .06), (3.2, .5, .06)); B.face('yazi:KENT TARİHİ MÜZESİ', [(-1.5, 2.5, .1), (1.5, 2.5, .1), (1.5, 2.94, .1), (-1.5, 2.94, .1)], [(0, .2), (1, .2), (1, .8), (0, .8)], toward=V(0, 1, 99)); B.pop()
    for x in np.arange(-a + .5, a, 1.7):   # eliböğründeler
        if abs(x) > 2.5: B.box('ahsap', (MX + x, MY + KK[0] - .42, MZ + MD / 2 + .42), (.12, .12, 1.15), (-.72, 0, 0))
    y = z1(BX, BZ) + .05; x0, x1, zz0, zz1 = MX + a + .1, 31.5, -20.5, -1.4; yatay(B, 'doseme', [(x0, zz0), (x1, zz0), (x1, zz1), (x0, zz1)], y)
    for (p, q) in (((x0, zz1), (13.6, zz1)), ((16.4, zz1), (x1, zz1)), ((x1, zz1), (x1, -2.2)), ((x1, -5.8), (x1, zz0)), ((x1, zz0), (x0, zz0))): M, l = cerceve(p, q, y); B.push(M); B.box('moloz', (l / 2, 1.0, -.2), (l + .2, 2.2, .4)); B.box('kiremit', (l / 2, 2.16, -.2), (l + .4, .12, .7)); B.pop()
    [B.box('kesme', (x, y + 1.4, zz1 - .2), (.5, 2.9, .6)) for x in (13.5, 16.5)]; B.box('kesme', (15, y + 2.98, zz1 - .2), (3.9, .36, .7))
    # çini aşamaları: çark, kurutma, fırın, boyama
    sx = 24.6; B.push(tr(sx, y, -18.0)); [B.box('ahsap', (p, 1.35, q), (.18, 2.7, .18)) for p in (-6.4, -2.2, 2.2, 6.4) for q in (-1.9, 1.9)]; B.box('ahsap', (0, 2.76, 0), (13.4, .16, 4.2)); besik(B, -6.7, 6.7, -2.2, 2.2, 2.85, 1.0, .3, alin='ahsap')
    B.lathe('eski-ahsap', [(.5, .1), (.5, .2), (.07, .22), (.07, .82), (.2, .84), (.2, .88), (0, .88)], (-5.0, 0, .5), 20); B.lathe(boya('#a56a4a', 'seramik'), [(.1, .88), (.15, .98), (.17, 1.12), (.1, 1.26), (.12, 1.32), (.1, 1.32), (.08, 1.26), (0, 1.0)], (-5.0, 0, .5), 18); manken(B, -5.0, -.1, 0, '#6a7a8a', '#4a4038', 'fes', otur=True, kol=1.2); B.box('eski-ahsap', (-5.0, .26, -.15), (.5, .5, .36))
    [B.box('ahsap', (-1.4, .7 + .5 * j, -1.5), (2.4, .05, .5)) for j in range(3)]; [B.box('ahsap', (-1.4 + e * 1.2, .9, -1.5), (.06, 1.8, .5)) for e in (-1, 1)]; [B.lathe(boya('#cbb8a0', 'seramik') if j < 2 else 'beyaz', [(.05, 0), (.06, .02), (.15, .09), (.14, .09), (.04, .03), (0, .03)] if (i + j) % 2 else [(.05, 0), (.1, .1), (.08, .22), (.04, .27), (.05, .32), (0, .3)], (-2.35 + .32 * i, .73 + .5 * j, -1.5), 14) for i in range(7) for j in range(3)]
    B.lathe('tugla', [(1.1, 0), (1.1, 1.3), (.85, 1.9), (.4, 2.25), (.25, 2.3), (.25, 3.9), (.32, 3.95), (.32, 4.1), (.18, 4.1)], (2.2, 0, -.7), 20); B.box('koyu', (2.2, .62, .36), (.6, .8, .16)); B.box('isik-sari', (2.2, .32, .42), (.44, .12, .08)); soveler(B, 'kesme', dict(x0=1.88, x1=2.52, y0=.2, y1=1.0, b='kemer'), .14, .5, alt=False)
    masa_(B, 5.0, .3, 0, 2.2, .8); manken(B, 5.0, -.35, 0, '#8a5a6a', '#3f4a5a', 'tulbent', otur=True, kol=1.6); B.box('eski-ahsap', (5.0, .26, -.4), (.5, .5, .36)); [B.lathe(CN[2] if i % 2 else CN[0], [(.06, .78), (.09, .8), (.2, .86), (.19, .86), (.06, .81), (0, .81)], (4.2 + .42 * i, 0, .35), 18) for i in range(5)]; [B.lathe(CN[(i + 1) % 2], [(.1, .812 + .005 * k), (.05, .816 + .005 * k)], (4.2 + .42 * i, 0, .35), 12) for i in range(5) for k in (0,)]; B.pop()
    levha(B, 18.4, -14.6, .3, y, 'ÇİNİ|çamurdan fırına'); B.lathe('mermer', [(1.5, 0), (1.5, .5), (1.6, .54), (1.6, .64), (1.3, .64), (1.28, .2), (0, .2)], (15, y, -9), 8); B.lathe('su', [(1.29, .5), (0, .5)], (15, y, -9), 8); B.lathe('mermer', [(.16, .2), (.1, .9), (.4, 1.05), (.42, 1.12), (.06, 1.1), (0, 1.3)], (15, y, -9), 12); [bank(B, *q, y) for q in ((12, -9, pi / 2), (20, -6.6, 0), (20, -11.6, pi))]
    # Sıtkı Olçar Çini Müzesi: tek odalı, duvarları çinili
    ox, oz = 38.4, -4.0; oy = z1(33, -4) + .06; yolser(B, z1, np.array([(31.0, -4.0), (33.6, -4.0), (35.2, -4.0)]), 3.0, 'doseme', .055); bina(B, ox, oz, 0, 8.6, 8.4, 3.5, oy, {'w': [(8.4 / 2, 1.5, .02, 2.2, 'kemer')], 's': [(q, 1.0, 1.0, 1.4, 'duz') for q in (2.4, 6.2)]}, .5, RN[1], IS[0], 'parke', 3.4, 1.6, 'kesme'); B.push(tr(ox, oy, oz)); r = random.Random(9)
    for i in range(6):
        for j in range(3): c = CN[(i + j) % 3]; x = -3.2 + i * 1.28; B.push(tr(x, 1.05 + j * .78, -3.68)); B.box(boya('#f1ede2', 'siva'), (0, 0, .01), (1.0, .66, .03)); B.lathe(c, [(.29, 0), (.29, .03), (.2, .05), (0, .05)], (0, 0, .025), 24, (pi / 2, 0, 0)); [B.lathe(CN[(i + j + 1) % 3] if k % 2 else boya('#b8443a', 'cini'), [(.05, 0), (.045, .012), (0, .014)], (.17 * cos(k * pi / 4), .17 * sin(k * pi / 4), .07), 8, (pi / 2, 0, 0)) for k in range(8)]; B.pop()
    vitrin(B, -1.4, .2, 0, 0, 2.0, 1.0, .8, [CN[0], CN[1], 'beyaz'], 'kup', 3); vitrin(B, 1.8, .2, 0, 0, 2.0, 1.0, .8, [CN[2], CN[0], 'kirmizi'], 'kase', 5); B.pop(); levha(B, 34.6, -6.9, -pi / 2 + .5, z1(34.6, -6.9), 'ÇİNİ MÜZESİ|Sıtkı Olçar'); levha(B, MX - 3.0, MZ + MD / 2 + 1.0, .2, z1(MX - 3, 0), 'KENT TARİHİ|MÜZESİ'); return B
def tarih(k):
    def f(B, W, D, yan):
        Y_ = (('FRİGLER', 'ROMA ÇAĞI'), ('GERMİYAN|BEYLİĞİ', 'OSMANLI'), ('KURTULUŞ|SAVAŞI', '1912'), ('ÇİNİ KENTİ', 'KÜTAHYA'))[k]; e = 1 if k % 2 == 0 else -1; z = -e * (D / 2 - .02); [pano(B, q * W * .24, z, 0 if e > 0 else pi, t, 1.5, 1.15) for q, t in zip((-1, 1), Y_)]; vitrin(B, 0, 0, 0, 0, 2.0, 1.0, .8, ['seramik', 'tugla', 'bakir', 'beyaz'], ('kup', 'kase', 'tablet', 'kup')[k], k + 2); hali_(B, 0, e * D * .3, 2.2, 1.2, 'kilim')
    return f
def meslek(t): return lambda B, W, D, yan: (tezgah(B, t, W, D, yan), pano(B, -yan * (W / 2 - .02), D * .06, yan * pi / 2, {'bakir': 'BAKIRCI', 'demir': 'DEMİRCİ', 'semer': 'SEMERCİ', 'kundura': 'KUNDURACI'}[t], .9, .7, 1.7) if 0 else None)
def basoda(B, W, D, yan): sedir(B, 0, D / 2 - .4, pi, W - .2, 'kirmizi'); sedir(B, yan * (W / 2 - .4), -.4, -yan * pi / 2, D - 1.6, 'kirmizi', tohum=1); hali_(B, 0, 0, W * .6, D * .5); B.lathe('pirinc', [(0, .42), (.42, .42), (.45, .48), (.4, .45), (0, .44)], (0, 0, .1), 20); B.lathe('eski-ahsap', [(.3, 0), (.24, .2), (.3, .42), (0, .42)], (0, 0, .1), 8); [B.lathe('beyaz', [(0, .45), (.03, .45), (.045, .51), (.035, .51), (0, .47)], (.2 * cos(q), 0, .1 + .2 * sin(q)), 8) for q in (0, 1.6, 3.1, 4.7)]; manken(B, .5 * -yan, D / 2 - .5, pi, '#6a4a3a', '#3a3a44', 'fes', otur=True); manken(B, yan * .9, D / 2 - .5, pi, '#4a5a4a', '#4a4038', 'fes', otur=True)
def gelin(B, W, D, yan): yatak(B, yan * (W / 2 - 1.0), D / 2 - 1.3, 0 if 0 else pi, 1.6, ort='#b03f52'); hali_(B, -.3, -.2, W * .5, D * .4); manken(B, -yan * .6, -.4, yan * .4, '#b0303f', '#b0303f', 'tulbent'); B.lathe(boya('#b0303f', 'bez'), [(.42, 0), (.34, .5), (.22, .95)], (-yan * .6, 0, -.4), 18); B.box(KOYU, (.6 * yan, .3, -D / 2 + .5), (1.3, .6, .6)); B.box('altin', (.6 * yan, .5, -D / 2 + .81), (.2, .2, .02)); duvarhali(B, -.9 * yan, -D / 2 + .02, 0, 1.2, 1.6, 'nakis' if 0 else 'kilim', .6)
def mutfak(B, W, D, yan): B.box('moloz', (0, .4, D / 2 - .5), (W * .5, .8, .9)); B.box('moloz', (0, 2.2, D / 2 - .4), (W * .5, .9, .8)); [B.box('moloz', (s * W * .22, 1.2, D / 2 - .4), (.3, 1.2, .8)) for s in (-1, 1)]; B.lathe('bakir', [(.1, .82), (.26, .9), (.3, 1.1), (.24, 1.18), (0, 1.18)], (0, 0, D / 2 - .5), 16); B.lathe('ahsap', [(.7, .3), (.72, .36), (0, .36)], (0, 0, -.2), 24); [B.lathe('bakir', [(0, .37), (.16, .37), (.2, .44), (.17, .4), (0, .39)], (.3 * cos(q), 0, -.2 + .3 * sin(q)), 14) for q in (0, 2.1, 4.2)]; [kup(B, -yan * 0 + yan * (W / 2 - .5), -D / 2 + .6 + .75 * q, 0, .8, .3) for q in range(2)]; manken(B, -.2, D / 2 - 1.25, 0 if 0 else 0, '#7a6a9a', '#5a4a5a', 'tulbent', kol=.8)
def dokuma(B, W, D, yan): tezgah_dokuma(B, 0, -D * .1, 0); dolap(B, 0, D / 2 - .3, pi, 1.8, 2.0); kiyafet(B, -yan * 1.3, D * .22, yan * pi / 2, '#7a2f3f', '#3f5a4a', etek=True)
def tezgah_dokuma(B, x, z, yaw, mat='hali'):
    """Dik halı tezgâhı: iki yan direk, iki merdane, çözgü ipleri, yarısı dokunmuş halı"""
    B.push(yercer(x, z, yaw)); [B.box('eski-ahsap', (s * 1.05, 1.1, 0), (.16, 2.2, .2)) for s in (-1, 1)]; [B.box('eski-ahsap', (s * 1.05, .06, .1), (.2, .12, .8)) for s in (-1, 1)]; [B.cyl('eski-ahsap', (0, q, 0), .09, 2.1, 10, (0, 0, pi / 2)) for q in (.35, 2.05)]; B.box(mat, (0, .72, .03), (1.7, .72, .03)); [B.box(BEZ, (-.84 + 1.68 * i / 40, 1.55, .03), (.008, .96, .008)) for i in range(41)]; B.box('ahsap', (0, .34, .75), (1.6, .08, .3)); [B.box('ahsap', (s * .7, .16, .75), (.08, .32, .26)) for s in (-1, 1)]; [B.lathe(boya(('#8a2f34', '#2f4f7a', '#c9a24e', '#3f6a4a')[i], 'bez'), [(0, -.07), (.07, 0), (0, .07)], (-.5 + .33 * i, 2.3, .1), 9) for i in range(4)]; B.pop()
def ic():
    B = Builder(); OD = {(0, -1, 1): tarih(0), (0, 1, 1): tarih(1), (0, -1, -1): tarih(2), (0, 1, -1): tarih(3), (1, -1, 1): meslek('bakir'), (1, 1, 1): meslek('demir'), (1, -1, -1): meslek('semer'), (1, 1, -1): meslek('kundura'), (2, -1, 1): basoda, (2, 1, 1): gelin, (2, -1, -1): mutfak, (2, 1, -1): dokuma}
    B.push(tr(MX, 0, MZ)); Y = konak_ic(B, MW, MD, KK, HH, IS, OD, MY); hali_(B, -.8, 4.2, 1.6, 2.6, 'kilim', y=MY + .02); [pano(B, -2.2 + .02, .4, pi / 2, t, 1.3, .9, Y[f] + 1.6) for f, t in enumerate(('KENT TARİHİ', 'UNUTULAN|MESLEKLER', 'KONAK|YAŞAMI'))]; B.push(tr(0, Y[2], 0)); sedir(B, 0, MD / 2 - .28 - .4, pi, 4.0, 'kirmizi'); hali_(B, -.8, 3.4, 2.0, 1.6, 'kilim'); B.pop(); B.pop(); return B
def uzak():
    U = Builder(); r = random.Random(12); K = []
    for i in range(6000):
        if len(K) > 430: break
        a = r.uniform(0, 2 * pi); R_ = 52 + abs(r.gauss(0, 130)); x, z = R_ * cos(a) * 1.2, R_ * sin(a); y = z1(x, z)
        if (-64 < x < 60 and -42 < z < 54) or any(abs(x - p) < 12.5 and abs(z - q) < 11.5 for p, q in K) or y > 40: continue
        K.append((x, z)); evuzak(U, x, z, r.choice((0, pi / 2)) + r.uniform(-.2, .2), r.uniform(8.5, 13), r.uniform(8, 10), r.choice((2, 2, 3, 3)), 2.9, y, 'moloz', r.choice(RN), i)
    for i in range(16):   # tepedeki kale: yuvarlak kulelerin sıklığı Kütahya Kalesi'ni andırır
        q = i * 2 * pi / 16; x, z = -210 + 46 * cos(q), -190 + 34 * sin(q); y = z1(x, z); U.lathe('moloz', [(4.4, -6), (4.2, 11), (4.6, 11.2), (4.6, 12.4), (0, 12.4)], (x, y, z), 12); p = q + 2 * pi / 16; x2, z2 = -210 + 46 * cos(p), -190 + 34 * sin(p); M, l = cerceve((x, z), (x2, z2), (y + z1(x2, z2)) / 2); U.push(M); U.box('moloz', (l / 2, 2, 0), (l, 16, 2.2)); U.pop()
    minare(U, 'krem', 70, -96, z1(70, -96), 26, 1.2, 3.4, 6); U.box('kesme', (56, z1(56, -98) + 5, -98), (24, 12, 20)); [U.lathe('kursun', [(5.4, 0), (4.6, 2.4), (2.6, 4.2), (0, 4.9)], (56 + a, z1(56, -98) + 11, -98 + b), 20) for a, b in ((-5.5, 0), (5.5, 0))]; return U
def model():
    EV.clear(); return {'sokak': sokak(), 'yan': yan(), 'muze': muze(), 'ic': ic(), 'uzak-kent': uzak()}
def serp(r):
    L = [(10, 24.5, -7.8, 7, .95), (12, 11.4, -18.6, 5, .95), (12, 29.2, -13.4, 5, 1)]
    for _ in range(3000):
        x, z = r.uniform(-62, 60), r.uniform(-44, 52); (float(yk_(np.array(x), np.array(z))) > .5 and not (-8 < x < 45 and -22 < z < 3) and all(math.hypot(x - a, z - b) > c * 1.5 for a, b, c in EV)) and L.append((r.choice(('ot', 'ot', 'kuruot', 'cicek')), x, z, r.uniform(.2, .45), r.uniform(.85, 1.05)))
    for _ in range(420):
        x, z = r.uniform(-240, 220), r.uniform(-240, 200); ((abs(x) > 62 or z < -44 or z > 54) and math.hypot(x + 210, z + 190) > 62) and L.append((r.choice((11, 10, 12, 7, 5)), x, z, r.uniform(5, 10), .92))
    return L
DURAK = [('sokak', -40, z1(-40, 7.6), 7.6), ('cumba', -14, z1(-14, 3.7), 3.7), ('muze', 1, z1(1, 1.6), 1.6), ('tarih', -2.6 + MX - 1.6, MY, MZ + 2.9), ('meslek', MX - 3.6, Y_KAT[1], MZ + 2.9), ('konak', MX - 3.4, Y_KAT[2], MZ + 2.9), ('cini', 22, z1(BX, BZ) + .05, -14.6), ('usta', 37, z1(33, -4) + .08, -3.0)]
