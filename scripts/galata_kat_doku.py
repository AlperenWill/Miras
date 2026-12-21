#!/usr/bin/env python3
"""Galata Kulesi katlarının yüzey dokuları (taş, tuğla, parke, balıksırtı). Prosedürel; renkler iç mekân fotoğraflarından göz kararı.
Kullanım: python3 scripts/galata_kat_doku.py [çıktı klasörü]   (numpy, scipy, Pillow)
Ölçek (metre/karo) FloorScene.tsx'teki TILE ile aynı olmalı."""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
OUT = sys.argv[1] if len(sys.argv) > 1 else 'public/galata-kulesi/katlar'
rng = np.random.default_rng(1348)
N = 1024
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N


def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def noise(sig, aniso=(1, 1)):
    n = gaussian_filter(rng.standard_normal((N, N)), (sig * aniso[0], sig * aniso[1]), mode='wrap')
    return ((n - n.mean()) / n.std()).astype(np.float32)


def fbm(s): return (noise(s) + 0.6 * noise(s / 2) + 0.35 * noise(s / 4)) / 1.3


def save(name, a, q=86): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/{name}.jpg', quality=q, optimize=True, progressive=True)


def relief(h, k):
    """Yükseklikten kabartma gölgesi (ışık üstten ve hafif soldan)"""
    dy, dx = np.roll(h, -1, 0) - np.roll(h, 1, 0), np.roll(h, -1, 1) - np.roll(h, 1, 1)
    return np.clip(1 + k * (dy * 0.9 + dx * 0.35), 0.45, 1.5)


def stones(tile_m, rows, wide, joint, pal, mortar, brick_chance=0.0):
    """Düzensiz sıralı moloz taş: sıralara dizilmiş çekirdeklerin eğilmiş Voronoi hücreleri, geniş ve taşkın kireç harcı."""
    hs = rng.uniform(0.7, 1.4, rows); hs = np.cumsum(hs / hs.sum())
    P = []
    for r in range(rows):
        y0, y1 = (hs[r - 1] if r else 0), hs[r]
        n = max(3, int(round(wide * rng.uniform(0.75, 1.3)))); ws = rng.uniform(0.6, 1.5, n); ws = np.cumsum(ws / ws.sum()); off = rng.random()
        for k in range(n):
            w = ws[k] - (ws[k - 1] if k else 0)
            P.append(((ws[k] - w / 2 + off) % 1, (y0 + y1) / 2 + rng.uniform(-.1, .1) * (y1 - y0), w, y1 - y0))
    wx, wy = xx + 0.009 * noise(20) + 0.003 * noise(6), yy + 0.008 * noise(20) + 0.003 * noise(6)
    d1 = np.full((N, N), 9., np.float32); d2 = d1.copy(); idx = np.zeros((N, N), int)
    for i, (cx, cy, w, h) in enumerate(P):
        dx = np.abs((wx - cx + .5) % 1 - .5) / (w / 2); dy = np.abs((wy - cy + .5) % 1 - .5) / (h / 2)
        d = (dx ** 3.2 + dy ** 3.2) ** (1 / 3.2) * np.sqrt(w * h) * .5 + (dx + dy) * 0.004     # yuvarlatılmış dikdörtgen uzaklığı
        c = d < d1; d2 = np.where(c, d1, np.minimum(d2, d)); d1 = np.where(c, d, d1); idx[c] = i
    edge = (d2 - d1) * tile_m                                                                      # metre cinsinden derze uzaklık
    j = joint * (1 + 0.45 * noise(14) + 0.25 * noise(5))
    s = np.clip((edge - j) / 0.022, 0, 1); s = s * s * (3 - 2 * s)
    cols = np.array([hexc(pal[rng.integers(len(pal))]) * rng.uniform(.84, 1.14) for _ in P], np.float32)
    if brick_chance:
        for i in range(len(P)):
            if P[i][2] * P[i][3] < np.median([p[2] * p[3] for p in P]) and rng.random() < brick_chance: cols[i] = hexc('#b07c60')
    base = cols[idx] * (1 + 0.10 * fbm(10) + 0.07 * noise(1.3))[..., None]
    base = base * (1 + 0.10 * noise(40)[..., None] * np.array([.35, .33, .25], np.float32))
    mort = hexc(mortar) * (1 + 0.05 * fbm(9) + 0.055 * noise(1.1))[..., None]
    h = s * (0.55 + 0.45 * np.clip(edge / 0.09, 0, 1)) + 0.05 * fbm(7) * s + 0.022 * noise(1.6)
    h = gaussian_filter(h, 0.8, mode='wrap')
    ao = 1 - 0.24 * np.exp(-((edge - j) / 0.012) ** 2)
    return (mort * (1 - s[..., None]) + base * s[..., None]) * (relief(h, 1.0) * ao)[..., None]


save('tas', stones(3.0, 13, 8.5, 0.034, ['#a39c92', '#b0a48f', '#b8a88f', '#9d9282', '#c2b498', '#969390', '#b09b80', '#beb3a1'], '#d9ccb2', .03))


