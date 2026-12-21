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

# ---------------------------------------------------------------- hol zemini (fotoğraf 10): kırmızı cilalı mermer, üç sıra siyah-beyaz haç kakma, yanda mavimsi gri şerit
def hall_floor(len_x, wid_z, name='hol_zemin', N=4096):
    W = N; H = int(N * wid_z / len_x) // 4 * 4
    px = W / len_x
    w1 = noise(W, 2.5, 31, m=H); w2 = noise(W, 2.0, 32, m=H); w3 = band(W, 30, 200, 33, m=H)
    cloud = band(W, 4, 20, 34, m=H)
    # kırmızı-turuncu, damarlı (Afyon kırmızısı benzeri)
    t = np.clip(0.5 + 0.6 * (cloud - 0.5) + 0.3 * (w2 - 0.5), 0, 1)
    col = tint(None, t, (122, 38, 32), (156, 62, 48), (188, 104, 80), (146, 52, 44))
    vf = w1 * 7 + 2 * w2 + 0.3 * w3
    veins = np.clip(1 - np.abs(np.sin(vf * math.pi * 2.6)) / 0.06, 0, 1) ** 1.6 * (0.4 + 0.8 * band(W, 2, 6, 35, m=H))
    col = col * (1 - 0.5 * veins[..., None]) + np.array([0.86, 0.72, 0.62]) * 0.5 * veins[..., None]
    yy, xx = np.mgrid[0:H, 0:W] / px
    zc = yy - wid_z / 2                                  # hol eksenine uzaklık (m)
    # büyük levha derzleri (1,5 m)
    jm = (np.minimum(xx % 1.5, 1.5 - xx % 1.5) < 0.004) | (np.minimum(yy % 1.5, 1.5 - yy % 1.5) < 0.004)
    col = np.where(jm[..., None], col * 0.75, col)
    img = to_img(np.clip(col, 0, 1)).convert('RGB'); d = ImageDraw.Draw(img)
    def P(x, z): return (x * px, (z + wid_z / 2) * px)
    def rect(x0, z0, x1, z1, fill):
        a = P(x0, z0); b = P(x1, z1); d.rectangle([min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])], fill=fill)
    # yan şerit: duvar boyunca mavimsi gri desenli bant (fotoğraf 10 sağ alt)
    bw = 1.3
    for s in (-1, 1):
        z0, z1 = (wid_z / 2 - bw, wid_z / 2) if s > 0 else (-wid_z / 2, -wid_z / 2 + bw)
        rect(0, z0, len_x, z1, (74, 80, 96))
        # içinde açık-koyu verev çizgi deseni
        for x in np.arange(0, len_x, 0.5):
            for k in range(3):
                zz = z0 + 0.25 + k * 0.4
                a = P(x, zz); b = P(x + 0.25, zz + 0.2)
                d.polygon([a, (b[0], a[1]), b, (a[0], b[1])][:3], fill=(150, 156, 170))
        rect(0, z0 + (bw - 0.06 if s < 0 else 0), len_x, z0 + (bw if s < 0 else 0.06), (30, 30, 36))
    # üç sıra haç kakma: siyah çerçeve içinde beyaz-siyah basamaklı haç
    def cross(cx, cz, s=0.95):
        u = s / 7
        rect(cx - s / 2, cz - s / 2, cx + s / 2, cz + s / 2, (22, 22, 26))
        rect(cx - s / 2 + u * 0.6, cz - s / 2 + u * 0.6, cx + s / 2 - u * 0.6, cz + s / 2 - u * 0.6, (150, 44, 34))
        for (a, b) in ((3.5, 0.5), (2.5, 1.5)):
            rect(cx - a * u, cz - b * u, cx + a * u, cz + b * u, (236, 232, 222))
            rect(cx - b * u, cz - a * u, cx + b * u, cz + a * u, (236, 232, 222))
        rect(cx - 0.5 * u, cz - 0.5 * u, cx + 0.5 * u, cz + 0.5 * u, (22, 22, 26))
        rect(cx - 2.5 * u, cz - 0.25 * u, cx + 2.5 * u, cz + 0.25 * u, (22, 22, 26))
        rect(cx - 0.25 * u, cz - 2.5 * u, cx + 0.25 * u, cz + 2.5 * u, (22, 22, 26))
    for zz in (-4.6, 0, 4.6):
        for x in np.arange(2.5, len_x - 8, 4.5):
            cross(x, zz, 1.1 if zz == 0 else 0.95)
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    img.save(f'{OUT}/{name}_c.jpg', quality=90)
    print('tex', name, img.size)

