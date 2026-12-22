"""Keçi Burcu'nun gerçek tuğla tonozundan döşenebilir doku (Dosseman, "Interior 3755", CC BY-SA 4.0).
python -I scripts/diyarbakir/tugla.py <i3755 1920px> <çıktı klasörü>"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
i = Image.open(sys.argv[1]).convert('RGB'); s = i.width / 760
a = np.asarray(i.crop([int(v * s) for v in (60, 292, 222, 430)]).rotate(90, expand=True)).astype(float) / 255   # sıralar yatay olur
l = a.mean(2); a *= (l.mean() / gaussian_filter(l, 60, mode='nearest'))[..., None]
def close(F, ov, lo):   # eni en uyumlu periyotta kapatır, geçişi yumuşatır
    g = F.mean(2); n = F.shape[1]; P = min(range(lo, n - ov), key=lambda P: ((g[:, P:P + ov] - g[:, :ov]) ** 2).mean()); t = np.linspace(0, 1, ov)[None, :, None]; o = F[:, :P].copy(); o[:, :ov] = F[:, P:P + ov] * (1 - t) + F[:, :ov] * t; return o
a = close(a, 40, int(a.shape[1] * .7)); a = close(a.transpose(1, 0, 2), 14, int(a.shape[0] * .7)).transpose(1, 0, 2); print(a.shape)
Image.fromarray((np.clip(a * 1.12, 0, 1) * 255).astype('uint8')).resize((768, 768), Image.LANCZOS).save(f'{sys.argv[2]}/tugla.webp', quality=84)
