"""Nemrut Dağı — gerçek arazi, uydu zemini, taş dokuları ve batı terası kabartmaları.
Girdi: dem/<z>_<x>_<y>.png (AWS Terrain Tiles, terrarium z12 ve z14), dem/genis.jpg, dem/yakin.jpg (EOX Sentinel-2 cloudless 2016, CC BY 4.0), ph/<ad>_diff.jpg (Poly Haven, CC0),
ref/horo.jpg, ref/dex.jpg (Humann & Puchstein, Reisen in Kleinasien und Nordsyrien, 1890; kamu malı)
Çalıştırma: python -I scripts/nemrut/varlik.py <girdi> <public/nemrut> <src/app/games/nemrut/arazi.json>
Oyun ekseni: x doğu, z güney; (0,0) = tümülüsün tepesi (yükseklik verisindeki zirve: 37.98077 K, 38.74122 D); y = 0 batı terasının zemini."""
import base64, json, math, sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
IN, OUT, JS = sys.argv[1:4]; LA, LO = 37.98077, 38.74122; KX, KZ = 111320 * math.cos(math.radians(LA)), 111050; DATUM = 2150
rd = lambda f: np.asarray(Image.open(f).convert('RGB'), np.float32) / 255
def save(n, a, w=None, q=82): im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')); (im.resize((w, w), Image.LANCZOS) if w else im).save(f'{OUT}/{n}.webp', quality=q, method=6)
def grid(z, X0, Y0, K, lo, step, k, s):
    n = 2 ** z; big = np.zeros((K * 256, K * 256), np.float32)
    for i in range(K):
        for j in range(K): p = np.asarray(Image.open(f'{IN}/dem/{z}_{X0 + i}_{Y0 + j}.png').convert('RGB'), float); big[j * 256:j * 256 + 256, i * 256:i * 256 + 256] = p[..., 0] * 256 + p[..., 1] + p[..., 2] / 256 - 32768
    x, y = np.meshgrid(lo + np.arange(k) * step, lo + np.arange(k) * step); lon, lat = LO + x / KX, LA - y / KZ
    u = ((lon + 180) / 360 * n - X0) * 256 - .5; v = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - Y0) * 256 - .5
    h = map_coordinates(gaussian_filter(big, s), [v, u], order=1, mode='nearest') - DATUM; print(z, h.min(), h.max()); return {'x0': lo, 'z0': lo, 'd': step, 'k': k, 'h': base64.b64encode(np.round(h * 10).astype('<i2').tobytes()).decode()}
json.dump({'uzak': grid(12, 2485, 1577, 7, -20000, 320, 126, 1.6), 'orta': grid(14, 9953, 6318, 5, -1800, 30, 121, 1.2)}, open(JS, 'w'))
L = np.array([.3, .59, .11], np.float32); lum = lambda a: a @ L
for nm, w in (('genis', 1536), ('yakin', 1024)): a = rd(f'{IN}/dem/{nm}.jpg'); l = lum(a)[..., None]; save('uydu-' + nm, np.clip(l + (a - l) * .8, 0, 1) ** .86, w)
def tone(a, mean, sat=1., con=1.): l = lum(a)[..., None]; a = l + (a - l) * sat; m = a.mean((0, 1)); return np.array(mean, np.float32) * (1 + (a / m - 1) * con)
R = np.random.default_rng(4)
def stones(N, k, seed):   # sarmal taş serpintisi: her taş bir Voronoi hücresi; uzaklık farkı kenarı verir
    r = np.random.default_rng(seed); d1 = np.full((N, N), 9e9, np.float32); d2 = d1.copy(); idx = np.zeros((N, N), np.int32); c = N / k; y, x = np.mgrid[0:N, 0:N].astype(np.float32); px, py = r.random((k, k)), r.random((k, k)); ci, cj = (x // c).astype(int), (y // c).astype(int)
    for a in range(-2, 3):
        for b in range(-2, 3):
            i, j = (ci + a) % k, (cj + b) % k; dx = (ci + a + px[j, i]) * c - x; dy = (cj + b + py[j, i]) * c - y; d = np.hypot(dx, dy); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); idx = np.where(m, j * k + i, idx); d1 = np.where(m, d, d1)
    return (d2 - d1) / c, idx, r
