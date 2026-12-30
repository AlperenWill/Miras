"""Afrodisias (Aydın, Geyre): Tetrapylon, Afrodit Tapınağı ve sonraki kilise, iki ucu kapalı stadyum, meclis binası, havuzlu Güney Agora, tiyatro ve üç katlı Sebasteion.
Yapı ölçüleri kaynaktan (docs/YENILEME-EGE.md). Yapıların yönü ve sırası gerçektekine benzer; aralar kısaltılmıştır. Hangi sütunun ayakta olduğu, kabartmaların konusu ve ev kalıntıları temsilîdir. Kuzey -z, doğu +x."""
from akd_kit import *
MM = [boya(h, 'mermer') for h in ('#cbc5b8', '#bcb6a9', '#b0ada6', '#c4bba8')]; M0, M1, M2, M3 = MM; MV = boya('#a9b0b6', 'mermer'); TK = boya('#c4bca9', 'kirectasi'); TM = boya('#b3a48a', 'moloz'); ZE = boya('#cbc6ba', 'mermer-doseme'); TP = boya('#c4b28c', 'toprak'); OT = boya('#c9bda2', 'kirectasi')
ADIM = .3; YASAK = {'koyu'}; TAVAN = 300; GUNES = ((.5, .62, .52), 3.1, (1, .94, .83)); LAMBA = []; GECIR = {'yesil'}
ISIK = {'tetrapylon': (3072, 28), 'tapinak': (4096, 26), 'stadyum': (4096, 20), 'meclis': (3072, 26), 'agora': (3072, 24), 'tiyatro': (3584, 24), 'sebasteion': (4096, 28)}
SX, SZ, SY = -22, -176, -5.0; RA, LA = 15.0, 113.0; NS = 22; RS, HS, PO = .63, .40, 1.1; RD = RA + 1.0 + NS * RS + .6   # stadyum: arena yarı genişliği, düz bölümün yarı boyu
TIY = Tiyatro(66, 196, pi / 2, -.6, 11.0, [27, 6], RS=.68, HS=.42, PO=1.4, asa=.1); MEC = Tiyatro(-4, 8, 0, 0, 5.2, [12], RS=.74, HS=.40, PO=.9, asa=.02)
HX, HW, HZ0, HZ1 = 6, 13.0, 86, 90   # havuz: orta, yarı genişlik
HU = (-68, 78, 104)   # havuz x0, x1, orta z
BAS = (102, 0, -66, pi / 2 - .12); SINIR = [(110, -90), (110, -46), (98, -30), (150, 36), (150, 84), (112, 92), (112, 236), (52, 240), (34, 214), (20, 150), (-84, 134), (-84, 40), (-66, -20), (-66, -112), (-160, -138), (-160, -216), (114, -216), (114, -138), (70, -112)]
YOL = [([(106, -66), (80, -64), (54, -61), (34, -58)], 4.6), ([(54, -61), (30, -84), (4, -104), (-10, -138), (-20, -142)], 3.4), ([(34, -58), (14, -36), (4, -14), (-4, 24)], 3.4), ([(-4, 24), (-6, 48), (-10, 72), (10, 86)], 4), ([(10, 86), (44, 88), (84, 98), (98, 130), (100, 176), (94, 196)], 4), ([(54, -61), (50, -20), (46, 30), (48, 60)], 5), ([(44, 88), (46, 72), (48, 60)], 4)]; EG, yk_ = yolag(YOL)
def sd(x, z): return np.hypot(np.maximum(np.abs(x - SX) - LA + 0, 0), np.abs(z - SZ))   # stadyum eksenine uzaklık
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); h = (.22 * fgur(x * .05, z * .05, 0, 1) + .06 * fgur(x * .5, z * .5, 0, 2)) * yumusak((yk_(x, z) + .5) / 4)
    for X, Z, a, b in ((-30, -56, 34, 20), (-4, 10, 20, 22), (5, 104, 82, 27), (100, 63, 50, 13), (62, -60, 12, 12)): h = h * yumusak((np.maximum(np.abs(x - X) - a, np.abs(z - Z) - b) + 4) / 6)
    kc = np.hypot((x - 40), (z - 200) * .8); h = h + 15 * yumusak((62 - kc) / 40); h = TIY.zemin(h, x, z, 6, 40, 2); on_ = (x > 66) & (x < 120) & (np.abs(z - 196) < 42); h = np.where(on_ & (np.hypot(x - 66, z - 196) > TIY.R1 + 2), -.6 * yumusak((120 - x) / 14) , h); h = np.where((x < 82) & (np.hypot(x - 66, z - 196) < 13.4), -.8, h); h = MEC.zemin(h, x, z, .1, 13, 0)
    d = sd(x, z); top = SY + PO + NS * HS; oturma = SY + np.interp(d, [RA, RA + .01, RA + 1.0, RD], [0, PO, PO, PO + NS * HS]) - .8 * ((d > RA - .4) & (d < RD + .2)); sev = top - .25; k = yumusak((RD + 13 - d) / 10); dis = sev * k + h * (1 - k); h = np.where(d < RD, oturma, np.where(d < RD + 13, dis, h))
    hv = np.maximum(np.maximum(HU[0] - x, x - HU[1]), np.abs(z - HU[2]) - HW); h = np.where(hv < 0, -1.6, h)
    R = np.hypot(x, z); sog = yumusak((x - 500) / 2400); return h + yumusak((R - 700) / 2200) * (120 + 760 * sog) * np.clip(.5 + .9 * fgur(x * .0013, z * .0013, 0, 7), .05, 2)
