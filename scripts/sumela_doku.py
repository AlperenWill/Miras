#!/usr/bin/env python3
"""Sümela dokuları: döşenebilir taş, kesme taş, döşeme, ahşap, kiremit, sıva ve kaya; ayrıca fresklerin yıpranması (dökülen sıva, solma, kazıntı).
Çalıştırma: python scripts/sumela_doku.py KAYNAK CIKTI      KAYNAK: fresk-dis.png, fresk-ic.png (sumela_fresk.cjs), kaya-on.png (taramanın önden görüntüsü)"""
import os, sys
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float) / 255
sm = lambda a, b, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a) / (b - a), 0, 1))

def fbm(h, w, s, taban=4, okt=6, k=.5, ax=(1, 1)):
    """Döşenebilir gürültü, ortalama 0, yaklaşık ±1"""
    r = np.random.default_rng(s); o = np.zeros((h, w)); a = 1; t = 0
    for i in range(okt):
        ny, nx = max(1, int(taban * ax[0] * 2 ** i)), max(1, int(taban * ax[1] * 2 ** i))
        if ny > h or nx > w: break
        g = r.standard_normal((ny, nx)); yy, xx = np.mgrid[0:h, 0:w]; o += a * map_coordinates(g, [yy * ny / h, xx * nx / w], order=3 if ny * nx < 1e5 else 1, mode='grid-wrap'); t += a * a; a *= k
    return o / np.sqrt(t)
def isik(z, guc):
    """Yükseklikten üstten gelen yumuşak ışık"""
    dy = np.roll(z, -1, 0) - np.roll(z, 1, 0); dx = np.roll(z, -1, 1) - np.roll(z, 1, 1); return np.clip(1 + guc * (dy * .8 + dx * .35), .45, 1.5)
