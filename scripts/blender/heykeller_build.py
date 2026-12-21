"""Anıtkabir heykelleri: Aslanlı Yol aslanı + İstiklal Kulesi önündeki kadın, Hürriyet Kulesi önündeki erkek heykel grubu;
müze vitrinleri için Foks (kahverengi puanter) ve mareşal üniforması + sivil takım.
Biçimler fotoğraflara göre uzaklık alanıyla (SDF) yontulur, sık ağdan hafif ağa normal/AO/renk dokusu pişirilir (UV'li, dokulu).
Kullanım: pip install bpy numpy pillow scikit-image scipy
  python scripts/blender/heykeller_build.py -- <çıktı klasörü> [aslan|kadinlar|erkekler|foks|kiyafet]   → <ad>.glb + <ad>.png önizleme
Eksen (oyun): y yukarı, birim metre. Aslan: +x başın yönü. Gruplar: +z izleyiciye bakan yüz. Ayrıntılar temsilîdir.
"""
import sys, os, math
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter

A = sys.argv[sys.argv.index('--') + 1:]
OUT = A[0]; WHICH = A[1:] or ['aslan', 'kadinlar', 'erkekler', 'foks', 'kiyafet']
os.makedirs(OUT, exist_ok=True)
sq = np.sqrt
def L2(*a): return sq(sum(v * v for v in a))
def clip(v, a, b): return np.minimum(b, np.maximum(a, v))
def smin(a, b, k):
    h = clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def ssub(a, b, k): return -smin(-a, b, k)
def ell(p, c, r, rot=0.0, ax='z'):
    x, y, z = p[0] - c[0], p[1] - c[1], p[2] - c[2]
    if rot:
        co, si = math.cos(rot), math.sin(rot)
        if ax == 'z': x, y = x * co + y * si, -x * si + y * co
        elif ax == 'x': y, z = y * co + z * si, -y * si + z * co
        else: x, z = x * co - z * si, x * si + z * co
    x, y, z = x / r[0], y / r[1], z / r[2]
    k0 = L2(x, y, z); k1 = L2(x / r[0], y / r[1], z / r[2]) + 1e-9
    return k0 * (k0 - 1) / k1
def rbox(p, c, h, r):
    q = [np.abs(p[i] - c[i]) - h[i] + r for i in range(3)]
    return L2(*[np.maximum(v, 0) for v in q]) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
def cone(p, a, b, ra, rb, sq_=(1, 1, 1)):
    """uçlarında farklı yarıçap olan kapsül; sq_: eksen başına basıklık"""
    a, b = np.array(a, float), np.array(b, float); d = b - a
    q = [p[i] - a[i] for i in range(3)]
    h = clip(sum(q[i] * d[i] for i in range(3)) / (d @ d), 0, 1)
    return L2(*[(q[i] - d[i] * h) / sq_[i] for i in range(3)]) * min(sq_) - (ra + (rb - ra) * h) * min(sq_)
def path(p, pts, r):
    d = None
    for a, b in zip(pts[:-1], pts[1:]):
        e = cone(p, a[:3], b[:3], a[3] if len(a) > 3 else r, b[3] if len(b) > 3 else r); d = e if d is None else np.minimum(d, e)
    return d

