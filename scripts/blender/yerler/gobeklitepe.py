"""Göbeklitepe (Şanlıurfa): ana kazı alanının (A, B, C ve D yapıları) fotogrametri taraması (rmark, CC BY 4.0) + çevresinde elle yapılmış yürüyüş yolu, iskele, çatı, taş ocağı, aslanlı yapı ve kopya dikilitaşlar.
Kaynak: docs/GOBEKLITEPE.md. Ölçek D yapısının ~5,5 m'lik orta dikilitaşlarından alındı (tarama birimi × 0,165). Taramada kuzey = +x; oyunda güney = +z.
Yürüyüş yolu, iskele, çatının biçimi, aslanlı yapının ve ocağın yeri temsilîdir."""
from yer_kit import *
TAS = boya('#fff8ea', 'tuf'); MOL = boya('#fff0d8', 'moloz'); TOP = boya('#e6d2b4', 'toprak'); AHS = boya('#d6cdb4', 'parke'); TOPY = boya('#a89683', 'tuf'); TASY = (boya('#d6c5ae', 'tuf'), boya('#b8a690', 'tuf'), boya('#c6b196', 'tuf'))
for _a in ('d18', 'd18on', 'd43', 'aslan'): gy.TILE['img:' + _a] = 1.0; gy.MATS['img:' + _a] = ('#c6b594', .92, 0)
SINIR = [(-50, 50), (36, 50), (40, -12), (24, -30), (-18, -30), (-26, -12), (-50, -14)]
ISIK = {'yamac': (1536, 30), 'platform': (2560, 30), 'cevre': (2560, 28)}; GUNES = ((.5, .62, .62), 3.1, (1, .93, .82)); TAVAN = 200; ADIM = .2; YASAK = {'koyu', 'su'}; ISIKGECER = {'uzak-cati'}
# taramanın temiz kenarı: 4 derecede bir yarıçap ve kenarın kotu (0° = doğu, 90° = güney)
KR = np.array([16.1, 16.1, 16.12, 16.18, 16.32, 16.56, 16.91, 17.35, 17.88, 18.52, 19.26, 19.98, 20.52, 20.89, 21.18, 21.44, 21.65, 21.77, 21.81, 21.8, 21.79, 21.78, 21.75, 21.68, 21.58, 21.46, 21.3, 21.04, 20.59, 20.04, 19.59, 19.25, 18.91, 18.59, 18.38, 18.28, 18.16, 17.93, 17.57, 17.15, 16.73, 16.32, 15.96, 15.75, 15.68, 15.71, 15.83, 16.0, 16.17, 16.35, 16.59, 16.91, 17.27, 17.58, 17.79, 17.99, 18.36, 19.02, 19.91, 20.83, 21.54, 21.92, 21.99, 21.87, 21.59, 21.16, 20.65, 20.26, 20.06, 20.01, 20.03, 20.11, 20.22, 20.3, 20.31, 20.28, 20.22, 20.1, 19.9, 19.61, 19.23, 18.75, 18.21, 17.65, 17.15, 16.75, 16.47, 16.28, 16.17, 16.11]); KE = np.array([1.88, 1.72, 1.55, 1.83, 2.44, 3.24, 3.53, 3.94, 4.41, 4.43, 4.41, 4.29, 3.78, 2.95, 2.49, 2.17, 1.72, 1.88, 2.08, 2.28, 1.63, 2.28, 2.56, 2.65, 3.14, 2.99, 3.43, 2.89, 2.58, 2.61, 3.54, 4.37, 4.4, 4.64, 4.79, 5.45, 5.55, 5.6, 5.58, 5.74, 6.03, 5.78, 5.74, 5.59, 5.63, 5.88, 6.06, 5.99, 5.97, 6.01, 6.06, 6.11, 6.18, 6.2, 4.3, 2.94, 2.9, 2.94, 2.89, 2.8, 2.65, 3.11, 2.79, 3.1, 3.37, 3.45, 3.55, 5.57, 5.81, 5.75, 5.86, 6.02, 6.0, 5.63, 5.72, 6.9, 6.89, 6.46, 5.82, 5.57, 4.94, 4.65, 4.7, 4.59, 4.06, 3.03, 2.37, 2.2, 2.11, 2.01])
def _don(A, s): k = np.exp(-(np.arange(-12, 13) / s) ** 2 / 2); k /= k.sum(); return sum(w * np.roll(A, i) for i, w in zip(range(-12, 13), k))
_enb = lambda A, n: np.max([np.roll(A, i) for i in range(-n, n + 1)], 0)
def tab(A, x, z): t = np.degrees(np.arctan2(z, x)) % 360 / 4; i = np.floor(t).astype(int); f = t - i; return A[i % 90] * (1 - f) + A[(i + 1) % 90] * f
duz = lambda x, z: 4.9 - .07 * np.clip(z, -26, 26) + .035 * np.clip(x, -20, 20) * (np.asarray(z) < 0)
# tarama: Sketchfab ekseninden oyuna (1,6° ve 10,2° eğiklik düzeltilir)
def _mat():
    u = V(math.tan(math.radians(1.6)), math.tan(math.radians(-10.2)), 1); u /= np.linalg.norm(u); x = V(1, 0, 0) - u[0] * u; x /= np.linalg.norm(x); y = np.cross(u, x); k = .165
    g = lambda a: V(a[0], -a[2], a[1]); M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2] = [np.array([-k * (y @ g(e)), k * (u @ g(e)), -k * (x @ g(e))]) for e in np.eye(3)]; M[:3, 3] = (0, 2.45, -8 * k); return M
