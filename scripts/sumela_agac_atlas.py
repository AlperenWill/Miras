"""Ağaç görsellerini tek atlasta toplar: python scripts/sumela_agac_atlas.py KLASÖR (sumela_agac_model.py çıktısı)."""
import sys, numpy as np
from PIL import Image
S=sys.argv[1]; n=512; W=Image.new('RGBA',(n*4,n*2))
for i in range(8): W.paste(Image.open(f'{S}/t{i}.png').resize((n,n)),((i%4)*n,(i//4)*n))
def tasir(im):   # saydam yerlere komşu rengi taşı: kenarda koyu/açık hale olmasın
    from scipy.ndimage import distance_transform_edt as E
    a=np.asarray(im).copy(); m=a[...,3]>90; j=E(~m,return_distances=False,return_indices=True); a[...,:3]=a[...,:3][j[0],j[1]]; return Image.fromarray(a)
tasir(W).save(f'{S}/orman-atlas.webp',quality=86,method=6,exact=True)
for x in ('dal','egrelti'): tasir(Image.open(f'{S}/{x}.png').convert('RGBA')).save(f'{S}/{x}.webp',quality=88,method=6,exact=True)
bg=Image.new('RGBA',(n*4,n*3),(190,205,215,255)); bg.alpha_composite(W,(0,0))
for k,x in enumerate(('dal','egrelti')): bg.alpha_composite(Image.open(f'{S}/{x}.png').convert('RGBA').resize((n,n)),(k*n,2*n))
bg.convert('RGB').resize((1536,1152)).save(f'{S}/pafta.png')
