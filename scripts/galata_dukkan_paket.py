#!/usr/bin/env python3
"""Blender çıktısını oyuna hazırlar.  python scripts/galata_dukkan_paket.py DUKKAN_HAM AGAC_HAM public/galata-kulesi   (numpy, scipy, Pillow)
DUKKAN_HAM: galata_dukkan.py çıktısı → dukkan/ic-*.webp (pişirilmiş renk+ışık), ic-*.glb, cephe.glb, onden.webp (6×7, uzak dükkân görselleri)
AGAC_HAM:   galata_agac_model.py çıktısı → agac/agac-atlas.webp, yaprak.webp, agac.glb"""
import glob, os, shutil, sys
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, median_filter
D, A, O = sys.argv[1:4]
IC = ['kafe', 'kafe2', 'restoran', 'bufe', 'firin', 'tatli', 'bar', 'market', 'otel', 'butik', 'dokuma', 'taki', 'hediyelik', 'galeri', 'muzik', 'kitap', 'antika', 'bakim', 'lamba', 'vitrin',
      'kafe3', 'kafe4', 'kafe5', 'restoran2', 'restoran3', 'butik2', 'butik3', 'deri', 'bufe2', 'hediyelik2', 'galeri2', 'taki2', 'muzik2', 'plak', 'optik', 'elektrik', 'atolye', 'kozmetik', 'firin2', 'sarap', 'dokuma2', 'otel2']   # dukkanPlani.ts IC ile aynı sıra
srgb = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055)
for k in ('dukkan', 'agac'): os.makedirs(f'{O}/{k}', exist_ok=True)
on = Image.new('RGB', (1536, 1414)); shutil.copy(f'{D}/cephe.glb', f'{O}/dukkan/')
for i, t in enumerate(IC):
    a = np.load(f'{D}/ic-{t}-ham.npy').astype(np.float32); dolu = a.sum(-1) > 0; L = a.mean(-1); med = median_filter(L, 3); hot = L > med * 1.7 + .02
    for c in range(3): m = median_filter(a[..., c], 3); a[..., c] = np.where(hot, m, a[..., c])
    a *= .30 / L[dolu].mean(); a = a / (1 + a * .22)                                    # mağazalar arası eş parlaklık, yumuşak tepe
    Image.fromarray((srgb(np.clip(a, 0, 1)) * 255 + .5).astype(np.uint8)).save(f'{O}/dukkan/ic-{t}.webp', quality=82, method=6); shutil.copy(f'{D}/ic-{t}.glb', f'{O}/dukkan/')
    p = np.asarray(Image.open(f'{D}/on-{t}.png').convert('RGB').resize((256, 202)), np.float32) / 255; p = p ** 2.2; p *= .30 / p.mean(); p = p / (1 + p * .22); on.paste(Image.fromarray((srgb(np.clip(p, 0, 1)) * 255).astype(np.uint8)), ((i % 6) * 256, (i // 6) * 202))
on.save(f'{O}/dukkan/onden.webp', quality=82, method=6)
def sizdir(im):
    """Saydam piksellere en yakın yaprak rengini yay: küçültülünce koyu kenar oluşmasın"""
    a = np.asarray(im.convert('RGBA')).copy(); s = a[..., 3] > 128; i = distance_transform_edt(~s, return_distances=False, return_indices=True); a[..., :3] = a[..., :3][tuple(i)]; return Image.fromarray(a)
at = Image.new('RGBA', (2048, 1024))
for i in range(8): at.paste(sizdir(Image.open(f'{A}/t{i}.png')), ((i % 4) * 512, (i // 4) * 512))
at.resize((1536, 768), Image.LANCZOS).save(f'{O}/agac/agac-atlas.webp', quality=84, method=6, exact=True); sizdir(Image.open(f'{A}/yaprak.png')).resize((256, 256), Image.LANCZOS).save(f'{O}/agac/yaprak.webp', quality=84, method=6, exact=True); shutil.copy(f'{A}/agac.glb', f'{O}/agac/')
for f in sorted(glob.glob(f'{O}/dukkan/*') + glob.glob(f'{O}/agac/*')): print(os.path.basename(f), os.path.getsize(f) // 1024, 'KB', end=' · ')