def _sil(x, y, z): return (np.hypot(x, z) > tab(KR, x, z)) | ((x > -7.7) & (x < -4.9) & (z < -19.6) & (y > 3.62)) | ((x > -11.5) & (x < -7.5) & (z < -18.5) & (y > 4.4))
TARAMA = ['kaziK', 'kaziG']; TARAMA_DETAY = TARAMA; TARAMA_ACIK = .19; TARAMA_RENK = dict(kaziK=('#bd9d76', .3, 1.1), kaziG=('#bd9d76', .45, 1.1)); _T = dict(M=_mat(), ucgen=125000, doku=4096, mesafe=.1, kirinti=1500, doldur=90, mavi=(.52, .43, .31))
TARAMA_KUR = dict(kaziK=dict(_T, sil=lambda x, y, z, r, g, b: _sil(x, y, z) | (z > -4.9)), kaziG=dict(_T, sil=lambda x, y, z, r, g, b: _sil(x, y, z) | (z < -5.1)))
OCAK = (-39, -1); OW, OH = 13.0, 8.0; OY = 1.75; ASL = (31, -3); AW, AH = 6.4, 5.2; AY = 4.5; KOP = (11.5, 32.5)
def zemin(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float); n = fgur(x * .04, z * .04, 0, 3); r = np.hypot(x, z); R = tab(KR, x, z); d = r - R; q = yumusak((r - 26) / 30); tepe = duz(x, z) * (1 - q) + 1.2 * q - 6.4 * yumusak((r - 52) / 80) + .28 * n * yumusak((r - 26) / 8); tepe = tab(KE, x, z) * (1 - yumusak((d + .1) / 2.4)) + tepe * yumusak((d + .1) / 2.4)
    for c, w, h, y in ((OCAK, OW / 2 + 1, OH / 2 + 1, OY - .05), (ASL, AW / 2 + 1.6, AH / 2 + 1.6, AY + .6)): q = np.maximum(np.abs(x - c[0]) / w, np.abs(z - c[1]) / h); k = 1 - yumusak((q - 1) / .7); tepe = tepe * (1 - k) + y * k
    h = tepe; bol = 18 * fgur(x * .005, z * .005, 0, 4) * yumusak((r - 110) / 200); gun = yumusak((z - 60) / 500); uz = yumusak((r - 300) / 900) * (1 - gun) * (60 + 70 * fgur(x * .0021, z * .0021, 0, 6)); return h + bol * (1 - .8 * gun) + uz - 26 * gun
