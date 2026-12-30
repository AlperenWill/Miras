#!/usr/bin/env python3
"""Tek yere özgü çizilmiş dokular ('img:' malzemeleri). Çalıştırma: python scripts/yer_ozel_doku.py YER CALISMA"""
import os, sys
YER, CAL = sys.argv[1:3]; OUT = f'{CAL}/{YER}'; os.makedirs(OUT, exist_ok=True); sys.argv = [sys.argv[0], OUT, OUT]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from sumela_doku import fbm
pi, sin, cos = np.pi, np.sin, np.cos
def bitir(ad, im, w, h, eski=.06, leke=.06, q=88):
    a = np.asarray(im.convert('RGB').resize((w, h), Image.LANCZOS), np.float32) / 255; g = a.mean(-1, keepdims=True); a = g + (a - g) * (1 - eski); n = np.asarray(Image.fromarray(fbm(512, 512, 7, 4, 6, .6).astype(np.float32)).resize((w, h))); Image.fromarray((np.clip(a * (1 + leke * n)[..., None], 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/{ad}.webp', quality=q, method=5); print(ad, w, h)
def cokgen(c, R, n, f=0): return [(c[0] + R * cos(f + 2 * pi * i / n), c[1] + R * sin(f + 2 * pi * i / n)) for i in range(n)]
def yildizp(c, R, r, n, f=0): return [(c[0] + (R if i % 2 == 0 else r) * cos(f + pi * i / n), c[1] + (R if i % 2 == 0 else r) * sin(f + pi * i / n)) for i in range(2 * n)]
def karatay():
    # kubbe: Mercator tuval; yıldızlar yukarı çıktıkça doğru oranda küçülür. 24 kollu güneşler ve aralarındaki geçmeler
    W, H = 4096, 1408; im = Image.new('RGB', (W, H), '#0f1c38'); d = ImageDraw.Draw(im); n = 8; m = W / n; sat = H / 3; AK, FI, LA = '#e9e3d2', '#1b97a3', '#132a55'
    M = [((i + (j % 2) * .5) * m, H - (j + .5) * sat) for j in range(-1, 5) for i in range(-1, n + 2)]
    for c in M:
        for k in range(24):
            a = 2 * pi * k / 24; R = m * (.55 if k % 2 else .46)
            for g, renk in ((.050, AK), (.030, FI if k % 2 else LA)): d.polygon([(c[0] + m * .2 * cos(a - g * .8), c[1] + m * .2 * sin(a - g * .8)), (c[0] + R * .8 * cos(a - g), c[1] + R * .8 * sin(a - g)), (c[0] + R * (1 if g > .04 else .97) * cos(a), c[1] + R * (1 if g > .04 else .97) * sin(a)), (c[0] + R * .8 * cos(a + g), c[1] + R * .8 * sin(a + g)), (c[0] + m * .2 * cos(a + g * .8), c[1] + m * .2 * sin(a + g * .8))], fill=renk)
    for c in M:
        for e in ((m * .5, 0), (m * .25, sat * .5), (-m * .25, sat * .5)): z = (c[0] + e[0], c[1] + e[1]); d.polygon(yildizp(z, m * .075, m * .035, 5, .3), fill=AK); d.polygon(yildizp(z, m * .055, m * .024, 5, .3), fill=FI)
        d.polygon(yildizp(c, m * .27, m * .20, 24), fill=AK); d.polygon(yildizp(c, m * .25, m * .185, 24), fill=FI); d.ellipse([c[0] - m * .15, c[1] - m * .15, c[0] + m * .15, c[1] + m * .15], fill=AK); d.polygon(yildizp(c, m * .14, m * .10, 12), fill=LA); d.polygon(yildizp(c, m * .08, m * .045, 6), fill=FI); d.ellipse([c[0] - 12, c[1] - 12, c[0] + 12, c[1] + 12], fill=AK)
    bitir('kubbe', im, 3072, 1056, .04, .05)
    # Kubadabad yıldız-haç çinileri: yıldızlarda sadeleştirilmiş kuş, balık ve bitki
    N = 2048; m = N // 4; im = Image.new('RGB', (N, N), '#2a9aa0'); d = ImageDraw.Draw(im); r = np.random.default_rng(4)
    for j in range(5):
        for i in range(5):
            c = (i * m, j * m); R = m * .5; S8 = [p for k in range(8) for p in ((c[0] + R * cos(pi / 4 * k), c[1] + R * sin(pi / 4 * k)), (c[0] + R * .765 * cos(pi / 4 * k + pi / 8), c[1] + R * .765 * sin(pi / 4 * k + pi / 8)))]; d.polygon(S8, fill='#e8e1cb', outline='#6b6558'); t = (i % 4 * 5 + j % 4 * 3) % 4; K = '#7a5a34' if (i + j) % 2 else '#26456f'; x, y = c
            d.line(S8 + S8[:1], fill='#8a8272', width=7)
            if t == 0: d.ellipse([x - 105, y - 40, x + 70, y + 62], fill=K); d.ellipse([x + 38, y - 108, x + 100, y - 46], fill=K); d.polygon([(x + 98, y - 84), (x + 132, y - 70), (x + 94, y - 62)], fill=K); d.polygon([(x - 90, y + 6), (x - 178, y - 44), (x - 168, y + 40)], fill=K); d.arc([x - 70, y - 34, x + 40, y + 50], 20, 200, fill='#e8e1cb', width=9); [d.line([(x + q, y + 58), (x + q, y + 108)], fill=K, width=9) for q in (-22, 12)]
            elif t == 1: [(d.ellipse([x + 92 * cos(a) - 36, y + 92 * sin(a) - 36, x + 92 * cos(a) + 36, y + 92 * sin(a) + 36], fill=K), d.line([(x, y), (x + 92 * cos(a), y + 92 * sin(a))], fill=K, width=14)) for a in [pi / 4 * q for q in range(8)]]; d.ellipse([x - 38, y - 38, x + 38, y + 38], fill='#2a9aa0')
            elif t == 2: [(d.ellipse([x - 110, y + s * 52 - 34, x + 76, y + s * 52 + 34], fill=K), d.polygon([(x + 66, y + s * 52), (x + 128, y + s * 52 - 38), (x + 128, y + s * 52 + 38)], fill=K)) for s in (-1, 1)]
            else: d.ellipse([x - 52, y - 118, x + 52, y - 14], fill='#e0c9a8', outline=K, width=10); d.polygon([(x - 92, y + 128), (x - 52, y - 4), (x + 52, y - 4), (x + 92, y + 128)], fill=K); d.arc([x - 66, y - 136, x + 66, y - 6], 150, 390, fill=K, width=22); [d.ellipse([x + q - 6, y - 72, x + q + 6, y - 60], fill='#33261c') for q in (-19, 19)]; [d.ellipse([x + q - 9, y + 40 + w, x + q + 9, y + 58 + w], fill='#e8e1cb') for q in (-34, 0, 34) for w in (0, 40)]
    bitir('kubadabad', im, 1024, 1024, .05, .05)
def mevlana():
    # kalem işi: krem zemin, dilimli şemseler, rumi kıvrımlar (tekrarlanabilir 2,4 m karo)
    N = 2048; im = Image.new('RGB', (N, N), '#e9dfc6'); d = ImageDraw.Draw(im); KI, LA, YE, AL, KO = '#9c3b2c', '#27466e', '#4d6f55', '#c79a45', '#3b2a22'
    def ruz(c, R, k=1, f=0.):
        for i in range(8):
            a = f + pi / 4 * i; P = [(c[0] + R * (.2 + .8 * t) * cos(a + .42 * sin(t * pi * 1.2)), c[1] + R * (.2 + .8 * t) * sin(a + .42 * sin(t * pi * 1.2))) for t in np.linspace(0, 1, 26)]; d.line(P, fill=YE, width=9, joint='curve')
            for t, s, q in ((.35, .075, KI), (.6, .09, LA), (.85, .07, KI)): p = P[int(t * 25)]; d.polygon([(p[0] + R * s * r_ * cos(a + t_), p[1] + R * s * r_ * sin(a + t_)) for t_, r_ in ((0, 1.7), (.8, .8), (1.9, 1), (3.1, .5), (4.4, 1), (5.5, .8))], fill=q)
    def semse(c, R, n=12):
        for f, q in ((1, AL), (.95, LA), (.70, AL), (.665, KI), (.36, AL), (.33, LA)): d.polygon([(c[0] + R * f * (1 + .10 * abs(cos(n * a / 2))) * cos(a), c[1] + R * f * (1 + .10 * abs(cos(n * a / 2))) * sin(a)) for a in np.linspace(0, 2 * pi, 240)], fill=q)
        for i in range(n): a = 2 * pi * i / n + pi / n; p = (c[0] + R * .82 * cos(a), c[1] + R * .82 * sin(a)); d.ellipse([p[0] - R * .07, p[1] - R * .07, p[0] + R * .07, p[1] + R * .07], fill='#e9dfc6'); q = (c[0] + R * .51 * cos(a), c[1] + R * .51 * sin(a)); d.polygon(yildizp(q, R * .085, R * .03, 5, a), fill=AL)
        d.polygon(yildizp(c, R * .24, R * .1, 8), fill='#e9dfc6')
    for c in ((0, 0), (N, 0), (0, N), (N, N), (N / 2, N / 2)): ruz(c, N * .46, f=.2)
    for c in ((0, 0), (N, 0), (0, N), (N, N)): semse(c, N * .17, 10)
    semse((N / 2, N / 2), N * .23, 14)
    for c in ((N / 2, 0), (N / 2, N), (0, N / 2), (N, N / 2)): d.polygon(yildizp(c, N * .05, N * .024, 8), fill=KI); d.ellipse([c[0] - 22, c[1] - 22, c[0] + 22, c[1] + 22], fill=AL)
    bitir('nakis', im, 1024, 1024, .12, .05)
def ayna(im, w=1024): a = np.asarray(im.resize((w // 2, w // 2), Image.LANCZOS)); a = np.concatenate([a, a[:, ::-1]], 1); return Image.fromarray(np.concatenate([a, a[::-1]], 0))
def dolgu(im): a = np.asarray(im).copy(); m = np.asarray(Image.fromarray(((a.sum(-1) < 30) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0; a[m] = (186, 166, 138); return Image.fromarray(a)
def fresk_tarama():
    """Gerçek freskler: Göreme Meryem Ana (andrea.notarstefano) ve Ihlara (JaminWolfe) taramalarının yer_orto.py ile alınmış dik görünüşlerinden. CC BY 4.0, docs/TARAMALAR.md"""
    O = 'public/yer/doku'; ac = lambda ad: Image.open(f'{os.path.dirname(sys.argv[2])}/{ad}.png').convert('RGB'); M, E, I = ac('OM-ust'), ac('OM-e'), ac('OI-ust'); k = M.width / 900; kes = lambda im, x, y, w, h: dolgu(im.crop([int(v * im.width / 900) for v in (x, y, x + w, y + h)])); kay = lambda ad, im: (im.save(f'{O}/{ad}.webp', quality=84, method=5), print(ad, im.size))
    kay('fresk-tonoz', ayna(kes(M, 252, 196, 250, 250)))
    N = 1024; Y, X = np.mgrid[0:N, 0:N]; dx, dy = (X - N / 2) / (N / 2), (Y - N / 2) / (N / 2); r = np.hypot(dx, dy); a = np.arctan2(dy, dx); im = np.zeros((N, N, 3), np.uint8)
    med = np.asarray(kes(I, 531, 351, 148, 148).resize((N, N), Image.LANCZOS)); q = r < .42; im[q] = med[np.clip((dy[q] / .42 * .5 + .5) * N, 0, N - 1).astype(int), np.clip((dx[q] / .42 * .5 + .5) * N, 0, N - 1).astype(int)]
    ser = np.asarray(kes(M, 256, 325, 88, 122).rotate(90, expand=True).resize((1220, 880), Image.LANCZOS)); u = (a / (2 * pi) + .5) * 6; f = np.abs((u % 2) - 1); v = np.clip((r - .42) / .58, 0, 1); q = r >= .42; im[q] = ser[((1 - v[q]) * 879).astype(int), (f[q] * 1219).astype(int)]; kay('fresk-kubbe', Image.fromarray(im))
    a = np.asarray(kes(E, 318, 252, 213, 213).resize((512, 512), Image.LANCZOS)); a = np.concatenate([a, a[:, ::-1]], 1); kay('fresk-aziz', Image.fromarray(np.concatenate([a, a], 0)))
def fresk():
    r = np.random.default_rng(3); N = 2048; O = 'public/yer/doku'
    def son(ad, im, w=1024, h=1024, q=84):
        a = np.asarray(im.convert('RGB').resize((w, h), Image.LANCZOS), np.float32) / 255; G = np.asarray(Image.fromarray(fbm(512, 512, 11, 4, 6, .62).astype(np.float32)).resize((w, h))); I = np.asarray(Image.fromarray(fbm(1024, 1024, 5, 16, 6, .7).astype(np.float32)).resize((w, h))); g = a.mean(-1, keepdims=True); a = g + (a - g) * .82; a = a * (1 + .16 * G + .12 * I)[..., None]; k = np.clip((I * .6 + G * .8 - .62) * 7, 0, 1)[..., None]; siva = np.array([.80, .73, .60]) * (1 + .1 * I)[..., None]; a = a * (1 - k) + siva * k; Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{O}/{ad}.webp', quality=q, method=5); print(ad, w, h)
    im = Image.new('RGB', (N, N), '#ded2b6'); d = ImageDraw.Draw(im); K = '#9c3f2a'                           # kırmızı aşı boyalı geometrik bezeme (Azize Barbara tarzı)
    for y in np.arange(0, N, N / 8): d.line([(0, y), (N, y)], fill=K, width=7)
    for j in range(8):
        for x in np.arange((j % 2) * N / 16, N, N / 8): d.line([(x, j * N / 8), (x, (j + 1) * N / 8)], fill=K, width=6)
    for c in ((N * .28, N * .3), (N * .78, N * .78)): d.ellipse([c[0] - 250, c[1] - 250, c[0] + 250, c[1] + 250], fill='#ded2b6', outline=K, width=26); [d.pieslice([c[0] - 190, c[1] - 190, c[0] + 190, c[1] + 190], a - 24, a + 24, fill=K) for a in (0, 90, 180, 270)]; d.ellipse([c[0] - 46, c[1] - 46, c[0] + 46, c[1] + 46], fill='#ded2b6')
    for c in ((N * .75, N * .27), (N * .25, N * .76)): [d.polygon([(c[0] + 210 * cos(a - .1), c[1] + 210 * sin(a - .1)), (c[0] + 210 * cos(a + .1), c[1] + 210 * sin(a + .1)), (c[0] + 60 * cos(a), c[1] + 60 * sin(a))], fill=K) for a in np.arange(0, 2 * pi, pi / 6)]; d.ellipse([c[0] - 60, c[1] - 60, c[0] + 60, c[1] + 60], outline=K, width=16)
    d.rectangle([0, 0, N, 60], fill=K); [d.polygon([(x, 8), (x + 42, 52), (x + 84, 8)], fill='#ded2b6') for x in np.arange(0, N, N / 24)]; son('fresk-asi', im)
def kabartma(ad, W, H, K, px=230, renk='#a8a08f', tohum=5, asin=.5, guc=7., puruz=1.):
    """Kaya yüzünde alçak kabartma: yuvarlak uçlu parçalardan yükseklik haritası → yandan ışıklı doku. K: [(x1, y1, x2, y2, r1, r2, h)] metre, y yukarı"""
    from scipy.ndimage import gaussian_filter as gf
    w, h = int(W * px), int(H * px); X, Y = np.meshgrid(np.linspace(-W / 2, W / 2, w), np.linspace(H, 0, h)); Z = np.zeros((h, w)); E = np.zeros((h, w)); N = lambda s, t, o=6: np.asarray(Image.fromarray(fbm(1024, 1024, tohum + s, t, o, .62).astype(np.float32)).resize((max(w, 1024), max(h, 1024))).crop((0, 0, w, h)))
    n1, n2 = N(1, 5), N(2, 24); X = X + .006 * n2; Y = Y + .006 * n1
    for x1, y1, x2, y2, r1, r2, k in K:
        dx, dy = x2 - x1, y2 - y1; L = dx * dx + dy * dy; t = np.clip(((X - x1) * dx + (Y - y1) * dy) / L, 0, 1) if L > 1e-9 else 0 * X; d = np.hypot(X - x1 - t * dx, Y - y1 - t * dy) / (r1 + (r2 - r1) * t); q = np.maximum(0, 1 - d ** 3.2) ** .5 * abs(k)
        if k > 0: Z = np.maximum(Z, q)
        else: E = np.maximum(E, q)
    Z = gf(np.maximum(Z - E, 0), 1.6); Z = Z * (1 - asin * np.clip(n1 * .7 + .1, 0, 1)) + puruz * (.010 * n1 + .004 * n2); gy_, gx = np.gradient(Z, 1 / px); I = 1 + guc * .16 * (gx * .75 - gy_ * -.0 + gy_ * .75); ao = np.clip((Z - gf(Z, px * .05)) * 9, -.45, .22); base = np.array([int(renk[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    c = base * (1 + (.5 + .5 * puruz) * (.16 * n1 + .10 * n2))[..., None] * np.clip(I + ao, .35, 1.7)[..., None]; li = np.clip((N(3, 9) - .75) * 4, 0, 1)[..., None]; c = c * (1 - .35 * li) + np.array([.47, .43, .30]) * .35 * li; Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/{ad}.webp', quality=88); print(ad, w, h)
koy = lambda F, x, y, k, s=1: [(x + s * a * k, y + b * k, x + s * c * k, y + d * k, e * k, f * k, g * .5) for a, b, c, d, e, f, g in F]
TANRI = [(0, .80, 0, .82, .058, .05, .05), (0, .87, .012, 1.06, .052, .012, .045), (0, .5, 0, .71, .075, .095, .05), (0, .37, 0, .5, .09, .07, .05), (.02, .36, .10, .07, .04, .028, .045), (-.02, .36, -.09, .07, .04, .028, .04), (.09, .045, .17, .04, .026, .018, .04), (-.1, .045, -.03, .04, .026, .018, .035), (.06, .68, .17, .60, .026, .022, .045), (.17, .60, .19, .76, .022, .02, .045), (-.06, .68, -.13, .58, .026, .02, .04), (-.13, .58, -.2, .84, .016, .014, .04), (.045, .79, .075, .785, .02, .01, .05)]
TANRICA = [(0, .80, 0, .82, .055, .05, .05), (0, .87, 0, 1.0, .06, .064, .045), (0, .5, 0, .71, .07, .085, .05), (0, .07, 0, .5, .13, .075, .05), (.06, .045, .15, .04, .026, .018, .04), (.05, .68, .16, .62, .024, .02, .045), (.16, .62, .17, .78, .02, .018, .045), (.05, .64, .14, .54, .024, .02, .04), (-.05, .78, -.09, .5, .03, .02, .03), (.045, .79, .07, .785, .02, .01, .05)]
def hattusa():
    r = np.random.default_rng(4); sira = lambda F, n, w, k, s, y=.12: [q for i in range(n) for q in koy(F, -w / 2 + (i + .5) * w / n, y, k * r.uniform(.96, 1.05), s)]
    ORAK = [(.17, .62, .30, .98, .018, .022, .05), (.30, .98, .20, 1.10, .022, .012, .05)]; TOPUZ = [(-.2, .55, -.2, .95, .018, .018, .05), (-.2, .98, -.2, 1.0, .05, .05, .055)]
    kabartma('tanrilar', 8.2, 1.9, sira(TANRI, 8, 8.2, 1.5, 1), tohum=11); kabartma('tanricalar', 6.2, 1.9, sira(TANRICA, 6, 6.2, 1.5, -1), tohum=23)
    dag = lambda x: [(x, .05, x, .42, .30, .17, .05), (x, .5, x, .56, .12, .11, .055), (x, .62, x, .78, .09, .02, .05)]; pars = [(1.5, .55, 2.5, .6, .17, .15, .06), (2.6, .72, 2.68, .78, .13, .11, .065), (1.6, .5, 1.55, .12, .06, .045, .055), (2.4, .5, 2.5, .12, .06, .045, .055), (1.35, .6, 1.12, .95, .04, .025, .045)]
    kabartma('ana', 9.6, 3.0, dag(-1.35) + dag(-.65) + koy(TANRI, -1.0, .62, 2.0) + koy(TOPUZ, -1.0, .62, 2.0) + koy(TANRI, -2.9, .62, 1.85) + koy(ORAK, -2.9, .62, 1.85) + koy(TANRI, -4.1, .5, 1.6) + koy(TANRICA, .95 + .15, .62, 1.95, -1) + [(-x + 3.0 if 0 else x - .4, y + .02, a - .4, b + .02, c, d, e) for x, y, a, b, c, d, e in pars] + koy(TANRI, 2.6, .85, 1.5, -1) + koy(TANRICA, 3.45, .85, 1.45, -1) + koy(TANRICA, 4.25, .85, 1.45, -1), tohum=31)
    kabartma('oniki', 6.2, 1.55, sira(TANRI + ORAK, 12, 6.1, 1.22, 1, .1), tohum=41); kabartma('sarruma', 1.8, 2.7, koy(TANRI, .12, .2, 2.15, -1) + koy(TANRICA, -.38, .25, 1.45, -1), tohum=47)
    kabartma('kilic', 1.8, 3.2, [(0, .15, 0, 1.55, .03, .16, .07), (0, .15, 0, 1.5, .012, .02, -.02), (0, 1.62, 0, 1.95, .20, .20, .08), (-.36, 1.72, -.36, 2.1, .13, .16, .09), (.36, 1.72, .36, 2.1, .13, .16, .09), (-.36, 1.78, -.34, 1.8, .03, .03, -.05), (.36, 1.78, .34, 1.8, .03, .03, -.05), (0, 2.28, 0, 2.42, .18, .18, .1), (0, 2.5, 0, 2.95, .16, .03, .09), (-.07, 2.38, -.06, 2.38, .025, .025, -.04), (.07, 2.38, .06, 2.38, .025, .025, -.04), (0, 2.25, 0, 2.34, .03, .02, .13)], tohum=53)
    kabartma('tuthaliya', 2.6, 3.2, koy([(0, .80, 0, .84, .062, .06, .06), (0, .88, 0, .90, .075, .07, .06), (0, .08, 0, .66, .15, .10, .05), (.09, .05, .17, .04, .03, .02, .05), (.05, .66, .17, .60, .03, .025, .055), (.17, .46, .19, .92, .014, .014, .05), (.19, .92, .13, .97, .014, .02, .05), (-.02, .1, -.02, .6, .008, .008, -.015), (.05, .1, .05, .55, .008, .008, -.015), (-.08, .1, -.08, .55, .008, .008, -.015)], -.1, .3, 2.6) + dag(.0) + [(.75, 2.35, .75, 2.75, .05, .05, .05), (.55, 2.7, .95, 2.7, .05, .05, .05), (.75, 2.85, .75, 2.86, .13, .13, .05)], tohum=59)
def catalhoyuk():
    # Neolitik duvar resimleri: buluntulardan esinlenen temsilî düzenler (av, geometrik desen, yerleşim ve dağ)
    r = np.random.default_rng(3); AS, KA, KR = '#93331f', '#2e211b', '#ece2cf'
    def boya(ad, im, w, h):   # fırça izi: kenar titremesi, solma, sıva çatlağı
        im = im.filter(ImageFilter.GaussianBlur(2)); a = np.asarray(im, np.float32) / 255; H, W = a.shape[:2]; n = np.asarray(Image.fromarray(fbm(512, 512, 6, 4, 6, .6).astype(np.float32)).resize((W, H))); n = (n - n.mean()) / (n.std() + 1e-6); z = np.array([236, 226, 207]) / 255; k = np.clip(.88 - .22 * np.clip(n - .5, 0, 2), .25, 1)[..., None]; a = z + (a - z) * k; a *= (1 + .035 * n)[..., None]; Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS).save(f'{OUT}/{ad}.webp', quality=88)
    W, H = 3072, 1024; im = Image.new('RGB', (W, H), KR); d = ImageDraw.Draw(im)
    def boga(x, y, s, renk=AS):
        P = lambda L: [(x + a * s, y + b * s) for a, b in L]; d.polygon(P([(-3.2, -.6), (-2.6, -1.25), (-1.2, -1.15), (.4, -1.55), (1.7, -1.5), (2.5, -.95), (3.3, -.75), (3.75, -.1), (3.3, .3), (2.6, .15), (2.1, .75), (1.0, .95), (-1.2, .85), (-2.6, .8), (-3.2, .2)]), fill=renk)
        for lx in (-2.7, -2.0, 1.2, 1.9): d.polygon(P([(lx - .28, .5), (lx + .28, .5), (lx + .16, 2.1), (lx + .3, 2.25), (lx - .2, 2.25), (lx - .12, 2.1)]), fill=renk)
        d.line(P([(3.0, -.8), (3.2, -1.5), (3.8, -1.75)]), fill=renk, width=int(.18 * s)); d.line(P([(2.75, -.85), (2.75, -1.65), (3.2, -2.05)]), fill=renk, width=int(.18 * s)); d.line(P([(-3.1, -.6), (-3.6, .2), (-3.5, 1.2)]), fill=renk, width=int(.12 * s))
    def insan(x, y, s, y_=1, renk=AS, yay=True):
        P = lambda L: [(x + a * s * y_, y + b * s) for a, b in L]; d.ellipse([x - .22 * s, y - 1.5 * s, x + .22 * s, y - 1.06 * s], fill=renk); d.line(P([(0, -1.1), (-.05, 0)]), fill=renk, width=int(.34 * s)); d.line(P([(-.05, 0), (.45, .55), (.35, 1.15)]), fill=renk, width=int(.2 * s)); d.line(P([(-.05, 0), (-.5, .5), (-.75, 1.05)]), fill=renk, width=int(.2 * s)); d.line(P([(0, -.9), (.5, -.75), (.85, -1.0)]), fill=renk, width=int(.13 * s)); d.line(P([(0, -.9), (-.45, -.55), (-.25, -.2)]), fill=renk, width=int(.13 * s)); d.polygon(P([(-.3, -.3), (.25, -.3), (.35, .15), (-.4, .15)]), fill=KA)
        yay and d.arc([x + (.45 if y_ > 0 else -1.25) * s, y - 1.6 * s, x + (1.25 if y_ > 0 else -.45) * s, y - .3 * s], -80 if y_ > 0 else 100, 80 if y_ > 0 else 260, fill=KA, width=int(.09 * s))
    boga(1560, 470, 165)
    for x, y, s, k in ((330, 300, 110, 1), (560, 640, 118, 1), (780, 260, 95, 1), (250, 760, 100, 1), (850, 800, 92, 1), (2420, 320, 112, -1), (2660, 660, 116, -1), (2300, 760, 92, -1), (2850, 330, 96, -1), (1300, 900, 74, 1), (1800, 915, 74, -1)): insan(x, y, s, k, AS if (x // 10) % 3 else '#6b2a1c')
    d.rectangle([0, 0, W, 26], fill=AS); d.rectangle([0, H - 40, W, H], fill=AS); boya('av', im, 1536, 512)
    W = 2048; im = Image.new('RGB', (W, 1024), KR); d = ImageDraw.Draw(im); m = 256
    for i in range(8):
        for j in range(4):
            x, y = i * m, j * m; k = (i + j) % 2
            for q, renk in ((0, AS if k else KA), (42, KR), (74, KA if k else AS)): d.polygon([(x + m / 2, y + q), (x + m - q, y + m / 2), (x + m / 2, y + m - q), (x + q, y + m / 2)], fill=renk)
            d.rectangle([x + m / 2 - 14, y + m / 2 - 14, x + m / 2 + 14, y + m / 2 + 14], fill=KR)
    for i in range(33): d.polygon([(i * 64 - 32, 1024), (i * 64, 960), (i * 64 + 32, 1024)], fill=AS); d.polygon([(i * 64 - 32, 0), (i * 64, 64), (i * 64 + 32, 0)], fill=AS)
    boya('desen', im, 1024, 512)
    W, H = 2048, 1024; im = Image.new('RGB', (W, H), KR); d = ImageDraw.Draw(im); d.polygon([(560, 420), (760, 110), (870, 180), (980, 120), (1080, 210), (1210, 90), (1500, 430)], fill=AS)
    for _ in range(170): x, y = r.uniform(640, 1420), r.uniform(150, 420); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=KA)
    for k in range(5): d.line([(1210 + k * 14, 85), (1240 + k * 40, 20)], fill=KA, width=7)
    y = 500
    while y < 1000:
        x = 20 + r.uniform(0, 40)
        while x < W - 60: w = r.uniform(80, 170); h = r.uniform(70, 100); d.rectangle([x, y, x + w, y + h], outline=AS, width=11); r.random() < .75 and d.rectangle([x + w * .35, y + h * .35, x + w * .65, y + h * .65], fill=AS); x += w + r.uniform(8, 22)
        y += 112
    boya('dag', im, 1024, 512)
def trabzon_ayasofya():
    # kubbe altı zemini: renkli taş geçmeler (opus sectile) — temsilî; güney sundurması frizi: Âdem ile Havva'nın sahneleri, sadeleştirilmiş kabartma
    N = 2048; im = Image.new('RGB', (N, N), '#cfc8ba'); d = ImageDraw.Draw(im); C = ['#7d2f2b', '#2f5a4e', '#e6dfd0', '#3a3d44', '#b88a4a', '#8e8a83']; c = N / 2; da = lambda x, y, r, f: d.ellipse([x - r, y - r, x + r, y + r], fill=f)
    for q in range(4): d.rectangle([q * 34 + 10, q * 34 + 10, N - q * 34 - 10, N - q * 34 - 10], outline=C[(1, 2, 0, 2)[q]], width=30)
    da(c, c, 820, C[2]); da(c, c, 790, C[1])
    for i in range(48): a = i * pi / 24; d.polygon([(c + 790 * cos(a), c + 790 * sin(a)), (c + 790 * cos(a + pi / 24), c + 790 * sin(a + pi / 24)), (c + 660 * cos(a + pi / 48), c + 660 * sin(a + pi / 48))], fill=C[2])
    da(c, c, 640, C[2]); da(c, c, 615, C[0]); [da(c + 470 * cos(i * pi / 4), c + 470 * sin(i * pi / 4), 138, C[2]) for i in range(8)]; [da(c + 470 * cos(i * pi / 4), c + 470 * sin(i * pi / 4), 118, C[(3, 1, 4, 5)[i % 4]]) for i in range(8)]; [d.polygon(yildizp((c + 470 * cos(i * pi / 4), c + 470 * sin(i * pi / 4)), 96, 44, 8), fill=C[2]) for i in range(8)]
    da(c, c, 300, C[2]); da(c, c, 276, C[5]); d.polygon(yildizp((c, c), 262, 150, 12), fill=C[3]); da(c, c, 120, C[4]); d.polygon(yildizp((c, c), 105, 50, 8), fill=C[2])
    for sx in (250, N - 250):
        for sy in (250, N - 250): da(sx, sy, 105, C[1]); d.polygon(yildizp((sx, sy), 96, 42, 8), fill=C[4])
    bitir('zemin', im, 1024, 1024, .12, .08)
    INS = [(0, .83, 0, .86, .055, .05, .06), (0, .52, 0, .73, .08, .095, .06), (0, .4, 0, .52, .085, .08, .055), (.025, .38, .05, .06, .042, .03, .05), (-.03, .38, -.04, .06, .042, .03, .05), (.07, .7, .16, .56, .028, .024, .05), (.16, .56, .12, .44, .024, .02, .05), (-.07, .7, -.17, .6, .028, .024, .05), (-.17, .6, -.2, .74, .022, .02, .05)]
    AGA = lambda x: [(x, .02, x, .55, .03, .024, .05)] + [(x + .13 * cos(a), .72 + .15 * sin(a), x + .13 * cos(a), .74 + .15 * sin(a), .06, .05, .05) for a in np.arange(6) * pi / 3] + [(x, .72, x, .74, .08, .07, .06)] + [(x + .05 * math.sin(q * 9), .05 + q, x + .05 * math.sin((q + .08) * 9), .13 + q, .018, .018, .085) for q in np.arange(0, .5, .08)]
    K = []; [K.extend(koy(INS, x, .04, 1.0, y)) for x, y in ((-3.5, 1), (-3.05, -1), (-2.1, 1), (-1.3, -1), (-.5, 1), (0, 1), (1.0, -1), (1.45, 1), (2.3, 1), (3.1, -1), (3.55, 1))]
    for x in (-1.7, .55, 2.72): K += [(a + 0 * x, b + .04, e, f + .04, g, h, z) for a, b, e, f, g, h, z in AGA(x)]
    kabartma('friz', 8.0, 1.2, K, px=190, renk='#b9ad96', tohum=9, asin=.35)
    KA = [(0, .28, 0, .62, .15, .17, .10), (.02, .74, .05, .80, .085, .07, .09), (.11, .79, .18, .76, .03, .012, .08), (0, .1, 0, .24, .13, .07, .06), (-.05, .1, -.09, .06, .03, .02, .06), (.05, .1, .09, .06, .03, .02, .06)]
    for s in (-1, 1): KA += [(s * .12, .62, s * .38, .74, .07, .06, .08), (s * .38, .74, s * .46, .58, .06, .03, .08)] + [(s * (.18 + .07 * i), .60 + .02 * i, s * (.22 + .075 * i), .30 + .055 * i, .036, .02, .07) for i in range(4)]
    kabartma('kartal', 1.2, 1.2, [(x, y + .08, u, v + .08, a, b_, h) for x, y, u, v, a, b_, h in KA], px=420, renk='#b9ad96', tohum=15, asin=.3)
def kultepe():
    # kil tablet: satır satır çivi izleri (okunur metin değildir)
    W, H = 1024, 1280; r = np.random.default_rng(3); h = Image.new('L', (W, H), 128); d = ImageDraw.Draw(h)
    for j in range(17):
        y = 60 + j * 70; d.line([(30, y + 58), (W - 30, y + 58)], fill=104, width=3); x = 44
        while x < W - 90:
            for _ in range(r.integers(2, 6)):
                a = r.choice([0, 0, pi / 2, pi / 2, .7]); u, v = x + r.uniform(0, 34), y + r.uniform(4, 30); L = r.uniform(18, 34); c, s = cos(a), sin(a); d.polygon([(u - s * 7, v + c * 7), (u + s * 7, v - c * 7), (u + c * L, v + s * L)], fill=40); d.line([(u, v), (u + c * L, v + s * L)], fill=20, width=2)
            x += r.uniform(48, 74)
    g = np.asarray(h.filter(ImageFilter.GaussianBlur(1.4)), np.float32) / 255; gy_, gx = np.gradient(g); n = np.asarray(Image.fromarray(fbm(512, 512, 5, 4, 6, .6).astype(np.float32)).resize((W, H))); n = (n - n.mean()) / (n.std() + 1e-6); L_ = np.clip(1 + (gx + gy_) * 5.5, .35, 1.6) * (1 - .5 * np.clip(.5 - g, 0, 1)); c = np.array([.70, .53, .38]) * (1 + .07 * n)[..., None] * L_[..., None]; Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/tablet.webp', quality=90)
def cankiri_tuz_magarasi():
    # kaya tuzu: kıvrımlı koyu-açık bantlar (iki yönde kesintisiz döşenir), 8 m = 1 tekrar
    N = 1536; y, x = np.mgrid[0:N, 0:N] / N; f = lambda o, t, k: (lambda q: (q - q.mean()) / (q.std() + 1e-6))(np.asarray(Image.fromarray(fbm(512, 512, o, t, k, .55).astype(np.float32)).resize((N, N), Image.BICUBIC))); w = .006 * f(3, 11, 2) + .006 * np.sin(2 * pi * (2 * x + .3)) + .007 * np.abs(((x * 5) % 1) - .5) * 2; Y = (y + w) % 1; r = np.random.default_rng(6); b = np.zeros_like(Y)
    for _ in range(60): c, g, s = r.random(), r.uniform(.002, .009), r.choice([-1, 1, -.7, .8]); d = np.abs(((Y - c + .5) % 1) - .5); b += s * np.exp(-(d / g) ** 2)
    n, m = f(40, 5, 5), f(9, 8, 4); v = .82 + .075 * np.tanh(b) + .035 * n + .03 * m; kr = f(120, 21, 2); v = v + .10 * np.clip(kr - 1.7, 0, 1); k = np.clip(-b * .5, 0, 1)[..., None]; c = v[..., None] * (np.array([1.0, .985, .95]) * (1 - k) + np.array([.80, .79, .80]) * k); Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/d-bant.webp', quality=88)
def hankin(P, tet):
    """Çokgenin kenar ortalarından içe tet açısıyla giren şeritler: komşu şeritler buluşur (geçme yıldız). Döner: [(M, K, N)] kırık çizgileri"""
    n = len(P); C = np.mean(P, 0); R = []
    for i in range(n):
        a, b, c = (np.array(P[(i + k) % n], float) for k in range(3)); m, q = (a + b) / 2, (b + c) / 2; e = (b - a) / np.hypot(*(b - a)); s = np.sign(e[0] * (C - a)[1] - e[1] * (C - a)[0]); d = e * cos(tet) + s * sin(tet) * np.array([-e[1], e[0]]); v = b - C; w = m - C; t = (w[1] * v[0] - w[0] * v[1]) / (d[0] * v[1] - d[1] * v[0]); R.append((m, m + t * d, q))
    return R
def sekizli(p, W, H, tet=1.18):
    """Sekizgen + kare döşemesi üstünde geçme: (çokgenler, kırık çizgiler); p: yineleme, kenarlarda kesintisiz"""
    L = p / (1 + 2 ** .5); K = [cokgen((i * p, j * p), L / 2 / math.sin(pi / 8), 8, pi / 8) for i in range(int(W / p) + 2) for j in range(int(H / p) + 2)]; Q = [cokgen(((i + .5) * p, (j + .5) * p), L / 2 ** .5, 4, 0) for i in range(-1, int(W / p) + 2) for j in range(-1, int(H / p) + 2)]
    return K, Q, [k for P in K + Q for k in hankin(P, tet)]
def divrigi():
    # batı kapısının dokuma gibi oyması (1.04 × 4.16 m; sol yarı sık, sağ yarı seyrek) ve minberin geçme panosu; desenler temsilîdir
    B_ = []
    for x0, p, r in ((-.52, .26, .013), (0, .52, .022)):
        for a, b, c in sekizli(p, .52, 4.16)[2]:
            for u, v in ((a, b), (b, c)):
                if -.03 < u[0] < .55 and -.03 < v[0] < .55: B_.append((x0 + min(.52, max(0, u[0])), u[1], x0 + min(.52, max(0, v[0])), v[1], r, r, .05))
        B_ += [(x0 + q, y, x0 + q, y + .0001, r * 1.9, r * 1.9, .045) for q in (np.arange(int(.52 / p) + 1) * p) for y in np.arange(int(4.16 / p) + 1) * p]
    kabartma('d-dokuma', 1.04, 4.16, B_, px=390, renk='#bfa97f', tohum=17, asin=.25, guc=4.2)
    N = 1024; k = N / 1.2; im = Image.new('RGB', (N, N), '#4a2f1c'); d = ImageDraw.Draw(im); K, Q, C = sekizli(.4, 1.2, 1.2); f = lambda P: [(x * k, N - y * k) for x, y in P]
    for P in K: d.polygon(f(P), fill='#5d3b22')
    for P in K: c = np.mean(P, 0); H_ = [q for m, q, _ in hankin(P, 1.18)]; M_ = [m for m, _, _ in hankin(P, 1.18)]; d.polygon(f([z for a, b in zip(M_, H_) for z in (a, b)]), fill='#7d5230'); d.polygon(f(yildizp(c, .062, .036, 8)), fill='#a87a48')
    for P in Q: d.polygon(f(P), fill='#6d4527'); c = np.mean(P, 0); d.polygon(f(cokgen(c, .03, 4)), fill='#b08a58')
    for w, r in ((26, '#24150c'), (17, '#8a5c36'), (5, '#b0804f')): [d.line(f(q), fill=r, width=w, joint='curve') for q in C]
    bitir('d-kundekari', im, N, N, .08, .12, 88)
def mahmutbey():
    # kiriş ve konsollar için dört kalem işi kuşağı (2 m × 4·25 cm, yatayda kesintisiz); desenler temsilîdir
    W, H = 2048, 1024; im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); h = H // 4; LAC, KIR, YES, ALT, AK, SIY = '#1d2f55', '#8e2a20', '#35603f', '#d19a3c', '#ece0c4', '#1c1713'
    def serit(j, zemin, k1, k2): y = j * h; d.rectangle([0, y, W, y + h], fill=zemin); [d.rectangle([0, y + a, W, y + b], fill=c) for a, b, c in ((0, 12, k1), (12, 18, AK), (18, 34, k2), (34, 38, AK), (h - 12, h, k1), (h - 18, h - 12, AK), (h - 34, h - 18, k2), (h - 38, h - 34, AK))]; return y + h / 2
    y = serit(0, LAC, KIR, YES); P = [(x, y + 42 * sin(2 * pi * x / 512)) for x in range(-8, W + 9, 8)]; d.line(P, fill=ALT, width=9)
    for i in range(-1, 9):
        x = 128 + i * 256; s = 1 if i % 2 == 0 else -1; c = (x, y - s * 6); d.polygon(yildizp(c, 44, 27, 8, .2), fill=AK); d.polygon(yildizp(c, 36, 20, 8, .2), fill=KIR); d.ellipse([c[0] - 11, c[1] - 11, c[0] + 11, c[1] + 11], fill=ALT)
        for q in (-1, 1): u, v = x + q * 86, y + s * q * 4; d.polygon([(u, v - 34), (u + 17, v), (u, v + 34), (u - 17, v)], fill=YES); d.line([(u, v - 30), (u, v + 30)], fill=AK, width=4)
    y = serit(1, KIR, LAC, ALT)
    for i in range(17):
        x = i * 128; d.arc([x - 64, y - 84, x + 64, y + 84], 0, 360, fill=ALT, width=8); d.polygon([(x, y - 60), (x + 26, y - 6), (x, y + 60), (x - 26, y - 6)], fill=AK); d.polygon([(x, y - 46), (x + 17, y - 6), (x, y + 44), (x - 17, y - 6)], fill=LAC); d.ellipse([x + 64 - 15, y - 15, x + 64 + 15, y + 15], fill=YES); d.ellipse([x + 64 - 7, y - 7, x + 64 + 7, y + 7], fill=AK)
    y = serit(2, YES, SIY, KIR)
    for i in range(-1, 33): x = i * 64; d.polygon([(x, y - 88), (x + 32, y - 88), (x + 64, y), (x + 32, y + 88), (x, y + 88), (x + 32, y)], fill=(AK, LAC, ALT, KIR)[i % 4]); d.line([(x, y - 88), (x + 32, y), (x, y + 88)], fill=SIY, width=4)
    y = serit(3, SIY, ALT, KIR)
    for i in range(9): x = i * 256; [d.polygon(yildizp((x, y), R, r, 8, f), fill=c) for R, r, f, c in ((84, 56, 0, AK), (76, 50, 0, LAC), (52, 34, .39, ALT), (40, 26, .39, KIR))]; d.ellipse([x - 13, y - 13, x + 13, y + 13], fill=AK); [d.polygon([(x + 128 + q * 30, y - 40), (x + 128 + q * 44, y), (x + 128 + q * 30, y + 40), (x + 128 + q * 4, y)], fill=YES) for q in (-1, 1)]
    bitir('d-kalem', im, W, H, .10, .10, 90)
def konuralp():
    # çam altında yürüyen aslan mozaiği: 224 × 224 taş; örgü kuşak, dış çizgi ve sıra sıra tonlar. Gerçek mozaiğin kopyası değil, temsilîdir
    n, q = 224, 5; im = Image.new('RGB', (n * q, n * q), '#ddd2b8'); d = ImageDraw.Draw(im); K, S, G, M, Y, B = '#8c3b2a', '#2b2723', '#c08a45', '#3f5a6a', '#5d6b45', '#efe6d2'; P = lambda l: [(x * q, y * q) for x, y in l]
    def egri(N, kapali=True, m=10):   # Catmull-Rom
        N = [np.array(a, float) for a in N]; c = len(N); A = lambda t: N[t % c] if kapali else N[min(max(t, 0), c - 1)]; o = []
        for a in range(c if kapali else c - 1):
            p0, p1, p2, p3 = A(a - 1), A(a), A(a + 1), A(a + 2); o += [.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3) for t in np.arange(m) / m]
        return [tuple(v) for v in o] + ([] if kapali else [tuple(N[-1])])
    def sekil(N, f, w=2.4): e = egri(N); d.polygon(P(e), fill=f); d.line(P(e + e[:2]), fill=S, width=int(w * q), joint='curve')
    def hat(N, f, w=1.6): d.line(P(egri(N, False)), fill=f, width=int(w * q), joint='curve')
    for a, w in ((4, 2), (30, 2), (36, 1)): d.rectangle([a * q, a * q, (n - a) * q, (n - a) * q], outline=S, width=w * q)
    for t in range(0, 4 * 185 * 4):
        s, u = divmod(t / 4, 185); f0 = u / 185 * 2 * pi * 9; pp = 19.5 + u
        for f, c, c2 in ((0, K, '#c9785c'), (pi, M, '#8fa7b0')) if int(f0 / pi + .5) % 2 else ((pi, M, '#8fa7b0'), (0, K, '#c9785c')):
            o = 18 + 6.5 * sin(f0 + f); x, y = ((pp, o), (n - o, pp), (n - pp, n - o), (o, n - pp))[int(s)]; [d.ellipse([(x - r) * q, (y - r) * q, (x + r) * q, (y + r) * q], fill=cc) for r, cc in ((3.4, c), (1.2, c2))]
    for a in range(48, 178, 12):
        for y, c in ((44, K), (n - 44, M)): d.polygon(P([(a, y), (a + 5, y - 3.4), (a + 10, y), (a + 5, y + 3.4)]), fill=c)
    # zemin, çam
    d.rectangle([44 * q, 168 * q, 180 * q, 173 * q], fill=Y); hat([(44, 168), (180, 168)], S, 1.4); [hat([(x, 168), (x + b, 160), (x + 2 * b, 157)], Y, 1.6) for x in (50, 96, 120, 172) for b in (-2, 0, 2)]
    sekil([(153, 168), (155, 140), (156, 100), (160, 100), (162, 140), (166, 168)], '#7a5637', 1.8)
    for i in range(5): y = 146 - i * 17; w = 26 - i * 4.6; f = (Y, '#46563a')[i % 2]; d.polygon(P([(159, y - 26), (159 - w, y), (159 - w * .5, y - 4), (159, y + 3), (159 + w * .5, y - 4), (159 + w, y)]), fill=f, outline=S); [hat([(159, y - 20), (159 + g * w * .7, y - 3)], '#8a9a64', 1.2) for g in (-1, -.4, .4, 1)]
    # aslan: kuyruk, uzak bacaklar, gövde, yakın bacaklar, yele, baş
    hat([(137, 112), (147, 104), (146, 90), (138, 82), (142, 72)], S, 6.2); hat([(137, 112), (147, 104), (146, 90), (138, 82), (142, 72)], G, 3.4); sekil([(138, 74), (136, 64), (143, 56), (149, 63), (147, 73)], K, 1.8); C2 = '#96672f'
    sekil([(84, 130), (96, 128), (95, 148), (92, 160), (90, 167), (78, 167), (79, 163), (84, 160)], C2); sekil([(120, 128), (134, 126), (130, 142), (126, 152), (128, 163), (126, 167), (114, 167), (115, 163), (119, 160), (117, 150)], C2)
    sekil([(70, 110), (84, 98), (104, 102), (124, 98), (138, 106), (142, 122), (134, 134), (116, 132), (98, 138), (80, 138), (70, 128)], G); [hat([(84 + k * 2, 106 + k * 6), (104, 110 + k * 6), (128 - k * 3, 105 + k * 7)], c, 1.8) for k, c in enumerate(('#dcb274', '#d3a259', '#a87438', '#8a5a2a'))]
    sekil([(72, 124), (86, 124), (82, 142), (74, 152), (70, 163), (68, 167), (55, 167), (56, 162), (62, 160), (64, 148)], G); sekil([(126, 112), (142, 114), (146, 128), (141, 142), (146, 152), (148, 163), (146, 167), (133, 167), (134, 163), (138, 160), (134, 150), (128, 138), (124, 124)], G)
    [hat(e, '#dcb274', 1.6) for e in ([(76, 130), (73, 142), (68, 154)], [(132, 118), (136, 130), (135, 142), (141, 154)])]; [hat([(x, 163), (x, 167)], S, 1) for x in (59, 63, 82, 86, 118, 122, 137, 141)]
    yc = (66, 94); [d.polygon(P([(yc[0] + (30 if k % 2 else 26) * cos(a), yc[1] + (31 if k % 2 else 27) * sin(a)), (yc[0] + 15 * cos(a - .22), yc[1] + 15 * sin(a - .22)), (yc[0] + 15 * cos(a + .22), yc[1] + 15 * sin(a + .22))]), fill=S) for k, a in enumerate(np.arange(26) * 2 * pi / 26)]
    for R0, R1, m, r0 in ((14, 28, 26, 0), (11, 22, 22, .12), (8, 17, 18, .05)):
        for k, a in enumerate(np.arange(m) * 2 * pi / m + r0): d.polygon(P([(yc[0] + R1 * cos(a + .1), yc[1] + R1 * sin(a + .1)), (yc[0] + R0 * cos(a - .16), yc[1] + R0 * sin(a - .16)), (yc[0] + R0 * cos(a + .16), yc[1] + R0 * sin(a + .16))]), fill=('#6d4524', K, '#a5642f')[k % 3])
    sekil([(66, 78), (73, 75), (76, 82), (71, 86)], '#d3a259', 1.6); sekil([(54, 80), (64, 78), (74, 84), (77, 96), (72, 108), (60, 112), (48, 110), (43, 102), (46, 94), (50, 88)], '#d3a259', 2); sekil([(43, 97), (51, 94), (57, 100), (55, 108), (47, 109), (42, 103)], '#e8caa0', 1.4)
    d.polygon(P([(41, 95), (48, 94), (45, 100)]), fill=S); hat([(45, 105), (51, 105), (56, 102)], S, 1.4); d.ellipse([53 * q, 88 * q, 60 * q, 94 * q], fill=B); d.ellipse([54.5 * q, 89 * q, 58.5 * q, 93.5 * q], fill=S); hat([(51, 87), (57, 85), (62, 88)], S, 1.6); [d.ellipse([(x - .8) * q, (y - .8) * q, (x + .8) * q, (y + .8) * q], fill='#8a5a2a') for x, y in ((50, 100), (53, 102), (50, 103))]; hat([(68, 88), (73, 97), (69, 106)], '#a87438', 1.6)
    im = im.resize((n, n), Image.BOX); a = np.asarray(im, np.float32); r = np.random.default_rng(3); a = a * (1 + r.normal(0, .07, (n, n, 1))) + r.normal(0, 4, (n, n, 3)); yama = np.asarray(Image.fromarray(fbm(256, 256, 5, 4, 3, .6).astype(np.float32)).resize((n, n))); gx = np.indices((n, n)); kose = np.exp(-(((gx[1] - 205) / 52) ** 2 + ((gx[0] - 12) / 44) ** 2)) + np.exp(-(((gx[1] - 14) / 40) ** 2 + ((gx[0] - 214) / 34) ** 2)); hasar = kose + .16 * yama > .62; a[hasar] = np.array((150, 134, 108)) * (1 + .1 * r.normal(0, 1, (hasar.sum(), 1)))
    k = 7; b = np.repeat(np.repeat(a, k, 0), k, 1); yy, xx = np.indices(b.shape[:2]); ara = ((yy % k == 0) | (xx % k == 0)) & ~np.repeat(np.repeat(hasar, k, 0), k, 1); b[ara] = b[ara] * .5 + np.array((120, 108, 90)) * .42
    bitir('mozaik', Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)), n * k, n * k, .12, .08, 88)
def kerkenes():
    # manyetik haritanın temsilî çizimi: toprağın altındaki sokaklar, avlular ve iki odalı evler
    W, H = 1400, 1000; r = np.random.default_rng(7); im = Image.new('L', (W, H), 128); d = ImageDraw.Draw(im)
    for i in range(6):
        for j in range(4):
            x, y = 60 + i * 225 + (j % 2) * 40, 50 + j * 235; w, h = 190, 195; d.rectangle([x, y, x + w, y + h], outline=52, width=9)
            for _ in range(5): a, b = x + r.integers(14, 110), y + r.integers(14, 110); u, v = r.integers(46, 76), r.integers(40, 72); d.rectangle([a, b, a + u, b + v], outline=60, width=6, fill=None); d.line([(a + u * .5, b), (a + u * .5, b + v)], fill=64, width=5); (r.random() < .45) and d.rectangle([a + 8, b + 8, a + u - 8, b + v - 8], fill=205)
    d.line([(0, 500), (500, 470), (900, 560), (1400, 520)], fill=170, width=34); im = im.rotate(-9, resample=Image.BICUBIC, fillcolor=128).filter(ImageFilter.GaussianBlur(2.2)); a = np.asarray(im, np.float32); n = np.asarray(Image.fromarray(fbm(512, 512, 24, 4, 5, .6).astype(np.float32)).resize((W, H))); a = a + 15 * n + r.normal(0, 7, (H, W)); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGB'); d = ImageDraw.Draw(im)
    for i in range(1, 7): d.line([(i * 200, 0), (i * 200, H)], fill=(200, 190, 90), width=2)
    for i in range(1, 5): d.line([(0, i * 200), (W, i * 200)], fill=(200, 190, 90), width=2)
    bitir('manyetik', im, W, H, .0, .0, 84)
def dokuk(im, esik=.62, tohum=5, siva=(.79, .73, .61)):
    """Eskimiş resim: sıva dökükleri, çatlak ve solma"""
    a = np.asarray(im.convert('RGB'), np.float32) / 255; h, w = a.shape[:2]; f = lambda k, o, t: np.asarray(Image.fromarray(fbm(512, 512, t, k, o, .65).astype(np.float32)).resize((w, h), Image.BICUBIC)); G, I = f(5, 6, tohum), f(24, 5, tohum + 1); g = a.mean(-1, keepdims=True); a = (g + (a - g) * .74) * (1 + .12 * G + .14 * I)[..., None]; k = np.clip((G * .85 + I * .5 - esik) * 8, 0, 1)[..., None]; a = a * (1 - k) + np.array(siva) * (1 + .1 * I)[..., None] * k; return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
def ishan():
    kabartma('ishan-aslan', 1.6, .85, [(.42, .46, 0, .5, .13, .16, .11), (.42, .42, .43, .39, .16, .15, .12), (-.07, .56, -.09, .6, .19, .18, .13), (-.2, .63, -.26, .6, .105, .09, .17), (-.29, .57, -.35, .55, .055, .045, .17), (-.15, .74, -.14, .775, .035, .028, .17), (-.25, .72, -.255, .745, .03, .022, .17), (-.262, .64, -.255, .64, .015, .015, -.07), (-.39, .525, -.29, .535, .009, .009, -.07), (.46, .36, .53, .2, .08, .05, .11), (.53, .2, .47, .08, .045, .04, .11), (.47, .07, .38, .06, .035, .035, .11), (.32, .36, .3, .2, .07, .045, .07), (.3, .2, .26, .07, .04, .035, .07), (.26, .06, .19, .055, .03, .03, .07), (0, .4, .02, .2, .07, .045, .11), (.02, .2, 0, .07, .042, .035, .11), (0, .06, -.07, .055, .033, .03, .11), (-.1, .42, -.25, .33, .06, .045, .13), (-.25, .33, -.38, .37, .042, .045, .13), (.55, .48, .68, .55, .03, .025, .07), (.68, .55, .67, .7, .025, .022, .07), (.67, .7, .57, .75, .022, .02, .07), (.57, .75, .53, .71, .03, .038, .08), (-.56, .755, -.47, .71, .055, .03, .12), (-.545, .765, -.54, .765, .012, .012, -.06), (-.47, .69, -.42, .67, .01, .007, .05), (-.16, .1, -.3, .06, .022, .025, .09), (-.3, .06, -.46, .09, .025, .027, .09), (-.46, .09, -.58, .17, .027, .03, .09), (-.58, .17, -.57, .28, .03, .033, .09), (-.57, .28, -.47, .35, .033, .036, .09), (-.47, .35, -.45, .43, .036, .038, .09), (-.45, .43, -.52, .5, .038, .041, .09), (-.52, .5, -.63, .54, .041, .044, .09), (-.63, .54, -.7, .64, .044, .046, .09), (-.7, .64, -.65, .74, .046, .049, .09), (-.65, .74, -.55, .75, .049, .052, .09)], 420, '#c4a878', 9, .2, 4.5)
    # kubbe: göğe yükselen taşlı haç ve dört uçan melek; kasnak: sekiz ayakta figür (yeniden çizim, temsilî)
    N = 2048; r = np.random.default_rng(4); LJ, KR, AS, YE, KO, TN = '#2c4a72', '#dccda6', '#9a3b2a', '#5c7350', '#3a2a20', '#c79a72'
    def melek(d, c, a, s):   # a: ayaktan başa yön
        q = lambda u, v: (c[0] + s * (u * cos(a) - v * sin(a)), c[1] + s * (u * sin(a) + v * cos(a)))
        for k in (-1, 1):
            for i in range(9): t = i / 8; d.polygon([q(38, 10 * k), q(20 - 95 * t, k * (150 - 62 * t)), q(4 - 90 * t, k * (136 - 66 * t))], fill=(AS, '#c98a4a', KR)[i % 3], outline=KO)
        d.polygon([q(48, -26), q(48, 26), q(-10, 34), q(-120, 58), q(-150, 10), q(-120, -30), q(-10, -30)], fill=KR, outline=KO); [d.line([q(40, v), q(-20, v * 1.1), q(-118, v * 1.7 + 8)], fill='#a8946a', width=int(5 * s)) for v in (-18, -6, 6, 18)]
        d.polygon([q(46, -26), q(46, 4), q(-60, 40), q(-70, 6)], fill=AS); [d.line([q(40, 24 * k), q(74, 52 * k), q(104, 40 * k)], fill=TN, width=int(16 * s)) for k in (-1, 1)]
        h = q(78, 0); R = 44 * s; d.ellipse([h[0] - R, h[1] - R, h[0] + R, h[1] + R], fill='#d8ab4a', outline=KO, width=int(5 * s)); R = 27 * s; d.ellipse([h[0] - R, h[1] - R, h[0] + R, h[1] + R], fill=TN, outline=KO, width=int(4 * s)); g = q(92, 0); d.pieslice([h[0] - R, h[1] - R, h[0] + R, h[1] + R], math.degrees(a) - 80, math.degrees(a) + 80, fill='#5a3524')
        for k in (-1, 1): e = q(76, 9 * k); d.ellipse([e[0] - 4 * s, e[1] - 4 * s, e[0] + 4 * s, e[1] + 4 * s], fill=KO)
    im = Image.new('RGB', (N, N), KR); d = ImageDraw.Draw(im); m = N / 2
    for R, c in ((1000, AS), (975, KR), (940, AS), (925, LJ)): d.ellipse([m - R, m - R, m + R, m + R], fill=c)
    for _ in range(210): a, R = r.uniform(0, 6.28), 900 * r.random() ** .5; x, y = m + R * cos(a), m + R * sin(a); d.polygon(yildizp((x, y), 12, 4, 6, a), fill='#d9c98e')
    d.ellipse([m - 470, m - 470, m + 470, m + 470], fill='#4a6f96', outline=KR, width=16); d.ellipse([m - 330, m - 330, m + 330, m + 330], fill='#7f9db4')
    for a, L in ((-pi / 2, 300), (pi / 2, 430), (0, 290), (pi, 290)):   # taşlı haç
        u, v = (cos(a), sin(a)), (-sin(a), cos(a)); P = lambda s, t: (m + u[0] * s + v[0] * t, m + u[1] * s + v[1] * t); d.polygon([P(0, -34), P(0, 34), P(L, 58), P(L, -58)], fill='#d2a13c', outline=KO); [d.ellipse([P(s, 0)[0] - 17, P(s, 0)[1] - 17, P(s, 0)[0] + 17, P(s, 0)[1] + 17], fill=c, outline=KO, width=4) for s, c in zip(range(70, L, 62), (AS, '#e8e2cf', YE, AS, '#e8e2cf', YE))]; [d.ellipse([P(L, t)[0] - 20, P(L, t)[1] - 20, P(L, t)[0] + 20, P(L, t)[1] + 20], fill='#e8e2cf', outline=KO, width=4) for t in (-58, 58)]
    d.ellipse([m - 66, m - 66, m + 66, m + 66], fill=AS, outline='#d2a13c', width=16)
    for i in range(4): a = pi / 4 + i * pi / 2; melek(d, (m + 640 * cos(a), m + 640 * sin(a)), a + pi, 1.75)
    bitir('ishan-kubbe', dokuk(im, .7, 5), 1024, 1024, .05, .05, 86)
    W, H = 4096, 1100; im = Image.new('RGB', (W, H), '#d8c9a4'); d = ImageDraw.Draw(im); g = W / 8; EL = (AS, YE, '#5b6f8c', '#8a5a34')
    d.rectangle([0, 0, W, 46], fill=AS); d.rectangle([0, H - 60, W, H], fill=AS); [d.line([(x, 8), (x + 32, 40), (x + 64, 8)], fill=KR, width=8) for x in range(0, W, 64)]
    for i in range(8):   # pencereler i*g ortasında, figürler (i + .5)*g
        x = (i + .5) * g; k = EL[i % 4]; k2 = EL[(i + 2) % 4]; d.pieslice([x - 150, 70, x + 150, 370], 180, 360, fill=LJ, outline=AS, width=12); d.rectangle([x - 150, 220, x + 150, H - 66], fill=LJ, outline=AS, width=12); d.rectangle([x - 144, H - 250, x + 144, H - 70], fill=YE)
        d.ellipse([x - 62, 96, x + 62, 220], fill='#8a7a58', outline=KR, width=8)   # baş yerine açılmış yuvarlak pencere: üstte melek madalyonu
        d.ellipse([x - 70, 250, x + 70, 390], fill='#d8ab4a', outline=KO, width=6); d.ellipse([x - 40, 282, x + 40, 376], fill=TN, outline=KO, width=5); d.pieslice([x - 44, 268, x + 44, 356], 180, 360, fill=('#e2ddd0', '#5a3524')[i % 2]); d.polygon([(x - 34, 350), (x + 34, 350), (x, 412)], fill=('#e2ddd0', '#5a3524')[i % 2]); [d.ellipse([x + s * 15 - 5, 322, x + s * 15 + 5, 332], fill=KO) for s in (-1, 1)]
        d.polygon([(x - 80, 400), (x + 80, 400), (x + 104, 560), (x + 86, H - 110), (x - 86, H - 110), (x - 104, 560)], fill=KR, outline=KO); [d.line([(x + v, 420), (x + v * 1.1, H - 116)], fill='#a8946a', width=6) for v in range(-66, 67, 22)]; d.polygon([(x - 84, 400), (x + 30, 400), (x + 96, 700), (x + 30, 900), (x - 100, 640)], fill=k, outline=KO); [d.line([(x - 60 + v, 420 + v), (x + 10 + v, 860 - v)], fill=KO, width=3) for v in range(0, 70, 18)]
        d.rectangle([x + 34, 560, x + 92, 730], fill='#efe6cc', outline=KO, width=4); [d.line([(x + 44, 580 + j * 18), (x + 82, 580 + j * 18)], fill=KO, width=3) for j in range(8)]; d.ellipse([x - 40, 590, x + 4, 634], fill=TN, outline=KO, width=4); [d.ellipse([x + s * 40 - 30, H - 120, x + s * 40 + 30, H - 92], fill='#5a3524') for s in (-1, 1)]
    bitir('ishan-kasnak', dokuk(im, .45, 8), 2048, 550, .05, .05, 84)
    im = Image.new('L', (1200, 260), 150); d = ImageDraw.Draw(im); q = np.random.default_rng(9)   # yazıt: okunmayan, temsilî çizikler
    for j in range(4):
        x = 40
        while x < 1150:
            w = int(q.integers(14, 30)); y = 24 + j * 58; t = q.integers(0, 5); (d.line([(x, y), (x, y + 38)], fill=60, width=6), d.arc([x, y, x + w, y + 24], 200, 80, fill=60, width=6)) if t < 2 else (d.arc([x, y, x + w, y + 38], 30, 330, fill=60, width=6) if t < 4 else d.line([(x, y + 4), (x + w, y + 4), (x + w, y + 38)], fill=60, width=6)); x += w + int(q.integers(8, 16)) + (22 if q.random() < .16 else 0)
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.4)), np.float32) / 150; b = np.stack([a * 196, a * 178, a * 146], -1); bitir('ishan-yazit', Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)), 1024, 222, .0, .08, 88)
def tokat():
    # yazmalar: kara kalıpla basılan çizgi + elvan boya (gül, nar, elma, yaprak dalı). Desenler yeniden çizim, temsilî
    KA = '#1d1a1c'; r = np.random.default_rng(3)
    def egri_(c, a, P, s): return [(c[0] + s * (u * cos(a) - v * sin(a)), c[1] + s * (u * sin(a) + v * cos(a))) for u, v in P]
    def yaprak(d, c, a, s, ren, w): P = [(0, 0)] + [(100 * t, 34 * sin(pi * t ** .8)) for t in np.linspace(.08, .95, 9)] + [(108, 0)] + [(100 * t, -34 * sin(pi * t ** .8)) for t in np.linspace(.95, .08, 9)]; d.polygon(egri_(c, a, P, s), fill=ren, outline=KA, width=w); d.line(egri_(c, a, [(0, 0), (92, 0)], s), fill=KA, width=max(2, w - 1)); [d.line(egri_(c, a, [(q, 0), (q + 16, k * 17)], s), fill=KA, width=max(1, w - 2)) for q in (26, 46, 66) for k in (-1, 1)]
    def gul(d, c, s, R, w):
        for n, rr, ic, f in ((10, 100, 0, 0), (8, 74, 1, .3), (6, 46, 0, .1)): [d.ellipse([x - rr * s * .36, y - rr * s * .36, x + rr * s * .36, y + rr * s * .36], fill=R[ic], outline=KA, width=w) for x, y in cokgen(c, rr * s * .72, n, f)]
        d.ellipse([c[0] - 26 * s, c[1] - 26 * s, c[0] + 26 * s, c[1] + 26 * s], fill=R[2], outline=KA, width=w); [d.ellipse([x - 5 * s, y - 5 * s, x + 5 * s, y + 5 * s], fill=KA) for x, y in cokgen(c, 13 * s, 6)]
    def nar(d, c, a, s, R, w): d.polygon(egri_(c, a, [(70 * cos(q) * (1 + .06 * cos(3 * q)), 66 * sin(q)) for q in np.linspace(0, 2 * pi, 40)], s), fill=R[0], outline=KA, width=w); d.polygon(egri_(c, a, [(62, -22), (104, -34), (90, -12), (112, 0), (90, 12), (104, 34), (62, 22)], s), fill=R[2], outline=KA, width=w); d.polygon(egri_(c, a, [(34 * cos(q), 40 * sin(q)) for q in np.linspace(0, 2 * pi, 30)], s), fill=R[1], outline=KA, width=w); [d.ellipse([x - 7 * s, y - 7 * s, x + 7 * s, y + 7 * s], fill=R[0], outline=KA) for u, v in ((0, 0), (14, 14), (14, -14), (-14, 14), (-14, -14), (0, 26), (0, -26)) for x, y in egri_(c, a, [(u, v)], s)]
    def elma(d, c, a, s, R, w): d.polygon(egri_(c, a, [((62 + 10 * abs(cos(q))) * cos(q) - (12 if abs(sin(q)) < .2 else 0), 70 * sin(q)) for q in np.linspace(0, 2 * pi, 44)], s), fill=R[0], outline=KA, width=w); d.polygon(egri_(c, a, [(40 * cos(q), 20 * sin(q)) for q in np.linspace(0, 2 * pi, 26)], s), fill=R[2], outline=KA, width=w); d.line(egri_(c, a, [(56, 0), (98, 10)], s), fill=KA, width=w + 2); yaprak(d, egri_(c, a, [(84, 6)], s)[0], a + .9, s * .55, R[3], w)
    def yazma(ad, zemin, R, tur, kenar_, bos=False, yarim=False):
        N = 1400; im = Image.new('RGB', (N, N), zemin); d = ImageDraw.Draw(im); w = 6; B_ = [zemin] * 4 if bos else R; k = 150
        d.rectangle([24, 24, N - 24, N - 24], outline=KA, width=w); d.rectangle([k, k, N - k, N - k], fill=kenar_ if not bos else zemin, outline=KA, width=w); d.rectangle([k + 34, k + 34, N - k - 34, N - k - 34], fill=zemin, outline=KA, width=w)
        n = 9
        for i in range(n):   # kenar suyu
            q = 24 + (N - 48) * (i + .5) / n
            for c, a in (((q, 87), pi / 2), ((q, N - 87), -pi / 2), ((87, q), 0), ((N - 87, q), pi)):
                if yarim and c[0] > N * .56: continue
                (yaprak(d, egri_(c, a, [(-46, 0)], 1)[0], a, .82, B_[3], 5) if i % 2 else gul(d, c, .47, B_, 4))
        m = 3
        for i in range(m):
            for j in range(m):
                c = (N * (.255 + .245 * j), N * (.255 + .245 * i)); t = tur[(i * m + j) % len(tur)]; a = pi / 4 * ((i * 3 + j) % 8)
                if yarim and j * 1.0 + i * .34 > 1.5: continue
                [yaprak(d, egri_(c, b, [(66, 0)], 1)[0], b, .62, B_[3], 5) for b in np.arange(4) * pi / 2 + (pi / 4 if (i + j) % 2 else 0)]; {'g': lambda: gul(d, c, 1.02, B_, 6), 'n': lambda: nar(d, c, -pi / 2, 1.05, B_, 6), 'e': lambda: elma(d, c, -pi / 2, 1.05, B_, 6)}[t]()
                if i < 2 and j < 2: q = (c[0] + N * .1225, c[1] + N * .1225); d.polygon(yildizp(q, 34, 14, 8), fill=B_[2], outline=KA)
        bitir('tokat-' + ad, im, 1024, 1024, .05, .03, 88)
    KR, AS, YE, SA, LA = '#efe6d2', '#b2322b', '#3f7a43', '#dba63c', '#2b3f70'
    yazma('elvan', KR, (AS, '#e58a7a', SA, YE), 'gngngngng', AS); yazma('bordo', '#7a1f2b', (SA, KR, AS, '#6fa061'), 'eeee', '#2a2024'); yazma('lacivert', LA, (KR, AS, SA, '#7fae72'), 'ngn', AS); yazma('siyah', '#241f22', (AS, SA, KR, YE), 'gen', SA); yazma('kara', KR, (KR,) * 4, 'gngngngng', KR, bos=True); yazma('yarim', KR, (KR,) * 4, 'gngngngng', KR, bos=True, yarim=True)
    for ad, f in (('gul', lambda d, w: gul(d, (256, 256), 2.1, ('#7c5532', '#a87a4c', '#7c5532'), w)), ('nar', lambda d, w: nar(d, (256, 290), -pi / 2, 2.2, ('#7c5532', '#a87a4c', '#a87a4c'), w)), ('elma', lambda d, w: elma(d, (256, 280), -pi / 2, 2.1, ('#a87a4c', '#a87a4c', '#7c5532', '#a87a4c'), w)), ('dal', lambda d, w: [yaprak(d, (256 + 150 * cos(a) * .2, 256 + 150 * sin(a) * .2), a, 2.0, '#a87a4c', w) for a in np.arange(5) * 2 * pi / 5 - pi / 2])):
        im = Image.new('RGB', (512, 512), '#5b3d24'); d = ImageDraw.Draw(im); f(d, 12); bitir('tokat-k' + ad, im, 256, 256, .1, .1, 86)
def ihlara():
    # Yılanlı Kilise'nin batı duvarı: yılanların sardığı dört günahkâr. Konusu kaynaktan, çizimi temsilî
    W, H = 2160, 780; im = Image.new('RGB', (W, H), '#cdbb98'); d = ImageDraw.Draw(im); K = '#3a231b'
    d.rectangle([0, 0, W, 54], fill='#7d2f22'); d.rectangle([0, H - 54, W, H], fill='#7d2f22'); [d.polygon([(x, 54), (x + 36, 54), (x + 18, 86)], fill='#b98a3a') for x in range(0, W, 36)]
    for i, (e, b) in enumerate((('#8c3a2a', '#c9a25a'), ('#54674a', '#b8583c'), ('#a8763a', '#6b2c22'), ('#4c5a66', '#c08a4a'))):
        x = 270 + 540 * i; d.rectangle([x - 262, 96, x + 262, H - 60], fill=('#b9a47e', '#c3b18c')[i % 2]); d.line([(x + 268, 90), (x + 268, H - 54)], fill='#7d2f22', width=14)
        d.polygon([(x - 62, 300), (x + 62, 300), (x + 104, H - 62), (x - 104, H - 62)], fill=e, outline=K, width=7); [d.line([(x + q * .55, 330), (x + q, H - 70)], fill=K, width=4) for q in (-62, -22, 22, 62)]; d.rectangle([x - 74, 470, x + 74, 494], fill=b, outline=K, width=4)
        [d.line([(x + s * 56, 320), (x + s * 128, 402), (x + s * 172, 318)], fill=K, width=44, joint='curve') or d.line([(x + s * 56, 320), (x + s * 128, 402), (x + s * 166, 326)], fill=e, width=32, joint='curve') or d.ellipse([x + s * 174 - 20, 286, x + s * 174 + 20, 330], fill='#c99a72', outline=K, width=4) for s in (-1, 1)]
        d.ellipse([x - 66, 142, x + 66, 304], fill='#3a231b'); d.ellipse([x - 46, 164, x + 46, 288], fill='#cfa07a', outline=K, width=5); [d.ellipse([x + s * 19 - 11, 208, x + s * 19 + 11, 224], fill='#f0e4cc', outline=K, width=3) or d.ellipse([x + s * 19 - 4, 211, x + s * 19 + 4, 222], fill=K) or d.arc([x + s * 19 - 15, 190, x + s * 19 + 15, 212], 200, 340, fill=K, width=4) for s in (-1, 1)]; d.line([(x, 214), (x - 6, 244), (x + 5, 246)], fill=K, width=4); d.arc([x - 16, 256, x + 16, 276], 190, 350, fill='#8c3a2a', width=5)
        for n in range(2 + (i == 0)):   # sarılan yılanlar
            f = n * 2.1 + i; P = [(x + (128 - 40 * u) * sin(f + u * 7.5) * (1 if n % 2 else -1), H - 84 - u * 400) for u in np.linspace(0, 1, 70)]; d.line(P, fill=K, width=34, joint='curve'); d.line(P, fill=('#5c6b38', '#8a6a2c', '#6a4a30')[n], width=23, joint='curve'); [d.ellipse([a - 4, b_ - 4, a + 4, b_ + 4], fill='#e0c98a') for a, b_ in P[3::5]]
            a, b_ = P[-1]; d.ellipse([a - 27, b_ - 20, a + 27, b_ + 20], fill=('#5c6b38', '#8a6a2c', '#6a4a30')[n], outline=K, width=5); d.ellipse([a - 5, b_ - 10, a + 5, b_], fill='#f0e4cc'); d.line([(a + 24, b_), (a + 48, b_ - 6)], fill='#a8322a', width=5)
    im = dokuk(im, .95, 31, (.78, .68, .52)); bitir('ihlara-yilan', im, 1536, 555, .18, .1, 88)
def mozaik_zemin(ad, W, H, tohum=1, ana=('#e6dcc6', '#8c3b2a', '#2f4a56', '#b58a3e', '#39342e'), desen='daire', delik=.1, bordur=1):
    """Geç antik taban mozaiği: tessera ızgarası, örgü bordür ve geometrik dolgu; desen: daire | yildiz | balik. Desenler temsilîdir"""
    A, K, M_, S_, D_ = ana; im = Image.new('RGB', (W, H), A); d = ImageDraw.Draw(im); b = int(min(W, H) * .11) * bordur; m = max(W, H) // 9
    X0, Y0, X1, Y1 = b, b, W - b, H - b; nx, ny = max(1, round((X1 - X0) / m)), max(1, round((Y1 - Y0) / m)); mx, my = (X1 - X0) / nx, (Y1 - Y0) / ny
    for j in range(ny + 1):
        for i in range(nx + 1):
            c = (X0 + (i + .5) * mx, Y0 + (j + .5) * my); e = (X0 + i * mx, Y0 + j * my); q = (i + j) % 3
            if desen == 'daire': [d.ellipse([e[0] - r * mx, e[1] - r * my, e[0] + r * mx, e[1] + r * my], outline=f, width=w) for r, f, w in ((.70, D_, 7), (.66, (K, M_, S_)[q], 13), (.60, D_, 4))]; d.polygon(yildizp(c, mx * .2, mx * .09, 4, pi / 4), fill=(M_, K, S_)[q])
            elif desen == 'yildiz': d.polygon(yildizp(c, mx * .5, mx * .3, 8, pi / 8), outline=D_, fill=(K, M_, S_)[q]); d.polygon(yildizp(c, mx * .36, mx * .2, 8, pi / 8), fill=A, outline=D_); d.polygon(cokgen(c, mx * .13, 8), fill=(S_, K, M_)[q]); d.polygon(cokgen(e, mx * .16, 4), fill=M_, outline=D_)
            else: d.arc([e[0] - mx * .6, e[1] - my * .3, e[0] + mx * .6, e[1] + my * .9], 200, 340, fill=M_, width=7); s = 1 if (i + j) % 2 else -1; L = mx * .33; d.ellipse([c[0] - L, c[1] - L * .36, c[0] + L, c[1] + L * .36], fill=(K, S_, M_)[q], outline=D_, width=4); d.polygon([(c[0] - s * L * .85, c[1]), (c[0] - s * L * 1.4, c[1] - L * .4), (c[0] - s * L * 1.4, c[1] + L * .4)], fill=(K, S_, M_)[q], outline=D_); d.ellipse([c[0] + s * L * .6 - 5, c[1] - 9, c[0] + s * L * .6 + 5, c[1] + 1], fill=A)
    if bordur:
        for R in ([0, 0, W, b], [0, H - b, W, H], [0, 0, b, H], [W - b, 0, W, H]): d.rectangle(R, fill=A)
        for o, f, w in ((b * .08, D_, 8), (b * .22, K, 14), (b * .92, D_, 9)): d.rectangle([o, o, W - o, H - o], outline=f, width=w)
        for yat in (1, 0):   # örgü
            L = (W if yat else H) - 2 * b * .6; n = round(L / (b * .7)) * 2
            for y0 in (b * .57, (H if yat else W) - b * .57):
                for f, w in ((D_, 24), (None, 14)):
                    for k in (0, 1): P = [((b * .6 + L * t, y0 + (1 - 2 * k) * b * .2 * sin(t * n * pi / 2)) if yat else (y0 + (1 - 2 * k) * b * .2 * sin(t * n * pi / 2), b * .6 + L * t)) for t in np.linspace(0, 1, 400)]; d.line(P, fill=f or (S_, M_)[k], width=w, joint='curve')
    a = np.asarray(im, np.float32) / 255; t = 9; r = np.random.default_rng(tohum); gy, gx = np.mgrid[0:H, 0:W]; sx = fbm(256, 256, 5, tohum, 4, .5); sx = np.asarray(Image.fromarray(sx.astype(np.float32)).resize((W, H))); sx = (sx - sx.min()) / (np.ptp(sx) + 1e-6)
    u, v = gx + 5 * sin(gy / 61.) + 9 * sx, gy + 5 * sin(gx / 73.) + 9 * sx; iu, iv = (u // t).astype(int), (v // t).astype(int); c = a[np.clip(iv * t + 4, 0, H - 1), np.clip(iu * t + 4, 0, W - 1)]; f = r.normal(1, .075, (H // t + 6, W // t + 6))[np.clip(iv, 0, H // t + 5), np.clip(iu, 0, W // t + 5)]
    c = c * f[..., None]; der = (np.minimum(u % t, v % t) < 1.5)[..., None]; c = np.where(der, c * .45 + np.array([.62, .57, .48]) * .4, c); ys = np.asarray(Image.fromarray(fbm(512, 512, 5, tohum + 9, 5, .55).astype(np.float32)).resize((W, H))); ys = (ys - ys.min()) / (np.ptp(ys) + 1e-6); k = np.clip((ys - (1 - delik * 1.6)) / .03, 0, 1)[..., None]; c = c * (1 - k) + k * np.array([.70, .62, .49]) * (.85 + .25 * r.random((H, W, 1)))
    bitir(ad, Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), W, H, .1, .1, 88)
def kizkalesi(): mozaik_zemin('mozaik', 1152, 1792, 3, desen='daire', delik=.3)
def perge(): mozaik_zemin('mozaik', 1280, 1536, 5, ana=('#e4dccb', '#7d3a2c', '#38474d', '#a98548', '#33302c'), desen='yildiz', delik=.25)
def kibyra():
    """Odeon orkestrası: Medusa başlı, taç yapraklı mermer kakma (opus sectile). Elle çizildi; ayrıntılar temsilîdir"""
    mozaik_zemin('mozaik', 1280, 1024, 8, ana=('#e2dac8', '#8a4a38', '#3b4a52', '#a78a52', '#34302c'), desen='daire', delik=.12)
    W = 2048; im = Image.new('RGB', (W, W), '#8d837a'); d = ImageDraw.Draw(im); r = np.random.default_rng(4); c = W / 2; N = 44; q = 1.128; R = [W * .152]; RK = [(150, 74, 78), (214, 205, 194), (74, 72, 78), (122, 104, 100), (196, 176, 160), (96, 58, 60)]
    while R[-1] < W * .52: R.append(R[-1] * q)
    for k in range(len(R) - 2, -1, -1):
        for i in range(N):
            t = (i + .5 * (k % 2)) * 2 * pi / N; h = pi / N; a, b = R[k], R[k + 1] * q * .985; P = [(c + a * cos(t), c + a * sin(t))] + [(c + ((a + b) / 2 + u * (b - a) / 2) * cos(t + s_ * h * .99 * (1 - u * u) ** .6), c + ((a + b) / 2 + u * (b - a) / 2) * sin(t + s_ * h * .99 * (1 - u * u) ** .6)) for s_, U in ((1, np.linspace(-1, 1, 9)), (-1, np.linspace(1, -1, 9))) for u in U]
            for yari in (0, 1): f = np.array(RK[(i * 2 + k + yari * 3) % 6]) * r.uniform(.86, 1.1); Q = P[1:10] if not yari else P[10:]; d.polygon(Q, fill=tuple(int(min(255, x)) for x in f), outline=(48, 44, 44), width=2)
    m = W * .158; d.ellipse([c - m, c - m, c + m, c + m], fill=(92, 98, 96), outline=(40, 38, 40), width=7); m *= .93; d.ellipse([c - m, c - m, c + m, c + m], fill=(168, 128, 124)); S = m / 100; P_ = lambda *a: [(c + x * S, c + y * S) for x, y in a]
    for i in range(34):   # dalgalı saç
        t = pi * (.06 + i / 33 * .88) + pi; L = [(c + (38 + j * 6) * S * cos(t + .16 * sin(j * .9 + i)), c + (-4 + (38 + j * 6) * sin(t + .16 * sin(j * .9 + i))) * S) for j in range(10)]; d.line(L, fill=((214, 196, 186), (140, 78, 82), (188, 150, 144), (96, 62, 68))[i % 4], width=int(6 * S), joint='curve')
        s_ = 1 if i % 2 else -1; L = [(c + s_ * (44 + 7 * sin(j * .8 + i) + (i % 6) * 6) * S, c + (-14 + j * 8) * S) for j in range(9)]; d.line(L, fill=((206, 184, 174), (132, 76, 80), (176, 140, 136))[i % 3], width=int(5 * S), joint='curve')
    d.ellipse([c - 40 * S, c - 46 * S, c + 40 * S, c + 62 * S], fill=(196, 158, 146), outline=(70, 48, 50), width=5); d.polygon(P_((-40, 8), (-34, 44), (-12, 62), (-16, 30), (-26, 6)), fill=(158, 112, 108)); d.polygon(P_((-5, -14), (6, -14), (13, 20), (0, 25), (-11, 20)), fill=(176, 130, 122), outline=(84, 56, 58))
    for s_ in (-1, 1):
        d.line(P_((s_ * 8, -20), (s_ * 20, -29), (s_ * 34, -22)), fill=(92, 50, 56), width=int(5 * S), joint='curve'); d.ellipse([c + (s_ * 20 - 12) * S, c - 18 * S, c + (s_ * 20 + 12) * S, c - 2 * S], fill=(232, 226, 214), outline=(110, 40, 46), width=int(2.4 * S)); d.ellipse([c + (s_ * 18 - 6) * S, c - 17 * S, c + (s_ * 18 + 6) * S, c - 4 * S], fill=(120, 128, 134), outline=(40, 40, 46), width=4); d.ellipse([c + (s_ * 18 - 2.4) * S, c - 13 * S, c + (s_ * 18 + 2.4) * S, c - 8 * S], fill=(26, 24, 28))
        d.line([(c + s_ * (6 + j * 4.4) * S, c + (72 + 6 * sin(j * 1.1)) * S) for j in range(12)], fill=(72, 124, 118), width=int(6 * S), joint='curve'); d.polygon(P_((s_ * 4, -58), (s_ * 40, -84), (s_ * 30, -66), (s_ * 44, -66), (s_ * 26, -54)), fill=(206, 196, 184), outline=(70, 60, 62))   # yılan ve küçük kanat
    d.polygon(P_((-17, 36), (-6, 31), (0, 34), (6, 31), (17, 36), (0, 39)), fill=(140, 52, 60)); d.polygon(P_((-16, 38), (0, 40), (16, 38), (0, 48)), fill=(168, 74, 78))
    a = np.asarray(im, np.float32) / 255; f = fbm(512, 512, 5, 3, 5, .55); f = np.asarray(Image.fromarray(f.astype(np.float32)).resize((W, W))); f = (f - f.min()) / (np.ptp(f) + 1e-6); a = a * (.82 + .3 * f[..., None]); e = np.asarray(Image.fromarray(fbm(512, 512, 26, 8, 3, .6).astype(np.float32)).resize((W, W))); e = np.abs(e - np.median(e)); k = (e < .006)[..., None]; a = np.where(k, a * .55, a); bitir('medusa', Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)), W, W, .05, .06, 86)
def kremna(): mozaik_zemin('mozaik', 1024, 1664, 11, ana=('#e4dcc9', '#7d4334', '#39464c', '#a88c58', '#37322d'), desen='daire', delik=.35)
def sagalassos(): mozaik_zemin('mozaik', 1664, 832, 33, ana=('#e6dfcf', '#2f3136', '#59606a', '#9a5846', '#2c2b2a'), desen='yildiz', delik=.12)
def anavarza(): mozaik_zemin('mozaik', 1216, 1504, 41, ana=('#dfe0d6', '#a4503a', '#3f6670', '#c09a50', '#33383a'), desen='balik', delik=.1)
def pisidia_antiokheia(): mozaik_zemin('mozaik', 1984, 576, 21, ana=('#e4dcca', '#8a4634', '#3c4b55', '#ab8a50', '#38332d'), desen='yildiz', delik=.3)
# ---- Germanicia: geç antik yaşam sahneleri. Hepsi elle çizildi; figürlerin seçimi kaynaklı, yeri ve ayrıntısı temsilîdir. Kapsül: x0,y0,x1,y1,r0,r1 (y yukarı)
G_SIGIR = [(-.5, .66, .3, .66, .19, .21), (.12, .82, .26, .9, .12, .09), (.34, .64, .6, .46, .18, .13), (.6, .46, .84, .26, .115, .07), (.66, .55, .8, .68, .026, .01), (.58, .56, .5, .66, .04, .015), (-.56, .56, -.6, .3, .11, .06), (-.6, .3, -.55, .05, .055, .05), (-.4, .52, -.42, .3, .09, .055), (-.42, .3, -.34, .05, .05, .05), (.26, .5, .24, .28, .09, .055), (.24, .28, .2, .05, .05, .05), (.4, .48, .44, .28, .08, .05), (.44, .28, .5, .05, .05, .05), (-.7, .74, -.8, .34, .025, .02), (-.8, .34, -.79, .24, .04, .025)]
G_KOPEK = [(-.3, .22, .1, .5, .17, .14), (.1, .5, .2, .74, .1, .07), (.18, .8, .36, .86, .085, .035), (.12, .86, .08, .98, .035, .012), (.12, .42, .22, .06, .06, .035), (.02, .36, .06, .05, .06, .035), (.22, .05, .3, .04, .04, .03), (-.32, .2, -.12, .06, .12, .05), (-.12, .05, .0, .04, .045, .035), (-.44, .16, -.62, .3, .03, .012)]
G_GEYIK = [(-.36, .6, .26, .62, .13, .13), (.26, .64, .46, .92, .1, .055), (.46, .96, .64, .9, .065, .03), (.46, 1.0, .4, 1.1, .03, .01), (.5, 1.02, .46, 1.3, .016, .01), (.46, 1.18, .6, 1.3, .012, .007), (.48, 1.1, .36, 1.24, .012, .007), (-.4, .52, -.46, .3, .07, .035), (-.46, .3, -.42, .03, .03, .024), (-.28, .5, -.26, .3, .055, .035), (-.26, .3, -.2, .03, .03, .024), (.22, .5, .2, .28, .055, .032), (.2, .28, .16, .03, .028, .024), (.32, .5, .4, .32, .045, .03), (.4, .32, .4, .03, .028, .024), (-.48, .64, -.56, .56, .035, .015)]
G_CEYLAN = [(-.36, .56, .24, .6, .12, .12), (.24, .62, .42, .84, .08, .045), (.42, .88, .58, .84, .055, .025), (.42, .92, .3, 1.12, .016, .007), (.45, .92, .36, 1.14, .014, .007), (-.4, .5, -.62, .34, .06, .03), (-.62, .34, -.74, .16, .026, .02), (-.3, .48, -.44, .26, .05, .028), (-.44, .26, -.52, .08, .025, .02), (.26, .52, .5, .42, .045, .028), (.5, .42, .62, .26, .026, .02), (.2, .5, .38, .32, .045, .028), (.38, .32, .5, .14, .025, .02), (-.46, .6, -.54, .64, .03, .012)]
G_KOYUN = [(-.34, .5, .2, .5, .2, .19), (.26, .6, .42, .66, .13, .1), (.44, .66, .6, .54, .075, .045), (.42, .7, .34, .6, .035, .025), (-.36, .36, -.38, .04, .045, .035), (-.2, .34, -.18, .04, .045, .035), (.1, .34, .08, .04, .045, .035), (.24, .36, .28, .04, .045, .035), (-.52, .5, -.58, .3, .05, .03)]
G_KUS = [(-.2, .3, .16, .38, .1, .13), (.18, .46, .28, .62, .07, .06), (.3, .64, .42, .62, .03, .008), (-.26, .28, -.56, .16, .05, .02), (.0, .22, .02, .03, .014, .012), (.08, .22, .12, .03, .014, .012)]
G_HOROZ = [(-.2, .44, .16, .46, .14, .17), (.18, .56, .28, .82, .12, .075), (.3, .84, .42, .82, .03, .01), (-.26, .5, -.48, .84, .06, .03), (-.28, .46, -.62, .7, .05, .025), (-.3, .42, -.66, .5, .045, .02), (-.02, .3, -.04, .04, .024, .018), (.08, .3, .14, .04, .024, .018)]
def germanicia():
    AK, SI, KI, KO, YE, AY, SA, GR, TN, MV = '#e6dfcc', '#2f2a2b', '#9c4332', '#6d3a34', '#4f6248', '#8d9a6a', '#c79a4a', '#8c8a84', '#cf9a78', '#4a5f6c'
    rz = np.random.default_rng(12)
    def ren(h, k): return tuple(int(min(255, max(0, int(h[i:i + 2], 16) * k))) for i in (1, 3, 5))
    def kaps(d, L, f, gen=0):
        for x0, y0, x1, y1, r0, r1 in L:
            r0 += gen; r1 += gen; L_ = math.hypot(x1 - x0, y1 - y0) or 1; nx, ny = -(y1 - y0) / L_, (x1 - x0) / L_; d.polygon([(x0 + nx * r0, y0 + ny * r0), (x1 + nx * r1, y1 + ny * r1), (x1 - nx * r1, y1 - ny * r1), (x0 - nx * r0, y0 - ny * r0)], fill=f); [d.ellipse([a - r, b - r, a + r, b + r], fill=f) for a, b, r in ((x0, y0, r0), (x1, y1, r1))]
    def hay(d, K, x, y, s, f, yon=1, kon=5):
        """koyu kontur, gövde, üstte açık altta koyu gölge sırası"""
        T = lambda k, dx=0, dy=0: [(x + yon * a * s + dx, y - b * s + dy, x + yon * c * s + dx, y - e * s + dy, r * s * k, q * s * k) for a, b, c, e, r, q, *_ in K]; kaps(d, T(1), SI, kon); kaps(d, T(1), ren(f, .72)); kaps(d, T(.8, 0, -s * .022), f); kaps(d, [t for t in T(.42, 0, -s * .05) if t[4] > s * .02], ren(f, 1.22))
    def insan(d, x, y, s, ton, el1, el2, yon=1, etek=.42, otur=False, sac=SI, kol=True, pant=KO):
        """y: ayak çizgisi, s: boy. el1/el2: ellerin (x, y) konumu, boya oranla"""
        P = lambda a, b: (x + yon * a * s, y - b * s); H = .22 if otur else .0; U = lambda v: v - H
        if otur: bac = [(.0, .3, .2, .3, .06, .05), (.2, .3, .22, .06, .05, .035), (.22, .04, .29, .03, .035, .025), (.02, .27, .15, .27, .055, .05), (.15, .27, .15, .06, .045, .035)]
        else: bac = [(-.05, .4, -.08, .22, .055, .042), (-.08, .22, -.09, .05, .04, .032), (-.09, .04, -.02, .025, .032, .022), (.05, .4, .09, .22, .055, .042), (.09, .22, .1, .05, .04, .032), (.1, .04, .17, .025, .032, .022)]
        hay(d, bac, x, y, s, pant if etek > .3 else TN, yon, 4)
        g = [P(-.1, U(.8)), P(.1, U(.8)), P(.13, U(.62)), P(.115, U(.55)), P(.17 + (.1 if otur else 0), U(etek + .02)), P(.0, U(etek - .02)), P(-.17, U(etek)), P(-.115, U(.55)), P(-.13, U(.62))]; d.polygon(g, fill=ton, outline=SI, width=5)
        for q in (-.07, -.01, .05, .1): d.line([P(q * .8, U(.54)), P(q * 1.35, U(etek + .02))], fill=ren(ton, .7), width=5)
        d.line([P(-.115, U(.55)), P(.115, U(.55))], fill=KI if ton != KI else SA, width=8); d.line([P(-.05, U(.8)), P(-.05, U(.56))], fill=ren(ton, 1.2), width=6)
        for (a, b), o in ((el1, -.11), (el2, .11)): m = ((o + a) / 2 + (-.03 if a < o else .03), (U(.76) + U(b)) / 2 - .04); hay(d, [(o, U(.76), *m, .042, .034), (*m, a, U(b), .032, .024)], x, y, s, TN, yon, 4); kol and hay(d, [(o, U(.77), (o * .4 + m[0] * .6), (U(.77) * .4 + m[1] * .6), .048, .044)], x, y, s, ton, yon, 4)
        hay(d, [(.0, U(.8), .0, U(.86), .035, .035), (.0, U(.915), .012, U(.9), .066, .058)], x, y, s, TN, yon, 4); kaps(d, [(*P(-.035, U(.95)), *P(.02, U(.975)), .055 * s, .04 * s), (*P(-.06, U(.93)), *P(-.055, U(.89)), .035 * s, .025 * s)], sac)
        d.ellipse([*[v - .012 * s for v in P(.035, U(.918))], *[v + .012 * s for v in P(.035, U(.918))]], fill=SI); d.line([P(.03, U(.868)), P(.055, U(.87))], fill=KI, width=4)
    def agac(d, x, y, s, mey=KI):
        d.line([(x, y), (x - s * .04, y - s * .3), (x + s * .03, y - s * .55)], fill=SI, width=int(s * .12)); d.line([(x, y), (x - s * .04, y - s * .3), (x + s * .03, y - s * .55)], fill='#7d6244', width=int(s * .08)); [d.line([(x, y - s * .4), (x + s * a, y - s * b)], fill='#5d4836', width=int(s * .04)) for a, b in ((-.3, .62), (.3, .66), (.02, .8))]
        for _ in range(80): a, q = rz.uniform(0, 2 * pi), rz.random() ** .5; c = (x + s * .46 * q * cos(a), y - s * .72 + s * .3 * q * sin(a)); t = a + rz.uniform(-.7, .7); u = (c[0] + s * .15 * cos(t), c[1] + s * .15 * sin(t)); n = (-(u[1] - c[1]) * .3, (u[0] - c[0]) * .3); m = ((c[0] + u[0]) / 2, (c[1] + u[1]) / 2); d.polygon([c, (m[0] + n[0], m[1] + n[1]), u, (m[0] - n[0], m[1] - n[1])], fill=(YE, AY, '#39483a', '#64774f')[rz.integers(4)], outline=SI)
        for _ in range(7): a, q = rz.uniform(0, 2 * pi), rz.random() ** .5; c = (x + s * .38 * q * cos(a), y - s * .72 + s * .22 * q * sin(a)); r = s * .04; d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=mey, outline=SI, width=3); d.ellipse([c[0] - r * .4, c[1] - r * .7, c[0], c[1] - r * .2], fill='#e2b08c')
    def villa(d, x, y, w, h):
        d.rectangle([x, y - h * .62, x + w, y], fill=GR, outline=SI, width=5); d.rectangle([x, y - h * .1, x + w, y], fill='#b9b1a0', outline=SI, width=4); n = max(4, int(w / (h * .24)))
        for i in range(n): c = x + w * (i + .5) / n; d.rectangle([c - w / n * .3, y - h * .5, c + w / n * .3, y - h * .1], fill=SI if i % 3 != 1 else MV); d.rectangle([x + w * i / n - 5, y - h * .56, x + w * i / n + 5, y - h * .08], fill=AK, outline=SI)
        d.polygon([(x - w * .05, y - h * .6), (x + w * .1, y - h), (x + w * .9, y - h), (x + w * 1.05, y - h * .6)], fill=KI, outline=SI, width=5); [d.line([(x + w * (.1 + .8 * i / 12), y - h), (x + w * (-.05 + 1.1 * i / 12), y - h * .6)], fill=KO, width=5) for i in range(1, 12)]
    def cicek(d, x, y, s): d.line([(x, y), (x + s * .1, y - s)], fill=YE, width=int(s * .09)); [d.ellipse([x + s * .1 + s * .2 * cos(a) - s * .13, y - s + s * .2 * sin(a) - s * .13, x + s * .1 + s * .2 * cos(a) + s * .13, y - s + s * .2 * sin(a) + s * .13], fill=KI, outline=SI, width=2) for a in np.arange(5) * 2 * pi / 5]; [d.polygon([(x + s * .04, y - s * .4), (x + q * s * .4, y - s * .62), (x + q * s * .3, y - s * .38)], fill=YE, outline=SI) for q in (-1, 1)]
    def ot(d, x, y, s): [d.line([(x, y), (x + s * a, y - s * (1 - abs(a)))], fill=(YE, '#39483a')[i % 2], width=int(s * .09)) for i, a in enumerate((-.5, -.25, 0, .25, .5))]
    fnt = lambda n: ImageFont.truetype(next(p for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf') if os.path.exists(p)), n)
    def zincir(d, X0, Y0, X1, Y1, b):   # kırmızı zeminde baklava zinciri
        d.rectangle([X0, Y0, X1, Y1], outline=SI, width=6); d.rectangle([X0 + 9, Y0 + 9, X1 - 9, Y1 - 9], outline=KI, width=b - 14); d.rectangle([X0 + b, Y0 + b, X1 - b, Y1 - b], outline=SI, width=6)
        for L, yat in ((X1 - X0 - b, 1), (Y1 - Y0 - b, 0)):
            n = round(L / (b * 1.25))
            for i in range(n):
                t = (i + .5) * L / n + b / 2
                for c in (((X0 + t, Y0 + b / 2), (X0 + t, Y1 - b / 2)) if yat else ((X0 + b / 2, Y0 + t), (X1 - b / 2, Y0 + t))): q, w = (b * .5, b * .3) if yat else (b * .3, b * .5); d.polygon([(c[0] - q, c[1]), (c[0], c[1] - w), (c[0] + q, c[1]), (c[0], c[1] + w)], fill=AK, outline=SI, width=4); d.ellipse([c[0] - 9, c[1] - 9, c[0] + 9, c[1] + 9], fill=SI)
    def asma(d, X0, Y0, X1, Y1, b):   # kıvrımlı asma dalı: her madalyonda bir hayvan ya da meyve
        B_ = [(G_KUS, MV, .52), (G_CEYLAN, SA, .42), (G_KUS, KI, .52), (G_KOYUN, '#cfc3a6', .5), (G_HOROZ, KI, .46), (G_KUS, SA, .52), (G_KOPEK, GR, .5)]; k = 0
        for yat, L, ks in ((1, X1 - X0, (Y0 + b / 2, Y1 - b / 2)), (0, Y1 - Y0 - 2 * b, (X0 + b / 2, X1 - b / 2))):
            for o in ks:
                n = max(3, round(L / (b * .98))); w = L / n; N = lambda t, e: ((X0 + t, o + e) if yat else (o + e, Y0 + b + t)); P = [N(L * t, b * .36 * cos(t * n * pi)) for t in np.linspace(0, 1, n * 24)]; d.line(P, fill=SI, width=17, joint='curve'); d.line(P, fill=AY, width=9, joint='curve')
                for i in range(n):
                    c = N((i + .5) * w, 0); s = 1 if i % 2 else -1; R = b * .3; d.arc([c[0] - R, c[1] - R, c[0] + R, c[1] + R], 20, 330, fill=YE, width=9); K, f, z = B_[k % len(B_)]; k += 1; hay(d, K, c[0], c[1] + b * .2, b * z, f, s, 3)
                    for q in (-1, 1): e = N((i + .5 + q * .36) * w, s * q * b * .3); t = rz.uniform(0, 6); [d.polygon([e, (e[0] + b * .13 * cos(t + v - .35), e[1] + b * .13 * sin(t + v - .35)), (e[0] + b * .19 * cos(t + v), e[1] + b * .19 * sin(t + v)), (e[0] + b * .13 * cos(t + v + .35), e[1] + b * .13 * sin(t + v + .35))], fill=(YE, AY)[q > 0], outline=SI) for v in (-1, 0, 1)]
    def tane(ad, im, w, h, tohum, delik, bos=()):
        """çizimi kesme taşlara (tessera) böler; dökülen yerler harçtır"""
        W, H = im.size; a = np.asarray(im, np.float32) / 255; t = 6; r = np.random.default_rng(tohum); gy, gx = np.mgrid[0:H, 0:W]; f = lambda n, o, q: np.asarray(Image.fromarray(fbm(256, 256, n, q, o, .55).astype(np.float32)).resize((W, H), Image.BICUBIC)); sx = f(5, 4, tohum); sx = (sx - sx.min()) / np.ptp(sx); u, v = gx + 4 * sin(gy / 47.) + 14 * sx, gy + 4 * sin(gx / 59.) + 14 * sx; iu, iv = (u // t).astype(int), (v // t).astype(int); g = np.random.default_rng(1).normal(1, .085, (H // t + 9, W // t + 9))
        c = a[np.clip((iv * t + 3 - 14 * sx - 4 * sin(gx / 59.)).astype(int), 0, H - 1), np.clip((iu * t + 3 - 14 * sx - 4 * sin(gy / 47.)).astype(int), 0, W - 1)]; c = c * g[iv, iu][..., None]; d_ = (np.minimum(u % t, v % t) < 1.0)[..., None]; c = np.where(d_, c * .55 + np.array([.62, .57, .48]) * .32, c)
        y = f(5, 5, tohum + 9); y = (y - y.min()) / np.ptp(y); k = np.clip((y - (1 - delik)) / .02, 0, 1)
        for x0, y0, rx, ry in bos: k = np.maximum(k, np.clip((1.05 - np.hypot((gx / W - x0) / rx, (gy / H - y0) / ry) + .35 * (y - .5)) / .03, 0, 1))
        k = k[..., None]; c = c * (1 - k) + k * np.array([.74, .69, .6]) * (.88 + .12 * sx + .06 * r.random((H, W)))[..., None]; bitir(ad, Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), w, h, .06, .1, 88)
    # 1) Yaşam mozaiği: 7,0 x 8,75 m. Üstte av, ortada çoban, altta kır hayatı
    W, H = 2240, 2800; im = Image.new('RGB', (W, H), AK); d = ImageDraw.Draw(im); b = 330; asma(d, 16, 16, W - 16, H - 16, b); d.rectangle([8, 8, W - 8, H - 8], outline=SI, width=10); zincir(d, b + 20, b + 20, W - b - 20, H - b - 20, 74); X0, X1 = b + 100, W - b - 100; Y = [b + 100, b + 100 + 670, b + 100 + 1340, H - b - 100]
    for y in Y[1:3]: d.rectangle([X0, y - 9, X1, y + 9], fill=SA, outline=SI, width=4)
    y = Y[1] - 26; agac(d, X0 + 250, y - 40, 470); insan(d, X0 + 90, y, 400, SA, (.18, .98), (.3, .8), 1, .44); d.line([(X0 + 110, y - 330), (X0 + 285, y - 560)], fill=KO, width=9); hay(d, G_KUS, X0 + 250, y - 560, 120, KI, 1, 3); hay(d, G_KUS, X0 + 350, y - 330, 110, MV, -1, 3); insan(d, X0 + 500, y, 370, KI, (-.24, .62), (.22, .6), -1, .44); hay(d, G_KUS, X0 + 420, y - 235, 90, SA, -1, 3); hay(d, G_KOPEK, X0 + 590, y, 190, '#c9a26a', -1, 4); agac(d, X0 + 860, y - 130, 430); hay(d, G_GEYIK, X0 + 760, y, 280, '#b98a56', 1); d.ellipse([X0 + 860, y - 40, X0 + 1010, y + 6], fill=MV, outline=SI, width=4); hay(d, G_HOROZ, X0 + 1090, y - 20, 230, KI, 1); hay(d, TILKI, X0 + 1270, y - 10, 270, SA, -1); cicek(d, X0 + 1190, y, 110); villa(d, X0 + 470, y - 470, 210, 130); villa(d, X0 + 1130, y - 420, 260, 170)
    y = Y[2] - 26; villa(d, X0 + 40, y - 380, 330, 200); agac(d, X0 + 640, y - 120, 480); hay(d, G_SIGIR, X0 + 330, y, 350, '#9a5a4c', -1, 6); hay(d, G_SIGIR, X0 + 735, y, 370, '#5c4a48', 1, 6); hay(d, G_KOPEK, X0 + 1070, y, 290, SA, -1); insan(d, X0 + 1270, y, 570, '#e9e2d2', (-.12, .66), (.3, .56), 1, .43); d.line([(X0 + 1130, y - 560), (X0 + 1300, y - 330)], fill=KO, width=11); ot(d, X0 + 40, y, 110); cicek(d, X0 + 1400, y, 100)
    y = Y[3] - 26; d.text((X0 + 560, Y[2] + 28), 'ΚΟCΑΛΙΑ', font=fnt(76), fill=SI); agac(d, X0 + 130, y - 150, 400, SA); villa(d, X0 + 330, y - 330, 250, 170); villa(d, X0 + 1010, y - 330, 330, 210); hay(d, G_KOYUN, X0 + 190, y, 250, '#ddd3ba', 1); hay(d, G_KOYUN, X0 + 420, y - 30, 230, '#cbbf9f', -1); hay(d, G_CEYLAN, X0 + 760, y, 290, SA, 1); hay(d, G_CEYLAN, X0 + 1080, y - 10, 280, '#b98a56', 1); cicek(d, X0 + 590, y, 130); cicek(d, X0 + 1320, y, 140); ot(d, X0 + 910, y, 100); hay(d, G_KUS, X0 + 750, y - 370, 130, MV, 1, 3)
    tane('yasam', im, 1792, 2240, 5, .1, ((.33, .74, .11, .05), (.74, .115, .16, .035), (.9, .86, .12, .1), (.42, .165, .07, .03)))
    # 2) Akantus yapraklı yüz: 2,2 x 2,2 m
    W = 1400; im = Image.new('RGB', (W, W), SI); d = ImageDraw.Draw(im); c = W / 2
    for q in range(2):
        for i in range(15):   # sakal ve saç yerine uzayan yapraklar
            t = 2 * pi * (i + q * .5) / 15; R0, R1 = 330 - q * 30, 640 - q * 130; L, Q = [], []
            for j in range(13): v = j / 12; g = (95 - q * 12) * sin(pi * v ** .75) * (1 + .22 * (-1) ** j); w = t + .16 * sin(v * 2.4); r = R0 + (R1 - R0) * v; L.append((c + r * cos(w) - g * sin(w), c + r * sin(w) + g * cos(w))); Q.append((c + r * cos(w) + g * sin(w), c + r * sin(w) - g * cos(w)))
            d.polygon(L + Q[::-1], fill=(('#4c6049', '#7f8f5e'), ('#8fa06e', '#5d7352'))[q][i % 2], outline='#d8cda4', width=9); d.line([(c + r * cos(t + .16 * sin((r - R0) / (R1 - R0) * 2.4)), c + r * sin(t + .16 * sin((r - R0) / (R1 - R0) * 2.4))) for r in np.linspace(R0, R1, 9)], fill='#2f3d30', width=8, joint='curve')
    d.ellipse([c - 285, c - 330, c + 285, c + 360], fill='#dcae84', outline=SI, width=12); d.pieslice([c - 285, c - 330, c + 285, c + 360], 95, 185, fill='#c08a64'); d.ellipse([c - 235, c - 290, c + 250, c + 325], fill='#e2bb90'); [d.ellipse([c + s * 150 - 62, c + 40, c + s * 150 + 62, c + 150], fill='#d79a74') for s in (-1, 1)]
    for s in (-1, 1):
        e = c + s * 118; d.line([(e - 82, c - 118 + (18 if s < 0 else -4)), (e, c - 150), (e + 82, c - 118 + (-4 if s < 0 else 18))], fill=KO, width=24, joint='curve'); d.ellipse([e - 70, c - 96, e + 70, c - 14], fill='#efe6d0', outline=SI, width=10); d.ellipse([e - 8, c - 92, e + 62, c - 18], fill='#8a6a3c', outline=SI, width=6); d.ellipse([e + 12, c - 74, e + 44, c - 40], fill=SI); d.arc([e - 74, c - 90, e + 74, c + 14], 20, 160, fill='#b57a56', width=9)
    d.polygon([(c - 16, c - 90), (c + 20, c - 90), (c + 52, c + 98), (c + 4, c + 122), (c - 48, c + 98)], fill='#d0906a'); d.polygon([(c - 6, c - 80), (c + 14, c - 80), (c + 24, c + 90), (c - 10, c + 96)], fill='#efcfa6'); d.line([(c - 48, c + 100), (c, c + 122), (c + 50, c + 100)], fill=KO, width=11, joint='curve'); d.polygon([(c - 90, c + 188), (c - 26, c + 170), (c, c + 180), (c + 30, c + 170), (c + 92, c + 184), (c + 36, c + 214), (c - 36, c + 216)], fill='#b04c38', outline=KO, width=6); d.line([(c - 86, c + 189), (c + 90, c + 186)], fill=SI, width=8); d.arc([c - 60, c + 210, c + 60, c + 280], 20, 160, fill='#b57a56', width=10)
    for i in range(16): t = pi * (1.04 + .92 * i / 15); p = lambda r, o=0: (c + r * 1.0 * cos(t + o), c + 15 + r * 1.13 * sin(t + o)); d.polygon([p(310, -.1), p(225 + 26 * (i % 2), .02), p(310, .1)], fill='#8fa06e', outline='#d8cda4', width=6)
    zincir(d, 4, 4, W - 4, W - 4, 78); tane('maske', im, 1024, 1024, 8, .04)
    # 3) Şenlik: oturan iki çift, çalgı ve dans, incire tırmanan çocuk. 7,2 x 3,2 m
    W, H = 2304, 1024; im = Image.new('RGB', (W, H), AK); d = ImageDraw.Draw(im); zincir(d, 8, 8, W - 8, H - 8, 84); y = H - 130; Z = 560
    for x, f1, f2 in ((250, KI, MV), (620, SA, '#7a4a5c')): d.rectangle([x - 130, y - 190, x + 190, y - 120], fill='#8a6a46', outline=SI, width=6); [d.rectangle([x + q, y - 120, x + q + 26, y], fill='#6f5338', outline=SI, width=4) for q in (-120, 150)]; insan(d, x - 60, y, Z, f1, (.26, .72), (.2, .56), 1, .36, True); insan(d, x + 110, y, Z, f2, (.24, .56), (.28, .7), -1, .36, True)
    for x, f, e, g in ((960, KI, (-.24, 1.02), (.26, .96)), (1200, SA, (-.26, .9), (.24, 1.04)), (1440, MV, (-.22, 1.04), (.28, .84))): insan(d, x, y, Z * 1.04, f, e, g, 1, .1); d.line([(x + g[0] * Z, y - g[1] * Z), (x + g[0] * Z + 70, y - g[1] * Z + 120), (x + g[0] * Z + 20, y - g[1] * Z + 230)], fill=ren(f, 1.2), width=16, joint='curve')
    insan(d, 1660, y, Z * .96, '#e9e2d2', (-.2, .66), (.2, .7), -1, .42); d.rectangle([1610, y - 420, 1720, y - 385], fill='#8a6a46', outline=SI, width=4); insan(d, 1840, y, Z * .9, AY, (-.24, .62), (.24, .62), 1, .42); d.ellipse([1930, y - 340, 2030, y - 306], fill=SA, outline=SI, width=5); agac(d, 2120, y, 720, '#5a3f5c'); insan(d, 2085, y - 150, 300, SA, (.14, 1.0), (.2, .8), 1, .46, False, SI, True, TN); cicek(d, 820, y, 120); ot(d, 1330, y, 100)
    tane('senlik', im, 1792, 800, 17, .09, ((.05, .12, .09, .16), (.56, .97, .1, .07)))
    # 4) Briket: 2,4 x 2 m, 0,4 x 0,2 m boşluklu blok, taşkın harç
    W, H = 1152, 960; g = fbm(512, 512, 9, 3, 5, .6); g = np.asarray(Image.fromarray(g.astype(np.float32)).resize((W, H))); gy, gx = np.mgrid[0:H, 0:W]; sr = gy // 96; u = (gx + (sr % 2) * 96) % W; r = np.random.default_rng(2); ton = r.uniform(.9, 1.08, (10, 6))[sr, u // 192]; d = np.minimum(np.minimum(u % 192, 191 - u % 192), np.minimum(gy % 96, 95 - gy % 96)) + 2.5 * (g - .5) * 2; k = np.clip((d - 4) / 3, 0, 1); c = (.60 * ton * (.9 + .2 * g) * (1 + r.normal(0, .06, (H, W)))) * k + (.74 * (.92 + .16 * g)) * (1 - k); bitir('d-briket', Image.fromarray((np.clip(np.stack([c, c * .99, c * .965], -1), 0, 1) * 255).astype(np.uint8)), W, H, .04, .04, 86)
# ---- Göbeklitepe: dikilitaş kabartmaları (kapsüllerden). Hayvanlar birim boyda yazılır, koy() ile yerleşir; burun +x yönünde
TILKI = [(-.26, .30, .2, .33, .085, .095, .05), (.2, .34, .34, .42, .075, .055, .05), (.34, .43, .5, .38, .055, .02, .05), (.33, .47, .31, .56, .03, .01, .05), (.38, .47, .39, .55, .025, .01, .05), (-.3, .32, -.62, .44, .05, .075, .05), (-.62, .44, -.74, .5, .07, .015, .05), (.18, .27, .3, .12, .035, .022, .05), (.3, .12, .37, .1, .022, .015, .05), (.1, .26, .16, .08, .035, .022, .05), (-.2, .26, -.1, .1, .045, .022, .05), (-.26, .26, -.3, .08, .045, .022, .05)]
AKBABA = [(-.05, .3, .1, .42, .13, .11, .05), (.12, .48, .2, .66, .05, .035, .05), (.2, .7, .22, .71, .06, .055, .05), (.25, .7, .38, .62, .035, .01, .05), (.1, .42, .42, .5, .05, .045, .05), (.42, .5, .62, .36, .045, .015, .05), (.3, .47, .46, .3, .03, .012, .05), (-.05, .36, -.34, .52, .05, .04, .05), (-.34, .52, -.42, .34, .04, .012, .05), (-.24, .47, -.28, .3, .03, .012, .05), (-.14, .22, -.3, .06, .07, .03, .05), (0, .2, .02, .04, .025, .02, .05), (.08, .22, .14, .05, .025, .02, .05), (.02, .04, .1, .03, .018, .01, .05), (.14, .05, .22, .04, .018, .01, .05)]
AKREP = [(0, .3, 0, .5, .1, .085, .05), (0, .24, .06, .1, .05, .04, .05), (.06, .1, .22, .06, .04, .032, .05), (.22, .06, .3, .2, .03, .022, .05), (.3, .2, .24, .27, .022, .008, .05)] + [(s * .08, y, s * .22, y + d, .015, .01, .05) for s in (-1, 1) for y, d in ((.3, -.06), (.36, 0), (.42, .04), (.47, .08))] + [q for s in (-1, 1) for q in ((s * .06, .52, s * .2, .64, .025, .025, .05), (s * .2, .64, s * .14, .8, .035, .012, .05), (s * .2, .64, s * .25, .78, .025, .01, .05))]
YILAN = lambda n=6, a=.05, L=1.0: [(a * sin(i * 1.7), -L * i / n / 2, a * sin((i + 1) * 1.7), -L * (i + 1) / n / 2, .024, .024, .05) for i in range(n * 2)] + [(a * sin(n * 3.4), -L, a * sin(n * 3.4) * .8, -L - .07, .045, .02, .05)]
TURNA = [(-.08, .5, .12, .56, .1, .09, .05), (-.16, .5, -.32, .42, .06, .015, .05), (.18, .62, .26, .84, .035, .025, .05), (.26, .86, .28, .88, .04, .035, .05), (.3, .88, .5, .84, .018, .008, .05), (.02, .42, .1, .22, .022, .018, .05), (.1, .22, 0, .02, .016, .014, .05), (-.06, .42, -.02, .22, .022, .018, .05), (-.02, .22, -.12, .02, .016, .014, .05), (0, .02, .1, .01, .014, .008, .05), (-.12, .02, -.02, .01, .014, .008, .05)]
ASLAN = [(-.3, .5, .12, .52, .1, .13, .05), (.14, .58, .3, .66, .12, .1, .05), (.3, .66, .42, .62, .085, .045, .05), (.26, .76, .25, .8, .03, .02, .05), (-.36, .54, -.52, .78, .026, .022, .05), (-.52, .78, -.42, .9, .022, .03, .05), (.12, .44, .3, .22, .045, .03, .05), (.3, .22, .42, .24, .03, .02, .05), (.06, .42, .12, .12, .045, .03, .05), (.12, .12, .22, .11, .028, .018, .05), (-.3, .42, -.2, .22, .055, .03, .05), (-.2, .22, -.28, .06, .032, .024, .05), (-.36, .42, -.44, .2, .05, .03, .05), (-.44, .2, -.38, .06, .03, .022, .05)]
def gobeklitepe():
    """u: taşın genişliği boyunca; +u ön (karın) yüzü. Desenlerin seçimi kaynaklı, yerleri ve çizimi temsilî"""
    R = dict(renk='#dcc8a2', asin=.22, guc=8.5, puruz=.38); H_ = lambda x, y, s=1: [(x - .07 * s, y - .09 * s, x - .07 * s, y + .09 * s, .018 * s, .018 * s, .03), (x + .07 * s, y - .09 * s, x + .07 * s, y + .09 * s, .018 * s, .018 * s, .03), (x - .07 * s, y, x + .07 * s, y, .018 * s, .018 * s, .03)]; C_ = lambda x, y, s=1: [(x + .08 * s * cos(a), y + .09 * s * sin(a), x + .08 * s * cos(a + .5), y + .09 * s * sin(a + .5), .018 * s, .018 * s, .03) for a in np.arange(.9, 5.0, .5)]
    kol = lambda W, y: [(-.12, y + 1.75, .02, y + .75, .085, .08, .07), (.02, y + .75, W * .27, y + .42, .08, .07, .07)] + [(W * .2, y + .47 - .045 * i, W * .36, y + .38 - .05 * i, .02, .016, .06) for i in range(5)]; kemer_ = lambda w, y: [(-w, y + .1, w, y + .1, .022, .022, .05), (-w, y - .1, w, y - .1, .022, .022, .05)]
    yanK = lambda t: kol(2.7, 1.55) + kemer_(.73, 1.62) + [q for i, x in enumerate((-.55, -.3, -.05, .2, .45)) for q in ((H_, C_)[i % 2])(x, 1.62, .75)] + (koy(TILKI, .34, 2.32, .62) if t else [])
    kabartma('d18', 2.7, 5.4, yanK(1), px=210, tohum=3, **R)
    onK = lambda t: [q for s in (-1, 1) for i in range(5) for q in ((s * .23, 2.02 - .05 * i, s * .06, 1.96 - .055 * i, .02, .017, .06),)] + kemer_(.23, 1.62) + [(0, 1.7, 0, 1.54, .07, .07, .06), (0, 1.66, 0, 1.58, .03, .03, -.05), (0, 1.45, 0, .95, .13, .1, .06), (0, .95, 0, .62, .05, .07, .06), (0, .62, 0, .4, .07, .015, .06), (-.1, 1.0, -.13, .8, .03, .02, .06), (.1, 1.0, .13, .8, .03, .02, .06)] + ([(s * .16, 4.1, s * .05, 3.75, .018, .018, .04) for s in (-1, 1)] + ([(-.06, 3.68, .06, 3.68, .02, .02, .05), (0, 3.6, 0, 3.52, .035, .03, .05)] if t else [(0, 3.66, 0, 3.5, .06, .035, .06), (-.05, 3.7, -.13, 3.8, .02, .01, .06), (.05, 3.7, .13, 3.8, .02, .01, .06)]))
    kabartma('d18on', .5, 5.4, onK(1), px=230, tohum=13, **R)
    canta = lambda x: [(x - .1, 3.3, x + .1, 3.3, .085, .085, .05), (x - .08, 3.4, x, 3.52, .018, .018, .05), (x, 3.52, x + .08, 3.4, .018, .018, .05)]; bant = lambda y: [(-1.0 + .2 * i, y, -.9 + .2 * i, y + .09, .02, .02, .035) for i in range(10)] + [(-.9 + .2 * i, y + .09, -.8 + .2 * i, y, .02, .02, .035) for i in range(10)]
    P43 = canta(-.62) + canta(-.1) + canta(.42) + [(-.84, 3.27, -.84, 3.33, .05, .05, .05), (.68, 3.27, .74, 3.33, .05, .04, .05), (.12, 3.27, .2, 3.3, .045, .04, .05)] + bant(3.02) + koy(AKBABA, -.12, 2.05, 1.12) + [(.62, 2.62, .62, 2.62, .13, .13, .06)] + koy(TURNA, -.78, 2.1, .72, 1) + koy(AKBABA, .74, 2.02, .55, -1) + H_(.86, 2.84, .7) + koy(YILAN(4, .03, .5), .98, 2.7, 1) + koy(AKREP, -.18, 1.08, 1.05) + koy(TURNA, .45, .95, .85, -1) + koy(TILKI, -.4, .42, .6) + [(.3, .5, .42, .8, .06, .055, .05), (.42, .82, .44, .84, .001, .001, .001), (.3, .5, .2, .3, .03, .02, .05), (.34, .5, .44, .3, .03, .02, .05), (.42, .78, .58, .7, .025, .015, .05)]
    kabartma('d43', 2.2, 3.7, P43, px=250, tohum=21, **R)
    kabartma('aslan', 1.12, 1.9, koy(ASLAN, .02, .62, .78), px=320, tohum=45, **R)
def dara():
    """Büyük Galerili Mezar'ın üst kapısındaki kabartma: Hezekiel'in diriliş görüsü (düzeni kaynaklı, çizimi temsilî)"""
    r = np.random.default_rng(3); kemik = [(x, y, x + .16 * cos(a), y + .1 * sin(a), .022, .022, .05) for x, y, a in zip(r.uniform(-.1, .85, 26), r.uniform(.08, .34, 26), r.uniform(0, 6.3, 26))]
    sedir = [(-.62, .1, -.62, .95, .03, .025, .05)] + [q for i in range(5) for s in (-1, 1) for q in ((-.62, .35 + .13 * i, -.62 + s * (.26 - .04 * i), .28 + .14 * i, .03, .015, .05),)] + [(-.62, 1.12, -.62, 1.13, .1, .1, .05)]
    melek = lambda x, y, k=1: [(x, y, x, y + .02, .05 * k, .05 * k, .05)] + [q for s in (-1, 1) for q in ((x, y - .05, x + s * .17 * k, y + .05, .035, .012, .05), (x, y - .07, x + s * .15 * k, y - .06, .03, .01, .05))]
    alin = [(-1.62, .1, -1.62, 1.0, .05, .05, .05), (-1.0, .1, -1.0, 1.0, .05, .05, .05), (-1.72, 1.02, -1.31, 1.35, .04, .04, .05), (-1.31, 1.35, -.9, 1.02, .04, .04, .05), (-1.72, 1.02, -.9, 1.02, .035, .035, .05)] + koy(TANRICA, -1.45, .12, .75) + koy(TANRICA, -1.18, .12, .7, -1)
    kabartma('ezekiel', 3.6, 1.6, koy(TANRI, 1.25, .1, 1.25, -1) + [(1.32, .95, 1.62, .45, .06, .09, .05), (1.05, .9, .72, .62, .035, .028, .05)] + kemik + koy(TANRI, .25, .36, .5) + koy(TANRI, .58, .36, .5, -1) + melek(.1, 1.3) + melek(.48, 1.22) + melek(.86, 1.3) + melek(.3, 1.02, .8) + [(1.7, 1.52, 1.52, 1.4, .05, .04, .05), (1.52, 1.4, 1.44, 1.3, .015, .01, .05), (1.52, 1.4, 1.42, 1.36, .015, .01, .05)] + sedir + alin, px=260, renk='#cfae7f', tohum=51, asin=.35, guc=8., puruz=.45)
AT = [(-.3, .52, .16, .54, .1, .12, .05), (.16, .58, .34, .8, .08, .05, .05), (.36, .8, .52, .7, .055, .035, .05), (.34, .86, .35, .92, .02, .01, .05), (-.38, .56, -.52, .3, .035, .02, .05), (-.3, .44, -.38, .22, .04, .025, .05), (-.38, .22, -.32, .04, .025, .022, .05), (-.2, .44, -.12, .24, .04, .025, .05), (-.12, .24, -.18, .05, .025, .022, .05), (.12, .44, .26, .26, .04, .025, .05), (.26, .26, .2, .08, .025, .022, .05), (.2, .46, .38, .32, .035, .022, .05), (.38, .32, .42, .14, .022, .02, .05)]
ATLI = AT + [(0, .66, .02, .94, .07, .06, .05), (.03, 1.04, .03, 1.06, .055, .05, .05), (.0, 1.12, .06, 1.12, .06, .02, .05), (.02, .62, .1, .36, .04, .028, .05), (.04, .88, .3, .86, .025, .018, .05)]
def aizanoi():
    """Sellanın dış yüzüne sonradan kazınmış atlı figürleri; fiyat fermanının kazılı satırları; hamam mozaiği. Çizimler temsilîdir (ferman metni okunur bir kopya değildir)"""
    yay = [(.3, .7, .36, .86, .012, .012, .05), (.36, .86, .3, 1.02, .012, .012, .05)]; c = lambda L, e=.55: [(a, b, x, y, q * e, w * e, t) for a, b, x, y, q, w, t in L]
    kabartma('cavdar', 4.2, 1.9, koy(c(ATLI + yay), -1.55, .85, .8) + koy(c(ATLI), -.55, .95, .72) + koy(c(ATLI + yay), .55, .88, .82) + koy(c(AT), 1.55, 1.0, .7) + koy(c(ATLI), -1.1, .08, .7, -1) + koy(c(AT), .1, .1, .62) + koy(c(ATLI + yay), 1.3, .1, .78, -1) + [(-1.95, .3, -1.7, .3, .012, .012, .05), (-1.82, .18, -1.82, .42, .012, .012, .05)], px=230, renk='#cfc5b0', tohum=61, asin=.3, guc=4.5, puruz=.5)
    r = np.random.default_rng(8); W, H = 1536, 1152; im = Image.new('RGB', (W, H), (207, 197, 176)); d = ImageDraw.Draw(im); K = [lambda x, y, h, w: [(x, y, x, y + h)], lambda x, y, h, w: [(x, y, x + w, y + h), (x + w, y, x, y + h)], lambda x, y, h, w: [(x, y, x, y + h), (x, y, x + w, y), (x, y + h * .5, x + w * .8, y + h * .5), (x, y + h, x + w, y + h)], lambda x, y, h, w: [(x, y + h, x + w / 2, y), (x + w / 2, y, x + w, y + h), (x + w * .25, y + h * .6, x + w * .75, y + h * .6)], lambda x, y, h, w: [(x, y, x + w / 2, y + h), (x + w / 2, y + h, x + w, y)], lambda x, y, h, w: [(x, y, x, y + h), (x, y + h, x + w, y + h)], lambda x, y, h, w: [(x, y, x + w, y), (x + w / 2, y, x + w / 2, y + h)], lambda x, y, h, w: [(x, y + h, x, y), (x, y, x + w, y + h), (x + w, y + h, x + w, y)]]
    for x0 in range(28, W - 60, 380):
        for y in range(40, H - 40, 27):
            x = x0; son = x0 + r.uniform(215, 255)
            while x < x0 + 335:
                if son < x < x0 + 285: x += 11; continue
                w = r.uniform(7, 11)
                if r.random() > .13:
                    for a in K[r.integers(len(K))](x, y, 17, w): d.line(a, fill=(116, 92, 70), width=2); d.line((a[0] + 2, a[1] + 2, a[2] + 2, a[3] + 2), fill=(228, 220, 202), width=1)
                x += w + 4
        x0 > 60 and d.line((x0 - 20, 20, x0 - 20, H - 20), fill=(150, 136, 114), width=3)
    bitir('ferman', im, W, H, .05, .1, 88)
    mozaik_zemin('mozaik', 1536, 1228, 31, ana=('#e4dcca', '#8a3e30', '#3a4d58', '#a98a50', '#36322d'), desen='daire', delik=.2)
def didyma():
    """İç avlu duvarına kazınmış yapı çizimleri: ince cetvel çizgileri, sütun gövdesinin eğrisi, kaide profili. Çizimler temsilîdir"""
    from scipy.ndimage import gaussian_filter as gf
    W, H = 1600, 640; m = Image.new('L', (W * 2, H * 2), 0); d = ImageDraw.Draw(m); c = lambda *p, w=5: d.line([(x * 2, y * 2) for x, y in p], fill=255, width=w)
    for i in range(17): c((90, 70 + i * 30), (980, 70 + i * 30), w=3)
    c((90, 40), (90, 590)); c((980, 40), (980, 590)); P = [(90 + 890 * t, 330 - 200 * (1 - .16 * t - .05 * sin(pi * t))) for t in np.linspace(0, 1, 60)]; c(*P); c(*[(x, 660 - y) for x, y in P]); c((90, 330), (980, 330), w=4)
    for R in (150, 118, 60): c(*[(1240 + R * cos(a), 300 + R * sin(a)) for a in np.linspace(0, 2 * pi, 120)])
    for k in range(24): a = 2 * pi * k / 24; c((1240 + 118 * cos(a), 300 + 118 * sin(a)), (1240 + 150 * cos(a), 300 + 150 * sin(a)), w=3)
    c((1240, 110), (1240, 500), w=3); c((1050, 300), (1430, 300), w=3); c((1090, 540), (1540, 540)); c((1090, 540), (1110, 505), (1090, 480), (1130, 470)); c((1470, 60), (1540, 60), (1540, 430), (1470, 430), (1470, 60), w=4)
    g = gf(np.asarray(m.resize((W, H), Image.LANCZOS), np.float32) / 255, .8); n = np.asarray(Image.fromarray(fbm(512, 512, 7, 4, 31, .6).astype(np.float32)).resize((W, H))); r = np.random.default_rng(5); a = np.array([.79, .75, .67], np.float32)[None, None] * (1 + .05 * n + r.normal(0, .02, (H, W)))[..., None]
    y, x = np.mgrid[0:H, 0:W]; ek = np.minimum(np.abs(y % 320 - 160 + 160), 9e9); der = ((y % 320 < 2) | ((x + (y // 320) * 270) % 540 < 2))[..., None]; a = np.where(der, a * .6, a); s_ = np.roll(g, 2, 0); a = a * (1 - .5 * np.clip(g, 0, 1) * np.clip(.65 + .5 * n, .25, 1))[..., None] + .07 * np.clip(s_ - g, 0, 1)[..., None]
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/cizim.webp', quality=88, method=5); print('cizim', W, H)
def efes():
    """Yamaç evler ve stoa için geometrik mozaik, aslan figürlü mozaik, Mermer Cadde'deki kazıma ayak izi. Çizimler temsilîdir"""
    mozaik_zemin('mozaik', 1920, 1536, 41, ana=('#e6dfcf', '#6d3a30', '#33424c', '#a98a58', '#2f2c2a'), desen='yildiz', delik=.1)
    W, H = 1280, 896; im = Image.new('RGB', (W, H), '#e6dfcf'); d = ImageDraw.Draw(im); D, O, Y = '#2f2c2a', '#b4874a', '#7c5230'
    for o, f, w in ((14, D, 10), (44, '#6d3a30', 16), (78, D, 6)): d.rectangle([o, o, W - o, H - o], outline=f, width=w)
    for i in range(24): x = 110 + i * (W - 220) / 23; [d.polygon([(x - 18, y), (x, y - 15), (x + 18, y), (x, y + 15)], fill='#33424c') for y in (104, H - 104)]
    def kol(P, w, f): d.line(P, fill=f, width=w, joint='curve'); [d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=f) for x, y in P]
    for e, f in ((14, D), (0, O)):   # gövde, bacaklar, kuyruk
        kol([(420, 470), (560, 440), (720, 450), (830, 430)], 130 + 2 * e, f); [kol(P, 40 + 2 * e, f) for P in ([(440, 500), (400, 610), (440, 710), (490, 716)], [(500, 510), (520, 620), (560, 700), (610, 706)], [(790, 500), (800, 610), (780, 710), (830, 716)], [(850, 480), (930, 560), (960, 660), (1010, 664)])]; kol([(400, 450), (320, 400), (300, 300), (350, 240)], 20 + 2 * e, f)
    for k in range(26): a = k / 26 * 2 * pi; kol([(900, 360), (900 + 128 * cos(a), 360 + 128 * sin(a))], 34, Y if k % 2 else D)
    d.ellipse([820, 285, 975, 440], fill=O, outline=D, width=7); d.ellipse([925, 365, 1010, 432], fill='#d9b67c', outline=D, width=6); d.ellipse([895, 325, 915, 345], fill=D); d.ellipse([985, 380, 1010, 402], fill=D); d.line([(945, 420), (1000, 416)], fill=D, width=6); [d.arc([460 + i * 70, 420, 520 + i * 70, 500], 20, 160, fill=Y, width=8) for i in range(5)]
    a = np.asarray(im, np.float32) / 255; t = 9; r = np.random.default_rng(3); gy, gx = np.mgrid[0:H, 0:W]; u, v = gx + 6 * sin(gy / 61.), gy + 6 * sin(gx / 73.); iu, iv = (u // t).astype(int), (v // t).astype(int); c = a[np.clip(iv * t + 4, 0, H - 1), np.clip(iu * t + 4, 0, W - 1)] * r.normal(1, .075, (H // t + 4, W // t + 4))[np.clip(iv, 0, H // t + 3), np.clip(iu, 0, W // t + 3)][..., None]; der = (np.minimum(u % t, v % t) < 1.5)[..., None]; c = np.where(der, c * .45 + np.array([.62, .57, .48]) * .4, c)
    bitir('aslan', Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), W, H, .1, .1, 88)
    from scipy.ndimage import gaussian_filter as gf
    W, H = 1008, 672; m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m); el = lambda x, y, a, b: d.ellipse([x - a, y - b, x + a, y + b], fill=255)   # düz mermere oyulmuş çizimler
    [el(250 + 14 * sin(t * 3), 180 + 300 * t, 40 + 26 * abs(t - .45) ** .8 * (1.0 if t < .45 else .8) + 6, 34) for t in np.linspace(0, 1, 40)]; [el(204 + i * 25, 138 + 5 * (i - 1) ** 2 * .55, 13 - 1.2 * i, 17 - 1.6 * i) for i in range(5)]
    x, y = 520, 270; [el(x + q * 34, y, 38, 38) for q in (-1, 1)]; d.polygon([(x - 70, y + 12), (x + 70, y + 12), (x, y + 105)], fill=255); im = Image.new('L', (W, H), 0); q = ImageDraw.Draw(im); q.ellipse([700, 190, 850, 390], outline=255, width=11); [q.arc([735 + k * 45, 260, 765 + k * 45, 280], 180, 360, fill=255, width=7) for k in (0, 1)]; q.line([(775, 275), (770, 315), (782, 316)], fill=255, width=6); q.arc([752, 325, 798, 350], 10, 170, fill=255, width=7); [q.polygon([(700 + k * 30, 215 - 26 * sin(pi * k / 5)), (715 + k * 30, 150 - 26 * sin(pi * (k + .5) / 5)), (730 + k * 30, 215 - 26 * sin(pi * (k + 1) / 5))], outline=255) for k in range(5)]; [q.line([(660, 470 + k * 26), (880, 466 + k * 26)], fill=120, width=5) for k in range(3)]
    Z = -gf(np.maximum(np.asarray(m, float), np.asarray(im, float)) / 255, 3.2); gy, gx = np.gradient(Z); n = fbm(1024, 1024, 5, 9, 6, .6)[:H, :W]; n = (n - n.mean()) / n.std(); a = np.array([.80, .775, .725]) * (1 + .05 * n + 7 * (gx + gy) * .55 + .16 * Z)[..., None]; bitir('iz', Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)), W, H, .05, .08, 88)
def selimiye():
    """Kubbe kalem işi, İznik çinisi, kuşak, halı, sıva üstü nakış ve ters lale. Desenler özgün çizimdir; üzerlerinde yazı yoktur"""
    KO, FI, KI, BE, SI, AL = '#1f3f8f', '#2a9aa6', '#b5382a', '#f1eee4', '#20284a', '#d6a63c'
    def yaprak(d, c, R, a, renk, e=.34):   # sivri uçlu, kıvrık yaprak
        P = [(t, e * sin(pi * t) * (1 - .35 * t)) for t in np.linspace(0, 1, 12)]; P += [(t, -.6 * e * sin(pi * t)) for t in np.linspace(1, 0, 12)]; d.polygon([(c[0] + R * (u * cos(a) - v * sin(a)), c[1] + R * (u * sin(a) + v * cos(a))) for u, v in P], fill=renk)
    def hatayi(d, c, R, a, K):   # katmerli çiçek
        for f, renk, n in zip((1, .74, .48, .24), K, (9, 9, 7, 8)):
            for i in range(n): b = a + 2 * pi * i / n; q = (c[0] + R * f * .55 * cos(b), c[1] + R * f * .55 * sin(b)); r = R * f * .36; d.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=renk)
            d.ellipse([c[0] - R * f * .6, c[1] - R * f * .6, c[0] + R * f * .6, c[1] + R * f * .6], fill=renk)
    def lale(d, c, R, a, renk, cev=None):
        for s, e in ((0, .30), (-.42, .24), (.42, .24)): yaprak(d, c, R, a + s, renk, e); yaprak(d, c, R, a + s, renk, -e)
    def dal(d, P, w, renk): d.line(P, fill=renk, width=w, joint='curve')
    # ---- düzgün kesme taş (açık, ince derzli) ve kemer taşları
    r = np.random.default_rng(5); W = 1024; im = Image.new('RGB', (W, W), '#b9ab8c'); d = ImageDraw.Draw(im); n = 6; h = W / n
    for i in range(n):
        x = [0, W / 3, 2 * W / 3] if i % 2 else [W / 6, W / 2, 5 * W / 6]
        for q in x:
            c = np.array([222, 210, 184]) + r.normal(0, 6) + np.array([0, 0, r.normal(0, 2.5)]); K = tuple(int(v) for v in np.clip(c, 0, 255)); [d.rectangle([q + o + 2, i * h + 2, q + o + W / 3 - 2, (i + 1) * h - 2], fill=K) for o in (0, -W)]
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(.8)), np.float32); g = fbm(W, W, 11, 24, 24, .6).astype(np.float32); im = Image.fromarray(np.clip(a * (1 + .035 * g)[..., None], 0, 255).astype(np.uint8)); bitir('d-tas', im, 1024, 1024, .0, .02)
    for ad, renk in (('d-kirmizi', '#a8533f'), ('d-beyaz', '#e2dac8')): a = np.asarray(Image.new('RGB', (256, 256), renk), np.float32); im = Image.fromarray(np.clip(a * (1 + .06 * fbm(256, 256, 3, 8, 8, .6).astype(np.float32))[..., None], 0, 255).astype(np.uint8)); bitir(ad, im, 256, 256, .0, .0)
    # ---- kubbe: tepeden düz izdüşüm
    N = 3072; im = Image.new('RGB', (N, N), '#e8dfca'); d = ImageDraw.Draw(im); c = N / 2; R = N * .485; h = lambda f, renk: d.ellipse([c - R * f, c - R * f, c + R * f, c + R * f], fill=renk); at = lambda f, a: (c + R * f * cos(a), c + R * f * sin(a))
    for i in range(96):   # etekte kırmızı-lacivert dilimler
        a = 2 * pi * i / 96; d.polygon([at(.985, a - .024), at(.88, a), at(.985, a + .024)], fill=KI if i % 2 else '#4a5a94'); lale(d, at(.86, a), R * .045, a + pi, '#8b6f9a' if i % 2 else KI)
    h(.79, KI); h(.78, '#e8dfca')
    for i in range(48): a = 2 * pi * i / 48; hatayi(d, at(.745, a), R * .030, a, (KI, BE, AL, SI)); yaprak(d, at(.745, a + pi / 96), R * .05, a + pi / 2, '#5f7f73')
    h(.70, '#7d3a30'); h(.692, AL); h(.683, '#6d6f98')
    for q, w in ((AL, 15), ('#efe6cf', 8)):   # rumi kıvrımlar
        for i in range(16):
            a0 = 2 * pi * i / 16
            for s in (-1, 1): dal(d, [at(.30 + .36 * t, a0 + s * (.02 + .19 * sin(pi * t * 1.5) * (1 - .3 * t))) for t in np.linspace(0, 1, 40)], w, q)
    for i in range(16):
        a0 = 2 * pi * i / 16
        for t in (.18, .42, .66, .9):
            for s in (-1, 1): p = at(.30 + .36 * t, a0 + s * (.02 + .19 * sin(pi * t * 1.5) * (1 - .3 * t))); yaprak(d, p, R * .06, a0 + s * (1.2 + t), '#efe6cf', .4); yaprak(d, p, R * .035, a0 - s * .7, KI, .5)
    for i in range(8):   # sekiz madalyon
        a = 2 * pi * (i + .5) / 8; p = at(.50, a)
        for f, renk in ((.098, AL), (.090, '#efe6cf'), (.082, '#8f3a35')): r = R * f; d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=renk)
        [yaprak(d, p, R * .070, a + 2 * pi * k / 8, '#efe6cf', .38) for k in range(8)]; d.ellipse([p[0] - R * .02, p[1] - R * .02, p[0] + R * .02, p[1] + R * .02], fill=AL)
    h(.305, AL); h(.297, '#2f3c74'); [hatayi(d, at(.255, 2 * pi * i / 24), R * .028, 0, (BE, KI, AL, SI)) for i in range(24)]; h(.215, AL); h(.205, '#caa045')
    for i in range(32): a = 2 * pi * i / 32; d.polygon([at(.20, a - .06), at(.08, a), at(.20, a + .06)], fill='#e8cd7e' if i % 2 else '#a9802f')
    h(.075, '#7a5a22'); bitir('kubbe', im, 2048, 2048, .10, .05)
    # ---- İznik panosu: şemse örgüsü, tekrarlanabilir
    N = 2048; im = Image.new('RGB', (N, N), BE); d = ImageDraw.Draw(im); H = N // 2
    for cx in range(-H, N + H + 1, H):
        for k, cz in enumerate(range(-H, N + H + 1, H)):
            x = cx + (H // 2 if k % 2 else 0); y = cz
            for renk, w in ((KO, 34), ('#6fb9c4', 16)): [dal(d, [(x + s * H * .5 * (.5 - .5 * cos(pi * t)), y - H + H * t) for t in np.linspace(0, 1, 30)], w, renk) for s in (-1, 1)]
    for cx in range(-H, N + H + 1, H):
        for k, cz in enumerate(range(-H, N + H + 1, H)):
            x = cx + (H // 2 if k % 2 else 0); y = cz; hatayi(d, (x, y), H * .15, .3, (KO, BE, KI, FI))
            for s in (-1, 1): yaprak(d, (x + s * H * .10, y + H * .16), H * .30, pi / 2 - s * .75 if s < 0 else pi / 2 - .75, FI, .30); yaprak(d, (x + s * H * .10, y - H * .16), H * .28, -pi / 2 + s * .7, KO, .28)
            lale(d, (x, y + H * .20), H * .17, pi / 2, KI); lale(d, (x, y - H * .20), H * .15, -pi / 2, KI)
            for s in (-1, 1): hatayi(d, (x + s * H * .25, y), H * .06, 0, (KI, BE, KO, KO))
    for i in range(0, N + 1, H // 2): d.line([(i, 0), (i, N)], fill='#cfcabb', width=4); d.line([(0, i), (N, i)], fill='#cfcabb', width=4)
    bitir('d-iznik', im, 1024, 1024, .05, .05)
    # ---- lacivert kuşak: beyaz rumi kıvrım, iki yanında çiçekli bordür
    W, Hh = 2048, 512; im = Image.new('RGB', (W, Hh), '#23418c'); d = ImageDraw.Draw(im)
    for y in (0, Hh - 74): d.rectangle([0, y, W, y + 74], fill=BE); [hatayi(d, (x, y + 37), 30, 0, (FI if (x // 64) % 2 else KI, BE, KO, KO)) for x in range(32, W, 64)]; d.line([(0, y + 2), (W, y + 2)], fill=FI, width=8); d.line([(0, y + 72), (W, y + 72)], fill=FI, width=8)
    X = np.linspace(-64, W + 64, 500); [dal(d, [(x, Hh / 2 + s * 88 * sin(x / W * 8 * pi)) for x in X], 13, BE) for s in (-1, 1)]
    for i in range(-1, 9):
        x = (i + .5) * W / 8; hatayi(d, (x, Hh / 2), 46, 0, (BE, '#23418c', BE, KI)); z = i * W / 8; hatayi(d, (z, Hh / 2), 26, 0, (BE, FI, BE, KI))
        for s in (-1, 1): [yaprak(d, (x + q * 60, Hh / 2 + s * 78), 92, (0 if q > 0 else pi) + s * q * .75, BE, .36) for q in (-1, 1)]; [yaprak(d, (z + q * 40, Hh / 2 + s * 36), 60, (0 if q > 0 else pi) + s * q * .9, '#9fd2d8', .4) for q in (-1, 1)]
    bitir('d-kusak', im, 1024, 256, .04, .05)
    # ---- halı: kırmızı zemin, lacivert saf çizgileri
    N = 1536; im = Image.new('RGB', (N, N), '#8f2b2a'); d = ImageDraw.Draw(im); m = N // 12
    for j in range(12):
        for i in range(12):
            x, y = (i + .5) * m, (j + .5) * m
            if j % 6 == 5: continue
            K = ('#2b3565', '#c9a58a', '#8f2b2a') if (i + j) % 2 else ('#6d1f24', '#b98468', '#2b3565'); d.polygon([(x, y - m * .44), (x + m * .34, y), (x, y + m * .44), (x - m * .34, y)], fill=K[0]); d.polygon(yildizp((x, y), m * .22, m * .10, 8), fill=K[1]); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=K[2])
    for j in (5, 11): y = j * m; d.rectangle([0, y, N, y + m], fill='#232b55'); d.rectangle([0, y + 8, N, y + 18], fill='#c9a58a'); d.rectangle([0, y + m - 18, N, y + m - 8], fill='#c9a58a'); [hatayi(d, ((i + .5) * m / 2, y + m / 2), m * .2, 0, ('#a8423a', '#d8b79a', '#232b55', '#c9a58a')) for i in range(24)]
    a = np.asarray(im, np.float32); a *= 1 + .10 * np.random.default_rng(3).standard_normal((N, N, 1)); bitir('d-hali', Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), 1024, 1024, .08, .05)
    # ---- sıva üstüne kırmızı kalem işi
    N = 1536; im = Image.new('RGB', (N, N), '#e6dcc4'); d = ImageDraw.Draw(im)
    for cx in (0, N // 2, N):
        for cz in (0, N // 2, N):
            if (cx + cz) // (N // 2) % 2: hatayi(d, (cx, cz), N * .05, 0, ('#a8432f', '#e6dcc4', '#4a5a94', AL)); continue
            for k in range(4):
                a = pi / 4 + pi / 2 * k; dal(d, [(cx + N * .34 * t * cos(a + .7 * sin(pi * t)), cz + N * .34 * t * sin(a + .7 * sin(pi * t))) for t in np.linspace(0, 1, 40)], 9, '#a8432f')
                for t in (.35, .6, .85): p = (cx + N * .34 * t * cos(a + .7 * sin(pi * t)), cz + N * .34 * t * sin(a + .7 * sin(pi * t))); yaprak(d, p, N * .075, a + 1.3, '#a8432f' if t != .6 else '#5b6a9c', .4); yaprak(d, p, N * .06, a - .8, '#a8432f', .4)
            hatayi(d, (cx, cz), N * .075, .2, ('#a8432f', '#e6dcc4', '#5b6a9c', AL))
    bitir('nakis', im, 1024, 1024, .06, .05)
    # ---- mermerde kabartma: ters lale
    N = 768; im = Image.new('L', (N, N), 0); d = ImageDraw.Draw(im); lale(d, (N / 2, N * .30), N * .42, pi / 2, 255); d.line([(N / 2, N * .08), (N / 2, N * .32)], fill=255, width=16); [yaprak(d, (N / 2, N * .20), N * .26, pi / 2 + s * 1.15, 255, s * .28) for s in (-1, 1)]
    h_ = np.asarray(im.filter(ImageFilter.GaussianBlur(7)), np.float32) / 255; gy_, gx_ = np.gradient(h_); a = np.clip(.80 + 5.5 * (gy_ * .8 + gx_ * .6) + .05 * h_, .3, 1); im = Image.fromarray((a[..., None] * np.array([232, 227, 214])).clip(0, 255).astype(np.uint8)); bitir('lale', im, 384, 384, .0, .05)
def egirdir_kalesi():
    # taş sıraları arasında ince tuğla hatıl: ortak almaşık dokunun kırmızısı soldurulup daraltılır
    a = np.asarray(Image.open('public/yer/doku/almasik.webp').convert('RGB'), np.float32) / 255; t = np.asarray(Image.open('public/yer/doku/kesme.webp').convert('RGB').resize(a.shape[1::-1]), np.float32) / 255
    k = np.clip((a[..., 0] - a[..., 2] - .16) * 5, 0, 1)[..., None]; g = a.mean(-1, keepdims=True); b = g + (a - g) * .5; im = a * (1 - k) * np.array([.93, .87, .78]) + (b * 1.18 * .75 + t * .25) * k
    bitir('d-hat', Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)), 1024, 1024, .04, .10)
def karatepe():
    # Kapılardaki iki dilli yazıtın temsili: solda Fenike harfleri, sağda Luvi hiyeroglifleri. Metin okunmaz, harf biçimleri sadeleştirilmiştir
    rz = np.random.default_rng(8); W, H = 1536, 1280
    HARF = [[[(0, 5), (8, 1)], [(0, 5), (8, 9)], [(5, 0), (5, 10)]], [[(6, 1), (2, 3), (6, 5), (6, 1)], [(6, 5), (6, 8), (1, 10)]], [[(1, 9), (4, 1), (7, 4)]], [[(1, 7), (4, 1), (7, 7), (1, 7)]], [[(6, 0), (6, 10)], [(6, 1), (1, 1)], [(6, 4), (1, 4)], [(6, 7), (1, 7)]], [[(1, 1), (4, 4), (7, 1)], [(4, 4), (4, 10)]],
            [[(1, 1), (7, 1)], [(1, 9), (7, 9)], [(4, 1), (4, 9)]], [[(1, 0), (1, 10)], [(6, 0), (6, 10)], [(1, 2), (6, 2)], [(1, 5), (6, 5)], [(1, 8), (6, 8)]], [[(6, 0), (6, 10)], [(6, 5), (1, 1)], [(6, 5), (2, 6)]], [[(6, 0), (2, 8), (6, 9)]], [[(0, 2), (2, 5), (4, 2), (6, 5), (8, 2)], [(8, 2), (5, 10)]], [[(1, 1), (3, 4), (6, 2), (4, 10)]],
            [[(1, 5), (4, 1), (7, 5), (4, 8), (1, 5)]], [[(6, 1), (2, 1), (2, 4), (6, 4), (6, 1)], [(6, 4), (6, 10)]], [[(0, 2), (2, 7), (4, 2), (6, 7), (8, 2)]], [[(1, 2), (7, 8)], [(7, 2), (1, 8)]]]
    def zemin(): im = Image.new('L', (W, H), 150); return im, ImageDraw.Draw(im)
    def yaz(ad, im):
        a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)), np.float32) / 150; k = np.asarray(im.filter(ImageFilter.GaussianBlur(7)), np.float32) / 150; a = a * .8 + k * .2; bitir(ad, Image.fromarray(np.clip(np.stack([a * 156, a * 143, a * 130], -1), 0, 255).astype(np.uint8)), 1152, 960, .0, .16, 88)
    im, d = zemin(); y = 34
    while y < H - 60:
        x = W - 70
        while x > 40:
            L = HARF[rz.integers(len(HARF))]; q = 4.6 + rz.random() * .5
            for P in L: d.line([(x + a * q, y + b * q) for a, b in P], fill=70, width=7, joint='curve')
            x -= 46 if rz.random() < .82 else 74
        y += 62
    yaz('d-fenike', im); im, d = zemin(); n = 6; h = H / n
    for j in range(n):
        d.rectangle([0, j * h - 4, W, j * h + 4], fill=88); x = 26
        while x < W - 80:
            y = j * h + 22
            for i in range(2):
                t = rz.integers(8); c = (x + 38, y + 38 + i * 92); K = 196
                if t == 0: d.ellipse([c[0] - 26, c[1] - 30, c[0] + 22, c[1] + 22], fill=K); d.polygon([(c[0] + 18, c[1] - 8), (c[0] + 36, c[1] + 2), (c[0] + 16, c[1] + 8)], fill=K); d.rectangle([c[0] - 14, c[1] + 18, c[0] + 8, c[1] + 40], fill=K)
                elif t == 1: d.line([(c[0] - 34, c[1] + 18), (c[0] + 6, c[1] + 10), (c[0] + 34, c[1] - 16)], fill=K, width=15); [d.line([(c[0] + 14, c[1] + 4), (c[0] + 36, c[1] + 6 + 11 * u)], fill=K, width=7) for u in range(3)]
                elif t == 2: d.line([(c[0] - 6, c[1] - 34), (c[0] - 6, c[1] + 24), (c[0] + 32, c[1] + 30)], fill=K, width=18)
                elif t == 3: d.ellipse([c[0] - 30, c[1] - 14, c[0] + 26, c[1] + 26], fill=K); d.line([(c[0] - 26, c[1] - 6), (c[0] - 34, c[1] - 36)], fill=K, width=8); d.line([(c[0] + 14, c[1] - 6), (c[0] + 34, c[1] - 34)], fill=K, width=8)
                elif t == 4: [d.line([(c[0] - 24 + 16 * u, c[1] - 32), (c[0] - 24 + 16 * u, c[1] + 32)], fill=K, width=8) for u in range(4)]
                elif t == 5: d.ellipse([c[0] - 30, c[1] - 30, c[0] + 30, c[1] + 30], fill=K); d.ellipse([c[0] - 14, c[1] - 14, c[0] + 14, c[1] + 14], fill=120)
                elif t == 6: d.polygon([(c[0] - 32, c[1] + 30), (c[0], c[1] - 34), (c[0] + 32, c[1] + 30)], fill=K); d.polygon([(c[0] - 13, c[1] + 22), (c[0], c[1] - 6), (c[0] + 13, c[1] + 22)], fill=120)
                else: d.rectangle([c[0] - 30, c[1] - 10, c[0] + 30, c[1] + 8], fill=K); d.rectangle([c[0] - 8, c[1] - 34, c[0] + 8, c[1] + 34], fill=K)
            x += 86
    yaz('d-luvi', im)
def st_pierre(): mozaik_zemin('mozaik', 1280, 1024, 29, ana=('#ddd3bf', '#8b4a3a', '#46525a', '#b0905a', '#37332f'), desen='daire', delik=.42)
def titus():
    """kayaya kazınmış yazıt: DIVVS VESPASIANVS ET DIVVS TITVS F C (yayınlardaki metin; harf biçimi temsilî)"""
    W, H = 1280, 600; m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m); f = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf', 150)
    for i, t in enumerate(('DIVVS·VESPASIANVS', 'ET·DIVVS·TITVS', 'F·C')): k = min(1, 1120 / d.textlength(t, f)); g = f.font_variant(size=int(150 * k)); d.text((W / 2, 130 + 165 * i), t, 255, g, anchor='mm')
    d.rectangle((26, 26, W - 26, H - 26), outline=255, width=7); a = np.asarray(m.filter(ImageFilter.GaussianBlur(1.6)), np.float32) / 255; gy, gx = np.gradient(np.asarray(m.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255); n = lambda t, k: np.asarray(Image.fromarray(fbm(512, 512, t, k, 6, .62).astype(np.float32)).resize((W, H)))
    c = np.array([.80, .71, .56]) * (1 + .13 * n(3, 4) + .09 * n(4, 20) - .55 * a * (1 + .3 * n(5, 9)) - 2.6 * (gx + gy))[..., None]; Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/yazit.webp', quality=88); print('yazit', W, H)
def hatay_muze():
    """Hatay Arkeoloji Müzesi'ndeki ünlü mozaiklerin elle çizilmiş temsilî karşılıkları; bire bir kopya değildir"""
    AK, SI, KI, KO, SA, LC, GR, TN, YE = '#e9e2cf', '#2b2a30', '#a04532', '#6c3a30', '#cda050', '#2c3c50', '#8f8b82', '#d6a583', '#5c6d50'
    ren = lambda h, k: '#%02x%02x%02x' % tuple(int(min(255, max(0, int(h[i:i + 2], 16) * k))) for i in (1, 3, 5)); fnt = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
    def kap(d, K, kon=6, ck=SI):
        """yuvarlak uçlu, incelen parçalar: (x0, y0, x1, y1, r0, r1, renk). Önce ortak dış çizgi, sonra gölge, orta ton ve ışık"""
        def bir(x0, y0, x1, y1, r0, r1, c):
            n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 4)); [d.ellipse([x - r, y - r, x + r, y + r], fill=c) for x, y, r in ((x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r0 + (r1 - r0) * i / n) for i in range(n + 1))]
        [bir(*k[:4], k[4] + kon, k[5] + kon, ck) for k in K]
        for k in K: x0, y0, x1, y1, r0, r1, c = k; bir(x0, y0, x1, y1, r0, r1, ren(c, .74)); bir(x0 - r0 * .16, y0 - r0 * .1, x1 - r1 * .16, y1 - r1 * .1, r0 * .8, r1 * .8, c); bir(x0 - r0 * .34, y0 - r0 * .2, x1 - r1 * .34, y1 - r1 * .2, r0 * .36, r1 * .36, ren(c, 1.17))
    def tane(ad, im, w, h, tohum, delik, bos=(), t=6):
        """çizimi kesme taşlara (tessera) böler; dökülen yerler harçtır"""
        W, H = im.size; a = np.asarray(im, np.float32) / 255; r = np.random.default_rng(tohum); gy, gx = np.mgrid[0:H, 0:W]; f = lambda n, o, q: np.asarray(Image.fromarray(fbm(256, 256, n, q, o, .55).astype(np.float32)).resize((W, H), Image.BICUBIC)); sx = f(5, 4, tohum); sx = (sx - sx.min()) / np.ptp(sx); ku, kv = 4 * sin(gy / 47.) + 14 * sx, 4 * sin(gx / 59.) + 14 * sx; u, v = gx + ku, gy + kv; iu, iv = (u // t).astype(int), (v // t).astype(int); g = np.random.default_rng(1).normal(1, .08, (H // t + 9, W // t + 9))
        c = a[np.clip((iv * t + 3 - kv).astype(int), 0, H - 1), np.clip((iu * t + 3 - ku).astype(int), 0, W - 1)]; c = c * g[iv, iu][..., None]; c = np.where((np.minimum(u % t, v % t) < 1.0)[..., None], c * .55 + np.array([.62, .57, .48]) * .32, c); y = f(5, 5, tohum + 9); y = (y - y.min()) / np.ptp(y); k = np.clip((y - (1 - delik)) / .02, 0, 1)
        for x0, y0, rx, ry in bos: k = np.maximum(k, np.clip((1.05 - np.hypot((gx / W - x0) / rx, (gy / H - y0) / ry) + .35 * (y - .5)) / .03, 0, 1))
        k = k[..., None]; c = c * (1 - k) + k * np.array([.78, .69, .6]) * (.88 + .12 * sx + .06 * r.random((H, W)))[..., None]; bitir(ad, Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), w, h, .04, .08, 88)
    def cer(d, o, W, H, R): [d.rectangle([o + q, o + q, W - o - q, H - o - q], outline=c, width=w) for q, c, w in R]
    def orgu(d, o, W, H, b, zem=LC, ton=(SA, KI)):   # örgü (guilloche) bordür
        for q in ([o, o, W - o, o + b], [o, H - o - b, W - o, H - o], [o, o, o + b, H - o], [W - o - b, o, W - o, H - o]): d.rectangle(q, fill=zem)
        for yat in (1, 0):
            for c0 in (o + b / 2, (H if yat else W) - o - b / 2):
                L = (W if yat else H) - 2 * o - b * .6; n = max(4, round(L / (b * .85)))
                for k in (0, 1):
                    P = [((o + b * .3 + L * t, c0 + (1 - 2 * k) * b * .27 * sin(t * n * pi)) if yat else (c0 + (1 - 2 * k) * b * .27 * sin(t * n * pi), o + b * .3 + L * t)) for t in np.linspace(0, 1, n * 14)]
                    for f, w in ((SI, .36), (AK, .29), (ton[k], .17)): d.line(P, fill=f, width=max(2, int(b * w)), joint='curve')
                for i in range(n): t = (i + .5) / n; x = o + b * .3 + L * t; d.ellipse([x - 5, c0 - 5, x + 5, c0 + 5] if yat else [c0 - 5, x - 5, c0 + 5, x + 5], fill=AK)
    def dalga(d, o, W, H, b, zem=LC, ton=SA):   # koşan dalga (kıvrım) bordürü
        for yat in (1, 0):
            for y0, s in ((o, 1), ((H if yat else W) - o, -1)):
                L = (W if yat else H) - 2 * o; n = round(L / (b * 1.05)); m = L / n; q = [o, y0, o + L, y0 + s * b] if yat else [y0, o, y0 + s * b, o + L]; d.rectangle([min(q[0], q[2]), min(q[1], q[3]), max(q[0], q[2]), max(q[1], q[3])], fill=zem)
        for yat in (1, 0):
            for y0, s in ((o, 1), ((H if yat else W) - o, -1)):
                L = (W if yat else H) - 2 * o; n = round(L / (b * 1.05)); m = L / n
                for i in range(n):
                    P = [(m * (.5 + (.40 - .36 * t) * cos(5.6 * t * 1.35 + 2.5)), b * (.5 + (.40 - .36 * t) * sin(5.6 * t * 1.35 + 2.5))) for t in np.linspace(0, 1, 30)]; P = [(-m * .02, b * .93), (m * .2, b * .86)] + P[2:]
                    G = [((o + i * m + u, y0 + s * v) if yat else (y0 + s * v, o + i * m + u)) for u, v in P]; d.line(G, fill=ton, width=max(3, int(b * .15)), joint='curve')
    def meander(d, o, W, H, b, zem=AK, ton=LC):
        for yat in (1, 0):
            for y0, s in ((o, 1), ((H if yat else W) - o, -1)):
                L = (W if yat else H) - 2 * o - 2 * b; n = max(2, round(L / b)); m = L / n; f = lambda u, v: (o + b + u, y0 + s * v) if yat else (y0 + s * v, o + b + u)
                for i in range(n):
                    if i % 4 == 2: d.polygon([f(i * m + m * x, b * y) for x, y in ((.5, .1), (.92, .5), (.5, .9), (.08, .5))], fill=(KI, SA)[i // 4 % 2], outline=ton); d.polygon([f(i * m + m * x, b * y) for x, y in ((.5, .3), (.7, .5), (.5, .7), (.3, .5))], fill=AK); continue
                    d.line([f(i * m + m * x, b * y) for x, y in ((0, .88), (.12, .88), (.12, .14), (.88, .14), (.88, .66), (.4, .66), (.4, .4), (.62, .4))], fill=ton, width=int(b * .13)); d.line([f(i * m + m * x, b * y) for x, y in ((.88, .66), (.88, .88), (1.0, .88))], fill=ton, width=int(b * .13))
        for x in (o, W - o - b):
            for y in (o, H - o - b): d.rectangle([x + 6, y + 6, x + b - 6, y + b - 6], fill=KI, outline=ton, width=6); d.polygon([(x + b / 2, y + 14), (x + b - 14, y + b / 2), (x + b / 2, y + b - 14), (x + 14, y + b / 2)], fill=AK, outline=ton)
    # 1) İskelet: koyu zeminde yaslanan iskelet, kadeh, testi, somunlar. 2,3 x 1,55 m
    W, H = 1656, 1116; im = Image.new('RGB', (W, H), AK); d = ImageDraw.Draw(im); orgu(d, 20, W, H, 120); cer(d, 142, W, H, ((0, SI, 8), (14, AK, 14), (30, KI, 26), (58, AK, 12))); d.rectangle([212, 212, W - 212, H - 212], fill='#1f2833')
    B0 = '#efe6cd'; px = lambda x, y: (212 + x * (W - 424), 212 + y * (H - 424))
    def kem(P, r, c=B0): K = [px(*p) for p in P]; kap(d, [(*a, *b, r, r, c) for a, b in zip(K, K[1:])], 3, '#7c7666')
    x, y = px(.10, .30); kap(d, [(x, y + 60, x, y + 200, 46, 30, '#a8493a'), (x, y - 40, x, y + 30, 14, 34, '#a8493a'), (x, y - 70, x, y - 60, 24, 18, '#b9604c')], 5, '#5c2a22'); [d.line([(x + q * 58, y + 330), (x + q * 40, y + 150)], fill=SA, width=13) for q in (-1, 1)]; d.line([(x - 52, y + 240), (x + 52, y + 240)], fill=SA, width=11)
    for i, (u, v) in enumerate(((.225, .50), (.325, .52))): x, y = px(u, v); d.ellipse([x - 64, y - 42, x + 64, y + 42], fill='#c08d4c', outline='#6c4a28', width=6); [d.line([(x, y), (x + 60 * cos(a), y + 38 * sin(a))], fill='#6c4a28', width=5) for a in np.arange(6) * pi / 3 + .3 * i]; d.ellipse([x - 42, y - 30, x - 4, y - 8], fill='#dfb273')
    x, y = px(.80, .74); d.ellipse([x - 190, y - 92, x + 176, y + 92], fill='#c79a45', outline='#7a5a26', width=9); d.ellipse([x - 150, y - 74, x + 90, y + 30], fill='#dcb765'); [d.arc([x - 180 + q, y - 84, x + 60 + q, y + 84], 300, 60, fill='#a07a30', width=5) for q in (0, 50, 100)]
    kem([(.60, .84), (.46, .60), (.21, .91)], 13); kem([(.60, .86), (.40, .90), (.16, .965)], 13); kem([(.21, .91), (.17, .87)], 9); kem([(.16, .965), (.115, .93)], 9); kem([(.585, .82), (.615, .30)], 12)
    x, y = px(.60, .84); d.ellipse([x - 78, y - 52, x + 74, y + 46], fill=B0, outline='#7c7666', width=5); d.ellipse([x - 46, y - 18, x - 8, y + 22], fill='#1f2833'); d.ellipse([x + 10, y - 18, x + 46, y + 22], fill='#1f2833')
    for i in range(7):
        a = .335 + i * .058; w = (.062, .078, .088, .092, .088, .078, .062)[i]; cx = .613 - i * .0035
        for q in (-1, 1): d.line([px(cx + q * w * sin(t), a + .055 * t * t * .5) for t in np.linspace(0, 1.75, 9)], fill='#8a836f', width=17, joint='curve'); d.line([px(cx + q * w * sin(t), a + .055 * t * t * .5) for t in np.linspace(0, 1.75, 9)], fill=B0, width=11, joint='curve')
    kem([(.53, .30), (.70, .30)], 11); kem([(.53, .30), (.475, .13), (.60, .035)], 11); kem([(.70, .30), (.765, .50), (.85, .40)], 11)
    x, y = px(.862, .375); d.pieslice([x - 62, y - 62, x + 62, y + 50], 0, 180, fill='#e3c98a', outline='#8d6f35', width=6); d.ellipse([x - 62, y - 22, x + 62, y + 8], fill='#7d2b27', outline='#8d6f35', width=6)
    x, y = px(.615, .15); d.ellipse([x - 60, y - 70, x + 60, y + 42], fill=B0, outline='#7c7666', width=6); d.rounded_rectangle([x - 36, y + 16, x + 36, y + 78], 16, fill=B0, outline='#7c7666', width=5); [d.ellipse([x + q * 27 - 18, y - 24, x + q * 27 + 18, y + 14], fill='#1f2833') for q in (-1, 1)]; d.polygon([(x, y + 14), (x - 9, y + 36), (x + 9, y + 36)], fill='#1f2833'); d.line([(x - 28, y + 52), (x + 28, y + 52)], fill='#1f2833', width=6); [d.line([(x + q, y + 42), (x + q, y + 63)], fill='#1f2833', width=3) for q in (-20, -10, 0, 10, 20)]
    f = fnt(92); X, Y = px(.225, .06); d.text((X, Y), 'ΕΥΦΡ', font=f, fill=B0); X, Y = px(.36, .235); d.text((X, Y), 'Ο', font=f, fill=B0); X, Y = px(.72, .06); d.text((X, Y), 'CΥΝΟC', font=f, fill=B0)
    tane('iskelet', im, 1216, 820, 4, .03)
    # 2) Sarhoş Dionysos: ak zemin, koyu üstünde sarı dalga bordürü. 1,9 x 2,2 m
    W, H = 1368, 1584; im = Image.new('RGB', (W, H), AK); d = ImageDraw.Draw(im); cer(d, 0, W, H, ((0, '#b98a74', 40), (52, AK, 30))); dalga(d, 84, W, H, 138); o = 222; cer(d, o, W, H, ((0, AK, 20), (48, AK, 12)))
    for yat in (1, 0):
        for y0, s in ((o + 22, 1), ((H if yat else W) - o - 22, -1)):
            L = (W if yat else H) - 2 * o - 44; n = round(L / 34)
            for i in range(n): a, b = o + 22 + L * i / n, o + 22 + L * (i + 1) / n; q = [(a, y0), (b, y0), ((a + b) / 2, y0 + s * 27)]; d.polygon(q if yat else [(v, u) for u, v in q], fill=KI)
    P = lambda x, y: (o + 70 + x * (W - 2 * o - 140), H - o - 90 - y * (H - 2 * o - 160)); q = lambda *k: [(*P(a, b), *P(c, e), r, s, t) for a, b, c, e, r, s, t in k]; T2, MV, KH = '#b97f5c', '#66778a', '#7c8a78'
    d.ellipse([*P(.18, .035), *P(.86, -.02)], fill='#c9bfa6')
    kap(d, q((.70, .44, .72, .22, 34, 26, T2), (.72, .22, .78, .03, 26, 16, T2), (.78, .02, .85, .015, 16, 11, T2), (.62, .44, .60, .22, 34, 25, T2), (.60, .22, .60, .03, 25, 16, T2), (.60, .02, .67, .015, 16, 11, T2), (.66, .66, .66, .48, 54, 42, T2), (.61, .46, .72, .44, 40, 44, KH), (.70, .70, .80, .54, 24, 18, T2), (.80, .54, .88, .42, 18, 13, T2), (.655, .80, .665, .82, 46, 44, T2)))
    d.line([P(.93, .58), P(.955, .62), P(.93, .65), P(.90, .63), P(.92, .55), P(.84, .20)], fill=KO, width=13, joint='curve')
    kap(d, q((.42, .54, .38, .05, 62, 46, MV), (.50, .54, .50, .05, 58, 52, MV), (.46, .50, .56, .30, 60, 50, '#8493a2'), (.36, .03, .29, .01, 19, 13, TN), (.50, .03, .57, .012, 19, 13, TN), (.46, .72, .45, .55, 64, 54, TN), (.38, .78, .54, .79, 34, 36, TN), (.37, .77, .24, .62, 29, 22, TN), (.24, .62, .15, .47, 22, 16, TN), (.54, .79, .67, .72, 28, 22, TN), (.46, .82, .45, .86, 25, 25, TN), (.44, .92, .45, .895, 47, 42, TN)))
    [d.line([P(a, b), P((a + c) / 2 + .02, (b + e) / 2), P(c, e)], fill='#3c4a5c', width=6, joint='curve') for a, b, c, e in ((.38, .5, .36, .08), (.44, .5, .42, .08), (.52, .46, .54, .08), (.36, .54, .58, .38), (.36, .5, .58, .3))]; d.line([P(.40, .74), P(.445, .70), P(.45, .60)], fill='#b07c5c', width=5); d.arc([*P(.46, .73), *P(.53, .68)], 20, 150, fill='#b07c5c', width=5)
    for i in range(13): a = pi * (.98 + 1.06 * i / 12); x, y = P(.445, .93); x += 52 * cos(a); y += 48 * sin(a); d.ellipse([x - 16, y - 16, x + 16, y + 16], fill=(YE, '#7f8f5a', '#5a3558')[i % 3], outline=SI, width=3)
    for (cx, cy), s in ((P(.435, .915), 1), (P(.655, .815), .95)): [d.ellipse([cx + e * 17 * s - 8, cy - 9, cx + e * 17 * s + 8, cy + 4], fill=AK, outline=SI, width=3) or d.ellipse([cx + e * 17 * s - 4, cy - 7, cx + e * 17 * s + 3, cy + 1], fill=SI) for e in (-1, 1)]; d.line([(cx + 2, cy - 4), (cx + 6, cy + 16), (cx - 3, cy + 17)], fill='#8a5a42', width=4); d.arc([cx - 12, cy + 16, cx + 13, cy + 30], 20, 160, fill=KI, width=5)
    x, y = P(.655, .85); d.pieslice([x - 48, y - 42, x + 48, y + 50], 175, 365, fill=KO); x, y = P(.125, .445); d.polygon([(x - 34, y - 8), (x + 30, y - 22), (x + 34, y + 22), (x - 6, y + 40)], fill=SA, outline=SI); [d.line([(x + 2 + i * 9, y + 34), (x - 2 + i * 12, y + 150 + i * 18)], fill='#7d2b3a', width=6) for i in range(3)]
    PN = '#a98a58'; kap(d, q((.05, .15, .19, .16, 40, 34, PN), (.05, .13, .03, .02, 22, 12, PN), (.09, .12, .10, .02, 20, 12, PN), (.20, .14, .215, .02, 17, 11, PN), (.23, .16, .285, .06, 15, 10, PN), (.21, .19, .235, .255, 28, 26, PN), (.235, .265, .22, .295, 29, 22, PN), (.215, .30, .20, .325, 15, 11, PN), (.02, .17, -.02, .25, 9, 7, PN), (-.02, .25, .03, .31, 7, 5, PN)), 5); [kap(d, [(*P(.235 + e, .295), *P(.238 + e * 1.3, .313), 8, 5, PN)], 4) for e in (-.012, .028)]; [d.ellipse([a - 6, b - 5, a + 6, b + 5], fill=KO) for a, b in (P(.035 + .025 * i, .15 + .017 * (i % 3)) for i in range(8))]; x, y = P(.228, .283); d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=SI)
    tane('dionysos', im, 1010, 1170, 7, .02)
    # 3) Deniz tanrıçası: menderes ve baklava bordürü, geniş dökülmeler. 3,6 x 2,1 m
    W, H = 2160, 1260; im = Image.new('RGB', (W, H), AK); d = ImageDraw.Draw(im); meander(d, 30, W, H, 150); cer(d, 190, W, H, ((0, SI, 9), (20, SA, 12), (42, SI, 9))); X0, Y0, X1, Y1 = 244, 244, W - 244, H - 244; d.rectangle([X0, Y0, X1, Y1], fill='#e6dcae'); d.rectangle([X0, Y1 - 260, X1, Y1], fill='#a9b3a8'); r = np.random.default_rng(3)
    for i in range(70): x, y = r.uniform(X0 + 20, X1 - 120), r.uniform(Y1 - 245, Y1 - 12); d.arc([x, y, x + 95, y + 30], 200, 340, fill=('#6f8590', '#d5d8c4', '#55697a')[i % 3], width=6)
    x, y = 1100, Y1 - 70; kap(d, [(x - 200, y - 40, x + 30, y - 60, 84, 92, '#7d8377'), (x + 30, y - 60, x + 190, y - 20, 92, 58, '#7d8377'), (x - 200, y - 20, x - 320, y + 20, 56, 30, '#7d8377'), (x + 30, y - 330, x + 10, y - 150, 74, 66, TN), (x - 52, y - 360, x + 108, y - 362, 38, 38, TN), (x + 26, y - 400, x + 30, y - 440, 30, 28, TN), (x + 30, y - 490, x + 32, y - 462, 58, 48, TN), (x + 108, y - 362, x + 210, y - 250, 32, 25, TN), (x + 210, y - 250, x + 236, y - 360, 24, 18, TN), (x - 52, y - 360, x - 150, y - 260, 32, 24, TN), (x - 150, y - 260, x - 206, y - 390, 23, 16, TN)])
    [d.line([(x - 190 + i * 62, y - 110), (x - 215 + i * 74, y - 20), (x - 240 + i * 80, y + 50)], fill='#4c554d', width=8, joint='curve') for i in range(6)]; kap(d, [(x - 58, y - 350, x + 40, y - 190, 34, 46, '#6d8f94'), (x + 40, y - 190, x + 84, y - 90, 48, 60, '#6d8f94'), (x - 30, y - 280, x - 20, y - 110, 46, 60, '#6d8f94'), (x + 40, y - 250, x + 40, y - 110, 44, 60, '#6d8f94')], 4); [d.line([(x - 70 + i * 34, y - 350 + i * 12), (x - 40 + i * 36, y - 210 + i * 12), (x - 40 + i * 42, y - 80)], fill='#42626a', width=7, joint='curve') for i in range(4)]; d.line([(x + 200, y + 60), (x + 262, y - 560)], fill=KO, width=20); d.polygon([(x + 240, y - 540), (x + 300, y - 545), (x + 330, y - 680), (x + 236, y - 690)], fill='#a9764a', outline=SI)
    d.pieslice([x - 48, y - 566, x + 112, y - 420], 165, 375, fill='#5d4331'); [kap(d, [(x + 32 + s * 60, y - 480, x + 32 + s * 72, y - 400, 20, 12, '#5d4331')], 3) for s in (-1, 1)]; [d.polygon([(x + 32 + s * 20, y - 550), (x + 32 + s * 110, y - 620), (x + 32 + s * 74, y - 540)], fill='#9aa7ad', outline=SI) for s in (-1, 1)]
    cx, cy = x + 28, y - 482; [d.ellipse([cx + e * 21 - 10, cy - 10, cx + e * 21 + 10, cy + 5], fill=AK, outline=SI, width=3) or d.ellipse([cx + e * 21 - 5, cy - 8, cx + e * 21 + 4, cy + 2], fill=SI) for e in (-1, 1)]; d.line([(cx + 2, cy - 4), (cx + 6, cy + 20), (cx - 4, cy + 21)], fill='#8a5a42', width=4); d.arc([cx - 14, cy + 20, cx + 15, cy + 38], 20, 160, fill=KI, width=6)
    kap(d, [(420, 760, 560, 700, 62, 54, '#8c5a4a'), (560, 700, 600, 560, 50, 40, '#8c5a4a'), (600, 540, 520, 470, 46, 30, '#8c5a4a'), (520, 470, 440, 500, 26, 12, '#8c5a4a'), (420, 760, 330, 860, 50, 30, '#8c5a4a'), (330, 860, 420, 930, 28, 18, '#8c5a4a'), (420, 930, 500, 880, 16, 8, '#8c5a4a')], 6); d.ellipse([556, 500, 582, 526], fill=AK, outline=SI, width=4); d.polygon([(600, 500), (640, 440), (650, 540)], fill=KI, outline=SI)
    for x, y, s, c in ((1640, 560, 1, '#7c95a2'), (1560, 900, -1, SA), (760, 960, 1, '#7c95a2'), (1700, 800, -1, KI)): kap(d, [(x - s * 80, y, x + s * 40, y - 14, 20, 34, c), (x + s * 40, y - 14, x + s * 96, y + 4, 32, 12, c)], 5); d.polygon([(x - s * 80, y), (x - s * 140, y - 44), (x - s * 124, y + 40)], fill=c, outline=SI); d.ellipse([x + s * 56 - 7, y - 18, x + s * 56 + 7, y - 4], fill=SI)
    tane('deniz', im, 1536, 896, 12, .06, ((.045, .30, .09, .1), (.72, .78, .1, .13), (.95, .1, .08, .1), (.5, .93, .12, .08)))
    # 4) Soteria (kurtuluş): geometrik alan ortasında madalyon içinde kadın başı. 2 x 2 m
    W = 1300; im = Image.new('RGB', (W, W), AK); d = ImageDraw.Draw(im); orgu(d, 14, W, W, 110); cer(d, 126, W, W, ((0, SI, 7), (16, AK, 10), (26, KI, 12))); c = W / 2; n = 8; m = (W - 336) / n
    for i in range(n):
        for j in range(n): x, y = 168 + (i + .5) * m, 168 + (j + .5) * m; d.polygon(cokgen((x, y), m * .49, 4), fill=(LC, KI, SA)[(i + j) % 3], outline=SI); d.polygon(cokgen((x, y), m * .30, 4), fill=AK); d.polygon(cokgen((x, y), m * .15, 4), fill=(SA, LC, KI)[(i + j) % 3])
    for R, f in ((352, SI), (344, AK), (326, KI), (300, AK), (288, '#d9cfa9')): d.ellipse([c - R, c - R, c + R, c + R], fill=f)
    kap(d, [(c - 150, c + 215, c + 150, c + 215, 62, 62, '#a85a43'), (c - 90, c + 180, c + 90, c + 180, 60, 60, '#a85a43'), (c, c + 90, c, c + 150, 44, 52, TN), (c, c - 120, c, c - 40, 128, 120, '#5d4331'), (c, c - 80, c, c + 34, 92, 66, TN)]); [d.line([(c + s * 40, c + 150), (c + s * 130, c + 260)], fill='#6c3328', width=12) for s in (-1, 1)]; [d.ellipse([c + 104 * cos(a) - 15, c - 100 + 116 * sin(a) - 15, c + 104 * cos(a) + 15, c - 100 + 116 * sin(a) + 15], fill=(YE, SA, '#7f8f5a')[i % 3], outline=SI, width=3) for i, a in enumerate(np.linspace(-pi * .98, -pi * .02, 15))]
    for s in (-1, 1): d.line([(c + s * 38 - 26, c - 72), (c + s * 38, c - 82), (c + s * 38 + 26, c - 70)], fill=KO, width=9, joint='curve'); d.ellipse([c + s * 38 - 24, c - 58, c + s * 38 + 24, c - 28], fill='#f1ead6', outline=SI, width=5); d.ellipse([c + s * 38 - 6, c - 57, c + s * 38 + 18, c - 31], fill=SI)
    d.line([(c - 4, c - 48), (c + 12, c + 6), (c - 10, c + 10)], fill='#9a6549', width=7, joint='curve'); d.polygon([(c - 30, c + 38), (c - 8, c + 30), (c, c + 34), (c + 10, c + 30), (c + 32, c + 38), (c, c + 54)], fill='#b04c38', outline=KO)
    f = fnt(62); d.text((c - 268, c + 60), 'CΩΤΗ', font=f, fill=SI); d.text((c + 142, c + 60), 'ΡΙΑ', font=f, fill=SI); tane('soteria', im, 960, 960, 15, .05, ((.06, .9, .12, .1), (.9, .2, .07, .1)))
    # 5) Kemgöz: göze saldıran hayvanlar ve silahlar, KAI CY. 1,8 x 1,45 m
    W, H = 1296, 1044; im = Image.new('RGB', (W, H), AK); d = ImageDraw.Draw(im); cer(d, 0, W, H, ((14, SI, 22), (52, AK, 10), (66, KI, 20), (100, SI, 8))); d.text((250, 165), 'ΚΑΙ CΥ', font=fnt(120), fill=SI); x, y = 730, 560
    kap(d, [(x - 170, y, x - 90, y - 20, 14, 70, '#d9b592'), (x - 90, y - 20, x + 90, y - 20, 70, 70, '#d9b592'), (x + 90, y - 20, x + 180, y + 10, 70, 14, '#d9b592')], 8); d.ellipse([x - 130, y - 72, x + 130, y + 56], fill='#f3ecd8', outline=SI, width=9); d.ellipse([x - 58, y - 66, x + 58, y + 50], fill='#7a5a38', outline=SI, width=7); d.ellipse([x - 26, y - 34, x + 26, y + 18], fill=SI); d.arc([x - 200, y - 150, x + 200, y + 60], 205, 335, fill=KO, width=20)
    d.line([(x + 10, y - 60), (x + 50, y - 330)], fill=KO, width=15); [d.line([(x + 10, y - 60), (x + 10 + q, y - 100), (x + 6 + q * 1.1, y - 34)], fill=SI, width=10) for q in (-42, 0, 42)]; d.polygon([(x + 66, y - 60), (x + 270, y - 300), (x + 300, y - 270)], fill='#aeb6bb', outline=SI); d.line([(x + 250, y - 320), (x + 325, y - 250)], fill=SA, width=22)
    k = [(x - 380 + i * 24, y - 150 + 34 * sin(i * 1.15) + i * 9) for i in range(11)]; kap(d, [(*a, *b, 15, 15, YE) for a, b in zip(k, k[1:])], 5); kap(d, [(x + 330 + 190 * (a - .3), y + 20 + 190 * b, x + 330 + 190 * (e - .3), y + 20 + 190 * g, 95 * h, 95 * i, SA) for b, a, g, e, h, i in ((p[0], p[1], p[2], p[3], p[4] * 1.5, p[5] * 1.6) for p in AKREP)], 4)
    G = lambda x, y, s, f, yon, c: kap(d, [(x + yon * a * s, y - b * s, x + yon * e * s, y - g * s, h * s * .5, i * s * .5, c) for a, b, e, g, h, i in f], 5); G(x - 130, y + 370, 260, G_KOPEK, 1, '#b98a56'); G(x + 190, y + 370, 230, G_KUS, -1, '#5c6d7c'); k = [(230 + 40 * sin(i * .9), 820 - i * 34) for i in range(9)]; kap(d, [(*a, *b, 11, 11 + (i > 6) * 6, KI) for i, (a, b) in enumerate(zip(k, k[1:]))], 5)
    tane('kemgoz', im, 960, 773, 21, .05, ((.03, .5, .05, .2), (.97, .93, .1, .08)))
    mozaik_zemin('geo1', 1152, 1408, 37, ana=('#e6dcc6', '#9a4632', '#34485a', '#c29a4e', '#33302f'), desen='yildiz', delik=.16); mozaik_zemin('geo2', 1408, 1024, 43, ana=('#e2d6bd', '#a8563c', '#3d4b52', '#bf9b56', '#35302c'), desen='daire', delik=.14); mozaik_zemin('geo3', 1280, 1280, 51, ana=('#e6ddc8', '#a04a38', '#3c5f70', '#c49c50', '#33302f'), desen='balik', delik=.12)
    # 6) Arsuz stellerinin yan yüzü: Luvi hiyerogliflerini andıran satırlar. Metin okunmaz
    W, H = 640, 1600; im = Image.new('L', (W, H), 150); d = ImageDraw.Draw(im); r = np.random.default_rng(12)
    for j in range(9):
        y = 40 + j * 172; d.line([(20, y - 14), (W - 20, y - 14)], fill=100, width=8)
        for i in range(4):
            x = 60 + i * 146; s = 52; k = int(r.integers(0, 7)); X, Y = x + 40, y + 78; g = lambda *a, **q: d.line(*a, fill=214, width=15, joint='curve', **q)
            if k == 0: d.ellipse([X - s, Y - s, X + s, Y + s], outline=214, width=14); d.ellipse([X - 16, Y - 16, X + 16, Y + 16], fill=214)
            elif k == 1: g([(X - s, Y + s), (X, Y - s), (X + s, Y + s), (X - s, Y + s)])
            elif k == 2: [g([(X + q, Y - s), (X + q, Y + s)]) for q in (-36, 0, 36)]
            elif k == 3: g([(X - s, Y - s), (X - s, Y + 14), (X + 30, Y + 14), (X + s, Y - 24)]); d.ellipse([X + 8, Y - s - 8, X + s + 8, Y - 8], fill=214)
            elif k == 4: d.pieslice([X - s, Y - s, X + s, Y + s], 180, 360, fill=214); g([(X - s, Y + 30), (X + s, Y + 30)])
            elif k == 5: g([(X - s, Y), (X - 22, Y - 40), (X + 12, Y + 36), (X + s, Y - 12)]); g([(X - 40, Y + s), (X + 40, Y + s)])
            else: d.rectangle([X - 40, Y - 44, X + 40, Y + 40], outline=214, width=14); g([(X - 40, Y), (X + 40, Y)])
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(2)), np.float32) / 150; gy, gx = np.gradient(a); a = (.7 + .3 * a - 5 * gy - 3 * gx)[..., None]; n = np.asarray(Image.fromarray(fbm(512, 512, 6, 9, 6, .6).astype(np.float32)).resize((W, H)))[..., None]; bitir('stelyazi', Image.fromarray((np.clip(a * (1 + .09 * n) * np.array([.45, .47, .46]), 0, 1) * 255).astype(np.uint8)), 512, 1280, .0, .1, 88)
    # 7) Çakıl döşeme: iki tonlu ırmak çakılı. 2 x 2 m, döşenebilir
    from scipy.spatial import cKDTree
    W = 1024; r = np.random.default_rng(5); K = 26; g = (np.stack(np.meshgrid(np.arange(K), np.arange(K)), -1).reshape(-1, 2) + .5 + r.uniform(-.34, .34, (K * K, 2))) * W / K; Q = np.concatenate([g + (a * W, b * W) for a in (-1, 0, 1) for b in (-1, 0, 1)]); gy, gx = np.mgrid[0:W, 0:W]; D, I = cKDTree(Q).query(np.stack([gx, gy], -1).reshape(-1, 2), 2); e = ((D[:, 1] - D[:, 0]) / 22).reshape(W, W); k = np.clip(e * 1.5, 0, 1) ** .55; id_ = (I[:, 0] % (K * K)).reshape(W, W); dx = (gx - Q[I[:, 0], 0].reshape(W, W)) / 22; dy = (gy - Q[I[:, 0], 1].reshape(W, W)) / 22; T = np.array([[.62, .55, .44], [.52, .47, .39], [.70, .64, .53], [.45, .42, .37], [.58, .48, .37]])[r.integers(0, 5, K * K)] * r.uniform(.88, 1.1, (K * K, 1))
    c = T[id_] * (1 - .16 * (dx * .5 + dy * .8))[..., None] * k[..., None] + np.array([.40, .35, .28]) * (1 - k)[..., None]; bitir('d-cakiltas', Image.fromarray((np.clip(c * r.normal(1, .03, (W, W, 1)), 0, 1) * 255).astype(np.uint8)), 1024, 1024, 0, .0, 86)
