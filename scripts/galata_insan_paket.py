#!/usr/bin/env python3
"""galata_insan.py çıktısını oyuna hazırlar.  python scripts/galata_insan_paket.py HAM public/galata-kulesi/insan   (numpy, scipy, Pillow)
k<i>-ham.npy (doğrusal renk çarpanı × gölge, 0,5 = değişmeden) → k<i>.webp; boş pikseller en yakın dolu renkle doldurulur, gürültü hafifçe alınır."""
import glob, os, shutil, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, median_filter
D, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
for f in sorted(glob.glob(f'{D}/k*-ham.npy')):
    k = os.path.basename(f).split('-')[0]; a = np.load(f).astype(np.float32); dolu = a[..., 3] > .5; ix = distance_transform_edt(~dolu, return_distances=False, return_indices=True); a = np.clip(a[..., :3][tuple(ix)], 0, 1)
    for c in range(3): m = median_filter(a[..., c], 3); a[..., c] = np.where(np.abs(a[..., c] - m) > .05 + m * .35, m, a[..., c])
    s = np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055); Image.fromarray((s * 255 + .5).astype(np.uint8)).save(f'{O}/{k}.webp', quality=84, method=6); shutil.copy(f'{D}/{k}.bin', O); print(k, os.path.getsize(f'{O}/{k}.webp') // 1024, os.path.getsize(f'{O}/{k}.bin') // 1024, 'KB', f'ort {a[dolu].mean():.2f}', end=' · ')