z1 = lambda x, z: float(zemin(np.array(float(x)), np.array(float(z))))
# yürüyüş yolu halkası: iç yarıçap WR, genişlik WG, kot WY
WG = 2.1; WR = _don(_enb(KR, 3), 2.2) + 1.0; _a = np.radians(np.arange(90) * 4); WY = _don(_enb(np.max([zemin((WR + e) * np.cos(_a), (WR + e) * np.sin(_a)) for e in (0, .7, 1.4, 2.1)], 0), 3), 4) + .3
def yol_(t, e, dy=0.): c, s = cos(t), math.sin(t); R = float(tab(WR, np.array(c), np.array(s))) + e; return (R * c, float(tab(WY, np.array(c), np.array(s))) + dy, R * s)
TK = math.atan2(-22.9, -3.1) % (2 * pi); KY = 3.02; KX = (-4.1, -2.1); KZ = (-17.2, -10.8)               # kuzey merdiveni ve D yapısındaki iskele
def araziKes(x, z): return (np.hypot(x, z) < tab(KR, x, z) + 1.1) | ((np.abs(x - OCAK[0]) < OW / 2 - .1) & (np.abs(z - OCAK[1]) < OH / 2 - .1)) | ((np.abs(x - ASL[0]) < AW / 2 + .1) & (np.abs(z - ASL[1]) < AH / 2 + .1))
YOL = [(egri([(3.4, 50), (3, 42), (1.6, 35), (0, 29), (0, 26.6)]), 2.4), (egri([(1.6, 35), (-14, 28), (-25, 16), (-30.5, 5.2)]), 1.8), (egri([(1.6, 35), (14, 27.5), (23, 15), (25.4, 3), (26.2, -2.1)]), 1.8)]; EG, yolu = yolag(YOL)
def renk(x, z, y, ny):
    n = .5 + .5 * fgur(x * .06, z * .06, 0, 1); m = .5 + .5 * fgur(x * .3, z * .3, 0, 2); r = np.hypot(x, z); d = r - tab(KR, x, z); g = karis(linr('#a08a55'), linr('#8c8a4c'), n); g = karis(g, linr('#d8a877'), yumusak((4.6 - d) / 2) * (.9 + .1 * m)); g = karis(g, linr('#cbbd9f'), yumusak((m - .62) / .2) * .5 * (r < 140))
    return karis(g, linr('#d2b88e'), yumusak((.5 + .5 * n - yolu(x, z)) / .5) * .8)
ARAZI = dict(cx=-4, cz=6, yari=60, R=2400, n=290, mal='cim', isik=64)
def tdiki(B, L, Lh, th, H, hh, yan='', on='', taban=0., p=.05):
    """T biçimli dikilitaş. Yerel: geniş yüz ±x'e, ön (karın) yüzü +z'ye bakar. L: gövdenin genişliği (z), Lh: başın genişliği, th: kalınlık, hh: başın yüksekliği"""
    a, b = L / 2, Lh / 2; y = H - hh; O_ = [(-a, taban), (a, taban), (a * .98, y - .1), (b, y + .12), (b * 1.0, H - .1), (b * .55, H), (-b * .7, H - .03), (-b, H - .16), (-b, y + .14), (-a * .98, y - .1)]; c = (0, H * .6)
    ic_ = [(max(-1, min(1, 1)) and (q - p * (1 if q > 0 else -1), max(taban, w - (p if w > H - .3 else 0)))) for q, w in O_]; uv = lambda q, w, s: ((s * q / Lh + .5) * .996 + .002, w / H * .996 + .002)
    for s in (-1, 1):
        m = 'img:' + yan if yan else TAS; X = s * th / 2
        for K in ([0, 1, 2, 9], [9, 2, 3, 4, 5, 6, 7, 8]): P = [ic_[k] for k in K]; B.face(m, [(X, w, q) for q, w in P], [uv(q, w, 1) for q, w in P] if yan else [(q + s, w) for q, w in P], toward=V(s * 99, y, 0))
        for i in range(1, 10):
            j = (i + 1) % 10; A_, C_, D_, F_ = O_[i], O_[j], ic_[j], ic_[i]; mm = V(0, (A_[1] + C_[1]) / 2, (A_[0] + C_[0]) / 2); d = V(0, -(C_[0] - A_[0]), C_[1] - A_[1]); B.face(TAS, [(s * (th / 2 - p), A_[1], A_[0]), (s * (th / 2 - p), C_[1], C_[0]), (X, D_[1], D_[0]), (X, F_[1], F_[0])], toward=mm + d * 9 + V(s * 99, 0, 0), smooth=True)
    for i in range(1, 10):
        j = (i + 1) % 10; A_, C_ = O_[i], O_[j]; mm = V(0, (A_[1] + C_[1]) / 2, (A_[0] + C_[0]) / 2); d = V(0, -(C_[0] - A_[0]), C_[1] - A_[1]); w = th / 2 - p; Q = [(-w, A_[1], A_[0]), (w, A_[1], A_[0]), (w, C_[1], C_[0]), (-w, C_[1], C_[0])]
        if on and i == 1: B.face('img:' + on, Q, [((q[0] / (2 * w) + .5) * .99 + .005, q[1] / H) for q in Q], toward=mm + d * 99)
        else: B.face(TAS, Q, toward=mm + d * 99)