z1 = sf(zemin); renk = akrenk(yk_, None, .55, ot=('#758343', '#ada05e'), dokut=CIMTON, yol_='#cbb88f', uz=('#6b7d47', 260, 420)); ARAZI = dict(cx=0, cz=0, yari=235, R=3400, n=400, mal='cim', isik=215)
TL = RD + 5 - RA; TB = TL + 13   # tünelin ve açık rampanın boyu
araziKes = lambda x, z: (np.abs(z - SZ) < 2.6) & (np.abs(x - SX) > LA + RA + 1) & (np.abs(x - SX) < LA + RA + TB)
def basamakli(B, cx, cz, yaw, X, Z, n, y=0, h=.27, t=.36, mat=None):
    """Çepeçevre basamaklı taban; üst yarı ölçüler X, Z"""
    B.push(yercer(cx, cz, yaw, y)); [B.box((mat or MM)[k % len(mat or MM)], (0, h * (k + .5) - .12, 0), (2 * (X + t * (n - 1 - k)), h + .24, 2 * (Z + t * (n - 1 - k)))) for k in range(n)]; B.pop(); return y + h * n
def tetrapylon():
    B = Builder(); cx, cz = 62, -60; y = basamakli(B, cx, cz, 0, 8.4, 7.4, 3); H, r = 8.2, .46; XS, ZS = (-6.6, -2.7, 2.7, 6.6), (-5.6, -1.75, 1.75, 5.6)
    for i, x in enumerate(XS):
        for j, z in enumerate(ZS):
            kir = 3.0 if (i, j) in ((1, 0),) else None
            if i == 3 and not kir: kolon(B, M0, cx + x, cz + z, y, H, r * .8, 'korint', True, False, 16, gov=MV); burgu(B, MV, cx + x, cz + z, y + .42, y + H - 1.0, r * 1.02)
            else: kolon(B, M0, cx + x, cz + z, y, H, r, 'korint', True, True, 18, gov=(M0, MV, M1)[i], kir=kir)
    for x, yw in ((XS[3], pi / 2), (XS[2], -pi / 2), (XS[0], -pi / 2)):   # cepheler: ortası kemerli kırık alınlık
        B.push(yercer(cx + x, cz, yw, y)); on = x != XS[2]; [sacak(B, M0, *sorted((s * 6.1, s * 1.3)), H, r) for s in (-1, 1)]; yy = H + r * 4.2
        kemer(B, M0, -1.35, 1.35, H + .02, H + 1.55, r * 1.7, r * .85, 'kemer', .42, ayak=False)
        for s in (-1, 1): kesit(B, M1 if on else M2, [(s * 6.3, yy), (s * 1.75, yy), (s * 1.75, yy + 2.05), (s * 2.1, yy + 2.15)], -.3, .3); [B.push(tr(s * 4.2, yy + 1.18, 0) @ rz(-s * .445)), B.box(M0, (0, .16, 0), (4.95, .3, 1.35)), B.box(M0, (0, .38, 0), (5.05, .16, 1.6)), B.pop()]
        if on: B.push(tr(0, 0, .3)); [kabart(B, M0, 3.2, 1.6, 44, 26, [(s * .15 + s * .2 * i, .12 + .02 * i, s * .3 + s * .22 * i, .5 + .1 * (i % 2), .07, .05, .13) for i in range(5)], True) for s in ()]; B.pop()
        B.pop()
    for z in ZS: B.push(yercer(cx, cz + z, 0, y)); [sacak(B, M0, a, b, H, r, uc=False) for a, b in ((XS[0], XS[1]), (XS[2], XS[3])) if not (a == XS[0] and z == ZS[0])]; B.pop()
    levha(B, 76, -55.6, 1.1, z1(76, -55.6), 'TETRAPYLON|16 sütunlu kapı'); r_ = random.Random(3)
    for i in range(9):   # girlandlı lahitler: yol boyunca
        x, z = 100 - i * 3.6 + (i > 4) * 1.5, -75.5 - .3 * i; yy = z1(x, z); lahit(B, x, z, .06 * (i % 3), yy, 2.2, MM[i % 4], i % 3 != 1, .3 * (i % 2)); B.push(yercer(x, z, .06 * (i % 3), yy)); [B.tube(M0, [(-1.0 + q * .67 + .335 - .3 * cos(t), .92 - .26 * math.sin(t), .53) for t in np.linspace(0, pi, 8)], .055, 6) for q in range(3)]; [B.lathe(M0, [(0, 0), (.09, .02), (.09, .06), (0, .08)], (-1.0 + q * .67, .92, .5), 10, (pi / 2, 0, 0)) for q in range(4)]; B.pop()
    bloklar(B, z1, lambda q: (lambda a, b: (a, b) if float(yk_(np.array(a), np.array(b))) > 1 and max(abs(a - cx) - 10, abs(b - cz) - 9) > 0 and b > -73 else None)(q.uniform(40, 108), q.uniform(-88, -46)), 46, 5, MM, .42); return B
