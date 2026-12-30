"""Kayaya oyulmuş boşluklar: galeri ve odaların birleşimi tek yüzey olarak örülür (uzaklık alanı + yüzey ağı). Boşluk F < 0."""
from yer_kit import *
def yumin(L, k=.25):   # yumuşak en küçük
    F = L[0]
    for G in L[1:]: h = np.clip(.5 + .5 * (F - G) / k, 0, 1); F = F * (1 - h) + G * h - k * h * (1 - h)
    return F
def izgara(lo, hi, res): n = np.ceil((np.array(hi, float) - lo) / res).astype(int) + 1; return np.meshgrid(*[lo[i] + res * np.arange(n[i]) for i in range(3)], indexing='ij')
def galeri(X, Y, Z, P, w, h, y=0., bel=.12):
    """P çizgisi boyunca kemerli galeri: w en, h yükseklik, bel yanlara doğru şişkinlik"""
    D, _ = yakinlik([np.array(p, float) for p in P], X, Z); r = w / 2; yy = Y - y; D = D - bel * np.sin(np.clip(yy / h, 0, 1) * pi); return np.hypot(D, np.maximum(0, yy - (h - r))) - r
def odac(X, Y, Z, cx, cz, a, b, h, r=.5, y=0., yaw=0.):
    """Köşeleri ve tavanı yuvarlak oda; a × b taban, r yuvarlaklık"""
    c, s = cos(yaw), math.sin(yaw); u, v = (X - cx) * c - (Z - cz) * s, (X - cx) * s + (Z - cz) * c; q = np.stack([np.abs(u) - a / 2 + r, np.abs(v) - b / 2 + r, Y - y - h + r]); return np.sqrt((np.maximum(q, 0) ** 2).sum(0)) + np.minimum(q.max(0), 0) - r
def kure(X, Y, Z, p, r): return np.sqrt((X - p[0]) ** 2 + (Y - p[1]) ** 2 + (Z - p[2]) ** 2) - r
def koni(X, Y, Z, x, z, y0, y1, r0, r1): t = np.clip((Y - y0) / (y1 - y0), 0, 1); return np.maximum(np.hypot(X - x, Z - z) - (r0 + (r1 - r0) * t), y0 - Y)
def yuzey(B, mat, F, lo, res, ic=True):
    """F = 0 yüzeyini dörtgenlerle örer; ic: yüzler boşluğa (F < 0) bakar. mat: malzeme ya da (merkez) → malzeme"""
    n = np.array(F.shape); lo = np.array(lo, float); C = np.stack([F[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k] for i in (0, 1) for j in (0, 1) for k in (0, 1)], -1); I = C < 0; kose = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]; top, say = np.zeros(I.shape[:3] + (3,)), np.zeros(I.shape[:3])
    for u in range(8):
        for v in range(u + 1, 8):
            if sum(abs(p - q) for p, q in zip(kose[u], kose[v])) != 1: continue
            g = I[..., u] != I[..., v]; t = np.where(g, C[..., u] / np.where(g, C[..., u] - C[..., v], 1), 0); top += (np.array(kose[u]) + t[..., None] * (np.array(kose[v]) - np.array(kose[u]))) * g[..., None]; say += g
    V_ = lo + res * (np.stack(np.indices(say.shape), -1) + top / np.maximum(say, 1)[..., None]); say_ = 0
    for e in range(3):
        a, b = [q for q in range(3) if q != e]; f0 = F[tuple(slice(0, -1) if q == e else slice(1, -1) for q in range(3))]; f1 = F[tuple(slice(1, None) if q == e else slice(1, -1) for q in range(3))]
        for idx in np.argwhere((f0 < 0) != (f1 < 0)):
            c = np.zeros(3, int); c[e] = idx[e]; c[a], c[b] = idx[a] + 1, idx[b] + 1; Q = []
            for da, db in ((-1, -1), (0, -1), (0, 0), (-1, 0)): q = c.copy(); q[a] += da; q[b] += db; Q.append(tuple(V_[tuple(q)]))
            yon = np.zeros(3); yon[e] = (1 if F[tuple(c)] < 0 else -1) * (-1 if ic else 1); m = np.mean(Q, 0); B.face(mat(m) if callable(mat) else mat, Q, toward=V(*(m + yon * 9)), smooth=True); say_ += 1
    return say_
def taban(B, mat, F2, x0, z0, res, y, pay=.35):
    """F2(x, z) < pay olan ızgara gözlerine düz zemin; duvarların altına girer"""
    for i in range(F2.shape[0] - 1):
        for j in range(F2.shape[1] - 1):
            if F2[i:i + 2, j:j + 2].min() < pay: a, b = x0 + i * res, z0 + j * res; yatay(B, mat, [(a, b), (a + res, b), (a + res, b + res), (a, b + res)], y)
