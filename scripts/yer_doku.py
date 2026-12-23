#!/usr/bin/env python3
"""Ortak dokular (public/yer/doku): bütün yer oyunları aynı dosyaları kullanır. Hepsi hesapla üretilir, fotoğraf içermez.
Çalıştırma: python scripts/yer_doku.py CIKTI [ad,ad,…]"""
import os, sys
sys.argv = [sys.argv[0], '.', sys.argv[1]] + sys.argv[2:]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
import sumela_doku as sd
from sumela_doku import OUT, bloklar, fbm, gaussian_filter, hexa, isik, kaydet, moloz, sm
S = 1024
G = lambda: np.mgrid[0:S, 0:S] / S

def is_kumtasi(): bloklar('kumtasi', [.36, .32, .4, .34, .38, .3], (.16, .36), ['#d6c39c', '#cfba91', '#decda9', '#c9b388', '#d9c7a2', '#c4ac83', '#d3bf97'], '#a08b66', tohum=21, pay=.0020, kir=.05, yuvar=.004, guc=1.7)
def is_kirectasi(): bloklar('kirectasi', [.34, .3, .38, .32, .36, .3], (.15, .34), ['#d6d0c1', '#cbc4b3', '#e0dacb', '#c2baa8', '#d2cab8', '#bdb5a4'], '#948c7c', tohum=23, pay=.0024, kir=.05, guc=1.9)
def is_andezit(): bloklar('andezit', [.36, .3, .34, .38, .3, .34], (.14, .34), ['#8d8480', '#9a8f89', '#80797a', '#a3968c', '#776f6e', '#958277'], '#5f5955', tohum=25, pay=.0026, kir=.11, guc=2)
def is_bazalt(): bloklar('bazalt', [.36, .3, .4, .34, .3, .36], (.13, .32), ['#4b4a4c', '#555355', '#424144', '#5e5a58', '#4f4c4b'], '#2f2d2d', tohum=27, pay=.0028, guc=2.2)
def is_traverten(): bloklar('traverten', [.5, .5, .5, .5], (.24, .36), ['#dcc598', '#d5bb8b', '#e2cea6', '#cfb383', '#d9c193'], '#a38c62', tohum=29, pay=.0016, kir=.07, yuvar=.0025, guc=1.2, puruz=.07)
def is_tugla(): bloklar('tugla', [1] * 14, (.115, .135), ['#a35a41', '#99513b', '#b0664b', '#8c4735', '#a85f49', '#944f3d'], '#c4b69c', tohum=31, pay=.0045, kir=.1, yuvar=.004, guc=2)
def is_kerpic(): bloklar('kerpic', [1] * 8, (.2, .24), ['#b39369', '#a9885f', '#bc9d74', '#a07f57', '#ae8f67'], '#94764f', tohum=33, pay=.005, kir=.05, yuvar=.012, guc=1.6, puruz=.14)
def is_arnavut(): moloz('arnavut', 420, ['#7d7a75', '#8a857d', '#6f6c69', '#94897c', '#837f7a', '#76706a'], '#57514a', ax=1.15, tohum=35, aralik=.007)
def is_cakil(): moloz('cakil', 2200, ['#a59b8b', '#8f867a', '#b7ad9c', '#7f7970', '#9c8f7c', '#c2b9a9'], '#6a6052', ax=1.2, tohum=37, aralik=.003)
def is_mermer():
    n = fbm(S, S, 101, 2, 7, .62); d = np.abs(fbm(S, S, 102, 3, 6, .55) + .5 * n); kaydet('mermer', hexa('#e6e3dc') * (1 + .035 * n)[..., None] - (.17 * np.exp(-(d / .09) ** 2) * sm(-.4, .8, fbm(S, S, 103, 3, 3)))[..., None] * np.array([1, .97, .9]))
def is_doseme2(): bloklar('mermer-doseme', [.5, .5, .5, .5], (.24, .27), ['#ddd9cf', '#d3cec3', '#e5e2da', '#cac4b8'], '#a8a196', tohum=39, pay=.0014, kir=.05, yuvar=.002, guc=1, puruz=.05)
def is_tuf():
    y, x = G(); n = fbm(S, S, 111, 3, 7, .62); k = fbm(S, S, 112, 2, 7, .7, (5, 1)); c = hexa('#d3bf9d') * (1 + .07 * n + .055 * k)[..., None]; c = c * (1 - .16 * sm(.7, 1.7, fbm(S, S, 113, 40, 3)) * 1)[..., None]; z = .3 * n + .12 * fbm(S, S, 114, 30, 4, .7); kaydet('tuf', c * isik(gaussian_filter(z, 1.2, mode='wrap'), 2.2)[..., None])