def tapinak_():
    B = Builder(); cx, cz = -30, -56; y = basamakli(B, cx, cz, 0, 16.4, 10.1, 2, 0, .26); ara = 2.58; h, r = 9.4, .52
    T8 = {(0, 3): 1, (0, 4): 1, (0, 5): 1, (0, 6): 1, (0, 7): 1, (7, 3): 1, (7, 4): 1, (7, 5): 1, (7, 8): 1, (7, 9): 1, (0, 10): 1, (0, 11): 1, (7, 1): 1, (0, 1): 1}   # ayakta kalan on dört sütun
    tapinak(B, cx, cz, pi / 2, y, 8, 13, ara, h, r, M0, 0, 0, 'ion', True, lambda i, j: 't' if (i, j) in T8 else 'k' if (i in (0, 7) and (i + 2 * j) % 3 == 0) else 'y', False)
    yatay(B, ZE, [(cx - 16.3, cz - 10), (cx + 16.3, cz - 10), (cx + 16.3, cz + 10), (cx - 16.3, cz + 10)], y + .012)
    # kiliseye çevrilince: dış duvarlar, doğuda apsis
    yduv(B, (cx - 24, cz + 14), (cx + 20, cz + 14), 3.2, 1.0, [(8, 1.6, 2.3, 0, 0, 'duz'), (30, 1.6, 2.3, 0, 0, 'duz')], TK, None, 0, 3, 1.6, TK, TM); yduv(B, (cx + 20, cz - 14), (cx - 24, cz - 14), 2.6, 1.0, [(14, 1.6, 2.2, 0, 0, 'duz')], TK, None, 0, 4, 1.4, TK, TM); yduv(B, (cx - 24.06, cz - 13.94), (cx - 24.06, cz + 13.94), 4.0, 1.0, [(14, 2.4, 3.2, 0, 0, 'duz'), (6, 1.6, 2.4, 0, 0, 'duz'), (22, 1.6, 2.4, 0, 0, 'duz')], TK, None, 0, 5, 1.2, M1, TM)
    n = 16; q = lambda t, R: (cx + 20 + R * cos(t), cz + R * math.sin(t))
    for i in range(n): a, b = -pi / 2 + pi * i / n, -pi / 2 + pi * (i + 1) / n; H = .6 + .62 * (3 + round(1.4 * math.sin(i * .55) ** 2 * 2)); B.push(cerceve(q(a, 7.4), q(b, 7.4))[0]); L = math.dist(q(a, 7.4), q(b, 7.4)); B.box(TK, (L / 2, H / 2 - .5, .55), (L + .32, H + 1, 1.1)); B.pop()
    for s in (-1, 1): yduv(B, *(((cx + 20.06, cz + 13.94), (cx + 20.06, cz + 7.6)) if s > 0 else ((cx + 20.06, cz - 7.6), (cx + 20.06, cz - 13.94))), 2.4, 1.0, [], TK, None, 0, 8 + s, 1.2, TK, TM)
    levha(B, cx + 26, cz + 16.8, .8, z1(cx + 26, cz + 16.8), 'AFRODİT|TAPINAĞI'); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if abs(b - cz) > 15.6 or a < cx - 25.5 else None)(q.uniform(-62, 0), q.uniform(-78, -34)), 60, 7, MM, .45); return B