def ray(B, pts, h=1.02):
    """İnce çelik korkuluk: dikmeler, ahşap küpeşte, üç gergi teli (kazı alanının görünüşünü kapatmaz)"""
    for a, b in zip(pts, pts[1:]):
        for k, q in ((.3, .012), (.55, .012), (.8, .012)): B.tube('demir', [(a[0], a[1] + k, a[2]), (b[0], b[1] + k, b[2])], q, 4)
        a_, b_ = V(*a), V(*b); L = np.linalg.norm(b_ - a_); n_ = V(-(b_ - a_)[2], 0, (b_ - a_)[0]) / max(1e-6, math.hypot((b_ - a_)[0], (b_ - a_)[2])) * .045
        for s0, s1, y in ((-1, 1, h), (1, -1, h - .05)): B.face(AHS, [a_ + n_ * s0 + V(0, y, 0), b_ + n_ * s0 + V(0, y, 0), b_ + n_ * s1 + V(0, y, 0), a_ + n_ * s1 + V(0, y, 0)], [(0, 0), (L, 0), (L, .09), (0, .09)], toward=a_ + V(0, 99 if s0 < 0 else -99, 0))
        for s in (-1, 1): B.face(AHS, [a_ + n_ * s + V(0, h - .05, 0), b_ + n_ * s + V(0, h - .05, 0), b_ + n_ * s + V(0, h, 0), a_ + n_ * s + V(0, h, 0)], [(0, 0), (L, 0), (L, .05), (0, .05)], toward=a_ + n_ * s * 999)
    for p in pts: B.box('demir', (p[0], p[1] + h / 2 - .04, p[2]), (.05, h, .05))