def kaydet(ad, c, q=84): Image.fromarray((np.clip(c, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{ad}.webp', quality=q, method=6); print(ad, c.shape[:2], os.path.getsize(f'{OUT}/{ad}.webp') // 1024, 'KB', flush=True)

def moloz(ad, n, renk, harc, m=3.0, S=1024, ax=1.55, tohum=3, aralik=.012):
    """Moloz taş duvar: yatık, köşeleri yuvarlanmış taşlar, geniş açık harç"""
    r = np.random.default_rng(tohum); P = r.random((n, 2)); L = np.array([1, 1 / ax])
    for _ in range(3):                                                   # gevşet: birbirine çok yakın taş kalmasın
        t = cKDTree(P * L, boxsize=L); d, i = t.query(P * L, k=2); v = P * L - (P * L)[i[:, 1]]; v -= L * np.round(v / L); P = (P + (v / (d[:, 1:] + 1e-9) * .22 * np.sqrt(1 / n / ax)) / L) % 1
    yy, xx = np.mgrid[0:S, 0:S] / S; w = np.stack([(yy + .006 * fbm(S, S, tohum + 1, 9, 4)) % 1, (xx + .006 * fbm(S, S, tohum + 2, 9, 4)) % 1], -1).reshape(-1, 2)[:, [1, 0]]
    # x yönünde uzun taş: y uzaklığını büyüt
    LL = np.array([1, ax]); Q = P * LL; t = cKDTree(Q % LL, boxsize=LL); d, i = t.query((w * LL) % LL, k=2); e = ((d[:, 1] - d[:, 0]) * .5).reshape(S, S); k = i[:, 0].reshape(S, S)
    ic = sm(aralik * .55, aralik * 1.7, e + .0035 * fbm(S, S, tohum + 3, 24, 3)); z = ic * (.5 + .5 * sm(0, .03, e)) * (.8 + .4 * r.random(n)[k]) + .06 * fbm(S, S, tohum + 4, 20, 5, .65) * ic
    pal = np.array([hexa(h) for h in renk]); c = pal[r.integers(0, len(pal), n)] * (.86 + .28 * r.random((n, 1))); c = c[k] * (1 + .13 * fbm(S, S, tohum + 5, 14, 6, .7))[..., None] * (1 + .05 * fbm(S, S, tohum + 6, 90, 2))[..., None]
    h = hexa(harc) * (1 + .07 * fbm(S, S, tohum + 7, 40, 4, .7))[..., None]; c = h * (1 - ic[..., None]) + c * ic[..., None]; golge = 1 - .33 * np.exp(-((e - aralik * .9) / (aralik * .55)) ** 2); lek = 1 + .08 * fbm(S, S, tohum + 8, 2, 4)
    kaydet(ad, c * (isik(gaussian_filter(z, 1.1, mode='wrap'), 2.6) * golge * lek)[..., None])

def bloklar(ad, siralar, en, renk, derz, S=1024, tohum=5, pay=.0035, kir=.1, yuvar=.006, guc=2.2, puruz=.1, W=None):
    """Sıralı bloklar (kesme taş, döşeme)"""
    W = W or S; r = np.random.default_rng(tohum); y = np.cumsum([0] + list(siralar)); y = y / y[-1]; yy, xx = np.mgrid[0:S, 0:W]; yy = yy / S; xx = xx / W; asp = W / S; c = np.zeros((S, W, 3)); e = np.zeros((S, W)); pal = np.array([hexa(h) for h in renk]); n1 = fbm(S, W, tohum + 1, 12, 6, .65); n2 = fbm(S, W, tohum + 2, 3, 5)
    for j in range(len(siralar)):
        m = (yy >= y[j]) & (yy < y[j + 1]); k = []; t = 0
        while t < 1: k.append(r.uniform(*en)); t += k[-1]
        x = np.cumsum([0] + k); x = x / x[-1]; o = r.random(); u = (xx[m] + o) % 1; i = np.clip(np.searchsorted(x, u, 'right') - 1, 0, len(k) - 1); col = pal[r.integers(0, len(pal), len(k))] * (.9 + .2 * r.random((len(k), 1))); c[m] = col[i]; e[m] = np.minimum(np.minimum(u - x[i], x[i + 1] - u) * asp, np.minimum(yy[m] - y[j], y[j + 1] - yy[m]))
    e = e + .0016 * fbm(S, W, tohum + 3, 40, 3); ic = sm(pay * .5, pay * 1.3, e); z = sm(0, yuvar, e) * .5 + .05 * n1; c = c * (1 + puruz * n1 + kir * n2)[..., None]; c = hexa(derz) * (1 + .1 * n1[..., None]) * (1 - ic[..., None]) + c * ic[..., None]
    kaydet(ad, c * (isik(gaussian_filter(z, .8, mode='wrap'), guc) * (1 - .25 * np.exp(-(e / (pay * 2)) ** 2)))[..., None])

# ---- freskler: solma, dökülen sıva, kazıntı
def yipran(ad, tohum, guc, alt=None, tavan=None, q=80):
    a = np.asarray(Image.open(f'{SRC}/fresk-{ad}.png').convert('RGB'), np.float32) / 255; h, w = a.shape[:2]; hh, ww = h // 2, w // 2; up = lambda f: np.asarray(Image.fromarray(f.astype(np.float32)).resize((w, h), Image.BICUBIC)); N = lambda s, t, o=6, k=.55, ax=(1, 1): up(fbm(hh, ww, s, t, o, k, ax))
    gri = a.mean(-1, keepdims=True); a = gri + (a - gri) * .74; a = a * .86 + .055; yy = np.mgrid[0:h, 0:w][0] / h
    a *= (1 + .16 * N(tohum, 5))[..., None]; a *= (1 + .10 * N(tohum + 1, 40, 5, .8))[..., None]; so = sm(.3, 1.7, N(tohum + 2, 3)); a = a * (1 - .38 * so[..., None]) + np.array([.60, .56, .48]) * (.38 * so[..., None])            # solma, tuz lekesi
    kur = sm(1.0, 1.9, N(tohum + 3, 7, 6, .6, (.35, 2.2))); a *= (1 - .34 * kur)[..., None]                                                                        # su izi, is
    esik = np.full((h, w), guc)
    if alt is not None: esik -= alt * sm(.55, 1, yy)
    f = N(tohum + 4, 7, 8, .6) + .16 * N(tohum + 5, 60, 3); d = f - esik; dok = sm(0, .035, d); kenar = np.exp(-((d + .02) / .045) ** 2); siva = np.array([.80, .755, .665]) * (1 + .055 * N(tohum + 6, 30, 5, .7) - .07 * sm(.35, .9, d))[..., None]
    tas = sm(.62, .7, d + .06 * N(tohum + 7, 40, 3)); siva = siva * (1 - tas[..., None]) + np.array([.52, .485, .43]) * (1 + .15 * N(tohum + 8, 22, 5, .7))[..., None] * tas[..., None]
    a = a * (1 - .3 * kenar[..., None]); a = a * (1 - dok[..., None]) + siva * dok[..., None]
    nk = N(tohum + 9, 70, 3, .7); cek = sm(1.55, 1.75, nk); a = a * (1 - cek[..., None] * .8) + np.array([.78, .73, .64]) * cek[..., None] * .8                                                 # küçük çekiç izleri
    kaydet(f'fresk-{ad}', a[:, :4096], q)

# ---- işler (her biri ayrı süreçte)
def is_moloz():
    moloz('moloz', 330, ['#a89a80', '#b5a588', '#9a8f7c', '#a59a88', '#94806a', '#bfb197', '#ad9c7e', '#8b8276', '#b8a98e'], '#cfc2a8', ax=2.0, tohum=11, aralik=.009)
def is_koyutas():
    moloz('koyutas', 230, ['#8a8274', '#978c78', '#7a746b', '#9d9079', '#80705f', '#a59a83'], '#b9ad94', ax=1.8, tohum=31, aralik=.009)
def is_kesme():
    bloklar('kesme', [.3, .26, .34, .28, .32, .26, .34, .3], (.13, .3), ['#d8c7a2', '#cdb88f', '#e0d3b4', '#c4a87c', '#d3c3a4', '#b9a78c', '#dccaa8', '#bd9871', '#b8b0a0'], '#a99b80', tohum=6)
def is_doseme():
    bloklar('doseme', [.42, .36, .46, .38, .42, .36], (.16, .4), ['#9f9a90', '#aaa49a', '#948f87', '#b1aa9d', '#8b8780'], '#6e685e', tohum=9, pay=.0026, kir=.09, guc=1.5, puruz=.07)
def is_ahsap():
    # ahşap: dik tahtalar
    S = 1024; r = np.random.default_rng(4); xx = np.mgrid[0:S, 0:S][1] / S; k = np.floor(xx * 8).astype(int); u = xx * 8 - k; kay = r.integers(0, S, 8); lif = fbm(S, S, 40, 3, 7, .75, (1, 14)); lif = np.stack([np.roll(lif[:, x], kay[k[0, x]]) for x in range(S)], 1); c = np.array([hexa(h) for h in ['#8a5430', '#955c34', '#7c4a2a', '#8f5a38', '#a0683c', '#844e2d', '#91603a', '#7a4b2f']])[k] * (1 + .16 * lif)[..., None]; e = np.minimum(u, 1 - u); kaydet('ahsap', c * (1 - .6 * np.exp(-(e / .035) ** 2))[..., None])
def is_kiremit():
    S = 1024; # kiremit: alaturka, 8 oluk × 5 sıra (1,6 × 1,75 m)
    yy, xx = np.mgrid[0:S, 0:S] / S; j = np.floor(yy * 5).astype(int); v = yy * 5 - j; k = np.floor(xx * 8).astype(int); u = (xx * 8 - k) * 2 - 1; kub = np.sqrt(np.clip(1 - (u / .72) ** 2, 0, 1)); ust = kub > 0; r = np.random.default_rng(8); ton = r.random((5, 8)); pal = np.array([hexa(h) for h in ['#a3563f', '#95493a', '#ab654d', '#87463a', '#a25c46', '#7d4539']])[r.integers(0, 6, (5, 8))]; c = pal[j, k] * (.85 + .3 * ton[j, k])[..., None]
    g = np.where(ust, .55 + .5 * kub * (1 - .35 * u), .34); g *= 1 - .45 * np.exp(-(((1 - v) if True else v) / .06) ** 2) * ust; g *= 1 + .12 * sm(0, .5, v); kaydet('kiremit', c * (g * (1 + .13 * fbm(S, S, 50, 8, 6, .7)))[..., None])
def is_siva():
    S = 1024; n = fbm(S, S, 60, 3, 7, .6); kaydet('siva', hexa('#e3dccb') * (1 + .045 * n + .03 * fbm(S, S, 61, 30, 4, .7))[..., None] * (1 - .13 * sm(.9, 1.8, fbm(S, S, 62, 5, 5)))[..., None])
def is_toprak():
    S = 1024; kaydet('toprak', hexa('#7a6a50') * (1 + .16 * fbm(S, S, 70, 6, 7, .75))[..., None] * (1 - .16 * sm(.2, 1.4, fbm(S, S, 71, 34, 4)) + .16 * sm(.8, 1.8, fbm(S, S, 72, 90, 2)))[..., None])
def is_kaya():
    # kaya: taramanın üst kayalığının önden görüntüsü (12 × 12 m); geniş ton farkı düzlenir, kenarlar yarım kaydırılıp karıştırılır, ortalama 0,5'e çekilir (renk köşe renginden gelir)
    a = np.asarray(Image.open(f'{SRC}/kaya-on.png').convert('RGB'), np.float32)[:1080, 330:1410] / 255; a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS), np.float32) / 255
    g = np.stack([gaussian_filter(a[..., i], 110, mode='reflect') for i in range(3)], -1); a = a / g; b = np.roll(a, (512, 512), (0, 1)); yy, xx = np.mgrid[0:1024, 0:1024] / 1024; e = np.minimum(np.minimum(xx, 1 - xx), np.minimum(yy, 1 - yy)); w = sm(.04, .2, e + .02 * fbm(1024, 1024, 80, 6, 5))[..., None]
    c = a * w + b * (1 - w); c = c / c.mean((0, 1)); c = c.mean(-1, keepdims=True) * .6 + c * .4; kaydet('kaya', (1 + (c - 1) * .8) * .46, 80)
def is_dis():
    yipran('dis', 101, 1.3, .55); im = Image.open(f'{OUT}/fresk-dis.webp'); im.resize((2048, im.height * 2048 // im.width), Image.LANCZOS).save(f'{OUT}/fresk-dis-kucuk.webp', quality=80, method=6)
def is_ic():
    yipran('ic', 201, 1.62); im = Image.open(f'{OUT}/fresk-ic.webp'); im.resize((2048, im.height * 2048 // im.width), Image.LANCZOS).save(f'{OUT}/fresk-ic-kucuk.webp', quality=80, method=6)
if __name__ == '__main__':
    from multiprocessing import Process
    isler = [v for k, v in list(globals().items()) if k.startswith('is_') and (len(sys.argv) < 4 or k[3:] in sys.argv[3].split(','))]; ps = [Process(target=f) for f in isler]
    for i in range(0, len(ps), 4): [q.start() for q in ps[i:i + 4]]; [q.join() for q in ps[i:i + 4]]
