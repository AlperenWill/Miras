"""Kyzikos — gerçek arazi, uydu zemini ve taş dokuları.
Girdi klasörü: dem/<x>_<y>.png (AWS Terrain Tiles, terrarium z13), dem/genis.jpg ve dem/yakin.jpg (EOX Sentinel-2 cloudless 2016, CC BY 4.0), ph/<ad>.jpg ve ph/<ad>_n.jpg (Poly Haven, CC0)
Çalıştırma: python -I scripts/kyzikos/varlik.py <girdi> <public/kyzikos> <src/app/games/kyzikos/arazi.json>
Oyun ekseni: x doğu, z güney; (0,0) = tapınağın güney kenarının ortası (40.38759 K, 27.87042 D)."""
import base64, json, math, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, sobel
IN, OUT, JS = sys.argv[1:4]; LA, LO = 40.3930, 27.8775; KX, KZ = 111320 * math.cos(math.radians(LA)), 111050; OX, OZ, DATUM = -600, 600, 6.5
rd = lambda f: np.asarray(Image.open(f).convert('RGB'), np.float32) / 255
def save(n, a, w=None, q=82):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')); (im.resize((w, w), Image.LANCZOS) if w else im).save(f'{OUT}/{n}.webp', quality=q, method=6)
# ---- yükseklik: üç iç içe ızgara ----
X0, Y0, n = 4727, 3086, 2 ** 13; big = np.zeros((1792, 1792), np.float32)
for i in range(7):
    for j in range(7): p = np.asarray(Image.open(f'{IN}/dem/{X0 + i}_{Y0 + j}.png').convert('RGB'), float); big[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768
def grid(x0, z0, step, k, s):
    b = gaussian_filter(np.maximum(big, 0), s); x, z = np.meshgrid(x0 + np.arange(k) * step + OX, z0 + np.arange(k) * step + OZ); lon, lat = LO + x / KX, LA - z / KZ
    u = ((lon + 180) / 360 * n - X0) * 256 - .5; v = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - Y0) * 256 - .5
    h = map_coordinates(b, [v, u], order=1, mode='nearest'); h = np.where(h < .35, -2.5, h) - DATUM   # deniz tabanı su yüzeyinin altında
    return {'x0': x0, 'z0': z0, 'd': step, 'k': k, 'h': base64.b64encode(np.round(h * 20).astype('<i2').tobytes()).decode()}
json.dump({'uzak': grid(-6400, -7600, 125, 113, 1.2), 'orta': grid(-650, -1850, 25, 101, 1.5)}, open(JS, 'w'))
for nm, w in (('genis', 1536), ('yakin', 1024)):
    a = rd(f'{IN}/dem/{nm}.jpg'); l = (a @ np.array([.3, .59, .11], np.float32))[..., None]; a = np.clip(l + (a - l) * .95, 0, 1) ** .74; save('uydu-' + nm, a, w)