def is_tufoda():   # kayaya oyulmuş oda: yumuşak tüf, seyrek ve sığ keski izleri
    r = np.random.default_rng(5); z = np.zeros((S, S)); R = 120; v, u = np.mgrid[-R:R + 1, -R:R + 1].astype(float)
    for cy, cx in r.integers(0, S, (420, 2)):
        a = r.normal(.8, .3); l, w = r.uniform(18, 46), r.uniform(3, 6); p, q = u * np.cos(a) + v * np.sin(a), -u * np.sin(a) + v * np.cos(a) + .0012 * (u * u + v * v) * r.choice((-1, 1)); k = np.exp(-(q / w) ** 2) * np.clip(1 - (p / l) ** 2, 0, 1) * r.uniform(.3, 1)
        iy, ix = np.ix_((cy + np.arange(-R, R + 1)) % S, (cx + np.arange(-R, R + 1)) % S); z[iy, ix] = np.minimum(z[iy, ix], -k)
    c = hexa('#cbbda5') * (1 + .06 * fbm(S, S, 121, 3, 6) + .035 * fbm(S, S, 125, 30, 4) + .05 * z)[..., None]; h = .13 * z + .24 * fbm(S, S, 122, 4, 5, .55) + .07 * fbm(S, S, 124, 40, 4, .6); kaydet('tuf-oda', c * isik(gaussian_filter(h, 1.2, mode='wrap'), 2.2)[..., None])
def is_tas():      # derzsiz kireçtaşı: heykel, kabartma, tek parça taş
    y, x = G(); r = np.random.default_rng(61); c = hexa('#c3bba9') * (1 + .07 * fbm(S, S, 301, 3, 6) + .05 * fbm(S, S, 302, 26, 4))[..., None]; lk = sm(.35, 1.1, fbm(S, S, 303, 7, 5))[..., None]; c = c * (1 - lk * .5) + hexa('#a39c88') * lk * .5; g = np.zeros((S, S)); iy, ix = r.integers(0, S, 900), r.integers(0, S, 900); g[iy, ix] = r.uniform(.3, 1, 900); g = gaussian_filter(g, 1.8, mode='wrap') * 22; z = .22 * fbm(S, S, 304, 9, 6, .6) + .06 * fbm(S, S, 305, 60, 3) - .22 * np.clip(g, 0, 1); kaydet('tas', c * isik(z, 2.6)[..., None])
def is_seramik():  # pişmiş toprak: çark izleri, is lekesi
    y, x = G(); c = hexa('#b0714b') * (1 + .08 * fbm(S, S, 311, 4, 5) + .03 * fbm(S, S, 312, 40, 3))[..., None]; lk = sm(.5, 1.3, fbm(S, S, 313, 3, 5))[..., None]; c = c * (1 - lk * .4) + hexa('#7d4a34') * lk * .4; z = .05 * np.sin(2 * np.pi * (y * 26 + .25 * fbm(S, S, 314, 3, 3))) + .05 * fbm(S, S, 315, 50, 4); kaydet('seramik', c * isik(z, 2.0)[..., None])
def is_parke():
    x = np.mgrid[0:S, 0:S][1] / S; k = np.floor(x * 7).astype(int); u = x * 7 - k; r = np.random.default_rng(14); kay = r.integers(0, S, 7); L = fbm(S, S, 140, 3, 7, .72, (1, 14)); L = np.stack([np.roll(L[:, i], kay[k[0, i]]) for i in range(S)], 1); c = np.array([hexa(h) for h in ['#a57f54', '#9a754b', '#ae8a5f', '#957047', '#a88459', '#9d784f', '#b08d62']])[k] * (1 + .12 * L)[..., None]; e = np.minimum(u, 1 - u); kaydet('parke', c * (1 - .55 * np.exp(-(e / .02) ** 2))[..., None])