def stadyum_():
    """İki ucu yuvarlak, kapalı stadyum: 22 sıra; yanlardan biraz toprağa oturur"""
    B = Builder(); r = random.Random(9); m = 22; nl = 58; A = np.linspace(-pi / 2, pi / 2, m + 1)
    yol = [((-LA + 2 * LA * i / nl, 1), (0, 1)) for i in range(nl)]; P = []
    for i in range(nl): P.append(((-LA + 2 * LA * i / nl, 0), (0, 1)))
    for a in A[::-1]: P.append(((LA, 0), (cos(a), math.sin(a))))
    for i in range(1, nl): P.append(((LA - 2 * LA * i / nl, 0), (0, -1)))
    for a in A[::-1]: P.append(((-LA, 0), (-cos(a), -math.sin(a))))
    P.append(P[0]); B.push(tr(SX, SY, SZ)); g = lambda p, R, y: (p[0][0] + p[1][0] * R, y, p[0][1] + p[1][1] * R); s = 0
    for k, (p, q) in enumerate(zip(P, P[1:])):
        l = math.dist(g(p, RA + 7, 0), g(q, RA + 7, 0)); uc = abs(g(p, RA, 0)[2] + g(q, RA, 0)[2]) / 2 < 1.95 and abs(p[0][0]) == LA; ic_ = V((p[0][0] + q[0][0]) / 2, 0, 0); N = NS if (float(gur(k * .13, 2.1)) > -.55 or uc) else NS - 2 - int(3 * abs(float(gur(k * .4, 7))))
        F = lambda R0, y0, R1_, y1, mt, t: B.face(mt, [g(p, R0, y0), g(q, R0, y0), g(q, R1_, y1), g(p, R1_, y1)], [(s, y0 if R0 == R1_ else R0), (s + l, y0 if R0 == R1_ else R0), (s + l, y1 if R0 == R1_ else R1_), (s, y1 if R0 == R1_ else R1_)], toward=t)
        i0 = 0
        if uc: i0 = 9   # tünelin üstü
        else: F(RA, -.3, RA, PO, OT, ic_); F(RA, PO, RA + 1, PO, ZE, V(0, 999, 0))
        if uc: F(RA + 1 + 9 * RS, PO + 2.4, RA + 1 + 9 * RS, PO + 9 * HS, OT, ic_)
        for i in range(i0, N): R = RA + 1 + i * RS; h = PO + i * HS; F(R, h, R, h + HS, OT, ic_); F(R, h + HS, R + RS, h + HS, OT, V(0, 999, 0))
        R = RA + 1 + N * RS; h = PO + N * HS; F(R, h, RD + .5, h, TK, V(0, 999, 0)); F(RD + .5, h - 2.4, RD + .5, h, TM, V(*g(p, 999, 0))); s += l
        if k % 4 == 0 and not uc:   # ışınsal merdiven
            for i in range(N): R = RA + 1 + i * RS; c = g(p, R - .16, PO + i * HS + HS / 4); B.push(tr(*c) @ ry(math.atan2(p[1][0], p[1][1]))); B.box(OT, (0, 0, 0), (.9, HS / 2, .33)); B.pop()
    # uçlardaki tüneller
    for s_ in (-1, 1):
        B.push(tr(s_ * (LA + RA), 0, 0) @ ry(s_ * pi / 2)); L = TL; w = 1.95   # yerel +z dışa
        yt = lambda q, e=2.7: z1(SX + s_ * (LA + RA + q), SZ + e) - SY; yz = lambda q: float(np.interp(q, [L, TB], [0, yt(TB + .3, 0)])); X = [-.4] + list(np.linspace(3, L, 5)) + list(np.linspace(L, TB, 9))[1:]
        for a, b in zip(X, X[1:]):
            B.face(ZE if b <= L else DS, [(-w, yz(a) + .01, a), (w, yz(a) + .01, a), (w, yz(b) + .01, b), (-w, yz(b) + .01, b)], toward=V(0, 999, a))
            for e in (-1, 1):
                ha, hb = (2.0, 2.0) if b <= L else (yt(a, e * 2.9) + .25, yt(b, e * 2.9) + .25); B.face(TK, [(e * w, yz(a) - .5, a), (e * w, yz(b) - .5, b), (e * w, hb, b), (e * w, ha, a)], toward=V(0, 1, (a + b) / 2))
                if b > L: B.face(ZE, [(e * w, ha, a), (e * w, hb, b), (e * 2.75, hb, b), (e * 2.75, ha, a)], toward=V(0, 999, a)); B.face(TK, [(e * 2.75, ha - 1.2, a), (e * 2.75, hb - 1.2, b), (e * 2.75, hb, b), (e * 2.75, ha, a)], toward=V(e * 99, ha, a))
        for e in (-1, 1):
            B.box(OT, (e * 2.45, PO / 2 - .2, .5), (1.0, PO + .44, 1.04)); [B.box(OT, (e * 2.55, (PO + (i + 1) * HS) / 2 - .2, 1.0 + (i + .5) * RS), (1.2, PO + (i + 1) * HS + .44, RS)) for i in range(9)]; B.box(TK, (e * 2.35, yt(TB, e * 2.7) - .35, TB + .02), (.82, 1.3, .3))
        tonoz(B, TK, -w, w, RD - RA - 9.6, L, 2.0, 'kemer', 12); kemer(B, TK, -w, w, 1.9, 3.95, .7, RD - RA - 9.0, 'kemer', .5, ayak=False)
        H = yt(L, 0) + .7; M_ = tr(0, 0, L + .02); B.push(M_ @ tr(-2.75, 0, 0)); duv2(B, TK, 5.5, 1.99, H, .8, [dict(x0=.8, x1=4.7, y0=1.99, y1=3.95, b='kemer', k=12)], ZE, esik=False); B.pop()
        Q = np.linspace(RD - RA + .3, L - .7, 5); [B.face('cim', [(-2.75, yt(a, -2.7) , a), (2.75, yt(a, 2.7), a), (2.75, yt(b, 2.7), b), (-2.75, yt(b, -2.7), b)], toward=V(0, 999, a)) for a, b in zip(Q, Q[1:])]; B.pop()
    silindir(B, TK, LA - 6, 0, 0, 13.6, lambda a: 1.0 if cos(a) < .55 and abs(math.sin(a)) > .2 else .06, .8, 40) if False else None; B.pop()
    levha(B, -10, -138.4, .0, z1(-10, -138.4), 'STADYUM|262 metre'); return B