# ---- dokular ----
lum = lambda a: a @ np.array([.3, .59, .11], np.float32)
def tone(a, mean, sat=1., con=1.): l = lum(a)[..., None]; a = l + (a - l) * sat; m = a.mean((0, 1)); return (np.array(mean, np.float32) * (1 + (a / m - 1) * con))
def nrm(h, k): dx, dy = sobel(h, 1, mode='wrap') / 8, sobel(h, 0, mode='wrap') / 8; q = np.dstack([-dx * k, dy * k, np.ones_like(h)]); return q / np.linalg.norm(q, axis=2, keepdims=True) * .5 + .5
save('moloz', tone(rd(f'{IN}/ph/old_stone_wall.jpg'), (.52, .47, .41), 1.25, 1.15)); save('moloz-n', rd(f'{IN}/ph/old_stone_wall_n.jpg'), q=88)
save('yonu', tone(rd(f'{IN}/ph/rock_wall_08.jpg'), (.56, .52, .45), .8, .9)); save('yonu-n', rd(f'{IN}/ph/rock_wall_08_n.jpg'), q=88)
save('dere', tone(rd(f'{IN}/ph/dry_river_pebbles.jpg'), (.56, .50, .41), .7, .7))
# Marmara (Prokonnesos) mermeri: beyaz zeminde birbirine koşut mavimsi gri damarlar, liken ve yağmur lekeleri
R = np.random.default_rng(4); N = 1024; ns = lambda s: (lambda g: g / g.std())(gaussian_filter(R.standard_normal((N, N)).astype(np.float32), s, mode='wrap')); yy, xx = np.mgrid[0:N, 0:N] / N
ph = (yy * 6 + xx * 1) * 2 * np.pi + ns((26, 70)) * 1.1 + ns((8, 30)) * .25; v = np.clip(np.sin(ph) * .5 + .5, 0, 1) ** 2.2 * (.45 + .3 * ns(60)); v = np.clip(v + .12 * ns((3, 40)), 0, 1)
col = np.array([.80, .785, .76]) * (1 - v[..., None]) + np.array([.53, .55, .575]) * v[..., None]; col *= (1 + .035 * ns(1.0) + .03 * ns(5))[..., None]
stain = np.clip(ns(22) * .5 + ns(4) * .35 - .55, 0, 1)[..., None]; col = col * (1 - stain * .5) + np.array([.42, .40, .36]) * stain * .5; rust = np.clip(ns(34) * .6 + ns(3) * .3 - 1.05, 0, 1)[..., None]; col = col * (1 - rust * .5) + np.array([.70, .50, .30]) * rust * .5
save('mermer', col, q=84); save('mermer-n', nrm(ns(1.6) * .35 + ns(5) * .9 + ns(14) * 1.6, 1.1), q=86)
# silme kuşağı: üstten alta kaymatyon (sarkık yaprak), yumurta-ok dizisi, boncuk-makara; yükseklikten normal ve gölge
W, H = 1024, 512; y, x = np.mgrid[0:H, 0:W].astype(np.float32); y /= H; u = (x / W * 4) % 1 - .5; h = np.zeros((H, W), np.float32)
def el(cx, cy, rx, ry, uu=u): return np.sqrt(np.maximum(0, 1 - ((uu - cx) / rx) ** 2 - ((y - cy) / ry) ** 2))
sm = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
h += .9 * (y < .07) + .35 * (y >= .07)                                                       # düz bant
t = np.clip((y - .10) / .30, 0, 1); a = (y > .10) & (y < .40); fl = np.abs(np.cos((u * (1 + .8 * t)) * np.pi * 7)); h = np.where(a, .30 + .45 * (1 - t) ** .6 * (.35 + .65 * fl) + .25 * sm(1 - np.abs(np.abs(u) - .5 * (1 - t) - .02) / .05), h)
g = (y > .42) & (y < .80); ring = np.sqrt((u / .40) ** 2 + ((y - .50) / .29) ** 2); h = np.where(g, .22 + .5 * np.exp(-((ring - 1) / .10) ** 2) * (y > .42) + .85 * el(0, .565, .24, .185) + .45 * np.exp(-((np.abs(u) - .5) / .035) ** 2) * sm((.80 - y) / .1), h)
ub = (x / W * 12) % 1 - .5; b = (y > .82) & (y < .93); h = np.where(b, .2 + .7 * np.maximum(el(0, .875, .33, .05, ub), .8 * el(.5, .875, .07, .05, ub) + .8 * el(-.5, .875, .07, .05, ub)), h); h = np.where(y >= .94, .6, h)
h = gaussian_filter(h, 1.3, mode='wrap'); ao = np.clip(1 + (h - gaussian_filter(h, 11, mode='wrap')) * 1.35, .32, 1.12); base = np.asarray(Image.fromarray((np.clip(col, 0, 1) * 255).astype('uint8')).crop((0, 0, 1024, 512)), np.float32) / 255
save('silme', base * ao[..., None]); save('silme-n', nrm(h * 9, 5.0), q=88)
print({f: 1 for f in ('ok',)})
