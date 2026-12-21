"""Anıtkabir dokuları: referans fotoğraflardaki yüzeylere göre döşenebilir (tileable) albedo / normal / pürüz dokuları.
Saf numpy + Pillow; Blender gerekmez. Çıktı: <out>/<ad>_c.jpg (renk), _n.jpg (normal, OpenGL), _r.jpg (pürüz).
Çalıştırma: python3 scripts/blender/textures.py build/anitkabir-tex
Her dokunun gerçek boyutu (metre) TEX_SIZE'da; Blender betiği UV'leri bu ölçüye göre verir."""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = sys.argv[1] if len(sys.argv) > 1 else 'build/anitkabir-tex'
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(1953)

def noise(n, beta=2.0, seed=None, m=None):
    """Döşenebilir 1/f^beta gürültüsü (FFT ile; kenarlar kendiliğinden sarılır). 0..1"""
    m = m or n
    r = np.random.default_rng(seed) if seed is not None else rng
    w = r.standard_normal((m, n))
    fy = np.fft.fftfreq(m)[:, None]; fx = np.fft.fftfreq(n)[None, :]
    f = np.sqrt(fx * fx + fy * fy); f[0, 0] = 1
    a = np.real(np.fft.ifft2(np.fft.fft2(w) / f ** (beta / 2)))
    a = (a - a.min()) / (a.max() - a.min() + 1e-9)
    return a

def band(n, lo, hi, seed=None, m=None):
    """Belli frekans aralığında gürültü (lo..hi döngü/doku)"""
    m = m or n
    r = np.random.default_rng(seed) if seed is not None else rng
    w = r.standard_normal((m, n))
    fy = np.fft.fftfreq(m)[:, None] * m; fx = np.fft.fftfreq(n)[None, :] * n
    f = np.sqrt(fx * fx + fy * fy)
    mask = np.exp(-((np.log(f + 1e-6) - math.log(math.sqrt(lo * hi))) ** 2) / (2 * (math.log(hi / lo) / 2) ** 2))
    a = np.real(np.fft.ifft2(np.fft.fft2(w) * mask))
    return (a - a.min()) / (a.max() - a.min() + 1e-9)

def to_img(a):
    return Image.fromarray(np.clip(a * 255 + 0.5, 0, 255).astype(np.uint8))

def normal_from_height(h, strength):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    n = np.stack([-dx, dy, np.ones_like(h)], -1)          # OpenGL (+Y yukarı); görüntü satırları aşağı doğru
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return n * 0.5 + 0.5

def save(name, col, h=None, strength=4.0, rough=None, q=88):
    to_img(col).save(f'{OUT}/{name}_c.jpg', quality=q)
    if h is not None:
        to_img(normal_from_height(h, strength)).save(f'{OUT}/{name}_n.jpg', quality=q)
    if rough is not None:
        to_img(np.repeat(rough[..., None], 3, -1)).save(f'{OUT}/{name}_r.jpg', quality=q)
    print('tex', name, col.shape)

def lerp(a, b, t):
    return a + (np.asarray(b, float) - a) * t[..., None] if np.ndim(t) else a + (np.asarray(b, float) - a) * t

def tint(base, t, *cols):
    """t (0..1) haritasını renk dizisine göre boyar"""
    cols = [np.asarray(c, float) / 255 for c in cols]
    k = len(cols) - 1
    x = np.clip(t, 0, 1) * k; i = np.minimum(x.astype(int), k - 1); f = (x - i)[..., None]
    C = np.stack(cols)
    return C[i] * (1 - f) + C[i + 1] * f

TEX_SIZE = {}