# ================================================================= ASLAN
def lion(p):
    x, y, z = p; az = np.abs(z); q = (x, y, az)
    # gövde: enseden sağrıya hafifçe alçalan kütlesel blok
    top = 1.2 - 0.05 * x
    d = rbox((x, y * 1.16 / np.maximum(top, 0.6), z), (-0.55, 0.56, 0), (1.35, 0.6, 0.46), 0.34)
    d = smin(d, ell(p, (-1.55, 0.6, 0), (0.58, 0.6, 0.52)), 0.12)
    haunch = ell(q, (-1.5, 0.5, 0.33), (0.6, 0.56, 0.27))
    d = smin(d, haunch, 0.07)
    d = smin(d, ell(p, (0.5, 0.75, 0), (0.75, 0.68, 0.55)), 0.2)                      # omuz ve göğüs
    d = smin(d, cone(p, (0.25, 0.95, 0), (1.15, 1.32, 0), 0.5, 0.45), 0.18)           # kalın boyun
    d = smin(d, ell(p, (0.95, 0.62, 0), (0.42, 0.55, 0.42)), 0.15)
    # ön bacak ve pençe
    d = smin(d, cone(q, (0.55, 0.72, 0.36), (0.42, 0.25, 0.42), 0.27, 0.22), 0.1)
    d = smin(d, cone(q, (0.42, 0.2, 0.42), (1.7, 0.17, 0.36), 0.21, 0.17), 0.06)
    d = smin(d, rbox(q, (1.86, 0.15, 0.36), (0.25, 0.15, 0.2), 0.11), 0.06)
    # arka pençe
    d = smin(d, cone(q, (-1.45, 0.12, 0.55), (-0.85, 0.11, 0.56), 0.13, 0.12), 0.04)
    d = smin(d, rbox(q, (-0.74, 0.1, 0.56), (0.19, 0.1, 0.13), 0.08), 0.04)
    for cx, cz, hw, l in ((1.98, 0.36, 0.2, 0.2), (-0.66, 0.56, 0.13, 0.14)):         # parmak araları ve tırnaklar
        for t in (-0.5, 0, 0.5):
            d = ssub(d, cone(q, (cx, 0.27, cz + t * hw), (cx + l, 0.03, cz + t * hw), 0.016, 0.024), 0.025)
        for t in (-0.75, -0.25, 0.25, 0.75):
            d = smin(d, ell(q, (cx + l * 0.62, 0.06, cz + t * hw), (0.045, 0.035, 0.022)), 0.012)
    d = ssub(d, cone(q, (0.3, 0.03, 0.62), (1.6, 0.05, 0.6), 0.02, 0.02), 0.03)       # karın / önkol ayrımı
    body = d
    # ---- baş: kare, düz yüzlü; ağır kaş, buruşuk burun, iri açık ağız
    h = rbox((x, y + 0.12 * clip((x - 1.3) / 0.5, 0, 1) ** 2 * (y > 1.4), z), (1.38, 1.4, 0), (0.44, 0.42, 0.4), 0.2)
    h = smin(h, rbox(p, (1.68, 1.42, 0), (0.2, 0.17, 0.25), 0.07), 0.07)              # burun kütlesi
    h = smin(h, ell(p, (1.86, 1.52, 0), (0.07, 0.065, 0.15)), 0.03)                   # burun ucu
    h = smin(h, rbox(q, (1.7, 1.33, 0.14), (0.16, 0.08, 0.14), 0.06), 0.05)           # üst dudak
    h = smin(h, rbox(p, (1.6, 1.0, 0), (0.25, 0.09, 0.28), 0.07), 0.07)               # alt çene
    h = smin(h, ell(q, (1.42, 1.17, 0.3), (0.26, 0.26, 0.13)), 0.08)                  # yanak
    h = smin(h, cone(q, (1.74, 1.68, 0.1), (1.62, 1.68, 0.33), 0.06, 0.055), 0.05)    # kaş
    h = ssub(h, rbox(p, (1.8, 1.165, 0), (0.36, 0.105, 0.24), 0.07), 0.03)            # ağız oyuğu
    h = ssub(h, ell(q, (1.66, 1.16, 0.33), (0.18, 0.1, 0.14)), 0.03)                  # ağız kenarı yanağa döner
    h = smin(h, rbox(p, (1.52, 1.095, 0), (0.2, 0.04, 0.15), 0.035), 0.03)            # dil
    for zc in (0.045, 0.125):                                                         # kesici dişler
        h = np.minimum(h, rbox(q, (1.8, 1.235, zc), (0.03, 0.035, 0.034), 0.012)); h = np.minimum(h, rbox(q, (1.78, 1.1, zc), (0.03, 0.03, 0.034), 0.012))
    h = np.minimum(h, cone(q, (1.78, 1.26, 0.2), (1.79, 1.13, 0.2), 0.04, 0.014)); h = np.minimum(h, cone(q, (1.75, 1.07, 0.19), (1.76, 1.17, 0.19), 0.034, 0.012))
    # göz: derin çukur, iri göz küresi, kalın kapak
    h = ssub(h, ell(q, (1.73, 1.6, 0.32), (0.11, 0.06, 0.09)), 0.035)
    h = np.minimum(h, ell(q, (1.685, 1.597, 0.3), (0.09, 0.052, 0.08)))
    h = ssub(h, ell(q, (1.765, 1.595, 0.3), (0.016, 0.02, 0.018)), 0.006)
    # burun sırtındaki kırışıklar ve bıyık çizgileri
    w = np.maximum(0, np.cos((x * 0.55 + y) * 2 * math.pi / 0.062)); reg = clip((0.26 - np.abs(z)) / 0.05, 0, 1) * clip((x - 1.66) / 0.05, 0, 1) * clip((y - 1.32) / 0.04, 0, 1) * clip((1.62 - y) / 0.04, 0, 1)
    h = h + 0.012 * w * reg
    # kulak: küçük, yuvarlak, yelenin önünde yatık
    ear = ell(q, (1.12, 1.66, 0.44), (0.14, 0.17, 0.085), 0.3); ear = ssub(ear, ell(q, (1.15, 1.65, 0.52), (0.08, 0.11, 0.06), 0.3), 0.02)
    # ---- yele: başın arkasından omza inen, üst üste binen dilimsi pullar
    ax_, ay = 0.35, 0.86; dx, dy = 0.86, 0.51
    px, py = x - ax_, y - ay
    t = px * dx + py * dy; down = -(px * -dy + py * dx)
    ang = np.arctan2(z, down) / (2 * math.pi) + 0.5                                    # 0..1, dikiş göğüs altında
    v = (1.3 - t - 0.42 * clip(0.9 - y, 0, 0.8)) / 0.165                              # baştan gövdeye doğru sıra
    n = 26
    def scale(row):
        u = (ang * n + 0.5 * (row % 2)) % 1 - 0.5; vr = v - row
        tip = 1.05 + 0.55 * sq(np.maximum(0, 1 - (2 * u) ** 2))
        inside = (vr >= 0) & (vr < tip)
        edge = clip((tip - vr) / 0.16, 0, 1)
        return inside, (0.35 + 0.65 * vr / 1.6) * edge ** 0.5 * (1 - 0.28 * np.abs(2 * u) ** 3) - 0.22 * np.exp(-(u / 0.05) ** 2) * clip(vr - 0.4, 0, 1)
    r0 = np.floor(v); i1, h1 = scale(r0 - 1); i0, h0 = scale(r0)
    rel = np.where(i1, h1, np.where(i0, h0, 0))
    rear = -0.12 + 0.75 * clip(0.95 - y, 0, 1) ** 1.2                                  # arka sınır: enseden dirseğe öne kıvrılır
    mask = clip((x - rear) / 0.1, 0, 1) * clip((y - 0.34 - 0.3 * clip(x - 1.0, 0, 1)) / 0.1, 0, 1) * clip((1.42 - x) / 0.12, 0, 1) * clip((h - 0.02) / 0.05, 0, 1)
    neck = smin(body, cone(p, (0.3, 0.96, 0), (1.0, 1.24, 0), 0.5, 0.47), 0.12)
    mane = neck - (0.03 + 0.075 * rel) * mask
    g = smin(np.minimum(mane, 1e9), h, 0.02)
    g = smin(g, ear, 0.02)
    # yüzü çevreleyen kısa saçak
    fr = np.abs(np.sin(np.arctan2(z, y - 1.36) * 17)); ring = np.maximum(np.abs(x - 1.06) - 0.07, np.maximum(y - 1.62, 1.0 - y))
    g = np.minimum(g, np.maximum(h - 0.035 - 0.03 * fr, ring))
    # ---- kuyruk: butun önünden doğup sırtın üstünden arkaya dolanan kalın şerit, tabanda öne döner
    pts = []
    for i in range(24):
        a = math.radians(-28 + i / 23 * 268); pts.append((-1.5 + 0.56 * math.cos(a), 0.55 + 0.56 * math.sin(a)))
    band = None
    for (ax0, ay0), (bx, by) in zip(pts[:-1], pts[1:]):
        ex, ey = bx - ax0, by - ay0; k = clip(((x - ax0) * ex + (y - ay0) * ey) / (ex * ex + ey * ey), 0, 1)
        e = L2(x - ax0 - ex * k, y - ay0 - ey * k); band = e if band is None else np.minimum(band, e)
    prof = 0.075 * sq(np.maximum(0, 1 - (band / 0.1) ** 2))
    g = g - prof * (np.abs(z) > 0.12) * clip((np.abs(z) - 0.12) / 0.08, 0, 1)
    g = g + 0.03 * np.exp(-((band - 0.12) / 0.02) ** 2) * (np.abs(z) > 0.2)
    return np.maximum(g, -y)