def meclis():
    B = Builder(); T = MEC; T.ciz(B, M1, ZE, TK, 6, 48, 0, 3, 2, True, mz=.7); cx, cz = T.cx, T.cz; R = T.R1 + 1.6
    for i in range(26): a, b = pi * i / 26, pi * (i + 1) / 26; q = lambda t: (cx + (R + 1.0) * cos(t), cz - (R + 1.0) * math.sin(t)); M, L = cerceve(q(a), q(b)); H = 6.6 + .62 * round(1.5 * float(gur(i * .35, 6))); B.push(M); B.box(TK, (L / 2, H / 2 - .5, -.5), (L + .06, H + 1, 1.0)); B.pop()
    B.push(yercer(cx, cz, 0, 0)); [B.face(TK, [P for P in ((T.R1 * cos(a), T.H, -T.R1 * math.sin(a)), (T.R1 * cos(b), T.H, -T.R1 * math.sin(b)), ((R + .1) * cos(b), T.H, -(R + .1) * math.sin(b)), ((R + .1) * cos(a), T.H, -(R + .1) * math.sin(a)))], toward=V(0, 999, 0)) for a, b in ((pi * i / 26, pi * (i + 1) / 26) for i in range(26))]; B.pop()
    yatay(B, ZE, [(cx - 6.4, cz - .5), (cx + 6.4, cz - .5), (cx + 6.4, cz + 7.2), (cx - 6.4, cz + 7.2)], .014)
    # sahne: alçak kürsü, arkasında heykelli duvar
    zs = cz + 7.2; B.box(MV, (cx, .5, zs + 1.2), (17, 1.0, 2.6)); profil_ = [(-.1, .0), (.14, .0), (.14, .2), (.02, .3), (.02, .8), (.14, .9), (.14, 1.0), (-.1, 1.0)]; B.push(tr(cx, 0, zs - .1) @ ry(pi)); profil(B, M0, -8.5, 8.5, profil_); B.pop(); [basamak(B, (cx + s * 8.6, zs + 1.4, 1.0), (cx + s * 10.6, zs + 1.4, .02), 1.8, M1, .2) for s in (-1, 1)]
    M, L = cerceve((cx + 9.2, zs + 3.2), (cx - 9.2, zs + 3.2)); B.push(M); tasust(B, (TK, TK, M1), L, 3.9, yikik(5.0, 1.1, .5, 3), 1.0, .5, 1.3, 3); nisduv(B, TK, L, -.5, 3.9, 1.0, [dict(x0=L / 2 + d - w / 2, x1=L / 2 + d + w / 2, y0=1.0, y1=3.2, b='duz', **({'kor': .6} if w < 1.4 else {})) for d, w in ((-7, 1.2), (-3.6, 1.5), (0, 1.8), (3.6, 1.5), (7, 1.2))], TK, M1, TM, adim=1.2); B.pop()
    for i, d in enumerate((-8.2, -5.4, -1.9, 1.9, 5.4, 8.2)): kolon(B, M0, cx + d, zs + 2.4, 1.0, 4.2, .26, 'korint', True, True, 14, gov=MV, kir=None if i in (1, 2, 4) else 1.6 + .3 * i)
    for d in (-7, 7): B.push(yercer(cx + d, zs + 3.0, pi, 1.0)); B.box(M0, (0, .2, 0), (.9, .4, .7)); B.push(tr(0, .4, 0)); heykel(B, M0, ayakta(((.2, .12, .15), (-.05, -.1, .1)), True, d < 0), .05, puruz=.008); B.pop(); B.pop()
    yatay(B, ZE, [(cx - 14, zs + 4.2), (cx + 14, zs + 4.2), (cx + 14, zs + 13), (cx - 14, zs + 13)], .02); cadde(B, z1, (cx - 13, zs + 12), (cx + 13, zs + 12), 2.9, 4.8, .3, 'dtttbk.dtt', M1, tur='ion', y=.02)
    # heykel işliği: yarım kalmış heykeller
    wx, wz = 30, 4; temel(B, z1, wx, wz, 0, 12, 10, 1.3, 1, TK, 5, TP)
    for i, (a, b, k) in enumerate(((-3.4, 2.2, 0), (-.8, 2.8, 1), (2.2, 1.4, 2), (3.8, 3.0, 0))):
        yy = z1(wx + a, wz + b) + .05; B.push(yercer(wx + a, wz + b, .4 * i, yy)); B.box(MM[i], (0, .3, 0), (1.0, .8, .8))
        if k == 0: B.box(MM[i], (0, 1.25, -.05), (.8, 1.1, .6)); B.push(tr(0, .9, .1)); heykel(B, MM[i], [((0, .3, 0), (0, .75, 0), .3, .33), ((0, .9, .02), (0, 1.12, 0), .14, .16), ((-.4, .7, 0), (-.42, .3, .1), .12, .1)], .05, puruz=.03); B.pop()
        elif k == 1: B.push(tr(0, .7, 0)); heykel(B, MM[i], ayakta(((-.2, .3, .2), (.1, -.05, .12)), False, True), .05, puruz=.01); B.pop()
        else: B.push(tr(0, .74, 0)); heykel(B, MM[i], [((0, 0, 0), (0, .25, 0), .24, .16), ((0, .4, 0), (0, .5, .02), .2, .22)], .04, puruz=.015); B.pop()
        B.pop()
    levha(B, cx + 16.5, zs + 9, .5, z1(cx + 16.5, zs + 9), 'MECLİS|BİNASI'); levha(B, wx - 7.4, wz + 7, .3, z1(wx - 7.4, wz + 7), 'HEYKEL|İŞLİĞİ'); return B
