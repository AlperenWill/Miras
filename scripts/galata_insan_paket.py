#!/usr/bin/env python3
"""galata_insan.py çıktısını oyuna hazırlar.  python scripts/galata_insan_paket.py HAM public/galata-kulesi/insan   (numpy, scipy, Pillow)
k<i>-ham.npy (doğrusal renk çarpanı × gölge, 0,5 = değişmeden) → k<i>.webp; boş pikseller en yakın dolu renkle doldurulur, gürültü hafifçe alınır."""
import glob, json, os, shutil, struct, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, median_filter
D, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)


def kapli(bin_, n):
    """Yakın modelin üçgenlerinin dokuda kapladığı pikseller (Blender'ın yazdığı alfa her yerde 1'dir, kullanılamaz)"""
    b = open(bin_, 'rb').read(); m = struct.unpack('<I', b[:4])[0]; v, i = json.loads(b[4:4 + m])['lod'][0]; o = 4 + m + v * 12; uv = np.frombuffer(b, '<u2', v * 2, o).reshape(-1, 2) / 65535; f = np.frombuffer(b, '<u2', i, o + v * 12).reshape(-1, 3)
    im = Image.new('1', (n, n)); d = ImageDraw.Draw(im)
    for t in f: d.polygon([(uv[k, 0] * n - .5, (1 - uv[k, 1]) * n - .5) for k in t], fill=1)
    return np.array(im)


for f in sorted(glob.glob(f'{D}/k*-ham.npy')):
    k = os.path.basename(f).split('-')[0]; a = np.load(f).astype(np.float32); dolu = kapli(f'{D}/{k}.bin', a.shape[0]) & (a[..., :3].mean(-1) > .004); ix = distance_transform_edt(~dolu, return_distances=False, return_indices=True); a = np.clip(a[..., :3][tuple(ix)], 0, 1)
    for c in range(3): m = median_filter(a[..., c], 3); a[..., c] = np.where(np.abs(a[..., c] - m) > .05 + m * .35, m, a[..., c])
    s = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055); Image.fromarray((s * 255 + .5).astype(np.uint8)).save(f'{O}/{k}.webp', quality=84, method=6); shutil.copy(f'{D}/{k}.bin', O); print(k, os.path.getsize(f'{O}/{k}.webp') // 1024, os.path.getsize(f'{O}/{k}.bin') // 1024, 'KB', f'ort {a[dolu].mean():.2f}', end=' · ')