# ================================================================= İNSAN
def head(p, c, s=1.0):
    """yüz +z'ye bakar; c: baş merkezi"""
    P = [(p[i] - c[i]) / s for i in range(3)]; x, y, z = P; q = (np.abs(x), y, z)
    d = ell(P, (0, 0.03, -0.02), (0.155, 0.21, 0.185))
    d = smin(d, rbox(P, (0, -0.09, 0.05), (0.118, 0.115, 0.1), 0.06), 0.05)           # çene
    d = smin(d, cone(q, (0.02, 0.055, 0.165), (0.1, 0.05, 0.135), 0.022, 0.018), 0.02)   # kaş
    d = ssub(d, ell(q, (0.062, 0.018, 0.185), (0.042, 0.022, 0.03)), 0.012)            # göz çukuru
    d = np.minimum(d, ell(q, (0.062, 0.016, 0.148), (0.03, 0.016, 0.022)))
    d = smin(d, cone(P, (0, 0.05, 0.155), (0, -0.035, 0.18), 0.018, 0.027), 0.018)       # burun
    d = smin(d, ell(P, (0, -0.098, 0.158), (0.05, 0.014, 0.022)), 0.012); d = smin(d, ell(P, (0, -0.128, 0.152), (0.042, 0.015, 0.022)), 0.01)
    d = ssub(d, ell(P, (0, -0.112, 0.18), (0.052, 0.004, 0.03)), 0.006)
    d = smin(d, ell(q, (0.155, -0.005, -0.01), (0.022, 0.05, 0.034)), 0.01)            # kulak
    d = smin(d, cone(P, (0, -0.12, -0.02), (0, -0.36, -0.03), 0.115, 0.15), 0.04)       # boyun
    return d * s
def folds(p, c, n, amp, y0, y1, ph=0.0):
    a = np.arctan2(p[2] - c[1], p[0] - c[0]); k = clip((p[1] - y1) / (y0 - y1), 0, 1)
    return amp * k * (np.abs(np.sin(a * n / 2 + ph + 0.5 * np.sin(a * 2))) - 0.5)
def hand(p, c, r=0.075): return ell(p, c, (r * 0.75, r * 1.25, r * 0.6))
def skirt(p, cx, cz, secs, sqz=0.72):
    """yükseklik → yarıçap kesitleriyle dönel, basık gövde"""
    ys = np.array([s[0] for s in secs]); rs = np.array([s[1] for s in secs])
    r = np.interp(p[1], ys, rs); d = (L2(p[0] - cx, (p[2] - cz) / sqz) - r) * sqz
    return np.maximum(d, np.maximum(ys[0] - p[1], p[1] - ys[-1]))
def shoe(p, x, z, toe=0.0): return np.maximum(rbox(p, (x, 0.07, z + 0.09), (0.085, 0.09, 0.2), 0.06), -p[1])

def woman(p, cx, cz, kind):
    q = (p[0] - cx, p[1], p[2] - cz)
    d = skirt(q, 0, 0, [(0.0, 0.4), (0.25, 0.36), (1.2, 0.33), (1.75, 0.27), (1.95, 0.25), (2.25, 0.33), (2.5, 0.35), (2.62, 0.24), (2.68, 0.1)])
    d = smin(d, ell(q, (0, 2.25, 0.1), (0.24, 0.15, 0.17)), 0.08)                       # göğüs
    d = smin(d, cone(q, (-0.27, 2.5, 0), (0.27, 2.5, 0), 0.13, 0.13), 0.08)
    d = d + folds(q, (0, 0), 14, 0.03, 0.5, 1.75) * (p[1] < 1.75)
    d = np.minimum(d, np.minimum(shoe(q, -0.13, 0.17), shoe(q, 0.13, 0.17)))
    d = smin(d, np.maximum(np.abs(q[1] - 1.84) - 0.05, skirt(q, 0, 0, [(1.7, 0.285), (2, 0.285)])), 0.01)   # kuşak
    H = head(q, (0, 2.9, 0.03), 1.13)
    # başörtüsü: başı sarar, omuzlardan sırta dökülür
    sc = ell(q, (0, 2.95, -0.03), (0.23, 0.285, 0.255)); sc = smin(sc, cone(q, (0, 2.82, -0.08), (0, 2.42, -0.08), 0.21, 0.36, (1, 1, 0.75)), 0.1)
    sc = smin(sc, rbox(q, (0, 2.05, -0.2), (0.27, 0.5, 0.1), 0.08), 0.1) + 0.012 * np.abs(np.sin(q[0] * 26)) * (q[1] < 2.7)
    face = ell(q, (0, 2.9, 0.28), (0.152, 0.225, 0.18)); sc = ssub(sc, face, 0.02)
    d = smin(np.minimum(d, H), sc, 0.012)
    def arm(s, el, ha, r=0.105):
        a = cone(q, (s * 0.31, 2.47, 0), el, 0.125, r); return smin(smin(a, cone(q, el, ha, r, 0.07), 0.05), hand(q, ha), 0.03)
    if kind == 'sol':      # sağ eliyle (izleyicinin solu) göğe kap uzatır
        d = smin(d, arm(-1, (-0.42, 1.95, 0.06), (-0.33, 2.02, 0.42)), 0.04); d = smin(d, arm(1, (0.4, 1.95, 0.02), (0.36, 1.55, 0.22)), 0.04)
        cup = np.maximum(L2(q[0] + 0.33, q[2] - 0.45) - (0.09 + 0.35 * clip(q[1] - 2.06, 0, 0.16)), np.abs(q[1] - 2.13) - 0.09); d = np.minimum(d, ssub(cup, ell(q, (-0.33, 2.24, 0.45), (0.11, 0.08, 0.11)), 0.01))
    elif kind == 'orta':   # eliyle yüzünü kapatmış, ağlar
        d = smin(d, arm(-1, (-0.38, 2.2, 0.3), (-0.04, 2.85, 0.3)), 0.04); d = np.minimum(d, ell(q, (0.0, 2.93, 0.27), (0.1, 0.15, 0.05)))
        d = smin(d, arm(1, (0.4, 1.95, 0.05), (0.18, 1.75, 0.3)), 0.04)
    else: d = smin(d, arm(1, (0.4, 1.92, 0.0), (0.38, 1.45, 0.08)), 0.04); d = smin(d, arm(-1, (-0.4, 1.95, 0.02), (-0.36, 1.55, 0.22)), 0.04)
    return d
def women(p):
    d = np.minimum(np.minimum(woman(p, -0.86, 0.1, 'sol'), woman(p, 0.86, 0.1, 'sag')), woman(p, 0.0, -0.35, 'orta'))
    # iki yandaki kadının tuttuğu, yere uzanan başak çelengi
    pts = [(0.53 * math.cos(a), 1.5 + 1.28 * math.sin(a), 0.36) for a in np.linspace(math.pi, 2 * math.pi, 22)]
    w = path(p, [(-0.53, 1.62, 0.34)] + pts + [(0.53, 1.62, 0.34)], 0.11)
    a = np.arctan2(p[1] - 1.5, p[0]); w = w - 0.025 * np.abs(np.sin(a * 26 + np.sign(np.sin(np.arctan2(p[2] - 0.36, L2(p[0], p[1] - 1.5) - 0.9))) * 1.5))
    return np.minimum(d, w)

