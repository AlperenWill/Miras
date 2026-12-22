"""Diyarbakır taş dokuları — gerçek sur fotoğraflarından döşenebilir (dikişsiz) duvar örgüsü.
sur.webp  : Mardin Kapı burcunun taşları (Dosseman, CC BY-SA 4.0). Tek tek kesilen gerçek bloklar yeni bir örgüye dizilir.
ince.webp : Yedi Kardeş gövdesinin ince yonu örgüsü (Dosseman, CC BY-SA 4.0). Sıra eğriliği düzeltilir, kenarlar en az farklı dikişle birleştirilir.
Çalıştırma: python -I scripts/diyarbakir/tas.py <fotoğraf klasörü> <çıktı klasörü>   (B8670.jpg, B8668.jpg, yk7225.jpg; genişlik 3840)"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, sobel, zoom
IN, OUT = sys.argv[1:3]; R = np.random.default_rng(7)
load = lambda n: np.asarray(Image.open(f'{IN}/{n}.jpg').convert('RGB'), np.float32) / 255
lum = lambda a: a @ np.array([.3, .59, .11], np.float32)
def save(n, a, q=82): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')).save(f'{OUT}/{n}.webp', quality=q, method=6)
def normal(h, k):    # döşenebilir yükseklikten normal haritası
    dx, dy = sobel(h, 1, mode='wrap') / 8, sobel(h, 0, mode='wrap') / 8; n = np.dstack([-dx * k, dy * k, np.ones_like(h)]); return n / np.linalg.norm(n, axis=2, keepdims=True) * .5 + .5

# ---------- sur: gerçek bloklarla örgü ----------
K = 3840 / 1176
B = {'B8670': [(100, 34, 326, 150), (350, 36, 585, 150), (606, 36, 733, 150), (760, 36, 903, 150), (926, 34, 1044, 134), (155, 173, 412, 284), (442, 174, 565, 284), (596, 172, 830, 284), (856, 172, 1115, 280), (58, 576, 285, 709), (314, 572, 728, 712), (787, 578, 969, 719), (990, 581, 1165, 733)],
     'B8668': [(194, 220, 336, 287), (505, 220, 586, 285), (894, 230, 1000, 283), (199, 308, 296, 367), (314, 308, 406, 367), (419, 308, 466, 367), (189, 390, 266, 434), (279, 390, 408, 434), (580, 386, 701, 437), (720, 386, 873, 434), (893, 386, 1014, 434), (194, 460, 325, 520), (500, 456, 628, 507), (645, 453, 760, 507), (777, 453, 925, 509), (940, 451, 1016, 505), (326, 552, 434, 598), (466, 532, 564, 626), (910, 522, 1008, 577)]}
blocks = []
for n, L in B.items():
    im = load(n)
    for x0, y0, x1, y1 in L:
        c = im[int(y0 * K):int(y1 * K), int(x0 * K):int(x1 * K)]; l = lum(c); lo = gaussian_filter(l, 60, mode='nearest'); c = c * (l.mean() / np.maximum(lo, .05))[..., None] ** .8; blocks.append(c)   # blok içindeki gölge geçişini düzle
base = np.mean([b.mean((0, 1)) for b in blocks], 0)
N, M = 2048, 6.0; px = N / M; T = np.zeros((N, N, 3), np.float32); H = np.zeros((N, N), np.float32)
noise = lambda s, a=1: (lambda g: a * g / g.std())(gaussian_filter(R.standard_normal((N, N)).astype(np.float32), s, mode='wrap'))
mort = np.array([.52, .46, .40], np.float32); T[:] = mort * (1 + noise(1.2, .07) + noise(9, .05))[..., None]
wob = noise(22, 2.0) + noise(5, .9); wob2 = np.roll(wob, (700, 300), (0, 1)); yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
rows = R.uniform(.36, .54, 13); rows = np.round(np.cumsum(rows / rows.sum() * N)).astype(int); y = 0; prev = -1
for y1 in rows:
    h = y1 - y; cuts = []; x = 0
    while x < N: w = h * R.uniform(.8, 2.0); cuts.append(w); x += w
    c = np.round(np.cumsum(np.array(cuts) / sum(cuts) * N)).astype(int); off = int(R.integers(0, N)); x = 0
    for x1 in c:
        w = x1 - x; asp = w / h; o = sorted(range(len(blocks)), key=lambda i: abs(np.log(blocks[i].shape[1] / blocks[i].shape[0] / asp)) + R.uniform(0, .5) + (9 if i == prev else 0)); prev = o[0]; b = blocks[prev]
        s = min(b.shape[0] / h, b.shape[1] / w); ch, cw = int(h * s), int(w * s); oy, ox = R.integers(0, b.shape[0] - ch + 1), R.integers(0, b.shape[1] - cw + 1); q = np.asarray(Image.fromarray((np.clip(b[oy:oy + ch, ox:ox + cw], 0, 1) * 255).astype('uint8')).resize((w, h), Image.LANCZOS), np.float32) / 255
        if R.random() < .5: q = q[:, ::-1]
        m = q.mean((0, 1)); t = base * (m / base) ** .5 * R.uniform(.88, 1.1); q = q * (t / m)
        X = (np.arange(x, x1) + off) % N; Y = np.arange(y, y1); g = np.ix_(Y, X); u, v = np.arange(w)[None], np.arange(h)[:, None]; r = R.uniform(5, 15)
        dx = np.minimum(u, w - 1 - u) + wob[g]; dy = np.minimum(v, h - 1 - v) + wob2[g]; e = np.minimum(np.minimum(dx, dy), r - np.hypot(np.maximum(r - dx, 0), np.maximum(r - dy, 0))) - R.uniform(.5, 3)   # yuvarlanmış köşeli, düzensiz kenar
        a = np.clip(e / 3, 0, 1); T[g] = T[g] * (1 - a[..., None]) + q * (.62 + .38 * np.clip(e / 9, 0, 1))[..., None] * a[..., None]
        d = lum(q); H[g] = np.clip(e / 13, 0, 1) ** .5 * (6 + R.uniform(-1.5, 1.5)) * a + a * (d - gaussian_filter(d, 7)) * 26; x = x1
    y = y1
T *= (1 + noise(150, .05))[..., None]
save('sur', T, 80); save('sur-n', np.asarray(Image.fromarray((normal(gaussian_filter(H, .8, mode='wrap'), 1.5) * 255).astype('uint8')).resize((1024, 1024), Image.LANCZOS), np.float32) / 255, 80)

# ---------- ince: gerçek örgü, düzleştirilmiş ----------
A = load('yk7225')[1840:2550, 1150:2650]; h, w = A.shape[:2]; L = lum(A); G = np.maximum(0, L - gaussian_filter(L, 14)); S = 40; cols = np.arange(S // 2, w, S); sig = np.stack([gaussian_filter(G[:, max(0, c - S):c + S].mean(1), 2) for c in cols]); mid = len(cols) // 2; Y = np.arange(h, dtype=np.float32); par = {mid: (0., 0.)}
def fit(ref, s, p0):
    best = (-9, p0)
    for da in np.arange(-6, 6.1, 1):
        for db in np.arange(-.012, .0121, .003):
            a, b = p0[0] + da, p0[1] + db; q = np.interp(Y + a + b * (Y - h / 2), Y, s); m = slice(60, h - 60); c = np.corrcoef(q[m], ref[m])[0, 1]
            if c > best[0]: best = (c, (a, b))
    return best
for d in (1, -1):
    ref = sig[mid].copy(); p = (0., 0.); i = mid + d
    while 0 <= i < len(cols): c, p = fit(ref, sig[i], p); par[i] = p; q = np.interp(Y + p[0] + p[1] * (Y - h / 2), Y, sig[i]); ref = ref * .75 + q * .25; i += d
ks = sorted(par); pa = np.polyfit(cols[ks], [par[k][0] for k in ks], 4); pb = np.polyfit(cols[ks], [par[k][1] for k in ks], 3); X = np.arange(w); yy = Y[:, None] + np.polyval(pa, X)[None] + np.polyval(pb, X)[None] * (Y[:, None] - h / 2)
F = np.dstack([map_coordinates(A[..., k], [yy, np.broadcast_to(X, (h, w))], order=1, mode='nearest') for k in range(3)])
top = int(max(8, -yy[0].min() + 6)); bot = int(max(8, yy[-1].max() - h + 6)); F = F[top:h - bot]; h = F.shape[0]
l = lum(F); F = F * (l.mean() / gaussian_filter(l, 90, mode='nearest'))[..., None]
def seam(a, b, axis):    # a: sol/üst parça, b: sağ/alt parça; en az farklı kesim
    if axis == 0: return seam(a.transpose(1, 0, 2), b.transpose(1, 0, 2), 1).transpose(1, 0, 2)
    E = ((gaussian_filter(a, (1, 1, 0)) - gaussian_filter(b, (1, 1, 0))) ** 2).sum(2) + 1e-4; C = E.copy(); n, m = E.shape
    for i in range(1, n): p = np.pad(C[i - 1], 1, constant_values=1e9); C[i] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    c = np.zeros(n, int); c[-1] = C[-1].argmin()
    for i in range(n - 2, -1, -1): lo = max(0, c[i + 1] - 1); c[i] = lo + C[i, lo:min(m, c[i + 1] + 2)].argmin()
    al = np.clip((np.arange(m)[None] - c[:, None]) / 3 + .5, 0, 1)[..., None]; return a * (1 - al) + b * al
def close(F, axis, ov, lo):    # en iyi periyodu bul, iki ucu dikişle birleştir
    F = F if axis else F.transpose(1, 0, 2); g = gaussian_filter(lum(F), 2); n = F.shape[1]; best = min(range(lo, n - ov), key=lambda P: ((g[:, P:P + ov] - g[:, :ov]) ** 2).mean()); o = np.concatenate([seam(F[:, best:best + ov], F[:, :ov], 1), F[:, ov:best]], 1); return o if axis else o.transpose(1, 0, 2)
F = close(F, 0, 46, int(h * .72)); F = close(F, 1, 110, int(w * .8)); print('ince', F.shape, 'sıra düzeltmesi', [round(v[0]) for _, v in sorted(par.items())][::6])
F = np.stack([zoom(np.pad(F[..., k], 8, mode='wrap'), (1, 1), order=1)[8:-8, 8:-8] for k in range(3)], 2); im = Image.fromarray((np.clip(F, 0, 1) * 255).astype('uint8')).resize((2048, 1024), Image.LANCZOS); a = np.asarray(im, np.float32) / 255
save('ince', a, 80); d = lum(a); hp = d - gaussian_filter(d, 9, mode='wrap'); joint = np.clip((hp - .07) / .08, 0, 1); hh = -gaussian_filter(joint, 1.4, mode='wrap') * 3 + np.clip(hp, -1, .05) * 16; save('ince-n', normal(gaussian_filter(hh, .7, mode='wrap'), 1.3), 80)
