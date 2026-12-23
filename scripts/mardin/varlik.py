"""Mardin / Zinciriye — gerçek arazi, uydu zemini ve taş dokuları.
Girdi: <girdi>/<z>_<x>_<y>.png (AWS Terrain Tiles, terrarium z12 ve z14), genis.jpg, yakin.jpg (EOX Sentinel-2 cloudless, CC BY 4.0)
Çalıştırma: python -I scripts/mardin/varlik.py <girdi> <public/mardin> <src/app/games/mardin/arazi.json>
Oyun ekseni: x doğu, z güney; (0,0) = medrese avlusunun ortası (yaklaşık konum: 37.3139 K, 40.7390 D, doğrulanmadı); y = 0 avlu zemini (veride 1111 m)."""
import base64, json, math, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
IN, OUT, JS = sys.argv[1:4]; LA, LO = 37.3139, 40.7390; KX, KZ = 111320 * math.cos(math.radians(LA)), 111000; DATUM = 1111
def save(n, a, w=None, q=82): im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')); (im.resize((w, w), Image.LANCZOS) if w else im).save(f'{OUT}/{n}.webp', quality=q, method=6)
def grid(z, X0, Y0, K, lo, step, k, s):
    n = 2 ** z; big = np.zeros((K * 256, K * 256), np.float32)
    for i in range(K):
        for j in range(K): p = np.asarray(Image.open(f'{IN}/{z}_{X0 + i}_{Y0 + j}.png').convert('RGB'), float); big[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768
    x, y = np.meshgrid(lo + np.arange(k) * step, lo + np.arange(k) * step); lon, lat = LO + x / KX, LA - y / KZ
    u = ((lon + 180) / 360 * n - X0) * 256 - .5; v = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - Y0) * 256 - .5
    h = map_coordinates(gaussian_filter(big, s), [v, u], order=1, mode='nearest') - DATUM; print(z, h.min(), h.max()); return {'x0': lo, 'z0': lo, 'd': step, 'k': k, 'h': base64.b64encode(np.round(h * 10).astype('<i2').tobytes()).decode()}
json.dump({'uzak': grid(12, 2508, 1587, 7, -20000, 320, 126, 1.6), 'orta': grid(14, 10044, 6357, 5, -1800, 30, 121, 1.0)}, open(JS, 'w'))
L = np.array([.3, .59, .11], np.float32)
for nm, w in (('genis', 1536), ('yakin', 1024)): a = np.asarray(Image.open(f'{IN}/{nm}.jpg').convert('RGB'), np.float32) / 255; l = (a @ L)[..., None]; save('uydu-' + nm, np.clip(l + (a - l) * .85, 0, 1) ** .86, w)
R = np.random.default_rng(7); N = 1024
ns = lambda s: (lambda g: g / g.std())(gaussian_filter(R.standard_normal((N, N)).astype(np.float32), s, mode='wrap'))
def bloks(rows, lo, hi, joint, seed, wob):   # sıra sıra kesme taş: hücre numarası ve derze uzaklık (px)
    r = np.random.default_rng(seed); hs = r.uniform(.85, 1.15, rows); ys = np.concatenate([[0], np.cumsum(hs) / hs.sum()]) * N; y, x = np.mgrid[0:N, 0:N].astype(np.float32); y = (y + ns(14) * wob) % N; x = (x + ns(14) * wob) % N; id_ = np.zeros((N, N), int); d = np.full((N, N), 99., np.float32); c = 0
    for j in range(rows):
        m = (y >= ys[j]) & (y < ys[j + 1]); d[m] = np.minimum(y[m] - ys[j], ys[j + 1] - y[m]); w = []; 
        while sum(w) < 1: w.append(r.uniform(lo, hi))
        w = np.array(w) / sum(w); xs = np.concatenate([[0], np.cumsum(w)]) * N; X = (x + r.random() * N) % N; k = np.clip(np.searchsorted(xs, X, 'right') - 1, 0, len(w) - 1); e = np.minimum(X - xs[k], xs[k + 1] - X); d = np.where(m, np.minimum(d, e), d); id_ = np.where(m, c + k, id_); c += len(w)
    return id_, np.clip(d / joint, 0, 1), r, c
# kesme taş (3,2 m kare, 11 sıra): açık krem, ince derz, taş taş ton farkı, dikey akıntı
i, j, r, c = bloks(11, .11, .25, 3.2, 3, .7); t = r.normal(0, 1, c)[i]; w = r.normal(0, 1, c)[i]
a = np.array([.80, .70, .545]) * (1 + .055 * t + .022 * ns(1.0) + .03 * ns(5) + .035 * ns((60, 9)) + .02 * ns(50))[..., None] + np.array([.012, 0, -.02]) * w[..., None]; p = np.clip(ns(2.2) * .6 + ns(9) * .5 - 1.35, 0, 1)[..., None]; a = a * (1 - .35 * p); save('kesme', a * (.66 + .34 * j)[..., None], q=84)
# döşeme (3 m kare): gri-bej dikdörtgen levhalar, geniş derz
i, j, r, c = bloks(6, .13, .3, 4.5, 9, 1.6); t = r.normal(0, 1, c)[i]
a = np.array([.60, .56, .49]) * (1 + .07 * t + .035 * ns(1.0) + .05 * ns(7) + .05 * ns(40))[..., None]; save('dos', a * (.58 + .42 * j)[..., None], q=82)
