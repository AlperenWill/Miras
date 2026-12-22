"""Burç cephelerini fotoğraftan silindire açar: Commons fotoğrafındaki yatay taş sıraları ve silmeler izlenir, kamera + silindir birlikte çözülür,
yüzey (açı, yükseklik) düzlemine yeniden örneklenir. Kaynaklar (Dosseman, CC BY-SA 4.0):
  Diyarbakır_Yedi_Kardeş_Burçu_in_2024_7226.jpg · Diyarbakır_Evli_Beden_Burcu_in_2024_7238.jpg
Çalıştırma: python -I cephe.py yk|ub <foto 3840 px> <çıktı.png>"""
import sys
import numpy as np
from PIL import Image
from scipy.optimize import least_squares
from scipy.ndimage import map_coordinates
key, src, out = sys.argv[1:4]
# izler 1920 px genişlikteki görüntüde; her satır aynı yükseklikteki noktalar
CURVES = {
 'yk': [[(5, 940), (160, 915), (320, 890), (430, 882), (1272, 858), (1440, 864), (1600, 878), (1760, 897), (1915, 922)],
        [(450, 766), (640, 746), (800, 738), (960, 734), (1120, 734), (1260, 740)],
        [(510, 1178), (680, 1168), (960, 1163), (1175, 1163)],
        [(235, 446), (475, 414), (1247, 375), (1500, 395)],
        [(485, 292), (670, 272), (1055, 250), (1240, 252)],
        [(5, 1098), (160, 1072), (480, 1040), (800, 1028), (1120, 1025), (1440, 1035), (1600, 1048), (1760, 1065), (1915, 1095)]],
 'ub': [[(5, 655), (160, 632), (320, 612), (520, 598), (1400, 598), (1600, 622), (1760, 640), (1915, 655)],
        [(560, 492), (740, 487), (960, 483), (1120, 482), (1340, 488)],
        [(495, 940), (720, 934), (960, 932), (1200, 938), (1450, 950)],
        [(5, 715), (240, 690), (480, 665), (720, 652), (960, 650), (1200, 652), (1440, 668), (1680, 690), (1915, 720)],
        [(5, 880), (160, 858), (320, 842), (500, 830), (1435, 830), (1600, 846), (1760, 866), (1915, 888)],
        [(290, 445), (495, 430), (1500, 435), (1700, 450)]]}[key]
VERT = {'yk': [[(437, 770), (437, 890)], [(1262, 742), (1268, 858)], [(1240, 255), (1247, 372)]], 'ub': [[(535, 498), (528, 600)], [(1392, 498), (1392, 600)], [(495, 830), (492, 940)], [(1435, 830), (1452, 950)]]}[key]
R0 = {'yk': 13.6, 'ub': 12.7}[key]; W = 1920; H = 1280
nC, nV = len(CURVES), len(VERT)
def proj(P, a, y):
    f, D, p, r, a0, b = P[:6]; rr = R0 - b * y
    x, z = rr * np.sin(a), rr * np.cos(a)                       # kamera (D sin a0, 0, D cos a0) noktasında, eksene bakar
    cx, cz = D * np.sin(a0), D * np.cos(a0); dx, dz = x - cx, z - cz
    yaw = P[6]; fx, fz = -np.sin(a0 + yaw), -np.cos(a0 + yaw); rx, rz = -fz, fx
    X, F = dx * rx + dz * rz, dx * fx + dz * fz; Y2, F2 = y * np.cos(p) - F * np.sin(p), F * np.cos(p) + y * np.sin(p)
    u, v = f * X / F2, -f * Y2 / F2
    return W / 2 + u * np.cos(r) - v * np.sin(r), H / 2 + u * np.sin(r) + v * np.cos(r)
def hit(P, uv):
    """görüntü noktasından geçen ışının silindire değdiği (açı, yükseklik)"""
    f, D, p, r, a0, b, yaw = P[:7]; uv = np.asarray(uv, float); du, dv = uv[:, 0] - W / 2, uv[:, 1] - H / 2
    u, v = du * np.cos(r) + dv * np.sin(r), -du * np.sin(r) + dv * np.cos(r)
    F, Y = np.cos(p) + v / f * np.sin(p), np.sin(p) - v / f * np.cos(p); X = u / f
    fx, fz = -np.sin(a0 + yaw), -np.cos(a0 + yaw); rx, rz = -fz, fx; dx, dz = X * rx + F * fx, X * rz + F * fz; cx, cz = D * np.sin(a0), D * np.cos(a0); rr = np.full(len(uv), R0)
    for _ in range(6):
        A, B, C = dx * dx + dz * dz, cx * dx + cz * dz, cx * cx + cz * cz - rr * rr; t = (-B - np.sqrt(np.maximum(B * B - A * C, 1e-6))) / A; y = t * Y; rr = R0 - b * y
    return np.arctan2(cx + t * dx, cz + t * dz), y
def res(P):
    px = P[0] / (P[1] - R0) * np.cos(P[2])                         # metre -> piksel (sapmalar pikselde ölçülür; ölçek kaçmasın)
    o = [(lambda y: (y - y.mean()) * px * np.cos(P[2]))(hit(P, c)[1]) for c in CURVES] + [(lambda a: (a - a.mean()) * R0 * px)(hit(P, l)[0]) for l in VERT]
    return np.concatenate(o + [[(P[5] - BAT) * 300, P[3] * 40, P[6] * 40, P[4] * 10]])
BAT = .03
best = None
for D in (24, 30, 38, 50):
    for p in (.25, .4, .55):
        s = least_squares(res, [2000 * (D - R0) / 14, D, p, 0, 0, BAT, 0], x_scale=[1000, 10, .3, .05, .1, .02, .05], bounds=([600, R0 + 4, .05, -.1, -.4, 0, -.3], [9000, 120, 1.0, .1, .4, .07, .3]), loss='soft_l1', f_scale=5, max_nfev=150)
        if best is None or s.cost < best.cost: best = s
P = best.x; ys = np.array([hit(P, c)[1].mean() for c in CURVES]); r = res(P)[:-4]
print('ort. sapma px', round(float(np.abs(r).mean()), 1), 'en çok', round(float(np.abs(r).max()), 1), 'f D pitch roll a0 b yaw', np.round(P, 3).tolist())
im = np.asarray(Image.open(src).convert('RGB'), float); k = im.shape[1] / W
ppm = 200
# görüntünün kapladığı alanı bul
aa, yy = np.meshgrid(np.linspace(-.8, .8, 800), np.linspace(ys.min() - 4, ys.max() + 4, 700)); u, v = proj(P, aa, yy); ok = (u > 2) & (u < W - 2) & (v > 2) & (v < H - 2)
full_y = yy[:, 0][ok[:, 340:460].all(1)]; y0, y1 = full_y.min(), full_y.max(); mid = ok[(yy[:, 0] > ys.min()) & (yy[:, 0] < ys.max())]; full_a = aa[0][mid.all(0)]; a0, a1 = full_a.min(), full_a.max()
print('kapsam açı', a0, a1, 'yay m', (a1 - a0) * R0, 'yükseklik', y0, y1)
w, h = int((a1 - a0) * R0 * ppm), int((y1 - y0) * ppm); A, Y = np.meshgrid(np.linspace(a0, a1, w), np.linspace(y1, y0, h)); u, v = proj(P, A, Y)
o = np.stack([map_coordinates(im[..., c], [v * k, u * k], order=1, cval=0) for c in range(3)], -1); Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(out); print(o.shape, 'ys', np.round(ys, 2).tolist())