# ---------------------------------------------------------------- kesme sarı taş (fotoğraf 1, 3, 7, 9)
def ashlar(name, N=2048, size=4.0, rows=None, col_a=(201, 168, 112), col_b=(176, 140, 86), seed=1, joint_col=(222, 205, 170), rough_face=1.0, tone_amt=0.55, mid_col=(216, 188, 136)):
    """Sıralı kesme taş: her sıra farklı yükseklik, blok boyları değişken, yüzeyler kaba yontulu (fotoğraf 7'deki paye taşları)."""
    r = np.random.default_rng(seed)
    px = N / size
    rows = rows or [0.5, 0.55, 0.45, 0.6, 0.5, 0.45, 0.5, 0.45, 0.5]
    rows = np.array(rows) * size / sum(rows)
    blk = np.zeros((N, N), np.int32); dist = np.full((N, N), 99.0)
    y0 = 0.0; bid = 0
    yy, xx = np.mgrid[0:N, 0:N] / px
    for ri, hgt in enumerate(rows):
        y1 = y0 + hgt
        sel = (yy >= y0) & (yy < y1)
        # blok sınırları (döşenebilir: sıranın başında rastgele kaydırma, sarılır)
        xs = [0.0]
        while True:
            L = r.uniform(0.7, 1.5)
            if xs[-1] + L > size - 0.55: break
            xs.append(xs[-1] + L)
        off = r.uniform(0, size)
        cuts = (np.array(xs) + off) % size
        cuts.sort()
        xr = xx[sel]
        # hangi blok
        k = np.searchsorted(cuts, xr, side='right')
        k[k == len(cuts)] = 0
        blk[sel] = bid + k
        # derze uzaklık (yatay ve düşey)
        dxc = np.min(np.abs(((xr[:, None] - cuts[None, :]) + size / 2) % size - size / 2), axis=1)
        dyc = np.minimum(yy[sel] - y0, y1 - yy[sel])
        dist[sel] = np.minimum(dxc, dyc)
        bid += len(cuts); y0 = y1
    nb = bid
    bt = r.uniform(0, 1, nb)                              # blok başına ton
    bh = r.uniform(-1, 1, nb)                             # blok başına eğim (yüzey hafif şişkin/eğik)
    tone = bt[blk]
    # kaba yontu: orta + ince ölçekli kabarcıklar, keski izleri
    big = band(N, 3, 10, seed + 1); mid = band(N, 12, 40, seed + 2); fine = band(N, 60, 220, seed + 3); pits = band(N, 150, 500, seed + 4)
    chis = band(N, 30, 90, seed + 5)
    face = 0.45 * mid + 0.25 * fine + 0.2 * chis + 0.1 * big
    j = 0.012                                             # derz yarı genişliği (m)
    edge = np.clip((dist - j) / 0.05, 0, 1)               # kenarlarda yuvarlanma
    h = np.where(dist < j, 0.0, 0.6 + 0.4 * edge ** 0.5 * (0.5 + rough_face * (face - 0.5)))
    h -= (pits > 0.82) * 0.15 * rough_face
    t = np.clip(0.15 + (0.55 - tone_amt) / 2 + tone_amt * tone + 0.35 * (big - 0.5) + 0.25 * (mid - 0.5) + 0.12 * (fine - 0.5), 0, 1)
    col = tint(None, t, col_b, col_a, mid_col)
    col *= (0.92 + 0.12 * face)[..., None]
    # koyu lekeler ve kireç beyazlıkları
    stain = band(N, 4, 16, seed + 6)
    col *= (1 - 0.12 * np.clip((stain - 0.62) * 4, 0, 1))[..., None]
    jc = np.asarray(joint_col) / 255
    col = np.where((dist < j)[..., None], jc * (0.85 + 0.1 * fine[..., None]), col)
    rough = np.clip(0.78 + 0.15 * fine - 0.1 * (dist < j), 0, 1)
    save(name, col, h, 3.5, rough)
    TEX_SIZE[name] = size

# ---------------------------------------------------------------- traverten levhalar (basamak, teras, kaide üstü)
def slabs(name, N=2048, size=4.8, cols_n=4, rows_n=8, base=(226, 214, 190), var=0.06, seed=10, pitted=True, joint=0.006, jointcol=(170, 160, 140), stagger=True):
    r = np.random.default_rng(seed)
    px = N / size
    yy, xx = np.mgrid[0:N, 0:N] / px
    rh = size / rows_n
    ri = np.minimum((yy / rh).astype(int), rows_n - 1)
    off = (ri % 2) * (size / cols_n / 2) if stagger else 0
    cw = size / cols_n
    xs = (xx + off) % size
    ci = (xs / cw).astype(int)
    bid = ri * cols_n + ci
    dx = np.minimum(xs % cw, cw - xs % cw); dy = np.minimum(yy % rh, rh - yy % rh)
    dist = np.minimum(dx, dy)
    tone = r.uniform(-1, 1, rows_n * cols_n)[bid]
    b1 = band(N, 2, 8, seed + 1); b2 = band(N, 20, 80, seed + 2); b3 = band(N, 150, 600, seed + 3)
    # travertenin damarlı katmanları (yatay sıkıştırılmış gürültü)
    strata = band(N, 6, 30, seed + 4, m=N)
    strata = np.roll(strata, 0, 0)
    t = 0.5 + var * 3 * tone[..., None] * 0 + 0
    c = np.asarray(base, float) / 255
    col = c * (1 + var * tone[..., None] + 0.06 * (b1[..., None] - 0.5) + 0.05 * (b2[..., None] - 0.5) + 0.03 * (b3[..., None] - 0.5))
    col *= (1 - 0.05 * np.clip((strata - 0.6) * 3, 0, 1))[..., None]
    h = 0.7 + 0.08 * b2 + 0.05 * b3
    if pitted:
        holes = (b3 > 0.8) & (b2 > 0.5)
        col *= (1 - 0.18 * holes)[..., None]; h -= holes * 0.2
    jm = dist < joint
    col = np.where(jm[..., None], np.asarray(jointcol) / 255, col)
    h = np.where(jm, 0.3, h)
    rough = np.clip(0.6 + 0.2 * b3 + 0.2 * jm, 0, 1)
    save(name, col, h, 2.0, rough)
    TEX_SIZE[name] = size

