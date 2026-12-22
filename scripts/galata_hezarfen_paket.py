#!/usr/bin/env python3
"""Hezârfen görüntüsünü fonla birleştirir: python3 scripts/galata_hezarfen_paket.py FIGUR.png FON_KULELI.png FON_KULESIZ.png CIKTI.webp   (numpy, scipy, Pillow)
Fon: oyunun kendi kulesi ve şehri (gökyüzü yerine düz macenta çizilmiş iki kare; farkları kuleyi verir). Gökyüzü ve pus burada üretilir."""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, gaussian_filter, zoom
fig, f0, f1, out = sys.argv[1:5]; W, H = 1792, 1040; rng = np.random.default_rng(1632)
al = lambda f: np.asarray(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS), np.float32) / 255
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); srgb = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055)
A, C = al(f0), al(f1); y, x = np.mgrid[0:H, 0:W].astype(np.float32); u, v = x / W, y / H
macenta = lambda a: np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1] - .25) / .5, 0, 1)
gok_a, gok_c = macenta(A), macenta(C); kule = gaussian_filter(((np.abs(A - C).sum(-1) > .06)).astype(np.float32), .7); kule[:, :int(W * .56)] = 0
# gökyüzü: altın ufuk → yumuşak mavi, güneş kulenin sağında; bulutlar kesirli gürültü
ufuk = .43; t = np.clip((ufuk - v) / ufuk, 0, 1)[..., None]; g0, g1, g2 = np.array([1.0, .66, .36]), np.array([.86, .66, .56]), np.array([.26, .42, .62])
gok = np.where(t < .34, g0 + (g1 - g0) * (t / .34), g1 + (g2 - g1) * ((t - .34) / .66) ** .8); gx, gy = .93, .385; d = np.hypot((u - gx) * W / H, v - gy); gok = gok + (np.exp(-(d / .045) ** 2) * 1.6 + np.exp(-d / .20) * .55)[..., None] * np.array([1, .80, .50])
gurultu = np.zeros((H, W), np.float32)
for k in range(7): n = rng.standard_normal((4 * 2 ** k + 3, 3 * 2 ** k + 3)).astype(np.float32); z = zoom(n, (H / (n.shape[0] - 2), W / (n.shape[1] - 2)), order=3 if k < 5 else 1)[:H, :W]; gurultu += z * .56 ** k
yk = 1.0 / np.maximum(ufuk - v + .10, .05); b = np.clip((gurultu + .35 * np.sin(u * 9 + v * 30) - .25) / 1.9, 0, 1) ** 1.2 * np.clip((ufuk - v) / .10, 0, 1); isik = np.clip(gurultu - np.roll(np.roll(gurultu, -14, 1), -9, 0), -1, 1)[..., None]
bulut = np.array([.98, .80, .66]) + isik * np.array([.22, .20, .16]) - (1 - np.exp(-d / .5))[..., None] * np.array([.18, .14, .02]); gok = gok * (1 - b[..., None] * .72) + bulut * b[..., None] * .72
# şehir: uzaklığa göre pus (satırdan yaklaşık derinlik), ılık ışık
sehir = lin(C); sehir = np.where(gok_c[..., None] > .02, np.minimum(sehir, sehir[..., 1:2] * 1.3), sehir); L = sehir @ np.array([.3, .59, .11], np.float32); sehir = L[..., None] * .30 + sehir * .70
uz = .06 / np.maximum(v - ufuk + .055, .012); pus = 1 - np.exp(-uz * .95); pus = np.clip(pus, .10, .86)[..., None]; pr = np.array([.80, .50, .31]) * (1 - .30 * np.clip(np.abs(u - gx), 0, 1))[..., None]; sehir = sehir * np.array([1.12, .90, .70]) * .95 * (1 - pus) + pr * pus
su = ((C[..., 2] - C[..., 0]) > .06) & (v > ufuk - .02) & (v < .66); su = gaussian_filter(su.astype(np.float32), 1.2)[..., None]; par = (np.exp(-((u - gx) / .33) ** 2) * (.55 + .45 * (rng.standard_normal((H, W)) * .5 + np.sin(v * 900) * .5)))[..., None]; sehir = sehir * (1 - su * .55) + su * .55 * (np.array([.62, .50, .44]) + par * np.array([.55, .38, .20]))
ya = np.clip((v - .52) / .40, 0, 1)[..., None]; bl = lambda s: np.stack([gaussian_filter(sehir[..., c], s) for c in range(3)], -1); b1, b2 = bl(1.4), bl(3.6)      # yakın çatılar odak dışında
sehir = np.where(ya < .5, sehir * (1 - 2 * ya) + b1 * 2 * ya, b1 * (2 - 2 * ya) + b2 * (2 * ya - 1)) * (1 - .30 * ya)
im = lin(np.clip(srgb(gok), 0, 1.6)) * gok_c[..., None] + sehir * (1 - gok_c[..., None])
# kule: arkadan gelen güneş; sağ kenarı parlar
kl = lin(np.minimum(A, A[..., 1:2] * 1.35)); kx = np.clip((u - .625) / (.89 - .625), 0, 1)[..., None]; kl = kl * (np.array([.78, .74, .80]) + kx ** 2.2 * np.array([1.9, 1.15, .55])) * 1.25; kl = kl * .88 + pr * .12; im = im * (1 - kule[..., None]) + kl * kule[..., None]
# figür
F = np.asarray(Image.open(fig).convert('RGBA').resize((W, H), Image.LANCZOS), np.float32) / 255; a = F[..., 3:]; im = im * (1 - a) + lin(F[..., :3]) * a * 1.0
# ışıma, renk eğrisi, kenar kararması, gren
par = np.clip(im - .75, 0, 2); im = im + sum(np.stack([gaussian_filter(par[..., c], s) for c in range(3)], -1) for s in (8, 28, 70)) * .22
im = im * 1.02; im = np.where(im > .7, .7 + .3 * (1 - np.exp(-(im - .7) / .3)), im); s = srgb(np.clip(im, 0, 1)); s = s + (s - .5) * .10 * (1 - np.abs(2 * s - 1)); s *= (1 - .22 * np.clip(np.hypot(u - .5, (v - .5) * .8) * 1.5 - .35, 0, 1) ** 1.5)[..., None]; s += rng.normal(0, .008, (H, W, 1))
Image.fromarray((np.clip(s, 0, 1) * 255 + .5).astype(np.uint8)).resize((1536, 891), Image.LANCZOS).save(out, quality=86, method=6)