def man(p, cx, cz, kind):
    q = (p[0] - cx, p[1], p[2] - cz); q2 = (np.abs(q[0]), q[1], q[2]); y = q[1]
    H = head(q, (0, 2.95, 0.02), 1.15)
    d = np.minimum(shoe(q, -0.185, 0.0), shoe(q, 0.185, 0.0))
    legs = cone(q2, (0.155, 1.5, 0), (0.185, 0.14, 0), 0.19, 0.15)
    torso = smin(rbox(q, (0, 2.12, 0), (0.36, 0.5, 0.23), 0.19), cone(q2, (0.05, 2.55, -0.01), (0.33, 2.5, 0), 0.13, 0.14), 0.08)
    def arm(s, el, ha, r=0.115):
        a = cone(q, (s * 0.4, 2.48, 0), el, 0.14, r); return np.minimum(smin(a, cone(q, el, ha, r, 0.085), 0.04), hand(q, (ha[0], ha[1] - (0.09 if ha[1] < 1.7 else 0), ha[2]), 0.085))
    if kind == 'asker':    # miğferli, uzun kaputlu er
        coat = skirt(q, 0, 0, [(0.42, 0.42), (1.2, 0.38), (1.85, 0.34), (2.2, 0.38), (2.55, 0.36), (2.62, 0.2)], 0.68) + folds(q, (0, 0), 10, 0.035, 0.4, 1.8) * (y < 1.8)
        d = smin(np.minimum(d, np.maximum(legs, y - 0.6)), smin(coat, torso, 0.06), 0.01)
        belt = np.maximum(np.abs(y - 1.86) - 0.055, skirt(q, 0, 0, [(1.7, 0.365), (2, 0.365)], 0.7)); d = np.minimum(d, belt)
        d = np.minimum(d, rbox(q, (0, 1.86, 0.265), (0.06, 0.06, 0.02), 0.01))
        d = d + 0.018 * np.exp(-((q[0] - 0.02) / 0.012) ** 2) * (q[2] > 0) * (y < 2.5)                       # ön kapanış
        for yy in (1.55, 2.02, 2.2, 2.38): d = np.minimum(d, ell(q, (0.09, yy, 0.255), (0.022, 0.022, 0.018)))
        d = smin(d, np.maximum(np.abs(y - 2.63) - 0.055, L2(q[0], q[2]) - 0.165), 0.02)                       # yaka
        d = smin(d, arm(-1, (-0.5, 1.95, 0.0), (-0.47, 1.45, 0.1)), 0.02); d = smin(d, arm(1, (0.5, 1.95, 0.0), (0.47, 1.45, 0.1)), 0.02)
        hel = np.maximum(ell(q, (0, 3.01, 0), (0.225, 0.26, 0.26)), 3.0 - y); hel = smin(hel, np.maximum(ell(q, (0, 3.0, 0.01), (0.25, 0.045, 0.29)), -1), 0.03)
        return np.minimum(np.minimum(d, H), hel)
    if kind == 'genc':     # elinde kitap, ceketli genç
        jac = skirt(q, 0, 0, [(1.32, 0.375), (1.85, 0.32), (2.2, 0.36), (2.55, 0.35), (2.62, 0.2)], 0.66)
        d = smin(np.minimum(d, legs + 0.01 * np.abs(np.sin(y * 9))), smin(jac, torso, 0.06), 0.012)
        d = ssub(d, cone(q, (0, 2.6, 0.27), (0, 2.12, 0.25), 0.06, 0.01), 0.02)                               # ceket yakası açıklığı
        d = smin(d, cone(q2, (0.12, 2.46, 0.2), (0.035, 2.15, 0.25), 0.045, 0.02, (1, 1, 0.6)), 0.02)
        d = d + 0.014 * np.exp(-(q[0] / 0.012) ** 2) * (q[2] > 0) * (y < 2.1) * (y > 1.3)
        d = smin(d, arm(-1, (-0.49, 1.95, 0.0), (-0.46, 1.42, 0.1)), 0.02); d = smin(d, arm(1, (0.5, 1.98, 0.05), (0.2, 2.02, 0.33)), 0.02)
        d = np.minimum(d, rbox(q, (0.12, 2.05, 0.32), (0.12, 0.16, 0.035), 0.012))
        hair = np.maximum(ell(q, (0, 3.01, -0.03), (0.2, 0.255, 0.235)), 2.95 - y + 0.95 * np.maximum(q[2], 0)) + 0.006 * np.abs(np.sin(q[0] * 60 + y * 20))
        return np.minimum(np.minimum(d, H), hair)
    # köylü: başlık, kazak, omuzdan yere inen kepenek
    d = smin(np.minimum(d, legs - 0.012 * np.abs(np.sin(y * 40)) * (y < 0.9)), smin(torso, skirt(q, 0, 0, [(1.35, 0.33), (1.9, 0.31), (2.3, 0.34)], 0.68), 0.05), 0.012)
    d = d - 0.01 * np.abs(np.sin(y * 45)) * (y > 1.95) * (y < 2.5)
    cl = skirt(q, 0, -0.06, [(0.15, 0.6), (1.2, 0.56), (2.3, 0.52), (2.58, 0.4), (2.68, 0.2)], 0.72); cl = np.maximum(cl, -(cl + 0.07)) + folds(q, (0, 0), 12, 0.03, 0.2, 2.5)
    cl = np.maximum(cl, -np.maximum(np.maximum(np.abs(q[0]) - 0.3, 0.05 - q[2]), -9))
    d = np.minimum(d, cl); d = smin(d, arm(1, (0.42, 2.0, 0.1), (0.12, 1.85, 0.3)), 0.02); d = smin(d, arm(-1, (-0.44, 1.98, 0.08), (-0.3, 1.5, 0.22)), 0.02)
    cap = np.maximum(ell(q, (0, 3.03, -0.01), (0.215, 0.27, 0.245)), 3.055 - y) ; cap = np.minimum(cap, np.maximum(np.abs(y - 3.09) - 0.045, ell(q, (0, 3.05, -0.01), (0.235, 0.32, 0.26)))) - 0.006 * np.abs(np.sin(q[0] * 50))
    return np.minimum(np.minimum(d, H), cap)
def men(p):
    return np.minimum(np.minimum(man(p, -0.84, 0.15, 'genc'), man(p, 0.84, 0.15, 'asker')), man(p, 0.02, -0.35, 'koylu'))

# ================================================================= MÜZE: FOKS ve KIYAFETLER (parça listesi: uzaklık + renk)
def join(parts, k):
    d = parts[0][0]
    for e in parts[1:]: d = smin(d, e[0], e[2] if len(e) > 2 else k)
    return d