# ---------------------------------------------------------------- mermerler
def marble(name, N=2048, size=3.0, base=(44, 50, 62), vein=(214, 220, 228), dens=1.0, seed=20, slab=(1.5, 3.0), vein_amt=0.9, rough=0.12, extra=None, aniso=0, amps=(1.0, 0.8, 0.5), stripes=0):
    """Damarlı mermer: düşük frekanslı alanın eş-yükselti çizgileri (|sin|) ince beyaz çatlak damarları verir."""
    px = N / size
    # damarlar: alanı bükülmüş (domain warp) sırt gürültüsü (ridged) — çatlak ağı gibi ince, kollara ayrılan çizgiler
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    # aniso=k: alan (x+y, k(y-x)) tamsayı eşlemesiyle örneklenir — döşenebilirlik bozulmadan damarlar verev yönde uzar
    if aniso:
        ay, ax = (yy + xx), aniso * (yy - xx)
    else:
        ay, ax = yy, xx
    def warp(a, wx, wy, amt):
        return a[(ay + wy * amt).astype(int) % N, (ax + wx * amt).astype(int) % N]
    wx = band(N, 2, 8, seed + 7) - 0.5; wy = band(N, 2, 8, seed + 8) - 0.5
    veins = np.zeros((N, N))
    for k, (lo, hi, amp, sharp) in enumerate(((3 * dens, 8 * dens, amps[0], 90), (7 * dens, 20 * dens, amps[1], 120), (16 * dens, 50 * dens, amps[2], 140))):
        r_ = band(N, lo, hi, seed + 10 + k)
        r_ = warp(r_, wx, wy, N * 0.05)
        ridge = 1 - np.abs(r_ - 0.5) * 2
        veins += amp * ridge ** sharp
    veins = np.clip(veins * (0.5 + 1.2 * band(N, 2, 6, seed + 4)), 0, 1) ** 0.8
    if stripes:
        # klasik türbülanslı mermer: verev şeritler (x+y yönünde, tamsayı sayıda → döşenebilir) türbülansla bükülür;
        # sin'in sıfırları keskin, kollara ayrılan beyaz damarlar verir; kontur damarları zayıf çatlak ağı olarak kalır
        turb = sum(a * (band(N, lo, hi, seed + 40 + i) - 0.5) for i, (lo, hi, a) in enumerate(((1, 3, 9.0), (3, 8, 3.5), (8, 24, 1.2), (24, 80, 0.35))))
        ph = (xx + yy) / N * 2 * math.pi * stripes + turb
        sv = (1 - np.abs(np.sin(ph))) ** 18 + 0.5 * (1 - np.abs(np.sin(ph * 2.3 + turb * 0.7))) ** 40
        sv *= np.clip(0.2 + 1.3 * band(N, 1, 4, seed + 50), 0, 1.2)
        veins = np.clip(1.15 * sv + 0.22 * veins, 0, 1)
    cloud = band(N, 3, 12, seed + 5)
    c0 = np.asarray(base, float) / 255
    col = c0 * (0.82 + 0.36 * cloud[..., None])
    if extra is not None: col = extra(col, cloud, w1, w2)
    col = col * (1 - vein_amt * veins[..., None]) + np.asarray(vein, float) / 255 * vein_amt * veins[..., None]
    # levha derzleri
    if slab:
        yy, xx = np.mgrid[0:N, 0:N] / px
        jx = np.minimum(xx % slab[0], slab[0] - xx % slab[0]); jy = np.minimum(yy % slab[1], slab[1] - yy % slab[1])
        jm = np.minimum(jx, jy) < 0.003
        col = np.where(jm[..., None], col * 0.7, col)
    else:
        jm = np.zeros((N, N), bool)
    h = 0.5 + 0.02 * cloud - 0.3 * jm
    rgh = np.clip(rough + 0.08 * band(N, 4, 16, seed + 6) + 0.3 * jm, 0, 1)
    save(name, np.clip(col, 0, 1), h, 2.0, rgh)
    TEX_SIZE[name] = size

def bigslab_marble(name, **kw):
    marble(name, **kw)

# ---------------------------------------------------------------- Şeref Holü (Commons/Flickr fotoğraflarına göre)
def grid_img(W, H, base, seed, amt=0.12):
    t = band(W, 8, 60, seed, m=H); f = band(W, 100, 400, seed + 1, m=H)
    return np.asarray(base, float) / 255 * (1 - amt / 2 + amt * t + amt * 0.6 * (f - 0.5))[..., None]

def slab_floor(W, H, px, tones, lo, hi, row, seed):
    """Şaşırtmalı dikdörtgen levhalar: levha başına ton, içinde bulut ve damar; (renk, derz maskesi)"""
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:H, 0:W] / px
    tone = np.zeros((H, W)); joint = np.zeros((H, W), bool)
    for k in range(int(H / px / row) + 1):
        sel = (yy >= k * row) & (yy < (k + 1) * row)
        cuts = np.cumsum(r.uniform(lo, hi, int(W / px / lo) + 2)) - r.uniform(0, hi)
        x = xx[sel]; i = np.searchsorted(cuts, x); tone[sel] = r.uniform(0, 1, len(cuts) + 1)[i]
        dx = np.minimum(np.abs(x - cuts[np.clip(i, 0, len(cuts) - 1)]), np.abs(x - cuts[np.clip(i - 1, 0, len(cuts) - 1)]))
        joint[sel] = (dx < 0.6 / px) | (yy[sel] - k * row < 1.0 / px)
    cloud = band(W, 6, 40, seed + 1, m=H); fine = band(W, 60, 300, seed + 2, m=H)
    v = band(W, 5, 30, seed + 3, m=H); vein = np.clip(1 - np.abs(v - 0.5) / 0.012, 0, 1) * band(W, 3, 9, seed + 4, m=H)
    col = tint(None, np.clip(0.55 * tone + 0.5 * cloud - 0.05 + 0.2 * (fine - 0.5), 0, 1), *tones)
    return col, joint, vein