def agora():
    B = Builder(); x0, x1, zc = HU; w = HW; r = random.Random(4)
    # havuz: iki sıra mermer basamak, içinde ince su
    [B.box(M1 if k else M2, c, s) for k in (0, 1) for c, s in (((5, -.3 - .45 * k - .4, zc - w - .1 + .55 * k + .4 - .8), (x1 - x0 + 1.4, 1.7 - .9 * k + (.8 if k else 0), .9)), ((5, -.3 - .45 * k - .4, zc + w + .1 - .55 * k - .4 + .8), (x1 - x0 + 1.4, 1.7 - .9 * k + (.8 if k else 0), .9)))] if False else None
    for s in (-1, 1):
        B.box(M1, (5, -.62, zc + s * (w + .1)), (x1 - x0 + 1.6, 1.4, .8)); B.box(M2, (5, -1.0, zc + s * (w - .65)), (x1 - x0 + .2, 1.1, .8)); X = x0 - .1 if s < 0 else x1 + .1; B.box(M1, (X, -.62, zc), (.8, 1.4, 2 * w - .6)); B.box(M2, (X - s * .75, -1.0, zc), (.8, 1.1, 2 * w - 2.0))
    B.box(boya('#8f8a78', 'tas'), (5, -1.35, zc), (x1 - x0, .1, 2 * w)); B.face('su', [(x0 + .2, -.72, zc - w), (x1 - .2, -.72, zc - w), (x1 - .2, -.72, zc + w), (x0 + .2, -.72, zc + w)], [(0, 0), (36, 0), (36, 6), (0, 6)], toward=V(0, 999, zc))
    [palmiye(B, x0 + 8 + i * 9.6 + r.uniform(-1.4, 1.4), zc + s * (w + 5 + r.uniform(-.7, .7)), z1(0, zc + s * 18), r.uniform(6, 10.5), i * 2 + (s > 0)) for i in range(15) for s in (-1, 1)]
    for z, d in ((zc - w - 10, 'ttttsbk.dttttskd.k'), (zc - w - 14.4, 'dk.dsttdkb.d')): cadde(B, z1, (x0 + 4, z), (x1 - 4, z), 3.2, 5.4, .34, d, M0, tur='ion', y=.0); 
    cadde(B, z1, (x1 - 4, zc + w + 10), (x0 + 4, zc + w + 10), 3.2, 5.4, .34, 'dkdtttbd.kd.sttk', M1, tur='ion', y=.0)
    # Tiberius Galerisi'nin maskeli frizi
    M, L = cerceve((22, 82.5), (31, 82.5)); 
    for q in range(3):
        B.push(yercer(18 + q * 3.7, 83.2, 0, z1(18 + q * 3.7, 83.2))); B.box(M1, (0, .35, -.4), (3.4, .9, 1.0)); B.box(M0, (0, 1.2, -.45), (3.3, .85, .8)); B.box(M1, (0, 1.72, -.35), (3.5, .2, 1.1)); K = []
        for i in range(3):
            c = -1.08 + i * 1.08; K += [(c, .36, c, .46, .15, .17, .16), (c, .3, c, .32, .1, .1, .17), (c, .42, c, .36, .02, .03, .22), (c - .05, .27, c + .05, .27, .025, .025, .2), (c - .07, .45, c - .05, .45, .02, .02, -.05), (c + .07, .45, c + .05, .45, .02, .02, -.05)] + [(c + .18 * cos(t), .46 + .17 * math.sin(t), c + .2 * cos(t + .3), .46 + .18 * math.sin(t + .3), .05, .045, .15) for t in np.linspace(-.5, pi + .3, 9 if (i + q) % 2 else 6)]
            K += [(c + .54 + .4 * cos(t), .52 - .26 * math.sin(t), c + .54 + .4 * cos(t + .35), .52 - .26 * math.sin(t + .35), .06, .06, .1) for t in np.linspace(.15, pi - .5, 7)] if i < 2 else []
        B.push(tr(0, .8, -.045)); kabart(B, M0, 3.3, .8, 110, 30, K); B.pop(); B.pop()
    levha(B, 34, 87, .3, z1(34, 87), 'GÜNEY AGORA|havuzlu meydan'); return B
def tiyatro_():
    B = Builder(); T = TIY; T.ciz(B, M1, ZE, TK, 9, 72, .2, 6, 3, True); B.push(yercer(T.cx, T.cz, T.yaw, T.y))   # yerel +z = doğu (sahne)
    yatay(B, ZE, [(16, 0), (16, 13), (-16, 13), (-16, 0)] + [(-11.3 * cos(pi * i / 24), -11.3 * math.sin(pi * i / 24)) for i in range(25)], .03); z = 12.6; n = 6; [B.cyl(M0, (-10.5 + i * 4.2, 1.35, z), .34, 2.7, 18) for i in range(n)]; B.box(M1, (0, 2.95, z + .3), (23.4, .5, 1.5)); profil(B, M0, -11.7, 11.7, [(z - .5, 2.7), (z - .35, 2.7), (z - .3, 3.05), (z - .55, 3.1), (z - .55, 3.2), (z - .5, 3.2)][::1]) if False else None; B.box(ZE, (0, 3.24, z + 2.0), (23.6, .1, 5.0)); B.push(tr(0, 0, z + 4.3) @ tr(11.8, 0, 0) @ ry(pi)); tasust(B, (TK, TK, TM), 23.6, 4.0, yikik(5.4, 1.4, .5, 4), 1.1, .55, 1.4, 4); nisduv(B, TK, 23.6, -.4, 4.0, 1.1, [dict(x0=q - .8, x1=q + .8, y0=0, y1=2.4, b='kemer') for q in (3.6, 8.4, 15.2, 20)], TK, M1, TM, adim=1.3); B.pop()
    for i, d in enumerate((-9.6, -6.9, -2.2, 2.2, 6.9, 9.6)): kolon(B, M0, d, z + 3.2, 3.28, 4.4, .27, 'ion', True, True, 14, kir=None if i in (1, 2, 3) else 1.2 + .3 * i)
    [B.box(TK, (s * 12.3, 1.4, z + 2.0), (1.0, 3.6, 5.6)) for s in (-1, 1)]
    zm = 34; yatay(B, ZE, [(-17, 20.5), (17, 20.5), (17, 47), (-17, 47)], .03); silindir(B, M1, 0, zm, 0, 2.0, .7, .35, 26); B.pop(); f = T.dunya
    for a, b, d in (((-15, 22), (-15, 45.5), 'tttskb.d'), ((15, 45.5), (15, 22), 'dbttk.tt')): cadde(B, z1, f(*a), f(*b), 2.9, 5.2, .33, d, M0, tur='korint', y=T.y + .03, gov=MV)
    levha(B, *f(8.5, 9.4), pi / 2 + .5, T.y, 'TİYATRO|Zoilos sahnesi'); return B
