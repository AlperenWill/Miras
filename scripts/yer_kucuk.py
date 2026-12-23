#!/usr/bin/env python3
"""public/yer içindeki ışık haritalarının ve ortak dokuların yarı boy kopyasını (-kucuk.webp) yazar: düşük kalitede ekran kartı belleği ve indirme dörtte bire iner.
yer_paket.py ya da yer_doku.py sonrasında çalıştırılır: python scripts/yer_kucuk.py [yer]"""
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
def kucult(f):
    im = Image.open(f); im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f[:-5] + '-kucuk.webp', quality=84, method=4)
yer = sys.argv[1] if len(sys.argv) > 1 else '*'
L = [f for f in glob.glob(f'public/yer/{yer}/*.webp') if not f.endswith('-kucuk.webp') and (f.endswith('-isik.webp') or '/doku/' in f)]
with ThreadPoolExecutor(os.cpu_count()) as p: list(p.map(kucult, L))
print(len(L), 'dosya', sum(os.path.getsize(f[:-5] + '-kucuk.webp') for f in L) // 1024, 'KB (asılları', sum(map(os.path.getsize, L)) // 1024, 'KB)')