# zemin: koyu kırmızı-kahve cilalı mermer; duvar boyunca siyah-beyaz yol ve dişli kenar süsü; koç boynuzu / yaba kakmaları
def hall_floor(len_x, wid_z, name='hol_zemin', N=4096):
    W = N; H = int(N * wid_z / len_x) // 4 * 4; px = W / len_x
    col, joint, vein = slab_floor(W, H, px, ((58, 24, 22), (104, 38, 30), (138, 62, 44), (86, 46, 38)), 1.3, 2.6, 1.15, 31)
    col = col * (1 - 0.35 * vein[..., None]) + np.array([0.72, 0.56, 0.48]) * 0.35 * vein[..., None]
    col = np.where(joint[..., None], col * 0.62, col)
    img = to_img(np.clip(col, 0, 1)).convert('RGB'); d = ImageDraw.Draw(img)
    BLK, WHT, RED = (20, 20, 23), (222, 216, 204), (112, 42, 33)
    def rect(x0, z0, x1, z1, fill):
        a, b, c, e = x0 * px, (z0 + wid_z / 2) * px, x1 * px, (z1 + wid_z / 2) * px
        d.rectangle([min(a, c), min(b, e), max(a, c), max(b, e)], fill=fill)
    hw = wid_z / 2
    for s in (-1, 1):
        rect(0, s * (hw - 0.55), len_x, s * hw, RED)                                     # duvar dibinde kırmızı şerit, siyah dişler
        for x in np.arange(0, len_x, 0.5): rect(x, s * (hw - 0.55), x + 0.25, s * (hw - 0.3), BLK)
        for i, x in enumerate(np.arange(0, len_x, 0.45)): rect(x, s * (hw - 0.85), x + 0.45, s * (hw - 0.6), BLK if i % 2 else WHT)   # atlamalı siyah-beyaz yol
        # duvar boyunca enine siyah kuşaklar (fotoğraf: kırmızı mermerle atlamalı)
        for x in np.arange(0.6, len_x - 7.5, 1.7): rect(x, s * (hw - 1.05), x + 0.62, s * (hw - 3.1), BLK)
    def yaba(cx, cz, s=1.0):
        """uzunlamasına siyah dikdörtgen içinde beyaz 'yaba' (çatal) motifi: fotoğraftaki siyah-beyaz basamaklı kakma"""
        rect(cx - 1.35 * s, cz - 0.62 * s, cx + 1.35 * s, cz + 0.62 * s, BLK)
        rect(cx - 1.1 * s, cz - 0.07 * s, cx + 1.1 * s, cz + 0.07 * s, WHT)
        for e in (-1, 1):
            rect(cx + e * 0.42 * s, cz - 0.45 * s, cx + e * 0.56 * s, cz + 0.45 * s, WHT)
            for f in (-1, 1): rect(cx + e * 0.42 * s, cz + f * 0.45 * s, cx + e * 1.1 * s, cz + f * 0.31 * s, WHT)
        rect(cx - 0.14 * s, cz - 0.3 * s, cx + 0.14 * s, cz + 0.3 * s, WHT)
    for x in np.linspace(5.5, len_x - 10.5, 5):
        for s in (-1, 1): yaba(x, s * (hw - 4.3))
    # orta girişte dört yöne koç boynuzu
    for sx, sz in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        cx, cz = 3.0 + sx * 1.1, sz * 1.1
        for f in (-1, 1):
            if sz == 0: rect(cx - 0.3, cz + f * 0.5, cx + 0.3, cz + f * 0.36, BLK); rect(cx + sx * 0.3, cz + f * 0.5, cx + sx * 0.16, cz + f * 0.14, BLK)
            else: rect(cx + f * 0.5, cz - 0.3, cx + f * 0.36, cz + 0.3, BLK); rect(cx + f * 0.5, cz + sz * 0.3, cx + f * 0.14, cz + sz * 0.16, BLK)
        rect(cx - (0.5 if sz == 0 else 0.07), cz - (0.5 if sz else 0.07), cx + (0.5 if sz == 0 else 0.07), cz + (0.5 if sz else 0.07), BLK)
    img.filter(ImageFilter.GaussianBlur(0.5)).save(f'{OUT}/{name}_c.jpg', quality=90)
    print('tex', name, img.size)