def bricks(tile, rows, L):
    """Kemer ve tonoz tuğlası: soluk turuncu, geniş krem derz (u: sıra boyunca, v: sıralar)"""
    r = np.floor(yy * rows).astype(int) % rows; per = int(round(tile / L)); u = xx * per + (r % 2) * .5 + 0.05 * noise(24)
    c = np.floor(u).astype(int) % per; fu, fv = u - np.floor(u), yy * rows - np.floor(yy * rows)
    e = np.minimum(np.minimum(fu, 1 - fu) * L, np.minimum(fv, 1 - fv) * tile / rows) + 0.0025 * noise(9)
    s = np.clip((e - 0.0085) / 0.006, 0, 1)
    pal = np.array([hexc(h) for h in ['#bd8264', '#c89375', '#b07557', '#d2a588', '#bf8b70', '#a96d52']]); pick = rng.integers(0, 6, (rows, per)); f = rng.uniform(.85, 1.12, (rows, per))
    base = pal[pick[r, c]] * f[r, c][..., None] * (1 + .09 * fbm(6) + .06 * noise(1.2))[..., None]
    lime = np.clip(noise(26) * .5 - .25, 0, .55)[..., None]; base = base * (1 - lime) + hexc('#dccbb0') * lime
    mort = hexc('#d6c5a8') * (1 + .06 * noise(1.4))[..., None]
    h = gaussian_filter(s + .06 * fbm(5), 1, mode='wrap')
    return (mort * (1 - s[..., None]) + base * s[..., None]) * relief(h, .9)[..., None]


save('tugla', bricks(1.2, 16, .24))


def grain(seed_shift, k):
    """Boyuna meşe damarı (x boyunca)"""
    a = noise(3.2, (.55, 26)); b = noise(1.0, (.7, 34)); c = noise(16, (.8, 7))
    rings = np.sin((yy * 90 + c * 2.4 + seed_shift) * 2 * np.pi / 2.2)
    return (0.055 * a + 0.045 * b + 0.035 * rings * np.clip(.6 + .5 * c, 0, 1.4)) * k


WOOD = [hexc(h) for h in ['#b58d61', '#bd9468', '#ab8257', '#c19c71', '#b0865b', '#a67c53', '#b9926a']]


def planks(rows):
    """Geniş meşe parke: her sırada kaydırılmış iki tahta; karo 2,16 m"""
    r = np.minimum((yy * rows).astype(int), rows - 1); fv = yy * rows - r; out = np.zeros((N, N, 3), np.float32); gap = np.ones((N, N), np.float32)
    g = [np.roll(grain(i * .37, 1), int(rng.integers(0, N)), 1) for i in range(4)]
    for i in range(rows):
        m = r == i; cut = np.sort(rng.random(2)); cut[1] = (cut[0] + rng.uniform(.38, .62)) % 1; cut.sort()
        for part in (0, 1):
            mm = m & ((xx >= cut[0]) & (xx < cut[1]) if part == 0 else (xx < cut[0]) | (xx >= cut[1]))
            out[mm] = (WOOD[rng.integers(len(WOOD))] * rng.uniform(.96, 1.05) * (1 + g[rng.integers(4)])[..., None])[mm]
        for c in cut:
            d = np.abs((xx - c + .5) % 1 - .5) * 2.16; gap = np.where(m, np.minimum(gap, np.clip(d / .003, .45, 1)), gap)
    gap = np.minimum(gap, np.clip(np.minimum(fv, 1 - fv) * 2.16 / rows / .0032, .42, 1))
    for _ in range(9):     # budaklar
        kx, ky, s = rng.random(), (rng.integers(rows) + rng.uniform(.3, .7)) / rows, rng.uniform(.004, .009)
        d = np.hypot(((xx - kx + .5) % 1 - .5) * .55, (yy - ky + .5) % 1 - .5) / s; out *= (1 - .5 * np.exp(-d ** 2) - .12 * np.exp(-(d - 1.8) ** 2 * 2))[..., None]
    return out * gap[..., None]


save('parke', planks(12))


def herring():
    """Balıksırtı meşe (7. ve 8. kat): 1'e 6 bloklar; karo 1,2 m"""
    W = 12                                       # karo 12×12 birim, blok 1×6
    X, Y = np.floor(xx * W).astype(int), np.floor(yy * W).astype(int); fx, fy = xx * W - X, yy * W - Y
    k = (X - Y) % 12; horiz = k < 6                          # yatay blokta x ilerler, düşeyde y
    al = np.where(horiz, k + fx, (11 - k) + fy); ac = np.where(horiz, fy, fx)
    ident = np.where(horiz, ((X - k) % 12) * 13 + Y, 500 + ((Y - (11 - k)) % 12) * 13 + X)
    col = np.zeros((N, N, 3), np.float32); g = grain(0, 1.1); gv = np.rot90(grain(.5, 1.1))
    gg = np.where(horiz, g, gv)
    for i in np.unique(ident): m = ident == i; col[m] = WOOD[rng.integers(len(WOOD))] * rng.uniform(.88, 1.08)
    e = np.minimum(np.minimum(al, 6 - al), np.minimum(ac, 1 - ac)) * .1
    return col * .93 * (1 + gg)[..., None] * np.clip(e / .0028, .5, 1)[..., None]


save('balik', herring())
c = np.stack([gaussian_filter(rng.random((N // 2, N // 2)), 2.2, mode='wrap')] * 3, -1); c = (c - c.min()) / (c.max() - c.min())
Image.fromarray((np.clip(.52 + c * .62, 0, 1) * np.array([250, 245, 234])).clip(0, 255).astype(np.uint8)).save(f'{OUT}/cakil.jpg', quality=80)
