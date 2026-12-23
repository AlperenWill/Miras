"""Ortak ağaç ve ot atlası: public/yer/doku/agac.webp (4 × 4) ve ot.webp (4 × 1).
Çalıştırma: python scripts/yer_agac_atlas.py YENI_KLASOR   (yer_agac_model.py çıktısı; ilk 8 tür public/sumela/orman-atlas.webp içindedir)
Türler: 0-3 ladin, 4-5 kayın, 6 genç ladin, 7 çalı, 8-9 kavak, 10 karaçam, 11 yuvarlak ağaç, 12 meşe, 13 söğüt, 14 servi, 15 kuru çalı; otlar: eğrelti, ot, kuru ot, çiçekli ot"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as E
B = sys.argv[1]; L8 = Image.open('public/sumela/orman-atlas.webp').convert('RGBA'); n = 512; ac = lambda f, s=n: Image.open(f).convert('RGBA').resize((s, s), Image.LANCZOS)
def tasir(im): a = np.asarray(im).copy(); m = a[..., 3] > 90; j = E(~m, return_distances=False, return_indices=True); a[..., :3] = a[..., :3][j[0], j[1]]; return Image.fromarray(a)
W = Image.new('RGBA', (n * 4, n * 4)); W.paste(L8, (0, 0)); [W.paste(ac(f'{B}/t{i}.png'), (i % 4 * n, i // 4 * n)) for i in range(8, 16)]; tasir(W).save('public/yer/doku/agac.webp', quality=84, method=6, exact=True)
W = Image.new('RGBA', (n * 4, n)); [W.paste(ac(f), (i * n, 0)) for i, f in enumerate(('public/sumela/egrelti.webp', f'{B}/ot1.png', f'{B}/ot2.png', f'{B}/ot3.png'))]; tasir(W).resize((1536, 384), Image.LANCZOS).save('public/yer/doku/ot.webp', quality=84, method=6, exact=True)
