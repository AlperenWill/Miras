"""Merdivenin iki yanındaki kabartmalar: Commons fotoğraflarını duvar düzlemine doğrultur, kenarlarını duvar taşına eritir.
Kaynak: Başkomutanlık Meydan Muharebesi Rölyefi.jpg (Ail Subway, CC BY-SA 4.0) ve
        Sakarya Meydan Muharebesi Rölyefi 2026-06-02 12.54.05 1790843699.JPG (Commons; lisans docs/anitkabir.md)
Çalıştırma: python3 scripts/blender/kabartma.py <baskomutan.jpg> <sakarya.jpg 1920 px> public/anitkabir"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
bas, sak, out = sys.argv[1:4]
W, H = 1536, 660                       # 14,4 × 6,2 m duvar yüzü
GOLD = np.array([206, 176, 128]) / 255   # duvar taşının ortalaması
def coeffs(dst, src):
    A = []
    for (x, y), (u, v) in zip(dst, src): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
    return np.linalg.solve(np.array(A, float), np.array(src, float).ravel())
def finish(im, mask, name):
    a = np.asarray(im.convert('RGB'), float) / 255
    lum = a.mean(-1, keepdims=True); low = np.asarray(Image.fromarray((lum[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(120)), float)[..., None] / 255
    k = np.clip((lum / np.maximum(low, 0.05)) ** 1.1, 0.2, 1.45)          # fotoğrafın genel ışık farkını at, yontu gölgesini koru
    col = np.clip(GOLD * k * (0.7 + 0.3 * a / np.maximum(lum, 0.05) / (a / np.maximum(lum, 0.05)).mean((0, 1))), 0, 1)
    al = mask.filter(ImageFilter.GaussianBlur(16))
    Image.fromarray(np.dstack([(col * 255).astype(np.uint8), np.asarray(al)]), 'RGBA').save(f'{out}/{name}.webp', quality=82, method=6)
def frame():
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).rectangle([26, 26, W - 26, H - 26], fill=255); return m
finish(Image.open(bas).convert('RGB').resize((W, H), Image.LANCZOS), frame(), 'kabartma-baskomutan')
s = Image.open(sak).convert('RGB'); f = s.width / 1000
quad = [(150, 388), (975, 318), (975, 592), (150, 566)]                   # duvar yüzünün köşeleri (1000 px genişlikte)
C = coeffs([(0, 0), (W, 0), (W, H), (0, H)], [(x * f, y * f) for x, y in quad])
im = s.transform((W, H), Image.PERSPECTIVE, C, Image.BICUBIC)
# fotoğrafta merdivenin ve önündeki eşyanın örttüğü alt sol köşe duvar taşına bırakılır
inv = np.linalg.inv(np.append(C, 1).reshape(3, 3))
def to_dst(p): v = inv @ np.array([p[0] * f, p[1] * f, 1]); return (v[0] / v[2], v[1] / v[2])
m = frame(); ImageDraw.Draw(m).polygon([(-50, H + 50)] + [to_dst(p) for p in ((140, 436), (205, 470), (300, 508), (388, 522), (428, 526), (430, 580))] + [(to_dst((430, 580))[0], H + 50)], fill=0)
ImageDraw.Draw(m).polygon([(W * 0.8, H + 9), (W * 0.86, H * 0.93), (W + 9, H * 0.84), (W + 9, H + 9)], fill=0)   # sağ alttaki kordon
finish(im, m, 'kabartma-sakarya')