ns = lambda s, N=1024: (lambda g: g / g.std())(gaussian_filter(R.standard_normal((N, N)).astype(np.float32), s, mode='wrap'))
# tümülüs kırması: yumruk büyüklüğünde açık gri-bej kireçtaşı kırıkları
e, ix, r = stones(1024, 44, 1); e2, i2, r2 = stones(1024, 90, 2); t, t2 = r.random(44 * 44)[ix], r2.random(90 * 90)[i2]; h = np.clip(e * 2.4, 0, 1) ** .6 * (.5 + .5 * t); hh = np.clip(e2 * 2.4, 0, 1) ** .6 * .4 * t2; big = h > hh; H = np.maximum(h, hh)
c = np.where(big[..., None], np.array([.63, .575, .50]) * (.78 + .42 * t[..., None]) + (t[..., None] - .5) * np.array([.05, .0, -.05]), np.array([.55, .50, .44]) * (.75 + .45 * t2[..., None])); c = c * (.42 + .62 * np.clip(H * 1.5, 0, 1))[..., None] * (1 + .03 * ns(1.2))[..., None]; save('kirma', c, q=80)
# heykel kireçtaşı: sıcak krem, ince çatlak ağı (fotoğraflardaki kabuk çatlağı), liken ve pas lekesi
def crack(k, seed, w): e, *_ = stones(1024, k, seed); wy, wx = np.mgrid[0:1024, 0:1024]; q = map_coordinates(e, [(wy + ns(9) * 5 + ns(3) * 1.5) % 1024, (wx + ns(9) * 5 + ns(3) * 1.5) % 1024], order=1, mode='wrap'); return np.exp(-(q / w) ** 2)
k1 = crack(9, 11, .035) * np.clip(.75 + .4 * ns(60), 0, 1); k2 = crack(23, 12, .05) * np.clip(.15 + .5 * ns(40), 0, 1); k = np.clip(k1 + .7 * k2, 0, 1); b = .5 * ns(40) + .35 * ns(12) + .25 * ns(3)
c = np.array([.70, .635, .545]) * (1 + .055 * b + .03 * ns(1))[..., None]; g = np.clip(ns(30) * .5 + ns(6) * .35 - .7, 0, 1)[..., None]; c = c * (1 - .5 * g) + np.array([.50, .49, .46]) * .5 * g; rs = np.clip(ns(24) * .55 + ns(3) * .35 - 1.1, 0, 1)[..., None]; c = c * (1 - .5 * rs) + np.array([.60, .40, .27]) * .5 * rs; c = c * (1 - .62 * k)[..., None]
save('heykel', c, q=84)
# kumtaşı (steller, basamaklar): yeşile çalan gri-kahve, yatay katmanlı
y, x = np.mgrid[0:1024, 0:1024] / 1024; ph = ns((5, 90)) * .6 + ns((2, 60)) * .4; c = np.array([.44, .405, .335]) * (1 + .10 * ph + .05 * ns(1) + .05 * ns(20))[..., None]; g = np.clip(ns(16) * .5 + ns(3) * .4 - .75, 0, 1)[..., None]; c = c * (1 - .5 * g) + np.array([.60, .57, .47]) * .5 * g; save('kumtasi', c, q=82)
save('kaya', tone(rd(f'{IN}/ph/coast_sand_rocks_02_diff.jpg'), (.60, .52, .44), .75, .8))
save('cakil', tone(rd(f'{IN}/ph/gravel_stones_diff.jpg'), (.56, .515, .45), .5, .55))
# 1890 levhaları → kabartma yüksekliği: soldan yukarıdan gelen ışık yaklaşık varsayılır; ince ayrıntı gölge farkından, kütle bulanık parlaklıktan
def relief(f, box, n, w, h, bg):
    im = Image.open(f).convert('L').crop(box).resize((w, h), Image.LANCZOS); g = np.asarray(im, np.float32) / 255; g = (g - np.percentile(g, 1)) / (np.percentile(g, 99) - np.percentile(g, 1)); g = np.clip(g, 0, 1)
    H_ = gaussian_filter(g, w / 40) * 1.4 + (gaussian_filter(g, w / 260) - gaussian_filter(g, w / 60)) * 1.1; m = np.minimum(np.minimum(np.arange(w), np.arange(w)[::-1])[None] / (w * .03), np.minimum(np.arange(h), np.arange(h)[::-1])[:, None] / (h * .03)); H_ = H_ * np.clip(m, 0, 1)
    dx, dy = np.gradient(H_, axis=1), np.gradient(H_, axis=0); q = np.dstack([-dx * w / 14, dy * w / 14, np.ones_like(g)]); save(n + '-n', q / np.sqrt((q ** 2).sum(2, keepdims=True)) * .5 + .5, q=86); save(n, np.array(bg) * (.42 + .72 * g ** .8)[..., None], q=84)
relief(f'{IN}/ref/horo.jpg', (78, 24, 598, 416), 'horoskop', 1024, 768, (.68, .62, .52)); relief(f'{IN}/ref/dex.jpg', (102, 68, 576, 742), 'dex-zeus', 640, 896, (.62, .56, .46)); relief(f'{IN}/ref/dex.jpg', (654, 254, 970, 742), 'dex-herakles', 576, 896, (.62, .56, .46))
