"""Balıklıgöl taş dokuları (tamamen üretilmiş; fotoğraf içermez): kesme Urfa taşı ve döşeme. python -I doku.py <cikti klasoru>
tas: 4x4 m, sıra yüksekliği 0,33-0,42 m; doseme: 4x4 m büyük plakalar. *-n: normal haritası."""
import sys
import numpy as np
from PIL import Image, ImageFilter
OUT, N = sys.argv[1], 1024
R = np.random.default_rng(7)
def fbm(o=6, s0=4, seed=0):
    r = np.random.default_rng(seed); a = np.zeros((N, N)); amp = 1
    for k in range(o):
        n = s0 * 2 ** k
        if n > N: break
        t = r.random((n, n)); t = np.pad(t, ((0, 1), (0, 1)), 'wrap'); y = np.linspace(0, n, N, endpoint=False); i = y.astype(int); f = y - i; f = f * f * (3 - 2 * f)
        g = t[i][:, i] * (1 - f)[:, None] * (1 - f) + t[i + 1][:, i] * f[:, None] * (1 - f) + t[i][:, i + 1] * (1 - f)[:, None] * f + t[i + 1][:, i + 1] * f[:, None] * f
        a += g * amp; amp *= 0.55
    a -= a.min(); return a / a.max()
def blocks(rows, wmin, wmax, gap):
    """derz uzaklığı (piksel) ve blok numarası"""
    d, idb = np.full((N, N), 1e9), np.zeros((N, N), int); y0, n = 0, 0
    H = R.uniform(0.86, 1.14, rows); H = np.round(H / H.sum() * N).astype(int); H[-1] += N - H.sum()
    yy, xx = np.mgrid[0:N, 0:N]
    for h in H:
        W = []
        while sum(W) < N: W.append(int(R.uniform(wmin, wmax) * N))
        W[-1] -= sum(W) - N
        if W[-1] < wmin * N * 0.95: W[-2] += W.pop()
        x0 = int(R.uniform(0, N))
        for w in W:
            X = (xx - x0) % N; s = (yy >= y0) & (yy < y0 + h) & (X < w)
            dd = np.minimum(np.minimum(X, w - X), np.minimum(yy - y0, y0 + h - yy)); d[s] = dd[s]; idb[s] = n; n += 1; x0 = (x0 + w) % N
        y0 += h
    return d, idb, n
def save(name, col, hgt, k):
    Image.fromarray(np.clip(col * 255, 0, 255).astype('uint8')).save(f'{OUT}/{name}.webp', quality=82, method=6)
    dx = (np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1)) * k; dy = (np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0)) * k; n = np.dstack([-dx, dy, np.ones_like(dx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(((n * 0.5 + 0.5) * 255).astype('uint8')).save(f'{OUT}/{name}-n.webp', quality=80, method=6)
def make(name, rows, wmin, wmax, base, var, joint, pits, k):
    d, i, n = blocks(rows, wmin, wmax, 2); f1, f2, f3 = fbm(7, 4, 1), fbm(6, 16, 2), fbm(4, 128, 3)
    v = R.normal(0, var, n)[i]; hue = R.uniform(-1, 1, n)[i]
    c = np.array(base)[None, None] * (1 + v + (f1 - 0.5) * 0.28 + (f2 - 0.5) * 0.16 + (f3 - 0.5) * 0.12)[..., None]
    c = c * (1 + hue[..., None] * np.array([0.025, 0.0, -0.05]))
    edge = d + (f3 - 0.5) * 5 + (f2 - 0.5) * 3; j = np.clip(1 - (edge - 0.4) / 2.2, 0, 1)
    c = c * (1 - j[..., None] * joint) + np.array([0.52, 0.47, 0.38])[None, None] * j[..., None] * joint * 0.75
    p = np.clip((f3 * 0.6 + f2 * 0.55 - pits) * 7, 0, 1); c *= (1 - 0.35 * p)[..., None]
    tilt = R.normal(0, 0.5, n)[i]; h = np.clip(edge / 7, 0, 1) * 2.2 + tilt * 0.5 - p * 1.4 + f3 * 0.7 + f2 * 1.2
    save(name, c, h, k)
make('tas', 11, 0.13, 0.25, [0.80, 0.69, 0.52], 0.05, 0.42, 0.86, 0.55)
make('doseme', 7, 0.13, 0.27, [0.74, 0.69, 0.60], 0.045, 0.55, 0.88, 0.45)
