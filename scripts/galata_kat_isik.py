#!/usr/bin/env python3
"""Blender'ın ham ışık haritasını (kat-N-ham.npy, doğrusal) ve yansıma görüntüsünü (kat-N-yans.npy) yumuşatıp WebP'ye yazar.  python3 scripts/galata_kat_isik.py HAM_KLASORU CIKTI [boyut]
SCALE, FloorScene.tsx LIGHT_SCALE ile aynıdır: piksel 1,0 = SCALE × yayılı parlaklık."""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, median_filter
kod = lambda a: Image.fromarray((np.where((a := np.clip(a / SCALE, 0, 1)) <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055) * 255 + .5).astype(np.uint8))
SRC, OUT = sys.argv[1], sys.argv[2]; SIZE = int(sys.argv[3]) if len(sys.argv) > 3 else None; SCALE = 2.5
for f in sorted(glob.glob(f'{SRC}/kat-*-ham.npy')):
    a = np.load(f).astype(np.float32); empty = a.sum(-1) <= 0
    lum = np.log(a.mean(-1) + .02); med = median_filter(lum, 3); hot = np.abs(lum - med) > .5            # ateşböceği pikselleri
    for c in range(3): m = median_filter(a[..., c], 3); a[..., c][hot] = m[hot]
    # iki yanlı süzgeç: parlaklığı yakın komşularla ortala, ada kenarını ve gölge sınırını koru
    for r in (1, 2, 4):
        lum = np.log(a.mean(-1) + .02); num = a.copy(); den = np.ones_like(lum)
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if not (dy or dx): continue
                s = (dy * r, dx * r); b = np.roll(a, s, (0, 1)); w = np.exp(-((np.roll(lum, s, (0, 1)) - lum) / .16) ** 2 - (dx * dx + dy * dy) / 5) * ~np.roll(empty, s, (0, 1))
                num += b * w[..., None]; den += w
        a = num / den[..., None]
    n = int(os.path.basename(f)[4:-8]); hedef = .78 if n >= 6 else .54; poz = hedef / a.mean(-1)[~empty].mean(); a *= poz     # katlar arası pozlama eşitliği
    a = np.where(a > .9, .9 + .7 * (1 - np.exp(-(a - .9) / .7)), a)     # pencere ve lamba dibinde beyaza patlamasın: yumuşak omuz
    im = kod(a)
    if SIZE and im.width != SIZE: im = im.resize((SIZE, SIZE), Image.LANCZOS)
    im.save(f'{OUT}/kat-{n}-isik.webp', quality=82, method=6); print(n, os.path.getsize(f'{OUT}/kat-{n}-isik.webp') // 1024, 'KB')
    y = np.load(f.replace('-ham', '-yans')).astype(np.float32) * poz; y = np.stack([gaussian_filter(y[..., c], 1.6, mode=('nearest', 'wrap')) for c in range(3)], -1)     # yansıma: hafif bulanık
    kod(y).save(f'{OUT}/kat-{n}-yansima.webp', quality=88, method=6)