def is_eskiahsap():
    x = np.mgrid[0:S, 0:S][1] / S; k = np.floor(x * 6).astype(int); u = x * 6 - k; r = np.random.default_rng(15); kay = r.integers(0, S, 6); L = fbm(S, S, 150, 3, 7, .8, (1, 16)); L = np.stack([np.roll(L[:, i], kay[k[0, i]]) for i in range(S)], 1); c = np.array([hexa(h) for h in ['#5b4534', '#66503c', '#4f3c2e', '#6e5845', '#574232', '#624b38']])[k] * (1 + .22 * L)[..., None]; e = np.minimum(u, 1 - u); kaydet('eski-ahsap', c * (1 - .7 * np.exp(-(e / .03) ** 2))[..., None])
def is_cim():   # kısa, her yöne dağılmış ot sapları; büyük ölçekte neredeyse düz
    from PIL import ImageDraw
    r = np.random.default_rng(16); K = 2; im = Image.new('RGB', (S * K, S * K), (70, 74, 62)); d = ImageDraw.Draw(im)
    for i in range(52000):
        x, y = r.random(2) * S * K; a = r.uniform(-np.pi, np.pi); l = r.uniform(5, 17) * K / 2; v = r.normal(92, 9) * (.72 + .36 * i / 52000); c = tuple(int(v * q) for q in ((1.0, 1.04, .84) if r.random() < .8 else (1.12, 1.02, .8)))
        for ox in (0, S * K, -S * K):
            for oy in (0, S * K, -S * K):
                if -60 < x + ox < S * K + 60 and -60 < y + oy < S * K + 60: d.line([(x + ox, y + oy), (x + ox + l * np.cos(a), y + oy + l * np.sin(a))], fill=c, width=K + (i % 3 == 0))
    a = np.asarray(im.resize((S, S), Image.LANCZOS), np.float32) / 255; a = 1.09 * (a.mean((0, 1)) + 1.1 * (gaussian_filter(a, (.9, .9, 0), mode='wrap') - a.mean((0, 1)))); kaydet('cim', a * (1 + .05 * fbm(S, S, 161, 8, 4))[..., None])
def is_kum(): y, x = G(); kaydet('kum', hexa('#cdb78f') * (1 + .05 * fbm(S, S, 170, 4, 5) + .05 * fbm(S, S, 171, 120, 2) + .03 * np.sin(2 * np.pi * (y * 26 + .5 * fbm(S, S, 172, 4, 3))))[..., None])
def is_tuz():
    n = fbm(S, S, 180, 3, 7, .6, (3, 1)); d = np.exp(-((fbm(S, S, 181, 2, 6, .55, (4, 1))) / .22) ** 2); c = hexa('#d9d3c8') * (1 + .06 * n)[..., None]; c = c * (1 - .30 * d[..., None] * np.array([.6, .75, 1])); z = .25 * fbm(S, S, 182, 14, 6, .7); w = (np.mgrid[0:S, 0:S][1] / S * 40 + .8 * fbm(S, S, 183, 4, 3)); z += .10 * np.abs(np.sin(np.pi * w)) ** .6; kaydet('tuz', c * isik(gaussian_filter(z, 1, mode='wrap'), 2.2)[..., None])
def is_kursun(): x = np.mgrid[0:S, 0:S][1] / S; u = x * 8 % 1; e = np.minimum(u, 1 - u); kaydet('kursun', hexa('#8d949a') * (1 + .07 * fbm(S, S, 190, 5, 6, .7))[..., None] * (1 + .25 * np.exp(-((e - .03) / .02) ** 2) - .4 * np.exp(-(e / .015) ** 2))[..., None])
def is_sac():     # perçinli gemi sacı (beyaza yakın; rengi malzeme verir)
    y, x = G(); u, v = x * 4 % 1, y * 3 % 1; e = np.minimum(np.minimum(u, 1 - u) / 4, np.minimum(v, 1 - v) / 3); per = np.exp(-(((x * 64 % 1) - .5) ** 2 + ((v / 3 * 64 - .9)) ** 2) / .06); kaydet('sac', np.array([.86, .86, .85]) * (1 + .03 * fbm(S, S, 200, 3, 6) - .18 * np.exp(-(e / .002) ** 2) + .1 * per - .06 * sm(1, 2, fbm(S, S, 201, 3, 5, .6, (1, 5))))[..., None])

