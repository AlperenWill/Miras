"""Yaprak kümesi (ambientCG LeafSet014/024, CC0), çim yaprağı kartı ve demir kapı dokusu (Dosseman, CC BY-SA 4.0).
python -I scripts/diyarbakir/bitki.py <leaf klasörü> <B7961.jpg> <çıktı>"""
import sys, math, random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps
import numpy as np
leaf, kapi, out = sys.argv[1:4]; random.seed(7)
def cut(i, nx, ny):
    c = Image.open(f'{leaf}/{i}/LeafSet{i}_1K-JPG_Color.jpg').convert('RGB'); o = Image.open(f'{leaf}/{i}/LeafSet{i}_1K-JPG_Opacity.jpg').convert('L').resize(c.size)
    g = np.asarray(c).astype(float); l = g.mean(2, keepdims=True); m = (np.asarray(o) > 128)[..., None]; mu = (l * m).sum() / m.sum()
    g = (l * 0.65 + g * 0.35) / mu * 200; c = Image.fromarray(np.clip(g, 0, 255).astype('uint8')); c.putalpha(o); w, h = c.size[0] // nx, c.size[1] // ny
    r = []
    for y in range(ny):
        for x in range(nx):
            q = c.crop((x * w, y * h, (x + 1) * w, (y + 1) * h)); b = q.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()
            if b: r.append(q.crop(b))
    return r
L = cut('014', 3, 2) + cut('024', 3, 3); W = 1024; T = Image.new('RGBA', (W, W), (170, 178, 150, 0)); D = ImageDraw.Draw(T); C = (W * .53, W * .47)
tw = []
for k in range(13):
    a = k / 13 * 6.283 + random.random() * .5; x, y = C; a0 = a
    for s in range(6): nx, ny = x + math.cos(a0) * W * .066, y + math.sin(a0) * W * .066; D.line([x, y, nx, ny], fill=(120, 105, 85, 255), width=9 - s); x, y = nx, ny; a0 += (random.random() - .5) * .6; tw.append((x, y, a0, s))
for n in range(3):
    for (x, y, a, s) in tw:
        for e in (-1, 1, -1.6):
            q = random.choice(L); h = W * (.062 + random.random() * .034); q = q.resize((max(1, int(h * q.width / q.height)), int(h))); q = ImageEnhance.Brightness(q).enhance((.62, .85, 1.1)[n] * (.85 + random.random() * .3))
            b = a + e * (.5 + random.random() * .8); P = Image.new('RGBA', (int(h * 2.4),) * 2, (0, 0, 0, 0)); P.paste(q, (P.width // 2 - q.width // 2, P.height // 2 - q.height)); P = P.rotate(-math.degrees(b) - 90, resample=Image.BICUBIC)
            jx, jy = x + (random.random() - .5) * 74, y + (random.random() - .5) * 74; T.alpha_composite(P, (int(min(max(jx - P.width / 2, 0), W - P.width)), int(min(max(jy - P.height / 2, 0), W - P.height))))
a = np.asarray(T).copy(); m = a[..., 3] > 100; mean = a[m][:, :3].mean(0); bg = np.asarray(Image.fromarray(np.where(m[..., None], a[..., :3], mean).astype('uint8')).filter(ImageFilter.GaussianBlur(10))); a[..., :3] = np.where(m[..., None], a[..., :3], bg)
a[-110:, :110] = (221, 221, 221, 255); a[-110:, 110:130, 3] = 0
Image.fromarray(a).resize((512, 512), Image.LANCZOS).save(f'{out}/yaprak.webp', quality=86); print('yaprak', m.mean())
# çim kartı: ince, uçları sivri yapraklar
G = Image.new('RGBA', (1024, 512), (150, 150, 120, 0)); D = ImageDraw.Draw(G)
for i in range(230):
    x = 30 + random.random() * 964; h = 130 + random.random() ** 1.5 * 350; lean = (random.random() - .5) * 170; w = 5 + random.random() * 6; v = .55 + random.random() * .5; P = []; R = []
    for k in range(9): t = k / 8; c = x + lean * t * t; y = 512 - h * t; q = w * (1 - t) ** .8; P.append((c - q, y)); R.append((c + q, y))
    D.polygon(P + R[::-1], fill=tuple(int(255 * v * z) for z in (.86, .88, .7)) + (255,))
b = np.asarray(G).copy(); m = b[..., 3] > 128; b[~m, :3] = (120, 122, 98); y = np.linspace(1.12, .5, 512)[:, None, None]; b[..., :3] = np.clip(b[..., :3] * y, 0, 255); Image.fromarray(b).resize((512, 256), Image.LANCZOS).save(f'{out}/ot.webp', quality=86)
# demir kaplı kanat: gerçek fotoğraftan, dikey bantlar ve nallar
k = Image.open(kapi).convert('RGB'); s = k.width / 500; Q = [(38, 0), (52, 600), (430, 600), (424, 0)]; k = k.transform((512, 900), Image.QUAD, [v * s for p in Q for v in p], Image.BICUBIC); a = np.asarray(k).astype(float); lo = np.asarray(k.convert('L').filter(ImageFilter.GaussianBlur(90)))[..., None]; a = a * (.5 + .5 * 95 / np.maximum(lo, 30)); k = Image.fromarray(np.clip(a, 0, 255).astype('uint8')).crop((0, 0, 512, 580)); f = Image.new('RGB', (512, 1160)); f.paste(k, (0, 580)); f.paste(k, (0, 0)); f.save(f'{out}/kapi-demir.webp', quality=85)