GOLD, DRED, NAVY, IVORY = (190, 142, 58), (92, 18, 20), (24, 34, 58), (214, 190, 146)
def mosaicize(img, cell, seed, joint=0.75):
    """tessera görünümü: küçük kareler, kare başına ton ve parıltı farkı"""
    a = np.asarray(img, float) / 255; H, W = a.shape[:2]; r = np.random.default_rng(seed)
    gy, gx = np.mgrid[0:H, 0:W] // cell
    a = a[np.minimum(gy * cell + cell // 2, H - 1), np.minimum(gx * cell + cell // 2, W - 1)]
    a *= r.uniform(0.72, 1.18, (H // cell + 1, W // cell + 1))[gy, gx][..., None]
    yy, xx = np.mgrid[0:H, 0:W]
    return np.where(((yy % cell == 0) | (xx % cell == 0))[..., None], a * joint, a)
def rosette(d, cx, cy, r, c1, c2, c3):
    for k in range(4):
        a = k * math.pi / 2; x, y = cx + math.cos(a) * r * 0.55, cy + math.sin(a) * r * 0.55
        d.ellipse([x - r * 0.45, y - r * 0.45, x + r * 0.45, y + r * 0.45], fill=c1)
    d.polygon([(cx - r, cy), (cx, cy - r), (cx + r, cy), (cx, cy + r)], outline=c1, width=max(2, int(r * 0.12)))
    d.ellipse([cx - r * 0.35, cy - r * 0.35, cx + r * 0.35, cy + r * 0.35], fill=c2); d.ellipse([cx - r * 0.15, cy - r * 0.15, cx + r * 0.15, cy + r * 0.15], fill=c3)

# iki kiriş arasındaki kaset (hol eninde 2 m'lik döşenen parça): bordo zemin, altın çerçeve, rozetler
def hall_ceiling(name='hol_tavan', W=1024, H=512):
    img = Image.new('RGB', (W, H), DRED); d = ImageDraw.Draw(img)
    for y in (0, H - 56): d.rectangle([0, y, W, y + 56], fill=NAVY)
    for y in (56, H - 70): d.rectangle([0, y, W, y + 14], fill=GOLD)
    for x in range(0, W, 64):
        for y in (28, H - 28): d.polygon([(x, y), (x + 32, y - 20), (x + 64, y), (x + 32, y + 20)], fill=(150, 44, 36)); d.ellipse([x + 24, y - 8, x + 40, y + 8], fill=GOLD)
    for cx in (256, 768): rosette(d, cx, H / 2, 110, GOLD, (150, 44, 36), IVORY)
    for cx in (0, 512, 1024): rosette(d, cx, H / 2, 58, (150, 100, 44), NAVY, GOLD)
    to_img(mosaicize(img, 8, 41)).save(f'{OUT}/{name}_c.jpg', quality=88); print('tex', name)
# kiriş yüzü: altın zeminde kilim kuşağı (boyuna 2 m döşenir)
def beam_tex(name='hol_kiris', W=1024, H=256):
    # fotoğraflarda kirişin altı düz altın mozaik; kenarda bordo, ince lacivert çizgi, seyrek küçük baklavalar
    img = Image.new('RGB', (W, H), (214, 160, 58)); d = ImageDraw.Draw(img)
    for y in (0, H - 26): d.rectangle([0, y, W, y + 26], fill=DRED)
    for y in (26, H - 34): d.rectangle([0, y, W, y + 8], fill=NAVY)
    for i, cx in enumerate(range(128, W, 256)):
        c = ((130, 30, 28), NAVY)[i % 2]; cy = H / 2
        d.polygon([(cx - 26, cy), (cx, cy - 26), (cx + 26, cy), (cx, cy + 26)], fill=c); d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill=IVORY)
    to_img(mosaicize(img, 8, 42)).save(f'{OUT}/{name}_c.jpg', quality=88); print('tex', name)
# nişin tonozu: altın mozaik, kenarda kırmızı-lacivert bordür, ortada dört yapraklı motif (fotoğraf: Sinan Doğan)
def gold_vault(name='altin_mozaik', W=1536, H=704):
    img = Image.new('RGB', (W, H), (196, 146, 44)); d = ImageDraw.Draw(img)
    for k, (m_, c) in enumerate(((0, (40, 34, 34)), (14, (150, 50, 34)), (52, (40, 44, 60)), (62, (196, 146, 44)))): d.rectangle([m_, m_, W - m_, H - m_], fill=c)
    for x in range(24, W - 24, 44):
        for y in (33, H - 33): d.polygon([(x, y), (x + 14, y - 14), (x + 28, y), (x + 14, y + 14)], fill=(214, 170, 80))
    for y in range(60, H - 60, 44):
        for x in (33, W - 33): d.polygon([(x - 14, y + 14), (x, y), (x + 14, y + 14), (x, y + 28)], fill=(214, 170, 80))
    rosette(d, W / 2, H / 2, 120, (96, 30, 26), (40, 44, 60), (214, 170, 80))
    for sx in (-1, 1):
        rosette(d, W / 2 + sx * 430, H / 2, 40, (96, 30, 26), (40, 44, 60), (214, 170, 80))
        for sy in (-1, 1): rosette(d, W / 2 + sx * 300, H / 2 + sy * 190, 30, (96, 30, 26), (40, 44, 60), (214, 170, 80))
    to_img(mosaicize(img, 6, 43, 0.8)).save(f'{OUT}/{name}_c.jpg', quality=90); print('tex', name)
# revak tavanı freski: kaset içinde açık gri, kiremit ve sarı (Vikipedi: 40 pano)
def fresco(name='fresk', W=1024, H=768):
    TILE, GREY, YEL = (150, 62, 40), (196, 192, 182), (206, 160, 76)
    img = Image.new('RGB', (W, H), GREY); d = ImageDraw.Draw(img)
    for m_, c in ((26, TILE), (70, YEL), (84, GREY), (100, TILE)): d.rectangle([m_, m_, W - m_, H - m_], fill=c)
    for x in range(100, W - 100, 48):
        for y in (48, H - 48): d.polygon([(x, y), (x + 20, y - 16), (x + 40, y), (x + 20, y + 16)], fill=YEL)
    for y in range(100, H - 100, 48):
        for x in (48, W - 48): d.polygon([(x, y), (x + 16, y + 20), (x, y + 40), (x - 16, y + 20)], fill=YEL)
    cx, cy = W / 2, H / 2
    for r, c in ((300, YEL), (262, TILE), (220, GREY), (150, TILE), (96, YEL), (48, TILE)): d.polygon([(cx - r * 1.2, cy), (cx, cy - r * 0.9), (cx + r * 1.2, cy), (cx, cy + r * 0.9)], fill=c)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = cx + sx * 320, cy + sy * 205; d.rectangle([x - 56, y - 56, x + 56, y + 56], fill=YEL); d.rectangle([x - 40, y - 40, x + 40, y + 40], fill=TILE); d.polygon([(x - 30, y), (x, y - 30), (x + 30, y), (x, y + 30)], fill=GREY)
    a = np.asarray(img, float) / 255 * (0.86 + 0.24 * band(W, 10, 90, 44, m=H))[..., None]
    to_img(a).filter(ImageFilter.GaussianBlur(0.8)).save(f'{OUT}/{name}_c.jpg', quality=88); print('tex', name)
# galeri zemini (bir bölme): beyaz mermer, siyah şeritten koç boynuzları
def gallery_floor(name='galeri_zemin', W=1024, H=704):
    a = grid_img(W, H, (226, 218, 204), 45, 0.1); img = to_img(np.clip(a, 0, 1)); d = ImageDraw.Draw(img); K = (28, 28, 32); BEJ = (198, 174, 140)
    d.rectangle([0, 0, W, H], outline=BEJ, width=60); d.rectangle([70, 70, W - 70, H - 70], outline=K, width=22)
    cx, cy = W // 2, H // 2; d.rectangle([cx - 150, cy - 90, cx + 150, cy + 90], outline=K, width=26)
    for sx in (-1, 1):
        x = cx + sx * 150; d.line([(x, cy), (x + sx * 90, cy)], fill=K, width=26)
        for sy in (-1, 1): d.line([(x + sx * 90, cy), (x + sx * 90, cy + sy * 150), (x + sx * 200, cy + sy * 150), (x + sx * 200, cy + sy * 60), (x + sx * 145, cy + sy * 60)], fill=K, width=26, joint='curve')
    img.save(f'{OUT}/{name}_c.jpg', quality=88); print('tex', name)

# ---------------------------------------------------------------- revak tavanındaki kilim panoları (fotoğraf 7)
def kilim(name='kilim', W=1024, H=512):
    img = Image.new('RGB', (W, H), (150, 38, 34)); d = ImageDraw.Draw(img)
    # dış bordür: krem zemin üzerinde siyah-kırmızı zikzak
    b = 40
    d.rectangle([0, 0, W, H], fill=(226, 206, 160))
    d.rectangle([b, b, W - b, H - b], fill=(158, 40, 36))
    for x in range(0, W, 24):
        d.polygon([(x, 6), (x + 12, b - 8), (x + 24, 6)], fill=(40, 30, 30))
        d.polygon([(x, H - 6), (x + 12, H - b + 8), (x + 24, H - 6)], fill=(40, 30, 30))
    for y in range(0, H, 24):
        d.polygon([(6, y), (b - 8, y + 12), (6, y + 24)], fill=(40, 30, 30))
        d.polygon([(W - 6, y), (W - b + 8, y + 12), (W - 6, y + 24)], fill=(40, 30, 30))
    # iç çerçeve
    d.rectangle([b + 16, b + 16, W - b - 16, H - b - 16], outline=(226, 206, 160), width=6)
    # orta madalyon: krem dikdörtgen içinde siyah-kırmızı basamaklı elmaslar
    cx, cy = W // 2, H // 2
    d.rectangle([cx - 170, cy - 60, cx + 170, cy + 60], fill=(230, 214, 172))
    d.rectangle([cx - 150, cy - 44, cx + 150, cy + 44], fill=(32, 28, 30))
    for k, (w, c) in enumerate([(130, (226, 206, 160)), (100, (158, 40, 36)), (70, (32, 28, 30)), (40, (226, 206, 160))]):
        d.polygon([(cx - w, cy), (cx - w + 34, cy - 36 + k * 6), (cx + w - 34, cy - 36 + k * 6), (cx + w, cy), (cx + w - 34, cy + 36 - k * 6), (cx - w + 34, cy + 36 - k * 6)], fill=c)
    # yan motifler
    for sx in (-1, 1):
        x = cx + sx * 300
        for k, c in enumerate([(226, 206, 160), (32, 28, 30), (60, 90, 130)]):
            r = 50 - k * 15
            d.polygon([(x - r, cy), (x, cy - r), (x + r, cy), (x, cy + r)], fill=c)
        for dy in (-120, 120):
            d.rectangle([x - 60, cy + dy - 10, x + 60, cy + dy + 10], fill=(226, 206, 160))
    a = np.asarray(img, float) / 255 * (0.9 + 0.15 * band(W, 20, 100, 51, m=H))[..., None]
    to_img(a).filter(ImageFilter.GaussianBlur(0.7)).save(f'{OUT}/{name}_c.jpg', quality=90)
    print('tex', name)

# ---------------------------------------------------------------- meydan döşemesi + halı (fotoğraf 2, 4, 11)
def plaza(w, d_, name='meydan', N=4096):
    """Meydanın tamamı tek doku: açık taş ızgarası, ortada halı alanı (çarpı motifli), merkezde kare madalyon."""
    W = N; H = int(N * d_ / w) // 4 * 4; px = W / w
    base = np.array([228, 222, 210]) / 255
    t = band(W, 20, 200, 61, m=H); t2 = band(W, 200, 900, 62, m=H)
    col = np.ones((H, W, 3)) * base * (0.95 + 0.07 * t[..., None] + 0.03 * t2[..., None])
    img = to_img(np.clip(col, 0, 1)).convert('RGB'); d = ImageDraw.Draw(img)
    def P(x, z): return (x * px + W / 2, z * px + H / 2)
    def line(x0, z0, x1, z1, c, wd=1):
        d.line([P(x0, z0), P(x1, z1)], fill=c, width=wd)
    def rect(x0, z0, x1, z1, fill=None, outline=None, width=1):
        d.rectangle([*P(x0, z0), *P(x1, z1)], fill=fill, outline=outline, width=width)
    jc = (172, 166, 154)
    # taş ızgarası 1,2 m
    for x in np.arange(-w / 2, w / 2, 1.2): line(x, -d_ / 2, x, d_ / 2, jc)
    for z in np.arange(-d_ / 2, d_ / 2, 1.2): line(-w / 2, z, w / 2, z, jc)
    # kenar bordürü (fotoğraf 11: koyu çift çizgi)
    rect(-w / 2 + 1, -d_ / 2 + 1, w / 2 - 1, d_ / 2 - 1, outline=(140, 132, 122), width=int(0.25 * px))
    # 373 kilim motifli orta alan (Commons fotoğrafı, 2020): açık taş yollarla ayrılmış, koyu arduvaz çerçeveli panolar; içleri küçük kesme taş
    hx, hz = w * 0.40, d_ * 0.38; nx, nz = 22, 17; pw, pd = 2 * hx / nx, 2 * hz / nz; gap = 0.34
    SL, PK, CR, LT = (74, 84, 98), (206, 160, 152), (226, 221, 208), (238, 233, 224); MV = (150, 136, 136)
    r = np.random.default_rng(373); bw, bh = 0.26, 0.17
    rect(-hx - gap, -hz - gap, hx + gap, hz + gap, fill=LT, outline=SL, width=int(0.3 * px))
    for i in range(nx):
        for j in range(nz):
            x0, z0 = -hx + i * pw + gap, -hz + j * pd + gap; x1, z1 = x0 + pw - 2 * gap, z0 + pd - 2 * gap; kind = (i + j) % 2
            rect(x0, z0, x1, z1, fill=SL); rect(x0 + 0.16, z0 + 0.16, x1 - 0.16, z1 - 0.16, fill=CR); bx, bz = x0 + 0.22, z0 + 0.2; W2, D2 = x1 - x0 - 0.44, z1 - z0 - 0.4
            for m_ in range(int(D2 / bh)):
                for n_ in range(int(W2 / bw)):
                    u, v = (n_ + 0.5) * bw / W2 * 2 - 1, (m_ + 0.5) * bh / D2 * 2 - 1; q = abs(u) + abs(v); c = CR
                    # fotoğraflardaki pano: pembe basamaklı çapraz, ortada koyu baklava, üst-altta iç içe üçgenler; komşu panolarda renkler yer değiştirir
                    au, av = abs(u), abs(v); A, B = (PK, MV) if kind == 0 else (MV, PK)
                    if q < 0.17: c = CR
                    elif q < 0.36: c = SL
                    elif abs(au - av) < 0.13: c = A
                    elif av > au + 0.32: c = SL if av > au + 0.72 else B
                    elif au > av + 0.62: c = B
                    k_ = r.uniform(0.9, 1.05); rect(bx + n_ * bw, bz + m_ * bh, bx + (n_ + 1) * bw - 0.03, bz + (m_ + 1) * bh - 0.03, fill=tuple(int(min(255, e * k_)) for e in c))
    img.save(f'{OUT}/{name}_c.jpg', quality=88)
    print('tex', name, img.size)

# ---------------------------------------------------------------- Aslanlı Yol taşları (fotoğraf 9): açık renk dikdörtgen taşlar, şaşırtmalı
def lion_paving(name='yol', N=2048, size=6.0):
    # fotoğraf + resmî metin: iri dikdörtgen taşlar, aralarında 5 cm çim derz
    slabs(name, N=N, size=size, cols_n=4, rows_n=10, base=(208, 192, 172), var=0.1, seed=70, pitted=True, joint=0.02, jointcol=(96, 102, 62))

# ---------------------------------------------------------------- metal çatı (fotoğraf 5): gri kenet çatı
def roof(name='cati', N=1024, size=4.0):
    px = N / size
    xx = np.mgrid[0:N, 0:N][1] / px
    seam = np.minimum(xx % 0.5, 0.5 - xx % 0.5)
    h = np.clip(1 - seam / 0.02, 0, 1)
    t = band(N, 4, 30, 81)
    col = np.array([150, 156, 162]) / 255 * (0.92 + 0.1 * t[..., None]) * (1 + 0.12 * h[..., None])
    save(name, col, h, 6.0, np.clip(0.45 + 0.2 * t, 0, 1))
    TEX_SIZE[name] = size

# ---------------------------------------------------------------- granit (İnönü lahdi, fotoğraf 8)
def granite(name='granit', N=1024, size=1.5):
    a = band(N, 100, 400, 91); b = band(N, 30, 120, 92); c = band(N, 300, 500, 93)
    t = np.clip(0.5 + 0.8 * (a - 0.5) + 0.4 * (b - 0.5), 0, 1)
    col = tint(None, t, (110, 82, 74), (150, 118, 106), (176, 150, 138))
    col = np.where((c > 0.75)[..., None], col * 0.6, col)
    save(name, col, 0.5 + 0.1 * a, 1.0, np.clip(0.5 + 0.2 * b, 0, 1))
    TEX_SIZE[name] = size

# ---------------------------------------------------------------- revak penceresi (fotoğraf 7): koyu cam, siyah demir parmaklık
def window_tex(name='pencere', W=512, H=1024):
    yy = np.linspace(0, 1, H)[:, None] * np.ones((1, W))
    g = band(W, 3, 12, 95, m=H)
    col = np.stack([0.16 + 0.1 * yy + 0.05 * g, 0.19 + 0.1 * yy + 0.05 * g, 0.23 + 0.1 * yy + 0.06 * g], -1)
    img = to_img(np.clip(col, 0, 1)).convert('RGB'); d = ImageDraw.Draw(img)
    k = (18, 18, 20)
    d.rectangle([0, 0, W, 22], fill=k); d.rectangle([0, H - 22, W, H], fill=k); d.rectangle([0, 0, 22, H], fill=k); d.rectangle([W - 22, 0, W, H], fill=k)
    for x in np.linspace(22, W - 22, 9)[1:-1]: d.rectangle([x - 6, 0, x + 6, H], fill=k)
    for y in (H * 0.18, H * 0.2, H * 0.62): d.rectangle([0, y - 7, W, y + 7], fill=k)
    for x in np.linspace(22, W - 22, 9)[:-1]:
        cx = x + (W - 44) / 16
        d.ellipse([cx - 18, H * 0.19 - 18 - 30, cx + 18, H * 0.19 - 18 + 6], outline=k, width=6)
    img.save(f'{OUT}/{name}_c.jpg', quality=88)
    print('tex', name)

if __name__ == '__main__':
    import json
    ONLY = set(sys.argv[2:])                               # isteğe bağlı: yalnız adı verilen dokular yeniden üretilir
    if ONLY:
        if os.path.exists(f'{OUT}/sizes.json'): TEX_SIZE.update(json.load(open(f'{OUT}/sizes.json')))
        def _only(fn, default=None):
            import inspect
            d_ = inspect.signature(fn).parameters.get('name')
            def g(*a, **k):
                nm = k.get('name') or (a[0] if a and isinstance(a[0], str) else (d_.default if d_ else None))
                return fn(*a, **k) if nm in ONLY else None
            return g
        for k_ in ('ashlar', 'slabs', 'marble', 'lion_paving', 'roof', 'granite', 'kilim', 'window_tex', 'hall_floor', 'hall_ceiling', 'beam_tex', 'gold_vault', 'fresco', 'gallery_floor', 'plaza'): globals()[k_] = _only(globals()[k_])
    # fotoğraf 1: mozole ve revaklar açık, soluk bej traverten; bloklar arasında belirgin ton farkı yok (tuğla gibi durmasın)
    ashlar('tas', size=4.0, col_a=(226, 203, 163), col_b=(210, 183, 140), mid_col=(237, 219, 184), joint_col=(206, 184, 146), tone_amt=0.3)
    # payeler (Commons fotoğrafları): altın sarısı traverten, ince alçak sıralar, neredeyse görünmez derz
    ashlar('paye', size=4.0, rows=[0.5, 0.42, 0.55, 0.45, 0.5, 0.4, 0.55, 0.63], seed=7, col_a=(233, 213, 176), col_b=(217, 193, 152), mid_col=(241, 226, 194), joint_col=(210, 188, 150), tone_amt=0.3, rough_face=0.5)
    # Şeref Holü duvarı: gri-yeşil (Hasandere) mermer, dar yatay sıralar, taş taşa ton farkı
    ashlar('hol_duvar', size=4.0, rows=[0.26, 0.2, 0.3, 0.22, 0.28, 0.2, 0.32, 0.24, 0.26, 0.2, 0.3, 0.22, 0.26, 0.24, 0.3, 0.2], seed=80, col_a=(118, 114, 100), col_b=(72, 72, 65), mid_col=(150, 143, 124), joint_col=(60, 60, 55), tone_amt=0.6, rough_face=0.25)
    # bej mermer: söveler, niş, kaide
    slabs('bej_mermer', size=4.0, cols_n=4, rows_n=6, base=(222, 202, 174), var=0.09, seed=85, pitted=False, joint=0.004, jointcol=(176, 154, 126))
    slabs('traverten', size=4.8)
    slabs('basamak', size=4.0, cols_n=3, rows_n=10, base=(232, 224, 206), seed=13, pitted=True, joint=0.005)
    marble('mavi_mermer', base=(84, 90, 104), vein=(230, 233, 238), seed=20, slab=(3.0, 6.0), size=6.0, amps=(0.8, 0.8, 0.7), stripes=3)
    marble('beyaz_mermer', base=(236, 234, 228), vein=(170, 172, 176), dens=0.8, seed=21, vein_amt=0.35, slab=None, rough=0.2)
    marble('yesil_mermer', base=(36, 48, 44), vein=(205, 215, 205), seed=22, slab=None, size=3.0, amps=(0.6, 0.6, 0.5), stripes=2)
    marble('kirmizi_mermer', base=(122, 46, 38), vein=(196, 150, 130), dens=0.9, seed=23, vein_amt=0.4, slab=None, size=1.5)
    lion_paving()
    roof()
    granite()
    kilim()
    window_tex()
    L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'layout.json')))
    H = L['HALL']
    hall_floor(H['x1'] - H['x0'], 2 * H['nave'])
    hall_ceiling(); beam_tex(); gold_vault(); fresco(); gallery_floor()
    plaza(L['PLAZA']['w'], L['PLAZA']['d'])
    json.dump(TEX_SIZE, open(f'{OUT}/sizes.json', 'w'), ensure_ascii=False)