def meydan_medrese():
    # Avlunun koyu kahve taşı: kalın beyaz derz (2,4 m döşenir), kemer taşı, cephenin boz ve aşı renkli taşları
    def tas(ad, m, sira, renkler, derz, dk, tohum, pay=.09, W=1024, boy=(.3, .62), puruz=.1):
        r = np.random.default_rng(tohum); im = Image.new('RGB', (W, W), derz); d = ImageDraw.Draw(im); H = W / sira
        for j in range(sira):
            t = r.uniform(*boy, 12) * W / m; t = t[:max(3, int(np.searchsorted(np.cumsum(t), W)))]; t = t / t.sum() * W; x = np.r_[0, np.cumsum(t)] + r.uniform(0, W)
            for a, b in zip(x, x[1:]):
                h_ = renkler[int(r.integers(len(renkler)))]; c = np.array([int(h_[i:i + 2], 16) for i in (1, 3, 5)]) * (1 + r.uniform(-pay, pay)); e = lambda: r.uniform(-1.5, 1.5) * W / 1024
                for k in (0, -W, -2 * W): d.polygon([(a + k + dk + e(), j * H + dk + e()), (b + k - dk + e(), j * H + dk + e()), (b + k - dk + e(), (j + 1) * H - dk + e()), (a + k + dk + e(), (j + 1) * H - dk + e())], fill=tuple(int(v) for v in np.clip(c, 0, 255)))
        a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.1)), np.float32) / 255; n = fbm(W, W, 24, 24, 5, .65)[..., None]; q = fbm(W, W, 90, 90, 3, .6)[..., None]; bitir(ad, Image.fromarray((np.clip(a * (1 + puruz * n + puruz * q), 0, 1) * 255).astype(np.uint8)), W, W, 0, .04)
    tas('d-derz', 2.4, 8, ('#80604f', '#6f5349', '#614a44', '#8d6a58', '#75594f'), '#e4ddd2', 6, 3)
    tas('d-cephe', 3.2, 10, ('#857a6e', '#7b7269', '#8f8274', '#746d66', '#978a78'), '#b3a58d', 3.2, 5)
    tas('d-cepheok', 3.2, 10, ('#b8935f', '#c09a68', '#ad8a5a', '#b48d62'), '#cdb58d', 3.2, 6, .06)
    r = np.random.default_rng(2); W = 1024; im = Image.new('RGB', (W, 512), '#e4ddd2'); d = ImageDraw.Draw(im)
    for i in range(4): c = np.array([(128, 96, 79), (111, 83, 73), (138, 104, 88), (100, 78, 70)][i]); d.rectangle([i * 256 + 15, 18, i * 256 + 241, 512], fill=tuple(int(v) for v in c))
    a = np.asarray(im, np.float32) / 255 * (1 + .1 * fbm(W, 512, 24, 12, 5, .65)[..., None]) if fbm(W, 512, 4, 4, 2, .5).shape == (512, W) else np.asarray(im, np.float32) / 255; im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); bitir('d-kemertasi', im.crop((0, 0, 256, 512)).resize((256, 256)), 256, 256, 0, .02)
    # Meydandaki ters lale (ağlayan gelin): yeşil taş zeminde pembe çiçekler
    N = 2048; im = Image.new('RGB', (N, N), '#93a58b'); d = ImageDraw.Draw(im); P1, P2, Y1, Y2 = '#c98a86', '#b06f70', '#5f7a55', '#4f6a49'
    cv = lambda P, n=40: [tuple(sum(math.comb(len(P) - 1, k) * (1 - t) ** (len(P) - 1 - k) * t ** k * np.array(p, float) for k, p in enumerate(P))) for t in np.linspace(0, 1, n)]
    d.line(cv([(1024, 1900), (1010, 1300), (1024, 560)]), fill=Y2, width=46)
    for s in (-1, 1):
        for y, l in ((1700, 520), (1500, 460), (1300, 380)): u = (1024 + s * l, y - 420); d.polygon(cv([(1024, y), (1024 + s * l * .2, y - 330), u]) + cv([u, (1024 + s * l * .75, y - 40), (1024, y)]), fill=Y1); d.line(cv([(1024, y), (1024 + s * l * .5, y - 190), u]), fill=Y2, width=10)
        for l, a, y in ((330, 260, 700), (620, 250, 820)):
            x = 1024 + s * l; d.line(cv([(1024, 600), (1024 + s * l * .6, 470), (x, y - 40)]), fill=Y2, width=26); d.pieslice([x - 34, y - 66, x + 34, y + 14], 180, 360, fill=Y2)
            for k, c in ((-1, P2), (1, P2), (0, P1)): w = 78; X_ = x + k * 62; d.polygon(cv([(x, y - 50), (X_ - w * 1.1, y + 20), (X_ - w * .75 + k * 26, y + a * .75), (X_ + k * 30, y + a)]) + cv([(X_ + k * 30, y + a), (X_ + w * .75 + k * 26, y + a * .75), (X_ + w * 1.1, y + 20), (x, y - 50)]), fill=c)
    for i in range(9): a = pi + pi * (i + .5) / 9; u = (1024 + 330 * cos(a), 560 + 330 * sin(a) * .95); v = np.array([-sin(a), cos(a)]) * 34; m = (1024 + 170 * cos(a), 560 + 170 * sin(a)); d.polygon([(1024, 560), (m[0] + v[0], m[1] + v[1]), u, (m[0] - v[0], m[1] - v[1])], fill=Y1 if i % 2 else Y2)
    d.rectangle([24, 24, N - 24, N - 24], outline='#c9a79c', width=40)
    for i in range(1, 16): d.line([(i * N / 16, 0), (i * N / 16, N)], fill='#7d8c76', width=4); d.line([(0, i * N / 16), (N, i * N / 16)], fill='#7d8c76', width=4)
    bitir('lale', im, 1024, 1024, .05, .06)
    # Mezar taşları ve kitabe: kabartma yazıyı andıran satırlar. Metin okunmaz
    def kabartma(ad, W, H, ciz, renk):
        im = Image.new('L', (W, H), 120); d = ImageDraw.Draw(im); ciz(d); a = np.asarray(im.filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 120; gy, gx = np.gradient(a); a = (.72 + .28 * a - 4 * gy - 2.4 * gx)[..., None]; n = np.asarray(Image.fromarray(fbm(512, 512, 6, 9, 6, .6).astype(np.float32)).resize((W, H)))[..., None]; bitir(ad, Image.fromarray((np.clip(a * (1 + .1 * n) * np.array([int(renk[i:i + 2], 16) / 255 for i in (1, 3, 5)]), 0, 1) * 255).astype(np.uint8)), W, H, 0, .05)
    def satir(d, x0, x1, y, h, r, k):
        x = x1
        while x > x0 + h * .5:
            w = r.uniform(.45, 1.1) * h; t = int(r.integers(0, 4)); x -= w
            if x < x0: break
            if t == 0: d.line([(x + w * .5, y - h * .8), (x + w * .5, y)], fill=200, width=k)
            elif t == 1: d.arc([x, y - h * .55, x + w, y + h * .15], 0, 180, fill=200, width=k); d.ellipse([x + w * .4, y - h * .6, x + w * .4 + k * 1.3, y - h * .6 + k * 1.3], fill=200)
            elif t == 2: d.line([(x, y), (x + w, y), (x + w * .85, y - h * .45)], fill=200, width=k)
            else: d.ellipse([x + w * .3, y - h * .45, x + w * .85, y], outline=200, width=k); d.line([(x, y), (x + w * .5, y)], fill=200, width=k)
    def s0(d):
        r = np.random.default_rng(4); d.rectangle([40, 40, 472, 1240], outline=190, width=14)
        for j in range(5): y = 420 + j * 170; d.line([(60, y + 50), (452, y + 50)], fill=190, width=8); satir(d, 70, 440, y + 10, 100, r, 13)
        d.ellipse([176, 130, 336, 290], outline=200, width=14); [d.line([(256, 210), (256 + 70 * cos(a), 210 + 70 * sin(a))], fill=200, width=12) for a in np.arange(8) * pi / 4]
    def s1(d):
        d.rectangle([40, 40, 472, 1240], outline=190, width=14); d.line([(256, 1180), (256, 420)], fill=200, width=18)
        for y in (560, 760, 960):
            for s in (-1, 1): d.line([(256, y + 90), (256 + s * 90, y + 20), (256 + s * 120, y - 40)], fill=200, width=13, joint='curve'); d.polygon([(256 + s * 85, y - 40), (256 + s * 155, y - 40), (256 + s * 120, y - 120)], fill=200)
        d.polygon([(186, 430), (326, 430), (316, 300), (286, 360), (256, 270), (226, 360), (196, 300)], fill=205)
    kabartma('sahide0', 512, 1280, s0, '#8f9482'); kabartma('sahide1', 512, 1280, s1, '#8b907f')
    def kt(d):
        r = np.random.default_rng(9); d.rectangle([14, 14, 1010, 326], outline=200, width=12)
        for j in range(2): satir(d, 40, 985, 140 + j * 140, 105, r, 13)
        d.line([(24, 170), (1000, 170)], fill=195, width=8)
    kabartma('kitabe', 1024, 340, kt, '#d9cfba')
def mama_hatun():
    # taç kapı bordürleri: dört dikey şerit, her biri 40 cm (sekizgen düğüm, yatık altıgen, çift örgü, kıvrık dal); 1.6 × 1.6 m, düşeyde yinelenir. Desenlerin türü yayınlardan, çizimi temsilîdir
    B_ = []; n = lambda a, b, r, h=.05: B_.append((a[0] - .8, a[1], b[0] - .8, b[1], r, r, h))
    for a, b, c in sekizli(.2, .4, 1.6)[2]:
        for u, v in ((a, b), (b, c)):
            if -.01 < u[0] < .41 and -.01 < v[0] < .41: n(u, v, .013)
    for i in range(-1, 9):
        y = i * .2; P = [(.44, y + .1), (.53, y + .02), (.67, y + .02), (.76, y + .1), (.67, y + .18), (.53, y + .18)]; [n(p, q, .013) for p, q in zip(P, P[1:] + P[:1])]; n((.6, y + .02), (.6, y - .02), .013); n((.53, y + .1), (.67, y + .1), .02)
    for s in (0, 1, 2):
        P = [(1.0 + .13 * cos(2 * pi * t / .4 + s * 2 * pi / 3), t) for t in np.arange(-.05, 1.66, .025)]; [n(p, q, .017) for p, q in zip(P, P[1:])]
    P = [(1.4 + .09 * sin(2 * pi * t / .4), t) for t in np.arange(-.05, 1.66, .025)]; [n(p, q, .013) for p, q in zip(P, P[1:])]
    for i in range(-1, 9):
        y = .1 + i * .2; q = 1 if i % 2 else -1; c = (1.4 + q * .07, y); [B_.append((c[0] - .8, c[1], c[0] - .8 + .075 * cos(a), c[1] + .075 * sin(a), .02, .006, .05)) for a in (.3, 1.2, 2.1, 3.0, 4.2, 5.3)]
    for x in (.405, .8, 1.2, .0, 1.6): n((x, -.05), (x, 1.65), .014, .06)
    kabartma('d-tac', 1.6, 1.6, B_, px=640, renk='#cfb081', tohum=23, asin=.22, guc=4.4)
if __name__ == '__main__': globals()[YER.replace('-', '_')]()
