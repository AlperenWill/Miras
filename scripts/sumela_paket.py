#!/usr/bin/env python3
"""Blender çıktılarını oyunun okuduğu dosyalara çevirir: ışık haritası (yumuşatma + pozlama), tarama atlasları, dokular, ağaçlar, GLB sıkıştırma.
Çalıştırma: python scripts/sumela_paket.py KAYNAK public/sumela [isik|gorsel|glb]      KAYNAK: tarama-*.png|glb, kaya.glb, doku/, agac/, out/
SCALE, SumelaModels.tsx LIGHT_SCALE ile aynıdır."""
import os, shutil, subprocess, sys
import numpy as np
from PIL import Image
from scipy.ndimage import median_filter
Image.MAX_IMAGE_PIXELS = None; SRC, OUT = sys.argv[1], sys.argv[2]; IS = sys.argv[3] if len(sys.argv) > 3 else 'isik,gorsel,glb'; SCALE = 2.0; os.makedirs(OUT, exist_ok=True)
kb = lambda f: print(os.path.basename(f), os.path.getsize(f) // 1024, 'KB', flush=True)
if 'isik' in IS:
    for ad in ('yol', 'avlu', 'dogu'):
        f = f'{SRC}/out/{ad}-ham.npy'
        if not os.path.exists(f): continue
        a = np.load(f).astype(np.float32); bos = a.sum(-1) <= 0; lum = np.log(a.mean(-1) + .02); med = median_filter(lum, 3); hot = np.abs(lum - med) > .45
        for c in range(3): m = median_filter(a[..., c], 3); a[..., c][hot] = m[hot]
        for r in (1, 2, 4):
            lum = np.log(a.mean(-1) + .02); num = a.copy(); den = np.ones_like(lum)
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    if dy or dx: s = (dy * r, dx * r); b = np.roll(a, s, (0, 1)); w = np.exp(-((np.roll(lum, s, (0, 1)) - lum) / .2) ** 2 - (dx * dx + dy * dy) / 5) * ~np.roll(bos, s, (0, 1)); num += b * w[..., None]; den += w
            a = num / den[..., None]
        L = a.mean(-1, keepdims=True); a = a / (L + 1e-6) * (np.clip(L, 0, None) ** .70) * 1.12; a = np.where(a > 1.1, 1.1 + .6 * (1 - np.exp(-(a - 1.1) / .6)), a)     # gölgeyi aç: taramanın ışığı yumuşak, bulutlu gün gibi
        a = np.clip(a / SCALE, 0, 1); Image.fromarray((np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{ad}-isik.webp', quality=84, method=6); kb(f'{OUT}/{ad}-isik.webp')
if 'gorsel' in IS:
    for ad, n, k in (('tarama-yakin', 4096, 2048), ('tarama-uzak', 2048, 1024)):
        im = Image.open(f'{SRC}/{ad}.png').convert('RGB')
        for s, e in ((n, ''), (k, '-kucuk')): (im if im.width == s else im.resize((s, s), Image.LANCZOS)).save(f'{OUT}/{ad}{e}.webp', quality=80, method=5); kb(f'{OUT}/{ad}{e}.webp')
    for f in sorted(os.listdir(f'{SRC}/doku')): shutil.copy(f'{SRC}/doku/{f}', OUT)
    for f in ('orman-atlas.webp', 'dal.webp', 'egrelti.webp'): shutil.copy(f'{SRC}/agac/{f}', OUT)
if 'glb' in IS:
    for f, ad in ((f'{SRC}/tarama-yakin.glb', 'tarama-yakin'), (f'{SRC}/tarama-uzak.glb', 'tarama-uzak'), (f'{SRC}/kaya.glb', 'kaya'), (f'{SRC}/out/sumela-avlu.glb', 'avlu'), (f'{SRC}/out/sumela-dogu.glb', 'dogu'), (f'{SRC}/out/sumela-yol.glb', 'yol'), (f'{SRC}/agac/ladin.glb', 'ladin')):
        if os.path.exists(f): subprocess.run(['npx', '--yes', '@gltf-transform/cli@4', 'meshopt', f, f'{OUT}/{ad}.glb', '--quantize-texcoord', '16', '--quantize-position', '15'], check=True, stdout=subprocess.DEVNULL); kb(f'{OUT}/{ad}.glb')
