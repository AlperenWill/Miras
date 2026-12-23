"""Hasankeyf — gerçek arazi ve uydu zemini.
Girdi: <girdi>/<z>_<x>_<y>.png (AWS Terrain Tiles, terrarium z12 ve z14), genis.jpg, yakin.jpg (EOX Sentinel-2 cloudless, CC BY 4.0)
Çalıştırma: python -I scripts/hasankeyf/varlik.py <girdi> <public/hasankeyf> <src/app/games/hasankeyf/arazi.json>
Oyun ekseni: x doğu, z güney; (0,0) = 37.7135 K, 41.4095 D (Eski Köprü yakını); y = 0 Dicle'nin baraj öncesi yüzeyi (veride yaklaşık 465 m)."""
import base64, json, math, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
IN, OUT, JS = sys.argv[1:4]; LA, LO = 37.7135, 41.4095; KX, KZ = 111320 * math.cos(math.radians(LA)), 111000; DATUM = 465
def save(n, a, w=None, q=82): im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')); (im.resize((w, w), Image.LANCZOS) if w else im).save(f'{OUT}/{n}.webp', quality=q, method=6)
def grid(z, X0, Y0, K, lo, step, k, s):
    n = 2 ** z; big = np.zeros((K * 256, K * 256), np.float32)
    for i in range(K):
        for j in range(K): p = np.asarray(Image.open(f'{IN}/{z}_{X0 + i}_{Y0 + j}.png').convert('RGB'), float); big[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768
    x, y = np.meshgrid(lo + np.arange(k) * step, lo + np.arange(k) * step); lon, lat = LO + x / KX, LA - y / KZ
    u = ((lon + 180) / 360 * n - X0) * 256 - .5; v = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - Y0) * 256 - .5
    h = map_coordinates(gaussian_filter(big, s), [v, u], order=1, mode='nearest') - DATUM; print(z, h.min(), h.max()); return {'x0': lo, 'z0': lo, 'd': step, 'k': k, 'h': base64.b64encode(np.round(h * 10).astype('<i2').tobytes()).decode()}
json.dump({'uzak': grid(12, 2516, 1581, 7, -20000, 320, 126, 1.6), 'orta': grid(14, 10074, 6334, 5, -1800, 20, 181, 1.0)}, open(JS, 'w'))
L = np.array([.3, .59, .11], np.float32)
for nm, w in (('genis', 1536), ('yakin', 1024)): a = np.asarray(Image.open(f'{IN}/{nm}.jpg').convert('RGB'), np.float32) / 255; l = (a @ L)[..., None]; save('uydu-' + nm, np.clip(l + (a - l) * .85, 0, 1) ** .86, w)