# ---------------------------------------------------------------- hol tavanı (fotoğraf 10): bordo enine şeritler, ince beyaz çizgiler, iki boyuna renkli kuşak
def hall_ceiling(len_x, wid_z, name='hol_tavan', N=2048):
    W = N; H = int(N * wid_z / len_x) // 4 * 4; px = W / len_x
    img = Image.new('RGB', (W, H), (150, 40, 52)); d = ImageDraw.Draw(img)
    beams = 27; step = len_x / beams
    for i in range(beams):
        x0 = i * step * px
        d.rectangle([x0, 0, x0 + step * px * 0.62, H], fill=(124, 30, 44))          # koyu bordo kiriş
        d.rectangle([x0 + step * px * 0.62, 0, x0 + step * px * 0.70, H], fill=(214, 196, 196))   # ince açık çizgi
        d.rectangle([x0 + step * px * 0.70, 0, x0 + step * px, H], fill=(176, 92, 104))
    # iki boyuna kuşak (mavi-yeşil-mor), kenara yakın
    for zc in (wid_z * 0.22, wid_z * 0.78):
        y = zc * px; bwid = 0.7 * px
        for k, c in enumerate([(70, 96, 150), (60, 140, 140), (120, 80, 140), (70, 96, 150)]):
            d.rectangle([0, y - bwid / 2 + k * bwid / 4, W, y - bwid / 2 + (k + 1) * bwid / 4], fill=c)
        for i in range(int(len_x / 0.5)):
            x = i * 0.5 * px
            d.polygon([(x, y - bwid / 2), (x + 0.25 * px, y), (x, y + bwid / 2)], fill=(200, 190, 150))
    # kenar frizleri
    for y in (0, H - 0.35 * px):
        d.rectangle([0, y, W, y + 0.35 * px], fill=(90, 26, 36))
    a = np.asarray(img, float) / 255
    a *= (0.92 + 0.12 * band(W, 20, 120, 41, m=H))[..., None]
    to_img(a).save(f'{OUT}/{name}_c.jpg', quality=90)
    print('tex', name, img.size)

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
    # halı: ortada uzun dikdörtgen, açık zemin üzerinde çarpı motifleri
    hx, hz = w * 0.36, d_ * 0.36
    rect(-hx, -hz, hx, hz, fill=(236, 232, 224), outline=(120, 112, 104), width=int(0.3 * px))
    rect(-hx + 1.2, -hz + 1.2, hx - 1.2, hz - 1.2, outline=(150, 140, 130), width=int(0.12 * px))
    for x in np.arange(-hx + 2.4, hx - 1.8, 1.8):
        for z in np.arange(-hz + 2.4, hz - 1.8, 1.8):
            c = P(x, z); r = 0.3 * px
            d.line([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=(130, 120, 112), width=max(2, int(0.07 * px)))
            d.line([c[0] - r, c[1] + r, c[0] + r, c[1] - r], fill=(130, 120, 112), width=max(2, int(0.07 * px)))
    # merkez madalyon
    for k, (s, fill, ol) in enumerate([(7.5, (226, 218, 206), (110, 100, 92)), (6.2, (236, 230, 220), (110, 100, 92)), (4.2, (220, 210, 196), (100, 60, 56))]):
        rect(-s, -s * 0.75, s, s * 0.75, fill=fill, outline=ol, width=int(0.18 * px))
    for k, r in enumerate([3.4, 2.4, 1.3, 0.5]):
        c = [(120, 60, 56), (226, 218, 206), (90, 70, 66), (200, 90, 80)][k]
        d.polygon([P(-r * 1.3, 0), P(0, -r * 0.8), P(r * 1.3, 0), P(0, r * 0.8)], fill=c)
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
    # fotoğraf 1: mozole ve revaklar açık, soluk bej traverten; bloklar arasında belirgin ton farkı yok (tuğla gibi durmasın)
    ashlar('tas', size=4.0, col_a=(214, 194, 156), col_b=(196, 174, 134), mid_col=(222, 204, 168), joint_col=(206, 192, 162), tone_amt=0.2)
    # payeler: iri, yüksek sıralar; neredeyse tek parça görünür
    ashlar('paye', size=4.2, rows=[1.3, 1.1, 1.2, 1.0], seed=7, col_a=(218, 198, 160), col_b=(202, 180, 140), mid_col=(224, 206, 170), joint_col=(200, 186, 156), tone_amt=0.15, rough_face=0.6)
    slabs('traverten', size=4.8)
    slabs('basamak', size=4.0, cols_n=3, rows_n=10, base=(232, 224, 206), seed=13, pitted=True, joint=0.005)
    marble('mavi_mermer', base=(84, 90, 104), vein=(230, 233, 238), seed=20, slab=(3.0, 6.0), size=6.0, amps=(0.8, 0.8, 0.7), stripes=3)
    marble('beyaz_mermer', base=(236, 234, 228), vein=(170, 172, 176), dens=0.8, seed=21, vein_amt=0.35, slab=None, rough=0.2)
    marble('yesil_mermer', base=(36, 48, 44), vein=(205, 215, 205), seed=22, slab=None, size=3.0, amps=(0.6, 0.6, 0.5), stripes=2)
    marble('kirmizi_mermer', base=(150, 50, 40), vein=(214, 170, 150), dens=0.9, seed=23, vein_amt=0.5, slab=None, size=1.5)
    lion_paving()
    roof()
    granite()
    kilim()
    window_tex()
    L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'layout.json')))
    H = L['HALL']; wz = H['pierZ'] - H['pier'] / 2
    hall_floor(H['x1'] - H['x0'], 2 * wz)
    hall_ceiling(H['x1'] - H['x0'], 2 * wz)
    plaza(L['PLAZA']['w'], L['PLAZA']['d'])
    json.dump(TEX_SIZE, open(f'{OUT}/sizes.json', 'w'), ensure_ascii=False)