KONU = [lambda: figur(-.35, 1, (.45, 1.75, .75, 1.95), (.45, .35, .4, .2), .1) + figur(.6, -1, (.35, 1.2, .5, .9), (.3, .25, .35, .2), -.12, .85, 0) + [(-.75, 1.35, -.75, 1.38, .3, .3, .14)],
        lambda: figur(-.4, 1, (.3, 1.25, .55, 1.3), (.15, .12, .2, .1), 0, 1, 0, True) + figur(.45, -1, (.32, 1.3, .5, 1.35), (.15, .1, .2, .12), 0, 1.03),
        lambda: figur(0, 1, (.45, 1.6, .8, 1.75), (.3, .2, .3, .15), 0, 1.05, 0, True) + [(-.3 - .1 * i, 1.5 + .1 * math.sin(i), -.4 - .1 * i, 1.6 + .1 * math.sin(i + 1), .1, .09, .14) for i in range(6)],
        lambda: figur(-.45, 1, (.4, 1.4, .6, 1.1), (.2, .15, .25, .15), .05) + figur(.4, -1, (.4, 1.5, .55, 1.25), (.25, .15, .2, .1), -.05, 1, 0, True) + [(0, .1, 0, .95, .06, .06, .16)]]
def sebasteion():
    B = Builder(); y = 0; xa, xb, zk, zg = 56, 140, 56, 70; yatay(B, ZE, [(xa - 2, zk), (xb + 2, zk), (xb + 2, zg), (xa - 2, zg)], .03); ay = 2.33   # 90 × 14 m cadde: batıda propylon, doğuda tapınak
    def yapi(yon, x0, x1, kat):
        """Üç katlı galeri: altta Dor, ortada İyon, üstte Korint yarım sütunlar; üst iki katta kabartmalar"""
        n = max(1, round((x1 - x0) / ay)); w = (x1 - x0) / n; B.push(cerceve((x0, zg), (x1, zg))[0] @ tr(0, 0, 0) if yon < 0 else cerceve((x0, zk), (x1, zk))[0]); s_ = -1 if yon < 0 else -1
        # cerceve dış yüzü sokağa bakmalı
        yy = .03; H = (4.1, 3.7, 3.3)
        for k in range(kat):
            tur = ('dor', 'ion', 'korint')[k]; h = H[k]; B.box(TK, ((x1 - x0) / 2, yy + h / 2, -1.0), (x1 - x0, h, .7)) if k else [B.box(TK, (i * w * 3, yy + h / 2, -1.6), (.8, h, 1.9)) for i in range(int(n / 3) + 1)]; k or B.box(TK, ((x1 - x0) / 2, yy + h / 2, -2.9), (x1 - x0, h, .6))
            for i in range(n + 1):
                kolon(B, M0, i * w, -.18, yy, h - .62, .24 - .02 * k, tur, k > 0, True, 14)
            sacak(B, M1, -.3, x1 - x0 + .3, yy + h - .62, .24, .62, dis=k > 0)
            if k:
                for i in range(n):
                    if (i + k) % 3 == 2: B.box(TK, (w * (i + .5), yy + .95, -.62), (w - .56, 1.5, .1)); continue
                    B.push(tr(w * (i + .5), yy + .2, -.64)); B.box(M1, (0, .16, .06), (w - .5, .32, .3)); B.push(tr(0, .34, .05)); kabart(B, MM[(i + k) % 4], w - .56, 2.15, 40, 46, KONU[(i * (k + 1) + k) % 4]()); B.pop(); B.box(M1, (0, 2.58, .06), (w - .5, .16, .3)); B.pop()
            yy += h
        B.box(TK, ((x1 - x0) / 2, yy + .06, -1.4), (x1 - x0 + .6, .12, 3.6)); B.pop()
    yapi(-1, 100, 128, 3) if False else None
    B.push(tr(0, 0, 0)); B.pop(); yapi(1, 98, 126, 3)
    # güney yapısı: yalnız alt kat ve kırık sütunlar
    cadde(B, z1, (xa + 4, zg + .3), (xb - 6, zg + .3), ay, 3.5, .24, 'tttttkdbkttdkds.dkd.', M0, tur='dor', y=.03, dis=False); yduv(B, (xa + 4, zg + 3.6), (xb - 6, zg + 3.6), 2.6, .7, [], TK, None, 0, 5, 1.5, TK, TM); cadde(B, z1, (xa + 4, zk - .3), (96, zk - .3), ay, 3.5, .24, 'dkdbttkd.dsd', M0, tur='dor', y=.03, dis=False); yduv(B, (96, zk - 3.6), (xa + 4, zk - 3.6), 2.0, .7, [], TK, None, 0, 6, 1.4, TK, TM)
    # doğuda podyumlu imparator tapınağı, batıda iki katlı giriş kapısı
    tapinak(B, 141, 63, -pi / 2, 0, 6, 7, 2.1, 6.6, .36, M0, 2.6, 13, 'korint', True, lambda i, j: 't' if j == 0 and i < 3 else 'k' if (i + j) % 2 == 0 and j < 3 else 'y', True, lambda q: 2.6 + 1.2 + 1.0 * abs(math.sin(q)), False, TK, 2)
    for k, (yy, h, tr_) in enumerate(((.5, 4.2, 'ion'), (5.6, 3.6, 'korint'))):
        for i, dz in enumerate((-6.4, -4.4, -2.0, 2.0, 4.4, 6.4)):
            if k and i > 3: continue
            for dx in (-1.0, 1.0): kolon(B, M0, xa - 1 + dx, 63 + dz, yy, h, .28, tr_, True, k == 0, 14, gov=MV if i % 2 else M0)
        for a, b in (((-6.4, -4.4), (4.4, 6.4), (-4.4, -2.0), (2.0, 4.4)) if not k else ((-6.4, -4.4), (-4.4, -2.0), (-2.0, 2.0))):
            for dx in (-1.0, 1.0): B.push(tr(xa - 1 + dx, 0, 63) @ ry(-pi / 2)); sacak(B, M1, a - .3, b + .3, yy + h, .28, .9, dis=k > 0); B.pop()
            B.box(M1, (xa - 1, yy + h + .8, 63 + (a + b) / 2), (2.4, .2, b - a + .4))
    [B.box(M1, (xa - 1, .25, 63 + s * 5.4), (3.6, .52, 3.4)) for s in (-1, 1)]; B.box(M1, (xa - 1, 5.5, 63), (2.6, .2, 4.6))
    [B.box(TK, (x, 1.5, zk - 2.4), (.9, 3, 3.0)) for x in (96.8,)]; levha(B, xa + 7, 66.8, -.6, .03, 'SEBASTEİON|kabartmalı cadde'); bloklar(B, z1, lambda q: (lambda a, b: (a, b) if b > 76 or b < 50 else None)(q.uniform(58, 140), q.uniform(42, 86)), 50, 9, MM, .4)
    # Kuzey Agora sütunları
    for z, d in ((30, 'tt.sdk.btdk'), (44, 'dkstt.kd.')): cadde(B, z1, (-58, z), (-24, z), 3.2, 5.6, .34, d, M1, tur='ion')
    return B
