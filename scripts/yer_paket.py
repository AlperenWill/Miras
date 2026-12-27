#!/usr/bin/env python3
"""yer_pisir.py çıktısını oyunun okuduğu dosyalara çevirir (public/yer/<YER>/): ışık haritası, sıkıştırılmış GLB, kroki, yürüme haritası.
Çalıştırma: python scripts/yer_paket.py YER CALISMA [isik|nav]      SCALE, YerSahne.tsx LIGHT_SCALE ile aynıdır."""
import json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, label, median_filter
Image.MAX_IMAGE_PIXELS = None; AD, CAL = sys.argv[1:3]; MOD = sys.argv[3] if len(sys.argv) > 3 else ''; SRC = f'{CAL}/{AD}'; OUT = f'public/yer/{AD}'; SCALE = 2.0; os.makedirs(OUT, exist_ok=True); J = json.load(open(f'{SRC}/yer.json'))
def isik(ad):
    a = np.load(f'{SRC}/{ad}-ham.npy').astype(np.float32); f = f'{SRC}/{ad}-ada.npy'; ada = np.load(f) if os.path.exists(f) else None; bos = a.sum(-1) <= 0; lum = np.log(a.mean(-1) + .02); med = median_filter(lum, 3); hot = np.abs(lum - med) > .45
    for c in range(3): m = median_filter(a[..., c], 3); a[..., c][hot] = m[hot]
    # başka parçanın içinde kalan yüzeyler simsiyah pişer; kenardan görünen dilimleri siyah yarık gibi durmasın diye komşu ışıktan doldurulur
    m = a.mean(-1); acik = ~bos & (m > float(np.clip(.06 * np.median(m[~bos]), .001, .02))); gom = ~acik
    for r in (1.5, 3, 6, 12):
        g = gaussian_filter(acik.astype(np.float32), r, truncate=2.5); k = gom & (g > .03)
        for c in range(3): d = gaussian_filter(a[..., c] * acik, r, truncate=2.5); a[..., c][k] = d[k] / g[k]
        gom &= ~k
    bos = gom
    lum = np.log(a.mean(-1) + .02); hot = lum - median_filter(lum, 7) > .45; et, n = label(hot); boy = np.bincount(et.ravel()); hot &= (boy[et] <= 45) & (ada is None or np.bincount(ada.ravel())[ada] > 16)   # yalnız tek duran parlak benekler; uzun ince ışık çizgileri kalır
    for c in range(3): m = median_filter(a[..., c], 7); a[..., c][hot] = m[hot]
    dolu = (~bos).astype(np.float32); K5 = [(dy, dx) for dy in range(-2, 3) for dx in range(-2, 3)]
    lum = np.log(np.maximum(a.mean(-1), 0) + .02); ks = lambda q, r: gaussian_filter(q * dolu, r) / np.maximum(gaussian_filter(dolu, r), 1e-3); gur = np.sqrt(ks((lum - ks(lum, 1.5)) ** 2, 7)); gen = 1 + 3.5 * np.clip((gur - .14) / .3, 0, 1)   # ham ışık ne kadar gürültülüyse (dolaylı lamba ışığı) yumuşatma o kadar geniş
    for r, sg in ((1, .55), (2, .32), (4, .22), (8, .16)):   # kılavuz: hafif yumuşatılmış parlaklık. Gürültüyü siler, gölge kenarını korur
        gv = gaussian_filter(a.mean(-1) * dolu, 1.1 if r < 4 else 1.6) / np.maximum(gaussian_filter(dolu, 1.1 if r < 4 else 1.6), 1e-3); lum = np.log(gv + .02); num = np.zeros_like(a); den = np.zeros_like(lum)
        for dy, dx in K5: s = (dy * r, dx * r); w = np.exp(-((np.roll(lum, s, (0, 1)) - lum) / (sg * gen)) ** 2 - (dx * dx + dy * dy) / 5) * np.roll(dolu, s, (0, 1)) * (1 if ada is None else np.roll(ada, s, (0, 1)) == ada); num += np.roll(a, s, (0, 1)) * w[..., None]; den += w
        a = np.where(den[..., None] > 1e-4, num / np.maximum(den, 1e-4)[..., None], a)
    L = a.mean(-1, keepdims=True); a = a / (L + 1e-6) * (np.clip(L, 0, None) ** .70) * 1.12; a = np.where(a > 1.1, 1.1 + .6 * (1 - np.exp(-(a - 1.1) / .6)), a); a = np.clip(a / SCALE, 0, 1)
    Image.fromarray((np.where(a <= .0031308, a * 12.92, 1.055 * a ** (1 / 2.4) - .055) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{ad}-isik.webp', quality=82, method=4)
def glb(ad): os.path.exists(f'{SRC}/{ad}.glb') and subprocess.run(['npx', '--yes', '@gltf-transform/cli@4', 'meshopt', f'{SRC}/{ad}.glb', f'{OUT}/{ad}.glb', '--quantize-texcoord', '16', '--quantize-position', '16', '--quantize-color', '8'], check=True, stdout=subprocess.DEVNULL)
def tarama(ad):
    im = Image.open(f'{SRC}/{ad}.png').convert('RGB'); k = J.get('tarama_renk', {}).get(ad)
    if k:   # (hedef renk, oran, parlaklık): gölgede mavi, güneşte sarı kaymış fotoğraf rengini taşın rengine çeker
        a = np.asarray(im, np.float32) / 255; h = np.array([int(k[0][i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32); L = a.mean(-1, keepdims=True); a = np.clip((a * (1 - k[1]) + L * h / h.mean() * k[1]) * k[2], 0, 1); im = Image.fromarray((a * 255 + .5).astype(np.uint8))
    acik = J.get('tarama_acik', 0)                                                          # parlaklığı bu değerin altında kalan simsiyah gölgeler toprak rengine çekilir
    if acik:
        a = np.asarray(im).astype(np.float32) / 255; l = a.mean(2); o = gaussian_filter(l, 2.5); w = np.clip((acik - o) / (acik * .5), 0, .85)[..., None]; a = a * (1 - w) + np.array([.42, .34, .25]) * (.6 + .4 * np.clip(l / np.maximum(o, .02), .3, 2))[..., None] * w; im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
    for e, k in (('', 1), ('-kucuk', 2)): im.resize((im.width // k, im.height // k), Image.LANCZOS).save(f'{OUT}/{ad}{e}.webp', quality=80, method=4)
is_ = [(isik, a) for a in J['isikli']] if MOD == 'isik' else [] if MOD == 'nav' else [(isik, a) for a in J['isikli']] + [(glb, a) for a in J['isikli']] + [(tarama, a) for a in J['tarama']] + [(glb, a) for a in J['tarama']]; is_ += [] if MOD == 'isik' else [(glb, a) for a in J['uzak']] + ([(glb, 'arazi')] if J['arazi'] else [])
with ThreadPoolExecutor(3) as p: list(p.map(lambda q: q[0](q[1]), is_))
Image.fromarray((np.load(f'{SRC}/kroki.npy') * 255 + .5).astype(np.uint8)).save(f'{OUT}/kroki.webp', quality=82)
for f in ('nav.bin', 'serp.bin', 'yer.json'): os.path.exists(f'{SRC}/{f}') and shutil.copy(f'{SRC}/{f}', OUT)
for f in os.listdir(SRC):
    if f.endswith('.webp'): shutil.copy(f'{SRC}/{f}', OUT)
print(AD, sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT)) // 1024, 'KB', sorted(os.listdir(OUT)))