def paint(parts, n):
    """her noktaya en yakın parçanın rengi"""
    D = np.stack([e[0] for e in parts]); i = D.argmin(0); out = np.zeros((n, 3), np.float32)
    for j, e in enumerate(parts):
        c = np.broadcast_to(np.asarray(e[1], np.float32), (n, 3)); out[i == j] = c[i == j]
    return out
def mixc(a, b, t): t = np.clip(t, 0, 1)[..., None]; return np.asarray(a) * (1 - t) + np.asarray(b) * t
def foks_parts(p, col=False):
    """Müzedeki duruş: ayakta, başı öne uzanmış, sarkık kulaklı, tek renk kahverengi puanter; toprak kaide"""
    x, y, z = p; az = np.abs(z); q = (x, y, az)
    B, D_, BL = (0.4, 0.215, 0.095), (0.27, 0.135, 0.055), (0.03, 0.022, 0.018)
    b = ell(p, (0.14, 0.45, 0), (0.2, 0.155, 0.115))
    b = smin(b, ell(p, (-0.08, 0.475, 0), (0.24, 0.115, 0.1)), 0.09)
    b = smin(b, ell(p, (-0.27, 0.475, 0), (0.13, 0.125, 0.105)), 0.08)
    b = smin(b, cone(p, (0.22, 0.52, 0), (0.45, 0.61, 0), 0.105, 0.075), 0.07)          # boyun
    b = smin(b, ell(p, (0.525, 0.635, 0), (0.1, 0.078, 0.072)), 0.05)                    # kafatası
    b = smin(b, rbox(p, (0.65, 0.602, 0), (0.09, 0.04, 0.036), 0.032), 0.04)             # burun köprüsü
    b = smin(b, ell(q, (0.635, 0.572, 0.022), (0.085, 0.034, 0.024)), 0.02)              # üst dudak
    b = smin(b, ell(q, (0.57, 0.668, 0.036), (0.034, 0.016, 0.02)), 0.02)                # kaş
    b = ssub(b, ell(q, (0.592, 0.642, 0.058), (0.016, 0.011, 0.014)), 0.008)
    b = ssub(b, cone(q, (0.6, 0.55, 0.045), (0.725, 0.572, 0.02), 0.004, 0.004), 0.008)  # ağız çizgisi
    b = smin(b, ell(q, (0.17, 0.42, 0.075), (0.075, 0.125, 0.045)), 0.04)                # omuz
    for s, dx, dh in ((1, 0.03, -0.02), (-1, -0.03, 0.03)):                              # adım atmış bacaklar
        leg = path(p, [(0.17, 0.37, s * 0.075, 0.05), (0.165 + dx, 0.2, s * 0.078, 0.03), (0.17 + dx * 1.4, 0.06, s * 0.078, 0.023)], 0.03)
        b = smin(b, leg, 0.035); b = smin(b, ell(p, (0.195 + dx * 1.4, 0.026, s * 0.078), (0.05, 0.028, 0.034)), 0.025)
        b = smin(b, ell(p, (-0.27 + dh * 0.5, 0.4, s * 0.075), (0.088, 0.13, 0.05)), 0.04)
        hind = path(p, [(-0.24 + dh, 0.33, s * 0.08, 0.05), (-0.34 + dh, 0.2, s * 0.082, 0.028), (-0.31 + dh, 0.05, s * 0.082, 0.022)], 0.03)
        b = smin(b, hind, 0.035); b = smin(b, ell(p, (-0.285 + dh, 0.026, s * 0.082), (0.05, 0.028, 0.034)), 0.025)
        for fx in (0.235 + dx * 1.4, -0.245 + dh):
            for t in (-0.4, 0.4): b = ssub(b, cone(p, (fx - 0.02, 0.05, s * 0.08 + t * 0.03), (fx + 0.02, 0.005, s * 0.08 + t * 0.03), 0.003, 0.004), 0.008)
    tail = path(p, [(-0.37, 0.53, 0, 0.026), (-0.47, 0.6, 0, 0.02), (-0.56, 0.7, 0, 0.013), (-0.61, 0.8, 0, 0.007)], 0.02)
    b = smin(b, tail, 0.03)
    ear = cone(q, (0.505, 0.675, 0.068), (0.485, 0.545, 0.094), 0.026, 0.044, (1, 1, 0.45))
    ear = smin(ear, cone(q, (0.5, 0.685, 0.055), (0.5, 0.65, 0.078), 0.014, 0.018), 0.02)
    ax_ = (x - 0.36) * 0.93 + (y - 0.575) * 0.37                                          # tasma düzlemi
    collar = np.maximum(np.abs(ax_) - 0.012, b - 0.007)
    ground = rbox(p, (0, -0.02, 0), (0.58, 0.02, 0.21), 0.006) - 0.005 * np.sin(x * 23 + z * 9) * np.sin(z * 31 - x * 7)
    bc = B
    if col:
        bc = mixc(B, D_, (y - 0.5) / 0.09 * 0.8); bc = mixc(bc, (0.5, 0.3, 0.15), (0.4 - y) / 0.35 * 0.5); bc = mixc(bc, (0.55, 0.34, 0.18), (x - 0.5) / 0.15 * 0.6)
    return [(b, bc), (ear, D_, 0.006), (ell(q, (0.592, 0.642, 0.052), (0.0125, 0.0125, 0.0125)), BL, 0.001), (ell(p, (0.742, 0.612, 0), (0.017, 0.016, 0.019)), BL, 0.006),
            (collar, (0.32, 0.07, 0.04), 0.002), (ell(p, (0.372, 0.5, 0), (0.012, 0.014, 0.006)), (0.7, 0.55, 0.25), 0.002), (ground, (0.3, 0.24, 0.17), 0.004)]
def _cloth(x, y, z, k=1.0): return k * 0.0035 * np.sin(y * 34 + x * 19 + 2 * np.sin(x * 11)) * np.sin(x * 23 - y * 9 + z * 12)
def _seg(x, y, a, b):
    d = (b[0] - a[0], b[1] - a[1]); h = clip(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1)
    return sq((x - a[0] - d[0] * h) ** 2 + (y - a[1] - d[1] * h) ** 2)