def uzak():
    U = Builder(); r = random.Random(5)
    for i in range(46): x, z = r.uniform(170, 420), r.uniform(-260, 160); y = z1(x, z); evuzak(U, x, z, r.uniform(-.3, .3), r.uniform(8, 13), r.uniform(7, 10), r.choice((1, 2, 2)), 2.9, y, 'moloz', boya(r.choice(('#efe7d6', '#e6d9c0', '#d9c6a4'))), i, duz=False)
    return U
def model(): return {'tetrapylon': tetrapylon(), 'tapinak': tapinak_(), 'stadyum': stadyum_(), 'meclis': meclis(), 'agora': agora(), 'tiyatro': tiyatro_(), 'sebasteion': sebasteion(), 'uzak-koy': uzak()}
def serp(r):
    L = []
    def ok(x, z):
        if float(yk_(np.array(x), np.array(z))) < .9 or float(sd(np.array(x), np.array(z))) < RD + 2 or bool(araziKes(np.array(x), np.array(z))): return False
        for X, Z, a, b in ((-30, -56, 26, 16), (-4, 10, 19, 20), (5, 104, 76, 24.5), (98, 63, 48, 11), (62, -60, 9.5, 8.5), (30, 4, 6.5, 5.5), (92, 196, 26, 18)):
            if abs(x - X) < a and abs(z - Z) < b: return False
        return math.hypot(x - 66, z - 196) > TIY.R1 + 1
    for _ in range(7600): x, z = r.uniform(-160, 150), r.uniform(-215, 236); ok(x, z) and L.append((r.choice(('ot', 'kuruot', 'ot', 'cicek')), x, z, r.uniform(.22, .55), r.uniform(.85, 1.05)))
    for _ in range(620):
        x, z = r.uniform(-300, 320), r.uniform(-330, 330); ic_ = -90 < x < 150 and -140 < z < 236
        if not ok(x, z) or float(sd(np.array(x), np.array(z))) < RD + 16 or (ic_ and r.random() < .72): continue
        L.append((r.choice((5, 8, 12, 11, 14, 8, 10)), x, z, r.uniform(5, 13), .95))
    return L
DURAK = [('tetrapylon', 75, z1(75, -62.5), -62.5), ('tapinak', -6, z1(-6, -56), -56), ('stadyum', SX, z1(SX, SZ + RD + 1.6), SZ + RD + 1.6), ('meclis', -4, .02, 11), ('islik', 27.5, z1(27.5, 11.5), 11.5), ('havuz', 10, 0, 87.6), ('maske', 21.7, z1(21.7, 85.8), 85.8), ('tiyatro', *(lambda p: (p[0], TIY.y, p[1]))(TIY.dunya(0, 5))), ('sebasteion', 110, .03, 65), ('propylon', 64, .03, 63)]
