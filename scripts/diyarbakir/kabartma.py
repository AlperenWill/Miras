"""Açılmış cepheler (cephe.py çıktısı) -> renk, normal ve yükseklik haritası; ayrıca bazalt duvar dokuları, kitabe şeridi, Mardin Kapı kitabeleri.
Çalıştırma: python -I kabartma.py <un_yk.png> <un_ub.png> <mk3.jpg> <mk7.jpg> <mk2.jpg> <çıktı klasörü>
Fotoğraflar: Dosseman, CC BY-SA 4.0 (docs/DIYARBAKIR-SUR.md)."""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as edt, label
YK, UB, MK3, MK7, MK2, OUT = sys.argv[1:7]
HMIN, HMAX = -.12, .36                                    # metre: h.png 0..255
def poly(sz, *ps):
    m = Image.new('L', sz, 0); d = ImageDraw.Draw(m)
    for p in ps: d.polygon([tuple(q) for q in p], fill=255)
    return np.asarray(m) > 0
def line(sz, ps, w):
    m = Image.new('L', sz, 0); ImageDraw.Draw(m).line([tuple(q) for q in ps], fill=255, width=w, joint='curve'); return np.asarray(m) > 0
def dome(m, r, top, base=.35):
    d = np.minimum(edt(m) / r, 1); return m * top * (base + (1 - base) * np.sqrt(1 - (1 - d) ** 2))