def _m(d, w=0.004): return clip(0.5 - d / w, 0, 1)
def _r2(x, y, cx, cy, hx, hy): return np.maximum(np.abs(x - cx) - hx, np.abs(y - cy) - hy)
def jacket(p, cx, kind, col):
    X, Y, z = p; x, y = X - cx, Y - 0.14; ax = np.abs(x); fr = z > 0
    ys = [0, 0.12, 0.33, 0.55, 0.68, 0.76, 0.8]
    w = np.interp(y, ys, [0.225, 0.215, 0.185, 0.21, 0.205, 0.12, 0.062]); t = np.interp(y, ys, [0.115, 0.11, 0.1, 0.125, 0.105, 0.075, 0.058])
    k = sq((x / w) ** 2 + (z / t) ** 2); d = (k - 1) * np.minimum(w, t) * 0.9 - _cloth(x, y, z)
    off = np.zeros_like(d); base = (0.27, 0.165, 0.06) if kind == 'asker' else (0.05, 0.058, 0.085); c = np.broadcast_to(np.float32(base), d.shape + (3,)) if col else None
    def put(m, h, cl=None):
        nonlocal off, c
        off = off + m * h
        if col and cl is not None: c = np.where((m > 0.5)[..., None], np.float32(cl), c)
    gold, red = (0.74, 0.47, 0.13), (0.55, 0.03, 0.03)
    if kind == 'asker':
        for sx in (-1, 1):
            put(_m(_r2(x, y, sx * 0.105, 0.5, 0.05, 0.06)) * fr, 0.006); put(_m(_r2(x, y, sx * 0.105, 0.55 - 0.012 * np.cos((x - sx * 0.105) * 60), 0.054, 0.017)) * fr, 0.005)
            put(_m(_r2(x, y, sx * 0.13, 0.14, 0.06, 0.085)) * fr, 0.006); put(_m(_r2(x, y, sx * 0.13, 0.225 - 0.012 * np.cos((x - sx * 0.13) * 52), 0.064, 0.018)) * fr, 0.005)
        put(_m(np.abs(x - 0.012) - 0.0025, 0.003) * fr * (y < 0.72), -0.005)
        put(_m(_seg(x, y, (-0.15, 0.74), (0.16, 0.34)) - 0.019), 0.008, gold); put(_m(_seg(x, y, (-0.15, 0.74), (0.16, 0.34)) - 0.012), -0.0015, (0.8, 0.58, 0.24))
        put(_m(np.abs(y - 0.335) - 0.026), 0.007, gold); put(_m(np.abs(y - 0.335) - 0.017), -0.0015, (0.8, 0.58, 0.24)); put(_m(np.abs(np.abs(y - 0.335) - 0.022) - 0.002, 0.002), 0, red)
    else:
        v = 0.45 + 0.27 * np.clip(ax / 0.075, 0, 1); shirt = _m(-(y - v) * 0.3) * fr * (y < 0.79)
        put(shirt, -0.004, (0.85, 0.84, 0.8)); put(shirt * _m(ax - 0.012 - 0.013 * np.clip((0.74 - y) / 0.25, 0, 1)), 0.008, (0.2, 0.025, 0.035))
        lap = _m(np.maximum(np.maximum(-(v - y), (v - y) - 0.13 + 0.1 * np.clip((0.6 - y) / 0.15, 0, 1)), y - 0.74)) * fr; put(lap, 0.007, (0.065, 0.075, 0.105))
        put(_m(np.abs(x - 0.01) - 0.0025, 0.003) * fr * (y < 0.45), -0.005)
        for sx in (-1, 1): put(_m(_r2(x, y, sx * 0.125, 0.22, 0.058, 0.016)) * fr, 0.005)
        put(_m(_r2(x, y, 0.115, 0.585 + (np.abs(x - 0.115) * -0.4), 0.03, 0.014)) * fr, 0.006, (0.86, 0.85, 0.82))
    d = np.maximum(d - off, -y); d = np.maximum(d, y - 0.79)
    parts = [(d, c if col else base)]
    q = (ax, y, z)
    sl = path(q, [(0.185, 0.69, 0, 0.066), (0.262, 0.42, 0.005, 0.056), (0.275, 0.12, 0.03, 0.05)], 0.05) - _cloth(ax * 1.7, y * 1.3, z, 1.5); sl = np.maximum(sl, 0.085 - y)
    parts.append((sl, base, 0.02))
    if kind == 'asker':
        parts.append((ell((q[0], q[1] + (ax - 0.17) * 0.14, z), (0.172, 0.757, 0), (0.07, 0.014, 0.037)), gold, 0.004))
        parts.append((np.maximum(np.abs(L2(x, z * 1.05 - 0.004) - 0.064 + (y - 0.8) * 0.15) - 0.007, np.abs(y - 0.79) - 0.028), base, 0.006))
        fl = cone(q, (0.03, 0.755, 0.075), (0.082, 0.735, 0.062), 0.034, 0.028, (1, 1, 0.45)); parts.append((fl, base, 0.004))
        parts.append((cone(q, (0.045, 0.747, 0.086), (0.07, 0.737, 0.078), 0.02, 0.016, (1, 1, 0.45)), red, 0.002)); parts.append((ell(q, (0.057, 0.742, 0.094), (0.009, 0.012, 0.004)), gold, 0.002))
        parts.append((rbox(p, (cx + 0.1, 0.14 + 0.615, 0.128), (0.012, 0.026, 0.004), 0.003), red, 0.002)); parts.append((ell(p, (cx + 0.1, 0.14 + 0.572, 0.131), (0.018, 0.018, 0.005)), (0.85, 0.72, 0.45), 0.002))
        parts.append((ell(p, (cx, 0.14 + 0.335, 0.113), (0.03, 0.028, 0.01)), gold, 0.002))
        for sx in (-1, 1): parts.append((ell(p, (cx + sx * 0.105, 0.14 + 0.538, 0.128), (0.008, 0.008, 0.007)), gold, 0.002)); parts.append((ell(p, (cx + sx * 0.13, 0.14 + 0.212, 0.103), (0.008, 0.008, 0.012)), gold, 0.002))
    else:
        for by in (0.4, 0.3, 0.2): parts.append((ell(p, (cx - 0.012, 0.14 + by, 0.108), (0.01, 0.01, 0.008)), (0.02, 0.02, 0.025), 0.002))
        parts.append((np.maximum(np.abs(L2(x, z * 1.05 - 0.004) - 0.062 + (y - 0.8) * 0.15) - 0.006, np.abs(y - 0.795) - 0.026), (0.87, 0.86, 0.82), 0.004))
    parts.append((cone(p, (cx, 0.0, -0.02), (cx, 0.2, 0), 0.014, 0.014), (0.35, 0.25, 0.12), 0.002)); parts.append((rbox(p, (cx, 0.012, -0.01), (0.14, 0.013, 0.1), 0.01), (0.1, 0.055, 0.03), 0.002))
    return parts