# ---- desenli dokular: PIL ile çizilir, yıpratılır
def yipr(ad, im, t, q=86, leke=.08, eski=.12):
    a = np.asarray(im.convert('RGB').resize((S, S), Image.LANCZOS), np.float32) / 255; g = a.mean(-1, keepdims=True); a = g + (a - g) * (1 - eski); kaydet(ad, a * (1 + leke * fbm(S, S, t, 4, 6, .6) + .04 * fbm(S, S, t + 1, 90, 2))[..., None], q)
def yildiz(d, c, R, n, **k): d.polygon([(c[0] + (R if i % 2 == 0 else R * .62) * np.cos(np.pi * i / n + np.pi / 2), c[1] + (R if i % 2 == 0 else R * .62) * np.sin(np.pi * i / n + np.pi / 2)) for i in range(2 * n)], **k)
def is_cini():        # firuze altıgen çini
    N = 2048; im = Image.new('RGB', (N, N), '#d8d2c0'); d = ImageDraw.Draw(im); r = np.random.default_rng(3); w = N / 8; h = N / 10
    for j in range(-1, 12):
        for i in range(-1, 9):
            cx = (i + (j % 2) * .5) * w; cy = j * h; rn = np.random.default_rng((i % 8) * 31 + (j % 10)); k = rn.uniform(.86, 1.1); c = tuple(int(q * k) for q in (28, 138, 146)); d.polygon([(cx + w * .485 * np.cos(np.pi / 6 + np.pi / 3 * q) * 1.13, cy + h * .655 * np.sin(np.pi / 6 + np.pi / 3 * q)) for q in range(6)], fill=c)
    yipr('cini', im, 300, leke=.05, eski=.03)
