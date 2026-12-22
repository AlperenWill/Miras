"""Nur (Melikşah) Burcu'nun ön yüzünü fotoğraftan düzleme açar (dört nokta homografisi) ve renk, normal, yükseklik haritalarını yazar.
Fotoğraf (Dosseman, CC BY-SA 4.0): Diyarbakır_Nur_left_and_Yedi_Kardeş_Burçu_right_in_2024_7220.jpg, 3840 px
Çalıştırma: python -I nur.py <foto> <çıktı klasörü>"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter as G, distance_transform_edt as edt
src, OUT = sys.argv[1:3]; PPM = 200; HMIN, HMAX = -.12, .36
S = lambda x, y: (1950 + x * 2.114, 900 + y * 2.114)
# en alt yazı satırının altı ve çerçevenin üstü hizasında yüzün iki köşesi: metre -> görüntü. Kat yüksekliği taş sıralarından ve cepheden çekilmiş görüntüyle karşılaştırılarak kestirildi
P = [((-3.9, 0), S(28, 1375)), ((3.9, 0), S(625, 1178)), ((-3.75, 4.2), S(42, 888)), ((3.75, 4.2), S(598, 553))]
A, b = [], []
for (x, y), (u, v) in P: A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; b += [u, v]
h = np.append(np.linalg.solve(np.array(A, float), np.array(b, float)), 1).reshape(3, 3)
Y0, Y1, X = -.35, 4.75, 3.9; W, H = round(2 * X * PPM), round((Y1 - Y0) * PPM)
x, y = np.meshgrid((np.arange(W) + .5) / PPM - X, Y1 - (np.arange(H) + .5) / PPM); q = h @ np.stack([x.ravel(), y.ravel(), np.ones(x.size)]); im = np.asarray(Image.open(src).convert('RGB'), float)
a = np.stack([map_coordinates(im[..., c], [q[1] / q[2], q[0] / q[2]], order=1, mode='nearest') for c in range(3)], -1).reshape(H, W, 3)
lum = a.mean(-1); lo = G(lum, 1.2)
def box(*bs):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for q in bs: d.rectangle(q, fill=255)
    return np.asarray(m) > 0
def dome(m, r, top): e = np.minimum(edt(m) / r, 1); return top * np.sqrt(1 - (1 - e) ** 2)
yazi = box((200, 380, 1335, 455), (170, 505, 1402, 580), (75, 628, 1500, 704), (68, 752, 1500, 830), (95, 883, 1455, 951))
fig = box((522, 232, 728, 322), (790, 230, 1000, 322), (22, 350, 172, 452), (1336, 356, 1490, 454), (640, 834, 752, 880), (760, 834, 862, 880), (0, 828, 92, 948), (1458, 826, 1545, 940), (690, 150, 800, 205))
cer = box((440, 100, 1095, 134), (406, 118, 470, 238), (1042, 112, 1098, 244))
t = np.clip((lo - G(lum, 22)) / 32 + .5, 0, 1); z = np.where(yazi, .02 + t * .06, 0); z = np.maximum(z, dome(fig, 16, .13) * (.25 + .75 * np.clip((lo - 45) / 45, 0, 1))); z = np.maximum(z, dome(cer, 9, .12))
hp = lo - G(lum, 14); z = G(z, 1.4) + np.clip(hp / 60, -.6, .6) * .01
low = G(lum, 160); a = a * (112 / np.maximum(low, 30))[..., None] ** .8
kose = (3.9 - .15 / 4.2 * np.clip(y, -.35, 4.75) - abs(x)) * PPM; ust = np.minimum((Y1 - y) * PPM, (y - Y0) * PPM); al = np.clip(kose / 14, 0, 1) * np.clip(ust / 60, 0, 1); al = al * al * (3 - 2 * al)
w, hh = 2048, round(H * 2048 / W); Image.fromarray(np.dstack([a.clip(0, 255), al * 255]).astype(np.uint8), 'RGBA').resize((w, hh), Image.LANCZOS).save(f'{OUT}/nur-cephe.webp', quality=80, method=6)
gy, gx = np.gradient(z * PPM); nz = 1 / np.sqrt(1 + (gx * .9) ** 2 + (gy * .9) ** 2); Image.fromarray(((np.dstack([-gx * .9 * nz, gy * .9 * nz, nz]) * .5 + .5) * 255).astype(np.uint8)).resize((1024, hh // 2), Image.LANCZOS).save(f'{OUT}/nur-cephe-n.webp', quality=82, method=6)
Image.fromarray(((np.clip(z * al, HMIN, HMAX) - HMIN) / (HMAX - HMIN) * 255).round().astype(np.uint8)).resize((round(W / PPM / .04), round(H / PPM / .04)), Image.LANCZOS).save(f'{OUT}/nur-cephe-h.png'); print(W / PPM, H / PPM)