def kiyafet_parts(p, col=False):
    x, y, z = p; kh, red, gold = (0.27, 0.165, 0.06), (0.5, 0.025, 0.03), (0.74, 0.47, 0.13)
    P = jacket(p, 0.05, 'asker', col) + jacket(p, 0.92, 'sivil', col)
    # katlanıp asılmış pantolon: yanında kırmızı zırh
    tx = x + 0.62; tr = rbox((tx, y, z + 0.02 * np.sin(tx * 26)), (0, 0.5, -0.02), (0.15 + 0.012 * np.sin(y * 7), 0.34, 0.034), 0.03) - _cloth(tx, y, z, 1.4)
    st = _m(np.abs(tx - 0.045) - 0.032) * (z > -0.02); ln = _m(np.abs(tx - 0.045) - 0.0025, 0.003) * (z > -0.02); tr = tr - st * 0.003 - ln * 0.002
    P.append((tr, np.where((st > 0.5)[..., None], np.float32(red), np.float32(kh)) if col else kh, 0.002))
    P.append((rbox(p, (-0.62, 0.012, -0.02), (0.2, 0.013, 0.09), 0.01), (0.1, 0.055, 0.03), 0.002)); P.append((cone(p, (-0.62, 0, -0.02), (-0.62, 0.25, -0.02), 0.014, 0.014), (0.35, 0.25, 0.12), 0.002))
    # şapka: geniş haki tabla, kırmızı-sırmalı bant, siper
    c = (-0.36, 0.0, 0.2); X, Z = x - c[0], z - c[2]; R = L2(X, Z)
    P.append((ell((x, y - 0.18 * Z * -1, z), (c[0], 0.112, c[2]), (0.142, 0.034, 0.142)), kh, 0.006))
    P.append((np.maximum(np.abs(R - 0.09) - 0.012, np.abs(y - 0.07) - 0.034), red, 0.006)); P.append((np.maximum(R - 0.092, np.abs(y - 0.09) - 0.01), kh, 0.004))
    P.append((np.maximum(np.abs(R - 0.1) - 0.006, np.abs(y - 0.046) - 0.007), (0.05, 0.03, 0.02), 0.002))
    P.append((np.maximum(rbox((x, y + (Z - 0.09) * 0.55, z), (c[0], 0.034, c[2] + 0.09), (0.085, 0.006, 0.05), 0.005), 0.085 - R), kh, 0.003)); P.append((ell(p, (c[0], 0.085, c[2] + 0.104), (0.017, 0.022, 0.009)), gold, 0.002))
    return P
def foks(p): return join(foks_parts(p), 0.004)
def kiyafet(p): return join(kiyafet_parts(p), 0.004)
RENK = {'foks': foks_parts, 'kiyafet': kiyafet_parts}

JOBS = {
    'foks': (foks, (-0.72, -0.05, -0.26), (0.82, 0.86, 0.26), 0.0045, 5000, 1024), 'kiyafet': (kiyafet, (-0.86, -0.02, -0.18), (1.28, 1.0, 0.38), 0.005, 9000, 1024),  # ad: (alan, alt köşe, üst köşe, adım, hafif üçgen sayısı, doku boyu)
    'aslan': (lion, (-2.3, -0.03, -0.85), (2.3, 1.95, 0.85), 0.0115, 7000, 1024),
    'kadinlar': (women, (-1.65, -0.03, -0.95), (1.65, 3.3, 0.85), 0.0125, 9000, 1024),
    'erkekler': (men, (-1.65, -0.03, -1.0), (1.65, 3.35, 0.75), 0.0125, 9000, 1024),
}