def is_cinimozaik():  # lacivert zemin üstünde firuze yıldız geçmeleri (Selçuklu mozaik çinisi, genelleştirilmiş)
    N = 2048; im = Image.new('RGB', (N, N), '#16233f'); d = ImageDraw.Draw(im); m = N // 4
    for j in range(5):
        for i in range(5):
            c = (i * m, j * m); e = (i * m + m // 2, j * m + m // 2)
            for q in range(12): a = np.pi * q / 6; d.line([(c[0] + m * .2 * np.cos(a), c[1] + m * .2 * np.sin(a)), (c[0] + m * .72 * np.cos(a + .26), c[1] + m * .72 * np.sin(a + .26))], fill='#1f97a0', width=17); d.line([(c[0] + m * .2 * np.cos(a), c[1] + m * .2 * np.sin(a)), (c[0] + m * .72 * np.cos(a - .26), c[1] + m * .72 * np.sin(a - .26))], fill='#1f97a0', width=17)
            yildiz(d, c, m * .23, 12, fill='#e4dcc8'); yildiz(d, c, m * .19, 12, fill='#1b8d98'); yildiz(d, c, m * .08, 6, fill='#14213a'); yildiz(d, e, m * .13, 8, fill='#e4dcc8'); yildiz(d, e, m * .10, 8, fill='#101a30')
    yipr('cini-mozaik', im, 310, leke=.05, eski=.05)
def is_hali():
    N = 1024; im = Image.new('RGB', (N, N), '#7c1f22'); d = ImageDraw.Draw(im); m = N // 4
    for j in range(5):
        for i in range(5):
            for c, R, col in (((i * m, j * m), m * .44, '#23304e'), ((i * m, j * m), m * .36, '#a8322c'), ((i * m, j * m), m * .24, '#d9b777'), ((i * m, j * m), m * .15, '#2b3d5e')): d.polygon([(c[0] + R * np.cos(np.pi / 4 * q + np.pi / 8), c[1] + R * np.sin(np.pi / 4 * q + np.pi / 8)) for q in range(8)], fill=col); 
            yildiz(d, (i * m + m // 2, j * m + m // 2), m * .17, 8, fill='#d2a864'); yildiz(d, (i * m + m // 2, j * m + m // 2), m * .11, 8, fill='#64201f')
    yipr('hali', im, 320, leke=.07, eski=.1)
def is_kilim():
    N = 1024; im = Image.new('RGB', (N, N), '#8f2f2a'); d = ImageDraw.Draw(im); C = ['#c9a05a', '#27405a', '#e0d3b8', '#6d2422', '#3f5a48']
    for j in range(4):
        y0 = j * N // 4; d.rectangle([0, y0, N, y0 + 22], fill=C[j % 5]); d.rectangle([0, y0 + 30, N, y0 + 38], fill='#e0d3b8')
        for i in range(8):
            for k, col in enumerate((C[(i + j) % 5], C[(i + j + 2) % 5], C[(i + j + 3) % 5])): R = 58 - k * 19; cx = i * N // 8 + N // 16; cy = y0 + 146; d.polygon([(cx, cy - R * 1.5), (cx + R, cy), (cx, cy + R * 1.5), (cx - R, cy)], fill=col)
    yipr('kilim', im, 330, leke=.07, eski=.12)
def is_kalemisi():    # boyalı ahşap tavan/kiriş bezemesi
    N = 1024; im = Image.new('RGB', (N, N), '#7a2a22'); d = ImageDraw.Draw(im)
    for j in range(4):
        y = j * N // 4; d.rectangle([0, y, N, y + 26], fill='#1f3a4e'); d.rectangle([0, y + 26, N, y + 34], fill='#d8b25e')
        for i in range(8):
            cx, cy = i * N // 8 + (N // 16 if j % 2 else 0), y + 145
            for q in range(8): a = np.pi * q / 4; d.ellipse([cx + 36 * np.cos(a) - 17, cy + 36 * np.sin(a) - 17, cx + 36 * np.cos(a) + 17, cy + 36 * np.sin(a) + 17], fill=['#d8b25e', '#e8dcc2'][q % 2])
            d.ellipse([cx - 20, cy - 20, cx + 20, cy + 20], fill='#2f5a50'); d.arc([cx - 8, cy - 100, cx + N // 8 + 8, cy + 90], 200, 340, fill='#3f7a5c', width=9)
            d.ellipse([i * 64 * 2 + 20, y + 5, i * 128 + 36, y + 21], fill='#d8b25e')
    yipr('kalem-isi', im, 340, leke=.1, eski=.16)
def is_kufi():        # düğümlü geometrik yazı kuşağı (okunur bir metin değildir)
    N = 1024; im = Image.new('RGB', (N, N), '#152442'); d = ImageDraw.Draw(im); r = np.random.default_rng(8)
    for j in range(2):
        y = j * N // 2; d.rectangle([0, y, N, y + 14], fill='#1f97a0'); d.rectangle([0, y + N // 2 - 14, N, y + N // 2], fill='#1f97a0'); d.rectangle([0, y + 400, N, y + 424], fill='#e8e2d0')
        for i in range(16):
            x = i * 64 + 20; h = [330, 210, 330, 130, 270, 330, 170, 300][(i * 3 + j) % 8]; d.rectangle([x, y + 424 - h, x + 22, y + 424], fill='#e8e2d0'); 
            if i % 3 == 0: d.rectangle([x, y + 424 - h, x + 64, y + 446 - h], fill='#e8e2d0'); d.rectangle([x + 52, y + 424 - h, x + 74, y + 500 - h], fill='#e8e2d0')
            if i % 4 == 1: d.ellipse([x - 24, y + 160, x + 46, y + 230], outline='#e8e2d0', width=18)
        for i in range(32): d.ellipse([i * 32 + 6, y + 446, i * 32 + 24, y + 464], fill='#1f97a0')
    yipr('kufi', im, 350, leke=.05, eski=.05)
def is_almasik():      # almaşık duvar: bir sıra taş, üç sıra tuğla (kirectasi ve tugla dokularından)
    a = Image.open(f'{OUT}/kirectasi.webp').convert('RGB'); b = Image.open(f'{OUT}/tugla.webp').convert('RGB'); im = Image.new('RGB', (1024, 1024)); y = 0; H = [177, 164, 197, 167, 184, 156]; s = 0; ty = 146
    for k in range(4):
        h = H[k]; h = min(h, 256 - 73 + 0) if 0 else 164; im.paste(a.crop((0, s, 1024, s + h)), (0, y)); s += H[k]; t = b.crop((0, k * ty, 1024, k * ty + ty)).resize((512, 92), Image.LANCZOS); im.paste(t, (0, y + 164)); im.paste(t, (512, y + 164)); y += 256
    im.save(f'{OUT}/almasik.webp', quality=86)
if __name__ == '__main__':
    from multiprocessing import Process
    ist = sys.argv[3].split(',') if len(sys.argv) > 3 else None; ps = [Process(target=v) for k, v in list(globals().items()) if k.startswith('is_') and (not ist or k[3:] in ist)]
    for i in range(0, len(ps), 4): [q.start() for q in ps[i:i + 4]]; [q.join() for q in ps[i:i + 4]]
