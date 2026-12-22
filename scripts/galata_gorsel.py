#!/usr/bin/env python3
"""Kule katlarındaki temsilî gravür ve eski fotoğraflar: oyundaki kulenin ve şehrin görüntüsünden (scripts/kaynak/galata-kule-resim.jpg, manzara.jpg) üretilir.
Kullanım: python3 scripts/galata_gorsel.py [katlar klasörü]   (numpy, Pillow) → eser/*.webp"""
import sys
import numpy as np
from PIL import Image
K = sys.argv[1] if len(sys.argv) > 1 else 'public/galata-kulesi/katlar'
rng = np.random.default_rng(1348)
kaynak = {k: Image.open(f'{p}').convert('RGB') for k, p in (('manzara', f'{K}/manzara.jpg'), ('kule', 'scripts/kaynak/galata-kule-resim.jpg'))}


def kes(src, x, y, w, h, W, H):
    a = np.asarray(kaynak[src].crop((x, y, x + w, y + h)).resize((W, H), Image.LANCZOS), np.float32) / 255
    return a, *np.mgrid[0:H, 0:W].astype(np.float32)


def yaz(ad, a, q=82): Image.fromarray((np.clip(a, 0, 255)).astype(np.uint8)).save(f'{K}/eser/{ad}.webp', quality=q, method=6)


def gravur(ad, src, kutu, W, H):
    """Tek renk sepya; açıklığa göre kalınlaşan tarama, kenar çizgisi, solan gökyüzü"""
    a, y, x = kes(src, *kutu, W, H); L = a @ np.array([.35, .5, .15], np.float32)
    e = np.clip((np.abs(L - np.roll(L, -2, 1)) + np.abs(L - np.roll(L, -2, 0))) * 3.2, 0, 1); e[:, -2:] = 0; e[-2:] = 0
    dalga = .5 + .5 * np.sin((y + np.sin(x * .02) * 2.2) * 1.15); t = np.where(dalga > np.minimum(.98, L * 1.25 + .18), .55, 0); c = np.where((L < .32) & (np.sin((x + y) * .9) > .35), .3, 0)
    k = np.minimum(.88, e * .8 + t + c + (1 - L) * .16)[..., None]; o = np.array([226, 212, 184], np.float32) - k * np.array([172, 172, 156], np.float32)
    g = np.clip(1 - y / (H * .3), 0, 1)[..., None]; yaz(ad, o * (1 - g) + np.array([230, 223, 208], np.float32) * g, 55)


def foto(ad, src, kutu, W, H):
    """Eski siyah-beyaz fotoğraf: gren, kenar kararması, sıcak ton"""
    a, y, x = kes(src, *kutu, W, H); L = a @ np.array([.3, .55, .15], np.float32); v = 1 - .38 * (np.hypot(x / W - .5, y / H - .5) * 1.35) ** 2
    l = (L ** 1.15 * v * 215 + 18 + rng.uniform(-9, 9, L.shape))[..., None]; yaz(ad, l * np.array([1.02, .96, .86], np.float32) + np.array([6, 3, 0], np.float32))


gravur('gravur', 'manzara', (930, 70, 1190, 715), 2048, 1230); gravur('liman', 'manzara', (1290, 90, 330, 516), 640, 1000); gravur('sepya', 'manzara', (180, 130, 600, 448), 1024, 764)
for ad, kutu, W, H in (('comidas', (20, 0, 408, 718), 512, 900), ('lemaitre', (512, 0, 468, 718), 512, 787), ('spry', (80, 60, 300, 560), 384, 716), ('isaac', (1560, 30, 330, 684), 384, 796), ('amicis', (2060, 10, 1000, 694), 900, 624), ('dunn', (2400, 160, 660, 424), 700, 450)): gravur(ad, 'kule', kutu, W, H)
for ad, kutu, W, H in (('foto1', (1024, 0, 463, 720), 720, 1120), ('foto2', (2230, 0, 528, 720), 660, 900), ('foto3', (1536, 40, 512, 623), 740, 900), ('foto4', (532, 0, 446, 720), 620, 1000)): foto(ad, 'kule', kutu, W, H)