def platform():
    """Kazı alanını çevreleyen ahşap yürüyüş yolu, kuzey merdiveni ve D yapısının orta dikilitaşları arasındaki iskele"""
    B = Builder(); PK, AH_ = boya('#eee6d4', 'parke'), AHS; n = 132; S0 = pi / 2; ac = lambda t, c, w: abs((t - c + pi) % (2 * pi) - pi) < w
    for i in range(n):
        a, b = S0 + i / n * 2 * pi, S0 + (i + 1) / n * 2 * pi; P = [yol_(a, 0), yol_(b, 0), yol_(b, WG), yol_(a, WG)]; B.face(PK, P, [(a * 21, 0), (b * 21, 0), (b * 21, WG), (a * 21, WG)], toward=V(0, 999, 0))
        for p, q, s in ((P[0], P[1], -1), (P[3], P[2], 1)): m = V(p[0], 0, p[2]) * 99 * s; B.face(AH_, [(p[0], p[1] - .24, p[2]), (q[0], q[1] - .24, q[2]), q, p], toward=m)
        B.face(AH_, [(p[0], p[1] - .24, p[2]) for p in P], toward=V(0, -999, 0))
        if i % 3 == 0:
            for e in (.1, WG - .1): p = yol_(a, e); y = min(z1(p[0], p[2]), p[1]) - .4; B.box(AH_, (p[0], (y + p[1] - .2) / 2, p[2]), (.16, p[1] - .2 - y, .16), (0, -a, 0))
    def kork(e, bos):
        g = [];
        for i in range(n // 2 + 1):
            t = S0 + i / (n // 2) * 2 * pi
            if ac(t, *bos): len(g) > 1 and ray(B, g); g = []
            else: p = yol_(t, e); g.append((p[0], p[1] - .02, p[2]))
        len(g) > 1 and ray(B, g)
    kork(.08, (TK, .06)); kork(WG - .08, (S0, .07))
    p = yol_(S0, WG); y = z1(0, p[2] + 2.2); B.face(PK, [(-1.45, y + .02, p[2] + 2.2), (1.45, y + .02, p[2] + 2.2), (1.45, p[1], p[2] - .02), (-1.45, p[1], p[2] - .02)], toward=V(0, 999, 0)); [B.face(AH_, [(s * 1.45, y - .3, p[2] + 2.2), (s * 1.45, y - .3, p[2]), (s * 1.45, p[1], p[2]), (s * 1.45, y + .02, p[2] + 2.2)], toward=V(s * 99, 0, p[2])) for s in (-1, 1)]
    # merdiven: üst sahanlık, iniş, iskele
    xm = sum(KX) / 2; q = yol_(TK, 0); z0 = q[2] + 1.0; yt = q[1]; B.box(PK, (xm, yt - .115, q[2] + .4), (1.9, .2, 1.3)); basamak(B, (xm, z0, yt), (xm, KZ[0], KY), 1.5, AH_, .185, .12, yan=False, on=AH_)
    for s in (-1, 1): X = xm + s * .84; B.face(AH_, [(X, yt - .3, z0), (X, KY - .3, KZ[0]), (X, KY + .1, KZ[0]), (X, yt + .1, z0)], toward=V(s * 99, 0, 0)); B.face(AH_, [(X - s * .08, yt - .3, z0), (X - s * .08, KY - .3, KZ[0]), (X - s * .08, KY + .1, KZ[0]), (X - s * .08, yt + .1, z0)], toward=V(-s * 99, 0, 0)); B.face(AH_, [(X, yt + .1, z0), (X, KY + .1, KZ[0]), (X - s * .08, KY + .1, KZ[0]), (X - s * .08, yt + .1, z0)], toward=V(0, 999, 0)); ray(B, [(X - s * .04, yt, q[2] + .1), (X - s * .04, yt, z0)]); ray(B, [(X - s * .04, yt + .06 + (KY - yt) * k / 3, z0 + (KZ[0] - z0) * k / 3) for k in range(4)])
    for z in (z0, -20.4, -18.7): y = yt + (KY - yt) * (z - z0) / (KZ[0] - z0); [B.box(AH_, (xm + s * .8, (y + 1.6) / 2 - .1, z), (.14, y - 1.8, .14)) for s in (-1, 1)]
    a, b = KX; c, d = KZ; m = 46
    for i in range(m): w = (d - c) / m; B.box(PK, (xm, KY - .03, c + w * (i + .5)), (b - a, .06, w - .012))
    [B.box(AH_, (X, KY - .16, (c + d) / 2), (.12, .2, d - c)) for X in (a + .1, b - .1)]; [B.box(AH_, (X, KY - .9, z), (.14, 1.6, .14)) for X in (a + .1, b - .1) for z in np.linspace(c + .2, d - .2, 5)]
    ray(B, [(a + .06, KY, z) for z in np.linspace(c, d - .06, 5)] + [(b - .06, KY, z) for z in np.linspace(d - .06, c, 5)]); [ray(B, [(xm + s * .84, KY, c), (xm + s * (b - a) / 2 - s * .06, KY, c)]) for s in (-1, 1)]
    return B
# girişte, yolun iki yanındaki üç bilgi tabelası; '#ad' metni yer.ts'teki tabela.ad'dan alınır
TABELA = [(.1, 39.6, .35, '#sozlesme'), (4.2, 35.4, -.08, '#koruma'), (-2.3, 36.5, .45, '#ebru')]
def yamac_kot():
    """Taramanın kenarı ile arazi arasındaki toprak yamacın kotu (20 cm ızgara). Tarama varken yüzünün az altında, dışarıda arazinin üstünde; ikisinin arası ve taramadaki eksik köşeler gerilmiş örtü gibi doldurulur."""
    q = np.load(os.path.join(os.path.dirname(__file__), 'veri', 'gobeklitepe-kot.npz')); a = q['alt'].astype(float); d = float(q['d']); xs = float(q['x0']) + d * np.arange(a.shape[1]); zs = float(q['z0']) + d * np.arange(a.shape[0]); X, Z = np.meshgrid(xs, zs)
    ust = q['ust'].astype(float); dolu = np.isfinite(a); kay = lambda M, n: [np.roll(M, (i, j), (0, 1)) for i in range(-n, n + 1) for j in range(-n, n + 1)]; e = np.hypot(X, Z) - tab(KR, X, Z); dis_ = e > 1.0; daire = lambda M, n: np.max([np.roll(M, (i, j), (0, 1)) for i in range(-n, n + 1) for j in range(-n, n + 1) if i * i + j * j <= n * n + 1], 0)
    delik = ~dolu & np.max(kay(np.min(kay(~dolu, 1), 0), 1), 0); ufak = ~dolu & ~delik                                                 # birkaç noktalık delikler yalnız alttan kapatılır
    a = np.where(ufak, np.min(kay(np.where(dolu, a, 99), 2), 0), a); ust = np.where(ufak, a, ust); dolu = dolu | ufak
    # taramanın son 1 m'si serbest: örtü, sarkan ve karanlık kenarın üstünden geçer; tek taşlar (dikilitaşlar) örtüyü çadır gibi germesin diye süzülür
    par = np.where(dolu, np.nan_to_num(q['isik'].astype(float), nan=.3), .3); kara = (np.mean(kay(par, 1), 0) < .15) & daire(~dolu, 12); kara = daire(np.min(kay(kara, 1), 0), 3) & dolu   # kenara yakın, fotoğrafta simsiyah çıkmış yüzler de örtülür
    ic = dolu & ~daire(~dolu, 5) & ~kara; acma = np.max(kay(np.min(kay(np.where(dolu, ust, 99), 2), 0) * dolu - 99 * ~dolu, 2), 0); eng = np.where(dolu & ~ic & (acma < 50), np.minimum(ust, acma), -99) - .04 + .14 * kara; halka = ic & np.max(kay(~ic, 1), 0)
    alt_ = np.min(kay(np.where(dolu, a, 99), 1), 0) - .07; H = np.where(ic, np.where(halka, np.where(np.abs(acma) < 50, np.minimum(ust, acma), ust) - .04, alt_), zemin(X, Z) + .07); sabit = ic | dis_
    for _ in range(3000): H = np.where(sabit, H, np.maximum(eng, (np.roll(H, 1, 0) + np.roll(H, -1, 0) + np.roll(H, 1, 1) + np.roll(H, -1, 1)) / 4))
    uz = np.full(a.shape, 9.); uz[ic] = 0
    for _ in range(12): uz = np.minimum(uz, np.min([np.roll(uz, k, x) + d for x in (0, 1) for k in (1, -1)], 0))
    H = H + (.11 * fgur(X * 1.3, Z * 1.3, 0, 7) + .05 * fgur(X * 4, Z * 4, 0, 8)) * yumusak((uz - .3) / .7) * (1 - yumusak((e - 1.6) / 1)); dis = 2.3 + .55 * fgur(X * .5, Z * .5, 0, 9); H = H - .2 * yumusak((e - dis + .5) / .5) * ~ic
    return X, Z, H, uz, e, dis, np.max(kay(~ic | ufak, 2), 0) & (e < dis + .1)
def yamac():
    """Kazı kenarı: taramayı araziye bağlayan toprak yamaç ve üstündeki dökülmüş taşlar"""
    B = Builder(); r = random.Random(4); X, Z, H, uz, e, dis, var = yamac_kot(); P = np.stack([X, H, Z], -1); n, m = X.shape; h = lambda x, z: float(H[int(round((z - Z[0, 0]) / .2)), int(round((x - X[0, 0]) / .2))])
    for j in range(1, n - 2):
        for i in range(1, m - 2):
            if var[j, i]: B.face(TOPY, [P[j, i], P[j, i + 1], P[j + 1, i + 1], P[j + 1, i]], toward=V(X[j, i], 999, Z[j, i]), smooth=True)
    bos = np.argwhere((uz > .5) & (e < dis - .5))
    for i in range(760):
        j, k = bos[r.randrange(len(bos))]; x, z = X[j, k] + r.uniform(-.1, .1), Z[j, k] + r.uniform(-.1, .1); ic_ = e[j, k] < .5; q = r.choice((.08, .11, .15, .2, .28, .38) if ic_ else (.05, .07, .1, .14)); kayac(B, TASY[i % 3], x, h(x, z) - q * .15, z, q, q * r.uniform(.55, .85), i % 23, 6)
    return B
def cevre():
    B = Builder(); r = random.Random(4)
    # kopya dikilitaşlar: tarla yolunun yanında, çakıl alanda
    x, z = KOP; y = z1(x, z) + .04; B.push(yercer(x, z, -.5, y)); t_ = np.linspace(0, 2 * pi, 29)[:-1]; yatay(B, boya('#efe0c4', 'kum'), [(4.4 * cos(a), 2.9 * math.sin(a)) for a in t_], .0); [B.box(MOL, (4.45 * cos(a), -.02, 2.95 * math.sin(a)), (.95, .2, .22), (0, -math.atan2(2.95 * cos(a), -4.45 * math.sin(a)), 0)) for a in t_]
    B.push(tr(-1.9, 0, -.6) @ ry(-pi / 2)); tdiki(B, 1.55, 2.2, .4, 3.7, .95, 'd43'); B.box(TAS, (0, .08, 0), (.9, .2, 1.95)); B.pop()
    B.push(tr(1.9, 0, -.8) @ ry(-pi / 2 + .5)); tdiki(B, 1.5, 2.7, .55, 5.4, 1.25, 'd18', 'd18on'); B.box(TAS, (0, .12, 0), (1.3, .28, 2.3)); B.pop(); B.pop()
    # aslanlı dikilitaş yapısı: dikdörtgen oda, parlatılmış kireç taban
    ax, az = ASL; y = AY; B.push(tr(ax, y, az)); yatay(B, boya('#c9a184', 'siva'), [(-AW / 2, -AH / 2), (AW / 2, -AH / 2), (AW / 2, AH / 2), (-AW / 2, AH / 2)], .0)
    ks = [((-AW / 2, -AH / 2), (AW / 2, -AH / 2)), ((AW / 2, -AH / 2), (AW / 2, AH / 2)), ((AW / 2, AH / 2), (-AW / 2, AH / 2)), ((-AW / 2, AH / 2), (-AW / 2, AH / 2 - 1.2)), ((-AW / 2, -AH / 2 + 2.6), (-AW / 2, -AH / 2))]
    for i, (a, b) in enumerate(ks):
        M, L = cerceve(a, b); B.push(M); tp = lambda x: 1.0 + .12 * math.sin(x * 2.3 + i); duvar(B, MOL, L, -.1, tp, [], adim=.5); B.push(tr(0, 0, -.6)); [B.box(TAS, (x, tp(x) - .02, .3), (.5, .2, .64), (0, .08 * math.sin(x * 9), 0)) for x in np.arange(.25, L, .52)]; B.pop(); [B.face(MOL, [(x, -.1, 0), (x, -.1, -.6), (x, 1, -.6), (x, 1, 0)], toward=V(x + (99 if x else -99), 0, 0)) for x in (0, L)]; B.pop()
    [B.box(MOL, (a * (AW / 2 + .3), .42, b * (AH / 2 + .3)), (.6, 1.1, .6)) for a in (-1, 1) for b in (-1, 1)]
    for i in range(3): B.box(TAS, (-AW / 2 - .12 - .36 * i, -.1 + .2 * i, -AH / 2 + 3.3), (.4, .4, 1.3))
    for x, z, s in ((1.3, -.9, 'aslan'), (1.3, 1.0, 'aslan'), (-1.0, -.9, ''), (-1.0, 1.0, '')): B.push(tr(x, 0, z) @ ry(pi / 2)); tdiki(B, .72, 1.12, .3, 1.9 if s else 1.5, .5, s); B.pop()
    B.pop()
    # taş ocağı: çevresi oyularak ayrılmış, kaldırılmadan bırakılmış T taşı
    cx, cz = OCAK; nx, nz = 116, 72; X, Z = np.meshgrid(np.linspace(-OW / 2, OW / 2, nx + 1), np.linspace(-OH / 2, OH / 2, nz + 1)); kut = lambda x0, x1, zz: np.maximum(np.maximum(x0 - X, X - x1), np.abs(Z) - zz); D = np.minimum(kut(-3.5, 1.9, .95), kut(1.7, 3.5, 1.6)); u = fgur(X * .7, Z * .7, 0, 3); H_ = OY + .05 * u + .02 * fgur(X * 3, Z * 3, 0, 5); kn = np.maximum(np.abs(X) / (OW / 2), np.abs(Z) / (OH / 2)); H_ = np.where(kn > .985, OY - .1, H_)
    kan = yumusak(D / .12) * (1 - yumusak((D - .5) / .16)) * (1 - .75 * yumusak((X * .5 + Z * 1.0 - 1.9) / .8)); H_ = H_ - .62 * kan + .1 * yumusak((-D) / .1) + .05 * (np.abs((X * 4.3) % 1 - .5) < .1) * kan; H_ = H_ - .42 * (np.hypot(X + 5.2, Z - 2.7) < .42) - .5 * (np.hypot(X + 5.5, Z + 2.9) < .3)
    for j in range(nz):
        for i in range(nx): B.face(TAS, [(cx + X[a], H_[a], cz + Z[a]) for a in ((j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i))], toward=V(cx, 999, cz), smooth=True)
    for i in range(26): a = r.uniform(0, 6.28); q = r.uniform(1.02, 1.5); x, z = cx + OW / 2 * q * cos(a) * 1.15, cz + OH / 2 * q * math.sin(a) * 1.2; (float(yolu(np.array(x), np.array(z))) > .7) and kayac(B, TAS, x, z1(x, z) + .02, z, r.choice((.2, .3, .5, .7)), None, 90 + i, 9)
    for i, (P, w) in enumerate(EG): yolser(B, z1, P, w, boya('#f2e4c8', 'kum'), .07 - .012 * i, 4)
    levha(B, 6.2, 39, .2, z1(6.2, 39), 'GÖBEKLİTEPE|DÜNYA MİRASI'); bank(B, -17, 28.6, .7, z1(-17, 28.6)); bank(B, -31, 8.4, .4, z1(-31, 8.4)); bank(B, 8.8, 38.6, -.5, z1(8.8, 38.6))
    for x, z, a, t in TABELA: levha(B, x, z, a, z1(x, z), t, 1.9, .6)
    for i in range(150):
        x, z = r.uniform(-60, 54), r.uniform(-48, 50)
        if float(yolu(np.array(x), np.array(z))) < .8 or math.hypot(x, z) < float(tab(WR, np.array(x), np.array(z))) + 3.2 or math.hypot(x - KOP[0], z - KOP[1]) < 5.8 or abs(x - ASL[0]) < 5.5 and abs(z - ASL[1]) < 4.5 or abs(x - OCAK[0]) < 8 and abs(z - OCAK[1]) < 6: continue
        q = r.choice((.15, .2, .3, .45, .8)); kayac(B, 'kayalik' if i % 3 else TAS, x, z1(x, z) + q * .05, z, q, None, i, 8)
    return B
def cati():
    """Koruma çatısı: gergi örtü ve çelik direkler (biçimi temsilî)"""
    B = Builder(); cx, cz, a, b = 0, .4, 24, 28.5; n, m = 40, 9; h = lambda t, q: 9.9 + 4.6 * (1 - q ** 2) ** .9 + .55 * abs(math.sin(t * 5)) * q ** 3 + .8 * math.sin(t * 2 + .6) * q; P = lambda t, q: (cx + a * q * cos(t), h(t, q), cz + b * q * math.sin(t))
    for i in range(n):
        for j in range(m):
            t0, t1, q0, q1 = i / n * 2 * pi, (i + 1) / n * 2 * pi, j / m, (j + 1) / m; Q = [P(t0, q0), P(t1, q0), P(t1, q1), P(t0, q1)]; Q = Q[1:] if j == 0 else Q
            for s in (-1, 1): B.face(boya('#efe9dc' if s > 0 else '#d9cfbb', 'krem'), [(p[0], p[1] + .02 * s, p[2]) for p in Q], toward=V(cx, 999 * s, cz), smooth=True)
    B.tube('demir', [P(i / 80 * 2 * pi, 1) for i in range(80)], .13, 6, closed=True)
    for i in range(10):
        t = i / 10 * 2 * pi; x, y, z = P(t, 1); gx, gz = cx + (a + 1.3) * cos(t), cz + (b + 1.3) * math.sin(t); B.tube('demir', [(gx, z1(gx, gz) - .5, gz), (x, y, z)], .13, 7); B.tube('demir', [P(t, q) for q in np.linspace(.02, 1, 10)], .07, 5)
    return B
def model():
    G = Builder(); E = [yol_(pi / 2 + i / 132 * 2 * pi, .02) for i in range(133)], [yol_(pi / 2 + i / 132 * 2 * pi, WG - .02) for i in range(133)]   # düşmeyi önleyen görünmez şeritler (yalnız yürüme haritası)
    for L, u in zip(E, (0, 1)):
        for a, b in zip(L, L[1:]):
            m = (a[0] + b[0]) / 2
            if (abs(m + 3.1) < 1.0 and a[2] < 0) if u == 0 else (abs(m) < 1.4 and a[2] > 0): continue
            G.face('koyu', [(a[0], a[1] - .4, a[2]), (b[0], b[1] - .4, b[2]), (b[0], b[1] + 1.3, b[2]), (a[0], a[1] + 1.3, a[2])], toward=V(a[0] * 99, a[1], a[2] * 99))
    return {'platform': platform(), 'cevre': cevre(), 'yamac': yamac(), 'uzak-cati': cati(), 'yok-kenar': G}
def serp(r):
    L = []
    for x, z, h in ((-13, 36, 5.4), (-34, 17, 4.2), (24, 36, 4.6), (-47, 24, 3.8)): L.append((8, x, z, h, .95))
    for _ in range(150):
        a, R = r.uniform(0, 6.28), r.uniform(60, 420); x, z = R * cos(a), R * math.sin(a); L.append((r.choice((15, 15, 9)), x, z, r.uniform(1.2, 4), r.uniform(.85, 1)))
    for _ in range(4200):
        x, z = r.uniform(-60, 50), r.uniform(-44, 52); R = math.hypot(x, z)
        if R < float(tab(WR, np.array(x), np.array(z))) + 2.3 or math.hypot(x - KOP[0], z - KOP[1]) < 5 or float(yolu(np.array(x), np.array(z))) < .35 or abs(x - OCAK[0]) < 6.8 and abs(z - OCAK[1]) < 4.4 or abs(x - ASL[0]) < 5 and abs(z - ASL[1]) < 4.4 or r.random() < .25 * (R < 30): continue
        L.append((r.choice(('ot', 'kuruot', 'kuruot', 'kuruot', 'cicek')), x, z, r.uniform(.18, .5), r.uniform(.88, 1.08)))
    return L
BAS = (3.2, z1(3.2, 48), 48, .06); _s = yol_(math.radians(218), 1.0)
DURAK = [('hoyuk', 5.4, z1(5.4, 43.8), 43.8), ('seyir', _s[0], _s[1], _s[2]), ('d18', -3.1, KY, -13.6), ('p43', 7.6, z1(7.6, 34.6), 34.6), ('ocak', -31.6, z1(-31.6, 4.4), 4.4), ('aslan', ASL[0] - 2.7, AY + .02, ASL[1] + .9)]