def make(name):
    import bpy, bmesh
    from mathutils import Vector
    f, lo, hi, st, tris, res = JOBS[name]
    g = [np.arange(lo[i], hi[i] + st, st, dtype=np.float32) for i in range(3)]
    F = np.empty([len(v) for v in g], np.float32)
    for i in range(0, len(g[0]), 32):   # bellek için dilim dilim
        F[i:i + 32] = f(np.meshgrid(g[0][i:i + 32], g[1], g[2], indexing='ij'))
    F = gaussian_filter(F, 0.6); F[:, 0] = 1
    for a in (0, 2): F[(slice(None),) * a + (0,)] = 1; F[(slice(None),) * a + (-1,)] = 1
    v, fc, nrm, _ = marching_cubes(F, 0.0, spacing=(st,) * 3); v += np.array(lo)
    print(name, 'sık ağ', len(fc), flush=True)
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    B = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)
    me = bpy.data.meshes.new('hi'); me.from_pydata(B.tolist(), [], fc[:, ::-1].tolist()); me.update()
    bm = bmesh.new(); bm.from_mesh(me)
    # kopuk kırıntıları at, normalleri dışa çevir
    seen, parts = set(), []
    bm.verts.ensure_lookup_table()
    for s in bm.verts:
        if s.index in seen: continue
        comp, stack = [], [s]; seen.add(s.index)
        while stack:
            k = stack.pop(); comp.append(k)
            for e in k.link_edges:
                o = e.other_vert(k)
                if o.index not in seen: seen.add(o.index); stack.append(o)
        parts.append(comp)
    m = max(len(c) for c in parts)
    bmesh.ops.delete(bm, geom=[x for c in parts if len(c) < max(400, m * 0.002) for x in c], context='VERTS')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    H = bpy.data.objects.new('hi', me); sc.collection.objects.link(H)
    lo_ = H.copy(); lo_.data = me.copy(); lo_.name = name; sc.collection.objects.link(lo_)
    bpy.context.view_layer.objects.active = lo_; lo_.select_set(True)
    d = lo_.modifiers.new('d', 'DECIMATE'); d.ratio = tris / len(me.polygons); bpy.ops.object.modifier_apply(modifier='d')
    for p in lo_.data.polygons: p.use_smooth = True
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.004, area_weight=0.3); bpy.ops.object.mode_set(mode='OBJECT')
    mat = bpy.data.materials.new('heykel_' + name); mat.use_nodes = True; nt = mat.node_tree; bs = nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value = 0.86
    lo_.data.materials.clear(); lo_.data.materials.append(mat)
    def img(n, col): i = bpy.data.images.new(n, res, res); i.colorspace_settings.name = col; return i
    I = {'NORMAL': img('n', 'Non-Color'), 'AO': img('ao', 'Non-Color'), 'EMIT': img('c', 'sRGB')}
    tn = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tn
    # sık ağın taş rengi: traverten damarları, yağmur izleri, oyuklarda kir
    hm = bpy.data.materials.new('hm'); hm.use_nodes = True; hn = hm.node_tree; H.data.materials.append(hm)
    N = hn.nodes.new; lk = hn.links.new; geo = N('ShaderNodeNewGeometry'); tc = N('ShaderNodeTexCoord')
    def noise(scale, det, stretch=(1, 1, 1)):
        mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch; lk(tc.outputs['Object'], mp.inputs[0]); t = N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = det; lk(mp.outputs[0], t.inputs['Vector']); return t.outputs['Fac' if 'Fac' in t.outputs else 0]
    def ramp(src, a, b, ca, cb):
        r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = a, b; e[0].color, e[1].color = (*ca, 1), (*cb, 1); lk(src, r.inputs[0]); return r.outputs[0]
    def mul(a, b, fac=1.0):
        x = N('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs['Factor'].default_value = fac; lk(a, x.inputs[6]); lk(b, x.inputs[7]); return x.outputs[2]
    warm = name != 'aslan'
    base = ramp(noise(2.2, 6), 0.3, 0.7, (0.6, 0.49, 0.34) if warm else (0.55, 0.5, 0.42), (0.8, 0.69, 0.5) if warm else (0.76, 0.71, 0.62))
    base = mul(base, ramp(noise(5, 8, (1, 1, 7)), 0.35, 0.62, (0.82, 0.8, 0.77), (1, 1, 1)), 0.8)        # yatay katmanlar
    base = mul(base, ramp(noise(60, 3), 0.33, 0.42, (0.5, 0.46, 0.41), (1, 1, 1)), 0.75)                  # gözenekler
    base = mul(base, ramp(noise(4, 5, (3, 3, 0.35)), 0.38, 0.56, (0.66, 0.65, 0.63), (1, 1, 1)), 0.55)     # yağmur izleri
    base = mul(base, ramp(geo.outputs['Pointiness'], 0.44, 0.53, (0.42, 0.38, 0.33), (1.0, 1.0, 1.0)), 0.8)
    if name in RENK:   # müze nesneleri: parça rengi köşe renginden, üstüne ince kumaş/tüy dokusu
        cv = RENK[name](tuple(v.T.astype(np.float32)), True); cv = paint(cv, len(v)); ca = me.color_attributes.new('renk', 'FLOAT_COLOR', 'POINT')
        if len(me.vertices) != len(v):   # kırıntı atıldıysa köşelere yeniden değerlendir
            co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); cv = paint(RENK[name]((co[:, 0], co[:, 2], -co[:, 1]), True), len(co))
        ca.data.foreach_set('color', np.concatenate([cv, np.ones((len(cv), 1))], 1).astype(np.float32).ravel())
        at = N('ShaderNodeVertexColor'); at.layer_name = 'renk'; base = mul(at.outputs[0], ramp(noise(140 if name == 'foks' else 260, 4, (1, 1, 1)), 0.3, 0.7, (0.72, 0.72, 0.72), (1, 1, 1)), 0.9)
    em = N('ShaderNodeEmission'); lk(base, em.inputs[0]); lk(em.outputs[0], hn.nodes['Material Output'].inputs[0])
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.world = bpy.data.worlds.new('w')
    bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 0, -0.06 if name == 'foks' else 0.0)); gr = bpy.context.active_object
    bk = sc.render.bake; bk.use_selected_to_active = True; bk.cage_extrusion, bk.max_ray_distance = (0.01, 0.025) if name in RENK else (0.03, 0.08); bk.margin = 8
    for k in ('NORMAL', 'EMIT', 'AO'):
        tn.image = I[k]; sc.cycles.samples = 48 if k == 'AO' else 4
        bpy.ops.object.select_all(action='DESELECT'); H.select_set(True); lo_.select_set(True); bpy.context.view_layer.objects.active = lo_
        bpy.ops.object.bake(type=k)
    bpy.data.objects.remove(gr)
    px = {k: np.array(i.pixels[:], np.float32).reshape(res, res, 4) for k, i in I.items()}
    ao = gaussian_filter(px['AO'][..., 0], 0.7); c = px['EMIT'].copy(); c[..., :3] *= (0.42 + 0.58 * ao)[..., None]; c[..., 3] = 1
    # açık traverten tonuna çek: dolu piksellerin ortancası hedef renge gelir (oyun ışığında koyu bronz gibi durmasın)
    full = px['EMIT'][..., :3].sum(-1) > 0.15; hedef = np.array((0.88, 0.82, 0.70) if warm else (0.88, 0.85, 0.78))
    if name not in RENK: c[..., :3] *= hedef / np.median(c[full][:, :3], axis=0)
    out = {}
    for n, a, cs in (('renk', c, 'sRGB'), ('normal', px['NORMAL'], 'Non-Color')):
        i = bpy.data.images.new(f'{name}_{n}', res, res); i.colorspace_settings.name = cs; i.pixels[:] = np.clip(a, 0, 1).ravel(); i.filepath_raw = os.path.abspath(f'{OUT}/{name}_{n}.png'); i.file_format = 'PNG'; i.save(); out[n] = i
    tn.image = out['renk']; nt.links.new(tn.outputs[0], bs.inputs['Base Color'])
    t2 = nt.nodes.new('ShaderNodeTexImage'); t2.image = out['normal']; nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t2.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], bs.inputs['Normal'])
    bpy.data.objects.remove(H)
    bpy.ops.object.select_all(action='DESELECT'); lo_.select_set(True); bpy.context.view_layer.objects.active = lo_
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(f'{OUT}/{name}.glb'), use_selection=True, export_yup=True, export_normals=True)
    # önizleme
    sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0.6, 0.72, 0.9, 1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0.7
    sun = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); sun.data.energy = 3.2; sc.collection.objects.link(sun)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
    sc.cycles.samples = 16; sc.render.resolution_x, sc.render.resolution_y = 700, 560; sc.view_settings.view_transform = 'Standard'
    V = {'aslan': [((4.6, 2.3, 3.3), (0.5, 0.75, 0)), ((0.6, 1.6, 6), (0, 0.8, 0)), ((3.9, 1.7, 1.3), (1.3, 1.2, 0))]  , 'foks': [((1.5, 0.95, 1.2), (0.1, 0.4, 0)), ((0.1, 0.7, 1.9), (0, 0.38, 0)), ((1.35, 0.75, 0.35), (0.55, 0.6, 0))], 'kiyafet': [((0.2, 0.8, 2.6), (0.2, 0.45, 0)), ((0.1, 0.8, 1.3), (0.05, 0.6, 0)), ((-0.5, 0.75, 1.4), (-0.5, 0.35, 0))]}.get(name, [((1.5, 2, 6.4), (0, 1.65, 0)), ((-2.4, 2.6, 2.6), (0, 2.4, 0))])
    for i, (e, t) in enumerate(V):
        e, t = Vector((e[0], -e[2], e[1])), Vector((t[0], -t[2], t[1])); cam.location = e; cam.rotation_euler = (t - e).to_track_quat('-Z', 'Y').to_euler()
        sun.rotation_euler = (math.radians(50), 0, math.radians(35 if name != 'aslan' else 60)); sc.render.filepath = os.path.abspath(f'{OUT}/{name}_{i}.png'); bpy.ops.render.render(write_still=True)
    print('OK', name, len(lo_.data.polygons), flush=True)
for w in WHICH: make(w)