def finish(a, h, name, fig):
    H_, W_ = h.shape; lum = a.mean(-1); hp = G(lum, 1.2) - G(lum, 14); h = G(h, 1.3) + fig * np.clip(hp / 40, -1, 1) * .035 + (1 - fig) * np.clip(hp / 60, -.6, .6) * .008
    lb, _ = label(lum < 1); ok = ~np.isin(lb, np.setdiff1d(np.unique(np.r_[lb[-1], lb[:, 0], lb[:, -1]]), [0])); low = G(lum * ok, 160) / np.maximum(G(ok.astype(float), 160), .05); a = a * (112 / np.maximum(low, 30))[..., None] ** .8
    yy, xx = np.mgrid[0:H_, 0:W_]; e = np.minimum.reduce([xx, W_ - 1 - xx, yy, H_ - 1 - yy, edt(G(ok.astype(float), 3) > .97)]); al = np.clip(e / 60, 0, 1); al = al * al * (3 - 2 * al)
    w = 2048; hh = round(H_ * w / W_); Image.fromarray(np.dstack([a.clip(0, 255), al * 255]).astype(np.uint8), 'RGBA').resize((w, hh), Image.LANCZOS).save(f'{OUT}/{name}.webp', quality=80, method=6)
    gy, gx = np.gradient(h * PPM); nz = 1 / np.sqrt(1 + (gx * .9) ** 2 + (gy * .9) ** 2); n = np.dstack([-gx * .9 * nz, gy * .9 * nz, nz]); Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).resize((1024, hh // 2), Image.LANCZOS).save(f'{OUT}/{name}-n.webp', quality=82, method=6)
    q = ((np.clip(h * np.minimum(1, al * 1.0), HMIN, HMAX) - HMIN) / (HMAX - HMIN) * 255).round().astype(np.uint8); Image.fromarray(q).resize((round(W_ / PPM / .04), round(H_ / PPM / .04)), Image.LANCZOS).save(f'{OUT}/{name}-h.png'); print(name, W_ / PPM, H_ / PPM)
    return a
PPM = 200
# ---------- Yedi Kardeş ----------
a = np.asarray(Image.open(YK).convert('RGB'), float); sz = (a.shape[1], a.shape[0]); s = 1.881; S = lambda ps: [(x * s, y * s) for x, y in ps]
LL = [(102, 945), (108, 925), (122, 914), (145, 914), (165, 925), (185, 945), (200, 951), (235, 957), (268, 963), (240, 935), (250, 918), (262, 925), (275, 945), (280, 915), (292, 930), (305, 935), (322, 935), (330, 925), (318, 905), (316, 870), (325, 855), (350, 847), (375, 850), (392, 870), (405, 900), (408, 940), (410, 985), (400, 1010), (383, 1040), (385, 1060), (408, 1085), (412, 1098), (365, 1098), (350, 1060), (340, 1062), (346, 1085), (348, 1097), (318, 1098), (302, 1080), (315, 1050), (300, 1010), (270, 1008), (215, 998), (210, 1020), (212, 1060), (205, 1080), (195, 1095), (125, 1095), (112, 1070), (102, 1035), (112, 1000), (118, 965)]
LLh = [[(120, 932), (140, 921), (165, 935), (182, 948), (130, 950)], [(135, 1045), (160, 1035), (172, 1045), (178, 1068), (150, 1068)]]
RL = [(1472, 850), (1480, 835), (1500, 829), (1530, 838), (1548, 860), (1550, 890), (1540, 915), (1560, 930), (1575, 915), (1590, 905), (1596, 920), (1614, 922), (1610, 945), (1628, 918), (1650, 930), (1680, 918), (1710, 915), (1738, 925), (1743, 945), (1730, 965), (1740, 990), (1745, 1030), (1743, 1086), (1690, 1090), (1682, 1080), (1715, 1065), (1725, 1050), (1695, 1035), (1688, 1045), (1685, 1068), (1678, 1088), (1632, 1088), (1632, 1068), (1655, 1062), (1650, 1012), (1600, 1018), (1560, 1025), (1540, 1055), (1547, 1086), (1510, 1088), (1508, 1065), (1500, 1088), (1464, 1088), (1466, 1068), (1482, 1060), (1485, 1020), (1470, 990), (1462, 960), (1468, 935), (1480, 915), (1472, 885)]
RLh = [[(1628, 928), (1650, 940), (1690, 932), (1722, 925), (1735, 940), (1715, 949), (1660, 944), (1622, 945)]]
EA = [(845, 560), (870, 548), (930, 545), (985, 552), (1010, 575), (1030, 610), (1040, 640), (1032, 690), (1030, 750), (1040, 770), (1038, 810), (1010, 838), (930, 843), (850, 835), (815, 810), (812, 770), (820, 740), (815, 690), (818, 640), (825, 600)]
h = np.zeros(a.shape[:2]); fig = np.zeros_like(h); lum = G(a.mean(-1), 1.5)
for p, ho in ((LL, LLh), (RL, RLh)): m = poly(sz, p) & ~poly(sz, *ho); h = np.maximum(h, dome(m, 26, .30)); fig = np.maximum(fig, m)
for x, y in ((355, 882), (1511, 872)): m = poly(sz, [(x + 38 * np.cos(t), y + 42 * np.sin(t)) for t in np.linspace(0, 6.28, 24)]); h = np.maximum(h, dome(m, 34, .36, .7))
m = poly(sz, EA); sh = np.clip((lum - 28) / 45, .12, 1); h = np.maximum(h, dome(m, 16, .24, .6) * G(sh, 2)); fig = np.maximum(fig, m)
top = [(0, 1115), (485, 1115), (487, 974), (1388, 974), (1390, 1113), (2069, 1113)]
import math
arc = lambda cx, cy, r, a0, a1: [(cx + r * math.cos(math.radians(t)), cy - r * math.sin(math.radians(t))) for t in np.linspace(a0, a1, 14)]
crown = S([(368, 187), (370, 160), (380, 132), (398, 113), (424, 100), (430, 80), (452, 60), (490, 50), (528, 60), (550, 82), (556, 98), (582, 112), (602, 140), (608, 187)])
for ps, w, d in ((top, 26, .13), (S([(85, 270), (252, 270), (252, 187), (368, 187)]), 20, .11), (crown, 20, .11), (S([(608, 187), (728, 187), (728, 272), (885, 272)]), 20, .11)): m = line(sz, ps, w); h = np.maximum(h, dome(m, 8, d)); fig = np.maximum(fig, .3 * m)
txt = poly(sz, [(530, 1025), (1348, 1025), (1348, 1165), (2069, 1165), (2069, 1300), (1290, 1310), (1290, 1450), (590, 1450), (590, 1310), (0, 1300), (0, 1165), (530, 1165)]); tl = np.clip((lum - G(lum, 22)) / 30 + .55, 0, 1); h = np.where(txt, np.maximum(h, tl * .045), h)
ayk = finish(a, h, 'yk-cephe', fig)
# kuşağın fotoğrafta görünen iki yanından şerit (burcun kalan çevresine)
st = np.concatenate([ayk[1085:1320, 1400:2060], ayk[1085:1320, 10:480]], 1)
def seam(b, k=40):
    w = b.shape[1]; o = b[:, k:].copy(); t = np.linspace(0, 1, k)[None, :, None]; o[:, -k:] = b[:, -k:] * (1 - t) + b[:, :k] * t; return o
Image.fromarray(seam(st).clip(0, 255).astype(np.uint8)).resize((1024, 222), Image.LANCZOS).save(f'{OUT}/yk-kusak.webp', quality=82, method=6); print('yk kuşak m', (st.shape[1] - 40) / PPM, 235 / PPM)
# ---------- Ulu Beden ----------
a = np.asarray(Image.open(UB).convert('RGB'), float); sz = (a.shape[1], a.shape[0]); s = 1.1464
h = np.zeros(a.shape[:2]); fig = np.zeros_like(h); lum = G(a.mean(-1), 1.2)
fr = [((165, 352), (305, 470)), ((990, 355), (1125, 470)), ((155, 712), (300, 825)), ((990, 715), (1130, 830))]
for (x0, y0), (x1, y1) in fr: h[y0:y1, x0:x1] = -.07
h[poly(sz, [(648, 130), (690, 165), (700, 215), (715, 215), (715, 390), (590, 390), (590, 200), (610, 160)])] = -.06
F = [[(183, 405), (200, 390), (215, 395), (235, 395), (238, 372), (250, 368), (258, 385), (262, 370), (275, 364), (287, 372), (287, 392), (280, 408), (280, 440), (288, 452), (282, 462), (265, 462), (245, 440), (225, 440), (232, 460), (205, 462), (205, 450), (200, 440), (206, 462), (185, 462), (182, 440), (178, 425)],
     [(1010, 378), (1025, 372), (1050, 370), (1060, 385), (1090, 385), (1100, 400), (1103, 430), (1103, 455), (1085, 458), (1080, 430), (1075, 455), (1065, 460), (1070, 435), (1045, 437), (1025, 458), (1005, 456), (1008, 420), (1008, 395)],
     [(172, 735), (180, 727), (200, 728), (207, 745), (240, 745), (262, 735), (275, 755), (275, 800), (270, 820), (255, 820), (252, 795), (215, 790), (222, 820), (205, 820), (195, 800), (180, 790), (172, 770)],
     [(1003, 770), (1010, 745), (1040, 742), (1090, 742), (1108, 755), (1108, 780), (1100, 800), (1085, 800), (1075, 780), (1070, 795), (1075, 820), (1055, 820), (1055, 795), (1030, 800), (1020, 820), (1003, 820)],
     [(600, 280), (615, 262), (615, 245), (640, 250), (660, 242), (678, 255), (678, 270), (684, 290), (684, 340), (684, 360), (645, 368), (600, 360), (597, 340), (600, 310)]]
for p in F: m = poly(sz, p); h = np.where(m, h + dome(m, 14, .20) * (1 if p is not F[4] else G(np.clip((lum - 20) / 40, .2, 1), 1.5)), h); fig = np.maximum(fig, m)
for (x0, y0), (x1, y1) in (((568, 45), (728, 108)), ((160, 262), (308, 318)), ((990, 262), (1140, 316))): m = poly(sz, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]); h = np.where(m, dome(m, 10, .13) * G(np.clip((lum - 15) / 45, .25, 1), 1.2), h); fig = np.maximum(fig, m)
tp = S([(0, 443), (322, 443), (322, 372), (795, 372), (795, 443), (1100, 443)]); bt = S([(0, 565), (320, 565), (320, 648), (805, 648), (805, 565), (1100, 565)])
for ps in (tp, bt): m = line(sz, ps, 34); h = np.maximum(h, dome(m, 12, .15)); fig = np.maximum(fig, .3 * m)
txt = poly(sz, S([(352, 405), (775, 405), (775, 478), (1100, 478), (1100, 545), (775, 545), (775, 620), (352, 620), (352, 545), (0, 545), (0, 478), (352, 478)]), S([(478, 750), (640, 750), (640, 812), (478, 812)])); tl = np.clip((lum - G(lum, 16)) / 26 + .55, 0, 1); h = np.where(txt, np.maximum(h, -.02 + tl * .05), h)
aub = finish(a, h, 'ub-cephe', fig)
st = np.concatenate([aub[478:672, 960:1255], aub[478:672, 6:350]], 1); Image.fromarray(seam(st, 24).clip(0, 255).astype(np.uint8)).resize((1024, 322), Image.LANCZOS).save(f'{OUT}/ub-kusak.webp', quality=82, method=6); print('ub kuşak m', (st.shape[1] - 24) / PPM, 194 / PPM)
# ---------- bazalt örgü ----------
rng = np.random.default_rng(4); src = np.concatenate([ayk[1330:1470, 700:1900]], 1); sl = src.mean(-1); hi = G((sl > np.median(sl) + 34).astype(float), 1.5) + G((sl < 8).astype(float), 1)
# gözenekli bazalt yüzü: renk ve oynaklık fotoğrafın temiz yüzeyinden ölçülür, gözenekler üretilir (fotoğraftaki derz ve yazı karışmasın)
clean = src[:, 720:1180]; cm = np.median(clean.reshape(-1, 3), 0); M = 1600
nz_ = lambda s: (lambda g: g / g.std())(G(rng.normal(0, 1, (M, M)), s, mode='wrap'))
pore = np.clip(nz_(1.5) - 1.75, 0, 1.1) + np.clip(nz_(2.8) - 2.2, 0, .9) * 1.1
FIELD = cm + (nz_(.7) * 7 + nz_(3) * 4 + nz_(16) * 4 + nz_(45) * 4 - pore * 62)[..., None]
def grain(w, hh):
    y, x = rng.integers(0, M - hh), rng.integers(0, M - w); return FIELD[y:y + hh, x:x + w]
def ashlar(name, N, metre, rows, wr, joint, mort, var, rough, tint=(1, 1, 1)):
    ppm = N / metre; col = np.zeros((N, N, 3)); hh = np.full((N, N), 0.); ys = np.linspace(0, N, rows + 1).round().astype(int)
    if rough: ys[1:-1] += rng.integers(-6, 7, rows - 1)
    base = np.array(mort, float) + rng.normal(0, 7, (N, N, 1)) ; col[:] = base
    for r in range(rows):
        x = int(rng.uniform(0, wr[0] * ppm)); x0 = x; cuts = [x]
        while cuts[-1] < x0 + N: cuts.append(cuts[-1] + int(rng.uniform(*wr) * ppm))
        cuts = np.array(cuts); cuts = (x0 + (cuts - x0) * N / (cuts[-1] - x0)).round().astype(int)
        for c0, c1 in zip(cuts, cuts[1:]):
            w, h_ = c1 - c0, ys[r + 1] - ys[r]; g = grain(w, h_) * rng.uniform(1 - var, 1 + var) * np.array(tint) * np.array([1 + rng.normal(0, .008), 1, 1 - rng.normal(0, .012)])
            yy, xx = np.mgrid[0:h_, 0:w]; d = np.minimum.reduce([xx, w - 1 - xx, yy, h_ - 1 - yy]).astype(float)
            if rough: d = d + G(rng.normal(0, 1, (h_, w)), 5) * 22 - np.maximum(0, 9 - np.minimum(xx, w - 1 - xx)) * np.maximum(0, 9 - np.minimum(yy, h_ - 1 - yy)) * .09
            k = np.clip((d - joint) / 1.6, 0, 1); X = (np.arange(c0, c1)) % N; col[ys[r]:ys[r + 1], X] = col[ys[r]:ys[r + 1], X] * (1 - k[..., None]) + g * k[..., None]
            hh[ys[r]:ys[r + 1], X] = np.clip(d / (14 if rough else 4), 0, 1) * k + G(g.mean(-1) - g.mean(), 1) / 60 * k + (G(rng.normal(0, 1, (h_, w)), 12) * 4 * k if rough else 0)
    Image.fromarray(col.clip(0, 255).astype(np.uint8)).save(f'{OUT}/{name}.webp', quality=80, method=6)
    p = np.pad(hh, 1, mode='wrap'); gx, gy = (p[1:-1, 2:] - p[1:-1, :-2]) * 1.1, (p[2:, 1:-1] - p[:-2, 1:-1]) * 1.1; nz = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); Image.fromarray(((np.dstack([-gx * nz, gy * nz, nz]) * .5 + .5) * 255).astype(np.uint8)).resize((N // 2, N // 2), Image.LANCZOS).save(f'{OUT}/{name}-n.webp', quality=80, method=6)
ashlar('kesme', 1024, 4.4, 13, (.42, .85), 1.0, (168, 162, 154), .10, False)
ashlar('kaba', 1024, 5.0, 12, (.4, 1.0), 1.4, (128, 121, 112), .20, True, (.92, .91, .90))
# ---------- Mardin Kapı kitabeleri ----------
def coeffs(dst, src):
    A = []
    for (x, y), (u, v) in zip(dst, src): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
    return np.linalg.solve(np.array(A, float), np.array(src, float).ravel())
def plate(p, quad, w, hh, name):
    im = Image.open(p).convert('RGB').transform((w, hh), Image.PERSPECTIVE, coeffs([(0, 0), (w, 0), (w, hh), (0, hh)], quad), Image.BICUBIC); t = np.asarray(im, float); l = t.mean(-1); t = t * .55 + l[..., None] * .45 * np.array([1.02, 1, .96])
    Image.fromarray(t.clip(0, 255).astype(np.uint8)).save(f'{OUT}/{name}.webp', quality=82, method=6)
i3 = Image.open(MK3); f = i3.width / 640; plate(MK3, [(40 * f, 204 * f), (592 * f, 198 * f), (597 * f, 276 * f), (45 * f, 280 * f)], 1024, 146, 'mk-kitabe')
i7 = Image.open(MK7); f = i7.width / 640; plate(MK7, [(18 * f, 118 * f), (638 * f, 114 * f), (638 * f, 256 * f), (18 * f, 260 * f)], 1024, 236, 'mk-hayvan')
i2 = Image.open(MK2).convert('RGB'); i2.crop((int(i2.width * .10), int(i2.height * .13), int(i2.width * .92), int(i2.height * .87))).resize((256, 360)).save(f'{OUT}/kapi-demir.webp', quality=80)
